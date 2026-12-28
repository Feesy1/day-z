// A train in the continuous journey has a physical destination. The
// standalone archive still uses Rail's timed defence. Each roof is one
// carStep on the painted consist, even with a different viewport or zoom.
(function(global){
  'use strict';
  const step=748;
  const lines={
    3: [10,[4,'air',157]],
    6: [11,[3,'air',181],[8,'gun',203]],
    13:[12,[4,'arc',194],[9,'arc',224]],
    18:[13,[3,'gun',181],[7,'air',235],[10,'gun',208]],
    21:[14,[4,'arc',209],[8,'gun',241],[12,'arc',216]],
    28:[16,[3,'gun',192],[7,'arc',252],[10,'air',213],[14,'gun',250]]
  };
  const clamp=x=>Math.max(0,Math.min(1,x));
  const emit=(key,data)=>global.EventBus.emit('roof:'+key,data);

  function install(e,t){
    if(!e.rail)return;
    const [cars,...stops]=lines[e.dayConfig.day]||lines[3];
    const finish=t.site+step*cars-218;
    const locks=stops.map(([car,type,span])=>{
      const x=t.site+step*car-209;
      return {x,type,car,span,back:x-span,live:false,open:null};
    });
    e.worldWidth=Math.max(e.worldWidth,finish+940);
    t.roof={cars,finish,locks,step,index:0,furthest:t.site,clock:0,bolt:null,ready:false,restart:0};
  }

  // Let the timetable follow the head of the run. If Alex falls behind,
  // keep normal enemies active, but don't exhaust all the passing trains
  // and high-voltage arcs before he reaches the second carriage.
  function advance(e,dt){
    const t=e.journey,q=t.roof,p=e.player;
    q.furthest=Math.max(q.furthest,p.x);
    if(q.finish-q.furthest<Math.max(980,e.viewWidth*.92))q.dockingAt??=e.time;
    const fraction=clamp((q.furthest-t.site)/(q.finish-t.site));
    const clock=Math.min(e.dayConfig.target,fraction*e.dayConfig.target+4.9);
    q.clock+=Math.min(dt*1.29,Math.max(0,clock-q.clock));
    const g=q.locks[q.index];
    if(!g||g.warn||g.x-p.x>498)return;
    g.warn=true;
    if(t.pressure>.58||p.hp<p.maxHp*.39||t.returning&&q.index===q.restart)return;
    // The pair is climbing onto the next roof just ahead of the winch.
    // Wait for their hands to clear the lip before they can swing.
    const day=e.dayConfig.day;
    const group=day===3?['walker']:day===6?['runner','walker']:
      day<18?['hound_z','runner']:g.type==='arc'?['riot','runner']:['runner','leaper'];
    for(let i=0;i<group.length&&e.zombies.length<e.dayConfig.maxAlive;i++){
      const z=global.EnemySystem.spawnZombieAt(g.x+128+95*i,group[i],e.dayConfig.hpScale,e);
      z.climbAt=e.time+i*.12;
      z.attackTimer=Math.max(.85,z.attackTimer||0);
    }
  }

  // Clamp movement before aim, muzzle, footsteps and contact resolve.
  // Never rely on landing on a one-pixel trigger; a dash crosses it too.
  function move(e){
    const q=e.journey.roof,g=q.locks[q.index],p=e.player;
    if(!g)return;
    if(p.x>=g.x){
      p.x=g.x;
      if(p.vx>0){p.vx=0;p.dashTimer=0;}
      if(!g.live){
        g.live=true;g.at=e.time;
        emit('catch',g);
      }
    }
    if(g.live)p.tow=.24*clamp((e.time-g.at)*6)+.76*clamp((g.x-p.x)/g.span);
  }
  function hit(e,g,z,dir,scale,push){
    if(z.hp<=0||z._dead)return;
    const hot=g.type==='arc',air=g.type==='air';
    const y=z.y-(z.jumpZ||0)-Math.min(93,z.height*.49);
    if(!z.isMiniBoss)z.stagger=Math.max(z.stagger||0,air?.85:.34);
    const power=z.isMiniBoss?scale*.105:scale;
    const hurt=Math.ceil((z.maxHp+(z.maxArmor||0))*power);
    global.CombatSystem.damageZombie(z,hurt,push,dir,true,
      {fixedDamage:true,roadRam:air,isTesla:hot,railArc:hot,_hitY:y,knockback:push},e);
    global.VfxSystem.spawnBurst(z.x,y,hot?'#a1faff':air?'#d8edff':'#ffc874',5,true);
    g.hits++;
  }
  function conductive(e,g){
    const r=e.rail,fx=global.VfxSystem;
    const arc=r.arc;
    if(arc&&!arc.spent&&Math.abs(arc.x-g.x)<681){
      arc.spent=arc.parried=true;
      arc.at=e.time-arc.duration;
      r.reflected++;
    }
    const group=e.zombies.filter(z=>!z.isBoss&&!z._dead&&z.hp>0&&Math.abs(z.x-g.x)<846)
      .sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x));
    let x=g.x+66,y=e.groundY-109;
    for(const z of group.slice(0,7)){
      if(z._dead)continue;
      const zy=z.y-(z.jumpZ||0)-75;
      fx.spawnLightning([{x,y},{x:(x+z.x)*.5,y:Math.min(y,zy)-65},{x:z.x,y:zy}],.26);
      hit(e,g,z,z.x<g.x?-1:1,1.22,346);
      x=z.x;y=zy;
    }
  }
  function salvo(e,g,age){
    if(age<g.next||g.rounds<=0)return;
    // The roof gun guards the retreat first, then turns to fire at the
    // closest enemy ahead. The short burst cannot build up while idle.
    let target=null,dist=967;
    for(const z of e.zombies){
      const d=Math.abs(z.x-e.player.x);
      if(z._dead||z.hp<=0||z.isBoss||d>=dist||Math.abs(z.x-g.x)>1024)continue;
      target=z;dist=d;
    }
    g.next=age+.126;
    if(!target)return;
    const x=g.x+79,y=e.groundY-103;
    const tx=target.x,ty=target.y-(target.jumpZ||0)-Math.min(96,target.height*.5);
    const dir=tx<x?-1:1;
    g.shot={x,y,tx,ty,dir,at:e.time};
    g.rounds--;
    hit(e,g,target,dir,.64,478);
    emit('fire',g.shot);
  }
  function gust(e,g,age){
    const r=Math.min(age*1610,713);
    for(const z of e.zombies){
      const d=z.x-g.x;
      if(z._dead||z.hp<=0||z.isBoss||Math.abs(d)>r+48||g.seen.has(z))continue;
      g.seen.add(z);
      hit(e,g,z,d<0?-1:1,1.29,878);
    }
    g.radius=r;
  }
  function open(e,q,g){
    const p=e.player,y=e.groundY;
    g.live=false;g.open=e.time;g.hits=0;
    p.tow=0;p.towRelease=e.time;
    q.index++;
    q.bolt=g;
    if(g.type==='gun'){g.next=.26;g.rounds=12;}
    if(g.type==='air'){g.seen=new Set();g.radius=0;}
    if(g.type==='arc')conductive(e,g);
    e.addShake(4.5,.15);
    global.VfxSystem.spawnBurst(g.x+74,y-58,g.type==='arc'?'#9bf6ff':'#ffc560',12,true);
    p.invuln=Math.max(p.invuln,.42);
    emit('open',g);
  }
  function tick(e,t){
    const q=t.roof,g=q.locks[q.index],p=e.player;
    if(g?.live&&p.x<=g.back)open(e,q,g);
    const b=q.bolt;
    if(b){
      const age=e.time-b.open;
      if(b.type==='air'&&age<.55)gust(e,b,age);
      if(b.type==='gun'&&age<3.48)salvo(e,b,age);
      if(age>.57)b.seen=null;
      if(age>3.74)q.bolt=null;
    }
    q.ready=q.index===q.locks.length&&p.x>=q.finish;
  }

  function resume(e,t,w){
    const q=t.roof,r=e.rail;
    if(w.n>q.locks.length)return false;
    q.restart=q.index=w.n;
    for(const g of q.locks.slice(0,q.index))g.open=-15;
    const last=q.locks[q.index-1];
    e.player.x=last.back;
    q.furthest=last.x;
    const max=e.dayConfig.target*(last.x-t.site)/(q.finish-t.site)+4.9;
    q.clock=Math.min(max,w.railTime*.01);
    r.arcs=r.schedule.arcs.filter(a=>a<=q.clock).length;
    r.cars=r.schedule.cars.filter(a=>a[0]<=q.clock).length;
    r.brakes=r.schedule.stops.filter(a=>a<=q.clock).length;
    e.trainNextBrakeAt=r.schedule.stops[r.brakes]??Infinity;
    r.clean=Math.min(r.brakes,w.clean);
    r.reflected=Math.min(r.arcs,w.reflected);
    e.trainScrollX=q.clock*739;
    return true;
  }
  function hud(e,t,ru){
    const q=t.roof,r=e.rail,g=q.locks[q.index],p=e.player;
    const car=1+Math.min(q.cars-1,Math.max(0,Math.floor((p.x-t.site+6)/step)));
    const pct=100*clamp((q.furthest-t.site)/(q.finish-t.site));
    const danger=r.arc&&!r.arc.spent&&Math.abs(p.x-r.arc.x)<r.arc.radius+15;
    let lead=(ru?'Вагон ':'Car ')+car+'/'+q.cars;
    const close=g&&g.x-p.x<552;
    const meters=Math.max(1,Math.ceil(global.Itinerary.meters((close?g.x:q.finish)-p.x)));
    let goal=(close?(ru?'К тросу ':'Cable '):(ru?'К кабине ':'Cab '))+meters+(ru?' м →':'m →');
    if(g?.live){
      const left=Math.round(100*clamp((g.x-p.x)/g.span));
      goal=(ru?'← Тяни трос ':'← Pull back ')+Math.min(99,left)+'%';
    }else if(q.bolt && e.time-q.bolt.open<1.53){
      lead=q.bolt.type==='air'?(ru?'Удар воздуха':'Air blast'):
        q.bolt.type==='arc'?(ru?'Разряд':'Discharge'):(ru?'Прикрытие':'Cover fire');
      goal=ru?'Вперёд →':'Forward →';
    }else if(r.car?.age<=2.1)lead=r.car.side>0?(ru?'С крыши справа':'Right roof'):(ru?'С крыши слева':'Left roof');
    if(danger)lead=ru?'Уйди из зоны':'Move clear';
    else if(r.arc?.parried)lead=ru?'Отражено':'Reflected';
    return {lead,goal,pct,alert:!!danger};
  }
  global.RoofRun={install,advance,move,tick,resume,hud};
})(window);
