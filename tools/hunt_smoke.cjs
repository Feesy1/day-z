'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');
const q=WeaponSystem,b=CombatSystem,d=GameData,mob=EnemySystem;
const info={4:'plague_doc',6:'executioner',8:'commando_z'};
const runs=[];
let n=0,fired=0;
EventBus.on('hunt:counter',()=>n++);
EventBus.on('weapon:fired',()=>fired++);
function setup(day,dir,hz,id,index=0,mobile=false){
  const p=start(day,'hunt_elites',mobile?{width:1138,height:526,mobile}:{});
  const st=save.state,dt=1/hz;
  st.ownedWeapons[id]=1;st.ammo[id]=300;
  p.equipped=[id];p.slotIndex=0;
  p.facing=dir;p.activeWeaponId=id;
  p.trialWeapon=null;p.trialAmmo=null;
  p.mags=q.initMagazines([id],null,null);
  PropsSystem.barrels.length=0;
  PropsSystem.streetHazards.length=0;
  e.cameraX=p.x-e.viewWidth*.5;
  mob._featuredEnemySpawned=true;
  mob.initialBurstDone=true;
  mob.spawnTimer=1e4;
  mob.huntNextTimer=1e3;
  const z=mob.spawnMiniBoss(e.dayConfig.hpScale,e,true,1,info[day],dir);
  z.x=p.x+dir*415;
  Hunt.attach(mob,e,z,-dir,'walker',e.dayConfig.hpScale);
  HuntDevices.prepare(e,z,index);
  e.pointerScreenX=z.x-e.cameraX;
  for(let f=0;f<2*hz&&!b.weakPoints.length;f++)tick(1,dt);
  const a=b.devices[0];
  assert(a?.hp>0&&a.phase==='armed'&&b.weakPoints.includes(a));
  assert.equal(z.ambush.stage,day===6?'recover':'done');
  n=0;fired=0;
  return {p,a,z,dt};
}
const ids=Object.keys(d.WEAPON_MAP);
for(const day of [4,6,8])for(const id of ids)for(const hz of [20,30,60,120])for(const dir of [-1,1]){
  const {p,a,z,dt}=setup(day,dir,hz,id,0,dir<0);
  if(d.WEAPON_MAP[id].isMelee&&day===4)p.x=a.x-dir*114;
  let previousHP=a.hp;
  for(let f=0;f<=2.1*hz&&!n;f++){
    e.pointerScreenX=a.x-e.cameraX;
    e.pointerShooting=true;
    tick(1,dt);
    if(a.hp>0)previousHP=a.hp;
    if(a.phase==='spent')break;
  }
  e.pointerShooting=false;
  const r={day,id,hz,dir,previousHP,n,fired,life:a.hp,how:a.how,t:e.time,st:a.phase};
  assert(n===1&&a.how==='fire'&&!a.hp&&!b.weakPoints.includes(a)&&fired,JSON.stringify(r));
  runs.push(r);
}
let ignored=0,flipped=0,slices=0,layouts=0;
for(const hz of [20,30,60,120])for(const dir of [-1,1])for(const mobile of [true,false]){
  for(const day of [4,6,8]){
    const {p,a,z,dt}=setup(day,dir,hz,'pistol',0,mobile);
    assert.equal(a.hp,a.maxHp);
    const ox=a.x,oy=a.y;
    e.setViewport(mobile?1280:1138,mobile?720:526,!mobile);
    assert.equal(a.y,e.groundY);
    assert.equal(a.x,ox);
    assert(Number.isFinite(a.y-oy));
    layouts++;
    if(day===4){
      const base=e.zombies.length;
      while(e.time<a.until+.08)tick(1,dt);
      const born=e.zombies.find(x=>x.climbAt!=null);
      assert.equal(e.zombies.length,base+1);
      assert(born&&born._mutagenBuffTimer>0);
      assert.equal(born.x,a.x);
      assert(b.toxicClouds.some(g=>g.x===a.x));
    }else if(day===6){
      const extra=mob.spawnZombieAt(p.x+dir*219,'walker',.73,e);
      while(e.time<a.until+.72)tick(1,dt);
      assert.equal(a.phase,'spent');
      assert(a.caught&&p.hp<p.maxHp,'a pull connects across the first anchor');
      assert(extra._dead,'saw cleaves its own rank');
      assert(!(z.sawStuckTimer>0));
      slices++;
    }else{
      while(e.time<a.until+.15)tick(1,dt);
      const old=b.enemyProjectiles.find(v=>v.isIncendiaryMortar);
      assert(old&&!old.spotter);
      assert.equal(old.targetX,ox);
      p.x=ox;
      while(e.time<a.until+.88)tick(1,dt);
      assert(p.hp<p.maxHp);
      assert(PropsSystem.fires.some(f=>f.x===ox));
    }
    assert.equal(a.hp,0);
    assert(!b.weakPoints.includes(a));
    assert.equal(n,0);
    ignored++;
  }
  for(const day of [6,8]){
    const {a,p,dt,z}=setup(day,dir,hz,'pistol',0,mobile);
    // Isolate shell damage from melee at the same spot.
    z.cell.attackTimer=z.attackTimer=z._flipCd=3;
    assert(e.triggerDash());
    tick(Math.ceil(.206*hz),dt);
    assert.equal(n,1);
    assert.equal(a.how,'dash');
    assert.equal(a.hp,0);
    b.damageWeakPoint(a,600,e,{id:'rocket'});
    assert.equal(n,1);
    assert(!b.weakPoints.includes(a));
    if(day===6)assert(z.sawStuckTimer>0&&!z.cell);
    else{
      tick(Math.ceil(.12*hz),dt);
      const shell=b.enemyProjectiles.find(x=>x.spotter);
      assert.equal(shell?.spotter,z);
      assert((shell.targetX-p.x)*dir>75);
      const goal=shell.targetX;
      p.x=goal;
      tick(Math.ceil(.88*hz),dt);
      assert(!z.cell);
      assert(!PropsSystem.fires.some(f=>f.x===goal));
      assert.equal(p.hp,p.maxHp,'a friendly mortar cannot burn Alex');
      flipped++;
    }
  }
}
start(2,'bio_retrieval');
assert.equal(b.devices.length,0);
console.log('PASS field equipment',{weapons:ids.length,shots:runs.length,ignored,flipped,slices,layouts});
