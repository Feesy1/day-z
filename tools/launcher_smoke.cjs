'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,missions}=require('./scenario.cjs');
const C=CombatSystem, mob=EnemySystem;
const w=GameData.getWeaponStats('grenadelauncher',1);
const result={hits:0,fuses:0,openings:0};
let delayed=0;
EventBus.on('launcher:breach',()=>delayed++);
function ready(m,dir,mobile){
  const p=start(m.day,'boss',mobile?{width:975,height:458,mobile:true}:{});
  e.elapsed=16.5;e.time=16.5;
  mob._updateSpawning(.016,e);mob._updateSpawning(.016,e);
  const z=e.getActiveBoss();
  assert(z&&z.duel);
  mob.zombies.splice(0,mob.zombies.length,z);
  PropsSystem.barrels.length=0;PropsSystem.streetHazards.length=0;
  e.furyTimer=0;
  p.stats.damageMult=1;p.stats.critChance=0;
  p.x=608;p.facing=dir;e.cameraX=0;
  z.armor=z.duel.plates=z.duel.energy=0;
  z.facing=-dir;z.x=p.x+dir*388;
  z.hasShield=false;
  return z;
}
function shell(dir){
  C.grenades.push({fromLauncher:true,damage:w.damage,bossMult:w.bossMult,
    x:e.player.x+dir*71,y:e.groundY-109,prevX:e.player.x,vx:dir*820,vy:-115,
    groundY:e.groundY,fuse:1.08,rot:0,radius:w.splashRadius});
}
function simulate(hz,dir,open,z){
  const before=z.hp, n=delayed;
  const dt=1/hz;
  const base=Math.round(w.damage*w.bossMult);
  const follow=Math.round(Math.round(.65*w.damage)*w.bossMult);
  if(open)assert(Duel.vulnerable(e,z,'counter'));
  const r=open?Math.round(base*1.52)+Math.round(z.maxHp*(e.dayConfig.day===30?.063:.052)):base;
  const repeat=open?Math.round(follow*1.52):follow;
  shell(dir);
  const expected=(388-71-.52*z.width)/820;
  for(let i=1;i<=hz;i++){
    e.time+=dt;
    C._updateGrenades(dt,e);
    const age=i*dt-expected;
    if(age<-1e-8){
      assert.equal(z.hp,before);
    }else if(age<.395-1e-8){
      assert.equal(before-z.hp,r,'full direct damage, regardless of silhouette width');
      const g=C.grenades[0];
      assert(g?.chargeOn===z);
      assert(Math.abs(g.fuse-(.395-age))<1e-6);
      if(age>.08){
        z.x+=dir*2;
        z.jumpZ=42;
      }
    }else{
      assert.equal(z.hp,before-r-repeat);
      assert.equal(delayed,n+1);
      assert.equal(C.grenades.length,0);
      result.fuses++;
      break;
    }
  }
  assert.equal(delayed,n+1);
  result.hits++;
  if(open)result.openings++;
}
for(const m of missions.filter(x=>x.type==='boss')){
  for(const mobile of [true,false])for(const dir of [-1,1])for(const hz of [20,30,60,120])for(const open of [false,true]){
    const z=ready(m,dir,mobile);
    simulate(hz,dir,open,z);
  }
  const z=ready(m,1,false);
  shell(1);
  for(let i=0;i<30;i++)C._updateGrenades(1/60,e);
  assert(C.grenades[0]?.chargeOn===z);
  z._dead=true;
  const n=delayed;
  for(let i=0;i<30;i++)C._updateGrenades(1/60,e);
  assert.equal(n,delayed);
  assert.equal(C.grenades.length,0);
}
const p=start(1,'reach');
e.route=null;PropsSystem.barrels.length=0;PropsSystem.streetHazards.length=0;
p.x=344;p.facing=1;p.stats.damageMult=1;
mob.zombies.length=0;
const a=mob.spawnZombieAt(665,'walker',12,e);
const b=mob.spawnZombieAt(749,'walker',12,e);
shell(1);
for(let f=0;f<80;f++)C._updateGrenades(1/60,e);
assert.equal(a.maxHp-a.hp,w.damage);
assert(b.hp<b.maxHp&&b.maxHp-b.hp<w.damage,'radial falloff on a bystander');
assert.equal(delayed,result.fuses,'no charge on the unarmored target');
console.log('PASS M79 contacts and delayed hits',result);