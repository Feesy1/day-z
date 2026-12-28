// Trackside light, moving passengers, other consists and live conductors.
// All of the track and window animation is locked to the distance travelled.
(function(global){
  'use strict';
  const panes=[[105,76,51,78],[240,84,29,69],[300,84,28,69],[408,76,151,78],
    [639,84,29,69],[699,84,28,69],[804,76,51,78]];
  const routes={
    3: ['#87c6ee','#51839b','#f4be69','02'],
    6: ['#fbb46c','#8f4834','#fdd582','06'],
    13:['#76eefa','#558c83','#98ebdf','13'],
    18:['#fc815b','#964432','#ff9060','18'],
    21:['#77d8f6','#37689d','#d6f1ff','04'],
    28:['#d48fff','#712f54','#ff8a86','Z-0']
  };
  const max=Math.max,min=Math.min;
  const frac=n=>n-Math.floor(n);
  const irange=n=>frac(Math.sin(n*2.4793)*6234.21);
  const full=Math.PI*2;
  const silhouette=new Path2D('M-25 34 L-18 17 L-7 11 L-8 7 L-11 5 Q-17 -10 -10 -16 L-12 -20 L-7 -18 L-1 -22 L1 -20 Q10 -22 13 -15 L13 -5 L16 0 L12 1 L9 10 L3 10 L7 14 L18 21 L24 36 Z');
  const fingers=new Path2D('M-9 12 Q-9 5 -19 -2 Q-21 -10 -15 -6 L-8 0 L-12 -16 Q-12 -23 -8 -20 L-5 -7 L-5 -24 Q-4 -29 -1 -26 L1 -8 L4 -21 Q7 -24 9 -20 L6 -6 L11 -14 Q14 -17 15 -13 L10 3 L6 11 L4 35 L-7 35Z');

  function glass(c,id,idx,t,shift,tones,braking){
    const p=panes[idx],w=p[2],h=p[3],key=id*83+idx;
    const dark=irange(key)<.16;
    c.save();c.translate(p[0],p[1]);
    c.beginPath();c.roundRect(0,0,w,h,7);c.clip();
    if(dark || braking) {
      c.fillStyle=dark?'#162335d4':'#c947174c';
      c.fillRect(0,0,w,h);
    }else if(tones[3]!=='02'){
      c.globalAlpha=.46;
      c.fillStyle=tones[2];c.fillRect(0,0,w,h);
      c.globalAlpha=1;
    }
    const people=idx===3?2+irange(key)*2|0:irange(key+6)<.52?1:0;
    for(let i=0;i<people;i++){
      const n=irange(i*113+key), x=w*((i+.3+n*.38)/people);
      const y=49+n*12+Math.sin(shift*.014+key)*1.6;
      c.save();
      c.translate(x+Math.sin(t*1.73+i+key)*2,y);
      c.scale(n<.45?-1:1,1);
      const sway=braking?.19:0;
      c.rotate(.15*Math.sin(t*1.7+key+6*i)+sway);
      c.fillStyle=dark?'#070e1ddc':braking?'#371b29be':'#443128a8';
      c.fill(silhouette);
      if (n>.81 || dark && idx===3) {
        c.fillStyle=dark?'#ec725b':'#ffd78a';
        c.beginPath();c.ellipse(6,-6,2.1,1.8,0,0,full);c.fill();
      }
      if (idx===3 && i===1){
        c.translate(-15,-4+Math.sin(t*1.88+key)*3);c.rotate(-.43);
        c.scale(.72,.72);c.fillStyle='#341b1fcd';c.fill(fingers);
      }
      c.restore();
    }
    const phase=frac((shift+key*54)/718);
    const streak=x=>{
      c.beginPath();c.moveTo(x,0);c.lineTo(x+21,0);c.lineTo(x-3,h);c.lineTo(x-26,h);c.closePath();c.fill();
    };
    c.fillStyle='#ffecc524';streak(w*.62);
    c.fillStyle='#e2f5ff30';streak(-25+(1-phase)*(w+82));
    c.restore();
  }

  function windows(ctx,eng,x,y,w,h,index){
    const rail=eng.rail;
    if(!rail||x+w<eng.cameraX-5||x>eng.cameraX+eng.viewWidth+5)return;
    const roof=eng.journey?.roof||eng.roof;
    // The solid abutment covers everything below the walkway at the
    // terminus. No passengers, animated window panes or bogies past it.
    if(roof&&x>=roof.finish+202)return;
    const scroll=eng.trainScrollX,speed=eng.trainSpeedMult,braking=eng.trainBrakeState==='brake';
    const tones=routes[eng.dayConfig.day]||routes[3];
    ctx.save();ctx.translate(x,y);ctx.scale(w/960,h/354);
    for(let i=0;i<panes.length;i++)glass(ctx,index,i,global.District.clock(eng),scroll,tones,braking);
    // Number stencil and line stripe are different for neighbouring cars.
    ctx.save();ctx.globalAlpha=.86;ctx.fillStyle=tones[1];ctx.fillRect(377,176,208,15);
    ctx.restore();
    ctx.fillStyle='#121a22';ctx.fillRect(446,167,75,31);
    ctx.fillStyle=tones[2];ctx.font='900 17px monospace';ctx.textAlign='center';
    const number=roof||eng.preview?index-2:Math.abs(index%12)+1;
    const suffix=number<1?'–':roof&&number>roof.cars?'→':String(number).padStart(2,'0');
    ctx.fillText(tones[3]+' / '+suffix,484,189,68);
    // Highlights follow the actual angular motion, slowing to a halt on braking.
    for(const wx of [159,309,642,793]){
      ctx.save();ctx.translate(wx,306);ctx.rotate(scroll/31);
      ctx.beginPath();ctx.arc(0,0,12,-.55,1.55);
      ctx.strokeStyle=speed<.4?'#ffe9b497':'#d1dae369';
      ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#202839';ctx.fillRect(-3,-8,6,6);
      ctx.restore();
    }
    const side=frac((scroll+x)/1152);
    ctx.save();ctx.beginPath();ctx.rect(84,58,792,188);ctx.clip();
    ctx.translate(1160-side*1360,0);ctx.transform(1,0,-.3,1,0,0);
    ctx.globalAlpha=.15;
    ctx.fillStyle=tones[0];ctx.fillRect(-149,10,170,259);
    ctx.globalAlpha=.24;ctx.fillRect(-4,20,47,251);
    ctx.restore();ctx.restore();
  }

  function parallel(ctx,eng,img){
    const car=eng.rail?.car;
    if(!car)return;
    const top=eng.groundY-car.lift;
    const fx=global.CombatSignals,w=car.width;
    const tones=routes[eng.dayConfig.day]||routes[3];
    ctx.save();
    ctx.translate(car.x,top);ctx.scale(-car.side,1);
    // The second train has its own lamps, roof and a short maintenance cab.
    if(img?.width){
      ctx.drawImage(img,-w*.5,-4,w,188);
      ctx.fillStyle='#0a244358';ctx.fillRect(-w*.42,18,w*.84,123);
    }else{
      ctx.fillStyle='#293549';ctx.fillRect(-w*.43,0,w*.86,171);
    }
    ctx.lineJoin='round';
    ctx.fillStyle='#192532';ctx.strokeStyle='#09101a';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(194,0);ctx.lineTo(237,0);ctx.lineTo(272,41);
    ctx.lineTo(281,121);ctx.lineTo(201,131);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#82a3b3';
    ctx.beginPath();ctx.moveTo(213,12);ctx.lineTo(234,12);ctx.lineTo(261,45);ctx.lineTo(261,62);
    ctx.lineTo(212,61);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=tones[1];ctx.fillRect(-211,89,478,13);
    ctx.fillStyle='#080e18';ctx.fillRect(-208,-4,463,16);
    ctx.fillStyle='#697481';ctx.fillRect(-206,-2,456,6);
    ctx.fillStyle='#9fb0b4';ctx.fillRect(-207,-3,455,1.6);
    for(let i=-197;i<236;i+=42){
      ctx.fillStyle='#090c15';ctx.fillRect(i,2,23,2);
      ctx.fillStyle='#b88645';ctx.fillRect(i+6,7,17,3);
    }
    ctx.fillStyle='#f8eed5';ctx.fillRect(237,67,28,10);
    ctx.fillStyle='#eb4328';ctx.fillRect(-219,36,9,16);
    ctx.globalCompositeOperation='lighter';
    fx.glow(ctx,-214,40,65,58,fx.heat,.69);
    fx.glow(ctx,251,72,177,106,'#ffe19a',.74);
    fx.streak(ctx,496,45,245,73,15,'#ffffbb34');
    fx.streak(ctx,388,71,214,73,3,'#ffffbd9a');
    ctx.restore();
  }

  function line(ctx,eng){
    const arc=eng.rail?.arc;
    if(!arc)return;
    const time=eng.time,t=time-arc.at-arc.duration;
    const fx=global.CombatSignals;
    const x=arc.x, y=eng.groundY, width=eng.viewWidth;
    const u=min(1,max(0,1+t/arc.duration));
    const safe=arc.parried || Math.abs(eng.player.x-x)>arc.radius+15;
    const hue=safe?fx.frost:fx.heat;
    const opacity=min(1,max(0,1-t/.48),u*6);
    const wiggle=Math.sin(time*20)*6;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.translate(x,y);
    ctx.lineCap='round';
    const tip=-min(eng.groundY*.57,212)-wiggle;
    const ox=129+Math.sin(time*3)*31;
    const cable=(col,thick)=>{
      ctx.lineWidth=thick;ctx.strokeStyle=col;
      ctx.beginPath();ctx.moveTo(ox+123,-y-20);
      ctx.quadraticCurveTo(ox-63,tip-43,ox,tip);ctx.stroke();
    };
    cable('#0b0c14',10);cable('#69737b',4);
    ctx.fillStyle='#232b35';ctx.fillRect(ox-13,tip-23,24,28);
    ctx.fillStyle='#a69765';for(let i=0;i<3;i++)ctx.fillRect(ox-13,tip-i*7,24,3);
    if(t<0)fx.ground(ctx,0,1,arc.radius,u,time,hue);
    ctx.globalCompositeOperation='lighter';
    fx.glow(ctx,ox,tip,122,104,fx.frost,.56+u*.44);
    const x0=ox,y0=tip;
    const a=arc.spent ? 1 : .12+.62*u;
    const count=t>=0&&t<.22?3:1;
    for(let i=0;i<count;i++){
      let px=x0,py=y0;
      ctx.beginPath();ctx.moveTo(px,py);
      for(let j=1;j<=14;j++){
        const at=j*a/14;
        const fuzz=Math.sin(Math.PI*at)*Math.sin(j*39+time*(47-i*8))*(14+i*18);
        px=ox*(1-at)+fuzz;py=tip*(1-at)+Math.cos(j*16+time*16)*9;
        ctx.lineTo(px,py);
      }
      ctx.strokeStyle=arc.parried?'#229a88':'#3664d9';
      ctx.lineWidth=arc.spent?9:5;ctx.stroke();
      ctx.strokeStyle='#a9eaff';ctx.lineWidth=arc.spent?2.8:1.55;ctx.stroke();
      if(!arc.spent)fx.glow(ctx,px,py,81,69,fx.frost,.58);
    }
    if(t>=0)fx.glow(ctx,0,-8,min(445,width*.53),119,arc.parried?fx.mint:fx.frost,.91);
    else for(let j=0;j<5;j++){
      const k=frac(time*2.6+j*.431);
      fx.streak(ctx,ox-10+j*3,tip+21*k,ox-23+j*8,tip+61*k,1.6,'#ffd479');
    }
    ctx.restore();
  }

  function field(ctx,eng){
    if(!eng.rail)return;
    const fx=global.CombatSignals,t=eng.time,scroll=eng.trainScrollX;
    const x=eng.cameraX, w=eng.viewWidth, y=eng.groundY;
    const tone=routes[eng.dayConfig.day]||routes[3];
    ctx.save();ctx.globalCompositeOperation='lighter';
    const a=tone[0];
    // Let the station lights recede as the player leaves the train.
    const fade=eng.atExit?max(0,1-(t-eng.journey.wonAt)/1.31):1;
    if(!fade){ctx.restore();return;}
    ctx.globalAlpha*=fade*fade*(3-2*fade);
    const q=eng.journey?.roof;
    const end=q?min(1,max(0,1-(q.finish-eng.player.x)/764)):max(0,1-(eng.dayConfig.target-eng.elapsed)/3.2);
    if(end>0)fx.glow(ctx,x+w,y-134,w*1.57,eng.viewHeight*1.35,tone[2],.54*end);
    for(let i=-1;i<4;i++){
      const px=x+i*562+562-frac((scroll+x)/562)*562;
      fx.glow(ctx,px,y-1,264,39,a,.32);
    }
    const braking=eng.trainBrakeState==='warn'||eng.trainBrakeState==='brake';
    if(braking){
      for(let i=-1;i<4;i++){
        const px=x+i*414+frac(t*3)*414;
        fx.glow(ctx,px,y+13,350,28,fx.heat,.42);
      }
    }
    ctx.restore();
    line(ctx,eng);
  }
  global.RailPass={windows,parallel,field};
})(window);