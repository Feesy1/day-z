// Combat adapter for the articulated cast. Texture residency is independent
// from pose storage: an offscreen enemy never allocates a canvas or a mesh.
(function(global){
  'use strict';
  const M=global.DayZMotion,layout=global.DayZCastLayout;
  if(!layout)return;
  const {min,max,abs,cos,sin,PI}=Math;
  const models=layout.models,crews=[],index=Object.create(null);
  const pages=new Map(),states=new WeakMap(),pending=new Map(),retry=new Map();
  const protectedIds=new Set();
  for(const s of models){
    index[s.id]=s;
    if(s.actor==='walker')crews[Number(s.id.slice(-1))]=s;
    else index[s.actor]=s;
  }
  index.walker=crews[0];
  const clean=id=>id&&id.startsWith('ref_')?id.slice(4):id;
  function spec(id,uniform=0){
    id=clean(id);
    return id==='walker'?crews[uniform]||crews[0]:index[id];
  }
  const enabled=()=>!global.ArtRemaster?._classic;
  const has=id=>!!(id&&enabled()&&spec(id));
  function ready(id,uniform){return !!(has(id)&&pages.get(spec(id,uniform).num));}
  function decode(s){
    return M.readArt(s,(id,tag)=>new Promise((resolve,reject)=>{
      const img=new Image();
      img.decoding='async';
      img.onload=()=>{
        if(id===s.id&&img.naturalWidth!==global.DayZContactShapes[s.num].dim[0]){reject(Error('atlas dimensions'));return;}
        resolve(img);
      };
      img.onerror=()=>reject(Error('Missing cast artwork for '+s.id));
      img.src='./assets/cast/'+id+'.webp?v='+tag;
    }));
  }
  // main.js may learn that it is running on a phone after the rendering
  // scripts have loaded. Check at use, including a late platform SDK.
  const phone=()=>!!global.__IS_MOBILE_DEVICE__;
  const waiting=[];
  let working=0,bytes=0,trimTimer=0;
  function evict(){
    const handheld=phone(),budget=(handheld?30:70)*1048576;
    if(bytes<=budget)return;
    const now=performance.now(),pools=global.ZDPuppet?._pools;
    let delay=Infinity;
    // The limit concerns RGBA pixels before driver mipmaps. Visible actors,
    // a live fragment and the next encounter take precedence over the cap.
    const oldest=Array.from(pages.values()).sort((a,b)=>a.used-b.used);
    for(const art of oldest){
      if(bytes<=budget)break;
      const r=art.rig,worker=r.s.actor==='walker';
      if(protectedIds.has(r.num)||(worker&&protectedIds.has(index.walker.num)))continue;
      const grace=(handheld?2150:4300)-(now-art.used);
      if(grace>0){delay=min(delay,grace);continue;}
      const group=pools?.[worker?'worker':r.key]||[],pieces=pools?.['pieces_'+r.key]||[];
      const owns=rec=>rec.root.material===art.mat||rec.root.material===art.flash;
      const onScreen=rec=>rec.root.visible&&owns(rec);
      if(group.some(onScreen)||pieces.some(onScreen)){
        delay=min(delay,2100);continue;
      }
      for(const rows of [group,pieces])for(const rec of rows)if(owns(rec)){
        if(rec.blade){
          rec.root.remove(rec.blade);rec.blade.geometry.dispose();
          rec.blade=rec.tip=rec.base=null;
        }
        rec.root.material=null;rec.body=rec.part=null;
        const geo=rec.root.geometry;
        geo.userData.paint=geo.userData.pieces=null;
        geo.userData.len=-1;
        geo.dispose();
      }
      const tex=art.mat.map,src=tex.image;
      tex.dispose();art.mat.dispose();art.flash.dispose();
      if(src?.getContext)src.width=src.height=1;
      pages.delete(r.num);bytes-=art.bytes;
    }
    // A rapid transition can load the entire next group during the grace
    // period. Trim once that period expires even if there is no later load.
    if(!trimTimer&&bytes>budget&&Number.isFinite(delay)){
      trimTimer=global.setTimeout(()=>{trimTimer=0;evict();},max(75,delay+10));
    }
  }
  function drain(){
    // Limit simultaneous full-resolution decodes. A request from a visible
    // actor can jump ahead of predictive loads but shares their promise.
    const cap=phone()?2:5;
    while(working<cap&&waiting.length){
      const job=waiting.shift();
      working++;
      decode(job.s).then(job.resolve,job.reject).finally(()=>{working--;drain();});
    }
  }
  function schedule(s,urgent){
    return new Promise((resolve,reject)=>{
      const job={s,resolve,reject};
      if(urgent)waiting.unshift(job);else waiting.push(job);
      drain();
    });
  }
  function load(s,urgent=false){
    const n=s.num,art=pages.get(n);
    if(art){art.used=performance.now();return Promise.resolve(art);}
    if(pending.has(n)){
      if(urgent){
        const index=waiting.findIndex(x=>x.s===s);
        if(index>0)waiting.unshift(waiting.splice(index,1)[0]);
      }
      return pending.get(n);
    }
    if((retry.get(n)||0)>performance.now())return Promise.resolve(null);
    const task=schedule(s,urgent).then(img=>{
      const rig=M.prepare(s),source=M.page(rig,img,null,phone()?1024:0);
      const entry=global.Walker2D.makeInkAtlas(source,true);
      entry.rig=rig;entry.used=performance.now();
      entry.bytes=entry.mat.map.image.width*entry.mat.map.image.height*4;
      pages.set(n,entry);bytes+=entry.bytes;retry.delete(n);
      const renderer=global.SpineWebGL?.renderer;
      if(renderer?.initTexture&&!global.GameEngine?.active){
        try{renderer.initTexture(entry.mat.map);}catch(_){ /* lazy upload on first draw */ }
      }
      evict();
      return entry;
    }).catch(err=>{
      retry.set(n,performance.now()+8000);
      console.warn('Using reserve art for '+s.id,err);return null;
    }).finally(()=>pending.delete(n));
    pending.set(n,task);
    return task;
  }
  function prime(id){
    if(!has(id))return Promise.resolve(null);
    return clean(id)==='walker'?Promise.all(crews.map(s=>load(s))).then(rows=>rows.every(Boolean)?rows[0]:null):load(spec(id));
  }
  function chapter(roster){
    if(!enabled())return;
    protectedIds.clear();
    for(const id of roster)if(has(id)){
      protectedIds.add(spec(id).num);
      // A missed download should warm the reserve before the next spawn.
      // prepareRig shares our pending job and only bakes that sheet on error.
      if(global.ZDPuppet?.prepareRig)global.ZDPuppet.prepareRig(id);
      else prime(id);
    }
    evict();
  }
  function artFor(s){
    if(!s||!enabled())return null;
    const art=pages.get(s.num);
    if(art){
      art.used=performance.now();
      return art;
    }
    if((retry.get(s.num)||0)<=performance.now())load(s,true);
    return null;
  }
  // Match the trio of elites to a human-sized sentry. Retain the same
  // dimensions for the pose, the hit test, the sight line and the fall.
  function eliteHeight(id,original){
    if(!has(id))return original;
    if(id==='plague_doc')return 192;
    if(id==='executioner')return 207;
    if(id==='commando_z')return 193;
    return original;
  }
  function mortar(z,rack){
    if(z.type!=='commando_z'||!ready(z.type))return null;
    const frame=M.create(spec(z.type));
    const s=stateFor(z,spec(z.type)),k=(z.height||193)*.0108;
    const o={time:global.GameEngine?.time||0,phase:s.input?.phase||0,
      move:0,seed:z.phaseOffset||0,action:'aim',u:.58};
    // The rack can fire during any state. Use its last visible shoulder,
    // or a deterministic idle pose when it was outside the camera.
    if(rack){
      if(s.input)Object.assign(o,s.input);
      else o.action='';
    }
    M.sample(frame,o);
    const tip=frame.gear[0],shoulder=frame.p.upper1;
    const reach=rack?-shoulder.x-1.6:-tip.tx;
    const rise=rack?-shoulder.y+5.4:-tip.ty;
    return {x:z.x+z.facing*k*reach,y:z.y-(z.jumpZ||0)-rise*k,reach,rise};
  }
  // Evaluate the hand at the simulation event, even on a frame skipped by
  // the renderer. The scratch skeleton never mutates the visible pose.
  function release(z,action,delay=0){
    const s=spec(z.type);
    if(!s||!ready(z.type))return null;
    const owner=stateFor(z,s);
    const f=owner.release||(owner.release=M.create(s));
    const k=height(s,z.height)*.01*(s.num>=20?1.08:1)*(z.roadScale||1);
    const dir=(s.num>=23&&z.chargeDir)||z.facing||-1;
    const time=(global.GameEngine?.time||0)+delay;
    const o={time,phase:owner.input?.phase||0,seed:z.phaseOffset||0,move:0,action,
      u:.58+.42*M.clamp(delay/.34)};
    M.sample(f,o);
    let pivot,dx=0,dy=0,key;
    switch(action){
      case 'slab':case 'throw':pivot=M.loadStone(f);break;
      case 'serum':case 'anchor':case 'beacon':
        if(action!==M.deployments[s.num])return null;
        pivot=f.palm[0];break;
      case 'cleaver':key='cleaver';dx=-19.62;dy=4.2;break;
      case 'axe':key='battleaxe';dx=28.7;break;
      case 'hook':key='barb';dx=-9.2;break;
      case 'mortar':pivot=s.num===24?f.palm[0]:f.palm[1];break;
      case 'acid':pivot=f.p.jaw;dx=-9;break;
      case 'rift':pivot=f.p.mallet;break;
      case 'flame':pivot=f.p.nozzle;dx=-42;dy=5;break;
      default:return null;
    }
    if(key)pivot=f.p[key];
    if(!pivot)return null;
    const a=pivot.a;
    const forward=-(pivot.x+dx*cos(a)-dy*sin(a));
    const rise=-(pivot.y+dy*cos(a)+dx*sin(a));
    return {x:z.x+dir*k*forward,y:z.y-(z.jumpZ||0)-rise*k,forward,rise,
      key,a,axisX:dx,axisY:dy,k,dir,number:s.num};
  }
  // The head of the thrown tool starts in its last gripped pose. Use
  // the original cel through the spin and the return to the open hand.
  // Gameplay, parry radius and damage follow the simulation projectile.
  // A discarded helmet or shield starts at the last displayed point
  // on the skeleton. Preserve this tile, not the whole atlas, so the
  // actor can leave the texture cache while its gear is on the road.
  function releaseGear(z,g){
    const row=z?._paintedPose,hat=g.kind==='pot';
    if(!row||row.cast!==(hat?10:11)||!enabled())return false;
    const key=hat?'hat':'shield',item=row.find(q=>q[0]===key),art=pages.get(row.cast);
    if(!item||!art)return false;
    let tile=art.loose;
    if(!tile){
      const r=art.rig,b=r.pieces[key],src=art.mat.map.image;
      const rx=src.width/b.pageW,ry=src.height/b.pageH;
      const img=global.document.createElement('canvas');
      img.width=Math.ceil(b.w*rx);img.height=Math.ceil(b.h*ry);
      img.getContext('2d').drawImage(src,b.u*rx,b.v*ry,b.w*rx,b.h*ry,0,0,img.width,img.height);
      const ox=(b.x0+b.x1)*.5,oy=(b.y0+b.y1)*.5;
      const edge=(r.drawEdge||r.edge)[key].slice();
      for(let j=0;j<edge.length;j+=2){edge[j]-=ox;edge[j+1]-=oy;}
      tile=art.loose={img,edge,ox,oy,w:b.x1-b.x0,h:b.y1-b.y0};
    }
    const a=item[3],flip=g.flip=-z.facing||1,road=(z.roadScale||1)*(z.railJump?.scale||1);
    const k=g.gearScale=row.unit*road;
    const x=z.x+flip*(item[1]*road+k*(tile.ox*cos(a)-tile.oy*sin(a)));
    const y=z.y-(z.jumpZ||0)+item[2]*road+k*(tile.ox*sin(a)+tile.oy*cos(a));
    g.gear=tile;g.rot=a*flip;
    if(g.age==null){g.x=x;g.y=y;}
    else{g.launchDX=x-g.x;g.launchDY=y-g.y;}
    return true;
  }
  function thrown(p){
    const a=p.castFrom;
    if(!a?.key)return null;
    const art=pages.get(a.number);
    if(!art)return null;
    art.used=performance.now();
    const src=art.mat.map.image,q=art.rig.pieces[a.key];
    const elapsed=p.flight||0,barb=a.key==='barb',axe=a.key==='battleaxe';
    const firstX=p.startX??a.x,firstY=p.startY??a.y;
    // Keep forward motion monotonic even for the longest fully extended
    // hook. Do not interpolate a detached blade across the owner's face.
    const blend=max(.157,1.34*abs(a.x-firstX)/max(1,abs(p.vx)));
    const u=1-(1-M.clamp(elapsed/blend))**1.25;
    const frame=p.toolFrame||(p.toolFrame={});
    const goal=p.owner?.catchGrip;
    const caught=axe&&p.returning&&!p.returned&&goal&&!p.owner._dead?
      1-M.gate(abs(p.x-p.owner.x),62,206):0;
    const k=M.mix(a.k,barb?1.95:axe?1.09:1.55,u*(1-caught));
    let x=p.x+(a.x-firstX)*(1-u),y=p.y+(a.y-firstY)*(1-u);
    let angle=barb?M.mix(a.a,.066*sin(elapsed*18),u):a.a-(p.rot||0)*a.dir;
    if(caught){
      const h=goal.a;
      // Finish the final turn before drawing the weapon into the palms.
      const snap=M.gate(caught,0,.78);
      if(frame.turn==null)frame.turn=Math.round((angle-h)/M.TAU)*M.TAU;
      angle=M.mix(angle,h+frame.turn,snap);
      x=M.mix(x,goal.x-a.dir*a.axisX*a.k*cos(h),caught);
      y=M.mix(y,goal.y+a.axisX*a.k*sin(h),caught)+sin(PI*caught)*a.k*9.2;
    }
    const sx=src.width/art.rig.page.width,sy=src.height/art.rig.page.height;
    frame.x=x;frame.y=y;frame.k=k;frame.angle=angle;frame.flip=-a.dir;
    frame.q=q;frame.sx=sx;frame.sy=sy;
    return frame;
  }
  function paintThrown(c,p,frame){
    const a=p.castFrom,q=frame.q,src=pages.get(a.number).mat.map.image;
    const {sx,sy}=frame;
    c.save();c.translate(frame.x,frame.y);
    c.scale(frame.k*frame.flip,frame.k);c.rotate(frame.angle);
    c.drawImage(src,q.u*sx,q.v*sy,q.w*sx,q.h*sy,q.x0-a.axisX,q.y0-a.axisY,q.x1-q.x0,q.y1-q.y0);
    c.restore();
  }
  function height(s,h){
    if(s.num===7)return 70;
    if(s.num===12)return 159;
    if(s.num<20)return 146;
    return h||235;
  }
  function acquire(puppet,art,id){
    const fitted=!!art.rig.skin?.bindings;
    const make=()=>fitted?M.skinGeometry():global.Walker2D.geometry(48);
    const rec=puppet._acquire(id,()=>{
      const root=new global.THREE.Mesh(make(),art.mat);
      root.frustumCulled=false;
      return {root};
    });
    if(rec&&(rec.root.geometry.userData.slots.length<48||!!rec.root.geometry.userData.fitted!==fitted)){
      rec.root.geometry.dispose();rec.root.geometry=make();rec.part=rec.body=null;
    }
    return rec;
  }
  function stateFor(actor,s){
    let state=states.get(actor);
    if(!state||state.f.rig.num!==s.num){
      state={f:M.create(s)};
      states.set(actor,state);
    }
    return state;
  }
  // Depth changes only while the striking hand is reaching across the
  // player. Bending remains one continuous skin. For the far arm both
  // passes use the *same* rails and vertex weights at the depth boundary.
  const swingHand={1:0,2:1,3:0,5:0,6:0,8:1,9:0,12:1,13:0,14:0,15:0,16:1,24:0,29:0,30:1,31:0};
  const armSpans=new WeakMap();
  function splitSkin(source){
    const skin=source.mesh,at=skin.bind.hinge+3;
    let cut=armSpans.get(skin);
    if(!cut){
      const half=(first,last)=>{
        const row=[source[0],0,0,0];
        row.mesh={bind:skin.bind,points:skin.points,bands:skin.bands,marks:[],first,last};
        return row;
      };
      cut=[half(skin.first,at),half(at,skin.last)];
      armSpans.set(skin,cut);
      for(const m of skin.marks){
        const uv=m.design.uv,front=uv[0].j+uv[uv.length-1].j>=2*at;
        cut[front?1:0].mesh.marks.push(m);
      }
    }
    for(const node of cut){
      node[1]=source[1];node[2]=source[2];node[3]=source[3];
      node.mesh.x=skin.x;node.mesh.y=skin.y;node.mesh.axis=skin.axis;
    }
    return cut;
  }
  function strike(rec,art,f,nodes,z){
    const r=art.rig,n=r.num;
    const bash=n===11&&(f.action==='attack'||f.action==='ram');
    const push=bash&&f.gear[0]?.key==='shield';
    const swipe=n===10&&f.action==='bare'||n===11&&(f.action==='unarmed'||bash&&!push);
    const i=swipe?0:swingHand[n],hand=i!==undefined;
    const hit=f.action==='attack',root=rec.root;
    const melee=n===18||n===19||n===21;
    const reach=(hit||swipe||push)&&f.u>=.316&&f.u<.867;
    if(melee){
      if(!hit&&f.action!=='lunge'&&f.action!=='rush')return nodes;
    }else if(!reach)return nodes;
    if(!hand&&!melee&&!push){
      if(n!==20&&n!==22&&n!==23&&n!==25&&n!==26&&n!==27&&n!==28)return nodes;
    }
    const old=rec.blade;
    if(!rec.base){rec.base=[];rec.tip=[];}
    const base=rec.base,tip=rec.tip;
    base.length=tip.length=0;
    if(push){
      const player=global.GameEngine?.player;
      if(player&&abs(z.x-player.x)>max(168,(z.attackRange||0)+56))return nodes;
      for(const node of nodes){
        const id=node[0];
        (id==='shield'||id==='under0'||id==='knuckle0'?tip:base).push(node);
      }
    }else if(hand){
      const arm=i?'upper1':'upper0';
      if(f.hidden['hand'+i]||f.hidden[arm])return nodes;
      const player=global.GameEngine?.player;
      if(player&&abs(z.x-player.x)>max(168,(z.attackRange||0)+56))return nodes;
      // In a two-handed press both forearms cross the weapon. Keep the
      // near glove above the far cuff, in the same order as the actor.
      const press=n===14&&!f.hidden.hand1&&!f.hidden.upper1;
      const palm=i?'hand1':'hand0',fore=i?'mark_fore1':'mark_fore0';
      for(const node of nodes){
        const key=node[0],parent=r.skin.pivots[key];
        if(!i&&key===arm||press&&key==='upper1'){
          const cut=splitSkin(node);
          base.push(cut[0]);tip.push(cut[1]);
        }else if(key===palm||key===fore||parent===palm||
          press&&(key==='mark_fore1'||key==='hand1'||parent==='hand1')||
          i&&(key===arm||parent===arm||key==='trim_upper1'||key==='guard1')){
          tip.push(node);
        }else base.push(node);
      }
    }else{
      if(!r.defs||f.hidden[r.defs[n===26?1:0].key])return nodes;
      const first=n===19||n===26?'under1':'under0';
      const i=nodes.findIndex(q=>q[0]===first);
      if(i<0)return nodes;
      for(let j=0;j<nodes.length;j++){
        const key=nodes[j][0];
        (j<i||key==='head'||key==='jaw'?base:tip).push(nodes[j]);
      }
    }
    if(!tip.length)return nodes;
    if(!old||!!old.geometry.userData.fitted!==!!hand){
      if(old){root.remove(old);old.geometry.dispose();}
      const geo=hand?M.skinGeometry(896):global.Walker2D.geometry(8);
      const blade=rec.blade=new global.THREE.Mesh(geo,root.material);
      blade.frustumCulled=false;blade.renderOrder=450*30;
      root.add(blade);
    }
    const blade=rec.blade;
    blade.visible=true;blade.material=root.material;
    blade.userData.floorOffset=root.userData.floorOffset;
    M.updateBuffer(blade.geometry,r,tip);
    return base;
  }
  function queue(puppet,sp,id,o){
    if(!enabled())return false;
    const actor=o.actor||o.fallen,s=spec(id,actor?.uniform);
    const art=artFor(s);
    if(!art)return false;
    const rec=acquire(puppet,art,s.actor==='walker'?'worker':art.rig.key);
    if(!rec)return false;
    const root=rec.root;
    const road=actor?.roadScale||1,flipped=o.flipX||1;
    const base=height(s,o.height)/(s.num>=20&&o.actor?.raidDrop?.scale?o.actor.raidDrop.scale:1);
    const unit=base*.01;
    const scale=unit*(actor?.raidDrop?.scale||road)*(o.actor?.railJump?.scale||o.boardScale||1);
    root.material=o.useWhite?art.flash:art.mat;
    root.userData.floorOffset=actor?.floorOffset||0;
    if(rec.blade)rec.blade.visible=false;
    let pivot=o.launchRot||0;
    if(s.num!==22||o.fallen)pivot+=o.backflipRot||0;
    if(!o.settledBody||rec.body!==o.settledBody||rec.model!==s.num){
      const owner=actor||rec,state=stateFor(owner,s),f=state.f;
      const input=M.intent(s.num,actor||{},o,state,scale);
      const frame=M.sample(f,input);
      if(o.actor)M.capture(f,o.actor,o,input,unit,scale,state);
      const body=o.actor&&!o.fallen?strike(rec,art,f,frame,o.actor):frame;
      M.updateBuffer(root.geometry,art.rig,body);
      rec.model=s.num;rec.body=o.settledBody||null;
    }
    root.renderOrder=(o.zOrder!==undefined?100+o.zOrder:120+(++sp._drawSeq))*30;
    root.position.set(o.x-(sp._cameraX||0),sp.viewH-o.y-(o.riseFrac||0)*89*scale,0);
    root.rotation.z=-pivot;
    if(pivot){
      root.position.x-=scale*36*sin(pivot);
      root.position.y+=scale*36*(1-cos(pivot));
    }
    root.scale.set(flipped*scale,scale,1);
    return true;
  }
  function paint(c,art,nodes){
    const img=art.mat.map.image,rig=art.rig;
    const sx=img.width/rig.page.width,sy=img.height/rig.page.height;
    for(const node of nodes){
      if(node.mesh){M.paintLimb(c,node.mesh,false,false,img);continue;}
      const [key,x,y,a]=node;
      const b=rig.pieces[key],cs=cos(a),sn=sin(a);
      c.save();c.transform(cs,sn,-sn,cs,x,y);
      if(node.bend)M.paintStrip(c,img,b,node.bend,sx,sy);
      else c.drawImage(img,b.u*sx,b.v*sy,b.w*sx,b.h*sy,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
      c.restore();
    }
  }
  function clipped(c,z,time,progress,inside){
    const s=spec(z.type||'walker',z.uniform),art=artFor(s);
    if(!art)return false;
    const state=stateFor(z,s),f=state.f,k=height(s,0)*.01;
    const o={time,phase:0,move:0,seed:z.phaseOffset||0,hit:z.flinchTimer>0?.68:0};
    if(s.num===9){o.action='climb';o.u=progress;o.groundClimb=true;}
    o.air=(1-progress)*.5;
    M.sample(f,o);
    c.save();
    if(!inside){
      c.translate(z.x,z.y-(z.jumpZ||0));
      c.beginPath();c.rect(-185,-245,370,247);c.clip();
      const depth=(1-M.fade(progress))*128;
      c.translate(0,depth);
      M.capture(f,z,{x:z.x,y:z.y+depth,flipX:-z.facing,time},o,k,k,state);
    }
    c.scale((-z.facing||1)*k,k);
    paint(c,art,f.nodes);
    c.restore();return true;
  }
  // Sample the exact release, even if simulation advanced past the marker
  // between two rendered frames. This does not advance the walking clock.
  function spitter(z,time){
    if(!ready('spitter'))return null;
    const s=spec('spitter'),copy={},raw={time,walkDistance:z.walkDistance,moveBlend:z._moveBlend,
      phaseSeed:z.phaseOffset,jumpZ:z.jumpZ,flipX:-z.facing,flinch:z.flinchTimer>0?.45:0};
    const o=M.intent(15,z,raw,copy,1.46*(z.roadScale||1));
    const f=M.create(s);
    M.sample(f,o);return M.mouth({},f,1.46);
  }
  function members(r,part){
    const tag=part+'Parts';
    if(r[tag])return r[tag];
    const ids=new Set(part==='head'?['head']:part==='leg'?['calf1']:['upper1','under1','knuckle1']);
    for(const d of r.bones)if(ids.has(d[1]))ids.add(d[0]);
    if(part==='arm'&&r.num===19)ids.add('axe');
    if(r.skin)for(const id in r.skin.pivots)if(ids.has(r.skin.pivots[id]))ids.add(id);
    return r[tag]=ids;
  }
  function cut(r,row,part,unit,scale){
    const set=members(r,part),list=[];
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const node of row){
      const [id,x,y,a]=node;
      const split=!!node.mesh&&part==='leg'&&id==='thigh1';
      if(!split&&!set.has(id))continue;
      if(node.mesh){
        const m=split?M.copySkin(node.mesh,0,0,true):node.mesh;
        left=min(left,-M.skinSupport(m,-PI/2));right=max(right,M.skinSupport(m,PI/2));
        top=min(top,-M.skinSupport(m,PI));bottom=max(bottom,M.skinSupport(m,0));
        const cell=[id,x/unit,y/unit,a];cell.mesh=m;list.push(cell);
        continue;
      }
      const edge=(r.drawEdge||r.edge)[id],px=x/unit,py=y/unit;
      left=min(left,px-M.support(edge,a-PI/2));right=max(right,px+M.support(edge,a+PI/2));
      top=min(top,py-M.support(edge,a+PI));bottom=max(bottom,py+M.support(edge,a));
      const cell=[id,px,py,a];
      if(node.bend)cell.bend={...node.bend};
      list.push(cell);
    }
    if(!list.length)return null;
    const dx=(left+right)*.5,dy=(top+bottom)*.5;
    for(const q of list){q[1]-=dx;q[2]-=dy;if(q.mesh)q.mesh=M.copySkin(q.mesh,-dx,-dy);}
    return {number:r.num,dx:dx*scale,dy:dy*scale,rows:list,scale};
  }
  function fragmentPose(z,part){
    const row=z._paintedPose;
    if(!row?.cast||!enabled())return null;
    const rig=M.prepare(models[row.cast-1]);
    const k=row.unit*(z.roadScale||1)*(z.railJump?.scale||1);
    const parts=part==='head'&&row.cast===10&&z.potLost?row.filter(a=>a[0]!=='hat'):row;
    const piece=cut(rig,parts,part,row.unit,k);
    if(!piece)return null;
    return {x:z.x-z.facing*piece.dx,y:z.y-(z.jumpZ||0)+piece.dy,rot:0,castPiece:piece};
  }
  function fragment(item,part){
    const sp=global.SpineWebGL,puppet=global.ZDPuppet;
    if(!enabled()||!sp?._activeFrame||!puppet?.ready)return false;
    let piece=item.castPiece;
    const s=piece?models[piece.number-1]:spec(item.rigKey||item.type,item.uniform);
    const art=artFor(s);
    if(!art)return false;
    if(!piece){
      const f=M.create(s);
      M.sample(f,{move:0,bare:part==='head'&&s.num===10});
      piece=cut(art.rig,f.nodes,part,1,height(s,item.height)*.01);
      if(!piece)return false;
      item.castPiece=piece;
    }
    const rec=acquire(puppet,art,'pieces_'+art.rig.key);
    if(!rec)return false;
    const root=rec.root,a=item.rot||0,d=item.flipX||1,k=piece.scale;
    let low=-Infinity;
    for(const node of piece.rows){
      if(node.mesh){low=max(low,M.skinSupport(node.mesh,a*d));continue;}
      const [key,x,y,r]=node;
      low=max(low,x*sin(a*d)+y*cos(a*d)+M.support((art.rig.drawEdge||art.rig.edge)[key],a*d+r));
    }
    if(rec.part!==piece)M.updateBuffer(root.geometry,art.rig,piece.rows);
    rec.part=piece;root.material=art.mat;
    const y=Number.isFinite(item.groundY)?min(item.y,item.groundY-k*low):item.y;
    root.renderOrder=(500+(++sp._drawSeq))*30;
    root.position.set(item.x-(sp._cameraX||0),sp.viewH-y,0);
    root.rotation.z=-a;root.scale.set(d*k,k,1);
    return true;
  }
  global.DayZBattle={spec,ready,enabled,has,prime,chapter,queue,clipped,spitter,
    fragmentPose,fragment,paint,artFor,evict,pages,eliteHeight,mortar,release,releaseGear,thrown,paintThrown};
})(window);