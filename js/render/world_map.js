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

      // 1. Searchlight Cones Anchored 1:1 to Painted Watchtower / Helipad Spotlights!
      const beams = chapId === 1
        ? [
            { nx: 0.252, ny: 0.285, baseAng: 0.52, col: '254, 240, 138' },
            { nx: 0.395, ny: 0.088, baseAng: 2.38, col: '254, 240, 138' }
          ]
        : (chapId === 2
          ? [{ nx: 0.462, ny: 0.148, baseAng: 1.62, col: '253, 224, 71' }]
          : [
              { nx: 0.612, ny: 0.132, baseAng: 1.05, col: '254, 240, 138' },
              { nx: 0.706, ny: 0.125, baseAng: 2.08, col: '254, 240, 138' },
              { nx: 0.808, ny: 0.224, baseAng: 2.42, col: '254, 240, 138' }
            ]);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < beams.length; i++) {
        const bm = beams[i];
        const bx = mx(bm.nx), by = my(bm.ny);
        const ang = bm.baseAng + Math.sin(t * 0.92 + i * 1.8) * 0.26;
        const len = 165 * sc;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        const bg = ctx.createLinearGradient(0, 0, len, 0);
        bg.addColorStop(0, 'rgba(' + bm.col + ', 0.38)');
        bg.addColorStop(0.62, 'rgba(' + bm.col + ', 0.11)');
        bg.addColorStop(1, 'rgba(' + bm.col + ', 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -4 * sc);
        ctx.lineTo(len, -36 * sc);
        ctx.lineTo(len, 36 * sc);
        ctx.lineTo(0, 4 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        // Glowing spotlight bulb right at the fixture housing!
        ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
        ctx.beginPath();
        ctx.arc(bx, by, 4.2 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Spinning Isometric Rooftop Exhaust Ventilation Fans!
      const fans = chapId === 1
        ? [
            { nx: 0.672, ny: 0.785, rx: 19, ry: 10 },
            { nx: 0.730, ny: 0.735, rx: 19, ry: 10 },
            { nx: 0.950, ny: 0.062, rx: 11, ry: 6 },
            { nx: 0.982, ny: 0.085, rx: 11, ry: 6 }
          ]
        : (chapId === 2 ? [{ nx: 0.385, ny: 0.095, rx: 14, ry: 7.5 }] : []);

      for (let i = 0; i < fans.length; i++) {
        const fn = fans[i];
        const fx = mx(fn.nx), fy = my(fn.ny);
        const rot = t * (4.6 + (i % 2) * 0.8) + i;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(1, fn.ry / fn.rx);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.lineWidth = 2.6 * sc;
        for (let b = 0; b < 4; b++) {
          const a = rot + (b * Math.PI) * 0.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * fn.rx * sc, Math.sin(a) * fn.rx * sc);
          ctx.stroke();
        }
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#07090d';
        ctx.lineWidth = 1.6 * sc;
        ctx.beginPath();
        ctx.arc(0, 0, 3.8 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 3. Comic Inked Blazing Fires & Billowing Smoke on Actual Burning Cars & Market!
      const fires = chapId === 1
        ? [
            { nx: 0.558, ny: 0.132, pwr: 0.95 },
            { nx: 0.835, ny: 0.375, pwr: 1.35 },
            { nx: 0.742, ny: 0.585, pwr: 0.75, smokeOnly: true },
            { nx: 0.655, ny: 0.228, pwr: 0.90, smokeOnly: true }
          ]
        : (chapId === 2
          ? [
              { nx: 0.190, ny: 0.220, pwr: 1.25 },
              { nx: 0.255, ny: 0.145, pwr: 1.15 },
              { nx: 0.818, ny: 0.118, pwr: 1.40 }
            ]
          : [
              { nx: 0.768, ny: 0.745, pwr: 1.15, bioRed: true },
              { nx: 0.875, ny: 0.735, pwr: 1.10, bioRed: true }
            ]);

      for (let i = 0; i < fires.length; i++) {
        const f = fires[i];
        const fx = mx(f.nx), fy = my(f.ny);
        const pwr = (f.pwr || 1) * sc;
        // Billowing dark comic smoke puffs
        for (let sm = 0; sm < 5; sm++) {
          const ph = (t * 0.44 + sm * 0.20 + i * 0.33) % 1;
          const sx = fx + Math.sin(t * 2.2 + sm + i) * 7 * pwr + ph * 20 * pwr;
          const sy = fy - 10 * pwr - ph * 68 * pwr;
          const sr = (5.5 + ph * 14) * pwr;
          ctx.fillStyle = 'rgba(15, 20, 32, ' + ((1 - ph) * 0.46).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
        if (!f.smokeOnly) {
          // Bold comic flickering flame tongues on burning car wrecks!
          for (let tg = -2; tg <= 2; tg++) {
            const ox = fx + tg * 5.5 * pwr + Math.sin(t * 13 + tg * 2 + i) * 2.5 * pwr;
            const fh = (14 + Math.abs(Math.sin(t * 16 + tg * 1.9 + i)) * 15) * pwr * (1 - Math.abs(tg) * 0.16);
            ctx.fillStyle = f.bioRed ? '#f43f5e' : ((tg % 2 === 0) ? '#f97316' : '#facc15');
            ctx.strokeStyle = '#07090d';
            ctx.lineWidth = 1.8 * sc;
            ctx.beginPath();
            ctx.moveTo(ox - 5.5 * pwr, fy + 2 * pwr);
            ctx.quadraticCurveTo(ox - 2 * pwr, fy - fh * 0.55, ox + Math.sin(t * 19 + tg) * 3 * pwr, fy - fh);
            ctx.quadraticCurveTo(ox + 3 * pwr, fy - fh * 0.55, ox + 5.5 * pwr, fy + 2 * pwr);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const flk = (18 + Math.sin(t * 15 + i * 3) * 4.5) * pwr;
          const fg = ctx.createRadialGradient(fx, fy - 6 * pwr, 1, fx, fy - 6 * pwr, flk);
          fg.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
          fg.addColorStop(0.45, f.bioRed ? 'rgba(244, 63, 94, 0.55)' : 'rgba(251, 146, 60, 0.55)');
          fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(fx, fy - 6 * pwr, flk, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // 4. Police Cruiser Red/Blue Emergency Strobes Anchored 1:1 onto Actual Police Car Lightbars!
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
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < strobes.length; i++) {
        const st = strobes[i];
        const sx = mx(st.nx), sy = my(st.ny);
        const isRed = Math.sin(t * 11.0 + i * 2.1) >= 0;
        const col = st.cyanOnly ? '56, 189, 248'
          : (st.redOnly ? '239, 68, 68'
            : (st.amberOnly ? '245, 158, 11'
              : (isRed ? '239, 68, 68' : '59, 130, 246')));
        const pulse = (st.redOnly || st.amberOnly || st.cyanOnly) ? (0.45 + 0.55 * Math.max(0, Math.sin(t * 7 + i))) : 1.0;
        const offX = (st.redOnly || st.amberOnly || st.cyanOnly) ? 0 : ((isRed ? -5 : 5) * sc);
        const sg = ctx.createRadialGradient(sx + offX, sy, 1, sx + offX, sy, 26 * sc);
        sg.addColorStop(0, 'rgba(255, 255, 255, ' + (0.92 * pulse).toFixed(3) + ')');
        sg.addColorStop(0.35, 'rgba(' + col + ', ' + (0.65 * pulse).toFixed(3) + ')');
        sg.addColorStop(1, 'rgba(' + col + ', 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx + offX, sy, 26 * sc, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 5. Bubbling Green Bio-Lab Vats & Chemical Silos!
      const vats = chapId === 1
        ? [{ nx: 0.826, ny: 0.892, h: 56 }, { nx: 0.893, ny: 0.825, h: 56 }]
        : (chapId === 2
          ? [{ nx: 0.668, ny: 0.845, h: 60 }, { nx: 0.762, ny: 0.715, h: 52 }, { nx: 0.774, ny: 0.925, h: 46 }]
          : []);
      for (let vi = 0; vi < vats.length; vi++) {
        const vt = vats[vi];
        const vx = mx(vt.nx), vy = my(vt.ny);
        for (let b = 0; b < 6; b++) {
          const bp = (t * (0.55 + (b % 3) * 0.14) + b * 0.17 + vi * 0.31) % 1;
          const bx = vx + Math.sin(t * 3.8 + b * 2.1 + vi) * 9 * sc;
          const by = vy - bp * vt.h * sc;
          const br = (2.2 + (b % 3) * 1.4) * sc;
          ctx.fillStyle = 'rgba(217, 249, 157, ' + ((1 - bp * 0.7) * 0.88).toFixed(3) + ')';
          ctx.strokeStyle = 'rgba(20, 83, 45, ' + ((1 - bp * 0.7) * 0.75).toFixed(3) + ')';
          ctx.lineWidth = 1.2 * sc;
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      // 6. Cemetery Zombie Hands Periodically Clawing Out of Graves (Act 1)!
      if (chapId === 1) {
        const graves = [
          { nx: 0.142, ny: 0.858, period: 6.4, offset: 0.0 },
          { nx: 0.228, ny: 0.825, period: 7.2, offset: 2.6 },
          { nx: 0.295, ny: 0.792, period: 6.8, offset: 4.7 }
        ];
        for (let gi = 0; gi < graves.length; gi++) {
          const gr = graves[gi];
          const cyc = ((t + gr.offset) % gr.period) / gr.period;
          if (cyc < 0.46) {
            const u = cyc / 0.46; // 0..1 active window
            const rise = u < 0.25 ? (u / 0.25) : (u > 0.78 ? (1 - (u - 0.78) / 0.22) : 1.0);
            const gx = mx(gr.nx), gy = my(gr.ny);
            const reachH = 22 * sc * rise;
            const sway = Math.sin(t * 9.5 + gi * 2) * 0.18 * rise;
            ctx.save();
            ctx.translate(gx, gy);
            // Clip below soil line
            ctx.beginPath();
            ctx.rect(-24 * sc, -36 * sc, 48 * sc, 37 * sc);
            ctx.clip();
            ctx.save();
            ctx.rotate(sway);
            ctx.fillStyle = '#65a30d';
            ctx.strokeStyle = '#07090d';
            ctx.lineWidth = 2.2 * sc;
            // Zombie forearm + splayed fingers
            ctx.beginPath();
            ctx.roundRect(-3.2 * sc, -reachH, 6.4 * sc, reachH + 4 * sc, 2 * sc);
            ctx.fill(); ctx.stroke();
            for (let fg = -1.5; fg <= 1.5; fg += 1.0) {
              ctx.beginPath();
              ctx.moveTo(fg * 2.2 * sc, -reachH + 1 * sc);
              ctx.lineTo(fg * 3.8 * sc, -reachH - (4.5 - Math.abs(fg)) * sc);
              ctx.stroke();
            }
            ctx.restore();
            // Small dark soil mound at grave base
            ctx.fillStyle = '#1e1b2e';
            ctx.strokeStyle = '#07090d';
            ctx.lineWidth = 1.8 * sc;
            ctx.beginPath();
            ctx.ellipse(0, 0, 9 * sc, 3.2 * sc, 0, Math.PI, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
  };

  global.WorldMapRenderer = WorldMapRenderer;
})(window);
