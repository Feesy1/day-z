'use strict';
// A single discharge per case, independent of presentation and frame rate.
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const q=PropsSystem,a=Extraction,cs=CombatSystem,ai=EnemySystem;
let pulses=0,shots=0,blasts=0,runs=0,intercepts=0;
EventBus.on('bio:pulse',()=>pulses++);
EventBus.on('bio:cover',()=>shots++);
EventBus.on('combat:explosion',()=>blasts++);
for(const mobile of [false,true])for(const dir of [-1,1])for(const hz of [20,30,60,120]){
 for(const day of [2,5,10,13,20,22,25]){
  const p=start(day,'bio_retrieval',mobile?{mobile,width:961,height:540}:{});
  const dt=1/hz,box=q.bioCases[0],d=q.drone;
  p.x=box.x;
  a.update(e,q);
  assert(q.carryingBioCase);
  e.zombies.length=q.barrels.length=q.streetHazards.length=0;
  p.x=1790;
  p.facing=dir;
  const x=p.x,spot=v=>x+v*dir;
  const body=(v,type='walker')=>ai.spawnZombieAt(spot(v),type,e.dayConfig.hpScale,e);
  q.bioDropZoneX=d.to=d.from=spot(1380);
  const old=pulses,oldShots=shots,oldBlasts=blasts,hp=p.hp;
  const shoot=v=>{
    const z=body(v);
    cs.damageZombie(z,z.maxHp*10,8,dir,true,{fixedDamage:true},e);
    assert(z._dead);
  };
  shoot(-635);
  assert.equal(d.charge,0,'long-range kill');
  shoot(-235);
  if(day===2){
    shoot(166);
    a.update(e,q);
    assert.equal(d.charge,0);
    assert(!d.field&&pulses===old);
    runs++;
    continue;
  }
  assert.equal(d.charge,1);
  shoot(183);shoot(-183);
  assert.equal(d.charge,2);
  assert(d.armed&&!d.spent);
  assert.equal(pulses,old,'do not interrupt a volley');
  const offsets={5:[236,-196,468],10:[108,202,256,308],13:[249,552,735],
    20:[130,372,620],22:[182,311,434,537],25:[88,237,466]}[day];
  const victims=offsets.map(v=>body(v,'tank'));
  const distant=body(-1110);
  a.update(e,q);
  assert(!d.armed&&d.spent);
  assert.equal(pulses,old+1);
  const field=d.field;
  if(day===13){
    const high={x:spot(23),y:e.groundY-269,vx:0};
    assert(!CaseEffect.intercept(e,field,high,dt));
    assert(!CaseEffect.intercept(e,field,{...high,y:e.groundY-58,returned:true},dt));
    const acid={isSpit:true,x:spot(451),y:e.groundY-146,ox:spot(451),oy:e.groundY-146,
      duration:.79,time:0,arc:34,targetX:x,groundY:e.groundY,damage:12,lob:false};
    const bolt={x:spot(269),y:e.groundY-65,vx:-dir*840,vy:0,noGravity:true,life:5,damage:25};
    cs.enemyProjectiles.push(acid,bolt);
  }
  for(let i=1;i<=4*hz;i++){
    e.time+=dt;
    if(day===5||day===25)p.x=spot(Math.min(572,350*i/hz));
    if(day===13)cs._updateEnemyProjectiles(dt,e);
    if(i===hz)shoot(-238);
    a.update(e,q);
    assert.equal(pulses,old+1);
    assert(d.spent);
    assert.equal(p.hp,hp);
  }
  assert(!d.field);
  assert.equal(distant.hp,distant.maxHp);
  const count=victims.filter(z=>z.hp<z.maxHp||z.armor<z.maxArmor).length;
  if(day===5){
    assert(victims.every(z=>z.freezeTimer>1));
    assert.equal(field.hits,3);
  }
  if(day===10)assert.equal(count,3);
  if(day===13){
    assert.equal(field.blocked,2);
    assert.equal(cs.enemyProjectiles.length,0);
    intercepts+=field.blocked;
  }
  if(day===20)assert.equal(blasts-oldBlasts,3);
  if(day===22){
    assert.equal(shots-oldShots,3);
    assert(field.hits>=3&&field.hits<=6);
  }else assert.equal(count,3,'contact '+[day,dir,hz]);
  if(day===25)assert.equal(field.hits,6);
  p.x=q.bioDropZoneX;
  a.update(e,q);
  assert(!q.carryingBioCase);
  p.x=q.bioCases[1].x;
  a.update(e,q);
  assert(q.carryingBioCase&&!d.spent&&!d.armed&&d.charge===0&&d.pulseAt<0);
  runs++;
 }
}
assert.equal(pulses,96);
assert.equal(shots,48);
assert.equal(intercepts,32);
console.log('PASS case effects',{runs,pulses,shots,intercepts});
