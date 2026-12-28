'use strict';
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const data={hits:0,runs:0,cleanup:0};
const C=CombatSystem,G=LooseArmor,F=VfxSystem,M=EnemySystem;
const registered=[];
EventBus.on('gear:contact',ev=>registered.push({kind:ev.kind,id:ev.z.uid,second:ev.second}));
function arrange(dir,kind,mobile){
  const p=start(1,'reach',{mobile});
  e.route=null;e.cameraX=0;M.day1Spawned=10;
  p.stats.critChance=0;p.x=633;p.facing=e.lastMoveDir=dir;
  p.stats.damageMult=1;
  registered.length=0;
  e.dayConfig={...e.dayConfig,hpScale:1};
  const add=(z,d,hp=2)=>M.spawnZombieAt(p.x+dir*d,z,hp,e);
  const a=add(kind==='pot'?'bucket':'riot',113,4);
  a.maxArmor=a.armor=12;
  assert.equal(G.flying.length,0);
  return {a,add};
}
function run(hz,dir,kind,full,id){
  const {a,add}=arrange(dir,kind,id===0);
  const tail=add('walker',372);
  const next=add('walker',299);
  const hit=add(id===1?'riot':'walker',213);
  const ignore=add('walker',42);
  if(id===2)hit.jumpZ=360;
  const heavy=kind==='shield';
  const before=e.player.hp;
  C.damageZombie(a,80,40,dir,false,{id:'ak47'},e);
  assert.equal(G.flying.length,1,kind+' did not come loose');
  const hp=a.hp;
  const g=G.flying[0];
  assert.equal(g.kind,kind);
  for(let f=0;f<hz;f++){
    if(!G.flying.length)break;
    // Simulate an overfull effect pool. It must not swallow a hit.
    if(full)F.gibs.length=0;
    G.update(e,1/hz);
  }
  assert.equal(G.flying.length,0);
  assert.equal(g.owner,null);
  assert(F.gibs.includes(g));
  assert.equal(hp,a.hp,'self damage');
  assert.equal(e.player.hp,before);
  assert.equal(ignore.maxHp,ignore.hp,'contact behind the shooter');
  const order=id===2?[next,tail]:[hit,next];
  const n=heavy&&id!==1?2:1;
  assert.deepEqual(registered.map(x=>x.id),order.slice(0,n).map(z=>z.uid),
    'order at '+[hz,dir,kind,id]);
  if(id!==1){
    assert(order[0].exposedTimer>0&&order[0].stagger>0);
    assert.equal(order[0].hp,order[0].maxHp-(heavy?55:36));
    if(n===2)assert.equal(order[1].hp,order[1].maxHp-39);
  }else assert(hit.armor<hit.maxArmor&&hit.armor>0);
  if(n===1)assert.equal(order[1].hp,order[1].maxHp);
  if(id===2)assert.equal(hit.hp,hit.maxHp);
  assert.equal(new Set(registered.map(x=>x.id)).size,n);
  assert(!F.texts.some(t=>/КАСКА|ЩИТ|БРОНЯ|ДИНЬ/.test(t.text)));
  data.runs++;data.hits+=registered.length;
}
for(const visual of [false,true]){
  if(visual)global.ZDPuppet={visualHeight:z=>z.type==='hound_z'?70:146};
  for(const kind of ['pot','shield'])for(const dir of [-1,1]){
    for(const hz of [20,30,50,60,90,120,165])for(const full of [false,true])
      for(const id of [0,1,2])run(hz,dir,kind,full,id);
    const {a}=arrange(dir,kind,false);
    C.damageZombie(a,80,40,dir,true,{fixedDamage:true},e);
    assert(!G.flying.length,'secondary hits must not recurse');
    const {a:z}=arrange(dir,kind,false);
    C.damageZombie(z,80,40,dir,false,{id:'ak47'},e);
    G.update(e,.25);
    assert.equal(G.flying.length,1);
    C.reset();
    assert.equal(G.flying.length,0);
    data.cleanup++;
  }
}
console.log('PASS flying helmets and riot shields',data);