// After an explosion, retain a low burned-out hull on the same lane.
// Detached parts leave the actual sockets in the illustration and settle
// after a short ballistic flight. No separate objects in the gameplay list.
(function(global){
  'use strict';
  const {path,line,layer,oval,glow,mist,clamp}=global.District;
  const {sin,cos,min,max,PI}=Math;
  const ink='#0b1019';
  let wreck,tyre,source;
  function paint(img){
    if(source===img)return;
    const c=layer(428,210);
    source=img;
    c.drawImage(img,0,0,428,210);
    c.globalCompositeOperation='source-atop';
    const ramp=c.createLinearGradient(0,20,0,205);
    ramp.addColorStop(0,'#1d1424f9');ramp.addColorStop(.51,'#251824be');
    ramp.addColorStop(1,'#11131ce8');c.fillStyle=ramp;c.fillRect(0,0,428,210);
    for(let i=0;i<206;i++){
      const x=(i*883)%428,y=98+i*29%75;
      c.globalAlpha=.21+(i%5)*.11;
      line(c,x,y,x+i%23,y-2-i%4,i%4?'#0c0b12':'#804234',.75+i%3);
    }
    c.globalAlpha=1;c.globalCompositeOperation='destination-out';
    // Shattered roof, empty front arch and the torn leading edge.
    path(c,[0,0,428,0,428,137,374,143,356,125,317,119,283,137,
      289,96,268,98,254,89,234,98,210,90,202,102,175,95,156,102,
      134,94,105,100,81,91,46,99,36,95,0,107],ink);
    oval(c,334,171,41.5,43,ink);
    c.globalCompositeOperation='source-over';
    path(c,[101,95,121,53,179,45,204,62,229,56,255,69,279,95,270,99,250,77,
      225,68,207,75,179,55,126,60,109,96],'#2e2a36',ink,3.8);
    // Folded B pillar and warped handle.
    line(c,182,54,190,97,ink,10);line(c,184,55,191,94,'#665051',2.2);
    line(c,129,53,179,48,'#84655b',2.5);
    line(c,157,127,254,120,ink,4);
    line(c,157,128,203,127,'#926250',1.8);
    for(let i=0;i<15;i++){
      const x=61+i*83%220,y=105+i*47%55;
      oval(c,x,y,3+i%3,3+i%2,'#674536');oval(c,x,y,2+i%3,2+i%2,ink);
    }
    wreck=c.canvas;
    const w=layer(84,84);
    w.beginPath();w.arc(42,42,39,0,2*PI);w.clip();
    w.drawImage(img,-292,-128,428,210);
    w.fillStyle='#160d1680';w.fillRect(0,0,84,84);
    w.strokeStyle='#080b12';w.lineWidth=7;
    w.beginPath();w.arc(42,42,38,0,2*PI);w.stroke();
    tyre=w.canvas;
  }
  function fumes(c,h,t,x,y){
    const duration=h.kind==='alarm_car'?5.4:3.1;
    if(t>=duration)return;
    const w=clamp((duration-t)*.58);
    glow(c,x,y,158,99,'#ee500b',w*(.47+.12*sin(14*t)));
    glow(c,x,4,158,27,'#f9590b',w*(.36+.09*sin(11*t)));
    const reduced=global.VfxSystem.reduced;
    const v=clamp((t-.05)*2.8);
    const count=reduced?3:5;
    for(let j=0;j<count;j++){
      const u=(t*.47+j/count)%1;
      const r=28+80*u;
      mist(c,x+u*(28+24*sin(4*t+j)),y-u*159,r*1.41,r,w*v*(1-u)*.74);
      if(reduced)continue;
      const q=(t*1.36+j*.2)%1;
      line(c,x-24+9*j+11*q,y-60*q,x-22+9*j+11*q,y-60*q+4,
        j%2?'#ff8b38':'#ffd893',2.4*(1-q)*w);
    }
  }

  function chassis(c,e,h,t,s){
    const g=global.GameRenderer;
    const art=g._streetCar(g.images.prop_alarm_car);
    if(!art?.width)return;
    paint(art);
    const low=global.VfxSystem.reduced;
    const k=clamp(t/.67);
    const jump=(low?2.55:4)*k*(1-k);
    const bump=sin(28*t)*Math.exp(-4.3*t)*(low?.48:1);
    const sc=.843;
    c.save();c.scale(sc,sc);c.translate(-214,-209);
    const m=global.VanFrame.forProp(e,h.x,sc,214,209,h.y+6-e.groundY+s);
    const soft=g._getSoftShadowSprite();
    c.drawImage(soft,-58,194,548,39);c.drawImage(soft,4,188,430,33);
    c.save();c.translate(104,206);c.rotate(.086*k+bump*.18);
    c.translate(-104,-206-25*jump);c.lineJoin='round';
    m.strip(c,12,149,393,149,3,95,'#131420');
    m.strip(c,84,93,285,94,0,86,'#1e1820');
    m.strip(c,123,54,176,45,0,83,'#493338');
    m.strip(c,178,45,227,57,0,83,'#392c35');
    m.stroke(c,182,47,181,47,0,87,ink,5);
    m.stroke(c,275,109,303,95,6,92,'#5f3327',5);
    // Bent axle and brake disc exposed by the flying front wheel.
    oval(c,334,168,41,38,'#0c0f19');
    line(c,293,179,376,147,'#44353b',7);
    oval(c,334,169,17,17,'#51434a');oval(c,334,169,12,12,ink);
    oval(c,334,169,5,5,'#93614b');
    c.save();c.translate(287,118);c.rotate(-.27-k*.43+bump*.41-1.6*jump);
    path(c,[-3,-7,44,-18,61,-13,110,-12,128,2,97,3,71,-2,53,5,31,-1,0,4],'#39333c',ink,3.8);
    line(c,4,-6,42,-15,'#896757',2);line(c,80,-10,111,-11,'#645053',2);c.restore();
    c.drawImage(wreck,0,0,428,210);
    c.restore();
    const roll=clamp(t/1.49);
    const r=(low?2.9:4)*max(0,1-t/.76)*clamp(t/.76);
    const hop=t<.76?0:Math.abs(sin((t-.76)*9))*Math.exp(-4.7*(t-.76))*(low?.22:.38);
    const x=334+139*roll*(2-roll);
    c.drawImage(soft,x-57,204,114,14);
    c.save();c.translate(x,170-155*(r+hop));
    c.rotate(roll*5.2);
    c.drawImage(tyre,-42,-42);c.restore();
    // The strobe tears free. The lens continues to flash as the last
    // of its stored charge drains and the base tumbles to the ground.
    const a=clamp(t/.8);
    c.save();c.translate(209-179*a,12+183*a-(low?316:462)*a*(1-a));c.rotate(-a*12.77);
    path(c,[-12,8,-9,-9,-6,-12,7,-12,11,-8,13,9],a>.79?'#48262b':'#9d3037',ink,2.4);
    c.fillStyle=ink;c.fillRect(-16,6,32,8);line(c,-14,8,13,8,'#63646c',1.8);
    line(c,-7,4,-5,-8,a>.79?'#674446':'#fc9572',3.4);
    glow(c,0,0,55,48,'#ff4322',.58*(1-a));c.restore();
    // Coals under the bonnet recede before the smoke plume clears.
    if(t<4.96){
      const k=clamp((4.96-t)/1.64);
      glow(c,331,117,163,111,'#fc520f',k*.47);
      global.District.fire(c,330,126,k*.83,t+.62,true);
      if(!low)global.District.fire(c,364,130,k*.55,t+1.1,true);
    }
    c.restore();
    fumes(c,h,t,104,-69);
  }

  function vessel(c,e,h,t){
    const soft=global.GameRenderer._getSoftShadowSprite();
    c.drawImage(soft,-146,-22,292,46);
    c.save();
    c.scale(h.outward||1,1);
    const jump=clamp(t/.7);
    for(const s of [-1,1]){
      const x=54*s;
      path(c,[x-19,1,x-16,-7,x-4,-10,x+6*s,-26,x+12*s,-12,x+16,-5,x+18,2],
        '#30212a',ink,2);
      line(c,x-11,-5,x+11,-5,'#784637',1.8);
    }
    path(c,[-78,-12,-58,-31,-42,-23,-33,-35,-16,-11,4,-17,24,-33,
      41,-21,55,-24,87,-39,65,-7,27,-4,-68,-6],'#492630',ink,2.4);
    c.save();
    c.translate(73+jump*63,-70+jump*59-536*jump*(1-jump));
    c.rotate(9.43*jump);
    c.scale(1,1-.74*jump**6);
    oval(c,0,0,34,41,ink);oval(c,0,0,31,37,'#70423b');oval(c,0,0,26,32,'#241925');
    for(let j=0;j<8;j++)oval(c,28*cos(j*PI/4),34*sin(j*PI/4),1.6,2,'#b0795c');
    c.restore();
    const a=clamp(t/.9);
    c.save();c.translate(35-166*a,-146+138*a-328*a*(1-a));c.rotate(-12*a);
    line(c,0,0,0,11,ink,6);
    oval(c,0,0,10,10,ink);oval(c,0,0,7,7,a<.87?'#d8b27f':'#a1836a');
    line(c,0,0,-4,4,ink,1.8);c.restore();
    c.restore();
    fumes(c,h,t,-32,-21);
  }
  function draw(c,h,t){
    const e=global.GameEngine;
    const lift=(h.vanLane??!!e.convoyVan)?37:0;
    const age=t-h.ruinedAt;
    if(!Number.isFinite(age)||age<0)return;
    c.save();c.translate(h.x,h.y+6+lift);c.lineJoin='round';
    if(h.kind==='alarm_car')chassis(c,e,h,age,lift);
    else if(h.kind==='fuel_tank')vessel(c,e,h,age);
    c.restore();
  }
  global.RoadWreck={draw};
})(window);