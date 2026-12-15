(function (global) {
  'use strict';

  // ============================================================================
  // ART_LIGHTING_SHADER v2 — TRUE 2.5D TANGENT-SPACE NORMAL-MAPPED COMIC SHADER
  // Non-destructive Three.js MeshBasicMaterial.onBeforeCompile enhancement:
  //   - 100% pass-through when uArtEnabled == 0 (normal levels untouched!)
  //   - Single shared compiled GLSL program ('zd_art_lit_v2') across all puppets
  //   - True 2.5D SDF Dome + Crease Normal Map per sprite (world-space rotated
  //     automatically via modelMatrix tangent basis for flipX & limb rotation!)
  //   - Directional Half-Lambert comic shading from 3 warm orange wall lanterns,
  //     the central rotating red exhaust fan, and blazing golden muzzle flashes
  //   - Metallic specular highlights (helmets, shields, weapons, chains, buckles)
  //   - True Fresnel silhouette rim-light (warm amber key rim + cool steel back rim)
  //   - Filmic comic tone/value harmonization (integrates bright sprites cleanly
  //     into the moody hand-painted industrial tunnel without looking pasted-on!)
  //   - Crevice AO + Ground Contact AO + Wet-Floor Bounce + Emissive Eyes/Visors
  // ============================================================================

  const T = global.THREE;
  const v3 = (x, y, z) => (T ? new T.Vector3(x, y, z) : { x, y, z });
  const v4 = (x, y, z, w) => (T ? new T.Vector4(x, y, z, w) : { x, y, z, w });

  // Shared frame-level uniforms updated once per frame (0 garbage allocations!)
  const SHARED_UNIFORMS = {
    uArtEnabled:  { value: 0.0 },
    uArtQuality:  { value: 2.0 },
    uCameraX:     { value: 0.0 },
    uViewH:       { value: 720.0 },
    uGroundY:     { value: 600.0 },
    uLamp0:       { value: v4(0, 0, 460, 0) },
    uLamp1:       { value: v4(0, 0, 460, 0) },
    uLamp2:       { value: v4(0, 0, 460, 0) },
    uFanLight:    { value: v4(0, 0, 420, 0) },
    uMuzzleLight: { value: v4(0, 0, 460, 0) },
    uCoolAmbient: { value: v3(0.56, 0.67, 0.86) },
    uWarmColor:   { value: v3(1.00, 0.56, 0.16) },
    uFlashColor:  { value: v3(1.00, 0.80, 0.36) },
    uRedFanColor: { value: v3(0.95, 0.20, 0.14) },
    uArtTime:     { value: 0.0 }
  };

  function makeArtCompiler(mat) {
    return function compileArtShader(shader) {
      Object.keys(SHARED_UNIFORMS).forEach((k) => {
        shader.uniforms[k] = SHARED_UNIFORMS[k];
      });
      shader.uniforms.uArtNormalMap = mat._artNormalUniform;
      shader.uniforms.uHeroLift = { value: mat._artHero ? 1 : 0 };
      shader.uniforms.uArtMetalBias = mat._artMetalUniform;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          [
            '#include <common>',
            'varying vec2 vArtScreenPos;',
            'varying vec2 vArtTanX;',
            'varying vec2 vArtTanY;'
          ].join('\n')
        )
        .replace(
          '#include <begin_vertex>',
          [
            '#include <begin_vertex>',
            'vec4 artWp = modelMatrix * vec4(transformed, 1.0);',
            'vArtScreenPos = artWp.xy;',
            'vec2 artTx = (modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xy;',
            'vec2 artTy = (modelMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xy;',
            'vArtTanX = normalize(artTx + vec2(1e-5, 0.0));',
            'vArtTanY = normalize(artTy + vec2(0.0, 1e-5));'
          ].join('\n')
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
        'uniform vec4 uFanLight;',
        'uniform vec4 uMuzzleLight;',
        'uniform vec3 uCoolAmbient;',
        'uniform vec3 uWarmColor;',
        'uniform vec3 uFlashColor;',
        'uniform vec3 uRedFanColor;',
        'uniform float uArtTime;',
        'uniform sampler2D uArtNormalMap;',
        'uniform float uArtMetalBias;',
        'uniform float uHeroLift;',
        'varying vec2 vArtScreenPos;',
        'varying vec2 vArtTanX;',
        'varying vec2 vArtTanY;'
      ].join('\n');

      const fragLightingBlock = [
        '#ifdef USE_MAP',
        'vec4 texelColor = texture2D( map, vUv );',
        'if ( uArtEnabled > 0.5 && texelColor.a > 0.04 ) {',
        '  vec3 rawRgb = texelColor.rgb;',
        '  float rawLum = dot(rawRgb, vec3(0.299, 0.587, 0.114));',
        // Keep bold comic black ink outlines pitch-black crisp (never dusty or washed out!)
        '  float inkMask = smoothstep(0.05, 0.20, rawLum);',
        // Clean vivid hand-painted base albedo (NO muddy darkening — preserve crisp artist folds, straps, vests & teeth!)
        '  vec3 gradedRgb = pow(max(rawRgb, vec3(0.001)), vec3(1.03)) * 1.02;',
        '  float gLum = dot(gradedRgb, vec3(0.299, 0.587, 0.114));',
        '  vec3 baseRgb = clamp(mix(vec3(gLum), gradedRgb, 1.08), 0.0, 1.0);',
        // Reconstruct exact 2D game world coordinate (wx right, wy down)
        '  vec2 wPos = vec2(vArtScreenPos.x + uCameraX, uViewH - vArtScreenPos.y);',
        '  float hAboveFloor = max(0.0, uGroundY - wPos.y);',
        // Sample cached 2.5D SDF Dome + Crease Normal Map + Crevice AO + Material Mask!
        '  vec4 nPack = texture2D(uArtNormalMap, vUv);',
        '  vec2 nLocXY = nPack.rg * 2.0 - 1.0;',
        '  float nLocZ = sqrt(max(0.08, 1.0 - dot(nLocXY, nLocXY)));',
        // Transform local tangent normal into exact world space (handles flipX & limb rotation!)
        '  vec2 nWorldScreen = vArtTanX * nLocXY.x + vArtTanY * nLocXY.y;',
        // Game-world normal: +X right, +Y down, +Z out toward viewer!
        '  vec3 N = normalize(vec3(nWorldScreen.x, -nWorldScreen.y, nLocZ));',
        '  float creviceAO = mix(1.0, nPack.b, uArtQuality >= 1.5 ? 0.78 : 0.42);',
        '  float matCode = nPack.a;',
        '  float isEmissive = smoothstep(0.87, 0.93, matCode);',
        '  float specMask = clamp((matCode * (1.0 - isEmissive)) + uArtMetalBias * 0.38, 0.0, 1.0);',
        // Crisp rim curvature for bright warm orange-gold silhouette wrap without flooding the middle!
        '  float fresnel = pow(clamp(1.0 - N.z, 0.0, 1.0), 2.45);',
        '  vec3 V = vec3(0.0, 0.0, 1.0);',
        // --- 1. HIGH-CONTRAST DIRECTIONAL WARM KEY LIGHT FROM 3 NEAREST WALL LANTERNS ---
        '  float warmDiff = 0.0;',
        '  float warmSpec = 0.0;',
        '  float warmRim  = 0.0;',
        '  {',
        '    vec3 d0 = vec3(uLamp0.xy - wPos, 175.0);',
        '    float dist0 = length(d0.xy);',
        '    float att0 = clamp(1.0 - dist0 / max(1.0, uLamp0.z), 0.0, 1.0);',
        '    att0 = att0 * att0 * uLamp0.w;',
        '    vec3 L0 = normalize(d0);',
        '    float hl0 = smoothstep(0.06, 0.58, dot(N, L0) * 0.76 + 0.24);',
        '    warmDiff += att0 * hl0;',
        '    warmRim  += att0 * clamp(dot(N.xy, L0.xy) * 0.72 + 0.42, 0.0, 1.0);',
        '    if (uArtQuality >= 1.5) {',
        '      vec3 H0 = normalize(L0 + V);',
        '      warmSpec += att0 * pow(max(dot(N, H0), 0.0), 16.0);',
        '    }',
        '    vec3 d1 = vec3(uLamp1.xy - wPos, 175.0);',
        '    float dist1 = length(d1.xy);',
        '    float att1 = clamp(1.0 - dist1 / max(1.0, uLamp1.z), 0.0, 1.0);',
        '    att1 = att1 * att1 * uLamp1.w;',
        '    vec3 L1 = normalize(d1);',
        '    float hl1 = smoothstep(0.06, 0.58, dot(N, L1) * 0.76 + 0.24);',
        '    warmDiff += att1 * hl1;',
        '    warmRim  += att1 * clamp(dot(N.xy, L1.xy) * 0.72 + 0.42, 0.0, 1.0);',
        '    if (uArtQuality >= 1.5) {',
        '      vec3 H1 = normalize(L1 + V);',
        '      warmSpec += att1 * pow(max(dot(N, H1), 0.0), 16.0);',
        '    }',
        '    vec3 d2 = vec3(uLamp2.xy - wPos, 175.0);',
        '    float dist2 = length(d2.xy);',
        '    float att2 = clamp(1.0 - dist2 / max(1.0, uLamp2.z), 0.0, 1.0);',
        '    att2 = att2 * att2 * uLamp2.w;',
        '    vec3 L2 = normalize(d2);',
        '    float hl2 = smoothstep(0.06, 0.58, dot(N, L2) * 0.76 + 0.24);',
        '    warmDiff += att2 * hl2;',
        '    warmRim  += att2 * clamp(dot(N.xy, L2.xy) * 0.72 + 0.42, 0.0, 1.0);',
        '  }',
        '  warmDiff = clamp(warmDiff, 0.0, 1.35);',
        '  warmRim  = clamp(warmRim,  0.0, 1.35);',
        // --- 2. SUBTLE CRIMSON BACK-SPILL FROM LIVE ROTATING RED EXHAUST FAN ---
        '  vec3 dFan = vec3(uFanLight.xy - wPos, 190.0);',
        '  float attFan = clamp(1.0 - length(dFan.xy) / max(1.0, uFanLight.z), 0.0, 1.0);',
        '  attFan = attFan * attFan * uFanLight.w;',
        '  float fanRim = attFan * clamp(dot(N.xy, normalize(dFan.xy + vec2(0.001))) * 0.58 + 0.42, 0.0, 1.0);',
        // --- 3. BLAZING DIRECTIONAL MUZZLE FLASH IMPULSE LIGHT! ---
        '  vec3 dM = vec3(uMuzzleLight.xy - wPos, 130.0);',
        '  float distM = length(dM.xy);',
        '  float attM = clamp(1.0 - distM / max(1.0, uMuzzleLight.z), 0.0, 1.0);',
        '  attM = attM * attM * uMuzzleLight.w;',
        '  vec3 LM = normalize(dM);',
        '  float hlM = smoothstep(0.06, 0.62, dot(N, LM) * 0.76 + 0.24);',
        '  float flashDiff = attM * hlM;',
        '  float flashSpec = (uArtQuality >= 1.5) ? (attM * pow(max(dot(N, normalize(LM + V)), 0.0), 14.0)) : 0.0;',
        '  float flashRim  = attM * clamp(dot(N.xy, LM.xy) * 0.75 + 0.35, 0.0, 1.0);',
        // --- 4. VERTICAL 2.5D VOLUME, GROUND CONTACT AO & WET ORANGE FLOOR REFLECTION BOUNCE ---
        '  float topGrad = smoothstep(10.0, 185.0, hAboveFloor);',
        '  float contactAO = mix(0.68, 1.0, smoothstep(0.0, 22.0, hAboveFloor));',
        // Deep cool slate-indigo ambient on the shadow side (creates true key-vs-shadow comic pop!)
        '  float upHemisphere = clamp(-N.y * 0.5 + 0.5, 0.0, 1.0);',
        '  vec3 ambCol = mix(uCoolAmbient * 0.38, uCoolAmbient * 0.62, upHemisphere * 0.62 + topGrad * 0.38);',
        // Rich warm amber bounce reflecting UP off the wet glowing floor onto boots, kneepads & lower arms!
        '  float downFace = clamp(N.y * 0.72 + 0.28, 0.0, 1.0);',
        '  float floorBounce = (1.0 - smoothstep(2.0, 108.0, hAboveFloor)) * downFace * (0.24 + warmDiff * 0.32 + flashDiff * 0.58);',
        // --- 5. CRISP HIGH-CONTRAST PAINTERLY LIGHTING WITH HIGH-KNEE TONEMAP (ZERO MUDDINESS, ZERO BLOWOUT!) ---
        '  vec3 lightCol = ambCol;',
        '  lightCol += mix(vec3(1.0, 0.84, 0.62), uWarmColor, 0.58) * (warmDiff * 0.86);',
        '  lightCol += uWarmColor * floorBounce;',
        '  lightCol += uRedFanColor * (attFan * 0.24);',
        '  lightCol += uFlashColor * (flashDiff * 1.16);',
        '  vec3 litRgb = baseRgb * lightCol * contactAO * creviceAO;',
        // Gleaming metallic & wet specular highlights on hardhats, weapons, belt buckles & shields!
        '  vec3 specCol = mix(vec3(1.0, 0.90, 0.68), uWarmColor, 0.45) * (warmSpec * 0.58) + uFlashColor * (flashSpec * 0.88);',
        '  litRgb += specCol * specMask * (0.35 + 0.65 * gLum);',
        // Razor-crisp warm golden-orange Fresnel rim on outer contours facing lanterns & gunfire!
        '  float rimVis = fresnel * smoothstep(0.06, 0.34, rawLum);',
        '  litRgb += uWarmColor * rimVis * (0.24 + warmRim * 0.68);',
        '  litRgb += uFlashColor * rimVis * (flashRim * 0.92);',
        '  litRgb += uRedFanColor * rimVis * (fanRim * 0.34);',
        '  litRgb += vec3(0.32, 0.60, 0.96) * rimVis * upHemisphere * 0.22;',
        '  litRgb += uHeroLift * (baseRgb * vec3(0.23,0.22,0.21) + vec3(0.23,0.49,0.56) * rimVis * 0.72);',
        // High-knee filmic highlight shoulder above 0.86: preserves bright luminous highlights WITHOUT clipping white!
        '  vec3 over = max(litRgb - vec3(0.86), vec3(0.0));',
        '  litRgb = min(litRgb, vec3(0.86)) + over / (vec3(1.0) + over * 1.75);',
        // Vivid self-luminous zombie yellow eyes & blazing enraged fire eyes!
        '  litRgb = mix(litRgb, max(litRgb, rawRgb * 1.08), isEmissive * 0.86);',
        // Preserve razor-crisp pitch-black comic ink outlines untouched!
        '  texelColor.rgb = mix(rawRgb * 0.48, litRgb, inkMask);',
        '}',
        'diffuseColor *= texelColor;',
        '#endif'
      ].join('\n');

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + fragUniforms)
        .replace('#include <map_fragment>', fragLightingBlock);
    };
  }

  function artCacheKey() {
    return 'zd_art_lit_v2';
  }

  const ArtLighting = {
    uniforms: SHARED_UNIFORMS,
    _muzzleEnergy: 0,
    _muzzleX: 0,
    _muzzleY: 0,

    // Safely upgrade any MeshBasicMaterial in-place without blocking main thread with sync getImageData!
    enhanceMaterial(mat, isMetalBias) {
      if (!mat || mat._artLitEnhanced || !global.THREE) return mat;
      mat._artLitEnhanced = true;
      const flatN = (global.ArtCharMaterials && global.ArtCharMaterials.getFlatNormalTex)
        ? global.ArtCharMaterials.getFlatNormalTex()
        : null;
      const cachedN = (mat.map && global.ArtCharMaterials && global.ArtCharMaterials.getCachedNormalTex)
        ? global.ArtCharMaterials.getCachedNormalTex(mat.map)
        : null;
      mat._artNormalUniform = { value: cachedN || flatN };
      mat._artMetalUniform  = { value: isMetalBias ? 1.0 : 0.0 };
      mat.onBeforeCompile = makeArtCompiler(mat);
      mat.customProgramCacheKey = artCacheKey;
      mat.needsUpdate = true;
      if (!cachedN && mat.map && global.ArtCharMaterials && global.ArtCharMaterials.queueNormalFor) {
        global.ArtCharMaterials.queueNormalFor(mat, mat.map, !!isMetalBias);
      }
      return mat;
    },

    setMaterialNormalTex(mat, nTex, metalBias) {
      if (!mat) return;
      if (!mat._artLitEnhanced) this.enhanceMaterial(mat, !!metalBias);
      if (mat._artNormalUniform && nTex) mat._artNormalUniform.value = nTex;
      if (mat._artMetalUniform && metalBias !== undefined) mat._artMetalUniform.value = metalBias;
    },

    pulseMuzzle(wx, wy, strength) {
      this._muzzleX = wx;
      this._muzzleY = wy;
      this._muzzleEnergy = Math.max(this._muzzleEnergy, strength || 1.15);
    },

    disable() {
      SHARED_UNIFORMS.uArtEnabled.value = 0.0;
    },

    updateFrame(eng, dt, lamps, fanInfo) {
      const q = global.ArtQuality ? global.ArtQuality.get() : { shaderLevel: 2, dynamicMuzzleLight: true };
      const remOn = !!(global.ArtRemaster ? global.ArtRemaster.isActive(eng) : (eng && eng.biomeKey === 'art_test'));
      const active = !!(eng && (eng.biomeKey === 'art_test' || remOn) && q.shaderLevel > 0);
      SHARED_UNIFORMS.uArtEnabled.value = active ? 1.0 : 0.0;
      if (!active) return;

      SHARED_UNIFORMS.uArtQuality.value = q.shaderLevel;
      SHARED_UNIFORMS.uCameraX.value = eng.cameraX || 0;
      SHARED_UNIFORMS.uViewH.value = eng.viewHeight || 720;
      SHARED_UNIFORMS.uGroundY.value = eng.groundY || eng.laneBottom || 600;
      SHARED_UNIFORMS.uArtTime.value = eng.time || 0;

      // Sync live muzzle-flash energy (wider 460px reach so gunfire lights both Hero AND front Zombies!)
      const p = eng.player;
      if (q.dynamicMuzzleLight && p && p.muzzleFlash > 0) {
        const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 84, muzzleY: -102 };
        const m3d = (global.SpineWebGL && global.SpineWebGL.lastHeroMuzzle) ? global.SpineWebGL.lastHeroMuzzle : null;
        this._muzzleX = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldX : (p.x + p.facing * sock.muzzleX);
        this._muzzleY = (m3d && Math.abs((m3d.heroX || 0) - p.x) < 90) ? m3d.worldY : (p.y + sock.muzzleY);
        this._muzzleEnergy = Math.max(this._muzzleEnergy, 1.32);
      } else {
        this._muzzleEnergy = Math.max(0, this._muzzleEnergy - (dt || 0.016) * 8.2);
      }

      SHARED_UNIFORMS.uMuzzleLight.value.set(
        this._muzzleX,
        this._muzzleY,
        460,
        q.dynamicMuzzleLight ? this._muzzleEnergy : 0.0
      );

      // Feed nearest live rotating red exhaust fan spill into shader!
      if (fanInfo) {
        SHARED_UNIFORMS.uFanLight.value.set(fanInfo.x, fanInfo.y, fanInfo.radius || 440, fanInfo.intensity || 0.85);
      } else {
        SHARED_UNIFORMS.uFanLight.value.set(0, 0, 1, 0);
      }

      // Feed 3 nearest warm orange wall lanterns into shader uniforms
      const L = lamps || [];
      const slots = [SHARED_UNIFORMS.uLamp0.value, SHARED_UNIFORMS.uLamp1.value, SHARED_UNIFORMS.uLamp2.value];
      for (let i = 0; i < 3; i++) {
        const lm = L[i];
        if (lm) {
          slots[i].set(lm.x, lm.y, lm.radius || 480, lm.intensity || 0.92);
        } else {
          slots[i].set(0, 0, 1, 0);
        }
      }
    }
  };

  global.ArtLighting = ArtLighting;
})(window);
