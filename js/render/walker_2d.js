(function (global) {
  'use strict';
  const T = global.THREE;
  // The field sheet keeps the two original worker cells at full density.
  const cells=global.WorkerFrames;
  function paintedMaterial(map, color = 0xffffff) {
    const m = new T.MeshBasicMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      alphaTest: 0.02,
      side: T.FrontSide,
    });
    const frame = global.ArtLighting?.uniforms;
    if (!frame) return m;
    m.customProgramCacheKey = () => 'walker_ink_v69';
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, frame);
      shader.vertexShader =
        `
        uniform float uArtEnabled,uCameraX,uViewH,uGroundY;
        uniform vec4 uLamp0,uLamp1,uLamp2,uFanLight,uMuzzleLight;
        varying vec3 vPaint;
        float falloff(vec2 p,vec4 light) {
          float d=max(0.0,1.0-length(p-light.xy)/max(1.0,light.z));
          return d*d*light.w;
        }
      ` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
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
      `
        );
      shader.fragmentShader =
        'varying vec3 vPaint;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        float highlight=smoothstep(.55,.93,max(diffuseColor.r,diffuseColor.g));
        diffuseColor.rgb*=mix(vPaint,mix(vPaint,vec3(1.0),.78),highlight);
      `
        );
    };
    return m;
  }

  // Keep the approved face and ground reference from the first walking pose.
  // The other drawings remain untouched in the same source WebP.
  // prettier-ignore
  const registration = {
    worker: {"x":-20,"bob":1.75,"source":1,"cut":[-38,32,-8,32,1,29,10,25,17,17,21,10,31,9,38,5],"eyes":[[-21.1,107.6],[-20.1,112.2]]},
    runner: {"x":-25,"bob":2.35,"cut":[-40,31,-5,31,4,28,12,23,17,15,20,7,26,6,36,3],"eyes":[[-19.9,109.8],[-27,109.4]]},
    leaper: {"x":-24,"bob":2.1,"cut":[-40,30,-5,30,6,25,15,19,21,12,26,9,30,5,37,2,52,1],"eyes":[[-19.1,108.6],[-26.1,109]]},
    scientist: {"x":-32,"bob":1.7,"cut":[-20,25,16,24,24,21,31,17,37,9,41,0,50,0,58,-2],"eyes":[[-27.1,101.4],[-34,100.8]]},
    bucket: {"x":-20,"bob":1.45,"cut":[-40,34,-8,34,4,31,13,26,19,17,21,12,28,11,35,6],"eyes":[[-15,111],[-22.1,110.5]]},
    exploder: {"x":-21,"bob":1.35,"cut":[-36,32,-4,32,6,29,15,23,20,14,23,10,29,8,35,5],"eyes":[[-16,107.8],[-23,107.6]]},
    bare: {"x":-20,"bob":1.45,"cut":[-33,34,-7,34,3,32,14,26,20,14,26,12,33,8],"eyes":[[-15,111.2],[-22.1,112]]}
  };

  const atlases = Object.create(null);
  const pending = Object.create(null);
  let textureFactory, impactFactory;
  // Neck contours in the idle drawing, normalised to its texture rectangle.
  // This small independent physics sprite must match the painted face even
  // if the fallback puppet has a different hair colour or wears a helmet.
  const necks = {
    runner: [
      [0, 0.49],
      [0.28, 0.45],
      [0.42, 0.414],
      [0.49, 0.348],
      [0.545, 0.31],
      [0.59, 0.29],
      [0.72, 0.23],
      [1, 0.23],
    ],
    leaper: [
      [0, 0.47],
      [0.31, 0.437],
      [0.47, 0.375],
      [0.529, 0.317],
      [0.605, 0.3],
      [0.67, 0.24],
      [1, 0.24],
    ],
    scientist: [
      [0, 0.47],
      [0.29, 0.452],
      [0.47, 0.415],
      [0.61, 0.365],
      [0.64, 0.315],
      [0.72, 0.284],
      [0.8, 0.24],
      [1, 0.24],
    ],
    bucket: [
      [0, 0.45],
      [0.27, 0.425],
      [0.42, 0.39],
      [0.49, 0.35],
      [0.536, 0.302],
      [0.62, 0.29],
      [0.7, 0.242],
      [1, 0.24],
    ],
    exploder: [
      [0, 0.48],
      [0.28, 0.476],
      [0.405, 0.44],
      [0.495, 0.345],
      [0.58, 0.325],
      [0.64, 0.275],
      [1, 0.267],
    ],
  };
  function cutFragment(rig,part) {
    // All cutouts use the same local origin, silhouette and paint as the
    // animated actor. A shoe follows the shin on its first free rotation.
    const leg=rig.legs[1];
    const parts=part==='head' ? [['head',0,0]]
      : part==='arm' ? [['sleeve1',0,0]]
      : [['shin1',0,0],['shoe1',-leg.b*Math.sin(leg.lower),leg.b*Math.cos(leg.lower)]];
    if(part==='head' && rig.chin)parts.push(['jaw',...rig.chin]);
    let x0=Infinity, y0=Infinity, x1=-Infinity, y1=-Infinity;
    for (const [k,x,y] of parts) {
      const p=rig.pieces[k];
      x0=Math.min(x0,p.x0+x);y0=Math.min(y0,p.y0+y);
      x1=Math.max(x1,p.x1+x);y1=Math.max(y1,p.y1+y);
    }
    const w=x1-x0,h=y1-y0,c=document.createElement('canvas'),p0=rig.pieces[parts[0][0]];
    const cx=(x0+x1)/2,cy=(y0+y1)/2,edge=[];
    c.width=Math.round(w*p0.w/(p0.x1-p0.x0));
    c.height=Math.round(h*p0.h/(p0.y1-p0.y0));
    const g=c.getContext('2d');
    g.scale(c.width/w,c.height/h);
    for (const [k,x,y] of parts) {
      const p=rig.pieces[k];
      g.drawImage(rig.page,p.u,p.v,p.w,p.h,p.x0+x-x0,p.y0+y-y0,p.x1-p.x0,p.y1-p.y0);
      for(let j=0;j<p.edge.length;j+=2)edge.push(p.edge[j]+x-cx,p.edge[j+1]+y-cy);
    }
    return {geo:new T.PlaneGeometry(w,h),mat:paintedMaterial(textureFactory(c,192)),node:p0.name,cx,cy,edge};
  }
  function fragmentPose(z,part){
    if(z.type==='firefighter')return global.Firefighter2D.fragmentPose(z,part);
    const art=z.type==='walker'?workerOutfit(z.uniform):atlases[z.type];
    const piece=art?.[part];
    if(!piece?.node)return;
    const node=z._paintedPose?.find(p=>p[0]===piece.node);
    if(!node)return;
    const r=node[3],cs=Math.cos(r),sn=Math.sin(r),flip=-z.facing;
    const scale=z.railJump?.scale||1;
    return {
      x:z.x+flip*scale*(node[1]+piece.cx*cs-piece.cy*sn),
      y:z.y-(z.jumpZ||0)+scale*(node[2]+piece.cy*cs+piece.cx*sn),rot:r*flip
    };
  }
  function workerOutfit(index){
    return atlases.worker?.outfits?.[index]||atlases.worker;
  }
  function fitWorker(atlas) {
    const outfits=[atlas];
    for(const rig of global.WorkerVariants.bake(atlas.rig)){
      const tex=textureFactory(rig.page,1024),flash=impactFactory(tex);
      flash.side=T.FrontSide;
      outfits.push({rig,mat:paintedMaterial(tex),flash});
    }
    for(const art of outfits){
      for(const part of ['head','arm','leg'])art[part]=cutFragment(art.rig,part);
    }
    atlas.outfits=outfits;
  }
  // The bucket rig switches to the bare head on a break. Keep the matching
  // brim, dents and crown on the flying piece, including the dark underside.
  let hat=null;
  function makeHelmet(img,layout){
    const c=document.createElement('canvas');
    c.width=122;c.height=69;
    const g=c.getContext('2d');
    const [x,y]=layout.idle;
    g.beginPath();g.ellipse(61,54,57,9,.087,0,Math.PI*2);
    g.fillStyle='#4b2a1e';g.strokeStyle='#120e12';g.lineWidth=2.4;g.fill();g.stroke();
    g.beginPath();g.moveTo(0,0);g.lineTo(0,53);g.lineTo(14,56);
    g.bezierCurveTo(18,44,86,48,112,62);g.lineTo(122,63);g.lineTo(122,0);
    g.closePath();g.clip();g.drawImage(img,x,y,122,69,0,0,122,69);
    return c;
  }
  function makeHead(key, img, layout, rig) {
    if (key === 'firefighter') {
      const c = global.Firefighter2D.headCanvas(rig.page);
      const w=c.width*.886*global.Firefighter2D.unit,h=c.height*.804*global.Firefighter2D.unit;
      const {edge}=rig.cut('helmet',c,c.width/2,c.height/2,w/c.width,h/c.height);
      return {geo:new T.PlaneGeometry(w,h),mat:paintedMaterial(textureFactory(c,224)),edge};
    }
    if (key === 'spitter') return cutFragment(rig,'head');
    const contour = necks[key];
    if (!contour) return null;
    const [x, y, w, h, , , dw, dh] = key === 'bucket' ? layout.bidle : layout.idle;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = Math.ceil(h * contour[0][1]);
    const g = c.getContext('2d');
    g.beginPath();
    g.moveTo(0, 0);
    for (const [u, v] of contour) g.lineTo(u * w, v * h);
    g.lineTo(w, 0);
    g.clip();
    g.drawImage(img, x, y, w, c.height, 0, 0, w, c.height);
    const geo = new T.PlaneGeometry(dw, (dh * c.height) / h);
    // Rotate about the skull instead of the centre of any transparent margin.
    const cx = key === 'scientist' ? 0.4 : key === 'bucket' ? 0.33 : 0.31;
    geo.translate((0.5 - cx) * dw, 0, 0);
    return { geo, mat: paintedMaterial(textureFactory(c, 160)), rx: 27, ry: 29 };
  }
  function queueHead(puppet, sp, rig, x, y, flip, rot, floorY, uniform) {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const art=key==='walker'?workerOutfit(uniform):atlases[key];
    return queueFragment(puppet,sp,'ink_head_'+key,art?.head,x,y,flip,rot,floorY);
  }
  function queueLimb(item,part) {
    const key = item.rigKey || item.type;
    if (key !== 'walker' && key!=='climber' && !global.InkFrames[key]) return false;
    if (key !== 'spitter' && !global.ZDPuppet._isArtRemasterOn()) return false;
    const art=key==='walker'?workerOutfit(item.uniform):atlases[key];
    return queueFragment(global.ZDPuppet, global.SpineWebGL, 'ink_' + part + '_' + key,
      art?.[part], item.x, item.y, item.flipX, item.rot, item.groundY);
  }
  function queueFragment(puppet,sp,id,head,x,y,flip,rot,floorY) {
    if (!head || !sp?._activeFrame || !puppet.ready) return false;
    const rec = puppet._acquire(id, () => {
      const root = new T.Mesh(head.geo, head.mat);
      root.frustumCulled = false;
      return { root };
    });
    if (!rec) return false;
    const root = rec.root,
      a = rot || 0;
    root.material=head.mat;
    if (Number.isFinite(floorY)) {
      const radius=head.edge ? global.InkBinding.support(head.edge,a*(flip||1))
        : Math.hypot(head.rx * Math.sin(a), head.ry * Math.cos(a));
      y = Math.min(y, floorY - radius);
    }
    root.renderOrder = (500 + ++sp._drawSeq) * 30;
    root.position.set(x - (sp._cameraX || 0), sp.viewH - y, 0);
    root.scale.set(flip || 1, 1, 1);
    root.rotation.z = -a;
    return true;
  }
  // Decoding an image element again on each CPU/GPU canvas can take a
  // whole frame even for a small crop. Decode once, then cut on ordinary
  // canvases, whose antialiased masks also define the collision outline.
  let lastBake=Promise.resolve();
  async function prepare(work) {
    // All incoming sheets share the same time budget. A single mask is
    // atomic. Subsequent masks wait for another frame if the budget ran out.
    while(global.GameEngine?.active&&!document.hidden) {
      await new Promise(requestAnimationFrame);
      const until=performance.now()+3.8;
      do {
        const part=work.next();
        if(part.done)return part.value;
      }while(performance.now()<until);
    }
    return global.InkBinding.finish(work);
  }
  function page(key) {
    if (pending[key]) return pending[key];
    const main = key === 'worker';
    const climber=key==='climber';
    const layout = main ? cells : climber ? global.ClimberRig.layout : global.InkFrames[key];
    if (!layout) return null;
    const src = key==='firefighter'||key==='spitter'
      ? './assets/art_ref/ink/'+key+'.webp?v='+(key==='firefighter'?'v82':'v80')
      : './assets/art_ref/field/'+key+'.webp?v=v98';
    const playing=!main&&global.__IS_MOBILE_DEVICE__&&
      (global.GameEngine?.active||global.GameUI?.currentScreen==='game');
    function* assemble(img){
      const rig = climber ? global.ClimberRig.bind(img) : yield* global.InkBinding.steps(key, img, layout, registration);
      yield;
      const tex = textureFactory(rig.page, climber ? 1254 : key==='firefighter' ? 1400 : 1024);
      const flash = impactFactory(tex);
      flash.side = T.FrontSide;
      yield;
      const atlas = { rig, mat: paintedMaterial(tex), flash, head: climber ? cutFragment(rig,'head') : makeHead(key, img, layout, rig) };
      // Contours and material cutouts are fixed. Prepare them with the
      // actor rather than forcing a pixel read on the first fatal hit.
      for (const part of ['arm', 'leg']) {
        yield;
        if (key === 'firefighter') {
          const { c, w, h, edge } = global.Firefighter2D.fragment(rig, part);
          atlas[part] = { geo: new T.PlaneGeometry(w, h), mat: paintedMaterial(textureFactory(c, 320)), edge };
        } else if (!main) atlas[part] = cutFragment(rig, part);
      }
      if(key==='bucket')hat=makeHelmet(img,layout);
      if(main)fitWorker(atlas);
      return atlas;
    }
    async function loadSource(blob){
      if(blob){
        try { return await createImageBitmap(blob); }
        catch { /* The HTML image decoder may still support this format. */ }
      }
      return new Promise(resolve=>{
        const img=new Image();
        img.onerror=()=>resolve(null);
        img.onload=()=>{
          img.onload=img.onerror=null;
          resolve(img);
        };
        img.src=src;
      });
    }
    async function bake(blob){
      let img;
      try{
        img=await loadSource(blob);
        if(!img||Object.values(layout).some(([x,y,w,h])=>x+w>img.width||y+h>img.height))return null;
        const work=assemble(img);
        const atlas=playing?await prepare(work):global.InkBinding.finish(work);
        return atlases[key]=atlas;
      }catch(error){
        console.warn('Using the existing fallback for '+key,error);
        return null;
      }finally{
        img?.close?.();
        // A dropped mobile connection must not poison this page until reload.
        if(!atlases[key])delete pending[key];
      }
    }
    if(!playing)return pending[key]=bake(null);
    // Fetch concurrently, but keep at most one full decoded sheet in
    // memory during a crowd change. Local games still use image elements.
    const source=global.createImageBitmap&&/^https?:/.test(location.protocol)
      ?fetch(src).then(r=>r.ok?r.blob():null).catch(()=>null):Promise.resolve(null);
    return pending[key]=source.then(blob=>{
      const job=lastBake.then(()=>bake(blob));
      lastBake=job.then(()=>{},()=>{});
      return job;
    });
  }

  function prefetch(types) {
    const pages = [];
    for (let key of types) {
      if (key === 'walker') key = 'worker';
      if (key === 'worker' || key==='climber' || global.InkFrames[key]) pages.push(page(key));
    }
    return Promise.all(pages);
  }
  async function load(makeTex, makeWhiteFlashMat, opening) {
    textureFactory = makeTex;
    impactFactory = makeWhiteFlashMat;
    // Both missions on the pier use only the walker. Keep the runner ready
    // for the prologue. The map and post-mission report warm the next roster.
    const starter = global.__IS_MOBILE_DEVICE__ && global.SaveManager.state.unlockedDay === 1 &&
      !/[?&]art_test=1/.test(location.search);
    await prefetch(opening ? opening.cast : starter ? ['worker', 'runner'] : ['worker', ...Object.keys(global.InkFrames)]);
    return atlases.worker;
  }

  // One pooled mesh and one texture per character. Pose coordinates also
  // drive the Canvas path, so the two renderers share the same motion.
  function geometry(capacity = 14) {
    const geo = new T.BufferGeometry();
    const position = new T.BufferAttribute(new Float32Array(12 * capacity), 3);
    const uv = new T.BufferAttribute(new Float32Array(8 * capacity), 2);
    position.setUsage(T.DynamicDrawUsage);
    uv.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position', position);
    geo.setAttribute('uv', uv);
    const idx = [];
    for (let i = 0; i < capacity; i++) {
      const n = i * 4;
      idx.push(n, n + 2, n + 1, n + 2, n + 3, n + 1);
    }
    geo.setIndex(idx);
    geo.userData.slots = new Array(capacity);
    return geo;
  }
  function update(geo, rig, nodes) {
    const data = geo.userData;
    data.paint = nodes;
    data.pieces = rig.pieces;
    geo.name = rig.key;
    const p = geo.attributes.position,
      uv = geo.attributes.uv;
    const slots = data.slots;
    let count = 0, uvChanged = false;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i], id = node[0], x = node[1], y = node[2], a = node[3], cloth = node[4];
      if (cloth) {
        // A bend moves the vertices, but every strip still samples the
        // same two atlas rows. A change of leg or layer invalidates the slot.
        const rows = rig.pieces[id].rows;
        for (let j=0; j<cloth.length-2; j+=2) {
          const row = rows[j/2], start = count * 4;
          for (let k=0; k<4; k++) {
            const v=cloth[j+k];
            p.setXYZ(start+k, v[0], -v[1], 0);
          }
          if (slots[count] !== row) {
            slots[count] = row;
            uvChanged = true;
            for (let k=0; k<4; k++) {
              const v=cloth[j+k];
              uv.setXY(start+k, v[2]/rig.page.width, 1-v[3]/rig.page.height);
            }
          }
          count++;
        }
        continue;
      }
      const { x0, y0, x1, y1, uv: rect } = rig.pieces[id];
      const c = Math.cos(a),
        s = Math.sin(a);
      const n = count++ * 4;
      p.setXYZ(n, x + c * x0 - s * y0, -y - s * x0 - c * y0, 0);
      p.setXYZ(n + 1, x + c * x1 - s * y0, -y - s * x1 - c * y0, 0);
      p.setXYZ(n + 2, x + c * x0 - s * y1, -y - s * x0 - c * y1, 0);
      p.setXYZ(n + 3, x + c * x1 - s * y1, -y - s * x1 - c * y1, 0);
      // The order can change during an attack, hit or dismemberment.
      // Otherwise these coordinates stay identical throughout a stride.
      if (slots[count - 1] === rect) continue;
      slots[count - 1] = rect;
      uvChanged = true;
      uv.setXY(n, rect[0], rect[1]);
      uv.setXY(n + 1, rect[2], rect[1]);
      uv.setXY(n + 2, rect[0], rect[3]);
      uv.setXY(n + 3, rect[2], rect[3]);
    }
    p.needsUpdate = true;
    if (uvChanged) uv.needsUpdate = true;
    geo.setDrawRange(0, 6 * count);
  }
  function queue(puppet, sp, o, height, rig = 'walker') {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const worker = key === 'walker';
    if (!worker && key!=='climber' && !global.InkFrames[key]) return false;
    const art = worker ? workerOutfit(o.actor?.uniform??o.fallen?.uniform) : atlases[key];
    if (!art) return false;
    const rec = puppet._acquire(worker ? 'worker' : 'ink_' + key, () => {
      const root = new T.Mesh(geometry(art.rig.capacity), art.mat);
      root.frustumCulled = false;
      return { root };
    });
    if (!rec) return false;
    const root = rec.root;
    const scale = height / 146 * (o.actor?.railJump?.scale||o.boardScale||1);
    // A settled body can still slide. Reuse its exact local pose until the
    // pool slot changes owner, and keep applying the world transform below.
    if (!o.settledBody || rec.body !== o.settledBody) {
      const pose = key==='climber'?global.ClimberRig.sample(o):global.InkMotion.sample(art.rig, o, scale);
      if (o.actor) o.actor._paintedPose = pose;
      update(root.geometry, art.rig, pose);
      rec.body = o.settledBody || null;
    }
    root.material = o.useWhite ? art.flash : art.mat;
    root.renderOrder = (o.zOrder !== undefined ? 100 + o.zOrder : 120 + ++sp._drawSeq) * 30;
    root.position.set(o.x - (sp._cameraX || 0), sp.viewH - o.y - (o.riseFrac || 0) * 130 * scale, 0);
    root.rotation.z = -(o.launchRot || 0) - (o.backflipRot || 0);
    // Rotate around the hips during braking. The world position now follows
    // the body's centre, keeping the on-screen flight on its collision arc.
    if (o.launchRot) {
      const pivot=height*.36;
      root.position.x-=pivot*Math.sin(o.launchRot);
      root.position.y+=pivot*(1-Math.cos(o.launchRot));
    }
    root.scale.set((o.flipX || 1) * scale, scale, 1);
    return true;
  }
  // Simulation and rendering share the same mouth location, including on
  // the first frame after a spawn or a change of direction.
  function spitterPose(actor, time) {
    const rig = atlases.spitter?.rig;
    if (!rig) return null;
    return global.InkMotion.sample(rig, {
      actor, time, flipX:-actor.facing, phaseSeed:actor.phaseOffset, walkDistance:actor.walkDistance || 0,
      moveBlend:actor._moveBlend || 0, hitDir:actor.hitDir,
      legCrippled:!!actor.legCrippled && !global.VfxSystem.reduced,
      flinch:actor.flinchTimer > 0 ? Math.min(1,actor.flinchTimer/.138)**1.55 * (actor.flinchWeight ?? .5) : 0,
    });
  }
  function braceSpitter(z,time) {
    if (z.brace || !(z._moveBlend>.12)) return;
    const rig=atlases.spitter?.rig, pose=spitterPose(z,time);
    if (!pose) return;
    const feet=pose.legs.map(({ankle:f},i)=>({
      x:f.x,r:f.r,lift:f.lift,planted:f.planted,to:f.x-rig.legs[i].roll(f.r)
    }));
    for (const [i,f] of feet.entries()) {
      if (!f.planted) f.to=feet[1-i].to>rig.home[0] ? -15 : 16;
    }
    z.brace={time,distance:z.walkDistance || 0,feet};
  }
  // The aperture has to clip each limb at the road surface in both renderers.
  // Use the same articulated pose, artwork and atlas coordinates as queue().
  function climb(ctx,z,time) {
    const art=z.type==='walker'?workerOutfit(z.uniform):atlases[z.type];
    const rig=art?.rig || global.ZDPuppet._worker?.rig;
    if(!rig)return false;
    const t=Math.max(0,Math.min(1,(time-z.climbAt)/.56));
    const fall=1-t*t*(3-2*t);
    const pose=global.InkMotion.sample(rig,{
      actor:z, time, flipX:-z.facing, phaseSeed:z.phaseOffset,walkDistance:0,moveBlend:0,
      hasArmor:z.armor>0,climb:t,hitDir:z.hitDir,flinch:z.flinchTimer>0?.68:0
    });
    z._paintedPose=pose;
    ctx.save();ctx.translate(z.x,z.y-(z.jumpZ||0));ctx.scale(-z.facing,1);
    ctx.beginPath();ctx.rect(-128,-192,256,194);ctx.clip();
    ctx.translate(0,fall*128);
    paintClipped(ctx,rig,pose);
    ctx.restore();
    return true;
  }
  function paintClipped(ctx,rig,pose){
    for(const [id,x,y,angle] of pose){
      const p=rig.pieces[id];
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.drawImage(rig.page,p.u,p.v,p.w,p.h,p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
      ctx.restore();
    }
  }
  function immersed(ctx,v,time,wake){
    const rig=workerOutfit(v.uniform)?.rig||global.ZDPuppet._worker?.rig;
    if(!rig)return;
    const pose=global.InkMotion.sample(rig,{
      actor:v,time,flipX:-v.facing,phaseSeed:v.phaseOffset,walkDistance:0,moveBlend:0,wake
    });
    ctx.save();ctx.scale(-v.facing,1);
    paintClipped(ctx,rig,pose);
    ctx.restore();
  }
  function ready(id){
    const type=id.startsWith('ref_')?id.slice(4):id;
    return !!atlases[type==='walker'?'worker':type];
  }
  global.Walker2D = { ready, helmet:()=>hat, fragmentPose, climb, immersed, load, queue, queueHead, queueLimb, prefetch, paintedMaterial, spitterPose, braceSpitter };
})(window);
