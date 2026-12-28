// Near the end of a reserve, a short run of kills can turn up a few
// rounds in the field. The ammunition belongs to the gun it fell for.
// A borrowed weapon never receives rounds in a permanent inventory.
(function(global){
  'use strict';
  function offer(eng,z,counter=false){
    if(eng.mode!=='campaign' || eng.shore || eng._finish || eng.ended)return;
    const p=eng.player;
    if(!p || p.inMech || p.overdriveTimer>0)return;
    const id=p.equipped?.[p._backupSlot]||p.activeWeaponId;
    const base=global.GameData.WEAPON_MAP[id];
    if(!base || base.infiniteAmmo || !p.equipped.includes(id))return;
    const q=global.WeaponSystem,amount=q._getReserve(p,id,base);
    if(amount>Math.max(base.magSize*2,base.fireRate*10))return;
    const distance=Math.abs(p.x-z.x);
    const st=p.salvage||(p.salvage={points:0,next:0});
    // A close kill counts twice. Breaking a boss attack or dropping an
    // officer earns the packet immediately. No piles from a single blast.
    st.points+=counter||z.isMiniBoss ? 10 : distance<220 ? 2 : 1;
    if(st.points<(amount?9:4) || eng.time<st.next)return;
    if(global.CombatSystem.pickups.some(it=>it.type==='ammo'&&it.wid===id))return;
    if(distance>595&&!counter)return;
    st.points=0;
    st.next=eng.time+(amount?8:5.5);
    const w=global.GameData.getWeaponStats(id);
    const rounds=Math.ceil(Math.max(w.magSize*.42,w.fireRate*2.35));
    const dx=Math.sign(p.x-z.x)*Math.max(0,Math.min(distance-62,counter?475:305));
    const h=Math.min(122,Math.max(61,(z.height||165)*.47));
    global.CombatSystem.pickups.push({type:'ammo',wid:id,value:rounds,
      x:z.x,y:eng.groundY,life:10,age:0,dx,from:z.x,
      height:h,launch:h,lift:counter?55:33,turn:Math.sign(dx)||1});
  }
  function flight(it,dt){
    if(!Number.isFinite(it.age)||it.age>=.48)return false;
    it.age+=dt;
    const a=it.age;
    const u=Math.min(1,a/.36);
    it.x=it.from+it.dx*u;
    it.height=u<1 ? (1-u)*(it.launch+4*u*it.lift) :
      8*Math.sin(Math.PI*Math.min(1,(a-.36)/.12));
    return true;
  }
  function collect(eng,it){
    const p=eng.player,db=global.GameData;
    // Older generic supplies are not tagged with a weapon or flight path.
    // Always use the appropriate stock, including a borrowed weapon.
    let id=it.wid;
    if(id==null){
      const current=p.equipped[p._backupSlot]||p.activeWeaponId;
      id=!db.WEAPON_MAP[current]?.infiniteAmmo?current:p.equipped.find(w=>!db.WEAPON_MAP[w]?.infiniteAmmo);
      if(!id){eng.lootCash+=15;return;}
    }
    if(!db.WEAPON_MAP[id]||db.WEAPON_MAP[id].infiniteAmmo||!p.equipped.includes(id))return;
    const w=db.getWeaponStats(id);
    const value=Number.isFinite(it.value)?Math.max(0,Math.floor(it.value)):
      Math.max(w.magSize,Math.round(w.ammoPackSize*.45));
    if(value===0)return;
    const reserve=global.WeaponSystem._ammoPool(p,id);
    reserve[id]=(reserve[id]||0)+value;
    // The magazine being reloaded is owned by the reload timeline.
    // A stowed, empty gun gets the packet already seated.
    if(!p.mags[id] && id!==p.activeWeaponId)p.mags[id]=Math.min(value,w.magSize);
    p.fieldGain={id,amount:value,until:eng.time+1.12};
    global.VfxSystem.spawnBurst(it.x??p.x,eng.groundY-13,'#c7fa7a',5,true);
    global.EventBus.emit('field:ammo',{id,rounds:value});
    if(eng.onHudUpdate)eng.onHudUpdate(false);
  }
  global.FieldAmmo={offer,flight,collect};
})(window);