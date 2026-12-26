(function (global) {
  'use strict';

  // These are per-device preferences. A phone and a tablet can share the same campaign.
  const key = 'zday_touch_layout_v1';
  const defaults = { hand: 'right', size: 'normal', aim: 'independent' };
  const choices = {
    hand: ['left', 'right'],
    size: ['small', 'normal', 'large'],
    aim: ['independent', 'movement'],
    rate: ['eco', 'auto', 'max'],
    rumble: ['off', 'on']
  };
  const byId = id => document.getElementById(id);
  const prefs = { ...defaults, rate: 'auto', rumble: 'off' };
  const fingers = new Map();
  const buttons = {};
  let fireFinger = null;
  let movementFinger = null;

  function readPreferences() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      for (const name of Object.keys(choices)) {
        if (choices[name].includes(stored?.[name])) prefs[name] = stored[name];
      }
    } catch (_) { /* Private browsing can disable local storage. */ }
  }

  function applyPreferences() {
    const body = document.body;
    body.dataset.fireHand = prefs.hand;
    body.dataset.padSize = prefs.size;
    body.dataset.aim = prefs.aim;
    for (const button of document.querySelectorAll('#modal-controls [data-pref]')) {
      const selected = prefs[button.dataset.pref] === button.value;
      button.setAttribute('aria-pressed', String(selected));
    }
  }

  function syncVisuals() {
    const state = global.GameEngine.touchState;
    for (const name of ['left', 'right', 'fire']) {
      buttons[name].classList.toggle('pressed', !!state[name]);
    }
  }

  function reset() {
    const eng = global.GameEngine;
    eng.keys = {};
    eng.pointerShooting = false;
    if (eng.player) eng.player._prevWantShoot = false;
    Object.assign(eng.touchState, {
      left: false, right: false, up: false, down: false, fire: false,
      aim: 0, fireTap: false
    });
    fireFinger = movementFinger = null;
    fingers.clear();
    syncVisuals();
    buttons.switch.classList.remove('pressed');
  }

  function canPlay() {
    const eng = global.GameEngine;
    return eng.active && !eng.paused && !eng.ended && !eng._finish &&
      !global.YandexSDK.adActive && !document.hidden;
  }

  // A contact owns exactly one action for its lifetime. In particular a reload,
  // purchase or dash never turns into a shot when its finger drifts.
  function syncFingers() {
    const eng = global.GameEngine;
    const state = eng.touchState;
    state.left = movementFinger?.direction === -1 && (!eng.shore || eng.shore.phase === 'fight');
    state.right = movementFinger?.direction === 1;
    if (state.left || state.right) eng.lastMoveDir = movementFinger.direction;
    state.fire = !!fireFinger;
    if (fireFinger) state.aim = fireFinger.direction;
    else if (!state.fireTap) state.aim = 0;
    syncVisuals();
  }

  function begin(e, action) {
    if (!canPlay() || e.button !== 0 || fingers.has(e.pointerId)) return;
    const eng = global.GameEngine;
    const fire = action === 'fire';
    if (eng.shore && eng.shore.phase !== 'fight' && action !== 'right') return;
    e.preventDefault();
    e.stopPropagation();
    global.AudioEngine.unlock();

    const finger = { fire, x: e.clientX, y: e.clientY };
    if (fire) {
      if (fireFinger) return;
      fireFinger = finger;
      finger.direction = prefs.aim === 'independent' && !eng.shore
        ? (movementFinger?.direction || eng.player.facing || 1) : 0;
      // Preserve a short tap even if press and release arrive between frames.
      eng.touchState.fireTap = true;
    } else {
      const left = buttons.left.getBoundingClientRect();
      const right = buttons.right.getBoundingClientRect();
      finger.midpoint = (left.right + right.left) / 2;
      finger.direction = action === 'left' ? -1 : 1;
      finger.dashDistance = Math.max(42, right.height * .76);
      movementFinger = finger;
    }
    fingers.set(e.pointerId, finger);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* Window handles release. */ }
    syncFingers();
  }

  function move(e) {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    if (!canPlay()) return reset();
    const eng = global.GameEngine;
    if (finger.fire) {
      if (eng.shore || prefs.aim === 'movement') return;
      // A reversal must cross a small dead zone. Sliding back to the middle
      // does not cancel the last deliberate direction.
      const distance = e.clientX - finger.x;
      if (Math.abs(distance) < 22) return;
      finger.direction = Math.sign(distance);
      finger.x = e.clientX;
    } else {
      const previous = finger.direction;
      if (e.clientX > finger.midpoint + 3) finger.direction = 1;
      else if (e.clientX < finger.midpoint - 3 && (!eng.shore || eng.shore.phase === 'fight')) finger.direction = -1;
      if (finger.direction !== previous) finger.x = e.clientX;
      if (!eng.firstRun && !finger.dashed && finger.y - e.clientY > finger.dashDistance &&
          Math.abs(e.clientX - finger.x) < finger.dashDistance) {
        syncFingers();
        finger.dashed = true;
        eng.triggerDash();
      }
      if (e.clientY > finger.y - 12) finger.dashed = false;
    }
    syncFingers();
  }

  function end(e) {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    fingers.delete(e.pointerId);
    if (finger === fireFinger) {
      if (e.type !== 'pointerup') global.GameEngine.touchState.fireTap = false;
      fireFinger = null;
    } else if (finger === movementFinger) {
      movementFinger = null;
      for (const other of fingers.values()) if (!other.fire) movementFinger = other;
    }
    syncFingers();
  }

  function bindInput() {
    buttons.left = byId('touch-left-btn');
    buttons.right = byId('touch-right-btn');
    buttons.fire = byId('touch-fire-btn');
    buttons.switch = byId('touch-switch-btn');
    for (const action of ['left', 'right', 'fire']) {
      const button = buttons[action];
      button.addEventListener('pointerdown', e => begin(e, action));
      button.addEventListener('lostpointercapture', end);
    }
    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('blur', reset);
    window.addEventListener('pagehide', reset);
    document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
    global.resetAllInputs = reset;
    global.GameUI._fastTap(buttons.switch, () => {
      if (!canPlay()) return;
      global.GameEngine.cycleWeapon(1);
      buttons.switch.classList.add('pressed');
      setTimeout(() => buttons.switch.classList.remove('pressed'), 110);
    }, null, 120);
  }

  function setPanel(panel) {
    const card = byId('modal-controls');
    card.dataset.panel = panel;
    for (const tab of card.querySelectorAll('[data-page]')) {
      tab.setAttribute('aria-pressed', String(tab.dataset.page === panel));
    }
    card.querySelector('.controls-card').scrollTop = 0;
    if (panel === 'offline') global.PocketGame?.refresh();
    global.GameUI._resetUntil = 0;
    byId('btn-reset-save').textContent = global.I18n.t('btnResetSave');
  }

  function readLayout(zoom) {
    const hud = getComputedStyle(byId('hud'));
    const fire = getComputedStyle(byId('touch-fire-btn'));
    const scale = 1 / zoom;
    return {
      left: Math.round(parseFloat(hud.paddingLeft) * scale),
      right: Math.round(parseFloat(hud.paddingRight) * scale),
      textTop: Math.ceil((parseFloat(hud.paddingTop) + (innerHeight > innerWidth ? 165 : 92)) * scale),
      bottom: Math.ceil((parseFloat(hud.paddingBottom) + parseFloat(fire.height) + 4) * scale),
      scale
    };
  }

  function bindHaptics() {
    if (typeof navigator.vibrate !== 'function') return;
    byId('phone-haptics').classList.remove('hidden');
    let nextPulse = 0;
    function pulse(ms) {
      if (prefs.rumble !== 'on' || !global.GameUI.touchVisible || !canPlay()) return;
      const now = performance.now();
      if (now < nextPulse) return;
      nextPulse = now + 140;
      try { navigator.vibrate(ms); } catch (_) { /* Host can disallow haptics. */ }
    }
    // Discrete actions only, even when holding down an automatic weapon.
    const bus = global.EventBus;
    bus.on('player:dash', () => pulse(9));
    bus.on('player:hurt', () => pulse(24));
    bus.on('weapon:ready', e => { if (e.perfect) pulse(14); });
    bus.on('enemy:killed', e => { if (e.zombie?.isBoss || e.combo % 5 === 0) pulse(18); });
  }

  function init() {
    readPreferences();
    applyPreferences();
    bindInput();
    bindHaptics();
    global.PocketGame?.init();
    const panel = byId('modal-controls');
    for (const button of panel.querySelectorAll('[data-pref]')) {
      button.addEventListener('click', () => {
        prefs[button.dataset.pref] = button.value;
        global.GameUI._playUi('tap');
        applyPreferences();
        if (button.dataset.pref === 'size') global.refreshGameViewport();
        try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (_) {}
      });
    }
    for (const tab of panel.querySelectorAll('[data-page]')) {
      tab.addEventListener('click', () => {
        global.GameUI._playUi('tap');
        setPanel(tab.dataset.page);
      });
    }
    byId('phone-defaults').addEventListener('click', () => {
      global.GameUI._playUi('tap');
      Object.assign(prefs, defaults);
      applyPreferences();
      global.refreshGameViewport();
      try { localStorage.removeItem(key); } catch (_) {}
    });
    setPanel('pad');
  }

  global.MobileControls = { init, setPanel, readLayout, get rate() { return prefs.rate; } };
})(window);

