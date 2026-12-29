(function (global) {
  'use strict';

  // UI Module 2/5: In-Combat HUD, Weapon Slots, Boss Bar, Banners & Tactical Radio Queue
  const GameUI = global.GameUI = global.GameUI || {};
  // In portrait, health and the objective share a row. A short landscape
  // row also has to fit all four weapon slots.
  const compactBoss = global.matchMedia?.('(max-width: 389px), (orientation: landscape) and (max-width: 559px)');
  const reducedMotion = global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const playedTips = new Set();
  function killWord(n) {
    if (n % 100 >= 11 && n % 100 <= 14) return 'убийств';
    const digit = n % 10;
    return digit === 1 ? 'убийство' : digit >= 2 && digit <= 4 ? 'убийства' : 'убийств';
  }

  Object.assign(GameUI, {
    showRadio(sender, text, portrait) {
      const box = document.getElementById('hud-radio');
      if (!box) return;
      if (!box.classList.contains('hidden') && this._hudEl('hud-radio-text')?.textContent === text) return;
      const eng = global.GameEngine,now=eng.time;
      const tip=eng.mode==='campaign'&&portrait==='./assets/radio.svg';
      if(tip && (eng.isReplay || playedTips.has(text)))return;
      const occupied=Math.max(this._bannerVisibleUntil||0,tip?this._radioVisibleUntil||0:0);
      if (occupied>now) {
        if(!this._waitingCall || !tip)
          this._waitingCall={sender,text,portrait,at:occupied+.16};
        return;
      }
      this._waitingCall = null;
      const pEl = document.getElementById('hud-radio-port');
      const sEl = document.getElementById('hud-radio-sender');
      const tEl = document.getElementById('hud-radio-text');
      box.classList.toggle('tactical',tip);
      if(tip)playedTips.add(text);
      if (pEl && portrait) pEl.src = portrait;
      if (sEl) sEl.textContent = sender || (global.I18n.getLang() === 'ru' ? 'РАЦИЯ • ШТАБ' : 'RADIO • HQ');
      if (tEl) tEl.textContent = text || '';
      this._setHudHidden('hud-onboard-bar', true);
      box.classList.remove('hidden');
      this._radioVisibleUntil = now+Math.max(2.35,Math.min(4.5,text.length*.046+.6));
    },

    showBanner(text) {
      const el = document.getElementById('hud-banner');
      if (!el || (!el.classList.contains('hidden') && el.textContent === text)) return;
      if (global.GameEngine.isReplay && global.GameEngine.elapsed<.1) return;
      const radioBox = document.getElementById('hud-radio');
      if (radioBox && !radioBox.classList.contains('hidden')) {
        radioBox.classList.add('hidden');
      }
      this._setHudHidden('hud-onboard-bar', true);
      el.textContent = text;
      el.classList.remove('hidden');
      this._radioVisibleUntil = 0;
      this._bannerVisibleUntil = global.GameEngine.time + (text.length>22 ? 1.85 : 1.42);
    },

    // Use simulation time so a pause, a slow frame or a new attempt cannot
    // expire a call in the background or leave a stale message in the fight.
    _tickCaptions(eng) {
      if (this._bannerVisibleUntil && eng.time>=this._bannerVisibleUntil) {
        this._hudEl('hud-banner').classList.add('hidden');
        this._bannerVisibleUntil = 0;
      }
      if (this._radioVisibleUntil && eng.time>=this._radioVisibleUntil) {
        this._hudEl('hud-radio').classList.add('hidden');
        this._radioVisibleUntil = 0;
      }
      const pending=this._waitingCall;
      if (pending && eng.time>=pending.at && !this._bannerVisibleUntil) {
        this._waitingCall=null;
        if (eng.time-pending.at<1.6 && !eng._finish && !eng.getActiveBoss()) this.showRadio(pending.sender,pending.text,pending.portrait);
      }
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

    // Give the train warning the entire caption area, including on desktop.
    _updateBrakeHud(eng) {
      const cache = this._hudCache;
      const hud = this._hudEl('hud');
      const brake = eng.dayConfig?.type === 'subway_train' &&
        (eng.trainBrakeState === 'warn' || eng.trainBrakeState === 'brake') ? eng.trainBrakeState : '';
      if (cache.brake !== brake) {
        hud.dataset.brake = brake;
        // Let existing message timers expire normally while the warning is up.
        for (const id of ['.field-captions', 'hud-radio']) {
          const el = this._hudEl(id);
          if (el) el.style.visibility = brake ? 'hidden' : '';
        }

        cache.brake = brake;
      }
      // Move the result to the day line so the flight path is always visible.
      const done = brake === 'brake' && (eng._trainDodgeRewardedThisBrake || eng._trainCleared);
      if (cache.railDone !== done) {
        hud.classList.toggle('rail-safe', !!done);
        cache.railDone = done;
      }
      if (brake && !done) {
        const ru = global.I18n.getLang() === 'ru';
        const now = brake === 'brake' || eng.trainBrakeTimer <= .24;
        const cue = this.touchVisible ? global.I18n.t(now ? 'phoneBrakeNow' : 'phoneBrakeWarn') :
          now ? (ru ? 'Shift  ·  Рывок!' : 'Shift  ·  Dash!') : (ru ? 'Торможение  ·  Приготовь Shift' : 'Braking  ·  Ready Shift');
        this._setHudTxt('phone-brake-text', cue);
      }
      if (brake === 'warn') {
        this._setHudWidth('brake-progress', Math.round(100 * Math.max(0, Math.min(1, eng.trainBrakeTimer / (eng.rail?.schedule.warn||1.45)))) + '%');
      }
    },

    // The active-reload window may be shorter than a throttled HUD tick.
    updateTouchMeters(eng, p) {
      const cache = this._hudCache;
      const hud = this._hudEl('hud');
      if (cache.heading !== p.facing) {
        hud.dataset.heading = p.facing < 0 ? 'left' : 'right';
        cache.heading = p.facing;
      }
      const dash = Math.round(100 * Math.max(0, 1 - p.dashCdTimer / (p.dashCooldown || 2.4)));
      if (cache.dash !== dash) {
        global.MobileControls.setDial(this._hudEl('dash-dial'), dash);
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
        global.MobileControls.setDial(this._hudEl('reload-dial'), dial);
        cache.dial = dial;
      }
    },

    // Aim and turn prompts must follow the simulation even between HUD refreshes.
    _updatePierHud(eng, p) {
      const shells = p.activeWeaponId==='doublebarrel' ? p.mags.doublebarrel : -1;
      const ru = global.I18n.getLang()==='ru';
      const label = shells>=0 ? (ru ? 'ОБРЕЗ' : 'SAWED-OFF') : (ru ? 'ПРИЧАЛ 04' : 'PIER 04');
      const short = global.Shore.hint(eng,this.touchVisible,ru);
      const hint = short || (eng.shore.phase==='fight' ? (ru?'Держи дистанцию':'Keep your distance') :
        eng.shore.answerAt!=null ? (ru?'Сигнал подан':'Beacon lit') :
        (ru?'К огням  →':'To the lights  →'));
      const hud = this._hudEl('hud').dataset;
      if (hud.shells !== String(shells)) hud.shells = String(shells);
      if (hud.beat !== eng.shore.beat) hud.beat = eng.shore.beat;
      const cue = eng.shore.turn<0 ? 'turn' : eng.shore.turn>0 ? 'right' :
        eng.shore.focus || eng.shore.ready ? 'aim' : '';
      if (hud.cue !== cue) hud.cue = cue;
      this._setHudTxt('hud-day-label', label);
      this._setHudTxt('hud-objective-text', hint);
    },

    _salvage(eng) {
      const q=eng.fieldKit;
      const C=this._hudCache;
      const visible=!!q && (!eng.shore||q.wave>0||q.box) && !!(q.upcoming||q.box||q.charge||q.plate||eng.time-q.last<2.18);
      this._setHudHidden('hud-salvage',!visible);
      const row=this._hudEl('hud');
      if(visible!==C.hasSalvage){
        row.classList.toggle('with-salvage',visible);
        C.hasSalvage=visible;
      }
      if(!visible)return;
      const kit=global.Trophies,ru=global.I18n.getLang()==='ru';
      const fresh=eng.time-q.last<1.85&&q.claim;
      const level=eng.time-q.promotion<2.6;
      const wave=q.upcoming&&!eng.bossSpawned&&!q.banked;
      const box=q.box,field=box?.mod;
      const choice=field&&this.touchVisible;
      const tip=eng.range?(ru?'Тест':'Test'):choice?kit.label(field,ru)+' ×'+kit.charge(q,box)+' →':
        level?(ru?'Ранг ':'Rank ')+q.rank:
        field?kit.label(field,ru):
        fresh?.core?(ru?'Ядро':'Core'):
        fresh&&!fresh.kind?(ru?'Детали':'Parts'):
        fresh?.kind?kit.label(fresh.kind,ru):
        wave?(ru?'Волна ':'Wave ')+(q.wave+1):
        (ru?'Ранг ':'Rank ')+q.rank;
      this._setHudTxt('hud-salvage-title',tip);
      this._setHudHidden('hud-salvage-back',!choice||box.solo);
      this._setHudHidden('hud-kit-pair',!choice||box.solo);
      if(choice&&!box.solo){
        const back=box.alt||'plate';
        this._setHudTxt('hud-salvage-back','← '+kit.label(back,ru)+' ×'+kit.charge(q,box,back));
        this._setHudTxt('hud-back-count',String(kit.charge(q,box,back)));
        this._setHudTxt('hud-front-count',String(kit.charge(q,box)));
        if(C.kitFront!==field){
          C.kitFront=field;
          const path=this._hudEl('hud-front-mark');
          path.setAttribute('d',global.TrophyPass.symbols[field]);
          path.parentElement.parentElement.style.color=kit.colors[field];
        }
        if(C.kitBack!==back){
          C.kitBack=back;
          const path=this._hudEl('hud-back-mark');
          path.setAttribute('d',global.TrophyPass.symbols[back]);
          path.parentElement.parentElement.style.color=kit.colors[back];
          this._hudEl('hud-salvage-back').style.color=kit.colors[back];
        }
      }
      const tint=choice?kit.colors[field]:'';
      if(C.kitTint!==tint){
        C.kitTint=tint;
        this._hudEl('hud-salvage-title').style.color=tint;
      }
      this._setHudHidden('hud-module',!!choice||!q.charge);
      this._setHudHidden('hud-plate',!!choice||!q.plate);
      if(q.mod&&C.module!==q.mod){
        this._hudEl('hud-module-symbol').setAttribute('d',global.TrophyPass.symbols[q.mod]);
        this._hudEl('hud-module').style.color=kit.colors[q.mod];
        C.module=q.mod;
      }
      const bar=wave&&!level&&!field?kit.colors[q.upcoming.mod]:kit.colors[field]||'#ffcb6b';
      if(C.salvageBar!==bar){
        this._hudEl('hud-salvage-bar').style.backgroundColor=bar;
        C.salvageBar=bar;
      }
      this._setHudTxt('hud-charges',String(q.charge));
      this._setHudTxt('hud-plates',String(q.plate));
      const m=kit.levels,q0=m[q.rank-1];
      const value=field?Math.max(0,1-(eng.time-box.at)/5.8):wave&&!level?Math.min(1,q.score/q.goal):
        q.rank>=m.length?1:(q.parts-q0)/(m[q.rank]-q0);
      this._setHudWidth('hud-salvage-bar',Math.round(100*value)+'%');
    },

    updateHud(forceRebuild) {
      const eng = global.GameEngine;
      const p = eng.player;
      if (!p) return;

      this._hudTick++;
      if (forceRebuild || !this._hudCache) this._hudCache = {};
      this._tickCaptions(eng);
      this._updateBrakeHud(eng);
      if (this.touchVisible) this.updateTouchMeters(eng, p);
      if (eng.shore && !eng.atExit) this._updatePierHud(eng, p);
      const hudStride = global.__IS_MOBILE_DEVICE__ ? 4 : 3;
      // A paired hatch can open one second after the last kill. Never
      // postpone a direction change until the next routine ammo update.
      const grid=eng.generator?.dynamo?.phase;
      const hatch=grid==='live'?eng.generator.short?.h:null;
      const changed=this._gridPhase!==grid||this._hatch!==hatch;
      this._gridPhase=grid;this._hatch=hatch;
      if (!changed && !forceRebuild && !eng._finish && this._hudTick % hudStride !== 0 && document.body.dataset.lesson === (eng.shore?.phase || '')) return;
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
      this._salvage(eng);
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

      if (eng.combo >= 2 && !eng.firstRun) {
        this._setHudHidden('hud-combo-wrap', false);
        this._setHudTxt('hud-combo', String(eng.combo));
        this._setHudWidth('chain-progress', Math.min(100, Math.max(0, Math.ceil(eng.comboTimer * 25))) + '%');
        // Keep the payout next to the streak, away from enemy heads and
        // the emergency brake signal. Two awards on one frame are summed.
        let reward=0;
        for (const text of eng.texts) if (text.kind==='comboCash') reward+=text.amount||0;
        this._setHudTxt('combo-reward',reward ? '+$'+reward : '');
        if (eng.combo !== this._lastComboShown) {
          this._lastComboShown = eng.combo;
          // Only the number reacts. The panel and the brake warning never
          // expand into each other, even for rapid multi-kills at the edge.
          if (!reducedMotion?.matches) {
            this._streakPulse?.cancel();
            this._streakPulse = this._hudEl('hud-combo')?.animate?.(
              [{transform:'scale(1.13)',color:'#ffefae'}, {transform:'scale(1)'}],
              {duration:166,easing:'ease-out'}
            );
          }
        }
      } else {
        this._lastComboShown = 0;
        this._setHudHidden('hud-combo-wrap', true);
      }

      const buffs=global.PropsSystem;
      if (buffs) {
        const timers=[buffs.shieldTimer,buffs.dmgBoostTimer,buffs.speedTimer,p.overdriveTimer];
        const ids=['guard','power','haste','special'];
        this._setHudHidden('hud-boost-wrap', !timers.some(t=>t>0));
        for (let i=0;i<ids.length;i++) {
          const id='hud-effect-'+ids[i];
          this._setHudHidden(id,!(timers[i]>0));
          if (timers[i]>0)this._setHudTxt(id+'-time',String(Math.ceil(timers[i])));
        }
      }

      const lang = global.I18n.getLang();
      const ru = lang === 'ru';
      const missionHud = !!eng.survival || eng.mode === 'campaign' && !eng.shore && eng.biomeKey !== 'art_test';
      let objectiveAlert = false;
      let duelCue = null;
      let regroup = '';
      let cargo = '',cargoLabel = '';
      let dTxt = '';
      let oTxt = '';
      let pPct = 0;

      if(eng.travelling){
        const note=global.Journey.hud(eng,ru);
        dTxt=note.lead;oTxt=note.goal;pPct=note.pct;objectiveAlert=!!note.alert;
      }else if(eng.journey?.approach && !eng.bossSpawned){
        const note=global.BossEntry.hud(eng,ru);
        dTxt=note.lead;oTxt=note.goal;pPct=note.pct;objectiveAlert=!!note.alert;
      }else if(eng.journey?.roof){
        const note=global.RoofRun.hud(eng,eng.journey,ru);
        dTxt=note.lead;oTxt=note.goal;pPct=note.pct;objectiveAlert=note.alert;
      }else if(eng.journey?.push){
        const note=global.Breakthrough.hud(eng,ru);
        dTxt=note.lead;oTxt=note.goal;pPct=note.pct;objectiveAlert=!!note.alert;
      }else if (eng.mode === 'prologue') {
        dTxt = lang === 'ru' ? 'ЧАС Z • ПРОЛОГ' : 'HOUR Z • PROLOGUE';
        const left = Math.max(0, Math.ceil(33.5 - eng.elapsed));
        oTxt = (lang === 'ru' ? 'Рубеж: ' : 'Hold: ') + left + (lang === 'ru' ? ' сек' : 's');
        pPct = Math.min(100, Math.round((eng.elapsed / 33.5) * 100));
      } else if (eng.mode === 'training') {
        dTxt = lang === 'ru' ? 'ПОЛИГОН ($)' : 'TRAINING ($)';
        oTxt = (lang === 'ru' ? 'Убито: ' : 'Kills: ') + eng.kills + ' (+$' + eng.lootCash + ')';
        pPct = 100;
      } else if (eng.mode === 'endless') {
        const active=eng.getActiveBoss();
        if(active?.duel) {
          duelCue=global.DuelPass.hud(eng,active,ru);
          dTxt=duelCue.who;
          oTxt=duelCue.action;
          pPct=duelCue.pct;
        } else {
          const note=global.Survival.hud(eng,ru);
          oTxt=note.text;
          pPct=note.progress;
          regroup=note.regroup||'';
        }
      } else if (eng.dayConfig) {
        const cfg = eng.dayConfig;
        const artBid = global.ArtTestLocation && global.ArtTestLocation._biomeId;
        const artTag = artBid === 'street_night'
          ? 'ART TEST • УЛИЦА'
          : (artBid === 'factory_furnace' ? 'ART TEST • ЗАВОД' : 'ART TEST • A-3');
        dTxt = eng.biomeKey === 'art_test' ? artTag : (global.I18n.t('dayPrefix') + ' ' + cfg.day);
        if (eng.journey?.patrol) dTxt=(ru?'Дозор ':'Patrol ')+eng.journey.patrol;
        if (cfg.type === 'kills' || cfg.type === 'blitz') {
          if (eng.blitz && eng.time-eng.blitz.bumpAt<.85 && eng.blitz.depth>1)
            dTxt=(ru?'Сбито ×':'Impact ×')+eng.blitz.depth;
          const label = cfg.type === 'blitz' ? (ru ? 'Орда' : 'Horde') : (ru ? 'Зомби' : 'Zombies');
          oTxt = label + ' ' + Math.min(eng.kills, cfg.target) + '/' + cfg.target;
          pPct = Math.min(100, Math.round((eng.kills / cfg.target) * 100));
        } else if (cfg.type === 'survive' || cfg.type === 'blackout_hold' || cfg.type === 'subway_train') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          if (eng.night && eng.blackoutTimer>0) {
            const n=eng.night;
            dTxt=n.flare
              ? (ru ? 'Факел · ' : 'Flare · ')+Math.ceil(n.flare.life)+(ru ? ' с' : 's')
              : (ru ? 'В луче ' : 'In beam ')+n.hits+'/'+n.goal;
          }
          if(eng.rail) {
            const r=eng.rail;
            if(r.arc && !r.arc.spent) dTxt=Math.abs(p.x-r.arc.x)<r.arc.radius+15 ?
              (ru?'Уйди из зоны':'Move clear') : (ru?'Вне разряда':'Clear of arc');
            else if(r.arc?.parried) dTxt=ru?'Отражено':'Reflected';
            else if(eng.time-r.hitAt<1.17) dTxt=ru?'Сбиты с ног':'Knockdown';
            else if(r.car?.age<=2.1)dTxt=r.car.side>0 ? (ru?'С крыши справа':'Right roof') : (ru?'С крыши слева':'Left roof');
          }
          const mm = String(Math.floor(left / 60)).padStart(2, '0');
          const ss = String(left % 60).padStart(2, '0');
          oTxt = (ru ? 'Выживи ' : 'Survive ') + mm + ':' + ss;
          if(eng.rail && cfg.day===3 && eng.elapsed>5.28 && !eng.rail.brakes){
            dTxt=ru?'Когда загорится красный':'When the light turns red';
            oTxt=this.touchVisible ? global.I18n.t('phoneBrakeNow') : ru?'Рывок · Shift':'Dash · Shift';
          }
          objectiveAlert = left > 0 && left <= 5 || !!(eng.rail?.arc && !eng.rail.arc.spent && Math.abs(p.x-eng.rail.arc.x)<eng.rail.arc.radius+15);
          pPct = Math.min(100, Math.round((eng.elapsed / cfg.target) * 100));
        } else if (cfg.type === 'bio_retrieval') {
          const totalC = Math.max(1, cfg.target || 3);
          const props = global.PropsSystem;
          const gotC = props.bioCasesCollected || 0;
          if (gotC >= totalC) {
            oTxt = (ru ? 'Сдано ' : 'Delivered ') + totalC + '/' + totalC;
            pPct = 100;
          } else {
            const label = (ru ? 'Кейс ' : 'Case ') + (gotC + 1) + '/' + totalC;
            const dx = global.Extraction.target(props) - p.x;
            let objective = label;
            if(props.bioCases[gotC]?.raider?.raidCase?.lift){
              dTxt=label;
              objective=ru?'Сбей бегуна':'Stop the runner';
              objectiveAlert=true;
            }
            if (props.carryingBioCase) {
              const remM = Math.max(0, Math.ceil((Math.abs(dx) - 98) / 72));
              dTxt = label;
              const effect=global.CaseEffect,pack=props.drone,kind=effect.kinds[cfg.day];
              if(kind&&pack&&(!pack.spent||eng.time-pack.pulseAt<2.1)){
                cargo=kind;
                const count=compactBoss?.matches?'':(gotC+1)+'/'+totalC+' · ';
                cargoLabel=dTxt=count+effect.title(kind,lang);
              }
              objective = remM ? (ru ? 'К дрону ' : 'Drone ') + remM + (ru ? ' м' : 'm') : (ru?'К дрону':'Drone');
            }
            oTxt = dx<0 ? '← ' + objective : objective + ' →';
            pPct = Math.min(99, Math.round(global.Extraction.progress(props,p.x)*100));
          }
        } else if (cfg.type === 'convoy') {
          const van = global.PropsSystem && global.PropsSystem.convoyVan;
          const startX = 380;
          const goalX = (van && Number.isFinite(van.targetX)) ? van.targetX : eng.evacX;
          const totalDist = Math.max(1, goalX - startX);
          const frac = van?.delivered ? 1 : van ? Math.max(0, Math.min(1, (van.x - startX) / totalDist)) : 0;
          dTxt = ru ? 'Фургон' : 'Van';
          const remaining=eng.journey?global.Itinerary.meters(totalDist-25):(cfg.meters||45);
          const remMeters=Math.max(0,Math.ceil((1-frac)*remaining));
          const vPct = van ? Math.max(0, Math.ceil((van.hp / van.maxHp) * 100)) : 100;
          if (van && !van.delivered) {
            objectiveAlert = van.needsEscort || van.blocked || !!van.gripped || vPct <= 30;
            if(van.job){
              dTxt=global.Roadside.hint(eng,van,ru);
              objectiveAlert=van.job.phase!=='board';
            } else if (van.needsEscort) {
              const label = lang === 'ru' ? 'К фургону' : 'To the van';
              dTxt = van.x > p.x ? label + ' →' : '← ' + label;
            } else if (van.gripped) {
              const left=van.x+(van.boarded===1?-235:219)<p.x;
              dTxt=van.boarded===3 ? (ru?'С двух сторон':'Both sides')
                : left ? (ru?'← Сбей его':'← Knock it off') : (ru?'Сбей его →':'Knock it off →');
            } else if (van.rush || van.charge === 3) {
              dTxt = ru ? 'Таран!' : 'Ramming!';
            } else if (van.blocked) {
              dTxt = ru ? 'Пробей путь' : 'Clear a path';
            } else if (van.charge) {
              dTxt = (ru ? 'Таран ' : 'Ram ') + van.charge + '/3';
            }
          }
          oTxt = vPct + '% · ' + remMeters + (ru ? ' м' : 'm');
          pPct = Math.round(frac * 100);
        } else if (cfg.type==='defend'&&eng.generator?.dynamo){
          const power=global.Dynamo.hud(eng,eng.generator,ru);
          dTxt=power.action;oTxt=power.line;
          pPct=power.pct;objectiveAlert=power.alert;
        } else if (cfg.type === 'defend') {
          const left = Math.max(0, Math.ceil(cfg.target - eng.elapsed));
          const g = global.PropsSystem && global.PropsSystem.generator;
          dTxt = ru ? 'Генератор' : 'Generator';
          if (g && (g.x < eng.cameraX || g.x > eng.cameraX + eng.viewWidth)) {
            objectiveAlert = true;
            dTxt = g.x > p.x ? dTxt + ' →' : '← ' + dTxt;
          }
          if (g?.short) {
            const to=ru?'К люку':'To hatch';
            dTxt=g.short.h.x>p.x ? to+' →' : '← '+to;
            objectiveAlert=true;
          } else if (g && !objectiveAlert && g.hatches.some(h=>h.queued)) {
            const h=g.hatches.find(h=>h.queued && Math.abs(h.x-p.x)<405);
            if(h && (eng.time-h.openedAt)<1.07) {
              const action=this.touchVisible ? (ru ? 'Рывок' : 'Dash') : 'Shift';
              const close=p.dashCdTimer>0 ? (ru?'Из люка':'Hatch') : (ru?'Люк · ':'Hatch · ')+action;
              dTxt=h.x>p.x ? close+' →' : '← '+close;
            }
          }
          const pct = g ? Math.max(0, Math.ceil((g.hp / g.maxHp) * 100)) : 100;
          objectiveAlert = left > 0 && (pct <= 30 || left <= 5 || objectiveAlert);
          oTxt = pct + '% · ' + left + (ru ? ' с' : 's');
          pPct = Math.min(100, Math.round((eng.elapsed / cfg.target) * 100));
        } else if (cfg.type === 'reach') {
          const totalDist = Math.max(1, eng.evacX - 315);
          const frac = Math.max(0, Math.min(1, (p.x - 280) / totalDist));
          const remMeters = Math.max(0, Math.ceil((1 - frac) * (cfg.meters || 20)));
          const goal = eng.receiver ? (ru ? 'Рация ' : 'Radio ') : (ru ? 'Выход ' : 'Exit ');
          const line=eng.route?.posts,post=line?.current;
          const destination=goal+remMeters+(ru?' м →':'m →');
          oTxt=global.Checkpoint.objective(eng,ru)||destination;
          if(post){
            dTxt=destination;
            const cargo=post.fall&&!post.fall.hit&&Math.abs(p.x-post.fall.x)<135;
            if(post.armed||cargo){
              const until=(cargo?post.fall.at:post.fire)-eng.time;
              const ready=until<.36 && p.dashCdTimer<=0;
              objectiveAlert=true;
              dTxt=oTxt;
              oTxt=ready ? (this.touchVisible ? (ru?'Рывок!':'Dash!') : ru?'Рывок · Shift':'Dash · Shift') :
                cargo ? (ru?'Уйди из-под груза':'Dodge the load') : (ru?'Лазер':'Laser');
              if(post.armed && post.stopX!=null){
                const covered=p.x<post.stopX;
                oTxt=covered?(ru?'Держи позицию':'Hold position'):(ru?'← За линию':'← Cross line');
                objectiveAlert=!covered;
              }
            }
          }else if(cfg.day===1&&eng.journey&&eng.time-(eng.journey.yard?.opened??-8)>2&&p.x>477&&p.x<1352&&
                   (p.frontKick||!global.SaveManager.state.tutorialsDone?.boot)){
            const step=p.frontKick?.dir||(p.stepOut?.ready&&p.stepOut.dir);
            const arrow=step>0?'→':'←';
            dTxt=step?arrow+(ru?' Шагни на врага':' Step into them'):
              (ru?'Удар ногой · ← затем →':'Kick · ← then →');
          }else if(cfg.day===1 && !eng.journey && !global.SaveManager.state.tutorialsDone?.dashDone && !eng.isReplay &&
                    !eng.route?.groups[0].rail?.triggered && p.x>=690 && p.x<1480){
            dTxt=this.touchVisible ? (ru?'Пробей рывком':'Dash through') : (ru?'Рывок · Shift':'Dash · Shift');
          }else if(line?.index>0){
            const last=line.posts[line.index-1];
            if(eng.time-last.openedAt<1.38)dTxt=ru?'Путь открыт':'Road clear';
          }
          pPct = Math.round(frac * 100);
        } else if (cfg.type === 'purge_nests') {
          const totalNests = Math.max(1, cfg.target || 3);
          const nests = (global.PropsSystem && global.PropsSystem.nests) ? global.PropsSystem.nests : [];
          let destroyed = 0;
          let nearest = null;
          for (const nest of nests) {
            if (nest.destroyed) destroyed++;
            else if (!nearest || Math.abs(nest.x - p.x) < Math.abs(nearest.x - p.x)) nearest = nest;
          }
          oTxt = (ru ? 'Коконы ' : 'Cocoons ') + destroyed + '/' + totalNests;
          if (nearest) {
            oTxt = nearest.x < p.x ? '← ' + oTxt : oTxt + ' →';
            if (Math.abs(p.x-nearest.x)<698) {
              const root=nearest.root;
              const a=root?.pulse;
              const forward=a && !a.friendly && (p.x-a.x)*a.dir>=0;
              const danger=forward && Math.abs(a.x-p.x)<a.speed*.47;
              if(danger || root?.arm && root.fire-eng.time<.38 && Math.abs(p.x-nearest.x)<222 && root.type!=='vent'){
                objectiveAlert=true;
                dTxt=ru?'Рывок!':'Dash!';
              }else if(eng.time<nearest.weakUntil)dTxt=ru?'Ядро открыто':'Core exposed';
              else if(root?.host && root.cut==null){
                const pierce=root.type==='shell'||root.type==='feed';
                dTxt=pierce?(ru?'Пробей насквозь':'Pierce the line'):(ru?'Убей носителя':'Kill the host');
              }else if (eng.dayConfig.day===2)dTxt=ru?'Бей по кокону':'Shoot the cocoon';
            }
          }
          pPct = Math.min(100, Math.round((destroyed / totalNests) * 100));
        } else if (cfg.type === 'hunt_elites') {
          const totalElites = Math.max(1, cfg.target || 2);
          const doneElites = eng.elitesKilled || 0;
          oTxt = (ru ? 'Элита ' : 'Elites ') + doneElites + '/' + totalElites;
          const target=global.ElitePass.primary(eng);
          if(target){
            duelCue=global.ElitePass.hud(eng,target,ru);
            dTxt=duelCue.who;oTxt=duelCue.action;
          } else if (eng.journey?.raid && doneElites<totalElites){
            dTxt=global.Intercept.hint(eng,eng.journey.raid,ru);
          } else if (doneElites < totalElites && global.EnemySystem.huntSpawnedCount < totalElites) {
            const wait = Math.ceil(global.EnemySystem.huntNextTimer);
            if (wait > 0) dTxt = (ru ? 'До цели ' : 'Next in ') + wait + (ru ? ' с' : 's');
          }
          pPct = duelCue?.pct ?? Math.min(100, Math.round((doneElites / totalElites) * 100));
        } else {
          const bQuota = Math.max(1, Math.floor((cfg.killQuota || 45)*.45));
          const kDone = Math.min(bQuota, eng.kills || 0);
          const boss = eng.getActiveBoss();
          const bossDead = eng.bossSpawned && !boss;
          if (!eng.bossSpawned) {
            const secs = Math.ceil(Math.max(0, 16 - eng.elapsed));
            const remaining = bQuota - kDone;
            const loss=cfg.day===30?global.Roots.armorLoss(global.SaveManager):0;
            if(loss>0 && eng.elapsed<3.36){
              dTxt=ru?'Пациент Ноль':'Patient Zero';
              oTxt=(ru?'Броня −':'Armor −')+loss+'%';
            }else if (ru && compactBoss?.matches) {
              dTxt = 'Босс · ' + secs + ' с';
              oTxt = 'или ' + remaining + ' зомби';
            } else if (ru) {
              dTxt = 'БОСС ЧЕРЕЗ ' + secs + ' с';
              oTxt = 'или ещё ' + remaining + ' ' + killWord(remaining);
            } else {
              dTxt = 'BOSS IN ' + secs + 's';
              oTxt = 'or ' + remaining + (remaining === 1 ? ' more kill' : ' more kills');
            }
          } else if (bossDead) {
            const final=cfg.day===30;
            dTxt = final ? (ru ? 'День 30' : 'Day 30') : dTxt;
            oTxt = final ? (ru ? 'Ядро погасло' : 'Core offline') : (ru ? 'Босс пал' : 'Boss down');
          } else if (missionHud && boss.duel) {
            duelCue = global.DuelPass.hud(eng,boss,ru);
            dTxt = duelCue.who;
            oTxt = duelCue.action;
          } else {
            const label = ru ? 'Убей босса' : 'Kill the boss';
            oTxt = boss.x < p.x ? '← ' + label : label + ' →';
          }
          const kFrac = eng.bossSpawned ? 1 : Math.max(kDone/bQuota, Math.min(1,eng.elapsed/16));
          const bFrac = bossDead ? 1 : (boss ? Math.max(0, 1 - boss.hp / boss.maxHp) : 0);
          pPct = duelCue ? duelCue.pct : Math.min(100, Math.round((kFrac * 0.6 + bFrac * 0.4) * 100));
        }
      }
      if(eng.journey?.yard && !objectiveAlert && !eng.atExit){
        const dog=global.Rescue.hint(eng,eng.journey,ru);
        if(dog){
          dTxt=ru?'Плита с лапой':'Paw switch';
          oTxt=dog;
        }
      }
      const showLoot=!!eng.runLoot && !duelCue && !(p.hookPullTimer>0 || p.screamerPullTimer>0 || p.burnTimer>0 || p.bleedTimer>0);
      this._setHudHidden('hud-day-label', showLoot);
      this._setHudHidden('hud-run-loot', !showLoot);
      if (eng.runLoot) {
        this._setHudTxt('run-cash', eng.lootCash);
        this._setHudTxt('run-kits', eng.runLoot.medkits);
        this._setHudTxt('run-crates', eng.runLoot.crates);
        this._setHudTxt('run-boosts', eng.runLoot.boosts);
      }
      if (!eng.shore||eng.atExit) {
        if(eng.blackoutFlickerTimer>0 && !eng.night && !eng.survival && !objectiveAlert && !duelCue)
          dTxt=ru?'Гаснет свет':'Lights failing';
        if (this._hudCache.railDone) {
          dTxt = eng._trainDodgeRewardedThisBrake ? (lang === 'ru' ? 'Уклонение +$40' : 'Dodge +$40') :
            (lang === 'ru' ? 'Крыша чиста +$40' : 'Roof clear +$40');
        }
        if (!this._hudCache.brake) {
          if (p.hookPullTimer>0 || p.screamerPullTimer>0) {
            dTxt=p.dashCdTimer>0 ? (p.hookPullTimer>0 ? (ru?'Крюк':'Hook') : (ru?'Крик':'Scream')) :
              this.touchVisible ? (ru ? 'Рывок!' : 'Dash!') : (ru ? 'Рывок · Shift' : 'Dash · Shift');
            objectiveAlert=true;
          } else if (!duelCue && (p.burnTimer>0 || p.bleedTimer>0)) {
            dTxt=p.burnTimer>0 ? (ru ? 'Горение' : 'Burning') : (ru ? 'Кровотечение' : 'Bleeding');
            objectiveAlert=true;
          }
        }
        this._setHudTxt('hud-day-label', dTxt);
        this._setHudTxt('hud-objective-text', oTxt);
      }
      // A cargo reading uses the day line and yields to danger messages.
      // Keep the distance and direction in place throughout the delivery.
      const reading=this._hudEl('hud-day-label');
      if(cargo&&cargoLabel===dTxt&&!showLoot){
        const pack=global.PropsSystem.drone;
        const level=String(pack.charge);
        if(reading.dataset.charge!==level||reading.dataset.cargo!==cargo){
          reading.dataset.cargo=cargo;
          reading.dataset.charge=level;
          reading.style.setProperty('--case-colour',global.CaseEffect.colours[cargo]);
        }
      }else if(reading.dataset.charge!=null){
        delete reading.dataset.charge;
        delete reading.dataset.cargo;
        reading.style.removeProperty('--case-colour');
      }
      this._setHudWidth('hud-progress-fill', pPct + '%');
      if (this.touchVisible || missionHud) this._setHudWidth('objective-progress', pPct + '%');
      const status = missionHud ? (objectiveAlert ? 'alert' : 'active') : '';
      const hud = this._hudEl('hud');
      hud.classList.toggle('at-checkpoint',!!(eng.journey?.cue&&eng.journey.returning));
      if(eng.journey){
        const tr=eng.journey, gate=(eng.atExit?tr.gate:tr.entry)-eng.cameraX;
        const underSign=(eng.atExit||eng.onRoad&&tr.before) && !eng.shore &&
          Math.abs(gate-eng.viewWidth*.5)<Math.min(338,eng.viewWidth*.37) && !objectiveAlert;
        hud.classList.toggle('crossing-sign',!!underSign);
        if(hud.dataset.journey!==tr.mode)hud.dataset.journey=tr.mode;
      }else if(hud.dataset.journey){
        hud.classList.remove('crossing-sign');delete hud.dataset.journey;
      }
      if (hud.dataset.regroup !== regroup) hud.dataset.regroup=regroup;
      if (hud.dataset.mission !== status) hud.dataset.mission = status;
      const tone = eng._finish?.duel ? 'won' : duelCue?.tone || '';
      if (hud.dataset.duel !== tone) hud.dataset.duel = tone;
      if (duelCue) this._setHudWidth('duel-timing',duelCue.progress+'%');

      const boss = eng.getActiveBoss();
      hud.classList.toggle('duel-airborne',!!duelCue&&boss?.state==='overlord_jump');
      if (boss && !duelCue) {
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
      const showReload = p.reloading;
      const ammoText = showReload ? (global.WeaponSystem.inReloadWindow(p)
        ? (this.touchVisible ? global.I18n.t('phoneReload') : 'R') : Math.max(0,p.reloadTimer).toFixed(1)) : mag + '/' + resv;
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
        ? (this.touchVisible ? global.I18n.t('phoneDash') : 'SHIFT')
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
          const isTrial = (p.trialWeapon === wid || p.trialAmmo?.[wid]!=null);
          const canBuyAmmo = !!(eng.mode !== 'prologue' && wObj && !wObj.infiniteAmmo && !isTrial && save.ownedWeapons[wid]);
          const level=eng.journey?global.GameData.getWeaponStats(wid).level:null;
          const ribbon=level?(lang==='ru'?'УР. ':'LV. ')+level:(lang==='ru'?'ПРОБА':'TRIAL');
          const painted=global.CelWeapons?.badge(wid,level||save.ownedWeapons[wid]||1);
          const trialPill = isTrial ? ('<span class="zd-trial-slot-tag">' + ribbon + '</span>') : '';
          const priceTag = canBuyAmmo ? ('<em class="wslot-ammo-cost">$' + wObj.ammoPrice + '</em>') : '';
          btn.title = canBuyAmmo
            ? ((wObj.name[lang] || wObj.name.ru) + (lang === 'ru' ? (' — клик докупает +' + wObj.ammoPackSize + ' патр. ($' + wObj.ammoPrice + ')') : (' — click to buy +' + wObj.ammoPackSize + ' ammo ($' + wObj.ammoPrice + ')')))
            : (wObj ? (wObj.name[lang] || wObj.name.ru) : wid);
          btn.innerHTML =
            '<span class="zd-wslot-key">' + (idx + 1) + '</span>' +
            trialPill +
            '<div class="zd-wslot-art">' + (painted?'':this._weaponArt(wid,level)) + '</div>' +
            (!this.touchVisible && !wObj.noReload ? '<span aria-hidden="true" class="clip-meter"></span><b class="clip-gain"></b>' : '') +
            '<div class="zd-wslot-ammo' + (canBuyAmmo ? ' buyable-strip' : '') + '">' +
              this._icons.bullets + ' <span class="slot-wammo"></span>' + priceTag +
            '</div>';
          if(painted)btn.querySelector('.zd-wslot-art').append(painted);
          const ammoStrip = btn.querySelector('.zd-wslot-ammo');
          if (this.touchVisible) {
            btn.title = wObj.name[lang] || wObj.name.ru;
            if (canBuyAmmo) btn.title += ' · ' + global.I18n.t('phoneAmmoHint');
            btn.setAttribute('aria-label',btn.title);
            btn.setAttribute('aria-pressed',String(idx === p.slotIndex));
          }
          const ammoSpan = btn.querySelector('.slot-wammo');
          this._slotAmmoRefs.push({ btn, span:ammoSpan, meter:btn.querySelector('.clip-meter'), gain:btn.querySelector('.clip-gain'),
            lastTxt:'', lastAct:idx===p.slotIndex });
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
          if(ref.meter){
            const reward=p.reloadReward;
            const gain=isAct && reward?.wid===wid && reward.until>eng.time && !p.reloading ?
              (reward.rounds?'+'+reward.rounds:'✓') : '';
            if(ref.bonus!==gain){
              ref.gain.textContent=ref.bonus=gain;
              ref.btn.classList.toggle('clip-perfect',!!gain);
            }
            if(isAct){
              const value=Math.min(100,Math.max(0,Math.round(100*m/Math.max(1,this._hudCache.capacity))));
              if(ref.fill!==value){
                ref.meter.style.setProperty('--rounds',(ref.fill=value)+'%');
                ref.meter.classList.toggle('clip-low',value<=25);
              }
            }
          }
          const pool = getWeaponPool(wid, w);
          const r = w.infiniteAmmo ? '∞' : Math.max(0, pool - m);
          const ammo=pool>0 && p.fieldGain?.id===wid && p.fieldGain.until>eng.time;
          if(!!ammo!==ref.found){
            ref.btn.classList.toggle('clip-found',!!ammo);
            ref.found=!!ammo;
          }
          const nextTxt = eng.mode === 'prologue' ? '∞' : (i === p.slotIndex && p.reloading) ? '...' : (w.infiniteAmmo ? '∞' : ammo?'+'+p.fieldGain.amount:String(m+r));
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
        const canTeach = !eng.travelling && !this._hudCache.brake && !eng._finish && !eng.ended && !eng.paused && eng.mode === 'campaign' &&
          this._hudEl('hud-banner').classList.contains('hidden') && this._hudEl('hud-radio').classList.contains('hidden');
        const shooting = eng.pointerShooting || eng.keys.Space || eng.keys.KeyJ || eng.touchState.fire;
        if (canTeach && eng.dayConfig && !eng.isReplay) {
          const d = eng.dayConfig.day || 1;
          if (eng.relay && !eng.journey?.push && !eng.journey?.grid && !boss) {
            msg = global.Transmissions.hint(eng);
          }
          if (!eng.shore && d === 1 && eng.dayConfig.type === 'reach') {
            if (eng.player.x < 530) {
              if (!shooting && eng.elapsed > .8) {
                msg = isMob ? (ru ? 'Зажми стрелку и прицел' : 'Hold an arrow and the crosshair')
                  : (ru ? 'D + пробел — стреляй на бегу' : 'D + Space to fire on the move');
              }
            } else if (eng.route?.posts?.current) {
              if(!shooting && eng.time-eng.route.posts.current.start>.85)
                msg = ru ? 'Сбей заражённых у патрульной машины' : 'Clear the infected by the patrol car';
            } else if (eng.evacX - eng.player.x < 520) {
              if(Math.abs(p.vx)<1)msg = ru ? 'Зайди в круг у рации' : 'Step into the radio circle';
            } else if (!eng.journey && !tut.dashDone && eng.player.x>=690 && eng.player.x < 1480 && !eng.route?.groups[0].rail?.triggered) {
              pulseDash = true;
            } else if (!shooting && !eng.kills && eng.player.x > 1180 && eng.player.x < 2350) {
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
            } else if(eng.elapsed>.84 && Math.abs(p.vx)<5 && !global.PropsSystem.bioCasesCollected){
              msg=global.PropsSystem.carryingBioCase
                ? (ru?'Верни кейс в синий круг':'Carry the case to the blue circle')
                : (ru?'Подойди к зелёному кейсу':'Reach the green case');
            }
          }
        }
        // A deliberate swipe already demonstrates this skill.
        if (isMob && !tut.swipeAim && eng.touchState.fire && eng.touchState.aim &&
            document.body.dataset.aim === 'independent') {
          tut.swipeAim = true;
          global.SaveManager.save();
        }
        if (canTeach && !eng.isReplay && !msg && isMob && !eng.firstRun && !tut.swipeAim &&
            document.body.dataset.aim === 'independent' && eng.dayConfig?.day >= 2 &&
            eng.elapsed > 5 && (eng.aimHintUntil || (eng.touchState.fire && !objectiveAlert && !global.PropsSystem.carryingBioCase)) &&
            !boss && this._hudEl('hud-boss-bar').classList.contains('hidden')) {
          if (!eng.aimHintUntil) eng.aimHintUntil = eng.elapsed + 4;
          if (eng.elapsed < eng.aimHintUntil) msg = global.I18n.t('phoneAimTip');
          else {
            tut.swipeAim = true;
            global.SaveManager.save();
          }
        }
        const t=eng.journey;
        const roadText=t?.cue&&eng.time<t.cue.end&&!eng.night?.high&&!objectiveAlert&&!eng._finish&&
          !this._radioVisibleUntil&&!this._bannerVisibleUntil&&!this._hudCache.brake;
        if(roadText)msg=t.cue.line;
        if(t?.gain && eng.time<t.gain.at+1.35&&!msg&&canTeach&&!objectiveAlert&&!boss)msg=t.gain.text;
        obEl.classList.toggle('journey-line',!!roadText);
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
