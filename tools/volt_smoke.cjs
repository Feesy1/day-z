'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');
const q=WeaponSystem,b=CombatSystem,d=GameData,mob=EnemySystem;
let links=0,breaks=0,shots=0,passed=0;
EventBus.on('weapon:fired',()=>shots++);
EventBus.on('boss:ground',()=>links++);
EventBus.on('boss:break',()=>breaks++);
function setup(id,level,dir,move='volt',mobile=false){
  const p=start(12,'boss',mobile?{mobile:true,width:956,height:442}:{}),st=save.state;
  st.ownedWeapons[id]=level;st.ammo[id]=300;
  p.equipped=[id];p.slotIndex=0;
  p.facing=dir;p.activeWeaponId=id;
  p.mags=q.initMagazines([id],null,null);
  PropsSystem.barrels.length=0;
  e.cameraX=p.x-e.viewWidth*.5;
  e.bossSpawned=true;
  mob.spawnBoss(e.dayConfig.bossId,e.dayConfig.hpScale,e);
  mob.spawnTimer=1e5;
  const z=e.getActiveBoss();
  z.x=p.x+dir*388;
  z.armor=z.maxArmor;
  if(move==='wall'){z.duel.phase=2;z.phase2Triggered=true;}
  Duel.begin(z,e,move,-dir);
  e.pointerScreenX=z.x-e.cameraX;
  links=breaks=shots=0;
  return {p,z};
}
for(const dir of [-1,1]) for(const move of ['wall','volt']) for(const fps of [20,30,60,120]) {
  const dt=1/fps;
  for(const [w,l] of [['ak47',2],['uzi',5],['sniper',3],['mp5',3],['m4laser',3]]){
    const {p,z}=setup(w,l,dir,move,dir<0);
    const hp=p.hp,initial=z.hp;
    for(let i=0;i<1.78*fps;i++){
      e.touchState.fire=!links;
      tick(1,dt);
      if(links && z.duel.coil)assert(z.duel.coil.grounded);
    }
    const label=[dir,move,fps,w,l,breaks,links,shots,p.hp,hp,z.duel.cause].join(' ');
    assert.equal(links,1,label);
    assert.equal(breaks,1,label);
    assert.equal(z.duel.cause,'volt',label);
    assert(z.hp<initial && z.voltShieldTimer===0 && z.duel.bonus,label);
    assert.equal(p.hp,hp,label);
    assert(!z.duel.coil && !b.skyStrikes.length,label);
    passed++;
  }
  for(const mode of ['idle','few','rear','dash','move','impact','partial']){
    const {p,z}=setup('ak47',2,dir,move);
    const hp=p.hp;
    if(mode==='few'){
      Duel.impact(e,z,z.duel.coil.capacity-1,dir,false,{id:'ak47'});
      Duel.impact(e,z,6,dir,true,{burnTick:true,id:'flamer'});
      Duel.impact(e,z,6,dir,false,{isBarrel:true});
    }
    tick(Math.ceil(.75*fps),dt);
    assert.equal(b.skyStrikes.length,1);
    assert(z.voltShieldTimer>0);
    if(mode==='rear')b.damageZombie(z,1,1,-dir,false,{id:'ak47'},e);
    if(mode==='move')p.x-=dir*135;
    if(mode==='dash')p.evadeUntil=e.time+1.6;
    if(mode==='partial')Duel.impact(e,z,z.duel.coil.capacity-1,dir,false,{id:'ak47'});
    let near,far;
    if(mode==='impact'){
      near=mob.spawnZombieAt(z.x+155*dir,'walker',1,e);
      far=mob.spawnZombieAt(z.x+398*dir,'walker',1,e);
      Duel.impact(e,z,z.duel.coil.capacity,dir,false,{id:'ak47'});
    }
    b._updateSkyStrikes(1.1,e);
    if(['idle','few','partial'].includes(mode)){
      assert(p.hp<hp && breaks===0 && links===0,mode);
    }else{
      assert.equal(p.hp,hp,mode);
      assert.equal(breaks,mode==='move'?0:1,mode);
    }
    if(mode==='impact')assert(near._dead && !far._dead);
    assert(!z.duel.coil && !b.skyStrikes.length);
    b._updateSkyStrikes(1.1,e);
    assert(breaks<=1);
    passed++;
  }
}
console.log('PASS',passed,'Warden strikes, both phases, bounds, 4 update rates, no double stuns');