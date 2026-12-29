// Contacts in the lane. The front pair can press an attack together, while
// the rest bunch up behind them. Fast runners may overtake out of bite range.
(function(global){
  'use strict';
  const left=[],right=[];
  const ascending=(a,b)=>a.x-b.x;
  const descending=(a,b)=>b.x-a.x;
  const live=z=>z && !z._dead && z.hp>0 && !z.isBoss && !z.trainLaunched &&
    !z.hopGate && !z.raidDrop && !z.wire && !z.railJump && !z.ride && !z.raidCase && !(z.riseTimer>0) && !z.backLeapAir && (z.jumpZ||0)<31;
  const heavy=z=>z.type==='tank'||z.hasShield&&z.armor>0;
  const planted=z=>!(z.stagger>0 || z.freezeTimer>0 || z.shieldBashRush>0 || z._feralDash);

  function pack(row,dir,eng,dt){
    if(row.length<2)return;
    row.sort(dir>0?ascending:descending);
    let front=row[0];
    const px=eng.player.x;
    const aim=eng.convoyVan?.x??eng.generator?.x??px;
    for(let i=1;i<row.length;i++){
      const rear=row[i];
      const gap=(rear.x-front.x)*dir;
      const d=(front.x-px)*dir;
      // Preserve mixed speeds, the hound's low lane and the contact point of
      // attacks that have already started (including bites on the generator).
      const dog=(rear.type==='hound_z')!==(front.type==='hound_z');
      const chase=rear.facing===-dir && front.facing===-dir;
      const pass=(dog||rear.speed>front.speed+66) && d>124 && !heavy(front);
      if(gap<63 && chase && !pass && planted(rear) && !rear.guardStrikePending &&
          !(rear._passUntil>eng.time) && Math.abs(rear.x-aim)>39){
        const close=d<91;
        const space=(close?26:dog?24:43)+(heavy(front)?9:0)+(heavy(rear)?6:0);
        const overlap=space-gap;
        if(overlap>0){
          // A pack compresses into its lead attacker but cannot dislodge a
          // planted shield or push an attacker through the player's centre.
          const charge=planted(front)&&!heavy(front)&&!front.guardStrikePending&&d>55&&close;
          const drive=charge?Math.min(d-55,dt*67,overlap*.4):0;
          front.x-=dir*drive;
          const stride=rear._advance||0;
          const brake=Math.min(overlap-drive,stride+dt*142);
          rear.x+=dir*brake;
          if(stride){
            const fraction=Math.min(1,brake/stride);
            rear.walkDistance=Math.max(0,rear.walkDistance-stride*fraction);
            rear.animTime-=rear._clock*fraction;
            rear._moveBlend*=1-Math.min(.94,dt*11.5*fraction);
            if(fraction>.92)rear._isMoving=false;
          }
          if(eng.mode==='campaign')rear.x=Math.max((eng.worldLeft||0)+44,Math.min(eng.worldWidth-44,rear.x));
        }
      } else if(pass && chase && gap<42)rear._passUntil=eng.time+.43;
      front=rear;
    }
  }

  // A dash only touches a zombie when Alex actually reaches it. Catch an
  // attack during its wind-up to throw that attacker into the second rank.
  function cross(eng,previousX){
    const p=eng.player;
    if(!p._dashNo)return;
    const dir=p.dashDir,fx=global.VfxSystem;
    for(const z of eng.zombies){
      if(!live(z)||z.isMiniBoss||z._crossed===p._dashNo)continue;
      if((z.x-previousX)*dir< -31||(z.x-p.x)*dir>55)continue;
      z._crossed=p._dashNo;
      const parry=(z.guardStrikePending&&z._swingTarget===p)||z.shieldBashRush>0||z.lungeWindup>0;
      const solid=heavy(z);
      z.stagger=Math.max(z.stagger||0,parry?.45:.17);
      z.vx=parry ? (solid?762:1130)*dir : -dir*(solid?103:186);
      z.hitDir=Math.sign(z.vx);
      z.flinchWeight=parry?.96:.44;
      z.flinchTimer=.17;
      z.hitHeight=.54;
      z._inMeleeRange=false;
      if(!parry)continue;
      z.guardStrikePending=false;
      z._swingTarget=null;
      z.helmetBash=null;
      z.attackAnim=0;
      z.attackTimer=Math.max(.56,z.attackTimer);
      z.lungeWindup=z.shieldBashRush=0;
      z._skillCd=Math.max(z._skillCd||0,2.1);
      z.exposedTimer=1.23;
      z._parryAt=eng.time;
      z.jumpVz=solid?109:192;
      if(!p._countered){
        p._countered=true;
        z._bowling={dir,x:z.x,until:eng.time+.34};
        eng.hitstop=Math.max(eng.hitstop,.039);
        eng.addShake(3.6,.09);
        fx.spawnBurst(z.x,z.y-81,'#7cfff6',9,true);
        global.EventBus.emit('dash:counter',z);
      }
    }
  }

  function impact(eng,z,dt){
    const b=z._bowling;
    if(eng.time>=b.until||!z.stagger||z.vx*b.dir<60){z._bowling=null;return;}
    let next=null,gap=Infinity;
    for(const other of eng.zombies){
      if(other===z||!live(other)||other.isMiniBoss)continue;
      const d=(other.x-b.x)*b.dir;
      // A runner can arrive in the same footprint during the AI step.
      // Sweep its inbound travel too on the first frame of a shoulder hit.
      const behind=b.shoulder&&b.first?Math.min(22,(other.speed||0)*dt+3):-3;
      if(d< -behind||d>gap||d>(z.x-b.x)*b.dir+45)continue;
      next=other;gap=d;
    }
    b.x=z.x;b.first=false;
    if(!next)return;
    z._bowling=null;
    z.vx*=.48;
    if(z._bootAt!=null&&eng.time-z._bootAt<.37){
      next._bootAt=eng.time;next._bootDir=b.dir;next._bootForce=.72;
    }
    if(b.shoulder){
      next.strikePending=next.guardStrikePending=false;
      next.attackAnim=0;
      next.attackTimer=Math.max(next.attackTimer||0,.48);
    }
    next._crossed=eng.player._dashNo;
    next.jumpVz=Math.max(138,next.jumpVz||0);
    next.stagger=Math.max(.37,next.stagger||0);
    global.VfxSystem.spawnBurst(next.x,next.y-64,'#f9d79c',7,true);
    global.EventBus.emit('dash:crash',next);
    const damage=Math.round(87*(eng.dayConfig?.hpScale||eng.survival?.hpScale||1));
    global.CombatSystem.damageZombie(next,damage,b.shoulder?568:402,b.dir,true,
      {isDomino:true,shoulder:b.shoulder},eng);
  }

  // A full-size boss cannot sprint through a packed line. Sweep the
  // same strip the player sees on the road, including a long frame.
  // Damage is deferred until the mutable AI iteration has ended.
  function sweep(eng,z,x0,x1,dir,power,stamp){
    if (!stamp || z.prologueUnkillable || eng.ended || eng._finish)return;
    const min=Math.min(x0,x1),max=Math.max(x0,x1);
    for(const a of eng.zombies){
      if(a.isBoss || a.isMiniBoss || !live(a) || a.x+9<min || a.x-9>max ||
          a._swept===stamp)continue;
      a._swept=stamp;
      a.guardStrikePending=false;
      a.attackAnim=0;
      a._swingTarget=null;
      a.attackTimer=Math.max(a.attackTimer||0,.59);
      a.stagger=Math.max(a.stagger||0,.44);
      const side=dir||Math.sign(a.x-z.x)||z.facing;
      const ai=global.EnemySystem;
      (ai.sweeps||=[]).push({a,side,power,rank:stamp.rank++});
    }
  }

  function flush(eng){
    const ai=global.EnemySystem,list=ai.sweeps;
    if(!list?.length)return;
    ai.sweeps=null;
    const hp=eng.dayConfig?.hpScale||eng.survival?.hpScale||1;
    let down=0,hit=0,x=0;
    for(const {a,side,power,rank} of list){
      if(eng._finish || eng.ended)break;
      if(a._dead || !ai.zombies.includes(a))continue;
      const heavy=a.armor>0||a.type==='tank';
      hit++;x+=a.x;
      // The blow is environmental. Player perks cannot multiply its force.
      global.CombatSystem.damageZombie(a,Math.round(hp*power),0,side,true,
        {bossRush:true,fixedDamage:true,rank},eng);
      if(a._dead){down++;continue;}
      a.hitHeight=.26;
      a.jumpVz=Math.max(heavy?92:164,a.jumpVz||0);
      a.vx=(heavy?312:582)*side;
      a.hitDir=side;
      a.flinchWeight=.88;
      a.flinchTimer=.19;
    }
    if(hit)global.EventBus.emit('boss:sweep',{x:x/hit,hit,down});
  }

  // Match the street mesh's camera. The horizontal coordinate already is
  // the projected point of contact. The approaching bodies fan out across
  // the deck, then close on the same line as the person they can strike.
  function entry(eng,z){
    let d=318,near;
    for(const a of eng.zombies){
      if(a===z||a._dead||a.approachZ==null)continue;
      const gap=Math.abs(a.x-z.x);
      if(gap<d){d=gap;near=a;}
    }
    const phase=z.phaseOffset||0;
    const back=near ? near.approachZ>0 : Math.cos(phase*3.1)<.25;
    const width=.82+.17*Math.sin(phase*5.7);
    // The cleats occupy the back of the narrow pier. Keep the rear
    // line of footfalls inside the planks as the camera travels.
    const rear = eng.shore ? -82 : -104;
    return (eng.dayConfig?.type==='subway_train'?(back?-51:27):(back?rear:63))*width;
  }

  function stage(eng,dt){
    if(eng.mode==='prologue')return;
    const px=eng.player.x,ground=eng.groundY||eng.laneBottom;
    const v=eng.convoyVan,g=eng.generator;
    for(const z of eng.zombies){
      if(z._dead||z.isBoss||z.isMiniBoss||z.duel)continue;
      // Boarding, wall and cable poses have their own camera and pivot.
      // Let the first step off the structure carry them into the street.
      const pinned=z.ride||z.raidDrop||z.railJump||z.perch||z.raidCase||z.wire||
        z.hopGate||z.riseTimer>0||eng.time-z.climbAt<.56||eng.time-z._wokeAt<.62;
      const fresh=z.approachZ==null;
      if(fresh)z.approachZ=entry(eng,z);
      let gap=Math.abs(z.x-px);
      if(v)gap=Math.min(gap,Math.abs(z.x-v.x)-191);
      if(g)gap=Math.min(gap,Math.abs(z.x-g.x)-40);
      const u=Math.min(1,Math.max(0,(gap-64)/174));
      const target=z.approachZ*u*u*(3-2*u);
      const old=z.roadZ||0,distance=z.walkDistance||0;
      const stride=Math.max(0,distance-(z._lastStride??distance));
      z._lastStride=distance;
      // Never recompute gait from the lifetime distance times the new
      // projection. It would spin the legs when the camera depth changes.
      z.stepDistance=fresh?distance:(z.stepDistance||0)+stride/(z.roadScale||1);
      const locked=z.freezeTimer>0||z.stagger>0||z.trainLaunched||z.guardStrikePending;
      const speed=(z.backLeapAir||z.shieldBashRush||z._feralDash)?380:
        gap<107?268:Math.min(226,62+(z._isMoving?z.speed||0:0));
      const travel=locked?0:Math.min(dt*speed,Math.max(stride*1.1,dt*(gap<107?268:0)));
      const depth=pinned?0:fresh?target:old+Math.max(-travel,Math.min(travel,target-old));
      z.roadZ=depth;
      z.roadScale=1080/(1080-depth);
      z.floorOffset=.345*depth*z.roadScale;
      z.y=ground+z.floorOffset;
    }
  }

  function after(eng,dt){
    flush(eng);
    left.length=right.length=0;
    for(const z of eng.zombies) {
      if(z._bowling && !z._dead)impact(eng,z,dt);
    }
    const p=eng.player;
    const free=p.vault || p.dashTimer>0 || p.evadeUntil>eng.time || p.meleeLungeVx || p.inMech;
    for(const z of eng.zombies){
      if(!live(z)||z.isMiniBoss||(z.climbAt!=null && eng.time-z.climbAt<.56)||z.x<eng.cameraX-210||z.x>eng.cameraX+eng.viewWidth+210)continue;
      // Resolve an overlap at the end of a roll or knockback. Walking into
      // the line still lets Alex slip through it, even at very low speed.
      const gap=z.x-p.x;
      if(!free && Math.abs(gap)<63 && planted(z)){
        const dir=Math.sign(gap)||-z.facing;
        if(!(p.vx*dir>1)){
          const room=(heavy(z)||z.type==='hound_z'?62:55)-Math.abs(gap);
          if(room>0){
            z.x+=dir*Math.min(room,dt*356);
            if(eng.mode==='campaign')z.x=Math.max((eng.worldLeft||0)+44,Math.min(eng.worldWidth-44,z.x));
          }
        }
      }
      (z.x<p.x?left:right).push(z);
    }
    pack(left,-1,eng,dt);
    pack(right,1,eng,dt);
  }

  // Back away from a real threat, then meet the charge. No target is
  // reserved: the first body to meet the sole takes the shove. The same
  // clock drives the physical sweep, the boot pose and its follow-through.
  const strikeable=(eng,z)=>live(z)&&!z.isMiniBoss&&!z.isHuntTarget&&!z.duel&&
    !z.brittle&&!z.shieldBashRush&&!z._feralDash&&
    (z.climbAt==null||eng.time-z.climbAt>.56);
  function front(eng,x,dir,range){
    let target=null;
    for(const z of eng.zombies){
      const d=(z.x-x)*dir;
      if(d<9||d>range||!strikeable(eng,z))continue;
      target=z;range=d;
    }
    return target;
  }
  function strike(eng,p,z,s){
    const dir=s.dir,solid=heavy(z),low=z.type==='hound_z';
    s.hit=eng.time;s.x=z.x-dir*19;s.y=z.y-(low?37:57);
    const hurt=Math.max(2,Math.round((solid?19:56)*(eng.dayConfig?.hpScale||1)));
    z.guardStrikePending=false;
    z._swingTarget=z.helmetBash=null;
    z.attackAnim=z.lungeWindup=0;
    z.attackTimer=Math.max(.56,z.attackTimer||0);
    z._inMeleeRange=false;
    z._skillCd=Math.max(.81,z._skillCd||0);
    global.CombatSystem.damageZombie(z,hurt,0,dir,true,{fixedDamage:true,boot:true},eng);
    if(!z._dead&&z.hp>0){
      z.stagger=Math.max(z.stagger||0,solid?.29:.5);
      z.vx=dir*(solid?446:992);
      z.jumpVz=solid?74:184;
      z.hitDir=dir;z.hitHeight=low?.63:.36;
      z.flinchWeight=.96;z.flinchTimer=.17;
      z._bootAt=eng.time;z._bootDir=dir;z._bootForce=solid?.56:1;
      z.exposedTimer=Math.max(z.exposedTimer||0,solid?.58:1.04);
      if(!solid)z._bowling={dir,x:z.x,until:eng.time+.34};
    }
    const tips=global.SaveManager.state.tutorialsDone;
    if(tips)tips.boot=true;
    eng.hitstop=Math.max(eng.hitstop,.052);
    eng.addShake(4.3,.103);
    eng.cameraImpulse=Math.min(313,Math.max(-313,(eng.cameraImpulse||0)-dir*131));
    global.VfxSystem.spawnBurst(s.x,s.y,solid?'#ffe984':'#ffc17c',4,false);
    global.EventBus.emit('journey:kick',{x:s.x,y:s.y,solid,dir});
  }
  function footwork(eng,previousX,mx,forced){
    const p=eng.player,t=eng.journey;
    if(!t||eng.shore||eng._finish||eng.atExit||t.wait||p.hp<=0||forced||
       p.shove||p.inMech||p.meleeLungeVx||p.jumpZ>2||p.dashFrom!=null||
       p.evadeUntil>eng.time||global.GameData.WEAPON_MAP[p.activeWeaponId]?.isMelee){
      if(p.stepOut||p.frontKick)p.stepOut=p.frontKick=null;
      return;
    }
    const now=eng.time,dx=p.x-previousX;
    let s=p.frontKick;
    if(s){
      const age=now-s.at;
      if(age>.395||p.facing!==s.dir||mx===-s.dir){
        p.frontKick=null;
        return;
      }
      if(!s.wheel&&!s.airCatch&&!s.hit&&age>.04&&age<.204){
        const k=Math.min(1,(age-.04)/.078);
        const reach=43+46*k*k*(3-2*k);
        const z=front(eng,p.x,s.dir,reach);
        if(z)strike(eng,p,z,s);
      }
      return;
    }
    if(t.wreck&&global.Runaway.step(eng,previousX,mx,forced)){
      p.stepOut=null;
      return;
    }
    if(now<p.kickReady)return;
    let r=p.stepOut;
    if(r&&now>r.until)p.stepOut=r=null;
    if(!mx||dx*mx<=.001)return;
    if(r&&r.dir===mx&&r.ready&&p.facing===mx){
      const target=front(eng,p.x,mx,120);
      if(target){
        p.frontKick={dir:mx,x0:p.x,at:now,low:target.type==='hound_z'};
        p.kickReady=now+1.24;
        p.stepOut=null;
        global.EventBus.emit('journey:windup',p);
      }
      return;
    }
    if(!front(eng,previousX,-mx,233)){
      if(r&&!r.ready)p.stepOut=null;
      return;
    }
    if(!r||r.dir!==-mx)r=p.stepOut={dir:-mx,distance:0};
    r.distance+=Math.min(18,Math.abs(dx));
    if(r.distance>=45&&!r.ready)r.ready=now;
    r.until=now+(r.ready ? .76 : .154);
  }

  function move(eng,previousX,dt){
    const p=eng.player;
    if(p.dashTimer>0||Math.abs(p.vx)>950){
      cross(eng,previousX);
      p.pressure=0;
      return;
    }
    const dx=p.x-previousX,dir=Math.sign(dx);
    let resistance=0;
    if(dx && !(p.evadeUntil>eng.time) && !p.inMech && !p.meleeLungeVx) {
      const weapon=global.GameData.WEAPON_MAP[p.activeWeaponId];
      const brace=p._prevWantShoot && dir===p.facing && !weapon?.isMelee &&
        (weapon?.infiniteAmmo || p.mags?.[p.activeWeaponId]>0 || p.reloading || p.overdriveTimer>0);
      let stride=Math.abs(dx);
      for(const z of eng.zombies){
        if(!live(z)||z.isMiniBoss||z.climbAt!=null&&eng.time-z.climbAt<.56)continue;
        const gap=(z.x-previousX)*dir;
        if(gap<3 || gap>Math.abs(dx)+79)continue;
        // A held trigger braces the muzzle on the near side of the first
        // attacker. Release fire or dash to run past. Retreat stays free.
        if(brace){
          const room=gap-(heavy(z)?74:z.type==='hound_z'?67:62);
          stride=Math.min(stride,Math.max(0,room));
        }
        if(!planted(z)||z.type==='hound_z')continue;
        const force=heavy(z)?.86:.52;
        resistance+=force*Math.min(1,Math.max(0,(71-gap+Math.abs(dx))/19));
      }
      resistance=Math.max(1-stride/Math.abs(dx),Math.min(.87,resistance));
      p.x-=dx*resistance;
    }
    // A soft resistance buys the horde time to wind up a strike. It never
    // permanently pins someone with a dry magazine or a dash on cooldown.
    p.pressure=(p.pressure||0)+(resistance*dir*p.facing-(p.pressure||0))*Math.min(1,dt*19);
  }
  global.Crowd={move,after,stage,cross,sweep,footwork,canRush:strikeable};
})(window);
