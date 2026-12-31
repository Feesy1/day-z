// Secondary animation is applied to the live pose. A falling actor keeps
// the last hand positions and facing, even when hit in the middle of a swing.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {D,mix,clamp,gate,pulse,delta,write,offset,support}=M;
  const {abs,sin,cos,min,max,PI,hypot}=Math;
  const mass=[0,1,.85,1.14,.91,1,.91,.7,.84,.9,1,1.34,1.65,.84,1.08,1.12,.87,1.28,1.15,1.18,1.22,1.49,1.24,2.1,1.76,1.5,2.14,1.89,1.96,1.74,2.57,2.74];
  function react(f,o){
    const n=f.rig.num;
    if(o.fatigue){
      f.lean+=13*o.fatigue;f.look-=14*o.fatigue;f.sink+=4.2*o.fatigue;
    }
    if(o.hang>0){
      const a=f.arm[1],b=o.hang;
      f.free=max(f.free,b);f.lean-=17*b;f.look+=6*b;
      a[0]=mix(a[0],-152,b);a[1]=mix(a[1],-184,b);a[2]=mix(a[2],-192,b);
      f.arm[0][1]+=39*b;
    }
    if(o.carry||o.pick){
      const a=f.arm[1],k=clamp(o.pick+o.carry);
      f.lean+=o.pick*16;f.sink+=o.pick*4;f.free=max(k,f.free);
      a[0]=mix(a[0],13-38*o.carry,k);a[1]=mix(a[1],56-51*o.carry,k);a[2]=mix(a[2],37-30*o.carry,k);
    }
    if(o.legCrippled){
      const k=.58+.42*max(0,f.wave);
      f.sink+=4.5*k;f.lean+=9*k;f.look-=6*k;
      f.shift-=1.5*k;
    }
    const hit=clamp(o.hit||0);
    if(!hit)return;
    const a=hit/mass[n],k=a*(o.hitDir===-1?-1:1);
    const head=gate(o.hitHeight??.63,.43,.84);
    f.sink+=2.8*a;f.shift+=3.8*k;
    f.lean-=k*(8.4+5.4*head);f.look+=k*(6+14*head);
    f.twist.jaw-=3.9*a;
    f.twist.tie+=8*k;f.twist.hair+=11*k;f.twist.key+=13*k;
    for(let i=0;i<2;i++){
      const arm=f.arm[i],d=i?-1:1;
      arm[0]+=k*(6+8*d);arm[1]+=k*(13-5*d);arm[2]+=k*(21+9*d);
    }
  }
  function loss(f,o){
    const r=f.rig,h=f.hidden;
    if(o.armLost){
      h.upper1=h.fore1=h.hand1=h.under1=h.knuckle1=h.guard1=true;
      if(r.num===19)h.axe=true;
    }
    if(o.legCrippled)h.calf1=h.shoe1=h.pad1=true;
    if(o.headless)h.head=true;
    if(o.headless||o.legCrippled||o.armLost){
      // A detached part takes its children with it. This includes the
      // Matriarch's shoulder sacs and the hound's extra hind-leg link.
      for(const [id,parent] of r.bones)if(h[parent])h[id]=true;
    }
  }
  function copy(f){
    let a=f.from;
    if(!a){
      a=f.from=Object.create(null);
      for(const id in f.p)a[id]=M.point();
    }
    for(const id in a){const b=f.p[id];write(a[id],b.x,b.y,b.a);}
    return a;
  }
  // Apply rotations along a parent-first traversal. For each child use
  // its actual displacement on the last frame, including a bent elbow.
  function foldTo(joint,parent,from,ref,up,down,goal,weight){
    const old=delta(from.a+down-ref.a-up);
    joint.a=parent.a+up+mix(old,goal*D,weight)-down;
  }
  function bend(f,a,rotation,back,settle,t){
    const r=f.rig,p=f.p,n=r.num,beast=n===7;
    const sign=back?1:-1;
    const twitch=sin(PI*t);
    const phase=n%4,arm=gate(t,.08,.77),leg=gate(t,.1,.79);
    for(const [id,parent] of r.bones){
      const from=a[id],b=p[id];
      if(!parent){b.a=rotation;continue;}
      const pr=p[parent],ref=a[parent];
      const da=pr.a-ref.a,c=cos(da),s=sin(da);
      const dx=from.x-ref.x,dy=from.y-ref.y;
      b.x=pr.x+dx*c-dy*s;b.y=pr.y+dy*c+dx*s;
      b.a=from.a+da;
      let damp=0,aim=0;
      if(id==='chest'){
        aim=beast?sign*7:sign*(phase-1)*2.1-9*twitch;damp=settle;
      }else if(id==='head'){
        aim=beast?-10:sign*((n%5)-2)*3.2+sign*11*twitch;damp=arm;
      }else if(!beast){
        const near=id.endsWith('1'),i=near?1:0;
        if(id==='upper0'||id==='upper1'){
          damp=arm;
          aim=sign*(near?21+phase*4:-7+phase*3)-r.arms[i].elbow.dir/D;
        }else if(id==='fore0'||id==='fore1'){
          const u=r.arms[i];
          const elbow=near?-18-phase*2:-7,shoulder=near?21+phase*4:-7+phase*3;
          foldTo(b,pr,from,ref,u.elbow.dir,u.wrist.dir,sign*(elbow-shoulder),arm);
        }else if(id==='hand0'||id==='hand1'){
          const u=r.arms[i];
          foldTo(b,pr,from,ref,u.wrist.dir,u.gripA,sign*(near?20+phase*2:18),arm);
        }else if(id==='thigh0'||id==='thigh1'){
          aim=(near?21+phase*4:4)-r.legs[i].knee.dir/D;damp=leg;
        }else if(id==='calf0'||id==='calf1'){
          const u=r.legs[i];
          foldTo(b,pr,from,ref,u.knee.dir,u.ankle.dir,near?-38-phase*7:-9,leg);
        }else if(id==='shoe0'||id==='shoe1'){
          foldTo(b,pr,from,ref,r.legs[i].ankle.dir,0,near?-21+phase*6:-9+phase*3,leg);
        }else if(id==='guard0'||id==='guard1'){
          aim=sign*5;damp=arm;
        }
      }else if(parent==='chest'||parent==='root'){
        if(id==='tail'){aim=12*sign;damp=arm;}
        if(id.startsWith('upper')){aim=id==='upper1'?-19:9;damp=arm;}
        if(id.startsWith('thigh')){aim=id==='thigh1'?-27:-14;damp=leg;}
      }
      if(beast){
        // Tuck the elbows onto the ground under the neck. The front paws
        // land ahead of the muzzle and the hocks fold towards the tail.
        const near=id.endsWith('1'),j=near?1:0;
        const axis=r.base;
        // Set directions of actual bones. A re-authored bind pose can
        // change its local axes, but cannot reverse a resting joint.
        if(id==='chest'){aim=-1.6;damp=arm;}
        if(id==='tail'){aim=26;damp=arm;}
        if(id.startsWith('upper')){aim=(near?-23:-14)-axis['fore'+j].dir/D;damp=arm;}
        if(id.startsWith('fore')){foldTo(b,pr,from,ref,axis['fore'+j].dir,axis['hand'+j].dir,near?96:110,arm);}
        if(id.startsWith('hand')){aim=near?4:1;damp=arm;}
        if(id.startsWith('thigh')){aim=(near?40:71)-axis['calf'+j].dir/D;damp=leg;}
        if(id.startsWith('calf')){foldTo(b,pr,from,ref,axis['calf'+j].dir,axis['hock'+j].dir,near?-125:-128,leg);}
        if(id.startsWith('hock')){foldTo(b,pr,from,ref,axis['hock'+j].dir,axis['shoe'+j].dir,near?116:92,leg);}
        if(id.startsWith('shoe')){aim=near?-2:-8;damp=leg;}
        if(id==='head'){b.y-=settle*.42;aim=-8;}
      }
      if(damp)b.a=rotation+from.a+delta(aim*D-from.a)*damp;
      if(back&&!beast){
        // Hair, ribbons and the air tank must settle behind the shoulder.
        // None of them can hold the weight of the body above the street.
        switch(id){
          case 'hair':b.a-=settle*(n===29?1.52:1.75);b.y-=6*settle;break;
          case 'ribbon':case 'streamer':b.a-=settle*(id==='streamer'?1.32:1.53);b.y-=3*settle;break;
          case 'bottle':b.y-=settle*26;b.x+=settle*5;break;
          case 'rope':b.y-=settle*15;break;
          case 'reservoir':case 'tank':b.y-=settle*8;break;
          case 'guard1':b.y-=settle*5;break;
          case 'bag':b.y-=settle*4;break;
        }
      }
    }
    if(r.pieces.palm)for(let i=0;i<2;i++){
      const hand=p['hand'+i],src=a['hand'+i];
      const da=hand.a-src.a,c=cos(da),s=sin(da);
      for(let j=0;j<2;j++){
        const key=(j?'knuckle':'under')+i;
        const old=a[key];if(!old)continue;
        const dx=old.x-src.x,dy=old.y-src.y;
        write(p[key],hand.x+dx*c-dy*s,hand.y+dy*c+dx*s,old.a+da);
      }
    }
  }
  function loose(f,it,t,side){
    const b=f.p[it.key],r=f.rig;
    const lift=pulse(t,.05,.27,.68),move=gate(t,.015,.73);
    const rest=it.key==='shield'?PI*.5:it.key==='battleaxe'?PI:0;
    const target=rest+roundHalf(it.a-rest);
    b.a=it.a+delta(target-it.a)*move+side*.48*lift;
    b.x=it.x+(side*8+(it.x<0?-5:6))*move;
    const floor=-support(r.edge[it.key],b.a);
    const bounce=pulse(t,.71,.78,.88)*1.6;
    b.y=min(floor,mix(it.y,floor,clamp(t*t/.51))-8.9*lift)-bounce;
    if(it.key==='hammer')offset(f.p.mallet,b,-48.3*r.defs[0].scale,0,b.a+PI/2);
  }
  function roundHalf(a){return Math.round(a/PI)*PI;}
  // A small final roll gives each silhouette a stable second support.
  const roll=[[0,0,2,-1,1,-2,-4,7,5,-5,2,5,-8,3,3,-2,-4,2,-1,1,15,-11,2,11,-1,-8,4,-3,-2,7,-9,-1],[0,2,-3,4,0,-5,6,9,3,3,3,-9,5,-7,0,1,3,-1,4,-5,-2,7,-3,-19,1,8,-5,-1,-3,2,3,-6]];
  function fall(f,o){
    const t=clamp(o.fall),side=o.fallDir<0?-1:1,n=f.rig.num;
    const r=f.rig,p=f.p,from=copy(f),massive=mass[n]>=1.5;
    const hit=massive?.77:.71;
    const land=gate(t,0,hit),skip=pulse(t,hit,hit+.07,hit+.18);
    const settle=gate(t,.12,.87);
    const rot=n===7?.018*side:side*(PI*.5+(n%3-1)*.056);
    const total=rot*land-side*skip*.078;
    bend(f,from,total,side===1,settle,t);
    const rollAngle=n===7?0:settle*D*roll[side>0?1:0][n];
    if(rollAngle)globalPose(f,rollAngle,0);
    let floor=-Infinity;
    for(const key of f.order){
      if(f.hidden[key]||r.items.includes(key)||key==='mallet')continue;
      const b=p[key];floor=max(floor,b.y+support(r.edge[key],b.a));
    }
    const lift=(massive?1.7:3.2)*skip+(o.lift||0)*pulse(t,.0,.36,hit);
    const vertical=-max(0,floor)-min(0,floor)*gate(t,0,.135)-lift;
    const horizontal=side*(n===7?7:4)*land;
    for(const key in p){p[key].x+=horizontal;p[key].y+=vertical;}
    for(const it of f.gear)loose(f,it,t,side);
  }
  function globalPose(f,angle,lift){
    const p=f.p;
    const x=p.root.x,y=p.root.y-9,c=cos(angle),s=sin(angle);
    for(const id in p){
      const b=p[id],dx=b.x-x,dy=b.y-y;
      write(b,x+dx*c-dy*s,y+dy*c+dx*s-lift,b.a+angle);
    }
  }
  function finish(f,o){
    loss(f,o);
    f.tether=false;
    if(o.cast&&f.p[o.cast]){
      const b=f.p[o.cast];
      if(o.flight>0){
        const q=clamp(o.flight),wave=sin(PI*q);
        // In the inspection loop a blade spins around its heavy end
        // only after it has cleared the fingers. Return below the face.
        if(o.cast==='hook'){
          b.x-=68*wave;b.y-=wave*6;
          b.a=mix(b.a,-.08,wave);
          f.tether=true;
        }else{
          const axe=o.cast==='battleaxe',axis=axe?28.7:-19.62;
          const across=gate(q,.101,.748);
          const centre=axe?-138:-115;
          const start=b.x+axis*cos(b.a),rise=b.y+axis*sin(b.a);
          const drift=gate(q,0,.38)*(1-gate(q,axe?.617:.53,1));
          const lift=axe?-69:-64;
          const spare=gate(q,.664,.866)*(1-gate(q,.935,1));
          const x=mix(start,centre,drift);
          const y=mix(mix(rise,lift,drift),axe?-28.4:-40.1,spare);
          const steer=gate(q,0,.186)*(1-gate(q,axe?.61:.671,axe?.864:.905));
          const a=mix(b.a,axe?-2.76:.13,steer)-2*PI*across;
          b.x=x-axis*cos(a);b.y=y-axis*sin(a);b.a=a;
        }
        b.y=min(b.y,-support(f.rig.edge[o.cast],b.a)-.2);
      }else f.hidden[o.cast]=true;
    }
    if(o.fall>0)fall(f,o);
    if(o.rot||o.liftPose)globalPose(f,o.rot||0,o.liftPose||0);
  }
  Object.assign(M,{mass,react,loss,fall,finish,globalPose});
})(window);