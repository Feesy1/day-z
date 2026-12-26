(function (global) {
  'use strict';

  // ============================================================================
  // SHARED VISUAL QUALITY PRESET CONTROLLER (LOW / MEDIUM / HIGH)
  // Designed for Yandex Games browser performance across desktop & mobile GPUs.
  // Zero duplicate game systems — every art/FX module reads one unified profile!
  // ============================================================================

  const STORAGE_KEY = 'zday_art_quality_v1';

  const PRESETS = {
    low: {
      id: 'low',
      phonePixelBudget: 1150000,
      labelRu: 'НИЗКОЕ (FPS)',
      labelEn: 'LOW (FPS)',
      shaderLevel: 0,          // Flat original material (0 extra fragment cost)
      reflections: 'none',     // Skip wet puddle reflections
      godRays: false,          // Skip volumetric lamp light shafts
      steam: false,            // Skip pipe steam clouds
      sparks: false,           // Skip ambient electrical panel sparks
      fgParallax: false,       // Skip foreground silhouette beams
      dynamicMuzzleLight: false,
      fanAnim: true,
      chainPhysics: false,
      particleScale: 0.35,
      maxDust: 10,
      maxArtParticles: 24
    },
    medium: {
      id: 'medium',
      phonePixelBudget: 2050000,
      labelRu: 'СРЕДНЕЕ',
      labelEn: 'MEDIUM',
      shaderLevel: 1,          // Dynamic warm lamps + cool ambient + muzzle flash
      reflections: 'lite',     // Warm puddle light streaks & muzzle glints
      godRays: true,           // Soft volumetric orange lamp cones
      steam: true,             // Subtle pipe steam wisps
      sparks: true,            // Occasional panel sparks
      fgParallax: true,        // Foreground framing silhouettes
      dynamicMuzzleLight: true,
      fanAnim: true,
      chainPhysics: true,
      particleScale: 0.68,
      maxDust: 24,
      maxArtParticles: 56
    },
    high: {
      id: 'high',
      phonePixelBudget: 3000000,
      labelRu: 'ВЫСОКОЕ',
      labelEn: 'HIGH',
      shaderLevel: 2,          // Full 2.5D hand-painted relief + rim-light + bounce + AO
      reflections: 'full',     // Live wet puddle reflections (lamps + flash + character reflections!)
      godRays: true,           // Multi-layer volumetric god rays + sunlit dust motes
      steam: true,             // Rich billowing pipe steam + low floor haze
      sparks: true,            // Reactive electrical sparks + ceiling dust on gunfire
      fgParallax: true,        // Full 4-plane depth framing with rim-lit debris
      dynamicMuzzleLight: true,
      fanAnim: true,
      chainPhysics: true,
      particleScale: 1.0,
      maxDust: 44,
      maxArtParticles: 96
    }
  };

  function detectDefaultQuality() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (saved && PRESETS[saved]) return saved;
    } catch (_) {}
    // Keep an unsaved device at full resolution until measured frame times
    // call for a smaller buffer. The user can set a lower ceiling at any time.
    return 'high';
  }

  const ArtQuality = {
    level: detectDefaultQuality(),
    presets: PRESETS,
    _listeners: [],

    get() {
      return PRESETS[this.level] || PRESETS.high;
    },

    getLevel() {
      return this.level;
    },

    set(nextLevel) {
      const key = String(nextLevel || '').toLowerCase();
      if (!PRESETS[key]) return this.get();
      this.level = key;
      try {
        if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, key);
      } catch (_) {}
      for (let i = 0; i < this._listeners.length; i++) {
        try { this._listeners[i](PRESETS[key]); } catch (_) {}
      }
      return PRESETS[key];
    },

    cycle() {
      const order = ['low', 'medium', 'high'];
      const next = order[(order.indexOf(this.level) + 1) % order.length];
      return this.set(next);
    },

    onChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }
  };

  global.ArtQuality = ArtQuality;
})(window);
