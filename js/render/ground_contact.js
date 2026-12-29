// Contact details are tied to the same heel, toe and ankle transforms that
// paint the characters. All traces here are cosmetic and use the game clock.
(function(global){
  'use strict';
  const {min,max,abs,cos,sin,PI}=Math;
  const {oval,line,clamp}=global.District;
  const steps=new WeakMap();
  const wet=e=>!!e.shore||e.biomeKey==='suburbs'||!!global.GameData.BIOMES[e.biomeKey]?.rain;
  const small=()=>global.ArtQuality?.level==='low'||global.__IS_MOBILE_DEVICE__;
  function shadow(c,x,y,width,h){
    if(h>12)return;
    const k=1-h/12;
    c.globalAlpha=.22*k;
    oval(c,x,y+1,width*1.22,3.8,'#020a1a');
    c.globalAlpha=.66*k*k;
    oval(c,x,y+.5,width*.87,2.1,'#01040b');
  }
  function alex(c,p,pose){
    if(!pose?.legs||p.jumpZ>10)return;
    c.save();
    const k=global.AlexMotion.scale,dir=p.facing;
    for(const l of pose.legs){
      const o=l.sole;
      const x=p.x+(l.ankle[0]-.275*l.ankle[2]+o.tx)*k*dir;
      shadow(c,x,p.y+(l.near?.6:-.9),15-6*min(1,abs(o.a)*2.1),max(0,k*o.h+(p.jumpZ||0)));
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
    for(let i=0;i<pose.legs.length;i++){
      // Poses are ordered draw lists. Use the actual ankle and support
      // coordinates instead of looking for named properties on an array.
      const a=pose.legs[i].ankle;
      if(!a||a.hidden||a.lift>12)continue;
      const scale=z.raidDrop?.scale||z.roadScale||1;
      const x=z.x+flipX*(a.x+(a.tx||0))*scale;
      const y=z.y+(i?.5:-.6);
      shadow(c,x,y,(13-min(1,abs(a.r)*2.1)*6)*scale,max(0,a.lift*scale+(z.jumpZ||0)));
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