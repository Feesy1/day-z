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
                if (this.resumeCallback) this.resumeCallback('vk_hide');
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
          // Keep the previous format readable. The two new banks are alternated so
          // an interrupted multi-part save never overwrites the active tail.
          const chunkKeys = [SAVE_KEY, SAVE_KEY + '_p2', SAVE_KEY + '_p3'];
          for (const bank of ['a','b']) {
            for (let i=1;i<=3;i++) chunkKeys.push(SAVE_KEY + '_' + bank + i);
          }
          const res = await this._vkSendSafe('VKWebAppStorageGet', { keys: chunkKeys }, 2000);
          if (res && Array.isArray(res.keys)) {
            const byKey = {};
            res.keys.forEach((item) => {
              if (item && item.key) byKey[item.key] = item.value || '';
            });
            let rawCloud = byKey[SAVE_KEY] || '';
            const header = /^__Z64([ab])([1-3])__:/.exec(rawCloud);
            if (header) {
              this._vkBank = header[1];
              rawCloud = rawCloud.slice(header[0].length);
              for (let i=1; i<=Number(header[2]); i++) {
                const part = byKey[SAVE_KEY + '_' + this._vkBank + i];
                if (!part) throw new Error('Missing save data');
                rawCloud += part;
              }
            } else if (rawCloud.indexOf('__CHUNKED__:') === 0) {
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
      // An explicit player reset supersedes all saves created before it.
      if ((localData.resetAt || 0) !== (cloudData.resetAt || 0)) {
        return (localData.resetAt || 0) > (cloudData.resetAt || 0) ? localData : cloudData;
      }
      const newer = (cloudData.updatedAt || 0) >= (localData.updatedAt || 0) ? cloudData : localData;
      const older = newer === cloudData ? localData : cloudData;
      const merged = Object.assign({}, older, newer);

      // Monotonic progression fields never roll backward due to clock skew
      merged.unlockedDay = Math.max(localData.unlockedDay || 1, cloudData.unlockedDay || 1);
      merged.bossKills = Math.max(localData.bossKills || 0, cloudData.bossKills || 0);
      merged.hasCyberDog = !!(localData.hasCyberDog || cloudData.hasCyberDog);
      merged.cyberDogLevel = Math.max(localData.cyberDogLevel || 1,cloudData.cyberDogLevel || 1);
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
      merged.signals = Math.max(localData.signals || 0,cloudData.signals || 0);
      merged.prologueDone = !!(localData.prologueDone || cloudData.prologueDone);
      merged.missionStars = mergeMaxMap(localData.missionStars,cloudData.missionStars);
      merged.fieldMarks = global.FieldLog?.merge(localData.fieldMarks,cloudData.fieldMarks) || newer.fieldMarks || {};
      merged.tutorialsDone = Object.assign({},older.tutorialsDone,newer.tutorialsDone);
      merged.seenComics = Object.assign({},older.seenComics,newer.seenComics);
      // Day 30 pins reset after the finale, so the latest replay state wins there.
      merged.clearedPins = Object.assign({}, newer.clearedPins);
      for (const id of Object.keys(older.clearedPins || {})) {
        if (!id.startsWith('d30_') && older.clearedPins[id]) merged.clearedPins[id] = true;
      }
      // A stale device can have a newer clock but an earlier checkpoint.
      // Keep the entire inventory from one post, never sum loot twice.
      if(global.Journey){
        merged.journey=global.Journey.further(newer.journey,older.journey);
        if(merged.journey?.id==='d30_m1'&&!merged.journey.patrol&&older.clearedPins?.d30_m0){
          merged.clearedPins.d30_m0=true;
          merged.brokenFeeds=Math.max(older.brokenFeeds||0,newer.brokenFeeds||0);
        }
      }
      const advanced=(older.heroLevel||1)>(newer.heroLevel||1) ||
        (older.heroLevel||1)===(newer.heroLevel||1) && (older.heroXp||0)>(newer.heroXp||0);
      if(advanced){
        merged.heroLevel=older.heroLevel||1;
        merged.heroXp=older.heroXp||0;
      }
      merged.dayStars = mergeMaxMap(localData.dayStars, cloudData.dayStars);
      merged.ownedWeapons = mergeMaxMap(localData.ownedWeapons, cloudData.ownedWeapons);
      merged.upgrades = mergeMaxMap(localData.upgrades, cloudData.upgrades);
      merged.claimedAchievements = Object.assign({}, localData.claimedAchievements || {}, cloudData.claimedAchievements || {});

      merged.ownedSurvivors = ['alex'];
      merged.selectedSurvivor = 'alex';
      merged.updatedAt = Math.max(localData.updatedAt || 0, cloudData.updatedAt || 0, Date.now());
      return merged;
    },

    async _saveVk(str) {
      this._vkPending = str;
      if (this._vkWriting) return;
      this._vkWriting = true;
      const write = async (key,value) => {
        const res = await this._vkSendSafe('VKWebAppStorageSet', {key,value}, 2500);
        return !!res && res.result !== false;
      };
      try {
        while (this._vkPending) {
          const raw = this._vkPending;
          this._vkPending = null;
          // Split by UTF-8 bytes without breaking a surrogate pair.
          const parts = [''];
          let bytes = 0;
          for (const ch of raw) {
            const n = ch.codePointAt(0);
            const size = n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
            if (bytes + size > 3600) { parts.push(''); bytes = 0; }
            parts[parts.length-1] += ch;
            bytes += size;
          }
          if (parts.length === 1) {
            await write(SAVE_KEY, raw);
            continue;
          }
          if (parts.length > 4) continue; // Local copy remains intact.
          const bank = this._vkBank === 'a' ? 'b' : 'a';
          let ok = true;
          for (let i=1; i<parts.length; i++) {
            ok = await write(SAVE_KEY + '_' + bank + i, parts[i]);
            if (!ok) break;
          }
          if (!ok || this._vkPending) continue;
          const header = '__Z64' + bank + (parts.length-1) + '__:';
          if (await write(SAVE_KEY, header + parts[0])) this._vkBank = bank;
        }
      } finally {
        this._vkWriting = false;
      }
    },

    saveCloudData(data) {
      const payload = Object.assign({}, data, { updatedAt: Date.now() });
      let str = '';
      try {
        str = JSON.stringify(payload);
        localStorage.setItem(SAVE_KEY, str);
      } catch (_) {}

      if (this.isVkEnv && this.vkBridge && str) {
        this._saveVk(str);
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
            { name: 'Северный_пирс', wave: 18, kills: 640 },
            { name: 'Сталкер_Север', wave: 15, kills: 512 },
            { name: 'Частота_94', wave: 13, kills: 430 },
            { name: 'Призрак_Метро', wave: 11, kills: 355 },
            { name: 'Охотник_Z0', wave: 9, kills: 284 },
            { name: 'Ворон_Штурм', wave: 7, kills: 215 },
            { name: 'Титан_Порта', wave: 6, kills: 178 },
            { name: 'Тень_Моста', wave: 4, kills: 112 },
            { name: 'Рейнджер_07', wave: 3, kills: 74 }
          ]
        : [
            { name: 'North_Pier', wave: 18, kills: 640 },
            { name: 'Stalker_North', wave: 15, kills: 512 },
            { name: 'Channel_94', wave: 13, kills: 430 },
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
        name: lang === 'ru' ? 'Ты (Алекс)' : 'You (Alex)',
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
      if (global.GameEngine?.dayConfig?.day === 1 ||
          global.SaveManager?.state.unlockedDay === 1 ||
          now - this.lastFullscreenAt < 65000) {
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
      if (this.adActive) return;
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
        let rewarded = false, closed = false;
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
              if (closed) return;
              closed = true;
              this.adActive = false;
              this.lastFullscreenAt = Date.now();
              if (this.resumeCallback) this.resumeCallback('ad');
              if (rewarded) rewardCb();
              closeCb(rewarded);
            },
            onError: () => {
              if (closed) return;
              closed = true;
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
