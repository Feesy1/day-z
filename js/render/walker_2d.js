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
    rest: [1067, 1596, 466, 160, -90.8, -61.13, 182.2, 62.32],
    restArm: [1545, 1597, 387, 141, -86.52, -62.16, 173.6, 63.28],
    restNeck: [723, 1600, 283, 83, -59.77, -36.55, 126.85, 37.41],
    restTorn: [723, 1695, 280, 70, -57.51, -30.46, 125.46, 31.31],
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
  function buildAtlas(img, makeTex, makeWhiteFlashMat, sheet=cells, cap=1536) {
    const map = makeTex(img,cap);
    const w = img.naturalWidth, h = img.naturalHeight;
    const rx = map.image.width / w, ry = map.image.height / h;
    const frames = {};
    for (const [name,[x,y,cw,ch,left,top,width,height]] of Object.entries(sheet)) {
      const geo = new T.PlaneGeometry(width,height);
      geo.translate(left + width/2, -top - height/2, 0);
      const uv = geo.attributes.uv;
      uv.setXY(0, x/w, 1-y/h);
      uv.setXY(1, (x+cw)/w, 1-y/h);
      uv.setXY(2, x/w, 1-(y+ch)/h);
      uv.setXY(3, (x+cw)/w, 1-(y+ch)/h);
      geo.userData.sourceRect = [x*rx,y*ry,cw*rx,ch*ry];
      geo.name = name;
      // Register each pose once in atlas space. Every instance then has
      // identical scale and an invariant world-space sole pivot.
      if (sheet === cells && name.startsWith('walk')) {
        const j = walkFrames.indexOf(name);
        const phase = (exposureEndMs[j] - 36) * tau / 1060;
        const eyeH = 112.8 - 1.65*Math.cos(2*phase-1.42);
        const s = Math.min(1.026,Math.max(.976,eyeH*4/workerY[j]));
        geo.scale(s,s,1);
        geo.translate(-workerX[j]*s*.25,0,0);
      }
      frames[name] = geo;
    }
    const flash = makeWhiteFlashMat(map);
    flash.side = T.FrontSide;
    return { frames, mat:paintedMaterial(map), flash };
  }

  // Load the current cast before play. Other pages are fetched on demand,
  // with the existing skeleton available if a texture is unavailable.
  const atlases = Object.create(null);
  const pending = Object.create(null);
  let textureFactory, impactFactory;
  // Neck contours in the idle drawing, normalised to its texture rectangle.
  // This small independent physics sprite must match the painted face even
  // if the fallback puppet has a different hair colour or wears a helmet.
  const necks = {
    runner: [[0,.49],[.28,.45],[.42,.414],[.49,.348],[.545,.31],[.59,.29],[.72,.23],[1,.23]],
    leaper: [[0,.47],[.31,.437],[.47,.375],[.529,.317],[.605,.30],[.67,.24],[1,.24]],
    scientist: [[0,.47],[.29,.452],[.47,.415],[.61,.365],[.64,.315],[.72,.284],[.8,.24],[1,.24]],
    bucket: [[0,.45],[.27,.425],[.42,.39],[.49,.35],[.536,.302],[.62,.29],[.70,.242],[1,.24]],
    exploder: [[0,.48],[.28,.476],[.405,.44],[.495,.345],[.58,.325],[.64,.275],[1,.267]]
  };
  function makeHead(key, img, layout) {
    const contour = necks[key];
    if (!contour) return null;
    const [x,y,w,h,,,dw,dh] = key === 'bucket' ? layout.bidle : layout.idle;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = Math.ceil(h*contour[0][1]);
    const g = c.getContext('2d');
    g.beginPath();
    g.moveTo(0,0);
    for (const [u,v] of contour) g.lineTo(u*w,v*h);
    g.lineTo(w,0);
    g.clip();
    g.drawImage(img,x,y,w,c.height,0,0,w,c.height);
    const geo = new T.PlaneGeometry(dw,dh*c.height/h);
    // Rotate about the skull instead of the centre of any transparent margin.
    const cx = key === 'scientist' ? .4 : key === 'bucket' ? .33 : .31;
    geo.translate((.5-cx)*dw,0,0);
    return {geo, mat:paintedMaterial(textureFactory(c,160)),rx:27,ry:29};
  }
  function queueHead(puppet,sp,rig,x,y,flip,rot,floorY) {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const head = atlases[key]?.head;
    if (!head) return false;
    const rec = puppet._acquire('ink_head_'+key, () => {
      const root = new T.Mesh(head.geo,head.mat);
      root.frustumCulled = false;
      return {root};
    });
    if (!rec) return false;
    const root = rec.root, a = rot || 0;
    if (Number.isFinite(floorY)) y = Math.min(y,floorY-Math.hypot(head.rx*Math.sin(a),head.ry*Math.cos(a)));
    root.renderOrder = (500+(++sp._drawSeq))*30;
    root.position.set(x-(sp._cameraX||0),sp.viewH-y,0);
    root.scale.set(flip||1,1,1);
    root.rotation.z = -a;
    return true;
  }
  function page(key) {
    if (pending[key]) return pending[key];
    const main = key === 'worker';
    const layout = main ? cells : global.InkFrames[key];
    if (!layout) return null;
    return pending[key] = new Promise(resolve => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        if (Object.values(layout).some(([x,y,w,h]) =>
          x + w > img.naturalWidth || y + h > img.naturalHeight)) return resolve(null);
        const limit = main ? 1536 : key === 'runner' ? 1024 : 896;
        atlases[key] = buildAtlas(img, textureFactory, impactFactory, layout, limit);
        atlases[key].head = makeHead(key,img,layout);
        resolve(atlases[key]);
      };
      img.src = main ? './assets/art_ref/ref_walker/worker.webp?v=v75'
        : './assets/art_ref/ink/' + key + '.webp?v=v75';
    });
  }

  function prefetch(types) {
    const pages = [];
    for (const key of types) if (global.InkFrames[key]) pages.push(page(key));
    return Promise.all(pages);
  }
  async function load(makeTex, makeWhiteFlashMat, critical={}) {
    textureFactory = makeTex;
    impactFactory = makeWhiteFlashMat;
    await Promise.all([page('worker'),page('runner'),prefetch(Object.keys(critical))]);
    return atlases.worker;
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

  // Primary eye relative to the sole pivot in each of the 14 hand-drawn cels.
  // Register the drawings to a smooth, narrow two-step arc. The shoe and the
  // silhouette remain a single illustration. Never dissolve two outlines.
  const workerX = [-78,-80,-81,-76,-68,-66,-81,-80,-82,-84,-79,-69,-67,-74];
  const workerY = [447,444,436,447,464,469,445,449,443,437,447,461,469,457];
  const cycleLength = {runner:146, leaper:154, scientist:122, bucket:115, exploder:139};
  const bareStride = [0,5,1,2,6,3,4,1,2,6,7,3];
  function queue(puppet, sp, o, height, rig='walker') {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const worker = key === 'walker';
    if (!worker && !global.InkFrames[key]) return false;
    const art = worker ? puppet._worker : atlases[key];
    if (!art) { page(key); return false; }
    const rec = puppet._acquire(worker ? 'worker' : 'ink_' + key, () => {
      const root = new T.Mesh(art.frames.idle, art.mat);
      root.frustumCulled = false;
      return { root };
    });
    if (!rec) return false;
    const root = rec.root, scale = height / 146;
    const moving = (o.moveBlend ?? (o.moving ? 1 : 0)) > .2;
    const hit = Math.min(1, o.flinch || 0);
    const seed = o.phaseSeed || 0;
    const bare = key === 'bucket' && o.hasArmor === false;
    const idle = worker && o.legCrippled ? 'limp1' : worker && o.armLost ? 'arm2' : 'idle';
    let dir = o.flipX || 1, frame = idle, dx = 0, dy = 0, angle = 0;

    if (o.fall != null) {
      const f = Math.max(0, Math.min(1, o.fall)), push = o.fallDir || dir;
      if (!o.headless && f < .17) {
        frame = worker && o.legCrippled ? 'limp5' : worker && o.armLost ? 'arm2' : bare ? 'brecoil' : 'recoil';
        angle = -push * f * 2.45;
        dy = Math.abs(Math.sin(angle)) * 30;
      } else {
        frame = worker ? (o.headless ? (o.armLost ? 'restTorn' : 'restNeck') :
          (o.armLost ? 'restArm' : 'rest')) : o.headless ? 'neck' : 'rest';
        const turn = (1-f) * 1.3;
        const radius = o.headless ? 51 : 71;
        dir = -push;
        angle = push * turn;
        dy = radius * Math.sin(turn);
        dx = push * (radius * Math.cos(turn) - 25*f);
      }
    } else if (o.jumpZ > 6 && key === 'leaper') {
      frame = 'grab';
      angle = dir * .07;
    } else if (o.attackLunge > 0 || o.crouchPose) {
      const t = o.attackLunge > 0 ? 1-o.attackLunge : 0;
      const wind = t < .41, grab = t >= .41 && t < .76;
      if (worker && o.legCrippled) frame = wind ? 'limp1' : grab ? 'limp3' : 'limp4';
      else if (worker && o.armLost) frame = wind ? 'arm0' : grab ? 'arm3' : 'arm4';
      else frame = wind ? 'wind' : grab ? 'grab' : worker ? 'down' : 'idle';
      if (bare) frame = 'b'+frame;
      const reach = Math.max(0,1-Math.abs(t-.58)/.28);
      dx = dir * (wind ? 3 : -reach*(o.armLost ? 17 : 5));
      angle = dir * (wind ? -.05*Math.sin(t*6.98) : .04*reach);
    } else {
      if (moving) {
        if (worker) {
          frame = walk(o, scale);
          if (!o.armLost && !o.legCrippled) {
            const phase = o.walkDistance == null ? o.stridePhase || 0 :
              o.walkDistance/(stride*scale)*tau + seed;
            dx = dir*(-19.4 - 1.05*Math.cos(phase*2-1.4));
          }
        } else {
          const phase = (o.walkDistance || 0)/(scale*cycleLength[key])+seed/tau;
          const i = Math.floor((phase-Math.floor(phase))*12);
          frame = bare ? 'b'+bareStride[i] : 'w'+i;
          if (o.legCrippled) angle += dir*.042*Math.sin(phase*tau);
        }
      } else {
        angle = dir*.009*Math.sin((o.time || 0)*2.6+seed);
        if (bare) frame = 'bidle';
      }
      // A light round pushes the current stride. Reserve the full pose for
      // heavy stagger, with a damped recovery instead of an instant reset.
      const push = o.hitDir || dir;
      if (hit > .76) {
        frame = worker && o.legCrippled ? 'limp5' : worker && o.armLost ? 'arm2' : bare ? 'brecoil' : 'recoil';
        dy = 0;
        dx = 0;
      }
      const kick = hit*(2-hit);
      angle -= push * kick * .094;
      dx += push * kick * 5;
    }
    root.geometry = art.frames[frame];
    root.material = o.useWhite ? art.flash : art.mat;
    root.renderOrder = (o.zOrder !== undefined ? 100+o.zOrder : 120+(++sp._drawSeq))*30;
    root.position.set(o.x-(sp._cameraX||0)+dx*scale,
      sp.viewH-o.y+(dy-(o.riseFrac||0)*130)*scale,0);
    root.rotation.z = angle-(o.launchRot||0)-(o.backflipRot||0);
    root.scale.set(dir*scale,scale,1);
    return true;
  }
  global.Walker2D = {load, queue, queueHead, prefetch};
})(window);
