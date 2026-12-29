// Looking across the quarantine road. Patrols travel behind the boom,
// the flanking freight and both leaves of the sliding gate.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max,PI}=Math;
  const ink='#0b1626',steel='#3e4655',rim='#777a78';
  const red='#fe4537',yellow='#ffa646';
  const frame=new S.Room();
  function armour(c,w,h){
    const r=seed(326);
    block(c,2,2,w-4,h-4,grad(c,3,0,w,2,'#192436','#525960','#3a4958','#1f2c3c'),ink,3.8);
    block(c,7,5,w-16,h-13,grad(c,0,4,w,60,'#4e5560','#2b3646','#232939'),ink,2.1);
    line(c,8,7,w-10,7,'#808579',1.8);
    for(let i=0;i<22;i++){
      const y=13+r()*(h-19);
      line(c,17,y,20,y+4+r()*24,'#1a1f2e65',1+r()*3);
    }
    for(let y=18;y<h-5;y+=54){
      block(c,0,y,w,11,'#3b434e',ink,2.3);
      for(const x of [6,w-6]){
        oval(c,x,y+5,3.45,3.6,ink);oval(c,x-.7,y+4,2,1.8,'#767f81');
      }
    }
    weather(c,w,h,724,163,'#afbeb43d','#1418257b');
  }
  function booth(c,w,h){
    const r=seed(138);
    const paint=grad(c,0,0,w,h,'#4a5050','#434848','#2c3236','#1e2631');
    block(c,2,2,w-4,h-4,paint,ink,3.8);
    for(let x=14;x<w-9;x+=17){
      block(c,x,4,8,h-8,'#2c343e',ink,1.5);
      line(c,x+2,7,x+2,h-21,'#63645e',1.1);
    }
    for(const y of [2,136,182,h-26]){
      block(c,1,y,w-2,14,'#32383a',ink,2.3);
      line(c,3,y+1,w-5,y+1,'#64655e',2);
      for(let x=8;x<w;x+=28){
        oval(c,x,y+7,2.9,2.7,ink);oval(c,x-.6,y+6,1.7,1.4,'#7c8079');
      }
    }
    block(c,12,26,221,104,'#26313d',ink,3.8);
    block(c,16,31,213,94,ink,'#75837b',1.8);
    for(let i=0;i<6;i++)block(c,157,157+5*i,52,4,'#17202b',ink,1);
    for(const x of [8,w-15]){
      line(c,x,1,x,h-8,ink,4.2);
      line(c,x+2,2,x+2,h-8,'#8e775e',1.3);
    }
    for(let i=0;i<18;i++){
      const x=19+r()*196,y=148+~~(r()*55);
      path(c,[x,y,x+2,y-3,x+11,y-6,x+6,y-2,x-2,y+5],'#1818229b');
    }
    block(c,23,152,91,36,'#202834',ink,1.7);
    line(c,32,158,103,158,'#6e7466',1.5);
    for(let i=0;i<4;i++)block(c,30+17*i,167,11,7,i>2?'#914239':'#5f7768',ink,1.5);
    weather(c,w,h,3912,1145,'#c9bb9935','#13202b82');
  }
  function blind(c,w,h){
    for(let i=0;i<4;i++){
      const x=5+i*58;
      block(c,x,1,6,h-1,steel,ink,1.9);line(c,x+1,4,x+1,h-8,'#657174',1);
    }
    block(c,0,1,w-1,h-1,'#769cc423',ink,2.1);
    path(c,[32,1,58,1,11,65,11,37],'#77a4c73d');
    path(c,[123,1,181,1,123,83,59,83],'#afd8ef29');
    for(let i=0;i<3;i++){
      const a=i*11;
      block(c,1,a,w-1,6,'#293749',ink,1.3);
      line(c,19,a+1,w-22,a+1,'#627079',1.45);
    }
    weather(c,w,h,8154,125,'#9b9e9d47','#14172752');
  }
  function sand(c,w,h){
    const r=seed(612);
    for(let j=0;j<3;j++){
      const v=h-17-j*22;
      for(let i=0;i<(j%2?2:3);i++){
        const a=49+41*(j%2)+i*81+r()*6;
        c.save();c.translate(a,v);c.rotate((r()-.53)*.19);
        const q=new Path2D('M-42 9 Q-48 1 -40 -6 L-47 -13 L-31 -9 Q-21 -15 5 -11 L19 -10 Q40 -13 43 -2 L40 8 L42 15 L23 11 Q16 15 -38 11Z');
        c.fillStyle=grad(c,-13,-13,-13,15,'#827857','#595941','#363a35','#202932');c.fill(q);
        c.strokeStyle=ink;c.lineWidth=2.2;c.stroke(q);
        for(let l=0;l<12;l++){
          const x=r()*71-35,y=-9+r()*12;
          line(c,x,y,x+4,y+2,r()>.36?'#212734a8':'#bfa77884',.6+r()*1.7);
        }
        line(c,-33,-7,-13,-8,'#989169',1.4);
        line(c,17,-4,36,-7,'#363730',2.2);
        c.restore();
      }
    }
  }
  function post(c,f,d,p,mid){
    if(!f.visible(mid-149,332,135))return;
    const x=mid-123,y=269;
    const alarm=d.e.bossSpawned||d.t-d.run.alarm<2;
    const lit=alarm?red:yellow;
    const signal=d.quiet?0:sin(d.t*2.7+p.j);
    f.slab(x,y,246,236,4,101,'#222d38','#1b2832','#3f4146',ink);
    f.print(layer('gateCabin',246,235,booth),x,y,-97);
    // Keep the worker, the desk and the shutters at separate depths.
    const u=f.x(x+20,-97),v=f.y(y+34,-97),k=f.k(-97);
    f.open(u,v,206*k,89*k);
    block(c,u,v,206*k,89*k,grad(c,u,v,u,v+94,'#263748',alarm?'#b75338':'#a8794e','#563932'));
    f.surround(x+20,y+34,206,89,-97,-26,'#2f3641','#131826','#594536',ink);
    f.panel(x+19,y+47,209,5,-12,'#ede09e',ink,1.7);
    for(let i=0;i<5;i++){
      f.panel(mid-90+i*38,y+65,33,66,-24,'#242f42',ink);
      f.panel(mid-85+i*38,y+69,23,18,-24,'#4a686b',ink);
      f.panel(mid-84+i*38,y+72,11,3,-24,'#95d2b7');
    }
    const a=f.x(mid+signal*8,-66),b=f.y(y+110,-66);
    global.Inhabitants.silhouette(c,a,b+41,2.23,-1,signal,ink,.12,.19*signal);
    oval(c,a-3,b-9,15.2,12.3,ink);
    line(c,a-24,b-9,a+10,b-11,'#111a27',6.9);
    line(c,a-12,b-18,a+2,b-19,'#755545',2);
    block(c,a+28,b-15,37,29,'#253141',ink,3);
    block(c,a+29,b-11,6,16,'#3d474e',ink);
    block(c,a+29,b+6,4,2,'#77c096');
    glow(c,a+31,b-7,71,55,'#56e7cd',.27);
    f.panel(x+18,y+119,209,13,-75,'#1c2031');
    f.shut();
    f.print(layer('gateSlats',205,89,blind),x+20,y+34,-97);
    f.slab(x-12,y-17,274,24,0,155,'#35424a','#222d39','#666953',ink);
    f.bar(x-11,y-12,-155,x+258,y-12,-155,'#6f7366',2.3);
    const l=f.x(mid,-154),h=f.y(y-6,-154);
    block(c,l-29,h-6,58,12,ink);
    block(c,l-21,h-3,42,6,lit);
    glow(c,l,h,125,94,lit,alarm?.74:.29);
    const sandbags=layer('sandbags',266,79,sand);
    const at=f.x(mid+54,-149),foot=f.y(503,-133);
    oval(c,at+11,foot+3,122,13,'#0b132477');
    oval(c,at,foot,111,8,'#0a111fca');
    f.print(sandbags,mid-42,448,-136,197,58);
  }
  function boom(c,w,h){
    block(c,2,2,w-4,h-4,'#a7a28a',ink,3.8);
    for(let i=0;i<6;i++){
      const x=12+i*45;
      path(c,[x,4,x+21,4,x+13,19,x-7,19],'#9c3d2c',ink,1);
    }
    block(c,2,3,w-4,2,'#efe5c3a9');
    weather(c,w,h,523,143,'#ceb68029','#68182469');
  }
  function arm(c,f,x,y,z,open,side){
    const u=f.x(x,z),v=f.y(y,z),k=f.k(z);
    f.slab(x-14,y-19,32,104,z+35,35,'#535243',steel,'#867d6a',ink);
    f.panel(x-7,y+16,16,39,z,ink);
    f.panel(x-5,y+18,12,16,z,open>.79?'#497c67':'#c45439');
    c.save();c.translate(u,v);c.rotate(-side*open*1.35);c.scale(side*k*.534,k*.82);
    c.drawImage(layer('gateBoom',281,22,boom),-12,-11);
    c.restore();
    oval(c,u,v,10*k,10*k,ink);
    oval(c,u,v,6.8*k,6.8*k,'#7a6556');
    oval(c,u-1.6,v-1.6,2.1*k,2.1*k,'#af9579');
  }
  function route(c,f,d,p,open,t,patrol){
    const n=mod(p.j,4),b=496,mid=683;
    const floor=grad(c,0,f.y(b,1015),0,b,'#3b4050','#2c3546','#28303b','#111d30');
    f.face(6,b,1403,b,0,1015,floor);
    for(let i=0;i<11;i++){
      const z=107*i;
      f.bar(104,b,z,1270,b,z,'#0e17278e',1.23);
      f.bar(368,b,z-2,980,b,z-2,'#70636481',.8);
    }
    for(const dir of [-1,1]){
      const x=mid+dir*94;
      f.bar(x,b,0,x,b,997,'#967542',2);
      for(let j=0;j<7;j++){
        const a=mid+dir*118,z=j*141;
        f.face(a-6,b,a+6,b,z,z+63,'#aa8e6376');
      }
    }
    // A crossing patrol is behind the border posts. It never leaves the gate.
    const carTime=mod(t+n*3,8.2);
    if(!d.quiet&&carTime<4.2){
      const dir=n%2?1:-1,z=469;
      const u=f.x(682+(carTime*182-382)*dir,z);
      c.save();c.translate(u,f.y(b,z));c.scale(1.09,1.09);
      patrol(c,0,t,dir,0);
      c.restore();
    }
    for(const dir of [-1,1]){
      const x=mid+dir*223;
      const size=164;
      S.container(c,f,x-size*.5,b-122,size,122,192,mod(n+dir,4),p.j+dir);
      if(dir<0||n===2)S.container(c,f,x-size*.5,b-244,size,122,192,mod(n+1,4),p.j+dir+3);
      f.slab(x-13-dir*69,249,29,245,171,89,steel,'#1c2736','#55565c',ink);
      f.print(layer('armour',36,279,armour),x-13-dir*69,249,82,29,245);
      f.bar(x-8-dir*69,258,81,x-8-dir*69,492,81,rim,1.5);
    }
    const lift=d.quiet?.62:clamp((open-.43)*2.12);
    arm(c,f,553,414,119,lift,1);
    arm(c,f,814,414,119,lift,-1);
    for(const dir of [-1,1]){
      const x=dir>0?810:568;
      const u=f.x(x,117),v=f.y(486,117);
      const light=dir>0?yellow:red;
      glow(c,u,v,139,39,light,.17+.14*open);
    }
  }
  function canopy(c,f,d,p){
    const dx=mod(p.j,4);
    if(dx>1)post(c,f,d,p,dx%2===0?213:1022);
    if(!f.visible(448,438))return;
    const w=389,x=487,top=195;
    // The soffit and the stack of lintels clear the original moving doors.
    for(const u of [x+4,x+w-24]){
      f.slab(u-5,218,36,279,0,77,steel,'#202735','#50555a',ink);
      f.print(layer('armour',36,279,armour),u-5,218,-77);
      f.slab(u-11,459,48,41,9,119,steel,'#26303b','#696a65',ink);
      f.bar(u-8,483,-110,u+35,483,-110,ink,9);
      f.bar(u-8,463,-110,u+34,463,-110,'#787271',1.8);
      f.bar(u-7,491,-110,u+32,491,-110,'#171c2a',3.3);
      for(const a of [-4,23]){
        const v=f.x(u+a,-110),b=f.y(469,-110);
        oval(c,v,b,3.8,3.7,ink);oval(c,v-1,b-1,2.1,2.1,'#7c7986');
      }
      for(const delta of [0,14])f.bar(u-4+delta,486,-110,u+3+delta,480,-110,'#aa643b',3);
    }
    if(dx===1||dx===3){
      f.slab(x-8,top,410,27,0,130,'#38404c','#191f30','#62646a',ink);
      f.bar(x-4,top+6,-130,x+397,top+6,-130,'#696967',2.4);
      for(let i=0;i<6;i++){
        const a=x+89+i*36;
        f.panel(a,top+8,34,11,-131,'#1c2938',ink);
        f.bar(a+2,top+11,-131,a+28,top+11,-131,'#4e5353',1.6);
      }
      for(const u of [x+24,x+299]){
        f.bar(u,top+19,-127,u+66,top+19,-127,ink,9.2);
        f.bar(u+6,top+18,-127,u+60,top+18,-127,'#f8d08f',3.4);
        glow(c,f.x(u+29,-127),f.y(top+17,-127),87,61,'#ffb867',.37);
      }
    }
    if(dx===0){
      const bags=layer('sandbags',266,79,sand);
      const foot=f.y(511,-117);
      oval(c,f.x(x+410,-117),foot-4,120,14,'#09182cc4');
      f.print(bags,x+318,449,-117,193,63);
    }
  }
  S.quarantineLane=(c,d,p,open,t,patrol)=>{
    route(c,frame.set(c,d,p),d,p,open,t,patrol);
    frame.c=frame.d=frame.p=null;
  };
  S.rooms.quarantine=canopy;
})(window);
