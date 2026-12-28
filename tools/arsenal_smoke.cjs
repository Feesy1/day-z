'use strict';
// node tools/arsenal_smoke.cjs
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');
const gun=WeaponSystem, mob=EnemySystem, fx=VfxSystem, combat=CombatSystem;
let parries=0;
EventBus.on('blade:parry',()=>parries++);
function setup(id,dir,boss=false) {
  const p=boss?start(5,'boss'):start(1,'reach');
  e.route=null;
  e.time=2;
  mob.day1Spawned=10;
  e.cameraX=0;
  p.x=684;
  p.facing=e.lastMoveDir=dir;
  p.activeWeaponId=id;
  p.equipped=[id,'pistol'];
  p.slotIndex=0;
  p.stats.critChance=0;
  save.state.tutorialsDone={activeReload:true};
  save.state.ownedWeapons[id]=1;
  save.state.ammo[id]=400;
  const stats=GameData.getWeaponStats(id);
  p.mags[id]=stats.magSize;
  p.fireCooldown=0;
  mob.zombies=[];
  PropsSystem.barrels=[];
  PropsSystem.streetHazards=[];
  parries=0;
  return p;
}
for(const dir of [1,-1]){
  for(const id of ['katana','lightsaber']){
    for(const hz of [30,60,120]){
      const p=setup(id,dir,true);
      e.elapsed=16;
      mob._updateSpawning(1/hz,e);
      const owner=e.getActiveBoss();
      owner.x=p.x+dir*328;
      owner.facing=-dir;
      const shot={x:p.x+dir*98,y:p.y-92,vx:-542*dir,vy:0,owner,noGravity:true,
        isSpinningCleaver:true,rot:0,serial:25,life:1.55,groundY:e.groundY,damage:29};
      const incoming={...shot};
      combat.enemyProjectiles.push(shot);
      const hp=p.hp,body=owner.hp;
      gun.fireActive(e);
      assert(!p._bladeGuard,'the windup is not a guard');
      for(let i=0;i<hz/5 && !p._bladeGuard;i++)PlayerSystem.update(1/hz,e);
      assert(p._bladeGuard);
      assert(!gun.catchBlade(e,p.x-dir*34,p.y-55,shot));
      assert(!gun.catchBlade(e,p.x+dir*34,p.y-55,{...shot,vx:dir*225}));
      assert(!gun.catchBlade(e,p.x+dir*34,p.y-55,{...shot,isIncendiaryMortar:true}));
      assert(!gun.catchBlade(e,p.x+dir*34,p.y-55,{...shot,isConcreteRock:true}));
      combat._updateEnemyProjectiles(1/hz,e);
      assert.equal(shot.returned,true);
      assert.equal(parries,1);
      assert(!gun.catchBlade(e,incoming.x,incoming.y,incoming),'one parry per cut');
      for(let i=0;i<hz;i++)combat._updateEnemyProjectiles(1/hz,e);
      assert(owner.hp<body);
      assert.equal(p.hp,hp);
      assert.equal(combat.enemyProjectiles.length,0);
      gun.deliverMeleeStrike(e,id);
      e.time+=.125;
      assert(!gun.catchBlade(e,incoming.x,incoming.y,incoming),'guard expired');
    }
    const p=setup(id,dir);
    const z=mob.spawnZombieAt(p.x+dir*89,'walker',12,e);
    z.guardStrikePending=true;z._swingTarget=p;
    gun.deliverMeleeStrike(e,id);
    assert.equal(parries,1);
    assert.equal(z.guardStrikePending,false);
    assert(z.stagger>=.36);
    p.meleeStyleIdx=1;
    z.hp=1;z.x=p.x+dir*79;
    gun.deliverMeleeStrike(e,id);
    assert.equal(fx.corpses.at(-1).impact.mode,'throw');
    assert(fx.corpses.at(-1).lift>=34);
  }
  {
    const p=setup('chainsaw',dir);
    const z=mob.spawnZombieAt(p.x+dir*91,'riot',12,e);
    z.facing=-dir;
    const losses=[];
    for(const step of [0,.09,.09,.09,.21]){
      e.time+=step;
      const armor=z.armor;
      gun.fireActive(e);
      losses.push(armor-z.armor);
    }
    assert(losses[0]<losses[1] && losses[1]<losses[2] && losses[2]<losses[3]);
    assert.equal(losses[4],losses[0]);
    assert.equal(p.sawBite,1);
  }
  for(const id of ['doublebarrel','ak47','spas12','sniper','mp5','tesla']){
    for(const hz of [30,60,120]){
      const p=setup(id,dir);
      const cap=p.mags[id];
      const tube=['spas12','sniper'].includes(id);
      const casing=tube || id==='doublebarrel';
      gun.fireActive(e);
      assert.equal(p.mags[id],cap-1);
      if(casing)assert.equal(fx.shells.length,0,'shot still in breech');
      gun.triggerReload(e);
      assert(p.reloading);
      assert.equal(fx.shells.filter(s=>s.isMag).length,0);
      tick(Math.floor(.3*p.reloadTotal*hz),1/hz);
      assert.equal(fx.shells.filter(s=>!!s.isMag===!casing).length,1,id+' ejection');
      tick(Math.floor(.19*p.reloadTotal*hz),1/hz);
      assert(gun.tryActiveReload(e));
      assert.equal(p.mags[id],cap);
      assert.equal(fx.shells.filter(s=>!!s.isMag===!casing).length,1);
    }
  }
  {
    const p=setup('ak47',dir);
    gun.fireActive(e);
    gun.triggerReload(e);
    gun.selectSlot(e,1);
    assert.equal(p.activeWeaponId,'pistol');
    tick(23);
    assert.equal(fx.shells.filter(s=>s.isMag).length,0);
    assert.equal(p._reloadDrop,null);
  }
}
console.log('PASS blade contacts and deflection, sustained saw, reload timing, interruption and casing counts at 30/60/120 Hz');
