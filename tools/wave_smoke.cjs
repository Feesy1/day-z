'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');
const q=WeaponSystem,b=CombatSystem,d=GameData,mob=EnemySystem;
let shots=0,inv=0,opened=0;
EventBus.on('weapon:fired',()=>shots++);
EventBus.on('boss:invert',()=>inv++);
EventBus.on('boss:break',()=>opened++);
function setup(id,level,dir,move='reactor',day=24){
 const p=start(day,'boss'),st=save.state;
 st.ownedWeapons[id]=level;st.ammo[id]=300;
 p.equipped=[id];p.slotIndex=0;
 p.facing=dir;p.activeWeaponId=id;
 p.mags=q.initMagazines([id],null,null);
 PropsSystem.barrels.length=0;
 e.cameraX=p.x-640; e.bossSpawned=true;
 mob.spawnBoss(e.dayConfig.bossId,e.dayConfig.hpScale,e);
 mob.spawnTimer=1e5;
 const z=e.getActiveBoss();
 z.x=p.x+dir*449;
 if(move==='reactor'){z.duel.phase=2;z.phase2Triggered=true;}
 Duel.begin(z,e,move,-dir);
 e.pointerScreenX=z.x-e.cameraX;
 shots=inv=opened=0;
 return {p,z};
}
function run(id,level,dir,fps,dist=282){
 const {p,z}=setup(id,level,dir);
 const dt=1/fps;
 let shoot=false,early=false,first=0;
 for(let f=0;f<3.115*fps;f++){
   const x=b.enemyProjectiles.find(ep=>Duel.charged(ep));
   if(x&&Math.abs(x.x-p.x)<dist)shoot=true;
   if(shoot&&!first)first=e.time;
   e.pointerScreenX=Math.min(e.viewWidth-1,Math.max(1,z.x-e.cameraX));
   e.pointerShooting=shoot && !inv;
   tick(1,dt);
   if(inv && !shoot)early=true;
 }
 assert.equal(early,false);
 if(inv>1||opened>1)throw Error('multiple returns');
 return {id,dir,fps,level,inv,opened,shots,first,hp:p.hp,boss:z.hp,shield:z.reactorShieldHp};
}
const ids=Object.keys(d.WEAPON_MAP);
let returns=0,stops=0;
for(const id of ids)for(const level of [1,3,5]){
 for(const fps of [20,30,60,120])for(const dir of [-1,1]){
    const r=run(id,level,dir,fps,d.WEAPON_MAP[id].isMelee?167:282);
    assert.equal(r.inv,1,'return '+JSON.stringify(r));
    assert.equal(r.opened,1,'break '+JSON.stringify(r));
    assert.equal(r.shield,0);
    assert.equal(r.hp,120);
    assert(r.shots>0);
    returns++;
 }
}
for(const dir of [1,-1])for(const day of [24,30]){
 const {p,z}=setup('pistol',1,dir,'wave',day);
 tick(52);
 const ep=b.enemyProjectiles.find(v=>v.isReactorWave);
 assert(ep && !Duel.charged(ep));
 assert(!b.weakPoints.length);
 tick(10);
 if(day===24){
   assert(Duel.charged(ep));
   assert(b.weakPoints.includes(ep));
   const shield=mob.spawnZombieAt(p.x+94*dir,'riot',e.dayConfig.hpScale,e);
   const hp=ep.hp,armor=shield.armor;
   shield.facing=-dir;
   q.fireActive(e);
   assert.equal(ep.hp,hp);
   assert(shield.armor<armor);
   b.damageWeakPoint(ep,10,e,{id:'uzi'});
   assert.equal(ep.hp,hp-10);
 }else{
   assert(!ep.waveCore);
   assert(!b.weakPoints.length);
 }
 e.pointerShooting=false;
 tick(45);
 assert(p.hp<120);
 assert.equal(inv,0);
 assert.equal(opened,0);
 stops++;
}
console.log({weapons:ids.length,returns,stops});
