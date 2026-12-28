// A cocoon feeds one visible host. A severed cord is permanent. Any gun can
// break a shell on its own, but killing the host or cutting across the cord
// exposes the heart and reverses the next discharge.
(function(global){
  'use strict';
  const zones={
    2: ['grave','walker','runner','raider'],
    8: ['spore','runner','spitter','screamer','hazmat'],
    14:['shell','tank','tank','tank','tank'],
    16:['forge','firefighter','exploder','firefighter','leaper'],
    24:['reactor','leaper','tank','spitter','hazmat','tank'],
    26:['vent','hazmat','screamer','hazmat','runner','hazmat'],
    30:['feed','tank','hound_z','riot','tank']
  };
  const clamp=k=>Math.max(0,Math.min(1,k));
  const live=z=>z && z.hp>0 && !z._dead;
  function create(n,day){
    const row=zones[day];
    if(!row)return;
    n.root={
      type:row[0],guard:row[n.id+1],host:null,cut:null,awake:false,since:-8,
      flash:-5,alarm:-10,snap:-5,next:Infinity,air:0,pulse:null
    };
  }

  function wake(e,n){
    const r=n.root;
    if(r.awake||n.destroyed)return;
    r.awake=true;
    r.since=e.time;
    const dir=e.player.x<n.x?-1:1;
    const x=n.x+dir*(r.type==='shell'?177:r.type==='vent'?122:147);
    const scale=e.dayConfig.hpScale;
    const z=global.EnemySystem.spawnZombieAt(x,r.guard,scale*(r.type==='grave'?.92:1),e);
    z.rootId=n.id;
    z.attackTimer=.72;
    z.stagger=.26;
    z._wokeAt=e.time;
    z._stoodFrom=n.id ? .15 : .76;
    z.vx=dir*(r.type==='grave'?94:129);
    r.host=z;
    r.side=dir;
    r.next=e.time+(r.type==='reactor'?.25:r.type==='vent'?.34:.53);
    if(n.id)global.EventBus.emit('hive:rise',n);
    const fx=global.VfxSystem;
    fx.spawnDust(x,n.y-1,dir*43,6);
    if(n.id>0 && r.type!=='grave'){
      // An offset escort creates a line for the CheyTac and Titan trials.
      const support=r.type==='feed'?(n.id===2?'screamer':'hound_z'):
        r.type==='shell'?(n.id===2?'riot':'runner'):n.brood;
      const flank=n.x-dir*133;
      const z2=global.EnemySystem.spawnZombieAt(flank,support,scale*.86,e);
      z2.attackTimer=.68;
      z2.stagger=.41;
      z2.jumpZ=58;
      z2.jumpVz=126;
      z2.vx=-dir*178;
      z2.postBorn=e.time;
      z2._postDrop=true;
    }
  }

  function snap(e,n,why){
    const r=n.root;
    if(!r || r.cut!=null || n.destroyed)return false;
    r.cut=e.time;
    r.snap=e.time;
    r.how=why;
    const host=r.host;
    r.endX=host?.x??n.x+119*(r.side||-1);
    r.endH=host?(host.jumpZ||0)+Math.min(91,host.height*.54):68;
    const fx=global.VfxSystem;
    global.Hive.expose(e,n,why==='dash'?3:2.22);
    global.EventBus.emit('hive:cut',n);
    if(why!=='kill' && live(host)){
      host.stagger=Math.max(host.stagger||0,.59);
      host.flinchTimer=.17;
      host.flinchWeight=.83;
      host.exposedTimer=1.27;
      host.vx=(Math.sign(host.x-e.player.x)||1)*185;
    }
    const mid=(r.endX+n.x)*.5;
    fx.spawnBurst(mid,n.y-54,'#bcff72',9,true);
    if(why==='dash'){
      n.hp=Math.max(1,n.hp-Math.round(n.maxHp*.21));
      n.hitFlash=.14;
      e.hitstop=Math.max(.033,e.hitstop);
      e.addShake(4,.09);
    }
    return true;
  }

  function move(e,oldX){
    const p=e.player;
    if(!(p.dashTimer>0 || Math.abs(p.vx)>950))return;
    for(const n of e.nests){
      const r=n.root;
      if(n.destroyed||!r||r.cut!=null||!live(r.host))continue;
      // Intersect the actual interval between the host and the shell.
      const left=Math.min(n.x,r.host.x),right=Math.max(n.x,r.host.x);
      if(Math.max(p.x,oldX)+15>=left && Math.min(p.x,oldX)-15<=right)snap(e,n,'dash');
    }
  }

  function damage(e,n,dmg,through,blade){
    const r=n.root;
    if(!r)return dmg;
    if(!r.awake)wake(e,n);
    if(r.cut==null){
      if(through||blade){
        snap(e,n,blade?'blade':'shot');
      }else if(n.weakUntil<=e.time){
        r.flash=e.time;
        return Math.max(1,Math.round(dmg*(r.type==='grave'?.76:.43)));
      }
    }
    if(through && (r.type==='shell'||r.type==='feed') && !(e.time-r.lineHit<.28)){
      r.lineHit=e.time;
      global.EventBus.emit('hive:pierce',n);
      // A single bonus even for a burst of simultaneous piercing pellets.
      return dmg+Math.round(n.maxHp*.105);
    }
    return dmg;
  }

  // Waking is separate from movement so a point-blank first shot uses
  // exactly the same collision list as every subsequent shot.
  function approach(e){
    for(const n of e.nests)if(!n.destroyed && n.root && !n.root.awake &&
        Math.abs(e.player.x-n.x)<745)wake(e,n);
  }

  function impact(e,n,x){
    const p=e.player,fx=global.VfxSystem;
    n.root.snap=e.time;
    fx.spawnBurst(x,n.y-47,'#92ffec',12,true);
    global.EventBus.emit('hive:turn',{x});
    // A counter discharges into the nest at the moment of contact.
    global.PropsSystem.damageNest(n,Math.round(n.maxHp*.22),e);
    p.invuln=Math.max(.14,p.invuln||0);
    e.hitstop=Math.max(e.hitstop,.044);
    e.addShake(4,.13);
  }

  function travel(e,n,dt){
    const r=n.root,a=r.pulse,p=e.player;
    a.age+=dt;
    const dx=a.dir*dt*a.speed;
    const last=a.x;
    a.x+=dx;
    if(a.age>1.82 || a.x<(e.worldLeft||0)+40||a.x>e.worldWidth-40){
      r.pulse=null;
      return;
    }
    if(!a.friendly && Math.abs(a.x-p.x)<48+Math.abs(dx)*.5){
      if(p.dashTimer>0 || p.evadeUntil>e.time){
        a.friendly=true;
        a.dir*=-1;
        a.speed=806;a.age=0;
        a.x=p.x;
        a.back=true;
        snap(e,n,'dash');
        global.EventBus.emit('hive:turn',p);
      }else{
        global.PlayerSystem.damagePlayer(a.type==='feed'?24:16,e,p.x-a.dir);
        global.VfxSystem.spawnBurst(p.x,p.y-53,'#ff9944',7,true);
        r.pulse=null;
      }
      return;
    }
    if(!a.friendly)return;
    if(a.back && !n.destroyed && (a.x-n.x)*a.dir>=-55){
      a.back=false;
      impact(e,n,n.x);
    }
    for(const z of e.zombies.slice()){
      if(z._dead || z.isBoss || (z.jumpZ||0)>79 || z._rootHit===a ||
          (z.x-last)*a.dir< -61 || (z.x-a.x)*a.dir>49)continue;
      z._rootHit=a;
      z.jumpVz=151;
      const value=Math.round(e.dayConfig.hpScale*(z.isMiniBoss?48:173));
      global.CombatSystem.damageZombie(z,value,422,a.dir,true,
        {fixedDamage:true,isExplosive:true,rupture:true},e);
    }
  }

  function release(e,n){
    const r=n.root;
    if(!r)return;
    r.arm=false;
    r.air=0;
    if(r.cut==null&&r.host){
      r.cut=e.time;
      r.endX=r.host.x;
      r.endH=Math.min(91,r.host.height*.54)+(r.host.jumpZ||0);
    }
    if(!n.ruptured || r.type==='grave' || r.type==='spore')return;
    const dir=Math.sign(n.x-e.player.x)||1;
    r.pulse={type:r.type,x:n.x+32*dir,dir,speed:735,age:0,friendly:true};
  }

  function attack(e,n){
    const r=n.root;
    r.arm=false;
    r.next=e.time+(r.type==='reactor'?2.15:2.82);
    const dir=r.dir;
    const x=n.x+dir*56;
    if(r.type==='spore'){
      const y=n.y-151,gy=e.groundY;
      const dx=r.aim-x;
      const duration=.76+Math.min(.31,Math.abs(dx)/1490);
      global.CombatSystem.enemyProjectiles.push({
        isSpit:true,lob:true,time:0,duration,arc:111,x,y,ox:x,oy:y,
        vx:dx/duration,vy:(gy-y-444)/duration,targetX:r.aim,groundY:gy,
        reach:73,radius:14,damage:14,wind:.81,justFired:true
      });
      global.EventBus.emit('enemy:attack',{type:'spitter',shooter:n,lob:true});
      return;
    }
    if(r.type==='vent'){
      r.air=1.15;
      global.EventBus.emit('hive:vent',n);
      return;
    }
    r.pulse={x,dir,type:r.type,speed:r.type==='forge'?371:r.type==='feed'?536:426,age:0,friendly:false};
    global.EventBus.emit('hive:pulse',n);
  }

  function fan(e,n,dt){
    const r=n.root;
    r.air=Math.max(0,r.air-dt);
    const k=clamp(r.air*4);
    // The extractor pulls the front line back over the grate. A severed
    // cord lets the pressure purge the room instead of feeding the host.
    for(const z of e.zombies){
      const dx=n.x-z.x;
      if(z.isBoss||z.isMiniBoss||z._dead||Math.abs(dx)>421||z.jumpZ>50)continue;
      const flip=r.cut!=null;
      z.x+=Math.sign(dx)*(flip?-1:1)*Math.min(Math.abs(dx),k*dt*(flip?253:157));
      z.x=Math.max((e.worldLeft||0)+44,Math.min(e.worldWidth-44,z.x));
    }
    if(!r.air&&r.cut!=null){
      n.root.snap=e.time;
      const fx=global.VfxSystem;
      fx.spawnBurst(n.x,n.y-115,'#a8ffd2',13,true);
      global.PropsSystem.damageNest(n,Math.round(n.maxHp*.14),e);
    }
  }

  function update(e,n,dt){
    const r=n.root;
    if(!r||!r.awake)return;
    if(r.pulse)travel(e,n,dt);
    if(n.destroyed)return;
    if(r.cut==null && (!live(r.host) || Math.abs(r.host.x-n.x)>493))snap(e,n,'stretch');
    if(r.type==='grave'||r.type==='shell')return;
    if(r.air>0)fan(e,n,dt);
    if(r.arm && e.time>=r.fire)attack(e,n);
    if(!n.destroyed && !r.arm && e.time>=r.next && Math.abs(e.player.x-n.x)<687){
      r.arm=true;
      r.alarm=e.time;
      r.fire=e.time+(r.type==='spore'?.73:r.type==='feed'?.95:.85);
      r.aim=e.player.x;
      r.dir=Math.sign(e.player.x-n.x)||-1;
      global.EventBus.emit('hive:warn',n);
    }
  }

  function armorLoss(save){
    if(!save.state.clearedPins?.d30_m0)return 0;
    return Math.max(0,Math.min(4,save.state.brokenFeeds|0))*20;
  }
  global.Roots={create,wake,move,snap,damage,approach,update,release,armorLoss};
})(window);
