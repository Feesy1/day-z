(function (global) {
  'use strict';

  const tacticalDropSpeed = 280;

  // Walk-Pickup Supply Crates (NEVER block bullets!), Fuel Barrels, Viral Bio-Nests & Airstrike!
  const PropsSystem = {
    barrels: [],
    streetHazards: [],
    crates: [],
    nests: [],
    bioCases: [],
    bioCasesCollected: 0,
    carryingBioCase: false,
    bioCasesDelivered: false,
    bioDropZoneX: 320,
    acidPools: [],
    fires: [],
    shockZones: [],
    generator: null,
    convoyVan: null,
    airstrikes: [],
    buffDrops: [],
    companion: null,
    crateTimer: 26,
    dmgBoostTimer: 0,
    speedTimer: 0,
    shieldTimer: 0,
    tutorial: null,

    reset() {
      this.barrels = [];
      this.streetHazards = [];
      this.crates = [];
      this.nests = [];
      this.bioCases = [];
      this.bioCasesCollected = 0;
      this.carryingBioCase = false;
      this.bioCasesDelivered = false;
      this.bioDropZoneX = 320;
      this.acidPools = [];
      this.fires = [];
      this.shockZones = [];
      this.generator = null;
      this.convoyVan = null;
      this.airstrikes = [];
      this.buffDrops = [];
      this.companion = null;
      this.crateTimer = 38;
      this.dmgBoostTimer = 0;
      this.speedTimer = 0;
      this.shieldTimer = 0;
      this.tutorial = null;
    },

    setupForMission(eng) {
      this.reset();
      const gy = eng.groundY || eng.laneBottom;

      // 0. Viral Bio-Cocoons ('purge_nests') placed FIRST so explosive barrels NEVER spawn next to cocoons!
      if (eng.dayConfig && eng.dayConfig.type === 'purge_nests') {
        const nCount = Math.max(2, eng.dayConfig.target || 3);
        const nestHp = Math.round(280 * (eng.dayConfig.hpScale || 1) * (1 + (eng.dayConfig.day || 1) * 0.06));
        for (let i = 0; i < nCount; i++) {
          const nx = 680 + ((eng.worldWidth - 980) / Math.max(1, nCount - 1)) * i;
          this.nests.push({
            id: i,
            x: nx, y: gy + 4,
            hp: nestHp, maxHp: nestHp,
            hitFlash: 0, spawnCd: 5.5 + i * 1.4,
            pulsePhase: i * 1.7,
            destroyed: false
          });
        }
      }

      const tooCloseToNest = (px) => {
        for (let ni = 0; ni < this.nests.length; ni++) {
          if (Math.abs(px - this.nests[ni].x) < 390) return true;
        }
        return false;
      };

      this._minGenX = 0;
      this._maxGenX = eng.worldWidth || 5800;
      this._genChunkSeq = 0;

      // 1. Place Exploding Fuel Barrels across the spacious arena (strictly >= 390px away from any Bio-Cocoon!)
      const allowBarrels = !eng.dayConfig || eng.dayConfig.allowBarrels !== false;
      if (eng.mode === 'prologue') {
        const barXs = [620, 880, 1120, 1620, 1880, 2180, 2520, 2860, 3220];
        for (let i = 0; i < barXs.length; i++) {
          this.barrels.push({ uid: 'pbar_' + i, x: barXs[i], y: gy + 2, hp: 36, maxHp: 36, hitFlash: 0, exploded: false });
        }
        const fireXs = [520, 1020, 1740, 2320, 2980];
        for (let i = 0; i < fireXs.length; i++) {
          this.fires.push({ x: fireXs[i], y: gy + 2, life: 99, maxLife: 99 });
        }
      } else if (allowBarrels) {
        const traps = eng.mode === 'campaign' && eng.dayConfig?.traps;
        const origin = traps?.centered ? eng.worldWidth * 0.5 : 0;
        // Scale authored gaps with the first and last cocoon on ultrawide screens.
        const trapX = this.nests.length && traps
          ? x => 680 + (x - 680) * (eng.worldWidth - 980) / (eng.dayConfig.arenaWidth - 980)
          : x => origin + x;
        const count = traps ? traps.drums.length : Math.max(2, Math.min(4, Math.floor(eng.worldWidth / 1250)));
        for (let i = 0; i < count; i++) {
          let bx = traps ? trapX(traps.drums[i]) : 440 + ((eng.worldWidth - 880) / Math.max(1, count - 1)) * i + (Math.random() - 0.5) * 80;
          if (Math.abs(bx - eng.player.x) < 220) continue;
          if (tooCloseToNest(bx)) {
            bx = (bx + 410 < eng.worldWidth - 280) ? (bx + 410) : (bx - 410);
          }
          if (bx < 280 || bx > eng.worldWidth - 280 || tooCloseToNest(bx)) continue;
          this.barrels.push({
            uid: 'barrel_' + i,
            x: bx, y: gy + 2, hp: 42, maxHp: 42, hitFlash: 0, exploded: false
          });
        }

        // 1b. Environment-Coherent Outdoor Curb Vehicles ONLY:
        // - Outdoor streets/bridges/piers ('suburbs', 'downtown', 'overpass', 'docks', 'quarantine'): full-scale Police Alarm Cars & Fuel Tankers parked along the rear curb!
        // - Indoor halls/tunnels/labs: NO street vehicles and NO shock_junction boxes!
        const biomeDef = (global.GameData && global.GameData.BIOMES) ? global.GameData.BIOMES[eng.biomeKey] : null;
        const isIndoor = !!(biomeDef && biomeDef.indoor) || !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
        if (!isIndoor) {
          const hazKinds = ['alarm_car', 'fuel_tank'];
          const alarms = traps?.alarms || [];
          const tanks = traps?.tanks || [];
          const hCount = traps ? alarms.length + tanks.length : Math.max(2, Math.min(3, Math.floor(eng.worldWidth / 1550)));
          const dayOff = eng.dayConfig ? (eng.dayConfig.day + (eng.dayConfig.slot || 0)) : 0;
          for (let i = 0; i < hCount; i++) {
            const alarm = i < alarms.length;
            let hx = traps ? trapX(alarm ? alarms[i] : tanks[i - alarms.length]) : 740 + ((eng.worldWidth - 1420) / Math.max(1, hCount - 1)) * i + (Math.random() - 0.5) * 70;
            if (Math.abs(hx - eng.player.x) < 250) hx += (hx >= eng.player.x ? 230 : -230);
            hx = Math.max(400, Math.min(eng.worldWidth - 400, hx));
            for (let bi = 0; bi < this.barrels.length; bi++) {
              if (Math.abs(this.barrels[bi].x - hx) < 230) {
                hx = Math.min(eng.worldWidth - 380, hx + 240);
              }
            }
            if (tooCloseToNest(hx)) continue;
            const kind = traps ? (alarm ? 'alarm_car' : 'fuel_tank') : hazKinds[(i + dayOff) % hazKinds.length];
            const maxHp = kind === 'fuel_tank' ? 52 : 36;
            this.streetHazards.push({
              uid: 'haz_' + i,
              kind: kind,
              x: hx,
              y: gy - 18,
              hp: maxHp,
              maxHp: maxHp,
              hitFlash: 0,
              triggered: false,
              exploded: false,
              alarmTimer: 0,
              rechargeCd: 0,
              isAlarmLure: false
            });
          }
        }
      }

      // 2. Supply Crates parachute in periodically during combat (no pre-spawned clutter at start!)
      this.crateTimer = 36 + Math.random() * 12;

      // 3b. Bio-Vaccine Case 1-by-1 Relay Extraction ('bio_retrieval' missions: unlock ONE deeper case after each return!)
      if (eng.dayConfig && eng.dayConfig.type === 'bio_retrieval') {
        const cCount = Math.max(2, eng.dayConfig.target || 3);
        this.bioDropZoneX = 300;
        this.carryingBioCase = false;
        for (let i = 0; i < cCount; i++) {
          const cx = eng.dayConfig.day === 2 ? (i ? 2380 : 1040)
            : 1120 + ((eng.worldWidth - 1480) / Math.max(1, cCount - 1)) * i;
          this.bioCases.push({
            id: i,
            x: cx,
            y: gy + 2,
            unlocked: (i === 0),
            collected: false,
            pulsePhase: i * 1.4
          });
        }
      }

      // 4. Defend Mission: Armored Generator
      if (eng.dayConfig && eng.dayConfig.type === 'defend') {
        const maxHp = Math.round(520 * (1 + eng.dayConfig.day * 0.08));
        this.generator = { x: eng.worldWidth * 0.5, y: gy, hp: maxHp, maxHp: maxHp, hitFlash: 0 };
      }

      // 4b. Convoy Mission: Heavy Armored Survivor Ram-Van!
      if (eng.dayConfig && eng.dayConfig.type === 'convoy') {
        const vanHp = Math.round(680 * (1 + (eng.dayConfig.day || 1) * 0.08));
        const vanGoalX = Math.min(eng.evacX - 60, 380 + (eng.dayConfig.target || 2600));
        this.convoyVan = {
          x: 380, y: gy + 4, targetX: vanGoalX,
          hp: vanHp, maxHp: vanHp,
          speed: 102, curSpeed: 0, pitch: 0, suspPhase: 0, dustCd: 0,
          moving: false, blocked: false, delivered: false,
          dropTimer: 10.5, wheelRot: 0, hitFlash: 0
        };
      }

      // 6. Cyber-Hound Companion if owned
      if (global.SaveManager.state.hasCyberDog) {
        this.companion = {
          x: eng.player.x - 85,
          y: gy + 3,
          facing: 1,
          walkDistance: 0,
          moveBlend: 0,
          biteCd: 0,
          bitePhase: 0,
          lungeTimer: 0
        };
      }
    },

    damageNest(nest, dmg, eng) {
      if (!nest || nest.destroyed) return;
      nest.hp -= dmg;
      nest.hitFlash = 0.08;
      const vfx = global.VfxSystem;
      vfx.spawnBloodSpray(nest.x, nest.y - 54, Math.random() < 0.5 ? 1 : -1, '#e11d48', 8, 0.9);
      if (nest.hp <= 0) {
        nest.destroyed = true;
        eng.nestsDestroyed = (eng.nestsDestroyed || 0) + 1;
        vfx.addBloodBurst(nest.x, nest.y - 52, 1, 96, '#e11d48');
        vfx.spawnBurst(nest.x, nest.y - 56, '#84cc16', 22, true);
        vfx.spawnGibs(nest.x, nest.y - 54, '#e11d48', 16, 1, eng.laneTop, eng.laneBottom);
        vfx.addDecal(nest.x, nest.y + 4, 96, 'splat', 'rgba(190, 24, 93, 0.88)');
        eng.addShake(7.5, 0.22);
        global.EventBus.emit('combat:cocoon_burst', { x: nest.x, y: nest.y });

        // Hatch 3–4 slimy brood zombies bursting straight out of the ruptured Bio-Cocoon!
        if (global.EnemySystem && global.EnemySystem.spawnZombieAt) {
          const dayNum = (eng.dayConfig && eng.dayConfig.day) ? eng.dayConfig.day : 2;
          const hpSc = (eng.dayConfig && eng.dayConfig.hpScale) ? (eng.dayConfig.hpScale * 0.82) : 0.85;
          const broodTypes = dayNum >= 5
            ? ['walker', 'runner', 'spitter', 'walker']
            : ['walker', 'runner', 'walker'];
          const hatchCnt = dayNum >= 6 ? 4 : 3;
          for (let hi = 0; hi < hatchCnt; hi++) {
            const side = (hi % 2 === 0) ? -1 : 1;
            const hx = Math.max(80, Math.min(eng.worldWidth - 80, nest.x + side * (26 + hi * 22)));
            global.EnemySystem.spawnZombieAt(hx, broodTypes[hi % broodTypes.length], hpSc, eng);
            const hz = global.EnemySystem.zombies[global.EnemySystem.zombies.length - 1];
            if (hz) {
              hz.vx = side * (160 + hi * 35);
              hz.stagger = 0.22;
            }
          }
          vfx.addText(
            nest.x,
            nest.y - 170,
            global.I18n.getLang() === 'ru' ? '☣ ВЫЛУПИЛАСЬ СТАЯ!' : '☣ BROOD HATCHED!',
            '#a3e635',
            true
          );
        }

        const cashBonus = 240 + (eng.dayConfig ? eng.dayConfig.day * 22 : 60);
        eng.lootCash += cashBonus;
        vfx.addText(nest.x, nest.y - 135, '+' + cashBonus + '$', '#facc15', true);
        global.EventBus.emit('mission:banner', {
          text: (global.I18n.getLang() === 'ru' ? 'КОКОН УНИЧТОЖЕН! (' : 'BIO-NEST DESTROYED! (') + eng.nestsDestroyed + '/' + (eng.dayConfig ? eng.dayConfig.target : 1) + ')'
        });
      }
    },

    addAcidPool(x, y, radius) {
      this.acidPools.push({ x: x, y: y, r: radius || 42, life: 6.0, maxLife: 6.0, dmgCd: 0 });
      if (this.acidPools.length > 10) this.acidPools.shift();
      return this.acidPools[this.acidPools.length-1];
    },

    spawnBuffDrop(x, y, forcedKind) {
      const types = ['power', 'speed', 'shield', 'heal'];
      const kind = forcedKind || types[Math.floor(Math.random() * types.length)];
      this.buffDrops.push({ x: x, y: y, kind: kind, life: 16 });
    },

    _launchFreeAirstrike(eng) {
      const gy = eng.groundY || eng.laneBottom;
      const biomeDef = (global.GameData && global.GameData.BIOMES) ? global.GameData.BIOMES[eng.biomeKey] : null;
      const isIndoor = !!(biomeDef && biomeDef.indoor) || !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
      const startX = Math.max(-180, eng.cameraX - (isIndoor ? 120 : 380));
      const endX = Math.min(eng.worldWidth + 420, eng.cameraX + eng.viewWidth + (isIndoor ? 180 : 420));
      this.airstrikes.push({
        x: startX,
        y: isIndoor ? Math.max(54, Math.floor(eng.viewHeight * 0.08)) : Math.max(92, Math.floor(eng.viewHeight * 0.17)),
        endX: endX,
        speed: isIndoor ? 1080 : 920,
        dropCd: 0.11,
        bombs: [],
        groundY: gy,
        isIndoorOverload: isIndoor
      });
      const lang = global.I18n.getLang();
      global.EventBus.emit('mission:banner', {
        text: isIndoor
          ? (lang === 'ru' ? '⚡ ПЕРЕГРУЗКА СЕТИ СЕКТОРА!' : '⚡ SECTOR GRID OVERLOAD!')
          : (lang === 'ru' ? 'АВИАУДАР!' : 'AIR STRIKE!')
      });
      global.EventBus.emit('player:mech_drop', { isAirstrike: !isIndoor });
    },

    callAirstrike(eng) {
      const save = global.SaveManager;
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      if (eng.mode === 'prologue' && eng.prologueAirstrikes > 0) {
        eng.prologueAirstrikes -= 1;
        this._launchFreeAirstrike(eng);
        if (eng.onHudUpdate) eng.onHudUpdate(true);
        return;
      }
      if (save.state.airstrikes <= 0) {
        global.VfxSystem.addText(p.x, p.y - 210, global.I18n.getLang() === 'ru' ? 'Нет авиаударов!' : 'No airstrikes!', '#ff8089', false);
        return;
      }
      save.state.airstrikes -= 1;
      save.save();
      this._launchFreeAirstrike(eng);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    useShieldPotion(eng) {
      const save = global.SaveManager;
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      if (save.state.shieldPotions <= 0) {
        global.VfxSystem.addText(p.x, p.y - 210, global.I18n.getLang() === 'ru' ? 'Нет щитов!' : 'No shields!', '#ff8089', false);
        return;
      }
      save.state.shieldPotions -= 1;
      save.save();
      this.shieldTimer = 14.0;
      global.EventBus.emit('player:healed', { amount: 0 });
      global.VfxSystem.spawnRing(p.x, p.y - 110, 140, '#facc15');
      global.VfxSystem.addText(p.x, p.y - 220, global.I18n.t('calloutShield'), '#facc15', true);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    // Long shots should not expend an unseen trap around the next corner.
    // The ram still makes physical contact when Alex lags behind the convoy.
    _trapOffscreen(x, halfWidth, eng) {
      return eng.mode === 'campaign' && !eng.shore &&
        (x + halfWidth < eng.cameraX || x - halfWidth > eng.cameraX + eng.viewWidth);
    },

    damageBarrel(barrel, dmg, eng, ram = false) {
      if (barrel.exploded || (!ram && this._trapOffscreen(barrel.x, 35, eng))) return;
      barrel.hp -= dmg;
      barrel.hitFlash = 0.08;
      global.VfxSystem.spawnBurst(barrel.x, barrel.y - 42, '#fbbf24', 6, true);
      if (barrel.hp <= 0) {
        barrel.exploded = true;
        const idx = this.barrels.indexOf(barrel);
        if (idx !== -1) this.barrels.splice(idx, 1);
        if (barrel.pier && eng.shore) return global.Shore.blast(eng,barrel);
        const blastDmg = Math.round(380 * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.1)));
        global.CombatSystem.triggerExplosion(barrel.x, barrel.y - 40, 240, blastDmg, false, '#f97316', { isExplosive: true, isBarrel: true }, eng);
        global.VfxSystem.addText(barrel.x, barrel.y - 108, global.I18n.t('calloutBoom'), '#facc15', true);
      }
    },

    damageStreetHazard(haz, dmg, eng) {
      if (!haz || haz.triggered || haz.exploded || this._trapOffscreen(haz.x, 115, eng)) return false;
      haz.hp -= dmg;
      haz.hitFlash = 0.08;
      const vfx = global.VfxSystem;
      const lang = global.I18n.getLang();
      vfx.spawnBurst(haz.x, haz.y - 52, haz.kind === 'shock_junction' ? '#38bdf8' : '#fbbf24', 6, true);
      if (haz.hp > 0) return true;

      const gy = eng.groundY || eng.laneBottom;
      const daySc = 1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.10);
      if (haz.kind === 'fuel_tank') {
        haz.triggered = true;
        haz.exploded = true;
        global.CombatSystem.triggerExplosion(haz.x, gy - 32, 155, Math.round(190 * daySc), false, '#f97316', { isExplosive: true, isBarrel: true }, eng);
        this.fires.push({
          x: haz.x, y: gy + 2, halfW: 165,
          life: 6.5, maxLife: 6.5, tickCd: 0.05,
          dps: Math.round(48 * daySc)
        });
        vfx.addText(haz.x, haz.y - 155, lang === 'ru' ? 'ОГНЕННАЯ ПОЛОСА!' : 'NAPALM STRIP!', '#fb923c', true);
      } else if (haz.kind === 'alarm_car') {
        this._triggerAlarmCar(haz, eng);
      }
      return true;
    },

    _triggerAlarmCar(haz, eng) {
      if (!haz || haz.triggered || haz.exploded) return;
      haz.triggered = true;
      haz.alarmTimer = 5.5;
      haz.isAlarmLure = true;
      global.VfxSystem.spawnRing(haz.x, haz.y - 72, 210, '#f43f5e');
      if (global.EventBus) global.EventBus.emit('combat:pot_clang', {});
    },

    getActiveAlarmLure(zx) {
      let best = null, bestD = 470;
      for (let i = 0; i < this.streetHazards.length; i++) {
        const h = this.streetHazards[i];
        if (h && h.kind === 'alarm_car' && h.triggered && !h.exploded && h.alarmTimer > 0) {
          const d = Math.abs(h.x - zx);
          if (d < bestD) { bestD = d; best = h; }
        }
      }
      return best;
    },

    // Airdrops should land on the stretch the player can actually reach.
    _supplyX(eng, offset) {
      const p = eng.player;
      if (eng.mode !== 'campaign') return p.x + offset;
      let min = 120, max = eng.worldWidth - 120;
      if (eng.dayConfig?.type === 'subway_train') {
        min = 430;
        max = eng.worldWidth - 440;
      } else if (eng.dayConfig?.missionId === 'd2_m0') {
        min = 250;
        max = (this.bioCases[this.bioCasesCollected]?.x || 2380) + 60;
      } else if (eng.dayConfig?.type === 'reach') {
        max = Math.min(max, eng.evacX - 100);
      }
      let x = p.x + offset;
      if (x < min || x > max) x = p.x - offset;
      // Cases and cocoons render over a crate. Prefer the far side along
      // the player's path so a runner can still intercept the parachute.
      x = Math.max(min, Math.min(max, x));
      const nest = this.nests.find(n => !n.destroyed && Math.abs(n.x - x) < 170);
      const obstacle = nest || this.bioCases.find(c => c.unlocked && !c.collected && Math.abs(c.x - x) < 100);
      if (obstacle) {
        const shift = (offset < 0 ? -1 : 1) * (nest ? 170 : 100);
        x = obstacle.x + shift;
        if (x < min || x > max) x = obstacle.x - shift;
      }
      return Math.max(min, Math.min(max, x));
    },

    dropOverdriveCrate(eng) {
      const p = eng.player;
      if (!p) return;
      const gy = eng.groundY || eng.laneBottom;
      // Lead a running survivor by one chute descent, plus a frame to collect.
      const height = 320;
      const speed = Math.abs(p.vx || 0);
      const nextCase = this.bioCases.length && !this.carryingBioCase;
      const dir = nextCase ? 1 : (speed > 50 ? Math.sign(p.vx) : p.facing);
      const lead = Math.max(150, Math.min(600, speed * (height / tacticalDropSpeed + 0.06)));
      const cx = this._supplyX(eng, dir * lead);
      this.crates.push({
        x: cx, y: gy + 2, airY: -height, landed: false,
        isOverdrive: false, isTacticalSupply: true,
        hp: 1, maxHp: 1, hitFlash: 0, life: 26
      });
      const lang = global.I18n.getLang();
      global.EventBus.emit('mission:banner', {
        text: lang === 'ru' ? 'АТАКА С ДВУХ СТОРОН! ЛОВИ ГРУЗ!' : 'BOTH FLANKS! GRAB THE SUPPLIES!'
      });
    },

    // Kept as no-op for backward safety — crates are walk-to-collect ONLY!
    damageCrate() {},

    openCrate(crate, eng) {
      const idx = this.crates.indexOf(crate);
      if (idx === -1) return;
      this.crates.splice(idx, 1);
      if (eng.runLoot) eng.runLoot.crates++;
      const vfx = global.VfxSystem;
      global.EventBus.emit('pickup:collected', { type: 'gem' });
      const p = eng.player;
      if (crate.isTacticalSupply || crate.isOverdrive) {
        // Refill ammo for YOUR OWN equipped weapons + heal + shield (NEVER forcibly swaps away player's chosen gun!)
        vfx.spawnBurst(crate.x, crate.y - 40, '#facc15', 16, true);
        let restocked = false;
        if (p && p.equipped && global.SaveManager) {
          p.equipped.forEach((wid) => {
            const ws = global.GameData.getWeaponStats(wid);
            if (ws && !ws.infiniteAmmo) {
              restocked = true;
              const add = Math.max(ws.magSize || 20, ws.ammoPackSize || 30);
              const stock = p.trialAmmo?.[wid] !== undefined ? p.trialAmmo : global.SaveManager.state.ammo;
              stock[wid] = (stock[wid] || 0) + add;
              p.mags[wid] = ws.magSize;
            }
          });
          p.reloading = false;
          p.reloadTimer = 0;
          p._activeReloadTried = false;
        }
        // A pistol-only loadout cannot use cartridges. Give it a short attack window.
        if (!restocked) this.dmgBoostTimer = Math.max(this.dmgBoostTimer, 6);
        const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.35 * (p.stats?.healMult || 1)));
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.shieldTimer = Math.max(this.shieldTimer, 8.0);
        const lang = global.I18n.getLang();
        const hOffC = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 156 : 224;
        const label = restocked
          ? (lang === 'ru' ? 'БОЕЗАПАС + ЩИТ!' : 'AMMO + SHIELD!')
          : (lang === 'ru' ? 'УРОН + ЩИТ!' : 'POWER + SHIELD!');
        vfx.addText(p.x, p.y - hOffC, label, '#fde047', true);
        if (eng.onHudUpdate) eng.onHudUpdate(true);
        return;
      }
      vfx.spawnBurst(crate.x, crate.y - 32, '#f59e0b', 10, false);

      // Directly grant combat boost or heal on walk-over (zero consumable button bloat!)
      const hOffB = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 152 : 218;
      const roll = Math.random();
      if (roll < 0.38 || (roll >= 0.70 && p.hp >= p.maxHp)) {
        this.dmgBoostTimer = 9.0;
        vfx.addText(p.x, p.y - hOffB, global.I18n.t('calloutPower'), '#ef4444', true);
      } else if (roll < 0.70) {
        this.speedTimer = 9.0;
        vfx.addText(p.x, p.y - hOffB, global.I18n.t('calloutSpeed'), '#38bdf8', true);
      } else {
        const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.35 * (p.stats?.healMult || 1)));
        p.hp = Math.min(p.maxHp, p.hp + heal);
        vfx.addText(p.x, p.y - hOffB, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
          kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
        });
      }
    },

    damageGenerator(amount, eng) {
      if (!this.generator || eng.ended) return;
      this.generator.hp = Math.max(0, this.generator.hp - amount);
      this.generator.hitFlash = 0.1;
      global.VfxSystem.spawnBurst(this.generator.x, this.generator.y - 62, '#38bdf8', 8, true);
      global.VfxSystem.addText(this.generator.x, this.generator.y - 148, '-' + amount, '#ff6b77', false);
      if (this.generator.hp <= 0) {
        global.CombatSystem.triggerExplosion(this.generator.x, this.generator.y - 54, 190, 0, false, '#38bdf8', null, eng);
        eng.endMission(false);
      }
    },

    damageConvoyVan(amount, eng) {
      const v = this.convoyVan;
      if (!v || v.delivered || eng.ended) return;
      v.hp = Math.max(0, v.hp - amount);
      v.hitFlash = 0.10;
      global.VfxSystem.spawnBurst(v.x + 60, v.y - 75, '#facc15', 7, true);
      if (v.hp <= 0) {
        global.CombatSystem.triggerExplosion(v.x, v.y - 65, 230, 0, false, '#f97316', null, eng);
        eng.endMission(false);
      }
    },


    update(dt, eng) {
      const p = eng.player;
      const gy = eng.groundY || eng.laneBottom;
      if (this.dmgBoostTimer > 0) this.dmgBoostTimer = Math.max(0, this.dmgBoostTimer - dt);
      if (this.speedTimer > 0) this.speedTimer = Math.max(0, this.speedTimer - dt);
      if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
      if (this.generator && this.generator.hitFlash > 0) this.generator.hitFlash -= dt;

      // Armored Convoy Van realistic acceleration, braking suspension, wheel rotation & supply toss!
      if (this.convoyVan && !this.convoyVan.delivered) {
        const v = this.convoyVan;
        v.y = gy + 4;
        if (v.hitFlash > 0) v.hitFlash -= dt;
        const zs = global.EnemySystem.zombies;
        let blocking = 0;
        for (let i = 0; i < zs.length; i++) {
          const d = zs[i].x - v.x;
          if (d > -198 && d < 256) blocking++;
        }
        v.blocked = blocking >= 2;
        const playerNear = Math.abs(p.x - v.x) < 680;
        v.needsEscort = !playerNear;
        const prevSpeed = v.curSpeed || 0;
        const wantRoll = !v.blocked && playerNear;
        const targetSpd = wantRoll ? v.speed : 0;
        if (v.curSpeed < targetSpd) {
          v.curSpeed = Math.min(targetSpd, v.curSpeed + 145 * dt);
        } else if (v.curSpeed > targetSpd) {
          v.curSpeed = Math.max(0, v.curSpeed - (v.blocked ? 290 : 185) * dt);
        }
        const accel = (v.curSpeed - prevSpeed) / Math.max(0.008, dt);
        // Pitch nose-up slightly under throttle (-rad), nose-dive forward when braking against zombies (+rad)
        const targetPitch = Math.max(-0.022, Math.min(0.032, -accel * 0.00011));
        v.pitch = (v.pitch || 0) + (targetPitch - (v.pitch || 0)) * Math.min(1, dt * 10);

        if (v.curSpeed > 2) {
          v.moving = true;
          const dx = v.curSpeed * dt;
          v.x += dx;
          // The ram can clear a drum at the cost of momentum. Shooting first
          // preserves the van's speed and lets the player choose when it blows.
          for (let i = this.barrels.length - 1; i >= 0; i--) {
            const bar = this.barrels[i];
            const gap = bar.x - v.x;
            if (gap > 0 && gap <= 272 && !bar.exploded) {
              v.curSpeed *= 0.48;
              v.pitch = 0.026;
              this.damageBarrel(bar, bar.hp, eng, true);
              break;
            }
          }
          // Exact physical wheel rotation without slip (tire outer radius = 56px at dh=298)
          v.wheelRot = (v.wheelRot || 0) + dx / 48;
          v.suspPhase = (v.suspPhase || 0) + dx * 0.045;
          v.dustCd = (v.dustCd || 0) - dt;
          if (v.dustCd <= 0 && global.VfxSystem) {
            v.dustCd = 0.085;
            global.VfxSystem.spawnDust(v.x - 108, v.y, -v.curSpeed * 0.7, 7);
            if (Math.random() < 0.55) global.VfxSystem.spawnDust(v.x + 136, v.y, -v.curSpeed * 0.5, 5);
          }
          v.dropTimer -= dt;
          if (v.dropTimer <= 0) {
            v.dropTimer = 12.5;
            this.spawnBuffDrop(v.x - 165, gy, Math.random() < 0.5 ? 'heal' : 'power');
          }
          if (!v._halfRadio && v.x >= (v.targetX + 380) * 0.50) {
            v._halfRadio = true;
            global.EventBus.emit('mission:radio', {
              sender: global.I18n.getLang() === 'ru' ? 'РАЦИЯ • ВОДИТЕЛЬ КОНВОЯ' : 'CONVOY DRIVER',
              text: global.I18n.getLang() === 'ru' ? 'Половина маршрута пройдена! Не подпускай мутантов к радиатору!' : 'Halfway to the checkpoint—keep them off the plow!',
              portrait: './assets/radio.svg'
            });
          }
        } else {
          v.moving = false;
        }
        if (v.x >= v.targetX - 25) {
          v.delivered = true;
        }
      }

      for (let i = 0; i < this.barrels.length; i++) {
        if (this.barrels[i].hitFlash > 0) this.barrels[i].hitFlash -= dt;
      }

      // Interactive Curb Vehicles (Police Alarm Car Lure triggers on shot OR sprinting past!)
      for (let i = this.streetHazards.length - 1; i >= 0; i--) {
        const hz = this.streetHazards[i];
        hz.y = gy - 18;
        if (hz.hitFlash > 0) hz.hitFlash -= dt;
        if (hz.kind === 'alarm_car' && !hz.triggered && !hz.exploded) {
          const van = this.convoyVan;
          const passingVan = van && van.moving && Math.abs(van.x - hz.x) < 245;
          const passingPlayer = p && Math.abs(p.x - hz.x) < 115 && Math.abs(p.vx) > 35;
          if (passingVan || (passingPlayer && global.EnemySystem.zombies.length >= 2)) {
            this._triggerAlarmCar(hz, eng);
          }
        } else if (hz.kind === 'alarm_car' && hz.triggered && !hz.exploded) {
          hz.alarmTimer -= dt;
          hz._ringCd = (hz._ringCd || 0) - dt;
          if (hz._ringCd <= 0) {
            hz._ringCd = 0.52;
            global.VfxSystem.spawnRing(hz.x, hz.y - 78, 195, '#fb7185');
          }
          if (hz.alarmTimer <= 0) {
            hz.exploded = true;
            hz.isAlarmLure = false;
            const daySc = 1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.10);
            global.CombatSystem.triggerExplosion(hz.x, gy - 36, 225, Math.round(320 * daySc), false, '#f97316', { isExplosive: true, isBarrel: true }, eng);
          }
        }
      }

      // Napalm Fire Strips (from ruptured Fuel Tankers & Prologue wreckage!)
      for (let i = this.fires.length - 1; i >= 0; i--) {
        const fz = this.fires[i];
        fz.life -= dt;
        fz.y = gy + 2;
        if (fz.dps) {
          fz.tickCd = (fz.tickCd || 0) - dt;
          if (fz.tickCd <= 0) {
            fz.tickCd = 0.28;
            const hw = fz.halfW || 150;
            const zs = global.EnemySystem.zombies.slice();
            for (let zi = 0; zi < zs.length; zi++) {
              const z = zs[zi];
              if (z && !z._dead && z.hp > 0 && Math.abs(z.x - fz.x) <= hw) {
                global.CombatSystem.damageZombie(z, Math.round(fz.dps * 0.35), 0, z.facing, true, { id: 'flamer', isFlame: true, burnDps: fz.dps }, eng);
              }
            }
          }
        }
        if (fz.life <= 0) this.fires.splice(i, 1);
      }

      // Electrified Street Water Puddles (from shot Junction Boxes!)
      for (let i = this.shockZones.length - 1; i >= 0; i--) {
        const sz = this.shockZones[i];
        sz.life -= dt;
        sz.y = gy + 2;
        sz.tickCd = (sz.tickCd || 0) - dt;
        if (sz.tickCd <= 0) {
          sz.tickCd = 0.30;
          const hw = sz.halfW || 145;
          const zs = global.EnemySystem.zombies.slice();
          for (let zi = 0; zi < zs.length; zi++) {
            const z = zs[zi];
            if (z && !z._dead && z.hp > 0 && Math.abs(z.x - sz.x) <= hw) {
              z.shockTimer = Math.max(z.shockTimer || 0, z.isBoss ? 0.25 : 0.75);
              const center = z.type === 'hound_z' ? global.CanineMotion.chestPoint(z) : {x:z.x,y:z.y-z.height*.45};
              global.VfxSystem.spawnBurst(center.x, center.y, '#67e8f9', 5, true);
              global.CombatSystem.damageZombie(z, sz.dmg || 36, 40, z.facing, true, { id: 'tesla', isTesla: true, shockSlow: 0.75 }, eng);
            }
          }
        }
        if (sz.life <= 0) this.shockZones.splice(i, 1);
      }

      // Update Bio-Vaccine 1-by-1 Relay Extraction: collect active case -> return to Drop Zone -> unlock next deeper case!
      if (this.bioCases.length > 0 && !this.bioCasesDelivered) {
        const totalC = this.bioCases.length;
        const lang = global.I18n.getLang();
        for (let i = 0; i < totalC; i++) {
          const bc = this.bioCases[i];
          bc.y = gy + 2;
          if (!this.carryingBioCase && bc.unlocked && !bc.collected && Math.abs(p.x - bc.x) < 76) {
            bc.collected = true;
            this.carryingBioCase = true;
            global.EventBus.emit('pickup:collected', { type: 'gem' });
            global.VfxSystem.spawnRing(bc.x, bc.y - 36, 115, '#4ade80');
            global.VfxSystem.spawnBurst(bc.x, bc.y - 36, '#86efac', 16, true);
            if (eng.dayConfig.day > 2) global.EventBus.emit('mission:banner', {
              text: lang === 'ru'
                ? '◀ КЕЙС ' + (i + 1) + ' · К ТОЧКЕ СБОРА'
                : '◀ CASE ' + (i + 1) + ' · RETURN TO BASE'
            });
            // Gentle early intercept on Day <= 2; full ambush on Day 3+
            const hpSc = eng.dayConfig ? eng.dayConfig.hpScale : 1;
            const curDay = eng.dayConfig ? (eng.dayConfig.day || 1) : 1;
            if (curDay <= 2) {
              // The return lane only opens when the player has the case.
              global.EnemySystem.spawnZombieAt(bc.x-560, 'walker', .90, eng);
              if (i) global.EnemySystem.spawnZombieAt(bc.x-975, 'scientist', .90, eng);
            } else {
              global.EnemySystem.spawnZombie('runner', hpSc, eng, -1, 145);
              if (i >= 1) global.EnemySystem.spawnZombie('raider', hpSc, eng, -1, 220);
            }
            if (eng.onHudUpdate) eng.onHudUpdate(true);
            break;
          }
        }
        if (this.carryingBioCase && p.x <= this.bioDropZoneX + 98) {
          this.carryingBioCase = false;
          this.bioCasesCollected += 1;
          eng.bioCasesCollected = this.bioCasesCollected;
          global.EventBus.emit('pickup:collected', { type: 'gem' });
          global.VfxSystem.spawnRing(this.bioDropZoneX, gy - 28, 140, '#4ade80');
          global.VfxSystem.spawnBurst(this.bioDropZoneX, gy - 44, '#fef08a', 18, true);
          if (this.bioCasesCollected >= totalC) {
            this.bioCasesDelivered = true;
          } else {
            const nextCase = this.bioCases[this.bioCasesCollected];
            if (nextCase) nextCase.unlocked = true;
            if (eng.dayConfig.day > 2) global.EventBus.emit('mission:banner', {
              text: lang === 'ru'
                ? 'СДАНО ' + this.bioCasesCollected + '/' + totalC + ' · ЗА СЛЕДУЮЩИМ ▶'
                : 'DELIVERED ' + this.bioCasesCollected + '/' + totalC + ' · NEXT CASE ▶'
            });
            const hpSc = eng.dayConfig ? eng.dayConfig.hpScale : 1;
            const curDay = eng.dayConfig ? (eng.dayConfig.day || 1) : 1;
            // Reward safe bio-case delivery with field med-patch (+30 HP) on early days!
            if (curDay <= 3 && p.hp < p.maxHp) {
              const healAmt = Math.min(p.maxHp - p.hp, Math.round(30 * (p.stats?.healMult || 1)));
              p.hp += healAmt;
              global.VfxSystem.addText(p.x, p.y - 210, '+' + Math.round(healAmt) + ' HP', '#4ade80', true);
            }
            if (curDay > 2) global.EnemySystem.spawnZombie('runner', hpSc, eng, 1, 170);
          }
          if (eng.onHudUpdate) eng.onHudUpdate(true);
        }
      }

      // Update Viral Bio-Nests (pulse & occasionally hatch a defender when player approaches!)
      for (let i = 0; i < this.nests.length; i++) {
        const ns = this.nests[i];
        if (!ns || ns.destroyed) continue;
        ns.y = gy + 4;
        if (ns.hitFlash > 0) ns.hitFlash -= dt;
        ns.spawnCd -= dt;
        if (ns.spawnCd <= 0 && Math.abs(p.x - ns.x) < 680 && global.EnemySystem.zombies.length < 12) {
          ns.spawnCd = 7.5 + Math.random() * 3.5;
          global.EnemySystem.spawnZombieAt(ns.x + (p.x < ns.x ? -35 : 35), Math.random() < 0.45 ? 'runner' : 'scientist', eng.dayConfig ? eng.dayConfig.hpScale : 1, eng);
          global.VfxSystem.spawnBloodSpray(ns.x, ns.y - 48, p.x < ns.x ? -1 : 1, '#e11d48', 7, 0.8);
        }
      }

      // Infinite Left-Right Road Prop Streaming: spawn fresh barrels & curb vehicles as the player explores beyond initial bounds!
      const allowBarrelsInf = eng.mode !== 'campaign' && eng.dayConfig?.allowBarrels !== false && eng.dayConfig?.type !== 'subway_train';
      if (allowBarrelsInf && this.barrels.length < 8) {
        const spawnChunkProps = (chunkCenter) => {
          const seq = ++this._genChunkSeq;
          const bx = chunkCenter + (Math.random() - 0.5) * 320;
          this.barrels.push({ uid: 'inf_bar_' + seq, x: bx, y: gy + 2, hp: 42, maxHp: 42, hitFlash: 0, exploded: false });
          const biomeDef = (global.GameData && global.GameData.BIOMES) ? global.GameData.BIOMES[eng.biomeKey] : null;
          const isIndoor = !!(biomeDef && biomeDef.indoor);
          if (!isIndoor && seq % 2 === 0 && this.streetHazards.length < 6) {
            const kind = (seq % 4 === 0) ? 'fuel_tank' : 'alarm_car';
            const mHp = kind === 'fuel_tank' ? 52 : 36;
            this.streetHazards.push({
              uid: 'inf_haz_' + seq, kind: kind, x: bx + (seq % 3 === 0 ? -420 : 420), y: gy - 18,
              hp: mHp, maxHp: mHp, hitFlash: 0, triggered: false, exploded: false, alarmTimer: 0, rechargeCd: 0, isAlarmLure: false
            });
          }
        };
        if (eng.cameraX - 420 < this._minGenX) {
          this._minGenX -= 1450;
          spawnChunkProps(this._minGenX + 725);
        }
        if (eng.cameraX + eng.viewWidth + 420 > this._maxGenX) {
          this._maxGenX += 1450;
          spawnChunkProps(this._maxGenX - 725);
        }
      }

      // Rare Parachute Supply Crate Drops (every 46-60s, max 1 crate on street, walk-over to open!)
      const allowCrates = !eng.dayConfig || eng.dayConfig.allowCrates !== false;
      if (allowCrates) {
        this.crateTimer -= dt;
        if (this.crateTimer <= 0 && this.crates.length < 1) {
          this.crateTimer = 46 + Math.random() * 14;
          const cx = this._supplyX(eng, (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 220));
          this.crates.push({ x: cx, y: gy + 2, airY: -380, landed: false, hp: 1, maxHp: 1, hitFlash: 0, life: 32 });
        }
      }

      for (let i = this.crates.length - 1; i >= 0; i--) {
        const c = this.crates[i];
        c.y = gy + 2;
        if (!c.landed) {
          c.airY += (c.isTacticalSupply ? tacticalDropSpeed : 185) * dt;
          if (c.airY >= 0) {
            c.airY = 0;
            c.landed = true;
            c.landedAt = eng.time;
            global.VfxSystem.spawnDust(c.x, c.y + 4, 0, 12);
          }
        } else {
          c.life -= dt;
          if (Math.abs(p.x - c.x) < 64) {
            this.openCrate(c, eng);
            continue;
          }
          if (c.life <= 0) this.crates.splice(i, 1);
        }
      }

      for (let i = this.buffDrops.length - 1; i >= 0; i--) {
        const bd = this.buffDrops[i];
        bd.life -= dt;
        bd.y = gy;
        const canTake = bd.kind !== 'heal' || p.hp < p.maxHp;
        if (canTake && Math.abs(p.x - bd.x) < 62) {
          if (eng.runLoot) eng.runLoot[bd.kind === 'heal' ? 'medkits' : 'boosts']++;
          global.EventBus.emit('pickup:collected', { type: bd.kind === 'heal' ? 'medkit' : 'gem' });
          const hOffD = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 152 : 218;
          if (bd.kind === 'power') {
            this.dmgBoostTimer = 9.0;
            global.VfxSystem.addText(p.x, p.y - hOffD, global.I18n.t('calloutPower'), '#ef4444', true);
          } else if (bd.kind === 'speed') {
            this.speedTimer = 9.0;
            global.VfxSystem.addText(p.x, p.y - hOffD, global.I18n.t('calloutSpeed'), '#38bdf8', true);
          } else if (bd.kind === 'shield') {
            this.shieldTimer = Math.max(this.shieldTimer, 10);
            global.VfxSystem.addText(p.x, p.y - hOffD, global.I18n.t('calloutShield'), '#facc15', true);
          } else {
            const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.35 * (p.stats?.healMult || 1)));
            p.hp = Math.min(p.maxHp, p.hp + heal);
            global.VfxSystem.addText(p.x, p.y - hOffD, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
              kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
            });
          }
          this.buffDrops.splice(i, 1);
          continue;
        }
        if (bd.life <= 0) this.buffDrops.splice(i, 1);
      }

      for (let i = this.airstrikes.length - 1; i >= 0; i--) {
        const as = this.airstrikes[i];
        as.x += as.speed * dt;
        as.dropCd -= dt;
        if (as.dropCd <= 0 && as.x > eng.cameraX - 40 && as.x < eng.cameraX + eng.viewWidth + 20) {
          as.dropCd = as.isIndoorOverload ? 0.13 : 0.16;
          as.bombs.push({
            x: as.x + (as.isIndoorOverload ? 0 : 18),
            y: as.y + (as.isIndoorOverload ? 6 : 28),
            vx: as.isIndoorOverload ? 0 : 210,
            vy: as.isIndoorOverload ? 760 : 260,
            groundY: gy,
            isArcBolt: !!as.isIndoorOverload
          });
        }
        for (let b = as.bombs.length - 1; b >= 0; b--) {
          const bm = as.bombs[b];
          bm.vy += (bm.isArcBolt ? 1650 : 1200) * dt;
          bm.x += bm.vx * dt;
          bm.y += bm.vy * dt;
          if (!bm.isArcBolt && Math.random() > 0.65) global.VfxSystem.spawnSmoke(bm.x, bm.y - 12, 7);
          if (bm.y >= bm.groundY) {
            const dmg = Math.round(440 * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.1 : eng.endlessWave * 0.14)));
            const ringCol = bm.isArcBolt ? '#38bdf8' : '#f97316';
            global.CombatSystem.triggerExplosion(bm.x, bm.groundY - 24, 215, dmg, false, ringCol, { isExplosive: true, isTesla: !!bm.isArcBolt, bossMult: 1.3 }, eng);
            if (bm.isArcBolt) {
              global.VfxSystem.addLightning({
                points: [
                  { x: bm.x, y: as.y },
                  { x: bm.x + (Math.random() - 0.5) * 34, y: as.y + (bm.groundY - as.y) * 0.36 },
                  { x: bm.x + (Math.random() - 0.5) * 34, y: as.y + (bm.groundY - as.y) * 0.72 },
                  { x: bm.x, y: bm.groundY }
                ],
                life: 0.18, maxLife: 0.18
              });
            } else {
              global.VfxSystem.spawnSmoke(bm.x, bm.groundY - 32, 10);
            }
            as.bombs.splice(b, 1);
          }
        }
        if (as.x > as.endX && as.bombs.length === 0) this.airstrikes.splice(i, 1);
      }

      if (this.companion) {
        const dog = this.companion;
        const dogLv = Math.max(1, global.SaveManager.state.cyberDogLevel || 1);
        dog.y = gy + 3;
        if (dog.biteCd > 0) dog.biteCd -= dt;
        if (dog.lungeTimer > 0) dog.lungeTimer -= dt;
        const zombies = global.EnemySystem.zombies;
        let target = null, bestD = 320 + (dogLv - 1) * 32;
        for (let i = 0; i < zombies.length; i++) {
          const d = Math.abs(zombies[i].x - p.x);
          if (!zombies[i]._dead && zombies[i].hp > 0 && d < bestD) { bestD = d; target = zombies[i]; }
        }
        const goalX = target ? target.x : (p.x - p.facing * 88);
        const dx = goalX - dog.x;
        const sprintSpd = 285 + (dogLv - 1) * 18;
        if (Math.abs(dx) > (target ? 58 : 18)) {
          dog.facing = dx >= 0 ? 1 : -1;
          const travel = (target ? sprintSpd : 245) * dt;
          dog.x += dog.facing * travel;
          dog.walkDistance += travel;
          dog.moving = true;
        } else {
          dog.moving = false;
        }
        dog.moveBlend += ((dog.moving ? 1 : 0) - dog.moveBlend) * (1 - Math.exp(-16 * dt));
        if (target && !dog.moving && Math.abs(dx) > 3) dog.facing = Math.sign(dx);
        // Anticipate contact as the distance closes. The gameplay hit is
        // immediate, so the jaws must already be closing on that same frame.
        const gap = target ? Math.max(0, Math.abs(target.x - dog.x) - 72) : Infinity;
        const prep = .55 * Math.max(0, 1 - Math.max(dog.biteCd / .14, gap / 54));
        dog.bitePhase = dog.lungeTimer > 0 ? 1 - .42 * dog.lungeTimer / .14
          : dog.bitePhase >= .58 ? 0 : Math.max(prep, dog.bitePhase - 5 * dt);
        if (gap === 0 && dog.biteCd <= 0) {
          dog.biteCd = Math.max(0.75, 1.08 - (dogLv - 1) * 0.07);
          dog.lungeTimer = .14;
          dog.bitePhase = .58;
          const biteDmg = Math.round((16 + (dogLv - 1) * 6) * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.05 : eng.endlessWave * 0.06)));
          global.CombatSystem.damageZombie(target, biteDmg, 75 + dogLv * 10, dog.facing, false, { knockback: 75 }, eng);
        }
      }

      for (let i = this.acidPools.length - 1; i >= 0; i--) {
        const pool = this.acidPools[i];
        pool.life -= dt;
        if (pool.dmgCd > 0) pool.dmgCd -= dt;
        if (pool.spit && pool.life>0) global.Spitter.corrode(pool,eng,false);
        if (Math.abs(p.x - pool.x) < pool.r && pool.dmgCd <= 0 && !p.inMech && !(pool.spit && p.dashTimer>0)) {
          pool.dmgCd = 0.65;
          global.PlayerSystem.damagePlayer(10, eng);
        }
        if (pool.life <= 0) this.acidPools.splice(i, 1);
      }
    }
  };

  global.PropsSystem = PropsSystem;
})(window);
