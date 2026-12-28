// Checkpoints share the road camera. The two edges of every steel panel
// project separately, including when Alex walks back past a cleared post.
(function(global){
  'use strict';
  const ink='#0e111e',gold='#e3a042',steel='#454957';
  const clamp=k=>Math.min(1,Math.max(0,k));
  const ease=t=>t*t*(3-2*t);
  const sin=Math.sin,tau=Math.PI*2;
  const fx=()=>global.CombatSignals;
  function poly(c,fill,a,stroke=1.85){
    c.fillStyle=fill;c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.closePath();c.fill();
    if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.stroke();}
  }
  // A thin layer of scuffed enamel. Bake pits and small hand-drawn scratches
  // once, then clip to the painted plates rather than tinting the actors.
  let patina;
  function worn(c,x,y,w,h){
    if(!patina){
      patina=document.createElement('canvas');
      patina.width=466;patina.height=302;
      const p=patina.getContext('2d');
      const light=p.createLinearGradient(51,0,126,302);
      light.addColorStop(0,'#ffb97833');light.addColorStop(.21,'#adcec517');
      light.addColorStop(.44,'#391e3015');light.addColorStop(1,'#04081980');
      p.fillStyle=light;p.fillRect(0,0,466,302);
      let seed=7193;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=0;j<3900;j++){
        const sx=rand()*466,sy=rand()*302;
        p.fillStyle=j%4?'#02071722':'#f1dab62b';
        p.fillRect(sx,sy,1+rand()*2,1.3);
        if(j>177)continue;
        if(j%3){
          const col=j%2?'#0205164b':'#eab26a52';
          line(p,sx,sy,sx+3+rand()*15,sy-rand()*5,col,.7+rand()*.95);
        }else{
          const stain=p.createLinearGradient(0,sy,0,sy+43);
          stain.addColorStop(0,'#100d2850');stain.addColorStop(1,'#1c081000');
          p.fillStyle=stain;p.fillRect(sx,sy,1+rand()*7,44);
        }
      }
    }
    c.drawImage(patina,x,y,w,h);
  }
  function line(c,x,y,u,v,col,size=2){
    c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function rivet(c,x,y){
    c.fillStyle=ink;c.fillRect(x-2.5,y-2.5,5,5);
    c.fillStyle='#a5a9a7';c.fillRect(x-1,y-2,2.1,2.3);
  }
  function label(c,x,y,size,text,col='#ede1af'){
    c.fillStyle=col;c.textAlign='center';c.font='900 '+size+'px Golos, sans-serif';c.fillText(text,x,y);
  }
  function beam(c,x,y,w,h,top=steel,lip='#777c81'){
    c.fillStyle=ink;c.fillRect(x,y,w,h);
    c.fillStyle=top;c.fillRect(x+2,y+2,w-4,h-4);
    c.fillStyle=lip;c.fillRect(x+2,y+2,w-4,2);
  }
  function stripes(c,x,y,w,h,col=gold){
    c.fillStyle=ink;c.fillRect(x,y,w,h);
    for(let i=4;i<w-19;i+=22)
      poly(c,col,[x+i,y+h-1,x+i+8,y+1,x+i+19,y+1,x+i+11,y+h-1],0);
  }
  function blink(c,x,y,col,lum,r=6){
    c.fillStyle=ink;c.fillRect(x-r-2,y-r*.62-2,2*r+4,r*1.24+4);
    c.fillStyle=col;c.fillRect(x-r,y-r*.62,2*r,r*1.24);
    c.save();c.globalCompositeOperation='lighter';
    fx().glow(c,x,y,15*r,10*r,col,lum*.72);
    c.globalAlpha=lum;c.fillStyle='#fffcc7';c.fillRect(x-r*.73,y-r*.46,r*1.46,r*.44);
    c.restore();
  }
  function shade(c,x,y,w,h){
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),x-w/2,y-h/2,w,h);
  }
  function down(b,t){
    return b.openedAt==null?0:ease(clamp((t-b.openedAt)/.39));
  }
  function color(b){
    return b.openedAt!=null?'#46e9ad':b.kind==='gantry'?'#abc835':b.kind==='laser'?'#ff3650':'#ff6237';
  }

  // The posts pivot into separate sockets across Z. Every strip retains
  // its near and far edge, and the tops follow the hydraulic piston.
  function barrier(c,e,b){
    const t=e.time;
    const red=color(b);
    const top=b.kind==='laser'?'#444560':b.kind==='gantry'?'#545733':steel;
    const x=b.x, y=e.groundY, cx=e.cameraX+e.viewWidth*.5;
    const length=b.kind==='column'?35:57;
    const q=down(b,t);
    c.save();c.translate(x,y);
    shade(c,4,-7,125,44);
    for(let j=0;j<3;j++){
      const rear=-97+39*j, front=rear+32, near=1080/(1080-front),far=1080/(1080-rear);
      const ox=(x-cx)*(near-1),dx=(x-cx)*(far-1)-ox;
      const wide=21*near,tail=19*far;
      const h=5+length*(1-ease(clamp(q*1.46-j*.22)));
      const base=front*.345*near, edge=base-h*near, rim=far*(.345*rear-h);
      c.save();c.translate(ox,0);
      poly(c,'#373849',[-wide-6,base+2,dx-tail-6,rim+h*far,dx+tail+6,rim+h*far,wide+6,base+2],2);
      const side=dx>0?1:-1;
      poly(c,'#202433',[side*wide,base,side*wide,edge,dx+side*tail,rim,dx+side*tail,rim+h*far]);
      beam(c,-wide,edge,wide*2,base-edge,top);
      if(h>26){
        stripes(c,-wide+3,edge+7,2*wide-6,16,b.kind==='laser'?'#e37477':gold);
        rivet(c,-wide+6,base-8);rivet(c,wide-6,base-8);
        if(h>39)blink(c,0,edge+31,red,.41+.24*sin(t*8+j),5);
      }
      poly(c,'#77716a',[-wide,edge,dx-tail,rim,dx+tail,rim,wide,edge],1.6);
      line(c,dx-tail+2,rim+1,dx+tail-2,rim+1,'#cab593',1.8);
      line(c,-wide+4,edge-2,wide-4,edge-2,red,2.8);
      c.restore();
    }
    if(q<1){
      // Three narrow tell-tales fill as the squad gives ground.
      const k=ease(clamp(b.count/b.total));
      c.fillStyle=ink;c.fillRect(-18,-24*(1-q)-3,36,5);
      c.fillStyle='#ffb860';c.fillRect(-16,-24*(1-q)-2,32*k,2);
    }
    const age=t-b.pulse;
    fx().glow(c,1,7,100,24,red,.34+clamp(1-age*4)*.36);
    if(b.openedAt!=null&&t-b.openedAt<1.6){
      const k=clamp(1-(t-b.openedAt)/1.6);
      c.globalAlpha=.91*k;
      for(let j=0;j<3;j++){
        const a=53+29*j+18*sin(t*8);
        poly(c,'#b3ffdb',[a,-9,a+11,-9,a+22,-1,a+12,7,a,7,a+9,-1],1.2);
      }
    }
    c.restore();
  }
  function gantry(c,e,b){
    const t=e.time,red=color(b);
    const x=b.x+269;
    c.save();c.translate(x,e.groundY);
    shade(c,6,-21,387,38);
    // Stiffeners and a fouled service pipe behind the maintenance ledge.
    for(const k of [-1,1]){
      const dx=141*k;
      beam(c,dx-23,-236,43,222,'#43444b','#858488');
      beam(c,dx-31,-49,62,34,'#3f3841');
      c.fillStyle='#252331';c.fillRect(dx-13,-225,19,165);
      for(let i=0;i<5;i++)rivet(c,dx+15,-207+i*36);
      line(c,dx,-53,-dx,-154,'#111122',12);
      line(c,dx,-53,-dx,-154,'#555569',5);
    }
    for(const y of [-81,-102]){
      line(c,-181,y,201,y,ink,18);
      line(c,-181,y,201,y,'#555047',13);
      line(c,-181,y-3,201,y-3,'#99906b',3);
      for(let i=-175;i<200;i+=85)beam(c,i,y-11,13,22);
    }
    for(const side of [-1,1]){
      const x=side*140;
      for(let i=0;i<5;i++){
        const y=-185-i*16;
        line(c,x-12,y,x+8,y,ink,4);
        line(c,x-12,y-2,x+7,y-2,'#848790',1.25);
      }
      worn(c,x-21,-230,43,199);
    }
    const green=b.openedAt==null;
    const yu=green?'#69742f':'#31443b';
    beam(c,-85,-145,157,92,yu,'#97975a');
    for(let i=0;i<3;i++)beam(c,-77+i*60,-146,11,94,'#57504c');
    for(let i=0;i<2;i++)blink(c,i*60-42,-115,red,.69+.26*sin(t*12),14);
    beam(c,-188,-155,385,29,'#3c3a41');
    stripes(c,-178,-149,366,16,'#ba9a4f');
    for(const dx of [-144,144]){
      beam(c,dx-25,-256,50,37,'#454950');
      blink(c,dx,-239,red,.53+.3*sin(t*6+dx),12);
      line(c,dx,-274,dx-7,-323,ink,2);
    }
    if(green)for(let i=0;i<6;i++){
      const k=(t*.83+i*.618)%1,dx=77*i%302-133;
      const y=-135+k*k*106;
      fx().glow(c,dx,y,20,24,'#adf22a',.51);
      fx().streak(c,dx,-13+y,dx,y,2,'#acdd39');
    }
    worn(c,-186,-153,380,24);
    worn(c,-78,-119,148,65);
    const a=clamp(1-(t-b.vent)*1.12);
    if(a>0){
      c.globalCompositeOperation='lighter';
      fx().glow(c,-57,-129,282,231,'#acdc36',a*.8);
      for(let i=0;i<12;i++){
        const u=(i*.775+1-a)%1;
        fx().streak(c,-32-96*u,-164+107*u,-38-126*u,-172+128*u,3,'#cfff74');
      }
    }
    c.restore();
  }
  function riot(c,e,b){
    const t=e.time,q=down(b,t);
    c.save();c.translate(b.x+225,e.groundY-13);
    shade(c,0,0,462,41);
    // Two halves of a barred lift. Close behind the last shield guard.
    const slide=ease(clamp((t-(b.start??Infinity)+.22)*2.1))*(1-q);
    poly(c,'#111725',[-202,-17,-202,-251,193,-251,193,-9,162,4,-180,5]);
    // Receding cell corridor, distant lamps and the second fence behind it.
    for(let i=0;i<4;i++){
      const left=-180+i*28,top=-241+i*19;
      line(c,left,top,-left,top,'#090d18',9);
      line(c,left,top,left*.94,-13,'#212538',14-i);
      line(c,-left,top,-left*.94,-13,'#373244',14-i);
      line(c,left+4,top,-left-4,top,'#554c54',3);
      if(i)blink(c,77-27*i,top+5,'#ff8042',.45-i*.07,9-i);
    }
    for(let j=0;j<14;j++){
      const x=j*14-91;
      line(c,x,-173,x,-62,'#393139',4);
      line(c,x-1,-173,x-1,-62,'#675656',.9);
    }
    poly(c,'#222436',[-95,-62,95,-62,192,-19,-190,-19],0);
    for(let j=0;j<5;j++)line(c,-96-j*17,-62+j*8,96+j*17,-62+j*8,ink,2);
    for(let j=0;j<3;j++){
      const u=(t*.13+j*.618)%1,dx=32+j*44+sin(t*3+j)*3;
      const y=-118+sin(t*2+j)*6;
      c.globalAlpha=.72+.21*sin(u*6);
      c.fillStyle=ink;c.beginPath();c.arc(dx,y,16,0,tau);c.fill();
      beam(c,dx-15,y+12,26,47,'#181724',ink);
      fx().glow(c,dx-6,y,22,22,'#f96132',.62);
      line(c,dx-12,y,dx-8,y+1,'#ffdc7f');
      line(c,dx-5,y+1,dx-2,y,'#ffdc7f');
    }
    c.globalAlpha=1;
    beam(c,-208,-256,407,27,'#403d47');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const x=172;
      beam(c,x,-246,34,242);
      beam(c,x-6,-56,46,57,'#5b5050');
      stripes(c,x-3,-43,40,21);
      for(let i=0;i<5;i++)rivet(c,x+17,-217+31*i);
      c.save();
      c.beginPath();c.rect(-1,-238,174,217);c.clip();c.translate(slide*149,0);
      for(let j=2;j<172;j+=22){
        beam(c,j,-231,12,212,'#514e59');
        c.fillStyle='#77757e';c.fillRect(j+2,-229,2,204);
      }
      beam(c,0,-118,181,14);
      beam(c,-5,-236,18,221);
      c.restore();
      poly(c,'#363645',[164,-226,174,-238,174,-47,164,-22]);
      for(let j=0;j<4;j++)beam(c,176,-211+j*43,22,9,'#303041');
      blink(c,179,-243,color(b),.75,10);
      c.restore();
    }
    worn(c,-203,-245,407,231);
    if(!q){
      const x=sin(t*1.96)*113;
      const grad=c.createLinearGradient(0,-242,0,-32);
      grad.addColorStop(0,'#ffd89169');grad.addColorStop(.59,'#ffe9a12a');grad.addColorStop(1,'#ffc54900');
      c.save();c.globalCompositeOperation='lighter';
      poly(c,grad,[-42,-242,-23,-242,x+172,-5,x-157,-3],0);
      fx().glow(c,x,-19,334,47,'#ffe796',.29);c.restore();
    }
    beam(c,-74,-269,148,42,'#2c303a');
    rivet(c,-63,-248);rivet(c,63,-248);
    label(c,0,-239,24,b.index?'B–04':'B–03');
    const pivot=sin(t*1.96);
    c.save();c.translate(-32,-229);c.rotate(-.07-pivot*.4);
    beam(c,-16,-7,31,20,'#515159');
    line(c,-10,11,10,11,'#ffdfaa',4);
    c.restore();
    beam(c,-191,-26,382,32,'#252531');stripes(c,-180,-19,360,16);
    c.fillStyle=ink;c.beginPath();c.ellipse(0,8,183,12,0,0,tau);c.fill();
    c.restore();
  }
  function cargo(c,e,b){
    c.save();c.translate(b.x+270,e.groundY-20);
    const t=e.time;
    const open=clamp((t-(b.start??Infinity))/.58)*(1-down(b,t));
    shade(c,0,0,539,53);
    poly(c,'#392330',[-211,-167,-174,-195,207,-195,182,-167]);
    poly(c,'#3a1c24',[182,-167,207,-195,207,-34,182,-5]);
    beam(c,-211,-169,395,164,'#853b30','#af5540');
    for(let i=0;i<17;i++){
      const x=-201+22*i;
      beam(c,x,-160,15,144,'#61262a','#b65739');
      line(c,x+4,-156,x+4,-19,'#9b4b38',2);
    }
    beam(c,-202,-162,176,154,'#141521','#763226');
    for(let j=0;j<3;j++){
      const x=-197+j*13,y=-151+j*12;
      line(c,x,y,-27-j*9,y,'#37212f',4);
      line(c,x+3,y,x+3,-15,'#312531',6);
      const dx=x+27+j*34,dy=-59+4*sin(3*t+j);
      for(const eye of [-1,1]){
        fx().glow(c,dx+eye*6,dy,27,19,'#ff6132',.49+.26*sin(t*4+j));
        line(c,dx+eye*4,dy,dx+eye*9,dy-2,'#ffdb68',2);
      }
    }
    c.save();c.beginPath();c.rect(-200,-160,300,155);c.clip();
    c.translate(159*ease(open),0);
    beam(c,-201,-160,174,153,'#744135','#be6841');
    for(let j=0;j<7;j++){
      const x=-195+j*24;
      line(c,x,-149,x,-18,'#4e2e33',4);
      line(c,x+4,-149,x+4,-18,'#a55b39',2);
    }
    for(let i=-177;i< -20;i+=96){
      beam(c,i,-155,14,146,'#8e8580');
      beam(c,i-5,-86,23,17);
      rivet(c,i+4,-80);
    }
    c.restore();
    beam(c,83,-143,80,40,'#563535');label(c,123,-115,19,b.index?'C–08':'C–02');
    stripes(c,58,-26,116,14,'#dc9c53');
    worn(c,-210,-167,398,163);
    line(c,-208,-166,179,-166,'#e69060',1.4);
    for(let j=0;j<4;j++){
      const x=-187+j*113;
      rivet(c,x,-162);rivet(c,x,-12);
    }
    for(const x of [-192,163])blink(c,x,-174,color(b),.47+.31*sin(t*8),8);
    c.restore();
    const a=b.fall;
    if(!a)return;
    const dt=t-a.at;
    const u=clamp(1+dt/1.13), warn=dt<0;
    const arm=e.journey?.ferry;
    const h=warn?(arm?256:380)*(1-u*u):dt<.32?Math.abs(sin(dt*18))*23*Math.exp(-dt*12):465*ease(clamp((dt-.32)/.64));
    if(arm&&h>277)return;
    const dx=17*(1-u)*sin(6*t);
    if(warn)fx().ground(c,a.x,e.groundY+6,110,u,t);
    c.save();c.translate(a.x+dx,e.groundY-9-h);
    c.rotate(-.07*(1-u)*sin(6*t));
    for(const side of [-1,1]){
      line(c,side*68,-105,0,-179,ink,6);
      line(c,side*68,-105,0,-179,'#ab865a',2);
      line(c,side*6,-176,side*8,arm?h-443:-870,ink,4);
    }
    beam(c,-18,-195,36,33,'#87552c');rivet(c,0,-180);
    poly(c,'#4c3738',[91,-105,111,-115,111,-16,91,0]);
    poly(c,'#ac7a4e',[-100,-105,-82,-115,111,-115,91,-105]);
    beam(c,-100,-105,191,105,'#83522c','#bc8448');
    for(let i=0;i<9;i++)beam(c,-93+20*i,-97,11,90,'#6d4532');
    stripes(c,-96,-24,182,21,'#ecad38');
    beam(c,-29,-94,56,52,'#d5952f');label(c,-1,-53,43,'!',ink);
    worn(c,-99,-102,187,102);
    for(const x of [-78,69])blink(c,x,-85,'#ff453b',.58+.35*sin(t*22),6);
    c.restore();
  }
  function laser(c,e,b){
    const t=e.time,hot=color(b);
    const pulse=b.armed?clamp(1-(b.fire-t)/1.17):0;
    c.save();c.translate(b.x+117,e.groundY);
    shade(c,5,-11,254,39);
    for(const k of [-1,1]){
      const x=64*k;
      beam(c,x-16,-276,35,259,'#232a3d');
      beam(c,x-22,-63,46,53,'#392e40');
      for(let j=0;j<6;j++){
        const y=-246+j*34;
        beam(c,x-12,y,27,19,'#443347');
        blink(c,x,y+9,hot,.23+.24*sin(t*6+j)+pulse*.52,6);
      }
    }
    for(const s of [-1,1]){
      const x=64*s;
      worn(c,x-16,-264,33,241);
      for(let j=0;j<3;j++)rivet(c,x,-215+j*83);
      c.lineWidth=7;c.strokeStyle=ink;c.beginPath();
      c.moveTo(x,-223);c.quadraticCurveTo(x*2,-173,x,-121);c.stroke();
      c.lineWidth=2;c.strokeStyle='#606073';c.stroke();
    }
    beam(c,-89,-281,179,40,'#3e4255');
    worn(c,-85,-278,172,36);rivet(c,-78,-261);rivet(c,78,-261);
    label(c,4,-254,22,'Ω – 0'+(b.index+1));
    const slide=1-down(b,t);
    if(slide){
      c.save();c.globalCompositeOperation='lighter';
      for(let i=0;i<9;i++){
        const y=-28-i*24;
        c.globalAlpha=slide*(.72+.2*sin(t*9+i));
        line(c,-50,y,50,y,hot,5);
        fx().glow(c,0,y,151,35,hot,.57);
      }
      c.restore();
    }
    beam(c,-128,-151,112,94,'#282535');
    for(let i=0;i<4;i++)beam(c,-124+21*i,-147,13,87,'#5a5766');
    worn(c,-127,-150,110,93);
    poly(c,'#28232f',[-144,-101,-106,-136,-74,-102,-106,-70]);
    for(let j=0;j<3;j++){
      c.strokeStyle=['#7f777e',ink,hot][j];c.lineWidth=4-j;
      c.beginPath();c.arc(-111,-101,24-j*5,0,tau);c.stroke();
    }
    blink(c,-117,-101,hot,.44+pulse*.5,10+pulse*5);
    c.restore();
    if(b.armed&&b.openedAt==null){
      const end=b.stopX??b.x-795;
      const wide=b.x-end;
      fx().ground(c,b.x-wide*.5,e.groundY+8,wide*.5,pulse,t);
      if(b.stopX!=null){
        const y=e.groundY,safe=e.player.x<end;
        const col=safe?'#6bffc4':'#fff895';
        c.save();c.lineJoin='round';
        line(c,end,y-32,end,y+23,ink,8);
        line(c,end,y-31,end,y+22,col,4.2);
        for(let i=0;i<3;i++){
          const x=end-16-i*22-(t*32)%22;
          line(c,x,y-4,x-11,y+7,ink,7);line(c,x-11,y+7,x,y+18,ink,7);
          line(c,x,y-4,x-11,y+7,col,3);line(c,x-11,y+7,x,y+18,col,3);
        }
        fx().glow(c,end,y-6,97,46,col,.36);c.restore();
      }
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha=.35+.44*pulse;
      line(c,b.x,e.groundY-102,end,e.groundY-102,hot,1+pulse*2);
      for(let i=1;i<13;i++){
        const x=b.x-wide/13*(i-pulse);
        fx().streak(c,Math.max(end,x-26),e.groundY-102,x,e.groundY-102,2.1,'#ff7249');
      }
      c.restore();
    }
  }

  function draw(c,e,l,r){
    const route=e.route.posts;
    c.save();c.lineJoin='round';
    if(route.vehicle && route.vehicle.x+600>l&&route.vehicle.x<r)global.PostVehicles.column(c,e,route.vehicle);
    for(const b of route.posts){
      if(b.x+645<l||b.x-790>r)continue;
      if(b.kind==='patrol')global.PostVehicles.patrol(c,e,b);
      else if(b.kind==='gantry')gantry(c,e,b);
      else if(b.kind==='riot')riot(c,e,b);
      else if(b.kind==='cargo')cargo(c,e,b);
      else if(b.kind==='laser')laser(c,e,b);
      barrier(c,e,b);
    }
    c.restore();
  }
  function front(c,e){
    const t=e.time;
    const route=e.route.posts;
    const b=route.current;
    if(b && b.kind!=='patrol' && b.kind!=='laser'){
      c.save();c.globalCompositeOperation='lighter';
      for(const z of e.zombies){
        if(z.post!==b||!z.postGuard||z._scoredAtPost||z._dead||t-z.postBorn<.1)continue;
        const span=z.type==='hound_z'?58:40;
        const k=.48+.16*sin(t*9+z.phaseOffset);
        c.globalAlpha=k;
        fx().glow(c,z.x,z.y+6,span*3,20,color(b),.53);
        for(const s of [-1,1]){
          const x=z.x+s*span;
          fx().streak(c,x+s*11,z.y-6,x,z.y+4,2.7,'#ffda56');
        }
      }
      c.restore();
    }
    if(route.kind!=='laser')return;
    for(const gate of route.posts){
      const age=t-gate.beamAt;
      if(age>.28)continue;
      const k=1-age/.28, y=e.groundY-102;
      const bounce=gate.echo===gate.beamAt;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=k;
      const x1=gate.x, x2=bounce?gate.reflectX:(gate.stopX??x1-795);
      line(c,x1,y,x2,y,'#ff4726',17*k);
      line(c,x1,y,x2,y,'#fff1c8',6*k);
      if(bounce){
        const x3=x2+680;
        line(c,x2,y,x3,y-28,'#5de4ff',23*k);
        line(c,x2,y,x3,y-28,'#e5ffff',7*k);
        fx().glow(c,x2,y,182,144,'#61eaff',k);
      }
      c.restore();
    }
  }
  global.CheckpointPass={draw,front};
})(window);
