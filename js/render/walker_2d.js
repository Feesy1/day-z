(function (global) {
  'use strict';
  const T = global.THREE;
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
    m.customProgramCacheKey = () => 'walker_ink_v99';
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, frame);
      // The atlas and the live portraits use the same scene lights. The
      // animated meshes also carry curved normals in each joint's space.
      shader.vertexShader = `
        uniform float uCameraX,uViewH;
        varying vec2 vInkPosition;
        varying vec4 vForm;
      `+shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec2 screen=(modelMatrix*vec4(transformed,1.)).xy;
        vInkPosition=vec2(screen.x+uCameraX,uViewH-screen.y);
        vec2 bend=(modelMatrix*vec4(normal.xy,0.,0.)).xy;
        float sz=length(modelMatrix[0].xy);
        vForm=vec4(bend*vec2(1.,-1.),normal.z,
          (1.-smoothstep(.90,1.02,sz))*smoothstep(.66,.83,sz));
      `);
      shader.fragmentShader = `
        uniform float uArtEnabled,uGroundY;
        uniform vec3 uWarmColor,uCoolAmbient,uFlashColor,uRedFanColor;
        uniform vec4 uLamp0,uLamp1,uLamp2,uFanLight,uMuzzleLight;
        varying vec2 vInkPosition;
        varying vec4 vForm;
        vec3 pool(vec4 lamp){
          vec2 offset=(lamp.xy-vInkPosition)/max(lamp.z,1.);
          float fade=max(0.,1.-length(offset));
          return vec3(1.,offset*3.1)*(fade*fade*lamp.w);
        }
        float emboss(vec4 ink){
          return dot(ink,vec4(.11,.20,.06,.87));
        }
      `+shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
        vec4 paint=texture2D(map,vUv,-.46*uArtEnabled);
        diffuseColor*=paint;
        if(uArtEnabled>.5){
          vec3 warm=pool(uLamp0)+pool(uLamp1)+pool(uLamp2);
          vec3 accent=pool(uFanLight);
          vec3 flash=pool(uMuzzleLight);
          // Sample the silhouette in screen axes, even on a bent sleeve
          // or a mirrored hero. The radius is in world units on every DPR.
          float radius=3.92/max(.18,abs(dFdx(vInkPosition.x)));
          vec2 dx=dFdx(vUv)*radius,dy=dFdy(vUv)*radius;
          float mip=log2(radius)+.44;
          vec2 rounded=vec2(
            emboss(texture2D(map,vUv-dx,mip))-emboss(texture2D(map,vUv+dx,mip)),
            emboss(texture2D(map,vUv+dy,mip))-emboss(texture2D(map,vUv-dy,mip)));
          vec3 rgb=diffuseColor.rgb;
          float tone=dot(rgb,vec3(.26,.64,.10));
          float relief=tone+.21*paint.a;
          vec2 grain=vec2(-dFdx(relief),dFdy(relief));
          vec2 n=vForm.xy*.74+rounded*.96+grain*.32;
          n*=inversesqrt(max(1.,dot(n,n)));
          vec2 key=vec2(-.32,-.69);
          float high=smoothstep(-6.,126.,uGroundY-vInkPosition.y);
          float volume=dot(n,key);
          float plane=smoothstep(-.21,.01,volume);
          vec3 sky=mix(vec3(.25,.29,.41),uCoolAmbient*.81+vec3(.18,.16,.13),high);
          sky*=.84+.23*plane+.33*volume;
          float amber=max(0.,warm.x*.42+dot(n,warm.yz)*1.17);
          float red=max(0.,accent.x*.53+dot(n,accent.yz)*1.11);
          float flare=max(0.,flash.x*.55+dot(n,flash.yz)*1.88);
          vec3 beam=uWarmColor*amber+uRedFanColor*red+uFlashColor*flare;
          float rim=smoothstep(.35,.91,dot(rounded,rounded));
          float paper=smoothstep(.42,.91,max(rgb.r,rgb.g));
          float mask=smoothstep(.003,.158,tone);
          vec3 light=(sky+beam)*vForm.z;
          rgb*=mix(light,vec3(1.),paper*.62);
          vec3 edge=(beam*.145+vec3(.05,.074,.11)*max(0.,-n.y+.37*n.x));
          rgb+=edge*rim*(.25+.75*mask);
          rgb+=uFlashColor*flare*.048*mask;
          rgb=mix(rgb,rgb*.80+vec3(.017,.027,.039),vForm.w);
          diffuseColor.rgb=rgb;
        }
        #endif
      `);
    };
    return m;
  }

  const atlases = Object.create(null);
  const pending = Object.create(null);
  let textureFactory, impactFactory;
  function cutFragment(rig,part) {
    // All cutouts use the same local origin, silhouette and paint as the
    // animated actor. A shoe follows the shin on its first free rotation.
    const leg=rig.legs?.[1];
    // The hard hat has already been released as an independent prop.
    const parts=part==='head' ? [[rig.pieces.bare?'bare':'head',0,0]]
      : part==='arm' ? [['sleeve1',0,0]]
      : [['shin1',0,0],['shoe1',-leg.b*Math.sin(leg.lower),leg.b*Math.cos(leg.lower)]];
    if(part==='head' && rig.chin)parts.push(['jaw',...rig.chin]);
    if(part==='head' && rig.guard)parts.push(['glass',0,0]);
    if(part==='arm' && rig.glove){
      const [x,y,u,v]=rig.glove;
      parts.push(['fore1',x,y],['claw1',u,v]);
    }
    if(part==='arm' && rig.elbows)parts.push(['fore1',...rig.elbows[1]]);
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
    const art=z.type==='walker'?workerOutfit(z.uniform):atlases[z.type];
    if(art&&z.type==='firefighter'&&part!=='head')return global.Firefighter2D.fragmentPose(art.rig,z,part);
    const piece=art?.[part];
    if(!piece?.node)return;
    const node=z._paintedPose?.find(p=>p[0]===piece.node);
    if(!node)return;
    const r=node[3],cs=Math.cos(r),sn=Math.sin(r),flip=-z.facing;
    const scale=z.railJump?.scale||z.roadScale||1;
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
  function queueHead(puppet, sp, rig, x, y, flip, rot, floorY, uniform) {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const art=key==='walker'?workerOutfit(uniform):atlases[key];
    return queueFragment(puppet,sp,'ink_head_'+key,art?.head,x,y,flip,rot,floorY);
  }
  function queueLimb(item,part) {
    const key = item.rigKey || item.type;
    if (key !== 'walker' && !global.InkFrames[key]) return false;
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
  // Serialize costume assembly while a mobile stage is running.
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
    if(!main&&!global.InkFrames[key])return null;
    const playing=!main&&global.__IS_MOBILE_DEVICE__&&
      (global.GameEngine?.active||global.GameUI?.currentScreen==='game');
    function* assemble(){
      const rig = yield* global.InkBinding.steps(key);
      yield;
      const tex = textureFactory(rig.page,1024);
      const flash = impactFactory(tex);
      flash.side = T.FrontSide;
      yield;
      const head=main?null:cutFragment(rig,'head');
      const atlas = { rig, mat: paintedMaterial(tex), flash, head };
      // Contours and material cutouts are fixed. Prepare them with the
      // actor rather than forcing a pixel read on the first fatal hit.
      for (const part of ['arm', 'leg']) {
        yield;
        if (key === 'firefighter') {
          const { c, w, h, edge } = global.Firefighter2D.fragment(rig, part);
          atlas[part] = { geo: new T.PlaneGeometry(w, h), mat: paintedMaterial(textureFactory(c, 320)), edge };
        } else if (!main) atlas[part] = cutFragment(rig, part);
      }
      if(key==='bucket')hat=global.StreetHeads.helmet();
      if(main)fitWorker(atlas);
      return atlas;
    }
    async function bake(){
      try{
        const work=assemble();
        const atlas=playing?await prepare(work):global.InkBinding.finish(work);
        return (atlases[key]=atlas);
      }catch(error){
        console.warn('Using the existing fallback for '+key,error);
        return null;
      }
    }
    const job=playing?lastBake.then(bake):bake();
    if(playing)lastBake=job.then(()=>{},()=>{});
    pending[key]=job.then(art=>{
      if(!art)delete pending[key];
      return art;
    });
    return pending[key];
  }

  function prefetch(types) {
    const pages = [];
    for (let key of types) {
      if (key === 'walker') key = 'worker';
      if (key === 'worker' || global.InkFrames[key]) pages.push(page(key));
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
    const normal=new T.BufferAttribute(new Float32Array(12*capacity),3);
    normal.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('normal',normal);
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
    const p = geo.attributes.position, normal=geo.attributes.normal,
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
            normal.setXYZ(start+k,(k&1)?.51:-.51,0,1);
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
      // Bend the surface normal in the local axis of each joint. These are
      // interpolated by the same triangles that rotate the painted limb.
      // The final component carries occlusion from the nearer arm or leg.
      const piece=rig.pieces[id];
      if(!piece.form){
        const face=id==='head'||id==='bare'||id==='helmet';
        const shoe=id.startsWith('shoe');
        const trunk=id==='coat'||id==='torso'||id==='chest';
        const far=id.endsWith('0')&&!face;
        piece.form=[face?.86:shoe?.49:trunk?.65:.72,
                    face?.88:shoe?.78:trunk?.45:.31,far?.65:1];
      }
      const [rx,ry,visibility]=piece.form;
      const xx=c*rx,xy=-s*rx,yx=-s*ry,yy=-c*ry;
      normal.setXYZ(n,-xx-yx,-xy-yy,visibility);
      normal.setXYZ(n+1,xx-yx,xy-yy,visibility);
      normal.setXYZ(n+2,-xx+yx,-xy+yy,visibility);
      normal.setXYZ(n+3,xx+yx,xy+yy,visibility);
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
    p.needsUpdate = normal.needsUpdate = true;
    if (uvChanged) uv.needsUpdate = true;
    geo.setDrawRange(0, 6 * count);
  }
  function queue(puppet, sp, o, height, rig = 'walker') {
    const key = rig.startsWith('ref_') ? rig.slice(4) : rig;
    const worker = key === 'walker';
    if (!worker && !global.InkFrames[key]) return false;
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
      if(art.rig.elbows&&o.actor)global.InkMotion.plant(art.rig,o.actor,o.time);
      const pose = global.InkMotion.sample(art.rig, o, scale);
      if (o.actor) o.actor._paintedPose = pose;
      update(root.geometry, art.rig, pose);
      rec.body = o.settledBody || null;
    }
    root.material = o.useWhite ? art.flash : art.mat;
    root.userData.floorOffset=o.actor?.floorOffset||o.fallen?.floorOffset||0;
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
  function paintClipped(ctx,rig,pose,portrait=null){
    for(const [id,x,y,angle,cloth] of pose){
      if(cloth){
        global.Firefighter2D.drawCloth(ctx,rig.page,cloth);
        continue;
      }
      const p=rig.pieces[id];
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      if(portrait!=null){
        global.DockSuit.portrait(ctx,portrait,id);
      }else ctx.drawImage(rig.page,p.u,p.v,p.w,p.h,p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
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
  // Local coordinates for the title scene. Reuse the same atlas and
  // joints without touching the stage, the object pool or gameplay RNG.
  function illustration(ctx,type,o){
    const art=type==='walker'?workerOutfit(o.actor?.uniform):atlases[type];
    if(!art)return false;
    const pose=global.InkMotion.sample(art.rig,o);
    paintClipped(ctx,art.rig,pose,type==='walker'?(o.actor?.uniform||0):null);
    return true;
  }
  function ready(id){
    const type=id.startsWith('ref_')?id.slice(4):id;
    return !!atlases[type==='walker'?'worker':type];
  }
  global.Walker2D = { ready, illustration, helmet:()=>hat, fragmentPose, climb, immersed, load, queue, queueHead, queueLimb, prefetch, paintedMaterial, spitterPose, braceSpitter };
})(window);
