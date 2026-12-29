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
    fps: ['off', 'on'],
    rumble: ['off', 'on']
  };
  const byId = id => document.getElementById(id);
  const prefs = { ...defaults, rate: 'auto', fps: 'off', rumble: 'off' };
  const fingers = new Map();
  const buttons = {};
  let fireFinger = null;
  let movementFinger = null;

  let meter = null;
  let sampleStart = null, frames = 0;
  function resetFps() {
    if (sampleStart === null) return;
    if (meter) meter.textContent = '';
    sampleStart = null;
    frames = 0;
  }
  // Count completed combat frames, not browser callbacks or physics ticks.
  function recordFrame(now) {
    if (!meter) return;
    if (sampleStart === null) {
      sampleStart = now;
      return;
    }
    frames++;
    const elapsed = now - sampleStart;
    if (elapsed < 1000) return;
    const value = Math.round(frames * 1000 / elapsed) + ' FPS';
    if (meter.textContent !== value) meter.textContent = value;
    sampleStart = now;
    frames = 0;
  }

  // The SVG path is normalized to 100. Only its dash offset changes during
  // cooldown. Do not recalculate geometry or allocate a mask on each tick.
  function setDial(dial, percent) {
    const arc = dial.lastElementChild;
    if (arc) arc.setAttribute('stroke-dashoffset', Math.max(0, Math.min(100, 100 - percent)));
  }

  function readPreferences() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      for (const name of Object.keys(choices)) {
        if (choices[name].includes(stored?.[name])) prefs[name] = stored[name];
      }
    } catch (_) { /* Private browsing can disable local storage. */ }
  }

  function savePreferences() {
    // The pad, video and haptics panels share a single storage entry.
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (_) {}
  }

  function applyPreferences() {
    const body = document.body;
    body.dataset.fireHand = prefs.hand;
    body.dataset.padSize = prefs.size;
    body.dataset.aim = prefs.aim;
    resetFps();
    byId('phone-show-fps').checked = prefs.fps === 'on';
    meter = prefs.fps === 'on' ? byId('hud-fps') : null;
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
      aim: 0, fireTap: false, moveTap: 0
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
    const previous = state.left ? -1 : state.right ? 1 : 0;
    state.left = movementFinger?.direction === -1 && (!eng.shore || eng.shore.phase === 'fight');
    state.right = movementFinger?.direction === 1;
    if (state.left || state.right) {
      eng.lastMoveDir = movementFinger.direction;
      // Remember the latest turn until the simulation sees it, even when the
      // whole tap fits between frames. A stationary thumb never queues repeats.
      if (movementFinger.direction !== previous) state.moveTap = movementFinger.direction;
    }
    state.fire = !!fireFinger;
    if (fireFinger) state.aim = fireFinger.direction;
    else if (!state.fireTap) state.aim = 0;
    syncVisuals();
  }

  function tapDrum(e) {
    const eng = global.GameEngine;
    const drum = eng.shore?.drum;
    if (!drum || drum.exploded || eng.shore.beat !== 'drum' || eng.shore.phase !== 'fight' ||
        e.button !== 0 || !canPlay() || fireFinger || eng.touchState.fireTap || eng.pointerShooting) return;

    // The drum is 71 × 105 world units. Allow a little room around the rim.
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) * eng.viewWidth / rect.width + eng.cameraX;
    const y = (e.clientY - rect.top) * eng.viewHeight / rect.height;
    if (Math.abs(x - drum.x) > 46 || Math.abs(y - eng.groundY + 55) > 63) return;

    // Queue one normal shot, even when the movement thumb points away.
    e.preventDefault();
    global.AudioEngine.unlock();
    eng.touchState.aim = drum.x >= eng.player.x ? 1 : -1;
    eng.touchState.fireTap = true;
  }

  function padMidpoint() {
    const pad = buttons.pad.getBoundingClientRect();
    return pad.left + pad.width / 2;
  }

  function begin(e) {
    if (!canPlay() || (e.pointerType === 'mouse' && e.button !== 0) || fingers.has(e.pointerId)) return;
    const eng = global.GameEngine;
    const fire = e.currentTarget === buttons.fire;
    const finger = { fire, x: e.clientX, y: e.clientY, direction: 0 };
    if (!fire) {
      // Capture the entire pad, including the seam and the space above/below
      // each arrow. Switching sides never changes the fire pointer's owner.
      finger.midpoint = padMidpoint();
      finger.direction = e.clientX < finger.midpoint ? -1 : 1;
      finger.dashDistance = Math.max(42, buttons.right.offsetHeight * .76);
    }
    if (eng.shore && eng.shore.phase !== 'fight' && finger.direction !== 1) return;
    e.preventDefault();
    e.stopPropagation();
    global.AudioEngine.unlock();

    if (fire) {
      // Zero lets the player turn with the arrows in either press order.
      // Only a deliberate crosshair swipe overrides movement for this burst.
      // Overlapping thumbs keep one continuous burst. The first owns aim
      // until lifted, and the next contact takes over without a second tap.
      if (!fireFinger) {
        fireFinger = finger;
        eng.touchState.fireTap = true;
      }
      finger.swipeDistance = Math.max(22, buttons.fire.offsetWidth * .28);
    } else {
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
    // With another mouse button down, releasing primary sends pointermove.
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) return end(e, true);
    const eng = global.GameEngine;
    if (finger.fire) {
      if (prefs.aim === 'movement' || (eng.shore && eng.shore.phase !== 'fight')) return;
      // A reversal must cross a small dead zone. Sliding back to the middle
      // does not cancel the last deliberate direction.
      const distance = e.clientX - finger.x;
      if (Math.abs(distance) < finger.swipeDistance || Math.abs(distance) < Math.abs(e.clientY - finger.y)) return;
      finger.direction = Math.sign(distance);
      finger.x = e.clientX;
      finger.y = e.clientY;
    } else {
      const previous = finger.direction;
      if (e.clientX > finger.midpoint + 3) finger.direction = 1;
      else if (e.clientX < finger.midpoint - 3 && (!eng.shore || eng.shore.phase === 'fight')) finger.direction = -1;
      if (finger.direction !== previous) {
        // A diagonal crossing is a turn. Measure any subsequent dash from here.
        finger.x = e.clientX;
        finger.y = e.clientY;
      }
      const rise = finger.y - e.clientY;
      if (finger === movementFinger && !eng.firstRun && !finger.dashed && rise > finger.dashDistance &&
          Math.abs(e.clientX - finger.x) < rise * .75) {
        syncFingers();
        finger.dashed = true;
        eng.triggerDash();
      }
      if (e.clientY > finger.y - 12) finger.dashed = false;
    }
    syncFingers();
  }

  function end(e, released = e.type === 'pointerup') {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    fingers.delete(e.pointerId);
    if (finger === fireFinger) {
      fireFinger = null;
      for (const other of fingers.values()) {
        if (!other.fire) continue;
        // Changing thumbs must not turn a backpedalling hero around. A swipe
        // made by the new thumb already carries its own direction.
        if (!other.direction) other.direction = finger.direction;
        fireFinger = other;
        break;
      }
      if (!released && !fireFinger) {
        global.GameEngine.touchState.fireTap=false;
        global.GameEngine.keys.nextShot=null;
      }
    } else if (finger === movementFinger) {
      if (!released) global.GameEngine.touchState.moveTap = 0;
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
    buttons.pad = buttons.left.parentElement;
    for (const area of [buttons.pad, buttons.fire]) {
      area.addEventListener('pointerdown', begin);
      area.addEventListener('lostpointercapture', end);
    }
    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    window.addEventListener('blur', reset);
    window.addEventListener('pagehide', reset);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { reset(); resetFps(); }
    });
    // The pier hides left and fire between encounters. A stationary thumb
    // sends no pointermove when that happens. Keep forward and the physical
    // trigger held, but never carry a reverse aim into the next encounter.
    global.EventBus.on('pier:beat', () => {
      const eng = global.GameEngine;
      if (eng.shore?.phase !== 'advance' || !fingers.size) return;
      for (const finger of fingers.values()) {
        if (finger.fire || finger.direction <= 0) finger.direction = 0;
        else movementFinger = finger;
      }
      if (eng.touchState.moveTap < 0) eng.touchState.moveTap = 0;
      syncFingers();
    });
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

  let layoutPixels;
  function readLayout(zoom, zoomOnly = false) {
    if (!zoomOnly || !layoutPixels) {
      // Only a viewport or layout change can move a captured thumb in CSS space.
      if (movementFinger) {
        const midpoint = padMidpoint();
        for (const finger of fingers.values()) if (!finger.fire) finger.midpoint = midpoint;
      }
      const hud = getComputedStyle(byId('hud'));
      const fire = getComputedStyle(byId('touch-fire-btn'));
      layoutPixels = {
        left: parseFloat(hud.paddingLeft), right: parseFloat(hud.paddingRight),
        top: parseFloat(hud.paddingTop) + (innerHeight > innerWidth ? 165 : 92),
        bottom: parseFloat(hud.paddingBottom) + parseFloat(fire.height) + 4
      };
    }
    const scale = 1 / zoom;
    return {
      left: Math.round(layoutPixels.left * scale),
      right: Math.round(layoutPixels.right * scale),
      textTop: Math.ceil(layoutPixels.top * scale),
      bottom: Math.ceil(layoutPixels.bottom * scale),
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
    applyPreferences();
    bindInput();
    bindHaptics();
    global.PocketGame?.init();
    const panel = byId('modal-controls');
    byId('phone-show-fps').addEventListener('change', event => {
      prefs.fps = event.target.checked ? 'on' : 'off';
      applyPreferences();
      savePreferences();
    });
    for (const button of panel.querySelectorAll('[data-pref]')) {
      button.addEventListener('click', () => {
        prefs[button.dataset.pref] = button.value;
        global.GameUI._playUi('tap');
        applyPreferences();
        if (button.dataset.pref === 'size') global.refreshGameViewport();
        savePreferences();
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
      savePreferences();
    });
    setPanel('pad');
  }

  // WebGL is created before input handlers. Read the device preference in
  // time for its initial GPU request, without waiting for the UI to bind.
  readPreferences();
  global.MobileControls = { init, tapDrum, setPanel, readLayout, recordFrame, resetFps, setDial, get rate() { return prefs.rate; } };
})(window);

