// The rescue cage rides its own cable. Both passengers plant their boots
// on the street first, then travel in the same frame as the moving deck.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,atan2,hypot,sqrt,PI}=Math;
  const {line,path,oval,glow}=global.District;
  const ink='#161426',black='#0c1120',fawn='#ffba4e',lemon='#ffe697',paper='#fff4d8';
  const mint='#74ffcf',burnt='#bf441f',red='#e84b38',teal='#207775',metal='#536877';
  const clamp=k=>min(1,max(0,k));
  const mix=(a,b,k)=>a+(b-a)*k;
  function rect(c,x,y,w,h,tone){c.fillStyle=tone;c.fillRect(x,y,w,h);}
  function box(c,x,y,w,h,tone,size=2){
    rect(c,x,y,w,h,tone);c.lineWidth=size;c.strokeStyle=ink;c.strokeRect(x,y,w,h);
  }
  function bar(c,x,y,u,v,col,w){
    line(c,x,y,u,v,ink,w+3);line(c,x,y,u,v,col,w);
  }
  function pin(c,x,y){
    oval(c,x,y,3.8,3.8,black);oval(c,x,y-.5,2.8,2.8,'#b7b2a1');
    line(c,x-1.6,y+.8,x+1.6,y-1.3,ink,.96);
  }
  function cross(c,x,y,k,col=paper){
    rect(c,x-2*k,y-6*k,4*k,12*k,col);rect(c,x-6*k,y-2*k,12*k,4*k,col);
  }
  function mark(c,x,y,med,lit){
    c.save();c.translate(x,y);
    const col=lit?mint:fawn;
    oval(c,0,0,17,17,black);oval(c,0,0,14.4,14.4,col);oval(c,0,0,12,12,ink);
    if(med)cross(c,0,0,1.3,col);
    else{
      oval(c,0,0,6.6,6.6,col);oval(c,0,0,5,5,ink);
      oval(c,0,0,2,2,col);
      for(let j=0;j<4;j++){line(c,7,0,10,0,col,1.68);c.rotate(PI*.5);}
    }
    c.restore();
  }
  function ik(a,b,l,m,side){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const d=max(.01,hypot(dx,dy)),u=dx/d,v=dy/d;
    const r=(d*d+l*l-m*m)/(2*d),h=side*sqrt(max(0,l*l-r*r));
    return [a[0]+u*r+h*v,a[1]+v*r-h*u];
  }
  function leg(c,far,k,hip,w){
    const phase=(w+(far ? .5 : 0))%1;
    const stand=phase<.55;
    const air=stand?0:sin(PI*(phase-.55)/.45);
    const step=stand?18-phase*36/.55:-18*cos(PI*(phase-.55)/.45);
    const x=mix(far?10:-12,step,k),y=-7-air*14*k;
    const top=[hip[0]+(far?4:-4),hip[1]];
    const [u,v]=ik(top,[x,y],25,25,1);
    const dark=far?'#1f2332':'#343847',light=far?'#343447':'#626175';
    bar(c,...top,u,v,dark,14);bar(c,u,v,x,y,dark,10.5);
    line(c,top[0]+3,top[1]+1.8,u+3,v,light,4.2);
    line(c,u+3,v,x+3,y,light,2.7);
    path(c,[u-6,v-3,u,v-6,u+7,v-2,u+6,v+4,u,v+5,u-6,v+3],
      far?'#352633':'#514044',ink,1.3);
    line(c,u-2,v-2,u+4,v-2,far?'#543e38':'#a47b52',2);
    c.save();c.translate(x,y);c.rotate(air*.61*k);
    path(c,[-6,-7,4,-8,6,-3,14,0,15,4,11,6,-7,6],far?'#362837':'#63372e',ink,2.6);
    path(c,[-6,-6,3,-7,6,0,3,-1,-5,1],far?'#201d2d':'#372233');
    line(c,4,-3,10,0,far?'#745044':'#d18a52',2.1);
    line(c,-6,4,13,4,black,2.6);
    if(!far)line(c,-2,2,9,2,'#ac6742',.98);
    c.restore();
  }
  // Shared silhouettes for the walk to the lift and the return trip.
  // Vehicle patients are not members of this roster.
  const outfits=[
    // hair, jacket, light, headgear, highlight, accessory
    ['#b2a79c','#7d3e2e','#d77537','#b74d24','#ffa732','lamp'],
    ['#9e4031','#177163','#60b59b','#247466','#86dbc1','tail'],
    ['#241f35','#255071','#66959d','#4b4d60','#758092','weld'],
    ['#442437','#a7392d','#eb7552','#d8be93','#fff6da','hood'],
    ['#876039','#38627b','#8bc2cd','#aa3a32','#ed6348','band'],
    ['#7c3a2f','#714930','#e0a542','#c08031','#fed256','cap'],
    ['#251c2a','#426759','#85ad77','#275555','#64abb0','radio'],
    ['#282037','#42425b','#957393','#7d2939','#d7504c','beret'],
    ['#e7cc88','#316b83','#73c6da','#354467','#6585bd','fleece'],
    ['#50302b','#425440','#9baf58','#445544','#7f965a','scarf']
  ];
  function head(c,x,y,u,t,k){
    const doc=u.medic,i=u.i;
    const fresh=i===2||i===7,skin=fresh?'#b36136':doc?'#eba66c':'#d38852';
    const light=fresh?'#ea9d5d':doc?'#ffe1a0':'#ffce87';
    const gear=u.saved!=null?outfits[i]:null,style=gear?.[5];
    const hair=gear?gear[0]:doc?'#342134':i%3===0?'#423038':'#473144';
    const blink=(t+i*.35)%3.87<.076;
    c.save();c.translate(x,y);c.rotate(.04*sin(8*t)*k+(u.target ? .08 : 0));
    if(style==='hood'||style==='fleece'||style==='scarf'){
      const shade=gear[1];
      path(c,[-22,-11,-13,-20,4,-21,-4,9,-11,21,-24,24,-20,15,-26,5],shade,ink,2.4);
      line(c,-21,0,-18,8,gear[2],3);
    }else if(doc){
      const shake=sin(u.walk*.079)*5*k;
      if(style==='radio'){
        oval(c,-19,-7,11,11,ink);oval(c,-19,-8,8,8,hair);
        line(c,-25,-7,-24,-10,'#90564b',2);
        bar(c,-17,0,-19,-20,metal,2);
      }else{
        path(c,[-15,-4,-27,-7,-31,2,-27,11+shake,-29,19+shake,-19,12,-16,3,-11,2],hair,ink,2.4);
        line(c,-26,1,-25,6+shake,'#824046',2.9);
        bar(c,-17,0,-18,-5,fawn,3);
      }
    }
    path(c,[-17,-9,-8,-17,12,-15,17,-6,16,1,20,6,16,7,14,15,8,19,-3,17,-12,11,-17,1],skin,ink,2.35);
    path(c,[2,-4,14,-4,16,2,19,5,14,6,12,14,7,16,1,13,-1,6],light);
    path(c,[-16,-12,5,-11,3,-6,-2,0,-4,3,-7,2,-8,12,-14,8,-17,12,-17,6,-21,7],hair,ink,1.76);
    oval(c,-8,5,4.4,5.3,ink);oval(c,-8,4.6,3.5,4.2,skin);
    line(c,-10,3,-7,5,'#87342d',1.45);
    if(!doc){
      if(style==='scarf'){
        path(c,[-7,6,6,10,19,7,15,19,-1,24,-12,16],'#726848',ink,2);
        line(c,-4,12,13,16,'#c7aa66',2.4);
      }else if(style!=='weld'){
        path(c,[-5,6,-1,10,7,12,15,9,15,16,10,20,4,20,-5,13],hair,ink,1.2);
        line(c,5,15,9,17,'#905949',1);line(c,-2,11,1,15,'#97614a',1);
      }
      path(c,[-4,-3,13,-5,16,-3,15,2,12,5,3,6,0,4],'#303544',ink,1.42);
      path(c,[2,-1,14,-3,12,2,5,3],u.target?'#b9fff4':style==='weld'?'#86e2ec':'#e5ac55');
      line(c,4,0,9,-1,paper,1.74);line(c,9,10,14,9,light,1.1);
    }else{
      oval(c,9,1,5.4,blink?1:4.7,ink);
      if(!blink){
        oval(c,9,1,4.45,3.7,paper);oval(c,11,1,2.8,3.6,'#31202c');oval(c,11,-.5,.9,1,paper);
      }
      line(c,4,-4,14,-3,ink,2.1);line(c,9,11,14,10,'#7f3333',1.54);
      line(c,0,5,4,4,'#c57452',1.13);
    }
    const crown=gear?gear[3]:doc?teal:burnt,top=gear?gear[4]:doc?'#69c6af':'#e67c34';
    if(style==='beret'||style==='band'){
      path(c,[-19,0,-26,-9,-18,-18,-2,-23,10,-20,16,-12,16,-5],crown,ink,2.4);
      path(c,[-22,-11,-12,-18,-1,-21,11,-17,-10,-11,-20,-6],top);
      bar(c,-17,-3,15,-7,style==='band'?crown:'#462732',3.3);
      if(!doc)path(c,[6,-16,11,-12,8,-8,3,-11],lemon,ink,1.2);
    }else{
      if(style==='fleece'){
        oval(c,-3,-23,7.5,7.5,ink);oval(c,-3,-23,5.5,5.5,paper);
      }
      path(c,[-18,1,-20,-9,-16,-17,-9,-21,3,-22,13,-17,17,-8,21,-7,23,-4,3,-5,-9,-3,-14,1],crown,ink,2.37);
      path(c,[-15,-14,-8,-19,1,-20,11,-16,14,-10,-1,-10,-14,-7],top);
      path(c,[-18,-6,12,-9,21,-7,24,-4,16,-4,6,-5,-18,-1],doc?'#ecddb7':'#613338',ink,1.32);
      line(c,-10,-17,-3,-19,doc?'#d7ffe8':lemon,1.78);
    }
    if(style==='weld'){
      path(c,[-8,-24,15,-30,20,-17,17,-10,-5,-9],metal,ink,2.34);
      path(c,[-4,-21,12,-24,14,-16,-2,-14],'#6fddda',ink,2.12);
      line(c,7,-22,4,-17,paper,1.4);
    }else if(style==='cap'){
      path(c,[-5,-7,15,-10,28,-7,29,-4,9,-5],top,ink,2);
      bar(c,-15,-5,-20,4,'#894431',5.7);
    }else if(doc)cross(c,3,-14,.68,style==='hood'?red:paper);
    else if(style!=='beret'){
      box(c,10,-16,10,8,'#3f4047',1.5);
      oval(c,17,-12,3,2.8,lemon);
      glow(c,17,-12,22,18,fawn,.44);
    }
    box(c,-16,-3,7,11,'#484b51',1.55);
    line(c,-13,4,-6,11,ink,1.65);line(c,-6,11,2,11,ink,1.56);
    c.restore();
  }
  function arm(c,a,b,doc,far,coat=null,wave=false){
    const j=ik(a,b,20.2,21.3,wave?1:-1);
    const color=far?'#483342':coat?coat[1]:doc?'#24736d':'#aa4526';
    bar(c,...a,...j,color,12);bar(c,...j,...b,far?'#382531':'#623532',10.2);
    if(!far){
      line(c,a[0]+3,a[1]+1,j[0]+2,j[1],coat?coat[2]:doc?'#69b69d':'#e68439',3.3);
      const q=mix(a[0],j[0],.47),r=mix(a[1],j[1],.47);
      line(c,q-4,r-1,q+3,r+2,lemon,3.8);
      line(c,j[0]+2,j[1],b[0]+3,b[1],doc?'#e1ac74':'#b26c48',3);
    }
    if(wave){
      const x=b[0],y=b[1];
      for(let d=-1;d<=1;d++)bar(c,x+3*d,y-2,x+4.4*d,y-10+abs(d)*1.6,'#a26a4f',2.55);
      bar(c,x+3,y,x+8,y-5,'#c78c66',2.85);
    }
    oval(c,...b,6.8,6.4,ink);oval(c,b[0],b[1]-.58,5.2,4.76,'#4a3e45');
    line(c,b[0]-2,b[1]-3,b[0]+3,b[1]-2,'#90735a',1.45);
  }
  function passenger(c,e,u,x,y){
    const t=e.time;
    const k=u.blend,doc=u.medic;
    const w=(u.walk/132)%1,bob=cos(4*PI*w),beat=sin(2*PI*w);
    const salute=u.phase==='call'||u.phase==='waiting';
    const hip=[2*k,-52+4*k-3.1*k*bob+22*u.duck];
    const y0=hip[1]+.86*sin(t*4.22)*(1-k);
    const aim=!doc&&u.saved&&u.lift>=1;
    const toss=doc&&u.supply?sin(PI*clamp((t-u.supply.at+.105)/.42)):0;
    const rifle=aim?global.LiftCrew.socket(e,u):null;
    const recoil=rifle?.kick||0;
    const lean=8*k+11*u.duck+3-4*recoil;
    const q=hip[0]+lean,h=y0-34+4*u.duck;
    const outfit=outfits[u.i],skin=outfit[1],top=outfit[2];
    const vest=u.i===3?'#81292d':u.i===8?'#d9e7da':u.i===5?'#744131':
      u.i===2?'#38364b':u.i===9?'#5c6443':doc?'#e3dbb3':'#4c4540';
    const far=[q+7,h+5],near=[q-8,h+5];
    const pitch=rifle?.tilt||0;
    c.save();c.translate(x,y);c.scale(u.dir,1);
    leg(c,true,k,hip,w);
    const farWrist=aim?[q+35*cos(pitch),h+4+36*sin(pitch)]:
      [q+17-14*k*beat+toss*14,h+28-11*k+toss*(-35)];
    arm(c,far,farWrist,doc,true);
    if(!doc&&!aim){
      bar(c,q-24,h-31,q-13,h+23,metal,4);
      bar(c,q-22,h-15,q-9,h+38,'#5b3325',8);
      box(c,q-31,h-11,6,16,'#3b3e4f',1.5);
    }
    box(c,q-26,h+7,17,29,'#462c2c',2.2);
    box(c,q-27,h+12,15,12,doc?'#9e302d':'#946336');
    if(doc)cross(c,q-19,h+18,.65);
    leg(c,false,k,hip,w);
    path(c,[q-16,h,q-2,h-5,q+12,h-2,q+17,h+12,hip[0]+14,y0-4,hip[0]+17,y0+2,hip[0]-15,y0+2,q-19,h+12],skin,ink,2.4);
    path(c,[q-1,h-3,q+9,h-3,q+15,h+9,q+12,h+24,q-1,h+21],top);
    path(c,[q-9,h+1,q+12,h+1,q+16,h+6,q+13,h+25,hip[0]+13,y0-3,hip[0]-7,y0-2,q-12,h+12],vest,ink,1.8);
    line(c,q-6,h+5,hip[0]+8,y0-7,black,4.48);
    line(c,q-6,h+5,hip[0]+8,y0-7,doc?'#df6644':'#9c7248',2.73);
    box(c,q+5,h+5,10,12,doc?red:'#37333c',1.5);
    if(doc)cross(c,q+10,h+11,.63);
    else for(let j=0;j<3;j++)line(c,q+7+j*3,h+8,q+6+j*3,h+16,'#bc9666',1.72);
    bar(c,hip[0]-12,y0-3,hip[0]+13,y0-4,'#46303a',5.7);
    box(c,hip[0],y0-7,7,6,'#a98553',1.37);
    if(u.i===5||u.i===9||u.i===4){
      const cloth=u.i===9?'#b59d57':u.i===4?'#e65348':'#78523e';
      const flap=sin(t*8)*3+3*k;
      path(c,[q-6,h-2,q-19,h+8,q-37,h+7+flap,q-31,h+3+flap,q-38,h-1+flap,q-22,h-4],cloth,ink,2);
    }
    head(c,q+4,h-16,u,t,k);
    if(aim){
      c.save();c.translate(q+3-recoil*6,h-2);c.rotate(pitch);
      bar(c,35,0,65,0,'#616173',3.6);
      box(c,56,-4,9,7,'#322e35',1.33);
      path(c,[-8,-5,37,-5,44,-2,42,3,14,4,0,5,-10,8],'#8c452e',ink,2.4);
      box(c,7,-5,30,7,'#293841',1.57);
      line(c,11,-4,36,-4,'#8e928e',1.4);
      bar(c,11,-8,26,-8,metal,3.55);
      line(c,25,-10,26,-6,'#b4ffff',2.12);
      if(recoil>.52)glow(c,69,0,99,66,fawn,.95);
      c.restore();
    }
    const a=salute?sin(t*6.7):0;
    const nearWrist=aim?[q+13*cos(pitch),h+1+11*sin(pitch)]:
      salute?[q-31+7*a,h-22-3*a]:
      [q-2+21*k*beat+20*u.duck,h+31-14*k-20*u.duck];
    arm(c,near,nearWrist,doc,false,outfit,salute);
    c.restore();
  }
  function deck(c,e,u){
    const x=u.carX,y=e.groundY-u.carY-7;
    const on=u.saved;
    if(x<e.cameraX-182||x>e.cameraX+e.viewWidth+182)return;
    const scale=global.LiftCrew.scale(e,u);
    const f=global.VanFrame.forProp(e,x,scale,0,(9-u.carY)/scale);
    const markLight=on?mint:u.able?fawn:'#698389';
    const cableSkew=.041*u.cv;
    c.save();c.translate(x,y);
    oval(c,0,7+u.carY,88,10,on?'#06111f47':'#06111f85');
    c.scale(scale,scale);
    for(const dir of [-1,1]){
      const ax=dir*59;
      bar(c,ax,-167,ax+cableSkew,-e.groundY,metal,2.1);
      line(c,ax-.8,-164,ax-1.6+cableSkew,-e.groundY,'#d3c09d',.78);
      box(c,ax-7,-180,14,20,'#354253',2.4);
      pin(c,ax,-172);
      const far=f.point(ax,-159,57);
      const foot=f.point(ax,0,57);
      bar(c,...foot,...far,'#232e3b',5.81);
      bar(c,ax,-157,...far,'#4c5859',5.2);
    }
    const a=f.point(-60,-159,58),b=f.point(60,0,58);
    box(c,a[0],a[1],b[0]-a[0],b[1]-a[1],'#1017269a');
    for(let i=0;i<8;i++){
      const n=-56+i*16;
      f.stroke(c,n,-157,n,0,57,57,'#101722c0',3.3);
      if(i<7)f.stroke(c,n+1,-157,n+1,-33,56,56,'#66718099',1);
    }
    f.stroke(c,-60,-34,60,-34,57,57,'#263444',8);
    f.stroke(c,-60,-33,60,-33,57,57,metal,3);
    f.box(c,-74,-6,74,14,0,71,'#657484','#233441');
    f.box(c,-73,-166,73,-150,0,69,'#7d888c','#313442');
    for(const a of [-60,-44,-28,-12,4,20,36,52]){
      f.stroke(c,a,-166,a,-166,2,68,'#435567',3);
      f.stroke(c,a+1,-166,a+1,-166,2,68,'#b4b1a2',1);
      f.stroke(c,a,-6,a,-6,2,68,'#404a53',1.8);
    }
    f.stroke(c,-70,-166,70,-166,65,65,'#dabb80',2);
    f.stroke(c,-70,-166,70,-166,7,7,'#2d3340',3.3);
    box(c,-73,-167,146,17,'#414857',2.7);
    box(c,-74,-7,148,19,'#303a4b',2.6);
    rect(c,-71,-165,142,3,'#b1aa8d');
    rect(c,-70,-154,140,4,'#1f2636');
    box(c,24,-163,29,9,'#213143',1.19);
    for(let i=0;i<6;i++)line(c,26+4*i,-156,29+4*i,-161,on?'#b68b53':'#646874',1.78);
    rect(c,-42,-150,82,3,'#c7c394');
    glow(c,0,-139,142,94,markLight,.18);
    if(u.able||on)glow(c,0,-16,151,35,markLight,.29);
    for(const x of [-66,65]){
      line(c,x,-32,x,-77,'#0e1a29',2.5);
      line(c,x,-31,x,-40,'#d0b998',1.3);
    }
    rect(c,-71,-5,141,3,'#acb8b2');
    for(let j=0;j<9;j++){
      const v=-71+j*15;
      path(c,[v,7,v+5,0,v+15,0,v+10,7],markLight);
    }
    for(const dir of [-1,1]){
      const a=dir*59;
      box(c,a-6,-152,12,146,'#414658',2.1);
      rect(c,a-4,-150,3,140,'#84909b');
      box(c,a-7,-137,14,22,'#1c2433',2);
      for(let j=0;j<3;j++)rect(c,a-4,-133+j*6,8,3,markLight);
      pin(c,a,-144);pin(c,a,-18);
      pin(c,dir*68,-158);
      glow(c,a,-128,39,41,markLight,.48+.27*sin(e.time*7));
    }
    mark(c,0,-160,u.medic,on);
    if(u.able&&!on){
      const offset=sin(e.time*5.7)*6;
      for(let i=-1;i<=1;i++){
        const a=i*25,b=-21+offset;
        path(c,[a-10,b-9,a,b-16,a+10,b-9,a+10,b-3,a,b-10,a-10,b-3],fawn,ink,1.51);
      }
    }
    if(on){
      passenger(c,e,u,0,-9);
      const drop=clamp((e.time-u.safeAt)/.32);
      for(const row of [-40,-19]){
        const v=drop*row-6;
        bar(c,-58,v,58,v,'#aa592b',3.6);
        line(c,-58,v-1,58,v-1,lemon,1.1);
      }
      for(const a of [-31,32])bar(c,a,-41*drop-5,a,0,'#334349',3.2);
      for(let i=0;i<3;i++)rect(c,-44+i*9,-163,5,8,i<u.boxes?mint:ink);
    }
    c.restore();
  }
  function draw(c,e,u){
    if(u.left)return;
    c.save();c.lineJoin=c.lineCap='round';
    deck(c,e,u);
    if(!u.saved&&e.onRoad&&u.x>e.cameraX-148&&u.x<e.cameraX+e.viewWidth+165){
      const y=e.groundY-13;
      oval(c,u.x,y,43,6,'#0108148f');oval(c,u.x-1,y,29,4,'#0d0a1697');
      passenger(c,e,u,u.x,y);
      const markY=y-165+sin(e.time*5)*3+u.duck*21;
      mark(c,u.x,markY,u.medic,false);
      glow(c,u.x,markY,54,49,fawn,.31);
      if(u.able){
        const x=u.x-27-sin(e.time*6)*4;
        for(let i=0;i<2;i++){
          const a=x-i*17;
          path(c,[a,markY-9,a-9,markY,a,markY+9,a-8,markY+9,a-17,markY,a-8,markY-9],fawn,ink,1.83);
        }
      }
    }
    c.restore();
  }
  function front(c,e,u){
    if(u.left||!u.saved)return;
    const t=e.time,g=e.groundY;
    c.save();c.translate(0,g);c.lineJoin=c.lineCap='round';
    const a=u.supply;
    if(a){
      const k=clamp((t-a.at)/.79);
      oval(c,a.x,-2,19,4,'#02091692');
      glow(c,a.x,a.y,78,62,mint,.51);
      c.save();c.translate(a.x,a.y);c.rotate(-PI*2*k);
      box(c,-7,-15,14,6,'#505363',2);
      box(c,-15,-11,30,22,red,2);
      rect(c,-13,-10,26,3,'#ffb276');
      cross(c,0,0,1.08);c.restore();
    }
    const b=u.fire;
    if(b&&t-b.at<.158){
      const w=1-clamp((t-b.at)/.158);
      c.globalAlpha=w;
      line(c,b.from,b.h,b.x,b.y,'#32fddb96',9*w);
      line(c,b.from,b.h,b.x,b.y,'#fff6ca',2.7*w);
      glow(c,b.x,b.y,70,83,mint,.65*w);
    }else if(u.target){
      const k=clamp((t-u.aimAt)/.37);
      const {x,y}=global.LiftCrew.socket(e,u);
      c.globalAlpha=.6+k*.4;
      line(c,x,y,u.tx,u.ty,'#7fffe5ab',1.33);
      c.strokeStyle=mint;c.lineWidth=1.67;
      c.beginPath();c.arc(u.tx,u.ty,26-18*k,-1.571,-1.571+2*PI*k);c.stroke();
    }
    c.restore();
  }
  global.LiftPass={draw,front,head,arm,passenger,mark};
})(window);
