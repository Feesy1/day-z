// The abandoned patrol car. The original drawing is the near side of a
// common shell, used both in traffic and at the first roadblock.
(function(global){
  'use strict';
  const {line,path,glow,oval,clamp}=global.District;
  const {PI,sin}=Math;
  const ink='#0b101a', rim='#8896a5';
  const depth=106, cabin=92;
  const edge=[8,147,10,121,21,98,28,95,78,87,121,38,132,34,170,31,
    218,29,245,33,254,36,295,87,343,94,397,106,409,114,414,142];
  const paint=['#1b2435','#354050','#617387','#41516a','#31455f','#596d85',
    '#919aa6','#aebabd','#aeb6bc','#8c9ca3','#273448','#3f5871','#48607a','#344657','#1d2634'];
  const glint=['#8095a8','#c7b497'];

  function runningGear(c,m,body){
    const soft=global.GameRenderer._getSoftShadowSprite();
    const [x,y]=m.point(211,210,48);
    c.drawImage(soft,x-245,y-37,490,73);
    c.drawImage(soft,x-206,y-20,412,42);
    for(const x of [100,334]){
      const [u,v]=m.point(x,209,94), k=m.f/(m.f+94);
      c.drawImage(soft,u-67,v-8,134,16);
      c.drawImage(soft,x-67,202,134,17);
      c.drawImage(soft,x-37,206,74,8);
      c.save();c.translate(u,v);c.scale(k,k);
      c.beginPath();c.arc(0,-39,39.5,0,Math.PI*2);c.clip();
      c.drawImage(body,-x,-210,428,210);
      c.fillStyle='#040914bb';c.fillRect(-41,-80,82,82);c.restore();
      m.stroke(c,x,170,x,170,7,93,ink,25);
      m.strip(c,x+38,171,x+29,196,0,21,'#101922');
      m.strip(c,x-29,196,x-38,171,0,21,'#101922');
    }
    m.strip(c,12,164,414,164,3,102,ink);
    c.fillStyle=ink;c.fillRect(22,144,370,33);
    c.fillStyle='#323545';c.fillRect(134,177,163,3);
  }

  function windscreen(c,m,front){
    const x=front?254:121,u=front?295:78;
    // Reverse the depth direction at the rear window: the outer faces
    // are culled at the roofline as the player runs past.
    const left=front?1:-1;
    const a=front?x:u,b=front?37:87,d=front?u:x,h=front?87:37;
    if(!m.strip(c,a,b,d,h,4,cabin,ink,ink,2.4))return;
    if(!m.strip(c,a+3,b+left*5,d-4,h-left*5,10,84,'#30445b'))return;
    const r=(x,y,j)=>m.point(x,y,j);
    path(c,[...r(x+left*6,44,12),...r(x+left*6,44,81),
      ...r(u-left*6,79,81),...r(u-left*9,75,12)],'#243246');
    path(c,[...r(x+left*6,44,23),...r(x+left*6,44,40),
      ...r(u-left*6,79,66),...r(u-left*6,79,44)],'#93c3d942');
    m.stroke(c,x+left*6,44,u-left*6,79,45,71,'#b3d5db77',2.4);
    m.stroke(c,x+left*3,40,u-left*3,84,86,86,'#869bb0',2.3);
    for(const z of [16,49]){
      m.stroke(c,u-left*10,74,u-left*4,83,z,z+23,ink,2.9);
      if(!front && m.detail)m.stroke(c,x+left*17,57,x+left*17,57,12,81,'#76615e82',1.8);
    }
  }

  function nose(c,m,front,lit){
    const x=front?413:10,d=front?1:-1;
    const u=x+9*d;
    const visible=m.strip(c,x,front?114:145,x,front?145:114,0,depth,'#1c2633');
    if(visible){
      m.strip(c,x,front?118:140,x,front?140:118,21,85,ink);
      if(front){
        for(let i=0;i<4;i++)m.stroke(c,x,120+6*i,x,120+6*i,19,87,'#526073',1.85);
        for(let z=29;z<80;z+=14)m.stroke(c,x,119,x,140,z,z,'#111725',2.3);
      }else{
        m.stroke(c,x,103,x,103,4,103,'#89949b',3);
        m.stroke(c,x,106,x,106,4,103,ink,2);
      }
      const col=front?lit?'#fffbd0':'#b68245':lit?'#ff785f':'#9e3024';
      for(const z of [3,82]){
        m.strip(c,x+d,front?118:139,x+d,front?139:118,z,z+21,col,ink,2.6);
        m.stroke(c,x+2*d,121,x+2*d,121,z+1,z+19,front?'#ffedac':'#f78649',2);
        if(lit)glow(c,...m.point(x,128,z+11),51,42,front?'#ffe074':'#ff4c35',.67);
      }
    }
    m.strip(c,front?x:u,144,front?u:x,144,0,depth,rim);
    if(m.strip(c,u,front?144:170,u,front?170:144,0,depth,'#333b46')){
      m.stroke(c,u,147,u,147,0,depth,'#80838a',2.8);
      m.stroke(c,u,164,u,164,1,depth-1,ink,4);
      m.strip(c,u+1,front?149:166,u+1,front?166:149,34,73,'#948c72',ink);
      m.stroke(c,u+2,156,u+2,156,40,67,'#313043',4);
    }
  }

  function shell(c,m,lit){
    // Fill the raised core before the painted bonnet and sloping glass.
    const back=[];
    for(let i=0;i<edge.length;i+=2)back.push(...m.point(edge[i],edge[i+1],i>=10&&i<22?cabin:depth));
    path(c,[...back,...m.point(403,167,depth),...m.point(10,166,depth)],ink,ink,2);
    for(let i=0;i<edge.length-2;i+=2){
      const x=edge[i],y=edge[i+1],u=edge[i+2],v=edge[i+3];
      const cabinFace=i>=8&&i<22;
      const far=cabinFace?cabin:depth;
      const window=i===8||i===20;
      if(m.strip(c,x,y,u,v,0,far,paint[i/2],ink,2)&&!window&&m.detail){
        if(i===4||i===22||i===24||i===14||i===16){
          m.stroke(c,x,y,u,v,far-5,far-5,glint[i===16?1:0],2.2);
          m.stroke(c,x,y,u,v,14,14,'#2d3747',1.4);
        }
      }
    }
    windscreen(c,m,true);windscreen(c,m,false);
    nose(c,m,true,lit);nose(c,m,false,lit);
    // Stand-off bump strip, vent slots and the gutter at the windscreen foot.
    m.stroke(c,295,88,295,88,6,98,ink,3.8);
    m.stroke(c,300,88,300,88,7,97,rim,1.8);
    if(m.detail){
      for(let j=18;j<84;j+=9)m.stroke(c,308,90,314,91,j,j,ink,1.8);
      m.stroke(c,344,94,344,94,2,94,'#263345',1.6);
    }
  }
  function car(c,img,e,x,s,lift,flip=1,lit=false,hit=false){
    const m=global.VanFrame.forProp(e,x,s,214,209,lift,flip);
    c.save();c.translate(-214,-209);c.lineJoin='round';
    runningGear(c,m,img);
    shell(c,m,lit);
    // A second beacon on the far edge of the lightbar.
    m.box(c,197,17,223,31,9,83,'#272837','#1a2636');
    m.stroke(c,199,24,199,24,13,79,'#697c8a',2);
    const [u,v]=m.point(210,14,71);
    path(c,[u-10,v+5,u-7,v-9,u+6,v-9,u+10,v+5],'#26518f',ink,2);
    line(c,u-5,v-6,u+4,v-6,'#a5e4ff',1.7);
    if(lit)glow(c,u,v,48,44,'#4e8dff',.6);
    c.drawImage(img,0,0,428,210);
    if(hit){
      c.save();c.globalAlpha*=global.VfxSystem.reduced?.11:.26;
      c.globalCompositeOperation='lighter';c.drawImage(img,0,0,428,210);c.restore();
    }
    // Warm glints travel over both door windows with the view angle.
    const light=global.ArtRemaster, dx=(m.cx-214)/m.f;
    if(m.detail&&light?.isActive()){
      const lit=Math.max(0,1-Math.abs(x-light._muzzleX)/320)*light._muzzleFloor;
      const j=187+dx*90;
      c.save();
      path(c,[128,89,143,45,176,42,183,42,183,91,191,91,192,42,245,44,266,96,191,91,183,91],null);
      c.clip();path(c,[j-37,37,j-22,37,j-56,98,j-76,98],'#efdcbd1c');
      line(c,j-16,40,j-50,98,'#b3e4ed23',4);
      if(lit>.05)glow(c,190,103,247,139,'#ffa559',lit*.45);
      c.restore();
    }
    for(const x of [100,334]){
      c.strokeStyle='#bebdac7d';c.lineWidth=1.5;
      c.beginPath();c.arc(x,169,22.4,1.1,2.25);c.stroke();
      oval(c,x,171,4,4,'#29313a');
    }
    c.restore();
  }
  function signal(c,h,t,lift){
    const reduced=global.VfxSystem.reduced;
    const m=global.VanFrame.forProp(global.GameEngine,h.x,.843,214,209,lift);
    const on=h.alarmTimer>0&&h.triggered;
    const phase=Math.sin(t*(reduced?(on?6:2.4):on?18:5.7));
    const red=phase>=0;
    const p=m.point(210,14,red?0:71);
    const x=p[0]-214,y=p[1]-202;
    const r=(on?99:55)*(reduced?.68:.68+.39*Math.abs(phase));
    const glint=red?'#ff3321':'#2886ff';
    glow(c,x,y,r*1.7,r,glint,on?.77:.51);
    glow(c,x,y,r*.54,r*.52,red?'#ffd3ba':'#c6f4ff',.88);
    if(!on)return;
    const fuel=clamp(1-h.alarmTimer/2.1);
    if(fuel>.01){
      glow(c,147,-96,158,98,'#ff630d',.5*fuel);
      if(!reduced)for(let i=0;i<6;i++){
        const a=(t*2.88+i*.466)%1;
        const x=106+15*i+sin(i+5*t)*12;
        const y=-94-a*81*fuel;
        line(c,x,y,x+2,y+5,'#ffbd50',2*(1-a));
      }
    }
    // A cyan flash on the doors is the existing dash symbol. The amber
    // arc counts down naturally or contracts when the crowd piles up.
    if(h.alarmTimer<5.24&&!h.finishMode){
      const k=reduced?.88:.81+.16*sin(t*8);
      c.save();c.globalAlpha=k;
      const x=-2,y=-81;
      path(c,[x-4,y-15,x+10,y-15,x+1,y-4,x+10,y-4,x-9,y+16,x-4,y+2,x-13,y+2],
        '#79f7e6','#081526',2.4);
      c.restore();
    }
    const a=PI*1.12,b=PI*1.88,w=clamp(h.alarmTimer/5.5);
    c.lineCap='round';c.lineWidth=5;c.strokeStyle='#0b101e';
    c.beginPath();c.arc(-3,-189,30,a,b);c.stroke();
    c.lineWidth=3.1;c.strokeStyle=w<.18?'#ff903c':'#ffd360';
    c.beginPath();c.arc(-3,-189,30,a,a+(b-a)*w);c.stroke();
    if(!reduced)for(const d of [-1,1])for(let i=0;i<2;i++){
      const k=(t*1.6+i*.5)%1;
      c.globalAlpha=.88*(1-k);
      c.strokeStyle=d<0?'#ff8b79':'#9adeff';
      c.lineWidth=2.3-.6*k;
      c.beginPath();c.arc(14*d,-189,10+k*43,(d<0?PI:0)-.59,(d<0?PI:0)+.59);c.stroke();
    }
  }
  global.Cruiser={car,signal};
})(window);