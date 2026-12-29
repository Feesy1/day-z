// Forward travel only. Build momentum in clear space, keep a planted
// stride through the seam and use the shoulder on the first light attacker.
(function(global){
  'use strict';
  const {min,max}=Math;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function open(e,p,t){
    if(e.shore||p.vault||t.ferry||t.locked||t.wait||p.shove||p.frontKick||p.inMech||p.meleeLungeVx||
       p.dashTimer>0||p.hookPullTimer>0||p.screamerPullTimer>0)return false;
    if(e.atExit)return true;
    if(!e.onRoad||t.site-p.x<202)return false;
    // Keep the approach legible when the player may decide to turn back.
    const crew=t.crew,c=t.circuit,r=t.wreck;
    if(crew&&!crew.saved&&p.x>crew.start-403&&p.x<crew.start+372)return false;
    if(c&&c.fired==null&&p.x>c.at-408&&(!c.live||e.time-c.trip<2.1))return false;
    if(r?.at!=null&&(!r.wheel?.out||e.time-r.kick<.65))return false;
    if(p.x<t.entry+381&&t.delivery&&!t.delivery.issued)return false;
    return true;
  }
  function heavy(z){
    return z.type==='exploder'||z.type==='tank'||z.hasShield&&z.armor>0;
  }
  function speed(e,p,dt,mx,base){
    if(!e.travelling){
      p.runUp=null;
      return base;
    }
    const t=e.journey;
    const run=p.runUp||(p.runUp={power:0,clear:0,x:p.x,hp:p.hp,hit:-10,until:0});
    const step=p.x-run.x;
    run.x=p.x;
    if(run.hp>p.hp)run.until=e.time+.61;
    run.hp=p.hp;
    const straight=mx>0&&p.facing>0&&e.time>=run.until&&open(e,p,t);
    let goal=0;
    run.wind=0;
    if(straight){
      let nearest=Infinity,target;
      for(const z of e.zombies){
        if(z.hp<=0||z._dead)continue;
        const d=z.x-p.x;
        if(d>0&&d<nearest){
          nearest=d;
          target=z;
        }
      }
      const pursuit=nearest>431||run.power>.73&&p.hp>p.maxHp*.32&&
        !heavy(target)&&global.Crowd.canRush(e,target);
      // Do not bank motion by running into a wall, through a dash, or
      // while a UI alert is waiting. The charge is distance, not time.
      run.clear=pursuit?min(448,run.clear+min(max(step,0),dt*470+4)):0;
      goal=smooth((run.clear-125)/279);
      if(t.post.kind==='quiet'&&e.onRoad)goal*=.66;
      if(pursuit&&nearest<189&&run.power>.73){
        run.low=target.type==='hound_z';
        run.wind=1-smooth((nearest-69)/120);
      }
    }else run.clear=0;
    run.power+=max(-dt*4.85,min(dt*2.7,goal-run.power));
    if(run.power<.001)run.power=0;
    if(!straight||!run.power)return base;
    const top=min(427,max(372,base*1.58));
    return base+max(0,top-base)*run.power;
  }
  function check(e,previousX){
    const p=e.player,r=p.runUp;
    if(!r?.wind||p.vx<=0||p.facing<0||p.dashFrom!=null||r.power<.72||p.hp<=0)return;
    const bonus=e.time-r.hit;
    if(bonus<.66)return;
    let first=null,end=p.x+71;
    for(const z of e.zombies){
      if(z._dead||z.hp<=0||z.x<previousX+1||z.x>end)continue;
      end=z.x;first=z;
    }
    if(!first||!global.Crowd.canRush(e,first))return;
    if(heavy(first))return;
    r.hit=e.time;r.until=e.time+.48;r.clear=r.power=r.wind=0;
    const low=first.type==='hound_z';
    r.low=low;
    const x=first.x-13,y=first.y-(low?41:96);
    first.guardStrikePending=first.strikePending=false;
    first.attackAnim=first.lungeWindup=0;
    first.attackTimer=max(.64,first.attackTimer||0);
    first._inMeleeRange=false;
    first.stagger=max(first.stagger||0,.59);
    first.jumpVz=low?232:161;
    first.hitDir=1;
    first.exposedTimer=max(first.exposedTimer||0,.79);
    first._bowling={dir:1,x:first.x,until:e.time+.32,shoulder:true,first:true};
    const force=Math.round(75*(e.dayConfig.hpScale||1));
    global.CombatSystem.damageZombie(first,force,946,1,true,{fixedDamage:true,boot:true,shoulder:true,_hitY:y},e);
    global.VfxSystem.spawnBurst(x,y,'#ffe192',7,true);
    global.VfxSystem.spawnDust(p.x+14,p.y,-185,7);
    e.addShake(4.4,.118);
    e.hitstop=max(e.hitstop,.052);
    e.cameraImpulse=max(-297,(e.cameraImpulse||0)-139);
    global.EventBus.emit('journey:shoulder',{x,y,low});
  }
  global.RunUp={speed,check};
})(window);
