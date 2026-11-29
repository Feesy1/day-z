(function (global) {
  'use strict';

  const IS_QA = typeof location !== 'undefined' && /[?&]qa=1\b/.test(location.search);
  const SAVE_KEY = IS_QA ? 'dead_journal_save_qa' : 'dead_journal_save_v2';

  const YandexSDK = {
    ysdk: null,
    player: null,
    ready: false,
    isYandexEnv: false,
    gameplayActive: false,
    adActive: false,
    lastFullscreenAt: 0,
    pauseCallback: null,
    resumeCallback: null,

    async init(callbacks) {
      this.pauseCallback = callbacks && callbacks.onPause ? callbacks.onPause : null;
      this.resumeCallback = callbacks && callbacks.onResume ? callbacks.onResume : null;

      this._bindPlatformEvents();

      if (typeof global.YaGames !== 'undefined' && !global.__YANDEX_SDK_OFFLINE__) {
        try {
          this.ysdk = await global.YaGames.init();
          this.isYandexEnv = true;

          // Language from Yandex environment
          const yLang = this.ysdk.environment && this.ysdk.environment.i18n
            ? this.ysdk.environment.i18n.lang
            : null;
          if (yLang) {
            global.I18n.setLang(yLang);
          }

          // Platform pause/resume events (required by Yandex Games moderation)
          if (typeof this.ysdk.on === 'function') {
            this.ysdk.on('game_api_pause', () => {
              if (this.pauseCallback) this.pauseCallback('sdk');
            });
            this.ysdk.on('game_api_resume', () => {
              if (this.resumeCallback) this.resumeCallback('sdk');
            });
          }

          // Initialize player object for cloud saves (non-blocking if guest)
          try {
            this.player = await this.ysdk.getPlayer({ scopes: false });
          } catch (e) {
            this.player = null;
          }
        } catch (err) {
          this.isYandexEnv = false;
          this.ysdk = null;
        }
      }

      if (!this.isYandexEnv) {
        const navLang = navigator.language || navigator.userLanguage || 'ru';
        global.I18n.setLang(navLang);
      }

      this.ready = true;
      return this.isYandexEnv;
    },

    _bindPlatformEvents() {
      // Moderation rule: mute audio & pause when tab loses visibility or window blurs
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (this.pauseCallback) this.pauseCallback('visibility');
        } else if (!this.adActive) {
          if (this.resumeCallback) this.resumeCallback('visibility');
        }
      });

      window.addEventListener('blur', () => {
        if (this.pauseCallback) this.pauseCallback('blur');
      });

      window.addEventListener('focus', () => {
        if (!document.hidden && !this.adActive) {
          if (this.resumeCallback) {
            this.resumeCallback('blur');
            this.resumeCallback('visibility');
          }
        }
      });

      // Moderation rule: disable right-click context menu and long-press menu
      document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });

      // Prevent unwanted drag/selection
      document.addEventListener('dragstart', (e) => e.preventDefault());
    },

    signalLoadingReady() {
      try {
        if (this.ysdk && this.ysdk.features && this.ysdk.features.LoadingAPI) {
          this.ysdk.features.LoadingAPI.ready();
        }
      } catch (_) {}
    },

    gameplayStart() {
      if (this.gameplayActive) return;
      this.gameplayActive = true;
      try {
        if (this.ysdk && this.ysdk.features && this.ysdk.features.GameplayAPI) {
          this.ysdk.features.GameplayAPI.start();
        }
      } catch (_) {}
    },

    gameplayStop() {
      if (!this.gameplayActive) return;
      this.gameplayActive = false;
      try {
        if (this.ysdk && this.ysdk.features && this.ysdk.features.GameplayAPI) {
          this.ysdk.features.GameplayAPI.stop();
        }
      } catch (_) {}
    },

    isMobileDevice() {
      try {
        if (this.ysdk && this.ysdk.deviceInfo) {
          return this.ysdk.deviceInfo.isMobile() || this.ysdk.deviceInfo.isTablet();
        }
      } catch (_) {}
      return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) ||
        (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 960);
    },

    async loadCloudData() {
      let localData = null;
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) localData = JSON.parse(raw);
      } catch (_) {}

      let cloudData = null;
      if (this.player && typeof this.player.getData === 'function') {
        try {
          const res = await this.player.getData();
          if (res && typeof res === 'object' && Object.keys(res).length > 0) {
            cloudData = res;
          }
        } catch (_) {}
      }

      if (cloudData && localData) {
        return this._mergeMonotonicSaves(localData, cloudData);
      }
      return cloudData || localData || null;
    },

    _mergeMonotonicSaves(localData, cloudData) {
      const newer = (cloudData.updatedAt || 0) >= (localData.updatedAt || 0) ? cloudData : localData;
      const older = newer === cloudData ? localData : cloudData;
      const merged = Object.assign({}, older, newer);

      // Monotonic progression fields never roll backward due to clock skew
      merged.unlockedDay = Math.max(localData.unlockedDay || 1, cloudData.unlockedDay || 1);
      merged.totalKills = Math.max(localData.totalKills || 0, cloudData.totalKills || 0);
      merged.mechDrops = Math.max(localData.mechDrops || 0, cloudData.mechDrops || 0);
      merged.bestEndlessWave = Math.max(localData.bestEndlessWave || 0, cloudData.bestEndlessWave || 0);
      merged.bestEndlessKills = Math.max(localData.bestEndlessKills || 0, cloudData.bestEndlessKills || 0);

      // Merge map objects taking max level/stars per key
      const mergeMaxMap = (a, b) => {
        const out = Object.assign({}, a || {});
        Object.keys(b || {}).forEach((k) => {
          out[k] = Math.max(Number(out[k]) || 0, Number(b[k]) || 0);
        });
        return out;
      };
      merged.dayStars = mergeMaxMap(localData.dayStars, cloudData.dayStars);
      merged.ownedWeapons = mergeMaxMap(localData.ownedWeapons, cloudData.ownedWeapons);
      merged.upgrades = mergeMaxMap(localData.upgrades, cloudData.upgrades);
      merged.claimedAchievements = Object.assign({}, localData.claimedAchievements || {}, cloudData.claimedAchievements || {});

      // Union of owned survivors
      const survSet = new Set([].concat(localData.ownedSurvivors || ['alex'], cloudData.ownedSurvivors || ['alex']));
      merged.ownedSurvivors = Array.from(survSet);
      merged.updatedAt = Math.max(localData.updatedAt || 0, cloudData.updatedAt || 0, Date.now());
      return merged;
    },

    saveCloudData(data) {
      const payload = Object.assign({}, data, { updatedAt: Date.now() });
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      } catch (_) {}

      if (this.player && typeof this.player.setData === 'function') {
        try {
          this.player.setData(payload, true).catch(function () {});
        } catch (_) {}
      }
    },

    async submitLeaderboardScore(boardName, score) {
      if (!this.ysdk || typeof this.ysdk.getLeaderboards !== 'function') return false;
      try {
        const avail = await this.ysdk.isAvailableMethod('leaderboards.setLeaderboardScore');
        if (!avail) return false;
        const lb = await this.ysdk.getLeaderboards();
        await lb.setLeaderboardScore(boardName || 'endless_survival', Math.max(0, Math.floor(score)));
        return true;
      } catch (_) {
        return false;
      }
    },

    showFullscreenAd(onDone) {
      const done = typeof onDone === 'function' ? onDone : function () {};
      const now = Date.now();
      // Respect gentle client-side cooldown (65s) in addition to Yandex platform throttling
      if (now - this.lastFullscreenAt < 65000) {
        done(false);
        return;
      }

      if (this.ysdk && this.ysdk.adv && typeof this.ysdk.adv.showFullscreenAdv === 'function') {
        this.adActive = true;
        this.gameplayStop();
        if (this.pauseCallback) this.pauseCallback('ad');

        this.ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => {
              this.lastFullscreenAt = Date.now();
            },
            onClose: (wasShown) => {
              this.adActive = false;
              if (this.resumeCallback) this.resumeCallback('ad');
              done(!!wasShown);
            },
            onError: () => {
              this.adActive = false;
              if (this.resumeCallback) this.resumeCallback('ad');
              done(false);
            }
          }
        });
      } else {
        // Offline / local build: skip interstitial silently so testing is smooth
        this.lastFullscreenAt = now;
        done(false);
      }
    },

    showRewardedAd(onReward, onClose) {
      const rewardCb = typeof onReward === 'function' ? onReward : function () {};
      const closeCb = typeof onClose === 'function' ? onClose : function () {};

      if (this.ysdk && this.ysdk.adv && typeof this.ysdk.adv.showRewardedVideo === 'function') {
        let rewarded = false;
        this.adActive = true;
        this.gameplayStop();
        if (this.pauseCallback) this.pauseCallback('ad');

        this.ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: () => {},
            onRewarded: () => {
              rewarded = true;
            },
            onClose: () => {
              this.adActive = false;
              this.lastFullscreenAt = Date.now();
              if (this.resumeCallback) this.resumeCallback('ad');
              if (rewarded) rewardCb();
              closeCb(rewarded);
            },
            onError: () => {
              this.adActive = false;
              if (this.resumeCallback) this.resumeCallback('ad');
              closeCb(false);
            }
          }
        });
      } else {
        // Local preview simulation so developer can test rewarded flow offline
        this._showLocalMockRewarded(rewardCb, closeCb);
      }
    },

    _showLocalMockRewarded(rewardCb, closeCb) {
      const modal = document.getElementById('modal-mock-ad');
      const bar = document.getElementById('mock-ad-bar');
      if (!modal || !bar) {
        rewardCb();
        closeCb(true);
        return;
      }

      this.adActive = true;
      if (this.pauseCallback) this.pauseCallback('ad');
      modal.classList.remove('hidden');
      bar.style.transition = 'none';
      bar.style.width = '0%';

      requestAnimationFrame(() => {
        bar.style.transition = 'width 1.1s linear';
        bar.style.width = '100%';
      });

      setTimeout(() => {
        modal.classList.add('hidden');
        this.adActive = false;
        if (this.resumeCallback) this.resumeCallback('ad');
        rewardCb();
        closeCb(true);
      }, 1150);
    }
  };

  global.YandexSDK = YandexSDK;
})(window);
