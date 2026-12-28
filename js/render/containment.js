// Glass and fluid are composed in layers. The arms, leads and heart traces
// share the tank's pulse. Breaking a vessel is a scenery response only.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,clamp,glow,mod}=D;
  const {sin,cos,PI}=Math;
  const dark='#103d38';
  const glass=[];
  function wall(isHot){
    if(glass[+isHot])return glass[+isHot];
    const c=D.layer(136,260);
    const g=c.createLinearGradient(0,0,136,0);
    for(const [x,a] of [[0,'8b'],[.043,'08'],[.102,'12'],[.165,'67'],[.206,'34'],[.22,'06'],[.6,'01'],[.753,'0b'],[.846,'46'],[.901,'05'],[.96,'1a'],[1,'56']]){
      g.addColorStop(x,(isHot?'#ffcda3':'#e5ffe7')+a);
    }
    c.fillStyle=g;c.fillRect(0,0,136,260);
    const v=c.createLinearGradient(0,0,0,260);
    v.addColorStop(0,'#1c1c262e');v.addColorStop(.31,'#d7f0ff08');v.addColorStop(.7,'#40646b07');
    v.addColorStop(1,'#0c10222d');
    c.fillStyle=v;c.fillRect(0,0,136,260);
    const rand=D.seed(118);
    for(let i=0;i<36;i++){
      const x=rand()*136,y=rand()*260;
      line(c,x,y,x-.4,y+rand()*12,'#eaffff17',.97);
    }
    path(c,[0,185,136,78,136,90,0,223],'#efffff0c');
    return glass[+isHot]=c.canvas;
  }
  function bubbles(c,x,y,w,h,t,count,hot){
    if(h<1)return;
    const back=hot?'#ff7b32':'#28cf81';
    const light=hot?'#ffddb2':'#cdffb9';
    for(let i=0;i<count;i++){
      const u=mod(t*(.2+.034*(i%6))+i*.33379,1);
      const a=x+w*(.39*sin(i*8.6)+.041*sin(i*2+9*u));
      const b=y+h*(1-u);
      const r=(1.34+.85*(i%5))*clamp(7*Math.min(u,1-u));
      if(r<.28)continue;
      oval(c,a,b,r,r*.94,back+'4c');
      c.beginPath();c.arc(a,b,r,0,6.2832);c.strokeStyle=light+'89';c.lineWidth=.85;c.stroke();
      oval(c,a-.26*r,b-.47*r,.31*r,.23*r,light);
    }
  }
  function cord(c,x,y,x1,y1,x2,y2,x3,y3,w,bg,fg){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x1,y1,x2,y2,x3,y3);
    c.lineWidth=w;c.strokeStyle=bg;c.stroke();
    c.lineWidth=w*.33;c.strokeStyle=fg;c.stroke();
  }
  function bone(c,x,y,a,b,w,shade){
    line(c,x,y,a,b,dark,w+2.7);
    line(c,x,y,a,b,shade,w);
    line(c,x+w*.24,y,a+w*.24,b,'#9ddd9556',1.8);
  }
  function arm(c,k,t,awake,heavy){
    const sway=sin(t*1.63+k);
    const x=k*17,y=-14;
    const elX=x+k*(14+sway*3),elY=y+23-10*awake;
    const handX=k*(38+sway*3);
    const handY=elY+cos(t*1.8+k)*6+13-40*awake;
    const w=heavy?15:11;
    bone(c,x,y,elX,elY,w,'#226149');
    bone(c,elX,elY,handX,handY,w*.76,'#357e54');
    c.save();c.translate(handX,handY);
    c.scale(k,1);c.rotate(-.43-.98*awake-.24*sway);
    oval(c,0,0,6.65,7.5,dark);
    for(let i=0;i<4;i++){
      const fx=(i-1.6)*2.65;
      const ex=fx*(1.46+awake*.78)+1,ey=10+sin(i)*3;
      line(c,fx,1,ex,ey,dark,2.7);
      line(c,ex,ey,ex-2,ey+1.6,dark,1.96);
    }
    line(c,-2,2,-10,5.4,dark,3.8);
    c.restore();
  }

  function specimen(c,x,y,t,awake,kind){
    const heavy=kind===2;
    const sw=sin(t*1.16);
    const ox=x+sw*3,oy=y+cos(t*1.6)*6-4*awake,angle=-.07+sw*.09;
    const px=ox+cos(angle)*15+sin(angle)*26,py=oy+sin(angle)*15-cos(angle)*26;
    // Keep the ends fixed at the ports even as the subject floats.
    cord(c,x-29,196,x-52,283,x-58,oy+15,ox-8,oy,5,'#173c36','#5c9263');
    cord(c,x+28,196,x+56,267+sw*14,px+9,py-21,px,py,4,'#23584b','#588f6b');
    c.save();c.translate(ox,oy);c.rotate(angle);
    c.globalAlpha=.78;
    for(const k of [-1,1]){
      const kneeX=k*(16+sin(t*1.38+k)*5)+3;
      const kneeY=48+cos(t+k*1.7)*6;
      const bootX=k*17-11+cos(t*.87+k*1.7)*7;
      const bootY=kneeY+24+sin(t*1.26+k)*4;
      bone(c,k*8,22,kneeX,kneeY,heavy?16:13,'#19463e');
      bone(c,kneeX,kneeY,bootX,bootY,11,'#327053');
      c.save();c.translate(bootX,bootY);c.rotate(k*.47+.19*sin(t));
      path(c,[-6,-3,6,-3,8,7,9,13,5,16,-7,11],dark,'#518b61',1.3);
      c.restore();
    }
    arm(c,-1,t,awake,heavy);
    c.save();c.scale(heavy?1.31:1,1+.03*sin(5*t));
    path(c,[-19,-19,-7,-24,8,-24,22,-18,20,-7,14,9,17,25,-1,30,-15,26,-14,8,-21,-9],
      '#255942',dark,2.7);
    path(c,[-5,-20,1,-9,-5,9,4,22,12,24,7,4,15,-8,12,-21],'#102d32a8');
    for(let i=0;i<4;i++){
      const a=-9+i*5;
      line(c,-6,a,-14,a-2,'#6dad71',2.45);line(c,3,a,12-i,a-3,'#5f9a69',1.9);
    }
    line(c,-12,18,14,17,dark,5.5);
    c.restore();
    arm(c,1,t,awake,heavy);
    // The oversized skull and broken jaw echo the road walkers.
    c.translate(3,-27);c.rotate(.24+sw*.18-.36*awake);
    oval(c,0,-13,22,20,dark);
    oval(c,0,-13,20,19,'#317554');
    path(c,[-19,-21,-24,-27,-14,-25,-11,-33,-7,-29,-3,-37,4,-32,11,-33,12,-30,20,-30,21,-24,17,-17,8,-21,-1,-17,-10,-20,-17,-11],dark);
    const jaw=4*awake+sin(3*t)*1.25;
    path(c,[-12,-7,17,-9,16,7+jaw,6,9+jaw,-7,7,-13,4],dark);
    line(c,0,5+jaw,12,4+jaw,'#4e905d',4);
    for(let i=0;i<4;i++)line(c,-2+i*4,-4,-1+i*4,-1,'#9ab66b',2.7);
    for(const k of [-1,1]){
      const a=4+k*9;
      oval(c,a,-12,6.55,7.6,dark);
      oval(c,a,-11,3.16,2.86,awake>.3?'#ffc26a':'#95b95d');
      if(awake>.15)glow(c,a,-11,29,25,'#ffb431',awake*.82);
    }
    oval(c,-19,-5,4.35,5,dark);
    c.restore();
  }

  function pulse(v){
    const q=mod(v*2,.99);
    return Math.max(0,1-Math.abs(q-.21)/.105)*.11-Math.max(0,1-Math.abs(q-.4)/.1)*.21
      +Math.max(0,1-Math.abs(q-.46)/.104)*.48-Math.max(0,1-Math.abs(q-.56)/.084)*.32
      +Math.max(0,1-Math.abs(q-.71)/.133)*.13;
  }
  function ecg(c,x,y,width,height,t,rr,offline,shear=-.092){
    c.save();c.translate(x,y);
    c.transform(1,0,shear,1,0,0);
    c.fillStyle='#153735';c.fillRect(0,0,width,height);
    for(let i=7;i<width;i+=12)line(c,i,0,i,height,'#306058',.74);
    for(let i=6;i<height;i+=12)line(c,0,i,width,i,'#2d5655',.72);
    const col=offline?'#ef7558':'#6ef8d5';
    const play=mod(t*rr*.48,1);
    if(!offline)glow(c,width*.5,height*.5,1.46*width,height*1.1,'#23edeb',.25);
    let last=play;
    const depth=offline?0:height;
    let v=height*.52-depth*pulse(play);
    for(let i=0;i<46;i++){
      const a=i/46;
      const u=mod(play-(i+1)/46,1),y=height*.52-depth*pulse(u);
      c.globalAlpha=clamp(1.25-a);
      if(u<last)line(c,last*width,v,u*width,y,col,2.4);
      if(i===0)oval(c,last*width,v,2.6,2.6,'#ddfff9');
      last=u;v=y;
    }
    c.restore();
  }

  function glassClip(c,x){
    c.beginPath();c.moveTo(x-68,211);
    c.bezierCurveTo(x-60,199,x+60,199,x+68,211);
    c.lineTo(x+68,449);
    c.bezierCurveTo(x+58,462,x-58,462,x-68,449);c.closePath();c.clip();
  }
  function culture(c,d,p,t){
    const x=427,world=p.wx+x*d.s;
    if(x+p.x< -121||x+p.x>d.w+121)return;
    const shot=(d.t-d.run.shot<.19&&Math.abs(world-d.run.shotX)<380);
    if(shot||d.t-d.run.power<.31)p.alert=d.t;
    const awake=clamp(1-(d.t-(p.alert??-8))*.78);
    const power=.53+.16*sin(5.2*t)+.21*awake;
    glow(c,x,368,340,468,'#49dd82',power*.46);
    c.save();glassClip(c,x);
    c.fillStyle='#278253';c.fillRect(x-70,198,140,263);
    glow(c,x-4,328,218,347,'#49fb7c',.97);
    glow(c,x+3,354,125,236,'#caff8c',.69);
    oval(c,x,214,67,10,'#78ef93a9');
    oval(c,x,450,69,11,'#1746378c');
    const kind=mod(p.j,4);
    if(!d.low)bubbles(c,x,226,137,213,t,14,false);
    if(kind===1){
      // A late-stage colony. Individual threads are fixed to the floor.
      for(let i=0;i<6;i++){
        const a=x+cos(6.99*i)*36;
        cord(c,a,455,a+23*sin(t+i),326,x+sin(t+i)*34,357,x,322,6,'#155441','#64a066');
      }
      for(let i=0;i<12;i++){
        const a=x+sin(i*4.77)*(30+sin(t*2+i)*6);
        const b=311+cos(i*4.72)*52+sin(t*2.7+i)*3;
        const r=12+4*sin(5*i+2*t);
        oval(c,a,b,r,r*1.3,dark);
        oval(c,a,b,r*.9,r*1.19,'#1a7145');
        oval(c,a-3,b-6,r*.35,r*.45,'#8bd569');
      }
    }else specimen(c,x,323,d.reduced?t*.33:t,awake,kind);
    bubbles(c,x,222,128,222,t,d.low?9:18,false);
    c.drawImage(wall(false),x-68,202,136,259);
    line(c,x-62,214,x-62,449,'#c7ff9dc9',1.8);
    if(!d.reduced){
      const scan=mod(t*.28,1);
      const y=228+206*scan;
      c.globalAlpha=clamp(5*Math.min(scan,1-scan))*.82;
      glow(c,x,y,179,16,'#a8fd93',.41);
      line(c,x-66,y,x+66,y,'#b3ffbb93',1.3);
    }
    c.restore();
    glow(c,x,515,200,30,'#69fe92',power*.33);
  }
  // Existing stress cracks in the right-hand cylinder are at (1000,250)
  // and (943,395). New fracture branches follow them as the level drains.
  const fractures=[
    [1004,263,993,250,995,243,982,236,980,217,966,200],
    [1004,263,1001,249,1010,239,1007,222,1011,209],
    [1004,263,1017,259,1021,245,1033,242,1041,231],
    [1004,263,1008,268,1021,272,1024,282,1042,290],
    [1004,263,993,279,994,294,985,317,984,341],
    [1004,263,988,262,978,270,967,268,954,276,943,283],
    [1004,263,1001,268,985,272,972,285,958,287,941,300],
    [1004,263,993,259,979,253,966,255,951,248,944,238],
    [995,243,984,245,977,236],[1021,245,1022,227,1019,216],
    [994,294,1003,308,1002,329,1008,344],[1017,259,1029,269,1035,267,1045,274],
    [1021,272,1022,302,1036,321,1036,332],[985,272,980,266,982,256,995,243],
    [993,279,1001,286,1015,285,1021,272],[1001,249,1017,259],
    [941,399,930,384,932,380,921,375,913,347],[941,399,954,386,958,369,978,356,986,329],
    [941,399,950,413,949,426,966,438,969,457],[941,399,953,393,967,399,982,386,1004,384],
    [941,399,921,409,918,419,895,431],[941,399,927,398,923,391,919,388,911,389],
    [941,399,941,414,950,422,954,442,944,450]
  ];
  function shatter(c,age){
    for(let i=0;i<fractures.length;i++){
      const points=fractures[i];
      const k=clamp(age*9-.06*i)*(points.length*.5-1);
      const n=Math.floor(k);
      const x=points[2*n],y=points[2*n+1];
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let j=1;j<=n;j++)c.lineTo(points[j*2],points[j*2+1]);
      if(k>n)c.lineTo(x+(points[2*n+2]-x)*(k-n),y+(points[2*n+3]-y)*(k-n));
      c.lineWidth=i<8||i>15?1.63:1.04;c.strokeStyle='#04121acd';c.stroke();
      c.save();c.translate(1,1);c.lineWidth=.85;c.strokeStyle='#cefff144';c.stroke();c.restore();
    }
  }
  function leak(c,d,p,t){
    const x=973,wx=p.wx+x*d.s;
    if(x+p.x< -164||x+p.x>d.w+164)return;
    const run=d.run;
    if(p.leak==null && (
      (d.t-run.blast<.6&&Math.abs(wx-run.blastX)<421)||
      (d.t-run.power<.43&&Math.abs(wx-run.powerX)<550)||
      (d.t>2.9&&d.t-run.shot<.09&&Math.abs(wx-run.shotX)<128)))p.leak=d.t;
    const age=d.t-(p.leak??1e6),open=age>=0;
    const amount=clamp(age/2.95);
    const level=213+210*amount*(2-amount)+2*sin(t*4);
    const h=446-level;
    c.save();glassClip(c,x);
    if(open){
      c.fillStyle='#112633ef';c.fillRect(x-70,198,144,level-194);
      glow(c,x,level-53,146,209,'#46bc74',.23);
      oval(c,x,level,71,7,'#b4ff99cc');
      c.drawImage(wall(false),x-68,202,136,259);
      shatter(c,age);
      for(let i=0;i<6;i++){
        const a=mod(t*.37+i*.38,1);
        line(c,x+sin(3*i)*56,level-a*(level-209),x+sin(3*i)*56,level-a*(level-209)+14,'#90d6b127',1.4);
      }
    }
    bubbles(c,x,level,112,h,t*.81,d.low?6:11,false);
    c.restore();
    const spray=clamp(Math.min(age*6,(1.98-age)*2.1));
    if(spray>0){
      const n=d.low?9:17;
      const pressure=clamp((1.91-age)/1.56);
      const len=26+58*pressure;
      c.save();c.globalAlpha=spray;
      c.beginPath();c.moveTo(942,399);
      for(let j=1;j<=18;j++){
        const s=j/18;
        if(s>age*2.35)break;
        const x=942-s*len+sin(t*17-s*9)*s*2;
        const y=399+(121*s-8)*s;
        c.lineTo(x,y);
      }
      c.strokeStyle='#16754a';c.lineWidth=7*spray;c.stroke();
      c.strokeStyle='#97fb73';c.lineWidth=3.65*spray;c.stroke();
      c.restore();
      for(let i=0;i<n;i++){
        const u=mod(age*2.24+i*.133,1);
        if(u>age*2.45)continue;
        const a=942-u*(len+cos(i*13)*27);
        const b=399+u*(118*u-7);
        line(c,a+3*(1-u),b-11*u,a,b,i%2?'#92ed75':'#32bd6a',spray*3.1+.1);
        oval(c,a,b,spray*2.4,spray*3.1,'#ceff9b');
        const x=942-len+(u-.5)*53;
        oval(c,x,513-sin(u*PI)*17*(.62+sin(i)*.45),2*spray,1.8*spray,'#abf184');
      }
      glow(c,944,393,127,164,'#91ff7c',.46*spray);
      D.haze(c,930,483,313,107,.46*spray);
    }
    const pool=clamp((age-.29)*1.6);
    if(pool>0){
      oval(c,887+18*pool,513,102*pool,8*pool,'#134936');
      oval(c,887+21*pool,511,96*pool,6*pool,'#52b957');
      oval(c,905,512,46*pool,1.3,'#b8ff6d');
    }
    if(!d.reduced){
      const drip=mod(t*.83,1);
      const x0=1027+drip*7,y=477+34*drip*drip;
      oval(c,x0,y,2.1,3.3,'#7df842');
      oval(c,x0+3,514,8*drip+2,1.7,'#b2ff729e');
    }
  }
  function lab(c,d,p){
    if(p.x>d.w||p.x+d.span<0)return;
    const t=d.t+.329*mod(p.j,31);
    culture(c,d,p,t);leak(c,d,p,t);
    if(p.x+728>0&&p.x+571<d.w){
      const rate=d.t-p.alert<.81?1.7:1.04;
      ecg(c,607,244,97,68,t,rate,false);
      glow(c,644,275,177,150,'#36f8ff',.19);
      const off=p.leak!=null;
      for(let i=0;i<3;i++)oval(c,752+i*13,321,3.3,3.3,off?'#ea604a':sin(9*t+i)>0?'#abffca':'#347479');
      if(!d.low)ecg(c,708,344,79,34,t+.4,.84,off,.34);
    }
    if(d.t-p.leak<1.37){
      const k=sin((d.t-p.leak)*7)**2;
      glow(c,1124,207,238,197,'#ff5639',.43*k);
      oval(c,1126,216,7,14,'#ff5949');
    }
  }
  D.rooms.industrial=(c,d)=>{
    D.tiles(c,d,lab);
    D.drift(c,d,469,-19,408,616,96,.18);
  };
  global.Containment={wall,bubbles,cord};
})(window);
