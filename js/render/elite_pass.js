// An elite has one nameplate. Its text changes with the attack, so a
// separate floating callout never hides the target's health or wind-up.
(function(global){
  'use strict';
  const labels={
    executioner:['Палач','Executioner'],plague_doc:['Хирург','Surgeon'],commando_z:['Штурмовик','Commando'],
    rev:['Рывок пилой','Saw rush'],rush:['Рывок пилой','Saw rush'],jam:['Заклинило ×2','Jammed ×2'],
    overload:['Пробой ×1,5','Breach ×1.5'],brew:['Ядовитый залп','Toxic volley'],
    anchor:['Бей по якорю','Hit the anchor'],haul:['На цепи','Chain rush'],
    serum:['Разбей колбу','Break the vial'],beacon:['Бей по маяку','Hit the beacon'],
    cable:['Батарея','Power cell'],other:['Ответный огонь','Mortar returned'],
    attack:['Огонь','Fire'],aim:['Миномёт','Mortar'],backflip:['Вспышка','Flash'],smoke_hop:['Дым','Smoke'],raise:['Подъём','Raise dead']
  };
  function primary(e){
    let target=null;
    for(const z of e.zombies){
      if(z.isHuntTarget&&!z._dead&&(!target||Math.abs(z.x-e.player.x)<Math.abs(target.x-e.player.x)))target=z;
    }
    return target;
  }
  // The head of a tall officer reaches the weapon slots on a phone.
  // Reserve the existing objective plaque for the primary target. Point
  // at the actual weak point even when it lands behind the player.
  function hud(e,z,ru){
    const t=e.time;
    const lang=ru?0:1;
    const hp=Math.max(0,Math.ceil(100*z.hp/z.maxHp));
    const who=labels[z.type][lang]+' · '+(e.elitesKilled||0)+'/'+e.dayConfig.target;
    let aim=z.x,tone='ready',key=z.eliteState||'attack',q=0;
    const a=z.ambush;
    const device=global.CombatSystem.devices.find(d=>d.owner===z&&d.phase!=='spent'&&d.phase!=='redirect');
    if(device){
      const d=device;
      aim=d.tx;
      key=d.kind;tone='danger';
      q=d.phase==='pull'?1:1-(d.until-t)/(d.fuse+d.duration);
    }else if(a?.stage==='wind'){
      key=a.kind;tone='danger';aim=a.player-a.dir*a.row[0];
    }else if(z.sawStuckTimer>0){
      key='jam';tone='break';q=z.sawStuckTimer/1.8;
    }else if(a?.kind==='beacon'&&t-a.device?.broken<1.17){
      key='other';tone='break';q=1-(t-a.device.broken)/1.17;
    }else if(z.eliteState){
      tone='danger';
      q=1-z.eliteTimer/(z.eliteState==='aim'?global.CombatSystem.mortarAimTime:.63);
    }else if(z.overloadUntil>t){
      key='overload';tone='break';q=(z.overloadUntil-t)/1.65;
    }else if(z.cell){
      key='cable';aim=z.cell.x;q=z.charge/z.capacity;
    }else if(z.armor>0)q=z.armor/z.maxArmor;
    const label=key==='cable'&&e.journey?.raid&&e.dayConfig.day===4
      ? (ru?'Бей батарею':'Hit cell') : (labels[key]||labels.attack)[lang];
    const action=aim<e.player.x?'‹ '+label:label+' ›';
    return {action,tone,who,pct:hp,progress:Math.round(Math.max(0,Math.min(1,q||0))*100)};
  }
  function badge(ctx,eng,z,h){
    if(eng.dayConfig?.type==='hunt_elites'&&z===primary(eng))return;
    const t=eng.time;
    const device=z.ambush?.device;
    const warning=z.sawStuckTimer>0?'jam':z.eliteState||
      (device&&['toss','armed'].includes(device.phase)?device.kind:z.overloadUntil>t?'overload':'');
    const key=labels[warning] || labels[z.type];
    const label=key?.[global.I18n.getLang()==='ru' ? 0 : 1] || z.type;
    const c=warning==='jam'||warning==='overload' ? '#95ffef' : warning ? '#ffc06a' : z.isHuntTarget ? '#ffd4dd' : '#fff3ce';
    const armor=z.armor>0 && z.maxArmor>0;
    const sx=z.x-eng.cameraX, width=eng.viewWidth;
    if (sx<0 || sx>width) return;
    const w=148,x=eng.cameraX+Math.min(width-84,Math.max(84,sx));
    const y=z.y-h-(z.jumpZ||0)-21;
    const compact=eng.touchLayout || global.innerHeight<=470;
    const edge=sx<width*.23+74 || sx>width*.77-74;
    const top=armor ? -6 : 0;
    const safeTop=eng.viewHeight*(compact ? (edge ? .21 : .17) : .138);
    const show=y+top-26>=safeTop;
    // If the head is behind the HUD, dock a short health strip by
    // the outer shoulder. The top rail still belongs to the buttons.
    if(safeTop>y+18&&!show){
      const half=36;
      const dir=sx>width*.5?-1:1;
      const dx=Math.max(94,h*.43+half);
      const ax=z.x+dir*dx-half,ay=Math.max(safeTop+6,z.y-h*.78-(z.jumpZ||0));
      const r=global.GameRenderer;
      if(r._labelTop(ax-1,ay-1,2*half+2,11,safeTop,true)===null)return;
      r._reserveLabel(ax-1,ay-1,2*half+2,11);
      ctx.save();
      ctx.fillStyle='#0c1522';ctx.fillRect(ax-2,ay-2,2*half+4,11);
      ctx.fillStyle='#ff6146';ctx.fillRect(ax,ay+2,2*half*Math.max(0,z.hp/z.maxHp),5);
      if(armor||z.cell){
        ctx.fillStyle='#77ebff';
        ctx.fillRect(ax,ay-1,2*half*(z.cell?z.charge/z.capacity:z.armor/z.maxArmor),2);
      }
      ctx.restore();
      return;
    }
    const r=global.GameRenderer;
    const rise=(show?25:1)-top;
    const by=r._labelTop(x-w/2-2,(show?y:Math.max(y,safeTop))-rise,w+4,rise+12,safeTop+top-2);
    if(by===null)return;
    r._reserveLabel(x-w/2-2,by,w+4,rise+12);
    ctx.save();ctx.translate(x,by+rise);
    ctx.fillStyle='rgba(8,13,22,.95)';
    ctx.fillRect(-w/2-2,top-(show?25:1),w+4,(show?37:13)-top);
    if (show) {
      ctx.font='900 16px "Segoe UI",system-ui,sans-serif';
      ctx.textAlign='center';
      ctx.fillStyle=c;
      ctx.fillText(label,z.isHuntTarget?8:0,top-6,z.isHuntTarget ? w-25 : w-8);
      if (z.isHuntTarget) {
        ctx.save();ctx.translate(11-w/2,top-12);ctx.rotate(Math.PI/4);
        ctx.strokeStyle=z.cell?'#52e6ff':c;ctx.lineWidth=2;ctx.strokeRect(-4,-4,8,8);
        ctx.restore();
      }
    }
    ctx.fillStyle='#451628';ctx.fillRect(-w/2,1,w,8);
    ctx.fillStyle=z.isHuntTarget?'#f64060':'#f97316';
    ctx.fillRect(-w/2,1,w*Math.max(0,z.hp/z.maxHp),8);
    if (armor){
      ctx.fillStyle='#577bac';ctx.fillRect(-w/2,-5,w*z.armor/z.maxArmor,4);
    }
    if (z.cell || z.overloadUntil>t || z.sawStuckTimer>0){
      const frac=z.cell ? z.charge/z.capacity : z.sawStuckTimer>0 ? z.sawStuckTimer/1.8 : (z.overloadUntil-t)/1.65;
      ctx.fillStyle='#061320';ctx.fillRect(-w/2-2,10,w+4,7);
      ctx.fillStyle=z.cell ? '#5fe7ff' : '#a1ffee';
      ctx.fillRect(-w/2,11,w*frac,4);
    }
    ctx.restore();
  }

  function cell(ctx,x,y,t){
    const fx=global.CombatSignals;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle='#0a1119';ctx.fillRect(-12,-19,25,38);
    ctx.fillStyle='#466076';ctx.fillRect(-9,-16,19,32);
    ctx.fillStyle='#101e2e';ctx.fillRect(-8,-13,16,26);
    for(let i=0;i<3;i++){
      ctx.fillStyle=i===Math.floor(t*4)%3 ? '#f5ffff' : '#42dfff';
      ctx.fillRect(-6,5-i*8,12,5);
    }
    ctx.globalCompositeOperation='lighter';
    fx.glow(ctx,0,0,65,57,fx.frost,.76);
    ctx.restore();
  }

  function link(ctx,z,h,t){
    const guard=z.cell, broken=t-z.disconnectAt;
    if (!guard && !(broken<.34)) return;
    const fx=global.CombatSignals;
    const p=z.socket?.frame===t ? z.socket : {x:z.x-z.facing*38,y:z.y-h*.41};
    const q=guard ? {x:guard.x-guard.facing*27,y:guard.y-(guard.jumpZ||0)-
      (global.ZDPuppet?.visualHeight(guard)??guard.height)*.48+3*Math.sin(guard.animTime*7)} : z.breakOrigin;
    ctx.save();
    ctx.lineCap='round';
    if (guard){
      const sag=Math.max(9,53-Math.abs(q.x-p.x)*.084)+4*Math.sin(t*7);
      const cx=(p.x+q.x)/2,cy=(p.y+q.y)/2+sag;
      ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(cx,cy,p.x,p.y);
      ctx.lineWidth=7;ctx.strokeStyle='#0c1527';ctx.stroke();
      ctx.lineWidth=3.1;ctx.strokeStyle='#209cdb';ctx.stroke();
      ctx.lineWidth=1.5;ctx.strokeStyle='#acfcff';ctx.stroke();
      const f=(t*1.35)%1;
      const x=q.x+(p.x-q.x)*f,y=q.y+(p.y-q.y)*f+2*sag*f*(1-f);
      cell(ctx,q.x,q.y,t);
      ctx.globalCompositeOperation='lighter';
      fx.glow(ctx,x,y,43,35,fx.frost,.92);
      ctx.fillStyle='#f0ffff';ctx.fillRect(x-4,y-2,8,4);
      if (t-z.chargeHitAt<.15) fx.shield(ctx,z.x+z.facing*59,z.y-h*.45,120,t);
    } else {
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-broken/.34;
      ctx.beginPath();ctx.moveTo(p.x,p.y);
      for(let j=1;j<=13;j++){
        const f=j/13;
        const arc=Math.sin(t*65+j*7.9)*Math.sin(Math.PI*f)*32;
        ctx.lineTo(p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f+arc);
      }
      ctx.strokeStyle='#197eff';ctx.lineWidth=8;ctx.stroke();
      ctx.strokeStyle='#dcfcff';ctx.lineWidth=2;ctx.stroke();
    }
    fx.glow(ctx,p.x,p.y,72,72,fx.frost,.87);
    ctx.fillStyle='#defeff';ctx.fillRect(p.x-4,p.y-4,9,9);
    ctx.restore();
  }

  function draw(ctx,z,h,t){
    const fx=global.CombatSignals;
    link(ctx,z,h,t);
    if(z.ambush)global.HuntPass.held(ctx,z,t);
    if(z.type==='executioner')global.ExecSaw.teeth(ctx,z,t,fx);
    if(z.type==='commando_z')global.CommandoPass.sight(ctx,z,t,fx);
    if(z.type==='plague_doc')global.SurgeonPass.sigil(ctx,z,t,fx);
    const tip=z.toolTip?.frame===t ? z.toolTip : {x:z.x+z.facing*69,y:z.y-h*.48};
    const x=tip.x,y=tip.y, state=z.eliteState;
    if (state==='aim'||state==='brew') {
      fx.embers(ctx,x,y,state==='aim'?fx.heat:fx.toxin,t,state==='aim'?26:42);
    }
    if (state==='rush'||state==='rev'||state==='haul'||z.sawStuckTimer>0){
      ctx.save();ctx.globalCompositeOperation='lighter';
      fx.glow(ctx,x,y,59,39,fx.amber,.51);
      for(let i=0;i<6;i++){
        const u=(t*6+i*.627)%1;
        const dx=-z.facing*(12+Math.sin(i*28)*37),dy=-6+Math.cos(i*13.4)*32;
        const v=u*.57;
        fx.streak(ctx,x+dx*v,y+dy*v,x+dx*u,y+dy*u,1.5,i%2?'#f9812c':'#fee18f');
      }
      ctx.restore();
    }
    if (z.sawOverheat) fx.embers(ctx,x,y,fx.heat,t,30);
    if (z.overloadUntil>t) fx.shield(ctx,z.x,z.y-h*.38,h*.61,t);
  }

  function ground(ctx,eng){
    const fx=global.CombatSignals;
    for(const z of eng.zombies) {
      if (z.eliteState!=='rev') continue;
      const reach=z.attackRange+16+z.speed*(z.sawOverheat ? 3.35*.64 : 2.95*.58);
      const u=1-z.eliteTimer/(z.sawOverheat ? .48 : .58);
      const x=z.x+z.facing*reach*.5,y=z.y+4;
      fx.ground(ctx,x,y,reach*.5,u,eng.time,fx.heat);
      ctx.save();ctx.translate(z.x,y-3);ctx.scale(z.facing,1);
      ctx.lineWidth=3;
      for(let k=1;k<=4;k++) {
        const d=reach*(.15+.18*k);
        ctx.strokeStyle=k/5<=u?'#fffbd9':'#ff8032';
        ctx.beginPath();ctx.moveTo(d-13,-8);ctx.lineTo(d,0);ctx.lineTo(d-13,8);ctx.stroke();
      }
      ctx.restore();
    }
  }

  global.ElitePass={draw,badge,ground,hud,primary};
})(window);
