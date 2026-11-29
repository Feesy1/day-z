(function (global) {
  'use strict';

  const EnemySystem = {
    zombies: [],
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
      this.initialBurstDone = false;
      this._prologueSwarmInit = false;
      this.lastSpawnByType = {};
      this.miniBossSpawned = false;
      this._secondBlitzMini = false;
      this._featuredEnemySpawned = false;
      this.surgeTriggered = false;
      this.surgeActiveTimer = 0;
      this.surgeSpawnCd = 0;
      this.huntSpawnedCount = 0;
      this.huntNextTimer = 3.2;
    },

    update(dt, eng) {
      this._updateSpawning(dt, eng);
      this._updateZombies(dt, eng);
    },

    // Weighted Specialist Spawn Picker: keeps fodder (walker/runner) at ~75% and prevents Bucket-Head / Tank spam!
    _pickWeightedZombie(pool, nowElapsed) {
      if (!pool || !pool.length) return 'walker';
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
        const def = global.GameData.ZOMBIES[id];
        if (!def) continue;
        const maxSim = def.maxSimultaneous !== undefined ? def.maxSimultaneous : 10;
        const minGap = def.minGap || 0;
        const lastT = this.lastSpawnByType[id] !== undefined ? this.lastSpawnByType[id] : -999;
        if ((counts[id] || 0) >= maxSim) continue;
        if ((nowElapsed - lastT) < minGap) continue;
        const w = def.spawnWeight || 4.0;
        eligible.push({ id: id, w: w });
        totalW += w;
      }

      if (!eligible.length) return 'walker';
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

    _updateSpawning(dt, eng) {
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
        }

        // 1. Dedicated Sector Boss Spawn (enters once ~45% of the zombie horde quota is cleared or after 16s!)
        const bossQuota = cfg.killQuota || 45;
        if (cfg.type === 'boss' && !eng.bossSpawned && (eng.kills >= Math.floor(bossQuota * 0.45) || eng.elapsed >= 16.0)) {
          eng.bossSpawned = true;
          this.spawnBoss(cfg.bossId, cfg.hpScale, eng);
          global.EventBus.emit('mission:banner', { text: global.I18n.t('bossIncoming') });
          global.EventBus.emit('enemy:boss_spawned', { bossId: cfg.bossId });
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

        // 3b. Mid-Mission 14-Second Tactical Surge + Spec-Ops Overdrive Weapon Crate!
        if (cfg.allowSurge && !this.surgeTriggered) {
          const surgeReady = ((cfg.type === 'kills' || cfg.type === 'blitz') && eng.kills >= Math.floor(cfg.target * 0.42))
            || ((cfg.type === 'reach' || cfg.type === 'convoy' || cfg.type === 'rescue') && eng.player.x >= eng.worldWidth * 0.36)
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
          if (this.surgeSpawnCd <= 0 && this.zombies.length < cfg.maxAlive + 5) {
            this.surgeSpawnCd = 1.25;
            const surgePool = cfg.day >= 4 ? ['runner', 'hound_z', 'raider', 'firefighter'] : ['walker', 'runner', 'raider'];
            const s1 = surgePool[Math.floor(Math.random() * surgePool.length)];
            const s2 = surgePool[Math.floor(Math.random() * surgePool.length)];
            this.spawnZombie(s1, cfg.hpScale, eng, 1, 130);
            if (this.zombies.length < cfg.maxAlive + 5) {
              this.spawnZombie(s2, cfg.hpScale, eng, -1, 155);
            }
          }
        }

        const isMobSpawn = !!(
          global.__IS_MOBILE_DEVICE__ ||
          (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
          (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
        );
        const effMaxAlive = isMobSpawn ? Math.min(cfg.maxAlive, 16) : cfg.maxAlive;

        let rem = 999;
        if (cfg.type === 'kills' || cfg.type === 'blitz') {
          rem = cfg.target - eng.kills - this.zombies.length;
        } else if (cfg.type === 'boss') {
          let aliveFodder = 0;
          for (let zi = 0; zi < this.zombies.length; zi++) {
            if (!this.zombies[zi].isBoss) aliveFodder++;
          }
          const bossDead = eng.bossSpawned && !this.getActiveBoss();
          rem = Math.max(bossDead ? 0 : 4, bossQuota - eng.kills - aliveFodder);
        }
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.zombies.length < effMaxAlive && rem > 0) {
          if (isDay1) {
            this.day1Spawned += 1;
            const n = this.day1Spawned;
            const side = (n <= 2) ? 1 : (n % 2 === 0 ? 1 : -1);
            const d1Type = (n === 6 || n === 11 || n === 15) ? 'crawler' : 'walker';
            this.spawnZombie(d1Type, cfg.hpScale, eng, side, 130 + Math.random() * 60);
            this.spawnTimer = (n % 2 === 1) ? (1.05 + Math.random() * 0.30) : (1.95 + Math.random() * 0.40);
          } else {
            const tid = this._pickWeightedZombie(cfg.pool, eng.elapsed);
            this.spawnZombie(tid, cfg.hpScale, eng, null);
            // Coordinated pack spawning so zombies arrive in real waves to match street hazards & domino blasts!
            const packChance = cfg.day >= 12 ? 0.48 : (cfg.day >= 4 ? 0.35 : 0.20);
            if (rem > 1 && this.zombies.length < effMaxAlive && Math.random() < packChance) {
              const tid2 = this._pickWeightedZombie(cfg.pool, eng.elapsed);
              this.spawnZombie(tid2, cfg.hpScale, eng, null, 185 + Math.random() * 85);
            }
            this.spawnTimer = cfg.spawnRate * (0.80 + Math.random() * 0.34);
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
          const openerCnt = isMobProl ? 12 : 16;
          for (let i = 0; i < openerCnt; i++) {
            const side = (i % 2 === 0) ? 1 : -1;
            const dist = 290 + Math.floor(i / 2) * 68 + Math.random() * 30;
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
          if (global.PropsSystem && global.PropsSystem._launchFreeAirstrike) {
            global.PropsSystem._launchFreeAirstrike(eng);
          }
        }
        if (!eng.bossSpawned && t >= 17.0) {
          eng.bossSpawned = true;
          this.spawnBoss('colossus', 3.5, eng);
          const boss = this.zombies[this.zombies.length - 1];
          if (boss) {
            boss.prologueUnkillable = true;
            boss.x = Math.min(eng.worldWidth - 180, eng.player.x + 470);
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
          global.EventBus.emit('enemy:boss_spawned', { bossId: 'colossus' });
          global.EventBus.emit('music:mode', { mode: 'boss' });
        }
        this.spawnTimer -= dt;
        const maxHorde = isMobProl ? (eng.bossSpawned ? 14 : 18) : (eng.bossSpawned ? 22 : 30);
        if (this.spawnTimer <= 0 && this.zombies.length < maxHorde) {
          const pool = t < 8 ? ['walker', 'runner', 'hound_z', 'exploder'] : ['walker', 'runner', 'hound_z', 'hazmat', 'screamer', 'exploder', 'leaper'];
          // Spawn in pairs so the bridge feels like a true apocalyptic flood!
          for (let b = 0; b < 2 && this.zombies.length < maxHorde; b++) {
            const tid = pool[Math.floor(Math.random() * pool.length)];
            this.spawnZombie(tid, 0.72, eng, (b === 0 ? 1 : (Math.random() < 0.65 ? 1 : -1)));
          }
          this.spawnTimer = eng.bossSpawned ? 0.36 : 0.22;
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
          global.EventBus.emit('enemy:boss_spawned', { bossId: bId });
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
      if (eng.dayConfig && eng.dayConfig.type === 'subway_train') {
        // Long 6-Car Train (x = 360..4868): ALWAYS board OFF-CAMERA ('за кадром') onto neighbouring carriages, NEVER in empty air off the outer train ends!
        const trainMinX = 485;
        const trainMaxX = 4745;
        const padT = Math.max(150, extraPad || (165 + Math.random() * 145));
        const leftOff = eng.cameraX - padT;
        const rightOff = eng.cameraX + eng.viewWidth + padT;
        const canLeft = leftOff >= trainMinX;
        const canRight = rightOff <= trainMaxX;
        if (canLeft && canRight) {
          const s = (forcedSide === 1 || forcedSide === -1) ? forcedSide : (Math.random() < 0.52 ? 1 : -1);
          return s > 0 ? Math.min(trainMaxX, rightOff) : Math.max(trainMinX, leftOff);
        }
        if (canRight) return Math.min(trainMaxX, rightOff);
        if (canLeft) return Math.max(trainMinX, leftOff);
        return (eng.player && eng.player.x > 2610) ? (trainMinX + 60) : (trainMaxX - 60);
      }
      const preferRight = (eng.dayConfig && (eng.dayConfig.type === 'reach' || eng.dayConfig.type === 'rescue' || eng.dayConfig.type === 'purge_nests' || eng.dayConfig.type === 'bio_retrieval')) ? 0.70 : 0.52;
      const side = (forcedSide === 1 || forcedSide === -1) ? forcedSide : (Math.random() < preferRight ? 1 : -1);
      const pad = Math.max(125, extraPad || (130 + Math.random() * 135));
      const leftBound = eng.cameraX - pad;
      const rightBound = eng.cameraX + eng.viewWidth + pad;
      if (side > 0) return Math.min(eng.worldWidth + 340, rightBound);
      return Math.max(-340, leftBound);
    },

    spawnZombieAt(xPos, typeId, hpScale, eng) {
      this.spawnZombie(typeId, hpScale, eng, 1, 0);
      const z = this.zombies[this.zombies.length - 1];
      if (z) {
        z.x = xPos;
        z.facing = xPos > eng.player.x ? -1 : 1;
      }
    },

    spawnCrawlerFromZombie(srcZ, eng) {
      const cHp = Math.max(24, Math.round(srcZ.maxHp * 0.42));
      this.zombies.push({
        uid: 'crawler_' + Math.random().toString(36).slice(2),
        type: 'crawler',
        crawlerRig: srcZ.crawlerRig || srcZ.type || 'walker',
        spriteKey: srcZ.spriteKey || 'z_walker',
        blood: srcZ.blood || '#dc2626',
        isBoss: false,
        isMiniBoss: false,
        isHuntTarget: false,
        isCrawler: true,
        hasShield: false,
        hasPotHelmet: false,
        potLost: true,
        x: srcZ.x, y: srcZ.y, depthJitter: srcZ.depthJitter || 0,
        vx: -srcZ.facing * 95, jumpZ: 0, jumpVz: 0,
        facing: srcZ.facing,
        hp: cHp, maxHp: cHp,
        armor: 0, maxArmor: 0,
        baseSpeed: 94, speed: 94,
        damage: Math.max(10, Math.round(srcZ.damage * 0.78)),
        attackRange: 78, attackCd: 0.86,
        attackTimer: 0.35, attackAnim: 0, attackDur: 0.36,
        width: Math.max(142, srcZ.width || 142), height: srcZ.height || 218,
        scaleVar: srcZ.scaleVar || 1.0,
        gaitSpeed: 1.15, phaseOffset: Math.random() * 8,
        reward: Math.max(12, Math.round((srcZ.reward || 18) * 0.6)),
        ranged: false, leaps: false, leapCd: 99, explodes: false, explodeRadius: 0,
        animTime: Math.random() * 6,
        hitFlash: 0.08, flinchTimer: 0.14, stagger: 0.18,
        burnTimer: srcZ.burnTimer || 0, burnDps: srcZ.burnDps || 0, burnTick: 0,
        freezeTimer: 0
      });
    },

    spawnZombie(typeId, hpScale, eng, forcedSide, extraOffscreenPad) {
      const def = global.GameData.ZOMBIES[typeId] || global.GameData.ZOMBIES.walker;
      const sx = this._pickOffscreenX(eng, forcedSide, extraOffscreenPad);
      const slotIdx = this.zombies.length;
      const depthBands = [-12, 5, -4, 12, -8, 9];
      const depthJitter = depthBands[slotIdx % depthBands.length] + (Math.random() - 0.5) * 3;
      const rankBias = (slotIdx % 4) * 13;
      const sy = (eng.groundY || eng.laneBottom) + depthJitter;
      const maxHp = Math.round(def.hp * hpScale);
      const maxArmor = def.armor ? Math.round(def.armor * hpScale) : 0;
      const baseSpeed = def.speed * (0.92 + Math.random() * 0.16);
      const cRig = def.isCrawler ? (Math.random() < 0.5 ? 'walker' : 'runner') : null;
      this.zombies.push({
        uid: Math.random().toString(36).slice(2),
        type: def.id,
        crawlerRig: cRig,
        isCrawler: !!def.isCrawler,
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
        x: sx, y: sy, depthJitter: depthJitter, rankBias: rankBias,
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
        scaleVar: 0.94 + Math.random() * 0.12,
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
        x: sx, y: sy, depthJitter: 0, vx: 0, jumpZ: 0, jumpVz: 0,
        facing: sx > eng.player.x ? -1 : 1,
        hp: maxHp, maxHp: maxHp,
        armor: maxArmor, maxArmor: maxArmor,
        baseSpeed: v.spd, speed: v.spd,
        damage: v.dmg,
        attackRange: 118, attackCd: 1.32,
        attackTimer: 0.45, attackAnim: 0, attackDur: 0.74, strikePending: false,
        width: v.w, height: v.h,
        scaleVar: 1.0, gaitSpeed: 0.92, phaseOffset: 0,
        reward: Math.round(150 + dayNum * 10),
        animTime: 0, hitFlash: 0, flinchTimer: 0, stagger: 0,
        burnTimer: 0, burnDps: 0, burnTick: 0, freezeTimer: 0
      });

      global.EventBus.emit('mission:banner', { text: bannerTitle + '!' });
      global.EventBus.emit('enemy:boss_spawned', { bossId: v.type });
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

      // In Prologue, Behemoth Z-0's colossal smash rips the Exo-Mech armor straight off the hero!
      if (z.prologueUnkillable && Math.abs(p.x - z.x) <= z.attackRange + 85) {
        if (p.inMech) {
          p.inMech = false;
          p.mechTimer = 0;
          eng.prologueMechCores = 0;
          p.maxHp = 150;
          p.hp = Math.min(p.hp, 150);
          p.invuln = 0.5;
          global.VfxSystem.spawnRing(p.x, p.y - 90, 240, '#f97316');
          global.VfxSystem.spawnBurst(p.x, p.y - 110, '#fde047', 28, true);
          global.EventBus.emit('combat:explosion', { x: p.x, y: p.y - 80 });
          global.EventBus.emit('mission:banner', {
            text: global.I18n.getLang() === 'ru' ? '⚠ БЕГЕМОТ Z-0 РАЗОРВАЛ ЭКЗО-МЕХ!' : '⚠ BEHEMOTH Z-0 SHATTERED YOUR EXO-MECH!'
          });
          if (eng.onHudUpdate) eng.onHudUpdate(true);
          return;
        }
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
        if (z._hpBarTimer > 0) z._hpBarTimer = Math.max(0, z._hpBarTimer - dt);
        if (z.flinchTimer > 0) z.flinchTimer = Math.max(0, z.flinchTimer - dt);
        if (z.exposedTimer > 0) z.exposedTimer = Math.max(0, z.exposedTimer - dt);
        if (z.attackTimer > 0) z.attackTimer -= dt;
        if (z.freezeTimer > 0) z.freezeTimer = Math.max(0, z.freezeTimer - dt);

        if (z.attackAnim > 0) {
          z.attackAnim = Math.max(0, z.attackAnim - dt);
          // Deliver the heavy cleaver/slam impact right as the overhead swing crashes down!
          if (z.strikePending && z.attackAnim <= (z.attackDur || 0.78) * 0.44) {
            z.strikePending = false;
            this._triggerHeavyCleaveStrike(z, eng, 1.0);
          } else if (z.guardStrikePending && z.attackAnim <= (z.attackDur || 0.46) * 0.42) {
            z.guardStrikePending = false;
            const tRef = z._swingTarget || p;
            if (Math.abs(tRef.x - z.x) <= z.attackRange + 14) {
              if (tRef === global.PropsSystem.convoyVan) global.PropsSystem.damageConvoyVan(z.damage, eng);
              else if (tRef === global.PropsSystem.generator) global.PropsSystem.damageGenerator(z.damage, eng);
              else if (tRef.following) global.PropsSystem.damageCivilian(tRef, z.damage, eng);
              else if (!tRef.isAlarmLure) global.PlayerSystem.damagePlayer(z.damage, eng);
            } else if (tRef === p) {
              // Player baited the heavy/shield zombie's swing and stepped back 1 step -> Guard Open!
              z.exposedTimer = 1.55;
              global.VfxSystem.spawnBurst(z.x + z.facing * 20, z.y - z.height * 0.65, '#38bdf8', 7, true);
            }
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
        let targetCiv = null;
        if (alarmLure) {
          targetObj = alarmLure;
          targetingLure = true;
        } else if (van && !z.isBoss && !z.isMiniBoss && Math.abs(van.x - z.x) < Math.abs(p.x - z.x) + 140) {
          targetObj = van;
          targetingVan = true;
        } else if (gen && !z.isBoss && !z.isMiniBoss && Math.abs(gen.x - z.x) < Math.abs(p.x - z.x) + 130) {
          targetObj = gen;
          targetingGen = true;
        } else if (global.PropsSystem && global.PropsSystem.civilians.length && !z.isBoss && !z.isMiniBoss) {
          for (let ci = 0; ci < global.PropsSystem.civilians.length; ci++) {
            const c = global.PropsSystem.civilians[ci];
            if (c.following && !c.rescued && !c.dead && Math.abs(c.x - z.x) < Math.abs(p.x - z.x) + 40) {
              targetObj = c;
              targetCiv = c;
              break;
            }
          }
        }

        const dx = targetObj.x - z.x;
        const dy = targetObj.y - z.y;
        const absDx = Math.abs(dx);
        const dir = dx >= 0 ? 1 : -1;
        if (z._bioBuffTimer > 0) z._bioBuffTimer = Math.max(0, z._bioBuffTimer - dt);
        if (z.sonicBoost > 0) z.sonicBoost = Math.max(0, z.sonicBoost - dt);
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
            global.VfxSystem.spawnRing(z.x, z.y - z.height * 0.72, 180, '#22d3ee');
          }
        }
        const slowFactor = (z.freezeTimer > 0 ? 0.32 : 1.0) * (z.legCrippled ? 0.56 : 1.0) * ((z.sonicBoost > 0 && z.type !== 'screamer') ? 1.45 : 1.0);

        if (z.stagger > 0) {
          z.stagger = Math.max(0, z.stagger - dt);
          if (z.stagger <= 0) z._feralDash = false;
          if (!z.isMiniBoss && !z.isBoss) {
            z.x += z.vx * dt;
            z.vx *= Math.pow(0.04, dt);
            z.x = Math.max(-380, Math.min(eng.worldWidth + 380, z.x));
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
          z.facing = dir;

          if (z.explodes && absDx <= z.attackRange - 4) {
            combat.killZombie(z, -dir, eng, false, { isExplosive: true });
            continue;
          }

          if (z.leaps) {
            z.leapCd -= dt;
            if (z.leapCd <= 0 && absDx < 260 && absDx > 95) {
              // Fast feral horizontal ground sprint burst — ZERO random vertical pogo jumping!
              z.leapCd = 3.6;
              z.jumpZ = 0;
              z.jumpVz = 0;
              z.vx = dir * 350;
              z.stagger = 0.26;
              z._feralDash = true;
              z._isMoving = true;
              z.animTime += dt * 2.4;
              global.EventBus.emit('enemy:attack', { type: 'leaper' });
              continue;
            }
          }

          const stopDist = targetingLure ? 48 : (z.attackRange - 6 + Math.min(26, (z.rankBias || 0) * 0.55));
          if (z._inMeleeRange) {
            if (absDx > stopDist + 22) z._inMeleeRange = false;
          } else if (absDx <= stopDist) {
            z._inMeleeRange = true;
          }

          if (z.ranged && absDx < z.attackRange && absDx > 135 && z.x > eng.cameraX + 30 && z.x < eng.cameraX + eng.viewWidth - 30) {
            if (z.attackTimer <= 0) {
              z.attackTimer = z.attackCd / slowFactor;
              z.attackDur = 0.32;
              z.attackAnim = 0.32;
              global.EventBus.emit('enemy:attack', { type: 'spitter' });
              combat.enemyProjectiles.push({
                x: z.x + dir * 28, y: z.y - 72, groundY: targetObj.y,
                vx: dir * 340, vy: -85, damage: z.damage, radius: 9, life: 2.3
              });
            }
          } else if (!z._inMeleeRange) {
            // Check if a front-rank ally in the same depth lane is already stopped right ahead -> form crisp ranks instead of 1-pixel pancake!
            let blockedAhead = false;
            let slowCrowd = 1.0;
            for (let qi = 0; qi < this.zombies.length; qi++) {
              const oz = this.zombies[qi];
              if (!oz || oz === z || oz._dead || oz.hp <= 0 || oz.facing !== dir) continue;
              const fwdGap = (oz.x - z.x) * dir;
              if (fwdGap > 1 && fwdGap < 50 && Math.abs((oz.depthJitter || 0) - (z.depthJitter || 0)) < 10) {
                if (!oz._isMoving && absDx <= z.attackRange + 54) {
                  blockedAhead = true;
                  break;
                }
                slowCrowd = Math.min(slowCrowd, 0.42);
              }
            }
            if (!blockedAhead) {
              z.x += dir * z.speed * slowFactor * slowCrowd * dt;
              z.animTime += dt * slowFactor * Math.max(0.65, (z.speed * slowCrowd) / 112);
              z._isMoving = true;
            } else {
              z.animTime += dt * slowFactor * 0.72;
            }
          } else {
            z.animTime += dt * slowFactor * 0.85;
            const isHeavyGuard = !!(z.hasShield || z.hasPotHelmet || z.armor > 0 || z.type === 'tank' || z.type === 'firefighter');
            if (z.attackTimer <= 0 && z.attackAnim <= 0) {
              z.attackTimer = z.attackCd / slowFactor;
              if (targetingLure) {
                z.attackDur = 0.36;
                z.attackAnim = 0.36;
              } else if (isHeavyGuard && targetObj === p) {
                // Windup swing so stepping back 1 step baits a whiff & opens Frontal Guard-Break!
                z.attackDur = 0.48;
                z.attackAnim = 0.48;
                z.guardStrikePending = true;
                z._swingTarget = targetObj;
                global.EventBus.emit('enemy:attack', { type: z.type });
              } else {
                z.attackDur = 0.36;
                z.attackAnim = 0.36;
                global.EventBus.emit('enemy:attack', { type: z.type });
                if (targetingVan) global.PropsSystem.damageConvoyVan(z.damage, eng);
                else if (targetingGen) global.PropsSystem.damageGenerator(z.damage, eng);
                else if (targetCiv) global.PropsSystem.damageCivilian(targetCiv, z.damage, eng);
                else global.PlayerSystem.damagePlayer(z.damage, eng);
              }
            }
          }
        }

        z.x = Math.max(-380, Math.min(eng.worldWidth + 380, z.x));
        z.y = (eng.groundY || eng.laneBottom) + (z.depthJitter || 0);
        const wantMove = z._isMoving ? 1 : 0;
        const wantAir = (z.jumpZ || 0) > 6 ? 1 : 0;
        z._moveBlend = (z._moveBlend === undefined ? wantMove : z._moveBlend + (wantMove - z._moveBlend) * Math.min(1, dt * 11.5));
        z._airBlend = (z._airBlend === undefined ? wantAir : z._airBlend + (wantAir - z._airBlend) * Math.min(1, dt * 14.0));
      }

      // Asymmetric 2.5D Horde Formation Solver:
      // 1) Bosses & Mini-Bosses push regular fodder aside so heavy silhouettes NEVER blur into a blob!
      // 2) Outward-biased push (75% away from hero, 25% inward) spreads packs into readable ranks without shoving front zombies inside the hero!
      const px = p ? p.x : 400;
      for (let i = 0; i < this.zombies.length; i++) {
        const a = this.zombies[i];
        if (!a || a._dead || a.hp <= 0) continue;
        const aHeavy = !!(a.isBoss || a.isMiniBoss);
        for (let j = i + 1; j < this.zombies.length; j++) {
          const b = this.zombies[j];
          if (!b || b._dead || b.hp <= 0) continue;
          const bHeavy = !!(b.isBoss || b.isMiniBoss);
          if (aHeavy && bHeavy) continue;

          const dx = b.x - a.x;
          const absD = Math.abs(dx);
          const sign = dx === 0 ? ((i % 2 === 0) ? 1 : -1) : (dx > 0 ? 1 : -1);

          if (aHeavy !== bHeavy) {
            const minBossSep = 74;
            if (absD < minBossSep) {
              const push = (minBossSep - absD) * 9.0 * dt;
              if (aHeavy) b.x = Math.max(-380, Math.min(eng.worldWidth + 380, b.x + sign * push));
              else a.x = Math.max(-380, Math.min(eng.worldWidth + 380, a.x - sign * push));
            }
            continue;
          }

          const dy = Math.abs((a.depthJitter || 0) - (b.depthJitter || 0));
          const sameLane = dy < 9.5;
          const minSep = sameLane
            ? Math.max(54, Math.min(82, (a.width + b.width) * 0.35))
            : Math.max(34, Math.min(52, (a.width + b.width) * 0.22));
          if (absD < minSep) {
            const totalPush = (minSep - absD) * (sameLane ? 9.5 : 5.5) * dt;
            const aCloser = Math.abs(a.x - px) < Math.abs(b.x - px);
            const wA = aCloser ? 0.24 : 0.76;
            const wB = 1.0 - wA;
            let nextAx = a.x - sign * totalPush * wA;
            let nextBx = b.x + sign * totalPush * wB;
            // Never shove a front-line zombie closer than 54px into the hero's body!
            if (Math.abs(nextAx - px) < 54 && Math.abs(nextAx - px) < Math.abs(a.x - px)) nextAx = a.x;
            if (Math.abs(nextBx - px) < 54 && Math.abs(nextBx - px) < Math.abs(b.x - px)) nextBx = b.x;
            a.x = Math.max(-380, Math.min(eng.worldWidth + 380, nextAx));
            b.x = Math.max(-380, Math.min(eng.worldWidth + 380, nextBx));
          }
        }
      }
    },

    _updateEliteAI(z, dt, dir, absDx, slowFactor, eng) {
      const p = eng.player;
      const combat = global.CombatSystem;
      const vfx = global.VfxSystem;
      const lang = global.I18n.getLang();
      z.eliteCd = (z.eliteCd === undefined ? 2.8 : z.eliteCd - dt);
      const onScreen = z.x > eng.cameraX - 40 && z.x < eng.cameraX + eng.viewWidth + 40;

      // 1. Chainsaw Executioner: Rev Telegraph -> High-Speed Multi-Slash Chainsaw Rush!
      if (z.eliteSkill === 'chainsaw_rush') {
        if (z.eliteState === 'rev') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.62;
          if (z.eliteTimer <= 0) {
            z.eliteState = 'rush';
            z.eliteTimer = 0.58;
            z.rushDir = z.facing;
            z._rushHitDone = false;
            global.EventBus.emit('enemy:attack', { type: 'tank' });
          }
          return;
        }
        if (z.eliteState === 'rush') {
          z.eliteTimer -= dt;
          z.x += (z.rushDir || dir) * z.speed * 2.95 * slowFactor * dt;
          z.animTime += dt * 2.4;
          z._isMoving = true;
          z.attackDur = 0.72;
          z.attackAnim = 0.46;
          if (!z._rushHitDone && Math.abs(p.x - z.x) <= z.attackRange + 16) {
            z._rushHitDone = true;
            global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.15), eng);
            vfx.spawnBurst(p.x, p.y - 95, '#fb923c', 12, true);
            eng.addShake(6.5, 0.18);
          }
          if (z.eliteTimer <= 0) {
            if (!z._rushHitDone) z.exposedTimer = 1.65;
            z.eliteState = null;
            z.eliteCd = 4.6;
            z.attackAnim = 0.22;
          }
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 125 && absDx < 460) {
          z.facing = dir;
          z.eliteState = 'rev';
          z.eliteTimer = 0.58;
          vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '⚙ РЁВ БЕНЗОПИЛЫ!' : '⚙ CHAINSAW REV!', '#fb923c', true);
          return;
        }
      }

      // 2. Plague Surgeon: Brew Telegraph -> 3-Flask Acid Fan + Ally Bio-Shield Pulse!
      if (z.eliteSkill === 'plague_alchemist') {
        if (z.eliteState === 'brew') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.58;
          if (z.eliteTimer <= 0) {
            z.eliteState = null;
            z.eliteCd = 4.8;
            z.attackAnim = 0.28;
            global.EventBus.emit('enemy:attack', { type: 'spitter' });
            for (let k = 0; k < 3; k++) {
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 36, y: z.y - 118, groundY: p.y,
                vx: z.facing * (230 + k * 95), vy: -145 - k * 28,
                damage: Math.round(z.damage * 0.85), radius: 10, life: 2.5
              });
            }
            // Bio-Shield & Mutagen Heal for up to 4 nearby non-boss allies!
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
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx < 540) {
          z.facing = dir;
          z.eliteState = 'brew';
          z.eliteTimer = 0.54;
          return;
        }
      }

      // 3. Z-Spec-Ops Commando: Red Laser Sight Telegraph -> High-Arc Incendiary Mortar!
      if (z.eliteSkill === 'laser_mortar') {
        if (z.eliteState === 'aim') {
          z.eliteTimer -= dt;
          z.attackDur = 0.72;
          z.attackAnim = 0.56;
          if (z.eliteTimer <= 0) {
            const startX = z.x + z.facing * 52;
            const startY = z.y - 122;
            const tx = z.mortarTargetX !== undefined ? z.mortarTargetX : p.x;
            const tFlight = 0.68;
            const vx = (tx - startX) / tFlight;
            const vy = ((p.y - startY) - 0.5 * 280 * tFlight * tFlight) / tFlight;
            combat.enemyProjectiles.push({
              x: startX, y: startY, groundY: p.y,
              vx: vx, vy: vy,
              damage: Math.round(z.damage * 1.15), radius: 12, life: 1.6,
              isIncendiaryMortar: true
            });
            vfx.spawnBurst(startX, startY, '#fb923c', 10, true);
            global.EventBus.emit('combat:explosion', { x: startX, y: startY });
            z.eliteState = null;
            z.eliteCd = 5.0;
            z.attackAnim = 0.25;
          }
          return;
        }
        if (onScreen && z.eliteCd <= 0 && z.attackAnim <= 0 && absDx > 155 && absDx < 620) {
          z.facing = dir;
          z.eliteState = 'aim';
          z.eliteTimer = 0.72;
          z.mortarTargetX = Math.max(80, Math.min(eng.worldWidth - 80, p.x));
          vfx.addText(z.x, z.y - z.height - 28, lang === 'ru' ? '🎯 ЗАХВАТ ЛАЗЕРОМ!' : '🎯 LASER LOCK!', '#f87171', true);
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
      const lang = global.I18n.getLang();
      z.abilityCd -= dt;

      if (!z.summonedHalf && z.hp < z.maxHp * 0.5 && (z.type === 'overlord' || z.type === 'warden')) {
        z.summonedHalf = true;
        global.EventBus.emit('enemy:boss_spawned', { bossId: z.type });
        this.spawnZombie('runner', eng.dayConfig ? eng.dayConfig.hpScale * 0.8 : 1.4, eng);
        this.spawnZombie('scientist', eng.dayConfig ? eng.dayConfig.hpScale * 0.8 : 1.4, eng);
      }

      if (z.state === 'windup') {
        z.stateTimer -= dt;
        z.attackDur = 0.80;
        z.attackAnim = 0.68;
        if (z.stateTimer <= 0) {
          z._skillCycle = ((z._skillCycle || 0) + 1);
          const useSignature = (z._skillCycle % 2 === 1);
          const ab = z.ability || 'cleaveCharge';

          if (ab === 'acidBarrage' || (ab === 'hybrid' && z._skillCycle % 3 === 1)) {
            z.state = 'chase';
            z.abilityCd = 4.6;
            z.attackAnim = 0.35;
            global.EventBus.emit('enemy:attack', { type: 'spitter' });
            for (let k = 0; k < 4; k++) {
              combat.enemyProjectiles.push({
                x: z.x + z.facing * 42, y: z.y - 115, groundY: eng.player.y,
                vx: z.facing * (260 + k * 85), vy: -155 - k * 25,
                damage: Math.round(z.damage * 0.72), radius: 11, life: 2.6
              });
            }
          } else if (useSignature && (ab === 'cleaverThrow' || (ab === 'hybrid' && z._skillCycle % 3 === 2))) {
            // Butcher / Alpha Butcher Signature: Hurls a heavy spinning meat-cleaver horizontally down the street!
            z.state = 'chase';
            z.abilityCd = 4.4;
            z.attackAnim = 0.32;
            global.EventBus.emit('enemy:attack', { type: 'tank' });
            vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🪓 БРОСОК ТЕСАКА!' : '🪓 CLEAVER HURL!', '#fb923c', true);
            combat.enemyProjectiles.push({
              x: z.x + z.facing * 68, y: z.y - 112, groundY: eng.player.y + 80,
              vx: z.facing * 540, vy: -18,
              noGravity: true, isSpinningCleaver: true, rot: 0,
              damage: Math.round(z.damage * 0.92), radius: 22, life: 1.55
            });
          } else if (useSignature && ab === 'flameWave') {
            // Fire Chief Signature: Rolling 3-patch napalm ground wave erupting forward!
            z.state = 'chase';
            z.abilityCd = 4.8;
            z.attackAnim = 0.34;
            eng.addShake(8.0, 0.22);
            global.EventBus.emit('combat:explosion', { x: z.x + z.facing * 90, y: z.y });
            vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '🔥 ОГНЕННЫЙ ВАЛ!' : '🔥 FLAME WAVE!', '#f97316', true);
            for (let fw = 1; fw <= 3; fw++) {
              const fx = Math.max(80, Math.min(eng.worldWidth - 80, z.x + z.facing * (115 * fw)));
              vfx.spawnRing(fx, z.y - 12, 95, '#f97316');
              if (global.PropsSystem && global.PropsSystem.fires) {
                global.PropsSystem.fires.push({
                  x: fx, y: z.y + 2, halfW: 68,
                  life: 4.0, maxLife: 4.0
                });
              }
              if (Math.abs(eng.player.x - fx) < 62) {
                global.PlayerSystem.damagePlayer(Math.round(z.damage * 0.78), eng);
              }
            }
          } else if (useSignature && ab === 'shockVolley') {
            // Warden / General Z Signature: 2-round arcing incendiary/concussion mortar barrage!
            z.state = 'chase';
            z.abilityCd = 4.8;
            z.attackAnim = 0.34;
            global.EventBus.emit('combat:explosion', { x: z.x + z.facing * 50, y: z.y - 120 });
            vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '💣 КАССЕТНЫЙ ЗАЛП!' : '💣 MORTAR VOLLEY!', '#38bdf8', true);
            for (let m = 0; m < 2; m++) {
              const tx = Math.max(90, Math.min(eng.worldWidth - 90, eng.player.x + (m === 0 ? -45 : 85) * z.facing));
              const startX = z.x + z.facing * 56;
              const startY = z.y - 135;
              const tF = 0.72 + m * 0.12;
              combat.enemyProjectiles.push({
                x: startX, y: startY, groundY: eng.player.y,
                vx: (tx - startX) / tF,
                vy: ((eng.player.y - startY) - 0.5 * 280 * tF * tF) / tF,
                damage: Math.round(z.damage * 0.85), radius: 13, life: 1.7,
                isIncendiaryMortar: true
              });
            }
          } else if (useSignature && (ab === 'seismicSlam' || ab === 'hybrid')) {
            // Juggernaut / Behemoth Signature: Seismic Ground-Shockwave Slam!
            z.state = 'chase';
            z.abilityCd = 4.6;
            z.attackAnim = 0.34;
            eng.addShake(12.5, 0.28);
            global.EventBus.emit('combat:explosion', { x: z.x + z.facing * 75, y: z.y });
            vfx.addText(z.x, z.y - z.height * 0.82, lang === 'ru' ? '⚡ СЕЙСМИЧЕСКИЙ УДАР!' : '⚡ SEISMIC SLAM!', '#facc15', true);
            for (let sw = 1; sw <= 3; sw++) {
              const sx = z.x + z.facing * (110 * sw);
              vfx.spawnRing(sx, z.y - 10, 90 + sw * 18, sw === 1 ? '#fef08a' : '#ef4444');
              vfx.spawnDust(sx, z.y + 4, 0, 14);
            }
            if (Math.abs(eng.player.x - (z.x + z.facing * 190)) <= 195) {
              global.PlayerSystem.damagePlayer(Math.round(z.damage * 1.05), eng);
            } else if (!z.prologueUnkillable) {
              z.exposedTimer = 1.25;
            }
          } else {
            z.state = 'charge';
            z.stateTimer = 0.68;
            z.chargeDir = z.facing;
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
        z.attackAnim = 0.55; // Cleaver raised while charging!
        if (Math.abs(eng.player.x - z.x) < z.width * 0.62) {
          z.state = 'chase';
          z.abilityCd = 4.5;
          z.attackDur = 0.80;
          z.attackAnim = 0.34; // Slam cleaver down on impact!
          this._triggerHeavyCleaveStrike(z, eng, 1.25);
        } else if (z.stateTimer <= 0) {
          z.state = 'chase';
          z.abilityCd = 4.2;
          z.attackDur = 0.80;
          z.attackAnim = 0.34;
          this._triggerHeavyCleaveStrike(z, eng, 1.0);
        }
        return;
      }

      if (z.attackAnim <= 0) z.facing = dir;
      if (z.abilityCd <= 0 && z.attackAnim <= 0 && absDx < 520 && absDx > 165) {
        z.state = 'windup';
        z.stateTimer = 0.68;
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
