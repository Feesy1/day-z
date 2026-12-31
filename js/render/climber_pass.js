// Telephone lines occupy a real height above the deck. Their sag and
// rebound are shared by the wire path and the two metal hooks on the rig.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,atan2,hypot,PI}=Math;
  const {line,oval,path,glow}=global.District;
  const dark='#080e1a',steel='#3e4956',gold='#fdc55b',mint='#99fcf6';
  function post(c,x,y,side,lit){
    c.save();c.translate(x,y);c.scale(side,1);
    line(c,0,9,-35,-101,dark,14);
    line(c,0,9,-35,-101,steel,9);
    line(c,1,6,-34,-104,'#7f909c',1.8);
    line(c,5,-12,16,-89,dark,5);
    line(c,5,-12,16,-89,'#536376',2);
    for(const dy of [-16,0]){
      line(c,-21,dy,13,dy,dark,8);
      line(c,-21,dy,13,dy,'#6e747c',3);
      for(const i of [-1,0,1])line(c,i*4,dy-5,i*4,dy+5,'#8e7757',3.3);
    }
    path(c,[-12,-14,8,-14,12,-10,12,12,5,16,-9,16,-13,9],steel,dark,2);
    oval(c,0,0,10,10,dark);
    oval(c,0,0,6,6,lit?gold:'#72858f');
    oval(c,0,0,3,3,lit?'#fff5b1':dark);
    if(lit)glow(c,0,0,59,48,'#ffb631',.62);
    c.restore();
  }
  // Keep the sleeping silhouette on its actual line when the camera
  // is already wide enough to see the next encounter.
  const perched=new WeakMap();
  function sleeper(e,b){
    let h=perched.get(b);
    if(!h||h.ground!==e.groundY){
      h=global.Climber.perch(e,b);h.ground=e.groundY;
      perched.set(b,h);
    }
    return h;
  }
  function resting(c,e,q){
    if(!e.onRoad&&q.finished)return;
    for(const b of q.cables){
      if(b.passed)continue;
      const h=sleeper(e,b);
      if(h.x>e.cameraX+e.viewWidth+137)break;
      if(h.x>=e.cameraX-142&&(global.DayZBattle?.ready('climber')||global.Walker2D.ready('climber')))actor(c,e,h);
    }
  }
  function cables(c,e,q){
    if(!q.cables)return;
    const h=e.night?.high;
    const lo=e.cameraX-85,hi=lo+e.viewWidth+170;
    c.save();c.lineCap='round';c.lineJoin='round';
    for(const b of q.cables){
      if(b.left>hi||b.right<lo)continue;
      const active=h?.line===b;
      const load=active?h:b.passed?null:sleeper(e,b);
      const y=e.groundY-b.height;
      c.beginPath();c.moveTo(b.left,y-17);
      c.quadraticCurveTo((b.left+b.right)/2,y-2,b.right,y-17);
      c.lineWidth=2.3;c.strokeStyle='#121b25';c.stroke();
      const start=max(lo,b.left),end=min(b.right,hi);
      c.beginPath();
      // Add an exact vertex at the load, where the direction of the
      // sag changes. Avoid interpolating across a planted steel hook.
      for(let x=start;x<end+51;x+=51){
        const xx=min(x,end);
        if(load&&x!==start&&load.x>x-51&&load.x<xx){
          c.lineTo(load.x,global.Climber.lineY(e,b,load.x,load));
        }
        c.lineTo(xx,global.Climber.lineY(e,b,xx,load));
      }
      c.lineWidth=6;c.strokeStyle=dark;c.stroke();
      c.lineWidth=2.15;c.strokeStyle=active?'#c5ad8d':'#485967';c.stroke();
      if(active&&h.phase!=='drop'){
        const hands=h.hands;
        for(const hook of hands){
          const x=h.x-hook.x*h.dir;
          const y=global.Climber.lineY(e,b,x,h);
          const intensity=max(0,1-abs(h.y+hook.y-y)/7);
          if(intensity>.03){
            glow(c,x,y,32,14,'#ffe2a1',intensity*.89);
            line(c,x-4,y,x+4,y,'#fff0c1',1.8);
          }
        }
      }
      if(b.left>=lo)post(c,b.left,y,1,active);
      if(b.right<=hi)post(c,b.right,y,-1,active);
      for(let x=b.left+210;x<b.right-72;x+=269){
        if(x<lo||x>hi)continue;
        const Y=global.Climber.lineY(e,b,x,load);
        line(c,x-4,Y-4,x-2,Y+4,dark,4.7);
        line(c,x+3,Y-4,x+5,Y+4,dark,4.7);
        line(c,x-6,Y-3,x+4,Y-3,active?gold:'#8f9daa',2);
      }
    }
    c.restore();
  }
  function actor(c,e,h){
    const y=e.groundY;
    if(h.x<e.cameraX-174||h.x>e.cameraX+e.viewWidth+174)return;
    const air=y-h.y;
    const k=1-min(1,air/145);
    oval(c,h.x,y+2,29+k*23,6+3*k,'rgba(2,8,14,'+(.18+k*.32)+')');
    const name=global.DayZBattle?.ready('climber')||global.Walker2D.ready('climber')?'climber':'runner';
    global.ZDPuppet.queueZombie(name,{
      x:h.x,y:h.y,actor:h,time:e.time,cling:h,flipX:-h.dir,
      height:146,jumpZ:air,moving:false,moveBlend:0,walkDistance:0,phaseSeed:0,
      zOrder:-7,airBlend:1
    });
    if(h.sleep)return;
    const row=h._paintedPose?.find(p=>p[0]==='head');
    // Eye socket in the painted head's local coordinate frame.
    const [ex,ey]=h._paintedPose?.cast===9?[-4.73,-17.63]:global.ClimberRig.eye;
    h.eyeX=h.x-h.dir*(row?row[1]+ex*cos(row[3])-ey*sin(row[3]):-20);
    h.eyeY=h.y+(row?row[2]+ex*sin(row[3])+ey*cos(row[3]):-119);
  }
  function shine(c,e,h,x,y,soft){
    const bright=h.light;
    if(!h.direct||bright<.02||h.phase==='drop')return;
    const dx=(h.eyeX??h.x)-e.cameraX-x,dy=(h.eyeY??h.y-119)-y;
    const d=hypot(dx,dy);
    if(d<15)return;
    c.save();
    c.translate(x,y);c.rotate(atan2(dy,dx));
    const r=min(59,12+d*.113);
    c.globalAlpha*=min(1,bright*3)*(soft?.42:.089);
    const color=soft?'#000000':'#ffe6ac';
    path(c,[0,-2,d+14,-r,d+48,-r*.51,d+41,r*.61,d+8,r,0,2],color);
    if(!soft)path(c,[0,-1,d+14,-8,d+29,6,0,1],color);
    c.restore();
  }
  function eyes(c,e,h,x,y,fade){
    const eyeX=(h.eyeX??h.x)-e.cameraX,eyeY=h.eyeY??h.y-119;
    const charged=h.light||0;
    const diving=h.phase==='drop',swing=sin(e.time*18);
    c.save();
    c.globalAlpha*=fade;
    c.globalCompositeOperation='lighter';
    shine(c,e,h,x,y,false);
    const color=h.blind||charged>.55?mint:h.phase==='crawl'?gold:'#ff4824';
    const flash=h.blind?max(0,1-h.u*5):0;
    glow(c,eyeX,eyeY,57+flash*92,33+flash*39,color,.57+charged*.29+.065*swing);
    glow(c,eyeX,eyeY,57+charged*54+flash*174,4.8,color,.62+flash*.33);
    if(h.aim!=null&&!h.blind){
      // The hit patch is fixed in world space, even if the player dashes.
      const tx=h.aim-e.cameraX,ty=e.groundY;
      const width=83;
      const a=diving?1:h.wind;
      glow(c,tx,ty,213,52,'#ff4521',.47+.15*swing+.21*a);
      c.lineWidth=2.5;
      c.strokeStyle='rgba(255,131,75,'+(.61+.31*a)+')';
      c.beginPath();c.ellipse(tx,ty,width,15,0,0,2*PI);c.stroke();
      c.setLineDash([6,10]);c.lineDashOffset=-e.time*44;
      line(c,eyeX,eyeY+16,tx,ty-7,'rgba(255,110,60,.66)',1.82);
      c.setLineDash([]);
      for(const sign of [-1,1]){
        const end=tx+sign*width;
        line(c,end,ty-8,end,ty+7,'#ffc883',3);
        line(c,end,ty-8,end-sign*9,ty-1,'#ff7149',3);
      }
    }
    c.restore();
  }
  global.ClimberPass={actor,resting,eyes,cables,shine};
})(window);
