(function (global) {
  'use strict';

  const DAILY_TASKS = [
    { id: 'dt_100', target: 100, rewardCash: 1600, rewardGems: 1, title: { ru: 'УНИЧТОЖИТЬ 100 ЗОМБИ', en: 'KILL 100 ZOMBIES' } },
    { id: 'dt_250', target: 250, rewardCash: 3200, rewardGems: 2, title: { ru: 'УНИЧТОЖИТЬ 250 ЗОМБИ', en: 'KILL 250 ZOMBIES' } },
    { id: 'dt_500', target: 500, rewardCash: 6000, rewardGems: 4, title: { ru: 'УНИЧТОЖИТЬ 500 ЗОМБИ', en: 'KILL 500 ZOMBIES' } }
  ];

  const DAILY_REWARDS = [
    { day: 1, cash: 1000, gems: 1 },
    { day: 2, cash: 1800, gems: 1 },
    { day: 3, cash: 2600, gems: 2 },
    { day: 4, cash: 3600, gems: 3 },
    { day: 5, cash: 5000, gems: 5 }
  ];

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function createDefaultState() {
    return {
      coins: 600,
      gems: 2,
      heroLevel: 1,
      heroXp: 0,
      unlockedDay: 1,
      signals: 0,
      reducedEffects: true,
      resetAt: 0,
      seenRadarDay: 0,
      dayStars: {},
      missionStars: {},
      fieldMarks: {},
      clearedPins: {},
      journey: null,
      brokenFeeds: 0,
      totalKills: 0,
      bossKills: 0,
      bestEndlessWave: 0,
      bestEndlessKills: 0,
      ownedWeapons: { pistol: 1 },
      ammo: { pistol: 9999 },
      equipped: ['pistol'],
      lastWeaponId: 'pistol',
      upgrades: { hp: 0, speed: 0, crit: 0, reload: 0 },
      hasCyberDog: false,
      cyberDogLevel: 1,
      trainingEndTime: 0,
      trainingTier: 0,
      cratesOpened: 0,
      cratePity: 0,
      slotSpinsToday: 0,
      lastSlotDate: '',
      ownedSurvivors: ['alex'],
      selectedSurvivor: 'alex',
      claimedAchievements: {},
      lastDailyClaim: '',
      dailyStreak: 0,
      dailyTasksDate: todayStr(),
      dailyKillsToday: 0,
      claimedDailyTasks: {},
      prologueDone: false,
      reviewRequested: false,
      seenComics: {},
      tutorialsDone: {},
      consecutiveDefeats: 0,
      muted: false,
      musicOff: false,
      lang: null
    };
  }

  const SaveManager = {
    state: createDefaultState(),
    DAILY_TASKS: DAILY_TASKS,
    DAILY_REWARDS: DAILY_REWARDS,

    async init() {
      const loaded = await global.YandexSDK.loadCloudData();
      if (loaded && typeof loaded === 'object') {
        this._mergeLoaded(loaded);
      }
      this._ensureDailyTasksReset();
      return this.state;
    },

    _ensureDailyTasksReset() {
      const td = todayStr();
      if (this.state.dailyTasksDate !== td) {
        this.state.dailyTasksDate = td;
        this.state.dailyKillsToday = 0;
        this.state.claimedDailyTasks = {};
      }
    },

    _mergeLoaded(data) {
      const def = createDefaultState();
      this.state = Object.assign({}, def, data);
      // A returning player keeps the original effects until they change this option.
      if (typeof data.reducedEffects !== 'boolean') this.state.reducedEffects = false;
      this.state.ownedWeapons = Object.assign({}, def.ownedWeapons, data.ownedWeapons || {});
      this.state.ammo = Object.assign({}, def.ammo, data.ammo || {});
      // Migrate removed middle M870 'shotgun' cleanly to 'doublebarrel' so old saves never lose value!
      if (this.state.ownedWeapons.shotgun) {
        this.state.ownedWeapons.doublebarrel = Math.min(5, Math.max(1, this.state.ownedWeapons.doublebarrel || 0, this.state.ownedWeapons.shotgun || 0));
        this.state.ammo.doublebarrel = Math.max(this.state.ammo.doublebarrel || 0, (this.state.ammo.shotgun || 0) + 24);
        delete this.state.ownedWeapons.shotgun;
        delete this.state.ammo.shotgun;
      }
      this.state.upgrades = Object.assign({}, def.upgrades, data.upgrades || {});
      this.state.dayStars = Object.assign({}, data.dayStars || {});
      this.state.missionStars = Object.assign({}, data.missionStars || {});
      this.state.fieldMarks = global.FieldLog?.merge(data.fieldMarks) || {};
      this.state.clearedPins = Object.assign({}, data.clearedPins || {});
      this.state.journey = global.Journey?.memory(data.journey)||null;
      if(this.state.journey?.patrol && this.state.unlockedDay<30)this.state.journey=null;
      this.state.claimedAchievements = Object.assign({}, data.claimedAchievements || {});
      this.state.claimedDailyTasks = Object.assign({}, data.claimedDailyTasks || {});
      this.state.seenComics = Object.assign({}, data.seenComics || {});
      this.state.tutorialsDone = Object.assign({}, data.tutorialsDone || {});
      this.state.consecutiveDefeats = Math.max(0, Math.floor(Number(data.consecutiveDefeats) || 0));
      this.state.prologueDone = !!data.prologueDone;
      // Normalize old single-device and merged saves before any avatar or stats are read.
      this.state.ownedSurvivors = ['alex'];
      this.state.selectedSurvivor = 'alex';
      if (!Array.isArray(data.equipped) || !data.equipped.length) {
        this.state.equipped = ['pistol'];
      } else {
        const mappedEq = data.equipped.map((id) => (id === 'shotgun' ? 'doublebarrel' : id));
        const dedupEq = [];
        mappedEq.forEach((id) => {
          if (!!this.state.ownedWeapons[id] && !!global.GameData.WEAPON_MAP[id] && !dedupEq.includes(id)) dedupEq.push(id);
        });
        this.state.equipped = dedupEq.slice(0, 4);
        if (!this.state.equipped.length) this.state.equipped = ['pistol'];
      }
      this.state.cratesOpened = Math.max(0, Math.floor(Number(this.state.cratesOpened) || 0));
      this.state.cratePity = Math.max(0, Math.floor(Number(this.state.cratePity) || 0));
      if (!this.state.lastWeaponId || !this.state.equipped.includes(this.state.lastWeaponId)) {
        this.state.lastWeaponId = this.state.equipped[0] || 'pistol';
      }
      this.state.unlockedDay = Math.max(1, Math.min(global.GameData.DAYS.length, Math.floor(Number(this.state.unlockedDay)) || 1));
      // Two devices can clear different stages of the same day offline.
      while (this.state.unlockedDay < global.GameData.DAYS.length) {
        const missions = global.GameData.getDayMissions(this.state.unlockedDay);
        if (!missions.length || !missions.every(m => this.isPinCleared(m.missionId))) break;
        this.state.unlockedDay++;
      }
      this.state.signals = Math.min(9,Math.max(0,Math.floor(Number(this.state.signals) || 0)));
      this.state.seenRadarDay = Math.max(0, Math.floor(Number(this.state.seenRadarDay) || 0));
      this.state.coins = Math.max(0, Math.floor(Number(this.state.coins) || 0));
      this.state.gems = Math.max(0, Math.floor(Number(this.state.gems) || 0));
      this.state.totalKills = Math.max(0, Math.floor(Number(this.state.totalKills) || 0));
      this.state.bossKills = Math.max(0, Math.floor(Number(this.state.bossKills) || 0));
      this.state.dailyKillsToday = Math.max(0, Math.floor(Number(this.state.dailyKillsToday) || 0));
      this.state.dailyStreak = Math.max(0, Math.min(4, Math.floor(Number(this.state.dailyStreak) || 0)));
      this.state.reviewRequested = !!data.reviewRequested;
      this.state.hasCyberDog = !!this.state.hasCyberDog;
      this.state.cyberDogLevel = Math.max(1, Math.min(5, Math.floor(Number(this.state.cyberDogLevel) || 1)));
      this.state.trainingEndTime = Number(this.state.trainingEndTime) || 0;
      this.state.trainingTier = Number(this.state.trainingTier) || 0;
    },

    save() {
      if (global.WeaponTest?.active) return;
      global.YandexSDK.saveCloudData(this.state);
    },

    resetAll() {
      this.state = createDefaultState();
      this.state.resetAt = Date.now();
      this.save();
    },

    isPinCleared(missionId) {
      return !!(this.state.clearedPins && this.state.clearedPins[missionId]);
    },

    getRemainingDayMissions(dayNum) {
      const d = dayNum || this.state.unlockedDay || 1;
      const all = global.GameData.getDayMissions ? global.GameData.getDayMissions(d) : [];
      const rem = all.filter((m) => !this.isPinCleared(m.missionId));
      return rem;
    },

    getDayStageState(dayNum) {
      const d = dayNum || this.state.unlockedDay || 1;
      const all = global.GameData.getDayMissions ? global.GameData.getDayMissions(d) : [];
      let activeIdx = -1;
      let clearedCount = 0;
      for (let i = 0; i < all.length; i++) {
        if (this.isPinCleared(all[i].missionId)) {
          clearedCount++;
        } else if (activeIdx === -1) {
          activeIdx = i;
        }
      }
      return {
        day: d,
        all: all,
        total: all.length,
        clearedCount: clearedCount,
        activeIdx: activeIdx,
        activeMission: activeIdx >= 0 ? all[activeIdx] : null
      };
    },

    getSelectedSurvivor() {
      return global.GameData.SURVIVORS[0];
    },

    getXpForNextLevel(level) {
      return Math.round(160 * Math.pow(1.38, Math.max(0, (level || 1) - 1)));
    },

    addXp(amount) {
      this.state.heroXp = (this.state.heroXp || 0) + Math.max(0, Math.round(amount));
      let leveled = 0;
      while (this.state.heroXp >= this.getXpForNextLevel(this.state.heroLevel || 1)) {
        this.state.heroXp -= this.getXpForNextLevel(this.state.heroLevel || 1);
        this.state.heroLevel = (this.state.heroLevel || 1) + 1;
        this.state.coins += 600;
        leveled++;
      }
      return leveled;
    },

    getHeroStats() {
      const surv = this.getSelectedSurvivor();
      const upg = this.state.upgrades;
      const lv = Math.max(1, this.state.heroLevel || 1);
      return {
        heroLevel: lv,
        maxHp: 120 + surv.bonusHp + (upg.hp || 0) * 30 + (lv - 1) * 5,
        moveSpeed: 236 + (upg.speed || 0) * 20,
        dashCooldown: Math.max(1.8, 2.4 - (upg.speed || 0) * 0.10),
        critChance: 0.08 + (upg.crit || 0) * 0.05,
        critMult: 2.0,
        reloadMult: Math.max(0.5, 1 - (upg.reload || 0) * 0.08 - (surv.bonusReload || 0)),
        pickupRadius: 86 + (upg.reload || 0) * 18,
        damageMult: 1 + (surv.bonusDmg || 0) + (lv - 1) * 0.02,
        cashMult: 1 + (surv.bonusCash || 0),
        healMult: 1 + (surv.bonusHeal || 0)
      };
    },

    getUpgradePrice(statId) {
      const def = global.GameData.HERO_UPGRADES.find((u) => u.id === statId);
      if (!def) return 99999;
      const cur = this.state.upgrades[statId] || 0;
      if (cur >= def.maxLevel) return 0;
      return Math.round(def.basePrice * Math.pow(1.48, cur));
    },

    getCyberDogUpgradePrice() {
      const lv = this.state.cyberDogLevel || 1;
      if (lv >= 5) return 0;
      return Math.round(1200 * Math.pow(1.48, lv - 1));
    },

    addCoins(n) {
      this.state.coins = Math.max(0, this.state.coins + Math.round(n));
      this.save();
    },

    addGems(n) {
      this.state.gems = Math.max(0, this.state.gems + Math.round(n));
      this.save();
    },

    canAfford(price, currency) {
      return currency === 'gems' ? this.state.gems >= price : this.state.coins >= price;
    },

    spend(price, currency) {
      if (!this.canAfford(price, currency)) return false;
      if (currency === 'gems') this.state.gems -= price;
      else this.state.coins -= price;
      this.save();
      return true;
    },

    buyWeapon(id) {
      const w = global.GameData.WEAPON_MAP[id];
      if (!w || w.currency === 'crate' || this.state.ownedWeapons[id]) return false;
      if (!this.spend(w.price, w.currency || 'cash')) return false;
      this.state.ownedWeapons[id] = 1;
      if (!w.infiniteAmmo) {
        this.state.ammo[id] = Math.max(this.state.ammo[id] || 0, w.startAmmo || w.magSize * 4);
      }
      if (this.state.equipped.length < 4 && !this.state.equipped.includes(id)) {
        this.state.equipped.push(id);
      }
      if (this.state.equipped.includes(id)) {
        this.state.lastWeaponId = id;
      }
      this.save();
      return true;
    },

    upgradeWeapon(id) {
      const lv = this.state.ownedWeapons[id];
      if (!lv || lv >= 5) return false;
      const stats = global.GameData.getWeaponStats(id, lv);
      if (!this.spend(stats.upgradeCost, 'cash')) return false;
      this.state.ownedWeapons[id] = lv + 1;
      this.save();
      return true;
    },

    buyWeaponAmmo(id) {
      const w = global.GameData.WEAPON_MAP[id];
      if (!w || w.infiniteAmmo || !this.state.ownedWeapons[id]) return false;
      if (!this.spend(w.ammoPrice, 'cash')) return false;
      this.state.ammo[id] = (this.state.ammo[id] || 0) + w.ammoPackSize;
      this.save();
      return true;
    },

    toggleEquip(id) {
      if (!this.state.ownedWeapons[id]) return { ok: false, reason: 'not_owned' };
      const idx = this.state.equipped.indexOf(id);
      if (idx !== -1) {
        if (this.state.equipped.length <= 1) return { ok: false, reason: 'keep_one' };
        this.state.equipped.splice(idx, 1);
        if (this.state.lastWeaponId === id) this.state.lastWeaponId = this.state.equipped[0] || 'pistol';
        this.save();
        return { ok: true, equipped: false };
      }
      if (this.state.equipped.length >= 4) return { ok: false, reason: 'slots_full' };
      this.state.equipped.push(id);
      this.state.lastWeaponId = id;
      this.save();
      return { ok: true, equipped: true };
    },

    upgradeHero(statId) {
      const price = this.getUpgradePrice(statId);
      if (price <= 0 || !this.spend(price, 'cash')) return false;
      this.state.upgrades[statId] = (this.state.upgrades[statId] || 0) + 1;
      this.save();
      return true;
    },

    supplyPack() {
      const items = Object.keys(this.state.ownedWeapons)
        .map(id => global.GameData.WEAPON_MAP[id])
        .filter(w => w && !w.infiniteAmmo && w.ammoPackSize > 0);
      const separate = items.reduce((sum, w) => sum + w.ammoPrice, 0);
      return { items, separate, price: Math.min(global.GameData.SUPPLY_PRICES.ammoPack, separate) };
    },

    buySupply(type) {
      const p = global.GameData.SUPPLY_PRICES;
      if (type === 'cyberDog' && !this.state.hasCyberDog && this.spend(p.cyberDog, 'cash')) { this.state.hasCyberDog = true; this.state.cyberDogLevel = 1; this.save(); return true; }
      if (type === 'cyberDogUpgrade' && this.state.hasCyberDog) {
        const lv = this.state.cyberDogLevel || 1;
        if (lv >= 5) return false;
        const cost = this.getCyberDogUpgradePrice();
        if (this.spend(cost, 'cash')) { this.state.cyberDogLevel = lv + 1; this.save(); return true; }
      }
      if (type === 'ammoPack') {
        const { items, price } = this.supplyPack();
        if (!items.length || !(price > 0) || !this.canAfford(price,'cash')) return false;
        this.state.coins -= price;
        for (const w of items) this.state.ammo[w.id] = (this.state.ammo[w.id] || 0) + w.ammoPackSize;
        this.save();
        return true;
      }
      return false;
    },

    canClaimDaily() {
      return this.state.lastDailyClaim !== todayStr();
    },

    claimDaily() {
      if (!this.canClaimDaily()) return null;
      const idx = Math.max(0, Math.min(4, this.state.dailyStreak || 0));
      const rw = DAILY_REWARDS[idx];
      this.state.lastDailyClaim = todayStr();
      this.state.dailyStreak = (idx + 1) % 5;
      this.state.coins += rw.cash;
      this.state.gems += rw.gems;
      this.save();
      return rw;
    },

    claimDailyTask(taskId) {
      this._ensureDailyTasksReset();
      const t = DAILY_TASKS.find((x) => x.id === taskId);
      if (!t || this.state.claimedDailyTasks[taskId]) return false;
      if ((this.state.dailyKillsToday || 0) < t.target) return false;
      this.state.claimedDailyTasks[taskId] = true;
      this.state.coins += t.rewardCash;
      this.state.gems += (t.rewardGems || 0);
      this.save();
      return true;
    },

    hasUnclaimedDailyTask() {
      this._ensureDailyTasksReset();
      return DAILY_TASKS.some((t) => !this.state.claimedDailyTasks[t.id] && (this.state.dailyKillsToday || 0) >= t.target);
    },

    startTraining(durationSec, tier) {
      if (this.state.trainingEndTime > Date.now()) return false;
      this.state.trainingEndTime = Date.now() + (durationSec || 60) * 1000;
      this.state.trainingTier = tier || 1;
      this.save();
      return true;
    },

    claimTraining() {
      if (!this.state.trainingEndTime || Date.now() < this.state.trainingEndTime) return null;
      const tier = this.state.trainingTier || 1;
      const cash = tier === 2 ? 1200 : 500;
      const xp = tier === 2 ? 80 : 35;
      const gems = tier === 2 ? 1 : 0;
      this.state.trainingEndTime = 0;
      this.state.trainingTier = 0;
      this.state.coins += cash;
      this.state.gems += gems;
      const lvUp = this.addXp(xp);
      this.save();
      return { cash: cash, gems: gems, xp: xp, lvUp: lvUp };
    },

    claimAchievement(id) {
      const a = global.GameData.ACHIEVEMENTS.find((x) => x.id === id);
      if (!a || this.state.claimedAchievements[id] || !a.check(this.state)) return false;
      this.state.claimedAchievements[id] = true;
      this.state.coins += a.rewardCash;
      this.state.gems += (a.rewardGems || 0);
      this.save();
      return true;
    },

    hasUnclaimedAchievement() {
      return global.GameData.ACHIEVEMENTS.some((a) => !this.state.claimedAchievements[a.id] && a.check(this.state));
    },

    // Mandatory All-Pins-Per-Day Progression (1:1 Zombie Diary: Survival!):
    // Clearing 1 pin removes THAT pin from the map. Clearing ALL pins of Day N advances unlockedDay -> N+1!
    completeDay(dayNum, stars, kills, earnedCoins, earnedGems, missionId, wasBoss) {
      this._ensureDailyTasksReset();
      this.state.coins += Math.round(earnedCoins);
      this.state.gems += Math.round(earnedGems || 0);
      this.state.totalKills += kills;
      this.state.dailyKillsToday = (this.state.dailyKillsToday || 0) + kills;
      this.state.consecutiveDefeats = 0;
      if (wasBoss) this.state.bossKills = (this.state.bossKills || 0) + 1;

      if (!this.state.clearedPins) this.state.clearedPins = {};
      if (!this.state.missionStars) this.state.missionStars = {};
      if (missionId) {
        this.state.clearedPins[missionId] = true;
        const prevM = this.state.missionStars[missionId] || 0;
        if (stars > prevM) this.state.missionStars[missionId] = stars;
      }

      const dayMissions = global.GameData.getDayMissions ? global.GameData.getDayMissions(dayNum) : [];
      const allCleared = dayMissions.length > 0
        ? dayMissions.every((m) => !!this.state.clearedPins[m.missionId])
        : true;

      let dayAdvanced = false;
      if (allCleared) {
        const prevStars = this.state.dayStars[dayNum] || 0;
        if (stars > prevStars) this.state.dayStars[dayNum] = stars;
        if (dayNum >= this.state.unlockedDay && dayNum < global.GameData.DAYS.length) {
          this.state.unlockedDay = dayNum + 1;
          dayAdvanced = true;
        } else if (dayNum >= global.GameData.DAYS.length) {
          // On final Day 30, reset Day 30 pins after clearing all so player can keep replaying Day 30!
          dayMissions.forEach((m) => { delete this.state.clearedPins[m.missionId]; });
          this.state.brokenFeeds = 0;
        }
      }
      this.save();
      return { allCleared: allCleared, dayAdvanced: dayAdvanced, unlockedDay: this.state.unlockedDay };
    },

    // Historical runs keep field loot and improve the mission record only.
    // In particular they never clear today's pins or weaken the story boss.
    completeReplay(missionId, stars, kills, loot) {
      this._ensureDailyTasksReset();
      const state = this.state;
      state.coins += Math.round(loot || 0);
      state.totalKills += kills;
      state.dailyKillsToday = (state.dailyKillsToday || 0) + kills;
      state.missionStars[missionId] = Math.max(state.missionStars[missionId] || 0, stars);
      this.save();
      return { unlockedDay: state.unlockedDay };
    },

    recordDefeat(kills, salvagedCoins, endlessWave, replay = false) {
      this._ensureDailyTasksReset();
      this.state.coins += Math.round(salvagedCoins || 0);
      this.state.totalKills += kills;
      this.state.dailyKillsToday = (this.state.dailyKillsToday || 0) + kills;
      if (!endlessWave && !replay) {
        this.state.consecutiveDefeats = (this.state.consecutiveDefeats || 0) + 1;
      }
      if (endlessWave && endlessWave > (this.state.bestEndlessWave || 0)) {
        this.state.bestEndlessWave = endlessWave;
      }
      if (endlessWave && kills > (this.state.bestEndlessKills || 0)) {
        this.state.bestEndlessKills = kills;
      }
      if (endlessWave && !global.WeaponTest?.active) {
        global.YandexSDK.submitLeaderboardScore('endless_survival', endlessWave * 1000 + kills);
      }
      this.save();
    }
  };

  global.SaveManager = SaveManager;
})(window);
