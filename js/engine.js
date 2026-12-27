(function (global) {
  'use strict';

  // Brief the player on one counter when a new boss enters the campaign.
  const bossRadio = {
    juggernaut: { ru: 'Уходи от двойного тарана. После второго он выдохнется.', en: 'Dodge both charges. He tires after the second.' },
    butcher: { ru: 'Мясник поймал на крюк? Рывок порвёт цепь.', en: 'Hooked by the Butcher? Dash to break the chain.' },
    fire_chief: { ru: 'После тарана стреляй в баллон за спиной Бригадира.', en: 'After the charge, shoot the tank on his back.' },
    matriarch: { ru: 'Кислотный дождь идёт слева направо. Прорвись рывком влево.', en: 'Acid rain sweeps right. Dash left through it.' },
    warden: { ru: 'Щит заискрил? Заходи Карателю за спину.', en: 'When the shield sparks, get behind the Warden.' },
    general_z: { ru: 'По приказу Генерала вся стая ускорится. Прореди её заранее.', en: 'The General speeds up his pack. Thin it out early.' },
    alpha_butcher: { ru: 'Держись подальше от вихря. Как остановится, бей.', en: 'Stay clear of the whirlwind. Fire when he stops.' },
    colossus: { ru: 'Бей по щиту реактора из тяжёлого оружия.', en: 'Heavy shots and critical hits break the gold reactor shield.' },
    overlord: { ru: 'Ядро светится? Уходи за спину Бегемота, пока он заряжает луч.', en: 'Core glowing? Get behind the Behemoth before the beam fires.' }
  };

  const GameEngine = {
    active: false,
    paused: false,
    ended: false,
    mode: 'campaign',
    dayConfig: null,
    biomeKey: 'suburbs',
    worldWidth: 2600,
    evacX: 2420,
    viewWidth: 1280,
    viewHeight: 720,
    groundY: 615,
    laneTop: 615,
    laneBottom: 615,
    cameraX: 0,
    time: 0,
    hitstop: 0,
    shakeTime: 0,
    shakeMag: 0,
    hurtFlash: 0,

    kills: 0,
    lootCash: 0,
    lootGems: 0,
    runLoot: null,
    elapsed: 0,
    bossSpawned: false,
    endlessWave: 1,
    endlessWaveKills: 0,
    endlessWaveGoal: 14,
    combo: 0,
    comboTimer: 0,
    furyTimer: 0,
    blackoutTimer: 0,
    _scheduledBlackoutAt: 0,
    _radioEvents: null,
    mechCharge: 0,
    revivedOnce: false,

    player: null,
    keys: {},
    touchState: { left: false, right: false, up: false, down: false, fire: false },
    pointerShooting: false,
    pointerScreenX: 0,

    onMissionEnd: null,
    onPrologueEnd: null,
    onBanner: null,
    onHudUpdate: null,

    get zombies() { return global.EnemySystem.zombies; },
    get turrets() { return global.WeaponSystem.turrets; },
    get bullets() { return global.CombatSystem.bullets; },
    get enemyProjectiles() { return global.CombatSystem.enemyProjectiles; },
    get grenades() { return global.CombatSystem.grenades; },
    get pickups() { return global.CombatSystem.pickups; },
    get particles() { return global.VfxSystem.particles; },
    get decals() { return global.VfxSystem.decals; },
    get gibs() { return global.VfxSystem.gibs; },
    get shells() { return global.VfxSystem.shells; },
    get slashes() { return global.VfxSystem.slashes; },
    get lightnings() { return global.VfxSystem.lightnings; },
    get texts() { return global.VfxSystem.texts; },
    get dashGhosts() { return global.VfxSystem.dashGhosts; },
    get corpses() { return global.VfxSystem.corpses; },
    get flyingHeads() { return global.VfxSystem.flyingHeads; },
    get flyingArms() { return global.VfxSystem.flyingArms; },
    get flyingLegs() { return global.VfxSystem.flyingLegs; },
    get hitStars() { return global.VfxSystem.hitStars; },
    get beams() { return global.VfxSystem.beams; },
    get snaps() { return global.VfxSystem.snaps; },
    get muzzleDecals() { return global.VfxSystem.muzzleDecals; },
    get impactDecals() { return global.VfxSystem.impactDecals; },
    get bloodBursts() { return global.VfxSystem.bloodBursts; },
    get flyingCoins() { return global.VfxSystem.flyingCoins; },
    get barrels() { return global.PropsSystem ? global.PropsSystem.barrels : []; },
    get streetHazards() { return global.PropsSystem ? global.PropsSystem.streetHazards : []; },
    get crates() { return global.PropsSystem ? global.PropsSystem.crates : []; },
    get nests() { return global.PropsSystem ? global.PropsSystem.nests : []; },
    get bioCases() { return global.PropsSystem ? global.PropsSystem.bioCases : []; },
    get acidPools() { return global.PropsSystem ? global.PropsSystem.acidPools : []; },
    get fires() { return global.PropsSystem ? global.PropsSystem.fires : []; },
    get shockZones() { return global.PropsSystem ? global.PropsSystem.shockZones : []; },
    get generator() { return global.PropsSystem ? global.PropsSystem.generator : null; },
    get convoyVan() { return global.PropsSystem ? global.PropsSystem.convoyVan : null; },
    get airstrikes() { return global.PropsSystem ? global.PropsSystem.airstrikes : []; },
    get buffDrops() { return global.PropsSystem ? global.PropsSystem.buffDrops : []; },
    get companion() { return global.PropsSystem ? global.PropsSystem.companion : null; },
    get tutorial() { return global.PropsSystem ? global.PropsSystem.tutorial : null; },

    _computeGroundY(w, h) {
      const isSubwayCars = !!(this.active && this.dayConfig && this.dayConfig.type === 'subway_train');
      if (isSubwayCars) {
        // Elevate roof walkway to ~59.6% Y so two full coupled comic metro cars + bogie wheels + rails + sparks fit 100% on screen!
        return Math.max(195, Math.min(h - 155, Math.floor(h * 0.596)));
      }
      if (this.biomeKey === 'art_test' || (this.dayConfig && this.dayConfig.biome === 'art_test')) {
        // Reference-calibrated wet tunnel floor strip (feet on glowing amber lane, puddles & dark rubble cleanly below!)
        return Math.max(250, Math.min(h - 115, Math.floor(h * 0.788)));
      }
      if (h > w) {
        return Math.max(250, Math.min(h - 190, Math.floor(h * 0.69)));
      }
      if (this.touchLayout) {
        // Reserve the actual thumb row, even when it is hidden for the pier tutorial.
        const reserve = Math.max(h * .15, Math.min(h * .30, this.touchLayout.bottom));
        return Math.floor(h - reserve);
      }
      return Math.max(250, Math.min(h - 72, Math.floor(h * 0.865)));
    },

    setViewport(w, h, hasTouch) {
      const oldGround = this.groundY;
      const previousWidth = this.viewWidth;
      this.touchLayout = hasTouch ? global.MobileControls.readLayout(global.__WORLD_ZOOM__ || 1) : null;
      if (this.active && this.player && previousWidth > 0 && previousWidth !== w) {
        // Keep Alex at the same horizontal fraction instead of panning in from off-screen.
        const fraction = (this.player.x - this.cameraX) / previousWidth;
        this.cameraX = this.player.x - w * fraction;
      }
      this.viewWidth = w;
      this.viewHeight = h;
      if (this.active && this.dayConfig?.type !== 'reach' && this.worldWidth < w + 360) {
        this.worldWidth = w + 360;
        this.evacX = this.worldWidth - 180;
      }
      // Keep hero, zombies & barrels grounded squarely on the painted floor (or metro car roofs!) across ALL screens!
      this.groundY = this._computeGroundY(w, h);
      this.laneTop = this.groundY;
      this.laneBottom = this.groundY;
      if (this.player) {
        this.player.y = this.groundY;
      }
      const zs = global.EnemySystem.zombies;
      for (let i = 0; i < zs.length; i++) {
        zs[i].y = this.groundY;
        if (zs[i].isBoss) global.EnemySystem.fitBoss(zs[i], this);
      }
      if (this.active && oldGround !== this.groundY) this._shiftGround(this.groundY - oldGround);
    },

    _shiftGround(delta) {
      // Preserve each object's offset from the lane, including airborne ordnance.
      const props = global.PropsSystem, combat = global.CombatSystem, fx = global.VfxSystem;
      const shift = (obj) => {
        if (!obj) return;
        if (Number.isFinite(obj.y)) obj.y += delta;
        if (Number.isFinite(obj.groundY)) obj.groundY += delta;
      };
      for (const list of [props.barrels, props.streetHazards, props.crates, props.nests, props.bioCases,
        props.acidPools, props.fires, props.shockZones, props.buffDrops, global.WeaponSystem.turrets,
        combat.bullets, combat.pickups, combat.grenades, combat.toxicClouds, combat.bioCocoons,
        fx.corpses, fx.decals, fx.shells, fx.gibs, fx.particles, fx.texts, fx.dashGhosts,
        fx.flyingHeads, fx.flyingLegs, fx.flyingArms, fx.impactDecals, fx.muzzleDecals,
        fx.bloodBursts, fx.hitStars, fx.explosions, this.player?._footprints]) {
        if (list) for (const obj of list) shift(obj);
      }
      shift(props.generator);
      shift(props.convoyVan);
      shift(props.companion);
      for (const strike of props.airstrikes) {
        shift(strike);
        for (const bomb of strike.bombs) shift(bomb);
      }
      for (const shot of combat.enemyProjectiles) {
        shift(shot);
        if (shot.isSpit) shot.oy += delta;
        if (shot.isIncendiaryMortar) shot.originY += delta;
      }
    },

    startMission(options) {
      this.aimHintUntil = 0;
      this.mode = options.mode || 'campaign';
      if (this.mode === 'campaign') {
        if (options.mission) {
          this.dayConfig = options.mission;
        } else {
          const dayNum = (options.dayIndex || 0) + 1;
          const mList = global.GameData.getDayMissions ? global.GameData.getDayMissions(dayNum) : null;
          const slot = options.missionSlot || 0;
          this.dayConfig = (mList && (mList[slot] || mList[0])) || global.GameData.DAYS[0];
        }
      } else {
        this.dayConfig = null;
      }

      // Prepare only the pages that can be used by the next crowd.
      global.Walker2D?.prefetch(this.dayConfig?.pool ||
        (this.mode === 'prologue' ? ['walker','runner'] : Object.keys(global.InkFrames || {})));

      if (this.mode === 'prologue') {
        this.biomeKey = 'overpass';
      } else if (this.mode === 'training') {
        this.biomeKey = 'suburbs';
      } else if (this.mode === 'endless') {
        const sDay = global.SaveManager ? (global.SaveManager.state.unlockedDay || 1) : 1;
        const availBiomes = sDay >= 19
          ? ['suburbs', 'highway', 'industrial', 'downtown', 'slaughter', 'overpass', 'factory', 'subway', 'docks', 'quarantine', 'reactor']
          : (sDay >= 9
            ? ['suburbs', 'highway', 'industrial', 'downtown', 'slaughter', 'overpass', 'factory', 'subway']
            : ['suburbs', 'highway', 'industrial', 'downtown', 'slaughter', 'overpass']);
        this.biomeKey = options.biome || availBiomes[Math.floor(Math.random() * availBiomes.length)];
      } else {
        this.biomeKey = this.dayConfig ? this.dayConfig.biome : 'suburbs';
      }

      global.GameRenderer.prepareMission(this.dayConfig, this.biomeKey, this.mode);

      // SPACIOUS SCROLLING ARENA IN REGULAR MODES + BESPOKE ARENAS FOR SUBWAY TRAIN & BIO RETRIEVAL!
      const minScrollW = Math.max(5800, (this.viewWidth || 1280) + 3200);
      if (this.mode === 'prologue') {
        this.worldWidth = 3800;
      } else if (this.dayConfig && this.dayConfig.type === 'subway_train') {
        // Long 6-Car Coupled Metro Express (x = 360 .. 4868 -> 4,508px of continuous armored roof deck!)
        this.worldWidth = 5240;
      } else if (this.dayConfig && this.dayConfig.type === 'bio_retrieval') {
        this.worldWidth = Math.max(3400, this.dayConfig.arenaWidth || 3750);
      } else if (this.mode === 'training' || this.mode === 'endless') {
        this.worldWidth = Math.max(minScrollW, 6400);
      } else if (this.dayConfig && this.dayConfig.arenaWidth) {
        this.worldWidth = Math.max(minScrollW, this.dayConfig.arenaWidth);
      } else if (this.dayConfig && (this.dayConfig.type === 'reach' || this.dayConfig.type === 'convoy')) {
        this.worldWidth = Math.max(minScrollW, (this.dayConfig.target || 3200) + 640);
      } else {
        this.worldWidth = minScrollW;
      }
      this.evacX = this.dayConfig?.type === 'reach'
        ? 280 + this.dayConfig.target + 35
        : this.worldWidth - 180;

      this.active = true;
      // Resize the projection once at the cut, keeping all three canvases at native resolution.
      if (this.shore || this.dayConfig?.missionId === 'd1_m0') global.refreshGameViewport?.();
      this.paused = false;
      this.ended = false;
      this._finish = null;
      this.groundY = this._computeGroundY(this.viewWidth || 1280, this.viewHeight || 720);
      this.laneTop = this.groundY;
      this.laneBottom = this.groundY;
      this.time = 0;
      this.elapsed = 0;
      this.hitstop = 0;
      this._lastKillBeat = -1;
      this.kills = 0;
      this.nestsDestroyed = 0;
      this.bioCasesCollected = 0;
      this.trainScrollX = 0;
      this.trainSpeedMult = 1.0;
      this.trainBrakeState = 'cruise';
      this.trainBrakeTimer = 0;
      this.trainNextBrakeAt = 8.5;
      this._trainDodgeRewardedThisBrake = false;
      this._trainJointCd = 0.5;
      this.elitesKilled = 0;
      this.lootCash = 0;
      this.lootGems = 0;
      // Items picked up this run. Reviving keeps the counters. No inventory or save changes.
      this.runLoot = this.mode === 'endless' ? { medkits: 0, crates: 0, boosts: 0 } : null;
      this.bossSpawned = false;
      this.bossPhase3Red = false;
      this.endlessWave = 1;
      this.endlessWaveKills = 0;
      this.endlessWaveGoal = 14;
      this.combo = 0;
      this.comboTimer = 0;
      this.furyTimer = 0;
      const isBlackoutHold = !!(this.dayConfig && this.dayConfig.type === 'blackout_hold');
      this.blackoutTimer = 0;
      this.blackoutFlickerTimer = isBlackoutHold ? 1.75 : 0;
      this._pendingBlackoutDur = isBlackoutHold ? 9999 : 0;
      this._flickerSparkCd = 0.12;
      this._scheduledBlackoutAt = 0;
      this._radioEvents = [];
      this.mechCharge = 0;
      this.revivedOnce = false;
      this.shakeTime = this.shakeMag = 0;
      this.hurtFlash = 0;
      this.screenSplatter = 0;
      this.prologueBossArrivedAt = 0;
      this._prologueClimaxTimer = 0;
      this._prologueCataclysmDone = false;

      global.VfxSystem.reset();
      global.CombatSystem.reset();
      global.WeaponSystem.reset();
      global.EnemySystem.reset();

      this.player = global.PlayerSystem.createPlayer(this);
      if (this.dayConfig && this.dayConfig.type === 'subway_train') {
        this.player.x = 2610;
      } else if (this.dayConfig && this.dayConfig.type === 'bio_retrieval') {
        this.player.x = 340;
      }
      this.cameraX = this.player.x - this.viewWidth * 0.45;
      global.Shore.init(this);
      // The companion must spawn relative to the final mission start.
      if (global.PropsSystem) global.PropsSystem.setupForMission(this);
      global.Transmissions.setup(this);
      this._prologueShellCd = 2.4;
      this.keys = {};
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      this.pointerShooting = false;

      global.YandexSDK.gameplayStart();
      global.EventBus.emit('music:mode', {
        mode: (this.mode === 'prologue' || (this.dayConfig && this.dayConfig.type === 'boss')) ? 'boss' : 'combat'
      });

      const lang = global.I18n.getLang();
      const isTouch = !!(global.GameUI && global.GameUI.touchVisible);
      if (this.mode === 'prologue') {
        global.EventBus.emit('mission:banner', {
          text: lang === 'ru' ? 'ЧАС Z — ПРОРЫВ КАРАНТИННОГО МОСТА!' : 'HOUR Z — QUARANTINE BRIDGE SIEGE!'
        });
        this._radioEvents = [
          {
            t: 1.2,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Алекс! Орда прорвала все кордоны — раскручивай Миниган «Вулкан», не дай им смять мост!'
              : 'Alex! Thousands of infected breached the cordon — unleash the Vulcan Minigun!',
            p: './assets/radio.svg'
          },
          {
            t: 8.6,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: this.touchLayout ? global.I18n.t('phoneDashRadio') : lang === 'ru'
              ? 'Прорыв элитных мутантов с обеих сторон! Используй рывок [Shift], чтобы уходить из зажима!'
              : 'Elite mutants breaching both flanks! Use Dash [Shift] to slip out of encirclements!',
            p: './assets/radio.svg'
          },
          {
            t: 17.1,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ (КРИТИЧЕСКАЯ ТРЕВОГА)' : 'RADIO • HQ (CRITICAL ALERT)',
            m: lang === 'ru'
              ? 'БОЖЕ... ЭТО ОБЪЕКТ Z-0 «БЕГЕМОТ»! Обычное оружие не берёт его панцирь — уходи с моста!!'
              : 'MY GOD... IT IS PROJECT Z-0 BEHEMOTH! Standard weapons cannot pierce its carapace — FALL BACK!!',
            p: './assets/radio.svg'
          }
        ];
      } else if (this.mode === 'training') {
        global.EventBus.emit('mission:banner', { text: lang === 'ru' ? 'ПОЛИГОН — ФАРМ ДЕНЕГ!' : 'TRAINING GROUND!' });
      } else if (this.mode === 'endless') {
        global.EventBus.emit('mission:banner', { text: global.I18n.t('newWave', { n: 1 }) });
        this._radioEvents.push({
          t: 2.35,
          s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
          m: lang === 'ru' ? 'Бесконечный штурм начался! Каждая голова приносит чистые деньги!' : 'Endless siege active — every kill pays cash!',
          p: './assets/radio.svg'
        });
      } else if (this.dayConfig && this.dayConfig.day > 1) {
        if (this.dayConfig.trialWeapon && global.GameData.WEAPON_MAP[this.dayConfig.trialWeapon]) {
          const twObj = global.GameData.WEAPON_MAP[this.dayConfig.trialWeapon];
          const twName = twObj.name[lang] || twObj.name.ru;
          global.EventBus.emit('mission:banner', {
            text: (lang === 'ru' ? 'На пробу • ' : 'Trial • ') + twName
          });
          // Teach switching on the first trial only. Later trials retain the weapon label.
          if (this.dayConfig.missionId === 'd2_m1' && this.player.equipped.length > 1) {
            this._radioEvents.push({
              t: 2.25,
              s: lang === 'ru' ? 'ОРУЖИЕ' : 'WEAPONS',
              m: isTouch || global.__IS_MOBILE_DEVICE__
                ? (lang === 'ru' ? 'Нажми на значок оружия вверху, чтобы сменить его.' : 'Tap a weapon at the top to switch.')
                : (lang === 'ru' ? 'Смена оружия — клавиши 1–4.' : 'Switch weapons with 1–4.'),
              p: './assets/radio.svg'
            });
          }
        } else if (this.dayConfig.day !== 2 || this.dayConfig.type !== 'bio_retrieval') {
          const ttlObj = this.dayConfig && this.dayConfig.title;
          const ttlStr = ttlObj ? (ttlObj[lang] || ttlObj.ru || '') : '';
          global.EventBus.emit('mission:banner', {
            text: this.biomeKey === 'art_test'
              ? (ttlStr || 'ART_TEST_LOCATION')
              : (ttlStr || global.I18n.t('dayPrefix') + ' ' + this.dayConfig.day)
          });
        }

        // Tactical Radio Callout + Sudden Power-Grid Blackout Event!
        const mType = this.dayConfig.type;
        // Blackouts already announce the flashlight and double combo when the lamps fail.
        if (mType === 'defend' && this.dayConfig.day === 4) {
          this._radioEvents.push({
            t: 3, s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru' ? 'Пять убийств у генератора зарядят катушку. Разряд отбросит орду.' : 'Five kills near the generator charge its coil. The pulse knocks the horde back.',
            p: './assets/radio.svg'
          });
        } else if (mType === 'convoy') {
          this._radioEvents.push({
            t: 2.35,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Держись рядом с фургоном. Расчисти ему дорогу!'
              : 'Armored van rolling! Clear zombies in front of the ram plow to keep it moving!',
            p: './assets/radio.svg'
          });
        } else if (mType === 'blitz') {
          this._radioEvents.push({
            t: 2.35,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Внимание! Густой прорыв орды и два мини-босса — не стой в зажиме!'
              : 'Alert! High-density horde blitz with two mini-bosses incoming!',
            p: './assets/radio.svg'
          });
        } else if (mType === 'bio_retrieval' && this.dayConfig.day > 2) {
          this._radioEvents.push({
            t: 2.1,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Верни кейс в синий круг. Следующий ищи дальше по дороге.'
              : 'Extract bio-cases ONE BY ONE: deliver the first case back left to unlock the next deeper beacon!',
            p: './assets/radio.svg'
          });
        } else if (mType === 'subway_train') {
          this._radioEvents.push({
            t: 1.8,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: this.touchLayout ? global.I18n.t('phoneBrakeRadio') : lang === 'ru'
              ? 'При торможении зомби полетят слева. На красный сигнал жми Shift.'
              : 'When the train brakes, zombies fly in from the left. Press Shift on red.',
            p: './assets/radio.svg'
          });
        } else if (mType === 'boss' && this.dayConfig.isDebut) {
          const cue = bossRadio[this.dayConfig.bossId];
          if (cue) this._radioEvents.push({
            t: 2.35,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: cue[lang] || cue.ru,
            p: './assets/radio.svg'
          });
        }

        if (this.biomeKey !== 'art_test' && this.dayConfig.day >= 2 && mType !== 'boss' && mType !== 'blackout_hold' && ((this.dayConfig.day + (this.dayConfig.slot || 0)) % 3 === 1)) {
          this._scheduledBlackoutAt = 14 + Math.random() * 5;
        }
      }

      if (this.onHudUpdate) this.onHudUpdate(true);
    },

    stopMission() {
      if (this.player) global.SaveManager.save();
      this.active = false;
      if (this.shore) {
        this.shore = null;
        this.firstRun = false;
        document.body.dataset.lesson = '';
        global.refreshGameViewport?.();
      }
      this.paused = false;
      this.pointerShooting = false;
      this.keys = {};
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      if (global.resetAllInputs) global.resetAllInputs();
      if (global.PropsSystem) global.PropsSystem.reset();
      global.YandexSDK.gameplayStop();
      global.EventBus.emit('music:mode', { mode: 'none' });
    },

    setPaused(p) {
      if (!this.active || this.ended) return;
      this.paused = !!p;
      if (this.paused) {
        this.keys = {};
        if (global.resetAllInputs) global.resetAllInputs();
        global.YandexSDK.gameplayStop();
        global.EventBus.emit('music:mode', { mode: 'none' });
      } else {
        global.YandexSDK.gameplayStart();
        global.EventBus.emit('music:mode', { mode: this.getActiveBoss() ? 'boss' : 'combat' });
      }
    },

    failedObjective() {
      const props = global.PropsSystem;
      switch (this.dayConfig?.type) {
        case 'defend': return props.generator?.hp <= 0 ? 'defend' : null;
        case 'convoy': return props.convoyVan?.hp <= 0 ? 'convoy' : null;
        default: return null;
      }
    },

    revivePlayer() {
      if (!this.player || !this.active || !this.ended || this.revivedOnce || this.player.hp > 0 || this.failedObjective()) return false;
      this.ended = false;
      this.paused = false;
      this.revivedOnce = true;
      const p = this.player;
      p.hp = p.maxHp;
      p.downPose = 0;
      p.invuln = 3.6;
      p.reloading = false;
      p.dashCdTimer = 0;
      if (global.PropsSystem) {
        global.PropsSystem.dmgBoostTimer = 7.0;
      }
      this.addShake(12, 0.28);
      global.VfxSystem.spawnRing(p.x, p.y - 24, 260, '#fbbf24');
      global.VfxSystem.spawnBurst(p.x, p.y - 40, '#fde047', 20, true);
      global.EventBus.emit('combat:explosion', { x: p.x, y: p.y - 30 });
      const shockTargets = global.EnemySystem.zombies.slice();
      for (let i = 0; i < shockTargets.length; i++) {
        const z = shockTargets[i];
        if (!z || z._dead || z.hp <= 0) continue;
        if (Math.abs(z.x - p.x) < 280) {
          global.CombatSystem.damageZombie(z, 220, 520, z.x >= p.x ? 1 : -1, true, { isExplosive: true }, this);
        }
      }
      global.YandexSDK.gameplayStart();
      global.EventBus.emit('music:mode', { mode: this.getActiveBoss() ? 'boss' : 'combat' });
      global.EventBus.emit('mission:banner', { text: global.I18n.t('revivedMsg') });
      return true;
    },

    selectWeaponSlot(idx) { global.WeaponSystem.selectSlot(this, idx); },
    cycleWeapon(dir) { global.WeaponSystem.cycle(this, dir); },
    triggerReload() { if (this.shore || this._finish) return; global.WeaponSystem.triggerReload(this); },
    triggerDash() { if (this.shore || this._finish) return false; return global.PlayerSystem.triggerDash(this); },
    triggerJump() {},
    getActiveBoss() { return global.EnemySystem.getActiveBoss(); },

    addShake(mag, time) {
      // A stream of small hits must not renew an earlier explosion.
      if (this.shakeTime > 0 && mag < this.shakeMag) return;
      this.shakeMag = mag;
      this.shakeTime = Math.max(this.shakeTime, time);
    },

    update(dt) {
      if (!this.active || this.paused || this.ended) return;
      const slow = this.shore && this.time < this.shore.slowUntil && !global.VfxSystem.reduced;
      const step = Math.min(dt, 0.05) * (slow && !this.hitstop ? .59 : 1);

      if (this._finish) {
        this._advanceFinish(step);
        return;
      }

      if (this.hitstop > 0) {
        this.hitstop = Math.max(0, this.hitstop - step);
        if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - step);
        return;
      }

      this.time += step;
      this.elapsed += step;
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - step);
      if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - step * 2.6);
      if (this.screenSplatter > 0) this.screenSplatter = Math.max(0, this.screenSplatter - step * 0.52);
      if (this.furyTimer > 0) this.furyTimer = Math.max(0, this.furyTimer - step);
      if (this.blackoutTimer > 0 && this.blackoutTimer < 9000) {
        this.blackoutTimer = Math.max(0, this.blackoutTimer - step);
      }
      if (this._scheduledBlackoutAt > 0 && this.elapsed >= this._scheduledBlackoutAt) {
        this._scheduledBlackoutAt = 0;
        this.blackoutFlickerTimer = 1.85;
        this._pendingBlackoutDur = 14.0;
        this._flickerSparkCd = 0.05;
        const lang = global.I18n.getLang();
        global.EventBus.emit('mission:banner', {
          text: lang === 'ru' ? '⚡ КОРОТКОЕ ЗАМЫКАНИЕ ФОНАРЕЙ!' : '⚡ OVERHEAD LAMP SHORT-CIRCUIT!'
        });
      }
      if (this.blackoutFlickerTimer > 0) {
        this.blackoutFlickerTimer = Math.max(0, this.blackoutFlickerTimer - step);
        this._flickerSparkCd = (this._flickerSparkCd || 0) - step;
        if (this._flickerSparkCd <= 0) {
          this._flickerSparkCd = 0.24;
          const lampX = this.cameraX + this.viewWidth * (0.22 + Math.floor(Math.random() * 3) * 0.28);
          const lampY = 58;
          global.VfxSystem.spawnBurst(lampX, lampY, '#fde047', 8, true);
          global.VfxSystem.spawnBurst(lampX, lampY + 6, '#38bdf8', 5, true);
          if (global.EventBus) global.EventBus.emit('combat:pot_clang', {});
        }
        if (this.blackoutFlickerTimer <= 0) {
          this.blackoutTimer = this._pendingBlackoutDur || 14.0;
          this._pendingBlackoutDur = 0;
          for (let li = 0; li < 3; li++) {
            const lx = this.cameraX + this.viewWidth * (0.20 + li * 0.30);
            global.VfxSystem.spawnBurst(lx, 56, '#fef08a', 14, true);
            global.VfxSystem.spawnSmoke(lx, 62, 10);
          }
          const lang = global.I18n.getLang();
          global.EventBus.emit('mission:banner', {
            text: lang === 'ru' ? '⚡ ФОНАРЬ ВКЛЮЧЁН · КОМБО ×2' : '⚡ LIGHT ON · COMBO ×2'
          });
        }
      }
      if (this._radioEvents && this._radioEvents.length) {
        for (let ri = this._radioEvents.length - 1; ri >= 0; ri--) {
          const ev = this._radioEvents[ri];
          if (this.elapsed >= ev.t) {
            this._radioEvents.splice(ri, 1);
            global.EventBus.emit('mission:radio', { sender: ev.s, text: ev.m, portrait: ev.p });
          }
        }
      }
      if (this.comboTimer > 0) {
        this.comboTimer -= step;
        if (this.comboTimer <= 0) this.combo = 0;
      }

      if (this.mode === 'prologue' && this.player) {
        // Periodic distant bridge artillery tremors & flashes for cinematic warzone immersion!
        this._prologueShellCd = (this._prologueShellCd === undefined ? 2.4 : this._prologueShellCd - step);
        if (this._prologueShellCd <= 0 && !this._prologueCataclysmDone) {
          this._prologueShellCd = 2.6 + Math.random() * 1.8;
          this.addShake(3.2, 0.14);
          const rx = this.cameraX + 120 + Math.random() * Math.max(300, this.viewWidth - 240);
          global.VfxSystem.spawnBurst(rx, (this.groundY || 500) - 180 - Math.random() * 120, '#f97316', 14, true);
        }

        if (this._prologueCataclysmDone) {
          this._prologueClimaxTimer -= step;
          this.hurtFlash = Math.max(this.hurtFlash, 0.85);
          if (Math.random() < 0.35) {
            const bx = this.player.x + (Math.random() - 0.5) * 520;
            global.VfxSystem.spawnBurst(bx, this.player.y - 20 - Math.random() * 80, '#ef4444', 12, true);
          }
          if (this._prologueClimaxTimer <= 0) {
            this.finishPrologue();
          }
          return;
        }

        // Before Behemoth Z-0 arrives, keep hero alive through the massive horde; once Behemoth arrives, defeat is INEVITABLE!
        if (!this.bossSpawned && this.player.hp < 65) {
          this.player.hp = 65;
        }
        const bossTime = this.prologueBossArrivedAt > 0 ? (this.elapsed - this.prologueBossArrivedAt) : 0;
        if (this.bossSpawned && (this.player.hp <= 38 || bossTime >= 9.0)) {
          this.triggerPrologueCataclysm();
          return;
        }
      }

      if (this.dayConfig && this.dayConfig.type === 'subway_train') {
        this._updateSubwayTrainBraking(step);
        const tSpd = this.trainSpeedMult !== undefined ? this.trainSpeedMult : 1.0;
        this.trainScrollX = (this.trainScrollX || 0) + 920 * tSpd * step;
        if (tSpd > 0.25) {
          this._trainJointCd = (this._trainJointCd || 0.55) - step * tSpd;
          if (this._trainJointCd <= 0) {
            this._trainJointCd = 0.56;
            this.addShake(1.4 * tSpd, 0.06);
          }
        }
      }

      global.PlayerSystem.update(step, this);
      if (this._finish || this.ended) return;
      global.WeaponSystem.updateTurrets(step, this);
      if (this.dayConfig?.type === 'defend') this._updateCoil(global.PropsSystem.generator);
      global.EnemySystem.update(step, this);
      if (this._finish || this.ended) return;
      global.CombatSystem.update(step, this);
      if (this._finish || this.ended) return;
      if (global.PropsSystem) global.PropsSystem.update(step, this);
      if (this._finish || this.ended) return;
      global.VfxSystem.update(step, this.laneBottom);
      if (global.ArtTestLocation) {
        if (this.biomeKey === 'art_test') global.ArtTestLocation.update(step, this);
        else if (!(global.ArtRemaster && global.ArtRemaster.isActive(this))) {
          if (global.ArtLighting) global.ArtLighting.disable();
          if (global.ArtCharMaterials && global.ArtCharMaterials.hdActive) {
            global.ArtCharMaterials.applyToLoadedPuppets(false);
          }
        }
      }
      global.Transmissions.update(this,step);
      this._checkMissionObjective();

      if (this.shore) {
        global.Shore.camera(this,step);
        this.onHudUpdate?.(false);
        return;
      }
      const screenX = this.player.x - this.cameraX;
      const forwardPush = this.dayConfig && (this.dayConfig.type === 'reach' || this.dayConfig.type === 'convoy');
      const leftMargin = this.viewWidth * (forwardPush ? 0.24 : 0.28);
      const rightMargin = this.viewWidth * (forwardPush ? .40 : .68);
      let desiredCam = this.cameraX;
      if (screenX < leftMargin) desiredCam = this.player.x - leftMargin;
      else if (screenX > rightMargin) desiredCam = this.player.x - rightMargin;
      this.cameraX += (desiredCam - this.cameraX) * (1 - Math.exp(-step * 10));

      if (this.onHudUpdate) this.onHudUpdate(false);
    },

    // Hold a full charge until a threat enters the inner perimeter.
    _updateCoil(gen) {
      if (!gen || gen.hp <= 0 || gen.charge !== 5 || this.time < (gen.coilReadyAt || 0)) return;
      const targets = this.zombies.filter(z => z.hp > 0 && !z._dead && !z.isBoss &&
        !z.isMiniBoss && Math.abs(z.x - gen.x) < 280);
      if (!targets.some(z => Math.abs(z.x - gen.x) < 160)) return;
      gen.charge = 0;
      gen.coilReadyAt = this.time + 4;
      gen.pulseAt = this.time;
      gen.hp = Math.min(gen.maxHp, gen.hp + Math.ceil(gen.maxHp * .025));
      global.EventBus.emit('generator:pulse', { x: gen.x });
      targets.sort((a,b) => Math.abs(a.x-gen.x) - Math.abs(b.x-gen.x));
      for (let i = 0; i < targets.length; i++) {
        const z = targets[i], dx = z.x - gen.x;
        z.stagger = Math.max(z.stagger || 0, .38);
        z.vx = (dx < 0 ? -1 : 1) * 425;
        z._feralDash = false;
        if (i < 5) global.VfxSystem.spawnLightning([
          { x: gen.x, y: gen.y - 128 },
          { x: gen.x + dx * .32, y: gen.y - 78 - i * 6 },
          { x: gen.x + dx * .68, y: gen.y - 112 + i * 4 },
          { x: z.x, y: z.y - 48 }
        ], .16);
      }
    },

    _updateSubwayTrainBraking(step) {
      const p = this.player;
      if (!p || this.ended) return;
      const cfg = this.dayConfig || {};
      const timeLeft = (cfg.target || 45) - (this.elapsed || 0);
      const zombies = (global.EnemySystem && global.EnemySystem.zombies) ? global.EnemySystem.zombies : [];
      const visLeft = this.cameraX - 45;

      if (this.trainBrakeState === 'cruise') {
        this.trainSpeedMult = Math.min(1.0, (this.trainSpeedMult || 1.0) + step * 1.4);
        if (this.elapsed >= (this.trainNextBrakeAt || 8.5) && timeLeft > 5.5) {
          this.trainBrakeState = 'warn';
          this.trainBrakeTimer = 1.45;
          this._trainDodgeRewardedThisBrake = false;
          global.EventBus.emit('train:brake_warn', {});

          // Mark visible zombies on the LEFT side of the player! If fewer than 2 exist on screen left, bring 1-2 runners onto the left edge so braking is always thrilling!
          let marked = 0;
          for (let i = 0; i < zombies.length; i++) {
            const z = zombies[i];
            if (!z || z._dead || z.hp <= 0 || z.isBoss || z.isMiniBoss || z.trainLaunched) continue;
            if (z.x >= visLeft && z.x < p.x - 18) {
              z._trainBrakeMarked = true;
              marked++;
            }
          }
          if (marked < 2 && global.EnemySystem && global.EnemySystem.spawnZombie) {
            const need = 2 - marked;
            const dayNum = cfg.day || 1;
            const hpScale = 1 + dayNum * 0.14;
            for (let k = 0; k < need; k++) {
              const kind = (k === 0 ? 'runner' : 'walker');
              const nz = global.EnemySystem.spawnZombie(kind, hpScale, this, -1, 0);
              const ref = nz || zombies[zombies.length - 1];
              if (ref && !ref.isBoss) {
                ref.x = this.cameraX + 55 + k * 78;
                ref.facing = 1;
                ref._trainBrakeMarked = true;
              }
            }
          }
        }
      } else if (this.trainBrakeState === 'warn') {
        this.trainBrakeTimer -= step;
        const frac = Math.max(0, Math.min(1, 1 - this.trainBrakeTimer / 1.45));
        this.trainSpeedMult = 1.0 - frac * 0.72;
        // Rhythmic heavy steel brake shudder
        if (Math.random() < 0.35) this.addShake(1.8 + frac * 2.4, 0.06);
        // Keep newly entered left-side zombies marked too
        for (let i = 0; i < zombies.length; i++) {
          const z = zombies[i];
          if (z && !z._dead && z.hp > 0 && !z.isBoss && !z.isMiniBoss && !z.trainLaunched && z.x >= visLeft && z.x < p.x - 18) {
            z._trainBrakeMarked = true;
          }
        }
        if (this.trainBrakeTimer <= 0) {
          // SLAM ON THE EMERGENCY BRAKES -> LAUNCH ALL LEFT-SIDE SCREEN ZOMBIES FORWARD BY INERTIA!
          this.trainBrakeState = 'brake';
          this.trainBrakeTimer = 1.40;
          this.trainSpeedMult = 0.05;
          this.addShake(9.0, 0.26);
          global.EventBus.emit('train:brake_slam', {});

          const toLaunch = [];
          for (let i = 0; i < zombies.length; i++) {
            const z = zombies[i];
            if (!z || z._dead || z.hp <= 0 || z.isBoss || z.isMiniBoss || z.trainLaunched) continue;
            if (z._trainBrakeMarked || (z.x >= visLeft && z.x < p.x - 12)) {
              toLaunch.push(z);
            }
          }
          // Sort closest-to-player first, cap at 6 flying zombies per volley for clean readability & fairness
          toLaunch.sort((a, b) => b.x - a.x);
          const count = Math.min(6, toLaunch.length);
          for (let idx = 0; idx < count; idx++) {
            const z = toLaunch[idx];
            const dist = Math.max(200, (p.x - z.x) + 155);
            const flightT = 0.48 + idx * 0.045;
            z._trainBrakeMarked = false;
            z.trainLaunched = true;
            z._trainHitPlayer = false;
            z._trainDodged = false;
            z.launchVx = Math.max(780, Math.min(1420, dist / flightT));
            z.jumpZ = Math.max(z.jumpZ || 0, 16);
            z.jumpVz = 375 + (idx % 3) * 42;
            z.launchRot = 0.35;
            z.facing = 1;
            z.stagger = 0;
            z.attackAnim = 0;
            global.VfxSystem.spawnDust(z.x - 12, z.y + 4, -220, 7);
          }
          for (let idx = count; idx < toLaunch.length; idx++) {
            toLaunch[idx]._trainBrakeMarked = false;
          }
        }
      } else if (this.trainBrakeState === 'brake') {
        this.trainBrakeTimer -= step;
        this.trainSpeedMult = 0.05;
        if (this.trainBrakeTimer <= 0) {
          this.trainBrakeState = 'recover';
          this.trainBrakeTimer = 1.65;
          this.trainNextBrakeAt = this.elapsed + 12.5 + Math.random() * 3.0;
        }
      } else if (this.trainBrakeState === 'recover') {
        this.trainBrakeTimer -= step;
        const rFrac = Math.max(0, Math.min(1, 1 - this.trainBrakeTimer / 1.65));
        this.trainSpeedMult = 0.05 + rFrac * 0.95;
        if (this.trainBrakeTimer <= 0) {
          this.trainBrakeState = 'cruise';
          this.trainSpeedMult = 1.0;
        }
      }
    },

    // Only the visual end beat runs here. Freeze damage, mission timers,
    // movement and secondary hits before handing off to the result screen.
    _finishOnContact(victory) {
      if (this.ended || this._finish) return;
      // A piercing round can kill another zombie after the boss in the same frame.
      const bossWin = victory && this.dayConfig?.type === 'boss';
      const last = (bossWin && this.corpses.find(c => c.bossId)) || this.corpses[this.corpses.length-1];
      if (bossWin) this.player.invuln = 0;
      const seconds = victory
        ? (last ? (last.fallTime || .47) + .09 - (last.age || 0) : 0)
        : .58;
      if (seconds <= .09 || this.mode === 'prologue') return this.endMission(victory);
      this._finish = { victory, seconds, time:0 };
      this.hitstop = 0;
      this.pointerShooting = false;
      for (const body of this.corpses) body.dominoActive = false;
      const p = this.player;
      p.vx = p.vy = p.dashTimer = p.meleeLungeVx = 0;
      if (!victory) p.reloading = false;
    },

    _advanceFinish(dt) {
      const f = this._finish, p = this.player;
      this.time += dt;
      f.time += dt;
      const phase = Math.min(1,f.time / f.seconds);
      if (!f.victory) p.downPose = phase * phase * (3 - 2*phase);
      p._moveBlend = (p._moveBlend || 0)*Math.exp(-dt*12);
      p.jumpZ = Math.max(0, (p.jumpZ || 0) - 420*dt);
      p.muzzleFlash = Math.max(0,(p.muzzleFlash || 0) - dt);
      p.shotKickAnim = Math.max(0,(p.shotKickAnim || 0) - dt*6);
      p.recoilOffset = Math.max(0,(p.recoilOffset || 0) - dt*42);
      p.meleeSwing = Math.max(0,(p.meleeSwing || 0) - dt*3);
      this.shakeTime = Math.max(0,this.shakeTime-dt);
      this.hurtFlash = Math.max(0,this.hurtFlash-dt*3.2);
      global.VfxSystem.update(dt, this.laneBottom);
      if (phase >= 1) this.endMission(f.victory);
    },

    _checkMissionObjective() {
      if (this.mode !== 'campaign' || !this.dayConfig) return;
      const cfg = this.dayConfig;
      if (this.shore) {
        if (this.shore.answerAt != null && this.time-this.shore.answerAt >= 2.65) this._finishOnContact(true);
        return;
      }
      if (cfg.type === 'kills' && this.kills >= cfg.target) {
        if (!this._victoryBannerShown) {
          this._victoryBannerShown = true;
          global.EventBus.emit('mission:banner', { text: global.I18n.t('levelClean') });
        }
        this._finishOnContact(true);
      }
      else if (cfg.type === 'survive' && this.elapsed >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'defend' && this.elapsed >= cfg.target && (!global.PropsSystem.generator || global.PropsSystem.generator.hp > 0)) this._finishOnContact(true);
      else if (cfg.type === 'reach' && this.player.x >= this.evacX - 35) this._finishOnContact(true);
      else if (cfg.type === 'purge_nests' && (this.nestsDestroyed || 0) >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'hunt_elites' && (this.elitesKilled || 0) >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'blitz' && this.kills >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'blackout_hold' && this.elapsed >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'convoy' && global.PropsSystem && global.PropsSystem.convoyVan && global.PropsSystem.convoyVan.delivered) this._finishOnContact(true);
      else if (cfg.type === 'bio_retrieval' && global.PropsSystem && global.PropsSystem.bioCasesDelivered) this._finishOnContact(true);
      else if (cfg.type === 'subway_train' && this.elapsed >= cfg.target) this._finishOnContact(true);
      else if (cfg.type === 'boss' && this.bossSpawned && !this.getActiveBoss()) this._finishOnContact(true);
    },

    triggerPrologueCataclysm() {
      if (this._prologueCataclysmDone || this.ended) return;
      this._prologueCataclysmDone = true;
      this._prologueClimaxTimer = 1.65;
      const p = this.player;
      if (p) {
        p.inMech = false;
        p.mechTimer = 0;
        p.hp = 1;
        p.vx = -220;
        const boss = this.getActiveBoss();
        if (boss) {
          boss.x = p.x + (boss.x >= p.x ? 135 : -135);
          boss.facing = p.x >= boss.x ? 1 : -1;
          boss.attackDur = 0.80;
          boss.attackAnim = 0.36;
        }
        for (let k = -2; k <= 2; k++) {
          const ex = p.x + k * 145;
          global.VfxSystem.spawnRing(ex, p.y - 24, 260, k === 0 ? '#fef08a' : '#ef4444');
          global.VfxSystem.spawnBurst(ex, p.y - 55, '#f97316', 24, true);
          global.VfxSystem.addDecal(ex, p.y + 4, 95, 'scorch');
        }
      }
      this.pointerShooting = false;
      this.keys = {};
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      this.hurtFlash = 1.0;
      this.addShake(24, 1.6);
      global.EventBus.emit('combat:explosion', { x: p ? p.x : 0, y: p ? p.y : 0 });
      global.EventBus.emit('player:hurt', { amount: 999, hp: 1, maxHp: 420 });
      global.EventBus.emit('mission:banner', {
        text: global.I18n.getLang() === 'ru'
          ? '⚠ БЕГЕМОТ Z-0 ОБРУШИЛ МОСТ — БОЕЦ СБРОШЕН!'
          : '⚠ BEHEMOTH Z-0 COLLAPSED THE BRIDGE!'
      });
      if (this.onHudUpdate) this.onHudUpdate(true);
    },

    finishPrologue() {
      if (this.ended) return;
      this.ended = true;
      this.active = false;
      this.pointerShooting = false;
      this.keys = {};
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      if (global.resetAllInputs) global.resetAllInputs();
      if (global.PropsSystem) global.PropsSystem.reset();
      global.YandexSDK.gameplayStop();
      global.EventBus.emit('music:mode', { mode: 'none' });
      if (global.SaveManager && !global.SaveManager.state.prologueDone) {
        global.SaveManager.state.prologueDone = true;
        global.SaveManager.addCoins(1500);
        global.SaveManager.addGems(2);
        global.SaveManager.save();
      }
      if (this.onPrologueEnd) this.onPrologueEnd();
    },

    endMission(victory) {
      if (this.ended) return;
      this._finish = null;
      if (this.mode === 'prologue') {
        this.finishPrologue();
        return;
      }
      this.ended = true;
      this._victoryBannerShown = false;
      this.pointerShooting = false;
      this.keys = {};
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      if (global.resetAllInputs) global.resetAllInputs();
      if (this.onHudUpdate) this.onHudUpdate(true);
      global.YandexSDK.gameplayStop();
      global.EventBus.emit('music:mode', { mode: 'none' });

      if (victory) {
        const hpRatio = this.player.hp / this.player.maxHp;
        const stars = hpRatio >= 0.7 ? 3 : (hpRatio >= 0.35 ? 2 : 1);
        const sharp = !this.shore || (this.shore.focusKills > 0 && this.shore.barrelKills >= 3 && this.shore.bestVolley >= 3);
        const rank = hpRatio >= 0.85 && sharp ? 'S' : (hpRatio >= 0.55 ? 'A' : (hpRatio >= 0.25 ? 'B' : 'C'));
        const rankGemBonus = (rank === 'S' && this.dayConfig && this.dayConfig.type === 'boss') ? 1 : 0;
        const shoreBonus = this.firstRun && !global.SaveManager.state.prologueDone;
        const bonus = (this.dayConfig ? this.dayConfig.reward : 0) + (shoreBonus ? 1500 : 0);
        if (this.firstRun) {
          global.SaveManager.state.tutorialsDone.moveShootDone = true;
          global.SaveManager.state.prologueDone = true;
        }
        const hpBonus = hpRatio >= 0.99 ? Math.round(bonus * 0.10) : 0;
        const mId = this.dayConfig && this.dayConfig.missionId;
        const bonusGems = (this.dayConfig ? (this.dayConfig.gems || 1) : 1) + rankGemBonus;
        const totalCash = this.lootCash + bonus + hpBonus;
        const totalGems = this.lootGems + bonusGems + (shoreBonus ? 2 : 0);

        const progRes = global.SaveManager.completeDay(
          this.dayConfig.day,
          stars,
          this.kills,
          totalCash,
          totalGems,
          mId,
          this.dayConfig.type === 'boss'
        );
        global.EventBus.emit('mission:ended', { victory: true });
        if (this.onMissionEnd) {
          this.onMissionEnd({
            victory: true, wasBoss: this.dayConfig.type === 'boss',
            day: this.dayConfig.day,
            dayAdvanced: !!(progRes && progRes.dayAdvanced),
            allCleared: !!(progRes && progRes.allCleared),
            unlockedDay: progRes ? progRes.unlockedDay : global.SaveManager.state.unlockedDay,
            missionSlot: this.dayConfig.slot || 0,
            missionId: mId,
            stars: stars, rank: rank,
            hpPct: Math.round(hpRatio * 100), timeSec: Math.round(this.elapsed),
            kills: this.kills, loot: this.lootCash, bonus: bonus,
            hpBonus: hpBonus, gems: totalGems, total: totalCash
          });
        }
      } else {
        // In Training Ground ('training'), 100% of earned kill coins are kept when you fall!
        // On normal failed story missions, you keep your street kill coins too (just like Zombie Diary: Survival)!
        const salvaged = this.lootCash;
        if (this.lootGems > 0) global.SaveManager.addGems(this.lootGems);
        global.EventBus.emit('mission:ended', { victory: false });
        if (this.onMissionEnd) {
          this.onMissionEnd({
            victory: false, mode: this.mode,
            day: this.dayConfig ? this.dayConfig.day : 0,
            wave: this.endlessWave, kills: this.kills,
            salvaged, runLoot: this.runLoot && { ...this.runLoot }, failedObjective: this.failedObjective(),
            canRevive: !this.revivedOnce && this.player?.hp <= 0 && !this.failedObjective() && this.mode !== 'training'
          });
        }
      }
    },

    finalizeDefeatSave(salvaged) {
      global.SaveManager.recordDefeat(this.kills, salvaged, this.mode === 'endless' ? this.endlessWave : 0);
    }
  };

  // Player bullets resolve before hostile projectiles. Protect a completed
  // objective until the end-of-tick check, after loot and corpses are recorded.
  global.EventBus.on('enemy:killed', ({ zombie }) => {
    const eng = GameEngine;
    if (eng.dayConfig?.type === 'defend' && eng.mode === 'campaign' && !eng.ended && !eng._finish) {
      const gen = global.PropsSystem.generator;
      if (gen && gen.hp > 0 && Math.abs(zombie.x - gen.x) <= 375)
        gen.charge = Math.min(5, (gen.charge || 0) + 1);
    }
    if (!zombie.isBoss || eng.mode !== 'campaign' || eng.dayConfig?.type !== 'boss' ||
        !eng.bossSpawned || eng.ended || eng._finish || eng.player.hp <= 0) return;
    eng.player.invuln = Math.max(eng.player.invuln || 0, .1);
  });

  global.GameEngine = GameEngine;
})(window);
