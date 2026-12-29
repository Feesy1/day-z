// The pole climber uses a jointed sixteen-piece atlas. The same rigid transforms
// feed the weapon hit points, Canvas renderer and WebGL mesh on the wet road.
(function(global){
  'use strict';
  const {min,max,sin,cos,hypot,atan2,sqrt,PI}=Math,tau=PI*2;
  const clip=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
  const ease=x=>{x=clip(x);return x*x*(3-2*x);};
  const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u;
  function offset(p,x,y,a){
    const c=cos(a),s=sin(a);
    return [p[0]+x*c-y*s,p[1]+x*s+y*c];
  }
  // Solve the intersection of two circles in the actor plane. The elbow
  // and knee always stay on their anatomical side of the loaded limb.
  function limb(a,x,y,L,K,pole){
    const dx=x-a[0],dy=y-a[1],d=hypot(dx,dy)||.001;
    const r=min(L+K-.02,max(Math.abs(L-K)+.01,d));
    const u=(r*r+L*L-K*K)/(2*r),v=sqrt(max(0,L*L-u*u))*pole;
    const b=[a[0]+(u*dx-v*dy)/d,a[1]+(u*dy+v*dx)/d];
    const c=[a[0]+r*dx/d,a[1]+r*dy/d];
    return {b,c,upper:atan2(b[1]-a[1],b[0]-a[0]),lower:atan2(c[1]-b[1],c[0]-b[0])};
  }
  function sample(o,rig){
    const h=o.cling,z=o.actor;
    const t=o.time||0,seed=o.phaseSeed||0;
    const v=o.fallen||o.fall!=null;
    const swing=(o.walkDistance||0)/138+seed*.159;
    const cycle=tau*swing;
    const run=clip(o.moveBlend??(o.moving?1:0));
    const on=h?.phase==='crawl'||h?.phase==='mark';
    const u=on?0:h?clip(h.u):1;
    const hang=h?1-ease(u/.53):0;
    const lock=on?clip(h.light):0,wind=h?.wind||0;
    const free=h?sin(u*PI):0;
    const air=clip((o.jumpZ||0)/51);
    const opened=h?.blind||z?.blinded;
    const stun=z?.blindUntil?clip((z.blindUntil-t)/.32):0;
    const landing=z?.climberAt!=null?1-ease((t-z.climberAt)/.32):0;
    const limp=max(stun*.72,landing);
    const attack=o.attackLunge?sin(PI*clip((1-o.attackLunge)*1.03)**1.37):0;
    const recoil=(o.flinch||0)*(o.hitDir||1)*(o.flipX||1);
    const clock=t*4.4+seed;
    const load=cos(2*cycle-.49)*run;
    const grip=sin(h?.sway||0)*hang;
    const hip=[2+4*grip+recoil*7-attack*13+2*load+3*free,
      -68.5+load*2.7+sin(clock)*1.1+3.1*run+4*hang+wind*8+23*limp+air*5+10*free];
    const angle=-.23-.13*run+.04*sin(clock)+.21*recoil-.32*attack-.34*limp+
      hang*(.23-.17*grip-.29*wind)+free*(opened?.55:-.44)+.12*lock;
    if(hang>0){
      // A planted hand carries the body. Project the shoulder inside
      // both reachable circles before solving the two elbow angles.
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const hand=h.hands[i],A=offset(hip,(i*2-1)*10,-27.1,angle);
        const dx=hand.x+2.6-A[0],dy=hand.y+21-A[1];
        const d=hypot(dx,dy);
        if(d>48.5){
          const load=(d-48.5)*hang/d;
          hip[0]+=dx*load;
          hip[1]+=dy*load;
        }
      }
    }
    // Each foot follows its actual spiked outsole. Let the pelvis
    // absorb excess extension at the very edge of a planted stride.
    const feet=[];
    for(let i=0;i<2;i++){
      const side=i*2-1;
      const k=swing+(i?0:.5),p=k-Math.floor(k);
      const release=.385,step=clip((p-release)/(1-release)),lift=sin(PI*step)**2;
      const x=lerp(i?14:-15,138*(p-release*.5-ease(step)),run);
      const a=(-.51*sin(PI*step)*cos(PI*step)+.19*lift)*run;
      const y=-(rig?rig.legs[i].footH(a):21.8)-16*lift*run;
      feet.push({x,y,a,lift,p,release});
      if(!h&&!air&&!(i&&o.legCrippled)){
        const root=offset(hip,8*side,-1,angle);
        hip[1]+=max(0,y-root[1]-sqrt(max(0,54.46**2-(root[0]-x)**2)));
      }
    }
    const collar=offset(hip,-4,-38,angle);
    const neck=offset(collar,-9+recoil*5,1+2*load+3*stun,angle);
    const nod=angle*.48+.061*sin(t*4.12+seed)+.43*recoil+.31*lock-.21*limp;
    const out=[];
    if(!v&&!h){out.legs=[];out.phase=swing-Math.floor(swing);}
    const put=(part,p,a)=>out.push([part,p[0],p[1],a]);
    function leg(near){
      const side=near?1:-1;
      const i=near?1:0;
      let {x,y,a,lift,p,release}=feet[i];
      if(h){
        x=lerp(x,side*(15+9*grip)+5*free,clip(hang+free));
        y-=hang*(near?34-12*grip:21+9*grip)+free*(near?31:9);
        a+=.68*side*hang+.39*free;
      }else{
        y-=air*(near?19:7);a+=air*side*.41;
        x+=limp*side*9;
      }
      const root=offset(hip,8*side,-1,angle);
      const j=limb(root,x,y,28.6,25.9,1);
      put('thigh'+i,root,j.upper-2.187);
      if(near&&o.legCrippled)return;
      put('shin'+i,j.b,j.lower-1.433);
      put('shoe'+i,j.c,a);
      if(out.legs)out.legs.push({ankle:{x:j.c[0],r:a,lift:16*lift*run,phase:p,planted:p<release}});
    }
    function arm(near){
      const side=near?1:-1;
      if(near&&o.armLost)return;
      const A=offset(hip,10*side,-27.1,angle);
      const wave=sin(cycle-.79)*side*run;
      let x=A[0]-24+10*side+16*wave-17*attack,y=A[1]+26+3*sin(clock+side)+13*wave-24*attack;
      let a=-.27*side-.17*wave+.34*attack+.13*sin(clock+side);
      if(h){
        const hand=h.hands[near?1:0];
        const high=hang;
        x=lerp(x,hand.x+2.6,high)-free*(opened?4:18);
        y=lerp(y,hand.y+21,high)-free*(opened?48:19);
        a=turn(a,2.01+hand.twist,high)+free*(opened?.41:.39);
      }else{
        y-=air*13;y+=limp*6;
        x+=air*side*12;
        a-=.19*limp;
      }
      const j=limb(A,x,y,21.8,27,-1);
      const i=near?1:0;
      put('sleeve'+i,A,j.upper-1.484);
      put('fore'+i,j.b,j.lower-1.897);
      put('claw'+i,j.c,a);
    }
    leg(false);arm(false);
    const reel=offset(hip,21,-24,angle),tilt=angle+.07*sin(clock*1.1)+.14*grip;
    put('spool',reel,tilt);
    put('hook',offset(reel,9,9,tilt),.36*sin(clock+1.7)+.62*sin(cycle-.58)*run+.76*grip+1.23*free+.43*recoil);
    leg(true);put('jacket',hip,angle);arm(true);
    if(!o.headless)put('head',neck,nod);
    if(v&&rig)collapse(rig,o,out,hip);
    return out;
  }

  // Lay the pack or the chest down first, then fold the arms and legs
  // without shortening either link. The fitted pose is shared by corpses
  // facing the same way, keeping the support searches out of the frame loop.
  function rest(rig,side,bare){
    const key=side+':'+bare;
    if(!rig.rest)rig.rest={};
    if(rig.rest[key])return rig.rest[key];
    const support=(name,a)=>global.InkBinding.support(rig.pieces[name].edge,a);
    const out={},H=[0,0];
    const load=(name,p,a)=>p[1]+support(name,a);
    let angle,level,head;
    for(let i=100;i<=220;i++){
      angle=side*i*.01;
      head=offset(H,-13,-37,angle);
      const back=offset(H,21,-24,angle);
      const ring=offset(back,9,9,angle);
      level=max(22,load('jacket',H,angle),load('spool',back,angle),load('hook',ring,angle*1.14));
      if(bare?i>=155:load('head',head,angle)>=level)break;
    }
    out.jacket=angle;
    out.spool=angle;
    out.head=angle;
    out.hook=angle*1.14;
    if(!bare)level=max(level,load('head',head,angle));
    for(let i=0;i<2;i++){
      const leg=offset(H,i?8:-8,-1,angle);
      const boot=out['shoe'+i]=side*(i?1.15:1.28);
      const dy=level-leg[1]-support('shoe'+i,boot);
      // The trailing knee can curl freely on the back. On the front it
      // extends as the kneecap meets the ground.
      let foot;
      for(let j=i?35:45;j<56;j+=.25){
        const x=min(j,sqrt(max(0,54.46**2-dy*dy)));
        foot=limb(leg,leg[0]-side*x,leg[1]+dy,28.6,25.9,1);
        if(load('thigh'+i,leg,foot.upper-2.187)<=level&&load('shin'+i,foot.b,foot.lower-1.433)<=level)break;
      }
      out['thigh'+i]=foot.upper-2.187;
      out['shin'+i]=foot.lower-1.433;
      const arm=offset(H,i?10:-10,-27.1,angle);
      const sign=i?-side:side;
      const fingers=out['claw'+i]=sign*.88;
      const y=level-support('claw'+i,fingers);
      let elbow;
      for(let j=25;j<=49;j+=.25){
        elbow=limb(arm,arm[0]+j*sign,y,21.8,27,-sign);
        if(load('sleeve'+i,arm,elbow.upper-1.484)<=level&&load('fore'+i,elbow.b,elbow.lower-1.897)<=level)break;
      }
      out['sleeve'+i]=elbow.upper-1.484;
      out['fore'+i]=elbow.lower-1.897;
    }
    rig.rest[key]=out;
    return out;
  }

  function collapse(rig,o,nodes,hip){
    const side=(o.fallDir||1)*(o.flipX||1);
    const k=clip(o.fall||0),early=sin(k*PI);
    const target=rest(rig,side,!!o.headless);
    const live=o.previous,at=id=>live?.find(n=>n[0]===id);
    const shift=at('jacket');
    hip[0]+=side*(13*k+7*early);
    const facing=shift?.[3]??nodes.find(n=>n[0]==='jacket')[3];
    const angle=turn(facing,target.jacket,k)-side*.19*early;
    const link=(name,x,y)=>{
      const part=nodes.find(n=>n[0]===name);
      if(!part)return;
      const from=at(name)?.[3]??part[3];
      const a=name==='jacket'?angle:turn(from,target[name],k)+early*(name==='hook'?side*1.24:name==='head'?-.22*side:0);
      part[1]=x;part[2]=y;part[3]=a;
      return a;
    };
    link('jacket',...hip);
    link('head',...offset(hip,-13,-37,angle));
    const pack=offset(hip,21,-24,angle);
    const spool=link('spool',...pack);
    link('hook',...offset(pack,9,9,spool));
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      const leg=offset(hip,s*8,-1,angle);
      const upper=link('thigh'+i,...leg);
      const knee=offset(leg,28.6,0,upper+2.187);
      const lower=link('shin'+i,...knee);
      if(lower!=null)link('shoe'+i,...offset(knee,25.9,0,lower+1.433));
      const arm=offset(hip,s*10,-27.1,angle);
      const sleeve=link('sleeve'+i,...arm);
      if(sleeve!=null){
        const elbow=offset(arm,21.8,0,sleeve+1.484);
        const fore=link('fore'+i,...elbow);
        link('claw'+i,...offset(elbow,27,0,fore+1.897));
      }
    }
    let low=-Infinity;
    for(const n of nodes)low=max(low,n[2]+global.InkBinding.support(rig.pieces[n[0]].edge,n[3]));
    for(const n of nodes)n[2]-=low;
  }
  global.ClimberRig={sample,eye:[-17*.351,-46*.351]};
})(window);
