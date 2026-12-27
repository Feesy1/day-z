(function (global) {
  'use strict';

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
    initialBurstDone: false,
    lastSpawnByType: {},
    miniBossSpawned: false,
    huntSpawnedCount: 0,
    huntNextTimer: 3.2,

    reset() {
      this.zombies = [];
      this.spawnTimer = 0.45;
      this.day1Spawned = 0;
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
      if (eng.shore) global.Shore.separate(eng);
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
      const patterns = rhythms[cfg.type] || assault;
      const beat = this.waveBeat;
      const cycle = Math.floor(beat / patterns[0].length);
      const unlocked = Math.min(patterns.length, cfg.day >= 10 ? 3 : cfg.day >= 4 ? 2 : 1);
      const rhythm = patterns[(cycle + cfg.day) % unlocked];
      const delay = rhythm[beat % rhythm.length];
      // On the return trip, put patrols between the carrier and the drop.
      const reverse = patterns === approach
        ? cfg.type === 'bio_retrieval' && global.PropsSystem?.carryingBioCase
        : patterns !== hold && cycle % 2;
      const side = Math.sign(delay) * (reverse ? -1 : 1);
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
      if (eng.shore) return global.Shore.update(dt, eng, this);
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
        // Scout, two groups separated by clear running space, then a sentry.
        const patrols = [[480,1140,'walker'],[850,1510,'walker'],[925,1650,'walker'],
          [1480,2130,'walker'],[1590,2270,'walker'],[1740,2430,'walker'],[2270,2910,'walker']];
        const next = patrols[this.day1Spawned];
        if (next && eng.player.x >= next[0]) {
          this.spawnZombieAt(next[1], next[2], .88, eng);
          this.day1Spawned++;
        }
        return;
      }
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
        if (cfg.type === 'boss' && !eng.bossSpawned && (eng.kills >= Math.floor(bossQuota * 0.45) || eng.elapsed >= 16.0)) {
          eng.bossSpawned = true;
          this.spawnBoss(cfg.bossId, cfg.hpScale, eng);
          this.spawnTimer = Math.max(this.spawnTimer, 2.4);
          global.EventBus.emit('mission:banner', { text: global.I18n.t('bossIncoming') });
          global.EventBus.emit('music:mode', { mode: 'boss' });
        }

        // 2. 'hunt_elites' Mode: Spawn Marked Elite Mini-Boss Targets across the run!
        if (cfg.type === 'hunt_elites' && this.huntSpawnedCount < cfg.target) {
          this.huntNextTimer -= dt;
          const activeTargets = this.zombies.filter((z) => z.isHuntTarget).length;
          if (this.huntNextTimer <= 0 && activeTargets < 2) {
            this.huntSpawnedCount += 1;
            this.huntNextTimer = 9.5;
            this.spawnMiniBoss(cfg.hpScale, eng, true, this.huntSpawnedCount);
          }
        }

        // 3. Regular Mission Mid-Run Mini-Boss Ambush (Blitz spawns 2 Mini-Bosses!)
        if (cfg.spawnMiniBoss && cfg.type !== 'boss' && cfg.type !== 'hunt_elites') {
          if (!this.miniBossSpawned) {
            const midTrigger = ((cfg.type === 'kills' || cfg.type === 'blitz') && eng.kills >= Math.floor(cfg.target * (cfg.type === 'blitz' ? 0.35 : 0.52)))
              || ((cfg.type === 'reach' || cfg.type === 'convoy') && eng.player.x >= eng.worldWidth * 0.45)
              || (cfg.type === 'bio_retrieval' && (eng.bioCasesCollected || 0) >= Math.ceil(cfg.target * 0.65))
              || ((cfg.type === 'survive' || cfg.type === 'defend' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') && eng.elapsed >= cfg.target * 0.50)
              || (cfg.type === 'purge_nests' && (eng.nestsDestroyed || 0) >= Math.ceil(cfg.target * 0.5));
            if (midTrigger) {
              this.miniBossSpawned = true;
              this.spawnMiniBoss(cfg.hpScale, eng, false, 1);
            }
          } else if (cfg.type === 'blitz' && !this._secondBlitzMini && eng.kills >= Math.floor(cfg.target * 0.72)) {
            this._secondBlitzMini = true;
            this.spawnMiniBoss(cfg.hpScale * 1.05, eng, false, 2);
          }
        }

        const isMobSpawn = !!(
          global.__IS_MOBILE_DEVICE__ ||
          (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
          (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
        );
        const effMaxAlive = isMobSpawn ? Math.min(cfg.maxAlive, 16) : cfg.maxAlive;

        const quota = cfg.type === 'kills' || cfg.type === 'blitz' ? cfg.target - eng.kills : Infinity;
        const surgeCap = Math.min(effMaxAlive + 5, quota);

        // 3b. Mid-Mission Tactical Surge + Spec-Ops Overdrive Weapon Crate!
        if (cfg.allowSurge && !this.surgeTriggered) {
          const surgeReady = ((cfg.type === 'kills' || cfg.type === 'blitz') && eng.kills >= Math.floor(cfg.target * 0.42))
            || ((cfg.type === 'reach' || cfg.type === 'convoy') && eng.player.x >= eng.worldWidth * 0.36)
            || (cfg.type === 'bio_retrieval' && (eng.bioCasesCollected || 0) >= 1)
            || ((cfg.type === 'survive' || cfg.type === 'defend' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') && eng.elapsed >= cfg.target * 0.38)
            || (cfg.type === 'purge_nests' && (eng.nestsDestroyed || 0) >= 1)
            || (cfg.type === 'hunt_elites' && eng.elapsed >= 13.0);
          if (surgeReady) {
            this.surgeTriggered = true;
            this.surgeActiveTimer = 8.5;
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

        let rem = 999;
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
          if (!eng.bossSpawned) rem = bossQuota - eng.kills - aliveFodder;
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
      } else {
        // ENDLESS WAVE SURVIVAL MODE (Mini-Boss on Waves 3, 6, 9... & Full Boss on Waves 5, 10, 15...!)
        const isMobEnd = !!(
          global.__IS_MOBILE_DEVICE__ ||
          (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
          (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
        );
        const w = eng.endlessWave;
        const maxAlive = Math.min(isMobEnd ? 16 : 22, 7 + Math.floor(w * 1.35));
        const rate = Math.max(0.44, 1.35 - w * 0.065);
        const hpScale = 0.95 + w * 0.16;

        if (w % 5 === 0 && !eng.bossSpawned) {
          eng.bossSpawned = true;
          const bl = ['butcher', 'matriarch', 'warden', 'overlord'];
          const bId = bl[Math.floor((w / 5 - 1)) % bl.length];
          this.spawnBoss(bId, hpScale * 0.85, eng);
          global.EventBus.emit('mission:banner', { text: global.I18n.t('bossIncoming') });
          global.EventBus.emit('music:mode', { mode: 'boss' });
        } else if (w >= 3 && w % 3 === 0 && !eng.bossSpawned) {
          eng.bossSpawned = true;
          this.spawnMiniBoss(hpScale * 0.9, eng, false, w);
        }

        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.zombies.length < maxAlive) {
          const pool = ['walker', 'runner'];
          if (w >= 2) pool.push('scientist', 'hound_z', 'leaper');
          if (w >= 3) pool.push('bucket', 'hazmat', 'exploder');
          if (w >= 4) pool.push('screamer', 'spitter', 'riot');
          if (w >= 6) pool.push('tank');
          const tid = this._pickWeightedZombie(pool, eng.elapsed);
          this.spawnZombie(tid, hpScale, eng);
          this.spawnTimer = rate * (0.80 + Math.random() * 0.40);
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
    spawnMiniBoss(hpScale, eng, isHuntTarget, indexNum) {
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
      let v = null;
      if (eng.dayConfig && eng.dayConfig.featuredElite && (indexNum === undefined || indexNum <= 1)) {
        v = variants.find((it) => it.type === eng.dayConfig.featuredElite) || null;
      }
      if (!v) {
        v = variants[(dayNum + (indexNum || 0)) % variants.length];
      }
      const earlyMult = dayNum <= 2 ? 0.64 : (dayNum === 3 ? 0.80 : 1.0);
      const side = (eng.cameraX + eng.viewWidth < eng.worldWidth - 80) ? 1 : -1;
      const sx = this._pickOffscreenX(eng, side, 185);
      const sy = eng.groundY || eng.laneBottom;
      const maxHp = Math.round(v.hp * hpScale * earlyMult);
      const maxArmor = v.armor ? Math.round(v.armor * hpScale * earlyMult) : 0;
      const lang = global.I18n.getLang();
      const bannerTitle = (isHuntTarget ? '🎯 ' : '⚠ ') + (lang === 'ru' ? v.ru : v.en);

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
        width: v.w, height: v.h,
        gaitSpeed: 0.92, phaseOffset: 0,
        reward: Math.round(150 + dayNum * 10),
        animTime: 0, hitFlash: 0, flinchTimer: 0, stagger: 0,
        burnTimer: 0, burnDps: 0, burnTick: 0, freezeTimer: 0
      });

      global.EventBus.emit('mission:banner', { text: bannerTitle + '!' });
      global.EventBus.emit('enemy:boss_spawned', { bossId: v.type });
    },

    fitBoss(z, eng) {
      const def = global.GameData.BOSSES[z.type];
      if (!def) return;
      // Use the entire attack envelope, not just the idle head height.
      const scale = Math.min(.82, Math.max(.54, (eng.groundY - eng.viewHeight*.245) / 518));
      z.height = Math.round(def.height * scale);
      z.width = Math.round(def.width * scale);
    },

    spawnBoss(bossId, hpScale, eng) {
      const def = global.GameData.BOSSES[bossId] || global.GameData.BOSSES.butcher;
      const bossSide = (eng.cameraX + eng.viewWidth < eng.worldWidth - 40) ? 1 : -1;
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
      this.fitBoss(this.zombies[this.zombies.length-1], eng);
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

      if (Math.abs(p.x - z.x) <= z.attackRange + (isColossus ? 56 : 36)) {
        global.PlayerSystem.damagePlayer(Math.round(z.damage * (dmgMult || 1)), eng);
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
      const dx = (t.x - z.x) * z._strikeDir;
      if (dx < -10 || dx > (z.ranged ? 96 : z.attackRange) + 14 || (t === p && p.dashTimer > 0)) {
        if (z._heavySwing && t === p) {
          z.exposedTimer = 1.55;
          vfx.spawnBurst(z.x + z.facing * 20, z.y - z.height * .65, '#38bdf8', 7, true);
        }
        return;
      }
      if (t === props.convoyVan) props.damageConvoyVan(z.damage, eng);
      else if (t === props.generator) props.damageGenerator(z.damage, eng);
      else if (t === p) {
        const pHp0 = p.hp;
        global.PlayerSystem.damagePlayer(z.damage, eng);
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
      return Math.min(124,dir>0 ? eng.worldWidth-60-p.x : p.x-60);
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
      if(eng.mode==='campaign') z.x=Math.max(44,Math.min(eng.worldWidth-44,z.x));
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
        if (z.hitFlash > 0) z.hitFlash -= dt;
        if (z.acidTick>0) z.acidTick=Math.max(0,z.acidTick-dt);
        if (z.acidSlow>0) z.acidSlow=Math.max(0,z.acidSlow-dt);
        if (z._hpBarTimer > 0) z._hpBarTimer = Math.max(0, z._hpBarTimer - dt);
        if (z.flinchTimer > 0) z.flinchTimer = Math.max(0, z.flinchTimer - dt);
        if (z.exposedTimer > 0) z.exposedTimer = Math.max(0, z.exposedTimer - dt);
        if (z.attackTimer > 0) z.attackTimer -= dt;
        if (z.freezeTimer > 0) z.freezeTimer = Math.max(0, z.freezeTimer - dt);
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

        if (z.burnTimer > 0) {
          z.burnTimer -= dt;
          z.burnTick -= dt;
          if (z.burnTick <= 0) {
            z.burnTick = 0.32;
            combat.damageZombie(z, Math.round(z.burnDps * 0.45), 0, z.facing, true, { id: 'flamer', isFlame: true }, eng);
            if (z.hp <= 0) continue;
          }
        }

        if (z.trainLaunched) {
          if (z.type==='leaper') z.backLeapWindup=z.backLeapAir=z.leapRecover=0;
          if (z.type==='spitter') z.spit=null;
          // Emergency Train Braking Inertia Flight: zombie rockets across the train roof toward the hero!
          z.x += (z.launchVx || 920) * dt;
          z.jumpZ = Math.max(0, (z.jumpZ || 0) + (z.jumpVz || 0) * dt);
          z.jumpVz = (z.jumpVz || 0) - 1060 * dt;
          z.launchRot = Math.min(1.55, (z.launchRot || 0.35) + dt * 2.2);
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
            // ONLY [SHIFT / ⚡] Dash i-frames dodge the flying inertia zombie!
            if (p.dashTimer > 0 || p.invuln > 0) {
              z._trainDodged = true;
              if (!eng._trainDodgeRewardedThisBrake) {
                eng._trainDodgeRewardedThisBrake = true;
                if (global.SaveManager) global.SaveManager.addCoins(40);
                eng.lootCash = (eng.lootCash || 0) + 40;
                eng.combo = (eng.combo || 0) + 2;
                eng.comboTimer = Math.max(eng.comboTimer || 0, 4.0);
                global.VfxSystem.spawnRing(p.x, p.y - 98, 128, '#38bdf8');
                const langD = global.I18n ? global.I18n.getLang() : 'ru';
                global.VfxSystem.addText(p.x, p.y - 235, langD === 'ru' ? '⚡ УКЛОНЕНИЕ! +$40' : '⚡ PERFECT DODGE! +$40', '#38bdf8', true);
                global.EventBus.emit('pickup:collected', { type: 'coin' });
              }
            } else {
              z._trainHitPlayer = true;
              const slamDmg = Math.max(18, Math.round((z.damage || 16) * 1.45));
              global.PlayerSystem.damagePlayer(slamDmg, eng);
              p.x += 26;
              eng.addShake(9.5, 0.22);
              global.VfxSystem.spawnBurst(p.x, p.y - 102, '#ef4444', 12, true);
              global.VfxSystem.spawnRing(p.x, p.y - 96, 110, '#ef4444');
              const langH = global.I18n ? global.I18n.getLang() : 'ru';
              global.VfxSystem.addText(p.x, p.y - 228, langH === 'ru' ? '💥 СБИТ ИНЕРЦИЕЙ!' : '💥 INERTIA IMPACT!', '#fb7185', true);
              z.launchVx = (z.launchVx || 900) * 0.30;
              z.jumpVz = Math.max(120, z.jumpVz || 0);
            }
          }

          if (z.jumpZ <= 0) {
            z.jumpZ = 0;
            z.jumpVz = 0;
            z.trainLaunched = false;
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
        if (z.jumpZ > 0 || z.jumpVz > 0) {
          z.jumpZ += z.jumpVz * dt;
          z.jumpVz -= 1050 * dt;
          if (z.jumpZ <= 0) { z.jumpZ = 0; z.jumpVz = 0; }
        }

        const gen = (global.PropsSystem && global.PropsSystem.generator) ? global.PropsSystem.generator : null;
        const van = (global.PropsSystem && global.PropsSystem.convoyVan && !global.PropsSystem.convoyVan.delivered) ? global.PropsSystem.convoyVan : null;
        const alarmLure = (!z.isBoss && !z.isMiniBoss && global.PropsSystem && global.PropsSystem.getActiveAlarmLure)
          ? global.PropsSystem.getActiveAlarmLure(z.x)
          : null;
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
        const absDx = Math.abs(dx);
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

        // Resurrected zombies smoothly climb out of the asphalt for 0.55s before moving!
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
            global.VfxSystem.spawnRing(z.x, z.y - (global.ZDPuppet?.visualHeight(z) ?? z.height)*.7, 48, '#22d3ee');
          }
          // Screamer 1.5s Sonic Hypnosis Pull: when her sonic aura reaches the hero, slowly pulls hero in & silences attacks!
          z._pullCd = (z._pullCd === undefined ? 1.4 : Math.max(0, z._pullCd - dt));
          if (p && !p.inMech && z._pullCd <= 0 && !(p.screamerPullTimer > 0) && !(p.dashTimer > 0) && Math.abs(p.x - z.x) <= this.screamerPullRange && Math.abs(p.x - z.x) > 62) {
            p.screamerPullTimer = 1.5;
            p.screamerPullSource = z;
            z._pullCd = 7.5;
            global.VfxSystem.spawnRing(z.x, z.y - (global.ZDPuppet?.visualHeight(z) ?? z.height)*.7, 88, '#c084fc');
            global.VfxSystem.spawnRing(p.x, p.y - 98, 54, '#22d3ee');
            global.VfxSystem.attackText(p.x, p.y - 235, 'sonic', langU);
            global.EventBus.emit('enemy:attack', { type: 'screamer' });
          }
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
          this._updateBossAI(z, dt, dir, absDx, dy, slowFactor, eng);
        } else if (z.isMiniBoss) {
          this._updateEliteAI(z, dt, dir, absDx, slowFactor, eng);
        } else {
          if (z.guardStrikePending) {
            z._moveBlend = (z._moveBlend || 0) * Math.exp(-16*dt);
            z.facing = z._strikeDir;
            continue;
          }
          const onScreenZ = z.x > eng.cameraX - 20 && z.x < eng.cameraX + eng.viewWidth + 20;
          const vfxZ = global.VfxSystem;

          if (z.explodes && absDx <= z.attackRange - 4) {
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
                if (p.dashTimer > 0 || p.invuln > 0) {
                  z._bashHit = true;
                  z.exposedTimer = 1.65;
                  vfxZ.attackText(z.x, z.y - z.height - 20, 'exposed', langU);
                } else {
                  z._bashHit = true;
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.15), eng);
                  if (!p.inMech) p.x += (z._bashDir || dir) * 44;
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
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.25), eng);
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
                z.attackDur = 0.36;
                z.attackAnim = 0.36;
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
            if (z.rockWindup > 0) {
              z.rockWindup -= dt;
              z._isMoving = false;
              z.attackDur = 0.56;
              z.attackAnim = Math.max(0.28, z.rockWindup);
              if (z.rockWindup <= 0 && p) {
                const sx = z.x + z.facing * 42;
                const sy = z.y - z.height * 0.62;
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
                vfxZ.spawnRing(z.x + z.facing * 52, z.y - 6, 155, '#ef4444');
                vfxZ.spawnDust(z.x + z.facing * 52, z.y + 4, 0, 18);
                eng.addShake(9.5, 0.22);
                global.EventBus.emit('enemy:attack', { type: 'tank' });
                if (p && !(p.dashTimer > 0) && Math.abs(p.x - (z.x + z.facing * 45)) <= 150) {
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.1), eng);
                  if (!p.inMech) p.x += z.facing * 52;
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
            // Relentless Horde Rush: zombies NEVER wait politely in single file — every zombie charges straight in to stack & maul!
            const travel = z.speed * slowFactor * dt;
            z.x += dir * travel;
            z.walkDistance = (z.walkDistance || 0) + travel;
            z.animTime += dt * slowFactor * Math.max(0.65, z.speed / 112);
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

      // Only gently nudge regular fodder off giant Boss silhouettes (regular zombies CAN freely stack on top of each other to swarm & kill the player!)
      for (let i = 0; i < this.zombies.length; i++) {
        const a = this.zombies[i];
        if (!a || a._dead || a.hp <= 0 || (!a.isBoss && !a.isMiniBoss)) continue;
        for (let j = 0; j < this.zombies.length; j++) {
          const b = this.zombies[j];
          if (!b || b === a || b._dead || b.hp <= 0 || b.isBoss || b.isMiniBoss || b.backLeapAir>0) continue;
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
      const lang = global.I18n.getLang();
      z.eliteCd = (z.eliteCd === undefined ? 2.6 : z.eliteCd - dt);
      const onScreen = z.x > eng.cameraX - 40 && z.x < eng.cameraX + eng.viewWidth + 40;
      const hpSc = eng.dayConfig ? eng.dayConfig.hpScale * 0.78 : 1.0;

      // =========================================================================
      // Э2. CHAINSAW EXECUTIONER: Overheat Phase at 50% HP + Saw Stuck in Asphalt (x2 DMG!)
      // =========================================================================
      if (z.eliteSkill === 'chainsaw_rush') {
        if (!z.phase2Triggered && z.hp <= z.maxHp * 0.50) {
          z.phase2Triggered = true;
          z.sawOverheat = true;
          vfx.spawnRing(z.x, z.y - z.height * 0.50, 175, '#f97316');
          vfx.spawnBurst(z.x + z.facing * 50, z.y - z.height * 0.45, '#fde047', 16, true);
          vfx.addText(z.x, z.y - z.height - 32, lang === 'ru' ? '🔥 ПЕРЕГРЕВ ПИЛЫ!' : '🔥 SAW OVERHEAT!', '#f97316', true);
          eng.addShake(8.0, 0.22);
        }
        if (z.sawStuckTimer > 0) {
          z.sawStuckTimer = Math.max(0, z.sawStuckTimer - dt);
          z._isMoving = false;
          if (Math.random() < 0.45) {
            vfx.particles.push({
              x: z.x + z.facing * 54, y: z.y - 10,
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
              global.PlayerSystem.damagePlayer(Math.round(z.damage * (z.sawOverheat ? 1.28 : 1.15)), eng);
              vfx.spawnBurst(p.x, p.y - 95, '#fb923c', 12, true);
              eng.addShake(6.5, 0.18);
            }
          }
          if (z.eliteTimer <= 0) {
            if (!z._rushHitDone) {
              // Missed player (dodged via [SHIFT]!) -> Saw jams into asphalt for 1.8s (x2 damage window!)
              z.sawStuckTimer = 1.8;
              z.exposedTimer = 1.8;
              vfx.spawnDust(z.x + (z.rushDir || 1) * 52, z.y + 4, 0, 14);
              vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '⚙ ПИЛА ЗАСТРЯЛА! ×2!' : '⚙ SAW JAMMED! ×2!', '#fde047', true);
            }
            z.eliteState = null;
            z.eliteCd = z.sawOverheat ? 4.0 : 4.6;
            z.attackAnim = 0.22;
          }
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 120 && absDx < 480) {
          z.facing = dir;
          z.eliteState = 'rev';
          z.eliteTimer = z.sawOverheat ? 0.48 : 0.58;
          vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '⚙ РЁВ БЕНЗОПИЛЫ!' : '⚙ CHAINSAW REV!', '#fb923c', true);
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
          vfx.addText(z.x, z.y - z.height - 32, lang === 'ru' ? '☠ ДЫМОВОЙ ОТСКОК!' : '☠ SMOKE ESCAPE!', '#a3e635', true);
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
            vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '☠ ВОСКРЕШЕНИЕ!' : '☠ RISE DEAD!', '#a3e635', true);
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
            z.attackAnim = 0.28;
            global.EventBus.emit('enemy:attack', { type: 'spitter' });
            for (let k = 0; k < 3; k++) {
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 36, y: z.y - 118, groundY: p.y,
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
            vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '☣ МУТАГЕННЫЙ ЗАЛП!' : '☣ MUTAGEN VOLLEY!', '#a3e635', true);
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
          vfx.addText(z.x, z.y - z.height - 32, lang === 'ru' ? '🚨 ДЫМОВОЙ МАЯК!' : '🚨 SMOKE BEACON!', '#f87171', true);
          // Summon 2 fast reinforcements + instant 2-mortar volley!
          this.spawnZombie('runner', hpSc, eng, 1, 120);
          this.spawnZombie('hound_z', hpSc, eng, -1, 130);
          for (let m = 0; m < 2; m++) {
            const tx = p.x + (m === 0 ? -55 : 85) * dir;
            const sx = z.x + z.facing * 52, sy = z.y - 122, tF = 0.72 + m * 0.14;
            combat.launchMortar(sx,sy,tx,p.y,tF,Math.round(z.damage*1.05),12);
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
            const startX = z.x + z.facing * 52;
            const startY = z.y - 122;
            const tx = z.mortarTargetX !== undefined ? z.mortarTargetX : p.x;
            combat.launchMortar(startX,startY,tx,p.y,.68,Math.round(z.damage*1.15),12,true);
            vfx.spawnBurst(startX, startY, '#fb923c', 10, true);
            global.EventBus.emit('combat:explosion', { x: startX, y: startY });
            z.eliteState = null;
            z.eliteCd = 4.8;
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
          vfx.addText(z.x, z.y - z.height - 26, lang === 'ru' ? '⚡ КУВЫРОК + ФЛЕШКА!' : '⚡ BACKFLIP + FLASH!', '#38bdf8', true);
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 155 && absDx < 620) {
          z.facing = dir;
          z.eliteState = 'aim';
          z.eliteTimer = combat.mortarAimTime;
          z.mortarTargetX = p.x;
          vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? 'ГРАНАТА!' : 'GRENADE!', '#f87171', true);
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
        z.attackDur = 0.72;
        z.attackAnim = 0.72;
        z.attackTimer = z.attackCd / slowFactor;
        z.strikePending = true;
      }
    },

    _updateBossAI(z, dt, dir, absDx, dy, slowFactor, eng) {
      const combat = global.CombatSystem;
      const vfx = global.VfxSystem;
      const p = eng.player;
      const lang = global.I18n.getLang();
      const hpPct = z.hp / Math.max(1, z.maxHp);
      const hpSc = eng.dayConfig ? eng.dayConfig.hpScale * 0.80 : 1.2;
      z.abilityCd -= dt;

      // Exhaustion / Heavy Breathing Counter Window (after Bulldozer double charge or Whirlwind!)
      if (z.exhaustedTimer > 0) {
        z.exhaustedTimer = Math.max(0, z.exhaustedTimer - dt);
        z._isMoving = false;
        return;
      }

      // =========================================================================
      // UNIQUE 50% HP RAGE PHASES FOR ALL 9 SECTOR BOSSES (+ 3-PHASE FINALE BEHEMOTH Z-0!)
      // =========================================================================
      if (!z.prologueUnkillable) {
        if (z.type === 'overlord') {
          // Б9. FINALE BEHEMOTH Z-0 — PHASE 2 (65% HP): Chest Core Beam + Elite Escort!
          if (!z.phase2Triggered && hpPct <= 0.65) {
            z.phase2Triggered = true;
            z.state = 'beam_charge';
            z.stateTimer = 0.85;
            z.facing = dir;
            vfx.spawnRing(z.x, z.y - z.height * 0.50, 240, '#c084fc');
            global.EventBus.emit('mission:banner', { text: lang === 'ru' ? '⚡ ФАЗА II: ЯДРО БЕГЕМОТА Z-0!' : '⚡ PHASE II: BEHEMOTH CORE!' });
            vfx.addText(z.x, z.y - z.height - 34, eng.touchLayout ? global.I18n.t('phoneBeam') : lang === 'ru' ? '⚡ ЛУЧ ЯДРА! [SHIFT]!' : '⚡ CORE BEAM! [SHIFT]!', '#e879f9', true);
            combat.bossBeams.push({ owner: z, x: z.x + z.facing * 66, y: z.y - z.height * 0.50, dir: z.facing, length: 820, charge: 0.85, active: 1.15, damage: Math.round(z.damage * 0.45), tickCd: 0 });
            if (this.zombies.length < 14) this.spawnMiniBoss(hpSc * 0.85, eng, false, 1);
            return;
          }
          // Б9. FINALE BEHEMOTH Z-0 — PHASE 3 (30% HP): LAST STAND! Red Arena, Armor Shed, Double Jump-Slam + Falling Debris!
          if (!z.phase3Triggered && hpPct <= 0.30) {
            z.phase3Triggered = true;
            eng.bossPhase3Red = true;
            z.armor = 0;
            z.speed = Math.round(z.speed * 1.28);
            z.state = 'overlord_jump';
            z.stateTimer = 0.72;
            z._jumpsLeft = 1;
            z.jumpVz = 540;
            eng.addShake(15, 0.45);
            vfx.spawnRing(z.x, z.y - 30, 290, '#ef4444');
            global.EventBus.emit('mission:banner', { text: lang === 'ru' ? '🔥 ФАЗА III: ПОСЛЕДНИЙ РУБЕЖ Z-0!' : '🔥 PHASE III: FINAL STAND Z-0!' });
            return;
          }
        } else if (!z.phase2Triggered && hpPct <= 0.50) {
          z.phase2Triggered = true;
          eng.addShake(11, 0.28);
          global.EventBus.emit('enemy:boss_spawned', { bossId: z.type });

          if (z.type === 'juggernaut') {
            // Б1. RIOT JUGGERNAUT 50%: BULLDOZER DOUBLE CHARGE!
            z.sirenActive = true;
            z.state = 'charge';
            z.stateTimer = 0.65;
            z.chargeDir = dir;
            z._doubleChargeLeft = 1;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 200, '#facc15');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '🚨 РЕЖИМ БУЛЬДОЗЕРА!' : '🚨 BULLDOZER MODE!', '#fde047', true);
            return;
          } else if (z.type === 'butcher') {
            // Б2. BUTCHER 50%: BLOODLUST (+30% speed & faster swings + crimson aura!)
            z.bloodlust = true;
            z.speed = Math.round(z.speed * 1.30);
            z.attackCd = +(z.attackCd * 0.78).toFixed(2);
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 210, '#ef4444');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '🩸 КРОВАВАЯ ЖАЖДА!' : '🩸 BLOODLUST!', '#f87171', true);
          } else if (z.type === 'fire_chief') {
            // Б3. FIRE CHIEF 50%: ROCKET TANK CHARGE!
            z.state = 'rocket_charge';
            z.stateTimer = 0.72;
            z.chargeDir = dir;
            z._rocketHit = false;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 210, '#f97316');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '🚀 РАКЕТНЫЙ ТАРАН!' : '🚀 ROCKET CHARGE!', '#fb923c', true);
            return;
          } else if (z.type === 'matriarch') {
            // Б4. MATRIARCH 50%: ACID RAIN STORM (6 telegraphed acid drops across the arena!)
            vfx.spawnRing(z.x, z.y - z.height * 0.6, 230, '#84cc16');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '☣ КИСЛОТНЫЙ ШТОРМ!' : '☣ ACID STORM!', '#a3e635', true);
            for (let ar = 0; ar < 6; ar++) {
              const rx = p.x + (ar - 2.5) * 145 + (Math.random() - 0.5) * 45;
              combat.skyStrikes.push({ kind: 'acid_rain', x: rx, radius: 74, damage: Math.round(z.damage * 0.78), timer: 0.90 + ar * 0.14, maxTimer: 0.90 + ar * 0.14 });
            }
          } else if (z.type === 'warden') {
            // Б5. IRON WARDEN 50%: RIOT WALL + SKY LIGHTNING STRIKE!
            z.voltShieldTimer = 2.8;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 220, '#38bdf8');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '⚡ СТЕНА ОМОНА + МОЛНИЯ!' : '⚡ RIOT WALL + LIGHTNING!', '#38bdf8', true);
            combat.skyStrikes.push({ kind: 'lightning', x: p.x, radius: 92, damage: Math.round(z.damage * 0.95), timer: 0.88, maxTimer: 0.88 });
            this.spawnZombie('riot', hpSc * 0.75, eng, 1, 130);
            this.spawnZombie('riot', hpSc * 0.75, eng, -1, 150);
          } else if (z.type === 'general_z') {
            // Б6. GENERAL Z 50%: ASSAULT ORDER (+35% speed gold buff to horde + 2 blitz lunges!)
            for (let gi = 0; gi < this.zombies.length; gi++) {
              const oz = this.zombies[gi];
              if (oz && oz !== z && !oz._dead) oz._generalBuffTimer = 5.5;
            }
            z.state = 'blitz_dash';
            z.stateTimer = 0.36;
            z._blitzLeft = 1;
            z.chargeDir = dir;
            z._blitzHit = false;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 280, '#facc15');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '⚔ ПРИКАЗ «ШТУРМ»!' : '⚔ ASSAULT ORDER!', '#fde047', true);
            return;
          } else if (z.type === 'alpha_butcher') {
            // Б7. ALPHA BUTCHER 50%: DEATH WHIRLWIND (spins across half arena then pants 1.6s!)
            z.state = 'whirlwind';
            z.stateTimer = 1.35;
            z.chargeDir = dir;
            z._whirlTick = 0;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 220, '#ef4444');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '🌪 ВИХРЬ СМЕРТИ!' : '🌪 DEATH WHIRLWIND!', '#f87171', true);
            return;
          } else if (z.type === 'colossus') {
            // Б8. COLOSSUS 50%: REACTOR SHIELD (-50% regular dmg; shatter with crits/heavy!)
            z.reactorShieldTimer = 4.8;
            z.reactorShieldHp = Math.round(z.maxHp * 0.14);
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 240, '#f59e0b');
            vfx.addText(z.x, z.y - z.height - 30, lang === 'ru' ? '🛡 ЩИТ РЕАКТОРА!' : '🛡 REACTOR SHIELD!', '#fbbf24', true);
          }
        }
      }

      // =========================================================================
      // ACTIVE SPECIAL BOSS STATES
      // =========================================================================
      if (z.state === 'beam_charge') {
        z.stateTimer -= dt;
        z._isMoving = false;
        if (z.stateTimer <= -1.15) {
          z.state = 'chase';
          z.abilityCd = 4.6;
        }
        return;
      }
      if (z.state === 'overlord_jump') {
        z.stateTimer -= dt;
        z.x += dir * z.speed * 2.1 * dt;
        z._isMoving = true;
        if (z.jumpZ <= 0 && z.stateTimer <= 0.18) {
          eng.addShake(15, 0.34);
          vfx.spawnRing(z.x, z.y - 10, 240, '#ef4444');
          vfx.spawnDust(z.x, z.y + 4, 0, 26);
          global.EventBus.emit('combat:explosion', { x: z.x, y: z.y });
          if (Math.abs(p.x - z.x) <= 215 && !(p.dashTimer > 0)) {
            global.PlayerSystem.damagePlayer(Math.round(z.damage * 0.95), eng);
          }
          for (let d = 0; d < 4; d++) {
            const dxD = p.x + (d - 1.5) * 165 + (Math.random() - 0.5) * 40;
            combat.skyStrikes.push({ kind: 'debris', x: dxD, radius: 96, damage: Math.round(z.damage * 0.85), timer: 0.95 + d * 0.16, maxTimer: 0.95 + d * 0.16 });
          }
          if ((z._jumpsLeft || 0) > 0) {
            z._jumpsLeft -= 1;
            z.stateTimer = 0.72;
            z.jumpVz = 520;
          } else {
            z.state = 'chase';
            z.abilityCd = 4.2;
          }
        }
        return;
      }
      if (z.state === 'rocket_charge') {
        z.stateTimer -= dt;
        z.x += (z.chargeDir || dir) * z.speed * 4.2 * slowFactor * dt;
        z.animTime += dt * 3.2;
        z._isMoving = true;
        z.attackDur = 0.80;
        z.attackAnim = 0.56;
        if (Math.random() < 0.75) {
          vfx.particles.push({
            x: z.x - (z.chargeDir || 1) * 48, y: z.y - z.height * 0.52,
            vx: -(z.chargeDir || 1) * 240, vy: (Math.random() - 0.5) * 60,
            gravity: -20, size: 8.5, color: Math.random() < 0.5 ? '#f97316' : '#fef08a', life: 0.28, maxLife: 0.28
          });
        }
        if (!z._rocketHit && Math.abs(p.x - z.x) < z.width * 0.56) {
          if (!(p.dashTimer > 0) && !(p.invuln > 0)) {
            z._rocketHit = true;
            global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.15), eng);
            if (!p.inMech) { p.burnTimer = 2.0; p.burnTick = 0.42; }
          }
        }
        if (z.stateTimer <= 0) {
          z.state = 'chase';
          z.abilityCd = 4.8;
          z.backWeakTimer = 2.6;
          if (global.PropsSystem && global.PropsSystem.fires) {
            global.PropsSystem.fires.push({ x: z.x - (z.chargeDir || 1) * 90, y: z.y + 2, halfW: 95, life: 4.0, maxLife: 4.0 });
          }
          vfx.attackText(z.x, z.y - z.height - 26, 'overheat', lang);
        }
        return;
      }
      if (z.state === 'whirlwind') {
        z.stateTimer -= dt;
        z.whirlSpin = (z.whirlSpin || 0) + dt * 22;
        z.x += (z.chargeDir || dir) * z.speed * 2.75 * slowFactor * dt;
        z._isMoving = true;
        z._whirlTick = (z._whirlTick || 0) - dt;
        if (z._whirlTick <= 0) {
          z._whirlTick = 0.24;
          vfx.spawnRing(z.x, z.y - z.height * 0.46, 135, '#ef4444');
          if (Math.abs(p.x - z.x) < 138 && !(p.dashTimer > 0)) {
            global.PlayerSystem.damagePlayer(Math.round(z.damage * 0.62), eng);
          }
        }
        if (z.stateTimer <= 0) {
          z.state = 'chase';
          z.abilityCd = 5.0;
          z.exhaustedTimer = 1.6;
          z.exposedTimer = 1.6;
          vfx.addText(z.x, z.y - z.height - 26, lang === 'ru' ? '😮‍💨 ОДЫШКА! БЕЙ!' : '😮‍💨 EXHAUSTED! STRIKE!', '#38bdf8', true);
        }
        return;
      }
      if (z.state === 'blitz_dash') {
        z.stateTimer -= dt;
        z.x += (z.chargeDir || dir) * z.speed * 4.5 * slowFactor * dt;
        z._isMoving = true;
        z.attackDur = 0.60;
        z.attackAnim = 0.46;
        if (!z._blitzHit && Math.abs(p.x - z.x) < z.width * 0.56) {
          if (!(p.dashTimer > 0) && !(p.invuln > 0)) {
            z._blitzHit = true;
            global.PlayerSystem.damagePlayer(Math.round(z.damage * 0.95), eng);
            vfx.spawnBurst(p.x, p.y - 100, '#f43f5e', 14, true);
          }
        }
        if (z.stateTimer <= 0) {
          if ((z._blitzLeft || 0) > 0) {
            z._blitzLeft -= 1;
            z.facing = p.x >= z.x ? 1 : -1;
            z.chargeDir = z.facing;
            z.stateTimer = 0.36;
            z._blitzHit = false;
            vfx.spawnRing(z.x, z.y - z.height * 0.5, 110, '#f43f5e');
          } else {
            z.state = 'chase';
            z.abilityCd = 4.4;
            if (!z._blitzHit) z.exposedTimer = 1.4;
          }
        }
        return;
      }

      if (z.state === 'windup') {
        z.stateTimer -= dt;
        z.attackDur = 0.80;
        z.attackAnim = 0.68;
        if (z.stateTimer <= 0) {
          z._skillCycle = ((z._skillCycle || 0) + 1);
          const cyc = z._skillCycle;
          const ab = z.ability || 'juggernaut_seismic';

          if (ab === 'juggernaut_seismic') {
            if (cyc % 2 === 1) {
              // 3 Cascading Seismic Rubble Pillars!
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.34;
              eng.addShake(12.5, 0.28);
              global.EventBus.emit('combat:explosion', { x: z.x + z.facing * 75, y: z.y });
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '⚡ СЕЙСМИЧЕСКАЯ ТРЕЩИНА!' : '⚡ SEISMIC RIFT!', '#facc15', true);
              for (let sw = 1; sw <= 3; sw++) {
                const sx = z.x + z.facing * (120 * sw);
                vfx.spawnRing(sx, z.y - 10, 95 + sw * 16, sw === 1 ? '#fef08a' : '#ef4444');
                vfx.spawnDust(sx, z.y + 4, 0, 16);
              }
              if (Math.abs(p.x - (z.x + z.facing * 200)) <= 205 && !(p.dashTimer > 0)) {
                global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.05), eng);
              } else if (!z.prologueUnkillable) {
                z.exposedTimer = 1.3;
              }
            } else {
              z.state = 'charge';
              z.stateTimer = 0.66;
              z.chargeDir = z.facing;
              z._doubleChargeLeft = z.phase2Triggered ? 1 : 0;
            }
          } else if (ab === 'butcher_hook') {
            if (cyc % 3 === 1) {
              // Signature Chain Hook!
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.34;
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🪝 ЦЕПНОЙ КРЮК!' : '🪝 CHAIN HOOK!', '#f87171', true);
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 64, y: z.y - 118, groundY: p.y + 80,
                vx: z.facing * 590, vy: 0, noGravity: true, isButcherHook: true,
                owner: z, damage: z.damage, radius: 18, life: 1.05
              });
            } else if (cyc % 3 === 2) {
              // Spinning Meat Cleaver Throw
              z.state = 'chase';
              z.abilityCd = 4.2;
              z.attackAnim = 0.32;
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🪓 БРОСОК ТЕСАКА!' : '🪓 CLEAVER HURL!', '#fb923c', true);
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 68, y: z.y - 112, groundY: p.y + 80,
                vx: z.facing * 540, vy: -14, noGravity: true, isSpinningCleaver: true, rot: 0,
                damage: Math.round(z.damage * 0.92), radius: 22, life: 1.55
              });
            } else {
              z.state = 'charge'; z.stateTimer = 0.64; z.chargeDir = z.facing;
            }
          } else if (ab === 'fire_chief_inferno') {
            if (cyc % 2 === 1) {
              // 3-Patch Rolling Flame Wave!
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.34;
              eng.addShake(8.0, 0.22);
              global.EventBus.emit('combat:explosion', { x: z.x + z.facing * 90, y: z.y });
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🔥 ОГНЕННЫЙ ВАЛ!' : '🔥 FLAME WAVE!', '#f97316', true);
              let flameHit = false;
              for (let fw = 1; fw <= 3; fw++) {
                const fx = z.x + z.facing * (115 * fw);
                vfx.spawnRing(fx, z.y - 12, 95, '#f97316');
                if (global.PropsSystem && global.PropsSystem.fires) {
                  global.PropsSystem.fires.push({ x: fx, y: z.y + 2, halfW: 68, life: 4.0, maxLife: 4.0 });
                }
                if (!flameHit && Math.abs(p.x - fx) < 62 && !(p.dashTimer > 0)) {
                  flameHit = true;
                  global.PlayerSystem.damagePlayer(Math.round(z.damage * 0.78), eng);
                }
              }
            } else {
              z.state = z.phase2Triggered ? 'rocket_charge' : 'charge';
              z.stateTimer = 0.70;
              z.chargeDir = z.facing;
              z._rocketHit = false;
            }
          } else if (ab === 'matriarch_hive') {
            if (cyc % 2 === 1) {
              // 4-Round Acid Barrage
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.35;
              global.EventBus.emit('enemy:attack', { type: 'spitter' });
              for (let k = 0; k < 4; k++) {
                combat.enemyProjectiles.push({
                  x: z.x + z.facing * 42, y: z.y - 115, groundY: p.y,
                  vx: z.facing * (260 + k * 85), vy: -155 - k * 25,
                  damage: Math.round(z.damage * 0.72), radius: 11, life: 2.6
                });
              }
            } else {
              // Spawn 2 Shootable Live Bio-Cocoons (hatch in 4s if not crushed!)
              z.state = 'chase';
              z.abilityCd = 5.2;
              z.attackAnim = 0.34;
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🥚 КЛАДКА КОКОНОВ!' : '🥚 BIO-COCOONS!', '#a3e635', true);
              if (combat.bioCocoons.length < 4) {
                for (let c = 0; c < 2; c++) {
                  const cx = z.x + z.facing * (120 + c * 95);
                  combat.bioCocoons.push({ x: cx, y: z.y, hp: 165, maxHp: 165, timer: 4.2, maxTimer: 4.2, hitFlash: 0 });
                  vfx.spawnRing(cx, z.y - 12, 58, '#84cc16');
                }
              }
            }
          } else if (ab === 'warden_volt') {
            if (cyc % 2 === 1) {
              // Activate 2.5s Volt-Shield + Sky Lightning Strike!
              z.state = 'chase';
              z.abilityCd = 4.8;
              z.attackAnim = 0.34;
              z.voltShieldTimer = 2.6;
              vfx.spawnRing(z.x, z.y - z.height * 0.5, 165, '#38bdf8');
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '⚡ ЭЛЕКТРО-ЩИТ + МОЛНИЯ!' : '⚡ VOLT SHIELD!', '#38bdf8', true);
              combat.skyStrikes.push({ kind: 'lightning', x: p.x, radius: 90, damage: Math.round(z.damage * 0.92), timer: 0.88, maxTimer: 0.88 });
            } else {
              // 2-Round Mortar Volley
              z.state = 'chase'; z.abilityCd = 4.8; z.attackAnim = 0.34;
              for (let m = 0; m < 2; m++) {
                const tx = p.x + (m === 0 ? -45 : 85) * z.facing;
                const sx = z.x + z.facing * 56, sy = z.y - 135, tF = 0.72 + m * 0.12;
                combat.launchMortar(sx,sy,tx,p.y,tF,Math.round(z.damage*.85),13);
              }
            }
          } else if (ab === 'general_blade') {
            if (cyc % 2 === 1) {
              // 3 Crimson Energy Blade Waves!
              z.state = 'chase';
              z.abilityCd = 4.5;
              z.attackAnim = 0.36;
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '⚔ АЛЫЕ ЭНЕРГО-ДУГИ!' : '⚔ ENERGY SLASHES!', '#f43f5e', true);
              for (let w = 0; w < 3; w++) {
                combat.enemyProjectiles.push({
                  x: z.x + z.facing * (68 + w * 92), y: z.y - 108, groundY: p.y + 90,
                  vx: z.facing * 560, vy: 0, noGravity: true, isEnergySlash: true,
                  damage: Math.round(z.damage * 0.78), radius: 26, life: 1.55
                });
              }
            } else {
              z.state = 'blitz_dash';
              z.stateTimer = 0.36;
              z._blitzLeft = z.phase2Triggered ? 1 : 0;
              z.chargeDir = z.facing;
              z._blitzHit = false;
            }
          } else if (ab === 'alpha_boomerang') {
            if (cyc % 2 === 1) {
              // Boomerang Giant Cleaver (flies out & RETURNS!)
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.34;
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🪓 ТЕСАК-БУМЕРАНГ!' : '🪓 BOOMERANG CLEAVER!', '#ef4444', true);
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 72, y: z.y - 114, groundY: p.y + 90,
                vx: z.facing * 560, vy: 0, noGravity: true, isBoomerangCleaver: true,
                owner: z, rot: 0, age: 0, damage: Math.round(z.damage * 0.90), radius: 26, life: 1.9
              });
            } else if (z.phase2Triggered) {
              z.state = 'whirlwind';
              z.stateTimer = 1.35;
              z.chargeDir = z.facing;
              z._whirlTick = 0;
            } else {
              z.state = 'charge'; z.stateTimer = 0.66; z.chargeDir = z.facing;
            }
          } else if (ab === 'colossus_reactor') {
            if (cyc % 2 === 1) {
              // Orange Ground Reactor Wave!
              z.state = 'chase';
              z.abilityCd = 4.6;
              z.attackAnim = 0.34;
              eng.addShake(11, 0.25);
              vfx.spawnRing(z.x + z.facing * 64, z.y - z.height * 0.50, 120, '#f59e0b');
              vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '☢ РЕАКТОРНАЯ ВОЛНА!' : '☢ REACTOR WAVE!', '#fbbf24', true);
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 78, y: z.y - 42, groundY: p.y + 120,
                vx: z.facing * 510, vy: 0, noGravity: true, isReactorWave: true,
                damage: Math.round(z.damage * 0.95), radius: 34, life: 1.65
              });
            } else {
              z.state = 'charge'; z.stateTimer = 0.68; z.chargeDir = z.facing;
            }
          } else {
            // Б9. FINALE OVERLORD BEHEMOTH Z-0: Cycles Acid Barrage, Core Beam (Phase 2+), Jump Debris (Phase 3), & Seismic Slam!
            if (z.phase3Triggered && cyc % 3 === 0) {
              z.state = 'overlord_jump';
              z.stateTimer = 0.72;
              z._jumpsLeft = 1;
              z.jumpVz = 530;
            } else if (z.phase2Triggered && cyc % 3 === 2) {
              z.state = 'beam_charge';
              z.stateTimer = 0.85;
              vfx.addText(z.x, z.y - z.height * 0.84, eng.touchLayout ? global.I18n.t('phoneBeam') : lang === 'ru' ? '⚡ ЛУЧ ЯДРА! [SHIFT]!' : '⚡ CORE BEAM! [SHIFT]!', '#e879f9', true);
              combat.bossBeams.push({ owner: z, x: z.x + z.facing * 66, y: z.y - z.height * 0.50, dir: z.facing, length: 820, charge: 0.85, active: 1.15, damage: Math.round(z.damage * 0.45), tickCd: 0 });
            } else if (cyc % 3 === 1) {
              z.state = 'chase'; z.abilityCd = 4.5; z.attackAnim = 0.34;
              for (let k = 0; k < 4; k++) {
                combat.enemyProjectiles.push({
                  x: z.x + z.facing * 42, y: z.y - 115, groundY: p.y,
                  vx: z.facing * (260 + k * 85), vy: -155 - k * 25,
                  damage: Math.round(z.damage * 0.46), radius: 11, life: 2.6
                });
              }
            } else {
              z.state = 'charge'; z.stateTimer = 0.68; z.chargeDir = z.facing;
            }
          }
        }
        return;
      }

      if (z.state === 'charge') {
        z.stateTimer -= dt;
        z.x += z.chargeDir * z.speed * 3.6 * slowFactor * dt;
        z.animTime += dt * 2.8;
        z._isMoving = true;
        z.attackDur = 0.80;
        z.attackAnim = 0.55;
        if (Math.abs(p.x - z.x) < z.width * 0.62 || z.stateTimer <= 0) {
          const hitDirect = Math.abs(p.x - z.x) < z.width * 0.62;
          this._triggerHeavyCleaveStrike(z, eng, hitDirect ? 1.25 : 1.0);
          if ((z._doubleChargeLeft || 0) > 0) {
            z._doubleChargeLeft -= 1;
            z.facing = p.x >= z.x ? 1 : -1;
            z.chargeDir = z.facing;
            z.stateTimer = 0.62;
            vfx.addText(z.x, z.y - z.height - 26, lang === 'ru' ? '🚨 ВТОРОЙ ТАРАН!' : '🚨 SECOND CHARGE!', '#fde047', true);
          } else {
            z.state = 'chase';
            z.abilityCd = 4.4;
            z.attackDur = 0.80;
            z.attackAnim = 0.34;
            if (z.type === 'juggernaut' && z.phase2Triggered) {
              z.exhaustedTimer = 1.5;
              z.exposedTimer = 1.5;
              vfx.addText(z.x, z.y - z.height - 26, lang === 'ru' ? '😮‍💨 ОДЫШКА! КРИТУЙ!' : '😮‍💨 EXHAUSTED!', '#38bdf8', true);
            }
          }
        }
        return;
      }

      if (z.attackAnim <= 0) z.facing = dir;
      if (z.abilityCd <= 0 && z.attackAnim <= 0 && absDx < 560 && absDx > 150) {
        z.state = 'windup';
        z.stateTimer = 0.66;
        global.EventBus.emit('enemy:boss_spawned', { bossId: z.type });
        return;
      }

      if (absDx > z.attackRange - 14) {
        const moveMult = z.attackAnim > 0 ? 0.42 : 1.0;
        z.x += dir * z.speed * moveMult * slowFactor * dt;
        z.animTime += dt * slowFactor * (z.attackAnim > 0 ? 0.65 : 1.0);
        z._isMoving = true;
        if (z.isBoss) {
          z._stompCd = (z._stompCd || 0) - dt;
          if (z._stompCd <= 0) {
            z._stompCd = (z.type === 'colossus' || z.type === 'overlord') ? 0.52 : 0.62;
            eng.addShake((z.type === 'colossus' || z.type === 'overlord') ? 3.4 : 2.2, 0.08);
            global.VfxSystem.spawnDust(z.x, z.y + 4, 0, 9);
          }
        }
      } else {
        z.animTime += dt * slowFactor * 0.55;
        if (absDx > 82) {
          z.x += dir * z.speed * 0.28 * slowFactor * dt;
          z._isMoving = true;
        }
      }
      if (absDx <= z.attackRange + 10 && z.attackTimer <= 0 && z.attackAnim <= 0) {
        // Dramatic Boss Overhead Cleaver Windup -> Slam!
        z.attackDur = 0.80;
        z.attackAnim = 0.80;
        z.attackTimer = z.attackCd + 0.35;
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
