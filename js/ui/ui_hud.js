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

    updateHud(forceRebuild) {
      const eng = global.GameEngine;
      const p = eng.player;
      if (!p) return;

      this._hudTick++;
      if (!forceRebuild && this._hudTick % 3 !== 0) return;
      if (forceRebuild) this._hudCache = {};

      if (this._lastAvatarMech !== !!p.inMech || forceRebuild) {
        this._lastAvatarMech = !!p.inMech;
        const av = this._hudEl('hud-avatar');
        const surv = global.SaveManager.getSelectedSurvivor();
        if (av) av.src = p.inMech ? './assets/portrait_mech.jpg?v=v24' : (surv.portraitPath || surv.imgPath);
      }

      const hpPct = Math.round(Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) * 10) / 10;
      this._setHudWidth('hud-hp-fill', hpPct + '%');
      this._setHudTxt('hud-hp-text', Math.ceil(p.hp) + '/' + p.maxHp);

      const mechBox = this._hudEl('.zd-mech-slashes');
      if (mechBox && this._lastMechVis !== !!p.inMech) {
        this._lastMechVis = !!p.inMech;
        mechBox.classList.toggle('hidden', !p.inMech);
      }
      if (p.inMech) {
        const mechPct = Math.round((p.mechTimer / p.mechMaxTime) * 100);
        this._setHudWidth('hud-mech-fill', mechPct + '%');
        this._setHudTxt('hud-mech-text', p.mechTimer.toFixed(1) + global.I18n.t('secShort'));
      }

      const curTotalCoins = global.SaveManager.state.coins + eng.lootCash;
      const curTotalGems = global.SaveManager.state.gems + eng.lootGems;
      if (this._lastCoinsVal !== curTotalCoins || forceRebuild) {
        this._lastCoinsVal = curTotalCoins;
        this._setHudTxt('hud-cash', curTotalCoins.toLocaleString('en-US'));
      }
      this._setHudTxt('hud-gems', String(curTotalGems));

      const comboWrap = document.getElementById('hud-combo-wrap');
      if (eng.combo >= 2) {
        comboWrap.classList.remove('hidden');
        document.getElementById('hud-combo').textContent = String(eng.combo);
        if (eng.combo !== this._lastComboShown) {
          this._lastComboShown = eng.combo;
          comboWrap.classList.remove('combo-pop');
          void comboWrap.offsetWidth;
          comboWrap.classList.add('combo-pop');
        }
      } else {
        this._lastComboShown = 0;
        comboWrap.classList.add('hidden');
      }

      const boostWrap = document.getElementById('hud-boost-wrap');
      if (boostWrap && global.PropsSystem) {
        if (global.PropsSystem.dmgBoostTimer > 0) {
          boostWrap.classList.remove('hidden');
          document.getElementById('hud-boost').textContent = global.I18n.t('hudPowerTimer', { s: Math.ceil(global.PropsSystem.dmgBoostTimer) });
        } else {
          boostWrap.classList.add('hidden');
        }
      }

      const dayLbl = document.getElementById('hud-day-label');
      const objTxt = document.getElementById('hud-objective-text');
      const progFill = document.getElementById('hud-progress-fill');
      const lang = global.I18n.getLang();

      if (eng.mode === 'prologue') {
        dayLbl.textContent = lang === 'ru' ? 'ЧАС Z • ПРОЛОГ' : 'HOUR Z • PROLOGUE';
        const left = Math.max(0, Math.ceil(33.5 - eng.elapsed));
        objTxt.textContent = (lang === 'ru' ? 'Рубеж: ' : 'Hold: ') + left + (lang === 'ru' ? ' сек' : 's');
        progFill.style.width = Math.min(100, (eng.elapsed / 33.5) * 100) + '%';
      } else if (eng.mode === 'training') {
        dayLbl.textContent = lang === 'ru' ? 'ПОЛИГОН ($)' : 'TRAINING ($)';
        objTxt.textContent = (lang === 'ru' ? 'Убито: ' : 'Kills: ') + eng.kills + ' (+$' + eng.lootCash + ')';
        progFill.style.width = '100%';
      } else if (eng.mode === 'endless') {
        dayLbl.textContent = global.I18n.t('endlessTitle');
        objTxt.textContent = global.I18n.t('hudEndless', { w: eng.endlessWave, k: eng.kills });
        progFill.style.width = Math.min(100, (eng.endlessWaveKills / eng.endlessWaveGoal) * 100) + '%';
      } else if (eng.dayConfig) {
        const cfg = eng.dayConfig;
        dayLbl.textContent = global.I18n.t('dayPrefix') + ' ' + cfg.day;
        if (cfg.type === 'kills' || cfg.type === 'blitz') {
          objTxt.textContent = eng.kills + ' / ' + cfg.target;
          progFill.style.width = Math.min(100, (eng.kills / cfg.target) * 100) + '%';
        } else if (cfg.type === 'survive' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          const mm = String(Math.floor(left / 60)).padStart(2, '0');
          const ss = String(left % 60).padStart(2, '0');
          const pfx = cfg.type === 'blackout_hold' ? '🔦 ' : (cfg.type === 'subway_train' ? '🚆 ' : '');
          objTxt.textContent = pfx + mm + ' : ' + ss;
          progFill.style.width = Math.min(100, (eng.elapsed / cfg.target) * 100) + '%';
        } else if (cfg.type === 'bio_retrieval') {
          const totalC = Math.max(1, cfg.target || 3);
          const gotC = (global.PropsSystem && global.PropsSystem.bioCasesCollected) || 0;
          const carrying = !!(global.PropsSystem && global.PropsSystem.carryingBioCase);
          if (carrying) {
            const dz = (global.PropsSystem && global.PropsSystem.bioDropZoneX) || 300;
            const remM = Math.max(0, Math.ceil(Math.max(0, p.x - dz) / 72));
            objTxt.textContent = (lang === 'ru' ? '◀ Сдай кейс: ' : '◀ Deliver: ') + remM + (lang === 'ru' ? ' м' : 'm');
            progFill.style.width = Math.min(96, ((gotC + 0.6) / totalC) * 100) + '%';
          } else {
            objTxt.textContent = (lang === 'ru' ? '▶ Кейс ' : '▶ Case ') + Math.min(totalC, gotC + 1) + ' / ' + totalC;
            progFill.style.width = Math.min(95, (gotC / totalC) * 100) + '%';
          }
        } else if (cfg.type === 'convoy') {
          const van = global.PropsSystem && global.PropsSystem.convoyVan;
          const startX = 340;
          const goalX = (van && Number.isFinite(van.targetX)) ? van.targetX : eng.evacX;
          const totalDist = Math.max(1, goalX - startX);
          const frac = van ? Math.max(0, Math.min(1, (van.x - startX) / totalDist)) : 0;
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 45)));
          const vPct = van ? Math.max(0, Math.ceil((van.hp / van.maxHp) * 100)) : 100;
          objTxt.textContent = (lang === 'ru' ? 'Конвой: ' : 'Convoy: ') + remMeters + (lang === 'ru' ? 'м • ' : 'm • ') + vPct + '%';
          progFill.style.width = (frac * 100) + '%';
        } else if (cfg.type === 'defend') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          const g = global.PropsSystem && global.PropsSystem.generator;
          const pct = g ? Math.ceil((g.hp / g.maxHp) * 100) : 100;
          objTxt.textContent = global.I18n.t('hudDefend', { sec: left, hp: pct });
          progFill.style.width = Math.min(100, (eng.elapsed / cfg.target) * 100) + '%';
        } else if (cfg.type === 'rescue') {
          const totalDist = Math.max(1, eng.evacX - 300);
          const frac = Math.max(0, Math.min(1, (p.x - 300) / totalDist));
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 25)));
          const host = (global.PropsSystem && global.PropsSystem.civilians && global.PropsSystem.civilians[0]) || null;
          const hPct = host ? Math.max(0, Math.ceil((host.hp / host.maxHp) * 100)) : 100;
          objTxt.textContent = global.I18n.t('hudRescue', { m: remMeters, hp: hPct });
          progFill.style.width = (frac * 100) + '%';
        } else if (cfg.type === 'reach') {
          const totalDist = Math.max(1, eng.evacX - 240);
          const frac = Math.max(0, Math.min(1, (p.x - 240) / totalDist));
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 20)));
          objTxt.textContent = remMeters + (lang === 'ru' ? ' м' : 'm');
          progFill.style.width = (frac * 100) + '%';
        } else if (cfg.type === 'purge_nests') {
          const totalNests = Math.max(1, cfg.target || 3);
          const nests = (global.PropsSystem && global.PropsSystem.nests) ? global.PropsSystem.nests : [];
          const destroyed = nests.filter((n) => n.destroyed).length;
          objTxt.textContent = (lang === 'ru' ? 'Коконы: ' : 'Cocoons: ') + destroyed + ' / ' + totalNests;
          progFill.style.width = Math.min(100, (destroyed / totalNests) * 100) + '%';
        } else if (cfg.type === 'hunt_elites') {
          const totalElites = Math.max(1, cfg.target || 2);
          const doneElites = eng.elitesKilled || 0;
          objTxt.textContent = (lang === 'ru' ? 'Элита: ' : 'Elites: ') + doneElites + ' / ' + totalElites;
          progFill.style.width = Math.min(100, (doneElites / totalElites) * 100) + '%';
        } else {
          const bQuota = Math.max(1, cfg.killQuota || 45);
          const kDone = Math.min(bQuota, eng.kills || 0);
          const boss = eng.getActiveBoss();
          const bossDead = eng.bossSpawned && !boss;
          objTxt.textContent = (lang === 'ru' ? 'Зомби: ' : 'Zombies: ') + kDone + '/' + bQuota + (bossDead ? ' • ✓ БОСС' : ' • БОСС');
          const kFrac = kDone / bQuota;
          const bFrac = bossDead ? 1 : (boss ? Math.max(0, 1 - boss.hp / boss.maxHp) : 0);
          progFill.style.width = Math.min(100, (kFrac * 0.6 + bFrac * 0.4) * 100) + '%';
        }
      }

      const boss = eng.getActiveBoss();
      const bossBar = document.getElementById('hud-boss-bar');
      if (boss) {
        bossBar.classList.remove('hidden');
        document.getElementById('hud-boss-name').textContent = global.I18n.t(boss.nameKey);
        document.getElementById('hud-boss-fill').style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
      } else {
        bossBar.classList.add('hidden');
      }

      const save = global.SaveManager.state;
      const syncSlot = (btnId, countId, count) => {
        const b = document.getElementById(btnId);
        const c = document.getElementById(countId);
        if (c) c.textContent = String(count);
        if (b) {
          b.classList.remove('hidden');
          b.classList.toggle('orb-empty', count <= 0);
        }
      };
      const curMechCores = eng.mode === 'prologue' ? (eng.prologueMechCores || 0) : (save.mechCores || 0);
      const curAirstrikes = eng.mode === 'prologue' ? (eng.prologueAirstrikes || 0) : (save.airstrikes || 0);
      syncSlot('btn-use-mech', 'hud-mech-cores', curMechCores);
      syncSlot('btn-use-airstrike', 'hud-airstrikes', curAirstrikes);
      syncSlot('btn-use-shield', 'hud-shields', save.shieldPotions || 0);
      syncSlot('btn-use-turret', 'hud-turrets', save.turrets || 0);
      syncSlot('btn-use-grenade', 'hud-grenades', save.grenades || 0);
      syncSlot('btn-use-medkit', 'hud-medkits', save.medkits || 0);
      const mechBtn = document.getElementById('btn-use-mech');
      if (mechBtn) mechBtn.classList.toggle('mech-ready', !p.inMech && curMechCores > 0);

      const getWeaponPool = (wid, wObj) => {
        if (wObj.infiniteAmmo) return '∞';
        return (p.trialAmmo && p.trialAmmo[wid] !== undefined) ? p.trialAmmo[wid] : (save.ammo[wid] || 0);
      };
      const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
      const mag = p.mags[p.activeWeaponId] || 0;
      const actPool = getWeaponPool(p.activeWeaponId, activeW);
      const resv = activeW.infiniteAmmo ? '∞' : String(Math.max(0, actPool - mag));
      document.getElementById('hud-ammo-badge').textContent = p.inMech ? global.I18n.t('hudMechBadge') : (activeW.noReload ? '\u221e' : (p.reloading ? '...' : (mag + '/' + resv)));
      const swBtn = document.getElementById('touch-switch-btn');
      if (swBtn) swBtn.classList.toggle('hidden', p.inMech || p.equipped.length <= 1);

      const wrap = document.getElementById('hud-weapons');
      if (wrap) wrap.classList.toggle('many-weapons', p.equipped.length >= 3);
      if (forceRebuild || wrap.children.length !== p.equipped.length) {
        wrap.innerHTML = '';
        p.equipped.forEach((wid, idx) => {
          const wObj = global.GameData.WEAPON_MAP[wid];
          const btn = document.createElement('button');
          btn.className = 'zd-wslot' + (idx === p.slotIndex ? ' active' : '');
          const isTrial = (p.trialWeapon === wid);
          const canBuyAmmo = !!(wObj && !wObj.infiniteAmmo && !isTrial && save.ownedWeapons[wid]);
          const trialPill = isTrial ? '<span class="zd-trial-slot-tag">ТЕСТ</span>' : '';
          const priceTag = canBuyAmmo ? ('<em class="wslot-ammo-cost">+$' + wObj.ammoPrice + '</em>') : '';
          btn.title = canBuyAmmo
            ? ((wObj.name[lang] || wObj.name.ru) + ' — клик по выбранному слоту или полоске патронов докупает +' + wObj.ammoPackSize + ' патр. ($' + wObj.ammoPrice + ')')
            : (wObj ? (wObj.name[lang] || wObj.name.ru) : wid);
          btn.innerHTML =
            '<span class="zd-wslot-key">' + (idx + 1) + '</span>' +
            trialPill +
            '<div class="zd-wslot-art">' + this._weaponArt(wid) + '</div>' +
            '<div class="zd-wslot-ammo' + (canBuyAmmo ? ' buyable-strip' : '') + '">' +
              this._icons.bullets + ' <span class="slot-wammo"></span>' + priceTag +
            '</div>';
          const ammoStrip = btn.querySelector('.zd-wslot-ammo');
          if (canBuyAmmo && ammoStrip) {
            this._fastTap(ammoStrip, () => {
              if (p.slotIndex !== idx) global.GameEngine.selectWeaponSlot(idx);
              this.quickBuyAmmo(wid);
            }, null);
          }
          this._fastTap(btn, () => {
            if (!p.inMech && p.slotIndex === idx && canBuyAmmo) {
              this.quickBuyAmmo(wid);
            } else {
              this._playUi('tap');
              global.GameEngine.selectWeaponSlot(idx);
            }
          }, null);
          wrap.appendChild(btn);
        });
      }

      for (let i = 0; i < p.equipped.length; i++) {
        const wid = p.equipped[i];
        const w = global.GameData.WEAPON_MAP[wid];
        const slotEl = wrap.children[i];
        if (!slotEl) continue;
        slotEl.classList.toggle('active', !p.inMech && i === p.slotIndex);
        const m = p.mags[wid] || 0;
        const pool = getWeaponPool(wid, w);
        const r = w.infiniteAmmo ? '∞' : Math.max(0, pool - m);
        const ammoEl = slotEl.querySelector('.slot-wammo');
        if (ammoEl) {
          ammoEl.textContent = (i === p.slotIndex && p.reloading) ? '...' : (w.infiniteAmmo ? '∞' : String(m + r));
        }
      }

      const lb = document.getElementById('touch-left-btn');
      const rb = document.getElementById('touch-right-btn');
      const fb = document.getElementById('touch-fire-btn');
      if (lb) lb.classList.toggle('pressed', !!(eng.keys['KeyA'] || eng.keys['ArrowLeft'] || eng.touchState.left));
      if (rb) rb.classList.toggle('pressed', !!(eng.keys['KeyD'] || eng.keys['ArrowRight'] || eng.touchState.right));
      if (fb) fb.classList.toggle('pressed', !!(eng.pointerShooting || eng.keys['Space'] || eng.keys['KeyJ'] || eng.touchState.fire));
    }
  });
})(window);
