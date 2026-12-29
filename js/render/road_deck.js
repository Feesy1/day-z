(function(global){
  'use strict';
  let buffer;
  // Match the glassy surface to the painting. The live pose projection
  // is kept shallow enough to end behind the nearest lip.
  const surfaces={
    suburbs:    {height:8,wet:.32},highway:  {height:5,wet:.35},
    industrial: {height:5,wet:.34},slaughter:{height:3,wet:.38},
    downtown:   {height:8,wet:.37},docks:    {height:10,wet:.36},
    overpass:   {height:6,wet:.33},factory:  {height:7,wet:.30},
    subway:     {height:5,wet:.34},reactor:  {height:6,wet:.34},
    quarantine: {height:8,wet:.35}
  };
  let compiled;
  const shade=(col,k)=>{
    const part=n=>Math.min(255,Math.round((col>>n&255)*k));
    return '#'+((1<<24)|(part(16)<<16)|(part(8)<<8)|part(0)).toString(16).slice(1);
  };

  // Same perspective as the mesh vertex shader. Z and height are static,
  // so only one multiply per X changes when the camera travels.
  function compile(surface){
    const faces=[];
    const projected=([x,y,z])=>{
      const q=1080/(1080-z);
      return [x*q,(.345*z-y)*q,q];
    };
    function polygon(points,col,k,m=0,side=0,cylinder=null){
      const xy=points.flatMap(projected);
      const left=Math.min(...points.map(p=>p[0]));
      const right=Math.max(...points.map(p=>p[0]));
      const rect=points.length===4&&xy[1]===xy[4]&&xy[7]===xy[10]&&xy[0]===xy[9]&&xy[3]===xy[6]&&xy[2]===xy[8];
      let slice;
      if(m===8){
        const {baseline,scale}=global.RoadCast;
        const top=Math.max(points[2][1],points[3][1]),bottom=points[0][1];
        slice={from:surface.front-surface.back+baseline-top*scale,height:(top-bottom)*scale};
      }else if(m>=5){
        const top=points[2][1],bottom=points[0][1];
        const from=m===5?0:m===6?167:232-top*1.35;
        const to=m===5?160:m===6?204:232-bottom*1.35;
        slice={from:surface.front-surface.back+from,height:to-from};
      }
      faces.push({xy,left,right,col:shade(col,k),m,side,cylinder,rect,slice});
    }
    function face(a,b,c,d,col,k,m,side){
      if(m===1)return;
      polygon(d?[a,b,c,d]:[a,b,c],col,k,m,side);
    }
    function post(x,y,z,r,rt,h,col,n){
      const cap=[],ring=[];
      const angle=Math.PI*2/n;
      for(let j=0;j<n;j++){
        const a=angle*j;
        cap.push([x+rt*Math.cos(a),y+h,z+rt*Math.sin(a)]);
        ring.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);
      }
      for(let j=0;j<n;j++){
        const a=angle*j,b=a+angle*.5,next=(j+1)%n;
        const k=.45+.45*Math.max(0,Math.sin(a+.8))+(j===0?.34:0);
        const limit=(1080-z)*Math.sin(b)-r+(372.6-y)*(r-rt)/h;
        polygon([ring[j],ring[next],cap[next],cap[j]],col,k,0,0,{x,normal:Math.cos(b),limit});
      }
      polygon(cap,col,1.3);
    }
    global.RoadMesh.build(surface,{face,post});
    return {surface,faces};
  }

  function draw(ctx,e,w,surface){
    if(compiled?.surface!==surface)compiled=compile(surface);
    const cx=e.cameraX+w/2;
    const half=w*.59+22;
    const a=Math.floor((cx-half)/surface.w),b=Math.floor((cx+half)/surface.w);
    const train=surface.key==='train';
    const red=e.trainBrakeState==='brake'||(e.trainBrakeState==='warn'&&Math.sin(e.time*16)>.31);
    ctx.save();ctx.translate(cx,e.groundY);
    let last=null;
    for(let i=a;i<=b;i++){
      const dx=i*surface.w-cx;
      for(const q of compiled.faces){
        if(q.left+dx>half||q.right+dx< -half)continue;
        if(q.side && (q.left+dx)*q.side>0)continue;
        const cyl=q.cylinder;
        if(cyl && (dx+cyl.x)*cyl.normal>cyl.limit)continue;
        const v=q.xy,x=v[0]+v[2]*dx,y=v[1];
        if(q.slice){
          if(q.m===8&&!q.rect){
            // Preserve a chipped top and the taper in depth at both ends.
            const x1=v[3]+v[5]*dx,u=v[6]+v[8]*dx,a=v[9]+v[11]*dx;
            const y0=Math.min(v[7],v[10]),left=Math.min(x,a),right=Math.max(x1,u);
            ctx.save();ctx.beginPath();ctx.moveTo(x,y+.41);ctx.lineTo(x1,y+.41);
            ctx.lineTo(u,v[7]-.39);ctx.lineTo(a,v[10]-.39);ctx.closePath();ctx.clip();
            ctx.drawImage(surface.canvas,q.left,q.slice.from,q.right-q.left,q.slice.height,
              left-.3,y0-.4,right-left+.6,y-y0+.83);
            ctx.restore();continue;
          }
          const fromTop=q.m===6;
          const x1=fromTop?Math.min(x,v[9]+v[11]*dx):x;
          const x2=fromTop?Math.max(v[3]+v[5]*dx,v[6]+v[8]*dx):v[3]+v[5]*dx;
          ctx.drawImage(surface.canvas,q.left,q.slice.from,q.right-q.left,q.slice.height,
            x1,Math.min(y,v[7]),x2-x1+.25,Math.abs(y-v[7])+.62);
          continue;
        }
        if(q.m===4){
          const depth=surface.front-surface.back;
          ctx.drawImage(surface.canvas,0,depth,surface.w,surface.canvas.height-depth,
            x,v[7],v[3]-v[0]+.68,y-v[7]+.52);
          continue;
        }
        const col=q.m===3&&red?'#ff210a':q.col;
        if(col!==last)ctx.fillStyle=last=col;
        if(q.rect){
          ctx.fillRect(x,y,v[3]-v[0],v[7]-y);
        }else{
          ctx.beginPath();
          ctx.moveTo(x,y);
          for(let j=3;j<v.length;j+=3)ctx.lineTo(v[j]+v[j+2]*dx,v[j+1]);
          ctx.closePath();ctx.fill();
        }
      }
    }
    const art=global.ArtRemaster;
    if(global.ArtQuality?.level!=='low'){
      const d=global.District;
      const cool=surface.key==='reactor'&&(d.illumination(e)?.coolant||0)>.6;
      const hue=cool?'#57e5e4':surface.key==='slaughter'?'#86ceff':
        surface.key==='industrial'?'#7decac':surface.key==='reactor'?'#ff5e3a':'#ffa74f';
      ctx.globalCompositeOperation='lighter';
      for(const lamp of art._lampsCache)if(lamp.intensity>.03){
        const x=lamp.x-cx;
        d.glow(ctx,x,0,188,train?37:161,hue,lamp.intensity*.12);
        d.glow(ctx,x*1.14,train?13:58,203,19,hue,lamp.intensity*.14);
      }
      if(art._muzzleFloor>.04){
        d.glow(ctx,art._muzzleX-cx,10,148,train?23:101,'#ffb950',art._muzzleFloor*.25);
      }
    }
    ctx.restore();
  }

  // Stretch the narrow strip in world space before mirroring it. A sole
  // at road offset d must reappear at d, even though the actor is drawn
  // at -d in the upward-facing source camera. All actors share the strip.
  function mirror(lo,hi,k){
    return {lo,hi,k,shift:1+1/k,top:hi/k,bottom:lo/k,span:(hi-lo)/k};
  }
  const street=mirror(-35,47,.235),rail=mirror(-19,15,.109);
  function probe(train){return train?rail:street;}
  function reflectCamera(camera,ground,height,train){
    const p=probe(train);
    camera.top=ground+p.top;
    camera.stretch=height/p.span;
    camera.shift=p.shift;
  }
  function ripples(band,p,front,steps,time,alpha,motion){
    const h=(front-p.lo)/steps;
    for(let i=0;i<steps;i++){
      const end=p.lo+(i+1)*h, gap=i%3===2;
      const x=Math.sin(i*3.23+time)*(.34+Math.abs(end)*motion);
      const start=end-h*(gap?.77:1);
      const fade=Math.max(0,end/front);
      band(x,x,start,end,(start-p.lo)/(p.hi-p.lo),(end-p.lo)/(p.hi-p.lo),
        alpha*(1-fade*.88)*(gap?.58:1),0);
    }
  }

  function reflect(ctx,e,train,actorsEnd){
    const sp=global.SpineWebGL,roots=global.ZDPuppet?._activeRoots;
    if(!sp?.ready || !roots?.length || !actorsEnd)return;
    const quality=global.ArtQuality?.get().reflections;
    if(quality==='none')return;
    const full=quality==='full';
    // Fill from the newest bodies towards the oldest ones. Alex is always
    // retained, even if a blast leaves the scene full of loose fragments.
    const cap=full?(global.__IS_MOBILE_DEVICE__?12:16):1;
    if(!buffer){
      const canvas=document.createElement('canvas');
      canvas.height=66;
      const g=canvas.getContext('2d');
      const fade=g.createLinearGradient(0,0,0,66);
      fade.addColorStop(0,'#00051647');fade.addColorStop(.28,'#010618a8');fade.addColorStop(1,'#020613fe');
      const group={traverseVisible(visit){
        for(let i=this.start;i<this.end;i++)this.list[i].traverseVisible(visit);
      }};
      buffer={canvas,g,fade,stage:global.createCanvasStage(true),camera:{left:0,top:0},group};
    }
    const {canvas,g,stage,camera,group}=buffer,w=e.viewWidth,rw=Math.ceil(w*.34),y=e.groundY;
    group.list=roots;group.end=Math.min(actorsEnd,roots.length);
    group.start=Math.max(0,group.end-cap);
    if(canvas.width!==rw)canvas.width=rw;
    g.clearRect(0,0,rw,66);stage.setPixelRatio(rw/w);
    reflectCamera(camera,sp.viewH-y,66,train);
    stage.render(group,camera,g);
    ctx.save();ctx.translate(e.cameraX,y+1);ctx.scale(1,-1);
    project(e,train,full,canvasBands(ctx,g,buffer.fade,w));
    ctx.restore();
  }

  // The GPU and Canvas paths share source rows, contact points, ripples
  // and penumbra. v=0 is the sole, v=1 the upper edge of the mirror.
  function canvasBands(ctx,g,fade,w){
    const src=g.canvas;
    return (x0,x1,y0,y1,v0,v1,alpha,shade)=>{
      if(shade){
        g.globalCompositeOperation='source-in';g.fillStyle=fade;
        g.fillRect(0,0,src.width,src.height);g.globalCompositeOperation='source-over';
        ctx.transform(1,0,(x0-x1)/(y1-y0),1,0,0);
      }
      ctx.globalAlpha=alpha;
      ctx.drawImage(src,0,(1-v1)*src.height,src.width,(v1-v0)*src.height,x0,-y1,w,y1-y0);
    };
  }
  function project(e,train,full,band){
    const w=e.viewWidth;
    // Keep each reflection attached to the soles. Break it up in the water.
    const mat=surfaces[e.biomeKey]||surfaces.suburbs;
    const budget=full?1:.76;
    const opacity=(train ? .048:mat.wet*.36)*budget;
    const t=global.VfxSystem?.reduced ? 0 : e.time*2;
    const strip=probe(train);
    ripples(band,strip,train?14:47-mat.height*.8,train?4:8,t,opacity,.023);
    let dir=.08, intensity=0;
    const x=e.player?.x??e.cameraX+w/2;
    const art=global.ArtRemaster;
    for(const light of art._lampsCache){
      const dx=(x-light.x)/440;
      if(Math.abs(dx)>=1)continue;
      const amount=(1-dx*dx)**2*light.intensity;
      dir+=dx*amount;intensity+=amount;
    }
    const shot=art._muzzleFloor*(global.VfxSystem?.reduced ? .12 : .46);
    dir+=shot*Math.max(-1,Math.min(1,(x-art._muzzleX)/100));
    const skew=(train ? .54:1.04)*dir/(.45+intensity);
    band(strip.lo*skew,strip.hi*skew,strip.lo,strip.hi,0,1,Math.min(.36,.17+intensity*.09+shot*.21)*budget,1);
  }
  global.RoadDeck={draw,reflect,project,canvasBands,reflectCamera,ripples,probe};
})(window);
