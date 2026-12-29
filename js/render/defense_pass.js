(function(global){
  'use strict';
  function housing(c,gen,t){
    const {line,oval,path,glow}=global.District;
    const e=global.GameEngine;
    const m=global.VanFrame.forProp(e,gen.x,1,0,4,gen.y+4-e.groundY);
    const ink='#0b131e',light='#9caeb4',warn=!!gen.short||gen.hp<gen.maxHp*.32;
    const depth=65,side=m.cx<0?-1:1;
    c.save();c.lineJoin='round';
    const soft=global.GameRenderer._getSoftShadowSprite();
    const [u,v]=m.point(0,3,33);
    c.drawImage(soft,u-96,v-26,192,50);c.drawImage(soft,u-76,v-13,152,26);
    for(const x of [-36,36]){
      m.box(c,x-14,-12,x+14,4,4,depth,'#1c2431','#131623');
      m.stroke(c,x+14*side,-4,x+14*side,-4,4,depth,'#383643',2);
    }
    m.box(c,-57,-30,54,-8,0,depth,'#6a6654','#463f35');
    for(let i=0;i<5;i++){
      const d=1+i*12;
      const x=side<0?-57:54;
      m.stroke(c,x,-29,x,-10,d+9,d,ink,7.7);
      m.stroke(c,x,-29,x,-10,d+15,d+6,'#a97b2a',4.8);
    }
    const l=-51,r=46;
    m.box(c,l,-71,r,-30,2,depth,'#3b4751','#2c3540');
    m.strip(c,l,-71,-41,-83,2,depth,'#546274');
    m.strip(c,36,-83,r,-71,2,depth,'#474e5b');
    m.box(c,-41,-83,36,-70,3,depth,'#687482','#485464');
    m.box(c,-32,-90,26,-83,2,depth-6,'#847f68','#3e4240');
    const x=side<0?l:r;
    if((m.cx-x)*side>0){
      const on=gen.charge/(gen.dynamo?.order[gen.dynamo.n]||5);
      for(let j=0;j<4;j++){
        const y=-62+j*7.5;
        m.stroke(c,x,y,x,y,12,56,ink,5.6);
        m.stroke(c,x,y-2.6,x,y-2.6,11,56,'#586777',1.25);
        if(on>j*.22)m.stroke(c,x,y,x,y,14,54,warn?'#d16226':'#279bad',1.7);
      }
    }
    // Back panel and service coupling, partially hidden behind the live coil.
    for(const x of [-26,17]){
      m.box(c,x-5,-97,x+5,-90,31,49,'#343c43','#151e27');
      const [a,b]=m.point(x,-98,40);
      oval(c,a,b,4,2,light);
      m.stroke(c,x,-96,x,-96,32,49,ink,3.8);
    }
    const [ax,ay]=m.point(-33,-95,47),[bx,by]=m.point(28,-95,53);
    c.beginPath();c.moveTo(ax,ay);c.bezierCurveTo(ax-9,ay-33,bx+7,by-32,bx,by);
    c.strokeStyle=ink;c.lineWidth=7.6;c.stroke();
    c.strokeStyle='#756656';c.lineWidth=4;c.stroke();
    m.stroke(c,-31,-90,25,-90,52,52,light,2.1);
    // Keep the eye on the machinery when a short is travelling up a cable.
    const [dx,dy]=m.point(-28,-96,42);
    const lightOn=!!gen.short&&Math.sin(t*21)>.2;
    oval(c,dx,dy-1,4,4,lightOn?'#ff602a':'#38525e');
    if(lightOn)glow(c,dx,dy-1,41,33,'#ff4409',.8);
    if(warn){
      for(let j=0;j<3;j++){
        const p=(t*1.14+j/3)%1;
        global.District.mist(c,-27-p*25+8*Math.sin(t*5+j),-92-79*p,25+31*p,21+31*p,.65*(1-p));
      }
    }
    c.restore();
  }

  function dial(c,gen,t){
    const p=Math.max(0,Math.min(1,gen.hp/gen.maxHp)),k=global.VfxSystem.reduced?.008:.051;
    const a=2.93+3.54*p+k*Math.sin(24*t);
    const x=-16,y=-67;
    const {oval,line}=global.District;
    oval(c,x,y,8.35,8.35,'#c4c0a3');
    c.save();c.translate(x,y);
    for(let i=0;i<7;i++){
      const t=2.93+i*.59;
      line(c,5.7*Math.cos(t),5.7*Math.sin(t),7.8*Math.cos(t),7.8*Math.sin(t),i<3?'#a22122':'#464740',1.25);
    }
    line(c,0,0,6.8*Math.cos(a),6.8*Math.sin(a),'#261821',1.65);
    oval(c,0,0,1.7,1.7,'#17131d');c.restore();
  }
  function panel(g,gen,time){
    dial(g,gen,time);
    // Put the five cells into the housing. The analogue gauge and red lens
    // are visible on the machine, health is already in the objective row.
    const n=gen.dynamo?.order[gen.dynamo.n]||5;
    const ready=gen.charge===n,step=52/n;
    g.save();
    g.fillStyle='#0d1620';g.fillRect(-28,-49,55,14);
    g.strokeStyle='#767d77';g.lineWidth=1;g.strokeRect(-27.5,-48.5,54,13);
    for(let i=0;i<n;i++){
      const x=-25+step*i;
      g.fillStyle=i<gen.charge?(ready?'#defdff':'#33dfec'):'#324755';
      g.fillRect(x,-46,step-2.4,7);
      if(i<gen.charge){g.fillStyle='#c2fbff';g.fillRect(x,-46,step-2.4,1.3);}
    }
    const warn=gen.hp/gen.maxHp<.38 || !!gen.short || time-gen.tripAt<1;
    g.beginPath();g.arc(15,-69,5.3,0,Math.PI*2);g.fillStyle='#151b23';g.fill();
    g.beginPath();g.arc(15,-69,3.8,0,Math.PI*2);g.fillStyle=warn?'#ff3e37':'#85e2c6';g.fill();
    g.globalCompositeOperation='lighter';
    const flash=Math.max(0,1-(time-(gen.fedAt??-2))*3.6);
    if(ready || flash){
      const spr=global.GameRenderer._getGlowSprite('26, 201, 255');
      g.globalAlpha=ready?.46+.17*Math.sin(10*time):flash*.6;
      g.drawImage(spr,-52,-65,104,46);
      g.drawImage(spr,-58,-191,116,132);
    }
    if(warn){
      g.globalAlpha=.6+.32*Math.sin(time*7);
      g.drawImage(global.GameRenderer._getGlowSprite('255, 31, 16'),-6,-90,42,42);
    }
    g.restore();
  }

  function wire(g,gen,h,t){
    const length=Math.abs(h.x-gen.x)-60;
    const curve=x=> -3+3.8*Math.sin(x*.038)+1.2*Math.sin(x*.073);
    g.save();g.translate(gen.x,gen.y);g.scale(h.side,1);
    g.beginPath();g.moveTo(36,-13);
    g.quadraticCurveTo(55,4,78,curve(78));
    for(let i=83;i<length;i+=6)g.lineTo(i,curve(i));
    g.lineTo(length+12,-1);
    g.lineJoin='round';
    g.strokeStyle='#050e18';g.lineWidth=7;g.stroke();
    g.strokeStyle='#324253';g.lineWidth=4;g.stroke();
    const full=gen.charge>=(gen.dynamo?.order[gen.dynamo.n]||5);
    const age=t-gen.pulseAt;
    g.strokeStyle=full?'#64eafa':age<.34?'#d3fbff':'#698797';
    g.lineWidth=full||age<.34?2.4:1;g.stroke();
    for(let i=105;i<length;i+=74) {
      g.fillStyle='#152636';g.fillRect(i,curve(i)-5,8,10);
      g.fillStyle='#7ea4b7';g.fillRect(i+2,curve(i)-4,2,7);
    }
    if(gen.short&&(gen.short.h===h||h.live)){
      const u=(t-gen.short.start)/(gen.short.deadline-gen.short.start);
      const x=length-(length-47)*u;
      g.beginPath();g.moveTo(x,curve(x));
      for(let i=x+4;i<length;i+=5)g.lineTo(i,curve(i));
      g.lineTo(length+7,-1);g.strokeStyle='#ff4026';g.lineWidth=4.8;g.stroke();
      g.strokeStyle='#ffcd51';g.lineWidth=2;g.stroke();
      global.District.glow(g,x,curve(x),82,45,'#ff4323',.96);
      spark(g,x,curve(x),t,1);
    }
    const feed=t-gen.fedAt;
    if((feed>=0 && feed<.27 && gen.fedSide===h.side)||age<.32){
      const u=age<.32?age/.32:1-feed/.27;
      const x=42+(length-42)*u;
      g.globalCompositeOperation='lighter';
      g.drawImage(global.GameRenderer._getGlowSprite('29, 203, 255'),x-38,curve(x)-11,76,22);
    }
    g.restore();
  }

  function spark(c,x,y,t,f){
    const D=global.District;
    D.oval(c,x,y,6,3,'#fffada');
    for(let i=0;i<5;i++){
      const u=(t*3+i*.653)%1;
      const dx=(i%2===1?-1:1)*f*(18+i*5),dy=(22+18*(i%3))*f;
      const vx=x+dx*u,vy=y-dy*u*(1-u)*2;
      D.line(c,vx,vy,vx-dx*.117,vy+dy*.155*(1-2*u),i%2?'#fff5b4':'#ffb642',2.4-1.6*u);
    }
  }

  function hatch(g,gen,h,y,t){
    const warn=!!h.queued, elapsed=t-h.openedAt;
    const dt=h.pending?0:h.due?elapsed*1.12/h.due:elapsed;
    const close=t-h.shutAt;
    const lift=Math.max(0,Math.min(1,(dt-.68)/.44,(2.27-dt)/.43,h.shutAt>=h.openedAt?1-close/.12:1));
    const u=lift*lift*(3-2*lift);
    const live=h.live||warn;
    const flash=live ? .59+.35*Math.sin(t*14):0;
    g.save();g.translate(h.x,y);
    g.drawImage(global.GameRenderer._getSoftShadowSprite(),-98,-11,196,26);
    function plate(cx,cy,rx,ry,colour){
      g.fillStyle=colour;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.fill();
    }
    plate(0,2,71,13,'#0e111a');plate(0,-1,70,12,'#717e88');
    plate(0,0,67,11,'#3a4855');plate(0,0,60,10,'#0f111b');
    if(u>.02) {
      plate(0,0,58,9,'#100913');
      const hot=g.createLinearGradient(-57,0,57,0);
      hot.addColorStop(0,'#2c1221');hot.addColorStop(.52,'#ce4535');hot.addColorStop(1,'#340f1a');
      plate(0,3,53,6,hot);
    }
    // A circular cover swings up about the back hinge. It never slides
    // through the actor's ankles or floats above the edge on the way down.
    g.save();g.translate(0,-9);
    const a=1.28*u;
    const sy=.16*Math.cos(a)-.86*Math.sin(a);
    const shake=warn && dt<.76 ? Math.sin(61*t)*1.5 : 0;
    g.translate(shake,56*sy);
    const coverY=Math.max(1.75,Math.abs(56*sy));
    plate(0,1,59,coverY+2.6,'#0c101b');
    plate(0,-1,58,coverY+1,'#75818c');
    plate(0,-.7,55,coverY,'#384650');
    plate(0,-.5,50,coverY*.9,'#19232f');
    g.save();g.scale(1,coverY/56);
    for(let i=-38;i<=38;i+=12){
      const w=Math.sqrt(46*46-i*i);
      g.fillStyle='#43515e';g.fillRect(i,-w,6,2*w);
      g.fillStyle='#7a8a91';g.fillRect(i,-w,1,2*w);
    }
    g.fillStyle='#526574';g.fillRect(-44,-3,88,7);
    g.restore();g.restore();
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      g.fillStyle='#151b25';g.fillRect(48,2,25,9);
      g.fillStyle='#a1a7a5';g.fillRect(48,1,25,2);
      g.fillStyle=live?'#ff8626':gen.charge>=5?'#b4ffff':'#508999';g.fillRect(52,4,17,3.4);
      if(live || gen.charge>=5){
        g.globalAlpha=live?flash:.47;
        g.globalCompositeOperation='lighter';
        const spr=global.GameRenderer._getGlowSprite(live?'255, 68, 20':'26, 201, 255');
        g.drawImage(spr,22,-14,76,39);
      }
      g.restore();
    }
    if(warn){
      g.strokeStyle='#ffae54';g.lineWidth=2.7;
      g.beginPath();g.ellipse(0,0,76,14,0,0,Math.PI*2*Math.min(1,dt/1.12));g.stroke();
    }
    g.restore();
  }
  function returning(g,gen,t){
    const {h,start,kind}=gen.returning,a=t-start,D=global.District;
    const low=global.VfxSystem.reduced;
    g.save();g.translate(gen.x,gen.y);
    const hx=h.x-gen.x;
    const bright=Math.max(0,1-a/.72);
    if(bright>0){
      D.glow(g,hx,-8,310,134,'#40ddff',bright*.86);
      g.strokeStyle='rgba(151,252,255,'+bright+')';g.lineWidth=4;
      g.beginPath();g.ellipse(hx,0,74+a*165,13+a*30,0,0,Math.PI*2);g.stroke();
    }
    if(kind==='steam'){
      const fade=Math.min(1,a*9,(2.54-a)*4);
      D.glow(g,hx,-20,404,120,'#ff6c30',.59*fade);
      // Steam leaves the slots in the raised cover before it spreads
      // along the floor. A narrowing throat and a turbulent plume share
      // the same direction. Avoid emitting through solid pavement.
      for(let i=-2;i<=2;i++){
        const px=hx+i*16;
        const u=(t*1.93+i*.237+2)%1;
        const length=53+22*Math.sin(20*a+i*2);
        const dx=i*length*.68;
        const jet=g.createLinearGradient(0,-2,0,-length);
        jet.addColorStop(0,'rgba(255,244,184,.91)');
        jet.addColorStop(.31,'rgba(255,176,112,.49)');
        jet.addColorStop(1,'rgba(242,248,255,0)');
        g.save();
        g.globalAlpha=fade;
        D.path(g,[px-2,-2,px+2,-2,px+dx+20,-length,px+dx-20,-length],jet);
        D.oval(g,px,-2,6,2.1,'#ffecb3');
        const x=px+i*u*62, y=-94*u-13;
        const width=39+79*u;
        D.haze(g,x,y,width*1.34,width*1.07,(1-u)*.74);
        if(!low)D.mist(g,x,y,width,width*2,(1-u)*.85);
        g.restore();
      }
    }else if(kind==='rotor'||kind==='core'){
      const core=kind==='core',radius=core?865:692;
      const r=Math.min(radius,Math.max(0,(a-.095)*1090));
      g.globalAlpha=Math.min(1,Math.max(0,(a-.05)*16),Math.max(0,(.94-a)*5.9));
      const beam=core?'#77fce9':'#ffe6ad',light=core?'#28ffd9':'#ffb33f';
      for(const s of [-1,1]){
        g.save();g.scale(s,1);g.translate(r,-1);
        D.glow(g,-71,-41,294,134,light,.57);
        for(let i=0;i<(low?2:4);i++){
          const u=(a*7+i*.37)%1;
          const x=-126*u,y=-10-24*i;
          g.beginPath();g.moveTo(x-91,y+6);g.quadraticCurveTo(x+36,y+9,x+5,y-33);
          g.quadraticCurveTo(x-4,y-56,x-57,y-49);g.quadraticCurveTo(x-36,y-58,x-38,y-37);
          g.strokeStyle=beam;g.lineWidth=4-2.5*u;g.stroke();
          if(!low)D.mist(g,x-62,y-8,108,66,.68*(1-u));
        }
        if(core)D.line(g,4,-3,8,-112,beam,3.8);
        g.restore();
      }
    }else if(kind==='radar'){
      const u=((a+.53)%.65)/.65;
      for(const s of [-1,1]){
        g.save();g.scale(s,1);g.translate(0,-117);
        g.globalAlpha=.6*(1-u);
        g.beginPath();g.arc(u*570,0,136+96*u,-.67,.67);
        g.strokeStyle='#7cfaff';g.lineWidth=5-3*u;g.stroke();
        D.glow(g,138+644*u,4,126,272,'#5bfcee',.25);
        g.restore();
      }
    }
    g.restore();
  }

  // This small rim and its descending double chevron stay visible through
  // a crowd. The cable, cover, shadows and steam sit behind the actors.
  function hint(g,e,h){
    const t=e.time;
    const D=global.District;
    g.save();g.translate(h.x,e.groundY);
    const pulse=global.VfxSystem.reduced?.5:.5+.5*Math.cos(t*10);
    D.glow(g,0,1,152,47,'#27ddfc',.38+.25*pulse);
    D.oval(g,0,0,55,7,'#32bcc6');
    // Two pairs of blue running lights announce the destination while
    // the last charge is being earned. Amber always means go now.
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      const x=89+11*pulse;
      D.path(g,[x,-22,x+16,-22,x+6,-13,x+16,-5,x,-5,x-8,-13],
        '#c5ffff','#0d363f',2.4);
      g.restore();
    }
    g.restore();
  }

  function traveller(g,e,gen){
    const a=gen.dynamo,c=a.car;
    const t=e.time,D=global.District;
    if(!c){
      if(a.phase==='charge'){
        for(const h of gen.hatches)if(h.warm)hint(g,e,h);
      }
      return;
    }
    const age=t-c.at,u=c.travel||0;
    const x=c.x,y=c.y;
    const glow=c.dash?'#ebfeff':c.early?'#73ffed':'#ffb946';
    const hot=c.early?'#27e4ec':'#ff7925';
    g.save();g.translate(x,y);
    g.drawImage(global.GameRenderer._getSoftShadowSprite(),-41,gen.y-y-7,82,16);
    D.glow(g,0,5,129,71,hot,.76);
    if(u>0){
      const len=Math.min(151,Math.abs(c.from-c.x));
      for(let i=0;i<5;i++){
        const dy=Math.sin(i*17+t*21)*4-13+i*5;
        const w=len*(.7+Math.sin(i*55)*.24);
        const dir=c.dir;
        D.path(g,[0,dy-4,-w*dir,dy,0,dy+4],i%2?glow:hot);
      }
    }
    g.rotate((c.x-c.from)/22);
    const grow=Math.min(1,.54+age*5.4);
    g.scale(grow,grow);
    D.oval(g,0,0,24,24,'#0e111e');
    D.oval(g,0,0,21,21,'#869ba4');
    D.oval(g,0,0,18,18,'#402423');
    for(let i=0;i<6;i++){
      g.rotate(Math.PI/3);
      D.path(g,[-7,-18,-3,-23,6,-23,9,-15,2,-10],i%2?'#86432a':'#d2844a','#211829',1.8);
      D.line(g,-5,-19,4,-21,'#ffe7a2',2);
      D.oval(g,0,-13,2.4,2.4,'#161622');
    }
    D.oval(g,0,0,11,11,'#09313f');
    D.oval(g,0,0,7.7,7.7,hot);
    D.oval(g,0,0,5.2,5.2,'#fffad3');
    g.restore();
    if(u>.07&&u<.94)spark(g,x-16*c.dir,gen.y,t,.71);
  }

  function front(g,e){
    const gen=e.generator,short=gen.short;
    if(gen.dynamo)traveller(g,e,gen);
    if(!short)return;
    if(gen.dynamo?.choice){
      for(const h of gen.hatches)if(h.live)guide(g,e,short,h);
    }else guide(g,e,short,short.h);
  }
  function guide(g,e,short,h){
    const {start,deadline}=short,t=e.time,D=global.District;
    const u=(t-start)/(deadline-start),blink=global.VfxSystem.reduced?.6:.5+.5*Math.sin(13*t);
    g.save();g.translate(h.x,e.groundY);
    D.glow(g,0,1,206,74,'#ff6a30',.39+.22*blink);
    g.strokeStyle='#79242a';g.lineWidth=7;
    g.beginPath();g.ellipse(0,1,75,14,0,0,Math.PI);g.stroke();
    g.strokeStyle='#ffd451';g.lineWidth=4;
    g.beginPath();g.ellipse(0,1,75,14,0,Math.PI*u,Math.PI);g.stroke();
    spark(g,-h.side*56,1,t,1.3);
    const by=-73+(global.VfxSystem.reduced?5:12*Math.sin(7*t));
    D.glow(g,0,by+9,86,99,'#ff702a',.51);
    for(const sy of [by,by+15]){
      D.path(g,[-16,sy,-16,sy+10,0,sy+19,16,sy+10,16,sy,0,sy+8],
        sy===by?'#fff5bd':'#ffbc31','#321920',2.9);
    }
    g.restore();
  }
  function draw(g,e){
    const gen=e.generator;
    for(const h of gen.hatches){
      if(Math.max(gen.x,h.x)<e.cameraX-106 || Math.min(gen.x,h.x)>e.cameraX+e.viewWidth+106)continue;
      wire(g,gen,h,e.time);
      hatch(g,gen,h,e.groundY,e.time);
    }
    if(gen.returning)returning(g,gen,e.time);
  }
  global.DefensePass={housing,draw,panel,front,hatch};
})(window);
