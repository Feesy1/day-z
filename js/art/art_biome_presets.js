(function (global) {
  'use strict';

  // ============================================================================
  // ART_BIOME_PRESETS — UNIVERSAL REUSABLE VISUAL UPGRADE ARCHITECTURE
  // Applies the EXACT SAME reference art-direction principles across ANY game
  // background (Tunnel A-3, City Street, Industrial Factory, and future biomes):
  //   1. Deep Cool Shadow Atmosphere + Warm Key Light Anchors (2-Tone Contrast)
  //   2. Soft Gaussian-Feathered Volumetric Light Shafts from real light sources
  //   3. Dynamic Wet-Floor Reflections & Shimmer Streaks synced to lamps & gunfire
  //   4. Layered Low-Lying Horizontal Mist + Floating Lit Dust Motes
  //   5. Real-Time 2.5D Character & Weapon Relighting synced to active biome lamps
  //   6. Asymmetric Silhouetted Corner Foreground Framing (open combat center!)
  // ============================================================================

  const ART_BIOME_PRESETS = {
    tunnel_a3: {
      id: 'tunnel_a3',
      label: '🚇 Туннель A-3',
      mainBg: './assets/bg_art_ref_main.jpg?v=v60',
      sideBg: './assets/bg_art_ref_side.jpg?v=v60',
      seamPillar: './assets/art_ref_seam_pillar.png?v=v60',
      hasRecessedFan: true,
      fanBay: 2,
      fanPos: { nx: 0.506, ny: 0.382, rxH: 0.086, ryH: 0.091, railClipY: 0.457 },
      groundYFrac: 0.788,
      coolShadowGrade: 0.0,
      wetFloorY: 0.78,
      wetBandAlpha: 0.22,
      coolAmbient: [0.54, 0.64, 0.84],
      warmColor:   [1.00, 0.54, 0.16],
      lamps: [
        { nx: 0.062, ny: 0.305, radius: 520, rayAngle: 0.56, rayAlpha: 0.26, rayWidth: 1.05, seed: 1.1 },
        { nx: 0.344, ny: 0.248, radius: 540, rayAngle: 0.26, rayAlpha: 0.14, rayWidth: 0.88, seed: 2.7 },
        { nx: 0.884, ny: 0.356, radius: 480, rayAngle: -0.22, rayAlpha: 0.13, rayWidth: 0.82, seed: 4.3 }
      ],
      puddles: [
        { nx: 0.395, ny: 0.835, rx: 205 },
        { nx: 0.655, ny: 0.858, rx: 225 },
        { nx: 0.875, ny: 0.828, rx: 160 }
      ]
    },

    street_night: {
      id: 'street_night',
      label: '🌆 Улица (День 1)',
      // True hand-painted dark comic-arcade remaster of Day 1 Street (same buildings + wet glistening rain asphalt!)
      mainBg: './assets/bg_art_ref_street.jpg?v=v60',
      sideBg: './assets/bg_art_ref_street.jpg?v=v60',
      seamPillar: null,
      hasRecessedFan: false,
      groundYFrac: 0.790,
      coolShadowGrade: 0.0,
      wetFloorY: 0.72,
      wetBandAlpha: 0.24,
      coolAmbient: [0.46, 0.58, 0.84],
      warmColor:   [1.00, 0.52, 0.15],
      // Exact painted lamp, utility pole & burning red compact car hood anchors on bg_art_ref_street.jpg!
      lamps: [
        { nx: 0.104, ny: 0.310, radius: 520, rayAngle: 0.46, rayAlpha: 0.20, rayWidth: 0.96, seed: 1.4 },
        { nx: 0.768, ny: 0.342, radius: 560, rayAngle: -0.22, rayAlpha: 0.24, rayWidth: 1.02, seed: 3.1 },
        { nx: 0.858, ny: 0.595, radius: 520, rayAngle: -0.34, rayAlpha: 0.14, rayWidth: 0.84, seed: 5.2 }
      ],
      puddles: [
        { nx: 0.14, ny: 0.84, rx: 210 },
        { nx: 0.52, ny: 0.86, rx: 220 },
        { nx: 0.79, ny: 0.84, rx: 220 }
      ],
      accentGlows: [
        { nx: 0.808, ny: 0.474, r: 38, col: 'red',    alpha: 0.46 }, // Tilted red traffic light!
        { nx: 0.858, ny: 0.595, r: 120, col: 'orange', alpha: 0.54 }, // Burning car engine hood!
        { nx: 0.858, ny: 0.605, r: 58, col: 'gold',   alpha: 0.44 }  // Flickering fire core!
      ]
    },

    factory_furnace: {
      id: 'factory_furnace',
      label: '🏭 Завод (Печь)',
      mainBg: './assets/bg_art_ref_factory.jpg?v=v60',
      sideBg: './assets/bg_art_ref_factory.jpg?v=v60',
      seamPillar: null,
      hasRecessedFan: false,
      groundYFrac: 0.790,
      coolShadowGrade: 0.0,
      wetFloorY: 0.69,
      wetBandAlpha: 0.26,
      coolAmbient: [0.48, 0.58, 0.80],
      warmColor:   [1.00, 0.52, 0.14],
      // Exact wall sconce lamps + blazing central furnace hearth inside bg_zd_factory.jpg!
      lamps: [
        { nx: 0.246, ny: 0.258, radius: 520, rayAngle: 0.34, rayAlpha: 0.24, rayWidth: 0.96, seed: 1.8 },
        { nx: 0.558, ny: 0.462, radius: 640, rayAngle: 0.04, rayAlpha: 0.26, rayWidth: 1.25, seed: 3.5 },
        { nx: 0.760, ny: 0.258, radius: 520, rayAngle: -0.32, rayAlpha: 0.24, rayWidth: 0.96, seed: 4.9 }
      ],
      puddles: [
        { nx: 0.26, ny: 0.83, rx: 210 },
        { nx: 0.55, ny: 0.86, rx: 260 },
        { nx: 0.77, ny: 0.83, rx: 210 }
      ],
      accentGlows: [
        { nx: 0.558, ny: 0.470, r: 220, col: 'orange', alpha: 0.66 }, // Blazing central industrial furnace!
        { nx: 0.558, ny: 0.480, r: 115, col: 'gold',   alpha: 0.54 }, // Molten hearth core!
        { nx: 0.088, ny: 0.345, r: 100, col: 'orange', alpha: 0.42 }, // Far-left wall sconce!
        { nx: 0.922, ny: 0.345, r: 100, col: 'orange', alpha: 0.42 }  // Far-right wall sconce!
      ]
    }
  };

  global.ArtBiomePresets = ART_BIOME_PRESETS;
})(window);
