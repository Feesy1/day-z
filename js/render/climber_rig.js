// The pole climber uses a jointed nine-piece atlas. The same rigid transforms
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
  // Atlas rectangle, painted joint and world units per source pixel.
  const layout={
    head:[43,9,397,407,238,334,.150],
    jacket:[484,21,290,398,643,357,.145],
    spool:[893,39,309,364,1038,216,.096],
    sleeve1:[132,466,188,327,215,557,.119],
    fore1:[505,448,214,372,656,509,.102],
    claw1:[846,458,357,322,1128,537,.097],
    thigh1:[57,850,321,383,272,928,.111],
    shin1:[523,848,204,377,606,914,.098],
    shoe1:[864,919,320,295,1101,976,.101]
  };
  function bind(img){
    const page=document.createElement('canvas'),pieces={};
    const W=page.width=img.width,H=page.height=img.height;
    page.getContext('2d').drawImage(img,0,0);
    for(const [name,[u,v,w,h,cx,cy,scale]] of Object.entries(layout)){
      const x0=(u-cx)*scale,y0=(v-cy)*scale,x1=x0+w*scale,y1=y0+h*scale;
      const edge=[];
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        edge.push((x0+x1)/2+cos(a)*(x1-x0)*.448,(y0+y1)/2+sin(a)*(y1-y0)*.46);
      }
      pieces[name]={name,x0,y0,x1,y1,u,v,w,h,pageW:W,pageH:H,
        uv:[u/W,1-v/H,(u+w)/W,1-(v+h)/H],edge};
    }
    return {key:'climber',page,pieces,capacity:16,legs:[null,{b:25.7,lower:-.142}]};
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
  function sample(o){
    const h=o.cling,z=o.actor;
    const t=o.time||0,seed=o.phaseSeed||0;
    const v=o.fallen;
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
    const collar=offset(hip,-4,-38,angle);
    const neck=offset(collar,-9+recoil*5,1+2*load+3*stun,angle);
    const nod=angle*.48+.061*sin(t*4.12+seed)+.43*recoil+.31*lock-.21*limp;
    const out=[];
    const put=(part,p,a)=>out.push([part,p[0],p[1],a]);
    function leg(near){
      const side=near?1:-1;
      const k=swing+(near?0:.5),p=k-Math.floor(k);
      const release=.385,step=clip((p-release)/(1-release)),lift=sin(PI*step)**2;
      const ankle=lerp(near?14:-15,138*(p-release*.5-ease(step)),run);
      let x=ankle,y=-21.8-16*lift*run;
      let a=(-.51*sin(PI*step)*cos(PI*step)+.19*lift)*run;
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
      put('thigh1',root,j.upper-2.187);
      if(near&&o.legCrippled)return;
      put('shin1',j.b,j.lower-1.433);
      put('shoe1',j.c,a);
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
      put('sleeve1',A,j.upper-1.484);
      put('fore1',j.b,j.lower-1.897);
      put('claw1',j.c,a);
    }
    leg(false);arm(false);
    put('spool',offset(hip,21,-24,angle),angle+.07*sin(clock*1.1)+.14*grip);
    leg(true);put('jacket',hip,angle);arm(true);
    if(!o.headless)put('head',neck,nod);
    if(v)collapse(o,out,hip);
    return out;
  }

  function collapse(o,nodes,hip){
    const blend=ease((o.progress||0)/.56);
    const previous=o.previous;
    const d=o.fallDir*(o.flipX||1),k=clip(o.fall||0);
    const turnBody=d*(k*1.48-.24*sin(PI*k));
    const c=cos(turnBody),s=sin(turnBody);
    const lower=43*k+8*sin(k*PI);
    let offset=0;
    for(const row of nodes){
      const num=offset++;
      let prev=previous?.[num];
      if(prev&&prev[0]!==row[0])prev=previous.find(p=>p[0]===row[0]);
      const dx=lerp(prev?.[1]??row[1],row[1],blend)-hip[0];
      const dy=lerp(prev?.[2]??row[2],row[2],blend)-hip[1];
      row[1]=hip[0]+dx*c-dy*s+13*d*k;
      row[2]=min(-8,hip[1]+dy*c+dx*s+lower);
      row[3]=turn(prev?.[3]??row[3],row[3],blend)+turnBody;
    }
  }
  global.ClimberRig={bind,layout,sample};
})(window);
