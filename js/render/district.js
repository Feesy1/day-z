// Local scenery is painted in coordinates of the original 1280 × 720
// plates. A stage can add independent depth planes or animate a fixture
// in the painting. None of the passes advances the game or consumes RNG.
(function(global){
  'use strict';
  // The gore and camera shake switch is independent of ordinary scene
  // motion. Keep flashes on the restricted path and honour the OS motion
  // preference even when full effects are explicitly enabled.
  const motion=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const rooms={};
  const scenes=new WeakMap();
  const clamp=k=>Math.min(1,Math.max(0,k));
  const mod=(a,b)=>a-b*Math.floor(a/b);
  function seed(n){
    let state=n>>>0;
    return ()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  }
  function layer(w,h,options){
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    return sheet.getContext('2d',options);
  }
  function line(c,x,y,u,v,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function path(c,data,fill,edge,width=1){
    c.beginPath();c.moveTo(data[0],data[1]);
    for(let i=2;i<data.length;i+=2)c.lineTo(data[i],data[i+1]);
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function oval(c,x,y,w,h,fill){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  }
  function glow(c,x,y,w,h,col,alpha){
    if(alpha>.005)global.CombatSignals.glow(c,x,y,w,h,col,alpha);
  }
  // Strands of fog share a single colourable mask. Moving two thin banks
  // at different rates gives occlusion at the foot of a prop or a fence.
  let bank;
  function haze(c,x,y,w,h,alpha){
    if(alpha<.005)return;
    if(!bank){
      const ctx=layer(384,132),rand=seed(537239);
      for(let i=0;i<97;i++){
        const a=rand()*2-1;
        const b=1-a*a;
        const x=192+a*129,y=72+(rand()-.59)*64*b;
        const r=28+rand()*34;
        ctx.save();ctx.translate(x,y);
        ctx.scale(r,(.2+.49*rand())*r*(.5+.5*b));
        const g=ctx.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'#c9dfef65');g.addColorStop(.51,'#aec8e336');g.addColorStop(1,'#769cc800');
        ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
      bank=ctx.canvas;
    }
    const a=c.globalAlpha;
    c.globalAlpha=clamp(a*alpha);c.drawImage(bank,x-w*.5,y-h*.5,w,h);c.globalAlpha=a;
  }
  function drift(c,d,y,speed,spacing,w,h,alpha,depth=.91){
    const shift=d.cam*depth-d.t*speed*(d.quiet?.26:1);
    const start=Math.floor((shift-w*.5)/spacing);
    for(let i=start;spacing*i-shift<d.w+w*.5;i++){
      haze(c,spacing*i-shift,y+.14*h*Math.sin(i*7+d.t*.59),
        w*(.924+Math.sin(27*i)*.12),h*(1.145+.28*Math.sin(61*i+d.t*.4)),alpha);
    }
  }

  // Localised light through a slot, lamp or portal. Use a pre-baked soft
  // beam so a moving fixture doesn't build gradients inside its draw loop.
  const beams=new Map();
  function shaft(c,x,y,u,v,radius,col,k){
    if(k<.005)return;
    let beam=beams.get(col);
    if(!beam){
      const g=layer(176,192);
      const grad=g.createLinearGradient(0,0,0,192);
      grad.addColorStop(0,col);grad.addColorStop(.12,col+'a6');
      grad.addColorStop(.72,col+'60');grad.addColorStop(1,col+'00');
      for(let i=0;i<14;i++){
        const f=(i+1)/14;
        g.globalAlpha=.089;
        path(g,[84-f,0,92+f,0,88+88*f,192,88-88*f,192],grad);
      }
      beam=g.canvas;beams.set(col,beam);
    }
    const ax=u-x,ay=v-y;
    c.save();c.globalAlpha*=clamp(k);c.translate(x,y);c.rotate(-Math.atan2(ax,ay));
    c.drawImage(beam,-radius,0,radius*2,Math.hypot(ax,ay));c.restore();
  }

  function mist(c,x,y,w,h,k){
    if(k<.005)return;
    const plume=global.GameRenderer._pierPlumeSprites(),n=plume.height;
    const old=c.globalAlpha;
    c.globalAlpha=clamp(old*k);
    c.drawImage(plume,n,0,n,n,x-w*.5,y-h*.5,w,h);
    c.globalAlpha=old;
  }
  function fire(c,x,y,scale,t,small=false){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const f=small?5:9;
    for(let i=0;i<f;i++){
      const u=(t*.41+i*.4932)%1;
      const r=29+u*94;
      mist(c,Math.sin(i*12+u*4)*14+u*u*61,-46-u*188,r,r*1.36,.58*(1-u*u));
    }
    const intensity=.86+.077*Math.sin(t*23)+.057*Math.cos(t*35);
    glow(c,0,-36,192,185,'#ff630e',intensity*.78);
    for(let i=0;i<f;i++){
      const u=(t*(1.71+i*.05)+i*.35)%1;
      const a=i/f;
      const h=(46+25*Math.sin(a*Math.PI)+18*Math.cos(8*t+i*11))*(1-.5*u);
      const left=(a-.5)*53+7*Math.sin(t*4+i);
      const w=8+Math.cos(i*8)*3;
      const y=-u*42,dx=10*Math.sin(t*7+i*14)+u*19;
      c.globalAlpha=clamp((1-u)*2);
      c.save();c.translate(left,y);
      const bend=dx+.12*h;
      c.beginPath();c.moveTo(-w,0);
      c.bezierCurveTo(-w*2,-h*.43,bend-w,-h*.3,bend*.47,-h*.69);
      c.quadraticCurveTo(bend*.41,-h*.82,bend+6,-h);
      c.bezierCurveTo(bend-7,-h*.62,bend+13,-h*.55,w,-h*.31);
      c.quadraticCurveTo(13,-h*.12,5,0);
      c.fillStyle=i%2?'#ff8824':'#e65927';c.fill();
      c.beginPath();c.moveTo(-w*.5,0);
      c.bezierCurveTo(-w,-h*.19,bend*.52,-h*.33,bend*.5,-h*.68);
      c.quadraticCurveTo(w,-h*.45,w*.67,0);
      c.fillStyle=i%3?'#ffc943':'#ffeba0';c.fill();
      c.restore();
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='lighter';
    glow(c,-4,-15,94,58,'#ff7b35',.88);
    if(!small)for(let i=0;i<11;i++){
      const u=(i*.417+t*.67)%1;
      const x=-29+Math.sin(69*i+u*3)*31+u*u*79;
      line(c,x,-32-u*132,x+2,-37-u*132,i%2?'#ff9b46':'#ffe094',1.25);
    }
    c.restore();
  }

  // Split on the listener's player reference so retries and instant switches
  // cannot light a room in the following mission.
  const clock=e=>e.time+(e.journey?.sceneryAt||e.sceneryAt||0);
  function follow(e,v){
    const s=scenes.get(e.player);
    if(s)scenes.set(v.player,s);
  }
  function state(e){
    let run=scenes.get(e.player);
    if(!run){
      run={hero:e.player,shot:-50,blast:-50,alarm:-50,power:-50,drop:-50,charge:-50,trip:-50,
        shotX:-1e4,blastX:-1e4,powerX:-1e4,dropX:-1e4,plates:new Map()};
      scenes.set(e.player,run);
    }
    return run;
  }
  function watch(event,key){
    global.EventBus.on(event,data=>{
      const e=global.GameEngine;
      if(!e?.active || !e.player || e.shore)return;
      const s=state(e);
      s[key]=clock(e);
      s[key+'X']=data?.x??e.player.x;
    });
  }
  watch('weapon:fired','shot');
  watch('combat:explosion','blast');
  watch('supply:incoming','drop');
  for(const id of ['hive:warn','boss:tell','hunt:charge'])watch(id,'charge');
  for(const id of ['nest:rupture','boss:break','boss:collapse'])watch(id,'trip');
  for(const id of ['generator:pulse','hive:pulse','bio:pulse','hive:turn','shield:absorb'])watch(id,'power');
  for(const id of ['post:enter','enemy:boss_spawned','boss:phase','survival:start','hunt:arrival'])watch(id,'alarm');

  // The neighbouring street occupies just one side of the projected
  // gate. Keep the centre of projection fixed while skipping artwork
  // that cannot enter the clip, including a reverse walk through a post.
  function bounds(d){
    const e=d.e;
    d.left=0;d.right=d.w;
    if(!e.preview||!Number.isFinite(e.gate))return;
    const w=d.w*d.s,delta=e.gate-e.cameraX-w*.5;
    const a=delta*(1-44/372.6);
    const b=delta*(1+(e.viewHeight-e.groundY+22)/372.6);
    if(e.ahead)d.left=Math.max(0,(w*.5+Math.min(a,b)-12)/d.s);
    else d.right=Math.min(d.w,(w*.5+Math.max(a,b)+12)/d.s);
  }
  function visible(d,p,x0,x1){
    return p.x+x0<d.right+2 && p.x+x1>d.left-2;
  }
  function tiles(c,d,paint,margin=0){
    const left=Math.floor((d.offset-margin)/d.span),last=Math.floor((d.offset+d.w+margin)/d.span);
    for(let i=left;i<=last;i++){
      const x=Math.floor(i*d.plate.tileW-d.scroll)/d.s;
      let part=d.run.plates.get(i);
      if(!part){
        part={i,j:i+(d.m?.day||1)+(d.m?.slot||0)*2};
        d.run.plates.set(i,part);
        if(d.run.plates.size>18)d.run.plates.delete(d.run.plates.keys().next().value);
      }
      part.x=x;
      part.wx=d.e.cameraX+x*d.s;
      c.save();c.translate(x,0);
      paint(c,d,part);
      c.restore();
    }
  }
  function paint(c,e,bg,w,h,scroll,plate){
    if(global.DrawnDistrict?.enabled(e)){
      global.DrawnDistrict.draw(c,e,w,h,scroll,plate,state(e));
      return;
    }
    const room=rooms[e.biomeKey];
    if(!room || !e.player || e.shore || !plate?.tileW)return;
    const s=plate.tileH/720;
    const d={e,bg,scroll,plate,s,w:w/s,top:-plate.drawY/s,h:h/s,
      span:plate.tileW/s,offset:scroll/s,cam:e.cameraX/s,m:e.dayConfig,
      t:clock(e),run:state(e),low:global.ArtQuality?.level==='low'||global.__IS_MOBILE_DEVICE__,
      quiet:!!motion?.matches,reduced:!!global.VfxSystem.reduced||!!motion?.matches};
    c.save();
    bounds(d);
    c.translate(0,plate.drawY);c.scale(s,s);
    c.lineJoin='round';c.lineCap='round';
    room(c,d);
    global.SetPiece.paint(c,d);
    c.restore();
  }
  function illumination(e){
    return !e.shore ? scenes.get(e.player)?.lighting : null;
  }
  global.District={visible,clock,follow,illumination,paint,tiles,clamp,mod,seed,layer,line,path,oval,glow,mist,fire,haze,drift,shaft,rooms};
})(window);
