(function (global) {
  'use strict';
  // Bind the illustrated parts once. All dimensions below are constant
  // for the lifetime of the page, including across hits, stuns and attacks.
  const { min, max, cos, sin, atan2, hypot } = Math;
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function hull(a) {
    const sorted = a.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    function chain(list) {
      const out = [];
      for (const p of list) {
        while (out.length >= 2) {
          const a = out[out.length - 2],
            b = out[out.length - 1];
          if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();
      return out;
    }
    return chain(sorted).concat(chain(sorted.reverse())).flat();
  }
  function support(edge, a) {
    const c = cos(a),
      s = sin(a);
    let extent = -Infinity;
    for (let i = 0; i < edge.length; i += 2) extent = max(extent, edge[i] * s + edge[i + 1] * c);
    return extent;
  }

  // Pack trimmed selections with a transparent gutter. Only the boot sole and
  // the support points for a fall need a contour. No pixel reads during play.
  function pack(items, width) {
    let x = 6,
      y = 6,
      row = 0;
    for (const it of items.sort((a, b) => b.h - a.h)) {
      if (x + it.w + 6 > width) {
        y += row + 12;
        x = 6;
        row = 0;
      }
      it.u = x;
      it.v = y;
      x += it.w + 12;
      row = max(row, it.h);
    }
    const page = canvas(width, y + row + 6),
      g = page.getContext('2d');
    for (const it of items) {
      g.drawImage(it.source, it.l, it.t, it.w, it.h, it.u, it.v, it.w, it.h);
      delete it.source;
      it.uv = [it.u / width, 1 - it.v / page.height, (it.u + it.w) / width, 1 - (it.v + it.h) / page.height];
    }
    return page;
  }
  function cut(name, source, px, py, sx, sy) {
    const { width: w, height: h } = source;
    const g = source.getContext('2d', { willReadFrequently: true });
    const p = g.getImageData(0, 0, w, h).data,
      edge = [];
    let left = w,
      right = 0,
      top = h,
      bottom = 0;
    for (let y = 0; y < h; y++) {
      let l = w,
        r = -1;
      for (let x = 0; x < w; x++) {
        const a = p[(y * w + x) * 4 + 3];
        if (a < 3) continue;
        left = min(left, x);
        right = max(right, x);
        top = min(top, y);
        bottom = max(bottom, y);
        if (a >= 115) {
          l = min(l, x);
          r = max(r, x);
        }
      }
      if (r >= 0) edge.push([(l - px) * sx, (y + 0.5 - py) * sy], [(r + 1 - px) * sx, (y + 0.5 - py) * sy]);
    }
    if (edge.length < 4) throw Error('Missing source pixels for ' + name);
    return {
      name,
      source,
      l: left,
      t: top,
      w: right + 1 - left,
      h: bottom + 1 - top,
      x0: (left - px) * sx,
      y0: (top - py) * sy,
      x1: (right + 1 - px) * sx,
      y1: (bottom + 1 - py) * sy,
      edge: hull(edge),
    };
  }
  // Rest pose in world units. A leg records hip X/Y and the two bone
  // lengths. Registration is independent of the canvas packing and DPR.
  const shapes={
    worker:{
      home:[0.399056,-44.9201468],eye:[-19.8655184,-68.3783131],
      shoulders:[[-20.8418242,-32.5042631],[10.950789,-38.1571784]],
      legs:[[2.65,-1.5,17.6643533,19.3041533],[-2.65,-1.5,17.0629987,20.249739]],
      stride:135.68
    },
    runner:{
      home:[13.4906133,-49.4276673],eye:[-37.9570757,-61.8474074],
      shoulders:[[-28.222792,-26.3129367],[1.4854101,-36.2423467]],
      legs:[[2.65,-2.25,20.6774668,19.5447833],[-2.65,-2.25,20.8305589,20.4173242]],
      stride:146,fast:true
    },
    leaper:{
      home:[7.913254,-47.5239635],eye:[-31.3797164,-62.3941883],
      shoulders:[[-19.6682902,-23.6295356],[0,-31.9983294]],
      legs:[[2.65,-2.25,20.4706311,20.255329],[-2.65,-2.25,21.6205604,20.6948458]],
      stride:154,fast:true
    },
    scientist:{
      home:[8.8430374,-49.3750994],eye:[-40.3094997,-53.0919759],
      shoulders:[[-18.8473136,-27.8063794],[12.3995484,-33.2683467]],
      legs:[[2.65,-2.25,19.5578646,21.8811959],[-2.65,-2.25,20.3995673,23.7605684]],
      stride:122
    },
    bucket:{
      home:[7.0417945,-46.5804488],eye:[-26.5082569,-65.3297036],
      shoulders:[[-22.6850552,-25.0187552],[6.980017,-36.073554]],
      legs:[[2.65,-2.25,19.899593,17.920495],[-2.65,-2.25,19.2666863,17.3574343]],
      stride:115
    },
    exploder:{
      home:[7.3970071,-42.6814581],eye:[-27.8634694,-65.9659252],
      shoulders:[[-27.0929574,-30.0440756],[8.3741868,-40.387118]],
      legs:[[2.65,-3.4,16.9622568,17.5399622],[-2.65,-3.4,16.1358048,17.6559238]],
      stride:139
    }
  };
  global.InkFrames=Object.create(null);
  for(const key of Object.keys(shapes))if(key!=='worker')global.InkFrames[key]=true;
  function* steps(key) {
    const rest=shapes[key];
    if(!rest)return yield* global.PatrolGear.steps(key);
    const worker=key==='worker';
    const {pieces,page,sockets}=worker?global.DockSuit.dress(0):global.StreetSuits.dress(key);
    pieces.shoe0=pieces.shoe1;
    yield;
    const legs=rest.legs.map(([x,y,a,b])=>leg(pieces.shoe1,[x,y],0,a,0,b,true));
    const rig={key,pieces,page,home:rest.home,eye:rest.eye,legs,shoulders:rest.shoulders,
      stride:rest.stride,fast:!!rest.fast,...sockets};
    if(worker){
      rig.chin=global.DockFaces.chin;
      rig.cheek=-1.30;
      rig.elbows=global.DockSuit.elbows;
    }
    return rig;
  }
  function leg(boot,hip,dx,dy,fx,fy,uniform){
    const pitch=0;
    const footH = (r) => support(boot.edge, r - pitch);
    // Integrate the radius of the actual sole. At contact the displacement
    // caused by ankle rotation cancels the rolling velocity of the outsole.
    const table = new Float32Array(401), height = new Float32Array(401);
    for(let i=0;i<height.length;i++)height[i]=footH((i-200)*.01);
    for (let j = 1; j <= 200; j++)
      for (const sign of [-1, 1]) {
        const v = sign * j;
        table[200 + v] = table[200 + v - sign] + sign * 0.005 * (height[200+v]+height[200+v-sign]);
      }
    function roll(r) {
      const q = max(0, min(399.999, 200 + 100 * r)),
        i = Math.floor(q);
      return table[i] + (table[i + 1] - table[i]) * (q - i);
    }
    // The derivative of the rotated outline's height gives the X of
    // the loaded edge. Average over several tread blocks on a flat sole.
    function footX(r){
      const i=max(5,min(395,Math.round(200+100*r)));
      return (height[i+5]-height[i-5])*10;
    }
    return {
      hip,
      pitch,
      footH,
      footX,
      roll,
      a: hypot(dx, dy),
      b: hypot(fx, fy),
      // The tailored trouser panels are painted straight down from the
      // sockets. Keep the two original link lengths and gait timing.
      upper: uniform?0:atan2(-dx, dy),
      lower: uniform?0:atan2(-fx, fy),
    };
  }
  function finish(iterator) {
    let step;
    do { step=iterator.next(); } while(!step.done);
    return step.value;
  }
  function bind(...args) {return finish(steps(...args));}
  global.InkBinding = { bind, support, steps, finish, cut, pack, leg };
})(window);
