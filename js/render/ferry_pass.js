// The return boat lives on the river plane of the original pier.
// The wheelhouse, the signal lamps and the cover shot share a moving frame.
(function(global){
  'use strict';
  const D=global.District,{line,path,oval,glow,clamp}=D;
  const {sin,cos,min,max}=Math;
  const ink='#0b1725',navy='#193045',metal='#5c6870',white='#ffefc1';
  const rust='#a5432a',red='#f04626',gold='#ffd356',mint='#87ffe1';
  function rect(c,x,y,w,h,tone){
    c.fillStyle=tone;c.fillRect(x,y,w,h);
  }
  function frame(c,x,y,w,h,tone,d=2.1){
    rect(c,x,y,w,h,tone);c.lineWidth=d;c.strokeStyle=ink;c.strokeRect(x,y,w,h);
  }
  function strip(c,x,y,X,Y,col,w=2){
    line(c,x,y,X,Y,ink,w+3);line(c,x,y,X,Y,col,w);
  }
  function bulb(c,x,y,col,light,r=5){
    oval(c,x,y,r+2,r+2,ink);oval(c,x,y,r,r,col);
    if(light>0){
      oval(c,x-1,y-1,r*.48,r*.48,'#fffce5');
      glow(c,x,y,r*9,r*8,col,.76*light);
    }
  }
  function tire(c,x,y,r){
    for(const dir of [-1,1])line(c,x+dir*6,y-15,x+dir*4,y-8,ink,3);
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=r*.74;c.stroke();
    c.beginPath();c.arc(x,y,r*1.17,3.8,5.9);c.strokeStyle='#4b545b';c.lineWidth=2;c.stroke();
  }
  function passenger(c,x,y,t,id){
    c.save();c.translate(x,y);
    const coat=id===1?'#e59233':id===2?'#95886b':'#437580';
    const scarf=id===1?'#b52620':'#d78336';
    const angle=.13*sin(t*2.7+id);
    strip(c,-4,-15,-6,0,navy,5);strip(c,4,-15,6,0,navy,4);
    c.rotate(angle*.27);
    path(c,[-8,-7,-9,-22,-5,-28,4,-28,9,-21,8,-7],coat,ink,2);
    rect(c,-7,-20,4,10,'#19264275');rect(c,1,-23,2,14,'#291c22af');
    oval(c,0,-33,7,8,ink);oval(c,1,-32,5,5,'#e1ac79');
    path(c,[-7,-31,-8,-36,-4,-40,4,-40,7,-34,3,-34,0,-36,-2,-33],id===1?'#573335':ink);
    if(id===1){
      oval(c,-6,-30,3.2,5.7,'#472e2c');
      const elbow=[10+sin(t*3)*1.5,-30];
      const hand=[13+6*sin(8*t),-43+2*cos(8*t)];
      strip(c,6,-23,...elbow,coat,4);strip(c,...elbow,...hand,coat,3.8);
      oval(c,...hand,2.4,3.4,'#efc097');
    }else{
      strip(c,-6,-36,8,-36,coat,3);strip(c,6,-23,9,-12,coat,4);
    }
    strip(c,-7,-23,-10,-11,coat,4);
    line(c,-6,-27,6,-26,scarf,4);
    c.restore();
  }
  function cat(c,x,y,t){
    c.save();c.translate(x,y);
    const coat='#e5913e',tip=sin(t*4.5)*5;
    c.beginPath();c.moveTo(-2,0);c.bezierCurveTo(-15,3,-20,-6,-19+tip,-9);
    c.lineWidth=6;c.strokeStyle=ink;c.stroke();c.lineWidth=3.5;c.strokeStyle=coat;c.stroke();
    oval(c,0,-5,9,7,ink);oval(c,0,-6,7.4,5,coat);
    path(c,[0,-11,0,-21,5,-17,9,-18,14,-21,13,-10,7,-7],coat,ink,1.8);
    oval(c,5,-13,1.1,1.5,ink);oval(c,11,-14,1.1,1.5,ink);
    line(c,-2,-10,-1,-6,rust,2);
    c.restore();
  }
  function bunting(c,t,wx){
    // A red curtain from the ferry office. Pinned at both corners on the
    // mast, the free end picks up the wind and the tug's forward speed.
    let a=0,b=0;
    for(let i=1;i<=21;i++){
      const d=i*3.47,k=i/21;
      const y=k*(sin(t*6-i*.51)*6+cos(t*3-i*.23)*2+6-wx*4);
      const h=28-5*k+2*k*sin(i*.46+t*6);
      const col=sin(t*6-i*.51);
      path(c,[3.47-d,a,-d,y,-d,h+y,3.47-d,b||28],col>.42?'#f95537':col<-.52?'#a32829':'#d73c2a');
      line(c,3.47-d,a,-d,y,'#ffb076',1.3);
      line(c,3.47-d,b||28,-d,h+y,'#6d2023',2);
      a=y;b=y+h;
    }
  }
  function deck(c,t,wx){
    for(let i=0;i<6;i++)line(c,-141+i*18,-39,-141+i*18,-66,ink,3);
    strip(c,-146,-65,-51,-65,metal,2);
    frame(c,-95,-97,20,50,'#655749');
    frame(c,-96,-95,22,10,rust);
    frame(c,-99,-101,28,8,'#243447');
    for(let i=0;i<2;i++){
      frame(c,-151+i*34,-67,32,28,i?'#754c37':'#3b4743');
      strip(c,-148+i*34,-44,-122+i*34,-64,'#a89168',2);
    }
    strip(c,-14,-97,-14,-182,'#736652',5);
    strip(c,-54,-155,5,-155,'#626974',3);
    line(c,-98,-97,-14,-178,ink,2);
    line(c,-14,-177,139,-52,ink,2.5);
    line(c,-14,-158,67,-57,ink,1.6);
    bulb(c,-14,-185,red,.72+.26*sin(t*7),4);
    c.save();c.translate(-17,-181);c.scale(1.19,1.15);bunting(c,t,wx);c.restore();
    frame(c,-67,-82,135,49,'#907458',3);
    path(c,[-69,-80,-86,-124,43,-124,62,-79],'#ccb185',ink,3);
    rect(c,-66,-81,130,7,'#7c3d2c');
    rect(c,-65,-75,130,7,'#451d26a0');
    line(c,-83,-122,42,-122,'#6a362d',3);
    line(c,-67,-81,62,-81,'#ffeeb8',1.7);
    for(let i=0;i<4;i++){
      const x=-72+i*29;
      path(c,[x,-114,x+21,-114,x+29,-87,x+7,-87],'#122235',ink,2);
      path(c,[x+1,-112,x+19,-112,x+24,-96,x+7,-98],'#47858a');
      line(c,x+5,-112,x+17,-105,'#93c4b8',2);
      path(c,[x+2,-111,x+7,-111,x+19,-96,x+13,-96],'#fdedc444');
      line(c,x+11,-110,x+21,-98,'#a8c9c370',1.2);
      line(c,x+1,-114,x+21,-114,'#090f21',2.8);
      oval(c,x+4,-118,1.15,1.15,'#703424');
    }
    frame(c,-92,-130,149,10,navy,2.7);rect(c,-89,-129,142,3,'#ecad61');
    for(const x of [-82,44])bulb(c,x,-135,mint,1,6);
    frame(c,-53,-68,27,32,navy);
    frame(c,-49,-65,19,12,'#ffc471');
    for(let i=0;i<3;i++)frame(c,-14+i*23,-67,15,12,'#394859');
    for(const [x,id] of [[-96,0],[56,1],[84,2]]){
      c.save();c.translate(x,-47);c.scale(1.13,1.13);
      passenger(c,0,0,t,id);c.restore();
    }
    for(let j=0;j<5;j++)line(c,51+j*23,-43,51+j*23,-71,ink,3);
    strip(c,47,-70,146,-70,'#dee2cd',2);
    cat(c,133,-55,t);
    frame(c,100,-62,9,18,navy);
  }
  // Paint scuffs, welds and rust are fixed to the local hull coordinates.
  // Bake just the wear layer so the tiny scratches do not swim on rolls.
  let wear;
  function paint(c){
    if(!wear){
      wear=document.createElement('canvas');
      wear.width=764;wear.height=266;
      const p=wear.getContext('2d');
      p.scale(2,2);p.translate(191,133);
      const grad=p.createLinearGradient(-160,-64,118,-39);
      grad.addColorStop(0,'#ffb26621');grad.addColorStop(.63,'#32182230');grad.addColorStop(1,'#12204029');
      path(p,[-179,-53,-105,-48,-65,-48,-67,-80,-83,-122,40,-123,60,-80,64,-51,151,-65,185,-63,167,-29,140,-9,109,-1,-150,-1,-175,-21],grad);
      for(let j=0;j<74;j++){
        const x=-166+(j*131.45)%318,y=-35+(j*77.1)%24;
        const span=2+5*cos(24.23*j);
        if(j%5===0)line(p,x,y,x-5,y+7,'#17172591',1);
        line(p,x,y,x+span,y+.83,j%3===0?'#aaa79480':'#09172991',.87+j%2*.73);
      }
      for(let j=0;j<63;j++){
        const x=-62+(j*66.9)%121,y=-79+(j*71.3)%24;
        const dx=3.5*sin(j*91.7);
        line(p,x,y,x+dx,y+j%2,j%3===0?'#ffd9a790':'#1e163b7d',1.15);
      }
      for(let j=0;j<22;j++){
        const x=-167+j*15;
        const y=-52+4*sin(j*.22);
        line(p,x,y+3,x-.8,y+7+(j%5)*3,'#30191b93',1.15);
        oval(p,x,y+6,1.3,1.3,j%3===0?'#ffe2b593':'#391b19ac');
      }
      for(let i=0;i<9;i++){
        const x=-65+13*i;
        line(p,x,-123,x+1,-114+i%4,'#602f2f9c',.8+i%2);
        line(p,x+2,-123,x+3,-117,'#43232c9c',1);
      }
      for(let i=0;i<13;i++){
        const x=-70+i*11;
        line(p,x,-82,x+.3,-73+i%5,'#3b172078',.7+i%3);
        oval(p,x,-83,1.3,1.1,'#3319209c');
      }
      for(let j=0;j<34;j++){
        const x=-153+(j*171.45)%265,y=-9+(j*77.1)%6;
        line(p,x,y,x+9,y-.75,j%3===0?'#e98d5777':'#291a2b68',1.4);
      }
    }
    c.drawImage(wear,-191,-133,382,133);
  }
  function hull(c,t,wx){
    path(c,[-181,-54,-113,-49,48,-49,151,-65,188,-65,173,-32,145,-9,111,1,-151,1,-177,-20],
      '#293946',ink,3.8);
    path(c,[-168,-16,-53,-11,110,-12,163,-26,145,-7,109,0,-151,0],rust,ink,2.4);
    path(c,[-181,-54,-113,-49,48,-49,151,-65,188,-65,181,-53,155,-53,50,-40,-113,-39,-180,-44],
      '#a94631',ink,2.3);
    line(c,54,-48,164,-64,'#ffd392',2.2);
    line(c,-174,-53,-112,-48,'#ec995a',2);
    for(let i=0;i<11;i++){
      const x=-143+i*28;
      line(c,x,-35,x-5,-16,'#111a26b6',1.8);
      oval(c,x+3,-29,1.3,1.3,'#6b736f');
    }
    paint(c);
    for(const x of [-145,-91,-35,32,89])tire(c,x,x>40?-37:-32,11.8);
    c.fillStyle='#ffedb9';c.font='bold 20px Oswald,sans-serif';
    c.textAlign='center';c.fillText('04',132,-31);
    oval(c,173,-55,6,6,ink);oval(c,173,-56,3,3,metal);
    glow(c,167,-62,61,38,white,.28);
    for(let i=0;i<14;i++){
      const u=(t*1.52+i*.146)%1;
      const x=171-u*(39+42*wx)-i*1.37;
      const y=-6-(21*wx+3)*sin(Math.PI*u)*(i%4*.24+.23);
      line(c,x,y,x+5+12*u,y+2,i%3?'#d8ecdcb8':'#ffffff98',1.7);
    }
  }
  function wake(c,t,v){
    oval(c,1,-1,191,8,'#0e1f31aa');
    for(let i=0;i<64;i++){
      const u=(i*.373+t*.27)%1,j=sin(i*13.47+t*2);
      const x=sin(i*13.419)*163+j*19,y=4+u*66;
      const span=(1-u)*(31+i%13);
      c.globalAlpha=.78*(1-u);
      line(c,x-span,y,x+span,y,i%6===0?'#d77152':'#172a3d',1.1+i%3);
      if(i%5===0){
        const bx=(i%2?-1:1)*86+j*13;
        line(c,bx-11,y,bx+9,y,'#b3ffde',1.6);
      }
    }
    c.globalAlpha=1;
    for(let j=0;j<20;j++){
      const k=(j*.14+t*.59)%1;
      const x=-112-k*(84+107*v),y=-9+k*(10+27*v);
      line(c,x,y+j%4*2,x+10+k*40,y+(j%4-1)*3,j%4?'#93cbda91':'#d7f0e2ba',1.9);
    }
  }
  // A pair of cantilever cranes stand on the far edge of the dock.
  // Align the centre of each span with the respective moving hoist.
  function crane(c,e,b,top){
    const t=e.time;
    const dx=b.x-e.cameraX;
    if(dx< -720 || dx>e.viewWidth+680)return;
    const near=clamp(1-Math.abs(e.player.x-b.x-30)/840);
    const x=dx+383+(e.viewWidth*.5-dx)*.086;
    const pan=b.index?-1:1;
    const steel='#354359',shade='#162231',yellow='#996348';
    c.save();c.translate(x,top-83);
    // Reflection broken by the current.
    for(let i=0;i<17;i++){
      const u=i/16,j=sin(i*12.23+t*3.1);
      const a=132-58*u;
      line(c,-a+11*j,3+i*4,a-29*j,3+i*4,i%4?shade+'ad':yellow+'8d',i%3+1);
    }
    c.globalAlpha=.91;
    strip(c,-117,-14,-44,-319,shade,27);strip(c,117,-14,44,-319,shade,27);
    strip(c,-117,-14,-44,-319,steel,15);strip(c,117,-14,44,-319,steel,15);
    line(c,-127,-13,-54,-308,'#ad7054',3);line(c,105,-13,36,-306,'#6b757d',4);
    for(let j=0;j<4;j++){
      const y=-52-j*65,r=104-j*16;
      strip(c,-r,y,r,y,steel,6);strip(c,-r*pan,y,(r-16)*pan,y-61,steel,7);
    }
    frame(c,-147,-42,293,39,shade);
    for(let j=-128;j<=128;j+=32)frame(c,j,-39,19,32,'#22364a');
    frame(c,-146,-47,291,7,yellow);
    frame(c,-102,-323,203,33,'#674538',3);
    for(let j=0;j<15;j++){
      const x=-100+j*13;
      line(c,x,-300,x+9,-313,'#c38d51',6);
    }
    frame(c,-35,-410,70,95,shade);
    strip(c,-12,-397,-71,-580,steel,12);
    strip(c,18,-397,-71,-580,steel,10);
    for(let i=0;i<5;i++){
      const y=-396-i*35;
      strip(c,-16-i*11,y,16-i*16,y,steel,6);
    }
    line(c,-72,-577,174,-383,ink,4);
    for(const a of [-758,-503,-297])line(c,-72,-577,a,-430,shade,4);
    frame(c,-790,-441,1010,56,'#24344466');
    for(let i=0;i<19;i++){
      const j=-782+i*52;
      strip(c,j,-391,j+24,-438,steel,5);
      strip(c,j+24,-438,j+52,-391,steel,5);
    }
    strip(c,-790,-440,222,-440,yellow,9);
    strip(c,-790,-388,222,-388,steel,11);
    line(c,-790,-446,219,-446,'#d59d57',2.2);
    frame(c,126,-412,111,113,shade);
    for(let i=0;i<6;i++)frame(c,128,-408+i*18,106,14,steel);
    frame(c,-164,-380,110,81,'#7c503e');
    frame(c,-164,-374,105,43,shade,3);
    for(let i=0;i<4;i++){
      const x=-161+i*25;
      frame(c,x,-372,21,35,'#406170');
      line(c,x+3,-366,x+15,-354,'#8e9ba1',2);
    }
    frame(c,-170,-381,119,8,'#263448');
    strip(c,-177,-298,-63,-298,steel,8);
    for(const x of [-166,-119,-69]){
      strip(c,x,-299,x,-328,steel,2);
    }
    strip(c,-179,-327,-53,-327,steel,1);
    for(const [x,y] of [[-779,-451],[212,-450],[-72,-583]])bulb(c,x,y,red,.45+.37*sin(t*4.4+b.index),5);
    // The operator tracks the target until the load has left the hook.
    const tx=(b.fall?.x??(b.x+(b.openedAt!=null?-271:-48)))-e.cameraX-x;
    const trolley=b.fall?tx:tx+sin(t*.72)*39;
    frame(c,trolley-44,-400,88,36,yellow);
    frame(c,trolley-32,-366,64,16,steel);
    bulb(c,trolley,-385,b.fall?red:gold,near*.84,6);
    // Stowed cable. The moving one belongs to the foreground load.
    if(!b.fall){
      const h=244+17*sin(t*.91),r=sin(t*1.1)*9;
      line(c,trolley-14,-352,trolley+r-7,-h,shade,4);
      line(c,trolley+14,-352,trolley+r+7,-h,shade,4);
      frame(c,trolley+r-12,-h,24,16,yellow);
      strip(c,trolley+r,-h+13,trolley+r,-h+29,steel,5);
      strip(c,trolley+r,-h+29,trolley+r-12,-h+29,steel,5);
      strip(c,trolley+r-12,-h+29,trolley+r-14,-h+21,steel,5);
    }
    c.restore();
  }
  function wharf(c,e,s,horizon,top){
    const posts=e.route?.posts?.posts;
    if(posts)for(const b of posts)crane(c,e,b,top);
    const t=e.time;
    for(const d of [3450,4700,6400,9340,11110]){
      const x=s.start+d-e.cameraX;
      if(x< -112 || x>e.viewWidth+115)continue;
      const y=top-53+4*cos(t*1.65+d);
      oval(c,x,y+1,36,5,'#122036b7');
      c.save();c.translate(x,y);c.rotate(.081*sin(t*2.7+d));
      for(let j=0;j<3;j++)line(c,-25,-4-j*6,25,-4-j*6,j===1?'#e7d2a4':rust,5);
      strip(c,-16,-16,1,-57,rust,3);strip(c,16,-16,1,-57,rust,3);
      strip(c,-11,-29,11,-29,rust,3);
      bulb(c,0,-55,mint,.45+.34*cos(t*3.2+d));
      c.restore();
      for(let j=0;j<7;j++){
        const a=x+sin(j*3.7+t*3)*11;
        line(c,a-9,y+7+j*4,a+8,y+7+j*4,j%3===0?'#84eac9a8':'#d37d5181',1.8);
      }
    }
  }
  function water(c,e,s,horizon,top){
    wharf(c,e,s,horizon,top);
    if(!s.reply)return;
    const t=e.time;
    const x=s.tug-e.cameraX;
    if(x< -451||x>e.viewWidth+490)return;
    const y=top-max(37,(top-horizon)*.39),v=clamp(s.velocity/320);
    const scale=min(1.33,max(.85,(top-horizon)/196));
    const roll=.021*sin(t*2.35)+.009*cos(t*1.73)-v*.023;
    const bob=sin(t*2.1)*2.1+cos(t*3)*1.5;
    c.save();c.translate(x,y+bob);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
    wake(c,t,v);
    for(let i=0;i<9;i++){
      const u=(t*.63+i/9)%1;
      D.mist(c,-84-u*(56+v*130),-108-u*106,20+u*72,14+u*38,.31*(1-u));
    }
    c.rotate(roll);
    deck(c,t,v);
    const sgn=s.shot?.dir||1;
    c.save();c.translate(21,-138);c.scale(sgn,1);
    const recoil=s.shot?8*clamp(1-s.shot.age/.153):0;
    frame(c,-11,-6,32,12,'#293648');frame(c,15-recoil,-4,33,6,metal);
    frame(c,45-recoil,-6,11,10,navy);
    if(recoil>1){
      path(c,[55-recoil,-2,67,-11,66,-4,99,-2,67,3,76,15],white);
      glow(c,64,-2,73,55,gold,.67);
    }
    c.restore();
    hull(c,t,v);
    c.restore();
    if(s.shot){
      const ux=21+sgn*(55-recoil);
      s.shot.mx=s.tug+scale*(ux*cos(roll)+139*sin(roll));
      s.shot.my=y+bob+scale*(ux*sin(roll)-139*cos(roll));
    }
  }
  function signal(c,e,x,n,lit){
    if(x<e.cameraX-151||x>e.cameraX+e.viewWidth+163)return;
    const t=e.time;
    const col=lit?mint:gold;
    const pulse=lit?1:.6+.4*sin(8*t);
    const y=e.groundY;
    c.save();c.translate(x,y);
    const m=global.VanFrame.forProp(e,x,1,0,1);
    oval(c,0,0,86,9,'#06132299');
    m.box(c,-44,-19,44,2,0,54,'#79867a','#1a2636');
    frame(c,-44,-20,88,21,'#35424a',2.4);
    for(let i=0;i<5;i++)frame(c,-36+i*16,-12,9,5,col,1);
    strip(c,-32,-20,-12,-183,'#4c6874',6);
    strip(c,32,-20,12,-183,'#4c6874',6);
    strip(c,-30,-24,18,-143,metal,4);
    strip(c,30,-24,-18,-143,metal,4);
    for(let i=0;i<6;i++)strip(c,-28+2*i,-25-i*25,28-i*2,-25-i*25,navy,4);
    frame(c,-35,-98,70,61,'#122534',3);
    frame(c,-29,-93,58,50,'#182736');
    rect(c,-27,-91,54,5,col);
    c.font='900 30px Oswald,sans-serif';c.fillStyle=white;c.textAlign='center';
    c.fillText(lit?'✓':'0'+n,0,-53);
    frame(c,-33,-187,66,21,navy,3);rect(c,-29,-183,58,3,metal);
    frame(c,-22,-226,44,36,'#293943');
    bulb(c,0,-208,lit?mint:'#eb633b',pulse,17);
    strip(c,-11,-222,-11,-190,navy,2);
    strip(c,11,-222,11,-190,navy,2);
    frame(c,-31,-232,62,10,navy);
    path(c,[-26,-232,0,-246,26,-232],metal,ink,2);
    if(lit){
      c.save();c.globalAlpha=.085+.02*sin(t*4);
      path(c,[-3,-205,106,-562,190,-562,5,-205],mint);
      c.restore();glow(c,0,-205,163,108,mint,.39);
    }
    glow(c,0,0,103,23,col,.42*pulse);
    c.restore();
  }
  function draw(c,e){
    const t=e.journey,s=t.ferry,b=t.circuit;
    signal(c,e,b.x,1,s.reply || b.firstAt!=null && !b.live);
    signal(c,e,b.at,2,b.live);
    if(b.live&&!s.reply&&b.at<e.cameraX+e.viewWidth+64){
      const h=e.groundY;
      strip(c,b.bar,h,b.bar,h-138,metal,9);
      frame(c,b.bar-27,h-73,54,61,rust);
      for(let i=0;i<4;i++)strip(c,b.bar-18+i*10,h-64,b.bar-10+i*10,h-53,gold,5);
      bulb(c,b.bar,h-132,red,.64+.34*sin(e.time*9),8);
    }
  }
  function front(c,e){
    const a=e.journey.ferry.shot;
    if(!a?.my||a.age>a.flight+.041)return;
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<2;k++){
      const u=clamp((a.age-k*.053)/a.flight);
      if(u<=0)continue;
      const dx=a.tx-a.mx,dy=e.groundY-a.h-a.my;
      const j=max(0,u-.44),y=a.my+3*k;
      c.globalAlpha=clamp(1.16-u);
      line(c,a.mx+j*dx,y+j*dy,a.mx+u*dx,y+u*dy,gold,5);
      line(c,a.mx+j*dx,y+j*dy,a.mx+u*dx,y+u*dy,'#fffada',2);
    }
    c.restore();
  }
  global.FerryPass={water,draw,front};
})(window);