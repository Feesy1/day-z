(function (global) {
  'use strict';

  // ============================================================================
  // ART_REMASTER v60 — NON-DESTRUCTIVE FULL-CAMPAIGN DARK-COMIC REMASTER ENGINE
  // Activates the approved hand-painted visual pipeline across the ENTIRE real
  // playable campaign (Prologue, Days 1-30, Training, Endless & Art_Test_Location)
  // while keeping 100% of original assets & gameplay systems untouched on disk!
  //
  // Instant lossless rollback at any time:
  //   - Add `?classic=1` to URL, OR
  //   - Set `localStorage.setItem('zd_classic_gfx', '1')` and reload.
  // ============================================================================

  const VERSION_TAG = '?v=v61';

  const BG_REMASTER_MAP = {
    bg_zd_street:    './assets/bg_art_ref_street.jpg' + VERSION_TAG,
    bg_zd_docks:     './assets/bg_art_ref_docks.jpg' + VERSION_TAG,
    bg_zd_overpass:  './assets/bg_art_ref_overpass.jpg' + VERSION_TAG,
    bg_zd_lab:       './assets/bg_art_ref_lab.jpg' + VERSION_TAG,
    bg_zd_cemetery:  './assets/bg_art_ref_cemetery.jpg' + VERSION_TAG,
    bg_zd_prison:    './assets/bg_art_ref_prison.jpg' + VERSION_TAG,
    bg_zd_subway:    './assets/bg_art_ref_subway.jpg' + VERSION_TAG,
    bg_zd_slaughter: './assets/bg_art_ref_slaughter.jpg' + VERSION_TAG,
    bg_zd_factory:   './assets/bg_art_ref_factory.jpg' + VERSION_TAG,
    bg_zd_military:  './assets/bg_art_ref_military.jpg' + VERSION_TAG,
    bg_zd_reactor:   './assets/bg_art_ref_reactor.jpg' + VERSION_TAG
  };

  // Per-biome hand-calibrated light anchors matching exact painted fixtures in each remaster!
  const CAMPAIGN_BIOMES = {
    suburbs: {
      coolAmbient: [0.48, 0.60, 0.85],
      warmColor:   [1.00, 0.54, 0.16],
      accentColor: [0.96, 0.24, 0.16],
      wetAlpha: 0.24,
      lamps: [
        { nx: 0.104, ny: 0.310, radius: 520, rayAngle:  0.42, rayAlpha: 0.17, seed: 1.4 },
        { nx: 0.768, ny: 0.342, radius: 560, rayAngle: -0.22, rayAlpha: 0.20, seed: 3.1 },
        { nx: 0.858, ny: 0.595, radius: 480, rayAngle: -0.32, rayAlpha: 0.12, seed: 5.2 }
      ],
      accent: { nx: 0.808, ny: 0.474, radius: 340, intensity: 0.55 }
    },
    docks: {
      coolAmbient: [0.46, 0.62, 0.86],
      warmColor:   [1.00, 0.58, 0.20],
      accentColor: [0.30, 0.68, 0.96],
      wetAlpha: 0.26,
      lamps: [
        { nx: 0.052, ny: 0.610, radius: 540, rayAngle:  0.34, rayAlpha: 0.18, seed: 1.2 },
        { nx: 0.408, ny: 0.256, radius: 520, rayAngle:  0.08, rayAlpha: 0.14, seed: 2.9 },
        { nx: 0.361, ny: 0.610, radius: 540, rayAngle: -0.28, rayAlpha: 0.18, seed: 4.6 }
      ],
      accent: { nx: 0.52, ny: 0.24, radius: 460, intensity: 0.36 }
    },
    overpass: {
      coolAmbient: [0.48, 0.58, 0.82],
      warmColor:   [1.00, 0.50, 0.14],
      accentColor: [0.98, 0.32, 0.14],
      wetAlpha: 0.22,
      lamps: [
        { nx: 0.126, ny: 0.312, radius: 560, rayAngle:  0.38, rayAlpha: 0.16, seed: 1.7 },
        { nx: 0.408, ny: 0.312, radius: 580, rayAngle:  0.06, rayAlpha: 0.18, seed: 3.3 },
        { nx: 0.646, ny: 0.312, radius: 540, rayAngle: -0.16, rayAlpha: 0.16, seed: 2.8 },
        { nx: 0.915, ny: 0.312, radius: 540, rayAngle: -0.30, rayAlpha: 0.16, seed: 5.1 }
      ],
      accent: { nx: 0.820, ny: 0.480, radius: 480, intensity: 0.68 }
    },
    industrial: {
      coolAmbient: [0.45, 0.65, 0.82],
      warmColor:   [1.00, 0.58, 0.18],
      accentColor: [0.34, 0.94, 0.46],
      wetAlpha: 0.25,
      lamps: [
        { nx: 0.159, ny: 0.300, radius: 520, rayAngle:  0.30, rayAlpha: 0.16, seed: 1.5 },
        { nx: 0.490, ny: 0.181, radius: 540, rayAngle:  0.00, rayAlpha: 0.15, seed: 2.8 },
        { nx: 0.881, ny: 0.300, radius: 520, rayAngle: -0.28, rayAlpha: 0.16, seed: 4.4 }
      ],
      accent: { nx: 0.333, ny: 0.460, radius: 500, intensity: 0.72 }
    },
    downtown: {
      coolAmbient: [0.45, 0.58, 0.88],
      warmColor:   [1.00, 0.56, 0.18],
      accentColor: [0.42, 0.78, 0.98],
      wetAlpha: 0.24,
      lamps: [
        { nx: 0.155, ny: 0.435, radius: 520, rayAngle:  0.36, rayAlpha: 0.18, seed: 1.3 },
        { nx: 0.427, ny: 0.319, radius: 520, rayAngle:  0.05, rayAlpha: 0.15, seed: 3.0 },
        { nx: 0.573, ny: 0.319, radius: 520, rayAngle: -0.05, rayAlpha: 0.15, seed: 2.2 },
        { nx: 0.920, ny: 0.435, radius: 520, rayAngle: -0.34, rayAlpha: 0.18, seed: 4.7 }
      ],
      accent: { nx: 0.500, ny: 0.220, radius: 480, intensity: 0.32 }
    },
    highway: {
      coolAmbient: [0.46, 0.59, 0.82],
      warmColor:   [1.00, 0.54, 0.15],
      accentColor: [0.95, 0.42, 0.16],
      wetAlpha: 0.26,
      lamps: [
        { nx: 0.305, ny: 0.510, radius: 520, rayAngle:  0.22, rayAlpha: 0.16, seed: 1.1 },
        { nx: 0.625, ny: 0.510, radius: 540, rayAngle: -0.06, rayAlpha: 0.16, seed: 2.6 },
        { nx: 0.908, ny: 0.510, radius: 520, rayAngle: -0.24, rayAlpha: 0.15, seed: 4.1 }
      ],
      accent: { nx: 0.430, ny: 0.140, radius: 440, intensity: 0.42 }
    },
    subway: {
      coolAmbient: [0.45, 0.62, 0.84],
      warmColor:   [1.00, 0.54, 0.16],
      accentColor: [0.28, 0.72, 0.96],
      wetAlpha: 0.26,
      lamps: [
        { nx: 0.272, ny: 0.275, radius: 540, rayAngle:  0.36, rayAlpha: 0.20, seed: 1.6 },
        { nx: 0.500, ny: 0.160, radius: 500, rayAngle:  0.00, rayAlpha: 0.11, seed: 2.9 },
        { nx: 0.728, ny: 0.275, radius: 540, rayAngle: -0.34, rayAlpha: 0.20, seed: 4.8 }
      ],
      accent: { nx: 0.505, ny: 0.460, radius: 440, intensity: 0.58 }
    },
    slaughter: {
      coolAmbient: [0.44, 0.66, 0.86],
      warmColor:   [1.00, 0.54, 0.15],
      accentColor: [0.26, 0.82, 0.94],
      wetAlpha: 0.28,
      lamps: [
        { nx: 0.145, ny: 0.105, radius: 540, rayAngle:  0.18, rayAlpha: 0.18, seed: 1.2 },
        { nx: 0.490, ny: 0.105, radius: 560, rayAngle:  0.02, rayAlpha: 0.19, seed: 2.5 },
        { nx: 0.680, ny: 0.105, radius: 560, rayAngle: -0.06, rayAlpha: 0.19, seed: 3.9 }
      ],
      accent: { nx: 0.420, ny: 0.560, radius: 460, intensity: 0.62 }
    },
    factory: {
      coolAmbient: [0.47, 0.58, 0.82],
      warmColor:   [1.00, 0.50, 0.13],
      accentColor: [1.00, 0.42, 0.12],
      wetAlpha: 0.28,
      lamps: [
        { nx: 0.246, ny: 0.255, radius: 540, rayAngle:  0.32, rayAlpha: 0.18, seed: 1.8 },
        { nx: 0.555, ny: 0.455, radius: 640, rayAngle:  0.02, rayAlpha: 0.22, seed: 3.4 },
        { nx: 0.760, ny: 0.255, radius: 540, rayAngle: -0.30, rayAlpha: 0.18, seed: 4.9 }
      ],
      accent: { nx: 0.555, ny: 0.465, radius: 560, intensity: 0.82 }
    },
    quarantine: {
      coolAmbient: [0.44, 0.58, 0.84],
      warmColor:   [1.00, 0.54, 0.16],
      accentColor: [0.98, 0.20, 0.18],
      wetAlpha: 0.26,
      lamps: [
        { nx: 0.467, ny: 0.378, radius: 480, rayAngle:  0.26, rayAlpha: 0.12, seed: 1.3 },
        { nx: 0.640, ny: 0.392, radius: 560, rayAngle: -0.20, rayAlpha: 0.18, seed: 2.7 },
        { nx: 0.695, ny: 0.255, radius: 540, rayAngle: -0.34, rayAlpha: 0.18, seed: 4.5 }
      ],
      accent: { nx: 0.467, ny: 0.378, radius: 480, intensity: 0.78 }
    },
    reactor: {
      coolAmbient: [0.42, 0.56, 0.82],
      warmColor:   [1.00, 0.38, 0.14],
      accentColor: [1.00, 0.22, 0.14],
      wetAlpha: 0.28,
      lamps: [
        { nx: 0.245, ny: 0.380, radius: 560, rayAngle:  0.14, rayAlpha: 0.18, seed: 1.1 },
        { nx: 0.425, ny: 0.380, radius: 580, rayAngle:  0.00, rayAlpha: 0.19, seed: 2.4 },
        { nx: 0.805, ny: 0.380, radius: 560, rayAngle: -0.14, rayAlpha: 0.18, seed: 4.0 }
      ],
      accent: { nx: 0.425, ny: 0.440, radius: 540, intensity: 0.86 }
    }
  };

  function detectClassicFlag() {
    try {
      if (typeof location !== 'undefined' && /[?&]classic=1\b/i.test(location.search)) return true;
      if (typeof localStorage !== 'undefined' && localStorage.getItem('zd_classic_gfx') === '1') return true;
    } catch (_) {}
    return false;
  }

  const ArtRemaster = {
    version: 'v60',
    _classic: detectClassicFlag(),
    _lampsCache: [
      { x: 0, y: 0, radius: 520, intensity: 0 },
      { x: 0, y: 0, radius: 520, intensity: 0 },
      { x: 0, y: 0, radius: 520, intensity: 0 }
    ],
    _accentCache: {},
    _raySpr: null,
    _glowOrange: null,
    _motes: null,
    _lastTime: 0,
    _muzzleFloor: 0,
    _muzzleX: 0,
    _muzzleY: 0,

    isClassic() {
      return this._classic;
    },

    isActive(eng) {
      if (this._classic) return false;
      // Active across ALL campaign/prologue/endless/training levels AND art_test!
      return true;
    },

    setClassic(flag) {
      this._classic = !!flag;
      try {
        if (typeof localStorage !== 'undefined') {
          if (this._classic) localStorage.setItem('zd_classic_gfx', '1');
          else localStorage.removeItem('zd_classic_gfx');
        }
      } catch (_) {}
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.toggle('art-test-remaster', !this._classic);
      }
      if (global.ArtCharMaterials && global.ArtCharMaterials.applyToLoadedPuppets) {
        global.ArtCharMaterials.applyToLoadedPuppets(!this._classic);
      }
      if (this._classic && global.ArtLighting && global.ArtLighting.disable) {
        global.ArtLighting.disable();
      }
    },

    getBgUrl(key) {
      if (this._classic || !key) return null;
      return BG_REMASTER_MAP[key] || null;
    },

    getPreviewUrl(rawUrl) {
      if (this._classic || !rawUrl) return rawUrl;
      const m = String(rawUrl).match(/(bg_zd_[a-z]+)/i);
      if (m && BG_REMASTER_MAP[m[1]]) return BG_REMASTER_MAP[m[1]];
      return rawUrl;
    },

    getWeaponIconUrl(wid) {
      if (this._classic || !wid) return null;
      if (wid === 'ak47') return './assets/weapons_hd/ak47.webp?v=v98';
      const REM_WEAPS = {
        spas12: 1, deagle: 1, katana: 1,
        pistol: 1, uzi: 1, doublebarrel: 1, mp5: 1, m4laser: 1
      };
      return REM_WEAPS[wid] ? ('./assets/art_ref/weapons/' + wid + '.webp?v=v98') : null;
    },

    initBoot() {
      if (this._classic) {
        if (typeof document !== 'undefined' && document.body) {
          document.body.classList.remove('art-test-remaster');
        }
        return;
      }
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('art-test-remaster');
      }
      if (global.ArtCharMaterials) {
        global.ArtCharMaterials.hdActive = true;
        // The loader selects the current chapter before decoding the rest.
      }
    },

    preloadCampaignRefRigs(opening) {
      if (this._classic || !global.ZDPuppet || !global.ZDPuppet._loadCharRig) return Promise.resolve();
      const refIds = [
        'ref_alex', 'ref_walker', 'ref_runner', 'ref_bucket', 'ref_riot',
        'ref_hazmat', 'ref_firefighter', 'ref_scientist', 'ref_raider',
        'ref_exploder', 'ref_spitter', 'ref_tank', 'ref_screamer', 'ref_hound_z'
      ];
      const firstDay = global.SaveManager.state.unlockedDay === 1 && !/[?&]art_test=1/.test(location.search);
      const essential = opening ? refIds.filter(id=>id==='ref_alex'||opening.cast.has(id.slice(4))) :
        firstDay ? refIds.slice(0,3) : refIds;
      this._laterRigs = refIds.filter(id=>!essential.includes(id)&&!global.DayZBattle?.has(id));
      const tasks = essential.filter(id=>!global.DayZBattle?.has(id)).map((id) => {
        try { return global.ZDPuppet.prepareRig(id); } catch (_) { return Promise.resolve(); }
      });
      if (global.ArtCharMaterials && global.ArtCharMaterials.preloadHdParts) {
        const hd=opening&&['executioner','overlord','colossus'].some(id=>opening.cast.has(id));
        tasks.push(global.ArtCharMaterials.preloadHdParts(opening?!hd:firstDay));
      }
      return Promise.all(tasks).then(() => {
        if (global.ArtCharMaterials && global.ArtCharMaterials.hdActive) {
          global.ArtCharMaterials.applyToLoadedPuppets(true);
          if (global.ArtCharMaterials.flushNormalQueueAll) {
            global.ArtCharMaterials.flushNormalQueueAll();
          }
        }
        // Pre-upload all remastered character, weapon & normal textures to GPU during loading screen (0 mid-combat GPU upload stalls!)
        if (global.SpineWebGL && global.SpineWebGL.renderer && global.SpineWebGL.renderer.initTexture) {
          const ren = global.SpineWebGL.renderer;
          const seenTex = new Set();
          const uploadTex = (tx) => {
            if (!tx || seenTex.has(tx)) return;
            seenTex.add(tx);
            try { ren.initTexture(tx); } catch (_) {}
          };
          const tpls = (global.ZDPuppet && global.ZDPuppet._templates) || {};
          Object.keys(tpls).forEach((k) => {
            if (k.indexOf('ref_') !== 0) return;
            const parts = tpls[k] && tpls[k].parts;
            if (!parts) return;
            Object.keys(parts).forEach((p) => {
              const m = parts[p] && parts[p].frontMat;
              if (m) {
                uploadTex(m.map);
                if (m._artNormalUniform) uploadTex(m._artNormalUniform.value);
              }
            });
          });
          if (global.ArtCharMaterials && global.ArtCharMaterials.getHdWeaponTex) {
            ['pistol', 'uzi', 'doublebarrel', 'mp5', 'ak47', 'm4laser', 'spas12', 'deagle', 'katana'].forEach((wid) => {
              const hw = global.ArtCharMaterials.getHdWeaponTex(wid);
              if (hw && hw.tex) {
                uploadTex(hw.tex);
                uploadTex(global.ArtCharMaterials.getNormalTexFor(hw.tex, true));
              }
            });
          }
        }
        if (global.GameRenderer) {
          if (global.GameRenderer._getArtBloodSplashSprites) global.GameRenderer._getArtBloodSplashSprites();
          if (global.GameRenderer._getArtBloodPoolSprites) global.GameRenderer._getArtBloodPoolSprites();
        }
      });
    },

    warmupRigs() {
      if (this._classic || !this._laterRigs?.length) return;
      const list = this._laterRigs.splice(0);
      const pump = () => {
        if (!list.length) return;
        if (document.hidden || (global.GameEngine.active && !global.GameEngine.ended)) {
          setTimeout(pump, 1600);
          return;
        }
        global.ZDPuppet._loadCharRig(list.shift()).then(() => setTimeout(pump, 220));
      };
      pump();
    },

    _ensureSprites() {
      if (!this._raySpr) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 256;
        const g = c.getContext('2d');
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0.0, 'rgba(255, 200, 110, 0.34)');
        gr.addColorStop(0.45, 'rgba(255, 148, 52, 0.14)');
        gr.addColorStop(1.0, 'rgba(255, 110, 30, 0.0)');
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(46, 0); g.lineTo(82, 0);
        g.lineTo(126, 256); g.lineTo(2, 256);
        g.closePath();
        g.fill();
        this._raySpr = c;
      }
      if (!this._glowOrange) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 128;
        const g = c.getContext('2d');
        const rg = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        rg.addColorStop(0.0, 'rgba(255, 214, 130, 0.90)');
        rg.addColorStop(0.38, 'rgba(255, 136, 36, 0.44)');
        rg.addColorStop(1.0, 'rgba(255, 95, 20, 0.0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, 128, 128);
        this._glowOrange = c;
      }
      if (!this._motes) {
        this._motes = [];
        for (let i = 0; i < 24; i++) {
          this._motes.push({
            nx: ((i * 73.17) % 100) / 100,
            ny: 0.16 + ((i * 41.31) % 62) / 100,
            r: 1.1 + (i % 3) * 0.65,
            spd: 0.012 + (i % 5) * 0.004,
            ph: i * 1.37
          });
        }
      }
    },

    renderCampaignAtmosphere(ctx, w, h, eng, groundY, bgScrollX, isTrainMode) {
      if (!this.isActive(eng) || !eng || eng.biomeKey === 'art_test') return;
      this._ensureSprites();

      const bk = eng.biomeKey || 'suburbs';
      const cfg = CAMPAIGN_BIOMES[bk] || CAMPAIGN_BIOMES.suburbs;
      const scene = global.District?.illumination(eng);
      const cooling = scene?.coolant || 0;
      const t = global.District?.clock(eng) || eng.time || 0;
      const dt = Math.max(0.001, Math.min(0.05, t - this._lastTime));
      this._lastTime = t;
      const q = global.ArtQuality?.get() ?? { godRays: true, reflections: 'full', dynamicMuzzleLight: true };
      const isMob = !!global.__IS_MOBILE_DEVICE__;

      // Compute exact seamless tile geometry matching _drawSeamlessBg (1280x720 -> scaled to h)
      const plate = eng.projection || global.GameRenderer._stageProjection;
      const tileW = plate?.tileW || Math.ceil(1280 / 720 * h);
      const artWidth = plate?.artWidth || tileW;
      const mapY = ny => (plate?.drawY || 0) + ny * (plate?.tileH || h);
      const camX = eng.cameraX || 0;
      const scrollX = bgScrollX ?? camX;
      const heroX = (eng.player && eng.player.x) ? eng.player.x : (camX + w * 0.5);

      // Update live muzzle flash floor pulse
      const p = eng.player;
      if (q.dynamicMuzzleLight && p && p.muzzleFlash > 0) {
        const m3d = (global.SpineWebGL && global.SpineWebGL.lastHeroMuzzle) ? global.SpineWebGL.lastHeroMuzzle : null;
        this._muzzleX = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldX : (p.x + (p.facing || 1) * 76);
        this._muzzleY = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldY : (p.y - 102);
        this._muzzleFloor = Math.max(this._muzzleFloor, 1.0);
      } else {
        this._muzzleFloor = Math.max(0, this._muzzleFloor - dt * 8.5);
      }

      // Collect visible lamps in world space + draw subtle soft lamp halos & feathered cones!
      const firstTile = Math.floor(scrollX / tileW) - 1;
      const lastTile = Math.floor((scrollX + w) / tileW) + 1;
      // The material and blackout mask share the same three nearest lights.
      // Insert directly into those slots instead of sorting every repeated tile.
      const lamps = this._lampsCache;
      for (let i = 0; i < lamps.length; i++) {
        lamps[i].dist = Infinity;
        lamps[i].intensity = 0;
      }
      let bestAccent = null;
      let bestAccentDist = 1e9;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let ti = firstTile; ti <= lastTile; ti++) {
        const tileScreenX = ti * tileW - scrollX;
        const tileWorldX = camX + tileScreenX;

        if (cfg.accent) {
          const ax = tileWorldX + cfg.accent.nx * artWidth;
          const ad = Math.abs(ax - heroX);
          if (ad < bestAccentDist) {
            bestAccentDist = ad;
            bestAccent = this._accentCache;
            bestAccent.x = ax;
            bestAccent.y = mapY(cfg.accent.ny);
            bestAccent.radius = cfg.accent.radius;
            bestAccent.intensity = cfg.accent.intensity * (0.90 + Math.sin(t * 3.8 + ti) * 0.10)
              * (scene?.output?.(ti, 1) ?? 1);
          }
        }

        for (let li = 0; li < cfg.lamps.length; li++) {
          const lm = cfg.lamps[li];
          const sx = tileScreenX + lm.nx * artWidth;
          const sy = mapY(lm.ny);
          const wx = camX + sx;
          const power = scene?.output?.(ti, li) ?? 1;
          const flick = power * (0.90 + Math.sin(t * 4.4 + lm.seed + ti * 1.7) * 0.06 + Math.sin(t * 11.3 + lm.seed) * 0.04);
          const dist = Math.abs(wx - heroX);
          if (dist < lamps[2].dist) {
            const slot = lamps[2];
            let j = 2;
            while (j > 0 && dist < lamps[j - 1].dist) {
              lamps[j] = lamps[j - 1];
              j--;
            }
            lamps[j] = slot;
            slot.x = wx;
            slot.y = sy;
            slot.dist = dist;
            slot.radius = lm.radius || 520;
            slot.intensity = 0.92 * flick;
          }

          if (sx < -260 || sx > w + 260 || flick < .12) continue;
          if (cooling > .01) {
            ctx.globalAlpha = 1;
            global.District.glow(ctx,sx,sy,187,194,'#7bf8ef',.22*flick*cooling);
          }

          // Subtle warm lantern bloom halo (reinforces painted fixtures without washing them out!)
          const hr = (isMob ? 74 : 96) * flick;
          ctx.globalAlpha = 0.24 * flick * (1 - cooling);
          ctx.drawImage(this._glowOrange, sx - hr, sy - hr, hr * 2, hr * 2);

          // Delicate feathered volumetric light cone (desktop, medium and high quality)
          if (q.godRays && !isMob && lm.rayAlpha > 0) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(lm.rayAngle || 0);
            ctx.globalAlpha = lm.rayAlpha * flick * 0.62 * (1 - cooling);
            const rw = 160;
            const rh = Math.max(180, (groundY - sy) * 1.18);
            ctx.drawImage(this._raySpr, -rw * 0.5, 0, rw, rh);
            ctx.restore();
          }

          // Subtle warm puddle shimmer reflection on wet road (skip on train deck!)
          if (q.reflections !== 'none' && !isTrainMode && !isMob) {
            const py = Math.min(h - 24, groundY + 18);
            ctx.globalAlpha = (cfg.wetAlpha || 0.24) * 0.45 * flick * (1 - cooling);
            ctx.drawImage(this._glowOrange, sx - 90, py - 24, 180, 48);
          }
        }
      }

      // Live gunfire golden reflection splash right onto the wet pavement below hero!
      if (q.reflections !== 'none' && this._muzzleFloor > 0.04 && !isTrainMode) {
        const msx = this._muzzleX - camX;
        const mpy = Math.min(h - 18, groundY + 14);
        const mr = 145 + this._muzzleFloor * 75;
        ctx.globalAlpha = 0.42 * this._muzzleFloor;
        ctx.drawImage(this._glowOrange, msx - mr, mpy - 32, mr * 2, 64);
      }

      ctx.restore();

      if (!eng.preview && global.ArtLighting && global.ArtLighting.uniforms) {
        const U = global.ArtLighting.uniforms;
        if (cfg.coolAmbient && U.uCoolAmbient) {
          U.uCoolAmbient.value.set(cfg.coolAmbient[0], cfg.coolAmbient[1], cfg.coolAmbient[2]);
        }
        if (cfg.warmColor && U.uWarmColor) {
          U.uWarmColor.value.set(cfg.warmColor[0], cfg.warmColor[1], cfg.warmColor[2]);
        }
        if (cfg.accentColor && U.uRedFanColor) {
          U.uRedFanColor.value.set(cfg.accentColor[0], cfg.accentColor[1], cfg.accentColor[2]);
        }
        if (cooling > 0) {
          U.uWarmColor?.value.set(1-.66*cooling,.38+.55*cooling,.14+.72*cooling);
          U.uRedFanColor?.value.set(1-.64*cooling,.22+.73*cooling,.14+.86*cooling);
        }
        if(eng.journey?.raid){
          bestAccent=global.InterceptPass.lamps(eng,eng.journey.raid,lamps,bestAccent)||bestAccent;
        }
        global.ArtLighting.updateFrame(eng, dt, this._lampsCache, bestAccent);
      }
    },

    renderCampaignForegroundOverlay(oc, w, h, eng, isTrainMode) {
      if (!this.isActive(eng) || !eng || eng.biomeKey === 'art_test') return;
      const q = global.ArtQuality?.get();
      if (global.__IS_MOBILE_DEVICE__ || global.VfxSystem?.reduced || !this._motes || q?.fgParallax === false) return;
      const count = Math.min(q?.maxDust ?? 24, Math.round(this._motes.length * (q?.particleScale ?? 1)));

      const t = global.District?.clock(eng) || eng.time || 0;
      const camX = eng.cameraX || 0;
      const bk = eng.biomeKey || 'suburbs';
      const isCold = (bk === 'slaughter' || bk === 'docks' || bk === 'downtown');
      const isBio = (bk === 'industrial');

      oc.save();
      oc.globalCompositeOperation = 'lighter';
      oc.fillStyle = isBio ? '#86efac' : isCold ? '#bae6fd' : '#ffce80';
      const opacity = oc.globalAlpha;
      for (let i = 0; i < count; i++) {
        const m = this._motes[i];
        const mx = (((m.nx * w - camX * 0.14 + t * 18 * m.spd * 20) % w) + w) % w;
        const my = m.ny * h + Math.sin(t * 1.4 + m.ph) * 14;
        const a = 0.14 + Math.sin(t * 2.2 + m.ph) * 0.10;
        oc.globalAlpha = opacity * a;
        oc.beginPath();
        oc.arc(mx, my, m.r, 0, Math.PI * 2);
        oc.fill();
      }
      oc.restore();
    }
  };

  global.ArtRemaster = ArtRemaster;
})(window);
