// Bind the loose paving slab to the near wrist during pickup. Gameplay
// owns the release and the flight, even when a frame is skipped.
(function(global){
  'use strict';
  const {min,max,sin,cos,PI}=Math;
  const {line,path,oval,glow}=global.District;
  const ink='#0b131d',gold='#ffd362';
  const clamp=k=>max(0,min(1,k));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const mix=(a,b,k)=>a+(b-a)*k;
  function pose(rec,rig,o,t){
    const z=o.actor,a=z.castSlab;
    const recovery=a?0:(t-z.slabRelease)/.29;
    if((!a&&!(recovery>=0&&recovery<1))||!rec.foreFG||z._dead)return;
    const u=a?clamp(a.age/a.span):1;
    const dip=1-ease((u-.16)/.43),lift=ease((u-.11)/.57),swing=ease((u-.73)/.27);
    const blend=a?ease(u/.14):1-ease(recovery);
    let b=rec.torsoG.rotation;
    const bend=.34*dip-.15*lift+.37*swing;
    b.z=mix(b.z,bend,blend);
    rec.pelvis.position.y-=blend*(dip*6+.8*swing);
    rec.headG.rotation.z=mix(rec.headG.rotation.z,-.5*bend,blend);
    const up=-1.24+lift*3.1-swing*1.94-.7*recovery;
    const wrist=.44+.26*lift-.52*swing;
    const rotate=(bone,angle)=>{
      if(bone)bone.rotation.z=mix(bone.rotation.z,-angle,blend);
    };
    rotate(rec.armFG,up);rotate(rec.foreFG,wrist);
    rotate(rec.armBG,up*.75-.25);rotate(rec.foreBG,wrist*.76);
    if(!a)return;
    const pin=a.pin||(a.pin=new global.THREE.Vector3());
    pin.set(-(rig.arm_fore.gripLen||15),0,0);
    rec.foreFG.localToWorld(pin);
    a.handX=pin.x-rec.root.position.x+o.x;
    a.handY=o.y+rec.root.position.y-pin.y;
  }
  function block(c,x,y,rot,small){
    c.save();c.translate(x,y);c.rotate(rot);
    if(small){
      path(c,[-12,-5,-5,-12,11,-7,14,4,0,11,-14,8],'#918d80',ink,2.4);
      path(c,[-10,-4,-4,-10,11,-6,-3,-1],'#ffecb7');
      line(c,-1,9,13,3,'#57473b',3);
      c.restore();return;
    }
    // Chipped faces and two exposed reinforcing rods.
    for(const n of [-1,1]){
      line(c,-39,n*8,38,n*8,ink,7);
      line(c,-38,n*8,37,n*8,'#995334',3.3);
      line(c,-36,n*8-1,-14,n*8-1,'#e4ab68',1.8);
    }
    path(c,[-29,-15,-18,-26,14,-23,27,-10,24,7,17,18,-6,26,-25,19,-31,6],
      '#877f71',ink,3.8);
    path(c,[-28,-13,-18,-24,14,-21,23,-12,7,-4,-13,-6],'#dbccad');
    path(c,[-28,-12,-15,-5,-9,10,-7,23,-23,17,-29,5],'#5a5660');
    path(c,[-8,10,8,2,23,-8,22,6,16,16,-6,23],'#484858');
    line(c,7,-20,-6,-7,ink,3.3);line(c,-6,-7,3,-2,ink,3.3);
    line(c,3,-2,-10,13,ink,3.3);line(c,-7,7,-12,17,'#ffb854',2.5);
    line(c,9,-21,0,-13,'#fff0c8',2.2);line(c,7,6,21,-4,'#aea691',1.7);
    for(const [u,v] of [[-12,-12],[-19,7],[12,-3],[6,14]])oval(c,u,v,2,1.7,'#3d3b3d');
    c.restore();
  }
  function marker(c,x,y,f){
    c.save();c.translate(x,y-2);
    const w=78+clamp(1-f)*18;
    oval(c,0,0,w,12,'#230f13ad');
    oval(c,0,0,76,9,'#fe431d54');
    c.beginPath();c.ellipse(0,0,77,11,0,0,PI*2);
    c.strokeStyle='#ff613a';c.lineWidth=3.1;c.stroke();
    c.beginPath();c.ellipse(0,0,w,15,0,-PI,-PI+2*PI*f);
    c.strokeStyle=gold;c.lineWidth=3.1;c.stroke();
    for(const d of [-1,1]){
      const a=w*d;
      path(c,[a,-21,a-13*d,-21,a-7*d,-9],gold,ink,2.4);
    }
    line(c,-10,-6,10,5,'#ffda82',3);line(c,-10,5,10,-6,'#ffda82',3);
    c.restore();
  }
  function hand(c,e,z){
    const a=z.castSlab;
    if(!a||z._dead||z.hp<=0||e.time-a.start>1.46||e.atExit)return;
    const u=a.age/a.span,light=.36+.27*sin(u*PI*6);
    const px=z.x+a.dir*53;
    const x=mix(a.handX??px,px,ease((u-.89)/.11));
    const y=mix(a.handY??z.y-z.height*(.2+.63*ease(u/.6)),z.y-z.height*.75,ease((u-.89)/.11));
    marker(c,a.targetX,e.groundY,.42*u);
    glow(c,x,y,76,79,'#ff9b43',light);
    block(c,x,y,a.dir*(-.19+.57*sin(u*PI)),false);
  }
  function flight(c,b){
    if(b.vanished)return;
    if(b.gravel){
      const dx=b.vx*.047,dy=b.vy*.047;
      line(c,b.x-dx,b.y-dy,b.x,b.y,'#153f3fba',9);
      line(c,b.x-dx,b.y-dy,b.x,b.y,'#79ffdc',4);
      line(c,b.x-dx*.49,b.y-dy*.49,b.x,b.y,'#fffccb',2);
      block(c,b.x,b.y,b.rot,true);
      return;
    }
    marker(c,b.targetX,b.groundY,1-.58*b.life/b.span);
    const d=Math.atan2(b.vy,b.vx);
    c.save();c.translate(b.x,b.y);c.rotate(d);
    path(c,[-89,0,-11,-19,0,0,-10,14],'#f0773266');
    line(c,-64,-11,-23,-10,'#fb842e',3.6);
    line(c,-85,2,-23,3,'#ffb949',2);
    line(c,-41,12,-16,11,'#ffec94',3);
    c.restore();
    glow(c,b.x,b.y,87,68,'#ffa537',.32);
    block(c,b.x,b.y,b.rot,false);
    // Keep the two arcs separate; the body of the target stays visible.
    c.beginPath();
    for(const a of [0,PI]){
      c.moveTo(b.x+33*cos(a-.77),b.y+33*sin(a-.77));
      c.arc(b.x,b.y,33,a-.77,a+.77);
    }
    c.strokeStyle='#ffcf54';c.lineWidth=3;c.stroke();
  }
  global.RubblePass={hand,flight,pose};
})(window);