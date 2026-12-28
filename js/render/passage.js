(function(global){
  'use strict';
  const D=global.District;
  const {path,line,oval,glow}=D;
  const ink='#0b131e', mint='#68ffce', yellow='#ffc35a';
  const clamp=k=>Math.min(1,Math.max(0,k));
  const ease=f=>f*f*(3-2*f);
  const ru=()=>global.I18n.getLang()==='ru';
  function rect(c,x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function board(c,x,y,w,h,fill,edge=ink,stroke=2){
    rect(c,x,y,w,h,fill);
    c.strokeStyle=edge;c.lineWidth=stroke;c.strokeRect(x,y,w,h);
  }
  function label(c,x,y,title,size,col,max=214,align='center'){
    c.fillStyle=col;c.textAlign=align;c.font='bold '+size+'px Oswald, "Arial Narrow", sans-serif';
    c.fillText(title,x,y,max);
  }
  function bolt(c,x,y,r=2){
    oval(c,x,y,r+1.25,r+1.25,ink);oval(c,x,y-.66,r,r,'#72848a');
    line(c,x-r+.4,y,x+r-.4,y-.6,'#25323c',.85);
  }
  function beam(c,x,y,w,h,top='#46525c',face='#202c3b'){
    board(c,x,y,w,h,face);
    rect(c,x+1,y+1,w-2,3,top);rect(c,x+1,y+h-5,w-2,3,'#101722');
    bolt(c,x+7,y+h*.47,1.75);bolt(c,x+w-7,y+h*.47,1.75);
  }
  function stripes(c,x,y,w,h,col=yellow){
    rect(c,x,y,w,h,ink);
    for(let i=0;i+16<=w;i+=15)
      path(c,[x+i,y+h,x+i+8,y,x+i+15,y,x+i+7,y+h],col);
  }
  function chevron(c,x,y,h,col){
    path(c,[x,y-h,x+h*.5,y-h,x+h*1.41,y,x+h*.5,y+h,x,y+h,x+h*.78,y],col);
  }
  // An adjacent district never runs AI or reads the frame buffer.
  // Its camera uses the same local origin as the next playable encounter.
  function describe(e,gate,next,past){
    const m=next||past||e.dayConfig;
    const train=m.type==='subway_train';
    if(next){
      const size=Math.max(5800,e.viewWidth+3200,m.arenaWidth||0);
      gate=global.PlayerSystem.startX(m,size)-e.journey.after.length;
    }
    const preview=Object.create(global.GameRenderer);
    preview._stageProjection={};preview._bgDepthGrad=null;
    // The preview owns its lights. Updating the neighbouring street must
    // never replace the three lamps used by the actors on this side.
    const previewLight=Object.create(global.ArtRemaster);
    previewLight._lampsCache=[{},{},{}];previewLight._accentCache={};
    previewLight._lastTime=0;previewLight._muzzleFloor=0;
    const v={
      ahead:!!next,previewLight,sceneryAt:!next&&!past?e.journey.sceneryAt:0,
      gate,mode:'campaign',active:true,preview:true,dayConfig:m,biomeKey:m.biome,train,
      player:{x:gate,y:e.groundY,facing:1},base:next?0:e.time,elapsed:next?0:e.elapsed,
      shore:next&&e.journey.after.ferry?global.FerryRun.scene(gate):next||past?null:e.shore||e.journey.ferry,trainScrollX:next||past?0:e.trainScrollX,
      rail:train?{}:null,trainSpeedMult:next||past?0:e.trainSpeedMult,trainBrakeState:'cruise',getActiveBoss:()=>null,
      renderer:preview,projection:preview._stageProjection
    };
    if(next){
      const post=e.journey.after;
      const journey={entry:gate,site:gate+post.length,post,mode:'road',patrol:post.number||0};
      const model={journey,dayConfig:m,barrels:[]};
      global.March.create(model,journey);
      global.Wire.install(model,journey);
      v.cable=journey.cable;
      global.TrailKit.rank(model);
      global.TrailKit.place(model,journey);
      v.delivery=journey.delivery;
    }else if(!past){
      v.door=e.journey.approach;
      v.vats=global.PropsSystem.drone?.vats;
      v.grid=e.journey.grid;
      v.roof=e.journey.roof;
      D.follow(e,v);
      global.RoadScatter.follow(e,v);
    }
    return v;
  }
  function edge(e){
    const t=e.journey,forward=e.atExit||t.roof?.dockingAt!=null;
    const x=forward?t.gate:t.entry;
    if(!forward&&(!t.post.length||e.cameraX>x+341))return;
    if(!forward&&!t.before){
      const prev=global.Itinerary.stops[t.post.index-1];
      if(!prev)return;
      t.before=describe(e,x,null,global.Itinerary.mission(prev.id));
    }
    if(e.cameraX+e.viewWidth<x-341)return;
    const near=forward?(t.ahead??=describe(e,x,t.next)):t.before;
    return {x,forward,near};
  }
  function cut(c,e,x,out){
    const w=e.viewWidth,h=e.viewHeight;
    const mid=e.cameraX+w/2;
    const y=e.groundY;
    const project=dy=>mid+(x-mid)*(1+dy/372.6);
    const bound=e.cameraX+(out?w+42:-42);
    c.beginPath();c.moveTo(bound,-22);c.lineTo(project(-44),-22);
    c.lineTo(project(-44),y-44);c.lineTo(project(h-y+22),h+22);
    c.lineTo(bound,h+22);c.closePath();c.clip();
  }
  function neighbour(c,e,gate){
    const {near:v,x,forward}=gate;
    const w=e.viewWidth,h=e.viewHeight;
    const y=e.groundY;
    const r=v.renderer;
    const biome=global.GameData.BIOMES[v.biomeKey];
    v.cameraX=e.cameraX-x+v.gate;v.viewWidth=w;v.viewHeight=h;
    v.player.x=e.player.x-x+v.gate;v.groundY=v.player.y=y;
    v.time=forward?Math.max(0,e.time-(e.journey.roof?.dockingAt??e.journey.wonAt)):v.base+e.time;
    v.localOffset=v.gate-x;
    c.save();cut(c,e,x,forward);c.translate(e.cameraX,0);
    if(v.shore){
      global.PierStage.background(c,v,w,h);
    }else{
      const bg=global.GameRenderer._getSeamlessBg(biome.bg);
      if(bg){
        const scroll=v.cameraX*(v.train?1:.8668)+(v.train?v.trainScrollX:0);
        r._drawSeamlessBg(c,w,h,bg,scroll,biome.tint,y,v);
        const top=y-83;
        c.drawImage(r._getCurbGradStrip(h-top),0,top,w,h-top);
        v.previewLight.renderCampaignAtmosphere(c,w,h,v,y,scroll,v.train);
        c.translate(-v.cameraX,0);
        if(v.train)r._drawSubwayTrainDeck(c,v,y,v.time);
        global.RoadWorld.draw(c,v,w,h,bg,v.train);
        if(v.roof){
          global.RoofPass.deck(c,v,v.roof);
          global.RoofPass.draw(c,v,v.roof);
        }
        if(v.cable)global.WirePass.back(c,v,v.cable);
        if(v.delivery)drop(c,v,v.delivery);
        if(!forward)fittings(c,v,v.door,v.vats,v.grid);
      }
    }
    c.restore();
  }
  // Join the depth-projected decks with bolted plates. The line at y=0
  // is the actual contact point, independent of screen size and zoom.
  function plates(c,x0,cx,maxY,detail,deck){
    const x=(dx,y)=>cx+(x0+dx-cx)*(1+y/372.6);
    const far=-48,front=Math.min(deck?21:63,maxY+12),half=deck?86:78;
    function strip(lo,hi,a,b,col,edge,size){
      path(c,[x(lo,a),a,x(hi,a),a,x(hi,b),b,x(lo,b),b],col,edge,size);
    }
    strip(-half,half,far,front,'#3b454d',ink,3);
    for(let i=-1;i<=1;i++){
      const left=i*42-20;
      strip(left,left+40,far,front,'#35424a','#141e29',1.8);
      strip(left+1,left+3,far,front,'#7c8581');
      strip(left+37,left+40,far,front,'#19232e');
      for(let y=-39;y<front-6;y+=10){
        strip(left+5,left+34,y,y+2.6,'#131d27');
        strip(left+5,left+34,y+2.5,y+3.4,'#606d71');
      }
    }
    for(const dir of [-1,1]){
      const left=dir*69;
      strip(left-5,left+5,far,front,'#131f28');
      for(let y=far+4;y<front-5;y+=14)strip(left-3,left+3,y,y+9,detail);
      for(const y of [far+7,front-7])bolt(c,x(left,y),y,1.4);
    }
    strip(-half,half,front-3,front,'#a1a39a');
    if(front<maxY){
      const end=maxY+20;
      strip(-half,half,front,end,'#16202a',ink,2);
      if(!deck){
        for(let j=-1;j<2;j++)strip(43*j-15,43*j+15,front+4,end,'#2c3640',ink,2);
        return;
      }
      // The deep end of a bridge is a bolted abutment, parallel to the
      // projected seam on both sides. The conduits continue below the view.
      for(const n of [-1,1]){
        strip(n*67-14,n*67+14,front+2,end,'#445156',ink,2);
        strip(n*67-10,n*67-6,front+2,end,'#7c8984');
        strip(n*67+6,n*67+13,front+2,end,'#2b363f');
        strip(n*28-9,n*28+9,front+3,end,'#293948','#070f18',3);
        strip(n*28-6,n*28-3,front+5,end,n<0?'#ab713e':'#647988');
      }
      strip(-6,6,front+5,end,'#0b151f',ink,2);
      strip(-3,-1,front+5,end,'#798480');
      for(let n=0,y=front+2;y<end;n++,y+=74+5*n){
        strip(-85,85,y+4,y+29,'#080e18');
        strip(-85,85,y,y+21,'#495761',ink,2);
        strip(-84,84,y+1,y+4,'#98a6a4');
        strip(-85,85,y+16,y+20,'#25323e');
        strip(-51,51,y+5,y+17,'#171e23');
        for(let i=-43;i<43;i+=15)
          path(c,[x(i-5,y+16),y+16,x(i+2,y+6),y+6,x(i+10,y+6),y+6,x(i+3,y+16),y+16],n?'#ab753e':'#efb557');
        for(const h of [-69,69])bolt(c,x(h,y+10),y+10,1.9+y*.004);
        if(n===0){
          strip(-43,43,y+24,y+39,'#131f28',ink,1);
          strip(-37,37,y+28,y+32,detail);
          glow(c,x(0,y+30),y+30,91,42,detail,.15);
        }
      }
    }
  }
  function arch(c,e,gate){
    const {x,forward,near}=gate,t=e.journey;
    const post=forward?t.after:t.post;
    const number=t.number+(forward?1:0);
    const w=e.viewWidth,y=e.groundY,time=forward?near.time:D.clock(e);
    const cx=e.cameraX+w*.5;
    const deck=near.train||e.dayConfig.type==='subway_train';
    const kind=deck?1:post.index%3;
    const mark=kind===1?'#73dbff':kind===2?'#ffbf57':'#61ffcb';
    const lit=.8+.14*Math.cos(time*4.4);
    const anchor=cx+(x-cx)*(1-44/372.6);
    const delta=anchor-x;
    // Leave room above for ammunition and below for the reload bar.
    const signH=Math.round(Math.max(140,Math.min(277,y-181)));
    c.save();c.translate(x,y);
    plates(c,0,cx-x,e.viewHeight-y,mark,deck);
    c.translate(delta,-44);
    // Thick side view of the joint between outdoor blocks, tunnels and
    // service bays. This covers the meeting line of the two sky layers.
    rect(c,-34,-y-5,68,y+8,'#0e1927');
    rect(c,-24,-y-5,38,y+5,'#2e3946');
    rect(c,14,-y-5,11,y+5,'#465567');
    rect(c,-27,-y-5,5,y+5,'#566878');
    for(let h=-23;h>-y;h-=82){
      if(kind===1){
        rect(c,-16,h-72,11,77,'#0b1720');rect(c,-13,h-70,3,71,'#657584');
        line(c,-1,h-72,11,h-73,ink,5);
      }else{
        line(c,-21,h-3,12,h-72,'#060f1a',12);
        line(c,-21,h-3,12,h-72,'#54616a',5.7);
      }
      beam(c,-35,h-14,70,14);
    }
    const y0=-signH;
    // Cantilever with a powered green signal and a hanging district sign.
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      path(c,[15,y0-161,159,y0-54,138,y0-54,15,y0-139],'#4b5762',ink,3);
      line(c,19,y0-153,148,y0-53,'#84908e',3);
      line(c,38,y0-126,38,y0-58,ink,4);
      line(c,101,y0-82,101,y0-47,ink,4);
      c.beginPath();c.moveTo(163,y0-53);c.quadraticCurveTo(249,y0-5,412,y0-131);
      c.strokeStyle=ink;c.lineWidth=4;c.stroke();
      c.restore();
    }
    beam(c,-174,y0-58,348,18);
    board(c,-139,y0-39,278,48,'#182633',ink,4);
    board(c,-135,y0-35,270,40,'#162634','#96a59e',1.4);
    rect(c,-131,y0-31,40,32,mark);
    label(c,-111,y0-7,String(number).padStart(2,'0'),20,ink,35);
    const name=post.name[ru()?0:1].toUpperCase();
    label(c,6,y0-7,name,20,'#f3f5d9',177);
    chevron(c,102,y0-15,11,mark);
    for(const side of [-1,1]){
      beam(c,side*152-11,y0-44,22,47);
      oval(c,side*152,y0-20,7.5,12,ink);
      oval(c,side*152,y0-20,4.7,7.8,mint);
      glow(c,side*152,y0-20,36,33,mint,.46*lit);
      glow(c,side*152,y0-7,37,77,mint,.098);
    }
    for(const side of [-1,1]){
      rect(c,side*25-2,y0+11,4,signH-49,mark);
      board(c,side*25-5,-92,10,57,'#1c2633');
      for(let j=0;j<4;j++)rect(c,side*25-3,-88+j*13,6,6,mint);
    }
    board(c,-39,-44,78,40,'#33414b');stripes(c,-38,-41,76,12);
    beam(c,-44,-13,88,16);
    c.restore();
    c.save();c.translate(x,y);
    glow(c,0,-12,134,41,mint,.19*lit);
    glow(c,0,-37,77,164,mint,.07*lit);
    for(let i=-1;i<=1;i++){
      c.save();c.translate(i*26,7);c.scale(1.16,.54);
      chevron(c,-7,0,13,i===0?'#d9fff0':mint);c.restore();
    }
    c.restore();
  }
  function bollards(c,e,x,age){
    const u=ease(clamp(age/.34)),r=Math.round(92*u);
    const m=global.VanFrame.forProp(e,x,1,0,9);
    c.save();c.translate(x,e.groundY);
    oval(c,0,3,72,10,'#05091388');
    m.box(c,-44,-6,44,9,0,86,'#626767','#233244');
    beam(c,-44,-6,88,15);
    if(u>0){
      const y=-r-5;
      for(let i=-1;i<=1;i++){
        const s=i*25;
        m.box(c,s-10,y,s+10,-5,0,31,'#798988','#263041');
        board(c,s-10,y,20,r,'#2d3949');
        rect(c,s-7,y+1,3,r-1,'#667579');
        for(let k=0;k*27<r-22;k++)rect(c,s-9,y+8+27*k,18,8,'#d7a747');
      }
      beam(c,-44,y-1,88,20,'#9b6152','#972e2e');
      rect(c,-19,y+6,38,5,'#fff1c1');
      glow(c,0,y+7,85,47,'#ff5530',.26+.4*(1-u));
    }
    c.restore();
  }
  function metal(c,x,y,u,v,col,w){
    line(c,x,y,u,v,ink,w+4);
    line(c,x,y,u,v,col,w);
    line(c,x-1,y-2,u-1,v-2,'#b1bfc36b',Math.max(1,w*.26));
  }
  function handle(c,e,s,col){
    const t=e.time;
    const m=global.VanFrame.forProp(e,s.x,1,0,6);
    m.box(c,-48,-28,48,3,0,57,'#617582','#21313d');
    board(c,-48,-30,96,32,'#354658');
    for(let i=0;i<6;i++)rect(c,-41+14*i,-25,11,12,'#111f2a');
    if(s.gear==='cold'){
      // An elbow bends towards the player. There is a pressure gauge
      // above the handwheel and a separate bleed line under the plate.
      metal(c,-12,-29,-12,-143,'#375567',35);
      metal(c,-12,-33,56,-33,'#36586a',17);
      for(const h of [-52,-122,-139])beam(c,-36,h,48,10,'#87a8b5');
      oval(c,-12,-152,22,22,ink);oval(c,-12,-152,18,18,'#bccac4');
      const opened=s.fired==null?0:ease(clamp((t-s.fired)*2.1));
      for(let j=0;j<7;j++){
        const a=3.12+j*.52;
        line(c,-12+11*Math.cos(a),-152+11*Math.sin(a),-12+16*Math.cos(a),-152+16*Math.sin(a),j>4?'#ca4726':ink,2);
      }
      const a=6.01-opened*2.7;
      line(c,-12,-152,-12+14*Math.cos(a),-152+14*Math.sin(a),'#bd3023',2.4);
      bolt(c,-12,-152,2.4);
      const x=-3,y=-87;
      c.save();c.translate(x,y);
      c.rotate(opened*5.7);
      oval(c,0,0,40,40,'#123144');
      for(let j=0;j<6;j++){
        c.rotate(Math.PI/3);
        metal(c,0,7,0,34,'#ae4930',7);
      }
      for(const [w,k] of [[11,ink],[6,'#eb562a'],[2,'#ffb25a']]){
        c.beginPath();c.arc(0,0,w===2?37:35,0,Math.PI*2);c.strokeStyle=k;c.lineWidth=w;c.stroke();
      }
      oval(c,0,0,12,12,ink);bolt(c,0,0,7);
      oval(c,-32,13,9,9,ink);oval(c,-32,13,6,6,col);
      c.restore();
      glow(c,-12,-152,53,43,col,.22);
    }else{
      const k=ease(clamp((t-(s.fired??Infinity))/.21));
      m.box(c,-47,-94,44,-29,1,38,'#906038','#613c33');
      board(c,-47,-95,91,67,'#b16836');
      board(c,-41,-88,80,54,'#5e422c');
      for(let i=0;i<15;i++){
        const x=-33+i*4.6;
        line(c,x,-80,x-3,-43,i%2?'#aab0a7':'#575660',3.3);
      }
      for(const x of [-34,30])beam(c,x-6,-90,12,58);
      line(c,-34,-55,31,-55,'#1b2435a3',5);
      line(c,-34,-47,31,-47,'#181f2c99',4);
      metal(c,-20,-96,-39,-154,'#646573',11);
      metal(c,16,-94,-24,-155,'#646573',11);
      beam(c,-47,-153,38,28);
      stripes(c,-42,-147,26,13,col);
      metal(c,7,-90,32-65*k,-151+42*k,'#7f8a92',7);
      board(c,14-65*k,-157+42*k,35,12,col);
      bolt(c,9,-90,6);
      for(const x of [-40,35])bolt(c,x,-36,3);
      oval(c,-30,-160,11,11,ink);oval(c,-30,-160,7,7,col);
      glow(c,-30,-160,59,46,col,.32);
    }
    board(c,-57,-13,114,17,'#273544');stripes(c,-55,-10,109,9,col);
  }
  function roller(c,e,s){
    const age=e.time-(s.fired??Infinity),t=e.time;
    const spin=s.spin||0;
    const x=s.tip??s.x-105;
    if(x>e.cameraX+e.viewWidth+174||x<e.cameraX-154)return;
    const r=62,bounce=s.crash==null?0:Math.max(0,1-(t-s.crash)*2.16);
    const y=e.groundY+6;
    const h=-r-5-Math.abs(Math.sin(bounce*5.94))*bounce*19;
    const m=global.VanFrame.forProp(e,x,1,0,6);
    const brass='#ed9b3b';
    c.save();c.translate(x,y);
    oval(c,2,-1,96,12,'#020a168e');oval(c,-6,-2,61,7,'#040c16d5');
    const end=m.point(0,h,115);
    oval(c,...end,r*.931,r*.931,ink);
    for(let j=0;j<28;j++){
      const a=spin+j*Math.PI/14,b=a+Math.PI/14;
      const x0=r*Math.cos(a),y0=h+r*Math.sin(a),x1=r*Math.cos(b),y1=h+r*Math.sin(b);
      const col=Math.sin(a)<-.54?j%2?'#a99972':'#76767a':'#45434a';
      if(m.strip(c,x0,y0,x1,y1,0,115,col,ink,1.3)){
        m.stroke(c,x0,y0,x0,y0,2,109,Math.sin(a)<-.6?'#ebd596':'#7a7e78',1.85);
        if(j%2===0){
          const u=(r+6)*Math.cos(a+.1),v=h+(r+6)*Math.sin(a+.1);
          m.stroke(c,u,v,u,v,4,109,ink,8);
          m.stroke(c,u,v,u,v,5,109,'#626870',4);
        }
      }
    }
    c.save();c.translate(0,h);
    c.rotate(spin);
    for(const [size,col] of [[65,ink],[61,'#926034'],[57,'#f1ab47'],[52,ink],[48,'#323746'],[38,'#191a26']])oval(c,0,0,size,size,col);
    for(let j=0;j<12;j++){
      c.rotate(Math.PI/6);
      if(j%2===0){
        metal(c,0,-12,0,-43,'#985232',10);
        path(c,[-12,-50,0,-59,13,-53,7,-46],ink);
      }
      bolt(c,0,-44,3.8);
      line(c,-7,-60,2,-60,'#ffdf95',2);
    }
    oval(c,0,0,21,21,ink);oval(c,0,0,18,18,'#cf7634');
    bolt(c,0,0,11);
    c.restore();
    // The slack at the lug vanishes when the drum hits the gate.
    if(s.crash==null){
      c.beginPath();c.moveTo(1,h);
      const span=s.bar-x;
      c.quadraticCurveTo(span*.6,h+(age>0?-7:67),span,-82);
      c.lineWidth=7;c.strokeStyle='#121720';c.stroke();
      c.lineWidth=2;c.strokeStyle='#b8aa89';c.stroke();
    }
    if(age>0 && s.stopAt==null){
      for(let j=0;j<12;j++){
        const k=(t*4+j*.271)%1;
        const u=-36-k*(82+j*3),v=-6-j%4*3-Math.sin(k*3.1)*(8+j%3*12);
        line(c,u,v,u+k*24,v-1,j%2?'#f7b348bb':'#fff2b0d1',1.5);
      }
      glow(c,-42,-12,76,23,brass,.48);
    }
    c.restore();
  }
  function coolant(c,e,s,col){
    const t=e.time;
    const age=t-(s.fired??Infinity),dist=s.bar-s.x;
    const n=Math.ceil((dist+307)/173);
    metal(c,0,-12,dist+344,-12,'#344e5f',15);
    for(let i=0;i<n;i++){
      const x=87+i*(dist+345)/n;
      const hot=t-(s.fired??Infinity)-.12-(x+82)/970;
      const k=ease(clamp(hot/.13))*clamp(2.56-hot*1.52);
      const a=s.x+x;
      if(a<e.cameraX-106 || a>e.cameraX+e.viewWidth+108)continue;
      const m=global.VanFrame.forProp(e,a,1,0,0);
      c.save();c.translate(x,0);
      oval(c,0,0,50,5,'#030913aa');
      m.box(c,-32,-21,32,1,0,41,'#5e6f7a','#28354a');
      beam(c,-32,-23,64,23);
      board(c,-23,-29,46,9,'#667c82');
      for(let j=0;j<4;j++)rect(c,-19+j*10,-27,6,5,hot>0?'#abffff':'#0e1c2a');
      bolt(c,24,-11,2);bolt(c,-24,-11,2);
      if(k>0){
        glow(c,0,-31,104,72,'#78f8ff',.43*k);
        c.save();c.globalAlpha=.74*k;
        for(let j=0;j<6;j++){
          const y=-25-k*(42+(j%3)*26+Math.sin(j*23+17*t)*20);
          const u=j*6-15,dx=10*Math.sin(t*7+j);
          path(c,[u-4,-28,u+1,-28,u+dx,y],'#b0faffc2');
          const q=(t*1.87+j*.127)%1;
          const ox=Math.cos(j*7.7+q)*25;
          line(c,ox,-39-q*119,ox+6,-47-q*122,'#e5ffff',1.8);
        }
        for(let j=0;j<4;j++){
          const a=(t*1.72+j*.25)%1;
          D.mist(c,Math.sin(j*8.14+a)*28,-36-a*115,25+65*a,18+51*a,.54*(1-a));
        }
        c.restore();
      }
      if(hot>0&&hot<6.2){
        c.save();c.globalAlpha=clamp(6.2-hot);
        for(let j=0;j<7;j++){
          const f=i*83+j*41,x=-39+j*13,h=9+10*Math.abs(Math.sin(f));
          path(c,[x-9,-4,x-2,-h,x+4,-h*.46,x+8,-3],'#52a6c1','#c4f6ff',1.3);
        }
        c.restore();
      }
      c.restore();
    }
    const ageX=age>0&&age<4.2;
    if(s.live&&!ageX&&s.fired==null)glow(c,8,-11,165,32,col,.24);
  }
  function breakGate(c,e,s,k,lamp){
    const age=e.time-(s.crash??Infinity);
    if(age>=.87)return;
    const m=global.VanFrame.forProp(e,s.bar,1,0,0);
    c.save();
    if(age>0)c.globalAlpha=clamp((.87-age)*2.1);
    for(let j=0;j<7;j++){
      c.save();
      const f=clamp((age-j*.009)*1.45);
      const dx=f*(84+j*32),dy=f*f*(193+j*6)-Math.sin(f*Math.PI)*(83+j%4*26);
      c.translate(dx,dy+24*j-164);
      c.rotate(f*(j%2?7.2:-5.5));
      m.box(c,-48,-11,48,13,0,46,'#967249','#373c45');
      beam(c,-48,-12,96,23,'#a57144','#674631');
      if(j%2===0)stripes(c,-44,-8,87,14,lamp);
      else for(let j=0;j<5;j++)rect(c,-29+j*14,-6,9,10,'#241f23');
      c.restore();
    }
    c.restore();
    if(age>=0&&age<.46){
      glow(c,0,-96,162,183,'#ffb251',.57*(1-age/.46));
      D.mist(c,37,-49-age*150,120+age*134,109+age*76,.61*(1-age/.46));
    }
  }
  function cabinet(c,e,s){
    const t=e.time;
    const ice=s.gear==='cold',winch=s.gear==='drum';
    const colour=s.fired!=null?mint:s.live?yellow:ice?'#83e9ed':'#84b5c3';
    const live=s.live&&s.fired==null;
    const pulse=.64+.29*Math.sin(t*9);
    const dist=s.bar-s.x;
    c.save();c.translate(s.x,e.groundY);
    // The braided wire is in the lane. Its highlighted end moves back
    // towards the live switch while the forward gate is closed.
    if(ice)coolant(c,e,s,colour);
    else for(let i=0;i<2;i++){
      c.beginPath();c.moveTo(5,-19+i*2);
      c.bezierCurveTo(87,38,145,-15,dist*.45,3);
      c.quadraticCurveTo(dist*.84,23-i*7,dist,-18);
      c.lineCap='round';c.lineWidth=i?2.45:7;c.strokeStyle=i?colour:ink;c.stroke();
    }
    if(live){
      for(let j=0;j<4;j++){
        const x=dist*(1-(t*.43+j/4)%1);
        c.save();c.translate(x,5+Math.sin(x*.009)*3);c.scale(-1,.58);
        chevron(c,0,0,14,'#ffb642');c.restore();
      }
    }
    oval(c,0,3,111,12,'#07101bbd');
    const k=clamp(s.fired==null?0:(t-s.fired)*6);
    if(ice||winch)handle(c,e,s,colour);
    else{
      board(c,-32,-154,64,131,'#1a2834');
      line(c,-21,-148,-21,-22,'#697078',3);
      board(c,-43,-128,82,89,'#8e9282');
      board(c,-38,-122,72,76,'#273746');
      beam(c,-47,-134,92,12);
      beam(c,-45,-49,88,14);
      rect(c,-27,-116,19,62,'#101722');
      for(let i=0;i<5;i++){
        rect(c,-25,-114+i*12,15,7,'#4e585b');
        rect(c,-24,-113+i*12,12,4,live&&pulse<.52?'#653c22':colour);
      }
      rect(c,1,-107,26,45,'#0b1720');
      line(c,14,-85,14,-111+54*k,'#97a3a4',5);
      board(c,-2,-116+54*k,33,12,colour);
      oval(c,0,-154,12,12,ink);oval(c,0,-154,8,7,colour);
      glow(c,0,-151,55,49,colour,live?pulse:.21);
      board(c,-62,-8,124,13,'#273544');stripes(c,-59,-7,120,7,colour);
    }
    glow(c,0,-6,121,25,colour,live?pulse*.61:.16);
    if(live){
      c.save();c.translate(0,-195+4*Math.sin(t*6));c.rotate(Math.PI*.5);chevron(c,0,0,14,colour);c.restore();
    }
    c.translate(dist,0);
    oval(c,0,1,77,11,'#08101ca6');
    rect(c,-21,-203,42,199,ink);
    rect(c,-15,-197,27,191,'#3e4f61');
    const height=142*(1-ease(k));
    beam(c,-31,-204,62,20);
    const lamp=s.fired!=null?mint:s.live?'#ff5426':yellow;
    if(s.forced&&winch)breakGate(c,e,s,lamp);
    else if(s.forced){
      c.save();
      rect(c,-31,-184,61,height,'#111720');
      for(let i=0;i*22<height-17;i++)beam(c,-32,-184+i*22,64,20);
      stripes(c,-35,-184+height,71,21,lamp);
      board(c,-36,-184+height+21,72,8,'#161f2b');
      c.restore();
    }
    beam(c,-32,-25,64,19);
    for(const h of [-221,-217,-37])rect(c,-20,h,40,4,lamp);
    glow(c,0,-215,74,53,lamp,.34);
    if(s.live&&s.fired==null){
      c.save();c.translate(3,-251);c.scale(-1,1);
      chevron(c,-20,0,16,lamp);chevron(c,1,0,16,lamp);c.restore();
    }
    c.restore();
    if(winch)roller(c,e,s);
    else if(!ice&&s.fired!=null&&t-s.fired<1.53){
      c.save();c.translate(s.tip,e.groundY);
      c.globalAlpha=clamp((1.53-t+s.fired)*4);
      glow(c,0,-52,187,78,mint,.61);
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(-168,j*-17);
        for(let i=0;i<13;i++)c.lineTo(-151+13*i,-22-j*19+Math.sin(t*67+i*5+j)*13);
        c.lineWidth=2;c.strokeStyle=j?'#72faff':'#f3ffff';c.stroke();
      }
      c.restore();
    }
  }
  function cache(c,e,box){
    c.save();c.translate(box.x,e.groundY-5);
    const k=box.used!=null?ease(clamp((e.time-box.used)*4.7)):0;
    oval(c,0,6,79,8,'#081423a4');
    path(c,[33,-40,48,-48,48,-5,33,4],'#293a42',ink,2);
    board(c,-45,-40,78,44,'#4c6455',ink,3);
    for(const s of [-36,15]){
      board(c,s,-39,12,43,'#243339');
      bolt(c,s+6,-9);bolt(c,s+6,-31);
    }
    rect(c,-11,-30,10,26,'#d7eada');rect(c,-19,-22,26,10,'#d7eada');
    c.save();c.translate(-45,-43);c.rotate(-k*.35);
    path(c,[0,0,16,-11,94,-11,78,0],'#90a480',ink,2);
    board(c,0,-3,79,12,'#47594b');
    for(const i of [9,59])rect(c,i,-2,11,7,k?'#889281':mint);
    c.restore();
    if(!k)glow(c,0,-34,73,55,mint,.28);
    c.restore();
  }
  function marker(c,e,t){
    const x=t.site,y=e.groundY;
    if(x<e.cameraX-191 || x>e.cameraX+e.viewWidth+191 || e.shore)return;
    const lit=!e.onRoad,col=lit?mint:yellow;
    const elapsed=lit?e.time-t.fieldAt:0;
    const flash=lit?clamp(1-elapsed/1.26):.15+.09*Math.sin(e.time*5);
    c.save();c.translate(x,y);
    oval(c,0,1,78,10,'#06112182');
    const m=global.VanFrame.forProp(e,x,1,0,8);
    m.box(c,-34,-2,34,8,0,68,'#4d6065','#172332');
    beam(c,-35,-5,70,12);
    rect(c,-17,-3,34,4,col);
    for(const i of [-1,1]){
      rect(c,i*27-3,-22,6,17,col);
      glow(c,i*27,-20,23,26,col,.28);
    }
    if(lit&&elapsed<1 && !global.VfxSystem.reduced){
      c.save();c.globalAlpha=(1-elapsed)**1.4;
      c.beginPath();c.ellipse(0,0,36+Math.sqrt(elapsed)*131,10+Math.sqrt(elapsed)*17,0,0,Math.PI*2);
      c.strokeStyle=col;c.lineWidth=3.5;c.stroke();c.restore();
    }
    // A small stamped checkpoint number on a signal post. Keep its silhouette
    // out of the way of the generator, the van and the road centre line.
    const post=x-146,frame=global.VanFrame.forProp(e,post,1,0,0,-12);
    c.translate(-146,-12);
    oval(c,0,0,49,6,'#090e1990');
    frame.box(c,-28,-26,28,2,0,42,'#60717a','#222d39');
    board(c,-28,-26,56,28,'#374653');
    stripes(c,-24,-23,48,9,'#92977d');
    bolt(c,-18,-6,3);bolt(c,18,-6,3);
    board(c,-6,-154,12,126,'#33434c');
    rect(c,-4,-153,3,121,'#7c938d');
    const flagY=-162;
    frame.box(c,-26,flagY,26,flagY+62,0,24,'#536675','#263546');
    board(c,-26,flagY,52,62,'#142234',ink,2.7);
    board(c,-21,flagY+6,42,49,'#112334',col,1.7);
    label(c,0,flagY+49,String(t.number).padStart(2,'0'),20,'#f3f5e1',35);
    if(lit){
      line(c,-10,flagY+17,-3,flagY+23,col,4);
      line(c,-3,flagY+23,9,flagY+11,col,4);
    }else{
      c.save();c.translate(-8,flagY+17);c.scale(1.48,.84);chevron(c,0,0,8,col);c.restore();
    }
    beam(c,-16,-174,32,12);
    oval(c,0,-178,11,8,ink);oval(c,0,-179,8,6,col);
    glow(c,0,-176,71,79,col,.27+.57*flash);
    if(flash>0)glow(c,141,1,118,39,col,.33*flash);
    c.restore();
  }
  function sockets(c,e,g){
    const t=e.time;
    for(const n of g.panels){
      if(n.x<e.cameraX-106||n.x>e.cameraX+e.viewWidth+106)continue;
      c.save();c.translate(n.x,e.groundY);
      const live=n===g.active, firing=live&&n.pending, age=t-(n.spent??-9);
      const color=live?(firing?mint:yellow):age<.84?mint:'#5a7487';
      const bright=live||age<.84;
      const intensity=live?(.75+.16*Math.cos(t*10)):clamp(1.13-age);
      // A low transformer with two ceramic bushings, cable and footplate.
      oval(c,0,6,118,15,'#03111c99');
      for(const side of [-1,1]){
        const x=side*33;
        line(c,x,-35,x,-86,ink,12);
        for(let j=0;j<4;j++)board(c,x-10,-49-j*8,20,7,'#667c84',ink,2);
        board(c,x-6,-90,12,11,color);
        if(bright)glow(c,x,-84,26,32,color,intensity*.67);
      }
      beam(c,-61,-50,122,42,'#6c8999','#25323b');
      board(c,-45,-42,90,25,'#0a1a22');
      for(let j=0;j<4;j++)rect(c,-41+21*j,-38,17,15,j<g.feeds?color:'#35414b');
      path(c,[-60,-12,60,-12,80,11,-80,11],ink);
      path(c,[-55,-9,55,-9,69,7,-69,7],'#4c5459');
      stripes(c,-51,-7,104,11,color);
      if(bright){
        glow(c,0,-12,150,44,color,intensity*.53);
        glow(c,0,15,93,26,color,intensity*.27);
        c.save();c.globalAlpha=intensity;
        for(let i=0;i<2;i++){
          const y=-86-42*i;
          c.beginPath();c.moveTo(-33,y);c.lineTo(-12,y+7);
          c.lineTo(22,y-5);c.lineTo(33,y);
          c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
        }
        c.restore();
      }
      if(live){
        const y=-133-5*Math.cos(t*5);
        board(c,-17,y-24,34,41,'#201e20',color,2);
        path(c,[0,y-18,11,y-18,4,y-8,11,y-8,-6,y+12,-2,y-2,-10,y-2],color);
        c.save();c.translate(0,y+23);c.rotate(Math.PI*.5);chevron(c,0,0,9,color);c.restore();
      }
      c.restore();
    }
    const a=g.active;
    if(!a||a.pending||e._finish)return;
    const dist=a.x-e.player.x,dir=Math.sign(dist);
    // Keep an approach cue near the player's feet even off screen.
    if(Math.abs(dist)>197){
      c.save();c.translate(e.player.x+dir*68,e.groundY-19);c.scale(dir,1);
      const run=global.VfxSystem.reduced?.5:(t*1.35)%1;
      for(let j=0;j<3;j++){
        c.globalAlpha=clamp(1-Math.abs(j-2*run)*.43);
        chevron(c,11+21*j,0,12,ink);chevron(c,14+21*j,0,9,yellow);
      }
      c.restore();
    }
  }
  // Cantilevered arms raise the actual equipped model out of its case.
  // The lid and side panels use the same vanishing point as parked vehicles.
  function drop(c,e,d){
    const t=e.time;
    const dx=d.x-e.cameraX;
    if(dx< -196||dx>e.viewWidth+184)return;
    const age=t-(d.at??t),open=d.opened==null?0:ease(clamp((t-d.opened)/.47));
    if(!d.icon && !d.issued){
      const src=global.WeaponGallery.selectedArt(d.id,d.level);
      if(src){d.icon=new Image();d.icon.src=src;}
    }
    const raise=open*(d.issued?clamp(1-age*4.5):1);
    const m=global.VanFrame.forProp(e,d.x,1,0,4);
    const orange=d.trial?'#ffa452':'#8dead9';
    const y=e.groundY+4;
    c.save();c.translate(d.x,y);
    c.lineJoin='round';
    const [sx,sy]=m.point(0,-3,27);
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),sx-143,sy-19,286,42);
    const depth=69;
    m.box(c,-83,-50,83,-4,0,depth,'#12202d','#243c49');
    const side=m.cx<0?-1:1;
    for(let i=0;i<4;i++){
      const z=8+i*14;
      m.stroke(c,83*side,-39,83*side,-8,z,z,'#0e1a25',4.3);
      m.stroke(c,83*side,-37,83*side,-13,z+3,z+3,'#52717a',1.5);
    }
    const theta=open*1.77;
    const ly=-51-Math.sin(theta)*depth,lz=depth*(1-Math.cos(theta));
    const a=m.point(-86,-51,depth),b=m.point(86,-51,depth);
    const u=m.point(-86,ly,lz),v=m.point(86,ly,lz);
    path(c,[...a,...b,...v,...u],theta<.29?'#486069':'#172a34',ink,3);
    m.stroke(c,-84,ly,84,ly,lz,lz,'#587481',7);
    if(open>.56){
      m.stroke(c,-72,ly+8,72,ly+8,lz,lz,orange,2.1);
      const spot=m.point(0,ly+12,lz);
      glow(c,spot[0],spot[1],122,55,orange,.15*raise);
    }
    for(const dir of [-1,1]){
      const x=dir*54;
      m.stroke(c,x,-38,x,-47-48*raise,36,26,ink,9);
      m.stroke(c,x,-36,x,-47-48*raise,36,26,'#728e95',4.3);
      m.stroke(c,x,-29,x,-59,36,36,'#314556',7.4);
    }
    const lift=m.point(0,-49-52*raise,26);
    if(!d.issued && lift[1]< -50 && d.icon?.naturalWidth){
      const w=Math.min(d.id==='pistol'?91:145,58*d.icon.naturalWidth/d.icon.naturalHeight);
      const h=w*d.icon.naturalHeight/d.icon.naturalWidth;
      glow(c,lift[0],lift[1]-3,109,66,orange,.39);
      c.save();c.translate(lift[0],lift[1]);c.rotate(-.07);
      c.drawImage(d.icon,-w*.5,-h*.5,w,h);c.restore();
    }
    board(c,-83,-49,166,45,'#2d434d',ink,3);
    rect(c,-80,-46,160,6,'#68868b');
    rect(c,-78,-12,156,6,'#16202a');
    for(const dir of [-1,1]){
      const x=dir*58;
      board(c,x-9,-50,18,47,'#172a38');
      board(c,x-7,-50,14,25,'#577182');
      rect(c,x-5,-43,10,9,orange);
      bolt(c,x,-15,3.8);
      bolt(c,dir*75,-29,2.6);
    }
    board(c,-40,-40,80,27,'#0b1722');
    for(let j=0;j<5;j++)rect(c,-34+j*14,-34,11,15,j<d.level?orange:'#38454b');
    if(!d.issued){
      glow(c,0,-31,121,71,orange,.24+.07*Math.sin(D.clock(e)*7));
      glow(c,0,-3,117,25,orange,.32);
      for(const dir of [-1,1]){
        c.save();c.translate(dir*91,-69-raise*28);c.scale(-dir,1);
        chevron(c,-16,0,10,orange);c.restore();
      }
    }else if(age<1.38){
      const def=global.GameData.WEAPON_MAP[d.id];
      const id=d.id==='uzi'?'UZI':d.id==='pistol'?'P220':d.id==='ak47'?'AK-47':
        d.id==='m249'?'M249':d.id==='mp5'?'MP5 ×2':d.id==='m4laser'?'M4A1':d.id==='scar'?'SCAR-H':def.name[ru()?'ru':'en'];
      const tag=id+'   '+(ru()?'УР. ':'LV. ')+d.level;
      c.globalAlpha=clamp((1.38-age)*3.3)*clamp(age*14);
      const top=-159-ease(clamp(age/.57))*12;
      const len=Math.max(132,Math.min(267,tag.length*11.2));
      board(c,-len*.5,top-23,len,33,'#0c1826e8',ink,2.4);
      rect(c,-len*.5+1,top-21,4,29,orange);
      label(c,0,top,tag,20,orange,len-12);
    }
    c.restore();
  }
  // Keep the broken glass and the open door visible behind Alex
  // when the simulation has already moved to a different district.
  function fittings(c,e,door,vats,grid){
    if(door)global.BossEntryPass.draw(c,e,door);
    if(vats)global.Incubator.draw(c,e,vats);
    if(grid)sockets(c,e,grid);
  }
  function draw(c,e){
    const t=e.journey;
    if(e.atExit)fittings(c,e,t.approach,global.PropsSystem.drone?.vats,t.grid);
    const gate=edge(e);
    if(gate){
      neighbour(c,e,gate);arch(c,e,gate);
      if(!gate.forward&&t.closed!=null)bollards(c,e,gate.x,e.time-t.closed);
    }
    if(t.wreck)global.RunawayPass.back(c,e,t.wreck);
    if(t.cable)global.WirePass.back(c,e,t.cable);
    if(t.ferry)global.FerryPass.draw(c,e);
    else if(t.circuit && t.circuit.bar>e.cameraX-622 && t.circuit.x<e.cameraX+e.viewWidth+190)
      cabinet(c,e,t.circuit);
    if(t.cache && Math.abs(t.cache.x-e.cameraX-e.viewWidth*.5)<e.viewWidth*.5+113)
      cache(c,e,t.cache);
    if(t.pin && e.time-t.pin.at<1.46){
      const u=e.time-t.pin.at;
      c.save();c.translate(t.pin.x,e.groundY+8);
      c.globalAlpha=clamp(2.92-2*u);
      glow(c,0,0,77,34,mint,.39);
      oval(c,0,0,18,14,'#0c2130');
      line(c,-9,0,-3,6,mint,4);
      line(c,-3,6,9,-7,mint,4);
      c.restore();
    }
    if(t.approach&&!e.atExit)global.BossEntryPass.draw(c,e);
    if(t.delivery)drop(c,e,t.delivery);
    if(t.push)global.BreakthroughPass.draw(c,e);
    if(t.grid && !e.onRoad){if(!e.atExit)sockets(c,e,t.grid);}
    else marker(c,e,t);
    return gate;
  }
  function foreground(c,e,r){
    const w=e.viewWidth,h=e.viewHeight;
    if(e.shore){
      global.PierStage.foreground(c,e,w,h);
      return;
    }
    const train=e.dayConfig.type==='subway_train';
    const b=global.GameData.BIOMES[e.biomeKey]||global.GameData.BIOMES.suburbs;
    r._drawForegroundParallax(c,w,h,e.cameraX*1.28+(train?(e.trainScrollX||0)*1.15:0),e.biomeKey,train);
    (e.previewLight||global.ArtRemaster).renderCampaignForegroundOverlay(c,w,h,e,train);
    if(e.blackoutFlickerTimer>0)r._drawBlackoutShortCircuit(c,w,h,e);
    if(e.blackoutTimer>0)r._drawBlackoutFlashlight(c,w,h,e);
    r._drawWeather(c,w,h,D.clock(e),b.rain,b.embers);
  }
  function overlay(c,e,gate){
    // Both layers meet on the projected seam. No rope, rain curtain,
    // ash or foreground silhouette should pop in as the gate is crossed.
    const {x,forward,near:v}=gate;
    c.save();c.translate(-e.cameraX,0);cut(c,e,x,!forward);c.translate(e.cameraX,0);
    foreground(c,e,global.GameRenderer);
    c.restore();
    c.save();c.translate(-e.cameraX,0);cut(c,e,x,forward);c.translate(e.cameraX,0);
    foreground(c,v,v.renderer);
    c.restore();
  }
  global.Passage={describe,draw,overlay};
})(window);
