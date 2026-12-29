'use strict';
// A shoulder strike needs a real run-up. Test distance and the painted pose
// on an overpass, indoors and on the roof, with no attack or dash button.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
require('../js/render/alex_motion.js');
global.ZDPuppet={_resolveHeroKey:()=> 'ref_alex',visualHeight:z=>z.height};
function enter(id){
  const c=Itinerary.mission(id);
  e.stopMission();
  s.resetAll();
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=true;
  s.state.prologueDone=true;
  s.state.unlockedDay=c.day;
  for(const x of missions){
    if(x.missionId===id)break;
    s.state.clearedPins[x.missionId]=true;
  }
  s.state.journey={id,atSite:false,arrived:true};
  e.setViewport(1138,474,true);
  e.startMission(Journey.options());
  return e.player;
}
let frames=0,plants=0,tips=0,vaults=0,worst=0,highest=0;
function pose(p){
  const o={time:e.time,player:p,moving:Math.abs(p.vx)>15,moveBlend:p._moveBlend,
    airBlend:p._airBlend,leanBlend:p._leanBlend,animDir:p.animDir};
  const m=AlexMotion.posture(o);
  AlexMotion.equip(m,o,p.activeWeaponId,2.1,GameData.getWeaponStats(p.activeWeaponId));
  for(const l of m.legs){
    assert(l.ratio<1.00001&&l.sole.h>=-1.0001,'overextended leg');
    assert([...l.hip,...l.knee,...l.ankle].every(Number.isFinite));
  }
  for(const a of m.arms)assert([...a.elbow,...a.shoulder,...a.wrist,a.pitch].every(Number.isFinite));
  frames++;
  return m;
}
let hits,events;
for(const k of ['up','hit','tip','plant','land','drop'])EventBus.on('hurdle:'+k,h=>{
  events.push(k);
  if(k==='hit')hits.push(h);
});
function approach(id){
  const p=enter(id);
  const t=e.journey,b=t.hurdle;
  if(!b)return;
  // Isolate the hinged section of the road from the previous pack.
  e.zombies.length=t.packs.length=0;
  t.circuit=t.crew=t.delivery=t.pup=t.cache=null;
  t.locked=false;
  p.x=b.x-454;
  p.facing=e.lastMoveDir=1;
  e.cameraX=p.x-440;
  hits=[];events=[];
  for(const z of e.barrels)assert(Math.abs(z.x-b.x)>455,id+' hidden drum');
  return {b,p};
}
function sample(p,b){
  const M=pose(p),a=p.vault,S=AlexMotion.scale;
  if(!a)return;
  highest=Math.max(highest,p.jumpZ);
  if(M.palm>.99){
    const arm=M.arms[0],A=arm.pitch,w=AlexMotion.pr(arm.wrist);
    const dx=(w[0]+65*Math.cos(A)+22*Math.sin(A))*S*p.facing+p.x-b.x;
    const dy=(w[1]-22*Math.cos(A)+65*Math.sin(A))*S-p.jumpZ+79;
    worst=Math.max(worst,Math.hypot(dx,dy));
    plants++;
  }
  for(const l of M.legs){
    const footX=AlexMotion.pr(l.ankle)[0]*S*p.facing+p.x;
    const height=p.jumpZ+l.sole.h*S;
    if(Math.abs(footX-b.x)<14)assert(height>75,'sole through rail '+height);
  }
}
const ids=Itinerary.stops.filter(c=>c.length&&approach(c.id)).map(c=>c.id);
assert.equal(ids.length,12);
for(const fps of [20,30,60,120])for(const id of ids)for(const smash of [false,true]){
  const dt=1/fps;
  const {p,b}=approach(id);
  const before=plants;
  let tried=false,paused=false;
  while(e.time<3.75&&e.onRoad){
    Object.assign(e.touchState,{right:true,left:false,fire:false});
    if(smash&&!tried&&p.x>b.x-256){
      assert(e.triggerDash());
      tried=true;
    }
    e.update(dt);
    if(p.vault){
      sample(p,b);
      if(!paused&&p.vault.u>.24){
        const x=p.x,j=p.jumpZ;
        e.paused=true;e.update(dt);
        assert(p.x===x&&p.jumpZ===j);
        e.paused=false;
        paused=true;
      }
    }
    if(!smash&&events.includes('land')||smash&&b.down)break;
  }
  if(smash){
    assert(b.down&&b.hits<=3&&b.hits>0,id+' '+fps+' '+JSON.stringify(events));
    assert.deepEqual(events.filter(x=>x!=='hit'),['tip','drop']);
    assert.equal(hits.length,b.hits);
    for(let i=0;i<b.hits;i++)assert(hits[i].rank===i&&hits[i].crush);
    tips++;
  }else{
    assert.deepEqual(events.filter(x=>x!=='hit'),['up','plant','land']);
    assert.equal(hits.length,1,id+' kick at '+fps+'fps');
    assert(!hits[0].crush);
    assert(plants>before&&paused);
    assert(p.x>b.x+130&&!p.vault&&p.jumpZ===0);
    vaults++;
  }
}
// Retreating back over the rail, reversing a dash, and firing from
// cover must not lock either actor at the collision plane.
for(const fps of [20,30,60,120]){
  const dt=1/fps;
  for(const smash of [false,true]){
    const {p,b}=approach('d2_m0');
    b.lit=true;
    p.x=b.x+273;
    e.lastMoveDir=p.facing=-1;
    Object.assign(e.touchState,{left:true,right:false,fire:false});
    e.update(dt);
    if(smash)assert(e.triggerDash());
    for(let i=0;i<fps*1.72;i++)e.update(dt);
    assert(!p.vault&&p.x<b.x-136,'stalled on the return');
    if(smash)assert(b.down&&b.dir===-1);
    else assert(events.includes('land'));
  }
  const {p,b}=approach('d2_m0');
  p.x=b.x-235;
  Object.assign(e.touchState,{left:false,right:false,fire:false});
  let across=false,raised=false;
  for(let i=0;i<fps*6;i++){
    e.update(dt);
    const z=e.zombies.find(z=>z.fromGate);
    raised=raised||z?.jumpZ>59;
    if(z?.x<b.x-102){across=true;break;}
  }
  assert(raised&&across,'a stationary player must still face the pack');
}
assert(highest>58&&highest<62&&worst<5,'peak / palm '+highest+' '+worst);
console.log('Barricades OK',ids.length,'roads,',vaults,'vaults,',tips,'breaks,',frames,'poses, worst palm offset',worst.toFixed(2));
