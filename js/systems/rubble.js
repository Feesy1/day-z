// A late tank tears a section of curb loose. The marker freezes before
// release, so a player walking out of the landing zone can bait the impact.
// The slab is a real target for the same bullets that hit the thrower.
(function(global){
  'use strict';
  const {min,max,abs,round,sign}=Math;
  const emit=(key,p)=>global.EventBus.emit('rubble:'+key,p);
  const raise=.72;
  function ready(e,z,d){
    const t=e.journey,p=e.player;
    return t&&!t.wait&&!t.returning&&(t.patrol||e.dayConfig.day>=14)&&
      e.time>=(t.nextSlab||0)&&!e.atExit&&!e.shore&&!e._finish&&
      !t.circuit?.live&&!t.roof&&!t.ferry&&p.hp>p.maxHp*.43&&t.pressure<.62&&
      !z.spentSlab&&!z.isHuntTarget&&!z.isMiniBoss&&!z.armLost&&!z.legCrippled&&
      !z.rockWindup&&!z.slamWindup&&!(z.attackAnim>0)&&!(z.freezeTimer>0)&&
      d>=298&&d<729&&abs(z.x-(e.cameraX+e.viewWidth/2))<e.viewWidth/2-36;
  }
  function act(e,z,dt,canStart,dist){
    const t=e.journey,p=e.player;
    let a=z.castSlab;
    if(!a){
      if(!canStart||!ready(e,z,dist))return false;
      const dir=sign(p.x-z.x)||z.facing;
      a=z.castSlab={age:0,start:e.time,dir,targetX:p.x,span:raise};
      z.spentSlab=true;
      t.thrower=z;
      t.nextSlab=e.time+(t.patrol?8.7:e.dayConfig.day<21?17:11.5);
      z._skillCd=5.8;
      global.VfxSystem.spawnDust(z.x+dir*44,z.y,dir*68,6);
      emit('lift',z);
    }
    if(z.armLost||z.legCrippled||e.atExit||e._finish||e.time-a.start>1.46){
      z.castSlab=null;
      return false;
    }
    z.facing=a.dir;z._isMoving=false;
    z.attackTimer=max(.49,z.attackTimer);
    a.age+=dt;
    // Show the cast direction before committing. A last-second change of
    // direction cannot drag the marker along or reverse the throwing arm.
    if(a.age<raise*.63&&(p.x-z.x)*a.dir>110)a.targetX=p.x;
    if(a.age<raise)return true;
    z.castSlab=null;
    z.slabRelease=e.time;
    const markerX=z.x+a.dir*53,rest=z.height*.75;
    const castFrom=global.DayZBattle?.release(z,'slab');
    const originX=castFrom?.x??markerX,base=castFrom?e.groundY-castFrom.y:rest;
    const span=.77+min(.16,abs(a.targetX-markerX)/3720);
    // A lower release must not shorten the dodge window or lower the apex.
    // For a parabola the distances from the peak scale with time squared.
    const peak=rest+max(0,324-rest+19)**2/(4*324);
    const arc=castFrom?(Math.sqrt(max(0,peak-base))+Math.sqrt(peak-19))**2:324;
    const rock={slab:true,radius:28,rot:0,life:span,span,arc,
      originX,x:originX,y:e.groundY-base,base,targetX:a.targetX,groundY:e.groundY,
      vx:(a.targetX-originX)/span,vy:0,damage:round(z.damage*.92),hp:1,maxHp:1};
    global.CombatSystem.enemyProjectiles.push(rock);
    global.EventBus.emit('enemy:attack',{type:'tank'});
    emit('cast',rock);
    return true;
  }
  function impact(e,a,dir,weight){
    const heavy=a.type==='tank'||a.armor>0;
    const damage=round((e.dayConfig.hpScale||1)*weight);
    global.CombatSystem.damageZombie(a,damage,0,dir,true,{fixedDamage:true,isDomino:true},e);
    if(!a._dead){
      a.jumpVz=max(a.jumpVz||0,heavy?83:176);
      a.stagger=max(a.stagger||0,heavy?.45:.64);
      a.exposedTimer=max(a.exposedTimer||0,.79);
      a.vx=dir*(heavy?278:496);
      a.attackTimer=max(a.attackTimer||0,.48);
    }
    emit('hit',a);
  }
  const eligible=z=>!z._dead&&z.hp>0&&!z.isBoss&&!z.isMiniBoss&&!z.isHuntTarget&&!z.wire&&!z.railJump&&!z.ride;
  function split(e,b,amount){
    if(!b.slab||b.vanished||!b.hp||amount<=0||e.ended||e._finish)return;
    const dir=sign(b.x-e.player.x)||e.player.facing;
    b.hp=0;b.vanished=true;
    const victims=new Set();
    for(let i=-1;i<=1;i++){
      global.CombatSystem.enemyProjectiles.push({
        gravel:true,x:b.x,y:b.y,groundY:e.groundY,vx:dir*(1080-86*i),vy:-82+i*147,
        rot:b.rot+i*2.7,radius:i===0?17:12,life:.74,rank:i,victims
      });
    }
    const fx=global.VfxSystem;
    fx.spawnBurst(b.x,b.y,'#ffb543',9,true);
    fx.addHitStar(b.x,b.y,41,'#ffe9b7');
    fx.spawnRing(b.x,b.y,46,'#ffc460');
    e.hitstop=max(e.hitstop,.052);
    e.addShake(4,.13);
    emit('split',b);
  }
  function chip(e,b,dt){
    const dir=sign(b.vx),from=b.x,old=b.y;
    b.life-=dt;b.rot+=dir*dt*(16+3*b.rank);
    b.x+=b.vx*dt;b.y+=dt*(b.vy+dt*431);b.vy+=dt*862;
    const end=(b.x-from)*dir;
    let victim=null,first=Infinity;
    for(const z of e.zombies){
      if(!eligible(z)||b.victims.has(z))continue;
      const edge=(z.x-from)*dir,margin=z.width*.21+b.radius;
      if(edge < -margin||edge>end+margin||edge>=first)continue;
      const u=max(0,min(1,edge/max(.001,end)));
      const y=old+(b.y-old)*u,foot=z.y-(z.jumpZ||0);
      if(y<foot-z.height-b.radius||y>foot+1)continue;
      victim=z;first=edge;
    }
    if(victim){
      b.victims.add(victim);
      impact(e,victim,dir,b.rank?86:135);
      global.VfxSystem.spawnBurst(victim.x,b.y,'#ffbd73',4,true);
      return true;
    }
    if(b.life<=0||b.y>=e.groundY-3){
      global.VfxSystem.spawnDust(b.x,e.groundY,b.vx*.12,3);
      return true;
    }
    return false;
  }
  function fly(e,b,dt){
    if(b.gravel)return chip(e,b,dt);
    const p=e.player,old=b.y;
    b.life=max(0,b.life-dt);
    const f=1-b.life/b.span;
    b.x=b.originX+(b.targetX-b.originX)*f;
    b.y=e.groundY-19-(b.base-19)*(1-f)-(b.arc||324)*f*(1-f);
    b.vy=(b.y-old)/max(.001,dt);
    b.rot+=sign(b.vx)*dt*11;
    if(f<1)return false;
    const fx=global.VfxSystem;
    fx.spawnDust(b.x,e.groundY,b.vx*.16,15);
    fx.spawnBurst(b.x,b.y,'#c7ab8c',9,true);
    fx.spawnRing(b.x,e.groundY-10,81,'#ffa94e');
    e.addShake(5.3,.16);
    if(abs(p.x-b.x)<=78&&p.hp>0&&!(p.dashTimer>0||p.invuln>0)){
      global.PlayerSystem.damagePlayer(b.damage,e,b.originX);
      if(!p.inMech&&p.hp>0)global.Duel.shove(e,b,sign(b.vx)||1,59);
    }
    // A dodge can turn this into a hit on the pursuers. Work on a snapshot
    // because a barrel carrier can remove its neighbours on death.
    for(const z of e.zombies.slice()){
      if(e.ended||e._finish)break;
      if(eligible(z)&&abs(z.x-b.x)<=96&&!(z.jumpZ>54))
        impact(e,z,sign(z.x-b.x)||1,128);
    }
    emit('land',b);
    return true;
  }
  global.Rubble={act,fly,split};
})(window);
