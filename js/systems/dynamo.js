// Journey defence is driven by kills and physical contact, not a survival
// timer. A lid under pressure is both a spawn point and a counterattack.
(function(global){
  'use strict';
  const {abs,min,max,round,ceil}=Math;
  const event=(id,data)=>global.EventBus.emit('defense:'+id,data);
  // Size of each charge, time to shut the hatch before it opens and the
  // completed circuits which can safely be recovered from a save.
  const stations={
    4: [[3,4,4,5],1.94,[2],[]],
    5: [[4,3,4,4,3,5],1.55,[3],[6]],
    11:[[4,5,4,5,4,5],1.32,[3],[5]],
    19:[[5,4,5,4,4,5,5],1.18,[3,5],[2,6]],
    29:[[5,4,5,4,5,4,4,5,5],1.09,[3,6],[4,9]]
  };
  function install(e){
    const g=e.generator;
    if(!g||!e.journey)return;
    const def=stations[e.dayConfig.day];
    if(!def||def[0].length!==g.plan.length)return;
    const [order,window,pins,pairs]=def;
    g.dynamo={order,window,pins,pairs,phase:'charge',n:0,hits:0,total:order.length,
      due:0,car:null,done:false,shut:0,breaches:0};
  }

  function resume(e,w){
    const g=e.generator,a=g?.dynamo;
    if(!a?.pins.includes(w.n)||!w.hull)return false;
    g.wave=a.n=w.n;
    g.hp=min(g.maxHp,max(w.hull,e.journey.returning?ceil(g.maxHp*.55):1));
    e.record.spark=a.n;
    e.record.shut=a.shut=min(w.n+a.pairs.filter(x=>x<=w.n).length,w.bits);
    e.player.x=g.x-105;
    return true;
  }
  function checkpoint(g){
    const a=g.dynamo;
    return a.phase==='charge'&&a.pins.includes(a.n)?a.n:0;
  }
  function charge(e,g,z){
    const a=g.dynamo;
    if(a.phase!=='charge'||g.hp<=0||e.travelling||a.hits>=a.order[a.n])return;
    if(abs(z.x-g.x)>1150&&abs(e.player.x-g.x)>625)return;
    a.hits++;
    g.charge=a.hits;
    if(a.hits===a.order[a.n]-1){
      const row=g.plan[a.n];
      for(const h of g.hatches)h.warm=!!row[h.side<0?1:2];
      event('warning',{x:row[1]&&row[2]?g.x:g.hatches[row[1]?0:1].x});
    }
    g.fedAt=e.time;g.fedSide=z.x>g.x?1:-1;
  }
  function alarm(e,g,a){
    const now=e.time;
    const [,left,right,patrol]=g.plan[a.n];
    g.wave=a.n+1;
    a.phase='live';a.at=now;
    const both=left&&right;
    // Two hot rims give a choice. The far one can still disgorge its
    // climber once the player has committed to the opposite side.
    a.choice=!!both;a.paired=a.pairs.includes(g.wave);a.last=false;
    for(const h of g.hatches){
      const type=h.side<0?left:right;
      h.live=!!type;h.warm=false;
      h.queued=type;
      if(!type)continue;
      h.openedAt=now;h.climbAt=now+a.window;h.due=a.window;
      event('knock',h);
    }
    const h=closest(e,g);
    g.short={h,start:now,deadline:now+a.window};
    if(patrol&&e.zombies.length<min(e.dayConfig.maxAlive+2,17)){
      global.EnemySystem.spawnZombie(patrol,e.dayConfig.hpScale,e,left&&!right?1:-1,128);
    }
    event('armed',{x:h.x,n:g.wave,choice:a.choice});
  }
  function closest(e,g){
    const [l,r]=g.hatches;
    if(!l.live)return r;
    if(!r.live)return l;
    return abs(e.player.x-l.x)<abs(e.player.x-r.x)?l:r;
  }
  function emerge(e,h){
    if(!h.queued)return;
    if(e.zombies.length<min(e.dayConfig.maxAlive+2,17)){
      const z=global.EnemySystem.spawnZombieAt(h.x,h.queued,e.dayConfig.hpScale,e);
      z.climbAt=e.time;
      z.facing=-h.side;
      z.attackTimer=1.03;
      z._skillCd=1.2;
      h.emergedAt=e.time;
      event('open',h);
    }
    h.queued=null;
  }
  function close(e,g,a,h,dash){
    const t=e.time,p=e.player,fx=global.VfxSystem;
    const early=!!h.queued;
    if(early){
      a.shut++;
      e.lootCash+=35;
      event('slam',h);
    }
    h.queued=null;h.shutAt=t;h.closedAt=t;
    if(a.paired&&!a.last){
      a.next=g.hatches[h.side<0?1:0];
      a.next.pending=true;
      a.firstClosed=early;
    }
    for(const panel of g.hatches)panel.live=false;
    g.short=null;
    a.phase='send';a.at=t;
    a.car={h,x:h.x,at:t,from:h.x,dir:-h.side,span:dash ? .4 : .57,
      hit:new Set(),early,dash,y:g.y-21};
    // Stamping blends into the existing run and gun pose, with no input
    // lock. A dash uses its own planted landing and a hotter strike.
    if(!dash)p.stamp={at:t,x:h.x,leg:(h.x-p.x)*p.facing>=0};
    fx.spawnBurst(h.x,g.y-13,early?'#ffd46a':'#9aeff7',10,true);
    fx.spawnDust(h.x,g.y,h.side*95,6);
    e.addShake(dash?3.5:2.1,.10);
    event('stamp',a.car);
  }
  function surge(e,g,a){
    const t=e.time,p=e.player;
    const near=closest(e,g),sh=g.short;
    sh.h=near;
    for(const h of g.hatches){
      if(!h.live)continue;
      const dash=global.PlayerSystem.crossedOnDash(p,h.x-82,h.x+82);
      if(dash||abs(p.x-h.x)<=69){
        close(e,g,a,h,dash);return;
      }
    }
    if(t<sh.deadline)return;
    if(!sh.breached){
      for(const h of g.hatches)if(h.live)emerge(e,h);
      sh.breached=true;a.breaches++;
      sh.start=t;sh.deadline=t+g.circuit.seconds;
      event('short',near);
    }else{
      // The short can blow repeatedly. Even a damaged station can be
      // closed, and no active pad may silently clear on a timeout.
      g.tripAt=t;
      sh.start=t;sh.deadline=t+g.circuit.seconds;
      global.VfxSystem.spawnLightning([{x:near.x,y:g.y},{x:g.x+near.side*61,y:g.y-37},{x:g.x,y:g.y-133}],.24);
      event('trip',g);
      global.PropsSystem.damageGenerator(ceil(g.maxHp*g.circuit.loss),e,near.x);
      e.addShake(4,.13);
    }
  }

  // Swept contact is independent of frame rate. A rider on the return
  // cable strikes an enemy at most once as it accelerates into the machine.
  function pass(e,g,a,ground){
    const c=a.car,age=e.time-c.at;
    if(age<.108)return;
    const u=min(1,(age-.108)/c.span),last=c.x;
    c.travel=u;
    c.x=c.from+(g.x-c.from)*u*(.29+.71*u);
    c.y=g.y-21-26*u*(1-u);
    for(let i=e.zombies.length-1;i>=0;i--){
      const z=e.zombies[i];
      if(!z||z._dead||z.hp<=0||z.isBoss||c.hit.has(z)||z.jumpZ>92||
         (z.x-last)*c.dir< -32||(z.x-c.x)*c.dir>34)continue;
      c.hit.add(z);
      z._feralDash=false;z.strikePending=z.guardStrikePending=false;
      z.attackAnim=0;
      z.stagger=max(z.stagger||0,.48);
      z.jumpVz=117+88*u;
      z.hitHeight=.26;
      const n=(c.dash?137:c.early?99:69)*e.dayConfig.hpScale;
      global.CombatSystem.damageZombie(z,round(n),566+218*u,c.dir,true,{boot:true,fixedDamage:true},e);
    }
    if(u<1)return;
    a.car=null;
    if(a.next){
      const h=a.next,now=e.time;
      a.next=null;a.choice=false;a.last=true;
      a.phase='live';a.at=now;
      h.pending=false;h.live=true;
      h.due=max(1.47,a.window+.44);
      h.climbAt=now+h.due;
      h.openedAt=now;
      g.short={h,start:now,deadline:h.climbAt};
      // A broken seal cannot be repaired by working the opposite side.
      if(!h.queued){
        g.short.breached=true;g.short.deadline=now+g.circuit.seconds;
      }
      g.pulseAt=now;
      g.returning={start:now,h:c.h,kind:g.circuit.kind,hit:new Set(),step:0};
      event('transfer',{x:g.x,to:h.x});
      return;
    }
    a.n++;
    g.pulseAt=e.time;g.charge=0;
    a.phase=a.n===a.total?'finish':'charge';
    a.at=e.time;
    a.due=e.time+1.77;
    a.hits=0;
    ground(e,g,c.h);
    if(c.early)g.hp=min(g.maxHp,g.hp+ceil(g.maxHp*.013));
    if(c.early&&a.last&&a.firstClosed){
      g.returning.linked=true;
      e.lootCash+=75;
      event('linked',{x:g.x,n:a.n});
    }
    global.EventBus.emit('generator:pulse',{x:g.x,targetX:c.from});
    event('socket',{x:g.x,dir:c.dir,n:a.n,final:a.n===a.total});
  }
  function update(e,g,ground,effect){
    const a=g.dynamo;
    if(a.done)return;
    const now=e.time;
    if(g.circuit.kind==='rotor'){
      const dt=min(.08,now-(a.prev??now));
      a.prev=now;
      const rpm=global.VfxSystem.reduced ? .77 : (.78+6*a.n/a.total+4.4*max(0,1-(now-g.pulseAt)));
      a.theta=((a.theta||0)+dt*rpm)%(2*Math.PI);
    }
    if(a.phase==='charge'&&a.hits>=a.order[a.n]&&now>=a.due)alarm(e,g,a);
    if(a.phase==='live')surge(e,g,a);
    if(g.hp<=0||e.ended||e._finish)return;
    if(a.phase==='send')pass(e,g,a,ground);
    for(const h of g.hatches)if(!h.live&&!h.pending&&h.queued&&now>=h.climbAt)emerge(e,h);
    effect(e,g);
    if(a.phase==='finish'&&now-a.at>1.17)a.done=true;
  }
  function hud(e,g,ru){
    const a=g.dynamo,n=a.n;
    const need=a.order[n]||1;
    const turns=n+'/'+a.total;
    let action=ru?'Заряд ':'Charge ';
    action+=a.hits+'/'+need;
    let progress=n+.55*a.hits/need;
    if(a.phase==='live'){
      const late=g.short.breached;
      const next=a.last?(ru?'Второй люк':'Other hatch'):late?(ru?'Закрой люк':'Seal hatch'):(ru?'К люку':'To hatch');
      action=a.choice?'← '+(a.paired?(ru?'Оба люка':'Both hatches'):(ru?'Любой люк':'Either hatch'))+' →':
        g.short.h.x<e.player.x?'← '+next:next+' →';
      progress=n+(a.last ? .83 : .62);
    }else if(a.phase==='send'){
      action=a.next?(a.next.side<0?(ru?'← Второй люк':'← Other hatch'):(ru?'Второй люк →':'Other hatch →')):a.car.early?(ru?'Заперто!':'Sealed!'):(ru?'Разряд':'Discharge');
      progress=n+(a.last ? .83 : .63)+(a.next ? .20 : a.last ? .17 : .37)*(a.car.travel||0);
    }else if(a.phase==='finish'){
      action=ru?'Готово':'Online';progress=a.total;
    }else if(abs(g.x-e.player.x)>633){
      action=(g.x<e.player.x?'← ':'')+(ru?'К установке':'Return')+(g.x>e.player.x?' →':'');
    }
    const hp=ceil(100*g.hp/g.maxHp);
    return {action,line:(ru?'Волны ':'Waves ')+turns+' · '+hp+'%',
      pct:min(100,round(progress*100/a.total)),alert:a.phase==='live'||hp<=30};
  }
  global.Dynamo={install,charge,update,hud,checkpoint,resume};
})(window);