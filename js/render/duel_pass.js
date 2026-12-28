// Boss cues use the simulation's locked footprints. Avoid separate
// captions over a head, the health bar and the same attack on the road.
(function(global){
  'use strict';
  const names={
    juggernaut:['Командир','Juggernaut'],butcher:['Мясник','Butcher'],fire_chief:['Бригадир','Fire chief'],
    matriarch:['Матриарх','Matriarch'],warden:['Каратель','Warden'],general_z:['Генерал Z','General Z'],
    alpha_butcher:['Альфа','Alpha'],colossus:['Колосс','Colossus'],overlord:['Бегемот','Behemoth']
  };
  const prompts={
    rift:['Разлом','Shockwave'],charge:['Таран','Charge'],double:['Два тарана','Double charge'],
    hook:['Крюк','Hook'],cleaver:['Тесак','Cleaver'],flame:['Вал огня','Fire wave'],rocket:['Рывок в огне','Rocket rush'],
    brood:['Бей коконы','Shoot the eggs'],acid:['Яд','Venom'],rain:['Ливень','Acid rain'],
    volt:['Молния','Lightning'],wall:['Стена щитов','Shield wall'],mortar:['Мины','Mortars'],
    slash:['Клинки','Blades'],blade:['Выпад','Lunge'],command:['Два выпада','Twin rush'],
    axe:['Бумеранг','Boomerang'],whirl:['Вихрь','Whirlwind'],wave:['Волна','Wave'],reactor:['Бей щит','Hit shield'],
    beam:['Бей ядро','Hit core'],leap:['Прыжок','Leap'],freight:['Обвал','Cave-in'],cross:['Обратный удар','Return slash'],
    again:['Ещё удар','Second hit'],wait:['В атаку','Attack'],weak:['Пробой ×1,5','Breach ×1.5'],
    counter:['Бей сейчас','Counter'],tank:['Бей в спину','Hit his back'],evade:['Рывок','Dash'],
    regulator:['Бей по шару','Hit the orb'],
    clash:['Встречный огонь','Shoot at blade'],
    chargeCoil:['Бей по щиту','Hit the shield'],shorted:['Замыкание','Short circuit'],
    breakHook:['Рви цепь','Break free'],armor:['Броня','Armor'],retreat:['Отойди','Back away']
  };
  function hud(eng,z,ru){
    const d=z.duel,t=eng.time, lang=ru?0:1;
    const prefix=names[z.type]?.[lang]||z.type;
    if(z.entrance){
      const behind=z.x<eng.player.x;
      return {who:prefix,action:behind?(ru?'← За спиной':'← Behind you'):(ru?'Отойди ←':'Fall back ←'),
        tone:'danger',pct:100,progress:0};
    }
    const phase=d.phase===3?'III':d.phase===2?'II':'I';
    const pct=Math.min(100,Math.max(1,Math.ceil(z.hp/z.maxHp*100)));
    const who=prefix+' '+phase+' · '+pct+'%';
    let id='wait',tone='base', progress=0;
    const wind=z.state==='windup'||z.state==='beam_charge'&&z.stateTimer>0;
    if (eng.player.hookPullTimer>0) {
      id='breakHook';tone='danger';progress=eng.player.hookPullTimer/.95;
    } else if(d.coil) {
      id=d.coil.grounded?'shorted':'chargeCoil';
      tone=d.coil.grounded?'break':'danger';
      progress=d.coil.grounded?1:d.coil.charge/d.coil.capacity;
    } else if (z.strikePending) {
      id='retreat';tone='danger';progress=(1-z.attackAnim/z.attackDur)/.56;
    } else if (wind || z.state!=='chase'){
      id=d.repeat ? 'again' : d.action;
      if (id==='beam' && z.stateTimer<.2) id='evade';
      if (id==='slash'||id==='cross'||id==='axe')id='clash';
      if (z.type==='colossus' && (id==='wave'||id==='reactor'))id='regulator';
      tone='danger';
      progress=wind ? 1-z.stateTimer/d.duration : 1;
    } else if (d.weakUntil>t){
      id='weak';tone='break';progress=(d.weakUntil-t)/1.62;
    } else if (z.type==='colossus' && t-d.releaseAt<1.46 &&
        global.CombatSystem.enemyProjectiles.some(ep=>ep.owner===z && ep.waveCore && !ep.vanished && !ep.returned && !ep._hitPlayer)){
      id='regulator';tone='danger';
    } else if ((z.type==='general_z'||z.type==='alpha_butcher') &&
      global.CombatSystem.enemyProjectiles.some(a=>a.owner===z && global.Duel.parryable(a) &&
        (a.x-eng.player.x)*a.vx<0)) {
      id='clash';tone='danger';
    } else if (z.backWeakTimer>0){
      id='tank';tone='break';progress=z.backWeakTimer/2.65;
    } else if (z.exposedTimer>0 || z.exhaustedTimer>0){
      id='counter';tone='break';progress=Math.max(z.exposedTimer||0,z.exhaustedTimer||0)/1.58;
    } else if (z.reactorShieldTimer>0){
      id='reactor';progress=z.reactorShieldHp/(z.maxHp*.108);
    } else if (z.voltShieldTimer>0) {
      id='tank';progress=z.voltShieldTimer/2.62;
    } else if (d.action==='brood' && global.CombatSystem.bioCocoons.length) {
      id='brood';
    } else if (d.plates){
      id='armor';progress=d.plates/2;
    } else if (t-d.releaseAt<1 && d.action) {
      id=d.action;tone='danger';
    }
    if(d.steel&&z.state==='windup'){
      const left=z.chargeDir<0;
      const goal=ru?'Отходи с огнём':'Back up firing';
      return {who,action:left?'← '+goal:goal+' →',tone:'danger',pct,progress:Math.round(100*progress)};
    }
    if(eng.journey && (d.day===24||d.day===30)&&d.action==='charge' && (z.state==='windup'||z.state==='charge')){
      const dir=z.chargeDir;
      const limit=d.targetX+dir*(d.radius+18);
      const blocked=limit<(eng.worldLeft||0)+86||limit>eng.worldWidth-86;
      const reached=(eng.player.x-limit)*dir>0;
      const step=ru?'За линию':'Cross line';
      const action=blocked?(ru?'Рывок':'Dash'):reached?(ru?'Стреляй':'Fire'):dir<0?'← '+step:step+' →';
      return {who,action,tone:reached?'break':'danger',pct,progress:Math.round(100*progress)};
    }
    const plate=eng.journey?.grid?.active;
    if(plate && !plate.pending && (id==='wait'||id==='armor'||id==='charge'||(id==='weak'&&progress<.23))){
      const left=plate.x<eng.player.x;
      const goal=ru?'На контакт':'Step on pad';
      return {who,action:left?'← '+goal:goal+' →',tone:'danger',pct,progress:Math.round(100*Math.max(0,1-Math.abs(plate.x-eng.player.x)/640))};
    }
    const label=(prompts[id]||prompts.wait)[lang];
    const action=z.x<eng.player.x ? '‹ '+label : label+' ›';
    return {who,action,tone,pct,progress:Math.round(100*Math.max(0,Math.min(1,progress)))};
  }

  function lane(ctx,x,y,to,r,u,t,color){
    const sig=global.CombatSignals;
    const dir=to<x?-1:1, span=Math.abs(to-x);
    sig.ground(ctx,(x+to)*.5+dir*r*.5,y,span*.5+r*.5,u,t,color);
    if(span<80)return;
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
    ctx.lineJoin='round';
    const n=Math.max(2,Math.floor(span/72));
    for(let i=1;i<=n;i++){
      const d=(i+.28)*span/(n+1);
      ctx.beginPath();ctx.moveTo(d-15,-8);ctx.lineTo(d,0);ctx.lineTo(d-15,8);
      ctx.strokeStyle='#32100e';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle=(i-1)/n<u?'#ffffdd':'#ff793e';ctx.lineWidth=3.25;ctx.stroke();
    }
    ctx.restore();
  }

  function rift(ctx,z,d,t){
    const sig=global.CombatSignals, span=d.reach/d.pieces;
    ctx.save();
    ctx.translate(z.x,z.y);ctx.scale(z.facing,1);
    for(let i=0;i<d.pillar;i++){
      const age=t-d.releaseAt-.165*i;
      if(age>.57)continue;
      const x=span*(i+.5), amount=1-age/.57;
      ctx.globalAlpha=Math.min(1,amount*1.7);
      sig.glow(ctx,x,-4,span*1.42,42,sig.heat,.82);
      ctx.beginPath();ctx.moveTo(x-span*.5,1);
      for(let j=1;j<=7;j++)ctx.lineTo(x+span*(j/7-.5),Math.sin(j*417+i)*6);
      ctx.lineWidth=7;ctx.strokeStyle='#241823';ctx.stroke();
      ctx.lineWidth=2;ctx.strokeStyle='#ffae47';ctx.stroke();
      if(d.action!=='rift')continue;
      const h=Math.sin(Math.PI*Math.min(1,age/.41));
      for(let v=0;v<4;v++){
        const w=11+4*Math.sin(i+v*2),dy=(48+33*Math.cos(v*5+i))*h;
        ctx.save();ctx.translate(x+span*(v/4-.35),-dy);
        ctx.rotate(v*.23-h*.67);
        ctx.fillStyle='#50464c';ctx.strokeStyle='#211c28';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(-w,-w);ctx.lineTo(w*.16,-w*1.45);ctx.lineTo(w,-w*.5);
        ctx.lineTo(w*.64,w*.52);ctx.lineTo(-w*.8,w*.87);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(-w,-w);ctx.lineTo(w*.16,-w*1.45);ctx.lineTo(w,-w*.5);ctx.lineTo(-w*.12,-w*.38);
        ctx.fillStyle='#b89a7b';ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function runout(ctx,eng,z){
    const d=z.duel;
    if(!eng.journey || d.action!=='charge' || d.day!==24&&d.day!==30)return;
    const dir=z.chargeDir,y=eng.groundY;
    const safe=d.targetX+dir*(d.radius+18);
    if(safe<(eng.worldLeft||0)+86 || safe>eng.worldWidth-86)return;
    const fx=global.CombatSignals;
    ctx.save();ctx.translate(safe,y);ctx.scale(dir,1);
    fx.glow(ctx,44,0,124,39,'#4ef5b9',.48);
    ctx.strokeStyle='#13202a';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(-2,12);ctx.lineTo(4,-17);ctx.stroke();
    ctx.strokeStyle='#9fffd4';ctx.lineWidth=3.4;ctx.stroke();
    for(let i=0;i<3;i++){
      const n=19+i*22;
      ctx.beginPath();ctx.moveTo(n,-12);ctx.lineTo(n+10,-4);ctx.lineTo(n,5);
      ctx.strokeStyle='#13202a';ctx.lineWidth=7;ctx.stroke();
      ctx.strokeStyle='#83ffd5';ctx.lineWidth=3.7;ctx.stroke();
    }
    ctx.restore();
  }
  function ground(ctx,eng,z){
    const fx=global.CombatSignals,d=z.duel,t=eng.time,x=z.x,y=z.y+3;
    if (z.state==='beam_charge'){
      const warm=Math.max(0,1-z.stateTimer/d.duration);
      const dir=z.chargeDir || z.facing;
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      fx.glow(ctx,x+dir*148,y-4,350,68,fx.violet,.19+.42*Math.min(1,warm));
      if(z.stateTimer<=0) {
        for(let i=0;i<7;i++){
          const dist=95+i*112;
          fx.glow(ctx,x+dir*dist,y-4,310,47,fx.violet,.43+.15*Math.sin(t*41-i));
          fx.streak(ctx,x+dir*(dist-80),y,x+dir*(dist+62),y-6,1.3,'#da9cff');
        }
      }
      ctx.restore();
    }
    if (z.strikePending){
      const size=z.attackRange+(['colossus','overlord'].includes(z.type)?56:36);
      fx.ground(ctx,x+z.facing*(size-28)*.5,y,(size+28)*.5,(1-z.attackAnim/z.attackDur)/.56,t);
    } else if (z.state==='windup') {
      const u=1-z.stateTimer/d.duration;
      if (global.BossAttacks.rushes[d.action]) {
        lane(ctx,x,y,d.targetX,d.radius,u,t,fx.heat);
        runout(ctx,eng,z);
      } else if (d.action==='rift'||d.action==='flame'){
        lane(ctx,x,y,x+z.facing*d.reach,0,u,t,fx.heat);
      } else if (d.action==='leap'){
        fx.ground(ctx,d.targetX,y,d.radius,u*.39,t);
      } else if (d.action==='brood') {
        fx.ground(ctx,x+z.facing*139,y,38,u,t,fx.toxin);
        fx.ground(ctx,x+z.facing*267,y,38,u,t,fx.toxin);
      }
    } else if(global.BossAttacks.rushes[d.action]?.[0]===z.state){
      // Keep the remaining danger visible until the vehicle or body stops.
      lane(ctx,x,y,d.targetX,d.radius,1,t,fx.heat);
      runout(ctx,eng,z);
    } else if (z.state==='overlord_jump'){
      fx.ground(ctx,d.targetX,y,d.radius,1-.61*z.stateTimer/d.active,t);
    } else if (z.state==='breaker'){
      rift(ctx,z,d,t);
    }
    if (d.weakUntil>t) fx.glow(ctx,x,y-1,244,36,fx.frost,.67);
  }

  function plates(ctx,z,d,t){
    const pt=z.socket;
    if (pt?.frame!==t || !d.plates) return;
    ctx.save();ctx.translate(pt.x,pt.y);
    const s=z.height/360;
    ctx.scale(-z.facing*s,s);
    ctx.rotate(.17*Math.sin(z.animTime*6));
    for (let i=0;i<d.plates;i++){
      ctx.fillStyle=i?'#b26b29':'#51687d';ctx.strokeStyle='#0c1521';ctx.lineWidth=3.2;
      ctx.beginPath();ctx.moveTo(-26,-13);ctx.lineTo(-9,-32);ctx.lineTo(19,-27);ctx.lineTo(36,-10);
      ctx.lineTo(40,18);ctx.lineTo(-22,12);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-25,-13);ctx.lineTo(-9,-29);ctx.lineTo(18,-24);ctx.lineTo(31,-13);
      ctx.lineWidth=2;ctx.strokeStyle=i?'#ffd463':'#cfedff';ctx.stroke();
      ctx.fillStyle='#20262e';ctx.fillRect(-15,-4,43,9);
      ctx.fillStyle='#ffac38';
      for(let n=0;n<3;n++)ctx.fillRect(-12+n*13,-2,9,5);
      ctx.translate(-2,-15);
    }
    ctx.restore();
  }

  // A three-cell lightning arrester. Both ends are bound to the weapon
  // arm so the insulators tilt with the actual shield, even at a turn.
  function conductor(ctx,z,pt,t,fx){
    const c=z.duel.coil,upper=z.conductor,live=c?.grounded;
    const turn=upper?.frame===t?Math.atan2(upper.x-pt.x,pt.y-upper.y):0;
    const u=live?1:c ? c.charge/c.capacity:0;
    const s=z.height/330;
    ctx.save();
    ctx.translate(pt.x,pt.y);
    ctx.rotate(turn);
    ctx.scale(-z.facing*s,s);
    ctx.translate(4,-11);
    ctx.fillStyle='#192837';ctx.strokeStyle='#070f18';ctx.lineWidth=2.2;
    ctx.beginPath();
    ctx.moveTo(-7,-22);ctx.lineTo(5,-22);ctx.lineTo(9,-17);ctx.lineTo(9,18);
    ctx.lineTo(4,23);ctx.lineTo(-7,23);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#85939b';ctx.fillRect(-6,-19,1.7,39);ctx.fillRect(-6,-21,10,2);
    for(let i=0;i<3;i++){
      const y=7-i*12,k=Math.max(0,Math.min(1,u*3-i));
      ctx.fillStyle='#060b11';ctx.fillRect(-6,y-1,15,12);
      ctx.fillStyle=c?'#92401d':'#364654';ctx.fillRect(-5,y,13,9);
      ctx.fillStyle=c?'#ffc063':'#748792';ctx.fillRect(-5,y,13,2);
      if(k>0){
        ctx.fillStyle=live?'#73ffde':'#3be5ff';
        ctx.fillRect(-5,y+9*(1-k),13,k*9);
        if(k===1){ctx.fillStyle='#d9ffff';ctx.fillRect(-3,y+1,8,2);}
      }
    }
    if(c){
      ctx.globalCompositeOperation='lighter';
      const warmth=Math.max(0,1-(t-c.hit)/.19);
      fx.glow(ctx,1,1,73+45*warmth,93+24*warmth,live?'#51ffbe':u===0?fx.amber:fx.frost,
        live?.78:.19+warmth*.23+u*.36);
      if(live){
        const off=Math.sin(t*46)*6;
        ctx.beginPath();ctx.moveTo(-1,-18);ctx.lineTo(7+off,-33);
        ctx.lineTo(-5,-41);ctx.lineTo(2-off,-63);ctx.lineTo(-7,-74);
        ctx.strokeStyle='#a5fff2';ctx.lineWidth=2.5;ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw(ctx,z,t){
    const d=z.duel,fx=global.CombatSignals;
    plates(ctx,z,d,t);
    const pt=z.toolTip?.frame===t?z.toolTip:{x:z.x+z.facing*64,y:z.y-z.height*.46};
    const torso=z.sternum?.frame===t?z.sternum:{x:z.x,y:z.y-z.height*.48};
    if(z.type==='warden')conductor(ctx,z,pt,t,fx);
    const wind=z.state==='windup', weak=d.weakUntil>t;
    if (wind || z.strikePending) {
      const u=wind ? 1-z.stateTimer/d.duration : (1-z.attackAnim/z.attackDur)/.56;
      const color=['acid','brood','rain'].includes(d.action) ? fx.toxin :
        ['volt','wall'].includes(d.action)?fx.frost:
        ['slash','cross'].includes(d.action)?'#ff3143':fx.amber;
      if(d.steel && wind && d.steel.force){
        const steel=d.steel;
        const pct=steel.force/steel.need;
        const col=pct===1?'#96ffee':'#ffc04e';
        ctx.save();ctx.lineWidth=4;ctx.strokeStyle=col;
        ctx.beginPath();ctx.arc(pt.x,pt.y,22,-Math.PI/2,Math.PI*(pct*2-.5));ctx.stroke();
        fx.glow(ctx,pt.x,pt.y,80,74,col,.28+.44*pct);
        ctx.restore();
      }
      fx.embers(ctx,pt.x,pt.y,color,t,18+u*26);
      ctx.save();ctx.globalCompositeOperation='lighter';
      fx.glow(ctx,pt.x,pt.y,92,79,color,.21+u*.58);
      ctx.restore();
    }
    if (d.phaseAt+1.23>t || weak || z.state==='beam_charge'){
      const beam=z.state==='beam_charge';
      const color=weak?fx.frost:beam?fx.violet:fx.heat;
      const strength=weak ? .75:beam ? .86:Math.max(0,1-(t-d.phaseAt)/1.23);
      ctx.save();ctx.globalCompositeOperation='lighter';
      fx.glow(ctx,torso.x,torso.y,185,158,color,strength*.54);
      if(weak)fx.shield(ctx,torso.x,torso.y,109,t);
      if(beam && z.stateTimer>0){
        const u=1-z.stateTimer/d.duration;
        fx.glow(ctx,torso.x,torso.y,89,87,color,.74);
        const r=13+u*13;
        for(let i=0;i<8;i++){
          const a=t*3+i*Math.PI*.25;
          const x=Math.cos(a),y=Math.sin(a);
          fx.streak(ctx,torso.x+x*r,torso.y+y*r,torso.x+x*(r+20),torso.y+y*(r+20),2.1,'#da9cff');
        }
        ctx.lineWidth=4;ctx.strokeStyle='#92ffff';ctx.beginPath();
        ctx.arc(torso.x,torso.y,r,-Math.PI/2,Math.PI*(d.energy/d.total*2-.5));ctx.stroke();
      }
      ctx.restore();
    }
    if (z.state==='rocket_charge' || z.state==='blitz_dash'){
      const y=pt.y;
      ctx.save();ctx.globalCompositeOperation='lighter';
      const color=z.state==='blitz_dash'?'#ff3e5a':'#ff8b38';
      for(let i=0;i<6;i++) {
        const a=Math.sin(t*44+3*i);
        const s=z.x-z.chargeDir*(62+19*i+a*24);
        fx.streak(ctx,s,y+11*i-25,pt.x,pt.y,1.5+1.3*a,color);
      }
      ctx.restore();
    }
  }

  function contact(ctx,finish){
    const fx=global.CombatSignals,d=finish.duel,b=d.body;
    const t=finish.time/b.fallTime, fall=Math.min(1,t/.82);
    const dir=b.fallDir, x=b.x-dir*(b.foldOffset||0)*fall*fall;
    const cx=x+dir*fall*fall*b.height*.39, y=b.y+3;
    ctx.save();
    // Occlusion grows towards the shoulder as the last foot loses contact.
    fx.glow(ctx,cx,y,b.height*(.44+fall*.94),43,'#02040b',.42+.52*fall);
    fx.glow(ctx,cx,y,b.height*(.19+fall*.93),16,'#050813',.65);
    ctx.globalCompositeOperation='lighter';
    if(t<.74){
      const size=Math.max(0,finish.time-.06)*(d.final?2270:1660);
      for(const side of [-1,1]){
        const end=x+side*size;
        fx.glow(ctx,end,y,104,27,d.final?fx.violet:fx.amber,.67*(1-t));
        fx.streak(ctx,end-side*96,y-1,end,y-5,1.64,d.final?'#8872eb':'#efaa52');
      }
    }
    const age=t-.82;
    if(age>0 && age<.35){
      ctx.globalAlpha=1-age/.35;
      for(let j=0;j<7;j++){
        const span=age*(251+j*124);
        const start=cx+Math.cos(j*7.26)*55;
        const tint=d.final?'#915ab6':'#be925b';
        fx.streak(ctx,start-span,y-3*j,start+span,y+j*3,1.6,tint);
      }
    }
    ctx.restore();
  }

  function after(ctx,finish){
    const d=finish.duel,b=d.body, t=finish.time;
    const fx=global.CombatSignals;
    const pulse=d.final || b.type==='colossus', toxic=b.type==='matriarch';
    const color=pulse?fx.violet:toxic?fx.toxin:b.type==='general_z'?fx.heat:fx.amber;
    const reduced=global.VfxSystem.reduced;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const e=b.chest||{x:b.x,y:b.y-b.height*.49};
    if(t<.42 || pulse){
      const life=Math.max(0,1-t/(pulse?1:.42));
      const qty=d.final?14:8;
      if(pulse){
        const flare=Math.max(0,Math.sin(t*23)*.5+.56)*life;
        fx.glow(ctx,e.x,e.y,227,188,color,flare*.66);
        for(let i=0;i<4;i++){
          const a=i*1.571+t*1.12,x=Math.cos(a),y=Math.sin(a);
          const r=28+37*life;
          ctx.beginPath();ctx.moveTo(e.x,e.y);
          for(let j=0;j<9;j++){
            const arc=3*Math.sin(j*72+t*29+i)*j*.57;
            ctx.lineTo(e.x+x*r*j/9-y*arc,e.y+y*r*j/9+x*arc);
          }
          ctx.lineWidth=1.5;ctx.strokeStyle='#c398fa';
          ctx.globalAlpha=flare;ctx.stroke();
        }
      }
      ctx.globalAlpha=life;
      for(let i=0;i<qty;i++){
        const a=i*(Math.PI*2/qty)+.47;
        const x=Math.cos(a),y=Math.sin(a);
        const r=17+t*(220+170*Math.sin(i*3.58));
        const start=r-24-(pulse?34*life:0);
        const dy=t*t*129;
        fx.streak(ctx,e.x+x*start,e.y+y*start+dy,e.x+x*r,e.y+y*r+dy,i%3+1,color);
      }
    }
    const age=t-b.fallTime*.82;
    if(age>0 && age<.31){
      const x=b.landingX||b.x;
      ctx.globalAlpha=1-age/.31;
      fx.glow(ctx,x,b.y-7,340,65,color,reduced?.29:.48);
      for(let i=0;i<(reduced?8:21);i++){
        const dx=(i%2?-1:1)*(117+311*(i%7)/6);
        const dy=-101-153*Math.sin(i*2.7)**2;
        const px=x+Math.sin(i*7)*68+age*dx;
        const py=b.y-6+age*(dy+age*531);
        if(py>b.y+1)continue;
        fx.streak(ctx,px-dx*.044,py-(dy+age*1062)*.044,px,py,1.3+i%2,color);
      }
    }
    ctx.restore();
  }

  global.DuelPass={hud,ground,draw,contact,after};
})(window);
