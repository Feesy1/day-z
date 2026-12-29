// An optional rescue gets one later meeting, at a real landmark. The
// previous post already saved the passenger's bit. Only a completed
// intervention crosses an intermediate checkpoint, never a live target.
(function(global){
  'use strict';
  const {min,max,abs,round,sign,cos,sin,PI}=Math;
  const unit=k=>min(1,max(0,k));
  const emit=(key,a)=>global.EventBus.emit('crew:'+key,a);
  const mint='#82ffda';
  function enter(e,t,mem){
    t.relieved=!!mem?.relieved;
    if(t.patrol||t.relieved||!t.people)return;
    const i=global.LiftCrew.reunion(t.post.id,t.people);
    if(i<0)return;
    t.relief={i,medic:global.LiftCrew.medic(i),saved:true,phase:'ready',lift:1,
      dir:1,walk:0,blend:0,duck:0,cv:0,shots:0,spent:false};
  }
  function timeToHelp(e,t,u){
    const p=e.player;
    if(t.approach){
      if(t.approach.release==null||e.time-t.approach.release<1.6)return false;
      const boss=global.EnemySystem.getActiveBoss();
      // Lev covers the retreat from the vats. Seva opens fire in the
      // second exchange. Medics move earlier if Alex is in trouble.
      return boss&&(boss.hp<=boss.maxHp*(u.i===7?.43:.71)||
        p.hp<p.maxHp*.59||e.time-t.approach.release>10);
    }
    const v=e.convoyVan;
    if(v)return v.x>=(u.i===3?1378:3660);
    if(t.roof)return t.roof.furthest>=t.site+5.25*t.roof.step;
    if(t.push){
      const offset=u.i===0?2689:.39*(t.push.finish-t.site);
      return p.x>=t.site+offset;
    }
    return false;
  }
  function start(e,u){
    u.phase='ride';
    u.at=e.time;
    u.carX=e.cameraX-85;
    u.carY=0;
    u.wheel=0;
    emit('return',u);
  }
  function transit(e,u,dt){
    const age=e.time-u.at;
    const w=e.viewWidth,margin=min(291,.245*w);
    const height=min(237,e.groundY*(e.rail?.409:.437));
    const catchUp=unit(age/.93);
    const behind=e.player.x-margin;
    // The hoist accelerates free of the left edge, then follows the
    // runner with slack. No screen-space drift of gun or wheels.
    const speed=(e.cameraX-(u.cam??e.cameraX))/dt;
    u.cam=e.cameraX;
    const dest=max(e.cameraX+w*.314,behind);
    const lead=max(-54,min(59,speed*.145));
    const prev=u.carX;
    if(u.off!=null&&e.time>=u.off){
      u.cv+=dt*1440;
      u.carX+=max(152,u.cv)*dt;
      if(u.carX>e.cameraX+w+147||e.time-u.off>=2.13)u.gone=true;
    }else if(catchUp<1){
      u.carX=dest-(dest-e.cameraX+85)*(1-catchUp)**2;
      u.cv=(u.carX-prev)/dt;
    }else{
      const v=max(-550,min(550,(dest+lead-u.carX)*6.8));
      u.cv+=max(-dt*1920,min(dt*1920,v-u.cv));
      u.carX+=u.cv*dt;
    }
    u.wheel+=(u.carX-prev)/12;
    u.carY=height+17*(1-catchUp)+cos(7.5*age)*1.8-7*sin(PI*catchUp);
    if(!u.target&&!(e.time-u.fire?.at<.24))u.dir=sign(e.player.x-u.carX)||1;
  }
  function toss(e,u){
    const p=e.player,x0=u.carX+32*u.dir*global.LiftCrew.scale(e,u);
    const v=e.convoyVan;
    // On the two wheel stops the safe place to stand is the rear step.
    const aim=v&&v.job?.kind==='push'?v.x-284:p.x+max(-228,min(228,p.vx*.73));
    const to=max((e.worldLeft||0)+64,min(e.worldWidth-60,aim));
    const y0=-u.carY-7-94*global.LiftCrew.scale(e,u);
    u.supply={at:e.time,x0,y0,to,x:x0,y:y0};
    emit('throw',u);
  }
  function live(z){
    return z&&!z._dead&&z.hp>0&&!z.ride&&!z.perch&&!z._underground&&!z.vanish&&
      !z.railJump&&!z.trainLaunched&&!(z.riseTimer>0)&&!z.prologueUnkillable;
  }
  // Body armour for a normal pickup. Catching it before the second
  // bounce converts the fall into a shove against the surrounding pack.
  function receive(e,u,quick){
    const p=e.player,fx=global.VfxSystem,props=global.PropsSystem;
    const heal=min(p.maxHp-p.hp,round(p.maxHp*.23));
    p.hp+=heal;
    const v=e.convoyVan;
    if(v&&abs(v.x-p.x)<444)v.hp=min(v.maxHp,v.hp+round(v.maxHp*.12));
    props.shieldTimer=max(props.shieldTimer||0,quick?3.15:1.75);
    fx.spawnBurst(p.x,p.y-45,mint,9,true);
    const cover={i:u.i,x:p.x,at:e.time,quick,heal,repelled:0};
    u.supply=null;
    u.pulse=cover;
    u.spent=true;
    if(quick){
      for(const z of e.zombies){
        if(!live(z)||abs(z.x-p.x)>319||z.isBoss||z.isMiniBoss||z.isHuntTarget)continue;
        z.stagger=max(z.stagger||0,.59);
        global.CombatSystem.damageZombie(z,round(56*e.dayConfig.hpScale),428,
          sign(z.x-p.x)||p.facing,true,{fixedDamage:true,cover:true},e);
        cover.repelled++;
      }
      fx.spawnRing(p.x,p.y-49,114,mint);
      if(cover.repelled)e.addShake(3,.09);
    }
    emit('catch',cover);
  }
  function supply(e,u){
    const b=u.supply;
    if(!b)return;
    const age=e.time-b.at,k=unit(age/.81);
    const bounce=unit((age-.81)/.465);
    b.x=b.x0+(b.to-b.x0)*k;
    b.y=b.y0*(1-k)-k*16-309*k*(1-k)-47*sin(PI*bounce);
    if(age>=.81&&!b.landed){
      b.landed=true;
      global.VfxSystem.spawnDust(b.x,e.groundY,0,3);
      emit('land',b);
    }
    if(b.y>=-115&&abs(e.player.x-b.x)<=66)receive(e,u,age<1.28);
    else if(age>8.6||abs(e.player.x-b.x)>e.viewWidth*1.03){
      u.supply=null;
      u.spent=true;
    }
  }
  // Schedule the partner shot after the entire volley. A player hit may
  // already be fatal. In that case the round continues through the gap.
  function tag(e,z,dir){
    const u=e.journey.relief;
    if(!u.ready||u.mark||z.prologueUnkillable)return;
    u.mark={z,x:z.x,dir:dir||e.player.facing||1,at:e.time};
  }
  const inFrame=(e,z)=>live(z)&&z.x>e.cameraX+23&&z.x<e.cameraX+e.viewWidth-23;
  function choose(e,u){
    let target=null,score=Infinity;
    const mark=u.mark;
    if(mark&&inFrame(e,mark.z))return mark.z;
    for(const z of e.zombies){
      if(!inFrame(e,z))continue;
      const d=mark?z.x-mark.x:z.x-e.player.x;
      // Prefer the same line of fire. If Alex isn't firing, cover his back.
      const cost=abs(d)+(mark?d*mark.dir< -20?350:0:d*e.player.facing>0?175:0);
      if(cost<score){score=cost;target=z;}
    }
    return target;
  }
  function blast(e,u,x,y,link){
    // Sample the fired pose. Sampling before recoil would start the trail
    // beyond the muzzle by ten scaled units.
    const shot=u.fire={at:e.time,x,y,link,i:u.i,hits:0};
    const muzzle=global.LiftCrew.socket(e,u);
    shot.from=muzzle.x;shot.h=muzzle.y;
    return shot;
  }
  function fire(e,u,z){
    const link=!!u.mark;
    const fx=global.VfxSystem,x=z.x,y=u.ty;
    const shot=blast(e,u,x,y,link);
    // Two shots per visit. A coordinated shot ricochets off the target
    // into nearby attackers, but never takes the last point from a boss.
    u.ready=false;u.target=null;u.mark=null;u.shots++;u.again=e.time+2.35;
    if(u.shots===2){u.off=e.time+.47;u.spent=true;}
    const group=[z];
    if(link){
      for(const q of e.zombies){
        if(q===z||q.isBoss||q.isMiniBoss||q.isHuntTarget||!inFrame(e,q)||abs(q.x-x)>246)continue;
        group.push(q);
        if(group.length>=4)break;
      }
    }
    for(const q of group){
      if(!live(q))continue;
      const hard=q.isBoss||q.isMiniBoss||q.isHuntTarget;
      const damage=hard?min(q.hp-1,round(q.maxHp*(q.isBoss?(link?.038:.017):.112))):
        round((q===z?link?218:157:113)*e.dayConfig.hpScale);
      if(damage<1)continue;
      const h=-(q.height||130)*.52-(q.jumpZ||0);
      if(q!==z)(shot.bounces??=[]).push([q.x,h]);
      fx.spawnBurst(q.x,e.groundY+h,mint,q===z?8:4,true);
      global.CombatSystem.damageZombie(q,damage,hard?0:link?561:306,sign(q.x-u.carX)||1,
        true,{fixedDamage:true,cover:true,precise:true},e);
      shot.hits++;
    }
    emit('cover',shot);
    if(link)e.addShake(2.4,.098);
  }
  // Makar can sever the second climber's hold only while it is actually
  // overhead. The lamp and Alex's air kick still work as on the first wire.
  function cable(e,u,h){
    if(!h||h.phase==='drop'||e.time-h.at<.055)return false;
    u.target=h;u.aimAt=h.at;u.dir=sign(h.x-u.carX)||1;
    u.tx=h.x;u.ty=h.y-e.groundY-115;
    if(e.time-h.at<.234)return true;
    if(!global.Climber.dislodge(e,h))return false;
    const shot=blast(e,u,u.tx,u.ty,false);
    shot.hits=1;shot.wire=true;
    u.mark=null;u.shots++;u.ready=false;u.target=null;u.again=e.time+.86;
    if(u.shots===2){u.off=e.time+.47;u.spent=true;}
    emit('cover',u.fire);
    return true;
  }
  function shoot(e,u){
    if(e.time<(u.again||0))return;
    if(!u.ready){
      u.ready=true;u.since=e.time;
    }
    if(u.i===0&&cable(e,u,e.night?.high))return;
    const z=choose(e,u);
    if(u.target!==z){u.target=z;u.aimAt=e.time;}
    if(!z)return;
    u.dir=sign(z.x-u.carX)||1;
    u.tx=z.x;u.ty=-(z.height||136)*.52-(z.jumpZ||0);
    if(u.mark){
      if(e.time-u.mark.at>=.145)fire(e,u,z);
    }else if(e.time-u.since>1.38&&e.time-u.aimAt>.24)fire(e,u,z);
  }
  function update(e,t,dt){
    const u=t.relief;
    if(t.wait||e.onRoad||e.player.hp<=0||e._finish||u.done||dt<=0)return;
    if(u.phase==='ready'){
      if(e.atExit||!timeToHelp(e,t,u))return;
      start(e,u);
    }
    if(!u.gone){
      transit(e,u,dt);
      const age=e.time-u.at;
      if(u.off==null){
        if(e.atExit||age>8.78){u.ready=false;u.target=null;u.off=e.time;u.spent=true;}
        else if(age>=.79){
          if(u.medic){
            toss(e,u);u.off=e.time+.63;
          }else shoot(e,u);
        }
      }
    }
    if(u.supply)supply(e,u);
    if(u.spent||u.shots)t.relieved=true;
    if(u.gone&&!u.supply&&!(e.time-u.pulse?.at<.44))u.done=true;
  }
  global.Relief={enter,update,tag};
})(window);
