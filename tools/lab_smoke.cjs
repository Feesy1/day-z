'use strict';
// A fresh pistol, arrows and held fire. No bought upgrades, invincibility,
// scripted damage, spawned pickups, forced progress or mouse aiming.
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const q=PropsSystem;
let alerts,opens,midair=0,runs=0,total=0;
EventBus.on('lab:warn',v=>{
  alerts.push({number:v.number,leg:q.bioCasesCollected,carry:q.carryingBioCase});
});
EventBus.on('lab:release',v=>{
  const z=e.zombies.find(x=>x.labAt===e.time);
  opens.push({v,z,room:Math.min(v.x-e.cameraX,e.cameraX+e.viewWidth-v.x),
    x:z?.x,jump:z?.jumpZ,marked:z?.exposedTimer>0});
});
EventBus.on('enemy:killed',({zombie:z})=>{
  if(z?.labAt!=null&&z.jumpZ>0)midair++;
});
for(const [width,height,mobile] of [[1280,720,false],[1138,526,true],[798,665,true]]){
  for(const hz of [20,30,60,120])for(const dash of [false,true])for(const range of [0,280,480]){
    const p=start(2,'bio_retrieval',{width,height,mobile});
    const vats=q.drone.vats;
    alerts=[];opens=[];
    for(let i=0;i<60*hz&&!e.ended;i++){
      if(i%Math.ceil(hz*.191)===0){
        const left=!!q.carryingBioCase;
        const fire=!range||e.zombies.some(z=>Math.abs(p.x-z.x)<=range&&(p.x>z.x)===left);
        if(mobile){
          e.touchState.left=left;e.touchState.right=!left;e.touchState.fire=fire;
        }else{
          e.keys.ArrowLeft=left;e.keys.ArrowRight=!left;e.keys.Space=fire;
        }
        const goal=Extraction.target(q);
        if(dash&&Math.abs(goal-p.x)>362&&p.facing===(left?-1:1))e.triggerDash();
      }
      e.update(1/hz);
    }
    assert(e.ended&&p.hp>0&&q.bioCasesCollected===2,'second case not delivered');
    assert.equal(p.activeWeaponId,'pistol');
    assert.deepEqual(alerts.map(x=>x.number),[3,2,1]);
    assert(alerts.every(x=>x.carry&&x.leg===1));
    assert.deepEqual(opens.map(x=>x.v.number),[3,2,1]);
    for(const {v,z,room,jump,x,marked} of opens){
      assert(vats.includes(v));
      assert(v.open-v.warn>=v.wind&&v.open-v.warn<=v.wind+1/hz+.001);
      assert(room>50,'vessel opened off screen');
      assert(jump>69&&marked);
      assert.equal(x,v.x);
      assert.equal(z.uniform,v.uniform);
      assert.equal(z.phaseOffset,v.phaseOffset);
      total++;
    }
    runs++;
  }
}
assert(midair>0);
start(2,'bio_retrieval');
assert(q.drone.vats.every(v=>v.warn===null&&v.open===null));
start(22,'bio_retrieval');
assert(!q.drone.vats);
console.log('PASS laboratory',{runs,total,midair});
