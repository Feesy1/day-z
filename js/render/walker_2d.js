(function(global){
  'use strict';
  const T = global.THREE;
  // Source rectangle in the WebP, then world rectangle relative to the
  // ground pivot at a reference standing height of 146. No body part seams.
  const cells = {
    arm0: [6, 882, 223, 329, -54.77, -147.75, 100.75, 148.75],
    arm1: [1067, 1264, 193, 320, -52.68, -143.75, 87.5, 144.75],
    arm2: [679, 1224, 157, 328, -46.82, -147.25, 71, 148.25],
    arm3: [6, 1223, 232, 328, -55.5, -147.5, 105, 148.5],
    arm4: [848, 1264, 207, 324, -54.78, -145.5, 93.75, 146.5],
    arm5: [737, 878, 157, 334, -47.93, -150.25, 71, 151.25],
    crawlGrab: [1642, 1597, 392, 170, -88.48, -75.04, 175.84, 76.16],
    crawlIn: [1272, 1594, 358, 174, -75.6, -77, 160.72, 78.12],
    crawlOut: [723, 1772, 386, 150, -80.36, -66.08, 173.04, 67.2],
    down: [250, 1233, 283, 327, -70.63, -126.71, 110.39, 127.9],
    grab: [290, 880, 377, 341, -92.59, -132.05, 147.19, 133.24],
    idle: [1707, 876, 239, 380, -56.98, -147.19, 93.18, 148.37],
    limp0: [1272, 1269, 175, 313, -48.75, -148.25, 83.5, 149.25],
    limp1: [545, 1564, 166, 306, -44.75, -144.5, 79, 145.5],
    limp2: [6, 1563, 155, 310, -32.75, -146.5, 73.75, 147.5],
    limp3: [1459, 1269, 211, 311, -68.5, -147.25, 100.25, 148.25],
    limp4: [173, 1572, 186, 305, -52.5, -144.25, 88.5, 145.25],
    limp5: [1707, 1268, 179, 317, -37.25, -149.75, 85.25, 150.75],
    recoil: [975, 877, 302, 375, -47.48, -145.11, 118.11, 146.3],
    rest: [723, 1600, 466, 160, -90.8, -61.13, 182.2, 62.32],
    restArm: [1642, 1779, 387, 141, -86.52, -62.16, 173.6, 63.28],
    restNeck: [1121, 1780, 283, 83, -59.77, -36.55, 126.85, 37.41],
    restTorn: [1121, 1875, 280, 70, -57.51, -30.46, 125.46, 31.31],
    walk0: [1477, 441, 288, 423, -55, -147, 100.75, 148],
    walk1: [452, 447, 273, 421, -55, -146.25, 95.5, 147.25],
    walk2: [1786, 6, 254, 423, -53.25, -146.75, 88.75, 147.75],
    walk3: [1205, 442, 220, 423, -51.25, -146.75, 76.75, 147.75],
    walk4: [985, 6, 208, 425, -47.25, -147.75, 72.75, 148.75],
    walk5: [6, 6, 210, 433, -48, -150.25, 73.5, 151.5],
    walk6: [452, 6, 279, 429, -53.75, -149, 97.5, 150],
    walk7: [1477, 6, 297, 423, -55.25, -146.75, 104, 148],
    walk8: [6, 451, 272, 419, -52.5, -145.5, 95.25, 146.5],
    walk9: [1777, 441, 254, 423, -54, -146.75, 88.75, 147.75],
    walk10: [743, 443, 220, 423, -52, -146.75, 76.75, 147.75],
    walk11: [743, 6, 230, 425, -47.25, -147.75, 80.5, 148.75],
    walk12: [228, 6, 212, 432, -48.75, -150, 74, 151],
    walk13: [1205, 6, 260, 424, -57.25, -147.25, 91, 148.25],
    wind: [1437, 876, 258, 381, -53.41, -147.78, 100.6, 148.97]
  };
  const walkFrames = [
    'walk0','walk1','walk2','walk3','walk4','walk5','walk6',
    'walk7','walk8','walk9','walk10','walk11','walk12','walk13'
  ];
  // Exposure lengths of the approved two-step loop. Drive it by distance
  // so slows, pause and changes in movement speed do not cause moonwalking.
  const exposureEndMs = [80,150,230,310,390,470,530,610,680,760,840,920,1000,1060];
  const stride = 128 * 1.06;
  const tau = 2 * Math.PI;
  const wounded = ['arm0','arm1','arm2','arm3','arm4','arm5'];
  const hobble = ['limp0','limp1','limp2','limp4'];

  function paintedMaterial(map) {
    const m=new T.MeshBasicMaterial({map, transparent:true, depthWrite:false,
      depthTest:false, alphaTest:.02, side:T.FrontSide});
    const frame=global.ArtLighting?.uniforms;
    if(!frame)return m;
    m.customProgramCacheKey=()=>'walker_ink_v69';
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,frame);
      shader.vertexShader=`
        uniform float uArtEnabled,uCameraX,uViewH,uGroundY;
        uniform vec4 uLamp0,uLamp1,uLamp2,uFanLight,uMuzzleLight;
        varying vec3 vPaint;
        float falloff(vec2 p,vec4 light) {
          float d=max(0.0,1.0-length(p-light.xy)/max(1.0,light.z));
          return d*d*light.w;
        }
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 pos=(modelMatrix*vec4(transformed,1.0)).xy;
        vec2 p=vec2(pos.x+uCameraX,uViewH-pos.y);
        float warm=falloff(p,uLamp0)+falloff(p,uLamp1)+falloff(p,uLamp2);
        float flash=falloff(p,uMuzzleLight);
        float floorFill=smoothstep(0.0,120.0,uGroundY-p.y);
        vec3 ambient=mix(vec3(.58,.58,.68),vec3(.82,.83,.94),floorFill);
        vec3 fill=ambient+vec3(.74,.37,.11)*warm+vec3(.95,.62,.29)*flash
             +vec3(.32,.08,.04)*falloff(p,uFanLight);
        vPaint=mix(vec3(1.),fill,uArtEnabled);
      `);
      shader.fragmentShader='varying vec3 vPaint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float highlight=smoothstep(.55,.93,max(diffuseColor.r,diffuseColor.g));
        diffuseColor.rgb*=mix(vPaint,mix(vPaint,vec3(1.0),.78),highlight);
      `);
    };
    return m;
  }

  // A single, shared, immutable quad per drawing. The CPU fallback uses
  // its source rectangle, while the GPU reads the corresponding UVs.
  function buildAtlas(img, makeTex, makeWhiteFlashMat) {
    const map = makeTex(img,1536);
    const w = img.naturalWidth, h = img.naturalHeight;
    const rx = map.image.width / w, ry = map.image.height / h;
    const frames = {};
    for (const [name,[x,y,cw,ch,left,top,width,height]] of Object.entries(cells)) {
      const geo = new T.PlaneGeometry(width,height);
      geo.translate(left + width/2, -top - height/2, 0);
      const uv = geo.attributes.uv;
      uv.setXY(0, x/w, 1-y/h);
      uv.setXY(1, (x+cw)/w, 1-y/h);
      uv.setXY(2, x/w, 1-(y+ch)/h);
      uv.setXY(3, (x+cw)/w, 1-(y+ch)/h);
      geo.userData.sourceRect = [x*rx,y*ry,cw*rx,ch*ry];
      geo.name = name;
      frames[name] = geo;
    }
    const flash = makeWhiteFlashMat(map);
    flash.side = T.FrontSide;
    return { frames, mat:paintedMaterial(map), flash };
  }

  function load(makeTex, makeWhiteFlashMat) {
    return new Promise(resolve => {
      const img = new Image();
      // Leave the standard rig available on browsers without WebP.
      img.onerror = () => resolve(null);
      img.onload = () => {
        if (img.naturalWidth !== 2048 || img.naturalHeight !== 1952) return resolve(null);
        resolve(buildAtlas(img, makeTex, makeWhiteFlashMat));
      };
      img.src = './assets/art_ref/ref_walker/worker.webp?v=v69';
    });
  }

  function walk(o, scale) {
    let t = o.walkDistance == null ? (o.stridePhase || 0)/tau
      : o.walkDistance/(stride*scale) + (o.phaseSeed || 0)/tau;
    t -= Math.floor(t);
    if (o.legCrippled) return hobble[Math.floor(t*hobble.length)];
    if (o.armLost) return wounded[Math.floor(t*wounded.length)];
    const ms = t * exposureEndMs[exposureEndMs.length-1];
    let i = 0;
    while (ms >= exposureEndMs[i]) i++;
    return walkFrames[i];
  }

  function queue(puppet, sp, o, height) {
    const art = puppet._worker;
    const rec = puppet._acquire('worker', () => {
      const root = new T.Mesh(art.frames.idle,art.mat);
      root.frustumCulled = false;
      return { root };
    });
    if (!rec) return;
    const root = rec.root, scale = height/146;
    const moving = (o.moveBlend ?? (o.moving ? 1 : 0)) > .2;
    const hit = Math.min(1, o.flinch || 0);
    const seed = o.phaseSeed || 0;
    const idle = o.legCrippled ? 'limp1' : o.armLost ? 'arm2' : 'idle';
    let dir = o.flipX || 1, frame = idle, dx = 0, dy = 0, angle = 0;

    if (o.fall != null) {
      // The hit can come from either side. Use the same support point as
      // the body rotates onto the ground, including the last bounce.
      const f = Math.max(0,Math.min(1,o.fall)), push = o.fallDir || dir;
      if (!o.isCrawler && !o.headless && f < .17) {
        frame = o.legCrippled ? 'limp5' : o.armLost ? 'arm0' : 'recoil';
        angle = -push * f * 2.45;
        dy = Math.abs(Math.sin(angle)) * 30;
      } else {
        frame = o.headless ? (o.armLost ? 'restTorn' : 'restNeck') :
          (o.armLost || o.isCrawler ? 'restArm' : 'rest');
        const turn = o.isCrawler ? 0 : (1-f) * 1.3;
        const radius = o.headless ? 51 : 71;
        dir = o.isCrawler ? dir : -push;
        angle = push * turn;
        dy = radius * Math.sin(turn);
        dx = o.isCrawler ? 0 : push * (radius * Math.cos(turn) - 25*f);
      }
    } else if (o.isCrawler) {
      const reach = Math.cos(o.crawlPhase || 0);
      frame = o.attackLunge > 0 && o.attackLunge < .7 ? 'crawlGrab' :
        moving && reach > 0 ? 'crawlOut' : 'crawlIn';
      dx = dir * (moving ? -3*reach : 0);
      const landing = (o.fallToCrawl || 0)/.42;
      dy = 16*landing;
      angle = -dir * .22*landing;
    } else if (o.attackLunge > 0) {
      // Combat resolves the hit at 58% of the swing. Hold the full reach
      // across that point for both the ordinary and slowed animation.
      const t = 1-o.attackLunge;
      const wind = t < .45, grab = t >= .45 && t < .75;
      if (o.legCrippled) frame = wind ? 'limp1' : grab ? 'limp3' : 'limp4';
      else if (o.armLost) frame = wind ? 'arm2' : grab ? 'arm3' : 'arm4';
      else frame = wind ? 'wind' : grab ? 'grab' : 'down';
      const reach = Math.max(0,1-Math.abs(t-.58)/.28);
      dx = dir * (wind ? 3 : -reach*(o.armLost ? 17 : 5));
      angle = dir * (wind ? -.05*Math.sin(t*6.98) : .04*reach);
    } else {
      if (moving) frame = walk(o,scale);
      else angle = dir * .012 * Math.sin((o.time || 0)*2.6+seed);
      if (hit > .48) frame = o.legCrippled ? 'limp5' : o.armLost ? 'arm2' : 'recoil';
      const push = o.hitDir || dir;
      angle -= push * hit * .095;
      dx += push * hit * 5;
    }
    root.geometry = art.frames[frame];
    root.material = o.useWhite ? art.flash : art.mat;
    root.renderOrder = (o.zOrder !== undefined ? 100+o.zOrder : 120+(++sp._drawSeq))*30;
    root.position.set(o.x-(sp._cameraX||0)+dx*scale,
      sp.viewH-o.y+(dy-(o.riseFrac||0)*130)*scale,0);
    root.rotation.z = angle-(o.launchRot||0);
    root.scale.set(dir*scale,scale,1);
  }

  global.Walker2D = {load, queue};
})(window);
