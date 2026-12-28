'use strict';
// A train distinction counts the whole salvo. The player can clear the left
// flank, shoot while the bodies are airborne, run clear or dash through them.
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const ai=EnemySystem;
let checked=0;
for(const fps of [20,30,60,120])for(const mobile of [false,true])for(const day of [3,6,18]){
  const dt=1/fps;
  for(const kind of ['empty','shot','run','dash','late','contact','shield']){
    const p=start(day,'subway_train',{width:mobile?848:1280,height:mobile?390:720,mobile});
    const step=()=>{
      e.time+=dt;
      e._updateSubwayTrainBraking(dt);
      ai._updateZombies(dt,e);
    };
    const prepare=()=>{
      e.zombies.length=0;
      e.trainBrakeState='cruise';
      e.elapsed=e.trainNextBrakeAt;
      e._updateSubwayTrainBraking(dt);
      assert.equal(e.trainBrakeState,'warn');
      e.zombies.length=0;
      e.trainBrakeTimer=dt*.5;
    };
    prepare();
    const first=kind==='empty'?null:ai.spawnZombieAt(p.x-121,'walker',1,e);
    if(kind==='late'||kind==='dash'){
      const second=ai.spawnZombieAt(p.x-480,'runner',1,e);
      second._trainBrakeMarked=true;
      p.railEvadeUntil=e.time+(kind==='late'?.31:.75);
    }
    if(kind==='shield')p.invuln=1;
    const before=e.lootCash;
    step();
    assert.equal(e.trainBrakeState,'brake');
    if(first)assert.equal(first.trainLaunched,true);
    if(kind==='shot'){
      while(first.jumpZ<11)step();
      CombatSystem.damageZombie(first,4000,100,-1,false,{id:'pistol'},e);
      assert(first._dead);
    }
    if(kind==='run')p.x-=264;
    while(e.trainBrakeState==='brake')step();
    const hit=kind==='contact'||kind==='late';
    const clean=!hit&&kind!=='shield';
    const bonus=clean||kind==='late';
    const detail=[kind,day,fps,mobile].join(' ');
    assert.equal(p.hp<p.maxHp,hit,detail);
    assert.equal(e.rail.brakeFailed,!clean,detail);
    assert.equal(e.rail.clean,Number(clean),detail);
    assert.equal(FieldLog.summary(e,false).score,Number(clean),detail);
    assert.equal(e.lootCash-before,bonus?40:0,detail);
    Rail.reward(e,'clear');
    assert.equal(e.lootCash-before,bonus?40:0,'double reward '+detail);
    prepare();
    e._updateSubwayTrainBraking(dt);
    assert.equal(e.rail.clean,Number(clean)+1,'next stop '+detail);
    checked++;
  }
}
console.log('PASS',checked,'brake salvos, medal and cash, next stop');
