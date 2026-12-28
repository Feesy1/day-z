'use strict';
// State-machine tests. These drive kills and reposition the camera. They
// test scheduling, rewards and clean-up, not the difficulty of an encounter.
const assert=require('node:assert/strict');
const {eng:e,save,results,start,tick}=require('./scenario.cjs');
const q=PropsSystem,c=CombatSystem;
function enter(mode='endless',biome='suburbs'){
  e.stopMission();
  save.resetAll();
  const st=save.state;
  st.prologueDone=true;
  st.unlockedDay=7;
  st.lastWeaponId='ak47';
  st.ownedWeapons.ak47=2;
  st.ammo.ak47=82;
  st.equipped=['ak47','pistol'];
  e.setViewport(1280,720,false);
  e.startMission({mode,biome});
  results.length=0;
  return e.player;
}
function remove(z){
  z.hp=0;
  c.killZombie(z,1,e,false,{id:'ak47'});
}
function play(rate,direction){
  const p=enter();
  const r=e.survival;
  const seen=new Set(),bosses=new Set(),patrols=new Set();
  const bonuses=[];
  const unsubscribe=EventBus.on('survival:cleared',({wave})=>bonuses.push(wave));
  p.x=direction*16700;
  e.cameraX=p.x-598;
  let previous=0;
  for(let i=0;i<rate*1800&&r.wave<=45;i++){
    e.update(1/rate);
    assert(!e.ended);
    assert.equal(r.wave,e.endlessWave);
    assert(e.time-r.at<73,'blocked at wave '+r.wave);
    if(previous!==r.wave){
      assert.equal(r.wave,previous+1);
      previous=r.wave;
      if(r.wave<=14)seen.add(r.type);
      assert.equal(e.endlessWaveKills,0);
      assert.equal(!!e.night,r.type==='dark');
      assert.equal(!!e.blitz,['patrol','rush'].includes(r.type));
      assert(!c.bioCocoons.length && !c.bossBeams.length && !c.skyStrikes.length);
      assert.equal(e.endlessWaveGoal,r.goal);
      assert.equal(r.cleared,r.wave-1);
      p.x+=direction*361;
      e.cameraX=p.x-598;
    }
    const label=Survival.hud(e,i%2);
    assert(Number.isFinite(label.progress) && label.progress>=0 && label.progress<=100.001);
    assert(label.text && !/undefined|NaN/.test(label.text));
    if(r.restUntil){
      assert.equal(e.zombies.length,0);
      assert.equal(e.endlessWaveKills,r.goal);
      assert.equal(r.cleared,r.wave);
      assert.equal(r.bonus,220+(r.wave+1)*75);
      assert(!e.night && !(e.blackoutTimer>0));
      if(r.leader)assert(r.unit._dead);
      if(!r._sampled || r._sampled!==r.wave){
        r._sampled=r.wave;
        const pack=q.crates.findLast(x=>x.runSupply);
        const resupply=[2,4,0].includes(r.wave%5);
        assert.equal(!!pack,resupply);
        if(pack){
          const old=e.runLoot.crates;
          const before=save.state.ammo.ak47=69;
          p.mags.ak47=1;
          q.openCrate(pack,e);
          assert.equal(e.runLoot.crates,old+1);
          assert(save.state.ammo.ak47>before&&save.state.ammo.ak47<=82);
          assert.equal(p.mags.ak47,GameData.getWeaponStats('ak47').magSize);
          assert.equal(p.activeWeaponId,'ak47');
        }
      }
      continue;
    }
    for(const z of e.zombies.slice()){
      if(z._dead)continue;
      assert(Number.isFinite(z.x+z.y+z.hp)&&Math.abs(p.x-z.x)<2350,z.type+' spawned out of range');
      if(z===r.unit){
        assert.equal(z.type,r.leader);
        if(z.isBoss){
          assert(z.duel);
          bosses.add(z.type);
          c.bioCocoons.push({owner:z,x:z.x,y:z.y,hp:3,timer:.0001});
          c.skyStrikes.push({owner:z,x:p.x,kind:'lightning',damage:500,timer:.0001});
          c.enemyProjectiles.push({owner:z,x:p.x,y:p.y-60,vx:0,vy:0,damage:500,life:1});
          c.bossBeams.push({owner:z,x:z.x,y:z.y,active:.5});
          p.hookPullSource=z;
          p.hookPullTimer=.9;
        }else{
          patrols.add(z.type);
          assert(z.cell && z.cell.guardOf===z.uid);
        }
      }
      remove(z);
      if(z.isBoss)assert.equal(p.hookPullTimer,0);
    }
  }
  unsubscribe();
  assert.equal(r.wave,46);
  assert.equal(r.bosses,9);
  assert.equal(r.officers,12);
  assert.equal(seen.size,10);
  assert.equal(bosses.size,9);
  assert.equal(patrols.size,3);
  assert.deepEqual(bonuses,Array.from({length:45},(_,i)=>i+1));
  assert.equal(results.length,0);
}
for(const [rate,side] of [[30,-1],[60,1]])play(rate,side);

{
  const p=enter();
  const r=e.survival;
  tick(20);
  assert(e.zombies.length>=2);
  const old=e.kills;
  e.zombies.slice().forEach(remove);
  p.invuln=0;
  PlayerSystem.damagePlayer(9999,e);
  tick(75);
  assert.equal(results[0].survival.cleared,0);
  assert(results[0].canRevive);
  assert(e.revivePlayer());
  assert.equal(e.survival,r);
  assert.equal(r.wave,1);
  assert.equal(e.endlessWaveKills,old+2);
  assert(p.hp>0);
  tick(30);
  assert(!e.revivePlayer());
  start(3,'convoy');
  assert.equal(e.survival,null);
  assert.equal(q.roadZones,null);
  assert.equal(e.runLoot,null);
  assert(!e.night && !e.blitz);
}

function visit(x){
  e.cameraX=x-640;
  e.player.x=x;
  q._streamRoad(e,e.groundY);
  assert(q.barrels.length<11 && q.streetHazards.length<9);
  for(const list of [q.barrels,q.streetHazards]){
    assert.equal(new Set(list.map(a=>a.uid)).size,list.length);
    for(const item of list)assert(Number.isFinite(item.x+item.y));
  }
}
for(const [mode,biome] of [['training','suburbs'],['endless','suburbs'],['endless','reactor']]){
  enter(mode,biome);
  const indoor=GameData.BIOMES[biome].indoor;
  for(const side of [-1,1]){
    let used;
    for(let i=0;i<250;i++){
      const centre=(side>0?e.worldWidth:0)+side*(i+.5)*1450;
      visit(centre);
      const drum=q.barrels.find(x=>Math.abs(x.x-centre)<156);
      assert(drum);
      if(indoor)assert(!q.streetHazards.length);
      if(i===22){
        used=drum;
        q.damageBarrel(drum,120,e);
        assert(drum.exploded);
      }
    }
    visit(used.x);
    assert(!q.barrels.some(b=>b.uid===used.uid));
    assert(q.roadZones.changed.size<=2);
    visit(3100);
  }
}
console.log('PASS 90 scheduled waves, 9 bosses, 3 officers, 8 regular themes, supplies, revive and 1,500 stretches of open road.');
