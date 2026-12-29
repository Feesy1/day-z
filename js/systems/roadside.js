// Roadside encounters live on the wheels of the escort. Their order is
// fixed by distance, so a saved kilometre post needs no live bodies or rope.
(function(global){
  'use strict';
  const {min,max,round,abs,sin,PI,sqrt}=Math;
  const plans={
    3:  [[1170,'medic',1742]],
    12: [[1660,'push',136]],
    16: [[3080,'signal',3654]],
    23: [[1390,'push',158],[3340,'harbour',3900]],
    27: [[1630,'cell',1070],[4010,'push',183]]
  };
  const emit=(k,a)=>global.EventBus.emit('convoy:'+k,a);
  const clamp=k=>min(1,max(0,k));
  const tail=285,door=-12;
  function install(e){
    const v=e.convoyVan;
    if(!v||!e.journey)return;
    const day=e.dayConfig.day,plan=plans[day];
    if(!plan)return;
    // Clear the ramp lane. A burned-out police car would otherwise
    // cover the cable as Alex crosses back in front of the ambulance.
    if(day===3||day===23)for(const h of e.streetHazards){
      if(h.fromArch)continue;
      if(day===3){
        if(h.kind==='alarm_car')h.x=2708;
        if(h.kind==='fuel_tank')h.x=2293;
        if(h.kind==='rail')h.x=1420;
      }else if(h.kind==='fuel_tank'&&h.x>3600)h.x=4350;
    }
    let n=0;
    while(n<plan.length&&v.x>plan[n][0])n++;
    v.aid={plan,n,done:n,spot:null,loaded:!!(n&&plan[n-1][1]!=='push')};
  }
  function call(e,v,line){
    const [stop,kind,target]=line;
    const a=v.job={stop,kind,target,at:e.time,press:0,hits:0,phase:'seek',
      dir:kind==='cell'?-1:1,far:false,braked:false};
    if(kind!=='push'){
      const falling=kind==='cell';
      a.cart={x:falling?v.x-123:target,origin:v.x-123,dx:0,lift:falling?182:0,spin:0,
        medic:kind==='medic',i:kind==='harbour'?2:0,walk:0,wheels:0};
      a.fall=falling?0:1;
    }
    emit('brake',a);
  }
  // Opponents clamber up from under the road deck. The nearest one has a
  // full get-up animation before it can hit either Alex or the van.
  function rise(e,x,type){
    if(e.zombies.length>=18||x<90||x>=e.worldWidth-60)return;
    const z=global.EnemySystem.spawnZombieAt(x,type,e.dayConfig.hpScale,e);
    z.riseTimer=.55;z.attackTimer=1;z._skillCd=1.6;
    global.VfxSystem.spawnDust(x,e.groundY,0,4);
  }
  function flank(e,v,a){
    const day=e.dayConfig.day;
    if(a.kind==='push'){
      rise(e,v.x+311,day===12?'walker':'riot');
      rise(e,v.x+413,day===27?'tank':'walker');
      rise(e,v.x+529,'runner');
      if(day>12)rise(e,v.x-591,day===27?'hound_z':'runner');
    }else{
      const k=a.dir;
      rise(e,v.x+k*206,day===3?'walker':day===23?'riot':'runner');
      rise(e,v.x-k*344,day<16?'walker':'runner');
      if(day>=16)rise(e,v.x+k*329,day===27?'riot':'walker');
      if(day>=23)rise(e,a.target+k*257,'hound_z');
    }
  }
  function roll(e,a,old){
    const c=a.cart;
    for(const z of e.zombies){
      if(z._dead||z.hp<=0||z.isBoss||z.ride||z.roller===a||z.jumpZ>56)continue;
      if(z.x>max(old,c.x)+61||z.x<min(old,c.x)-61)continue;
      z.roller=a;
      const heavy=z.type==='tank'||z.type==='riot'||z.isMiniBoss;
      const speed=abs(c.dx);
      const blast=speed>350;
      const amount=round((blast?159:83)*(heavy?.66:1)*e.dayConfig.hpScale);
      const dir=-a.dir;
      const kick=(blast?580:425)*(heavy?.55:1);
      z.riseTimer=0;
      z.stagger=max(z.stagger||0,heavy?.24:.42);
      global.VfxSystem.addHitStar(z.x,z.y-48,false);
      global.CombatSystem.damageZombie(z,amount,kick,dir,blast,
        {ram:true,fixedDamage:true,isDomino:true,_hitY:z.y-41},e);
      a.hits++;
      if(!a.bump||e.time-a.bump>.1){
        a.bump=e.time;
        e.addShake(blast?4.7:2.7,.1);
        emit('roll',a);
      }
    }
  }
  function latch(e,v,a){
    a.phase='haul';a.hook=e.time;a.taut=0;
    const c=a.cart;
    global.VfxSystem.spawnBurst(c.x-a.dir*63,e.groundY-39,'#ffec9f',5,true);
    emit('hook',a);
    flank(e,v,a);
  }
  function tow(e,v,a,dt){
    const p=e.player,c=a.cart;
    const k=a.dir;
    const lead=(c.x-p.x)*k;
    const old=c.x;
    const dock=v.x+door;
    if(!a.reel && p.dashFrom!=null && p.dashDir===-k && (c.x-dock)*k>133){
      // A backward dash passes the tension on to the powered winch.
      // It pulls the chair past Alex while his hands stay on the gun.
      a.reel=e.time;
      a.initial=c.x;
      a.span=abs(c.x-dock);
      a.duration=.21+a.span/1280;
      p.tow=0;p.towRelease=e.time;
      emit('reel',a);
    }
    // The rope can slacken. Pull it taut to roll the load. Integrate in
    // short substeps, including the last frame of a dash on a slow phone.
    let left=dt;
    if(a.reel){
      const u=clamp((e.time-a.reel)/a.duration);
      const q=u*u*(3-2*u);
      c.x=a.initial+(dock-a.initial)*q;
      c.dx=(c.x-old)/dt;
    }else while(left>1e-6){
      const step=min(left,1/120),dist=(c.x-p.x)*k;
      const pull=max(0,dist-98);
      const speed=max(0,-k*c.dx);
      const next=min(954,max(0,speed+(258*pull-(pull>0?16:9)*speed)*step));
      c.dx=-k*next;
      c.x-=k*max(next*step,dist-184,0);
      left-=step;
    }
    c.walk+=abs(old-c.x);
    c.wheels+=(c.x-old)/10;
    c.lift=abs(c.dx)*.0035*abs(sin(c.wheels*.6));
    a.taut=clamp((lead-82)/51);
    if(!a.reel)p.tow=k*(.12+.78*a.taut);
    if(abs(c.dx)>118)roll(e,a,old);
    if(k*(c.x-dock)<76){
      if(p.tow){p.tow=0;p.towRelease=e.time;}
      a.phase='board';a.board=e.time;
      c.start=c.x;c.spin=0;
      emit('catch',a);
    }
  }
  function launch(e,v,a){
    v.job=null;
    v.aid.done=v.aid.n;
    a.exit=e.time;
    v.aid.spot=a;
    v.curSpeed=max(v.curSpeed,114);
    v.charge=0;v.armTime=0;v.reset=0;
    v.rush=2.13;
    v.rushId++;v.hits=0;
    v.pitch=-.024;
    const p=e.player;
    if(a.kind!=='push'){
      v.aid.loaded=true;
      global.VfxSystem.spawnRing(v.x+door,e.groundY-95,90,'#a4ffe2');
      if(a.kind==='medic'){
        const heal=min(p.maxHp-p.hp,round(p.maxHp*.25));
        p.hp+=heal;
        global.PropsSystem.shieldTimer=max(global.PropsSystem.shieldTimer||0,3.8);
      }else if(a.kind==='harbour'){
        global.PropsSystem.dmgBoostTimer=max(global.PropsSystem.dmgBoostTimer||0,6);
      }else if(a.kind==='signal'){
        v.aid.beam=e.time+6.4;
        e.blackoutTimer=min(e.blackoutTimer,.43);e.blackoutFlickerTimer=0;
      }else if(a.kind==='cell'){
        for(const z of e.zombies){
          if(!z._dead&&z.hp>0&&!z.isBoss&&abs(z.x-v.x)<613){
            z.freezeTimer=max(z.freezeTimer||0,z.isMiniBoss?.78:2.5);
            global.VfxSystem.spawnBurst(z.x,z.y-64,'#85e2ff',4,true);
          }
        }
      }
      emit('load',a);
    }else{
      global.VfxSystem.spawnDust(v.x-172,e.groundY,-367,13);
      global.VfxSystem.spawnBurst(v.x+114,e.groundY-12,'#ffc251',9,true);
      emit('snap',a);
    }
    emit('throttle',v);
    e.addShake(a.kind==='push'?5.8:3.1,.12);
  }
  function update(e,v,dt){
    const d=v.aid,p=e.player;
    if(d.spot&&e.time-d.spot.exit>2)d.spot=null;
    const lead=d.plan[d.n];
    if(!v.job && lead && v.x>=lead[0]-214){
      d.n++;call(e,v,lead);
    }
    const a=v.job;
    if(!a)return;
    if(a.kind==='push'){
      if(v.x>=a.stop-.5){
        if(!a.braked){
          a.braked=true;a.brake=e.time;
          global.VfxSystem.spawnBurst(v.x+136,e.groundY-19,'#ffb43c',7,true);
          emit('seize',a);
          e.addShake(3,.1);
        }
        if(!a.far&&p.x<=v.x-tail+.001){
          a.far=true;a.turn=e.time;
          if(!a.armed){a.armed=true;emit('hook',a);flank(e,v,a);}
        }
        if(a.far&&p.x>v.x-tail+.001&&a.press===0)a.far=false;
        if(v.x>=a.stop+a.target-.001)launch(e,v,a);
      }
      return;
    }
    const c=a.cart;
    if(a.fall<1){
      a.fall=min(1,(e.time-a.at)/.86);
      const k=a.fall;
      c.x=c.origin+(a.target-c.origin)*k;
      c.spin=-.53*sin(PI*k);
      c.lift=182*(1-k*k)+92*sin(PI*k);
      c.wheels=-13*k;
      if(k>=1){
        global.VfxSystem.spawnDust(c.x,e.groundY,-98,8);
        emit('pull',a);
      }
    }
    if(a.phase==='seek'){
      if(a.fall===1&&abs(p.x-c.x)<85)latch(e,v,a);
    }else if(a.phase==='haul'){
      tow(e,v,a,dt);
    }else if(a.phase==='board'){
      const t=clamp((e.time-a.board)/.64),k=t*t*(3-2*t);
      c.lift=84*k+19*sin(PI*k);
      c.x=c.start+(v.x+door-c.start)*k;
      c.u=k;
      if(t>=1)launch(e,v,a);
    }
  }
  function move(e,v,a,old,dt,mx,forced){
    const p=e.player;
    if(a.kind==='push'){
      a.press=0;
      const x=v.x-tail;
      if(!forced&&a.braked&&a.far&&mx>0&&old<=x+.001&&p.x>=x&&p.x>old){
        if(a.touch==null){a.touch=e.time;emit('push',a);}
        if(p.dashFrom!=null||p.dashTimer>0)a.boost=e.time;
        const boost=e.time-a.boost<.265;
        const speed=boost?551:116;
        a.press=min(speed,(a.stop+a.target-v.x)/dt);
        p.x=x+a.press*dt;
        p.vx=a.press;
        p.pressure=1;
        p.cartGrip={x:p.x+48,y:-94,weight:1,at:e.time};
        if(e.time-(a.dust??-1)>.078){
          a.dust=e.time;
          global.VfxSystem.spawnDust(x-11,e.groundY,-143,2);
        }
      }
    }else if(!forced && a.phase!=='board'){
      const k=a.dir;
      const limit=a.target+k*62;
      // Do not miss the handle on a dash. The waist loop is automatic.
      if((p.x-limit)*k>0 && k*(p.x-old)>0 && (old-limit)*k<=0)p.x=limit;
    }
  }
  function speed(v,dt){
    const a=v.job;
    const room=a.stop-v.x;
    if(room<=.001)return max(0,a.press);
    const safe=sqrt(2*264*room);
    return min(room/dt,safe,max(103,v.curSpeed-264*dt));
  }
  function goal(v){
    const a=v.job;
    if(!a)return v.x+83;
    if(a.kind==='push')return v.x-tail+(a.far?187:-47);
    if(a.phase==='seek')return a.target;
    return v.x+door-a.dir*164;
  }
  function hint(e,v,ru){
    const a=v.job;
    if(!a)return '';
    if(a.reel&&a.phase==='haul')return ru?'Лебёдка':'Winch';
    if(a.phase==='board'){
      if(a.kind==='cell')return ru?'Груз на борту':'Cargo secure';
      return ru?'В машине':'On board';
    }
    let text;
    if(a.kind==='push'){
      if(a.far)text=ru?'Толкай':'Push';
      else text=ru?'За фургон':'Get behind';
    }else if(a.phase==='haul'){
      text=ru?'К дверце':'To the door';
      if(e.player.dashCdTimer<=0)text=ru?'Рывок к двери':'Dash to door';
    }else if(a.kind==='cell')text=ru?'К грузу':'To cargo';
    else if(a.kind==='medic')text=ru?'К медику':'To medic';
    else text=ru?'К раненому':'Wounded';
    const left=goal(v)<e.player.x;
    return (left?'← ':'')+text+(left?'':' →');
  }
  global.Roadside={install,move,update,speed,goal,hint};
})(window);
