// Cold store. The carrier runs independently of the tiled backdrop.
// Each hook has its own length, phase and response to a nearby shock.
(function(global){
  'use strict';
  const D=global.District,M=global.Machinery;
  const {path,oval,line,clamp,glow,mod,shaft}=D;
  const {sin,cos,PI}=Math;
  const ink='#0e1a29',steel='#526173',cold='#7edffd';

  function steelHook(c,t,dim){
    c.save();c.scale(.7+.24*cos(t),1);
    c.beginPath();c.moveTo(0,-4);c.lineTo(0,8);
    c.bezierCurveTo(0,19,-18,23,-18,39);
    c.bezierCurveTo(-18,60,23,60,16,30);
    c.lineWidth=12;c.strokeStyle=ink;c.stroke();
    c.lineWidth=7;c.strokeStyle=dim?'#263746':'#748897';c.stroke();
    c.lineWidth=2;c.strokeStyle=dim?'#516271':'#b0c9d4';c.stroke();
    path(c,[20,31,9,16,12,35],'#647687',ink,2.2);
    line(c,17,31,12,22,'#cddee7',1.25);
    oval(c,0,0,9,7,ink);oval(c,0,-1,6.1,4,steel);
    line(c,-13,28,-10,24,'#edf9fe',2);
    c.restore();
  }

  function packageCut(c,light,t){
    // Paper shroud tied to the trolley. Most of the conveyor is empty.
    const wrap=light?'#7b8488':'#394356';
    c.save();c.rotate(.057*cos(t*1.35));
    line(c,0,-8,-4,9,ink,4.7);line(c,0,-8,4,9,ink,4.7);
    path(c,[-8,2,-14,-8,2,-4,15,-9,9,6,6,16,11,26,23,48,20,71,9,87,-8,100,-18,84,-24,64,-20,36,-9,17],wrap,ink,3.8);
    path(c,[-9,12,-2,31,13,44,-6,36,6,72,17,60,7,82,-10,94,-19,61,-12,32],'#20293970');
    path(c,[6,21,18,45,17,64,14,47,5,39,10,37],light?'#afaaa0':'#526273');
    path(c,[-18,68,-11,75,-6,72,0,78,8,73,4,84,-8,96,-16,82],light?'#633739':'#442334');
    line(c,-12,10,10,11,ink,6);
    for(let i=0;i<4;i++){
      const y=30+13*i,w=15+sin(i)*6;
      line(c,-w,y,w,y+4,ink,2.65);
      line(c,-w,y-.7,w,y+3.1,'#b19e86',.94);
      line(c,w,y+4,-w*.85,y+11,'#1a1e2d',1.5);
    }
    line(c,-11,9,9,12,'#ba9b80',2);
    c.restore();
  }

  function trolley(c,d){
    const t=d.t,spacing=391;
    const origin=d.cam*.91+(d.quiet?0:t*23.5);
    const y=52;
    const start=Math.floor((origin-110)/spacing);
    if(d.top<90){
      line(c,-18,y,d.w+18,y,'#0e1726',16);
      line(c,-18,y-2,d.w+18,y-2,'#303a46',7);
      line(c,-18,y-5,d.w+18,y-5,'#506475',1.9);
      for(let x=mod(-d.cam*.91+102,820);x<d.w;x+=820){
        line(c,x,y,x,d.top,ink,11);
        line(c,x-3,y,x-3,d.top,steel,2.5);
        M.bolt(c,x,y,10,0);
      }
    }
    for(let i=start;i*spacing-origin<d.w+103;i++){
      const x=spacing*i-origin;
      const loaded=mod(i,5)===3;
      const len=loaded?166:161+mod(i*113,64);
      const wx=d.e.cameraX+x*d.s;
      const near=Math.abs(wx-d.run.blastX);
      const age=t-d.run.blast;
      const shock=clamp(1-near/692)*Math.exp(-age*1.1)*Math.sign(d.run.blastX-wx);
      const angle=d.quiet?.026:.081*sin(t*2.35+i*4.26)+.052*cos(t*.81+i)+shock*.59*sin(age*6.85);
      const a=x-len*sin(angle),b=y+17+len*cos(angle);
      if(d.top<93){
        M.bolt(c,x,y-4,17,0);
        line(c,x-9,y+8,x,y+22,ink,6);line(c,x+9,y+8,x,y+22,ink,6);
      }
      M.chain(c,x,y+15,len+3,angle,1.14);
      c.save();c.translate(a,b);c.rotate(angle);
      if(loaded)packageCut(c,true,t);
      else steelHook(c,t*.79+i,false);
      c.restore();
    }
  }

  function rail(c,x){
    c.fillStyle=ink;c.fillRect(x-9,216,18,49);
    c.fillStyle='#414551';c.fillRect(x-7,217,14,45);
    M.bolt(c,x,222,6,0);M.bolt(c,x,255,6,0);
  }
  function vault(c,d,p,t){
    const age=t-d.run.alarm;
    const heat=t-d.run.power;
    const pulse=clamp(Math.min(age*1.61,(4.55-age)*.83));
    const boost=clamp(1-heat*.7);
    const servo=mod(p.j,4)===1?.71:.125*(1+sin(.83*t+p.i));
    const shift=Math.round((d.quiet?.31:Math.max(pulse,servo))*98);
    const open=shift/98;
    const x=498-shift;
    const parallax=(d.w*.5-(p.x+507))*.061;
    c.save();c.beginPath();c.rect(x,244,585-x,225);c.clip();
    c.fillStyle='#09172a';c.fillRect(x,245,592-x,225);
    for(let i=0;i<5;i++){
      const u=i/5,v=1-u,y=246+89*u;
      const x1=365*v+(478+parallax)*u,x2=588*v+(535+parallax)*u;
      line(c,x1,y,x2,y,'#273b50',6*v+1);
      line(c,x2,y,x2,471-u*58,'#172d44',8*v+2);
      line(c,x2-5,y,x2-5,471-u*58,'#3b586e',1.2);
      line(c,494+parallax-38*v,y+3,513+parallax+18*v,y+3,cold,3.45*v+1.5);
    }
    const intensity=clamp(.65+.2*cos(t*3.2)+.32*boost);
    glow(c,518+parallax,364,203,313,'#51b7ff',intensity*.78);
    for(let i=0;i<3;i++){
      const a=430+57*i+parallax*(.22*i);
      const tilt=(d.quiet?0:.086)*sin(t*2.43+i);
      c.save();c.translate(a,250);c.rotate(tilt);c.scale(.68+i*.1,.68+i*.1);
      line(c,0,-2,0,63,ink,3);
      c.translate(0,63);
      if(i!==1)packageCut(c,false,t);else steelHook(c,t,true);
      c.restore();
    }
    shaft(c,548+parallax,263,466,499,105,'#86eaff',intensity);
    for(let i=0;i<11;i++){
      const a=413+mod(37*i,178);
      const h=14+mod(i*23,51);
      path(c,[a-7,243,a+3,242,a-2,243+h*.44,a-3,244+h,a-5,242+h*.61],'#89c6d9a1');
    }
    c.restore();
    // Slide the painted door itself along the original overhead track.
    const k=d.bg.height/720;
    c.drawImage(d.bg,339*k,245*k,160*k,224*k,339-shift,245,160,224);
    line(c,x-1,244,x-1,465,ink,5.6);line(c,x-4,243,x-4,461,'#9cc0cb',1.7);
    rail(c,x-23);rail(c,x-124);
    glow(c,x+7,399,192,238,cold,.13+open*.28);
    if(boost>0)glow(c,x+37,407,295,352,cold,.58*boost);
    const layers=d.low?2:4;
    for(let i=0;i<layers;i++){
      const u=mod(t*.38+i/layers,1);
      D.haze(c,533-u*83,429+41*u,164+289*u,118+64*u,(1-u)*(.39+.34*open+.24*boost));
    }
  }
  function chill(c,d,p){
    if(p.x>d.w+40||p.x+d.span< -15)return;
    const t=d.t;
    const variant=mod(p.j,4);
    if(variant%2&&p.x+199<d.w&&p.x+712>0)vault(c,d,p,t);
    if(variant!==3&&p.x+936>0&&p.x+676<d.w){
      const on=clamp(1-(d.t-d.run.power)*.77);
      const k=mod(p.j,3);
      const x=774+k*14,y=k===2?335:309;
      M.fan(c,x,y,k===2?71:59,(t+(d.quiet?0:.19*cos(t*2.6)))*(d.quiet?.27:2.61),0,on,d.low);
      if(on)glow(c,x,y,178,153,cold,.47*on);
      if(k===1){
        M.chain(c,913,128,172,.071*sin(t*1.87),.86);
        c.save();c.translate(913-12*sin(t*1.87),298);c.scale(.77,.77);steelHook(c,t,true);c.restore();
      }
    }
    global.SetPiece.freezer(c,d,p,packageCut,steelHook);
    const pressure=clamp(1-(t-d.run.power)*.53);
    const vapor=Math.max(pressure,.64*clamp(3*sin(t*.95+p.i)-1.51));
    M.steam(c,d,196,318,t,vapor,-1);
    if(!d.quiet){
      for(const x of [115,310,801,957,1105]){
        const u=mod(t*.67+x*.429,1);
        const y=94+368*u*u;
        line(c,x,y,x,y+11*u,'#85c5da96',1.56);
        if(u>.84)oval(c,x+4,466,11*(u-.84)*5,1.6,'#a5e5f695');
      }
    }
  }
  D.rooms.slaughter=(c,d)=>{
    D.tiles(c,d,chill);
    trolley(c,d);
    D.drift(c,d,446,34,328,588,114,.26);
    if(!d.low)D.drift(c,d,470,61,441,704,67,.188,.973);
  };
  global.ColdStore={steelHook};
})(window);
