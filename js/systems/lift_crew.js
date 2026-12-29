// A survivor on the open road is an offer, never a gate. Go back with
// them to the lift and they can help from the gallery above the next fight.
(function(global){
  'use strict';
  const {min,max,abs,round,exp,sign}=Math;
  const posts=['d3_m2','d6_m0','d8_m0','d10_m1','d13_m1','d16_m1','d20_m1','d24_m0','d26_m0','d30_m0'];
  // The bits in existing saves belong to the rescue locations above.
  // Keep the reunion and the survivor's promise together in that order.
  const log=[
    ['Макар','Makar','d4_m0','Прикрою сверху. Встретимся за тюрьмой.','I’ll cover you. See you past the prison.'],
    ['Майя','Maya','d7_m1','У цистерн найду ещё одну аптечку.','I’ll find another kit by the tanks.'],
    ['Ян','Yan','d9_m0','Сверху видно коллектор. Прикрою и там.','I can see the conduit. I’ll cover you there too.'],
    ['Вера','Vera','d12_m0','Аптечки у меня. Выйду встречать фургон.','I’ve got the kits. I’ll meet the van.'],
    ['Зоя','Zoya','d15_m1','Мост ещё цел. Доберусь с аптечкой.','The bridge still stands. I’ll bring a kit.'],
    ['Глеб','Gleb','d18_m0','Доберись до поезда. Сверху я тебя увижу.','Reach the freight train. I’ll spot you from above.'],
    ['Рита','Rita','d21_m1','Поймала сигнал с трапа. Встретимся там.','Caught a signal at the gangway. I’ll meet you there.'],
    ['Лев','Lev','d24_m1','Над залом колб есть лаз. Прикрою оттуда.','There’s a crawlspace over the vats. I’ll cover you.'],
    ['Ника','Nika','d27_m0','За машиной не угнаться. Срежу к шахте.','Can’t outrun that van. I’ll head for the shaft.'],
    ['Сева','Seva','d30_m1','Вижу оба огня. Под ядро пойдём вместе.','I see both lights. We’ll take the core together.']
  ];
  const medics=new Set([1,3,4,6,8]);
  const nameOf=(i,r)=>log[i][r?0:1];
  function badge(i,r){
    const who=medics.has(i)?(r?'медик':'medic'):(r?'стрелок':'shooter');
    return nameOf(i,r)+' · '+who;
  }
  function reunion(id,bits){
    return log.findIndex((a,i)=>a[2]===id&&(bits&(1<<i)));
  }
  const ru=()=>global.I18n.getLang()==='ru';
  const clamp=x=>max(0,min(1,x));
  const mask=x=>Number.isSafeInteger(x)&&x>0&&x<(1<<posts.length)?x:0;
  const count=x=>posts.filter((_,i)=>x&(1<<i)).length;
  function enter(e,t,mem){
    const i=posts.indexOf(t.post.id);
    if(i<0||t.patrol)return;
    const saved=!!(t.people&(1<<i));
    if(!e.onRoad&&!saved)return;
    const medic=medics.has(i);
    const dock=t.entry+max(742,round(t.post.length*.287));
    const start=dock+min(1150,round(t.post.length*.348));
    const u=t.crew={i,medic,dock,start,saved,
      phase:saved?'safe':'waiting',x:start,dir:-1,blend:0,speed:0,walk:0,duck:0,paused:false,
      lift:saved?1:0,readyAt:null,able:false,volley:0,target:null,
      boxes:medic?2:3,first:true,carX:saved?e.player.x-231:dock,cv:0,carY:0};
    if(saved&&Number.isSafeInteger(mem?.support)){
      u.boxes=min(u.boxes,max(0,mem.support));u.first=u.boxes===2;
    }
    if(t.cache&&abs(t.cache.x-u.start)<319)t.cache.x=min(t.site-218,u.start+453);
    if(saved){u.safeAt=-10;u.x=u.carX;u.dir=1;u.carY=height(e);}
  }
  function hail(e,t,u){
    u.phase='call';u.at=e.time;
    global.EventBus.emit('crew:signal',u);
  }
  function follow(e,t,u){
    u.phase='escort';u.readyAt=e.time;
    const threat=['runner','walker',u.i<2?'walker':u.i<5?'hound_z':'riot'];
    if(u.i>3)threat.push('runner','leaper');
    // Put the first wave outside the current view. An ignored request
    // must not summon a pursuit or delay the next checkpoint.
    global.March.launch(e,t,{side:-1,list:threat,fast:true});
    t.rearUntil=0;
    global.EventBus.emit('crew:follow',u);
  }
  function saved(e,t,u){
    u.phase='up';u.saved=true;u.safeAt=e.time;
    u.x=u.dock;u.speed=0;u.dir=1;u.paused=false;
    t.people|=1<<u.i;
    const save=global.SaveManager;
    if(save.state.journey?.id===t.post.id){
      save.state.journey.people=t.people;
      save.save();
    }
    const r=ru(),name=nameOf(u.i,r);
    global.Journey.cue(e,name,(r?'«':'“')+log[u.i][r?3:4]+(r?'»  — ':'”  — ')+name,3.28);
    global.EventBus.emit('crew:lift',u);
  }
  const alive=z=>z&&!z._dead&&z.hp>0&&!z.ride&&!z.trainLaunched&&
    !z.railJump&&!(z.riseTimer>0)&&!z.prologueUnkillable;
  function road(e,t,u,dt){
    const p=e.player;
    if(u.phase==='waiting'&&p.x>=u.start-152)hail(e,t,u);
    if(u.phase==='call'){
      u.far=max(p.x,u.far??-Infinity);
      if(u.far-p.x>48&&p.x<=u.start+106)follow(e,t,u);
    }
    if(u.phase==='escort'){
      const blocker=e.zombies.find(z=>alive(z)&&z.x<u.x+51&&z.x>u.x-198&&
        !(z.stagger>0||z.freezeTimer>0)&&(z.jumpZ||0)<65);
      const short=u.x-u.dock;
      // The late escorts are being tracked. Keep the first encounter
      // one-sided, then bring pursuers in from the street behind.
      if(u.i>=3&&!u.flank&&short<.58*(u.start-u.dock)&&p.x<u.start-163){
        u.flank=true;
        const list=u.i<6?['runner','runner']:['hound_z','leaper','runner'];
        global.March.launch(e,t,{side:1,list,fast:true});
      }
      const gap=p.x-u.x;
      u.paused=!!blocker;
      const speed=blocker?0:gap>114&&short>133?0:gap< -198?322:233;
      u.speed+=max(-1730*dt,min(1046*dt,speed-u.speed));
      const d=min(short,dt*u.speed);
      u.x-=d;u.walk+=d;
      if(u.x<u.dock+4)saved(e,t,u);
    }
    if(u.phase==='up'){
      const a=clamp((e.time-u.safeAt-.21)/1.95);
      u.lift=a*a*(3-2*a);
      if(a>=1)u.phase='safe';
    }
    u.blend+=(min(1,u.speed/164)-u.blend)*(1-exp(-dt*17));
    u.duck+=((u.paused ? .86 : 0)-u.duck)*(1-exp(-dt*11));
    u.able=!u.saved && (u.phase==='call'||u.phase==='escort') && p.x<u.start+383;
  }
  function height(e){
    return max(133,min(229,round(e.groundY*.444)));
  }
  function scale(e,u){
    return 1-(.072+.208*clamp((504-e.groundY)/127))*u.lift;
  }
  function socket(e,u){
    const k=scale(e,u),time=e.time;
    const kick=u.fire?max(0,1-(time-u.fire.at)/.235)**1.85:0;
    const x=u.carX+u.dir*k*(6-10*kick);
    const y=-u.carY-7+k*(-97+.86*Math.sin(time*4.22));
    const firing=u.target||kick>0;
    const tilt=firing&&u.tx!=null?Math.atan2(u.ty-y,max(1,(u.tx-x)*u.dir)):.21;
    return {tilt,kick,x:x+u.dir*k*65*Math.cos(tilt),y:y+k*65*Math.sin(tilt)};
  }
  function lift(e,t,u,dt){
    if(e.atExit&&u.leave==null)u.leave=e.time;
    const departure=u.leave==null?0:clamp((e.time-u.leave)/1.07);
    if(departure===1){u.left=true;return;}
    u.carY=u.lift*height(e)+Math.pow(departure,1.52)*e.groundY;
    if(u.lift<.78)return;
    const player=e.player;
    const goal=player.x-min(e.viewWidth*.217,259);
    const dx=goal-u.carX;
    const cap=u.lift===1?413:146;
    const speed=max(-cap,min(cap,dx*3.1));
    u.cv+=max(-dt*918,min(dt*918,speed-u.cv));
    u.carX+=u.cv*dt;
    u.x=u.carX;
    if(!u.target&&!(e.time-u.fire?.at<.24))u.dir=sign(player.x-u.x)||1;
  }
  function medicine(e,t,u){
    const p=e.player;
    let a=u.supply;
    if(!a&&u.boxes>0&&e.time>=(u.again||0)&&(p.hp<p.maxHp*.88||u.first&&e.elapsed>1.92)){
      u.boxes--;u.first=false;
      const lead=max(-253,min(253,p.vx*.78));
      const x0=u.carX+32*u.dir*scale(e,u);
      a=u.supply={at:e.time,x0,y0:-u.carY-91*scale(e,u),x:x0,y:-u.carY-91*scale(e,u),to:max((e.worldLeft||0)+70,min(e.worldWidth-70,p.x+lead))};
      global.EventBus.emit('crew:throw',u);
    }
    if(!a)return;
    const k=clamp((e.time-a.at)/.79);
    a.x=a.x0+(a.to-a.x0)*k;a.y=a.y0*(1-k)-k*16-254*k*(1-k);
    if(k>.82&&abs(p.x-a.x)<67){
      const full=p.hp>=p.maxHp*.95;
      p.hp=min(p.maxHp,p.hp+Math.ceil(p.maxHp*.24));
      global.PropsSystem.shieldTimer=max(global.PropsSystem.shieldTimer,full?5.4:2.1);
      global.VfxSystem.spawnBurst(p.x,p.y-48,'#70ffb3',8,true);
      u.again=e.time+6.6;u.supply=null;
      global.EventBus.emit('crew:heal',p);
    }else if(k===1&&abs(p.x-a.x)>e.viewWidth*.83){
      u.supply=null;
      u.again=e.time+2.6;
    }
  }
  function sight(e,z){
    return z.x>e.cameraX+14&&z.x<e.cameraX+e.viewWidth-14&&
      alive(z)&&!z.brittle&&!z.vanish&&!z.perch&&!z._underground;
  }
  function watch(e,t,u){
    if(!u.boxes||e.time<(u.again||0))return;
    if(abs(u.carX-e.player.x)>e.viewWidth*.8)return;
    if(t.approach&&(!e.bossSpawned||e.time-(t.approach.release??e.time)<.39))return;
    let z=u.target;
    if(z&&!sight(e,z))u.target=z=null;
    if(!z){
      let rank=-1;
      for(const q of e.zombies){
        if(!sight(e,q)||q.hp<5)continue;
        if(t.approach&&!q.isBoss)continue;
        const score=(q.isBoss?90:q.isHuntTarget?65:q.isMiniBoss?33:q.armor>0?17:5)-
          abs(q.x-e.player.x)*.003;
        if(score>rank){rank=score;z=q;}
      }
      if(!z)return;
      u.target=z;u.aimAt=e.time;
    }
    u.dir=sign(z.x-u.x)||1;
    const tx=z.x,ty=-(z.height||136)*.52-(z.jumpZ||0);
    u.tx=tx;u.ty=ty;
    if(e.time-u.aimAt<.37)return;
    const hard=z.isBoss||z.isHuntTarget||z.isMiniBoss;
    const power=hard?min(z.hp-1,round(z.maxHp*(z.isBoss ? .047 : .18))):
      round(245*e.dayConfig.hpScale);
    if(power<=0){u.target=null;return;}
    u.fire={at:e.time,x:tx,y:ty};
    const muzzle=socket(e,u);
    u.fire.from=muzzle.x;u.fire.h=muzzle.y;
    u.again=e.time+(hard?3.28:2.16);u.boxes--;u.volley++;u.target=null;
    global.EventBus.emit('crew:shot',u.fire);
    global.VfxSystem.spawnBurst(tx,e.groundY+ty,'#a5fff4',6,true);
    global.CombatSystem.damageZombie(z,power,hard?0:475,u.dir,true,
      {fixedDamage:true,precise:true,cover:true},e);
  }
  function update(e,t,dt){
    const u=t.crew;
    if(!u||t.wait||e._finish||e.player.hp<=0||u.left)return;
    if(e.onRoad||u.phase==='up')road(e,t,u,dt);
    if(!u.saved)return;
    lift(e,t,u,dt);
    if(e.travelling||u.lift<1||e.elapsed<.57)return;
    if(u.medic)medicine(e,t,u);else watch(e,t,u);
  }
  function hint(e,u,r){
    if(!u.able)return '';
    const n=max(1,Math.ceil(global.Itinerary.meters(u.x-u.dock)));
    if(u.paused)return r?'Очисти путь к лифту':'Clear a path to the lift';
    if(u.phase==='call')return r?'← Проводи к лифту':'← Escort to lift';
    if(e.player.x<u.dock+68&&u.x>u.dock+60)return r?'Жди у лифта':'Wait at lift';
    return (r?'← К лифту · ':'← To lift · ')+n+(r?' м':'m');
  }
  global.LiftCrew={enter,update,hint,mask,count,posts,scale,socket,nameOf,badge,reunion,medic:i=>medics.has(i)};
})(window);
