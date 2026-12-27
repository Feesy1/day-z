(function (global) {
  'use strict';

  // UI Module 1/5: Core State, Button Bindings, Screen Router, Top Bar & Main Menu
  const SVG_ICONS = {
    soundOn: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>',
    bullets: '<svg viewBox="0 0 18 16" width="14" height="13"><rect x="1" y="4" width="3.5" height="11" rx="1" fill="#facc15" stroke="#090b10" stroke-width="1"/><polygon points="1,4 2.75,1 4.5,4" fill="#fb923c"/><rect x="7" y="4" width="3.5" height="11" rx="1" fill="#facc15" stroke="#090b10" stroke-width="1"/><polygon points="7,4 8.75,1 10.5,4" fill="#fb923c"/><rect x="13" y="4" width="3.5" height="11" rx="1" fill="#facc15" stroke="#090b10" stroke-width="1"/><polygon points="13,4 14.75,1 16.5,4" fill="#fb923c"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="14" height="14"><rect x="5" y="11" width="14" height="10" rx="2" fill="#38bdf8" stroke="#090b10" stroke-width="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="#bae6fd" stroke-width="2.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="none" stroke="#4ade80" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M4 12.5l5 5L20 6"/></svg>',
    medkit: '<svg viewBox="0 0 40 40" width="44" height="44"><circle cx="20" cy="23" r="13" fill="#ef4444" stroke="#090b10" stroke-width="2.5"/><rect x="16" y="5" width="8" height="7" fill="#cbd5e1" stroke="#090b10" stroke-width="2"/><path d="M20 17v12M14 23h12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>',
    grenade: '<svg viewBox="0 0 40 40" width="44" height="44"><circle cx="20" cy="23" r="12" fill="#4d7c0f" stroke="#090b10" stroke-width="2.5"/><rect x="15" y="6" width="10" height="6" fill="#facc15" stroke="#090b10" stroke-width="2"/><path d="M20 6l8-3" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/></svg>',
    airstrike: '<svg viewBox="0 0 40 40" width="44" height="44"><path d="M5 21l12-4 5-10 4 10 9 3-9 3-4 10-5-8z" fill="#facc15" stroke="#090b10" stroke-width="2.2"/><circle cx="20" cy="20" r="3.5" fill="#ef4444"/></svg>',
    shield: '<svg viewBox="0 0 40 40" width="44" height="44"><path d="M20 5l13 5v10c0 8-5.5 13-13 16C12.5 33 7 28 7 20V10z" fill="#fbbf24" stroke="#090b10" stroke-width="2.5"/><path d="M20 11l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-6z" fill="#fef08a"/></svg>',
    ammoPack: '<svg viewBox="0 0 44 36" width="48" height="40"><rect x="4" y="8" width="36" height="24" rx="3" fill="#ca8a04" stroke="#090b10" stroke-width="2.5"/><rect x="8" y="13" width="28" height="6" fill="#facc15"/><rect x="12" y="22" width="5" height="7" fill="#fef08a"/><rect x="20" y="22" width="5" height="7" fill="#fef08a"/><rect x="28" y="22" width="5" height="7" fill="#fef08a"/></svg>',
    pinCrosshair: '<svg viewBox="0 0 36 36" width="32" height="32"><circle cx="18" cy="18" r="12" fill="rgba(0,0,0,0.28)" stroke="#fef08a" stroke-width="2.4"/><path d="M18 3v6M18 27v6M3 18h6M27 18h6" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/><path fill="#ffffff" stroke="#090b10" stroke-width="1.5" d="M18 10c-4.2 0-7.2 3-7.2 6.8 0 2.3 1.2 4.2 3 5.3V25h8.4v-2.9c1.8-1.1 3-3 3-5.3C25.2 13 22.2 10 18 10z"/><circle cx="15.4" cy="16.8" r="1.7" fill="#dc2626"/><circle cx="20.6" cy="16.8" r="1.7" fill="#dc2626"/></svg>',
    pinRunner: '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M7 28h22" stroke="#86efac" stroke-width="3" stroke-linecap="round"/><polygon points="18,5 25,14 20.5,14 20.5,24 15.5,24 15.5,14 11,14" fill="#4ade80" stroke="#090b10" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="9" r="3.2" fill="#fef08a" stroke="#090b10" stroke-width="1.5"/></svg>',
    pinClock: '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M18 4l12 4.5v9.5c0 7.5-5 12.2-12 15C11 30.2 6 25.5 6 18V8.5z" fill="#38bdf8" stroke="#090b10" stroke-width="2.2"/><polygon points="19.5,9 12,19 17.5,19 16,28 24,17 18.5,17" fill="#fef08a" stroke="#090b10" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    pinNest: '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M9 30c-2-9 2-22 9-24 7 2 11 15 9 24z" fill="#9f1239" stroke="#090b10" stroke-width="2.2"/><circle cx="15" cy="18" r="4.2" fill="#bef264" stroke="#090b10" stroke-width="1.6"/><circle cx="21.5" cy="22" r="3.6" fill="#84cc16" stroke="#090b10" stroke-width="1.6"/><circle cx="18.5" cy="12" r="2.8" fill="#fde047" stroke="#090b10" stroke-width="1.4"/></svg>',
    pinElite: '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M6 12l6 4 2-7 4 4 4-4 2 7 6-4-3 10H9z" fill="#facc15" stroke="#090b10" stroke-width="2" stroke-linejoin="round"/><path fill="#ffffff" stroke="#090b10" stroke-width="1.8" d="M18 14c-4.8 0-8.2 3.2-8.2 7.4 0 2.6 1.5 4.8 3.6 6V31h9.2v-3.6c2.1-1.2 3.6-3.4 3.6-6C26.2 17.2 22.8 14 18 14z"/><circle cx="15" cy="21.5" r="2" fill="#ef4444"/><circle cx="21" cy="21.5" r="2" fill="#ef4444"/></svg>',
    pinBoss: '<svg viewBox="0 0 36 36" width="36" height="36"><path d="M5 13l5-8 5 6M31 13l-5-8-5 6" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path fill="#fef08a" stroke="#090b10" stroke-width="2" d="M18 7c-6.2 0-11 4.6-11 10.4 0 3.7 2 6.8 5.2 8.6V31h11.6v-5c3.2-1.8 5.2-4.9 5.2-8.6C29 11.6 24.2 7 18 7z"/><circle cx="13.8" cy="17.8" r="2.6" fill="#dc2626"/><circle cx="22.2" cy="17.8" r="2.6" fill="#dc2626"/><path d="M13 26h10" stroke="#090b10" stroke-width="2.4"/></svg>',
    pinTraining: '<svg viewBox="0 0 36 36" width="32" height="32"><circle cx="18" cy="18" r="13" fill="#facc15" stroke="#090b10" stroke-width="2.4"/><circle cx="18" cy="18" r="9.5" fill="none" stroke="#92400e" stroke-width="1.6" stroke-dasharray="3 2"/><text x="18" y="24" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="19" font-weight="900" fill="#451a03">$</text></svg>',
    pinEndless: '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M11.5 13C7.8 13 5 15.6 5 19s2.8 6 6.5 6c2.8 0 4.8-1.8 6.5-4.2 1.7 2.4 3.7 4.2 6.5 4.2 3.7 0 6.5-2.6 6.5-6s-2.8-6-6.5-6c-2.8 0-4.8 1.8-6.5 4.2-1.7-2.4-3.7-4.2-6.5-4.2z" fill="none" stroke="#090b10" stroke-width="6.2" stroke-linecap="round"/><path d="M11.5 13C7.8 13 5 15.6 5 19s2.8 6 6.5 6c2.8 0 4.8-1.8 6.5-4.2 1.7 2.4 3.7 4.2 6.5 4.2 3.7 0 6.5-2.6 6.5-6s-2.8-6-6.5-6c-2.8 0-4.8 1.8-6.5 4.2-1.7-2.4-3.7-4.2-6.5-4.2z" fill="none" stroke="#86efac" stroke-width="3.2" stroke-linecap="round"/></svg>',
    trophyCup: '<svg viewBox="0 0 48 48" width="44" height="44"><circle cx="24" cy="24" r="21" fill="rgba(250,204,21,0.16)" stroke="#f59e0b" stroke-width="2.5"/><path fill="#facc15" stroke="#78350f" stroke-width="2" d="M34 12h-3V9H17v3h-3c-1.7 0-3 1.3-3 3v2c0 3.8 2.8 6.9 6.5 7.4A7.5 7.5 0 0 0 22 28.8V33h-5v4h14v-4h-5v-4.2a7.5 7.5 0 0 0 4.5-4.4c3.7-.5 6.5-3.6 6.5-7.4v-2c0-1.7-1.3-3-3-3z"/></svg>'
  };

  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    _icons: SVG_ICONS,
    currentScreen: 'loading',
    _prevScreenBeforeArmory: 'journal',
    selectedDayIndex: 0,
    selectedMissionSlot: 0,
    mapChapterId: null,
    activeBriefMission: null,
    activeRecItem: null,
    selectedWeaponId: 'pistol',
    weaponFilter: 'all',
    upgradeModalWeaponId: null,
    armoryTab: 'weapons',
    touchVisible: false,
    _lastComboShown: 0,
    _lastAvatarMech: false,
    _trainingTimerId: null,
    lastResult: null,
    defeatSaved: false,
    _bannerTimeout: null,
    _toastTimeout: null,
    _radioTimeout: null,
    _comicContinueCb: null,
    _hudTick: 0,

    _weaponArt(wid, level) {
      if (global.WeaponsArt) {
        const lv = level ?? global.SaveManager?.state?.ownedWeapons?.[wid] ?? 1;
        return global.WeaponsArt.getIconHtml(wid,'w-art-img',lv);
      }
      return global.GameData.WEAPON_SVGS[wid] || '';
    },

    init() {
      this.touchVisible = global.YandexSDK.isMobileDevice();
      this.selectedDayIndex = Math.max(0, (global.SaveManager.state.unlockedDay || 1) - 1);
      this._bindButtons();
      this.updateTopBar();
      this.updateSoundButtons();
      this.syncTouchVisibility();
      this.syncAdButtons();
    },

    syncAdButtons() {
      const hasAds = !(global.YandexSDK && global.YandexSDK.hasRewardedAds) || global.YandexSDK.hasRewardedAds();
      const adCash = document.getElementById('btn-ad-cash');
      if (adCash) adCash.classList.toggle('hidden', !hasAds);
      const recBox = document.getElementById('brief-rec-ad-box');
      if (recBox) recBox.classList.toggle('hidden', !hasAds);
      const vicDouble = document.getElementById('btn-vic-double');
      if (vicDouble) {
        const doubled = !!(this.lastResult && this.lastResult.doubled);
        const hasCash = !!(this.lastResult && (this.lastResult.total || 0) > 0);
        vicDouble.classList.toggle('hidden', !hasAds || doubled || !hasCash);
      }
      const defRevive = document.getElementById('btn-def-revive');
      if (defRevive) {
        const canRev = !!(this.lastResult && this.lastResult.canRevive);
        defRevive.classList.toggle('hidden', !hasAds || !canRev);
      }
    },

    _playUi(kind) {
      global.AudioEngine.unlock();
      if (global.AudioEngine.playUiSound) global.AudioEngine.playUiSound(kind || 'tap');
      else global.AudioEngine.playUiClick();
    },

    _fastTap(elOrId, fn, soundKind, minInterval = 180) {
      const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
      if (!el) return;
      let lastFireAt = -Infinity;
      const run = (e) => {
        const now = performance.now();
        if (now - lastFireAt < minInterval) {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          return;
        }
        lastFireAt = now;
        if (soundKind !== null) this._playUi(soundKind || 'tap');
        fn(e);
      };
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        run(e);
      });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        // Pointer activation was handled on press. Retain keyboard and assistive clicks.
        if (e.detail === 0) run(e);
      });
    },

    _bindButtons() {
      const click = (id, fn, soundKind) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('click', () => {
            this._playUi(soundKind || 'tap');
            fn();
          });
        }
      };

      click('btn-back', () => {
        if (this.currentScreen === 'armory') {
          this.showScreen(this._prevScreenBeforeArmory || 'journal');
        } else if (this.currentScreen === 'journal') {
          this.showScreen('menu');
        }
      }, 'close');

      click('btn-wmap-back', () => this.showScreen('menu'), 'close');

      // Top Bar Trophy (Achievements), Leaderboard, Gear (Controls/Settings), Red SHOP
      click('btn-top-achieve', () => this._openArmoryOnTab('achieve'), 'tap');
      click('btn-top-leaderboard', () => this.openLeaderboardModal(), 'tap');
      const syncSettingsQualityBtns = () => {
        const reduced = global.SaveManager.state.reducedEffects;
        const effects = document.getElementById('btn-effects');
        effects.textContent = global.I18n.getLang() === 'ru'
          ? (reduced ? 'Меньше крови и тряски ✓' : 'Все эффекты')
          : (reduced ? 'Less blood and shake ✓' : 'Full effects');
        effects.setAttribute('aria-pressed',String(reduced));
        const lvl = global.ArtQuality ? global.ArtQuality.getLevel() : 'high';
        const map = { low: 'btn-q-low', medium: 'btn-q-med', high: 'btn-q-high' };
        Object.keys(map).forEach((k) => {
          const el = document.getElementById(map[k]);
          if (!el) return;
          el.classList.toggle('zd-btn-amber', k === lvl);
          el.classList.toggle('zd-btn-steel', k !== lvl);
          el.setAttribute('aria-pressed', String(k === lvl));
        });
      };
      const openSettings = () => {
        syncSettingsQualityBtns();
        global.MobileControls.setPanel('pad');
        document.getElementById('modal-controls').classList.remove('hidden');
      };
      click('btn-top-settings', openSettings, 'tap');
      click('pause-layout', openSettings, 'tap');
      click('btn-effects', () => {
        global.SaveManager.state.reducedEffects = !global.SaveManager.state.reducedEffects;
        global.VfxSystem.reduced = global.SaveManager.state.reducedEffects;
        global.SaveManager.save();
        syncSettingsQualityBtns();
      }, 'tap');
      click('btn-q-low', () => { if (global.ArtQuality) global.ArtQuality.set('low'); syncSettingsQualityBtns(); }, 'tap');
      click('btn-q-med', () => { if (global.ArtQuality) global.ArtQuality.set('medium'); syncSettingsQualityBtns(); }, 'tap');
      click('btn-q-high', () => { if (global.ArtQuality) global.ArtQuality.set('high'); syncSettingsQualityBtns(); }, 'tap');
      click('btn-top-shop', () => this._openArmoryOnTab('weapons'), 'tap');
      const requestMobileFullscreen = () => {
        try {
          const docEl = document.documentElement;
          if (!document.fullscreenElement && docEl.requestFullscreen) {
            docEl.requestFullscreen().then(() => {
              if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('landscape').catch(() => {});
              }
            }).catch(() => {});
          } else if (document.exitFullscreen && document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        } catch (_) {}
      };
      const fullscreen = document.getElementById('phone-fullscreen');
      fullscreen.classList.toggle('hidden', !document.fullscreenEnabled);
      document.addEventListener('fullscreenchange', () => {
        fullscreen.dataset.i18n = document.fullscreenElement ? 'phoneWindow' : 'phoneFullscreen';
        fullscreen.textContent = global.I18n.t(fullscreen.dataset.i18n);
      });
      click('phone-fullscreen', requestMobileFullscreen, 'tap');
      click('btn-top-fullscreen', requestMobileFullscreen, 'tap');
      click('btn-rotate-fs', () => {
        this._rotateHintDismissed = true;
        this.syncRotateHint();
        requestMobileFullscreen();
      }, 'tap');
      click('btn-close-rotate-hint', () => {
        this._rotateHintDismissed = true;
        this.syncRotateHint();
      }, 'close');

      click('btn-lang', () => {
        const next = global.I18n.getLang() === 'ru' ? 'en' : 'ru';
        global.I18n.setLang(next);
        global.SaveManager.state.lang = next;
        global.SaveManager.save();
        this.refreshCurrentScreen();
      }, 'tap');

      // Apply every movement locally, but send only the committed value to cloud saves.
      this._volumeSliders = Array.from(document.querySelectorAll('input[data-volume]'));
      for (const slider of this._volumeSliders) {
        slider.addEventListener('input', () => {
          const audio = global.AudioEngine, save = global.SaveManager.state;
          audio.setLevel(slider.dataset.volume, slider.valueAsNumber);
          save.volumeLevels = { ...audio.levels };
          save.muted = audio.isMuted();
          save.musicOff = audio.isMusicOff();
          this.updateSoundButtons();
        });
        slider.addEventListener('change', () => global.SaveManager.save());
      }

      const toggleSound = () => {
        const next = !global.AudioEngine.isMuted();
        global.AudioEngine.setMuted(next);
        global.SaveManager.state.muted = next;
        global.SaveManager.save();
        this.updateSoundButtons();
      };
      click('btn-sound', toggleSound, 'tap');
      this._fastTap('btn-hud-sound', toggleSound, 'tap');
      click('btn-music', () => {
        const next = !global.AudioEngine.isMusicOff();
        global.AudioEngine.setMusicOff(next);
        global.SaveManager.state.musicOff = next;
        global.SaveManager.save();
        this.updateSoundButtons();
      }, 'tap');

      this._fastTap('btn-hud-touch-toggle', () => {
        this._touchToggledManually = true;
        this.touchVisible = !this.touchVisible;
        this.syncTouchVisibility();
      }, 'tap');
      this._fastTap('btn-hud-pause', () => this.openPause(), 'tap');

      // Main Menu + Taste-of-Power Prologue + Open Hardcover Comic Book Spread!
      click('btn-comic-continue', () => {
        if (this.finishComicCutscene) this.finishComicCutscene();
      }, 'accept');

      const closeComicBook = () => {
        const modal = document.getElementById('modal-comic');
        if (modal) modal.classList.add('hidden');
        const cancelCb = this._comicCancelCb;
        const contCb = this._comicContinueCb;
        this._comicCancelCb = null;
        this._comicContinueCb = null;
        if (cancelCb) cancelCb();
        else if (contCb) contCb();
      };
      click('btn-comic-close', closeComicBook, 'close');
      click('btn-comic-back-brief', closeComicBook, 'close');

      click('btn-open-dev', () => global.WeaponTest.open());
      click('btn-range-swap', () => global.WeaponTest.open());
      click('btn-play-prologue', () => {
        this.startPrologueSequence();
      }, 'accept');

      click('btn-play-campaign', () => {
        const st = global.SaveManager.state;
        if (st.unlockedDay === 1) {
          const mission = global.SaveManager.getDayStageState(1).activeMission;
          if (mission) {
            this.launchMission({ mode: 'campaign', mission });
            return;
          }
        }
        this.mapChapterId = null;
        this.showScreen('journal');
        this._maybeShowChapterComic();
      }, 'accept');
      click('btn-open-armory', () => this._openArmoryOnTab('weapons'), 'tap');
      click('btn-play-endless', () => this.launchMission({ mode: 'endless' }), 'accept');
      click('btn-daily-bonus', () => {
        document.getElementById('modal-daily-tasks').classList.add('hidden');
        this.openDailyRewardModal();
      }, 'tap');
      click('btn-open-leaderboard', () => this.openLeaderboardModal(), 'tap');
      click('btn-close-leaderboard', () => document.getElementById('modal-leaderboard').classList.add('hidden'), 'close');
      const lbModal = document.getElementById('modal-leaderboard');
      if (lbModal) lbModal.addEventListener('click', (e) => { if (e.target === lbModal) { this._playUi('close'); lbModal.classList.add('hidden'); } });
      click('btn-lb-play-endless', () => {
        document.getElementById('modal-leaderboard').classList.add('hidden');
        this.launchMission({ mode: 'endless' });
      }, 'accept');
      click('btn-open-controls', openSettings, 'tap');
      click('btn-close-controls', () => {
        this._resetUntil = 0;
        document.getElementById('btn-reset-save').textContent = global.I18n.t('btnResetSave');
        document.getElementById('modal-controls').classList.add('hidden');
      }, 'close');
      click('btn-reset-save', () => {
        const reset = document.getElementById('btn-reset-save');
        if (!this._resetUntil || performance.now() > this._resetUntil) {
          this._resetUntil = performance.now() + 4000;
          reset.textContent = global.I18n.getLang() === 'ru' ? 'Удалить всё? Нажми ещё раз' : 'Erase save? Press again';
          clearTimeout(this._resetTimer);
          this._resetTimer = setTimeout(() => { reset.textContent = global.I18n.t('btnResetSave'); }, 4050);
          return;
        }
        this._resetUntil = 0;
        global.SaveManager.resetAll();
        this.selectedDayIndex = 0;
        this.mapChapterId = null;
        this.selectedWeaponId = 'pistol';
        document.getElementById('modal-controls').classList.add('hidden');
        this.showScreen('menu');
        this.showToast(global.I18n.t('resetDone'));
      }, 'close');

      // Daily Tasks Modal (Map Golden Star Medal!)
      click('wmap-tasks-hint', () => {
        const dayNum = global.SaveManager.state.unlockedDay || 1;
        const stg = global.SaveManager.getDayStageState ? global.SaveManager.getDayStageState(dayNum) : null;
        if (stg && stg.activeMission) {
          this.openMissionBriefing(stg.activeMission);
        }
      }, 'tap');
      click('btn-signals', () => global.Transmissions.open(), 'tap');
      click('btn-close-signals', () => document.getElementById('modal-signals').classList.add('hidden'), 'close');
      click('btn-daily-tasks', () => this.openDailyTasksModal(), 'tap');
      click('btn-close-daily-tasks', () => document.getElementById('modal-daily-tasks').classList.add('hidden'), 'close');
      const dtModal = document.getElementById('modal-daily-tasks');
      if (dtModal) dtModal.addEventListener('click', (e) => { if (e.target === dtModal) { this._playUi('close'); dtModal.classList.add('hidden'); } });

      // 5-Cup Daily Reward Modal
      click('btn-close-daily-reward', () => document.getElementById('modal-daily-reward').classList.add('hidden'), 'close');
      click('btn-claim-daily-modal', () => {
        const rw = global.SaveManager.claimDaily();
        document.getElementById('modal-daily-reward').classList.add('hidden');
        if (rw) {
          this.updateTopBar();
          this.refreshCurrentScreen();
          this.showToast(rw.gems ? global.I18n.t('gemGain', { n: rw.gems }) : (global.I18n.t('cashGain', { n: rw.cash }) + '!'));
        }
      }, 'buy');

      // Mission Briefing Modal + Yellow RECOMMEND Quick-Buy Card (1-click straight into battle, zero duplicate comic popup!)
      click('btn-close-briefing', () => document.getElementById('modal-briefing').classList.add('hidden'), 'close');
      const brModal = document.getElementById('modal-briefing');
      if (brModal) brModal.addEventListener('click', (e) => { if (e.target === brModal) { this._playUi('close'); brModal.classList.add('hidden'); } });

      click('btn-accept-mission', () => {
        document.getElementById('modal-briefing').classList.add('hidden');
        const m = this.activeBriefMission;
        if (!m) return;
        if (m.mode === 'training') {
          this.launchMission({ mode: 'training' });
        } else if (m.mode === 'endless') {
          this.launchMission({ mode: 'endless' });
        } else {
          this.launchMission({ mode: 'campaign', dayIndex: m.day - 1, missionSlot: m.slot || 0, mission: m });
        }
      }, 'accept');

      const recBuyBtn = document.getElementById('btn-rec-buy');
      if (recBuyBtn) {
        recBuyBtn.addEventListener('click', () => {
          const rec = this.activeRecItem;
          if (!rec) return;
          const lang = global.I18n.getLang();
          if (rec.kind === 'weapon') {
            const w = global.GameData.WEAPON_MAP[rec.id];
            if (!w) return;
            if (global.SaveManager.buyWeapon(w.id)) {
              this._playUi('buy');
              this.updateTopBar();
              this._populateRecommendCard(null);
              this._renderBriefLoadoutStrip();
              this.showToast(global.I18n.t('purchasedMsg', { name: w.name[lang] || w.name.ru }));
            } else {
              this._playUi('close');
              this.showToast(global.I18n.t('notEnoughMoney'));
            }
          } else if (rec.kind === 'supply') {
            if (global.SaveManager.buySupply(rec.id)) {
              this._playUi('buy');
              this.updateTopBar();
              this._populateRecommendCard(rec);
              this.showToast(lang === 'ru' ? '+Полный ящик патронов!' : '+Full Ammo Crate!');
            } else {
              this._playUi('close');
              this.showToast(global.I18n.t('notEnoughMoney'));
            }
          }
        });
      }

      click('btn-rec-free', () => {
        global.YandexSDK.showRewardedAd(() => {
          global.SaveManager.addCoins(1000);
          this.updateTopBar();
          if (this.activeRecItem) this._populateRecommendCard(this.activeRecItem);
          this.showToast(global.I18n.t('cashGain', { n: '1 000' }) + '!');
        });
      });

      // Weapon Upgrade Modal
      click('btn-close-upgrade', () => document.getElementById('modal-upgrade').classList.add('hidden'), 'close');
      const upgBtn = document.getElementById('btn-confirm-upgrade');
      if (upgBtn) {
        upgBtn.addEventListener('click', () => {
          const wid = this.upgradeModalWeaponId;
          if (wid && global.SaveManager.upgradeWeapon(wid)) {
            this._playUi('buy');
            document.getElementById('modal-upgrade').classList.add('hidden');
            this.updateTopBar();
            this.renderArmory();
            const w = global.GameData.WEAPON_MAP[wid];
            const lang = global.I18n.getLang();
            this.showToast(global.I18n.t('upgradedMsg', { name: w ? (w.name[lang] || w.name.ru) : wid }));
          } else {
            this._playUi('close');
            this.showToast(global.I18n.t('notEnoughMoney'));
          }
        });
      }

      // Armory Tabs
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this._playUi('tap');
          this.armoryTab = btn.getAttribute('data-tab') || 'weapons';
          document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          this.renderArmory();
        });
      });

      click('btn-armory-play', () => {
        this.mapChapterId = null;
        this.showScreen('journal');
      }, 'accept');
      click('btn-ad-cash', () => {
        global.YandexSDK.showRewardedAd(() => {
          global.SaveManager.addCoins(2000);
          global.SaveManager.addGems(2);
          this.updateTopBar();
          this.renderArmory();
          this.showToast(global.I18n.t('rewardReceived'));
        });
      });

      // HUD reload & tactical dash buttons (instant pointerdown response so multi-touch works while holding move/fire!)
      click('phone-ammo', () => {
        const eng = global.GameEngine;
        const id = this._offerWeapon;
        this.closeAmmoOffer();
        if (id && eng.active && !eng.paused && !eng.ended && eng.player?.activeWeaponId === id &&
            !eng.player.inMech && !eng.player.overdriveTimer) this.quickBuyAmmo(id);
      });
      this._fastTap('btn-use-reload', () => global.GameEngine.triggerReload(), 'tap', 80);
      this._fastTap('btn-use-dash', () => global.GameEngine.triggerDash(), null);

      // Pause
      click('btn-resume', () => this.closePause());
      click('btn-restart-mission', () => {
        this.hideAllModals();
        const eng = global.GameEngine;
        const opts = eng.mode === 'prologue'
          ? { mode: 'prologue' }
          : (eng.mode === 'endless'
            ? { mode: 'endless' }
            : (eng.mode === 'training'
              ? { mode: 'training' }
              : { mode: 'campaign', dayIndex: eng.dayConfig ? eng.dayConfig.day - 1 : 0, missionSlot: eng.dayConfig ? (eng.dayConfig.slot || 0) : 0, mission: eng.dayConfig }));
        eng.stopMission();
        global.YandexSDK.showFullscreenAd(() => this.launchMission(opts));
      });
      click('btn-quit-journal', () => {
        const eng = global.GameEngine;
        if (eng.mode === 'training' && eng.lootCash > 0) {
          global.SaveManager.recordDefeat(eng.kills, eng.lootCash, 0);
        }
        this.hideAllModals();
        eng.stopMission();
        this.showScreen('journal');
      });
      click('btn-quit-menu', () => {
        const eng = global.GameEngine;
        if (eng.mode === 'training' && eng.lootCash > 0) {
          global.SaveManager.recordDefeat(eng.kills, eng.lootCash, 0);
        }
        this.hideAllModals();
        eng.stopMission();
        this.showScreen('menu');
      });

      // Victory
      click('btn-vic-double', () => {
        if (!this.lastResult || !this.lastResult.victory || this.lastResult.doubled) return;
        const result = this.lastResult;
        const extra = result.total;
        if (!(extra > 0)) return;
        global.YandexSDK.showRewardedAd(() => {
          if (result !== this.lastResult || result.doubled) return;
          result.doubled = true;
          global.SaveManager.addCoins(extra);
          this.updateTopBar();
          document.getElementById('btn-vic-double').classList.add('hidden');
          document.getElementById('vic-total').textContent = '$' + (extra * 2);
          this.showToast(global.I18n.t('rewardDoubled', { n: extra }));
        });
      });
      const returnToMapAfterVictory = () => {
        this.hideAllModals();
        this.selectedDayIndex = Math.max(0, (global.SaveManager.state.unlockedDay || 1) - 1);
        this.mapChapterId = null;
        this.selectedMissionSlot = 0;
        global.GameEngine.stopMission();
        global.YandexSDK.showFullscreenAd(() => {
          this.showScreen('journal');
          if (!this._maybeShowCompletedDayComic()) {
            this._maybeShowChapterComic();
          }
        });
      };

      const advanceDirectToNextStage = () => {
        const res = this.lastResult;
        if (res?.missionId === 'd1_m0') {
          global.GameEngine.stopMission();
          this.launchMission({ mode: 'campaign', dayIndex: 0, missionSlot: 1 });
          return;
        }
        this.hideAllModals();
        this.selectedDayIndex = Math.max(0, (global.SaveManager.state.unlockedDay || 1) - 1);
        this.mapChapterId = null;
        this.selectedMissionSlot = 0;
        global.GameEngine.stopMission();
        global.YandexSDK.showFullscreenAd(() => {
          this.showScreen('journal');
          const curDay = (res && !res.dayAdvanced && !res.allCleared && res.day)
            ? res.day
            : (global.SaveManager.state.unlockedDay || 1);
          const openNextStageBriefing = () => {
            if (res?.day === 30 && (res.allCleared || res.wasBoss)) return;
            const stg = global.SaveManager.getDayStageState ? global.SaveManager.getDayStageState(curDay) : null;
            if (stg && stg.activeMission) {
              this.openMissionBriefing(stg.activeMission);
            }
          };
          if (!this._maybeShowCompletedDayComic(openNextStageBriefing)) {
            openNextStageBriefing();
          }
        });
      };

      click('btn-vic-next', advanceDirectToNextStage);
      click('btn-vic-journal', returnToMapAfterVictory);
      click('btn-vic-armory', () => {
        this.hideAllModals();
        global.GameEngine.stopMission();
        global.YandexSDK.showFullscreenAd(() => {
          this._openArmoryOnTab('weapons');
          this._maybeShowCompletedDayComic();
        });
      });

      // Defeat
      click('btn-def-revive', () => {
        if (!this.lastResult || this.lastResult.victory || !this.lastResult.canRevive) return;
        const result = this.lastResult;
        global.YandexSDK.showRewardedAd(() => {
          if (result !== this.lastResult || !result.canRevive || this.defeatSaved) return;
          if (!global.GameEngine.revivePlayer()) return;
          result.canRevive = false;
          this.hideAllModals();
        });
      });
      click('btn-def-retry', () => {
        this._ensureDefeatSaved();
        this.hideAllModals();
        const eng = global.GameEngine;
        const opts = this.lastResult && this.lastResult.mode === 'endless'
          ? { mode: 'endless' }
          : (this.lastResult && this.lastResult.mode === 'training'
            ? { mode: 'training' }
            : { mode: 'campaign', dayIndex: Math.max(0, (this.lastResult ? this.lastResult.day : 1) - 1), missionSlot: eng.dayConfig ? (eng.dayConfig.slot || 0) : 0, mission: eng.dayConfig });
        global.GameEngine.stopMission();
        global.YandexSDK.showFullscreenAd(() => this.launchMission(opts));
      });
      click('btn-def-armory', () => {
        this._ensureDefeatSaved();
        this.hideAllModals();
        global.GameEngine.stopMission();
        this._openArmoryOnTab('weapons');
      });
      click('btn-def-journal', () => {
        this._ensureDefeatSaved();
        this.hideAllModals();
        global.GameEngine.stopMission();
        this.showScreen('journal');
      });
    },

    showScreen(name) {
      if (name !== 'game' && global.WeaponTest?.active) global.WeaponTest.restore();
      if (global.resetAllInputs) global.resetAllInputs();
      this.currentScreen = name;
      this.hideAllModals();

      ['screen-loading', 'screen-menu', 'screen-journal', 'screen-armory'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });

      const topBar = document.getElementById('top-bar');
      const topCenter = topBar ? topBar.querySelector('.top-bar-center') : null;
      const hud = document.getElementById('hud');
      const backBtn = document.getElementById('btn-back');
      const shopBtn = document.getElementById('btn-top-shop');
      document.body.dataset.screen = name;
      document.getElementById('toast').classList.add('hidden');

      if (name === 'game') {
        topBar.classList.add('hidden');
        hud.classList.remove('hidden');
      } else {
        if (global.ArtTestLocation && global.ArtTestLocation.active) {
          global.ArtTestLocation.active = false;
          global.ArtTestLocation._unmountToolbar();
        }
        const keepRem = !!(global.ArtRemaster && global.ArtRemaster.isActive());
        if (!keepRem) {
          if (global.ArtLighting) global.ArtLighting.disable();
          if (global.ArtCharMaterials && global.ArtCharMaterials.hdActive) {
            global.ArtCharMaterials.applyToLoadedPuppets(false);
          }
          if (document.body) document.body.classList.remove('art-test-remaster');
        }
        hud.classList.add('hidden');
        topBar.classList.remove('hidden');
        backBtn.classList.toggle('hidden', name !== 'armory');
        if (topCenter) topCenter.classList.toggle('hidden', name === 'menu');
        if (shopBtn) shopBtn.classList.toggle('hidden', name === 'armory' || name === 'menu');
        const target = document.getElementById('screen-' + name);
        if (target) target.classList.remove('hidden');
        if (name === 'menu' || name === 'journal' || name === 'armory') {
          global.EventBus.emit('music:mode', { mode: 'menu' });
        }
      }
      this.refreshCurrentScreen();

    },

    refreshCurrentScreen() {
      global.I18n.applyDom();
      document.body.dataset.day = String(global.SaveManager.state.unlockedDay);
      document.documentElement.lang = global.I18n.getLang();
      this.updateTopBar();
      if ((this.currentScreen === 'armory' || this.currentScreen === 'journal') && global.YandexSDK && global.YandexSDK.refreshVkAds) {
        global.YandexSDK.refreshVkAds(false);
      }
      this.syncAdButtons();
      if (this.currentScreen === 'menu') this.renderMenu();
      else if (this.currentScreen === 'journal') this.renderCityMap();
      else if (this.currentScreen === 'armory') this.renderArmory();
      else if (this.currentScreen === 'game') this.updateHud(true);
    },

    hideAllModals() {
      ['modal-signals', 'modal-pause', 'modal-victory', 'modal-defeat', 'modal-controls', 'modal-upgrade', 'modal-briefing', 'modal-daily-tasks', 'modal-daily-reward', 'modal-leaderboard', 'modal-comic'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      this._stopVictoryHeroAnim();
    },

    updateTopBar() {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      const cEl = document.getElementById('ui-coins');
      const gEl = document.getElementById('ui-gems');
      const kEl = document.getElementById('ui-total-kills');
      const dWord = document.getElementById('ui-day-word');
      const dNum = document.getElementById('ui-day-num');
      const shopBtn = document.getElementById('btn-top-shop');
      const achDot = document.getElementById('top-ach-dot');

      if (cEl) cEl.textContent = s.coins.toLocaleString('en-US');
      if (gEl) gEl.textContent = String(s.gems);
      if (kEl) kEl.textContent = String(s.totalKills);
      if (dWord) dWord.textContent = lang === 'ru' ? 'ДЕНЬ' : 'DAY';
      if (dNum) dNum.textContent = String(s.unlockedDay || 1);
      if (shopBtn) shopBtn.textContent = lang === 'ru' ? 'МАГАЗИН' : 'SHOP';
      if (achDot) achDot.classList.toggle('hidden', !global.SaveManager.hasUnclaimedAchievement());
    },

    updateSoundButtons() {
      for (const slider of this._volumeSliders || []) {
        const value = global.AudioEngine.getLevel(slider.dataset.volume);
        if (slider.valueAsNumber !== value) slider.value = value;
        slider.nextElementSibling.textContent = value + '%';
        slider.style.setProperty('--level', value + '%');
        slider.setAttribute('aria-valuetext', value + '%');
      }
      const icon = global.AudioEngine.isMuted() ? this._icons.soundOff : this._icons.soundOn;
      const b1 = document.getElementById('btn-sound');
      const b2 = document.getElementById('btn-hud-sound');
      if (b1) b1.innerHTML = icon;
      if (b2) b2.innerHTML = icon;
      const bm = document.getElementById('btn-music');
      if (bm) bm.style.opacity = global.AudioEngine.isMusicOff() ? '0.4' : '1';
    },

    syncTouchVisibility() {
      if (!this._touchToggledManually) {
        const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        const touchScreen = !!(navigator.maxTouchPoints && navigator.maxTouchPoints > 0 && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 920);
        this.touchVisible = !!(global.__IS_MOBILE_DEVICE__ || global.YandexSDK.isMobileDevice() || coarse || touchScreen);
      }
      const hud = document.getElementById('hud');
      if (hud) hud.classList.toggle('desktop-clean', !this.touchVisible);
      document.body.classList.toggle('touch-ui', !!this.touchVisible);
      const swBtn = document.getElementById('touch-switch-btn');
      if (swBtn) swBtn.classList.toggle('hidden', !this.touchVisible);
      global.refreshGameViewport();
    },

    syncRotateHint() {
      const el = document.getElementById('mobile-rotate-hint');
      if (!el) return;
      const isPortraitPhone = global.YandexSDK.isMobileDevice() && window.innerHeight > window.innerWidth && window.innerWidth <= 620;
      el.classList.toggle('hidden', !isPortraitPhone || !!this._rotateHintDismissed);
    },

    renderMenu() {
      const s = global.SaveManager.state;
      const surv = global.SaveManager.getSelectedSurvivor();
      const ru = global.I18n.getLang() === 'ru';
      const stage = global.SaveManager.getDayStageState(s.unlockedDay);
      const fresh = s.unlockedDay === 1 && stage.activeIdx === 0;
      const title = stage.activeMission?.storyTitle;
      const day = String(s.unlockedDay).padStart(2, '0');
      document.querySelector('.ink-logo').setAttribute('aria-label', ru ? 'День Z' : 'Day Z');
      document.getElementById('issue-label').textContent = (ru ? 'ДЕНЬ ' : 'DAY ') + day + '  /  30';
      document.querySelector('#btn-open-dev span').textContent = ru ? 'ТЕСТ' : 'TEST';
      document.getElementById('cover-story').textContent = fresh
        ? (ru ? 'К берегу прибило бумажный кораблик. На борту надпись «Если вы живы, зажгите два огня».' : 'A paper boat washed ashore with a message. “If you’re alive, light two lamps.”')
        : (title ? title[ru ? 'ru' : 'en'] : (ru ? 'Город спасён' : 'The city is safe'));
      document.getElementById('cover-location').textContent = s.unlockedDay < 9
        ? (ru ? 'Старый город' : 'Old town') : s.unlockedDay < 19
          ? (ru ? 'Промзона' : 'Foundry') : (ru ? 'Военный порт' : 'Naval port');
      document.getElementById('cover-action').textContent = fresh
        ? (ru ? 'Начать игру' : 'Start game') : (ru ? 'Продолжить' : 'Continue');
      document.getElementById('btn-play-prologue').textContent = ru ? 'Осада моста  /  Пролог' : 'Bridge siege  /  Prologue';
      const maxDayEl = document.getElementById('menu-max-day');
      const bestEndEl = document.getElementById('menu-best-endless');
      const survNameEl = document.getElementById('menu-survivor-name');
      if (maxDayEl) maxDayEl.textContent = s.unlockedDay + ' / ' + global.GameData.DAYS.length;
      if (bestEndEl) bestEndEl.textContent = String(s.bestEndlessWave || 0);
      if (survNameEl) survNameEl.textContent = global.I18n.t(surv.nameKey).split(' ')[0] + ' • ' + global.I18n.t('lvlShort') + (s.heroLevel || 1);

      const dailyBtn = document.getElementById('btn-daily-bonus');
      if (dailyBtn) {
        const can = global.SaveManager.canClaimDaily();
        dailyBtn.style.opacity = can ? '1' : '0.68';
        const label = dailyBtn.querySelector('[data-i18n="btnDaily"]');
        if (label) {
          label.textContent = can ? global.I18n.t('btnDaily') : ('✓ ' + global.I18n.t('btnClaimed'));
        }
      }
      const dot = document.getElementById('armory-dot');
      if (dot) dot.classList.toggle('hidden', !global.SaveManager.hasUnclaimedAchievement());
    },

    launchMission(options) {
      clearTimeout(this._bannerTimeout);
      clearTimeout(this._radioTimeout);
      clearTimeout(this._radioQueueTimeout);
      this._bannerVisibleUntil = 0;
      for (const id of ['hud-banner','hud-radio','toast']) document.getElementById(id)?.classList.add('hidden');
      this.defeatSaved = false;
      this.lastResult = null;
      this._avatarSet = false;
      const surv = global.SaveManager.getSelectedSurvivor();
      const avatar = document.getElementById('hud-avatar');
      if (avatar) avatar.src = surv.portraitPath || surv.imgPath;
      this.showScreen('game');
      this.syncTouchVisibility();
      global.GameEngine.startMission(options);
    },

    showToast(text) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = text;
      el.classList.remove('hidden');
      clearTimeout(this._toastTimeout);
      this._toastTimeout = setTimeout(() => el.classList.add('hidden'), 2400);
    }
  });
})(window);
