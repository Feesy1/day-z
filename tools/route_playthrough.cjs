'use strict';
// A full playthrough from an empty slot. The player reads the live simulation
// and uses its regular input fields. No position edits, purchases or immunity.
// Re-run with --keyboard, --reload or --long. These profiles differ in their
// input cadence. They are gameplay checks, not rendering benchmarks.
const assert=require('node:assert/strict');
const {eng:e,save,results}=require('./scenario.cjs');
const has=arg=>process.argv.includes('--'+arg);
const keyboard=has('keyboard'), long=has('long'), reload=has('reload');
const target=long?160:64;
const mobile=!keyboard;
const hz=long?20:30,dt=1/hz,delay=long?.4:keyboard?.267:.2;
let seed=long?417:42;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
global.__IS_MOBILE_DEVICE__=GameUI.touchVisible=mobile;
e.setViewport(keyboard?1280:long?1024:1138,keyboard?720:long?576:526,mobile);

const route=n=>n<=63?Itinerary.stops[n-1]:Patrol.stop(n-63);
const points=new Set(),reunions=new Set();
EventBus.on('crew:return',u=>{
  const t=e.journey;
  assert(!t.patrol&&t.people&(1<<u.i));
  assert.equal(LiftCrew.reunion(t.post.id,t.people),u.i);
  reunions.add(u.i);
});
let cleared=0,deaths=0,crossed=0,steps=0,untilInput=0,phase='',entered=0,restarts=0;
let secured=null,afterExit=0;
EventBus.on('journey:fall',()=>{
  deaths++;
  if(!e.atExit)return;
  assert.equal(secured,null);
  secured=route(cleared+1);
  assert.equal(save.state.journey.id,secured.id);
});
EventBus.on('journey:entry',({post,retry})=>{
  if(!secured)return;
  assert(retry);
  assert.equal(post.id,secured.id);
  assert.equal(e.journey.number,cleared+1);
  assert.equal(e.journey.attempt,0);
  afterExit++;
  secured=null;
});
EventBus.on('journey:clear',({post,next})=>{
  assert.equal(e.journey.number,++cleared);
  assert.equal(post.id,route(cleared).id);
  assert.equal(next.id,route(cleared+1).id);
  assert.equal(save.state.journey.id,next.id);
  assert.equal(save.state.journey.patrol||0,Math.max(0,cleared-62));
});
EventBus.on('journey:cross',()=>crossed++);

function restart(t){
  const before=save.state;
  const slot=JSON.stringify(before);
  e.stopMission();
  save._mergeLoaded(JSON.parse(slot));
  e.startMission(Journey.options());
  for(const k of ['totalKills','coins','gems'])assert.equal(save.state[k],before[k],k);
  assert.equal(e.journey.way?.n,t.way.n);
  assert.equal(e.journey.post.id,t.post.id);
  assert(e.journey.wait);
  restarts++;
}

// Only this function writes to the input fields. A movement decision also
// chooses which threat to face when walking backwards or covering the lift.
function play(){
  const p=e.player,t=e.journey,m=e.dayConfig,props=PropsSystem;
  const alive=e.zombies.filter(z=>!z._dead&&z.hp>0);
  const z=alive.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  const distance=z?Math.abs(z.x-p.x):Infinity;
  const boss=e.getActiveBoss()||(m.type==='hunt_elites'&&m.day>19&&alive.find(a=>a.isHuntTarget));
  const nest=e.nests.find(n=>!n.destroyed);
  const range=Math.min(GameData.getWeaponStats(p.activeWeaponId).range*.95,510);
  let goal=t.site,target=z?.x;
  if(e.travelling){
    if(e.atExit)goal=t.gate+400;
    else if(t.locked||t.circuit?.live&&t.circuit.fired==null)goal=t.circuit.x-60;
    else goal=t.site+345;
    if(e.onRoad&&!t.locked&&distance<197&&t.post.kind!=='pursuit'&&
       t.circuit?.fired==null&&!t.circuit?.live&&m.day<7)goal=p.x;
  }else if(e.shore){
    goal=e.shore.beat==='crossfire'?p.x:5180;
  }else if(boss){
    const side=Math.sign(p.x-boss.x)||1;
    goal=boss.x+side*Math.min(437,range*.72);
    if(boss.state==='beam_charge'||boss.state==='overlord_jump')goal=p.x+side*600;
    if(side===1&&p.x>e.worldWidth-120||side===-1&&p.x<120)goal=boss.x-side*450;
    if(!z||distance>140||Math.sign(z.x-p.x)===-side)target=boss.x;
  }else{
    switch(m.type){
      case 'reach': goal=e.evacX;break;
      case 'bio_retrieval':
        goal=props.carryingBioCase?props.bioDropZoneX:props.bioCases[props.bioCasesCollected]?.x;
        if(m.day===2&&props.carryingBioCase&&distance<401)goal=p.x;
        break;
      case 'purge_nests': if(nest)goal=nest.x-145;break;
      case 'convoy': goal=Roadside.goal(e.convoyVan);break;
      case 'defend': goal=e.generator.short?.h.x??e.generator.x;break;
    }
    if(nest&&distance>350)target=nest.x;
  }
  if(t.mode==='field'&&t.approach&&!e.bossSpawned){
    const a=t.approach;
    goal=a.goal+(a.trigger!=null?-a.side*128:136);
  }
  if(t.mode==='field'&&t.push)goal=t.push.finish+320;
  let dir=Math.abs(goal-p.x)>10?Math.sign(goal-p.x):0;
  let aim=target!=null?Math.sign(target-p.x)||1:dir||p.facing;
  let fire=e.shore?.beat==='drum'||target!=null&&Math.abs(target-p.x)<range;
  if(keyboard){
    if(boss?.strikePending){
      const offset=(p.x-boss.x)*boss.facing;
      dir=offset>boss.attackRange+46||offset< -28?0:offset<99?-boss.facing:boss.facing;
    }else if(fire&&p.facing!==aim&&distance<421)dir=aim;
    else if(fire&&!e.travelling&&distance<179&&!e.shore&&p.facing===aim&&!boss)dir=0;
  }
  if(boss?.duel?.action==='charge'&&['windup','charge'].includes(boss.state)&&
     ['overlord','colossus'].includes(boss.type)){
    const end=boss.duel.targetX+(boss.duel.radius+54)*boss.chargeDir;
    dir=(p.x-end)*boss.chargeDir>=0?0:boss.chargeDir;
    aim=-boss.chargeDir;fire=!!z;
  }
  if(boss?.duel?.steel&&boss.state==='windup'){
    dir=boss.chargeDir;aim=-dir;fire=true;
  }
  const plate=t.grid?.active;
  if(plate&&!plate.pending&&boss){
    dir=Math.sign(plate.x-p.x);
    if(!z||distance>193)aim=Math.sign(boss.x-p.x)||p.facing;
  }
  const laser=e.route?.posts?.current;
  if(laser?.armed&&laser.stopX!=null){
    dir=p.x>laser.stopX-17?-1:0;aim=1;
  }
  if(t.yard?.active&&!t.rescued)dir=-1;
  if(e.onRoad&&t.crew?.able){
    const u=t.crew,lift=u.dock+15;
    dir=p.x>lift+35?-1:p.x<lift-54?1:0;
    if(keyboard&&u.paused&&z&&distance<300&&p.facing!==aim)dir=aim;
    if(keyboard&&u.paused&&z&&p.facing===aim)dir=0;
  }
  const van=t.wreck;
  if(e.onRoad&&van?.at!=null&&!van.wheel?.out){
    dir=(van.wheel||e.time-van.at>van.brake*.64)&&!van.primed?-1:1;
    aim=1;fire=false;
  }
  if(van?.wheel?.out&&e.time-van.kick<.41)fire=false;
  if(t.mode==='field'&&t.roof){
    const g=t.roof.locks[t.roof.index];
    dir=g?.live||e.trainBrakeState==='warn'&&e.trainBrakeTimer<.39?-1:1;
    if(keyboard&&fire&&p.facing!==aim&&distance<253&&!g?.live)dir=aim;
  }
  if(t.mode==='field'&&t.raid){
    const r=t.raid,walk=has('walk');
    const near=z&&distance<168;
    const going=r.phase==='drive'||r.phase==='latch';
    const goal=walk&&going?r.to-r.dir*275:Intercept.goal(e,r);
    const advance=Math.sign(goal-p.x);
    if(p.hitch)dir=r.dir;
    else if(r.target){
      if(m.day<20||!boss){
        const gap=r.target.x-p.x;
        dir=Math.abs(gap)>380?Math.sign(gap):near?-Math.sign(gap):0;
        if(fire&&keyboard&&p.facing!==aim&&distance<337)dir=aim;
      }
    }else if(walk&&r.phase==='latch')dir=Math.abs(p.x-r.x)<474?0:Math.sign(r.x-p.x);
    else if(walk&&Intercept.possible(e,r))dir=0;
    else if(walk&&r.phase==='drive'&&Math.abs(goal-p.x)<30)dir=0;
    else if((r.phase==='arrive'||r.phase==='brake'||r.phase==='open')&&Math.abs(goal-p.x)<319)dir=0;
    else dir=advance||r.dir;
    if(!z)aim=dir||r.dir;
  }
  if(t.wait)dir=1;
  if(mobile)Object.assign(e.touchState,{right:dir>0,left:dir<0,aim,fire});
  else{
    e.keys.KeyD=dir>0;e.keys.KeyA=dir<0;e.keys.Space=fire;
  }
  if(dir)e.lastMoveDir=dir;
  const danger=boss&&(Math.abs(boss.x-p.x)<215||boss.state==='beam_charge'&&boss.stateTimer>0||
    boss.state==='overlord_jump'&&boss.stateTimer<.25);
  const escort=e.convoyVan,job=escort?.job;
  const assist=job && (job.phase==='haul'&&!job.reel&&dir===-job.dir||
    job.kind==='push'&&job.far&&dir===1&&p.x>escort.x-362);
  if(!long&&mobile&&!e.shore&&p.dashCdTimer<=0&&(assist||danger||p.hookPullTimer>0||
    e.trainBrakeState==='warn'&&e.trainBrakeTimer<.29||distance<85&&p.hp<p.maxHp*.85))e.triggerDash();
}

e.startMission(Journey.options());
while(cleared<target){
  const t=e.journey;
  const key=[t.number,t.post.id,t.mode,deaths].join('/');
  if(phase!==key){
    entered=steps;untilInput=0;phase=key;
  }
  if(steps-entered>hz*195||t.attempt>5||deaths>50||steps>hz*target*180){
    throw Error('Stalled at '+key+', x='+Math.round(e.player.x));
  }
  if(t.pin&&t.number<=63&&!e._finish){
    const marker=t.post.id+'.'+t.way.n;
    if(!points.has(marker)){
      points.add(marker);
      if(reload){
        restart(t);untilInput=0;continue;
      }
    }
  }
  if(!e._finish){
    if(untilInput<=0){play();untilInput+=delay;}
    untilInput-=dt;
  }
  e.update(dt);steps++;
  assert(!e.ended&&e.active&&!results.length&&Number.isFinite(e.player.hp+e.player.x+e.cameraX),key);
}
assert.equal(secured,null);
assert.equal(crossed+afterExit,cleared-1);
assert.equal(save.state.unlockedDay,30);
assert.equal(save.state.signals,9);
assert(save.state.journey.rescued);
assert.equal(LiftCrew.count(save.state.journey.people),10);
assert.equal(reunions.size,10);
if(reload)assert.equal(restarts,99);
console.log({mobile,hz,cleared,crossed,reunions:reunions.size,afterExit,restarts,deaths,seconds:Math.round(steps*dt),kills:save.state.totalKills});
