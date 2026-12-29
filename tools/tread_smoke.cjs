// node tools/tread_smoke.cjs
// Foot-skate regression. Rebuild the world point from the same joint
// rotations as the actual puppet, not the solver's requested endpoint.
'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick}=require('./scenario.cjs');
const h=global.HeavySteps;
const rig={thigh:{boneLen:15.8},torso:{hipF:[-3.4,4],hipB:[3.8,4]}};
const legs={front:{},back:{}};
let worstSlip=0,worstGap=0,steps=0;
for(const dir of [-1,1]){
  const locked={front:null,back:null};
  for(let i=0;i<1441;i++){
    const u=i/480;
    const dx=Math.cos(u*2*Math.PI)*2.8;
    h.stance(legs,rig,u,1,dx,32.25);
    for(const id of ['front','back']){
      const leg=legs[id],hip=id==='front'?rig.torso.hipF:rig.torso.hipB;
      const a=leg.upper,b=a+leg.lower;
      const gap=legs.y+hip[1]-rig.thigh.boneLen*Math.cos(a)-h.calf*Math.cos(b)-h.heel;
      assert(Number.isFinite(gap)&&leg.lower>=0&&leg.lower<Math.PI);
      if(!leg.planted){locked[id]=null;continue;}
      worstGap=Math.max(worstGap,Math.abs(gap));
      assert(Math.abs(b+leg.ankle)<.001,'Tilted stance '+id);
      const x=dir*(u*h.period-hip[0]-dx-rig.thigh.boneLen*Math.sin(a)-h.calf*Math.sin(b));
      if(locked[id]!=null)worstSlip=Math.max(worstSlip,Math.abs(x-locked[id]));
      locked[id]=x;
    }
  }
}
assert(worstSlip<.03&&worstGap<.012,JSON.stringify({worstSlip,worstGap}));

const marks=[];
EventBus.on('boss:step',a=>marks.push(a));
for(const [day,id] of [[24,'colossus'],[30,'overlord']]){
  for(const mobile of [false,true]){
    const p=start(day,'boss',mobile?{width:1137,height:525,mobile}:{});marks.length=0;
    EnemySystem.spawnBoss(id,1,e);
    const z=e.getActiveBoss();
    const origin=p.x+510;
    Object.assign(z,{x:origin,y:e.groundY,abilityCd:999,entrance:null,state:'chase',facing:-1});
    tick(121);
    const length=h.period*.5*h.scale(z);
    assert(Math.abs(origin-z.x-z.walkDistance)<.001);
    assert.equal(marks.length,Math.floor(z.walkDistance/length));
    assert(marks.length>=3);
    for(let i=1;i<marks.length;i++){
      assert(Math.abs(marks[i-1].x-marks[i].x-length)<.001);
      assert.equal(marks[i].rush,false);
      assert.equal(marks[i].side,-marks[i-1].side);
    }
    const before=z.walkDistance;
    z.jumpZ=25;
    h.advance(z,e,z.x+length);
    assert.equal(z.walkDistance,before,'Airborne boot emitted a footfall');
    steps+=marks.length;
  }
}
console.log('Reactor suits', {steps,worstSlip,worstGap});
