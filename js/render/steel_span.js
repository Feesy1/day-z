(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {oval,path,line,mod,glow,seed}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min}=Math;
  const ink='#0e1725',metal='#3a4351';
  const hull=[5,71,12,56,58,47,105,14,177,12,222,39,241,41,247,60,243,83,
    218,87,177,89,82,88,31,86,7,82];
  const wagon=[5,71,12,56,58,47,105,14,207,12,237,32,242,41,247,60,243,83,
    218,87,177,89,82,88,31,86,7,82];
  const coats=[
    ['#725145','#392831','#bd8b64','#33212a'],
    ['#4e6370','#283845','#aeb7ad','#213443'],
    ['#635c51','#3d3939','#d1ae6d','#342c30'],
    ['#48534d','#2d383d','#a1936e','#253036']
  ];
  function tar(c,w,h){
    const r=seed(482);
    block(c,0,0,w,h,grad(c,0,0,0,h,'#343541','#45424c','#292939','#383745','#282737'));
    for(let i=0;i<57;i++){
      const x=w*r(),y=h*r(),dx=13+r()*48;
      path(c,[x-dx,y+5,x-8,y-7,x+dx*.6,y-r()*12,x+dx,y-2,x+11,y+2,x+24,y+5],
        i%4===0?'#cbc69720':i%4===1?'#18212dbf':i%4===2?'#50607b83':'#1f1d2b63');
    }
    for(let j=0;j<7;j++){
      let x=r()*w,y=r()*h;
      for(let i=0;i<13;i++){
        const u=x+r()*34-8,v=y+r()*19-12;
        line(c,x,y,u,v,'#141727',1+r()*2.2);
        if(i%3===0)line(c,x,y-1,u,y+1,'#6f6a66',1.8);
        x=u;y=v;
      }
    }
    for(let i=0;i<8;i++){
      const x=i*168;
      const y=54+~~(r()*184),dx=17+r()*60;
      for(let j=0;j<2;j++){
        const v=y+j*32;
        c.beginPath();c.moveTo(x-57,v+8);c.quadraticCurveTo(x,v-11,x+dx*2,v+6);
        c.strokeStyle='#17172572';c.lineWidth=6;c.stroke();
      }
    }
    weather(c,w,h,372,6814,'#a698903f','#070c1743');
  }
  function rack(c,f,x,y,z,dir,k){
    const strut=u=>x+u*dir*k;
    for(const a of [104,200]){
      f.bar(strut(a),y+17*k,z+4,strut(a),y+5*k,z+4,ink,3.8);
      f.bar(strut(a),y+6*k,z+4,strut(a),y+6*k,z+120*k,metal,4.2);
    }
    const a=dir>0?strut(117):strut(203);
    f.slab(a,y-14*k,85*k,20*k,z+97*k,85*k,'#59493e','#3b3535','#856850',ink);
    f.bar(a,y-6*k,z+12*k,a+85*k,y-6*k,z+12*k,'#262635',3);
    for(const u of [131,182]){
      const x=strut(u);
      f.bar(x,y-14*k,z+12*k,x,y-13*k,z+97*k,'#2d2933',3);
      f.bar(x,y-14*k,z+12*k,x,y+5*k,z+12*k,'#1c1a28',4);
    }
    f.bar(strut(98),y+6*k,z+4,strut(210),y+6*k,z+4,ink,5);
    f.bar(strut(98),y+4*k,z+4,strut(210),y+4*k,z+4,'#687384',1.3);
  }
  function wear(c,f,x,y,z,dir,k,threshold,rear){
    const at=v=>x+dir*v*k;
    for(const a of [z+11*k,z+112*k]){
      f.bar(at(110),y+14*k,a,at(rear?205:170),y+12*k,a,'#9b8a7978',1.25);
      f.bar(at(68),y+42*k,a,at(105),y+17*k,a,'#606378',1.2);
    }
    if(threshold>220*k){
      f.face(at(245),y+65*k,at(246),y+75*k,z+37*k,z+80*k,'#7f7970',ink);
      f.bar(at(243),y+63*k,z,at(243),y+63*k,z+122*k,'#222334',3.3);
      f.bar(at(245),y+78*k,z,at(245),y+78*k,z+122*k,'#46505b',4.4);
      const x0=rear?207:177;
      f.face(at(x0+5),y+17*k,at(rear?228:212),y+32*k,z+13*k,z+105*k,'#213044',ink);
      for(let j=0;j<3;j++){
        const u=at(x0+11+j*5);
        f.bar(u,y+(20+j*3)*k,z+14*k,u,y+(20+j*3)*k,z+102*k,'#5965788a',1);
      }
    }else if(threshold<60*k){
      for(const b of [z+13*k,z+104*k]){
        f.bar(at(13),y+55*k,b,at(56),y+48*k,b,'#161e28',2.2);
      }
      f.face(at(11),y+69*k,at(7),y+78*k,z+43*k,z+80*k,'#696566',ink);
      f.bar(at(65),y+42*k,z+19*k,at(66),y+41*k,z+57*k,ink,2.4);
      f.bar(at(65),y+42*k,z+78*k,at(67),y+40*k,z+117*k,ink,2.4);
      f.bar(at(94),y+21*k,z+29*k,at(91),y+28*k,z+31*k,'#82909a',1);
    }
  }
  function wheel(c,x,y,flat){
    const r=flat?17:20;
    oval(c,x,y,22,r+3,'#151826',ink,2.4);
    oval(c,x,y-1,18,r-1,'#2c303c','#404049',1.7);
    oval(c,x,y,14,14,'#5c5960','#141926',3);
    oval(c,x,y,10,10,'#202737','#282932',1);
    oval(c,x,y,3.8,3.8,'#89817c',ink,1.5);
    for(let i=0;i<5;i++){
      const a=i*1.257,rx=cos(a),ry=sin(a);
      line(c,x+rx*4,y+ry*4,x+rx*11,y+ry*11,'#645a53',2.4);
      oval(c,x+rx*7,y+ry*7,1.3,1.3,'#ac9882');
    }
    line(c,x-7,y-r+8,x-3,y-r+6,'#a89685',1.4);
  }
  function shellArt(c,w,h,n){
    const taxi=n===2,long=n===1||n===3;
    const [paint,rust,high,burn]=coats[n];
    const r=seed(733+n*7);
    path(c,long?wagon:hull,grad(c,121,15,114,92,high,paint,paint,high,paint,rust,burn),ink,3.6);
    path(c,[20,63,81,57,64,78,87,80,54,84,29,81,15,76],rust);
    // Folded bonnet and two different roof lines.
    path(c,[12,56,35,48,57,50,73,53,24,57],paint,ink,2.2);
    line(c,16,56,59,51,high,2.1);
    line(c,108,17,long?204:171,15,high,2.4);
    block(c,66,47,147,4,paint);
    for(const [x,y,size] of [[83,24,27],[151,16,31],[176,17,21]]){
      const a=x===83?70:x;
      block(c,a,y+17,size,8,rust);
    }
    const glass=grad(c,120,21,128,56,'#465967','#162338','#192532');
    path(c,[67,47,107,19,136,18,135,46],glass,ink,3.2);
    path(c,long?[144,18,201,18,219,36,207,44,145,45]:[144,18,174,18,205,40,148,45],glass,ink,3.1);
    path(c,[100,28,112,20,127,20,88,44,73,45],'#98a39f45');
    line(c,113,22,121,44,metal,4.2);
    path(c,[117,45,115,37,110,30,116,29,119,31,124,39,130,44],'#121724');
    if(long)line(c,184,19,189,42,ink,4.8);
    if(n===0||n===3){
      path(c,[96,35,105,21,105,29,115,24,111,35,121,38,100,39,97,46,87,36,91,39],'#0c1826');
      line(c,94,34,112,35,'#9babad',1.5);
      line(c,100,37,112,23,'#9babad',1.4);
      line(c,96,39,94,46,'#b4c1c2',1.2);
    }
    line(c,152,20,152,43,'#506270',1.8);
    line(c,169,22,194,41,'#8e9ba780',1.2);
    if(taxi){
      block(c,114,5,39,8,'#c3964d',ink,2);
      block(c,81,50,111,10,'#b6823b',ink,1.5);
      for(let i=0;i<20;i++)block(c,84+i*5.2,51+(i%2)*4,5.1,4,ink);
    }else{
      line(c,72,48,207,46,high,2.1);
      path(c,[18,61,67,61,73,64,214,58,241,55,239,60,74,68,61,66,25,64],rust);
    }
    path(c,[77,53,76,45,88,41,96,43,94,51,85,54],metal,ink,1.7);
    line(c,83,46,93,44,high,1.3);
    path(c,[79,55,79,71,89,80,140,79,138,46,146,45,149,79,169,78,186,63,195,49],null,ink,1.5);
    for(const x of [119,173]){
      block(c,x,53,12,4,'#272835',ink,1);
      line(c,x,54,x+9,53,high,1.1);
    }
    path(c,[4,71,25,70,30,78,27,83,5,83,2,79],'#30323d',ink,2.1);
    line(c,6,74,25,73,'#5e554d',2.1);
    path(c,[10,59,30,58,21,67,8,66],n?'#696258':'#be7a4c',ink,2.1);
    path(c,[237,43,242,44,247,59,235,59],'#954130',ink,1.5);
    block(c,228,76,19,7,metal,ink,1.7);
    block(c,83,80,92,6,'#272738',ink,1.4);
    for(let i=0;i<24;i++){
      const x=13+r()*213,y=55+r()*22;
      path(c,[x,y,x+7,y-3,x+4,y,x+11,y-1,x+4,y+3,x,y+1],i%3?'#1f1a257b':'#9e56358f');
    }
    for(const x of [55,200]){
      oval(c,x,81,24,25,ink,ink,2);
      c.beginPath();c.arc(x,81,24.5,Math.PI,Math.PI*2);c.strokeStyle=paint;c.lineWidth=3.3;c.stroke();
      wheel(c,x,84,(x===55&&n===2));
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,149+n,460,'#eed0a23a','#13142056');
    block(c,0,0,w,h,grad(c,0,41,0,h,'#12233b0d','#0d172540','#0c1828b5'));
  }
  function wreck(c,f,x,y,z,n,dir=1,k=1){
    const wide=n%2===1;
    const profile=wide?wagon:hull;
    const [paint,rust,high,burn]=coats[n];
    const sx=f.x(x,z),sy=f.y(y,z);
    if(!f.visible(sx+(dir>0?0:-252*k*f.k(z)),252*k*f.k(z),83))return;
    const rear=z+124*k,v=y-108*k;
    const glass=grad(c,0,f.y(v+14*k,z),0,f.y(v+49*k,z),'#4f646f','#202c40','#121d2b');
    oval(c,f.x(x+dir*126*k,z),sy,152*k*f.k(z),12*k*f.k(z),'#0a1422c2');
    f.shell(x,v,profile,rear,z,[rust,paint,glass,paint,glass,paint,rust,burn,burn],ink,dir,k);
    const a=dir*(f.cx-x);
    if(a<57*k){
      const at=(u,off=0)=>x+dir*(u+off)*k;
      for(const b of [z+8*k,rear-9*k]){
        f.bar(at(60),v+45*k,b,at(103),v+17*k,b,metal,3.2*k);
        f.bar(at(65),v+43*k,b,at(102),v+18*k,b,paint,2.3*k);
      }
      f.face(at(12),v+59*k,at(7),v+67*k,z+12*k,rear-14*k,ink,ink);
      for(const b of [z+8*k,rear-34*k]){
        f.face(at(12),v+59*k,at(7),v+67*k,b,b+26*k,'#817765',ink);
      }
      f.bar(at(5),v+72*k,z,at(5),v+72*k,rear,metal,4.4*k);
      f.bar(at(99),v+20*k,z,at(99),v+20*k,rear,ink,2*k);
    }else if(a>241*k){
      for(const b of [z+8*k,rear-29*k]){
        f.face(x+dir*243*k,v+44*k,x+dir*247*k,v+59*k,b,b+21*k,'#782e31',ink);
      }
    }
    wear(c,f,x,v,z,dir,k,a,wide);
    if(n===1)rack(c,f,x,v,z,dir,k);
    f.decal(layer('hulk'+n,251,109,(c,w,h)=>shellArt(c,w,h,n)),x,v,z,dir,k);
  }
  function parapet(c,w,h,n){
    const r=seed(552+n*33);
    const broken=n===2;
    const edge=broken?[0,1,39,2,68,17,75,15,93,26,151,27,178,15,229,1,244,1]
      :[0,1,86,1,93,3,111,2,236,1,244,1];
    if(broken){
      for(let j=0;j<4;j++)path(c,[63+j*17,20,69+j*17,14,63+j*17,8,66+j*19,3],0,'#2f2c30',2.4);
      line(c,74,16,180,4,'#352932',2.5);
    }
    const slab=grad(c,125,1,123,65,'#827971','#574e53','#48414b','#2d2b37','#1c2231');
    path(c,[...edge,244,67,0,67],slab,ink,2.4);
    path(c,edge,0,'#9b8a73',2.7);
    line(c,1,52,w-3,52,'#1b2434',1.8);
    line(c,1,55,w-3,55,'#81736e',1.1);
    line(c,3,2,2,h-7,'#a89175',1.3);
    for(let i=0;i<4;i++){
      const x=21+72*i;
      oval(c,x,40,2.8,2.7,'#8e7967');
      oval(c,x-1,39,2.3,2.6,'#262635');
    }
    c.globalCompositeOperation='source-atop';
    for(let j=0;j<3;j++){
      let x=34+~~(r()*161),last=1;
      for(let k=0;k<4;k++){
        const next=x+r()*22-9,y=last+r()*18;
        line(c,x,last,next,y,'#252432',2-k*.35);
        if(k===1)line(c,next,y,next+15,y+3,'#2d2c37',1.1);
        x=next;last=y;
      }
    }
    for(let i=0;i<36;i++){
      const x=7+r()*(w-22);
      line(c,x,1,x+r()*4,7+r()**3*38,i%2?'#26253645':'#b37d523a',.6+r()*5);
    }
    if(n===1){
      block(c,84,17,71,16,'#272b38',ink,2.3);
      for(let j=0;j<4;j++){
        const x=92+j*15;
        path(c,[x,19,x+9,19,x+4,25,x+9,31,x,31,x-5,25],'#bd8041');
      }
    }
    weather(c,w,h,149+n,445,'#edd3af3a','#0d172759');
  }
  const bFrame=new S.Room();
  function rail(c,f,base,length,y,z,broken){
    const end=base+length;
    const front=f.y(y,z),u=f.x(base,z),v=f.x(end,z);
    if(!f.visible(u,v-u,87))return;
    f.bar(base,y-47,z,end,y-47,z,ink,7.3);
    f.bar(base,y-48,z,end,y-48,z,'#61606a',2.6);
    f.bar(base,y-23,z,end,y-23,z,'#172230',2.2);
    const n=Math.max(1,Math.floor(length/83));
    for(let i=0;i<=n;i++){
      const x=base+i*length/n;
      f.bar(x,y-48,z,x,y,z,ink,5.1);
      f.bar(x-1,y-45,z,x-1,y-3,z,'#5d616b',1.7);
      if(i%3===0)block(c,f.x(x,z)-3,front-37,6,3,'#bb8052');
    }
    if(broken)for(const h of [-47,-23]){
      const x=broken>0?end:base;
      f.bar(x,y+h,z,x+broken*38,y+h+7,z,ink,4.5);
      f.bar(x+broken*38,y+h+7,z,x+broken*65,y+h+41,z,ink,4.5);
    }
  }
  function road(c,f,x,length,burn){
    const z=782,ground=474;
    if(!f.visible(f.x(x,z),length+250,247))return;
    const deck=grad(c,0,f.y(ground,z),0,466,'#505264','#313446','#19222e');
    f.surround(x,ground,length,28,z,34,'#1a2636',deck,ink);
    f.panel(x,ground,length,28,34,'#292736',ink);
    f.open(-1333,0,4100,545);
    path(c,[f.x(x,z),f.y(ground,z),f.x(x+length,z),f.y(ground,z),
      f.x(x+length,34),f.y(ground,34),f.x(x,34),f.y(ground,34)]);
    c.clip();
    f.pave(layer('asphalt',1280,336,tar),x,ground,length,z,34,14);
    f.shut();
    f.bar(x,ground,z,x+length,ground,z,'#656677',2);
    for(let u=x+25;u+82<x+length;u+=147){
      f.face(u,ground,u+82,ground,580,570,'#a6987b72');
    }
    for(const delta of [15,length-17])f.bar(x+delta,ground,z,x+delta,ground,34,'#111a29',1.6);
    rail(c,f,x,length,ground,z-14,burn);
  }
  function girder(c,f,x,y,size,z){
    f.bar(x,y,z,x+size,y,z,ink,11);
    f.bar(x,y-1,z,x+size,y-1,z,metal,4.5);
    f.bar(x,y+47,z,x+size,y+47,z,ink,13);
    f.bar(x,y+44,z,x+size,y+44,z,metal,5.5);
    for(let i=0;i<6;i++){
      const x0=x+size*i/6;
      f.bar(x0,y+(i%2?47:0),z,x0+size/6,y+(i%2?0:47),z,ink,7.3);
      f.bar(x0,y+(i%2?46:1),z,x0+size/6,y+(i%2?1:46),z,'#465060',2.1);
    }
    for(const u of [x+4,x+size*.87])f.slab(u-5,y-2,12,105,z,35,'#253141',ink,'#82807b',ink);
  }
  function lane(c,d,p){
    const f=bFrame.set(c,d,p);
    const n=mod(p.j,4),span=d.span;
    const fail=n===1;
    if(fail){
      girder(c,f,283,425,441,500);
      road(c,f,-3,391,1);
      road(c,f,653,span-650,-1);
      for(let j=0;j<5;j++){
        const x=j%2?651:388,u=x+(j%2?-1:1)*(41+j*9);
        f.bar(x,474,664-j*64,u,487-3*j,664-j*64,'#362f36',4);
        f.bar(u,487-3*j,664-j*64,u+17,495,664-j*64,ink,3.8);
      }
    }else road(c,f,-1,span+2,0);
    if(n===0){
      wreck(c,f,117,470,527,1,1,.95);
      wreck(c,f,646,470,313,0,-1,1.15);
      wreck(c,f,734,470,262,3,1,.98);
      const x=f.x(644,303),y=f.y(450,303);
      if(f.visible(x,74,140)){
        D.fire(c,x,y,1.06,d.t+p.j*.69,d.low);
        glow(c,x,y+34,230,41,'#ff9348',.52);
      }
    }else if(n===1){
      wreck(c,f,332,470,461,2,-1,1.05);
      wreck(c,f,1115,470,514,3,-1,1.18);
    }else if(n===2){
      wreck(c,f,466,470,554,1,1,.93);
      wreck(c,f,1039,470,251,2,-1,1.05);
    }else{
      wreck(c,f,463,470,405,3,-1,1.08);
      if(f.visible(356,123,138)){
        const x=f.x(437,398),y=f.y(422,398);
        D.fire(c,x,y,.81,d.t+p.j*.69,d.low);
        glow(c,x,y+14,160,52,'#f77a31',.39);
      }
    }
  }
  function barrier(c,f,d,p){
    const n=mod(p.j,4),b=d.span*.2;
    for(let i=0;i<5;i++){
      const x=i*b;
      if(!f.visible(x,b))continue;
      const style=i===2&&n===1||n===2&&i===3?2:mod(i+n,4)===1?1:0;
      if(style!==2){
        f.face(x,412,x+b,412,105,1,'#595660',ink);
        f.bar(x,412,88,x+b,412,88,'#9b8b76',1.8);
        f.bar(x,412,5,x+b,412,5,'#c29e73',2.4);
        const u=x+b*.32;
        f.bar(u,412,1,u+4,412,49,'#272835',1.4);
        f.bar(u+4,412,49,u-6,412,60,'#2c2d38',1.3);
      }else {
        f.face(x+b*.37,439,x+b*.67,439,105,1,'#413d43',ink);
        f.face(x,412,x+b*.37,439,1,105,'#5a5458',ink);
        f.face(x+b*.67,439,x+b,412,1,105,'#6a6261',ink);
      }
      f.print(layer('bridgeEdge'+style,244,68,(c,w,h)=>parapet(c,w,h,style)),x,412,1,b,69);
    }
    if(n===3)glow(c,444,397,264,103,'#ff9348',.29);
    if(n===0)glow(c,679,415,340,122,'#fd8740',.41+.04*cos(d.t*4));
  }
  S.wreck=wreck;
  S.lanes=(c,d)=>{
    D.tiles(c,d,lane,724);
    bFrame.c=bFrame.d=bFrame.p=null;
  };
  S.rooms.overpass=barrier;
})(window);
