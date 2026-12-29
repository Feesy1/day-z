// Intercept the officers in the continuous journey. The transport runs on
// the far side of the street. Its step and the actors share the near edge.
(function(global){
  'use strict';
  const {min,max,abs,sign,round}=Math;
  const clip=x=>max(0,min(1,x));
  const ease=x=>x*x*(3-2*x);
  const event=(id,data)=>global.EventBus.emit('raid:'+id,data);
  // First berth, then signed legs. A reversing truck presents the other
  // step. Keep ample room for the previous road on a cold checkpoint load.
  const routes={
     4:[393,942],
     6:[342,1130],
     8:[-301,1242],
    14:[386,-818,1175],
    17:[-293,1164,-918],
    20:[397,1107,932],
    25:[323,-879,1250],
    29:[370,1080,-859,1268]
  };
  // Don't deliver the rider into the blast radius of a parked drum.
  // Choose an adjacent bay before the wheels turn, never move a prop
  // that the player has already seen or extinguished.
  function berth(x,lo,hi){
    const q=global.PropsSystem;
    let best=x,loss=Infinity;
    for(let d=-325;d<=325;d+=13){
      const option=x+d;
      if(option<lo||option>hi)continue;
      let cost=abs(d);
      for(const b of q.barrels)if(!b.exploded)cost+=max(0,211-abs(option-b.x))*14;
      for(const b of q.streetHazards)if(!b.exploded)cost+=max(0,279-abs(option-b.x))*4;
      if(cost<loss){loss=cost;best=option;}
    }
    return best;
  }
  function install(e,t){
    if(e.dayConfig.type!=='hunt_elites')return;
    const route=routes[e.dayConfig.day];
    if(!route)return;
    global.InterceptPass?.prepare();
    const dir=sign(route[0]);
    const to=dir>0?berth(t.site+route[0],t.site+263,t.site+421):
      berth(t.site+route[0],t.site-421,t.site-263);
    const start=to+dir*657;
    const quota=5+Math.round(e.dayConfig.day*.35);
    t.raid={route,dir,quota,left:quota,x:start,start,to,at:null,v:0,spin:0,travel:0,phase:'arrive',hatch:0,boarding:0};
  }

  function depart(e,r){
    r.phase='drive';r.at=e.time;
    r.start=r.x;
    const next=r.route[global.EnemySystem.huntSpawnedCount];
    const room=max(846,abs(next));
    const left=(e.worldLeft||0)+342;
    if(!e.player.hitch&&r.dir===-1&&min(r.x,e.player.x)-left<664)r.dir=1;
    const end=r.x+r.dir*room;
    r.to=r.dir>0?max(end,e.player.x+774):max(left,min(end,e.player.x-728));
    if(r.dir>0)r.to=berth(r.to,max(r.x,e.player.x)+753,r.to+307);
    else r.to=berth(r.to,left,min(r.x,e.player.x)-661);
    e.worldWidth=max(e.worldWidth,r.to+930);
    // Linear middle section, integrating velocity on the two ramps keeps
    // both wheel travel and the rider's landing independent of frame rate.
    r.span=abs(r.to-r.x)/576+.5;
    r.go=e.time;
    event('drive',r);
  }
  function open(e,r){
    r.phase='open';r.at=e.time;
    event('hatch',r);
  }
  function brake(e,r){
    r.phase='brake';r.at=e.time;r.brake=r.at;
    r.x=r.to;r.v=0;r.hatch=0;
    event('brake',r);
    const fx=global.VfxSystem;
    fx.spawnDust(r.x-155,e.groundY-13,72,4);
    fx.spawnDust(r.x+134,e.groundY-13,-51,3);
  }
  function stepX(r){
    return r.x-r.dir*151;
  }
  function possible(e,r){
    return r.phase==='latch'||r.phase==='drive'&&e.time-r.at<.46;
  }
  function update(e,r,dt){
    const p=e.player,old=r.x;
    if(r.at==null){
      r.at=e.time;
      event('engine',r);
    }
    const age=e.time-r.at;
    switch(r.phase){
      case 'arrive':{
        const u=clip(age/1.26);
        r.x=r.to+(r.start-r.to)*(1-u)**1.85;
        if(u===1)brake(e,r);
        break;
      }
      case 'latch':{
        // If a mark was killed from a distance leave the handrail lit
        // until Alex has a reasonable chance to get to it.
        const delta=r.dir*(stepX(r)-p.x);
        if(r.armed==null&&delta<351)r.armed=e.time;
        if(r.armed!=null&&(e.time-r.armed>1.17||p.hitch&&e.time-p.hitch.at>.23))depart(e,r);
        break;
      }
      case 'drive':{
        const u=min(r.span,age);
        const travel=u<.5?u*u:u<=r.span-.5?u-.25:r.span-.5-(r.span-u)**2;
        r.x=r.start+r.dir*576*travel;
        if(u===r.span)brake(e,r);
        break;
      }
      case 'brake':{
        // A vehicle can outrun someone on foot. It cannot deliver soldiers
        // into empty space and finish the encounter behind their back.
        if(age>=.14 && (p.hitch||r.dir*(r.to-p.x)<min(474,e.viewWidth*.543)))open(e,r);
        break;
      }
      case 'open':
        r.hatch=ease(clip(age/.275));
        break;
      case 'fight':
        r.hatch=1-ease(clip((age-.56)/.39));
        break;
      case 'clear':
        r.hatch=max(0,r.hatch-dt*3);
        break;
    }
    const dx=r.x-old;
    r.spin+=dx/39;
    r.travel+=abs(dx);
    r.v=dx/dt;
    if(abs(r.v)>200&&r.travel>=(r.nextDust||0)){
      r.nextDust=r.travel+97;
      global.VfxSystem.spawnDust(r.x-sign(dx)*155,e.groundY-13,-sign(dx)*105,2);
    }
  }

  // This is the spawn condition for an officer, not a cosmetic marker.
  function ready(r){
    return r.phase==='open'&&r.hatch===1;
  }
  function unload(e,r,z,order){
    const h=e.player.hitch;
    const side=h?r.dir:sign(r.x-e.player.x)||r.dir;
    const x=r.x+side*(h?97:102);
    r.phase='fight';r.at=e.time;r.target=z;
    // From the step Alex intercepts the officer before the carrier can
    // slot in front. Their trajectories diverge from the instant of release.
    z.order=h?-side:side*order;
    const to=x-z.order*157;
    drop(e,z,x,r.x+31*z.order,.44,side);
    drop(e,z.cell,to,r.x-46*z.order,.47,side);
    if(h){
      h.leap=e.time;h.x=e.player.x;h.to=r.x+r.dir*6;
      h.height=e.player.jumpZ;
    }
    event('drop',{x:r.x,dir:side,type:z.type,ride:!!h});
  }
  function drop(e,z,x,from,span,dir){
    const scale=z.isHuntTarget ? .4 : .68;
    z.raidDrop={at:e.time,from,to:x,span,scale,initial:scale};
    z.x=from;z.y=e.groundY;z.jumpZ=67;
    z.facing=-dir;
    z._airBlend=1;z._isMoving=false;
    z.attackTimer=.78;
  }
  function jump(e,z,dt){
    const a=z.raidDrop,u=clip((e.time-a.at)/a.span);
    a.scale=a.initial+(1-a.initial)*ease(u);
    z.x=a.from+(a.to-a.from)*u;
    z.jumpZ=67*(1-u)+124*u*(1-u);
    z.jumpVz=0;z.animTime+=dt;
    z._airBlend=1-ease(clip((u-.75)*4));
    if(u<1)return true;
    z.raidDrop=null;
    z.landSquash=.9;
    global.VfxSystem.spawnDust(z.x,e.groundY,(a.to-a.from)*.65,z.isHuntTarget?5:3);
    return false;
  }
  function letGo(p){
    p.hitch=null;p.frontKick=null;
    p.stepOut=null;p.jumpZ=0;p.landSquash=.87;
  }
  function dismount(e,p){
    const height=p.hitch.lastHeight||p.jumpZ;
    letGo(p);
    if(height>0){
      p.offTruck={at:e.time,height,span:Math.sqrt(height/584)};
      p.jumpZ=height;
    }
  }
  function killed(e,r,z){
    if(r.target!==z)return;
    const p=e.player;
    if(p.hitch)dismount(e,p);
    r.target=null;r.at=e.time;r.armed=null;r.hatch=0;
    const next=r.route[global.EnemySystem.huntSpawnedCount];
    if(next){
      const left=(e.worldLeft||0)+342;
      r.dir=next<0&&min(p.x,r.x)-left>664?-1:1;
      r.phase='latch';r.missed=false;
      r.left=r.quota;
      event('latch',r);
    }else{
      r.phase='clear';
      global.VfxSystem.spawnBurst(r.x+79,e.groundY-141,'#ffb152',13,true);
      event('stop',r);
    }
  }

  function blow(e,r,p,h){
    const dir=r.dir,z=r.target;
    h.struck=e.time;
    const fx=global.VfxSystem;
    if(!z||z.hp<=0||abs(z.x-p.x)>161)return;
    const x=p.x+dir*79,y=e.groundY-89;
    const guard=z.cell;
    if(guard)global.Hunt.disconnect(e,z,'boot');
    else{
      z.overloadUntil=e.time+1.3;
      z.breakUntil=e.time+.47;
      z.armor=0;
    }
    const hit=(unit,n)=>{
      const power=round(n);
      unit.raidDrop=null;
      unit.hitHeight=.43;unit.hitDir=dir;unit.stagger=.37;
      unit.jumpVz=94;unit.vx=dir*(unit===z?310:653);
      global.CombatSystem.damageZombie(unit,power,0,dir,true,{fixedDamage:true,boot:true},e);
    };
    if(!z._dead)hit(z,z.maxHp*(h.burst!=null ? .27 : .18));
    if(h.burst!=null){
      if(!z._dead){
        z.vx=dir*570;
        z.jumpVz=169;
      }
      fx.spawnRing(x,y,79,'#cffcfd');
      event('driveHit',{x,dir});
    }
    e.hitstop=max(e.hitstop,.065);
    e.addShake(5.3,.14);
    e.cameraImpulse=-dir*174;
    fx.spawnBurst(x,y,'#b3fffd',12,false);
    r.hit={x,y,at:e.time,dir};
    event('boot',r.hit);
  }

  function move(e,r,dt,previous,input,forced){
    const p=e.player;
    update(e,r,dt);
    if(p.offTruck){
      const f=p.offTruck;
      const k=clip((e.time-f.at)/f.span);
      p.jumpZ=(1-k)*(f.height+43*k);
      if(k===1){
        p.offTruck=null;p.landSquash=.78;
        global.VfxSystem.spawnDust(p.x,e.groundY,0,3);
      }
      return k<1;
    }
    const step=stepX(r);
    let h=p.hitch;
    if(!h&&possible(e,r)&&!r.missed&&!forced&&!p.inMech&&p.dashFrom==null&&input){
      const gap=step-p.x;
      if(abs(gap)<49&&(gap*input>=-9||input===r.dir)){
        h=p.hitch={at:e.time,x:p.x,dir:r.dir,turn:input===r.dir,stage:'hook'};
        r.boarding++;p.stepOut=p.frontKick=null;
        event('grab',{x:step,dir:r.dir});
      }
    }
    if(!h)return false;
    const age=e.time-h.at;
    if(!input||input===r.dir)h.turn=true;
    if(forced||p.dashFrom!=null||(h.leap==null&&age>.16&&h.turn&&input===-r.dir)){
      r.missed=true;
      p.x=p.dashFrom!=null?p.x:previous;
      dismount(e,p);
      event('leave',r);
      return false;
    }
    if(h.leap==null){
      const u=ease(clip(age/.235));
      h.stage=u<1?'hook':'running';
      p.x=h.x+(step-h.x)*u;
      p.jumpZ=(39+Math.cos(r.spin*2)*1.6)*u+4*u*(1-u)*18;
      h.crouch=u;
      h.plant=u;
      h.grip=step+r.dir*28;
    }else{
      const k=e.time-h.leap;
      if(h.burst!=null&&k<.42){
        p._ghostTick-=dt;
        if(p._ghostTick<=0){
          p._ghostTick+=.088;
          global.VfxSystem.addDashGhost(previous,p.y-h.lastHeight);
        }
      }
      h.stage='strike';
      const u=clip(k/.53);
      p.x=h.x+(h.to-h.x)*u;
      p.facing=r.dir;
      p.jumpZ=h.height*(1-u)+226*u*(1-u);
      h.crouch=1-clip(k*4);
      h.plant=1-clip(k*9);
      if(k>.21&&k<.53)p.frontKick={at:h.leap+.238,dir:r.dir,hit:e.time,x0:p.x};
      if(k>=.412&&!h.struck)blow(e,r,p,h);
      if(k>=.53)letGo(p);
    }
    if(p.hitch)h.lastHeight=p.jumpZ;
    p.vx=(p.x-previous)/dt;
    p.animDir=sign(p.vx)*p.facing||1;
    return true;
  }
  function goal(e,r){
    if(r.phase==='latch')return stepX(r);
    return r.phase==='drive'||r.phase==='arrive'?r.to:r.x;
  }
  function hint(e,r,ru){
    const p=e.player;
    const d=goal(e,r)-p.x;
    const arrow=d<0?'← ':'',tail=d>=0?' →':'';
    if(p.hitch)return ru?'На подножке':'On board';
    if(r.phase==='latch')return arrow+(ru?'На подножку':'Catch the step')+tail;
    if(r.phase==='open'||r.phase==='brake'&&abs(d)<392)return ru?'Высадка!':'Squad incoming!';
    return arrow+(ru?'К броневику':'Intercept')+tail;
  }
  global.Intercept={install,move,goal,ready,unload,killed,jump,stepX,possible,hint};
})(window);