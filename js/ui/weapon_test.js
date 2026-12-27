// The range uses the same combat and renderer as a normal endless run.
// Only the test run gets a private copy of the player's progress.
(function (global) {
  'use strict';
  let id = 'lightsaber',
    level = 5,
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
    global.WeaponPreview.show(canvas, image, id, level, now);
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
    $('canvas').style.visibility = 'hidden';
    $('.wt-fight').disabled = true;
    img.onload = () => {
      if (img !== image) return;
      $('canvas').style.visibility = '';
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
    const request = { id, level };
    pendingFight = request;
    const item = gallery.preload(id, level, true);
    await item.ready;
    if (pendingFight !== request) return;
    pendingFight = null;
    if (!dialog.open || request.id !== id || request.level !== level) return;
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
      '</span><button class="wt-exit"></button></header>' +
      '<div class="wt-list"></div><section><div class="wt-info"><b class="wt-name"></b><span class="wt-skin"></span></div>' +
      '<canvas aria-hidden="true"></canvas><div class="wt-bottom"><div class="wt-levels" role="group" aria-label="' +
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
      btn.innerHTML = gallery.icon(w.id, 'wt-thumb', 5) + '<span></span>';
      btn.querySelector('span').textContent = name;
      btn.querySelector('img').alt = '';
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
