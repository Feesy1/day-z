// A broken catch lets the capstan pull a loaded trolley. The drum stays a
// solid object in the same lane as the player and the first body it meets.
(function(global){
  'use strict';
  const {min,max}=Math;
  const event=(name,p)=>global.EventBus.emit('pier:'+name,p);

  function release(e,b){
    const s=e.shore;
    if(!s||!e.journey||!b.pier||s.drum!==b||s.blast||b.exploded)return false;
    const fx=global.VfxSystem;
    if(s.haul){
      // A held trigger never skips the collision. Further hits rattle the drum.
      if(e.time-s.haul.sparking>.225){
        s.haul.sparking=e.time;
        fx.spawnBurst(b.x-34,b.y-48,'#ffb72b',4,true);
      }
      return true;
    }
    const first=e.zombies[0];
    if(!first||s.ready||first.x-b.x<=172)return false;
    s.haul={at:e.time,x0:b.x,sparking:e.time,dx:0};
    s.cameraV+=94;
    fx.spawnBurst(b.x-31,b.y-29,'#ffe17b',8,true);
    event('latch',b);
    return true;
  }
  function advance(e){
    const s=e.shore,a=s.haul,b=s.drum;
    if(!a||s.blast||!b||b.exploded)return;
    const t=e.time-a.at;
    // The slack takes up before the wheels turn. Then the rope accelerates
    // the cart to the line speed of the capstan. Stop at contact, even at 20 Hz.
    const u=max(0,t-.11),ramp=min(u,.375);
    const run=322*(ramp*ramp/.75+max(0,u-.375));
    const front=e.zombies[0],limit=front?front.x-58:Infinity;
    b.x=max(b.x,min(limit,a.x0+min(run,375)));
    a.dx=b.x-a.x0;
    if(a.dx>=(a.nextDust||28)){
      a.nextDust=a.dx+57;
      global.VfxSystem.spawnDust(b.x-35,e.groundY,-91,3);
    }
    if(t<.11||front&&b.x<limit-.02&&run<375)return;
    a.impact=e.time;
    b.exploded=true;
    const bars=global.PropsSystem.barrels,i=bars.indexOf(b);
    if(i>=0)bars.splice(i,1);
    global.Shore.blast(e,b,164);
    event('ram',{x:b.x,n:s.barrelKills});
  }

  // Throws cross the rear edge of the pier, so a body in the water cannot
  // hit another walker on the planks or leave a dry landing mark.
  function throwBody(e,c,source){
    const s=e.shore;
    if(!s||!e.journey||!source?.isBarrel||!c.pierThrow)return;
    const n=s.thrown||0;s.thrown=n+1;
    if(n!==0&&n!==2)return;
    const k=n===0?0:1;
    const duration=.76+.162*k;
    c.dominoActive=false;
    c.fallTime=duration/.82;
    c.life=c.maxLife=duration;
    c.restDir=k?1:-1;
    c.tumble=(k?.41:.52)*c.restDir;
    c.lift=0;
    c.waterFlight={span:duration,depth:k?492:363,dx:k?109:-91,origin:c.x,offset:(c.restDir||c.fallDir)*c.height*.41};
    c.impact.mode='throw';
  }

  function tickBody(e,b,dt){
    const a=b.waterFlight,u=min(1,b.age/a.span);
    b.x=a.origin+a.dx*u;
    // Project depth only in the renderer. Simulation and sound use world x.
    if(u<1&&b.life>0)return true;
    if(e.shore){
      const splash={t:e.time,x:b.x+a.offset,depth:a.depth,dir:Math.sign(a.dx)};
      (e.shore.splashes??=[]).push(splash);
      event('splash',splash);
    }
    return false;
  }
  function camera(e,fraction){
    const s=e.shore;
    const room=s.haul?186:240;
    const target=.945-(s.drum.x+room-e.player.x)/e.viewWidth;
    const follow=max(.12,min(fraction,target));
    // Include the last walker when the cue appears. Ease out once the
    // debris is down, even if the group died in a single frame.
    const blend=s.blast?max(0,min(1,(e.time-s.blast.t-.66)/.72)):0;
    return follow+(fraction-follow)*blend;
  }
  global.Mooring={release,advance,throwBody,tickBody,camera};
})(window);
