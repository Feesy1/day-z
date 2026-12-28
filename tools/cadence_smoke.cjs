'use strict';
// A whole magazine on different displays should take the same amount of
// game time. Exercise normal movement, tap handling and the real firing path.
const assert=require('node:assert/strict');
const {start,eng:e,save}=require('./scenario.cjs');
const rates=[20,30,45,50,59.94,60,90,120,144,240];
let rounds=0,bursts=0,dashes=0;

function arm(id,level=1){
  const p=start(1,'reach');
  e.route=null;
  e.keys={};
  e.lastMoveDir=1;
  p.x=700;
  EnemySystem.day1Spawned=10;
  save.state.ownedWeapons[id]=level;
  save.state.ammo[id]=900;
  p.activeWeaponId=id;
  p.equipped=id==='pistol'?['pistol']: [id,'pistol'];
  p.mags=WeaponSystem.initMagazines(p.equipped,null,null);
  Object.assign(save.state.tutorialsDone,{activeReload:true,dashDone:true});
  PropsSystem.crates.length=PropsSystem.barrels.length=PropsSystem.streetHazards.length=0;
  return p;
}
function step(dt){
  e.time+=dt;
  e.elapsed+=dt;
  PlayerSystem.update(dt,e);
}
for(const {id} of GameData.WEAPONS)for(const level of [1,5])for(const fps of rates){
  const p=arm(id,level);
  const w=GameData.getWeaponStats(id);
  const count=Math.min(w.magSize,Math.floor(w.fireRate*6)+1);
  e.keys.Space=true;
  const fired=[];
  while(fired.length<count && e.time<15){
    const prev=p.kickPhase;
    step(1/fps);
    if(prev!==p.kickPhase)fired.push(e.time);
  }
  assert.equal(fired.length,count,id+' '+level+' '+fps);
  for(let i=1;i<fired.length;i++){
    const gap=fired[i]-fired[0]-i/w.fireRate;
    assert(gap>=-1e-7 && gap<=1/fps+1e-7,
      [id,level,fps,i,gap].join(' '));
  }
  rounds+=fired.length;
  bursts++;
}
for(const fps of rates)for(const dir of [-1,1])for(const moving of [false,true]){
  const p=arm('pistol');
  e.lastMoveDir=p.facing=dir;
  if(moving)e.keys[dir===1?'KeyD':'KeyA']=true;
  const x=p.x;
  assert(e.triggerDash());
  const dt=1/fps;
  while(p.dashTimer>0)step(dt);
  const dx=(p.x-x)*dir;
  const coast=moving?Math.max(0,e.time-.21)*p.moveSpeed*1.04:0;
  assert(Math.abs(dx-218.4-coast)<1e-6,[dir,fps,dx,coast].join(' '));
  assert.equal(VfxSystem.dashGhosts.length,5,'single pose trail');
  for(let i=1;i<5;i++){
    const expected=x+dir*1040*(.052+.045*(i-1));
    assert(Math.abs(VfxSystem.dashGhosts[i].x-expected)<1e-6,'stale ghost '+[i,fps]);
  }
  dashes++;
}
// An explicit tap can wait briefly for the action to close. Releasing
// the trigger, pausing, turning or reloading never starts a second burst.
for(const fps of rates){
  const dt=1/fps;
  for(const kind of ['mouse','key','thumb','pause','turn','switch','hold','reload','tooSoon']){
    const p=arm('uzi');
    p.fireCooldown=dt+(kind==='tooSoon'?.117:.06);
    p.mags.uzi-=9;
    if(kind==='mouse')e.keys.pointerTap=true;
    else if(kind==='thumb')e.touchState.fireTap=true;
    else if(kind==='hold'){e.keys.Space=true;p._prevWantShoot=true;}
    else e.keys.fireTap=true;
    step(dt);
    if(kind==='pause'){e.setPaused(true);e.setPaused(false);}
    if(kind==='turn')e.keys.KeyA=true;
    if(kind==='switch'){e.selectWeaponSlot(1);e.selectWeaponSlot(0);}
    if(kind==='hold')e.keys.Space=false;
    if(kind==='reload')e.triggerReload();
    for(let i=0;i<Math.ceil(.23*fps);i++)step(dt);
    assert.equal(p.kickPhase||0,['mouse','key','thumb'].includes(kind)?1:0,[kind,fps].join(' '));
  }
  for(const stop of [.024,.034,.046,.052]){
    arm('pistol');
    e.hitstop=stop;
    const t=e.elapsed;
    const ticks=Math.ceil(fps*.2);
    for(let i=0;i<ticks;i++)e.update(dt);
    assert(Math.abs(e.elapsed-t-(ticks*dt-stop))<1e-7,'lost time during hitstop');
  }
  const p=arm('pistol');
  e.touchState.fire=true;
  e.touchState.aim=-1;
  e.touchState.right=true;
  assert(e.triggerDash());
  step(dt);
  assert.equal(p.facing,-1);
  assert(p.x>700);
}
console.log({bursts,rounds,dashes,taps:rates.length*9,freezes:rates.length*4});
