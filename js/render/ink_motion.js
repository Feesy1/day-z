(function (global) {
  'use strict';
  const { min, max, sin, cos, hypot, atan2, acos, PI, abs } = Math;
  const tau = PI * 2,
    clamp = (x, l = 0, h = 1) => max(l, min(h, x)),
    mix = (a, b, u) => a + (b - a) * u;
  function smooth(a, b, t) {
    const u = clamp((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  }
  const pulse = (a, b, c, t) => smooth(a, b, t) * (1 - smooth(b, c, t));
  const cycle = (t) => t - Math.floor(t);
  const rotate = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];

  // Per-character contact fraction, bob, toe clearance, arm swing and lean.
  // Distances are world units. The periods follow the original walk cycles.
  const gait = {
    spitter: [0.59, 1.42, 7.3, .78, .022],
    hazmat: [0.593,1.34,6.83,.98,.019],
    screamer: [0.556,1.62,9.12,1.24,.018],
    raider: [0.524,1.66,9.84,1.22,.025],
    tank: [0.64,1.51,7.15,.84,.026],
    riot: [0.603,1.1,7.65,1.03,.019],
    worker: [0.565, 1.6, 8.0, 1.23, 0.014],
    runner: [0.417, 2.723, 14.2, 1.42, 0.024],
    leaper: [0.406, 2.107, 20.5, 1.42, 0.022],
    scientist: [0.576, 0.946, 7.0, 1.12, 0.012],
    bucket: [0.584, 1.294, 6.5, 1.26, 0.013],
    exploder: [0.551, 0.957, 6.8, 1.17, 0.015],
  };

  // The crews have different habits even as an idle group. Weight stays
  // over the same foot solver. All of them still strike on the damage frame.
  const shiftPose=[
    null,
    {spine:.058, neck:-.091, front:.49, rear:-.12, bob:.78, wind:.22},
    {spine:-.086,neck:.113, front:-.17, rear:.56, bob:1.26,wind:-.25},
    {spine:-.042,neck:-.08, front:.68, rear:.31, bob:1.1, wind:.12},
    {spine:.035, neck:.064, front:-.35, rear:-.21, bob:.88,wind:-.19}
  ];

  // Bias the weight transfer above the planted foot. Keep the ankle clock
  // independent of torso inertia and of the delayed knee compression on hit.
  const carriage = {
    hazmat:    { pitch:.016,  list: .023, recoil:.83, delay:.095, yieldY:2.27 },
    screamer:  { pitch:-.014, list:-.035, recoil:1.04,delay:.072, yieldY:1.23 },
    raider:    { pitch:-.053, list: .019, recoil:.96, delay:.084, yieldY:1.7 },
    tank:      { pitch:-.015, list: .052, recoil:.46, delay:.106, yieldY:2.90 },
    riot:      { pitch:-.045, list: .016, recoil:.62, delay:.083, yieldY:2.10 },
    worker:    { pitch: -.016, list: .046, recoil: 1,    delay: .078, yieldY: 1.65 },
    scientist: { pitch: -.045, list: -.032, recoil: 1.13, delay: .071, yieldY: 1.12 },
    runner:    { pitch: -.057, list: .013, recoil: 1.14, delay: .059, yieldY: 2.45 },
    leaper:    { pitch: -.028, list: -.02, recoil: 1.04, delay: .067, yieldY: 2.85 },
    bucket:    { pitch: .009,  list: .035, recoil: .76,  delay: .096, yieldY: 2.18 },
    exploder:  { pitch: .032,  list: -.045, recoil: .69,  delay: .102, yieldY: 2.65 },
    spitter:   { pitch: 0,     list: 0,    recoil: 1,    delay: .078, yieldY: 0 },
  };

  function carriageFor(key, armored) {
    return carriage[key === 'bucket' && armored === false ? 'worker' : key];
  }

  // A soft leather cuff follows the calf but cannot turn sideways
  // on the boot. Use the same hinge during a stride and a fall.
  function cuffAngle(i,calf,foot){
    const deflection=calf-foot+(i?0:.8);
    // Let the fabric turn with a bent knee while keeping the leather
    // anchored to the boot as the leg tucks under the body.
    return foot+.78*deflection/Math.sqrt(1+.82*deflection*deflection);
  }
  // Cubic positions with velocities expressed per swing, not per frame.
  function curve(t, start, end, x0, x1, v0, v1) {
    const u = clamp((t - start) / (end - start));
    return mix(x0, x1, u * u * (3 - 2 * u)) + (end - start) * u * (1 - u) * (v0 * (1 - u) - v1 * u);
  }
  function footprint(rig, leg, i, q, move, limp, air, speed) {
    const [stance, , clearance] = gait[rig.key];
    const fast = rig.fast, runner = rig.key === 'runner';
    // Broad lace-up boots keep more of their tread on wet boards.
    const heel = rig.key==='worker' ? .277 : runner ? .071 : fast ? .395 : .438,
      toe = rig.key==='worker' ? -.384 : runner ? -.62 : fast ? -.69 : -.507;
    const center = rig.home[0] + leg.hip[0];
    const step = speed * stance;
    let x,
      r,
      lift = 0;
    if (q < stance) {
      r = heel * (1 - smooth(0, stance * 0.255, q)) + toe * smooth(stance * (runner ? .491 : .621), stance, q);
      x = speed * (q - stance * 0.5) + leg.roll(r);
    } else {
      const t = (q - stance) / (1 - stance),
        delta = speed * (1 - stance);
      // The Hermite swing inherits ground speed at both ends. Roll is
      // already in the contact points, so there is no toe-off position jump.
      const a = step * 0.5 + leg.roll(toe),
        b = -step * 0.5 + leg.roll(heel);
      const peak = fast ? 0.178 : 0.118,
        before = runner ? .77 : fast ? 0.854 : 0.875;
      const back = a + delta * 0.54 * peak,
        front = b - delta * 0.51 * (1 - before);
      const progress = smooth(peak, before, t);
      x =
        t < peak
          ? curve(t, 0, peak, a, back, delta, 0)
          : t < before
            ? mix(back, front, progress + 0.029 * sin(tau * progress))
            : curve(t, before, 1, front, b, 0, delta);
      const pitch = toe - (fast ? 0.51 : 0.32);
      r = t < 0.31 ? mix(toe, pitch, smooth(0, 0.31, t)) : mix(pitch, heel, smooth(0.31, runner ? .75 : .948, t));
      if(runner){
        // The tall toe sweeps a larger radius than the heel. Interpolating
        // ankle heights made the toe scrape the ground in mid-swing and
        // slide forward before contact. Lift the actual sole in one arc.
        const crest=.25;
        lift=clearance*.46*(t<crest?smooth(0,crest,t):1-smooth(crest,1,t));
      }else{
        const height = leg.footH(toe) + clearance * (fast ? .575 : .84);
        const crest = fast ? .265 : .314;
        const up = t < crest
          ? mix(leg.footH(toe), height, smooth(0, crest, t))
          : mix(height, leg.footH(heel), smooth(crest, 1, t));
        lift = max(0, up - leg.footH(r));
      }
      // Keep the remaining boot close to the road during a hobble.
      if (limp) lift *= rig.key === 'spitter' ? .38 : fast ? .13 : .2;
    }
    // The broad cuff is on the outside of the nearer leg. Keep it
    // forward at rest so its trouser seam leads into its own boot.
    const dock = rig.key==='worker';
    const rest = rig.home[0]+(dock?(i ? -21:19):runner?(i ? -18:18):rig.key==='spitter'?(i ? -15:14):(i ? 12:-14));
    x = mix(rest, center + x + (runner ? 8.95 : fast ? 0.8 : 1.45), move);
    r = mix(dock ? (i ? .115:-.28):runner ? (i ? -.015:-.205):0,r,move);
    lift *= move;
    if (air > 0) {
      x = mix(x, rig.home[0] + (i ? -23 : 30), air);
      r = mix(r, i ? 0.22 : -1.16, air);
      lift = mix(lift, i ? 15 : 19, air);
    }
    return { x, y: -leg.footH(r), lift, r, phase: q, planted: q < stance };
  }

  // A last walking heel is the pivot of the attack. Unroll the loaded
  // sole in place while the other boot completes its airborne step.
  function plant(rig,z,time){
    if(!rig.elbows)return;
    const mark=z._attackFooting;
    if(!z._inMeleeRange||z.perch||z.railJump||z.ride||z.wire||z.jumpZ>4||z.legCrippled||z.trainLaunched){
      if(mark&&mark.release==null)mark.release=time;
      if(mark&&mark.release!=null&&time-mark.release>.17)z._attackFooting=null;
      return;
    }
    const distance=z.stepDistance??z.walkDistance??0;
    if(mark&&mark.release==null&&z.facing===mark.facing&&mark.distance===distance)return;
    const last=z._paintedPose;
    if(!last?.legs||last.legs.length!==2||!last.legs[0].ankle)return;
    const feet=last.legs.map(({ankle:f},i)=>({
      x:f.x,r:f.r,lift:f.lift,planted:f.planted&&f.lift<.1,to:f.x-rig.legs[i].roll(f.r)
    }));
    if(!feet[0].planted&&!feet[1].planted){
      // A runner can reach the player in mid-stride. Land the lowest
      // foot first and carry its existing vertical momentum into the dip.
      const arriving=feet[feet[0].lift<feet[1].lift?0:1];
      arriving.planted=true;arriving.landing=true;
    }
    for(let i=0;i<feet.length;i++){
      const f=feet[i];
      if(!f.planted)f.to=feet[1-i].to>rig.home[0]?-21:16;
    }
    const leading=feet[0].to<feet[1].to?0:1;
    z._attackFooting={time,distance,feet,facing:z.facing,leading};
  }
  function stopBoot(part,ankle,mark,i,time,a){
    const support=mark.feet[i],age=time-mark.time;
    const press=mark.release!=null?1-smooth(0,.15,time-mark.release):1;
    if(!press)return;
    const t=smooth(0,support.landing?.059:support.planted?.124:.15,age);
    const angle=mix(support.r,0,t);
    const to=support.planted?support.to+part.roll(angle):mix(support.x,support.to,t);
    let lift=(1-t)*support.lift+(support.planted?0:sin(t*PI)*4.6);
    let stride=0;
    if(mark.leading===i&&a>0&&support.to>-27){
      // Strike is resolved at 58%. Load the heel before the claw lands,
      // hold through contact and lift again before the retreat.
      const distance=clamp(support.to+27,0,9);
      const ready=mark.feet[1-i].planted?.11:.401;
      const leading=smooth(ready,.559,a),back=smooth(.739,.988,a);
      stride=distance*(leading-back);
      lift+=min(4.5,distance*.68)*(sin(PI*leading)+sin(PI*back)*.81);
    }
    ankle.x=mix(ankle.x,to-stride,press);
    ankle.r=mix(ankle.r,angle,press);
    ankle.lift=mix(ankle.lift,lift,press);
    ankle.y=-part.footH(ankle.r);
    ankle.planted=ankle.lift<.03;
  }

  // Solve the two rigid links from the locked ankle upwards. The femur
  // rotates inside the coat when an ankle nears the limit of its reach.
  // Never stretch the texture or rescale the model to make a foot land.
  function solveLeg(leg, hip, ankle) {
    let x = hip[0],
      y = hip[1],
      dx = ankle.x - x,
      dy = ankle.y - y;
    const d = max(0.001, hypot(dx, dy)),
      a = leg.a,
      b = leg.b;
    const limit = a + b - 0.28;
    const soft = max(0, d - (limit - 3));
    const dist = clamp(d - soft + (3 * soft) / (3 + soft), abs(a - b) + 1, limit);
    const phi = atan2(-dx, dy);
    const upper = phi + acos(clamp((dist * dist + a * a - b * b) / (2 * dist * a), -1, 1));
    const lower = phi - acos(clamp((dist * dist + b * b - a * a) / (2 * dist * b), -1, 1));
    const kx = ankle.x + b * sin(lower),
      ky = ankle.y - b * cos(lower);
    return { x: kx + a * sin(upper), y: ky - a * cos(upper), kx, ky, upper, lower };
  }

  function standing(rig, o, scale) {
    const key = rig.key,
      fast = rig.fast;
    const [, bob, , swing, roll] = gait[key];
    const seed = o.phaseSeed || 0,
      time = o.time || 0;
    // Vary cadence without foot sliding. The stance travels exactly the
    // distance used by the phase clock, including on short strides.
    const style = key === 'spitter' ? 0 : sin(seed * 3);
    const stride = rig.stride * (1 + style * (fast ? .032 : .048));
    const u = cycle(
      o.walkDistance == null ? (o.stridePhase || 0) / tau : (o.actor?.stepDistance ?? o.walkDistance) / (stride * (o.actor?.roadScale ? o.actor.railJump?.scale||1 : scale)) + seed / tau
    );
    const w = u * tau,
      breath = sin(time * (2.7 + .28*style) + seed),
      special = rig.fork && (o.actor?.lungeRush>0||time-o.actor?._lungeAt<.4) || rig.brute && (o.actor?.rockWindup>0 || o.actor?.slamWindup>0 ||
        o.actor?.castSlab || time-o.actor?._slamAt<.31 || time-o.actor?._rockAt<.31),
      a = !special && o.attackLunge > 0 ? 1 - clamp(o.attackLunge) : 0;
    const leap = key === 'leaper',
      run = key === 'runner';
    const z = o.actor;
    const habit=key==='worker' && shiftPose[z?.uniform??o.fallen?.uniform];
    const flying = leap && z?.backLeapAir>0 && z.backLeapDur>0;
    const wire=z?.wire;
    const slam=run&&z?._wireLanded!=null?pulse(-.09,.075,.49,time-z._wireLanded):0;
    const raid=z?.ride;
    const theft=run&&z?.raidCase;
    const stoop=theft?.reach||0;
    const grip=raid?.grip||0;
    const pull=raid?.pull||0;
    const board=z?.railJump;
    const arc = board ? board.progress : flying ? clamp(1-z.backLeapAir/z.backLeapDur) : 0;
    const air = wire ? 1-smooth(.68,1,wire.progress) : raid ? raid.cable?1:smooth(0,.27,raid.arc) : board ? smooth(0,.27,arc)*(1-smooth(.71,1,arc)) : flying ? smooth(0,.27,arc)*(1-smooth(.71,1,arc))
      : z?._postDrop ? smooth(0,71,z.jumpZ||0)*smooth(0,.15,time-(z.vaultAt??z.postBorn)) :
        leap ? smooth(0, 92, max(0, o.jumpZ || 0)) : 0;
    const spitter = key === 'spitter';
    const shot = spitter && (z?.spit || z?.releasePose);
    const interrupted=z?.releasePose ? smooth(.76,.92,z.vent) : 1;
    const high = !!shot?.lob;
    // The animation winds up, discharges exactly at release, then follows
    // through. Locking the target does not lock the pose or the tank.
    const delta = shot ? shot.elapsed - shot.wind : -10;
    const fill = shot ? interrupted*smooth(0, shot.wind - .12, shot.elapsed) * (1 - smooth(-.12, .02, delta)) : 0;
    const send = shot ? interrupted*pulse(-.13, .021, high ? .445 : .33, delta) : 0;
    const vent = spitter ? pulse(0, .32, .92, z?.vent || 0) : 0;
    const duck =
      run && z
        ? pulse(0, 0.27, 0.5, z.sprintDuckTimer || 0)
        : leap && z
          ? z.backLeapWindup > 0
            ? smooth(.48, .135, z.backLeapWindup) * (.61 + .39*smooth(0,.105,z.backLeapWindup))
            : flying ? .61*(1-smooth(0,.098,arc)) : 0
          : clamp(o.duck ?? (o.crouchPose ? 1 : 0));
    const throwPhase=z?.trainLaunched?clamp((z._trainFlightAge||0)/(z._trainFlightTime||.77)):0;
    const tumble=pulse(0,.39,1,throwPhase);
    const swingAge=z?._bootAt==null?1:time-z._bootAt;
    const toss=swingAge<.53?(z._bootForce||1)*pulse(-.014,.147,.408,swingAge):0;
    const lag=swingAge<.53?(z._bootForce||1)*pulse(.022,.194,.461,swingAge):0;
    const buckle=swingAge<.53?(z._bootForce||1)*pulse(.26,.368,.526,swingAge):0;
    const away=(z?._bootDir||1)*(o.flipX||1);
    // A worker hangs limp in the serum, braces against the glass and
    // releases the raised arm over the first part of the drop.
    const immersed=o.wake!=null?1:z?.labAt!=null?1-smooth(0,.24,time-z.labAt):0;
    const wake=o.wake??1;
    const drift=immersed*(1-smooth(.03,.84,wake));
    const shove=immersed*smooth(.28,.92,wake);
    const climb=o.climb||0;
    const push=pulse(.03,.46,1,climb);
    const landing = Math.max(
      z?.landedAt != null ? pulse(0,.079,.246,time-z.landedAt) : 0,
      z?._trainLandedAt!=null ? pulse(0,.068,.28,time-z._trainLandedAt) : 0);
    const urge = run ? duck : 0;
    const load = leap ? duck * (1 - air) : 0;
    const wind = pulse(0, 0.264, 0.51, a);
    const reach = spitter ? pulse(.29,.585,.97,a) : pulse(0.25, 0.58, 1, a);
    const age = z?.flinchTimer > 0 ? .17 - z.flinchTimer : .17;
    const hit = clamp(o.flinch || 0) * (z?.flinchTimer > 0 ? smooth(spitter ? 0 : -.01, spitter ? .042 : .027, age) : 1);
    const direct = (o.hitDir || o.flipX || 1) * (o.flipX || 1);
    // The torso takes the impulse first. Neck and arms follow through
    // while the centre of mass returns over the supporting boot.
    const carriagePose = carriageFor(key, o.hasArmor);
    const compression = spitter ? 0 : (z?.flinchWeight || 0) * pulse(.03, carriagePose.delay, .17, age);
    const follow = direct * compression;
    const heightBias=clamp(((z?.hitHeight??.54)-.32)/.54)-.41;
    const kick = direct * hit * (2 - hit) * carriagePose.recoil * (1+.34*heightBias) - .17*follow;
    // The renderer masks both wound flags when reduced effects are on.
    const detachable = key === 'worker' || spitter;
    const limp = !!o.legCrippled;
    const blend = clamp(o.moveBlend ?? (o.moving ? 1 : 0));
    const move = smooth(0, 1, blend) * (1 - smooth(0, 0.51, a));
    const idle = 1 - move;
    const sway = style * move * sin(w-.38) * (1-air);
    const travel = move * (1-air) * (1-load) * (1-urge) * (1-reach);
    const list = carriagePose.list * travel * sin(w - .65);
    // A wounded scientist breaks into a sprint even with reduced effects.
    // The shoulders lean into the new pace as the flinch wears off.
    const rush = key === 'scientist' && o.enraged ? travel * smooth(.035, .15, age) : 0;
    const cycleHeight = cos(2 * w + (fast ? 0.86 : 0.22));
    const H = rig.home;
    let x = H[0] + move * (0.44 * sin(w - 0.4) + 0.28 * sin(2 * w)) + 2.45 * wind - 5.8 * reach + 3.4 * kick;
    let y =
      H[1] +
      move * (-bob * cycleHeight + 0.35 * sin(w)) + .66*sway +
      idle * (0.45 * breath - 0.58) +
      2 * wind +
      3.1 * reach +
      urge * 3 +
      load * 10 +
      landing * 7 + tumble*3 + push*14 - heightBias*compression*5 +
      18 * list + carriagePose.yieldY * compression * (1-air) + 1.65*rush -
      air * 3;
    // Keep room for the weighted shin between knee and boot as a
    // worker rises into a two-handed grab.
    if(key==='worker'&&!limp)y-=(3.21*idle+1.37*reach)*(1-air)*(1-push);
    if (limp) y += 2 + 2.6 * move * sin(w + 0.5);
    // Spine and head rotate about anatomical anchors while their volume stays fixed.
    let lean =
      carriagePose.pitch * travel + list - .087*rush +
      roll * move * sin(2 * w + 0.21) + .032*sway + .015*style*idle +
      idle * (0.006 * breath + 0.046) +
      0.093 * wind -
      0.258 * reach +
      0.172 * kick -
      0.079 * urge -
      0.09 * load -
      0.09 * landing -
      0.043 * air;
    if(theft){
      lean-=.39*stoop+(theft.lift?.11:0);
      y+=10*stoop;
      x-=5.4*stoop;
    }
    // The runner commits shoulder first. A leaper draws the hips back
    // and rakes downward. Both reach the same 58% damage frame.
    if(a>0&&(run||leap)&&!air){
      x+=(run?3.5:1.55)*wind-(run?5.1:2.55)*reach;
      y+=(run?3.65:1.45)*wind+(run?-.86:1.91)*reach;
      lean+=(run?.075:-.088)*wind+(run?-.087:.056)*reach;
    }
    if(a>0&&rig.tie){
      // A quick two-handed grab. The wounded rush throws the collar
      // forward but never alters the contact tick or the damage range.
      x+=2.6*wind-(3.9+1.5*rush)*reach;
      y+=2.1*wind-1.6*reach;
      lean+=.092*wind-.072*reach;
    }else if(a>0&&key==='bucket'){
      // The heavy shoulder leads a low, planted blow. Once disarmed
      // the same step carries the lighter chest a little further.
      x+=1.2*wind-(o.hasArmor===false?3.7:2.6)*reach;
      y+=3.8*wind+2.35*reach;
      lean+=.038*wind-.063*reach;
    }
    const foot=z?._attackFooting;
    if(foot&&!foot.release&&fast){
      const dt=time-foot.time;
      y+=2.5*pulse(.042,.11,.203,dt);
    }
    if(o.stance)y+=o.stance*.39;
    const loose=habit?(1-air)*(1-reach)*(1-push):0;
    if(loose){
      lean+=habit.spine*loose;
      y+=loose*move*bob*(1-habit.bob)*cycleHeight;
    }
    if(toss||buckle){
      lean+=(.49*toss-.245*buckle)*away;
      x+=(6.3*toss-1.6*buckle)*away;
      y+=4.5*toss+8*buckle;
    }
    if(z?._parryAt!=null){
      const rock=pulse(0,.15,.45,time-z._parryAt);
      lean+=.34*rock*direct;
      y+=4.5*rock;
    }
    if(immersed){
      lean+=(-.123+.05*breath)*drift+.085*shove;
      y+=4.5*immersed*sin(PI*wake);
      x-=4.2*shove;
    }
    lean-=push*.34;
    if(raid){
      lean-=.24*air+.13*pull-.08*grip;
      x+=air*(3.3-6.2*pull);
      y+=4.2*grip+1.5*pull;
    }
    if(wire){
      lean+=(-.31+.087*sin(wire.age*7.7)+.53*wire.progress)*air;
      x+=air*(5-8*wire.progress);
      y+=air*(2.5*sin(6.7*wire.age)-2.5);
    }
    if(slam){lean+=.31*slam;y+=16*slam;x-=4.2*slam;}
    if (board) {
      const dt=board.car.age-board.release;
      const crouch=pulse(-.38,-.095,.075,dt);
      lean+=.29*crouch+(leap ? 0 : .21-.43*arc)*air;
      y+=9.6*crouch-2.1*air;
      x-=crouch*2.7;
    }
    if (limp) lean -= 0.052 + 0.04 * move * sin(w + 0.23);
    if (leap) {
      // The torso rises out of the crouch. Shoulders lead on takeoff,
      // feet lead on the way down, then the weight shifts over both boots.
      x += 2.4*load - 2.5*air + 4.1*landing;
      y += 3*load + 4.2*landing - .9*air;
      lean += air*(.18-.38*arc) + .25*landing;
    }
    if (spitter) {
      x += (high ? -2.7 : 3.8) * fill + (high ? 2.4 : -7.9)*send + 1.6*vent - 4.1*reach;
      y += (high ? 11.6 : 1.9)*fill + (high ? -4.1 : 4.8)*send + 5.2*vent + 1.7*reach;
      lean += (high ? -.245 : .188)*fill + (high ? .14 : -.248)*send - .23*vent + .055*reach;
    }
    const gear=rig.fork||rig.gas||rig.voice?
      global.HazardCrew.pose(rig,z,time,w,move,breath,wind,reach,hit):null;
    if(gear){
      x+=gear.x;y+=gear.y;lean+=gear.a;
    }
    const vanguard=(rig.guard||rig.brute)?
      global.Vanguard.action(rig,z,o,time,w,move,breath,wind,reach,follow,hit):null;
    if(vanguard){
      x+=vanguard.x;y+=vanguard.y;lean+=vanguard.a;
    }
    const nodes = [];
    const put = (name, x, y, a) => nodes.push([name, x, y, a]);
    function local(p, angle = lean) {
      const [rx, ry] = rotate(p[0], p[1], angle);
      return [x + rx, y + ry];
    }
    const swingPhase = 0.5 - 0.5 * cos(w - 0.085 - .16*style);
    let nearForearm;
    function sleeve(i) {
      if (detachable && o.armLost && i) return;
      const front = !!i;
      const p = rig.shoulders[i];
      const sx = (front ? 1 : -1) * move * swingPhase;
      const drive=front&&(key==='bucket'||rig.tie)?reach*4.85-wind*1.35:0;
      const [ax, ay] = local([p[0] - sx * (fast ? 2.45 : 2.12)-drive, p[1] + sx * 0.9+(vanguard?.shrug||0)]);
      let r = front ? mix(0.42, swing * swingPhase, move) : mix(-0.58, -swing * 0.95 * swingPhase, move);
      r += idle * 0.037 * sin(time * 2.7 + seed - 0.68) + move * 0.037 * sin(2 * w - 0.61);
      r += rush * (front ? .24 : .13) * (.5 - cos(w));
      if(run&&!front){
        // Ease the trailing elbow to a stop before the far hand swings
        // inside the vest. The grip still follows through on the attack.
        const excess=max(0,-r-.6);
        r+=move*excess*excess/(excess+.265);
      }
      if(loose)r+=loose*((front?habit.front:habit.rear)*(.92-.38*move*cos(w-.4))+
        .098*sin(w+seed)*move);
      r = mix(r, (front ? -0.24 : -0.94) + (habit ? habit.wind*(front?1:-1) : 0), wind);
      r = mix(r, front ? 1.98 : 0.88, reach);
      if(run){
        r+=(front?-.32:.39)*wind+(front?.22:-.43)*reach;
      }else if(leap){
        const arc=pulse(.03,.32,.615,a);
        r+=(front?1.13:-.27)*arc+(front?.33:.12)*reach;
      }else if(rig.tie){
        r+=(front?.31:-.34)*wind+(front?.247:-.58)*reach;
      }else if(key==='bucket'){
        r+=(front?-.31:.43)*wind+(front?.18:-.57)*reach;
      }
      r = mix(r, front ? -0.31 : -1.14, load);
      r = mix(r, front ? 1.79 : 0.82, air);
      if (flying) {
        const swing=front ? 2.05-1.42*arc : .71-1.54*arc;
        r += air*(swing - (front ? 1.79 : .82));
      }
      if(raid){
        // The far arm holds the cable, then transfers to the door rail.
        // The near hand lifts and rakes down across the steel.
        const fall=smooth(0,.15,time-(raid.lastClaw??-1));
        const swipe=(raid.claw||0)*pull;
        const farHold=(key==='worker'?.84:.68)+.17*pull;
        const nearHold=(run?2.16:1.93)+1.29*swipe-.77*(1-fall);
        const raised=front?(run?4.52:key==='worker'?4.16:4.29)-lean:.53;
        r=mix(r,mix(front?nearHold:farHold,raised,raid.hang||0),air);
      }
      if(wire){
        const strike=front?2.16-1.47*wire.progress:.67-.91*wire.progress;
        const hold=front?4.52-lean+.12*sin(wire.age*7.7):-.87-.42*sin(wire.age*5.2);
        r=mix(r,mix(strike,hold,wire.hang),air);
      }
      if(z?._postDrop){
        const u=(time-(z.vaultAt??z.postBorn))/.54;
        r+=air*(front ? .31*sin(4*u+seed) : -.64*cos(3*u+seed));
      }
      if(z?._parryAt!=null)r+=pulse(.03,.18,.45,time-z._parryAt)*(front?.86:-.76);
      if (landing>0) r += landing*(front ? .32 : -.23);
      if (spitter) {
        const step = (front ? 1 : -1) * (swingPhase - .25) * .76;
        r = mix(front ? .045 : -.035, step, move);
        r += idle * .05 * sin(time*2.7 + seed + (front ? .1 : .9));
        // The unencumbered arm reaches past the chin. The nearer arm
        // counterbalances the lunge instead of covering the face.
        r += (front ? .47 : -.66)*wind + (front ? -.48 : .95)*reach;
        r += (high ? (front?.73:.45) : (front?-.26:.26)) * fill;
        r += (front ? -.43 : high ? -.56 : -.15)*send + .29*vent;
      }
      r -= 0.27 * kick + (front ? .22 : .14)*follow;
      r += (front ? 1.24:-.94)*lag*away+.26*buckle;
      r += tumble*(front ? .84:-.68) + landing*(front ? .43:-.36);
      if(climb>0)r=mix(r,front ? .98-1.6*climb : -1.04+climb, push);
      if(theft && front && theft.since!=null){
        const caught=smooth(0,.125,time-theft.since);
        const turn=smooth(.23,.66,time-theft.since);
        // Keep the hand under the shoulder during the change of facing.
        r=mix(r,1.53-2.04*turn+.11*sin(w-.4)*move-lean,caught);
        const [ux,uy]=rotate(31.1,36.7,lean+r);
        nodes.grip=[ax+ux,ay+uy];
      }
      if(!rig.elbows && front && (raid?.hang>.98||wire?.hang>.02)){
        // Position of the knuckles on each source sleeve, not the head.
        const hand=run?[31.1,36.7]:[20.3,36.9];
        const [ux,uy]=rotate(hand[0],hand[1],lean+r);
        nodes.hook=[ax+ux,ay+uy];
      }
      if(immersed){
        const hang=(front?.12:-.24)+.14*sin(time*1.86+seed+i*3.1);
        const brace=front?1.88+.34*sin(9*wake):.34-.72*sin(7*wake);
        r=mix(r,mix(hang,brace,smooth(.035,.77,wake)),immersed);
      }
      if(o.stance)r+=(front ? -.41+.069*breath:.29+.06*sin(time*1.65));
      if(!rig.elbows){
        put('sleeve' + i, ax, ay, lean + r);
        return;
      }
      // A loose elbow trails the advancing shoulder. It flexes before
      // the claw, then opens as the weight reaches the leading boot.
      const grip=front&&(raid?.hang>.98||wire?.hang>.02);
      const swingBack=(front?1:-1)*cos(w-.54);
      const soft=front?.364+.115*breath:.16+.12*sin(2.2*time+seed);
      let bend=mix(soft,front?.39+.31*swingBack:.13+.29*swingBack,move);
      bend=mix(bend,front?1.14:-.41,wind);
      bend=mix(bend,front?-.14:.07,reach);
      bend+=(front?.27:-.23)*(kick-.41*follow)+lag*.35*away;
      bend+=immersed*.19*sin(4*wake+time*2.7+i);
      if(o.stance)bend=front?.529+.146*sin(1.69*time):.11*sin(1.9*time+.82);
      if(fast){
        const pump=front?.55+.38*swingBack:.105+.18*swingBack;
        bend=mix(bend,pump,move*(1-reach)*(1-wind));
        bend=mix(bend,front?.68:-.3,load);
        bend=mix(bend,front?.23:-.16,air);
      }
      if(spitter){
        bend+=front?-.31*fill+.24*send-.42*vent:.46*fill-.32*send+.18*vent;
      }
      if(grip||theft&&front&&theft.since!=null)bend=0;
      let arm=lean+r-bend*.41;
      if(gear&&!grip&&!wire&&!raid)[arm,bend]=global.HazardCrew.joint(gear,i,arm,bend);
      if(vanguard&&!grip&&!wire&&!raid)[arm,bend]=global.Vanguard.joint(vanguard,front,arm,bend);
      if((vanguard?.slam||vanguard?.cast)&&!front)
        arm=global.Vanguard.stop(rig,arm,bend,ay);
      put('sleeve'+i,ax,ay,arm);
      const [ex,ey]=rotate(...rig.elbows[i],arm);
      // Keep the near claw in front when an attacker reaches
      // past its chin. The elbow is attached to the same shoulder.
      if(front&&rig.hand)nearForearm=['fore1',ax+ex,ay+ey,arm+bend];
      else put('fore'+i,ax+ex,ay+ey,arm+bend);
      if(grip){
        const [hx,hy]=rig.hand||[16.7,34.2];
        const [u,v]=rotate(hx-rig.elbows[i][0],hy-rig.elbows[i][1],arm+bend);
        nodes.hook=[ax+ex+u,ay+ey+v];
      }
    }
    const legs = [];
    function leg(i) {
      const part = rig.legs[i],
        q = cycle(u + (i ? 0 : 0.5));
      const ankle = footprint(rig, part, i, q, move, limp, air, stride);
      // A forward lean plants both feet ahead of the belt. Keep the
      // offset constant through contact so it never changes tread speed.
      if(key==='worker'){
        if((z?.uniform??o.fallen?.uniform)===0)ankle.x-=2.82*(1-air);
      }else if(run)ankle.x+=(i?1.38:-.56)*(1-air);
      if(o.stance)ankle.x+=o.stance*(i ? -.22:.15);
      if(rig.elbows&&z?._attackFooting)stopBoot(part,ankle,z._attackFooting,i,time,a);
      if (spitter && z?.brace && z.brace.distance===(o.walkDistance || 0)) {
        const f=z.brace.feet[i];
        const settle=smooth(0,f.planted?.13:.192,time-z.brace.time);
        ankle.r=mix(f.r,0,settle);
        ankle.x=f.planted ? f.to+part.roll(ankle.r) : mix(f.x,f.to,settle);
        ankle.y=-part.footH(ankle.r);
        ankle.lift=f.planted ? 0 : f.lift*(1-settle)+4.2*sin(PI*settle);
      }
      if (spitter && a>0) {
        // Step into the swiping hand while keeping the rear foot planted.
        const leading=z?.brace ? z.brace.feet[i].to<z.brace.feet[1-i].to : i===1;
        if(leading){
          ankle.x-=10.8*pulse(.18,.58,.98,a);
          ankle.lift+=4.2*(pulse(.20,.35,.55,a)+.6*pulse(.67,.8,.97,a));
        }
      }
      if (flying) {
        const gather = pulse(.02,.48,.88,arc);
        const drive = pulse(.01,.17,.48,arc);
        const extend = pulse(.49,.76,.98,arc);
        ankle.x += i ? 14*gather-4*extend : 4*drive-12*gather-9*extend;
        ankle.r += i ? -.65*gather+.11*extend : .54*drive-.15*gather+.44*extend;
        ankle.y = -part.footH(ankle.r);
        ankle.lift = max(0,ankle.lift+(i ? 7*gather-8*extend : -13*drive+4*gather-10*extend));
      }
      if(immersed){
        const bob=.5+.5*breath;
        ankle.x+=immersed*(i?-6:4)*(1-shove);
        ankle.lift+=drift*(i?8*bob:9-5*bob)+shove*(i?12:4);
        ankle.r+=drift*(i?-.33:.31)+shove*(i?.24:-.42);
        ankle.y=-part.footH(ankle.r);
      }
      if(wire){
        const swing=sin(wire.age*7.7+.3);
        ankle.x=mix(ankle.x,(i?19:-9)+swing*7-(i?43:6)*wire.progress,air);
        ankle.r=mix(ankle.r,i?-.83+.81*wire.progress:.22+swing*.17,air);
        ankle.y=-part.footH(ankle.r);
        ankle.lift=mix(ankle.lift,i?11+swing*5:22-4*swing,air);
      }
      if(raid&&air){
        const drag=grip*(.5+.5*sin(time*12+i*2));
        ankle.x=mix(ankle.x,i ? 16+8*drag:-13,air);
        ankle.r=mix(ankle.r,i ? -.64-.3*drag:.22,air);
        ankle.y=-part.footH(ankle.r);
        ankle.lift=mix(ankle.lift,i?4+6*drag:10+9*grip,air);
      }
      if(toss||buckle){
        ankle.x+=away*(toss*(i?-18:4)+buckle*(i?-8:7));
        ankle.lift+=toss*(i?8:14);
        ankle.r+=away*lag*(i?.33:-.45);
        ankle.y=-part.footH(ankle.r);
      }
      if (tumble) {
        ankle.x+=tumble*(i?16:-12);
        ankle.lift+=tumble*(i?8:16);
        ankle.r+=tumble*(i?-.35:.46);
        ankle.y=-part.footH(ankle.r);
      }
      const hip = [
        x + part.hip[0] + move * (i ? 1 : -1) * (-2.2 * cos(w)),
        y + part.hip[1] + move * 0.7 * sin(q * tau),
      ];
      const space = fast ? 12.4 : 13.6;
      const room = max(0, ankle.y - hip[1] - space);
      const rise = ankle.lift;
      const feather = min(5, room, rise);
      // A folded knee can limit the requested height. The contact shadow
      // follows the solved gap beneath the tread, including short strides.
      ankle.lift = max(
        0,
        min(room, rise) - feather * 0.25 * clamp(1 - Math.abs(room - rise) / (feather + 0.001)) ** 2
      );
      ankle.y -= ankle.lift;
      const l = solveLeg(part, hip, ankle);
      if(ankle.lift<12 && o.actor)ankle.tx=part.footX(ankle.r);
      legs.push({ ...l, ankle });
      const showShin = !detachable || !limp || !i;
      const front = key !== 'worker' && key !== 'scientist';
      if(!showShin)ankle.hidden=true;
      const foldedBoot = key === 'worker';
      if (showShin && !foldedBoot) put('shoe' + i, ankle.x, ankle.y, ankle.r - part.pitch);
      if (!front && showShin) put('shin' + i, l.kx, l.ky, l.lower - part.lower);
      put('thigh' + i, l.x, l.y, l.upper - part.upper);
      if (front && showShin) put('shin' + i, l.kx, l.ky, l.lower - part.lower);
      if (showShin && foldedBoot) put('shoe' + i, ankle.x, ankle.y, ankle.r - part.pitch);
      if(run&&showShin)put('cuff'+i,ankle.x,ankle.y,cuffAngle(i,l.lower,ankle.r));
    }
    sleeve(0);
    leg(0);
    put('waist', x, y, lean * 0.41);
    leg(1);
    if(rig.reservoir){
      const [rx,ry]=local(rig.tank);
      const pressure=fill+send*.52;
      // The glass is locked to the harness. Only the surface changes
      // between stages of the windup and the wave after the discharge.
      const level=vent>.12?1:send>.22?5:pressure>.79?4:pressure>.39?3:2;
      put('bottle'+level,rx,ry,lean);
    }
    put('coat', x, y, lean);
    if(rig.tie){
      const [tx,ty]=local(rig.tie);
      const pendulum=.18*move*sin(w-1.11)+.038*breath-.33*wind+.51*reach+.32*rush-.17*kick;
      put('tie',tx,ty,.31*lean-.192+pendulum);
    }
    if(rig.coal){
      const heat=z?._heat||0;
      const [bx,by]=local(rig.coal);
      const pulseY=.59*breath+.31*move*sin(2*w+.8);
      put('coal'+heat,bx-.55*heat-pulseY,by+.6*pulseY,lean+.031*breath);
    }
    sleeve(1);
    if (spitter) {
      nodes.tank = local(rig.tank);
      if (!o.headless) {
        const [cx, cy] = local(rig.eye);
        const angle = lean*.68 + .018*sin(2*w-1)*move + idle*.016*breath + .08*kick +
          (high ? -.10 : .046)*fill + (high ? .405 : .252)*send + .07*wind + .058*reach - .09*vent;
        put('head', cx, cy, angle);
        const [jx, jy] = rotate(...rig.chin, angle);
        const [mx, my] = rotate(...rig.lips, angle);
        const jaw = angle - .012*(1+breath) - .08*fill - .164*send - .14*reach - .12*vent;
        put('jaw', cx + jx, cy + jy, jaw);
        nodes.mouth = [cx + mx, cy + my + send*.85];
        // The hanging droplet joins the projectile and reforms after release.
        if (!shot || delta < -.017 || delta > .30)
          put('drop', cx + mx + .4, cy + my, .08*sin(w+.2)*move + .045*breath - .10*fill);
      }
    } else if (!o.headless) {
      const tilt =
        (vanguard?.neck||0)+(gear?.neck||0)-.4*drift+.18*shove +
        (loose ? habit.neck*loose*(1+.45*move*sin(w-1.6)) : 0) +
        0.011 * move * sin(2 * w - 1.11) +
        0.011 * idle * sin(time * 2.7 + seed - 1.2) +
        kick * (.063+.13*heightBias) + .137*follow + .027*sway - .52*list -
        0.033 * wind +
        (o.stance ? .098+.047*sin(time*.95):0) +
        0.047 * reach;
      const [cx, cy] = local([rig.eye[0] + 5, rig.eye[1] + 19]);
      const [dx, dy] = rotate(-5, -19, lean + tilt);
      const angle=lean+tilt;
      put(key === 'bucket' && o.hasArmor === false ? 'bare' : 'head',cx+dx,cy+dy,angle);
      if(rig.ribbon){
        const [u,v]=rotate(...rig.ribbon,angle);
        const flick=.19*move*sin(w-.9)+.084*breath+.23*load-.44*air-.26*reach+.28*follow;
        put('tail',cx+dx+u,cy+dy+v,.07*angle+flick);
      }
      if(rig.elbows&&rig.chin){
        const [jx,jy]=rotate(...rig.chin,angle);
        // Hinge opens on anticipation and closes sharply on contact.
        const breathOpen=.048+.034*sin(3.43*time+seed);
        const snarl=run?.18*pulse(.22,.41,.61,a):leap?.145*air+.112*load:0;
        const open=rig.gas?.014+.031*(breath+1)+.035*kick:snarl+breathOpen+.05*move*(.5+.5*cos(w-.85))+.237*wind+.06*follow+.117*kick;
        put('jaw',cx+dx+jx,cy+dy+jy,angle-open*(1-.98*reach)-(o.stance?.117+.105*sin(time*2.52):0));
        if(rig.voice){
          nodes[nodes.length-1][3]-=gear.gape;
          const [sx,sy]=rotate(-7.74,18.75,angle);
          nodes.howl=[cx+dx+sx,cy+dy+sy];
        }
        if(rig.guard)put('glass',cx+dx,cy+dy,angle);
      }
    }
    if(nearForearm)nodes.push(nearForearm);
    if(rig.fork&&nearForearm)global.HazardCrew.tool(rig,gear,nearForearm,nodes);
    if(vanguard)global.Vanguard.equip(rig,vanguard,z,nodes,scale);
    nodes.legs = legs;
    nodes.hip = [x, y];
    nodes.phase = u;
    // Only the worker and spitter have separate live wound artwork.
    // Other rigs keep the injured limb until the fall.
    nodes.detachable = detachable;
    nodes.wounded = detachable && (!!o.armLost || limp);
    return nodes;
  }
  // Compute a resting pose once for each side, using the contact outlines
  // of this exact costume. A tall helmet and a bare head land differently.
  function rest(rig, side, head, variant=0) {
    if (!rig.rest) rig.rest = {};
    const key = side + head + variant;
    if (rig.rest[key]) return rig.rest[key];
    const limit = (id, a) => {
      const ext=global.InkBinding.support(rig.pieces[id].edge,a);
      if(rig.elbows&&id.startsWith('sleeve')){
        const i=+id.at(-1);
        return max(ext,y(rig.elbows[i],a)+global.InkBinding.support(rig.pieces['fore'+i].edge,a));
      }
      if((id!=='head'&&id!=='bare')||!rig.chin||!rig.elbows)return ext;
      return max(ext,y(rig.chin,a)+global.InkBinding.support(rig.pieces.jaw.edge,a));
    };
    const y = ([u, v], a) => u * sin(a) + v * cos(a);
    const bounds =
      side > 0
        ? [
            [-0.85, 1.67],
            [1.61, 2.77],
          ]
        : [
            [-2.65, -1.34],
            [0.32, 1.97],
          ];
    const choices = bounds.map(([start, end], i) => {
      const result = [];
      for (let d = start; d < end; d += 0.015) result.push([d, limit('sleeve' + i, d)]);
      return result;
    });
    const radius = choices.map((row) => min(...row.map((a) => a[1])));
    let angle,height,neckTurn=0;
    const maxPitch = 510;
    const start=rig.cheek!=null&&side<0?132:170;
    for (let i=start;i<=maxPitch;i++){
      angle = side * i * 0.005;
      height = max(
        20,
        limit('coat', angle),
        rig.reservoir&&side<0?y(rig.tank,angle)+limit('bottle2',angle):0,
        limit('waist', angle),
        ...rig.shoulders.map((p, j) => y(p, angle) + radius[j])
      );
      // A forward tumble rolls the cheek towards its resting plane.
      // Keep the pivot at the neck. The jaw cannot carry the whole body.
      if(side<0&&rig.cheek!=null)neckTurn=clamp(rig.cheek-angle,rig.key==='runner'?-.79:-.61,0);
      if(rig.reservoir&&side>0)neckTurn=clamp(2.13-angle,0,.62);
      const pivot=neckTurn ? y([5,19],angle)+y([-5,-19],angle+neckTurn):0;
      if(y(rig.eye,angle)+pivot+limit(head,angle+neckTurn)>=height)break;
    }
    const arms = choices.map((row, i) => {
      const gap = height - y(rig.shoulders[i], angle);
      return row.reduce((a, b) => (abs(b[1] - gap) < abs(a[1] - gap) ? b : a))[0];
    });
    const legs = rig.legs.map((l, i) => {
      const hx = side * (i ? -2.8 : 1.9),
        hy = i ? -1.45 : 1.45;
      const high=variant===1 ? 0 : 1;
      const shoe=side*((side>0?1.18:.93)+(variant ? (high===i?.24:-.13) : 0));
      const vertical = height - hy - limit('shoe' + i, shoe - l.pitch);
      let upper, lower;
      const flex=variant ? (i===high ? (variant===2?1.47:1.04) : .15) : (i?.7:.33);
      for (let bend=flex; bend>0; bend-=.03) {
        const u = l.a + l.b * cos(bend),
          v = l.b * sin(bend);
        const extension=hypot(u,v);
        // Straighten the knee enough to reach the support plane before
        // accepting a collision-free bend, notably under a broad chest.
        if(vertical>extension&&bend>.031)continue;
        upper = side * acos(clamp(vertical/extension,-1,1)) + atan2(v,u);
        lower = upper - bend;
        if (
          hy + limit('thigh' + i, upper - l.upper) <= height + 0.1 &&
          hy + l.a * cos(upper) + limit('shin' + i, lower - l.lower) <= height + 0.1
        )
          break;
      }
      return { upper, lower, hx, hy, shoe };
    });
    return (rig.rest[key] = { arms, legs, angle, neckTurn });
  }
  // A death starts on the last rendered pose, including a leap or a swing.
  // Rotate each chain about its own attachment and support the falling body
  // on the actual outermost painted point, for either push direction.
  function collapse(rig, o, from) {
    const side=(o.fallDir||o.flipX||1)*(o.flipX||1);
    const hit=o.waking==null && o.fallen?.impact;
    const mode=hit?.mode;
    const flight=clamp((o.progress||0)/.82);
    const rebound=sin(PI*smooth(.82,1,o.progress||0));
    const power=hit?.power||0,lead=hit?.lead||1;
    const fold=mode==='fold' || mode==='shock';
    const swept=mode==='sweep';
    const upperHit=mode==='head';
    const airborne=mode==='throw' || swept;
    // The torso is driven at the hit height, then caught by the leading
    // shoulder. Knees buckle on a low-energy hit. A high hit rotates the
    // head and trailing arm before either foot leaves the ground.
    const t=!hit ? clamp(o.fall) : fold ? .38*flight+.62*flight**2.5 :
      swept ? .64*flight+.36*flight*flight :
      upperHit ? flight*(1.34-.34*flight) :
      airborne ? flight*(.84+.16*flight) : flight*(.52+.48*flight);
    const pulseA=hit?pulse(0,.15,.53,flight):0;
    const pulseB=hit?pulse(.04,.40,.91,flight):0;
    const hang=hit?pulse(.15,.55,1,flight):0;
    const lift=swept?pulse(0,.33,.93,flight):0;
    const sink=fold ? pulse(0,.54,.93,flight) : 0;
    const current=mode==='shock'?Math.sin(flight*24.5)*pulse(0,.21,.76,flight):0;
    const variation=hit ? hit.mix-.5 : 0;
    const spine = from.find((n) => n[0] === 'coat');
    const off = smooth(0, 0.95, t),
      tip = smooth(0, 1.14, t) / smooth(0, 1.14, 1);
    const hx = spine[1] + side * (rig.key==='spitter'?28:34) * off,
      hy = spine[2];
    const headId = rig.key === 'bucket' && o.hasArmor === false ? 'bare' : 'head';
    const target=rest(rig,side,headId,hit?.pose||0);
    // The shoulder recoils before the hips drop. Fold the airborne knee
    // first and leave the planted leg trailing until the body rolls over.
    const spitter = rig.key === 'spitter';
    const rearRaised = !o.legCrippled && from.legs[0].ankle.lift > from.legs[1].ankle.lift;
    const stagger = spitter ? 0 : rearRaised ? 1 : -1;
    // The fall clock accelerates toward the floor. Start the impulse early
    // enough to read on a short shotgun throw, then let the neck catch up.
    const recoil = spitter || o.waking != null ? 0 : carriageFor(rig.key, o.hasArmor).recoil;
    const brace = o.waking == null ? 0 : pulse(.05,.46,.98,t);
    const strike = recoil * pulse(0, .045, .34, t);
    const drag = recoil * pulse(.027, .155, .48, t);
    const back = mix(spine[3], target.angle, tip) + side * (
      .098*pulse(0,.21,.56,t) + .164*strike - .42*brace +
      power*(upperHit?.36:.19)*pulseA + .13*variation*hang -
      .28*sink-.19*lift+.087*current-.087*power*rebound
    );
    const nodes = [];
    let low = -1e6;
    const chains = rig.legs.map((l, i) => {
      const leg = from.legs[i];
      const ln = spitter ? smooth(.09,.92,t) : smooth(0.04, 1, t);
      const goal = target.legs[i];
      const leading = stagger * (i ? -1 : 1);
      const pivot=i===0?lead:-lead;
      const fold = (spitter ? .23 : .46 + .12*leading) + brace*(i?.19:.5);
      const squeeze=(.69+.14*pivot)*sink+(airborne?(.23+.25*pivot)*pulseB:0);
      const kick=side*(.56*lift+.14*hang*variation+.077*current+
        (airborne?.13*power*pivot*hang:0));
      const settle=power*rebound*(i?.12:.23);
      const buckle = drag * (.075 + .048*leading);
      const upper = mix(leg.upper, goal.upper, ln) + fold*pulse(0,.45,1,t)+buckle+squeeze+kick+settle;
      const lower = mix(leg.lower, goal.lower, ln) - fold*pulse(0,.5,1,t)-buckle-squeeze+kick-settle;
      const x = hx + mix(leg.x - spine[1], goal.hx, ln),
        y = hy + mix(leg.y - spine[2], goal.hy, ln);
      const kx = x - l.a * sin(upper),
        ky = y + l.a * cos(upper);
      const dx = kx - l.b * sin(lower),
        dy = ky + l.b * cos(lower);
      return {
        thigh: [x, y, upper - l.upper],
        shin: [kx, ky, lower - l.lower],
        shoe: [dx, dy, mix(leg.ankle.r,goal.shoe,ln)-l.pitch+kick-squeeze*.44+side*.093*current],
      };
    });
    let tool;
    for (const [paint, X, Y, A] of from) {
      if(paint==='fork'){
        tool=global.HazardCrew.drop(rig,t,X,Y,A,side);
        continue;
      }
      // The fatal shot can knock off a helmet or limb between two draws.
      // Keep the old transform but apply the new equipment and wound state.
      if(rig.reservoir&&side>0&&paint.startsWith('bottle')){
        // On a backward roll the glass hits first, breaking the strap.
        // The bottle bounces on its side instead of balancing the corpse.
        const u=smooth(.03,.81,t);
        const turn=mix(A,PI*.5+.27,u)+.15*sin(PI*u);
        const name=t>.63?'bottle6':paint;
        const floor=-global.InkBinding.support(rig.pieces[name].edge,turn);
        const fly=smooth(0,.84,t);
        const height=min(floor,mix(Y,floor,fly*fly)-11*sin(PI*fly))-3.2*sin(PI*smooth(.84,1,t));
        tool=[name,X+117*u+6*off,height,turn];
        continue;
      }
      const id = paint === 'head' ? headId : paint;
      if (
        (o.headless && (id === 'head' || id === 'bare' || id === 'jaw' || id === 'tail' || id === 'drop' || id === 'glass')) ||
        ((id==='shield'||id==='scored')&&(o.hasArmor===false||o.armLost)) ||
        (o.armLost && (id==='sleeve1'||id==='fore1')) ||
        (o.legCrippled && (id === 'shin1' || id === 'shoe1' || id === 'cuff1'))
      )
        continue;
      let x, y, a;
      const i = id.endsWith('1') ? 1 : 0;
      if (id.startsWith('thigh') || id.startsWith('shin') || id.startsWith('shoe')) {
        [x, y, a] = chains[i][id.slice(0, -1)];
      } else if(id.startsWith('cuff')){
        [x,y,a]=chains[i].shoe;
        a=cuffAngle(i,chains[i].shin[2],a);
      } else {
        const pos = rotate(X - spine[1], Y - spine[2], back - spine[3]);
        x = hx + pos[0];
        y = hy + pos[1];
        a = A + back - spine[3];
        if (id.startsWith('sleeve')) {
          const goal = rig.shoulders[i];
          const [sx, sy] = rotate(goal[0], goal[1], back);
          x = mix(x, hx + sx, tip);
          y = mix(y, hy + sy, tip);
          const lag = abs(stagger) * (i ? .115 : .055);
          a = mix(A, target.arms[i], smooth(lag, 1, t)) + (i ? -0.33 : 0.25) * sin(PI * t);
          a += side * (i ? .32 : .18) * strike;
          if(hit) {
            const wind=i?lead:-lead;
            a+=side*power*((i?.56:.7)*pulseA+(.28+.61*wind+variation)*hang);
            a+=side*(.51*sink+.43*lift+.31*current-.18*rebound*wind);
          }
          // Plant the near hand first, then reach with the far arm while
          // the knee folds under the pelvis and the spine comes upright.
          if (brace) a = mix(a,i ? .04 : -.98,brace*(i ? .91 : .48));
        }
        if(rig.elbows&&id.startsWith('fore')){
          const parent=rig.hand&&i?nodes.find(n=>n[0]==='sleeve1'):nodes[nodes.length-1];
          const origin=from.find(n=>n[0]==='sleeve'+i);
          const [dx,dy]=rotate(...rig.elbows[i],parent[3]);
          x=parent[1]+dx;y=parent[2]+dy;
          const bend=(A-origin[3])*(1-smooth(.22,.96,t));
          a=parent[3]+bend+side*((i?.54:-.44)*drag+power*(.35*pulseB-.25*rebound));
        }
        if (id === 'head' || id === 'bare') {
          const [dx, dy] = rotate(rig.eye[0], rig.eye[1], back);
          x = mix(x, hx + dx, off);
          y = mix(y, hy + dy, off);
          a = mix(a, back, off);
          if (strike || drag || hit || target.neckTurn) {
            // Rotate around the neck, not the eye used to register the art.
            const neck=target.neckTurn*smooth(.28,.92,t)+side*(.153*drag-.084*strike+
              power*(upperHit?.38:.23)*pulseA-.17*pulseB+.15*current-
              .165*lift-.13*sink-.105*rebound);
            const [px, py] = rotate(-5, -19, a);
            const [rx, ry] = rotate(-5, -19, a + neck);
            x += rx - px;
            y += ry - py;
            a += neck;
          }
        }
        if(rig.coal&&id.startsWith('coal')){
          // A soft abdomen yields under the body's weight. Compress it
          // toward the spine as the front of the jacket hits the ground.
          const squeeze=side<0?smooth(.5,.97,t):0;
          const [sx,sy]=rotate(rig.coal[0]+4.2*squeeze,rig.coal[1],back);
          x=mix(x,hx+sx,off);y=mix(y,hy+sy,off);a=mix(a,back,off);
        }
        if(id==='glass'){
          const head=nodes.find(p=>p[0]==='head');
          if(!head)continue;
          x=head[1];y=head[2];a=head[3];
        }
        if(id==='tail'){
          // Fold the cloth against the ground, tracking the rotating knot.
          const head=nodes.find(p=>p[0]==='head');
          if(!head)continue;
          const [dx,dy]=rotate(...rig.ribbon,head[3]);
          x=head[1]+dx;y=head[2]+dy;
          a=mix(A,-.38,off)+side*.37*drag-.29*hang;
        }
        if (id === 'jaw' || id === 'drop') {
          if (id === 'drop' && t > .32) continue;
          const head = nodes.find(p => p[0] === 'head'||p[0] === 'bare');
          if (!head) continue;
          const [dx,dy] = rotate(...(id === 'jaw' ? rig.chin : rig.lips), head[3]);
          const attach = id === 'drop' ? smooth(0, .12, t) : 1;
          x = mix(x, head[1] + dx, attach);
          y = mix(y, head[2] + dy, attach);
          a = mix(a,head[3],off);
        }
        if (id === 'waist') a=mix(A,target.angle,off)+side*(.27*lift-.085*pulseA);
      }
      low = max(low, y + global.InkBinding.support(rig.pieces[id].edge, a));
      nodes.push([id, x, y, a]);
    }
    const raise = low > 0 ? low : low * smooth(0, 0.33, t);
    for (const p of nodes) p[2] -= raise;
    if(tool)nodes.push(tool);
    return nodes;
  }
  function sample(rig, o, scale = 1) {
    if (rig.key === 'climber') return global.ClimberRig.sample(o,rig);
    if (rig.key === 'firefighter') return global.Firefighter2D.sample(rig, o, scale);
    if (o.waking != null && o.waking < 1) {
      const base = standing(rig,o,scale);
      const fall = 1-smooth(.025,1,o.waking);
      const pose = collapse(rig,{...o,fall},base);
      pose.rising={base,fall,dir:o.fallDir,progress:o.waking};
      return pose;
    }
    if (o.fall == null) return standing(rig, o, scale);
    // A fatal hit can occur on the first update after resuming with reduced
    // effects. The last painted pose may still be missing an arm or boot.
    const from = o.previous;
    if (from?.rising) {
      const a=from.rising;
      return collapse(rig,{...o,waking:a.progress,fall:mix(a.fall,1,o.fall),fallDir:a.dir},a.base);
    }
    const restore = from?.wounded && !o.armLost && !o.legCrippled;
    return collapse(rig, o, from && !restore ? from : standing(rig, o, scale));
  }
  global.InkMotion = { sample, plant };
})(window);
