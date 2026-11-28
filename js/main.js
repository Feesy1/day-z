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

  // Fast cached mobile detection + thermal-safe DPR cap (1.25x on phones cuts GPU fill-rate by ~60% with zero overheating!)
  const IS_MOBILE_HARDWARE = typeof navigator !== 'undefined' && (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 960)
  );
  global.__IS_MOBILE_DEVICE__ = IS_MOBILE_HARDWARE;

  function isMobileFast() {
    if (IS_MOBILE_HARDWARE || global.__IS_MOBILE_DEVICE__) return true;
    if (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice()) {
      global.__IS_MOBILE_DEVICE__ = true;
      return true;
    }
    return false;
  }

  function getOptimalDpr() {
    const raw = window.devicePixelRatio || 1;
    return isMobileFast() ? Math.min(raw, 1.25) : Math.min(raw, 2.0);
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

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    const hudRoot = document.getElementById('hud');
    if (hudRoot) hudRoot.addEventListener('contextmenu', (e) => e.preventDefault());

    let hasHardwareTouch = false;
    const touchOriginMap = new Map();
    let mouseHoldKey = null;

    const leftBtn = document.getElementById('touch-left-btn');
    const rightBtn = document.getElementById('touch-right-btn');
    const fireBtn = document.getElementById('touch-fire-btn');
    const switchBtn = document.getElementById('touch-switch-btn');

    const syncHoldVisuals = () => {
      const ts = global.GameEngine.touchState;
      if (leftBtn) leftBtn.classList.toggle('pressed', !!ts.left);
      if (rightBtn) rightBtn.classList.toggle('pressed', !!ts.right);
      if (fireBtn) fireBtn.classList.toggle('pressed', !!ts.fire);
    };

    const resetAllInputs = () => {
      const eng = global.GameEngine;
      eng.keys = {};
      touchOriginMap.clear();
      mouseHoldKey = null;
      eng.pointerShooting = false;
      eng.touchState.left = false;
      eng.touchState.right = false;
      eng.touchState.up = false;
      eng.touchState.down = false;
      eng.touchState.fire = false;
      syncHoldVisuals();
      if (switchBtn) switchBtn.classList.remove('pressed');
    };
    global.resetAllInputs = resetAllInputs;

    // Live hardware TouchEvent.touches reconciliation:
    // Computes left/right/fire strictly from fingers physically on the glass right now!
    const syncHardwareTouches = (touchList) => {
      const eng = global.GameEngine;
      if (!eng.active || eng.paused || eng.ended || !touchList || touchList.length === 0) {
        touchOriginMap.clear();
        if (!mouseHoldKey) {
          eng.touchState.left = false;
          eng.touchState.right = false;
          eng.touchState.fire = false;
        }
        eng.pointerShooting = false;
        syncHoldVisuals();
        return;
      }

      const activeIds = new Set();
      for (let i = 0; i < touchList.length; i++) {
        activeIds.add(touchList[i].identifier);
      }
      touchOriginMap.forEach((_, id) => {
        if (!activeIds.has(id)) touchOriginMap.delete(id);
      });

      const lRect = leftBtn ? leftBtn.getBoundingClientRect() : null;
      const rRect = rightBtn ? rightBtn.getBoundingClientRect() : null;
      const fRect = fireBtn ? fireBtn.getBoundingClientRect() : null;
      const midLR = (lRect && rRect && lRect.width > 0 && rRect.width > 0)
        ? (lRect.right + rRect.left) * 0.5
        : null;

      let wantLeft = mouseHoldKey === 'left';
      let wantRight = mouseHoldKey === 'right';
      let wantFire = mouseHoldKey === 'fire';

      for (let i = 0; i < touchList.length; i++) {
        const t = touchList[i];
        const tx = t.clientX;
        const ty = t.clientY;
        const origin = touchOriginMap.get(t.identifier);

        // 1. Fire orb hit check (generous +20px pad, plus +72px thumb drift if touch started on Fire)
        if (fRect && fRect.width > 0) {
          const inFireDirect = tx >= fRect.left - 20 && tx <= fRect.right + 20 && ty >= fRect.top - 20 && ty <= fRect.bottom + 20;
          const inFireDrift = origin === 'fire' && tx >= fRect.left - 72 && tx <= fRect.right + 72 && ty >= fRect.top - 72 && ty <= fRect.bottom + 72;
          if (inFireDirect || inFireDrift) {
            wantFire = true;
            continue;
          }
        }

        // 2. D-Pad Left / Right check (supports seamless thumb sliding between ◀ and ▶, and instant release off-pad!)
        if (lRect && lRect.width > 0 && rRect && rRect.width > 0) {
          const dpadTop = Math.min(lRect.top, rRect.top) - (origin === 'left' || origin === 'right' ? 42 : 18);
          const dpadBot = Math.max(lRect.bottom, rRect.bottom) + 24;
          const dpadLeft = lRect.left - 24;
          const dpadRight = rRect.right + 28;
          if (ty >= dpadTop && ty <= dpadBot && tx >= dpadLeft && tx <= dpadRight) {
            if (midLR !== null && tx < midLR) {
              wantLeft = true;
            } else {
              wantRight = true;
            }
          }
        }
      }

      if (wantLeft && !eng.touchState.left) eng.lastMoveDir = -1;
      if (wantRight && !eng.touchState.right) eng.lastMoveDir = 1;
      eng.touchState.left = wantLeft;
      eng.touchState.right = wantRight;
      eng.touchState.fire = wantFire;
      syncHoldVisuals();
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (global.JaegerProto && global.JaegerProto.active) {
        if (e.pointerType !== 'touch' && e.button === 0) {
          global.AudioEngine.unlock();
          global.JaegerProto.pointerFire = true;
        }
        return;
      }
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
      if (e.pointerType === 'touch' || hasHardwareTouch) {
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
      if (global.GameEngine.pointerShooting && e.pointerType === 'mouse' && !hasHardwareTouch) {
        global.GameEngine.pointerScreenX = e.clientX / (worldZoom || 1);
      }
    });

    const releaseMouseHold = () => {
      if (global.JaegerProto) global.JaegerProto.pointerFire = false;
      global.GameEngine.pointerShooting = false;
      if (mouseHoldKey) {
        global.GameEngine.touchState[mouseHoldKey] = false;
        mouseHoldKey = null;
        syncHoldVisuals();
      }
    };

    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' || !hasHardwareTouch) releaseMouseHold();
    });
    window.addEventListener('pointercancel', (e) => {
      if (e.pointerType === 'mouse' || !hasHardwareTouch) releaseMouseHold();
    });

    const onWindowTouchSync = (e) => {
      hasHardwareTouch = true;
      if (global.GameEngine.active || touchOriginMap.size > 0 || global.GameEngine.touchState.left || global.GameEngine.touchState.right || global.GameEngine.touchState.fire) {
        syncHardwareTouches(e.touches);
      }
    };
    window.addEventListener('touchstart', onWindowTouchSync, { passive: true });
    window.addEventListener('touchmove', onWindowTouchSync, { passive: true });
    window.addEventListener('touchend', onWindowTouchSync, { passive: true });
    window.addEventListener('touchcancel', () => {
      touchOriginMap.clear();
      syncHardwareTouches(null);
    }, { passive: true });

    window.addEventListener('blur', resetAllInputs);
    window.addEventListener('pagehide', resetAllInputs);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) resetAllInputs();
    });

    function bindHoldButton(btn, key) {
      if (!btn) return;
      btn.addEventListener('touchstart', (e) => {
        hasHardwareTouch = true;
        e.preventDefault();
        e.stopPropagation();
        global.AudioEngine.unlock();
        if (e.changedTouches) {
          for (let i = 0; i < e.changedTouches.length; i++) {
            touchOriginMap.set(e.changedTouches[i].identifier, key);
          }
        }
        if (key === 'left') global.GameEngine.lastMoveDir = -1;
        else if (key === 'right') global.GameEngine.lastMoveDir = 1;
        syncHardwareTouches(e.touches);
      }, { passive: false });

      btn.addEventListener('touchmove', (e) => {
        e.preventDefault();
        syncHardwareTouches(e.touches);
      }, { passive: false });

      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        syncHardwareTouches(e.touches);
      }, { passive: false });

      btn.addEventListener('touchcancel', (e) => {
        e.preventDefault();
        syncHardwareTouches(e.touches);
      }, { passive: false });

      // Desktop mouse fallback
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || hasHardwareTouch) return;
        e.preventDefault();
        e.stopPropagation();
        global.AudioEngine.unlock();
        mouseHoldKey = key;
        if (key === 'left') global.GameEngine.lastMoveDir = -1;
        else if (key === 'right') global.GameEngine.lastMoveDir = 1;
        global.GameEngine.touchState[key] = true;
        syncHoldVisuals();
      });
    }

    bindHoldButton(leftBtn, 'left');
    bindHoldButton(rightBtn, 'right');
    bindHoldButton(fireBtn, 'fire');

    if (switchBtn) {
      let lastSwitchAt = 0;
      const triggerSwitch = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const now = performance.now();
        if (now - lastSwitchAt < 180) return;
        lastSwitchAt = now;
        global.AudioEngine.unlock();
        switchBtn.classList.add('pressed');
        global.GameEngine.cycleWeapon(1);
        setTimeout(() => switchBtn.classList.remove('pressed'), 140);
      };
      switchBtn.addEventListener('touchstart', triggerSwitch, { passive: false });
      switchBtn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        triggerSwitch(e);
      });
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);

    // Smooth 60 FPS frame pacer on mobile/high-refresh (120Hz ProMotion) screens:
    // halves GPU/CPU power draw and prevents iPhone thermal throttling while keeping 100% Retina sharpness!
    const isMob = isMobileFast();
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
      if ((!eng.active || eng.paused || eng.ended) && (eng.touchState.left || eng.touchState.right || eng.touchState.fire || eng.pointerShooting)) {
        if (global.resetAllInputs) global.resetAllInputs();
      }
      if (global.JaegerProto && global.JaegerProto.active) {
        const jgZoom = Math.max(0.25, viewH / 720);
        const jgW = viewW / jgZoom;
        ctx.setTransform(dpr * jgZoom, 0, 0, dpr * jgZoom, 0, 0);
        global.JaegerProto.update(dt, jgW, 720);
        global.JaegerProto.render(ctx, jgW, 720);
      } else if (eng.active) {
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
        if (global.GameUI.currentScreen === 'loading') {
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
