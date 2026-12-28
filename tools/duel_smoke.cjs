'use strict';
// node tools/duel_smoke.cjs
const assert=require('node:assert/strict');
const {eng:e,save,missions,results,start,tick}=require('./scenario.cjs');
const combat=CombatSystem,mob=EnemySystem;
const bosses=missions.filter(x=>x.type==='boss');
const events=[];
for(const ev of ['boss:tell','boss:release','boss:phase','boss:break','boss:reflect','boss:collapse'])
  EventBus.on(ev,d=>events.push({ev,d}));
const count=name=>events.filter(x=>x.ev==='boss:'+name).length;
function encounter(day,dir=1,byKill=false) {
  const p=start(day,'boss',dir>0 ? {} : {width:975,height:458,mobile:true});
  events.length=0;
  e.elapsed=byKill ? 2 : 15.999;
  e.kills=byKill ? Math.floor(e.dayConfig.killQuota*.45)-1 : 0;
  mob._updateSpawning(1/60,e);
  assert(!e.bossSpawned && !e.getActiveBoss());
  if(byKill)e.kills++;else e.elapsed=16;
  mob._updateSpawning(1/60,e);
  mob._updateSpawning(1/60,e);
  const z=e.getActiveBoss();
  assert.equal(z.type,e.dayConfig.bossId);
  assert.equal(mob.zombies.filter(b=>b.isBoss).length,1);
  assert.equal(z.hp,Math.round(GameData.BOSSES[z.type].hp*e.dayConfig.hpScale));
  z.x=p.x+dir*330;
  z.facing=-dir;
  z.abilityCd=0;
  return z;
}
const moves=new Set();
for(const m of bosses){
  for(const dir of [1,-1]){
    const z=encounter(m.day,dir,dir<0);
    const p=e.player;
    assert.equal(z.duel.phase,1);
    const all=z.duel.sequence.flat();
    all.forEach(k=>moves.add(k));
    Duel.step(e,z,1/60,z.facing,330,1);
    assert.equal(count('tell'),1);
    assert.equal(z.duel.action,all[0]);
    assert(z.duel.duration>0);
    const original=p.hp, t=e.time;
    const steps=Math.ceil(z.duel.duration*60)+1;
    for(let i=0;i<steps;i++){
      e.time+=1/60;
      Duel.step(e,z,1/60,z.facing,330,1);
      if(e.time<t+z.duel.duration) assert.equal(count('release'),0);
    }
    assert.equal(count('release'),1);
    assert.equal(p.hp,original);
    // Last hit cancels live attacks, but never changes the rank, time,
    // rewards or kill count during the follow-through.
    combat.killZombie(z,dir,e,false,{id:'ak47'});
    combat.killZombie(z,dir,e,false,{id:'ak47'});
    PlayerSystem.damagePlayer(9999,e);
    assert.equal(p.hp,original);
    e._checkMissionObjective();
    assert(e._finish?.duel);
    assert.equal(count('collapse'),1);
    assert.equal(combat.bossBeams.length+combat.skyStrikes.length+combat.enemyProjectiles.length,0);
    const cash=save.state.coins,k=e.kills,time=e.elapsed;
    tick(65);
    assert(e.ended && !e._finish);
    e.endMission(true);
    assert.equal(results.length,1);
    assert.equal(e.elapsed,time);
    assert.equal(e.kills,k);
    assert.equal(save.state.coins-cash,m.reward+Math.round(.1*m.reward)+e.lootCash);
    assert.equal(save.state.bossKills,1);
    assert.equal(save.state.missionStars[m.missionId],3);
    // Day 30 re-opens both pins for replay. The medal remains.
    assert.equal(save.isPinCleared(m.missionId),m.day!==30);
    assert.equal(save.state.unlockedDay,Math.min(m.day+1,30));
  }
}
function release(day,move,dir=1){
  const z=encounter(day,dir);
  Duel.begin(z,e,move,-dir);
  for(let n=0;n<100 && !count('release');n++){
    e.time+=1/60;
    BossAttacks.step(e,z,1/60,1);
  }
  assert.equal(count('release'),1,move);
  return z;
}
for(const day of [3,5,7,9,12,15,18,21,24,27,30]){
  const list=encounter(day).duel.sequence.flat();
  for(const move of list){
    const z=release(day,move);
    const x=e.player.x;
    e.player.x+=264;
    // Simulate out of render cadence. Locked marks stay put.
    for(let i=0;i<65 && z.state!=='chase';i++){
      e.time+=1/30;
      BossAttacks.step(e,z,1/30,1);
      assert.equal(z.duel.markX,x);
      assert(Number.isFinite(z.x+z.y+z.jumpZ+z.hp));
    }
    assert.equal(z.state,'chase',move);
    for(const ep of combat.enemyProjectiles)assert(Number.isFinite(ep.x+ep.y+ep.vx+ep.vy));
  }
}
for(const dir of [1,-1]){
  const z=release(27,'cross',dir);
  assert.equal(combat.enemyProjectiles.length,3);
  assert.equal(combat.enemyProjectiles.filter(p=>p.reverseAt>0).length,1);
  const life=e.player.hp, bossLife=z.hp;
  assert(PlayerSystem.triggerDash(e));
  for (const ep of combat.enemyProjectiles){
    ep.delay=0;ep.x=e.player.x;
  }
  combat._updateEnemyProjectiles(1/60,e);
  assert.equal(count('reflect'),1);
  assert.equal(combat.enemyProjectiles.length,1);
  assert(combat.enemyProjectiles[0].returned);
  for(let i=0;i<26;i++)combat._updateEnemyProjectiles(1/60,e);
  assert.equal(e.player.hp,life);
  assert(z.hp<bossLife);
  assert.equal(count('break'),1);
  assert(z.duel.weakUntil>e.time);
  assert(Duel.bonus(e,z,100,{},false)>152);
  assert.equal(Duel.bonus(e,z,100,{},false),152);
  e.time+=1.63;
  assert.equal(Duel.bonus(e,z,100,{},false),100);
}
{
  const z=release(5,'hook'),p=e.player;
  const hp=p.hp;
  PropsSystem.shieldTimer=.01;
  combat.enemyProjectiles[0].x=p.x;
  combat._updateEnemyProjectiles(1/60,e);
  assert.equal(PropsSystem.shieldTimer,0);
  assert.equal(p.hp,hp);
  assert(!(p.hookPullTimer>0));
  assert.equal(count('break'),0);
  assert.equal(z.duel.weakUntil,-1);
}
{
  const z=release(5,'hook'),p=e.player;
  combat.enemyProjectiles[0].x=p.x;
  combat._updateEnemyProjectiles(1/60,e);
  assert(p.hookPullTimer>0);
  assert(PlayerSystem.triggerDash(e));
  assert(!(p.hookPullTimer>0));
  assert.equal(z.duel.cause,'hook');
}
{
  const z=release(9,'brood');
  assert.equal(combat.bioCocoons.length,2);
  combat.triggerExplosion(combat.bioCocoons[0].x,z.y-34,175,500,false,'#000',{isExplosive:true},e);
  assert.equal(z.duel.cause,'nest');
  assert.equal(count('break'),1);
}
{
  const z=release(12,'volt');
  assert(z.voltShieldTimer>0);
  assert(PlayerSystem.triggerDash(e));
  combat._updateSkyStrikes(.94,e);
  assert.equal(z.duel.cause,'volt');
  assert.equal(z.voltShieldTimer,0);
}
{
  const z=encounter(21);
  assert.equal(z.duel.plates,2);
  const dmg=Duel.impact(e,z,z.maxHp,1,false,{});
  assert.equal(z.duel.plates,1);
  assert(dmg<z.maxHp);
  assert.equal(z.duel.cause,'plate');
  assert(!Duel.vulnerable(e,z,'dash'));
  assert.equal(z.duel.plates,1);
  e.time+=2;
  assert(Duel.vulnerable(e,z,'dash'));
  assert.equal(z.duel.plates,0);
}
{
  const z=encounter(30);
  z.duel.opened=true;
  z.hp=Math.floor(.65*z.maxHp);
  Duel.step(e,z,1/60,-1,330,1);
  assert.equal(z.duel.phase,2);
  assert.equal(z.duel.action,'beam');
  const hp=e.player.hp;
  assert.equal(combat.bossBeams.length,1);
  const threshold=z.duel.energy;
  Duel.impact(e,z,threshold-1,1,false,{});
  assert.equal(count('break'),0);
  Duel.impact(e,z,1,1,false,{});
  combat._updateBossBeams(1/60,e);
  assert.equal(combat.bossBeams.length,0);
  assert.equal(z.duel.cause,'core');
  assert.equal(e.player.hp,hp);
  z.hp=Math.floor(.3*z.maxHp);
  e.time+=2;z.exhaustedTimer=0;
  Duel.step(e,z,1/60,-1,330,1);
  assert.equal(z.duel.phase,3);
  assert.equal(z.duel.action,'leap');
  assert.equal(z.armor,0);
  assert.equal(count('phase'),2);
}
console.log('PASS',bosses.length,'boss missions,',moves.size,'moves, both entries, counters, HP gates and single payment');