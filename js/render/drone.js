// Retrieval drone. All of the light, winch and cargo motion is local to
// the landing pad. Its hit area is always the circle on the ground.
(function(global){
  'use strict';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  function polygon(g,points,colour,line=1.8){
    g.beginPath();g.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();g.fillStyle=colour;g.fill();
    if(line){g.strokeStyle='#101523';g.lineWidth=line;g.stroke();}
  }
  function rotor(g,x,t,side) {
    g.save();g.translate(x,-11);
    g.strokeStyle='#12192b';g.lineWidth=7;
    g.beginPath();g.moveTo(0,6);g.lineTo(0,-12);g.stroke();
    g.fillStyle='#77939e';g.fillRect(-2,-12,2,13);
    const blade=Math.cos(t*38+side*2);
    g.fillStyle='#bee9ff38';g.beginPath();g.ellipse(0,-11,32,5,0,0,Math.PI*2);g.fill();
    g.fillStyle='#f6fafba2';g.fillRect(-31,-12,62,.85);
    g.strokeStyle='#a1bdc9';g.lineWidth=2.3;
    g.beginPath();g.moveTo(-32*blade,-11-4*Math.sin(t*38));
    g.lineTo(32*blade,-11+4*Math.sin(t*38));g.stroke();
    polygon(g,[-14,1,-9,-5,9,-5,13,0,9,10,-10,10],'#38475a');
    polygon(g,[-12,0,-8,-4,8,-4,10,0],'#d2d6c6',.8);
    g.fillStyle='#141d2e';g.fillRect(-8,2,16,6);
    g.fillStyle=side>0?'#84f7ff':'#ff7745';g.fillRect(-5,3,10,2.4);
    g.restore();
  }
  function draw(g,props,image,x,t) {
    const d=props.drone, e=global.GameEngine;
    const age=t-d.t;
    const arrive=d.handoff ? ease(clamp((age-.56)/Math.max(.74,d.turn))) : 1;
    const travel=d.turn>0?Math.sin(arrive*Math.PI):0;
    const scan=props.carryingBioCase || props.bioCasesDelivered;
    const leave=props.bioCasesDelivered ? ease(clamp((age-.55)/.49)) : 0;
    const teaching=e.dayConfig?.day===2 && e.touchLayout;
    const h=(teaching ? 177 : Math.min(251,e.groundY*.56))+travel*34+Math.sin(t*3.2)*4+leave*94;
    const shift=global.CaseEffect.sortie(e,d);
    const dx=Math.cos(t*1.73)*5+shift;
    const glow=global.GameRenderer._getGlowSprite('54, 184, 255');
    const pickup=d.handoff && age<.68;
    const lift=ease(clamp(age/.49)), hook=pickup?lift:1;
    const startY=d.boxY??-69;
    const cy=startY+(-h+30-startY)*hook;
    const cx=pickup?(d.boxX-x)*(1-lift)+dx*lift:dx;
    g.save();g.lineJoin='round';
    g.globalCompositeOperation='lighter';
    const cone=g.createLinearGradient(0,-h,0,0);
    cone.addColorStop(0,'#83ecffe0');cone.addColorStop(.28,'#69ccff2a');
    cone.addColorStop(.82,'#44cbff55');cone.addColorStop(1,'#52d4ff99');
    g.globalAlpha=(scan?.8:.38)*(1-travel*.84)*(1-leave)*(1-clamp(Math.abs(shift)/160));
    g.fillStyle=cone;
    g.beginPath();g.moveTo(dx-6,-h+18);g.lineTo(-86,0);
    g.quadraticCurveTo(0,19,86,0);g.lineTo(dx+6,-h+18);g.fill();
    g.drawImage(glow,-130,-28,260,53);
    g.restore();
    g.save();g.lineJoin='round';
    if(pickup && image?.width){
      g.save();
      const f=clamp(1-(age-.51)/.16);
      g.globalAlpha=f;
      const dh=48-21*hook, dw=dh*(.76+.33*hook);
      g.strokeStyle='#a8f3ff';g.lineWidth=1.4;
      for(const sign of [-1,1]){
        g.beginPath();g.moveTo(dx+sign*7,-h+14);
        g.lineTo(cx+sign*dw*.28,cy-7);g.stroke();
      }
      g.translate(cx,cy);g.rotate((d.boxAngle??-.16)*(1-lift));
      g.scale(d.boxDir||1,1);
      global.Cargo.suspended(g,image,x+cx,cy,dw,dh*.82,d.boxDir||1);
      g.globalCompositeOperation='lighter';g.globalAlpha*=.48;
      g.drawImage(glow,-dw,-dh,dw*2,dh*2);
      g.restore();
    }
    if(e.dayConfig?.day===22&&!pickup)global.CasePass.gun(g,e,d,dx,14-h);
    const bank=Math.sign(d.to-d.from)*travel*.17+(shift?Math.sign(shift)*.14*
      (d.field.withdraw!=null?-1:clamp(1-(t-d.field.start)/.52)):0);
    g.translate(dx,-h);g.rotate(bank+.035*Math.sin(t*2.7));
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      polygon(g,[13,-6,51,-13,55,-6,15,5],'#40536b',2.2);
      polygon(g,[21,-6,50,-11,50,-9,21,-4],'#a2bbbe',0);
      g.strokeStyle='#101826';g.lineWidth=4;
      g.beginPath();g.moveTo(18,6);g.lineTo(24,18);g.lineTo(32,18);g.stroke();
      g.restore();
      rotor(g,dir*54,t,dir);
    }
    polygon(g,[-34,-7,-24,-15,21,-15,33,-7,26,10,15,15,-16,15,-26,10],'#37475c',2.6);
    polygon(g,[-32,-7,-22,-14,20,-14,30,-7,18,-2,-18,-2],'#b1c8cc');
    polygon(g,[-17,-13,-12,-18,11,-18,16,-13,12,-7,-11,-7],'#f4af45');
    g.fillStyle='#ffe2a6';g.fillRect(-11,-16,22,3);
    for(const x of [-23,14]){
      g.fillStyle='#111f31';g.fillRect(x,1,9,6);
      g.fillStyle='#81f3ff';g.fillRect(x+1,2,7,2);
    }
    g.translate(0,9);
    for(const [r,fill] of [[12,'#0e1221'],[9,'#516679'],[7,'#153e56'],[4,'#a5fcff']]){
      g.fillStyle=fill;g.beginPath();g.arc(0,2,r,0,Math.PI*2);g.fill();
    }
    g.globalCompositeOperation='lighter';g.globalAlpha=scan?.86:.36;
    g.drawImage(glow,-37,-20,74,60);
    g.restore();
  }

  // Pivot the sling with the spine. On a turn it disappears behind the
  // torso and reappears on the other shoulder while the feet finish turning.
  function carry(g,p,m,image,e){
    const d=global.PropsSystem?.drone;
    if(!d||!image?.width)return;
    const t=e.time;
    const motion=global.AlexMotion;
    const w=m?.waist?motion.pr(m.waist):null;
    const waistX=w?w[0]*motion.scale:0,waistY=w?w[1]*motion.scale:-61;
    const turn=p._alexMotion?.turn;
    const swing=turn?ease(clamp(turn.age/.138)):1;
    const angle=m?.lean??.15;
    const lean=angle-.056+.027*Math.sin((p._alexMotion?.cycle||0)*6.283);
    const reach=2*swing-1;
    const lateral=-32.7*reach;
    const ax=waistX+lateral*Math.cos(angle)+15*Math.sin(angle);
    const ay=waistY+lateral*Math.sin(angle)-15*Math.cos(angle);
    const lift=ease(clamp((t-(d.collectedAt??-1))/.202));
    const dx=p.x+p.facing*ax,dy=p.y-(p.jumpZ||0)+ay;
    const collectX=d.collectX??dx;
    const x=collectX+(dx-collectX)*lift;
    const y=e.groundY-28+(dy-e.groundY+28)*lift-32*Math.sin(lift*Math.PI);
    const dir=p.facing*(reach<0?-1:1);
    const a=lean*p.facing*lift-Math.sin(lift*Math.PI)*.44*p.facing;
    d.socket={x:x-p.x,y:y-p.y,angle:a,dir,t};
    const w0=(68-31*lift)*(.67+.33*Math.abs(reach));
    const dh=64-15*lift;
    g.save();
    g.translate(x,y);g.rotate(a);g.scale(dir,1);
    if(lift>.64){
      g.save();g.globalAlpha*=clamp((lift-.64)/.36);
      g.lineJoin='round';
      g.beginPath();g.moveTo(33,-15);g.lineTo(22,-22);g.lineTo(5,-15);
      g.lineTo(4,11);g.lineTo(21,19);g.lineTo(31,15);
      g.strokeStyle='#090c14';g.lineWidth=7.6;g.stroke();
      g.strokeStyle='#7d6546';g.lineWidth=4.2;g.stroke();
      g.restore();
    }
    global.Cargo.suspended(g,image,x,y-e.groundY,w0,dh*.79,dir);
    if(lift>.92&&e.dayConfig.day!==2)pack(g,w0,t,d);
    g.restore();
  }

  function pack(g,w,t,d){
    if(!d)return;
    const x=-w*.494, flash=t-d.pulseAt<2.1;
    const fx=global.CaseEffect, tint=fx.colours[fx.kinds[global.GameEngine.dayConfig.day]]||'#79f6dc';
    g.fillStyle='#101c27';g.fillRect(x-1,-11,7,23);
    for(let i=0;i<2;i++){
      g.fillStyle=i<d.charge?tint:'#245866';g.fillRect(x,2-i*11,5,8);
    }
    if(!d.charge)return;
    g.save();g.globalCompositeOperation='lighter';
    g.globalAlpha=flash?.91:.42;
    global.CombatSignals.glow(g,x+3,0,56,64,tint,1);
    if(flash) {
      for(let j=0;j<5;j++) {
        const u=(t*2.75+j*.618)%1;
        g.fillStyle=tint;g.globalAlpha=.78*(1-u);
        g.fillRect(x-78*u,14*Math.sin(j+u),3+12*u,1.3);
      }
    }
    g.restore();
  }
  function raid(g,props,image,t){
    const box=props.bioCases[props.bioCasesCollected];
    if(!box||box.collected||!image?.width)return;
    const z=box.raider,r=z?.raidCase,f=box.fall;
    if(!f&&!r?.lift)return;
    let x,y,angle,dir,w,h;
    if(f){
      const u=clamp((t-f.at)/.32);
      x=f.x+(box.x-f.x)*u;
      dir=f.dir;
      angle=dir*(.17*Math.sin(u*Math.PI)-.41*Math.sin(2*u*Math.PI));
      y=f.y-(f.y+26)*u-35*Math.sin(u*Math.PI);
      w=52+14*u;
      h=40+10*u;
    }else{
      const k=ease(clamp((t-r.lift)/.178));
      const hand=z._paintedPose?.grip;
      const armX=z.x-z.facing*(hand?.[0]??29);
      const armY=hand?.[1]??-62;
      dir=z.facing;
      x=r.at+(armX-r.at)*k;
      y=Math.min(-23,-25+(armY+52)*k);
      w=66-14*k;h=50-10*k;
      const swing=Math.sin((z.walkDistance||0)/22)*.16;
      angle=dir*k*(swing-.13)*(z._moveBlend||0);
      if(k>.21){
        g.save();g.translate(armX,box.y+armY);
        g.beginPath();g.moveTo(x-armX-11,y-armY-15);
        g.lineTo(-4,-2);g.lineTo(3,-2);g.lineTo(x-armX+11,y-armY-15);
        g.lineWidth=5;g.strokeStyle='#09131d';g.stroke();
        g.lineWidth=2;g.strokeStyle='#b8adb2';g.stroke();
        g.restore();
      }
    }
    const glow=global.GameRenderer._getGlowSprite('55, 247, 126');
    g.save();
    g.translate(x,box.y);
    g.drawImage(global.GameRenderer._getSoftShadowSprite(),-31,-6,62,11);
    g.translate(0,y);
    g.rotate(angle);
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.44+.13*Math.cos(t*9);
    g.drawImage(glow,-56,-51,112,102);g.restore();
    global.Cargo.suspended(g,image,x,y,w,h);
    g.strokeStyle='#8effac';g.lineWidth=2;
    g.beginPath();g.moveTo(-w*.39,-5);g.lineTo(-w*.39,h*.36);g.lineTo(-w*.19,h*.36);g.stroke();
    g.restore();
  }
  global.Drone={draw,carry,raid};
})(window);
