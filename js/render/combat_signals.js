(function(global) {
  'use strict';

  // These small textures are built once, then shared by both render paths.
  // None of the visual noise below uses the game's random number stream.
  const heat = '#ff4326', amber = '#ffaf34', frost = '#48caff';
  const toxin = '#a0e344', violet = '#bc88ff', mint = '#4de9b2';
  const glows = new Map(), floors = new Map();
  const clamp = t => Math.max(0, Math.min(1, t));
  const fract = x => x - Math.floor(x);
  const low = () => global.VfxSystem.reduced || global.__IS_MOBILE_DEVICE__;

  function glow(ctx, x, y, w, h, color, strength) {
    let light = glows.get(color);
    if (!light) {
      light = document.createElement('canvas');
      light.width = light.height = 72;
      const g = light.getContext('2d');
      const grad = g.createRadialGradient(36,36,0,36,36,36);
      grad.addColorStop(0, color);
      grad.addColorStop(.33, color + '85');
      grad.addColorStop(.68, color + '21');
      grad.addColorStop(1, color + '00');
      g.fillStyle = grad;
      g.fillRect(0,0,72,72);
      glows.set(color,light);
    }
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * clamp(strength);
    ctx.drawImage(light, x-w*.5, y-h*.5, w, h);
    ctx.globalAlpha = a;
  }

  // A streak ends in a point and fades to a narrow tail.
  function streak(ctx, x, y, tx, ty, width, color) {
    const dx = tx-x, dy = ty-y;
    const k = width / Math.max(1,Math.sqrt(dx*dx+dy*dy));
    const mx = tx-dx*.24, my = ty-dy*.24;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(mx+dy*k, my-dx*k);
    ctx.lineTo(tx,ty);
    ctx.lineTo(mx-dy*k, my+dx*k);
    ctx.closePath();
    ctx.fill();
  }

  // Short, broken reflections follow the grain of the road. The brightest
  // points at either end stay fixed at the actual damage boundary.
  function surface(color) {
    if (floors.has(color)) return floors.get(color);
    const c = document.createElement('canvas');
    c.width = 480; c.height = 84;
    const g = c.getContext('2d');
    const wash = g.createLinearGradient(0,0,0,84);
    wash.addColorStop(0,color+'00');
    wash.addColorStop(.26,color+'38');
    wash.addColorStop(.48,color+'c2');
    wash.addColorStop(.62,color+'85');
    wash.addColorStop(1,color+'00');
    g.fillStyle = wash;
    g.beginPath();
    g.moveTo(0,40);
    g.bezierCurveTo(35,12,100,6,238,0);
    g.bezierCurveTo(394,3,436,16,480,40);
    g.bezierCurveTo(461,67,280,84,219,83);
    g.bezierCurveTo(78,83,40,59,0,40);
    g.fill();
    for (let i=1;i<=116;i++) {
      const x = fract(i*.618034), v = fract(i*.414214);
      const y = 41 + (v-.5)*68*Math.sin(Math.PI*x);
      const len = 9+42*fract(i*.26795);
      g.globalAlpha = .23 + .51*Math.sin(Math.PI*v);
      streak(g,480*x-len*.5,y,480*x+len*.5,y-1,.55+fract(i*.831)*1.6,
        i%5 === 0 ? '#260e19' : i%4 === 1 ? '#fff2ca' : color);
    }
    floors.set(color,c);
    return c;
  }

  function ground(ctx, x, y, radius, progress, time, color=heat) {
    if (!(radius>0)) return;
    const t = clamp(progress), h = Math.min(50,22+radius*.17);
    const hot = color===heat ? amber : color;
    ctx.save();
    ctx.translate(x,y);
    const alpha = ctx.globalAlpha;
    // A dark contact shadow keeps the warning visible on bright pavement.
    if (color===heat) glow(ctx,0,1,radius*2.35,h*1.65,'#350716',.8);
    ctx.globalAlpha = alpha*(.86+.14*t);
    ctx.drawImage(surface(color),-radius,-h*.5,radius*2,h);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx,0,0,radius*1.7,h*1.08,color,.32+.33*t);
    // The pair of hot spots meet on impact. The footprint never shrinks.
    for (let side=-1;side<=1;side+=2) {
      const edge=side*radius, tip=edge*(1-t);
      glow(ctx,edge*.94,0,24,17,hot,.76);
      if (color===heat) {
        const flame = 11 + 12*t + Math.sin(time*20+side)*2;
        glow(ctx,edge*.91,-flame*.36,35,flame*2.2,color,.91);
        streak(ctx,edge,2,edge*.93,-flame,2.4,'#ff5426');
        streak(ctx,edge*.94,1,edge*.88,-flame*.72,1.9,'#ffbb3c');
        streak(ctx,edge*.97,2,edge*.91,-flame*.51,1.2,'#ffefd3');
      }
      streak(ctx,edge,2,edge*.81,-1,1.3,'#fff0c9');
      glow(ctx,tip,-2,32+t*17,12+t*19,hot,.58+t*.38);
      streak(ctx,edge,-1,tip,-1,1+t,'#ffecbb');
    }
    const count = low() ? (color===heat ? 4 : 0) : 9;
    if (count) {
      for (let i=0;i<count;i++) {
        const a = fract(time*1.55+i*.389);
        const px = (fract(i*.725+.21)-.5)*radius*1.8;
        const py = 2-a*(13+t*26);
        ctx.globalAlpha = alpha*Math.sin(Math.PI*a)*(.32+.68*t);
        streak(ctx,px,py+5,px+1.6,py-2,1.05,hot);
      }
    }
    ctx.restore();
  }

  // Mortar sights and incoming shells share the same world anchor. Draw on
  // the road, underneath actors, even after the attacker has left the view.
  function mortars(ctx, eng, left, right, y) {
    const c = global.CombatSystem, r = c.mortarHalfWidth;
    for (const z of eng.zombies) {
      const x = z.mortarTargetX;
      if (z.eliteState !== 'aim' || !Number.isFinite(x) || z._dead || x+r<left || x-r>right) continue;
      ground(ctx,x,y+3,r,.45*clamp(1-z.eliteTimer/c.mortarAimTime),eng.time);
    }
    for (const ep of c.enemyProjectiles) {
      if (!ep.isIncendiaryMortar || ep.targetX+r<left || ep.targetX-r>right) continue;
      const t = ep.flightAge/ep.flightTime;
      ground(ctx,ep.targetX,y+3,ep.spotter?186:r,ep.aimed ? .45+.55*t : t,eng.time,ep.spotter?mint:heat);
    }
  }

  function embers(ctx,x,y,color,t,size=28) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx,x,y,size*1.35,size*1.15,color,.54+.11*Math.sin(t*9));
    const n = low() ? 3 : 6;
    for (let i=0;i<n;i++) {
      const f=fract(t*1.85+i*.381),u=(fract(i*.618+.75)-.5)*size;
      const px=x+u*(.5+f*.42),py=y-f*size;
      ctx.globalAlpha = .9*Math.sin(f*Math.PI);
      streak(ctx,px,py+size*.22,px+u*.16,py,1.45,i%3 ? color : '#fff1cb');
    }
    ctx.restore();
  }

  function motion(ctx,x,y,dir,t,color,width=35) {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for (let i=0;i<3;i++) {
      const f=fract(t*2.7+i*.37),py=y+(i-1)*5;
      const end=x-dir*width*f*.4;
      ctx.globalAlpha = .7*Math.sin(Math.PI*f);
      streak(ctx,end-dir*width*(.5+.66*f),py+2,end,py,1.05,color);
    }
    ctx.restore();
  }

  function shield(ctx,x,y,span,t) {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    glow(ctx,x,y,44,span*1.42,frost,.48);
    const step = Math.floor(t*13);
    for(let i=0;i<2;i++){
      const cy = y+span*(fract(step*.313+i*.54)-.5)*.8;
      const end = cy+span*.19;
      ctx.strokeStyle = i ? '#82ceff' : '#dcfbff';
      ctx.lineWidth=i ? 1.65 : 2;
      ctx.beginPath();
      ctx.moveTo(x-3,cy-9);
      ctx.lineTo(x+7,cy+4);ctx.lineTo(x-6,cy+3);ctx.lineTo(x+5,end);
      ctx.stroke();
    }
    ctx.restore();
  }

  function sweep(ctx,x,y,t) {
    ctx.save();
    ctx.translate(x,y);
    ctx.globalCompositeOperation='lighter';
    ctx.rotate(.1*Math.sin(t*11));
    glow(ctx,0,3,260,51,heat,.36);
    for (let i=0;i<2;i++) {
      ctx.scale(-1,1);
      const a = 10*Math.sin(t*21+i*3.1);
      ctx.fillStyle = '#ff623669';
      ctx.beginPath();
      ctx.moveTo(-92,10+a);
      ctx.quadraticCurveTo(79,24-a,137,-9-a);
      ctx.quadraticCurveTo(115,38-a,-92,10+a);
      ctx.fill();
      streak(ctx,-85,14+a,128,-1-a,2.1,'#ffda88');
    }
    ctx.restore();
  }

  function pull(ctx,z,p,t) {
    const h=z._paintedPose?.howl,k=z.roadScale||1;
    const x=h?z.x-z.facing*h[0]*k:z.x+z.facing*19;
    const y=h?z.y-(z.jumpZ||0)+h[1]*k:z.y-global.ZDPuppet.visualHeight(z)*.7;
    const dx=p.x-x,dy=p.y-100-y;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    glow(ctx,x,y,80,54,violet,.8);
    for (let i=0;i<3;i++) {
      const u=1-fract(t*1.7+i*.34);
      const py=y+dy*u+Math.sin(u*6.28+t*6)*6;
      ctx.globalAlpha=Math.sin(Math.PI*u)*.8;
      streak(ctx,x+dx*(u+.10),py+dy*.1,x+dx*u,py,2.4,i===1?frost:violet);
    }
    ctx.restore();
  }

  function cable(ctx,x,y,tx,ty) {
    const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
    if(len<5)return;
    const n=Math.max(2,Math.round(len/(low()?15:12)));
    const step=len/n,slack=Math.min(13,len*.031);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    const bow=slack*(dx<0?-1:1);
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      const x=step*(i+.5),y=4*u*(1-u)*bow;
      const a=Math.atan(4*(1-2*u)*bow/len);
      ctx.moveTo(x+Math.cos(a)*step*.62,y+Math.sin(a)*step*.62);
      ctx.ellipse(x,y,step*.62,i%2?1.12:3.3,a,0,Math.PI*2);
    }
    ctx.lineJoin='round';
    ctx.strokeStyle='#15141e';ctx.lineWidth=4.4;ctx.stroke();
    ctx.strokeStyle='#687083';ctx.lineWidth=2.5;ctx.stroke();
    ctx.translate(0,dx<0?.84:-.84);
    ctx.strokeStyle='#e2d5b9';ctx.lineWidth=1;ctx.stroke();
    ctx.restore();
  }

  // The hand brightens for the actual pending swing. A crossed swing
  // leaves a short cyan path that ends on the recoiling torso.
  function counter(ctx,z,eng,h){
    const t=eng.time;
    const age=t-z._parryAt;
    if(z.guardStrikePending && z._swingTarget===eng.player && !z.helmetBash && z.attackDur){
      const u=clamp((1-z.attackAnim/z.attackDur)/.58);
      const side=z._strikeDir;
      const x=z.x+side*(31+29*u);
      const y=z.y-(z.jumpZ||0)-h*(.46+.085*u);
      ctx.save();
      ctx.translate(x,y);ctx.scale(side,1);
      const color=eng.player.dashCdTimer>0?heat:amber;
      ctx.globalCompositeOperation='lighter';
      glow(ctx,0,0,42,38,color,.27+u*.36);
      ctx.globalAlpha=.73;
      for(let j=0;j<3;j++)
        streak(ctx,-21+j*3,-24+9*j,4+j*4,4+j*5,1.3+u*.77,color);
      ctx.restore();
    }
    // A broken guard stays visible on its owner without stacking nameplates
    // above several fighters at the same time.
    if(z.exposedTimer>0 && !z.isBoss && !z.isMiniBoss){
      const k=clamp(z.exposedTimer*4);
      const py=z.y-(z.jumpZ||0)-h*.56;
      const r=15+3*Math.sin(t*12+(z.phaseOffset||0));
      ctx.save();
      ctx.translate(z.x+z.facing*5,py);
      ctx.globalAlpha=k;
      glow(ctx,0,0,r*5,r*4,frost,.52);
      ctx.lineJoin='round';
      ctx.beginPath();
      for(const side of [-1,1]){
        ctx.moveTo(side*(r+7),-9);
        ctx.lineTo(side*r,0);
        ctx.lineTo(side*(r+7),9);
      }
      ctx.strokeStyle='#082530';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle='#a1ffff';ctx.lineWidth=2.1;ctx.stroke();
      ctx.restore();
    }
    if(!(age>=0&&age<.41))return;
    const life=1-age/.41;
    const x=z.x,y=z.y-(z.jumpZ||0)-h*.56;
    ctx.save();ctx.translate(x,y);ctx.scale(eng.player.dashDir,1);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=life;
    const span=36+Math.sin(age*7.68)*52;
    glow(ctx,0,0,128,134,frost,.56);
    for(let i=0;i<5;i++){
      const n=-46+i*21+Math.sin(age*21+i)*4;
      streak(ctx,-span-12*i,n+8,18-i*5,n,i%2?1.7:2.8,i%2?frost:'#cffff4');
    }
    ctx.restore();
  }

  function flash(ctx,x,y,size,color,alpha) {
    const reach = Math.min(110,size*.52)*(1.36-alpha);
    const w = Math.max(8,reach);
    glow(ctx,x,y,w*2.3,w*.83,color,.63);
    for (let side=-1;side<=1;side+=2) {
      streak(ctx,x+side*w*.14,y,x+side*w,y-3,2*alpha,color);
      streak(ctx,x+side*w*.28,y,x+side*w*.62,y-w*.22,1.5*alpha,color);
    }
  }

  function blitz(ctx,eng){
    const t=eng.time;
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const z of eng.zombies) {
      if (!z.point || z.x<eng.cameraX-165 || z.x>eng.cameraX+eng.viewWidth+165) continue;
      const dir=-z.facing, x=z.x+dir*6, y=z.y-5, h=global.ZDPuppet.visualHeight(z);
      const n=low()?7:11;
      const a=.83+.11*Math.sin(t*23+z.x*.013);
      glow(ctx,x+dir*23,y-34,125,158,heat,.49*a);
      glow(ctx,x+dir*36,y+6,194,26,amber,a);
      // Torn ribbons of flame pulled back by the sprint, with sparks
      // kicked up from the road at each step.
      for(let j=0;j<n;j++){
        const f=fract(j*.365-t*2.7), d=f*f;
        const dy=h*(.04+j*(.54/n));
        const tx=x+dir*(44+52*f),ty=y-dy-d*27;
        streak(ctx,tx,ty,x+dir*(12+8*d),y-dy,1.4+2.7*(1-d),j%3 ? '#e83f16' : '#f79531');
        streak(ctx,tx+dir*5,ty-5,tx-dir*18,ty-3,1.3,'#ffb82c');
      }
    }
    for(const c of eng.corpses){
      if (!c.rushDepth || c.spent || c.landed) continue;
      const u=c.age/c.fallTime, x=c.x,y=c.y-64-c.lift*4*u*(1-u);
      glow(ctx,x,y,126,126,amber,.56);
      for(let j=0;j<5;j++){
        const d=(j-2)*18;
        streak(ctx,x-c.fallDir*(97+Math.sin(j*73+t*39)*37),y+d+u*24,x,y+d,2.3,'#ffbf57');
      }
    }
    ctx.restore();
  }

  function edge(ctx,e) {
    const h=e.player?.edgeContact;
    if(!h)return;
    const t=(e.time-h.when)/(h.saw?.113:h.parry?.216:.172);
    if(t<0 || t>=1)return;
    const k=1-t,up=h.style==='up'||h.style==='cross2';
    const color=h.parry?mint:h.electric?frost:h.saw||h.metal?amber:'#ffb25b';
    ctx.save();ctx.translate(h.x,h.y);ctx.scale(h.dir,1);
    ctx.globalAlpha=Math.min(1,k*1.71);
    if(h.saw){
      const offset=11*Math.sin(h.when*87);
      glow(ctx,0,0,66,42,color,.55*k);
      for(let i=0;i<(low()?5:9);i++){
        const side=i%4===0?-1:1;
        const x=side*(8+31*t+i*.55);
        const y=offset*.55+(i-3.5)*7.4*t;
        streak(ctx,x*.21,y*.31,x,y,k*1.91,(i%3?'#ffe282':'#e47825'));
      }
    }else{
      const angle=h.style==='thrust'?-.11:up?-1.03:.84;
      const s=h.parry?1.14:h.finish?1.08:.87;
      ctx.scale(s,s);
      glow(ctx,0,0,96,63,color,k*.76);
      ctx.rotate(angle);
      const len=21+34*Math.sin(Math.PI*t*.72);
      streak(ctx,-len,0,len,0,k*5.2,color);
      streak(ctx,-len+6,-2,len-7,-3,k*2.7,'#fffada');
      if(h.parry||h.finish){
        ctx.rotate(-1.44);
        streak(ctx,-len*.87,0,len,0,k*5.4,color);
        streak(ctx,-len+10,1,len-2,-2,k*2.4,'#ecffff');
      }
      if(h.parry)for(let i=0;i<2;i++){
        ctx.rotate(Math.PI);
        ctx.strokeStyle='#acffff';ctx.lineWidth=k*2.5;
        ctx.beginPath();ctx.arc(0,0,19+t*37,.22,1.81);ctx.stroke();
      }
    }
    ctx.restore();
  }

  function footwork(ctx,eng){
    const p=eng.player,r=p.stepOut,s=p.frontKick;
    if(r?.ready&&!s){
      const k=clamp((eng.time-r.ready)*13)*clamp((r.until-eng.time)*4.1);
      const slide=7*(1-k);
      ctx.save();
      ctx.translate(p.x,p.y-2);ctx.scale(r.dir,1);
      ctx.globalAlpha*=k;
      glow(ctx,6,0,143,26,amber,.62);
      ctx.fillStyle='#ffcb6e';
      ctx.strokeStyle='#191920';ctx.lineWidth=1.6;
      for(let j=0;j<2;j++){
        const x=35+j*15-slide;
        ctx.beginPath();ctx.moveTo(x,7);ctx.lineTo(x+10,1);ctx.lineTo(x-1,-5);
        ctx.lineTo(x+9,-5);ctx.lineTo(x+20,1);ctx.lineTo(x+10,7);
        ctx.closePath();ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    if(!s)return;
    const age=eng.time-s.at;
    if(age<.209&&!global.VfxSystem.reduced){
      const k=clamp((age-.038)/.099),a=Math.sin(Math.PI*clamp((age-.024)/.187));
      const x=14+k*57,y=-27-(s.low?11:35)*k;
      ctx.save();ctx.translate(p.x,p.y);ctx.scale(s.dir,1);
      ctx.globalAlpha*=a*.83;
      for(let j=0;j<2;j++){
        ctx.fillStyle=j?'#ffeeaf':'#dc8b37';
        ctx.beginPath();ctx.moveTo(-14,-4-10*j);
        ctx.quadraticCurveTo(x*.78,y+24-7*j,x,y-5*j);
        ctx.quadraticCurveTo(x*.76,y+33-7*j,-14,-4-10*j);
        ctx.fill();
      }
      ctx.restore();
    }
    if(!s.hit||eng.time-s.hit>.192)return;
    const k=clamp((eng.time-s.hit)/.192);
    ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);
    ctx.globalAlpha*=1-k*k;
    glow(ctx,0,0,89,73,amber,.85);
    for(let i=0;i<6;i++){
      const a=i*1.04-.37;
      const r=4+31*k,tip=r+(1-k)*(i%2?17:28);
      ctx.save();ctx.rotate(a);
      ctx.fillStyle=i%2?'#ffbf57':'#fffed4';
      ctx.beginPath();ctx.moveTo(r,-.6);
      ctx.lineTo(r+6,-3.3);ctx.lineTo(tip,0);ctx.lineTo(r+4,.91);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  global.CombatSignals = {edge,footwork,counter,blitz,heat,amber,frost,toxin,violet,mint,glow,streak,
    ground,mortars,embers,motion,shield,sweep,pull,cable,flash};
})(window);
