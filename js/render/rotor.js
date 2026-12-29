// The return pipe, inspection window and rotor all belong to the same
// cooling loop. Four sectors follow the actual cut feeds. The last flush
// propagates out of the turbine and down the live conduits.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece,M=global.Machinery;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {cos,sin,PI,min,max}=Math;
  const frame=new S.Room();
  const ink='#0b1424',metal='#263348',lip='#657684';
  const ember='#ff7636',ice='#81fbef';
  function ring(c,x,y,r,w,color,start=0,end=PI*2){
    c.beginPath();c.arc(x,y,r,start,end);
    c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function casing(c,w,h){
    const r=seed(148);
    c.translate(w*.5,h*.5);
    const color=grad(c,-133,-121,97,128,'#1c2a42','#445067','#142035','#182438','#32405a');
    path(c,[-98,-143,99,-143,141,-104,141,111,113,143,-111,143,-141,111,-141,-104],color,ink,4.2);
    for(const dir of [-1,1]){
      const x=dir*122;
      line(c,dir*97,-132,dir*132,-97,lip,2.1);
      line(c,dir*97,-127,dir*128,-96,'#141d2e',2.2);
      for(const y of [106,-107]){
        const a=x-dir*14;
        oval(c,a,y,8,7.8,ink);oval(c,a,y,5.1,5,lip);
        line(c,a-3,y+1,a+3,y-1,ink,2.7);
      }
    }
    ring(c,0,0,118,36,ink);
    ring(c,0,0,123,17,'#41495b');
    ring(c,0,0,129,2,'#84808a');
    ring(c,0,0,110,5,'#2b3547');
    for(let i=0;i<32;i++){
      const a=i/32*2*PI;
      c.save();c.rotate(a);
      if(i%4===0){
        block(c,108,-11,25,22,'#202e43',ink,2.3);
        block(c,118,-8,8,16,'#3f505b',ink,1.3);
      }else{
        oval(c,121,0,4.5,4.5,ink);
        oval(c,120,-1,2.6,2.8,'#929493');
        line(c,118,0,121,2,ink,1);
      }
      if(i%4===2)line(c,111,11,132,11,ink,2.5);
      c.restore();
    }
    for(let j=0;j<147;j++){
      const a=r()*PI*2;
      const x=124*cos(a),y=124*sin(a);
      line(c,x,y,x+1+r()*6,y+r()*4,j%3?'#1a263987':'#c6ac853d',.5+r()*1.7);
    }
    c.globalCompositeOperation='destination-out';
    oval(c,0,0,102,102,'#000');
  }
  function fan(c,w,h){
    const r=seed(467);
    c.translate(w*.5,h*.5);
    for(let i=0;i<17;i++){
      c.rotate(PI*2/17);
      const blade=new Path2D('M26 -9 Q70 -12 97 -48 L107 -26 Q93 -3 26 6Z');
      c.fillStyle=grad(c,47,-25,93,12,'#58697e','#39455a','#122039');c.fill(blade);
      c.strokeStyle=ink;c.lineWidth=2.3;c.stroke(blade);
      line(c,79,-25,95,-38,'#9b9090',2.2);
      line(c,58,-6,82,-13,'#0e1a34',2.8);
      for(let j=0;j<12;j++){
        const a=r()*52+45,b=-.43*a+r()*12+8;
        block(c,a,b,2*r()+1,1,j%3?'#1822369e':'#ac917a76');
      }
    }
    ring(c,0,0,101,6,'#1d293b');
    ring(c,0,0,37,8,ink);
  }
  function bearings(c,w,h){
    c.translate(w/2,h/2);
    oval(c,0,0,54,54,ink);
    ring(c,0,0,47,10,lip);
    ring(c,0,0,43,9,'#354058');
    for(let i=0;i<12;i++){
      c.rotate(PI/6);
      block(c,36,-4,12,8,'#1b2439',ink,1.6);
      line(c,42,-3,47,-3,'#827579',1.8);
    }
    ring(c,0,0,31,5,'#465874');
    ring(c,0,0,24,7,'#1c2633');
    oval(c,0,0,19,19,'#333f53');
    oval(c,0,0,17,17,ink);
    path(c,[-4,-14,7,-14,15,-3,12,6,3,14,-9,10,-15,2,-13,-6],
      grad(c,0,-12,2,15,'#737683','#303645','#171b2a'),ink,1.4);
    line(c,-7,-4,2,-10,'#a59892',1.9);
  }
  const stator=[];
  for(let i=0;i<18;i++)stator.push([cos(i*PI/9),sin(i*PI/9)]);
  function core(c,f,d,p,mid,y){
    const end=374;
    const cooled=d.purge>.1||d.neutral>.63||d.injection>.61;
    const hot=cooled?ice:ember;
    const rate=d.quiet?0:1;
    const tilt=(d.t*.65+.12*sin(d.t*1.41)+p.j)*rate;
    const rearX=f.x(mid,end),rearY=f.y(y,end);
    const intensity=clamp(.65+.13*cos(d.t*4)+.48*d.boost-.37*d.shutdown/4+.37*d.purge);
    c.save();c.beginPath();c.arc(mid,y,108,0,PI*2);c.clip();
    block(c,mid-109,y-109,218,218,'#101626');
    // Back bore of the inspection hatch.
    oval(c,rearX,rearY,103,103,cooled?'#286379':'#8c3926');
    glow(c,rearX,rearY,184,158,hot,intensity);
    for(let i=0;i<18;i++){
      const [u,v]=stator[i],[a,b]=stator[(i+1)%18];
      f.face(mid+106*u,y+106*v,mid+106*a,y+106*b,0,end,
        i%3?'#20283f':'#161e32',ink,1.7);
      if(i%3===0)f.bar(mid+102*u,y+102*v,10,mid+102*u,y+102*v,end,hot,2.8);
    }
    for(const z of [294,195,94]){
      const u=f.x(mid,z),v=f.y(y,z),k=f.k(z);
      ring(c,u,v,92*k,7,'#101427');
      ring(c,u,v,92*k,2.7,cooled?'#46848d':'#934632');
    }
    const spin=layer('turbineFan',222,222,fan);
    c.save();
    const rotor=f.k(170);
    c.translate(f.x(mid,170),f.y(y,170));c.scale(rotor,rotor);c.rotate(tilt);
    c.drawImage(spin,-111,-111);
    ring(c,0,0,39,3,hot);
    for(let i=0;i<3;i++)ring(c,0,0,91,2.9,hot,i*2.094,i*2.094+.67);
    c.restore();
    // The bearing cap is closer than the rotor. Keep the shaft between
    // them visible at glancing angles.
    const delta=mid-f.x(mid,166),angle=Math.atan2(y-f.y(y,166),delta);
    const dx=23*cos(angle+PI*.5),dy=23*sin(angle+PI*.5);
    f.face(mid-dx,y-dy,mid+dx,y+dy,0,174,'#2c3546',ink,3.8);
    f.bar(mid-dx*.79,y-dy*.86,0,mid-dx*.79,y-dy*.86,171,'#6f7683',3.3);
    f.print(layer('coreBoss',119,118,bearings),mid-44,y-44,0,88,88);
    ring(c,mid,y,22,3.1,hot);
    glow(c,mid,y,93,88,hot,.38*intensity);
    c.restore();
    f.print(layer('coreRing',289,292,casing),mid-141,y-142,0,282,284);
    for(let i=0;i<4;i++){
      const a=i*PI/2+.24;
      const on=d.shutdown<=i;
      const ready=d.purge>(i+1)*.172;
      const tone=ready?ice:on?hot:'#27304a';
      ring(c,mid,y,107,4.4,tone,a,a+1.08);
      if(ready||on)glow(c,mid+108*cos(a+.54),y+108*sin(a+.54),91,73,tone,.37*intensity);
    }
  }
  function pipe(c,w,h){
    const r=seed(792);
    block(c,2,2,w-4,h-4,grad(c,3,7,w,9,'#171b27','#424b5d','#736776','#343245','#222332','#595769'),ink,2.1);
    line(c,8,2,8,h-12,'#786878',2.2);
    for(const y of [7,112,h-25]){
      block(c,1,y,w-2,18,'#394355',ink,2.2);
      block(c,4,y+6,w-9,7,'#151826',ink);
      for(const x of [6,w-7]){
        oval(c,x,y+9,3.8,3.7,ink);oval(c,x-.5,y+7,2,2,'#848177');
      }
    }
    for(let i=0;i<26;i++){
      const x=5+r()*26,y=22+r()*199;
      line(c,x,y,x-.5,y+6+r()*18,i%5?'#16213183':'#cc9b9143',.53+r()*2);
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,724,326,'#d7c8aa4d','#14152566');
  }
  function frameTube(c,f,d,p,x,n){
    const k=mod(p.i*3+n,4),on=d.shutdown<=k;
    const light=d.purge>.08||d.neutral>.63?ice:ember;
    const pulse=.59+sin(f.t*4.3+n)*.14;
    if(!f.visible(x-95,190,126))return;
    for(const side of [-1,1]){
      const u=x+side*64;
      f.slab(u-5,94,12,291,0,45,metal,ink,lip,ink);
      f.bar(u-3,99,-46,u-3,383,-46,'#73808d',1.8);
      for(const h of [111,366]){
        f.slab(u-14,h-9,28,21,-24,36,'#343448','#151927','#646577',ink);
        const j=f.x(u,-60),v=f.y(h,-60);
        M.bolt(c,j,v,5.1,0);
        if(on||d.purge>.18)glow(c,j,v,39,47,light,.41);
      }
    }
    for(const h of [106,365]){
      const v=f.y(h,-41);
      const u=f.x(x,-40);
      c.beginPath();c.moveTo(u-66,v);c.quadraticCurveTo(u,v+(h===106?-10:11),u+66,v);
      c.strokeStyle=ink;c.lineWidth=7;c.stroke();
      c.strokeStyle=on?'#866050':'#394253';c.lineWidth=3.1;c.stroke();
      if(on&&h===365)glow(c,u,v+15,129,38,light,pulse*.55);
    }
  }
  function cabinet(c,w,h){
    const paint=grad(c,0,3,w,17,'#171c30','#424861','#343951','#181f32');
    block(c,1,1,w-2,h-2,paint,ink,2.6);
    block(c,6,9,w-12,h*.52,'#1b2435',ink,1.8);
    block(c,14,19,64,43,'#304955','#535e66',1.7);
    path(c,[20,48,30,47,35,33,38,51,43,41,46,52,55,43,63,46,73,44],0,'#539986',1.6);
    for(let i=0;i<5;i++)line(c,88,21+i*9,111,21+i*9,lip,2.4);
    for(const x of [31,83]){
      oval(c,x,93,13,12.4,ink);oval(c,x-1,91,9.7,9,'#867566');
      line(c,x+2,91,x-6,86,'#352839',2.5);
    }
    for(let i=0;i<4;i++)block(c,24+i*20,112,12,7,'#84674c',ink,2);
    for(let y=130;y<154;y+=5)block(c,18,y,w-32,3,ink);
    weather(c,w,h,523,317,'#cca59a40','#0e101c75');
  }
  function consoleDesk(c,f,d,x){
    f.slab(x,313,125,124,0,89,metal,'#171e31','#606570',ink);
    f.print(layer('coreBox',124,163,cabinet),x,313,-89,125,124);
    const u=f.x(x+43,-89),y=f.y(342,-89);
    const hue=d.purge>.08||d.neutral>.45?ice:ember;
    const v=d.quiet?0:15*sin(d.t*2.7);
    block(c,u+v,y-9,2,26,hue);
    glow(c,u+v,y+4,67,48,hue,.32);
    for(const a of [x+9,x+117])f.bar(a,312,-31,a,176,0,ink,8);
  }
  function bay(c,f,d,p){
    const k=mod(p.j,4);
    for(let i=0;i<3;i++)frameTube(c,f,d,p,[312,543,1020][i],i);
    if((k===0||k===1)&&f.visible(654,327)){
      core(c,f,d,p,804,291);
    }else if(k===2&&f.visible(693,258)){
      S.sector(c,f,716,165,210,270,2,clamp(d.boost+.28*d.injection-d.purge));
    }
    if(f.visible(5,201)&&k%2===0)consoleDesk(c,f,d,28);
    // Heavy conduits with elbow joints stand forward of the active cells.
    const u=k>=2?429:1114;
    if(f.visible(u-71,151)){
      f.slab(u-21,95,42,349,12,83,metal,'#111a2b',lip,ink);
      f.print(layer('corePipe',43,299,pipe),u-21,92,-71,42,353);
      f.slab(u-31,381,61,44,12,98,metal,ink,'#666575',ink);
      f.panel(u-19,393,38,12,-86,ink);
      f.panel(u-16,395,31,5,-86,d.purge>.08||d.neutral>.63?ice:ember);
      f.bar(u-28,385,-86,u+27,385,-86,'#72828c',1.7);
    }
  }
  S.rooms.reactor=(c,f,d,p)=>{
    bay(c,f,d,p);
    if(d.m?.day===30&&f.visible(740,169))S.cutFeedPanel(c,d);
  };
})(window);
