'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const stats={roads:0,heavy:0,normal:0,miss:0,dash:0,contacts:0,skips:0};
function start(id,phone){
  e.stopMission();
  s.resetAll();
  const m=Itinerary.mission(id);
  Object.assign(s.state,{unlockedDay:m.day,prologueDone:true});
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  e.setViewport(phone?1137:1280,phone?526:720,phone);
  e.startMission(Journey.options());
  const t=e.journey;
  assert.equal(t.post.id,id);
  e.zombies.length=0;
  e.time=8;if(t.packs)t.packs.length=0;
  for(const key of ['barrels','streetHazards'])PropsSystem[key].length=0;
  if(t.crew){
    const u=t.crew,p=e.player;
    Object.assign(u,{safeAt:4,saved:true,phase:'safe',lift:1});
    Object.assign(p,{invuln:0,x:u.dock+264,vx:257,facing:1});
    e.cameraX=p.x-e.viewWidth*.4;
    t.lastX=p.x;
    if(t.wreck)t.wreck.clear=1.27;
  }
  return t;
}
for(const m of missions){
  const t=start(m.missionId,false);
  assert.equal(!!t.wreck,Runaway.eligible(t.post.id));
  if(!t.wreck)continue;
  stats.roads++;
  assert(!t.cable&&!e.shore&&!t.ferry&&e.onRoad);
  assert(t.wreck.limit<=t.site);
}
assert.equal(stats.roads,15);
for(const hz of [20,30,60,120])for(const phone of [false,true])for(const id of ['d3_m2','d20_m1']){
  const dt=1/hz;
  for(const mode of ['weak','guard','busy','rescue','hurry','retry']){
    const t=start(id,phone),p=e.player;
    if(mode==='weak')p.hp=p.maxHp*.4;
    if(mode==='guard')t.pressure=.7;
    if(mode==='busy')EnemySystem.spawnZombieAt(p.x+455,'walker',1,e);
    if(mode==='rescue')t.crew.phase='up';
    if(mode==='hurry')p.x=t.site-975;
    if(mode==='retry'){t.returning=true;p.hp=p.maxHp*.58;}
    Runaway.update(e,t,dt);
    assert(t.wreck?.at==null,mode);
    stats.skips++;
  }
  for(const mode of ['heavy','normal','dash','miss']){
    const t=start(id,phone),p=e.player,r=t.wreck;
    const health=p.hp;
    Runaway.update(e,t,dt);
    assert(r.at!=null);
    const count=r.queue.length,mark=s.state.journey;
    let dash=false,at=null;
    for(let i=0;i<5.7*hz;i++){
      const age=e.time-r.at,w=r.wheel;
      let mx=1;
      if(mode==='miss'&&age>.64)mx=0;
      if(mode==='heavy'&&age>.677&&!r.primed)mx=-1;
      if(phone)Object.assign(e.touchState,{right:mx>0,left:mx<0,fire:false});
      else Object.assign(e.keys,{KeyD:mx>0,KeyA:mx<0,Space:false});
      e.lastMoveDir=mx;
      if(mode==='dash'&&w&&!dash&&w.x-p.x<236){
        e.triggerDash();dash=true;
      }
      e.update(dt);
      assert(!e.ended&&e.journey===t&&p.hp>0);
      if(r.wheel){
        const {x,h,a,v,touched}=r.wheel;
        assert(Number.isFinite(x+h+a+v)&&h>=39);
        assert.equal(touched.size,r.contacts);
        for(const z of touched)assert(!z.isBoss&&!z.isMiniBoss);
      }
      if(mode==='miss'&&r.miss!=null)break;
      if(r.kick!=null&&!at){
        at=r.kick;
        if(!dash){
          assert(p.frontKick?.wheel&&p.frontKick.hit===r.kick);
          assert.equal(p.frontKick.dir,1);
        }
      }
      if(at&&e.time-at>.74)break;
    }
    const label=[hz,phone,id,mode].join(' ');
    assert(!t.locked&&mark===s.state.journey,label);
    assert.equal(r.flung,count,label);
    if(mode==='miss'){
      assert(r.miss!=null&&p.hp<health&&r.power===0&&p.shove,label);
    }else{
      assert.equal(r.power,mode==='normal'?1:2,label);
      assert(at&&at-r.at>1&&at-r.at<3,label);
      if(mode==='normal')assert.equal(r.contacts,1,label);
      else assert(r.contacts>=3&&r.contacts<=6,label+' hits '+r.contacts);
      assert.equal(p.hp,health,label);
      stats.contacts+=r.contacts;
    }
    stats[mode]++;
  }
}
console.log('Van',stats);
