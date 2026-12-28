'use strict';
// A fresh load and an in-game retry recover the same physical set pieces.
// Drive progress through the public systems; inject contact only for setup.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,tick,results}=require('./scenario.cjs');
const q=PropsSystem,wins={};
function enter(m){
  e.stopMission();
  s.resetAll();
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const prev of missions){
    if(prev.missionId===m.missionId)break;
    s.state.clearedPins[prev.missionId]=true;
  }
  s.state.journey={id:m.missionId,atSite:true,arrived:true};
  e.setViewport(1138,528,true);
  e.startMission(Journey.options());
}
function steps(m){
  const a=e.journey.push;
  if(a)return a.dark?a.nodes.length-1:a.carts.length;
  if(m.type==='reach')return e.route.posts.posts.length;
  if(m.type==='convoy')return 1;
  if(m.type==='bio_retrieval'||m.type==='purge_nests')return m.target-1;
  return 0;
}
function setPoint(n,m){
  const t=e.journey,p=e.player,a=t.push;
  const type=m.type;
  if(type==='reach'){
    const line=e.route.posts,b=line.posts[n-1];
    b.count=b.total;b.openedAt=e.time;line.index=n;
    p.x=b.x+43;
  }else if(type==='convoy'){
    const v=e.convoyVan;
    v.hp-=123;v.x=380+(v.targetX-380)*.531;p.x=v.x;
  }else if(type==='bio_retrieval'){
    q.bioCasesCollected=n;p.x=q.bioCases[n-1].drop;
  }else if(type==='purge_nests'){
    const idx=m.target-n;
    q.nests[idx].destroyed=true;
    q.nests[idx].ruptured=idx%2===1;
    e.nestsDestroyed=n;
  }else if(a.dark){
    p.x=a.nodes[n-1].x;
    e.night.lit=Math.min(a.nodes.length,n+2);
    e.night.hits=n%3+1;
  }else p.x=a.carts[n-1].x+250;
  t.wait=false;e.time+=5;e.elapsed+=5;e.kills=7;e.lootCash=114;
  Journey.update(e,1/60);
}
function verify(n,m,base,count){
  const p=e.player,t=e.journey,a=t.push;
  assert.ok(t.wait&&t.way?.n===n);
  assert.equal(e.kills,0);
  assert.equal(s.state.coins,base+n*114);
  assert.equal(s.state.totalKills,count+n*7);
  assert.equal(t.fieldKills,n*7);
  assert.equal(s.state.journey.way.seconds,n*5);
  assert.ok(p.x>e.worldLeft+67&&p.x<e.worldWidth-67);
  assert.equal(results.length,0);
  if(m.type==='reach'){
    const line=e.route.posts;
    assert.equal(line.index,n);
    assert.ok(line.posts.slice(0,n).every(b=>b.openedAt!=null&&b.count===b.total));
    assert.ok(p.x>line.posts[n-1].x);
  }else if(m.type==='convoy'){
    assert.equal(e.convoyVan.maxHp-e.convoyVan.hp,123);
    assert.ok(p.x>e.convoyVan.x);
  }else if(m.type==='bio_retrieval'){
    assert.equal(q.bioCasesCollected,n);
    assert.equal(q.bioDropZoneX,q.bioCases[n].drop);
    assert.equal(p.x,q.bioCases[n-1].drop);
    assert.ok(q.bioCases[n].unlocked&&!q.bioCases[n].collected);
    assert.ok(q.bioCases.slice(0,n).every(b=>b.collected));
  }else if(m.type==='purge_nests'){
    assert.equal(e.nestsDestroyed,n);
    assert.ok(e.nests.slice(-n).every(a=>a.destroyed&&a.ruptured===!!(a.id%2)));
  }else if(a.dark){
    assert.equal(a.index,n);
    assert.ok(a.nodes.slice(0,n).every(b=>b.lit!=null));
    assert.ok(a.nodes[n].lit==null);
    assert.equal(a.lastLit,n);
    assert.equal(e.night.lit,Math.min(a.nodes.length,n+2));
    assert.equal(e.night.hits,n%3+1);
  }else{
    assert(a.carts[n-1].end!=null&&a.furthest>0);
    assert(e.blitz.next>0);
  }
  tick(30);assert.equal(e.time,0);
}
for(const m of missions){
  enter(m);
  const base=s.state.coins,k=s.state.totalKills;
  const count=steps(m);
  for(let n=1;n<=count;n++){
    setPoint(n,m);
    const fresh=JSON.parse(JSON.stringify(s.state));
    assert.equal(fresh.journey.way.n,n);
    assert.equal(Journey.further({...fresh.journey,way:null},fresh.journey).way.n,n);
    Journey.fall(e);tick(120);
    verify(n,m,base,k);
    e.stopMission();s._mergeLoaded(fresh);
    e.startMission(Journey.options());
    verify(n,m,base,k);
    wins[m.type]=(wins[m.type]||0)+1;
  }
  if(count){
    e.keys.ArrowRight=true;
    tick(23);assert.ok(e.time>0);
    assert.equal(s.state.journey.way.n,count);
    e.endMission(true);
    assert.equal(s.state.journey.way,null);
    assert.equal(e.journey.lastField.kills,count*7);
  }
}
assert.equal(Waypoints.valid({n:2.5}),null);
assert.equal(Waypoints.valid({n:710}),null);
assert.equal(Waypoints.valid({n:1,spare:5}).spare,0);
assert.equal(Waypoints.valid({n:1,cells:4}).cells,0);
console.log(wins,Object.values(wins).reduce((a,b)=>a+b));

// Reload a genuine in-world change in the opening chapter. The player
// cannot collect the drum bounty or trigger its explosion a second time.
for(const [mobile,hz] of [[true,30],[false,60],[true,120],[false,20]]){
  enter(missions[0]);
  const t=e.journey,p=e.player,a=e.shore;
  e.touchVisible=mobile;
  assert(!t.way);
  const x=a.start+a.path.drum;
  a.beat='wreck';a.phase='advance';a.focusKills=2;a.barrelKills=4;
  a.blast={t:e.time,x};
  p.hp=72;p.x=x+54;p.mags.pistol=5;
  e.kills=7;e.lootCash=83;e.lootGems=1;
  const before=JSON.parse(JSON.stringify(s.state));
  Waypoints.update(e,t);
  assert(!t.way);
  p.x=x+65;
  Waypoints.update(e,t);
  assert.equal(t.way.n,1);
  assert.equal(t.fieldKills,7);
  const earned=JSON.parse(JSON.stringify(s.state));
  assert.equal(earned.coins,before.coins+83);
  assert.equal(earned.gems,before.gems+1);
  assert.equal(earned.totalKills,before.totalKills+7);
  assert.equal(earned.journey.way.pierBlast,4);
  for(let i=0;i<2;i++){
    e.stopMission();
    s._mergeLoaded(JSON.parse(JSON.stringify(s.state)));
    const cover=Journey.cover(true);
    assert.equal(cover.action,'Продолжить путь');
    e.startMission(Journey.options());
    assert.equal(e.shore.beat,'wreck');
    assert(e.shore.blast.t<0);
    assert.equal(e.player.x,x+62);
    assert.equal(e.player.hp,72);
    assert.equal(e.player.mags.pistol,5);
    assert.equal(e.shore.barrelKills,4);
    assert.equal(e.shore.focusKills,2);
    assert(e.journey.wait);
    const now=e.time;
    tick(hz,1/hz);
    assert.equal(e.time,now);
    Waypoints.update(e,e.journey);
    assert.equal(s.state.coins,earned.coins);
    assert.equal(s.state.gems,earned.gems);
    assert.equal(s.state.totalKills,earned.totalKills);
  }
  if(mobile)e.touchState.right=true;else e.keys.ArrowRight=true;
  tick(Math.ceil(1.48*hz),1/hz);
  assert.equal(e.shore.beat,'crossfire');
  assert(e.zombies.some(z=>z.rear));
  assert(!e.shore.drum);
  assert.equal(e.kills,0);
  assert.equal(s.state.coins,earned.coins);
}
console.log('Pier checkpoint, clean reloads, preserved rewards and rear attack OK');
