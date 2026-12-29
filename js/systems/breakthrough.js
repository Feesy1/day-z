// Field sections that scroll further through the district. Replay from the
// journal keeps the original fixed arena and score requirements.
(function(global){
  'use strict';
  const lines={
    4:[1770,4530,7120],
    11:[1580,4050,6870,9310],
    17:[2050,4590,8140,10650],
    22:[1790,4300,6590,9030,11800]
  };
  const races={9:8780,23:12660,26:13340};
  function install(e,t){
    const type=e.dayConfig.type,day=e.dayConfig.day;
    const dark=type==='blackout_hold';
    if(!dark && type!=='blitz')return;
    const locations=dark?lines[day]:[races[day]];
    if(!locations||!locations.length||!locations[0])return;
    const span=locations[locations.length-1];
    const nodes=locations.map((d,i)=>({x:t.site+d,i,lit:null,active:0}));
    const q=t.push={dark,day,span,nodes,index:0,lastLit:0,furthest:0,run:0,hit:0,
      flare:null,tail:3.2,finish:t.site+span,shots:0,finished:false};
    e.worldWidth=Math.max(e.worldWidth,q.finish+1310);
    if(dark){
      const guards={4:[['runner','walker'],['walker','runner','runner']],
        11:[['riot','runner'],['runner','leaper'],['riot','runner','hound_z']],
        17:[['tank','runner'],['leaper','runner'],['tank','hound_z']],
        22:[['riot','walker'],['tank','runner'],['leaper','runner'],['tank','riot']]};
      q.hatches=guards[day].map((types,i)=>({
        types,x:nodes[i].x+((day===4&&i===1||day===11&&i===2)?1164:643+i%2*149),
        relief:day===4&&i===1||day===11&&i===2,step:0,openedAt:-10,shutAt:-10,charge:0
      }));
    }
    // Move the fixed traps onto the traversable strip. Leave the power
    // switches clear. Barrels retain their persistent destroyed state.
    const props=global.PropsSystem;
    const drums=props.barrels;
    const count=Math.floor(span/(dark?2470:1920));
    for(let i=drums.length;i<count;i++){
      drums.push({uid:'stretch_'+i,x:0,y:e.groundY+2,hp:42,maxHp:42,hitFlash:0,exploded:false});
    }
    function clear(x){
      const overlap=nodes.find(a=>Math.abs(a.x-x)<320);
      if(overlap)return overlap.x-377;
      const h=q.hatches?.find(a=>Math.abs(a.x-x)<239);
      return h?h.x+321:x;
    }
    for(let i=0;i<drums.length;i++){
      drums[i].x=clear(t.site+Math.round(span*(i+.58)/drums.length));
    }
    for(let i=0;i<props.streetHazards.length;i++){
      const n=props.streetHazards[i];
      n.x=clear(t.site+Math.round(span*(i+.27)/props.streetHazards.length));
      if(drums.some(v=>Math.abs(v.x-n.x)<249))n.x=clear(n.x+514);
    }
    if(!dark){
      q.carts=[];
      const marks=day===9?[.21,.65]:day===23?[.12,.39,.69]:[.22,.54,.79];
      q.hatches=[];
      for(const k of marks){
        const x=t.site+Math.round(k*span);
        const types=day===9?['runner','walker','hound_z']:day===23?['riot','runner','runner','leaper']:
          ['firefighter','runner','hound_z','runner'];
        const h={x:x+562,types,step:0,openedAt:-10,shutAt:-10,charge:0};
        q.hatches.push(h);
        q.carts.push({x,speed:0,angle:0,hit:new Set(),hatch:h});
        // Reserve the handle, the run-up and the first few metres of roll.
        for(const b of drums)if(b.x>x-249&&b.x<x+731)b.x=x+881;
        for(const a of props.streetHazards)if(a.x>x-208&&a.x<x+725)a.x=x+1206;
      }
    }
  }
  function start(e,t){
    const q=t.push;
    if(!q)return;
    const us=global.I18n.getLang()!=='ru';
    const msg=q.dark?
      (q.day===4?(us?'Four kills in the beam. Light knocks climbers off the wire.':'Убей четверых в луче. Свет сбрасывает Верхолаза с проводов.'):
        us?'Four kills in the beam. Carry the flare to the lamp.':'Убей четверых в луче. Донеси заряд до фонаря.'):
      (us?'Run to the exit. Push a cart into the pack.':'Прорвись к выходу. Толкни тележку в стаю.');
    if(q.dark||q.day===9)global.Journey.cue(e,t.post.name[us?1:0],msg,3.8);
    if(!q.dark)e._radioEvents=e._radioEvents.filter(ev=>ev.t!==2.35);
  }
  function charged(e,q){
    return (e.night?.lit||0)>q.lastLit;
  }
  function move(e,old){
    const q=e.journey.push;
    if(!q.dark||q.finished)return;
    const next=q.nodes[q.index],p=e.player;
    if(!next||charged(e,q))return;
    // The breaker is on the far edge. Retreat is always possible.
    if(p.x>next.x+60 && p.x>old){
      p.x=Math.max(old,next.x+60);
      p.dashTimer=0;
    }
  }
  function ignite(e,q,lamp){
    q.index++;
    lamp.lit=e.time;lamp.active=6.9;
    // A single pole consumes a single full charge. Multiple flare
    // throws are common on the long runs through storage and quarantine.
    q.lastLit++;
    const y=e.groundY;
    e.addShake(3,.13);
    global.VfxSystem.spawnBurst(lamp.x,y-237,'#ffecaf',9,true);
    global.EventBus.emit('journey:lamp',lamp);
    const props=global.PropsSystem;
    global.TrailKit.restore(e,.055);
    if(q.day===22)props.dmgBoostTimer=Math.max(props.dmgBoostTimer,3.6);
    q.finished=q.index===q.nodes.length;
    if(q.finished)e.blackoutTimer=.73;
  }
  function zone(e,q,n,dt){
    n.active=Math.max(0,n.active-dt);
    const cold=q.day===17;
    for(const z of e.zombies){
      const dx=z.x-n.x;
      if(z._dead||z.hp<=0||Math.abs(dx)>249||z.lamp===n)continue;
      z.lamp=n;
      z.inFlare=true;
      if(z.isMiniBoss||z.isBoss)continue;
      z.stagger=Math.max(z.stagger||0,.59);
      z.vx=dx<=0?-230:105;
      z.guardStrikePending=false;
      z.attackAnim=0;
      z.attackTimer=Math.max(z.attackTimer||0,.89);
      if(cold)z.freezeTimer=Math.max(z.freezeTimer||0,2.7);
      const fx=global.VfxSystem;
      if(q.day===11)fx.spawnLightning([{x:n.x,y:e.groundY-231},{x:n.x+dx*.38,y:z.y-137},{x:z.x,y:z.y-85}],.17);
      fx.spawnBurst(z.x,z.y-69,cold?'#98faff':'#ffe19d',5,true);
      if(q.day===11)z.shockTimer=Math.max(z.shockTimer||0,1.3);
    }
  }
  function hatchRun(e,q){
    for(const h of q.hatches){
      if(h.spent||h.x-e.player.x>(q.dark?587:1014))continue;
      if(!h.queued){
        if(h.relief&&(e.journey.pressure>.58||e.player.hp<e.player.maxHp*.47||
            e.zombies.filter(z=>!z._dead&&Math.abs(z.x-e.player.x)<433).length>=4)){
          h.spent=true;continue;
        }
        h.queued=true;h.openedAt=e.time;
        global.EventBus.emit('defense:knock',h);
        continue;
      }
      if(!h.open && global.PlayerSystem.crossedOnDash(e.player,h.x-82,h.x+83)){
        h.shutAt=e.time;h.spent=true;h.queued=false;
        global.VfxSystem.spawnBurst(h.x,e.groundY-5,'#7effdb',7,true);
        global.EventBus.emit('defense:slam',h);
        continue;
      }
      if(e.time<h.openedAt+1.12+h.step*.23)continue;
      const ai=global.EnemySystem;
      h.open=true;
      if(!h.step)global.EventBus.emit('defense:open',h);
      if(ai.zombies.length<Math.min(16,e.dayConfig.maxAlive+2)){
        const z=ai.spawnZombieAt(h.x+(h.step?51:-12),h.types[h.step],e.dayConfig.hpScale,e);
        z.climbAt=e.time;
        z.facing=e.player.x<z.x?-1:1;
        z.attackTimer=.82;z._skillCd=1;
        z.stalker=true;
        if(z.type==='runner'||z.type==='hound_z')z.speed=z.baseSpeed=312;
      }
      if(++h.step>=h.types.length){h.queued=false;h.spent=true;}
    }
  }
  function lampRun(e,q,dt){
    hatchRun(e,q);
    const lamp=q.nodes[q.index];
    if(!lamp)return;
    if(charged(e,q) && e.player.x>=lamp.x-64)ignite(e,q,lamp);
    for(const n of q.nodes)if(n.active>0)zone(e,q,n,dt);
  }
  // Carts receive their momentum from Alex. No virtual damage radius:
  // the axle has to cross each target before the wheels jam.
  function roll(e,q,c,dt){
    const p=e.player,fx=global.VfxSystem;
    if(c.end!=null)return;
    if(!c.speed){
      const dash=p.dashFrom!=null&&p.dashDir>0;
      const gap=c.x-p.x;
      // Let the hand reach for the handle before the load moves. Pushing
      // is a single stride. Stopping before contact leaves the cart parked.
      if(c.braced==null){
        if(gap>219||gap< -42||p.vx<=0&&!dash||p.hookPullTimer>0||p.screamerPullTimer>0)return;
        if(!dash && p.facing>0){
          p.cartGrip={x:c.x-110,y:-99,weight:Math.min(1,(219-gap)/61),at:e.time};
        }
        if(gap>153)return;
        c.braced=e.time;c.windup=0;
        c.from=c.x;
        c.axle=p.x;
        c.dash=dash;
      }
      const elapsed=c.windup;
      c.windup+=dt;
      const press=c.dash||dash?1:Math.min(1,elapsed/.111);
      const nudge=Math.min(34,Math.max(0,p.x-c.axle));
      const prev=c.x;
      c.x=Math.max(prev,c.from+nudge);
      c.angle+=(c.x-prev)/16;
      if(p.facing>0 && !dash && !c.dash && Math.abs(c.x-p.x-152)<34){
        p.cartGrip={x:c.x-110,y:-99,weight:1,at:e.time};
      }
      if(press<1)return;
      c.start=e.time;
      c.speed=c.dash||dash?988:755;
      p.bashAt=e.time;
      p.shotStanceShots=0;
      global.EventBus.emit('journey:shove',c);
      fx.spawnDust(c.x,e.groundY,83,7);
    }
    const last=c.x;
    c.speed-=dt*203;
    c.x+=dt*c.speed;
    c.angle+=(c.x-last)/16;
    const props=global.PropsSystem;
    for(const z of [...e.zombies]){
      if(z._dead||z.jumpZ>93||z.hp<=0||c.hit.has(z)||z.x<last-21||z.x>c.x+91)continue;
      c.hit.add(z);q.hit++;c.bang=e.time;
      const force=Math.min(1,c.speed/432);
      z.stagger=Math.max(.35,z.stagger||0);
      fx.spawnBurst(z.x,e.groundY-66,'#ffdb86',5,true);
      global.CombatSystem.damageZombie(z,Math.ceil(force*z.maxHp*(z.isMiniBoss?.2:1.28)),390,1,true,
        {ram:true,fixedDamage:true,roadRam:true,knockback:390},e);
      c.speed-=z.isMiniBoss||z.type==='tank'?287:51;
      if(c.speed<170)break;
    }
    const hatch=c.hatch;
    if(hatch.shutAt<0 && hatch.x>=last-21 && hatch.x<=c.x+87){
      hatch.queued=false;hatch.spent=true;hatch.shutAt=e.time;
      fx.spawnBurst(hatch.x,e.groundY-5,'#7effdb',7,true);
      global.EventBus.emit('defense:slam',hatch);
    }
    const drum=props.barrels.find(b=>b.x>=last-19&&b.x<c.x+84);
    if(drum){props.damageBarrel(drum,drum.hp,e,true);c.speed=0;}
    if(c.speed<170||c.x>c.from+1400){
      c.end=e.time;c.speed=0;
      global.EventBus.emit('journey:jam',c);
      fx.spawnDust(c.x,e.groundY,123,9);
    }
  }
  function pursuit(e,q,dt){
    hatchRun(e,q);
    for(const c of q.carts)roll(e,q,c,dt);
    if(e.elapsed>q.tail){
      const ai=global.EnemySystem;
      q.tail=e.elapsed+(q.day===9?6.8:5.7)+(e.journey.pressure>.58?1.9:0);
      const n=q.day===9?2:3;
      for(let i=0;i<n&&e.zombies.length<Math.min(16,e.dayConfig.maxAlive);i++){
        const z=ai.spawnZombieAt(Math.min(e.cameraX-91,e.player.x-387)-i*96,
          i===0&&q.day>9?'hound_z':'runner',e.dayConfig.hpScale*.94,e);
        z.speed=z.baseSpeed=353-i*14;
      }
    }
    if(e.player.x>=q.finish-54)q.finished=true;
  }
  function step(e,t,dt){
    const q=t.push;
    if(q.finished)return;
    q.furthest=Math.min(q.span,Math.max(q.furthest,e.player.x-t.site));
    // Advance the columns by distance, so staying put never counts as travel.
    q.run=Math.floor(q.furthest/q.span*e.dayConfig.target);
    if(q.dark)lampRun(e,q,dt);
    else pursuit(e,q,dt);
  }
  function hud(e,ru){
    const q=e.journey.push;
    const n=q.nodes[q.index];
    const distance=Math.max(1,Math.ceil(global.Itinerary.meters((n?.x||q.finish)-e.player.x)));
    const pct=Math.min(100,Math.round((q.furthest/q.span)*100));
    const go=distance+(ru?' м →':'m →');
    if(q.dark){
      const high=e.night?.high;
      if(high&&high.phase==='mark'&&!high.lit){
        const left=high.x<e.player.x;
        const goal=left?(ru?'← Свети влево':'← Aim left'):(ru?'Свети вправо →':'Aim right →');
        return {lead:ru?'Верхолаз':'Climber',goal,pct,alert:true};
      }
      const lit=charged(e,q);
      const hit=e.night.hits,goal=e.night.goal;
      const bank=Math.min(q.nodes.length,e.night.lit)-q.lastLit;
      const lead=(ru?'Свет ':'Lights ')+q.index+'/'+q.nodes.length+(bank>1?'  +'+(bank-1):'');
      const beam=(ru?'В луче ':'In beam ')+hit+'/'+goal;
      return {lead,goal:lit?(ru?'К фонарю ':'Lamp ')+go:distance<6?beam:go+'  ·  '+hit+'/'+goal,
        pct,alert:!lit&&distance<=2};
    }
    const rolling=q.carts.find(c=>c.speed>0&&c.hit.size>0);
    const impact=e.blitz&&e.time-e.blitz.bumpAt<.85&&e.blitz.depth>1?e.blitz.depth:0;
    const lead=rolling?(ru?'Таран ×':'Ram ×')+rolling.hit.size:
      impact?(ru?'Сбито ×':'Impact ×')+impact:ru?'Прорыв':'Breakthrough';
    return {lead,goal:(ru?'Выход ':'Exit ')+go,pct};
  }
  global.Breakthrough={install,start,move,step,hud};
})(window);