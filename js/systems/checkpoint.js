// Route set pieces. A player can back up to draw out the guards or finish
// the encounter on the approach. No hold timer or separate interaction key.
(function(global){
  'use strict';
  // Distance in world units, then the packs that enter together. Guards of
  // a specific kind count once, including if a barrel kills the whole pack.
  const routes={
    d1_m1:['patrol',
      [2465,'walker walker','walker walker','walker walker walker','walker walker']],
    d7_m0:['gantry',
      [1790,'walker runner spitter','bucket spitter','spitter runner'],
      [3370,'runner spitter','bucket walker spitter','firefighter spitter','runner spitter']],
    d10_m1:['riot',
      [2160,'riot walker','riot runner','riot bucket'],
      [3920,'riot riot','riot walker runner','riot bucket']],
    d15_m0:['column',
      [1990,'runner tank','hound_z raider','tank'],
      [3445,'leaper raider','riot tank','runner runner tank'],
      [4490,'raider raider','tank riot','tank']],
    d19_m0:['cargo',
      [2270,'hound_z hound_z','hound_z runner hound_z','tank hound_z'],
      [4410,'hound_z hound_z runner','riot hound_z hound_z','tank hound_z hound_z']],
    d28_m1:['laser',
      [1930,'leaper runner walker','screamer tank','runner runner walker'],
      [3465,'runner walker runner','tank spitter leaper','screamer runner','tank runner'],
      [5240,'leaper walker leaper','tank screamer tank','runner runner spitter','tank leaper screamer']]
  };
  const names={
    patrol:['Расчисти путь','Clear the road'],
    gantry:['Плевальщики','Spitters'],
    riot:['Разбей щиты','Break shields'],
    column:['Охрана','Escort'],
    cargo:['Свора','Hounds'],
    laser:['Заслон','Lockdown']
  };
  const keyEnemy=(kind,type)=>kind==='gantry'?type==='spitter':
    kind==='riot'?type==='riot':kind==='cargo'?type==='hound_z':
    kind==='column'?type==='tank'||type==='raider':true;

  function create(eng){
    const plan=routes[eng.dayConfig.missionId];
    if(!plan)return null;
    const [kind,...stops]=plan;
    const posts=stops.map(([x,...packs],index)=>{
      const waves=packs.map(row=>row.split(' '));
      const total=waves.flat().filter(type=>keyEnemy(kind,type)).length;
      return {x,kind,index,waves,total,count:0,next:0,due:0,openedAt:null,start:null,
        pulse:-10,armed:false,vent:-8,fall:null,beamAt:-8,echo:-8};
    });
    return {kind,posts,index:0,current:null,vehicle:kind==='column'?{
      x:1190,v:0,travel:0,bump:-4,started:false
    }:null};
  }

  function progress(eng,b,z){
    if(b.openedAt!=null || z._scoredAtPost)return;
    z._scoredAtPost=true;
    b.count++;
    b.pulse=eng.time;
    if(b.kind==='patrol'){
      if(b.count===3){
        b.alarmAt=eng.time;
        b.lure={x:b.x+138,y:eng.groundY,until:eng.time+3.46};
        global.EventBus.emit('post:siren',b);
      }
      // A kill in the spilled fuel sets off the bonnet. Resolve the blast
      // next tick, outside the weapon's victim list and the scoring loop.
      if(b.count>=5 && b.ignition==null && (b.count===b.total ||
          eng.time-b.alarmAt>1.16 && Math.abs(z.x-b.lure.x)<282)){
        b.ignition=eng.time+.125;
      }
    }
    if(b.count<b.total)return;
    b.openedAt=eng.time;
    const fx=global.VfxSystem;
    fx.spawnBurst(b.x,eng.groundY-49,'#b3fff1',7,true);
    fx.spawnDust(b.x,eng.groundY,34,6);
    global.EventBus.emit('post:clear',b);
    const line=eng.route.posts;
    line.current=null;
    line.index++;
    if(line.vehicle) line.vehicle.bump=eng.time;
  }

  function kill(eng,z){
    const b=eng.route.posts.current;
    if(!b)return;
    // The patrol alarm counts any nearby kill. Other posts track their
    // own guards so distant crossfire cannot pre-clear the next wave.
    if((z.post===b && z.postGuard) ||
        (b.kind==='patrol' && Math.abs(z.x-b.x)<=764))progress(eng,b,z);
  }

  function spawn(eng,b,types,line){
    const n=b.next++;
    ++b.serial;
    b.spawnAt=eng.time;
    b.due=eng.time+({patrol:1.82,gantry:2.37,riot:1.73,column:2.12,cargo:1.84,laser:1.65})[b.kind];
    global.EventBus.emit('post:wave',b);
    for(let i=0;i<types.length;i++){
      const delay=b.kind==='cargo'?.19:b.kind==='laser'?.26:.32;
      b.waiting.push({at:eng.time+delay*i,type:types[i],i});
    }
    const drop=line.vehicle?line.vehicle.x:b.x;
    global.VfxSystem.spawnDust(drop+100,eng.groundY-8,63,n===0?8:4);
  }

  function send(eng,b,line,entry){
    const {type,i}=entry;
    const day=eng.dayConfig;
    const drop=line.vehicle?line.vehicle.x:b.x;
    const guard=keyEnemy(b.kind,type);
    const x=drop+96+i*86+(b.kind==='riot'?65:0);
    const hp=b.kind==='patrol'?.82:day.hpScale*(guard?1.06:.92);
    const z=global.EnemySystem.spawnZombieAt(x,type,hp,eng);
    z.post=b;
    z.postGuard=guard;
    z.postWave=b.serial;
    z.postBorn=eng.time;
    z.facing=-1;
    z.attackTimer=.57+i*.1;
    b.bornAt=eng.time;
    if(b.kind==='gantry' && guard){
      // The high shot locks onto the actual player. Shooting the tank
      // during the intake spills the acid onto the guards below.
      z.x=drop+269;
      z.jumpZ=155;
      z.nextLob=true;
      z.attackTimer=0;
      z.perch={until:eng.time+1.39,range:z.attackRange};
      z.attackRange=940;
    } else if(b.kind==='riot'){
      z.climbAt=eng.time;
      z._skillCd=guard?.12+i*.64:1.35;
      if(guard)z.speed*=1.23;
    } else if(b.kind==='patrol'){
      // Scale the bonnet, plant a hand, then drop into the street. The
      // rear passenger slips round the bumper rather than copying the pose.
      if(i===1){
        z.x=drop+337;
        z.climbAt=eng.time;
      }else{
        z.x=drop+(i===0?144:260);
        z.jumpZ=i===0?126:192;
        z.climbAt=eng.time;
        z.vaultAt=eng.time+.57;
        z.jumpVz=26;
        z.vx=i===0?-324:-203;
        z.stagger=.49;
        z._postDrop=true;
      }
    } else {
      const height=b.kind==='column'?103:b.kind==='cargo'?36:b.kind==='laser'?51:54;
      z.x=drop+128+i*43;
      z.jumpZ=height+i*9;
      z.jumpVz=(i%2?70:111)+i*28;
      z.vx=-198-i*41;
      z.stagger=.43+i*.012;
      z._postDrop=true;
      if(b.kind==='column')line.vehicle.bump=eng.time;
    }
  }

  function perch(eng,z,dt){
    const a=z.perch;
    if(!a)return false;
    if(z.vent>0 || z.stagger>0 || eng.time>=a.until || z.spit?.released){
      if(z.vent>0){
        const b=z.post;
        b.vent=eng.time;
        const pool=global.PropsSystem.addAcidPool(z.x-98,eng.groundY+2,126);
        pool.life=pool.maxLife=2.1;
        pool.spit=true;
        pool.spitDir=-1;
        pool.dmgCd=.72;
        global.EventBus.emit('spit:pool',pool);
      }
      z.attackRange=a.range;
      z.perch=null;
      z.stagger=Math.max(z.stagger||0,.42);
      z.vx=-278;
      z.jumpVz=92;
      z._postDrop=true;
      return false;
    }
    z.y=eng.groundY;
    z.jumpVz=0;
    z.jumpZ=155;
    const onScreen=z.x>eng.cameraX-30 && z.x<eng.cameraX+eng.viewWidth+28;
    global.Spitter.attack(z,eng,dt,-1,Math.abs(z.x-eng.player.x),onScreen,eng.player,1);
    return true;
  }

  function scatter(eng,b,x,width,power,dir){
    const fx=global.VfxSystem;
    let impacts=0;
    // Damage can remove the target, trigger a death explosion or open a
    // post mid-iteration. Snapshot only for this single impact.
    for(const z of eng.zombies.slice()){
      if(z._dead || Math.abs(z.x-x)>width || z.isBoss || z.perch)continue;
      impacts++;
      const side=dir||Math.sign(z.x-x)||1;
      z.jumpVz=210;
      z.stagger=Math.max(z.stagger||0,.52);
      fx.spawnBurst(z.x,z.y-65,dir?'#84f7ff':'#ffaf53',5,true);
      const dmg=Math.round(power*eng.dayConfig.hpScale*(z.isMiniBoss?.32:1));
      global.CombatSystem.damageZombie(z,dmg,513,side,true,{fixedDamage:true,isExplosive:true,fromPost:true},eng);
    }
    return impacts;
  }

  function cargo(eng,b){
    const t=eng.time,p=eng.player;
    let a=b.fall;
    if(a && !a.hit && t>=a.at){
      a.hit=true;
      const dodge=p.dashTimer>0||p.evadeUntil>t;
      if(b.openedAt==null && Math.abs(p.x-a.x)<110 && !dodge)global.PlayerSystem.damagePlayer(21,eng,a.x);
      a.impacts=scatter(eng,b,a.x,189,310,0);
      eng.addShake(7,.17);
      global.VfxSystem.spawnBurst(a.x,eng.groundY-14,'#ffd57c',15,true);
      for(const side of [-1,1])global.VfxSystem.spawnDust(a.x+67*side,eng.groundY,side*320,9);
      global.EventBus.emit('post:drop',a);
      b.nextDrop=t+2.10;
    }
    if(!a||t-a.at>.91){
      b.fall=null;
      if(b.openedAt==null && t>=b.nextDrop && b.x-p.x<540){
        // Warn at the committed impact point, not at a moving reticle.
        const x=Math.min(b.x+27,p.x+96);
        b.fall={x,at:t+1.13,hit:false};
        global.EventBus.emit('post:warn',b.fall);
      }
    }
  }

  function laser(eng,b){
    const t=eng.time,p=eng.player;
    if(b.armed && t>=b.fire){
      b.armed=false;
      b.beamAt=t;
      b.nextBeam=t+2.21;
      if(p.x<b.x-795)return;
      // A runner can bait the emitter into a nearer shot. A full dodge
      // still parries on contact, even if the mark is against a crowd.
      const bait=b.stopX!=null&&p.x<b.stopX;
      const reflect=bait || p.dashTimer>0 || p.evadeUntil>t;
      if(reflect){
        b.echo=t;
        b.reflectX=bait?b.stopX:p.x;
        scatter(eng,b,b.x-98,518,303,1);
        eng.hitstop=Math.max(.052,eng.hitstop);
      }else global.PlayerSystem.damagePlayer(17,eng);
      global.EventBus.emit('post:beam',b);
      eng.addShake(3,.09);
    }
    if(!b.armed&&t>=b.nextBeam&&p.x>b.x-680){
      b.armed=true;
      b.stopX=eng.journey?Math.max(b.x-771,p.x-132):null;
      b.fire=t+1.17;
      global.EventBus.emit('post:warn',b);
    }
  }

  function patrol(eng,b){
    const t=eng.time;
    if(b.blast!=null){
      if(!b.driver && t>=b.blast+.56){
        // The occupant behind the cracked glass stumbles out through the
        // sprung door. The progress bar is already final if the gate fell.
        b.driver=true;
        const z=global.EnemySystem.spawnZombieAt(b.x+221,'walker',1.06,eng);
        z.facing=-1;
        z.uniform=1;
        z._wokeAt=t;
        z._stoodFrom=.47;
        z.stagger=.36;
        z.vx=-109;
        z.attackTimer=.76;
        global.EventBus.emit('post:driver',z);
      }
      return;
    }
    if(b.ignition==null || t<b.ignition)return;
    const x=b.lure.x;
    b.blast=t;
    b.lure.until=t;
    global.CombatSystem.triggerExplosion(x,eng.groundY-79,272,168,false,'#fd8c33',
      {isExplosive:true,isBarrel:true,cruiser:true},eng);
    global.EventBus.emit('post:bonnet',{x});
  }

  function update(eng,dt){
    const line=eng.route.posts;
    let b=line.posts[line.index];
    const p=eng.player,t=eng.time;
    const truck=line.vehicle;
    if(truck){
      const target=b?.x??eng.worldWidth+555;
      const free=target-truck.x;
      // Racing the column brings its next jump-off point forward. It
      // coasts to a stop instead of rubber-banding into a retreating hero.
      const chase=p.x>truck.x-690;
      const speed=!b?515:free<=0?0:chase?Math.min(298,110+(690+p.x-truck.x)*.31,free*4):0;
      truck.v+=(speed-truck.v)*(1-Math.exp(-dt*5.8));
      const dx=Math.min(free,truck.v*dt);
      truck.x+=dx;
      truck.travel+=dx;
      if(truck.v>92 && !truck.started){
        truck.started=true;
        global.EventBus.emit('convoy:throttle',truck);
      }
      if(truck.v<20)truck.started=false;
    }
    if(line.kind==='patrol'){
      patrol(eng,line.posts[0]);
      b=line.posts[line.index];
    }
    if(line.kind==='cargo'){
      for(const g of line.posts){
        if(g.fall || (g.start!=null&&g.openedAt==null))cargo(eng,g);
      }
      // A falling load may have just killed the last hound. Never re-arm
      // its gate from a stale local reference in this same update.
      b=line.posts[line.index];
    }
    if(!b || eng._finish || eng.ended)return;
    if(!line.current){
      if(p.x<b.x-606 || truck && truck.x<b.x-360)return;
      line.current=b;
      b.start=b.due=t;
      b.serial=0;
      b.waiting=[];
      b.nextDrop=t+.62;
      b.nextBeam=t+.27;
      global.EventBus.emit('post:enter',b);
    }
    if(b.kind==='laser')laser(eng,b);
    let waveLeft=false,guards=0;
    for(const z of eng.zombies){
      if(z.post!==b||z._dead)continue;
      if(z.postWave===b.serial)waveLeft=true;
      if(z.postGuard && !z._scoredAtPost)guards++;
      // Removing a shield with a bullet or meeting its charge with a dash
      // clears this place in the phalanx. The unarmoured body can still bite.
      if(b.kind==='riot' && z.postGuard && !z._scoredAtPost &&
        (z.shieldLost || z.armor<=0 || z._parryAt!=null)){
        if(z.hasShield){
          z.shieldLost=true;z.hasShield=false;z.armor=0;
          global.VfxSystem.spawnFlyingShield(z.x-18,z.y-z.height*.56,eng.groundY,1);
        }
        progress(eng,b,z);
      }
    }
    if(b.openedAt!=null || b.x-p.x>890)return;
    // The alarm also counts approaching walkers from the street. Never
    // unload a redundant pack once the remaining quota is already here.
    if(b.kind==='patrol' && b.count+guards>=b.total)return;
    if(!b.waiting.length && b.next<b.waves.length &&
       (t>=b.due || !waveLeft && t>b.bornAt+.48))spawn(eng,b,b.waves[b.next],line);
    while(b.waiting.length && t>=b.waiting[0].at){
      if(b.kind==='patrol' && b.count+guards>=b.total)break;
      send(eng,b,line,b.waiting.shift());
      guards++;
    }
  }

  function move(eng){
    const line=eng.route.posts;
    const b=line.posts[line.index];
    if(!b)return;
    const p=eng.player;
    const stop=b.x-69;
    if(p.x>stop){
      p.x=stop;
      if(p.dashTimer>0 && p.dashDir>0){
        p.dashTimer=0;
        global.VfxSystem.spawnDust(p.x,p.y,94,5);
      }
    }
  }

  function objective(eng,ru){
    const b=eng.route?.posts?.current;
    return b?names[b.kind][ru?0:1]+' '+b.count+'/'+b.total:null;
  }

  global.Checkpoint={create,kill,move,update,perch,objective};
})(window);
