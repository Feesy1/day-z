'use strict';
// A field save, ordinary loadout and the regular keys/thumb directions.
// No enemy injection, health edits or position changes after starting.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const hunts=missions.filter(c=>c.type==='hunt_elites');
assert.equal(hunts.length,8);
const totals={visits:0,walk:0,ride:0,reverse:0,leave:0,powered:0};
let seen;
let seed=851;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(const k of ['grab','boot','leave','driveHit','drive','drop','stop']){
  EventBus.on('raid:'+k,v=>{
    seen[k]=(seen[k]||0)+1;
    if(k==='drop'){
      const r=e.journey.raid,z=r.target;
      assert(z.isHuntTarget&&z.cell.guardOf===z.uid);
      assert(Math.abs(z.x-r.x)<83);
      assert.equal(r.hatch,1);
      assert(z.raidDrop&&z.cell.raidDrop&&z.jumpZ>0&&z.cell.jumpZ>0);
      assert.equal(!!v.ride,!!e.player.hitch);
    }
    if(k==='boot'){
      const z=e.journey.raid.target;
      if(z)assert(!z.cell,'cable not cut');
      if(v.dir===-1)totals.reverse++;
    }
    if(k==='drive')assert(v.span>1,'empty drive');
  });
}
function enter(m,mobile){
  e.stopMission();
  s.resetAll();
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const prev of missions){
    if(prev.missionId===m.missionId)break;
    s.state.clearedPins[prev.missionId]=true;
  }
  s.state.journey={id:m.missionId,atSite:true,arrived:true};
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=mobile;
  e.setViewport(mobile?917:1220,mobile?419:682,mobile);
  e.startMission(Journey.options());
  assert(e.journey.raid&&e.journey.wait);
  e.update(1/30);
  assert.equal(e.journey.raid.at,null);
  seen={};
}
function run(m,hz,style,mobile){
  enter(m,mobile);
  const t=e.journey,r=t.raid,p=e.player,dt=1/hz;
  let n=0,ride=0,still=0,wait=false;
  while(n++<hz*80&&t.mode==='field'&&!e.ended&&!e._finish){
    let target=null,dist=Infinity;
    for(const z of e.zombies){
      const d=Math.abs(z.x-p.x);
      if(!z._dead&&z.hp>0&&d<dist){dist=d;target=z;}
    }
    const goal=Intercept.goal(e,r);
    const gap=goal-p.x;
    const h=p.hitch;
    const walk=style==='walk';
    let dir=Math.abs(gap)>19?Math.sign(gap):0;
    let dash=false;
    if(r.phase==='arrive'||r.phase==='open'||r.phase==='brake'){
      if(Math.abs(gap)<348)dir=0;
    }
    if(r.target){
      const off=r.target.x-p.x;
      dir=Math.abs(off)>348?Math.sign(off):Math.abs(off)<166?-Math.sign(off):0;
    }
    if(walk&&r.phase==='latch')dir=Math.abs(r.x-p.x)<447?0:Math.sign(gap);
    if(walk&&r.phase==='drive'&&Intercept.possible(e,r))dir=0;
    if(walk&&r.phase==='drive'&&Math.abs(gap)<318)dir=0;
    if(h){
      ride++;
      dir=r.dir;
      if(style==='bail'&&r.phase==='drive'&&e.time-r.at>.59)dir=-r.dir;
      if(style==='burst'&&h.leap!=null&&h.burst==null&&!h.struck)dash=true;
    }
    if(style==='pause'&&r.phase==='brake'&&seen.drive===1&&still<2.8){
      if(!wait)assert.equal(seen.drop,1);
      wait=true;dir=0;still+=dt;
      assert.equal(seen.drop,1,'waiting at the previous landing starts the next attack');
    }
    if(style==='pause'&&r.phase==='latch')dir=Math.abs(r.x-p.x)>460?Math.sign(gap):0;
    if(style==='pause'&&r.phase==='drive')dir=0;
    if(t.wait)dir=1;
    const aim=target?Math.sign(target.x-p.x)||1:dir;
    const fire=dist<495;
    if(mobile)Object.assign(e.touchState,{left:dir<0,right:dir>0,aim,fire});
    else{
      e.keys.KeyD=dir>0;e.keys.KeyA=dir<0;
      e.pointerScreenX=p.x-e.cameraX+aim*220;e.pointerShooting=fire;
    }
    if(dir)e.lastMoveDir=dir;
    if(dash)e.triggerDash();
    const prevX=r.x,oldSpin=r.spin;
    e.update(dt);
    assert(Number.isFinite(p.x+p.jumpZ+r.x+r.spin+e.cameraX));
    assert(Math.abs(r.x-prevX-(r.spin-oldSpin)*39)<1e-5,'tyre slip');
    assert(r.hatch>=0&&r.hatch<=1);
    if(r.phase==='drive')assert(Math.abs(r.v)<=576.01);
    if(p.hitch?.plant===1&&p.hitch.leap==null)assert(Math.abs(Intercept.stepX(r)-p.x)<.001);
  }
  const msg=[m.missionId,hz,style,p.hp,r.phase,JSON.stringify(seen)].join(' ');
  assert.equal(t.mode,'out',msg);
  assert.equal(e.elitesKilled,m.target,msg);
  assert.equal(seen.drop,m.target,msg);
  assert.equal(seen.drive,m.target-1,msg);
  assert.equal(seen.stop,1,msg);
  assert.equal(r.phase,'clear',msg);
  assert(!p.hitch,msg);
  if(style==='pause')assert(still>=2.8,msg);
  if(style==='walk'||style==='pause')assert(!ride,msg);
  if(style==='bail')assert(seen.leave&&!seen.boot,msg);
  if(style==='burst')assert(seen.driveHit===1,msg);
  totals.visits++;totals.walk+=ride?0:1;
  totals.ride+=seen.boot||0;
  totals.leave+=seen.leave||0;
  totals.powered+=seen.driveHit||0;
}
for(const hz of [20,30,60,120]){
  for(const mode of ['walk','ride','burst','bail','pause'])run(hunts[0],hz,mode,hz<=30);
}
for(const m of hunts.slice(1)){
  run(m,60,'ride',true);
  run(m,30,'walk',false);
}
assert(totals.reverse&&totals.ride>=9&&totals.powered===4&&totals.leave>=4);
console.log('Intercept',totals);