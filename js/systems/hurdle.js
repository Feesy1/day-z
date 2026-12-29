// A hinged roadblock. Crossing the near edge starts a vault. A dash into
// the edge instead breaks both pins and swings the same rail into the pack.
(function(global){
  'use strict';
  const {min,max,abs,sign,sin,PI}=Math;
  const clip=x=>max(0,min(1,x));
  const places={
    d2_m0:[2170,'walker'],d4_m0:[1110,'walker'],d5_m2:[2210,'runner'],
    d8_m1:[2520,'walker','runner'],d9_m1:[961,'bucket','runner'],
    d13_m1:[3340,'walker','riot'],d16_m0:[2595,'runner','walker'],
    d17_m1:[990,'hazmat','runner'],d23_m1:[3300,'riot','walker','runner'],
    d26_m0:[2770,'runner','bucket','runner'],d29_m0:[3205,'bucket','riot','runner'],
    d30_m0:[3100,'riot','runner','runner']
  };
  function install(e,t){
    let scene=places[t.post.id];
    if(t.patrol){
      if(t.patrol%4!==0||t.post.length<2420||t.ferry||t.cable||t.wreck)return;
      scene=[t.post.length-563,'riot','runner','runner'];
    }
    if(!scene||t.ferry||t.wreck||t.cable||t.locked||t.post.ferry)return;
    const x=t.entry+scene[0];
    const gate=t.circuit;
    if(gate&&x-gate.bar<435||t.crew&&x-t.crew.start<523||x>=t.site-396)return;
    if(t.cache&&abs(t.cache.x-x)<313){
      t.cache.x=max(gate?gate.bar+174:t.entry+580,x-333);
    }
    // Clear the approach. Reserve the strip for the swinging face so a
    // stray shot cannot set off a hidden barrel under the player's feet.
    let away=t.site+1040;
    for(const drum of e.barrels){
      if(drum.x<x-460||drum.x>x+488)continue;
      while(e.barrels.some(z=>abs(z.x-away)<268))away+=304;
      drum.x=away;
    }
    t.hurdle={x,list:scene.slice(1),lit:false,fall:null,dir:1,angle:0,slide:0,reach:0,hits:0};
  }

  function wake(e,b){
    b.lit=true;
    b.raised=e.time;
    const short=e.journey.pressure>.44||e.player.hp<e.player.maxHp*.42||e.journey.returning;
    const n=short?1:b.list.length;
    const cap=min(16,e.dayConfig.maxAlive+2);
    for(let i=0;i<n&&e.zombies.length<cap;i++){
      const type=b.list[i];
      const z=global.EnemySystem.spawnZombieAt(b.x+105+83*i,type,
        e.dayConfig.hpScale*(e.dayConfig.day<=3?.86:.97),e);
      z.march=true;
      z.climbAt=e.time-.104+i*.048;
      z.attackTimer=1.36+i*.1;
      z.fromGate=true;
    }
  }

  // The attackers press against the far face for a moment, then vault it
  // themselves. There is no waiting if the player vaults first.
  function climb(e,b,z){
    if(z.hopGate){
      const h=z.hopGate,u=clip((e.time-h.at)/h.span);
      if(z.stagger>0||z.freezeTimer>0||b.fall!=null){
        z.hopGate=null;
        z.jumpVz=0;
        return false;
      }
      z.jumpZ=364*u*(1-u);
      z.x=h.from+(h.to-h.from)*u;
      z.facing=h.dir;
      z._airBlend=clip(z.jumpZ/30);
      if(u>=1){
        z.hopGate=null;z.jumpVz=0;z.landedAt=e.time;
        z.attackTimer=max(z.attackTimer,.26);
        global.VfxSystem.spawnDust(z.x,z.y,68*h.dir,3);
      }
      return true;
    }
    if(b.fall!=null||!e.onRoad||z.stagger>0||z.jumpZ>0||z.freezeTimer>0||z.isBoss||
        z.isMiniBoss||z.wire||z.backLeapAir||z.shieldBashRush>0||z._feralDash)return false;
    const p=e.player,x=z.x-b.x;
    const dir=x<0?1:-1;
    if((p.x-b.x)*dir<0||abs(x)>88||abs(p.x-b.x)<6)return false;
    z.facing=dir;
    z.guardStrikePending=z.strikePending=false;
    z.attackAnim=0;
    z.attackTimer=max(z.attackTimer,.31);
    if(z.gateWait==null)z.gateWait=e.time+(z.type==='hound_z'?.41:z.type==='runner'?.98:1.35);
    if(z.gateWait<e.time&&!p.vault&&!b.climbing){
      z.hopGate={at:e.time,from:z.x,to:b.x+122*dir,dir,span:z.type==='hound_z'?.52:.66};
      z.gateWait=null;
      b.climbing=e.time+z.hopGate.span-.22;
    }
    return true;
  }

  function hit(e,z,dir,crush,rank){
    z.hopGate=null;
    const solid=z.hasShield&&z.armor>0||z.type==='tank';
    z.guardStrikePending=z.strikePending=false;
    z.attackAnim=z.lungeWindup=0;
    z.attackTimer=max(z.attackTimer||0,.79);
    z.stagger=max(z.stagger||0,crush?.72:.51);
    z.jumpVz=solid?126:crush?267-rank*37:178;
    const low=z.type==='hound_z';
    const y=z.y-(z.jumpZ||0)-(low?39:crush?57:96);
    const x=z.x-dir*19;
    const base=crush?220-29*rank:113;
    const damage=Math.ceil(base*(e.dayConfig.hpScale||1));
    global.CombatSystem.damageZombie(z,damage,solid?472:crush?878:630,dir,true,
      {boot:!crush,gateStrike:true,crush,rank,fixedDamage:true,_hitY:y},e);
    global.VfxSystem.spawnBurst(x,y,solid?'#92dbff':'#ffe196',7,true);
    e.addShake(crush?4.7:3.3,.105);
    e.hitstop=max(e.hitstop,crush?.044:.037);
    e.cameraImpulse=max(-297,min(297,(e.cameraImpulse||0)-dir*(crush?139:85)));
    global.EventBus.emit('hurdle:hit',{x,y,crush,rank});
  }

  function tip(e,b,dir){
    b.fall=e.time;b.dir=dir;
    const p=e.player;
    p.stepOut=p.frontKick=p.vault=p.runUp=null;
    global.VfxSystem.spawnBurst(b.x-22*dir,p.y-17,'#ffe381',11,true);
    global.EventBus.emit('hurdle:tip',b);
    e.addShake(3.2,.09);
  }
  function fall(e,b){
    const t=e.time-b.fall;
    if(t>.75||b.down)return;
    const u=clip(t/.236),v=clip((t-.186)/.427);
    b.angle=PI*.5*(u*(1.55-.55*u)-.114*sin(PI*clip((t-.236)/.164)));
    b.slide=239*v*(2-v);
    const next=b.slide+max(0,83*sin(b.angle));
    if(b.reach<next&&b.hits<3){
      // Check the whole swept span. Contact order is spatial, even if a
      // frame contains two targets and they were spawned in reverse order.
      for(let i=b.hits;i<3;i++){
        let target,at=next+35;
        for(const z of e.zombies){
          if(z.hp<=0||z._dead||z.isBoss||z.isMiniBoss||z._gateHit===b||z.jumpZ>119)continue;
          if(z.climbAt!=null&&e.time-z.climbAt<.268)continue;
          const d=(z.x-b.x)*b.dir;
          if(d<b.reach-41||d>at)continue;
          target=z;at=d;
        }
        if(!target)break;
        target._gateHit=b;
        hit(e,target,b.dir,true,b.hits++);
      }
    }
    b.reach=max(b.reach,next);
    if(!b.landed&&u>=1){
      b.landed=true;
      global.EventBus.emit('hurdle:drop',b);
      global.VfxSystem.spawnDust(b.x+b.dir*next,e.groundY,251*b.dir,9);
    }
    if(v>=1)b.down=true;
  }
  function tick(e,t,b){
    if(!b.lit&&e.onRoad&&e.player.x>b.x-516&&!t.locked){
      if(b.warn==null)b.warn=e.time;
      // The pressure strip releases the hatch. A slow approach gives the
      // pack time to climb onto the road before the take-off step.
      const distance=b.x-e.player.x;
      if(distance<117||e.player.dashFrom!=null&&distance<326||e.time-b.warn>1.91)wake(e,b);
    }
    if(b.climbing&&e.time>b.climbing)b.climbing=0;
    if(b.fall!=null)fall(e,b);
    else if(!e.onRoad&&abs(e.player.x-b.x)>e.viewWidth*.8){
      // The road checkpoint is behind the camera. Keep the low footprint
      // if the player later doubles back from the encounter.
      b.fall=e.time-1;b.down=true;b.angle=PI*.5;
    }
  }
  function move(e,b,old,dt,forced){
    const p=e.player;
    if(!e.onRoad||b.fall!=null||forced||p.hp<=0||p.inMech){
      p.vault=null;
      return false;
    }
    let h=p.vault;
    const dir=sign(p.x-old);
    if(p.dashFrom!=null&&dir&&(!h||h.u<.28)&&
       (b.x-p.x)*dir<=88&&(b.x-old)*dir>=-3){
      tip(e,b,dir);
      return false;
    }
    if(!h){
      if(!dir||(b.x-old)*dir<0||(b.x-p.x)*dir>116||p.dashFrom!=null)return false;
      const from=dir*min(116,max(0,(b.x-old)*dir));
      h=p.vault={dir,u:0,x:b.x,from:b.x-from,hit:false,span:p.runUp?.power>.7?.566:.663};
      p.stepOut=p.frontKick=p.runUp=null;
      global.EventBus.emit('hurdle:up',b);
      global.VfxSystem.spawnDust(p.x,p.y,-dir*118,4);
    }
    h.u=min(1,h.u+dt/h.span*(p.dashFrom!=null?1.5:1));
    const u=h.u,d=h.dir;
    p.x=h.from+(b.x+d*141-h.from)*u;
    p.jumpZ=(220+36*u)*u*(1-u);
    p.vx=(p.x-old)/max(.001,dt);
    if(!h.planted&&u>=.215){
      b.plant=h.planted=e.time;
      global.EventBus.emit('hurdle:plant',b);
    }
    if(!h.hit&&u>=.565&&u<=.954){
      let reach=74,target;
      for(const z of e.zombies){
        const dist=(z.x-p.x)*d;
        if(dist< -15||dist>reach||z._dead||z.hp<=0||z.isBoss||z.isMiniBoss||z.jumpZ>88)continue;
        if(z.climbAt!=null&&e.time-z.climbAt<.451)continue;
        reach=dist;target=z;
      }
      if(target){
        hit(e,target,d,false,0);
        h.hit=true;
      }
    }
    if(u>=1){
      p.vault=null;
      p.landSquash=.9;p.vaultLand=e.time;
      global.EventBus.emit('hurdle:land',{x:p.x});
      global.VfxSystem.spawnDust(p.x,p.y,d*192,7);
    }
    return true;
  }
  global.Hurdle={install,move,tick,climb};
})(window);
