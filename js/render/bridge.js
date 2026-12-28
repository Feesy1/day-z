// Suspension span above the flooded boulevard. The city has a much longer
// baseline than the road tiles. A second cable plane travels below it.
(function(global){
  'use strict';
  const D=global.District,S=global.DistrictSky;
  const {path,oval,line,glow,mod,fire}=D;
  const {sin,cos}=Math;
  const dark='#111926';
  const deck=354;
  function rivet(c,x,y,shine){
    oval(c,x,y,2.4,2.35,'#0e1929');
    oval(c,x-.7,y-.9,1.35,1.1,shine);
  }
  function pylon(c,d,x,depth){
    const sc=depth ? .78:1;
    if(x<-136||x>d.w+136)return;
    const eye=d.w*.5;
    // The front plate is 82 units closer to the camera. Its side changes
    // sign as it passes the centre of the frame.
    const dx=(eye-x)*.065/sc;
    const front=depth?'#334357':'#283344',wall=depth?'#263346':'#172334';
    const bevel=depth?'#566375':'#5c5960';
    c.save();c.translate(x,deck);c.scale(sc,sc);
    const top=Math.min(-400,(d.top-deck)/sc-3);
    const lip=dx>0?24:-24;
    path(c,[lip,top,lip+dx,top,lip+dx,-13,lip,0],wall,dark,2);
    line(c,lip+dx*.7,top,lip+dx*.7,-8,'#465064',1.2);
    c.fillStyle=front;c.fillRect(-24,top,48,-top);
    c.fillStyle=wall;c.fillRect(-15,top,24,-top);
    for(const x of [-24,-17,9,16,24])line(c,x,top,x,0,dark,x===24||x===-24?3:1.75);
    for(const x of [-22,11,22])line(c,x,top,x,0,bevel,1.6);
    for(let i=0;i<5;i++){
      const y=-15-i*103;
      c.fillStyle=wall;c.fillRect(-24,y-6,48,13);
      line(c,-24,y-6,24,y-6,bevel,1.5);
      line(c,-24,y+6,24,y+6,dark,2);
      if(!depth && !d.low){
        rivet(c,-19,y,'#8a7f75');rivet(c,19,y,'#8a7f75');
        rivet(c,-8,y,'#596374');rivet(c,6,y,'#596374');
      }
    }
    path(c,[-24,-69,-52,-20,-52,0,-24,0],front,dark,2);
    path(c,[24,-69,52,-20,52,0,24,0],front,dark,2);
    c.restore();
  }

  function suspension(c,d,depth){
    const span=depth?1533:1920;
    const shift=depth?318:127;
    const cam=d.cam*(depth ? .455:.704);
    const index=Math.floor((cam-shift)/span);
    const ink=depth?'#1d3043':dark;
    const tone=depth?'#526272':'#4c505a';
    const base=depth?222:145;
    // Catenary sampled at uniformly spaced vertical suspenders.
    const sag=x=>base-(depth?344:416)*(x*2-1)**2;
    const sway=d.reduced?0:1.75*Math.sin(d.t*1.35+depth*3.47);
    for(let i=index;i*span+shift<cam+d.w+100;i++){
      const start=i*span+shift-cam;
      c.beginPath();
      for(let j=1;j<17;j++){
        const f=j/17,x=start+span*f,y=sag(f);
        if(x<-18||x>d.w+18)continue;
        c.moveTo(x,deck);
        c.quadraticCurveTo(x+sway,(y+deck)*.5,x,y);
        if(!depth && j%4===0){
          c.moveTo(x+7,deck);
          c.lineTo(x+7,y);
        }
      }
      c.lineWidth=depth?1.7:2.7;c.strokeStyle=ink;c.stroke();
      c.beginPath();
      c.moveTo(start,sag(0));
      c.quadraticCurveTo(start+.5*span,2*base-sag(0),start+span,sag(1));
      c.lineWidth=depth?5:9;c.strokeStyle=ink;c.stroke();
      c.lineWidth=depth?1.6:4;c.strokeStyle=tone;c.stroke();
      if(!depth){
        for(let j=1;j<17;j++){
          const x=start+span*j/17;
          if(x<-10||x>d.w+10)continue;
          const y=sag(j/17);
          c.fillStyle=ink;c.fillRect(x-4,y-5,8,12);
          c.fillStyle='#857d74';c.fillRect(x-3,y-3,6,2);
        }
      }
      pylon(c,d,start,depth);
    }
  }
  function streetLamp(c,d,x,side,k){
    if(x<-92||x>d.w+92)return;
    const t=d.t;
    const power=.91+.047*sin(t*9+k)+(k%5===0&&mod(t+k,7.56)<.18?-.42:0);
    c.save();c.translate(x,224);c.scale(side,1);
    line(c,17,134,17,9,dark,5.5);
    line(c,16,134,16,10,'#785944',1.4);
    line(c,17,9,5,0,dark,5);
    c.rotate(.37);
    oval(c,0,0,15,6,dark);
    oval(c,0,.4,12,4,'#f8a84e');
    oval(c,1,1,9,2.7,'#ffec9c');
    c.restore();
    glow(c,x,225,129,132,'#ff9e4b',.53*power);
    glow(c,x,225,56,47,'#ffa42e',.76*power);
  }

  function overhead(c,d,x,k){
    if(x<-392||x>d.w+33)return;
    const offset=(d.w*.5-x-160)*.026;
    c.save();c.translate(x,0);
    c.transform(1,-.068,offset/290,1,-offset,0);
    const y=95;
    for(const u of [0,328]){
      line(c,u,383,u,62,dark,12);line(c,u-1,383,u-1,62,'#384252',6);
      line(c,u-3,383,u-3,62,'#555964',1.3);
      if(u)line(c,u,141,u-38,110,dark,4.6);
      else line(c,u,173,47,105,dark,5.5);
    }
    for(let j=0;j<15;j++){
      const u=j*22;
      line(c,u,y+(j%2?14:-15),u+22,y+(j%2?-15:14),dark,3.8);
    }
    for(const h of [y-15,y+14]){
      line(c,0,h,328,h,dark,7);
      line(c,0,h-1,328,h-1,'#43444b',2.45);
    }
    const torn=k%3===0;
    c.translate(56,y);
    if(torn)c.rotate(.092+.016*sin(d.t*2.7));
    path(c,[-22,-36,218,-36,220,43,-22,43],'#283e48',dark,4.2);
    c.strokeStyle='#8c9a90';c.lineWidth=2;
    c.strokeRect(-16,-30,230,67);
    c.fillStyle='#314951';c.fillRect(-11,-27,220,20);
    const open=d.e.convoyVan?.rush>0 || d.e.route?.posts?.index>0;
    const col=open?'#92dbb1':'#d7ab65';
    const lane=mod(k,3);
    if(!open){
      path(c,[16,-20,-3,19,37,19],col,'#152131',3);
      line(c,16,-7,16,5,'#182232',4);oval(c,16,11,2,2,'#182232');
    }else{
      line(c,2,2,14,14,col,6);line(c,14,14,34,-13,col,6);
    }
    // Painted routes, not HUD navigation or an interactive sign.
    for(let j=0;j<3;j++){
      const a=67+j*58,go=open||lane!==j;
      if(go){
        line(c,a,14,a,-8,'#aec1b3',6);
        path(c,[a-13,1,a,-17,a+13,1],'#aec1b3');
      }else{
        line(c,a-9,11,a+10,-12,'#b95642',6);
        line(c,a+10,11,a-9,-12,'#b95642',6);
      }
      const lit=go?'#72c6aa':'#ff6c42';
      c.fillStyle=dark;c.fillRect(a-13,21,26,10);
      c.fillStyle=lit;c.fillRect(a-10,23,20,4);
      if(!go)glow(c,a,23,85,54,lit,.44+.29*sin(d.t*6));
    }
    for(let i=0;i<14;i++){
      const xx=mod(i*47,208),yy=mod(i*33,56)-25;
      line(c,xx,yy,xx+3+i%6,yy-2,'#152130b5');
    }
    c.restore();
  }

  function foreground(c,d,p){
    const j=p.j;
    if(j%2 && d.top<57)overhead(c,d,819,j);
    for(const [x,side] of [[162,1],[522,1],[827,-1],[1171,-1]])streetLamp(c,d,x,side,j+x);
    // Keep the original wreck silhouettes and parapet at road depth.
    c.save();c.beginPath();
    c.moveTo(0,359);c.lineTo(0,350);c.lineTo(33,349);c.lineTo(50,342);
    c.lineTo(111,343);c.lineTo(144,357);
    c.lineTo(803,357);c.lineTo(843,353);c.lineTo(868,338);c.lineTo(956,338);
    c.lineTo(985,354);c.lineTo(1011,338);c.lineTo(1083,338);
    c.lineTo(1104,356);c.lineTo(d.span,356);c.lineTo(d.span,396);c.lineTo(0,396);
    c.closePath();c.clip();c.drawImage(d.bg,0,0,d.span+.6,720);c.restore();
    const x=1036;
    if(p.x+x>-130 && p.x+x<d.w+122){
      fire(c,x,378,.97,d.t+j*.57,d.low);
      glow(c,x,399,248,35,'#ff7d43',.65);
    }
  }
  function render(c,d){
    S.horizon(c,d,356);
    const dirs=(d.m?.day||3)%2 ? 1 : -1;
    const x=mod(672+d.t*126-d.cam*.22*dirs,2596)-222;
    const y=Math.min(278,Math.max(136,d.top+108))+sin(d.t*.73)*19+sin(d.t*1.9)*3;
    S.helicopter(c,d,dirs>0?x:d.w-x,y,d.top>72 ? .49 : .61,dirs,346);
    c.save();c.beginPath();c.rect(-12,d.top-8,d.w+24,364-d.top);c.clip();
    suspension(c,d,1);
    suspension(c,d,0);
    c.restore();
    D.tiles(c,d,foreground,81);
  }
  D.rooms.overpass=render;
})(window);
