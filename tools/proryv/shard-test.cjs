const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const assert=require('node:assert/strict');
let count=0;
for(const gun of Object.keys(F.guns))for(const rank of [1,2,4,5]){
 const p=F.create(91);p.guns[gun]={...p.guns.pistol,model:gun};p.held=gun;
 p.mods={frost:F.charges[rank-1],echo:F.charges[rank-1]};
 p.active=['echo'];const cfg=F.config(p);p.active.push('frost');const pair=F.config(p);
 for(const size of [1,2,3])for(const armor of [0,263]){
  const baseline=D.drill(cfg,size,armor,30),combined=D.drill(pair,size,armor,30);
  assert(combined>baseline,JSON.stringify({gun,size,armor,rank,baseline,combined}));count++;
 }
 const s=D.create(p),z=s.zombies[0];
 s.groups=[];s.zombies=[z];z.x=201;z.hp=z.def.hp=1e7;z.cool=1e7;z.def.range=197;z.rise=z.enter=0;
 for(let i=0;i<500&&!s.hits.shard;i++)D.tick(s);
 assert(s.hits.shard>0);assert.equal(s.special.shard,1);
 assert(s.events.some(e=>e.type==='shard'&&e.focused));
 assert.equal(s.hits.shard,Math.round(s.cfg.hit*(.4+.085*rank)));
 assert(z.slow>0);
}
console.log(count,'isolated and grouped comparisons, plus 24 real first impacts');
