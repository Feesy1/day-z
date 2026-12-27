(function(global) {
  'use strict';

  // Artwork stays in four textures. Prop coordinates refer to the unscaled
  // 1536 by 1024 transparent sheet and all anchors sit at the base.
  const sprites = {
    lifering:[151,9,221,499], case:[526,166,484,290], drum:[1130,25,306,452],
    pilings:[22,559,460,440], cleat:[558,583,421,394], beacon:[1164,518,244,499],
    booth:[87,18,592,506,1], rail:[748,224,772,257,1],
    launch:[20,674,700,275,1], salvage:[752,578,735,399,1]
  };
  const still = [
    [-231,'booth',196], [-109,'cleat',48], [292,'lifering',158],
    [944,'cleat',47], [1270,'salvage',117], [1501,'cleat',37],
    [2420,'pilings',94], [2728,'lifering',145],
    [3425,'cleat',43], [3669,'salvage',99],
    [4075,'pilings',93], [4685,'cleat',55], [4990,'lifering',161]
  ];
  const clamp = x => Math.max(0,Math.min(1,x));
  const quiet = global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const motion = () => !quiet?.matches;
  const cache = new Map();

  function glow(ctx,x,y,r,color,strength,ry=r) {
    if (strength<=.005 || r<=0) return;
    let img=cache.get(color);
    if (!img) {
      img=document.createElement('canvas');
      img.width=img.height=192;
      const c=img.getContext('2d'), g=c.createRadialGradient(96,96,0,96,96,96);
      g.addColorStop(0,color);
      g.addColorStop(.26,color+'99');
      g.addColorStop(.6,color+'33');
      g.addColorStop(1,color+'00');
      c.fillStyle=g;
      c.fillRect(0,0,192,192);
      cache.set(color,img);
    }
    const a=ctx.globalAlpha;
    ctx.globalAlpha=a*clamp(strength);
    ctx.drawImage(img,x-r,y-ry,r*2,ry*2);
    ctx.globalAlpha=a;
  }

  function prop(ctx,name,x,y,h) {
    const [u,v,w0,h0,wharf]=sprites[name],w=h*w0/h0;
    const img=global.GameRenderer.images[wharf?'pier_wharf':'pier_props'];
    if (!img) return;
    ctx.drawImage(img,u,v,w0,h0,x-w*.5,y-h,w,h);
  }

  function cable(ctx,x,y,dx,dy,sag,width,color) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+dx*.5,y+dy*.5+sag*2,x+dx,y+dy);
    ctx.stroke();
  }

  function lit(ctx,x,y,r,light,t) {
    glow(ctx,x,y,r*6,light,.52+.05*Math.sin(t*7));
    glow(ctx,x,y,r*2.7,light,.94);
    glow(ctx,x,y,r*1.35,'#ffffe1',1);
    glow(ctx,x,y,r*5,'#ffecad',.55,1.42);
  }

  function glints(ctx,x,y,width,h,color,t,strength) {
    const a=ctx.globalAlpha;
    ctx.fillStyle=color;
    for (let i=0; i<10; i++) {
      const o=Math.sin(i*2.8+t*1.8);
      const f=1-i*.065;
      const len=width*(.23+o*.19)*f;
      ctx.globalAlpha=a*strength*f;
      ctx.fillRect(x+Math.sin(7*i+t)*width*.165-len,y+h*(i/10),len*2,1.4);
    }
    ctx.globalAlpha=a;
  }

  function background(ctx,eng,w,h) {
    const s=eng.shore, y=eng.groundY, t=eng.time;
    const cam=eng.cameraX, start=s.start, top=y-40;
    const images=global.GameRenderer.images;
    const frac=clamp((cam-start+w*.31)/(s.path.lamps-104-w*.09));
    // The bridge is on the west bank. The ferry only comes fully into
    // view while approaching the east end. The deck stays locked to boots.
    const dw=Math.max(w*1.48+22, (top+18)*3.46);
    const dh=Math.max(top+13, Math.min(dw/3, (top+12)*1.24));
    const dx=-10-(dw-w-20)*(.014+.965*frac);
    const dy=-8-(dh-top-9)*.69;
    const horizon=dy+dh*.648, sun=dx+dw*.284, ferry=dx+dw*.831;
    if (images.pier_horizon) ctx.drawImage(images.pier_horizon,dx,dy,dw,dh);
    else {
      ctx.fillStyle='#374d61';ctx.fillRect(-12,-12,w+24,top+24);
    }
    const sailTime=motion()?t:0;
    // Reflected light is broken into isolated strokes, never a stretched
    // or displaced copy of the background texture.
    if (sun>-110) {
      glow(ctx,sun,dy+dh*.577,104,'#ffb247',.22);
      glints(ctx,sun,horizon+6,91,top-horizon-5,'#ffda80',sailTime,.68);
    }
    if (ferry<w+120) {
      glow(ctx,ferry,dy+dh*.56,39,'#ff6818',.39+Math.sin(sailTime*9)*.12);
      glints(ctx,ferry,horizon+3,64,top-horizon-2,'#ff8b38',sailTime,.63);
    }
    if (s.reply) {
      for (let i=0;i<2;i++) {
        const rx=dx+dw*(.514+i*.016);
        lit(ctx,rx,horizon-22,5,'#6effdf',t);
        glints(ctx,rx,horizon+2,27,top-horizon-4,'#6effdf',t,.68);
      }
    }

    // Cool river haze quiets the zone behind the moving silhouettes.
    const band=s.bands;
    if (band.top!==top || band.height!==h) {
      band.top=top; band.height=h;
      const grad=band.grad=ctx.createLinearGradient(0,0,0,top);
      grad.addColorStop(0,'#05122888');
      grad.addColorStop(.31,'#03122200');
      grad.addColorStop(.58,'#0327380a');
      grad.addColorStop(.81,'#19334468');
      grad.addColorStop(1,'#0c25399e');
      const shade=band.shade=ctx.createLinearGradient(0,top,0,h);
      shade.addColorStop(0,'#11192308');
      shade.addColorStop(.5,'#0c151c00');
      shade.addColorStop(1,'#010910a6');
    }
    ctx.fillStyle=band.grad; ctx.fillRect(-12,-12,w+24,top+13);
    if (motion()) {
      // Individual distant seabirds lift when gunfire reaches the bridge.
      const rise=Math.min(1,s.shots ? (t-(s.birdsAt??=t))*.5 : 0);
      ctx.strokeStyle='#111f31';
      ctx.lineWidth=1.35;
      ctx.beginPath();
      for (let i=0;i<6;i++) {
        const x=dx+dw*(.33+i*.019)+t*(5+i)-rise*(23+i*7);
        const yy=dy+dh*.44+Math.sin(t*1.8+i*12)*3-i*4-rise*(38+i*3);
        const flap=1+Math.sin(t*6+i)*2.1;
        ctx.moveTo(x-5,yy-flap);
        ctx.quadraticCurveTo(x-2,yy-2,x,yy+1);
        ctx.quadraticCurveTo(x+2,yy-2,x+5,yy-flap);
      }
      ctx.stroke();
    }
    // A row of partially submerged piles sits beyond the playing surface.
    ctx.save();ctx.globalAlpha=.66;
    for (let i=0;i<4;i++) {
      const x=796+i*756 - (cam-start+240)*.415;
      if (x<-90 || x>w+90) continue;
      const yy=top-11-(i%3)*3;
      if (i===1) {
        prop(ctx,'pilings',x,yy,50);
        glints(ctx,x,yy-3,60,8,'#92c4c6',sailTime,.52);
      } else if (i===0 || i===3) {
        ctx.save();
        ctx.translate(x,yy-15+Math.sin(2*sailTime)*2);
        ctx.rotate(Math.sin(1.7*sailTime)*.024);
        prop(ctx,'launch',0,0,i===0?47:38);
        glints(ctx,0,0,96,10,'#96babc',sailTime,.67);
        ctx.restore();
      }
    }
    ctx.restore();

    // The paper boat is in the river behind the deck and the mooring posts.
    const boatX=start+152+Math.min(82,sailTime*6)-cam;
    if (boatX>-65) {
      glints(ctx,boatX,top-20,48,14,'#ffe19f',sailTime,.54);
      global.Transmissions.paperBoat(ctx,boatX,top-23,sailTime,true);
    }
    // The second boat is already on the water as the camera approaches.
    // The current picks it up gradually when the first lamp comes on.
    const age=s.answerAt==null ? 0 : Math.max(0,t-s.answerAt);
    const drift=motion() ? 32*(age-.32*(1-Math.exp(-age/.32))) : 0;
    const rx=start+s.path.lamps+192-drift-cam;
    if (rx>-65 && rx<w+65) {
      glints(ctx,rx,top-22,53,14,'#75ffea',sailTime,.47*clamp(age*2));
      global.Transmissions.paperBoat(ctx,rx,top-24,sailTime,true);
    }

    const deckH=Math.max(151,Math.min(201,(h-top)*.98));
    const deckW=deckH*4.64;
    const base=cam-start;
    ctx.fillStyle='#081522';
    ctx.fillRect(-12,top,w+24,h-top+14);
    if (images.pier_deck) {
      const i0=Math.floor((base-12)/deckW);
      for (let i=i0; i*deckW-base < w+12; i++) {
        const x=i*deckW-base;
        ctx.save();
        ctx.translate(x+(i%2?deckW:0),top);
        if (i%2) ctx.scale(-1,1);
        ctx.drawImage(images.pier_deck,-.25,0,deckW+.5,deckH);
        ctx.restore();
      }
    }
    ctx.fillStyle=band.shade; ctx.fillRect(-12,top,w+24,h-top+14);
    ctx.fillStyle='#050f1d';ctx.fillRect(-12,top-5,w+24,6);
    ctx.fillStyle='#8c8d87';ctx.fillRect(-12,top-2,w+24,1.4);
    ctx.fillStyle='#ffcb6e';
    for (let i=Math.floor(base/138); i*138-base<w+10; i++) ctx.fillRect(i*138-base,top-2,28,2);
    glow(ctx,sun,top+38,169,'#ff973d',.29,62);
    glints(ctx,sun,top+8,114,64,'#ffd991',sailTime,.36);

    ctx.save(); ctx.translate(-cam,0);
    for (const [offset,name,ph] of still) {
      const x=start+offset;
      if (x<cam-190 || x>cam+w+170) continue;
      const py=top+10;
      glow(ctx,x,py,ph*.66,'#030d17',.9,10);
      prop(ctx,name,x,py,ph);
      if (name==='lifering') {
        lit(ctx,x,py-ph*.886,ph*.052,'#ff8a2e',sailTime);
        glow(ctx,x,py+27,62,'#ff933b',.36,48);
        glints(ctx,x,py+5,38,53,'#ffb754',sailTime,.32);
      }
    }
    features(ctx, eng, top, cam, w);
    const f=s.shot;
    if (f && t-f.t<.15) {
      const brightness=(1-(t-f.t)/.15)*(f.shotgun?.73:.45);
      glow(ctx,f.x+f.dir*89,y-6,117,'#ff9b37',brightness,34);
      glow(ctx,f.x+f.dir*88,y-80,113,'#ffca73',brightness*.52);
    }
    if (s.blast && t-s.blast.t<1.6) {
      const v=1-(t-s.blast.t)/1.6;
      glow(ctx,s.blast.x,y,256,'#ff8626',v*.85,76);
      glow(ctx,s.blast.x,y-78,258,'#ff471f',v*.6);
    }
    ctx.restore();
  }

  function features(ctx,eng,top,cam,w) {
    const s=eng.shore, t=eng.time, y=eng.groundY;
    const bx=s.start+s.path.drum, cx=s.start+s.path.crate, lx=s.start+s.path.lamps;
    if (bx>cam-340 && bx<cam+w+320) {
      // The drum and its breakaway rail are visible before the mob arrives.
      // Only a player shot can rupture it, leaving the uprights and the scorch.
      const railY=top+7;
      if (!s.blast) {
        prop(ctx,'rail',bx,railY,99);
      } else {
        const a=t-s.blast.t;
        for (let i=0;i<2;i++) {
          const dir=i?1:-1;
          cable(ctx,bx+dir*124,railY-53,-dir*(32+Math.exp(-a*3)*Math.sin(a*13)*20),58,10,3.8,'#251a17');
        }
        for (let i=0;i<12;i++) {
          const o=i*83.3;
          const rx=bx+Math.sin(o)*142, ry=y-12+Math.sin(o*8)*11;
          ctx.save(); ctx.translate(rx,ry);ctx.rotate(Math.sin(o*2)*.22);
          ctx.fillStyle='#110f14'; ctx.fillRect(-15,-4,30,7);
          ctx.fillStyle='#733b23';ctx.fillRect(-13,-3,28,2);
          ctx.restore();
          if (a<4) glow(ctx,rx,ry,11,'#ff6921',(.43+.2*Math.sin(i+t*13))*(1-a/4),5);
        }
      }
      if (s.blast && global.GameRenderer.images.pier_wharf) {
        const img=global.GameRenderer.images.pier_wharf;
        ctx.drawImage(img,748,224,127,257,bx-149,railY-99,49,99);
        ctx.drawImage(img,1393,224,127,257,bx+100,railY-99,49,99);
      }
      if (!s.blast) {
        glow(ctx,bx,y-8,90,'#020a11',.97,16);
        prop(ctx,'drum',bx,y-3,105);
        const ready=s.ready;
        if (ready) lit(ctx,bx+17,y-99,7,'#ffaa30',t);
      }
    }
    if (cx>cam-125 && cx<cam+w+125) {
      const cy=y-8;
      glow(ctx,cx,cy,106,'#020e17',.97,14);
      const age=s.pickAt==null ? -1 : t-s.pickAt;
      if (age<0) {
        glow(ctx,cx,cy-41,99,'#ffbc45',.31+.075*Math.sin(5*t),82);
        prop(ctx,'case',cx,cy,73);
        glow(ctx,cx,cy-43,87,'#ffae46',.5,4);
        for (const dir of [-1,1]) {
          glow(ctx,cx+dir*36,cy-35,11,'#ff9b2b',.72);
        }
        // Physical cartridges on the lid identify the crate even without text.
        for (const d of [-1,1]) shell(ctx,cx+d*9,cy-74,1.14,d*.1);
      } else {
        const a=clamp(age/.23);
        const img=global.GameRenderer.images.pier_props;
        if (img) {
          ctx.drawImage(img,526,281,484,175,cx-61,cy-44,122,44);
          ctx.save();
          ctx.translate(cx-60,cy-43);
          ctx.rotate(-a*2.15);
          ctx.drawImage(img,526,166,484,115,0,-29,122,29);
          ctx.restore();
        }
        glow(ctx,cx,cy-46,74,'#ffbc52',clamp(1-age*1.6),60);
      }
    }
    if (lx>cam-168 && lx<cam+w+168) {
      const age=s.answerAt==null?-1:t-s.answerAt;
      const ly=y-18, lh=219;
      glow(ctx,lx,ly,108,'#09141a',.91,17);
      prop(ctx,'beacon',lx,ly,lh);
      for (let i=0;i<2;i++) {
        const x=lx+(i?28:-28), glowY=ly-lh*.885;
        if (age>=i*.38) {
          lit(ctx,x,glowY,14,'#5dffcf',t);
          glow(ctx,x,ly+5,58,'#65ffe5',.44,15);
          glints(ctx,x,ly,32,54,'#72ffdb',t,.6);
        }
      }
      if (age<0) lit(ctx,lx-5,ly-104,4.2,'#ffd267',t);
    }
  }

  function shell(ctx,x,y,scale,angle) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
    ctx.fillStyle='#13131f';ctx.fillRect(-6,-23,12,24);
    ctx.fillStyle='#dc4224';ctx.fillRect(-4.3,-21,8.6,15);
    ctx.fillStyle='#ff9661';ctx.fillRect(-3,-21,2.1,14);
    ctx.fillStyle='#833023';ctx.fillRect(2,-21,2,14);
    ctx.fillStyle='#ffbc50';ctx.fillRect(-4.3,-7,8.6,5);
    ctx.fillStyle='#ffd992';ctx.fillRect(-5,-3,10,2);
    ctx.restore();
  }

  // The same open sight identifies a clean shot on a face or the fuel drum.
  function sight(ctx,x,y,r) {
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();
    for (let n=0;n<4;n++) {
      ctx.moveTo(-8,-r-6);
      ctx.lineTo(0,-r);
      ctx.lineTo(8,-r-6);
      ctx.rotate(Math.PI*.5);
    }
    ctx.lineWidth=5; ctx.strokeStyle='#1b1b1c';ctx.stroke();
    ctx.lineWidth=2.6; ctx.strokeStyle='#ffe989';ctx.stroke();
    ctx.restore();
  }

  function drawAction(ctx,eng) {
    const s=eng.shore, z=s.focus, t=eng.time;
    const fx=motion();
    if (!eng._finish) {
      const pulse=fx ? 1.65*Math.sin(9*t) : 0;
      if (s.ready && !s.blast && eng.player.facing>0) {
        sight(ctx,s.drum.x,eng.groundY-49,27+pulse);
      } else if (z && !z._dead) {
        sight(ctx,z.x+z.facing*14,z.y-108,31+pulse);
      }
    }

    const blast=s.blast, a=blast?t-blast.t:99;
    if (fx && a<1.38) {
      // Breakaway boards turn end over end. Chips hit the planks with a
      // smaller rebound, then fall over the fascia into the river.
      ctx.save();
      for (let i=0;i<30;i++) {
        const k=i*7.61, vx=Math.cos(k)*(176+i%5*61);
        const vy=184+Math.abs(Math.sin(k))*298;
        const span=2*vy/990;
        const x=blast.x+vx*a, start=eng.groundY-19;
        const after=a-span;
        const yy=after<0 ? start-vy*a+495*a*a : start-vy*.30*after+506*after*after;
        if (yy>eng.groundY+47) continue;
        ctx.save();ctx.translate(x,yy);ctx.rotate(k+vx*a*.035);
        const plank=i<10;
        const l=plank ? 24+(i%3)*15 : 6+i%4*3;
        const h=plank?7:4;
        ctx.fillStyle='#17111a';ctx.fillRect(-l/2,-h/2,l,h);
        ctx.fillStyle=plank ? '#bc7040':'#ee5620';ctx.fillRect(-l/2+1,-h/2+1,l-2,h*.46);
        ctx.fillStyle='#ffc45c';ctx.fillRect(-l/2+1,-h/2+1,l*.51,1.5);
        ctx.restore();
      }
      ctx.restore();
    }

    if (fx && s.impact && !s.impact.barrel && t-s.impact.t<.15) {
      const hit=s.impact, f=(t-hit.t)/.15;
      ctx.save();ctx.globalAlpha=(1-f)*.82;
      ctx.translate(hit.x,eng.groundY-84);ctx.scale(hit.dir,1);
      for (let i=-3;i<=3;i++) {
        const len=(65+28*Math.cos(i*8))*(.62+f*.7);
        const x=19+f*len*.43;
        ctx.fillStyle=i%2 ? '#fbb455':'#fff3c8';
        ctx.beginPath();ctx.moveTo(x,i*x*.16-1.6);
        ctx.lineTo(x+len,i*(x+len)*.16);
        ctx.lineTo(x,i*x*.16+1.6);ctx.closePath();
        ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.strokeStyle='#2c1715';ctx.stroke();ctx.fill();
      }
      ctx.restore();
    }
  }

  // Paint just the strip above the planks from the poses already queued.
  // This avoids copying the WebGL framebuffer or advancing an animation twice.
  function reflect(ctx,eng) {
    const sp=global.SpineWebGL, s=eng.shore;
    if (!sp?.ready || !sp.scene || !sp._usedCount) return;
    const w=eng.viewWidth, y=eng.groundY, t=motion()?eng.time:0;
    const rw=Math.ceil(w*.46), rh=77;
    let r=s.reflection;
    if (!r) {
      const strip=document.createElement('canvas');
      strip.height=rh;
      const g=strip.getContext('2d');
      r=s.reflection={strip,g,stage:global.createCanvasStage(true),camera:{left:0,top:0}};
    }
    const {strip,g,stage,camera}=r;
    if (strip.width!==rw) strip.width=rw;
    const ratio=rw/w;
    stage.setPixelRatio(ratio);
    camera.top=sp.viewH-y+rh/ratio;
    g.clearRect(0,0,rw,rh);
    stage.render(sp.scene,camera,g);
    ctx.save();
    ctx.translate(eng.cameraX,y+1);
    ctx.scale(1,-1);
    const depth=46;
    for (let i=0;i<10;i++) {
      const off=i*.1, ripple=Math.sin(i*3.23+t*3)*i*.32;
      ctx.globalAlpha=.31*(1-off*.86)*(i%3===2?.55:1);
      ctx.drawImage(strip,0,rh*(.9-off),rw,rh*.10,
                    ripple,-depth*(off+.10),w,depth*.10-(i%3===2?.9:.2));
    }
    ctx.restore();
  }

  // A timber from the same wharf atlas, kept in shadow in the foreground.
  function closePost() {
    if (cache.has('post')) return cache.get('post');
    const art=global.GameRenderer.images.pier_props;
    if (!art) return null;
    const canvas=document.createElement('canvas');
    canvas.width=166;canvas.height=420;
    const c=canvas.getContext('2d');
    c.drawImage(art,22,560,166,420,0,0,166,420);
    c.globalCompositeOperation='source-atop';
    const shade=c.createLinearGradient(0,0,0,360);
    shade.addColorStop(0,'#06142477');
    shade.addColorStop(.55,'#011327af');
    shade.addColorStop(1,'#02101ff5');
    c.fillStyle=shade;c.fillRect(0,0,166,420);
    cache.set('post',canvas);
    return canvas;
  }

  function foreground(ctx,eng,w,h) {
    const s=eng.shore, y=eng.groundY, t=eng.time;
    const px=(eng.cameraX-s.start)*1.21;
    const floor=y+Math.min(96,(h-y)*.81), post=closePost();
    if (post) {
      // The rope and its attachments stay below the actors' feet.
      for (let i=-1;i<8;i++) {
        const x=i*966-px+23;
        if (x<-420 || x>w+65) continue;
        const span=331+(i%3)*23, drop=i%2?7:-5;
        cable(ctx,x+17,floor+4,span-34,drop,44,10,'#040f19');
        cable(ctx,x+17,floor+2,span-34,drop,44,5,'#47392f');
        cable(ctx,x+17,floor,span-34,drop,44,1.5,'#856348');
        ctx.drawImage(post,x-27,floor-42,54,137);
        ctx.save();
        ctx.translate(x+span,floor+drop-42);
        ctx.scale(-1,1);
        ctx.drawImage(post,-27,0,54,137);
        ctx.restore();
      }
    }
    // A single short mark over a multi-kill. Its count includes delayed
    // knock-on hits from this shot, without extra popups per enemy.
    const hit=s.impact, age=hit?t-hit.t:0;
    if (hit && hit.count>=2 && age>.14 && age<.90) {
      ctx.save();
      const f=clamp((age-.14)*7);
      const x=Math.max(50,Math.min(w-50,hit.x-eng.cameraX));
      const yy=y-157-(motion()?f*13+age*12:12);
      ctx.globalAlpha=clamp((.9-age)*4.4);
      ctx.translate(x,yy);ctx.rotate(-.11);
      const size=motion()?1+.19*Math.sin(Math.PI*f):1;
      ctx.scale(size,size);
      ctx.font='700 35px Oswald, sans-serif';ctx.textAlign='center';
      ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#10131b';
      const text='×'+hit.count;
      ctx.strokeText(text,0,0);ctx.fillStyle='#ffcb66';ctx.fillText(text,0,0);
      ctx.restore();
    }
    // Rain flecks and wind-driven sparks are deterministic and never advance
    // the combat random stream. Pause/reduced motion stops the decoration.
    if (!motion()) return;
    ctx.save();
    ctx.strokeStyle='#c2e0eb3b';ctx.lineWidth=.85;ctx.beginPath();
    for (let i=0;i<43;i++) {
      const a=i%4, x=((i*161.71-t*(74+a*36)-px*.42)%(w+170)+w+170)%(w+170)-70;
      const yy=(i*93.23+t*(333+a*109))%(h+55)-45;
      ctx.moveTo(x,yy);ctx.lineTo(x-3-a,yy+12+a*5);
    }
    ctx.stroke();
    if (s.farthest>2880) {
      ctx.fillStyle='#ffae52';
      for (let i=0;i<16;i++) {
        const f=(t*.25+i*.1253)%1;
        ctx.globalAlpha=.84*Math.sin(Math.PI*f)*clamp((s.farthest-2880)/600);
        ctx.fillRect(((i*125.3+w*4-px*.17-t*35)%w+w)%w, y*(1-f), 1.65, 1.2+i%3);
      }
    }
    ctx.restore();
  }

  global.PierStage={
    preload() {
      closePost();
      global.GameRenderer._pierPlumeSprites?.();
    },
    prepare(eng) {
      eng.shore.bands={};
      this.preload();
    },
    background,drawAction,foreground,reflect
  };
})(window);
