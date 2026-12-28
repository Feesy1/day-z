'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick}=require('./scenario.cjs');
const ai=EnemySystem;
let victims=0,down=0,moves=0;
EventBus.on('boss:sweep',s=>{victims+=s.hit;down+=s.down});
for(const dir of [-1,1])for(const fps of [20,30,60,120])for(const [day,move] of [
  [3,'rift'],[3,'charge'],[15,'blade'],[18,'whirl'],[21,'double'],[24,'charge'],[30,'leap'],[30,'charge']
]){
  const p=start(day,'boss',dir>0?{}:{mobile:true,width:956,height:442});
  ai.spawnTimer=1e5;
  e.bossSpawned=true;
  const scale=e.dayConfig.hpScale;
  const x=p.x+dir*412;
  const a=ai.spawnZombieAt(x-dir*144,'walker',scale,e);
  ai.spawnBoss(e.dayConfig.bossId,scale,e,dir);
  const z=e.getActiveBoss();
  z.x=x;z.facing=-dir;
  const tank=ai.spawnZombieAt(x-dir*244,'tank',scale,e);
  const far=ai.spawnZombieAt(x+dir*344,'walker',scale,e);
  for(const w of [a,tank,far])w.baseSpeed=w.speed=0;
  Duel.begin(z,e,move,-dir);
  if(move==='leap'){
    a.x=p.x+dir*86;tank.x=p.x+dir*71;
  }
  victims=down=0;
  const dt=1/fps;
  for(let f=0;f<3*fps && !victims;f++)tick(1,dt);
  const key=[dir,fps,day,move].join(' ');
  assert(victims>0,key);
  assert(a._dead,key);
  assert.equal(down,1,key);
  const c=e.corpses.find(t=>t.type==='walker');
  assert(c && c.pierThrow && c.lift>62,key);
  assert.equal(Math.sign(c.pierThrow.travel),move==='leap'?dir:-dir,key);
  assert(!ai.sweeps?.length);
  assert.equal(e.kills,1);
  assert.equal(far.hp,far.maxHp);
  assert(!tank._dead);
  const before=tank.hp;
  const stamp={rank:0};
  Crowd.sweep(e,z,tank.x-33,tank.x+33,dir,12,stamp);
  Crowd.sweep(e,z,tank.x-41,tank.x+41,dir,12,stamp);
  Crowd.after(e,dt);
  assert(stamp.rank<=1);
  assert(before-tank.hp<=Math.round(scale*12));
  assert(e.zombies.includes(z));
  moves++;
}
console.log('PASS',moves,'boss attacks crossing the horde, travel direction, survivors, no double hits');