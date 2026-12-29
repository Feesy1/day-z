// Foundry countershafts, bellows and hot metal. The mating gears follow
// the same displacement at their pitch radii, including during a stall.
(function(global){
  'use strict';
  const D=global.District,M=global.Machinery;
  const {path,oval,line,clamp,glow,mod,shaft}=D;
  const {sin,cos,PI}=Math;
  const ink='#161523',orange='#ff8832';
  const gears={};

  function wheel(teeth){
    if(gears[teeth])return gears[teeth];
    const radius=teeth*3.2;
    const r=radius+9;
    const g=D.layer(Math.ceil(4*r),Math.ceil(4*r));
    g.scale(2,2);g.translate(r,r);g.lineJoin='round';
    g.beginPath();
    for(let i=0;i<teeth;i++){
      const a=i/teeth*2*PI;
      for(let j=0;j<4;j++){
        const angle=a+(.25*j-.375)*2*PI/teeth;
        const rad=radius+(j===0||j===3?-4:3.85);
        g.lineTo(cos(angle)*rad,sin(angle)*rad);
      }
    }
    g.closePath();
    g.fillStyle='#59453f';g.fill();
    g.lineWidth=3.25;g.strokeStyle=ink;g.stroke();
    oval(g,0,0,radius-7,radius-7,'#2c2832');
    oval(g,0,0,radius-10,radius-10,ink);
    g.save();
    for(let i=0;i<6;i++){
      g.rotate(PI/3);
      path(g,[-6,0,-5,-radius+8,5,-radius+8,6,0],'#423a3c');
      line(g,-4,-10,-4,-radius+8,'#976443',1.45);
      line(g,0,0,0,-radius+14,'#2e2a36',2);
    }
    g.restore();
    for(let i=0;i<teeth;i++){
      const a=PI*2*i/teeth;
      const x=cos(a)*(radius-4),y=sin(a)*(radius-4);
      line(g,x,y,x+cos(a)*4,y+sin(a)*4,'#976e50',2.4);
    }
    oval(g,0,0,radius*.37,radius*.37,ink);
    M.bolt(g,0,0,radius*.31,1);
    line(g,1,1,radius*.21,3,'#291c20',3);
    return gears[teeth]=g.canvas;
  }
  function gear(c,x,y,teeth,angle){
    const spr=wheel(teeth),r=spr.width*.25;
    c.save();c.translate(x,y);
    oval(c,6,7,r-5,r-5,'#0e1221a6');
    c.rotate(angle);c.drawImage(spr,-r,-r,r*2,r*2);c.restore();
  }

  function pressure(c,x,y,phase,boost){
    const angle=.76*sin(phase)+boost*1.12-.33+.05*sin(phase*14.1);
    c.save();c.translate(x,y);
    oval(c,0,0,11.8,11.8,'#b3a68e');
    c.beginPath();c.arc(0,0,10.6,-.61,.3);c.lineWidth=2.3;c.strokeStyle='#913431';c.stroke();
    c.rotate(angle);
    line(c,0,0,0,-10,ink,1.56);oval(c,0,0,2.1,2.1,ink);c.restore();
  }
  function exhaust(c,d,p,t){
    const alarm=d.heat;
    const cycle=.51+.5*sin(t*.96);
    const vent=clamp(2.65*cycle-1.6);
    pressure(c,184,294,t*.96,alarm);
    pressure(c,1099,294,t*.96-.53,alarm);
    M.steam(c,d,215,373,t,Math.max(vent,alarm),1);
    if(!d.low)M.steam(c,d,1091,327,t+.3,Math.max(1-vent*2,alarm)*.75,-1);
    const speed=t*.53+.36*sin(t*.61);
    const side=mod(p.j,2);
    if(p.x+59<d.w&&p.x+309>0){
      if(side){
        line(c,35,192,156,192,ink,18);
        line(c,35,184,158,184,'#655046',2.4);
        line(c,35,200,158,200,'#655046',2.4);
        M.bolt(c,37,192,6,1);
      }
      gear(c,206,214,18,speed);
      gear(c,206,119,12,-speed*1.5+PI/12);
      if(side){
        const ax=206+33*cos(speed),ay=214+33*sin(speed);
        const by=192;
        const bx=ax-Math.sqrt(118*118-(by-ay)*(by-ay));
        c.fillStyle='#252331';c.fillRect(bx-12,by-9,24,18);
        line(c,ax,ay,bx,by,ink,14);line(c,ax,ay,bx,by,'#785144',9);
        line(c,ax,ay-3,bx,by-3,'#ba8264',1.8);
        M.bolt(c,ax,ay,9,1);M.bolt(c,bx,by,9,1);
      }
    }
    if(p.x+972<d.w&&p.x+1193>0){
      if(!side)M.fan(c,1093,215,49,speed*3.8,1,vent,d.low);
      else{
        gear(c,1094,221,15,-speed*.92);
        gear(c,1094,135,12,speed*1.15);
      }
    }
  }

  function sparks(c,x,y,t,n,boost){
    for(let i=0;i<n;i++){
      const u=mod(t*(.783+.27*cos(i))+i*.28673,1);
      const h=64+46*sin(i*3.85)+26*boost;
      const a=x-17+29*cos(i*4.29)+sin(i*4+u*5)*(13+36*u),b=y-h*u;
      c.globalAlpha=clamp(1.34-u);
      line(c,a,b,a+2*cos(i),b-3-u*3,i%2?'#fb762a':'#ffe796',1.42);
    }
    c.globalAlpha=1;
  }
  function furnace(c,d,p,t){
    const x=721,y=341;
    const heat=clamp(.42+.21*cos(t*4.1)+.09*sin(t*16.36)+d.heat*.78);
    const e=mod(p.j,3);
    c.save();c.beginPath();c.rect(664,310,126,56);c.clip();
    c.fillStyle='#a23b20';c.fillRect(661,305,132,67);
    glow(c,711,365,208,156,'#ffd344',.93);
    for(let i=0;i<8;i++){
      const a=672+15*i;
      const b=321+9*sin(i+t*13)-heat*12;
      c.beginPath();c.moveTo(a-8,367);
      c.quadraticCurveTo(a-17,b+9,a+cos(i+t*4)*7,b);
      c.bezierCurveTo(a-2,b+21,a+13,b+12,a+9,367);
      c.fillStyle=i%2?'#ffc140':'#ffe062';c.fill();
      oval(c,a,363,6.6,13+17*heat,'#ffe99c');
    }
    for(let i=0;i<8;i++){
      const a=665+i*17.53;
      line(c,a,309,a,370,'#62281e',5.38);
      line(c,a+1.9,309,a+1.9,370,'#ff912a',1.5);
    }
    c.restore();
    glow(c,x,y,310,265,'#ff691d',.46+heat*.45);
    glow(c,x,y,171,94,'#ffda48',.43+.56*heat);
    if(!d.reduced){
      for(const s of [-1,1])shaft(c,x,y,698+266*s,357+sin(t*.72)*21,92,orange,.39+heat*.14);
      sparks(c,724,319,t,d.low?9:22,d.heat);
    }
    glow(c,726,446,301,53,orange,.44+.44*heat);
    if(e!==0){
      // A refractory shutter travels vertically in two greased guides.
      const k=e===2?clamp(.59+sin(t*.78)*.43-.57*d.heat):.18;
      const bottom=317+k*47;
      path(c,[640,bottom-62,795,bottom-62,795,bottom,640,bottom],'#32303a',ink,3.8);
      for(let i=0;i<4;i++){
        const a=bottom-53+i*14;
        line(c,643,a,791,a,'#181829',6);
        line(c,643,a-2,791,a-2,'#79503b',2.6);
      }
      line(c,641,bottom,794,bottom,ink,5);
      line(c,644,bottom+1,791,bottom+1,'#ff9b40',2);
      for(const a of [643,789]){
        line(c,a,245,a,375,ink,7);
        line(c,a-1,244,a-1,375,'#6b4c37',2.2);
        M.bolt(c,a,bottom-9,6.5,1);
      }
    }
  }

  function ladle(c,d,p,t){
    const gap=mod(t+mod(p.j,8),10.7);
    line(c,369,98,915,98,ink,10);line(c,369,96,915,96,'#75503e',2.7);
    for(const a of [369,915])M.bolt(c,a,98,10,1);
    if(gap>7.72||d.quiet)return;
    const k=sin(gap/7.72*PI)**2;
    const aIn=.5-.5*cos(PI*clamp(gap/2.63));
    const aOut=.5-.5*cos(PI*clamp((gap-5.09)/2.63));
    const x=269+397*aIn+374*aOut;
    const tip=clamp((k-.65)*3.1);
    const y=176+23*k;
    const a=tip*.68+.055*sin(t*2.7);
    c.save();c.beginPath();c.rect(375,87,535,353);c.clip();
    for(let s=-1;s<2;s+=2){
      const u=x+s*23*cos(a)-10*sin(a);
      const v=y+10*cos(a)+s*23*sin(a);
      line(c,x+s*18,106,u,v,ink,4.2);
      line(c,x+s*18+1,106,u+1,v,'#995c38',1.14);
      M.bolt(c,x+s*18,102,9,1);
    }
    const pourX=x+cos(a)*47+sin(a)*13,pourY=y+sin(a)*47-cos(a)*13;
    if(tip>.37){
      // The orange stream separates into droplets as the ladle rights.
      const width=clamp((tip-.37)*1.6);
      const v=321;
      for(let i=0;i<16;i++){
        const u=(i+mod(t*23.69,1))/16;
        const xx=pourX+12*u+sin(t*12+i)*2.1;
        const yy=pourY+(v-pourY)*u;
        line(c,xx,yy,xx+1,yy+11,'#eb6629',width*8*(1-.41*u)+.73);
        line(c,xx,yy,xx+1,yy+10,'#ffe08a',width*3.65*(1-.41*u)+.43);
      }
      glow(c,pourX+8,265,80,265,orange,width*.94);
      sparks(c,pourX+23,327,t,13,width);
    }
    c.translate(x,y);c.rotate(a);
    path(c,[-43,-14,46,-14,30,44,-30,44],'#562e26',ink,4);
    path(c,[-38,-10,-9,-11,-6,39,-24,39],'#33232b');
    for(let i=0;i<3;i++){
      const s=39-5*i;
      line(c,-s,-8+21*i,s,-8+21*i,ink,5.3);
      line(c,-s,-9+21*i,s,-9+21*i,'#996448',1.72);
    }
    oval(c,1,-14,48,8,ink);oval(c,1,-13,44,5.25,'#ffc549');
    glow(c,2,-14,147,90,orange,.75);
    M.bolt(c,-23,10,9,1);M.bolt(c,23,10,9,1);
    c.restore();
  }
  function hall(c,d,p){
    if(p.x>d.w+45||p.x+d.span< -15)return;
    const t=d.t+.58*mod(p.j,18);
    exhaust(c,d,p,d.quiet?t*.33:t);
    if(p.x+948>0&&p.x+332<d.w){
      const n=mod(p.j,4);
      if(n===0||n===2)furnace(c,d,p,t);
      global.SetPiece.forging(c,d,p,t,sparks);
      if(n===0||n===3)ladle(c,d,p,t);
    }
  }
  D.rooms.factory=(c,d)=>{
    d.heat=clamp(1-(d.t-Math.max(d.run.alarm,d.run.power,d.run.trip))*.67);
    D.tiles(c,d,hall);
    D.drift(c,d,422,21,473,693,69,.13);
  };
})(window);
