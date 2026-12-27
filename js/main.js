(function (global) {
  'use strict';

  const app = document.getElementById('app');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
  const puppetCanvas = document.getElementById('puppet-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let canvasDpr = 1;
  let worldZoom = 1;
  let worldW = window.innerWidth;
  let worldH = window.innerHeight;
  let lastTime = performance.now();
  let lastRenderTime = 0;
  let lastMapRenderTime = 0;
  let menuAnimTime = 0;
  let dynResScale = 1.0;
  let sampleMs = 0, sampledFrames = 0, stableWindows = 0, slowWindows = 0;
  let dynResCooldown = 0, currentRate = '';
  let combatLayersVisible = false;
  let frozenCombatDrawn = false;
  let staticMenuPainted = false;
  let lastObservedScreen = '';
  const pauseReasons = new Set();

  // Match the horizontal span of a 16:9 desktop at the usual 640 world units.
  // Keep vertical room for jumps and the HUD when browser bars shorten the view.
  const referenceWidth = 640 * 16 / 9;
  function computeWorldViewport(rawW, rawH) {
    const rw = Math.max(320, rawW || 1280);
    const rh = Math.max(240, rawH || 720);
    if (rw > rh && isMobileFast()) {
      const zoom = Math.min(rh / 512, Math.max(rh / 640, rw / referenceWidth));
      return {zoom, w: rw / zoom, h: rh / zoom};
    }
    // Keep room for a full pose plus HUD. Very tall displays reserve the
    // extra height for the skyline and foreground, not for taller scenery.
    const short = rw > rh && rh <= 540;
    const z = rh >= 640 && rw >= 1070
      ? Math.min(1.85, rw / 1070, rh / 640)
      : Math.min(1, Math.max(.43, Math.min(rw / 620, rh / (short ? 552 : 604))));
    return {
      zoom: z,
      w: rw / z,
      h: rh / z
    };
  }
  global.computeWorldViewport = computeWorldViewport;

  // Device detection is independent of the visible touch controls.
  const FORCE_MOBILE_QA = typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search);
  const IS_MOBILE_HARDWARE = FORCE_MOBILE_QA || (typeof navigator !== 'undefined' && (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 960)
  ));
  global.__IS_MOBILE_DEVICE__ = IS_MOBILE_HARDWARE;
  global.__DYN_RES_SCALE__ = 1.0;
  if (IS_MOBILE_HARDWARE && typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.add('is-mobile-gpu');
  }

  function isMobileFast() {
    if (IS_MOBILE_HARDWARE || global.__IS_MOBILE_DEVICE__) return true;
    if (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice()) {
      global.__IS_MOBILE_DEVICE__ = true;
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.classList.add('is-mobile-gpu');
      }
      return true;
    }
    return false;
  }

  function getOptimalDpr() {
    const raw = window.devicePixelRatio || 1;
    if (isMobileFast()) {
      // Allow native phone resolution up to three megapixels per layer.
      // The governor only changes the backing buffers, never camera distance.
      const pixels = global.ArtQuality.get().phonePixelBudget;
      const native = Math.min(raw, 3, Math.sqrt(pixels / (viewW * viewH)));
      return Math.min(native, Math.max(1, native * dynResScale));
    }
    return Math.min(raw, 2.0);
  }

  function syncCombatLayers(show) {
    if (combatLayersVisible === show) return;
    combatLayersVisible = show;
    if (puppetCanvas) puppetCanvas.classList.toggle('hidden', !show);
    if (fxCanvas) fxCanvas.classList.toggle('hidden', !show);
    if (!show) {
      if (global.SpineWebGL && global.SpineWebGL.clearLayer) global.SpineWebGL.clearLayer();
      if (fxCtx && fxCanvas) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  function resizeCanvas() {
    const width = app.clientWidth || window.innerWidth;
    const height = app.clientHeight || window.innerHeight;
    // Some mobile hosts expose a temporary 1×1 surface when remounting
    // a view. Keep the last camera, orientation and touches until it settles.
    if (width < 2 || height < 2) return;
    const wasLandscape = viewW > viewH;
    viewW = width;
    viewH = height;
    const eng = global.GameEngine;
    if (wasLandscape !== (viewW > viewH) && isMobileFast()) {
      global.resetAllInputs?.();
      if (eng.active && !eng.paused && !eng.ended && !eng._finish && eng.elapsed > 1) global.GameUI.openPause();
    }
    const wv = computeWorldViewport(viewW, viewH);
    worldZoom = wv.zoom;
    worldW = wv.w;
    worldH = wv.h;
    global.__WORLD_ZOOM__ = worldZoom;
    resizeBuffers();
    eng.setViewport(worldW, worldH, !!global.GameUI?.touchVisible);
    if (global.GameUI && global.GameUI.syncRotateHint) {
      global.GameUI.syncRotateHint();
    }
    if (global.GameUI && global.GameUI.currentScreen === 'journal') {
      global.GameUI.renderCityMap();
    }
  }

  global.refreshGameViewport = resizeCanvas;
  let pendingResize = 0;
  function scheduleResize() {
    if (pendingResize) return;
    pendingResize = requestAnimationFrame(() => {
      pendingResize = 0;
      resizeCanvas();
    });
  }

  function resizeBuffers() {
    const dpr = canvasDpr = getOptimalDpr();
    // Both the WebGL and Canvas stages use floor(worldSize * pixelRatio).
    // Avoid losing a row of pixels on a fractional zoom at native resolution.
    const ratio = global.__WORLD_DPR__ = dpr * worldZoom + 1e-10;
    const cw = Math.max(1, Math.floor(worldW * ratio));
    const ch = Math.max(1, Math.floor(worldH * ratio));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    if (fxCanvas && (fxCanvas.width !== cw || fxCanvas.height !== ch)) {
      fxCanvas.width = cw;
      fxCanvas.height = ch;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    staticMenuPainted = false;
    frozenCombatDrawn = false;
  }

  function bindInputHandlers() {
    global.ArtQuality.onChange(() => {
      if (!isMobileFast()) return;
      dynResScale = global.__DYN_RES_SCALE__ = 1;
      resetFrameSample();
      resizeBuffers();
    });
    window.addEventListener('resize', scheduleResize);
    window.visualViewport?.addEventListener('resize', scheduleResize);
    if (global.ResizeObserver) new ResizeObserver(() => {
      if (app.clientWidth !== viewW || app.clientHeight !== viewH) scheduleResize();
    }).observe(app);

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
      if (!eng.active || eng.ended || global.YandexSDK.adActive || document.hidden) return;
      if (e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (!document.getElementById('modal-controls').classList.contains('hidden')) {
          document.getElementById('btn-close-controls').click();
          return;
        }
        if (eng.paused) global.GameUI.closePause();
        else global.GameUI.openPause();
        return;
      }
      if (e.code === 'KeyH' && global.ArtTestLocation && global.ArtTestLocation.active) {
        e.preventDefault();
        global.ArtTestLocation.toggleUiHidden();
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
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyF') {
        e.preventDefault();
        eng.triggerDash();
      }
    });

    window.addEventListener('keyup', (e) => {
      global.GameEngine.keys[e.code] = false;
    });

    window.addEventListener('wheel', (e) => {
      const eng = global.GameEngine;
      if (!eng.active || eng.paused || eng.ended) return;
      eng.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    const hudRoot = document.getElementById('hud');
    if (hudRoot) hudRoot.addEventListener('contextmenu', (e) => e.preventDefault());

    global.MobileControls.init();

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
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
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
      if (global.GameEngine.pointerShooting && e.pointerType === 'mouse') {
        global.GameEngine.pointerScreenX = e.clientX / (worldZoom || 1);
      }
    });

    const releaseMouse = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (global.JaegerProto) global.JaegerProto.pointerFire = false;
      global.GameEngine.pointerShooting = false;
    };
    window.addEventListener('pointerup', releaseMouse);
    window.addEventListener('pointercancel', releaseMouse);
  }

  function isBlockingModalOpen() {
    const ids = ['modal-signals','modal-comic', 'modal-briefing', 'modal-slots', 'modal-controls', 'modal-dev'];
    for (let i = 0; i < ids.length; i++) {
      const el = document.getElementById(ids[i]);
      if (el && !el.classList.contains('hidden')) return true;
    }
    return false;
  }

  function resetFrameSample() {
    stableWindows = slowWindows = sampleMs = sampledFrames = 0;
    dynResCooldown = .65;
  }

  function sampleFrame(ms, eco) {
    // Require sustained pressure. Loading a new atlas or taking a call must
    // never make the next frame softer. Recover with additional headroom.
    if (ms > 250 || ms <= 0) return resetFrameSample();
    if (dynResCooldown > 0) {
      dynResCooldown -= ms / 1000;
      return;
    }
    sampleMs += Math.min(ms, 90);
    sampledFrames++;
    if (sampleMs < 675) return;
    const average = sampleMs / sampledFrames;
    sampledFrames = sampleMs = 0;
    slowWindows = average > (eco ? 39 : 21) ? slowWindows + 1 : 0;
    stableWindows = average < (eco ? 34.6 : 17.65) ? stableWindows + 1 : 0;
    const next = slowWindows >= 2 ? Math.max(.82, dynResScale - .09)
      : stableWindows >= 5 ? Math.min(1, dynResScale + .09) : dynResScale;
    if (Math.abs(next - dynResScale) < .001) return;
    dynResScale = global.__DYN_RES_SCALE__ = +next.toFixed(2);
    resetFrameSample();
    if (getOptimalDpr() !== canvasDpr) resizeBuffers();
  }

  function frame(now) {
    requestAnimationFrame(frame);

    if (document.hidden) {
      lastTime = now;
      return;
    }

    const isMob = isMobileFast();
    const rate = isMob ? global.MobileControls.rate : 'max';
    if (currentRate !== rate) {
      currentRate = rate;
      resetFrameSample();
    }
    const rawDeltaMs = lastRenderTime > 0 ? (now - lastRenderTime) : 16.6;
    // Auto halves 120 Hz, leaves 60/90 Hz intact. Eco takes every second,
    // third or fourth refresh, depending on the display.
    const interval = rate === 'eco' ? 29 : rate === 'auto' ? 9.5 : 0;
    if (lastRenderTime > 0 && rawDeltaMs < interval) return;
    lastRenderTime = now;

    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (viewW < 2 || viewH < 2 || canvas.width < 2 || canvas.height < 2) return;

    try {
      const eng = global.GameEngine;
      const curScr = (global.GameUI && global.GameUI.currentScreen) || 'menu';
      if (curScr !== lastObservedScreen) {
        lastObservedScreen = curScr;
        staticMenuPainted = false;
        resetFrameSample();
      }

      if ((!eng.active || eng.paused || eng.ended) && (eng.touchState.left || eng.touchState.right || eng.touchState.fire || eng.pointerShooting)) {
        if (global.resetAllInputs) global.resetAllInputs();
      }

      if (eng.active) {
        syncCombatLayers(true);
        // Zero-Watt Pause / Victory / Defeat Freeze: render 1 crisp frame then let the GPU sleep!
        if (eng.paused || eng.ended) {
          if (frozenCombatDrawn) return;
          frozenCombatDrawn = true;
        } else {
          frozenCombatDrawn = false;
          if (isMob) sampleFrame(rawDeltaMs, rate === 'eco');
        }

        const ratio = global.__WORLD_DPR__;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        if (fxCtx) fxCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
        eng.update(dt);
        global.GameRenderer.renderWorld(ctx, worldW, worldH, eng, fxCtx);
      } else {
        syncCombatLayers(false);
        frozenCombatDrawn = false;
        if (global.ArtCharMaterials && global.ArtCharMaterials.tickNormalQueue) {
          global.ArtCharMaterials.tickNormalQueue(false);
        }
        // The armory paints only its small live preview, never the hidden game world.
        if (curScr === 'armory') {
          if (global.GameUI.armoryTab === 'weapons') global.WeaponPreview.paint(now);
          return;
        }
        if (isMob && isBlockingModalOpen() && staticMenuPainted) return;

        const dpr = canvasDpr;
        if (curScr === 'journal' && global.WorldMapRenderer) {
          // Throttle idle map radar sweep to 24 FPS on phones (-60% idle GPU heat!)
          if (isMob && (now - lastMapRenderTime) < 40) return;
          lastMapRenderTime = now;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          menuAnimTime += isMob ? 0.041 : dt;
          const selDay = global.GameData.DAYS[global.GameUI.selectedDayIndex] || global.GameData.DAYS[0];
          global.WorldMapRenderer.render(ctx, viewW, viewH, menuAnimTime, selDay ? selDay.biome : 'suburbs');
          staticMenuPainted = true;
        } else {
          // Static Menu Key-Art needs ONLY 1 paint until resize or screen change (0 FPS idle drain!)
          if (staticMenuPainted) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          global.GameRenderer.renderMenuBackground(ctx, viewW, viewH, menuAnimTime);
          staticMenuPainted = true;
        }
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

    // 3. Init non-destructive Campaign Remaster (unless ?classic=1) & preload all assets with unified 1:1 progress
    if (global.ArtRemaster && global.ArtRemaster.initBoot) {
      global.ArtRemaster.initBoot();
    }
    await global.GameRenderer.preloadAll((frac) => {
      setLoadProg(25 + frac * 73);
    });

    // 4. Init Audio, EventBus subscriptions, Engine, UI
    const silentPreview = FORCE_MOBILE_QA && /[?&]silent=1\b/.test(location.search);
    global.AudioEngine.init(silentPreview || global.SaveManager.state.muted, global.SaveManager.state.musicOff, global.SaveManager.state.volumeLevels);
    global.AudioEngine.bindEvents(global.EventBus);
    global.EventBus.on('mission:banner', (e) => global.GameUI.showBanner(e.text));
    global.EventBus.on('mission:radio', (e) => global.GameUI.showRadio(e.sender, e.text, e.portrait));
    global.GameEngine.onMissionEnd = (res) => global.WeaponTest?.active
      ? global.WeaponTest.open() : global.GameUI.showMissionResult(res);
    global.GameEngine.onPrologueEnd = () => global.GameUI.handlePrologueComplete();
    global.GameEngine.onHudUpdate = (force) => global.GameUI.updateHud(force);

    global.GameUI.init();
    bindInputHandlers();
    resizeCanvas();

    setLoadProg(100);

    // 5. Show Menu (or direct Art_Test_Location via ?art_test=1!) & notify Yandex LoadingAPI.ready()
    const autoArtTest = typeof location !== 'undefined' && /[?&]art_test=1\b/i.test(location.search);
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (autoArtTest && global.ArtTestLocation) {
          global.ArtTestLocation.launch();
        } else if (global.GameUI.currentScreen === 'loading') {
          global.GameUI.showScreen('menu');
        }
        global.YandexSDK.signalLoadingReady();
      }, 90);
    });

    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  boot();
})(window);
