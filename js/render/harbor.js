// Motion beyond the first pier. Project crests at different depths and
// advance them in simulation time so the water stops with the game.
(function(global){
  'use strict';
  const fx=global.CombatSignals;
  const cycle=x=>x-Math.floor(x);
  function current(ctx,w,y,edge,cam,light,boat,t){
    const layers=global.__IS_MOBILE_DEVICE__?10:17;
    const h=edge-y;
    ctx.save();ctx.translate(0,y);
    ctx.lineCap='round';
    for(let i=0;i<layers;i++){
      const depth=i/layers;
      const progress=cycle(depth+t*.032);
      const scale=progress*progress;
      const z=4+scale*(h-5),step=62+scale*94;
      // The shallow section nearest the camera travels fastest. The camera
      // looks into the setting sun and the fire at two distinct bearings.
      const offset=cam*(.052+scale*.48)+i*91.64+t*(5+16*scale);
      for(let j=Math.floor(offset/step)-1;j*step-offset<w+20;j++){
        const phase=j*2.381+i*4.812;
        const x=j*step-offset+Math.sin(phase+t)*step*.23;
        const crest=Math.sin(phase*3+t*2.45),len=step*(.29+crest*.19);
        const height=(.65+scale*3.1)*Math.cos(phase+t*1.63);
        const glint=1-Math.min(1,Math.abs(light-x-19*crest)/(94+scale*118));
        const flame=1-Math.min(1,Math.abs(boat-x+28*crest)/(50+scale*114));
        const l=Math.max(glint,flame);
        ctx.globalAlpha=Math.min(1,progress*8)*(1-scale*.37)*(.22+.24*l);
        ctx.beginPath();
        ctx.moveTo(x-len,z);
        ctx.lineTo(x-len*.21,z-height);
        ctx.lineTo(x+len,z+1);
        ctx.lineTo(x,z+height+1+2*scale);
        ctx.closePath();
        ctx.fillStyle=l>.22?'#ee814b':'#02142c';ctx.fill();
        ctx.beginPath();ctx.moveTo(x-len,z);
        ctx.lineTo(x-len*.2,z-height);ctx.lineTo(x+len*.5,z+.4);
        ctx.strokeStyle=l>.16?'#ffdc84':'#73b3c0';
        ctx.lineWidth=.55+scale+.25*crest;ctx.stroke();
      }
    }
    ctx.restore();
  }

  function wreck(ctx,x,y,w,h,t){
    const sprite=global.GameRenderer._pierPlumeSprites();
    const scale=h/400,n=sprite.height;
    ctx.save();ctx.translate(x+w*.834,y+h*.553);ctx.scale(w/1200,scale);
    // Turbulent smoke blends with the black tower over the aft cabin.
    for(let i=0;i<8;i++){
      const u=cycle(t*.29+i*.125);
      const size=28+84*u;
      const x=u*(105+Math.sin(17*u+i*7)*13);
      ctx.globalAlpha=Math.sin(Math.PI*u)*.43;
      ctx.drawImage(sprite,n,0,n,n,x-size*.69,-36-u*137-size*.53,size,size);
    }
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){
      const u=cycle(t*(1.71+i*.06)+i*.214);
      const x=-10+i*3.2+Math.sin(u*2.2+i)*1.6;
      ctx.globalAlpha=Math.sin(Math.PI*u)*.74;
      ctx.drawImage(sprite,0,0,n,n,x-3,-u*12-1,8-u*3,9+u*2);
    }
    ctx.globalAlpha=.72;
    fx.glow(ctx,-1,2,68,44,fx.heat,.56+.22*Math.sin(10*t));
    for(let i=0;i<15;i++){
      const u=cycle(t*(.36+i*.011)+i*.137);
      const x=u*83-18+Math.sin(u*5+i)*9;
      ctx.globalAlpha=Math.sin(u*Math.PI);
      fx.streak(ctx,x,u*-107-8,x+1,-13-u*107,.51+i%3*.2,'#ffb852');
    }
    ctx.restore();
  }

  function skiff(c,w,h){
    const sheet=global.GameRenderer.images.pier_wharf;
    c.imageSmoothingQuality='high';
    c.drawImage(sheet,20,674,700,275,0,0,w,h);
    c.globalCompositeOperation='source-atop';
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#ffb45c18');g.addColorStop(.43,'#48627b40');
    g.addColorStop(1,'#0c2543d4');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='source-over';
  }
  function launch(ctx,x,y,t,h,index){
    if(!global.GameRenderer.images.pier_wharf?.width)return;
    const texture=global.SetPiece.layer('est-skiff',286,112,skiff);
    const u=t*2.16+index;
    const angle=Math.sin(u)*.035+Math.cos(u*1.7)*.021;
    const height=2.1*Math.sin(u+.8)+Math.sin(u*1.7);
    ctx.save();ctx.translate(x,y+height);
    ctx.scale(h/47,h/47);
    ctx.globalAlpha=.53;
    fx.glow(ctx,0,1,152,19,'#010918',.97);
    // Break the reflection into shorter bands around the two fenders.
    for(let j=0;j<7;j++){
      ctx.globalAlpha=.37-j*.049;
      ctx.drawImage(texture,0,102-j*5,286,5,-60+Math.sin(j*3+u)*4,-1+j*2.14,120,1.9);
    }
    ctx.save();ctx.rotate(angle);
    ctx.globalAlpha=.92;ctx.drawImage(texture,-60,-43,120,47);ctx.restore();
    // Submerge the keel. Movement of the bow always pushes a small wave.
    ctx.save();ctx.translate(0,1);
    ctx.globalAlpha=.87;ctx.fillStyle='#142838';
    ctx.beginPath();ctx.moveTo(-63,-2);
    for(let i=0;i<=12;i++)ctx.lineTo(-60+i*10,-2+Math.cos(i+.3*u)*1.04+Math.sin(i*7+u)*1.8);
    ctx.lineTo(66,4);ctx.lineTo(-63,4);ctx.closePath();ctx.fill();
    for(let i=0;i<9;i++){
      const f=cycle(t*.5+i*.32),side=i%2?1:-1;
      const x=side*(39+f*32)+6;
      const y=Math.sin(i*7.7+u)+4*f;
      ctx.globalAlpha=.68*(1-f);
      fx.streak(ctx,x-8*side,y-1,x+13*side,y+1,.82,'#a4ced5');
    }
    global.District.haze(ctx,-1,-1,205,27,.32);
    ctx.restore();ctx.restore();
  }

  function answer(ctx,x,y,top,t){
    if(t<0||t>=2.36)return;
    const u=Math.min(2.18,t),fade=Math.min(1,(2.36-t)/.79);
    const a=26*u+8*u*u;
    const rise=Math.min(138,y*.79),height=k=>rise*(1.89*k-.9*k*k);
    ctx.save();ctx.translate(x,y);
    ctx.globalCompositeOperation='lighter';
    const color='#61ffcb';
    for(let i=0;i<35;i++){
      const f=u*(1-i*.028);
      const z=u-f;
      const dx=26*f+8*f*f+z*(7+3*Math.sin(f*22));
      ctx.globalAlpha=fade*(1-i*.028)**1.2;
      fx.glow(ctx,dx,-height(f),5+z*13,8+z*11,color,.52);
      fx.streak(ctx,dx,-height(f),dx+1,-height(f)-2,.74,'#d7ffe8');
    }
    const vy=height(u);
    ctx.globalAlpha=.96*fade;
    fx.glow(ctx,a,-vy,94,83,color,.72);
    fx.glow(ctx,a,-vy,37,44,color,.9);
    fx.glow(ctx,a,-vy,15,16,'#f3ffff',1);
    fx.glow(ctx,a,-vy,83,4,'#eaffe6',.81);
    for(let i=0;i<14;i++){
      const b=cycle(t*1.23+i*.192),side=Math.sin(i*71);
      const dx=a+b*(31*side-7),dy=b*(20+42*b)-vy;
      ctx.globalAlpha=(1-b)*Math.min(u*4,1)*fade;
      fx.streak(ctx,dx,dy,dx+side*2,dy+5,.67,color);
    }
    ctx.globalAlpha=.46*fade;
    fx.glow(ctx,a,21+top,170,41,color,.6);
    ctx.restore();
  }
  global.Harbor={current,wreck,launch,answer};
})(window);
