// Salvaged field modules live only on the continuous walk. The two cases
// share one latch. Walking to either one equips it and dismantles the other.
// State at a post is a value snapshot, never a reference to a moving drop.
(function(global){
  'use strict';
  const {min,max,abs,round,ceil,sign,floor}=Math;
  const levels=[0,5,21,59,123,213,339,486];
  const labels={
    arc:['Разряд','Arc'],
    frost:['Иней','Frost'],
    blast:['Отбой','Repulse'],
    plate:['Щит','Shield']
  };
  const colors={arc:'#ffbd39',frost:'#66e3ff',blast:'#ff7355',plate:'#66ffaf'};
  const weapons=['arc','frost','blast'];
  // These gates are always last on their day. A checkpoint in the next
  // district therefore already proves the kill, including on older saves.
  const lessons=[
    {day:3,kind:'plate',mod:'blast',ru:'Разбитый щит вернёт заряд',en:'A broken shield restores a charge'},
    {day:9,kind:'frost',mod:'frost',ru:'После заморозки отступи и оставь лёд',en:'Back off after a freeze to lay ice'},
    {day:15,kind:'arc',mod:'arc',ru:'Разряд бьёт и за спину',en:'Arcs can now hit behind you'},
    {day:21,kind:'blast',mod:'blast',ru:'С «Отбоем» рывок расталкивает толпу',en:'Dash with Repulse to scatter the crowd'}
  ];
  const learned=(t,day)=>t.patrol?lessons.length:lessons.filter(a=>day>a.day).length;
  const bounded=(v,high)=>Number.isSafeInteger(v)&&v>=0?min(high,v):0;
  const valid=v=>weapons.includes(v);
  const rank=parts=>1+levels.slice(1).filter(x=>x<=parts).length;
  const label=(id,ru)=>labels[id][ru?0:1];
  function memory(raw){
    if(!raw||typeof raw!=='object')return null;
    const mod=valid(raw.mod)?raw.mod:null;
    const item=raw.pending,wave=bounded(raw.wave,6);
    const pending=item&&valid(item.mod)?{mod:item.mod,quality:max(1,bounded(item.quality,3))}:null;
    if(pending){
      if(valid(item.alt)&&item.alt!==item.mod)pending.alt=item.alt;
      if(item.chosen===pending.mod||item.chosen===(pending.alt||'plate'))pending.chosen=item.chosen;
    }
    return {
      parts:bounded(raw.parts,levels.at(-1)),mod,charge:mod?bounded(raw.charge,6):0,
      plate:bounded(raw.plate,2),quality:mod?max(1,bounded(raw.quality,3)):1,
      wave,score:bounded(raw.score,24),pending,
      ...(wave&&raw.pair===true?{pair:true}:{})
    };
  }
  function snapshot(t,next){
    const q=t.trophy;
    if(!q)return null;
    const box=q.box;
    const pending=!next&&box?{mod:box.mod,quality:box.quality}:null;
    if(pending&&box.alt)pending.alt=box.alt;
    if(pending&&box.chosen)pending.chosen=box.chosen;
    return {parts:q.parts,mod:q.mod,charge:q.charge,plate:q.plate,quality:q.quality,
      wave:next?0:q.wave,score:next?0:q.score,pending,
      ...(!next&&q.pair?{pair:true}:{})};
  }
  // Rerunning a gate cannot reroll the contents. This hash also does not
  // disturb the RNG used for hit rolls and enemy selection.
  function roll(t,q){
    const step=t.post.index,j=q.wave;
    if(!t.patrol){
      if(!step)return {mod:'arc',quality:1};
      if(step===1)return {mod:'arc',quality:2};
      if(step===2&&j===0)return {mod:'frost',quality:1};
      if(step===3&&j===0)return {mod:'blast',quality:2};
    }
    let bits=Math.imul(73*t.number+131*j+5,0x45d9f3b);
    bits=Math.imul(bits^(bits>>>16),0x45d9f3b)>>>0;
    const odds=bits%100;
    // The first choice on a street comes from that district. Follow-ups
    // rotate, so the player can see different effects in a single defence.
    const index=(step+floor(step/4)+t.patrol+j)%3;
    let mod=weapons[index];
    if(j===0&&q.mod===mod&&q.charge>0)mod=weapons[(index+1)%3];
    const quality=odds<q.rank*3?3:odds<17+q.rank*6?2:1;
    return {mod,quality};
  }
  function prepare(e,t,q){
    const m=e.dayConfig,day=m.day;
    const intro=!t.patrol&&t.post.index<2;
    const boss=m.type==='boss';
    q.maxWaves=intro?1:boss?2:day<4?3:day<12?4:5;
    q.goal=intro?3:q.wave===0?min(8,4+floor(day/6)):
      min(19,(boss?6:8)+floor(day*.37)+(q.wave%2?0:2));
    q.score=min(q.score,q.goal);
    q.upcoming=q.wave<q.maxWaves?roll(t,q):null;
    q.carrier=null;
  }
  // Swapping in the test range keeps the active player and the real
  // weapon stats. Practice rounds have no checkpoints or loot economy.
  function practice(e,kind){
    e.range=null;
    if(!global.WeaponTest?.active||e.mode!=='endless'||!e.player||
       (!valid(kind)&&kind!=='plate'))return;
    const plate=kind==='plate',p=e.player;
    const mod=plate?'arc':kind;
    const q={...memory({parts:levels.at(-1),charge:plate?0:6,quality:3,
      plate:plate?2:0,mod}),rank:levels.length,lastX:p.x,tier:lessons.length,
      chargedAt:-2,cool:0,marks:[],last:-5};
    e.range={trophy:q};
    // Keep an ongoing fight intact. On an empty range the group spawns
    // at a useful distance for the selected drill, including a flank.
    const run=e.survival;
    if(!run||run.wave!==1||run.sent||e.zombies.some(z=>!reject(z)))return;
    // Keep an explosive or a parked alarm off the firing line. Otherwise
    // the opening shot can set off a drum before anyone reaches the ice.
    for(const objs of [e.barrels,e.streetHazards]){
      for(let i=objs.length-1;i>=0;i--)if(abs(objs[i].x-p.x)<730)objs.splice(i,1);
    }
    const line=plate?[112,310,404]:kind==='blast'?[125,182,239]:
      kind==='arc'?[177,268,345,-254]:[191,277,362,475];
    for(const dx of line){
      const x=p.x+(p.facing||1)*dx*min(1,e.viewWidth/930);
      const pursuer=kind==='frost'&&dx===line.at(-1);
      global.EnemySystem.spawnZombieAt(x,pursuer?'runner':'walker',kind==='frost'?2.4:1.55,e);
    }
    run.sent=line.length;
    run.beat=1;
    run.next=e.time+2.85;
  }
  function enter(e,t,resume){
    const save=memory(resume?.trophy)||memory({});
    const q=t.trophy={...save,rank:rank(save.parts),lastX:e.player.x,
      tier:learned(t,e.dayConfig.day),rime:null,chargedAt:-2,rammed:null,lesson:null,
      cool:0,ready:0,marks:[],last:-5,carrier:null,box:null,candidate:null};
    prepare(e,t,q);
    // A checkpoint in the middle of a choice restores exactly that pair.
    // Only their position is local to the new entry point.
    if(q.pending){
      q.box=place(e,t,q.pending,e.player.x,73);
      // A dash can commit the choice before the cases land.
      const choice=q.pending.chosen;
      if(choice&&(!q.box.solo||choice===q.box.mod))q.box.chosen=choice;
      q.pending=null;
    }
  }
  function addParts(e,q,n){
    const old=q.rank;
    q.parts=min(levels.at(-1),q.parts+n);
    q.rank=rank(q.parts);
    if(old<q.rank){
      q.promotion=e.time;
      global.EventBus.emit('trophy:rank',{rank:q.rank});
    }
  }
  function place(e,t,item,from,height){
    const p=e.player,post=e.route?.posts?.current,c=t.circuit;
    const solo=!t.patrol&&t.post.index===0;
    let left=(e.worldLeft||0)+74,right=e.worldWidth-74;
    if(post&&post.openedAt==null)right=min(right,post.x-78);
    if(t.locked&&c)right=min(right,c.bar-63);
    if(t.mode==='field'){
      if(e.shore)right=min(right,e.shore.start+e.shore.path.lamps-104);
      const hoist=t.roof?.locks[t.roof.index];
      if(hoist)right=min(right,hoist.x);
      const push=t.push;
      if(push?.dark&&!push.finished&&(e.night?.lit||0)<=push.lastLit){
        const lamp=push.nodes[push.index];
        if(lamp)right=min(right,lamp.x+60);
      }
      if(e.dayConfig.missionId==='d2_m0'){
        const props=global.PropsSystem;
        const sample=props.bioCases[props.bioCasesCollected];
        left=max(left,205);right=min(right,(sample?.x||2380)+135);
      }
      const job=e.convoyVan?.job;
      if(job&&job.kind!=='push'&&job.phase!=='board'){
        const grip=job.target+job.dir*62;
        if(job.dir>0&&p.x<=grip)right=min(right,grip);
        if(job.dir<0&&p.x>=grip)left=max(left,grip);
      }
    }
    // Usable play space can narrow at a stopped roof, a driven shutter,
    // the signal at the end of the pier or the patrol car.
    const reach=solo?208:min(248,round(e.viewWidth*.221));
    const front=max(p.x,min(right,p.x+reach)),back=min(p.x,max(left,p.x-reach*.65));
    return {...item,from:max(p.x-409,min(p.x+409,from)),height,front,back,origin:p.x,
      at:e.time,solo,chosen:null};
  }
  function open(e,t,q,x,h,bonus=false){
    if(!q.upcoming||q.box)return;
    const item=q.upcoming;
    if(bonus)item.quality=min(3,item.quality+1);
    q.box=place(e,t,item,x,h);
    // When both plate pockets are full, offer a second kind of ammunition.
    // The pair is fixed on landing, even if a hit breaks a plate afterwards.
    if(!q.box.solo&&q.plate===2){
      q.box.alt=q.mod&&q.mod!==item.mod?q.mod:
        weapons[(weapons.indexOf(item.mod)+1+(q.wave%2))%3];
    }
    q.wave++;
    q.score=0;
    q.ready=e.time+7.35;
    q.pair=true;
    prepare(e,t,q);
    // Leave room to see the split. Scripted guards, clocks, the express
    // and bosses do not wait for the player to pick anything up.
    if(t.mode==='field'&&!e.shore&&!e.bossSpawned&&!t.raid){
      const ai=global.EnemySystem;
      if(ai.surgeActiveTimer<=0)ai.spawnTimer=max(ai.spawnTimer,1.12);
    }
    global.EventBus.emit('trophy:drop',{n:q.wave,kind:item.mod,level:item.quality});
  }
  function charge(q,box,kind=box.mod){
    if(kind==='plate')return min(2,q.plate+(box.quality===3?2:1));
    const retained=q.mod===kind?min(2,q.charge):0;
    return min(6,2+box.quality+(q.rank>=5?1:0)+retained);
  }
  function pick(e,t,q,kind){
    const box=q.box;
    if(!box)return;
    q.box=null;
    const attack=kind&&kind!=='plate',rare=box.quality;
    if(attack){
      const repeat=q.mod===kind;
      q.charge=charge(q,box,kind);
      q.quality=repeat?max(q.quality,rare):rare;
      q.mod=kind;
    }else if(kind==='plate'){
      q.plate=charge(q,box,kind);
    }
    // The reserve is bounded and belongs to the field kit. No shop
    // inventory, weapon selection, XP, cash or premium currency is changed.
    addParts(e,q,kind?rare:1);
    q.last=e.time;q.claim={kind,x:kind===box.mod?box.front:box.back,quality:rare,at:e.time};
    if(kind){
      const fx=global.VfxSystem;
      fx.spawnBurst(q.claim.x,e.groundY-31,colors[kind],8,true);
      global.EventBus.emit('trophy:pick',{n:attack?q.charge:q.plate,kind,level:rare,rank:q.rank});
    }
    // The level gained from this pair affects later drops, never this one.
    if(q.upcoming)q.upcoming=roll(t,q);
    e.onHudUpdate?.(true);
  }
  function collect(e,t,q){
    const box=q.box,age=e.time-box.at,x=e.player.x;
    // Remember a sprint through the landing position, even when the box
    // is still in the air. A stationary player can choose either side.
    const lo=min(q.lastX,x),hi=max(q.lastX,x);
    const forward=box.front-box.origin,reverse=box.origin-box.back;
    const close=48;
    if(!box.chosen){
      if(!box.solo&&lo<=box.back+close&&hi>=box.back-close&&
        (reverse>close||x<box.origin-3))box.chosen=box.alt||'plate';
      else if(hi>=box.front-close&&lo<=box.front+close&&
        (forward>close||x>box.origin+3))box.chosen=box.mod;
      else if(forward<=close&&x>=box.origin-23&&age>.84)box.chosen=box.mod;
      else if(!box.solo&&reverse<=close&&x<=box.origin+23&&age>.84)box.chosen=box.alt||'plate';
    }
    if(box.chosen&&age>=.42)pick(e,t,q,box.chosen);
    else if(age>=5.8||abs(x-box.origin)>e.viewWidth*.89)pick(e,t,q,null);
  }
  // A case under the last enemy is collected before banking the next
  // street. The boss's core and its extra plate belong to this same save.
  function bank(e,t){
    const q=t.trophy;
    if(!q||q.banked)return;
    q.banked=true;
    if(q.box)pick(e,t,q,q.box.chosen||q.box.mod);
    q.carrier=q.upcoming=q.candidate=q.rime=null;
    if(e.dayConfig.type!=='boss')return;
    addParts(e,q,6);
    q.charge=6;
    q.quality=3;
    const lesson=lessons[q.tier];
    if(lesson&&lesson.day===e.dayConfig.day){
      q.tier++;
      q.lesson={...lesson,at:e.time};
    }
    q.mod=q.lesson?.mod||['arc','blast','frost'][floor(e.dayConfig.day/3)%3];
    q.plate=min(2,q.plate+1);
    q.last=e.time;
    q.claim={kind:q.mod,x:e.player.x+113,quality:3,at:e.time,core:true};
    global.EventBus.emit('trophy:boost',{kind:q.mod,rank:q.rank,n:6});
  }
  // The pier teaches shooting, the quay teaches the choice, and the
  // laboratory introduces a second cartridge. All three are scripted.
  function kill(e,z){
    const t=e.journey,q=t?.trophy;
    if(!q||!q.upcoming||q.banked||t.mode==='out'||e._finish||e.player.hp<=0||z.isBoss)return;
    if(!t.patrol&&t.post.index===0){
      if(e.shore?.beat!=='firstSalvo')return;
      q.score++;
      if(e.zombies.some(a=>!a._dead&&a.hp>0))return;
    }else if(!t.patrol&&t.post.index===1){
      const b=e.route?.posts?.current;
      if(!b||b.kind!=='patrol')return;
      q.score=b.count;
      if(b.count<3)return;
    }else{
      if(q.box||e.bossSpawned&&e.dayConfig.type==='boss')return;
      // A shock from the previous cartridge can finish a wave, but cannot
      // spawn another case in the same burst.
      const key=z===q.carrier||z.isMiniBoss||z.isHuntTarget;
      q.score=min(q.goal,q.score+(key?3:1));
      q.origin=z.x;
      if(e.time<q.ready||q.score<q.goal&&!key)return;
    }
    const h=min(134,max(55,(z.height||138)*.53));
    open(e,t,q,z.x,h,z===q.carrier||z.isMiniBoss||z.isHuntTarget);
  }

  // The case can arrive early. Pick one nearby carrier from the existing
  // roster. Killing it before the rest gives a higher grade. Losing sight
  // of it never blocks completion by clearing ordinary foes.
  function mark(e,t,q){
    if(!q.upcoming||q.box||q.banked||!t.patrol&&t.post.index<2||
       q.ready>e.time||e.bossSpawned&&e.dayConfig.type==='boss')return;
    if(q.score>=q.goal){
      open(e,t,q,q.origin??e.player.x,68);
      return;
    }
    if(q.carrier){
      if(!q.carrier._dead&&abs(q.carrier.x-e.player.x)<e.viewWidth+80)return;
      q.carrier=null;
    }
    if(q.score<q.goal-(q.wave?3:2))return;
    let best=0;
    for(const z of e.zombies){
      if(z._dead||z.hp<=0||z.isBoss||z.isMiniBoss||z.isHuntTarget||z.entrance||z.ride||
         z.trainLaunched||z.railJump||z.riseTimer>0||z.wire||z.climbAt>e.time-.72)continue;
      const d=abs(z.x-e.player.x);
      if(d<105||d>min(670,e.viewWidth*.62))continue;
      const score=d+(z.armor>0?130:0)+(z.type!=='walker'?50:0);
      if(score>best){best=score;q.carrier=z;}
    }
  }
  // Replace a pair of ordinary spawns with a recognisable formation.
  // Keep the same quota and type caps. The new attack follows a pickup
  // with enough space to turn around. Scripted attacks own their timing.
  function formation(e,ai,slots,side,delay){
    const t=e.journey,q=t?.trophy,m=e.dayConfig;
    if(!q?.pair||q.box||e.shore||t.raid||e.bossSpawned||t.approach?.trigger!=null||
       slots<2||t.pressure>.6||ai.surgeActiveTimer>0||m.day<2)return false;
    const plan=(q.wave+t.post.index)%3;
    const pairs=[
      [['riot','bucket','firefighter','tank'],['spitter','runner','walker']],
      [['runner','hound_z','leaper'],['raider','walker']],
      [['scientist','spitter','tank','raider'],['leaper','hound_z','runner','walker']]
    ][plan];
    // A specialist carries the first beat. Keep the same cooldowns as a
    // regular spawn. Back off on low health, and don't spend an extra slot.
    const pick=ids=>ai._pickWeightedZombie(ids.filter(id=>m.pool.includes(id)),e.elapsed,m);
    const crowded=e.player.hp<e.player.maxHp*.38||t.pressure>.35;
    const a=pick(pairs[0])||pick(['walker']);
    if(!a)return false;
    q.pair=false;
    ai.spawnZombie(a,m.hpScale,e,side,122);
    const attack=m.day>=6&&!crowded&&plan!==1&&a!=='spitter'&&a!=='tank';
    const b=(attack&&pick(pairs[1].slice(0,-1)))||pick(crowded?['walker']:pairs[1]);
    const flank=plan===2&&m.day>=5&&!crowded;
    if(b)ai.spawnZombie(b,m.hpScale,e,flank?-side:side,flank?230:plan===1?191:268);
    ai.waveBeat+=b?2:1;
    ai.spawnTimer=max(.74,m.spawnRate*(abs(delay)+(b?(m.day<5||crowded?.86:.52):0)));
    global.EventBus.emit('trophy:wave',{n:q.wave,kind:a,tail:b,flank});
    return true;
  }
  // Tag the first real impact. Resolve the extra hit once per simulation
  // step after rays, bullets, pellets and explosions finish their traversal.
  // No secondary callback can recursively spend a cartridge.
  function contact(e,z,source,dir,secondary,x,y){
    const q=e.fieldKit;
    if(!q?.charge||q.candidate||e.time<q.cool||q.banked||e._finish||e.player.hp<=0||
       !source||source.isSubmunition||source.isBarrel||source.burnTick||
       source.isDomino||source.through||source.volley?.through||source.volley?.heavyRound||
       source.volley?.blocked||source.roadPower||source.roadRam)return;
    const wid=source.id||source.weaponId;
    if(!Object.prototype.hasOwnProperty.call(global.GameData.WEAPON_MAP,wid))return;
    if(secondary&&wid!=='rpg'&&wid!=='grenadelauncher')return;
    if(z.isBoss&&!(z.duel?.weakUntil>e.time))return;
    q.candidate={z,x,y,dir:sign(dir)||e.player.facing,wid};
  }
  function centre(z){
    return z.y-(z.jumpZ||0)-min(134,(global.ZDPuppet?.visualHeight(z)??z.height)*.52);
  }
  function hard(z){
    return z.isBoss||z.isMiniBoss||z.isHuntTarget||z.armor>0||z.reactorShieldTimer>0||z.voltShieldTimer>0;
  }
  function reject(z){
    return z._dead||z.hp<=0||z.entrance||z.ride||z.railJump||z.trainLaunched||z.riseTimer>0;
  }
  // A fork looks in the opposite direction from the shot, not from
  // the current facing. A heavy body can screen the back line too.
  function rear(e,m){
    const p=e.player;
    if(abs(m.x-p.x)>540)return null;
    let back=null,near=min(455,e.viewWidth*.42);
    for(const z of e.zombies){
      const d=(p.x-z.x)*m.dir;
      if(d<5||d>=near||z===m.z||reject(z)||abs(centre(z)-m.y)>130||
         z.x<e.cameraX+12||z.x>e.cameraX+e.viewWidth-12)continue;
      near=d;
      back=hard(z)?null:z;
    }
    return back;
  }
  function discharge(e,q){
    const m=q.candidate;
    q.candidate=null;
    if(!m||q.charge<=0||e.player.hp<=0||q.banked||e._finish)return;
    const {z,x,y,dir,wid}=m;
    const kind=q.mod,quality=q.quality;
    const frost=kind==='frost',arc=kind==='arc';
    const reach=(arc?277:frost?180:205)+quality*22+q.rank*5;
    let limit=reach;
    const points=[];
    if(z.isBoss){
      if(!reject(z)&&z.duel?.weakUntil>e.time)points.push(z);
    }else{
      let lead=null,second=null,best=Infinity,next=Infinity;
      for(const o of e.zombies){
        if(reject(o))continue;
        const d=(o.x-z.x)*dir;
        if(o===z){
          if(!arc&&!hard(o))points.push(o);
          continue;
        }
        if(d>reach||d< -14||abs(centre(o)-y)>130)continue;
        if(hard(o)){limit=min(limit,d);continue;}
        if(d<best){second=lead;next=best;lead=o;best=d;}
        else if(d<next){second=o;next=d;}
      }
      if(lead&&best<limit)points.push(lead);
      if(second&&next<limit&&(!arc||quality===3))points.push(second);
    }
    const fork=arc&&q.tier>=3&&!hard(z)?rear(e,m):null;
    if(fork)points.push(fork);
    if(!points.length)return;
    q.charge--;
    q.cool=e.time+(arc?.66:frost?.96:.81);
    const fx=global.VfxSystem;
    let a=x,b=y;
    let hits=0;
    for(const target of points){
      if(reject(target))continue;
      const boss=target.isBoss,travel=target===fork?-dir:dir;
      if(target===fork){a=e.player.x-dir*29;b=e.player.y-92;}
      const aim=centre(target);
      const u=target.x;
      const power=quality-1;
      const damage=boss?ceil(target.maxHp*(.006+power*.0015)):
        frost?ceil(target.maxHp*(.13+.032*power)):
        arc?ceil(target.maxHp*(.62+.10*power+.02*q.rank)):
        ceil(target.maxHp*(.34+.052*power+.012*q.rank));
      q.marks.push({at:e.time,x:a,y:b,u,v:aim,kind,dir:travel});
      hits++;
      if(arc){a=u;b=aim;}
      fx.spawnBurst(u,aim,colors[kind],frost?7:5,true);
      if(!boss){
        const hold=frost?1.17+.21*power+.035*q.rank:arc?.24:.4;
        if(frost)target.freezeTimer=max(hold,target.freezeTimer||0);
        target.stagger=max(target.stagger||0,hold);
      }
      const force=boss?0:arc?147:frost?35:385;
      global.CombatSystem.damageZombie(target,damage,force,travel,true,
        {trophy:kind,fixedDamage:true,knockback:force,_hitY:aim,_hitX:u},e);
      if(!arc&&!frost&&!boss&&!target._dead){
        target.vx=dir*(331+power*28);
        target.recoilV=dir*196;
      }
    }
    if(hits){
      if(fork)global.EventBus.emit('trophy:perk',{kind:'arc'});
      if(frost&&q.tier>=2&&(!q.rime||!q.rime.armed))
        q.rime={x:e.player.x,dir,until:e.time+1.55,armed:false};
      e.hitstop=max(e.hitstop,arc?.019:frost?.016:.036);
      if(!arc&&!frost)e.addShake(3.7,.109);
      global.EventBus.emit('trophy:hit',{kind,weapon:wid,n:hits,x,y});
    }
  }
  // Leave one trap at the firing position. A frozen target cannot waste
  // it. A leaping or climbing enemy must land before it can touch the ice.
  function ice(e,q){
    const b=q.rime;
    if(e.time>b.until){q.rime=null;return;}
    if(!b.armed){
      if((b.x-e.player.x)*b.dir<39)return;
      b.armed=true;b.at=e.time;b.until=e.time+2.55;
    }
    for(const z of e.zombies){
      if(abs(z.x-b.x)>48||reject(z)||hard(z)||z.freezeTimer>0||z.jumpZ>25||
         z.wire||z.leap||abs(z.y-e.groundY)>32)continue;
      z.freezeTimer=1.35;
      z.stagger=max(z.stagger||0,1.35);
      q.rime=null;
      const aim=centre(z);
      q.marks.push({at:e.time,x:b.x,y:e.groundY,u:z.x,v:aim,kind:'frost',dir:b.dir});
      global.VfxSystem.spawnBurst(z.x,z.y-27,colors.frost,7,true);
      global.EventBus.emit('trophy:perk',{kind:'frost'});
      break;
    }
  }
  // With a charged Repulse fitted, one shoulder check per actual dash.
  // This only clears space. Movement cannot score kills or use up ammo.
  function ram(e,q){
    const p=e.player,dir=p.dashDir;
    if(p.dashFrom==null){q.rammed=null;return;}
    if(q.rammed||q.mod!=='blast'||!q.charge||p.inMech)return;
    const span=(p.x-p.dashFrom)*dir;
    if(span<=0)return;
    let reach=Infinity,wall=Infinity;
    for(const z of e.zombies){
      const d=(z.x-p.dashFrom)*dir;
      if(d< -7||d>span+176||reject(z)||z.jumpZ>55||abs(z.y-p.y)>42)continue;
      if(hard(z))wall=min(wall,d);
      else reach=min(reach,d);
    }
    if(wall<=span+39&&wall<=reach){q.rammed=true;return;}
    if(reach>span+39)return;
    q.rammed=true;
    const x=p.dashFrom+reach*dir;
    let count=0;
    for(const z of e.zombies){
      const d=(z.x-p.dashFrom)*dir;
      if(d<reach||d>reach+137||d>=wall||hard(z)||reject(z)||z.jumpZ>55||abs(z.y-p.y)>42)continue;
      z.vx=dir*465;z.recoilV=dir*237;
      z.stagger=max(z.stagger||0,.59);
      q.marks.push({at:e.time,x,y:p.y-81,u:z.x,v:centre(z),kind:'blast',dir});
      if(++count>=3)break;
    }
    if(count){
      global.VfxSystem.spawnBurst(x,p.y-78,colors.blast,6,true);
      e.addShake(3,.081);
      global.EventBus.emit('trophy:perk',{kind:'blast',n:count});
    }
  }
  // A plate absorbs a solid blow. Hazard ticks, invulnerability and an
  // already active shield do not consume it. Keep the counter nonlethal.
  function guard(e,amount,side){
    const q=e.fieldKit;
    if(!q?.plate||amount<13||e.player.inMech)return false;
    const p=e.player;
    q.plate--;
    if(q.tier>=1&&q.mod&&q.charge<6){
      q.charge++;
      q.chargedAt=e.time;
      global.EventBus.emit('trophy:perk',{kind:'plate'});
    }
    p.invuln=.38;
    q.block={at:e.time,side,x:p.x};
    const range=160+q.rank*8;
    for(const z of e.zombies){
      const dx=z.x-p.x;
      if(abs(dx)>range||hard(z)||reject(z))continue;
      const d=sign(dx)||side;
      z.stagger=max(z.stagger||0,.37);
      z.vx=d*291;z.recoilV=d*128;
    }
    global.VfxSystem.spawnBurst(p.x+side*51,p.y-84,colors.plate,8,true);
    global.EventBus.emit('trophy:block',{n:q.plate,side,amount});
    return true;
  }
  function update(e,t){
    const q=t.trophy;
    if(!q||e.player.hp<=0||e._finish)return;
    if(q.candidate)discharge(e,q);
    // A trap or a dash can land while a previous flash is fading.
    if(q.marks.length&&e.time-q.marks[0].at>.37){
      let n=1;
      while(n<q.marks.length&&e.time-q.marks[n].at>.37)n++;
      q.marks.splice(0,n);
    }
    if(!q.banked){
      if(q.rime)ice(e,q);
      if(q.tier>=4)ram(e,q);
    }
    if(q.box)collect(e,t,q);
    if(!q.box&&q.upcoming)mark(e,t,q);
    q.lastX=e.player.x;
  }
  global.Trophies={memory,snapshot,enter,bank,kill,formation,contact,guard,update,
    labels,label,colors,charge,levels,lessons,practice};
})(window);
