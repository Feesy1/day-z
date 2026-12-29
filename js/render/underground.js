// Trackside scenery shares one coordinate with the actual moving roof.
// Locate platforms from the timetable including distance lost to braking.
// Stop placement has no effect on simulation, spawn timing or collisions.
(function(global){
  'use strict';
  const D=global.District,M=global.Machinery;
  const {path,oval,line,mod,clamp,glow,shaft,seed,layer}=D;
  const {sin,cos,PI}=Math;
  const iron='#273747',ink='#0d1421',sodium='#ffbe71';
  const routes={
    3: ['#86d2fc','#316389',[2], 'ПРИЧАЛ/PIER|КАНАЛ/CANAL|ПАРК/PARK|БАСТИОН/BASTION|ТЮРЬМА/PRISON'],
    6: ['#ffb875','#a55738',[1,3], 'СКЛАДЫ/STORES|ПЛОЩАДЬ/SQUARE|ПОРТ/PORT|СТАРЫЙ ГОРОД/OLD TOWN|ЮЖНАЯ/SOUTH'],
    13:['#87ffe6','#36766a',[2], 'ДЕПО/DEPOT|ТОННЕЛЬ/TUNNEL|ШЛЮЗ/LOCK|ЛИТЕЙНАЯ/FOUNDRY|ЦЕХ 5/PLANT 5'],
    18:['#ff9068','#9c463d',[], 'ДЕПО/DEPOT|КОЛЬЦО/RING|ЗАВОД/WORKS|ВОРОТА/GATE|ХОЛОДНАЯ/COLD STORE|СЕКТОР III/SECTOR III'],
    21:['#85d5ff','#336ea1',[1,2,4], 'ДОКИ/DOCKS|СТРЕЛКА/SWITCH|МОЛ/BREAKWATER|МАЯК/BEACON|ЗАЛИВ/BAY|ПРИЧАЛ 4/PIER 4'],
    28:['#dfbaff','#733c64',[], 'ОБЪЕКТ Z/SITE Z|НУЛЕВАЯ/ZERO|ЯРУС I/LEVEL I|ЯРУС II/LEVEL II|ШЛЮЗ/LOCK|ЯРУС III/LEVEL III|РЕАКТОР/REACTOR']
  };
  const lastGap=1.4*.95+1.65*.475;
  function route(d){
    const schedule=d.e.rail?.schedule,day=d.m?.day;
    const [light,color,surface,names]=routes[day]||routes[3];
    const stops=[];
    if(schedule){
      const offset=2610,loss=lastGap+.36*schedule.warn;
      stops.push(offset);
      for(const [i,t] of schedule.stops.entries())stops.push(offset+920*(t+schedule.warn*.64-loss*i));
      stops.push(offset+920*(d.m.target-loss*schedule.stops.length));
    }
    const en=global.I18n.getLang()==='en';
    const stations=names.split('|').map(v=>v.split('/')[+en]);
    return {light,color,surface,stops,stations,schedule,train:!!schedule};
  }

  function identify(r,tile,width){
    if(!r.train)return 0;
    const wx=(tile+.5)*width;
    for(let i=0;i<r.stops.length;i++){
      const delta=wx-r.stops[i];
      const half=i===0||i===r.stops.length-1?1910:2495;
      if(Math.abs(delta)<half)return i;
      if(delta<0)return -i-1;
    }
    return r.stops.length-1;
  }
  function output(tile,lamp){
    const section=identify(this.route,tile,this.width);
    if(section>=0)return 1;
    return lamp===1?.13:.49;
  }

  // The train painted on a platform has articulated sliding doors. They
  // have no gameplay hitbox. Riders and incident lights stay behind glass.
  function nameplate(c,d,r,local,stop,j){
    const caption=r.stations[r.train?stop:j%5];
    if(local!==1||!r.train){
      c.save();c.translate(164,252);
      path(c,[-90,-27,90,-27,90,29,-90,29],'#151c2a',ink,4);
      line(c,-88,-26,87,-26,'#647786',1.8);
      c.fillStyle=r.color;c.fillRect(-87,13,175,12);
      c.fillStyle='#b8c2c2';c.font='900 20px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillText(caption,0,-6,161);
      for(const u of [-82,82])M.bolt(c,u,18,3.8,0);
      c.restore();
    }else{
      const no=d.m?.day===28?'Z':String(stop+1).padStart(2,'0');
      oval(c,158,250,47,47,ink);
      oval(c,158,249,42,42,r.color);
      oval(c,158,249,34,34,'#1d2730');
      global.PortArt.stamp(c,158,248,35,no,'#b7b9aa');
    }
  }
  function carriage(c,d,p,r,local,j){
    const t=d.t;
    if(local===1||!r.train){
      const dx=mod(t+j*1.7,8.5);
      const swing=d.quiet?.67:clamp(Math.min((dx-.6)*1.46,(7.3-dx)*1.36));
      const dist=75*swing*swing*(3-2*swing);
      c.save();c.beginPath();c.rect(579,240,153,196);c.clip();
      global.SetPiece.carriage(c,d,p);
      const depth=.64+.25*sin(t*1.7+j);
      glow(c,643,345,135,210,r.light,.26*depth);
      if(mod(p.i,3)!==2){
        c.globalAlpha=.74;
        const x=651+sin(t*.66)*31;
        global.Inhabitants.silhouette(c,x,418,2.38,1,t*3.67,'#101d2b',.21,.66);
        c.globalAlpha=1;
      }
      if(dist>.03){
        const sc=d.bg.height/720;
        c.drawImage(d.bg,503*sc,239*sc,77*sc,201*sc,503+dist,238,77,201);
        c.drawImage(d.bg,731*sc,239*sc,77*sc,201*sc,731-dist,238,77,201);
      }
      c.restore();
    }else{
      c.save();c.beginPath();c.rect(578,237,151,202);c.clip();
      global.SetPiece.carriage(c,d,p);
      for(let i=0;i<3;i++){
        const side=i%2?1:-1;
        const u=t*2.7+j*3.1+i;
        c.globalAlpha=.49+.13*i;
        const x=613+i*42+8*sin(u);
        global.Inhabitants.silhouette(c,x,405+11*i,1.76+.4*i,side,u,'#101c30',.14,.91);
      }
      c.restore();
    }
  }
  function platform(c,d,p){
    const r=d.line,t=d.t;
    const j=mod(p.j,6);
    const stop=p.section;
    const local=mod(p.i,3);
    const brake=d.e.trainBrakeState;
    const holding=brake==='brake'||brake==='warn';
    const k=holding?.8:.26;
    const alarm=d.e.trainBrakeState==='warn'||d.t-d.run.alarm<1.6;
    if(D.visible(d,p,67,262))nameplate(c,d,r,local,stop,j);
    if(global.SetPiece.isExit(p,d)){
      global.SetPiece.station(c,d,p);
      if(alarm)glow(c,634,165,563,214,'#fd3a20',.31+.092*sin(t*7));
      return;
    }
    if(D.visible(d,p,570,741))carriage(c,d,p,r,local,j);
    c.fillStyle=r.color;c.fillRect(435,216,493,9);
    line(c,442,218,913,218,'#cad7d561',1.4);
    if(j!==1&&D.visible(d,p,809,920)){
      c.save();c.beginPath();c.rect(817,258,94,76);c.clip();
      c.fillStyle=alarm?'#963c31':'#937856';c.fillRect(815,251,98,90);
      for(let i=0;i<(j%2?2:1);i++){
        const x=850+i*41+sin(t*3+i)*8;
        global.Inhabitants.silhouette(c,x,395,2.7,i?1:-1,null,'#302833',.2*sin(t*2.7+i),.85);
      }
      path(c,[821,257,844,257,879,339,857,338],'#b3d5e322');
      c.restore();
      line(c,816,275,912,275,'#221b24',3.3);
    }
    global.SetPiece.station(c,d,p);
    glow(c,892,232,88,68,alarm?'#ff3e29':r.light,k);
    if(alarm)glow(c,634,165,563,214,'#fd3a20',.31+.092*sin(t*7));
    if(!d.low&&d.t-d.run.blast<1.58){
      const age=t-d.run.blast;
      D.haze(c,633-age*51,426-age*44,155+age*205,123,.37*clamp(1.63-age));
    }
  }

  let liner;
  function lining(bg){
    if(liner)return liner;
    const g=layer(1136,494),rand=seed(117);
    g.fillStyle='#101d2c';g.fillRect(0,0,1136,494);
    // Re-use the original grimy ceramic tiles on the back of the tunnel.
    const s=bg.height/720;
    for(let i=0;i<8;i++){
      g.drawImage(bg,83*s,157*s,169*s,260*s,i*142,101,143,289);
    }
    const wash=g.createLinearGradient(0,0,0,460);
    wash.addColorStop(0,'#080d17ff');wash.addColorStop(.21,'#101624f8');
    wash.addColorStop(.67,'#10213383');wash.addColorStop(.89,'#131d2bde');wash.addColorStop(1,'#0c1826');
    g.fillStyle=wash;g.fillRect(0,0,1136,494);
    for(const z of [43,74,132,312,377]){
      line(g,0,z,1136,z,ink,z<150?19:12);line(g,0,z-2,1136,z-2,iron,z<150?11:6);
      line(g,0,z-4,1136,z-4,'#748e9c65',1.47);
      for(let x=127;x<1160;x+=214){
        g.fillStyle=ink;g.fillRect(x-7,z-12,14,24);
        g.fillStyle='#273342';g.fillRect(x-4,z-11,6,21);
      }
    }
    for(let i=0;i<3;i++){
      const x=89+365*i;
      if(i!==1){
        // A service passage converges to a distant blue bulb.
        path(g,[x-24,392,x-24,215,x+12,177,x+155,177,x+195,218,x+195,392],ink,'#334555',5);
        for(let j=0;j<4;j++){
          const a=x-3+18*j,b=x+173-21*j;
          const y=196+18*j;
          path(g,[a,394-15*j,a,y+27,a+26,y,b-24,y,b,y+27,b,394-15*j],'#121f2b','#223142',5);
          line(g,a+23,y+5,b-21,y+5,'#43586b',1.4);
        }
        line(g,x+54,261,x+101,261,'#7aabb8',3.55);
        glow(g,x+79,293,179,187,'#73bcff',.23);
      }else{
        path(g,[x,356,x,172,x+176,172,x+176,356],iron,ink,6);
        for(let j=0;j<2;j++){
          const a=x+9+j*82;
          g.fillStyle='#243341';g.fillRect(a,176,77,180);
          for(let k=0;k<8;k++)line(g,a+9,196+k*6,a+66,196+k*6,ink,2.8);
          line(g,a+2,176,a+2,346,'#445764',2);
        }
        line(g,x,261,x+174,261,'#c38e527e',7);
      }
    }
    for(let i=0;i<1400;i++){
      const x=rand()*1136,y=rand()*433;
      line(g,x,y,x-rand()*3,y+rand()**3*16,rand()<.61?'#0c101c55':'#849db625',.7+rand()*2.2);
    }
    return liner=g.canvas;
  }
  function cable(c,x,y,span,sag,width){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+span*.57,y+sag*2,x+span,y);
    c.strokeStyle=ink;c.lineWidth=width;c.stroke();
    if(width>3){c.lineWidth=1.25;c.strokeStyle='#4b4d60';c.stroke();}
  }
  function back(c,d,above){
    const offset=d.offset;
    const r=d.line;
    if(above){
      const cam=d.cam;d.cam=offset;
      global.DistrictSky.horizon(c,d,405);
      d.cam=cam;
      const x=mod(1719-offset*.254-d.t*66,3550)-258;
      if(!d.quiet)global.DistrictSky.helicopter(c,d,x,174+sin(d.t)*12,.51,-1,371);
      c.fillStyle='#182a3e';c.fillRect(-9,402,d.w+18,100);
      for(let x=mod(-offset*.56,717)-717;x<d.w+131;x+=717){
        line(c,x,383,x+177,-31,ink,9.5);line(c,x+3,383,x+180,-31,iron,4);
        line(c,x,383,x-177,-31,ink,9.5);line(c,x-3,383,x-180,-31,iron,4);
        line(c,x,-16,x,411,ink,14);line(c,x-.7,-16,x-.7,411,iron,7);
      }
      line(c,-6,321,d.w+7,321,'#1c2633',7);line(c,-6,342,d.w+7,342,ink,2.3);
      for(let x=mod(-offset*.79,123)-123;x<d.w+10;x+=123)line(c,x,321,x,394,ink,3.7);
    }else{
      const art=lining(d.bg);
      for(let x=-mod(offset*.48,1136);x<d.w;x+=1136){
        c.drawImage(art,x,0,1136.6,494);
        if(!d.low&&x+515<d.w&&x+611>0){
          M.fan(c,x+542,233,54,d.t*(d.quiet?.27:2.86),0,.28,false);
        }
      }
      if(d.top<1){c.fillStyle=ink;c.fillRect(0,d.top-7,d.w,10-d.top);}
      for(let i=Math.floor(offset*.72/858)-1;i*858<offset*.72+d.w+480;i++){
        const x=i*858-offset*.72;
        line(c,x,0,x,420,ink,31);
        line(c,x-4,0,x-4,418,iron,13);
        line(c,x-7,0,x-7,418,'#455468',1.4);
        const hue=i%3?r.light:sodium;
        line(c,x-73,140,x+73,140,ink,16);
        line(c,x-66,139,x+66,139,hue,5.25);
        shaft(c,x,141,x-46,462,295,hue,.45);
        glow(c,x,140,253,125,hue,.42);
        if(!d.reduced){
          line(c,x-42,140,x-192,140,hue+'44',3);
          line(c,x-68,138,x-262,138,hue+'23',1.48);
        }
      }
      line(c,-7,357,d.w+7,357,'#0d1624',12);
      line(c,-7,358,d.w+7,358,'#344358',4);
    }
  }

  function rib(c,d,x,above,gate){
    if(x< -162||x>d.w+162)return;
    const width=gate?39:19;
    const face=gate?'#333646':'#273445';
    const dx=Math.max(-36,Math.min(36,(d.w*.5-x)*.058));
    const top=Math.min(-2,d.top-12);
    c.save();c.translate(x,0);
    const k=dx>0?1:-1;
    path(c,[width*k,top,width*k+dx,top,width*k+dx,389,width*k,403],'#172338',ink,2.6);
    if(!above){
      path(c,[-172,top,168,top,168,32,104,64,75,97,9,180,-65,99,-118,52,-172,32],face,ink,4.4);
      for(const s of [-1,1]){
        line(c,0,147,106*s,37,ink,12);
        line(c,0,142,106*s,32,'#45505b',3);
      }
    }
    c.fillStyle=ink;c.fillRect(-width,top,width*2,446-top);
    c.fillStyle=face;c.fillRect(-width+3,top,2*width-6,401-top);
    line(c,-width+5,top,-width+5,400,'#697078',2);
    line(c,width-6,top,width-6,400,'#101725',4);
    if(d.low){
      line(c,0,314,0,398,'#7d5634',4);
    }else{
      for(let i=0;i<6;i++)M.bolt(c,-width+10,45+i*64,3.7,0);
    }
    const w=width-5;
    for(let i=0;i<4;i++){
      const y=304+22*i;
      path(c,[-w,y,w,y+8,w,y+18,-w,y+10],gate?'#be7a3d':'#836040');
    }
    if(gate){
      for(const side of [-1,1]){
        const u=side*20;
        line(c,u,142,u,251,ink,13);
        line(c,u,147,u,248,side===1?'#e78243':'#ffaf55',5);
      }
      glow(c,0,200,119,255,'#ff9344',.43);
    }
    c.restore();
  }

  function span(c,d,entry){
    const {x,end,above,first,i,id}=entry;
    if(end<0||x>d.w)return;
    c.save();c.beginPath();c.rect(x-.55,d.top-10,end-x+1,489-d.top);c.clip();
    back(c,d,above);
    const bottom=above?365:389;
    c.fillStyle=ink;c.fillRect(x,bottom,end-x,119);
    c.fillStyle=iron;c.fillRect(x,bottom+3,end-x,27);
    line(c,x,bottom+4,end,bottom+4,'#475660',1.65);
    const gap=d.span*.5;
    if(above){
      line(c,x,41,end,41,ink,17);
      line(c,x,39,end,39,'#344358',8);
      line(c,x,36,end,36,'#455365',1.8);
    }else{
      line(c,x,23,end,23,ink,37);
      line(c,x,25,end,25,iron,22);
      line(c,x,19,end,19,'#4e5863',2);
    }
    const count=Math.round((end-x)/gap);
    for(let j=1;j<=count;j++){
      const a=x+gap*j;
      if(a< -gap-165||a>d.w+gap+132)continue;
      if(!above){
        cable(c,a-gap,14,gap,78,6);
        if(!d.low)cable(c,a-gap,22,gap,59,3);
      }else cable(c,a-gap,48,gap,28,2.4);
      if(j===count)continue;
      rib(c,d,a,above,false);
      const u=a+41;
      line(c,a+12,184,u,184,ink,6);
      line(c,a+13,183,u,183,'#3f4a5a',2);
      line(c,a+14,213,u,202,ink,4);
      glow(c,u,202,141,129,d.line.light,.29);
      line(c,u,185,u,213,ink,14);
      line(c,u,186,u,211,d.line.light,5);
    }
    c.restore();
    if(identify(d.line,first-1,d.plate.tileW)!==id)rib(c,d,x,above,true);
    if(identify(d.line,i+1,d.plate.tileW)!==id)rib(c,d,end,above,true);
  }

  function collect(c,d,p){
    if(p.x>d.w+202||p.x+d.span< -202)return;
    const r=d.line;
    const id=p.section=identify(r,p.i,d.plate.tileW);
    if(id>=0){platform(c,d,p);return;}
    const last=d.lastSpan;
    if(last && last.i===p.i-1&&last.id===id){
      last.i=p.i;last.end=p.x+d.span;
    }else{
      const element={x:p.x,end:p.x+d.span,first:p.i,i:p.i,id,above:r.surface.includes(-1-id)};
      d.crossings.push(element);d.lastSpan=element;
    }
  }

  D.rooms.subway=(c,d)=>{
    d.line=d.run.line??=route(d);
    const light=d.run.lighting??={output,route:d.line};
    light.width=d.plate.tileW;
    d.crossings=[];
    D.tiles(c,d,collect,205);
    for(const entry of d.crossings)span(c,d,entry);
    if(!d.line.train)D.drift(c,d,448,21,378,728,112,.17);
  };
  global.Underground={route,identify};
})(window);
