// The first two marks come from the relay. The player supplies the last one
// and always gets that category. More matching marks strengthen the delivery.
// No draws from the enemy, item or pity sequences. Nothing is paid to retry.
(function(root){
  'use strict';
  const F=root.DayForge||require('./items').DayForge;
  const kinds=['gun','kit','trait'];
  const {min,max,floor}=Math;
  const available=p=>max(0,F.calls(p)-p.relayed);
  function nextWave(p){return 3+5*F.calls(p);}
  function marks(p,n=p.relayed+1){
    if(n===1)return ['gun','kit'];
    if(n===2)return ['kit','kit'];
    // A shuffled nine-call deck contains each ordered pair. All categories
    // get a guaranteed triple opportunity once and a double four times.
    let serial=n-3,seed=((p.radioSeed>>>0)^Math.imul(1+floor(serial/9),0x51f15e37))>>>0;
    const deck=[0,1,2,3,4,5,6,7,8];
    for(let i=8;i>0;i--){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const j=floor((seed/4294967296)*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    const at=deck[serial%9];
    return [kinds[floor(at/3)],kinds[at%3]];
  }
  function natural(p,kind){
    if(!kinds.includes(kind))return 0;
    const a=marks(p);
    return 1+Number(a[0]===kind)+Number(a[1]===kind);
  }
  function grade(p,kind){
    const base=natural(p,kind);
    return base&&p.boosts?min(3,base+1):base;
  }
  function need(p){
    return F.counterFor(F.trophy(p.wave));
  }
  function targets(p){
    const missing=k=>F.linkWith(k)&&!p.mods[F.linkWith(k)]?F.linkWith(k):'';
    const counter=need(p);
    const known=F.traitKeys.filter(k=>p.mods[k]);
    const pool=F.traitKeys.slice(0,min(F.traitKeys.length,4+floor(p.wave/2)));
    return [...new Set([!p.mods[counter]?counter:'', ...p.active.map(missing), ...known.map(missing),
      ...pool.filter(k=>!p.mods[k]),counter,...p.active,...known,...pool])].filter(k=>k&&F.rank(p,k)<5);
  }
  // Prefer empty or out-of-date equipment. When a pack cannot improve this
  // weapon's cycle, save the signal for a slot which changes combat now.
  function kit(p,grade){
    let at='',cost=Infinity;
    for(const slot of ['vest','gloves','boots','pack']){
      const a=p.wear[slot];
      const q=piece(p,slot,grade);
      if(q.after===q.before)continue;
      const waiting=p.queue.filter(b=>b.slot===slot).reduce((r,b)=>max(r,b.level+4*b.rare),0);
      const rating=max(a?a.level+4*a.rare:0,waiting);
      if(rating<cost){at=slot;cost=rating;}
    }
    return at;
  }
  function piece(p,slot,grade){
    const old=F.gear(p,slot);
    const level=max(F.level(p)+grade-1,(old?.level||0)+grade);
    const next=old?{...old}:{id:p.id+1,slot,model:'',mod:''};
    next.level=level;next.rare=max(grade,old?.rare||0);
    // Reforging does not consume, sell or replace a donor. Do not include
    // salvage XP in this preview, even if an old piece is already worn.
    const build=slot==='gun'?{...p,guns:{...p.guns,[p.held]:next}}:{...p,wear:{...p.wear,[slot]:next}};
    const before=F.config(p),after=F.config(build);
    const stat={gun:'rate',vest:'max',gloves:'rate',pack:'cycle',boots:'armor'}[slot];
    return {slot,item:next,old,before:before[stat],after:after[stat],stat};
  }
  function preview(p,kind,target=''){
    if(!available(p)||!kinds.includes(kind))return null;
    const index=p.relayed+1,rare=grade(p,kind);
    const base={index,kind,rare,boosted:rare>natural(p,kind)};
    if(kind!=='trait')return {...base,...piece(p,kind==='kit'?kit(p,rare):'gun',rare)};
    const list=targets(p);
    if(!list.length){
      // A full collection can still use the channel for direct training.
      const level=F.level(p),xp=F.threshold(level+rare)-p.xp;
      return {...base,training:true,xp,before:level,after:level+rare};
    }
    const k=target||list[0];
    if(!list.includes(k))return null;
    const now=p.mods[k]||0,before=F.rank(p,k);
    const gain=min(F.charges[4]-now,max(1,F.charges[before]-now)+rare-1);
    const after=F.rank({mods:{[k]:now+gain}},k);
    const link=F.linkWith(k);
    return {...base,key:k,gain,before,after,link,combo:link&&p.mods[link]?F.pairFor(k)?.title:'',counter:k===need(p)};
  }
  function claim(p,index,kind,target){
    if(index!==p.relayed+1)return null;
    const a=preview(p,kind,target);
    if(!a)return null;
    if(a.training)p.xp+=a.xp;
    else if(a.key){
      p.mods[a.key]=(p.mods[a.key]||0)+a.gain;
      a.role=F.recipient(p,a.key);
      const slots=F.loadSlots(p,a.role);
      if(!slots.includes(a.key)&&slots.length<F.sockets(p))slots.push(a.key);
      a.active=slots.includes(a.key);
    }else{
      if(!a.old)p.id++;
      if(kind==='gun'){p.guns[p.held]=a.item;F.calibrate(p,a.item.level);}
      else p.wear[a.slot]=a.item;
    }
    if(a.boosted)p.boosts--;
    p.relayed++;
    return a;
  }
  // Compare a selected parcel to the same reward with zero matches.
  function basic(p,a){
    if(a.item)return piece(p,a.item.slot,1).after;
    if(a.training)return 1;
    return min(F.charges[4]-(p.mods[a.key]||0),max(1,F.charges[a.before]-(p.mods[a.key]||0)));
  }
  root.ZRadio={basic,available,nextWave,marks,natural,grade,need,targets,preview,claim,kinds};
})(typeof window==='undefined'?module.exports:window);
