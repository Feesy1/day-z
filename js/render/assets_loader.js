(function (global) {
  'use strict';

  // Renderer Module 1/5: Asset Preloader, Seamless Wall Builder & Offscreen Glow Cache
  // Lean Manifest: ONLY actively used runtime textures (cuts ~8 MB download & >120 MB decoded RAM on phones!)
  const ASSET_MANIFEST = {
    menu_splash_dayz: './assets/menu_splash_dayz.jpg',
    city_map_act1: './assets/city_map_act1.jpg',
    city_map_act2: './assets/city_map_act2.jpg',
    city_map_act3: './assets/city_map_act3.jpg',
    bg_zd_street: './assets/bg_zd_street.jpg',
    bg_zd_prison: './assets/bg_zd_prison.jpg',
    bg_zd_lab: './assets/bg_zd_lab.jpg',
    bg_zd_cemetery: './assets/bg_zd_cemetery.jpg',
    bg_zd_factory: './assets/bg_zd_factory.jpg',
    bg_zd_subway: './assets/bg_zd_subway.jpg',
    bg_zd_military: './assets/bg_zd_military.jpg',
    turret: './assets/turret.png',
    prop_barrel: './assets/prop_barrel.png',
    prop_fuel_tank: './assets/prop_fuel_tank.png',
    prop_shock_box: './assets/prop_shock_box.png',
    prop_alarm_car: './assets/prop_alarm_car.png',
    prop_crate: './assets/prop_crate.png',
    prop_pot: './assets/prop_pot.png',
    prop_generator: './assets/prop_generator.png',
    prop_convoy_van: './assets/prop_convoy_van.png',
    prop_convoy_van_body: './assets/prop_convoy_van_body.png',
    prop_convoy_wheel: './assets/prop_convoy_wheel.png',
    prop_cocoon: './assets/prop_cocoon.png',
    jet_fighter: './assets/jet_fighter.png',
    airstrike_bomb: './assets/airstrike_bomb.png',
    portrait_alex: './assets/portrait_alex.jpg',
    portrait_vika: './assets/portrait_vika.jpg',
    portrait_viktor: './assets/portrait_viktor.jpg',
    portrait_mech: './assets/portrait_mech.jpg'
  };

  const WHITE_FLASH_PROPS = {
    prop_barrel: true,
    prop_fuel_tank: true,
    prop_shock_box: true,
    prop_alarm_car: true,
    prop_generator: true,
    prop_convoy_van: true,
    prop_convoy_van_body: true,
    prop_convoy_wheel: true,
    prop_cocoon: true
  };

  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  Object.assign(GameRenderer, {
    images: {},
    rawBgImages: {},
    _seamlessCache: {},
    _seamlessKeys: [],
    _glowCache: {},
    whiteCache: {},
    tintedCache: {},
    loaded: false,
    _ambientParticles: null,
    _renderPool: [],
    _renderView: [],

    _getGlowSprite(rgbStr) {
      if (this._glowCache[rgbStr]) return this._glowCache[rgbStr];
      try {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const g = c.getContext('2d');
        const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        grd.addColorStop(0, 'rgba(' + rgbStr + ', 1)');
        grd.addColorStop(0.45, 'rgba(' + rgbStr + ', 0.46)');
        grd.addColorStop(1, 'rgba(' + rgbStr + ', 0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, 128, 128);
        this._glowCache[rgbStr] = c;
        return c;
      } catch (_) {
        return null;
      }
    },

    preloadAll(onProgress) {
      const keys = Object.keys(ASSET_MANIFEST);
      let done = 0;
      const total = Math.max(1, keys.length);
      let prog2d = 0;
      let progWeap = 0;
      let progPuppet = 0;
      const report = () => {
        if (onProgress) {
          onProgress(Math.min(0.99, prog2d * 0.30 + progWeap * 0.20 + progPuppet * 0.50));
        }
      };

      const pWeap = (global.SpineWebGL && global.SpineWebGL.preloadWeapons)
        ? global.SpineWebGL.preloadWeapons((p) => { progWeap = p; report(); })
        : Promise.resolve().then(() => { progWeap = 1; report(); });
      const pPuppet = (global.ZDPuppet && global.ZDPuppet.preloadAll)
        ? global.ZDPuppet.preloadAll((p) => { progPuppet = p; report(); })
        : Promise.resolve().then(() => { progPuppet = 1; report(); });

      const p2d = new Promise((resolve) => {
        keys.forEach((key) => {
          const img = new Image();
          img.onload = () => {
            this.images[key] = img;
            if (WHITE_FLASH_PROPS[key]) {
              this.whiteCache[key] = this._makeWhiteSilhouette(img);
            } else if (key.startsWith('bg_')) {
              this.rawBgImages[key] = img;
            }
            done++;
            prog2d = done / total;
            report();
            if (done >= keys.length) resolve();
          };
          img.onerror = () => {
            done++;
            prog2d = done / total;
            report();
            if (done >= keys.length) resolve();
          };
          img.src = ASSET_MANIFEST[key] + '?v=v26';
        });
      });

      return Promise.all([p2d, pWeap, pPuppet]).then(() => {
        if (global.ZDPuppet && global.ZDPuppet.ready && global.SpineWebGL && global.SpineWebGL.enablePuppetMode) {
          global.SpineWebGL.enablePuppetMode();
        }
        this.loaded = true;
        if (onProgress) onProgress(1);
      });
    },

    _getSeamlessBg(bgKey) {
      if (!bgKey) return null;
      if (this._seamlessCache[bgKey]) return this._seamlessCache[bgKey];
      const raw = this.rawBgImages[bgKey] || this.images[bgKey];
      if (!raw) return null;
      const built = this._makeSeamlessBg(raw);
      // LRU cap of 2 seamless offscreen canvases (~10 MB max instead of 40+ MB!)
      if (this._seamlessKeys.length >= 2) {
        const evict = this._seamlessKeys.shift();
        const oldC = this._seamlessCache[evict];
        if (oldC && oldC.tagName === 'CANVAS') { oldC.width = 1; oldC.height = 1; }
        delete this._seamlessCache[evict];
      }
      this._seamlessCache[bgKey] = built;
      this._seamlessKeys.push(bgKey);
      return built;
    },

    _makeSeamlessBg(img) {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const blend = Math.floor(w * 0.06);
        const outW = w - blend;
        const c = document.createElement('canvas');
        c.width = outW;
        c.height = h;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, outW, h, 0, 0, outW, h);
        const strip = document.createElement('canvas');
        strip.width = blend;
        strip.height = h;
        const sg = strip.getContext('2d');
        sg.drawImage(img, outW, 0, blend, h, 0, 0, blend, h);
        sg.globalCompositeOperation = 'destination-in';
        const grad = sg.createLinearGradient(0, 0, blend, 0);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sg.fillStyle = grad;
        sg.fillRect(0, 0, blend, h);
        g.drawImage(strip, 0, 0);
        return c;
      } catch (_) {
        return img;
      }
    },

    _makeWhiteSilhouette(img) {
      try {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, c.width, c.height);
        return c;
      } catch (_) {
        return null;
      }
    },

    _makeTintedSprite(img, tintColor) {
      try {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = tintColor;
        g.fillRect(0, 0, c.width, c.height);
        return c;
      } catch (_) {
        return img;
      }
    },

    _roundRectPath(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    },

    _ensureAmbient() {
      if (this._ambientParticles) return;
      this._ambientParticles = [];
      for (let i = 0; i < 45; i++) {
        this._ambientParticles.push({
          rx: Math.random(),
          ry: Math.random(),
          spd: 0.4 + Math.random() * 0.9,
          size: 1.5 + Math.random() * 2.5,
          phase: Math.random() * 6.28
        });
      }
    }
  });
})(window);
