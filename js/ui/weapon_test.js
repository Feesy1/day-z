// The range uses the same combat and renderer as a normal endless run.
// Only the test run gets a private copy of the player's progress.
(function (global) {
  'use strict';
  let id = 'lightsaber',
    level = 5,
    moduleId = '',
    lastPreview = -100,
    original = null,
    returnTo = 'menu';
  const gallery = global.WeaponGallery;
  const toggle = document.getElementById('btn-range-swap');
  let dialog,
    canvas,
    image,
    frame,
    resume,
    pendingFight = null;

  function equip(save) {
    save.ownedWeapons[id] = level;
    save.ammo[id] = 9999;
    save.equipped = [id];
    save.lastWeaponId = id;
  }
  function restore() {
    if (!original) return;
    global.SaveManager.state = original;
    original = null;
    moduleId = '';
    global.GameEngine.range = null;
    toggle.classList.add('hidden');
    global.GameUI.updateSoundButtons();
  }
  function leave() {
    resume = false;
    dialog.close();
    if (!original) return;
    global.GameEngine.stopMission();
    global.GameUI.showScreen(returnTo);
  }
  const $ = (sel) => dialog.querySelector(sel);
  const t = (ru, en) => (global.I18n.getLang() === 'en' ? en : ru);
  function paint(now) {
    if (!dialog.open) return;
    frame = requestAnimationFrame(paint);
    if(now-lastPreview<32)return;
    lastPreview=now;
    if(!moduleId||!previewKit(now))global.WeaponPreview.show(canvas, image, id, level, now);
  }
  // The range uses the same rig, gun attachments and load-bearing gear
  // as the street. The preview has its own pose and never advances a run.
  function previewKit(now){
    if(!image?.naturalWidth||!canvas.clientWidth||!canvas.clientHeight)return false;
    const d=Math.min(2,global.devicePixelRatio||1,1200/canvas.clientWidth);
    const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const c=canvas.getContext('2d');
    const t=now*.001;
    const player={activeWeaponId:id,facing:1,shotIdleTimer:.78,shotKickAnim:0};
    const art={image,aspect:image.naturalWidth/image.naturalHeight,level};
    const shield=moduleId==='plate';
    const levels=global.Trophies.levels;
    const previewKit={parts:levels.at(-1),rank:levels.length,plate:shield?2:0,mod:shield?'arc':moduleId,charge:shield?0:6,cool:0};
    const blade=id==='katana'||id==='lightsaber';
    const scale=Math.min(w/(blade?1370:1090),h/(blade?1080:906));
    c.clearRect(0,0,w,h);
    c.save();
    c.translate(w*.5-scale*(blade?145:125),h*.5+scale*451);
    c.scale(scale,scale);
    const pose=global.Alex2D.illustration(c,{player,time:t,moveBlend:0,coverArt:art,previewKit});
    c.restore();
    return !!pose;
  }
  function kitChoice(kind){
    moduleId=kind;
    lastPreview=-100;
    for(const b of dialog.querySelectorAll('[data-kit]')){
      b.setAttribute('aria-pressed',String(kind===b.dataset.kit));
    }
    const tips={
      arc:t('Попади в первого. Ток ударит и за спину.','Hit the lead walker. The current can also reach behind you.'),
      frost:t('Заморозь врага и отойди. Лёд задержит погоню.','Freeze a target and back off to lay an ice trap.'),
      blast:t('Стреляй по группе или растолкай её рывком.','Fire at a group or dash through to scatter them.'),
      plate:t('Прими сильный удар. Щит вернёт заряд «Разряда».','Take a heavy hit. A shield breaks and restores one Arc.'),
    };
    $('.wt-hint').textContent=tips[kind]||t('Испытай оружие с трофеем или без него.','Try a weapon on its own or with a field module.');
  }
  function select() {
    const w = global.GameData.WEAPON_MAP[id];
    $('.wt-name').textContent = w.name[global.I18n.getLang()] || w.name.ru;
    $('.wt-skin').textContent =
      level === 1 ? t('Базовая модель', 'Base model') : gallery.labels(id, global.I18n.getLang())[level - 2];
    for (const b of dialog.querySelectorAll('[data-id],[data-level]')) {
      b.setAttribute('aria-pressed', String(b.dataset.id === id || +b.dataset.level === level));
    }
    const img = (image = new Image());
    canvas.style.visibility = 'hidden';
    $('.wt-fight').disabled = true;
    img.onload = () => {
      if (img !== image) return;
      canvas.style.visibility = '';
      $('.wt-fight').disabled = false;
    };
    img.onerror = () => {
      if (img === image)
        $('.wt-skin').textContent = t('Нет связи. Выбери уровень ещё раз.', 'Offline. Select level again.');
    };
    img.src = gallery.selectedArt(id, level);
  }
  async function fight() {
    if (pendingFight) return;
    const request = { id, level, moduleId };
    pendingFight = request;
    const item = gallery.preload(id, level, true);
    await item.ready;
    if (pendingFight !== request) return;
    pendingFight = null;
    if (!dialog.open || request.id !== id || request.level !== level || request.moduleId !== moduleId) return;
    if (item.failed) {
      select();
      return;
    }
    const eng = global.GameEngine,
      save = global.SaveManager;
    if (!original) {
      original = save.state;
      save.state = JSON.parse(JSON.stringify(original));
      save.state.prologueDone = true;
      save.state.unlockedDay = Math.max(4, save.state.unlockedDay);
    }
    equip(save.state);
    resume = false;
    dialog.close();
    toggle.classList.remove('hidden');
    toggle.textContent = t('ТЕСТ', 'TEST') + ' · ' + level;
    const p = eng.player;
    if (eng.active && !eng.ended && p && !p.inMech) {
      p.overdriveTimer = 0;
      p.overdriveWeapon = null;
      p.equipped = [id];
      p.mags = global.WeaponSystem.initMagazines(p.equipped);
      p.slotIndex = -1;
      p.muzzleFlash = p.shotKickAnim = p.pumpCycleAnim = p.boltCycleAnim = 0;
      global.WeaponSystem.selectSlot(eng, 0);
      eng.setPaused(false);
    } else {
      if (eng.active) eng.stopMission();
      global.GameUI.launchMission({ mode: 'endless', biome: 'suburbs' });
    }
    global.Trophies.practice(eng,moduleId);
    eng.onHudUpdate?.(true);
  }
  // No texture, stylesheet or model data is requested at game startup.
  // The range dialog stays open underneath, keeping its pause and return state.
  let modelPanel = null, modelNumber = 1;
  const modules = new Map();
  function requirePanelFile(file) {
    const url = file.src || file.href;
    if (modules.has(url)) return modules.get(url);
    const task = new Promise((ok, fail) => {
      const node = document.createElement(file.localName);
      node.onload = ok;
      node.onerror = () => {
        modules.delete(url);
        node.remove();
        fail(new Error(url));
      };
      if (file.src) node.src = url;
      else {
        node.rel = 'stylesheet';
        node.href = url;
      }
      document.head.appendChild(node);
    });
    modules.set(url, task);
    return task;
  }
  async function inspectModels() {
    if (modelPanel?.open || !dialog.open) return;
    pendingFight = null;
    const panel = document.createElement('dialog');
    const host = document.createElement('div');
    const wait = document.createElement('div');
    const status = document.createElement('span');
    const exit = document.createElement('button');
    modelPanel = panel;
    panel.id = 'modal-cast';
    panel.lang = global.I18n.getLang();
    panel.setAttribute('aria-label', t('Модели заражённых', 'Infected models'));
    host.className = 'wt-host';
    wait.className = 'wt-wait';
    status.textContent = t('Загружаем модели…', 'Loading models…');
    status.setAttribute('role','status');
    exit.type = 'button';
    exit.textContent = t('Назад', 'Back');
    exit.onclick = () => panel.close();
    wait.append(status, exit);
    panel.append(wait, host);
    let controls;
    panel.addEventListener('keydown', e => e.stopPropagation());
    panel.addEventListener('cancel', e => {
      if (controls?.dismiss()) e.preventDefault();
    });
    panel.onclose = () => {
      controls?.destroy();
      panel.remove();
      if (modelPanel !== panel) return;
      modelPanel = null;
      if (dialog.open) {
        $('.wt-models').focus({preventScroll:true});
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(paint);
      }
    };
    document.body.appendChild(panel);
    panel.showModal();
    cancelAnimationFrame(frame);
    try {
      const files = document.getElementById('cast-files').content;
      await Promise.all([...files.querySelectorAll('script,link')].map(requirePanelFile));
      if (!panel.open || modelPanel !== panel) return;
      controls = global.DayZCastView.mount(host, {
        number: modelNumber, battle: true,
        lang: panel.lang,
        onSelect(n) { modelNumber = n; },
        close() { panel.close(); },
      });
      wait.remove();
      controls.focus();
    } catch (e) {
      host.replaceChildren();
      status.textContent = t('Не удалось открыть модели. Проверь соединение и зайди ещё раз.', 'Could not load models. Check your connection and reopen this screen.');
    }
  }
  function build() {
    if (dialog) dialog.remove();
    dialog = document.createElement('dialog');
    dialog.lang = global.I18n.getLang();
    dialog.id = 'modal-dev';
    dialog.className = 'hidden';
    dialog.setAttribute('aria-labelledby', 'wt-title');
    dialog.innerHTML =
      '<header><b id="wt-title">' +
      t('ПОЛИГОН', 'RANGE') +
      '</b><span>' +
      t('Без сохранения', 'Progress off') +
      '</span><button class="wt-models" type="button" aria-haspopup="dialog">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6l9-4 9 4v11l-9 5-9-5zM3 6l9 5 9-5M12 11v11M7 4l10 5"/></svg>' +
      t('Модели','Models') + '</button><button class="wt-exit"></button></header>' +
      '<div class="wt-list"></div><section><div class="wt-info"><b class="wt-name"></b><span class="wt-skin"></span></div>' +
      '<canvas aria-hidden="true"></canvas><div class="wt-hint" aria-live="polite"></div>' +
      '<div class="wt-kits" role="group" aria-label="'+t('Трофеи','Field modules')+'"></div>' +
      '<div class="wt-bottom"><div class="wt-levels" role="group" aria-label="' +
      t('Уровень', 'Level') +
      '"></div><button class="wt-fight">' +
      t('В БОЙ', 'FIGHT') +
      '</button></div></section>';
    document.body.append(dialog);
    canvas = $('canvas');
    for (const w of global.GameData.WEAPONS) {
      const btn = document.createElement('button');
      btn.dataset.id = w.id;
      const name = w.name[global.I18n.getLang()] || w.name.ru;
      const badge=global.CelWeapons.badge(w.id,1);
      const label=document.createElement('span');
      label.textContent=name;
      if(badge){
        badge.className='wt-thumb';
        btn.appendChild(badge);
      }
      btn.appendChild(label);
      btn.onclick = () => {
        id = w.id;
        select();
      };
      $('.wt-list').appendChild(btn);
    }
    for (let i = 1; i <= 5; i++) {
      const btn = document.createElement('button');
      btn.dataset.level = i;
      btn.textContent = i;
      btn.onclick = () => {
        level = i;
        select();
      };
      $('.wt-levels').appendChild(btn);
    }
    for(const kind of ['','arc','frost','blast','plate']){
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.kit=kind;
      if(kind){
        const kit=global.Trophies;
        btn.style.setProperty('--tone',kit.colors[kind]);
        btn.innerHTML='<svg aria-hidden="true" viewBox="-16 -16 32 32"><path d="'+
          global.TrophyPass.symbols[kind]+'"></path></svg>';
        btn.append(kit.label(kind,global.I18n.getLang()==='ru'));
      }else btn.textContent=t('Без бонуса','Standard');
      btn.onclick=()=>kitChoice(kind);
      $('.wt-kits').appendChild(btn);
    }
    $('.wt-models').onclick = inspectModels;
    $('.wt-fight').onclick = fight;
    $('.wt-exit').onclick = leave;
    dialog.addEventListener('keydown', (e) => e.stopPropagation());
    dialog.addEventListener('cancel', (e) => {
      if (!resume) {
        e.preventDefault();
        leave();
      }
    });
    dialog.onclose = (e) => {
      // The close event can arrive after this dialog was already reopened.
      if (e.target !== dialog || dialog.open) return;
      if (modelPanel?.open) modelPanel.close();
      dialog.classList.add('hidden');
      cancelAnimationFrame(frame);
      if (resume) global.GameEngine.setPaused(false);
    };
  }
  function open(weapon, initialLevel) {
    if (!dialog || dialog.lang !== global.I18n.getLang()) build();
    if (dialog.open) return;
    // Reopening the same weapon may reuse a preload, never the previous click.
    pendingFight = null;
    if (!original) {
      returnTo = global.GameUI.currentScreen === 'armory' ? 'armory' : 'menu';
      if (weapon && gallery.mount(weapon, initialLevel)) {
        id = weapon;
        level = initialLevel;
      }
    }
    const eng = global.GameEngine;
    resume = eng.active && !eng.paused && !eng.ended;
    if (resume) eng.setPaused(true);
    const back = returnTo === 'armory' ? t('К оружию', 'Armory') : t('В меню', 'Main menu');
    $('.wt-exit').textContent = original ? back : t('Закрыть  ×', 'Close  ×');
    dialog.classList.remove('hidden');
    dialog.showModal();
    kitChoice(moduleId);
    select();
    const chosen = $('.wt-list [aria-pressed="true"]');
    chosen.focus({ preventScroll: true });
    chosen.scrollIntoView({ block: 'center', inline: 'nearest' });
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  }
  global.WeaponTest = {
    open,
    restore,
    get active() {
      return original !== null;
    },
    get visible() {
      return !!dialog?.open;
    },
  };
})(window);
