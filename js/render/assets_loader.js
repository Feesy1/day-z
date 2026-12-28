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
    bg_zd_slaughter: './assets/bg_zd_slaughter.jpg',
    bg_zd_overpass: './assets/bg_zd_overpass.jpg',
    bg_zd_docks: './assets/bg_zd_docks.jpg',
    pier_horizon: './assets/pier_horizon.webp',
    pier_deck: './assets/pier_deck.webp',
    pier_props: './assets/pier_props.webp',
    pier_wharf: './assets/pier_wharf.webp',
    bg_zd_reactor: './assets/bg_zd_reactor.jpg',
    prop_barrel: './assets/prop_barrel.png',
    prop_fuel_tank: './assets/prop_fuel_tank.png',
    prop_alarm_car: './assets/prop_alarm_car.png',
    prop_crate: './assets/prop_crate.png',
    prop_parachute: './assets/prop_parachute.png',
    prop_evac_beacon: './assets/prop_evac_beacon.png',
    prop_field_radio: './assets/prop_field_radio.webp',
    prop_bio_case: './assets/prop_bio_case.png',
    prop_pot: './assets/prop_pot.png',
    prop_generator: './assets/prop_generator.png',
    prop_convoy_van: './assets/prop_convoy_van.png',
    prop_convoy_van_body: './assets/prop_convoy_van_body.png',
    prop_convoy_wheel: './assets/prop_convoy_wheel.png',
    prop_cocoon: './assets/prop_cocoon.png',
    train_car_comic: './assets/train_car_comic.png',
    fire_strip: './assets/fire_strip.png',
    portrait_alex: './assets/art_ref/ref_alex/portrait78.webp',
  };

  // A loaded HTML image may still decode during the first draw. Resolve the
  // four pier layers while the rest of the combat materials are being prepared.
  async function decodePierImage(img) {
    if (typeof global.createImageBitmap === 'function') {
      try { return await global.createImageBitmap(img); }
      catch (_) { /* Older WebViews can draw a WebP but cannot make its bitmap. */ }
    }
    try { await img.decode?.(); } catch (_) {}
    return img;
  }

  const WHITE_FLASH_PROPS = {
    prop_barrel: true,
    prop_fuel_tank: true,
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

    // Pre-baked 3-tone comic floor blood/acid & scorch stamps (1 drawImage instead of 22 path fills per decal on phones!)
    _getDecalStamp(kind, isAcid, seedIdx) {
      if (!this._decalStamps) this._decalStamps = {};
      const v = (seedIdx || 0) & 3;
      const key = kind + '_' + (isAcid ? 'a' : 'b') + '_' + v;
      if (this._decalStamps[key]) return this._decalStamps[key];
      const c = document.createElement('canvas');
      if (kind === 'scorch') {
        c.width = 128; c.height = 48;
        const g = c.getContext('2d');
        g.scale(1, 48 / 128);
        const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        rg.addColorStop(0, 'rgba(10, 8, 8, 0.92)');
        rg.addColorStop(0.6, 'rgba(30, 18, 12, 0.48)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = rg;
        g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
        this._decalStamps[key] = c;
        return c;
      }
      c.width = 160; c.height = 72;
      const g = c.getContext('2d');
      const cx = 80, cy = 36, r = 56;
      const isWall = kind === 'wallSplat';
      if (isWall) { c.width = 112; c.height = 112; }
      const gx = isWall ? 56 : cx;
      const gy = isWall ? 56 : cy;
      const gr = isWall ? 38 : r;
      const ySq = isWall ? 0.88 : 0.28;
      // Deterministic organic lobes per variant v=0..3
      const lobes = [];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + ((v * 1.3 + i * 0.7) % 0.5) - 0.25;
        const dist = (0.42 + ((v * 3 + i * 5) % 7) * 0.065) * gr;
        const rad = (0.20 + ((v + i * 2) % 5) * 0.05) * gr;
        lobes.push({ ox: Math.cos(ang) * dist, oy: Math.sin(ang) * dist * ySq, rad: rad });
      }
      g.fillStyle = isAcid ? '#365314' : '#3f040b';
      g.beginPath();
      g.ellipse(gx, gy + 1, gr * 0.90, gr * (isWall ? 0.86 : 0.27), 0, 0, Math.PI * 2);
      for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        g.moveTo(gx + lb.ox + lb.rad * 1.08, gy + lb.oy + 1);
        g.ellipse(gx + lb.ox, gy + lb.oy + 1, lb.rad * 1.08, lb.rad * (isWall ? 0.92 : 0.36), 0, 0, Math.PI * 2);
      }
      g.fill();

      g.fillStyle = isAcid ? '#65a30d' : '#9e0a18';
      g.beginPath();
      g.ellipse(gx, gy, gr * 0.84, gr * (isWall ? 0.78 : 0.24), 0, 0, Math.PI * 2);
      for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        g.moveTo(gx + lb.ox + lb.rad, gy + lb.oy);
        g.ellipse(gx + lb.ox, gy + lb.oy, lb.rad, lb.rad * (isWall ? 0.82 : 0.32), 0, 0, Math.PI * 2);
      }
      g.fill();

      if (kind !== 'miniDrop') {
        g.fillStyle = isAcid ? '#a3e635' : '#dc1424';
        g.beginPath();
        g.ellipse(gx - gr * 0.06, gy - gr * 0.02, gr * 0.54, gr * (isWall ? 0.45 : 0.15), 0, 0, Math.PI * 2);
        g.fill();
        if (!isWall) {
          g.fillStyle = isAcid ? 'rgba(236, 252, 203, 0.38)' : 'rgba(255, 165, 175, 0.34)';
          g.beginPath();
          g.ellipse(gx - gr * 0.18, gy - gr * 0.06, gr * 0.22, gr * 0.045, -0.12, 0, Math.PI * 2);
          g.fill();
        }
      }
      this._decalStamps[key] = c;
      return c;
    },

    ensureAssetLoaded(key) {
      if (!key || !ASSET_MANIFEST[key]) return;
      if (this.images[key] || this.rawBgImages[key]) return;
      if (!this._loadingKeys) this._loadingKeys = {};
      if (this._loadingKeys[key]) return;
      this._loadingKeys[key] = true;
      const img = new Image();
      img.onload = async () => {
        this.images[key] = key.startsWith('pier_') ? await decodePierImage(img) : img;
        delete this._loadingKeys[key];
        if (WHITE_FLASH_PROPS[key]) {
          this.whiteCache[key] = this._makeWhiteSilhouette(img);
        } else if (key.startsWith('bg_')) {
          this.rawBgImages[key] = img;
        }
      };
      img.onerror = () => {
        delete this._loadingKeys[key];
      };
      const remUrl = (global.ArtRemaster && global.ArtRemaster.getBgUrl) ? global.ArtRemaster.getBgUrl(key) : null;
      img.src = remUrl || (ASSET_MANIFEST[key] + '?v=v51');
    },

    // Called at briefing time and again for direct starts, retries and endless runs.
    // All loaders deduplicate outstanding requests as well as decoded images.
    prepareMission(mission, biomeKey, mode = 'campaign') {
      global.Detonation?.prepare();
      const m = mission || {};
      const biome = global.GameData.BIOMES[biomeKey || m.biome];
      if (m.missionId==='d1_m0') {
        for (const key of ['pier_horizon','pier_deck','pier_props','pier_wharf']) this.ensureAssetLoaded(key);
      } else this.ensureAssetLoaded(biome?.bg);
      if (this.rawBgImages[biome?.bg]) this._getSeamlessBg(biome.bg);
      const props = {
        defend: ['prop_generator'],
        purge_nests: ['prop_cocoon'],
        convoy: ['prop_convoy_van_body', 'prop_convoy_wheel'],
        bio_retrieval: ['prop_bio_case'],
        subway_train: ['train_car_comic']
      };
      for (const key of props[m.type] || []) this.ensureAssetLoaded(key);
      if (m.missionId==='d1_m1') this.ensureAssetLoaded('prop_alarm_car');
      if (m.missionId==='d15_m0') for(const key of props.convoy) this.ensureAssetLoaded(key);
      if (m.allowBarrels !== false) {
        this.ensureAssetLoaded('prop_barrel');
        if (!biome?.indoor && m.type !== 'subway_train' && mode !== 'prologue') {
          this.ensureAssetLoaded('prop_fuel_tank');
          this.ensureAssetLoaded('prop_alarm_car');
        }
      }
      if (m.allowCrates !== false || m.bossId) {
        this.ensureAssetLoaded('prop_crate');
        this.ensureAssetLoaded('prop_parachute');
        this.ensureAssetLoaded('prop_pot');
      }
      const save = global.SaveManager.state;
      const weapons = global.SpineWebGL;
      if (weapons?._weaponLoading) {
        const equipped = new Set([...(save.equipped || []), m.trialWeapon]);
        if (m.missionId==='d1_m0') equipped.add('doublebarrel');
        for (const id of equipped) {
          if (!id || !global.GameData.WEAPON_MAP[id]) continue;
          weapons._loadWeaponSprite(id);
          global.WeaponGallery.preload(id,save.ownedWeapons?.[id],true);
        }
      }
      if (!global.__IS_MOBILE_DEVICE__) return;
      const rigs = global.ZDPuppet;
      const roster = new Set([...(m.pool || []), m.featuredElite, m.bossId]);
      global.Walker2D.prefetch(mode === 'campaign' ? roster : Object.keys(global.InkFrames));
      if (save.hasCyberDog) roster.add('dog');
      if (mode !== 'campaign') {
        for (const id of ['hound_z', 'screamer', 'hazmat', 'riot', 'tank']) roster.add(id);
      }
      for (const id of roster) {
        if (!id) continue;
        const key = rigs._resolveZombieKey(id);
        rigs._loadCharRig(key);
        if (!key.startsWith('ref_') && !global.ArtRemaster?._classic) rigs._loadCharRig('ref_' + key);
      }
      if ((m.day > 1 || mode !== 'campaign') && global.ArtCharMaterials?.hdActive) {
        global.ArtCharMaterials.preloadHdParts();
      }
    },

    preloadAll(onProgress) {
      const curDay = (global.SaveManager && global.SaveManager.state && global.SaveManager.state.unlockedDay) || 1;
      const curChap = (global.GameData && global.GameData.getChapterForDay) ? global.GameData.getChapterForDay(curDay) : null;
      const activeMapKey = (curChap && curChap.mapKey) || 'city_map_act1';
      const dayMissions = (global.GameData && global.GameData.getDayMissions) ? global.GameData.getDayMissions(curDay) : [];
      const neededBgs = { bg_zd_street: true, bg_zd_docks: true, bg_zd_overpass: true };
      for (let i = 0; i < dayMissions.length; i++) {
        const bm = global.GameData.BIOMES[dayMissions[i].biome];
        if (bm && bm.bg) neededBgs[bm.bg] = true;
      }

      const firstDay = curDay === 1 && !/[?&]art_test=1/.test(location.search);
      const allKeys = Object.keys(ASSET_MANIFEST);
      // Fast Critical-Path Boot (both PC & Mobile): load ONLY active Menu/Map/Day assets upfront; stream remaining maps/biomes silently in background!
      const keys = allKeys.filter((k) => {
        if (k.startsWith('pier_')) return curDay===1;
        if (firstDay && k==='bg_zd_docks') return false;
        if (firstDay && (k === 'train_car_comic' || k === 'bg_zd_overpass' || k.startsWith('prop_') && k !== 'prop_field_radio' && k !== 'prop_evac_beacon')) return false;
        if (k.startsWith('city_map_act')) return k === activeMapKey || k === 'city_map_act1';
        if (k.startsWith('bg_')) return !!neededBgs[k];
        return true;
      });
      const deferredKeys = allKeys.filter((k) => keys.indexOf(k) === -1);

      let done = 0;
      const total = Math.max(1, keys.length);
      let prog2d = 0;
      let progWeap = 0;
      let progPuppet = 0, progRef = 0;
      const report = () => {
        if (onProgress) {
          onProgress(Math.min(0.99, prog2d * 0.30 + progWeap * 0.20 + progPuppet * 0.26 + progRef * 0.24));
        }
      };

      const pWeap = (global.SpineWebGL && global.SpineWebGL.preloadWeapons)
        ? global.SpineWebGL.preloadWeapons((p) => { progWeap = p; report(); })
        : Promise.resolve().then(() => { progWeap = 1; report(); });
      const pPuppet = (global.ZDPuppet && global.ZDPuppet.preloadAll)
        ? global.ZDPuppet.preloadAll((p) => { progPuppet = p; report(); })
        : Promise.resolve().then(() => { progPuppet = 1; report(); });
      const pRefRigs = (global.ArtRemaster && global.ArtRemaster.preloadCampaignRefRigs)
        ? global.ArtRemaster.preloadCampaignRefRigs()
        : Promise.resolve();

      pRefRigs.then(() => { progRef = 1; report(); });
      const p2d = new Promise((resolve) => {
        keys.forEach((key) => {
          const img = new Image();
          img.onload = async () => {
            this.images[key] = key.startsWith('pier_') ? await decodePierImage(img) : img;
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
          const remUrl = (global.ArtRemaster && global.ArtRemaster.getBgUrl) ? global.ArtRemaster.getBgUrl(key) : null;
          img.src = remUrl || (ASSET_MANIFEST[key] + '?v=v51');
        });
      });

      const save = global.SaveManager?.state;
      const equippedArt = (save?.equipped || []).map(id => global.WeaponGallery.preload(id,save.ownedWeapons?.[id])?.ready);
      return Promise.all([p2d, pWeap, pPuppet, pRefRigs, ...equippedArt]).then(() => {
        if (global.ZDPuppet && global.ZDPuppet.ready && global.SpineWebGL && global.SpineWebGL.enablePuppetMode) {
          global.SpineWebGL.enablePuppetMode();
          // Both loaders can enqueue new materials until their final image
          // resolves. Finish those maps before the first playable frame.
          global.ArtCharMaterials?.flushNormalQueueAll();
          global.SpineWebGL.warmCombat(save);
        }
        this._warmAttackLabels();
        if (firstDay) global.PierStage.preload();
        this._getArtBloodSplashSprites(false);
        if (!firstDay) this._getArtBloodSplashSprites(true);
        const firstBg = global.GameData.BIOMES[dayMissions[0]?.biome]?.bg || 'bg_zd_street';
        if (this.rawBgImages[firstBg]) this._getSeamlessBg(firstBg);
        this.loaded = true;
        if (onProgress) onProgress(1);
        // Let the menu and the first input land before requesting non-essential assets.
        const warm = () => this._warmupBackgroundAssets(deferredKeys, curDay);
        setTimeout(() => {
          if (global.requestIdleCallback) global.requestIdleCallback(warm,{timeout:1500});
          else warm();
        }, 1250);
      });
    },

    _warmupBackgroundAssets(deferredKeys, curDay) {
      if (this._bgWarmupStarted) return;
      this._bgWarmupStarted = true;
      // On phones, keep future chapters and unowned gear off the network.
      // Current-day assets are ready from preloadAll and prepareMission.
      if (global.__IS_MOBILE_DEVICE__ && !/[?&]art_test=1/.test(location.search)) return;
      global.ArtRemaster?.warmupRigs();
      if (curDay === 1) {
        if (global.ArtCharMaterials?.hdActive) global.ArtCharMaterials.preloadHdParts();
        // Desktop can afford to warm extra props for the next chapter.
        const props = deferredKeys.filter(k => k.startsWith('prop_') || k === 'train_car_comic' || k === 'bg_zd_overpass');
        props.forEach((k,i) => setTimeout(() => this.ensureAssetLoaded(k), i*120));
      }
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );

      // 1. Background-load remaining Weapon PNGs (Armory opens with 0ms pop-in!) & remaining Puppet Rigs
      if (global.SpineWebGL && global.SpineWebGL.preloadRemainingWeapons) {
        global.SpineWebGL.preloadRemainingWeapons();
      }
      if (global.ZDPuppet && global.ZDPuppet.preloadRemaining) {
        global.ZDPuppet.preloadRemaining();
      }

      // 2. Preload Victory prints + upcoming Day N / N+1 comic panels & threat icons into browser HTTP cache!
      const rawUrls = [
        './assets/victory_alex.png?v=v51',
        './assets/bg_zd_reactor.jpg?v=v51',
        './assets/comics/panel_riverbank_dawn.jpg?v=v51',
        './assets/comics/panel_convoy.jpg?v=v51'
      ];
      if (global.GameData && global.GameData.getDayMissions) {
        const dStart = Math.max(1, curDay || 1);
        const dEnd = Math.min(30, dStart + 3);
        for (let d = dStart; d <= dEnd; d++) {
          const ms = global.GameData.getDayMissions(d) || [];
          for (let i = 0; i < ms.length; i++) {
            const m = ms[i];
            if (m.comicImg) rawUrls.push(m.comicImg + '?v=v51');
            const td = m.threatId && global.GameData.THREAT_DOSSIERS && global.GameData.THREAT_DOSSIERS[m.threatId];
            if (td && td.img) rawUrls.push(td.img + '?v=v51');
          }
        }
      }
      // Deduplicate & stream gently (concurrency 4) so gameplay FPS never stutters
      const seen = {};
      const queue = [];
      for (let i = 0; i < rawUrls.length; i++) {
        if (!seen[rawUrls[i]]) { seen[rawUrls[i]] = true; queue.push(rawUrls[i]); }
      }
      let qi = 0;
      const pumpUrls = () => {
        // Pause non-essential background decoding during active combat so gameplay FPS stays silky smooth!
        if (global.GameEngine && global.GameEngine.active) {
          setTimeout(pumpUrls, 1400);
          return;
        }
        if (qi >= queue.length) {
          // On desktop, also silently warm remaining biome backgrounds & act maps while in Menu/Map
          if (!isMob && deferredKeys?.length && !this._deferredBgsStarted) {
            this._deferredBgsStarted = true;
            let dk = 0;
            const nextBg = () => {
              if (dk >= deferredKeys.length) return;
              if (global.GameEngine && global.GameEngine.active) {
                setTimeout(nextBg, 1600);
                return;
              }
              this.ensureAssetLoaded(deferredKeys[dk++]);
              setTimeout(nextBg, 220);
            };
            nextBg();
          }
          return;
        }
        const u = queue[qi++];
        const im = new Image();
        im.onload = im.onerror = () => setTimeout(pumpUrls, 50);
        im.src = u;
      };
      for (let w = 0; w < 3; w++) pumpUrls();
    },

    _getSeamlessBg(bgKey) {
      if (!bgKey) return null;
      if (this._seamlessCache[bgKey]) return this._seamlessCache[bgKey];
      const raw = this.rawBgImages[bgKey] || this.images[bgKey];
      if (!raw) {
        this.ensureAssetLoaded(bgKey);
        return null;
      }
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );
      const maxSlots = isMob ? 1 : 2;
      while (this._seamlessKeys.length >= maxSlots) {
        const evict = this._seamlessKeys.shift();
        const oldC = this._seamlessCache[evict];
        if (oldC && oldC.tagName === 'CANVAS') { oldC.width = 1; oldC.height = 1; }
        delete this._seamlessCache[evict];
        if (isMob && evict !== 'bg_zd_street' && evict !== bgKey) {
          delete this.rawBgImages[evict];
          delete this.images[evict];
        }
      }
      const built = this._makeSeamlessBg(raw, isMob, bgKey);
      this._seamlessCache[bgKey] = built;
      this._seamlessKeys.push(bgKey);
      return built;
    },

    _makeSeamlessBg(img, isMob, bgKey) {
      try {
        const rawW = img.naturalWidth || img.width;
        const rawH = img.naturalHeight || img.height;
        // Pre-scale seamless background height to 540px on phones (-64% per-frame GPU texture read bandwidth!)
        const scale = (isMob && rawH > 540) ? (540 / rawH) : 1;
        const w = Math.max(64, Math.round(rawW * scale));
        const h = Math.max(64, Math.round(rawH * scale));
        const blend = Math.floor(w * 0.06);
        const outW = w - blend;
        const c = document.createElement('canvas');
        c.width = outW;
        c.height = h;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, rawW - Math.floor(rawW * 0.06), rawH, 0, 0, outW, h);
        // A broad cross-fade would duplicate wires, letters and windows.
        // Cut the remastered plates along their actual structure instead.
        if (global.ArtRemaster?.isActive() && global.Panorama?.join(g, img, bgKey, blend, h)) return c;
        const strip = document.createElement('canvas');
        strip.width = blend;
        strip.height = h;
        const sg = strip.getContext('2d');
        sg.drawImage(img, rawW - Math.floor(rawW * 0.06), 0, Math.floor(rawW * 0.06), rawH, 0, 0, blend, h);
        sg.globalCompositeOperation = 'destination-in';
        const grad = sg.createLinearGradient(0, 0, blend, 0);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sg.fillStyle = grad;
        sg.fillRect(0, 0, blend, h);
        g.drawImage(strip, 0, 0);
        strip.width = 1;
        strip.height = 1;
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
