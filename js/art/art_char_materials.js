(function (global) {
  'use strict';

  // ============================================================================
  // ART_CHAR_MATERIALS — NON-DESTRUCTIVE HD COMIC CHARACTER TEXTURES &
  // REAL-TIME 2.5D SDF DOME + CREASE NORMAL / AO / SPECULAR MAP GENERATOR
  //
  // Strictly isolated to Art_Test_Location (zero impact on regular levels!):
  //   1. Generates a cached 2.5D Tangent-Space Normal + Crevice AO + Specular /
  //      Emissive material texture ONCE per loaded sprite (0 per-frame allocs).
  //   2. Non-destructively swaps upgraded HD comic textures (assets/parts_hd/*)
  //      onto EXISTING ZDPuppet rigs ONLY when entering Art_Test_Location, and
  //      cleanly restores original textures & tints upon exiting!
  // ============================================================================

  const HD_CHAR_PARTS = {
    alex:        ['head', 'torso', 'arm_full', 'thigh', 'shin'],
    walker:      ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
    runner:      ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
    bucket:      ['head', 'head_bare', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
    riot:        ['head', 'torso', 'shield', 'arm_upper', 'thigh', 'shin'],
    firefighter: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
    hazmat:      ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
    executioner: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
    overlord:    ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'arm_fore', 'thigh', 'shin']
  };

  const HD_WEAPONS = ['ak47', 'spas12', 'deagle', 'katana', 'pistol', 'uzi', 'doublebarrel', 'mp5', 'm4laser'];
  const ART_REF_WEAPONS = {
    spas12: true, deagle: true, katana: true,
    pistol: true, uzi: true, doublebarrel: true, mp5: true, m4laser: true
  };

  const MAX_NMAP_DIM = 64;
  const _normalCache = new WeakMap();
  const _normalQueue = [];
  const _hdImgCache = {};
  let _scratchCanvas = null;
  let _scratchCtx = null;
  const _hdTexCache = {};
  const _hdWeapImgCache = {};
  const _hdWeapTexCache = {};
  let _hdBarrelImg = null;
  let _flatNormalTex = null;

  function getFlatNormalTex() {
    if (_flatNormalTex || !global.THREE) return _flatNormalTex;
    const c = document.createElement('canvas');
    c.width = 4; c.height = 4;
    const g = c.getContext('2d');
    // (Nx=0, Ny=0, AO=1.0, Spec=0.18)
    g.fillStyle = 'rgba(128, 128, 255, 0.18)';
    g.fillRect(0, 0, 4, 4);
    const t = new global.THREE.CanvasTexture(c);
    t.minFilter = global.THREE.LinearFilter;
    t.magFilter = global.THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    _flatNormalTex = t;
    return t;
  }

  // Fast O(N) 2-pass Chamfer Distance Transform + Sobel Micro-Relief Normal Map +
  // Crevice AO + Automatic Metallic/Emissive Classifier!
  function buildNormalMatTex(srcImg, isMetalBias) {
    const T = global.THREE;
    if (!T || !srcImg) return getFlatNormalTex();
    const iw = srcImg.naturalWidth || srcImg.width || 0;
    const ih = srcImg.naturalHeight || srcImg.height || 0;
    if (iw < 4 || ih < 4) return getFlatNormalTex();

    const scale = Math.min(1, MAX_NMAP_DIM / Math.max(iw, ih));
    const w = Math.max(8, Math.round(iw * scale));
    const h = Math.max(8, Math.round(ih * scale));

    // Reuse ONE CPU-backed scratch canvas ({ willReadFrequently: true }) -> eliminates 125ms Chromium GPU readback stalls!
    if (!_scratchCanvas) {
      _scratchCanvas = document.createElement('canvas');
      _scratchCanvas.width = MAX_NMAP_DIM;
      _scratchCanvas.height = MAX_NMAP_DIM;
      _scratchCtx = _scratchCanvas.getContext('2d', { willReadFrequently: true });
    }
    const g = _scratchCtx;
    if (!g) return getFlatNormalTex();
    g.clearRect(0, 0, w, h);
    g.drawImage(srcImg, 0, 0, w, h);
    let data;
    try {
      data = g.getImageData(0, 0, w, h).data;
    } catch (_) {
      return getFlatNormalTex();
    }

    const N = w * h;
    const lum = new Float32Array(N);
    const dist = new Float32Array(N);
    const INF = 1e4;

    // 1. Initialize luminance and interior mask
    for (let i = 0; i < N; i++) {
      const a = data[i * 4 + 3];
      const r = data[i * 4] / 255;
      const gr = data[i * 4 + 1] / 255;
      const b = data[i * 4 + 2] / 255;
      lum[i] = r * 0.299 + gr * 0.587 + b * 0.114;
      dist[i] = a > 24 ? INF : 0;
    }

    // 2. Two-pass Chamfer Signed Distance Field inside silhouette!
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        let d = dist[i];
        if (d === 0) continue;
        if (x > 0) d = Math.min(d, dist[i - 1] + 1.0);
        if (y > 0) {
          d = Math.min(d, dist[i - w] + 1.0);
          if (x > 0) d = Math.min(d, dist[i - w - 1] + 1.414);
          if (x < w - 1) d = Math.min(d, dist[i - w + 1] + 1.414);
        }
        dist[i] = d;
      }
    }
    let maxD = 1.0;
    for (let y = h - 1; y >= 0; y--) {
      const row = y * w;
      for (let x = w - 1; x >= 0; x--) {
        const i = row + x;
        let d = dist[i];
        if (d === 0) continue;
        if (x < w - 1) d = Math.min(d, dist[i + 1] + 1.0);
        if (y < h - 1) {
          d = Math.min(d, dist[i + w] + 1.0);
          if (x > 0) d = Math.min(d, dist[i + w - 1] + 1.414);
          if (x < w - 1) d = Math.min(d, dist[i + w + 1] + 1.414);
        }
        dist[i] = d;
        if (d > maxD && d < INF * 0.5) maxD = d;
      }
    }

    // 3. Convert SDF into smooth convex 2.5D dome heightfield!
    const dome = new Float32Array(N);
    const invMax = 1.0 / Math.max(4.0, Math.min(maxD, Math.min(w, h) * 0.42));
    for (let i = 0; i < N; i++) {
      const u = Math.min(1.0, dist[i] * invMax);
      // Smooth spherical/cylindrical pillow curve (steep near rim, rounded across volume)
      dome[i] = Math.sqrt(Math.max(0.0, u * (2.0 - u)));
    }

    // Write packed RGBA directly into a THREE.DataTexture (ZERO extra 2D canvas allocations or GPU readbacks!)
    const od = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const yU = Math.max(0, y - 1) * w;
      const y0 = y * w;
      const yD = Math.min(h - 1, y + 1) * w;
      // Flip Y into WebGL DataTexture bottom-up UV space cleanly!
      const outRow = (h - 1 - y) * w;
      for (let x = 0; x < w; x++) {
        const xL = Math.max(0, x - 1);
        const xR = Math.min(w - 1, x + 1);
        const i = y0 + x;
        const p4 = i * 4;
        const o4 = (outRow + x) * 4;
        const aVal = data[p4 + 3];

        if (aVal <= 12) {
          od[o4] = 128; od[o4 + 1] = 128; od[o4 + 2] = 255; od[o4 + 3] = 32;
          continue;
        }

        // Dome macro-normal (note: +Y in image is DOWN, Three.js UV +v is UP -> flip gy!)
        const dgx = (dome[y0 + xR] - dome[y0 + xL]) * 2.15;
        const dgy = (dome[yD + x] - dome[yU + x]) * 2.15;

        // Micro-relief bevel normal from painted folds/scratches/rivets (suppressed on thick black ink!)
        const lC = lum[i];
        const inkDamp = Math.max(0.0, Math.min(1.0, (lC - 0.12) / 0.22));
        const lgx = (lum[y0 + xR] - lum[y0 + xL]) * 0.95 * inkDamp;
        const lgy = (lum[yD + x] - lum[yU + x]) * 0.95 * inkDamp;

        let nx = -(dgx + lgx);
        let ny =  (dgy + lgy); // +ny = UP in Three.js UV space!
        let nz = 1.0;
        const nLen = Math.hypot(nx, ny, nz) || 1.0;
        nx /= nLen; ny /= nLen;

        // Crevice Ambient Occlusion: darkens internal fold grooves & underside while sparing silhouette outline
        const avgL = (lum[yU + x] + lum[yD + x] + lum[y0 + xL] + lum[y0 + xR]) * 0.25;
        const cavity = Math.max(0, avgL - lC);
        const ao = Math.max(0.42, Math.min(1.0, 0.88 + (lC - 0.35) * 0.25 - cavity * 1.15 - (1.0 - dome[i]) * 0.12));

        // Material Specular / Metallic / Emissive classification
        const r = data[p4] / 255;
        const gr = data[p4 + 1] / 255;
        const b = data[p4 + 2] / 255;
        const maxC = Math.max(r, gr, b);
        const minC = Math.min(r, gr, b);
        const sat = maxC > 0.01 ? (maxC - minC) / maxC : 0;

        let matCode = 0.18; // Matte fabric / skin default
        // Emissive glowing eyes / visors (bright yellow, fiery orange, electric cyan, blazing red!)
        const isGlowYellow = (r > 0.82 && gr > 0.72 && b < 0.52 && sat > 0.36);
        const isGlowCyan   = (b > 0.76 && gr > 0.68 && r < 0.45 && sat > 0.42);
        const isGlowRedEye = (r > 0.82 && gr < 0.34 && b < 0.34 && lC > 0.26);
        if ((isGlowYellow || isGlowCyan || isGlowRedEye) && dome[i] > 0.25) {
          matCode = 0.96; // Emissive marker (shader reads > 0.90 as subtle self-illumination!)
        } else if (isMetalBias || (sat < 0.24 && lC > 0.28 && lC < 0.92)) {
          // Brushed steel, helmets, weapons, chains, buckles, shields -> crisp metallic specular!
          matCode = Math.min(0.84, 0.56 + (lC * 0.28));
        } else if (lC > 0.62 && sat < 0.35) {
          matCode = 0.48; // Satin armor / leather highlight
        } else {
          matCode = 0.16 + lC * 0.18; // Matte cloth / skin
        }

        od[o4]     = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
        od[o4 + 1] = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
        od[o4 + 2] = Math.max(0, Math.min(255, Math.round(ao * 255)));
        od[o4 + 3] = Math.max(0, Math.min(255, Math.round(matCode * 255)));
      }
    }

    const nTex = new T.DataTexture(od, w, h, T.RGBAFormat);
    nTex.minFilter = T.LinearFilter;
    nTex.magFilter = T.LinearFilter;
    nTex.generateMipmaps = false;
    nTex.needsUpdate = true;
    return nTex;
  }

  function makeHdThreeTex(img) {
    const T = global.THREE;
    const tex = new T.Texture(img);
    tex.encoding = T.sRGBEncoding;
    const mip = !!global.SpineWebGL?.renderer?.capabilities?.isWebGL2;
    tex.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = mip;
    tex.needsUpdate = true;
    return tex;
  }

  const ArtCharMaterials = {
    hdActive: false,
    _preloadPromise: null,
    _hdReadyCount: 0,

    getFlatNormalTex: getFlatNormalTex,

    getCachedNormalTex(tex) {
      return tex ? (_normalCache.get(tex) || null) : null;
    },

    // Frame-budgeted async normal-map queue: ZERO main-thread getImageData stutters during combat!
    queueNormalFor(mat, tex, isMetalBias) {
      if (!mat || !tex) return;
      const cached = _normalCache.get(tex);
      if (cached) {
        if (global.ArtLighting && global.ArtLighting.setMaterialNormalTex) {
          global.ArtLighting.setMaterialNormalTex(mat, cached, isMetalBias ? 1.0 : 0.0);
        }
        return;
      }
      _normalQueue.push({ mat: mat, tex: tex, isMetalBias: !!isMetalBias });
    },

    tickNormalQueue(inCombat) {
      if (!_normalQueue.length) return;
      const budget = inCombat ? 2 : 8;
      let built = 0;
      while (_normalQueue.length && built < budget) {
        const job = _normalQueue.shift();
        if (!job || !job.mat || !job.tex) continue;
        let nt = _normalCache.get(job.tex);
        if (!nt) {
          const img = job.tex.image;
          if (!img || !(img.naturalWidth || img.width)) continue;
          nt = buildNormalMatTex(img, job.isMetalBias);
          _normalCache.set(job.tex, nt);
          built++;
        }
        if (global.ArtLighting && global.ArtLighting.setMaterialNormalTex) {
          global.ArtLighting.setMaterialNormalTex(job.mat, nt, job.isMetalBias ? 1.0 : 0.0);
        }
      }
    },

    flushNormalQueueAll() {
      while (_normalQueue.length) this.tickNormalQueue(false);
    },

    // Cached 2.5D Normal+AO+Mat texture for ANY Three.js sprite texture (characters & weapons!)
    getNormalTexFor(tex, isMetalBias) {
      if (!tex) return getFlatNormalTex();
      const cached = _normalCache.get(tex);
      if (cached) return cached;
      const img = tex.image;
      if (!img || !(img.naturalWidth || img.width)) return getFlatNormalTex();
      const nt = buildNormalMatTex(img, !!isMetalBias);
      _normalCache.set(tex, nt);
      return nt;
    },

    // Preload non-destructive HD comic part, weapon & prop overrides (ONLY inside Art_Test_Location!)
    preloadHdParts(starterOnly = false) {
      const key = starterOnly ? '_starterPromise' : '_preloadPromise';
      if (this[key]) return this[key];
      const tasks = [];
      Object.keys(HD_CHAR_PARTS).forEach((cid) => {
        if (starterOnly || !['executioner','overlord'].includes(cid)) return;
        HD_CHAR_PARTS[cid].forEach((pname) => {
          const key = cid + '/' + pname;
          if (_hdImgCache[key]) return;
          tasks.push(new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              _hdImgCache[key] = img;
              this._hdReadyCount++;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = './assets/parts_hd/' + cid + '/' + pname + '.webp?v=v98';
          }));
        });
      });
      HD_WEAPONS.forEach((wid) => {
        if (starterOnly && wid !== 'pistol') return;
        if (_hdWeapImgCache[wid]) return;
        tasks.push(new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            _hdWeapImgCache[wid] = img;
            this._hdReadyCount++;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = global.WeaponGallery?.selectedArt(wid,1) || (ART_REF_WEAPONS[wid]
            ? ('./assets/art_ref/weapons/' + wid + '.webp?v=v98')
            : ('./assets/weapons_hd/' + wid + '.webp?v=v98'));
        }));
      });
      if (!_hdBarrelImg && !global.FuelDrum?.available()) {
        tasks.push(new Promise((resolve) => {
          const img = new Image();
          img.onload = () => { _hdBarrelImg = img; this._hdReadyCount++; resolve(); };
          img.onerror = () => resolve();
          img.src = './assets/parts_hd/prop_barrel.webp?v=v98';
        }));
      }
      this[key] = Promise.all(tasks).then(() => {
        if (this.hdActive) this.applyToLoadedPuppets(true);
      });
      return this[key];
    },

    getHdWeaponTex(wid) {
      if (!this.hdActive || !wid || !global.THREE) return null;
      if (_hdWeapTexCache[wid]) return _hdWeapTexCache[wid];
      const img = _hdWeapImgCache[wid];
      if (!img || !(img.naturalWidth || img.width)) return null;
      const tex = makeHdThreeTex(img);
      _hdWeapTexCache[wid] = { tex: tex, aspect: (img.naturalWidth || img.width) / Math.max(1, img.naturalHeight || img.height) };
      return _hdWeapTexCache[wid];
    },

    getHdBarrelImg() {
      return (this.hdActive && _hdBarrelImg && (_hdBarrelImg.naturalWidth || _hdBarrelImg.width)) ? _hdBarrelImg : null;
    },

    // Swap HD textures & deeper 3D back-limb shading ON when inside Art_Test_Location,
    // and cleanly restore 100% original textures & colors when exiting!
    applyToLoadedPuppets(enable) {
      this.hdActive = !!enable;
      const zp = global.ZDPuppet;
      if (!zp || !zp._templates) return;

      const tplKeys = Object.keys(zp._templates);
      const visitedTpls = new Set();
      const wantTag = enable ? (1 + this._hdReadyCount * 0.0001) : 0;
      for (let ti = 0; ti < tplKeys.length; ti++) {
        const cid = tplKeys[ti];
        const tpl = zp._templates[cid];
        if (!tpl || tpl.rig?.costume || !tpl.parts || visitedTpls.has(tpl)) continue;
        visitedTpls.add(tpl);
        // O(1) dirty check: never re-scan already upgraded templates every time another rig loads!
        if (tpl._artAppliedTag === wantTag) continue;
        // Use canonical template id to avoid overwriting aliases.
        const canonId = tpl.id || cid;
        // Skip classic templates that are superseded by ref_* in remaster mode (saves CPU & VRAM!)
        if (enable && !(tpl.rig && tpl.rig.isRefRig) && zp._templates['ref_' + canonId]) {
          tpl._artAppliedTag = wantTag;
          continue;
        }
        tpl._artAppliedTag = wantTag;
        const baseCid = (canonId === 'leaper') ? 'runner'
          : (canonId === 'fire_chief' ? 'firefighter'
            : (canonId === 'colossus' ? 'overlord' : canonId));
        const isHero = !!(tpl.rig && tpl.rig.role === 'hero');

        const partNames = Object.keys(tpl.parts);
        for (let pi = 0; pi < partNames.length; pi++) {
          const pname = partNames[pi];
          const p = tpl.parts[pname];
          if (!p || !p.frontMat) continue;
          p.frontMat._artHero = isHero;
          if (p.backMat) p.backMat._artHero = isHero;

          // Snapshot original maps & colors once so exit() is 100% lossless!
          if (!p._artOrigSaved) {
            p._artOrigSaved = true;
            p._origMap = p.frontMat.map;
            p._origBackHex = p.backMat && p.backMat.color ? p.backMat.color.getHex() : 0xb6bfd4;
          }

          const isMetalPart = (pname === 'shield' || pname === 'arm_weapon_1p'
            || ((baseCid === 'bucket' || baseCid === 'ref_bucket' || baseCid === 'ref_riot' || baseCid === 'ref_hazmat' || baseCid === 'ref_firefighter') && pname.indexOf('head') === 0));
          let targetTex = p._origMap;

          if (enable && !(tpl.rig && tpl.rig.isRefRig)) {
            const key = baseCid + '/' + pname;
            const hdImg = _hdImgCache[key];
            if (hdImg && (hdImg.naturalWidth || hdImg.width)) {
              if (!_hdTexCache[key]) _hdTexCache[key] = makeHdThreeTex(hdImg);
              targetTex = _hdTexCache[key];
            }
          }

          // Keep texture identity stable through HD load, damage and death.
        if (global.CastArt) targetTex = global.CastArt.dress(canonId,pname,targetTex);
        if (p.frontMat.map !== targetTex) {
            p.frontMat.map = targetTex;
            p.frontMat.needsUpdate = true;
          }
          if (p.backMat) {
            if (p.backMat.map !== targetTex) {
              p.backMat.map = targetTex;
              p.backMat.needsUpdate = true;
            }
            // Deeper cool-slate shadow tint on far/back limbs in Art_Test for instant 3D depth!
            const targetBackHex = enable ? (isHero ? 0x6f7f9e : 0x7685a0) : p._origBackHex;
            if (p.backMat.color) p.backMat.color.setHex(targetBackHex);
          }
          if (p.whiteMat && p.whiteMat.map !== targetTex) {
            p.whiteMat.map = targetTex;
            p.whiteMat.needsUpdate = true;
          }

          // Bind 2.5D normal + material map via frame-budgeted async queue (ZERO gameplay stutters!)
          if (enable && global.ArtLighting && global.ArtLighting.setMaterialNormalTex) {
            const cachedN = this.getCachedNormalTex(targetTex);
            if (cachedN) {
              global.ArtLighting.setMaterialNormalTex(p.frontMat, cachedN, isMetalPart ? 1.0 : 0.0);
              if (p.backMat) global.ArtLighting.setMaterialNormalTex(p.backMat, cachedN, isMetalPart ? 1.0 : 0.0);
            } else {
              this.queueNormalFor(p.frontMat, targetTex, isMetalPart);
              if (p.backMat) this.queueNormalFor(p.backMat, targetTex, isMetalPart);
            }
          }
        }
      }
    }
  };

  global.ArtCharMaterials = ArtCharMaterials;
})(window);
