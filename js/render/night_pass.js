// Flashlight optics, peripheral silhouettes and the physical road flare.
// Both composites sample the same beam, including the edge of the reflector.
(function(global){
  'use strict';
  let lens;
  function reflector(){
    if (lens) return lens;
    const canvas=document.createElement('canvas'), w=canvas.width=480,h=canvas.height=272;
    const ctx=canvas.getContext('2d'), im=ctx.createImageData(w,h), c=im.data;
    const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    for(let i=0;i<w;i++){
      const u=i/w, falloff=1-smooth((u-.59)/.41);
      const red=211+40*(1-u)**5,green=230+14*(1-u)**4,blue=255-84*(1-u)**6;
      for(let j=0;j<h;j++){
        const d=Math.abs(2*j/h-1)/(.019+.915*u), k=(i+j*w)*4;
        const skirt=smooth(1-d), spill=smooth((.85-d)*2.1);
        c[k]=red;c[k+1]=green;c[k+2]=blue;
        c[k+3]=255*Math.min(1,.50*skirt+.65*spill+.12*smooth((.91-d)*10))*falloff;
      }
    }
    ctx.putImageData(im,0,0);
    return lens=canvas;
  }

  function beam(ctx,eng,x,y,dir,len,alpha){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(dir,1);
    ctx.globalAlpha*=alpha;
    ctx.rotate(.018+.017*Math.sin(eng.time*3)-.045*(eng.player.shotKickAnim||0));
    ctx.drawImage(reflector(),-3,-302,len,604);
    ctx.restore();
  }

  // Radii have fixed world sizes except for the six moving wisps. Cache
  // only fixed profiles, with the original scale and analytical falloff.
  const pools=new Map();
  function glow(ctx,x,y,r,h,paint,opacity){
    if (opacity<=.003) return;
    const key=paint==='#000000'?r:paint;
    let g=pools.get(key);
    if(!g){
      g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,paint);
      g.addColorStop(.33,paint+'a9');
      g.addColorStop(1,paint+'00');
      if(paint!=='#ff6632')pools.set(key,g);
    }
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,h/r);
    ctx.globalAlpha*=opacity;
    ctx.fillStyle=g;
    ctx.fillRect(-r,-r,r*2,r*2);
    ctx.restore();
  }

  function cut(dc,eng,x,y){
    const p=eng.player, px=p.x-eng.cameraX, py=p.y-(p.jumpZ||0);
    // Light returned by the weapon and the road makes Alex readable in shadow.
    const recoil=Math.min(1,(p.muzzleFlash||0)*13);
    glow(dc,px,py-(p.inMech?145:93),p.inMech?176:123,p.inMech?262:155,'#000000',.68);
    if (recoil>.02) glow(dc,x,y,239,195,'#000000',recoil*.57);
    const rider=eng.journey?.relief;
    if(rider?.at!=null&&!rider.gone){
      const lamp=rider.carX-eng.cameraX,base=eng.groundY-rider.carY;
      glow(dc,lamp,base-68,146,193,'#000000',.98);
      glow(dc,lamp,base-4,106,65,'#000000',.83);
    }
    const high=eng.night?.high;
    if(high){
      global.ClimberPass.shine(dc,eng,high,x,y,true);
      glow(dc,high.x-eng.cameraX,high.y-91,147,157,'#000000',.67+.27*high.light);
      if(high.aim!=null&&!high.blind)glow(dc,high.aim-eng.cameraX,eng.groundY,141,81,'#000000',.78);
    }
    const run=eng.journey?.push;
    if(run?.dark)for(const h of run.hatches)if(h.queued||h.openedAt>eng.time-2.5)
      glow(dc,h.x-eng.cameraX,eng.groundY-37,167,154,'#000000',.91);
    if(run?.dark)for(const lamp of run.nodes){
      const dx=lamp.x-eng.cameraX;
      if(dx< -390||dx>eng.viewWidth+390)continue;
      glow(dc,dx,eng.groundY-231,171,105,'#000000',.96);
      if(lamp.lit==null){
        glow(dc,dx+35,eng.groundY-88,151,154,'#000000',.65);
      }else{
        glow(dc,dx,eng.groundY-132,384,294,'#000000',.96);
        glow(dc,dx,eng.groundY-12,252,116,'#000000',.86);
      }
    }
    const f=eng.night?.flare;
    if (f&&f.x>=eng.cameraX-353&&f.x<=eng.cameraX+eng.viewWidth+353) {
      const fx=f.x-eng.cameraX;
      glow(dc,fx,eng.groundY-f.h-64,352,306,'#000000',f.glow);
      glow(dc,fx,eng.groundY-5,249,84,'#000000',f.glow*.86);
    }
    // Light the painted faces, instead of guessing where to redraw their eyes.
    for(const z of eng.zombies){
      const zx=z.x-eng.cameraX, zy=z.y-(z.jumpZ||0);
      if (zx<-100 || zx>eng.viewWidth+100) continue;
      const h=global.ZDPuppet?.visualHeight(z)??z.height;
      if (z.burnTimer>0 || z.shockTimer>0 || z.sonicWindup>0) {
        glow(dc,zx,zy-h*.5,116,140,'#000000',.74);
      } else if (z.stalker || Math.abs(z.x-p.x)<350) {
        glow(dc,zx+(z.facing||1)*15,zy-h*.77,61,57,'#000000',z.stalker ? .61 : .37);
      }
    }
  }

  function ground(ctx,eng){
    const f=eng.night.flare;
    if(f.x<eng.cameraX-468||f.x>eng.cameraX+eng.viewWidth+468)return;
    const y=eng.groundY, weight=f.glow*(1-Math.min(.83,f.h/187));
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    glow(ctx,f.x,y-3,275,37,'#ff401d',.54*weight);
    glow(ctx,f.x,y+6,21,54,'#ff8536',.53*weight);
    ctx.globalCompositeOperation='source-over';
    for (const z of eng.zombies) {
      const dx=z.x-f.x;
      if (Math.abs(dx)>249 || z.jumpZ>18) continue;
      const length=Math.sign(dx)*Math.min(145,Math.abs(dx)*1.7);
      ctx.globalAlpha=.54*weight;
      ctx.fillStyle='#0c0c1a';
      ctx.beginPath();ctx.moveTo(z.x-25,y);ctx.lineTo(z.x+25,y);
      ctx.lineTo(z.x+length+28,y-27);ctx.lineTo(z.x+length-28,y-27);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }

  function flare(ctx,eng){
    const f=eng.night.flare, x=f.x-eng.cameraX,y=eng.groundY-f.h;
    if (x<-353 || x>eng.viewWidth+353) return;
    const sx=x+Math.cos(f.angle)*15, sy=y+Math.sin(f.angle)*15;
    ctx.save();
    ctx.globalAlpha=f.glow;
    ctx.save();
    ctx.translate(x,y);ctx.rotate(f.angle);
    ctx.fillStyle='#240f19';ctx.fillRect(-15,-4,30,8);
    ctx.fillStyle='#b6251c';ctx.fillRect(-14,-3,28,6);
    ctx.fillStyle='#e8cbc0';ctx.fillRect(-11,-3,4,6);
    ctx.fillStyle='#ffae6f';ctx.fillRect(-5,-2,19,1.3);
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    const wind=f.bounce ? 24 : -f.vx*.34;
    // Rising smoke and the magnesium tip. Seed from age so a paused frame is still.
    for(let i=0;i<6;i++) {
      const u=(f.age*1.14+i/6)%1;
      if (u>f.age*1.14) continue;
      const drift=Math.sin(f.age*4-u*6)*u*13;
      glow(ctx,sx+wind*u+drift,sy-u*(f.bounce ? 149 : 55),16+u*41,21+u*46,'#ff6632',.29*(1-u));
    }
    glow(ctx,sx,y-50,262,205,'#e93520',.39);
    glow(ctx,sx,sy,62,54,'#ff5731',.88);
    glow(ctx,sx,sy,107,4.2,'#ffac72',.43);
    ctx.lineWidth=1.6;
    ctx.strokeStyle='#ffce84';
    ctx.beginPath();
    for(let i=0;i<13;i++){
      const u=(f.age*2+i*.387)%1, a=i*13.8;
      if (u>f.age*2) continue;
      const dx=Math.cos(a)*63+wind*.53, dy=-(52+31*Math.sin(a));
      const d=u*.82;
      ctx.moveTo(sx+u*dx,sy+u*dy+42*u*u);
      ctx.lineTo(sx+d*dx,sy+d*dy+42*d*d);
    }
    ctx.stroke();
    ctx.fillStyle='#ffffce';
    ctx.beginPath();
    ctx.moveTo(sx-3,sy+4);
    ctx.quadraticCurveTo(sx-7,sy-3,sx-4,sy-9);
    ctx.lineTo(sx-2,sy-5);
    ctx.lineTo(sx+3*Math.sin(f.age*40),sy-16+4*Math.sin(f.age*24));
    ctx.quadraticCurveTo(sx+7,sy-5,sx+3,sy+3);ctx.closePath();ctx.fill();
    ctx.restore();
  }

  global.NightPass={beam,cut,ground,flare};
})(window);
