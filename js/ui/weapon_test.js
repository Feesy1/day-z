// The range uses the same combat and renderer as a normal endless run.
// Only the test run gets a private copy of the player's progress.
(function (global) {
  'use strict';
  let id = 'lightsaber', level = 5, original = null;
  const gallery = global.WeaponGallery;
  const toggle = document.getElementById('btn-range-swap');
  let dialog, canvas, image, frame, resume, busy = false;

  function equip(save) {
    save.ownedWeapons[id] = level;
    save.ammo[id] = 9999;
    save.equipped = [id];
    save.lastWeaponId = id;
    return save;
  }
  function restore() {
    if (!original) return;
    global.SaveManager.state = original;
    original = null;
    toggle.classList.add('hidden');
    global.GameUI.updateSoundButtons();
  }
  function leave() {
    resume = false;
    dialog.close();
    if (!original) return;
    global.GameEngine.stopMission();
    global.GameUI.showScreen('menu');
  }
  const $ = sel => dialog.querySelector(sel);
  const t = (ru, en) => global.I18n.getLang() === 'en' ? en : ru;
  function paint(now) {
    if (!dialog.open) return;
    frame = requestAnimationFrame(paint);
    if (!image?.naturalWidth || !canvas.clientWidth) return;
    const d = Math.min(2, global.devicePixelRatio || 1, 1200 / canvas.clientWidth);
    const w = Math.round(canvas.clientWidth*d), h = Math.round(canvas.clientHeight*d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(w*.88/image.naturalWidth,h*.81/image.naturalHeight);
    const item = { w: image.naturalWidth*scale, h: image.naturalHeight*scale };
    const c = canvas.getContext('2d');
    c.clearRect(0,0,w,h);
    c.save();
    c.translate((w-item.w)/2,(h-item.h)/2);
    if (!global.WeaponFX.draw(c,item,image,{id,level,time:now/1000,small:false})) {
      c.drawImage(image,0,0,item.w,item.h);
    }
    c.restore();
  }
  function select() {
    const w = global.GameData.WEAPON_MAP[id];
    $('.wt-name').textContent = w.name[global.I18n.getLang()] || w.name.ru;
    $('.wt-skin').textContent = level === 1 ? t('Базовая модель','Base model') :
      gallery.labels(id,global.I18n.getLang())[level-2];
    for (const b of dialog.querySelectorAll('[data-id],[data-level]')) {
      b.setAttribute('aria-pressed',String(b.dataset.id === id || +b.dataset.level === level));
    }
    const img = image = new Image();
    $('canvas').style.visibility = 'hidden';
    $('.wt-fight').disabled = true;
    img.onload = () => {
      if (img !== image) return;
      $('canvas').style.visibility = '';
      $('.wt-fight').disabled = false;
    };
    img.onerror = () => {
      if (img === image) $('.wt-skin').textContent = t('Нет связи. Выбери уровень ещё раз.','Offline. Select level again.');
    };
    img.src = gallery.selectedArt(id,level);
  }
  async function fight() {
    if (busy) return;
    busy = true;
    const gun = id, lv = level;
    const item = gallery.preload(gun,lv,true);
    await item.ready;
    busy = false;
    if (!dialog.open || gun !== id || lv !== level) return;
    if (item.failed) { select(); return; }
    const eng = global.GameEngine, save = global.SaveManager;
    if (!original) {
      original = save.state;
      save.state = JSON.parse(JSON.stringify(original));
      save.state.prologueDone = true;
      save.state.unlockedDay = Math.max(4,save.state.unlockedDay);
    }
    equip(save.state);
    resume = false;
    dialog.close();
    toggle.classList.remove('hidden');
    toggle.textContent = t('ТЕСТ','TEST') + ' · ' + level;
    const p = eng.player;
    if (eng.active && !eng.ended && p && !p.inMech) {
      p.overdriveTimer = 0;
      p.overdriveWeapon = null;
      p.equipped = [id];
      p.mags = global.WeaponSystem.initMagazines(p.equipped);
      p.slotIndex = -1;
      p.muzzleFlash = p.shotKickAnim = p.pumpCycleAnim = p.boltCycleAnim = 0;
      global.WeaponSystem.selectSlot(eng,0);
      eng.setPaused(false);
    } else {
      if (eng.active) eng.stopMission();
      global.GameUI.launchMission({mode:'endless', biome:'suburbs'});
    }
  }
  function build() {
    if (dialog) dialog.remove();
    dialog = document.createElement('dialog');
    dialog.lang = global.I18n.getLang();
    dialog.id = 'modal-dev';
    dialog.className = 'hidden';
    dialog.setAttribute('aria-labelledby','wt-title');
    dialog.innerHTML = '<header><b id="wt-title">'+t('ПОЛИГОН','RANGE')+'</b><span>'+
      t('Без сохранения','Progress off')+'</span><button class="wt-exit"></button></header>'+
      '<div class="wt-list"></div><section><div class="wt-info"><b class="wt-name"></b><span class="wt-skin"></span></div>'+
      '<canvas aria-hidden="true"></canvas><div class="wt-bottom"><div class="wt-levels" role="group" aria-label="'+
      t('Уровень','Level')+'"></div><button class="wt-fight">'+t('В БОЙ','FIGHT')+'</button></div></section>';
    document.body.append(dialog);
    canvas = $('canvas');
    for (const w of global.GameData.WEAPONS) {
      const btn = document.createElement('button');
      btn.dataset.id = w.id;
      const name = w.name[global.I18n.getLang()] || w.name.ru;
      btn.innerHTML = gallery.icon(w.id,'wt-thumb',5)+'<span></span>';
      btn.querySelector('span').textContent = name;
      btn.querySelector('img').alt = '';
      btn.onclick = () => { id = w.id; select(); };
      $('.wt-list').appendChild(btn);
    }
    for (let i=1;i<=5;i++) {
      const btn = document.createElement('button');
      btn.dataset.level = i;
      btn.textContent = i;
      btn.onclick = () => { level = i; select(); };
      $('.wt-levels').appendChild(btn);
    }
    $('.wt-fight').onclick = fight;
    $('.wt-exit').onclick = leave;
    dialog.addEventListener('keydown', e => e.stopPropagation());
    dialog.addEventListener('cancel', e => {
      if (!resume) { e.preventDefault(); leave(); }
    });
    dialog.onclose = () => {
      dialog.classList.add('hidden');
      cancelAnimationFrame(frame);
      if (resume) global.GameEngine.setPaused(false);
    };
  }
  function open() {
    if (!dialog || dialog.lang !== global.I18n.getLang()) build();
    if (dialog.open) return;
    const eng = global.GameEngine;
    resume = eng.active && !eng.paused && !eng.ended;
    if (resume) eng.setPaused(true);
    $('.wt-exit').textContent = original ? t('В меню','Main menu') : t('Закрыть  ×','Close  ×');
    dialog.classList.remove('hidden');
    dialog.showModal();
    select();
    const chosen = $('.wt-list [aria-pressed="true"]');
    chosen.focus({preventScroll:true});
    chosen.scrollIntoView({block:'center',inline:'nearest'});
    frame = requestAnimationFrame(paint);
  }
  global.WeaponTest = {open,restore,get active() { return original !== null; }};
})(window);
