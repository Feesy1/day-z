(function (global) {
  'use strict';

  // ============================================================================
  // LEAN THREE.JS WEBGL STAGE & WEAPON TEXTURE HOST
  // Provides the shared Orthographic WebGLRenderer, Scene, Camera, Retina DPR
  // sizing, and 24-weapon GPU texture pool for ZDPuppet (zero dead rig bloat!).
  // ============================================================================

  const WEAPON_IDS = [
    'pistol', 'deagle', 'uzi', 'doublebarrel', 'shotgun', 'mp5',
    'katana', 'ak47', 'spas12', 'chainsaw', 'm4laser', 'crossbow',
    'flamer', 'scar', 'cryo', 'sniper', 'lightsaber', 'grenadelauncher',
    'tesla', 'm249', 'minigun', 'rpg', 'plasma', 'railgun'
  ];

  function makeTex(source) {
    const T = global.THREE;
    const isCanvas = source && source.tagName === 'CANVAS';
    const tex = isCanvas ? new T.CanvasTexture(source) : new T.Texture(source);
    tex.encoding = T.sRGBEncoding;
    tex.minFilter = T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  const SpineWebGL = {
    ready: false,
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    viewW: 1280,
    viewH: 720,
    _weaponTex: {},
    _weaponAspect: {},
    _usedCount: 0,
    _drawSeq: 0,
    _activeFrame: false,
    _cameraX: 0,
    lastHeroMuzzle: null,

    init() {
      const T = global.THREE;
      if (!T) return false;
      if (this.renderer) return true;

      this.canvas = document.createElement('canvas');
      this.canvas.width = 1280;
      this.canvas.height = 720;
      const isMob = !!(global.__IS_MOBILE_DEVICE__ || (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice()));
      try {
        this.renderer = new T.WebGLRenderer({
          canvas: this.canvas,
          alpha: true,
          antialias: !isMob,
          depth: false,
          stencil: false,
          powerPreference: isMob ? 'default' : 'high-performance'
        });
      } catch (e) {
        console.warn('[SpineWebGL] WebGL unavailable:', e);
        return false;
      }
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.outputEncoding = T.sRGBEncoding;

      this.scene = new T.Scene();
      this.camera = new T.OrthographicCamera(0, 1280, 720, 0, -1000, 1000);
      this.camera.position.set(0, 0, 500);
      this.camera.lookAt(0, 0, 0);
      return true;
    },

    enablePuppetMode() {
      if (!this.init()) return false;
      this.ready = true;
      return true;
    },

    resize(w, h) {
      if (!this.renderer) return;
      const zoom = global.__WORLD_ZOOM__ || 1;
      const isMob = !!(global.__IS_MOBILE_DEVICE__ || (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice()));
      const maxDpr = isMob ? 1.18 : 2.0;
      const dpr = Math.max(0.80, Math.min((global.devicePixelRatio || 1) * zoom, maxDpr));
      const rw = Math.max(1, Math.floor(w * dpr));
      const rh = Math.max(1, Math.floor(h * dpr));
      if (this.viewW === w && this.viewH === h && this.canvas.width === rw && this.canvas.height === rh) return;
      this.viewW = w;
      this.viewH = h;
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
      this.camera.left = 0;
      this.camera.right = w;
      this.camera.top = h;
      this.camera.bottom = 0;
      this.camera.updateProjectionMatrix();
    },

    preloadWeapons(onProgress) {
      if (!this.init()) return Promise.resolve();
      let done = 0;
      const total = WEAPON_IDS.length;
      return new Promise((resolve) => {
        WEAPON_IDS.forEach((wid) => {
          const img = new Image();
          img.onload = () => {
            const iw = img.naturalWidth || img.width;
            const ih = img.naturalHeight || img.height;
            this._weaponTex[wid] = makeTex(img);
            this._weaponAspect[wid] = iw / Math.max(1, ih);
            if (global.WeaponsArt && global.WeaponsArt.registerStudioSprite) {
              global.WeaponsArt.registerStudioSprite(wid, img);
            }
            done++;
            if (onProgress) onProgress(done / total);
            if (done >= total) resolve();
          };
          img.onerror = () => {
            done++;
            if (onProgress) onProgress(done / total);
            if (done >= total) resolve();
          };
          img.src = './assets/weapons/' + wid + '.png?v=v30';
        });
      });
    },

    beginFrame(viewW, viewH, cameraX) {
      if (!this.ready || !this.renderer) return;
      this.resize(viewW, viewH);
      this._cameraX = cameraX || 0;
      this._usedCount = 0;
      this._drawSeq = 0;
      this._activeFrame = true;
      if (global.ZDPuppet && global.ZDPuppet.beginFrame) global.ZDPuppet.beginFrame();
    },

    flushTo2D(ctx2d, w, h) {
      if (!this._activeFrame || !this.ready || !this.renderer) return;
      this._activeFrame = false;
      if (this._usedCount === 0) return;
      this.renderer.render(this.scene, this.camera);
      ctx2d.save();
      ctx2d.drawImage(this.canvas, 0, 0, w, h);
      ctx2d.restore();
    }
  };

  global.SpineWebGL = SpineWebGL;
})(window);
