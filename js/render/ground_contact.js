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
      // Separation widens the penumbra while the hard contact patch
      // contracts. Project the soft part away from the setting sun.
      c.globalAlpha=.42*k*k;
      oval(c,soleX+h*.36,y+.21,width*(1.21-.19*k),1.82+h*.17,'#0a0c1e');
      c.globalAlpha=.63*k*k*k;
      oval(c,x,y-.12,width*(.38+.28*k),1.28+.32*k,'#01040b');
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
  function dockCast(c,x,w,height,x0,x1,y0,y1,air,compact,lean,opacity){
    const y=(y0+y1)*.5;
    const reach=height*(compact?.086:.133);
    const left=x+min(x0,x1),right=x+max(x0,x1);
    const rear=x0<x1?y0:y1,front=x0<x1?y1:y0;
    // The projected shoulder and head travel with the torso. Flatten
    // the silhouette in depth, keeping its lit-side contour angular.
    const sway=min(w*.38,max(-w*.38,lean));
    const joint=x+w*1.67+sway*.6;
    const far=x+height*(compact?.724:.631)+sway;
    const gap=clamp((right-left)/w-.52);
    c.globalAlpha=opacity*(.918-.43*min(1,air/12));
    c.fillStyle='#0c142e';
    c.beginPath();
    c.moveTo(left-w*.59,rear-.16);
    if(gap>0){
      const fork=right+gap*min(w*.12,(joint-right)*.08);
      c.quadraticCurveTo(left-w*.48,rear-2.6,left+w*.42,rear-1.6);
      c.lineTo(fork,y+reach*(.275-.056*gap));
      c.lineTo(right-w*.59,front-.65);
    }
    c.quadraticCurveTo(right-w*.06,front-2.5,right+w*.58,front-.76);
    if(compact){
      c.lineTo(joint+w*.62,y+reach*.12);
      c.lineTo(joint+w*1.08,y+reach*.34);
      c.lineTo(far,y+reach*.91);
      c.lineTo(far-w*.12,y+reach);
      c.lineTo(joint+w*.6,y+reach*.94);
      c.lineTo(joint+w*.16,y+reach*.62);
      c.lineTo(joint-w*.35,y+reach*.62);
      c.lineTo(joint-w*.87,y+reach*.97);
      c.lineTo(joint-w*1.36,y+reach*.93);
    }else{
      c.lineTo(joint-w*.07,y+reach*.13);
      c.lineTo(joint+w*.06,y+reach*.31);
      c.lineTo(far,y+reach*.93);
      c.lineTo(far-w*.11,y+reach*1.02);
      c.lineTo(joint+w*.04,y+reach*.82);
      c.lineTo(joint-w*.85,y+reach*.98);
      c.lineTo(joint-w*1.33,y+reach*.87);
    }
    c.closePath();c.fill();
    c.globalAlpha=1;
  }
  function cast(c,e,x,y,w,height,x0,x1,y0=y,y1=y,air=0,compact=false,lean=0,opacity=1){
    if(e.shore||e.journey?.ferry){
      dockCast(c,x,w,height,x0,x1,y0,y1,air,compact,lean,opacity);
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
    const skew=global.GameEngine.shore||global.GameEngine.journey?.ferry;
    const lift0=skew?k*l0.sole.h:0,lift1=skew?k*l1.sole.h:0;
    const sway=pose.head&&pose.waist?(pose.head[0]-pose.waist[0])*dir*k*.52:0;
    cast(c,global.GameEngine,p.x,p.y+k*a.floor,31,144,x0+lift0*.63,x1+lift1*.63,
      p.y+k*a.floor+lift0*.13,p.y+k*b.floor+lift1*.13,rise,false,sway);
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
  function footprint(c,e,z,pose,flipX,opacity=1){
    const q0=pose.legs[0]?.ankle,q1=pose.legs[1]?.ankle;
    if(q0&&q1&&!(q0.hidden&&q1.hidden)){
      const s=z.raidDrop?.scale||z.roadScale||1;
      const quay=e.shore||e.journey?.ferry,base=quay?.56:1;
      const x0=(flipX*(q0.x+(q0.tx||0)*base-(quay?1:0))+(quay?q0.lift*.68:0))*s;
      const x1=(flipX*(q1.x+(q1.tx||0)*base-(quay?5:0))+(quay?q1.lift*.68:0))*s;
      const y0=z.y+((quay?q0.lift*.085:0)-.47)*s,y1=z.y+((quay?q1.lift*.085:0)+.61)*s;
      const rise=q0.hidden?q1.lift:q1.hidden?q0.lift:min(q0.lift,q1.lift);
      // A lost limb has no second projection and cannot pin the shadow
      // to the ground during the hop on the surviving leg.
      const size=pose.cast?min(1.86,max(.92,pose.unit/1.46)):1;
      cast(c,e,z.x,z.y,31*s*size,146*s*size,q0.hidden?x1:x0,q1.hidden?x0:x1,
        q0.hidden?y1:y0,q1.hidden?y0:y1,(z.jumpZ||0)+rise*s,true,flipX*(pose.hip?.[0]||0)*s*.36,opacity);
    }
  }
  // At the instant of impact the silhouette still belongs to the last
  // stride. Follow the throw, flatten it as the torso rolls over, then
  // leave the diffuse contact shadow to Landing on touchdown.
  function falling(c,e,b,fall,air){
    const pose=b.lastPaintedPose;
    if(fall>=1||!pose?.legs||b.bossId||b.type==='hound_z'||b.startFlip||b.startRoll)return;
    const weight=(1-fall*fall)*max(.15,1-air/116)*min(1,b.life*5);
    const dir=b.restDir||b.fallDir||1;
    const skew=dir*fall*2.3;
    c.save();
    c.translate(b.x+air*.68-dir*fall*7,b.y+air*.085);
    c.transform(1-.12*fall,0,skew,1-.75*fall,0,0);
    c.translate(-b.x,-b.y);
    footprint(c,e,b,pose,-b.facing||1,weight);
    c.restore();
  }
  function undead(c,z,t,flipX){
    const pose=z._paintedPose;
    if(!pose||z.railJump||z.perch||z.jumpZ>10||z.trainLaunched||z.backflipRot)return;
    const e=global.GameEngine;
    if(pose.pads){
      const size=z.raidDrop?.scale||z.roadScale||1;
      c.save();
      for(const pad of pose.pads){
        const lift=pad.lift*size+(z.jumpZ||0);
        if(lift>=12)continue;
        const x=z.x+flipX*pad.x*size;
        shadow(c,x,z.y,pad.width*size,lift,x);
      }
      c.restore();
    }
    if(!pose.legs)return;
    const water=wet(e)&&global.ArtQuality?.level!=='low';
    let prev=steps.get(z);
    if(water&&!prev){prev={cycle:pose.phase,at:-1,stamp:t};steps.set(z,prev);}
    c.save();
    footprint(c,e,z,pose,flipX);
    for(let i=0;i<pose.legs.length;i++){
      // Poses are ordered draw lists. Use the actual ankle and support
      // coordinates instead of looking for named properties on an array.
      const a=pose.legs[i].ankle;
      if(!a||a.hidden||a.lift>12)continue;
      const scale=z.raidDrop?.scale||z.roadScale||1;
      const x=z.x+flipX*(a.x+(a.tx||0))*scale;
      const y=e.shore?z.y:z.y+(i?.5:-.6);
      const h=max(0,a.lift*scale+(z.jumpZ||0));
      if(e.shore){
        const center=z.x+flipX*(a.x-(i?6:1)+(a.tx||0)*.28)*scale;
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
  global.GroundContact={draw,alex,undead,falling};
})(window);
