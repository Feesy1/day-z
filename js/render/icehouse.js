// The conveyor crosses a chilled room which extends behind the rail.
// The strip curtains respond to the same pressure pulse as the fans.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece,M=global.Machinery;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max}=Math;
  const frame=new S.Room();
  const ink='#0b1524',edge='#788a92',metal='#344752',frost='#9ad7e4';
  function rime(c,w,h){
    const r=seed(127);
    for(let i=0;i<81;i++){
      const x=r()*w,top=sin(x*.14)*2+r()*4,dy=r()**3*44+6;
      const shade=grad(c,x-4,2,x+7,2,'#90afbc','#9fdfee','#466877','#344c5c');
      path(c,[x-7,top-5,x+6,top-5,x+4,top+6,x+2,top+dy*.56,x-1,top+dy,
        x-2,top+dy*.45,x-4,top+3],shade,'#30505e',.73);
      line(c,x-1,top,x-1,top+dy*.63,'#d1eff6',1.3);
    }
    block(c,0,0,w,5,grad(c,0,0,w,8,'#718f97','#98cbd4','#678184'));
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,34,297,'#e1faff80','#0a1b284d');
  }
  function rearWall(c,w,h,n){
    const r=seed(568);
    block(c,0,0,w,h,'#112334');
    for(let x=0;x<w;x+=37)for(let y=0;y<h;y+=35){
      const base=r()>.5?'#294355':'#28374a';
      block(c,x,y,36,34,base,ink,1.3);
      line(c,x+1,y+1,x+34,y+1,'#789398',1);
      if(r()>.65)line(c,x,y+34,x+13,y+11,'#081827',1);
    }
    for(const x of [15,w*.28,w*.78,w-16]){
      block(c,x-6,0,12,h,metal,ink,3);
      line(c,x-3,0,x-3,h,edge,2);
    }
    block(c,0,h-51,w,51,'#0c1825');
    block(c,w*.27,55,w*.49,h-55,ink,metal,3);
    block(c,w*.32,68,w*.39,h-68,grad(c,0,68,0,h,'#112239','#263c53','#172632'));
    for(let i=0;i<3;i++){
      const y=31+49*i;
      block(c,76,y,288,11,metal,ink,1.8);
      block(c,147,y+6,154,6,n?'#dca877':'#9acae3');
    }
    for(let i=0;i<27;i++){
      const x=r()*w,y=r()*h;
      path(c,[x,y,x+12,y+4,x+8,y+12,x+16,y+18,x+11,y+17,x+5,y+9],'#7096ac4f');
    }
    weather(c,w,h,667,1826,'#89bacc38','#0c1a2969');
    block(c,0,0,w,h,grad(c,0,h*.53,0,h,'#9cc9d000','#3a667da8'));
  }
  function warehouse(c,w,h,n){
    const m=grad(c,0,0,w,h,'#29323d','#404952','#232c3a','#1a2636');
    block(c,1,1,w-2,h-2,m,ink,3.8);
    for(let i=0;i<3;i++){
      const y=i*81+8;
      block(c,7,y,w-14,75,'#34414e',ink,2.1);
      block(c,13,y+4,w-26,65,grad(c,14,y+3,14,y+67,'#536672',metal,'#293c52','#202b37'),ink,2.3);
      for(const x of [26,101]){
        block(c,x,y+29,20,19,ink,'#465966',2);
        block(c,x+3,y+32,14,9,'#667276',ink,1.4);
        line(c,x+5,y+34,x+16,y+34,edge,1.7);
      }
      block(c,53,y+49,44,13,ink,'#657780',2);
      block(c,60,y+55,29,4,'#70868a');
      if(i===n){
        block(c,54,y+9,43,20,'#a78e6a',ink,1.2);
        line(c,57,y+14,88,y+14,'#5d4942',2);
        line(c,57,y+18,75,y+18,'#5d4942',1.6);
      }
    }
    for(let j=0;j<3;j++){
      const x=13+j*57;
      line(c,x,0,x+1,h,'#27334777',2.4);
    }
    weather(c,w,h,501+n,475,'#879c9c4a','#07162866');
  }
  function cooler(c,f,x,n){
    if(!f.visible(x-76,231))return;
    c.save();
    const top=238;
    f.slab(x-3,top,141,222,31,86,'#334551','#1a2836','#637685',ink);
    f.print(layer('lockers'+n,149,250,(c,w,h)=>warehouse(c,w,h,n)),x-3,top,-55,141,222);
    // One tray projects out into the room under its own weight.
    const y=top+10+71*mod(n+1,3);
    f.slab(x+2,y,129,59,-55,41,metal,'#26333b','#74848a',ink);
    f.panel(x+9,y+8,115,44,-96,'#2e404a',ink,1.3);
    f.panel(x+44,y+25,41,11,-96,'#6a7c7f',ink,1.8);
    f.panel(x+48,y+31,34,4,-96,ink);
    f.bar(x+3,y+1,-96,x+128,y+1,-96,'#9ca98a',2);
    f.print(layer('iceComb',416,57,rime),x-1,top,-59,135,36);
    glow(c,f.x(x+96,-42),f.y(452,-42),179,64,'#51b5d6',.18);
    c.restore();
  }
  function curtains(c,f,x,w,top,bottom,heat){
    const t=f.d.quiet?0:f.t;
    const vent=heat*.47+.81*clamp(.65+.9*sin(t*.71+f.j));
    for(let i=0;i<13;i++){
      const u=x+w*i/13,v=top+15;
      const sign=i<6?-1:1;
      const gone=i===5||i===7;
      const a=u+4+sign*clamp(1.3-Math.abs(6-i)*.19)**2*(36+28*vent);
      const dx=16*sin(t*2.9+i*.73);
      const length=(bottom-top-15)*(gone?.41+.07*cos(i):.94+.031*sin(i*.36));
      const end=a+dx,h=v+length;
      const hue=grad(c,u,v,a,h,'#739aadaf','#87a6b258','#9fd9e93b','#3e6c85af');
      const p=new Path2D();
      p.moveTo(u,v);p.lineTo(u+29,v);
      p.bezierCurveTo(u+28,v+78,a+31,h-56,end+23,h-7);
      p.lineTo(end+19,h-9);p.lineTo(end+17,h-2);
      p.lineTo(end+4,h);p.bezierCurveTo(a,h-54,u+1,v+52,u,v);
      c.fillStyle=hue;c.fill(p);
      c.strokeStyle='#263a4d95';c.lineWidth=1.5;c.stroke(p);
      c.beginPath();c.moveTo(u+5,v+6);c.bezierCurveTo(u+6,v+81,a+4,h-53,end+7,h-8);
      c.strokeStyle=i%4?'#b4e1e14f':'#a3ebee79';c.lineWidth=1.87;c.stroke();
    }
  }
  function lintel(c,w,h){
    block(c,2,2,w-4,h-4,grad(c,8,2,8,h,'#4e6770','#2a3749','#1a2636'),ink,3);
    block(c,6,6,w-12,9,'#334453',ink,2.4);
    for(const dir of [-1,1]){
      const x=w*.5+dir*148;
      block(c,x-62,3,118,h-7,'#233342',ink,1.8);
      for(let j=0;j<7;j++){
        const a=x-49+j*14;
        path(c,[a,7,a+9,7,a+2,29,a-7,29],'#aa814d',ink,1.45);
      }
    }
    for(const x of [7,15,103,114,311,321,403,413]){
      oval(c,x,6,2.9,3.2,ink);oval(c,x-.5,5,1.6,1.6,'#a8b7b2');
    }
    weather(c,w,h,378,401,'#bed0ba42','#07132263');
  }
  function locker(c,f,x,y,w,h,plastic,drawLoad,drawHook){
    if(!f.visible(x-16,w+32))return;
    const k=+plastic,mid=x+w*.5,b=y+h;
    const heat=clamp(1-(f.t-f.d.run.power)*.75);
    const rear=840;
    const light=plastic?'#f3bf80':'#90e4ff';
    f.open(x,y,w,h);
    block(c,x,y,w,h,'#101c2a');
    f.print(layer('icehouse'+k,446,365,(c,w,h)=>rearWall(c,w,h,k)),x,y-41,rear,w,h+44);
    const floor=grad(c,0,f.y(b,rear),0,b,'#486579','#364c5c','#233141','#151c2d');
    f.surround(x,y-30,w,h+30,0,rear,'#1b2b3c','#152334',floor,ink);
    for(const dir of [-1,1]){
      const u=mid+dir*(w*.5-5);
      const inner=mid+dir*(w*.46-7);
      f.bar(inner,b-16,0,inner,b-16,rear,ink,9.3);
      f.bar(inner,b-19,0,inner,b-19,rear,edge,2.1);
      for(let j=0;j<4;j++)f.bar(u,y+13+55*j,0,u,y+13+55*j,rear,'#2d4254',2.4);
      for(const size of [37,78]){
        const v=mid+size*dir;
        f.bar(v,y+43,0,v,y+43,rear,ink,11);
        f.bar(v,y+40,0,v,y+40,rear,metal,4.7);
        f.bar(v,y+43,0,v,y+43,rear,edge,1.3);
        f.bar(v,b,0,v,b,rear,'#5b8394',1.8);
      }
    }
    const t=f.d.quiet?0:f.t;
    for(let i=8;i>=0;i--){
      const z=42+i*91,unit=f.k(z);
      f.bar(x,b,z,x+w,b,z,ink,1.1);
      if(i%2!==0)continue;
      f.bar(x+12,y+34,z,x+12,b,z,ink,12*unit);
      f.bar(x+10,y+34,z,x+10,b,z,'#45647b',5*unit);
      f.bar(x+w-12,y+34,z,x+w-12,b,z,ink,12*unit);
      f.bar(x+w-10,y+35,z,x+w-10,b,z,edge,2.7*unit);
      f.bar(x+6,y+34,z,x+w-6,y+34,z,ink,10*unit);
      f.bar(mid-32,y+37,z,mid+32,y+37,z,light,4.2*unit);
      glow(c,f.x(mid,z),f.y(y+40,z),151*unit,104*unit,light,.36+heat*.26);
    }
    for(let j=0;j<2;j++){
      const sign=j?-1:1;
      const start=mod(t*.14*sign+f.j*.31+j*.135,1/3);
      // Carriers on opposite rails pass each other, from rear to front.
      for(let i=2;i>=0;i--){
        const q=i/3+start,z=71+680*q;
        const u=f.x(mid+sign*78,z),v=f.y(y+41,z);
        const unit=f.k(z);
        c.save();c.globalAlpha=.83*clamp(min(1-q,q)*10);
        oval(c,u,f.y(b,z),29*unit,7.2*unit,'#05112599');
        c.translate(u,v);c.scale(unit,unit);c.rotate(.06*cos(t*2.7+i+f.j));
        M.chain(c,0,0,83,0,.83);
        c.translate(0,83);
        if(mod(i+j+f.j,3)===0)drawHook(c,t+i,true);
        else drawLoad(c,false,t+i);
        c.restore();
      }
    }
    glow(c,f.x(mid,680),f.y(b-32,680),w*.91,175,light,.18);
    shaft(c,mid,y+17,mid-23,b+20,w*.46,light,.35+heat*.61);
    if(plastic)curtains(c,f,x,w,y,b,heat);
    f.shut();
    // Seals and cold side jambs, lit at the same time as the motor.
    for(const sign of [-1,1]){
      const a=mid+sign*w*.5;
      f.slab(a-11,y-7,22,h+16,3,44,metal,'#203245','#566879',ink);
      f.bar(a,y,-42,a,b,-42,'#607e89',5);
      f.bar(a+3,y,-42,a+3,b,-42,'#89bcbc',1.4);
      for(let i=0;i<4;i++)M.bolt(c,f.x(a-3,-42),f.y(y+9+73*i,-42),4.4,0);
    }
    f.slab(x-21,y-20,w+42,37,4,43,metal,'#162638','#789493',ink);
    f.print(layer('coldLintel',420,34,lintel),x-20,y-19,-39,w+41,35);
    for(const u of [x+12,x+w-12]){
      f.bar(u-3,y-53,-21,u-3,y-20,-21,ink,11);
      f.bar(u-2,y-54,-21,u-2,y-21,-21,metal,5);
      f.bar(u-1,y-50,-21,u-1,y-23,-21,'#78989a',1.8);
      M.bolt(c,f.x(u-2,-38),f.y(y-12,-38),5,0);
    }
    f.bar(x-19,y-15,-39,x+w+19,y-15,-39,'#6a8a94',1.74);
    f.bar(x-4,y,-39,x+w+5,y,-39,ink,9);
    f.bar(mid-63,y,-39,mid+63,y,-39,light,3.8);
    f.print(layer('iceComb',416,57,rime),x,y+12,-42,w,54);
    f.slab(x-18,b-3,w+36,11,2,37,'#27384a',ink,'#496773',ink);
    glow(c,mid,y,211,85,light,.36+heat*.46);
    glow(c,mid,b-63,248,112,'#8bd6fd',.11+heat*.14);
    for(let i=0;i<3;i++){
      const age=mod(t*.21+.33*i,1);
      D.haze(c,mid-101+age*224,b-33+17*sin(age*7),140+266*age,84,.58*clamp(4-age*4)*(heat+.59));
    }
  }
  function frameDoor(c,f){
    f.slab(558,431,108,39,14,39,'#253746','#16202e','#507890',ink);
    f.panel(571,439,77,24,-25,'#142234',ink);
    for(let i=0;i<8;i++)f.panel(575+i*9,441,4,20,-25,'#4b6471');
    f.print(layer('iceComb',416,57,rime),558,431,-26,108,18);
    f.bar(590,212,1,590,472,1,ink,14);
    f.bar(589,215,-1,589,472,-1,'#366070',7);
    f.bar(588,218,-1,588,472,-1,'#81a9aa',1.4);
    f.slab(282,212,339,21,0,52,'#304257',ink,'#6e7777',ink);
    f.bar(289,215,-51,614,215,-51,'#829999',2.8);
    for(let i=0;i<5;i++)M.bolt(c,f.x(292+78*i,-53),f.y(223,-53),3.8,0);
    f.print(layer('iceComb',416,57,rime),282,230,-54,338,29);
  }
  S.freezer=(c,d,p,load,hook)=>{
    const f=frame.set(c,d,p);
    const variant=mod(p.j,4);
    if(variant===0||variant===2){
      locker(c,f,264,180,391,289,variant===2,load,hook);
      if(variant===0)cooler(c,f,958,1);
    }else{
      if(f.visible(268,420))frameDoor(c,f);
      if(variant===1)cooler(c,f,946,0);
      else {
        cooler(c,f,752,2);
        cooler(c,f,930,1);
      }
    }
    frame.c=frame.d=frame.p=null;
  };
})(window);
