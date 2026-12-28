'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,save,missions}=require('./scenario.cjs');
const q=WeaponSystem,f=FieldAmmo,d=GameData,c=CombatSystem;
const ids=Object.keys(d.WEAPON_MAP).filter(k=>!d.WEAPON_MAP[k].infiniteAmmo);
const rates=[20,30,60,120];
let fallbacks=0,loads=0,trials=0,full=0;
function enter(id,withPistol,bank=0){
  start(4,'defend');
  const st=save.state;
  const slots=[id,...(withPistol?['pistol']:[]),...ids.filter(k=>k!==id)].slice(0,4);
  st.equipped=slots;
  st.lastWeaponId=id;
  for(const name of slots){
    st.ownedWeapons[name]=4;st.ammo[name]=name===id?bank:210;
  }
  e.player=PlayerSystem.createPlayer(e);
  return e.player;
}
function collect(p,it,dt,rotate){
  let high=0;
  for(let i=0;i<2/dt&&c.pickups.length;i++){
    if(i===5&&rotate){
      const offset=it.y-e.groundY;
      e.setViewport(1030,478,true);
      assert(Math.abs(it.y-e.groundY-offset)<.001);
    }
    e.time+=dt;
    c._updatePickups(dt,e);
    high=Math.max(high,it.height);
    assert(Number.isFinite(it.x+it.y+it.height+it.age));
  }
  assert(high>=it.launch-1);
  assert(!c.pickups.length);
  assert.equal(p.fieldGain.amount,it.value);
}
for(const id of ids)for(const pistol of [false,true])for(const fps of rates){
  const dt=1/fps,p=enter(id,pistol);
  const st=save.state, coins=st.coins;
  const old=JSON.stringify(st.equipped);
  q.fireActive(e);
  assert.equal(p.activeWeaponId,'pistol');
  assert.equal(p.slotIndex,pistol?1:-1);
  assert.equal(st.lastWeaponId,id);
  assert.equal(p._backupSlot,0);
  assert.equal(st.ammo[id],0);
  fallbacks++;
  const z={x:p.x-144,height:158};
  f.offer(e,z);assert.equal(c.pickups.length,0);
  f.offer(e,z);
  assert.equal(c.pickups.length,1);
  const it=c.pickups[0];
  assert(it.wid===id && it.type==='ammo' && it.value>0);
  f.offer(e,z,true);
  assert.equal(c.pickups.length,1);
  collect(p,it,dt,true);
  assert.equal(p.mags[id],Math.min(d.getWeaponStats(id).magSize,it.value));
  assert.equal(st.ammo[id],it.value);
  q.fireActive(e);
  assert.equal(p.activeWeaponId,id);
  assert.equal(p.slotIndex,0);
  assert.equal(p._backupSlot,null);
  assert.equal(st.coins,coins);
  assert.equal(JSON.stringify(st.equipped),old);
  for(const alt of p.equipped.slice(1))assert.equal(st.ammo[alt],210);
  loads++;
}
for(const id of ids){
 const p=enter(id,false);
 q.fireActive(e);
 const z={x:p.x+222,height:324};
 f.offer(e,z,true);
 assert.equal(c.pickups.length,1);
 q.selectSlot(e,3);
 const selected=p.equipped[3];
 collect(p,c.pickups[0],1/30,false);
 assert.equal(p.activeWeaponId,selected);
 assert.equal(p._backupSlot,null);
 assert.equal(save.state.lastWeaponId,selected);
 assert(save.state.ammo[id]>0);
 const a=enter(id,true,2600);
 f.offer(e,{x:a.x-98},true);
 assert.equal(c.pickups.length,0);
 full++;
}
for(const m of missions.filter(x=>x.trialWeapon)){
 const id=m.trialWeapon;
 start(m.day,m.type);
 const st=save.state;
 st.ownedWeapons[id]=3;
 st.ammo[id]=72;
 const slots=ids.filter(k=>k!==id).slice(0,4);
 st.equipped=slots;
 for(const k of slots){st.ownedWeapons[k]=2;st.ammo[k]=66;}
 st.lastWeaponId=slots.at(-1);
 const p=e.player=PlayerSystem.createPlayer(e);
 assert(p.equipped.includes(st.lastWeaponId));
 assert.equal(p.equipped.length,4);
 assert.equal(p.trialWeapon,id);
 assert.equal(p.activeWeaponId,id);
 p.trialAmmo[id]=0;p.mags[id]=0;
 q.fireActive(e);
 f.offer(e,{x:p.x+301,height:334},true);
 const it=c.pickups[0];
 collect(p,it,1/60,true);
 assert.equal(st.ammo[id],72);
 assert.equal(p.trialAmmo[id],it.value);
 assert.equal(st.equipped.length,4);
 assert(!st.equipped.includes(id));
 trials++;
}
assert.equal(trials,11);
console.log({weapons:ids.length,full,fallbacks,loads,trials,rates});