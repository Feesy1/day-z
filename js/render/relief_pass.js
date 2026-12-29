// Rescue trolley on the overhead supply line. The rifle, throw and
// muzzle use the same local origin as the original lift passenger.
(function(global){
  'use strict';
  const {min,max,abs,cos,sin,PI}=Math;
  const {line,oval,path,glow}=global.District;
  const ink='#121423',steel='#3e5564',teal='#67f8d3',paper='#fff4c9',gold='#ffd084';
  function rod(c,x,y,u,v,col,w){
    line(c,x,y,u,v,ink,w+3);line(c,x,y,u,v,col,w);
  }
  function axle(c,x,y,roll){
    c.save();c.translate(x,y);c.rotate(roll);
    oval(c,0,0,13,13,ink);
    oval(c,0,0,10.6,10.6,'#7c9094');
    oval(c,0,0,8.4,8.4,steel);
    for(let i=0;i<3;i++){
      line(c,0,-8,0,0,ink,3.8);c.rotate(2*PI/3);
    }
    oval(c,0,0,3.5,3.5,gold);
    c.restore();
  }
  function name(c,u){
    path(c,[-59,-6,57,-6,51,19,-49,19],ink,ink,2.1);
    line(c,-49,18,50,18,teal,2.8);
    global.LiftPass.mark(c,-36,5,u.medic,true);
    c.fillStyle=paper;
    c.font='900 22px Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(global.LiftCrew.nameOf(u.i,global.I18n.getLang()==='ru'),14,6,64);
  }
  function draw(c,e,u){
    if(u.at==null||u.gone)return;
    const k=global.LiftCrew.scale(e,u);
    const x=u.carX,y=e.groundY-u.carY-7;
    const width=e.viewWidth;
    const age=e.time-u.at,t=e.time;
    const skew=max(-19,min(31,.043*u.cv));
    const a=skew+x,b=y-146*k;
    c.save();
    c.lineJoin=c.lineCap='round';
    // Slack disappears on approach and returns as the pulley leaves.
    const fade=min(1,age*3.1,max(0,(e.cameraX+width+123-x)/183));
    c.globalAlpha*=fade;
    const left=e.cameraX-91,right=e.cameraX+width+91;
    const tilt=(u.i%2?1:-1)*.025;
    const y0=b-14-(a-left)*tilt,y1=b-14+(right-a)*tilt;
    rod(c,left,y0,a,b,steel,3.6);rod(c,a,b,right,y1,steel,3.6);
    line(c,left,y0-1,a,b-1,'#b4aea2',1.25);
    line(c,a,b-1,right,y1-1,'#b4aea2',1.25);
    oval(c,x,e.groundY-5,76,9,'#0413234d');
    c.translate(x,y);c.scale(k,k);
    const ox=skew/k;
    for(const dir of [-1,1]){
      const ch=ox+20*dir;
      rod(c,ch,-145,dir*42,-9,'#847365',3.3);
      rod(c,ch,-144,dir*37,-34,'#c6af82',1.8);
      axle(c,ch,-156,u.wheel);
    }
    path(c,[ox-37,-153,ox+37,-153,ox+26,-136,ox-28,-136],'#a95b2e',ink,2.3);
    line(c,ox-30,-150,ox+30,-150,gold,2.8);
    line(c,ox-18,-142,ox+13,-142,ink,6);
    const n=u.medic?Number(!u.supply&&!u.spent):2-u.shots;
    for(let j=0;j<n;j++)line(c,ox-17+j*15,-142,ox-8+j*15,-142,teal,3.7);
    if(u.ready){
      glow(c,ox+20,-144,58,43,teal,.54);
      oval(c,ox+20,-144,5,4,teal);
    }
    if(abs(u.cv)>275){
      const dir=u.cv>0?-1:1;
      for(let j=0;j<4;j++){
        const d=(t*5.2+.22*j)%1;
        const ax=ox+dir*(18+d*(49+j*8)),ay=-146+d*d*(24+5*j);
        line(c,ax,ay,ax-dir*12,ay-7*d,gold,2.4*(1-d)+.32);
      }
    }
    path(c,[-58,-13,55,-13,50,0,-54,0],steel,ink,3);
    line(c,-52,-12,51,-12,'#bfc9bf',3);
    global.LiftPass.passenger(c,e,u,0,-9);
    for(const dir of [-1,1]){
      rod(c,dir*45,-38,dir*45,-9,'#647586',5);
      line(c,dir*45,-35,dir*45,-29,gold,4.4);
    }
    rod(c,-46,-22,46,-22,'#674335',3);
    // Keep the train's brake signal clear even at the short edge of a
    // landscape phone. The name returns as soon as the warning ends.
    if(!e.rail||(e.trainBrakeState!=='warn'&&e.trainBrakeState!=='brake'))name(c,u);
    else line(c,-36,0,36,0,teal,3.8);
    c.restore();
  }
  function front(c,e,u){
    if(u.at==null||u.done)return;
    const ground=e.groundY;
    const b=u.supply;
    if(b&&e.time-b.at<.82){
      const k=e.time-b.at;
      const r=31+4*sin(k*20);
      oval(c,b.to,ground-6,r,7,'#06131cbb');
      oval(c,b.to,ground-6,r-4,4.7,teal);
      oval(c,b.to,ground-6,r-10,3.1,'#133629');
    }
    global.LiftPass.front(c,e,u);
    const pulse=u.pulse;
    if(pulse?.quick&&e.time-pulse.at<.32){
      const k=(e.time-pulse.at)/.32;
      c.save();c.globalAlpha*=(1-k)**1.4;
      for(const dir of [-1,1]){
        const x=pulse.x+dir*(41+278*k);
        line(c,x,ground-7,x-dir*(33+k*107),ground-10,teal,8*(1-k));
        line(c,x,ground-8,x-dir*57,ground-14,paper,3*(1-k));
        glow(c,x,ground-20,91,72,teal,.61);
      }
      c.restore();
    }
    const a=u.fire;
    if(!a?.bounces||e.time-a.at>=.205)return;
    const alpha=1-(e.time-a.at)/.205;
    c.save();c.globalAlpha*=alpha;c.translate(0,ground);
    for(const [x,y] of a.bounces){
      const j=(a.x+x)*.5,h=(a.y+y)*.5-12;
      for(const [col,w] of [['#25edcead',6],[paper,2.4]]){
        line(c,a.x,a.y,j,h,col,w);line(c,j,h,x,y,col,w);
      }
      glow(c,x,y,48,56,teal,.62);
    }
    c.restore();
  }
  global.ReliefPass={draw,front};
})(window);
