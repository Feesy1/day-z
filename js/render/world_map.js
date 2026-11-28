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
    const padX = Math.min(86, viewW * 0.08);
    // Keep pin foot low enough that its 95px-tall shield medallion never touches floating top-bar buttons!
    const topSafe = Math.max(142, Math.round(viewH * 0.32));
    const botSafe = Math.max(76, Math.round(viewH * 0.15));
    return {
      x: Math.max(padX, Math.min(viewW - padX, rawX)),
      y: Math.max(topSafe, Math.min(viewH - botSafe, rawY))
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

    getPointScreenPos(nx, ny, w, h) {
      const chap = this.getActiveChapter();
      const img = this._getMapImage(chap);
      const rect = (img && (img.naturalWidth || img.width))
        ? computeCityRect(img.naturalWidth || img.width, img.naturalHeight || img.height, w, h)
        : computeCityRect(1600, 896, w, h);
      return mapPtClamped(rect, nx, ny, w, h);
    },

    _getSeamlessMapCanvas(mapKey, img, w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

      // 1. Full Uncropped Illustrated City Map + Seamless Outskirts Extension!
      if (img && (img.naturalWidth || img.width)) {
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

      // 2. Live Breathing Landmark Lighting + Animated Fires, Smoke, Police Strobes, Searchlights & Bio-Bubbles!
      const spots = AMBIENT_SPOTS[chap.id] || AMBIENT_SPOTS[1];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const sx = rect.ox + s.nx * rect.w;
        const sy = rect.oy + s.ny * rect.h;
        const rad = s.r * sc;
        const alpha = (s.base + Math.sin(time * s.spd + i * 1.4) * 0.055).toFixed(3);
        const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, rad);
        g.addColorStop(0, 'rgba(' + s.col + ', ' + alpha + ')');
        g.addColorStop(1, 'rgba(' + s.col + ', 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2b. Live Comic Map Environmental Animations (Sweeping Watchtower Cones, Rising Smoke, Police Strobes & Bio-Spores!)
      this._drawLiveMapFX(ctx, rect, chap.id || 1, sc, time);

      // 3. Tactical Ground Target Rings beneath Story Pins and Endless Horde Survival (∞)!
      const save = global.SaveManager;
      const dayNum = save ? (save.state.unlockedDay || 1) : 1;
      const curChap = (global.GameData && global.GameData.getChapterForDay)
        ? global.GameData.getChapterForDay(dayNum)
        : chap;

      if (chap.id === curChap.id) {
        const remMissions = (save && save.getRemainingDayMissions) ? save.getRemainingDayMissions(dayNum) : [];
        for (let i = 0; i < remMissions.length; i++) {
          const m = remMissions[i];
          const pt = mapPtClamped(rect, m.mapX, m.mapY, w, h);
          const rp = (time * 1.15 + i * 0.27) % 1;
          const isTrial = !!m.trialWeapon;
          const isBoss = m.type === 'boss';
          const ringCol = isBoss ? '#facc15' : (isTrial ? '#fbbf24' : '#ef4444');
          ctx.save();
          ctx.strokeStyle = ringCol;
          ctx.globalAlpha = (1 - rp) * 0.88;
          ctx.lineWidth = 3.4 * sc;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, (20 + rp * 44) * sc, (10 + rp * 22) * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillStyle = isBoss ? 'rgba(250, 204, 21, 0.35)' : 'rgba(239, 68, 68, 0.36)';
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, 19 * sc, 9.5 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Purple-Emerald Endless Survival Ring (∞) right at the central crossroads!
      if (chap.endlessPos) {
        const endPt = mapPtClamped(rect, chap.endlessPos.x, chap.endlessPos.y, w, h);
        const rp3 = (time * 0.95 + 0.45) % 1;
        ctx.save();
        ctx.strokeStyle = '#a855f7';
        ctx.globalAlpha = (1 - rp3) * 0.86;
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

      // 1. Rotating Watchtower / Port Searchlight Cones
      const beams = chapId === 1
        ? [{ nx: 0.35, ny: 0.19, baseAng: 2.35, col: '254, 240, 138' }, { nx: 0.10, ny: 0.36, baseAng: -0.45, col: '254, 240, 138' }]
        : (chapId === 2
          ? [{ nx: 0.77, ny: 0.18, baseAng: 2.25, col: '253, 224, 71' }]
          : [{ nx: 0.19, ny: 0.17, baseAng: 0.85, col: '186, 230, 253' }, { nx: 0.75, ny: 0.19, baseAng: 2.25, col: '254, 240, 138' }]);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < beams.length; i++) {
        const bm = beams[i];
        const bx = mx(bm.nx), by = my(bm.ny);
        const ang = bm.baseAng + Math.sin(t * 0.95 + i * 1.8) * 0.36;
        const len = 185 * sc;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        const bg = ctx.createLinearGradient(0, 0, len, 0);
        bg.addColorStop(0, 'rgba(' + bm.col + ', 0.34)');
        bg.addColorStop(0.65, 'rgba(' + bm.col + ', 0.10)');
        bg.addColorStop(1, 'rgba(' + bm.col + ', 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -6 * sc);
        ctx.lineTo(len, -44 * sc);
        ctx.lineTo(len, 44 * sc);
        ctx.lineTo(0, 6 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 2. Rising Smoke Plumes & Flickering Flames on Burning Wrecks / Foundry Furnaces
      const fires = chapId === 1
        ? [{ nx: 0.79, ny: 0.31 }, { nx: 0.65, ny: 0.22 }]
        : (chapId === 2
          ? [{ nx: 0.22, ny: 0.27 }, { nx: 0.77, ny: 0.29 }]
          : [{ nx: 0.76, ny: 0.68 }, { nx: 0.68, ny: 0.28 }]);

      for (let i = 0; i < fires.length; i++) {
        const f = fires[i];
        const fx = mx(f.nx), fy = my(f.ny);
        // Rising dark comic smoke puffs
        for (let sm = 0; sm < 4; sm++) {
          const ph = (t * 0.42 + sm * 0.25 + i * 0.37) % 1;
          const sx = fx + Math.sin(t * 2.1 + sm + i) * 8 * sc + ph * 18 * sc;
          const sy = fy - 8 * sc - ph * 64 * sc;
          const sr = (6 + ph * 15) * sc;
          ctx.fillStyle = 'rgba(15, 23, 42, ' + ((1 - ph) * 0.38).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
        // Flickering fire core
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const flk = 10 + Math.sin(t * 14 + i * 3) * 3.5;
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, flk * sc);
        fg.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
        fg.addColorStop(0.45, 'rgba(251, 146, 60, 0.55)');
        fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, flk * sc, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 3. Alternating Red / Blue Police Cruiser Emergency Strobes at Roadblocks!
      const strobes = chapId === 1
        ? [{ nx: 0.43, ny: 0.43 }, { nx: 0.57, ny: 0.56 }]
        : [{ nx: 0.44, ny: 0.46 }, { nx: 0.56, ny: 0.55 }];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < strobes.length; i++) {
        const st = strobes[i];
        const sx = mx(st.nx), sy = my(st.ny);
        const isRed = Math.sin(t * 9.5 + i * 2.2) >= 0;
        const col = isRed ? '239, 68, 68' : '59, 130, 246';
        const sg = ctx.createRadialGradient(sx + (isRed ? -4 : 4) * sc, sy, 1, sx, sy, 24 * sc);
        sg.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        sg.addColorStop(0.35, 'rgba(' + col + ', 0.58)');
        sg.addColorStop(1, 'rgba(' + col + ', 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, 24 * sc, 0, Math.PI * 2); ctx.fill();
      }

      // 4. Rising Bio-Lab Green Spores & Cemetery Mist Wisps
      const spores = chapId === 1
        ? [{ nx: 0.78, ny: 0.77, col: '132, 204, 22' }, { nx: 0.22, ny: 0.77, col: '192, 132, 252' }]
        : (chapId === 2
          ? [{ nx: 0.78, ny: 0.75, col: '132, 204, 22' }, { nx: 0.22, ny: 0.75, col: '56, 189, 248' }]
          : [{ nx: 0.78, ny: 0.74, col: '248, 113, 113' }, { nx: 0.23, ny: 0.75, col: '45, 212, 191' }]);
      for (let i = 0; i < spores.length; i++) {
        const sp = spores[i];
        for (let b = 0; b < 4; b++) {
          const ph = (t * 0.52 + b * 0.25 + i * 0.4) % 1;
          const bx = mx(sp.nx) + Math.sin(t * 2.4 + b * 2 + i) * 26 * sc;
          const by = my(sp.ny) - ph * 48 * sc;
          ctx.fillStyle = 'rgba(' + sp.col + ', ' + ((1 - ph) * 0.65).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(bx, by, (2.5 + (b % 2) * 1.5) * sc, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  global.WorldMapRenderer = WorldMapRenderer;
})(window);
