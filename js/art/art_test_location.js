(function (global) {
  'use strict';

  // ============================================================================
  // ART_TEST_LOCATION — DEDICATED 2.5D HAND-DRAWN VISUAL UPGRADE SHOWCASE
  // Non-destructive real gameplay scene inside the existing Three.js + Canvas
  // engine. Uses 100% EXISTING hero, zombies, weapons, animations & combat logic
  // while demonstrating:
  //   1. 4-Plane Volumetric 2.5D Industrial Tunnel Architecture (baked tiles!)
  //   2. Rotating Red Backlit Exhaust Fan + Swaying Physics Chains + Pipe Steam
  //   3. Warm Flickering Orange Wall Lanterns + Volumetric God Rays + Dust Motes
  //   4. Local Wet Floor Puddles with Live Lamp, Gunfire & Character Reflections
  //   5. Real-time Three.js 2.5D Lighting Shader on Existing Puppets (LOW/MED/HIGH)
  //   6. Interactive In-Scene QA Toolbar (FPS, Quality, Wave/Horde, Weapon, Dark)
  // ============================================================================

  const TILE_W = 1280;

  // Deterministic pseudo-random for baked brick/crack artistry
  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Exact normalized anchor layout calibrated to assets/bg_art_test_tunnel.jpg (1280x720)!
  const BAY_LAMPS = [
    { nx: 0.068, ny: 0.282, radius: 480, rayAngle: 0.44, seed: 1.1 },
    { nx: 0.338, ny: 0.220, radius: 520, rayAngle: 0.24, seed: 2.7 },
    { nx: 0.892, ny: 0.345, radius: 480, rayAngle: -0.26, seed: 4.3 }
  ];

  // Localized wet concrete floor puddles matching the painted puddle reflections!
  const BAY_PUDDLES = [
    { nx: 0.385, ny: 0.865, rx: 195, ry: 30 },
    { nx: 0.645, ny: 0.905, rx: 225, ry: 32 },
    { nx: 0.890, ny: 0.860, rx: 165, ry: 26 }
  ];

  // Physically swaying chains right alongside the painted overhead iron chains!
  const BAY_CHAINS = [
    { nx: 0.618, len: 195, links: 12, amp: 0.035, speed: 1.30, phase: 0.2 },
    { nx: 0.644, len: 245, links: 15, amp: 0.045, speed: 1.12, phase: 1.7 }
  ];

  // Pipe steam emitters right at the red valve wheel & right steel joint!
  const BAY_STEAM = [
    { nx: 0.452, ny: 0.445, dirX: 1,  dirY: -0.35 },
    { nx: 0.775, ny: 0.440, dirX: -1, dirY: -0.25 }
  ];

  const ArtTestLocation = {
    active: false,
    _bgImg: null,
    _bgLoaded: false,
    _bakedH: 0,
    _bakedGroundY: 0,
    _farTile: null,
    _midTile: null,
    _floorTile: null,
    _fgTile: null,
    _glowOrange: null,
    _glowGold: null,
    _glowRed: null,
    _glowBlue: null,
    _dust: [],
    _steam: [],
    _sparks: [],
    _chainEnergy: 0,
    _muzzleFlashFloor: 0,
    _muzzleWorldX: 0,
    _muzzleWorldY: 0,
    _lampsCache: [
      { x: 0, y: 0, radius: 460, intensity: 0 },
      { x: 0, y: 0, radius: 460, intensity: 0 },
      { x: 0, y: 0, radius: 460, intensity: 0 }
    ],
    _fpsSamples: [],
    _fpsDisplay: 60,
    _minFps: 60,
    _lastFrameMs: 0,
    _uiEl: null,
    _uiHidden: false,
    _weaponCycle: ['ak47', 'deagle', 'spas12', 'uzi', 'katana', 'm4laser'],
    _weaponIdx: 0,
    _boundEvents: false,

    // =========================================================================
    // 1. CACHED RADIAL GLOW SPRITES (0 per-frame CanvasGradient allocations!)
    // =========================================================================
    _makeGlow(rgb) {
      const c = document.createElement('canvas');
      c.width = 160; c.height = 160;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(80, 80, 2, 80, 80, 80);
      gr.addColorStop(0, 'rgba(' + rgb + ', 1)');
      gr.addColorStop(0.32, 'rgba(' + rgb + ', 0.55)');
      gr.addColorStop(0.68, 'rgba(' + rgb + ', 0.16)');
      gr.addColorStop(1, 'rgba(' + rgb + ', 0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 160, 160);
      return c;
    },

    _makeSteamPuff() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      // Multi-lobe painterly wispy steam puff (ZERO flat uniform circle bubbles!)
      const blobs = [
        [64, 64, 46, 0.34], [46, 58, 34, 0.28], [84, 56, 32, 0.26],
        [56, 44, 28, 0.24], [74, 76, 30, 0.22], [38, 72, 24, 0.18]
      ];
      blobs.forEach(([bx, by, br, ba]) => {
        const gr = g.createRadialGradient(bx, by, 2, bx, by, br);
        gr.addColorStop(0, 'rgba(218, 232, 246, ' + ba + ')');
        gr.addColorStop(0.55, 'rgba(182, 204, 226, ' + (ba * 0.45).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(148, 174, 200, 0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
      });
      return c;
    },

    _ensureGlows() {
      if (this._glowOrange) return;
      this._glowOrange = this._makeGlow('255, 138, 36');
      this._glowGold   = this._makeGlow('255, 224, 110');
      this._glowRed    = this._makeGlow('239, 54, 42');
      this._glowBlue   = this._makeGlow('56, 152, 238');
      this._steamPuff  = this._makeSteamPuff();
    },

    // =========================================================================
    // 2. PRE-BAKED HAND-DRAWN 2.5D MULTI-PLANE ARCHITECTURAL TILES
    //    Painted once per viewport height -> blazing 60 FPS on Yandex Games!
    // =========================================================================
    _ensureBakedTiles(h, groundY) {
      const ih = Math.max(480, Math.round(h));
      const gy = Math.round(groundY || ih * 0.84);
      if (this._bakedH === ih && this._bakedGroundY === gy && this._midTile) return;
      this._bakedH = ih;
      this._bakedGroundY = gy;
      this._ensureGlows();
      this._bakeFarTile(ih, gy);
      this._bakeMidTile(ih, gy);
      this._bakeFloorTile(ih, gy);
      this._bakeFgTile(ih, gy);
    },

    _drawComicBricks(g, x, y, w, h, seedBase, warmBias) {
      const bw = 38, bh = 18;
      let idx = seedBase || 1;
      for (let ry = y; ry < y + h; ry += bh) {
        const row = Math.floor((ry - y) / bh);
        const shift = (row % 2) * (bw * 0.5);
        for (let rx = x - shift; rx < x + w; rx += bw) {
          idx++;
          const r = seeded(idx);
          const bx = Math.max(x, rx);
          const bx2 = Math.min(x + w, rx + bw - 2);
          const by2 = Math.min(y + h, ry + bh - 2);
          if (bx2 - bx < 4 || by2 - ry < 4) continue;
          const lum = 22 + Math.floor(r * 22);
          const rC = Math.min(95, lum + (warmBias ? 18 : 6) + Math.floor(seeded(idx + 9) * 14));
          const gC = Math.min(82, lum + (warmBias ? 4 : 4));
          const bC = Math.min(90, lum + (warmBias ? -2 : 12));
          g.fillStyle = 'rgb(' + rC + ',' + gC + ',' + bC + ')';
          g.fillRect(bx, ry, bx2 - bx, by2 - ry);
          // Hand-drawn top-edge highlight + bottom mortar ink
          g.fillStyle = 'rgba(255, 195, 130, 0.08)';
          g.fillRect(bx, ry, bx2 - bx, 2);
          g.strokeStyle = 'rgba(6, 8, 14, 0.72)';
          g.lineWidth = 1.4;
          g.strokeRect(bx, ry, bx2 - bx, by2 - ry);
        }
      }
    },

    _drawMetallicPipe(g, x1, y1, x2, y2, thick, horiz) {
      g.save();
      if (horiz) {
        const minX = Math.min(x1, x2), len = Math.abs(x2 - x1);
        const gr = g.createLinearGradient(0, y1 - thick * 0.5, 0, y1 + thick * 0.5);
        gr.addColorStop(0, '#141923');
        gr.addColorStop(0.24, '#64748b');
        gr.addColorStop(0.45, '#94a3b8');
        gr.addColorStop(0.75, '#334155');
        gr.addColorStop(1, '#0b0e14');
        g.fillStyle = gr;
        g.fillRect(minX, y1 - thick * 0.5, len, thick);
        g.strokeStyle = '#07090f';
        g.lineWidth = 3;
        g.strokeRect(minX, y1 - thick * 0.5, len, thick);
        // Specular warm strip + bolted flanges
        g.fillStyle = 'rgba(255, 200, 130, 0.22)';
        g.fillRect(minX, y1 - thick * 0.24, len, thick * 0.14);
        for (let fx = minX + 90; fx < minX + len - 40; fx += 130) {
          g.fillStyle = '#475569';
          g.fillRect(fx - 7, y1 - thick * 0.62, 14, thick * 1.24);
          g.strokeRect(fx - 7, y1 - thick * 0.62, 14, thick * 1.24);
          g.fillStyle = '#cbd5e1';
          g.fillRect(fx - 2, y1 - thick * 0.52, 4, 4);
          g.fillRect(fx - 2, y1 + thick * 0.36, 4, 4);
        }
      } else {
        const minY = Math.min(y1, y2), len = Math.abs(y2 - y1);
        const gr = g.createLinearGradient(x1 - thick * 0.5, 0, x1 + thick * 0.5, 0);
        gr.addColorStop(0, '#0f131b');
        gr.addColorStop(0.28, '#74859d');
        gr.addColorStop(0.52, '#475569');
        gr.addColorStop(0.82, '#1e2633');
        gr.addColorStop(1, '#090c12');
        g.fillStyle = gr;
        g.fillRect(x1 - thick * 0.5, minY, thick, len);
        g.strokeStyle = '#07090f';
        g.lineWidth = 3;
        g.strokeRect(x1 - thick * 0.5, minY, thick, len);
        // Warm lantern bounce highlight along left side of pipe!
        g.fillStyle = 'rgba(255, 160, 68, 0.24)';
        g.fillRect(x1 - thick * 0.34, minY, thick * 0.16, len);
        for (let fy = minY + 75; fy < minY + len - 35; fy += 115) {
          g.fillStyle = '#475569';
          g.fillRect(x1 - thick * 0.64, fy - 7, thick * 1.28, 14);
          g.strokeRect(x1 - thick * 0.64, fy - 7, thick * 1.28, 14);
        }
      }
      g.restore();
    },

    _bakeFarTile(h, gy) {
      const c = document.createElement('canvas');
      c.width = TILE_W; c.height = h;
      const g = c.getContext('2d');
      const curbY = gy - 26;

      // Deep cold blue-slate subterranean cavern atmosphere
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#070c14');
      bg.addColorStop(0.45, '#101b29');
      bg.addColorStop(0.82, '#182534');
      bg.addColorStop(1, '#090d14');
      g.fillStyle = bg;
      g.fillRect(0, 0, TILE_W, h);

      // Distant silhouetted industrial arches & upper steel catwalk bridge
      g.fillStyle = '#0c1522';
      for (let i = 0; i < 4; i++) {
        const ax = i * 320;
        g.fillRect(ax, 0, 68, curbY);
        g.beginPath();
        g.moveTo(ax + 68, 0);
        g.lineTo(ax + 320, 0);
        g.lineTo(ax + 320, curbY * 0.32);
        g.arc(ax + 194, curbY * 0.42, 126, 0, Math.PI, true);
        g.closePath();
        g.fill();
      }
      // Upper catwalk handrail & girder silhouettes
      const catY = Math.round(curbY * 0.38);
      g.fillStyle = '#0a101b';
      g.fillRect(0, catY, TILE_W, 14);
      g.strokeStyle = '#1b2c40';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, catY - 26); g.lineTo(TILE_W, catY - 26);
      for (let rx = 18; rx < TILE_W; rx += 42) {
        g.moveTo(rx, catY - 26); g.lineTo(rx, catY);
      }
      g.stroke();

      // Atmospheric blue volumetric mist rising from the distant tunnel floor
      const mist = g.createLinearGradient(0, curbY * 0.32, 0, curbY);
      mist.addColorStop(0, 'rgba(38, 72, 112, 0)');
      mist.addColorStop(0.65, 'rgba(34, 66, 102, 0.24)');
      mist.addColorStop(1, 'rgba(18, 34, 56, 0.46)');
      g.fillStyle = mist;
      g.fillRect(0, curbY * 0.32, TILE_W, curbY * 0.68);

      // Distant glowing security pinpoints
      g.fillStyle = 'rgba(255, 165, 68, 0.55)';
      [210, 880, 1040].forEach((lx) => {
        g.beginPath(); g.arc(lx, catY - 42, 4, 0, Math.PI * 2); g.fill();
      });

      this._farTile = c;
    },

    _bakeMidTile(h, gy) {
      const c = document.createElement('canvas');
      c.width = TILE_W; c.height = h;
      const g = c.getContext('2d');
      const curbY = gy - 26;

      // 1. Cut-out architectural masonry wall with TWO deep arches:
      //    Left dark arched gateway (x: 110..340) + Center-Right Fan Vault Arch (x: 560..840)
      g.save();
      g.beginPath();
      g.rect(0, 0, TILE_W, curbY);
      // Punch left doorway arch
      const lCx = 225, lR = 112, lTop = Math.round(curbY * 0.45);
      g.moveTo(lCx - lR, curbY);
      g.lineTo(lCx - lR, lTop);
      g.arc(lCx, lTop, lR, Math.PI, 0, false);
      g.lineTo(lCx + lR, curbY);
      g.closePath();
      // Punch giant central ventilator vault arch (shows live rotating red fan behind!)
      const fCx = 700, fR = 148, fTop = Math.round(curbY * 0.47);
      g.moveTo(fCx - fR, curbY);
      g.lineTo(fCx - fR, fTop);
      g.arc(fCx, fTop, fR, Math.PI, 0, false);
      g.lineTo(fCx + fR, curbY);
      g.closePath();
      g.clip('evenodd');

      // Rich hand-painted masonry base
      const wallG = g.createLinearGradient(0, 0, 0, curbY);
      wallG.addColorStop(0, '#161b26');
      wallG.addColorStop(0.55, '#252834');
      wallG.addColorStop(1, '#141720');
      g.fillStyle = wallG;
      g.fillRect(0, 0, TILE_W, curbY);
      this._drawComicBricks(g, 0, 0, TILE_W, curbY, 17, false);

      // Plaster damage patches & rust grime streaks
      for (let p = 0; p < 16; p++) {
        const px = seeded(p * 7 + 3) * TILE_W;
        const py = seeded(p * 11 + 5) * (curbY - 80);
        const pw = 55 + seeded(p * 13) * 110;
        const ph = 42 + seeded(p * 17) * 90;
        g.fillStyle = p % 2 === 0 ? 'rgba(12, 14, 20, 0.34)' : 'rgba(68, 42, 28, 0.24)';
        g.beginPath();
        g.ellipse(px, py, pw * 0.5, ph * 0.5, seeded(p) * 0.4, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // 2. Deep 3D Arch Voussoir Stone Rim & Inner Thickness Shadow!
      const drawArchRim = (cx, topY, r, rimW) => {
        g.save();
        // Thick inner recessed 3D soffit shadow
        g.strokeStyle = '#090c12';
        g.lineWidth = rimW + 10;
        g.beginPath();
        g.moveTo(cx - r, curbY); g.lineTo(cx - r, topY);
        g.arc(cx, topY, r, Math.PI, 0, false);
        g.lineTo(cx + r, curbY);
        g.stroke();
        // Hand-inked stone arch ring
        g.strokeStyle = '#3c414f';
        g.lineWidth = rimW;
        g.beginPath();
        g.moveTo(cx - r, curbY); g.lineTo(cx - r, topY);
        g.arc(cx, topY, r, Math.PI, 0, false);
        g.lineTo(cx + r, curbY);
        g.stroke();
        // Warm highlight edge facing lantern
        g.strokeStyle = 'rgba(255, 168, 86, 0.28)';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(cx, topY, r - rimW * 0.45, Math.PI * 1.05, Math.PI * 1.95, false);
        g.stroke();
        // Keystone joints along arch curve
        g.strokeStyle = '#080a10';
        g.lineWidth = 2.4;
        for (let k = 0; k <= 10; k++) {
          const ang = Math.PI + (k / 10) * Math.PI;
          g.beginPath();
          g.moveTo(cx + Math.cos(ang) * (r - rimW * 0.52), topY + Math.sin(ang) * (r - rimW * 0.52));
          g.lineTo(cx + Math.cos(ang) * (r + rimW * 0.52), topY + Math.sin(ang) * (r + rimW * 0.52));
          g.stroke();
        }
        g.restore();
      };
      drawArchRim(lCx, lTop, lR, 22);
      drawArchRim(fCx, fTop, fR, 26);

      // Left Arch Iron Prison Bars silhouette inside doorway
      g.save();
      g.strokeStyle = '#0c1018';
      g.lineWidth = 5.5;
      for (let bx = lCx - lR + 28; bx < lCx + lR - 18; bx += 32) {
        g.beginPath(); g.moveTo(bx, lTop - lR * 0.72); g.lineTo(bx, curbY); g.stroke();
      }
      g.beginPath(); g.moveTo(lCx - lR, curbY * 0.62); g.lineTo(lCx + lR, curbY * 0.62); g.stroke();
      g.restore();

      // 3. Prominent Volumetric Fore-Columns with Plaster Chips, Cracks & Stencil "A-3"
      const drawPillar = (px, pw, label) => {
        g.save();
        // Drop shadow cast onto back masonry for true 2.5D relief!
        g.fillStyle = 'rgba(4, 6, 12, 0.62)';
        g.fillRect(px + pw, 0, 26, curbY);
        const pg = g.createLinearGradient(px, 0, px + pw, 0);
        pg.addColorStop(0, '#3a343b');
        pg.addColorStop(0.28, '#53494a');
        pg.addColorStop(0.75, '#2b2c36');
        pg.addColorStop(1, '#151822');
        g.fillStyle = pg;
        g.fillRect(px, 0, pw, curbY);
        this._drawComicBricks(g, px + 4, 8, pw - 8, curbY - 14, px + 3, true);
        // Cracked concrete plaster coat over middle of pillar
        g.fillStyle = 'rgba(72, 68, 72, 0.55)';
        g.fillRect(px + 6, curbY * 0.24, pw - 12, curbY * 0.44);
        // Dark hand-drawn cracks
        g.strokeStyle = '#090b10';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(px + pw * 0.25, curbY * 0.28);
        g.lineTo(px + pw * 0.42, curbY * 0.39);
        g.lineTo(px + pw * 0.34, curbY * 0.51);
        g.lineTo(px + pw * 0.56, curbY * 0.64);
        g.stroke();
        // Bold comic ink edge outline
        g.strokeStyle = '#07090f';
        g.lineWidth = 4;
        g.strokeRect(px, 0, pw, curbY);
        // Industrial stencil marking ("A-3", "B-7")
        if (label) {
          g.font = '900 28px "Segoe UI", Impact, sans-serif';
          g.fillStyle = 'rgba(226, 232, 240, 0.65)';
          g.fillText(label, px + 18, curbY * 0.56);
          g.fillStyle = 'rgba(185, 28, 28, 0.45)';
          g.fillRect(px + 12, curbY * 0.58, pw - 24, 4);
        }
        // Pillar base plinth
        g.fillStyle = '#1f232e';
        g.fillRect(px - 8, curbY - 30, pw + 16, 30);
        g.strokeRect(px - 8, curbY - 30, pw + 16, 30);
        g.restore();
      };
      drawPillar(356, 118, 'A-3');
      drawPillar(1002, 108, 'S-04');

      // 4. Volumetric Industrial Pipe Network + Red Valve Wheel + Electrical Box!
      this._drawMetallicPipe(g, 488, 0, 488, curbY - 12, 26, false);
      this._drawMetallicPipe(g, 528, 0, 528, curbY - 12, 18, false);
      this._drawMetallicPipe(g, 474, Math.round(curbY * 0.26), 675, Math.round(curbY * 0.26), 20, true);
      this._drawMetallicPipe(g, 838, Math.round(curbY * 0.55), 1280, Math.round(curbY * 0.55), 24, true);
      this._drawMetallicPipe(g, 0, Math.round(curbY * 0.14), 1280, Math.round(curbY * 0.14), 16, true);

      // Red iron pipe valve wheel
      const vx = 556, vy = Math.round(curbY * 0.45);
      g.save();
      g.strokeStyle = '#07090f'; g.lineWidth = 7;
      g.beginPath(); g.arc(vx, vy, 20, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#b91c1c'; g.lineWidth = 3.8;
      g.beginPath(); g.arc(vx, vy, 20, 0, Math.PI * 2); g.stroke();
      for (let sp = 0; sp < 4; sp++) {
        const a = sp * Math.PI * 0.5 + 0.35;
        g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + Math.cos(a) * 18, vy + Math.sin(a) * 18); g.stroke();
      }
      g.fillStyle = '#facc15';
      g.beginPath(); g.arc(vx, vy, 5, 0, Math.PI * 2); g.fill();
      g.restore();

      // Metal wall junction box on pillar A-3
      g.save();
      const jx = 408, jy = Math.round(curbY * 0.68);
      g.fillStyle = '#334155'; g.strokeStyle = '#07090f'; g.lineWidth = 3;
      g.fillRect(jx, jy, 44, 54); g.strokeRect(jx, jy, 44, 54);
      g.fillStyle = '#facc15';
      g.beginPath(); g.moveTo(jx + 22, jy + 12); g.lineTo(jx + 32, jy + 30); g.lineTo(jx + 12, jy + 30); g.closePath(); g.fill();
      g.restore();

      // 5. Baked Warm Ambient Wash Around Each Lantern Directly Onto Bricks & Pipes!
      BAY_LAMPS.forEach((lm) => {
        const lx = Math.round(TILE_W * lm.nx);
        const ly = Math.round(h * lm.ny);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.44;
        g.drawImage(this._glowOrange, lx - 210, ly - 210, 420, 420);
        g.restore();
      });

      this._midTile = c;
    },

    _bakeFloorTile(h, gy) {
      const c = document.createElement('canvas');
      c.width = TILE_W; c.height = h;
      const g = c.getContext('2d');
      const floorTop = gy - 28;
      const floorH = h - floorTop;

      // Perspective concrete pavement base (cool dark slate transitioning into deep foreground)
      const fg = g.createLinearGradient(0, floorTop, 0, h);
      fg.addColorStop(0, '#131722');
      fg.addColorStop(0.28, '#232734');
      fg.addColorStop(0.65, '#191d28');
      fg.addColorStop(1, '#0b0e15');
      g.fillStyle = fg;
      g.fillRect(0, floorTop, TILE_W, floorH);

      // Curb shadow contact seam where wall meets concrete floor
      const seam = g.createLinearGradient(0, floorTop, 0, floorTop + 26);
      seam.addColorStop(0, 'rgba(3, 5, 10, 0.88)');
      seam.addColorStop(1, 'rgba(3, 5, 10, 0)');
      g.fillStyle = seam;
      g.fillRect(0, floorTop, TILE_W, 26);

      // Perspective expansion-joint slab seams & hand-inked cracks
      g.strokeStyle = 'rgba(7, 9, 15, 0.72)';
      g.lineWidth = 2.2;
      for (let s = 0; s < 5; s++) {
        const topX = s * 280 + 90;
        const botX = topX + (s - 2) * 58;
        g.beginPath(); g.moveTo(topX, floorTop); g.lineTo(botX, h); g.stroke();
      }
      g.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(0, floorTop + 34); g.lineTo(TILE_W, floorTop + 34); g.stroke();

      // Scattered concrete rubble chunks & chipped bricks along wall curb
      for (let r = 0; r < 28; r++) {
        const rx = seeded(r * 19 + 4) * TILE_W;
        const ry = floorTop + 4 + seeded(r * 23 + 1) * 26;
        const rw = 8 + seeded(r * 29) * 18;
        const rh = 5 + seeded(r * 31) * 9;
        g.fillStyle = r % 3 === 0 ? '#4d3733' : '#323846';
        g.strokeStyle = '#07090f'; g.lineWidth = 2;
        g.fillRect(rx, ry, rw, rh); g.strokeRect(rx, ry, rw, rh);
      }

      // Localized wet dark puddle basins (base sheen before live dynamic reflections!)
      BAY_PUDDLES.forEach((pd) => {
        const px = Math.round(TILE_W * pd.nx);
        const py = Math.round(h * pd.ny);
        g.save();
        g.fillStyle = 'rgba(8, 12, 20, 0.62)';
        g.beginPath();
        g.ellipse(px, py, pd.rx + 10, pd.ry + 4, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(14, 22, 34, 0.76)';
        g.beginPath();
        g.ellipse(px, py, pd.rx, pd.ry, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(255, 180, 95, 0.16)';
        g.lineWidth = 1.8;
        g.stroke();
        g.restore();
      });

      this._floorTile = c;
    },

    _bakeFgTile(h, gy) {
      const c = document.createElement('canvas');
      c.width = TILE_W; c.height = h;
      const g = c.getContext('2d');

      // Bottom foreground dark comic-inked concrete rubble, broken crate & pipe silhouettes
      // (STRICTLY below groundY + 42 so gameplay feet & puddles stay 100% readable!)
      const fgY = Math.min(h - 10, gy + 48);
      const drawRubble = (pts, rimWarm) => {
        g.save();
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.closePath();
        const gr = g.createLinearGradient(0, fgY - 8, 0, h);
        gr.addColorStop(0, '#141926');
        gr.addColorStop(0.35, '#090c14');
        gr.addColorStop(1, '#04060a');
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = '#030408';
        g.lineWidth = 3.2;
        g.stroke();
        // Top-edge warm lantern catch-light rim (ties foreground to the orange lanterns!)
        g.strokeStyle = rimWarm ? 'rgba(255, 156, 62, 0.38)' : 'rgba(96, 148, 212, 0.28)';
        g.lineWidth = 2.0;
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        g.lineTo(pts[1][0], pts[1][1]);
        if (pts.length > 3) g.lineTo(pts[2][0], pts[2][1]);
        g.stroke();
        g.restore();
      };

      // Left foreground dark broken concrete chunks & girder
      drawRubble([[0, fgY + 12], [118, fgY + 4], [248, fgY + 26], [280, h], [0, h]], true);
      drawRubble([[150, fgY + 34], [295, fgY + 22], [390, fgY + 42], [415, h], [130, h]], false);
      // Right foreground dark angled industrial crate & broken pipe block
      drawRubble([[870, fgY + 28], [1045, fgY + 8], [1280, fgY - 4], [1280, h], [840, h]], true);
      drawRubble([[610, fgY + 42], [720, fgY + 32], [785, fgY + 48], [800, h], [590, h]], false);

      // Top overhead steel I-beam edge silhouette + drooping heavy industrial cables
      g.fillStyle = '#05070d';
      g.fillRect(0, 0, TILE_W, 18);
      g.fillStyle = 'rgba(255, 146, 56, 0.16)';
      g.fillRect(0, 17, TILE_W, 2);
      g.strokeStyle = '#070a12';
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(0, 16); g.quadraticCurveTo(220, 68, 460, 14);
      g.moveTo(640, 14); g.quadraticCurveTo(960, 78, 1280, 16);
      g.stroke();

      this._fgTile = c;
    },

    // =========================================================================
    // 3. LIVE SCENE STATE & REACTIVE SIMULATION (POOLED — 0 GC ALLOCS!)
    // =========================================================================
    _initPools(eng) {
      this._dust = [];
      for (let i = 0; i < 44; i++) {
        this._dust.push({
          x: Math.random() * TILE_W,
          y: 40 + Math.random() * 520,
          vx: 8 + Math.random() * 14,
          vy: -4 + Math.random() * 10,
          sz: 1.5 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2
        });
      }
      this._steam = [];
      this._sparks = [];
      this._chainEnergy = 0;
      this._muzzleFlashFloor = 0;
      this._fpsSamples = [];
      this._fpsDisplay = 60;
      this._minFps = 60;
      this._lastFrameMs = performance.now();
    },

    _bindEventHooks() {
      if (this._boundEvents || !global.EventBus) return;
      this._boundEvents = true;
      global.EventBus.on('weapon:fired', () => {
        if (!this.active) return;
        const eng = global.GameEngine;
        const p = eng && eng.player;
        this._chainEnergy = Math.min(1.0, this._chainEnergy + 0.14);
        this._muzzleFlashFloor = 1.0;
        if (p) {
          const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 84, muzzleY: -102 };
          this._muzzleWorldX = p.x + p.facing * sock.muzzleX;
          this._muzzleWorldY = p.y + sock.muzzleY;
          if (global.ArtLighting) global.ArtLighting.pulseMuzzle(this._muzzleWorldX, this._muzzleWorldY, 1.25);
        }
      });
      global.EventBus.on('combat:explosion', () => {
        if (!this.active) return;
        this._chainEnergy = 1.0;
        this._muzzleFlashFloor = 1.35;
      });
    },

    _ensureBgImage() {
      if (this._bgImg) return;
      const img = new Image();
      img.onload = () => { this._bgLoaded = true; };
      img.src = './assets/bg_art_test_tunnel.jpg?v=v51';
      this._bgImg = img;
    },

    _bayTileW(h) {
      return Math.max(640, Math.round((h || 720) * (1280 / 720)));
    },

    _bayMapX(bay, nx, tileW) {
      const mirrored = (Math.abs(bay) % 2 === 1);
      return bay * tileW + (mirrored ? (1 - nx) : nx) * tileW;
    },

    // Compute the 3 nearest lantern lights in world space for the WebGL shader!
    _collectNearestLamps(eng, h, gy) {
      const vh = h || 720;
      const tw = this._bayTileW(vh);
      const centerX = (eng.cameraX || 0) + (eng.viewWidth || 1280) * 0.5;
      const t = eng.time || 0;
      const baseBay = Math.floor(centerX / tw);
      let best = [];
      for (let bay = baseBay - 1; bay <= baseBay + 1; bay++) {
        for (let i = 0; i < BAY_LAMPS.length; i++) {
          const lm = BAY_LAMPS[i];
          const wx = this._bayMapX(bay, lm.nx, tw);
          const wy = Math.round(vh * lm.ny);
          const flick = 0.88 + Math.sin(t * 7.4 + lm.seed * 3.1) * 0.08 + Math.sin(t * 23.0 + lm.seed) * 0.04;
          best.push({ x: wx, y: wy, radius: lm.radius, intensity: flick, d: Math.abs(wx - centerX) });
        }
      }
      best.sort((a, b) => a.d - b.d);
      for (let i = 0; i < 3; i++) {
        const dst = this._lampsCache[i];
        const src = best[i];
        if (src) {
          dst.x = src.x; dst.y = src.y; dst.radius = src.radius; dst.intensity = src.intensity;
        }
      }
      return this._lampsCache;
    },

    update(dt, eng) {
      if (!eng || eng.biomeKey !== 'art_test') {
        if (global.ArtLighting) global.ArtLighting.disable();
        return;
      }
      this._ensureBgImage();
      const q = global.ArtQuality ? global.ArtQuality.get() : { steam: true, sparks: true, chainPhysics: true, maxArtParticles: 96 };
      const vh = eng.viewHeight || 720;
      const tw = this._bayTileW(vh);
      const gy = eng.groundY || eng.laneBottom || 600;
      const curbY = gy - 26;

      this._chainEnergy = Math.max(0, this._chainEnergy - dt * 0.45);
      this._muzzleFlashFloor = Math.max(0, this._muzzleFlashFloor - dt * 8.5);

      // Update live Three.js 2.5D normal-mapped lighting shader uniforms (3 lamps + live red fan!)
      const lamps = this._collectNearestLamps(eng, vh, gy);
      const centerBay = Math.floor(((eng.cameraX || 0) + (eng.viewWidth || 1280) * 0.5) / tw);
      const fanInfo = {
        x: this._bayMapX(centerBay, 0.506, tw),
        y: Math.round(vh * 0.398),
        radius: 460,
        intensity: 0.78 + Math.sin((eng.time || 0) * 2.4 + centerBay) * 0.16
      };
      if (global.ArtLighting) global.ArtLighting.updateFrame(eng, dt, lamps, fanInfo);

      // Update drifting sunlit dust motes
      for (let i = 0; i < this._dust.length; i++) {
        const d = this._dust[i];
        d.x = (d.x + d.vx * dt + TILE_W) % TILE_W;
        d.y += (d.vy + Math.sin((eng.time || 0) * 1.8 + d.phase) * 5) * dt;
        if (d.y < 30) d.y = curbY - 12;
        if (d.y > curbY + 20) d.y = 40;
      }

      // Emit & update pooled pipe steam puffs (MEDIUM / HIGH)
      if (q.steam && this._steam.length < Math.round(q.maxArtParticles * 0.45) && Math.random() < dt * 7.5) {
        const em = BAY_STEAM[Math.floor(Math.random() * BAY_STEAM.length)];
        const bay = Math.floor(((eng.cameraX || 0) + (eng.viewWidth || 1280) * 0.5) / tw);
        const mir = (Math.abs(bay) % 2 === 1) ? -1 : 1;
        this._steam.push({
          x: this._bayMapX(bay, em.nx, tw),
          y: Math.round(vh * em.ny),
          vx: em.dirX * mir * (28 + Math.random() * 34),
          vy: em.dirY * (24 + Math.random() * 28),
          r: 10 + Math.random() * 8,
          life: 1.4, maxLife: 1.4
        });
      }
      for (let i = this._steam.length - 1; i >= 0; i--) {
        const st = this._steam[i];
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.r += dt * 22;
        st.life -= dt;
        if (st.life <= 0) this._steam.splice(i, 1);
      }

      // Occasional reactive electrical sparks near pillar A-3 / upper pipes
      if (q.sparks && this._sparks.length < 28 && Math.random() < dt * (2.6 + this._chainEnergy * 8.0)) {
        const bay = Math.floor(((eng.cameraX || 0) + (eng.viewWidth || 1280) * 0.5) / tw);
        const sx = this._bayMapX(bay, 0.36, tw);
        const sy = Math.round(vh * 0.48);
        for (let k = 0; k < 4; k++) {
          this._sparks.push({
            x: sx, y: sy,
            vx: (Math.random() - 0.35) * 140,
            vy: -40 - Math.random() * 110,
            life: 0.38 + Math.random() * 0.25, maxLife: 0.62
          });
        }
      }
      for (let i = this._sparks.length - 1; i >= 0; i--) {
        const sp = this._sparks[i];
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0 || sp.y > gy + 12) this._sparks.splice(i, 1);
      }

      // Live FPS telemetry for QA toolbar
      const now = performance.now();
      const deltaMs = now - (this._lastFrameMs || now);
      this._lastFrameMs = now;
      if (deltaMs > 1 && deltaMs < 250) {
        const fps = Math.min(120, 1000 / deltaMs);
        this._fpsSamples.push(fps);
        if (this._fpsSamples.length > 40) this._fpsSamples.shift();
        let sum = 0, mn = 999;
        for (let i = 0; i < this._fpsSamples.length; i++) {
          sum += this._fpsSamples[i];
          if (this._fpsSamples[i] < mn) mn = this._fpsSamples[i];
        }
        this._fpsDisplay = Math.round(sum / this._fpsSamples.length);
        this._minFps = Math.round(mn);
      }
      this._refreshToolbarTelemetry(eng);
    },

    // =========================================================================
    // 4. RENDER PASS A — HAND-PAINTED 2.5D TUNNEL + LIVE ROTATING RED FAN +
    //    SWAYING CHAINS + FLICKERING LANTERNS + LIVE WET PUDDLE REFLECTIONS
    //    (Drawn on #game-canvas BEFORE Three.js puppets!)
    // =========================================================================
    renderBackgroundAndFloor(ctx, w, h, eng) {
      const gy = eng.groundY || Math.floor(h * 0.85);
      const curbY = gy - 26;
      const camX = eng.cameraX || 0;
      const time = eng.time || 0;
      const q = global.ArtQuality ? global.ArtQuality.get() : { reflections: 'full', fanAnim: true, chainPhysics: true };

      this._ensureBgImage();
      this._ensureBakedTiles(h, gy);
      const tw = this._bayTileW(h);
      const firstBay = Math.floor((camX - 180) / tw);
      const lastBay  = Math.ceil((camX + w + 180) / tw);

      ctx.save();
      ctx.translate(-camX, 0);

      if (this._bgLoaded && this._bgImg && (this._bgImg.naturalWidth || this._bgImg.width)) {
        // 1. Hand-Painted 2.5D Industrial Tunnel Backdrop (seamless alternating mirror bays!)
        for (let bay = firstBay; bay <= lastBay; bay++) {
          const bx = bay * tw;
          if (Math.abs(bay) % 2 === 1) {
            ctx.save();
            ctx.translate(bx + tw, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(this._bgImg, 0, 0, tw + 1, h);
            ctx.restore();
          } else {
            ctx.drawImage(this._bgImg, bx, 0, tw + 1, h);
          }
        }
      } else {
        // Instant procedural fallback while JPG decodes (~1st frame only)
        for (let bay = firstBay; bay <= lastBay; bay++) {
          ctx.drawImage(this._farTile, bay * tw, 0, tw, h);
          ctx.drawImage(this._midTile, bay * tw, 0, tw, h);
          ctx.drawImage(this._floorTile, bay * tw, 0, tw, h);
        }
      }

      // 2. LIVE ROTATING BACKLIT RED INDUSTRIAL VENTILATION FAN Seated INSIDE the Recessed Shaft!
      const fanY = Math.round(h * 0.398);
      const fanR = Math.round(h * 0.106);
      for (let bay = firstBay; bay <= lastBay; bay++) {
        const fx = this._bayMapX(bay, 0.506, tw);
        const redPulse = 0.78 + Math.sin(time * 2.4 + bay) * 0.16;

        ctx.save();
        ctx.beginPath();
        ctx.arc(fx, fanY, fanR, 0, Math.PI * 2);
        ctx.clip();

        // Glowing crimson core behind blades
        ctx.fillStyle = '#38090c';
        ctx.fillRect(fx - fanR, fanY - fanR, fanR * 2, fanR * 2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = redPulse;
        ctx.drawImage(this._glowRed, fx - fanR * 1.45, fanY - fanR * 1.45, fanR * 2.9, fanR * 2.9);
        ctx.globalAlpha = 0.42 * redPulse;
        ctx.drawImage(this._glowOrange, fx - fanR * 0.9, fanY - fanR * 0.9, fanR * 1.8, fanR * 1.8);
        ctx.restore();

        // 8 rotating heavy iron exhaust blades
        ctx.save();
        ctx.translate(fx, fanY);
        ctx.rotate(q.fanAnim ? (time * 0.72 + bay * 0.7) : 0.4);
        ctx.fillStyle = '#11151f';
        ctx.strokeStyle = '#07090f';
        ctx.lineWidth = 2.2;
        for (let b = 0; b < 8; b++) {
          ctx.rotate(Math.PI * 0.25);
          ctx.beginPath();
          ctx.moveTo(fanR * 0.14, -fanR * 0.08);
          ctx.lineTo(fanR * 0.98, -fanR * 0.24);
          ctx.lineTo(fanR * 0.98, fanR * 0.10);
          ctx.lineTo(fanR * 0.14, fanR * 0.08);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#1e2432';
        ctx.beginPath(); ctx.arc(0, 0, fanR * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Warm red spill light leaking out of the fan vault onto surrounding brick arch!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.28 * redPulse;
        ctx.drawImage(this._glowRed, fx - fanR * 1.8, fanY - fanR * 1.8, fanR * 3.6, fanR * 3.6);
        ctx.restore();
      }

      // 3. LIVE SWAYING HANGING IRON CHAINS (physically reactive to gunfire & explosions!)
      for (let bay = firstBay; bay <= lastBay; bay++) {
        for (let ci = 0; ci < BAY_CHAINS.length; ci++) {
          const ch = BAY_CHAINS[ci];
          const cx = this._bayMapX(bay, ch.nx, tw);
          const sway = q.chainPhysics
            ? Math.sin(time * ch.speed + ch.phase) * (ch.amp + this._chainEnergy * 0.14)
            : 0;
          ctx.save();
          ctx.translate(cx, 0);
          ctx.rotate(sway);
          const linkH = ch.len / ch.links;
          for (let li = 0; li < ch.links; li++) {
            const ly = li * linkH;
            ctx.strokeStyle = '#07090f';
            ctx.lineWidth = 5.2;
            ctx.beginPath();
            ctx.ellipse(0, ly + linkH * 0.5, li % 2 === 0 ? 6.0 : 3.0, linkH * 0.56, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = li % 2 === 0 ? '#64748b' : '#94a3b8';
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 4. LIVE FLICKERING EMISSIVE HALOS OVER THE 3 WALL LANTERNS
      for (let bay = firstBay; bay <= lastBay; bay++) {
        for (let i = 0; i < BAY_LAMPS.length; i++) {
          const lm = BAY_LAMPS[i];
          const lx = this._bayMapX(bay, lm.nx, tw);
          const ly = Math.round(h * lm.ny);
          const flick = 0.86 + Math.sin(time * 7.4 + lm.seed * 3.1) * 0.09 + Math.sin(time * 23.0 + lm.seed) * 0.05;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.62 * flick;
          ctx.drawImage(this._glowOrange, lx - 145, ly - 140, 290, 290);
          ctx.globalAlpha = 0.48 * flick;
          ctx.drawImage(this._glowGold, lx - 56, ly - 52, 112, 112);
          ctx.restore();
        }
      }

      // 5. LIVE DYNAMIC REFLECTIONS IN LOCALIZED WET FLOOR PUDDLES!
      if (q.reflections !== 'none') {
        this._drawWetPuddleReflections(ctx, eng, firstBay, lastBay, tw, h, gy, time, q.reflections === 'full');
      }

      ctx.restore();
    },

    _drawWetPuddleReflections(ctx, eng, firstBay, lastBay, tw, h, gy, time, fullMode) {
      const p = eng.player;
      const zs = eng.zombies || [];
      for (let bay = firstBay; bay <= lastBay; bay++) {
        for (let pi = 0; pi < BAY_PUDDLES.length; pi++) {
          const pd = BAY_PUDDLES[pi];
          const px = this._bayMapX(bay, pd.nx, tw);
          const py = Math.round(h * pd.ny);

          ctx.save();
          ctx.beginPath();
          ctx.ellipse(px, py, pd.rx, pd.ry, 0, 0, Math.PI * 2);
          ctx.clip();

          // 1. Live Shimmering Amber-Gold Lantern Ripples Inside Wet Puddle!
          ctx.globalCompositeOperation = 'lighter';
          for (let li = 0; li < BAY_LAMPS.length; li++) {
            const lx = this._bayMapX(bay, BAY_LAMPS[li].nx, tw);
            if (Math.abs(lx - px) > pd.rx + 210) continue;
            const flick = 0.84 + Math.sin(time * 7.4 + BAY_LAMPS[li].seed * 3.1) * 0.12;
            const gx = (lx + px) * 0.5;
            ctx.globalAlpha = 0.44 * flick;
            ctx.drawImage(this._glowOrange, gx - 110, py - pd.ry * 1.4, 220, pd.ry * 2.8);
            ctx.fillStyle = 'rgba(255, 220, 145, 0.38)';
            for (let rip = 0; rip < 5; rip++) {
              const ry = py - pd.ry * 0.65 + rip * (pd.ry * 0.34);
              const rw = (44 + (rip % 2) * 32) * flick;
              const rxOff = Math.sin(time * 4.5 + rip * 1.9 + pi) * 10;
              ctx.fillRect(gx - rw * 0.5 + rxOff, ry, rw, 2.8);
            }
          }

          // 2. Subtle pulsing red reflection from the live rotating fan!
          const fanX = this._bayMapX(bay, 0.506, tw);
          if (Math.abs(fanX - px) < pd.rx + 180) {
            ctx.globalAlpha = 0.28 + Math.sin(time * 2.4) * 0.08;
            ctx.drawImage(this._glowRed, fanX - 105, py - pd.ry, 210, pd.ry * 2.2);
          }

          // 3. Dynamic Gunfire Muzzle Flash Streak Blazing Across Wet Puddles!
          if (this._muzzleFlashFloor > 0.04 && Math.abs(this._muzzleWorldX - px) < pd.rx + 420) {
            ctx.globalAlpha = Math.min(0.92, this._muzzleFlashFloor * 0.85);
            ctx.drawImage(this._glowGold, this._muzzleWorldX - 180, py - pd.ry * 1.4, 360, pd.ry * 2.8);
            ctx.fillStyle = 'rgba(255, 248, 200, 0.78)';
            ctx.fillRect(this._muzzleWorldX - 95, py - 4, 190, 5);
          }

          // 4. HIGH mode: Soft inverted reflections of Hero, Muzzle & Zombies standing above puddle!
          if (fullMode) {
            ctx.globalCompositeOperation = 'source-over';
            if (p && Math.abs(p.x - px) < pd.rx + 55) {
              ctx.fillStyle = 'rgba(12, 16, 26, 0.48)';
              ctx.beginPath();
              ctx.ellipse(p.x, py + 2, 28, 17, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = 'rgba(235, 52, 52, 0.34)'; // Red headband glint in puddle!
              ctx.fillRect(p.x - 14, py + 9, 28, 4);
            }
            for (let zi = 0; zi < zs.length; zi++) {
              const z = zs[zi];
              if (!z || z._dead || Math.abs(z.x - px) > pd.rx + 45) continue;
              ctx.fillStyle = 'rgba(10, 15, 24, 0.44)';
              ctx.beginPath();
              ctx.ellipse(z.x, py + 2, z.width * 0.28, 15, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
    },

    // =========================================================================
    // 5. RENDER PASS B — VOLUMETRIC GOD RAYS, STEAM, DUST, SPARKS, MUZZLE FLOOR
    //    GLOW & FOREGROUND PARALLAX (Drawn on #fx-canvas ABOVE Three.js puppets!)
    // =========================================================================
    renderAtmosphereOverlay(ctx, w, h, eng) {
      const gy = eng.groundY || Math.floor(h * 0.85);
      const camX = eng.cameraX || 0;
      const time = eng.time || 0;
      const q = global.ArtQuality ? global.ArtQuality.get() : { godRays: true, steam: true, sparks: true, fgParallax: true, maxDust: 44 };
      const tw = this._bayTileW(h);
      const firstBay = Math.floor((camX - 240) / tw);
      const lastBay  = Math.ceil((camX + w + 240) / tw);

      ctx.save();
      ctx.translate(-camX, 0);

      // 1. Volumetric Tilted Orange God Rays pouring from the 3 wall lanterns across dusty air!
      if (q.godRays) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let bay = firstBay; bay <= lastBay; bay++) {
          const mir = (Math.abs(bay) % 2 === 1) ? -1 : 1;
          for (let i = 0; i < BAY_LAMPS.length; i++) {
            const lm = BAY_LAMPS[i];
            const lx = this._bayMapX(bay, lm.nx, tw);
            const ly = Math.round(h * lm.ny);
            const flick = 0.86 + Math.sin(time * 7.4 + lm.seed * 3.1) * 0.09;
            const beamLen = (gy - ly) + 54;
            const dx = Math.sin(lm.rayAngle * mir) * beamLen;
            const gr = ctx.createLinearGradient(lx, ly, lx + dx, ly + beamLen);
            gr.addColorStop(0, 'rgba(255, 168, 70, ' + (0.22 * flick).toFixed(3) + ')');
            gr.addColorStop(0.55, 'rgba(255, 140, 48, ' + (0.10 * flick).toFixed(3) + ')');
            gr.addColorStop(1, 'rgba(255, 120, 36, 0)');
            ctx.fillStyle = gr;
            ctx.beginPath();
            ctx.moveTo(lx - 20, ly);
            ctx.lineTo(lx + 20, ly);
            ctx.lineTo(lx + dx + 155, ly + beamLen);
            ctx.lineTo(lx + dx - 120, ly + beamLen);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 2. Dynamic Gunfire Warm Floor Bounce & Light Cone when shooting!
      if (this._muzzleFlashFloor > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.68, this._muzzleFlashFloor * 0.56);
        ctx.drawImage(this._glowGold, this._muzzleWorldX - 210, this._muzzleWorldY - 140, 420, 290);
        ctx.globalAlpha = Math.min(0.45, this._muzzleFlashFloor * 0.42);
        ctx.drawImage(this._glowOrange, this._muzzleWorldX - 180, gy - 44, 360, 110);
        ctx.restore();
      }

      // 3. Billowing Painterly Industrial Pipe Steam Wisps (organic wispy cloud sprite!)
      if (q.steam && this._steam.length) {
        this._ensureGlows();
        for (let i = 0; i < this._steam.length; i++) {
          const st = this._steam[i];
          const pFrac = 1 - (st.life / st.maxLife);
          const a = Math.sin((st.life / st.maxLife) * Math.PI) * 0.42;
          const sz = st.r * 2.55;
          ctx.save();
          ctx.translate(st.x, st.y);
          ctx.rotate(pFrac * 1.4 + (i % 5) * 0.8);
          ctx.globalAlpha = a;
          if (this._steamPuff) {
            ctx.drawImage(this._steamPuff, -sz * 0.5, -sz * 0.5, sz, sz);
          } else {
            ctx.fillStyle = 'rgba(198, 214, 232, 0.35)';
            ctx.beginPath(); ctx.arc(0, 0, st.r, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      }

      // 4. Floating Golden Dust Motes catching lantern light
      const dustLim = Math.min(this._dust.length, q.maxDust || 24);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let bay = firstBay; bay <= lastBay; bay++) {
        for (let i = 0; i < dustLim; i++) {
          const d = this._dust[i];
          const dx = bay * TILE_W + d.x;
          if (dx < camX - 20 || dx > camX + w + 20) continue;
          const tw = 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(time * 2.8 + d.phase));
          ctx.fillStyle = 'rgba(255, 212, 138, ' + tw.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(dx, d.y, d.sz, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();

      // 5. Electrical Panel Sparks
      if (q.sparks && this._sparks.length) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < this._sparks.length; i++) {
          const sp = this._sparks[i];
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 0.03, sp.y - sp.vy * 0.03);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // --- PLANE 4: FOREGROUND PARALLAX FRAMING SILHOUETTES (1.28x) ---
      if (q.fgParallax && this._fgTile) {
        const fgScroll = camX * 1.28;
        const fgFirst = Math.floor(fgScroll / TILE_W) - 1;
        for (let t = fgFirst; t <= fgFirst + Math.ceil(w / TILE_W) + 2; t++) {
          ctx.drawImage(this._fgTile, Math.floor(t * TILE_W - fgScroll), 0);
        }
      }

      // Subtle cinematic edge vignette tying the entire 4-plane frame together
      ctx.save();
      const topV = ctx.createLinearGradient(0, 0, 0, 88);
      topV.addColorStop(0, 'rgba(4, 6, 12, 0.52)');
      topV.addColorStop(1, 'rgba(4, 6, 12, 0)');
      ctx.fillStyle = topV;
      ctx.fillRect(0, 0, w, 88);
      ctx.restore();
    },

    // =========================================================================
    // 6. LAUNCHER & INTERACTIVE IN-SCENE ART TEST TOOLBAR
    // =========================================================================
    launch() {
      const eng = global.GameEngine;
      const ui = global.GameUI;
      if (!eng || !ui) return;
      this._bindEventHooks();
      this.active = true;
      this._initPools(eng);

      // Non-destructive showcase mission: uses EXISTING hero, weapons, zombies & combat!
      const artMission = {
        day: 10,
        missionIdx: 0,
        biome: 'art_test',
        title: { ru: 'ART_TEST_LOCATION • СЕКТОР A-3', en: 'ART_TEST_LOCATION • SECTOR A-3' },
        type: 'kills',
        target: 999,
        featuredElite: 'executioner',
        pool: ['walker', 'runner', 'bucket', 'riot', 'firefighter', 'hazmat'],
        spawnRate: 999, // Manual / controlled wave spawning for static & combat tests!
        maxAlive: 32,
        hpScale: 1.0,
        allowCrates: false,
        allowSurge: false,
        spawnMiniBoss: false,
        arenaWidth: 5120
      };
      this._ensureBgImage();

      // Preload non-destructive HD comic character textures + 2.5D normal maps ONLY for Art_Test!
      if (global.ArtCharMaterials) {
        global.ArtCharMaterials.hdActive = true;
        global.ArtCharMaterials.preloadHdParts();
      }

      // Preload showcased existing weapons & rigs smoothly (Regular + Specialized + Elite!)
      if (global.SpineWebGL && global.SpineWebGL._loadWeaponSprite) {
        this._weaponCycle.forEach((wid) => global.SpineWebGL._loadWeaponSprite(wid));
      }
      if (global.ZDPuppet && global.ZDPuppet._loadCharRig) {
        ['walker', 'runner', 'bucket', 'riot', 'firefighter', 'hazmat', 'executioner', 'overlord'].forEach((k) => {
          try { global.ZDPuppet._loadCharRig(k); } catch (_) {}
        });
      }
      if (global.ArtCharMaterials) global.ArtCharMaterials.applyToLoadedPuppets(true);
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('art-test-remaster');
      }

      ui.showScreen('game');
      eng.startMission({ mode: 'campaign', mission: artMission });

      // Place hero in classic composition facing the A-3 vault & ventilation fan (bay 2 = non-mirrored!)
      const p = eng.player;
      if (p) {
        p.equipped = ['ak47', 'deagle', 'spas12', 'katana'];
        p.slotIndex = 0;
        p.activeWeaponId = 'ak47';
        p.trialAmmo = { ak47: 999, deagle: 999, spas12: 999, uzi: 999, m4laser: 999, katana: 999 };
        p.mags = global.WeaponSystem.initMagazines(p.equipped, null, p.trialAmmo);
        p.x = 2880;
        p.facing = 1;
        eng.cameraX = 2560;
      }

      // Place 2 existing interactive fuel barrels cleanly in scene
      if (global.PropsSystem) {
        global.PropsSystem.barrels = [
          { x: 2660, y: eng.groundY, hp: 50, maxHp: 50, exploded: false, hitFlash: 0 },
          { x: 3740, y: eng.groundY, hp: 50, maxHp: 50, exploded: false, hitFlash: 0 }
        ];
      }

      // Spawn curated showcase cast: Regular + Specialized + Elite Executioner!
      this.spawnCastShowcase();
      if (ui.updateHud) ui.updateHud(true);
      this._mountToolbar();
    },

    exit() {
      this.active = false;
      if (global.ArtLighting) global.ArtLighting.disable();
      if (global.ArtCharMaterials) global.ArtCharMaterials.applyToLoadedPuppets(false);
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('art-test-remaster');
      }
      this._unmountToolbar();
      const eng = global.GameEngine;
      if (eng) {
        eng.active = false;
        eng.paused = false;
        eng.blackoutTimer = 0;
      }
      if (global.GameUI) global.GameUI.showScreen('menu');
    },

    spawnBossShowcase() {
      const eng = global.GameEngine;
      const es = global.EnemySystem;
      if (!eng || !es || !eng.player) return null;
      this.clearEnemies();
      es.spawnBoss('overlord', 1.0, eng);
      const boss = es.zombies[es.zombies.length - 1];
      if (boss) {
        boss.x = eng.player.x + 510;
        boss.facing = -1;
        boss.abilityCd = 2.0;
      }
      // Also spawn 2 escorts so the full hierarchy (Hero vs Regular + Boss) is immediately readable!
      es.spawnZombieAt(eng.player.x + 280, 'walker', 1.0, eng);
      es.spawnZombieAt(eng.player.x + 380, 'riot', 1.0, eng);
      if (global.GameUI && global.GameUI.updateHud) global.GameUI.updateHud(true);
      return boss;
    },

    spawnEliteAt(xPos) {
      const eng = global.GameEngine;
      const es = global.EnemySystem;
      if (!eng || !es || !eng.player) return null;
      if (eng.dayConfig) eng.dayConfig.featuredElite = 'executioner';
      es.spawnMiniBoss(1.0, eng, false, 0);
      const z = es.zombies[es.zombies.length - 1];
      if (z) {
        z.x = xPos;
        z.facing = xPos > eng.player.x ? -1 : 1;
      }
      return z;
    },

    spawnCastShowcase() {
      const eng = global.GameEngine;
      const es = global.EnemySystem;
      if (!eng || !es || !eng.player) return;
      this.clearEnemies();
      const px = eng.player.x;
      // 3 Regular zombies + 2 Specialized (SWAT Riot Shield & Firefighter) + 1 Elite (Chainsaw Executioner)!
      es.spawnZombieAt(px + 255, 'walker', 1.15, eng);
      es.spawnZombieAt(px + 345, 'runner', 1.15, eng);
      es.spawnZombieAt(px + 440, 'bucket', 1.15, eng);
      es.spawnZombieAt(px + 545, 'riot', 1.15, eng);
      es.spawnZombieAt(px + 650, 'firefighter', 1.15, eng);
      this.spawnEliteAt(px + 765);
    },

    spawnShowcaseWave(count) {
      const eng = global.GameEngine;
      const es = global.EnemySystem;
      if (!eng || !es || !eng.player) return;
      const types = ['walker', 'runner', 'bucket', 'firefighter', 'riot', 'hazmat'];
      const px = eng.player.x;
      const n = count || 6;
      for (let i = 0; i < n; i++) {
        const tid = types[i % types.length];
        const side = (n > 8 && i % 3 === 2) ? -1 : 1;
        const dist = 250 + (i % 7) * 82 + Math.random() * 28;
        es.spawnZombieAt(px + side * dist, tid, 1.0, eng);
      }
    },

    clearEnemies() {
      if (global.EnemySystem) global.EnemySystem.zombies.length = 0;
      if (global.CombatSystem) global.CombatSystem.reset();
      if (global.VfxSystem) global.VfxSystem.reset();
    },

    cycleWeapon() {
      const eng = global.GameEngine;
      const p = eng && eng.player;
      if (!p) return;
      this._weaponIdx = (this._weaponIdx + 1) % this._weaponCycle.length;
      const wid = this._weaponCycle[this._weaponIdx];
      p.activeWeaponId = wid;
      p.reloading = false;
      p.mags[wid] = (global.GameData.getWeaponStats(wid).magSize || 32);
      if (global.GameUI && global.GameUI.updateHud) global.GameUI.updateHud(true);
    },

    toggleFlashlightDark() {
      const eng = global.GameEngine;
      if (!eng) return;
      eng.blackoutTimer = eng.blackoutTimer > 0 ? 0 : 9999;
    },

    toggleUiHidden() {
      this._uiHidden = !this._uiHidden;
      if (this._uiEl) this._uiEl.style.opacity = this._uiHidden ? '0.08' : '1';
    },

    _mountToolbar() {
      this._unmountToolbar();
      if (typeof document === 'undefined') return;
      const bar = document.createElement('div');
      bar.id = 'art-test-toolbar';
      bar.style.cssText = [
        'position:fixed', 'top:62px', 'left:50%', 'transform:translateX(-50%)',
        'z-index:999', 'display:flex', 'flex-wrap:wrap', 'align-items:center', 'gap:6px',
        'padding:6px 10px', 'border-radius:10px', 'background:rgba(8,12,22,0.88)',
        'border:2px solid #f59e0b', 'box-shadow:0 6px 20px rgba(0,0,0,0.55)',
        'font:700 12px "Segoe UI",system-ui,sans-serif', 'color:#f8fafc', 'pointer-events:auto'
      ].join(';');

      const btnCss = 'padding:4px 8px;border-radius:6px;border:1.5px solid #475569;background:#1e293b;color:#f8fafc;font:800 11.5px "Segoe UI",sans-serif;cursor:pointer;';
      bar.innerHTML = ''
        + '<span style="color:#fde047;letter-spacing:.4px">🎨 ART_TEST</span>'
        + '<span id="art-fps-readout" style="color:#4ade80;min-width:118px;font-family:monospace">FPS:60 | Z:0</span>'
        + '<button data-q="low" style="' + btnCss + '">LOW</button>'
        + '<button data-q="medium" style="' + btnCss + '">MED</button>'
        + '<button data-q="high" style="' + btnCss + '">HIGH</button>'
        + '<button data-act="cast" style="' + btnCss + 'border-color:#f59e0b;color:#fde68a">🎭 Каст</button>'
        + '<button data-act="elite" style="' + btnCss + 'border-color:#dc2626;color:#fca5a5">💀 Элита</button>'
        + '<button data-act="boss" style="' + btnCss + 'border-color:#ea580c;color:#fed7aa">👑 Босс</button>'
        + '<button data-act="wave" style="' + btnCss + '">+ Волна</button>'
        + '<button data-act="horde" style="' + btnCss + 'border-color:#ef4444;color:#fecaca">🔥 Орда (22)</button>'
        + '<button data-act="weapon" style="' + btnCss + '">🔫 Оружие</button>'
        + '<button data-act="dark" style="' + btnCss + '">💡 Фонарь</button>'
        + '<button data-act="clear" style="' + btnCss + '">🧹 Чисто</button>'
        + '<button data-act="exit" style="' + btnCss + 'background:#991b1b;border-color:#f87171">✕ Выход</button>';

      bar.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        e.stopPropagation();
        const q = b.getAttribute('data-q');
        const act = b.getAttribute('data-act');
        if (q && global.ArtQuality) {
          global.ArtQuality.set(q);
          this._syncQualityButtons();
        } else if (act === 'cast') this.spawnCastShowcase();
        else if (act === 'elite') this.spawnEliteAt((global.GameEngine.player ? global.GameEngine.player.x : 2900) + 460);
        else if (act === 'boss') this.spawnBossShowcase();
        else if (act === 'wave') this.spawnShowcaseWave(6);
        else if (act === 'horde') this.spawnShowcaseWave(22);
        else if (act === 'weapon') this.cycleWeapon();
        else if (act === 'dark') this.toggleFlashlightDark();
        else if (act === 'clear') this.clearEnemies();
        else if (act === 'exit') this.exit();
      });
      document.body.appendChild(bar);
      this._uiEl = bar;
      this._syncQualityButtons();
    },

    _syncQualityButtons() {
      if (!this._uiEl || !global.ArtQuality) return;
      const cur = global.ArtQuality.getLevel();
      this._uiEl.querySelectorAll('button[data-q]').forEach((b) => {
        const on = b.getAttribute('data-q') === cur;
        b.style.background = on ? '#d97706' : '#1e293b';
        b.style.borderColor = on ? '#fef08a' : '#475569';
        b.style.color = on ? '#090b10' : '#f8fafc';
      });
    },

    _refreshToolbarTelemetry(eng) {
      if (!this._uiEl) return;
      const el = this._uiEl.querySelector('#art-fps-readout');
      if (!el) return;
      const zc = (global.EnemySystem && global.EnemySystem.zombies) ? global.EnemySystem.zombies.length : 0;
      const pc = (global.VfxSystem && global.VfxSystem.particles) ? global.VfxSystem.particles.length : 0;
      el.textContent = 'FPS:' + this._fpsDisplay + ' (min ' + this._minFps + ') | Z:' + zc + ' | P:' + pc;
    },

    _unmountToolbar() {
      if (this._uiEl && this._uiEl.parentNode) this._uiEl.parentNode.removeChild(this._uiEl);
      this._uiEl = null;
    }
  };

  global.ArtTestLocation = ArtTestLocation;
})(window);
