(function (global) {
  'use strict';

  // UI Module 2/5: In-Combat HUD, Weapon Slots, Boss Bar, Banners & Tactical Radio Queue
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    showRadio(sender, text, portrait) {
      const box = document.getElementById('hud-radio');
      if (!box) return;
      const now = performance.now();
      if (this._bannerVisibleUntil && now < this._bannerVisibleUntil) {
        clearTimeout(this._radioQueueTimeout);
        const waitMs = Math.max(120, Math.ceil(this._bannerVisibleUntil - now) + 180);
        this._radioQueueTimeout = setTimeout(() => {
          if (global.GameEngine && global.GameEngine.active && !global.GameEngine.ended) {
            this.showRadio(sender, text, portrait);
          }
        }, waitMs);
        return;
      }
      const pEl = document.getElementById('hud-radio-port');
      const sEl = document.getElementById('hud-radio-sender');
      const tEl = document.getElementById('hud-radio-text');
      if (pEl && portrait) pEl.src = portrait;
      if (sEl) sEl.textContent = sender || (global.I18n.getLang() === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ');
      if (tEl) tEl.textContent = text || '';
      box.classList.remove('hidden');
      clearTimeout(this._radioTimeout);
      this._radioTimeout = setTimeout(() => box.classList.add('hidden'), 4400);
    },

    showBanner(text) {
      const el = document.getElementById('hud-banner');
      if (!el) return;
      const radioBox = document.getElementById('hud-radio');
      if (radioBox && !radioBox.classList.contains('hidden')) {
        radioBox.classList.add('hidden');
      }
      el.textContent = text;
      el.classList.remove('hidden');
      this._bannerVisibleUntil = performance.now() + 2000;
      clearTimeout(this._bannerTimeout);
      this._bannerTimeout = setTimeout(() => {
        el.classList.add('hidden');
        this._bannerVisibleUntil = 0;
      }, 2000);
    },

    _hudEl(id) {
      if (!this._hudEls) this._hudEls = {};
      if (!this._hudEls[id]) {
        this._hudEls[id] = id.charAt(0) === '.' ? document.querySelector(id) : document.getElementById(id);
      }
      return this._hudEls[id];
    },

    _setHudTxt(id, val) {
      if (!this._hudCache) this._hudCache = {};
      if (this._hudCache['t_' + id] === val) return;
      this._hudCache['t_' + id] = val;
      const el = this._hudEl(id);
      if (el) el.textContent = val;
    },

    _setHudWidth(id, val) {
      if (!this._hudCache) this._hudCache = {};
      if (this._hudCache['w_' + id] === val) return;
      this._hudCache['w_' + id] = val;
      const el = this._hudEl(id);
      if (el) el.style.width = val;
    },

    _setHudHidden(id, hide) {
      if (!this._hudCache) this._hudCache = {};
      const b = !!hide;
      if (this._hudCache['h_' + id] === b) return;
      this._hudCache['h_' + id] = b;
      const el = this._hudEl(id);
      if (el) el.classList.toggle('hidden', b);
    },

    closeAmmoOffer() {
      clearTimeout(this._offerTimeout);
      this._offerWeapon = null;
      this._hudEl('phone-ammo').classList.add('hidden');
    },

    toggleAmmoOffer(wid) {
      if (this._offerWeapon === wid) return this.closeAmmoOffer();
      const offer = this._hudEl('phone-ammo');
      const weapon = global.GameData.WEAPON_MAP[wid];
      this.closeAmmoOffer();
      this._offerWeapon = wid;
      offer.textContent = global.I18n.t('phoneAmmo', {qty:weapon.ammoPackSize}) + '$' + weapon.ammoPrice;
      offer.classList.remove('hidden');
      this._offerTimeout = setTimeout(() => this.closeAmmoOffer(), 4000);
    },

    // The active-reload window may be shorter than a throttled HUD tick.
    updateTouchMeters(eng, p) {
      const cache = this._hudCache;
      const hud = this._hudEl('hud');
      const brake = eng.dayConfig?.type === 'subway_train' &&
        (eng.trainBrakeState === 'warn' || eng.trainBrakeState === 'brake') ? eng.trainBrakeState : '';
      if (cache.brake !== brake) {
        hud.dataset.brake = brake;
        this._setHudTxt('phone-brake-text', brake ? global.I18n.t(brake === 'warn' ? 'phoneBrakeWarn' : 'phoneBrakeNow') : '');
        cache.brake = brake;
      }
      if (brake === 'warn') {
        this._setHudWidth('brake-progress', Math.round(100 * Math.max(0, Math.min(1, eng.trainBrakeTimer / 1.45))) + '%');
      }
      if (cache.heading !== p.facing) {
        hud.dataset.heading = p.facing < 0 ? 'left' : 'right';
        cache.heading = p.facing;
      }
      const dash = Math.round(100 * Math.max(0, 1 - p.dashCdTimer / (p.dashCooldown || 2.4)));
      if (cache.dash !== dash) {
        this._hudEl('dash-dial').style.setProperty('--ready', dash + '%');
        cache.dash = dash;
      }
      const fraction = p.reloading ? 1 - p.reloadTimer / Math.max(.01, p.reloadTotal) : 0;
      const rewarded = p.reloadReward?.wid === p.activeWeaponId && p.reloadReward.until > eng.time;
      const phase = !p.reloading ? (rewarded ? 'success' : 'idle') : p._activeReloadTried ? 'spent' :
        global.WeaponSystem.inReloadWindow(p) ? 'perfect' : 'loading';
      if (cache.phase !== phase) {
        this._hudEl('btn-use-reload').dataset.phase = phase;
        cache.phase = phase;
      }
      const dial = Math.round(100 * fraction);
      if (cache.dial !== dial) {
        this._hudEl('reload-dial').style.setProperty('--ready', dial + '%');
        cache.dial = dial;
      }
    },

    updateHud(forceRebuild) {
      const eng = global.GameEngine;
      const p = eng.player;
      if (!p) return;

      this._hudTick++;
      if (forceRebuild || !this._hudCache) this._hudCache = {};
      if (this.touchVisible) this.updateTouchMeters(eng, p);
      const hudStride = global.__IS_MOBILE_DEVICE__ ? 4 : 3;
      if (!forceRebuild && this._hudTick % hudStride !== 0 && document.body.dataset.lesson === (eng.shore?.phase || '')) return;
      if (forceRebuild) {
        this.closeAmmoOffer();
        document.body.classList.toggle('day-one', eng.dayConfig?.day === 1);
        document.body.classList.toggle('one-slot', p.equipped.length === 1);
        const soloGun = global.GameData.WEAPON_MAP[p.equipped[0]];
        document.body.classList.toggle('solo-ammo', !!soloGun && !soloGun.infiniteAmmo && !p.trialWeapon && eng.mode !== 'prologue');
        if (this.touchVisible) {
          const controls = { 'touch-left-btn':'phoneMoveLeft', 'touch-right-btn':'phoneMoveRight',
            'touch-fire-btn':'phoneFire', 'touch-switch-btn':'phoneSwap', 'btn-use-reload':'phoneRefill',
            'btn-use-dash':'phoneDash', 'btn-hud-pause':'pauseTitle', 'btn-hud-sound':'phoneSound' };
          for (const [id,label] of Object.entries(controls)) this._hudEl(id).setAttribute('aria-label',global.I18n.t(label));
        }
      }
      const phase = eng.shore?.phase || '';
      if (document.body.dataset.lesson !== phase) document.body.dataset.lesson = phase;

      if (forceRebuild || !this._avatarSet) {
        this._avatarSet = true;
        const av = this._hudEl('hud-avatar');
        const surv = global.SaveManager.getSelectedSurvivor();
        if (av && surv) av.src = surv.portraitPath || surv.imgPath;
      }

      const hpPct = Math.round(Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)));
      this._setHudWidth('hud-hp-fill', hpPct + '%');
      if (this.touchVisible) {
        this._setHudWidth('hp-echo', hpPct + '%');
        this._hudEl('hud').classList.toggle('critical-health', hpPct <= 25);
      }
      this._setHudTxt('hud-hp-text', Math.ceil(p.hp) + '/' + p.maxHp);

      const curTotalCoins = global.SaveManager.state.coins + eng.lootCash;
      const curTotalGems = global.SaveManager.state.gems + eng.lootGems;
      if (this._lastCoinsVal !== curTotalCoins || forceRebuild) {
        this._lastCoinsVal = curTotalCoins;
        this._setHudTxt('hud-cash', curTotalCoins.toLocaleString('en-US'));
      }
      this._setHudTxt('hud-gems', String(curTotalGems));

      const comboWrap = this._hudEl('hud-combo-wrap');
      if (eng.combo >= 2 && !eng.firstRun) {
        this._setHudHidden('hud-combo-wrap', false);
        this._setHudTxt('hud-combo', String(eng.combo));
        if (this.touchVisible) this._setHudWidth('chain-progress', Math.min(100, Math.ceil(eng.comboTimer * 25)) + '%');
        if (eng.combo !== this._lastComboShown) {
          this._lastComboShown = eng.combo;
          if (!global.__IS_MOBILE_DEVICE__ && comboWrap) {
            comboWrap.classList.remove('combo-pop');
            void comboWrap.offsetWidth;
            comboWrap.classList.add('combo-pop');
          }
        }
      } else {
        this._lastComboShown = 0;
        this._setHudHidden('hud-combo-wrap', true);
      }

      if (global.PropsSystem) {
        if (global.PropsSystem.dmgBoostTimer > 0) {
          this._setHudHidden('hud-boost-wrap', false);
          this._setHudTxt('hud-boost', global.I18n.t('hudPowerTimer', { s: Math.ceil(global.PropsSystem.dmgBoostTimer) }));
        } else {
          this._setHudHidden('hud-boost-wrap', true);
        }
      }

      const lang = global.I18n.getLang();
      let dTxt = '';
      let oTxt = '';
      let pPct = 0;

      if (eng.mode === 'prologue') {
        dTxt = lang === 'ru' ? 'ЧАС Z • ПРОЛОГ' : 'HOUR Z • PROLOGUE';
        const left = Math.max(0, Math.ceil(33.5 - eng.elapsed));
        oTxt = (lang === 'ru' ? 'Рубеж: ' : 'Hold: ') + left + (lang === 'ru' ? ' сек' : 's');
        pPct = Math.min(100, Math.round((eng.elapsed / 33.5) * 100));
      } else if (eng.mode === 'training') {
        dTxt = lang === 'ru' ? 'ПОЛИГОН ($)' : 'TRAINING ($)';
        oTxt = (lang === 'ru' ? 'Убито: ' : 'Kills: ') + eng.kills + ' (+$' + eng.lootCash + ')';
        pPct = 100;
      } else if (eng.mode === 'endless') {
        dTxt = global.I18n.t('endlessTitle');
        oTxt = global.I18n.t('hudEndless', { w: eng.endlessWave, k: eng.kills });
        pPct = Math.min(100, Math.round((eng.endlessWaveKills / eng.endlessWaveGoal) * 100));
      } else if (eng.dayConfig) {
        const cfg = eng.dayConfig;
        const artBid = global.ArtTestLocation && global.ArtTestLocation._biomeId;
        const artTag = artBid === 'street_night'
          ? 'ART TEST • УЛИЦА'
          : (artBid === 'factory_furnace' ? 'ART TEST • ЗАВОД' : 'ART TEST • A-3');
        dTxt = eng.shore ? (lang === 'ru' ? 'ПРИСТАНЬ' : 'PIER') : eng.biomeKey === 'art_test' ? artTag : (global.I18n.t('dayPrefix') + ' ' + cfg.day);
        if (cfg.type === 'kills' || cfg.type === 'blitz') {
          oTxt = eng.shore && eng.shore.phase !== 'fight' ? (lang === 'ru' ? 'К сигналу' : 'Reach flare') : eng.kills + ' / ' + cfg.target;
          pPct = Math.min(100, Math.round((eng.kills / cfg.target) * 100));
        } else if (cfg.type === 'survive' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          const mm = String(Math.floor(left / 60)).padStart(2, '0');
          const ss = String(left % 60).padStart(2, '0');
          const pfx = cfg.type === 'blackout_hold' ? '🔦 ' : (cfg.type === 'subway_train' ? '🚆 ' : '');
          oTxt = pfx + mm + ' : ' + ss;
          pPct = Math.min(100, Math.round((eng.elapsed / cfg.target) * 100));
        } else if (cfg.type === 'bio_retrieval') {
          const totalC = Math.max(1, cfg.target || 3);
          const gotC = (global.PropsSystem && global.PropsSystem.bioCasesCollected) || 0;
          const carrying = !!(global.PropsSystem && global.PropsSystem.carryingBioCase);
          if (carrying) {
            const dz = (global.PropsSystem && global.PropsSystem.bioDropZoneX) || 300;
            const remM = Math.max(0, Math.ceil(Math.max(0, p.x - dz) / 72));
            oTxt = (lang === 'ru' ? '◀ Сдай кейс: ' : '◀ Deliver: ') + remM + (lang === 'ru' ? ' м' : 'm');
            pPct = Math.min(96, Math.round(((gotC + 0.6) / totalC) * 100));
          } else {
            const next = global.PropsSystem.bioCases?.[gotC];
            const arrow = next && next.x < p.x ? '◀ ' : '▶ ';
            oTxt = arrow + (lang === 'ru' ? 'Кейс ' : 'Case ') + Math.min(totalC, gotC + 1) + ' / ' + totalC;
            pPct = Math.min(95, Math.round((gotC / totalC) * 100));
          }
        } else if (cfg.type === 'convoy') {
          const van = global.PropsSystem && global.PropsSystem.convoyVan;
          const startX = 340;
          const goalX = (van && Number.isFinite(van.targetX)) ? van.targetX : eng.evacX;
          const totalDist = Math.max(1, goalX - startX);
          const frac = van ? Math.max(0, Math.min(1, (van.x - startX) / totalDist)) : 0;
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 45)));
          const vPct = van ? Math.max(0, Math.ceil((van.hp / van.maxHp) * 100)) : 100;
          if (this.touchVisible && van && !van.delivered) {
            if (van.needsEscort) {
              const label = lang === 'ru' ? 'К фургону' : 'To the van';
              dTxt = van.x > p.x ? label + ' →' : '← ' + label;
            } else if (van.blocked) {
              dTxt = lang === 'ru' ? 'Расчисти путь' : 'Clear the road';
            }
          }
          oTxt = (lang === 'ru' ? 'Конвой: ' : 'Convoy: ') + remMeters + (lang === 'ru' ? 'м • ' : 'm • ') + vPct + '%';
          pPct = Math.round(frac * 100);
        } else if (cfg.type === 'defend') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          const g = global.PropsSystem && global.PropsSystem.generator;
          if (this.touchVisible && g && (g.x < eng.cameraX || g.x > eng.cameraX + eng.viewWidth)) {
            const label = lang === 'ru' ? 'К генератору' : 'To generator';
            dTxt = g.x > p.x ? label + ' →' : '← ' + label;
          }
          const pct = g ? Math.ceil((g.hp / g.maxHp) * 100) : 100;
          oTxt = global.I18n.t('hudDefend', { sec: left, hp: pct });
          pPct = Math.min(100, Math.round((eng.elapsed / cfg.target) * 100));
        } else if (cfg.type === 'reach') {
          const totalDist = Math.max(1, eng.evacX - 315);
          const frac = Math.max(0, Math.min(1, (p.x - 280) / totalDist));
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 20)));
          oTxt = remMeters + (lang === 'ru' ? ' м' : 'm');
          pPct = Math.round(frac * 100);
        } else if (cfg.type === 'purge_nests') {
          const totalNests = Math.max(1, cfg.target || 3);
          const nests = (global.PropsSystem && global.PropsSystem.nests) ? global.PropsSystem.nests : [];
          let destroyed = 0;
          for (let ni = 0; ni < nests.length; ni++) if (nests[ni].destroyed) destroyed++;
          oTxt = (lang === 'ru' ? 'Коконы: ' : 'Cocoons: ') + destroyed + ' / ' + totalNests;
          pPct = Math.min(100, Math.round((destroyed / totalNests) * 100));
        } else if (cfg.type === 'hunt_elites') {
          const totalElites = Math.max(1, cfg.target || 2);
          const doneElites = eng.elitesKilled || 0;
          oTxt = (lang === 'ru' ? 'Элита: ' : 'Elites: ') + doneElites + ' / ' + totalElites;
          pPct = Math.min(100, Math.round((doneElites / totalElites) * 100));
          } else {
          const bQuota = Math.max(1, cfg.killQuota || 45);
          const kDone = Math.min(bQuota, eng.kills || 0);
          const boss = eng.getActiveBoss();
          const bossDead = eng.bossSpawned && !boss;
          const bossWord = lang === 'ru' ? 'БОСС' : 'BOSS';
          oTxt = (lang === 'ru' ? 'Зомби: ' : 'Zombies: ') + kDone + '/' + bQuota + (bossDead ? (' • ✓ ' + bossWord) : (' • ' + bossWord));
          const kFrac = kDone / bQuota;
          const bFrac = bossDead ? 1 : (boss ? Math.max(0, 1 - boss.hp / boss.maxHp) : 0);
          pPct = Math.min(100, Math.round((kFrac * 0.6 + bFrac * 0.4) * 100));
        }
      }
      this._setHudHidden('hud-day-label', !!eng.runLoot);
      this._setHudHidden('hud-run-loot', !eng.runLoot);
      if (eng.runLoot) {
        this._setHudTxt('run-cash', eng.lootCash);
        this._setHudTxt('run-kits', eng.runLoot.medkits);
        this._setHudTxt('run-crates', eng.runLoot.crates);
        this._setHudTxt('run-boosts', eng.runLoot.boosts);
      }
      this._setHudTxt('hud-day-label', dTxt);
      this._setHudTxt('hud-objective-text', oTxt);
      this._setHudWidth('hud-progress-fill', pPct + '%');
      if (this.touchVisible) this._setHudWidth('objective-progress', pPct + '%');

      const boss = eng.getActiveBoss();
      if (boss) {
        this._setHudHidden('hud-boss-bar', false);
        this._setHudTxt('hud-boss-name', global.I18n.t(boss.nameKey));
        this._setHudWidth('hud-boss-fill', Math.max(0, Math.round((boss.hp / boss.maxHp) * 100)) + '%');
      } else {
        this._setHudHidden('hud-boss-bar', true);
      }

      const save = global.SaveManager.state;
      const getWeaponPool = (wid, wObj) => {
        if (wObj.infiniteAmmo) return '∞';
        return (p.trialAmmo && p.trialAmmo[wid] !== undefined) ? p.trialAmmo[wid] : (save.ammo[wid] || 0);
      };
      const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
      if (this._hudCache.activeGear !== p.activeWeaponId) {
        this._hudCache.activeGear = p.activeWeaponId;
        this._hudCache.capacity = global.GameData.getWeaponStats(p.activeWeaponId).magSize;
        document.body.classList.toggle('no-reload', !!activeW.noReload || eng.mode === 'prologue');
      }
      const mag = p.mags[p.activeWeaponId] || 0;
      const actPool = getWeaponPool(p.activeWeaponId, activeW);
      const resv = activeW.infiniteAmmo ? '∞' : String(Math.max(0, actPool - mag));
      const showReload = this.touchVisible && p.reloading;
      const ammoText = showReload ? (global.WeaponSystem.inReloadWindow(p)
        ? global.I18n.t('phoneReload') : Math.max(0,p.reloadTimer).toFixed(1)) : (p.reloading ? '...' : mag + '/' + resv);
      const saved = this.touchVisible && this._hudCache.phase === 'success' && p.reloadReward.rounds;
      this._setHudTxt('hud-ammo-badge', activeW.noReload ? '∞' : saved ? '+' + saved : ammoText);
      if (this.touchVisible) {
        this._hudEl('btn-use-reload').classList.toggle('low-mag', !p.reloading && mag <= this._hudCache.capacity * .25);
        this._hudEl('hud').classList.toggle('gear-locked', !!p.inMech || p.overdriveTimer > 0);
      }
      this._setHudHidden('touch-switch-btn', !this.touchVisible || p.equipped.length <= 1);

      const dashBtn = this._hudEl('btn-use-dash');
      const dashCd = Math.max(0, p.dashCdTimer || 0);
      const dashAct = (p.dashTimer || 0) > 0;
      if (dashBtn) {
        const cooling = dashCd > 0 && !dashAct;
        if (this._lastDashCool !== cooling) {
          this._lastDashCool = cooling;
          dashBtn.classList.toggle('dash-cooling', cooling);
        }
        if (this._lastDashAct !== dashAct) {
          this._lastDashAct = dashAct;
          dashBtn.classList.toggle('pressed', dashAct);
        }
      }
      const dashTxt = dashAct
        ? (this.touchVisible ? global.I18n.t('phoneDash') : '⚡⚡')
        : (dashCd > 0 ? (dashCd.toFixed(1) + (lang === 'ru' ? 'с' : 's')) : (this.touchVisible ? global.I18n.t('hudDashReady') : 'SHIFT'));
      this._setHudTxt('hud-dash-badge', dashTxt);

      const wrap = this._hudEl('hud-weapons');
      if (wrap && this._lastManyWeap !== (p.equipped.length >= 3)) {
        this._lastManyWeap = (p.equipped.length >= 3);
        wrap.classList.toggle('many-weapons', this._lastManyWeap);
      }
      if (forceRebuild || wrap.children.length !== p.equipped.length) {
        wrap.innerHTML = '';
        this._slotAmmoRefs = [];
        p.equipped.forEach((wid, idx) => {
          const wObj = global.GameData.WEAPON_MAP[wid];
          const btn = document.createElement('button');
          btn.className = 'zd-wslot' + (idx === p.slotIndex ? ' active' : '');
          const isTrial = (p.trialWeapon === wid);
          const canBuyAmmo = !!(eng.mode !== 'prologue' && wObj && !wObj.infiniteAmmo && !isTrial && save.ownedWeapons[wid]);
          const trialPill = isTrial ? ('<span class="zd-trial-slot-tag">' + (lang === 'ru' ? 'ТЕСТ' : 'TRIAL') + '</span>') : '';
          const priceTag = canBuyAmmo ? ('<em class="wslot-ammo-cost">+$' + wObj.ammoPrice + '</em>') : '';
          btn.title = canBuyAmmo
            ? ((wObj.name[lang] || wObj.name.ru) + (lang === 'ru' ? (' — клик докупает +' + wObj.ammoPackSize + ' патр. ($' + wObj.ammoPrice + ')') : (' — click to buy +' + wObj.ammoPackSize + ' ammo ($' + wObj.ammoPrice + ')')))
            : (wObj ? (wObj.name[lang] || wObj.name.ru) : wid);
          btn.innerHTML =
            '<span class="zd-wslot-key">' + (idx + 1) + '</span>' +
            trialPill +
            '<div class="zd-wslot-art">' + this._weaponArt(wid) + '</div>' +
            '<div class="zd-wslot-ammo' + (canBuyAmmo ? ' buyable-strip' : '') + '">' +
              this._icons.bullets + ' <span class="slot-wammo"></span>' + priceTag +
            '</div>';
          const ammoStrip = btn.querySelector('.zd-wslot-ammo');
          if (this.touchVisible) {
            btn.title = wObj.name[lang] || wObj.name.ru;
            if (canBuyAmmo) btn.title += ' · ' + global.I18n.t('phoneAmmoHint');
            btn.setAttribute('aria-label',btn.title);
            btn.setAttribute('aria-pressed',String(idx === p.slotIndex));
          }
          const ammoSpan = btn.querySelector('.slot-wammo');
          this._slotAmmoRefs.push({ btn: btn, span: ammoSpan, lastTxt: '', lastAct: idx === p.slotIndex });
          if (canBuyAmmo && ammoStrip && !this.touchVisible) {
            this._fastTap(ammoStrip, () => {
              if (p.slotIndex !== idx) global.GameEngine.selectWeaponSlot(idx);
              this.quickBuyAmmo(wid);
            }, null);
          }
          this._fastTap(btn, () => {
            if (!eng.active || eng.paused || eng.ended || p.inMech || p.overdriveTimer > 0) return;
            if (p.slotIndex === idx && canBuyAmmo) {
              if (this.touchVisible) this.toggleAmmoOffer(wid);
              else this.quickBuyAmmo(wid);
            } else {
              this._playUi('tap');
              global.GameEngine.selectWeaponSlot(idx);
            }
          }, null);
          wrap.appendChild(btn);
        });
      }

      if (this._slotAmmoRefs) {
        for (let i = 0; i < p.equipped.length; i++) {
          const ref = this._slotAmmoRefs[i];
          if (!ref) continue;
          const wid = p.equipped[i];
          const w = global.GameData.WEAPON_MAP[wid];
          const isAct = i === p.slotIndex;
          if (ref.lastAct !== isAct) {
            ref.lastAct = isAct;
            ref.btn.classList.toggle('active', isAct);
            ref.btn.setAttribute('aria-pressed', String(isAct));
          }
          const m = p.mags[wid] || 0;
          const pool = getWeaponPool(wid, w);
          const r = w.infiniteAmmo ? '∞' : Math.max(0, pool - m);
          const nextTxt = eng.mode === 'prologue' ? '∞' : (i === p.slotIndex && p.reloading) ? '...' : (w.infiniteAmmo ? '∞' : String(m + r));
          if (ref.span && ref.lastTxt !== nextTxt) {
            ref.lastTxt = nextTxt;
            ref.span.textContent = nextTxt;
            ref.btn.classList.toggle('empty-slot', nextTxt === '0');
          }
        }
      }

      const lb = document.getElementById('touch-left-btn');
      const rb = document.getElementById('touch-right-btn');
      const fb = document.getElementById('touch-fire-btn');
      if (lb) lb.classList.toggle('pressed', !!(eng.keys['KeyA'] || eng.keys['ArrowLeft'] || eng.touchState.left));
      if (rb) rb.classList.toggle('pressed', !!(eng.keys['KeyD'] || eng.keys['ArrowRight'] || eng.touchState.right));
      if (fb) fb.classList.toggle('pressed', !!(eng.pointerShooting || eng.keys['Space'] || eng.keys['KeyJ'] || eng.touchState.fire));

      // Interactive Combat Onboarding Bar (teaches Move/Shoot -> Shift Dash -> Bio-Case Relay clearly!)
      const obEl = this._hudEl('hud-onboard-bar');
      const dashBtnEl = this._hudEl('btn-use-dash');
      if (obEl) {
        const st = global.SaveManager && global.SaveManager.state;
        const tut = st ? (st.tutorialsDone || (st.tutorialsDone = {})) : {};
        const isMob = !!(this.touchVisible || global.__IS_MOBILE_DEVICE__);
        let msg = '';
        let pulseDash = false;
        if (eng.mode === 'campaign' && eng.dayConfig && !eng.ended && !eng.paused) {
          const d = eng.dayConfig.day || 1;
          if (eng.relay && this._hudEl('hud-banner').classList.contains('hidden') &&
              this._hudEl('hud-radio').classList.contains('hidden')) {
            msg = global.Transmissions.hint(eng);
          }
          if (eng.shore) {
            msg = global.Shore.hint(eng, isMob, lang === 'ru');
          } else if (d === 1 && eng.dayConfig.type === 'reach') {
            if (eng.player.x < 530) {
              msg = lang === 'ru' ? 'Доберись до рации  →' : 'Reach the radio  →';
            } else if (eng.evacX - eng.player.x < 520) {
              msg = lang === 'ru' ? 'Зайди в круг у рации  →' : 'Reach the circle by the radio  →';
            } else if (!tut.dashDone) {
              pulseDash = true;
              msg = isMob
                ? (lang === 'ru' ? 'Нажми молнию и проскочи сквозь толпу' : 'Tap the bolt to dash through the crowd')
                : (lang === 'ru' ? 'Shift — рывок сквозь толпу' : 'Shift — dash through the crowd');
            } else if (!eng.kills && eng.player.x > 1180 && eng.player.x < 2350) {
              msg = isMob
                ? (lang === 'ru' ? 'Беги вправо и удерживай прицел' : 'Move right and hold the crosshair')
                : (lang === 'ru' ? 'Беги вправо и удерживай пробел' : 'Move right and hold Space');
            }
          } else if (eng.dayConfig.type === 'bio_retrieval' && d === 2 && !global.PropsSystem.bioCasesDelivered) {
            if (!tut.dashDone && !global.PropsSystem.carryingBioCase && eng.player.x > 520 && eng.player.x < 930) {
              pulseDash = true;
              msg = isMob
                ? (lang === 'ru' ? 'Нажми молнию для рывка к кейсу' : 'Tap the bolt to dash toward the case')
                : (lang === 'ru' ? 'Shift — рывок к кейсу' : 'Shift to dash toward the case');
            } else msg = global.PropsSystem.carryingBioCase
              ? (lang === 'ru' ? '← Верни кейс в синий круг' : '← Bring the case to the blue circle')
              : global.PropsSystem.bioCasesCollected
                ? (lang === 'ru' ? 'Первый сдан. Найди второй кейс  →' : 'One down. Find the second case  →')
                : (lang === 'ru' ? 'Подбери светящийся кейс  →' : 'Pick up the glowing case  →');
          }
        }
        if (!msg && isMob && !eng.firstRun && !tut.swipeAim && !eng.paused && !eng.ended &&
            document.body.dataset.aim === 'independent' && eng.mode === 'campaign' && eng.dayConfig?.day >= 2 &&
            eng.elapsed > 5 && (eng.touchState.fire || eng.aimHintUntil) &&
            this._hudEl('hud-boss-bar').classList.contains('hidden') &&
            this._hudEl('hud-radio').classList.contains('hidden') &&
            this._hudEl('hud-banner').classList.contains('hidden')) {
          if (!eng.aimHintUntil) eng.aimHintUntil = eng.elapsed + 4;
          if (eng.elapsed < eng.aimHintUntil) msg = global.I18n.t('phoneAimTip');
          else {
            tut.swipeAim = true;
            global.SaveManager.save();
          }
        }
        if (msg) {
          this._setHudTxt('hud-onboard-bar', msg);
          this._setHudHidden('hud-onboard-bar', false);
          obEl.classList.toggle('is-dash', pulseDash);
        } else {
          this._setHudHidden('hud-onboard-bar', true);
          obEl.classList.remove('is-dash');
        }
        if (dashBtnEl) dashBtnEl.classList.toggle('onboard-pulse', pulseDash);
      }
    }
  });
})(window);
