(function (global) {
  'use strict';

  const IS_QA = typeof location !== 'undefined' && /[?&]qa=1\b/.test(location.search);
  const SAVE_KEY = IS_QA ? 'dead_journal_save_qa' : 'dead_journal_save_v2';

  const YandexSDK = {
    ysdk: null,
    player: null,
    vkBridge: null,
    isVkEnv: false,
    vkRewardReady: false,
    vkInterstitialReady: false,
    _lastVkCheckAt: 0,
    ready: false,
    isYandexEnv: false,
    gameplayActive: false,
    adActive: false,
    lastFullscreenAt: 0,
    pauseCallback: null,
    resumeCallback: null,

    _vkSendSafe(method, params, timeoutMs) {
      if (!this.vkBridge || typeof this.vkBridge.send !== 'function') {
        return Promise.resolve(null);
      }
      const ms = timeoutMs || 2500;
      return new Promise((resolve) => {
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) { settled = true; resolve(null); }
        }, ms);
        try {
          Promise.resolve(this.vkBridge.send(method, params || {}))
            .then((res) => {
              if (!settled) { settled = true; clearTimeout(timer); resolve(res); }
            })
            .catch(() => {
              if (!settled) { settled = true; clearTimeout(timer); resolve(null); }
            });
        } catch (_) {
          if (!settled) { settled = true; clearTimeout(timer); resolve(null); }
        }
      });
    },

    async init(callbacks) {
      this.pauseCallback = callbacks && callbacks.onPause ? callbacks.onPause : null;
      this.resumeCallback = callbacks && callbacks.onResume ? callbacks.onResume : null;

      this._bindPlatformEvents();

      const hasVkParam = typeof location !== 'undefined' && /[?&](vk_app_id|vk_platform|api_id)=/i.test(location.search);
      const wantVk = !!(global.__VK_GAMES_ENV__ || global.__VK_GAMES_BUILD__ || hasVkParam);

      if (wantVk && global.vkBridge && typeof global.vkBridge.send === 'function') {
        this.vkBridge = global.vkBridge;
        this.isVkEnv = true;
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.classList.add('is-vk-games');
        }
        try {
          if (typeof this.vkBridge.subscribe === 'function') {
            this.vkBridge.subscribe((evt) => {
              const t = evt && evt.detail ? evt.detail.type : '';
              if (t === 'VKWebAppViewHide') {
                if (this.pauseCallback) this.pauseCallback('vk_hide');
              } else if (t === 'VKWebAppViewRestore') {
                if (!this.adActive && this.resumeCallback) this.resumeCallback('vk_hide');
              }
            });
          }
          await this._vkSendSafe('VKWebAppInit', {}, 1500);
          // Warm up VK Native Ads cache asynchronously & auto-sync rewarded buttons when available
          this._refreshVkAds(true);
          setTimeout(() => this._refreshVkAds(true), 6000);
        } catch (_) {}

        let vkLang = 'ru';
        try {
          const sp = new URLSearchParams(location.search);
          if (sp.get('vk_language')) vkLang = sp.get('vk_language');
        } catch (_) {}
        global.I18n.setLang(vkLang);
        this.ready = true;
        return true;
      }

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
        const navLang = global.__DEFAULT_LANG__ || navigator.language || navigator.userLanguage || 'ru';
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
        if (this.isVkEnv && typeof location !== 'undefined') {
          const sp = new URLSearchParams(location.search);
          const vp = (sp.get('vk_platform') || '').toLowerCase();
          if (vp) return vp.indexOf('mobile') !== -1 || vp.indexOf('iphone') !== -1 || vp.indexOf('android') !== -1;
        }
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
      if (this.isVkEnv && this.vkBridge) {
        try {
          const chunkKeys = [SAVE_KEY, SAVE_KEY + '_p2', SAVE_KEY + '_p3'];
          const res = await this._vkSendSafe('VKWebAppStorageGet', { keys: chunkKeys }, 2000);
          if (res && Array.isArray(res.keys)) {
            const byKey = {};
            res.keys.forEach((item) => {
              if (item && item.key) byKey[item.key] = item.value || '';
            });
            let rawCloud = byKey[SAVE_KEY] || '';
            if (rawCloud.indexOf('__CHUNKED__:') === 0) {
              rawCloud = rawCloud.slice(12) + (byKey[SAVE_KEY + '_p2'] || '') + (byKey[SAVE_KEY + '_p3'] || '');
            }
            if (rawCloud) {
              const parsed = JSON.parse(rawCloud);
              if (parsed && typeof parsed === 'object') cloudData = parsed;
            }
          }
        } catch (_) {}
      } else if (this.player && typeof this.player.getData === 'function') {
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
      merged.bestEndlessWave = Math.max(localData.bestEndlessWave || 0, cloudData.bestEndlessWave || 0);
      merged.bestEndlessKills = Math.max(localData.bestEndlessKills || 0, cloudData.bestEndlessKills || 0);
      merged.reviewRequested = !!(localData.reviewRequested || cloudData.reviewRequested);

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
      let str = '';
      try {
        str = JSON.stringify(payload);
        localStorage.setItem(SAVE_KEY, str);
      } catch (_) {}

      if (this.isVkEnv && this.vkBridge && str) {
        if (str.length <= 3800) {
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY, value: str }, 2000);
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY + '_p2', value: '' }, 2000);
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY + '_p3', value: '' }, 2000);
        } else if (str.length <= 10800) {
          const c1 = str.slice(0, 3600);
          const c2 = str.slice(3600, 7200);
          const c3 = str.slice(7200);
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY, value: '__CHUNKED__:' + c1 }, 2000);
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY + '_p2', value: c2 }, 2000);
          this._vkSendSafe('VKWebAppStorageSet', { key: SAVE_KEY + '_p3', value: c3 }, 2000);
        }
      } else if (this.player && typeof this.player.setData === 'function') {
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

    async getLeaderboardEntries(boardName) {
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const st = (global.SaveManager && global.SaveManager.state) ? global.SaveManager.state : {};
      const myWave = Math.max(0, Math.floor(Number(st.bestEndlessWave) || 0));
      const myKills = Math.max(0, Math.floor(Number(st.bestEndlessKills) || 0));
      const myScore = myWave * 1000 + myKills;

      if (this.ysdk && typeof this.ysdk.getLeaderboards === 'function') {
        try {
          const lb = await this.ysdk.getLeaderboards();
          const res = await lb.getLeaderboardEntries(boardName || 'endless_survival', {
            quantityTop: 10,
            includeUser: true,
            quantityAround: 2
          });
          if (res && Array.isArray(res.entries) && res.entries.length > 0) {
            const myUid = (this.player && typeof this.player.getUniqueID === 'function') ? this.player.getUniqueID() : null;
            const entries = res.entries.slice(0, 10).map((e, idx) => {
              const sc = Math.max(0, Number(e.score) || 0);
              const w = Math.max(1, Math.floor(sc / 1000));
              const k = sc % 1000;
              const pName = (e.player && e.player.publicName) ? e.player.publicName : (lang === 'ru' ? ('Выживший #' + (e.rank || (idx + 1))) : ('Survivor #' + (e.rank || (idx + 1))));
              const isMe = !!(myUid && e.player && e.player.uniqueID === myUid) || (res.userRank && e.rank === res.userRank);
              return {
                rank: e.rank || (idx + 1),
                name: pName,
                wave: w,
                kills: k,
                score: sc,
                isUser: isMe
              };
            });
            return { isLive: true, entries: entries, userWave: myWave, userKills: myKills };
          }
        } catch (_) {}
      }

      const rivals = lang === 'ru'
        ? [
            { name: 'Майор_Виктор', wave: 18, kills: 640 },
            { name: 'Сталкер_Север', wave: 15, kills: 512 },
            { name: 'Док_Виктория', wave: 13, kills: 430 },
            { name: 'Призрак_Метро', wave: 11, kills: 355 },
            { name: 'Охотник_Z0', wave: 9, kills: 284 },
            { name: 'Ворон_Штурм', wave: 7, kills: 215 },
            { name: 'Титан_Порта', wave: 6, kills: 178 },
            { name: 'Тень_Моста', wave: 4, kills: 112 },
            { name: 'Рейнджер_07', wave: 3, kills: 74 }
          ]
        : [
            { name: 'Major_Viktor', wave: 18, kills: 640 },
            { name: 'Stalker_North', wave: 15, kills: 512 },
            { name: 'Doc_Victoria', wave: 13, kills: 430 },
            { name: 'Metro_Ghost', wave: 11, kills: 355 },
            { name: 'Hunter_Z0', wave: 9, kills: 284 },
            { name: 'Raven_Squad', wave: 7, kills: 215 },
            { name: 'Port_Titan', wave: 6, kills: 178 },
            { name: 'Bridge_Scout', wave: 4, kills: 112 },
            { name: 'Ranger_07', wave: 3, kills: 74 }
          ];

      const pool = rivals.map((r) => ({
        name: r.name,
        wave: r.wave,
        kills: r.kills,
        score: r.wave * 1000 + r.kills,
        isUser: false
      }));
      pool.push({
        name: lang === 'ru' ? 'Ты (Командир отряда)' : 'You (Squad Leader)',
        wave: myWave,
        kills: myKills,
        score: myScore,
        isUser: true
      });
      pool.sort((a, b) => b.score - a.score);
      const entries = pool.slice(0, 10).map((item, i) => Object.assign({}, item, { rank: i + 1 }));
      return { isLive: false, entries: entries, userWave: myWave, userKills: myKills };
    },

    async requestReviewIfEligible() {
      const st = (global.SaveManager && global.SaveManager.state) ? global.SaveManager.state : null;
      if (st && st.reviewRequested) return false;
      if (st) {
        st.reviewRequested = true;
        global.SaveManager.save();
      }
      if (!this.ysdk || !this.ysdk.feedback || typeof this.ysdk.feedback.canReview !== 'function') {
        return false;
      }
      try {
        const check = await this.ysdk.feedback.canReview();
        if (check && check.value) {
          await this.ysdk.feedback.requestReview();
          return true;
        }
      } catch (_) {}
      return false;
    },

    _refreshVkAds(force) {
      if (!this.isVkEnv || !this.vkBridge) return;
      const now = Date.now();
      if (!force && this._lastVkCheckAt && (now - this._lastVkCheckAt) < 6000) return;
      this._lastVkCheckAt = now;
      this._vkSendSafe('VKWebAppCheckNativeAds', { ad_format: 'reward' }, 2500).then((r) => {
        const ready = !!(r && r.result);
        if (this.vkRewardReady !== ready) {
          this.vkRewardReady = ready;
          if (global.GameUI && global.GameUI.syncAdButtons) {
            global.GameUI.syncAdButtons();
          }
        }
      });
      this._vkSendSafe('VKWebAppCheckNativeAds', { ad_format: 'interstitial' }, 2500).then((r) => {
        this.vkInterstitialReady = !!(r && r.result);
      });
    },

    refreshVkAds(force) {
      this._refreshVkAds(!!force);
    },

    hasRewardedAds() {
      if (this.isVkEnv) return !!this.vkRewardReady;
      if (this.isYandexEnv) return true;
      if (global.__STANDALONE_WEB__) return false;
      return IS_QA;
    },

    showFullscreenAd(onDone) {
      const done = typeof onDone === 'function' ? onDone : function () {};
      const now = Date.now();
      // Respect gentle client-side cooldown (65s) in addition to platform throttling
      if (now - this.lastFullscreenAt < 65000) {
        done(false);
        return;
      }

      if (this.isVkEnv && this.vkBridge) {
        if (!this.vkInterstitialReady) {
          this._refreshVkAds();
          done(false);
          return;
        }
        this.adActive = true;
        if (this.pauseCallback) this.pauseCallback('ad');
        this.vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
          .then((res) => {
            this.adActive = false;
            this.lastFullscreenAt = Date.now();
            if (this.resumeCallback) this.resumeCallback('ad');
            this._refreshVkAds(true);
            done(!!(res && res.result));
          })
          .catch(() => {
            this.adActive = false;
            this.lastFullscreenAt = Date.now();
            if (this.resumeCallback) this.resumeCallback('ad');
            this._refreshVkAds(true);
            done(false);
          });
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

      if (this.isVkEnv && this.vkBridge) {
        this.adActive = true;
        if (this.pauseCallback) this.pauseCallback('ad');
        this.vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
          .then((res) => {
            const rewarded = !!(res && res.result);
            this.adActive = false;
            this.lastFullscreenAt = Date.now();
            if (this.resumeCallback) this.resumeCallback('ad');
            if (rewarded) {
              rewardCb();
            } else if (global.GameUI && global.GameUI.showToast) {
              global.GameUI.showToast(global.I18n && global.I18n.getLang() === 'ru'
                ? 'Реклама сейчас недоступна — попробуй чуть позже'
                : 'Ad not available right now — try again shortly');
            }
            this._refreshVkAds(true);
            closeCb(rewarded);
          })
          .catch(() => {
            this.adActive = false;
            if (this.resumeCallback) this.resumeCallback('ad');
            if (global.GameUI && global.GameUI.showToast) {
              global.GameUI.showToast(global.I18n && global.I18n.getLang() === 'ru'
                ? 'Реклама ещё подгружается — попробуй через пару секунд'
                : 'Ad still loading — try again in a moment');
            }
            this._refreshVkAds(true);
            closeCb(false);
          });
        return;
      }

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
