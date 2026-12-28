'use strict';
// A .50 round is earned on contact, even if it is the last in the clip.
// Fire through the public player loop so reload, cadence and aim all take part.
const assert=require('node:assert/strict');
const {start,eng:e,save}=require('./scenario.cjs');
const ws=WeaponSystem, ai=EnemySystem, q=PropsSystem;
let bursts=0,probes=0,kills=0;
function arm(dir,level,mobile){
 const p=start(1,'reach',{width:mobile?1138:1280,height:mobile?526:720,mobile});
 e.route=null;e.keys={};
 p.x=1950;
 e.cameraX=p.x-e.viewWidth*.5;
 p.facing=e.lastMoveDir=dir;
 p.equipped=['deagle','pistol'];p.activeWeaponId='deagle';
 save.state.ownedWeapons.deagle=level;
 save.state.ammo.deagle=100;
 Object.assign(save.state.tutorialsDone,{activeReload:true,dashDone:true});
 p.mags=ws.initMagazines(p.equipped,null,null);
 q.barrels.length=q.streetHazards.length=q.crates.length=0;
 ai.zombies.length=0;
 p.stats.damageMult=1;p.stats.critMult=1;
 Object.assign(e.touchState,{left:false,right:false,aim:0,fire:false});
 if(mobile)Object.assign(e.touchState,{aim:dir,fire:true});
 else {e.pointerShooting=true;e.pointerScreenX=e.viewWidth*(dir>0?.96:.04);}
 return p;
}
function row(p,dir){
 return [258,339,421,502].map(x=>{
  const z=ai.spawnZombieAt(p.x+dir*x,'walker',1,e);
  z.hp=z.maxHp=1e5;z.facing=-dir;
  return z;
 });
}
function fire(p,dt){
 const k=p.kickPhase||0;
 for(let j=0;j<dt**-1*3;j++){
   e.time+=dt;e.elapsed+=dt;
   PlayerSystem.update(dt,e);
   if(p.kickPhase!==k)return p._lastVolley;
 }
 throw Error('Shot was not released');
}
for(const fps of [20,30,60,120])for(const dir of [-1,1])for(const mobile of [false,true]){
 const dt=1/fps;
 for(const level of [1,2,3,4,5]){
  const p=arm(dir,level,mobile),r=row(p,dir),a=GameData.getWeaponStats('deagle');
  const events=[];
  const stop=EventBus.on('weapon:fired',x=>events.push(!!x.heavyRound));
  for(let i=1;i<=13;i++){
    const before=r.map(z=>z.hp);
    const v=fire(p,dt),heavy=level===5&&i%3===0;
    const dmg=(heavy?3:1)*a.damage;
    assert.equal(!!v.heavyRound,heavy);
    assert.deepEqual(r.map((z,j)=>before[j]-z.hp),[dmg,heavy?dmg:0,heavy?dmg:0,0],[fps,dir,mobile,level,i]);
    assert.equal(p.eagleHits||0,level===5?i%3:0);
    assert.equal(save.state.ammo.deagle,100-i);
    assert.equal(!!v.exit,heavy);
    assert.equal(events[i-1],heavy);
    bursts++;
  }
  stop();
 }
 for(const kind of ['shield','drum','empty','clean','switch','dry','weakPoint']){
   const p=arm(dir,5,mobile);
   // A miss must never build a charge.
   fire(p,dt);assert.equal(p.eagleHits||0,0);
   const r=row(p,dir);
   fire(p,dt);fire(p,dt);
   assert.equal(p.eagleHits,2);
   if(kind==='dry'){
     save.state.ammo.deagle=p.mags.deagle=0;
     ws.fireActive(e);
     assert.equal(p.eagleHits,2);
     assert.equal(p.activeWeaponId,'pistol');
     probes++;continue;
   }
   if(kind==='switch'){
     ws.selectSlot(e,1);ws.selectSlot(e,0);
     assert.equal(p.eagleHits,2);
     assert.equal(p._lastVolley,null);
   }
   let barrel;
   if(kind==='drum'){
     barrel={x:p.x+dir*328,y:e.groundY,hp:36};
     q.barrels.push(barrel);
   }
   if(kind==='shield'){
     r[1].hasShield=true;r[1].armor=r[1].maxArmor=10000;
   }
   if(kind==='empty')ai.zombies.length=0;
   if(kind==='clean')for(const z of r)z.hp=70;
   if(kind==='weakPoint'){
     CombatSystem.bioCocoons.push({x:p.x+dir*208,y:e.groundY,hp:5000,maxHp:5000});
   }
   const before=r.map(z=>z.hp);
   fire(p,dt);
   assert.equal(p.eagleHits,0);
   if(kind==='empty')assert.deepEqual(before,r.map(z=>z.hp));
   if(kind==='drum'){
     assert.equal(barrel.hp,36);
     assert.equal(r[1].hp,before[1]);
   }
   if(kind==='weakPoint'){
     assert.equal(CombatSystem.bioCocoons[0].hp,5000-3*GameData.getWeaponStats('deagle').damage);
     assert.equal(r[2].hp,before[2]);
   }
   if(kind==='shield'){
     assert(r[1].armor<10000);
     assert.equal(r[2].hp,before[2]);
   }
   if(kind==='clean'){
     assert.equal(e.kills,3);
     assert.equal(r[3].hp,70);
     kills+=3;
   }
   probes++;
 }
}
console.log('PASS',bursts,'shots across reloads,',probes,'cover and charge cases,',kills,'kills');