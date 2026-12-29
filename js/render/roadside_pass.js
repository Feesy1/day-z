// The rear step, tail light and door ride the sprung body. The chock,
// casters and people on the street use road coordinates, even under zoom.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,PI}=Math;
  const {line,path,oval,glow}=global.District;
  const ink='#0e1121',steel='#656574',shine='#c7c3bb',paper='#fff6d8';
  const mint='#70ffee',aqua='#29978e',gold='#ffd362',orange='#c3542a';
  const clamp=k=>max(0,min(1,k));
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  function rect(c,x,y,w,h,t){
    c.fillStyle=t;c.fillRect(x,y,w,h);
  }
  function box(c,x,y,w,h,t,r=2){
    rect(c,x,y,w,h,t);
    c.lineWidth=r;c.strokeStyle=ink;c.strokeRect(x,y,w,h);
  }
  function bar(c,x,y,u,v,col,n){
    line(c,x,y,u,v,ink,n+4);line(c,x,y,u,v,col,n);
  }
  function cross(c,x,y,k,col=paper){
    rect(c,x-k*2,y-k*6,k*4,k*12,col);
    rect(c,x-k*6,y-k*2,k*12,k*4,col);
  }
  function arrows(c,x,y,dir,t,col){
    c.save();c.translate(x,y);c.scale(dir,1);
    for(let i=0;i<2;i++){
      const left=i*15-11;
      const lit=global.VfxSystem.reduced||sin(t*8-i*1.6)>.15;
      glow(c,left,0,27,24,col,lit?.35:.15);
      path(c,[left-6,-10,left+3,-10,left+11,0,left+3,10,left-6,10,left+1,0],
        lit?paper:col,ink,2.7);
    }
    c.restore();
  }
  function wheel(c,x,y,w){
    c.save();c.translate(x,y);c.rotate(w);
    oval(c,0,0,11.4,11.4,ink);oval(c,0,0,8.4,8.4,'#323646');oval(c,0,0,6.6,6.6,'#989899');
    for(let j=0;j<3;j++){line(c,3,0,6,0,'#383541',2.4);c.rotate(2*PI/3);}
    oval(c,0,0,2,2,ink);c.restore();
  }
  // An insulated pressure vessel suspended in the orange shock cradle.
  function pod(c,t){
    path(c,[-44,-43,-32,-86,26,-86,44,-43,35,-28,-33,-28],'#302e37',ink,3.8);
    box(c,-36,-79,74,45,'#303a52',2.6);
    box(c,-22,-73,43,33,'#0c182b');
    for(let i=0;i<4;i++){
      const x=-18+i*9.5;
      const level=21+4*sin(4*t+i*.91);
      rect(c,x,-44-level,6.8,level,'#3bc6d1');
      rect(c,x+1,-44-level,2.7,level,'#acffff');
    }
    for(const dir of [-1,1]){
      const x=dir*32;
      bar(c,x,-78,x,-33,orange,10);
      bar(c,x,-75,x,-59,gold,6);
      oval(c,x,-41,3,3,shine);
      rect(c,x-4,-55,8,7,'#421e25');
    }
    box(c,-24,-87,48,9,'#767a82');
    box(c,-11,-92,22,6,'#c7c9b9');
    glow(c,0,-54,51,48,'#38d9fe',.52);
    oval(c,0,-63,12,12,ink);
    for(let i=0;i<3;i++){
      c.save();c.translate(0,-63);c.rotate(i*2*PI/3);
      path(c,[-5,-8,5,-8,2,-3,-2,-3],mint);c.restore();
    }
    oval(c,0,-63,1.9,1.9,mint);
  }
  // The head and glove drawings are shared with the gallery crew. Arms
  // follow the grab handle and fold as the chair enters the ambulance.
  function patient(c,t,a,b){
    const doc=b.medic,call=a.phase==='seek';
    const active=min(1,abs(b.dx)/226);
    const k=sin(b.wheels*.51)*active;
    const age=t-a.bump;
    const lurch=age>=0&&age<.36?sin(PI*age/.36):0;
    const x=-7-5*active+8*lurch,y=-83+.93*sin(t*4.25)-1.75*k+5*lurch;
    const torso=doc?'#216866':'#a4492b',jacket=doc?'#44b197':'#fa8838';
    const legs=doc?'#404252':'#594032';
    const grip=global.LiftPass.arm;
    c.save();c.scale(-1,1);
    bar(c,-17,-38,-33,-99,steel,4);
    path(c,[-36,-95,-23,-98,-5,-49,17,-49,18,-39,-23,-38],'#513235',ink,3);
    line(c,-36,-91,-26,-55,orange,2.3);
    grip(c,[x+7,y+6],[20,-59],doc,true);
    for(let i=0;i<2;i++){
      const knee=[i?18:24,i?-55:-50],ankle=[i?48:51,i?-24:-28];
      bar(c,-10,-48,...knee,legs,14);
      bar(c,...knee,...ankle,legs,12);
      line(c,0,-54,knee[0]-3,knee[1]-4,'#95765b',3);
      if(i){
        bar(c,26,-47,39,-34,'#ebd3a6',13);
        for(let j=0;j<4;j++)line(c,22+j*4,-45+4*j,31+j*4,-54+4*j,j%2?'#a07658':paper,1.75);
        line(c,31,-44,34,-42,'#ba5143',3);
      }
      path(c,[ankle[0]-7,ankle[1]+3,ankle[0]+3,ankle[1]-8,ankle[0]+9,ankle[1]-9,ankle[0]+13,ankle[1]+1,
        ankle[0]+7,ankle[1]+7,ankle[0]+2,ankle[1]+10],'#4f332b',ink,2.7);
      line(c,ankle[0]+5,ankle[1]-7,ankle[0]+9,ankle[1]-1,'#da9e5e',2);
    }
    path(c,[x-18,y+3,x-8,y-6,x+9,y-4,x+18,y+5,9,-50,0,-43,-16,-46,x-18,y+14],torso,ink,3);
    path(c,[x-3,y-3,x+11,y,x+13,y+8,6,-54,0,-54],jacket);
    path(c,[x-15,y+6,x+13,y+3,x+15,y+11,10,-54,0,-48,-15,-54],doc?'#ddcdad':'#353f4a',ink,1.7);
    line(c,x+12,y+5,-7,-50,ink,5.4);line(c,x+12,y+5,-7,-50,'#c89046',2.46);
    box(c,x-2,y+7,11,12,doc?'#b84235':'#c36a24',1.25);
    if(doc)cross(c,x+3.5,y+13,.7);
    else line(c,x,y+11,x+7,y+11,gold,2.4);
    c.save();c.translate(x+4,y-15);c.rotate(-.08-.105*active+.25*lurch);
    global.LiftPass.head(c,0,0,b,t,active);
    c.restore();
    const wave=sin(t*9);
    const wrist=call?[x+13+wave*11,y-26-wave*4]:[18,-63-abs(k)*3];
    grip(c,[x-8,y+7],wrist,doc,false);
    if(call){
      bar(c,wrist[0]+1,wrist[1]-2,wrist[0]+3,wrist[1]-18,'#8a412b',5.3);
      glow(c,wrist[0]+3,wrist[1]-18,36,37,mint,.58);
      line(c,wrist[0]+2,wrist[1]-12,wrist[0]+3,wrist[1]-21,mint,6);
      line(c,wrist[0]+2,wrist[1]-14,wrist[0]+3,wrist[1]-21,paper,2.3);
    }
    c.restore();
  }
  function chair(c,e,a,b){
    const m=global.VanFrame.forProp(e,b.x,1,0,0);
    const x=-54,y=-36,d=23;
    for(const i of [-1,1]){
      const r=m.point(i*40,-10,d);
      wheel(c,r[0],r[1],b.wheels);
    }
    m.box(c,x,y,54,-22,0,d,'#907756','#393542');
    m.strip(c,x,y,54,y,0,d,'#66534b',ink,2);
    if(a.kind==='cell')pod(c,e.time);
    else patient(c,e.time,a,b);
    box(c,-55,-36,110,15,'#413942',2.7);
    line(c,-53,-34,52,-34,'#aaa081',2);
    for(let i=-49;i<50;i+=17)path(c,[i,-24,i+6,-33,i+14,-33,i+7,-24],i%3?gold:orange);
    for(const k of [-1,1]){
      const cx=40*k;
      bar(c,cx-7*k,-24,cx,-10,steel,6);
      wheel(c,cx,-10,b.wheels);
      bar(c,48*k,-29,66*k,-38,steel,4);
      oval(c,66*k,-38,6,6,ink);oval(c,66*k,-38,3.4,3.4,gold);
    }
    if(a.kind!=='cell'){
      bar(c,-20,-35,16,-35,steel,5);
      bar(c,17,-35,22,-68,steel,3.8);
      bar(c,-24,-62,21,-62,steel,4.2);
      box(c,-7,-57,30,22,b.medic?'#a33932':'#367068',2.4);
      rect(c,-5,-55,26,4,b.medic?'#dc533b':'#6dcfb7');
      cross(c,8,-46,1.25);
      oval(c,19,-64,5,4,ink);oval(c,19,-64,3,3,gold);
    }
  }
  function belt(c,e,a,b){
    const p=e.player;
    const x=b.x-a.dir*66,y=e.groundY-b.lift-38;
    const pin=global.Alex2D?.beltPin(p);
    const u=a.reel?e.convoyVan.x-12:(pin?.x??p.x+a.dir*8);
    const v=a.reel?e.groundY-43:(pin?.y??e.groundY-54-(p.jumpZ||0));
    const sag=a.reel?5:28-a.taut*24;
    function trace(color,width){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(u,v);
      c.quadraticCurveTo((x+u)*.5,(v+y)*.5+sag*2,x,y);
      c.stroke();
    }
    trace(ink,6);trace('#996436',3.4);trace(a.reel?mint:gold,1.9);
    if(a.reel){
      const k=e.time-a.reel;
      glow(c,x,y,44,32,mint,.63);
      for(let j=0;j<4;j++){
        const d=(j*.23+k*6)%1;
        const w=x+a.dir*(85+71*d),h=e.groundY-19-14*j;
        line(c,w,h,w+a.dir*43,h+1,mint,1.84*(1-d));
      }
    }
  }
  function cart(c,e,v){
    const a=v.job;
    if(!a?.cart)return;
    const b=a.cart;
    const u=b.u||0,y=e.groundY-b.lift;
    const scale=(1-.34*u)*(1-.056*clamp(abs(b.dx)/998));
    c.save();c.lineJoin='round';c.lineCap='round';
    oval(c,b.x,e.groundY+1,72*(1-u),8,'#0809147a');
    if(a.phase==='haul')belt(c,e,a,b);
    c.save();c.translate(b.x,y);c.scale(scale,scale);
    c.rotate(b.spin+clamp(abs(b.dx)/231)*sin(b.wheels*.42)*.025+
      (a.reel?.104*a.dir*sin(PI*clamp((e.time-a.reel)/.31)):0));
    if(u>.84)c.globalAlpha*=1-ease((u-.84)/.16);
    chair(c,e,a,b);
    c.restore();
    if(a.phase==='seek'&&a.fall===1){
      const x=b.x-69*a.dir;
      glow(c,x,e.groundY-8,75,15,mint,.43);
      line(c,x-32,e.groundY,x+32,e.groundY,mint,3.8);
      arrows(c,x-29*a.dir,e.groundY-38,a.dir,e.time,mint);
    }
    c.restore();
  }
  function door(c,v,a,t){
    const age=t-a.exit;
    const k=a.exit==null?ease((t-a.at)/.46):1-ease(age/.56);
    if(k<.01)return;
    const dx=-12;
    c.save();c.translate(dx,0);
    const active=a.phase!=='seek';
    const color=active?mint:gold;
    const open=115*k;
    c.save();
    c.beginPath();c.rect(-48,-53-open,96,open);c.clip();
    box(c,-49,-171,98,120,'#191826',4);
    path(c,[-42,-61,-39,-84,38,-84,45,-61],'#504646');
    box(c,-28,-155,58,65,'#262739',2);
    for(let i=0;i<4;i++)line(c,-24,-151+i*6,24,-151+i*6,'#424554',2);
    box(c,-39,-116,72,29,'#3a3541',2);
    for(const dir of [-1,1]){
      const x=dir*36;
      line(c,x,-154,x,-81,'#545d60',5);
      line(c,x,-156,x,-116,color,3);
      oval(c,x,-107,2.6,2.6,'#cdcab6');
    }
    line(c,-36,-161,34,-161,ink,8);
    line(c,-29,-161,29,-161,paper,4.2);
    glow(c,0,-154,80,56,color,.39);
    if(a.kind==='medic')cross(c,0,-111,2.1,'#e65542');
    else for(const i of [-20,0,20])line(c,i,-108,i+6,-101,steel,4.2);
    c.restore();
    for(const x of [-47,47])bar(c,x,-53,x,-53-open,steel,4);
    box(c,-49,-60-open,98,9,'#767a7e',2.4);
    line(c,-40,-57-open,40,-57-open,'#d7c7ad',1.25);
    for(const x of [-40,36])rect(c,x,-57-open,6,3,color);
    if(a.phase==='haul'||a.phase==='board'||a.exit!=null){
      const f=a.exit==null?(a.phase==='board'?1-(a.cart.u||0):ease((t-a.hook)/.37)):0;
      const bottom=-54+51*f;
      path(c,[-45,-59,45,-59,61,bottom,-61,bottom],'#414650',ink,2.26);
      for(const i of [-1,0,1])line(c,i*36,-57,i*49,bottom,steel,2.32);
      for(const i of [-1,1])line(c,i*44,-55,i*57,bottom,mint,2.5);
      line(c,-55,bottom,55,bottom,color,3.8);
      glow(c,0,bottom,89,29,mint,.28);
      if(a.phase==='haul'){
        c.save();c.translate(0,-110+sin(7*t)*4);c.rotate(PI*.5);
        arrows(c,0,0,1,t,color);c.restore();
      }
    }
    c.restore();
  }
  function chock(c,e,v,a,t){
    // Separate jaws rise on the seized axle, ride with the hub and split
    // outwards on release. The support legs remain on the pavement.
    const z=a.exit==null?0:clamp((t-a.exit)/.72);
    if(z>=1)return;
    const at=a.exit==null?max(a.stop,v.x):a.stop+a.target;
    const x=at+136,y=e.groundY-44;
    const close=ease((v.x-a.stop+65)/65);
    const pct=clamp((v.x-a.stop)/a.target);
    c.save();c.lineJoin='round';c.lineCap='round';
    const width=45+38*(1-close);
    if(z>.67)c.globalAlpha*=1-ease((z-.67)/.33);
    const base=a.stop+136;
    const floor=e.groundY;
    oval(c,base+a.target/2,floor+1,91+a.target/2,10,'#1d0e2196');
    // Until the front axle hits the plate the jaws are part of the street.
    // The tongue then slides down two notched guide rails under load.
    const left=base-60,right=base+a.target+52;
    const lens=global.VanFrame.forProp(e,base,1,base,0);
    c.save();c.translate(0,floor);
    lens.box(c,left,-7,right,0,0,51,'#4d4750','#333345');
    box(c,left,-7,right-left,9,'#343340',2);
    for(let d=left+5;d<right-8;d+=18){
      line(c,d,-4,d+6,-4,'#a5825d',2.4);
      if(d<base+6||d>right-46)line(c,d,-4,d+6,-5,gold,2.85);
    }
    bar(c,base-37,-10,x,-10,'#9b7955',5);
    fastener(c,base-45,-7);
    fastener(c,right-11,-7);
    c.restore();
    for(const k of [-1,1]){
      c.save();c.translate(x+k*width,y+21+14*(1-close));
      c.translate(k*109*z,19*z-212*z*(1-z));c.rotate(k*((1-close)*1.33-5*z));
      const hot=a.press?gold:orange;
      path(c,[-14,21,-21,14,-16,-11,-7,-24,8,-25,19,-7,15,22],'#3e2d36',ink,3.2);
      path(c,[-11,14,-15,11,-11,-8,-5,-19,7,-20,13,-8,10,16],hot,ink,1.3);
      for(const j of [0,1])path(c,[-11+j*11,14,-6+j*11,3,j*11,3,-4+j*11,14],ink);
      oval(c,0,-7,5.5,5.5,ink);oval(c,0,-7,3.4,3.4,shine);
      c.restore();
    }
    if(!z){
      c.save();c.translate(0,23*(1-close));
      const jolt=a.press?1.8*sin(t*34):0;
      bar(c,x-width,y+12,x+width,y+12,'#703539',9);
      bar(c,x-width,y+10,x+width,y+10,orange,3.8);
      box(c,x-27,y-4+jolt,54,31,'#45404b',3);
      box(c,x-20,y+3+jolt,40,13,'#231727',2);
      for(let i=0;i<5;i++){
        rect(c,x-17+i*7,y+6+jolt,4.7,7,pct>i/5?mint:'#cc4b2b');
      }
      glow(c,x,y+11,54,39,pct>.75?mint:'#ff7731',.44);
      c.restore();
      if(a.press){
        for(let i=0;i<5;i++){
          const u=(i*.217+t*4)%1;
          const cx=x-36-u*100,cy=y+41-61*u*(1-u);
          line(c,cx+3,cy-3,cx-7,cy,i%2?gold:paper,2.1*(1-u)+.28);
        }
      }
    }
    c.restore();
  }
  function step(c,v,a,t){
    const release=a.exit==null?0:ease((t-a.exit)/.37);
    if(release>=1)return;
    const col=a.far?mint:gold;
    c.save();c.translate(-237,-94);c.scale(1-release,1);
    bar(c,11,-31,10,24,'#464352',9);
    bar(c,2,-29,1,18,'#989481',6);
    box(c,-8,-25,13,39,'#4e3034');
    for(let j=0;j<3;j++)line(c,-7,-21+j*13,1,-17+j*13,col,5);
    glow(c,2,-3,36,49,col,.44);
    if(a.exit==null){
      arrows(c,a.far?40:-38,-43,a.far?1:-1,t,col);
      if(!a.press){
        line(c,-84,91,-15,91,col,3.4);
        glow(c,-49,92,62,18,col,.45);
      }
    }
    c.restore();
  }
  function fastener(c,x,y){
    oval(c,x,y,3.8,3.8,ink);
    oval(c,x,y-.54,2.4,2.55,shine);
    line(c,x-1.6,y+.94,x+1.42,y-1.4,'#56414a',1.18);
  }
  function rack(c,e,v,day,t){
    // The top surface is in the same perspective as the roof. Draw
    // the straps over the contents so the cases stay tied to the rails.
    const m=global.VanFrame.forProp(e,v.x,1,0,0);
    const color=day===3?'#dda74f':day===12?'#f38c33':day===16?'#ebbd5e':day===23?'#df6130':'#70eff4';
    const pulse=global.VfxSystem.reduced?.6:.5+.5*sin(t*7.7);
    const x=-192,y=-242;
    if(day===3){
      m.box(c,x,y,-111,y+40,0,56,'#ecddbe','#a8785c');
      box(c,x,y,81,39,'#c7c7a6',3);
      rect(c,x+2,y+2,77,8,paper);
      box(c,x+3,y+13,75,15,'#32877e',1.4);
      box(c,x+24,y+4,33,30,'#f4dfb9',1.6);
      cross(c,x+40,y+19,1.98,'#b52f37');
      for(const i of [9,68]){
        box(c,x+i,y,8,39,'#3b3538',1.5);
        box(c,x+i-1,y+18,10,9,'#817563',1.24);
        m.stroke(c,x+i+4,y,x+i+4,y,1,56,'#382b2b',5.3);
      }
      // A folded awning hangs from the side of the dispensary.
      path(c,[-209,-98,-206,-174,-175,-174,-178,-116,-186,-116,-186,-98],aqua,ink,2.44);
      box(c,-211,-175,39,7,steel);
      box(c,-203,-156,23,23,paper);
      cross(c,-191,-144,1.34,'#c43734');
      rect(c,-205,-127,21,5,'#7be0bc');
    }else if(day===12){
      const offset=-22;
      c.save();c.translate(x+12,y+11);
      for(const i of [0,1]){
        const cy=offset+8+i*20;
        box(c,0,cy,134,18,i?'#913735':'#b16e2e',2.4);
        rect(c,1,cy+3,131,5,i?'#ec6553':'#f6c760');
        oval(c,0,cy+9,8,10,ink);oval(c,0,cy+9,5.6,7.5,'#6a362d');
        box(c,135,cy+4,10,11,steel);
        bar(c,145,cy+5,145,cy+14,shine,2.4);
      }
      for(const u of [16,104]){
        box(c,u,-15,11,45,'#52434a',1.7);
        line(c,u+3,-14,u+3,29,'#948563',2);
        fastener(c,u+5,19);
      }
      c.restore();
      // The starter wheel follows the real plough load.
      bar(c,-200,-167,-178,-104,'#845640',5.8);
      c.save();c.translate(-190,-134);c.rotate((v.wheelRot||0)*.26);
      oval(c,0,0,23,23,ink);oval(c,0,0,19,19,color);oval(c,0,0,14.4,14.4,'#503434');
      for(let j=0;j<4;j++){line(c,0,0,0,-16,orange,3.74);c.rotate(PI/2);}
      fastener(c,0,0);c.restore();
    }else if(day===16){
      m.box(c,-163,-253,-70,-204,0,46,'#9b9686','#4c494c');
      box(c,-163,-253,93,43,'#545569',3);
      for(let i=0;i<5;i++){
        const xx=-157+i*17;
        box(c,xx,-247,14,30,'#252b37');
        const hot=v.aid.loaded;
        rect(c,xx+2,-244,10,17,hot?'#ffedb9':'#877a5e');
        rect(c,xx+2,-224,10,4,hot?mint:color);
        if(hot)rect(c,xx+4,-241,4,10,paper);
      }
      bar(c,-154,-210,-153,-190,'#574743',5);
      bar(c,-83,-210,-85,-191,'#574743',5);
      const lens=e.time-(v.aid.beam-6.4);
      const k=v.aid.loaded?ease(lens/.72):0;
      const ex=69+k*44,ey=-187-k*44;
      bar(c,56,-176,ex,ey,'#716674',9);
      bar(c,82,-157,ex+5,ey+8,'#929486',6);
      if(v.aid.loaded){
        const power=clamp((v.aid.beam-t)/.52);
        global.District.shaft(c,ex,ey,837,-38+34*sin(2*t),152,'#ffe9a8',.22+.48*power);
        glow(c,ex,ey,67,61,'#ffe9ac',.52+.24*power);
      }
      box(c,ex-14,ey-12,22,25,'#363449',2.7);
      box(c,ex+3,ey-16,9,33,v.aid.loaded?paper:'#986133',2.13);
      fastener(c,ex-5,ey);
    }else if(day===23){
      const x=-133;
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(x,-232-i*5,66,8,-.028,0,PI*2);
        c.strokeStyle=ink;c.lineWidth=7;c.stroke();
        c.strokeStyle=i===2?'#e1af65':'#92744c';c.lineWidth=4;c.stroke();
      }
      bar(c,-184,-242,-185,-204,'#5d4031',6);
      bar(c,-67,-246,-65,-205,'#5d4031',6);
      c.save();c.translate(-188,-144);c.rotate(.066+sin(t*3)*min(.18,v.curSpeed*.001));
      bar(c,-20,-37,0,-32,'#d7bb79',2.67);
      bar(c,0,-32,23,-34,'#d7bb79',2.67);
      for(const [w,tone] of [[22,ink],[16,'#e75730'],[5,'#f68e4a']]){
        c.beginPath();c.arc(0,0,24,0,2*PI);
        c.lineWidth=w;c.strokeStyle=tone;c.stroke();
      }
      for(let n=0;n<4;n++){
        line(c,-1,-17,-1,-31,paper,8);c.rotate(PI/2);
      }
      c.restore();
    }else if(day===27){
      for(const x of [-174,-60]){
        box(c,x,-230,14,29,'#495357');
        rect(c,x+3,-224,7,14,color);
        rect(c,x+3,-207,7,3,steel);
      }
      if(!v.aid.loaded&&!v.job){
        c.save();c.translate(-115,-166);c.scale(.93,.93);pod(c,t);c.restore();
      }else if(v.aid.loaded){
        for(let i=0;i<4;i++){
          const y=-158+i*11;
          box(c,-203,y,24,9,'#283340',1.44);
          rect(c,-200,y+2,16,5,i===3&&pulse<.31?'#30787b':color);
        }
        glow(c,-187,-136,48,53,mint,.39);
      }
    }
    const lamp=v.job&&v.job.phase!=='board'?gold:color;
    for(const x of [-146,-92]){
      rect(c,x,-193,21,3.6,lamp);
      if(v.job)glow(c,x+10,-191,26,12,lamp,.34+.21*pulse);
    }
  }
  function body(c,e,v,time){
    c.save();c.scale(1/.84,1/.84);c.lineJoin='round';c.lineCap='round';
    const a=v.job||v.aid.spot;
    rack(c,e,v,e.dayConfig.day,time);
    if(a?.kind==='push')step(c,v,a,time);
    else if(a)door(c,v,a,time);
    c.restore();
  }
  function front(c,e,v){
    const a=v.job||v.aid.spot;
    if(a?.kind==='push')chock(c,e,v,a,e.time);
  }
  global.RoadsidePass={body,front,cart};
})(window);
