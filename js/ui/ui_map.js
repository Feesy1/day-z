(function (global) {
  'use strict';

  // UI Module 3/5: 3-Chapter City World Map, Mission Pins, Briefing & Recommend Card
  const GameUI = global.GameUI = global.GameUI || {};
  // One two-colour stencil set for the map and its mission card.
  function marker(type) {
    const paths = {
      reach:'M4 20V4h10v4 M14 16v4H4 M9 12h13m-4-4 4 4-4 4',
      boss:'M5 15Q0 3 12 3t7 12l-3 2v4H8v-4z M8 10l2 2m4 0 2-2M12 19v2',
      defend:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11h8m-4-4v8',
      hunt_elites:'M9 4a9 9 0 1 0 6 0 M12 2v5M12 17v5M2 12h5m10 0h5M11 12h2',
      blackout_hold:'M13 2 5 14h6v8l8-12h-6z',
      purge_nests:'M12 2Q3 10 5 16a7 6 0 0 0 14 0q1-6-7-14ZM9 15l4-3v5',
      convoy:'M2 17V6h12v11H8 M14 9h4l4 5v3h-2 M5 15a2 2 0 1 0 .1 4H5a2 2 0 0 0 0-4 M18 15a2 2 0 1 0 .1 4H18a2 2 0 0 0 0-4',
      bio_retrieval:'M7 3h10 M9 3v7L4 19l1 2h14l1-2-5-9V3 M8 14h8',
      subway_train:'M6 17V5q0-2 2-2h8q2 0 2 2v12z M6 10h12 M9 14h.2m5.8 0h.2 M8 18l-3 4m11-4 3 4',
      endless:'M12 12C9 7 3 5 2 12s7 5 10 0 9-7 10 0-7 5-10 0',
      clear:'M5 20V3m0 1h14l-3 5 3 5H5'
    };
    return '<svg class="zd-pin-medallion" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[type]||paths.clear)+'"/></svg>';
  }
  Object.assign(GameUI, {
    // Returns ONLY the 1 Active Unlocked Story Stage of the current Day!
    getActiveDayMissions() {
      const dayNum = global.SaveManager.state.unlockedDay || 1;
      const stg = global.SaveManager.getDayStageState ? global.SaveManager.getDayStageState(dayNum) : null;
      return (stg && stg.activeMission) ? [stg.activeMission] : [];
    },

    _renderBriefStory(m, lang, lowWeapon) {
      const story = m.story[lang] || m.story.ru || '';
      const lines = story.split('\n').map(line => line.trim()).filter(Boolean);
      const objective = document.getElementById('brief-objective-pill');
      if (objective) {
        const task = lines.length > 1 ? lines[lines.length - 1] : '';
        objective.textContent = task.replace(/^(ЗАДАНИЕ|MISSION):\s*/i, '');
        objective.classList.toggle('hidden', !task);
      }

      const desc = document.getElementById('brief-story-text');
      if (!desc) return;
      if (lowWeapon) {
        const reserve = global.SaveManager.state.ammo[lowWeapon.id] || 0;
        const warning = lang === 'ru'
          ? (reserve ? 'Малый запас (' + reserve + ')' : 'Запас исчерпан') + '. Пополни в магазине оружия.'
          : (reserve ? 'Low ammo (' + reserve + ')' : 'Out of ammo') + '. Restock in the shop.';
        desc.textContent = (lowWeapon.name[lang] || lowWeapon.name.ru) + ' · ' + warning;
      } else {
        desc.textContent = (lines[0] || '').replace(/^(ЭТАП|STAGE) \d+:\s*/i, '');
      }
      desc.classList.toggle('hidden', !desc.textContent);
    },

    _populateRecommendCard(preferredRec) {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      // Buying a weapon or ammunition here can change the starting reserve.
      const m = this.activeBriefMission;
      const id = s.lastWeaponId;
      // The pier always starts with the pistol. Loaned weapons have their own reserve.
      const weapon = m?.story && !m.trialWeapon && m.missionId !== 'd1_m0' && s.equipped.includes(id)
        ? global.GameData.getWeaponStats(id) : null;
      const lowAmmo = weapon && !weapon.infiniteAmmo && (s.ammo[id] || 0) < 3 * weapon.magSize;
      if (m?.story) this._renderBriefStory(m, lang, lowAmmo ? weapon : null);
      let chosen = null;

      // Keep the offer stable after a refill so a second tap cannot buy a different item.
      if (lowAmmo || preferredRec?.kind === 'supply') {
        chosen = { kind: 'supply', id: 'ammoPack' };
      } else if (preferredRec && preferredRec.kind === 'weapon' && global.GameData.WEAPON_MAP[preferredRec.id] && !s.ownedWeapons[preferredRec.id] && global.GameData.WEAPON_MAP[preferredRec.id].currency !== 'crate') {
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
        const price = global.SaveManager.supplyPack().price;
        if (nameEl) nameEl.textContent = lang === 'ru' ? 'Боекомплект' : 'Ammo Crate';
        if (artEl) artEl.innerHTML = this._icons.ammoPack;
        if (priceEl) priceEl.textContent = '$' + price;
        if (buyBtn) buyBtn.textContent = lang === 'ru' ? 'КУПИТЬ' : 'BUY';
      }
    },

    _renderBriefLoadoutStrip() {
      // Removed per player feedback: keep mission briefing card crisp & uncluttered!
    },

    _setImgNoFlash(imgEl, url) {
      if (!imgEl || !url) return;
      if (imgEl.getAttribute('data-url') === url && imgEl.complete && imgEl.naturalWidth > 0) {
        imgEl.style.opacity = '1';
        return;
      }
      imgEl.setAttribute('data-url', url);
      imgEl.style.opacity = '0';
      imgEl.onload = () => { imgEl.style.opacity = '1'; };
      imgEl.onerror = () => { imgEl.style.opacity = '1'; };
      imgEl.src = url;
      if (imgEl.complete && imgEl.naturalWidth > 0) imgEl.style.opacity = '1';
    },

    openMissionBriefing(m) {
      document.getElementById('toast').classList.add('hidden');
      const lang = global.I18n.getLang();
      this.activeBriefMission = m;
      // The mission strip is also available while browsing an earlier district.
      if (this.currentScreen === 'journal' && m.chapterId && this.mapChapterId !== m.chapterId &&
          m.day === global.SaveManager.state.unlockedDay) {
        this.mapChapterId = m.chapterId;
        this.renderCityMap();
      }
      const biome = global.GameData.BIOMES[m.biome] || global.GameData.BIOMES.suburbs;
      const stgTitles = global.GameData.STAGE_TITLES[m.biome] || { ru: 'КРОВАВАЯ УЛИЦА', en: 'THE BLOOD STREET' };
      const locName = stgTitles[lang] || stgTitles.ru;

      global.GameRenderer.prepareMission(m);
      document.getElementById('brief-day-lbl').textContent = (lang === 'ru' ? 'ДЕНЬ ' : 'DAY ') + m.day + (m.stepTag ? ((lang === 'ru' ? ' • ЭТАП ' : ' • STAGE ') + m.stepTag) : '');
      document.getElementById('brief-time-lbl').textContent = m.timeStr || '07:30';
      const rawPrev = biome.preview || m.comicImg || './assets/bg_zd_street.jpg';
      const remPrev = (global.ArtRemaster && global.ArtRemaster.getPreviewUrl) ? global.ArtRemaster.getPreviewUrl(rawPrev) : rawPrev;
      this._setImgNoFlash(document.getElementById('brief-stage-img'), remPrev + (remPrev.indexOf('?') >= 0 ? '' : '?v=v51'));
      const locBadge = document.getElementById('brief-loc-badge');
      if (locBadge) {
        locBadge.textContent = locName;
        locBadge.classList.remove('hidden');
      }
      const storyHeading = m.storyTitle ? (m.storyTitle[lang] || m.storyTitle.ru) : locName;
      document.getElementById('brief-stage-title').textContent = storyHeading;

      // Visual Illustrated Free Weapon Trial Card (shows real gun art instead of dry text!)
      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) {
        const tw = m.trialWeapon ? global.GameData.WEAPON_MAP[m.trialWeapon] : null;
        if (tw) {
          const wName = (tw.name && (tw.name[lang] || tw.name.ru)) || tw.id;
          trialBanner.innerHTML =
            '<div class="zd-trial-art">' + this._weaponArt(tw.id) + '</div>' +
            '<div class="zd-trial-copy">' +
              '<span class="zd-trial-tag">' + (lang === 'ru' ? 'ВЫДАНО НА ЗАДАНИЕ' : 'ON LOAN FOR THIS MISSION') + '</span>' +
              '<strong class="zd-trial-name">' + wName + '</strong>' +
            '</div>';
          trialBanner.classList.remove('hidden');
        } else {
          trialBanner.innerHTML = '';
          trialBanner.classList.add('hidden');
        }
      }

      // Prefer a close-up from the in-game rig where the dossier has a matching portrait.
      const threatCard = document.getElementById('brief-threat-card');
      if (threatCard) {
        const dossiers = (global.GameData && global.GameData.THREAT_DOSSIERS) || {};
        const tInfo = m.threatId ? dossiers[m.threatId] : null;
        if (tInfo) {
          const hasPortrait = /^(scientist|raider|firefighter|screamer|hazmat|bucket|exploder|riot|tank)$/.test(m.threatId);
          const portrait = hasPortrait ? './assets/art_ref/ref_' + m.threatId + '/head.png' : tInfo.img;
          const image = document.getElementById('brief-threat-img');
          const spitter = m.threatId === 'spitter';
          const hound = m.threatId === 'hound_z';
          // Use the muzzle and collar rather than shrinking a full gallop
          // into a 39-pixel mobile portrait.
          image.style.objectFit = spitter || hound ? 'cover' : '';
          image.style.objectPosition = spitter ? 'center top' : hound ? 'left center' : '';
          this._setImgNoFlash(image, portrait + (hound ? '?v=v89' : spitter ? '?v=v80' : '?v=v66'));
          const tBdg = document.getElementById('brief-threat-badge');
          const tNm = document.getElementById('brief-threat-name');
          const tDs = document.getElementById('brief-threat-desc');
          if (tBdg) tBdg.textContent = m.isDebut
            ? (lang === 'ru' ? 'НОВАЯ УГРОЗА' : 'NEW THREAT')
            : (lang === 'ru' ? '⚠ ЦЕЛЬ СЕКТОРА' : '⚠ SECTOR THREAT');
          if (tNm) tNm.textContent = (tInfo.name && (tInfo.name[lang] || tInfo.name.ru)) || '';
          if (tDs) tDs.textContent = (tInfo.role && (tInfo.role[lang] || tInfo.role.ru)) || '';
          threatCard.classList.toggle('is-debut', !!m.isDebut);
          threatCard.classList.remove('hidden');
        } else {
          threatCard.classList.add('hidden');
        }
      }

      document.getElementById('brief-reward-row').classList.remove('hidden');
      document.getElementById('brief-reward-lbl').textContent = lang === 'ru' ? 'НАГРАДА' : 'TASK REWARD';
      document.getElementById('brief-reward-cash').textContent = String(m.reward);
      document.getElementById('brief-reward-gems').textContent = String(m.gems || 1);
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ! →' : 'FIGHT! →';

      this._populateRecommendCard(m.recommend);
      this._renderBriefLoadoutStrip();
      if (this.syncAdButtons) this.syncAdButtons();
      document.getElementById('modal-briefing').classList.remove('hidden');
      document.querySelectorAll('#modal-briefing, #modal-briefing .zd-brief-card, #modal-briefing .zd-brief-body').forEach(el => { el.scrollTop = 0; });
    },

    openTrainingBriefing() {
      const lang = global.I18n.getLang();
      this.activeBriefMission = { mode: 'training' };
      document.getElementById('brief-loc-badge')?.classList.add('hidden');
      document.getElementById('brief-story-text').classList.remove('hidden');
      const objPill = document.getElementById('brief-objective-pill');
      if (objPill) objPill.classList.add('hidden');
      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) { trialBanner.innerHTML = ''; trialBanner.classList.add('hidden'); }
      const threatCard = document.getElementById('brief-threat-card');
      if (threatCard) threatCard.classList.add('hidden');
      document.getElementById('brief-day-lbl').textContent = lang === 'ru' ? 'ПОЛИГОН ($)' : 'TRAINING GROUND';
      document.getElementById('brief-time-lbl').textContent = '';
      const trPrev = (global.ArtRemaster && global.ArtRemaster.getPreviewUrl) ? global.ArtRemaster.getPreviewUrl('./assets/bg_zd_street.jpg') : './assets/bg_zd_street.jpg?v=v51';
      this._setImgNoFlash(document.getElementById('brief-stage-img'), trPrev);
      document.getElementById('brief-stage-title').textContent = global.GameData.STAGE_TITLES.suburbs[lang];
      document.getElementById('brief-story-text').textContent = lang === 'ru'
        ? 'Тренируйся на волнах зомби. Все собранные монеты останутся у тебя.'
        : 'Practice against waves of zombies and keep every coin you collect.';
      document.getElementById('brief-reward-row').classList.add('hidden');
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ! →' : 'START! →';

      this._populateRecommendCard({ kind: 'weapon', id: 'uzi' });
      if (this.syncAdButtons) this.syncAdButtons();
      document.getElementById('modal-briefing').classList.remove('hidden');
      document.querySelectorAll('#modal-briefing, #modal-briefing .zd-brief-card, #modal-briefing .zd-brief-body').forEach(el => { el.scrollTop = 0; });
    },

    openEndlessBriefing() {
      const lang = global.I18n.getLang();
      const s = global.SaveManager.state;
      const chap = global.WorldMapRenderer ? global.WorldMapRenderer.getActiveChapter() : { biomes: ['suburbs'] };
      const previewBiome = global.GameData.BIOMES[chap.biomes[0]] || global.GameData.BIOMES.suburbs;
      this.activeBriefMission = { mode: 'endless' };
      const location = document.getElementById('brief-loc-badge');
      if (location) {
        location.textContent = lang === 'ru' ? 'СЛУЧАЙНАЯ ЛОКАЦИЯ' : 'RANDOM LOCATION';
        location.classList.remove('hidden');
      }
      document.getElementById('brief-story-text').classList.remove('hidden');
      const objPill = document.getElementById('brief-objective-pill');
      if (objPill) {
        objPill.textContent = (lang === 'ru' ? '★ ЛУЧШАЯ ВОЛНА ' : '★ BEST WAVE ') + (s.bestEndlessWave || 0);
        objPill.classList.toggle('hidden', !s.bestEndlessWave);
      }
      const trialBanner = document.getElementById('brief-trial-banner');
      if (trialBanner) { trialBanner.innerHTML = ''; trialBanner.classList.add('hidden'); }
      const threatCard = document.getElementById('brief-threat-card');
      if (threatCard) threatCard.classList.add('hidden');
      document.getElementById('brief-day-lbl').textContent = lang === 'ru' ? 'БЕСКОНЕЧНЫЙ РЕЖИМ' : 'ENDLESS SURVIVAL';
      document.getElementById('brief-time-lbl').textContent = lang === 'ru' ? '∞ ВОЛНЫ' : '∞ WAVES';
      const endRaw = previewBiome.preview || './assets/bg_zd_street.jpg';
      const endPrev = (global.ArtRemaster && global.ArtRemaster.getPreviewUrl) ? global.ArtRemaster.getPreviewUrl(endRaw) : (endRaw + '?v=v51');
      this._setImgNoFlash(document.getElementById('brief-stage-img'), endPrev);
      document.getElementById('brief-stage-title').textContent = lang === 'ru' ? 'ВЫЖИВАНИЕ • ВОЛНЫ ОРДЫ' : 'ENDLESS HORDE WAVES';
      document.getElementById('brief-story-text').textContent = lang === 'ru'
        ? 'С каждой волной орда сильнее. Держись как можно дольше. Все собранные монеты останутся у тебя.'
        : 'Each wave gets tougher. Hold out as long as you can and keep every coin you collect.';
      document.getElementById('brief-reward-row').classList.add('hidden');
      document.getElementById('btn-accept-mission').textContent = lang === 'ru' ? 'В БОЙ! →' : 'SURVIVE! →';

      this._populateRecommendCard({ kind: 'weapon', id: 'ak47' });
      this._renderBriefLoadoutStrip();
      if (this.syncAdButtons) this.syncAdButtons();
      document.getElementById('modal-briefing').classList.remove('hidden');
      document.querySelectorAll('#modal-briefing, #modal-briefing .zd-brief-card, #modal-briefing .zd-brief-body').forEach(el => { el.scrollTop = 0; });
    },

    renderCityMap() {
      global.Transmissions.refresh();
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      const dayNum = s.unlockedDay || 1;
      this.selectedDayIndex = dayNum - 1;

      const curChap = (global.GameData && global.GameData.getChapterForDay)
        ? global.GameData.getChapterForDay(dayNum)
        : { id: 1, minDay: 1, maxDay: 8, trainingPos: { x: 0.44, y: 0.50 }, endlessPos: { x: 0.56, y: 0.50 } };

      const newDay = s.seenRadarDay !== dayNum && !!global.WorldMapRenderer?.triggerRadarSweep;
      if (!this.mapChapterId || this.mapChapterId > curChap.id || newDay) {
        this.mapChapterId = curChap.id;
      }
      if (global.WorldMapRenderer) {
        global.WorldMapRenderer.activeChapterId = this.mapChapterId;
      }

      // Trigger Emerald-Green Holographic Radar Scan whenever a new Day is unveiled on the Map!
      if (newDay) {
        s.seenRadarDay = dayNum;
        global.SaveManager.save();
        global.WorldMapRenderer.triggerRadarSweep();
      }

      // Render Compact Bottom-Center City Region Switcher (District I / II / III — never covers top map!)
      const districtNumbers = ['I', 'II', 'III'];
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
          btn.setAttribute('aria-label', btn.textContent);
          btn.setAttribute('aria-pressed', String(ch.id === this.mapChapterId));
          btn.dataset.region = districtNumbers[ch.id - 1];
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!unlocked) {
              this._playUi('close');
              this.showToast(cname + (lang === 'ru' ? ' откроется на ' + ch.minDay + '-й день' : ' unlocks on day ' + ch.minDay));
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
      if (starArrow) starArrow.classList.toggle('hidden', !(global.SaveManager.hasUnclaimedDailyTask() || global.SaveManager.canClaimDaily()));

      const stageSt = global.SaveManager.getDayStageState
        ? global.SaveManager.getDayStageState(dayNum)
        : { all: [], total: 0, activeIdx: 0, activeMission: null, clearedCount: 0 };
      const ru = lang === 'ru';
      const replay = dayNum === global.GameData.DAYS.length && s.dayStars?.[dayNum] > 0;
      const stageName = replay ? (ru ? 'Повтор' : 'Replay') : (ru ? 'Этап' : 'Stage');
      const stage = stageName + ' ' + (stageSt.activeIdx + 1) + '/' + stageSt.total;
      if (this.touchVisible && stageSt.activeMission && this.mapChapterId === curChap.id) {
        global.GameRenderer.prepareMission(stageSt.activeMission);
      }

      const hintEl = document.getElementById('wmap-tasks-hint');
      if (hintEl) {
        hintEl.disabled = !stageSt.activeMission;
        const mission = stageSt.activeMission;
        const day = (ru ? 'День ' : 'Day ') + dayNum + '/' + global.GameData.DAYS.length;
        if (mission) {
          const region = this.mapChapterId === curChap.id ? ''
            : this.touchVisible ? (ru ? 'Район ' : 'Sector ') + districtNumbers[curChap.id - 1]
            : compactNames[curChap.id][lang];
          const progress = [day, stage, region].filter(Boolean).join(' · ');
          const name = mission.storyTitle?.[lang] || mission.storyTitle?.ru || global.GameData.STAGE_TITLES[mission.biome]?.[lang] || '';
          if (this.touchVisible) {
            const info = document.createElement('span');
            const chapter = document.createElement('small');
            const title = document.createElement('strong');
            const action = document.createElement('b');
            chapter.textContent = progress;
            title.textContent = name;
            action.textContent = ru ? 'К заданию →' : 'Briefing →';
            info.append(chapter, title);
            hintEl.replaceChildren(info, action);
          } else {
            hintEl.textContent = progress.toUpperCase() + '   /   ' + name + ' →';
          }
        } else {
          hintEl.textContent = day.toUpperCase() + (ru ? ' · Все этапы пройдены!' : ' · All stages cleared!');
        }
      }

      const sectorsLayer = document.getElementById('wmap-sectors-layer');
      if (!sectorsLayer) return;
      sectorsLayer.innerHTML = '';

      const vw = sectorsLayer.clientWidth || window.innerWidth || 1280;
      const vh = sectorsLayer.clientHeight || window.innerHeight || 720;
      const viewChap = global.WorldMapRenderer ? global.WorldMapRenderer.getActiveChapter() : curChap;

      // 1. Clean Sequential Unlock: ONLY display the 1 currently active Stage Pin on the City Map (ZERO ugly dashed lines, ZERO grey locked pins!)
      if (viewChap.id === curChap.id && stageSt.activeMission) {
        const m = stageSt.activeMission;
        const idx = stageSt.activeIdx;
        const pos = (global.WorldMapRenderer && global.WorldMapRenderer.getPointScreenPos)
          ? global.WorldMapRenderer.getPointScreenPos(m.mapX, m.mapY, vw, vh)
          : { x: m.mapX * vw, y: m.mapY * vh };

        let pinVariant = 'zd-pin-red';
        let subText = (lang === 'ru' ? 'ЗАЧИСТКА ×' : 'CLEAR ×') + m.target;
        if (m.type === 'boss') {

          pinVariant = 'zd-pin-red zd-pin-boss';
          subText = lang === 'ru' ? 'БОСС!' : 'BOSS!';
        } else if (m.type === 'reach') {

          pinVariant = 'zd-pin-evac';
          subText = (ru ? 'ПРОРЫВ ' : 'PUSH ') + m.meters + (ru ? ' М' : ' M');
        } else if (m.type === 'survive' || m.type === 'defend') {

          pinVariant = 'zd-pin-defend';
          subText = m.type === 'defend' ? (lang === 'ru' ? 'ГЕНЕРАТОР' : 'DEFEND') : (lang === 'ru' ? 'ОБОРОНА' : 'SURVIVE');
        } else if (m.type === 'purge_nests') {

          pinVariant = 'zd-pin-nest';
          subText = (lang === 'ru' ? 'КОКОНЫ ×' : 'NESTS ×') + (m.target || 3);
        } else if (m.type === 'hunt_elites') {

          pinVariant = 'zd-pin-elite';
          subText = (lang === 'ru' ? 'ОХОТА ×' : 'HUNT ×') + (m.target || 2);
        } else if (m.type === 'convoy') {

          pinVariant = 'zd-pin-evac';
          subText = (ru ? 'КОНВОЙ ' : 'CONVOY ') + m.meters + (ru ? ' М' : ' M');
        } else if (m.type === 'blackout_hold') {

          pinVariant = 'zd-pin-defend';
          subText = ru ? 'ТЕМНОТА' : 'BLACKOUT';
        } else if (m.type === 'blitz') {

          pinVariant = 'zd-pin-red';
          subText = (lang === 'ru' ? 'ШТУРМ ×' : 'BLITZ ×') + m.target;
        } else if (m.type === 'bio_retrieval') {

          pinVariant = 'zd-pin-evac';
          subText = (ru ? 'КЕЙСЫ ×' : 'CASES ×') + m.target;
        } else if (m.type === 'subway_train') {

          pinVariant = 'zd-pin-defend';
          subText = lang === 'ru' ? 'МЕТРО' : 'METRO';
        }
        if (['survive', 'defend', 'blackout_hold', 'subway_train'].includes(m.type)) {
          subText += ' ' + m.target + (lang === 'ru' ? ' С' : 'S');
        }

        const stepLbl = '<span class="zd-pin-step-badge">' + stage.toUpperCase() + '</span>';
        const trialTag = m.trialWeapon
          ? ('<span class="zd-pin-trial-tag">' + (lang === 'ru' ? 'ИСПЫТАНИЕ' : 'TRIAL') + '</span>')
          : '';

        const pin = document.createElement('button');
        pin.type = 'button';
        pin.dataset.missionId = m.missionId;
        pin.dataset.missionSlot = String(idx);
        pin.dataset.pinState = 'current';
        pin.setAttribute('aria-current', 'step');
        pin.setAttribute('aria-label', [m.storyTitle?.[lang], stage, subText].filter(Boolean).join(' · '));
        pin.className = 'zd-map-pin ' + pinVariant + ' zd-pin-current';
        pin.style.left = Math.round(pos.x) + 'px';
        pin.style.top = Math.round(pos.y) + 'px';
        pin.innerHTML =
          trialTag +
          stepLbl +
          '<div class="zd-pin-box">' + marker(m.type) + '</div>' +
          '<span class="zd-pin-sub">' + subText + '</span>';
        pin.addEventListener('click', (e) => {
          e.stopPropagation();
          this._playUi('tap');
          this.openMissionBriefing(m);
        });
        sectorsLayer.appendChild(pin);
      }

      // 2. Render Permanent Comic 'ВОЛНЫ • ФАРМ $' ENDLESS SURVIVAL Medallion on the City Map!
      if (dayNum >= 3 && viewChap.endlessPos) {
        const endPos = (global.WorldMapRenderer && global.WorldMapRenderer.getEndlessScreenPos)
          ? global.WorldMapRenderer.getEndlessScreenPos(vw, vh)
          : { x: vw * viewChap.endlessPos.x, y: vh * viewChap.endlessPos.y };

        const endPin = document.createElement('button');
        endPin.type = 'button';
        endPin.id = 'btn-pin-endless';
        endPin.className = 'zd-map-pin zd-pin-endless';
        endPin.style.left = Math.round(endPos.x) + 'px';
        endPin.style.top = Math.round(endPos.y) + 'px';
        endPin.title = lang === 'ru' ? 'Бесконечные волны (фарм монет с каждого зомби!)' : 'Endless Wave Survival (farm cash per zombie!)';
        endPin.innerHTML =
          '<div class="zd-pin-box">' + marker('endless') + '</div>' +
          '<span class="zd-pin-sub">' + (lang === 'ru' ? 'ВЫЖИВАНИЕ' : 'SURVIVAL') + '</span>';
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
