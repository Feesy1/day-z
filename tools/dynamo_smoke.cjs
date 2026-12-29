'use strict';
// Play every station using touch/keyboard controls with only the starter
// weapons and the ordinary story grants. Reopen each save in a new run.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const stations=missions.filter(m=>m.type==='defend');
assert.equal(stations.length,5);
let seed=2911;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let events,checkpoints;
for(const name of ['warning','armed','transfer','stamp','linked','trip','socket','open','slam']){
  EventBus.on('defense:'+name,v=>{
    events[name]++;
    if(name==='stamp'){
      if(v.dash)events.dashes++;
      assert.equal(v.dir,-v.h.side);
    }
    if(name==='socket')assert.equal(v.n,e.generator.dynamo.n);
    if(name==='transfer')assert.equal(v.to,e.generator.short.h.x);
  });
}
function enter(m,phone=true,way=null){
  e.stopMission();
  s.resetAll();
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=phone;
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const x of missions){
    if(x===m)break;
    s.state.clearedPins[x.missionId]=true;
  }
  s.state.journey={id:m.missionId,atSite:true,arrived:true,way};
  e.setViewport(phone?1138:1440,phone?408:810,phone);
  e.startMission(Journey.options());
  events={warning:0,armed:0,transfer:0,stamp:0,linked:0,trip:0,socket:0,open:0,slam:0,dashes:0};
  assert(e.generator?.dynamo);
  return e.generator;
}
function play(m,rate,phone,wait=false){
  const g=enter(m,phone),a=g.dynamo,p=e.player,t=e.journey;
  const saves=[];
  let next=0,previous=0;
  let forced=wait,late=false;
  for(let i=0;i<rate*140&&t.mode==='field'&&!e.ended&&!e._finish;i++){
    if(i/rate>=next){
      next+=.20;
      const near=e.zombies.filter(z=>!z._dead&&z.hp>0)
        .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
      const dist=near?near.x-p.x:1e4;
      const target=forced?g.x:g.short?.h.x??a.next?.x??g.x;
      const gap=target-p.x;
      const dir=Math.abs(gap)>17?Math.sign(gap):0;
      const fire=Math.abs(dist)<511;
      if(phone)Object.assign(e.touchState,{left:dir<0,right:dir>0,aim:!near?dir:Math.sign(dist),fire});
      else{
        e.keys.KeyA=dir<0;e.keys.KeyD=dir>0;
        e.pointerShooting=fire;
        e.pointerScreenX=(near?.x??target)-e.cameraX;
      }
      if(!forced&&a.last&&g.short&&Math.abs(gap)>85&&Math.abs(gap)<209)e.triggerDash();
    }
    e.update(1/rate);
    if(forced&&events.trip){
      assert.equal(a.n,0);
      assert(g.short.breached&&events.open&&g.hp<g.maxHp);
      assert.equal(Dynamo.hud(e,g,true).alert,true);
      forced=false;late=true;
    }
    if(t.way?.n>previous){
      previous=t.way.n;
      assert.equal(t.way.bits,a.shut);
      assert.equal(t.way.hull,Math.ceil(g.hp));
      saves.push({...t.way});
    }
  }
  assert(a.done&&a.phase==='finish'&&a.total===a.n,m.missionId+' @'+rate);
  assert(!wait||late);
  assert.equal(events.stamp,a.total+a.pairs.length);
  assert.equal(events.transfer,a.pairs.length);
  assert.equal(events.socket,a.total);
  assert.equal(events.warning,a.total);
  assert.equal(events.armed,a.total);
  assert.equal(events.slam,a.shut);
  assert.deepEqual(saves.map(w=>w.n),a.pins);
  const result=events;
  for(const save of saves){
    checkpoints++;
    const gen=enter(m,phone,save);
    assert.equal(gen.dynamo.n,save.n);
    assert.equal(gen.dynamo.shut,save.bits);
    assert.equal(gen.hp,save.hull);
    assert.equal(e.record.shut,save.bits);
    assert.equal(e.record.spark,save.n);
    assert.equal(gen.short,null);
    assert.equal(gen.dynamo.phase,'charge');
  }
  return result;
}
let linked=0,dashes=0;
for(const rate of [20,30,60,120]){
  checkpoints=0;
  let stamps=0,waves=0,pairs=0;
  for(const m of stations){
    const row=play(m,rate,rate!==60);
    stamps+=row.stamp;waves+=row.socket;pairs+=row.transfer;
    linked+=row.linked;dashes+=row.dashes;
  }
  assert.equal(stamps,38);
  assert.equal(waves,32);
  assert.equal(pairs,6);
  assert.equal(checkpoints,7);
}
assert(linked>0&&dashes>0);
assert(play(stations[0],30,true,true).trip>=1);
const g=enter(stations[0],true,{n:3,bits:99,hull:9});
assert.equal(g.dynamo.n,0);
e.elapsed=e.dayConfig.target+1;
e.update(1/30);
assert.equal(e.journey.mode,'field');
assert(!e.ended&&!e._finish&&!g.dynamo.done);
console.log('5 dynamo fights at 20/30/60/120 Hz, 128 waves, 24 transfers, 28 restores, delayed trip and timer OK',{linked,dashes});