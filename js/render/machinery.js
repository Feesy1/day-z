// Wall-mounted machines. Re-use the same cold steel for unlit links,
// bearings and fans, with warm edges in the furnace hall.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,clamp,glow,mod,layer}=D;
  const {sin,cos,PI}=Math;
  const ink='#0e1420';
  const tones=['#4a6170','#7e5642'];
  const rim=['#92adb9','#c18a61'];
  const cache={};
  function links(hot){
    const id='chain'+hot;
    if(cache[id])return cache[id];
    const c=layer(32,640);
    c.scale(2,2);
    c.translate(8,0);
    for(let i=0;i<32;i++){
      const y=10*i+1;
      const w=i%2?1:3.64;
      c.beginPath();c.ellipse(0,y,w,7,0,0,PI*2);
      c.strokeStyle=ink;c.lineWidth=4.8;c.stroke();
      c.strokeStyle=tones[hot];c.lineWidth=1.97;c.stroke();
      line(c,-w,y-1,-w+.2,y-3,rim[hot],1);
    }
    return cache[id]=c.canvas;
  }
  function chain(c,x,y,len,tilt,scale=1,hot=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale);
    const h=Math.min(320,len/scale);
    c.drawImage(links(hot),0,0,32,h*2,-8,0,16,h);
    c.restore();
  }
  function bolt(c,x,y,r,hot){
    oval(c,x,y,r,r,ink);
    oval(c,x,y-.25*r,.76*r,.72*r,tones[hot]);
    line(c,x-r*.51,y-r*.47,x+r*.23,y-r*.68,rim[hot],r*.23);
  }

  function buildRotor(hot){
    const id='fan'+hot;
    if(cache[id])return cache[id];
    const c=layer(224,224);
    c.translate(112,112);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.beginPath();c.moveTo(5,-11);c.quadraticCurveTo(10,-66,-30,-90);
      c.quadraticCurveTo(-3,-106,32,-91);
      c.bezierCurveTo(52,-77,43,-33,14,-4);
      c.closePath();
      const g=c.createLinearGradient(-7,-90,26,-32);
      g.addColorStop(0,tones[hot]);g.addColorStop(.59,hot?'#382530':'#203749');g.addColorStop(1,'#0e1624');
      c.fillStyle=g;c.fill();c.strokeStyle=ink;c.lineWidth=5;c.stroke();
      line(c,32,-88,37,-77,rim[hot],3);
      line(c,-22,-89,-6,-93,rim[hot],1.9);
      line(c,4,-78,13,-48,'#182031',2.4);
    }
    oval(c,0,0,24,24,ink);
    oval(c,0,0,19,19,tones[hot]);
    oval(c,0,0,13,13,ink);
    for(let i=0;i<4;i++){c.rotate(PI*.5);bolt(c,0,-16,3,hot);}
    return cache[id]=c.canvas;
  }
  function fan(c,x,y,r,angle,hot,pressure,low){
    const s=r/100,bright=hot?'#fd8136':'#78dcff';
    c.save();c.translate(x,y);c.scale(s,s);
    oval(c,9,13,127,123,'#090d1d99');
    oval(c,0,0,122,122,ink);
    oval(c,0,-1,116,116,tones[hot]);
    oval(c,0,1,111,111,ink);
    glow(c,0,0,237,226,bright,.42+.4*pressure);
    c.save();c.rotate(angle);
    c.drawImage(buildRotor(hot),-112,-112,224,224);
    c.restore();
    for(let k=0;k<8;k++){
      const a=k*PI*.25;
      bolt(c,114*cos(a),114*sin(a),5.2,hot);
    }
    for(let i=-3;i<=3;i++){
      const h=i*29,w=Math.sqrt(105*105-h*h);
      line(c,-w,h,w,h,ink,6);
      if(!low)line(c,-w,h-1,w,h-1,tones[hot],1.5);
    }
    c.beginPath();c.arc(0,0,107,0,2*PI);
    c.strokeStyle='#101729';c.lineWidth=8;c.stroke();
    c.restore();
  }

  function steam(c,d,x,y,t,strength,side){
    const n=d.low?4:8;
    if(strength<.04)return;
    const flow=d.reduced?.27:1;
    for(let i=0;i<n;i++){
      const u=mod(t*1.35*flow+i/n,1),k=1-u*u;
      const a=x+side*(u*94+sin(7*i+u*7)*12*u),b=y-u*u*66;
      const r=29+u*109;
      D.haze(c,a,b,r*1.13,r*.9,.59*k*strength);
    }
    if(!d.low)line(c,x,y,x+side*22,y-1,'#e5edfc79',2.78*strength);
  }
  global.Machinery={fan,chain,bolt,steam};
})(window);
