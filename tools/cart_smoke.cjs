'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');

const hold=(m,n)=>{
  e.stopMission();
  s.resetAll();
  s.state.unlockedDay=m.day;
  s.state.prologueDone=true;
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  s.state.journey={id:m.missionId,atSite:true};
  e.startMission(Journey.options());
  const t=e.journey,p=e.player,c=t.push.carts[n];
  t.wait=false;
  p.x=c.x-329;p.facing=1;
  e.zombies.length=0;
  assert(e.barrels.every(b=>b.x<c.x-248||b.x>c.x+729));
  return {t,p,c};
};
let runs=0,slams=0,grips=0;
for(const hz of [20,30,60,120])for(const phone of [false,true])for(const sprint of [false,true]){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  for(const m of missions.filter(x=>x.type==='blitz')){
    for(let n=0;n<(m.day===9?2:3);++n){
      const {t,p,c}=hold(m,n),x=c.x;
      p.x=x-176;
      const frame=()=>{e.time+=dt;e.elapsed+=dt;Breakthrough.step(e,t,dt);};
      for(let i=0;i<hz/2;i++)frame();
      assert.equal(c.x,x);
      p.vx=-243;
      frame();
      assert(!c.speed);
      p.vx=240;
      frame();
      assert(p.cartGrip&&p.cartGrip.weight>.54);
      grips++;
      assert(!c.speed);
      if(sprint){p.dashFrom=p.x;p.dashDir=1;}
      // Leave space for the first target. The cart cannot hit on launch.
      const z=EnemySystem.spawnZombieAt(x+245,'riot',3,e);
      z.facing=-1;
      p.x=x-146;
      frame();
      assert.equal(!!c.start,sprint);
      assert(!z._dead);
      for(let i=0;i<hz*.19;i++){
        p.x+=dt*240;
        frame();
      }
      assert(c.speed>(sprint?858:684));
      for(let i=0;i<hz*2;++i)frame();
      assert(c.hit.has(z)&&z._dead);
      assert(c.hatch.spent&&c.hatch.shutAt>=0);
      slams++;
      const count=c.hit.size;
      for(let i=0;i<hz*3;++i)frame();
      assert.equal(c.hit.size,count);
      assert(c.end!=null&&c.angle>23);
      runs++;
    }
  }
}
console.log({runs,grips,slams});