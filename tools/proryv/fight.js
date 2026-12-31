// Standalone deterministic expedition. Movement, range, the armor plate, inheritance,
// drops and the boss clock are advanced by simulation ticks, never by display frames.
(function(root){
  'use strict';
  const F=root.DayForge||require('./items.js').DayForge;
  const R=root.DayRoad||require('./route.js').DayRoad;
  // Limit follow-through in deep ranks so that a shot and its impact
  // fit the same stretch of road on both narrow and wide displays.
  const horizon=679;
  const hz=60,{round,min,max,sign,abs}=Math;
  const cap=(n,lo,hi)=>max(lo,min(hi,n));
  const order=(x,y)=>x.x-y.x||x.serial-y.serial;
  function notify(s,type,fields={}){s.events.push({type,...fields});}
  function state(s,action){s.phase=action;s.phaseAt=s.tick;}
  function configure(s,rest=false){
    const c=F.config(s.book),o=s.cfg,p=s.p;
    const swapped=o&&c.gun!==o.gun;
    if(rest||!o||swapped)p.burstTarget=null;
    if(rest||!o){
      p.hp=c.max;p.round=0;p.reload=0;p.shot=9;p.echo=0;
      p.streak=0;p.stack=0;p.fever=0;p.back=0;p.guard=0;p.hit=0;
    }else{
      p.hp=p.hp>0?min(c.max,max(1,p.hp+c.max-o.max)):0;
      if(p.reload)p.reload=max(1,Math.ceil(p.reload*c.reload/o.reload));
      if(swapped){
        // Keep the used fraction and an ongoing reload across a swap.
        p.round=p.reload?c.def.mag:min(c.def.mag-1,Math.floor(p.round*c.def.mag/o.def.mag));
        p.shot=max(14,p.shot);p.echo=0;p.streak=0;
      }
    }
    if(!c.traits.rush)p.fever=p.stack=0;
    if(!c.traits.echo)p.echo=0;
    if(!c.traits.mark)p.focus=null;
    s.cfg=c;p.gun=c.gun;
    s.level=F.level(s.book);
    s.forge=F.shopLevel(s.book);
    s.changed++;
  }
  function change(s,action,a,b,role=''){
    const p=s.book;
    const old=s.cfg.gun,lv=s.level,smith=s.forge;
    let r=null;
    if(action==='other'){
      const role=s.boss&&s.phase==='battle'?'road':'boss';
      if(!F.validSet(p,a)||a.role!==role)return;
      p.other=F.copySet(a,role);r={action,role};
    }else if(action==='same'&&p.other){
      p.other=null;r={action};
    }else if(action==='equip'||action==='extract')r=F.take(p,a,action);
    else if(action==='fit')r=F.install(p,a,b,role);
    else if(action==='gun')r=F.switchGun(p,a);
    else if(action==='strip')r=F.dismantle(p,a);
    else if(action==='remove')r=F.removeGear(p,a);
    else if(action==='tidy')r=F.tidy(p);
    else if(action==='reserve')r=F.unseal(p);
    if(!r)return;
    if(s.returnAt||s.probe){s.probe=null;s.returnAt=0;}
    configure(s);
    return {action,r,role,swapped:old!==s.cfg.gun,level:s.level>lv,shop:s.forge>smith};
  }
  function pickup(s,kind='field'){
    const o=F.award(s.book,kind,kind==='boss'&&s.last?.perfect);
    if(o.auto)configure(s);
    s.changed++;
    notify(s,'loot',{...o,kind,x:s.p.x+116});
  }
  function create(book=F.create()){
    const s={book,tick:0,round:0,events:[],phase:'battle',phaseAt:0,stageAt:0,serial:0,
      shots:0,stageKills:0,kills:0,changed:0,manual:0,falls:0,special:{},evades:0,
      p:{x:0,vx:0,hp:1,held:0,streak:0,stack:0,fever:0,focus:null},
      hazards:[],zombies:[],chain:[],top:0,boss:null,last:null,bossResult:null,farming:false};
    if(book.blocked&&book.clue!==book.wave){
      book.clue=book.wave;pickup(s,'counter');
    }
    enter(s,!!book.blocked,true);
    return s;
  }
  function add(s,id,x,boss=false,emerge=false){
    const def=R.stats(s.info,id,boss,s.farming),n=s.serial++;
    const enemy={serial:n,id,def,x,hp:def.hp,armor:def.armor,depth:boss?0:[0,-1,1,-1,0,1,0,1,-1][n%9],
      guard:0,hit:0,plate:0,kick:0,stagger:0,slow:0,cool:0,clock:0,step:(.17+n*.321)%1,motion:1,
      attack:0,fall:0,dead:false,power:1,mark:0,rise:emerge?24:0,rage:0,into:null};
    if(boss){
      s.boss=enemy;
      s.maxTime=s.left=def.seconds*hz;
      s.bossDelay=hz*5;
    }
    s.zombies.push(enemy);return enemy;
  }
  function patrol(s,z,scene,j){
    if(j===0){
      z.patrol=scene;
      if(scene==='ambush'&&z.hatch){
        z.def.wind=48;
        prime(s,z);
      }else if(scene==='drive'||scene==='cover'){
        // A single carrier has a breakable plate. The zombies in its wake
        // still have their ordinary health, range and movement.
        z.armor=z.def.armor=R.barrier(s.info,scene,z.armor);
        if(scene==='drive')z.def.wind=108;
      }else if(scene==='drum'){
        rollDrum(s,z,false);
      }
    }else if(scene==='cover'&&j===1){
      z.sentry=true;
    }
  }
  function rollDrum(s,z,heavy){
    const p=s.p,center=p.x+106,radius=174;
    if(z.hatch)z.rise=86;
    const h={z,from:heavy?z.x-38:p.x+717,to:center,low:center-radius,high:center+radius,
      age:0,left:86,span:86,stay:0,dead:false,hit:heavy?round(z.def.hit*1.16):round(18+1.75*s.info.index),type:'drum'};
    s.hazards.push(h);notify(s,'roll',{h,z});
  }
  function fuel(s,h){
    const a=s.p.x,miss=a<h.low||a>h.high;
    if(!miss)wound(s,h.z,h.hit,true);
    else{ s.evades++;outplay(s,h); }
    const before=s.hits.drum||0;
    for(const z of s.zombies)if(!z.dead&&z.x>h.low-39&&z.x<h.high+39){
      impact(s,z,s.cfg.base*2.56,'drum',275);
    }
    const amount=(s.hits.drum||0)-before;
    if(amount>0)count(s,'drum');
    notify(s,'fuel',{x:h.to,miss,amount,range:h.high-h.to});
    h.dead=true;
    chains(s);
  }
  function send(s){
    const i=s.next++;
    let pack=s.groups[i];
    const big=s.info.isBoss&&!s.farming;
    const {style,lead,scene}=R.formation(s.info,i,s.farming,s.sweepIndex);
    const live=s.zombies.filter(z=>!z.dead);
    const counterRun=s.farming&&i===2&&s.sweepIndex%3===1&&['runner','leaper','hound_z','climber'].includes(pack[0]);
    const cutter=counterRun?pack[0]:!big&&!s.farming&&!scene&&!s.beacon&&style!=='grate'&&s.info.wave>=3&&
      i>0&&i!==s.incidentAt&&(!s.pounceAt||i>=s.pounceAt+4)&&
      (!s.pounceAt||s.info.index>=1)?pack.find(id=>['runner','leaper','hound_z','climber'].includes(id)):null;
    if(cutter){
      const j=pack.indexOf(cutter);s.pounceAt=i;
      if(j>0)pack=[cutter,...pack.slice(0,j),...pack.slice(j+1)];
    }
    const upcoming=live.reduce((x,z)=>max(x,z.x+119),-Infinity);
    let at=max(upcoming,s.p.x+(big?455:cutter?max(lead,610):lead));
    const grate=style==='grate'&&(!live.length||live.every(z=>z.x>s.p.x+lead+137));
    // Leave some tight groups for a full blast. A second line approaches
    // through the gap on the road and can arrive while a magazine is empty.
    const split=!big&&!s.farming&&!scene&&!cutter&&!s.beacon&&s.info.wave>=6&&
      (style==='road'||style==='rush'||style==='close'&&pack.length>2)&&pack.length>1;
    const breakAt=split?(pack.length>2&&(i+s.info.wave)%2?2:1):-1;
    let last=null,bypass=false;
    for(let j=0;j<pack.length;j++){
      const boss=big&&j===pack.length-1,trap=grate&&!j;
      if(j===breakAt)at=max(at,last.x-(last.remaining||0)+(style==='rush'?151:style==='close'?160:310)+(13*s.serial)%51);
      const z=add(s,pack[j],trap?s.p.x+lead:at,boss,trap);
      if(cutter&&!j){
        z.pounce=true;z.depth=1;z.normalWind=z.def.wind;
        z.def.wind=z.id==='hound_z'?84:z.id==='leaper'?93:87;
      }
      if(split&&j===breakAt&&['dash','dog','leap','walk'].includes(z.def.form)){
        z.pressure=true;
        z.depth=-1;last.depth=1;
      }
      if(big&&!boss&&s.info.index>0){z.hp=z.def.hp=round(z.hp*(1.15+.076*s.info.index));}
      if(trap){
        z.hatch=1;z.rise=32;z.depth=1;
        notify(s,'grate',{z});
        at=max(upcoming,s.p.x+lead+242);
      }else{
        if(s.tick!==0){
          // Groups enter from the distant edge. The lead actor is never shot before arriving on the road.
          const ticks=(big?27:style==='close'?39:style==='rush'?31:style==='tight'?35:33)+(split&&j>=breakAt?(style==='road'?11:31):0);
          z.enter=z.span=ticks;
          const pace=z.def.pace*(style==='rush'||style==='close'?1.62:1)/hz;
          z.arrival=min(['shot','howl','spit'].includes(z.def.form)?2:8,pace);
          z.remaining=ticks*6;
          z.x+=z.remaining;
        }
        if(style==='rush'||style==='close')z.charge=style==='rush'?69:36;
        at+=(big?118:s.info.wave===1&&!i?257:style==='close'&&j===0?221:style==='tight'?105:113+(s.serial*13%65))+(z.def.height>=180?25:0);
      }
      if(z.pressure)z.charge=84;
      if(scene)patrol(s,z,scene,j);
      if(j!==breakAt&&!big&&!scene&&!bypass&&last&&!last.hatch&&(last.def.form==='walk'||last.def.form==='guard')&&
          ['dash','dog','leap'].includes(z.def.form)){
        // A fast hunter takes the near lane, passing a single slower partner.
        z.flank=last;z.depth=1;last.depth=-1;bypass=true;
      }
      last=z;
    }
    s.sentAt=s.tick;s.beat=R.formation(s.info,s.next,s.farming,s.sweepIndex).beat;
  }
  // A recoverable transmitter stands on the road, in world coordinates.
  // Advancing at the usual pace keeps the basic route and drops unchanged.
  function beaconFor(s){
    const p=s.book,i=s.info;
    if(s.farming||i.step!==2||p.beaconWave>=i.wave||p.boosts>=3)return null;
    // Rotate six possible recoveries per circuit. No forced legendary
    // on every call, even when the player reaches every transmitter.
    if(![0,1,3,6,8,10].includes((i.zone.i+5*i.lap)%12))return null;
    const ahead=[0,2,4,6,7,10].includes(i.zone.i);
    const reach=45,side=ahead?1:-1,span=ahead?92:183;
    return {side,reach,span,x:s.p.x+(ahead?402:-136),end:s.tick+span};
  }
  function transmitter(s){
    const b=s.beacon,p=s.p,book=s.book;
    if(b){
      if(s.tick>b.end||b.x+b.reach<rearLimit(s)){
        s.beacon=null;
      }else if(abs(b.x-p.x)<=b.reach){
        s.beacon=null;book.beaconWave=book.wave;book.boosts++;
        s.pulse={x:b.x,end:s.tick+210};
        notify(s,'beacon',{x:b.x});
        s.changed++;
      }
    }
    if(!s.pulse)return;
    if(s.tick>s.pulse.end){s.pulse=null;return;}
    const nodes=s.zombies.filter(z=>!z.dead&&!z.enter&&!z.rise&&z.x-p.x<=638).sort(order).slice(0,3);
    if(!nodes.length)return;
    const x=s.pulse.x;
    s.pulse=null;
    const strength=s.cfg.base;
    count(s,'pulse');
    const before=s.hits.pulse||0;
    for(const z of nodes){
      impact(s,z,strength*.88,'pulse',204);
      if(!z.dead){z.stagger=max(z.stagger,18);z.attack=0;z.air=0;z.zone=null;}
    }
    notify(s,'pulse',{x,nodes,amount:s.hits.pulse-before});
  }
  function enter(s,farm,reset=false){
    s.round++;s.probe=null;s.returnAt=0;s.farming=farm;s.info=R.location(s.book.wave);
    state(s,'battle');s.stageAt=s.tick;s.top=s.p.x;s.origin=s.p.x;
    s.sweepIndex=s.book.sweeps;
    s.groups=R.groups(s.info,farm,s.sweepIndex);s.next=0;
    const incident=R.incident(s.info,farm);
    s.incidentAt=incident?.beat;s.coverAt=incident?.scene==='cover'?incident.beat:-1;
    s.total=s.groups.reduce((n,g)=>n+g.length,0);
    s.stageKills=0;s.pounceAt=0;s.stageDrops=0;s.midDrop=false;s.boss=null;s.left=0;s.maxTime=0;
    s.zombies=[];s.hazards=[];s.chain=[];s.evades=0;s.streakAt=0;s.combo=0;
    s.lastHp=s.p.hp;s.p.dodge=null;s.p.burstTarget=null;s.p.counterUntil=0;s.p.counterReady=0;
    s.p.swing=null;s.p.brace=0;s.p.cut=null;s.p.cutReady=0;s.p.autoStep=0;s.p.advance=0;s.p.legReady=0;s.p.brakeAt=0;s.p.rearmX=s.p.x;
    const boss=s.info.isBoss&&!farm;
    if(boss){s.book.attempts++;s.book.blocked=s.book.hold=0;}
    F.deploy(s.book,boss?'boss':'road');
    configure(s,reset||boss||farm||s.p.hp<=0);
    if(!boss&&!farm&&!reset)s.p.hp=min(s.cfg.max,s.p.hp+round(s.cfg.max*.28));
    s.hits={};s.bossHits={};s.leech=0;s.bossBase={...s.special};s.shieldAt=0;s.wounds=0;
    s.disc=null;s.chase=null;s.beacon=beaconFor(s);s.pulse=null;
    send(s);notify(s,'begin',{farm,boss,info:s.info});
  }
  // A howl opens the grates in front of the Matriarch. Room for a second
  // creature depends on the distance Alex kept. We reserve space between
  // the living actors, so a minion cannot materialise behind the player.
  function summon(s,call=false){
    const boss=s.boss,p=s.p;
    if(!boss||boss.dead||boss.x-p.x<214||s.zombies.some(z=>!z.dead&&!z.def.boss))return;
    const zone=s.info.zone,role=boss.def.role,pack=role==='swarm',last=role==='final';
    const guard=boss.id==='warden'&&boss.armor<=0;
    const mass=call&&pack&&boss.x-p.x>=329?2:1;
    const id=guard?'riot':zone.pool[pack||last?2:0];
    for(let i=0;i<mass;i++){
      const z=add(s,!i&&mass===2?zone.pool[3]:id,max(p.x+103,min(p.x+117,boss.x-114-96*(mass-i-1)),boss.x-124-104*(mass-i-1)),false,true);
      z.hp=z.def.hp=max(36,round(z.hp*(pack?3.76+.13*s.info.index:guard?1.35:last?1.58:.73)));
      if(pack){z.charge=104;z.rage=123;}
      if(guard){z.patrol='guard';z.armor=z.def.armor=round(z.armor*1.4);}
      notify(s,'emerge',{z});
    }
  }
  function progress(s){
    const b=s.boss;
    if(!b)return 0;
    return cap(round(100*(1-(b.hp+b.armor)/(b.def.hp+b.def.armor))),0,b.dead?100:99);
  }
  function canRetry(s){return !!(s.farming&&s.book.blocked&&s.phase!=='fall'&&s.phase!=='recall');}
  function retry(s){
    if(!canRetry(s))return false;
    state(s,'recall');s.hazards=[];s.p.echo=0;s.returnAt=0;s.probe=null;
    return true;
  }
  function report(s){
    // Snapshot the equipment used in the fight, before opening the reward or resetting the gate.
    const book=s.book,prior=book.report;
    const out=s.last,z=s.boss,bound=F.native(book.guns[book.held]);
    const note={wave:out.wave,gun:book.held,mods:book.active.slice(),...(bound?{bound}:{}),damage:out.damage,best:out.prev,
      time:s.tick-s.stageAt,hp:s.p.hp,reason:out.reason,shield:s.shieldAt,evades:s.evades,
      hits:{...s.bossHits},...(s.leech?{leech:s.leech}:{}),wounds:s.wounds,left:z.armor>0?Math.ceil(100*z.armor/z.def.armor):0};
    if(out.perfect)note.perfect=true;
    if(bound&&book.guns[book.held].perfect)note.bonus=true;
    const log=prior&&prior.wave===note.wave?prior:null;
    book.previous=log?{...log}:null;book.report=note;
    const stats={};
    for(const k of Object.keys(s.special))stats[k]=s.special[k]-(s.bossBase[k]||0);
    out.effects=stats;
  }
  function lost(s,cause){
    const b=s.boss,p=s.book,n=p.wave;
    s.falls++;p.allFalls++;
    s.last={wave:n,boss:!!b,title:b?.def.title||'',reason:cause,damage:progress(s),armor:b?.armor||0,
      hp:b?.hp||0,prev:p.best};
    if(b){
      report(s);p.blocked=n;p.losses++;p.best=max(p.best,s.last.damage);
      s.bossResult=s.last;
      if(F.deploy(p,'road'))configure(s);
    }
    s.hazards=[];s.p.echo=0;state(s,'fall');
    notify(s,'lost',{outcome:s.last});
    s.changed++;
  }
  function victory(s){
    const p=s.book,b=s.boss;
    s.p.echo=0;s.hazards=[];
    state(s,'walk');s.walkTicks=b?198:s.farming?83:R.courier(s.info,false)?111:74;
    s.last={wave:p.wave,boss:!!b,title:b?.def.title||'',reason:'clear',damage:progress(s),prev:p.best,
      hp:s.p.hp,seconds:(s.tick-s.stageAt)/hz,evades:s.evades,farm:s.farming};
    if(!s.farming){
      if(b){
        // Healing, a vest swap and lifesteal cannot undo a hit. Count all
        // damage sources in this attempt, including the boss's escort.
        if(s.wounds===0){
          s.last.perfect=true;
          const mark=s.info.zone.i;
          if(!p.medals.includes(mark))p.medals.push(mark);
        }
        report(s);s.bossResult=s.last;
        F.deploy(p,'road');
        for(const a of p.queue){if(a.counter)delete a.counter;}
        p.bosses++;p.best=0;p.blocked=0;p.attempts=0;p.losses=0;p.sweeps=p.cacheKills=0;
      }
      p.record=max(p.record,p.wave);p.wave++;
    }
    notify(s,'won',{outcome:s.last});
    if(!s.farming)pickup(s,b?'boss':'field');
    if(b)configure(s);
    else if(R.courier(s.info,s.farming))startChase(s);
    s.changed++;
  }
  function count(s,kind){
    if(!kind)return;
    s.special[kind]=(s.special[kind]||0)+1;
  }
  function down(s,z,kind){
    if(z.dead)return;
    z.dead=true;z.hp=0;z.fall=0;z.attack=0;
    if(z.pass)z.pass.giveWay=min(4,z.pass.giveWay);
    const gun=s.p.gun,heavy=z.def.boss||z.def.height>=180;
    const thrown=kind==='boot'||kind==='ram'||kind==='counter'||kind==='drum';
    const force=thrown||kind==='precision'||gun==='spas12'||gun==='deagle';
    // A runner can trip over his planted foot. A heavy impact instead
    // transfers the projectile's momentum to the body.
    if(!heavy&&!force&&z.closing>66&&z.x-s.p.x>178&&z.kick<62&&
       (kind==='bullet'||kind==='echo')&&(z.closing>142||z.depth<0)){
      z.trip=true;z.slide=min(128,z.closing*.61);
    }
    z.fallLength=heavy?43:thrown?39:z.trip?32:force?35:36+z.serial%4;
    z.loft=heavy?2.8:thrown?12.5:z.trip?1.4:force?8:4.7;
    z.kick=max(z.kick,z.def.boss?141:kind==='ram'?385:z.def.form==='dog'?289:force?312:218);
    s.kills++;s.book.kills++;s.stageKills++;
    if(s.farming)s.book.cacheKills++;
    s.book.xp+=z.def.boss?16:z.def.armor?2:1;
    if(s.tick-s.streakAt<87)s.combo++;else s.combo=1;
    s.streakAt=s.tick;
    const traits=s.cfg.traits,p=s.p;
    if(traits.rush){
      p.stack=min(5,p.stack+1);p.fever=240;
      count(s,'rush');
    }
    if(traits.drain&&p.hp>0&&p.hp<s.cfg.max){
      const amount=min(s.cfg.max-p.hp,Math.ceil(s.cfg.max*(2+traits.drain)*.01));
      p.hp+=amount;
      count(s,'drain');notify(s,'heal',{amount});
    }
    s.chain.push({z,kind});
    notify(s,'down',{z,kind});
    if(F.level(s.book)>s.level){
      configure(s);notify(s,'level',{value:s.level});
    }
  }
  function impact(s,z,hp,kind='bullet',impulse=0){
    if(!z||z.dead||z.enter||z.rise>(z.hatch?0:10))return false;
    const traits=s.cfg.traits;
    let damage=max(1,round(hp)),absorbed=0;
    if(z.def.boss&&['ram','arc','fuse'].includes(kind)&&!z.armor){
      damage=round(damage*.70);
    }
    if(z.armor>0){
      const special=kind==='ram'||kind==='fuse'||kind==='arc'||kind==='burn'||kind==='drum'||kind==='pulse'||kind==='counter'||kind==='boot';
      const punch=traits.pierce||s.p.gun==='deagle'||kind==='pierce';
      const ratio=special?(kind==='arc'||kind==='pulse'?1.28:kind==='counter'?1.57:kind==='boot'?1.23:2.65):punch?(traits.pierce?1.7+.17*traits.pierce:1.04):z.def.boss?.105:.58;
      absorbed=min(z.armor,max(1,round(damage*ratio)));
      z.armor-=absorbed;z.plate=8;
      if(z.armor<=0){
        // The portion spent on the plate still leaks the same 27% as a
        // hit that leaves the last point of armour intact.
        damage=max(0,round(damage-(punch?.73:1)*absorbed/ratio));
        z.stagger=16;
        if(z.def.boss)s.shieldAt=s.tick-s.stageAt;
        notify(s,'break',{z,disc:looseShield(s,z)});
      }else damage=punch?round(damage*.27):0;
      if(traits.pierce)count(s,'pierce');
    }
    // Only the points actually taken from this target. Overkill, self-destruction
    // and damage to boss reinforcements do not inflate the breakdown.
    const delta=absorbed+min(z.hp,damage);
    if(delta>0){
      s.hits[kind]=(s.hits[kind]||0)+delta;
      if(z===s.boss)s.bossHits[kind]=(s.bossHits[kind]||0)+delta;
    }
    z.hp=max(0,z.hp-damage);
    z.hit=10;z.hitAt=s.tick;
    if(traits.frost&&kind!=='burn'){z.slow=99;count(s,'frost');}
    if(impulse&&!z.def.boss){
      z.kick=max(z.kick,impulse*(z.def.height>=184?.43:1));
      if(kind==='ram'||kind==='counter'||kind==='boot'){z.stagger=19;z.attack=0;z.air=0;z.grab=0;z.zone=null;z.spring=0;}
    }
    if(!z.hp)down(s,z,kind);
    return z.dead;
  }
  function detonate(s,z,payload){
    // Consume first. Blast damage can itself produce subsequent carriers.
    z.payload=null;
    const {range,amount,fromGun,thrown}=payload;
    notify(s,'blast',{z,range,thrown});
    if(fromGun)count(s,'fuse');
    if(thrown)count(s,'shell');
    for(const target of s.zombies){
      const cover=target.x>=z.x?range:Math.min(204,range);
      if(!target.dead&&!target.enter&&(target.x-s.p.x<horizon||!fromGun)&&abs(target.x-z.x)<cover)impact(s,target,amount,'fuse',59);
    }
  }
  function chains(s){
    const live=s.zombies,traits=s.cfg.traits;
    while(s.chain.length){
      const {z,kind}=s.chain.shift();
      if(z.def.boss)continue;
      // A boot can knock a body into an immediate neighbour. The installed
      // ram extends the throw and supplies the full collision damage.
      const close=kind==='boot'&&!traits.ram;
      if(close||traits.ram&&kind!=='self'){
        const b=live.filter(o=>!o.dead&&!o.enter&&!(o.air&&o.air*o.clearance>53)&&o.rise<=(o.hatch?0:10)&&o.x-s.p.x<horizon&&o.x-z.x>10&&o.x-z.x<(close?178:304)).sort(order)[0];
        if(b){
          z.into=b;
          z.kick=833;
          z.byBoot=close;z.ramPower=s.cfg.base*(close?.67:1+.16*traits.ram);
        }
      }
      if(traits.fuse||z.def.form==='burst'){
        const thrown=!!z.into&&!!traits.fuse,range=thrown?288:traits.fuse?204:166;
        const amount=s.cfg.base*(traits.fuse?.66+.09*traits.fuse:1.14);
        const load={range,amount,thrown,fromGun:!!traits.fuse};
        if(thrown)z.payload=load;
        else detonate(s,z,load);
      }
    }
  }
  function above(z,gun){
    return z.air>0&&z.air*z.clearance>(gun==='spas12'?79:72);
  }
  function shoot(s,again){
    const p=s.p,{def:g,traits,gun}=s.cfg,scatter=gun==='spas12',bow=gun==='crossbow';
    let sky=false;
    const live=s.zombies.filter(z=>{
      if(z.dead||z.enter||z.rise>(z.hatch?0:10))return false;
      if(above(z,gun)){sky=true;return false;}
      return true;
    }).sort(order);
    const target=live[0];
    if(!target||target.x-p.x>g.reach)return false;
    if(!s.boss&&s.phase==='battle'&&(!s.farming||target.pounce)&&!again&&!target.commit&&p.counterUntil<=s.tick){
      const lane=min(g.reach,sky?408:206+.23*g.reach);
      const racing=s.beacon?.side===1&&p.advance>0;
      if(!racing&&target.x-p.x>lane&&(!target.attack||target.skill==='vault')&&!target.patrol&&!live.some(a=>a.sentry||a.attack&&!a.used&&a.skill!=='vault'))return false;
      target.commit=true;
    }
    const shatter=again&&traits.frost&&target.slow>0;
    const raw=s.cfg.hit*(again?(.62+.08*(traits.echo||0)):1);
    let at=raw;
    if(traits.mark){
      if(p.focus===target)p.streak=min(8,p.streak+1);else {p.focus=target;p.streak=0;}
      if(p.streak){at*=1+p.streak*(.05+.01*traits.mark);count(s,'mark');}
    }
    // Only the main bullet earns a placement bonus. A scattered burst, a new
    // target, a weapon change or a new wave starts a fresh sequence.
    let precise=false;
    if(!again&&g.chain){
      if(gun==='pistol'){
        precise=p.burstTarget===target;
        p.burstTarget=precise?null:target;
      }else{
        const slot=p.round%g.chain;
        if(!slot)p.burstTarget=target;
        else if(p.burstTarget!==target)p.burstTarget=null;
        if(slot===g.chain-1){precise=p.burstTarget===target;p.burstTarget=null;}
      }
      if(precise){at*=1+g.lastHit;count(s,'precision');}
    }
    // A volley that breaks the forward screen still spends its pellets on
    // the plate. The following round, an armor-piercing loadout, explosions,
    // a countershot and electrical arcs can all reach the protected shooter.
    const press=!again&&p.advance>=4&&!p.back&&!target.def.boss&&!target.zone&&
      !target.armor&&target.x-p.x<161&&(!p.brakeAt||s.tick-p.brakeAt>52);
    if(press){
      p.brakeAt=s.tick;
      at*=1.25;
    }
    const wall=target.patrol==='cover'&&target.armor>0&&!traits.pierce;
    const spread=wall?1:scatter||bow?3:1;
    const pack=live.filter(z=>z.x-p.x<=horizon&&z.x-target.x<=(scatter?302:bow?388:1)).slice(0,spread);
    if(wall&&(scatter||bow)&&live[1]&&live[1].sentry)notify(s,'block',{z:target});
    const follow=live[pack.length];
    s.shots++;p.held++;
    if(again)count(s,'echo');
    // The bonus travels with an actual round. It never resets a reload, spends
    // extra ammo or duplicates an echo. All hits are recorded before overkill.
    const counter=!again&&p.counterUntil>s.tick;
    notify(s,'shot',{z:target,victims:pack,again,gun,counter,precise,press});
    if(counter){
      p.counterUntil=0;
      count(s,'counter');
      const struck=live.filter(o=>o.x-target.x<327&&o.x-p.x<=g.reach+164).slice(0,3);
      const before=s.hits.counter||0;
      for(let j=0;j<struck.length;j++)impact(s,struck[j],s.cfg.base*(gun==='pistol'?2:1)*(j===0?1.31:.68),'counter',213);
      notify(s,'counter',{z:target,victims:struck,amount:(s.hits.counter||0)-before});
    }
    for(let i=0;i<pack.length;i++){
      const z=pack[i];
      let amt=(i===0?at:raw)*(1-i*(bow?.18:.12));
      if(scatter&&z.x-p.x<236)amt*=1.24;
      impact(s,z,amt,again?'echo':precise?'precision':'bullet',press&&!i?213:scatter?103:gun==='deagle'?61:0);
      if(press&&!i&&!z.dead){z.stagger=18;z.attack=0;z.air=0;z.grab=0;z.spring=0;}
    }
    if(shatter){
      // A lonely frozen target takes the fragments in the same crack.
      // Scale this hit by the actual gun so fast magazines cannot farm it.
      let spread=false;
      for(const z of live)if(z!==target&&!z.dead&&abs(z.x-target.x)<227){
        spread=true;impact(s,z,s.cfg.base*(.44+.063*traits.frost),'shard',55);
      }
      if(spread||!target.dead){
        count(s,'shard');notify(s,'shard',{z:target,focused:!spread});
        if(!spread)impact(s,target,s.cfg.hit*(0.4+0.085*traits.frost),'shard');
      }
    }
    if(traits.pierce&&follow&&follow.x-pack[pack.length-1].x<314&&follow.x-p.x<horizon){
      impact(s,follow,raw*(.54+.07*traits.pierce),'pierce');
      count(s,'pierce');notify(s,'through',{a:pack[pack.length-1],z:follow});
    }
    if(!again){
      p.round++;p.sequence=(p.sequence||0)+1;
      const speed=1+(p.stack||0)*(7+(traits.rush||0))*.01;
      p.shot=max(3,round((g.pause&&p.round%3===0?g.pause:g.space)/speed));
      if(traits.echo&&p.sequence%3===0)p.echo=cap(p.shot-1,2,10);
      if(traits.arc&&p.sequence%4===0){
        const nodes=live.filter(z=>!z.dead&&z.x-target.x<=480&&z.x-p.x<=horizon).slice(0,3);
        if(nodes.length){
          count(s,'arc');notify(s,'arc',{nodes});
          const pulse=(s.cfg.base*.36+min(s.cfg.base,s.cfg.hit)*.81)*(.4+.06*traits.arc);
          if(traits.mark&&nodes.length===1&&nodes[0]===target&&p.streak){
            count(s,'coil');notify(s,'coil',{z:target});
            impact(s,target,pulse*(1.45+p.streak*.12),'arc');
          }else for(const node of nodes)impact(s,node,pulse,'arc');
        }
      }
    }
    chains(s);
    return true;
  }
  function fire(s){
    const p=s.p;
    if(p.shot)p.shot--;
    if(p.reload){
      if(!--p.reload){p.round=0;notify(s,'loaded');}
      else return;
    }
    // A heavy hit lifts the sights for seven frames. Finish an ongoing
    // reload, but hold a pending bullet or echo until the stock is seated.
    if(p.back>=13||p.swing&&s.tick-p.swing.tick<16)return;
    if(p.echo){
      if(!--p.echo)shoot(s,true);
    }else if(!p.shot)shoot(s,false);
    if(p.round>=s.cfg.def.mag&&!p.echo){p.reload=s.cfg.reload;notify(s,'loading',{id:s.cfg.gun});}
  }
  function wound(s,origin,amount,heavy=false){
    const p=s.p;
    if(p.guard||p.hp<=0)return;
    const damage=max(1,round(amount*(1-s.cfg.armor*.01)));
    p.hp=max(0,p.hp-damage);s.wounds++;
    p.hit=19;p.guard=heavy?29:19;p.back=heavy?19:8;
    if(origin?.def?.role==='leech'&&!origin.dead){
      const amount=min(origin.def.hp-origin.hp,damage*3);
      if(amount>0){
        origin.hp+=amount;
        if(origin===s.boss)s.leech+=amount;
        notify(s,'leech',{z:origin,amount});
      }
    }
    notify(s,'wound',{z:origin,damage,heavy});
  }
  function threat(s,z,turn=z.turn){
    const d=z.def,role=d.role;
    if(d.boss){
      if(role==='swarm')return turn%2===1?'howl':'slam';
      if(role==='volley')return 'shot';
      if(role==='acid')return 'acid';
      if(role==='flame')return turn%2===0?'drum':'fire';
      if(role==='final'&&z.armor<=0){
        if(z.second)return ['charge','shot','fire'][turn%3];
        return turn%2===0?'fire':'slam';
      }
      if(z.id==='tank'&&turn%2===0||z.id==='warden'&&!z.armor&&turn%2===1||
        role==='leech'&&z.second&&(turn-z.secondTurn)%2===0)return 'charge';
      return 'slam';
    }
    if(d.form==='slam')return 'slam';
    return d.form;
  }
  // A telegraph marks ground at the time of commitment. Footwork never
  // drags that marker after the player. Keep one step for the recovery.
  function plantBoss(z,player){
    const gap=z.x-player,kind=z.skill;
    z.steps=null;
    if(kind==='slam'||kind==='charge'){
      const rush=kind==='charge',long=z.def.role==='swarm',blade=z.def.role==='rage';
      const rock=gap<187?(rush?150:blade?67:88):rush?0:blade?9:17;
      const extension=long?153:rush?108:z.id==='executioner'?132:118;
      z.steps={from:z.x,rock,aim:player+extension,
        wind:rush?rock?.34:.105:blade?.25:.31,
        recover:rush?(z.id==='warden'?134:111):long?116:blade?47:z.id==='riot'?75:77};
    }else if(kind==='acid'||kind==='shot'||kind==='howl'||kind==='fire'||kind==='drum'){
      const quick=kind==='acid'||kind==='shot';
      const pull=kind==='drum'?min(58,max(0,303-gap)):gap<220?quick?174:118:gap<260&&quick?118:kind==='acid'?(z.turn%2?54:-43):kind==='shot'?z.turn%2?31:-29:kind==='howl'?46:-48;
      if(pull)z.steps={from:z.x,rock:pull,aim:z.x+pull,wind:gap<192?.41:.62,cast:true,quick};
    }
  }
  function bossMotion(z,p,flow){
    const a=z.steps;
    if(!a)return 0;
    const k=z.attack/z.strike;
    let x=z.x;
    if(!z.used){
      const rock=cap(k/a.wind,0,1),finish=cap((k-a.wind)/(1-a.wind),0,1);
      const apex=a.from+a.rock*(rock*rock*(3-2*rock));
      x=apex+(a.aim-apex)*(finish*finish*(3-2*finish));

    }else if(!a.cast){
      if(a.returnX==null)a.returnX=z.x;
      // Let the hit read before taking one deliberate step back.
      const u=cap((z.attack-z.strike-6)/(z.def.wind-z.strike-6),0,1);
      x=a.returnX+a.recover*u*u*(3-2*u);
    }
    const space=z.id==='tank'?136:z.id==='executioner'?132:z.id==='alpha_butcher'?122:117;
    const v=(x<z.x?max(0,z.x-max(x,p.x+space)):z.x-x)*hz;
    return cap(v,-(a.quick?648:487)*flow,608*flow);
  }
  function prime(s,z){
    const d=z.def;
    z.turn=(z.turn||0)+1;
    if(z.normalWind&&z.turn>1)z.def.wind=z.normalWind;
    z.attack=1;z.skill=threat(s,z);z.strike=round(d.wind*.60);z.used=false;
    const kind=z.skill,player=s.p.x;
    z.zone=null;
    if(kind==='slam'||kind==='burst'||kind==='fire'){
      // Fast cleavers trade reach for speed. Even the enraged wind-up
      // leaves a short manual exit without requiring a slowing effect.
      const blade=z.hp<=d.hp*.55?322:337;
      const length=kind==='fire'?404:kind==='burst'?245:d.role==='swarm'?466:d.role==='rage'?blade:d.boss?389:335;
      z.zone={lo:z.x-length,hi:z.x+21,label:kind==='fire'?'Огонь':kind==='burst'?'Взрыв':'Замах',type:kind};
    }
    if(['spit','acid','shot'].includes(kind)){
      const radius=kind==='shot'?65:81;
      z.zone={lo:player-radius,hi:player+radius,label:kind==='shot'?z.id==='general_z'?'Обстрел':z.id==='overlord'?'Луч':'Прицел':z.id==='plague_doc'?'Колба':z.id==='scientist'?'Мутаген':'Плевок',type:kind};
    }
    if(z.turn===1&&(z.patrol==='ambush'&&z.hatch||z.patrol==='drive')){
      const rush=z.patrol==='drive';
      z.skill='charge';z.goal=player+108;
      z.zone={lo:player-(rush?99:72),hi:z.x+14,label:rush?'Таран':'Из люка',type:'charge'};
    }
    if(kind==='toxic'&&z.skill!=='charge')z.zone={lo:z.x-204,hi:z.x-43,label:'Яд',type:'spit'};
    if(d.boss&&kind==='howl'){
      // The sound front hits the stretch behind Alex. A step into
      // the quiet space at the boss's feet keeps him ahead of the pack.
      z.zone={lo:player-197,hi:player+74,label:'Крик',type:'howl'};
    }
    if(d.boss&&kind==='charge'){
      z.goal=player+108;
      z.zone={lo:player-117,hi:z.x+14,label:'Рывок',type:'charge'};
    }
    if(d.boss&&kind==='drum')rollDrum(s,z,true);
    if(d.boss)plantBoss(z,player);
    if(z.skill==='charge')z.startX=z.x;
    if(z.pounce&&z.turn===1){
      z.skill='vault';z.startX=z.x;z.goal=player+108;
      const tall=z.id==='runner'&&s.info.wave>5&&s.info.step%2===0;
      const dog=z.id==='hound_z',high=tall||z.id==='leaper'||z.id==='climber'||(dog&&s.info.step>=2);
      z.sail=tall?1.054:high?1.05:.969;
      z.clearance=z.id==='leaper'?114:z.id==='climber'?108:dog?94:tall?117:96;
      z.zone={lo:player-26,hi:player+250,type:'vault',label:'Прыжок'};
    }
    if(z.zone)notify(s,'danger',{z});
  }
  function hazard(s,z,ticks,kind,lo,hi,lifetime=0){
    const h={z,band:z.zone,type:kind,from:z.x-34,low:lo,high:hi,
      left:ticks,span:ticks,age:0,stay:lifetime,dead:false,hit:z.def.hit};
    if(kind==='shot'&&z.def.boss)h.hit=round(h.hit*(z.id==='general_z'?.6:.68));
    if(kind==='shock')h.hit=round(h.hit*0.5);
    s.hazards.push(h);notify(s,'cast',{h,z});return h;
  }
  function safe(p,z){return p.x<z.lo||p.x>z.hi;}
  // A single cast can produce a volley, a puddle or a second shock. Award it
  // once, only when Alex has crossed the warned boundary under manual input
  // and is still outside it at contact. No reward for a miss on autopilot.
  function outplay(s,band){
    const p=s.p,d=p.dodge;
    if(!band||band.escaped||!d||d.band!==band||p.back||p.hp<=0||(p.x-d.edge)*d.side<=0)return;
    band.escaped=true;
    readyCounter(s,d.side);
  }
  function readyCounter(s,side){
    const p=s.p;
    if(p.counterReady>s.tick||p.counterUntil>s.tick)return;
    p.counterReady=s.tick+54;p.counterUntil=s.tick+169;
    if(p.gun==='pistol'&&!p.reload)p.shot=min(p.shot,4);
    notify(s,'readied',{side});
  }
  // Calibrated against the leading hand, muzzle or blade at the contact
  // pose. Approach range is a separate decision from the physical hit.
  const touch={worker0:116,worker1:119,worker2:129,worker3:126,worker4:136,bucket:128,
    runner:136,hound_z:141,leaper:135,climber:133,raider:174,riot:147,firefighter:141};
  const plant={runner:118,hound_z:116,leaper:122,climber:110,raider:154};
  function cutback(s,dir,z){
    const p=s.p;
    if(p.cut){
      if(dir<0&&s.tick-p.cut.tick<9&&!p.cut.slipped)p.cut.natural=false;
      const k=s.tick-p.cut.tick;
      if(k>=16||s.boss||dir>0||p.back||p.dodge||p.swing)p.cut=null;
    }
    // Retreat is movement, never invulnerability. A manual step applies
    // to any close swipe. Without input save it for a rushing attacker
    // between kicks, at most once in a few seconds.
    if(!z||!z.attack||z.used||z.dead||z.zone||s.boss||s.farming||p.cut||p.dodge||p.swing||p.back||dir>0||
      s.tick<p.cutReady||p.guard||p.x-rearLimit(s)<54||!touch[z.id]||z.kick>112)return;
    const natural=dir===0;
    if(natural&&(!plant[z.id]||s.tick>=p.brace&&max(p.shot,p.reload)>=8||s.tick<p.autoStep))return;
    const left=windTicks(s,z),gap=z.x-p.x;
    if(left<4||left>(natural?11:14)||gap>touch[z.id]+left*(plant[z.id]?10:4.7)||danger(s))return;
    const cd=natural?316:130;
    p.cut={tick:s.tick,x:p.x,serial:z.serial,natural};
    p.cutReady=s.tick+81;p.autoStep=s.tick+cd;
    notify(s,'cut',{z,natural});
  }
  function swipe(s,z,speed){
    const p=s.p;
    const gap=z.x-p.x-speed/hz;
    // A withdrawing head leaves less to hit. Count only distance actually covered.
    const reach=(touch[z.id]||z.def.range+40)-((p.cut&&p.cut.x-p.x>18)?13:0);
    if(gap<=reach){wound(s,z,z.def.hit);return;}
    const m=p.cut;
    if(!m||m.serial!==z.serial||p.back||p.hp<=0||m.x-p.x<18||gap>reach+114)return;
    m.slipped=true;
    count(s,'slip');notify(s,'slip',{z,natural:m.natural});
    if(!m.natural){s.evades++;readyCounter(s,-1);}
  }
  function strike(s,z,speed){
    const {def:d,skill:k,zone}=z,p=s.p;
    z.used=true;
    if(k==='drum')return;
    if(k==='howl'){
      if(d.boss){
        const miss=safe(p,zone);
        if(!miss)wound(s,z,round(d.hit*1.12));else{ s.evades++;outplay(s,zone); }
        summon(s,true);
      }
      for(const b of s.zombies)if(!b.dead&&b!==z)b.rage=180;
      notify(s,'howl',{z});return;
    }
    if(['spit','acid','shot'].includes(k)){
      hazard(s,z,k==='shot'?7:23,k,zone.lo,zone.hi,k==='acid'?98:k==='spit'?55:0);
      // The General watches the first burst and takes a fresh aim instead
      // of firing through the old position. The second area has its own tell.
      if(z.id==='general_z'&&d.boss){
        z.retarget=51;
      }
      if(k==='shot'&&d.boss){
        for(let i=1;i<3;i++)hazard(s,z,7+20*i,k,zone.lo,zone.hi);
      }
      return;
    }
    if(k==='vault'||k==='charge'){
      const miss=safe(p,zone)||z.x-p.x>(k==='vault'?163:235);
      notify(s,'slam',{z,miss,zone});
      if(!miss)wound(s,z,d.hit,z.patrol==='drive'||d.boss);
      else{ s.evades++;outplay(s,zone); }
      return;
    }
    if(k==='slam'||k==='burst'||k==='fire'){
      const miss=safe(p,zone);
      notify(s,'slam',{z,miss,zone});
      if(!miss)wound(s,z,d.hit,true);else{ s.evades++;outplay(s,zone); }
      if(k==='fire')hazard(s,z,1,k,zone.lo,zone.hi,80);
      if(d.boss&&z.id==='executioner')hazard(s,z,37,'shock',zone.lo-38,zone.hi);
      if(k==='burst')down(s,z,'self');
      return;
    }
    if(!zone&&touch[z.id]){swipe(s,z,speed);return;}
    const gap=z.x-p.x;
    const locked=k==='toxic'&&zone.locked;
    if(gap<=d.range+40&&(!locked||!safe(p,zone)))wound(s,z,d.hit);
    if(k==='toxic')hazard(s,z,1,'spit',locked?zone.lo:z.x-204,locked?zone.hi:z.x-43,70);
  }
  function updateHazards(s){
    for(const h of s.hazards){
      h.age++;
      if(h.left>0){
        if(!--h.left){
          if(h.type==='drum'){fuel(s,h);continue;}
          const miss=s.p.x<h.low||s.p.x>h.high;
          if(!miss)wound(s,h.z,h.hit);
          else{if(h.z.def.boss)s.evades++;outplay(s,h.band);}
          notify(s,'impact',{h,miss});
          if(!h.stay)h.dead=true;
        }
      }else if(h.stay>0){
        h.stay--;
        if(h.stay%29===0&&s.p.x>=h.low&&s.p.x<=h.high)wound(s,h.z,max(4,round(h.hit*.39)));
        if(!h.stay)h.dead=true;
      }
    }
    if(s.hazards.length)s.hazards=s.hazards.filter(h=>!h.dead);
  }
  // Match the warning to when damage reaches Alex, including flight and
  // the next floor pulse. Attack speed can change while a status wears off.
  function attackRate(s,z,rage,slow){
    const d=z.def;
    // A scream accelerates the run-up. The airborne interval stays
    // readable even if a fresh scream lands halfway through the leap.
    const fury=rage&&!(z.skill==='vault'&&z.attack)?1.32:(d.role==='rage'&&z.hp<d.hp*.55||d.role==='final'&&z.armor<=0)?1.24:1;
    return fury*(slow?1-(.3+.04*(s.cfg.traits.frost||1))*(d.boss?.53:1):1);
  }
  function windTicks(s,z){
    let rest=z.strike-z.attack,elapsed=0;
    const rage=max(0,z.rage-1),slow=max(0,z.slow-1);
    // At most three constant-speed intervals. The actor decrements timers first.
    while(rest>0){
      const speed=attackRate(s,z,rage>elapsed,slow>elapsed);
      const next=min(rage>elapsed?rage:Infinity,slow>elapsed?slow:Infinity);
      const steps=Math.ceil(rest/speed);
      if(steps<=next-elapsed)return elapsed+steps;
      rest-=(next-elapsed)*speed;elapsed=next;
    }
    return elapsed;
  }
  // Manual dodges may use the last few metres behind the usual walking boundary.
  // The hard stop stays fixed while the player holds a direction.
  const rearLimit=s=>s.top-415;
  const lastStep=(s,edge)=>min(rearLimit(s),max(rearLimit(s)-185,edge-8));
  function danger(s){
    if(s.phase!=='battle')return null;
    let chosen=null,best=Infinity,loExit=Infinity,hiExit=-Infinity,overlap=null;
    const p=s.p;
    function rank(lo,hi,kind,label,u,who,ticks,band){
      if(chosen&&(lo!==chosen.lo||hi!==chosen.hi)){
        if(!overlap)overlap=[chosen.lo,chosen.hi];
        overlap.push(lo,hi);
      }
      const inside=p.x>=lo&&p.x<=hi;
      if(inside){
        loExit=min(loExit,lo);
        hiExit=max(hiExit,hi);
      }
      const score=(inside?0:1000)+ticks;
      if(best<=score)return;
      best=score;
      chosen={lo,hi,type:kind,label,u:cap(u,0,1),who,ticks,band};
    }
    for(const z of s.zombies)if(!z.dead&&!z.used&&z.zone&&z.attack>0){
      const a=z.zone;
      const flight=z.skill==='shot'?6:z.skill==='spit'||z.skill==='acid'?22:0;
      const following=z.skill==='toxic'&&!a.locked;
      const lo=following?z.x-204:a.lo,hi=following?z.x-43:a.hi;
      const under=z.patrol==='ambush'&&z.turn===1?32:0;
      rank(lo,hi,a.type,a.label,(z.attack+under-z.rise)/(z.strike+flight+under),z,windTicks(s,z)+flight+max(0,z.rise-(z.hatch?1:0)),a);
    }
    for(const h of s.hazards)if(!h.dead&&(h.left>0||h.stay>0)){
      const label=h.refocus?'Повторный прицел':h.type==='drum'?'Бочка':h.type==='fire'?'Огонь':h.type==='shot'?h.z.id==='general_z'?'Залп':h.z.id==='overlord'?'Луч':'Очередь':h.type==='shock'?'Вторая волна':'Яд';
      const ticks=h.left||h.stay%29||29;
      // The first volley shot or spit continues its wind-up bar. Each
      // following shot, shock wave or floor pulse has its own countdown.
      const duration=h.refocus&&h.span===52?52:h.type==='drum'?h.span:!h.left?29:h.type==='shot'&&h.span>7?20:
        h.type==='shock'?h.span:(h.z?.strike||1)+h.span-1;
      rank(h.low,h.high,h.type,label,1-ticks/duration,h.z,ticks,h.band||h);
    }
    if(!chosen)return null;
    if(loExit===Infinity){
      chosen.side=p.x<chosen.lo?-1:1;
      return chosen;
    }
    // Touching warnings form one corridor. Exiting just one of them
    // must not immediately point back into the previous danger area.
    if(overlap){
      let changed=true;
      while(changed){
        changed=false;
        for(let i=0;i<overlap.length;i+=2){
          const lo=overlap[i],hi=overlap[i+1];
          if(lo>hiExit||hi<loExit)continue;
          if(lo<loExit){loExit=lo;changed=true;}
          if(hi>hiExit){hiExit=hi;changed=true;}
        }
      }
    }
    let front=Infinity,nearest=Infinity;
    for(const z of s.zombies)if(!z.dead){
      front=min(front,z.x-(z.def.form==='dog'?93:101));
      if(!z.enter&&!z.rise)nearest=min(nearest,z.x);
    }
    function side(lo,hi){
      const back=lo-lastStep(s,lo),room=front-hi;
      if(back<=0&&room<=0)return 0;
      // When both exits are equally close, do not retreat out of weapon
      // range from a stationary spitter if the path ahead is clear.
      const keepRange=room>81&&nearest-lo+8>s.cfg.def.reach&&p.x-lo+24>=hi-p.x;
      return room>0&&(back<=0||p.x-lo>hi-p.x+8||keepRange)?1:-1;
    }
    // Prefer a route out of every band currently touching Alex. If they
    // span the whole road, escaping the earliest strike is still useful.
    chosen.side=side(loExit,hiExit)||side(chosen.lo,chosen.hi);
    chosen.blocked=chosen.side===0;
    chosen.exitLo=loExit;
    return chosen;
  }
  function inPlay(s,band){
    return s.zombies.some(z=>!z.dead&&!z.used&&z.attack&&z.zone===band)||
      s.hazards.some(h=>!h.dead&&(h.band||h)===band);
  }
  function corpse(s,z){
    if(z.rise>0)z.rise--;
    const target=z.into;
    if(target&&z.fall<21){
      z.x+=min(16,max(3,(target.x-z.x)*.14));
      if(target.x-z.x<=80||target.dead||z.fall>=20){
        z.into=null;z.kick=142;
        if(!target.dead){
          const source=z.byBoot?'boot':'ram';
          if(!z.byBoot)count(s,'ram');
          notify(s,'ram',{z:target,from:z,source});
          impact(s,target,z.ramPower,source,268);
        }
        if(z.payload)detonate(s,z,z.payload);
      }
    }else{
      z.into=null;
      if(z.payload)detonate(s,z,z.payload);
      if(z.trip&&!z.ramPower){z.x-=z.slide/hz;z.slide*=.945;}
      else if(z.kick>.5){z.x+=z.kick/hz;z.kick*=.917;}
    }
    if(z.hit)z.hit--;z.fall++;
    if(z.fallLength&&z.fall===round(z.fallLength*(z.def.height>=180?.77:.71)))notify(s,'touchdown',{z});
  }
  function actor(s,z,front){
    if(z.hit)z.hit--;if(z.plate)z.plate--;
    if(z.enter>0){
      const left=z.enter-1,tail=left*(6-(6-z.arrival)*(1-left/z.span)**2);
      const dx=z.remaining-tail;
      z.x-=dx;z.remaining=tail;z.step+=dx/z.def.stride;z.motion=min(1.46,dx*hz/z.def.pace);
      z.clock++;z.enter--;
      return;
    }
    if(z.rise>0){
      z.rise--;
      if(z.hatch&&!z.rise){z.hatch=2;z.charge=70;notify(s,'land',{z});}
      else return;
    }
    if(z.kick>.5){z.x+=z.kick/hz;z.kick*=.947;}else z.kick=0;
    const p=s.p,def=z.def;
    if(z.slow>0)z.slow--;
    if(z.rage>0)z.rage--;
    const flow=attackRate(s,z,z.rage,z.slow);
    z.clock+=flow;
    if(z.stagger>0)z.stagger--;
    if(z.cool>0)z.cool=max(0,z.cool-flow);
    const dist=z.x-p.x,kind=def.form;
    if(z.retarget&&!--z.retarget){
      const lock={lo:p.x-78,hi:p.x+78,label:'Доводка',type:'shot'};
      for(let i=0;i<2;i++){
        const h=hazard(s,z,52+i*20,'shot',lock.lo,lock.hi);
        h.band=lock;h.refocus=true;h.hit=round(z.def.hit*.55);
      }
      notify(s,'danger',{z});
    }
    if(z.charge)z.charge--;
    const dash=!def.boss&&['dash','dog','leap'].includes(kind);
    const stop=def.range+(z.depth+1)*3;
    let speed=0;
    if(z.attack){
      z.attack+=flow;
      if(z.skill==='vault'){
        const arc=cap((z.attack/z.strike-.19)/z.sail,0,1);
        z.air=4*arc*(1-arc);
      }
      if(z.skill==='vault'&&!z.used){
        const u=cap((z.attack/z.strike-.13)/.87,0,1);
        const r=u*u*(3-2*u),point=z.startX+(max(z.goal,p.x+104)-z.startX)*r;
        speed=cap((z.x-max(point,p.x+103))*hz,0,1440*flow);
      }else if(def.boss&&z.steps){
        speed=bossMotion(z,p,flow);
      }else if(z.skill==='charge'&&!z.used){
        const u=cap((z.attack/z.strike-.12)/.88,0,1);
        const point=z.startX+(z.goal-z.startX)*(3-2*u)*u*u;
        speed=cap((z.x-max(point,p.x+103))*hz,0,(z.patrol==='drive'?553:591)*flow);
      }else if(z.grab&&!z.used){
        const u=cap(z.attack/z.strike,0,1),point=z.grab+(z.aim-z.grab)*u*(.42+u*(2.16-1.58*u));
        speed=cap((z.x-max(point,p.x+104))*hz,0,(z.pressure?615:372)*flow);
      }else if((dash||z.spring)&&!z.used){
        const peak=kind==='dog'?636:kind==='leap'?565:486;
        const remaining=max(0,dist-(plant[z.id]||104)),accel=138*flow;
        speed=min(remaining*hz,peak*flow,(z.closing||0)+accel,max(0,Math.sqrt(2*accel*hz*remaining+.25*accel*accel)-.5*accel-max(0,p.vx)));
      }else if(dash&&z.used&&z.closing>0){
        speed=cap((dist-(plant[z.id]||104))*hz,0,max(0,z.closing-149*flow));
      }
      if(z.attack>=z.strike&&!z.used){strike(s,z,speed);z.spring=0;}
      if(z.attack>=def.wind){
        z.attack=0;z.air=0;z.grab=0;z.zone=null;z.cool=def.boss?(def.role==='rage'?31:def.role==='final'?34:49):kind==='slam'?40:27;
      }
    }else if(z.giveWay>0){
      z.giveWay--;
      speed=cap((dist-stop)*hz,0,(z.closing||0)*.79);
    }else if(!z.stagger&&z.kick<62){
      const reachIn=!front&&!def.boss&&!s.boss&&!s.farming&&!z.patrol&&kind==='walk'&&!z.turn;
      const runningStart=z.id==='tank'&&z.turn%2===1||z.id==='warden'&&!(z.turn%2)&&!z.armor;
      const reach=def.boss?stop+(runningStart?140:4):z.patrol==='drive'&&!z.turn?441:z.sentry?631:z.pounce&&!z.turn?525:dash?(kind==='leap'?409:z.charge?405:337):['shot','spit','howl'].includes(kind)?562:kind==='slam'?312:reachIn?(z.pressure?334:235):z.hatch?stop+69:stop+4;
      // An escort is a solid obstacle. Keep the charge in reserve until
      // the lane is open, otherwise the red zone promises an impossible hit.
      const blocked=front&&(def.boss?threat(s,z,(z.turn||0)+1)==='charge':
        dash||!z.turn&&(z.patrol==='drive'||z.patrol==='ambush'&&z.hatch));
      const ranging=z.id==='general_z'&&def.boss&&(z.retarget||s.hazards.some(h=>h.refocus&&h.z===z));
      const opening=!blocked&&!ranging&&dist<=reach&&z.cool<=0;
      // A hunter only takes off from an open lane. Do not lose the
      // first half of a takeoff behind a different warning.
      if(opening&&!z.turn&&z.pounce&&dist<303){z.pounce=false;z.def.wind=z.normalWind;}
      const wait=opening&&!z.turn&&z.pounce&&danger(s);
      if(opening&&!wait){prime(s,z);if(reachIn){z.grab=z.x;z.aim=p.x+106;}
        else if(z.hatch&&!dash&&def.range<200)z.spring=1;
        if(dash&&z.skill!=='charge'&&z.skill!=='vault')speed=cap((dist-104)*hz,0,max(z.closing||0,def.pace*flow));}
      else speed=cap((dist-stop)*hz,0,min((z.closing||0)+138,def.pace*flow*(z.pass&&z.x>z.pass.x-80&&!z.pass.dead?1.49:z.pressure&&z.charge?1.91:z.charge?1.46:1)));
    }
    z.x-=speed/hz;z.step+=speed/def.stride/hz;
    z.motion+=(min(1.46,abs(speed)/def.pace)-z.motion)*.22;
  }
  // A dislodged shield crosses the lane once. Its landing place is fixed
  // at the break, so retreating past it forfeits the return.
  function looseShield(s,z){
    if(z!==s.boss||!(z.id==='warden'||z.id==='riot'))return null;
    const dist=z.x-s.p.x,x=z.x+(z.id==='riot'?-51:19);
    const land=s.p.x+cap((dist-29)*.57,80,252);
    const span=round(cap(17+abs(x-land)*.044,18,33));
    return s.disc={z,x,from:x,land,span,tick:s.tick,end:s.tick+span+78};
  }
  function canReturn(s,plant=false){
    const d=s.disc,p=s.p;
    if(!d||d.kicked||d.done||s.phase!=='battle'||d.z.dead||p.back||p.swing||p.counterUntil>s.tick||s.tick>=d.end)return false;
    const gap=d.x-p.x;
    if(plant)return gap>=46&&gap<=max(133,(d.end-s.tick)*4.72+127);
    const need=max(3,3+(gap-114)/4.3,d.span-5-(s.tick-d.tick),p.legReady-s.tick);
    if(gap<66||s.tick+need+3>=d.end)return false;
    const z=d.z;
    if(z.attack&&!z.used&&z.zone&&windTicks(s,z)<=need+9&&!safe(p,z.zone))return false;
    return true;
  }
  function returning(s){
    const d=s.disc,m=s.p.swing;
    return !!(d&&!d.done&&s.phase==='battle'&&(d.kicked||m?.shield===d&&s.tick-m.tick<8));
  }
  function sendBack(s,d){
    const z=d.z;
    d.kicked=s.tick;d.launch=d.x;
    d.travel=round(cap((z.x-d.x-26)/14,7,24));
    count(s,'return');notify(s,'rebound',{z,x:d.x});
  }
  function shieldFlight(s){
    const d=s.disc;
    if(!d)return;
    const z=d.z,age=s.tick-d.tick;
    if(d.done||z.dead){s.disc=null;return;}
    if(d.kicked){
      const u=cap((s.tick-d.kicked)/d.travel,0,1);
      const edge=max(d.launch,z.x-29);
      d.x=d.launch+(edge-d.launch)*u;
      if(u<1)return;
      d.done=true;
      const stopped=!!(z.attack&&!z.used);
      if(stopped){
        z.attack=0;z.zone=null;z.grab=0;z.spring=0;z.air=0;
        z.cool=max(27,z.cool);
      }
      z.stagger=max(z.stagger,23);z.kick=max(z.kick,211);
      const total=z.hp;
      impact(s,z,max(1,round(z.def.hp*.14)),'return');
      notify(s,'clash',{z,x:d.x,amount:total-z.hp,stopped});
      return;
    }
    const u=min(age/d.span,1);
    d.x=d.from+(d.land-d.from)*u*(1.12-.12*u);
    if(age>d.span)d.x-=23*(1-Math.pow(.952,age-d.span));
    if(s.p.back&&d.end<d.tick+d.span+127)d.end++;
    if(age===d.span)notify(s,'clang',{z,x:d.x});
    if(s.tick>=d.end&&!s.p.swing?.shield)s.disc=null;
  }
  // Match the instruction to the time needed to plant and extend the foot.
  function canMeet(s,d){
    const p=s.p;
    return d?.type==='vault'&&!d.blocked&&!p.dodge&&!p.back&&!p.swing&&
      d.ticks>=(p.advance?10:11)&&p.legReady<=s.tick+d.ticks-10&&p.counterUntil<=s.tick;
  }
  // A held press needs a new run-up for the next ground strike.
  // Interceptions can use that time to plant the supporting foot instead.
  function pushOff(s,dir,z){
    const p=s.p;
    if(dir>0)p.advance=min(p.advance+1,4);
    else {p.advance=0;p.rearmX=p.x;}
    if(p.swing&&s.tick-p.swing.tick>=24)p.swing=null;
    if(p.swing||p.legReady>s.tick||p.back||p.dodge||p.counterUntil>s.tick)return;
    const ticks=z&&z.attack&&!z.used&&z.skill==='vault'?windTicks(s,z):0;
    const catchable=ticks>=10&&ticks<=11;
    // A held interception can defer an echo until the foot is down.
    const d=s.disc;
    if(d&&dir>0&&p.advance>=3&&canReturn(s,true)&&s.tick-d.tick>=d.span-6&&d.x-p.x<=132){
      p.swing={tick:s.tick,x:p.x,low:true,shield:d,landed:false};
      p.legReady=s.tick+92;p.rearmX=p.x+135;
      notify(s,'wind',{z:d.z});
      return;
    }
    if(p.echo&&!(catchable&&dir>0))return;
    const close=catchable||z&&z.attack&&!z.used&&!z.zone&&z.x-p.x<=151;
    const brace=!dir&&!s.farming&&!s.boss&&close&&s.tick>=p.brace&&(p.reload>=8||p.shot>=8)&&z.strike-z.attack>=8;
    if(!brace&&p.advance<(catchable?2:4))return;
    if(!z||z.dead||z.enter||z.rise||z.def.boss||z.kick>=99||z.x-p.x>(catchable?192:close?151:112))return;
    if(!brace&&p.x<p.rearmX&&!catchable)return;
    if(z.attack&&!z.used&&z.zone&&!catchable)return;
    if(brace)p.brace=s.tick+230;
    p.swing={tick:s.tick,serial:z.serial,x:p.x,brace,catchable,low:z.def.form==='dog'&&!catchable,landed:false};
    p.legReady=s.tick+92;p.rearmX=p.x+135;
    notify(s,'wind',{z,brace});
  }
  function boot(s,z){
    const p=s.p,m=p.swing;
    if(!m||m.landed||s.tick-m.tick!==8)return;
    if(m.shield){
      const d=m.shield;
      if(p.back){p.legReady=s.tick+13;return;}
      if(s.disc===d&&p.hp>0&&!d.z.dead&&!d.kicked&&d.x-p.x>=32&&d.x-p.x<=122){
        m.landed=true;sendBack(s,d);
      }
      return;
    }
    if(!z||z.serial!==m.serial||z.dead||z.enter||z.rise||z.def.boss||p.hp<=0||z.x-p.x>(m.catchable?124:116))return;
    m.landed=true;
    const plate=z.armor>0;
    count(s,'boot');notify(s,'boot',{z,low:m.low,plate,brace:m.brace});
    impact(s,z,s.cfg.base*(m.brace?1.22:1.7),'boot',m.brace?450:518);
  }
  function travel(s,dir){
    const p=s.p,live=s.zombies.filter(z=>!z.dead).sort(order),z=live[0];
    const dist=z?z.x-p.x:Infinity,big=z&&(z.def.boss||z.def.form==='slam'),force=!!dir;
    const start=p.x,limit=z?z.x-(z.id==='raider'&&!z.zone?cap(dist,101,143):z.def.form==='dog'?93:101):Infinity;
    // Only manual movement can arm a brake. Crossing the marked edge lets
    // the player release a key without the autopilot running back into it.
    // The brake never changes HP, hit checks, immunity frames or attack times.
    let floor=min(start,rearLimit(s)),brake=false;
    if(p.dodge&&(p.back||force&&dir!==p.dodge.side||!inPlay(s,p.dodge.band)))p.dodge=null;
    if(force){
      s.manual++;
      // A chemical ambusher is faster than Alex. Commit the lunge and the
      // spill to the displayed spot once the player starts to dodge.
      if(!p.back)for(const a of live)if(a.skill==='toxic'&&a.zone&&!a.used&&!a.zone.locked){
        a.spring=0;
        Object.assign(a.zone,{lo:a.x-204,hi:a.x-43,locked:true});
      }
      const d=!p.back&&danger(s);
      if(d&&!safe(p,d)&&!(dir>0&&(d.type==='vault'||canReturn(s,true)||p.swing?.shield))){
        p.dodge={band:d.band,side:dir,edge:dir<0?d.lo:d.hi};
        if(dir<0&&d.side<0)floor=min(floor,lastStep(s,d.exitLo));
      }
    }else if(p.dodge)brake=(p.x-p.dodge.edge)*p.dodge.side>0;
    cutback(s,dir,z);
    if(!p.cut)pushOff(s,dir,z);
    else{p.advance=0;p.rearmX=p.x;}
    let speed=force?dir*284:dist>448?222:dist>307?161+.433*(dist-307):dist>208?99+.626*(dist-208):
      dist>156?39+1.15*(dist-156):cap(39+2.25*(dist-156),-77,39);
    if(!force){
      if(z?.skill==='vault'&&!z.used&&z.attack&&dist>224)speed=min(speed,84);
      else if(big&&(dist<z.def.range+38||z.def.boss&&z.attack&&z.steps?.cast&&dist<min(467,s.cfg.def.reach-38)))speed=z.attack&&z.attack<z.strike?-43:0;
      else if(dist<315&&p.reload>0){
        const retreat=cap((315-dist)/94,0,1);
        speed+=(-102-speed)*retreat*retreat*(3-2*retreat);
      }
    }
    if(dir>0&&z&&!z.def.boss&&!p.swing&&!p.dodge&&z.def.range<160&&
       (!z.attack||p.legReady>s.tick||z.used))speed=min(speed,max(0,dist-147)*8);
    if(dir>0&&z?.def.boss&&!p.swing&&!canReturn(s,true)){
      const edge=p.dodge?.side===1?p.dodge.edge:Infinity;
      const through=p.x<=edge&&edge<z.x-101;
      if(!through){
        const guard=z.def.role==='acid'||z.def.role==='volley'?198:z.id==='executioner'?176:163;
        speed=min(speed,max(0,dist-guard)*6);
      }
    }
    if(p.cut){
      const n=s.tick-p.cut.tick;
      speed=min(speed,-(p.cut.natural?342:460)*Math.sin(Math.PI*(n+1)/17));
      p.vx+=(speed-p.vx)*.41;
    }
    if(p.back){speed=-165;p.back--;}
    else if(p.swing&&s.tick-p.swing.tick<11&&dir>=0&&!p.dodge){
      // Settle into reach, hold the planted leg for contact. Never lock a retreat.
      const space=p.swing.shield?p.swing.shield.x-p.x-88:dist-103;
      speed=s.tick-p.swing.tick<=5?cap(space*hz,0,p.swing.shield?245:183):0;
      p.vx+=(speed-p.vx)*.44;
    }
    if(!force&&s.boss&&s.top>p.x)s.top=max(p.x,s.origin,s.top-1.6);
    if(brake)p.vx=abs(p.vx)<1?0:p.vx*.57;
    else p.vx+=(speed-p.vx)*(force?.27:.16);
    p.x=cap(p.x+p.vx/hz,min(floor,rearLimit(s)),limit);
    p.vx=(p.x-start)*hz;s.top=max(s.top,p.x);
    for(const a of s.zombies)if(a.dead)corpse(s,a);
    let front=null;
    for(let j=0;j<live.length;j++){
      const a=live[j],next=live[j+1];
      if(a.dead)continue;
      const before=a.x,step=a.step,moving=a.motion;
      // Commit to the pass only when both lanes ahead are empty.
      if(j===1&&front&&a.flank===front&&!front.enter&&!a.enter&&!front.attack&&!a.stagger&&front.x-p.x<384){
        a.pass=front;a.flank=null;front.giveWay=38;
      }
      if(a.pass&&(a.pass.dead||a.pass.x-a.x>99))a.pass=null;
      const crossing=front&&(front===a.pass||front.pass===a);
      let leader=front;
      if(crossing){
        let k=j-1;
        while(k>=0&&(live[k].dead||live[k]===front))k--;
        leader=k>=0?live[k]:null;
      }
      actor(s,a,leader);
      if(next&&!next.dead&&a.x>before&&a.pass!==next&&next.pass!==a){
        const room=next.x-before-96-(next.def.height>=180?18:0)-(a.def.height>=180?20:0);
        a.x=min(a.x,before+max(0,room)+2.4);
      }
      const low=leader?leader.x+96+(a.def.height>=180?18:0)+(leader.def.height>=180?20:0):-Infinity;
      if(a.x<low){
        const yieldStep=max(0,min(2.5,(low-before)*.56));
        a.x=max(a.x,low-11,min(low,before+yieldStep));
        const forward=max(0,before-a.x);
        a.step=step+forward/a.def.stride;
        a.motion=moving+(cap(forward*hz/a.def.pace,0,1.46)-moving)*.22;
      }
      if(a.def.boss){
        a.step=step+(before-a.x)/a.def.stride;
        a.motion=moving+(min(1.46,abs(before-a.x)*hz/a.def.pace)-moving)*.22;
      }
      a.closing=max(0,(before-a.x)*hz);
      if(!a.dead)front=a;
    }
    if(p.swing)boot(s,z);
    if(s.zombies.length)s.zombies=s.zombies.filter(z=>z.fall<56);
  }
  // Rehearse a boss on a private copy during the walk between sweeps.
  // Partition the simulation across frames. No loot, RNG, hits, sound or
  // statistics from the rehearsal can reach the live battle.
  function forecastReturn(s){
    const p=s.book;
    if(!p.assist||!p.blocked||p.hold===p.wave){
      s.probe=null;s.returnAt=0;return;
    }
    if(!s.probe||s.probe.cfg!==s.cfg){
      const book=F.normalize(p);
      const q={...s,book,p:{...s.p,vx:232},events:[],special:{},probe:null,returnAt:0};
      enter(q,false,true);
      s.probe={cfg:s.cfg,q};s.returnAt=0;
    }
    const q=s.probe.q;
    if(!q)return;
    for(let i=0;i<24&&q.phase==='battle';i++)tick(q);
    if(q.phase==='battle')return;
    if(q.phase==='walk'&&q.last.reason==='clear'){
      s.returnAt=s.tick+134;
      s.walkTicks=s.returnAt-s.phaseAt;
      notify(s,'ready');
    }
    s.probe.q=null;
  }
  function defer(s){
    if(!s.returnAt||!canRetry(s))return false;
    s.book.hold=s.book.wave;s.returnAt=0;s.probe=null;
    s.walkTicks=min(s.walkTicks,s.tick-s.phaseAt+30);
    s.changed++;return true;
  }
  // The runner is already leaving. The encounter lives in the existing
  // walk, outside combat. It cannot change the enemy count, shot selection,
  // loot sequence, or boss timing for a player who ignores it.
  function startChase(s){
    const z={id:'runner',def:R.stats(s.info,'runner'),serial:-4,x:s.p.x+231+cap((s.p.vx-232)*.098,-36,10)+210*16/hz,rise:16,clock:0,
      depth:-1,step:.12,motion:1,fall:0,hit:0,courier:true};
    s.chase={z,end:s.tick+88,state:'run',held:0};
    notify(s,'chase',{z});
  }
  function chase(s,dir){
    const p=s.p,c=s.chase,z=c.z,t=s.tick;
    if(p.swing&&t-p.swing.tick>=24)p.swing=null;
    const engaged=dir>0&&c.state==='run';
    const moving=engaged||c.state==='kick';
    p.vx+=((moving?400:232)-p.vx)*(moving?.26:.106);
    if(c.state==='run')p.vx=min(p.vx,(z.x-p.x-121)*hz+210);
    p.x+=p.vx/hz;s.top=p.x;
    z.clock++;
    if(c.state==='caught'){
      corpse(s,z);return;
    }
    if(c.state==='escape'){
      z.rise=min(24,z.rise+1);z.motion*=.82;
      return;
    }
    if(z.rise){z.rise--;return;}
    const v=c.state==='kick'?215:210;
    z.x+=v/hz;z.step+=v/hz/z.def.stride;
    if(c.state==='run'){
      c.held=engaged?c.held+1:0;
      const gap=z.x-p.x;
      // Let a sprint already under way cross the finish line. Merely
      // arriving at the next wave does not pay out an extra case.
      if(t>=c.end&&!(c.held>=9&&gap<205&&t<c.end+34)){
        c.state='escape';z.rise=1;
        s.walkTicks=max(s.walkTicks,t-s.phaseAt+23);
        notify(s,'escape',{z});return;
      }
      if(!p.swing&&c.held>=4&&gap<=125){
        p.swing={tick:t,serial:z.serial,x:p.x,low:false,landed:false};
        s.walkTicks=max(s.walkTicks,t-s.phaseAt+45);
        c.state='kick';notify(s,'wind',{z});
      }
    }else if(c.state==='kick'&&t>=p.swing.tick+8){
      c.state='caught';c.at=t;p.swing.landed=true;
      z.dead=true;z.hit=11;z.kick=643;
      notify(s,'boot',{z,low:false,plate:false});
      pickup(s,'courier');
    }
  }
  function passage(s,dir){
    const p=s.p,age=s.tick-s.phaseAt;
    p.cut=null;
    if(s.phase==='walk'){
      if(s.chase)chase(s,dir);
      else{p.vx+=(232-p.vx)*.106;p.x+=p.vx/hz;s.top=p.x;}
      for(const z of s.zombies)if(z.dead)corpse(s,z);
      s.zombies=s.zombies.filter(z=>z.fall<56);
      if(p.reload&&!--p.reload)p.round=0;
      if(age===56&&s.last?.boss&&!s.farming)notify(s,'roadClear');
      if(s.farming)forecastReturn(s);
      if(age>=s.walkTicks){
        const back=s.returnAt&&s.tick>=s.returnAt&&s.probe?.cfg===s.cfg;
        if(back)p.vx=232;
        enter(s,!back&&!!s.book.blocked,s.info.isBoss&&!s.farming);
      }
      return;
    }
    if(s.phase==='recall'){
      p.vx*=.79;p.x+=p.vx/hz;
      if(age>=37)enter(s,false,true);
      return;
    }
    if(s.phase==='fall'){
      p.vx=p.hp>0?-112:0;p.x+=p.vx/hz;
      for(const z of s.zombies){if(z.dead)corpse(s,z);else{z.clock++;z.motion*=.91;z.attack=0;z.air=0;z.zone=null;}}
      if(age>=124){
        const blocked=!!s.book.blocked;
        if(blocked&&s.book.clue!==s.book.wave){
          s.book.clue=s.book.wave;
          pickup(s,'counter');
        }else pickup(s,'field');
        enter(s,blocked,true);
      }
    }
  }
  // Sweep progress belongs to a boss, not one visit. A manual retry
  // mid-sweep preserves every kill. The party in the remaining encounter
  // keeps its original formation when a cache is earned in the middle.
  function recoverCache(s){
    if(s.farming&&s.book.cacheKills>=s.total){
      s.book.cacheKills-=s.total;
      pickup(s,'cache');
    }
  }
  function tick(s,dir=0){
    s.events.length=0;s.tick++;
    const p=s.p;
    if(p.guard)p.guard--;if(p.hit)p.hit--;
    if(p.fever>0&&!--p.fever)p.stack=0;
    if(s.phase!=='battle'){passage(s,dir);return;}
    if(s.boss){
      s.left--;
      // Do not open a grate between the fighters while a shield or
      // a lunging boss is crossing that stretch of ground.
      const busy=s.disc&&!s.disc.done||s.boss.attack&&!s.boss.used&&
        (s.boss.skill==='charge'||s.boss.skill==='slam');
      if(s.bossDelay<=1&&busy)s.bossDelay=1;
      else if(--s.bossDelay<=0){
        if(s.boss.def.role!=='swarm')summon(s);
        s.bossDelay=s.boss.def.role==='final'?172:s.boss.id==='warden'?213:343;
      }
    }
    if(s.disc)shieldFlight(s);
    travel(s,sign(dir)||0);
    chains(s);updateHazards(s);
    if(!p.hp&&s.boss?.dead)p.hp=1; // The finishing blow wins a simultaneous exchange.
    if(!p.hp){recoverCache(s);lost(s,'health');return;}
    if(s.beacon||s.pulse)transmitter(s);
    fire(s);
    recoverCache(s);
    if(s.boss){
      if(s.boss.dead){
        for(const z of s.zombies)if(!z.dead){z.dead=true;z.fall=0;z.hp=0;z.into=null;z.kick=220;}
        victory(s);return;
      }
      if(s.left<=0){lost(s,'time');return;}
      if(!s.boss.second&&s.boss.hp<s.boss.def.hp*.5){
        s.boss.second=true;s.boss.secondTurn=(s.boss.turn||0)+1;
        if(s.info.index>0){
          s.boss.rage=149;
          s.boss.cool=min(8,s.boss.cool);
          s.bossDelay=min(s.bossDelay,54);
          notify(s,'rage',{z:s.boss});
        }
      }
    }else{
      if(!s.farming&&!s.midDrop&&s.stageKills>=Math.floor(s.total*.5)){
        s.midDrop=true;pickup(s);
      }
      const enemies=s.zombies.filter(z=>!z.dead);
      if(s.next<s.groups.length){
        const beat=s.beat;
        const age=s.tick-s.sentAt;
        const isolated=s.incidentAt===s.next;
        // Never tell the player to sprint at a beacon and retreat from
        // a new ambush in the same moment.
        const racing=isolated&&s.beacon?.side===1;
        // Clear the last puddle before a barrel forces a retreat across it.
        const poison=isolated&&s.hazards.length&&s.hazards.some(h=>h.stay>0&&!h.left&&(h.type==='spit'||h.type==='acid'))&&R.incident(s.info,false).scene==='drum';
        const joining=!s.farming&&!s.beacon&&!isolated&&s.info.wave>=6&&enemies.length===2&&
          age>beat*0.92&&enemies.every(z=>!z.patrol&&!z.pounce&&!z.enter&&z.x-p.x<366);
        if(!racing&&!poison&&(!enemies.length&&age>beat*.56||!isolated&&enemies.length===1&&age>beat*.61||joining))send(s);
      }else if(!enemies.length){
        victory(s);
      }
    }
  }
  // A fixed firing test for comparing two loadouts. Uses the same shot,
  // magazine, charge and proc code as the running game. No live state or
  // random numbers. A dummy never dies, so on-kill effects stay dormant.
  function rangeNow(s){
    if(!s.boss||s.phase!=='battle')return null;
    const plate=s.boss.armor;
    return {width:1,plate,name:plate?'По щиту':s.boss.def.armor?'Без щита':'В цель'};
  }
  function range(p){
    const role=F.setRole(p),info=R.location(role==='boss'?5*Math.ceil(p.wave/5):p.wave);
    if(role!=='road'&&info.step>=4){
      const boss=R.stats(info,info.zone.boss,true);
      if(boss.armor)return {width:1,plate:boss.armor,name:'По щиту'};
    }
    const group=R.incident(info,false);
    if(group&&(group.scene==='cover'||group.scene==='drive')){
      const base=R.stats(info,group.signature[0]).armor;
      return {width:1,plate:R.barrier(info,group.scene,base),field:true,name:'По броне'};
    }
    return role==='road'||info.step<=2?{width:3,plate:0,name:'В ряд'}:{width:1,plate:0,name:'В цель'};
  }
  function drill(cfg,width=1,plate=0,seconds=6,field=false){
    const p={gun:cfg.gun,streak:0,round:0,stack:0,shot:9,held:0,x:0};
    const s={cfg,p,stageAt:0,events:[],zombies:[],hits:{},special:{},chain:[],shots:0,tick:0};
    for(let i=0;i<width;i++){
      const n=1e12;
      s.zombies.push({def:{hp:n,height:160,boss:!!plate&&!field},hp:n,serial:i,armor:i?0:plate,x:(width>1?207:311)+i*119,rise:0,kick:0});
    }
    let duration=seconds*hz;
    while(++s.tick<=duration){
      fire(s);
      s.events.length=0;
    }
    return Object.values(s.hits).reduce((a,b)=>a+b,0);
  }
  F.drill=drill;F.range=range;
  root.Breakthrough={above,canMeet,canReturn,returning,rangeNow,drill,create,tick,change,retry,defer,canRetry,configure,progress,danger,safe,hz};
})(typeof window==='undefined'?module.exports:window);
