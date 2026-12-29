(function (global) {
  'use strict';

  // The approved A2 drawing is 857 pixels tall. Positive Z points toward the viewer.
  const PI = Math.PI;
  const tau = Math.PI * 2,
    { cos, sin, abs, sqrt, hypot, min, max } = Math;
  const clip = (x, l = 0, h = 1) => max(l, min(h, x));
  const frac = x => x - Math.floor(x);
  const mix = (a, b, k) => a + (b - a) * k;
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const mul = (a, n) => a.map(x => n * x);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const unit = a => mul(a, 1 / hypot(...a));
  const rot = (x, y, a, z = 0) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
  function spline(t, n) {
    let i = 0;
    while (i < n.length - 2 && t > n[i + 1][0]) i++;
    const a = n[i],
      b = n[i + 1],
      h = b[0] - a[0],
      x = clip((t - a[0]) / h);
    function slope(j) {
      if (n[j][2] != null) return n[j][2];
      let prev = n[j - 1],
        m = n[j],
        next = n[j + 1];
      if (!prev || !next) return 0;
      let l = (m[1] - prev[1]) / (m[0] - prev[0]),
        r = (next[1] - m[1]) / (next[0] - m[0]);
      return l * r > 0 ? (2 * l * r) / (l + r) : 0;
    }
    return mix(a[1], b[1], x * x * (3 - 2 * x)) + h * x * (1 - x) * ((1 - x) * slope(i) - x * slope(i + 1));
  }
  // The tread is a convex envelope in the local coordinates of the boot.
  // The support function gives the ankle height. Integrating the same
  // support function gives a pure roll without slipping at foot contact.
  const scale = 142 / 857;
  const bootScale = 0.382,
    bootPin = [1169, 781];
  // Boot contact points, clockwise from the heel.
  // prettier-ignore
  const hull=[[1041,949],[1046,954],[1066,958],[1085,960],[1136,960],[1286,965],[1355,965],[1375,964],[1416,959],[1455,948],[1471,942],[1476,936],[1477,920],[1474,895],[1465,886],[1463,867],[1451,842],[1436,829]].map(([x,y])=>[(x-bootPin[0])*bootScale,(y-bootPin[1])*bootScale])
  function contact(a) {
    const c = cos(a),
      s = sin(a);
    let y = -Infinity;
    for (const [u, v] of hull) y = max(y, u * s + v * c);
    // Several rubber tread blocks bear the load together in a foot roll.
    let z = 0,
      m = 0,
      q = 0,
      j = 0;
    for (const [u, v] of hull) {
      const d = u * s + v * c - y,
        t = u * c - v * s,
        w = Math.exp(d / 1.35);
      z += w;
      m += d * w;
      q += t * w;
      j += d * t * w;
    }
    return [y + m / z, q / z + (j / z - (m * q) / (z * z)) / 1.35];
  }
  const angles = 2000,
    idx = angles * 2,
    integral = new Float64Array(4 * angles + 1);
  for (let sign of [1, -1])
    for (let i = 1; i <= idx; i++) {
      const j = idx + sign * i;
      integral[j] = integral[j - sign] + (sign * contact((sign * (i - 0.5)) / angles)[0]) / angles;
    }
  function roll(a) {
    let d = idx + a * angles,
      i = Math.floor(d);
    return mix(integral[i], integral[i + 1], d - i);
  }
  // One cycle spans two steps. The three Hermite curves encode sole rotation,
  // horizontal travel in swing and ankle height above the ground.
  const gait = {
    walk: {
      period: 1,
      dist: 586,
      flat: 139,
      release: 0.613,
      touch: -0.252,
      lift: 0.946,
      // prettier-ignore
      pitch:[[0,-.252,0],[.041,-.115],[.096,0,0],[.374,0,0],[.46,.125],[.526,.425],[.613,.946,4.35],[.654,1.04],[.727,.691],[.794,.23],[.85,-.03],[.948,-.30],[1,-.252,0]],
      // prettier-ignore
      sweep:[[.664,-123,600],[.744,-35,1370],[.827,65,913],[.903,116,462],[.958,133,78],[.976,133.7,-101]],
      // prettier-ignore
      altitude:[[.65,139,340],[.702,146,0],[.754,135,-332],[.827,106,-315],[.884,97,-72],[.941,92,-164],[.973,84,-344]],
    },
    run: {
      period: 40 / 60,
      dist: 245.44 * (40 / 60) / scale,
      flat: 124,
      release: 0.359,
      touch: -0.095,
      lift: 0.918,
      // prettier-ignore
      pitch:[[0,-.095,0],[.054,0,0],[.084,0,0],[.16,.138],[.218,.28],[.29,.505],[.359,.918,6.8],[.459,1.42],[.554,1.55],[.61,1.475],[.68,1.186],[.768,.824],[.853,.432],[.941,-.052],[.976,-.115],[1,-.095,0]],
      // prettier-ignore
      sweep:[[.427,-180,0],[.502,-166,305],[.57,-139,560],[.651,-80,823],[.733,-14,837],[.821,62,850],[.903,118,493],[.94,137,266],[.956,139,0],[.982,131,-671]],
      // prettier-ignore
      altitude:[[.413,155,1010],[.484,203,412],[.54,211,0],[.641,207,-69],[.731,200,-100],[.81,187,-289],[.854,170,-611],[.909,128,-856],[.95,99,-731],[.975,81,-659]],
    },
  };
  for (const g of Object.values(gait)) {
    let a0 = g.flat - g.dist * g.release + roll(g.lift),
      a1 = g.flat + roll(g.touch);
    g.swing = [
      [g.release, a0, -g.dist + contact(g.lift)[0] * g.pitch.find(v => v[0] === g.release)[2]],
      ...g.sweep,
      [1, a1, -g.dist],
    ];
    g.flight = [
      [g.release, contact(g.lift)[0], contact(g.lift)[1] * g.pitch.find(v => v[0] === g.release)[2]],
      ...g.altitude,
      [1, contact(g.touch)[0], 0],
    ];
  }
  function foot(g, p, sign) {
    const ground=p<=g.release;
    // Flex the instep on the way past the loaded leg. The toe clears
    // the opposite ankle before it extends into the next heel strike.
    const tuck=!ground&&g===gait.run&&p>.55&&p<.94 ?
      smooth((p-.55)/.17)*(1-smooth((p-.773)/.167)):0;
    const a=spline(p,g.pitch)-tuck*(sign>0?.238:.16);
    const x=(ground?g.flat-g.dist*p+roll(a):spline(p,g.swing))-sign*(g===gait.walk?14:3)+tuck*(sign>0?14:3);
    const h=ground?0:spline(p,g.flight)+tuck*(sign>0?21:8)-contact(a)[0];
    const z = sign * (47 + (ground ? 0 : 9 * sin((Math.PI * (p - g.release)) / (1 - g.release)) ** 2));
    const [rise, tx] = contact(a);
    return { a, point: [x, -rise - h, z], h, ground, tx, roll: roll(a), p };
  }
  function ik(a, b, L1, L2, pole) {
    let v = sub(b, a),
      d = hypot(...v),
      dir = unit(v);
    const poleN = unit(sub(pole, mul(dir, dot(pole, dir))));
    const along = (d * d + L1 ** 2 - L2 ** 2) / (2 * d),
      height = sqrt(max(0, L1 * L1 - along ** 2));
    return { joint: add(add(a, mul(dir, along)), mul(poleN, height)), ratio: d / (L1 + L2) };
  }
  const pr = ([x, y, z = 0]) => [x - 0.275 * z, y + 0.078 * (z - 47)];
  const at = (a, b, r) => a.map((v, i) => mix(v, b[i], r));
  // Weapon and shoulder settle at different times during the 179 ms kick.
  // Both rendering and the shot socket sample these curves without a clock.
  const recoilArm = [[0,0,6],[.18,.97,0],[.36,.71,-2.5],[.71,-.085,0],[1,0,0]];
  const recoilBody = [[0,0,0],[.30,1,0],[.79,-.055,0],[1,0,0]];
  const strongKick = /^(sniper|spas12|shotgun|doublebarrel|rpg|grenadelauncher|railgun|deagle)$/;
  // Arm impulse and shoulder load. A rotary barrel pushes continuously,
  // while a heavy rifle kicks sharply and settles between shots.
  const automatic = {
    uzi: [.84, .46], mp5: [.69, .43], ak47: [1.22, 1.04], scar: [1.28, 1.15],
    m4laser: [.91, .76], m249: [.87, .91], minigun: [.46, .74],
  };

  // PlayerSystem advances the pose before firing. Preserve each unfinished
  // impulse so the next shot cannot snap a moving shoulder back to rest.
  function rememberKick(state, p, dt) {
    const id = p.activeWeaponId;
    const pulses = state.pulses || (state.pulses = []);
    if (state.weapon !== id || !p.shotKickAnim) pulses.length = 0;
    state.weapon = id;
    if (!automatic[id] || !p.shotKickAnim) return;
    for (let i = 0; i < pulses.length; i++) pulses[i] -= dt * 5.6;
    while (pulses.length && pulses[pulses.length - 1] <= 0) pulses.pop();
    if (state.phase !== p.kickPhase || !pulses.length) pulses.unshift(p.shotKickAnim);
    state.phase = p.kickPhase;
  }
  function solve(cycle, state) {
    const { q, move, breath, down, attack, air, dash, back: reverse, hit, feet } = state;
    const p = frac(cycle),
      t = p * tau;
    const k = (a, b) => mix(a, b, q),
      fast = cos((p - k(0.113, 0.182)) * 2 * tau);
    // Load the stance leg before pushing forward. Keep both boot targets
    // fixed and let the existing knee solver absorb the extra compression.
    const load = q * (1-air) * (1-dash) * (1-reverse);
    const compression = load * (.5 + .5 * fast) ** 2;
    const push=(state.pressure||0)*(1-down)*(1-dash);
    const close=(state.close||0)*(1-down)*(1-dash);
    const loadGun=(state.loadGun||0)*(1-down)*(1-dash);
    const {turn,stop,reel,dashBack,coil,landing}=state;
    const brake=stop*(1-dash);
    const shove=state.shove||0,pat=state.pat||0;
    const boot=state.boot,tow=state.tow||0,board=state.board||0;
    const heel=boot?.rise||0,extend=boot?.extend||0;
    const {race,shoulder,sweep,braceRail,clearRail,touchDown}=state;
    const driveX=22*braceRail-9*clearRail+12*race+36*shoulder+43*extend+14*heel+15*shove+14*pat-7*compression*sin(2*t-1.45)-push*16-close*13+loadGun*5
      -17*turn+13*brake-14*reel+dash*(11-27*dashBack-9*state.land);
    const strideH = mix(348 + 2 * breath, k(347, 331) - k(11.6, 17) * fast, move);
    let hipH = mix(strideH, 278 + 31 * state.flight - 8 * state.land+15*dashBack, dash)
      -29*shove-75*pat-16*heel+15*extend-146*down-15*attack-10*air-9*compression-22*abs(push)-13*close-19*loadGun
      -30*turn-22*brake-20*abs(reel)-27*coil-21*landing;
    const hipRot=move*k(12,15)*cos(t+.15);
    hipH-=27*abs(tow)+39*board+48*state.stomp+race*(7+5*fast)+shoulder*(sweep?84:34);
    hipH-=98*braceRail+21*clearRail+61*touchDown;
    const planted=state.planted;
    const cx=-34*down+19*attack+driveX+13*tow-65*planted;
    const feetNow=[feet(frac(p+.5),-1),feet(p,1)];
    // Plant the soles first. As the body pivots, let a reaching leg lower
    // the pelvis rather than stretch the shin past its physical length.
    for(let i=0;i<2;i++){
      if(i===1&&heel>.001)continue;
      const side=i*2-1;
      const foot=feetNow[i].point;
      const dx=foot[0]-cx-side*(hipRot-k(14,3)),dz=foot[2]-side*41;
      const rise=sqrt(max(0,307.6**2-dx*dx-dz*dz));
      hipH=min(hipH,rise-foot[1]+side*move*2.5*sin(t-.88));
    }
    const depth = move * k(11, 6) * cos(t - k(1.55, 1));
    const center = [cx, -hipH, depth + 7 * compression * cos(t - 1)];
    const lean =
      mix(
        0.046 + 0.007 * breath,
        k(0.049, 0.207) + k(0.026, 0.038) * sin(2 * t - 1.42) + k(0.009, 0.018) * sin(t + 0.17),
        move
      ) +
      .67*braceRail-.21*clearRail+.23*touchDown+.11*race+(sweep ? .42 : .275)*shoulder+0.29*down-.191*tow+.192*board-(state.fly||0)*.35 +
      0.14 * attack + .147*push + .087*loadGun - .037*close +
      (.258-.153*state.land-.47*dashBack)*dash -
      .105 * reverse - .19*turn + .126*brake + .058*coil +
      .077*landing - .144*reel -
      .014*hit+.031*compression-.042*state.brace+.21*shove+.47*pat-.25*heel-.18*extend;
    const bank = move * k(0.032, 0.048) * sin(t - 0.46);
    const waist = add(center, rot(0, -29, lean, 0));
    const yaw=move*(k(10,13)+7*race)*cos(t-.38)+21*turn-42*shoulder;
    const sway = move * k(-10, -6) * sin(t - 0.17);
    const back = (x, y, z = 0) => add(waist, rot(x, y, lean, z + sway));
    const neck = back(-13, -268-16*planted);
    const head=add(neck,[k(4,9)+7*turn-13*state.snap,6-6*compression+3*state.brace
      +move*k(1.15,1.8)*sin(t*2-.5)+13*coil+8*landing+6*brake,-2]);
    const tilt =
      mix(-0.037 - 0.01 * breath, k(-0.029, 0.01) + k(0.021, 0.033) * sin(t * 2 - 0.36) + 0.012 * sin(t + 0.6), move) +
      0.46 * down - .44*braceRail + .16*clearRail +
      0.019 * attack + .135*loadGun - .043*close -
      .028*hit-.022*state.brace-.185*state.snap+.115*coil+.087*landing+.1*turn-.033*dash+.49*pat+.13*heel;

    let legs = [],
      arms = [];
    for (let side of [-1, 1]) {
      const near=side===1;
      const hip = add(center, [side * (hipRot - k(14, 3)), side * move * (2.5 * sin(t - 0.88)), side * 41]);
      const sole=feetNow[near?1:0];
      // Tuck the knee, extend from the hip, then fold the lower leg
      // before replacing the sole. The planted foot stays on the road.
      let pole=[1,0,.065*side];
      if(near&&heel>.001){
        const low=boot.low;
        const farX=low?283:296,farY=low?83:-23;
        sole.point=at(sole.point,[hip[0]+mix(94,farX,extend),
          hip[1]+mix(70,farY,extend),hip[2]+9],heel);
        const delta=sub(sole.point,hip),r=hypot(...delta);
        if(r>307.9)sole.point=add(hip,mul(delta,307.9/r));
        sole.a=mix(sole.a,-.13-(low?.92:1.26)*extend,heel);
        const [rise,tx]=contact(sole.a);
        sole.h=max(0,-rise-sole.point[1]);
        sole.tx=tx;sole.roll=roll(sole.a);sole.ground=sole.h<.01;
        pole=[1,-.81*heel,.065+.019*heel];
      }
      const { joint: knee, ratio } = ik(hip, sole.point, 151, 157, pole);
      // The nearer boot lands on the front slat of the road. This
      // projection is shared by the shoe, its contact ink and the cast.
      const floor=(near?66:36)*(1-max(down,board,braceRail,clearRail,touchDown));
      legs.push({ near, hip, knee, ankle: sole.point, ratio, sole, floor });
      const drive = -side * move * (cos(t - 0.4) * 0.864 + cos(t - 0.96) * 0.163);
      const shoulder = back(
        (near ? -56 : k(26, 16)) - side * yaw,
        (near ? -179 : k(-174, -178)) + side * move * (4 * sin(t - 0.35)) - k(2, 7),
        side * 78
      );
      const u =
        (near ? k(0.475, 0.645) : k(-1.06, -1.03)) -
        k(near ? 0.148 : 0.077, near ? 0.143 : 0.127) * drive +
        move * (0.028 + 0.017 * q) * sin(t * 2 - 0.81);
      const L = near ? 117 : k(86, 78);
      const elbow = add(shoulder, [-L * sin(u), L * cos(u), near ? 9 : sqrt(89 ** 2 + 62 ** 2 - L ** 2)]);
      const lower =
        (near ? k(0.237, 0.361) : k(-0.183, -0.17)) -
        k(0.056, near ? 0.122 : 0.108) * drive +
        move * k(0.021, 0.039) * sin(t * 2 - 0.74);
      const fore = near ? 86 : k(84, 74);
      const wrist = add(elbow, [
        fore * cos(lower),
        fore * sin(lower),
        near ? -13 : sqrt(88 ** 2 + 12 ** 2 - fore ** 2),
      ]);
      // The wrist band and fist now share the projected axis of the forearm.
      // Neutral grip angle measured between the band and the middle knuckle.
      const E = pr(elbow),
        W = pr(wrist);
      const pitch = Math.atan2(W[1] - E[1], W[0] - E[0]) + (near ? 0.085 : 0.091);
      arms.push({ near, shoulder, elbow, wrist, pitch, drive });
    }
    return {
      run: q > 0.53,
      q,
      p,
      t,
      cycle,
      center,
      waist,
      neck,
      head,
      tilt,
      lean,
      bank,
      legs,
      arms,
      hipRot,
      yaw,
      sway,
      depth,
    };
  }

  // Momentum is measured in world units. The same signed phase drives tread
  // contact, the sound of each footfall and the footprints in the rain.
  const smooth = x => {
    x = clip(x);
    return x * x * (3 - 2 * x);
  };
  const reloadFraction = p => clip(1 - p.reloadTimer / max(.01, p.reloadTotal));

  function advance(p, dx, dt, eng) {
    const moving = abs(p.vx) > 15 && !p.jumpZ;
    const direction = p.animDir || 1;
    const state = p._alexMotion || (p._alexMotion = { cycle: 0.5, pace: 0, speed: 0, dash: 0 });
    // Swap the supporting feet on a turn. Save the two ankle positions in
    // world space, independently of whether that frame was ever rendered.
    const facing=p.facing||1;
    const turning=state.face && state.face!==facing;
    const braking=!moving && state.wasRunning && state.dash<.2;
    if(turning||braking){
      const last=posture({player:p,time:(eng?.time||0)-dt,moveBlend:state.lastMove,
        leanBlend:state.lastLean,moving:!!state.lastMove});
      const feet=last.legs.map(l=>({x:state.lastX+state.face*scale*pr(l.ankle)[0],
        a:l.sole.a,h:l.sole.h}));
      if(turning){
        state.turn={age:0,feet:feet.reverse(),brake:state.wasRunning?1:.64};
        state.stop=null;
      }else{
        const support=feet[0].h<feet[1].h?0:1;
        state.stop={age:0,feet,support};
      }
    }
    state.face=facing;
    state.lastX=p.x;
    state.lastMove=p._moveBlend??(moving?1:0);
    state.lastLean=p._leanBlend??direction;
    if(state.turn && (state.turn.age+=dt)>=.205)state.turn=null;
    if(state.stop && (moving || (state.stop.age+=dt)>=.26))state.stop=null;
    state.wasRunning=moving;
    // Active reload can complete halfway through reaching for the magazine.
    // Finish that reach visually without delaying or redirecting the shot.
    if (p.reloading) {
      state.reload = reloadFraction(p);
      state.release = 0;
    } else if (state.reload) {
      state.release += dt;
      if (state.release >= .24 || state.weapon !== p.activeWeaponId) state.reload = 0;
    }
    // Tuck the stock as a target reaches the muzzle. Both the shot
    // socket and the painted arms use this smoothed value, even on a turn.
    let gap=174;
    if(eng && !p.inMech && !p.reloading && !p.dashTimer) {
      for(const z of eng.zombies||[]){
        if(!z || z._dead || z.hp<=0 || z.jumpZ>122)continue;
        const d=(z.x-p.x)*p.facing;
        if(d>22 && d<gap)gap=d;
      }
    }
    const change=state.weapon!==p.activeWeaponId;
    const target=smooth((155-gap)/95);
    const close=change ? 0 : (state.close||0);
    state.close=close+(target-close)*(1-Math.exp(-dt*(target>close?23:10)));
    const grip=change ? 0 : (state.grip||0);
    state.grip=grip+((p.shotStanceIdx||0)-grip)*(1-Math.exp(-dt*15));
    rememberKick(state, p, dt);
    const from = state.cycle;
    const dash = (p.dashTimer > 0 || abs(p.vx) > 950) && moving;
    // Ease into a long stride, then let the leading heel take the load.
    // The leg keeps its momentum if a wall cuts the dash short.
    if(dash && !state.dash){
      state.lunge=0;
      state.dashBack=direction<0?1:0;
    }
    if(dash)state.dashBack+=clip((direction<0?1:0)-state.dashBack,-dt*12,dt*12);
    state.dash=clip(state.dash+(dash?dt/.093:-dt/.143));
    if(state.dash)state.lunge=min(1,(state.lunge||0)+dt/.21);
    state.speed = clip(state.speed + (moving ? dt * 6 : -dt * 8));
    const run=direction>0&&moving&&!dash?p.runUp?.power||0:0;
    state.race=(state.race||0)+clip(run-(state.race||0),-dt*5.8,dt*4.4);
    if (!moving) return 0;
    // Walk when retreating or slowed. Accelerate over the first stride.
    const pace = direction < 0 ? 0 : smooth((abs(p.vx) - 125) / 60) * smooth(state.speed);
    state.pace += clip(pace - state.pace, -dt * 7.5, dt * 7.5);
    const distance = (mix(gait.walk.dist,gait.run.dist,state.pace)+stretch(state.race)) * scale;
    state.cycle += (direction * (dash ? min(abs(dx), dt * 305) : min(70, abs(dx)))) / distance;
    const mark = direction > 0 ? 0 : mix(gait.walk.release, gait.run.release, state.pace);
    const next = Math.floor((state.cycle - mark) * 2);
    if (dash || next === Math.floor((from - mark) * 2)) return 0;
    // A backwards stride crosses the toe-off key in reverse. Use the
    // actual heel or toe under load for footprints in either direction.
    const side=(next+(direction<0?1:0))%2===0 ? 1 : -1;
    const planted=stride(frac(state.cycle+(side===1?0:.5)),side,state.pace,state.race);
    const move=clip(p._moveBlend??1);
    const poseX=mix(side<0?97:-106,planted.point[0],move);
    const tip=move>.995?planted.tx:contact(planted.a*move)[1];
    state.contactX=p.x+p.facing*scale*(poseX-.275*side*47+tip);
    return side;
  }

  const stretch=r=>gait.run.dist*.24*r;
  function stride(p,side,q,race=0){
    const pose=paceFoot(p,side,q);
    if(!race)return pose;
    // A faster cycle gets a longer stride, not just faster-moving legs.
    // The ankle travels exactly one extra interval per cycle. Both ends
    // of the airborne return retain the planted velocity.
    const release=mix(gait.walk.release,gait.run.release,q);
    const u=clip((p-release)/(1-release));
    pose.point[0]+=stretch(race)*(release*.5-p+smooth(u));
    if(!pose.ground){
      const lift=32*race*sin(PI*u)**2;
      pose.point[1]-=lift;pose.h+=lift;
    }
    return pose;
  }
  function paceFoot(p, side, q) {
    const W = gait.walk,
      R = gait.run;
    if (q === 0 || q === 1) return foot(q === 0 ? W : R, p, side);
    // Retiming at release keeps one clean contact interval rather than
    // interpolating a planted foot with one that has already lifted.
    const release = mix(W.release, R.release, q),
      ground = p <= release;
    const u = ground ? p / release : (p - release) / (1 - release);
    const get = g => foot(g, ground ? u * g.release : g.release + u * (1 - g.release), side);
    const l = get(W),
      r = get(R),
      a = mix(l.a, r.a, q),
      [rise, tx] = contact(a);
    const pos = at(l.point, r.point, q),
      h = ground ? 0 : max(0, -pos[1] - rise);
    if (ground) pos[0] = mix(W.flat - 14 * side, R.flat - 3 * side, q) - p * mix(W.dist, R.dist, q) + roll(a);
    pos[1] = -rise - h;
    return { point: pos, p, ground, h, tx, a, roll: roll(a) };
  }

  // Compose auxiliary poses in joint space before solving either leg. Neither
  // facing, hurt flash nor landing modifies the size of the drawing.
  function posture(o) {
    const p = o.player || {},
      state = p._alexMotion;
    const cycle = state?.cycle ?? (o.stridePhase || 0) / tau;
    const time = o.time || 0,
      down = clip(p.downPose || 0);
    const air = clip(o.airBlend ?? ((o.jumpZ || 0) > 5 ? 1 : 0));
    const motion = !o.moving && state?.wasRunning===false && !state?.stop && !state?.dash ? 0
      : clip(o.moveBlend ?? (o.moving ? 1 : 0));
    const move = (motion > 0.995 ? 1 : motion < 0.005 ? 0 : motion) * (1 - down);
    const pace = state?.pace ?? ((o.animDir || 1) < 0 ? 0 : 1);
    const q = move * pace;
    // The final kill stops player updates, but the movement blend still
    // decays. Settle both feet even when the last shot lands mid-dash.
    const dash = smooth(min(state?.dash || 0, 2 * motion)) * (1 - down);
    const lunge = state?.lunge ?? 1;
    const flight = dash ? sin(PI * smooth(lunge)) : 0;
    const land=smooth((lunge-.67)/.33);
    const dashBack=state?.dashBack||0;
    const coil=state?.dash ? sin(PI*clip(lunge/.38))*(1-down) : 0;
    const landing=dash*smooth((lunge-.72)/.28);
    const pivot=state?.turn;
    const turn=pivot?sin(PI*smooth((pivot.age+.03)/.235))*pivot.brake*(1-dash)*(1-down):0;
    const arrest=state?.stop;
    const stop=arrest ? sin(PI*smooth(arrest.age/.26))*(1-down) : 0;
    const struck=p.struck;
    const delay=struck?time-struck.t:1;
    const recoil=delay<0||delay>.32?0:struck.side*(p.facing||1)*struck.strength*(1-down);
    // Lead with the head, then recover the shoulders and finally the knees.
    const skid=delay>=.4?0:(struck?.slide||0)*sin(PI*clip(delay/.4)**.65)*(1-dash)*(1-down);
    const snap=recoil*sin(PI*clip(delay/.19)**.65)*(1+.29*skid);
    const reel=recoil*sin(PI*clip((delay-.014)/.285)**.72)*(1+.48*skid);
    const life=time+(p.bodyClock||0);
    const breath = sin(life * 2.7) * (1 - move) * (1 - down);
    const swing=1-clip(p.meleeSwing||0);
    const attack=p.meleeSwing ? .55*sin(PI*swing)+.67*(
      sin(PI*clip(swing/.38)) + (p.meleeStyleIdx===3?sin(PI*clip((swing-.4)/.38)):0)) : 0;
    const loadGun=state?.reload>0 ? sin(PI*clip(state.reload))*
      (p.reloading ? 1:1-smooth(state.release/.18)) : 0;
    const close=/^(chainsaw|katana|lightsaber)$/.test(p.activeWeaponId) ? 0 : (state?.close||0);
    const hit = o.hurt ? 1 : 0;
    const back = clip(-(o.leanBlend ?? o.animDir ?? 1)) * move;
    const hurdle=p.vault;
    const arc=hurdle?.u||0;
    const aligned=hurdle&&hurdle.dir===p.facing;
    const lift=smooth(arc/.224)*(1-smooth((arc-.713)/.287))*(1-down);
    const braceRail=smooth(arc/.212)*(1-smooth((arc-.345)/.207))*(1-down);
    const palm=aligned?smooth((arc-.055)/.188)*(1-smooth((arc-.334)/.146))*(1-down):0;
    const clearRail=smooth((arc-.37)/.201)*(1-smooth((arc-.715)/.24))*(1-down);
    const after=p.vaultLand==null?1:time-p.vaultLand;
    const touchDown=(1-smooth((after-.047)/.159))*(1-down)*(1-dash);
    const hitch=p.hitch;
    const board=(hitch?.plant||0)*(1-down)*(1-dash);
    const run=p.runUp;
    const race=move*(1-dash)*(state?.race||0);
    const rushAge=run?time-run.hit:1;
    const follow=rushAge>=0&&rushAge<.38?1-smooth((rushAge-.074)/.306):0;
    const shoulder=p.facing===1&&run?max(run.wind,follow)*(1-dash)*(1-air)*(1-down):0;
    const fly=hitch?.stage==='strike'?sin(PI*clip((time-hitch.leap)/.53)):0;
    const stompAge=p.stamp?time-p.stamp.at:1;
    const stamp=stompAge<.39&&!dash&&!down&&!board;
    const stomp=stamp?smooth((stompAge-.051)/.103)*(1-smooth((stompAge-.153)/.229)):0;
    const s=p.frontKick;
    const age=s?time-s.at:1;
    let boot;
    if(s&&age>=0&&age<.395&&s.dir===p.facing&&!down&&!dash){
      const rise=smooth(age/.082)*(1-smooth((age-.255)/.14));
      const extend=smooth((age-.042)/.084)*(1-smooth((age-.162)/.11));
      boot={rise,extend,low:s.low,plant:clip(93+(s.x0-p.x)*s.dir/scale,-155,132)};
    }
    if(aligned&&arc>.36&&arc<.972){
      // A scissor kick clears the top bar. Draw and test the heel in
      // the same part of the jump, even on a long update.
      const rise=smooth((arc-.36)/.172)*(1-smooth((arc-.741)/.231));
      const extend=smooth((arc-.391)/.19)*(1-smooth((arc-.689)/.16));
      boot={rise,extend,low:false,air:true};
    }
    // The aft boot is under the pack in a low two-handed stance. Set
    // both contacts before solving the pelvis, then blend into the stride.
    const planted=1-clip(max(down,air,dash,board,lift,boot?.rise||0));
    const feet = (phase, side) => {
      const raw = stride(phase, side, pace, state?.race);
      if (move === 1 && !air && !down && !dash && !pivot && !skid && !boot && !lift) return raw;
      const forward = side < 0;
      const plant = (forward ? 97-64*planted : -106-145*planted) + (forward ? .8 : -1)*(o.stance||0);
      let x = mix(plant, raw.point[0], move);
      let a = raw.a * move,
        h = raw.h * move;
      if (air > 0 || dash > 0) {
        const k = max(air, dash);
        const reach = smooth(lunge / .78);
        // Backward dash leads with the rear boot. The other heel folds up
        // under the knee while the torso stays pointed at the target.
        const fx=forward?97+81*reach:-189-9*flight;
        const bx=forward?136-61*flight-47*land:-117-67*reach;
        x=mix(x,mix(fx,bx,dashBack),k);
        const fa=forward?-.08-.24*flight:.91+.39*flight;
        const ba=forward?.24+.46*flight:.21+.3*flight;
        a=mix(a,mix(fa,ba,dashBack),k);
        const fh=forward?air*74+57*flight:air*101+dash*(23+17*flight);
        const bh=forward?27+68*flight-22*land:23*flight;
        h=mix(h,mix(fh,bh,dashBack),k);
      }
      if(pivot && pivot.age<.158 && !down){
        const prev=pivot.feet[forward?0:1];
        const pin=clip((prev.x-p.x)*(p.facing||1)/scale+.275*side*47,-190,190);
        const weight=(1-smooth(pivot.age/(prev.h<6?.117:.158)))*(1-dash);
        x=mix(x,pin,weight);
        a=mix(a,prev.a*.74,weight);
        h=mix(h,prev.h,weight)+sin(PI*weight)*(prev.h<6?4:24);
      }
      if(arrest && !down && !dash){
        const index=forward?0:1, planted=index===arrest.support;
        const old=arrest.feet[index];
        const pin=clip((old.x-p.x)*(p.facing||1)/scale+.275*side*47,-190,190);
        const set=smooth((arrest.age-(planted?.096:.008))/(planted?.136:.125));
        x=mix(pin,plant,set);
        a=old.a*(1-smooth(arrest.age/(planted?.081:.14)));
        h=old.h*(1-smooth(arrest.age/(planted?.062:.123)))+sin(PI*set)*(planted?11:22);
      }
      if(skid>0){
        // Catch the body on the heel closest to the direction of travel.
        // The trailing foot lifts late and drops back on the road.
        const leading=forward===(struck.side*(p.facing||1)<0);
        const travel=leading?(forward?164:-166):(forward?122:-127);
        x=mix(x,travel,skid);
        a=mix(a,leading?(forward?-.31:.29):(forward?.18:-.14),skid);
        h=mix(h,leading?0:42*clip((delay-.035)/.14),skid);
      }
      if (down > 0) {
        x = mix(x, forward ? 118 : -178, down);
        a = mix(a, forward ? 0 : 1.3, down);
        h *= 1 - down;
      }
      if(stamp&&!boot){
        const lift=smooth(stompAge/.075)*(1-smooth((stompAge-.075)/.057));
        const w=smooth(stompAge/.06)*(1-smooth((stompAge-.204)/.154));
        const kick=forward===p.stamp.leg;
        const reach=clip((p.stamp.x-p.x)*p.facing/scale,-127,157);
        x=mix(x,kick?reach:-reach*.39,w);
        a=mix(a,kick?-.32*lift:.15*stomp,w);
        h=mix(h,kick?123*lift:0,w);
      }
      if(board>0){
        // Brace both soles on the step. The far knee loads first as
        // the suspension takes the weight of the rider.
        x=mix(x,forward?109:-107,board);
        h=mix(h,0,board);a=mix(a,0,board);
      }
      if(lift>0){
        const trailing=forward?clearRail:1-clearRail;
        x=mix(x,forward?125-247*clearRail:-176+181*clearRail,lift);
        a=mix(a,forward?-.33+.87*clearRail:.9-.44*clearRail,lift);
        h=mix(h,155+23*trailing+31*braceRail,lift);
      }
      if(boot&&forward&&!boot.air){
        x=mix(x,boot.plant,boot.rise);
        a=mix(a,.056,boot.rise);
        h*=1-boot.rise;
      }
      if(fly&&forward){
        x=mix(x,-129,fly);
        h=mix(h,133,fly);
        a=mix(a,1.04,fly);
      }
      const [rise, tx] = contact(a);
      return {
        a,
        h,
        ground: h < 0.01,
        point: [x, -rise - h, mix(side * 47, raw.point[2], move)],
        p: phase,
        tx,
        roll: roll(a),
      };
    };
    const kick = clip(p.shotKickAnim || 0);
    const auto = automatic[p.activeWeaponId];
    let arm = kick ? spline(1-kick, recoilArm) : 0;
    let body = kick ? spline(1-kick, recoilBody) : 0;
    let opposite = 0;
    // The pistol snaps at the wrist, a long gun loads the stock, while
    // a scattergun rocks both shoulders and has a slower return.
    if (kick && !auto) {
      const id=p.activeWeaponId;
      if (id==='pistol' || id==='deagle') {
        const charged=id==='deagle'&&p._lastVolley?.heavyRound;
        arm*=charged?1.63:id==='pistol'?1.17:1.08;
        if(charged)body=spline((1-kick)**1.17,recoilBody)*1.34;
        else body*=id==='pistol' ? .84:1.08;
      } else if (id==='doublebarrel' || id==='spas12') {
        arm*=1.17;
        body=spline((1-kick)**1.11,recoilBody)*1.16;
      } else if (id==='sniper' || id==='railgun') {
        arm*=.82;
        body*=1.16;
      }
    }
    if (kick && auto) {
      if (state && state.weapon === p.activeWeaponId) {
        const first = state.phase === p.kickPhase ? 1 : 0;
        // The finish animation can decay the shot without advancing gait.
        const decay = first ? state.pulses[0] - kick : 0;
        for (let i = first; i < state.pulses.length; i++) {
          const remaining = state.pulses[i] - decay;
          if (remaining <= 0) break;
          const impulse = spline(1-remaining, recoilArm);
          if ((i-first) % 2 === 0) opposite += impulse;
          else arm += impulse;
          body += spline(1-remaining, recoilBody);
        }
      }
      arm *= auto[0];
      opposite *= auto[0];
    }
    const brace = kick && p.shotIdleTimer > 0 && !p.meleeSwing
      ? min(1.45, body * (auto ? auto[1] : strongKick.test(p.activeWeaponId) ? 1.35 : .72)) * (1-down)
      : 0;
    const touching=p.cartGrip&&p.facing>0?p.cartGrip.weight*(1-smooth((time-p.cartGrip.at)/.142)):0;
    const bash=p.bashAt==null?0:sin(PI*clip((time-p.bashAt)/.28)**.61);
    const shove=Math.max(touching*.63,bash)*(1-down)*(1-dash);
    const pat=(p.pat?.value||0)*(1-down)*(1-dash)*(p._prevWantShoot||p.reloading||p.muzzleFlash?0:1);
    // Load the hip against the tether even when backpedalling with a
    // raised weapon. The body springs free as the release pin comes out.
    const recoilTow=p.towRelease==null?0:1-smooth((time-p.towRelease)/.23);
    const tow=(p.tow||recoilTow)*(o.flipX||1)*(1-dash)*(1-down);
    const M = solve(cycle, { planted:planted*(1-move), q, braceRail, clearRail, touchDown, race, shoulder, sweep:run?.low, boot, board, fly, stomp, shove, pat, tow, move, breath, down, attack, air, dash, flight, land, back, hit, feet, brace, pressure:p.pressure, close, loadGun,
      turn,stop,reel,snap,dashBack,coil,landing });
    M.palm=palm;M.braceRail=braceRail;M.brace=brace;M.touching=touching*(1-down)*(1-dash);M.shove=shove;M.pat=pat;M.boot=boot?.rise||0;
    M.turn=turn;M.stop=stop;
    M.rail=board*(p._prevWantShoot||p.meleeSwing?0:1)*(1-loadGun);
    M.flying=fly;M.race=race;M.shoulder=shoulder;
    M.dash=dash;M.dashBack=dashBack;
    M.flap=turn+.43*stop+.66*abs(snap)+.28*shoulder;
    M.close=close;
    M.armKick = arm;
    M.oppositeKick = opposite;
    M.motion = move;
    M.planted = planted*(1-move);
    M.drift = life * 2.1;
    M.blink = down > 0.65 || o.hurt || (!move && (life + 0.8) % 3.4 < 0.09);
    return M;
  }

  // Per-drawing measurements. Width in drawing pixels and three normalized
  // points, respectively trigger, support hand and muzzle. The Uzi and its
  // gripping hand share a single original painted surface.
  // prettier-ignore
  const mounts={
   pistol:         [232,.179,.592,.25,.68,.982,.205],
   deagle:         [184,.222,.54,.24,.68,.995,.20],
   mp5:            [334,.313,.625,.628,.42,.992,.332],
   ak47:           [422,.326,.534,.633,.363,.988,.196],
   doublebarrel:   [365,.233,.585,.633,.444,.987,.217],
   shotgun:        [433,.262,.567,.678,.485,.974,.298],
   spas12:         [392,.167,.698,.651,.538,.971,.438],
   m4laser:        [390,.302,.666,.619,.461,.984,.42],
   crossbow:       [397,.343,.691,.639,.611,.992,.43],
   flamer:         [414,.202,.596,.492,.77,.984,.216],
   scar:           [421,.299,.711,.603,.48,.992,.368],
   cryo:           [421,.218,.647,.527,.69,.985,.45],
   sniper:         [466,.262,.718,.584,.572,.997,.465],
   grenadelauncher:[412,.303,.66,.654,.656,.991,.317],
   tesla:          [412,.162,.641,.48,.56,.991,.37],
   m249:           [436,.309,.635,.613,.536,.986,.34],
   minigun:        [480,.098,.362,.413,.18,.982,.462],
   rpg:            [470,.553,.763,.332,.57,.99,.42],
   plasma:         [381,.146,.659,.67,.835,.963,.408],
   railgun:        [458,.238,.705,.566,.72,.993,.439],
   chainsaw:       [449,.148,.69,.414,.26,.996,.61],
   katana:         [595,.186,.48,.11,.5,.984,.111],
   lightsaber:     [610,.213,.503,.115,.5,.994,.51]
  }
  function place([x, y], dx, dy, a) {
    return [x + dx * cos(a) - dy * sin(a), y + dx * sin(a) + dy * cos(a)];
  }
  function depthPoint([x, y], z) {
    return [x + 0.275 * z, y - 0.078 * (z - 47), z];
  }
  function forward(a, u, b, upper, lower, k) {
    const s = pr(a.shoulder),
      e = place(s, upper, 0, u);
    const w = place(e, lower, 0, b);
    a.elbow = at(a.elbow, depthPoint(e, a.elbow[2]), k);
    a.wrist = at(a.wrist, depthPoint(w, a.wrist[2]), k);
    const E = pr(a.elbow),
      W = pr(a.wrist);
    a.pitch = Math.atan2(W[1] - E[1], W[0] - E[0]) + (a.near ? 0.085 : 0.091);
  }
  // A rifle pivots at the shoulder pocket. The trigger wrist is free to
  // bend relative to the forearm. Keep both bone lengths through the
  // transition from carry, through the shot, then back to the low ready.
  // Local offsets also keep high rails and optics clear of Alex's chin.
  const rests={
    ak47:[157,52],scar:[158,58],m4laser:[157,69],sniper:[162,61],
    doublebarrel:[151,50],spas12:[153,78],m249:[166,63],
    mp5:[148,53],crossbow:[157,50],grenadelauncher:[160,54],
    railgun:[166,68],rpg:[152,59],
  };
  function rest(m,a,mount,axis,pulse,amount){
    const fixed=clip(amount);
    if(fixed<.001)return;
    const kick=clip(pulse,0,1.67);
    // Incline the camera-facing shoulder to receive the moving stock.
    const recoil=kick*(1-.38*m.motion);
    a.shoulder[0]-=fixed*(3+11*recoil);
    a.shoulder[1]-=fixed*(16-6*m.q+5*recoil);
    const s=pr(a.shoulder);
    const hand=place(s,mount[0]-8*recoil,mount[1]+13*m.motion,axis);
    // Firing at an overhead target lifts the wrist but leaves the
    // comb below the cheek. The support hand follows the actual barrel.
    hand[1]+=max(0,-axis)*132;
    const w=place(hand,-65,9,axis);
    const old=pr(a.wrist);
    const x=mix(old[0],w[0],fixed)-s[0],y=mix(old[1],w[1],fixed)-s[1];
    const d=clip(hypot(x,y),36,203.5);
    const dir=Math.atan2(y,x);
    const u=dir+Math.acos(clip((d*d+117*117-87*87)/(234*d),-1,1));
    a.elbow=depthPoint(place(s,117,0,u),a.elbow[2]);
    a.wrist=depthPoint(place(s,d,0,dir),a.wrist[2]);
    a.pitch=mix(a.pitch,axis,fixed);
    m.head[0]+=fixed*(7-4*recoil);
    m.head[1]+=fixed*(6-3*recoil);
    m.tilt+=fixed*(.046-.037*recoil);
  }
  function support(a, point, pitch) {
    const s = pr(a.shoulder);
    // Rotate around the contact patch. A change of palm angle must not lift
    // the fingers away from the support or move them through the receiver.
    let angle = pitch,
      e,
      w;
    for (let i = 0; i < 3; i++) {
      const wrist = place(point, -65, 22, angle);
      const dx = wrist[0] - s[0],
        dy = wrist[1] - s[1];
      const d = hypot(dx, dy) || 1;
      const r = clip(d, 36, 193);
      const u = Math.atan2(dy, dx) + Math.acos(clip((r * r + 107 ** 2 - 88 ** 2) / (214 * r), -1, 1));
      e = place(s, 107, 0, u);
      w = place(s, r, 0, Math.atan2(dy, dx));
      if (i < 2) angle = pitch + clip(Math.atan2(w[1] - e[1], w[0] - e[0]) - pitch, -0.43, 0.34);
    }
    a.elbow = depthPoint(e, a.elbow[2]);
    a.wrist = depthPoint(w, a.wrist[2]);
    a.pitch = angle;
    a.hand = 'support';
  }
  // Grip the top edge with the free hand. When carrying two weapons
  // Alex rests the heel of the far hand here and fires with the near one.
  function plantPalm(a,o,M,prior,pitch){
    const p=o.player;
    const unit=scale*(o.height||212)/212;
    const anchor=[(p.vault.x-p.x)*p.facing/unit,(-79+p.jumpZ)/unit];
    const s=pr(a.shoulder);
    const angle=Math.atan2(anchor[1]-s[1],anchor[0]-s[0]);
    support(a,at(prior,anchor,M.palm),mix(pitch,angle-.22,M.palm));
  }
  function muzzle(a) {
    const w = pr(a.wrist);
    return a.near ? place(w, 169, -61, a.pitch) : place(w, 164, -63, a.pitch);
  }

  // The blade is horizontal at the same instants as the first and second
  // damage events in PlayerSystem. The other hand balances the swing.
  // prettier-ignore
  const cuts=[
   [[0,-.8],[.076,-1.28],[.16,-.16],[.35,.67],[.65,.24],[1,-.8]],
   [[0,-.8],[.078,.60],[.16,.037],[.35,-1.21],[.59,-1.39],[1,-.8]],
   [[0,-.8],[.075,-.29],[.16,-.045],[.39,-.06],[.63,-.31],[1,-.8]],
   [[0,-.8],[.078,-1.12],[.16,-.13],[.35,.55],[.44,.68],[.56,-.1],[.73,-1.23],[1,-.8]]
  ]
  // Keep the grip, support hand and barrel on a single axis, then relax the
  // forearm after the burst. A turn or weapon swap cancels the lowered aim.
  function lowAim(p, id) {
    const a = p._lowAim;
    return a && a.id === id && a.dir === p.facing
      ? a.angle * smooth(((p.shotIdleTimer || 0) - .68) / .2) : 0;
  }
  function equip(M, o, id, aspect, stats, pose) {
    const p = o.player || {},
      t = o.time || 0;
    const [far, near] = M.arms;
    const down = clip(p.downPose || 0),
      carry = M.motion,
      run = M.q;
    const idle = sin((t+(p.bodyClock||0)) * 2.7) * (1 - carry);
    const beat = sin(2 * M.t - 0.74) * carry;
    const state = p._alexMotion;
    const recovering = !p.reloading && state && state.weapon === id && state.reload > 0;
    const reload = p.reloading ? reloadFraction(p) : recovering ? state.reload : 0;
    const reach = recovering ? (1 - smooth(state.release / .135)) * (1 - smooth(down / .65)) : 1;
    const ready = smooth(reload / .34) * (recovering ? 1 - smooth((state.release - .06) / .18) : 1);
    // Bring the barrel back in line as the new magazine comes up. A quick
    // reload may fire immediately while the support hand is still returning.
    const handleWeight = recovering && (p.muzzleFlash > 0 || p.shotKickAnim > 0) ? 0 : reach;
    const lift = smooth(reload / .21) * (1 - .68 * smooth((reload - .21) / .15))
      * smooth((1 - reload) / .18) * handleWeight;
    const rack = sin(PI * smooth((reload - .67) / .19)) * handleWeight;
    const aim = (p.muzzleFlash > 0 ? 1 : max(ready, smooth((p.shotIdleTimer || 0) / .2))) * (1 - lift) * (1 - down);
    const dip = lowAim(p, id) * aim;
    M.tilt+=dip*(dip<0 ? .57 : .503)*(1-M.shove)*(1-M.dash)*(1-M.boot);
    const recoilWeight = (1-lift) * (1-down);
    const kick = (M.armKick + M.oppositeKick) * recoilWeight;
    const blade = id === 'katana' || id === 'lightsaber';
    const dual = (id === 'uzi' || id === 'mp5') && stats.dualWield;
    const side = (p.kickPhase || 0) % 2 === 1 ? 0 : 1;
    const big = strongKick.test(id);
    const close=(M.close||0)*(1-lift)*(1-down)*(1-reload);
    const manner=clip(state?.grip||0,0,2)*(1-down)*aim*(1-lift);
    const check=id==='pistol'||id==='deagle' ? sin(PI*smooth(1-clip(p.gunSpinTimer||0)))*
      (1-close)*(1-down)*(1-run)*(reload ? 0 : 1) : 0;
    const taking=p.pickupAt==null?0:1-smooth(((o.time??0)-p.pickupAt)/.32);
    const pickup=taking*(1-down)*(1-reload)*(1-kick);
    const pumpGun=id==='spas12'||id==='shotgun';
    const breech=id==='doublebarrel';
    const swap=sin(PI*clip((reload-.07)/.81))*handleWeight;
    const open=breech ? smooth((reload-.055)/.18)*(1-smooth((reload-.61)/.19))*handleWeight : 0;
    M.breech=open;
    const pump = sin(PI * clip(((p.pumpCycleAnim || 0) - 0.12) / 0.7));
    const bolt = sin(PI * clip(((p.boltCycleAnim || 0) - 0.1) / 0.7));
    M.dual = !!dual;
    M.muzzle = null;
    if (!o.player) {
      for (const a of M.arms) {
        const f = a.near ? 1 : -1;
        forward(a, 1.58 + f * 0.42 * sin(M.t) * carry, 1.14 + f * 0.45 * sin(M.t) * carry, 114, 83, 1);
        a.hand = 'fist';
      }
      return;
    }
    let gun;
    const hand = id === 'uzi' && !pose ? 'uzi' : 'fist';
    const style = p.meleeStyleIdx || 0;
    const extension = q => sin(PI * clip(q / 0.32)) + (style === 3 ? sin(PI * clip((q - 0.4) / 0.32)) : 0);
    const upper = reach => 1.36 + 0.1 * near.drive - 0.77 * reach + down * 0.28;
    const lower = reach => -0.18 - 0.017 * beat - 0.06 * reach + down * 0.45;
    const cut = q => spline(q, cuts[style] || cuts[0]) + 0.62 * down;
    if (dual) {
      // Free movement uses the exact two hand poses of the A2 preview. During
      // a burst only the firing arm absorbs the main part of the recoil.
      for (const a of M.arms) {
        const n = a.near;
        const own = (n ? 1 : 0) === side;
        const pulse = recoilWeight * (own ? M.armKick + .13 * M.oppositeKick : M.oppositeKick + .13 * M.armKick);
        const k = clip(aim + lift + down);
        if (k > 0) {
          // Let the shoulders rotate in depth as the guns rise. The upper
          // magazine and the lower muzzle stay separated throughout the burst.
          const farReach = mix(72, 55, run);
          a.shoulder[1] -= n ? 0 : 32 * k * (1 - down);
          a.shoulder[0] -= n ? 9 * k : 0;
          forward(
            a,
            (n ? 1.905 : 0.13) + 0.019 * beat + 0.065 * pulse + lift * (n ? 0.34 : 0.24) + down * (n ? 0.09 : 0.85),
            (n ? -0.074 : -0.09) + dip - 0.04 * pulse + lift * (n ? 0.34 : -0.21) + down * (id === 'uzi' ? 0.67 : 0.43),
            n ? 116 : farReach,
            n ? 87 : farReach - 8,
            k
          );
        }
        // With two guns, brace the handle with the heel of the far hand.
        // Keep both guns visible and leave the firing arm free throughout.
        const press=max(M.rail,M.touching)*(1-down)*(1-reload)*(1-kick);
        if(press>.001&&!n){
          const unit=scale*(o.height||212)/212;
          const anchor=M.rail
            ? [(p.hitch.grip-p.x)*p.facing/unit,(-134+p.jumpZ)/unit]
            : [(p.cartGrip.x-p.x)/unit,(p.cartGrip.y+(p.jumpZ||0))/unit];
          const target=place(pr(a.wrist),65,-9,a.pitch);
          const align=mix(a.pitch,-.94,press);
          support(a,at(target,anchor,press),align);
        }
        a.hand = hand;
      }
    } else {
      const sidearm = id === 'pistol' || id === 'deagle';
      const high = id === 'm4laser' || id === 'sniper' || id === 'rpg' || id === 'scar' || id === 'm249';
      const heavy = id === 'minigun' || id === 'chainsaw' || id === 'plasma';
      const jolt = kick * (big ? 1.52 : 1);
      let u = (sidearm ? .89+.043*M.planted : id === 'uzi' ? 1.17 : heavy ? 1.46 : 1.31) + 0.115 * carry + 0.055 * near.drive;
      let b = 0.048 + 0.073 * run + 0.022 * beat + 0.016 * idle;
      if(sidearm)b-=.082*M.planted;
      u = mix(u, sidearm ? 0.57 : id === 'uzi' ? 0.92 : heavy ? 1.22 : 1.12, aim) + jolt * 0.093;
      b = mix(b, -0.085 - 0.016 * beat, aim) - jolt * (sidearm ? 0.135 : 0.061);
      if (high) u += 0.05;
      if (id === 'rpg') u -= 0.33;
      if (id === 'chainsaw') {
        const bite=p.sawBite||0;
        const churn=sin(t*43);
        u+=.096*bite*churn+swap*.44;
        b=.024+.046*sin(t*38)*aim-.26*bite+.055*bite*churn;
      } else if(!blade) {
        const low=sidearm?clip(manner-1):.19*manner;
        const mount=sidearm?.38:.54;
        u+=mount*close+(sidearm?.19:.14)*low+.33*check;
        b-=close*(sidearm?.12:.044)+check*.71+.049*low;
        if(sidearm)u-=min(manner,1)*.056;
        const tuck=(M.turn*.56+M.stop*.12+M.dash*.36)*(1-reload)*(1-down);
        u+=tuck*(1-.63*aim);
        b-=tuck*.49*(1-aim);
        if(pumpGun) {u+=pump*.22;b-=pump*.078;}
        if(id==='sniper'){u+=bolt*.13;b-=bolt*.06;}
        // Bring the action within reach of the free hand, then seat the
        // new magazine and drive the stock back up to the shoulder.
        // Pull the stock up out of the way, but preserve the barrel axis
        // and the muzzle calculation when firing a round during the shove.
        const tuckGun=(M.shove+M.shoulder+.48*M.race)*(1-reload)*(1-aim)*(1-kick);
        u+=.26*tuckGun+M.boot*.32*(1-aim)+M.braceRail*.47*(1-aim);
        b-=.61*tuckGun+M.boot*.47*(1-aim);
        u+=.49*pickup;
        b+=.58*pickup;
        u+=swap*(breech?.54:sidearm?.37:.43)-.18*rack;
        b+=swap*(breech?-.19:sidearm?-.47:-.29)+rack*.13;
      }
      u += 0.26 * lift + 0.06 * rack + 0.32 * down;
      b = mix(b - 0.35 * lift + 0.034 * rack, sidearm || id === 'uzi' ? 0.66 : heavy ? 0.12 : 0.35, down);
      if (blade) {
        const progress = p.meleeSwing ? 1 - p.meleeSwing : 0;
        const extend = extension(progress);
        u = upper(extend);
        b = lower(extend);
        forward(far, 1.54 + 0.52 * extend, 0.97 + 0.54 * extend, 106, 82, 1);
        far.hand = 'fist';
      }
      if(M.pat>.001&&!blade){
        u=mix(u,2.52,M.pat);
        b=mix(b,sidearm||id==='uzi'?1.84:2.59,M.pat);
      }
      const reachForward=sidearm?M.planted*(1-.65*lift)*(1-M.pat):0;
      forward(near, u, b + dip, 117+4*reachForward, 87+22*reachForward, 1);
      if(rests[id]){
        const pack=rests[id];
        const mount=aim*(1-.64*close)*(1-.73*M.shove)*(1-.84*M.shoulder)
          *(1-.61*M.braceRail)*(1-.7*M.boot)*(1-M.pat)*(1-lift)*(1-down)*
          (1-.7*pickup)*(1-swap)*(1-.57*bolt)*(1-.37*pump);
        rest(M,near,pack,b+dip+.085,jolt,mount);
      }
      near.hand = hand;
    }
    // The reciprocating slide needs clearance below the jaw. As the
    // shoulders roll on a run, let the firing elbow lower and the neck
    // draw back. Keep the barrel angle, flash and support grip together.
    function clearSidearm(a,x,y,w,h){
      const chin=pr(M.head);
      const rear=place(pr(a.wrist),65-x*w,-9-y*h,a.pitch);
      const firing=(1-down)*(1-lift)*(1-M.pat)*(1-swap);
      const back=clip(kick);
      const dx=rear[0]-chin[0]-w*back*.156;
      const dy=rear[1]-chin[1];
      const overlap=smooth((184-dx)/68);
      const low=max(0,71-dy);
      const lower=min(58,low)*overlap*firing;
      const reach=min(33,max(0,162-dx))*smooth((83-dy)/37)*firing;
      M.head[0]-=reach*.39;
      M.head[1]-=lower*.205;
      a.shoulder[0]+=reach*.18;
      a.shoulder[1]+=lower*.24;
      a.elbow[0]+=reach*.17;
      a.elbow[1]+=lower*.795;
      a.wrist[0]+=reach*.61;
      a.wrist[1]+=lower*.795;
    }
    function mounted(a) {
      const [width, x, y, sx, sy, mx, my] = pose || mounts[id] || mounts.pistol;
      const factor = blade ? stats.bladeVisualScale || 1 : 1;
      const w = width * factor,
        h = (width / max(0.65, aspect)) * (1 + (factor - 1) * 0.35);
      if(a.near&&(id==='pistol'||id==='deagle'))clearSidearm(a,x,y,w,h);
      const grip = place(pr(a.wrist), a.near ? 65 : 67, -9, a.pitch);
      const angle = blade
        ? cut(p.meleeSwing ? 1 - p.meleeSwing : 0)
        : a.pitch;
      const pos = (u, v) => place(grip, (u - x) * w, (v - y) * h, angle);
      const start = pos(0, 0),
        tip = pos(mx, my);
      // Sample the same shoulder, wrist and blade curves for the trail at
      // any frame rate, including both halves of a crossing strike.
      if (blade && p.meleeSwing > 0) {
        const shoulder = pr(near.shoulder);
        M.bladeLine = (q, base) => {
          const reach = extension(q), b = lower(reach) + dip;
          const elbow = place(shoulder, 117, 0, upper(reach));
          const hand = place(place(elbow, 87, 0, b), 65, -9, b + 0.085);
          const a = cut(q);
          return [...place(hand, (base - x) * w, (0.50 - y) * h, a),
                  ...place(hand, (mx - x) * w, (my - y) * h, a)];
        };
      }
      const port=id==='pistol'?pos(.44,.12):id==='deagle'?pos(.355,.135):null;
      return { start, angle, w, h, tip, grip, port, support: pos(sx - 0.114 * pump, sy) };
    }
    if((dual||blade)&&M.palm>.001){
      const grip=far.hand;
      plantPalm(far,o,M,place(pr(far.wrist),65,-22,far.pitch),far.pitch);
      if(dual)far.hand=grip;
    }
    if (id !== 'uzi' || pose) {
      M.gun = gun = mounted(near);
      if (dual) M.second = mounted(far);
    }
    const front = gun ? gun.tip : muzzle(near);
    const offHand=dual&&side===0&&M.palm<.075;
    M.muzzle = offHand ? (M.second ? M.second.tip : muzzle(far)) : front;
    M.muzzlePitch = offHand ? far.pitch : near.pitch;
    if (dual || blade) return;

    const base = pr(near.wrist);
    const handle = gun ? gun.grip : place(base, 65, -9, near.pitch);
    const angle = gun ? gun.angle : near.pitch;
    let palm = gun ? gun.support : place(base, 116, -32, angle);
    const pistol = id === 'pistol' || id === 'deagle';
    if (pistol) {
      const loose=smooth((manner-.33)/.59)*(1-reload)*(1-close);
      const brace=place(handle,12,23,angle);
      const guard=place(pr(M.waist),72+30*close,-39-47*check,M.lean);
      palm=at(brace,guard,max(loose,check));
    }
    const cycling = id === 'sniper' && !p.reloading && bolt > 0;
    if (cycling) palm = at(palm, place(handle, 35 - 27 * bolt, -22, angle), bolt);
    if (reload > 0 && reach > 0) {
      const mag = place(handle,breech?99:pistol?0:48,breech?-31:pistol?30:37,angle);
      const belt = place(pr(M.waist), 78, 16, M.lean);
      const latch=place(handle,breech?146:55-48*rack,breech?38:-27,angle);
      const stages = [
        [0, palm],
        [0.13, mag],
        [0.31, belt],
        [0.56, mag],
        [0.66, mag],
        [0.76, latch],
        [0.85, latch],
        [1, palm],
      ];
      const i = stages.findIndex(row => row[0] >= reload);
      const [t0, l] = stages[i - 1],
        [t1, r] = stages[i];
      palm = at(palm, at(l, r, smooth((reload - t0) / (t1 - t0))), reach);
    }
    if(pickup>0)palm=at(palm,place(handle,43,9,angle),pickup);
    const grip=max(M.rail,M.touching)*(1-reload);
    if(grip>.001){
      const unit=scale*(o.height||212)/212;
      const anchor=M.rail
            ? [(p.hitch.grip-p.x)*p.facing/unit,(-134+p.jumpZ)/unit]
            : [(p.cartGrip.x-p.x)/unit,(p.cartGrip.y+(p.jumpZ||0))/unit];
      palm=at(palm,anchor,grip);
    }
    if(M.pat>.001){
      const unit=scale*(o.height||212)/212;
      const anchor=[(p.pat.x-p.x)*p.facing/unit,p.pat.y/unit];
      palm=at(palm,anchor,M.pat);
    }
    const palmAngle=M.pat>.001?mix(angle,.09,M.pat):grip>.001?mix(angle,-.16,grip):angle;
    if(M.palm>.001)plantPalm(far,o,M,palm,palmAngle);
    else support(far,palm,palmAngle);
    if(reload>0 && reach>0 && id!=='pistol' && id!=='chainsaw' && id!=='minigun' && id!=='rpg') {
      const visible=smooth((reload-.265)/.075)*(1-smooth((reload-.523)/.083))*reach;
      if(visible>.001) {
        M.supply={at:place(pr(far.wrist),63,-5,far.pitch),angle:far.pitch,alpha:visible,
          short:id==='deagle',shells:breech || pumpGun,energy:/^(plasma|tesla|railgun|cryo|flamer)$/.test(id)};
      }
    }
    far.wrap = M.pat<.1 && grip<.21 && !pistol && (!reload || reach < .05) && (!cycling || bolt < .06);
  }

  global.AlexMotion = { advance, posture, equip, lowAim, pr, scale, mix, clip, bootPin, bootScale, gait };
})(window);
