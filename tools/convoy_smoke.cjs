'use strict';
// A passenger can only pull on the van while the actor is alive, attached
// and moving with it. Run the same 19 boarding events at three clock rates.
const assert=require('node:assert/strict');
const {start,eng:e,results}=require('./scenario.cjs');
const q=PropsSystem,times=[1/30,1/60,1/120];
let raids=0,blows=0,breaks=0,falls=0;
function setup(day){
 const p=start(day,'convoy');
 q.barrels.length=q.streetHazards.length=e.zombies.length=0;
 const v=e.convoyVan;
 p.x=v.x;v.curSpeed=v.speed;
 return v;
}
function drive(v,z,dt){
  e.time+=dt;
  if(z?.ride)Convoy.rider(e,z,dt);
  if(e.ended||e._finish)return;
  Convoy.update(dt,e,v,q);
  assert(Number.isFinite(v.pitch+v.x+v.wheelRot+v.plough));
}
function launch(v,entry,dt){
  v.raids=[entry];v.nextRaid=0;
  v.x=entry[0];e.player.x=v.x;
  drive(v,null,dt);
  const z=e.zombies.find(z=>z.ride);
  assert(z&&z.ride.stage===(entry[3]?'vault':'run'));
  assert.equal(z.ride.side,entry[1]);
  return z;
}
function catchVan(v,z,dt){
  let peak=0;
  for(let i=0;i<3/dt&&z.ride?.stage!=='grip';i++){
    drive(v,z,dt);
    peak=Math.max(peak,z.jumpZ);
    assert(Number.isFinite(z.x+z.y+z.jumpZ));
    assert.equal(v.hp,v.maxHp);
  }
  assert(peak>72);
  assert(z.ride?.stage==='grip'&&v.gripped===1);
  assert(Math.abs(z.x-v.x-z.ride.offset)<1e-5);
}
for(const day of [3,12,16,23,27]){
 const list=setup(day).raids;
 for(const entry of list)for(const dt of times){
   let v=setup(day),z=launch(v,entry,dt);
   catchVan(v,z,dt);
   raids++;
   let damage=0;
   for(let i=0;i<3.8/dt;i++){
     e.player.x=v.x+112;
     const hp=v.hp;
     drive(v,z,dt);
     if(hp>v.hp){blows++;damage++;}
     if(z.ride)assert(Math.abs(z.x-v.x-z.ride.offset)<4);
   }
   assert.equal(damage,3);
   assert.equal(v.gripped,0);assert(!z.ride);
   assert(!v.cables.length,'rope not released');
   for(const how of ['shot','dash','kill']){
     v=setup(day);z=launch(v,entry,dt);
     catchVan(v,z,dt);
     if(how==='dash'){
       e.player.x=z.x+z.ride.side*40;
       e.lastMoveDir=-z.ride.side;
       assert(e.triggerDash());
     }else CombatSystem.damageZombie(z,how==='kill'?z.maxHp+50:Math.round(z.hp*.32),22,z.ride.side,
       true,{id:'ak47',fixedDamage:true},e);
     if(!z._dead)drive(v,z,dt);
     else{assert.equal(how,'kill');drive(v,null,dt);falls++;}
     assert(z._dead||!z.ride,'still riding after '+how);
     assert.equal(v.gripped,0);
     for(let i=0;i<1.6/dt;i++)drive(v,null,dt);
     assert.equal(v.hp,v.maxHp);
     assert.equal(v.cables.length,0);
     breaks++;
   }
 }
}
// A bite checks that particular panel and the original committed direction.
for(const side of [-1,1])for(const kind of ['convoy','defend']){
  const p=start(kind==='convoy'?3:4,kind);
  const g=e.generator||e.convoyVan;
  const panel=kind==='convoy'?207:45;
  const z=EnemySystem.spawnZombieAt(g.x+side*(panel+70),'walker',1,e);
  z.x=g.x+side*(panel+z.attackRange-1);
  z._swingTarget=g;z._strikeDir=-side;
  EnemySystem._resolveContact(z,e);
  assert.equal(g.hp,g.maxHp-z.damage);
  assert.equal(g.hitSide,side);
  z.x+=side*62;
  z._swingTarget=g;
  EnemySystem._resolveContact(z,e);
  assert.equal(g.hp,g.maxHp-z.damage);
  assert.equal(p.maxHp,p.hp);
}
const v=setup(3);
v.hp=1;
q.damageConvoyVan(5,e,v.x-120);
assert.equal(results.length,1);
assert(!results[0].victory);
assert.equal(v.hp,0);
assert.deepEqual([raids,blows,breaks,falls],[57,171,171,57]);
console.log('Convoy contacts OK',{raids,blows,breaks,falls});
