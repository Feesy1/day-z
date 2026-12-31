// An officer brings one field weapon to a hunt. It is an actual target
// on the street. Its fuse, projectile and warning use the same clock.
// Regular mini-bosses and endless patrols retain their original attacks.
(function(global){
  'use strict';
  const min=Math.min,max=Math.max,abs=Math.abs;
  const live=z=>z&&!z._dead&&z.hp>0;
  const event=(id,d)=>global.EventBus.emit('hunt:'+id,d);
  const tone={serum:'#b7f96b',anchor:'#ffaf43',beacon:'#ff6a45'};
  const byType={plague_doc:'serum',executioner:'anchor',commando_z:'beacon'};
  // The field weapon follows the patrol order. Each officer chooses a
  // side of the player's current position once. Walking never moves a mark.
  const patterns={
    4: [[183,'walker'],[219,'scientist']],
    6: [[119],[-139]],
    8: [[97,1],[142,2]],
    14:[[124,2],[-84],[141,3]],
    17:[[85],[209,'runner'],[-155]],
    20:[[194,'scientist'],[109,2],[182,'runner',-165]],
    25:[[128,3],[-111],[88,2]],
    29:[[-118],[124,3],[171,'runner',-158],[80]]
  };
  function prepare(e,z,index){
    const row=patterns[e.dayConfig.day]?.[index];
    if(!row)return;
    const kind=byType[z.type];
    z.ambush={kind,row,index,stage:'approach'};
    z.eliteCd=1.1;
    // Keep the escorts alongside the officer during the off-screen run.
    z.approach=1.68;
    if(z.cell){
      z.cell.approach=z.approach;
      const reserve=Math.round((e.dayConfig.day<=6?110:57)*e.dayConfig.hpScale);
      z.cell.maxHp+=reserve;z.cell.hp+=reserve;
    }
  }
  function advance(e,z){
    z.approach=1;
    if(z.cell)z.cell.approach=1;
    const a=z.ambush;
    a.stage='wind';
    a.at=e.time;
    a.dir=Math.sign(e.player.x-z.x)||z.facing;
    a.player=e.player.x;
    a.wind=a.kind==='anchor'?.39:.35;
    z.strikePending=false;z.attackAnim=0;
    z.facing=a.dir;z.eliteState=a.kind;
    event('deploy',z);
  }
  // Socket for the original reserve sprites when the new atlas is offline.
  // The device travels above a 35-unit pedestal at the destination.
  function palm(z){
    const scale=(z.height||278)*.0108;
    const reach=36.8,rise=38.4;
    return {reach,rise,x:reach*scale,h:rise*scale-35};
  }
  function send(e,z,a,offset,other){
    const kind=a.kind,dir=a.dir;
    // Resolve the release at the animation cue even when simulation
    // and rendering have different frame rates. Keep the mark and fuse.
    const release=global.DayZBattle?.release(z,kind);
    const hand=release?{x:release.forward*release.k,h:e.groundY-release.y-35}:palm(z);
    const x0=z.x+dir*hand.x;
    const x=max((e.worldLeft||0)+68,min(e.worldWidth-68,a.player-dir*offset));
    const duration=kind==='anchor'?.395:other?.84:.535;
    const fuse=kind==='serum'?1.66:kind==='beacon'?(e.dayConfig.day===8?1.83:1.35):offset<0?.65:.91;
    // Three deliberate service-pistol shots can stop the first winch.
    // Later weak points grow more slowly than the officers carrying them.
    const hp=Math.round((kind==='beacon'?64:kind==='anchor'?68:77)*
      min(2.62,e.dayConfig.hpScale));
    const d={huntDevice:true,kind,owner:z,dir,x0,h:hand.h,
      x:x0,y:e.groundY,tx:x,start:e.time,land:e.time+duration,duration,
      other,tag:a.row[1],phase:'toss',hp:0,maxHp:hp,until:e.time+duration+fuse,fuse};
    global.CombatSystem.devices.push(d);
    if(!other)a.device=d;
  }
  function deploy(e,z,a){
    a.stage='recover';
    // A hand throw must not also flash the injector or the mortar.
    z.eliteState=null;
    send(e,z,a,a.row[0],false);
    if(a.row[2])send(e,z,a,a.row[2],true);
    z.eliteCd=a.kind==='beacon'?2.7:1.75;
    z.attackTimer=.62;
  }
  function resume(e,z){
    const a=z.ambush;
    if(a)a.stage='done';
    z.eliteState=null;
    z.attackAnim=0;
    z.attackTimer=max(.49,z.attackTimer);
    z.eliteCd=max(1.38,z.eliteCd);
  }
  function finishCable(e,d,jam){
    const z=d.owner;
    if(d.phase==='spent')return;
    d.hp=0;d.phase='spent';d.end=e.time;
    if(!live(z))return;
    resume(e,z);
    if(jam){
      z.sawStuckTimer=1.8;
      z.exposedTimer=max(.86,z.exposedTimer||0);
      z.jammedAt=e.time;
      global.VfxSystem.spawnDust(z.x+z.facing*45,z.y,0,9);
    }
    event('stop',{x:z.x,jam});
  }

  // A winch pulls the saw along a fixed section of road. The cable can
  // snap mid-pull. A miss drives the saw into the deck and exposes him.
  function haul(e,d,dt,slow){
    const z=d.owner;
    const q=d.sign;
    const prev=z.x;
    const left=max(0,(d.tx-prev)*q);
    const speed=(e.dayConfig.day<10?784:914)*min(1.12,slow);
    z.x+=q*min(speed*dt,left);
    z.animTime+=dt*2.9;
    z._isMoving=true;
    z.facing=q;
    const p=e.player;
    const a=prev+q*3,b=z.x+q*97;
    global.Crowd.sweep(e,z,a,b,q,147,d.strike);
    if(!d.caught&&p.x>=min(a,b)-33&&p.x<=max(a,b)+33&&!(p.dashTimer>0||p.invuln>0)){
      global.PlayerSystem.damagePlayer(Math.round(z.damage*1.17),e,z.x);
      d.caught=true;
      global.VfxSystem.spawnBurst(p.x,p.y-94,'#ffb25a',9,true);
    }
    if(left<=speed*dt+.001)finishCable(e,d,!d.caught);
  }
  function step(e,z,dt,slow,visible){
    const a=z.ambush;
    if(!a||a.stage==='done')return false;
    if(a.stage==='approach'){
      const room=min(z.x-e.cameraX,e.cameraX+e.viewWidth-z.x);
      if(visible&&room>109&&abs(e.player.x-z.x)<min(660,e.viewWidth*.58))advance(e,z);
      else{
        // During the run-up he can always be hit. Keep his standard
        // special off cooldown until the field weapon has been deployed.
        z.eliteCd=max(z.eliteCd,.18);
        return false;
      }
    }
    if(a.stage==='wind'){
      z.facing=a.dir;z.eliteState=a.kind;
      if(e.time-a.at>=a.wind)deploy(e,z,a);
      return true;
    }
    const d=a.device;
    if(a.kind!=='anchor'){
      if(e.time-d.start<.155)return true;
      resume(e,z);
      return false;
    }
    if(d.phase==='spent'){resume(e,z);return false;}
    if(d.phase==='pull')haul(e,d,dt,slow);
    return true;
  }
  function patient(e,d){
    const ai=global.EnemySystem;
    const id=d.other?'walker':d.tag;
    const z=ai.spawnZombieAt(d.x,id,e.dayConfig.hpScale*.77,e);
    z.climbAt=e.time;
    z._mutagenBuffTimer=4.2;
    z.attackTimer=.96;
    global.CombatSystem.toxicClouds.push({x:d.x,y:d.y-62,r:93,life:2.35,maxLife:2.35,tickCd:.48});
    event('patient',z);
  }
  // An intact vial grows a new mutant. Shattering one before the seal
  // opens sends the chemical spray into the charging pack instead.
  function spray(e,d){
    const ai=global.EnemySystem,owner=d.owner;
    const fx=global.VfxSystem;
    const foes=ai.zombies.filter(z=>live(z)&&!z.isBoss&&abs(z.x-d.x)<421)
      .sort((a,b)=>abs(a.x-d.x)-abs(b.x-d.x)).slice(0,5);
    d.spray=[];
    for(const z of foes){
      if(!live(z))continue;
      const side=Math.sign(z.x-d.x)||-d.dir;
      d.spray.push({x:z.x,y:-(z.jumpZ||0)-min(126,z.height*.49)});
      z.acidSlow=max(z.acidSlow||0,1.56);
      z._mutagenBuffTimer=0;
      if(!z.isMiniBoss){
        z.vx=side*169;
        z.stagger=max(z.stagger||0,.59);
      }
      const power=Math.round(e.dayConfig.hpScale*(z===owner?134:96));
      global.CombatSystem.damageZombie(z,power,136,side,true,{fixedDamage:true,spitAcid:true},e);
    }
    for(const gas of global.CombatSystem.toxicClouds){
      if(abs(gas.x-d.x)<441)gas.life=min(.08,gas.life);
    }
    fx.spawnBurst(d.x,d.y-43,'#92ff7b',12,true);
  }
  function cut(e,z){
    if(!live(z)||!z.cell)return;
    global.Hunt.disconnect(e,z,'counter');
    event('cut',z);
  }
  function counter(e,d,how){
    if(d.phase!=='armed'&&d.phase!=='pull')return;
    const owner=d.owner;
    d.hp=0;d.broken=e.time;
    d.how=how;
    const fx=global.VfxSystem;
    fx.spawnRing(d.x,d.y-38,94,'#76ffef');
    fx.spawnBurst(d.x,d.y-32,'#92fff3',9,true);
    if(d.kind==='anchor'){
      finishCable(e,d,true);
      cut(e,owner);
    }else if(d.kind==='serum'){
      d.phase='spent';d.end=e.time;
      if(live(owner)&&abs(d.x-(owner.cell?.x??owner.x))<421)cut(e,owner);
      spray(e,d);
    }else{
      d.phase='redirect';
      d.until=e.time+.19;
    }
    event('counter',d);
  }
  function damage(e,d,amount){
    if(!(amount>0)||d.hp<=0)return;
    d.hit=e.time;
    d.hp=max(0,d.hp-amount);
    global.VfxSystem.spawnBurst(d.x,d.y-41,tone[d.kind],4,true);
    if(!d.hp)counter(e,d,'fire');
  }
  function redirectTarget(e,d){
    const z=d.owner;
    if(live(z)){
      // Strike somewhere between commander and carrier while they're
      // still joined. This is a fixed point once the shell leaves the tube.
      return live(z.cell)?z.x*.4+z.cell.x*.6:z.x;
    }
    const next=e.zombies.filter(live).sort((a,b)=>abs(a.x-d.x)-abs(b.x-d.x))[0];
    return next?.x??z.x;
  }
  function mark(d,i){
    return d.tx+(i===0?0:(i===1?145:-146)*d.dir);
  }
  function fire(e,d){
    const c=global.CombatSystem;
    const allied=d.phase==='redirect';
    const target=allied?redirectTarget(e,d):d.tx;
    for(let i=0;i<d.tag;i++){
      const tx=allied?target+(mark(d,i)-d.tx)*.82:mark(d,i);
      const ox=tx-d.dir*(186+i*78)*(allied?1:-1);
      const shell=c.launchMortar(ox,e.groundY-487,tx,e.groundY,.77+i*.19,27,12);
      if(allied)shell.spotter=d.owner;
    }
    if(allied)event('redirect',d);
    d.phase='spent';d.hp=0;d.end=e.time;
    event('blast',d);
  }
  function land(e,s){
    const z=s.spotter;
    if(live(z)&&z.cell&&min(abs(z.cell.x-s.targetX),abs(z.x-s.targetX))<170)cut(e,z);
    global.CombatSystem.triggerExplosion(s.targetX,s.groundY-19,186,Math.round(181*e.dayConfig.hpScale),
      false,'#80edff',{isExplosive:true,isSubmunition:true,fixedDamage:true},e);
  }
  function fly(e,d){
    const u=min(1,max(0,(e.time-d.start)/d.duration));
    d.x=d.x0+(d.tx-d.x0)*u;
    d.rise=d.h*(1-u)+4*(d.kind==='anchor'?22:101)*u*(1-u);
    if(u<1)return;
    d.phase='armed';d.hp=d.maxHp;
    global.VfxSystem.spawnDust(d.x,d.y-2,0,4);
    event('arm',d);
  }
  function update(e){
    const devices=global.CombatSystem.devices;
    for(let i=devices.length-1;i>=0;i--){
      const d=devices[i],z=d.owner;
      if(d.phase==='spent'){
        if(e.time-d.end>.49)devices.splice(i,1);
        continue;
      }
      if(d.kind==='anchor'&&!live(z)){
        finishCable(e,d,false);continue;
      }
      if(d.phase==='toss'){
        fly(e,d);
        if(d.phase==='toss')continue;
      }
      if(d.phase==='redirect'){
        if(e.time>=d.until)fire(e,d);
        continue;
      }
      // Crossing the anchor or antenna offers a way through a wall of
      // shields. Glass canisters require a shot or weapon strike.
      if(d.kind!=='serum'&&global.PlayerSystem.crossedOnDash(e.player,d.x-40,d.x+40)){
        counter(e,d,'dash');continue;
      }
      if(d.phase==='pull'||e.time<d.until)continue;
      if(d.kind==='beacon')fire(e,d);
      else if(d.kind==='serum'){
        patient(e,d);
        d.phase='spent';d.hp=0;d.end=e.time;
      }else{
        d.phase='pull';
        d.strike={rank:0};d.origin=z.x;
        z.eliteState='haul';
        d.sign=Math.sign(d.tx-z.x)||z.facing;
        z.rushAt=e.time;
        event('pull',z);
      }
    }
  }
  function disconnect(e,z){
    const d=z.ambush?.device;
    if(d?.kind==='anchor'&&(d.phase==='pull'||d.phase==='armed')){
      finishCable(e,d,true);
    }
  }
  global.HuntDevices={prepare,update,step,damage,land,mark,disconnect,palm};
})(window);
