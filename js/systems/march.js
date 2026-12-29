(function(global){
  'use strict';
  const ru=()=>global.I18n.getLang()==='ru';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const types={
    d2_m0:'scientist',d2_m1:'raider',d3_m0:'firefighter',d3_m1:'hound_z',
    d4_m0:'screamer',d4_m2:'hazmat',d5_m0:'bucket',d5_m1:'exploder',
    d6_m1:'leaper',d7_m0:'spitter',d10_m1:'riot',d14_m0:'tank'
  };
  const machines={
    d7_m1:'drum',d12_m0:'drum',d14_m1:'drum',d15_m1:'drum',d19_m1:'drum',
    d5_m2:'cold',d18_m1:'cold',d23_m1:'cold',d26_m1:'cold'
  };
  function create(e,t){
    const m=e.dayConfig,k=t.post.kind,l=t.post.length,a=t.entry;
    const day=m.day;
    t.packs=[];t.furthest=0;
    t.deep=day>=18;t.intro=types[m.missionId]||null;
    const tier=day<3?0:day<7?1:day<13?2:day<20?3:4;
    const pool=m.pool.filter(id=>id!=='walker'&&id!=='runner');
    const chosen=pool[(m.day+t.post.index)%pool.length]||'walker';
    const scout=t.intro||m.featuredEnemy||chosen;
    const dash=day<3?'walker':day<6?'runner':day<17?'hound_z':'leaper';
    const traffic=day<2?'walker':'runner';
    const pack=(when,list,side=1,fast=false,first=false)=>{
      t.packs.push({x:a+Math.round(when*l),list,side,fast,first});
    };
    if(k==='board'){
      // A sentry steps onto the stopped train. Keep a breather for a
      // wounded player or a second attempt.
      const party={3:['hound_z'],6:['leaper'],13:['runner','walker'],
        18:['hound_z','runner'],21:['riot','runner'],28:['leaper','hound_z','runner']};
      if(!t.returning)pack(.17,party[day]||['walker'],1,false,true);
      return;
    }
    if(k==='quiet'||k==='ferry')return;
    if(k==='scout'){
      pack(.16,[scout,...(day<3?[]:['walker',traffic])],1,false,true);
      if(tier>1)pack(.44,['runner',chosen],-1,true);
    }
    if(k==='trace'){
      pack(.135,[scout],1,false,true);
      pack(.45,[traffic,'walker',scout,...(tier>0?[chosen,traffic]:[])]);
      if(day>=7)pack(.54,['runner',dash],-1,true);
    }
    if(k==='march'){
      pack(.1,[scout,traffic,'walker'],1,false,true);
      pack(.32,['runner',dash,chosen],-1,true);
      pack(.49,[chosen,'walker',traffic,chosen,...(tier>=3?[traffic,scout]:[])]);
    }
    if(k==='pursuit'){
      pack(.14,[scout,traffic],1,false,true);
      pack(.27,['runner',dash,'runner',dash],-1,true);
      pack(.49,[chosen,traffic,'walker',...(tier>2?[scout,'runner']:[])]);
      pack(.58,[dash,'runner',traffic],-1,true);
    }
    if(k==='return'||k==='snare'){
      pack(.095,[scout,...(day>5?['walker','runner']:[])],1,false,true);
      const forced=k==='return';
      const station=t.post.index%3;
      const at=a+Math.floor(l*(forced?.66:.59));
      t.circuit={
        gear:t.post.gear||machines[m.missionId]||'electric',
        live:false,forced,at,x:at-(forced?670+station*120:468),bar:at+126,
        fired:null,contacts:0,station,phase:0,wave:0
      };
    }
    if(l>2100){
      const offset=k==='return'?.82:k==='snare'?.77:k==='pursuit'?.70:.575;
      t.cache={x:a+Math.round(l*offset),used:null};
    }
  }
  function launch(e,t,wave){
    const ai=global.EnemySystem,cap=Math.min(16,e.dayConfig.maxAlive+2);
    const step=wave.side,front=step>0;
    const edge=e.cameraX+(front?e.viewWidth:0);
    const dx=Math.abs(edge-e.player.x);
    const origin=wave.breach?(t.circuit.bar+171):front?Math.max(edge+87,e.player.x+477):Math.min(edge-91,e.player.x-414);
    const n=wave.first?wave.list.length:Math.max(2,wave.list.length-(t.pressure>.68?2:t.pressure>.46?1:0));
    const list=wave.list.slice(0,n);
    for(let i=0;i<list.length&&e.zombies.length<cap;i++){
      const id=list[i];
      const x=origin+step*i*(wave.fast?67:89);
      const z=ai.spawnZombieAt(x,id,e.dayConfig.hpScale*(e.dayConfig.day<=3?.86:.97),e);
      z.march=true;
      if(wave.breach){
        z.climbAt=e.time+i*.045;
        z.attackTimer=Math.max(.92,z.attackTimer||0);
      }
      if(wave.fast){
        const speed=wave.breach?clamp(317+e.dayConfig.day*1.7-i*4,283,371):
          Math.max(z.speed,clamp(265+e.dayConfig.day*1.6+dx*.13,288,394));
        z.baseSpeed=z.speed=speed;
      }
    }
    if(wave.fast&&!front)t.rearUntil=e.time+1.57;
  }
  function before(e,t,dt){
    const box=t.delivery;
    const show=!box || (box.issued ? e.time-box.at>1.36 : e.time>4.5);
    if(!t.line && show && e.time>(t.returning?2.08:1.04)){
      t.line=true;
      const i=ru()?0:1;
      const msg=global.Journey.story(t.post,t.patrol,ru());
      global.Journey.cue(e,t.post.name[i],msg,Math.max(2.86,Math.min(4.5,msg.length*.059)));
    }
    if(t.packs.length && e.player.x>=t.packs[0].x && e.time>=(t.packAt||0)){
      const w=t.packs.shift();
      if(t.post.kind!=='board'||(t.pressure<.46&&e.player.hp>e.player.maxHp*.55&&!e.zombies.length))launch(e,t,w);
      t.packAt=e.time+(t.pressure>.47?.93:.36);
    }
  }
  function trip(e,t,c){
    c.live=true;c.trip=e.time;
    t.locked=c.forced;
    const day=e.dayConfig.day;
    const lead=day<=3?'walker':day<=7?'runner':day<=11?'hound_z':day<=19?'riot':'tank';
    const pack=[lead,'runner','walker','runner','walker'];
    if(day>5)pack.push('hound_z','runner');
    if(day>14)pack.push('leaper','runner');
    launch(e,t,{side:1,list:pack,fast:true,breach:true});
    global.EventBus.emit('journey:trip',{x:c.bar,forced:c.forced});
    global.VfxSystem.spawnBurst(c.bar,e.groundY-108,'#ffb456',9,true);
    e.addShake(2.6,.105);
  }
  function energise(e,t,c){
    c.fired=e.time;t.locked=false;
    const fx=global.VfxSystem,y=e.groundY;
    fx.spawnBurst(c.x,y-28,c.gear==='drum'?'#ffbf6a':'#86fbea',9,true);
    global.EventBus.emit('journey:power',c);
    if(c.forced){
      t.cache.x=Math.max(t.cache.x,c.bar+237);
      global.TrailKit.restore(e,.13);
    }
    c.hit=new Set();
    c.tip=c.x-(c.gear==='drum'?105:80);
    c.spin=0;c.dustAt=c.fired+.13;c.lastX=e.player.x;
  }
  function release(e,c){
    // A drum accelerates on the winch, tears the gate loose, then bleeds
    // speed. Sweep the entire interval, even at the lowest frame rate.
    const age=e.time-c.fired;
    if(age>3.5)return;
    const run=Math.max(0,age-.13);
    const x0=c.x-105,limit=c.bar+396;
    const d=run<=.46?850*run*run:782*(run-.23);
    const x=x0+d;
    if(c.crash==null && x+68>=c.bar){
      c.crash=e.time;
      global.EventBus.emit('journey:crash',c);
      global.VfxSystem.spawnBurst(c.bar,e.groundY-54,'#ffc06c',13,true);
      e.addShake(7,.17);
    }
    const brake=clamp(x-c.bar,0,792);
    const next=Math.min(limit,x-brake*brake/1584);
    if(c.stopAt!=null)return;
    if(next>=limit)c.stopAt=e.time;
    const travel=Math.max(0,next-c.tip);
    c.spin+=travel/60;
    if(travel>1 && e.time>=c.dustAt){
      global.VfxSystem.spawnDust(next-41,e.groundY,274,3);
      c.dustAt=e.time+.092;
    }
    for(const z of e.zombies.slice()){
      if(z._dead||z.isBoss||z.x<c.tip-73||z.x>next+83||c.hit.has(z))continue;
      if((z.jumpZ||0)>100)continue;
      c.hit.add(z);c.contacts++;
      const power=z.isMiniBoss?.27:1.45;
      const push=c.crash!=null?326:514;
      global.CombatSystem.damageZombie(z,Math.ceil(z.maxHp*power),push,1,true,
        {fixedDamage:true,isExplosive:true,roadRam:true,knockback:push},e);
      global.VfxSystem.spawnBurst(z.x,e.groundY-54,'#ffc878',5,true);
      if(e.time>=(c.thud||0)){
        e.addShake(3.2,.073);c.thud=e.time+.11;
        global.EventBus.emit('journey:thud',c);
      }
    }
    c.tip=next;
  }
  function chill(e,c){
    const age=e.time-c.fired;
    if(age>7.5)return;
    const p=e.player;
    const end=c.bar+344;
    const tip=Math.min(end,c.x-82+Math.max(0,age-.12)*970);
    // Cold comes from vents, not the gun. Alex can run a shoulder into a
    // brittle pack, or shatter the shells with single shots from safety.
    for(const z of e.zombies.slice()){
      if(z._dead||z.isBoss||z.isMiniBoss)continue;
      if(!c.hit.has(z) && age>=.12 && age<2.26 && z.x>=c.x-121 && z.x<tip+74){
        c.hit.add(z);c.contacts++;
        z.vx=z.recoilV=z.burnTimer=z.attackAnim=0;
        z.shieldBashWindup=z.shieldBashRush=0;
        z.stagger=Math.max(z.stagger||0,5.1);
        z.freezeTimer=Math.max(z.freezeTimer||0,5.1);
        z.brittle=true;
        global.VfxSystem.spawnBurst(z.x,e.groundY-z.height*.44,'#beffff',9,true);
      }
      if(!z.brittle || z.freezeTimer<=0 || !c.hit.has(z))continue;
      const a=z.x-p.x;
      if((p.vx>10||p.dashTimer>0||p.x>c.lastX+.1)&&a<75&&a> -62 && !(z.jumpZ>56)){
        global.CombatSystem.damageZombie(z,Math.ceil(z.maxHp*1.1),284,1,true,
          {fixedDamage:true,isCryo:true,roadRam:true,knockback:284},e);
        if(z._dead)c.shards=(c.shards||0)+1;
        p.bashAt=e.time;
        if(e.time>=(c.crack||0)){
          e.addShake(3.8,.086);
          c.crack=e.time+.085;global.EventBus.emit('journey:crack',c);
        }
      }
    }
    c.lastX=p.x;
    c.tip=tip;
  }
  function reward(c){
    if(c.contacts<3 || c.rewarded)return;
    c.rewarded=true;
    const props=global.PropsSystem;
    props.shieldTimer=Math.max(props.shieldTimer,4.8);
    global.EventBus.emit('journey:save',{chain:c.contacts});
  }
  function pulse(e,c){
    // Sweep in world space so neither low frame rates nor a dash through
    // a pack can skip the contact. Debris and bodies remain on this road.
    const age=e.time-c.fired;
    if(age>1.8)return;
    const x=Math.min(c.bar+908,c.x-80+age*1340);
    for(const z of [...e.zombies]){
      if(z._dead||z.isBoss||z.x<c.tip-86||z.x>x+63||c.hit.has(z))continue;
      c.hit.add(z);c.contacts++;
      const h=z.y-(z.jumpZ||0)-Math.min(87,z.height*.5);
      z.stagger=Math.max(z.stagger||0,.59);
      global.VfxSystem.spawnLightning([{x:c.tip,y:e.groundY-20},{x:z.x-44,y:h-49},{x:z.x,y:h}],.23);
      global.CombatSystem.damageZombie(z,Math.ceil(z.maxHp*1.28+(z.maxArmor||0)),335,1,true,{isTesla:true,roadPower:true},e);
    }
    c.tip=x;
  }
  function move(e,old){
    const c=e.journey.circuit;
    if(!c||!c.forced)return;
    if(c.fired!=null && (c.gear!=='drum'||c.crash!=null))return;
    if(e.player.x>c.bar-51){
      e.player.x=Math.min(e.player.x,c.bar-51);
      e.player.dashTimer=0;
    }
  }
  function update(e,t,dt){
    const p=e.player,x=p.x,c=t.circuit;
    t.furthest=Math.max(t.furthest,x-t.entry);
    if(t.ferry)global.FerryRun.light(e,t,c);
    else if(c){
      if(!c.live && x>=c.at)trip(e,t,c);
      // The guard detail follows only when the player commits to the
      // retreat. It arrives at the broken gate while the drum is rolling
      // or inside the cold plume, including with a high-level weapon.
      if(c.live && c.fired==null && c.gear!=='electric' && !c.reinforced &&
         x<=c.x+(c.at-c.x)*.37 && x>c.x+61 && e.time-c.trip>.31){
        c.reinforced=true;
        const day=e.dayConfig.day;
        const list=day<10?['bucket','runner','walker','runner']:
          day<16?['riot','runner','bucket','runner']:['riot','runner','tank','runner','leaper'];
        launch(e,t,{side:1,list,fast:true,breach:true});
      }
      if(c.live && c.fired==null && x<=c.x+49)energise(e,t,c);
      if(c.fired!=null){
        if(c.gear==='drum')release(e,c);
        else if(c.gear==='cold')chill(e,c);
        else pulse(e,c);
        reward(c);
      }
    }
    const box=t.cache;
    if(box&&box.used==null&&x>=box.x-37){
      box.used=e.time;
      box.healed=global.TrailKit.restore(e);
      global.VfxSystem.spawnBurst(box.x,e.groundY-27,'#70fad1',6,true);
      global.EventBus.emit('journey:supplies',box);
    }
  }
  function hud(e,t,r){
    const x=e.player.x,c=t.circuit;
    const goal=t.locked?c.x:t.site;
    const dist=Math.max(1,Math.ceil(global.Itinerary.meters(Math.abs(goal-x))))+(r?' м':'m');
    const pct=Math.min(100,Math.max(0,Math.round((1-(t.site-x)/t.lengthIn)*100)));
    let lead=t.post.name[r?0:1],text=(r?'К посту ':'Post ')+dist+' →',alert=false;
    if(t.post.area)lead=t.post.area[r?0:1]+' '+(t.post.leg+1)+'/6';
    const roller=c?.gear==='drum',ice=c?.gear==='cold';
    const crash=t.wreck&&global.Runaway.hint(e,t.wreck,r);
    if(t.locked){
      lead=r?'Нет питания':'Power down';
      text=(r?'← К щитку ':'← Switch ')+dist;
      if(roller){
        lead=r?'Ворота заклинило':'Gate jammed';
        text=(r?'← К лебёдке ':'← Winch ')+dist;
      }else if(ice){
        lead=r?'Сброс давления':'Release pressure';
        text=(r?'← К вентилю ':'← Valve ')+dist;
      }
      alert=true;
    }else if(crash){
      lead=crash.lead;text=crash.text;alert=!!crash.alert;
    }else if(c?.fired!=null && roller && e.time-c.fired<2.58){
      lead=c.crash!=null?(r?'Ворота выбиты':'Gate smashed'):(r?'Каток':'Roller');
      text=r?'За катком →':'Follow it →';
    }else if(c?.fired!=null && ice && e.time-c.fired<3.41){
      lead=r?'Хладагент':'Coolant';
      text=r?'Беги сквозь лёд →':'Run through ice →';
    }else if(c?.fired!=null && e.time-c.fired<2){
      lead=r?'Есть ток':'Power on';text=(r?'Прорыв →':'Break through →');
    }else if(c?.live && c.fired==null && x<c.at+375 && e.time-c.trip<4.2){
      lead=r?'Засада':'Ambush';
      text=roller?(r?'← К лебёдке':'← Winch'):ice?(r?'← К вентилю':'← Valve'):(r?'← Веди на ток':'← Lure to wire');
    }else if(t.cable?.active||t.cable?.twin?.active){
      const a=t.cable.active?.wire,b=t.cable.twin?.active?.wire;
      const w=a||b;
      lead=t.cable.pairing?(r?'Верхолазы':'Linemen'):(r?'Верхолаз':'Lineman');
      const marked=!!(a?.locked||b?.locked);
      text=marked?(r?'Уйди с метки':'Clear the mark'):
        t.cable.pairing?(r?'С двух сторон':'Both sides'):
        w.side>0?(r?'Сбей с троса →':'Shoot him down →'):(r?'← Сбей с троса':'← Shoot him down');
      alert=true;
    }else if(t.crew?.able){
      lead=global.LiftCrew.badge(t.crew.i,r);
      text=global.LiftCrew.hint(e,t.crew,r);
      if(t.crew.paused)alert=true;
    }else if(t.rearUntil>e.time){
      text=r?'← Стая сзади':'← Pack behind';alert=true;
    }else if(t.cache?.used!=null && e.time-t.cache.used<1.6){
      lead=t.cache.healed>0?'+'+t.cache.healed+' HP':(r?'Снабжение':'Supply');
    }
    return {lead,goal:text,pct,alert};
  }
  global.March={create,launch,before,move,update,hud};
})(window);
