'use strict';
// A passenger can come back only after a real rescue. Exercise the
// existing bit positions, not just a save with every survivor present.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const reunions=['d4_m0','d7_m1','d9_m0','d12_m0','d15_m1','d18_m0','d21_m1','d24_m1','d27_m0','d30_m1'];
const totals={visits:0,rounds:0,links:0,catches:0,late:0,misses:0,reloads:0,poses:0};
function init(id,people,extra={}){
  e.stopMission();
  s.resetAll();
  const m=Itinerary.mission(id);
  Object.assign(s.state,{prologueDone:true,unlockedDay:m.day,journey:{id,people,atSite:true,arrived:true,...extra}});
  for(const other of missions){
    if(other.day<m.day||other.day===m.day&&other.slot<m.slot)s.state.clearedPins[other.missionId]=true;
  }
  e.startMission(Journey.options());
  const t=e.journey;
  assert.equal(t.post.id,id);
  return t;
}
EventBus.on('crew:return',u=>{
  assert.equal(e.journey.relief,u);
  assert(u.saved&&!u.gone);
  totals.visits++;
});
EventBus.on('crew:cover',a=>{
  const u=e.journey.relief,r=LiftCrew.socket(e,u);
  assert(Math.abs(a.from-r.x)<.001&&Math.abs(a.h-r.y)<.001);
  assert.equal(a.i,u.i);
  if(a.link)totals.links++;
  if(a.bounces)assert.equal(a.bounces.length,a.hits-1);
  assert(a.hits<=4);
  totals.rounds++;
});
EventBus.on('crew:catch',a=>{
  if(a.quick)totals.catches++;else totals.late++;
});
assert.equal(Journey.memory({id:'d12_m0',relieved:'true'}).relieved,false);
assert.equal(LiftCrew.reunion('d1_m0',1023),-1);
for(const lang of [false,true]){
  const badges=reunions.map((_,i)=>LiftCrew.badge(i,lang));
  assert.equal(new Set(badges).size,10);
}
for(const [i,id] of reunions.entries()){
  const flag=1<<i;
  assert.equal(LiftCrew.reunion(id,flag),i);
  assert(Itinerary.byId[id].index>Itinerary.byId[LiftCrew.posts[i]].index);
  assert(!init(id,1023^flag).relief);
  assert(!init(id,flag,{relieved:true}).relief);
  assert(!init(LiftCrew.posts[i],flag).relief);
  const old=Journey.further({id,people:0},{id:LiftCrew.posts[i],people:flag});
  assert.equal(old.id,id);
  assert.equal(old.people,flag);
  const tour={people:flag,patrol:46,post:{id}};
  Relief.enter(e,tour,null);
  assert(!tour.relief);
}
function visit(i,hz,kind){
  const flag=1<<i,id=reunions[i];
  const t=init(id,flag),p=e.player,u=t.relief,v=e.convoyVan;
  const dt=1/hz;
  function step(seconds){
    for(let n=0;n<Math.ceil(seconds*hz);n++){
      e.time+=dt;
      Relief.update(e,t,dt);
      if(u.at!=null){
        const {x,y}=LiftCrew.socket(e,u);
        assert(Number.isFinite(u.carX+u.carY+x+y+u.wheel));
        totals.poses++;
      }
    }
  }
  assert(t.wait&&!t.crew&&u&&u.i===i);
  let boss=null;
  if(t.approach){
    EnemySystem.spawnBoss(e.dayConfig.bossId,e.dayConfig.hpScale,e);
    boss=EnemySystem.getActiveBoss();
    boss.hp=Math.ceil(boss.maxHp*.31);
    boss.x=p.x+100;
    t.approach.release=e.time-4;
  }else if(v){
    v.x=i===3?1550:3730;p.x=v.x-285;v.hp=v.maxHp*.6;
    v.job={kind:'push'};
  }else if(t.roof)p.x=t.roof.furthest=t.site+6*t.roof.step;
  else p.x=t.site+(t.push.finish-t.site)*.5;
  e.cameraX=p.x-e.viewWidth*.44;
  step(.32);assert(u.at==null);
  t.wait=false;step(.97);assert(u.at!=null);
  const spawn=dx=>EnemySystem.spawnZombieAt(p.x+dx,'walker',e.dayConfig.hpScale,e);
  if(u.medic){
    assert(u.supply);
    p.hp=Math.floor(p.maxHp*.57);
    const hp=p.hp,vanHP=v?.hp;
    const mob=spawn(-105);
    if(kind===1||kind===2){
      p.x=u.supply.to+193;
      step(1.47);
      assert.equal(p.hp,hp);
      assert(u.supply);
      if(kind===1)p.x=u.supply.to;
    }
    step(9);
    assert(!u.supply);
    if(kind===2){
      assert.equal(p.hp,hp);
      totals.misses++;
    }else{
      assert(p.hp>hp&&p.hp<=p.maxHp);
      if(v)assert(v.hp>vanHP&&v.hp<=v.maxHp);
      assert.equal(u.pulse.quick,kind===0);
      if(kind===0)assert(mob.stagger>0||mob.hp<=0);
      else assert.equal(mob.hp,mob.maxHp);
    }
  }else{
    assert(u.ready);
    const z=spawn(129),q=spawn(161);
    if(kind!==1){
      CombatSystem.damageZombie(z,kind===2?z.maxHp+20:1,0,1,false,{id:'pistol',fixedDamage:true},e);
      assert(u.mark);
    }
    step(1.73);
    assert.equal(u.shots,1);
    assert.equal(u.fire.link,kind!==1);
    if(kind===0){
      assert(q.hp<q.maxHp);
      assert(u.fire.bounces);
    }
    if(boss)boss.hp=1;
    spawn(-172);
    step(9);
    assert.equal(u.shots,2);
    if(boss)assert(boss.hp>=1);
  }
  assert(u.done&&t.relieved);
  Journey.secure(e);
  const raw=JSON.parse(JSON.stringify(s.state));
  assert.equal(raw.journey.relieved,true);
  e.stopMission();s._mergeLoaded(raw);e.startMission(Journey.options());
  totals.reloads++;
  assert.equal(e.journey.people,flag);
  assert(!e.journey.relief);
  Journey.secure(e);
  assert(s.state.journey.relieved);
}
for(const [w,h,phone] of [[884,408,true],[1137,521,true],[1280,720,false]]){
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=phone;
  e.setViewport(w,h,phone);
  for(const hz of [20,30,60,120])for(let i=0;i<10;i++)for(let kind=0;kind<3;kind++)visit(i,hz,kind);
}
assert.equal(totals.visits,360);
assert.equal(totals.rounds,360);
assert.equal(totals.catches,60);
assert.equal(totals.late,60);
assert.equal(totals.misses,60);
console.log('Crew relief OK',totals);
