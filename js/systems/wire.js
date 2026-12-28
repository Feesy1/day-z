// An infected lineman rides the live cable. The landing point is locked
// before release. Shooting the rider drops a live collector into the crowd.
(function(global){
  'use strict';
  const runs={
    d4_m2:[.27],d5_m0:[.47],d7_m0:[.37],d9_m0:[-.46],
    d11_m1:[-.39],d12_m1:[.24,-.62],d14_m0:[.28,-.60],d15_m0:[-.41],
    d17_m0:[-.26,.57],d19_m0:[.22,-.58],d20_m0:[-.46],d22_m0:[-.29,.61],
    d23_m0:[.21,-.57],d25_m0:[.23,-.55],d27_m0:[-.44],d28_m1:[-.3,.63],d29_m1:[.27]
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const emit=(key,data)=>global.EventBus.emit('wire:'+key,data);
  function install(e,t){
    const {id,kind,length}=t.post;
    if(t.circuit||t.ferry||t.post.ferry||t.crew||kind==='quiet'||kind==='board')return;
    let route=runs[id];
    if(t.patrol){
      if(t.patrol%3!==2||length<2150)return;
      route=length>3070?[.22,-.61]:[-.41];
    }
    if(!route)return;
    const queue=route.map(a=>({x:t.entry+Math.round(Math.abs(a)*length),side:Math.sign(a)}));
    // The pulley wakes the service hatch at the same point on the road
    // every time. A falling collector can catch the crew as they climb.
    const hatch=[];
    if(e.dayConfig.day>=7&&length>1850){
      const trip=queue[queue.length>1&&t.post.index%2?1:0];
      const x=trip.x+Math.min(335,Math.floor((t.site-trip.x)*.47));
      if(!t.cache||Math.abs(x-t.cache.x)>151)
        hatch.push({x,trip,openedAt:-10,shutAt:-10,live:false,queued:false});
    }
    const strand=(lower,queue,hatch)=>({left:t.entry+104,right:t.site-47,lower,
      queue,hatch,active:null,spent:[],hits:0,cuts:0,misses:0});
    const c=t.cable=strand(false,queue,hatch);
    if((!t.patrol&&['d12_m1','d17_m0','d19_m0','d22_m0','d23_m0','d25_m0','d28_m1'].includes(id))||
        (t.patrol>15&&length>3050)){
      c.twin=strand(true,[],[]);
      const pair=queue.length>1&&hatch[0]?.trip===queue[0]?1:0;
      queue[pair].pair=true;
    }
  }

  function height(e,c,x){
    // Measured up from the lane, so a change of orientation keeps the
    // actor and trolley on the same span. A load bows the wire locally.
    const u=clamp((x-c.left)/(c.right-c.left),0,1);
    const rider=c.active,weight=rider?.wire?.hang||0;
    const sag=(34+(rider?weight*17*Math.max(0,1-Math.abs(x-rider.x)/680):0));
    const lower=c.lower?13+14*Math.sin(Math.PI*u):0;
    const d=e.time-(c.looseAt??-1);
    const rebound=d>=0&&d<.82&&!global.VfxSystem.reduced?
      13*Math.sin(d*26)*Math.exp(-4.4*d)*Math.max(0,1-Math.abs(x-c.releaseX)/423):0;
    return clamp(e.groundY-54,258,397)-4*u*(1-u)*(sag-rebound)-lower;
  }
  function launch(e,c,side){
    const p=e.player,day=e.dayConfig.day;
    const edge=e.cameraX+(side>0?e.viewWidth:0);
    const x=clamp(edge+side*94,c.left+16,c.right-16);
    const z=global.EnemySystem.spawnZombieAt(x,'runner',e.dayConfig.hpScale*(day<9?1.86:2.06),e);
    z.march=true;z.facing=-side;
    z.vx=z.jumpVz=0;z._isMoving=false;z._moveBlend=0;
    const ride=day<6?1.37:day<9?1.09:day<16?.91:.79;
    const fall=day<6?.595:.456;
    const w=z.wire={side,x,lower:c.lower,ride,fall,age:0,hang:1,progress:0,locked:false,released:false,land:null,
      warn:ride+fall-(day<6?1:.81),radius:day<11?80:91,release:0,aim:p.x};
    z.attackTimer=ride+fall+.64;
    c.active=z;c.at=e.time;
    z.jumpZ=Math.max(54,height(e,c,x)-191);
    emit('start',{x,side,z});
  }
  function leave(e,c,z){
    c.active=null;
    c.freeAt=e.time+.91;
    if(!z.wire.released){c.looseAt=e.time;c.releaseX=z.x;}
    z.wire=null;z._skillCd=1.36;z.attackTimer=.87;
  }
  function strand(e,z){
    const c=e.journey?.cable;
    return z.wire?.lower?c?.twin:c;
  }
  function sever(e,z){
    const c=strand(e,z),w=z.wire;
    if(!c||!w||c.active!==z)return;
    const h=w.hang>.4?height(e,c,z.x)-21:Math.max(31,z.jumpZ+126);
    const x=z.x;
    const vx=-w.side*clamp(w.speed||260,155,424);
    c.spent.push({start:x,x,at:e.time,vx,h,high:h,spin:0,discharge:null,coil:w.released});
    c.cuts++;
    leave(e,c,z);
    if(!z._dead){
      z._postDrop=true;z.postBorn=e.time-.25;
      z.jumpVz=36;z.vx=vx*.56;z.stagger=Math.max(z.stagger||0,.79);
    }
    global.VfxSystem.spawnBurst(x,e.groundY-h,'#9bfff2',8,true);
    emit('cut',{x,vx});
  }
  function land(e,c,z,w){
    const p=e.player,dx=p.x-z.x;
    z.jumpZ=z.jumpVz=z.vx=0;
    z._moveBlend=0;z._isMoving=false;
    z._wireLanded=e.time;z.recoilV=0;
    const hp=p.hp;
    if(Math.abs(dx)<=w.radius && !p.inMech && !(p.dashTimer>0) && !(p.jumpZ>47)){
      global.PlayerSystem.damagePlayer(14+Math.floor(e.dayConfig.day*.43),e,z.x);
    }
    const hit=p.hp<hp;
    if(hit){
      c.hits++;
      global.Duel.shove(e,z,Math.sign(dx)||-w.side,88);
    }else{
      c.misses++;
      z.exposedTimer=Math.max(z.exposedTimer||0,1.14);
    }
    leave(e,c,z);
    z.stagger=Math.max(z.stagger||0,hit?.34:.69);
    c.impact={x:z.x,at:e.time,r:w.radius,hit};
    const fx=global.VfxSystem;
    fx.spawnDust(z.x,e.groundY,-w.side*270,8);
    fx.spawnBurst(z.x,e.groundY-8,'#ffb052',6,true);
    emit('land',{x:z.x,hit});
  }
  function slide(e,z,dt){
    const c=strand(e,z),w=z.wire,p=e.player;
    if(!c||!w||c.active!==z){z.wire=null;return false;}
    if(z.freezeTimer>0||z.shockTimer>0||z.trainLaunched){
      sever(e,z);return true;
    }
    const prev=z.x;
    w.age+=dt;
    const u=Math.min(1,w.age/w.ride);
    if(!w.locked){
      const seconds=w.ride+w.fall-w.age;
      const lead=clamp(p.vx||0,-315,315)*Math.min(.92,seconds)*.93;
      // In a pincer one jumps ahead, the other covers the retreat.
      const offset=c.lower?-57*(Math.sign(lead)||1):lead;
      w.aim=clamp(p.x+offset,c.left+85,c.right-67);
      if(w.age>=w.warn){
        w.locked=true;w.land=w.aim;
        emit('mark',{x:w.land,side:w.side,radius:w.radius});
      }
    }
    if(!w.released){
      const step=clamp(Math.abs(w.x-w.aim)*.31,97,208);
      w.release=clamp(w.aim+w.side*step,c.left+20,c.right-20);
      // The trolley accelerates on the sag and releases before braking.
      const k=Math.max(0,(w.age-dt)/w.ride);
      const f=a=>a*(.74+.26*a);
      z.x=u>=1?w.release:prev+(w.release-prev)*(f(u)-f(k))/(1-f(k));
      z.jumpZ=Math.max(54,height(e,c,z.x)-191);
      if(u>=1){
        w.released=true;w.top=z.jumpZ;
        c.looseAt=e.time;c.releaseX=z.x;
        c.wheel={x:z.x,at:e.time,side:w.side,speed:Math.max(255,w.speed||0)};
        emit('drop',{x:w.land});
      }
    }
    if(w.released){
      const v=w.progress=clamp((w.age-w.ride)/w.fall,0,1);
      w.hang=1-clamp(v/.17,0,1);
      z.x=w.release+(w.land-w.release)*v;
      z.jumpZ=w.top*(1-v*v)+12*Math.sin(v*Math.PI);
      if(v>=1){
        land(e,c,z,w);return true;
      }
    }
    z.facing=-w.side;z.y=e.groundY;
    z.jumpVz=z.vx=z.recoilV=0;z._moveBlend=0;z._isMoving=false;
    w.speed=Math.min(540,Math.abs(z.x-prev)/Math.max(.001,dt));
    return true;
  }

  function discharge(e,b,targets){
    b.discharge=e.time;
    const fx=global.VfxSystem;
    let x=b.x,y=e.groundY-9;
    fx.spawnBurst(x,y,'#85fff4',13,true);
    for(const z of targets){
      if(z._dead||z.hp<=0)continue;
      const dx=z.x-x,ey=z.y-z.height*.44-(z.jumpZ||0);
      fx.spawnLightning([{x,y},{x:x+dx*.33,y:y-73},{x:x+dx*.65,y:ey+23},{x:z.x,y:ey}],.23);
      x=z.x;y=ey;
      z.stagger=Math.max(z.stagger||0,.72);
      z.shockTimer=Math.max(z.shockTimer||0,.45);
      global.CombatSystem.damageZombie(z,Math.round(146*e.dayConfig.hpScale),314,
        Math.sign(z.x-b.x)||1,false,{id:'wire',isElectric:true},e);
    }
    emit('arc',{x:b.x,n:targets.length});
  }
  function tick(e,t){
    const c=t.cable;
    if(!c)return;
    advance(e,t,c);
    if(c.twin)advance(e,t,c.twin);
  }
  function advance(e,t,c){
    const p=e.player;
    if(c.active?._dead)sever(e,c.active);
    const next=c.queue[0];
    for(const h of c.hatch){
      if(h.spent)continue;
      if(h.trip===next&&!c.active){
        if(!h.queued&&p.x>h.trip.x-185){
          h.queued=true;h.openedAt=e.time;
        }else if(h.queued&&p.x<h.trip.x-268){
          h.queued=false;h.openedAt=-10;
        }
        // Keep the lid seated while the player waits or backs away.
        if(h.queued)h.openedAt=Math.max(h.openedAt,e.time-.64);
      }
      if(h.live&&e.time-h.openedAt>.98){
        h.spent=true;h.queued=h.live=false;
        for(let i=0;i<2&&e.zombies.length<16;i++){
          const z=global.EnemySystem.spawnZombieAt(h.x-34+i*66,i?'runner':'walker',e.dayConfig.hpScale,e);
          z.climbAt=e.time+.1*i;z.attackTimer=1.04;z.march=true;
        }
      }
    }
    if(next&&e.onRoad&&(next.at==null?p.x>=next.x:e.time>=next.at)&&!c.active&&e.time>=(c.freeAt||0)){
      c.queue.shift();
      const clear=t.pressure<(c.lower?.53:.73)&&p.hp>p.maxHp*(c.lower?.49:.31)&&p.x<t.site-493&&e.zombies.length<16;
      const hatch=c.hatch.find(h=>h.trip===next);
      if(hatch){
        hatch.openedAt=e.time-.72;hatch.live=clear;hatch.spent=!clear;hatch.queued=clear;
      }
      if(clear){
        c.pairing=next.pair&&t.pressure<.46&&p.hp>p.maxHp*.52&&e.zombies.length<12;
        if(c.pairing)c.twin.queue.push({at:e.time+.24,side:-next.side});
        launch(e,c,next.side);
      }
    }
    for(let i=c.spent.length-1;i>=0;i--){
      const b=c.spent[i],s=e.time-b.at;
      if(b.discharge!=null){
        if(e.time-b.discharge>.34)c.spent.splice(i,1);
        continue;
      }
      const fall=Math.sqrt(b.high/841),rest=Math.max(0,s-fall);
      b.x=b.start+b.vx*(Math.min(s,fall)+.124*(1-Math.exp(-7*rest)));
      b.h=rest>0?18*Math.max(0,Math.sin(Math.min(1,rest/.23)*Math.PI)):Math.max(0,b.high-841*s*s);
      b.spin=(Math.min(fall+.16,s)*14)*Math.sign(b.vx);
      if(s<fall)continue;
      const nearby=e.zombies.filter(z=>!z._dead&&z.hp>0&&!z.wire&&!z.isBoss&&!z.isMiniBoss&&
        z.jumpZ<82&&Math.abs(z.x-b.x)<227);
      if(nearby.length||rest>1.41){
        nearby.sort((a,b)=>Math.abs(a.x-b.x)-Math.abs(b.x-b.x));
        discharge(e,b,nearby.slice(0,4));
      }
    }
  }
  global.Wire={install,height,tick,slide,sever,runs};
})(window);