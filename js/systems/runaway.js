// A prison van loses its front wheel. One pace back loads a harder kick.
// There is no collision wall, key prompt or wave to clear before leaving.
(function(global){
  'use strict';
  const {min,max,abs,round}=Math;
  const crews=new Set(['d3_m2','d6_m0','d8_m0','d10_m1','d20_m1']);
  const after=new Set(['d2_m1','d4_m1','d7_m1','d11_m0','d18_m1','d25_m1','d27_m1']);
  const before=new Set(['d14_m1','d21_m1','d26_m1']);
  const eligible=id=>crews.has(id)||before.has(id)||after.has(id);
  const emit=(key,data)=>global.EventBus.emit('van:'+key,data);
  function install(e,t){
    const id=t.post.id;
    if(!eligible(id)||t.cable||t.post.ferry||t.ferry||e.shore)return;
    const c=t.circuit,u=t.crew;
    if(t.patrol&&(!c||t.patrol%3===0))return;
    if(!c&&!u)return;
    const early=c&&before.has(id)&&c.at-t.entry>=2160;
    t.wreck={early,limit:early?c.at:t.site,clear:0,at:null};
  }
  function mayStart(e,t,r,dt){
    const p=e.player,c=t.circuit,u=t.crew;
    if(p.x>r.limit-1080||!e.onRoad||e._finish||e.atExit||t.locked&&r.early){
      t.wreck=null;return false;
    }
    const hp=p.hp/p.maxHp;
    if(hp<(t.returning?.68:.49)||t.pressure>.44||p.shove||p.inMech||t.locked||t.wait||
       t.packs.length||e.zombies.some(z=>!z._dead&&z.hp>0&&abs(z.x-p.x)<730)){
      r.clear=0;
      return false;
    }
    r.clear+=dt;
    if(r.clear<1.17||p.vx<12||p.dashTimer>0)return false;
    if(u){
      // Don't interfere with the escort, or punish someone for walking past.
      return u.phase==='safe'&&u.safeAt>=0&&e.time-u.safeAt>2.58&&p.x>u.dock+226;
    }
    if(!c)return false;
    // Keep the doorway and front axle to the right of the raised barrier.
    if(!r.early&&p.x+(e.dayConfig.day<7?742:686)<c.bar+259)return false;
    if(r.early)return !c.live&&p.x>=t.entry+675;
    return c.fired!=null&&e.time-c.fired>(c.gear==='cold'?2.22:c.gear==='drum'?2.13:1.55);
  }
  function start(e,t,r){
    const p=e.player,day=e.dayConfig.day;
    const dx=min(r.limit-p.x-318,day<7?742:686);
    r.at=e.time;
    r.stop=p.x+dx;
    r.run=max(463,e.cameraX+e.viewWidth+247-r.stop);
    r.x=r.stop+r.run;r.angle=0;
    r.brake=day<7?1.09:.942;
    r.power=0;r.moved=0;r.px=p.x;
    r.queue=day<3?['walker','raider','walker']:
      day<6?['runner','walker','runner','walker']:
      day<10?['runner','hound_z','bucket','runner','walker']:
      day<17?['runner','riot','runner','hound_z','runner','bucket']:
      ['hound_z','riot','runner','bucket','leaper','runner','riot'];
    if(t.pressure>.22||p.hp<p.maxHp*.64)r.queue.length-=min(2,r.queue.length-2);
    r.flung=0;r.contacts=0;
    r.runaway=true;
    if(t.cache&&t.cache.used==null&&abs(r.stop-t.cache.x)<259)
      t.cache.x=min(t.site-112,r.stop+289);
    emit('start',r);
  }
  function brake(e,r){
    r.detached=true;
    const speed=e.dayConfig.day<6?313:e.dayConfig.day<15?366:414;
    const wheel=r.wheel={x:r.x-105,h:56,vh:151,v:-speed,a:-r.angle,
      bounces:0,spent:false,touched:new Set(),out:false};
    e.addShake(3.4,.15);
    global.VfxSystem.spawnBurst(wheel.x,e.groundY-54,'#ffc471',10,true);
    emit('break',r);
  }
  function rush(e,r,dt){
    const w=r.wheel,day=e.dayConfig.day,late=day>=14;
    if(!r.queue.length)return;
    if(r.open==null){
      if(!w.out&&w.x-e.player.x>396&&e.time-r.at-r.brake<1.25)return;
      r.open=e.time;
      r.next=e.time+.092;
    }
    if(e.time<r.next||e.zombies.length>=min(17,e.dayConfig.maxAlive+2))return;
    const i=r.flung++,id=r.queue.shift();
    r.next+=late?.091:.14;
    const x=r.x+9+(i%3)*41+(i>2?41:0);
    const z=global.EnemySystem.spawnZombieAt(x,id,e.dayConfig.hpScale*(day<5?.98:1.12),e);
    z.march=true;z.facing=-1;
    z.vx=-(925-152*(i%3))+(i>2?206:0);
    z.jumpZ=39+13*(i%2);z.jumpVz=138-27*(i%3);
    z.attackTimer=1.03;z.stagger=.36;
    z._skillCd=1.2;
    if(id!=='riot'&&id!=='bucket'){
      z.speed=z.baseSpeed=max(z.speed,day<7?208:267);
    }
    global.VfxSystem.spawnDust(x,e.groundY-63,-350,3);
    if(!i)emit('open',r);
  }

  // Read motion already committed by PlayerSystem, including the direction
  // of a real step. Being shoved, firing backwards or a camera pan won't
  // prime the counter. Let the usual planted-leg animation finish on its own.
  function step(e,old,mx,forced){
    const r=e.journey.wreck,p=e.player;
    if(!r||r.at==null||r.wheel?.out||r.charge||p.hp<=0)return false;
    if(!e.onRoad||forced||p.inMech||p.shove||p.meleeLungeVx||p.jumpZ>2||p.dashFrom!=null)
      return false;
    if(mx<0&&p.x<old){
      r.moved+=min(25,old-p.x);
      if(r.moved>=37)r.primed=true;
    }
    return true;
  }
  function send(e,r,full,dash){
    const p=e.player,w=r.wheel,x=p.x+88;
    w.x=x;w.h=39;w.vh=full?191:112;w.v=full?1235:722;
    w.out=true;w.bounces=0;w.fire=e.time;
    r.kick=e.time;
    r.power=full?2:1;
    const s=p.frontKick;
    if(!dash&&s){
      s.x=x-30;s.y=p.y-39;s.hit=e.time;
    }
    e.hitstop=max(e.hitstop,full?.061:.027);
    e.addShake(full?5.1:2.2,.104);
    e.cameraImpulse=max(-243,(e.cameraImpulse||0)-(full?144:68));
    global.VfxSystem.spawnBurst(x-32,p.y-40,full?'#83ffe7':'#ffc95c',full?9:5,false);
    global.EventBus.emit('journey:kick',{x,y:p.y-42,solid:true,dir:1});
    emit('kick',r);
  }
  function strike(e,r,z){
    const w=r.wheel,strong=r.power===2;
    w.touched.add(z);
    const solid=z.hasShield&&z.armor>0;
    r.contacts++;
    z.guardStrikePending=false;z._swingTarget=null;z._inMeleeRange=false;
    z.shieldBashRush=z.lungeWindup=z.attackAnim=0;
    z.stagger=max(z.stagger||0,solid?.47:.76);
    z.jumpVz=strong?265:142;z.vx=strong?969:549;
    z.hitHeight=.27;z.hitDir=1;z.flinchWeight=.96;
    z._bootAt=e.time;z._bootForce=strong?1:.64;z._bootDir=1;
    const hurt=round((strong?321:82)*e.dayConfig.hpScale);
    global.CombatSystem.damageZombie(z,hurt,strong?831:406,1,true,{boot:true,fixedDamage:true,ram:strong,impactIndex:r.contacts},e);
    w.v*=strong?.965:.62;
    w.vh=min(164,max(77,w.vh+89));
    if(r.contacts===(strong?6:1)){
      w.spent=true;w.vh=264;w.v=strong?316:167;
    }
    global.VfxSystem.spawnBurst(z.x,e.groundY-w.h,'#ffc068',5,true);
    if(r.contacts===1||r.contacts===4){
      e.hitstop=max(e.hitstop,strong?.033:.018);
      e.addShake(strong?3.9:1.85,.092);emit('slam',r);
    }
  }
  function roll(e,t,r,dt){
    const p=e.player,w=r.wheel;
    if(w.fade!=null)return;
    const prev=w.x,d=w.v*dt,fx=global.VfxSystem;
    w.x+=d;w.a+=d/39;
    w.h+=w.vh*dt-540*dt*dt;w.vh-=1080*dt;
    if(w.h<39){
      w.h=39;
      if(w.vh< -110&&w.bounces<3){
        w.vh=-w.vh*.48;
        w.bounces++;
        fx.spawnDust(w.x,e.groundY,Math.sign(w.v)*260,4);
        if(!w.out||w.bounces===1)emit('bounce',r);
      }else w.vh=0;
    }
    if(!w.out){
      const dx=w.x-p.x;
      // Preserve the short anticipation and allow contact at low frame
      // rates. A rider knocked off course before contact can still miss.
      const canMove=!p.shove&&!p.inMech&&p.hp>0&&p.jumpZ<12&&!t.wait;
      if(dx<=63&&p.dashTimer>0&&p.dashDir>0){
        send(e,r,true,true);return;
      }
      if(r.charge){
        const q=r.charge;
        if(!canMove||p.frontKick!==q||dx>147||dx< -9)r.charge=null;
        else if(e.time-q.at>=.083||dx<78){send(e,r,!!r.primed,false);return;}
      }
      if(!r.charge&&canMove&&dx>12&&dx<150&&p.vx>16&&p.facing===1&&p.dashFrom==null&&
         p.x>r.px+.02&&!p.meleeLungeVx){
        p.stepOut=null;p.kickReady=e.time+.67;
        p.frontKick=r.charge={dir:1,x0:p.x,at:e.time,low:true,wheel:true};
        global.EventBus.emit('journey:windup',p);
        if(dx<79){send(e,r,!!r.primed,false);return;}
      }
      if(dx<41||e.time-r.at>5.5){
        w.out=w.spent=true;w.fire=r.miss=e.time;
        w.vh=177;
        if(dx<41&&p.jumpZ<42&&!(p.dashTimer>0)&&!p.inMech){
          const hp=p.hp;
          global.PlayerSystem.damagePlayer(7+Math.floor(e.dayConfig.day*.43),e,w.x+18);
          if(p.hp<hp){
            global.Duel.shove(e,r,-1,69);
            w.v=-205;w.vh=240;
          }
        }
      }
      return;
    }
    // Sweep from the previous position instead of sampling one point. No
    // double damage when a struck body crosses the bouncing rim a second time.
    if(!w.spent){
      let next;
      do{
        next=null;
        for(const z of e.zombies){
          if(z.hp<=0||z._dead||z.isBoss||z.isMiniBoss||z.wire||z.prologueUnkillable||
             z.x<prev-41||z.x>w.x+48||z.jumpZ>w.h+46||w.touched.has(z)||next&&z.x>=next.x)continue;
          next=z;
        }
        if(next)strike(e,r,next);
      }while(next&&!w.spent);
      if(w.x>r.stop+378)w.spent=true;
    }
    if(w.spent)w.v*=Math.exp(-1.78*dt);
    if(w.x>r.limit-76||e.time-w.fire>(w.spent?.99:1.75)||abs(w.v)<35)w.fade=e.time;
  }
  function update(e,t,dt){
    const r=t.wreck;
    if(!e.onRoad||e.player.hp<=0)return;
    if(r.at==null){
      if(mayStart(e,t,r,dt))start(e,t,r);
      return;
    }
    const a=e.time-r.at;
    if(!r.detached){
      const u=min(1,a/r.brake),x=r.x;
      r.x=r.stop+r.run*(1-u)*(.92+.08*(1-u));
      r.angle+=(x-r.x)/39;
      if(u>=1)brake(e,r);
    }
    if(r.wheel){
      rush(e,r,dt);
      roll(e,t,r,dt);
    }
    r.px=e.player.x;
    if(e.player.x-r.stop>max(1290,e.viewWidth*.8))t.wreck=null;
  }
  function hint(e,r,ru){
    if(!r||r.at==null)return;
    if(!r.wheel?.out)return {
      lead:ru?'Колесо':'Loose tyre',alert:true,
      text:r.primed?(ru?'Пни вперёд →':'Kick ahead →'):(ru?'← Шаг назад':'← Step back')
    };
    if(r.power===2&&e.time-r.kick<1.39)
      return {lead:ru?'Сильный удар':'Power kick',text:r.contacts?(ru?'Сбито ':'Struck ')+r.contacts:(ru?'Колесо →':'Tyre →')};
  }
  global.Runaway={eligible,install,update,step,hint};
})(window);
