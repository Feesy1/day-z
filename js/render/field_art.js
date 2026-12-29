// The scenery and the moving props use the same palette and ink widths as
// the characters. Only the camera-facing cels move during a frame.
(function(global){
  'use strict';
  const {layer,grad,block}=global.SetPiece;
  const {seed,path,line,oval}=global.District;
  const ink='#201a36',brass='#ffb243',light='#ffe583';
  function pen(c){
    c.lineJoin=c.lineCap='round';
    function p(d,fill,width=0,col=ink){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(shape);}
      return shape;
    }
    const l=(d,col=ink,width=2)=>p(d,null,width,col);
    const r=(...a)=>block(c,...a);
    const e=(...a)=>oval(c,...a);
    const g=(...a)=>grad(c,...a);
    const v=(xy,fill,edge,t)=>path(c,xy,fill,edge,t);
    const s=(...a)=>line(c,...a);
    return {p,l,r,e,g,v,s};
  }
  function tile(c,sheet,x,y,w,h,view,margin=16){
    x=x-w*Math.floor(x/w);
    if(x>-margin)x-=w;
    for(;x<view+margin;x+=w)c.drawImage(sheet,x,y,w+.54,h);
  }
  function cloud(c,x,y,k,col,rim){
    c.save();c.translate(x,y);c.scale(k,k);
    const {p}=pen(c);
    p('M-246 27Q-210 16 -176 18Q-167 7 -149 7Q-127 -19 -90 -10Q-72 -41 -23 -40Q17 -39 24 -25Q50 -30 67 -8Q90 -12 97 -1Q138 -7 148 5L238 17L85 17L115 9L46 13L69 21L-107 19L-65 25Z',col);
    if(rim)p('M-139 3Q-112 -14 -86 -4Q-63 -40 -17 -40Q-63 -34 -71 -10L-58 -6L-91 0L-104 -4Z',rim);
    c.restore();
  }
  function roof(c,x,y,w,h,face,edge,cap){
    const {r}=pen(c);
    r(x,y,w,h,face);
    r(x,y,Math.max(3,w*.16),h,edge);
    r(x-3,y-3,w+6,5,cap);
    r(x,y+2,w,4,'#35274939');
  }
  function blocks(c,w,h,rng,colors,lo,hi){
    let x=-18;
    const {r}=pen(c);
    while(x<w){
      const bw=Math.round(17+rng()*66),bh=lo+rng()*(hi-lo);
      const color=colors[Math.floor(rng()*colors.length)];
      r(x,h-bh,bw,bh,color);
      if(rng()<.45)r(x+bw*.24,h-bh-9,bw*.55,9,color);
      if(rng()<.25)r(x+bw*.7,h-bh-22,2,22,color);
      x+=bw-2;
    }
  }
  global.FieldArt={ink,brass,light,pen,seed,layer,tile,cloud,roof,blocks};
})(window);
