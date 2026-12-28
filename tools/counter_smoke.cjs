'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');
const q=WeaponSystem,b=CombatSystem,d=GameData,mob=EnemySystem;
let impacts=0,clashes=0,checks=0,slides=0;
EventBus.on('boss:clash',()=>clashes++);
EventBus.on('boss:break',()=>impacts++);
function setup(day,id,dir){
  const p=start(day,'boss',dir>0?{}:{mobile:true,width:956,height:442});
  save.state.ownedWeapons[id]=3;save.state.ammo[id]=300;
  p.equipped=[id];p.slotIndex=0;
  p.facing=dir;p.activeWeaponId=id;
  p.mags=q.initMagazines([id],null,null);
  PropsSystem.barrels.length=0;
  e.cameraX=p.x-e.viewWidth*.5;
  e.bossSpawned=true;
  mob.spawnBoss(e.dayConfig.bossId,e.dayConfig.hpScale,e);
  mob.spawnTimer=1e5;
  const z=e.getActiveBoss();
  z.x=p.x+dir*388;z.facing=-dir;
  return {p,z};
}
for(const dir of [-1,1]) for(const fps of [20,30,60,120]) {
  const dt=1/fps;
  for(const day of [15,18,27])for(const w of d.WEAPONS.filter(a=>!a.isMelee)){
    const {p,z}=setup(day,w.id,dir);
    const move=day===15?'slash':day===18?'axe':'cross';
    Duel.begin(z,e,move,-dir);
    clashes=impacts=0;
    let fired=false;
    for(let i=0;i<2.1*fps;i++){
      const ep=b.enemyProjectiles.find(x=>!x.delay&&!x.returned);
      const fire=!fired && ep && Math.abs(ep.x-p.x)<115;
      if(fire) fired=true;
      e.touchState.fire=!!fire;
      tick(1,dt);
    }
    const label=[dir,fps,day,w.id,fired,clashes,impacts,z.duel.cause].join(' ');
    assert(fired,label);
    assert.equal(clashes,1,label);
    assert.equal(impacts,1,label);
    assert.equal(z.duel.cause,'return',label);
    checks++;
  }
  for(const m of ['miss','back','early','behind','passed','opposite','shield','switch','off']) {
    const {p,z}=setup(15,'ak47',dir);
    const ep={owner:z,serial:21,isEnergySlash:true,vx:-dir*525,x:p.x+dir*87,y:p.y-88};
    p.blastGuard={id:'ak47',dir,until:e.time+.053,width:119};
    if(m==='miss')p.blastGuard=null;
    if(m==='opposite')ep.vx*=-1;
    if(m==='back')p.facing*=-1;
    if(m==='behind')ep.x=p.x-dir*86;
    if(m==='early')p.blastGuard.until=e.time-.01;
    if(m==='passed')ep._hitPlayer=true;
    if(m==='shield')mob.spawnZombieAt(p.x+dir*64,'riot',1,e);
    if(m==='switch')p.activeWeaponId='pistol';
    if(m==='off')ep.x=p.x+dir*166;
    assert.equal(Duel.clash(e,ep,dt),false,m);
    checks++;
  }
  for(const [day,length] of [[3,174],[15,149],[24,198]])for(const mode of ['slide','shield','evade','cancel','wall']){
    const {p,z}=setup(day,'ak47',dir);
    if(mode==='wall')p.x=dir===1?98:e.worldWidth-98;
    z.x=p.x+dir*121;
    const before=p.x,hp=p.hp;
    if(mode==='evade')p.dashTimer=.06;
    if(mode==='shield')PropsSystem.shieldTimer=3;
    const back=mode==='slide'?mob.spawnZombieAt(p.x-dir*125,'runner',1,e):null;
    mob._triggerHeavyCleaveStrike(z,e,1);
    if(mode==='evade'||mode==='shield'){
      assert(!p.shove && p.hp===hp);
      continue;
    }
    assert(p.shove && p.hp<hp,mode);
    if(mode==='cancel'){
      e.lastMoveDir=dir;
      assert(e.triggerDash());
      assert(!p.shove);
    }else{
      for(let f=0;f<fps&&p.shove;f++)Duel.slide(e,dt);
      const travelled=(before-p.x)*dir;
      assert(Math.abs(travelled-(mode==='wall'?30:length))<.001,mode+' '+travelled);
      if(back)assert(back.stagger>0 && back.hp===back.maxHp);
      assert(!p.shove);
    }
    slides++;
  }
}
{
  // More than one hit can be simulated inside a single sound cooldown.
  const p=start(5,'bio_retrieval');
  PropsSystem.carryingBioCase=true;
  EventBus.emit('bio:collect',{});
  for(let i=0;i<3;i++){
    PlayerSystem.damagePlayer(14,e,p.x+119);
    e.time+=.29;
  }
  EventBus.emit('bio:deliver',{});
  assert.equal(e.record.damage,42);
  assert(!e.record.clean);
}
console.log('PASS',checks,'shot counters and exclusions,',slides,'skids and interruptions, repeated damage');