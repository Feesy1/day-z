// A street arch changes the local coordinate origin. Keep nearby objects
// alive across it, including travelling rounds and falling, wounded bodies.
(function(global){
  'use strict';
  const fxLists=['corpses','particles','shells','gibs','decals','flyingHeads','flyingArms','flyingLegs',
    'impactDecals','muzzleDecals','hitStars','bloodBursts','texts','dashGhosts','explosions','snaps','slashes'];
  const ordnance=['bullets','grenades','enemyProjectiles','pickups','toxicClouds'];
  const props=['acidPools','fires','shockZones','buffDrops','barrels','streetHazards'];
  function blood(e){
    const p=e.player,hp=p.hp/p.maxHp;
    const pulse=hp<.48&&!p.inMech?(.48-hp)*1.65+Math.sin((e.time+(p.bodyClock||0))*7)*.12:0;
    // A field dressing restores HP immediately. Ease out the screen edge
    // left by the last hit without postponing a new warning.
    const fade=e.journey?.bloodAtGate;
    return Math.max(e.hurtFlash*.85,pulse,(e.screenSplatter||0)*.65,
      fade&&e.time<.44?fade*(1-e.time/.44)**2:0);
  }
  function take(e){
    const from=e.journey.gate;
    const left=e.cameraX-316,right=e.cameraX+e.viewWidth+314;
    const near=o=>(o.x??o.x1)>=left && (o.x??o.x1)<=right;
    const rows=(system,keys)=>keys.map(k=>[system,k,system[k].filter(o=>near(o)&&!o.pier)]);
    const crowd=e.zombies.filter(z=>near(z)&&z.hp>0&&!z._dead&&!z.isBoss&&!z.isHuntTarget&&
      !z.wire&&!z.ride&&!z.perch&&!z.raidCase&&!z.railJump&&!z.trainLaunched);
    return {crowd,from,base:e.time,blood:blood(e),splatter:e.screenSplatter,vanLane:!!e.convoyVan,lists:[...rows(global.VfxSystem,fxLists),
      ...rows(global.CombatSystem,ordnance),...rows(global.PropsSystem,props)]};
  }
  function offset(obj,key,x){
    if(Number.isFinite(obj[key]))obj[key]+=x;
  }
  function move(obj,dx){
    for(const key of ['x','x1','x2','prevX','ox','originX','targetX','landingX','startX'])offset(obj,key,dx);
    const arc=obj.pierThrow;
    if(arc){arc.start+=dx;arc.contactX+=dx;}
  }
  function enter(e,old){
    const t=e.journey,p=e.player,prev=old.player;
    const {crowd,from,base,lists}=old.near;
    const dx=t.entry-from;
    for(const z of crowd){
      move(z,dx);
      z.y=e.groundY;
      if(z.spit)move(z.spit,dx);
      if(z._swingTarget)z._swingTarget=z._swingTarget===prev?p:null;
      // Countdown fields keep their remaining time. Absolute cues on the
      // previous local clock must follow it back to zero.
      for(const key of ['climbAt','landedAt','revAt','firedAt','rushAt','aimAt','brewAt','_wokeAt',
        '_counterGrace','breakUntil','_lastCritAt','_trainLandedAt','_wireLanded','vaultAt'])offset(z,key,-base);
      if(z.castSlab)z.castSlab=null;
      offset(z,'slabRelease',-base);
      z.archPassed=z.x>=t.entry;
      z.march=true;
      e.zombies.push(z);
    }
    for(const [system,key,objects] of lists)for(const obj of objects){
      if(obj.chargeOn&&!crowd.includes(obj.chargeOn))continue;
      move(obj,dx);
      // FieldAmmo.flight rebuilds x from the launch point and a relative throw.
      if(key==='pickups' && obj.type==='ammo' && Number.isFinite(obj.age) && Number.isFinite(obj.dx))
        offset(obj,'from',dx);
      // The next district already owns the props beyond the near apron.
      if(key==='barrels'||key==='streetHazards'){
        if(obj.x>t.entry+e.viewWidth || obj.x<t.entry-526)continue;
        if(key==='streetHazards'){
          obj.vanLane??=old.near.vanLane;
          obj.clockOffset=(obj.clockOffset||0)+base;
          offset(obj,'ruinedAt',-base);
        }
        obj.fromArch=true;
      }
      system[key].push(obj);
    }
    // Rig state is sampled by both the gun socket and the painted pose.
    // Carry the foot plants with their world origin or a one-frame turn
    // will try to pull the ankles back to the previous street.
    if(prev._alexMotion){
      const rig=p._alexMotion=prev._alexMotion;
      offset(rig,'lastX',dx);
      offset(rig,'contactX',dx);
      for(const grip of [rig.turn,rig.stop])
        if(grip?.feet)for(const foot of grip.feet)offset(foot,'x',dx);
    }
    if(prev.runUp){
      p.runUp={...prev.runUp,x:p.x,hp:p.hp,hit:prev.runUp.hit-base,until:prev.runUp.until-base};
    }
    p.bodyClock=(prev.bodyClock||0)+base;
    if(prev.struck&&base-prev.struck.t<.42)p.struck={...prev.struck,t:prev.struck.t-base};
    if(prev.overdriveTimer>0){
      p.overdriveTimer=prev.overdriveTimer;
      p.overdriveMaxTime=prev.overdriveMaxTime;
      p.overdriveWeapon=p.activeWeaponId=prev.overdriveWeapon;
      p.reloading=false;
      p.fireCooldown=prev.fireCooldown;
    }
    if(prev._cycleEject){
      p._cycleEject=prev._cycleEject;
      if(p._cycleEject.brass)move(p._cycleEject.brass,dx);
    }
    if(prev._footprints){
      p._footprints=prev._footprints;
      for(const f of p._footprints){move(f,dx);offset(f,'t',-base);}
    }
    if(prev.activeWeaponId===p.activeWeaponId){
      for(const k of ['meleeSwing','meleeSwingSpeed','meleeComboTimer','meleeComboStep','meleeStrikeWeaponId','meleeStyleIdx','meleeLungeVx',
         'meleeStrikePending','meleeSecondStrikePending','_reloadDrop','gunSpinTimer','shotIdleTimer','kickPhase','muzzleFlash','_lowAim','_airBlend']){
        if(prev[k]!=null)p[k]=prev[k];
      }
    }
    e.hurtFlash=old.hurt;
    e.screenSplatter=old.near.splatter||0;
    t.bloodAtGate=old.near.blood;
    if(prev.flashblindTimer>0)p.flashblindTimer=prev.flashblindTimer;
    e.cameraImpulse=old.kick||0;
  }
  function protect(e,t){
    if(!t.post.length)return;
    const c=t.circuit,keep=[];
    // Reserve the apron already visible through the arch. Fresh barrels
    // and parked cars belong further along the road, clear of the kit.
    const inset=Math.min(1170,Math.ceil(e.viewWidth*.755)+54);
    for(const list of [e.streetHazards,e.barrels])for(let i=list.length-1;i>=0;i--){
      const o=list[i];
      if(o.fromArch){keep.push(o);continue;}
      // Do not generate a second set of props in the previous district.
      if(o.x<t.entry+135){list.splice(i,1);continue;}
      if(o.x>t.site+50)continue;
      const span=o.halfW||47;
      const free=x=>x>t.entry+span+inset&&x<t.site-span-142&&
        (!c||(x>c.bar+span+318||x<c.x-span-133))&&
        (!t.grid||t.grid.panels.every(plate=>Math.abs(x-plate.x)>span+94))&&
        Math.abs((t.delivery?.x??-1e6)-x)>span+130&&
        Math.abs((t.cache?.x??-1e6)-x)>span+92&&
        keep.every(a=>Math.abs(a.x-x)>(a.halfW||47)+span+27);
      if(!free(o.x)){
        let x=c?c.bar+span+361:t.entry+575;
        if(t.grid){
          // Use the physical slots between the final floor contacts.
          const slot=t.grid.panels.find(plate=>free(plate.x+205.5));
          if(slot)x=slot.x+205.5;
        }
        while(x<t.site&&!free(x))x+=103;
        if(!free(x)){
          x=t.entry+span+285;
          while(x<t.site&&!free(x))x+=103;
        }
        if(!free(x)){list.splice(i,1);continue;}
        o.x=x;
      }
      keep.push(o);
    }
    if(t.mode!=='road'){
      t.closed=-1;
      e.worldLeft=t.entry-6;
    }
  }
  function update(e,t){
    if(!t.post.length)return;
    if(t.closed==null){
      if(e.player.x<t.entry+201)return;
      t.closed=e.time;
      global.EventBus.emit('journey:latch',{x:t.entry});
      e.worldLeft=t.entry-6;
      global.VfxSystem.spawnDust(t.entry-17,e.groundY,38,5);
    }
    if(e.time-t.closed<.32||t.entry<e.cameraX-457)return;
    // The rear rank has to climb the rising barrier. Keep the same wounds,
    // pace and attack cooldown instead of replacing it by a fresh group.
    for(const z of e.zombies){
      if(z.archPassed||z.isBoss||z.isMiniBoss||z._dead||z.jumpZ>0||z.x<t.entry-14)continue;
      z.archPassed=true;
      if(z.x>t.entry+43||z.facing<0||z.trainLaunched||z.ride||z.railJump||z.perch)continue;
      z.climbAt=e.time;
      z.attackTimer=Math.max(z.attackTimer,.61);
    }
  }
  global.Crossing={take,enter,protect,update,blood};
})(window);
