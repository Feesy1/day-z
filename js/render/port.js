// A separate depth plane for port traffic. The small pilot boat passes
// behind the wall and the light mast. Cargo in the rescue route belongs
// to the actual crane encounter and takes precedence over the trolley.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,clamp,glow,mod,shaft}=D;
  const {sin,cos,PI}=Math;
  const ink='#0f1c30',iron='#27394b',edge='#526578';
  const amber='#ffbc63',frost='#9cdbfc';
  const colors=[
    ['#773a33','#51272b','#975942'],
    ['#304655','#1a2a3d','#476571'],
    ['#5d553e','#3c3530','#76674b']
  ];
  function stamp(c,x,y,size,word,color){
    c.fillStyle=color;c.font='900 '+size+'px "Arial Black",Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y);
  }

  function cargo(c,d,p,t){
    // Far travelling bridge beam with a wheeled electric winch.
    const idx=mod(p.j,3);
    const start=553,stop=1082;
    const x=805+131*cos(t*.57);
    const a=53+Math.min(0,d.top);
    const y=180+sin(t*.72)*47;
    const rocked=clamp(1-(d.t-d.run.blast)*.67);
    const tilt=.07*sin(t*1.6)+.016*cos(t*.72)+rocked*.15*sin(11*t);
    const mid=x+Math.sin(tilt)*(y-a);
    const tone=colors[idx],bg=tone[0],side=tone[1];
    const warm=tone[2];
    c.save();
    c.fillStyle=ink;c.fillRect(start,a,stop-start,14);
    c.fillStyle=iron;c.fillRect(start+1,a+3,stop-start-2,6);
    line(c,start,a,stop,a,edge,2);
    for(let i=0;i<2;i++){
      const end=i===0?start:stop,dir=i===0?1:-1;
      line(c,end-2*dir,a+10,end-42*dir,a-99,ink,8);
      line(c,end+37*dir,a+3,end-14*dir,a-48,ink,6);
      line(c,end+.2*dir,a+10,end-40*dir,a-99,edge,1.8);
      line(c,end+37*dir,a+2,end-14*dir,a-49,edge,1.25);
    }
    for(let i=0;i<15;i++){
      const u=start+35*i;
      path(c,[u,a,u+18,a-23,u+35,a],null,ink,2.4);
      line(c,u,a+4,u+1,a+5,edge,1.5);
    }
    line(c,start,a-24,stop,a-24,ink,5);
    line(c,start,a-25,stop,a-25,edge,1);
    c.fillStyle='#504438';c.fillRect(x-28,a+1,56,22);
    c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x-28,a+1,56,22);
    for(const k of [-1,1]){
      oval(c,x+k*18,a,8.5,8.3,ink);
      oval(c,x+k*18,a,5.6,5.5,edge);
      oval(c,x+k*18,a,2.6,2.65,iron);
      line(c,x+k*17,a+23,mid+k*86,y-k*86*tilt,ink,2.7);
      line(c,x+k*17+1,a+23,mid+k*86+1,y-k*86*tilt,'#718095',.63);
      if(!d.low)line(c,x+k*9,a+23,mid+k*67,y-k*67*tilt,ink,1.4);
    }
    const aa=.5+.4*cos(t*4.68);
    oval(c,x,a+24,4,3.8,'#ffc980');
    glow(c,x,a+25,68,64,amber,aa);
    shaft(c,x,a+24,mid,y+17,99,amber,aa*.69);
    // The foreshortened side and end braces change with the camera.
    const perspective=(d.w*.5-(p.x+mid))*.042;
    c.translate(mid,y);c.rotate(-tilt);
    c.fillStyle=bg;c.fillRect(-94,0,188,77);
    c.strokeStyle=ink;c.lineWidth=2.5;c.strokeRect(-94,0,188,77);
    if(Math.abs(perspective)>.7){
      const u=perspective<0?-94:94;
      path(c,[u,0,u+perspective,Math.abs(perspective)*.22,u+perspective,76-Math.abs(perspective)*.23,u,77],side,ink,2);
      for(const k of [.25,.72])line(c,u+perspective*k,8,u+perspective*k,69,ink,1.3);
    }
    for(let i=-85;i<92;i+=12){
      c.fillStyle=side;c.fillRect(i,5,7,67);
      line(c,i+7,5,i+7,70,warm,1.4);
    }
    line(c,-91,3,91,3,warm,2.6);
    line(c,-91,73,91,73,ink,1.9);
    for(const u of [-90,90])for(const v of [3,73])oval(c,u,v,2,2,ink);
    stamp(c,-54,28,21,String(21+mod(p.j*13,75)),'#d0caaa82');
    for(let i=0;i<3;i++)line(c,55,18+i*5,73-i*2,18+i*5,'#c7bd9e87',1.8);
    c.restore();
    // Dark moving patch sweeps the coping as the crane passes.
    const p0=c.globalAlpha;
    c.globalAlpha=.36+.14*sin(t*.72);
    D.mist(c,mid+14,406,332,58,.69);
    c.globalAlpha=p0;
  }
  function launch(c,x,y,t,dir){
    c.save();c.translate(x,y+sin(t*3)*2.1);c.scale(dir,1);
    c.rotate(.029*sin(t*2.7)-.033);
    c.globalAlpha=.86;
    line(c,-28,-35,-28,-83,ink,2.2);
    line(c,-27,-65,-9,-34,ink,2);
    line(c,-38,-61,-20,-61,ink,1.6);
    line(c,14,-37,21,-57,ink,1.5);
    path(c,[-72,-8,-65,-16,-33,-17,-25,-37,18,-37,28,-19,42,-19,55,-12,71,-13,62,2,-63,3],iron,ink,2.7);
    path(c,[-76,-8,-17,-9,80,-17,63,3,39,7,-54,5],ink,ink,2);
    path(c,[-29,-39,19,-39,25,-35,-35,-35],edge,ink,1.25);
    path(c,[-72,-6,32,-10,72,-14,69,-11,-68,-3],'#b76443');
    path(c,[-8,-10,5,-11,-6,3,-19,4],'#a79a7c');
    for(let i=0;i<4;i++){
      const a=i*10-21;
      c.fillStyle='#d3955e';c.fillRect(a,-33,7,9);
      line(c,a+1,-30,a+5,-30,'#f3d37d',1.5);
    }
    line(c,-62,-16,-62,-23,ink,1.75);line(c,-63,-23,-28,-24,ink,1.55);
    line(c,33,-12,33,-23,ink,1.42);line(c,70,-16,70,-23,ink,1.42);
    line(c,32,-23,70,-24,ink,1.5);
    glow(c,-5,-29,84,38,'#ffb251',.26);
    glow(c,-28,-81,32,28,'#ff412c',.41+.36*sin(t*5));
    oval(c,-28,-81,1.6,1.6,'#ffbd74');
    glow(c,55,-15,56,38,frost,.31);
    line(c,53,-15,57,-15,'#dafefe',2);
    c.restore();
    for(let i=0;i<17;i++){
      const r=mod(i*.172+t*.89,1);
      const u=x-dir*(48+142*r),v=y+i%5*2-1;
      line(c,u,v,u+dir*(9-r*4),v-1.6*sin(i+2*t),'#bbd7e852',1.3);
    }
    for(let i=0;i<8;i++){
      const a=x-17*dir+4*cos(i*4.2+t*5.2);
      line(c,a,y+i*2+4,a+17,y+i*2+4,'#ffe38963',1.55);
    }
  }

  function harbor(c,d,p){
    if(p.x>d.w+21||p.x+d.span< -15)return;
    const j=mod(p.j,12),t=d.t,slow=d.reduced?.25:1;
    const age=t-d.run.alarm;
    const alert=age<3;
    const pulse=.47+.36*sin(t*(alert?9:3.72)+p.i);
    const search=sin((t*.62+j)*slow);
    if(p.x+549<d.w&&p.x+1100>0){
      const lampX=924,lampY=274;
      // The warship's running lights and rotating search beam.
      const k=.74+.25*cos(t*2.3);
      if(j%4!==2){
        for(let i=0;i<5;i++){
          const a=905+i*9;
          c.fillStyle=i%3?'#8f8275':'#e5b467';c.fillRect(a,284,5,5);
        }
        glow(c,922,286,148,91,'#ffc479',.22);
        oval(c,lampX,lampY,6.6,4.7,ink);
        oval(c,lampX-2,lampY,3,2.68,'#f0f9fc');
        shaft(c,lampX-4,lampY,641+188*search,343+19*search,91,frost,k*.72);
        glow(c,lampX-5,lampY,68,62,'#ceffff',.43);
      }
      glow(c,989,111,46,43,'#ff513c',pulse*.77);
      oval(c,989,111,1.94,1.8,pulse>.47?'#ff8b67':'#993c39');
      line(c,936,199,962,199,'#233a4b',2);
      // The ship's radar dish turns edge on and broadside.
      const rad=cos(1.7*t*slow+j);
      c.save();c.translate(1013,233);c.scale(rad,1);
      path(c,[-16,-3,15,-6,15,2,-16,5],iron,ink,2);
      line(c,-13,-2,14,-4,edge,1.2);
      c.restore();
      if(j%4===2||j%4===3){
        D.fire(c,884,320,.43,t+j,d.low);
        D.fire(c,1033,294,.57,t+j*1.48,d.low);
      }
      D.haze(c,746,331,414,129,.2);
      c.save();
      c.beginPath();c.rect(337,194,740,196);c.rect(441,194,12,196);c.clip('evenodd');
      const f=mod(t+j*3,15);
      if(f<10.7&&!d.reduced){
        const dir=j%2?1:-1;
        const x=707+dir*(99*f-530);
        launch(c,x,374,t,dir);
      }
      c.restore();
      for(let i=0;i<(d.low?13:24);i++){
        const f=mod(i*.1394+t*.38,1),x=547+sin(t*2+i)*6+mod(37*i,102),y=353+mod(i*13+t*3.4,36);
        line(c,x,y,x+13*f+4,y-.6,'#aacced4c',1);
      }
      if(!d.reduced&&d.m?.day!==19&&j%3===0)cargo(c,d,p,d.t*.74+j);
      if(j%3===1&&!d.reduced){
        // Recede into mist on either side of the channel. The search
        // helicopter never changes its facing in an open stretch of sky.
        const u=mod(t+j*2.7,13)/13;
        const x=622+393*(p.i%2?u:1-u);
        const dir=p.i%2?1:-1;
        const alpha=clamp(5*Math.min(u,1-u));
        if(p.x+x> -116&&p.x+x<d.w+116&&alpha>0){
          c.save();c.translate(-p.x,0);c.globalAlpha=.94*alpha;
          global.DistrictSky.helicopter(c,d,p.x+x,126+sin(t*1.35)*5,.46+alpha*.11,dir,356);
          c.restore();
        }
      }
    }
    if(p.x+332>0&&p.x+51<d.w){
      // Painted cargo labels stay flush with the corrugation.
      const n=104+mod(61*p.j,513);
      stamp(c,130,284,27,String(n),'#d0c4aa67');
      for(let i=0;i<4;i++)line(c,243,263+4*i,263-3*(i%2),263+4*i,'#cec6a479',1.63);
      if(j%2){
        path(c,[191,255,211,274,191,293,171,274],'#ba853eaa',ink,2.2);
        line(c,191,267,191,276,ink,2.7);
        oval(c,191,281,1.8,1.8,ink);
      }
      if(j%3===2){
        global.Inhabitants.ribbon(c,313,244,11,45,t*3.1,.46,'#9b4d38','#b96249');
      }
    }
    // A wet breakwater. Little arcs of spray and falling drips, all
    // within the concrete face, not on the playable deck.
    if(d.low||d.reduced)return;
    for(let i=0;i<22;i++){
      const x=mod(i*241.79+p.j*194,1191),u=mod(t*.64+i*.39,1);
      if(p.x+x<0||p.x+x>d.w)continue;
      line(c,x,397+u*90,x,403+u*94,'#82aace30',1.8);
      if(u<.28){
        const a=u/.28;
        line(c,x,391,x-9*a,391-18*sin(a*PI),'#cedcee60',.85);
        oval(c,x+6*a,391-12*sin(a*PI),1.2,1.2,'#acddff5f');
      }
    }
  }
  D.rooms.docks=(c,d)=>{
    D.tiles(c,d,harbor,54);
    D.drift(c,d,370,31,432,718,97,.16,.837);
    if(!d.low)D.drift(c,d,503,-23,507,668,49,.09,.957);
  };
  global.PortArt={stamp};
})(window);
