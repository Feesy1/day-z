(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {path,line,glow,oval,mod}=D;
  const {layer,grad,weather,block}=S;
  const {sin,cos,min,max,abs}=Math;
  const ink='#0b1420',deep='#142131';
  // A bulkhead is a ring of eight beams. The inner return, inner rim
  // and front plate have independent depth; the aperture is not painted in.
  const cold={dark:'#0a1720',edge:'#536f75',side:'#21363e',lit:'#7af2ce',haze:'#356071',stripe:'#a79145'};
  const steel={dark:'#0e1929',edge:'#596673',side:'#2d3849',lit:'#f6b765',haze:'#345778',stripe:'#a78842'};
  const red={dark:'#140f20',edge:'#756273',side:'#362839',lit:'#ff6941',haze:'#754147',stripe:'#bc8034'};
  const palettes=[cold,steel,red];
  function chamfer(w,h,r,m=0){
    return [m,r,r,m,w-r,m,w-m,r,w-m,h-r,w-r,h-m,r,h-m,m,h-r];
  }
  function frame(c,w,h,k){
    const t=palettes[k];
    const outside=chamfer(w,h,26,2),inside=chamfer(w,h,43,23);
    path(c,outside,grad(c,1,1,w,h,t.edge,t.side,t.dark,t.side,t.edge),ink,4);
    path(c,chamfer(w,h,31,9),null,'#101523',2.8);
    path(c,chamfer(w,h,36,13),null,t.edge,1.3);
    block(c,47,10,w-94,10,t.dark,ink,1.6);
    block(c,77,12,w-154,5,t.lit);
    block(c,83,12,w-166,2.1,'#edfaf4');
    for(let i=0;i<2;i++){
      const x=i?w-20:6;
      c.save();c.beginPath();c.rect(x,54,14,h-145);c.clip();
      block(c,x,54,14,h-145,t.side);
      for(let j=76;j<h-87;j+=28)path(c,[x-1,j,x+14,j-11,x+14,j+1,x-1,j+13],t.stripe);
      block(c,x,54,14,h-145,grad(c,x,0,x+14,0,'#07121866','#ffefd512','#060b19ba'));
      c.restore();
      for(let y=42;y<=h-41;y+=h-84){
        oval(c,x+6,y,4.2,4.2,t.dark);oval(c,x+5,y-1,2.2,2.2,t.edge);
      }
      block(c,x-1,h-86,16,43,t.dark,ink,2);
      for(let j=0;j<4;j++)block(c,x+1,h-80+8*j,11,3.8,t.edge);
      block(c,x+1,h-56,11,4,t.lit);
    }
    block(c,34,h-15,w-69,12,t.dark,ink);
    for(let x=45;x<w-42;x+=14)line(c,x,h-14,x-6,h-4,t.edge,3);
    weather(c,w,h,w*3,472);
    path(c,inside,null,ink,5);
    c.globalCompositeOperation='destination-out';path(c,inside,ink);
  }
  function door(c,w,h,k){
    const s=palettes[k];
    block(c,0,0,w,h,s.dark);
    block(c,3,7,w-6,h-20,grad(c,0,0,0,h,s.haze,s.side,s.dark),ink,2);
    for(let i=0;i<2;i++){
      const u=i*w/2;
      block(c,u+9,23,w/2-18,h-55,null,s.dark,4);
      block(c,u+27,62,w/2-54,52,s.dark,ink,3);
      block(c,u+31,72,w/2-61,38,s.haze);
      block(c,u+37,73,w/2-75,2,s.lit);
      for(let j=0;j<6;j++)block(c,u+29,h-132+8*j,w/2-55,4,ink);
      block(c,u+w/2-28,132,11,46,s.dark,ink,3);
      block(c,u+w/2-27,135,4,37,s.edge);
    }
    block(c,w/2-3,0,6,h,ink);
    block(c,w/2-2,0,2,h,s.edge);
    block(c,51,0,w-102,18,ink);
    block(c,65,3,w-130,10,s.lit);
    weather(c,w,h,628,539);
  }
  function cot(c,w,h){
    const wheel='#394453';
    line(c,7,48,w-6,48,ink,9);
    for(let x of [25,w-26]){
      line(c,x,74,x,44,ink,4);line(c,x-1,71,x-1,44,'#4e6a71',1.8);
      oval(c,x,76,9,9,ink);oval(c,x,76,5,5,wheel);oval(c,x-1,74,2,2,'#809794');
    }
    line(c,24,49,w-27,66,wheel,3);line(c,24,66,w-27,49,ink,4);
    path(c,[12,25,26,16,49,18,64,7,89,9,115,22,151,27,178,24,195,36,201,57,171,54,136,50,
      116,59,100,54,87,62,69,55,47,55,34,51,19,58,8,47],grad(c,70,7,68,60,'#769492','#486575','#142b39'),ink,3);
    path(c,[20,31,49,21,66,9,90,12,105,24,79,18,59,26,47,36,32,28],'#95a8a0a9');
    path(c,[56,24,78,32,105,34,90,38,95,52,84,38,80,54,76,45,68,44,67,34],'#502739');
    line(c,27,38,39,47,'#162334',2);
    line(c,115,26,121,43,'#142637',4);
    block(c,0,39,211,5,'#566b75',ink,2);
    line(c,8,11,8,45,ink,6);line(c,9,10,9,44,'#95ada8',1.6);
  }
  function sector(c,f,x,y,w,h,k,alert,patient=false){
    if(!f.visible(x,w,80))return;
    const t=palettes[k],b=y+h;
    const front=layer('seal'+k,324,367,(g,u,v)=>frame(g,u,v,k));
    const end=layer('bulkhead'+k,253,340,(g,u,v)=>door(g,u,v,k));
    const alarm=alert>.12;
    const light=alarm?'#ff6246':t.lit;
    const back=1510;
    f.open(x,y,w,h);
    block(c,x,y,w,h,t.dark);
    f.print(end,x,y,back,w,h);
    // Floor, ceiling and two long steel service ducts.
    f.surround(x,y,w,h,0,back,t.side,t.dark,t.side,ink);
    f.face(x,y+h-38,x+w,y+h-38,0,back,
      grad(c,0,f.y(b,back),0,b,t.haze,t.side,t.dark),ink);
    for(const i of [-1,1]){
      const ax=x+(i<0?0:w),sign=-i;
      f.face(ax,y+42,ax,y+h-42,0,back,
        grad(c,f.x(ax,0),0,f.x(ax,back),0,t.dark,t.side,t.haze));
      f.bar(ax,y+168,0,ax,y+168,back,ink,12);
      f.bar(ax,y+164,0,ax,y+164,back,t.edge,3.4);
      f.bar(ax,y+202,0,ax,y+202,back,ink,4);
      f.bar(ax+sign*38,b-24,0,ax+sign*38,b-24,back,t.edge,3);
      f.bar(ax+sign*58,b-24,0,ax+sign*58,b-24,back,ink,4);
      f.bar(ax+sign*76,b-24,0,ax+sign*76,b-24,back,t.edge,1.5);
      f.bar(ax+sign*43,y+13,0,ax+sign*43,y+13,back,t.edge,4.4);
      f.bar(ax+sign*28,y+15,0,ax+sign*28,y+15,back,ink,14);
      f.bar(ax+sign*24,y+15,0,ax+sign*24,y+15,back,t.edge,2.4);
      for(let j=0;j<3;j++){
        const a=92+361*j;
        f.face(ax,y+75,ax+sign*9,y+77,a,a+167,alarm?'#93545a':t.edge,ink);
        f.face(ax+sign*9,y+76,ax+sign*9,y+152,a,a+167,ink,t.edge);
        f.face(ax+sign*9,y+86,ax+sign*9,y+140,a+12,a+155,t.haze);
        f.bar(ax+sign*10,y+95,a+16,ax+sign*10,y+95,a+141,t.lit,2.4);
        f.face(ax+sign*9,y+86,ax+sign*9,y+152,a+76,a+82,deep);
      }
    }
    for(let j=10;j>=0;j--){
      const z=127*j+35;
      f.bar(x,b-25,z,x+w,b-25,z,ink,2*f.k(z));
      f.bar(x,b-26,z,x+w,b-26,z,t.edge,.84*f.k(z));
    }
    f.print(front,x,y,1190,w,h);
    const mid=x+w*.5;
    let u=f.x(mid,990),v=f.y(y+38,990);
    glow(c,u,v,114,142,light,.53);
    glow(c,u,f.y(b-23,990),139,29,light,.22);
    f.print(front,x,y,755,w,h);
    if(patient){
      const offset=11*sin(f.t*.42+f.j);
      const spot=x+w*.56+offset,z=569,s=f.k(z);
      oval(c,f.x(spot,z),f.y(b-28,z),w*.48*s,9*s,'#040815ce');
      f.print(layer('patient',213,88,cot),spot-118,b-123,z,237,98);
    }
    f.print(front,x,y,385,w,h);
    block(c,x,y,w,h,grad(c,0,y,0,b,'#08101b33',t.haze+'40','#050f1c8b'));
    f.panel(x+w*.5-41,y+8,82,6,385,light);
    const q=.24+alert*.43;
    glow(c,f.x(mid,345),f.y(y+24,345),117,138,light,q);
    glow(c,f.x(mid,345),f.y(b-21,345),125,47,light,.17);
    f.shut();
    f.surround(x-3,y-2,w+6,h+4,0,-29,t.side,t.edge,t.dark);
    f.print(front,x-3,y-2,-29,w+6,h+4);
    f.panel(mid-w*.24,y+8,w*.48,5,-29,light);
    glow(c,f.x(mid,-29),f.y(y+9,-29),w*.53,46,light,.29+alert*.16);
  }
  function racks(c,f,x){
    // Valve guards in front of the liquid catch the corridor's light.
    const bottom=462;
    for(const dir of [-1,1]){
      const u=x+dir*76;
      f.slab(u-5,188,11,286,0,34,'#30434c',ink,'#758889',ink);
      f.bar(u-3,192,-34,u-3,bottom+9,-34,'#668585',2.4);
      for(const y of [216,bottom-39]){
        f.slab(u-8,y,17,14,-33,12,'#273b46',ink,'#728382',ink);
        f.bar(u-5,y+5,-45,u+5,y+5,-45,'#9b9481',1.6);
      }
    }
    const a=f.x(x,-22);
    const v=f.y(bottom,-22);
    block(c,a-70,207,140,v-206,grad(c,a-70,0,a+70,0,'#09182a83','#1836554d','#12344144','#0a1c2a7b'));
    f.bar(x-74,200,-20,x+74,200,-20,'#88c19b99',1.7);
  }
  S.rooms.industrial=(c,f,d,p)=>{
    const alter=mod(p.i,3);
    const alert=max(0,1-min(d.t-(p.alert??-8),d.t-(p.leak??-8))*.73);
    if(f.visible(321,201,23))racks(c,f,427);
    if(f.visible(873,205,23))racks(c,f,974);
    if(alter!==1)sector(c,f,539,126,317,367,0,alert,alter===0);
    else{
      f.slab(561,203,8,198,0,18,'#23393c',ink,'#7e8773',ink);
      f.slab(568,400,248,14,0,68,'#30404c','#152733','#506771',ink);
      f.bar(573,410,-68,787,410,-68,'#779d91',1.6);
    }
  };
  S.sector=sector;
})(window);
