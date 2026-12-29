// The opposite side of the tracks. Walk past service doors, a pair
// of escalators or a carriage and see around the jambs in both directions.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max}=Math;
  const ink='#0b1624',metal='#324450',edge='#84878a';
  const frame=new S.Room();
  function portal(c,w,h){
    const r=seed(4567);
    block(c,0,0,w,h,grad(c,0,0,0,h,'#0f1825','#49586a','#334453','#141e2e'));
    for(let i=0;i<8;i++){
      const y=19+i*29;
      for(let x=0;x<w;x+=39){
        const color=r()>.6?'#384d5f':'#324555';
        block(c,x,y,39,29,color,'#233546',1.8);
        line(c,x+1,y+1,x+37,y+1,'#6b797a',1);
      }
    }
    block(c,40,52,365,187,ink,'#252938',9);
    block(c,56,65,338,122,grad(c,0,58,0,175,'#151e34','#577b89','#ccba86'));
    for(let i=0;i<6;i++){
      const a=i*58;
      block(c,62+a,65,5,121,metal);
      line(c,63+a,92,111+a,92,ink,2.4);
      line(c,a+92,94,a+92,173,'#3f505e',1.8);
      path(c,[63+a,133,81+a,117,114+a,118,114+a,191,63+a,191],'#3e4f618f');
      if(i%2)path(c,[83+a,94,108+a,96,83+a,152,69+a,126],'#94aaab51');
    }
    block(c,38,44,372,5,'#637180');
    for(let y=189;y<239;y+=8)block(c,62,y,331,1.8,'#3c4753');
    weather(c,w,h,789,1255,'#dacbb835','#08142258');
  }
  function platformTile(c,w,h){
    const r=seed(721);
    block(c,0,0,w,h,grad(c,0,0,0,h,'#303a43','#182233','#2e4550','#293744','#151927'));
    for(let y=0;y<h;y+=26)for(let x=0;x<w;x+=27){
      block(c,x,y,27,26,r()>.4?'#26334359':'#6d747837','#0f1929',1.5);
      line(c,x,y+1,x+22,y+1,'#6d787c6e',1.4);
    }
    block(c,0,67,w,17,ink);
    for(let i=0;i<3;i++){
      const y=i*34+8;
      line(c,0,y,w,y,'#181c24',16);
      line(c,0,y,w,y,'#232e3b',10);
      line(c,0,y-3,w,y-3,'#485360',1.4);
    }
    block(c,0,h-34,w,34,'#0b1725');
    for(let j=0;j<21;j++){
      const x=r()*w;
      line(c,x,0,x+r()*6-3,36+r()*129,j%4?'#0c182b6b':'#6274706b',1+r()*6);
    }
    weather(c,w,h,6517,3247,'#adb6a03d','#11162759');
  }
  function brace(c,w,h){
    const r=seed(1721);
    const steel=grad(c,0,0,w,0,'#1c2736','#59626b','#242836','#324453','#131927','#505562');
    block(c,0,0,w,h,steel,ink,3.8);
    block(c,9,0,4,h,'#171c29');
    block(c,13,0,2,h,'#777675');
    block(c,22,0,6,h,'#343746');
    for(let y=23;y<h-5;y+=54){
      for(const x of [6,w-6]){
        oval(c,x,y,2.7,2.9,ink);oval(c,x-.5,y-.7,1.6,1.9,'#7c7972');
        line(c,x,y+3,x-.5,y+9+r()*12,'#2019296b',1+r()*2);
      }
    }
    for(const y of [65,244]){
      block(c,0,y,w,18,'#2c3545',ink,2);
      line(c,3,y+1,w-5,y+1,edge,1.3);
      block(c,4,y+6,w-11,6,ink);
    }
    for(let i=0;i<14;i++){
      const y=r()*h;
      path(c,[4,y+6,10,y+2,18,y+3,19,y+10,9,y+8,11,y+17],'#92553e71');
    }
    weather(c,w,h,1100,559,'#e7c47930','#14192586');
  }
  function rib(c,f,x,y,d,p){
    if(!f.visible(x-115,230))return;
    f.slab(x-23,25,46,87,0,66,metal,'#1a2331','#757578',ink);
    f.slab(x-103,62,206,27,0,74,'#293743','#1f2432','#757578',ink);
    for(const a of [-89,-42,0,53,90]){
      f.bar(x+a,66,-74,x+a,86,-74,ink,3.8);
      f.bar(x+a+3,66,-74,x+a+3,86,-74,'#63707b',1.8);
    }
    f.bar(x-100,66,-75,x+101,66,-75,'#726960',2);
    f.bar(x-101,85,-75,x+102,85,-75,ink,4.2);
    f.slab(x-21,102,42,349,3,69,metal,'#1e2d38','#757578',ink);
    f.print(layer('platformPier',42,349,brace),x-21,102,-66);
    f.slab(x-28,434,57,15,0,78,'#292d3c',ink,'#675d52',ink);
    for(const side of [-1,1]){
      const ax=x+side*87;
      f.bar(ax,78,-17,x,176,-17,ink,16);
      f.bar(ax,78,-17,x,176,-17,'#3e4853',9);
      f.bar(ax,75,-17,x+side*24,145,-17,'#777877',1.6);
    }
    f.slab(x-26,137,52,13,-4,71,'#29323d',ink,'#6c706c',ink);
    const u=f.x(x,-72),v=f.y(259,-72);
    if(mod(p.i+(x<600?0:1),3)!==0){
      block(c,u-10,v-26,20,47,'#152131',ink,2.3);
      block(c,u-8,v-22,16,36,'#45525b');
      block(c,u-5,v-18,10,26,metal,ink,1.5);
      block(c,u-3,v-17,6,24,'#758477');
      const hot=mod(f.t+.07*p.j,5)<4.68;
      if(hot){
        block(c,u-1.6,v-17,3.2,24,'#ffb559');
        glow(c,u,v-2,67,91,'#ff9437',.47);
      }
    }
  }
  function signs(c,w,h,n){
    block(c,1,1,w-2,h-2,metal,ink,2);
    block(c,4,4,w-8,h-8,n?'#274147':'#354056','#71807e',1);
    // Stairs and platform number are part of the enamel, away from the HUD.
    path(c,[14,32,14,26,24,26,24,19,33,19,33,12,43,12,43,8,50,8,50,32],'#bfc9bf');
    line(c,13,19,30,7,'#c4c6bf',2.6);
    path(c,[21,5,34,5,33,17,28,10],'#c4c6bf');
    line(c,61,6,61,33,'#7b8986',1.6);
    c.font='900 23px Arial';c.fillStyle='#cecbb6';c.textAlign='center';
    c.fillText(n?'04':'02',86,29);
    for(let i=0;i<8;i++)block(c,115+i%2*4,7+i*3.4,2,2,'#0c1823');
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,978,77,'#ffe8ae36','#0b1c2a61');
  }
  // Each riser has its own depth. The escalators turn away from one another.
  function stairs(c,f,d,p){
    const x=426,w=500,mid=x+w*.5,y=157,b=452;
    const run=496,n=15,rise=143,offset=d.quiet?0:mod(d.t*1.41,1);
    f.open(x-39,y-4,w+78,b-y+8);
    c.drawImage(layer('underTiles',560,310,platformTile),x-40,y-9,w+80,310);
    f.open(x,y,w,b-y);
    const wall=grad(c,0,y,0,b,'#162334','#344c59','#172230');
    f.surround(x,60,w,b-60,0,run,wall,'#26293a','#141e2b',ink);
    for(const side of [-1,1]){
      const u=mid+side*248;
      for(let i=0;i<6;i++){
        const a=i*89;
        f.bar(u,162,a,u,452,a,ink,1.7);
        f.bar(u,164,a,u,445,a,'#425664',.7);
      }
      for(const h of [147,184,212])f.bar(u,h,0,u,h,run,'#5d6c6d',1.7);
    }
    const rear=f.y(b-rise+14,run);
    c.drawImage(layer('metroOffice',445,243,portal),f.x(mid,run)-281,rear-223,562,224);
    const tone=d.line.light;
    const entry=f.x(mid,run),warm=mod(p.i,2);
    const pulse=.44+.02*sin(f.t*20);
    const lit=warm?'#ffc981':tone;
    glow(c,entry,rear-78,414,218,lit,pulse);
    shaft(c,entry,rear-162,entry-41,rear+54,145,lit,.32);
    for(let j=0;j<2;j++){
      const phase=(d.quiet?0:f.t*.7)+j*3.55+p.j;
      const x=entry+131*sin(.25*phase)+52*j-61;
      global.Inhabitants.silhouette(c,x,rear-4,1.63+.11*j,
        cos(phase*.25)>0?1:-1,phase*3.2,ink,.23,.49);
    }
    // Side skirts.
    for(const dx of [-234,-14,214]){
      const u=mid+dx;
      const edge=dx===214?u:u+21;
      const ramp=(v,height,fill,t)=>f.bar(v,b-height,0,v,b-height-rise,run,fill,t);
      ramp(edge,24,ink,21);
      ramp(edge,28,'#485261',16);
      ramp(edge,32,'#808485',2.3);
      ramp(edge,44,ink,6);
      ramp(edge,47,'#8a8477',1.7);
    }
    for(let i=n-1;i>=0;i--)for(const side of [-1,1]){
      const u=side<0?x+43:mid+18;
      const a=(i+(side>0?offset:1-offset))/n;
      const z=run*a,v=b-rise*a;
      const l=min(1,a+1/n);
      const fill=i%4?'#364552':'#384b55';
      f.face(u,v-8,u+187,v-8,z,run*l,fill,ink,.8);
      f.panel(u,v-8,187,10,z,'#1b2635',ink,.87);
      f.bar(u,v-8,z,u+187,v-8,z,'#73868a',1.4);
      for(const xx of [u,u+173])f.bar(xx,v-8,z,xx+13,v-8,z,'#cc9e54',2.5);
    }
    for(const side of [-1,1]){
      for(let j=0;j<(side>0?1:2);j++){
        const pace=mod((d.quiet?0:d.t*.094)*side+.43*j+p.i*.234+.64+(side===1?.277:0),1);
        const z=pace*run;
        const u=f.x(mid+side*(87+j*36),z);
        const v=f.y(b-pace*rise-3,z);
        c.save();c.globalAlpha=.84*clamp(min(pace,1-pace)*8);
        oval(c,u,v,26*f.k(z),5.4,'#0f1b2986');
        global.Inhabitants.silhouette(c,u,v,2.31*f.k(z),side,d.quiet?null:f.t*1.4+j,ink,.17,.12);
        c.restore();
      }
    }
    for(const dx of [-215,0,215]){
      const x=mid+dx;
      f.bar(x,b-47,6,x,b-rise-47,run,ink,6);
      f.bar(x,b-48,6,x,b-rise-48,run,'#667579',2.6);
      f.slab(x-11,b-51,22,51,48,54,'#303e4b',ink,'#70797b',ink);
      f.panel(x-6,b-38,13,7,-6,dx>0?'#ab5d3d':'#3e6e65',ink);
    }
    f.shut();
    f.slab(x-14,y-19,w+28,44,0,32,'#253744',ink,'#7b715d',ink);
    f.bar(x-14,y+16,-33,x+w+14,y+16,-33,'#59656d',2.6);
    for(const u of [x+55,x+w-203]){
      f.bar(u,y+15,-12,u+130,y+15,-12,'#0c192b',12);
      f.bar(u+6,y+16,-12,u+124,y+16,-12,'#e9cfa0',3.7);
      glow(c,f.x(u+65,-12),f.y(y+16,-12),169,56,'#ffba61',.45);
    }
    f.print(layer('platformSign'+warm,132,41,(c,w,h)=>signs(c,w,h,warm)),mid-74,y-3,-59,148,44);
    f.shut();
  }
  function seats(c,w,h){
    const tiles=layer('underTiles',560,310,platformTile);
    c.drawImage(tiles,0,0,w,h);
    block(c,21,0,w-42,h,'#252938');
    block(c,27,6,w-54,h-18,grad(c,0,17,0,h,'#2d3747','#42646e','#24283a'),ink,3.8);
    block(c,36,23,w-72,72,'#14223a',ink,4);
    block(c,41,33,w-82,57,'#315269',ink,1.7);
    path(c,[103,34,136,35,111,89,82,89],'#b4d7e523');
    path(c,[180,35,203,35,168,89,154,89],'#b4d7e521');
    block(c,138,27,9,65,metal,ink,2);
    for(let i=0;i<5;i++){
      const x=41+i*41;
      block(c,x,111,40,44,'#704f42',ink,3);
      block(c,x,112,38,5,'#936459');
      path(c,[x,144,x+39,144,x+42,155,x-1,154],'#9c674e',ink,1.7);
      line(c,x+3,151,x+35,151,'#af7954',2.4);
      block(c,x,155,40,14,'#323340',ink,1.7);
    }
    for(const delta of [34,247]){
      line(c,delta,2,delta,195,ink,8);
      line(c,delta-1,2,delta-1,195,'#707978',3.3);
    }
    weather(c,w,h,4788,679,'#ad987644','#0415263a');
  }
  function car(c,f,d,p){
    const x=579,w=153,mid=655,y=238,b=438;
    const run=179;
    block(c,x,y,w,b-y,ink);
    f.surround(x,174,w,264,0,run,'#1a2836','#142235','#354451',ink);
    const u=f.x(mid,run),v=f.y(b,run);
    c.drawImage(layer('platformCushions',284,199,seats),u-158,v-216,316,216);
    f.bar(mid,b,0,mid,b,run,'#141726',1.8);
    for(let i=0;i<4;i++){
      const z=run*(i/4);
      f.bar(x,b,z,x+w,b,z,'#0d1828',2);
    }
    glow(c,u,v-126,167,122,d.line.light,.29);
    for(const u of [x+4,x+149]){
      f.bar(u,y,31,u,b,31,ink,7);
      f.bar(u-1,y,31,u-1,b,31,'#8e928a',2.1);
    }
    for(let i=0;i<3;i++){
      const a=i*45+613;
      const x=f.x(a,61),y=f.y(263,61);
      const dx=d.quiet?0:sin(f.t*2.7+i*.41)*3;
      line(c,x,y-45,x+dx,y-6,'#141f2b',3);
      path(c,[x+dx,y-11,x+dx+5,y,x+dx-7,y],0,'#142333',4.4);
      path(c,[x+dx,y-11,x+dx+5,y,x+dx-7,y],0,'#778389',1.4);
    }
    f.bar(582,b,0,728,b,0,'#151c2d',9);
    f.bar(585,b-1,0,722,b-1,0,'#7c7b76',2.8);
  }
  function kiosk(c,w,h){
    const r=seed(135);
    block(c,2,2,w-4,h-4,grad(c,12,4,43,h,'#3f505e','#222d39','#1c2531'),ink,3);
    block(c,4,5,w-7,45,'#374653',ink,1.8);
    block(c,12,11,w-23,31,'#1d2938',ink,2.4);
    for(let i=0;i<40;i++){
      const x=18+~~(r()*(w-38)),y=19+13*r();
      block(c,x,y,2,2,r()>.63?'#c16f51':'#669293');
    }
    block(c,14,66,w-27,36,'#182633',ink,2.8);
    block(c,21,70,44,28,'#36545e',ink,1.5);
    for(let i=0;i<3;i++)line(c,26,76+i*6,39+r()*19,76+i*6,'#7eb2ab',1.8);
    for(let i=0;i<6;i++)block(c,74+i%2*8,77+~~(i/2)*6,6,3,'#818886');
    block(c,30,118,63,18,'#222c39',ink,1.8);
    block(c,37,122,50,5,ink);
    path(c,[40,125,51,125,53,141,42,138],'#a99775',ink,1.2);
    block(c,7,152,w-15,37,'#2e3b46',ink,2.7);
    for(let i=0;i<7;i++)block(c,22,157+i*4,w-52,2,ink);
    weather(c,w,h,32,280,'#a7937c40','#14182350');
  }
  function station(c,d,p){
    const f=frame.set(c,d,p),n=mod(p.i,4);
    const passage=S.isExit(p,d);
    if(passage&&f.visible(384,592))stairs(c,f,d,p);
    if(!d.line.train||n!==1){
      rib(c,f,390,128,d,p);
      rib(c,f,952,125,d,p);
    }
    if(f.visible(64,213)&&n===0){
      f.slab(122,294,101,156,3,69,metal,'#172436','#626c73',ink);
      f.print(layer('platformKiosk',115,194,kiosk),122,294,-66,101,156);
      glow(c,f.x(158,-66),f.y(365,-66),56,59,'#5fc4ba',.23);
    }
    if(mod(n,2)===0&&f.visible(262,788,50)){
      const x=316;
      f.slab(x-6,456,668,13,0,46,'#343843','#181d26','#6a7067',ink);
      for(let j=0;j<12;j++){
        const a=x+j*55;
        f.bar(a,456,0,a,456,-46,ink,1.5);
        f.bar(a+7,456,-27,a+37,456,-27,'#c59058',3);
      }
    }
    frame.c=frame.d=frame.p=null;
  }
  S.carriage=(c,d,p)=>{
    car(c,frame.set(c,d,p),d,p);
    frame.c=frame.d=frame.p=null;
  };
  S.isExit=(p,d)=>d.line.train?mod(p.i+p.section*2,3)===0:mod(p.i,4)===1||mod(p.i,4)===2;
  S.station=station;
})(window);
