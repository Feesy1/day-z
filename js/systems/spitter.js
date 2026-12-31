(function(global){
  'use strict';
  // Shooting in Day Z is horizontal. A player behind a screen of walkers
  // needs a counter that works without hitting a specific body part.
  const radius = 62;
  function screened(z, target, dir, enemies){
    return enemies.some(b=>b!==z && b.hp>0 && !b._dead && !b.trainLaunched &&
      (b.x-z.x)*dir>28 && (target.x-b.x)*dir>=-12 && (b.jumpZ||0)<100);
  }

  function point(z, pose, name) {
    const p = pose?.[name] || (name==='tank' ? [29,-110] : [-40,-100]);
    const k=z.roadScale||1;
    return [z.x-z.facing*p[0]*k,z.y-(z.jumpZ || 0)+p[1]*k];
  }

  function launch(z,a,eng) {
    const pose=global.Walker2D?.spitterPose(z,eng.time);
    const [x,y]=point(z,pose,pose?.launch?'launch':'mouth');
    const gy=eng.groundY || eng.laneBottom;
    const dx=a.x-x;
    const duration=a.lob ? .70 + Math.min(.13,Math.abs(dx)/2400) : .39 + Math.abs(dx)/1100;
    const arc=a.lob ? 115 : 34;
    // The target stays fixed from the start of the windup. The high shot clears
    // intervening bodies. A quick shot is aimed at the chest and can miss.
    const ey=a.lob ? gy : gy-73;
    const vx=dx/duration, vy=(ey-y-4*arc)/duration;
    global.CombatSystem.enemyProjectiles.push({
      isSpit:true, lob:a.lob, time:0, duration, arc, x, y, ox:x, oy:y, vx, vy,
      targetX:a.x, groundY:gy, reach:radius, radius:a.lob ? 12 : 8,
      damage:z.damage, wind:a.wind, justFired:true, strand:!!pose?.launch
    });
    global.EventBus.emit('enemy:attack',{type:'spitter',shooter:z,lob:a.lob});
  }

  function attack(z,eng,dt,dir,range,onScreen,target,speed) {
    if (z.vent>0) {
      z.vent=Math.max(0,z.vent-dt);
      if(z.vent<=.76) z.releasePose=null;
    }
    let a=z.spit;
    // Give melee and objectives to the existing contact resolver.
    if (!a) {
      if (target!==eng.player || !onScreen || range<=135 || range>=z.attackRange || z.attackAnim>0) return false;
      z.facing=dir;
      z._inMeleeRange=false;
      if (z.attackTimer<=0) {
        const lob=screened(z,target,dir,eng.zombies) || !!z.nextLob;
        a=z.spit={x:target.x,dir,lob,elapsed:0,wind:lob?.73:.45,recovery:lob?.47:.36,released:false};
        global.EventBus.emit('spit:wind',{z,a,rate:Math.max(.5,Math.min(speed,1.15))});
      }
    }
    global.Walker2D?.braceSpitter(z,eng.time);
    z._moveBlend=(z._moveBlend || 0)*Math.exp(-14*dt);
    z._isMoving=false;
    if (!a) return true;
    z.facing=a.dir;
    const last=a.elapsed;
    a.elapsed+=dt*Math.max(.5,Math.min(speed,1.15));
    if (!a.released && last<a.wind && a.elapsed>=a.wind) {
      a.released=true;
      a.releaseElapsed=a.elapsed;
      launch(z,a,eng);
      z.nextLob=!a.lob;
      z.attackTimer=Math.max(1.05,z.attackCd/Math.max(.5,speed) - a.wind + (a.lob?.34:0));
    }
    if (a.elapsed>=a.wind+a.recovery) z.spit=null;
    return true;
  }

  // Optional interruption for a clear line of fire. No precision aiming,
  // no cancellation after release and no trigger from stray burn ticks.
  function interrupt(z,eng,secondary) {
    const a=z.spit;
    if (secondary || !a || a.released || !a.lob || z.hp<=0) return;
    const [x,y]=point(z,z._paintedPose,'tank');
    z.vent=.92;
    global.EventBus.emit('spit:vent',{z});
    z.releasePose=a;
    z.spit=null;
    z.nextLob=false;
    z.attackTimer=1.48;
    global.VfxSystem.spawnBurst(x,y-14,'#dcff61',12,true);
    global.VfxSystem.spawnRing(x,y,33,'#c7fd59');
  }

  // Only the spitter's marked acid harms the horde. Existing pools from
  // protective suits, bosses and elite attacks keep their old rules.
  function corrode(pool,eng,impact) {
    for (const z of eng.zombies.slice()) {
      if (z._dead || z.hp<=0 || z.isBoss || z.isMiniBoss || z.trainLaunched ||
          z.type==='spitter' || z.type==='hazmat' || (z.jumpZ||0)>28 ||
          Math.abs(z.x-pool.x)>pool.r || (!impact && z.acidTick>0)) continue;
      z.acidTick=.58;
      z.acidSlow=.76;
      const dir = z.x>=pool.x ? 1 : -1;
      global.CombatSystem.damageZombie(z,impact?46:14,0,dir,true,{spitAcid:true},eng);
    }
  }

  function impact(ep,eng) {
    const props=global.PropsSystem,p=eng.player,gy=ep.groundY,x=ep.targetX,vfx=global.VfxSystem;
    const pool=props.addAcidPool(x,gy+2,ep.reach);
    pool.life=pool.maxLife=3.12;
    pool.spit=true;
    pool.spitDir=Math.sign(ep.vx) || 1;
    pool.dmgCd=.62;
    global.EventBus.emit('spit:pool',pool);
    // The impact, liquid and spray share the age of this pool.
    vfx.addDecal(x,gy+1,38,'acid','rgba(75,102,24,.23)');
    if (Math.abs(p.x-x)<=ep.reach && !(p.dashTimer>0)) global.PlayerSystem.damagePlayer(ep.damage,eng,x);
    corrode(pool,eng,true);
  }

  // Analytic flight across both frame rates. Reserve the first draw for
  // the exact lip location. The renderer samples this same parabola.
  function fly(ep,dt,eng) {
    if (ep.justFired) { ep.justFired=false; return false; }
    ep.time+=dt;
    const u=ep.lob?Math.min(1,ep.time/ep.duration):ep.time/ep.duration;
    const h=(eng.groundY || eng.laneBottom)-ep.groundY;
    ep.groundY+=h;
    ep.oy+=h;
    const dy=ep.groundY-(ep.lob?0:73)-ep.oy;
    ep.x=ep.ox+(ep.targetX-ep.ox)*u;
    ep.y=ep.oy+dy*u+4*ep.arc*u*(u-1);
    ep.vy=(dy+4*ep.arc*(2*u-1))/ep.duration;
    if (ep.lob) {
      if (u<1) return false;
      impact(ep,eng);
      return true;
    }
    const p=eng.player;
    if(!ep.passed && p._bladeGuard && global.WeaponSystem.catchBlade(eng,ep.x,ep.y,ep)){
      global.VfxSystem.spawnBurst(ep.x,ep.y,'#bcef59',7,true);
      return true;
    }
    if (!ep.passed && Math.abs(ep.x-p.x)<(p.inMech?58:32) && ep.y>p.y-174 && ep.y<p.y) {
      if (p.dashTimer>0 || p.invuln>0) ep.passed=true;
      else {
        global.PlayerSystem.damagePlayer(ep.damage,eng,p.x-ep.vx);
        const dir=Math.sign(ep.vx)||1;
        global.EventBus.emit('spit:contact',ep);
        global.VfxSystem.addBloodBurst(ep.x,ep.y,dir,52,'#84cc16');
        global.VfxSystem.spawnBloodSpray(ep.x,ep.y,dir,'#84cc16',13,.58);
        return true;
      }
    }
    if (ep.y>=ep.groundY || ep.time>1.8) {
      global.EventBus.emit('spit:contact',ep);
      global.VfxSystem.spawnBloodSpray(ep.x,ep.groundY-3,Math.sign(ep.vx)||1,'#84cc16',9,.46);
      return true;
    }
    return false;
  }
  global.Spitter={radius,point,attack,interrupt,corrode,fly};
})(window);

