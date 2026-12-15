(function (global) {
  'use strict';

  // UI Module 4/5: Armory Workbench (Weapons, Training Camp, Supplies, Survivors & Achievements)
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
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
      if (brModal && !brModal.classList.contains('hidden')) this._renderBriefLoadoutStrip();
      this.showToast('+' + w.ammoPackSize + (lang === 'ru' ? ' ПАТРОНОВ (' : ' AMMO (') + (w.name[lang] || w.name.ru) + ')!');
      return true;
    },

    renderArmory() {
      const container = document.getElementById('armory-content');
      this.updateTopBar();
      container.classList.toggle('zd-weapons-split', this.armoryTab === 'weapons');
      const scroll = container.querySelector('.zd-shop-list')?.scrollTop || 0;
      const prevFilter = container.dataset.filter;
      container.innerHTML = '';
      container.dataset.filter = this.weaponFilter;

      if (this.armoryTab === 'supplies') this.armoryTab = 'upgrades';
      if (this.armoryTab === 'weapons') {
        this._renderWeaponsTab(container);
        if (prevFilter === this.weaponFilter) container.querySelector('.zd-shop-list').scrollTop = scroll;
      }
      else if (this.armoryTab === 'upgrades') this._renderUpgradesTab(container);
      else if (this.armoryTab === 'survivors') this._renderSurvivorsTab(container);
      else if (this.armoryTab === 'achieve') this._renderAchieveTab(container);
    },

    _buildSegmentsHtml(val, maxVal, nextVal) {
      const filled = Math.max(1, Math.min(10, Math.round((val / maxVal) * 10)));
      let nextFilled = filled;
      if (nextVal !== null && nextVal !== undefined && nextVal > val) {
        nextFilled = Math.min(10, Math.max(filled + 1, Math.round((nextVal / maxVal) * 10)));
      }
      let html = '<div class="zd-seg-bar">';
      for (let i = 0; i < 10; i++) {
        const cls = i < filled ? 'zd-seg filled' : (i < nextFilled ? 'zd-seg next-up' : 'zd-seg');
        html += '<span class="' + cls + '"></span>';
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
        const priceLabel = isGem ? global.I18n.t('gemPrice', { p: w.price }) : ('$' + w.price);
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
            document.querySelector('.zd-wrow.selected-row')?.focus({preventScroll:true});
          }
        });
        row.addEventListener('click', () => {
          this._playUi('tap');
          this.selectedWeaponId = w.id;
          this.renderArmory();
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
      const critPct = Math.round((0.08 + (stats.bonusCrit || 0) + (w.pierce > 2 ? 0.08 : 0)) * 100);
      const ammoStr = w.infiniteAmmo ? global.I18n.t('infinite') : ('×' + (s.ammo[w.id] || 0));
      const perkStr = lang === 'ru' ? (stats.perkLabelRu || '') : (stats.perkLabelEn || '');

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
        '<div class="zd-detail-preview">' + this._weaponArt(w.id, ownedLv || 1) + '</div>' +
        modsHtml +
        '<p class="zd-detail-desc">' + (w.desc[lang] || w.desc.ru) + '</p>' +
        '<div class="zd-seg-stats">' +
          '<div class="zd-seg-row"><span class="zd-seg-label lbl-pwr">' + global.I18n.t('statDmg') + '</span>' + this._buildSegmentsHtml(dmgVal, 440, dmgNxt) + '<b class="zd-seg-val">' + dmgVal + (dmgNxt ? ('→' + dmgNxt) : '') + '</b></div>' +
          '<div class="zd-seg-row"><span class="zd-seg-label lbl-rate">' + global.I18n.t('statRate') + '</span>' + this._buildSegmentsHtml(stats.fireRate, 15, nxtStats ? nxtStats.fireRate : null) + '<b class="zd-seg-val">' + stats.fireRate + '</b></div>' +
          '<div class="zd-seg-row"><span class="zd-seg-label lbl-crit">' + global.I18n.t('statCrit') + '</span>' + this._buildSegmentsHtml(critPct, 55, null) + '<b class="zd-seg-val">' + critPct + '%</b></div>' +
          (perkStr ? ('<div class="' + perkClass + '">' + perkStr + '</div>') : '') +
        '</div>' +
        '<div class="zd-ammo-strip">' +
          '<span class="zd-ammo-count">' + this._icons.bullets + ' ' + ammoStr + '</span>' +
          '<div id="zd-ammo-btn-slot"></div>' +
        '</div>' +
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
          upBtn.textContent = (lang === 'ru' ? '⬆ УЛУЧШИТЬ ($' : '⬆ UPGRADE ($') + stats.upgradeCost + ')';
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
          const reserveTxt = ew.infiniteAmmo ? '∞' : ('×' + (s.ammo[wid] || 0));
          sq.innerHTML =
            '<span class="sq-ammo-tag">' + reserveTxt + '</span>' +
            this._weaponArt(wid) +
            '<small>' + (ew.name[lang] || ew.name.ru) + '</small>' +
            (!ew.infiniteAmmo ? '<button type="button" class="slot-quick-ammo">+' + ew.ammoPackSize + ' ($' + ew.ammoPrice + ')</button>' : '');
          const qBtn = sq.querySelector('.slot-quick-ammo');
          if (qBtn) {
            qBtn.disabled = s.coins < ew.ammoPrice;
            qBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              this.quickBuyAmmo(wid);
            });
          }
          sq.addEventListener('click', () => {
            this._playUi('tap');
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
      const extraCards = [
        {
          id: 'cyberDog', img: './assets/companion_dog.png',
          name: lang === 'ru' ? 'Кибер-Пёс Напарник' : 'Cyber-Hound Companion',
          desc: s.hasCyberDog
            ? (lang === 'ru' ? ('Уровень ' + dogLv + '/5 — бегает рядом и рвёт зомби!') : ('Level ' + dogLv + '/5 — fights alongside you!'))
            : (lang === 'ru' ? 'Навсегда бегает рядом с тобой в бою и рвёт зомби!' : 'Permanently fights alongside you in every mission!'),
          ownedForever: s.hasCyberDog, dogLevel: dogLv, dogUpgCost: dogUpgCost, price: p.cyberDog
        },
        {
          id: 'ammoPack', svg: this._icons.ammoPack,
          name: global.I18n.t('supplyAmmoPackName'),
          desc: (lang === 'ru' ? 'По пачке для каждого предмета · ' : 'One refill per item · ') + pack.items.length + (lang === 'ru' ? ' шт. По отдельности $' : ' items. Separately $') + pack.separate,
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

    _renderSurvivorsTab(container) {
      const s = global.SaveManager.state;
      global.GameData.SURVIVORS.forEach((surv) => {
        const owned = s.ownedSurvivors.includes(surv.id);
        const selected = s.selectedSurvivor === surv.id;
        const card = document.createElement('div');
        card.className = 'shop-card spotlight-card' + (selected ? ' equipped' : '');
        const pills = [];
        if (surv.bonusHp) pills.push('<span class="surv-pill">' + global.I18n.t('pillHp', { n: surv.bonusHp }) + '</span>');
        if (surv.bonusDmg) pills.push('<span class="surv-pill">' + global.I18n.t('pillDmg', { n: Math.round(surv.bonusDmg * 100) }) + '</span>');
        if (surv.bonusCash) pills.push('<span class="surv-pill">' + global.I18n.t('pillCash', { n: Math.round(surv.bonusCash * 100) }) + '</span>');
        if (surv.bonusHeal) pills.push('<span class="surv-pill">' + global.I18n.t('pillHeal', { n: Math.round(surv.bonusHeal * 100) }) + '</span>');
        if (surv.bonusReload) pills.push('<span class="surv-pill">' + global.I18n.t('pillReload', { n: Math.round(surv.bonusReload * 100) }) + '</span>');
        card.innerHTML =
          '<div class="shop-art-box spotlight-box">' +
            '<div class="spotlight-beam"></div>' +
            '<div class="spotlight-pedestal"></div>' +
            '<img class="spotlight-body" src="' + surv.imgPath + '" alt=""/>' +
            '<img class="spotlight-bust" src="' + (surv.portraitPath || surv.imgPath) + '" alt=""/>' +
          '</div>' +
          '<div class="shop-card-top">' +
            '<div class="shop-card-title">' + global.I18n.t(surv.nameKey) + '</div>' +
            '<span class="shop-card-tag' + (selected ? ' tag-equipped' : '') + '">' + (selected ? global.I18n.t('btnSelected') : (owned ? global.I18n.t('ownedShort') : '$' + surv.price)) + '</span>' +
          '</div>' +
          '<div class="surv-stat-pills">' + pills.join('') + '</div>' +
          '<p class="shop-card-desc">' + global.I18n.t(surv.descKey) + '</p>' +
          '<div class="shop-card-actions"></div>';

        const btn = document.createElement('button');
        btn.className = 'btn zd-btn btn-sm ' + (selected ? 'zd-btn-green' : (owned ? 'zd-btn-steel' : 'zd-btn-red'));
        btn.textContent = selected ? global.I18n.t('btnSelected') : (owned ? global.I18n.t('btnSelect') : global.I18n.t('btnBuy', { p: '$' + surv.price }));
        btn.disabled = selected || (!owned && s.coins < surv.price);
        btn.addEventListener('click', () => {
          const wasOwned = owned;
          if (global.SaveManager.buyOrSelectSurvivor(surv.id).ok) {
            this._playUi(wasOwned ? 'equip' : 'buy');
            this.renderArmory();
          } else {
            this._playUi('close');
          }
        });
        card.querySelector('.shop-card-actions').appendChild(btn);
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
