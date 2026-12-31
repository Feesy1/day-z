const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
let shots=0,regressed=0,first=null;
for(const gun of F.gunKeys){
 const p=F.create();p.held=gun;p.guns[gun]=F.make(p,'gun',gun,3);
 const cfg=F.config(p);
 for(const field of [true,false]){
  for(let pierce=0;pierce<=7;pierce++){
   cfg.traits={pierce};
   const ratio=pierce?1.7+.17*pierce:gun==='deagle'?1.04:field?.58:.105;
   for(const strength of [24,47,105,168,265,321]){
    const plate=Math.round(strength*ratio);
    let last=0;
    for(let n=strength-6;n<=strength+6;n++){
     cfg.hit=n;
     const got=D.drill(cfg,1,plate,9/60,field);
     if(got<last){regressed++;if(!first)first={gun,field,pierce,plate,n,last,got};}
     shots++;last=got;
    }
   }
  }
  for(const strength of [37,105,400]){
   cfg.hit=strength;
   for(let rank=1;rank<=7;rank++){
    const plate=Math.round(strength*(1.7+.17*rank));
    let last=0;
    for(let n=0;n<=7;n++){
     cfg.traits={pierce:n};
     const got=D.drill(cfg,1,plate,9/60,field);
     if(got<last){regressed++;if(!first)first={gun,field,strength,plate,n,last,got};}
     shots++;last=got;
    }
   }
  }
 }
}
console.log('Armour thresholds · six guns, road and boss plates',{shots,regressed,first});
assert.equal(regressed,0);
