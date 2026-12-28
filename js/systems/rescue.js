// The volunteer search dog has no attacks and does not replace the
// separately owned cyber-hound. Only the active journey remembers him.
(function(global){
  'use strict';
  const {min,max,abs,sign,exp,sqrt}=Math;
  const ru=()=>global.I18n.getLang()==='ru';
  function enter(e,t,old,mem){
    const id=t.post.id,first=id==='d1_m1',depot=id==='d16_m0'&&!t.patrol;
    const early=first||id==='d2_m0'||id==='d2_m1';
    const van=e.convoyVan;
    const p=e.player;
    if((first||depot&&!t.rescued&&e.onRoad)&&!t.way){
      const x=first?1716:t.entry+1680;
      t.yard={x,pedal:x-(first?762:678),opened:t.rescued?-4:null,
        active:false,armed:false,notice:0,stop:first?1930:t.site-232};
    }
    if(!t.yard&&!(t.rescued&&(early||van||t.ferry)))return;
    const hx=old?.pup;
    const joined=!!(hx&&t.rescued&&!hx.riding);
    const caged=t.yard&&!t.rescued;
    const back=van&&(!joined||van.delivered);
    const x=caged?t.yard.x:joined?p.x+hx.x-old.player.x:back?van.x-179:p.x-94;
    const task=caged?'caged':t.ferry&&!t.ferry.reply?'dock':back?'wait':'scout';
    t.pup={x,v:joined?hx.v:0,facing:caged?-1:joined?hx.facing:1,task,
      walk:joined?hx.walk:0,move:joined?hx.move:0,leap:0,riding:false,
      issued:!!mem?.aidUsed,bag:(caged||first&&t.rescued&&!mem?.aidUsed)?'med':van&&!mem?.aidUsed?'tool':null,
      focus:0,turned:-10,rest:0,bond:0};
  }
  function secure(t,d){
    const sm=global.SaveManager;
    if(sm.state.journey?.id===t.post.id){
      sm.state.journey.rescued=t.rescued;
      sm.state.journey.aidUsed=d.issued;
      sm.save();
    }
  }
  function gate(e,t,d){
    const y=t.yard,p=e.player;
    const distance=p.x-y.pedal;
    if(!y.armed && p.x>=y.x-421){
      y.armed=true;y.notice=e.time;
      global.EventBus.emit('rescue:collar',d);
    }
    y.active=y.armed&&p.x<=y.stop;
    if(!y.armed||distance>49)return;
    y.active=false;y.opened=e.time;
    t.rescued=true;
    d.task='out';
    d.out=e.time+.43;
    global.VfxSystem.spawnBurst(y.pedal,e.groundY-13,'#c6ffe9',7,true);
    global.EventBus.emit('rescue:gate',y);
    secure(t,d);
  }
  function walk(e,d,goal,dt,speed,face){
    const dx=goal-d.x;
    const travel=abs(dx);
    const axis=sign(dx);
    const desired=travel<14?0:axis*min(speed,sqrt(max(0,(travel-9)*3340)));
    const change=2410*dt;
    d.v+=max(-change,min(change,desired-d.v));
    if(abs(d.v)<1)d.v=0;
    const step=d.v*dt;
    d.x+=step;
    d.walk+=abs(step);
    d.move+=(min(1,abs(d.v)/177)-d.move)*(1-exp(-dt*17));
    const turn=abs(d.v)>36?sign(d.v):travel<19&&face?face:d.facing;
    if(turn!==d.facing&&e.time-d.turned>.18){d.facing=turn;d.turned=e.time;}
    if(d.leap<=0&&abs(d.v)>120){
      for(const o of e.streetHazards){
        const dist=(o.x-d.x)*d.facing;
        if(!o.triggered && o!==d.lastHop && dist>11 && dist<max(39,abs(d.v)*.17)){
          d.lastHop=o;d.leap=.39;break;
        }
      }
    }
    return travel;
  }
  function speak(e,t,r,en){
    if(!t.cue&&!t.tape&&!t.locked)global.Journey.cue(e,ru()?'Боцман':'Bosun',ru()?r:en,2.77);
  }
  function give(e,t,d,van){
    d.issued=true;d.bag=null;d.at=e.time;
    const fx=global.VfxSystem;
    const obj=van||e.player;
    const hp=min(obj.maxHp-obj.hp,Math.ceil(obj.maxHp*(van?.16:.26)));
    obj.hp+=hp;
    if(van){
      fx.spawnBurst(d.x,e.groundY-51,'#ffd57d',9,true);
      fx.addText(d.x,e.groundY-148,'+'+hp,'#a5ffe9',true);
    }else{
      const buffs=global.PropsSystem;
      buffs.shieldTimer=max(buffs.shieldTimer,hp>0?2.3:5.2);
      fx.spawnRing(d.x,e.groundY-34,86,'#75ffe1');
      speak(e,t,hp>0?'На бирке «Боцман». Он принёс аптечку.':'На бирке «Боцман». Теперь он с нами.',
        hp>0?'“Bosun” on his tag. He brought a medkit.':'His tag says “Bosun”. He’s coming with us.');
    }
    global.EventBus.emit('rescue:delivery',{repair:!!van,hp});
    secure(t,d);
  }
  function scout(e,t,d,dt){
    const p=e.player,v=e.convoyVan,q=global.PropsSystem;
    const dir=abs(p.vx)>1?sign(p.vx):p.facing;
    const carrying=q.carryingBioCase;
    const target=carrying?q.bioDropZoneX:q.bioCases?.[q.bioCasesCollected]?.x;
    const guide=!e.travelling&&Number.isFinite(target);
    let goal=p.x-112*dir,face=dir,speed=306;
    if(d.bag==='med'){
      goal=p.x+48;face=-1;speed=467;
      if(abs(p.x-d.x)<83)give(e,t,d);
    }else if(v&&!e.onRoad){
      const aboard=v.delivered||e.atExit;
      const wants=!d.issued&&v.hp>0&&v.hp<v.maxHp*.83;
      goal=v.x-(aboard||wants?163:254);
      speed=441;face=1;
      if(aboard&&abs(d.x-goal)<33){
        d.task='board';d.depart=e.time;d.start=d.x;d.bag=null;
        global.EventBus.emit('rescue:collar',d);
        if(e.dayConfig.day===3)speak(e,t,'Боцман поедет с водителем. Встретимся у моста.',
          'Bosun will ride with the driver. Meet us at the bridge.');
      }else if(wants&&abs(d.x-goal)<34)give(e,t,d,v);
    }else if(guide){
      // He runs back along the correct side as soon as the case is lifted.
      const k=sign(target-p.x)||dir;
      goal=p.x+k*min(179,max(57,abs(target-p.x)-73));face=k;speed=432;
    }else if(t.ferry)goal=p.x-(e.companion?161:97);
    else if(e.companion)goal=p.x+dir*132;
    else if(!e.travelling){
      const hidden=e.route?.groups?.find(g=>!g.wake && g.x>=p.x && g.x<p.x+529);
      if(hidden){goal=hidden.x-134;face=1;speed=397;}
    }
    // The pair only relax in a real lull. Input interrupts the pose on
    // this frame, before the muzzle position for another shot is read.
    const calm=!guide&&!v&&!d.bag&&!t.locked&&!t.wait&&!e.atExit&&!t.ferry&&
      p.hp>0&&!p.inMech&&!p.dashTimer&&!p.meleeSwing&&!p.jumpZ&&
      abs(p.vx)<2 && !p._prevWantShoot && !p.reloading && !p.muzzleFlash &&
      !e.zombies.some(z=>!z._dead&&abs(z.x-p.x)<574);
    d.rest=calm?(d.rest||0)+dt:0;
    const close=d.rest>.72;
    if(close){
      goal=p.x+p.facing*90;speed=313;face=-p.facing;
    }
    if(abs(p.x-d.x)>326)speed=596;
    const dist=walk(e,d,goal,dt,speed,face);
    const stroke=close&&d.rest>1&&dist<21&&d.facing===face&&d.move<.34;
    // A second gun in the far hand leaves no free palm. He still
    // follows the hand cue with his head, even when Alex is carrying two.
    if(d.weapon!==p.activeWeaponId){
      d.weapon=p.activeWeaponId;
      const stats=global.GameData.getWeaponStats(d.weapon);
      d.busy=stats.isMelee||stats.dualWield;
    }
    d.bond=calm?(d.bond||0)+(+stroke-(d.bond||0))*(1-exp(-9*dt)):0;
    if(d.bond>.005&&!d.busy){
      const k=Math.sin((d.rest-1)*8.4);
      const hand=p.pat||(p.pat={});
      hand.x=d.x+d.facing*(31-6*k);
      hand.y=-65+2*k;
      hand.value=d.bond;
    }else p.pat=null;
    d.focus+=(+(guide||!!d.bag)-d.focus)*(1-exp(-dt*7));
  }
  function update(e,t,dt){
    const d=t.pup;
    if(!d||d.riding)return;
    const p=e.player;
    d.leap=max(0,d.leap-dt);
    switch(d.task){
      case 'caged':gate(e,t,d);break;
      case 'dock':
        if(t.ferry.reply){
          d.task='scout';d.x=t.circuit.x-287;d.facing=1;
        }
        break;
      case 'out':
        if(e.time>=d.out){
          d.task='scout';d.v=-225;d.leap=.38;
        }
        break;
      case 'wait':
        if(!e.onRoad||p.x>t.site-494){
          d.task='scout';
          if(e.time>1&&abs(p.x-d.x)<670)global.EventBus.emit('rescue:collar',d);
        }
        break;
      case 'board':{
        const k=min(1,(e.time-d.depart)/.46);
        d.x=d.start+(e.convoyVan.x-78-d.start)*k;
        d.lift=71*Math.sin(k*2.35);
        if(k>=1)d.riding=true;
        break;
      }
      default:scout(e,t,d,dt);
    }
  }
  function hint(e,t,ru){
    const y=t.yard;
    if(!y?.active||t.rescued)return '';
    const n=max(1,Math.ceil(global.Itinerary.meters(e.player.x-y.pedal)));
    return ru?'← Помочь псу · '+n+' м':'← Help dog · '+n+'m';
  }
  global.Rescue={enter,update,hint};
})(window);
