(function (global) {
  'use strict';

  // UI Module 5/5: Victory/Defeat Dossiers, Comic Cutscenes, Daily Tasks/Rewards, Slots & Pause
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    _ensureDefeatSaved() {
      if (!this.defeatSaved && this.lastResult && !this.lastResult.victory) {
        this.defeatSaved = true;
        global.GameEngine.finalizeDefeatSave(this.lastResult.salvaged || 0);
        this.updateTopBar();
      }
    },

    openComicCutscene(cfg, onContinue) {
      const modal = document.getElementById('modal-comic');
      if (!modal) {
        if (onContinue) onContinue();
        return;
      }
      const lang = global.I18n.getLang();
      const tagEl = document.getElementById('comic-strip-tag');
      const titleEl = document.getElementById('comic-strip-title');
      const img1 = document.getElementById('comic-panel-img-1');
      const img2 = document.getElementById('comic-panel-img-2');
      const cap1 = document.getElementById('comic-panel-cap-1');
      const cap2 = document.getElementById('comic-panel-cap-2');
      const btn = document.getElementById('btn-comic-continue');

      if (tagEl) tagEl.textContent = cfg.tag || (lang === 'ru' ? 'ДЕНЬ Z • ХРОНИКА' : 'Z-DAY • CHRONICLE');
      if (titleEl) titleEl.textContent = cfg.title || 'ЧАС Z';
      if (img1 && cfg.img1) img1.src = cfg.img1 + '?v=v23';
      if (img2 && cfg.img2) img2.src = cfg.img2 + '?v=v23';
      if (cap1) cap1.textContent = cfg.cap1 || '';
      if (cap2) cap2.textContent = cfg.cap2 || '';
      if (btn) btn.textContent = cfg.btnText || (lang === 'ru' ? 'В БОЙ! →' : 'CONTINUE →');

      this._comicContinueCb = onContinue || null;
      modal.classList.remove('hidden');
    },

    startPrologueSequence() {
      const lang = global.I18n.getLang();
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ЧАС НУЛЬ' : 'Z-DAY • ZERO HOUR',
        title: lang === 'ru' ? 'ОСАДА КАРАНТИННОГО МОСТА' : 'SIEGE OF THE QUARANTINE BRIDGE',
        img1: './assets/comics/panel_prologue_1.jpg',
        cap1: lang === 'ru'
          ? '00:04. Тысячи заражённых смели внешний периметр! Карантинный мост пылает под натиском бесконечной орды.'
          : '00:04. Thousands of infected overran the perimeter! The quarantine bridge burns under an endless horde.',
        img2: './assets/comics/panel_convoy.jpg',
        cap2: lang === 'ru'
          ? 'Алекс десантируется в штурмовом Экзо-Мехе с Миниганом «Вулкан» и Огнемётом, чтобы задержать прорыв ценой всего!'
          : 'Alex drops in a Heavy Combat Exo-Mech with Vulcan Minigun & Flamethrower to hold the bridge!',
        btnText: lang === 'ru' ? 'ПРИНЯТЬ УДАР ОРДЫ! →' : 'HOLD THE BRIDGE! →'
      }, () => {
        this.launchMission({ mode: 'prologue' });
      });
    },

    handlePrologueComplete() {
      const lang = global.I18n.getLang();
      this.mapChapterId = null;
      const hadAutoDaily = this._autoDailyShown;
      this._autoDailyShown = true;
      this.showScreen('journal');
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ДЕНЬ 1' : 'Z-DAY • DAY 1',
        title: lang === 'ru' ? 'ПОРАЖЕНИЕ НА МОСТУ' : 'FALL INTO THE ABYSS',
        img1: './assets/comics/panel_prologue_2.jpg',
        cap1: lang === 'ru'
          ? 'Чудовищный «Объект Z-0: Бегемот» оказался неуязвим для обычных пуль — одним сокрушительным ударом он разорвал Экзо-Мех и обрушил мост!'
          : 'The colossal Project Z-0 Behemoth shrugged off gunfire, ripping the Exo-Mech apart and collapsing the bridge!',
        img2: './assets/comics/panel_boss_vault.jpg',
        cap2: lang === 'ru'
          ? 'Течение вынесло тебя на берег Старого города лишь с табельным пистолетом (+1 500$ и +5 💎). Собери убойный арсенал за 30 дней и уничтожь Бегемота Z-0 в его логове!'
          : 'Washed ashore in Old Town with only your sidearm (+1,500$ & +5 Gems). Build an arsenal across 30 Days and slay Behemoth Z-0!',
        btnText: lang === 'ru' ? 'НАЧАТЬ ПУТЬ МЕСТИ →' : 'BEGIN DAY 1 →'
      }, () => {
        if (!hadAutoDaily && global.SaveManager.canClaimDaily()) {
          this.openDailyRewardModal();
        }
      });
    },

    _maybeShowChapterComic() {
      const s = global.SaveManager.state;
      if (!s.seenComics) s.seenComics = {};
      const lang = global.I18n.getLang();
      const dayNum = s.unlockedDay || 1;
      if (dayNum >= 19 && !s.seenComics.act3) {
        s.seenComics.act3 = true;
        global.SaveManager.save();
        this.openComicCutscene({
          tag: lang === 'ru' ? 'РАЙОН III ОТКРЫТ' : 'DISTRICT III UNLOCKED',
          title: lang === 'ru' ? 'ВОЕННЫЙ ПОРТ И КУПОЛ Z' : 'MILITARY PORT & BIO-DOME Z',
          img1: './assets/comics/panel_convoy.jpg',
          cap1: lang === 'ru'
            ? 'Бронеконвой прорвал блокаду промзоны! Впереди — затопленные доки и эпицентр заражения.'
            : 'The armored convoy broke through the industrial blockade into the Military Port!',
          img2: './assets/comics/panel_boss_vault.jpg',
          cap2: lang === 'ru'
            ? 'Под био-куполом пробудились Генерал Z и Титан Разлома. Готовь лучшие стволы к финальному штурму!'
            : 'General Z and the Breach Colossus await beneath the Bio-Dome!',
          btnText: lang === 'ru' ? 'К ЗАДАНИЯМ РАЙОНА III →' : 'ENTER DISTRICT III →'
        });
      } else if (dayNum >= 9 && !s.seenComics.act2) {
        s.seenComics.act2 = true;
        global.SaveManager.save();
        this.openComicCutscene({
          tag: lang === 'ru' ? 'РАЙОН II ОТКРЫТ' : 'DISTRICT II UNLOCKED',
          title: lang === 'ru' ? 'ПРОМЗОНА И МЕТРО' : 'FACTORY & SUBWAY',
          img1: './assets/comics/panel_convoy.jpg',
          cap1: lang === 'ru'
            ? 'Старый город зачищен! Наш отряд выдвигается через сталелитейный завод и тёмные ветки метро.'
            : 'Old Town cleared! Moving into the steelworks and dark subway tunnels.',
          img2: './assets/comics/panel_boss_vault.jpg',
          cap2: lang === 'ru'
            ? 'В туннелях замечены Сирены-Крикуньи, Гончие Чумы и обесточенные кварталы — держи наствольный фонарь наготове!'
            : 'Screamers, Plague Hounds, and blackout sectors reported ahead!',
          btnText: lang === 'ru' ? 'К ЗАДАНИЯМ РАЙОНА II →' : 'ENTER DISTRICT II →'
        });
      }
    },

    openDailyRewardModal() {
      const lang = global.I18n.getLang();
      const can = global.SaveManager.canClaimDaily();
      if (!can) {
        this.showToast(global.I18n.t('dailyAlready'));
        return;
      }
      const curIdx = Math.max(0, Math.min(4, global.SaveManager.state.dailyStreak || 0));
      const wrap = document.getElementById('daily-reward-cups');
      if (wrap) {
        wrap.innerHTML = '';
        global.SaveManager.DAILY_REWARDS.forEach((rw, idx) => {
          const box = document.createElement('div');
          box.className = 'zd-cup-item' + (idx === curIdx ? ' active-cup' : (idx < curIdx ? ' claimed-cup' : ''));
          const valStr = rw.gems ? ('💎 ' + rw.gems) : ('$ ' + rw.cash);
          box.innerHTML =
            '<div class="zd-cup-ico">' + this._icons.trophyCup + '</div>' +
            '<div class="zd-cup-val">' + valStr + '</div>';
          wrap.appendChild(box);
        });
      }
      const btn = document.getElementById('btn-claim-daily-modal');
      if (btn) btn.textContent = lang === 'ru' ? 'ЗАБРАТЬ' : 'REWARD';
      document.getElementById('modal-daily-reward').classList.remove('hidden');
    },

    openDailyTasksModal() {
      const s = global.SaveManager.state;
      global.SaveManager._ensureDailyTasksReset();
      const lang = global.I18n.getLang();
      const hEl = document.getElementById('dtasks-heading');
      if (hEl) hEl.textContent = lang === 'ru' ? 'ЕЖЕДНЕВНЫЕ ЗАДАНИЯ' : 'DAILY TASKS';
      const list = document.getElementById('daily-tasks-list');
      if (!list) return;
      list.innerHTML = '';

      global.SaveManager.DAILY_TASKS.forEach((t) => {
        const claimed = !!s.claimedDailyTasks[t.id];
        const cur = s.dailyKillsToday || 0;
        const done = cur >= t.target;
        const pct = Math.min(100, Math.floor((cur / t.target) * 100));

        const row = document.createElement('div');
        row.className = 'zd-dtask-row';
        const gemTag = t.rewardGems ? (' <span class="text-gem">+' + t.rewardGems + ' 💎</span>') : '';
        row.innerHTML =
          '<span class="zd-dtask-lbl">' + (t.title[lang] || t.title.ru) + ' <small>(' + Math.min(cur, t.target) + '/' + t.target + ')</small></span>' +
          '<span class="zd-dtask-reward">$ ' + t.rewardCash + gemTag + '</span>' +
          '<div class="zd-dtask-act"></div>';

        const act = row.querySelector('.zd-dtask-act');
        if (claimed) {
          act.innerHTML = '<span class="zd-dtask-pct done-pct">✓</span>';
        } else if (done) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'zd-dtask-claim-btn';
          btn.textContent = lang === 'ru' ? 'ЗАБРАТЬ' : 'REWARD';
          btn.addEventListener('click', () => {
            if (global.SaveManager.claimDailyTask(t.id)) {
              global.AudioEngine.playVictory();
              this.updateTopBar();
              this.renderCityMap();
              this.openDailyTasksModal();
              this.showToast(global.I18n.t('cashGain', { n: t.rewardCash }) + (t.rewardGems ? (' ' + global.I18n.t('gemGain', { n: t.rewardGems })) : '!'));
            }
          });
          act.appendChild(btn);
        } else {
          act.innerHTML = '<span class="zd-dtask-pct">' + pct + '%</span>';
        }
        list.appendChild(row);
      });

      document.getElementById('modal-daily-tasks').classList.remove('hidden');
    },

    openSlotsModal() {
      document.getElementById('slots-result-msg').textContent = global.I18n.t('slotsPrompt');
      document.getElementById('modal-slots').classList.remove('hidden');
    },

    _runSlotSpin(freeFromAd) {
      const res = global.SaveManager.spinSlots(freeFromAd);
      if (!res) {
        this.showToast(global.I18n.t('notEnoughMoney'));
        return;
      }
      const rEls = [0, 1, 2].map((i) => document.getElementById('slot-reel-' + i));
      const pool = [
        global.I18n.t('slotReelCash'),
        global.I18n.t('slotReelGem'),
        global.I18n.t('slotReelShd'),
        global.I18n.t('slotReelAir'),
        global.I18n.t('slotReelMed'),
        global.I18n.t('slotReelJackpot')
      ];
      let ticks = 0;
      const iv = setInterval(() => {
        ticks++;
        rEls.forEach((el, idx) => {
          if (el) el.textContent = ticks > 7 + idx * 3 ? res.reels[idx] : pool[Math.floor(Math.random() * pool.length)];
        });
        if (ticks >= 16) {
          clearInterval(iv);
          document.getElementById('slots-result-msg').textContent = res.label;
          global.AudioEngine.playVictory();
          this.updateTopBar();
          this.showToast(res.label);
        }
      }, 55);
    },

    openUpgradeModal(wid) {
      const s = global.SaveManager.state;
      const w = global.GameData.WEAPON_MAP[wid];
      const lv = s.ownedWeapons[wid] || 1;
      if (!w || lv >= 5) return;
      this.upgradeModalWeaponId = wid;
      const lang = global.I18n.getLang();
      const cur = global.GameData.getWeaponStats(wid, lv);
      const nxt = global.GameData.getWeaponStats(wid, lv + 1);
      const dmgCur = w.pellets > 1 ? cur.damage * w.pellets : cur.damage;
      const dmgNxt = w.pellets > 1 ? nxt.damage * w.pellets : nxt.damage;
      const critPct = Math.round((0.08 + (w.bonusCrit || 0) + (w.pierce > 2 ? 0.08 : 0)) * 100);
      const lvWord = global.I18n.t('lvlShort');

      document.getElementById('upg-modal-title').textContent = (w.name[lang] || w.name.ru).toUpperCase() + '  ' + lvWord + lv + ' ➜ ' + lvWord + (lv + 1);
      document.getElementById('upg-art-before').innerHTML = this._weaponArt(wid);
      document.getElementById('upg-art-after').innerHTML = this._weaponArt(wid);
      document.getElementById('upg-modal-bars').innerHTML =
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-pwr">' + global.I18n.t('statDmg') + '</span>' + this._buildSegmentsHtml(dmgCur, 310, dmgNxt) + '<b class="zd-seg-val">' + dmgCur + '→' + dmgNxt + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-rate">' + global.I18n.t('statRate') + '</span>' + this._buildSegmentsHtml(cur.fireRate, 15, nxt.fireRate) + '<b class="zd-seg-val">' + cur.fireRate + '→' + nxt.fireRate + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-crit">' + global.I18n.t('statCrit') + '</span>' + this._buildSegmentsHtml(critPct, 50, null) + '<b class="zd-seg-val">' + critPct + '%</b></div>';
      document.getElementById('upg-modal-cost').textContent = '$' + cur.upgradeCost;
      const btn = document.getElementById('btn-confirm-upgrade');
      btn.disabled = s.coins < cur.upgradeCost;
      btn.textContent = global.I18n.t('btnUpgrade', { p: cur.upgradeCost });
      document.getElementById('modal-upgrade').classList.remove('hidden');
    },

    _stopVictoryHeroAnim() {
      if (this._vicAnimRaf) {
        cancelAnimationFrame(this._vicAnimRaf);
        this._vicAnimRaf = null;
      }
    },

    _startVictoryHeroAnim(survId) {
      this._stopVictoryHeroAnim();
      const canvas = document.getElementById('vic-hero-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const cid = (survId || 'alex').replace('hero_', '').replace('_body', '');
      if (!this._vicPartCache) this._vicPartCache = {};
      if (!this._vicPartCache[cid]) {
        const entry = { loaded: 0 };
        ['head', 'torso', 'arm_full', 'thigh', 'shin'].forEach((p) => {
          const im = new Image();
          im.onload = () => { entry[p] = im; entry.loaded++; };
          im.src = './assets/parts/' + cid + '/' + p + '.png?v=zd2_v12';
        });
        this._vicPartCache[cid] = entry;
      }
      const parts = this._vicPartCache[cid];
      const save = global.SaveManager ? global.SaveManager.state : null;
      const wid = (save && save.lastWeaponId && save.ownedWeapons[save.lastWeaponId]) ? save.lastWeaponId : ((save && save.equipped && save.equipped[0]) || 'pistol');

      const drawPivotImg = (img, px, py, w, h, pivX, pivY, rot, dim) => {
        if (!img || !img.naturalWidth) return;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        if (dim) ctx.filter = 'brightness(0.76)';
        ctx.drawImage(img, -w * pivX, -h * pivY, w, h);
        ctx.restore();
      };

      const t0 = performance.now();
      const tick = (now) => {
        const vicModal = document.getElementById('modal-victory');
        if (!vicModal || vicModal.classList.contains('hidden')) {
          this._vicAnimRaf = null;
          return;
        }
        const t = (now - t0) * 0.001;
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // Soft natural ground shadow right beneath both sneakers (ZERO oval disc / pedestal circle!)
        const groundY = H - 28;
        ctx.save();
        ctx.translate(W * 0.48, groundY + 3);
        ctx.scale(1, 0.22);
        const shGrd = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
        shGrd.addColorStop(0, 'rgba(5, 7, 12, 0.58)');
        shGrd.addColorStop(0.65, 'rgba(5, 7, 12, 0.24)');
        shGrd.addColorStop(1, 'rgba(5, 7, 12, 0)');
        ctx.fillStyle = shGrd;
        ctx.beginPath();
        ctx.arc(0, 0, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (parts.loaded >= 5) {
          const groove = Math.sin(t * 2.8);
          const tap = Math.max(0, Math.sin(t * 5.6)); // Rhythmic chill sneaker toe-tap!
          const sc = 1.48;
          const cx = W * 0.47 + groove * 2.2;
          const pelvisY = groundY - 49 + Math.abs(groove) * 1.8;

          // Back Leg (athletic longer legs planted firmly on street)
          const hipBX = cx - 5.5 * sc, hipBY = pelvisY + 2;
          drawPivotImg(parts.thigh, hipBX, hipBY, 13.4 * sc, 23.0 * sc, 0.50, 0.20, -0.10, true);
          drawPivotImg(parts.shin, hipBX - 1.5, hipBY + 13.0 * sc, 16.8 * sc, 27.2 * sc, 0.40, 0.22, 0.04, true);

          // Relaxed weapon resting coolly over back shoulder / side
          const weapCanvas = (global.WeaponsArt && global.WeaponsArt.getCanvasTexture) ? global.WeaponsArt.getCanvasTexture(wid) : null;
          const shBX = cx + 8 * sc, shBY = pelvisY - 19 * sc;
          drawPivotImg(parts.arm_full, shBX, shBY, 24 * sc, 8.5 * sc, 0.12, 0.50, -0.48 + groove * 0.05, true);
          if (weapCanvas) {
            const ww = 64 * (wid === 'pistol' || wid === 'deagle' || wid === 'uzi' ? 0.82 : 1.12);
            const wh = ww * (weapCanvas.height / Math.max(1, weapCanvas.width));
            ctx.save();
            ctx.translate(shBX + 14 * sc, shBY - 7 * sc);
            ctx.rotate(-0.62 + groove * 0.06);
            ctx.drawImage(weapCanvas, -ww * 0.25, -wh * 0.55, ww, wh);
            ctx.restore();
          }

          // Front Leg (cool forward knee bend + rhythmic sneaker toe-tap on the beat!)
          const hipFX = cx + 4.8 * sc, hipFY = pelvisY + 2;
          drawPivotImg(parts.thigh, hipFX, hipFY, 13.4 * sc, 23.0 * sc, 0.50, 0.20, 0.14, false);
          drawPivotImg(parts.shin, hipFX + 2.2, hipFY + 13.0 * sc, 16.8 * sc, 27.2 * sc, 0.40, 0.22, -0.06 - tap * 0.20, false);

          // Torso & Head (relaxed upright groove + happy head nod)
          const torsoRot = groove * 0.035;
          drawPivotImg(parts.torso, cx, pelvisY + 4, 29 * sc, 33 * sc, 0.52, 0.88, torsoRot, false);
          const neckX = cx + 1 * sc + torsoRot * 20, neckY = pelvisY - 22 * sc;
          drawPivotImg(parts.head, neckX, neckY, 46 * sc * (parts.head.naturalWidth / Math.max(1, parts.head.naturalHeight)), 46 * sc, 0.58, 0.88, -0.04 + Math.sin(t * 2.8 - 0.5) * 0.065, false);

          // Front Arm resting relaxed down at hip/belt!
          const shFX = cx - 8.5 * sc, shFY = pelvisY - 18.5 * sc;
          drawPivotImg(parts.arm_full, shFX, shFY, 22 * sc, 8.5 * sc, 0.12, 0.50, 1.32 + groove * 0.05, false);

          // Floating comic chill whistle notes!
          ctx.font = '900 16px "Segoe UI", sans-serif';
          for (let n = 0; n < 2; n++) {
            const ph = (t * 0.55 + n * 0.5) % 1;
            const nx = cx + 38 + n * 14 + Math.sin(t * 3 + n) * 5;
            const ny = neckY - 28 - ph * 34;
            ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.92;
            ctx.fillStyle = '#07090d';
            ctx.fillText(n === 0 ? '♪' : '♫', nx + 1.5, ny + 1.5);
            ctx.fillStyle = '#fde047';
            ctx.fillText(n === 0 ? '♪' : '♫', nx, ny);
          }
          ctx.globalAlpha = 1;
        }
        this._vicAnimRaf = requestAnimationFrame(tick);
      };
      this._vicAnimRaf = requestAnimationFrame(tick);
    },

    openPause() {
      if (!global.GameEngine.active || global.GameEngine.ended) return;
      if (global.resetAllInputs) global.resetAllInputs();
      global.GameEngine.setPaused(true);
      document.getElementById('modal-pause').classList.remove('hidden');
    },

    closePause() {
      document.getElementById('modal-pause').classList.add('hidden');
      global.GameEngine.setPaused(false);
    },

    _animateCount(el, target, prefix, suffix) {
      if (!el) return;
      const start = performance.now();
      const dur = 480;
      const step = (now) => {
        const frac = Math.min(1, (now - start) / dur);
        const val = Math.round(target * (1 - Math.pow(1 - frac, 3)));
        el.textContent = (prefix || '') + val + (suffix || '');
        if (frac < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    showMissionResult(res) {
      this.lastResult = res;
      const lang = global.I18n.getLang();
      if (res.victory) {
        const surv = global.SaveManager.getSelectedSurvivor();
        const vicPort = document.getElementById('vic-hero-portrait');
        if (vicPort && surv) vicPort.src = surv.imgPath || surv.portraitPath;

        const remPins = global.SaveManager.getRemainingDayMissions(res.day).length;
        const titleEl = document.getElementById('victory-title');
        if (titleEl) {
          if (res.dayAdvanced || res.allCleared) {
            titleEl.textContent = (lang === 'ru' ? ('ДЕНЬ ' + res.day + ' ПОЛНОСТЬЮ ЗАЧИЩЕН!') : ('DAY ' + res.day + ' COMPLETE!'));
          } else {
            titleEl.textContent = (lang === 'ru'
              ? ('ДЕНЬ ' + res.day + ' • ОСТАЛОСЬ ТОЧЕК: ' + remPins)
              : ('DAY ' + res.day + ' • TASKS LEFT: ' + remPins));
          }
        }
        const nextLbl = document.getElementById('btn-vic-next-lbl');
        if (nextLbl) {
          if (res.dayAdvanced) {
            nextLbl.textContent = lang === 'ru' ? ('ПЕРЕЙТИ К ДНЮ ' + res.unlockedDay + ' →') : ('ADVANCE TO DAY ' + res.unlockedDay + ' →');
          } else {
            nextLbl.textContent = lang === 'ru' ? ('НА КАРТУ (ОСТАЛОСЬ: ' + remPins + ') →') : ('BACK TO MAP (' + remPins + ' LEFT) →');
          }
        }

        document.getElementById('victory-stars').textContent = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
        const rankEl = document.getElementById('victory-rank');
        if (rankEl) rankEl.textContent = res.rank || 'S';
        const hpPctEl = document.getElementById('vic-hp-pct');
        if (hpPctEl) hpPctEl.textContent = (res.hpPct !== undefined ? res.hpPct : 100) + '%';
        const timeEl = document.getElementById('vic-time');
        if (timeEl) {
          const sec = res.timeSec || 0;
          const mm = String(Math.floor(sec / 60)).padStart(2, '0');
          const ss = String(sec % 60).padStart(2, '0');
          timeEl.textContent = mm + ':' + ss;
        }
        this._animateCount(document.getElementById('vic-kills'), res.kills, '', '');
        const lootEl = document.getElementById('vic-loot');
        const bonusEl = document.getElementById('vic-bonus');
        const hpBonEl = document.getElementById('vic-hp-bonus');
        if (lootEl) lootEl.textContent = (lang === 'ru' ? 'Серии +' : 'Combos +$') + (res.loot || 0) + (lang === 'ru' ? '$' : '');
        if (bonusEl) bonusEl.textContent = '$' + (res.bonus || 0);
        if (hpBonEl) hpBonEl.textContent = (lang === 'ru' ? 'ОЗ +' : 'HP +$') + (res.hpBonus || 0) + (lang === 'ru' ? '$' : '');
        document.getElementById('vic-gems').textContent = global.I18n.t('gemGain', { n: res.gems || 0 });
        this._animateCount(document.getElementById('vic-total'), res.total, '$', '');
        this._startVictoryHeroAnim(surv ? surv.id : 'alex');

        document.getElementById('btn-vic-double').classList.remove('hidden');
        document.getElementById('modal-victory').classList.remove('hidden');
      } else {
        const defBadge = document.getElementById('defeat-badge');
        const defTitle = document.getElementById('defeat-title');
        if (res.mode === 'training') {
          if (defBadge) defBadge.textContent = lang === 'ru' ? 'ПОЛИГОН ЗАВЕРШЁН' : 'TRAINING FINISHED';
          if (defTitle) defTitle.textContent = lang === 'ru' ? ('ЗАРАБОТАНО +' + res.salvaged + '$!') : ('EARNED +$' + res.salvaged + '!');
        } else {
          if (defBadge) defBadge.textContent = global.I18n.t('defeatBadge');
          if (defTitle) defTitle.textContent = global.I18n.t('defeatTitle');
        }
        document.getElementById('def-kills').textContent = String(res.kills);
        document.getElementById('def-loot').textContent = '$' + res.salvaged;
        const waveRow = document.getElementById('def-wave-row');
        if (res.mode === 'endless') {
          waveRow.classList.remove('hidden');
          document.getElementById('def-wave').textContent = String(res.wave);
        } else {
          waveRow.classList.add('hidden');
        }
        document.getElementById('btn-def-revive').classList.toggle('hidden', !res.canRevive);
        document.getElementById('modal-defeat').classList.remove('hidden');
      }
      this.updateTopBar();
    }
  });
})(window);
