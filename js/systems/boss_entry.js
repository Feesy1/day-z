// Bosses are anchored to their part of the street. Reaching the mark is
// the only trigger on the journey. Archive fights retain their old timing.
(function(global){
  'use strict';
  const sites={
    // Crossing distance, entrance, warning side, place, building label.
    3: [1820,'gate',1,'К воротам','Prison gate','04'],
    5: [2030,'hook',-1,'К цепи','Meat hook','05'],
    7: [2170,'steam',1,'К вентилю','Steam valve','07'],
    9: [2370,'hive',1,'К кладке','Egg sac','09'],
    12:[2860,'gate',1,'К шлюзу','Guard lock','12'],
    15:[2740,'drop',1,'К тросам','Cables','15'],
    18:[2490,'hook',-1,'К выходу','Cold room','18'],
    21:[3190,'gate',1,'К трапу','Gangway','21'],
    24:[1170,'tube',1,'К колбе','Vat','24'],
    27:[2700,'drop',-1,'К шахте','Shaft','27'],
    30:[1860,'tube',1,'К ядру','Core','30']
  };
  function install(e,t,resume){
    if(e.dayConfig.type!=='boss')return;
    const day=e.dayConfig.day,s=sites[day];
    if(!s)return;
    const [stretch,kind,side,ru,en,num]=s;
    if(kind==='hive')global.GameRenderer.ensureAssetLoaded?.('prop_cocoon');
    const goal=t.site+stretch;
    const x=goal+(side===1?476:-423);
    e.worldWidth+=stretch;
    const post=t.approach={day,side,goal,kind,ru,en,x,num,
      stretch,trigger:null,release:null,warn:null,fragments:[],hit:null};
    // Keep the doorway clear of any fuel drum or vehicle. The player
    // can still choose to lure the boss back to the remaining traps.
    for(const obj of [...e.streetHazards,...e.barrels]){
      if(obj.x>t.site+610)obj.x+=stretch;
      if(Math.abs(obj.x-x)<316)obj.x=x+(obj.x<x?-446:446);
    }
    if(resume?.atBoss){
      t.atBoss=true;
      e.player.x=goal-127;
      e.cameraX=e.player.x-e.viewWidth*.43;
      if(e.companion)e.companion.x=e.player.x-99;
    }
  }
  function before(e,t){
    const a=t.approach;
    if(!a||e.bossSpawned)return;
    const p=e.player;
    if(a.warn==null&&p.x>=a.goal-487){
      a.warn=e.time;
      e.addShake(2.6,.15);
      global.EventBus.emit('journey:rumble',a);
    }
    if(p.x<a.goal||a.trigger!=null)return;
    a.trigger=e.time;
    const ai=global.EnemySystem;
    ai.spawnTimer=Math.max(ai.spawnTimer,2.4);
    if(!t.atBoss){
      t.atBoss=true;
      global.Journey.secure(e);
    }
    global.EventBus.emit('journey:release',a);
  }
  function ready(e){
    const a=e.journey.approach;
    return a.trigger!=null && e.time>=a.trigger+(a.side===-1?.69:a.kind==='gate'?.095:.36);
  }
  function spawn(e,ai){
    const t=e.journey,a=t.approach,m=e.dayConfig,fx=global.VfxSystem;
    a.release=e.time;
    ai.spawnBoss(m.bossId,m.hpScale,e,a.side);
    const z=ai.getActiveBoss();
    z.x=a.x;
    z.y=e.groundY;
    z.facing=z.x>e.player.x?-1:1;
    const fall=a.kind==='drop'||a.kind==='hook';
    a.duration=fall?.58:a.kind==='tube'?.56:a.kind==='gate'?.61:.41;
    z.entrance=a;
    z.jumpZ=fall?e.groundY+69:0;
    z.attackTimer=1.27;
    z.abilityCd=1.18;
    fx.spawnSmoke(a.x,e.groundY-44,10);
    if(!fall&&a.kind!=='gate'){
      const glass=a.kind==='tube';
      const n=fx.reduced?5:glass?21:13;
      for(let i=0;i<n;i++){
        const side=i%2?1:-1;
        a.fragments.push({x:side*(i*19%86),h:35+(i*83%193),vx:side*(55+i*33%256),
          vz:104+i*77%254,spin:(i*17%20-10),angle:3.71*i,r:4+i*131%9});
      }
    }
  }
  function motion(e,z,dt){
    const a=z.entrance;
    const u=Math.min(1,(e.time-a.release)/a.duration);
    const fall=a.kind==='drop'||a.kind==='hook';
    if(fall){
      z.jumpZ=(e.groundY+69)*(1-u*u);
      z.x=a.x+a.side*86*(1-u);
    }else{
      z.x=a.x-a.side*49*u*u;
    }
    z.animTime+=dt*.56;
    if(u<1)return;
    z.entrance=null;z.jumpVz=z.jumpZ=0;
    a.hit=z.entranceLanded=e.time;
    const fx=global.VfxSystem;
    z.duel.recoverUntil=e.time+.21;
    if(a.kind==='hive')fx.spawnBurst(z.x,z.y-77,'#91ea97',12,true);
    if(a.kind==='steam')fx.spawnSmoke(z.x,z.y-101,11);
    fx.spawnDust(z.x,z.y+1,a.side*97,16);
    e.addShake(fall?8:5,.19);
    global.EventBus.emit('journey:land',a);
    // Clear the landing place without ever applying surprise contact
    // damage to Alex. The first actual attack has its ordinary warning.
    const radius=a.day===27?Math.min(710,e.viewWidth*.64):121;
    global.Crowd.sweep(e,z,z.x-radius,z.x+radius,0,a.day===27?328:131,{rank:0});
  }
  function hud(e,ru){
    const a=e.journey.approach;
    const dist=Math.max(1,Math.ceil(global.Itinerary.meters(a.goal-e.player.x)));
    const pct=Math.max(0,100-(a.goal-e.player.x)*100/a.stretch);
    const place=e.journey.post.name[ru?0:1];
    if(a.trigger!=null)
      return {lead:place,goal:a.side<0?(ru?'← За спиной':'← Behind you'):(ru?'Отойди ←':'Fall back ←'),pct:100,alert:true};
    const armor=a.day===30?global.Roots.armorLoss(global.SaveManager):0;
    const lead=armor && e.elapsed<3.12 ? (ru?'Броня −':'Armor −')+armor+'%':place;
    return {lead,goal:(ru?a.ru:a.en)+' '+dist+(ru?' м →':'m →'),pct};
  }
  global.BossEntry={install,before,ready,spawn,motion,hud};
})(window);