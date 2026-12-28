(function (global) {
  'use strict';

  // UI Module 4/5: Armory Workbench (Weapons, Training Camp, Supplies & Achievements)
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    // Both the workbench and the confirmation dialog use the same endgame scale.
    _weaponMax: global.GameData.WEAPONS.reduce((max, w) => {
      const top = global.GameData.getWeaponStats(w.id, 5);
      max.damage = Math.max(max.damage, top.damage * (top.pellets || 1));
      max.fireRate = Math.max(max.fireRate, top.fireRate);
      return max;
    }, { damage: 1, fireRate: 1 }),

    _openArmoryOnTab(tabName) {
      if (this.currentScreen !== 'armory') {
        this._prevScreenBeforeArmory = this.currentScreen === 'menu' ? 'menu' : 'journal';
      }
      this.armoryTab = tabName || 'weapons';
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-tab') === this.armoryTab);
      });
      this.showScreen('armory');
    },

    quickBuyAmmo(wid) {
      const w = global.GameData.WEAPON_MAP[wid];
      if (!w || w.infiniteAmmo) return false;
      const lang = global.I18n.getLang();
      if (!global.SaveManager.buyWeaponAmmo(wid)) {
        this._playUi('close');
        this.showToast(global.I18n.t('notEnoughMoney'));
        return false;
      }
      this._playUi('buy');
      const eng = global.GameEngine;
      if (eng && eng.active && eng.player) {
        const p = eng.player;
        if ((p.mags[wid] || 0) <= 0 && !p.reloading && p.activeWeaponId === wid && eng.triggerReload) {
          eng.triggerReload();
        }
        this.updateHud(true);
      }
      this.updateTopBar();
      if (this.currentScreen === 'armory') this.renderArmory();
      const brModal = document.getElementById('modal-briefing');
      if (brModal && !brModal.classList.contains('hidden')) {
        this._renderBriefLoadoutStrip(wid);
        return true;
      }
      this.showToast('+' + w.ammoPackSize + (lang === 'ru' ? ' ПАТРОНОВ (' : ' AMMO (') + (w.name[lang] || w.name.ru) + ')!');
      return true;
    },

    renderArmory() {
      const container = document.getElementById('armory-content');
      this.updateTopBar();
      container.classList.toggle('zd-weapons-split', this.armoryTab === 'weapons');
      const oldList = container.querySelector('.zd-shop-list');
      const oldDetail = container.querySelector('.zd-shop-detail');
      const scroll = oldList?.scrollTop || 0;
      const scrollX = oldList?.scrollLeft || 0;
      const detailTop = oldDetail?.scrollTop || 0;
      const prevWeapon = container.dataset.weapon;
      const prevFilter = container.dataset.filter;
      container.innerHTML = '';
      container.dataset.filter = this.weaponFilter;

      if (this.armoryTab === 'supplies') this.armoryTab = 'upgrades';
      if (this.armoryTab === 'weapons') {
        this._renderWeaponsTab(container);
        const list = container.querySelector('.zd-shop-list');
        if (prevFilter === this.weaponFilter) {
          list.scrollTop = scroll;
          list.scrollLeft = scrollX;
        }
        container.dataset.weapon = this.selectedWeaponId;
        const selected = list.querySelector('.selected-row');
        if (selected && (prevWeapon !== this.selectedWeaponId || prevFilter !== this.weaponFilter || !oldList)) {
          const rect = selected.getBoundingClientRect();
          const view = list.getBoundingClientRect();
          if (rect.left < view.left) list.scrollLeft += rect.left - view.left;
          if (rect.right > view.right) list.scrollLeft += rect.right - view.right;
          if (rect.top < view.top) list.scrollTop += rect.top - view.top;
          if (rect.bottom > view.bottom) list.scrollTop += rect.bottom - view.bottom;
        }
        if (prevWeapon === this.selectedWeaponId) container.querySelector('.zd-shop-detail').scrollTop = detailTop;
      }
      else if (this.armoryTab === 'upgrades') this._renderUpgradesTab(container);
      else if (this.armoryTab === 'achieve') this._renderAchieveTab(container);
    },

    _weaponCritPct(stats, hero = global.SaveManager.getHeroStats()) {
      return Math.min(100, Math.round((hero.critChance + (stats.bonusCrit || 0)) * 100));
    },

    _armoryAmmoHtml(stats, next, hero, owned, lang) {
      if (stats.infiniteAmmo) return '';
      const ru = lang === 'ru';
      // The save counts all rounds, including those already loaded.
      const total = global.SaveManager.state.ammo[stats.id] || 0;
      const rounds = owned ? total : Math.max(total, stats.startAmmo || stats.magSize * 4);
      const amount = (owned ? '' : (ru ? 'При покупке ' : 'On purchase ')) + '×' + rounds;
      const tank = stats.isMelee || stats.isFlame || stats.isCryo;
      const mag = (tank ? (ru ? 'Бак ' : 'Tank ') : (ru ? 'Маг. ' : 'Mag ')) +
        stats.magSize + (next && next.magSize !== stats.magSize ? '→' + next.magSize : '');
      const seconds = global.WeaponSystem.reloadDuration(stats, hero);
      const reload = (ru ? 'Перезарядка ' : 'Reload ') +
        seconds.toLocaleString(ru ? 'ru-RU' : 'en-US', { maximumFractionDigits: 2 }) + (ru ? ' с' : 's');
      return '<div class="zd-ammo-strip">' +
        '<span class="zd-ammo-count">' + this._icons.bullets + '<span>' +
          amount + (owned ? ' · ' + mag : '') +
          '<br><small>' + (owned ? '' : mag + ' · ') + reload + '</small></span></span>' +
        (owned ? '<div id="zd-ammo-btn-slot"></div>' : '') + '</div>';
    },

    _buildSegmentsHtml(val, maxVal, nextVal) {
      // Partial segments preserve the actual gain even when both levels share one tick.
      const filled = 10 * val / maxVal;
      const nextFilled = nextVal > val ? 10 * nextVal / maxVal : filled;
      const portion = (cls, size) => '<span class="zd-seg ' + cls +
        '" style="position:absolute;inset:0 auto 0 0;transform:none;width:' +
        (100 * Math.min(1, size)).toFixed(2) + '%"></span>';
      let html = '<div class="zd-seg-bar" aria-hidden="true">';
      for (let i = 0; i < 10; i++) {
        if (filled >= i + 1) html += '<span class="zd-seg filled"></span>';
        else if (nextFilled <= i) html += '<span class="zd-seg"></span>';
        else {
          html += '<span class="zd-seg" style="position:relative">';
          if (nextFilled > filled) html += portion('next-up', nextFilled - i);
          if (filled > i) html += portion('filled', filled - i);
          html += '</span>';
        }
      }
      return html + '</div>';
    },

    _renderWeaponsTab(container) {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      if (!global.GameData.WEAPON_MAP[this.selectedWeaponId]) this.selectedWeaponId = 'pistol';

      const leftCol = document.createElement('div');
      leftCol.className = 'zd-shop-left';

      const filters = [
        { id: 'all',       ru: 'ВСЕ',      en: 'ALL' },
        { id: 'ballistic', ru: 'ОГНЕСТРЕЛ', en: 'GUNS' },
        { id: 'melee',     ru: 'БЛИЖНИЙ',   en: 'MELEE' },
        { id: 'heavy',     ru: 'ТЯЖЁЛОЕ',   en: 'HEAVY' },
        { id: 'energy',    ru: 'ЭНЕРГИЯ',   en: 'ENERGY' }
      ];
      const matchFilter = (w) => {
        if (this.weaponFilter === 'all') return true;
        const cat = (w.category || '').toUpperCase();
        if (this.weaponFilter === 'melee') return cat === 'MELEE';
        if (this.weaponFilter === 'heavy') return cat === 'HEAVY' || cat === 'EXPLOSIVE' || cat === 'SNIPER';
        if (this.weaponFilter === 'energy') return cat === 'ENERGY' || cat === 'LASER' || cat === 'ELEMENTAL';
        return cat === 'SIDEARM' || cat === 'HAND CANNON' || cat === 'SMG' || cat === 'SHOTGUN' || cat === 'RIFLE';
      };

      const filterBar = document.createElement('div');
      filterBar.className = 'zd-filter-bar';
      filters.forEach((f) => {
        const fb = document.createElement('button');
        fb.className = 'zd-filter-pill' + (this.weaponFilter === f.id ? ' active' : '');
        fb.setAttribute('aria-pressed', String(this.weaponFilter === f.id));
        fb.textContent = lang === 'ru' ? f.ru : f.en;
        fb.addEventListener('click', () => {
          global.AudioEngine.playUiClick();
          this.weaponFilter = f.id;
          this.renderArmory();
        });
        filterBar.appendChild(fb);
      });
      leftCol.appendChild(filterBar);

      const listCol = document.createElement('div');
      listCol.className = 'zd-shop-list';

      const items = global.GameData.WEAPONS.filter(matchFilter);
      if (items.length && !items.some(w => w.id === this.selectedWeaponId)) this.selectedWeaponId = items[0].id;
      items.forEach((w) => {
        const ownedLv = s.ownedWeapons[w.id] || 0;
        const slotIdx = s.equipped.indexOf(w.id);
        const isGem = w.currency === 'gems';
        const priceLabel = isGem ? global.I18n.t('gemPrice', { p: w.price }) : ('$' + w.price.toLocaleString('en-US'));
        const catLabel = w.category ? global.I18n.t('cat_' + w.category) : '';

        const row = document.createElement('div');
        row.className = 'zd-wrow'
          + (ownedLv === 0 ? ' locked-row' : '')
          + (w.id === this.selectedWeaponId ? ' selected-row' : '');

        let statusHtml = '';
        if (slotIdx !== -1) {
          statusHtml = '<span class="zd-wrow-status eq-badge">' + this._icons.check + ' ' + global.I18n.t('btnEquipped', { n: slotIdx + 1 }) + ' • ' + (lang === 'ru' ? 'УР.' : 'LV.') + ownedLv + '</span>';
        } else if (ownedLv > 0) {
          statusHtml = '<span class="zd-wrow-status">' + (lang === 'ru' ? ('КУПЛЕНО • УР.' + ownedLv) : ('OWNED • LV.' + ownedLv)) + '</span>';
        } else {
          statusHtml = '<span class="zd-wrow-status' + (isGem ? ' gem-badge' : '') + '">' + this._icons.lock + ' ' + priceLabel + '</span>';
        }

        row.innerHTML =
          '<div class="zd-wrow-art">' + this._weaponArt(w.id) + '</div>' +
          '<div class="zd-wrow-info">' +
            '<div class="zd-wrow-name">' + (w.name[lang] || w.name.ru) + '</div>' +
            '<div class="zd-wrow-meta">' +
              (catLabel ? '<span class="zd-wrow-cat">' + catLabel + '</span>' : '') +
              statusHtml +
              (ownedLv > 0 && !w.infiniteAmmo
                ? '<span class="zd-wrow-ammo">×' + (s.ammo[w.id] || 0) + '</span><button type="button" class="comic-ammo-pill wrow-ammo-btn">+' + w.ammoPackSize + ' ($' + w.ammoPrice + ')</button>'
                : '') +
            '</div>' +
          '</div>';

        const rowAmmoBtn = row.querySelector('.wrow-ammo-btn');
        if (rowAmmoBtn) {
          rowAmmoBtn.disabled = s.coins < w.ammoPrice;
          rowAmmoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.quickBuyAmmo(w.id);
          });
        }

        row.tabIndex = 0;
        row.setAttribute('role','button');
        row.setAttribute('aria-pressed',String(w.id === this.selectedWeaponId));
        row.addEventListener('keydown', e => {
          if (e.target === row && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            row.click();
          }
        });
        row.addEventListener('click', () => {
          this._playUi('tap');
          this.selectedWeaponId = w.id;
          this.renderArmory();
          container.querySelector('.zd-wrow.selected-row')?.focus({preventScroll:true});
        });
        listCol.appendChild(row);
      });
      leftCol.appendChild(listCol);

      const w = global.GameData.WEAPON_MAP[this.selectedWeaponId];
      const ownedLv = s.ownedWeapons[w.id] || 0;
      const stats = global.GameData.getWeaponStats(w.id, ownedLv || 1);
      const nxtStats = (ownedLv > 0 && ownedLv < 5) ? global.GameData.getWeaponStats(w.id, ownedLv + 1) : null;
      const slotIdx = s.equipped.indexOf(w.id);
      const isGem = w.currency === 'gems';
      const priceLabel = isGem ? global.I18n.t('gemPrice', { p: w.price }) : ('$' + w.price.toLocaleString('en-US'));

      const dmgVal = w.pellets > 1 ? stats.damage * w.pellets : stats.damage;
      const dmgNxt = nxtStats ? (w.pellets > 1 ? nxtStats.damage * w.pellets : nxtStats.damage) : null;
      const hero = global.SaveManager.getHeroStats();
      const critPct = this._weaponCritPct(stats, hero);
      const critNxt = nxtStats ? this._weaponCritPct(nxtStats, hero) : null;
      let perkStr = (lang === 'ru' ? stats.perkLabelRu : stats.perkLabelEn)?.replace(/^(🔒|⚡)\s*/u, '') || '';
      if (w.id === 'pistol') {
        perkStr = perkStr.replace('50%', this._weaponCritPct(global.GameData.getWeaponStats(w.id, 5), hero) + '%');
      }
      const statRow = (cls, label, value, max, next, unit = '') =>
        '<div class="zd-seg-row" style="grid-template-columns:17% minmax(0,1fr) minmax(22%,max-content)">' +
        '<span class="zd-seg-label ' + cls + '">' + global.I18n.t(label) + '</span>' +
        this._buildSegmentsHtml(value, max, next) + '<b class="zd-seg-val">' +
        value + (next > value ? '→' + next : '') + unit + '</b></div>';

      const modLabels = (global.WeaponsArt && global.WeaponsArt.getModLabels) ? global.WeaponsArt.getModLabels(w.id, lang) : [];
      const modsHtml = modLabels.length
        ? ('<div class="zd-mod-strip">' + modLabels.map((lbl, idx) => {
            const reqLv = idx + 2;
            const unlocked = ownedLv >= reqLv;
            const isNext = (ownedLv > 0 && ownedLv + 1 === reqLv);
            return '<span class="zd-mod-chip' + (unlocked ? ' is-on' : (isNext ? ' is-next' : '')) + '">' +
              (unlocked ? '✓ ' : (lang === 'ru' ? ('Ур.' + reqLv + ': ') : ('Lv.' + reqLv + ': '))) + lbl + '</span>';
          }).join('') + '</div>')
        : '';

      const perkClass = ownedLv >= 5 ? 'zd-upg-perk-line is-evolved' : 'zd-upg-perk-line is-locked-evo';
      const detailCol = document.createElement('div');
      detailCol.className = 'zd-shop-detail';
      detailCol.innerHTML =
        '<div class="zd-detail-head">' +
          '<div class="zd-detail-name">' + (w.name[lang] || w.name.ru) + '</div>' +
          '<span class="zd-detail-lv">' + (ownedLv > 0 ? ((lang === 'ru' ? 'УР. ' : 'LV. ') + ownedLv + ' / 5') : priceLabel) + '</span>' +
        '</div>' +
        '<div class="zd-detail-preview">' + this._weaponArt(w.id, ownedLv || 1) +
          '<span class="rack-number" aria-hidden="true">№ ' + String(global.GameData.WEAPONS.indexOf(w) + 1).padStart(2, '0') + '</span></div>' +
        modsHtml +
        '<p class="zd-detail-desc">' + (w.desc[lang] || w.desc.ru) + '</p>' +
        '<div class="zd-seg-stats">' +
          statRow('lbl-pwr', 'statDmg', dmgVal, this._weaponMax.damage, dmgNxt) +
          statRow('lbl-rate', 'statRate', stats.fireRate, this._weaponMax.fireRate, nxtStats?.fireRate) +
          statRow('lbl-crit', 'statCrit', critPct, 100, critNxt, '%') +
          (perkStr ? ('<div class="' + perkClass + '">' + perkStr + '</div>') : '') +
        '</div>' +
        this._armoryAmmoHtml(stats, nxtStats, hero, ownedLv > 0, lang) +
        '<div class="zd-detail-actions" id="zd-detail-actions"></div>' +
        '<div class="zd-loadout-4" id="zd-loadout-4"></div>';

      const ammoSlot = detailCol.querySelector('#zd-ammo-btn-slot');
      if (ownedLv > 0 && !w.infiniteAmmo) {
        const ammoBtn = document.createElement('button');
        ammoBtn.className = 'btn zd-btn zd-btn-green btn-sm';
        ammoBtn.textContent = '+' + w.ammoPackSize + ' ($' + w.ammoPrice + ')';
        ammoBtn.disabled = s.coins < w.ammoPrice;
        ammoBtn.addEventListener('click', () => {
          this.quickBuyAmmo(w.id);
        });
        ammoSlot.appendChild(ammoBtn);
      }

      const actions = detailCol.querySelector('#zd-detail-actions');
      if (ownedLv === 0) {
        const buyBtn = document.createElement('button');
        buyBtn.className = 'btn zd-btn ' + (isGem ? 'zd-btn-purple' : 'zd-btn-red') + ' full-width';
        buyBtn.style.gridColumn = 'span 2';
        buyBtn.textContent = global.I18n.t('btnBuy', { p: priceLabel });
        buyBtn.disabled = !global.SaveManager.canAfford(w.price, w.currency);
        if (buyBtn.disabled) {
          const missing = w.price - (isGem ? s.gems : s.coins);
          buyBtn.textContent = (lang === 'ru' ? 'Не хватает ' : 'Need ') + (isGem ? missing + ' ◆' : '$' + missing.toLocaleString('en-US')) + (lang === 'ru' ? '' : ' more');
        }
        buyBtn.addEventListener('click', () => {
          if (global.SaveManager.buyWeapon(w.id)) {
            this._playUi('buy');
            this.showToast(global.I18n.t('purchasedMsg', { name: w.name[lang] }));
            this.renderArmory();
          } else {
            this._playUi('close');
            this.showToast(global.I18n.t('notEnoughMoney'));
          }
        });
        actions.appendChild(buyBtn);
      } else {
        const eqBtn = document.createElement('button');
        eqBtn.className = 'btn zd-btn full-width ' + (slotIdx !== -1 ? 'zd-btn-steel' : 'zd-btn-green');
        if (ownedLv >= 5) eqBtn.style.gridColumn = 'span 2';
        eqBtn.disabled = slotIdx !== -1 && s.equipped.length === 1;
        eqBtn.textContent = eqBtn.disabled ? (lang === 'ru' ? 'В руках' : 'Equipped') : slotIdx !== -1 ? global.I18n.t('btnUnequip') : global.I18n.t('btnEquip');
        eqBtn.addEventListener('click', () => {
          const res = global.SaveManager.toggleEquip(w.id);
          if (!res.ok) {
            this._playUi('close');
            if (res.reason === 'slots_full') this.showToast(global.I18n.t('maxSlotsMsg'));
            else if (res.reason === 'keep_one') this.showToast(global.I18n.t('keepOneWeapon'));
          } else {
            this._playUi('equip');
          }
          this.renderArmory();
        });
        actions.appendChild(eqBtn);

        if (ownedLv < 5) {
          const upBtn = document.createElement('button');
          upBtn.className = 'btn zd-btn zd-btn-amber full-width';
          upBtn.textContent = (lang === 'ru' ? 'До ур. ' : 'To lv. ') + (ownedLv + 1) + ' · $' + stats.upgradeCost;
          upBtn.setAttribute('aria-label', global.I18n.t('btnUpgrade', { p: stats.upgradeCost }));
          upBtn.addEventListener('click', () => {
            this._playUi('tap');
            this.openUpgradeModal(w.id);
          });
          actions.appendChild(upBtn);
        }
      }

      const eqBar = detailCol.querySelector('#zd-loadout-4');
      for (let i = 0; i < 4; i++) {
        const wid = s.equipped[i];
        const sq = document.createElement('div');
        sq.className = 'zd-slot-sq' + (wid ? ' filled-sq' : '');
        if (wid) {
          const ew = global.GameData.WEAPON_MAP[wid];
          if (wid === w.id) sq.style.boxShadow = 'inset 0 0 0 2px var(--signal)';
          const reserveTxt = ew.infiniteAmmo ? '∞' : ('×' + (s.ammo[wid] || 0));
          sq.innerHTML =
            '<span class="sq-ammo-tag">' + reserveTxt + '</span>' +
            this._weaponArt(wid) +
            '<small>' + (ew.name[lang] || ew.name.ru) + '</small>' +
            (!ew.infiniteAmmo ? '<button type="button" class="slot-quick-ammo">+' + ew.ammoPackSize + ' ($' + ew.ammoPrice + ')</button>' : '');
          const qBtn = sq.querySelector('.slot-quick-ammo');
          if (qBtn) {
            qBtn.setAttribute('aria-label', (ew.name[lang] || ew.name.ru) + ' ' + qBtn.textContent);
            qBtn.disabled = s.coins < ew.ammoPrice;
            qBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              this.quickBuyAmmo(wid);
            });
          }
          sq.addEventListener('click', () => {
            this._playUi('tap');
            this.weaponFilter = 'all';
            this.selectedWeaponId = wid;
            this.renderArmory();
          });
        } else {
          sq.innerHTML = '<small style="opacity:0.45">' + (lang === 'ru' ? 'ПУСТО' : 'EMPTY') + '</small>';
        }
        eqBar.appendChild(sq);
      }

      container.appendChild(leftCol);
      container.appendChild(detailCol);
      const preview = detailCol.querySelector('.zd-detail-preview');
      const tryWeapon = document.createElement('button');
      tryWeapon.type = 'button';
      tryWeapon.className = 'wt-shop';
      tryWeapon.textContent = lang === 'ru' ? 'ТЕСТ' : 'TEST';
      tryWeapon.setAttribute('aria-haspopup','dialog');
      tryWeapon.addEventListener('click', () => global.WeaponTest.open(w.id, ownedLv || 1));
      preview.appendChild(tryWeapon);
      global.WeaponPreview.attach(preview, w.id, ownedLv || 1);
    },

    _renderUpgradesTab(container) {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();

      const banner = document.createElement('div');
      banner.className = 'training-banner';
      const now = Date.now();
      const active = s.trainingEndTime > 0 && now < s.trainingEndTime;
      const ready = s.trainingEndTime > 0 && now >= s.trainingEndTime;
      if (ready) {
        banner.innerHTML =
          '<div><h3>' + (lang === 'ru' ? 'ТРЕНИРОВКА ЗАВЕРШЕНА!' : 'TRAINING COMPLETE!') + '</h3><p>' + (lang === 'ru' ? 'Забери награду за боевую подготовку бойца.' : 'Claim your passive cash & XP bonus!') + '</p></div>' +
          '<button id="btn-claim-train" class="btn zd-btn zd-btn-green">' + (lang === 'ru' ? 'ЗАБРАТЬ НАГРАДУ' : 'CLAIM REWARD') + '</button>';
      } else if (active) {
        const rem = Math.max(1, Math.ceil((s.trainingEndTime - now) / 1000));
        banner.innerHTML =
          '<div><h3>' + (lang === 'ru' ? 'ИДЁТ ТРЕНИРОВКА БОЙЦА...' : 'HERO TRAINING IN PROGRESS...') + '</h3><p id="train-cd-txt">' + (lang === 'ru' ? ('Осталось: ' + rem + ' сек.') : ('Remaining: ' + rem + 's')) + '</p></div>' +
          '<button class="btn zd-btn zd-btn-steel" disabled>' + rem + global.I18n.t('secShort') + '</button>';
        clearTimeout(this._trainingTimerId);
        this._trainingTimerId = setTimeout(() => { if (this.currentScreen === 'armory' && this.armoryTab === 'upgrades') this.renderArmory(); }, 1000);
      } else {
        banner.innerHTML =
          '<div><h3>' + (lang === 'ru' ? 'ТРЕНИРОВОЧНЫЙ ЛАГЕРЬ' : 'HERO TRAINING CAMP') + '</h3><p>' + (lang === 'ru' ? 'Отправь бойца на тренировку, чтобы пассивно получать монеты и опыт!' : 'Train your hero to earn passive cash & XP!') + '</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button id="btn-train-1" class="btn zd-btn zd-btn-amber btn-sm">' + global.I18n.t('trainBtn60') + '</button>' +
            '<button id="btn-train-2" class="btn zd-btn zd-btn-purple btn-sm">' + global.I18n.t('trainBtn120') + '</button>' +
          '</div>';
      }
      container.appendChild(banner);
      const b1 = banner.querySelector('#btn-train-1');
      if (b1) b1.addEventListener('click', () => { global.SaveManager.startTraining(60, 1); this.renderArmory(); });
      const b2 = banner.querySelector('#btn-train-2');
      if (b2) b2.addEventListener('click', () => { global.SaveManager.startTraining(120, 2); this.renderArmory(); });
      const bc = banner.querySelector('#btn-claim-train');
      if (bc) bc.addEventListener('click', () => {
        const r = global.SaveManager.claimTraining();
        if (r) {
          global.AudioEngine.playVictory();
          const gemPart = r.gems ? (' ' + global.I18n.t('gemGain', { n: r.gems })) : '';
          this.showToast(global.I18n.t('trainClaimToast', { cash: r.cash, xp: r.xp, gems: gemPart }));
          this.renderArmory();
        }
      });

      global.GameData.HERO_UPGRADES.forEach((u) => {
        const cur = s.upgrades[u.id] || 0;
        const price = global.SaveManager.getUpgradePrice(u.id);
        const pct = Math.round((cur / u.maxLevel) * 100);
        const card = document.createElement('div');
        card.className = 'shop-card';
        card.innerHTML =
          '<div class="shop-card-top">' +
            '<div class="shop-card-title">' + global.I18n.t(u.nameKey) + '</div>' +
            '<span class="shop-card-tag">' + global.I18n.t('lvlShort') + ' ' + cur + '/' + u.maxLevel + '</span>' +
          '</div>' +
          '<p class="shop-card-desc">' + global.I18n.t(u.descKey) + '</p>' +
          '<div class="mini-track"><div class="mini-fill" style="width:' + pct + '%;background:#22c55e"></div></div>' +
          '<div class="shop-card-actions"></div>';

        const btn = document.createElement('button');
        btn.className = 'btn btn-primary btn-sm';
        if (cur >= u.maxLevel) {
          btn.textContent = global.I18n.t('btnMax');
          btn.disabled = true;
        } else {
          btn.textContent = global.I18n.t('btnUpgrade', { p: price });
          btn.disabled = s.coins < price;
          btn.addEventListener('click', () => {
            if (global.SaveManager.upgradeHero(u.id)) {
              this._playUi('buy');
              this.showToast(global.I18n.t('upgradedMsg', { name: global.I18n.t(u.nameKey) }));
              this.renderArmory();
            } else {
              this._playUi('close');
            }
          });
        }
        card.querySelector('.shop-card-actions').appendChild(btn);
        container.appendChild(card);
      });

      // Permanent Cyber-Hound Companion & Full Military Ammo Pack right inside Upgrades tab (zero consumable bloat!)
      const p = global.GameData.SUPPLY_PRICES;
      const dogLv = s.cyberDogLevel || 1;
      const dogUpgCost = global.SaveManager.getCyberDogUpgradePrice();
      const pack = global.SaveManager.supplyPack();
      const packTotal = pack.items.reduce((sum, item) => sum + item.ammoPackSize, 0);
      const saving = pack.separate - pack.price;
      const extraCards = [
        {
          id: 'cyberDog', img: './assets/companion_dog.webp',
          name: lang === 'ru' ? 'Киберпёс' : 'Cyber-Hound',
          desc: s.hasCyberDog
            ? (lang === 'ru' ? 'Бежит рядом и кусает ближайшего зомби.' : 'Runs beside you and bites the nearest zombie.')
            : (lang === 'ru' ? 'Останется с тобой навсегда. Сам атакует ближайшего зомби.' : 'A permanent companion that attacks the nearest zombie.'),
          ownedForever: s.hasCyberDog, dogLevel: dogLv, dogUpgCost: dogUpgCost, price: p.cyberDog
        },
        {
          id: 'ammoPack', svg: this._icons.ammoPack,
          name: global.I18n.t('supplyAmmoPackName'),
          desc: (lang === 'ru' ? 'По пачке на оружие · Боезапас +' : 'One pack per weapon · Ammo +') + packTotal +
            (saving > 0 ? (lang === 'ru' ? ' · Экономия $' : ' · Save $') + saving : ''),
          ownedForever: false, price: pack.price
        }
      ];
      extraCards.forEach((it) => {
        if (it.id === 'ammoPack' && !pack.items.length) return;
        const card = document.createElement('div');
        card.className = 'shop-card' + (it.ownedForever ? ' equipped' : '');
        const art = it.img
          ? '<div class="shop-art-box portrait-box" style="height:84px"><img src="' + it.img + '" alt=""/></div>'
          : '<div class="shop-art-box">' + it.svg + '</div>';
        const tag = it.ownedForever ? ('<span class="shop-card-tag tag-equipped">' + global.I18n.t('lvlShort') + ' ' + it.dogLevel + '/5</span>') : '';
        card.innerHTML = art +
          '<div class="shop-card-top"><div class="shop-card-title">' + it.name + '</div>' + tag + '</div>' +
          '<p class="shop-card-desc">' + it.desc + '</p>' +
          '<div class="shop-card-actions"></div>';
        const act = card.querySelector('.shop-card-actions');
        const btn = document.createElement('button');
        if (it.id === 'cyberDog' && it.ownedForever) {
          btn.className = 'btn zd-btn ' + (it.dogLevel >= 5 ? 'zd-btn-green' : 'zd-btn-amber') + ' btn-sm';
          btn.textContent = it.dogLevel >= 5 ? global.I18n.t('btnMax') : global.I18n.t('btnUpgrade', { p: it.dogUpgCost });
          btn.disabled = it.dogLevel >= 5 || s.coins < it.dogUpgCost;
          btn.addEventListener('click', () => {
            if (global.SaveManager.buySupply('cyberDogUpgrade')) {
              this._playUi('buy');
              this.renderArmory();
            } else this._playUi('close');
          });
        } else {
          btn.className = 'btn zd-btn zd-btn-red btn-sm';
          btn.textContent = global.I18n.t('btnBuy', { p: '$' + it.price });
          btn.disabled = s.coins < it.price;
          btn.addEventListener('click', () => {
            if (global.SaveManager.buySupply(it.id)) {
              this._playUi('buy');
              this.showToast(global.I18n.t('purchasedMsg', { name: it.name }));
              this.renderArmory();
            } else this._playUi('close');
          });
        }
        act.appendChild(btn);
        container.appendChild(card);
      });
    },

    _renderAchieveTab(container) {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      global.GameData.ACHIEVEMENTS.forEach((a) => {
        const done = a.check(s);
        const claimed = !!s.claimedAchievements[a.id];
        const prog = a.progress(s);
        const pct = Math.min(100, Math.round((prog[0] / prog[1]) * 100));

        const card = document.createElement('div');
        card.className = 'shop-card' + (done && !claimed ? ' equipped' : '');
        card.innerHTML =
          '<div class="shop-card-top">' +
            '<div class="shop-card-title">' + (a.title[lang] || a.title.ru) + '</div>' +
            '<span class="shop-card-tag tag-gem">' + global.I18n.t('cashGain', { n: a.rewardCash }) + (a.rewardGems ? (' ' + global.I18n.t('gemGain', { n: a.rewardGems })) : '') + '</span>' +
          '</div>' +
          '<p class="shop-card-desc">' + (a.desc[lang] || a.desc.ru) + ' (' + prog[0] + '/' + prog[1] + ')</p>' +
          '<div class="mini-track"><div class="mini-fill" style="width:' + pct + '%;background:#facc15"></div></div>' +
          '<div class="shop-card-actions"></div>';

        const btn = document.createElement('button');
        btn.className = 'btn btn-sm ' + (claimed ? 'btn-ghost' : (done ? 'zd-btn zd-btn-amber' : 'btn-secondary'));
        btn.textContent = claimed ? global.I18n.t('btnClaimed') : global.I18n.t('btnClaim');
        btn.disabled = !done || claimed;
        btn.addEventListener('click', () => {
          if (global.SaveManager.claimAchievement(a.id)) {
            global.AudioEngine.playVictory();
            this.updateTopBar();
            this.renderArmory();
            this.showToast('+$' + a.rewardCash + '!');
          }
        });
        card.querySelector('.shop-card-actions').appendChild(btn);
        container.appendChild(card);
      });
    }
  });
})(window);
