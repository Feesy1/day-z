// Convert existing simulation clocks to animation phase. Animation must
// never change attack timers, damage, target selection or a boss sequence.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {clamp,gate,mix,pulse,wrap,TAU}=M;
  const {min,max,abs,sin,PI}=Math;
  const rush={whirl:.386,command:.415,blade:.422,charge:.45,double:.42,rocket:.43};
  const exit={whirl:.93,command:.765,blade:.763,charge:.757,double:.78,rocket:.76};
  function at(o,name,u){
    o.action=name;o.u=clamp(u);
  }
  function keyed(t,tell,end){
    return t<=tell?.58*clamp(t/tell):.58+.42*clamp((t-tell)/(end-tell));
  }
  function duel(o,z){
    const d=z.duel,id=d.action,t=o.time;
    if(!id)return;
    const wind=d.duration||1,phase=clamp(1-z.stateTimer/wind);
    const released=t-(d.releaseAt??-20);
    const ready=rush[id]??(id==='leap'?.383:.58);
    if(z.state==='windup'||z.state==='beam_charge'&&z.stateTimer>0){
      at(o,id,phase*ready);o.move*=1-gate(phase,0,.32);return;
    }
    const u=d.active?clamp(1-z.stateTimer/d.active):0;
    if(z.state==='overlord_jump'){
      at(o,'leap',mix(.383,.8,u));o.air=sin(u*PI);o.move=0;return;
    }
    if(z.state==='beam_charge'){
      at(o,'beam',.58+.182*clamp(-z.stateTimer/.92));return;
    }
    if(z.state==='breaker'){
      at(o,id,mix(.58,.765,u));o.move=0;return;
    }
    if(z.state!=='chase'&&rush[id]){
      at(o,id,mix(ready,exit[id],u));
      o.move=gate(u,0,.13)*(1-gate(u,.91,1));
      return;
    }
    if(d.recoverUntil>t){
      const tail=d.recoverUntil-t;
      // The jump, beam and ground fracture end after the initial release.
      // Blend out from the last active pose, starting on the landing frame.
      const start=d.recoveryStarted>=d.releaseAt?d.recoveryStarted:d.releaseAt;
      const duration=clamp(d.recoverUntil-(start??t),.08,.58);
      const begin=exit[id]??(id==='leap'?.8:id==='beam'||id==='rift'||id==='flame'?.764:.58);
      const weight=1-clamp(tail/duration);
      if(released>=0&&d.releaseAt>=d.since)at(o,id,mix(begin,1,weight));
      else o.fatigue=clamp(tail*5);
      o.move=0;
    }
  }
  function elite(o,z){
    const left=z.eliteTimer||0,s=z.eliteState;
    if(z.sawStuckTimer>0){
      const t=1.8-z.sawStuckTimer;
      o.jammed=z.rushAt!=null;
      // Preserve the last running stance while the chain bites. The
      // tool reaches the ground before the first sparks can be emitted.
      at(o,'stuck',t<.152?.21*t/.152:.21+.79*(t-.152)/1.648);
      o.move*=1-gate(t,0,.127);
      return;
    }
    const ambush=z.ambush;
    if(ambush?.stage==='wind'){
      at(o,ambush.kind,.58*clamp((o.time-ambush.at)/ambush.wind));
      o.move*=1-gate(o.u,0,.26);
      return;
    }
    if(ambush?.kind==='anchor'){
      const winch=ambush.device;
      if(s==='haul'){
        const elapsed=o.time-z.rushAt;
        at(o,'rush',.46+.298*gate(elapsed,0,.19));
        o.move=gate(elapsed,0,.14);
        return;
      }
      // Brace as the cable tightens so the first frame of the pull
      // starts loaded, even on a short run to the anchor.
      if(winch?.phase==='armed'&&o.time>=winch.until-.328){
        at(o,'rush',.46*gate(o.time-winch.until,-.328,0));
        o.move=0;
        return;
      }
    }
    if(ambush?.device&&!s&&!(z.attackAnim>0)){
      const age=o.time-ambush.device.start;
      const duration=ambush.kind==='anchor'?.293:.265;
      if(age>=0&&age<duration){
        at(o,ambush.kind,.58+.42*age/duration);
        o.move*=gate(o.u,.762,.989);
        return;
      }
    }
    if(s==='rev')at(o,'rush',.44*(1-left/(z.sawOverheat?.48:.58)));
    else if(s==='rush'){
      const q=clamp(1-left/(z.sawOverheat?.64:.58));
      at(o,'rush',.44+.32*q);o.move=gate(q,0,.15);
    }
    else if(s==='brew')at(o,'brew',.58*(1-left/.54));
    else if(s==='raise')at(o,'raise',.72*(1-left/.65));
    else if(s==='smoke_hop')at(o,'smoke',1-left/.46);
    else if(s==='backflip'){
      const q=clamp(1-left/.44);
      at(o,'backflip',mix(.206,.812,q)*gate(q,0,.214));
      o.move*=1-gate(q,0,.224);o.air=max(o.air,sin(PI*q));
      o.rot=TAU*gate(q,.01,.98);
    }
    else if(s==='aim')at(o,'aim',.58*(1-left/(global.CombatSystem?.mortarAimTime||.8)));
    else if(z.attackAnim>0){
      // A regular swing shares the same total duration as a special.
      // The skill cooldown remains active through several *later* swings.
      if(z.eliteRecovery==='aim')at(o,'aim',1-.42*z.attackAnim/.25);
      else if(z.eliteRecovery==='brew')at(o,'brew',1-.42*z.attackAnim/.28);
      else if(z.eliteRecovery==='rush')at(o,'rush',1-.24*z.attackAnim/.22);
    }
  }
  function special(o,z,n,raw){
    if(n===7){
      if(z._feralDash){
        const q=clamp(1-z.stagger/.28);
        // The dash stops near the apex, not at landing. The paws
        // continue on the longer ballistic arc after forward drive ends.
        at(o,'pounce',.55*q);
      }
    }else if(n===8){
      if(z.backLeapWindup>0)at(o,'vault',.21*(1-z.backLeapWindup/.48));
      if(z.backLeapAir>0){
        const u=clamp(1-z.backLeapAir/z.backLeapDur);
        at(o,'vault',.21+.595*u);o.move=0;o.air=sin(PI*u);o.rot=-.32*o.air;
      }
      if(z.leapRecover>0)at(o,'vault',1-.195*z.leapRecover/.235);
    }else if(n===9&&raw.cling){
      const k=z.phase==='drop'?clamp(z.u||0):0;
      const q=sin(TAU*(z.travel||0)/96);
      at(o,'climb',mix(.397+.051*q+.036*(z.wind||0),1,k));
      o.cable=z.hands;o.travel=z.travel||0;o.wind=z.wind||0;
      o.letGo=k;o.air=1-k;o.move=0;
    }else if(n===11&&!o.bare){
      if(z.shieldBashWindup>0){
        at(o,'ram',.43*(1-z.shieldBashWindup/.48));o.move*=1-gate(o.u,0,.198);
      }
      if(z.shieldBashRush>0){
        at(o,'ram',.76-.33*z.shieldBashRush/.42);o.move=gate(o.u,.43,.509);
      }
    }else if(n===12){
      if(z.castSlab)at(o,'throw',.58*z.castSlab.age/z.castSlab.span);
      else if(o.time-z.slabRelease<.36)at(o,'throw',.58+.42*(o.time-z.slabRelease)/.36);
      else if(z.rockWindup>0)at(o,'throw',.58*(1-z.rockWindup/.52));
      else if(z.slamWindup>0)at(o,'slam',.58*(1-z.slamWindup/.48));
      else if(z.attackDur===.56&&z.attackAnim>0)at(o,'throw',1-.42*z.attackAnim/.28);
      else if(z.attackDur===.54&&z.attackAnim>0)at(o,'slam',1-.42*z.attackAnim/.26);
    }else if(n===13&&z._skillCd>6.14&&z.attackAnim>0)at(o,'mutagen',1-z.attackAnim/.36);
    else if(n===15&&(z.spit||z.releasePose)){
      const a=z.spit||z.releasePose;
      at(o,a.lob?'lob':'spit',keyed(a.elapsed,a.wind,a.wind+a.recovery));
      if(!z.spit)o.u=mix(1,o.u,gate(z.vent||0,.76,.92));
      o.move*=1-gate(a.elapsed,0,.25);
    }else if(n===16){
      let cadence=0;
      if(z._screechCd<.47)cadence=.58*clamp(1-z._screechCd/.47);
      else if(z._screechCd>1.47)cadence=.58+.42*clamp((1.85-z._screechCd)/.38);
      if(z._voice>0){
        const open=1.5-z._voice,k=gate(open,0,.178);
        const quiet=mix(.705-.26*z._voice/1.5,1,1-gate(z._voice,0,.17));
        // Enter from the current breath, even if a pulse was in progress.
        cadence=mix(cadence,quiet,k);
      }
      o.siren=cadence;
      if(cadence>0&&!(raw.attackLunge>0))at(o,'scream',cadence);
    }else if(n===17&&z._heat>0){
      const left=z._blastMargin??(z._heat===2?52:155);
      at(o,'attack',.58*clamp(1-left/210));
    }else if(n===18){
      if(z.lungeWindup>0){
        at(o,'lunge',.41*(1-z.lungeWindup/.55));o.move*=1-gate(o.u,0,.156);
      }else if(z.lungeRush>0){
        at(o,'lunge',.775-.365*z.lungeRush/.28);o.move=gate(o.u,.41,.514);
      }else if(z.attackDur===.34&&z.attackAnim>0){
        at(o,'lunge',.775+.225*clamp((.06-z.attackAnim)/.253));
      }
    }else if(n===19&&z.helmetBash){
      const a=global.HelmetBash;
      at(o,'attack',keyed(z.helmetBash.elapsed,a.hit,a.end));o.move*=1-gate(o.u,0,.25);
    }
  }
  const linger={ram:.19,lunge:.193,raise:.2,rush:.16,backflip:.337,pounce:.314,scream:.22};
  function options(n,z,raw,state,scale){
    const o=state.input||(state.input={}),time=raw.time||0;
    const prev=o.action,last=o.u,priorTime=o.time??-1,elapsed=time-priorTime;
    const wasMoving=o.move,dx=abs(raw.x-state.x);
    // Crowd.stage has already divided stepDistance by the perspective
    // scale. A second division would make the boots skate in rear lanes.
    const road=z.stepDistance==null?1:z.roadScale||1;
    const step=M.gaits[n].stride*scale/road;
    const moving=raw.moveBlend??(raw.moving?1:0);
    const distance=z.stepDistance??raw.walkDistance??z.walkDistance??0;
    const seed=raw.phaseSeed||0;
    const fallen=raw.fallen;
    if(fallen&&raw.previous?.source){
      Object.assign(o,raw.previous.source);
      o.rot=0;o.liftPose=0;
    }else{
      o.time=time;o.seed=seed;
      o.move=clamp(moving);
      if(o.phase==null||elapsed<0||elapsed>.35||distance<state.distance){
        o.phase=wrap(distance/step+seed/TAU);
      }else if(elapsed>0){
        const surge=z.shieldBashRush>0||z.lungeRush>0;
        const x=surge?dx/road:distance-state.distance;
        // A fast charge is longer than a natural stride. Let its leading
        // foot skid, rather than replaying a march ten times a second.
        o.phase=wrap(o.phase+clamp(x/step,0,(n===7?4.1:3.1)*elapsed));
      }
      state.x=raw.x;state.distance=distance;
      o.action='';o.u=0;o.rot=0;o.fall=0;o.liftPose=0;
      o.bare=(n===10||n===11)&&(raw.hasArmor===false||z.potLost||z.shieldLost)||n===19&&!!raw.armLost;
      o.air=raw.cling?1:clamp(raw.airBlend||gate(raw.jumpZ||0,5,n===7?32:78));
      o.hit=raw.flinch||0;o.hitDir=raw.hitDir&&raw.hitDir!==raw.flipX?-1:1;
      o.hitHeight=z.hitHeight;
      o.sprint=clamp((z.sprintDuckTimer||0)*6);
      o.hang=clamp(z.wire?.hang??z.ride?.hang??0);
      o.carry=z.raidCase?.since!=null?gate(time-z.raidCase.since,0,.23):0;
      o.pick=z.raidCase?.reach||0;o.fatigue=raw.exhausted?1:0;
      o.cast='';o.flight=0;o.release=0;o.jammed=false;o.cable=null;
      M.aimContact(o,n,scale,z.attackRange);
      if(z.duel)duel(o,z);
      else if(z.isMiniBoss){
        o.launchUnit=scale;
        elite(o,z);
        if(o.action==='aim')o.move*=1-gate(o.u,.03,.24)*(1-gate(o.u,.594,.973));
      }
      else special(o,z,n,raw);
      if(!o.action&&prev&&!(n===16&&raw.attackLunge>0)&&linger[prev]&&elapsed>=0&&elapsed<.16&&last>0&&last<1&&!(z.guardStrikePending||z.strikePending)){
        const start=state.tail?.id===prev?state.tail.at:priorTime;
        state.tail={id:prev,at:start};
        const q=last+(1-last)*elapsed/max(elapsed,start+linger[prev]-priorTime);
        if(Number.isFinite(q)&&q<1)at(o,prev,q);
      }else state.tail=null;
      // Finish the foot pose at actual touchdown. The generic air blend
      // can remain positive for several frames after jumpZ is already zero.
      if(o.air>0&&raw.jumpZ!=null&&!raw.cling&&!z.railJump&&!z.ride&&!z.wire&&!z.raidDrop){
        o.air=min(o.air,gate(raw.jumpZ,0,max(23,scale*15)));
      }
      if(n===7){
        if(raw.jumpZ!=null)o.air=gate(raw.jumpZ,0,39);
        if(o.action==='pounce')o.move*=1-gate(o.u,0,.302)*(1-gate(o.u,.812,.987));
      }
      if(!o.action&&raw.attackLunge>0&&!raw.exhausted&&!(z.duel&&time<z.duel.recoverUntil)){
        const base=1-raw.attackLunge;
        const id=o.bare?n===11?'unarmed':'bare':'attack';
        at(o,id,z.isBoss||z.isMiniBoss?keyed(base,.56,1):base);
      }
      // A flying weapon must not remain in the fist at the same time.
      if(n===26||n===27){
        const missile=global.CombatSystem?.enemyProjectiles?.find(a=>a.owner===z&&(a.isBoomerangCleaver||a.isSpinningCleaver||a.isButcherHook));
        if(missile&&!missile.vanished){
          o.cast=missile.isBoomerangCleaver?'battleaxe':missile.isButcherHook?'hook':'cleaver';
          const catchUp=missile.returning&&!missile.returned?gate(abs(missile.x-z.x),62,186):1;
          o.release=gate(missile.flight||0,0,.117)*catchUp;
          // While the grip is closed, let the hand layer cover the haft.
          // Ordnance checks the visible layer before drawing a second copy.
          if(o.release<=.09&&missile.castFrom&&!missile.isButcherHook)o.cast='';
        }
      }
      // Some skills hold the last walking blend while x is locked.
      // Do not resume a stale airborne foot when the action releases.
      if(wasMoving!=null&&elapsed>0&&elapsed<.16){
        if(!raw.moving&&dx<.01)o.move=min(o.move,wasMoving*Math.exp(-12*elapsed));
        o.move=clamp(o.move,wasMoving-10*elapsed,wasMoving+10*elapsed);
      }
      if(raw.waking!=null){
        o.move=0;o.fall=1-gate(raw.waking,0,.94);o.fallDir=(raw.fallDir||1)*(raw.flipX||1);
      }
    }
    const defer=!fallen&&(n===18||n===12||n===9);
    o.armLost=!defer&&!!raw.armLost;o.legCrippled=!defer&&!!raw.legCrippled;o.headless=!!raw.headless;
    if(fallen){
      o.fall=clamp(raw.progress??raw.fall??0);o.fallDir=(raw.fallDir||1)*(raw.flipX||1);
    }
    return o;
  }
  Object.assign(M,{intent:options,duel,elite,special});
})(window);