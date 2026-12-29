// The port seen over the sea wall. The harbour master, quay and crane
// tracks share the vanishing point of the boards under Alex's boots.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max,PI}=Math;
  const ink='#0b1626',rim='#698499',metal='#263c52',lit='#ffcc79';
  const frame=new S.Room();
  function crane(c,w,h){
    const dark='#142336',metal='#243649';
    // Portal crane, viewed from the side. The two legs stand astride rails.
    for(const dir of [-1,1]){
      const x=88+dir*56;
      line(c,x,249,88+dir*32,139,dark,15);
      line(c,x-4,252,88+dir*32-4,141,'#435568',2.4);
      line(c,88-dir*28,143,x,245,metal,4.2);
      block(c,x-12,239,25,15,metal,dark,2.4);
      line(c,x,165,88+dir*28,170,dark,5.1);
      line(c,x,165,x+3,198,dark,4.7);
      line(c,x,165,x,150,dark,2.1);
      line(c,x,150,x-dir*27,155,dark,2.1);
    }
    block(c,47,122,82,20,metal,dark,4);
    block(c,14,137,149,14,metal,dark,2.8);
    block(c,33,153,112,9,metal,dark,2.8);
    line(c,38,148,143,148,'#4c5761',2);
    path(c,[22,95,61,83,102,107,144,107,155,128,26,129],metal,dark,3.8);
    line(c,30,102,79,119,'#475666',2.2);
    line(c,29,116,69,124,'#122333',2.7);
    line(c,65,112,84,38,dark,9.3);
    line(c,88,36,117,105,dark,9.3);
    line(c,81,43,82,93,'#485c6f',2.1);
    line(c,23,106,82,31,dark,2.5);
    line(c,82,31,266,25,dark,2.2);
    line(c,82,31,202,56,dark,1.8);
    line(c,132,119,284,14,dark,14);
    line(c,131,117,284,12,'#40556c',5.9);
    line(c,141,130,289,19,dark,5);
    for(let i=0;i<13;i++){
      const x=135+i*11.4,y=119-i*7.9;
      line(c,x,y,x+13,y+4,dark,2);
    }
    path(c,[115,107,158,104,161,131,118,131],metal,dark,2.8);
    block(c,122,110,24,10,'#55727d',dark,2.4);
    block(c,148,110,8,11,'#cc9857',dark,2);
    line(c,129,111,129,121,dark,2);
    for(let i=0;i<4;i++)block(c,127+i*9,134,3,7,dark);
    line(c,283,15,280,136,dark,2.4);
    line(c,290,15,289,136,dark,2.2);
    block(c,277,131,15,9,dark);
    line(c,283,139,286,155,dark,3.9);
    line(c,286,155,292,150,dark,3.9);
    oval(c,285,14,6,6,dark);
    oval(c,285,14,2.7,2.6,'#a6443e');
    line(c,66,95,79,225,dark,4.8);
    line(c,75,95,89,225,dark,3.4);
    for(let i=0;i<12;i++){
      const x=67+i,y=108+i*9.5;
      line(c,x,y,x+8,y-1,dark,1.6);
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,411,793,'#c7c7b333','#0b1c2a43');
  }
  function wharf(c,w,h){
    const r=seed(557);
    for(let i=0;i<2;i++)for(let x=-25;x<w;){
      const size=48+r()*107;
      const y=95+32*i+36*r();
      const near=i?'#223c53':'#416177',side=i?'#162d43':'#37556f';
      block(c,x,y,size,145,near,side,2.3);
      if(r()>.44){
        path(c,[x-4,y,x+size*.25,y-24,x+size*.8,y-24,x+size+7,y],side);
        for(let j=0;j<2;j++){
          const a=x+size*.32+14*j;
          block(c,a,y-64,11,45,near,side,1.6);
          block(c,a-3,y-65,17,6,side);
          block(c,a,y-53,11,6,'#a36b5a66');
        }
      }else{
        block(c,x-3,y-4,size+5,9,side);
        line(c,x+12,y,x+12,y-54,side,2.3);
        line(c,x+11,y-53,x+45,y,side,1);
        line(c,x+11,y-44,x-13,y,side,1);
        oval(c,x+12,y-55,2,2,'#b36d55');
      }
      for(let j=x+6;j<x+size-9;j+=12){
        for(let a=y+14;a<y+43;a+=12)block(c,j,a,7,5,r()>.91?'#ffcd87':side);
      }
      x+=size-1;
    }
    line(c,0,h-12,w,h-12,'#21364e',24);
    line(c,0,h-21,w,h-21,'#7896a0',2);
    for(let i=0;i<7;i++){
      const x=46+i*183;
      const y=h-22;
      line(c,x,y,x,y-46,ink,3.6);
      line(c,x,y-45,x+21,y-56,ink,4);
      block(c,x+16,y-56,9,3,lit);
      glow(c,x+20,y-52,114,117,'#ffb153',.67);
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,733,2513,'#abd4d229','#101c2759');
  }
  function hull(c,w,h){
    const r=seed(454);
    const shell=grad(c,342,148,333,262,'#52657b','#293d50','#162c41','#0d1a2c','#152030');
    const steel='#354657',side='#223248',face='#516070';
    // Deckhouse, funnel and the terraced bridge deck.
    block(c,443,69,145,108,steel,ink,3.8);
    block(c,449,72,37,105,face);
    block(c,518,23,33,73,grad(c,518,25,552,22,'#89554a','#54383e','#362736'),ink,3.1);
    block(c,514,22,44,12,side,ink,2.4);
    line(c,518,44,549,44,'#958872',4);
    line(c,518,51,549,51,'#252938',4);
    block(c,337,79,144,89,face,ink,3.2);
    block(c,388,79,89,87,steel,ink,1.8);
    block(c,334,67,156,20,steel,ink,3.7);
    path(c,[321,63,495,63,487,85,332,85],face,ink,2.2);
    line(c,309,62,503,62,ink,8);
    line(c,315,59,498,59,'#727882',2.3);
    for(let i=0;i<10;i++){
      const x=339+i*14;
      block(c,x,67,10,11,i===2||i===8?'#efb96a':i%3?'#293749':'#ac825b',ink,2.2);
    }
    for(let j=0;j<3;j++){
      const y=96+j*24;
      for(let i=0;i<16;i++){
        const x=346+i*15;
        if(i===9||i===10)continue;
        oval(c,x,y,5.2,5.2,ink);oval(c,x,y,3.1,3.1,r()>.78?'#dc9652':'#223746');
      }
      block(c,320,y+9,271,5,steel,ink,2);
      line(c,322,y+8,572,y+8,'#71828a',1.3);
    }
    line(c,418,63,411,7,ink,5);
    line(c,412,16,361,61,ink,1.6);
    line(c,414,21,488,61,ink,1.5);
    line(c,393,24,435,24,ink,4.2);
    line(c,372,45,435,45,ink,3.5);
    for(let x=463;x<490;x+=19)line(c,x,61,x,35,ink,2.5);
    oval(c,445,53,9,9,side);
    oval(c,445,53,6,6,face);
    for(let i=0;i<2;i++){
      const a=i?594:186;
      line(c,a,169,a-4,65,ink,7.4);
      line(c,a-3,161,a-7,65,'#4d677b',1.8);
      line(c,a-15,68,a+8,68,ink,3);
      line(c,a-3,81,a-77,151,ink,1.7);
      line(c,a,81,a+42,148,ink,2.1);
      line(c,a-4,36,a-4,68,ink,2.6);
    }
    // Boat cradles and relief supplies.
    for(let i=0;i<2;i++){
      const x=244+i*229;
      path(c,[x,129,x+67,131,x+53,152,x+22,154],'#9c533e',ink,2.3);
      line(c,x+4,131,x+57,132,'#ad8463',2.1);
      line(c,x+16,118,x+45,128,ink,2);
      line(c,x+16,118,x+16,160,ink,4);
      line(c,x+58,117,x+58,160,ink,4);
      line(c,x+58,120,x+43,131,ink,1.7);
    }
    for(let j=0;j<4;j++){
      const x=71+j*72;
      block(c,x,161,71,26,j%2?'#5b3e3a':'#2e4257',ink,1.9);
      for(let k=0;k<8;k++)line(c,x+4+k*8,162,x+4+k*8,185,side,2.3);
    }
    const contour=[7,143,51,145,117,159,204,174,320,174,330,162,560,162,
      571,152,675,152,670,201,653,213,628,252,119,252,104,230,51,207,33,169];
    path(c,contour,shell,ink,4);
    path(c,[15,148,46,151,88,164,103,190,103,207,59,201,42,170],'#405467');
    path(c,[94,219,168,231,592,229,638,233,619,252,120,252],'#5d3136',ink,2);
    line(c,164,224,632,222,'#465866',1.2);
    for(let i=0;i<27;i++){
      const x=119+i*20,y=190+4*sin(i*.14);
      oval(c,x,y,4.2,4.2,ink);oval(c,x,y,2.4,2.4,i%5?'#374152':'#b58662');
      if(i%3===0)line(c,x,y+6,x+2,y+7+26*r(),i%2?'#0c182b6d':'#7b554559',3);
    }
    for(let i=0;i<28;i++){
      const x=37+i*23,y=i<6?143+i*4.9:i>23?153:163;
      line(c,x,y-9,x,y+10,ink,2.6);
      line(c,x,y-8,x+22,y-8+(i<6?5:0),ink,1.6);
    }
    for(const x of [65,628]){
      oval(c,x,175,10,9,ink);
      oval(c,x,174,6,5,'#465365');
      path(c,[x-6,177,x,187,x+6,178,x+3,190,x-2,191],'#172130',ink,1.9);
    }
    c.font='900 29px Arial';c.fillStyle='#80909a';c.textAlign='center';c.fillText('04',149,215);
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,304,2987,'#98a7ab35','#0c142750');
    block(c,0,0,w,h,grad(c,0,0,0,h,'#101e31a6','#1540652f','#275c7e38','#74a6b24d'));
  }
  function ship(c,d,x,y,k){
    const t=d.quiet?0:d.t;
    const alert=clamp(1-(d.t-d.run.alarm)*.37);
    const bob=sin(t*1.22)*2.1+cos(t*2.7)*.4;
    const height=y-249*k+bob,width=694*k;
    if(x>d.w+122||x+width< -390)return;
    const sprite=layer('coaster',694,258,hull);
    c.save();c.translate(x,height);
    c.scale(k,k);c.translate(325,152);c.rotate(.0061*sin(t*1.07));c.translate(-325,-152);
    c.drawImage(sprite,0,0);
    for(let i=0;i<3;i++){
      const a=i/3,b=sin((t+i)*.3),p=mod(a+.31*t,1);
      const u=529+p*p*129,v=14-p*173;
      D.mist(c,u,v,61+157*p,55+171*p,(1-p)*(.39+.1*b));
    }
    const spin=cos(t*1.86);
    line(c,410-19*spin,29,410+19*spin,29,'#142335',5.3);
    oval(c,411,6,2.1,2.4,'#ffb27b');
    glow(c,411,9,38,38,'#ff5036',mod(t,2.81)<.31?.97:.14);
    glow(c,377,73,137,94,'#ffaa44',.43);
    glow(c,432,66,231,96,'#ff4538',.54*alert);
    glow(c,468,75,97,62,'#ffc46c',.21);
    for(const dir of [-1,1]){
      const x=dir<0?182:590;
      oval(c,x,39,2,2,'#ff9142');
      glow(c,x,39,37,44,'#ffd392',.58);
    }
    // A rotating deck searchlight, and its moving return in the water.
    const dest=183+139*sin(t*.71);
    shaft(c,330,76,dest,251,111,'#b7e7fa',.73);
    glow(c,330,76,108,90,'#c6f5ff',.68);
    oval(c,330,76,5,4,'#e1faff');
    glow(c,dest,248,184,39,'#bddbf5',.53);
    line(c,109,245,634,245,'#7292a980',2);
    c.restore();
    // Ripples shear the reflected hull in bands. Nothing reaches the walk.
    c.save();c.globalAlpha=.35;
    for(let i=0;i<6;i++){
      const u=i/6,dx=sin(t*4.28+i*96)*5+3*cos(t*1.98+i);
      c.drawImage(sprite,0,230-i*18,694,17,x+dx,y+i*4.8,width,4.7);
    }
    c.restore();
  }
  function surf(c,w,h){
    const r=seed(1004);
    for(let i=0;i<219;i++){
      const x=w*r(),y=h*r(),dx=3+43*r()**2;
      path(c,[x,y,x+dx,y-1,x+dx*3,y+.5,x+dx*.7,y+1],
        i%9===1?'#94c1da63':i%3?'#45617d4d':'#0a1a323d');
    }
  }
  function skyline(c,d){
    const top=d.top-7;
    const far=319+max(0,d.top-60)*.11;
    const wave=far+24;
    const t=d.quiet?0:d.t;
    const cover=global.DistrictSky.cloudLayer();
    const offset=-mod(d.cam*.071-t*3.1,1480);
    for(let x=offset;x<d.w;x+=1480)c.drawImage(cover,x,top,1481,far-top+8);
    block(c,-2,top,d.w+6,far-top+8,grad(c,0,top,0,far,'#0e20387a','#1a467f33','#28537b41','#8eafbe'));
    const lights=mod(61-d.cam*.17+249,1320)-249;
    for(let u=lights;u<d.w+200;u+=1320){
      glow(c,u,far-41,656,381,'#e7a567',.37);
      glow(c,u+564,far-9,838,262,'#3b9eff',.28);
    }
    const fy=max(.56,min(1,(far-top)/236));
    const city=layer('warehouses',1316,223,wharf);
    for(let u=-mod(d.cam*.189,1471);u<d.w;u+=1471)c.drawImage(city,u,far-207*fy,1472,207*fy);
    const cranePic=layer('dockCrane',310,258,crane);
    for(let j=0;j<2;j++){
      const cam=d.cam*(j?.309:.225);
      const start=Math.floor((cam-463)/588);
      for(let i=start;i*588-cam<d.w+318;i++){
        const s=(j?.86:.54)*fy*(1+.14*sin(i*51));
        const dir=mod(i,3)===0?1:-1;
        const x=i*588-cam+104+sin(7*i)*149-j*356;
        const h=256*s;
        c.save();c.translate(x,far+5-h);c.scale(dir*s,s);c.translate(-113,0);
        c.globalAlpha=j?.99:.53;c.drawImage(cranePic,0,0);c.restore();
      }
    }
    D.drift(c,d,far-7,-11,331,619,93,.21,.23);
    block(c,-6,far-1,d.w+10,398-far,grad(c,0,far-1,0,394,'#1d334c','#3d5c74','#253d57','#0e2440'));
    const size=.83*max(.76,fy);
    const shipCam=d.cam*.394+t*8.95;
    const interval=1780;
    for(let u=550-mod(shipCam,interval)-interval;u<d.w+57;u+=interval){
      ship(c,d,u,wave,size);
    }
    const p=layer('dockFoam',768,79,surf);
    for(let u=-mod(d.cam*.67-7*t,768);u<d.w;u+=768)c.drawImage(p,u,far+3,769,393-far);
    for(let x=-mod(d.cam*.39,417);x<d.w+37;x+=417){
      const u=x+12*sin(t*.64);
      glow(c,u,far+9,74,79,'#ffab69',.21);
      for(let i=0;i<9;i++){
        const y=far+3+i*5;
        const dx=3+i*2+10*cos(x+t*5+i*14);
        line(c,u-dx,y,u+dx,y,'#ebb1696d',1.8);
      }
    }
  }
  const colors=[
    ['#85483e','#41232a','#bc7355'],
    ['#35516b','#142437','#658094'],
    ['#706249','#423531','#998562'],
    ['#355f59','#19323d','#618375']
  ];
  function corrugated(c,w,h,n){
    const [main,dark,high]=colors[n],r=seed(645+n);
    block(c,0,0,w,h,grad(c,3,6,w,h,dark,main,dark),ink,2.4);
    for(let i=11;i<w-8;i+=16){
      path(c,[i,7,i+7,7,i+7,h-8,i,h-7,i-3,h-11,i-3,10],main,dark,1.3);
      line(c,i+.5,8,i+.5,h-10,high,1.45);
      if(r()>.46)block(c,i+4,16,r()*4,7+r()*40,dark+'7d');
      if(r()>.44){
        const y=21+r()*(h-35);
        path(c,[i-5,y,i+2,y-1,i+5,y+4,i-4,y+12,i-2,y+7],'#231b2670');
      }
    }
    block(c,4,0,w-8,8,main,ink,1.6);
    block(c,4,h-7,w-8,7,dark,ink,1.4);
    block(c,1,1,9,h-3,main,ink,2.4);
    block(c,w-10,1,9,h-3,main,ink,2.4);
    line(c,7,3,w-7,3,high,1.7);
    for(const x of [6,w-6])for(const y of [8,h-8]){
      oval(c,x,y,3.8,4,ink);oval(c,x-.7,y-.8,1.9,1.9,high);
    }
    for(let i=0;i<32;i++){
      const x=17+r()*(w-29),y=8+~~(r()*21);
      path(c,[x-4,y-8,x+4,y-5,x,y+11,x-2,y+4],i%3?'#4627328c':'#3822258c');
      if(i%4===0)line(c,x,y+8,x-1,y+27,'#28192366',1.7);
    }
    if(n===0||n===2){
      path(c,[61,23,85,49,61,75,37,49],'#c28b4eb3',ink,2.4);
      line(c,61,37,61,52,ink,4.7);oval(c,61,60,2.7,2.7,ink);
    }else{
      for(let j=0;j<4;j++)line(c,42,37+6*j,108-j*9,37+6*j,'#c7cdbc92',3);
    }
    for(let j=0;j<4;j++)line(c,w-41,25+5*j,w-21-(j%2)*10,25+5*j,'#e3d4a0a9',2.4);
    weather(c,w,h,477+n,891,'#e7d2a52d','#150e1c66');
    block(c,0,0,w,h,grad(c,0,4,0,h,'#09203000','#0a203100','#0a152574'));
  }
  function container(c,f,x,y,w,h,z,n,j){
    const [main,dark,high]=colors[n];
    const rear=z+132;
    const visibleLeft=f.x(x,z),visibleRight=f.x(x+w,z);
    if(!f.visible(visibleLeft,visibleRight-visibleLeft,137))return;
    f.surround(x,y,w,h,rear,z,dark,main,ink);
    const left=f.cx<x;
    if(left||f.cx>x+w){
      const u=left?x:x+w;
      for(let i=0;i<2;i++){
        const a=z+5+i*61;
        f.face(u,y+4,u,y+h-4,a,a+60,main,ink,1.8);
        for(let l=0;l<2;l++){
          const v=a+13+l*31;
          f.bar(u,y+8,v,u,y+h-6,v,ink,3.9);
          f.bar(u,y+7,v+1,u,y+h-6,v+1,high,1.5);
          f.bar(u,y+27,v-7,u,y+27,v+7,ink,2.8);
          f.bar(u,y+h-28,v-7,u,y+h-28,v+7,ink,2.8);
        }
      }
      f.face(u,y+3,u,y+h-3,z+1,rear-1,'#0b152a6d');
    }
    if(y>f.cy){
      for(const q of [16,49,78,111])f.bar(x+6,y,z+q,x+w-6,y,z+q,dark,1.6);
    }
    const a=layer('tin'+n,325,129,(c,w,h)=>corrugated(c,w,h,n));
    f.print(a,x,y,z,w,h);
    c.save();c.translate(f.x(x+w*.58,z),f.y(y+h*.45,z));c.scale(f.k(z),f.k(z));
    global.PortArt.stamp(c,0,0,27,String(105+mod(j*41,579)),'#d7c7ae70');
    c.restore();
  }
  function lamp(c,f,t){
    const x=451;
    f.slab(x-6,146,12,249,117,20,metal,'#112435',rim,ink);
    f.slab(x-10,348,21,47,112,27,'#24394c','#122131','#51636d',ink);
    f.slab(x-13,382,27,8,121,35,'#674d41','#354458','#84776a',ink);
    f.bar(x-3,160,91,x-3,354,91,'#8e775d',1.7);
    f.bar(x,163,91,x+83,149,91,ink,9.3);
    f.bar(x,159,91,x+80,146,91,'#7f6f57',2.5);
    f.bar(x,201,91,x+47,156,91,ink,6);
    const sway=f.d.quiet?0:4.7*sin(t*2.3);
    const u=f.x(x+73+sway,91),v=f.y(192,91);
    line(c,f.x(x+74,91),f.y(154,91),u,v-12,ink,4.7);
    path(c,[u-18,v-9,u-8,v-17,u+8,v-17,u+18,v-9,u+11,v+16,u-11,v+16],
      grad(c,u-10,v,u+15,v,'#8f5e32','#ffc955','#a37439'),ink,3.7);
    path(c,[u-21,v-11,u-9,v-21,u+5,v-21,u+22,v-11],'#524644',ink,2.6);
    for(const a of [-9,9])line(c,u+a,v-11,u+a*.78,v+15,'#623e2a',2.7);
    for(const a of [1,11])line(c,u-12,v+a,u+12,v+a,'#684521',1.7);
    const power=.91+.06*sin(t*18);
    glow(c,u,v,189,159,'#ff9941',.58*power);
    glow(c,u,v,71,86,'#ffae43',.85*power);
    block(c,u-2,v-5,4,14,'#fff6bb');
    shaft(c,u,v+5,u+6,403,168,'#ffc980',.31);
    glow(c,u,391,123,33,'#f79532',.42);
  }
  function fender(c,w,h){
    const r=seed(130);
    c.translate(51,60);c.rotate(-.16);
    c.beginPath();c.arc(0,0,40,0,2*PI);c.arc(0,0,21,0,2*PI,true);c.closePath();
    c.fillStyle=grad(c,0,-41,0,41,'#464c57','#212937','#0e192c','#293545');c.fill();
    c.lineWidth=3.1;c.strokeStyle=ink;c.stroke();
    for(let i=0;i<28;i++){
      const a=i/28*2*PI;
      line(c,34*cos(a),34*sin(a),39*cos(a+.07),39*sin(a+.07),'#0c1828',2.7);
    }
    c.beginPath();c.arc(0,0,32,.61*PI,1.89*PI);c.strokeStyle='#4b5864';c.lineWidth=1.8;c.stroke();
    for(let i=0;i<5;i++){
      const x=-13+i*5,d=sin(i*4.2)*4;
      line(c,x+3,-60,x+d,-20,ink,7);
      line(c,x+3,-60,x+d,-20,'#79644e',4);
      for(let j=0;j<5;j++)line(c,x-1,-31+6*j-23,x+1,-28+6*j-23,'#b59262',1.7);
    }
    for(let j=0;j<12;j++){
      const x=-8+r()*18;
      line(c,x,-35,x-3,-20+r()*12,'#42362b',1.1);
    }
  }
  function fairlead(c,w,h){
    const dark='#121d2c',edge='#637078';
    block(c,2,43,78,11,'#3e4547',ink,2.1);
    line(c,7,44,74,44,edge,2.3);
    for(const x of [18,61]){
      const glow=grad(c,x-10,15,x+11,15,'#2d3340','#754534','#9d7351','#3d3540','#1b2835');
      path(c,[x-9,11,x+7,11,x+11,41,x+7,48,x-8,47,x-12,44],glow,ink,2.3);
      oval(c,x,11,14,7,ink);
      oval(c,x,9,12.5,4.7,'#6c5347');
      line(c,x-7,7,x+5,7,'#b4845d',1.8);
      line(c,x-6,32,x-5,41,'#a7815d',1.8);
      for(let j=0;j<3;j++){
        line(c,x-11,19+4*j,x+10,20+4*j,dark,5.1);
        line(c,x-11,19+4*j,x+10,20+4*j,'#867154',2.4);
      }
    }
    for(const x of [9,40,69]){
      oval(c,x,50,2.8,2.9,ink);
      oval(c,x-1,49,1.3,1.4,'#707a7f');
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,1494,108,'#bcceba2e','#17202d7e');
  }
  function rope(c,x,y,u,v,sag){
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(x,y-i);c.quadraticCurveTo((x+u)*.5,(y+v)*.5+sag-i,u,v-i);
      c.lineWidth=i===0?7:i===1?4:1.55;
      c.strokeStyle=i===0?'#142032':i===1?'#655244':'#947755';c.stroke();
    }
  }
  function landing(c,f,x,y,w,z){
    f.slab(x,y,w,42,z+174,208,'#283548',ink,'#596979',ink);
    f.bar(x,y+3,z-35,x+w,y+3,z-35,'#8e8673',2);
    f.bar(x,y+8,z-35,x+w,y+8,z-35,'#132437',4);
    for(let i=0;i<4;i++){
      const u=x+9+i*(w-19)/3;
      f.slab(u-5,y+5,10,71,z-31,18,'#283849','#101b29','#746d62',ink);
      f.bar(u-3,y+7,z-49,u-3,y+57,z-49,'#5e716b',1.8);
    }
    f.face(x+9,y,x+w-12,y,z-33,z+162,'#121c2f77');
  }
  function rims(c,d,p){
    const f=frame.set(c,d,p);
    const n=mod(p.j,4),j=p.j;
    const y=427;
    // The solid coping is in front of every crate, even at the tile seam.
    if(n===3){
      landing(c,f,-82,y,486,418);
      landing(c,f,144,y,328,183);
      container(c,f,-65,y-102,292,102,418,1,j-1);
      container(c,f,154,y-128,306,128,184,0,j+6);
    }else{
      landing(c,f,-80,y,376,284);
      if(n!==1)landing(c,f,173,y,270,148);
      container(c,f,-65,y-123,342,123,284,mod(n+2,4),j+4);
      container(c,f,-65,y-247,342,122,284,n,j+5);
      if(n!==1)container(c,f,186,y-115,241,115,148,mod(n+1,4),j+8);
    }
    if(n!==2){
      f.slab(404,387,78,39,176,131,'#34414e',ink,'#526372',ink);
      lamp(c,f,d.t);
    }
  }
  function ropes(c,f,d,p){
    const n=mod(p.j,4);
    const x=n===3?702:327;
    const q=n===0?793:n===1?886:n===2?771:302;
    const an=layer('shipBit',81,57,fairlead);
    for(const u of [x,q]){
      if(!f.visible(u-71,146))continue;
      f.slab(u-43,372,89,20,34,41,'#262e3e',ink,'#595651',ink);
      f.print(an,u-40,335,-9,80,54);
      oval(c,f.x(u,-16),390,59,3.8,'#0e1929ab');
    }
    if(n!==1){
      const a=f.x(x,-23),b=f.x(q,-9),dir=a<b?1:-1;
      rope(c,a+21*dir,360,b-19*dir,360,114+31*sin(n*14+.72*d.t));
    }
    if(f.visible(x,148)){
      const u=f.x(x,-23);
      rope(c,u-17,359,u-4,400,0);
      rope(c,u+17,359,u+4,400,0);
      oval(c,u+7,460,43,38,'#0b162483');
      f.print(layer('dockBumper',102,109,fender),x-44,375,-23,91,102);
    }
  }
  S.basin=skyline;
  S.quay=(c,d)=>{
    c.save();c.beginPath();c.rect(-6,d.top-7,d.w+12,397-d.top);c.clip();
    D.tiles(c,d,rims,555);
    c.restore();
    frame.c=frame.d=frame.p=null;
  };
  S.rooms.docks=ropes;
  S.container=container;
})(window);
