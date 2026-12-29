(function (global) {
  'use strict';

  // Ground-relative coordinates. The dog faces left and is mirrored once at
  // the root. Both pairs of paws use the same distance clock as the chase.
  const { sin, cos, hypot, min, max, PI } = Math;
  const tau = 2 * PI;
  const clamp = x => max(0, min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const fract = x => x - Math.floor(x);
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const windowed = (x, a, peak, end) => smooth((x - a) / (peak - a)) * smooth((end - x) / (end - peak));
  const stride = 122;
  const companionScale = .855;

  // Return stroke of a forepaw and a hind paw. The planted interval is
  // linear and cancels body travel exactly. Keep the same velocity at the
  // ends of these Hermite curves so the paw rolls off without a snap.
  // [time, fore-aft offset, clearance, toe rotation]
  const fore = [
    [0, 0, 0, 0], [.12, 8, 6, -.85], [.3, 5, 13, -1.59],
    [.49, -10, 16, -1.45], [.68, -31, 16, -.16], [.81, -39, 11, .13],
    [.91, -36, 4, .10], [1, 0, 0, 0]
  ];
  const hind = [
    [0, 0, 0, 0], [.12, 9.5, 7, -.83], [.25, 12, 15, -1.53],
    [.42, 4, 17, -1.39], [.61, -12, 15, -.96], [.78, -30, 11, -.45],
    [.89, -34, 5, -.11], [1, 0, 0, 0]
  ];
  const foreReach = [
    [0,0,0,0], [.11,8.2,5.2,-.63], [.29,6,12.8,-1.34],
    [.46,-6,14.4,-1.27], [.64,-27,15,-.41], [.79,-39,12,.05],
    [.91,-37,5,.075], [1,0,0,0]
  ];
  const hindReach = [
    [0,0,0,0], [.11,10,5.7,-.87], [.24,15.3,11.2,-1.48],
    [.38,12.5,13.8,-1.48], [.56,-4,13.4,-1.05], [.73,-24,13.5,-.51],
    [.87,-32,7.7,-.18], [1,0,0,0]
  ];
  function swing(keys, t, planted) {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], span = b[0] - a[0], u = (t - a[0]) / span;
    const value = (j, k) => k === 1 && j === keys.length - 1 ? -planted * stride : keys[j][k];
    const slope = (j, k) => (j === 0 || j === keys.length - 1)
      ? (k === 1 ? stride * (1 - planted) : 0)
      : (value(j + 1, k) - value(j - 1, k)) / (keys[j + 1][0] - keys[j - 1][0]);
    const cubic = k => mix(value(i, k), value(i + 1, k), smooth(u)) +
      span * u * (1 - u) * ((1 - u) * slope(i, k) - u * slope(i + 1, k));
    return [cubic(1), cubic(2), cubic(3)];
  }

  // The elbow points back, while the stifle folds beneath the abdomen.
  // A soft reach limit prevents the solver from snapping at full extension.
  function bend(root, wrist, a, b, side) {
    const x = wrist[0] - root[0], y = wrist[1] - root[1], length = max(.01, hypot(x, y));
    const split = clamp(.5 + (a*a - b*b) / (2 * length * length));
    const full = a + b;
    const reach = length < full - 2 ? length : full - 4 / (length - full + 4);
    const lift = side * Math.sqrt(max(0, a*a - (split * reach) ** 2)) / length;
    return [root[0] + split*x + lift*y, root[1] + split*y - lift*x];
  }

  // Three rigid segments. Project the shin and pastern into a single
  // triangle before solving the knee. Recover the wrist from the triangle
  // on the other side. Neither end of the last bone can slide up the leg.
  function fitPaw(front, near, root, paw, fold, planted) {
    const upper = front ? 15.4 : 15.95;
    const lower = front ? 18.1 : 16.9;
    const foot = front ? 6.6 : 10.1;
    const side = front ? 1 : -1;
    const span = upper + lower + foot;
    let dx = paw[0]-root[0], dy = paw[1]-root[1];
    let d = hypot(dx, dy);
    // Let the shoulder slide a little inside the coat as a planted limb
    // nears full extension. During flight the free paw may yield instead.
    if (d > span-1.6) {
      const give = d-span+1.6;
      const shift = give*give/(give+1.5);
      const shoulder = planted ? shift : min(1.35,shift*.5);
      root[0] += shoulder*dx/d;
      root[1] += shoulder*dy/d;
      paw[0] -= (shift-shoulder)*dx/d;
      paw[1] -= (shift-shoulder)*dy/d;
      dx = paw[0]-root[0];
      dy = paw[1]-root[1];
      d -= shift;
    }
    const compression = clamp((span-d)/19);
    const bend = front ? (.40 + 1.65*fold) * Math.sqrt(compression)
      : 1.81 * Math.sqrt(compression) * (1-.32*fold);
    const lever = lower+foot*cos(bend), offset = foot*sin(bend);
    const reach = hypot(lever,offset);
    const radius = (upper*upper + d*d - reach*reach) / (2*d);
    const height = side*Math.sqrt(max(0, upper*upper-radius*radius));
    const joint = [root[0]+(radius*dx+height*dy)/d, root[1]+(radius*dy-height*dx)/d];
    const ux = (paw[0]-joint[0])/reach, uy = (paw[1]-joint[1])/reach;
    const wrist = [joint[0]+lower*(ux*lever-side*uy*offset)/reach,
      joint[1]+lower*(uy*lever+side*ux*offset)/reach];
    return { front, near, root, joint, wrist, paw, planted };
  }

  const toeLift = angle => max(0, -8.42*sin(angle) + 2.85*cos(angle) - 2.95);

  function limb(p, front, near, ally) {
    const anchor = front ? p.chest : p.hip;
    const root = [anchor[0] + (near ? 0 : 1), anchor[1] + (near ? 0 : -1)];
    const contact = front ? (near ? .115 : 0) : (near ? .428 : .537);
    const duty = front ? .233 : .215;
    const phase = fract(p.phase - contact);
    const step = phase <= duty ? [phase * stride, 0, 0] :
      swing(ally ? (front ? fore : hind) : (front ? foreReach : hindReach), (phase - duty) / (1 - duty), duty);
    const lead = (front ? -19 : 23) + (near ? -1.8 : 1.8);
    const rest = ally ? (front ? (near ? -15 : -26) : (near ? 28 : 17))
      : (front ? (near ? -16.8 : -27.1) : (near ? 31.7 : 16));
    const travel = lead - stride * duty / 2 + step[0] + (phase > duty ? duty * stride : 0);
    const reach = mix(rest, travel, p.run);
    // At equal heights a rising dog is pushing off, a falling one is
    // reaching for the ground. Carry the forepaws forward first, gather
    // the hind paws under the hips as the front pads turn down to land.
    const flight = p.flight;
    const open = sin(PI * flight);
    // The leading pads part as the front legs extend. The hind legs trail
    // almost straight behind the pelvis before tucking for the landing.
    const tuck = smooth((flight-(near ? .45 : .37))/.49);
    const airX = ally
      ? (front ? (near ? -22 : -29) - 18*open - 5*flight : (near ? 48 : 41) - 37*flight*flight)
      : (front ? (near ? -21 : -29) - 22*open - 5*flight : (near ? 59 : 51) - 40*tuck);
    const airLift = ally ? (front ? 16.5-12*flight+open*3 : 7+11*flight)
      : (front ? 15.5 - 12*flight + open*(near ? 6.7 : 2.8)
        : 10 + 5.5*open + 7*flight*flight + (near ? 0 : 1.4)*open);
    const airPitch = front ? -.56 + .75*open - .1*flight
      : ally ? -1.61 + .83*flight : -2.02 + 1.27*tuck;
    const x = mix(reach, airX, p.air) - (front ? p.spring * (near ? 11 : 15) : 0);
    const lift = mix(step[1] * p.run, airLift, p.air) + (front ? p.spring * (near ? 6 : 9) : 0);
    const angle = mix(step[2] * p.run, airPitch, p.air) - (front ? p.spring * .42 : 0);
    const toe = ally ? max(0, -7.5*sin(angle) + 2.4*cos(angle) - 2.8) : toeLift(angle);
    const paw = [x, -(near ? 3.2 : 4.7) - max(lift, toe), angle];
    if (!ally) {
      const onFloor = phase <= duty && p.run > .995 && !p.air && !p.spring;
      const fold = front ? clamp(-angle / 1.28) : clamp((x-root[0])/22);
      return fitPaw(front, near, root, paw, fold, onFloor);
    }
    const dx = x - root[0];
    const wrist = front
      ? [x + 1.2 - .23 * dx + 7.6 * sin(angle), paw[1] - 5.2 * cos(.88*angle) + .035 * Math.abs(dx)]
      : [x + 3.1 - .41 * dx + 1.8 * sin(angle), paw[1] - 10.1 + .012 * dx * dx];
    const joint = front ? bend(root, wrist, 15.8, 18.9, 1) : bend(root, wrist, 17.4, 17.8, -1);
    return { front, near, root, joint, wrist, paw, planted:phase <= duty && p.run > .995 && !p.air && !p.spring };
  }

  function live(o, ally) {
    const run = clamp(o.moveBlend ?? (o.moving ? 1 : 0));
    const phase = fract((o.walkDistance || 0) / (stride * (ally ? companionScale : 1)) + (o.phaseSeed || 0) / tau);
    const t = phase * tau;
    const breath = sin((o.time || 0) * 4.4 + (o.phaseSeed || 0)) * (1 - run);
    const bite = o.attackLunge > 0 ? 1 - o.attackLunge : 0;
    const pull = windowed(bite, 0, .225, .455);
    // EnemySystem resolves the bite 58% of the way through its attack.
    const spring = smooth((bite - .23) / .345) * smooth((1 - bite) / .35);
    const flight = clamp(.5 - (o.jumpVz || 0) / 580);
    // Ease out of the running stride on takeoff. Keep the legs extended
    // longer on descent, until the front paws are close to the ground.
    const air = smooth((o.jumpZ || 0) / (ally ? 34 : mix(34, 28, smooth((flight - .18) / .35))));
    const flinch = o.flinch || 0;
    const push = 3.4 * pull - 8.6 * spring + flinch * 4;
    const pitch = mix(sin(t - .3) * run, 3.6 * (flight - .5), air);
    const heave = cos(t * 2 - 1.02) * run * (1 - air);
    const chest = [
      -16 + push - 1.45 * cos(t + .2) * run - 2 * air,
      -40 + 2.7 * pitch + 1.3 * heave + 2 * run - .62 * breath + 5.2 * pull - 5.4 * spring - 2 * air
    ];
    const hip = [
      22 + .39 * push - 1.4 * pitch + 1.7 * air,
      -39 - 2.75 * pitch + 1.5 * heave + run + 2.3 * pull + 1.2 * spring - 1.6 * air
    ];
    const head = [
      chest[0] - 17 - 2.7 * run + 2.5 * pull - 4.7 * spring - 2 * air + flinch * 3,
      chest[1] - 9 + 3.4 * run - 1.5 * pitch + .44 * breath + 1.9 * pull - spring * 2 - flinch * 4,
      -.035 - .065 * pitch + .034 * heave + .025 * breath - .18 * pull + .16 * spring + flinch * .23
    ];
    const p = {
      phase, run, air, flight, chest, hip, head, spring, death:0,
      ears: .15 * run + .05 * sin(t) * run + .21 * pull + (.53 - .38 * flight) * air,
      jaw: .07 + .038 * breath + .13 * run + .045 * pitch + .56 * windowed(bite, .04, .416, .595)
        - .05 * windowed(bite, .515, .6, .84) + .15 * flinch,
      tail: mix(.21 * breath + run * (.55 + .22 * sin(t - .7)), .09 + .88 * flight, air) - .37 * pull + .29 * spring,
      arch: run * (1.1 + 1.55 * sin(t - 1.15)) + pull * 2.2
    };
    if (!ally) {
      // Gather the spine as hind feet pass under the ribs, then stretch
      // between the last push and the first forefoot strike. Keep the
      // planted pads on the original distance clock throughout.
      const gallop = run * (1 - air);
      const gather = gallop * cos(t - .4 * tau);
      chest[0] += 1.15 * gather;
      hip[0] -= 1.35 * gather;
      p.arch += 2.3 * gather;
      // The muzzle leads the jump. The haunches tuck and ears follow
      // as the front feet reach down. Let the neck take up the stride.
      const drive = air * windowed(flight, 0, .4, .86);
      const brace = air * smooth((flight - .52) / .31);
      head[0] -= 2.6 * drive - 1.35 * brace;
      head[1] += 1.7 * brace - .72 * heave;
      head[2] += .075 * drive - .105 * brace;
      p.arch += 2.8 * brace - 1.4 * drive;
      p.tail += .16 * gallop * sin(2*t - 1.9) - .25 * drive;
      p.ears += .105 * gallop * sin(2*t - .61) + .21 * drive - .14 * brace;
      // A low pounce can carry the hound right up against its target.
      // Brace through the ribs instead of biting straight through it.
      // The target is released at contact, so retain the last reach for
      // the recovery only, without steering the attack after the hit.
      if (bite) {
        const actor = o.actor;
        const target = actor?._swingTarget;
        p.closeBite = target ? clamp((61 - Math.abs(target.x - actor.x)) / 25)
          : actor?._paintedPose?.closeBite || 0;
        const braceBite = p.closeBite * spring;
        chest[0] += 10.5 * braceBite;
        hip[0] += 4.5 * braceBite;
        head[0] += 16.5 * braceBite;
        head[2] += .15 * braceBite;
        p.arch += 2.4 * braceBite;
      }
      const snarl = (.24 * drive + .11 * brace) * (1 - spring);
      p.jaw = max(.022, p.jaw - .026*run + snarl + .052 * gallop * sin(2*t - .85));
    }
    // Hold the teeth together across the first damage frame, even when
    // a 50 ms simulation step lands beyond the exact 58% bite marker.
    if (bite) p.jaw = mix(p.jaw, .032, smooth((bite - .48) / .1) * smooth((.86 - bite) / .16));
    p.legs = [limb(p, false, false, ally), limb(p, true, false, ally),
      limb(p, false, true, ally), limb(p, true, true, ally)];
    return p;
  }
  // Fold the spine and paws onto the ground from the exact last rendered
  // stance. The body keeps its mass instead of rotating around the tail.
  // As the chest rolls onto its side the elbow projects into the body.
  // Interpolate the paw and its pitch, never the two ends of the pastern.
  function foldToGround(l,t,ribs,hips) {
    const n=l.near, f=l.front;
    const k=smooth(t*(n ? 1.03 : 1.17));
    const root=blend(l.root,f ? [-15,-14.5] : [21,-12.5],f ? ribs : hips);
    const paw=blend(l.paw,[f ? (n ? -48 : -30) : (n ? 14 : 4),n ? -3.2 : -4.7,0],k);
    const turn=Math.atan2(l.paw[0]-l.wrist[0],l.paw[1]-l.wrist[1]);
    const pitch=mix(turn,f ? -1.27 : -.94,k);
    const length=f ? 6.6 : 10.1;
    paw[1]=min(paw[1],-3.2-toeLift(paw[2]));
    const wrist=[paw[0]-length*sin(pitch),paw[1]-length*cos(pitch)];
    const joint=blend(l.joint,f ? [n ? -24 : -6.3,-5.7] : [n ? 6.9 : 6,-6.3],k);
    return { front:f,near:n,root,joint,wrist,paw,planted:false };
  }

  function collapse(from, fall, ally) {
    const t = clamp(fall);
    if (!t) return from;
    const ribs = smooth(t * 1.16), hips = smooth(t * 1.08);
    const chest = blend(from.chest, [-15,ally ? -13.6 : -14.5], ribs);
    const hip = blend(from.hip, [21,-12.5], hips);
    const head = blend(from.head, ally ? [-37,-14.5,.12] : [-36,-13.7,.015], smooth(t));
    const legs = from.legs.map(l => {
      if (!ally) return foldToGround(l,t,ribs,hips);
      const n = l.near, f = l.front;
      const joint = f ? [-10, -5] : [8,-6];
      const wrist = f ? [n ? -27 : -35, -4] : [n ? 27 : 21,-4];
      const paw = f ? [n ? -41 : -49, n ? -3.2 : -5, .04] : [n ? 16 : 9, n ? -3.2 : -5, .07];
      const k = smooth(t * (n ? 1.03 : 1.17));
      const root = blend(l.root, f ? [-15,-13.6] : [21,-12.5], f ? ribs : hips);
      return { front:f, near:n, root, joint:blend(l.joint, joint, k),
        wrist:blend(l.wrist, wrist, k), paw:blend(l.paw, paw, k), planted:false };
    });
    return { chest, hip, head, legs, death:t, ears:mix(from.ears, .92, ribs), jaw:mix(from.jaw,.04,ribs),
      tail:mix(from.tail,-.13,t), arch:mix(from.arch,0,hips), run:ally ? 0 : from.run*(1-ribs),
      phase:from.phase, spring:0, air:0 };
  }

  function sample(o, ally = false) {
    if (o.fall != null) return collapse(o.previous?.chest ? o.previous : live(o, ally), o.fall, ally);
    return live(o, ally);
  }

  // Match the muzzle and hit sparks to the shoulder as the dog bounds.
  // Game-space reach, projectile checks and target order remain independent.
  function chestPoint(z) {
    const chest = z._paintedPose?.chest;
    return {
      x: z.x - (z.facing || -1) * (chest?.[0] ?? -16)*(z.railJump?.scale||z.roadScale||1),
      y: z.y - (z.jumpZ || 0) + (chest?.[1] ?? -40)*(z.railJump?.scale||z.roadScale||1) - 2
    };
  }

  global.CanineMotion = { stride, companionScale, sample, chestPoint };
})(window);
