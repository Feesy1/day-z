(function (global) {
  'use strict';

  // ============================================================================
  // FULL-SCREEN EDGE-TO-EDGE ILLUSTRATED 3-CHAPTER CITY MAP + RADAR SWEEP
  // - 100% Viewport Cover Scaling (ZERO floating rock platform, ZERO empty borders!)
  // - ZERO redundant floating district text labels
  // - Evolves across 3 Rich City Regions:
  //     Act 1 (Days 1–8):   Old Town (Prison, Blood Street, Cemetery, Bio-Lab)
  //     Act 2 (Days 9–18):  Industrial Zone (Molten Foundry, Overpass, Subway, Silos)
  //     Act 3 (Days 19–30): Military Quarantine Port (Naval Dock, Helipads, Bunker, Bio-Dome)
  // ============================================================================

  function computeCityRect(imgW, imgH, viewW, viewH) {
    const iw = Math.max(1, imgW || 1600);
    const ih = Math.max(1, imgH || 896);
    const viewAspect = viewW / Math.max(1, viewH);
    const imgAspect = iw / ih;
    // On ultra-wide phones (e.g. 21.6:9), use gentle 92% width / ~96% height framing:
    // shows ALL watchtowers, roofs, cemetery gates & bio-vats while keeping side outskirts minimal and natural!
    const scale = viewAspect > imgAspect
      ? Math.max((viewH / ih), (viewW * 0.92) / iw)
      : Math.max(viewW / iw, viewH / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const ox = (viewW - drawW) * 0.5;
    const oy = (viewH - drawH) * 0.5;
    return { ox: ox, oy: oy, w: drawW, h: drawH };
  }

  function mapPtClamped(rect, nx, ny, viewW, viewH) {
    const rawX = rect.ox + nx * rect.w;
    const rawY = rect.oy + ny * rect.h;
    const portrait = viewW < viewH;
    const compact = !portrait && viewH <= 490;
    const padX = Math.min(portrait ? 84 : 130, viewW * .225);
    const mobile = !!global.GameUI?.touchVisible;
    const topSafe = portrait ? Math.min(viewH*.51, 264) :
      (compact ? (mobile ? 169 : 151) : (mobile ? 242 : 204));
    const bottom = portrait ? viewH - (viewH < 630 ? 132 : 188) : viewH - (compact ? 118 : 142);
    const safeY = Math.max(topSafe, bottom);
    // Keep landmarks inside the playable space even on portrait screens
    // where the wide illustration is cropped at both edges.
    const normalized = v => Math.max(0, Math.min(1, (v-.15)/.70));
    const x = portrait ? padX + (viewW-2*padX)*normalized(nx) : rawX;
    const y = portrait || compact ? topSafe + (safeY-topSafe)*normalized(ny) : rawY;
    return {
      x: Math.max(padX, Math.min(viewW-padX, x)),
      y: Math.max(topSafe, Math.min(safeY, y))
    };
  }

  const AMBIENT_SPOTS = {
    1: [
      { nx: 0.25, ny: 0.26, r: 120, col: '254, 240, 138', spd: 2.8, base: 0.16 }, // Prison searchlight
      { nx: 0.75, ny: 0.26, r: 115, col: '251, 146, 60',  spd: 3.6, base: 0.15 }, // Burning street
      { nx: 0.25, ny: 0.72, r: 125, col: '168, 85, 247',  spd: 2.1, base: 0.18 }, // Cemetery mist
      { nx: 0.74, ny: 0.72, r: 120, col: '74, 222, 128',  spd: 3.9, base: 0.20 }  // Bio-lab vats
    ],
    2: [
      { nx: 0.24, ny: 0.29, r: 135, col: '249, 115, 22',  spd: 3.4, base: 0.22 }, // Molten steel furnace
      { nx: 0.74, ny: 0.28, r: 115, col: '250, 204, 21',  spd: 2.9, base: 0.15 }, // Overpass fires
      { nx: 0.24, ny: 0.73, r: 125, col: '56, 189, 248',  spd: 2.5, base: 0.20 }, // Cyan subway glow
      { nx: 0.75, ny: 0.72, r: 125, col: '132, 204, 22',  spd: 3.8, base: 0.19 }  // Chemical silos
    ],
    3: [
      { nx: 0.25, ny: 0.27, r: 130, col: '56, 189, 248',  spd: 2.6, base: 0.18 }, // Naval port floodlights
      { nx: 0.73, ny: 0.26, r: 120, col: '251, 191, 36',  spd: 3.5, base: 0.17 }, // Helipad beacons
      { nx: 0.23, ny: 0.73, r: 120, col: '45, 212, 191',  spd: 2.4, base: 0.17 }, // Field hospital bunker
      { nx: 0.76, ny: 0.71, r: 140, col: '239, 68, 68',   spd: 4.1, base: 0.24 }  // Red Quarantine Bio-Dome
    ]
  };

  const WorldMapRenderer = {
    activeChapterId: null,
    _lastRect: { ox: 0, oy: 0, w: 1280, h: 720 },
    _radarStart: -1,
    _radarDuration: 1.25,

    getActiveChapter() {
      const gd = global.GameData;
      const save = global.SaveManager;
      const unlockedDay = save ? (save.state.unlockedDay || 1) : 1;
      if (this.activeChapterId && gd && gd.CITY_CHAPTERS) {
        const found = gd.CITY_CHAPTERS.find((c) => c.id === this.activeChapterId);
        if (found) return found;
      }
      return (gd && gd.getChapterForDay) ? gd.getChapterForDay(unlockedDay) : {
        id: 1, mapKey: 'city_map_act1', trainingPos: { x: 0.44, y: 0.50 }, endlessPos: { x: 0.56, y: 0.50 }
      };
    },

    _getMapImage(chap) {
      const imgs = global.GameRenderer && global.GameRenderer.images;
      if (!imgs) return null;
      if (chap && chap.mapKey && !imgs[chap.mapKey] && global.GameRenderer.ensureAssetLoaded) {
        global.GameRenderer.ensureAssetLoaded(chap.mapKey);
      }
      return imgs[chap.mapKey] || imgs.city_map_act1 || imgs.city_map_zd || null;
    },

    triggerRadarSweep() {
      this._radarStart = performance.now() / 1000;
      if (global.EventBus) global.EventBus.emit('map:radar', {});
    },

    isRadarActive() {
      if (this._radarStart < 0) return false;
      return (performance.now() / 1000 - this._radarStart) < this._radarDuration;
    },

    getEndlessScreenPos(w, h) {
      const chap = this.getActiveChapter();
      const p = this.getPointScreenPos(chap.endlessPos.x, chap.endlessPos.y, w, h);
      const day = global.SaveManager.state.unlockedDay;
      if (chap.id !== global.GameData.getChapterForDay(day).id) return p;
      const m = global.SaveManager.getDayStageState(day)?.activeMission;
      if (!m) return p;
      const focus = this.getPointScreenPos(m.mapX,m.mapY,w,h);
      if (Math.abs(focus.x-p.x)<166 && Math.abs(focus.y-p.y)<146) {
        if (w<h && h>=690) {
          const top=238, bottom=h-184;
          p.y = focus.y > (top+bottom)*.5 ? Math.max(top,focus.y-154) : Math.min(bottom,focus.y+154);
          if (Math.abs(focus.y-p.y)<134) p.x=focus.x > w*.5 ? 72 : w-72;
        } else {
          const offset = w < h ? 137 : 173;
          const pad = w < h ? 68 : 100;
          p.x = focus.x > w*.5 ? Math.max(pad,focus.x-offset) : Math.min(w-pad,focus.x+offset);
        }
      }
      return p;
    },

    getPointScreenPos(nx, ny, w, h) {
      const chap = this.getActiveChapter();
      const img = this._getMapImage(chap);
      const rect = (img && (img.naturalWidth || img.width))
        ? computeCityRect(img.naturalWidth || img.width, img.naturalHeight || img.height, w, h)
        : computeCityRect(1600, 896, w, h);
      return mapPtClamped(rect, nx, ny, w, h);
    },

    _getGlow(rgbStr) {
      if (!this._glowSprites) this._glowSprites = {};
      if (this._glowSprites[rgbStr]) return this._glowSprites[rgbStr];
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      grd.addColorStop(0, 'rgba(' + rgbStr + ', 1)');
      grd.addColorStop(0.42, 'rgba(' + rgbStr + ', 0.45)');
      grd.addColorStop(1, 'rgba(' + rgbStr + ', 0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      this._glowSprites[rgbStr] = c;
      return c;
    },

    _getSeamlessMapCanvas(mapKey, img, w, h) {
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );
      const dpr = Math.min(window.devicePixelRatio || 1, isMob ? 1.0 : 2.0);
      const pw = Math.max(2, Math.round(w * dpr));
      const ph = Math.max(2, Math.round(h * dpr));
      const cacheKey = mapKey + '_' + pw + 'x' + ph;
      if (this._seamlessCache && this._seamlessCache.key === cacheKey) {
        return this._seamlessCache.canvas;
      }

      const iw = img.naturalWidth || img.width || 1600;
      const ih = img.naturalHeight || img.height || 896;
      const rect = computeCityRect(iw, ih, w, h);

      const out = document.createElement('canvas');
      out.width = pw;
      out.height = ph;
      const octx = out.getContext('2d');
      octx.scale(dpr, dpr);

      if (rect.ox > 2) {
        // Ultra-wide screen (e.g. 21.6:9 phone): fill side outskirts with rich atmospheric continuation of the city (ZERO black void!)
        const covScale = Math.max(w / iw, h / ih) * 1.04;
        const cw = iw * covScale;
        const ch = ih * covScale;
        const cx = (w - cw) * 0.5;
        const cy = (h - ch) * 0.5;
        octx.save();
        try {
          octx.filter = 'blur(13px) brightness(0.54) saturate(0.88)';
        } catch (_) {}
        octx.drawImage(img, cx, cy, cw, ch);
        octx.restore();

        // Subtle atmospheric night-haze tint over extended outskirts
        octx.fillStyle = 'rgba(13, 18, 30, 0.28)';
        octx.fillRect(0, 0, w, h);

        // Draw crisp 100% uncropped city map with smooth feathered side edges so there is ZERO hard seam!
        const fg = document.createElement('canvas');
        fg.width = pw;
        fg.height = ph;
        const fctx = fg.getContext('2d');
        fctx.scale(dpr, dpr);
        fctx.drawImage(img, rect.ox, rect.oy, rect.w, rect.h);

        const feather = Math.min(72, Math.max(36, rect.ox * 0.65));
        fctx.globalCompositeOperation = 'destination-in';
        const maskG = fctx.createLinearGradient(rect.ox, 0, rect.ox + rect.w, 0);
        const stopL = Math.min(0.2, feather / Math.max(1, rect.w));
        maskG.addColorStop(0, 'rgba(0,0,0,0)');
        maskG.addColorStop(stopL, 'rgba(0,0,0,1)');
        maskG.addColorStop(1 - stopL, 'rgba(0,0,0,1)');
        maskG.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = maskG;
        fctx.fillRect(rect.ox - 2, 0, rect.w + 4, h);

        octx.drawImage(fg, 0, 0, w, h);
        fg.width = 1;
        fg.height = 1;
      } else {
        octx.drawImage(img, rect.ox, rect.oy, rect.w, rect.h);
      }

      this._seamlessCache = { key: cacheKey, canvas: out };
      return out;
    },

    findMissionAt(px, py, w, h, missions) {
      if (!missions || !missions.length) return -1;
      let bestIdx = -1;
      let bestDist = Math.max(62, Math.min(w, h) * 0.095);
      for (let i = 0; i < missions.length; i++) {
        const pt = this.getPointScreenPos(missions[i].mapX, missions[i].mapY, w, h);
        const d = Math.hypot(px - pt.x, py - (pt.y - 26));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    },

    render(ctx, w, h, time) {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, w, h);

      const chap = this.getActiveChapter();
      const img = this._getMapImage(chap);
      const rect = (img && (img.naturalWidth || img.width))
        ? computeCityRect(img.naturalWidth || img.width, img.naturalHeight || img.height, w, h)
        : computeCityRect(1600, 896, w, h);
      this._lastRect = rect;
      const sc = Math.max(0.7, Math.min(1.3, w / 1280));

      // Old Town uses a live orthographic street. The illustrated map remains
      // available for low power devices and if the GPU context is unavailable.
      const town = chap.id === 1 && global.OldTown?.render(ctx,w,h,time);
      if (!town && img && (img.naturalWidth || img.width)) {
        const baked = this._getSeamlessMapCanvas(chap.mapKey || ('act' + chap.id), img, w, h);
        ctx.drawImage(baked, 0, 0, w, h);
      }

      // Subtle atmospheric edge vignette so top/bottom HUD controls pop crisply against full-screen art
      const topVig = ctx.createLinearGradient(0, 0, 0, Math.min(130, h * 0.22));
      topVig.addColorStop(0, 'rgba(5, 8, 15, 0.62)');
      topVig.addColorStop(1, 'rgba(5, 8, 15, 0)');
      ctx.fillStyle = topVig;
      ctx.fillRect(0, 0, w, Math.min(130, h * 0.22));

      const botVig = ctx.createLinearGradient(0, h - 90, 0, h);
      botVig.addColorStop(0, 'rgba(5, 8, 15, 0)');
      botVig.addColorStop(1, 'rgba(5, 8, 15, 0.58)');
      ctx.fillStyle = botVig;
      ctx.fillRect(0, h - 90, w, 90);

      // 2. Subtle Breathing District Lighting (Cached Glow Sprites -> ZERO per-frame Gradient GC & ZERO crude shapes!)
      const spots = town ? [] : AMBIENT_SPOTS[chap.id] || AMBIENT_SPOTS[1];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const sx = rect.ox + s.nx * rect.w;
        const sy = rect.oy + s.ny * rect.h;
        const rad = s.r * sc;
        const gSpr = this._getGlow(s.col);
        if (gSpr) {
          ctx.globalAlpha = Math.max(0.04, s.base + Math.sin(time * s.spd + i * 1.4) * 0.05);
          ctx.drawImage(gSpr, sx - rad, sy - rad, rad * 2, rad * 2);
        }
      }
      ctx.restore();

      // 2b. Clean Painted-Art-Preserving Light Shimmer (Police Lightbar Glows, Warm Ember/Slag Breath & Soft Watchtower Haze)
      if (!town) this._drawLiveMapFX(ctx, rect, chap.id || 1, sc, time);

      // 3. Tactical Ground Target Rings beneath Story Pins and Endless Horde Survival (∞)!
      const save = global.SaveManager;
      const dayNum = save ? (save.state.unlockedDay || 1) : 1;
      const curChap = (global.GameData && global.GameData.getChapterForDay)
        ? global.GameData.getChapterForDay(dayNum)
        : chap;

      if (chap.id === curChap.id) {
        // ONLY draw ground target ring directly under the currently VISIBLE active story pin (never orphan rings on locked stages!)
        const stg = (save && save.getDayStageState) ? save.getDayStageState(dayNum) : null;
        const activeList = (stg && stg.activeMission) ? [stg.activeMission] : [];
        for (let i = 0; i < activeList.length; i++) {
          const m = activeList[i];
          const pt = mapPtClamped(rect, m.mapX, m.mapY, w, h);
          const rp = (time * 1.15 + i * 0.27) % 1;
          const isTrial = !!m.trialWeapon;
          const isBoss = m.type === 'boss';
          const ringCol = isBoss ? '#ff7755' : '#ffbd55';
          ctx.save();
          ctx.strokeStyle = ringCol;
          ctx.globalAlpha = (1 - rp) * 0.85;
          ctx.lineWidth = 3.2 * sc;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, (18 + rp * 40) * sc, (9 + rp * 20) * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Purple-Emerald Endless Survival Ring (∞) right at the central crossroads!
      if (dayNum >= 3 && chap.endlessPos) {
        const endPt = this.getEndlessScreenPos(w, h);
        const rp3 = (time * 0.95 + 0.45) % 1;
        ctx.save();
        ctx.strokeStyle = '#e2c197';
        ctx.globalAlpha = (1 - rp3) * 0.43;
        ctx.lineWidth = 3.4 * sc;
        ctx.beginPath();
        ctx.ellipse(endPt.x, endPt.y, (20 + rp3 * 42) * sc, (10 + rp3 * 21) * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Emerald Holographic Satellite Radar Sweep when unveiling a new Day or Region!
      if (this._radarStart > 0) {
        const now = performance.now() / 1000;
        const elapsed = now - this._radarStart;
        if (elapsed >= 0 && elapsed <= this._radarDuration) {
          const prog = elapsed / this._radarDuration;
          const ease = 1 - Math.pow(1 - prog, 2);
          const scanX = -40 + (w + 80) * ease;
          const trailW = Math.max(220, w * 0.42);

          ctx.save();
          ctx.beginPath();
          ctx.rect(Math.max(0, scanX - trailW), 0, trailW, h);
          ctx.clip();

          const hGrad = ctx.createLinearGradient(scanX - trailW, 0, scanX, 0);
          hGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
          hGrad.addColorStop(0.6, 'rgba(16, 225, 130, 0.20)');
          hGrad.addColorStop(1, 'rgba(52, 255, 158, 0.44)');
          ctx.fillStyle = hGrad;
          ctx.fillRect(scanX - trailW, 0, trailW, h);

          ctx.strokeStyle = 'rgba(110, 255, 185, 0.28)';
          ctx.lineWidth = 1.3;
          const gStep = 46 * sc;
          for (let gx = -h; gx < w + h; gx += gStep) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx + h * 0.85, h);
            ctx.moveTo(gx + h * 0.85, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const barG = ctx.createLinearGradient(scanX - 18, 0, scanX + 8, 0);
          barG.addColorStop(0, 'rgba(16, 255, 140, 0)');
          barG.addColorStop(0.7, 'rgba(74, 255, 170, 0.82)');
          barG.addColorStop(0.92, '#ffffff');
          barG.addColorStop(1, 'rgba(74, 255, 170, 0)');
          ctx.fillStyle = barG;
          ctx.fillRect(scanX - 18, 0, 26, h);
          ctx.restore();
        } else {
          this._radarStart = -1;
        }
      }
    },

    _drawLiveMapFX(ctx, rect, chapId, sc, time) {
      const t = time || 0;
      const mx = (nx) => rect.ox + nx * rect.w;
      const my = (ny) => rect.oy + ny * rect.h;

      // Pure soft lighting shimmer ONLY — ZERO procedural triangles, fans, bubbles, grave sticks, or white bulb dots!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Soft Feathered Watchtower / Naval Port Spotlight Haze (Act 1 & Act 3 watchtowers only; NO white dot circle!)
      const beams = chapId === 1
        ? [
            { nx: 0.252, ny: 0.285, baseAng: 0.52, col: '254, 240, 138' },
            { nx: 0.395, ny: 0.088, baseAng: 2.38, col: '254, 240, 138' }
          ]
        : (chapId === 3
          ? [
              { nx: 0.612, ny: 0.132, baseAng: 1.05, col: '254, 240, 138' },
              { nx: 0.706, ny: 0.125, baseAng: 2.08, col: '254, 240, 138' }
            ]
          : []);

      for (let i = 0; i < beams.length; i++) {
        const bm = beams[i];
        const bx = mx(bm.nx), by = my(bm.ny);
        const ang = bm.baseAng + Math.sin(t * 0.78 + i * 1.8) * 0.22;
        const len = 148 * sc;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        const bg = ctx.createLinearGradient(0, 0, len, 0);
        bg.addColorStop(0, 'rgba(' + bm.col + ', 0)');
        bg.addColorStop(0.14, 'rgba(' + bm.col + ', 0.18)');
        bg.addColorStop(0.58, 'rgba(' + bm.col + ', 0.07)');
        bg.addColorStop(1, 'rgba(' + bm.col + ', 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(4 * sc, -3 * sc);
        ctx.lineTo(len, -32 * sc);
        ctx.lineTo(len, 32 * sc);
        ctx.lineTo(4 * sc, 3 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Warm Flickering Light Breath Inside Painted Fires & Molten Steel Crucibles (enhances painted art, covers nothing!)
      const warmGlows = chapId === 1
        ? [
            { nx: 0.558, ny: 0.132, r: 32, col: '251, 146, 60' },
            { nx: 0.835, ny: 0.375, r: 44, col: '249, 115, 22' },
            { nx: 0.826, ny: 0.865, r: 34, col: '74, 222, 128' },
            { nx: 0.893, ny: 0.800, r: 34, col: '74, 222, 128' }
          ]
        : (chapId === 2
          ? [
              { nx: 0.190, ny: 0.220, r: 42, col: '251, 146, 60' },
              { nx: 0.255, ny: 0.145, r: 38, col: '249, 115, 22' },
              { nx: 0.818, ny: 0.122, r: 44, col: '251, 146, 60' },
              { nx: 0.668, ny: 0.825, r: 34, col: '132, 204, 22' },
              { nx: 0.762, ny: 0.698, r: 32, col: '132, 204, 22' }
            ]
          : [
              { nx: 0.768, ny: 0.740, r: 46, col: '244, 63, 94' },
              { nx: 0.875, ny: 0.730, r: 42, col: '244, 63, 94' }
            ]);

      for (let i = 0; i < warmGlows.length; i++) {
        const wg = warmGlows[i];
        const spr = this._getGlow(wg.col);
        if (!spr) continue;
        const gx = mx(wg.nx), gy = my(wg.ny);
        const rad = (wg.r + Math.sin(t * 7.5 + i * 2.3) * 4) * sc;
        ctx.globalAlpha = 0.20 + Math.sin(t * 9.2 + i * 1.9) * 0.08;
        ctx.drawImage(spr, gx - rad, gy - rad, rad * 2, rad * 2);
      }

      // 3. Soft Police Cruiser Red/Blue Emergency Lightbar Shimmer
      const strobes = chapId === 1
        ? [
            { nx: 0.042, ny: 0.334 },
            { nx: 0.332, ny: 0.174 },
            { nx: 0.308, ny: 0.414 }
          ]
        : (chapId === 2
          ? [{ nx: 0.315, ny: 0.655, cyanOnly: true }]
          : [
              { nx: 0.243, ny: 0.618, redOnly: true },
              { nx: 0.323, ny: 0.698, amberOnly: true }
            ]);

      for (let i = 0; i < strobes.length; i++) {
        const st = strobes[i];
        const sx = mx(st.nx), sy = my(st.ny);
        const isRed = Math.sin(t * 9.5 + i * 2.1) >= 0;
        const col = st.cyanOnly ? '56, 189, 248'
          : (st.redOnly ? '239, 68, 68'
            : (st.amberOnly ? '245, 158, 11'
              : (isRed ? '239, 68, 68' : '59, 130, 246')));
        const spr = this._getGlow(col);
        if (!spr) continue;
        const pulse = (st.redOnly || st.amberOnly || st.cyanOnly) ? (0.35 + 0.45 * Math.max(0, Math.sin(t * 6.5 + i))) : 0.68;
        const offX = (st.redOnly || st.amberOnly || st.cyanOnly) ? 0 : ((isRed ? -4 : 4) * sc);
        const sr = 22 * sc;
        ctx.globalAlpha = pulse * 0.55;
        ctx.drawImage(spr, sx + offX - sr, sy - sr, sr * 2, sr * 2);
      }
      ctx.restore();

      // 4. Subtle Drifting Dark Smoke Plumes over Burning Wrecks & Furnaces (gives living atmosphere without clutter!)
      const smokes = chapId === 1
        ? [{ nx: 0.842, ny: 0.365 }, { nx: 0.558, ny: 0.125 }]
        : (chapId === 2 ? [{ nx: 0.195, ny: 0.215 }, { nx: 0.818, ny: 0.118 }] : [{ nx: 0.77, ny: 0.72 }]);
      ctx.save();
      for (let i = 0; i < smokes.length; i++) {
        const sm = smokes[i];
        const bx = mx(sm.nx), by = my(sm.ny);
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.28 + k * 0.33 + i * 0.41) % 1;
          const sx = bx + Math.sin(t * 1.1 + k * 2 + i) * 6 * sc + ph * 18 * sc;
          const sy = by - ph * 54 * sc;
          const rad = (7 + ph * 18) * sc;
          ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.24;
          ctx.fillStyle = '#0f131c';
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      // 5. Drifting Comic Twilight Embers (matches Main Menu & combat street atmosphere!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let e = 0; e < 14; e++) {
        const seed = e * 73.17;
        const life = (t * (0.14 + (e % 4) * 0.035) + (seed % 1)) % 1;
        const ex = rect.ox + (((seed * 0.37) % 1) * rect.w) + Math.sin(t * 1.4 + seed) * 26 * sc;
        const ey = rect.oy + rect.h * (0.95 - life * 0.90);
        const alpha = Math.sin(life * Math.PI) * 0.62;
        const rad = (1.6 + (e % 3) * 0.7) * sc;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = (e % 3 === 0) ? '#fef08a' : '#fb923c';
        ctx.beginPath();
        ctx.arc(ex, ey, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  global.WorldMapRenderer = WorldMapRenderer;
})(window);
