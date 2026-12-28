// An endless run is a sequence of finite encounters. Never advance on a
// kill count alone if the officer or boss that entered this wave still lives.
(function(global){
  'use strict';
  const bosses=['butcher','matriarch','juggernaut','fire_chief','warden','general_z',
    'alpha_butcher','colossus','overlord'];
  const officers=['executioner','plague_doc','commando_z'];
  const cycle=['street','rush','dark','fuel','pack','shield','acid','chorus',
    'dark','rush','pack','acid','shield','fuel','chorus'];
  // Each group enters from one direction. Minus signs flip the flank, a
  // leading asterisk forms an impact column. Spaces between groups are
  // the breathing room for a reload or a change of position.
  const roster={
    street:['ww','-rw','rrw','-ww','rww','-rw'],
    rush:['*rww','-rw','-*rwr','hs','*rww','-hh'],
    pack:['hr','-hr','hhw','-lhr','hl','-hrw'],
    dark:['ws','-lw','-rr','cr','-hw','wlh'],
    fuel:['eww','-fr','wr','-err','frw','-wf'],
    shield:['iw','-rr','ih','-wh','itw','-lw'],
    acid:['pw','-lr','wsp','-rr','ph','-tw'],
    chorus:['cwr','-rh','wch','-tr','rl','-crw'],
    patrol:['wb','-rw','sh','-br','*rww','-hr']
  };
  const names={
    street:['С двух сторон','Both flanks'],rush:['Натиск','Stampede'],pack:['Свора','The pack'],
    dark:['Без света','Lights out'],fuel:['Цепной взрыв','Chain blast'],shield:['Щиты','Shields'],
    acid:['Кислота','Acid'],chorus:['Крик','Siren call'],patrol:['Охрана','Escorts'],boss:['Босс','Boss']
  };
  const species={
    w:'walker',r:'runner',h:'hound_z',l:'leaper',s:'scientist',p:'spitter',c:'screamer',
    b:'bucket',f:'firefighter',t:'tank',i:'riot',e:'exploder'
  };

  function plan(w){
    const boss=w%5===0, patrol=!boss && w%3===0;
    // Count only the waves that used the playlist. Specials on multiples
    // of three and five must not hide a theme for the first half hour.
    const n=w-1, special=Math.floor(n/3)+Math.floor(n/5)-Math.floor(n/15);
    const type=boss?'boss':patrol?'patrol':cycle[(n-special)%cycle.length];
    const goal=boss?1:Math.min(43,11+w*3+(type==='rush'?4:0));
    const leader=boss?bosses[(w/5-1)%bosses.length]:patrol?officers[(w/3-1-Math.floor(n/15))%officers.length]:null;
    return {type,goal,leader};
  }
  function create(e){
    if(e.mode!=='endless')return null;
    const run={stock:{...global.SaveManager.state.ammo},wave:0,cleared:0,officers:0,bosses:0};
    begin(e,run,1);
    return run;
  }
  function begin(e,r,w){
    const spec=plan(w);
    Object.assign(r,spec,{
      wave:w,at:e.time,restUntil:0,unit:null,beat:0,mirror:w%4===0||w%4===3?-1:1,
      next:e.time+.24,leadIn:e.time+(spec.type==='boss' ? .15 : 2.55),bonus:0,
      hpScale:.95+.16*w,maxAlive:Math.min(16,6+Math.floor(w*1.35)),sent:0
    });
    e.endlessWave=w;
    e.endlessWaveGoal=spec.goal;
    e.endlessWaveKills=0;
    e.bossSpawned=false;
    e.bossPhase3Red=false;
    e.blitz=(spec.type==='rush'||spec.type==='patrol')?{carries:0,depth:0,bumpAt:-4}:null;
    e.night=null;
    if(spec.type==='dark'){
      e.night={hits:0,goal:4,flare:null,raid:0,plan:[],lit:0};
      e.blackoutFlickerTimer=.87;
      e._pendingBlackoutDur=9999;
      e._flickerSparkCd=.12;
    }
    global.EventBus.emit('survival:start',{wave:w,kind:spec.type,side:r.mirror});
  }
  function leader(ai,e,r){
    e.bossSpawned=true;
    if(r.type==='boss'){
      ai.spawnBoss(r.leader,r.hpScale*.85,e,r.mirror);
      r.unit=e.getActiveBoss();
      r.next=e.time+3.46;
      global.EventBus.emit('music:mode',{mode:'boss'});
    }else{
      const side=-r.mirror;
      const z=ai.spawnMiniBoss(.9*r.hpScale,e,true,r.wave,r.leader,side);
      r.unit=z;
      const carrier=r.wave<6?'walker':r.wave<12?'bucket':r.wave%2?'hazmat':'riot';
      z.x+=side*150;
      z.eliteCd=1.86;
      global.Hunt.attach(ai,e,z,side,carrier,r.hpScale);
      r.next=e.time+1.6;
    }
  }

  function pack(ai,e,r,room){
    const orders=roster[r.type],step=r.beat++%orders.length;
    const group=orders[step],side=(group.includes('-')?-1:1)*r.mirror;
    const column=group.includes('*');
    let placed=0;
    for(const letter of group){
      if(placed>=room)break;
      const id=species[letter];
      if(!id)continue;
      const fallback=r.wave>6?'runner':'walker';
      const foe=ai._pickWeightedZombie([id],e.elapsed,r)||
        ai._pickWeightedZombie([fallback,'walker'],e.elapsed,r);
      if(!foe)continue;
      const pad=132+placed*(column?113:116);
      ai.spawnZombie(foe,r.hpScale,e,side,pad);
      const z=ai.zombies.at(-1);
      if(column){
        if(!placed)z.point=side;
        z.speed=z.baseSpeed=217-placed*3;
        z.column=true;
      }
      if(e.night)z.stalker=true;
      if(r.wave===1 && r.beat===1){
        // The first pair is already getting up on screen at the cut.
        z.x=e.player.x+Math.min(e.viewWidth*.36,348)+placed*134;
        z._wokeAt=e.time;z._stoodFrom=.18+placed*.37;
        z.stagger=.36;
      }
      placed++;
    }
    r.sent+=placed;
    if(column && placed)global.EventBus.emit('blitz:charge',{side,count:placed});
    const scale=Math.max(.56,1.22-.045*r.wave);
    const gap=[1.58,1.09,2.38,1.46,1.35,2.58][step];
    r.next=e.time+(placed?gap*scale:.19);
  }

  // Pull stragglers back along the invisible part of the same approach.
  // Never teleport a ranged attack, an airborne enemy or a charging boss.
  function catchUp(ai,e,r){
    const left=e.cameraX,right=left+e.viewWidth;
    for(const z of ai.zombies){
      const offset=z.x<left?z.x-left:z.x-right;
      if(Math.abs(offset)<705 || z.x>=left&&z.x<=right || z.jumpZ>0 || z.eliteState ||
          z.duel && z.state!=='chase' || z.attackAnim>0 || z.guardOf)continue;
      const sign=Math.sign(offset),edge=sign>0?right:left;
      if(z.cell){
        if((z.cell.x-edge)*sign<358)continue;
        z.cell.x=edge+176*sign;
      }
      z.x=edge+sign*(z.cell?338:144+((r.beat+Math.floor(z.animTime*7))%4)*68);
    }
  }
  function killed(e,z){
    const r=e.survival;
    if(!r || r.restUntil)return;
    if(r.type==='boss' && r.unit!==z)return;
    e.endlessWaveKills=Math.min(r.goal,e.endlessWaveKills+1);
    if(z===r.unit){
      if(z.isBoss){
        r.bosses++;
        if(e.player.hookPullSource===z){
          e.player.hookPullTimer=0;
          e.player.hookPullSource=null;
        }
        // Killing a leader knocks the nearest escorts off their feet.
        // Unlike a campaign finish, they still have to be dealt with.
        for(const guard of e.zombies){
          if(guard._dead || guard.isBoss || guard.jumpZ>0 || Math.abs(guard.x-z.x)>397)continue;
          guard.stagger=Math.max(.68,guard.stagger||0);
          guard.attackAnim=0;
          guard.strikePending=guard.guardStrikePending=false;
          guard.vx=guard.x>z.x?387:-387;
        }
        e.hitstop=Math.max(e.hitstop,.066);
        global.VfxSystem.spawnDust(z.x,z.y,152,8);
        global.VfxSystem.spawnDust(z.x,z.y,-145,8);
        global.EventBus.emit('boss:collapse',{x:z.x,id:z.type});
        e.addShake(6,.14);
      }else r.officers++;
    }
  }
  function clear(e,r){
    // Leave the score on the last completed wave until the next one starts.
    r.cleared=r.wave;
    r.restUntil=e.time+(r.type==='boss'?3.26:2.18);
    r.bonus=220+(r.wave+1)*75;
    e.lootCash+=r.bonus;
    const p=e.player,fx=global.VfxSystem;
    fx.addFlyingCoin(p.x-e.cameraX,p.y-108,false);
    global.EventBus.emit('survival:cleared',{x:p.x,wave:r.wave});
    if(r.type==='boss')global.EventBus.emit('music:mode',{mode:'combat'});
    if(e.night){
      e.blackoutTimer=e.blackoutFlickerTimer=e._pendingBlackoutDur=0;
      e.night=null;
    }
    // A resupply refills the weapons carried into the run. No new slot,
    // free store inventory or compulsory weapon switch.
    if(r.wave%5===2 || r.wave%5===4 || r.type==='boss'){
      const q=global.PropsSystem;
      q.dropOverdriveCrate(e);
      const crate=q.crates.at(-1);
      crate.runSupply=true;
      crate.life=14;
    }
    if(!p.reloading && !p.inMech){
      const w=global.GameData.getWeaponStats(p.activeWeaponId);
      const mag=p.mags[p.activeWeaponId]||0;
      if(!w.noReload && mag<w.magSize && global.WeaponSystem._getReserve(p,p.activeWeaponId,w)>mag)
        global.WeaponSystem.triggerReload(e);
    }
  }
  function update(ai,e){
    const r=e.survival;
    if(!r)return;
    if(r.restUntil){
      if(e.time>=r.restUntil)begin(e,r,r.wave+1);
      return;
    }
    catchUp(ai,e,r);
    if(r.unit?.cell)global.Hunt.sync(e,r.unit);
    const alive=ai.zombies.length,leaderPending=r.leader&&!r.unit;
    if(e.endlessWaveKills>=r.goal && !leaderPending && (!r.unit||r.unit._dead) && !alive){
      if(e.player.hp>0)clear(e,r);
      return;
    }
    if(leaderPending && e.time>=r.leadIn && alive<=r.maxAlive-2){
      leader(ai,e,r);
      return;
    }
    if(r.type==='boss'){
      if(!r.unit || r.unit._dead || e.time<r.next || alive>=4 || r.unit.exhaustedTimer>0)return;
      const side=r.beat++%2?-1:1;
      const id=ai._pickWeightedZombie(['walker','runner','hound_z'],e.elapsed,r);
      if(id)ai.spawnZombie(id,r.hpScale,e,side,127);
      r.next=e.time+3.94;
      return;
    }
    if(e.time<r.next)return;
    const limit=Math.min(r.maxAlive,r.goal-e.endlessWaveKills)-(leaderPending?2:0);
    if(alive<limit)pack(ai,e,r,limit-alive);
  }
  function hud(e,ru){
    const r=e.survival,remaining=r.restUntil-e.time;
    const wave=ru?'Волна ':'Wave ';
    const title=type=>names[type][ru?0:1];
    if(r.restUntil){
      const next=plan(r.wave+1);
      const text=remaining>1.17?(ru?'Чисто  +$':'Clear  +$')+r.bonus:
        (r.wave+1)+' · '+title(next.type);
      const progress=Math.max(0,100*remaining/(r.type==='boss'?3.26:2.18));
      return {text,progress,regroup:remaining>1.17?'done':'incoming'};
    }
    const progress=Math.min(100,Math.round(e.endlessWaveKills/r.goal*100));
    const count=Math.max(r.goal-e.endlessWaveKills,e.zombies.length);
    let text=e.time-r.at<2.32?r.wave+' · '+title(r.type):
      wave+r.wave+' · '+e.endlessWaveKills+'/'+r.goal;
    if(e.time-r.at>2.32 && e.night){
      const n=e.night;
      text=r.wave+' · '+(n.flare ? (ru?'Факел ':'Flare ')+Math.ceil(n.flare.life)+(ru?' с':'s') :
        (ru?'В луче ':'In beam ')+n.hits+'/'+n.goal);
    }
    if(r.type==='boss' && r.unit?._dead)text=(ru?'Охрана':'Guards')+' ×'+count;
    else if(r.type==='patrol' && r.unit && !r.unit._dead && count<=2)text=ru?'Добей элиту':'Finish the elite';
    return {text,progress};
  }
  global.Survival={create,update,killed,hud,plan};
})(window);
