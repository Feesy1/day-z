// The heavy fighters share a 100-unit skeleton. All artwork is drawn
// around the real pivots, five drawing units to one unit on the skeleton.
// Both renderers project the same curved helmet, chest and weapon meshes.
(function(global){
  'use strict';
  const {min,max,sin,cos,hypot,atan2,acos,PI}=Math;
  const {pens,panel,bolt,chain}=global.PatrolGear;
  const tone='#170f1d',chrome='#e6e9db',hot='#ff7e39',ice='#a5edff';
  const steel=['#a3afbf','#56647e','#303149','#18182d'];
  const grey=['#eed3a5','#987860','#533340','#27162a'];
  const amber=['#fff69c','#ffbe38','#c3582c','#752339'];
  const pitch=['#a78890','#66516a','#393048','#211829'];
  const base=1/5;
  const catalogue=Object.create(null);
  const clamp=(t,lo=0,hi=1)=>max(lo,min(hi,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,t){t=clamp((t-a)/(b-a));return t*t*(3-2*t);}
  function turn(a,b,t){return a+atan2(sin(b-a),cos(b-a))*t;}
  function register(id,kit){catalogue[id]=kit;}
  function has(id){return !!catalogue[id];}

  function* drawing(id,origin){
    const kit=catalogue[id];
    const rig={...origin,...kit.rig,partsList:[],costume:kit,isOnePieceArm:true,
      nativeDir:-1,role:'zombie',isBossRig:true};
    const images={};
    function put(key,left,top,w,h,paint,depth=0,scale=base,stretch=scale){
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      c.translate(-left,-top);
      paint(c,kit,rig);
      const {edge}=global.InkBinding.cut(key,canvas,-left,-top,scale,stretch);
      const spec={...rig[key],w:w*scale,h:h*stretch,piv:[-left/w,-top/h],edge,depth};
      if(key==='tool'&&!kit.strapped){
        const center=kit.balance??w*scale*(.5-spec.piv[0]);
        spec.restF=restAngle(spec,1,center);
        spec.restB=restAngle(spec,-1,center);
      }
      rig[key]=spec;
      rig.partsList.push(key);images[key]=canvas;
    }
    yield* kit.paint(put,kit,rig);
    // InkBinding measures down from the knee. The puppet projects up.
    rig.sole=rig.tread?rig.tread.edge.map((v,i)=>i%2?-global.HeavySteps.calf-v:v):rig.shoe?rig.shoe.edge.map((v,i)=>i%2?-kit.ankle-v:v):
      rig.shin.edge.map((v,i)=>i%2?-v:v);
    return {images,rig};
  }
  async function prepare(id,origin){
    const work=drawing(id,origin);
    // Mission preparation requests the boss in advance. Bound each slice
    // of painting while the route and controls are already running.
    if(!global.GameEngine?.active||document.hidden)return global.InkBinding.finish(work);
    for(;;){
      const until=performance.now()+3.6;
      do{
        const entry=work.next();
        if(entry.done)return entry.value;
      }while(performance.now()<until);
      if(!global.GameEngine.active||document.hidden)return global.InkBinding.finish(work);
      await new Promise(requestAnimationFrame);
    }
  }

  // A convex cylinder with a continuous rim. The UV columns follow the
  // curve, leaving the painted end caps in place as the actor turns.
  function skin(spec,geo){
    const {w,h,piv,depth}=spec;
    const cols=depth>0?(depth>=5?12:7):1;
    const positions=[],normals=[],uv=[],indices=[];
    for(let i=0;i<=cols;i++){
      const u=i/cols,r=2*u-1;
      const x=w*(u-piv[0]),z=depth*(1-r*r);
      for(let j=0;j<2;j++){
        positions.push(x,h*(piv[1]-j),z);
        normals.push(r*(depth?.83:.49),(1-2*j)*(depth?.75:.54),1);
        uv.push(u,1-j);
      }
      const k=i*2;
      if(i<cols)indices.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    if(cols===1){
      // Rigid quads use the standard THREE.PlaneGeometry vertex order.
      const n=geo.attributes.normal;
      n.setXYZ(0,-.55,.6,1);n.setXYZ(1,.55,.6,1);
      n.setXYZ(2,-.55,-.6,1);n.setXYZ(3,.55,-.6,1);
      geo.userData.costume=spec;
      return geo;
    }
    const T=global.THREE;
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    mesh.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh.setIndex(indices);
    mesh.userData.convex=true;
    mesh.userData.costume=spec;
    geo.dispose();
    return mesh;
  }
  // Joint positions are measured in the parent's unscaled local space.
  function armature(rec,rig) {
    const kit=rig.costume,T=global.THREE,parts=rec.tpl.parts;
    const links={};
    function add(id,parent,x,y,rear=false,piece=id){
      const p=parts[piece],group=new T.Group();
      const mesh=new T.Mesh(p.geo,rear?p.backMat:p.frontMat);
      mesh.frustumCulled=false;
      group.position.set(x,y,0);
      group.add(mesh);parent.add(group);
      links[id]={group,mesh,p,rear};
      return group;
    }
    const elbow=add('bracer',rec.armFG,0,-kit.upper);
    const grip=add('grip',elbow,0,-kit.lower);
    const tool=parts.tool?add('tool',grip,0,0):null;
    const jaw=parts.jaw?add('jaw',rec.headG,...kit.jaw):null;
    const back=parts.backGlove?add('backGlove',rec.armBG,0,-kit.backUpper,true):null;
    const frame={links,elbow,grip,tool,jaw,back,phase:0,turn:0};
    if(parts.shoe){
      frame.front={boot:add('soleF',rec.shinFG,0,-kit.ankle,false,'shoe')};
      frame.backFoot={boot:add('soleB',rec.shinBG,0,-kit.ankle,true,'shoe')};
    }
    if(kit.attach)kit.attach(frame,add,rec);
    return frame;
  }
  function arms(rec,opts){
    const {torsoG,armFG,pelvis}=rec;
    const base=pelvis.position;
    const r=torsoG.rotation.z;
    const s=sin(r),c=cos(r);
    const sx=armFG.position.x,sy=armFG.position.y;
    return {x:base.x+torsoG.position.x+sx*c-sy*s,
      y:base.y+torsoG.position.y+sy*c+sx*s,torso:r,time:opts.time};
  }
  // Exact two-link IK. The arm is painted pointing down. A target past
  // maximum extension straightens the elbow without scaling either bone.
  function reach(rec,frame,x,y,wrist,pole=1){
    const kit=rec.tpl.rig.costume;
    const a=kit.upper,b=kit.lower;
    const length=hypot(x,y);
    const d=clamp(length,Math.abs(a-b)+.02,a+b-.02);
    const shoulder=atan2(x,-y)+pole*acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
    const arm=atan2(x,-y)-pole*acos(clamp((b*b+d*d-a*a)/(2*b*d),-1,1));
    rec.armFG.rotation.z=shoulder-rec.torsoG.rotation.z;
    frame.elbow.rotation.z=arm-shoulder;
    frame.grip.rotation.z=wrist-arm;
    frame.stretch=length-d;
    return [a*sin(shoulder)+b*sin(arm),-a*cos(shoulder)-b*cos(arm)];
  }

  // A second grip can slide along the handle while the front hand sets
  // its angle. The upper arms have distinct shoulder sockets in the rig.
  function support(rec,f,x,y,power=1,pole=-1){
    const kit=rec.tpl.rig.costume;
    const a=kit.backUpper,b=kit.backLower??kit.lower;
    const r=rec.torsoG.rotation.z;
    const sh=rec.armBG.position;
    const dx=x-rec.pelvis.position.x-sh.x*cos(r)+sh.y*sin(r);
    const dy=y-rec.pelvis.position.y-sh.y*cos(r)-sh.x*sin(r);
    const d=clamp(hypot(dx,dy),Math.abs(a-b)+.02,a+b-.02);
    const aim=atan2(dx,-dy);
    const upper=aim+pole*acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
    const lower=aim-pole*acos(clamp((b*b+d*d-a*a)/(2*b*d),-1,1));
    const back=rec.armBG.rotation;
    back.z=turn(back.z,upper-r,power);
    f.back.rotation.z=turn(f.back.rotation.z,lower-upper,power);
    f.backStretch=hypot(dx,dy)-d;
  }
  // Match the sole against the real painted contour. Measure a stride in
  // road units so a change of speed cannot make the planted foot slide.
  function stepTarget(out,phase,front,speed,rig,hip){
    const H=global.HeavySteps;
    const v=phase-Math.floor(phase);
    const t=clamp((v-H.support)/(1-H.support));
    const s=t*t*t*(10+t*(6*t-15));
    const lift=sin(PI*t)**2;
    const march=(v-H.support*.5-s)*H.stride;
    const rest=front?-9.2:9.35;
    const w=smooth(0,1,speed);
    out.x=mix(rest,march,w);
    const shift=sin(PI*w)*clamp(Math.abs(rest-march)/10);
    // Transfer the weight one foot at a time as the actor comes to rest.
    const plant=front?w>.5:w<=.5;
    const set=plant?sin(PI*w*2)**2*shift*sin(PI*clamp((v-.5)*2))**2:0;
    out.lift=lift*(5.32+.49*cos(t*PI))*speed+set*1.52;
    out.pitch=lift*(.42-.7*t)*speed;
    out.y=global.InkBinding.support(rig.shoe.edge,-out.pitch)+out.lift;
    out.hx=hip[0]+.43*w*(march-hip[0]);
    out.center=out.x-out.hx;
  }
  function limitLeg(out,hip,maxLeg,base){
    const h=max(0,base+hip[1]-out.y);
    out.limit=Math.sqrt(max(.01,maxLeg*maxLeg-h*h));
  }
  function heightLimit(out,hip,maxLeg,x){
    out.dx=out.center-x;
    return out.y-hip[1]+Math.sqrt(max(.1,maxLeg*maxLeg-out.dx*out.dx));
  }
  function plantFoot(out,hip,thigh,calf,base,len,shin){
    const dy=base.y+hip[1]-out.y;
    global.HeavySteps.solve(out,out.dx,dy,len,shin);
    thigh.position.x=out.hx;
    thigh.rotation.z=out.upper;
    calf.rotation.z=out.lower;
    out.boot.rotation.z=out.ankle;
  }
  function plant(rec,o,f,kit){
    const {front,backFoot}=f;
    front.boot.rotation.z=backFoot.boot.rotation.z=0;
    if(o.jumpZ>0||o.jumpZ==null&&o.airBlend>.15||o.launchRot||o.backflipRot)return;
    const z=o.actor,rig=rec.tpl.rig;
    const speed=clamp(o.moveBlend??(o.moving?1:0));
    const phase=(o.walkDistance||0)/(global.HeavySteps.stride*rec.root.scale.y);
    const hips=rec.pelvis.position;
    const len=rig.thigh.boneLen,shin=kit.ankle;
    const maxLeg=len+shin-.03;
    const {hipF,hipB}=rig.torso;
    stepTarget(front,phase,true,speed,rig,hipF);
    stepTarget(backFoot,phase+.5,false,speed,rig,hipB);
    const y=hips.y,x=hips.x;
    const load=cos(phase*PI*4);
    const since=o.time-(z?.lastTread??-1);
    const dip=since>=0&&since<.195?sin(PI*since/.195)*(1-since/.195):0;
    const stand=maxLeg+global.InkBinding.support(rig.shoe.edge,0)-hipF[1]-1.65;
    const bend=clamp((rec.preBend??y)-y,0,6.35);
    const lean=clamp(Math.abs(rec.torsoG.rotation.z)*2.2);
    const settle=1.1*dip+(.31+.62*load)*speed;
    const low=stand-bend-.84*lean-settle+.31*sin(3.1*o.time)*(1-speed);
    // A charge cannot spend the whole leg length moving forward.
    // Keep room for the weight of the torso above each raised ankle.
    const bottom=max(stand*.69,low-1.42);
    limitLeg(front,hipF,maxLeg,bottom);
    limitLeg(backFoot,hipB,maxLeg,bottom);
    const left=max(front.center-front.limit,backFoot.center-backFoot.limit);
    const right=min(front.center+front.limit,backFoot.center+backFoot.limit);
    hips.x=left<right?clamp(x,left,right):(left+right)*.5;
    const yF=heightLimit(front,hipF,maxLeg,hips.x);
    const yB=heightLimit(backFoot,hipB,maxLeg,hips.x);
    hips.y=min(yF,yB,max(stand*.68,low));
    plantFoot(front,hipF,rec.thighFG,rec.shinFG,hips,len,shin);
    plantFoot(backFoot,hipB,rec.thighBG,rec.shinBG,hips,len,shin);
    rec.torsoG.rotation.z+=.02*speed*sin(2*PI*phase);
    rec.headG.rotation.z-=.051*dip;
    if(!z)return;
    const marks=z.driveFeet||(z.driveFeet={});
    const scale=rec.root.scale.x;
    marks.front=o.x+(front.x-2.6)*scale;
    marks.back=o.x+(backFoot.x-2.6)*scale;
    marks.upF=front.lift;marks.upB=backFoot.lift;
    marks.t=o.time;
    const dy=(y-hips.y)*rec.root.scale.y;
    for(const id of ['sternum','socket','conductor','valve','crown']){
      const pt=z[id];
      if(pt?.frame===o.time){
        pt.y+=dy;pt.x+=(hips.x-x)*scale;
      }
    }
  }

  // Hull vertices are captured once, alongside the curved UV strips. All
  // matrices now include the fall, the roll of the skull and the wrists.
  // Rest the body on that outline without reading back the framebuffer.
  function floor(node,low=Infinity){
    if(!node.visible)return low;
    const spec=node.geometry?.userData.costume;
    if(spec){
      const m=node.matrixWorld.elements;
      const {edge,depth,piv,w}=spec;
      for(let i=0;i<edge.length;i+=2){
        const x=edge[i],y=edge[i+1];
        const r=2*(x/w+piv[0])-1;
        const h=m[13]+m[1]*x-m[5]*y+m[9]*depth*(1-r*r);
        if(h<low)low=h;
      }
    }
    const group=node.children;
    for(let i=0;i<group.length;i++)low=floor(group[i],low);
    return low;
  }
  function settle(rec,o){
    rec.root.updateMatrixWorld(true);
    const delta=global.SpineWebGL.viewH-o.y-floor(rec.root);
    if(!Number.isFinite(delta))return;
    rec.root.position.y+=delta;
    if(o.fallen?.chest)o.fallen.chest.y-=delta;
  }

  // A dropped tool rests on a supporting edge. Choose the most stable
  // pitch near horizontal on each side, once at rig construction time.
  function restAngle(spec,side,offset){
    const edge=spec.edge,base=side<0?PI:0;
    let best=Infinity,angle=base;
    for(let i=0;i<edge.length;i+=2){
      const j=(i+2)%edge.length;
      const a=atan2(edge[j+1]-edge[i+1],edge[j]-edge[i]);
      const candidate=base+Math.asin(sin(a)*(cos(a)<0?-1:1));
      if(Math.abs(candidate-base)>.74)continue;
      const height=global.InkBinding.support(edge,-candidate)+offset*sin(candidate);
      if(height<best){best=height;angle=candidate;}
    }
    return angle;
  }
  function shadow(c,b){
    const m=b.loose;
    if(!m||m.age!==b.age||m.life<=0)return;
    const sprite=global.GameRenderer._getSoftShadowSprite();
    const before=c.globalAlpha;
    const w=m.width,y=b.y;
    c.globalAlpha=before*m.life*.92;
    c.drawImage(sprite,m.x-w,y-w*.09,w*2,w*.23);
    c.globalAlpha*=m.life;
    c.drawImage(sprite,m.x-w*.84,y-w*.041,w*1.68,w*.09);
    c.globalAlpha=before;
  }
  // Once released, the weapon rotates about its grip and follows its
  // own arc. Use the last real wrist socket even if the body falls in
  // the other direction. The holder is reused by the next live actor.
  function letGo(rec,o,f,kit){
    const sp=global.SpineWebGL,tool=f.tool;
    const sc=rec.root.scale.y,flip=o.flipX||1;
    const b=o.fallen||{},p=b.rigPose;
    const side=flip*(o.fallDir||1);
    const t=o.progress??o.fall??0;
    const u=clamp((t-.05)/.55);
    const skip=sin(PI*clamp((t-.60)/.153));
    const m=f.grip.matrixWorld.elements;
    const angle=atan2(m[1],m[0]*flip);
    const spec=rec.tpl.rig.tool;
    const pitch=side<0?spec.restB:spec.restF;
    const from=p?.[21]??angle;
    const a=turn(from,pitch,u*(2-u))+.59*sin(PI*u)-.11*skip;
    tool.rotation.z=a-angle;
    const high=global.InkBinding.support(rec.tpl.rig.tool.edge,-a);
    const startX=p?.[19]??-6,startY=p?.[20]??28;
    const x=mix(startX,-side*(kit.skid??32),u*(1.7-.7*u))-
      side*3.48*smooth(.60,.753,t);
    const y=max(high,mix(startY,high,u*u)+6.45*sin(PI*u))+1.68*skip;
    const drift=smooth(.03,.24,t);
    const dx=((b.x??o.x)-(sp._cameraX||0)+flip*sc*x-m[12])*drift;
    const dy=max((sp.viewH-o.y+y*sc-m[13])*drift,sp.viewH-o.y+sc*high-m[13]);
    const det=m[0]*m[5]-m[1]*m[4];
    tool.position.x=(dx*m[5]-dy*m[4])/det;
    tool.position.y=(dy*m[0]-dx*m[1])/det;
    tool.updateMatrixWorld(true);
    // The compressed first frames of a spinning enemy are not isometric.
    const extra=sp.viewH-o.y-floor(tool);
    if(extra>.01){
      tool.position.x-=extra*m[4]/det;
      tool.position.y+=extra*m[0]/det;
    }
    const shade=b.loose||(b.loose={});
    shade.x=b.x+flip*sc*(x+(0.5-spec.piv[0])*spec.w*cos(a));
    shade.width=sc*spec.w*.73;
    shade.life=clamp(1-(y-high)/21)*smooth(.08,.47,t);
    shade.age=b.age;
  }


  // Apply the same hierarchy to the visible acting hand and to every
  // world-space emitter. Collision markers must never guess a wrist angle.
  function point(out,rec,opts,bone,x,y){
    while(bone&&bone!==rec.root){
      const a=bone.rotation.z,c=cos(a),s=sin(a);
      const u=x*c-y*s+bone.position.x;
      y=x*s+y*c+bone.position.y;
      x=u;bone=bone.parent;
    }
    out.x=opts.x+rec.root.scale.x*x;
    out.y=opts.y-rec.root.scale.y*y;
    out.frame=opts.time;
    return out;
  }
  function live(rec,o,f,kit){
    const time=o.time||0,z=o.actor;
    const drive=o.moveBlend||0;
    const step=f.step=f.front?PI*2*(o.walkDistance||0)/(global.HeavySteps.stride*rec.root.scale.y):
      o.stridePhase||0;
    const breath=sin(time*3.3+(o.phaseSeed||0));
    const hit=clamp(o.flinch||0);
    f.turn=drive*.16*sin(step+.12)+.042*breath-.17*hit;
    f.elbow.rotation.z=-.83-.13*sin(step-.3)*drive-.06*breath;
    f.grip.rotation.z=.87+.1*breath;
    if(f.jaw)f.jaw.rotation.z=.046+.036*breath+.105*hit+.12*(o.attackLunge||0);
    if(f.back)f.back.rotation.z=-.77+.11*breath-.28*drive*sin(step);
    if(f.tool)f.tool.rotation.z=0;
    f.raise=false;
    if(kit.shift)kit.shift(rec,o,f);
    if(f.front)plant(rec,o,f,kit);
    kit.act(rec,o,f);
    if(!z)return;
    const tip=f.impact||kit.tip;
    if(tip)z.toolTip=point(z.toolTip||{},rec,o,f.tool||f.grip,...tip);
    z.weaponGrip=point(z.weaponGrip||{},rec,o,f.grip,0,0);
    if(kit.aim)kit.aim(rec,o,f,point);
    let p=z.rigPose;
    const size=25+(kit.memory||0);
    if(!p||p.length<size){
      const old=p;
      p=z.rigPose=new Float32Array(size);
      if(old)p.set(old);
    }
    global.FoeMotion.remember(rec,z);
    p[11]=f.elbow.rotation.z;p[12]=f.grip.rotation.z;
    p[13]=f.back?.rotation.z||0;p[14]=f.jaw?.rotation.z||0;
    p[15]=f.turn;p[16]=f.tool?.rotation.z||0;
    p[17]=f.front?.boot.rotation.z||0;p[18]=f.backFoot?.boot.rotation.z||0;
    p[19]=(z.weaponGrip.x-o.x)/rec.root.scale.x;
    p[20]=(o.y-z.weaponGrip.y)/rec.root.scale.y;
    p[21]=p[0]+p[1]+p[3]+p[11]+p[12]+p[16];
    p[22]=rec.thighFG.position.x;p[23]=rec.thighBG.position.x;
    p[24]=f.tool&&!f.tool.visible?1:0;
    if(kit.save)kit.save(rec,o,f,p);
  }
  function fallen(rec,o,f,kit){
    const t=o.progress??o.fall??0;
    const p=o.fallen?.rigPose;
    const side=(o.fallDir||1)*(o.flipX||1);
    const relax=smooth(.04,.71,t),roll=sin(PI*t);
    f.turn=mix(p?.[15]||0,side*.18,relax);
    f.elbow.rotation.z=turn(p?.[11]??-.92,-1.69,relax)-.35*roll;
    f.grip.rotation.z=turn(p?.[12]??.84,.92,relax)-.32*side*roll;
    if(f.back)f.back.rotation.z=turn(p?.[13]??-.64,-1.64,relax)-.13*roll;
    if(f.jaw)f.jaw.rotation.z=turn(p?.[14]||0,.20,relax)+.21*roll;
    if(f.tool)f.tool.rotation.z=turn(p?.[16]||0,-.21,relax);
    if(f.front){
      if(p?.length>=24){
        rec.thighFG.position.x=mix(p[22],rec.thighFG.position.x,relax);
        rec.thighBG.position.x=mix(p[23],rec.thighBG.position.x,relax);
      }
      f.front.boot.rotation.z=turn(p?.[17]??0,-.4*side,relax);
      f.backFoot.boot.rotation.z=turn(p?.[18]??0,-.27*side,relax);
    }
    if(kit.drop)kit.drop(rec,o,f,t,side);
  }
  function pose(rec,o,order){
    const rig=rec.tpl.rig,kit=rig.costume;
    const f=rec.costume||(rec.costume=armature(rec,rig));
    f.impact=null;f.raise=false;
    if(f.tool){
      f.tool.position.set(0,0,0);
      f.tool.visible=!o.fallen?.rigPose?.[24];
    }
    if(o.fallen||o.fall!=null)fallen(rec,o,f,kit);
    else live(rec,o,f,kit);
    const yaw=f.turn;
    rec.headM.rotation.y=-.12+yaw;
    rec.torsoM.rotation.y=.17+.57*yaw;
    rec.armFM.rotation.y=-.17-.44*yaw;
    rec.armBM.rotation.y=.13+.33*yaw;
    rec.shinFM.rotation.y=-.06-.18*yaw;
    rec.shinBM.rotation.y=.08-.18*yaw;
    rec.thighFM.rotation.y=-.09-.13*yaw;
    rec.thighBM.rotation.y=.13-.13*yaw;
    if(rec.shieldM)rec.shieldM.rotation.y=-.18+.61*yaw;
    const finger=22;
    const links=f.links;
    for(const id in links){
      const {mesh,p,rear}=links[id];
      mesh.material=o.useWhite?p.whiteMat:rear?p.backMat:p.frontMat;
      mesh.renderOrder=order+(id==='soleF'?7:id==='soleB'?0:
        id==='jaw'?16:id==='backGlove'?5:id==='bracer'?finger-2:
        id==='tool'?(f.raise?14:finger-1):id==='grip'?finger:kit.order?.[id]??13);
      mesh.rotation.y=id==='jaw'?rec.headM.rotation.y:id==='bracer'?.12-.3*yaw:0;
    }
    if(kit.spin)kit.spin(rec,o,f,order);
    const z=o.actor;
    if(z&&o.jumpZ>0&&z.isMiniBoss){
      // A sprint can feed the jump a nearly vertical shin. The first
      // airborne pose must clear the actual deck at high refresh rates.
      rec.root.updateMatrixWorld(true);
      const gap=floor(rec.root)-(global.SpineWebGL.viewH-o.y-.87*o.jumpZ);
      if(gap<0){
        rec.pelvis.position.y-=gap/rec.root.scale.y;
        for(const key of ['socket','toolTip','weaponGrip','deviceHand','sight','outlet','sawRoot','sawHub','bottle']){
          const pt=z[key];
          if(pt?.frame===o.time)pt.y+=gap;
        }
        const p=z.rigPose;
        p[10]=rec.pelvis.position.y;
        p[20]-=gap/rec.root.scale.y;
      }
    }
    if(o.fallen||o.fall!=null){
      const loose=f.tool?.visible&&!kit.strapped;
      if(loose)f.tool.visible=false;
      settle(rec,o);
      if(loose){
        f.tool.visible=true;
        rec.root.updateMatrixWorld(true);
        letGo(rec,o,f,kit);
      }
    }
  }
  // Cull plates above the top row of the reflected strip, even if a
  // shoulder has rolled beyond vertical. Use the same bounds on both paths.
  function aboveMirror(spec,m,top){
    const w=spec.w*m[1],h=spec.h*m[5],p=spec.piv;
    return m[13]+min(0,w)-w*p[0]+h*p[1]-max(0,h)+min(0,spec.depth*m[9])>top;
  }
  global.BossInk={aboveMirror,has,register,prepare,skin,pose,point,shadow,arms,reach,support,turn,smooth,clamp,mix,
    pens,bolt,panel,chain,base,tone,chrome,hot,ice,steel,grey,amber,pitch};
})(window);
