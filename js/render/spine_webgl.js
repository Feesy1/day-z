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

  function isMobGpu() {
    return !!(
      global.__IS_MOBILE_DEVICE__ ||
      (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
      (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
    );
  }

  function makeTex(source, maxMobDim) {
    const T = global.THREE;
    let src = source;
    let isCanvas = !!(src && src.tagName === 'CANVAS');
    if (src && !isCanvas && isMobGpu()) {
      const iw = src.naturalWidth || src.width || 0;
      const ih = src.naturalHeight || src.height || 0;
      const cap = maxMobDim || 208;
      const maxSide = Math.max(iw, ih);
      if (maxSide > cap && iw > 0 && ih > 0) {
        const sc = cap / maxSide;
        const dw = Math.max(2, Math.round(iw * sc));
        const dh = Math.max(2, Math.round(ih * sc));
        const c = document.createElement('canvas');
        c.width = dw;
        c.height = dh;
        const g = c.getContext('2d');
        g.drawImage(src, 0, 0, dw, dh);
        src = c;
        isCanvas = true;
      }
    }
    const tex = isCanvas ? new T.CanvasTexture(src) : new T.Texture(src);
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
    inDom: false,
    renderer: null,
    scene: null,
    camera: null,
    viewW: 1280,
    viewH: 720,
    _lastDpr: 0,
    _shakeX: 0,
    _shakeY: 0,
    _weaponTex: {},
    _weaponAspect: {},
    _usedCount: 0,
    _drawSeq: 0,
    _activeFrame: false,
    _wasEmptyCleared: true,
    _cameraX: 0,
    lastHeroMuzzle: null,

    init() {
      const T = global.THREE;
      if (!T) return false;
      if (this.renderer) return true;

      const domCanvas = typeof document !== 'undefined' ? document.getElementById('puppet-canvas') : null;
      this.canvas = domCanvas || document.createElement('canvas');
      this.inDom = !!domCanvas;
      if (!domCanvas) {
        this.canvas.width = 1280;
        this.canvas.height = 720;
      }
      const isMob = isMobGpu();
      // This is a hint at context creation. Keep the low-power request for
      // the battery saver, and let faster modes use the performance GPU.
      const powerPreference = isMob && global.MobileControls?.rate === 'eco' ? 'low-power' : 'high-performance';
      const useCanvas = () => {
        if (this.renderer?.isCanvasStage) return;
        // A canvas with a lost GPU context cannot acquire a 2D context.
        if (domCanvas) domCanvas.style.visibility = 'hidden';
        const overlay = document.getElementById('fx-canvas');
        if (overlay) {
          const fx = overlay.getContext('2d');
          fx?.save();
          fx?.setTransform(1,0,0,1,0,0);
          fx?.clearRect(0,0,overlay.width,overlay.height);
          fx?.restore();
        }
        this.inDom = false;
        this.renderer = global.createCanvasStage();
        this.viewW = this.viewH = 0;
      };
      try {
        if (new URLSearchParams(location.search).get('canvas') === '1' ||
            !this.canvas.getContext('webgl2', {alpha:true,antialias:!isMob,depth:false,stencil:false,
              powerPreference})) {
          useCanvas();
        } else {
          this.renderer = new T.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            premultipliedAlpha: true,
            antialias: !isMob,
            depth: false,
            stencil: false,
            preserveDrawingBuffer: false,
            powerPreference
          });
          this.renderer.setClearColor(0x000000, 0);
          this.renderer.outputEncoding = T.sRGBEncoding;
          this.canvas.addEventListener('webglcontextlost', useCanvas, {once:true});
        }
      } catch (e) {
        console.warn('[SpineWebGL] Switching to Canvas', e);
        useCanvas();
      }

      this.scene = new T.Scene();
      this.scene.matrixWorldAutoUpdate = false;
      this.camera = new T.OrthographicCamera(0, 1280, 720, 0, -1000, 1000);
      this.camera.position.set(0, 0, 500);
      this.camera.lookAt(0, 0, 0);
      this.camera.updateMatrixWorld(true);
      return true;
    },

    enablePuppetMode() {
      if (!this.init()) return false;
      this.ready = true;
      return true;
    },

    warmCombat(save,opening) {
      const r = this.renderer;
      if (!r || this._combatReady || this._activeFrame) return;
      const T = global.THREE, rigs = global.ZDPuppet;
      const staged = [];
      const weapon = opening?.first || (save?.equipped?.includes(save.lastWeaponId) ? save.lastWeaponId : save?.equipped?.[0]);
      const previewLevel=opening?.gear.get(weapon);
      // Reuse the actual first pool slots. This primes the live canvases and
      // the hound's static paint without starting a mission or firing a shot.
      rigs.beginFrame();
      let geometry;
      try {
        if (rigs._templates.ref_alex && weapon) {
          const hero={activeWeaponId:weapon,facing:1,x:180,y:430,vx:0,walkDistance:0,mags:{[weapon]:0}};
          const o={x:180,y:430,player:hero,time:.19,previewLevel};
          if(opening){
            global.AlexMotion.advance(hero,0,1/60);
            o.moveBlend=0;o.leanBlend=1;o.flipX=1;o.moving=false;
            o.airBlend=0;o.height=212;
          }
          global.Alex2D.queue(rigs,this,o);
        }
        if (rigs._templates.ref_hound_z || rigs._templates.hound_z) {
          global.Canine2D.queue(rigs, this, { x: 350, y: 430, moving: true });
        }
        if (save?.hasCyberDog) global.Canine2D.queue(rigs, this, { x: 470, y: 430 }, true);
        if (!r.isCanvasStage) {
          // A real hidden draw links all three programs. compile() alone
          // can leave first-use driver work until a hit lands.
          const paint = rigs._worker;
          const body = Object.values(rigs._templates).find(t => t?.parts?.torso)?.parts.torso;
          geometry = new T.PlaneGeometry(16, 16);
          for (const mat of [paint?.mat, paint?.flash, body?.frontMat]) {
            if (!mat) continue;
            const mesh = new T.Mesh(geometry, mat);
            mesh.position.set(80 + staged.length * 20, 72, 0);
            mesh.updateMatrixWorld(true);
            this.scene.add(mesh);
            staged.push(mesh);
          }
          rigs.updateActiveMatrices();
          const lit=global.WetStage?.before(this,{
            viewWidth:this.viewW,groundY:430,cameraX:0,time:0
          },false,false,this._usedCount);
          try {
            r.render(this.scene, this.camera);
          } finally {
            if(lit) global.WetStage.after();
          }
          r.clear();
        }
        this._combatReady = true;
      } finally {
        for (const mesh of staged) this.scene.remove(mesh);
        geometry?.dispose();
        rigs.beginFrame();
        this._usedCount = this._drawSeq = 0;
        this.lastHeroMuzzle = null;
      }
    },

    resize(w, h) {
      if (!this.renderer) return;
      // Every phone layer and the direct Canvas fallback share the viewport density.
      const density = global.__WORLD_DPR__ || (global.devicePixelRatio || 1) * (global.__WORLD_ZOOM__ || 1);
      const direct = this.renderer.isCanvasStage;
      const dpr = direct || isMobGpu() ? density : Math.max(.62, Math.min(2, density));
      const rw = Math.max(1, Math.floor(w * dpr));
      const rh = Math.max(1, Math.floor(h * dpr));
      if (this.viewW === w && this.viewH === h && this._lastDpr === dpr &&
          (direct || (this.canvas.width === rw && this.canvas.height === rh))) return;
      this.viewW = w;
      this.viewH = h;
      this._lastDpr = dpr;
      // During a dolly the world dimensions and scale change together.
      // Set the backing store in physical pixels only when *those* change.
      // setPixelRatio(dpr) would resize once at the previous world size
      // and setSize would immediately throw that framebuffer away.
      if (direct) this.renderer.setPixelRatio(dpr);
      else if (this.canvas.width !== rw || this.canvas.height !== rh)
        this.renderer.setSize(rw, rh, false);
      this._applyCameraFrustum(w, h, this._shakeX, this._shakeY);
    },

    _applyCameraFrustum(w, h, sx, sy) {
      if (!this.camera) return;
      const L = -sx;
      const R = w - sx;
      const T = h + sy;
      const B = sy;
      if (this.camera.left === L && this.camera.right === R && this.camera.top === T && this.camera.bottom === B) return;
      this.camera.left = L;
      this.camera.right = R;
      this.camera.top = T;
      this.camera.bottom = B;
      this.camera.updateProjectionMatrix();
    },

    clearLayer() {
      if (!this.renderer || this.renderer.isCanvasStage || this._wasEmptyCleared) return;
      this.renderer.clear();
      this._wasEmptyCleared = true;
    },

    _loadWeaponSprite(wid, onDone) {
      if (this._weaponTex[wid] || this._weaponLoading[wid]) {
        if (onDone) onDone();
        return;
      }
      this._weaponLoading[wid] = true;
      const img = new Image();
      img.onload = () => {
        delete this._weaponLoading[wid];
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        this._weaponTex[wid] = makeTex(img, 200);
        this._weaponAspect[wid] = iw / Math.max(1, ih);
        if (global.GameUI && global.GameUI.currentScreen === 'armory' && global.GameUI.selectedWeaponId === wid) {
          global.GameUI.renderArmory();
        }
        if (onDone) onDone();
      };
      img.onerror = () => {
        delete this._weaponLoading[wid];
        if (onDone) onDone();
      };
      img.src = global.WeaponGallery?.selectedArt(wid,1) || './assets/weapons/' + wid + '.webp?v=v98';
    },

    preloadWeapons(onProgress,opening) {
      if (!this.init()) return Promise.resolve();
      if (!this._weaponLoading) this._weaponLoading = {};
      const st = (global.SaveManager && global.SaveManager.state) ? global.SaveManager.state : null;
      const critSet = opening ? {pistol:true} : st?.unlockedDay === 1 ? {pistol:true} : { pistol: true, minigun: true, spas12: true, flamer: true, katana: true };
      if (st && st.equipped) st.equipped.forEach((id) => { critSet[id] = true; });
      const curDay = (st && st.unlockedDay) || 1;
      if (!opening && global.GameData && global.GameData.getDayMissions) {
        (global.GameData.getDayMissions(curDay) || []).forEach((m) => {
          if (m.trialWeapon) critSet[m.trialWeapon] = true;
          if (m.recommend && m.recommend.kind === 'weapon') critSet[m.recommend.id] = true;
        });
      }
      const critIds = WEAPON_IDS.filter((id) => !!critSet[id]);
      this._deferredWeapons = WEAPON_IDS.filter((id) => !critSet[id]);
      let done = 0;
      const total = Math.max(1, critIds.length);
      return new Promise((resolve) => {
        critIds.forEach((wid) => {
          this._loadWeaponSprite(wid, () => {
            done++;
            if (onProgress) onProgress(done / total);
            if (done >= critIds.length) resolve();
          });
        });
      });
    },

    preloadRemainingWeapons() {
      if (!this._deferredWeapons || !this._deferredWeapons.length) return;
      const list = this._deferredWeapons.slice();
      this._deferredWeapons = [];
      let idx = 0;
      const pump = () => {
        if (idx >= list.length) return;
        if (global.GameEngine && global.GameEngine.active) {
          setTimeout(pump, 1400);
          return;
        }
        const wid = list[idx++];
        this._loadWeaponSprite(wid, () => setTimeout(pump, 35));
      };
      for (let w = 0; w < 4; w++) pump();
    },

    beginFrame(viewW, viewH, cameraX, shakeX, shakeY) {
      if (!this.ready || !this.renderer) return;
      this._shakeX = shakeX || 0;
      this._shakeY = shakeY || 0;
      this.resize(viewW, viewH);
      this._applyCameraFrustum(viewW, viewH, this._shakeX, this._shakeY);
      this._cameraX = cameraX || 0;
      this._usedCount = 0;
      this._drawSeq = 0;
      this._activeFrame = true;
      if (global.ZDPuppet && global.ZDPuppet.beginFrame) global.ZDPuppet.beginFrame();
    },

    flushTo2D(ctx2d, w, h, wet, pier, train, actorsEnd) {
      if (!this._activeFrame || !this.ready || !this.renderer) return;
      this._activeFrame = false;
      if (this._usedCount === 0) {
        this.clearLayer();
        return;
      }
      if (global.ZDPuppet && global.ZDPuppet.updateActiveMatrices) {
        global.ZDPuppet.updateActiveMatrices();
      }
      if (this.renderer.isCanvasStage) {
        if (ctx2d) this.renderer.render(this.scene, this.camera, ctx2d);
        return;
      }
      const reflected = !!wet && global.WetStage.before(this,wet,pier,train,actorsEnd);
      try {
        this.renderer.render(this.scene, this.camera);
      } finally {
        if (reflected) global.WetStage.after();
      }
      this._wasEmptyCleared = false;
      // Zero-Copy Hardware Path: when #puppet-canvas is mounted in DOM, OS GPU compositor overlays it directly with ZERO drawImage stall!
      if (!this.inDom && ctx2d) {
        ctx2d.save();
        ctx2d.drawImage(this.canvas, 0, 0, w, h);
        ctx2d.restore();
      }
      return reflected;
    }
  };

  global.SpineWebGL = SpineWebGL;
})(window);
