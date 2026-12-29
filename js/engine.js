(function (global) {
  'use strict';

  // Brief the player on one counter when a new boss enters the campaign.
  const bossRadio = {
    juggernaut: { ru: 'Рывок сквозь волну оглушит Командира. Сразу открывай огонь.', en: 'Dash through the shockwave to stun him, then fire.' },
    butcher: { ru: 'Крюк летит прямо в тебя. Рывком порви цепь.', en: 'Dash through the hook to break his chain.' },
    fire_chief: { ru: 'После тарана стреляй в баллон за спиной Бригадира.', en: 'After his charge, shoot the tank on his back.' },
    matriarch: { ru: 'Стреляй по коконам, пока они не вылупились. Матриарх ослабнет.', en: 'Shoot an egg before it hatches to stun the Matriarch.' },
    warden: { ru: 'Прорвись рывком сквозь молнию. Разряд ударит по Карателю.', en: 'Dash through the bolt to shock the Warden.' },
    general_z: { ru: 'Рывок навстречу клинку вернёт его в Генерала.', en: 'Dash into a blade to send it back at the General.' },
    alpha_butcher: { ru: 'Тесак возвращается. Отбей его рывком на любом пролёте.', en: 'The axe comes back. Dash into it on either pass.' },
    colossus: { ru: 'Разбей шар на гребне волны. Она ударит по Колоссу.', en: 'Break the orb on the wave to send it back at the Colossus.' },
    overlord: { ru: 'Когда загорится ядро, стреляй без пауз или уходи за спину.', en: 'Fire at the glowing core to stop the beam or get behind him.' },
    21: { ru: 'Рывок навстречу тарану сорвёт бронеплиту.', en: 'Dash into a charge to strip off a shoulder plate.' },
    27: { ru: 'Третий клинок вернётся. Отбей его рывком.', en: 'The third blade comes back. Dash to return it.' }
  };

  const GameEngine = {
    active: false,
    paused: false,
    ended: false,
    mode: 'campaign',
    journey:null,
    range:null,
    get fieldKit(){return this.journey?.trophy||this.range?.trophy;},
    worldLeft:0,
    get onRoad(){return this.journey?.mode==='road';},
    get atExit(){return this.journey?.mode==='out';},
    get travelling(){return !!this.journey && this.journey.mode!=='field';},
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
      // Leave room for kerbs and service channels on the near side of the road.
      const pier = this.dayConfig?.missionId === 'd1_m0';
      return Math.max(250, Math.min(h - 72, Math.floor(h * (pier ? .865 : .836))));
    },

    setViewport(w, h, hasTouch, zoomOnly = false) {
      const oldGround = this.groundY;
      const previousWidth = this.viewWidth;
      this.touchLayout = hasTouch ? global.MobileControls.readLayout(global.__WORLD_ZOOM__ || 1, zoomOnly) : null;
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
        zs[i].y = this.groundY + (zs[i].floorOffset||0);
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
        combat.bullets, combat.pickups, combat.grenades, combat.toxicClouds, combat.bioCocoons, combat.devices,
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

      this.isReplay = !!this.dayConfig?.replay && global.FieldLog.canReplay(this.dayConfig);
      // A retry must retain its replay flag, including the first day and final boss.
      if (this.dayConfig?.replay && !this.isReplay) {
        this.dayConfig = global.SaveManager.getDayStageState(global.SaveManager.state.unlockedDay).activeMission;
      }

      this.worldLeft=0;
      this.range=null;
      this.journey=global.Journey?.begin(this,options)||null;
      if(this.journey)global.TrailKit.rank(this);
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
      if (this.shore || this.dayConfig?.missionId === 'd1_m0') global.refreshGameViewport?.(true);
      this.paused = false;
      this.ended = false;
      this._finish = null;
      this.groundY = this._computeGroundY(this.viewWidth || 1280, this.viewHeight || 720);
      this.laneTop = this.groundY;
      this.laneBottom = this.groundY;
      this.time = 0;
      this._counterWordUntil = 0;
      this.elapsed = 0;
      this.hitstop = 0;
      this._lastKillBeat = -1;
      this.cameraImpulse = this.recoilX = 0;
      this.kills = 0;
      this.nestsDestroyed = 0;
      this.bioCasesCollected = 0;
      this.trainScrollX = 0;
      this.trainSpeedMult = 1.0;
      this.trainBrakeState = 'cruise';
      this.trainBrakeTimer = 0;
      this.trainNextBrakeAt = 8.5;
      this.rail=this.dayConfig?.type==='subway_train' ? global.Rail.create(this) : null;
      this._trainDodgeRewardedThisBrake = false;
      this._trainCleared = false;
      this._trainJointCd = 0.5;
      this.elitesKilled = 0;
      this.lootCash = 0;
      this.lootGems = 0;
      // Items picked up this run. Reviving keeps the counters. No inventory or save changes.
      this.runLoot = this.mode === 'endless' ? { medkits: 0, crates: 0, boosts: 0 } : null;
      this.bossSpawned = false;
      this.bossPhase3Red = false;
      this._showCritAfter=0;
      this._idleArrowAt=null;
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
      global.FieldLog.start(this);

      this.player = global.PlayerSystem.createPlayer(this);
      global.BattlePrint?.start(this);
      this.cameraX = this.player.x - this.viewWidth * 0.45;
      global.Shore.init(this);
      // The companion must spawn relative to the final mission start.
      if (global.PropsSystem) global.PropsSystem.setupForMission(this);
      this.blitz = global.Blitz?.create(this.dayConfig) || null;
      this.night = global.Night?.create(this) || null;
      this.survival = global.Survival.create(this);
      this.route = global.Route?.create(this,global.PropsSystem) || null;
      global.Transmissions.setup(this);
      this._prologueShellCd = 2.4;
      this.keys = {};
      this.lastMoveDir=0;
      this.touchState = { left: false, right: false, up: false, down: false, fire: false };
      this.pointerShooting = false;

      if(!options.carry)global.YandexSDK.gameplayStart();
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
      } else if (this.dayConfig && this.dayConfig.day > 1) {
        if (this.dayConfig.trialWeapon && global.GameData.WEAPON_MAP[this.dayConfig.trialWeapon]) {
          const twObj = global.GameData.WEAPON_MAP[this.dayConfig.trialWeapon];
          const twName = twObj.name[lang] || twObj.name.ru;
          if(!this.journey)global.EventBus.emit('mission:banner', {
            text: (lang === 'ru' ? 'На пробу • ' : 'Trial • ') + twName
          });
          // Teach switching on the first trial only. Later trials retain the weapon label.
          if (this.dayConfig.missionId === 'd2_m1' && this.player.equipped.length > 1) {
            this._radioEvents.push({
              t: 2.25,
              s: lang === 'ru' ? 'ОРУЖИЕ' : 'WEAPONS',
              m: isTouch || global.__IS_MOBILE_DEVICE__
                ? (lang === 'ru' ? 'Смени оружие. Нажми на значок вверху.' : 'Tap a weapon at the top to switch.')
                : (lang === 'ru' ? 'Смена оружия · клавиши 1–4' : 'Switch weapons with 1–4.'),
              p: './assets/radio.svg'
            });
          }
        } else if (this.biomeKey === 'art_test') {
          global.EventBus.emit('mission:banner', { text:this.dayConfig.title?.[lang] || 'ART_TEST_LOCATION' });
        }

        // The briefing carries the location name. In combat only introduce a
        // new mechanic, a loaned weapon or a specific enemy response.
        const mType = this.dayConfig.type;
        if (!this.journey && mType === 'defend' && this.dayConfig.day === 4) {
          this._radioEvents.push({
            t: 3, s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru' ? 'Пять убийств у генератора зарядят катушку.' : 'Five kills near the generator charge its coil.',
            p: './assets/radio.svg'
          });
          this._radioEvents.push({
            t:13.6, s:lang==='ru'?'ШТАБ':'HQ',
            m:lang==='ru'?'Наступи на искрящий люк. Ток ударит по орде.':'Step on the sparking hatch to shock the horde.',
            p:'./assets/radio.svg'
          });
        } else if (mType==='purge_nests' && this.dayConfig.day===8) {
          this._radioEvents.push({
            t:2.1,s:lang==='ru'?'БИОЛОГ':'BIOLOGIST',
            m:lang==='ru'?'Убей зомби у кокона и бей в зелёное ядро.':
              'Kill a zombie near the pod. Shoot the green core.',
            p:'./assets/radio.svg'
          });
        } else if (mType === 'convoy' && this.dayConfig.day===3) {
          this._radioEvents.push({
            t: 2.35,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Три убийства у фургона включат таран.'
              : 'Three kills near the van trigger a ram.',
            p: './assets/radio.svg'
          });
        } else if (!this.journey && mType==='hunt_elites' && this.dayConfig.day===4) {
          this._radioEvents.push({
            t:1.45, s:lang==='ru'?'ОХОТА':'HUNT',
            m:lang==='ru' ? 'Убей носителя батареи или порви провод рывком.'
              : 'Kill the battery carrier or dash through the cable.',
            p:'./assets/radio.svg'
          });
        } else if (mType === 'blitz') {
          this._radioEvents.push({
            t: 2.35,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'Бей по вожаку с огненным следом. Он собьёт стаю.'
              : 'Hit the fiery leader to topple the pack.',
            p: './assets/radio.svg'
          });
        } else if (mType === 'bio_retrieval' && this.dayConfig.day === 5) {
          this._radioEvents.push({
            t: 2.1,
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: lang === 'ru'
              ? 'С кейсом убей двоих вблизи и оставь ледяной след.'
              : 'Two close kills with a case give you speed and an ice trail.',
            p: './assets/radio.svg'
          });
        } else if (mType === 'boss') {
          const cue = bossRadio[this.dayConfig.day] || (this.dayConfig.isDebut && bossRadio[this.dayConfig.bossId]);
          if (cue && !(this.journey&&(options.resume?.atBoss || this.dayConfig.day>=24))) this._radioEvents.push({
            t: this.journey?.5:12.35, beforeKills: this.journey?0:Math.max(1,Math.floor((this.dayConfig.killQuota||45)*.45)-6),
            s: lang === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ',
            m: cue[lang] || cue.ru,
            p: './assets/radio.svg'
          });
        }

        if (this.biomeKey !== 'art_test' && this.dayConfig.day >= 2 && mType !== 'boss' && mType !== 'blackout_hold' && mType !== 'subway_train' && ((this.dayConfig.day + (this.dayConfig.slot || 0)) % 3 === 1)) {
          this._scheduledBlackoutAt = 14 + Math.random() * 5;
        }
      }

      if(this.journey)global.Journey.enter(this,options);
      if (this.onHudUpdate) this.onHudUpdate(true);
    },

    stopMission() {
      if (this.player) global.SaveManager.save();
      this.isReplay = false;
      this.journey=null;
      this.range=null;
      this.worldLeft=0;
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
      if(this.journey?.wait&&!global.Journey.ready(this))return;
      const slow = this.shore && this.time < this.shore.slowUntil && !global.VfxSystem.reduced;
      let step = Math.min(dt, 0.05) * (slow && !this.hitstop ? .59 : 1);

      if (this._finish) {
        this._advanceFinish(step);
        return;
      }

      // Spring back even while the impact briefly holds the actors.
      // Keep input, collision and enemy spawns in unshaken world space.
      if (this.cameraImpulse || this.recoilX) {
        const k=25, drag=Math.exp(-step*k);
        const speed=this.cameraImpulse+k*this.recoilX;
        this.recoilX=(this.recoilX+speed*step)*drag;
        this.cameraImpulse=(this.cameraImpulse-speed*k*step)*drag;
        if (Math.abs(this.recoilX)<.01 && Math.abs(this.cameraImpulse)<.1)
          this.cameraImpulse=this.recoilX=0;
      }
      if (this.hitstop > 0) {
        // Preserve the unfrozen part of this frame. For example, a 34 ms
        // impact at 30 Hz should not freeze a second complete frame.
        const held=Math.min(step,this.hitstop);
        this.hitstop-=held;
        if (this.shakeTime > 0) this.shakeTime = Math.max(0,this.shakeTime-held);
        step-=held;
        if(step<1e-8)return;
      }

      this.time += step;
      if(!this.travelling)this.elapsed += step;
      if(this.journey)global.Journey.before(this,step);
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
          if (!this.survival && !this.journey?.push && (this.night || this.dayConfig?.day<=6)) global.EventBus.emit('mission:banner', {
            text: this.night
              ? (lang==='ru' ? '4 убийства в луче · факел за спиной' : '4 kills in the beam light a rear flare')
              : (lang==='ru' ? 'В темноте комбо ×2' : 'Double combo in the dark')
          });
        }
      }
      if (!this.travelling && this._radioEvents && this._radioEvents.length) {
        for (let ri = this._radioEvents.length - 1; ri >= 0; ri--) {
          const ev = this._radioEvents[ri];
          if (this.elapsed>=ev.t || (ev.beforeKills && this.kills>=ev.beforeKills)) {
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

      if (!this.travelling && this.dayConfig && this.dayConfig.type === 'subway_train') {
        global.Rail.update(this);
        if (this._finish || this.ended) return;
        this._updateSubwayTrainBraking(step);
        // Roll into the station gradually. Walking left cannot accelerate
        // the cars again when the last bogie is already at the platform.
        const roof=this.journey?.roof;
        if(roof){
          const k=Math.max(0,Math.min(1,(roof.finish-roof.furthest-18)/736));
          this.trainSpeedMult=Math.min(this.trainSpeedMult,.12+.88*k*k*(3-2*k));
        }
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

      if(!this.travelling && this.nests.length)global.Roots.approach(this);
      global.PlayerSystem.update(step, this);
      if (this._finish || this.ended) return;
      global.WeaponSystem.updateTurrets(step, this);
      if (!this.travelling && this.dayConfig?.type === 'defend') {
        this._updateCoil(global.PropsSystem.generator);
        if (this._finish || this.ended) return;
      }
      if (this.night&&!this.travelling) global.Night.update(this,step);
      if (this.route&&!this.travelling) global.Route.update(this,step);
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
      if(!this.travelling)global.Transmissions.update(this,step);
      if(this.journey && global.Journey.update(this,step))return;
      if(this.range)global.Trophies.update(this,this.range);
      if(!this.travelling)this._checkMissionObjective();
      if(this.travelling){
        global.Journey.camera(this,step);
        this.onHudUpdate?.(false);
        return;
      }
      // The boss collapse has already committed the final HUD. Do not
      // run the free camera or dispatch another HUD tick in that frame.
      if(this.ended || (this._finish && this.dayConfig?.type==='boss'))return;

      if (this.shore) {
        global.Shore.camera(this,step);
        this.onHudUpdate?.(false);
        return;
      }
      if(this.journey?.roof){
        const q=this.journey.roof,lock=q.locks[q.index];
        const back=lock?.live||this.trainBrakeState==='warn';
        const ratio=back?.562:this.player.vx<-1?.505:.385;
        const to=this.player.x-this.viewWidth*ratio;
        this.cameraX+=(to-this.cameraX)*(1-Math.exp(-step*5.25));
        this.onHudUpdate?.(false);
        return;
      }
      const screenX = this.player.x - this.cameraX;
      const forwardPush = !!this.journey?.push || this.journey?.approach&&!this.bossSpawned || this.dayConfig && (this.dayConfig.type === 'reach' || this.dayConfig.type === 'convoy');
      const leftMargin = this.viewWidth * (forwardPush ? 0.24 : 0.28);
      const rightMargin = this.viewWidth * (forwardPush ? .40 : .68);
      let desiredCam = this.cameraX;
      if (screenX < leftMargin) desiredCam = this.player.x - leftMargin;
      else if (screenX > rightMargin) desiredCam = this.player.x - rightMargin;
      const duel = this.mode==='campaign' && this.bossSpawned && this.getActiveBoss();
      const van=this.convoyVan;
      const entry=this.journey?.approach;
      if(entry?.side===-1 && entry.warn!=null && entry.hit==null){
        const pan=Math.max(0,Math.min(1,(this.player.x-entry.goal+487)/490));
        const framing=this.player.x-this.viewWidth*(.4+.243*pan);
        this.cameraX+=(framing-this.cameraX)*(1-Math.exp(-step*5.7));
      }else if(van && !van.delivered && this.dayConfig?.type==='convoy'){
        // Keep the rear ladder in view even with Alex at the bonnet. Shift
        // the frame gradually on an ambush without tracking the leaping body.
        const span=this.viewWidth;
        const gap=this.player.x-van.x;
        const help=van.job;
        const rear=help ? help.kind==='push'||help.phase==='seek'&&help.dir===-1 : van.boarded===1;
        const x=help ? van.x+gap*.48-span*(rear?.579:.357) : van.x+gap*.21-span*(rear?.51:.447);
        const center=Math.min(this.player.x-span*.266,Math.max(this.player.x-span*.698,x));
        const rate=Math.abs(gap)>span*.38 ? 8.6:5.7;
        this.cameraX+=(center-this.cameraX)*(1-Math.exp(-step*rate));
      }else if(this.dayConfig?.type==='bio_retrieval'||this.dayConfig?.type==='purge_nests'){
        this._followObjective(step);
      }else if(this.dayConfig?.type==='hunt_elites'){
        // Frame the patrol as a pair. Nameplates and wind-ups must have
        // space inside the viewport even before the officer starts a rush.
        const unit=this.zombies.find(z=>z.isHuntTarget&&!z._dead);
        const w=this.viewWidth,x=this.player.x;
        const truck=this.journey?.raid;
        const focus=unit?.x??(truck?global.Intercept.goal(this,truck):x);
        const limit=w*(truck ? .196 : .155);
        const ahead=Math.max(-limit,Math.min(limit,(focus-x)*.35));
        const shift=x-w*.5+ahead-this.cameraX;
        const speed=this.player.hitch?11:desiredCam===this.cameraX?(unit?3.9:truck?5.4:2.5):8.3;
        this.cameraX+=shift*(1-Math.exp(-step*speed));
      }else if (duel?.duel) {
        // Keep both fighters clear of the touch controls. Allow either
        // fighter to cross the other without a camera flip or a snap.
        const span=duel.x-this.player.x;
        const bus=this.journey?.grid;
        const pad=this.viewWidth*(bus?.last?.spent>this.time-.62?.283:.186);
        const offset=Math.max(-pad,Math.min(pad,span*(bus?.last?.spent>this.time-.62?.48:.42)));
        const framing=this.player.x-this.viewWidth*.5+offset;
        const slack=this.viewWidth*.026;
        const drift=framing-this.cameraX;
        if(Math.abs(drift)>slack){
          const speed=bus&&Math.abs(span)>this.viewWidth*.54?8.2:desiredCam===this.cameraX ? 3.1 : 8;
          this.cameraX+=Math.sign(drift)*(Math.abs(drift)-slack)*(1-Math.exp(-step*speed));
        }
      } else {
        this.cameraX += (desiredCam - this.cameraX) * (1 - Math.exp(-step * 10));
      }

      if (this.onHudUpdate) this.onHudUpdate(false);
    },

    // These runs change direction at every collection or turn into a
    // gunfight beside a nest. The old wide dead zone left only a quarter
    // of the screen in front of Alex throughout the return journey.
    _followObjective(dt){
      const p=this.player,w=this.viewWidth;
      const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
      const q=global.PropsSystem;
      const target=q.drone?global.Extraction.target(q):this.nests.find(n=>!n.destroyed)?.x;
      const gap=(target??p.x)-p.x;
      const camera=p._travelView||(p._travelView={last:p.x,look:.05,pace:0});
      const v=clamp(-375,375,(p.x-camera.last)/Math.max(.001,dt));
      camera.last=p.x;
      const dir=Math.sign(v);
      const shooting=this.time-(p._lastFireAt??-5)<.31;
      const steady=global.VfxSystem.reduced;
      const ahead=steady?.091:.132;
      let look=camera.look;
      if(Math.abs(v)>49){
        // Keep both flanks readable while backing away and firing. A quick
        // change of aim on its own must not send the camera the other way.
        const near=clamp(0,1,(dir*gap-73)/(w*.25));
        const forward=shooting&&p.facing!==dir?.19:.6+.4*near;
        look=dir*ahead*forward;
      }else if(shooting && look*p.facing<-.04){
        look=0;
      }
      const rate=steady?3.9:4.7;
      const limit=dt*(steady?.26:.48);
      camera.look+=clamp(-limit,limit,(look-camera.look)*(1-Math.exp(-dt*rate)));
      camera.pace+=(v-camera.pace)*(1-Math.exp(-dt*13));
      const frame=p.x-w*(.5-camera.look)+camera.pace*.073;
      const distance=frame-this.cameraX;
      // Preserve very small shifts of the thumb as footwork inside the shot.
      const offset=Math.sign(distance)*Math.max(0,Math.abs(distance)-w*.012);
      const speed=p.dashTimer>0||Math.abs(offset)>w*.19?12.5:9.4;
      this.cameraX+=offset*(1-Math.exp(-dt*speed));
    },

    _updateCoil(gen) {
      global.Defense.update(this,gen);
    },

    _updateSubwayTrainBraking(step) {
      const p = this.player;
      if (!p || this.ended) return;
      const cfg = this.dayConfig || {};
      const roof=this.journey?.roof;
      const railTime = roof?.clock ?? this.elapsed;
      const timeLeft = (cfg.target || 45) - railTime;
      const zombies = (global.EnemySystem && global.EnemySystem.zombies) ? global.EnemySystem.zombies : [];
      const visLeft = this.cameraX - 45;

      if (this.trainBrakeState === 'cruise') {
        this.trainSpeedMult = Math.min(1.0, (this.trainSpeedMult || 1.0) + step * 1.4);
        if (railTime >= this.trainNextBrakeAt && timeLeft > 5.5 && (!roof || roof.finish-roof.furthest>754)) {
          this.trainBrakeState = 'warn';
          this.trainBrakeTimer = this.rail.schedule.warn;
          this.rail.brakes++;
          this.rail.brakePay=false;
          this.rail.brakeFailed=false;
          this._trainDodgeRewardedThisBrake = false;
          this._trainCleared = false;
          global.EventBus.emit('train:brake_warn', {});

          // Fill a gap from outside the frame. Nothing materialises on the roof.
          let marked = 0;
          for (const z of zombies) {
            if (z._dead || z.hp<=0 || z.isBoss || z.isMiniBoss || z.trainLaunched || z.railJump) continue;
            if (z.x >= visLeft && z.x < p.x - 18) {
              z._trainBrakeMarked = true;
              marked++;
            }
          }
          for(let i=marked;i<2;i++){
            const lead=cfg.day>=18 && this.rail.brakes%2===0 ? 'exploder' : 'runner';
            const kind=i===0 ? lead : cfg.day>=6?'runner':'walker';
            const ref=global.EnemySystem.spawnZombieAt(visLeft-11-(i-marked)*47,kind,cfg.hpScale,this);
            ref._trainBrakeMarked=true;
          }
        }
      } else if (this.trainBrakeState === 'warn') {
        this.trainBrakeTimer -= step;
        const frac = Math.max(0, Math.min(1, 1 - this.trainBrakeTimer / this.rail.schedule.warn));
        this.trainSpeedMult = 1.0 - frac * 0.72;
        // Rhythmic heavy steel brake shudder
        if (Math.random() < 0.35) this.addShake(1.8 + frac * 2.4, 0.06);
        // Keep newly entered left-side zombies marked too
        for (let i = 0; i < zombies.length; i++) {
          const z = zombies[i];
          if (z && !z._dead && z.hp > 0 && !z.isBoss && !z.isMiniBoss && !z.trainLaunched && !z.railJump && z.x >= visLeft && z.x < p.x - 18) {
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
            if (!z || z._dead || z.hp <= 0 || z.isBoss || z.isMiniBoss || z.trainLaunched || z.railJump) continue;
            if (z._trainBrakeMarked || (z.x >= visLeft && z.x < p.x - 12)) {
              toLaunch.push(z);
            }
          }
          // Sort closest-to-player first, cap at 6 flying zombies per volley for clean readability & fairness
          toLaunch.sort((a, b) => b.x - a.x);
          const count = Math.min(6, toLaunch.length);
          this._trainCleared = count===0;
          if (!count) global.Rail.reward(this,'clear');
          for (let idx = 0; idx < count; idx++) {
            const z = toLaunch[idx];
            const dist = Math.max(200, (p.x - z.x) + 155);
            const flightT = 0.48 + idx * 0.045;
            z._trainBrakeMarked = false;
            z.trainLaunched = true;
            z._trainHitPlayer = false;
            z._trainDodged = false;
            z._trainRicochet = false;
            z._trainFlightAge = 0;
            z._trainLaunchDelay = .095 + Math.min(.13,idx*.039);
            z._trainTargetX = p.x;
            z.launchVx = Math.max(780, Math.min(1420, dist / flightT));
            z.jumpZ = Math.max(z.jumpZ || 0, 0);
            z.jumpVz = 375 + (idx % 3) * 42;
            z.launchRot = 0;
            z._trainFlightTime = (z.jumpVz + Math.sqrt(z.jumpVz*z.jumpVz + 2120*z.jumpZ))/1060;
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
        // A shot in mid-air or a step clear also counts. Resolve as soon
        // as the last body is gone so the warning never outlives the danger.
        if (!this.rail.brakePay && !this.rail.brakeFailed &&
            (this.trainBrakeTimer<=0 || !zombies.some(z=>z.trainLaunched && !z._dead && z.hp>0))) {
          this._trainCleared=true;
          global.Rail.reward(this,'clear');
        }
        if (this.trainBrakeTimer <= 0) {
          this.trainBrakeState = 'recover';
          this.trainBrakeTimer = 1.65;
          this.trainNextBrakeAt = this.rail.schedule.stops[this.rail.brakes] ?? Infinity;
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
      if(this.journey){
        if(!victory)return global.Journey.fall(this);
        if(this.travelling)return;
        if(!bossWin)return this.endMission(true);
      }
      const last = (bossWin && this.corpses.find(c => c.bossId)) || this.corpses[this.corpses.length-1];
      if (bossWin) this.player.invuln = 0;
      const delivery = this.dayConfig?.type === 'bio_retrieval' && global.PropsSystem.bioCasesDelivered;
      const purge = this.dayConfig?.type==='purge_nests';
      const seconds = victory
        ? Math.max(delivery ? .93 : purge ? .77 : 0,last ? (last.fallTime || .47) + .09 - (last.age || 0) : 0)
        : .58;
      if (seconds <= .09 || this.mode === 'prologue') return this.endMission(victory);
      this._finish = { victory, seconds, time:0 };
      if (bossWin && last?.bossId) global.Duel.end(this,last);
      this.hitstop = 0;
      if(!this.journey)this.pointerShooting = false;
      for (const body of this.corpses) body.dominoActive = false;
      const p = this.player;
      p.vx = p.vy = p.dashTimer = p.meleeLungeVx = 0;
      if (!victory) p.reloading = false;
      if (bossWin) this.onHudUpdate?.(true);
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
      if(f.duel) global.Duel.after(this,dt);
      global.VfxSystem.update(dt, this.laneBottom);
      if (phase >= 1){
        if(f.returning)return global.Journey.restart(this);
        this.endMission(f.victory);
      }
    },

    _checkMissionObjective() {
      if (this.mode !== 'campaign' || !this.dayConfig) return;
      const cfg = this.dayConfig;
      if (this.shore) {
        if (this.shore.answerAt != null && this.time-this.shore.answerAt >= (this.journey?1.32:2.65)) this._finishOnContact(true);
        return;
      }
      if(this.journey?.roof){
        if(this.journey.roof.ready)this._finishOnContact(true);
        return;
      }
      if(this.journey?.push){
        if(this.journey.push.finished)this._finishOnContact(true);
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
      else if (cfg.type==='defend' && (this.generator?.dynamo?
        this.generator.dynamo.done&&this.generator.hp>0:
        this.elapsed>=cfg.target&&(!this.generator||this.generator.hp>0))) this._finishOnContact(true);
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
      if(this.journey){
        if(!victory)return global.Journey.fall(this);
        if(this.travelling)return;
      }else{
        this.ended = true;
        this._victoryBannerShown = false;
        this.pointerShooting = false;
        this.keys = {};
        this.touchState = { left: false, right: false, up: false, down: false, fire: false };
        if (global.resetAllInputs) global.resetAllInputs();
        if (this.onHudUpdate) this.onHudUpdate(true);
        global.YandexSDK.gameplayStop();
        global.EventBus.emit('music:mode', { mode: 'none' });
      }

      if(this.journey?.patrol){
        global.Journey.bank(this);
        const s=global.SaveManager;
        s.state.coins+=Math.round(this.lootCash);s.state.gems+=this.lootGems||0;
        s.state.totalKills+=this.kills;s.state.dailyKillsToday+=this.kills;
        this.kills=this.lootCash=this.lootGems=0;
        s.save();
        this.onHudUpdate?.(true);
        return;
      }
      const performance=global.FieldLog.summary(this,victory);
      if (victory) {
        const hpRatio = this.player.hp / this.player.maxHp;
        const stars = hpRatio >= 0.7 ? 3 : (hpRatio >= 0.35 ? 2 : 1);
        const sharp = !this.shore || (this.shore.focusKills > 0 && this.shore.barrelKills >= 3 && this.shore.bestVolley >= 3);
        const rank = hpRatio >= 0.85 && sharp ? 'S' : (hpRatio >= 0.55 ? 'A' : (hpRatio >= 0.25 ? 'B' : 'C'));
        const rankGemBonus = (rank === 'S' && this.dayConfig && this.dayConfig.type === 'boss') ? 1 : 0;
        const shoreBonus = this.firstRun && !global.SaveManager.state.prologueDone;
        const bonus = this.isReplay ? 0 : (this.dayConfig ? this.dayConfig.reward : 0) + (shoreBonus ? 1500 : 0);
        if (this.firstRun) {
          global.SaveManager.state.tutorialsDone.moveShootDone = true;
          global.SaveManager.state.prologueDone = true;
        }
        const hpBonus = hpRatio >= 0.99 ? Math.round(bonus * 0.10) : 0;
        const mId = this.dayConfig && this.dayConfig.missionId;
        const bonusGems = (this.dayConfig ? (this.dayConfig.gems || 1) : 1) + rankGemBonus;
        const totalCash = this.lootCash + bonus + hpBonus;
        const totalGems = this.isReplay ? 0 : this.lootGems + bonusGems + (shoreBonus ? 2 : 0);

        // Only a completed perimeter run changes the opening armour on the
        // final encounter. The benefit survives a reload and failed retries.
        if(!this.isReplay && mId==='d30_m0'){
          const feeds=this.nests.filter(n=>n.ruptured).length;
          const save=global.SaveManager;
          save.state.brokenFeeds=Math.max(global.Roots.armorLoss(save)/20,feeds);
        }
        if(this.journey)global.Journey.bank(this);
        const progRes = this.isReplay ?
          global.SaveManager.completeReplay(mId, stars, this.kills, totalCash) :
          global.SaveManager.completeDay(
          this.dayConfig.day,
          stars,
          this.kills,
          totalCash,
          totalGems,
          mId,
          this.dayConfig.type === 'boss'
        );
        if(this.journey){
          this.journey.lastField={rank,stars,kills:this.kills+(this.journey.fieldKills||0),totalCash,totalGems,performance};
          this.kills=this.lootCash=this.lootGems=0;
          this.onHudUpdate?.(true);
          return;
        }
        global.EventBus.emit('mission:ended', { victory: true });
        if (this.onMissionEnd) {
          this.onMissionEnd({
            victory: true, performance, replay: this.isReplay, wasBoss: this.dayConfig.type === 'boss',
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
        if (this.lootGems > 0 && !this.isReplay) {
          global.SaveManager.addGems(this.lootGems);
          this.lootGems = 0;
        }
        global.EventBus.emit('mission:ended', { victory: false });
        if (this.onMissionEnd) {
          this.onMissionEnd({
            victory: false, performance, replay: this.isReplay, mode: this.mode,
            day: this.dayConfig ? this.dayConfig.day : 0,
            wave: this.endlessWave, kills: this.kills,
            survival: this.survival && { cleared:this.survival.cleared, bosses:this.survival.bosses,
              officers:this.survival.officers, seconds:Math.floor(this.time) },
            salvaged, runLoot: this.runLoot && { ...this.runLoot }, failedObjective: this.failedObjective(),
            canRevive: !this.revivedOnce && this.player?.hp <= 0 && !this.failedObjective() && this.mode !== 'training'
          });
        }
      }
    },

    finalizeDefeatSave(salvaged) {
      global.SaveManager.recordDefeat(this.kills, salvaged, this.mode === 'endless' ? this.endlessWave : 0, this.isReplay);
    }
  };

  // Player bullets resolve before hostile projectiles. Protect a completed
  // objective until the end-of-tick check, after loot and corpses are recorded.
  global.EventBus.on('enemy:killed', ({ zombie }) => {
    const eng = GameEngine;
    if (!eng.travelling && eng.dayConfig?.type === 'defend' && eng.mode === 'campaign' && !eng.ended && !eng._finish) {
      global.Defense.onKill(eng,global.PropsSystem.generator,zombie);
    }
    if (!zombie.isBoss || eng.mode !== 'campaign' || eng.dayConfig?.type !== 'boss' ||
        !eng.bossSpawned || eng.ended || eng._finish || eng.player.hp <= 0) return;
    eng.player.invuln = Math.max(eng.player.invuln || 0, .1);
  });

  global.GameEngine = GameEngine;
})(window);
