// The weapon is the rigid link between both palms. Grip positions are in
// local weapon coordinates. They never depend on the draw rate or facing.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {D,mix,clamp,angle,gate,write,offset,reach,bind,delta,support}=M;
  const {cos,sin,min,max,abs,hypot,sqrt,PI}=Math;
  const tools=Object.create(null);
  const sawPin=46;
  const deployments={20:'serum',21:'anchor',22:'beacon'};
  // item, scale, far and near handles [x,y,wrist flex], working end, idle
  // position relative to the hips, and follow-through during a stride.
  function equip(n,key,scale,far,near,end,hold,swing){
    (tools[n]||(tools[n]=[])).push({key,scale,far,near,end,hold,swing});
  }
  equip(11,'shield',1,[-4.743285,-27.854779,5.431],null,[-16.39737,0.247389],[-29.453945,-2.591945,-7.42775],[2,1.3,3]);
  equip(18,'pitchfork',1.045,[-29.38,0,5],[1.68,0,-9],[-59.15,-.1],[-10.78,.44,31],[2.18,1.41,3.8]);
  equip(19,'axe',1.25,null,[1,0,-11],[-23,8.7],[25.18,10.96,-134],[3.6,.93,6.9]);
  equip(20,'injector',1.42,[-11.2,3.8,-7],[4.3,0,5],[-26.05,.17],[-14.64,-2.14,-23],[1.2,1.18,2.38]);
  equip(21,'saw',1.31,[0,.9,-4],[16,8.3,9],[-32.99,11.91],[-28,-11,-29],[2.16,1.72,4.96]);
  equip(22,'launcher',1.253,[-18,.72,-4],[.22,.62,0],[-30.49,-3.49],[-14,-6.8,-2],[1.52,1,1.5]);
  equip(23,'hammer',.891,[7,0,9],[-14,0,15],[-61.8,0],[-38.74,-20,-98],[2.8,1.7,4.5]);
  equip(24,'shield',1.019,null,[-4.3,1.25,10],[-32.5,0],[12.28,-6.02,-15],[1.21,.97,2.1]);
  equip(25,'saber',.961,[-.12,.01,0],null,[-41.28,-1.84],[-21.08,-3.95,59],[1.04,1.17,3.8]);
  equip(26,'hook',.947,[.11,-.05,9],null,[-39.5,7],[-39.44,-27.5,-81],[2.25,2.7,12.2]);
  equip(26,'cleaver',1.042,null,[-4.2,.06,-6],[-34,11],[36.53,-6.14,-21],[3.23,1.76,7.63]);
  equip(27,'battleaxe',1.291,[-11.47,0,-10],[10.8,0,6],[38,0],[-5.48,-3.39,-22],[2.1,1.8,5]);
  equip(28,'nozzle',1.155,[-24.82,0,7],[1.61,0,-6],[-42,12],[1.51,.13,23],[2.43,1.61,4]);
  function crop(r,id,source,x0,y0,x1,y1,px=0,py=0){
    const fx=source.w/(source.x1-source.x0),fy=source.h/(source.y1-source.y0);
    r.pieces[id]={u:source.u+(x0-source.x0)*fx,v:source.v+(y0-source.y0)*fy,w:(x1-x0)*fx,h:(y1-y0)*fy,
      x0:x0-px,x1:x1-px,y0:y0-py,y1:y1-py};
    r.edge[id]=[x0-px,y0-py,x1-px,y0-py,x1-px,y1-py,x0-px,y1-py];
  }
  function hammer(r,s){
    // Re-seat the head across the handle, as in the two-handed drawing.
    const a=r.pieces.hammer,cut=-40.22*s;
    crop(r,'mallet',a,a.x0,a.y0,cut,a.y1,-53*s,0);
    crop(r,'hammer',a,cut,-5.75*s,a.x1,5.75*s);
    r.pieces.hammer.x1=14.2*s;
    const cap=r.pieces.mallet;
    for(const k of ['x0','x1'])cap[k]*=1.527;
    for(const k of ['y0','y1'])cap[k]*=1.228;
    r.edge.mallet=[cap.x0,cap.y0,cap.x0,cap.y1,cap.x1,cap.y1,cap.x1,cap.y0];
    r.edge.hammer=[cut,-5.75*s,14.2*s,-5.75*s,14.2*s,5.75*s,cut,5.75*s];
    for(const x of [cap.x0,cap.x1])for(const y of [cap.y0,cap.y1])r.edge.hammer.push(-48.3*s-y,x);
  }
  function fingers(f,i,a){
    const hand=f.p['hand'+i],palm=f.palm[i],p=f.p['under'+i],q=f.p['knuckle'+i];
    const t=angle(palm.x-hand.x,palm.y-hand.y);
    write(p,mix(hand.x,palm.x,.39),mix(hand.y,palm.y,.39),t);
    write(q,palm.x,palm.y,a);
  }
  function gears(r){
    const defs=tools[r.num],n=r.num;
    if(!defs)return;
    const finger=!!r.pieces.palm;
    const order=r.body.slice();
    const remove=id=>{const i=order.indexOf(id);if(i>=0)order.splice(i,1);};
    for(const d of defs){
      const id=d.key,sc=d.scale,b=r.pieces[id];
      if(!b)throw Error('Missing '+id);
      for(const field of ['x0','x1','y0','y1'])b[field]*=sc;
      r.edge[id]=r.edge[id].map(x=>x*sc);
      if(n===23)hammer(r,sc);
      if(d.far)remove('hand0');
      if(d.near)remove('hand1');
      const layer=n===11?order.indexOf('upper1'):n===27?order.indexOf('head'):order.length;
      const before=[],after=[];
      for(let i=0;i<2;i++){
        if(!(i?d.near:d.far))continue;
        if(finger){before.push('under'+i);after.push('knuckle'+i);}
        else if(n===24)before.push('hand1');
        else after.push('hand'+i);
      }
      order.splice(layer,0,...before,id,...(n===23?['mallet']:[]),...after);
    }
    if([21,22,28,20,23].includes(n)){
      remove('fore0');
      order.splice(order.indexOf('under0'),0,'fore0');
    }
    if(n===25){
      for(const id of ['upper1','fore1','hand1'])remove(id);
      order.splice(order.indexOf('hips'),0,'upper1','fore1','hand1');
    }
    r.armed=order;
    r.defs=defs;
  }
  function fit(f,d,it,x,y,a,blend){
    const m=f.rig,p=f.p,cs=cos(a),sn=sin(a),sc=d.scale;
    // A jam is a hinge at one buried tooth. Both hands follow the
    // changing handle angle while the cutting edge stays in that notch.
    const jam=m.num===21&&f.action==='stuck'?gate(f.u,.014,.196)*(1-gate(f.u,.887,1)):0;
    if(jam)it.floor=.65*jam;
    const level=-support(m.edge[d.key],a)-.65+(it.floor||0);
    if(jam){
      const edge=m.edge.saw;
      let h=-Infinity,tx=0;
      for(let j=0;j<edge.length;j+=2){
        const low=edge[j]*sn+edge[j+1]*cs;
        if(low>h){h=low;tx=edge[j]*cs-edge[j+1]*sn;}
      }
      x=mix(x,-sawPin-tx,jam);y=mix(y,level,jam);
    }
    const targets=f.targets;
    for(let i=0;i<2;i++){
      const grip=i?d.near:d.far;
      if(!grip)continue;
      const handle=grip[0]-(m.num===23?(i?it.slide:it.high):m.num===27?it.shift*(i?1:-1)-it.under:0);
      const cross=grip[1]+(i&&m.num===23?it.cap:0);
      const dx=(handle*cs-cross*sn)*sc,dy=(handle*sn+cross*cs)*sc;
      const g=targets[i],b=m.arms[i],u=p['upper'+i];
      const curl=grip[2]*D;
      // The officer holds the sabre toward the camera on parade and
      // extends it along the road during a thrust. Project the radius
      // and ulna into the illustration plane together with the grip.
      const projection=m.num===25?.587+.413*gate(hypot(x+dx-u.x,y+dy-u.y),15,27):1;
      const wrist=b.wrist.len*projection;
      g.projection=projection;
      const l=b.elbow.len,v=hypot(wrist+cos(curl)*b.gripR,sin(curl)*b.gripR);
      g.dx=dx;g.dy=dy;g.x=u.x-dx;g.y=u.y-dy;
      // Measure reach from the actual grip. At the near limit the
      // forearm still has room for a sleeve, fist and shoulder plate.
      const outward=!i&&(m.num===21||m.num===27);
      const off=Math.atan2(sin(curl)*b.gripR,wrist+cos(curl)*b.gripR);
      const flex=(m.num===21||m.num===23?142:146)*D+(outward?-off:off);
      g.min=sqrt(l*l+v*v+2*l*v*cos(flex));
      g.max=l+v-1.42;g.hold=abs(l-v)+1.2;
    }
    if(m.num===23){
      const high=targets[0],low=targets[1];
      const limit=min(high.x-high.min-.55,p.head.x-26.83-high.dx);
      const vertical=min(low.max*.74,abs(min(y,level)-low.y));
      const span=sqrt(low.max*low.max-vertical*vertical);
      // The leading shoulder follows a two-handed lift. Give the lower
      // wrist its vertical travel before projecting onto either reach arc.
      const dip=max(0,low.x-limit-span+.91);
      low.x-=dip;p.upper1.x-=dip;
      x=clamp(x,low.x-span,limit);
    }
    for(let j=0;j<18;j++){
      let k=0;
      if(y>level){k=y-level;y=level;}
      for(let i=0;i<2;i++){
        if(!(i?d.near:d.far))continue;
        const g=targets[i];
        // Keep the handle on the same side of the folded-elbow singularity.
        // Otherwise an almost stationary cleaver could flip its shoulder.
        let minY=-Infinity;
        if(!i&&(m.num===21||m.num===27))minY=g.y+g.min+.65;
        if(i&&m.num===26)minY=g.y+g.min+2.6;
        if(i&&(m.num===22||m.num===28))minY=g.y+g.min*.86;
        if(i&&m.num===24)minY=g.y+g.min*.74;
        if(i&&m.num===27)minY=g.y+g.hold+2.42;
        minY=min(level,minY);
        if(!i&&m.num===23){
          // Keep the high fist to the left of the jaw. Reserve reach for
          // the second hand when the hammer is across the chest.
          const left=min(g.x-g.min-.55,p.head.x-26.83-g.dx);
          if(x>left){k=max(k,x-left);x=left;}
        }
        if(y<minY){k=max(k,minY-y);y=minY;}
        const dx=x-g.x,dy=y-g.y;
        const dist=hypot(dx,dy)||.001,range=clamp(dist,g.min,g.max);
        if(dist===range)continue;
        k=max(k,abs(range-dist));
        x=g.x+dx*range/dist;y=g.y+dy*range/dist;
      }
      if(k<.0005)break;
    }
    write(p[d.key],x,y,a);
    let error=0;
    for(let i=0;i<2;i++){
      const grip=i?d.near:d.far;
      if(!grip)continue;
      const g=targets[i];
      const targetX=x+g.dx,targetY=y+g.dy;
      const outside=!i&&(m.num===21||m.num===27);
      const diff=reach(f,i,targetX,targetY,grip[2],outside?1:-1,i?blend:blend*(1-f.deploy),g.projection);
      if(m.pieces.palm){
        const reverse=!i&&(m.num===20||m.num===22||m.num===28)||i&&m.num===27;
        const across=i&&m.num===22;
        fingers(f,i,a+(across?PI*.5:reverse?PI:0)+(m.num===23&&i?it.cap*.134:0));
      }
      error=max(error,abs(diff));
    }
    if(m.num===23)offset(p.mallet,p.hammer,-48.3*sc,0,a+PI/2);
    it.error=error;
    it.bottom=y-level-.65;
    it.x=x;it.y=y;it.a=a;it.key=d.key;
    it.tx=x+sc*(cs*d.end[0]-sn*d.end[1]);
    it.ty=y+sc*(sn*d.end[0]+cs*d.end[1]);
    f.gear.push(it);
  }
  function grip(f,o) {
    const r=f.rig,n=r.num;
    if(n===11&&o.bare&&o.shieldGrip>0){
      const shoulder=f.p.upper0,k=o.shieldGrip;
      shoulder.x=mix(shoulder.x,o.shoulderX,k);
      shoulder.y=mix(shoulder.y,o.shoulderY,k);
      reach(f,0,o.shieldX,o.shieldY,tools[11][0].far[2],-1,k);
    }
    if(!tools[n]||(n===11||n===19)&&o.bare)return;
    if(!r.defs)gears(r);
    // Transfer the weapon weight to the close hand during deployment.
    // The other arm follows its own joint track, then takes the handle
    // again without a snap or a duplicate set of knuckles.
    if(f.action&&f.action===deployments[n]){
      f.deploy=gate(f.u,.015,.218)*(1-gate(f.u,.763,.992));
      if(f.deploy>.065)f.hidden.under0=true;
    }
    const p=f.p;
    f.order=r.armed;
    if(!f.handles)f.handles=r.defs.map(()=>({}));
    for(let j=0;j<r.defs.length;j++){
      const d=r.defs[j],it=f.handles[j],v=d.swing;
      it.x=d.hold[0]+v[0]*f.swing;
      it.y=d.hold[1]+v[1]*f.cycle+f.breath;
      it.a=d.hold[2]+v[2]*f.wave+f.breath*2;
      it.floor=0;it.loose=0;
      if(n===19){
        const drag=gate(f.drive,.14,.94)*(1-f.free);
        it.a+=11.3*drag;
        it.y+=5.84*drag;
        it.x-=1.4*drag;
        it.floor=.64*drag;
      }
      if(M.weaponMove)M.weaponMove(f,o,it,j,d);
      if(n===20&&f.action==='brew'){
        // Keep the original three ballistic trajectories intact. Put
        // the needle at the simulated launch point on the release frame.
        const q=gate(f.u,.424,.566)*(1-gate(f.u,.586,.662));
        const unit=o.launchUnit||192*.0108,a=it.a*D;
        const tipX=d.scale*(cos(a)*d.end[0]-sin(a)*d.end[1]);
        const tipY=d.scale*(sin(a)*d.end[0]+cos(a)*d.end[1]);
        it.x=mix(it.x,-83/unit-p.root.x-tipX,q);
        it.y=mix(it.y,-131/unit-p.root.y-tipY,q);
      }
      if(n===23){
        const across=clamp(cos(it.a*D));
        const turn=8+6.6*across-f.twistBody;
        const vertical=gate(-sin(it.a*D),.67,.962);
        const rest=gate(-cos(it.a*D),-.25,.29);
        const planted=f.action==='rift'?1-gate(f.u,.12,.325)+gate(f.u,.477,.593):1-.77*f.free;
        const carry=f.action?1-gate(f.u,0,.24)+gate(f.u,.84,1):1;
        const lean=1-.164*f.drive*carry;
        it.slide=22.36*planted*lean;
        it.high=4.93*planted*lean;
        it.cap=(13.9+1.16*carry)*planted*lean;
        it.y+=carry*(6.3-6.57*f.drive+1.6*f.impact);
        it.floor=.55*carry*(1-f.drive);
        it.y+=5.82*carry*(1-f.drive);
        p.upper1.x-=turn*1.23-4*vertical*rest-8.1*carry;
        p.upper1.y+=5*vertical*rest;
        p.upper0.x+=turn*1.14;
        p.upper1.y+=2.6*(1-across);
        if(f.action==='rift'){
          const strike=gate(f.u,.486,.58)*(1-gate(f.u,.716,.808));
          const lift=gate(f.u,.411,.492)*(1-gate(f.u,.545,.58));
          it.floor+=strike*.59;
          it.y=mix(mix(it.y,-61.8-p.root.y,lift),-53.9-p.root.y,gate(f.u,.535,.58)*(1-gate(f.u,.719,.84)));
          p.upper1.y+=strike*6;
        }
      }
      if(n===24){
        // The elbow opens to clear the visor. He only brings the guard
        // in front of his face on a dedicated block or discharge.
        if(f.action==='wall'||f.action==='volt')it.x+=6.53*gate(f.u,.12,.27)*(1-gate(f.u,.29,.45));
        p.upper1.x+=.83;p.upper1.y+=2.12-1.11*f.free;
      }
      if(n===26&&j===1){
        // Draw the shoulder blade back during a wind-up. The harness
        // stays on the collarbone while the upper arm rotates below it.
        const lift=gate(-it.a,40,113);
        p.upper1.x+=1.55*lift;p.upper1.y-=lift*2.52;
      }
      if(n===27){
        // His hands pass each other while the long axe goes around.
        // Transfer weight across the back before extending either elbow.
        const turn=.5-.5*cos(it.a*D),low=max(0,sin(it.a*D));
        // His hands draw closer while the haft passes vertically.
        const vertical=gate(-sin(it.a*D),.46,.985);
        it.shift=2.86*vertical;
        // Slide both palms up the haft to shorten a close-range chop.
        it.under=f.action==='attack'?(1+7.86*(o.close||0))*gate(f.u,.377,.563)*(1-gate(f.u,.663,.816)):0;
        p.upper0.x+=turn*9.5+low*4;
        p.upper1.x-=turn*11.4+low*4.1;
        p.upper1.y+=turn*4.2+low*1.35;
        p.upper0.y-=turn*4.8+low*3-3.85*max(0,-sin(it.a*D))-vertical*1.35;
        it.x-=turn*6.3+low*1.5;
      }
      // During a throw the empty hands follow through independently.
      // The chained hook stays tethered to the fingers of the far hand.
      if(o.cast===d.key&&d.key!=='hook'){
        const w=f.toss=o.flight>0?gate(o.flight,0,.23)*(1-gate(o.flight,.71,1)):o.release||0;
        it.loose=w;
        if(w>.09){
          f.hidden.under1=true;
          if(n===27)f.hidden.under0=true;
        }
      }
      fit(f,d,it,p.root.x+it.x,p.root.y+it.y,it.a*D,1-it.loose);
      if(it.loose>0&&!o.flight)f.hidden[d.key]=true;
    }
    // Shoulder plates sit on top of the sleeves. Lock the upper ridge
    // to the jacket while the bicep turns freely under it.
    for(const link of r.links){
      if(!link.parent.startsWith('upper'))continue;
      const b=p[link.parent],q=p[link.id];
      bind(q,b,link);
      if(link.id.startsWith('guard')){
        const rot=p.chest.a+sin(b.a-p.chest.a)*.25;
        if(n===26){
          const c=rot*.56+sin(b.a)*.17;
          write(q,b.x+1.47+link.x*cos(c)-link.y*sin(c),b.y+link.y*cos(c)+link.x*sin(c),c);
        }
        else {
          q.a=rot;
          if(n===24&&link.id==='guard1'){
            q.x+=.23-.93*f.free;q.y+=.77;q.a+=.208;
          }
          if(n===23){
            const q0=r.arms[link.id==='guard1'?1:0].shoulder,ref=p.chest;
            const tx=ref.x+q0.x*cos(ref.a)-q0.y*sin(ref.a);
            q.x=mix(tx,q.x,.51);
          }
        }
      }
    }
  }
  Object.assign(M,{tools,grip,gears,sawPin,deployments});
})(window);
