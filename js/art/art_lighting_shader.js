(function (global) {
  'use strict';

  // ============================================================================
  // NON-DESTRUCTIVE 2.5D HAND-DRAWN WEBGL LIGHTING SHADER FOR THREE.JS PUPPETS
  // Attaches cleanly via material.onBeforeCompile onto EXISTING ZDPuppet
  // MeshBasicMaterials (zero model replacement, zero per-frame allocations,
  // 100% pass-through when uArtEnabled = 0 so normal levels stay untouched!).
  // ============================================================================

  const T = global.THREE;
  const v2 = (x, y) => (T ? new T.Vector2(x, y) : { x, y });
  const v3 = (x, y, z) => (T ? new T.Vector3(x, y, z) : { x, y, z });
  const v4 = (x, y, z, w) => (T ? new T.Vector4(x, y, z, w) : { x, y, z, w });

  // Shared uniform table updated once per frame (0 garbage allocations!)
  const SHARED_UNIFORMS = {
    uArtEnabled:  { value: 0.0 },
    uArtQuality:  { value: 2.0 },
    uCameraX:     { value: 0.0 },
    uViewH:       { value: 720.0 },
    uGroundY:     { value: 600.0 },
    uLamp0:       { value: v4(0, 0, 420, 0) },
    uLamp1:       { value: v4(0, 0, 420, 0) },
    uLamp2:       { value: v4(0, 0, 420, 0) },
    uMuzzleLight: { value: v4(0, 0, 320, 0) },
    uCoolAmbient: { value: v3(0.74, 0.82, 0.96) },
    uWarmColor:   { value: v3(1.00, 0.56, 0.16) },
    uFlashColor:  { value: v3(1.00, 0.78, 0.34) },
    uArtTime:     { value: 0.0 }
  };

  function compileArtShader(shader) {
    // Share exact uniform objects so 1 JS update updates every puppet mesh in the WebGL scene!
    Object.keys(SHARED_UNIFORMS).forEach((k) => {
      shader.uniforms[k] = SHARED_UNIFORMS[k];
    });

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vArtScreenPos;\nvarying vec2 vArtLocalUv;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvec4 artWp = modelMatrix * vec4(transformed, 1.0);\nvArtScreenPos = artWp.xy;\nvArtLocalUv = uv;'
      );

    const fragUniforms = [
      'uniform float uArtEnabled;',
      'uniform float uArtQuality;',
      'uniform float uCameraX;',
      'uniform float uViewH;',
      'uniform float uGroundY;',
      'uniform vec4 uLamp0;',
      'uniform vec4 uLamp1;',
      'uniform vec4 uLamp2;',
      'uniform vec4 uMuzzleLight;',
      'uniform vec3 uCoolAmbient;',
      'uniform vec3 uWarmColor;',
      'uniform vec3 uFlashColor;',
      'uniform float uArtTime;',
      'varying vec2 vArtScreenPos;',
      'varying vec2 vArtLocalUv;'
    ].join('\n');

    const fragLightingBlock = [
      '#ifdef USE_MAP',
      'vec4 texelColor = texture2D( map, vUv );',
      'if ( uArtEnabled > 0.5 && texelColor.a > 0.04 ) {',
      '  vec3 baseRgb = texelColor.rgb;',
      '  float lum = dot(baseRgb, vec3(0.299, 0.587, 0.114));',
      // Preserve crisp comic black ink outlines (lum < 0.09 stays deep charcoal-black!)
      '  float inkMask = smoothstep(0.04, 0.19, lum);',
      // Reconstruct exact 2D game world coordinate (wx, wy) from orthographic WebGL vertex pos
      '  vec2 wPos = vec2(vArtScreenPos.x + uCameraX, uViewH - vArtScreenPos.y);',
      '  float hAboveFloor = max(0.0, uGroundY - wPos.y);',
      // Subtle hand-painted 2.5D relief boost on HIGH quality using alpha-edge & micro-contrast
      '  float edgeRim = 0.0;',
      '  float reliefBoost = 1.0;',
      '  if ( uArtQuality >= 1.5 ) {',
      '    float aL = texture2D(map, vUv + vec2(-0.022, 0.0)).a;',
      '    float aR = texture2D(map, vUv + vec2( 0.022, 0.0)).a;',
      '    float aU = texture2D(map, vUv + vec2( 0.0,  0.022)).a;',
      '    edgeRim = clamp((1.0 - min(min(aL, aR), aU)) * 1.15, 0.0, 1.0);',
      '    float lUp = dot(texture2D(map, vUv + vec2(0.0, 0.012)).rgb, vec3(0.3, 0.59, 0.11));',
      '    reliefBoost = clamp(1.0 + (lum - lUp) * 0.42, 0.86, 1.18);',
      '  }',
      // Accumulate warm directional light from the 3 nearest orange industrial wall lanterns
      '  float warmAcc = 0.0;',
      '  vec2 warmDir = vec2(0.0, -1.0);',
      '  {',
      '    vec2 d0 = uLamp0.xy - wPos; float dist0 = length(d0);',
      '    float att0 = clamp(1.0 - dist0 / max(1.0, uLamp0.z), 0.0, 1.0);',
      '    att0 = att0 * att0 * uLamp0.w;',
      '    warmAcc += att0; warmDir += normalize(d0 + vec2(0.001)) * att0;',
      '    vec2 d1 = uLamp1.xy - wPos; float dist1 = length(d1);',
      '    float att1 = clamp(1.0 - dist1 / max(1.0, uLamp1.z), 0.0, 1.0);',
      '    att1 = att1 * att1 * uLamp1.w;',
      '    warmAcc += att1; warmDir += normalize(d1 + vec2(0.001)) * att1;',
      '    vec2 d2 = uLamp2.xy - wPos; float dist2 = length(d2);',
      '    float att2 = clamp(1.0 - dist2 / max(1.0, uLamp2.z), 0.0, 1.0);',
      '    att2 = att2 * att2 * uLamp2.w;',
      '    warmAcc += att2; warmDir += normalize(d2 + vec2(0.001)) * att2;',
      '  }',
      '  warmAcc = clamp(warmAcc, 0.0, 1.35);',
      // Dynamic muzzle-flash orange/gold impulse light!
      '  vec2 dm = uMuzzleLight.xy - wPos;',
      '  float distM = length(dm);',
      '  float flashAtt = clamp(1.0 - distM / max(1.0, uMuzzleLight.z), 0.0, 1.0);',
      '  flashAtt = flashAtt * flashAtt * uMuzzleLight.w;',
      // Vertical 2.5D shading: warm overhead top-light + grounded contact AO at boots + strong warm wet-floor bounce!
      '  float topLight = smoothstep(10.0, 195.0, hAboveFloor);',
      '  float contactAO = mix(0.72, 1.0, smoothstep(0.0, 22.0, hAboveFloor));',
      '  float floorBounce = (1.0 - smoothstep(4.0, 92.0, hAboveFloor)) * (0.24 + warmAcc * 0.34 + flashAtt * 0.45);',
      // Strong cinematic warm-vs-cool contrast (deep cool blue-slate shadow + blazing warm lantern/muzzle key!)
      '  vec3 lightCol = mix(uCoolAmbient * 0.80, uCoolAmbient * 0.98, topLight);',
      '  lightCol += uWarmColor * (warmAcc * 0.72 + floorBounce);',
      '  lightCol += uFlashColor * (flashAtt * 1.15);',
      // Crisp comic rim light along edges facing lanterns & muzzle blast!
      '  float rimFactor = edgeRim * (0.30 + warmAcc * 0.48 + flashAtt * 0.72) * smoothstep(0.08, 0.42, lum);',
      '  vec3 litRgb = baseRgb * lightCol * contactAO * reliefBoost;',
      '  litRgb += mix(uWarmColor, uFlashColor, clamp(flashAtt, 0.0, 1.0)) * rimFactor * 0.62;',
      // Subtle steel-blue rim on top-back edge for razor-sharp silhouette pop against dark arches
      '  litRgb += vec3(0.32, 0.58, 0.95) * edgeRim * topLight * 0.16;',
      // Keep crisp comic black ink untouched
      '  texelColor.rgb = mix(baseRgb, litRgb, inkMask);',
      '}',
      'diffuseColor *= texelColor;',
      '#endif'
    ].join('\n');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + fragUniforms)
      .replace('#include <map_fragment>', fragLightingBlock);
  }

  function artCacheKey() {
    return 'zd_art_lit_v1';
  }

  const ArtLighting = {
    uniforms: SHARED_UNIFORMS,
    _muzzleEnergy: 0,
    _muzzleX: 0,
    _muzzleY: 0,

    // Safely upgrade any MeshBasicMaterial in-place without breaking regular levels!
    enhanceMaterial(mat) {
      if (!mat || mat._artLitEnhanced || !global.THREE) return mat;
      mat._artLitEnhanced = true;
      mat.onBeforeCompile = compileArtShader;
      mat.customProgramCacheKey = artCacheKey;
      mat.needsUpdate = true;
      return mat;
    },

    pulseMuzzle(wx, wy, strength) {
      this._muzzleX = wx;
      this._muzzleY = wy;
      this._muzzleEnergy = Math.max(this._muzzleEnergy, strength || 1.0);
    },

    disable() {
      SHARED_UNIFORMS.uArtEnabled.value = 0.0;
    },

    updateFrame(eng, dt, lamps) {
      const q = global.ArtQuality ? global.ArtQuality.get() : { shaderLevel: 2, dynamicMuzzleLight: true };
      const active = !!(eng && eng.biomeKey === 'art_test' && q.shaderLevel > 0);
      SHARED_UNIFORMS.uArtEnabled.value = active ? 1.0 : 0.0;
      if (!active) return;

      SHARED_UNIFORMS.uArtQuality.value = q.shaderLevel;
      SHARED_UNIFORMS.uCameraX.value = eng.cameraX || 0;
      SHARED_UNIFORMS.uViewH.value = eng.viewHeight || 720;
      SHARED_UNIFORMS.uGroundY.value = eng.groundY || eng.laneBottom || 600;
      SHARED_UNIFORMS.uArtTime.value = eng.time || 0;

      // Sync live muzzle-flash energy (also auto-pulses whenever eng.player.muzzleFlash > 0!)
      const p = eng.player;
      if (q.dynamicMuzzleLight && p && p.muzzleFlash > 0) {
        const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 84, muzzleY: -102 };
        const m3d = (global.SpineWebGL && global.SpineWebGL.lastHeroMuzzle) ? global.SpineWebGL.lastHeroMuzzle : null;
        this._muzzleX = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldX : (p.x + p.facing * sock.muzzleX);
        this._muzzleY = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldY : (p.y + sock.muzzleY);
        this._muzzleEnergy = Math.max(this._muzzleEnergy, 1.15);
      } else {
        this._muzzleEnergy = Math.max(0, this._muzzleEnergy - (dt || 0.016) * 9.5);
      }

      SHARED_UNIFORMS.uMuzzleLight.value.set(
        this._muzzleX,
        this._muzzleY,
        380,
        q.dynamicMuzzleLight ? this._muzzleEnergy : 0.0
      );

      // Feed 3 nearest warm wall lanterns into shader uniforms
      const L = lamps || [];
      const slots = [SHARED_UNIFORMS.uLamp0.value, SHARED_UNIFORMS.uLamp1.value, SHARED_UNIFORMS.uLamp2.value];
      for (let i = 0; i < 3; i++) {
        const lm = L[i];
        if (lm) {
          slots[i].set(lm.x, lm.y, lm.radius || 460, lm.intensity || 0.9);
        } else {
          slots[i].set(0, 0, 1, 0);
        }
      }
    }
  };

  global.ArtLighting = ArtLighting;
})(window);
