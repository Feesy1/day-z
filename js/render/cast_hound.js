// Four beats, followed by suspension. The back legs have a separate
// hock link, so a push-off never bends the knee backwards.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {D,TAU,pulse,wrap,clamp,mix,gate,fade,write,bind,offset,solve,detail,support,nodes}=M;
  const {sin,cos,min,max,sqrt,PI,abs}=Math;
  const down=[0,.819,.736,.343], lane=[-61.32,-14.34,.14,27.34], depths=[3,0,6,0];
  const rest=[-76,-39,3,32];
  function hound(f,o){
    const p=f.p,r=f.rig,b=r.base;
    const k=f.drive,t=f.phase,u=clamp(o.u||0),clock=f.breathPhase;
    f.action=o.action||'';f.u=u;f.track=null;
    const grip=o.action==='pounce',biting=grip||o.action==='attack';
    const wind=biting?pulse(u,.02,.29,.51):0;
    const dive=biting?pulse(u,.31,.565,.88):0;
    const snap=biting?pulse(u,.505,.591,.736):0;
    const air=max(f.air,grip?pulse(u,.3,.53,.81):0);
    const rock=sin(TAU*t)*k,bob=cos(TAU*(t-.11))*k;
    const hit=o.hit||0;
    const bounce=.8*sin(clock);
    const x=17+7*wind-(grip?9:16.5)*dive+5*hit;
    let y=-58.11+1.6*bob+1.65*rock+4.4*wind-2.2*dive;
    const pitch=(-2-3*wind+5*dive+5*hit-3.3*rock+1.2*bounce)*D;
    if(!f.paws)f.paws=[{},{},{},{}];
    for(let i=0;i<4;i++){
      const front=i<2,near=i%2,j=front?k:k*.96,foot=f.paws[i];
      const q=wrap(t+down[i]),v=clamp((q-.305)/.695);
      const ph=sin(PI*v),lift=ph*ph;
      const travel=f.gait.stride*(q-.1525-fade(v));
      const sign=near?1:-1;
      const flick=pulse(v,.03,.35,.82);
      const a=D*((front?-29:-32)*j*flick+10*j*lift+air*(front?21:-26)-5*wind);
      const start=b[front?'upper'+near:'thigh'+near];
      const bx=front?start.x*cos(pitch)-start.y*sin(pitch)+(near?6.24:0):start.x+(near?3.9:1.04);
      const spring=gate(-rock,-.37,.65);
      const by=front?start.y*cos(pitch)+start.x*sin(pitch)+bounce-(near?1.87:.13):start.y-(near?3.84+1.94*spring:1.65);
      const sole=r.edge[front?'hand'+near:'shoe'+near];
      const h=front?12.5+3*sign:8.6+1.6*sign;
      const extra=(front?-13:12)*air;
      const reach=front?r.arms[near].elbow.len+r.arms[near].wrist.len:
        b['calf'+near].len+b['hock'+near].len+b['shoe'+near].len;
      const folding=i===1?11.2*gate(v,.28,.66)*(1-gate(v,.851,.993)):0;
      const legX=mix(rest[i],lane[i]+travel+(front?-8:3.6)*lift+folding,j);
      const want=legX+extra-bx+(front?3:2)*wind-(front?9:5)*dive;
      const span=reach*(want<0?(front?.817:.61):(front?.665:.72));
      const ease=max(0,abs(want)-span+6);
      const dx=ease?Math.sign(want)*(span-36/(6+ease)):want;
      const yy=-support(sole,a)-depths[i]-lift*j*h-air*(front?7:13);
      const ax=x+bx+dx;
      const toe=b['shoe'+near];
      const hock=D*(7-3*rock+lift*9-12*air)-.976*Math.asin(dx/reach);
      const px=front?ax:ax+sin(hock)*toe.len,py=front?yy:yy-cos(hock)*toe.len;
      const d=(front?reach:reach-toe.len)*(front?.991:.972);
      const slack=px-x-bx;
      const low=py-by-sqrt(max(.05,d*d-slack*slack));
      // Let the pelvis follow the push-off before the hock reaches full
      // extension. Switching supporting paws must not snap the knee.
      const band=max(0,7.1-abs(y-low));
      y=max(y,low)+band*band/28.4;
      Object.assign(foot,{x:ax,y:yy,bx,by,px,py,a,hock,lock:v===0&&!air});
    }
    write(p.root,x,y);
    write(p.chest,x,y+bounce,pitch);
    bind(p.head,p.chest,b.head);
    p.head.x+=2*wind-(grip?4.1:6.62)*dive-3.63;
    p.head.y-=2.04-1.25*bob;
    p.head.a=D*(-5+6*wind-2*dive-5*snap+17*hit+4*air-3*rock);
    for(let i=0;i<4;i++){
      const front=i<2,j=i%2,foot=f.paws[i];
      const top=p[front?'upper'+j:'thigh'+j],mid=p[front?'fore'+j:'calf'+j];
      const end=p[front?'hand'+j:'hock'+j],toe=p['shoe'+j];
      write(top,x+foot.bx,y+foot.by);
      // Keep the gathered paw under the chest. The hock is allowed
      // to close during flight without crossing through the thigh.
      const gap=front?(j?22:21):(j?14:13);
      const safeY=top.y+gap-.22*abs(foot.px-top.x);
      foot.py=max(foot.py,safeY);
      solve(top,mid,end,foot.px,foot.py,b[front?'fore'+j:'calf'+j],b[front?'hand'+j:'hock'+j],front?-1:1);
      end.a=foot.a;
      if(!front){
        end.a=foot.hock-b['shoe'+j].dir;
        offset(toe,end,b['shoe'+j].x,b['shoe'+j].y,foot.a);
      }
    }
    f.twist.jaw=-2-2*sin(clock)-16*dive+18*snap+2*wind;
    f.twist.tail=8*sin(clock*.79)+8*bob+12*dive-13*wind+10*air;
    f.twist.ring=6.2*rock+8*wind-12*dive;
    detail(f);
    if(M.finish)M.finish(f,o);
    return nodes(f);
  }
  M.hound=hound;
})(window);
