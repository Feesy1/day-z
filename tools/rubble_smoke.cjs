'use strict';
// A single late tank in an empty lane. Walk away from the locked mark,
// let the impact catch a pursuer or shoot the block over a real crowd.
const assert=require('node:assert/strict');
const {eng:e,save}=require('./scenario.cjs');
const combat=CombatSystem,ai=EnemySystem;
const totals={land:0,walk:0,dash:0,split:0,hits:0,suppressed:0};
function start(phone,side,day=26){
  e.stopMission();
  save.resetAll();
  Object.assign(save.state,{prologueDone:true,unlockedDay:day});
  const m=Itinerary.mission('d'+day+'_m0');
  e.setViewport(phone?1138:1280,phone?528:720,phone);
  e.startMission({mode:'campaign',mission:m,journey:true,resume:{atSite:true}});
  e.zombies.length=0;
  e.time=2;
  const p=e.player;
  p.x=1650;p.invuln=0;p.hp=p.maxHp;
  e.cameraX=p.x-e.viewWidth/2;
  e.journey.wait=false;e.journey.pressure=0;
  const z=ai.spawnZombieAt(p.x+side*453,'tank',1,e);
  return {p,z,t:e.journey};
}
for(const phone of [false,true])for(const side of [-1,1])for(const fps of [20,30,60,120]){
  const dt=1/fps;
  for(const key of ['early','danger','hurt','waiting','broken','offscreen']){
    const {p,z,t}=start(phone,side,key==='early'?12:26);
    if(key==='danger')t.pressure=.84;
    if(key==='hurt')p.hp*=.4;
    if(key==='waiting')t.wait=true;
    if(key==='broken')z.armLost=true;
    if(key==='offscreen')e.cameraX+=side*1500;
    assert(!Rubble.act(e,z,dt,true,453),key);
    assert(!z.castSlab);
    totals.suppressed++;
  }
  for(const action of ['land','walk','dash','split']){
    const {p,z}=start(phone,side);
    const x=p.x,hp=p.hp;
    for(let i=0;i<fps&&!combat.enemyProjectiles.length;i++){
      e.time+=dt;
      assert(Rubble.act(e,z,dt,true,453));
      if(action==='walk'&&z.castSlab?.age>.51)p.x=x-side*119;
    }
    const b=combat.enemyProjectiles[0];
    assert(b?.slab&&combat.weakPoints.includes(b));
    assert.equal(b.targetX,x);
    assert(!z.castSlab);
    const other=action==='walk'?ai.spawnZombieAt(x+side*41,'walker',1,e):null;
    const safe=ai.spawnZombieAt(x-side*125,'walker',1,e);
    if(action==='dash')p.dashTimer=1;
    let victims;
    for(let i=0;i<fps*2&&combat.enemyProjectiles.length;i++){
      if(action==='split'&&!b.vanished&&b.life<.19){
        for(const offset of [182,262,352])ai.spawnZombieAt(x+side*offset,'walker',1,e);
        combat.damageWeakPoint(b,23,e);
        combat.damageWeakPoint(b,23,e);
        const shards=combat.enemyProjectiles.filter(a=>a.gravel);
        assert.equal(shards.length,3);
        victims=shards[0].victims;
        assert(shards.every(a=>a.victims===victims&&a.vx*side>0));
        assert(!combat.weakPoints.includes(b));
      }
      e.time+=dt;
      combat._updateEnemyProjectiles(dt,e);
    }
    assert.equal(combat.enemyProjectiles.length,0);
    if(action==='land'){
      assert(p.hp<hp);
      assert.equal(p.shove?.dir,-side);
    }else{
      assert.equal(p.hp,hp);
      assert(!p.shove);
    }
    if(action==='walk')assert(other._dead);
    if(action==='split'){
      assert(victims.size>=2&&victims.size<=3);
      totals.hits+=victims.size;
    }
    assert.equal(safe.hp,safe.maxHp);
    totals[action]++;
  }
}
console.log('Rubble',totals);
