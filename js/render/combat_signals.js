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
      ground(ctx,ep.targetX,y+3,r,ep.aimed ? .45+.55*t : t,eng.time);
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
    const x=z.x+z.facing*19,y=z.y-global.ZDPuppet.visualHeight(z)*.7;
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
    // A continuous steel cable from the weapon to the grappling hook.
    ctx.save();ctx.lineCap='round';
    ctx.strokeStyle='#14171e';ctx.lineWidth=5.5;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.strokeStyle='#8291a3';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#d3d4c9';ctx.lineWidth=.85;
    ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(tx,ty-1);ctx.stroke();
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

  global.CombatSignals = {heat,amber,frost,toxin,violet,mint,glow,streak,
    ground,mortars,embers,motion,shield,sweep,pull,cable,flash};
})(window);
