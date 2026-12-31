// The tank's hands, the viewer and the live projectile share the same
// release point. Retain the single wrist for the fallback actor.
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
    path(c,[-18,-24,-8,-23,-10,-20,-13,-20,-25,-12,-19,-10,-26,-10,-29,-14],'#ffc659');
    path(c,[-17,-23,10,-21,3,-17,-8,-17,-14,-19,-13,-18,-22,-13],'#fff1c1');
    path(c,[-28,-11,-19,-8,-26,-6,-26,4,-21,13,-23,16,-29,5],'#8f7272');
    path(c,[-17,-7,-12,-6,-10,4,-15,12,-13,8,-21,0,-15,2],'#424053');
    path(c,[-26,9,-16,13,-12,17,-13,11,-7,20,-7,23,-23,18],'#33283c');
    path(c,[-5,20,8,16,16,9,16,12,22,4,16,17,-6,24,-8,21],'#302738');
    path(c,[-8,10,8,1,21,-8,17,-2,11,0,9,4,5,5,2,9,-1,9,-6,14],'#686478');
    path(c,[-9,-6,9,-5,19,-10,11,-4,6,-4,6,-2,-6,-2],'#b09a80');
    path(c,[16,-18,23,-12,6,-4,-5,-4,1,-5,2,-7,7,-6,15,-10,16,-13,13,-14],'#867465');
    path(c,[-4,3,-7,2,-8,-1,-12,-6,-16,-7,-12,-8,-6,-5,-5,-1],'#352434');
    path(c,[19,0,14,6,9,7,12,9,10,15,12,8,17,5],'#211a2d');
    oval(c,-11,13,2.4,1.66,'#312a40');
    oval(c,4,-15,1.94,1.24,'#8e7359');
    oval(c,11,11,1.64,1.14,'#312a40');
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
  // A piece starts in the road. It reaches the palm as the knuckles
  // curl under it, then leaves the hand slightly before the game spawns
  // the projectile. Both paths share the exact final release position.
  function held(z,u,handX,handY,endX,endY,dir,large){
    const lift=ease((u-.044)/.146),cast=ease((u-.83)/.17);
    const grab=z.x+dir*(large?27:23)*(z.roadScale||1);
    const x=mix(mix(grab,handX,lift),endX,cast);
    const y=mix(mix(z.y-(large?12:9),handY,lift),endY,cast);
    return [x,y,lift,cast];
  }
  function pickup(c,z,x,u,large){
    if(u>.39)return;
    const spread=u*33;
    c.save();c.translate(x,z.y+1);
    c.globalAlpha=clamp(1-u/.39);
    oval(c,0,0,(large?39:25)+spread,6,'#130f1fcd');
    for(let i=0;i<7;i++){
      const d=i%2?-1:1;
      const x=d*(18+(i*7%14)+u*(46+i*9));
      const y=min(2,(i*2%5)-2-10*sin(clamp((u-.065)*3.65)*PI));
      path(c,[x-4,y,x-1,y-5,x+4,y-2,x+2,y+2],'#8e775d',ink,1.3);
    }
    c.restore();
  }
  function stone(c,x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    path(c,[-18,-9,-8,-21,3,-20,7,-17,13,-17,17,-8,17,-2,21,3,13,13,7,18,-6,16,-14,14,-18,6,-17,1,-20,-4],
      '#707085','#140e22',3.3);
    path(c,[-17,-9,-7,-20,3,-19,7,-16,13,-16,3,-6,-5,-2,-18,-5],'#c9b396');
    path(c,[-18,-8,-7,-20,1,-19,6,-16,-6,-16,-7,-13,-10,-14,-13,-9,-9,-7],'#ffe08a');
    path(c,[-8,-10,-4,-15,2,-14,8,-15,2,-7,-4,-4,-14,-5],'#e1ccac');
    path(c,[-17,-5,-5,-2,-1,1,7,16,-11,13,-17,7,-16,1],'#464356');
    path(c,[-18,-7,-6,-3,-5,1,-12,-2,-16,0],'#947a6b');
    path(c,[-6,14,-4,12,1,12,-2,5,7,16,-11,13,-15,9],'#2d253e');
    path(c,[-5,3,-5,-1,3,-6,5,-4,11,-9,15,-9,10,-7,9,-2,3,2,4,0],'#9791a0');
    path(c,[3,10,5,11,11,8,13,5,18,3,15,-6,20,3,13,12,7,17],'#514859');
    path(c,[15,-15,5,-8,4,-3,8,-2,11,2,14,2,7,-4,8,-8],'#1f1725');
    path(c,[5,-8,11,-13,7,-8,6,-5,3,-4],'#ffe2a3');
    line(c,12,10,7,11,'#aa8c68',1.65);
    oval(c,-10,5,1.66,1.37,'#242033');
    oval(c,-1,-11,1.55,1.19,'#7c6661');
    oval(c,13,5,1.02,.86,'#393040');
    c.restore();
  }
  // A hand closes from the index toward the little finger. The thumb
  // opposes them on a stone. On the slab both thumbs stay behind it.
  // Cache the ink paths once, even during the two-handed lift.
  const digits=Object.create(null);
  function paint(c,d,fill,weight=0,edge='#190e1c'){
    const a=digits[d]||(digits[d]=new Path2D(d));
    if(fill){c.fillStyle=fill;c.fill(a);}
    if(weight){c.lineWidth=weight;c.strokeStyle=edge;c.stroke(a);}
  }
  function grip(c,reach,thumb){
    const skin=thumb?'#b59a58':'#ad904f';
    c.save();c.translate(0,-16);
    c.scale(1,.047+.953*reach);
    c.lineJoin='round';
    c.lineCap='round';
    paint(c,'M-12 1 Q-10 -4 -5 -3 Q-2 -5 3 -3 Q9 -4 11 1 L11 8 L7 12 L1 13 L-5 14 L-11 11Z',
      '#644534',2.4);
    paint(c,'M-12 2 Q-13 -2 -6 -2 L-10 2 L-9 5Z','#f0b352');
    paint(c,'M-12 4 L-9 2 L10 3 Q15 10 11 12 Q9 14 6 13 Q3 17 -2 16 L-8 15 L-11 13Z','#210f20a3');
    for(let i=3;i>=0;i--){
      const close=ease(reach+.066-.086*i);
      c.save();
      c.translate(-8.35+i*5.56,i===1?.32:i===2?.41:0);
      c.rotate(i===3?.094:i===0?-.09:.012);
      c.scale(i===3?.884:1,(i===3?.822:i===1?1.13:1)*(.779+.221*close));
      paint(c,'M-3.1 1 Q-2.7 -2.7 -.4 -2.7 Q2.8 -3 3.1 -.3 L3.2 5.6 Q3.8 12.9 1.3 13.3 Q-3.4 14.3 -3.2 9.7 L-3.35 6.4 Q-3.82 4 -3.1 1Z',
        i===3?'#8f723f':skin,1.63);
      paint(c,'M-2.7 2 Q-2.7 -2 1 -1.87 L2 -.6 L-.51 .21 L-.1 1.5 L-1.42 1.1 L-2.7 3.8Z',i===0?'#ffe16e':i===1?'#e7c263':'#c6a45e');
      paint(c,'M1 0 Q3 2 2 5 L.25 4 L1.03 2.85 L.13 2.23Z','#83623a');
      paint(c,'M-2.8 5 Q-.9 6.5 2.25 5.5 L2 8.9 L1 7.65 Q-2.74 6.45 -2.8 5Z','#57402f');
      paint(c,'M-2.47 7.7 L-1 6.54 L.63 7.77 L-.83 8 L-1.99 9.66Z','#ceb565');
      paint(c,'M-2.76 10.1 Q-.7 12.8 1.3 8.1 L2.39 10.13 L1.99 11.6 Q.07 13.8 -2.19 11.7Z','#694836');
      paint(c,'M-2.32 11.3 Q.21 12.94 2.06 10.3 L1.91 12 Q-.52 13.3 -2.32 11.3Z','#49302c');
      c.restore();
    }
    if(thumb){
      paint(c,'M-10 -.65 Q-14 .8 -17 5.3 Q-20 11.3 -16.9 13.9 Q-13.2 16.3 -11.2 13.1 L-9.46 8.4 L-6.1 5.5 L-6.6 1.53Z',
        skin,2.1);
      paint(c,'M-8.67 .74 Q-16 3.71 -17.5 10.1 L-15.15 7.54 L-11.45 5.16 L-12.1 4.86Z','#f5cd64');
      paint(c,'M-12 8.5 L-9.76 6.4 L-10 9.4 Q-12.5 17 -16.33 12.43 L-14.68 12.34 L-15.52 10.66 L-13.3 11.19Z','#765531');
      paint(c,'M-15.64 9.6 Q-13.84 7.72 -11.16 8.91 Q-13 9.2 -15.64 9.6Z','#39262a');
    }
    c.restore();
  }
  // Coordinates here are in the actor's rest-height units. Leave the
  // stone in the road until the wrist reaches it. The projectile is
  // unmirrored in world space regardless of the thrower's direction.
  function carry(c,q){
    const flip=q.flip||1;
    const size=mix(1/1.59,1/(q.unit||1.59),ease((q.time-.83)/.17));
    c.save();
    if(q.lift<1){
      c.beginPath();c.rect(q.x-64,-198,128,198);c.clip();
    }
    c.translate(q.x,q.y);c.rotate(q.a);
    c.scale(flip*size,size);
    if(q.slab){
      glow(c,0,0,76,79,'#ff9b43',.36+.27*sin(q.time*PI*6));
      block(c,0,0,0,false);
    }else stone(c,0,0,0);
    if(q.grip>0){
      c.scale(flip,1);
      if(q.slab){
        c.translate(0,2.4-12.879*(1-q.lift));
        for(const d of [-1,1]){
          c.save();c.translate(d*17.6,0);c.rotate(d*PI/2);c.scale(d,1);
          grip(c,q.grip,false);c.restore();
        }
      }else{
        c.rotate(q.palm-q.a);grip(c,q.grip,true);
      }
    }
    c.restore();
  }
  function raise(c,z,q){
    pickup(c,z,q.worldX+q.x*q.unit*q.flip,max(0,q.time-.215),q.slab);
    c.save();c.translate(q.worldX,q.worldY);c.scale(q.unit*q.flip,q.unit);
    carry(c,q);c.restore();
  }
  function rock(c,z){
    const palm=z._paintedPose?.stone;
    if(!palm||z.rockWindup<=0||z._dead)return;
    const q=z._paintedPose.load;
    if(q&&!q.slab)return raise(c,z,q);
    const d=z.facing,k=z.roadScale||1;
    const u=clamp(1-z.rockWindup/.52);
    const [x,y,lift,cast]=held(z,u,z.x-d*palm[0]*k,z.y-(z.jumpZ||0)+palm[1]*k,
      z.x+d*42,z.y-z.height*.62,d,false);
    pickup(c,z,x,u,false);
    c.save();
    if(lift<1){
      c.beginPath();c.rect(x-31,z.y-230,62,233);c.clip();
    }
    stone(c,x,y,d*(.15+.93*sin(u*PI))*(1-cast));
    c.restore();
  }
  function hand(c,e,z){
    const a=z.castSlab;
    if(!a||z._dead||z.hp<=0||e.time-a.start>1.46||e.atExit)return;
    const u=a.age/a.span,light=.36+.27*sin(u*PI*6);
    marker(c,a.targetX,e.groundY,.42*u);
    const q=z._paintedPose?.load;
    if(q?.slab)return raise(c,z,q);
    const px=z.x+a.dir*53;
    const [x,y,lift,cast]=held(z,u,a.handX??px,a.handY??z.y-z.height*(.2+.63*ease(u/.6)),
      px,e.groundY-z.height*.75,a.dir,true);
    pickup(c,z,x,u,true);
    c.save();
    if(lift<1){
      c.beginPath();c.rect(x-83,z.y-237,166,240);c.clip();
    }
    glow(c,x,y,76,79,'#ff9b43',light);
    block(c,x,y,a.dir*(-.19+.57*sin(u*PI))*(1-cast),false);
    c.restore();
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
  global.RubblePass={hand,flight,pose,stone,rock,held,carry};
})(window);
