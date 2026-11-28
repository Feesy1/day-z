(function (global) {
  'use strict';

  // UI Module 3/5: 3-Chapter City World Map, Mission Pins, Briefing & Recommend Card
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    // Returns ONLY the Uncleared Mandatory Red Story Pins of the current Day!
    getActiveDayMissions() {
      const dayNum = global.SaveManager.state.unlockedDay || 1;
      return global.SaveManager.getRemainingDayMissions(dayNum);
    },

    _populateRecommendCard(preferredRec) {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      let chosen = null;

      if (preferredRec && preferredRec.kind === 'weapon' && global.GameData.WEAPON_MAP[preferredRec.id] && !s.ownedWeapons[preferredRec.id] && global.GameData.WEAPON_MAP[preferredRec.id].currency !== 'crate') {
        chosen = preferredRec;
      } else {
        const order = ['deagle', 'uzi', 'katana', 'doublebarrel', 'mp5', 'ak47', 'm4laser', 'spas12', 'scar', 'flamer', 'sniper', 'minigun', 'rpg'];
        const nextW = order.find((wid) => !s.ownedWeapons[wid] && global.GameData.WEAPON_MAP[wid]);
        chosen = nextW ? { kind: 'weapon', id: nextW } : { kind: 'supply', id: 'ammoPack' };
      }
      this.activeRecItem = chosen;

      const nameEl = document.getElementById('brief-rec-name');
      const artEl = document.getElementById('brief-rec-art');
      const priceEl = document.getElementById('brief-rec-price');
      const buyBtn = document.getElementById('btn-rec-buy');

      if (chosen.kind === 'weapon') {
        const w = global.GameData.WEAPON_MAP[chosen.id];
        if (nameEl) nameEl.textContent = w.name[lang] || w.name.ru;
        if (artEl) artEl.innerHTML = this._weaponArt(w.id);
        const pStr = w.currency === 'gems' ? ('💎 ' + w.price) : ('$' + w.price);
        if (priceEl) priceEl.textContent = pStr;
        if (buyBtn) buyBtn.textContent = lang === 'ru' ? 'КУПИТЬ' : 'BUY';
      } else {
        const price = global.GameData.SUPPLY_PRICES.ammoPack;
        if (nameEl) nameEl.textContent = lang === 'ru' ? 'Боекомплект' : 'Ammo Crate';
        if (artEl) artEl.innerHTML = this._icons.ammoPack;
        if (priceEl) priceEl.textContent = '$' + price;
        if (buyBtn) buyBtn.textContent = lang === 'ru' ? 'КУПИТЬ' : 'BUY';
      }
    },

    _renderBriefLoadoutStrip() {
      // Removed per player feedback: keep mission briefing card crisp & uncluttered!
    },

    openMissionBriefing(m) {
      const lang = global.I18n.getLang();
      this.activeBriefMission = m;
      const biome = global.GameData.BIOMES[m.biome] || global.GameData.BIOMES.suburbs;
      const stgTitles = global.GameData.STAGE_TITLES[m.biome] || { ru: 'КРОВАВАЯ УЛИЦА', en: 'THE BLOOD STREET' };
      const locName = stgTitles[lang] || stgTitles.ru;

      document.getElementById('brief-day-lbl').textContent = (lang === 'ru' ? 'ДЕНЬ ' : 'DAY ') + m.day + (m.stepTag ? ((lang === 'ru' ? ' • ЭТАП ' : ' • STAGE ') + m.stepTag) : '');
      document.getElementById('brief-time-lbl').textContent = m.timeStr || '07:30';
      document.getElementById('brief-stage-img').src = (m.comicImg || biome.preview || './assets/bg_zd_street.jpg') + '?v=v35';
      const locBadge = document.getElementById('brief-loc-badge');
      if (locBadge) {
        locBadge.textContent = '📍 ' + locName;
        locBadge.classList.remove('hidden');
      }
      const expandBtn = document.getElementById('btn-expand-brief-comic');
      if (expandBtn) {
        expandBtn.textContent = lang === 'ru' ? '📖 КНИЖКА КОМИКСА' : '📖 OPEN COMIC BOOK';
        expandBtn.classList.remove('hidden');
      }
      const footComicBtn = document.getElementById('btn-brief-comic');
      if (footComicBtn) {
        footComicBtn.textContent = lang === 'ru' ? '📖 КОМИКС' : '📖 COMIC';
        footComicBtn.classList.remove('hidden');
      }
      const storyHeading = m.storyTitle ? (m.storyTitle[lang] || m.storyTitle.ru) : locName;
      document.getElementById('brief-stage-title').textContent = storyHeading;
      document.getElementById('brief-story-text').textContent = m.story[lang] || m.story.ru;

      // Populate Illustrated Mutant / Elite / Boss Spotlight Card!
      const threatCard = document.getElementById('brief-threat-card');
      const dossiers = (global.GameData && global.GameData.THREAT_DOSSIERS) || {};
      const tInfo = m.threatId ? dossiers[m.threatId] : null;
      if (threatCard && tInfo) {
        const isDebut = !!m.isDebut;
        threatCard.classList.toggle('is-debut', isDebut);
        threatCard.classList.remove('hidden');
        const tImg = document.getElementById('brief-threat-img');
        const tBadge = document.getElementById('brief-threat-badge');
        const tName = document.getElementById('brief-threat-name');
        const tDesc = document.getElementById('brief-threat-desc');
        if (tImg) tImg.src = tInfo.img + '?v=v32';
        if (tBadge) {
          tBadge.textContent = isDebut
            ? (lang === 'ru' ? '☣ НОВАЯ УГРОЗА' : '☣ NEW THREAT')
            : (lang === 'ru' ? '⚠ В ЭТОМ БОЮ' : '⚠ KEY THREAT');
        }
        if (tName) tName.textContent = tInfo.name[lang] || tInfo.name.ru;
        if (tDesc) tDesc.textContent = tInfo.role[lang] || tInfo.role.ru;
      } else if (threatCard) {
        threatCard.classList.add('hidden');
      }

      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) {
        const tw = m.trialWeapon ? global.GameData.WEAPON_MAP[m.trialWeapon] : null;
        if (tw) {
          trialBanner.textContent = lang === 'ru'
            ? ('★ ТЕСТ ОРУЖИЯ НА ЗАБЕГ: ' + (tw.name.ru || tw.id).toUpperCase() + ' (БЕСПЛАТНО!)')
            : ('★ FREE WEAPON TRIAL: ' + (tw.name.en || tw.id).toUpperCase());
          trialBanner.classList.remove('hidden');
        } else {
          trialBanner.classList.add('hidden');
        }
      }

      document.getElementById('brief-reward-row').classList.remove('hidden');
      document.getElementById('brief-reward-lbl').textContent = lang === 'ru' ? 'НАГРАДА ЗА ЗАДАНИЕ' : 'TASK REWARD';
      document.getElementById('brief-reward-cash').textContent = String(m.reward);
      document.getElementById('brief-reward-gems').textContent = String(m.gems || 1);
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ!' : 'FIGHT!';

      this._populateRecommendCard(m.recommend);
      this._renderBriefLoadoutStrip();
      document.getElementById('modal-briefing').classList.remove('hidden');
    },

    openTrainingBriefing() {
      const lang = global.I18n.getLang();
      this.activeBriefMission = { mode: 'training' };
      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) trialBanner.classList.add('hidden');
      const threatCard = document.getElementById('brief-threat-card');
      if (threatCard) threatCard.classList.add('hidden');
      const expandBtn = document.getElementById('btn-expand-brief-comic');
      if (expandBtn) expandBtn.classList.add('hidden');
      const footComicBtn = document.getElementById('btn-brief-comic');
      if (footComicBtn) footComicBtn.classList.add('hidden');
      document.getElementById('brief-day-lbl').textContent = lang === 'ru' ? 'ПОЛИГОН ($)' : 'TRAINING GROUND';
      document.getElementById('brief-time-lbl').textContent = '';
      document.getElementById('brief-stage-img').src = './assets/bg_zd_street.jpg';
      document.getElementById('brief-stage-title').textContent = lang === 'ru' ? 'КРОВАВАЯ УЛИЦА • ФАРМ' : 'THE BLOOD STREET';
      document.getElementById('brief-story-text').textContent = lang === 'ru'
        ? 'Свободный тир для заработка: уничтожай волны зомби на широкой улице и забирай все выбитые монеты себе!'
        : 'Open money-farming run: eliminate zombies and keep 100% of every coin you collect!';
      document.getElementById('brief-reward-row').classList.add('hidden');
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ!' : 'START!';

      this._populateRecommendCard({ kind: 'weapon', id: 'uzi' });
      document.getElementById('modal-briefing').classList.remove('hidden');
    },

    openEndlessBriefing() {
      const lang = global.I18n.getLang();
      const s = global.SaveManager.state;
      const chap = global.WorldMapRenderer ? global.WorldMapRenderer.getActiveChapter() : { biomes: ['suburbs'] };
      const previewBiome = global.GameData.BIOMES[chap.biomes[0]] || global.GameData.BIOMES.suburbs;
      this.activeBriefMission = { mode: 'endless' };
      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) {
        trialBanner.textContent = lang === 'ru'
          ? ('★ РЕКОРД ВЫЖИВАНИЯ: ВОЛНА ' + (s.bestEndlessWave || 0))
          : ('★ BEST ENDLESS RECORD: WAVE ' + (s.bestEndlessWave || 0));
        trialBanner.classList.remove('hidden');
      }
      const threatCard = document.getElementById('brief-threat-card');
      if (threatCard) threatCard.classList.add('hidden');
      const expandBtn = document.getElementById('btn-expand-brief-comic');
      if (expandBtn) expandBtn.classList.add('hidden');
      const footComicBtn = document.getElementById('btn-brief-comic');
      if (footComicBtn) footComicBtn.classList.add('hidden');
      document.getElementById('brief-day-lbl').textContent = lang === 'ru' ? 'БЕСКОНЕЧНЫЙ РЕЖИМ' : 'ENDLESS SURVIVAL';
      document.getElementById('brief-time-lbl').textContent = lang === 'ru' ? '∞ ВОЛНЫ' : '∞ WAVES';
      document.getElementById('brief-stage-img').src = previewBiome.preview || './assets/bg_zd_street.jpg';
      document.getElementById('brief-stage-title').textContent = lang === 'ru' ? 'ВЫЖИВАНИЕ • ВОЛНЫ ОРДЫ' : 'ENDLESS HORDE WAVES';
      document.getElementById('brief-story-text').textContent = lang === 'ru'
        ? 'Бесконечный штурм по всем открытым улицам города! С каждой волной орда сильнее, выходят мини-боссы и боссы, а всё собранное золото остаётся у тебя.'
        : 'Endless wave survival across your unlocked city districts! Survive escalating waves, mini-bosses, and keep all earned cash.';
      document.getElementById('brief-reward-row').classList.add('hidden');
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ!' : 'SURVIVE!';

      this._populateRecommendCard({ kind: 'weapon', id: 'ak47' });
      this._renderBriefLoadoutStrip();
      document.getElementById('modal-briefing').classList.remove('hidden');
    },

    renderCityMap() {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      const dayNum = s.unlockedDay || 1;
      this.selectedDayIndex = dayNum - 1;

      const curChap = (global.GameData && global.GameData.getChapterForDay)
        ? global.GameData.getChapterForDay(dayNum)
        : { id: 1, minDay: 1, maxDay: 8, trainingPos: { x: 0.44, y: 0.50 }, endlessPos: { x: 0.56, y: 0.50 } };

      if (!this.mapChapterId || this.mapChapterId > curChap.id) {
        this.mapChapterId = curChap.id;
      }
      if (global.WorldMapRenderer) {
        global.WorldMapRenderer.activeChapterId = this.mapChapterId;
      }

      // Trigger Emerald-Green Holographic Radar Scan whenever a new Day is unveiled on the Map!
      if (s.seenRadarDay !== dayNum && global.WorldMapRenderer && global.WorldMapRenderer.triggerRadarSweep) {
        s.seenRadarDay = dayNum;
        global.SaveManager.save();
        global.WorldMapRenderer.triggerRadarSweep();
      }

      // Render Compact Bottom-Center City Region Switcher (District I / II / III — never covers top map!)
      const compactNames = {
        1: { ru: 'I • Старый город', en: 'I • Old Town' },
        2: { ru: 'II • Промзона', en: 'II • Foundry' },
        3: { ru: 'III • Военный порт', en: 'III • Naval Port' }
      };
      const chapBar = document.getElementById('wmap-chapter-tabs');
      if (chapBar && global.GameData && global.GameData.CITY_CHAPTERS) {
        chapBar.innerHTML = '';
        global.GameData.CITY_CHAPTERS.forEach((ch) => {
          const unlocked = dayNum >= ch.minDay;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'wmap-chap-btn'
            + (ch.id === this.mapChapterId ? ' active' : '')
            + (!unlocked ? ' locked' : '');
          const cname = compactNames[ch.id] ? (compactNames[ch.id][lang] || compactNames[ch.id].ru) : (ch.title[lang] || ch.title.ru);
          btn.textContent = unlocked
            ? cname
            : ('🔒 ' + cname + (lang === 'ru' ? (' (Д' + ch.minDay + ')') : (' (D' + ch.minDay + ')')));
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!unlocked) {
              this._playUi('close');
              const msg = ch.id === 2
                ? 'Откроется на 9-й день: Сталелитейный завод и Заброшенное метро!'
                : 'Откроется на 19-й день: Военный порт и Био-купол карантина!';
              this.showToast(msg);
              return;
            }
            this._playUi('tap');
            this.mapChapterId = ch.id;
            if (global.WorldMapRenderer) {
              global.WorldMapRenderer.activeChapterId = ch.id;
              global.WorldMapRenderer.triggerRadarSweep();
            }
            this.renderCityMap();
          });
          chapBar.appendChild(btn);
        });
      }

      const starArrow = document.getElementById('daily-tasks-arrow');
      if (starArrow) starArrow.classList.toggle('hidden', !global.SaveManager.hasUnclaimedDailyTask());

      const stageSt = global.SaveManager.getDayStageState
        ? global.SaveManager.getDayStageState(dayNum)
        : { all: [], total: 0, activeIdx: 0, activeMission: null, clearedCount: 0 };
      const allDayMissions = stageSt.all;

      const hintEl = document.getElementById('wmap-tasks-hint');
      if (hintEl) {
        if (this.mapChapterId !== curChap.id) {
          hintEl.textContent = lang === 'ru'
            ? ('Просмотр открытого района • Текущие сюжетные задания ждут в Районе ' + curChap.id + ' (День ' + dayNum + ')')
            : ('Viewing sector • Current Day ' + dayNum + ' missions are in Sector ' + curChap.id);
        } else if (stageSt.activeMission) {
          const curTitle = stageSt.activeMission.storyTitle
            ? (stageSt.activeMission.storyTitle[lang] || stageSt.activeMission.storyTitle.ru)
            : '';
          hintEl.textContent = lang === 'ru'
            ? ('ДЕНЬ ' + dayNum + ' • ЭТАП ' + (stageSt.activeIdx + 1) + ' ИЗ ' + stageSt.total + ': «' + curTitle + '»')
            : ('DAY ' + dayNum + ' • STAGE ' + (stageSt.activeIdx + 1) + '/' + stageSt.total + ': ' + curTitle);
        } else {
          hintEl.textContent = lang === 'ru'
            ? ('ДЕНЬ ' + dayNum + ' • Все этапы пройдены!')
            : ('DAY ' + dayNum + ' • All stages cleared!');
        }
      }

      const sectorsLayer = document.getElementById('wmap-sectors-layer');
      if (!sectorsLayer) return;
      sectorsLayer.innerHTML = '';

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const viewChap = global.WorldMapRenderer ? global.WorldMapRenderer.getActiveChapter() : curChap;

      // 1. Render Sequential Story Route (Stage 1 -> Stage 2 -> Stage 3) with Active, Locked & Cleared Pins!
      if (viewChap.id === curChap.id && allDayMissions.length > 0) {
        const coords = allDayMissions.map((m) => (
          (global.WorldMapRenderer && global.WorldMapRenderer.getPointScreenPos)
            ? global.WorldMapRenderer.getPointScreenPos(m.mapX, m.mapY, vw, vh)
            : { x: m.mapX * vw, y: m.mapY * vh }
        ));

        if (coords.length > 1) {
          const svgNS = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(svgNS, 'svg');
          svg.setAttribute('class', 'wmap-route-svg');
          svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
          for (let ci = 0; ci < coords.length - 1; ci++) {
            const a = coords[ci], b = coords[ci + 1];
            const doneSeg = (stageSt.activeIdx === -1) || (ci < stageSt.activeIdx);
            const shadowLine = document.createElementNS(svgNS, 'line');
            shadowLine.setAttribute('x1', String(Math.round(a.x)));
            shadowLine.setAttribute('y1', String(Math.round(a.y)));
            shadowLine.setAttribute('x2', String(Math.round(b.x)));
            shadowLine.setAttribute('y2', String(Math.round(b.y)));
            shadowLine.setAttribute('stroke', 'rgba(5, 7, 12, 0.85)');
            shadowLine.setAttribute('stroke-width', '7');
            shadowLine.setAttribute('stroke-linecap', 'round');
            svg.appendChild(shadowLine);

            const line = document.createElementNS(svgNS, 'line');
            line.setAttribute('x1', String(Math.round(a.x)));
            line.setAttribute('y1', String(Math.round(a.y)));
            line.setAttribute('x2', String(Math.round(b.x)));
            line.setAttribute('y2', String(Math.round(b.y)));
            line.setAttribute('stroke', doneSeg ? '#4ade80' : '#facc15');
            line.setAttribute('stroke-width', '3.4');
            line.setAttribute('stroke-linecap', 'round');
            if (!doneSeg) line.setAttribute('stroke-dasharray', '9 8');
            svg.appendChild(line);
          }
          sectorsLayer.appendChild(svg);
        }

        allDayMissions.forEach((m, idx) => {
          const pos = coords[idx];
          const isCleared = global.SaveManager.isPinCleared(m.missionId);
          const isCurrent = (!isCleared && idx === stageSt.activeIdx);
          const isLocked = (!isCleared && !isCurrent);

          let pinSrc = './assets/pins/pin_clear.png';
          let pinVariant = 'zd-pin-red';
          let subText = lang === 'ru' ? 'ЗАЧИСТКА' : 'CLEAR';
          if (m.type === 'boss') {
            pinSrc = './assets/pins/pin_boss.png';
            pinVariant = 'zd-pin-red zd-pin-boss';
            subText = lang === 'ru' ? 'БОСС!' : 'BOSS!';
          } else if (m.type === 'reach') {
            pinSrc = './assets/pins/pin_evac.png';
            pinVariant = 'zd-pin-evac';
            subText = (lang === 'ru' ? 'ПРОРЫВ ' : 'EVAC ') + (m.meters || 40) + (lang === 'ru' ? 'М' : 'M');
          } else if (m.type === 'rescue') {
            pinSrc = './assets/pins/pin_evac.png';
            pinVariant = 'zd-pin-evac';
            subText = lang === 'ru' ? 'СПАСЕНИЕ' : 'RESCUE';
          } else if (m.type === 'survive' || m.type === 'defend') {
            pinSrc = './assets/pins/pin_defend.png';
            pinVariant = 'zd-pin-defend';
            subText = m.type === 'defend' ? (lang === 'ru' ? 'ГЕНЕРАТОР' : 'DEFEND') : (lang === 'ru' ? 'ОБОРОНА' : 'SURVIVE');
          } else if (m.type === 'purge_nests') {
            pinSrc = './assets/pins/pin_hive.png';
            pinVariant = 'zd-pin-nest';
            subText = (lang === 'ru' ? 'КОКОНЫ ×' : 'NESTS ×') + (m.target || 3);
          } else if (m.type === 'hunt_elites') {
            pinSrc = './assets/pins/pin_hunt.png';
            pinVariant = 'zd-pin-elite';
            subText = (lang === 'ru' ? 'ОХОТА ×' : 'HUNT ×') + (m.target || 2);
          } else if (m.type === 'convoy') {
            pinSrc = './assets/pins/pin_convoy.png';
            pinVariant = 'zd-pin-evac';
            subText = (lang === 'ru' ? 'КОНВОЙ ' : 'CONVOY ') + (m.meters || 45) + (lang === 'ru' ? 'М' : 'M');
          } else if (m.type === 'blackout_hold') {
            pinSrc = './assets/pins/pin_blackout.png';
            pinVariant = 'zd-pin-defend';
            subText = lang === 'ru' ? 'ЗАТМЕНИЕ' : 'BLACKOUT';
          } else if (m.type === 'blitz') {
            pinSrc = './assets/pins/pin_blitz.png';
            pinVariant = 'zd-pin-red';
            subText = lang === 'ru' ? 'ШТУРМ ОРДЫ' : 'BLITZ';
          } else if (m.type === 'bio_retrieval') {
            pinSrc = './assets/pins/pin_vaccine.png';
            pinVariant = 'zd-pin-evac';
            subText = (lang === 'ru' ? 'ВАКЦИНА ×' : 'VACCINE ×') + (m.target || 3);
          } else if (m.type === 'subway_train') {
            pinSrc = './assets/pins/pin_train.png';
            pinVariant = 'zd-pin-defend';
            subText = lang === 'ru' ? 'ПОЕЗД МЕТРО' : 'METRO TRAIN';
          }

          let stateClass = isCurrent ? ' zd-pin-current' : (isLocked ? ' zd-pin-locked' : ' zd-pin-cleared');
          let stepLbl = '';
          if (isCleared) {
            stepLbl = '<span class="zd-pin-step-badge">✓ ' + (lang === 'ru' ? ('ЭТАП ' + (idx + 1)) : ('STAGE ' + (idx + 1))) + '</span>';
          } else if (isLocked) {
            stepLbl = '<span class="zd-pin-step-badge">🔒 ' + (lang === 'ru' ? ('ЭТАП ' + (idx + 1) + '/' + allDayMissions.length) : ('STAGE ' + (idx + 1))) + '</span>';
          } else {
            stepLbl = '<span class="zd-pin-step-badge">🎯 ' + (lang === 'ru' ? ('ЭТАП ' + (idx + 1) + '/' + allDayMissions.length) : ('STAGE ' + (idx + 1))) + '</span>';
          }

          const trialTag = (isCurrent && m.trialWeapon)
            ? ('<span class="zd-pin-trial-tag">★ ' + (lang === 'ru' ? 'ТЕСТ СТВОЛА' : 'FREE GUN') + '</span>')
            : '';

          const pin = document.createElement('button');
          pin.type = 'button';
          pin.dataset.missionId = m.missionId;
          pin.dataset.missionSlot = String(idx);
          pin.dataset.pinState = isCurrent ? 'current' : (isLocked ? 'locked' : 'cleared');
          pin.className = 'zd-map-pin ' + pinVariant + stateClass;
          pin.style.left = Math.round(pos.x) + 'px';
          pin.style.top = Math.round(pos.y) + 'px';
          pin.innerHTML =
            trialTag +
            stepLbl +
            '<div class="zd-pin-box"><img class="zd-pin-medallion" src="' + pinSrc + '?v=v35" alt="" draggable="false" /></div>' +
            '<span class="zd-pin-sub">' + subText + '</span>';
          pin.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isLocked) {
              this._playUi('close');
              this.showToast(lang === 'ru'
                ? ('🔒 Сначала пройди Этап ' + (stageSt.activeIdx + 1) + ', чтобы продолжить сюжет дня!')
                : ('🔒 Complete Stage ' + (stageSt.activeIdx + 1) + ' first!'));
              return;
            }
            if (isCleared) {
              this._playUi('tap');
              if (stageSt.activeMission) {
                this.showToast(lang === 'ru'
                  ? ('✓ Этап ' + (idx + 1) + ' уже пройден! Открываю текущий Этап ' + (stageSt.activeIdx + 1) + '!')
                  : ('✓ Stage ' + (idx + 1) + ' cleared! Opening Stage ' + (stageSt.activeIdx + 1) + '!'));
                this.openMissionBriefing(stageSt.activeMission);
              }
              return;
            }
            this._playUi('tap');
            this.openMissionBriefing(m);
          });
          sectorsLayer.appendChild(pin);
        });
      }

      // 2. Render Permanent Comic 'ВОЛНЫ • ФАРМ $' ENDLESS SURVIVAL Medallion on the City Map!
      if (viewChap.endlessPos) {
        const endPos = (global.WorldMapRenderer && global.WorldMapRenderer.getPointScreenPos)
          ? global.WorldMapRenderer.getPointScreenPos(viewChap.endlessPos.x, viewChap.endlessPos.y, vw, vh)
          : { x: vw * viewChap.endlessPos.x, y: vh * viewChap.endlessPos.y };

        const endPin = document.createElement('button');
        endPin.type = 'button';
        endPin.id = 'btn-pin-endless';
        endPin.className = 'zd-map-pin zd-pin-endless';
        endPin.style.left = Math.round(endPos.x) + 'px';
        endPin.style.top = Math.round(endPos.y) + 'px';
        endPin.title = lang === 'ru' ? 'Бесконечные волны (фарм монет с каждого зомби!)' : 'Endless Wave Survival (farm cash per zombie!)';
        endPin.innerHTML =
          '<div class="zd-pin-box"><img class="zd-pin-medallion" src="./assets/pins/pin_waves.png?v=v32" alt="" draggable="false" /></div>' +
          '<span class="zd-pin-sub">' + (lang === 'ru' ? 'ВОЛНЫ ∞ • ФАРМ $' : 'WAVES ∞ • FARM $') + '</span>';
        endPin.addEventListener('click', (e) => {
          e.stopPropagation();
          this._playUi('tap');
          this.openEndlessBriefing();
        });
        sectorsLayer.appendChild(endPin);
      }
    }
  });
})(window);
