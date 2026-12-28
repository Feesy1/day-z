// The near tyre leaves the axle in the same coordinate system as the
// existing convoy. Paint the wreck in the rear lane and the live tyre
// in the actor lane so it can pass in front of boots on either renderer.
(function(global){
  'use strict';
  const {min,max,sin,cos,PI,exp}=Math;
  const {line,oval,path,glow,mist}=global.District;
  const ink='#0b1019',hot='#ff5026',mint='#56fbdc',gold='#ffac32';
  const clamp=k=>min(1,max(0,k));
  const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};

  function cell(c,r,time){
    // Steel shutter slides toward the tail. The bars, outline, warning
    // stripe and hands behind it all share the chassis suspension.
    const u=r.open==null?0:clamp((time-r.open)/.258);
    const k=1-(1-u)*(1-u),t=time-r.at;
    rect(c,-159,-161,178,98,ink);
    rect(c,-156,-158,173,92,'#652e26');
    rect(c,-151,-153,164,85,'#100f19');
    line(c,-155,-160,15,-160,'#ae846e',2.5);
    c.save();c.beginPath();c.rect(-155,-157,171,91);c.clip();
    for(let i=0;i<3;i++){
      const n=1-min(1,max(0,r.flung-i*.99));
      if(!n)continue;
      const x=-126+i*52+sin(t*12+i*4)*6,y=-120+cos(t*14.3+i*8)*5;
      c.save();c.translate(x,y);c.rotate(.21*sin(t*8+i*12));
      oval(c,0,20,25,29,'#253133');
      path(c,[-18,1,-17,-13,-6,-21,10,-16,18,-8,14,12,6,22,-9,17],'#3f5147',ink,3);
      path(c,[-14,1,-9,-8,6,-6,15,2,7,9,-9,5],ink);
      oval(c,-7,0,3.8,2.1,'#ffb028');oval(c,6,1,3.8,2.6,'#ff6428');
      glow(c,-1,0,48,32,hot,.41+.32*sin(13*t+i));line(c,-6,12,6,14,ink,3.2);
      c.restore();
    }
    c.translate(-163*k,0);
    for(let i=0;i<10;i++){
      const x=-150+i*18;
      rect(c,x,-160,7,72,ink);
      rect(c,x+1,-158,3,68,i%3===0?'#69717e':'#586573');
      line(c,x+1,-149,x+1,-129,'#a4a8a9',1.2);
    }
    rect(c,-155,-157,174,11,'#484854');
    rect(c,-155,-101,174,38,ink);
    rect(c,-155,-98,173,27,'#932e24');
    for(let j=0;j<7;j++){
      const x=-161+j*28;
      path(c,[x,-73,x+14,-96,x+27,-96,x+13,-73],'#febc62');
    }
    if(!u)for(let j=0;j<2;j++){
      const x=-96+73*j,y=-106-5*sin(10*t+j*4);
      line(c,x-4,y+11,x,y-4,'#1d282e',11);
      for(let i=0;i<4;i++){
        const a=x-5+i*4;
        line(c,a,y,a-3+j*5,y-14+(i%3)*2,ink,5.1);
        line(c,a,y,a-3+j*5,y-14+(i%3)*2,'#869470',2.8);
      }
    }
    c.restore();
    rect(c,-159,-66,178,4,ink);line(c,-148,-68,12,-68,'#97705e',2.1);
  }
  function chassis(c,e,r){
    const assets=global.GameRenderer.images,img=assets.prop_convoy_van_body,wheel=assets.prop_convoy_wheel;
    const t=e.time-r.at,a=max(0,t-r.brake),x=r.x,y=e.groundY-27;
    const scl=.945;
    const m=global.VanFrame.forProp(e,x,scl,210,205,-27,-1);
    const spring=r.detached?1-cos(a*22)*exp(-a*5.7):0;
    const lean=clamp(t/r.brake)*.024+.037*spring;
    c.save();c.translate(x,y);c.scale(-scl,scl);c.lineJoin='round';
    const flash=r.detached?.26+.22*sin(t*6):.57+.4*sin(t*23);
    for(let i=0;i<2;i++){
      const u=i?97:-95;
      oval(c,u,0,67,6,'#0c102191');
      if(!r.detached)line(c,u-221,2,u,1,'#10162361',6);
    }
    if(!r.detached||a<1.46){
      glow(c,65,-3,380,29,hot,flash*.53);
      glow(c,196,2,358,25,gold,.4);
      path(c,[147,-108,501,-49,620,-7,157,-88],'#ffda842b');
    }
    if(img?.width&&wheel?.width)m.runningGear(c,wheel,r,r.angle);
    else oval(c,0,1,221,24,'#050611bf');
    c.save();c.translate(0,-62+spring*8+(r.detached?0:sin(t*24)*2.5));c.rotate(lean);c.translate(0,62);
    if(img?.width)m.body(c,img,r,true);
    else{
      path(c,[-203,-18,-209,-119,-171,-168,70,-168,127,-115,170,-101,208,-26],'#444d59',ink,5);
      rect(c,27,-157,57,51,ink);
    }
    cell(c,r,e.time);
    // Muzzle-height light catches the broken glazing and the grille.
    path(c,[29,-147,71,-147,94,-114,28,-114],'#181924',ink,2.5);
    path(c,[31,-145,41,-136,38,-127,53,-129,60,-115,32,-116],'#454453');
    path(c,[52,-136,67,-134,72,-125,68,-116,54,-116,50,-124],'#425547',ink,2);
    oval(c,68,-126,4,2.5,'#ff711f');
    for(const n of [38,71,82]){
      line(c,n,-145,65,-130,'#a5e1e980',1.25);
      line(c,65,-130,81,-115,'#a5e1e980',1.25);
    }
    rect(c,-9,-181,58,12,ink);
    rect(c,-6,-179,52,7,'#ad2c20');
    rect(c,-2,-178,44,5,'#ff6a41');
    glow(c,19,-175,189,104,hot,flash);
    glow(c,19,-176,287,8,hot,flash*.34);
    glow(c,156,-83,111,74,gold,.57/(1+a*3));
    glow(c,-152,-77,76,45,hot,.19);
    c.restore();
    if(wheel?.width){
      c.save();c.translate(-210,-205);
      m.wheel(c,121.5,165,0,r.angle+.35,wheel,true);
      if(!r.detached)m.wheel(c,321.5,165,0,r.angle,wheel,true);
      c.restore();
    }else{
      oval(c,-89,-40,40,40,ink);
      if(!r.detached)oval(c,112,-40,40,40,ink);
    }
    if(r.detached){
      const dz=spring*12;
      oval(c,112,-40+dz,20,20,ink);oval(c,112,-40+dz,16,16,'#805440');
      oval(c,112,-40+dz,11,11,'#372a2d');
      glow(c,112,-40+dz,111,87,hot,.63/(1+a*4));
      for(let j=0;j<4;j++){
        const q=(e.time*.9+j*.25)%1;
        mist(c,140-q*51+27*sin(j*6.92+t),-112-q*115,67+93*q,46+76*q,.38*(1-q));
      }
      if(a<.67)for(let j=1;j<=9;j++){
        const d=(j*.11+a*1.56)%1;
        line(c,118-101*d,-5-14*sin(d*PI+j*.18),101-103*d,-4-19*sin(d*PI+j*.18),j%3?'#ffc458':'#fff4bf',1.8);
      }
    }
    if(t<r.brake+1.4)for(let i=0;i<6;i++){
      const d=(i/6+t*1.44)%1;
      mist(c,(i%2?-93:100)-d*126,-5-23*d,49+91*d,17+33*d,.46*(1-d)*clamp(1.38-a));
    }
    c.restore();
  }
  function back(c,e,r){
    if(r.at==null||r.x<e.cameraX-316||r.x>e.cameraX+e.viewWidth+428)return;
    chassis(c,e,r);
  }
  function guide(c,e,r){
    const p=e.player,dir=r.primed?1:-1;
    const t=e.time-r.at;
    const k=clamp(t*6)*clamp((r.wheel?r.wheel.x-p.x:200)/167);
    const pulse=.5+.5*sin(t*16);
    c.save();c.translate(p.x+dir*(51+6*pulse),e.groundY+3);c.scale(dir,1);
    c.globalAlpha*=k;
    glow(c,12,0,124,39,r.primed?mint:gold,.57);
    for(let i=0;i<2;i++){
      const x=i*18;
      path(c,[x,-8,x+11,-8,x+22,0,x+11,8,x,8,x+10,0],r.primed?'#89fff2':'#ffd170',ink,2.4);
    }
    c.restore();
  }
  function front(c,e,r){
    if(r.at==null)return;
    const w=r.wheel;
    if(e.onRoad&&!w?.out)guide(c,e,r);
    if(!w||w.x<e.cameraX-117||w.x>e.cameraX+e.viewWidth+117)return;
    const fade=w.fade==null?1:clamp(1-(e.time-w.fade)*3.2);
    if(!fade)return;
    const image=global.GameRenderer.images.prop_convoy_wheel;
    const x=w.x,y=e.groundY-w.h;
    const fresh=!w.spent,bright=r.primed?mint:gold;
    c.save();c.globalAlpha*=fade;
    const down=1/(1+max(0,w.h-39)*.026);
    c.save();c.globalAlpha*=down;
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),x-79,e.groundY-13,151,27);
    if(fresh)glow(c,x,e.groundY,174,23,bright,.42);
    c.restore();
    if(fresh&&!global.VfxSystem.reduced){
      for(let j=0;j<4;j++){
        const d=(j+.75)*.25;
        const u=(j*31)%49-25;
        line(c,x-w.v*.035,y+u,x-w.v*.164*d,y+u*.56+(w.vh||0)*.071,
          r.primed?'#5eefd8ad':'#ffb458b3',1.25+j*.52);
      }
    }
    c.translate(x,y);
    if(image?.width){
      const m=global.VanFrame.forProp(e,x,1,0,0,-w.h);
      m.wheel(c,0,0,0,w.a,image,false);
    }else{
      oval(c,0,0,39,39,ink);oval(c,0,0,24,24,'#857775');
    }
    if(fresh){
      c.rotate(w.a);
      c.strokeStyle=r.primed?'#9cffe7':'#ffc35b';c.lineWidth=3.4;
      for(let j=0;j<4;j++){
        c.beginPath();c.arc(0,0,32,j*1.57,j*1.57+1.12);c.stroke();
      }
      glow(c,0,0,88,88,bright,r.power===2?.47:.19);
    }
    c.restore();
  }
  global.RunawayPass={back,front};
})(window);
