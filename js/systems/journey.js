(function(global){
  'use strict';
  // One running simulation. The coordinates used by the set pieces are
  // local to a district. At its arch we translate camera and feet together.
  const path=global.Itinerary, kit=global.TrailKit;
  const count=n=>Number.isSafeInteger(n)&&n>=0 ? n : 0;
  const pick=(ru,en)=>global.I18n.getLang()==='ru'?ru:en;
  const train=m=>m?.type==='subway_train';
  // After the core goes down follow the evacuation patrols. They do not
  // touch story flags, chapter rewards, records or leaderboard scores.
  const patrol=global.Patrol.stop;
  const patrolOrders={
    hunt_elites:['Охрана перекрыла путь к паромам. Найди старшего.','The guards cut off the ferries. Find their leader.'],
    subway_train:['На крышах эвакуируют людей. Не дай стае добраться до люков.','People are leaving by rail. Keep the pack away from the hatches.'],
    boss:['На частоте дозора снова тишина. Проверь, что стало с отрядом.','The patrol went silent. Find out what happened.'],
    reach:['У патруля кончаются патроны. Пробейся к рации.','The patrol is low on ammo. Reach their radio.'],
    defend:['Пока горит маяк, паром найдёт причал. Удержи генератор.','The ferry needs that beacon. Keep the generator running.'],
    bio_retrieval:['На пароме ждут лекарства. Верни кейсы диспетчеру.','The ferry needs medicine. Return the cases to the drone.'],
    blackout_hold:['Погасли огни для посадки. Зажги линию от первого столба.','The boarding lights went out. Start at the first lamp.'],
    convoy:['Последняя машина с людьми. Прикрой её на пути к парому.','Escort the last truck of evacuees to the ferry.'],
    blitz:['Проход забит. Толкай тележки в толпу и следуй за ними.','The way is blocked. Send the carts in and run behind them.'],
    purge_nests:['В подвале снова кладка. Уничтожь её до отхода парома.','A fresh brood in the cellar. Clear it before the ferry sails.']
  };
  function story(post,tour,ru){
    const i=ru?0:1;
    if(!tour)return post.line[i];
    if(post.brief)return post.brief[i];
    const line=patrolOrders[path.mission(post.id).type];
    return (post.area?.[i]||((ru?'Дозор ':'Patrol ')+tour))+' · '+line[i];
  }
  function memory(raw){
    if(!raw||typeof raw!=='object'||!Object.prototype.hasOwnProperty.call(path.byId,raw.id))return null;
    const tour=count(raw.patrol);
    if(tour && (tour>1e8||!patrol(tour,raw.id)))return null;
    const gear=global.GameData.WEAPON_MAP;
    const weapon=id=>typeof id==='string' && Object.prototype.hasOwnProperty.call(gear,id);
    const stock=map=>Object.fromEntries(Object.entries(map&&typeof map==='object'?map:{})
      .filter(([id,k])=>weapon(id)&&Number.isSafeInteger(k)&&k>=0)
      .map(([id,k])=>[id,Math.min(9999,k)]));
    return {
      people:global.LiftCrew.mask(raw.people),relieved:raw.relieved===true,
      trophy:global.Trophies.memory(raw.trophy),
      support:Number.isSafeInteger(raw.support)&&raw.support>=0&&raw.support<=3?raw.support:undefined,
      rescued:raw.rescued===true,aidUsed:raw.aidUsed===true,
      tape:count(raw.tape)<=9?count(raw.tape):0,
      beacons:tour===1 && raw.id==='d19_m0' && !!raw.beacons,
      way:raw.atSite?global.Waypoints.valid(raw.way):null,
      id:raw.id,atSite:!!raw.atSite,atBoss:!!raw.atSite&&!!raw.atBoss,arrived:!!raw.arrived,patrol:tour,
      walked:count(raw.walked),attempt:count(raw.attempt),
      pressure:Math.max(0,Math.min(1,Number(raw.pressure)||0)),
      hp:Math.min(10000,count(raw.hp))||undefined,maxHp:Math.min(10000,count(raw.maxHp))||undefined,
      activeWeaponId:weapon(raw.activeWeaponId)?raw.activeWeaponId:undefined,
      manual:!!raw.manual,eagleHits:Math.min(2,count(raw.eagleHits)),
      mags:stock(raw.mags),fieldStock:stock(raw.fieldStock)
    };
  }
  function further(newer,older){
    const a=memory(newer),b=memory(older);
    if(!a||!b)return a||b;
    const progress=m=>m.patrol?path.stops.length+m.patrol:path.byId[m.id].index;
    const diff=progress(a)-progress(b);
    a.people=b.people=a.people|b.people;
    if(a.rescued || b.rescued)a.rescued=b.rescued=true;
    if(diff!==0)return diff>0?a:b;
    if(a.id===b.id && (a.aidUsed||b.aidUsed))a.aidUsed=b.aidUsed=true;
    if(a.atSite!==b.atSite)return a.atSite?a:b;
    if(a.beacons!==b.beacons)return a.beacons?a:b;
    if(a.atBoss!==b.atBoss)return a.atBoss?a:b;
    if((a.way?.n||0)!==(b.way?.n||0))return (a.way?.n||0)>(b.way?.n||0)?a:b;
    if(a.arrived!==b.arrived)return a.arrived?a:b;
    // An older client at the identical checkpoint knows nothing about
    // modules. Use a whole kit snapshot. Never add two charge counts.
    if(a.id===b.id&&!a.trophy&&b.trophy)a.trophy=b.trophy;
    return a;
  }
  function options(retry=false){
    const sm=global.SaveManager,s=sm.state;
    const stage=sm.getDayStageState(s.unlockedDay);
    let mem=s.journey;
    // The old final-day code removed both pins to let players replay it.
    // The recorded result still identifies a finished story. An unfinished
    // run or a checkpoint on that day takes precedence over this migration.
    if(!mem&&s.unlockedDay===30&&s.dayStars?.[30]>0&&
       (!stage.clearedCount||!stage.activeMission)){
      mem=memory({id:patrol(1).id,patrol:1});
    }
    const patrolNo=count(mem?.patrol);
    let mission=patrolNo?path.mission((patrol(patrolNo,mem.id)||patrol(patrolNo)).id):stage.activeMission;
    if(!mission){
      // A legacy merged save may already have every pin on the current page.
      for(let d=(s.unlockedDay||1)+1;d<=30&&!mission;d++)mission=sm.getDayStageState(d).activeMission;
      if(!mission)mission=path.mission('d30_m1');
    }
    const resume=mem?.id===mission.missionId ? mem:null;
    return {mode:'campaign',mission,journey:true,retry,resume};
  }
  function cover(ru){
    const {mission,resume}=options(),tour=count(resume?.patrol);
    const post=tour?patrol(tour,mission.missionId):path.byId[mission.missionId];
    const n=resume?.way?.n||0;
    const fresh=!tour&&!post.index&&!n;
    let hint=story(post,tour,ru);
    const say=(a,b)=>ru?a:b;
    if(fresh){
      hint=say('На бумажном кораблике записка. «Если вы живы, зажгите два огня».',
        'A paper boat carries a note. “If you’re alive, light two lamps.”');
    }else if(resume?.atBoss){
      hint=say('За воротами главарь. Уходи с линии удара и стреляй, пока он открыт.',
        'The boss is past the gate. Dodge the strike and fire as it recovers.');
    }else if(resume?.beacons){
      hint=say('Оба огня горят. Проведи буксир мимо кранов к людям на берегу.',
        'Both lamps are lit. Guide the tug past the cranes to the survivors.');
    }else if(n){
      if(!post.index)hint=say('Бочка взорвалась. Берегись бегуна со спины. Впереди ящик с дробовиком.',
        'The drum blew. Watch for a runner behind you. A shotgun is up ahead.');
      else switch(mission.type){
        case 'subway_train':
          hint=say((['Первая','Вторая','Третья','Четвёртая'][n-1]||'Последняя')+
            ' лебёдка позади. Иди по крышам к кабине.',
            'Winch '+n+' is clear. Cross the rooftops to the driver’s cab.');
          break;
        case 'reach':
          hint=say('Ты за баррикадой. Иди вперёд и не дай орде зайти со спины.',
            'Past the barricade. Move on and keep the horde off your back.');
          break;
        case 'blackout_hold':
          hint=say('Горит фонарь № '+n+'. Веди зомби в луч, чтобы зажечь следующий.',
            'Lamp '+n+' is lit. Draw them into the beam to light the next one.');
          break;
        case 'blitz':
          hint=say('Тележка осталась позади. Держи темп и доберись до выхода.',
            'The cart is behind you. Keep moving and reach the exit.');
          break;
        case 'bio_retrieval':
          hint=say('Дрон забрал груз. Найди контейнер № '+(n+1)+' и принеси к дрону.',
            'Cargo received. Bring case '+(n+1)+' back to the drone.');
          break;
        case 'purge_nests':
          hint=say('Гнездо № '+n+' уничтожено. Найди следующее и бей в сердцевину.',
            'Nest '+n+' is down. Find the next one and hit its core.');
          break;
        case 'defend':
          hint=say('Отбито волн — '+n+'. Убивай заражённых для заряда. Беги к подсвеченному люку.',
            n+' waves cleared. Kill infected for power, then run to the lit hatch.');
          break;
        case 'convoy':
          hint=say('Половина пути позади. Держись рядом с фургоном и защищай двери.',
            'Halfway there. Stay with the van and defend its doors.');
          break;
      }
    }
    const step=tour?(tour-1)%6+1:post.index+1;
    return {
      tour,step,day:mission.day,total:tour?6:path.stops.length,
      name:post.name[ru?0:1],area:post.area?.[ru?0:1],hint,
      action:fresh?say('Начать путь','Set out'):tour?say('В дозор','Patrol'):say('Продолжить путь','Continue')
    };
  }
  function begin(e,o){
    if(!o.journey||e.mode!=='campaign'||e.isReplay)return null;
    let post=path.byId[e.dayConfig?.missionId];
    if(!post)return null;
    const mem=o.resume, tour=count(mem?.patrol);
    if(tour){
      post=patrol(tour,post.id)||post;
      e.dayConfig=global.Patrol.adapt(e.dayConfig,tour);
    }
    // A site checkpoint is separate from the preceding strip of road.
    const arrival=!!post.length && !mem?.atSite;
    const n=count(mem?.tape);
    const tape=n>0&&n<=9&&n<=global.SaveManager.state.signals?{n,seen:0,quiet:0}:null;
    return {post,tape,people:global.LiftCrew.mask(mem?.people),rescued:!!mem?.rescued,patrol:tour,mode:arrival?'road':'field',enterAt:0,walked:count(mem?.walked),
      returning:!!o.retry,number:tour?63+tour:post.index+1,roadKills:0,fieldAt:0,
      pressure:Math.max(0,Math.min(1,Number(mem?.pressure)||0)),attempt:count(mem?.attempt),
      leg:0,alert:0,opened:0,cue:null,after:null,carry:o.carry||null};
  }
  function following(t){
    if(t.patrol)return patrol(t.patrol+1);
    return path.next(t.post)||patrol(1);
  }
  function mark(e,atSite,next=false){
    const t=e.journey,post=next?t.after:t.post;
    global.SaveManager.state.journey={
      support:!next&&t.crew?.saved?t.crew.boxes+Number(!!t.crew.supply):undefined,
      relieved:!next&&!!t.relieved,
      people:t.people,rescued:t.rescued,aidUsed:!next&&!!t.pup?.issued,
      trophy:global.Trophies.snapshot(t,next),
      tape:t.tape?.n||0,
      beacons:!next&&!!t.ferry?.reply,
      way:atSite?t.way||null:null,
      id:post.id,atSite,atBoss:!next&&!!t.atBoss,arrived:!next,walked:Math.round(t.walked),attempt:next?0:t.attempt,
      patrol:next && (t.patrol||t.post.id==='d30_m1')?t.patrol+1:t.patrol,
      pressure:Math.round(t.pressure*100)/100,...kit.snapshot(e.player)
    };
  }
  function cue(e,name,line,time=3.45){
    e.journey.cue={name,line,start:e.time,end:e.time+time};
  }
  function clearCaptions(e){
    const u=global.GameUI;
    if(!u?._hudEl)return;
    u._waitingCall=null;u._radioVisibleUntil=u._bannerVisibleUntil=0;
    for(const id of ['hud-radio','hud-banner','toast'])u._hudEl(id)?.classList.add('hidden');
  }
  function enter(e,opts){
    const t=e.journey,p=e.player,old=t.carry;
    t.carry=null;
    clearCaptions(e);
    t.site=p.x;
    if(e.rail)global.RoofRun.install(e,t);
    global.Breakthrough.install(e,t);
    global.Intercept.install(e,t);
    global.Dynamo.install(e);
    global.BossEntry.install(e,t,opts.resume);
    global.ReactorGrid.install(e);
    t.entry=t.site-t.post.length;
    t.lengthIn=t.post.length+(old?.out||0);
    if(t.post.length)e.worldLeft=t.entry-100;
    kit.equip(e,old?.player,opts.resume);
    if(e.onRoad){
      // Set pieces stay parked until the player reaches their marker.
      p.x=t.entry+(old?.over||0);
      t.blackout=e.blackoutFlickerTimer;
      e.blackoutFlickerTimer=0;
      e.trainSpeedMult=train(e.dayConfig)?0:1;
      if(e.companion)e.companion.x=p.x-85;
      t.before=old?.plate;
      // The next wall has been moving since it first came into view.
      // Keep that age separate from AI timers and the mission clock.
      t.sceneryAt=old?.previewAge||0;
      e.cameraX=p.x-e.viewWidth*.36;
      global.March.create(e,t);
      kit.place(e,t);
      if(t.delivery&&old?.caseIcon)t.delivery.icon=old.caseIcon;
      e._radioEvents=e._radioEvents.filter(ev=>ev.t>0);
    }
    if(old){
      const prev=old.player;
      e.cameraX=p.x-old.screen*e.viewWidth;
      e.keys=old.keys;e.lastMoveDir=old.dir;e.touchState=old.touch;
      e.pointerShooting=old.mouse;
      if(e.keys.nextShot)e.keys.nextShot=null;
      for(const field of ['vx','animTime','animDir','facing','walkDistance','_moveBlend','_leanBlend',
        'dashTimer','dashCdTimer','dashDir','jumpZ','jumpVz','landSquash','_stepPhase','_prevWantShoot']){
        if(prev[field]!=null)p[field]=prev[field];
      }
      if(p.activeWeaponId===prev.activeWeaponId){
        for(const k of ['reloading','reloadTimer','reloadTotal','fireCooldown','shotKickAnim',
          'recoilOffset','barrelHeat','overchargeRounds','_activeReloadTried','shotStanceIdx','shotStanceShots'])
          if(prev[k]!=null)p[k]=prev[k];
      }
      if(e.companion&&old.dog){
        const dog=e.companion;
        dog.x=p.x+(old.dog.x-prev.x);dog.walkDistance=old.dog.walkDistance;
        dog.facing=old.dog.facing;dog.moveBlend=old.dog.moveBlend;
      }
      e.combo=old.combo;e.comboTimer=old.time;e.furyTimer=old.fury;
      for(const k of Object.keys(old.buffs))global.PropsSystem[k]=old.buffs[k];
      t.approachHeight=old.height;
      ground(e,old.height);
      global.Crossing.enter(e,old);
    }
    global.FerryRun.enter(e,t,opts.resume);
    global.Crossing.protect(e,t);
    global.Waypoints.resume(e,t,opts.resume);
    if(e.convoyVan)global.Roadside.install(e);
    if(t.push?.dark)global.Climber.install(e,t,t.push);
    global.Rescue.enter(e,t,old,opts.resume);
    global.LiftCrew.enter(e,t,opts.resume);
    global.Relief.enter(e,t,opts.resume);
    global.Trophies.enter(e,t,opts.resume);
    if(e.onRoad){
      global.Wire.install(e,t);
      global.Runaway.install(e,t);
      global.Hurdle.install(e,t);
    }
    if(!e.onRoad&&!t.way)global.Breakthrough.start(e,t);
    if(t.returning || t.way || (opts.resume?.atSite||opts.resume?.beacons)&&t.post.index>0){
      // A checkpoint never starts fighting while its owner is away.
      t.wait=true;
      p._prevWantShoot=false;
      const name=t.post.name[global.I18n.getLang()==='ru'?0:1];
      const hint=opts.hint || (name+pick(' · Двигайся или стреляй',' · Move or fire'));
      cue(e,pick('Контрольный пост','Checkpoint'),hint,opts.hint?3.4:1.55);
      if(t.returning&&!opts.fromExit)t.attempt++;
    }
    const next=following(t);
    if(next.ferry)global.FerryRun.preload();
    const nextMission=path.mission(next.id);
    // A roof has a fixed terminus. Let wide screens see the next district
    // on approach, before awarding anything or triggering the next post.
    if(t.roof){
      t.gate=t.roof.finish+807;
      t.after=next;t.next=nextMission;
    }
    // Decode the other side of the arch while the current road is in use.
    global.GameRenderer.ensureAssetLoaded?.(global.GameData.BIOMES[nextMission.biome]?.bg);
    if(train(nextMission))global.GameRenderer.ensureAssetLoaded?.('train_car_comic');
    t.lastX=p.x;
    t.lastHP=p.hp;
    t.lastKills=0;
    if(!e.onRoad)t.fieldAt=e.time;
    mark(e,!e.onRoad);
    global.SaveManager.save();
    global.EventBus.emit('journey:entry',{post:t.post,road:e.onRoad,retry:t.returning});
  }
  function ground(e,y){
    const delta=y-e.groundY;
    if(Math.abs(delta)<.01)return;
    e.groundY=e.laneTop=e.laneBottom=e.player.y=y;
    for(const z of e.zombies)z.y=y+(z.floorOffset||0);
    e._shiftGround(delta);
  }
  function pocket(e){
    const sm=global.SaveManager,s=sm.state;
    sm._ensureDailyTasksReset?.();
    s.coins+=Math.round(e.lootCash);s.gems+=e.lootGems||0;
    s.totalKills+=e.kills;s.dailyKillsToday=(s.dailyKillsToday||0)+e.kills;
    e.kills=e.lootCash=e.lootGems=0;
  }
  function secure(e,field=true){
    if(field)e.journey.fieldKills=(e.journey.fieldKills||0)+e.kills;
    pocket(e);
    e.journey.lastKills=0;
    mark(e,field);
    global.SaveManager.save();
  }
  function arrive(e){
    const t=e.journey;
    if(t.wreck?.wheel&&t.wreck.wheel.fade==null)t.wreck.wheel.fade=e.time;
    t.mode='field';
    t.fieldAt=e.time;
    t.roadKills=e.kills;
    // Keep attackers, projectiles, ammo and injuries. Only the local
    // objective counter and clocks start here. No idle spawn debt.
    t.roadTime=e.time;
    pocket(e);e.elapsed=0;
    e.blackoutFlickerTimer=t.blackout||0;
    e.trainSpeedMult=1;
    t.attempt=0;
    t.lastKills=0;
    global.FieldLog.start(e);
    global.Breakthrough.start(e,t);
    mark(e,true);
    global.SaveManager.save();
    global.EventBus.emit('journey:site',{post:t.post});
    e.onHudUpdate?.(true);
  }
  // Bank exactly once. A reload on the way out resumes on the safe side
  // of the gate. The same checkpoint is used by automatic recovery.
  function bank(e){
    const t=e.journey,p=e.player;
    t.after=following(t);
    t.mode='out';t.wonAt=e.time;t.from=p.x;
    global.Trophies.bank(e,t);
    if(!t.roof)t.gate=p.x+(e.shore?global.Shore.departure:Math.round(Math.max(682,Math.min(915,e.viewWidth*.75))));
    // Give the shutter that released the boss a real place on this
    // side of the arch. Never put it in front of the next district.
    const door=t.approach;
    if(door&&door.x-t.gate<870)t.gate=Math.max(t.gate,door.x+282);
    t.next=path.mission(t.after.id);
    e.worldWidth=Math.max(e.worldWidth,t.gate+680);
    // Road loot was already saved when the checkpoint was reached.
    e._radioEvents.length=0;
    e.blackoutFlickerTimer=e._scheduledBlackoutAt=0;
    e.blackoutTimer=Math.min(e.blackoutTimer,1.15);
    if(e.rail){
      e.rail.arc=null;e.trainBrakeState='cruise';
      for(const z of e.zombies){
        const ride=z.railJump;
        if(ride)ride.release=Math.min(ride.release,ride.car.age+.098+ride.index*.047);
        z._trainBrakeMarked=false;
      }
    }
    if(e.shore){e.shore.phase='advance';t.zoom=1;}
    p.invuln=Math.max(p.invuln,.8);
    clearCaptions(e);
    mark(e,false,true);
    global.GameRenderer.prepareMission(t.next,t.next.biome,'campaign');
    if(!global.DayZBattle?.enabled())global.Walker2D?.prefetch(t.next.pool);
    global.EventBus.emit('journey:clear',{post:t.post,next:t.after});
  }
  function cross(e){
    const t=e.journey,props=global.PropsSystem;
    const carry={
      out:t.gate-t.from,near:global.Crossing.take(e),kick:e.cameraImpulse,hurt:e.hurtFlash,
      plate:global.Passage?.describe(e,t.gate),height:e.groundY,
      previewAge:Math.max(0,e.time-(t.roof?.dockingAt??t.wonAt)),caseIcon:t.ahead?.delivery?.icon,
      over:e.player.x-t.gate,player:e.player,dog:e.companion,pup:t.pup,
      screen:(e.player.x-e.cameraX)/e.viewWidth,dir:e.lastMoveDir,
      keys:e.keys,touch:e.touchState,mouse:e.pointerShooting,
      combo:e.combo,time:e.comboTimer,fury:e.furyTimer,
      buffs:{shieldTimer:props.shieldTimer,dmgBoostTimer:props.dmgBoostTimer,speedTimer:props.speedTimer}
    };
    // Loose change and enemies dealt with after the signal are still part
    // of this road, but never earn a second objective reward.
    const s=global.SaveManager.state;
    pocket(e);
    mark(e,false,true);
    global.EventBus.emit('journey:cross',{from:t.post,to:t.after});
    e.startMission({mode:'campaign',journey:true,mission:t.next,resume:s.journey,carry});
  }
  function fall(e){
    if(e._finish?.returning)return;
    const t=e.journey;
    global.AudioEngine?.stopAllStreams?.();
    e._finish={victory:false,returning:true,seconds:1.04,time:0};
    e.hitstop=0;
    t.cue=null;
    const job=e.convoyVan?.job;
    const hint=t.mode==='out'?
      ['Участок пройден. Дальше — '+t.after.name[0]+'.','Area clear. Up next — '+t.after.name[1]+'.']:
      job?.kind==='push'?
      ['Зайди за фургон и иди вправо. Толчок сорвёт зажим.','Get behind the van and move right to free the wheel.']:
      job?.cart?
      ['Подойди к тележке и вернись к дверце. Рывок включит лебёдку.',
        'Reach the cart and return to the door. Dash back to engage the winch.']:
      t.ferry&&t.locked?
      ['Вернись к первому огню. Буксир прикроет тебя.','Relight the first lamp. The tug will cover you.']:
      e.route?.posts?.current?.kind==='laser'?
      ['Отойди за жёлтую черту. Луч ударит по стае.','Get behind the yellow line. The beam will hit the pack.']:
      e.getActiveBoss()?.type==='general_z'?
      ['При выпаде отходи, не отпуская огонь. Так ты собьёшь его клинок.','Back up and keep firing during his lunge to knock the blade aside.']:
      e.generator?.dynamo && t.mode==='field'?
      ['Убивай у генератора. Наступи на подсвеченный люк, чтобы запереть стаю.',
        'Fight near the generator. Step on the lit hatch to seal it.']:
      t.raid && t.mode==='field'?
      ['Догони броневик. С подножки можно сбить защиту офицера.',
        'Catch the step on the truck to break the next officer’s shield.']:
      t.roof && t.mode==='field'?
      ['Дойди до катушки и отступи с тросом до стрелки. Можно стрелять на ходу.','Reach the reel and pull the cable back to the arrow. Keep firing as you move.']:
      t.push && t.mode==='field'?(t.push.dark?
      ['Четыре убийства в луче зарядят следующий фонарь.','Four kills in the beam charge the next lamp.']:
      ['Толкни тележку вправо и прорывайся за ней.','Push a cart and follow it through the pack.']):
      t.grid && e.bossSpawned?
      ['Отступи на жёлтый контакт и стреляй, пока босс на коленях.','Back onto a gold contact. Fire while the boss is down.']:
      e.travelling?(t.locked?
      t.circuit?.gear==='drum'?
      ['Отступи к лебёдке и беги за катком. Он вынесет ворота.','Back up to the winch. Follow the roller through the gate.']:
      t.circuit?.gear==='cold'?
      ['У вентиля развернись и беги прямо сквозь замёрзшую стаю.','At the valve, turn back and run through the frozen pack.']:
      ['Вернись к мигающему щитку. Разряд ударит по стае.','Get back to the flashing switch to shock the pack.']:
      ['Отходи с огнём. Как только путь свободен, иди вправо.','Fire as you retreat. Move right when the road clears.']):
      global.GameUI?._defeatInstruction?.(e);
    t.hint=hint?.[global.I18n.getLang()==='ru'?0:1];
    global.SaveManager.state.gems+=e.lootGems||0;
    global.SaveManager.recordDefeat(e.kills,e.lootCash,0,true);
    global.EventBus.emit('journey:fall',{post:t.post});
  }
  function restart(e){
    const opts=options(true);
    opts.hint=e.journey.hint;
    // The objective and its reward are already safe on an exit road.
    // Defeat here must not use a retry at the next, untouched encounter.
    opts.fromExit=e.journey.mode==='out';
    e.pointerShooting=false;e.keys={};
    global.resetAllInputs?.();
    e.startMission(opts);
  }
  function ready(e){
    const t=e.touchState,k=e.keys;
    if(t.left||t.right||t.fire||t.moveTap||t.fireTap||e.pointerShooting||e.player.dashTimer>0||
      k.KeyA||k.KeyD||k.ArrowLeft||k.ArrowRight||k.Space||k.KeyJ||k.fireTap||k.pointerTap||k.moveTap){
      e.journey.wait=false;
      return true;
    }
    return false;
  }
  // A slow group that has fallen more than a screen behind waits on
  // its stretch of asphalt. It still has the same wounds, loot and identity
  // when Alex turns back. It cannot consume all slots on a long street.
  function stragglers(e,t){
    const parked=t.parked||(t.parked=[]),live=e.zombies;
    const edge=e.cameraX,limit=Math.min(edge-390,e.player.x-Math.max(1010,e.viewWidth*.94));
    for(let i=live.length-1;i>=0;i--){
      const z=live[i];
      if(z.x>limit||z._dead||z.isBoss||z.isMiniBoss||z.isHuntTarget||z.ride||z.railJump||z.trainLaunched||z._trainBrakeMarked||
         z.jumpZ>0||z.stagger>0||z.burnTimer>0||z.flinchTimer>0||z.attackAnim>0||
         z===e.player.hookPullSource||z===e.player.screamerPullSource)continue;
      live.splice(i,1);
      parked.push(z);
    }
    for(let i=parked.length-1;i>=0;i--){
      const z=parked[i];
      if(z.x<edge-137)continue;
      parked.splice(i,1);
      z.y=e.groundY;
      z.attackTimer=Math.max(.31,z.attackTimer||0);
      if(!z._dead&&z.hp>0)live.push(z);
    }
  }
  function pace(e,t,step,hurt,near){
    if(t.mode!=='field'||e.shore)return;
    const ai=global.EnemySystem;
    if(t.push||t.roof)stragglers(e,t);
    // Pause only unsolicited reinforcements, never an announced attack.
    // Wait for the close-range fight to resolve, then let a reload breathe.
    if(t.pressure>.68 && (hurt>=7||near>=3) && !(e.time<t.restUntil))t.pushed=true;
    if(t.pushed&&near===0 && !(e.time<t.recoverAt)){
      t.pushed=false;
      const span=1.38+1.12*t.pressure;
      t.restUntil=e.time+span;
      t.recoverAt=e.time+11.5;
      ai.spawnTimer=Math.max(ai.spawnTimer,span);
      t.pressure*=.69;
    }
  }
  function before(e,step){
    const t=e.journey,p=e.player;
    if(t.roof&&t.mode==='field')global.RoofRun.advance(e,step);
    if(t.mode==='road'){
      if(t.approachHeight!=null){
        const y=e._computeGroundY(e.viewWidth,e.viewHeight);
        const f=Math.max(0,Math.min(1,(p.x-t.entry)/Math.min(t.post.length*.68,853)));
        ground(e,Math.round(t.approachHeight+(y-t.approachHeight)*f*f*(3-2*f)));
        if(f===1)t.approachHeight=null;
      }
      global.March.before(e,t,step);
    }else if(t.mode==='out'){
      if(train(e.dayConfig)){
        global.Rail.coast(e);
        e.trainSpeedMult=Math.max(0,e.trainSpeedMult-1.42*step);
        e.trainScrollX+=920*step*e.trainSpeedMult;
      }
      if(e.shore && t.zoom>0){
        const z=Math.min(1,(e.time-t.wonAt)/1.82);
        t.zoom=1-z*z*(3-2*z);
        global.refreshGameViewport?.(true);
      }
    }
    if(t.cue && t.cue.end<e.time)t.cue=null;
    if(t.cable)global.Wire.tick(e,t);
    if(t.tape)global.Transmissions.playback(e,step);
    // Pressure is a timing signal. It never makes a shot do less damage.
    const hurt=Math.max(0,t.lastHP-p.hp);
    const kills=Math.max(0,e.kills-t.lastKills);
    const near=e.zombies.reduce((n,z)=>n+(!z._dead&&Math.abs(z.x-p.x)<253?1:0),0);
    t.pressure=Math.max(0,Math.min(1,t.pressure+hurt/p.maxHp*1.12+
      kills*(near?.041:.013)+step*(near>=3?.14:near===0?-.069:-.018)));
    pace(e,t,step,hurt,near);
    t.lastHP=p.hp;t.lastKills=e.kills;
    if(t.heroLevel<global.SaveManager.state.heroLevel){
      const max=p.maxHp;
      kit.tune(e);
      t.gain={at:e.time,text:pick('Ур. ','Lv. ')+t.heroLevel+'   +'+(p.maxHp-max)+' HP'};
    }
  }
  function update(e,dt){
    const t=e.journey,p=e.player;
    global.Crossing.update(e,t);
    global.Trophies.update(e,t);
    if(t.ferry)global.FerryRun.follow(e,t,dt);
    if(t.hurdle)global.Hurdle.tick(e,t,t.hurdle);
    if(t.pup)global.Rescue.update(e,t,dt);
    if(t.crew)global.LiftCrew.update(e,t,dt);
    if(t.relief)global.Relief.update(e,t,dt);
    if(t.approach && t.mode==='field')global.BossEntry.before(e,t);
    if(t.push && t.mode==='field')global.Breakthrough.step(e,t,dt);
    if(t.roof && t.mode==='field' && !e._finish && p.hp>0)global.RoofRun.tick(e,t);
    if(t.grid && t.mode==='field')global.ReactorGrid.tick(e,t);
    const dx=Math.abs(p.x-t.lastX);
    if(dx<98)t.walked+=dx;
    t.lastX=p.x;
    if(t.delivery && !t.delivery.issued)kit.collect(e,t);
    if(t.mode==='field' && !e._finish && p.hp>0)global.Waypoints.update(e,t);
    if(e.onRoad){
      global.March.update(e,t,dt);
      if(t.wreck)global.Runaway.update(e,t,dt);
      if(p.x>=t.site-1 && !t.locked)arrive(e);
    }else if(e.atExit && p.x>=t.gate){
      cross(e);
      return true;
    }
    return false;
  }
  function camera(e,dt){
    const t=e.journey,p=e.player;
    const reverse=t.locked||p.vx<-1||p.facing<0&&Math.abs(p.vx)<1;
    const w=e.viewWidth;
    const chased=t.circuit?.live && t.circuit.fired==null && reverse;
    const roll=t.circuit?.gear==='drum'&&t.circuit.fired!=null&&e.time-t.circuit.fired<2.5;
    // A counter-step must leave the oncoming wheel in view, even on a
    // narrow screen. Resume normal framing after it passes the player.
    const tyre=t.wreck?.at!=null&&(!t.wreck.wheel?.out||e.time-t.wreck.kick<.7);
    const ratio=tyre?.315:roll?.283:chased?.412:reverse?.592:.36;
    const target=p.x-w*ratio;
    const x=e.cameraX+(target-e.cameraX)*(1-Math.exp(-dt*(e.atExit?3.9:4.7)));
    e.cameraX=Math.max(p.x-w*.76,Math.min(p.x-w*.225,x));
  }
  function face(e,p,mx){
    // Retreat on the same two controls. A target close behind takes
    // priority. An explicit mouse or thumb-stick direction always wins.
    if(!mx)return mx;
    const g=e.journey?.grid;
    if(g && (g.active||e.time-g.last?.spent<1.46)){
      const target=e.getActiveBoss(),dir=Math.sign((target?.x??p.x)-p.x);
      if(dir && Math.abs(target.x-p.x)<Math.min(744,e.viewWidth*.69) &&
         !e.zombies.some(z=>z!==target&&!z._dead&&z.hp>0&&Math.abs(z.x-p.x)<182&&Math.sign(z.x-p.x)!==dir))return dir;
    }
    if(mx===p.facing)return mx;
    let front=Infinity,back=Infinity;
    for(const z of e.zombies){
      if(z._dead||z.hp<=0)continue;
      const d=(z.x-p.x)*p.facing;
      if(d>0)front=Math.min(front,d);
      else back=Math.min(back,-d);
    }
    const reach=e.journey?.locked?Math.min(640,e.viewWidth*.61):Math.min(440,e.viewWidth*.41);
    if(front<reach && front<back*1.18 && back>99)return p.facing;
    return mx;
  }
  function hud(e,ru){
    const t=e.journey;
    if(e.atExit){
      const target=t.after.name[ru?0:1];
      const m=Math.max(1,Math.ceil(global.Itinerary.meters(t.gate-e.player.x+t.after.length)));
      const storyEnd=t.post.id==='d30_m1'&&!t.patrol;
      return {lead:storyEnd?(ru?'Город спасён':'City saved'):target,
        goal:(storyEnd?(ru?'В дозор':'Patrol'):(ru?'К посту':'Post'))+' '+m+(ru?' м →':'m →'),
        pct:100-100*(t.gate-e.player.x+t.after.length)/(t.gate-t.from+t.after.length)};
    }
    return t.ferry?global.FerryRun.hud(e,t,ru):global.March.hud(e,t,ru);
  }
  global.Journey={story,cover,patrol,memory,further,secure,options,begin,enter,bank,fall,restart,ready,before,update,camera,face,hud,cue};
})(window);
