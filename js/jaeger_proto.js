(function (global) {
  'use strict';

  // ============================================================================
  // STANDALONE PROTOTYPE: «ЕГЕРЬ ПРОТИВ ТИТАНА» (PACIFIC RIM MECH VS KAIJU DUEL)
  // Isolated sandbox prototype launched from #btn-open-jaeger right next to ТЕСТ.
  // Zero coupling/mutation to campaign SaveManager or regular zombie missions!
  // ============================================================================

  const BOSS_ROSTER = [
    { id: 'colossus',      ru: 'ОБЪЕКТ Z-0: БЕГЕМОТ',   en: 'PROJECT Z-0: BEHEMOTH',  hp: 6200, armor: 1800, h: 520, spd: 138, dmg: 26, col: '#ef4444' },
    { id: 'juggernaut',    ru: 'ЦИТАДЕЛЬ ОМОН-Z',       en: 'BASTION JUGGERNAUT',     hp: 4800, armor: 2200, h: 470, spd: 126, dmg: 24, col: '#f59e0b' },
    { id: 'butcher',       ru: 'ТИТАН-МЯСНИК',          en: 'CLEAVER TITAN',          hp: 5200, armor: 1100, h: 480, spd: 146, dmg: 25, col: '#dc2626' },
    { id: 'fire_chief',    ru: 'ИНФЕРНО-КОЛОСС',        en: 'INFERNO COLOSSUS',       hp: 5500, armor: 1500, h: 486, spd: 142, dmg: 26, col: '#f97316' },
    { id: 'matriarch',     ru: 'МАТРИАРХ РАЗЛОМА',      en: 'RIFT MATRIARCH',         hp: 5400, armor: 1200, h: 492, spd: 136, dmg: 25, col: '#84cc16' },
    { id: 'warden',        ru: 'ЖЕЛЕЗНЫЙ СТРАЖ Z',      en: 'IRON WARDEN TITAN',      hp: 5800, armor: 2400, h: 495, spd: 130, dmg: 27, col: '#38bdf8' },
    { id: 'general_z',     ru: 'КАЙДЗЮ-ГЕНЕРАЛ Z',      en: 'WARLORD GENERAL Z',      hp: 6400, armor: 1700, h: 500, spd: 150, dmg: 28, col: '#f43f5e' },
    { id: 'alpha_butcher', ru: 'АЛЬФА-ЖНЕЦ Ω',          en: 'ALPHA REAPER OMEGA',     hp: 6800, armor: 1600, h: 510, spd: 156, dmg: 30, col: '#e11d48' },
    { id: 'overlord',      ru: 'ОВЕРЛОРД РАЗЛОМА Z-9',  en: 'RIFT OVERLORD Z-9',      hp: 7600, armor: 2600, h: 536, spd: 152, dmg: 32, col: '#c084fc' }
  ];

  const POD_MODS = [
    { id: 'missiles', ru: 'КАССЕТА «ГРАД-7»',   en: 'SALVO POD ×7',     cd: 5.2, col: '#f97316' },
    { id: 'harpoon',  ru: 'ЭЛЕКТРО-ГАРПУН',     en: 'SHOCK HARPOON',    cd: 6.0, col: '#38bdf8' },
    { id: 'mortar',   ru: 'ТЕРМО-МОРТИРА ×3',   en: 'PLASMA MORTAR ×3', cd: 5.8, col: '#facc15' }
  ];

  const JaegerProto = {
    active: false,
    returnScreen: 'menu',
    bossIdx: 0,
    podIdx: 0,
    assetsLoaded: false,
    images: {},
    time: 0,
    worldW: 1960,
    cameraX: 0,
    waterY: 610,
    shakeTime: 0,
    shakeMag: 0,
    hitstop: 0,
    lightningFlash: 0,
    nextLightning: 4.5,
    outcome: null, // null | 'victory' | 'defeat'
    bannerText: '',
    bannerTimer: 0,

    keys: {},
    touch: { left: false, right: false, fire: false },
    pointerFire: false,
    pointerDown: false,
    pointerX: 0,

    mech: null,
    boss: null,
    bullets: [],
    missiles: [],
    waves: [],
    orbs: [],
    splashes: [],
    sparks: [],
    texts: [],
    harpoonArc: null,

    preload() {
      if (this._loadingStarted) return;
      this._loadingStarted = true;
      const manifest = {
        bg: './assets/bg_jaeger_bay.jpg?v=v27',
        torso: './assets/parts/jaeger/torso.png?v=v27',
        pod: './assets/parts/jaeger/shoulder_pod.png?v=v27',
        cannon: './assets/parts/jaeger/arm_cannon.png?v=v27',
        sword: './assets/parts/jaeger/arm_sword.png?v=v27',
        thigh: './assets/parts/jaeger/thigh.png?v=v27',
        shin: './assets/parts/jaeger/shin.png?v=v27'
      };
      const keys = Object.keys(manifest);
      let done = 0;
      keys.forEach((k) => {
        const im = new Image();
        im.onload = () => {
          this.images[k] = im;
          done++;
          if (done >= keys.length) this.assetsLoaded = true;
        };
        im.onerror = () => {
          done++;
          if (done >= keys.length) this.assetsLoaded = true;
        };
        im.src = manifest[k];
      });
    },

    initDom() {
      if (this._domBound) return;
      this._domBound = true;
      this.preload();

      const bindTap = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        let skipNextClick = false;
        el.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          skipNextClick = true;
          setTimeout(() => { skipNextClick = false; }, 300);
          if (global.AudioEngine) global.AudioEngine.unlock();
          fn();
        });
        el.addEventListener('click', (e) => {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          if (skipNextClick) {
            skipNextClick = false;
            return;
          }
          if (global.AudioEngine) global.AudioEngine.unlock();
          fn();
        });
      };

      bindTap('btn-jg-exit', () => this.stop());
      bindTap('btn-jg-prev-boss', () => this.selectBoss(this.bossIdx - 1));
      bindTap('btn-jg-next-boss', () => this.selectBoss(this.bossIdx + 1));
      bindTap('btn-jg-cycle-pod', () => this.cyclePodMod());
      bindTap('btn-jg-restart', () => this.resetMatch());

      bindTap('btn-jg-arm-swap', () => this.togglePrimaryArm());
      bindTap('btn-jg-mod-pod', () => this.fireShoulderPod());
      bindTap('btn-jg-mod-guard', () => this.triggerHydroGuard());
      bindTap('btn-jg-mod-beam', () => this.fireChestBeam());

      const bindHold = (id, key) => {
        const el = document.getElementById(id);
        if (!el) return;
        const setH = (val, e) => {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          this.touch[key] = val;
          el.classList.toggle('pressed', val);
        };
        el.addEventListener('touchstart', (e) => setH(true, e), { passive: false });
        el.addEventListener('touchend', (e) => setH(false, e), { passive: false });
        el.addEventListener('touchcancel', (e) => setH(false, e), { passive: false });
        el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') setH(true, e); });
        el.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') setH(false, e); });
        el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') setH(false, e); });
      };
      bindHold('jg-left-btn', 'left');
      bindHold('jg-right-btn', 'right');
      bindHold('jg-fire-btn', 'fire');

      window.addEventListener('keydown', (e) => {
        if (!this.active) return;
        if (e.code === 'Escape') {
          e.preventDefault();
          this.stop();
          return;
        }
        this.keys[e.code] = true;
        if (e.code === 'Digit1' || e.code === 'KeyQ') this.togglePrimaryArm();
        else if (e.code === 'Digit2' || e.code === 'KeyG') this.fireShoulderPod();
        else if (e.code === 'Digit3' || e.code === 'KeyE' || e.code === 'KeyC') this.triggerHydroGuard();
        else if (e.code === 'Digit4' || e.code === 'KeyF' || e.code === 'KeyR') this.fireChestBeam();
      });
      window.addEventListener('keyup', (e) => {
        if (this.keys[e.code]) this.keys[e.code] = false;
      });
    },

    start() {
      this.initDom();
      if (global.GameEngine && global.GameEngine.active) {
        global.GameEngine.stopMission();
      }
      this.returnScreen = (global.GameUI && global.GameUI.currentScreen && global.GameUI.currentScreen !== 'hud')
        ? global.GameUI.currentScreen
        : 'menu';

      // Hide standard screens & top bar, show Jaeger HUD
      ['screen-menu', 'screen-journal', 'screen-armory', 'hud', 'top-bar'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      const jgHud = document.getElementById('jaeger-hud');
      if (jgHud) jgHud.classList.remove('hidden');

      this.active = true;
      this.keys = {};
      this.touch = { left: false, right: false, fire: false };
      this.pointerFire = false;
      if (global.AudioEngine) {
        global.AudioEngine.unlock();
        global.AudioEngine.setMusicMode('boss');
      }
      this.resetMatch();
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.keys = {};
      this.touch = { left: false, right: false, fire: false };
      this.pointerFire = false;
      const jgHud = document.getElementById('jaeger-hud');
      if (jgHud) jgHud.classList.add('hidden');
      if (global.GameUI) {
        global.GameUI.showScreen(this.returnScreen || 'menu');
      }
    },

    selectBoss(newIdx) {
      const n = BOSS_ROSTER.length;
      this.bossIdx = ((newIdx % n) + n) % n;
      this.resetMatch();
    },

    cyclePodMod() {
      this.podIdx = (this.podIdx + 1) % POD_MODS.length;
      if (this.mech) this.mech.podCd = 0;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const mod = POD_MODS[this.podIdx];
      this.showBanner((lang === 'ru' ? 'ОБВЕС ПЛЕЧА: ' : 'SHOULDER POD: ') + (mod[lang] || mod.ru));
      this._syncHudLabels(true);
    },

    togglePrimaryArm() {
      if (!this.mech || this.outcome) return;
      this.mech.armMode = this.mech.armMode === 'cannon' ? 'sword' : 'cannon';
      this.mech.fireCd = 0.12;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      this.addText(
        this.mech.x,
        this.mech.y - 445,
        this.mech.armMode === 'sword'
          ? (lang === 'ru' ? 'ЦЕПНОЙ ПЛАЗМО-МЕЧ!' : 'PLASMA CHAIN-SWORD!')
          : (lang === 'ru' ? 'АВТОПУШКА «ВУЛКАН-88»!' : 'VULCAN-88 AUTOCANNON!'),
        this.mech.armMode === 'sword' ? '#fb923c' : '#38bdf8',
        true
      );
      if (global.EventBus) global.EventBus.emit('weapon:switched', { weaponId: 'sniper' });
      this._syncHudLabels(true);
    },

    resetMatch() {
      const bSpec = BOSS_ROSTER[this.bossIdx] || BOSS_ROSTER[0];
      this.time = 0;
      this.outcome = null;
      this.bullets = [];
      this.missiles = [];
      this.waves = [];
      this.orbs = [];
      this.splashes = [];
      this.sparks = [];
      this.texts = [];
      this.harpoonArc = null;
      this.shakeTime = 0;
      this.hitstop = 0;
      this.lightningFlash = 0.35;
      this.nextLightning = 4.2;

      this.mech = {
        x: 430,
        y: this.waterY,
        vx: 0,
        facing: 1,
        hp: 1000,
        maxHp: 1000,
        coreEnergy: 35, // Starts at 35% so player quickly reaches first Reactor Beam!
        armMode: 'cannon', // 'cannon' | 'sword'
        fireCd: 0,
        recoil: 0,
        swordSwing: 0,
        swordHitDone: false,
        podCd: 0,
        podKick: 0,
        guardTimer: 0,
        guardCd: 0,
        beamTimer: 0,
        stridePhase: 0,
        stepSplashCd: 0,
        invuln: 0.5,
        hitFlash: 0
      };

      this.boss = {
        spec: bSpec,
        id: bSpec.id,
        x: 1380,
        y: this.waterY,
        vx: 0,
        facing: -1,
        hp: bSpec.hp,
        maxHp: bSpec.hp,
        armor: bSpec.armor,
        maxArmor: bSpec.armor,
        height: bSpec.h,
        speed: bSpec.spd,
        damage: bSpec.dmg,
        state: 'march', // 'march' | 'wave_windup' | 'charge_windup' | 'charge' | 'spit_windup' | 'stunned'
        stateTimer: 1.8,
        actionCd: 2.2,
        meleeCd: 0,
        attackAnim: 0,
        attackDur: 0.85,
        exposedTimer: 0,
        animTime: 0,
        stepCd: 0.4,
        hitFlash: 0
      };

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      this.showBanner((lang === 'ru' ? 'ТИТАН В ЗАЛИВЕ: ' : 'KAIJU DETECTED: ') + (bSpec[lang] || bSpec.ru));
      this._syncHudLabels(true);
    },

    showBanner(txt) {
      this.bannerText = txt;
      this.bannerTimer = 2.6;
    },

    addShake(mag, dur) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, dur);
    },

    addSplash(x, count, power) {
      const n = count || 10;
      const pwr = power || 1;
      for (let i = 0; i < n; i++) {
        this.splashes.push({
          x: x + (Math.random() - 0.5) * 70,
          y: this.waterY - 4,
          vx: (Math.random() - 0.5) * 210 * pwr,
          vy: (-140 - Math.random() * 220) * pwr,
          r: 4 + Math.random() * 6 * pwr,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.70
        });
      }
    },

    addSparks(x, y, col, count) {
      for (let i = 0; i < (count || 12); i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 90 + Math.random() * 260;
        this.sparks.push({
          x: x, y: y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 60,
          col: col || '#fde047',
          r: 3 + Math.random() * 3.5,
          life: 0.28 + Math.random() * 0.20,
          maxLife: 0.48
        });
      }
    },

    addText(x, y, text, col, big) {
      this.texts.push({ x: x, y: y, text: text, col: col || '#fde047', big: !!big, life: 1.05, maxLife: 1.05 });
    },

    fireShoulderPod() {
      const m = this.mech, b = this.boss;
      if (!m || !b || this.outcome || m.beamTimer > 0) return;
      if (m.podCd > 0) return;
      const mod = POD_MODS[this.podIdx];
      m.podCd = mod.cd;
      m.podKick = 1.0;
      const dir = b.x >= m.x ? 1 : -1;
      m.facing = dir;
      const podX = m.x - dir * 56;
      const podY = m.y - 392;

      if (mod.id === 'missiles') {
        for (let i = 0; i < 7; i++) {
          this.missiles.push({
            kind: 'missile',
            x: podX + (Math.random() - 0.5) * 20,
            y: podY - i * 4,
            vx: dir * (160 + i * 38),
            vy: -280 - i * 36,
            dmg: 145,
            col: '#f97316',
            life: 2.8
          });
        }
        this.addShake(5.5, 0.18);
        if (global.EventBus) global.EventBus.emit('weapon:fired', { weaponId: 'rpg', isMech: true });
      } else if (mod.id === 'harpoon') {
        // Instant high-voltage harpoon tether snapping onto the Kaiju!
        this.harpoonArc = { x1: podX, y1: podY, x2: b.x, y2: b.y - b.height * 0.52, life: 0.55 };
        this.damageBoss(520, true, true, '#38bdf8');
        if (b.state === 'wave_windup' || b.state === 'spit_windup') {
          b.state = 'stunned';
          b.stateTimer = 1.8;
          b.exposedTimer = 2.4;
          const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
          this.addText(b.x, b.y - b.height - 24, lang === 'ru' ? 'ГАРПУН СБИЛ АТАКУ!' : 'HARPOON INTERRUPT!', '#38bdf8', true);
        } else {
          b.exposedTimer = Math.max(b.exposedTimer, 1.8);
        }
        this.addShake(8, 0.22);
        if (global.EventBus) global.EventBus.emit('weapon:fired', { weaponId: 'tesla' });
      } else {
        // 3 heavy arcing plasma mortars
        for (let i = 0; i < 3; i++) {
          const dist = b.x - podX + (i - 1) * 85;
          this.missiles.push({
            kind: 'mortar',
            x: podX,
            y: podY,
            vx: dist / 0.85,
            vy: -440 - i * 35,
            dmg: 310,
            col: '#facc15',
            life: 2.4
          });
        }
        this.addShake(6.5, 0.20);
        if (global.EventBus) global.EventBus.emit('weapon:fired', { weaponId: 'grenadelauncher' });
      }
    },

    triggerHydroGuard() {
      const m = this.mech;
      if (!m || this.outcome || m.guardCd > 0 || m.beamTimer > 0) return;
      m.guardTimer = 1.15;
      m.guardCd = 3.6;
      this.addSplash(m.x, 12, 0.9);
      if (global.EventBus) global.EventBus.emit('player:healed', { amount: 0 });
    },

    fireChestBeam() {
      const m = this.mech;
      if (!m || this.outcome || m.coreEnergy < 100 || m.beamTimer > 0) return;
      m.coreEnergy = 0;
      m.beamTimer = 1.65;
      m.facing = (this.boss && this.boss.x >= m.x) ? 1 : -1;
      this.addShake(14, 1.5);
      this.addSplash(m.x, 22, 1.5);
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      this.showBanner(lang === 'ru' ? '⚡ ВИХРЕВОЙ ЛУЧ РЕАКТОРА «АТЛАС-Z»!' : '⚡ VORTEX REACTOR CHEST BEAM!');
      if (global.EventBus) global.EventBus.emit('combat:explosion', { x: m.x, y: m.y - 200 });
    },

    damageBoss(rawDmg, pierceArmor, noCoreGain, sparkCol) {
      const b = this.boss, m = this.mech;
      if (!b || this.outcome) return;
      let dmg = rawDmg;
      const isExposed = b.exposedTimer > 0;
      if (isExposed) {
        dmg = Math.round(dmg * 2.25);
      } else if (b.armor > 0 && !pierceArmor) {
        const abs = Math.min(b.armor, Math.round(dmg * 0.62));
        b.armor -= abs;
        dmg = Math.max(8, dmg - abs);
        if (b.armor <= 0) {
          b.exposedTimer = 3.2;
          const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
          this.addText(b.x, b.y - b.height - 28, lang === 'ru' ? 'ПАНЦИРЬ ПРОБИТ! ЯДРО ОТКРЫТО!' : 'CARAPACE SHATTERED!', '#fde047', true);
          this.addShake(11, 0.30);
        }
      } else if (b.armor > 0 && pierceArmor) {
        b.armor = Math.max(0, b.armor - Math.round(dmg * 0.45));
      }

      b.hp = Math.max(0, b.hp - dmg);
      b.hitFlash = 0.06;
      if (!noCoreGain && m && m.beamTimer <= 0) {
        m.coreEnergy = Math.min(100, m.coreEnergy + dmg * 0.042);
      }
      this.addSparks(b.x - b.facing * 45, b.y - b.height * 0.52 + (Math.random() - 0.5) * 70, isExposed ? '#fde047' : (sparkCol || '#38bdf8'), isExposed ? 9 : 5);

      if (b.hp <= 0 && !this.outcome) {
        this.outcome = 'victory';
        this.addShake(18, 0.9);
        this.addSplash(b.x, 36, 2.0);
        this.addSparks(b.x, b.y - b.height * 0.5, '#fde047', 38);
        if (global.EventBus) global.EventBus.emit('combat:explosion', { x: b.x, y: b.y - 180 });
        const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
        this.showBanner(lang === 'ru' ? '★ ТИТАН УНИЧТОЖЕН! НАЖМИ ↺ ИЛИ ВЫБЕРИ СЛЕДУЮЩЕГО БОССА ★' : '★ KAIJU DEFEATED! PICK NEXT TITAN OR RESTART ★');
      }
    },

    damageMech(amount, knockDir, sourceKind) {
      const m = this.mech, b = this.boss;
      if (!m || this.outcome || m.invuln > 0 || m.beamTimer > 0) return;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';

      // PERFECT HYDRO-GUARD PARRY!
      if (m.guardTimer > 0) {
        m.guardTimer = 0;
        m.invuln = 0.55;
        m.coreEnergy = Math.min(100, m.coreEnergy + 35);
        this.hitstop = 0.07;
        this.addShake(13, 0.35);
        this.addSplash((m.x + (b ? b.x : m.x)) * 0.5, 28, 1.7);
        this.addSparks(m.x + m.facing * 95, m.y - 265, '#38bdf8', 26);
        this.addText(m.x, m.y - 455, lang === 'ru' ? 'ИДЕАЛЬНЫЙ ОТПОР! +35% ЯДРА' : 'PERFECT PARRY! +35% CORE', '#38bdf8', true);
        if (b && sourceKind !== 'orb') {
          b.state = 'stunned';
          b.stateTimer = 2.4;
          b.exposedTimer = 3.4;
          b.vx = (b.x >= m.x ? 1 : -1) * 420;
          this.addText(b.x, b.y - b.height - 24, lang === 'ru' ? 'ЯДРО ОТКРЫТО ×2.2!' : 'CORE EXPOSED ×2.2!', '#fde047', true);
        }
        if (global.EventBus) global.EventBus.emit('combat:explosion', { x: m.x, y: m.y - 180 });
        return;
      }

      m.hp = Math.max(0, m.hp - amount);
      m.invuln = 0.55;
      m.hitFlash = 0.14;
      m.vx = (knockDir || -1) * 340;
      this.addShake(10, 0.28);
      this.addSplash(m.x, 16, 1.3);
      this.addSparks(m.x, m.y - 250, '#ef4444', 16);
      this.addText(m.x, m.y - 445, '-' + amount, '#ff6b77', true);
      if (global.EventBus) global.EventBus.emit('player:hurt', { amount: amount, hp: m.hp, maxHp: m.maxHp });

      if (m.hp <= 0 && !this.outcome) {
        this.outcome = 'defeat';
        this.addShake(16, 0.8);
        this.showBanner(lang === 'ru' ? '⚠ ЕГЕРЬ ПОВРЕЖДЁН! НАЖМИ «↺ ЗАНОВО» ДЛЯ РЕВАНША' : '⚠ JAEGER CRITICAL! PRESS RESTART FOR REMATCH');
      }
    },

    update(dt, viewW, viewH) {
      if (!this.active) return;
      this.waterY = Math.floor(viewH * 0.855);
      if (this.mech) this.mech.y = this.waterY;
      if (this.boss) this.boss.y = this.waterY;

      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }

      this.time += dt;
      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt * 1.8);
      this.nextLightning -= dt;
      if (this.nextLightning <= 0) {
        this.nextLightning = 5.5 + Math.random() * 5.0;
        this.lightningFlash = 0.42;
      }

      const m = this.mech, b = this.boss;
      if (!m || !b) return;

      // 1. Update Jaeger Movement & Weapons
      if (m.invuln > 0) m.invuln -= dt;
      if (m.hitFlash > 0) m.hitFlash -= dt;
      if (m.fireCd > 0) m.fireCd -= dt;
      if (m.podCd > 0) m.podCd = Math.max(0, m.podCd - dt);
      if (m.podKick > 0) m.podKick = Math.max(0, m.podKick - dt * 4);
      if (m.guardTimer > 0) m.guardTimer = Math.max(0, m.guardTimer - dt);
      if (m.guardCd > 0) m.guardCd = Math.max(0, m.guardCd - dt);
      if (m.recoil > 0) m.recoil = Math.max(0, m.recoil - dt * 38);

      if (!this.outcome) {
        const left = !!(this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touch.left);
        const right = !!(this.keys['KeyD'] || this.keys['ArrowRight'] || this.touch.right);
        let moveDir = 0;
        if (left && !right) moveDir = -1;
        else if (right && !left) moveDir = 1;

        // Always face the Kaiju Titan in 1v1 Pacific Rim duel so you can kite backwards while firing!
        m.facing = b.x >= m.x ? 1 : -1;

        if (m.beamTimer > 0) {
          m.beamTimer -= dt;
          m.vx *= Math.pow(0.02, dt);
          m._beamTick = (m._beamTick || 0) - dt;
          if (m._beamTick <= 0) {
            m._beamTick = 0.09;
            this.damageBoss(135, true, true, '#bae6fd');
            b.vx = m.facing * 220;
            this.addSplash(b.x, 5, 1.0);
          }
        } else {
          const targetVx = moveDir * 245;
          m.vx += (targetVx - m.vx) * Math.min(1, dt * 10);
          m.x = Math.max(150, Math.min(this.worldW - 150, m.x + m.vx * dt));
          if (Math.abs(m.vx) > 25) {
            const backpedal = (m.vx * m.facing < 0) ? -1 : 1;
            m.stridePhase += dt * (Math.abs(m.vx) / 38) * backpedal;
            m.stepSplashCd -= dt;
            if (m.stepSplashCd <= 0) {
              m.stepSplashCd = 0.28;
              this.addSplash(m.x, 6, 0.72);
              this.addShake(1.8, 0.06);
            }
          }

          if (m.swordSwing > 0) {
            m.swordSwing = Math.max(0, m.swordSwing - dt * 2.9);
            if (!m.swordHitDone && m.swordSwing <= 0.62) {
              m.swordHitDone = true;
              const dist = Math.abs(b.x - m.x);
              if (dist <= 385) {
                // Counter-clash if Kaiju is bull-charging!
                if (b.state === 'charge') {
                  b.state = 'stunned';
                  b.stateTimer = 2.0;
                  b.exposedTimer = 3.0;
                  b.vx = m.facing * 390;
                  this.hitstop = 0.06;
                  this.addShake(14, 0.35);
                  this.addSplash((m.x + b.x) * 0.5, 24, 1.6);
                  const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
                  this.addText((m.x + b.x) * 0.5, m.y - 395, lang === 'ru' ? 'МЕЧ ОСТАНОВИЛ ТАРАН!' : 'BLADE CLASH COUNTER!', '#fb923c', true);
                }
                this.damageBoss(295, true, false, '#fb923c');
                this.addShake(7.5, 0.16);
              }
            }
          }

          const wantFire = !!(this.keys['Space'] || this.keys['KeyJ'] || this.touch.fire || this.pointerFire);
          if (wantFire && m.fireCd <= 0) {
            if (m.armMode === 'cannon') {
              m.fireCd = 0.125;
              m.recoil = 14;
              const muzX = m.x + m.facing * 196;
              const muzY = m.y - 296 + (Math.random() - 0.5) * 14;
              this.bullets.push({
                x: muzX, y: muzY,
                vx: m.facing * 1750,
                dmg: 68,
                life: 1.2
              });
              this.addShake(2.2, 0.05);
              if (global.EventBus) global.EventBus.emit('weapon:fired', { weaponId: 'm249', isMech: true });
            } else {
              m.fireCd = 0.46;
              m.swordSwing = 1.0;
              m.swordHitDone = false;
              m.vx += m.facing * 140;
              this.addSplash(m.x + m.facing * 45, 8, 0.9);
              if (global.EventBus) global.EventBus.emit('weapon:fired', { weaponId: 'lightsaber' });
            }
          }
        }
      }

      // 2. Update Kaiju Boss AI
      if (b.hitFlash > 0) b.hitFlash -= dt;
      if (b.exposedTimer > 0) b.exposedTimer = Math.max(0, b.exposedTimer - dt);
      if (b.attackAnim > 0) b.attackAnim = Math.max(0, b.attackAnim - dt);
      if (b.meleeCd > 0) b.meleeCd -= dt;
      b.vx *= Math.pow(0.03, dt);
      b.x = Math.max(180, Math.min(this.worldW - 180, b.x + b.vx * dt));

      if (!this.outcome && b.hp > 0) {
        const dx = m.x - b.x;
        const absDx = Math.abs(dx);
        const dir = dx >= 0 ? 1 : -1;

        if (b.state === 'stunned') {
          b.stateTimer -= dt;
          if (b.stateTimer <= 0) {
            b.state = 'march';
            b.actionCd = 1.6;
          }
        } else if (b.state === 'wave_windup') {
          b.facing = dir;
          b.stateTimer -= dt;
          b.attackDur = 0.9;
          b.attackAnim = 0.72;
          if (b.stateTimer <= 0) {
            b.state = 'march';
            b.actionCd = 2.8;
            b.attackAnim = 0.34;
            this.waves.push({ x: b.x + dir * 90, vx: dir * 640, dir: dir, w: 72, h: 125, dmg: Math.round(b.damage * 4.4), life: 3.0 });
            this.addSplash(b.x + dir * 80, 28, 1.8);
            this.addShake(12, 0.32);
            if (global.EventBus) global.EventBus.emit('combat:explosion', { x: b.x, y: b.y });
          }
        } else if (b.state === 'charge_windup') {
          b.facing = dir;
          b.stateTimer -= dt;
          b.attackDur = 0.9;
          b.attackAnim = 0.65;
          if (b.stateTimer <= 0) {
            b.state = 'charge';
            b.chargeDir = dir;
            b.stateTimer = 0.85;
            this.addSplash(b.x, 18, 1.4);
          }
        } else if (b.state === 'charge') {
          b.stateTimer -= dt;
          b.x = Math.max(170, Math.min(this.worldW - 170, b.x + b.chargeDir * b.speed * 3.8 * dt));
          b.animTime += dt * 3.2;
          if (Math.random() < 0.45) this.addSplash(b.x, 4, 0.9);
          if (Math.abs(m.x - b.x) < 175) {
            b.state = 'march';
            b.actionCd = 2.6;
            this.damageMech(Math.round(b.damage * 5.2), b.chargeDir, 'charge');
          } else if (b.stateTimer <= 0) {
            b.state = 'march';
            b.actionCd = 2.2;
            b.exposedTimer = 1.5; // Whiffed charge leaves core briefly open!
          }
        } else if (b.state === 'spit_windup') {
          b.facing = dir;
          b.stateTimer -= dt;
          if (b.stateTimer <= 0) {
            b.state = 'march';
            b.actionCd = 2.9;
            for (let k = 0; k < 3; k++) {
              this.orbs.push({
                x: b.x + dir * 75,
                y: b.y - b.height * 0.64,
                vx: dir * (390 + k * 125),
                vy: -220 - k * 55,
                hp: 90,
                dmg: Math.round(b.damage * 3.4),
                r: 22,
                col: b.spec.col
              });
            }
            if (global.EventBus) global.EventBus.emit('enemy:attack', { type: 'spitter' });
          }
        } else {
          // 'march'
          b.facing = dir;
          b.actionCd -= dt;
          if (absDx > 215) {
            b.x += dir * b.speed * dt;
            b.animTime += dt * 1.15;
            b.stepCd -= dt;
            if (b.stepCd <= 0) {
              b.stepCd = 0.48;
              this.addSplash(b.x, 8, 0.95);
              this.addShake(2.8, 0.08);
            }
          } else if (b.meleeCd <= 0) {
            b.meleeCd = 1.45;
            b.attackDur = 0.80;
            b.attackAnim = 0.80;
            b._meleeStrikeAt = 0.42;
          }

          if (b._meleeStrikeAt && b.attackAnim <= b._meleeStrikeAt) {
            b._meleeStrikeAt = 0;
            if (Math.abs(m.x - b.x) <= 245) {
              this.damageMech(Math.round(b.damage * 3.8), dir, 'melee');
            } else {
              b.exposedTimer = 1.4;
            }
          }

          if (b.actionCd <= 0 && b.attackAnim <= 0) {
            const roll = Math.random();
            const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            if (roll < 0.36) {
              b.state = 'wave_windup';
              b.stateTimer = 0.78;
              this.addText(b.x, b.y - b.height - 22, lang === 'ru' ? '⚠ ДОННАЯ ВОЛНА!' : '⚠ TIDAL SHOCKWAVE!', '#38bdf8', true);
            } else if (roll < 0.72) {
              b.state = 'charge_windup';
              b.stateTimer = 0.74;
              this.addText(b.x, b.y - b.height - 22, lang === 'ru' ? '⚠ ТАРАН ТИТАНА!' : '⚠ KAIJU CHARGE!', '#ef4444', true);
            } else {
              b.state = 'spit_windup';
              b.stateTimer = 0.62;
              this.addText(b.x, b.y - b.height - 22, lang === 'ru' ? '⚠ БИО-ЗАЛП!' : '⚠ PLASMA BARRAGE!', '#a3e635', true);
            }
          }
        }
      }

      // Keep mech and boss from overlapping completely
      const minDist = 145;
      if (Math.abs(b.x - m.x) < minDist && !this.outcome) {
        const pushSign = b.x >= m.x ? 1 : -1;
        const mid = (m.x + b.x) * 0.5;
        m.x = Math.max(150, mid - pushSign * minDist * 0.5);
        b.x = Math.min(this.worldW - 150, mid + pushSign * minDist * 0.5);
      }

      // 3. Projectiles, Homing Missiles, Tidal Waves & Bio-Orbs
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const bl = this.bullets[i];
        bl.x += bl.vx * dt;
        bl.life -= dt;
        let hit = false;
        // Shoot down incoming Kaiju bio-orbs mid-air!
        for (let oi = this.orbs.length - 1; oi >= 0; oi--) {
          const ob = this.orbs[oi];
          if (Math.hypot(bl.x - ob.x, bl.y - ob.y) < ob.r + 18) {
            ob.hp -= bl.dmg;
            hit = true;
            this.addSparks(ob.x, ob.y, '#a3e635', 5);
            if (ob.hp <= 0) {
              this.addSparks(ob.x, ob.y, '#fde047', 12);
              this.orbs.splice(oi, 1);
            }
            break;
          }
        }
        if (!hit && Math.abs(bl.x - b.x) < 110) {
          this.damageBoss(bl.dmg, false, false, '#38bdf8');
          hit = true;
        }
        if (hit || bl.life <= 0 || bl.x < 0 || bl.x > this.worldW) this.bullets.splice(i, 1);
      }

      for (let i = this.missiles.length - 1; i >= 0; i--) {
        const ms = this.missiles[i];
        ms.life -= dt;
        if (ms.kind === 'missile') {
          const tx = b.x, ty = b.y - b.height * 0.54;
          const dx = tx - ms.x, dy = ty - ms.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          ms.vx += (dx / d) * 1850 * dt;
          ms.vy += (dy / d) * 1850 * dt;
          const sp = Math.hypot(ms.vx, ms.vy);
          if (sp > 980) { ms.vx = (ms.vx / sp) * 980; ms.vy = (ms.vy / sp) * 980; }
        } else {
          ms.vy += 980 * dt;
        }
        ms.x += ms.vx * dt;
        ms.y += ms.vy * dt;

        const hitBoss = Math.abs(ms.x - b.x) < 115 && ms.y >= b.y - b.height && ms.y <= b.y + 10;
        const hitWater = ms.y >= this.waterY;
        if (hitBoss || hitWater || ms.life <= 0) {
          if (hitBoss || (hitWater && Math.abs(ms.x - b.x) < 155)) {
            this.damageBoss(ms.dmg, true, false, ms.col);
          }
          if (hitWater) this.addSplash(ms.x, 8, 1.0);
          this.addSparks(ms.x, Math.min(ms.y, this.waterY - 12), ms.col, 10);
          this.missiles.splice(i, 1);
        }
      }

      for (let i = this.waves.length - 1; i >= 0; i--) {
        const wv = this.waves[i];
        wv.x += wv.vx * dt;
        wv.life -= dt;
        if (Math.random() < 0.5) this.addSplash(wv.x, 2, 0.7);
        if (Math.abs(wv.x - m.x) < 76) {
          this.damageMech(wv.dmg, wv.dir, 'wave');
          this.waves.splice(i, 1);
          continue;
        }
        if (wv.life <= 0 || wv.x < 40 || wv.x > this.worldW - 40) this.waves.splice(i, 1);
      }

      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const ob = this.orbs[i];
        ob.vy += 420 * dt;
        ob.x += ob.vx * dt;
        ob.y += ob.vy * dt;
        if (Math.abs(ob.x - m.x) < 74 && ob.y >= m.y - 340 && ob.y <= m.y) {
          this.damageMech(ob.dmg, ob.vx >= 0 ? 1 : -1, 'orb');
          this.orbs.splice(i, 1);
          continue;
        }
        if (ob.y >= this.waterY) {
          this.addSplash(ob.x, 10, 1.0);
          this.orbs.splice(i, 1);
        }
      }

      if (this.harpoonArc) {
        this.harpoonArc.life -= dt;
        if (this.harpoonArc.life <= 0) this.harpoonArc = null;
      }

      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const s = this.splashes[i];
        s.vy += 680 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0 || s.y > this.waterY + 18) this.splashes.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.vy += 460 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.y -= 44 * dt;
        t.life -= dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }

      // Smooth cinematic framing centering the midpoint between Jaeger & Kaiju!
      const focusX = (m.x + b.x) * 0.5;
      const targetCam = Math.max(0, Math.min(this.worldW - viewW, focusX - viewW * 0.5));
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 7.5);

      this._syncHudLabels(false);
    },

    _syncHudLabels(force) {
      const m = this.mech, b = this.boss;
      if (!m || !b) return;
      this._uiTick = (this._uiTick || 0) + 1;
      if (!force && this._uiTick % 3 !== 0) return;

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      const setW = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + '%'; };

      setTxt('jg-boss-name-pill', (b.spec[lang] || b.spec.ru) + ' (' + (this.bossIdx + 1) + '/' + BOSS_ROSTER.length + ')');
      const pod = POD_MODS[this.podIdx];
      setTxt('btn-jg-cycle-pod', '⚙ ' + (pod[lang] || pod.ru));

      setW('jg-mech-hp-fill', (m.hp / m.maxHp) * 100);
      setTxt('jg-mech-hp-txt', Math.ceil(m.hp) + ' / ' + m.maxHp);
      setW('jg-boss-hp-fill', (b.hp / b.maxHp) * 100);
      setW('jg-boss-armor-fill', b.maxArmor > 0 ? (b.armor / b.maxArmor) * 100 : 0);
      setTxt('jg-boss-hp-txt', Math.ceil(b.hp) + (b.armor > 0 ? (' [🛡' + Math.ceil(b.armor) + ']') : ''));

      const armBtn = document.getElementById('btn-jg-arm-swap');
      if (armBtn) {
        armBtn.textContent = m.armMode === 'sword'
          ? (lang === 'ru' ? '⚔ ЦЕПНОЙ МЕЧ' : '⚔ CHAIN-SWORD')
          : (lang === 'ru' ? '🔫 ВУЛКАН-88' : '🔫 VULCAN-88');
      }

      const podBtn = document.getElementById('btn-jg-mod-pod');
      if (podBtn) {
        podBtn.classList.toggle('on-cd', m.podCd > 0);
        setTxt('jg-pod-lbl', m.podCd > 0 ? m.podCd.toFixed(1) + 'с' : (lang === 'ru' ? 'ЗАЛП ПЛЕЧА' : 'POD SALVO'));
      }
      const grdBtn = document.getElementById('btn-jg-mod-guard');
      if (grdBtn) {
        grdBtn.classList.toggle('on-cd', m.guardCd > 0 && m.guardTimer <= 0);
        grdBtn.classList.toggle('active-glow', m.guardTimer > 0);
        setTxt('jg-guard-lbl', m.guardTimer > 0 ? (lang === 'ru' ? 'ЩИТ АКТИВЕН' : 'SHIELD ON') : (m.guardCd > 0 ? m.guardCd.toFixed(1) + 'с' : (lang === 'ru' ? 'СИЛОВОЙ ОТПОР' : 'HYDRO PARRY')));
      }
      const bmBtn = document.getElementById('btn-jg-mod-beam');
      if (bmBtn) {
        const ready = m.coreEnergy >= 100;
        bmBtn.classList.toggle('on-cd', !ready && m.beamTimer <= 0);
        bmBtn.classList.toggle('ready-pulse', ready);
        setTxt('jg-beam-lbl', ready ? (lang === 'ru' ? '⚡ ЛУЧ ГОТОВ!' : '⚡ BEAM READY!') : ('⚡ ' + Math.floor(m.coreEnergy) + '%'));
      }

      const ban = document.getElementById('jg-banner');
      if (ban) {
        if (this.bannerTimer > 0 && this.bannerText) {
          ban.textContent = this.bannerText;
          ban.classList.remove('hidden');
        } else {
          ban.classList.add('hidden');
        }
      }
    },

    _drawPivot(ctx, img, x, y, w, h, px, py, rot, dim) {
      if (!img || !img.naturalWidth) return;
      ctx.save();
      ctx.translate(x, y);
      if (rot) ctx.rotate(rot);
      if (dim) ctx.filter = 'brightness(0.72)';
      ctx.drawImage(img, -w * px, -h * py, w, h);
      ctx.restore();
    },

    _drawJaeger(ctx, m) {
      const moving = Math.abs(m.vx) > 25;
      const s = moving ? Math.sin(m.stridePhase) : 0;
      const c = moving ? Math.cos(m.stridePhase) : 0;
      const bob = moving ? Math.abs(s) * 7 : Math.sin(this.time * 2.6) * 2.5;
      const dir = m.facing || 1;

      ctx.save();
      ctx.translate(m.x, m.y + 38 - bob); // Planted shin-deep (+38px below surface) in the churning bay!
      ctx.scale(dir, 1);

      const T = this.images.torso;
      const Pod = this.images.pod;
      const Can = this.images.cannon;
      const Swd = this.images.sword;
      const Th = this.images.thigh;
      const Sh = this.images.shin;

      const thF = moving ? s * 0.34 : 0.12;
      const shF = moving ? (c > 0 ? -0.08 - c * 0.32 : -0.08) : -0.08;
      const thB = moving ? -s * 0.34 : -0.14;
      const shB = moving ? (-c > 0 ? -0.08 + c * 0.32 : -0.06) : -0.04;

      const hipY = -214;
      // 1. Far Leg (76x148 thigh + 100x173 shin — full 435px Pacific-Rim Titan scale!)
      this._drawPivot(ctx, Th, 22, hipY, 76, 148, 0.48, 0.18, thB, true);
      const kneeBX = 22 - Math.sin(thB) * 102, kneeBY = hipY + Math.cos(thB) * 102;
      this._drawPivot(ctx, Sh, kneeBX, kneeBY, 100, 173, 0.44, 0.20, thB + shB, true);

      // 2. Far Stabilizer Cannon Arm
      if (Can && Can.naturalWidth) {
        const chB = 92, cwB = chB * (Can.naturalWidth / Can.naturalHeight);
        this._drawPivot(ctx, Can, 54 - m.recoil * 0.5, -314, cwB, chB, 0.13, 0.42, 0.06, true);
      }

      // 3. Near Leg
      this._drawPivot(ctx, Th, -18, hipY, 80, 156, 0.48, 0.18, thF, false);
      const kneeFX = -18 - Math.sin(thF) * 106, kneeFY = hipY + Math.cos(thF) * 106;
      this._drawPivot(ctx, Sh, kneeFX, kneeFY, 104, 180, 0.44, 0.20, thF + shF, false);

      // 4. Heavy Jaeger Upper Torso & Visor Head
      const torsoLean = m.beamTimer > 0 ? -0.08 : (moving ? 0.04 : 0.018);
      if (T && T.naturalWidth) {
        const th = 266, tw = th * (T.naturalWidth / T.naturalHeight);
        this._drawPivot(ctx, T, 4, -190, tw, th, 0.52, 0.90, torsoLean, false);
      } else {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(-75, -430, 150, 240);
      }

      // Glowing Vortex Reactor Core on Chest (calibrated to exact cyan core at +45, -269)!
      const coreReady = m.coreEnergy >= 100 || m.beamTimer > 0;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreR = m.beamTimer > 0 ? 68 : (coreReady ? (36 + Math.sin(this.time * 14) * 7) : 22);
      const cg = ctx.createRadialGradient(45, -269, 2, 45, -269, coreR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.45, coreReady ? 'rgba(56, 189, 248, 0.92)' : 'rgba(56, 189, 248, 0.45)');
      cg.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(45, -269, coreR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 5. Modular Shoulder Pod Attachment on Rear Shoulder Pylon (clears helmet visor 100%!)
      const podMod = POD_MODS[this.podIdx];
      if (Pod && Pod.naturalWidth) {
        const ph = 92, pw = ph * (Pod.naturalWidth / Pod.naturalHeight);
        this._drawPivot(ctx, Pod, -72 - m.podKick * 12, -402 - m.podKick * 5, pw, ph, 0.42, 0.78, -0.08 - m.podKick * 0.14, false);
      }
      ctx.fillStyle = podMod.col;
      ctx.beginPath(); ctx.arc(-58, -422, 6.5, 0, Math.PI * 2); ctx.fill();

      // 6. Primary Weapon Arm ('cannon' vs 'sword') seated dead-center in near pauldron socket!
      if (m.armMode === 'sword' && Swd && Swd.naturalWidth) {
        let swRot = -0.14 + Math.sin(this.time * 4) * 0.04;
        if (m.swordSwing > 0) {
          const p = 1 - m.swordSwing;
          swRot = p < 0.35 ? (-1.25 * (p / 0.35)) : (-1.25 + 1.85 * Math.min(1, (p - 0.35) / 0.45));
        }
        const sh = 110, sw = sh * (Swd.naturalWidth / Swd.naturalHeight);
        this._drawPivot(ctx, Swd, -54, -316, sw, sh, 0.10, 0.42, swRot, false);
      } else if (Can && Can.naturalWidth) {
        const ch = 104, cw = ch * (Can.naturalWidth / Can.naturalHeight);
        this._drawPivot(ctx, Can, -54 - m.recoil, -316, cw, ch, 0.13, 0.42, -m.recoil * 0.008, false);
      }

      // 7. Hydro-Guard Energy Dome when active!
      if (m.guardTimer > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 6;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.arc(16, -245, 225, -Math.PI * 0.65, Math.PI * 0.55);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    },

    render(ctx, viewW, viewH) {
      if (!this.active || !this.mech || !this.boss) return;
      const m = this.mech, b = this.boss;

      ctx.save();
      if (this.shakeTime > 0) {
        const mag = this.shakeMag * Math.min(1, this.shakeTime / 0.22);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // 1. Stormy Flooded Megacity Bay Background
      const bg = this.images.bg;
      if (bg && bg.naturalWidth) {
        const parX = this.cameraX * 0.35;
        const scale = Math.max(viewW / bg.naturalWidth, viewH / bg.naturalHeight) * 1.12;
        const dw = bg.naturalWidth * scale;
        const dh = bg.naturalHeight * scale;
        ctx.drawImage(bg, -parX % dw, viewH - dh, dw, dh);
        ctx.drawImage(bg, (-parX % dw) + dw, viewH - dh, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, viewH);
        g.addColorStop(0, '#090d1a');
        g.addColorStop(0.75, '#1e293b');
        g.addColorStop(1, '#082f49');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, viewW, viewH);
      }

      if (this.lightningFlash > 0) {
        ctx.fillStyle = 'rgba(224, 242, 254, ' + (this.lightningFlash * 0.35).toFixed(3) + ')';
        ctx.fillRect(0, 0, viewW, viewH);
      }

      // Back ocean water plane behind titans
      const backWaterG = ctx.createLinearGradient(0, this.waterY - 24, 0, viewH);
      backWaterG.addColorStop(0, 'rgba(8, 47, 73, 0.72)');
      backWaterG.addColorStop(1, 'rgba(3, 18, 32, 0.96)');
      ctx.fillStyle = backWaterG;
      ctx.fillRect(0, this.waterY - 24, viewW, viewH - this.waterY + 24);

      ctx.save();
      ctx.translate(-this.cameraX, 0);

      // 2. Render Colossal Kaiju Boss via WebGL ZDPuppet!
      if (global.SpineWebGL && global.ZDPuppet) {
        global.SpineWebGL.beginFrame(viewW, viewH, this.cameraX);
        if (b.hp <= 0) {
          global.ZDPuppet.queueCorpse(b.id, b.x, b.y + 38, b.height, -b.facing, 1.0, false, false, '#dc2626', 'fall', false);
        } else {
          global.ZDPuppet.queueZombie(b.id, {
            x: b.x,
            y: b.y + 38, // Planted shin-deep in bay water!
            height: b.height,
            flipX: -b.facing,
            moving: b.state === 'march' || b.state === 'charge',
            stridePhase: b.animTime * 7.2,
            attackLunge: b.attackAnim > 0 ? Math.min(1, b.attackAnim / (b.attackDur || 0.8)) : 0,
            hasArmor: b.armor > 0,
            enraged: b.state === 'charge' || b.state === 'charge_windup',
            useWhite: b.hitFlash > 0,
            time: this.time
          });
        }
        ctx.save();
        ctx.translate(this.cameraX, 0);
        global.SpineWebGL.flushTo2D(ctx, viewW, viewH);
        ctx.restore();
      }

      // Kaiju Core Exposed Callout Badge
      if (b.exposedTimer > 0 && b.hp > 0) {
        const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
        const txt = lang === 'ru' ? '⚡ ЯДРО ОТКРЫТО ×2.2!' : '⚡ CORE EXPOSED ×2.2!';
        ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
        const pw = ctx.measureText(txt).width + 26;
        const by = b.y - b.height - 26 + Math.sin(this.time * 16) * 4;
        ctx.fillStyle = 'rgba(120, 53, 15, 0.95)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(b.x - pw * 0.5, by - 22, pw, 28, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.fillText(txt, b.x, by - 3);
      }

      // 3. Render Pacific-Rim Jaeger «АТЛАС-Z»
      this._drawJaeger(ctx, m);

      // 4. Chest Vortex Plasma Beam!
      if (m.beamTimer > 0) {
        const sx = m.x + m.facing * 45;
        const sy = m.y - 251;
        const ex = sx + m.facing * 1550;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.65)';
        ctx.lineWidth = 68 + Math.sin(this.time * 55) * 10;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, sy); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 26;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, sy); ctx.stroke();
        ctx.restore();
      }

      // Shock Harpoon Lightning Tether
      if (this.harpoonArc) {
        const h = this.harpoonArc;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        for (let s = 1; s <= 7; s++) {
          const u = s / 8;
          ctx.lineTo(h.x1 + (h.x2 - h.x1) * u, h.y1 + (h.y2 - h.y1) * u + (Math.random() - 0.5) * 34);
        }
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Autocannon Rounds, Homing Missiles, Tidal Shockwaves & Bio-Orbs
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.bullets.length; i++) {
        const bl = this.bullets[i];
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(bl.x - Math.sign(bl.vx) * 34, bl.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bl.x - Math.sign(bl.vx) * 22, bl.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
      }
      ctx.restore();

      for (let i = 0; i < this.missiles.length; i++) {
        const ms = this.missiles[i];
        const ang = Math.atan2(ms.vy, ms.vx);
        ctx.save();
        ctx.translate(ms.x, ms.y);
        ctx.rotate(ang);
        ctx.fillStyle = ms.col;
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-14, -5, 28, 10, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(-16, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      for (let i = 0; i < this.waves.length; i++) {
        const wv = this.waves[i];
        ctx.save();
        ctx.translate(wv.x, this.waterY);
        ctx.scale(wv.dir, 1);
        ctx.fillStyle = 'rgba(14, 165, 233, 0.78)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-45, 6);
        ctx.quadraticCurveTo(-10, -wv.h, 38, -wv.h * 0.82);
        ctx.quadraticCurveTo(18, -wv.h * 0.35, 42, 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < this.orbs.length; i++) {
        const ob = this.orbs[i];
        ctx.save();
        ctx.fillStyle = ob.col;
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(ob.x - 5, ob.y - 5, ob.r * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 5. Foreground Churning Ocean Surface Mask + Comic Whitecap Foam Wakes Around Giant Shins!
      const fgWater = ctx.createLinearGradient(0, this.waterY - 8, 0, viewH);
      fgWater.addColorStop(0, 'rgba(11, 58, 88, 0.94)');
      fgWater.addColorStop(0.35, 'rgba(7, 34, 56, 0.98)');
      fgWater.addColorStop(1, '#041322');
      ctx.fillStyle = fgWater;
      ctx.beginPath();
      ctx.moveTo(this.cameraX - 40, viewH);
      for (let wx = this.cameraX - 40; wx <= this.cameraX + viewW + 60; wx += 36) {
        const wy = this.waterY - 4 + Math.sin(wx * 0.024 + this.time * 4.4) * 5.5 + Math.cos(wx * 0.055 - this.time * 2.8) * 2.5;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(this.cameraX + viewW + 60, viewH);
      ctx.closePath();
      ctx.fill();

      // Crisp comic whitecap wave crest line across the bay
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let wx = this.cameraX - 40; wx <= this.cameraX + viewW + 60; wx += 36) {
        const wy = this.waterY - 4 + Math.sin(wx * 0.024 + this.time * 4.4) * 5.5 + Math.cos(wx * 0.055 - this.time * 2.8) * 2.5;
        if (wx === this.cameraX - 40) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Comic churning foam wakes around Jaeger & Kaiju shins (replaces flat ellipses!)
      const drawWake = (cx, halfW, seed) => {
        ctx.save();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
        ctx.strokeStyle = '#082f49';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - halfW, this.waterY + 4);
        for (let k = -4; k <= 4; k++) {
          const px = cx + (k / 4) * halfW;
          const crest = 9 + Math.abs(Math.sin(this.time * 7 + k * 1.3 + seed)) * 10 * (1 - Math.abs(k) * 0.14);
          ctx.lineTo(px, this.waterY - crest);
        }
        ctx.lineTo(cx + halfW, this.waterY + 4);
        ctx.quadraticCurveTo(cx, this.waterY + 11, cx - halfW, this.waterY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawWake(m.x, 82, 0.0);
      if (b.hp > 0) drawWake(b.x, 108, 2.1);

      for (let i = 0; i < this.splashes.length; i++) {
        const s = this.splashes[i];
        ctx.fillStyle = 'rgba(224, 242, 254, ' + Math.max(0, s.life / s.maxLife).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.sparks.length; i++) {
        const sp = this.sparks[i];
        ctx.fillStyle = sp.col;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      for (let i = 0; i < this.texts.length; i++) {
        const t = this.texts[i];
        ctx.save();
        ctx.globalAlpha = Math.min(1, t.life * 2);
        ctx.font = (t.big ? '900 22px ' : '800 17px ') + '"Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#05070c';
        ctx.lineWidth = 5;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.col;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      ctx.restore(); // cameraX

      // Subtle Diagonal Storm Rain Streaks
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let r = 0; r < 42; r++) {
        const rx = ((r * 97 + this.time * 420) % (viewW + 120)) - 60;
        const ry = ((r * 131 + this.time * 780) % (viewH + 80)) - 40;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 32);
      }
      ctx.stroke();

      ctx.restore();
    }
  };

  global.JaegerProto = JaegerProto;
})(window);
