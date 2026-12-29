'use strict';
// Real firing and damage code. No audio, network, browser or saved profile.
const assert=require('node:assert/strict');
const {eng:e,save, start}=require('./scenario.cjs');
const gun=WeaponSystem,combat=CombatSystem,trophy=Trophies;
const hits=[];
EventBus.on('trophy:hit',m=>hits.push({...m,velocity:e.zombies.map(z=>z.vx)}));
function arm(id,level,dir,mod){
  hits.length=0;
  const p=start(4,'defend');
  save.state.ownedWeapons[id]=level;
  save.state.ammo[id]=1120;
  Object.assign(p,{x:1222,facing:dir,equipped:[id],activeWeaponId:id,slotIndex:0,fireCooldown:0,
    mags:{[id]:GameData.getWeaponStats(id).magSize},stats:{...p.stats,critChance:0}});
  const t=e.journey={mode:'field',post:{index:9},number:10,levels:{[id]:level},patrol:0};
  trophy.enter(e,t,{trophy:{mod,charge:5,quality:2}});
  e.cameraX=p.x-e.viewWidth/2;
  e.time=5;
  EnemySystem.zombies.length=0;
  PropsSystem.streetHazards.length=PropsSystem.barrels.length=PropsSystem.nests.length=0;
  return t.trophy;
}
function zombie(d,kind='walker'){
  const z=EnemySystem.spawnZombieAt(e.player.x+d*e.player.facing,kind,1,e);
  z.hp=z.maxHp=80000;
  return z;
}
function shoot(){
  const p=e.player;
  gun.updateSight(e);
  gun.fireActive(e);
  for(let i=0;i<104;i++){
    const dt=1/60;
    if(p.meleeStrikePending&&i===5){
      p.meleeStrikePending=false;
      gun._applyMeleeContact(e,p.activeWeaponId,GameData.getWeaponStats(p.activeWeaponId),p.y-111,true);
    }
    combat.update(dt,e);
    trophy.update(e,e.journey);
    e.time+=dt;
  }
}
let batches=0;
for(const id of Object.keys(GameData.WEAPON_MAP)){
  for(let lv=1;lv<=5;lv++)for(const side of [-1,1])for(const kind of ['arc','frost','blast']){
    const q=arm(id,lv,side,kind);
    const d=GameData.getWeaponStats(id).isMelee?91:226;
    const a=zombie(d),b=zombie(d+87),c=zombie(d+178);
    shoot();
    const context=[id,lv,side,kind].join('/');
    assert.equal(a.hp<a.maxHp,true,context+' primary');
    assert.equal(hits.length,1,context+' activation');
    assert.equal(hits[0].weapon,id,context+' credit');
    assert.equal(hits[0].kind,kind);
    assert.equal(q.charge,4,context+' charges');
    assert.equal(q.candidate,null);
    if(kind==='arc')assert.ok(b.maxHp-b.hp>40000,context+' secondary');
    if(kind==='frost')assert.ok(b.freezeTimer>0,context+' frozen');
    if(kind==='blast')assert.ok(hits[0].velocity[1]*side>300,context+' impulse');
    batches++;
  }
  // Neither an empty lane nor delayed effects may burn a cartridge.
  const q=arm(id,5,1,'arc');shoot();
  assert.equal(q.charge,5,id+' missed');
  assert.equal(hits.length,0);
}
for(const facing of [-1,1]){
  // An arc needs a second target. Fire with a body and a shield in its way.
  const q=arm('pistol',2,facing,'arc');
  const first=zombie(170);
  shoot();assert.equal(q.charge,5);
  const wall=zombie(242,'riot'),last=zombie(302);
  assert.ok(wall.armor>0);
  shoot();assert.equal(q.charge,5);
  assert.equal(last.hp,last.maxHp);
  const third=zombie(370);
  wall.hp=0;wall._dead=true;
  q.quality=3;
  shoot();
  assert.equal(q.charge,4);
  assert.equal(hits[0].n,2);
  assert.ok(last.hp<last.maxHp&&third.hp<third.maxHp);
  assert.ok(first.hp>0);
}
{
  // A shield absorbs an enemy strike on the same tick as an acid pool.
  const q=arm('pistol',1,1,'arc'),p=e.player;
  q.plate=1;
  const hp=p.hp;
  PlayerSystem.damagePlayer(10,e,p.x+19);
  assert.equal(q.plate,1);assert.equal(p.hp,hp-10);
  PlayerSystem.damagePlayer(16,e,p.x+22);
  assert.equal(q.plate,0);assert.equal(p.hp,hp-10);
}
{
  const q=arm('pistol',1,1,'arc');
  const z=zombie(150);z.isBoss=true;z.duel={weakUntil:0};
  const expose=()=>{
    trophy.contact(e,z,{id:'pistol'},1,false,z.x,z.y-100);
    trophy.update(e,e.journey);
  };
  expose();
  assert.equal(q.charge,5);assert.equal(z.hp,z.maxHp);
  z.duel.weakUntil=e.time+.5;
  expose();assert.equal(q.charge,4);
  assert.ok(z.hp<z.maxHp);
  expose();assert.equal(q.charge,4);
}
for(const side of [-1,1]){
  const q=arm('pistol',1,side,'arc');
  q.plate=2;q.charge=0;q.tier=0;
  trophy.guard(e,20,side);assert.equal(q.charge,0);
  q.tier=1;
  trophy.guard(e,20,side);assert.equal(q.charge,1);
  q.plate=2;q.charge=6;
  trophy.guard(e,20,side);assert.equal(q.charge,6);
  assert.equal(trophy.guard(e,5,side),false);assert.equal(q.plate,1);
  const frost=arm('pistol',1,side,'frost'),p=e.player;
  frost.tier=2;
  const first=zombie(160),x=p.x;
  trophy.contact(e,first,{id:'pistol'},side,false,first.x,first.y-82);
  trophy.update(e,e.journey);
  assert.ok(first.freezeTimer>0);
  assert.equal(frost.rime.x,x);assert.equal(frost.charge,4);
  const walker=zombie(23);walker.freezeTimer=.08;
  p.x=x+side*66;trophy.update(e,e.journey);
  assert.equal(frost.rime.armed,false);
  p.x=x-side*61;trophy.update(e,e.journey);
  assert.equal(frost.rime.armed,true);
  walker.freezeTimer=0;walker.armor=80;trophy.update(e,e.journey);
  assert.equal(walker.freezeTimer,0);
  walker.armor=0;walker.jumpZ=41;trophy.update(e,e.journey);
  assert.equal(walker.freezeTimer,0);
  walker.jumpZ=0;trophy.update(e,e.journey);
  assert.ok(walker.freezeTimer>1&&walker.stagger>1);
  assert.equal(frost.rime,null);assert.equal(frost.charge,4);
  assert.equal(walker.hp,walker.maxHp);
  for(const shield of [true,false]){
    const arc=arm('pistol',1,side,'arc');
    arc.tier=3;
    zombie(165);
    const victim=zombie(-389);
    const distant=zombie(-518);
    if(shield)zombie(-93,'riot');
    shoot();
    assert.equal(victim.hp===victim.maxHp,shield);
    assert.equal(distant.hp,distant.maxHp);
    assert.equal(arc.charge,shield?5:4);
    if(!shield)assert.ok(victim.vx*side<=0);
  }
  for(const shield of [true,false]){
    const ram=arm('pistol',1,side,'blast'),alex=e.player;
    ram.tier=4;
    const a=zombie(51),b=zombie(95),wall=zombie(116,'riot'),c=zombie(138);
    if(shield)zombie(37,'riot');
    alex.dashDir=side;alex.dashFrom=alex.x;alex.x+=side*43;
    trophy.update(e,e.journey);
    assert.equal(a.vx*side>350,!shield);
    assert.equal(b.vx*side>350,!shield);
    assert.ok(!c.vx&&!wall.vx);
    assert.equal(a.hp,a.maxHp);
    assert.equal(ram.charge,5);
    alex.dashFrom=alex.x;alex.x+=side*106;
    trophy.update(e,e.journey);assert.ok(!c.vx);
    alex.dashFrom=null;trophy.update(e,e.journey);
    assert.equal(ram.rammed,null);
  }
}
console.log('PASS',batches,'field shots, misses, armour, acid, boss windows and four unlocks in both directions');
