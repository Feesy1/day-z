(function (global) {
  'use strict';

  const IS_MOBILE_VFX = typeof navigator !== 'undefined' && (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
    (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 960)
  );

  const MAX_PARTICLES = IS_MOBILE_VFX ? 34 : 130;
  const MAX_SHELLS = IS_MOBILE_VFX ? 10 : 60;
  const MAX_GIBS = IS_MOBILE_VFX ? 14 : 76;
  const MAX_DECALS = IS_MOBILE_VFX ? 18 : 80;
  const MAX_TEXTS = IS_MOBILE_VFX ? 14 : 36;
  const MAX_CORPSES = IS_MOBILE_VFX ? 5 : 24;
  const MAX_HEADS = IS_MOBILE_VFX ? 4 : 20;
  const MAX_ARMS = IS_MOBILE_VFX ? 4 : 18;
  const MAX_LEGS = IS_MOBILE_VFX ? 4 : 18;
  const MAX_HITSTARS = IS_MOBILE_VFX ? 6 : 20;
  const MAX_BEAMS = 14;
  const MAX_SNAPS = 12;
  const MAX_MUZZLES = IS_MOBILE_VFX ? 6 : 16;
  const MAX_IMPACTS = IS_MOBILE_VFX ? 6 : 18;
  const MAX_BLOOD_BURSTS = IS_MOBILE_VFX ? 3 : 9;

  function fastRemove(arr, idx) {
    const last = arr.length - 1;
    if (idx < last) arr[idx] = arr[last];
    arr.pop();
  }

  let reduced = false;

  function reduceCorpse(corpse) {
    corpse.decapitated = corpse.splitHalf = corpse.legCrippled = false;
    corpse.deathStyle = 'normal';
    corpse.life = Math.min(1.38, corpse.life);
    corpse.maxLife = corpse.life;
  }

  const VfxSystem = {
    // Shared with the preloader so emoji fonts and outlines are rasterised
    // before an attack, including the first time a special enemy appears.
    attackLabels: {
      sonic: { ru: '🌀 ПРИТЯНУТ КРИКОМ!', en: '🌀 SONIC PULL!', color: '#c084fc', big: true },
      exposed: { ru: '⚡ ОТКРЫТА СПИНА!', en: '⚡ BACK EXPOSED!', color: '#38bdf8', big: true },
      bash: { ru: '🛡 ТАРАН!', en: '🛡 SHIELD BASH!', color: '#38bdf8', big: false },
      lunge: { ru: '🔱 ВЫПАД!', en: '🔱 LUNGE!', color: '#f87171', big: false },
      flank: { ru: 'ЗА СПИНУ!', en: 'FLANK LEAP!', color: '#c084fc', big: false },
      mutagen: { ru: '🧪 МУТАГЕН!', en: '🧪 MUTAGEN!', color: '#34d399', big: false },
      boulder: { ru: '🪨 ОБЛОМОК!', en: '🪨 BOULDER!', color: '#fb923c', big: true },
      slam: { ru: '💥 ТОПОТ!', en: '💥 GROUND SLAM!', color: '#ef4444', big: true },
      overheat: { ru: '🔥 БАЛЛОН ПЕРЕГРЕТ! БЕЙ В СПИНУ!', en: '🔥 TANK OVERHEATED! HIT BACK!', color: '#fde047', big: true },
      breach: { ru: '🔥 БАЛЛОН ПРОБИТ!', en: '🔥 TANK BREACHED!', color: '#fb923c', big: true }
    },
    attackText(x, y, id, lang) {
      const label = this.attackLabels[id];
      if (id==='breach' || id==='bash' || id==='mutagen')return;
      this.addText(x, y, lang === 'ru' ? label.ru : label.en, label.color, label.big,{kind:'tell'});
    },
    particles: [],
    decals: [],
    gibs: [],
    shells: [],
    slashes: [],
    lightnings: [],
    texts: [],
    dashGhosts: [],
    corpses: [],
    flyingHeads: [],
    flyingArms: [],
    flyingLegs: [],
    hitStars: [],
    beams: [],
    snaps: [],
    muzzleDecals: [],
    impactDecals: [],
    bloodBursts: [],
    explosions: [],
    flyingCoins: [],

    get reduced() { return reduced; },
    set reduced(value) {
      if (reduced === !!value) return;
      reduced = !!value;
      if (global.GameEngine) global.GameEngine.screenSplatter = 0;
      if (!reduced) return;

      // Switching in the pause menu must stop existing trails immediately.
      // Keep loose armour and the physics of bodies still knocking enemies over.
      this.flyingHeads.length = this.flyingArms.length = this.flyingLegs.length = 0;
      this.bloodBursts.length = 0;
      this.gibs = this.gibs.filter(g => g.kind !== 'meat');
      this.particles = this.particles.filter(p => !p.isBlood);
      this.decals = this.decals.filter(d => d.kind === 'scorch');
      for (let i = 0; i < this.corpses.length; i++) {
        const c = this.corpses[i];
        // Settled poses are cached by body identity. Discard the old silhouette.
        if (c.decapitated || c.splitHalf || c.legCrippled) {
          this.corpses[i] = { ...c, lastPaintedPose: null };
        }
        reduceCorpse(this.corpses[i]);
      }
    },

    reset() {
      reduced = !!global.SaveManager?.state.reducedEffects;
      this.particles = [];
      this.decals = [];
      this.gibs = [];
      this.shells = [];
      this.slashes = [];
      this.lightnings = [];
      this.texts = [];
      this.dashGhosts = [];
      this.corpses = [];
      this.flyingHeads = [];
      this.flyingArms = [];
      this.flyingLegs = [];
      this.hitStars = [];
      this.beams = [];
      this.snaps = [];
      this.muzzleDecals = [];
      this.impactDecals = [];
      this.bloodBursts = [];
      this.explosions = [];
      this.flyingCoins = [];
    },

    // Multi-frame animated Zombie Diary comic Muzzle Blast Decal (ZERO flying bullets!)
    addMuzzleDecal(x, y, facing, weaponId, color, fromPlayer = false) {
      const heavy = (weaponId === 'deagle' || weaponId === 'shotgun' || weaponId === 'doublebarrel' || weaponId === 'spas12' || weaponId === 'ak47' || weaponId === 'scar' || weaponId === 'm249');
      const smg = (weaponId === 'uzi' || weaponId === 'mp5' || weaponId === 'minigun');
      const scale = heavy ? (1.28 + Math.random() * 0.22) : (smg ? (0.86 + Math.random() * 0.18) : (0.98 + Math.random() * 0.16));
      const sparks = [];
      const nSparks = heavy ? 7 : 5;
      for (let i = 0; i < nSparks; i++) {
        const ang = (Math.random() - 0.5) * (heavy ? 0.95 : 0.68);
        const dist = (14 + Math.random() * (heavy ? 32 : 22)) * scale;
        sparks.push({ ang: ang, dist: dist, sz: (2.2 + Math.random() * 2.4) * scale });
      }
      this.muzzleDecals.push({
        fromPlayer,weaponId,
        x: x,
        y: y,
        facing: facing || 1,
        scale: scale,
        rot: (Math.random() - 0.5) * 0.26,
        color: color || '#fde047',
        heavy: heavy,
        sparks: sparks,
        life: heavy ? 0.088 : 0.068,
        maxLife: heavy ? 0.088 : 0.068
      });
      if (this.muzzleDecals.length > MAX_MUZZLES) this.muzzleDecals.shift();

      // Light subtle gunsmoke wisp off the barrel (never obscures targets)
      if (!smg || Math.random() < 0.35) {
        this.particles.push({
          x: x + (facing || 1) * 10,
          y: y - 2 + (Math.random() - 0.5) * 5,
          vx: (facing || 1) * (22 + Math.random() * 28),
          vy: -34 - Math.random() * 24,
          gravity: -24,
          size: (heavy ? 6.5 : 4.8) + Math.random() * 2.5,
          color: 'rgba(185, 192, 206, 0.28)',
          muzzleSmoke: true,
          grow: true,
          life: 0.16 + Math.random() * 0.06,
          maxLife: 0.22
        });
      }
      if (this.particles.length > MAX_PARTICLES) this.particles.shift();
    },

    // Instant Zombie Bullet-Entry Wound Decal + Directional Arterial Splash!
    addImpactDecal(x, y, dir, bloodColor, isCrit, hitArmor, hitPot, finisher = false, targetId = null) {
      const spikes = [];
      const n = hitArmor || hitPot ? (finisher ? 8 : 5) : 0;
      for (let i = 0; i < n; i++) {
        // Most fragments bounce towards the shooter. The last carries through.
        const ang = (i + Math.random()*.6)/n*2.35 - 1.02;
        const sign = (dir || 1)*(i===n-1 ? 1 : -1);
        spikes.push({
          ux: Math.cos(ang)*sign, uy: -Math.sin(ang),
          len: (finisher ? 58 : 38)*(.55+Math.random()*.69),
          rad: (finisher ? 2.2 : 1.45)*(.65+Math.random()*.42)
        });
      }
      // Rapid fire refreshes a single contact per enemy and material. Keep
      // the metal spray visible when a later pellet reaches the body.
      if (targetId != null) {
        for (let i=this.impactDecals.length-1; i>=0; i--) {
          const prev=this.impactDecals[i];
          if (prev.targetId !== targetId || prev.isArmor !== !!(hitArmor || hitPot) || prev.dir !== dir) continue;
          if (!prev.finisher && (!prev.isCrit || isCrit || finisher)) this.impactDecals.splice(i,1);
          break;
        }
      }
      const duration = finisher ? .158 : hitArmor || hitPot ? .135 : .108;
      this.impactDecals.push({
        targetId,
        x: x,
        y: y,
        dir: dir || 1,
        isArmor: !!(hitArmor || hitPot),
        isPot: !!hitPot,
        isCrit: !!isCrit,
        color: hitPot ? '#fef08a' : (hitArmor ? '#60a5fa' : (bloodColor || '#dc1424')),
        spikes, finisher,
        life: duration, maxLife: duration
      });
      if (this.impactDecals.length > MAX_IMPACTS) this.impactDecals.shift();
      return this.impactDecals[this.impactDecals.length - 1];
    },

    // A later pellet can break armour or finish the target. Upgrade the
    // existing contact in place without another burst or random draws.
    promoteImpact(mark, crit, finisher) {
      mark.isCrit ||= crit;
      if (!finisher || mark.finisher) return;
      mark.finisher = true;
      mark.life = mark.maxLife = .158;
      for (const spike of mark.spikes) {
        spike.len *= 58/38;
        spike.rad *= 2.2/1.45;
      }
    },

    // Compact arterial burst that keeps zombies & bosses clearly readable (never lingers as floating red circles!)
    addBloodBurst(x, y, dir, radius, color) {
      if (this.reduced) return;
      const effR = Math.min(44, (radius || 38) * 0.58);
      this.bloodBursts.push({
        x: x,
        y: y,
        dir: dir || 1,
        radius: effR,
        color: color || '#d91424',
        life: 0.12,
        maxLife: 0.12
      });
      if (this.bloodBursts.length > MAX_BLOOD_BURSTS) this.bloodBursts.shift();
    },

    // Directional velocity-stretched comic blood droplets that paint mini floor blood splats on impact!
    spawnBloodSpray(x, y, dir, bloodColor, count, speedMult) {
      if (this.reduced) return;
      const sm = speedMult || 1.0;
      const isAcid = bloodColor === '#84cc16' || (bloodColor && bloodColor.indexOf('132') !== -1);
      const palette = isAcid
        ? ['#4d7c0f', '#84cc16', '#bef264']
        : ['#5c050e', '#9f0b18', '#dc1424', '#ef233c'];
      for (let i = 0; i < count; i++) {
        const spreadAng = (Math.random() - 0.5) * 1.15 - 0.22;
        const spd = (155 + Math.random() * 340) * sm;
        const vx = Math.cos(spreadAng) * (dir || 1) * spd + (Math.random() - 0.5) * 75;
        const vy = Math.sin(spreadAng) * spd - (75 + Math.random() * 165) * sm;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 12,
          vx: vx,
          vy: vy,
          gravity: 780,
          size: (3.8 + Math.random() * 5.2) * Math.min(1.35, sm),
          color: palette[i % palette.length],
          isBlood: true,
          isAcid: isAcid,
          splatOnFloor: (i % 3 === 0),
          life: 0.42 + Math.random() * 0.34,
          maxLife: 0.76
        });
      }
      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES);
      }
    },

    // A single short tracer for the centre of each volley.
    addBulletSnap(x1, y1, x2, y2, color, width, contact=false) {
      this.snaps.push({
        x1: x1, y1: y1, x2: x2, y2: y2, contact,
        color: color || '#e0f2fe',
        width: width || 2.4,
        life: 0.073,
        maxLife: 0.073
      });
      if (this.snaps.length > MAX_SNAPS) this.snaps.shift();
    },

    settleMetal(g){
      this.gibs.push(g);
      if(this.gibs.length>MAX_GIBS)this.gibs.shift();
    },

    spawnFlyingPot(x, y, groundY, dir, owner) {
      const g = {
        x: x, y: y, groundY: (groundY || 600) + 6,
        vx: (dir || 1) * (145 + Math.random() * 195),
        vy: -299 - Math.random() * 107,
        rot: 0,
        vrot: (dir || 1) * (6 + Math.random() * 4),
        size: 19,
        kind: 'pot',
        color: '#cbd5e1',
        bounced: false,
        life: 11.5
      };
      if (owner) global.DayZBattle?.releaseGear?.(owner,g);
      this.gibs.push(g);
      if (this.gibs.length > MAX_GIBS) this.gibs.shift();
    },

    spawnFlyingShield(x, y, groundY, dir, owner) {
      const g = {
        x: x, y: y, groundY: (groundY || 600) + 6,
        vx: (dir || 1) * (175 + Math.random() * 165),
        vy: -205 - Math.random() * 125,
        rot: (dir || 1) * 0.18,
        vrot: (dir || 1) * (5.5 + Math.random() * 3),
        size: 26,
        kind: 'shield',
        color: '#334155',
        bounced: false,
        life: 9.5
      };
      if (owner) global.DayZBattle?.releaseGear?.(owner,g);
      this.gibs.push(g);
      if (this.gibs.length > MAX_GIBS) this.gibs.shift();
    },

    spawnFlyingArm(opts) {
      if (this.reduced) return;
      this.flyingArms.push({
        rigKey: opts.rigKey, uniform:opts.uniform, castPiece:opts.castPiece,
        x: opts.x, y: opts.y, groundY: opts.groundY,
        vx: (opts.dir || 1) * (115 + Math.random() * 145),
        vy: -210 - Math.random() * 115,
        rot: opts.rot || 0,
        vrot: (opts.dir || 1) * (3.8 + Math.random() * 3.2),
        height: opts.height || 224,
        flipX: opts.flipX || 1,
        blood: opts.blood || '#dc1424',
        trailCd: 0,
        bounced: false,
        life: 6.5, maxLife: 6.5
      });
      if (this.flyingArms.length > MAX_ARMS) this.flyingArms.shift();
    },

    spawnFlyingLeg(opts) {
      if (this.reduced) return;
      this.flyingLegs.push({
        rigKey: opts.rigKey, uniform:opts.uniform, castPiece:opts.castPiece,
        x: opts.x, y: opts.y, groundY: opts.groundY,
        vx: (opts.dir || 1) * (100 + Math.random() * 135) + (Math.random() - 0.5) * 60,
        vy: -195 - Math.random() * 105,
        rot: opts.rot || 0,
        vrot: (opts.dir || 1) * (3.5 + Math.random() * 3.0),
        height: opts.height || 224,
        flipX: opts.flipX || 1,
        blood: opts.blood || '#dc1424',
        trailCd: 0,
        bounced: false,
        life: 6.5, maxLife: 6.5
      });
      if (this.flyingLegs.length > MAX_LEGS) this.flyingLegs.shift();
    },

    addFlyingCoin(sx, sy, isGem) {
      const count = isGem ? 1 : 2;
      for (let i = 0; i < count; i++) {
        this.flyingCoins.push({
          x: sx + (Math.random() - 0.5) * 18,
          y: sy + (Math.random() - 0.5) * 14,
          sx: sx, sy: sy,
          tx: isGem ? 175 : 112,
          ty: 62,
          cx: sx + (Math.random() - 0.5) * 140,
          cy: Math.max(80, sy - 140 - Math.random() * 80),
          t: 0,
          dur: 0.48 + i * 0.08,
          isGem: !!isGem
        });
      }
      if (this.flyingCoins.length > 26) this.flyingCoins.splice(0, this.flyingCoins.length - 26);
    },

    addBeam(beam) {
      this.beams.push(beam);
      if (this.beams.length > MAX_BEAMS) this.beams.shift();
    },

    addHitStar(x, y, size, color) {
      this.hitStars.push({
        x: x, y: y, size: size || 28, color: color || '#fde047',
        rot: Math.random() * 6.28, life: 0.10, maxLife: 0.10
      });
      if (this.hitStars.length > MAX_HITSTARS) this.hitStars.shift();
    },

    spawnMachRing(x, y, size, dir=0) {
      this.particles.push({
        x: x, y: y, vx: 0, vy: 0,
        size: size || 16,
        color: 'rgba(241, 245, 249, 0.78)',
        machRing: true, vent:dir,
        life: 0.16, maxLife: 0.16
      });
      if (this.particles.length > MAX_PARTICLES) this.particles.shift();
    },

    spawnFlyingHead(opts) {
      if (this.reduced) return;
      // Natural heavy head drop: short arc, 1 single heavy thud, zero endless spinning!
      this.flyingHeads.push({
        rigKey: opts.rigKey, uniform:opts.uniform, castPiece:opts.castPiece,
        x: opts.x, y: opts.y, groundY: opts.groundY,
        vx: (opts.dir || 1) * (125 + Math.random() * 135),
        vy: -225 - Math.random() * 110,
        rot: opts.rot || 0,
        vrot: (opts.dir || 1) * (4.0 + Math.random() * 2.8),
        height: opts.height || 214,
        flipX: opts.flipX || 1,
        blood: opts.blood || '#dc1424',
        trailCd: 0,
        bounced: false,
        life: 7.0, maxLife: 7.0
      });
      if (this.flyingHeads.length > MAX_HEADS) this.flyingHeads.shift();
    },

    pushShell(s) {
      s.life = Math.min(s.life, s.isMag ? 2.15 : 1.48);
      this.shells.push(s);
      if (this.shells.length > MAX_SHELLS) this.shells.shift();
    },

    addSlash(sl) { this.slashes.push(sl); },
    addLightning(ln) { this.lightnings.push(ln); },
    spawnLightning(points, dur) {
      if (!points || !points.length) return;
      const life = dur || 0.22;
      this.addLightning({ points: points, life: life, maxLife: life });
    },
    addDashGhost(x,y) {
      const p=global.GameEngine?.player;
      const ghost={x,y,alpha:.75,dir:p?.dashDir||1};
      if(p)global.Alex2D?.imprint(p,ghost);
      this.dashGhosts.push(ghost);
    },

    // Momentum belongs to the hit, rotation to the broken support. A hit
    // through the shins sweeps the feet away while the shoulders trail.
    // These are visual choices only, independent of collision and loot RNG.
    launchBody(c,z,source,eng) {
      if(z.isBoss || z.isMiniBoss || z.type==='hound_z')return;
      const n=(z.phaseOffset||0)*1.69+c.x*.021;
      const mix=.5+.5*Math.sin(n);
      const firing=source?.volley;
      const rank=firing ? Math.max(0,eng.kills-firing.startKills-1) : 0;
      const high=source?.precise || source?.pierFocus || source?.isSniper || c.hitHeight>.72;
      const blast=source?.isExplosive || source?.isRocket || source?.isBarrel || source?.ram || source?.bossRush;
      const shock=c.energy==='tesla';
      const blade=source?.meleeStyle==='katana' || source?.meleeStyle==='lightsaber';
      const scatter=firing?.scatter || source?.pellets>1;
      const running=['runner','leaper'].includes(z.type);
      const sweep=!high && !shock && (source?.isDomino || source?.ram || c.hitHeight<.31 ||
        (scatter && rank%3===1) || (blast && mix<.38));
      const fold=!sweep && !high && !shock && !blast && !scatter && !c.energy &&
        (z.legCrippled || blade || (mix<.32 && !running));
      const mode=shock?'shock':sweep?'sweep':fold?'fold':high?'head':
        (c.energy==='plasma'||blast||scatter||c.energy==='railgun')?'throw':running?'stumble':'drop';
      const dir=c.fallDir;
      c.restDir=sweep || mode==='stumble' && mix>.55 ? -dir : dir;
      c.impact={mode,mix,lead:Math.cos(n*1.94)>0?1:-1,
        power:blast||scatter||c.energy==='railgun'?1:high?.86:blade?.72:c.heavy?.58:.36,
        pose:Math.abs(Math.floor(n*2.35))%3};
      c.boardScale=z.railJump?.scale||1;
      c.startRoll=z.trainLaunched ? z.launchRot||0 : 0;
      c.startFlip=z.backflipRot||0;
      const arc=c.pierThrow;
      if(source?.cut==='up'||source?.cut==='cross2'){
        c.impact.mode='throw';c.impact.power=.95;
        c.lift+=source.cut==='cross2'?48:34;
        if(arc)arc.travel+=dir*46;
        c.fallTime+=.058;
      }else if(sweep && !c.ram){
        if(arc)arc.travel+=dir*(51+16*mix);
        c.lift+=16+11*mix;
        c.fallTime+=.029;
      }else if(fold){
        if(arc)arc.travel*=.63;
        c.fallTime+=.088;
        c.lift=0;
      }else if(mode==='throw' && !c.energy){
        c.lift+=mix*13;
      }else if(mode==='head' && !source?.isSniper){
        c.lift*=.39;
      }
      // A low blast throws the centre of the group upwards. At its edge
      // the line of force is horizontal. Keep contact for domino checks in
      // world space, separate from the visible flight and landing skid.
      if(source?.blastRadius && !eng.shore && !source.isPlasma && !source.isTesla){
        const distance=Math.min(1,Math.abs(z.x-source.blastX)/source.blastRadius);
        const size=Math.min(1.13,source.blastRadius/201);
        const pressure=size*(1-distance*.58)*(z.type==='tank' ? .61 : 1);
        const low=Math.min(1,Math.max(0,1-(z.y-source.blastY-28)/135));
        const toss=pressure*(.42+.58*low)*(.77+mix*.45);
        const air=.32+.34*toss;
        c.fallTime=Math.max(air/.82,Math.sqrt((z.jumpZ||0)/490)+.21);
        c.lift=16+193*air*air*(.56+.44*toss);
        c.impact.mode=distance>.66 && mix<.42?'sweep':'throw';
        c.impact.power=Math.min(1,.55+.53*pressure);
        c.pierThrow={start:z.x,contactX:z.x,
          travel:dir*(37+pressure*(50+distance*124+mix*64))};
      }
      if(source?.blastRadius && !source.isTesla && !source.isPlasma){
        // A hit below the hips pitches the shoulders. The next body can
        // instead be swept feet-first, even at the same blast distance.
        const center=1-Math.min(1,Math.abs(z.x-source.blastX)/source.blastRadius);
        const torque=Math.sin((z.phaseOffset||0)+eng.kills*2.35);
        const weight=eng.shore ? .62 : z.type==='tank' ? .48 : .95;
        c.tumble=dir*weight*(.24+.32*center+.64*torque);
        c.impact.lead=torque>0?1:-1;
        if(!eng.shore && torque<-.34){
          c.impact.mode='sweep';
          c.lift+=16*center;
          c.restDir=-dir;
        }
      }
      if(source?.airCatch){
        c.restDir=dir;
        c.heavy=true;
        c.impact.mode='throw';c.impact.power=1;
        c.lift=42+mix*23;
        c.tumble=dir*(.82+.27*mix);
        c.fallTime=.62+.07*mix;
        c.vx=dir*602;
        c.pierThrow={start:z.x,contactX:z.x,travel:dir*(195+mix*67)};
      }
      if(source?.gateStrike){
        const rank=source.rank||0;
        c.restDir=dir;
        c.heavy=true;
        c.impact.mode='throw';
        c.impact.power=.94-.11*rank;
        c.lift=(source.crush?64-rank*12:29)+mix*8;
        c.fallTime=(source.crush?.61-.051*rank:.51)+.035*mix;
        c.pierThrow={start:z.x,contactX:z.x,travel:dir*((source.crush?236-39*rank:153)+22*mix)};
      }
      if(source?.shoulder){
        // A body struck at chest height rotates away over the hips.
        // Leave the actual chain hit test on its original trajectory.
        const secondary=source.isDomino;
        c.shoulder=true;
        c.restDir=dir;
        c.heavy=true;
        c.impact.mode='throw';
        c.impact.power=secondary?.76:.93;
        c.lift=(secondary?30:19)+mix*14;
        c.fallTime=(secondary?.51:.44)+.05*mix;
        c.pierThrow={start:z.x,contactX:z.x,travel:dir*((secondary?148:119)+24*mix)};
      }
      if(z.trainLaunched && z.jumpZ>6){
        const ahead=(z.launchVx||0)*.20;
        if(arc)arc.travel+=Math.max(-154,Math.min(154,ahead));
        c.fallTime=Math.max(.454,Math.min(.66,Math.sqrt(z.jumpZ/507)+.19));
      }
    },

    _land(c) {
      c.landed=true;
      c.landedAt=c.age;
      const dir=c.restDir||c.fallDir||1;
      c.landingX=c.landingX??c.x+dir*(c.type==='hound_z'?10:c.bossId?c.height*.43:48);
      if(!this.reduced && !c.energy && c.blood) {
        const color=c.type==='spitter'?'rgba(132, 204, 22, .85)':'rgba(195, 10, 22, .94)';
        const pool=this.addDecal(c.landingX,c.y+5,c.bossId?96:c.heavy?57:47,'splat',color);
        pool.spread=0;
      }
      global.EventBus?.emit('combat:land',c);
    },

    addCorpse(corpse, deferTrim = false) {
      if (this.reduced) reduceCorpse(corpse);
      this.corpses.push(corpse);
      if (!deferTrim && this.corpses.length > MAX_CORPSES) this.corpses.shift();
    },

    spawnBurst(x, y, color, count, additive, vent=0) {
      if (!additive && (color === '#dc2626' || color === '#ef4444' || color === '#b91c1c' || color === '#84cc16')) {
        this.spawnBloodSpray(x, y, Math.random() < 0.5 ? 1 : -1, color, count, 0.95);
        return;
      }
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 75 + Math.random() * 250;
        this.particles.push({
          x: x, y: y,
          vx: vent ? vent*(139+Math.abs(Math.cos(ang))*spd) : Math.cos(ang)*spd,
          vy: Math.sin(ang) * spd - 70,
          size: (3 + Math.random() * 4.5)*(vent?.42:1),
          color: color,
          additive: !!additive, shard:!!vent,
          life: (0.30 + Math.random() * 0.28)*(vent?.35:1),
          maxLife: vent?.203:.58
        });
      }
      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES);
      }
    },

    spawnSmoke(x, y, size) {
      this.particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 32,
        vy: -26,
        size: Math.min(11, size || (5 + Math.random() * 3)),
        color: 'rgba(155, 165, 180, 0.24)',
        life: 0.20, maxLife: 0.20, grow: true
      });
      if (this.particles.length > MAX_PARTICLES) this.particles.shift();
    },

    spawnDust(x, y, vx, size) {
      this.particles.push({
        x: x, y: y,
        vx: -vx * 0.15,
        vy: -18 - Math.random() * 18,
        size: size || 4,
        color: 'rgba(140, 130, 120, 0.55)',
        life: 0.3, maxLife: 0.3, grow: true
      });
      if (this.particles.length > MAX_PARTICLES) this.particles.shift();
    },

    spawnGibs(x, y, color, count, dir, laneTop, laneBottom) {
      if (this.reduced) return;
      const groundY = (laneBottom || 600) + 6 + (Math.random() - 0.5) * 16;
      // Organic crimson flesh chunks ONLY — ZERO cheap cartoon dog-bones/ribs/skulls!
      for (let i = 0; i < count; i++) {
        this.gibs.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 16,
          groundY: groundY,
          vx: (dir || 1) * (95 + Math.random() * 240) + (Math.random() - 0.5) * 160,
          vy: -210 - Math.random() * 260,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 12,
          size: 5.5 + Math.random() * 3.75,
          kind: 'meat',
          color: color,
          bounced: false,
          life: 1.65 + Math.random() * .65
        });
      }
      if (this.gibs.length > MAX_GIBS) {
        this.gibs.splice(0, this.gibs.length - MAX_GIBS);
      }
    },

    addDecal(x, y, r, kind, color) {
      // Strictly floor-only flat perspective decals — NEVER spawn mid-air wallSplat circles!
      if (kind === 'wallSplat' || (this.reduced && kind !== 'scorch')) return;
      const gy = (global.GameEngine && global.GameEngine.groundY) ? global.GameEngine.groundY : y;
      const safeY = Math.max(gy - 2, Math.min(gy + 12, y));
      this._decalSeq = ((this._decalSeq || 0) + 1) & 1023;
      const decal={
        x: x, y: safeY, r: r, kind: kind,
        seed: this._decalSeq,
        color: color || '#b90b18',
        isAcid: !!(color && color.indexOf('132') !== -1),
        life: kind === 'miniDrop' ? 12 : 20
      };
      this.decals.push(decal);
      if (this.decals.length > MAX_DECALS) this.decals.shift();
      return decal;
    },

    spawnRing(x, y, radius, color) {
      const ring = {
        x: x, y: y, vx: 0, vy: 0,
        size: radius, color: color, ring: true, additive: true,
        life: 0.26, maxLife: 0.26
      };
      this.particles.push(ring);
      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES);
      }
      return ring;
    },

    // Distinct fuel, shell and energy impacts. The source is not retained:
    // it may contain a reference to every victim in the original volley.
    spawnExplosion(x, y, radius, color, pierDrum = false, source = {}) {
      const r = Math.max(70, Math.min(240, radius || 150));
      const isPlasma = !!(color && (color.indexOf('c084') !== -1 || color.indexOf('a855') !== -1 || color.indexOf('e879') !== -1));
      const arc=source.isTesla || color==='#38bdf8';
      const fuel=!!(source.isBarrel||source.fromExploder||pierDrum);
      const kind=isPlasma?'plasma':arc?'arc':fuel?'fuel':source.isSubmunition?'cluster':'shell';
      const time=kind==='cluster' ? .38 : isPlasma || arc ? .42 : fuel ? .84 : .64;
      const puffs = [];
      const count = IS_MOBILE_VFX ? 5 : 7;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const dist = (i === 0) ? 0 : (r * (0.20 + Math.random() * 0.30));
        puffs.push({
          ox: Math.cos(ang) * dist,
          oy: Math.sin(ang) * dist * 0.62 - (i === 0 ? 12 : (14 + Math.random() * 24)),
          vx: Math.cos(ang) * (24 + Math.random() * 44),
          vy: -36 - Math.random() * 64,
          rad: r * (i === 0 ? 0.36 : (0.20 + Math.random() * 0.14)),
          delay: i === 0 ? 0 : (Math.random() * 0.045)
        });
        if (pierDrum) {
          const pf = puffs[i];
          pf.rad *= .55;
          pf.ox *= .62;
          pf.oy = Math.min(0, pf.oy*.68);
          pf.vx *= .55;
          pf.vy -= 74;
        }
      }
      for(let i=this.texts.length-1;i>=0;i--){
        const text=this.texts[i];
        if(text.kind==='crit' && Math.abs(text.x-x)<r+35)this.texts.splice(i,1);
      }
      this.explosions.push({
        x: x, y: y, radius: r,
        color: color || '#f97316',
        kind,pierDrum,puffs,isPlasma,
        seed: Math.random() * 6.28,
        life:time,maxLife:time
      });
      if (this.explosions.length > 8) this.explosions.shift();

      // Hot glowing embers & dark barrel-metal shrapnel chunks arcing outward with gravity
      const sparks = IS_MOBILE_VFX ? 8 : 16;
      for (let i = 0; i < sparks; i++) {
        const ang = -Math.PI * (0.08 + Math.random() * 0.84);
        const spd = 160 + Math.random() * 340;
        const isHot = (i % 3 !== 0);
        this.particles.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y - 14 + (Math.random() - 0.5) * 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          gravity: isHot ? 620 : 860,
          size: isHot ? (3.2 + Math.random() * 3.8) : (4.2 + Math.random() * 3.2),
          color: isHot ? (arc ? '#85dafa' : isPlasma ? '#e879f9' : (i % 2 === 0 ? '#fef08a' : '#fb923c')) : '#1f2937',
          additive: isHot,
          life: 0.34 + Math.random() * 0.34,
          maxLife: 0.68
        });
      }
      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES);
      }
    },

    addText(x, y, text, color, big, mergeOpts) {
      const str = String(text);
      const kind = mergeOpts && mergeOpts.kind ? mergeOpts.kind : null;
      const amount = (mergeOpts && typeof mergeOpts.amount === 'number') ? mergeOpts.amount : null;
      if ((kind==='crit' || kind==='tell') && this.texts.some(t=>t.kind===kind)) return;

      // 1. Smart numeric accumulation for same-kind popups (money, gems, heal, ammo, player hurt, crits)
      if (kind) {
        for (let i = this.texts.length - 1; i >= 0; i--) {
          const prev = this.texts[i];
          if (prev.kind === kind && prev.life > 0.22 && Math.abs(prev.x - x) < 180) {
            if (amount !== null && prev.amount !== null && mergeOpts.format) {
              if (kind === 'hurt') { prev.x = x; prev.y = y; }
              prev.amount += amount;
              prev.text = mergeOpts.format(prev.amount);
              prev.life = prev.maxLife;
              prev.big = prev.big || !!big;
              return;
            }

          }
        }
      } else {
        // Deduplicate identical callout strings spawned at the exact same moment/spot
        for (let i = this.texts.length - 1; i >= 0; i--) {
          const prev = this.texts[i];
          if (prev.text === str && prev.life > prev.maxLife - 0.18 && Math.abs(prev.x - x) < 95) {
            prev.life = prev.maxLife;
            return;
          }
        }
      }

      // 2. Multi-pass spatial separation so active floating labels NEVER overlap each other
      let tx = x;
      let ty = y;
      const minW = big ? 108 : 78;
      const minH = big ? 30 : 23;
      let stepIdx = 0;
      for (let pass = 0; pass < 8; pass++) {
        let hit = false;
        for (let i = this.texts.length - 1; i >= 0; i--) {
          const prev = this.texts[i];
          if (Math.abs(prev.x - tx) < minW && Math.abs(prev.y - ty) < minH) {
            hit = true;
            stepIdx++;
            ty = prev.y - minH - 3;
            tx = x + ((stepIdx % 2 === 0 ? 1 : -1) * Math.min(64, 18 + stepIdx * 10));
            break;
          }
        }
        if (!hit) break;
      }

      this.texts.push({
        x: tx, y: ty, text: str,
        color: color || '#fff', big: !!big,
        kind: kind,
        amount: amount,
        count: 1,
        life: kind==='crit' ? .48:.8, maxLife: kind==='crit' ? .48:.8
      });
      if (this.texts.length > MAX_TEXTS) this.texts.shift();
    },

    update(dt, laneBottom) {
      const floorY = (laneBottom || 600) + 6;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (!pt.ring) {
          pt.vy += (pt.gravity !== undefined ? pt.gravity : 480) * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.y > floorY + 2 && (pt.gravity === undefined || pt.gravity > 0)) {
            if (pt.isBlood && pt.splatOnFloor) {
              pt.splatOnFloor = false;
              this.addDecal(pt.x, floorY + (Math.random() - 0.5) * 10, 9 + Math.random() * 11, 'miniDrop', pt.isAcid ? 'rgba(132, 204, 22, 0.82)' : 'rgba(185, 12, 24, 0.90)');
            }
            pt.y = floorY + 2;
            pt.vx *= 0.25;
            pt.vy = 0;
            pt.life = Math.min(pt.life, 0.08);
          }
        }
        if (pt.life <= 0) fastRemove(this.particles, i);
      }

      for (let i = this.shells.length - 1; i >= 0; i--) {
        const s = this.shells[i];
        s.life -= dt;
        s.vy += 680 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vrot * dt;
        if (s.y >= s.groundY) {
          s.y = s.groundY;
          if (!s.sounded && Math.abs(s.vy)>65) {
            s.sounded=true;
            global.EventBus.emit('weapon:case',s);
          }
          if (s.isMag && !s.bounced && Math.abs(s.vy) > 65) {
            s.bounced = true;
            this.spawnDust(s.x, s.groundY, 0, 2);
          }
          s.vy = -s.vy * 0.35;
          s.vx *= 0.55;
          s.vrot *= 0.5;
        }
        if (s.life <= 0) fastRemove(this.shells, i);
      }

      for (let i = this.gibs.length - 1; i >= 0; i--) {
        const gb = this.gibs[i];
        gb.life -= dt;
        gb.vy += 880 * dt;
        gb.x += gb.vx * dt;
        gb.y += gb.vy * dt;
        gb.rot += gb.vrot * dt;
        if (gb.y >= gb.groundY) {
          gb.y = gb.groundY;
          const isMetalProp = (gb.kind === 'pot' || gb.kind === 'shield');
          if (!gb.bounced && Math.abs(gb.vy) > 95) {
            gb.bounced = true;
            if (isMetalProp && global.EventBus) {
              global.EventBus.emit('combat:pot_clang', {});
            } else if (!isMetalProp) {
              this.addDecal(gb.x, gb.groundY + 2, 11 + Math.random() * 9, 'miniDrop', 'rgba(180, 10, 22, 0.88)');
            }
          }
          gb.vy = -gb.vy * (isMetalProp ? 0.44 : 0.34);
          gb.vx *= 0.52;
          gb.vrot *= 0.40;
          if (Math.abs(gb.vy) < 28) { gb.vy = 0; gb.vrot = 0; gb.vx *= 0.7; }
        }
        if (gb.bounced && !gb.vrot && (gb.kind==='shield' || gb.kind==='pot')) {
          const rest=gb.kind==='shield' ? 1.57 : -.32;
          const tilt=rest-gb.rot;
          gb.rot+=Math.atan2(Math.sin(tilt),Math.cos(tilt))*Math.min(1,dt*16);
        }
        if (gb.life <= 0) fastRemove(this.gibs, i);
      }

      // Single-pass O(N) compaction for ordered corpses & decals + Physical Domino Corpse Bowling!
      const liveZombies = (global.EnemySystem && global.EnemySystem.zombies) ? global.EnemySystem.zombies : null;
      let cw = 0;
      for (let i = 0; i < this.corpses.length; i++) {
        const c = this.corpses[i];
        c.age = (c.age || 0) + dt;
        c.life -= dt;
        if(c.waterFlight){
          if(global.Mooring.tickBody(global.GameEngine,c,dt))this.corpses[cw++]=c;
          continue;
        }
        if (c.life > 0) {
          const arc = c.pierThrow;
          const contactX = (arc ? arc.contactX : c.x) + c.vx * dt;
          if (arc) {
            // Keep the original domino simulation independent of the visible
            // throw. The body slides the last few pixels after ground contact.
            arc.contactX = contactX;
            const t = Math.min(1,c.age/c.fallTime);
            c.x = arc.start + arc.travel*t*(2-t);
          } else c.x = contactX;
          // Update the visible position before recording ground contact.
          if(!c.landed && c.age >= (c.fallTime||.47)*.82)this._land(c);
          c.vx *= Math.pow(c.dominoActive ? 0.08 : 0.03, dt);
          c.angle += (c.targetAngle - c.angle) * Math.min(1, dt * 12);
          if (c.rushDepth && liveZombies) global.Blitz.hit(global.GameEngine,c,liveZombies);
          if (c.dominoActive && liveZombies && Math.abs(c.vx) > 135 && (c.dominoHits || 0) < 3) {
            for (let zi = liveZombies.length - 1; zi >= 0; zi--) {
              const oz = liveZombies[zi];
              if (!oz || oz._dead || oz.hp <= 0 || oz.isBoss) continue;
              if (c.dominoHitIds && c.dominoHitIds[oz.uid]) continue;
              if (Math.abs(oz.x - contactX) < 62) {
                if (!c.dominoHitIds) c.dominoHitIds = {};
                c.dominoHitIds[oz.uid] = true;
                c.dominoHits = (c.dominoHits || 0) + 1;
                oz.vx = (c.dominoDir || 1) * (oz.isMiniBoss ? 140 : 265);
                oz.stagger = oz.isMiniBoss ? 0.16 : 0.30;
                this.addHitStar(oz.x-c.dominoDir*19,oz.y-oz.height*.46,36,'#ffb35b');
                if(!c.ram && c.dominoHits===1)global.EventBus?.emit('combat:domino',oz);
                if (global.CombatSystem && global.GameEngine) {
                  global.CombatSystem.damageZombie(oz, c.dominoDmg || 34, 180, c.dominoDir || 1, true, { isDomino: true, shoulder:c.shoulder, fromRam: c.ram, pierVolley: c.pierVolley }, global.GameEngine);
                }
                if (c.dominoHits >= 3) break;
              }
            }
          }
          this.corpses[cw++] = c;
        }
      }
      this.corpses.length = cw;
      // Domino kills append bodies during the loop above. Trim afterwards,
      // preserving moving hits and the boss landing even on the mobile cap.
      if (cw > MAX_CORPSES) {
        let excess = cw - MAX_CORPSES;
        for (let pass = 0; excess && pass < 3; pass++) {
          let write = 0;
          for (let read = 0; read < cw; read++) {
            const c = this.corpses[read];
            const active = (c.rushDepth && !c.spent && !c.landed) || c.dominoActive && Math.abs(c.vx) > 135 && (c.dominoHits || 0) < 3;
            const priority = c.bossId && !c.landed ? 2 : active ? 1 : 0;
            if (excess && priority <= pass) excess--;
            else this.corpses[write++] = c;
          }
          cw = write;
        }
        this.corpses.length = cw;
      }

      const updateLimb = (list) => {
        for (let i = list.length - 1; i >= 0; i--) {
          const item = list[i];
          item.life -= dt;
          if (!item.settled) {
            item.vy += 1380 * dt;
            item.x += item.vx * dt;
            item.y += item.vy * dt;
            item.rot += item.vrot * dt;
            if (!item.bounced) {
              item.trailCd = (item.trailCd || 0) - dt;
              if (item.trailCd <= 0) {
                item.trailCd = 0.04;
                this.particles.push({
                  x: item.x, y: item.y,
                  vx: -item.vx * 0.12 + (Math.random() - 0.5) * 35,
                  vy: -15 + Math.random() * 35,
                  gravity: 720,
                  size: 3.4 + Math.random() * 2.6,
                  color: '#b90b18',
                  isBlood: true,
                  splatOnFloor: Math.random() < 0.35,
                  life: 0.28, maxLife: 0.28
                });
              }
            }
            if (item.y >= item.groundY) {
              item.y = item.groundY;
              if (!item.bounced) {
                item.bounced = true;
                this.addDecal(item.x, item.groundY + 2, 16 + Math.random() * 10, 'miniDrop', 'rgba(175, 10, 22, 0.9)');
                item.vy = -item.vy * 0.18;
                item.vx *= 0.32;
                item.vrot *= 0.25;
              } else {
                item.vy = 0;
                item.vx = 0;
                item.vrot = 0;
                item.settled = true;
              }
            }
          }
          if (item.life <= 0) fastRemove(list, i);
        }
      };
      updateLimb(this.flyingHeads);
      updateLimb(this.flyingArms);
      updateLimb(this.flyingLegs);

      for (let i = this.muzzleDecals.length - 1; i >= 0; i--) {
        this.muzzleDecals[i].life -= dt;
        if (this.muzzleDecals[i].life <= 0) fastRemove(this.muzzleDecals, i);
      }
      for (let i = this.impactDecals.length - 1; i >= 0; i--) {
        this.impactDecals[i].life -= dt;
        if (this.impactDecals[i].life <= 0) fastRemove(this.impactDecals, i);
      }
      for (let i = this.bloodBursts.length - 1; i >= 0; i--) {
        this.bloodBursts[i].life -= dt;
        if (this.bloodBursts[i].life <= 0) fastRemove(this.bloodBursts, i);
      }
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        this.explosions[i].life -= dt;
        if (this.explosions[i].life <= 0) fastRemove(this.explosions, i);
      }
      for (let i = this.hitStars.length - 1; i >= 0; i--) {
        this.hitStars[i].life -= dt;
        if (this.hitStars[i].life <= 0) fastRemove(this.hitStars, i);
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].life -= dt;
        if (this.beams[i].life <= 0) fastRemove(this.beams, i);
      }
      for (let i = this.snaps.length - 1; i >= 0; i--) {
        this.snaps[i].life -= dt;
        if (this.snaps[i].life <= 0) fastRemove(this.snaps, i);
      }
      let dw = 0;
      for (let i = 0; i < this.decals.length; i++) {
        const d = this.decals[i];
        d.life -= dt;
        if(d.spread<1)d.spread=Math.min(1,d.spread+dt*2.65);
        if (d.life > 0) this.decals[dw++] = d;
      }
      this.decals.length = dw;
      for (let i = this.slashes.length - 1; i >= 0; i--) {
        this.slashes[i].life -= dt;
        if (this.slashes[i].life <= 0) fastRemove(this.slashes, i);
      }
      for (let i = this.lightnings.length - 1; i >= 0; i--) {
        this.lightnings[i].life -= dt;
        if (this.lightnings[i].life <= 0) fastRemove(this.lightnings, i);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const ft = this.texts[i];
        ft.life -= dt;
        ft.y -= 42 * dt;
        if (ft.life <= 0) fastRemove(this.texts, i);
      }
      for (let i = this.dashGhosts.length - 1; i >= 0; i--) {
        this.dashGhosts[i].alpha -= dt * 4.5;
        if (this.dashGhosts[i].alpha <= 0) fastRemove(this.dashGhosts, i);
      }
      for (let i = this.flyingCoins.length - 1; i >= 0; i--) {
        const fc = this.flyingCoins[i];
        fc.t += dt / fc.dur;
        const u = Math.min(1, fc.t);
        const inv = 1 - u;
        fc.x = inv * inv * fc.sx + 2 * inv * u * fc.cx + u * u * fc.tx;
        fc.y = inv * inv * fc.sy + 2 * inv * u * fc.cy + u * u * fc.ty;
        if (fc.t >= 1) fastRemove(this.flyingCoins, i);
      }
    }
  };

  global.VfxSystem = VfxSystem;
})(window);
