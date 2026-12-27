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
    worker: [0.565, 1.6, 8.0, 1.23, 0.014],
    runner: [0.417, 2.723, 19.5, 1.42, 0.024],
    leaper: [0.406, 2.107, 20.5, 1.42, 0.022],
    scientist: [0.576, 0.946, 7.0, 1.12, 0.012],
    bucket: [0.584, 1.294, 6.5, 1.26, 0.013],
    exploder: [0.551, 0.957, 6.8, 1.17, 0.015],
  };

  // Bias the weight transfer above the planted foot. Keep the ankle clock
  // independent of torso inertia and of the delayed knee compression on hit.
  const carriage = {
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

  // Cubic positions with velocities expressed per swing, not per frame.
  function curve(t, start, end, x0, x1, v0, v1) {
    const u = clamp((t - start) / (end - start));
    return mix(x0, x1, u * u * (3 - 2 * u)) + (end - start) * u * (1 - u) * (v0 * (1 - u) - v1 * u);
  }
  function footprint(rig, leg, i, q, move, limp, air, speed) {
    const [stance, , clearance] = gait[rig.key];
    const fast = rig.fast;
    const heel = fast ? 0.395 : 0.438,
      toe = fast ? -0.69 : -0.507;
    const center = rig.home[0] + leg.hip[0];
    const step = speed * stance;
    let x,
      r,
      lift = 0;
    if (q < stance) {
      r = heel * (1 - smooth(0, stance * 0.255, q)) + toe * smooth(stance * 0.621, stance, q);
      x = speed * (q - stance * 0.5) + leg.roll(r);
    } else {
      const t = (q - stance) / (1 - stance),
        delta = speed * (1 - stance);
      // The Hermite swing inherits ground speed at both ends. Roll is
      // already in the contact points, so there is no toe-off position jump.
      const a = step * 0.5 + leg.roll(toe),
        b = -step * 0.5 + leg.roll(heel);
      const peak = fast ? 0.178 : 0.118,
        before = fast ? 0.854 : 0.875;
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
      r = t < 0.31 ? mix(toe, pitch, smooth(0, 0.31, t)) : mix(pitch, heel, smooth(0.31, 0.948, t));
      const height = leg.footH(toe) + clearance * (fast ? 0.575 : 0.84);
      const crest = fast ? 0.265 : 0.314;
      const up =
        t < crest
          ? mix(leg.footH(toe), height, smooth(0, crest, t))
          : mix(height, leg.footH(heel), smooth(crest, 1, t));
      lift = max(0, up - leg.footH(r));
      // Keep the remaining boot close to the road during a hobble.
      if (limp) lift *= rig.key === 'spitter' ? .38 : fast ? .13 : .2;
    }
    const rest = (rig.key==='spitter' ? (i ? -15 : 14) : (i ? 12 : -14)) + rig.home[0];
    x = mix(rest, center + x + (fast ? 0.8 : 1.45), move);
    r *= move;
    lift *= move;
    if (air > 0) {
      x = mix(x, rig.home[0] + (i ? -23 : 30), air);
      r = mix(r, i ? 0.22 : -1.16, air);
      lift = mix(lift, i ? 15 : 19, air);
    }
    return { x, y: -leg.footH(r), lift, r, phase: q, planted: q < stance };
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
      o.walkDistance == null ? (o.stridePhase || 0) / tau : o.walkDistance / (stride * scale) + seed / tau
    );
    const w = u * tau,
      breath = sin(time * (2.7 + .28*style) + seed),
      a = o.attackLunge > 0 ? 1 - clamp(o.attackLunge) : 0;
    const leap = key === 'leaper',
      run = key === 'runner';
    const z = o.actor;
    const flying = leap && z?.backLeapAir>0 && z.backLeapDur>0;
    const arc = flying ? clamp(1-z.backLeapAir/z.backLeapDur) : 0;
    const air = flying ? smooth(0,.27,arc)*(1-smooth(.71,1,arc))
      : leap ? smooth(0, 92, max(0, o.jumpZ || 0)) : 0;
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
    const landing = leap && z?.landedAt != null ? pulse(0, .079, .246, time - z.landedAt) : 0;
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
    const kick = direct * hit * (2 - hit) * carriagePose.recoil - .17*follow;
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
      landing * 7 +
      18 * list + carriagePose.yieldY * compression * (1-air) + 1.65*rush -
      air * 3;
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
    const nodes = [];
    const put = (name, x, y, a) => nodes.push([name, x, y, a]);
    function local(p, angle = lean) {
      const [rx, ry] = rotate(p[0], p[1], angle);
      return [x + rx, y + ry];
    }
    const swingPhase = 0.5 - 0.5 * cos(w - 0.085 - .16*style);
    function sleeve(i) {
      if (detachable && o.armLost && i) return;
      const front = !!i;
      const p = rig.shoulders[i];
      const sx = (front ? 1 : -1) * move * swingPhase;
      const [ax, ay] = local([p[0] - sx * (fast ? 2.45 : 2.12), p[1] + sx * 0.9]);
      let r = front ? mix(0.42, swing * swingPhase, move) : mix(-0.58, -swing * 0.95 * swingPhase, move);
      r += idle * 0.037 * sin(time * 2.7 + seed - 0.68) + move * 0.037 * sin(2 * w - 0.61);
      r += rush * (front ? .24 : .13) * (.5 - cos(w));
      r = mix(r, front ? -0.24 : -0.94, wind);
      r = mix(r, front ? 1.98 : 0.88, reach);
      r = mix(r, front ? -0.31 : -1.14, load);
      r = mix(r, front ? 1.79 : 0.82, air);
      if (flying) {
        const swing=front ? 2.05-1.42*arc : .71-1.54*arc;
        r += air*(swing - (front ? 1.79 : .82));
      }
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
      put('sleeve' + i, ax, ay, lean + r);
    }
    const legs = [];
    function leg(i) {
      const part = rig.legs[i],
        q = cycle(u + (i ? 0 : 0.5));
      const ankle = footprint(rig, part, i, q, move, limp, air, stride);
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
      const hip = [
        x + part.hip[0] + move * (i ? 1 : -1) * (-2.2 * cos(w)),
        y + part.hip[1] + move * 0.7 * sin(q * tau),
      ];
      const space = fast ? 12.4 : 13.6;
      const room = max(0, ankle.y - hip[1] - space);
      const rise = ankle.lift;
      const feather = min(5, room, rise);
      ankle.y -= max(
        0,
        min(room, rise) - feather * 0.25 * clamp(1 - Math.abs(room - rise) / (feather + 0.001)) ** 2
      );
      const l = solveLeg(part, hip, ankle);
      legs.push({ ...l, ankle });
      const showShin = !detachable || !limp || !i;
      const front = key !== 'worker' && key !== 'scientist';
      if (showShin) put('shoe' + i, ankle.x, ankle.y, ankle.r - part.pitch);
      if (!front && showShin) put('shin' + i, l.kx, l.ky, l.lower - part.lower);
      put('thigh' + i, l.x, l.y, l.upper - part.upper);
      if (front && showShin) put('shin' + i, l.kx, l.ky, l.lower - part.lower);
    }
    sleeve(0);
    leg(0);
    put('waist', x, y, lean * 0.41);
    leg(1);
    put('coat', x, y, lean);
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
        0.011 * move * sin(2 * w - 1.11) +
        0.011 * idle * sin(time * 2.7 + seed - 1.2) +
        kick * 0.063 + .137*follow + .027*sway - .52*list -
        0.033 * wind +
        0.047 * reach;
      const [cx, cy] = local([rig.eye[0] + 5, rig.eye[1] + 19]);
      const [dx, dy] = rotate(-5, -19, lean + tilt);
      put(key === 'bucket' && o.hasArmor === false ? 'bare' : 'head', cx + dx, cy + dy, lean + tilt);
    }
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
  function rest(rig, side, head) {
    if (!rig.rest) rig.rest = {};
    const key = side + head;
    if (rig.rest[key]) return rig.rest[key];
    const limit = (id, a) => global.InkBinding.support(rig.pieces[id].edge, a);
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
    let angle, height;
    // A broad reservoir stops a backward fall before the head reaches
    // the pavement. Forcing both to touch rolls the load over the hips.
    const maxPitch = rig.key === 'spitter' ? (side>0 ? 201 : 225) : 510;
    for (let i = 170; i <= maxPitch; i++) {
      angle = side * i * 0.005;
      height = max(
        20,
        limit('coat', angle),
        limit('waist', angle),
        ...rig.shoulders.map((p, j) => y(p, angle) + radius[j])
      );
      if (y(rig.eye, angle) + limit(head, angle) >= height) break;
    }
    const arms = choices.map((row, i) => {
      const gap = height - y(rig.shoulders[i], angle);
      return row.reduce((a, b) => (abs(b[1] - gap) < abs(a[1] - gap) ? b : a))[0];
    });
    const legs = rig.legs.map((l, i) => {
      const hx = side * (i ? -2.8 : 1.9),
        hy = i ? -1.45 : 1.45;
      const shoe = side * (side > 0 ? 1.18 : 0.93);
      const vertical = height - hy - limit('shoe' + i, shoe - l.pitch);
      let upper, lower;
      for (let bend = i ? 0.7 : 0.33; bend > 0; bend -= 0.03) {
        const u = l.a + l.b * cos(bend),
          v = l.b * sin(bend);
        upper = side * acos(clamp(vertical / hypot(u, v), -1, 1)) + atan2(v, u);
        lower = upper - bend;
        if (
          hy + limit('thigh' + i, upper - l.upper) <= height + 0.1 &&
          hy + l.a * cos(upper) + limit('shin' + i, lower - l.lower) <= height + 0.1
        )
          break;
      }
      return { upper, lower, hx, hy, shoe };
    });
    return (rig.rest[key] = { arms, legs, angle });
  }
  // A death starts on the last rendered pose, including a leap or a swing.
  // Rotate each chain about its own attachment and support the falling body
  // on the actual outermost painted point, for either push direction.
  function collapse(rig, o, from) {
    const t = clamp(o.fall),
      side = (o.fallDir || o.flipX || 1) * (o.flipX || 1);
    const spine = from.find((n) => n[0] === 'coat');
    const off = smooth(0, 0.95, t),
      tip = smooth(0, 1.14, t) / smooth(0, 1.14, 1);
    const hx = spine[1] + side * (rig.key==='spitter'?28:34) * off,
      hy = spine[2];
    const headId = rig.key === 'bucket' && o.hasArmor === false ? 'bare' : 'head';
    const target = rest(rig, side, headId);
    // The shoulder recoils before the hips drop. Fold the airborne knee
    // first and leave the planted leg trailing until the body rolls over.
    const spitter = rig.key === 'spitter';
    const rearRaised = !o.legCrippled && from.legs[0].ankle.lift > from.legs[1].ankle.lift;
    const stagger = spitter ? 0 : rearRaised ? 1 : -1;
    // The fall clock accelerates toward the floor. Start the impulse early
    // enough to read on a short shotgun throw, then let the neck catch up.
    const recoil = spitter ? 0 : carriageFor(rig.key, o.hasArmor).recoil;
    const strike = recoil * pulse(0, .045, .34, t);
    const drag = recoil * pulse(.027, .155, .48, t);
    const back = mix(spine[3], target.angle, tip) + side * (
      .098*pulse(0,.21,.56,t) + .164*strike
    );
    const nodes = [];
    let low = -1e6;
    const chains = rig.legs.map((l, i) => {
      const leg = from.legs[i];
      const ln = spitter ? smooth(.09,.92,t) : smooth(0.04, 1, t);
      const goal = target.legs[i];
      const leading = stagger * (i ? -1 : 1);
      const fold = spitter ? .23 : .46 + .12*leading;
      const buckle = drag * (.075 + .048*leading);
      const upper = mix(leg.upper, goal.upper, ln) + fold * pulse(0, 0.45, 1, t) + buckle;
      const lower = mix(leg.lower, goal.lower, ln) - fold * pulse(0, 0.5, 1, t) - buckle;
      const x = hx + mix(leg.x - spine[1], goal.hx, ln),
        y = hy + mix(leg.y - spine[2], goal.hy, ln);
      const kx = x - l.a * sin(upper),
        ky = y + l.a * cos(upper);
      const dx = kx - l.b * sin(lower),
        dy = ky + l.b * cos(lower);
      return {
        thigh: [x, y, upper - l.upper],
        shin: [kx, ky, lower - l.lower],
        shoe: [dx, dy, mix(leg.ankle.r, goal.shoe, ln) - l.pitch],
      };
    });
    for (const [paint, X, Y, A] of from) {
      // The fatal shot can knock off a helmet or limb between two draws.
      // Keep the old transform but apply the new equipment and wound state.
      const id = paint === 'head' ? headId : paint;
      if (
        (o.headless && (id === 'head' || id === 'bare' || id === 'jaw' || id === 'drop')) ||
        (o.armLost && id === 'sleeve1') ||
        (o.legCrippled && (id === 'shin1' || id === 'shoe1'))
      )
        continue;
      let x, y, a;
      const i = id.endsWith('1') ? 1 : 0;
      if (id.startsWith('thigh') || id.startsWith('shin') || id.startsWith('shoe')) {
        [x, y, a] = chains[i][id.slice(0, -1)];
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
        }
        if (id === 'head' || id === 'bare') {
          const [dx, dy] = rotate(rig.eye[0], rig.eye[1], back);
          x = mix(x, hx + dx, off);
          y = mix(y, hy + dy, off);
          a = mix(a, back, off);
          if (strike || drag) {
            // Rotate around the neck, not the eye used to register the art.
            const neck = side * (.153*drag - .084*strike);
            const [px, py] = rotate(-5, -19, a);
            const [rx, ry] = rotate(-5, -19, a + neck);
            x += rx - px;
            y += ry - py;
            a += neck;
          }
        }
        if (id === 'jaw' || id === 'drop') {
          if (id === 'drop' && t > .32) continue;
          const head = nodes.find(p => p[0] === 'head');
          if (!head) continue;
          const [dx,dy] = rotate(...(id === 'jaw' ? rig.chin : rig.lips), head[3]);
          const attach = id === 'drop' ? smooth(0, .12, t) : 1;
          x = mix(x, head[1] + dx, attach);
          y = mix(y, head[2] + dy, attach);
          a = mix(a,head[3],off);
        }
        if (id === 'waist') a = mix(A, target.angle, off);
      }
      low = max(low, y + global.InkBinding.support(rig.pieces[id].edge, a));
      nodes.push([id, x, y, a]);
    }
    const raise = low > 0 ? low : low * smooth(0, 0.33, t);
    for (const p of nodes) p[2] -= raise;
    return nodes;
  }
  function sample(rig, o, scale = 1) {
    if (rig.key === 'firefighter') return global.Firefighter2D.sample(rig, o, scale);
    if (o.fall == null) return standing(rig, o, scale);
    // A fatal hit can occur on the first update after resuming with reduced
    // effects. The last painted pose may still be missing an arm or boot.
    const from = o.previous;
    const restore = from?.wounded && !o.armLost && !o.legCrippled;
    return collapse(rig, o, from && !restore ? from : standing(rig, o, scale));
  }
  global.InkMotion = { sample };
})(window);
