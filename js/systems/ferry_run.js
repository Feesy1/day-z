// The last radio message promises a return boat when two lights are on.
// Keep the full movement and weapon systems on the way back to pier 04.
(function(global){
  'use strict';
  function preload(){
    const r=global.GameRenderer;
    for(const k of ['horizon','deck','props','wharf'])r.ensureAssetLoaded?.('pier_'+k);
  }
  function scene(start){
    return {start,returnTrip:true,path:{drum:1270,lamps:2600,crate:0},bands:{},pickAt:0,
      tug:start-340,velocity:0,waiting:true,nextShot:0,rounds:0,reply:false,answerAt:null};
  }
  function enter(e,t,resume){
    if(!t.post.ferry)return;
    preload();
    const s=t.ferry=scene(t.entry);
    const c=t.circuit={live:false,forced:true,at:s.start+s.path.lamps,x:s.start+s.path.drum,
      bar:s.start+s.path.lamps+145,fired:null,contacts:0};
    t.cache={x:t.site-1011,used:null};
    if(resume?.beacons||t.mode!=='road'){
      s.reply=true;s.answerAt=-5;
      c.live=true;c.fired=-5;c.trip=-11;c.firstAt=-15;
      if(e.onRoad){
        e.player.x=c.x+73;
        e.cameraX=e.player.x-e.viewWidth*.39;
        if(e.companion)e.companion.x=e.player.x-89;
        t.furthest=e.player.x-t.entry;
      }
      s.tug=e.player.x+241;
      if(e.onRoad)t.packs.push({x:c.at+402,side:1,list:['leaper','runner','tank','walker','runner']});
      t.line=true;
    }
  }
  function strike(e,t,s,dt){
    const bolt=s.shot;
    if(bolt){
      const z=bolt.foe;
      bolt.age+=dt;
      if(bolt.age>=bolt.flight&&!bolt.hit){
        bolt.hit=true;
        const x=bolt.tx,y=e.groundY-bolt.h;
        global.VfxSystem.spawnBurst(x,y,'#fff3b1',6,true);
        for(const target of e.zombies.slice()){
          if(target._dead||target.isBoss||Math.abs(x-target.x)>106)continue;
          const dmg=target.maxHp*(target.isMiniBoss?.125:target===z?.79:.46);
          const side=Math.sign(target.x-e.player.x)||1;
          global.CombatSystem.damageZombie(target,Math.ceil(dmg),231,side,true,
            {fixedDamage:true,isExplosive:true,fromPost:true},e);
          t.circuit.contacts++;
        }
      }
      if(bolt.age>=bolt.flight+.22)s.shot=null;
      return;
    }
    const p=e.player;
    if(e.time<s.nextShot||e.atExit||e._finish||e.travelling&&t.locked||
       s.tug<e.cameraX-87 || s.tug>e.cameraX+e.viewWidth+80)return;
    // The operator follows Alex's fire. No shot is fired at rest or at
    // unseen targets. A moving target can leave the impact point.
    if(!p._prevWantShoot&&!(p.shotKickAnim>0))return;
    let foe=null,dist=Infinity;
    for(const z of e.zombies){
      const d=Math.abs(z.x-p.x);
      if(z._dead||z.isBoss||d>677||d>=dist||z.x<e.cameraX+46||z.x>e.cameraX+e.viewWidth-46)continue;
      foe=z;dist=d;
    }
    if(!foe)return;
    const tx=foe.x+Math.max(-29,Math.min(29,(foe.vx||0)*.087));
    const h=Math.min(141,foe.height*.53)+(foe.jumpZ||0);
    s.shot={foe,tx,h,age:0,flight:.104+Math.abs(tx-s.tug)*.00014,dir:Math.sign(tx-s.tug)||1};
    s.nextShot=e.time+2.76;
    global.EventBus.emit('ferry:cover',s.shot);
  }
  function follow(e,t,dt){
    const s=t.ferry;
    if(!s.reply)return;
    const aim=e.atExit?e.player.x+1000:e.player.x+Math.min(307,e.viewWidth*.25)+Math.min(168,(e.player.vx||0)*.62);
    const delta=aim-s.tug;
    const speed=Math.max(-91,Math.min(e.atExit?379:416,delta*(delta<0?.69:1.04)));
    s.velocity+=(speed-s.velocity)*(1-Math.exp(-dt*2.7));
    s.tug+=s.velocity*dt;
    strike(e,t,s,dt);
  }
  function light(e,t,c){
    const fx=global.VfxSystem,fire=x=>fx.spawnBurst(x,e.groundY-213,'#fff0ad',8,true);
    if(!c.live && c.firstAt==null && e.player.x>=c.x-41){
      c.firstAt=e.time;fire(c.x);
      global.EventBus.emit('ferry:lit',c);
      global.March.launch(e,t,{side:1,list:['walker','runner','walker','leaper']});
    }
    if(!c.live && e.player.x>=c.at){
      c.live=true;c.trip=e.time;t.locked=true;
      t.cue=null;
      e.addShake(4,.11);
      fire(c.at);
      global.EventBus.emit('journey:trip',c);
      global.March.launch(e,t,{side:1,list:['runner','runner','riot','runner','walker','hound_z','runner'],fast:true,breach:true});
    }
    if(c.live&&c.fired==null&&e.player.x<=c.x+50){
      const s=t.ferry;
      c.fired=s.answerAt=e.time;s.reply=true;t.locked=false;
      s.tug=c.x-370;
      t.pressure*=.54;
      fire(c.x);
      global.TrailKit.restore(e,.32);
      global.PropsSystem.shieldTimer=Math.max(global.PropsSystem.shieldTimer,3.8);
      global.Journey.secure(e,false);
      global.EventBus.emit('ferry:answer',c);
      const lang=global.I18n.getLang();
      global.Journey.cue(e,t.post.name[lang==='ru'?0:1],lang==='ru'?
        'Лида. «Узнал красную штору? Иди вдоль причала. Мы прикроем!»':
        'Lida. “See the red curtain? Head down the pier. We’ll cover you!”',3.65);
      t.packs.push({x:c.at+402,side:1,list:['leaper','runner','tank','walker','runner']});
    }
  }
  function hud(e,t,r){
    const c=t.circuit,done=c.fired!=null;
    const goal=done?t.site:t.locked||c.firstAt==null?c.x:c.at;
    const n=Math.max(1,Math.ceil(global.Itinerary.meters(Math.abs(goal-e.player.x))));
    const d=' '+n+(r?' м':'m');
    const lead=done?(r?'Два огня':'Both lights'):t.locked?(r?'Погас первый':'Light one out'):
      (r?'Причал 04':'Pier 04');
    const text=done?(r?'К кранам':'Cranes'):t.locked?(r?'← К огню':'← Beacon'):
      c.firstAt==null?(r?'К огню':'Beacon'):(r?'Ко второму':'Next light');
    const pct=done?66+34*(e.player.x-c.x)/(t.site-c.x):t.locked?45:33*(c.firstAt!=null);
    return {lead,goal:text+d+(t.locked?'':' →'),pct:Math.max(0,Math.min(100,pct)),alert:!!t.locked};
  }
  global.FerryRun={preload,scene,enter,follow,light,hud};
})(window);