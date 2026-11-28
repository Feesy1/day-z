(function (global) {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let worldZoom = 1;
  let worldW = window.innerWidth;
  let worldH = window.innerHeight;
  let lastTime = performance.now();
  let lastRenderTime = 0;
  let menuAnimTime = 0;
  const pauseReasons = new Set();

  // Single uniform 1:1 world viewport scale (closer camera on mobile landscape + zero aspect distortion!)
  function computeWorldViewport(rawW, rawH) {
    const rw = Math.max(320, rawW || 1280);
    const rh = Math.max(240, rawH || 720);
    const isShortLandscape = rh <= 540 && rw > rh;
    const baseH = isShortLandscape ? 465 : 560;
    const baseW = isShortLandscape ? 600 : 620;
    const z = Math.min(1, Math.max(0.62, Math.min(rw / baseW, rh / baseH)));
    return {
      zoom: z,
      w: rw / z,
      h: rh / z
    };
  }
  global.computeWorldViewport = computeWorldViewport;

  // Full crisp Retina DPR up to 2.0 on both Desktop and iPhone/Android (zero detail/sharpness loss!)
  function getOptimalDpr() {
    const raw = window.devicePixelRatio || 1;
    return Math.min(raw, 2.0);
  }

  function resizeCanvas() {
    const dpr = getOptimalDpr();
    viewW = Math.max(1, window.innerWidth || 1280);
    viewH = Math.max(1, window.innerHeight || 720);
    const wv = computeWorldViewport(viewW, viewH);
    worldZoom = wv.zoom;
    worldW = wv.w;
    worldH = wv.h;
    global.__WORLD_ZOOM__ = worldZoom;
    canvas.width = Math.max(1, Math.floor(viewW * dpr));
    canvas.height = Math.max(1, Math.floor(viewH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    global.GameEngine.setViewport(worldW, worldH, global.GameUI && global.GameUI.touchVisible);
    if (global.GameUI && global.GameUI.syncRotateHint) {
      global.GameUI.syncRotateHint();
    }
    if (global.GameUI && global.GameUI.currentScreen === 'journal') {
      global.GameUI.renderCityMap();
    }
  }

  function bindInputHandlers() {
    window.addEventListener('resize', resizeCanvas);

    const unlockOnce = () => {
      if (!document.hidden && !global.YandexSDK.adActive) {
        pauseReasons.delete('blur');
        pauseReasons.delete('visibility');
        if (pauseReasons.size === 0) global.AudioEngine.setExternalPause(false);
      }
      global.AudioEngine.unlock();
      if (!global.GameEngine.active && global.AudioEngine.musicMode === 'none') {
        global.AudioEngine.setMusicMode('menu');
      }
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('mousedown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('click', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('keydown', (e) => {
      const eng = global.GameEngine;
      if (!eng.active) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (eng.paused) global.GameUI.closePause();
        else global.GameUI.openPause();
        return;
      }

      if (eng.paused || eng.ended) return;

      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        if (e.code === 'Enter' || e.code === 'NumpadEnter') {
          e.preventDefault();
          return;
        }
      }

      eng.keys[e.code] = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') eng.lastMoveDir = -1;
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') eng.lastMoveDir = 1;
      if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Digit1') eng.selectWeaponSlot(0);
      else if (e.code === 'Digit2') eng.selectWeaponSlot(1);
      else if (e.code === 'Digit3') eng.selectWeaponSlot(2);
      else if (e.code === 'Digit4') eng.selectWeaponSlot(3);
      else if (e.code === 'KeyQ') eng.cycleWeapon(-1);
      else if (e.code === 'KeyE') eng.cycleWeapon(1);
      else if (e.code === 'KeyR') eng.triggerReload();
      else if (e.code === 'KeyH') eng.useMedkit();
      else if (e.code === 'KeyG') eng.throwGrenade();
      else if (e.code === 'KeyT') eng.deployTurret();
      else if (e.code === 'KeyM') eng.deployExoMech();
      else if (e.code === 'KeyF') eng.callAirstrike();
      else if (e.code === 'KeyC') eng.useShieldPotion();
    });

    window.addEventListener('keyup', (e) => {
      global.GameEngine.keys[e.code] = false;
    });

    window.addEventListener('wheel', (e) => {
      const eng = global.GameEngine;
      if (!eng.active || eng.paused || eng.ended) return;
      eng.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });

    canvas.addEventListener('pointerdown', (e) => {
      const eng = global.GameEngine;
      if (!eng.active && global.GameUI && global.GameUI.currentScreen === 'journal' && global.WorldMapRenderer) {
        const list = global.GameUI.getActiveDayMissions ? global.GameUI.getActiveDayMissions() : [];
        const hitSlot = global.WorldMapRenderer.findMissionAt
          ? global.WorldMapRenderer.findMissionAt(e.clientX, e.clientY, viewW, viewH, list)
          : -1;
        if (hitSlot !== -1 && list[hitSlot]) {
          global.AudioEngine.playUiClick();
          global.GameUI.openMissionBriefing(list[hitSlot]);
        }
        return;
      }
      if (!eng.active || eng.paused || eng.ended) return;
      if (e.pointerType === 'touch') {
        if (!global.GameUI.touchVisible) {
          global.GameUI.touchVisible = true;
          global.GameUI.syncTouchVisibility();
        }
        return;
      }
      if (e.button === 0) {
        eng.pointerShooting = true;
        eng.pointerScreenX = e.clientX / (worldZoom || 1);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (global.GameEngine.pointerShooting && e.pointerType !== 'touch') {
        global.GameEngine.pointerScreenX = e.clientX / (worldZoom || 1);
      }
    });

    // Anti-stick multi-touch hold registry (prevents stuck walk/fire on iOS Safari & Android!)
    const holdEntries = [];
    const clearAllTouchHolds = () => {
      for (let i = 0; i < holdEntries.length; i++) {
        const h = holdEntries[i];
        h.pointers.clear();
        h.btn.classList.remove('pressed');
        global.GameEngine.touchState[h.key] = false;
      }
      global.GameEngine.pointerShooting = false;
    };

    const releasePointerEverywhere = (pointerId) => {
      if (pointerId === undefined || pointerId === null) return;
      for (let i = 0; i < holdEntries.length; i++) {
        const h = holdEntries[i];
        if (h.pointers.delete(pointerId) && h.pointers.size === 0) {
          h.btn.classList.remove('pressed');
          global.GameEngine.touchState[h.key] = false;
        }
      }
    };

    window.addEventListener('pointerup', (e) => {
      global.GameEngine.pointerShooting = false;
      releasePointerEverywhere(e.pointerId);
    });
    window.addEventListener('pointercancel', (e) => {
      global.GameEngine.pointerShooting = false;
      releasePointerEverywhere(e.pointerId);
    });
    window.addEventListener('touchend', (e) => {
      if (!e.touches || e.touches.length === 0) {
        clearAllTouchHolds();
      }
    }, { passive: true });
    window.addEventListener('touchcancel', () => {
      clearAllTouchHolds();
    }, { passive: true });
    window.addEventListener('blur', () => {
      global.GameEngine.keys = {};
      clearAllTouchHolds();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        global.GameEngine.keys = {};
        clearAllTouchHolds();
      }
    });

    function bindHoldButton(id, key) {
      const btn = document.getElementById(id);
      if (!btn) return;
      const pointers = new Set();
      holdEntries.push({ btn: btn, key: key, pointers: pointers });

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        global.AudioEngine.unlock();
        pointers.add(e.pointerId);
        if (key === 'left') global.GameEngine.lastMoveDir = -1;
        else if (key === 'right') global.GameEngine.lastMoveDir = 1;
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        btn.classList.add('pressed');
        global.GameEngine.touchState[key] = true;
      });
      const release = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size === 0) {
          btn.classList.remove('pressed');
          global.GameEngine.touchState[key] = false;
        }
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
    }

    bindHoldButton('touch-left-btn', 'left');
    bindHoldButton('touch-right-btn', 'right');
    bindHoldButton('touch-fire-btn', 'fire');

    const switchBtn = document.getElementById('touch-switch-btn');
    if (switchBtn) {
      switchBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        global.AudioEngine.unlock();
        switchBtn.classList.add('pressed');
        global.GameEngine.cycleWeapon(1);
        setTimeout(() => switchBtn.classList.remove('pressed'), 140);
      });
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);

    // Smooth 60 FPS frame pacer on mobile/high-refresh (120Hz ProMotion) screens:
    // halves GPU/CPU power draw and prevents iPhone thermal throttling while keeping 100% Retina sharpness!
    const isMob = global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice();
    if (isMob && lastRenderTime > 0 && (now - lastRenderTime) < 15.6) {
      return;
    }
    lastRenderTime = now;

    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (viewW < 2 || viewH < 2 || canvas.width < 2 || canvas.height < 2) return;

    try {
      const dpr = getOptimalDpr();
      const eng = global.GameEngine;
      if (eng.active) {
        ctx.setTransform(dpr * worldZoom, 0, 0, dpr * worldZoom, 0, 0);
        eng.update(dt);
        global.GameRenderer.renderWorld(ctx, worldW, worldH, eng);
      } else if (global.GameUI && global.GameUI.currentScreen === 'journal' && global.WorldMapRenderer) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        menuAnimTime += dt;
        const selDay = global.GameData.DAYS[global.GameUI.selectedDayIndex] || global.GameData.DAYS[0];
        global.WorldMapRenderer.render(ctx, viewW, viewH, menuAnimTime, selDay ? selDay.biome : 'suburbs');
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        menuAnimTime += dt;
        global.GameRenderer.renderMenuBackground(ctx, viewW, viewH, menuAnimTime);
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('[ZDay frame error]', err);
      }
    }
  }

  async function boot() {
    const loadBar = document.getElementById('loading-bar-fill');
    const loadPct = document.getElementById('loading-pct');
    const setLoadProg = (pct) => {
      const p = Math.max(0, Math.min(100, Math.round(pct)));
      if (loadBar) loadBar.style.width = p + '%';
      if (loadPct) loadPct.textContent = p + '%';
    };
    setLoadProg(8);

    // 1. Yandex Games SDK init
    await global.YandexSDK.init({
      onPause: (reason) => {
        const tag = reason || 'system';
        pauseReasons.add(tag);
        global.AudioEngine.setExternalPause(true);
        const eng = global.GameEngine;
        if (eng.active && !eng.paused && !eng.ended) {
          if (tag === 'ad') eng.setPaused(true);
          else global.GameUI.openPause();
        }
      },
      onResume: (reason) => {
        const tag = reason || 'system';
        pauseReasons.delete(tag);
        if (pauseReasons.size === 0) {
          global.AudioEngine.setExternalPause(false);
        }
        const pauseModal = document.getElementById('modal-pause');
        const userPaused = pauseModal && !pauseModal.classList.contains('hidden');
        if (tag === 'ad' && pauseReasons.size === 0 && !userPaused) {
          if (global.GameEngine.active && !global.GameEngine.ended) {
            global.GameEngine.setPaused(false);
          }
        }
      }
    });

    setLoadProg(18);

    // 2. Load Cloud/Local save
    await global.SaveManager.init();
    if (global.SaveManager.state.lang && !global.YandexSDK.isYandexEnv) {
      global.I18n.setLang(global.SaveManager.state.lang);
    } else {
      global.I18n.applyDom();
    }
    setLoadProg(25);

    // 3. Preload all 2D backgrounds, weapons & modular character puppets with unified 1:1 progress
    await global.GameRenderer.preloadAll((frac) => {
      setLoadProg(25 + frac * 73);
    });

    // 4. Init Audio, EventBus subscriptions, Engine, UI
    global.AudioEngine.init(global.SaveManager.state.muted, global.SaveManager.state.musicOff);
    global.AudioEngine.bindEvents(global.EventBus);
    global.EventBus.on('mission:banner', (e) => global.GameUI.showBanner(e.text));
    global.EventBus.on('mission:radio', (e) => global.GameUI.showRadio(e.sender, e.text, e.portrait));
    global.GameEngine.onMissionEnd = (res) => global.GameUI.showMissionResult(res);
    global.GameEngine.onPrologueEnd = () => global.GameUI.handlePrologueComplete();
    global.GameEngine.onHudUpdate = (force) => global.GameUI.updateHud(force);

    global.GameUI.init();
    bindInputHandlers();
    resizeCanvas();

    setLoadProg(100);

    // 5. Show Menu & notify Yandex LoadingAPI.ready() after 1 rendered frame at 100%
    requestAnimationFrame(() => {
      setTimeout(() => {
        global.GameUI.showScreen('menu');
        global.YandexSDK.signalLoadingReady();
      }, 90);
    });

    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  boot();
})(window);
