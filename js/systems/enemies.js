(function (global) {
  'use strict';

  function screech(z,pull){
    const lip=z._paintedPose?.howl,k=z.roadScale||1;
    const x=lip?z.x-z.facing*lip[0]*k:z.x;
    const y=lip?z.y-(z.jumpZ||0)+lip[1]*k:z.y-(global.ZDPuppet?.visualHeight(z)??z.height)*.7;
    const wave=global.VfxSystem.spawnRing(x,y,pull?88:48,pull?'#c084fc':'#22d3ee');
    // Keep the new wave only until the first pose of this simulation step.
    // Once emitted, the ring must not follow the walking character.
    if(pull)z._pullWave=wave;
    else z._cryWave=wave;
  }

  // Local crews give each district a different mix. This is purely cosmetic
  // and must never consume the simulation's stream of random numbers.
  const shifts={
    docks:[1,0,2,4,1,3,0,4], subway:[0,1,3,2,1,4,3,2], overpass:[3,0,2,4,0,1,3,1],
    industrial:[3,4,2,3,1,0,4,0], factory:[4,3,0,1,3,2,1,0], reactor:[4,3,0,2,4,0,1,2],
    streets:[2,1,0,3,4,1,2,0]
  };
  // Signed delays combine direction and timing. Each base pattern totals
  // 5.82 times spawnRate, preserving the mean interval across two cycles.
  // Each variation keeps the same number of attackers on each side.
  // Routes favour the destination. A single pursuer can interrupt the column.
  const approach = [
    [ .61, .74, 1.65, -1.02, -.55, 1.25 ],
    [ .65, 1.53, -.75, .64, .70, -1.55 ],
    [ .73, -.68, 1.48, .67, -.72, 1.54 ]
  ];
  // Defence starts with two trios, then introduces a rear guard and pincers.
  const hold = [
    [ .60, .65, 1.66, -.60, -.65, -1.66 ],
    [ .61, .72, -1.58, .72, -.61, -1.58 ],
    [ .73, -.74, -1.44, .74, .73, -1.44 ]
  ];
  const assault = [
    [ .58, .54, -1.52, -.80, -.68, 1.70 ],
    [ .69, -.71, 1.51, -.69, .71, -1.51 ],
    [ .63, -.65, -1.63, -.63, .65, 1.63 ]
  ];
  // Keep the escort predictable so a boss's own attacks take priority.
  const escort = [[ .86, 1.38, -.67, -.86, -1.38, .67 ]];
  const rhythms = {
    reach: approach, convoy: approach, bio_retrieval: approach, purge_nests: approach,
    defend: hold, blackout_hold: hold, subway_train: hold, survive: hold,
    boss: escort, hunt_elites: escort, kills: assault, blitz: assault
  };

  const EnemySystem = {
    zombies: [],
    screamerPullRange: 270 * .85,
    spawnTimer: 0.35,
    day1Spawned: 0,
    workerIndex: 0,
    initialBurstDone: false,
    lastSpawnByType: {},
    miniBossSpawned: false,
    huntSpawnedCount: 0,
    huntNextTimer: 3.2,

    reset() {
      this.zombies = [];
      this.spawnTimer = 0.45;
      this.day1Spawned = 0;
      this.workerIndex = 0;
      this.sweeps=null;
      this.labPatrol = 0;
      this.waveBeat = 0;
      this.initialBurstDone = false;
      this._prologueSwarmInit = false;
      this.lastSpawnByType = {};
      this.miniBossSpawned = false;
      this._secondBlitzMini = false;
      this._featuredEnemySpawned = false;
      this.surgeTriggered = false;
      this.surgeActiveTimer = 0;
      this.surgeSpawnCd = 0;
      this.surgeBeat = 0;
      this.huntSpawnedCount = 0;
      this.huntNextTimer = 3.2;
    },

    update(dt, eng) {
      this._updateSpawning(dt, eng);
      this._updateZombies(dt, eng);
      if (eng.trainBrakeState==='brake') this._resolveTrainCollisions(eng);
      if (eng.shore) global.Shore.separate(eng);
      else if(eng.mode!=='prologue')global.Crowd.after(eng,dt);
      global.Crowd.stage(eng,dt);
    },

    // A clean dodge turns an incoming body into a projectile. Resolve the
    // first collision after movement, outside the mutable zombie iteration.
    _resolveTrainCollisions(eng) {
      const row=this.zombies;
      for (let i=row.length-1;i>=0;i--) {
        const body=row[i];
        if (!body?.trainLaunched || !body._trainRicochet || body.hp<=0 || body.jumpZ>125) continue;
        let target=null,front=Infinity;
        for (const z of row) {
          if (z._dead || z.hp<=0 || z.trainLaunched || z.isBoss || z.isMiniBoss || z.jumpZ>35) continue;
          if (z.x>=body._trainSweepX-24 && z.x<=body.x+48 && z.x>body._trainTargetX+20 && z.x<front) {
            target=z;front=z.x;
          }
        }
        if (!target) continue;
        eng.rail.collisions++;
        eng.rail.hitAt=eng.time;
        global.EventBus.emit('train:collision',target);
        body._trainRicochet=false;
        body.launchVx*=.32;
        body.jumpVz=Math.min(-92,body.jumpVz);
        body._trainFlightTime=body._trainFlightAge+
          (body.jumpVz+Math.sqrt(body.jumpVz**2+2120*body.jumpZ))/1060;
        const y=target.y-(global.ZDPuppet?.visualHeight(target)??target.height)*.48;
        global.VfxSystem.addHitStar(target.x,y,false);
        global.VfxSystem.spawnBurst(target.x,y,'#b4ecff',7,true);
        eng.hitstop=Math.max(eng.hitstop,.032);
        target.stagger=Math.max(.31,target.stagger||0);
        const damage=Math.min(body.maxHp,Math.ceil(target.maxHp*.8));
        global.CombatSystem.damageZombie(target,damage,264,1,true,{isDomino:true,_hitY:y},eng);
        // Removing a target before the current body shifts its index down.
        if (row[i]!==body) i--;
      }
    },

    // Weighted Specialist Spawn Picker: keeps fodder (walker/runner) at ~75% and prevents Bucket-Head / Tank spam!
    _pickWeightedZombie(pool, nowElapsed, cfg, rush = false) {
      if (!pool || !pool.length) return cfg ? null : 'walker';
      const counts = {};
      for (let i = 0; i < this.zombies.length; i++) {
        const t = this.zombies[i].type;
        counts[t] = (counts[t] || 0) + 1;
      }

      const unique = [];
      for (let i = 0; i < pool.length; i++) {
        if (unique.indexOf(pool[i]) === -1) unique.push(pool[i]);
      }

      const eligible = [];
      let totalW = 0;
      for (let i = 0; i < unique.length; i++) {
        const id = unique[i];
        // The briefing's featured enemy gets a single, deliberate entrance.
        if (cfg?.featuredEnemy === id && !this._featuredEnemySpawned) continue;
        const def = global.GameData.ZOMBIES[id];
        if (!def) continue;
        const maxSim = def.maxSimultaneous !== undefined ? def.maxSimultaneous : 10;
        const minGap = def.minGap || 0;
        const lastT = this.lastSpawnByType[id] !== undefined ? this.lastSpawnByType[id] : -999;
        if ((counts[id] || 0) >= maxSim) continue;
        if ((nowElapsed - lastT) < minGap) continue;
        const w = (def.spawnWeight || 4.0) * (rush && def.speed >= 150 ? 5 : 1);
        eligible.push({ id: id, w: w });
        totalW += w;
      }

      if (!eligible.length) return cfg ? null : 'walker';
      let r = Math.random() * totalW;
      for (let i = 0; i < eligible.length; i++) {
        r -= eligible[i].w;
        if (r <= 0) {
          this.lastSpawnByType[eligible[i].id] = nowElapsed;
          return eligible[i].id;
        }
      }
      const chosen = eligible[eligible.length - 1].id;
      this.lastSpawnByType[chosen] = nowElapsed;
      return chosen;
    },

    _campaignWave(eng, cfg, slots) {
      if (eng.blitz && global.Blitz.pack(this,eng,cfg,slots)) return;
      const patterns = rhythms[cfg.type] || assault;
      const beat = this.waveBeat;
      const cycle = Math.floor(beat / patterns[0].length);
      const unlocked = Math.min(patterns.length, cfg.day >= 10 ? 3 : cfg.day >= 4 ? 2 : 1);
      const rhythm = patterns[(cycle + cfg.day) % unlocked];
      const delay = rhythm[beat % rhythm.length];
      // On the return trip, put patrols between the carrier and the drop.
      const reverse = patterns === approach
        ? cfg.type === 'bio_retrieval' && global.PropsSystem?.drone &&
          global.Extraction.target(global.PropsSystem)<eng.player.x
        : patterns !== hold && cycle % 2;
      const side = Math.sign(delay) * (reverse ? -1 : 1);
      if (eng.journey?.trophy && global.Trophies.formation(eng,this,slots,side,delay)) return;
      const lead = this._pickWeightedZombie(cfg.pool, eng.elapsed, cfg);
      if (!lead) {
        this.spawnTimer = .15;
        return;
      }
      this.waveBeat++;
      this.spawnZombie(lead, cfg.hpScale, eng, side, 135);

      // A specialist brings a walker, never a second specialist. During
      // the surge, reinforcements already enter from both sides in pairs.
      const chance = cfg.day >= 12 ? .45 : cfg.day >= 5 ? .30 : cfg.day >= 3 ? .14 : 0;
      if (slots > 1 && this.surgeActiveTimer <= 0 && Math.random() < chance) {
        const pool = lead === 'walker' && cfg.pool.includes('runner') ? ['runner', 'walker'] : ['walker'];
        const escortId = this._pickWeightedZombie(pool, eng.elapsed, cfg);
        if (escortId) this.spawnZombie(escortId, cfg.hpScale, eng, side, escortId === 'runner' ? 270 : 220);
      }
      this.spawnTimer = cfg.spawnRate * Math.abs(delay);
      // Pool time from the four long breaks in two cycles. Preserve the
      // short attack beats and total duration, even in the fastest blitz.
      if (Math.abs(delay) >= 1.25) {
        const second = cycle + 1 - cycle % 2;
        const restIndex = patterns === escort ? 4 : 5;
        const rest = patterns[(second + cfg.day) % unlocked][restIndex];
        const extra = Math.max(0, 1.22 - cfg.spawnRate * Math.abs(rest));
        const reload = cycle === second && beat % rhythm.length === restIndex;
        this.spawnTimer += reload ? extra : -extra / 3;
      }
    },

    _updateSpawning(dt, eng) {
      if (eng.travelling) return;
      if (eng.shore) return global.Shore.update(dt, eng, this);
      if (eng.survival) return global.Survival.update(this,eng);
      if (eng.dayConfig?.missionId === 'd2_m0') {
        // A short trip to learn the colour code, then a guarded corridor in both directions.
        const props = global.PropsSystem;
        const x = eng.player.x;
        const checkpoints = [
          [0, 410, 940, 'walker'], [1, 420, 1160, 'scientist'], [1, 820, 1580, 'walker'],
          [1, 1110, 1910, 'walker'], [1, 1480, 2280, 'scientist']
        ];
        const point = checkpoints[this.labPatrol];
        if (point && props.bioCasesCollected >= point[0] && x >= point[1]) {
          this.spawnZombieAt(point[2],point[3],.88,eng);
          this.labPatrol++;
        }
        if (props.carryingBioCase && props.bioCasesCollected === 1 && x < 1660 && this.labPatrol === checkpoints.length) {
          this.spawnZombieAt(940,'walker',.91,eng);
          this.spawnZombieAt(550,'walker',.91,eng);
          this.labPatrol++;
        }
        return;
      }
      // The relay route has fixed encounters, with a quiet stretch for learning dash.
      if (eng.dayConfig?.missionId === 'd1_m1') {
        // The middle pair back up the sleepers under the first gate.
        const patrols = [[480,1140,'walker'],[885,1750,'walker'],[1040,1930,'walker'],
          [1640,2530,'walker'],[2280,2910,'walker']];
        const next = patrols[this.day1Spawned];
        if (next && eng.player.x >= next[0]) {
          this.spawnZombieAt(next[1], next[2], .88, eng);
          this.day1Spawned++;
        }
        return;
      }
      // A set piece replaces the regular wave director while the lane is
      // blocked. Resume from its current beat instead of saving up a burst.
      if(eng.route?.posts?.current)return;
      const cfg = eng.mode === 'campaign' ? eng.dayConfig : null;
      const isDay1 = !!(cfg && cfg.day === 1);

      if (!this.initialBurstDone && eng.elapsed >= (isDay1 ? 0.55 : 0.35)) {
        this.initialBurstDone = true;
        const hpSc = cfg ? cfg.hpScale : 1.0;
        if (isDay1) {
          this.day1Spawned = 1;
          this.spawnZombie('walker', hpSc, eng, 1, 130);
          this.spawnTimer = 2.4;
        } else {
          this.spawnZombie('walker', hpSc, eng, 1, 125);
          this.spawnTimer = cfg ? Math.max(0.70, cfg.spawnRate * 0.85) : 1.0;
        }
      }

      if (eng.mode === 'campaign' && cfg) {
        // 0. Guaranteed Spotlight Mutant Spawn: ensures the mutant introduced in the Comic Briefing ALWAYS enters early!
        if (!this._featuredEnemySpawned && cfg.featuredEnemy && global.GameData.ZOMBIES[cfg.featuredEnemy] && eng.elapsed >= 2.2) {
          this._featuredEnemySpawned = true;
          this.spawnZombie(cfg.featuredEnemy, cfg.hpScale, eng, 1, 135);
          this.lastSpawnByType[cfg.featuredEnemy] = eng.elapsed;
        }

        // 1. Dedicated Sector Boss Spawn (enters once ~45% of the zombie horde quota is cleared or after 16s!)
        const bossQuota = cfg.killQuota || 45;
        const gate=eng.journey?.approach;
        if (cfg.type === 'boss' && !eng.bossSpawned && (gate?global.BossEntry.ready(eng):
            eng.kills >= Math.floor(bossQuota * 0.45) || eng.elapsed >= 16.0)) {
          eng.bossSpawned = true;
          if(gate)global.BossEntry.spawn(eng,this);
          else this.spawnBoss(cfg.bossId, cfg.hpScale, eng);
          this.spawnTimer = Math.max(this.spawnTimer, 2.4);
          global.EventBus.emit('music:mode', { mode: 'boss' });
        }

        if (cfg.type==='hunt_elites') global.Hunt.update(this,eng,dt);

        if (cfg.spawnMiniBoss && cfg.type !== 'boss' && cfg.type !== 'hunt_elites') {
          if (!this.miniBossSpawned) {
            const midTrigger = ((cfg.type === 'kills' || cfg.type === 'blitz') && eng.kills >= Math.floor(cfg.target * (cfg.type === 'blitz' ? 0.35 : 0.52)))
              || ((cfg.type === 'reach' || cfg.type === 'convoy') && eng.player.x >= eng.worldWidth * 0.45)
              || (cfg.type === 'bio_retrieval' && (eng.bioCasesCollected || 0) >= Math.ceil(cfg.target * 0.65))
              || (cfg.type==='defend'&&(eng.generator?.dynamo?
              eng.generator.dynamo.n>=Math.ceil(eng.generator.dynamo.total*.33):eng.elapsed>=cfg.target*.38))
            || ((cfg.type === 'survive' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') && eng.elapsed >= cfg.target * 0.50)
              || (cfg.type === 'purge_nests' && (eng.nestsDestroyed || 0) >= Math.ceil(cfg.target * 0.5));
            if (midTrigger) {
              this.miniBossSpawned = true;
              this.spawnMiniBoss(cfg.hpScale, eng, false, 1);
            }
          } else if (cfg.type === 'blitz' && !this._secondBlitzMini && eng.kills >= Math.floor(cfg.target * 0.72)) {
            this._secondBlitzMini = true;
            const second=cfg.day===9?'executioner':cfg.day===23?'commando_z':'plague_doc';
            this.spawnMiniBoss(cfg.hpScale * 1.05, eng, false, 2,second,-1);
          }
        }

        const isMobSpawn = !!(
          global.__IS_MOBILE_DEVICE__ ||
          (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
          (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
        );
        const effMaxAlive = isMobSpawn ? Math.min(cfg.maxAlive, 16) : cfg.maxAlive;

        // Each squad has its own reserve. Taking time to clear a lane
        // or reloading on a reverse leg cannot call endless reinforcements.
        const raid=eng.journey?.raid, before=this.zombies.length;
        const quota = raid ? before+raid.left : eng.journey?.push ? Infinity : cfg.type === 'kills' || cfg.type === 'blitz' ? cfg.target - eng.kills : Infinity;
        const surgeCap = Math.min(raid ? 12 : effMaxAlive + 5, quota);

        // 3b. Mid-Mission Tactical Surge + Spec-Ops Overdrive Weapon Crate!
        if (cfg.allowSurge && !this.surgeTriggered) {
          const surgeReady = ((cfg.type === 'kills' || cfg.type === 'blitz') && eng.kills >= Math.floor(cfg.target * 0.42))
            || ((cfg.type === 'reach' || cfg.type === 'convoy') && eng.player.x >= eng.worldWidth * 0.36)
            || (cfg.type === 'bio_retrieval' && (eng.bioCasesCollected || 0) >= 1)
            || ((cfg.type === 'survive' || cfg.type === 'defend' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') && eng.elapsed >= cfg.target * 0.38)
            || (cfg.type === 'purge_nests' && (eng.nestsDestroyed || 0) >= 1)
            || (cfg.type === 'hunt_elites' && (raid?
              cfg.target>2&&this.huntSpawnedCount===2&&!!raid.target:eng.elapsed>=13.0));
          if (surgeReady) {
            this.surgeTriggered = true;
            this.surgeActiveTimer = raid?5.3:8.5;
            this.surgeSpawnCd = 0.15;
            if (global.PropsSystem && global.PropsSystem.dropOverdriveCrate) {
              global.PropsSystem.dropOverdriveCrate(eng);
            }
          }
        }
        if (this.surgeActiveTimer > 0) {
          this.surgeActiveTimer -= dt;
          this.surgeSpawnCd -= dt;
          if (this.surgeSpawnCd <= 0 && this.zombies.length < surgeCap) {
            this.surgeSpawnCd = 1.25;
            // Alternate the fast flank. The slower counterattack leaves
            // time to turn around, and respects the mission's enemy roster.
            const side = this.surgeBeat++ % 2 ? -1 : 1;
            const lead = this._pickWeightedZombie(cfg.pool, eng.elapsed, cfg, true);
            if (lead) this.spawnZombie(lead, cfg.hpScale, eng, side, 130);
            if (lead && this.zombies.length < surgeCap) {
              const tail = this._pickWeightedZombie(['walker'], eng.elapsed, cfg);
              if (tail) this.spawnZombie(tail, cfg.hpScale, eng, -side, 155);
            }
          }
        }

        let rem = raid?Math.min(quota,12)-this.zombies.length:999;
        if (cfg.type === 'kills' || cfg.type === 'blitz') {
          rem = quota - this.zombies.length;
        } else if (cfg.type === 'boss') {
          let aliveFodder = 0;
          for (let zi = 0; zi < this.zombies.length; zi++) {
            if (!this.zombies[zi].isBoss) aliveFodder++;
          }
          // Once the boss arrives, leave a clear line of fire for counters.
          // Phase attacks can still summon their own scripted reinforcements.
          const boss = this.getActiveBoss();
          if(gate?.day===27 && (gate.trigger!=null || eng.journey.atBoss))rem=0;
          else if (!eng.bossSpawned) rem = bossQuota - eng.kills - aliveFodder;
          else if (!boss || boss.exposedTimer > 0 || boss.exhaustedTimer > 0) rem = 0;
          else rem = (boss.phase2Triggered ? 2 : 4) - aliveFodder;
        }
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.zombies.length < effMaxAlive && rem > 0) {
          if (isDay1) {
            this.day1Spawned += 1;
            const n = this.day1Spawned;
            const side = (n <= 2) ? 1 : (n % 2 === 0 ? 1 : -1);
            this.spawnZombie('walker', cfg.hpScale, eng, side, 130 + Math.random() * 60);
            this.spawnTimer = (n % 2 === 1) ? (1.05 + Math.random() * 0.30) : (1.95 + Math.random() * 0.40);
          } else {
            this._campaignWave(eng, cfg, Math.min(rem, effMaxAlive - this.zombies.length));
          }
        }
        if(raid)raid.left-=this.zombies.length-before;
      } else if (eng.mode === 'prologue') {
        // EPIC 3-ACT ZERO-HOUR BRIDGE SIEGE ("ПАДЕНИЕ БЛОКПОСТА"):
        const isMobProl = !!(
          global.__IS_MOBILE_DEVICE__ ||
          (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
          (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
        );
        const t = eng.elapsed;
        if (!this._prologueSwarmInit) {
          this._prologueSwarmInit = true;
          const openerTypes = ['runner', 'walker', 'hound_z', 'runner', 'walker', 'exploder', 'runner', 'hound_z'];
          const openerCnt = isMobProl ? 5 : 6;
          for (let i = 0; i < openerCnt; i++) {
            const side = (i % 2 === 0) ? 1 : -1;
            const dist = 465 + Math.floor(i / 2) * 138 + Math.random() * 30;
            const sx = Math.max(80, Math.min(eng.worldWidth - 80, eng.player.x + side * dist));
            this.spawnZombieAt(sx, openerTypes[i % openerTypes.length], 0.72, eng);
          }
          eng.addShake(12, 0.38);
          global.EventBus.emit('combat:explosion', { x: eng.player.x, y: eng.player.y });
        }
        if (!this.miniBossSpawned && t >= 8.5) {
          this.miniBossSpawned = true;
          this.spawnMiniBoss(0.90, eng, false, 1);
          this.spawnMiniBoss(0.90, eng, false, 2);
        }
        if (!eng.bossSpawned && t >= 17.0) {
          eng.bossSpawned = true;
          this.spawnBoss('colossus', 3.5, eng);
          const boss = this.zombies[this.zombies.length - 1];
          if (boss) {
            boss.prologueUnkillable = true;
            boss.x = eng.player.x + 470;
            boss.facing = -1;
            boss.speed = 168;
            boss.damage = 95;
            boss.attackRange = 205;
            boss.abilityCd = 1.1;
          }
          // Blast shockwave on Behemoth Z-0 arrival!
          eng.prologueBossArrivedAt = t;
          eng.addShake(16, 0.55);
          global.VfxSystem.spawnRing(eng.player.x + 360, eng.groundY - 24, 340, '#ef4444');
          global.EventBus.emit('combat:explosion', { x: eng.player.x + 360, y: eng.groundY });
          global.EventBus.emit('mission:banner', {
            text: global.I18n.getLang() === 'ru' ? '⚠ ОБЪЕКТ Z-0: БЕГЕМОТ ПРОРВАЛ БЛОКАДУ!' : '⚠ PROJECT Z-0: BEHEMOTH BREACHED!'
          });
          global.EventBus.emit('music:mode', { mode: 'boss' });
        }
        this.spawnTimer -= dt;
        const maxHorde = t < 5 ? 7 : t < 10 ? 12 : isMobProl ? (eng.bossSpawned ? 14 : 18) : (eng.bossSpawned ? 22 : 30);
        if (this.spawnTimer <= 0 && this.zombies.length < maxHorde) {
          const pool = t < 8 ? ['walker', 'runner', 'hound_z', 'exploder'] : ['walker', 'runner', 'hound_z', 'hazmat', 'screamer', 'exploder', 'leaper'];
          // Spawn in pairs so the bridge feels like a true apocalyptic flood!
          for (let b = 0; b < 2 && this.zombies.length < maxHorde; b++) {
            const tid = pool[Math.floor(Math.random() * pool.length)];
            this.spawnZombie(tid, 0.72, eng, (b === 0 ? 1 : (Math.random() < 0.65 ? 1 : -1)));
          }
          this.spawnTimer = t < 8 ? 1.15 : eng.bossSpawned ? 0.56 : 0.48;
        }
      } else if (eng.mode === 'training') {
        const t = eng.elapsed;
        const maxAlive = Math.min(15, 6 + Math.floor(t / 12));
        const rate = Math.max(0.48, 1.25 - t * 0.010);
        const hpScale = 1.0 + Math.floor(t / 22) * 0.12;
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.zombies.length < maxAlive) {
          const pool = ['walker', 'runner'];
          if (t >= 12) pool.push('scientist', 'leaper');
          if (t >= 26) pool.push('exploder', 'spitter');
          if (t >= 45) pool.push('bucket', 'riot');
          const tid = this._pickWeightedZombie(pool, t);
          this.spawnZombie(tid, hpScale, eng, null);
          this.spawnTimer = rate * (0.82 + Math.random() * 0.36);
        }
      }
    },

    _pickOffscreenX(eng, forcedSide, extraPad) {
      // Infinite Left-Right Arena: ALWAYS spawn relative to live camera bounds (zero world-edge clamps)!
      const preferRight = (eng.dayConfig && (eng.dayConfig.type === 'reach' || eng.dayConfig.type === 'purge_nests' || eng.dayConfig.type === 'bio_retrieval' || eng.dayConfig.type === 'convoy')) ? 0.68 : 0.50;
      const side = (forcedSide === 1 || forcedSide === -1) ? forcedSide : (Math.random() < preferRight ? 1 : -1);
      const pad = Math.max(125, extraPad || (135 + Math.random() * 145));
      return side > 0 ? (eng.cameraX + eng.viewWidth + pad) : (eng.cameraX - pad);
    },

    spawnZombieAt(xPos, typeId, hpScale, eng) {
      this.spawnZombie(typeId, hpScale, eng, 1, 0);
      const z = this.zombies[this.zombies.length - 1];
      if (z) {
        z.x = xPos;
        z.facing = xPos > eng.player.x ? -1 : 1;
        return z;
      }
    },

    spawnZombie(typeId, hpScale, eng, forcedSide, extraOffscreenPad) {
      const def = global.GameData.ZOMBIES[typeId] || global.GameData.ZOMBIES.walker;
      const sx = this._pickOffscreenX(eng, forcedSide, extraOffscreenPad);
      const sy = eng.groundY || eng.laneBottom;
      const maxHp = Math.round(def.hp * hpScale);
      const maxArmor = def.armor ? Math.round(def.armor * hpScale) : 0;
      const baseSpeed = def.speed * (0.92 + Math.random() * 0.16);
      this.zombies.push({
        uid: Math.random().toString(36).slice(2),
        type: def.id,
        uniform:def.id==='walker'?(shifts[eng.biomeKey]||shifts.streets)[this.workerIndex++%8]:0,
        immuneFlame: !!def.immuneFlame,
        spriteKey: def.sprite,
        tint: def.tint || null,
        blood: def.blood || '#dc2626',
        isBoss: false,
        isMiniBoss: false,
        isHuntTarget: false,
        hasShield: !!def.hasShield,
        hasPotHelmet: !!def.hasPotHelmet,
        potLost: false,
        enragesOnHit: !!def.enragesOnHit,
        enrageMult: def.enrageMult || 1.88,
        enraged: false,
        x: sx, y: sy,
        vx: 0,
        jumpZ: 0,
        jumpVz: 0,
        facing: sx > eng.player.x ? -1 : 1,
        hp: maxHp, maxHp: maxHp,
        armor: maxArmor, maxArmor: maxArmor,
        baseSpeed: baseSpeed,
        speed: baseSpeed,
        damage: def.damage,
        attackRange: def.attackRange,
        attackCd: def.attackCd,
        attackTimer: 0.4, attackAnim: 0, attackDur: 0.36,
        width: def.width, height: def.height,
        gaitSpeed: 0.88 + Math.random() * 0.24,
        phaseOffset: Math.random() * 14,
        reward: def.reward,
        ranged: !!def.ranged,
        leaps: !!def.leaps, leapCd: 2.2,
        explodes: !!def.explodes, explodeRadius: def.explodeRadius || 0,
        animTime: Math.random() * 12,
        hitFlash: 0, flinchTimer: 0, stagger: 0,
        burnTimer: 0, burnDps: 0, burnTick: 0,
        freezeTimer: 0
      });
    },

    // 3 Exclusive Bespoke Elite Mini-Bosses (Unique Comic Models + Telegraphed Boss-Lite Abilities — NEVER scaled-up fodder!)
    spawnMiniBoss(hpScale, eng, isHuntTarget, indexNum, chosen, entry) {
      const variants = [
        {
          type: 'executioner', sprite: 'boss_butcher', eliteSkill: 'chainsaw_rush',
          ru: 'ПАЛАЧ С БЕНЗОПИЛОЙ', en: 'CHAINSAW EXECUTIONER',
          hp: 540, armor: 80, spd: 132, dmg: 27, w: 178, h: 282, blood: '#b91c1c'
        },
        {
          type: 'plague_doc', sprite: 'z_toxic', eliteSkill: 'plague_alchemist',
          ru: 'ЧУМНОЙ ХИРУРГ', en: 'PLAGUE SURGEON',
          hp: 500, armor: 60, spd: 118, dmg: 24, w: 172, h: 274, blood: '#84cc16', immuneFlame: true
        },
        {
          type: 'commando_z', sprite: 'boss_warden', eliteSkill: 'laser_mortar',
          ru: 'ШТУРМОВИК Z-СПЕЦНАЗА', en: 'Z-SPEC-OPS COMMANDO',
          hp: 520, armor: 210, spd: 114, dmg: 26, w: 176, h: 278, blood: '#dc2626'
        }
      ];
      const dayNum = eng.dayConfig ? eng.dayConfig.day : 4;
      let v = chosen && variants.find(it=>it.type===chosen);
      if (!v && eng.dayConfig && eng.dayConfig.featuredElite && (indexNum === undefined || indexNum <= 1)) {
        v = variants.find((it) => it.type === eng.dayConfig.featuredElite) || null;
      }
      if (!v) {
        v = variants[(dayNum + (indexNum || 0)) % variants.length];
      }
      const earlyMult = dayNum <= 2 ? 0.64 : (dayNum === 3 ? 0.80 : 1.0);
      const side = entry || (eng.cameraX + eng.viewWidth < eng.worldWidth - 80 ? 1 : -1);
      const sx = this._pickOffscreenX(eng, side, 185);
      const sy = eng.groundY || eng.laneBottom;
      const maxHp = Math.round(v.hp * hpScale * earlyMult);
      const maxArmor = v.armor ? Math.round(v.armor * hpScale * earlyMult) : 0;

      this.zombies.push({
        uid: 'miniboss_' + Date.now() + '_' + Math.random(),
        type: v.type,
        eliteSkill: v.eliteSkill,
        eliteState: null,
        eliteTimer: 0,
        eliteCd: 2.6,
        immuneFlame: !!v.immuneFlame,
        spriteKey: v.sprite,
        miniTitle: { ru: v.ru, en: v.en },
        blood: v.blood || '#991b1b',
        isBoss: false,
        isMiniBoss: true,
        isHuntTarget: !!isHuntTarget,
        hasShield: false,
        x: sx, y: sy, vx: 0, jumpZ: 0, jumpVz: 0,
        facing: sx > eng.player.x ? -1 : 1,
        hp: maxHp, maxHp: maxHp,
        armor: maxArmor, maxArmor: maxArmor,
        baseSpeed: v.spd, speed: v.spd,
        damage: v.dmg,
        attackRange: 118, attackCd: 1.32,
        attackTimer: 0.45, attackAnim: 0, attackDur: 0.74, strikePending: false,
        width: v.w, height: global.DayZBattle?.eliteHeight(v.type,v.h) ?? v.h,
        gaitSpeed: 0.92, phaseOffset: 0,
        reward: Math.round(150 + dayNum * 10),
        animTime: 0, hitFlash: 0, flinchTimer: 0, stagger: 0,
        burnTimer: 0, burnDps: 0, burnTick: 0, freezeTimer: 0
      });

      global.EventBus.emit('enemy:boss_spawned', { bossId: v.type });
      return this.zombies[this.zombies.length-1];
    },

    fitBoss(z, eng) {
      const def = global.GameData.BOSSES[z.type];
      if (!def) return;
      // Use the entire attack envelope, not just the idle head height.
      const scale = Math.min(.82, Math.max(.54, (eng.groundY - eng.viewHeight*.245) / 518));
      z.height = Math.round(def.height * scale);
      z.width = Math.round(def.width * scale);
    },

    spawnBoss(bossId, hpScale, eng, entry) {
      const def = global.GameData.BOSSES[bossId] || global.GameData.BOSSES.butcher;
      const bossSide = entry || (eng.cameraX + eng.viewWidth < eng.worldWidth - 40 ? 1 : -1);
      const sx = this._pickOffscreenX(eng, bossSide, 210);
      const sy = eng.groundY || eng.laneBottom;
      const maxHp = Math.round(def.hp * hpScale);
      const maxArmor = def.armor ? Math.round(def.armor * hpScale) : 0;
      this.zombies.push({
        uid: 'boss_' + Date.now(),
        type: def.id, spriteKey: def.sprite, nameKey: def.nameKey,
        immuneFlame: !!def.immuneFlame,
        blood: '#991b1b', isBoss: true, hasShield: !!def.hasShield,
        ability: def.ability, state: 'chase', abilityCd: 4.5, stateTimer: 0,
        summonedHalf: false,
        x: sx, y: sy, vx: 0, jumpZ: 0, jumpVz: 0,
        facing: sx > eng.player.x ? -1 : 1,
        hp: maxHp, maxHp: maxHp,
        armor: maxArmor, maxArmor: maxArmor,
        speed: def.speed, damage: def.damage,
        attackRange: def.attackRange, attackCd: def.attackCd,
        attackTimer: 0.6, attackAnim: 0, attackDur: 0.80, strikePending: false,
        width: def.width, height: def.height,
        reward: def.reward, gems: def.gems || 5,
        animTime: 0, hitFlash: 0, flinchTimer: 0, stagger: 0,
        burnTimer: 0, burnDps: 0, burnTick: 0, freezeTimer: 0
      });
      const z=this.zombies[this.zombies.length-1];
      this.fitBoss(z,eng);
      global.Duel.init(z,eng);
      global.EventBus.emit('enemy:boss_spawned', { bossId: def.id });
    },

    _triggerHeavyCleaveStrike(z, eng, dmgMult) {
      const p = eng.player;
      const strikeX = z.x + z.facing * (z.width * 0.44);
      const isColossus = (z.type === 'colossus' || z.type === 'overlord');
      global.VfxSystem.spawnRing(strikeX + z.facing * 24, z.y - 8, isColossus ? 185 : (z.isBoss ? 105 : 74), isColossus ? '#ef4444' : '#fb923c');
      global.VfxSystem.spawnDust(strikeX + z.facing * 24, z.y + 4, 0, isColossus ? 24 : 14);
      eng.addShake(isColossus ? 14.5 : (z.isBoss ? 9.5 : 5.5), isColossus ? 0.28 : 0.20);
      global.EventBus.emit('enemy:attack', { type: 'tank' });

      // In Prologue, Behemoth Z-0's second colossal bridge smash collapses the bridge into Day 1!
      if (z.prologueUnkillable && Math.abs(p.x - z.x) <= z.attackRange + 85) {
        z._prologueSlams = (z._prologueSlams || 0) + 1;
        if (z._prologueSlams >= 2 && eng.triggerPrologueCataclysm) {
          eng.triggerPrologueCataclysm();
          return;
        }
      }

      if(z.duel && !z.prologueUnkillable){
        global.Crowd.sweep(eng,z,z.x-z.facing*28,z.x+z.facing*(z.attackRange+(isColossus?56:36)),
          z.facing,isColossus?151:107,{rank:0});
      }
      const ahead=(p.x-z.x)*z.facing;
      if (z.duel && !z.prologueUnkillable && global.Duel.dash(eng) &&
          Math.abs(ahead)<=z.attackRange+64) {
        global.Duel.vulnerable(eng,z,'cleave');
      } else if (ahead>=-28 && ahead <= z.attackRange + (isColossus ? 56 : 36)) {
        const before=p.hp;
        global.PlayerSystem.damagePlayer(Math.round(z.damage * (dmgMult || 1)), eng,z.x);
        if(z.duel && p.hp<before)global.Duel.shove(eng,z,z.facing,
          isColossus?198:z.type==='juggernaut'?174:149);
      } else if (!z.prologueUnkillable) {
        // Boss/Mini-Boss whiffed because player stepped back -> open Frontal Counter Window!
        z.exposedTimer = z.isBoss ? 1.35 : 1.50;
      }
    },

    // Resolve the original target once, at the contact frame. A dash past
    // the attacker during the wind-up must not redirect a hit.
    _resolveContact(z, eng) {
      const t = z._swingTarget, p = eng.player, props = global.PropsSystem;
      const vfx = global.VfxSystem;
      z.guardStrikePending = false;
      z._swingTarget = null;
      if (!t || t.dead || t.delivered || t.hp <= 0 || eng.ended) return;
      if(t===p&&p.vault&&p.jumpZ>31)return;
      // Resolve the same near edge used for the approach. A swing into a
      // passing bumper can miss, but never needs to reach the middle seat.
      const panel=t===props.convoyVan?207:t===props.generator?45:0;
      const dx=(t.x-z.x)*z._strikeDir;
      if (dx < -10-panel || dx > (z.ranged ? 96 : z.attackRange) + 14+panel || (t === p && p.dashTimer > 0)) {
        if (z._heavySwing && t === p) {
          z.exposedTimer = 1.55;
          vfx.spawnBurst(z.x + z.facing * 20, z.y - z.height * .65, '#38bdf8', 7, true);
        }
        return;
      }
      if (t === props.convoyVan) props.damageConvoyVan(z.damage,eng,z.x);
      else if (t === props.generator) props.damageGenerator(z.damage,eng,z.x);
      else if (t === p) {
        if(!z.isBoss && p._bladeGuard && global.WeaponSystem.catchBlade(eng,z.x,p.y-91)){
          z.exposedTimer=Math.max(z.exposedTimer||0,.78);
          z.stagger=Math.max(z.stagger||0,.41);
          z.vx=p.facing*311;
          return;
        }
        const pHp0 = p.hp;
        global.PlayerSystem.damagePlayer(z.damage, eng,z.x);
        // Plague Hound Bite inflicts 1.5s Bleed.
        if (p.hp < pHp0 && p.hp > 0 && !p.inMech) {
          if (z.type === 'hound_z') {
            p.bleedTimer = 1.5;
            p.bleedTick = 0.45;
          }
        }
      }
    },

    // The curve is defined by the obstacle (Alex) and the available
    // landing space. Once launched, no homing or reset to an absolute X.
    _leapRoom(p,dir,eng) {
      if (eng.mode!=='campaign') return 124;
      return Math.min(124,dir>0 ? eng.worldWidth-60-p.x : p.x-(eng.worldLeft||0)-60);
    },

    _takeOff(z,p,eng) {
      const dir=z.facing;
      const gap=(p.x-z.x)*dir, behind=this._leapRoom(p,dir,eng);
      if (gap<75 || gap>390 || behind<76) {
        z._skillCd=1.4;
        z.landedAt=eng.time;
        z.leapRecover=.16;
        return;
      }
      const distance=gap+behind;
      // Leave space for the hero's hair and bandana underneath the feet.
      const crossing=gap/distance;
      const peak=Math.max(166,169/(4*crossing*(1-crossing)));
      if (peak>230) {
        z._skillCd=1.4;
        z.landedAt=eng.time;
        z.leapRecover=.16;
        return;
      }
      z.backLeapAir=z.backLeapDur=.555+Math.max(0,distance-225)*.00072;
      z.leapVx=dir*distance/z.backLeapDur;
      z.leapPeak=peak;
      z.jumpVz=0;
      z.vx=0;
      z._inMeleeRange=false;
      z._moveBlend=0;
      z._leapDir=dir;
      global.VfxSystem.spawnDust(z.x,z.y+3,-dir*46,7);
      global.VfxSystem.spawnRing(z.x,z.y+2,38,'#a855f7');
      global.EventBus.emit('enemy:attack',{type:'leaper'});
    },

    _flyLeaper(z,dt,eng) {
      const step=Math.min(z.backLeapAir,dt);
      z.backLeapAir-=step;
      z.x+=z.leapVx*step;
      if (z.stagger>0) {
        const d=Math.min(step,z.stagger), k=Math.log(25);
        z.x+=z.vx*(1-Math.exp(-k*d))/k;
        z.vx*=Math.exp(-k*d);
        z.stagger-=d;
      }
      if(eng.mode==='campaign') z.x=Math.max((eng.worldLeft||0)+44,Math.min(eng.worldWidth-44,z.x));
      const u=1-z.backLeapAir/z.backLeapDur;
      z.jumpZ=4*z.leapPeak*u*(1-u);
      z._airBlend=1;
      z._isMoving=true;
      z.y=eng.groundY || eng.laneBottom;
      if (z.backLeapAir<=0) {
        z.jumpZ=z.jumpVz=z._airBlend=0;
        z._isMoving=false;
        z.landedAt=eng.time;
        z.leapRecover=.235;
        global.EventBus.emit('enemy:leap_land',z);
        z._skillCd=5.6;
        global.VfxSystem.spawnDust(z.x,z.y+4,z._leapDir*36,9);
      }
    },

    _updateZombies(dt, eng) {
      const p = eng.player;
      const combat = global.CombatSystem;

      for (let i = this.zombies.length - 1; i >= 0; i--) {
        if (i >= this.zombies.length) i = this.zombies.length - 1;
        if (i < 0) break;
        const z = this.zombies[i];
        if (!z || z._dead || z.hp <= 0) continue;
        z._isMoving = false;
        z._advance=0;
        if(z.entrance){global.BossEntry.motion(eng,z,dt);continue;}
        if (z.hitFlash > 0) z.hitFlash -= dt;
        if (z.acidTick>0) z.acidTick=Math.max(0,z.acidTick-dt);
        if (z.acidSlow>0) z.acidSlow=Math.max(0,z.acidSlow-dt);
        if (z._hpBarTimer > 0) z._hpBarTimer = Math.max(0, z._hpBarTimer - dt);
        if (z.flinchTimer > 0) z.flinchTimer = Math.max(0, z.flinchTimer - dt);
        if (z.exposedTimer > 0) z.exposedTimer = Math.max(0, z.exposedTimer - dt);
        if (z.attackTimer > 0) z.attackTimer -= dt;
        if (z.freezeTimer > 0) z.freezeTimer = Math.max(0, z.freezeTimer - dt);
        if(z.brittle && z.freezeTimer<=0)z.brittle=false;
        if (z.shockTimer > 0) z.shockTimer = Math.max(0, z.shockTimer - dt);
        if (Math.abs(z.recoilV || 0) > .5) {
          const decay = Math.exp(-13 * dt);
          z.x += z.recoilV * (1-decay) / 13;
          z.recoilV *= decay;
        }
        if (z.helmetBash && (z.armLost || z.trainLaunched || z.stagger > 0)) {
          z.helmetBash = null;
          z.guardStrikePending = false;
          z._swingTarget = null;
        }
        if (z.guardStrikePending && (z.stagger > 0 || z.trainLaunched)) {
          z.guardStrikePending = false;
          z._swingTarget = null;
          z.attackAnim = 0;
        }

        if (z.attackAnim > 0) {
          z.attackAnim = Math.max(0, z.attackAnim - dt);
          // Deliver the heavy cleaver/slam impact right as the overhead swing crashes down!
          if (z.strikePending && z.attackAnim <= (z.attackDur || 0.78) * 0.44) {
            z.strikePending = false;
            this._triggerHeavyCleaveStrike(z, eng, 1.0);
          } else if (z.guardStrikePending && z.attackAnim <= (z.attackDur || 0.46) * 0.42) {
            this._resolveContact(z,eng);
          }
        }

        if (z._castingMutagen && !(z.attackAnim > 0)) z._castingMutagen = false;

        if (z.burnTimer > 0) {
          z.burnTimer -= dt;
          z.burnTick -= dt;
          if (z.burnTick <= 0) {
            z.burnTick = 0.32;
            combat.damageZombie(z, Math.round(z.burnDps * 0.45), 0, z.facing, true, { id: 'flamer', isFlame: true, burnTick:true }, eng);
            if (z.hp <= 0) continue;
          }
        }

        if (z.climbAt!=null && eng.time-z.climbAt<.56)continue;

        if (eng.journey?.hurdle&&global.Hurdle.climb(eng,eng.journey.hurdle,z))continue;
        if (z.raidCase && global.Extraction.raider(eng,z,dt))continue;
        if (z.raidDrop && global.Intercept.jump(eng,z,dt))continue;
        if (z.wire && global.Wire.slide(eng,z,dt))continue;
        if (z.ride && global.Convoy.rider(eng,z,dt))continue;
        if (z.perch && global.Checkpoint.perch(eng,z,dt))continue;
        if (z.railJump && global.Rail.flight(eng,z,dt)) continue;
        if (z.trainLaunched) {
          if (z.type==='leaper') z.backLeapWindup=z.backLeapAir=z.leapRecover=0;
          if (z.type==='spitter') z.spit=null;
          if (z._trainLaunchDelay>0) {
            z._trainLaunchDelay=Math.max(0,z._trainLaunchDelay-dt);
            z._isMoving=false;
            continue;
          }
          z._trainSweepX=z.x;
          z.x += (z.launchVx || 920)*dt;
          z._trainFlightAge=(z._trainFlightAge||0)+dt;
          z.jumpZ=Math.max(0,(z.jumpZ||0)+(z.jumpVz||0)*dt-530*dt*dt);
          z.jumpVz=(z.jumpVz||0)-1060*dt;
          const arc=Math.min(1,z._trainFlightAge/(z._trainFlightTime||.77));
          z.launchRot=Math.sin(arc*Math.PI)**.8*(1.17+.12*Math.sin(z.phaseOffset||0));
          z.facing = 1;
          z.animTime += dt * 4.2;
          z._isMoving = true;
          z._airBlend = 1.0;
          if (Math.random() < 0.55) {
            global.VfxSystem.particles.push({
              x: z.x - 22, y: z.y - (z.jumpZ || 0) - z.height * 0.52 + (Math.random() - 0.5) * 36,
              vx: -(z.launchVx || 920) * 0.25, vy: (Math.random() - 0.5) * 28,
              gravity: 0, size: 3.5 + Math.random() * 2.5,
              color: '#fef08a', life: 0.16, maxLife: 0.16
            });
          }

          if (p && !z._trainHitPlayer && !z._trainDodged && Math.abs(z.x - p.x) <= 66 && (z.jumpZ || 0) < 175) {
            if (p.dashTimer>0 || eng.time<(p.railEvadeUntil||0)) {
              z._trainDodged = true;
              z._trainRicochet = true;
              z._trainTargetX=p.x;
              z.launchVx=Math.max(900,z.launchVx||0);
              if (!eng._trainDodgeRewardedThisBrake) {
                eng._trainDodgeRewardedThisBrake=true;
                global.Rail.reward(eng,'dodge');
                global.VfxSystem.spawnRing(p.x,p.y-98,105,'#38bdf8');
                eng.onHudUpdate?.(true);
              }
            } else if (p.invuln>0) {
              // Damage protection is not a second dodge or a cash reward.
              global.Rail.collide(eng);
              z._trainDodged=true;
            } else {
              global.Rail.collide(eng);
              z._trainHitPlayer = true;
              const slamDmg = Math.max(18, Math.round((z.damage || 16) * 1.45));
              const before=p.hp;
              global.PlayerSystem.damagePlayer(slamDmg, eng,z.x);
              if(p.hp<before){
                p.x += 26;
                eng.addShake(9.5, 0.22);
                global.VfxSystem.spawnBurst(p.x, p.y - 102, '#ef4444', 12, true);
                global.VfxSystem.spawnRing(p.x, p.y - 96, 110, '#ef4444');
              }
              z.launchVx = (z.launchVx || 900) * 0.30;
              z.jumpVz = Math.max(120, z.jumpVz || 0);
            }
          }

          if (z.jumpZ <= 0) {
            z.jumpZ = 0;
            z.jumpVz = 0;
            z.trainLaunched = false;
            z._trainRicochet = false;
            z._trainLandedAt = eng.time;
            z.launchRot = 0;
            z._airBlend = 0;
            z.vx = (z.launchVx || 400) * 0.28;
            z.stagger = 0.45;
            global.VfxSystem.spawnDust(z.x, z.y + 4, z.vx * 0.4, 9);
          }
          continue;
        }

        if (z.backLeapAir>0) {
          this._flyLeaper(z,dt,eng);
          continue;
        }
        if (z.state!=='overlord_jump' && (z.jumpZ > 0 || z.jumpVz > 0)) {
          z.jumpZ += z.jumpVz * dt;
          z.jumpVz -= 1050 * dt;
          if (z.jumpZ <= 0) {
            if(z._postDrop){
              z._postDrop=false;
              z.landedAt=eng.time;
              global.VfxSystem.spawnDust(z.x,z.y+1,z.vx*.6,5);
              global.EventBus.emit('post:land',z);
            }
            z.jumpZ = 0;
            z.jumpVz = 0;
          }
        }

        const gen = (global.PropsSystem && global.PropsSystem.generator) ? global.PropsSystem.generator : null;
        const van = (global.PropsSystem && global.PropsSystem.convoyVan && !global.PropsSystem.convoyVan.delivered) ? global.PropsSystem.convoyVan : null;
        const lure=eng.route?.posts?.current?.lure;
        const alarmLure = z.isBoss || z.isMiniBoss ? null :
          (lure && lure.until>eng.time && Math.abs(lure.x-z.x)<533) ? lure :
            global.PropsSystem?.getActiveAlarmLure?.(z.x);
        let targetObj = p;
        let targetingGen = false;
        let targetingVan = false;
        let targetingLure = false;
        if (alarmLure) {
          targetObj = alarmLure;
          targetingLure = true;
        } else if (van && !z.isBoss && !z.isMiniBoss && Math.abs(van.x - z.x) < Math.abs(p.x - z.x) + 140) {
          targetObj = van;
          targetingVan = true;
        } else if (gen && !z.isBoss && !z.isMiniBoss && Math.abs(gen.x - z.x) < Math.abs(p.x - z.x) + 130) {
          targetObj = gen;
          targetingGen = true;
        }

        const dx = targetObj.x - z.x;
        const dy = targetObj.y - z.y;
        const panel=targetingVan?207:targetingGen?45:0;
        const absDx=Math.max(0,Math.abs(dx)-panel);
        if(z.explodes){
          // Show the real margin before contact, including the near face
          // of the van or generator. A retreat can cool the core again.
          const left=absDx-(z.attackRange-4);
          z._heat=left<95?2:left<225?1:0;
          z._blastMargin=left;
        }
        const dir = dx >= 0 ? 1 : -1;
        const langU = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
        if (z._bioBuffTimer > 0) z._bioBuffTimer = Math.max(0, z._bioBuffTimer - dt);
        if (z._mutagenBuffTimer > 0) z._mutagenBuffTimer = Math.max(0, z._mutagenBuffTimer - dt);
        if (z._generalBuffTimer > 0) z._generalBuffTimer = Math.max(0, z._generalBuffTimer - dt);
        if (z.sonicBoost > 0) z.sonicBoost = Math.max(0, z.sonicBoost - dt);
        if (z.sprintDuckTimer > 0) z.sprintDuckTimer = Math.max(0, z.sprintDuckTimer - dt);
        if (z.voltShieldTimer > 0) z.voltShieldTimer = Math.max(0, z.voltShieldTimer - dt);
        if (z.reactorShieldTimer > 0) z.reactorShieldTimer = Math.max(0, z.reactorShieldTimer - dt);
        if (z.backWeakTimer > 0) z.backWeakTimer = Math.max(0, z.backWeakTimer - dt);

        // Give the resurrected zombie time to push up on its elbows.
        if (z.riseTimer > 0) {
          z.riseTimer = Math.max(0, z.riseTimer - dt);
          z.facing = dir;
          z._isMoving = false;
          continue;
        }

        // Breached Firefighter Air-Tank hisses orange fire jet for 1.5s then EXPLODES!
        if (z.type === 'firefighter' && z.tankBreached > 0) {
          z.tankBreached -= dt;
          if (Math.random() < 0.65 && global.VfxSystem) {
            global.VfxSystem.particles.push({
              x: z.x - z.facing * 24, y: z.y - z.height * 0.62,
              vx: -z.facing * (120 + Math.random() * 100), vy: -60 - Math.random() * 75,
              gravity: -30, size: 4.5 + Math.random() * 3.5,
              color: Math.random() < 0.5 ? '#f97316' : '#fef08a',
              life: 0.22, maxLife: 0.22
            });
          }
          if (z.tankBreached <= 0 && !z._tankDetonated) {
            z._tankDetonated = true;
            combat.triggerExplosion(z.x, z.y - 62, 165, 160, false, '#f97316', { isExplosive: true }, eng);
            combat.killZombie(z, -z.facing, eng, true, { isExplosive: true });
            continue;
          }
        }

        if (z.type === 'screamer') {
          // Sonic Screamer Speed-Aura: accelerates OTHER nearby non-boss zombies (+45% move speed) within 360px!
          const auraR = 360;
          for (let si = 0; si < this.zombies.length; si++) {
            const oz = this.zombies[si];
            if (oz && oz !== z && !oz.isBoss && oz.hp > 0 && Math.abs(oz.x - z.x) <= auraR) {
              oz.sonicBoost = Math.max(oz.sonicBoost || 0, 1.4);
            }
          }
          z._screechCd = (z._screechCd === undefined ? 1.1 : z._screechCd - dt);
          if (z._screechCd <= 0) {
            z._screechCd = 1.85;
            screech(z,false);
          }
          // Screamer 1.5s Sonic Hypnosis Pull: when her sonic aura reaches the hero, slowly pulls hero in & silences attacks!
          z._pullCd = (z._pullCd === undefined ? 1.4 : Math.max(0, z._pullCd - dt));
          if (p && !p.inMech && eng.time>=(p.sonicGraceUntil||0) && z._pullCd <= 0 && !(p.screamerPullTimer > 0) && !(p.dashTimer > 0) && Math.abs(p.x - z.x) <= this.screamerPullRange && Math.abs(p.x - z.x) > 62) {
            p.screamerPullTimer = 1.5;
            p.screamerPullSource = z;
            z._pullCd = 7.5;
            screech(z,true);
            global.VfxSystem.spawnRing(p.x, p.y - 98, 54, '#22d3ee');
            global.VfxSystem.attackText(p.x, p.y - 235, 'sonic', langU);
            global.EventBus.emit('enemy:attack', { type: 'screamer' });
          }
          z._voice=p?.screamerPullSource===z?p.screamerPullTimer:0;
        }
        // Walker Pack Surge: 3+ Walkers clustered together get +15% pack surge speed!
        if (z.type === 'walker') {
          z._packCheckCd = (z._packCheckCd || 0) - dt;
          if (z._packCheckCd <= 0) {
            z._packCheckCd = 0.35;
            let peers = 0;
            for (let wi = 0; wi < this.zombies.length; wi++) {
              const oz = this.zombies[wi];
              if (oz && oz !== z && oz.type === 'walker' && !oz._dead && Math.abs(oz.x - z.x) <= 175) {
                peers++;
                if (peers >= 2) break;
              }
            }
            z._packBoost = (peers >= 2);
          }
        }
        const slowFactor = (z.freezeTimer > 0 || z.shockTimer > 0 ? 0.32 : 1.0)
          * (z.approach || 1)
          * (z.formation || 1)
          * (z.nightSpeed || 1)
          * (z.legCrippled ? 0.56 : 1.0)
          * (z.acidSlow>0 ? .52 : 1)
          * ((z.sonicBoost > 0 && z.type !== 'screamer') ? 1.45 : 1.0)
          * (z._generalBuffTimer > 0 ? 1.35 : 1.0)
          * (z._packBoost ? 1.15 : 1.0)
          * (z.sprintDuckTimer > 0 ? 1.45 : 1.0);

        if (z.helmetBash) {
          const attack = z.helmetBash, swing = global.HelmetBash;
          z.facing = z._strikeDir;
          z.y = eng.groundY || eng.laneBottom;
          attack.elapsed += dt * Math.min(1, slowFactor);
          if (!attack.landed && attack.elapsed >= swing.hit) {
            attack.landed = true;
            if (z.guardStrikePending) this._resolveContact(z,eng);
          }
          if (attack.elapsed < swing.end) continue;
          z.helmetBash = null;
          z.attackTimer = .23;
        }

        if (z.stagger > 0) {
          z.stagger = Math.max(0, z.stagger - dt);
          if (z.stagger <= 0) z._feralDash = false;
          if (!z.isMiniBoss && !z.isBoss) {
            z.x += z.vx * dt;
            z.vx *= Math.pow(0.04, dt);
            z._isMoving = !!z._feralDash;
            const wm = z._isMoving ? 1 : 0;
            z._moveBlend = (z._moveBlend === undefined ? wm : z._moveBlend + (wm - z._moveBlend) * Math.min(1, dt * 11.5));
            continue;
          }
        }

        if (z.isBoss) {
          const from=z.x;
          global.Duel.step(eng,z,dt,dir,absDx,slowFactor);
          global.HeavySteps.advance(z,eng,from);
        } else if (z.isMiniBoss) {
          const from=z.x;
          this._updateEliteAI(z, dt, dir, absDx, slowFactor, eng);
          global.HeavySteps.advance(z,eng,from);
        } else {
          if (z.guardStrikePending) {
            z._moveBlend = (z._moveBlend || 0) * Math.exp(-16*dt);
            z.facing = z._strikeDir;
            continue;
          }
          const onScreenZ = z.x > eng.cameraX - 20 && z.x < eng.cameraX + eng.viewWidth + 20;
          const vfxZ = global.VfxSystem;

          if (z.explodes && absDx <= z.attackRange - 4) {
            if (targetingVan)global.PropsSystem.damageConvoyVan(z.damage,eng,z.x);
            if (targetingGen)global.PropsSystem.damageGenerator(z.damage,eng,z.x);
            if(eng.ended || eng._finish)return;
            combat.killZombie(z, -dir, eng, false, { isExplosive: true });
            continue;
          }

          // --- 1. RIOT SHIELD ZOMBIE: Shield Bash Charge (every 6s; dodge with [SHIFT] to expose back!) ---
          if (z.type === 'riot' && z.hasShield && z.armor > 0) {
            if (z.shieldBashWindup > 0) {
              z.shieldBashWindup -= dt;
              z._isMoving = false;
              if (z.shieldBashWindup <= 0) {
                z.shieldBashRush = 0.42;
                z._bashDir = z.facing;
                z._bashHit = false;
                global.EventBus.emit('enemy:attack', { type: 'riot' });
              }
              continue;
            }
            if (z.shieldBashRush > 0) {
              z.shieldBashRush -= dt;
              z.x += (z._bashDir || dir) * z.speed * 3.15 * slowFactor * dt;
              z.animTime += dt * 2.6;
              z._isMoving = true;
              if (!z._bashHit && p && Math.abs(p.x - z.x) <= z.attackRange + 8) {
                z._bashAt=eng.time;
                if (p.dashTimer > 0 || p.invuln > 0) {
                  z._bashHit = true;
                  z.exposedTimer = 1.65;
                  vfxZ.attackText(z.x, z.y - z.height - 20, 'exposed', langU);
                } else {
                  z._bashHit = true;
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.15), eng,z.x);
                  if (!p.inMech&&!p.hitch) p.x += (z._bashDir || dir) * 44;
                  eng.addShake(6.5, 0.16);
                  vfxZ.spawnBurst(p.x, p.y - 95, '#38bdf8', 10, true);
                }
              }
              if (z.shieldBashRush <= 0) {
                if (!z._bashHit) z.exposedTimer = Math.max(z.exposedTimer || 0, 1.5);
                z._skillCd = 6.2;
              }
              continue;
            }
            z._skillCd = (z._skillCd === undefined ? 2.4 : z._skillCd - dt);
            if (onScreenZ && targetObj === p && z._skillCd <= 0 && absDx > 115 && absDx < 310) {
              z.facing = dir;
              z.shieldBashWindup = 0.48;
              vfxZ.attackText(z.x, z.y - z.height - 16, 'bash', langU);
              continue;
            }
          }

          // --- 2. PITCHFORK RAIDER: Telegraphed Piercing Pitchfork Lunge! ---
          if (z.type === 'raider') {
            if (z.lungeWindup > 0) {
              z.lungeWindup -= dt;
              z._isMoving = false;
              if (z.lungeWindup <= 0) {
                z.lungeRush = 0.28;
                z._lungeAt=eng.time;
                z._lungeDir = z.facing;
                z._lungeHit = false;
                z.attackDur = 0.34;
                z.attackAnim = 0.34;
                global.EventBus.emit('enemy:attack', { type: 'leaper' });
              }
              continue;
            }
            if (z.lungeRush > 0) {
              z.lungeRush -= dt;
              z.x += (z._lungeDir || dir) * 540 * slowFactor * dt;
              z._isMoving = true;
              if (!z._lungeHit && p && Math.abs(p.x - z.x) <= z.attackRange + 14) {
                z._lungeHit = true;
                if (p.dashTimer > 0 || p.invuln > 0) {
                  z.exposedTimer = 1.60;
                } else {
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.25), eng,z.x);
                  vfxZ.spawnBurst(p.x, p.y - 98, '#f87171', 10, true);
                }
              }
              if (z.lungeRush <= 0) {
                if (!z._lungeHit) z.exposedTimer = Math.max(z.exposedTimer || 0, 1.45);
                z._skillCd = 5.2;
              }
              continue;
            }
            z._skillCd = (z._skillCd === undefined ? 2.2 : z._skillCd - dt);
            if (onScreenZ && targetObj === p && z._skillCd <= 0 && absDx > 115 && absDx < 285) {
              z.facing = dir;
              z.lungeWindup = 0.55;
              vfxZ.attackText(z.x, z.y - z.height - 14, 'lunge', langU);
              continue;
            }
          }

          if (z.type==='leaper') {
            if (z.leapRecover>0) {
              // Plant before pivoting. Keep the recovered foot in place
              // until the weight has settled and the next step can start.
              const pivot=z.leapRecover>.13;
              z.leapRecover=Math.max(0,z.leapRecover-dt);
              if (pivot && z.leapRecover<=.13) z.facing=dir;
              z._moveBlend=0;
              continue;
            }
            if (z.backLeapWindup>0) {
              z._moveBlend=(z._moveBlend || 0)*Math.exp(-13*dt);
              const remaining=z.backLeapWindup;
              z.backLeapWindup=Math.max(0,remaining-dt);
              if (!z.backLeapWindup) {
                this._takeOff(z,p,eng);
                if (z.backLeapAir>0 && dt>remaining) this._flyLeaper(z,dt-remaining,eng);
              }
              continue;
            }
            z._skillCd=(z._skillCd ?? 2)-dt;
            if (onScreenZ && targetObj===p && z._skillCd<=0 && absDx>110 && absDx<320 &&
                this._leapRoom(p,dir,eng)>=76 && !(z.attackAnim>0)) {
              z.facing=dir;
              z.backLeapWindup=.48;
              vfxZ.attackText(z.x,z.y-160, 'flank', langU);
              continue;
            }
          }

          // --- 4. LAB SCIENTIST: Smashes Mutagen Flask -> +25% Armor & -25% Damage Taken to 2 Nearby Allies! ---
          if (z.type === 'scientist') {
            z._skillCd = (z._skillCd === undefined ? 2.8 : z._skillCd - dt);
            if (onScreenZ && z._skillCd <= 0) {
              let buffed = 0;
              for (let si = 0; si < this.zombies.length && buffed < 2; si++) {
                const oz = this.zombies[si];
                if (oz && oz !== z && !oz.isBoss && oz.hp > 0 && Math.abs(oz.x - z.x) <= 260 && !(oz._mutagenBuffTimer > 1.0)) {
                  oz._mutagenBuffTimer = 4.0;
                  const addA = Math.max(25, Math.round(oz.maxHp * 0.25));
                  oz.maxArmor = Math.max(oz.maxArmor || 0, (oz.armor || 0) + addA);
                  oz.armor = Math.min(oz.maxArmor, (oz.armor || 0) + addA);
                  vfxZ.spawnBurst(oz.x, oz.y - oz.height * 0.55, '#34d399', 8, true);
                  buffed++;
                }
              }
              if (buffed > 0) {
                z._skillCd = 6.5;
                // A pulse can buff allies during a jab. Keep its scheduled
                // impact and let the striking hand finish that swing first.
                if (!(z.attackAnim > 0)) {
                  z._castingMutagen = true;
                  z.attackDur = 0.36;
                  z.attackAnim = 0.36;
                }
                vfxZ.spawnRing(z.x, z.y - 40, 210, '#34d399');
                vfxZ.attackText(z.x, z.y - z.height - 16, 'mutagen', langU);
              } else {
                z._skillCd = 1.6;
              }
            }
          }

          // --- 5. PLAGUE HOUND: Agile Low Pounce Hop over obstacles! ---
          if (z.type === 'hound_z') {
            z._skillCd = (z._skillCd === undefined ? 2.2 : z._skillCd - dt);
            if (onScreenZ && z._skillCd <= 0 && z.jumpZ <= 0 && absDx > 115 && absDx < 250) {
              z._skillCd = 4.2;
              z.facing = dir;
              z.jumpVz = 290;
              z.vx = dir * 410;
              z.stagger = 0.28;
              z._feralDash = true;
              global.EventBus.emit('enemy:attack', { type: 'leaper' });
              continue;
            }
          }

          // --- 6. RUNNER: Duck-Sprint Burst with Dust Trail! ---
          if (z.type === 'runner') {
            z._skillCd = (z._skillCd === undefined ? 2.4 : z._skillCd - dt);
            if (onScreenZ && z._skillCd <= 0 && absDx > 115 && absDx < 370) {
              z._skillCd = 4.2;
              z.sprintDuckTimer = 0.50;
              vfxZ.spawnDust(z.x, z.y + 4, -dir * 160, 8);
            }
          }

          // --- 7. MUTANT TANK: Concrete Chunk Toss (ranged) + Two-Fisted Ground Slam (close)! ---
          if (z.type === 'tank') {
            if(eng.journey&&global.Rubble.act(eng,z,dt,onScreenZ&&targetObj===p,absDx))continue;
            if (z.rockWindup > 0) {
              z.rockWindup -= dt;
              z._isMoving = false;
              z.attackDur = 0.56;
              z.attackAnim = Math.max(0.28, z.rockWindup);
              if (z.rockWindup <= 0 && p) {
                z._rockAt=eng.time;
                const castFrom = global.DayZBattle?.release(z,'throw');
                const sx = castFrom?.x ?? z.x + z.facing * 42;
                const sy = castFrom?.y ?? z.y - z.height * 0.62;
                const tFl = 0.74;
                const vxR = (p.x - sx) / tFl;
                const vyR = ((p.y - 60 - sy) - 0.5 * 520 * tFl * tFl) / tFl;
                combat.enemyProjectiles.push({
                  x: sx, y: sy, groundY: p.y + 4,
                  vx: vxR, vy: vyR, gravity: 520,
                  isConcreteRock: true, rot: 0,
                  damage: Math.round(z.damage * 0.92), radius: 18, life: 1.8
                });
                z._skillCd = 6.5;
                vfxZ.spawnDust(z.x + z.facing * 26, z.y + 4, 0, 12);
                global.EventBus.emit('enemy:attack', { type: 'tank' });
              }
              continue;
            }
            if (z.slamWindup > 0) {
              z.slamWindup -= dt;
              z._isMoving = false;
              z.attackDur = 0.54;
              z.attackAnim = Math.max(0.26, z.slamWindup);
              if (z.slamWindup <= 0) {
                z._slamAt=eng.time;
                vfxZ.spawnRing(z.x + z.facing * 52, z.y - 6, 155, '#ef4444');
                vfxZ.spawnDust(z.x + z.facing * 52, z.y + 4, 0, 18);
                eng.addShake(9.5, 0.22);
                global.EventBus.emit('enemy:attack', { type: 'tank' });
                if (p && !(p.dashTimer > 0) && Math.abs(p.x - (z.x + z.facing * 45)) <= 150) {
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.1), eng,z.x);
                  if (!p.inMech&&!p.hitch) p.x += z.facing * 52;
                } else {
                  z.exposedTimer = 1.45;
                }
                z._skillCd = 5.8;
              }
              continue;
            }
            z._skillCd = (z._skillCd === undefined ? 2.8 : z._skillCd - dt);
            if (onScreenZ && targetObj === p && z._skillCd <= 0) {
              z.facing = dir;
              if (absDx >= 220 && absDx <= 560) {
                z.rockWindup = 0.52;
                vfxZ.attackText(z.x, z.y - z.height - 16, 'boulder', langU);
                continue;
              } else if (absDx <= 155) {
                z.slamWindup = 0.48;
                vfxZ.attackText(z.x, z.y - z.height - 16, 'slam', langU);
                continue;
              }
            }
          }

          z.facing = dir;

          // Relocate far-off stragglers on the infinite arena so kiting miles in one direction keeps the horde right on your heels!
          if (p && !z.isHuntTarget && !targetingVan && !targetingGen &&
              !targetingLure && absDx > 1850 && !onScreenZ &&
              (z.x < eng.cameraX - 240 || z.x > eng.cameraX + eng.viewWidth + 240)) {
            // Compress only the invisible stretch of road, never swap sides.
            const side = Math.sign(z.x-p.x);
            const next = this._pickOffscreenX(eng, side, 210);
            if (Math.abs(next-p.x) < absDx-320) {
              z.x = next;
              z._inMeleeRange = false;
              continue;
            }
          }
          const stopDist = targetingLure ? 48 : (z.ranged ? 92 : z.attackRange - 4);
          if (z._inMeleeRange) {
            if (absDx > stopDist + 18) z._inMeleeRange = false;
          } else if (absDx <= stopDist) {
            z._inMeleeRange = true;
          }

          if (z.type==='spitter') {
            if (global.Spitter.attack(z,eng,dt,dir,absDx,onScreenZ,targetObj,slowFactor)) continue;
            if (z._inMeleeRange) global.Walker2D?.braceSpitter(z,eng.time);
            else z.brace=null;
          }
          if (!z._inMeleeRange) {
            // Track the intended stride so a crowd can shorten it at contact.
            const travel = z.speed * slowFactor * dt;
            z.x += dir * travel;
            z.walkDistance = (z.walkDistance || 0) + travel;
            z._advance=travel;
            z._clock=dt * slowFactor * Math.max(0.65, z.speed / 112);
            z.animTime += z._clock;
            z._isMoving = true;
          } else {
            z.animTime += dt * slowFactor * 0.85;
            const isHeavyGuard = !!(z.hasShield || z.hasPotHelmet || z.armor > 0 || z.type === 'tank' || z.type === 'firefighter');
            if (z.attackTimer <= 0 && z.attackAnim <= 0) {
              if (z.type==='firefighter' && !z.armLost && !z.isBoss && !z.isMiniBoss &&
                  global.HelmetBash && global.ZDPuppet?._isArtRemasterOn?.()) {
                z._heavySwing=targetObj===p;
                z.guardStrikePending=!targetingLure;
                z._swingTarget=targetingLure?null:targetObj;
                z._strikeDir=z.facing=dir;
                const last=z._paintedPose;
                z.helmetBash={elapsed:0,landed:false,start:last?.tip && last.elapsed==null ? last:null};
                global.EventBus.emit('enemy:attack',{type:z.type});
                continue;
              }
              z.attackTimer = z.attackCd / slowFactor;
                z._heavySwing = isHeavyGuard && targetObj === p;
                z.attackDur = z._heavySwing ? .48 : .36;
                z.attackAnim = z.attackDur;
                if (!targetingLure) {
                  z.guardStrikePending = true;
                  z._swingTarget = targetObj;
                  z._strikeDir = dir;
                  global.EventBus.emit('enemy:attack', { type:z.type });
                }
            }
          }
        }

        z.y = eng.groundY || eng.laneBottom;
        const wantMove = z._isMoving ? 1 : 0;
        const wantAir = (z.jumpZ || 0) > 6 ? 1 : 0;
        z._moveBlend = (z._moveBlend === undefined ? wantMove : z._moveBlend + (wantMove - z._moveBlend) * Math.min(1, dt * 11.5));
        z._airBlend = (z._airBlend === undefined ? wantAir : z._airBlend + (wantAir - z._airBlend) * Math.min(1, dt * 14.0));
      }

      // First free the boss silhouettes. Solve close pairs after every actor has moved.
      for (let i = 0; i < this.zombies.length; i++) {
        const a = this.zombies[i];
        if (!a || a._dead || a.hp <= 0 || (!a.isBoss && !a.isMiniBoss)) continue;
        for (let j = 0; j < this.zombies.length; j++) {
          const b = this.zombies[j];
          if (!b || b === a || b._dead || b.hp <= 0 || b.isBoss || b.isMiniBoss || b.backLeapAir>0) continue;
          // Never slide a worker out of a hatch or move a hand away
          // from a vehicle, a suspended cable or a stolen case.
          if(b.ride||b.railJump||b.raidCase||b.perch||(b.climbAt!=null&&eng.time-b.climbAt<.56))continue;
          const dx = b.x - a.x;
          const absD = Math.abs(dx);
          if (absD < 52) {
            const sign = dx >= 0 ? 1 : -1;
            b.x += sign * (52 - absD) * 6.0 * dt;
          }
        }
      }
    },

    _updateEliteAI(z, dt, dir, absDx, slowFactor, eng) {
      const p = eng.player;
      const combat = global.CombatSystem;
      const vfx = global.VfxSystem;
      if (z.breakUntil>eng.time) return;
      z.eliteCd = (z.eliteCd === undefined ? 2.6 : z.eliteCd - dt);
      const onScreen = z.x > eng.cameraX - 40 && z.x < eng.cameraX + eng.viewWidth + 40;
      if(z.ambush&&global.HuntDevices.step(eng,z,dt,slowFactor,onScreen))return;
      const hpSc = eng.dayConfig ? eng.dayConfig.hpScale * 0.78 : eng.survival ? eng.survival.hpScale * .78 : 1;

      // =========================================================================
      // Э2. CHAINSAW EXECUTIONER: Overheat Phase at 50% HP + Saw Stuck in Asphalt (x2 DMG!)
      // =========================================================================
      if (z.eliteSkill === 'chainsaw_rush') {
        if (!z.phase2Triggered && z.hp <= z.maxHp * 0.50) {
          z.phase2Triggered = true;
          z.sawOverheat = true;
          vfx.spawnRing(z.x, z.y - z.height * 0.50, 175, '#f97316');
          vfx.spawnBurst(z.x + z.facing * 50, z.y - z.height * 0.45, '#fde047', 16, true);
          eng.addShake(8.0, 0.22);
        }
        if (z.sawStuckTimer > 0) {
          z.sawStuckTimer = Math.max(0, z.sawStuckTimer - dt);
          z._isMoving = false;
          if (z.sawStuckTimer<1.62 && z.sawStuckTimer>.24 && Math.random()<.45) {
            vfx.particles.push({
              x:z.x+z.facing*global.HeavySteps.sawOffset(z),y:z.y-2,
              vx: -z.facing * (70 + Math.random() * 90), vy: -80 - Math.random() * 90,
              gravity: 340, size: 3.4, color: '#fde047', life: 0.22, maxLife: 0.22
            });
          }
          return;
        }
        if (z.eliteState === 'rev') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.62;
          if (z.eliteTimer <= 0) {
            z.eliteState = 'rush';
            z.rushAt=eng.time;
            z.eliteTimer = z.sawOverheat ? 0.64 : 0.58;
            z.rushDir = z.facing;
            z._rushHitDone = false;
            global.EventBus.emit('enemy:attack', { type: 'tank' });
          }
          return;
        }
        if (z.eliteState === 'rush') {
          z.eliteTimer -= dt;
          const rushMult = z.sawOverheat ? 3.35 : 2.95;
          z.x += (z.rushDir || dir) * z.speed * rushMult * slowFactor * dt;
          z.animTime += dt * 2.6;
          z._isMoving = true;
          z.attackDur = 0.72;
          z.attackAnim = 0.46;
          // Sparks spray + shoves regular zombies aside during frenzy rush!
          if (Math.random() < 0.65) {
            vfx.particles.push({
              x: z.x + (z.rushDir || 1) * 56, y: z.y - z.height * 0.44,
              vx: -(z.rushDir || 1) * (120 + Math.random() * 140), vy: -60 - Math.random() * 90,
              gravity: 260, size: 3.6, color: z.sawOverheat ? '#f97316' : '#fde047', life: 0.24, maxLife: 0.24
            });
          }
          for (let oi = 0; oi < this.zombies.length; oi++) {
            const oz = this.zombies[oi];
            if (oz && oz !== z && !oz.isBoss && !oz.isMiniBoss && Math.abs(oz.x - z.x) < 62) {
              oz.vx = (z.rushDir || 1) * 260;
              oz.stagger = Math.max(oz.stagger || 0, 0.30);
            }
          }
          if (!z._rushHitDone && Math.abs(p.x - z.x) <= z.attackRange + 16) {
            if (!(p.dashTimer > 0) && !(p.invuln > 0)) {
              z._rushHitDone = true;
              global.PlayerSystem.damagePlayer(Math.round(z.damage * (z.sawOverheat ? 1.28 : 1.15)), eng,z.x);
              vfx.spawnBurst(p.x, p.y - 95, '#fb923c', 12, true);
              eng.addShake(6.5, 0.18);
            }
          }
          if (z.eliteTimer <= 0) {
            if (!z._rushHitDone) {
              // Missed player (dodged via [SHIFT]!) -> Saw jams into asphalt for 1.8s (x2 damage window!)
              z.sawStuckTimer = 1.8;
              z.exposedTimer = 1.8;
              vfx.spawnDust(z.x+(z.rushDir||1)*global.HeavySteps.sawOffset(z),z.y+2,0,14);
            }
            z.eliteState = null;
            z.eliteCd = z.sawOverheat ? 4.0 : 4.6;
            z.eliteRecovery = 'rush';
            z.attackAnim = 0.22;
          }
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 120 && absDx < 480) {
          z.facing = dir;
          z.eliteState = 'rev';
          z.revAt=eng.time;
          z.eliteTimer = z.sawOverheat ? 0.48 : 0.58;
          return;
        }
      }

      // =========================================================================
      // Э1. PLAGUE SURGEON: Resurrect 2 Fallen Zombies + 50% HP Smoke-Hop Back + Horde Regen!
      // =========================================================================
      if (z.eliteSkill === 'plague_alchemist') {
        if (!z.phase2Triggered && z.hp <= z.maxHp * 0.50) {
          z.phase2Triggered = true;
          z.eliteState = 'smoke_hop';
          z.eliteTimer = 0.46;
          z._hopDir = -dir;
          z.jumpVz = 320;
          combat.toxicClouds.push({ x: z.x, y: z.y - 72, r: 125, life: 3.4, maxLife: 3.4, tickCd: 0.50 });
          vfx.spawnRing(z.x, z.y - 40, 210, '#84cc16');
          // Buff & heal nearby allies!
          for (let bi = 0; bi < this.zombies.length; bi++) {
            const oz = this.zombies[bi];
            if (oz && oz !== z && !oz.isBoss && oz.hp > 0 && Math.abs(oz.x - z.x) <= 320) {
              oz.hp = Math.min(oz.maxHp, oz.hp + Math.round(oz.maxHp * 0.35));
              oz._bioBuffTimer = 6.0;
              oz._mutagenBuffTimer = 5.0;
            }
          }
          return;
        }
        if (z.eliteState === 'smoke_hop') {
          z.eliteTimer -= dt;
          z.x += (z._hopDir || -dir) * 510 * dt;
          if (z.eliteTimer <= 0) {
            z.eliteState = null;
            z.eliteCd = 3.2;
          }
          return;
        }
        if (z.eliteState === 'raise') {
          z.eliteTimer -= dt;
          z._isMoving = false;
          if (z.eliteTimer <= 0) {
            z.eliteState = null;
            z.eliteCd = 5.4;
            for (let ri = 0; ri < 2; ri++) {
              const rx = z.x + z.facing * (72 + ri * 64);
              this.spawnZombieAt(rx, ri === 0 ? 'walker' : 'runner', hpSc, eng);
              const nz = this.zombies[this.zombies.length - 1];
              if (nz) {
                nz.riseTimer = 0.55;
                nz._bioBuffTimer = 5.0;
              }
              vfx.spawnRing(rx, z.y - 8, 68, '#84cc16');
              vfx.spawnBurst(rx, z.y - 30, '#a3e635', 10, true);
            }
          }
          return;
        }
        if (z.eliteState === 'brew') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.58;
          if (z.eliteTimer <= 0) {
            z.eliteState = null;
            z.eliteCd = 4.6;
            z.eliteRecovery = 'brew';
            z.attackAnim = 0.28;
            z.firedAt=eng.time;
            global.EventBus.emit('enemy:attack', { type: 'spitter' });
            for (let k = 0; k < 3; k++) {
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 83, y: z.y - 131, groundY: p.y,
                vx: z.facing * (230 + k * 95), vy: -145 - k * 28,
                damage: Math.round(z.damage * 0.85), radius: 10, life: 2.5
              });
            }
            let buffed = 0;
            for (let bi = 0; bi < this.zombies.length && buffed < 4; bi++) {
              const oz = this.zombies[bi];
              if (oz && oz !== z && !oz.isBoss && oz.hp > 0 && Math.abs(oz.x - z.x) <= 270) {
                oz.hp = Math.min(oz.maxHp, oz.hp + Math.round(oz.maxHp * 0.30));
                oz.maxArmor = Math.max(oz.maxArmor || 0, 40);
                oz.armor = Math.min(oz.maxArmor, (oz.armor || 0) + 40);
                oz._bioBuffTimer = 5.0;
                buffed++;
              }
            }
            vfx.spawnRing(z.x, z.y - 40, 220, '#84cc16');
          }
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx < 560) {
          z.facing = dir;
          z._docCycle = (z._docCycle || 0) + 1;
          if (z._docCycle % 2 === 0 && this.zombies.length < 18) {
            z.eliteState = 'raise';
            z.eliteTimer = 0.65;
          } else {
            z.eliteState = 'brew';
            z.brewAt=eng.time;
            z.eliteTimer = 0.54;
          }
          return;
        }
      }

      // =========================================================================
      // Э3. Z-SPEC-OPS COMMANDO: Tactical Backflip + Flashbang + 50% HP Red Smoke Beacon!
      // =========================================================================
      if (z.eliteSkill === 'laser_mortar') {
        if (!z.phase2Triggered && z.hp <= z.maxHp * 0.50) {
          z.phase2Triggered = true;
          vfx.spawnRing(z.x, z.y - 24, 180, '#ef4444');
          // Summon 2 fast reinforcements + instant 2-mortar volley!
          this.spawnZombie('runner', hpSc, eng, 1, 120);
          this.spawnZombie('hound_z', hpSc, eng, -1, 130);
          z.rackFired=eng.time;
          const pack=combat.mortarBore(z,true);
          for (let m = 0; m < 2; m++) {
            const tx=p.x+(m===0?-55:85)*dir;
            combat.launchMortar(pack.x,pack.y,tx,p.y,.72+m*.14,Math.round(z.damage*1.05),12);
          }
        }
        if (z.eliteState === 'backflip') {
          z.eliteTimer -= dt;
          z.x += (z._flipDir || -dir) * 450 * dt;
          z.backflipRot = (z.backflipRot || 0) - (z._flipDir || -dir) * 14.5 * dt;
          if (z.eliteTimer <= 0) {
            z.eliteState = null;
            z.backflipRot = 0;
            z._flipCd = 5.5;
            z.eliteCd = 2.6;
          }
          return;
        }
        if (z.eliteState === 'aim') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.56;
          if (z.eliteTimer <= 0) {
            const {x:startX,y:startY}=combat.mortarBore(z);
            z.firedAt=eng.time;
            z.cartridge=(z.cartridge||0)+1;
            const tx = z.mortarTargetX !== undefined ? z.mortarTargetX : p.x;
            combat.launchMortar(startX,startY,tx,p.y,.68,Math.round(z.damage*1.15),12,true);
            vfx.spawnBurst(startX, startY, '#fb923c', 10, true);
            global.EventBus.emit('combat:explosion', { x: startX, y: startY });
            z.eliteState = null;
            z.eliteCd = 4.8;
            z.eliteRecovery = 'aim';
            z.attackAnim = 0.25;
          }
          return;
        }
        z._flipCd = Math.max(0, (z._flipCd || 0) - dt);
        if (onScreen && z._flipCd <= 0 && z.attackAnim <= 0 && absDx < 155) {
          z.facing = dir;
          z.eliteState = 'backflip';
          z.eliteTimer = 0.44;
          z._flipDir = -dir;
          z.jumpVz = 330;
          z.backflipRot = 0;
          // Toss Flashbang grenade mid-backflip!
          combat.enemyProjectiles.push({
            x: z.x + dir * 24, y: z.y - 124, groundY: p.y,
            vx: dir * 240, vy: -190, gravity: 480,
            isFlashbang: true, damage: 0, radius: 10, life: 1.2
          });
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 155 && absDx < 620) {
          z.facing = dir;
          z.eliteState = 'aim';
          z.aimAt=eng.time;
          z.eliteTimer = combat.mortarAimTime;
          z.mortarTargetX = p.x;
          return;
        }
      }

      // Standard Elite advancement & heavy melee strike with anti-jitter hysteresis!
      if (z.attackAnim <= 0) z.facing = dir;
      if (z._inMeleeRange) {
        if (absDx > z.attackRange + 14) z._inMeleeRange = false;
      } else if (absDx <= z.attackRange - 10) {
        z._inMeleeRange = true;
      }
      if (!z._inMeleeRange) {
        const moveMult = z.attackAnim > 0 ? 0.48 : 1.0;
        z.x += dir * z.speed * moveMult * slowFactor * dt;
        z.animTime += dt * slowFactor * (z.attackAnim > 0 ? 0.80 : 1.10);
        z._isMoving = true;
      } else {
        z.animTime += dt * slowFactor * 0.65;
      }
      if (absDx <= z.attackRange + 8 && z.attackTimer <= 0 && z.attackAnim <= 0) {
        z.eliteRecovery = null;
        z.attackDur = 0.72;
        z.attackAnim = 0.72;
        z.attackTimer = z.attackCd / slowFactor;
        z.strikePending = true;
      }
    },

    getActiveBoss() {
      for (let i = 0; i < this.zombies.length; i++) {
        if (this.zombies[i].isBoss) return this.zombies[i];
      }
      return null;
    }
  };

  global.EnemySystem = EnemySystem;
})(window);
