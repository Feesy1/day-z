(function(global){
  'use strict';
  // Found gear belongs to the expedition. A paid weapon, its ammunition,
  // the active armoury preset and both currencies are always kept separate.
  const deliveries=[
    [0,'pistol',1], [1,'pistol',2], [2,'uzi',1], [3,'uzi',2],
    [4,'uzi',3], [5,'uzi',4], [6,'ak47',2], [8,'ak47',3],
    [10,'ak47',4], [14,'ak47',5], [19,'mp5',5], [25,'m4laser',5],
    [33,'scar',4], [39,'scar',5], [47,'m249',4], [53,'m249',5]
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(n)?n:0));
  function crate(index){
    for(let i=deliveries.length-1;i>=0;i--)if(index>=deliveries[i][0])return deliveries[i];
    return deliveries[0];
  }
  function rank(e){
    const t=e.journey,i=t.patrol?62:t.post.index;
    const trial=e.dayConfig.trialWeapon;
    const [post,wid,lv]=crate(i);
    // Display and carry the old gun right through the arch. The new
    // magazine, skin and ballistics change together at the actual case.
    if(!t.delivery && t.mode==='road' && i>0 && (post===i||trial)){
      const id=trial&&trial!==wid?trial:wid;
      const level=id===wid?lv:Math.min(5,2+Math.floor(i/17));
      t.delivery={id,level,x:0,opened:null,issued:false,trial:id!==wid};
    }
    const waiting=t.delivery&&!t.delivery.issued;
    const j=waiting&&!t.patrol?i-1:i;
    const [,id,level]=crate(j);
    t.main=id;
    t.levels={pistol:Math.min(5,1+Math.ceil(j*.4)),[id]:level};
    if(trial&&!waiting && trial!==id)t.levels[trial]=Math.min(5,2+Math.floor(i/17));
    return t.levels;
  }
  function place(e,t){
    const box=t.delivery;
    if(!box)return;
    const gap=Math.min(446,Math.round(t.post.length*.285));
    box.x=t.entry+gap;
    for(const drum of e.barrels){
      if(Math.abs(drum.x-box.x)<164)drum.x=box.x+345;
    }
  }
  function collect(e,t){
    const p=e.player,box=t.delivery;
    if(!box||box.issued)return;
    if(p.x>=box.x-231&&box.opened==null)box.opened=e.time;
    if(p.x<box.x-59)return;
    if(p.inMech || p.overdriveTimer>0 || p.meleeStrikePending || p.meleeSecondStrikePending)return;
    box.issued=true;
    box.at=e.time;
    const active=p.activeWeaponId,manual=p.manual;
    const before={...p,mags:{...p.mags}};
    rank(e);
    equip(e,before,null,true);
    const giving=p.activeWeaponId!==active;
    if(giving){
      const id=p.activeWeaponId;
      p.activeWeaponId=active;
      p._backupSlot=null;
      global.WeaponSystem._switchWeapon(e,p.equipped.indexOf(id),id);
      p.fireCooldown=Math.max(.16,p.fireCooldown);
    }
    if(!manual&&p.activeWeaponId===box.id)p.pickupAt=e.time;
    box.equipped=box.id===p.activeWeaponId;
    const fx=global.VfxSystem;
    fx.spawnBurst(box.x,e.groundY-54,'#96fcff',7,true);
    global.EventBus.emit('journey:kit',box);
    e.onHudUpdate?.(true);
  }
  function tune(e,heal=0){
    const p=e.player,t=e.journey;
    const next=global.SaveManager.getHeroStats();
    const day=t.patrol?30:e.dayConfig.day,up=global.SaveManager.state.upgrades;
    // The clinic, grips and boots benefit the walk even without shopping.
    // Bought improvements count first and can never be downgraded.
    next.maxHp+=Math.max(0,Math.min(4,Math.floor((day+1)/6))-(up.hp||0))*30;
    next.reloadMult=Math.min(next.reloadMult,1-Math.min(.24,.08*Math.floor(day/8)));
    next.moveSpeed=Math.max(next.moveSpeed,236+Math.min(40,20*Math.floor(day/9)));
    next.critChance=Math.max(next.critChance,.08+Math.min(.10,.05*Math.floor(day/10)));
    const diff=Math.max(0,next.maxHp-p.maxHp);
    p.stats=next;
    p.maxHp=next.maxHp;p.moveSpeed=next.moveSpeed;
    p.hp=Math.min(p.maxHp,p.hp+diff+Math.ceil(heal*p.maxHp));
    t.heroLevel=next.heroLevel;
  }
  function equip(e,prev,save,collecting=false){
    const t=e.journey,p=e.player,st=global.SaveManager.state;
    const waiting=t.delivery&&!t.delivery.issued;
    const i=t.patrol?62:t.post.index,main=t.main,trial=waiting?null:e.dayConfig.trialWeapon;
    p.trialWeapon=trial;
    if(!i){t.heroLevel=st.heroLevel;return;}
    const stored=prev||save||{};
    const wish=stored.activeWeaponId;
    // A previous field gun may be retained by explicit selection. It
    // remains a loan. An owned, deliberately equipped gun takes priority.
    const keep=stored.manual && wish && wish!==main && wish!==trial && wish!=='pistol';
    const older=keep && !st.ownedWeapons[wish] &&
      deliveries.slice().reverse().find(row=>row[0]<i && row[1]===wish);
    const personal=keep && (older || st.ownedWeapons[wish]);
    if(older)t.levels[wish]=older[2];
    const custom=st.equipped.filter(id=>id!==main && id!=='pistol' && id!==trial);
    if(personal && !custom.includes(wish))custom.unshift(wish);
    if(custom.includes(wish)){custom.splice(custom.indexOf(wish),1);custom.unshift(wish);}
    // Keep an infinite sidearm and the last manual choice. The trial slot
    // can never push both out. A dropped trial goes back in its locker.
    p.equipped=Array.from(new Set([main,trial,'pistol',...custom].filter(Boolean))).slice(0,4);
    const owned=st.lastWeaponId&&st.lastWeaponId!=='pistol'&&p.equipped.includes(st.lastWeaponId);
    let primary=owned?st.lastWeaponId:main;
    if(wish && p.equipped.includes(wish) && (wish!=='pistol'||stored.manual))primary=wish;
    if(!owned && !stored.manual && main!==wish)primary=main;
    if(trial && trial!==main && !waiting && !stored.manual && !owned &&
       (collecting||save?.activeWeaponId===trial))primary=trial;
    p.activeWeaponId=primary;
    p.slotIndex=p.equipped.indexOf(primary);
    p.manual=!!stored.manual&&primary===wish;
    p.trialAmmo={};
    for(const id of p.equipped){
      const ws=global.GameData.getWeaponStats(id);
      let stock=st.ammo[id]||0;
      if(id===main||id===trial||older&&id===wish){
        // A replenished field magazine never consumes purchased reserve.
        const boxes=id===main ? (e.dayConfig.type==='boss'?19:14):
          (id==='sniper'||id==='railgun'||id==='grenadelauncher'?4:2);
        stock=ws.infiniteAmmo?9999:Math.max(ws.magSize*boxes,id===main?235:10);
        if(collecting && id===main && stored.trialAmmo?.[id]!=null)
          stock=Math.max(ws.magSize,stored.trialAmmo[id]);
        if(!prev && stored.atSite && !t.returning && stored.fieldStock?.[id]!=null)
          stock=clamp(stored.fieldStock[id],0,ws.magSize*60);
        p.trialAmmo[id]=stock;
      }
      const mag=stored.mags?.[id];
      p.mags[id]=Math.min(ws.magSize,ws.infiniteAmmo?9999:stock,
        mag!=null && (prev || stored.atSite) ? clamp(mag,0,ws.magSize) : ws.magSize);
    }
    p.eagleHits=clamp(stored.eagleHits,0,2);
    tune(e);
    const hp=prev?.hp??save?.hp;
    if(hp>0)p.hp=Math.min(p.maxHp,Math.ceil(hp+Math.max(0,p.maxHp-(stored.maxHp||p.maxHp))));
    if(!collecting && (prev || !save?.arrived&&!save?.atSite)){
      const part=e.dayConfig.type==='boss'?.37:.22;
      p.hp=Math.max(Math.ceil(p.maxHp*.52),Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*part)));
    }
    if(t.returning&&!collecting){
      p.hp=p.maxHp;
      for(const id of p.equipped)if(id in p.trialAmmo)p.mags[id]=global.GameData.getWeaponStats(id).magSize;
      p.invuln=1.5;
    }
  }
  function snapshot(p){
    return {hp:Math.ceil(p.hp),maxHp:p.maxHp,activeWeaponId:p.activeWeaponId,
      manual:!!p.manual,eagleHits:p.eagleHits||0,mags:{...p.mags},fieldStock:{...p.trialAmmo}};
  }
  function restore(e,ratio=.16){
    const p=e.player;
    const then=p.hp;
    tune(e,ratio);
    const id=p.activeWeaponId,ws=global.GameData.getWeaponStats(id);
    if(p.trialAmmo?.[id]!=null&&!ws.infiniteAmmo)p.trialAmmo[id]+=ws.magSize*3;
    return p.hp-then;
  }
  global.TrailKit={rank,tune,equip,restore,snapshot,crate,place,collect};
})(window);
