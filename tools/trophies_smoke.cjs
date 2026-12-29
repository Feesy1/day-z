'use strict';
// Run with node tools/trophies_smoke.cjs. The engine and saves stay in memory.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,tick,start}=require('./scenario.cjs');
const T=Trophies,rates=[20,30,60,120];
const copy=x=>JSON.parse(JSON.stringify(x));
const wallet=()=>[s.state.coins,s.state.gems,s.state.heroXp,s.state.heroLevel,e.lootCash,e.lootGems];
function load(id,mem={},field=true,phone=true){
  e.stopMission();s.resetAll();
  const m=Itinerary.mission(id);
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const prev of missions){
    if(prev.missionId===id)break;
    s.state.clearedPins[prev.missionId]=true;
  }
  s.state.journey={id,atSite:field,arrived:field,...mem};
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  e.startMission(Journey.options());
  assert.equal(e.journey.post.id,id);
  return e.journey;
}
function reload(){
  const data=copy(s.state);
  e.stopMission();s._mergeLoaded(data);e.startMission(Journey.options());
  return e.journey;
}
function drop(){
  T.kill(e,{x:e.player.x+215,isMiniBoss:true});
  const b=e.journey.trophy.box;
  assert.ok(b,'missing drop in '+e.journey.post.id);
  return b;
}
function step(x,seconds=1){
  e.player.x=x;e.time+=seconds;T.update(e,e.journey);
}

// Drive the entire opening day. The pier and first barricade have scripted drops.
for(const hz of rates){
  e.stopMission();s.resetAll();e.setViewport(1057,487,true);e.startMission(Journey.options());
  const log=[];
  const subs=['trophy:drop','trophy:pick','trophy:hit','journey:fall','post:siren'].map(
    id=>EventBus.on(id,o=>log.push([id,e.journey.post.id,e.shore?.beat||e.route?.posts?.current?.count,o.kind])));
  for(let i=0;i<hz*110&&e.dayConfig.day===1;i++){
    const p=e.player;
    const z=e.zombies.filter(z=>!z._dead).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    Object.assign(e.touchState,{right:e.shore?.beat!=='crossfire',left:false,
      fire:e.shore?.beat==='drum'||!!z&&Math.abs(z.x-p.x)<=425,aim:z&&z.x<p.x?-1:1});
    e.lastMoveDir=1;e.update(1/hz);
  }
  for(const off of subs)off();
  assert.equal(e.journey.post.id,'d2_m0','opening at '+hz+' Hz');
  const events=id=>log.filter(row=>row[0]===id);
  assert.equal(events('journey:fall').length,0);
  assert.deepEqual(events('trophy:drop').map(row=>row.slice(1)),[['d1_m0','firstSalvo','arc'],['d1_m1',3,'arc']]);
  assert.deepEqual(events('trophy:pick').map(row=>row[1]),['d1_m0','d1_m1']);
  assert.ok(events('post:siren').length&&log.indexOf(events('post:siren')[0])<log.indexOf(events('trophy:drop')[1]));
  for(const id of ['d1_m0','d1_m1'])assert.ok(events('trophy:hit').some(row=>row[1]===id));
}

// A real dash crosses the pickup while it is airborne. Never grant both.
for(const hz of rates)for(const phone of [true,false])for(const side of [-1,1]){
  const t=load('d4_m0',{},true,phone),q=t.trophy,p=e.player;
  t.wait=false;s.state.tutorialsDone.dashDone=true;
  const funds=wallet(),b=drop();
  for(let n=0;n<20;n++)assert.equal(drop(),b);
  assert.equal(q.wave,1);
  Object.assign(e.touchState,{left:side<0,right:side>0,aim:side});e.lastMoveDir=p.facing=side;
  assert.ok(e.triggerDash());
  for(let i=0;i<hz&&q.box;i++)e.update(1/hz);
  assert.equal(q.box,null,'missed case at '+hz+' Hz');
  assert.equal(q.claim.kind,side<0?'plate':b.mod);
  assert.equal(q.parts,b.quality);
  assert.equal(q.plate>0,side<0);
  assert.equal(q.charge>0,side>0);
  step(side<0?b.front:b.back);
  assert.equal(q.parts,b.quality);
  assert.deepEqual(wallet(),funds);
}
{
  const q=load('d4_m0').trophy,b=drop();
  step(b.back-80,.1);step(b.front+80,.1);step(b.front+80);
  assert.equal(q.claim.kind,'plate','first crossed case wins');
}
{
  const q=load('d4_m0').trophy,b=drop();
  step(b.origin,45);
  assert.equal(q.box,null);assert.equal(q.parts,1);
  assert.equal(q.plate+q.charge,0);
}

// Full pockets yield two distinct ammunition choices. A subsequent hit
// cannot reroll the pair or erase a sprint through the left-hand case.
for(const mod of ['arc','frost','blast']){
  const t=load('d7_m0',{trophy:{parts:78,plate:2,mod,charge:2,quality:2}});
  const q=t.trophy,b=drop();
  assert.ok(b.alt&&b.alt!==b.mod);
  assert.ok([b.alt,b.mod].includes(mod));
  const n=T.charge(q,b,b.alt);
  step(b.back,.08);
  assert.equal(q.box.chosen,b.alt);
  q.plate--;
  const mem=T.snapshot(t);
  const retry=load('d7_m0',{trophy:mem}).trophy;
  assert.equal(retry.box.chosen,b.alt);assert.equal(retry.box.alt,b.alt);
  const left=retry.box.back;
  step(retry.box.front);
  assert.equal(retry.mod,b.alt);
  assert.equal(retry.charge,n);assert.equal(retry.plate,1);
  assert.equal(retry.claim.x,left);
  assert.equal(retry.parts,78+b.quality);
}

// Resume a pre-module save at any site, without playing the tutorial.
// A pair uses two ordinary spawn slots. Raids keep their own script.
let formations=0;
for(const m of missions){
  const t=load(m.missionId),q=t.trophy,ai=EnemySystem;
  assert.equal(q.parts+q.charge+q.plate,0);
  assert.ok(q.upcoming&&q.goal>0);
  if(m.missionId==='d2_m0')assert.equal(q.upcoming.mod,'frost');
  if(m.missionId==='d2_m1')assert.equal(q.upcoming.mod,'blast');
  if(t.post.index<2)continue;
  const expected=copy(q.upcoming),b=drop();
  assert.equal(b.mod,expected.mod);
  assert.ok(b.quality>=expected.quality&&b.quality<=3);
  const pair=slots=>T.formation(e,ai,slots,1,.8);
  assert.equal(pair(2),false);
  step(b.front);
  const n=e.zombies.length,beat=ai.waveBeat;
  assert.equal(pair(1),false);
  t.pressure=1;assert.equal(pair(2),false);t.pressure=0;
  assert.equal(pair(2),!t.raid,m.missionId);
  if(!t.raid){
    formations++;
    assert.equal(e.zombies.length,n+2);
    assert.equal(ai.waveBeat,beat+2);
    assert.ok(e.zombies.slice(n).every(z=>m.pool.includes(z.type)),m.missionId);
  }
  assert.equal(pair(2),false);
}
for(const [i,parts] of T.levels.entries()){
  const q=load('d7_m0',{trophy:{parts}}).trophy;
  assert.equal(q.rank,i+1);
  const b=drop(),charges=T.charge(q,b);step(b.front);
  assert.equal(q.parts,Math.min(T.levels.at(-1),parts+b.quality));
  assert.equal(q.charge,charges);
}
{
  const q=load('d4_m0',{trophy:{parts:-1,mod:'__proto__',charge:90,plate:90,
    quality:0,wave:1.5,score:NaN,pending:{mod:'x',quality:2}}}).trophy;
  assert.equal(q.parts+q.charge+q.score+q.wave,0);
  assert.equal(q.mod,null);assert.equal(q.plate,2);assert.equal(q.box,null);
}

// Drop a case one short step from each hard stop. The player must be able
// to reach it from the legal side, including reverse movement at the van.
function wall(edge,side=1){
  const t=e.journey,q=t.trophy;
  q.lastX=e.player.x=edge-side*30;
  const b=drop(),x=side>0?b.front:b.back;
  assert.ok(side*(x-edge)<=0&&side*(x-e.player.x)>=0,t.post.id+' beyond '+edge);
  step(edge);
  assert.equal(q.claim.kind,side>0?b.mod:'plate');
}
{
  load('d1_m0');e.shore.beat='firstSalvo';e.zombies.length=0;
  wall(e.shore.start+e.shore.path.lamps-104);
  load('d1_m1');
  const line=e.route.posts,post=line.current=line.posts[0];
  post.count=3;wall(post.x-69);
  load('d2_m0');wall(PropsSystem.bioCases[0].x+135);
  load('d2_m0');wall(205,-1);
  const roof=load('d3_m1').roof;wall(roof.locks[roof.index].x);
  const push=load('d4_m0').push;wall(push.nodes[push.index].x+60);
  const t=load('d4_m1',{},false);t.locked=true;wall(t.circuit.bar-51);
  for(const dir of [-1,1]){
    load('d3_m0');e.convoyVan.job={kind:'cart',phase:'pull',target:1700,dir};
    wall(1700+dir*62,dir);
  }
}

// A death after picking a case rewinds to the previous checkpoint.
// A reload at that checkpoint restores the exact pending pair by value.
for(const hz of rates){
  const t=load('d4_m0'),b=drop();
  Journey.secure(e);
  const atGate=copy(s.state.journey.trophy);
  assert.deepEqual(atGate.pending,{mod:b.mod,quality:b.quality});
  const r=reload();tick(hz*2,1/hz);
  assert.equal(e.time,0);assert.deepEqual(T.snapshot(r),atGate);
  r.wait=false;step(r.trophy.box.front);
  assert.deepEqual(s.state.journey.trophy,atGate);
  const [cash,gems]=wallet();
  e.lootCash=33;e.lootGems=2;
  e.player.hp=0;Journey.fall(e);Journey.fall(e);tick(hz*2,1/hz);
  const retry=e.journey;
  assert.equal(retry.attempt,t.attempt+1);
  assert.deepEqual(T.snapshot(retry),atGate);
  assert.deepEqual(wallet().slice(0,2),[cash+33,gems+2]);
  retry.wait=false;step(retry.trophy.box.back);Journey.secure(e);
  const saved=T.snapshot(retry);
  assert.equal(saved.parts,b.quality);assert.ok(saved.plate>0);
  assert.deepEqual(T.snapshot(reload()),saved);
}
// Crossing a case before it lands locks the choice. Saving that instant
// cannot change the choice or cancel the next two-enemy formation.
for(const reverse of [false,true]){
  load('d4_m2');
  const b=drop(),kind=reverse?'plate':b.mod;
  step(reverse?b.back:b.front,.1);
  assert.equal(b.chosen,kind);
  Journey.secure(e);
  const r=reload(),q=r.trophy;
  assert.equal(q.box.chosen,kind);assert.equal(q.pair,true);
  step(reverse?q.box.front:q.box.back);
  assert.equal(q.claim.kind,kind);
  assert.equal(q.parts,b.quality);
  Journey.secure(e);reload();
  const pair=()=>T.formation(e,EnemySystem,2,1,.8);
  assert.equal(pair(),true);
  Journey.secure(e);reload();
  assert.equal(pair(),false);
}
{
  const pending={mod:'arc',quality:2,chosen:'blast'};
  const raw={wave:1,pair:'true',pending};
  const q=load('d4_m2',{trophy:raw}).trophy;
  assert.equal(q.box.chosen,null);
  assert.ok(!T.memory({wave:1,pair:'true'}).pair);
  pending.chosen='plate';
  assert.equal(load('d1_m0',{trophy:raw}).trophy.box.chosen,null);
}
{
  // A full wave earned during the cooldown still opens after a crash.
  const t=load('d4_m0'),q=t.trophy,b=drop();step(b.front);
  for(let i=0;i<q.goal;i++)T.kill(e,{x:e.player.x+100});
  assert.equal(q.score,q.goal);assert.equal(q.box,null);
  Journey.secure(e);
  const r=reload();
  assert.equal(r.trophy.score,q.goal);
  step(e.player.x,30);
  assert.equal(r.trophy.wave,q.wave+1);assert.ok(r.trophy.box);
}
for(const chooseBack of [false,true]){
  // An exit banks the last case, even during the flight. A death on
  // the exit road cannot grant the reward twice or undo the last pick.
  const t=load('d4_m0'),q=t.trophy,b=drop();t.wait=false;
  if(chooseBack)step(b.back,.12);
  const [cash,gems]=wallet();
  e.endMission(true);assert.ok(e.atExit);
  assert.equal(q.claim.kind,chooseBack?'plate':b.mod);
  const award=copy(s.state.journey.trophy);
  assert.equal(award.parts,b.quality);assert.equal(award.wave+award.score,0);
  assert.equal(award.pending,null);
  assert.ok(!('pair' in award));
  assert.deepEqual(wallet().slice(0,2),[cash+t.lastField.totalCash,gems+t.lastField.totalGems]);
  const paid=wallet();T.bank(e,t);e.endMission(true);
  assert.deepEqual(wallet(),paid);
  e.player.hp=0;Journey.fall(e);tick(120);
  assert.equal(e.journey.post.id,'d4_m1');
  assert.equal(e.journey.attempt,0);assert.deepEqual(T.snapshot(e.journey),award);
  assert.deepEqual(wallet(),paid);
}

// Exercise every real boss, including repeated encounters and the patrol handoff.
const bosses=missions.filter(x=>x.type==='boss');
assert.equal(bosses.length,11);
for(const [i,m] of bosses.entries()){
  const hz=rates[i%rates.length];
  const t=load(m.missionId,{trophy:{mod:'blast',charge:3,quality:2}}),q=t.trophy;
  const days=[3,9,15,21],expected=days.filter(day=>day<m.day).length;
  assert.equal(q.tier,expected);
  assert.equal(q.lesson,null);
  t.wait=false;e.player.x=t.approach.goal;Journey.update(e,1/hz);
  e.time+=1;e.bossSpawned=true;BossEntry.spawn(e,EnemySystem);
  const b=e.getActiveBoss();b.entrance=null;
  const impact=()=>{T.contact(e,b,{id:'pistol'},1,false,b.x,b.y-70);T.update(e,t);};
  b.duel.weakUntil=0;impact();assert.equal(q.charge,3);
  b.duel.weakUntil=e.time+1;impact();assert.equal(q.charge,2);
  assert.ok(b.hp<b.maxHp&&b.hp>b.maxHp*.95,m.missionId+' module damage');
  T.kill(e,{x:b.x,isMiniBoss:true});assert.equal(q.box,null);
  const [cash,gems]=wallet();
  let boosts=0;
  const off=EventBus.on('trophy:boost',()=>boosts++);
  b.hp=0;CombatSystem.killZombie(b,1,e,false,{id:'pistol'});e._checkMissionObjective();
  for(let n=0;n<4*hz&&e._finish;n++)e._advanceFinish(1/hz);
  assert.ok(e.atExit&&q.claim.core);
  const next=expected+Number(days.includes(m.day));
  assert.equal(q.tier,next);
  if(next>expected){
    assert.equal(q.lesson.kind,['plate','frost','arc','blast'][expected]);
    assert.equal(q.lesson.mod,q.claim.kind);
  }else assert.equal(q.lesson,null);
  const reward=copy(s.state.journey.trophy);
  assert.ok(reward.parts>0&&reward.plate>0&&reward.quality===3&&reward.charge>0);
  assert.deepEqual(wallet().slice(0,2),[cash+t.lastField.totalCash,gems+t.lastField.totalGems]);
  const paid=wallet();T.bank(e,t);e.endMission(true);
  assert.deepEqual(wallet(),paid);assert.equal(boosts,1);off();
  const r=reload();assert.deepEqual(T.snapshot(r),reward);
  assert.equal(r.trophy.tier,next);
  assert.equal(r.trophy.lesson,null);
  if(m.day===30)assert.equal(r.patrol,1);
}
{
  // Archive and standalone missions must not spend or issue field modules.
  load('d4_m0',{trophy:{parts:33,mod:'arc',quality:3,charge:4,plate:1}});
  const before=copy(s.state.journey),funds=wallet().slice(0,4);
  e.stopMission();e.startMission({mode:'campaign',mission:{...Itinerary.mission('d3_m2'),replay:true},journey:true});
  assert.ok(e.isReplay&&!e.journey);
  T.kill(e,{isMiniBoss:true});e.endMission(true);
  assert.deepEqual(copy(s.state.journey),before);
  assert.deepEqual(wallet().slice(0,4),funds);
  start(4,'defend');assert.ok(!e.journey);
  assert.equal(T.guard(e,20,1),false);
}

const walker=dx=>EnemySystem.spawnZombieAt(e.player.x+dx,'walker',2,e);
{
  // The marked target grants one graded drop, even with duplicate kill callbacks.
  const t=load('d4_m2'),q=t.trophy,base=q.upcoming.quality;
  for(let i=0;i<q.goal-1;i++)T.kill(e,{x:e.player.x+189});
  walker(214);const target=walker(340);target.armor=100;
  step(e.player.x);
  assert.equal(q.carrier,target);
  const kill=()=>CombatSystem.killZombie(target,1,e,false,{id:'pistol'});
  kill();const paid=wallet();kill();
  assert.equal(e.kills,1);assert.equal(q.wave,1);assert.deepEqual(wallet(),paid);
  assert.equal(q.box.quality,Math.min(3,base+1));
}
for(const mod of ['arc','frost','blast']){
  const t=load('d4_m2',{trophy:{mod,charge:4,quality:2}}),q=t.trophy;
  const a=walker(180),b=walker(243),armor=walker(290),behind=walker(323);
  armor.armor=100;
  const shoot=()=>CombatSystem.damageZombie(a,1,0,1,false,{id:'pistol',fixedDamage:true},e);
  shoot();shoot();T.update(e,t);
  assert.equal(q.candidate,null);assert.equal(q.charge,3);
  assert.ok(b.hp<b.maxHp);assert.equal(armor.armor,100);assert.equal(behind.hp,behind.maxHp);
  if(mod==='arc')assert.equal(a.hp,a.maxHp-2);
  if(mod==='blast')assert.ok(b.vx>0);
  if(mod==='frost')assert.ok(b.freezeTimer>0);
  shoot();T.update(e,t);assert.equal(q.charge,3);
  step(e.player.x,2);assert.equal(q.marks.length,0);
}
{
  const t=load('d4_m2',{trophy:{mod:'arc',charge:3,quality:1}}),q=t.trophy,z=walker(180);
  // No second target, and secondary effects never emit another arc.
  const hit=src=>T.contact(e,z,{id:'pistol',...src},1,false,z.x,z.y-70);
  hit({});T.update(e,t);assert.equal(q.charge,3);
  walker(240);
  for(const key of ['isBarrel','burnTick','through','isSubmunition','isDomino','roadPower']){
    hit({[key]:true});assert.equal(q.candidate,null);
  }
}
{
  const q=load('d4_m2',{trophy:{plate:2}}).trophy,p=e.player;
  const near=walker(77),armor=walker(-120);armor.armor=50;
  const harm=n=>PlayerSystem.damagePlayer(n,e,p.x+69);
  const hp=p.hp;
  p.invuln=0;harm(3);assert.equal(p.hp,hp-3);assert.equal(q.plate,2);
  harm(20);harm(20);assert.equal(p.hp,hp-3);assert.equal(q.plate,1);
  assert.ok(near.vx>0&&near.stagger>0);assert.equal(near.hp,near.maxHp);assert.equal(armor.vx,0);
  e.time+=1;p.invuln=0;PropsSystem.shieldTimer=4;harm(20);
  assert.ok(PropsSystem.shieldTimer<4);assert.equal(q.plate,1);
  e.time+=1;p.invuln=0;PropsSystem.shieldTimer=0;p.inMech=true;harm(20);
  assert.equal(q.plate,1);
}

// Use the real synchronous merge without initializing or contacting the SDK.
{
  const sdk=global.YandexSDK;
  require('../js/yandex.js');
  const merge=(a,b)=>YandexSDK._mergeMonotonicSaves(a,b).journey;
  const kit=T.memory({parts:30,mod:'arc',plate:1,quality:2,charge:3,wave:2,pair:true,
    pending:{mod:'blast',quality:3,chosen:'plate'}});
  assert.equal(kit.pair,true);assert.equal(kit.pending.chosen,'plate');
  const far={updatedAt:10,journey:{id:'d5_m2',atSite:true,arrived:true,trophy:kit}};
  const stale={updatedAt:20,journey:{id:'d4_m0',atSite:true,arrived:true,trophy:{...kit,charge:6,plate:2}}};
  for(const [a,b] of [[far,stale],[stale,far]]){
    assert.deepEqual(merge(a,b).trophy,kit);
    assert.equal(merge(a,b).id,far.journey.id);
  }
  const old=copy(far);old.updatedAt=21;delete old.journey.trophy;
  assert.deepEqual(merge(old,far).trophy,kit);
  const spent=copy(far);spent.updatedAt=22;spent.journey.trophy.charge=0;
  assert.deepEqual(merge(spent,far).trophy,spent.journey.trophy);
  assert.equal(merge({resetAt:30,journey:null},far),null);
  global.YandexSDK=sdk;
}
console.log('trophies ok:',missions.length,'sites,',formations,'formations,',bosses.length,
  'bosses,',rates.join('/'),'Hz, drops, collisions, combat, checkpoints, retries, replay, cloud');
