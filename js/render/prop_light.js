(function(global){
  'use strict';
  const skins=new WeakMap(),drums=new WeakMap();
  function layer(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d');
  }
  // Masks are built once on first use, never by reading the composited scene.
  function skin(img){
    let s=skins.get(img);
    if(s)return s;
    const w=img.width,h=img.height;
    const shade=layer(w,h),edge=layer(w,h);
    shade.drawImage(img,0,0);
    shade.globalCompositeOperation='source-atop';
    const ramp=shade.createLinearGradient(0,0,0,h);
    ramp.addColorStop(0,'#2c405919');ramp.addColorStop(.54,'#131d3433');ramp.addColorStop(1,'#03091595');
    shade.fillStyle=ramp;shade.fillRect(0,0,w,h);
    edge.drawImage(img,0,0);
    edge.globalCompositeOperation='source-in';edge.fillStyle='#ffae5d';edge.fillRect(0,0,w,h);
    edge.globalCompositeOperation='destination-out';edge.globalAlpha=.88;
    edge.drawImage(img,Math.max(3,w*.014),Math.max(3,h*.014));
    s={body:shade.canvas,rim:edge.canvas};skins.set(img,s);return s;
  }
  function paint(ctx,img,x,y,w,h,wx,polished=false){
    if(global.ArtQuality?.level==='low'||!global.ArtRemaster?.isActive()){
      ctx.drawImage(img,x,y,w,h);return;
    }
    const a=global.ArtRemaster;
    const s=skin(img);
    let intensity=0,side=0;
    for(const light of a._lampsCache){
      const dx=light.x-wx;
      const t=light.intensity*Math.max(0,1-Math.abs(dx)/465);
      intensity+=t;side+=dx*t;
    }
    const d=a._muzzleX-wx;
    const t=a._muzzleFloor*Math.max(0,1-Math.abs(d)/240)*(global.VfxSystem?.reduced ? .24 : .65);
    intensity+=t;side+=d*t;
    const blast=global.Detonation.light;
    if(blast.power>0 && blast.tint[0]===1){
      const offset=blast.x-wx;
      const shine=blast.power*Math.max(0,1-Math.abs(offset)/369);
      side+=offset*shine;
      intensity+=shine;
    }
    // Polished metal already contains the gold bounce from the water.
    ctx.drawImage(polished?img:s.body,x,y,w,h);
    if(intensity>.03){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha*=polished?Math.min(.26,.19*intensity):Math.min(.75,.56*intensity);
      // Rim masks are not symmetric. Keep the silhouette registered. Light
      // arriving from the right is placed on its own edge, never flipped.
      if(side>0&&!s.right){
        const edge=layer(img.width,img.height);
        edge.drawImage(img,0,0);edge.globalCompositeOperation='source-in';
        edge.fillStyle='#ffae5d';edge.fillRect(0,0,img.width,img.height);
        edge.globalCompositeOperation='destination-out';edge.globalAlpha=.88;
        edge.drawImage(img,-Math.max(3,img.width*.014),Math.max(3,img.height*.014));
        s.right=edge.canvas;
      }
      if (img===global.GameRenderer.images.prop_convoy_van_body) {
        ctx.beginPath();ctx.rect(x,y,w,h*.86);ctx.clip();
      }
      ctx.drawImage(side>0?s.right:s.rim,x,y,w,h);
      ctx.restore();
    }
  }

  // Unwrap the existing painted cylinder into a texture, straightening the
  // hoops. The face is then viewed from the camera, including both end rings.
  function drumTexture(img,pier=false){
    let tex=drums.get(img);
    if(tex)return tex;
    const g=layer(384,206),iw=img.width,ih=img.height;
    for(let i=0;i<192;i++){
      const angle=(i-96)/96*1.98;
      const t=Math.max(-1.28,Math.min(1.28,angle)),arc=Math.cos(t);
      const x=iw*(.5+.461*Math.sin(pier?1.12*t:t));
      const y=ih*(pier?.10+.051*arc:.11+.095*arc);
      g.drawImage(img,x-1,y,2,ih*(pier?.824:.78),2*i,0,2.4,206);
    }
    const shade=g.createLinearGradient(0,0,384,0);
    shade.addColorStop(0,'#02040bf2');shade.addColorStop(.21,'#060a1655');
    shade.addColorStop(.36,'#ffb25d21');shade.addColorStop(.6,'#090d1c00');
    shade.addColorStop(.79,'#05102273');shade.addColorStop(1,'#010716f7');
    g.fillStyle=shade;g.fillRect(0,0,384,206);
    drums.set(img,g.canvas);return g.canvas;
  }
  function drum(ctx,bar,img){
    const e=global.GameEngine;
    const r=bar.pier?32:30,D=1080,H=bar.pier?90:86,cx=e.cameraX+e.viewWidth*.5;
    const offset=bar.x-cx,a=Math.atan2(-offset,D);
    const skin=drumTexture(img,bar.pier);
    const rx=r/Math.cos(a);
    const flash=Math.max(0,bar.hitFlash||0)/.08;
    ctx.save();ctx.translate(bar.x,bar.y-6);
    if(flash>0&&!global.VfxSystem.reduced){
      const dir=bar.x>e.player.x?1:-1;
      ctx.rotate(.083*Math.sin(flash*Math.PI)*dir);
    }
    // Project the curved wall as narrow ruled strips with a fixed screen seam.
    ctx.fillStyle='#130a16';
    ctx.fillRect(-rx,-H,rx*2,H);
    ctx.beginPath();ctx.ellipse(0,0,rx,r*.345,0,0,Math.PI*2);ctx.fill();
    let x,y,b,prev;
    for(let j=0;j<=22;j++){
      const theta=a+Math.PI*(j/22-.5);
      const z=r*Math.cos(theta), k=D/(D-z);
      const nx=(offset+r*Math.sin(theta))*k-offset;
      const ny=(.345*z-H)*k, bottom=.345*z*k;
      if(j&&nx>x){
        const u=Math.max(0,Math.min(366,192+prev*96/1.98));
        ctx.save();
        ctx.transform(1,(ny-y)/(nx-x),0,1,x,y);
        ctx.drawImage(skin,u,0,8.35,206,0,0,nx-x+.8,b-y);
        ctx.restore();
      }
      x=nx;y=ny;b=bottom;prev=theta;
    }
    const slope=Math.sin(a)*.23;
    // The pier sheet already includes its two curved reinforcement bands.
    for(const height of (bar.pier?[0,H]:[0,25,57,H])){
      const ry=r*(.345-height/D);
      ctx.beginPath();ctx.ellipse(0,-height,rx,ry,slope,0,Math.PI);
      ctx.strokeStyle='#160c13';ctx.lineWidth=height===0?2:3.4;ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,-height-.8,rx-.6,ry,slope,.45,2.94);
      ctx.strokeStyle=height===H?'#fa8a55':'#993e2e';ctx.lineWidth=1.2;ctx.stroke();
    }
    ctx.save();ctx.translate(0,-H);ctx.rotate(slope);
    ctx.drawImage(img,0,0,img.width,img.height*(bar.pier?.163:.216),-rx-1,-9,rx*2+2,18);
    ctx.restore();
    if(flash>0){
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=Math.min(.46,flash*.53);
      ctx.drawImage(global.ArtRemaster._glowOrange,-72,-115,144,148);
    }
    ctx.restore();
  }

  let beam;
  function headlights(ctx,blocked){
    if(!beam){
      const g=layer(320,154);
      // Feathered light from a small lens. The cross-section and intensity
      // change continuously from the reflector to the far edge of the road.
      for(let x=0;x<320;x++){
        const f=x/319,cy=65+26*f,rad=12+73*f;
        const gradient=g.createLinearGradient(0,cy-rad,0,cy+rad);
        gradient.addColorStop(0,'#ffc95700');gradient.addColorStop(.21,'#ffbd481a');
        gradient.addColorStop(.46,'#ffca78a4');gradient.addColorStop(.52,'#fff5b9e6');
        gradient.addColorStop(.76,'#ffc06031');gradient.addColorStop(1,'#ffaa4800');
        g.globalAlpha=(1-f)**1.27*.68;g.fillStyle=gradient;g.fillRect(x,0,1,154);
      }
      beam=g.canvas;
    }
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=blocked ? .72 : 1;
    ctx.drawImage(beam,239,-196,418,231);
    ctx.restore();
  }
  function tail(ctx,van){
    const glow=global.ArtRemaster?._glowOrange;
    if(!glow)return;
    const brakelight=global.GameRenderer._getGlowSprite('255, 31, 16');
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.7;ctx.drawImage(glow,201,-155,92,104);
    ctx.globalAlpha=.38;ctx.drawImage(glow,160,-117,186,23);
    ctx.globalAlpha=van.blocked||van.needsEscort||van.pitch>.006 ? .93 : .32;
    ctx.drawImage(brakelight,-268,-153,94,83);
    ctx.drawImage(brakelight,-239,-133,36,47);
    ctx.restore();
  }
  // The door lamps and hydraulic blade are bolted to the moving chassis.
  function plough(ctx,v,time,sc) {
    ctx.save();
    ctx.translate(-210*sc,-205*sc+8);
    ctx.scale(sc,sc);
    const stroke = '#0c111b';
    const plate = (points,colour,outline) => {
      ctx.fillStyle=colour;
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
      ctx.closePath();ctx.fill();
      if(outline){ctx.lineWidth=outline;ctx.strokeStyle=stroke;ctx.stroke();}
    };
    plate([81,80,89,75,193,75,201,80,201,90,81,90],'#232a34',1.8);
    ctx.fillStyle='#84949a';ctx.fillRect(89,76,103,1);
    const lit=v.rush>0 || v.charge===3;
    const glow = global.GameRenderer._getGlowSprite('255, 166, 35');
    for(let i=0;i<3;i++){
      const x=89+34*i;
      const active=lit || i<v.charge;
      const fresh=i===v.charge-1 && time-v.lampAt<.15;
      plate([x,79,x+24,79,x+29,83,x+24,87,x,87,x+4,83],active ? (fresh||lit ? '#ffeb98':'#ffaf28') : '#141c24',1.2);
      if(active){
        ctx.fillStyle='#fffae4';ctx.fillRect(x+4,80,18,1.3);
        ctx.save();ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=lit||fresh ? .75 : .36;
        ctx.drawImage(glow,x-15,68,60,30);ctx.restore();
      }
    }
    const a=v.plough, r=13*a;
    // The lower edge slides ahead of the hydraulic ram, taking the load
    // on contact. Its tip stays just clear of the tarmac as the cab pitches.
    const tip = 417+r-v.impact*23;
    const bottom = 190+3*a-Math.max(0,v.pitch)*140;
    plate([377,157,389+r,157,393+r,164,377,163],'#879397',1.6);
    plate([379,173,399+r,173,406+r,181,379,180],'#474e53',1.8);
    plate([380+r,132,390+r,132,401+r,165,tip,bottom,379+r,bottom-7],'#4f5861',2);
    plate([387+r,133,391+r,133,403+r,164,tip,bottom-1,tip-6,bottom-2,396+r,166],lit?'#ffba3d':'#b2b1a3',1.4);
    plate([382+r,139,386+r,139,397+r,174,382+r,162],'#292e37',1.1);
    plate([382+r,168,397+r,176,tip-7,bottom-3,382+r,bottom-9],'#777b80',.9);
    ctx.fillStyle='#eaead8';
    for(let i=0;i<4;i++)ctx.fillRect(382+r+i*2.9,141+i*10,1.7,1.7);
    if(a>.06){
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.72*a;
      ctx.drawImage(glow,355+r,99,68,76);
      ctx.drawImage(glow,365+r,bottom-23,100,47);
      ctx.globalAlpha=a*.62;
      ctx.drawImage(glow,208,186,170,28);
      if(v.impact>0){
        ctx.globalAlpha=v.impact*6;
        ctx.drawImage(glow,367+r,110,93,110);
      }
    }
    ctx.restore();
  }
  function wheels(ctx,van,wx,wy,size,time,speed){
    const soft=global.GameRenderer._getSoftShadowSprite();
    ctx.drawImage(soft,wx-size*.67,wy+size*.39,size*1.34,size*.22);
    if(speed<.08||global.ArtQuality?.level==='low')return;
    ctx.save();ctx.translate(wx-18,wy+size*.47);
    ctx.globalCompositeOperation='lighter';
    const key=global.GameEngine.biomeKey;
    const wet=key==='suburbs'||key==='overpass'||global.GameData.BIOMES[key]?.rain;
    ctx.fillStyle=wet?'#86b4de':'#d8bd95';
    const count=global.VfxSystem.reduced?5:12;
    for(let i=0;i<count;i++){
      const age=(time*2.7+i*.618+wx*.005+15)%1;
      const spread=9+((i*31)%13);
      const dx=-(34+i*3)*age;
      const dy=-4*age*(1-age)*spread;
      ctx.globalAlpha=speed*.62*(1-age);
      ctx.beginPath();ctx.ellipse(dx,dy,2.2+i*.12,.9+.2*(i%4),(.5-age)*1.9,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  global.PropLight={paint,drum,headlights,tail,wheels,plough};
})(window);
