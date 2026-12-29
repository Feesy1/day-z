// Rolled steel drums. The wrap is authored in arc-length coordinates. Camera
// azimuth, the ribs, the two threaded plugs and shot holes share the same axis.
(function(global){
  'use strict';
  const {sin,cos,min,max,abs,atan2,PI,exp}=Math;
  const {seed,line,oval,path,glow,clamp}=global.District;
  const TAU=2*PI,focal=1080,ink='#190f1b';
  const types=[
    ['#641f22','#ac3724','#ce5634','#f39e4c'],
    ['#5c2225','#ab3028','#cf4a35','#ead395'],
    ['#602126','#9e2925','#c94432','#dbad69'],
    ['#632021','#b23721','#d35537','#eabe61']
  ];
  const enamel=new Map(),plates=new Map(),shafts=new Map(),broken=new WeakMap();

  function type(b){
    if(b.pier)return 1;
    const k=global.GameEngine.biomeKey;
    if(k==='reactor'||k==='quarantine'||k==='industrial')return 2;
    if(k==='docks'||k==='overpass'||k==='factory')return 3;
    return 0;
  }
  function sheet(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const g=c.getContext('2d');
    g.lineJoin='round';g.lineCap='round';
    return g;
  }
  function block(c,x,y,w,h,tone){
    c.fillStyle=tone;c.fillRect(x,y,w,h);
  }
  function flame(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);
    c.beginPath();c.moveTo(-2,9);
    c.bezierCurveTo(-7,8,-11,2,-7,-4);
    c.quadraticCurveTo(-7,-1,-4,-1);
    c.bezierCurveTo(-1,-6,-5,-9,-3,-12);
    c.quadraticCurveTo(3,-9,4,-3);
    c.quadraticCurveTo(7,-4,6,-7);
    c.bezierCurveTo(12,1,7,9,2,9);
    c.quadraticCurveTo(6,5,.3,.2);
    c.quadraticCurveTo(1,4,-2,5);
    c.lineTo(-3,3);c.quadraticCurveTo(-5,7,-2,9);
    c.fillStyle=col;c.fill();line(c,-7,11,7,11,col,1.7);
    c.restore();
  }
  function wrap(v){
    if(enamel.has(v))return enamel.get(v);
    const c=sheet(512,270),r=seed(72652+v*82676),[dark,mid,red,yellow]=types[v];
    c.translate(256,0);c.scale(3.2,3);
    const fill=c.createLinearGradient(0,0,0,90);
    for(const [u,col] of [[0,dark],[.08,red],[.25,mid],[.34,dark],[.47,mid],
      [.56,red],[.69,dark],[.79,mid],[1,'#371723']])fill.addColorStop(u,col);
    block(c,-82,0,164,90,fill);
    // Folded seam, rust pits and dried wash below the two pressed ridges.
    for(const x of [-43,52]){
      block(c,x,0,2,90,ink);block(c,x+1.6,0,1.34,90,'#ec8e50');
      for(let y=2;y<90;y+=6)line(c,x,y,x+1,y+1,'#53342f',1.2);
    }
    for(let i=0;i<31;i++){
      const x=r()*139-70,y=i%3*31+1;
      path(c,[x,y,x+r()*4-2,y+r()*26,x+r()*7,y],'#380f1842');
    }
    if(v===0||v===3){
      block(c,-80,29,160,29,v?'#42232a':'#791d20');
      c.save();c.beginPath();c.rect(-80,31,160,25);c.clip();
      for(let i=-6;i<=6;i++){
        const a=i*13-6;
        if(abs(i)>1)path(c,[a+1,31,a+9,31,a,56,a-8,56],i%2?'#e49545':'#d99b4c');
      }
      c.restore();
      if(v===3){
        path(c,[0,30,17,43,0,58,-17,43],yellow,ink,1.2);
        flame(c,.1,44,.84,ink);
      }else flame(c,0,43.5,1.05,'#ffc269');
    }else{
      block(c,-80,30,160,26,v===1?'#e4be8b':'#241c25');
      if(v===2)for(let y of [31,54])block(c,-80,y,160,1,'#cfb26e');
      path(c,[-18,44,0,29,18,44,0,59],v===1?'#f7ab39':'#e5bf74',ink,2.1);
      flame(c,0,44,.88,ink);
      for(const x of [-34,34]){
        for(let i=-1;i<2;i++)block(c,x-4,43+i*3,8+i,1.28,v===2?'#b4b1a3':'#4a2a27');
      }
    }
    if(v===2){
      block(c,-21,68,34,10,'#b19b7c');
      for(let j=0;j<12;j++)block(c,-19+j*2.52,69,j%3?1:1.75,7,'#4e3635');
    }
    for(let j=0;j<6;j++){
      const y=5+r()*14;
      line(c,7+j*3,y,13+j*3,y-1,'#df9f6b8f',.68+r());
    }
    for(let j=0;j<59;j++){
      const x=r()*142-71,y=r()*86+2;
      if(abs(x)<12&&y>31&&y<55)continue;
      const w=1.5+r()*5.4;
      path(c,[x,y,x+w,y-.7,x+w*.35,y+1.6,x+1,y+r()*4],j%4?'#381b2368':'#e7bd797d');
    }
    for(let j=0;j<350;j++){
      const x=r()*157-78,y=r()*90;
      block(c,x,y,.3+r()*1.92,.26+r()*.92,j%4?'#2e111a4e':'#fbb07b69');
    }
    for(const y of [1,28,60,88]){
      block(c,-82,y-1,164,5,'#160d18bd');
      block(c,-82,y+3.6,164,1.1,'#e4794b8c');
      for(let i=0;i<52;i++){
        const x=r()*142-71;
        block(c,x,y-1+r()*6,1+r()*3.6,.7+r()*2,i%5?'#120d1a81':'#f6c88085');
      }
    }
    enamel.set(v,c.canvas);
    return c.canvas;
  }
  // An anisotropic highlight on the paint. The view and the street light
  // move independently of the decal printed on the cylinder.
  function blade(warm){
    const v=warm?1:0;
    if(shafts.has(v))return shafts.get(v);
    const c=sheet(108,186),f=c.createLinearGradient(0,0,108,0);
    const tone=warm?'#ff9651':'#fff3ce';
    for(const [a,q] of [[0,'00'],[.26,'21'],[.38,'5b'],[.4,'39'],[.47,'a1'],
      [.49,'f2'],[.52,'ad'],[.62,'46'],[.84,'12'],[1,'00']])f.addColorStop(a,tone+q);
    block(c,0,0,108,186,f);c.globalCompositeOperation='destination-out';
    const r=seed(79836);
    for(let i=0;i<67;i++)block(c,r()*86,r()*186,10+r()*20,.6+3*r(),'#0000006c');
    shafts.set(v,c.canvas);return c.canvas;
  }
  function lid(v){
    if(plates.has(v))return plates.get(v);
    const c=sheet(196,196);
    c.translate(98,98);c.scale(3,3);
    const sweep=c.createLinearGradient(-18,-31,17,26);
    sweep.addColorStop(0,'#2c2029');sweep.addColorStop(.33,types[v][0]);
    sweep.addColorStop(.74,types[v][1]);sweep.addColorStop(1,'#471c23');
    oval(c,0,0,32,32,ink);
    oval(c,0,0,30.5,30.5,'#db8762');
    oval(c,0,0,29.3,29.3,'#211520');
    oval(c,0,.7,27.2,27.2,sweep);
    const r=seed(321511+v);
    for(let i=0;i<96;i++){
      const a=TAU*r(),b=23*r();
      block(c,cos(a)*b,sin(a)*b,1+r()*4,1+r(),i%3?'#230f2371':'#da88718e');
    }
    c.beginPath();c.arc(0,1,26.6,.05,PI-.17);c.lineWidth=1.4;c.strokeStyle='#ed9660';c.stroke();
    c.beginPath();c.arc(0,0,30.1,3.8,5.1);c.lineWidth=2;c.strokeStyle='#ffc181';c.stroke();
    c.beginPath();c.arc(0,0,29.1,1.73,2.44);c.lineWidth=2;c.strokeStyle='#e49d68';c.stroke();
    plates.set(v,c.canvas);return c.canvas;
  }
  // Axis X is the drum's centre at floor level. Z points toward the
  // viewer. Each point is projected with the same horizon as RoadWorld.
  function rim(c,off,h,r,fill,edge,skip=false){
    c.beginPath();
    // A horizontal circle projects to an ellipse. Its centre shifts
    // slightly in the direction of the tilt, especially at screen edges.
    const q=r/focal,stretch=1/(1-q*q),width=r*Math.sqrt(stretch);
    const shift=off*q*stretch,drop=(.345-h/focal)*r*stretch;
    const start=atan2(shift,width);
    c.save();c.transform(width,0,shift,drop,shift*q,-h+drop*q);
    c.arc(0,0,1,start,start+(skip?PI:TAU));c.restore();
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.stroke();}
  }
  function plug(c,off,h,u,z,r){
    const k=focal/(focal-z),x=(off+u)*k-off,y=(.345*z-h)*k;
    const rx=r*k,ry=rx*.34;
    oval(c,x,y,rx+1.6,ry+1.4,ink);
    block(c,x-rx-.95,y-r*.61,rx*2+1.9,r*.65,ink);
    block(c,x-rx+.71,y-r*.56,rx*1.7,r*.56,'#665457');
    oval(c,x,y-r*.54,rx+1.25,ry+1,ink);
    oval(c,x,y-r*.56,rx,ry,'#dcac7a');
    line(c,x-r*.54,y-r*.7,x+r*.44,y-r*.5,ink,1.35);
  }
  function cap(c,off,h,r,v,rotation){
    const q=r/focal,stretch=1/(1-q*q),s=r/30;
    const drop=.345-h/focal;
    c.save();
    c.transform(s*Math.sqrt(stretch),0,off*q/30*stretch,s*drop*stretch,
      off*q*q*stretch,-h+drop*r*q*stretch);
    c.drawImage(lid(v),-32.667,-32.667,65.334,65.334);
    c.restore();
    for(const dir of [1,-1]){
      const a=(dir>0?1.99:-1.23)+rotation;
      plug(c,off,h,r*.55*sin(a),r*.55*cos(a),dir>0?5.8:3.2);
    }
  }
  const shadeCache=new Map();
  function sheen(c,r,h,v,off,b){
    const low=global.ArtQuality?.level==='low';
    let shade=shadeCache.get(v);
    if(!shade){
      const ctx=sheet(146,202);
      const f=ctx.createLinearGradient(0,0,146,0);
      for(const [a,q] of [[0,'d5'],[.13,'25'],[.27,'08'],[.42,'00'],
        [.53,'18'],[.61,'5c'],[.7,'73'],[.81,'99'],[.93,'a3'],[1,'33']])f.addColorStop(a,'#170d27'+q);
      block(ctx,0,0,146,202,f);shade=ctx.canvas;shadeCache.set(v,shade);
    }
    c.drawImage(shade,-r,-h,r*2,h+6);
    let lamp=0,base=-.47,lev=0;
    const art=global.ArtRemaster,blast=global.Detonation.light;
    if(b){
      for(const f of art._lampsCache){
        if(!f.intensity)continue;
        const u=f.x-b.x;
        const a=f.intensity/(1+.000031*u*u);
        lamp+=a;
        if(a>lev){lev=a;base=max(-.71,min(.71,u/263));}
      }
      const dx=blast.x-b.x;
      const hot=blast.power/(1+.000027*dx*dx);
      const shot=art._muzzleX-b.x,fire=art._muzzleFloor/(1+.000036*shot*shot);
      lamp+=hot+fire;
      if(fire>lev||hot>lev)base=(hot>fire?dx:shot)>0?.61:-.61;
    }
    const alpha=c.globalAlpha;
    c.globalCompositeOperation='lighter';
    c.globalAlpha=alpha*.41;
    c.drawImage(blade(false),r*(-.89+off*.00026),-h,r*.73,h+5);
    if(!low&&lamp>.03){
      c.globalAlpha=alpha*min(.68,.57*lamp);
      c.drawImage(blade(true),r*(base-.39),-h,r*.78,h+6);
      c.globalAlpha=alpha*min(.126,.082*lamp);
      block(c,-r,-h,r*2,h+8,'#ffb356');
    }
    c.globalAlpha=alpha;
    c.globalCompositeOperation='source-over';
  }
  function band(c,off,y,r,v){
    c.lineWidth=4.2;rim(c,off,y-.7,r,null,ink,true);
    c.lineWidth=2.3;rim(c,off,y+.46,r,null,v===2?'#9a8180':'#a44f35',true);
    c.lineWidth=1.04;rim(c,off,y+1.22,r,null,v===2?'#e1ca99':'#e89762',true);
  }
  function cylinder(c,v,off,rot,bar){
    const h=v===1?90:86,r=v===1?32:30;
    const a=atan2(-off,focal),rx=r*Math.sqrt((focal*focal+off*off)/(focal*focal-r*r));
    const left=off*r*r/(focal*focal-r*r)-rx;
    const right=left+2*rx;
    const limit=Math.acos(r/Math.hypot(focal,off));
    const art=wrap(v),steps=global.ArtQuality?.level==='low'?17:24;
    c.save();c.lineJoin='round';c.lineCap='round';
    block(c,left-1.6,-h,right-left+3.2,h,ink);
    rim(c,off,0,r,ink,null);
    let u=0,from=0,top=0,base=0;
    // Connect neighbouring rulings of the curved wall. The two plug
    // positions rotate with the artwork, but the specular streak does not.
    for(let j=0;j<=steps;j++){
      const theta=a+limit*(2*j/steps-1);
      const z=r*cos(theta),k=focal/(focal-z);
      const x=(off+r*sin(theta))*k-off,y=(.345*z-h)*k;
      const v0=256+(theta-rot)*96;
      if(j&&x>from+.02){
        c.save();
        const dx=x-from,extra=min(.41,dx*.32);
        c.transform(1,(y-top)/dx,0,1,from,top);
        c.drawImage(art,u,0,v0-u,270,0,0,dx+extra,base-top+.54);
        c.restore();
      }
      from=x;top=y;u=v0;base=.345*z*k;
    }
    c.save();
    c.beginPath();c.rect(left,-h,right-left,h+3.4);c.clip();
    sheen(c,rx,h,v,off,bar);c.restore();
    band(c,off,1,r+.6,v);
    band(c,off,h*.33,r+1.15,v);
    band(c,off,h*.69,r+1.15,v);
    cap(c,off,h,r,v,rot);
    band(c,off,h-.47,r+.21,v);
    c.restore();
  }

  const masks=new Map();
  function shadow(v){
    if(masks.has(v))return masks.get(v);
    const g=sheet(80,115);
    g.translate(40,102);cylinder(g,v,0,0,null);
    masks.set(v,g.canvas);
    return g.canvas;
  }
  const quietMotion=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  function leak(c,b,off,rot,t,r){
    const from=b.strikeFrom||1,age=max(0,t-(b.strikeAt??t));
    const k=clamp(1-b.hp/b.maxHp);
    const quiet=quietMotion?.matches;
    const theta=rot-from*.63,z=r*cos(theta),s=focal/(focal-z);
    const x=(off+r*sin(theta))*s-off, y=(.345*z-47)*s;
    const w=2.8+3.1*k;
    c.save();c.translate(x,y);
    c.scale(max(.47,cos(theta-atan2(-off,focal))),1);
    oval(c,0,.7,1.31*w,1.22*w,'#ad6437');
    path(c,[-w*1.6,-w*.5,-w*.2,-w,-w*.1,-w*2,w*.48,-w,w*1.72,-w*.86,
      w,w*.35,w*1.22,w*1.34,w*.08,w*.86,-w*1.5,w,-w*.75,0],'#60322f',ink,.85);
    oval(c,0,0,w,w*.9,ink);
    line(c,-w,-w*.72,-w*.6,-w*1.1,'#ffb979',1.45);
    line(c,w*.65,w*.65,w*.41,w*1.09,'#f19554',1.5);
    const end=quiet?35:40*clamp(age*2.9);
    path(c,[-2,w-1,-1.3,end*.36,-.75,end,.3,end-3,.6,end*.37,2,w-1],'#2d1519d4');
    if(!quiet){
      const f=clamp(1-age*4.8);
      for(let j=0;j<3;j++){
        const a=(t*1.87+j*.331)%1;
        const u=-from*(3+11*k+f*46)*(1-(1-a)**2),v=a*a*39-4*a;
        oval(c,u,v,1.4+f,1.8+a,'#36202b');
        line(c,u-1,v,u-.8,v-1.6,'#ef8150',1.16);
      }
    }
    const hot=quiet?.52:.55+.19*sin(18*t)+.26*clamp(1-age*6);
    glow(c,0,0,54,34,'#eb561a',hot*k);
    oval(c,0,-.8,w*.59,w*.44,k>.57?'#feab39':'#b54d29');
    if(k>.44)oval(c,-.6,-1.4,w*.35,w*.21,'#ffe7a4');
    c.restore();
  }
  function draw(c,b,time){
    const e=global.GameEngine,x=b.x,off=x-e.cameraX-e.viewWidth*.5;
    const quiet=quietMotion?.matches,v=type(b);
    const age=time-(b.strikeAt??-10),dir=b.strikeFrom||1;
    const kick=age>=0&&age<.52&&!quiet?dir*exp(-9*age)*sin(32*age):0;
    const rot=b.pier?0:.19*sin(x*.057)+.07*kick;
    const hole=!b.pier&&b.hp<b.maxHp;
    if(hole){
      const t=quiet?1:clamp(age*1.8);
      const sign=dir>0?-1:1;
      oval(c,x+sign*21,b.y+2,6+t*22,2.1+t*3.1,'#0c0b18bf');
      line(c,x+sign*26,b.y+4,x+sign*(31+8*t),b.y+3,'#b5583657',1.73);
    }
    global.PropDepth.ground(c,x,b.y,shadow(v),b.pier?115:110,b.pier?39:37,b.hitFlash>0);
    c.save();c.translate(x,b.y-7);
    if(kick)c.rotate(.084*kick);
    cylinder(c,v,off,rot,b);
    if(hole)leak(c,b,off,rot,time,30);
    if(b.hitFlash>0){
      c.globalCompositeOperation='lighter';
      glow(c,-dir*11,-38,119,124,'#ff762b',min((global.VfxSystem.reduced||quiet)?.13:.54,b.hitFlash*9));
    }
    c.restore();
  }
  function available(){
    return !global.ArtRemaster?._classic&&global.GameEngine.biomeKey!=='art_test';
  }

  // The barrel leaves collision immediately. The lid, two scraps of torn
  // wall and bottom ring keep their own visual paths on the same road.
  function remember(b){
    if(b.pier||!available())return;
    const e=global.GameEngine;
    const key=e.barrels;
    let group=broken.get(key);
    if(!group){group=[];broken.set(key,group);}
    if(group.length>=18)group.shift();
    group.push({x:b.x,t:e.time,sign:b.strikeFrom||1,v:type(b)});
  }
  global.EventBus.on('barrel:break',remember);
  function debris(c,e,left,right){
    const group=broken.get(e.barrels);
    if(!group)return;
    const quiet=quietMotion?.matches;
    for(const a of group){
      if(a.x<left-210||a.x>right+210||a.t>e.time)continue;
      const t=e.time-a.t,u=quiet?1:clamp(t/.78);
      c.save();c.translate(a.x,e.groundY);
      oval(c,0,1,44,9,'#0b0c1ad4');
      const ring=(quiet||global.VfxSystem.reduced)?0:clamp(1-t/.56);
      path(c,[-35,-2,-37,-16,-26,-10,-20,-28,-16,-19,-10,-21,0,-6,9,-11,
        14,-23,18,-7,26,-18,31,-13,36,-19,32,1,17,5,-19,6],'#47232a',ink,2.4);
      oval(c,0,-3,31,7,ink);
      oval(c,0,-2,26,4,'#352028');
      line(c,-23,4,0,6,'#b85c32',1.5);
      if(t<3.8&&!quiet&&!global.VfxSystem.reduced){
        glow(c,0,2,152,23,'#f45c13',clamp(1-t/3.8)*.49);
        for(let i=0;i<5;i++){
          const x=-24+i*12,h=clamp(1-t/3.3)*(.5+.32*sin(t*12+i*7));
          line(c,x,-4,x-2,-5-h*12,'#d64818',h*3+.6);
          glow(c,x,-4,23,39,'#fd6c1b',h);
        }
      }
      for(const sign of [-1,1]){
        const f=quiet?1:clamp(t/(sign===1?.59:.84));
        const x=sign*(34+f*(sign===1?138:85)),y=7-34*(1-f)-f*(1-f)*(sign===1?396:256);
        oval(c,x,7,14,2,'#0b101977');
        c.save();c.translate(x,y);c.rotate(sign*f*9.34);
        path(c,[-15,-4,7,-8,14,-4,9,-1,18,3,-4,2,-11,5],'#49232b',ink,1.6);
        line(c,-12,-3,6,-6,'#af4a2d',1.65);c.restore();
      }
      const dx=a.sign*(u*163+(quiet?1:clamp((t-.78)*4))*24);
      const bounce=clamp((t-.78)/.23);
      const height=92*(1-u)+u*(1-u)*607+(quiet?0:bounce*(1-bounce)*58);
      oval(c,dx,2,20,3,'#0c101b9c');
      c.translate(dx,-height);c.rotate(.48*sin(u*TAU*1.8)*(1-u));
      const flip=cos(Math.acos(.29)+TAU*u*(2.92-.92*u)+.33*sin(PI*bounce));
      c.scale(1,max(.08,abs(flip)));
      oval(c,0,4,30,30,ink);
      c.drawImage(lid(a.v),-31,-31,62,62);
      if(flip<0||u>.88)oval(c,0,0,29,29,'#1c19259f');
      if(ring>0)glow(c,0,0,79,79,'#ff9220',ring*.42);
      c.restore();
    }
  }
  // Aim at the printed flame on the curved front, including trolley lift.
  function target(e,x,y){
    const k=focal/(focal-32),off=x-e.cameraX-e.viewWidth*.5;
    return {x:x+off*(k-1),y:y-6+(.345*32-44)*k};
  }
  global.FuelDrum={available,draw,debris,target};
})(window);
