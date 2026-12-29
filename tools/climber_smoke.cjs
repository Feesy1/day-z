'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
require('../js/render/climber_rig.js');
function street(day,width=1138){
  e.stopMission();
  s.resetAll();
  const id='d'+day+'_m0';
  s.state.prologueDone=true;
  s.state.unlockedDay=day;
  for(const x of missions){
    if(x.missionId===id)break;
    s.state.clearedPins[x.missionId]=true;
  }
  s.state.journey={id,atSite:true};
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=width<1200;
  e.setViewport(width,490,width<1200);
  e.startMission(Journey.options());
  e.journey.wait=false;
  e.zombies.length=e.night.plan.length=e.journey.push.hatches.length=0;
  e.blackoutTimer=9999;e.blackoutFlickerTimer=0;
  EnemySystem.spawnTimer=99;EnemySystem._featuredEnemySpawned=true;
  const p=e.player;
  p.invuln=0;
  return {p,b:e.journey.push.cables[0]};
}
function steer(dir){
  Object.assign(e.touchState,{right:dir>0,left:dir<0,fire:false});
}
let trace;
for(const kind of ['start','mark','blind','dive','land','kick'])EventBus.on('climber:'+kind,h=>{
  trace.push({kind,x:h.x,time:e.time,distance:h.x-e.player.x,when:h.u,action:h.counter,hit:h.struck,aim:h.aim});
});
let runs=0,poses=0;
function checkPose(h){
  const pose=ClimberRig.sample({time:e.time,cling:h,actor:h,flipX:-h.dir});
  assert.equal(pose.length,15);
  for(const [,x,y,a] of pose)assert([x,y,a].every(Number.isFinite));
  // Every moving forearm has a real elbow. No change in segment length
  // is needed to move the hand to the new grip.
  const length=(a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2]);
  for(let i=0;i<2;i++){
    const [arm,fore,hand]=['sleeve1','fore1','claw1'].map(id=>pose.filter(n=>n[0]===id)[i]);
    assert(Math.abs(length(arm,fore)-21.8)<.001);
    assert(Math.abs(length(fore,hand)-27)<.001);
    if(h.phase==='crawl'&&h.hands[i].twist===0){
      assert(Math.abs(hand[1]-h.hands[i].x-2.6)<.001);
      assert(Math.abs(hand[2]-h.hands[i].y-21)<.001);
    }
  }
  poses++;
}
for(const speed of [20,30,60,120])for(const width of [884,1138,1600]){
  for(const move of ['run','dark','look','counter','dodge','watch']){
    const {p,b}=street(4,width);
    trace=[];
    p.x=b.x;p.facing=move==='run'||move==='watch'?1:-1;
    e.cameraX=p.x-width*.38;
    let attempted=false,paused=false;
    for(let i=0;i<speed*3.4;i++){
      const h=e.night.high;
      if(h){
        checkPose(h);
        if(h.u>.3&&!paused){
          const x=h.x,y=h.y;
          e.paused=true;e.update(1/speed);e.paused=false;
          assert(h.x===x&&h.y===y);
          paused=true;
        }
      }
      if(move==='look'&&h?.phase==='mark')p.facing=1;
      let dir=move==='run'?1:0;
      if(move==='dodge'&&h?.phase==='drop')dir=1;
      if(move==='counter'&&h?.u>.62&&!attempted){dir=1;steer(dir);attempted=e.triggerDash();}
      steer(dir);
      e.update(1/speed);
      if(!e.night.high&&trace.length)break;
    }
    const last=trace.at(-1),first=trace.find(a=>['dive','blind'].includes(a.kind));
    const mark=trace.find(a=>a.kind==='mark');
    assert(first&&last&&paused);
    assert.equal(trace.filter(c=>c.kind==='start').length,1);
    const blind=['watch','look','run'].includes(move);
    assert.equal(first.kind,blind?'blind':'dive');
    if(move==='look')assert(mark);
    if(move==='run'||move==='counter'){
      assert(last.kind==='kick'&&Math.abs(last.distance)<93);
      assert.equal(last.action,move==='run'?'heel':'dash');
      assert(!e.zombies.some(z=>z.type==='climber'&&z.hp>0));
      if(move==='run')assert.equal(e.night.hits,2);
    }else{
      assert(last.kind==='land');
      const z=e.zombies.find(z=>z.type==='climber');
      assert(z&&z.hp>0);
      if(blind)assert(z.stagger>.5);
      if(!blind)assert.equal(mark.aim,last.x,'the marked target moved');
    }
    assert.equal(p.hp<p.maxHp,move==='dark');
    runs++;
  }
}
let stations=0;
for(const day of [4,11,17,22]){
  const {p}=street(day);
  const t=e.journey,q=t.push;
  stations+=q.cables.length;
  for(let i=1;i<q.nodes.length;i++){
    q.index=i;
    Climber.install(e,t,q);
    assert(q.cables.every(b=>b.passed===(b.x<=q.nodes[i-1].x)));
  }
  // Facing away should not prevent a burning flare from breaking the grip.
  q.index=0;Climber.install(e,t,q);
  const b=q.cables[0];
  p.x=b.x;p.facing=-b.side;
  trace=[];
  Climber.update(e,e.night,1/60);
  const high=e.night.high;
  e.night.flare={x:high.x,glow:1};
  for(let i=0;i<32;i++){
    e.time+=1/60;
    Climber.update(e,e.night,1/60);
  }
  assert(high.blind);
}
assert.equal(stations,18);
console.log('Climbers OK',stations,'lines,',runs,'encounters,',poses,'poses');
