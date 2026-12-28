// A timetable for each trip. A passing consist carries the actual attackers.
// The player can pick them off on the other roof or intercept their landing.
// All times use simulation seconds, including the pause before a jump.
(function(global){
  'use strict';
  const lines={
    3: {
      stops:[8.5,23.5,36.7],warn:1.45,
      cars:[[2,1,'rw'],[15.3,-1,'hr'],[29.4,1,'rhw'],[40.1,1,'hr']],
      arcs:[]
    },
    6: {
      stops:[8.5,20.6,38.2],warn:1.43,
      cars:[[1.6,-1,'lr'],[13.6,1,'hlh'],[24.7,-1,'ll'],[31.2,1,'rlh'],[42.2,-1,'rll']],
      arcs:[]
    },
    13:{
      stops:[8.5,27.2,43.8],warn:1.32,
      cars:[[2.1,1,'lh'],[12.7,-1,'eh'],[20.3,1,'rle'],[31.6,1,'her'],[38,-1,'lhe'],[47.1,-1,'hr']],
      arcs:[5.2,15.3,22.9,34.1,40.5,49.2]
    },
    18:{
      stops:[8.5,20.2,33.6,46.6],warn:1.28,
      cars:[[1.7,-1,'re'],[4.9,1,'hh'],[13.9,1,'ere'],[24.6,-1,'eh'],[29,1,'el'],[37.6,-1,'ell'],[42.3,1,'rr'],[50.2,-1,'ele']],
      arcs:[16.4,27.1,40.1,52.4]
    },
    21:{
      stops:[8.5,24.3,38.7,51.2],warn:1.39,
      cars:[[2.3,1,'gr'],[12.2,-1,'glh'],[18.5,1,'grg'],[28.4,1,'lge'],[34.1,-1,'lh'],[42.9,1,'ghg'],[47.2,-1,'ee'],[54.4,1,'gg']],
      arcs:[4.8,14.4,20.8,31,45.1]
    },
    28:{
      stops:[8.5,21.1,33.4,46.8,55.8],warn:1.22,
      cars:[[1.7,-1,'lhe'],[5,1,'gr'],[13,1,'hgl'],[17.1,-1,'re'],[25.2,-1,'egg'],[29,1,'hl'],[37.6,1,'gel'],[42.5,-1,'lhe'],[50.5,1,'reg'],[59.2,-1,'hh']],
      arcs:[4.3,15.4,27.5,39.8,52.6]
    }
  };
  const names={w:'walker',h:'hound_z',r:'runner',l:'leaper',e:'exploder',g:'riot'};
  const clamp=(a,b,x)=>Math.min(b,Math.max(a,x));

  function create(eng){
    const schedule=lines[eng.dayConfig.day]||lines[3];
    eng.trainNextBrakeAt=schedule.stops[0];
    return {schedule,brakes:0,cars:0,arcs:0,cleared:0,evaded:0,repelled:0,
      reflected:0,intercepted:0,collisions:0,hitAt:-3,brakePay:false,brakeFailed:false,clean:0};
  }

  function approaching(eng,rail,run){
    const side=run[1],width=eng.viewWidth;
    const target=eng.player.x+side*clamp(283,415,width*.32);
    rail.car={
      side,team:run[2],at:eng.time,width:509,origin:eng.cameraX+width*.5+side*(width*.5+299),
      target,age:0,release:1.05,board:0,
      lift:clamp(59,107,eng.groundY-eng.viewHeight*.19-153)
    };
    global.EventBus.emit('train:boarding',{x:target,side});
  }

  function passing(eng,car){
    const t=car.age=eng.time-car.at;
    const a=clamp(0,1,t/1.05),b=Math.max(0,t-1.42);
    car.x=car.origin+(car.target-car.origin)*a*(2-a)-car.side*(Math.min(t,1.42)*28+b*(28+369*b));
    const crew=car.team;
    for(let i=car.board;!eng.atExit&&i<crew.length;i++){
      const anchor=car.side*(i-(crew.length-1)*.5)*121;
      const x=car.x+anchor;
      if(t<.12 || car.side>0 && x>eng.cameraX+eng.viewWidth+61 || car.side<0 && x<eng.cameraX-61)break;
      const kind=names[crew[i]];
      const z=global.EnemySystem.spawnZombieAt(x,kind,eng.dayConfig.hpScale*.94,eng);
      z.railJump={car,anchor,side:car.side,scale:.83,progress:0,release:car.release+.207*i,index:i,duration:kind==='hound_z'?.51:.63};
      z.jumpZ=car.lift;
      z.facing=-car.side;
      car.board++;
    }
    if (t>3.74)eng.rail.car=null;
  }

  // At the cab, already visible riders must land. Finish the passing
  // train's motion but admit no new riders after the objective is banked.
  function coast(eng){
    const c=eng.rail?.car;
    if(c)passing(eng,c);
  }

  function flight(eng,z,dt){
    const r=z.railJump,c=r.car;
    const t=c.age-r.release;
    z.animTime+=dt*(t<0?.58:1.86);
    if(t<0){
      z.x=c.x+r.anchor;z.y=eng.groundY;
      z._moveBlend=0;
      z.jumpZ=c.lift;z.jumpVz=0;
      z._airBlend=0;
      return true;
    }
    if(r.to==null){
      r.from=z.x;
      // The landing is locked on takeoff. Moving away or through the arc
      // actually buys space, even with no ammo.
      const offset=clamp(-252,252,eng.player.x+r.side*(117+r.index*61)-r.from);
      r.to=r.from+offset;
      r.peak=clamp(32,83,eng.groundY-eng.viewHeight*.2-160-c.lift*.5);
      z.facing=offset<0?-1:1;
    }
    const u=Math.min(1,t/r.duration);
    r.progress=u;r.scale=.83+.17*u*(2-u);
    z.x=r.from+(r.to-r.from)*u;
    z.jumpZ=c.lift*(1-u)+4*r.peak*u*(1-u);
    z.jumpVz=(4*r.peak*(1-2*u)-c.lift)/r.duration;
    z._airBlend=Math.sin(Math.PI*u)**.52;
    z._isMoving=true;
    if(u>=1){
      z.jumpVz=0;z.jumpZ=0;z._airBlend=0;
      z.railJump=null;
      z.attackTimer=.42;
      z.stagger=.14;
      z._trainLandedAt=eng.time;
      z.vx=(r.to-r.from)*.41;
      global.VfxSystem.spawnDust(z.x,z.y-3,-z.vx*.48,5);
      global.EventBus.emit('train:step',z);
    }
    return true;
  }

  function spark(eng,r){
    const p=eng.player,fx=global.VfxSystem;
    const contact=Math.abs(p.x-r.x)<r.radius+15;
    r.parried=contact && (p.dashTimer>0 || p.railEvadeUntil>eng.time);
    if(contact && !r.parried)global.PlayerSystem.damagePlayer(eng.dayConfig.day===13?18:24,eng);
    if(r.parried)eng.rail.reflected++;
    const targets=eng.zombies.filter(z=>!z._dead && !z.isBoss && !z.trainLaunched && !z.railJump &&
      Math.abs(z.x-r.x)<r.radius+(r.parried?469:24)).sort((a,b)=>Math.abs(a.x-r.x)-Math.abs(b.x-r.x));
    let x=r.x,y=eng.groundY;
    for(const z of targets.slice(0,r.parried?7:4)){
      if (z._dead)continue;
      const spot=z.y-(z.jumpZ||0)-Math.min(96,z.height*.49);
      fx.spawnLightning([{x,y},{x:(x+z.x)/2,y:Math.min(y,spot)-36},{x:z.x,y:spot}],.21);
      x=z.x;y=spot;
      z.stagger=Math.max(z.stagger||0,.59);
      const power=z.isMiniBoss?.095:r.parried?1.31:.87;
      global.CombatSystem.damageZombie(z,Math.ceil(z.maxHp*power),268,x<r.x?-1:1,true,{isTesla:true,railArc:true},eng);
      if(z._dead)eng.rail.repelled++;
    }
    eng.addShake(4.1,.12);
    fx.spawnBurst(r.x,eng.groundY-5,r.parried?'#9bfff2':'#c3d6ff',12,true);
    global.EventBus.emit('train:arc',{x:r.x,parried:r.parried});
  }

  function update(eng){
    const rail=eng.rail;
    if(!rail)return;
    const {cars,arcs}=rail.schedule;
    const time=eng.journey?.roof?.clock??eng.elapsed;
    if(rail.cars<cars.length && time>=cars[rail.cars][0]){
      approaching(eng,rail,cars[rail.cars++]);
    }
    if(rail.car)passing(eng,rail.car);
    if(rail.arcs<arcs.length && time>=arcs[rail.arcs]){
      const x=eng.player.x;
      rail.arc={x,at:eng.time,duration:eng.dayConfig.day===13?1.66:1.45,radius:118,spent:false};
      rail.arcs++;
      global.EventBus.emit('train:coil',{x});
    }
    const r=rail.arc;
    if(r){
      const time=eng.time-r.at-r.duration;
      if(time>=0 && !r.spent){r.spent=true;spark(eng,r);}
      if(time>.48)rail.arc=null;
    }
  }

  // A dash pays immediately. The medal counts the entire salvo, including
  // zombies that arrive later. A late collision only disallows this mark.
  function collide(eng){
    const rail=eng.rail;
    if(!rail || rail.brakeFailed)return;
    rail.brakeFailed=true;
    if(rail.brakePay)rail.clean--;
  }

  function reward(eng,kind){
    const rail=eng.rail;
    if(!rail || rail.brakePay || rail.brakeFailed)return;
    rail.brakePay=true;
    rail.clean++;
    if(kind==='dodge')rail.evaded++;else rail.cleared++;
    eng.lootCash=(eng.lootCash||0)+40;
    eng.combo=(eng.combo||0)+2;
    eng.comboTimer=Math.max(eng.comboTimer||0,4);
    global.EventBus.emit('train:clean',{kind});
    const p=eng.player;
    global.VfxSystem.addFlyingCoin(p.x-eng.cameraX,p.y-104,false);
    global.EventBus.emit('pickup:collected',{type:'coin'});
  }

  global.Rail={create,update,flight,reward,collide,coast};
})(window);