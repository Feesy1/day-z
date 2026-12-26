'use strict';

// Runs inside the same browser as the game. Exercise the actual curves and
// rendered silhouettes, including the nearest and furthest legs.
module.exports = function checkCanines() {
  const { sample, stride, companionScale, chestPoint } = CanineMotion;
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 200;
  const g = canvas.getContext('2d', { willReadFrequently:true });
  const w = canvas.width, h = canvas.height;
  const pixels = new Uint8Array(w * h), queue = new Uint32Array(w * h);
  // A connected silhouette alone cannot catch a stretching shin or
  // a paw turning inside out. Measure the actual links on both sides.
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  function checkHound(pose) {
    for (const {front,root,joint,wrist,paw} of pose.legs) {
      const lengths = [distance(root,joint),distance(joint,wrist),distance(wrist,paw)];
      const rest = front ? [15.4,18.1,6.6] : [15.95,16.9,10.1];
      // The upper leg turns out of the picture plane during a fall.
      for (let i=pose.death ? 2 : 0; i<3; i++) {
        if (!Number.isFinite(lengths[i]) || Math.abs(lengths[i]-rest[i]) > .001)
          throw Error('Hound limb changed length at segment '+i);
      }
      const tip = paw[1]-8.3*Math.sin(paw[2])+2.82*Math.cos(paw[2]);
      if (tip > .001) throw Error('Hound claw below the ground');
    }
  }
  function silhouette(pose, ally) {
    g.setTransform(2, 0, 0, 2, 168, 182);
    g.clearRect(-84, -91, 160, 100);
    Canine2D.draw(g, pose, ally);
    const rgba = g.getImageData(0, 0, w, h).data;
    let visible = 0, seed = -1;
    for (let i=0; i<pixels.length; i++) {
      if (!(pixels[i] = rgba[i*4+3] >= 100)) continue;
      if (i < w || i >= w*(h-1) || i%w === 0 || i%w === w-1) throw Error('Clipped canine');
      if (seed < 0) seed = i;
      visible++;
    }
    if (visible < 3000) throw Error('Missing canine');
    queue[0] = seed;
    pixels[seed] = 0;
    let n = 1;
    for (let i=0; i<n; i++) {
      for (let y=-w; y<=w; y+=w) for (let x=-1; x<=1; x++) {
        const to = queue[i] + y + x;
        if (pixels[to]) {
          pixels[to] = 0;
          queue[n++] = to;
        }
      }
    }
    if (visible - n > 6) throw Error('Detached canine feature');
  }
  for (const ally of [false, true]) {
    const scale = ally ? companionScale : 1;
    const contacts = [0,0,0,0];
    const run = t => sample({ walkDistance:t * scale * stride, moveBlend:1 }, ally);
    let last = run(0);
    for (let i=1; i<=480; i++) {
      const current = run(i/480);
      if (!ally) {
        const t=i/480;
        checkHound(current);
        checkHound(sample({attackLunge:1-t,moveBlend:Math.exp(-t*4)}));
        checkHound(sample({moveBlend:1,walkDistance:t*stride,jumpZ:42*Math.sin(t*Math.PI),jumpVz:290*(1-2*t)}));
        checkHound(sample({previous:current,fall:t}));
      }
      for (const [j,leg] of current.legs.entries()) {
        const prev = last.legs[j];
        if (leg.paw[1] > -3.1 || leg.joint[1] < leg.root[1] - .01 ||
            !Number.isFinite(leg.paw[0]+leg.paw[1]+leg.wrist[1]+leg.joint[0]) ||
            distance(leg.paw,prev.paw) > 1 || distance(leg.joint,prev.joint) > 1 ||
            distance(leg.wrist,prev.wrist) > 1) throw Error('Invalid canine gait');
        if (leg.planted && prev.planted) {
          contacts[j]++;
          if (Math.abs(leg.paw[0] - prev.paw[0] - stride/480) > 1e-6 ||
              leg.paw[1] !== prev.paw[1]) throw Error('Sliding paw');
        }
      }
      if (i%24 === 0) {
        silhouette(current, ally);
        silhouette(sample({attackLunge:i/480}, ally), ally);
        if (!ally) {
          silhouette(sample({ moveBlend:1, walkDistance:i/480*stride,
            jumpZ:41*Math.sin(i/480*Math.PI), jumpVz:290*(1-i/240) }), false);
          if (sample({previous:current, fall:0}) !== current) throw Error('Death transition popped');
          silhouette(sample({previous:current, fall:i/480}), false);
        }
      }
      last = current;
    }
    if (contacts.some(count => count < 80)) throw Error('Missing stance phase');
  }
  const bite = sample({attackLunge:.42}), open = sample({attackLunge:.584});
  if (bite.spring < .99 || open.jaw < bite.jaw + .4) throw Error('Bite timing');
  const up = sample({jumpZ:30, jumpVz:148}), down = sample({jumpZ:30, jumpVz:-148});
  if (down.legs[3].paw[1] < up.legs[3].paw[1] + 3 || down.legs[2].paw[0] > up.legs[2].paw[0] - 8)
    throw Error('Missing pounce follow-through');
  const apex = sample({jumpZ:42,jumpVz:0,moveBlend:1});
  if (apex.legs[2].paw[0]-apex.legs[3].paw[0] < 98)
    throw Error('Hound failed to extend at the apex');
  const dog = { x:400, y:390, jumpZ:18, facing:-1, _paintedPose:bite };
  const l = chestPoint(dog), r = chestPoint({...dog, facing:1});
  if (!(l.x < dog.x && r.x > dog.x && l.y === r.y && l.y < 336)) throw Error('Hound aim height');
};
