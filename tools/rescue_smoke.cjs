'use strict';
// A separate volunteer dog. He can be missed, found, or met again at a van.
// Exercise both splits and serialize the checkpoint on either side of the kit.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const init=(id,mem={},cyber=false)=>{
  e.stopMission();
  s.resetAll();
  const m=Itinerary.mission(id);
  Object.assign(s.state,{prologueDone:true,unlockedDay:m.day,hasCyberDog:cyber,
    journey:{id,arrived:true,atSite:true,...mem}});
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  e.startMission(Journey.options());
  assert.equal(e.journey.post.id,id);
  return e.journey;
};
const reload=()=>{
  const saved=JSON.parse(JSON.stringify(s.state));
  e.stopMission();s._mergeLoaded(saved);
  e.startMission(Journey.options());
  return e.journey;
};
let releases=0,gifts=0,repairs=0,resumes=0;
EventBus.on('rescue:gate',()=>releases++);
EventBus.on('rescue:delivery',m=>m.repair?repairs++:gifts++);
for(const hz of [20,30,60,120])for(const phone of [false,true])for(const cyber of [false,true]){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  const step=(dur=dt)=>{
    for(let i=0;i<Math.round(dur*hz);i++){
      e.time+=dt;
      Rescue.update(e,e.journey,dt);
    }
  };
  let t=init('d1_m1',{},cyber);
  const x=t.yard.x;
  assert.equal(t.pup.task,'caged');
  e.player.x=t.yard.pedal;step(1);
  assert(!t.rescued&&!t.yard.armed);
  e.player.x=x-410;step();
  assert(t.yard.active&&Rescue.hint(e,t,true).includes('псу'));
  e.player.x=x+300;step();
  assert(!t.rescued&&!t.yard.active&&!Rescue.hint(e,t,false));
  e.player.x=t.yard.pedal;step();
  assert(t.rescued&&t.pup.task==='out'&&s.state.journey.rescued);
  assert.equal(s.state.hasCyberDog,cyber);
  assert.equal(!!e.companion,cyber);
  assert(!Rescue.hint(e,t,true));
  step(.32);
  assert.equal(t.pup.task,'out');
  if(phone)t=reload();
  const prev=gifts;
  const p=e.player;
  p.hp-=39;
  const start=p.hp;
  step(4);
  assert.equal(gifts,prev+1);
  assert.equal(p.hp,start+Math.ceil(p.maxHp*.26));
  assert.equal(t.pup.bag,null);
  assert(s.state.journey.aidUsed);
  t=reload();resumes++;
  e.player.hp-=40;
  const cut=e.player.hp;
  step(4);
  assert(!t.pup.bag&&t.rescued&&t.pup.issued);
  assert.equal(e.player.hp,cut);
  assert.equal(gifts,prev+1);
  assert.equal(!!e.companion,cyber);
  t=init('d2_m0',{rescued:true,atSite:false},cyber);
  for(const facing of [1,-1]){
    e.player.facing=facing;
    e.player.x+=800*facing;
    step(4.5);
    assert(e.player.pat?.value>.94);
    assert(t.pup.facing===-facing);
    assert((e.player.pat.x-e.player.x)*facing>37);
    e.player._prevWantShoot=true;
    step();
    assert(!e.player.pat);
    e.player._prevWantShoot=false;
  }
  e.zombies.push({x:e.player.x+350});
  step(3);assert(!e.player.pat);
  t=init('d2_m0',{rescued:true},cyber);
  const q=PropsSystem;
  step(2);
  assert(t.pup.x>e.player.x+110&&!e.player.pat);
  e.player.x=q.bioCases[0].x;q.carryingBioCase=true;
  step(2);
  assert(t.pup.x<e.player.x-110&&!e.player.pat);
  t=init('d16_m0',{atSite:false},cyber);
  e.player.x=t.yard.x-392;step();
  assert(t.yard.active);
  e.player.x=t.yard.pedal;step(4);
  assert(t.rescued&&t.pup.issued&&s.state.journey.rescued);
  for(const id of ['d3_m0','d12_m0','d16_m0','d23_m0','d27_m0']){
    t=init(id,{rescued:true},cyber);
    const v=e.convoyVan;
    const before=repairs;
    assert.equal(t.pup.bag,'tool');
    step(3);
    assert(!t.pup.issued);
    v.hp=Math.floor(v.maxHp*.51);
    const hp=v.hp;
    step(2);
    assert.equal(repairs,before+1);
    assert.equal(v.hp,hp+Math.ceil(v.maxHp*.16));
    v.hp=hp;step(3);
    assert.equal(v.hp,hp);
    t=reload();resumes++;
    e.convoyVan.hp=hp;step(2);
    assert.equal(e.convoyVan.hp,hp);
    assert(!t.pup.bag&&t.pup.issued);
    e.convoyVan.delivered=true;
    step(3);
    assert(t.pup.riding);
    assert.equal(!!e.companion,cyber);
  }
  assert(!init('d2_m0',{},cyber).pup);
  assert(!init('d12_m0',{},cyber).pup);
}
assert(Journey.further({id:'d2_m0'},{id:'d1_m1',rescued:true,aidUsed:true}).rescued);
assert(!Journey.further({id:'d1_m1',rescued:true,aidUsed:true},{id:'d3_m0'}).aidUsed);
assert(Journey.further({id:'d1_m1',atSite:true},{id:'d1_m1',rescued:true,aidUsed:true}).aidUsed);
assert(!Journey.memory({id:'d2_m1',rescued:'false'}).rescued);
console.log('Rescue', {releases,gifts,repairs,resumes});
