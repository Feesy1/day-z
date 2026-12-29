// Contact details are tied to the same heel, toe and ankle transforms that
// paint the characters. All traces here are cosmetic and use the game clock.
(function(global){
  'use strict';
  const {min,max,abs,cos,sin,PI}=Math;
  const {oval,line,clamp}=global.District;
  const steps=new WeakMap();
  const wet=e=>!!e.shore||e.biomeKey==='suburbs'||!!global.GameData.BIOMES[e.biomeKey]?.rain;
  const small=()=>global.ArtQuality?.level==='low'||global.__IS_MOBILE_DEVICE__;
  function shadow(c,x,y,width,h,soleX){
    if(h>12)return;
    const k=1-h/12;
    if(soleX!=null){
      // A wide penumbra lies below the whole boot. The darkest spot
      // follows the point currently taking the weight, heel through toe.
      c.globalAlpha=.34*k*k;
      oval(c,soleX,y-.18,width*1.08,1.83,'#0a0c1e');
      c.globalAlpha=.49*k*k*k;
      oval(c,x,y-.21,width*.63,1.48,'#01040b');
      return;
    }
    c.globalAlpha=.22*k;
    oval(c,x,y+1,width*1.22,3.8,'#020a1a');
    c.globalAlpha=.66*k*k;
    oval(c,x,y+.5,width*.87,2.1,'#01040b');
  }
  // A low sun joins the soles to a broad shape on the deck. Work in the
  // walking plane, measuring the free space in front of this particular row.
  // Project each foot separately. Their shadows meet at the hips and
  // form one tapering silhouette. The back row gets the same low sun.
  function dockCast(c,x,w,height,x0,x1,y0,y1,air,compact){
    const y=(y0+y1)*.5;
    const k=height/144;
    const reach=height*(compact?.085:.133),far=x+height*(compact?.68:.631);
    const left=x+min(x0,x1),right=x+max(x0,x1);
    const rear=x0<x1?y0:y1,front=x0<x1?y1:y0;
    const joint=x+w*1.67;
    // The wedge between the two soles closes as they pass one another.
    // In a wide stance the forward shin connects to the far heel.
    const gap=clamp((right-left)/w-.52);
    const fork=right+gap*min(w*.14,(joint-right)*.08);
    c.globalAlpha=.918-.43*min(1,air/12);
    c.fillStyle='#0c142e';
    c.beginPath();
    c.moveTo(left-w*.59,rear-.16);
    c.quadraticCurveTo(left-w*.54,rear-2.6,left+w*.53,rear-1.6);
    c.quadraticCurveTo(left+w*.79,rear-.53,fork,y+reach*(.197+.18*(1-gap)));
    c.quadraticCurveTo(right-w*.27,front+1.4,right-w*.66,front-.61);
    c.quadraticCurveTo(right-w*.26,front-2.44,right+w*.57,front-.46);
    c.quadraticCurveTo(right+w*.83,front+1.57,joint+w*.31,y+reach*.36);
    c.quadraticCurveTo(joint+w*.42,y+reach*.51,joint+w*.65,y+reach*.58);
    c.quadraticCurveTo(far-12*k,y+reach*.64,far-2.8*k,y+reach*.84);
    c.bezierCurveTo(far+3.1*k,y+reach*.99,far-4*k,y+reach*1.08,far-w*.54,y+reach*.975);
    c.lineTo(joint+w*.04,y+reach*.84);
    c.quadraticCurveTo(joint-w*.68,y+reach*1.01,joint-w,y+reach*.97);
    c.quadraticCurveTo(joint-w*1.52,y+reach*.99,left-w*.59,rear-.16);
    c.closePath();c.fill();
    c.globalAlpha=1;
  }
  function cast(c,e,x,y,w,height,x0,x1,y0=y,y1=y,air=0,compact=false){
    if(e.shore||e.journey?.ferry){
      dockCast(c,x,w,height,x0,x1,y0,y1,air,compact);
      return;
    }
    let left=min(x0,x1),right=max(x0,x1);
    const train=e.dayConfig?.type==='subway_train';
    const rim=e.groundY+(train?13:51);
    const reach=min(max(4,rim-y),height*(train?.085:.158));
    let offset=.13;
    const lamp=global.ArtRemaster._lampsCache[0];
    if(lamp?.intensity)offset+=max(-.43,min(.43,(x-lamp.x)/620));
    if(e.player?.muzzleFlash>0)offset+=.06*Math.sign(x-e.player.x);
    const skew=offset*reach/.2;
    const nearY=y+reach*.49;
    const back=x+skew*.55,front=x+skew;
    left=min(-4,left);right=max(4,right);
    c.fillStyle='#15173095';
    c.beginPath();
    c.moveTo(x+left-w*.34,y+1);
    c.lineTo(x+left+w*.17,y-2);
    c.lineTo(back-w*.35,nearY-1);
    c.lineTo(x+right-w*.3,y-1);
    c.lineTo(x+right+w*.27,y-1);
    c.lineTo(back+w*.64,nearY-2);
    c.lineTo(back+w,nearY+2);
    c.lineTo(front+w*.58,y+reach*.7);
    c.lineTo(front+w*.48,y+reach);
    c.lineTo(front-w*.61,y+reach-.3);
    c.lineTo(front-w*.48,y+reach*.78);
    c.lineTo(back-w*.8,nearY+2);
    c.closePath();c.fill();
  }
  function alex(c,p,pose){
    if(!pose?.legs||p.jumpZ>10)return;
    c.save();
    const k=global.AlexMotion.scale,dir=p.facing;
    const [l0,l1]=pose.legs;
    const a=global.AlexGear.contact(l0),b=global.AlexGear.contact(l1);
    const x0=k*dir*(a.x+a.center*.57+a.tx*.43);
    const x1=k*dir*(b.x+b.center*.57+b.tx*.43);
    const rise=(p.jumpZ||0)+k*min(l0.sole.h,l1.sole.h);
    cast(c,global.GameEngine,p.x,p.y+k*a.floor,31,144,x0,x1,p.y+k*a.floor,p.y+k*b.floor,rise);
    for(const l of pose.legs){
      const o=l.sole,shoe=l.tread;
      const x=p.x+(shoe.x+shoe.tx)*k*dir;
      const center=p.x+(shoe.x+shoe.center)*k*dir;
      shadow(c,x,p.y+k*shoe.floor-.12,17-6*min(1,abs(o.a)*2.1),max(0,k*o.h+(p.jumpZ||0)),center);
    }
    c.restore();
  }
  function burst(c,x,y,dir,u,gain,extra){
    if(u<0||u>=1)return;
    const r=(7+Math.sqrt(u)*38)*gain;
    const a=1-u;
    c.strokeStyle='#9fcaed';
    c.globalAlpha=.53*a*gain;
    c.lineWidth=.9+.65*a;
    c.beginPath();c.ellipse(x,y,r,r*.154,0,.065,1.9);
    c.moveTo(x+r*cos(2.26),y+r*.154*sin(2.26));
    c.ellipse(x,y,r,r*.154,0,2.26,4.29);c.stroke();
    if(u>.58)return;
    c.strokeStyle='#d2ecf6';c.lineCap='round';
    const count=extra?9:5;
    c.beginPath();
    for(let i=0;i<count;i++){
      const mode=sin(i*4.74+x*.711);
      const t=u*(2.03+mode*.33);
      if(t>=1)continue;
      const px=x+dir*(i/count-.72)*(12+(57+mode*23)*t)*gain;
      const py=y-(13+mode*7)*(4*t*(1-t))*gain;
      c.moveTo(px,py);
      c.lineTo(px+dir*(.77-i/count)*4,py+(1-t*2)*4.5);
    }
    c.lineWidth=gain*1.8;c.globalAlpha=a*.72;c.stroke();
  }
  function undead(c,z,t,flipX){
    const pose=z._paintedPose;
    if(!pose?.legs||z.railJump||z.perch||z.jumpZ>10||z.trainLaunched||z.backflipRot)return;
    const e=global.GameEngine;
    const water=wet(e)&&global.ArtQuality?.level!=='low';
    let prev=steps.get(z);
    if(water&&!prev){prev={cycle:pose.phase,at:-1,stamp:t};steps.set(z,prev);}
    c.save();
    const q0=pose.legs[0]?.ankle,q1=pose.legs[1]?.ankle;
    if(q0&&q1){
      const s=z.raidDrop?.scale||z.roadScale||1;
      const base=e.shore?.56:1;
      const x0=flipX*(q0.x+(q0.tx||0)*base-(e.shore?1:0))*s;
      const x1=flipX*(q1.x+(q1.tx||0)*base-(e.shore?5:0))*s;
      cast(c,e,z.x,z.y,31*s,146*s,x0,x1,z.y-.47*s,z.y+.61*s,(z.jumpZ||0)+min(q0.lift,q1.lift)*s,true);
    }
    for(let i=0;i<pose.legs.length;i++){
      // Poses are ordered draw lists. Use the actual ankle and support
      // coordinates instead of looking for named properties on an array.
      const a=pose.legs[i].ankle;
      if(!a||a.hidden||a.lift>12)continue;
      const scale=z.raidDrop?.scale||z.roadScale||1;
      const x=z.x+flipX*(a.x+(a.tx||0))*scale;
      const y=z.y+(i?.5:-.6);
      const h=max(0,a.lift*scale+(z.jumpZ||0));
      if(e.shore){
        const center=z.x+flipX*(a.x-(i?7:2)+(a.tx||0)*.24)*scale;
        shadow(c,x,y,(19-min(1,abs(a.r)*1.6)*6)*scale,h,center);
      }else shadow(c,x,y,(13-min(1,abs(a.r)*2.1)*6)*scale,h);
      if(water&&a.planted&&a.phase<.18&&t-prev.stamp<.14&&z._moveBlend>.29){
        const old=i?prev.cycle:(prev.cycle+.5)%1;
        if(old>.71&&t-prev.at>.19){
          prev.at=t;prev.x=x;prev.dir=-flipX;
        }
      }
    }
    if(water){
      prev.cycle=pose.phase;prev.stamp=t;
      if(t-prev.at<.32)burst(c,prev.x,z.y+1,prev.dir,(t-prev.at)/.32,.56,false);
    }
    c.restore();
  }
  // Fine impacts travel with the pavement, not the HUD rain overlay.
  function rain(c,e){
    const half=e.viewWidth*.5,camera=e.cameraX+half;
    const step=small()?128:74;
    const n0=Math.floor((camera-half*1.16)/step);
    const n1=Math.floor((camera+half*1.16)/step);
    c.save();c.translate(camera,e.groundY);
    c.strokeStyle='#abd1f6';c.lineCap='round';
    for(let n=n0;n<=n1;n++){
      const r=sin(n*147.172),t=e.time*(1.9+.38*r)+r*7.7;
      const j=Math.floor(t),u=t-j;
      if(u>.78)continue;
      const z=107*sin(n*71+j*92.4);
      const scale=1080/(1080-z);
      const x=((n+.5+.49*cos(57.39*n+j*79.65))*step-camera)*scale;
      const y=.345*z*scale;
      c.globalAlpha=(1-u/.78)*.42;
      c.lineWidth=1.2-.48*u;
      c.beginPath();
      const a=1.2+(19+3.1*r)*u;
      c.ellipse(x,y,a,.4+a*.167,0,.14+r*.21,4.7);
      if(u<.27){
        const lift=3.8*sin(u*PI/.27);
        c.moveTo(x-a*.7,y-lift);c.lineTo(x-a*.8-1,y-lift-1);
        c.moveTo(x+a*.54,y-lift);c.lineTo(x+a*.54+.7,y-lift-1.6);
      }
      c.stroke();
    }
    c.restore();
  }
  let skid;
  global.EventBus.on('player:dash',event=>{
    const e=global.GameEngine,p=e?.player;
    if(!p||!e.active)return;
    skid={p,start:p.x-16*event.dir,end:p.x,dir:event.dir,t:e.time,water:wet(e)};
  });
  function wake(c,e){
    if(!skid||skid.p!==e.player)return;
    const t=e.time-skid.t;
    if(t<0||t>.61)return;
    const {dir,start,p,water}=skid;
    if(t<=.23&&p.dashTimer>0)skid.end=p.x+dir*6;
    const distance=min(284,(skid.end-start)*dir);
    if(distance<18)return;
    const n=small()?6:10;
    const color=water?'#c3eaff':e.rail?'#ffd090':'#af9e87';
    c.save();c.translate(start,e.groundY);c.scale(dir,1);
    let alpha=global.VfxSystem.reduced?.68:.86;
    c.lineCap='round';
    for(let i=0;i<n;i++){
      const x=17+i*(224/n);
      if(x>distance)break;
      const f=clamp((t-x/1040)/.34);
      if(!f||f===1)continue;
      const r=sin(i*4.328),z=5*cos(i*24);
      const y=z-4*f*(1-f)*(11+r*7);
      const dx=x-(20+41*f+r*13)*f;
      c.globalAlpha=alpha*(1-f);
      line(c,dx,y,dx+(6+8*r)*(1-f),y+3-6*f,color,2-f);
      c.globalAlpha*=.61;
      if(water){
        c.beginPath();
        c.ellipse(x,2,7+32*f,2+11*f,0,i%2?1.27:3.64,i%2?2.89:5.15);
        c.lineWidth=1.57-f;c.stroke();
      }else line(c,x+3,z,x-18-f*18,z+2,color,1.6-f);
    }
    c.restore();
  }
  function draw(c,e){
    if(!e.shore&&global.GameData.BIOMES[e.biomeKey]?.rain&&global.ArtQuality?.level!=='low')rain(c,e);
    wake(c,e);
    const footprints=e.player?._footprints;
    if(!footprints?.length)return;
    while(footprints.length&&e.time-footprints[0].t>=.66)footprints.shift();
    c.save();
    for(const step of footprints){
      const age=max(0,e.time-step.t);
      burst(c,step.x,step.y,step.dir,age/.66,1,!small());
    }
    c.restore();
  }
  global.GroundContact={draw,alex,undead};
})(window);
