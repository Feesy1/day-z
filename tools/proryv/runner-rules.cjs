const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{DayRoad:R}=require('./route'),{Breakthrough:D}=require('./fight');
const clone=p=>JSON.parse(JSON.stringify(p)),same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const n=[-1,0,45,79,80,170];
let grants=0,misses=0,tracks=0,roles=0,timing=0;
for(let w=1;w<=179;w++){
 const info=R.location(w);
 assert(!R.courier(info,true));
 if(!R.courier(info,false)){assert(w!==4&&w%10!==9);continue;}
 tracks++;
 assert(!info.isBoss);assert(R.modelList(info,false).includes('runner'));
 for(let react of n){
   const book=F.create(w*925);
   book.wave=w;book.record=w-1;book.draws=12;book.xp=F.threshold(w+7);
   book.mods={ram:3,fuse:3,echo:7};
   book.active=['ram','fuse'];
   book.held='ak47';book.guns.ak47=F.make(book,'gun','ak47',3,'',w+5);
   if(w>5)book.other={role:'boss',held:'pistol',active:['echo']};
   const s=D.create(book);
   const get=(type,kind)=>s.events.find(e=>e.type===type&&(!kind||e.kind===kind));
   while(s.phase==='battle'&&s.tick<5000)D.tick(s);
   assert.equal(s.phase,'walk');assert(s.chase&&get('won')&&get('chase'));
   const hp=s.p.hp,shots=s.shots,kills=book.kills,seed=book.seed,draws=book.draws;
   const pending=clone(book.queue);
   let prize=null,elapsed=0;
   while(s.phase==='walk'&&elapsed<205){
     D.tick(s,react===-1?-1:elapsed>=react?1:0);elapsed++;
     if(s.phase==='walk'){assert.equal(s.p.hp,hp);assert.equal(book.kills,kills);assert.equal(s.shots,shots);}
     const evt=get('loot','courier');
     if(evt){
       assert(!prize);prize=evt.item;
       assert(prize.slot!=='gun'&&prize.rare>=2);
       assert.equal(prize.mod,F.counterFor(book));assert.equal(prize.counter,1);
       assert.equal(s.chase.state,'caught');assert(get('boot'));
       assert(s.p.swing.landed&&s.tick===s.p.swing.tick+8);
       const gap=s.chase.z.x-s.p.x;assert(gap>=94&&gap<=105);
       assert.equal(book.queue[0].id,prize.id);
       const reload=F.normalize(clone(book));
       assert.equal(reload.wave,w+1);assert.equal(reload.queue[0].from,'courier');
       const fresh=D.create(reload);
       assert(fresh.boss&&!fresh.chase);assert.equal(reload.queue[0].id,prize.id);
       const chosen=D.change(s,'extract',prize.id);
       assert(chosen&&!D.change(s,'extract',prize.id));grants++;
       if(w>5){
         assert.equal(chosen.r.reward.role,'boss');roles++;
         same(book.active,['ram','fuse']);
       }
     }
   }
   assert(s.phase==='battle'&&s.boss&&!s.chase);assert.equal(s.info.wave,w+1);
   assert.equal(book.seed,seed);assert.equal(book.draws,draws);
   if(react>=0&&react<=79){
     assert(prize);if(w>5)assert(book.active.includes(prize.mod));
     assert(elapsed>=111&&elapsed<=161);
     if(react===79)timing++;
   }else{
     assert(!prize);same(pending,book.queue);assert.equal(elapsed,111);misses++;
   }
 }
}
const p=F.create();p.wave=10;p.record=9;p.draws=34;
for(let i=0;i<8;i++)p.queue.push(F.make(p,'gun','pistol',1));
const old=p.queue[0].id;
const a=F.award(p,'courier');
assert(a.item.counter);assert.equal(p.queue.length,8);assert.equal(p.queue[1].id,old);
for(const k of F.traitKeys)p.mods[k]=24;
const b=F.award(p,'courier').item;assert(!b.counter&&!b.mod);
assert.equal(p.draws,34);
console.log('PASS intercept',{tracks,grants,misses,roles,timing});
