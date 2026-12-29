// Terminal fight. The cables cut in the previous district feed a bank of
// floor contacts. Back across a live contact to shunt a pulse into Z-0.
(function(global){
  'use strict';
  function install(e){
    const t=e.journey;
    if(t.post.id!=='d30_m1')return;
    const feeds=global.Roots.armorLoss(global.SaveManager)/20;
    const panels=[],center=t.approach?.goal??t.site;
    for(let i=-6;i<=6;i++){
      const x=center+411*i;
      if(x>135&&x<e.worldWidth-135)panels.push({x,lit:-10});
    }
    // Put drums between contacts. The live plate and the approach to it
    // must remain visible even if the player leaves the fuel untouched.
    const free=[];
    for(let i=-Math.floor(center/411)-1;i<=(e.worldWidth-center)/411;i++){
      const x=center+411*(i+.5);
      if(x>131&&x<e.worldWidth-131&&Math.abs(x-(t.approach?.x??-2048))>=316)free.push(x);
    }
    for(const drum of e.barrels){
      if(!free.length)break;
      free.sort((a,b)=>Math.abs(a-drum.x)-Math.abs(b-drum.x));
      drum.x=free.shift();
    }
    t.grid={panels,feeds,active:null,last:null,nextAt:0,spent:0};
  }
  function arm(e,g,z){
    const px=e.player.x,back=Math.sign(px-z.x)||-1;
    let score=Infinity;
    for(const n of g.panels){
      const offset=n.x-px,dist=Math.abs(offset);
      if(dist<174||n===g.last)continue;
      const d=Math.abs(dist-339)+(offset*back<0?455:0);
      if(d<score){g.active=n;score=d;}
    }
    if(!g.active)return;
    const n=g.active;
    n.lit=e.time;
    global.EventBus.emit('journey:relay',n);
  }
  function discharge(e,g,z,n){
    const fx=global.VfxSystem, y=e.groundY,side=Math.sign(z.x-n.x)||1;
    // A held charge survives an airborne boss, never a completed pulse.
    n.pending=null;
    n.spent=e.time;
    g.last=n;
    g.active=null;
    g.spent++;
    g.nextAt=e.time+9.75-.63*g.feeds;
    const h=y-Math.min(z.height*.48,189);
    fx.spawnBurst(n.x,y-13,'#ffe58f',12,true);
    const line=[{x:n.x,y:y-26},{x:n.x+31*side,y:y-109}];
    const parts=Math.max(6,Math.ceil(Math.abs(z.x-n.x)/31));
    for(let i=1;i<parts;i++){
      const u=i/parts;
      line.push({x:n.x+31*side+(z.x-n.x-31*side)*u+Math.sin(i*9.17)*9,
        y:y-109+(h-y+109)*u+Math.sin(i*5.45)*17+Math.sin(i*2.7)*11-Math.sin(u*Math.PI)*67});
    }
    line.push({x:z.x,y:h});
    fx.spawnLightning(line,.24);
    global.EventBus.emit('journey:power',{x:n.x,grid:true});
    // A close escort is thrown clear of the wire. Hits come from a single
    // discharge even when a dash crosses a contact within one simulation step.
    for(const foe of [...e.zombies]){
      if(foe.isBoss||foe._dead||foe.hp<=0||foe.jumpZ>125)continue;
      if((foe.x-n.x)*side< -135||(foe.x-z.x)*side>87)continue;
      foe.stagger=Math.max(.54,foe.stagger||0);
      global.CombatSystem.damageZombie(foe,Math.round(foe.maxHp*.87),357,side,true,{isTesla:true},e);
    }
    global.PropsSystem.shieldTimer=Math.max(global.PropsSystem.shieldTimer,2.1);
    global.CombatSystem.damageZombie(z,Math.round(z.maxHp*(.085+.005*g.feeds)),0,side,true,
      {returned:true,isTesla:true,fixedDamage:true},e);
  }
  function tick(e,t){
    const g=t.grid,b=e.getActiveBoss();
    if(!b?.duel||b.entrance||b.hp<=0||b._dead||e._finish)return;
    const span=Math.abs(e.player.x-b.x);
    if(!g.active && e.time>=g.nextAt && span<Math.min(549,e.viewWidth*.46) &&
       b.x>e.cameraX && b.x<e.cameraX+e.viewWidth)arm(e,g,b);
    const n=g.active;
    if(!n)return;
    const p=e.player;
    if(!n.pending && n.x>=Math.min(t.lastX,p.x)-56 && n.x<=Math.max(t.lastX,p.x)+56){
      n.pending=e.time;
      global.VfxSystem.spawnBurst(n.x,e.groundY-21,'#89fcea',8,true);
    }
    // A jumping boss must touch down before the current can reach him.
    if(n.pending && global.Duel.vulnerable(e,b,'bus'))discharge(e,g,b,n);
  }
  global.ReactorGrid={install,tick};
})(window);