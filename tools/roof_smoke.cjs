'use strict';
// A train in Journey ends at its cab. A train launched from the archive
// is still a survival mission with the original timetable.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,start,tick,results}=require('./scenario.cjs');
const trains=missions.filter(m=>m.type==='subway_train');
const rates=[20,30,60,120];
const stats={archive:0,cabs:0,locks:0,reloads:0,retries:0,dashes:0,landings:0,air:0,arc:0,gun:0};
function enter(m,mobile){
  e.stopMission();
  s.resetAll();results.length=0;
  Object.assign(s.state,{prologueDone:true,unlockedDay:m.day,journey:{id:m.missionId,atSite:true,arrived:true}});
  for(const a of missions){
    if(a.missionId===m.missionId)break;
    s.state.clearedPins[a.missionId]=true;
  }
  e.setViewport(mobile?1137:1280,mobile?528:720,mobile);
  e.startMission(Journey.options());
  assert(e.journey.wait&&e.journey.roof,'start at the tail');
  assert.equal(e.journey.mode,'field');
}
function move(dir,mobile){
  e.touchState.right=mobile&&dir>0;
  e.touchState.left=mobile&&dir<0;
  e.keys.KeyD=!mobile&&dir>0;
  e.keys.KeyA=!mobile&&dir<0;
  if(dir)e.lastMoveDir=dir;
}
function target(x){
  const z=EnemySystem.spawnZombieAt(x,'walker',1,e);
  z.speed=z.baseSpeed=0;
  return z;
}
function verify(n,g,bank,score){
  assert(e.journey.wait);
  assert.equal(e.journey.roof.index,n);
  assert.equal(e.player.x,g.back);
  assert.equal(e.journey.roof.locks[n-1].open,-15);
  assert.equal(e.journey.roof.bolt,null);
  assert.equal(e.journey.way.n,n);
  assert.equal(e.rail.reflected,score);
  assert.equal(s.state.coins,bank);
  assert(!e.rail.car);
  assert(!e.rail.arc);
  assert.equal(e.trainBrakeState,'cruise');
  assert(e.trainNextBrakeAt>e.journey.roof.clock);
  move(0,false);
  tick(20);assert.equal(e.time,0);
}
for(const m of trains){
  start(m.day,m.type);
  assert(!e.journey);
  e.elapsed=m.target;
  e._checkMissionObjective();
  assert(e.ended||e._finish,'archive still timed');
  stats.archive++;
  for(const hz of rates)for(const mobile of [false,true]){
    const dt=1/hz;
    enter(m,mobile);
    const count=e.journey.roof.locks.length;
    const c=e.journey.roof;
    assert(e.worldWidth>c.finish+700);
    // Expiring the mission clock while idle must never teleport to a win.
    e.elapsed=m.target+1;
    e._checkMissionObjective();assert.equal(e.journey.mode,'field');
    e.elapsed=0;
    for(let n=1;n<=count;n++){
      const q=e.journey.roof,p=e.player,g=q.locks[n-1];
      p.x=g.x-50;
      e.journey.lastX=p.x;
      e.cameraX=p.x-e.viewWidth*.36;
      move(1,mobile);
      if(hz===20||hz===120){e.triggerDash();stats.dashes++;}
      for(let i=0;i<2*hz&&!g.live;i++)e.update(dt);
      assert(g.live);
      assert.equal(p.x,g.x);
      assert.equal(p.dashTimer,0);
      assert.match(RoofRun.hud(e,e.journey,true).goal,/←/);
      assert.match(RoofRun.hud(e,e.journey,false).goal,/←/);
      tick(Math.ceil(.16*hz),dt);
      assert.equal(p.x,g.x);
      move(-1,mobile);
      for(let i=0;i<2*hz&&p.x>g.back+85;i++)e.update(dt);
      assert.equal(q.index,n-1);
      const victim=target(g.x+178);
      if(g.type==='arc'){
        const r=e.rail;
        q.clock=Math.max(q.clock,r.schedule.arcs[r.reflected]+.1);
        r.cars=r.schedule.cars.filter(a=>a[0]<=q.clock).length;
        r.brakes=r.schedule.stops.filter(a=>a<=q.clock).length;
        e.trainNextBrakeAt=r.schedule.stops[r.brakes]??Infinity;
        r.arcs=r.schedule.arcs.filter(a=>a<=q.clock).length;
        e.rail.arc={x:p.x,at:e.time,duration:1.55,radius:118,spent:false};
      }
      for(let i=0;i<2*hz&&g.open==null;i++)e.update(dt);
      assert(g.open!=null);
      assert.equal(q.index,n);
      assert.equal(s.state.journey.way.n,n);
      assert.equal(p.tow,0);
      const score=e.rail.reflected;
      if(g.type==='arc')assert(e.rail.arc?.parried);
      stats.locks++;
      move(0,mobile);
      tick(hz,dt);
      assert(g.hits>0,g.type+' failed to affect enemies');
      if(g.type!=='gun')assert(victim._dead||victim.hp<=0);
      stats[g.type]++;
      assert.equal(s.state.journey.way.n,n,'no duplicate pin');
      const fresh=JSON.parse(JSON.stringify(s.state));
      Journey.fall(e);tick(2*hz,dt);
      verify(n,g,s.state.coins,score);stats.retries++;
      e.stopMission();s._mergeLoaded(fresh);
      e.startMission(Journey.options());
      verify(n,g,fresh.coins,score);stats.reloads++;
    }
    const q=e.journey.roof;
    assert.equal(e.journey.gate,q.finish+807);
    // A scheduled panic brake must not light the dodge prompt during the
    // normal station stop, even when Alex goes back for a pursuer.
    e.player.x=q.finish-317;e.cameraX=e.player.x-e.viewWidth*.35;
    e.journey.lastX=e.player.x;e.trainNextBrakeAt=0;
    e.trainBrakeState='cruise';e.trainSpeedMult=1;
    move(-1,mobile);tick(3,dt);
    assert(q.dockingAt!=null);
    assert.equal(e.trainBrakeState,'cruise');
    assert(e.trainSpeedMult<.5);
    assert(!e.atExit);
    // Force a passing train to be alongside at the exact cab crossing.
    const car={x:q.finish+249,target:q.finish+220,origin:q.finish+279,age:.31,
      at:e.time-.31,lift:104,side:1,width:509,team:'r',release:1.05,board:1};
    const rider=target(car.x);
    rider.railJump={car,side:1,index:0,anchor:0,release:1.05,duration:.63,scale:.83,progress:0};
    rider.jumpZ=104;
    e.rail.car=car;
    e.player.x=q.finish-21;e.cameraX=e.player.x-e.viewWidth*.35;
    e.journey.lastX=e.player.x;
    move(1,mobile);
    for(let i=0;i<hz&&!e.atExit;i++)e.update(dt);
    assert(e.atExit);
    assert(e.player.x>=q.finish);
    assert.equal(e.journey.gate,q.finish+807);
    assert(e.trainSpeedMult<.24);
    assert.equal(s.state.journey.way,null);
    assert.equal(results.length,0);
    car.team+='w';
    move(0,mobile);
    tick(hz,dt);
    assert(!rider.railJump,'already visible rider stranded at exit');
    assert.equal(car.board,1,'no fresh riders on a stopped train');
    stats.landings++;stats.cabs++;
  }
}
assert.equal(stats.locks,15*rates.length*2);
assert.equal(Waypoints.valid({n:1,railTime:-1,reflected:99}).railTime,0);
assert.equal(Waypoints.valid({n:2,clean:9,reflected:8}).reflected,0);
console.log('Roof',stats);
