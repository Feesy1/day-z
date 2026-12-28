// The return trip inherits the cargo's properties. Two close kills trigger
// one effect. Only movement, facing and the normal attack are needed.
(function(global){
  'use strict';
  const kinds={5:'coolant',10:'arc',13:'plasma',20:'strike',22:'tungsten',25:'tesla'};
  const names={
    coolant:['Ледяной след','Ice trail'], arc:['Разряд','Chain arc'],
    plasma:['Плазма','Plasma'], strike:['Авиаудар','Airstrike'],
    tungsten:['Залп дрона','Drone fire'], tesla:['Трос Теслы','Tesla cable']
  };
  function title(kind,lang){return names[kind]?.[lang==='ru'?0:1]||'';}
  const colours={coolant:'#a1ecff',arc:'#72fce3',plasma:'#eda6ff',strike:'#93d2ff',tungsten:'#ffe390',tesla:'#74ffdc'};
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const live=z=>z && !z._dead && !z.isBoss && z.hp>0;
  const foot=(e,z)=>z.y-(z.jumpZ||0)-e.groundY;
  const center=(e,z)=>foot(e,z)-Math.min(79,z.height*.51);
  const frost=Object.freeze({fixedDamage:true});
  const plasma=Object.freeze({fixedDamage:true,isPlasma:true});
  const electric=Object.freeze({fixedDamage:true,isTesla:true,shockSlow:.54});
  const kinetic=Object.freeze({fixedDamage:true,isSniper:true});
  const blast=Object.freeze({fixedDamage:true,isExplosive:true,isSubmunition:true});
  function hit(e,field,z,dmg,force,dir,round,stagger){
    if(!live(z))return;
    field.hits++;
    const amount=Math.max(1,Math.round(dmg*(z.isMiniBoss?.41:1)*e.dayConfig.hpScale));
    global.CombatSystem.damageZombie(z,amount,force,dir,true,round,e);
    if(live(z)&&!z.isMiniBoss)z.stagger=Math.max(z.stagger||0,stagger);
  }
  function socket(e,d){
    const p=e.player;
    return {x:p.x+(d.socket?.x??-34*p.facing),y:p.y+(d.socket?.y??-77)};
  }
  function begin(e,d){
    const kind=kinds[e.dayConfig.day]||'arc',p=e.player;
    const dir=Math.sign(d.to-p.x)||p.facing;
    const f=d.field={kind,dir,x:p.x,start:e.time,step:0,hits:0,seen:new Set()};
    d.armed=false;d.spent=true;d.pulseAt=e.time;
    const pos=socket(e,d);
    global.VfxSystem.spawnRing(pos.x,pos.y,88,colours[kind]);
    global.EventBus.emit('bio:pulse',{x:pos.x,y:pos.y,kind,dir});
    if(kind==='coolant')f.pads=[
      {x:clamp(p.x-dir*193,(e.worldLeft||0)+62,e.worldWidth-62),at:e.time+.13,r:122},
      {x:clamp(p.x+dir*239,(e.worldLeft||0)+62,e.worldWidth-62),at:e.time+.18,r:135},
      {x:p.x,at:e.time,r:161}
    ];
    if(kind==='plasma'){
      f.reach=Math.min(1050,Math.abs(d.to-p.x)+80);
      f.front=p.x;
    }
    if(kind==='strike'){
      // Keep every blast on the playable street, including short end legs.
      const reach=Math.min(620,Math.abs((dir<0?(e.worldLeft||0)+66:e.worldWidth-66)-p.x));
      f.marks=[.21,.6,1].map((s,i)=>({x:p.x+dir*reach*s,at:f.start+.76+i*.17}));
    }
    if(kind==='tesla'){
      f.anchor=clamp(p.x-dir*56,(e.worldLeft||0)+48,e.worldWidth-48);
      f.charged=new Map();
    }
  }

  function spreadIce(e,f,t,carried){
    const pads=f.pads;
    const p=e.player;
    let x=pads[pads.length-1].x;
    while(carried&&t<=2.1&&pads.length<10&&Math.abs(p.x-x)>=137){
      x+=Math.sign(p.x-x)*137;
      pads.push({x,at:e.time,r:92});
    }
    for(let i=pads.length-1;i>=0;i--)if(e.time-pads[i].at>1.63)pads.splice(i,1);
    if(!pads.length)return false;

    for(const z of e.zombies.slice()){
      if(!live(z)||f.seen.has(z)||foot(e,z)<-39)continue;
      if(!pads.some(a=>e.time>=a.at && Math.abs(a.x-z.x)<=a.r*clamp((e.time-a.at+.04)*6,.23,1)))continue;
      f.seen.add(z);
      z.freezeTimer=Math.max(z.freezeTimer||0,z.isMiniBoss?.66:1.75);
      global.VfxSystem.spawnBurst(z.x,z.y-27,'#abf7ff',6,true);
      hit(e,f,z,52,124,z.x>=p.x?1:-1,frost,.5);
    }
    return true;
  }
  function chain(e,d,f,t){
    const p=e.player;
    const targets=e.zombies.filter(z=>live(z)&&Math.abs(z.x-p.x)<463);
    if(!targets.length)return t<.84;
    const cost=z=>Math.abs(z.x-p.x)+(f.dir*(z.x-p.x)<0?270:0);
    targets.sort((a,b)=>cost(a)-cost(b));
    let {x,y}=socket(e,d);
    for(const z of targets.slice(0,3)){
      if(!live(z))continue;
      const ex=z.x,ey=e.groundY+center(e,z);
      global.VfxSystem.spawnLightning([{x,y},{x:(x*3+ex)*.25,y:y-26},{x:(x+ex*2)/3,y:ey+23},{x:ex,y:ey}],.21);
      hit(e,f,z,109,305,ex>=p.x?1:-1,electric,.39);
      x=ex;y=ey;
    }
    return false;
  }

  const waveX=(f,t)=>f.x+f.dir*Math.min(f.reach,Math.max(0,t)*1060);
  // Compare the projectile's whole step with the travelling wall before
  // its normal player, spit splash or lane impact can resolve.
  function intercept(e,f,ep,dt){
    if(ep.returned||ep.vanished||ep.delay>0||ep.y<e.groundY-199||ep.y>e.groundY+9)return false;
    const vx=ep.isSpit?(ep.justFired?0:(ep.targetX-ep.ox)/ep.duration):ep.vx||0;
    const a=ep.x-f.front, b=ep.x+vx*dt-waveX(f,e.time-f.start);
    if(Math.min(a,b)>32||Math.max(a,b)<-32)return false;
    const x=ep.x+vx*dt*clamp(a/(a-b||1),0,1);
    global.VfxSystem.spawnBurst(x,ep.y,'#f1aeff',5,true);
    global.VfxSystem.spawnRing(x,ep.y,30,'#dc9eff');
    f.blocked=(f.blocked||0)+1;
    return true;
  }
  function wave(e,f,t){
    const old=f.front;
    f.front=waveX(f,t);
    for(const z of e.zombies.slice()){
      if(!live(z)||f.seen.has(z)||foot(e,z)<-199)continue;
      const r=28+z.width*.28;
      if(z.x<Math.min(old,f.front)-r||z.x>Math.max(old,f.front)+r)continue;
      f.seen.add(z);
      hit(e,f,z,112,358,f.dir,plasma,.32);
    }
    return t*1060<f.reach;
  }
  function air(e,f){
    while(f.step<3&&e.time+1e-8>=f.marks[f.step].at){
      const m=f.marks[f.step++];
      global.CombatSystem.triggerExplosion(m.x,e.groundY-18,125,Math.round(141*e.dayConfig.hpScale),
        false,'#ffb971',blast,e);
    }
    return f.step<3;
  }

  // This is the same origin as the gimbal on the flying drone. The
  // rendezvous stays fixed while Alex decides how to line up the targets.
  function sortie(e,d){
    const f=d.field;
    if(f?.kind!=='tungsten')return 0;
    const distance=Math.max(0,(d.to-e.player.x)*f.dir-325);
    const age=e.time-f.start;
    const u=f.withdraw==null?clamp(age/.48,0,1):clamp(1-(age-f.withdraw)/.61,0,1);
    return -f.dir*distance*u*u*(3-2*u);
  }
  function turret(e,d){
    const t=e.time;
    return {x:global.Extraction.position(d,t)+sortie(e,d)+5*Math.cos(t*1.73),
      y:14-Math.min(251,e.groundY*.56)-4*Math.sin(t*3.2)};
  }
  function cover(e,d,f,t){
    if(f.shot&&e.time-f.shot.at>.15)f.shot=null;
    if(f.step===3||t>2.1){
      f.aim=null;
      if(f.shot)return true;
      if(f.withdraw==null)f.withdraw=t;
      return t-f.withdraw<.61;
    }
    if(t<.32||f.next>e.time)return true;
    const p=e.player;
    let target=f.aim;
    if(!live(target)){
      let best=Infinity;
      for(const z of e.zombies){
        const ahead=(z.x-p.x)*f.dir;
        if(!live(z)||ahead < -186||ahead>592)continue;
        const cost=Math.abs(ahead)+(ahead<0?210:0)-(z.armor>0?100:0);
        if(cost<best){best=cost;target=z;}
      }
      f.aim=live(target)?target:null;
      f.lock=e.time;
      return true;
    }
    if(e.time-f.lock<.13)return true;
    const a=turret(e,d),b={x:target.x,y:center(e,target)};
    const span=b.x-a.x,dir=Math.sign(span)||-f.dir;
    const shot=f.shot={a,b,at:e.time};
    f.step++;f.aim=null;f.next=e.time+.174;
    global.EventBus.emit('bio:cover',{x:b.x});
    const line=[target];
    // Up to one additional hit, only when another body actually crosses
    // the descending ray within the player's part of the street.
    if(Math.abs(span)>5){
      let extra=null;
      for(const z of e.zombies){
        if(!live(z)||z===target||Math.abs(z.x-p.x)>640)continue;
        const u=(z.x-a.x)/span,y=a.y+(b.y-a.y)*u;
        if(u<=0||u>=1||Math.abs(y-center(e,z))>z.height*.41)continue;
        if(!extra||Math.abs(z.x-b.x)<Math.abs(extra.x-b.x))extra=z;
      }
      if(extra)line.unshift(extra);
    }
    for(const z of line){
      if(!live(z))continue;
      const stop=z.hasShield&&z.armor>0&&z.facing!==dir;
      if(stop)shot.b={x:z.x,y:center(e,z)};
      hit(e,f,z,119,255,dir,kinetic,.18);
      if(stop)break;
    }
    return true;
  }

  function cable(e,d,f,t){
    if(t>2.1)return false;
    const p=e.player;
    if(t+.0001<f.step*.205)return true;
    f.step++;
    for(const z of e.zombies.slice()){
      if(!live(z)||z.x<Math.min(p.x,f.anchor)-86||z.x>Math.max(p.x,f.anchor)+86||foot(e,z)<-94)continue;
      const last=f.charged.get(z);
      if(last&&(last.count===2||f.step-last.at<2))continue;
      f.charged.set(z,{at:f.step,count:last?2:1});
      const x=z.x,y=e.groundY+center(e,z);
      global.VfxSystem.spawnLightning([{x:x-16,y:e.groundY-18},{x:x+12,y:y+22},{x,y}],.13);
      hit(e,f,z,76,178,Math.sign(z.x-p.x)||-f.dir,electric,.27);
    }
    return true;
  }
  function update(e,props){
    const d=props.drone,carried=props.carryingBioCase;
    if(carried&&d.armed)begin(e,d);
    const f=d.field;
    if(!f)return;
    const t=e.time-f.start;
    const keep=f.kind==='coolant'?spreadIce(e,f,t,carried):
      f.kind==='strike'?air(e,f):f.kind==='plasma'?wave(e,f,t):
      carried&&(f.kind==='tungsten'?cover(e,d,f,t):f.kind==='tesla'?cable(e,d,f,t):chain(e,d,f,t));
    if(!keep)d.field=null;
  }
  global.CaseEffect={update,intercept,turret,sortie,socket,kinds,colours,title};
})(window);
