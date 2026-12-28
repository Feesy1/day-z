// Bosun runs on the same foot solver as the other canines. His coat,
// harness, moving ears and equipment are drawn in the river rescue colours.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,PI}=Math;
  const {path,line,oval,glow}=global.District;
  const ink='#1c1822',wine='#723a28',tan='#c47533',orange='#f4a346',
    light='#ffe7b0',cream='#fff0c9',sea='#2b908d',deep='#245769',teal='#7dffdc',
    ochre='#ffbe49';
  const clip=x=>max(0,min(1,x));
  const ease=x=>clip(x)*clip(x)*(3-2*clip(x));
  function rect(c,x,y,w,h,tone){c.fillStyle=tone;c.fillRect(x,y,w,h);}
  function box(c,x,y,w,h,tone,d=2.2){
    rect(c,x,y,w,h,tone);c.strokeStyle=ink;c.lineWidth=d;c.strokeRect(x,y,w,h);
  }
  function bar(c,x,y,u,v,col,w){
    line(c,x,y,u,v,ink,w+3);line(c,x,y,u,v,col,w);
  }
  function screw(c,x,y,r){
    oval(c,x,y,r+1.3,r+1.3,ink);oval(c,x,y-.5,r,r,'#78929d');
    line(c,x-r+.5,y+.2,x+r-.5,y-1,'#2c3b4e',1);
  }
  function button(c,x,y,r,col){
    oval(c,x,y,r+2,r+2,ink);oval(c,x,y,r,r,col);
    oval(c,x-1,y-r*.4,r*.61,r*.29,'#fff8c4de');
  }
  function paw(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);
    for(const [a,b,r] of [[-11,-4,.71],[-4,-11,.87],[5,-11,.83],[12,-4,.68]])
      oval(c,a,b,r*4,r*5,col,a*.04);
    c.beginPath();c.moveTo(0,-3);
    c.bezierCurveTo(6,-3,15,12,8,13);
    c.bezierCurveTo(3,14,2,10,-4,12);
    c.bezierCurveTo(-15,16,-11,2,0,-3);
    c.fillStyle=col;c.fill();c.restore();
  }
  function limb(c,l){
    const a=l.root,b=l.joint,w=l.wrist,f=l.paw;
    const r=l.front?8:11;
    const shade=l.near?tan:'#643729',sock=l.near?'#f4cb89':'#af7949';
    for(let i=0;i<2;i++){
      const n=i?0:3;
      line(c,...a,...b,i?shade:ink,r+n);
      line(c,...b,...w,i?shade:ink,5.6+n);
      line(c,...w,f[0],f[1],i?sock:ink,5.6+n);
    }
    const p=f[0],y=f[1];
    if(l.near){
      line(c,b[0]-1,b[1],w[0]-1,w[1],orange,2.1);
      line(c,w[0]-1,w[1],p-1,y,light,2.4);
    }
    c.save();c.translate(p,y);c.rotate(f[2]);
    oval(c,-1,0,6.41,3.8,ink);oval(c,-1,-.77,5.1,2.7,sock);
    line(c,-3.9,-1.7,-4.3,.3,wine,1.1);line(c,-1,-1.7,-2,.7,wine,1);
    c.restore();
  }
  function tail(c,p,d,t){
    const swing=sin(t*(d.task==='caged'?4.5:9.2))+(d.bond||0)*.72*sin(t*16);
    c.save();c.translate(...p.hip);
    c.rotate(-.43+p.run*.52+swing*(d.task==='caged'?.21:.44));
    c.beginPath();c.moveTo(0,-6);
    c.bezierCurveTo(15,-13,28,-1,35,-19+swing*5);
    c.quadraticCurveTo(41,-8,32,-1);
    c.lineTo(35,-.3);
    c.bezierCurveTo(29,8,12,6,0,4);c.closePath();
    c.fillStyle=tan;c.strokeStyle=ink;c.lineWidth=2.5;c.fill();c.stroke();
    c.save();c.clip();
    path(c,[20,-10,43,-26,44,8,18,8,26,2,20,1,25,-2],cream);
    line(c,7,-4,19,-4,orange,3);
    path(c,[4,3,17,1,13,3,25,1,22,4,34,-1,35,3,29,6,7,7],'#4c241c7d');
    line(c,20,-7,26,-9,'#ffdea2',1.2);c.restore();
    c.restore();
  }
  function pack(c,d,t){
    c.save();c.translate(3,-1+1.4*d.move*sin(d.walk*.117));
    path(c,[-18,10,-21,-4,-15,-15,8,-14,13,-1,8,9,-7,14],sea,ink,2.2);
    path(c,[-16,7,-10,3,-11,-13,6,-13,8,-7,10,-4,7,9,-5,13],deep);
    bar(c,-17,-10,-14,11,ochre,3);bar(c,6,-12,6,10,ochre,3);
    bar(c,-7,-15,-7,-20,deep,2);bar(c,-6,-20,3,-20,deep,2);
    if(d.bag){
      const kit=d.bag==='med';
      c.rotate(.064*sin(t*7));
      box(c,-10,-8,19,17,kit?'#bd3d23':'#a87524',2);
      rect(c,-9,-7,16,2,kit?'#ff7850':'#fedd72');
      if(kit){rect(c,-2,-5,4,11,cream);rect(c,-6,-1,12,4,cream);}
      else{
        line(c,-5,6,3,-3,cream,2.8);
        oval(c,4,-3,3,3,cream);oval(c,5,-4,2,2,ink);
      }
    }else{
      paw(c,-3,0,.39,'#9bffdc');
    }
    c.restore();
  }
  function face(c,p,d,t){
    const k=sin(t*3.1),run=p.run;
    const sample=d.bond||0;
    const down=(d.rest>.38||d.task==='caged'?.49+.44*k:0)*(1-sample);
    c.save();c.translate(p.head[0],p.head[1]+4*down);
    c.rotate(p.head[2]-.16*down+.08*cos(t*4.4)+sample*.34);
    path(c,[-12,-5,-9,-23,-3,-19,1,-7],wine,ink,2);
    path(c,[-9,-9,-8,-18,-4,-10],orange);
    oval(c,0,0,14.4,14.1,ink);
    oval(c,0,-.8,13,12.4,tan);
    path(c,[-12,-4,-9,-10,1,-12,8,-6,9,3,13,7,4,11,-11,6],orange);
    const ear=2.9*run*cos(p.phase*2*PI);
    path(c,[.8,-7,10+ear+4*run,-23+run*5,14,-17,13,2,6,-3],tan,ink,2.1);
    path(c,[4,-7,10+ear+3*run,-18+run*4,11,-14,9,-3],'#623631');
    path(c,[-5,-12,-2,-12,-6,-4,-9,4,-14,6,-11,-4],cream);
    const blink=t%3.87<.079||sample>.78&&sin(t*3)>.12;
    oval(c,-5.7,-3.2,3.5,blink?.8:3.85,ink);
    if(!blink)oval(c,-6.8,-4.6,1.12,1.23,'#fffcd7');
    line(c,-8,-8,-4,-8.6,'#94522d',1.3);
    path(c,[6,-3,13,1,9,1,15,6,11,6,13,9,4,7,0,4],wine);
    path(c,[6,1,11,4,6,4,12,8,7,7,9,9,3,6,2,4],light);
    line(c,1,-11,5,-12,light,1.3);
    line(c,0,-9,4,-10,'#ffe8b27f',1.2);
    line(c,-10,-15,-9,-18,'#ffda88',1);
    // The tongue hangs below the jaw at a gallop.
    const pant=.75+1.5*run+1.2*sin(t*9);
    path(c,[-21,4,-16,11+pant,-8,11+pant,0,5],ink,ink,2);
    oval(c,-12,11+pant,3.12,3.38+run*1.6,'#e56b69');
    path(c,[-24,0,-13,-2,-8,1,3,4,-6,7,-16,7,-22,5],cream,ink,1.8);
    oval(c,-22,.8,4,3.1,ink);oval(c,-23,-.2,1.48,.81,'#d7cdb5');
    c.restore();
  }
  function paint(c,e,d){
    const x=d.x,y=e.groundY-5,t=e.time;
    if(d.riding||d.task==='dock'||x<e.cameraX-151||x>e.cameraX+e.viewWidth+162)return;
    const jump=d.leap>0?sin(PI*d.leap/.39):0;
    const lift=d.lift||jump*39;
    const k=.962;
    const m=global.CanineMotion;
    const p=m.sample({time:t,moveBlend:d.move,walkDistance:d.walk*m.companionScale/k,
      jumpZ:lift,jumpVz:jump?-cos(PI*d.leap/.39)*307:0},true);
    c.save();c.translate(x,y);
    c.lineCap=c.lineJoin='round';
    oval(c,0,2,54,7,'#06101c6e');oval(c,0,2,43,4,'#040a1487');
    if(lift<8){
      for(const leg of p.legs){
        const {paw:f}=leg;
        if(f[1]<-11)continue;
        oval(c,-f[0]*d.facing*k,4,9,2.4,'#080c18a8');
      }
    }
    c.translate(0,-lift);
    c.scale(-d.facing*k,k);
    tail(c,p,d,t);
    limb(c,p.legs[0]);limb(c,p.legs[1]);
    const [u,v]=p.chest,[a,b]=p.hip;
    bar(c,u,v,a,b,tan,24);line(c,u,v+5,a-2,b+6,'#e19a50',10);
    oval(c,a,b,12,11,tan);
    oval(c,a+1,b+3,10,7,'#994b28');
    line(c,a+1,b-9,a+6,b-7,'#ffda8a',2.2);
    line(c,a+5,b-4,a+8,b-6,'#9b4c29',1.2);
    bar(c,u+1,v+2,p.head[0]+7,p.head[1]+2,cream,19);
    oval(c,u,v+3,11,10,light);
    limb(c,p.legs[2]);limb(c,p.legs[3]);
    bar(c,u-1,v-12,u-12,v+3,'#ce4533',4.2);
    const wag=2.1*sin(t*7)+d.move*3.1*cos(d.walk*.1);
    line(c,u-9,v+1,u-12+wag,v+7,ink,2.1);
    button(c,u-12+wag,v+7,3.5,teal);
    line(c,u-1,v-13,u-6,v-7,'#ffb355',1);
    if(d.focus>.1)glow(c,u-12+wag,v+7,21,21,teal,d.focus*(.47+.28*sin(t*7)));
    c.save();c.translate(u+15,v);c.rotate(Math.atan2(b-v,a-u));
    pack(c,d,t);c.restore();
    face(c,p,d,t);
    c.restore();
  }
  function station(c,e,t){
    const y=t.yard,d=t.pup;
    const time=e.time;
    const delta=y.x-y.pedal;
    const open=y.opened!=null;
    const phase=open?ease((time-y.opened)/.43):0;
    const blink=.64+.32*sin(time*8);
    const color=open?teal:y.active?ochre:'#62979d';
    if(y.pedal>e.cameraX+e.viewWidth+189||y.x<e.cameraX-191){paint(c,e,d);return;}
    const g=e.groundY;
    c.save();c.translate(y.pedal,g);
    c.lineJoin=c.lineCap='round';
    c.beginPath();c.moveTo(20,0);
    c.bezierCurveTo(170,38,235,-16,delta*.57,6);
    c.quadraticCurveTo(delta-183,23,delta,-9);
    c.lineWidth=6;c.strokeStyle='#101523';c.stroke();
    c.lineWidth=2;c.strokeStyle=color;c.stroke();
    if(y.active){
      for(let j=0;j<4;j++){
        const a=delta*(1-(time*.52+j*.25)%1);
        c.save();c.translate(a,9+sin(a*.019)*4);
        path(c,[10,-6,0,-6,-12,0,0,6,10,6,-1,0],ochre,ink,1.3);
        c.restore();
      }
    }
    const pad=global.VanFrame.forProp(e,y.pedal,1,0,7);
    oval(c,0,3,111,12,'#051223a2');
    pad.box(c,-64,-11,64,7,0,62,'#495d6b','#171c29');
    box(c,-64,-11,128,18,'#37424d');
    for(let i=0;i<8;i++){
      const x=-59+15*i;
      path(c,[x,2,x+7,-7,x+14,-7,x+7,2],color);
    }
    const drop=open?phase*5:0;
    pad.box(c,-44,-19+drop,44,-10,1,47,color,'#6a5747');
    box(c,-44,-19+drop,88,7,color);
    bar(c,-12,-29,0,-84,'#556773',8);
    box(c,-26,-109,53,49,'#13232e');
    rect(c,-23,-106,47,3,color);
    paw(c,0,-84,1.14,color);
    button(c,0,-116,6,color);
    glow(c,0,-85,74,68,color,y.active?blink*.44:.12);
    glow(c,0,-13,102,24,color,y.active?.68:.27);
    if(y.active){
      const k=-149+sin(time*7)*4;
      path(c,[-16,k-14,0,k-4,16,k-14,16,k-4,0,k+7,-16,k-4],color,ink,2.4);
    }
    c.restore();
    // Aluminium animal transport box. Both planes of the door rise behind
    // the front roof lip. The dog's leap clears the small lower rail.
    const m=global.VanFrame.forProp(e,y.x,1,0,5);
    c.save();c.translate(y.x,g);
    oval(c,0,3,137,15,'#050a16a9');
    m.box(c,-96,-138,94,0,0,79,'#697d7c','#2b3c44');
    box(c,-95,-135,188,128,'#202d3f',3.3);
    box(c,-81,-103,162,100,'#101822');
    for(let i=0;i<11;i++){
      const x=-78+i*15;
      line(c,x,-96,x+10,-19,'#192835',9);
      line(c,x,-96,x+10,-19,'#2c3643',1.65);
    }
    rect(c,-78,-17,155,15,'#5c4c38');
    for(let j=0;j<5;j++)line(c,-76,-13+j*3,76,-14+j*3,j%2?'#806541':'#342d2a',1.4);
    rect(c,-94,-133,186,31,'#345e65');
    rect(c,-92,-126,184,4,'#42767c');
    rect(c,-83,-106,161,4,'#213e4d');
    rect(c,-94,-131,186,3,'#91a39f');
    for(let i=0;i<5;i++){
      const x=-73+28*i;
      line(c,x,-109,x+6,-112,'#213d4899',1.3);
      line(c,x+3,-110,x+8,-112,'#9a997493',.9);
    }
    rect(c,-94,-133,186,3,'#9cc8bd');
    for(const a of [-87,86]){
      screw(c,a,-119,3.4);
      line(c,a-9,-127,a-9,-102,'#193241',1.4);
      line(c,a-8,-127,a-8,-102,'#638188',1.1);
    }
    paw(c,-63,-116,.63,cream);
    c.fillStyle='#ffedc8';c.font='bold 17px Oswald,sans-serif';c.textAlign='center';
    c.fillText(global.I18n.getLang()==='ru'?'СПАСАТЕЛИ':'RESCUE',7,-110,108);
    for(const a of [-87,86]){
      box(c,a-9,-103,18,101,'#556374');
      rect(c,a-6,-99,3,88,'#9f937b');
      for(const h of [-94,-19])screw(c,a,h,3.8);
    }
    c.restore();
    const inside=d.task==='caged'||d.task==='out';
    if(inside)paint(c,e,d);
    c.save();c.translate(y.x,g);
    c.beginPath();c.rect(-81,-101,162,109);c.clip();
    c.translate(0,-100*phase);
    for(let j=0;j<6;j++){
      const x=-75+j*30;
      bar(c,x,-104,x,-9,'#667579',2.4);
      line(c,x-.7,-101,x-.7,-20,'#b3b897',.85);
    }
    box(c,-81,-17,162,14,'#536675');
    rect(c,-79,-16,158,3,'#c7be9a');
    c.restore();
    c.save();c.translate(y.x,g);
    box(c,-102,-8,204,13,'#273b48');
    for(let j=0;j<10;j++)rect(c,-93+j*20,-5,13,4,color);
    box(c,-33,-149,66,14,'#1c2a33');
    for(let j=0;j<4;j++)rect(c,-28+j*15,-146,11,7,color);
    glow(c,0,-144,82,27,color,y.active?blink*.64:.17);
    if(y.active){
      for(let i=0;i<2;i++){
        const x=-47+25*i-6*sin(time*6);
        path(c,[x+7,-181,x-7,-169,x+7,-157,x+17,-157,x+3,-169,x+17,-181],color,ink,2);
      }
    }
    c.restore();
    if(!inside)paint(c,e,d);
  }
  function draw(c,e){
    const t=e.journey,d=t.pup;
    if(t.yard)station(c,e,t);
    else paint(c,e,d);
  }
  global.RescuePass={draw};
})(window);