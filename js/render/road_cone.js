// Loose traffic cone. The base, bands and hollow mouth are one rigid body.
// The projection is identical to the surrounding deck, even in Canvas mode.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,PI}=Math;
  const vertices=[],sides=[];
  const base=0x242636,rubber=0x161926,orange=0xc44e21,paint=0xfddab4;
  const n=10;
  function color(col,k){
    const channel=s=>min(255,Math.round((col>>s&255)*k));
    return '#'+((1<<24)|(channel(16)<<16)|(channel(8)<<8)|channel(0)).toString(16).slice(1);
  }
  function ring(y,r,square=false){
    const indices=[];
    const count=square?4:n;
    for(let i=0;i<count;i++){
      const a=i*PI*2/count+(square?PI*.25:0);
      indices.push(vertices.length);
      const size=square?r*Math.SQRT2:r;
      vertices.push({x:cos(a)*size,y:y-26,z:sin(a)*size,px:0,py:0});
    }
    return indices;
  }
  function face(index,col,k){
    const shades=[];
    for(let i=0;i<16;i++)shades.push(color(col,k*(.61+.064*i)));
    sides.push({p:index.map(i=>vertices[i]),shades});
  }
  function join(r1,r2,col,k=1){
    const l=r1.length;
    for(let i=0;i<l;i++){
      const j=(i+1)%l;
      const light=.5+.51*max(0,sin((i+.5)*2*PI/l+.88));
      face([r1[i],r1[j],r2[j],r2[i]],col,light*k);
    }
  }
  const foot=ring(0,22,true),rim=ring(5,22,true),lip=ring(7,19,true);
  face(foot.slice().reverse(),rubber,.84);
  join(foot,rim,rubber);
  join(rim,lip,0x69402d,1.15);
  face(lip,base,1);
  let lower=ring(7,17.4);
  for(const [h,r,col] of [
    [10,16,0x99331b],[23,12.6,orange],[32,10.4,paint],[42,7.9,orange],
    [48,6.45,paint],[55,4.7,orange],[56,4.1,0xe68c47]
  ]){
    const upper=ring(h,r);
    join(lower,upper,col);lower=upper;
  }
  face(lower,0x1e151b,1);
  // A cone on its side rests against a bottom corner and the small top ring.
  const rest=PI*.5+Math.atan((22-4.1)/56);
  function paintCone(ctx,item,camera,light){
    const {x,z,angle,height}=item;
    const a=sin(angle),b=cos(angle);
    const yaw=item.yaw*min(1,abs(angle)),u=cos(yaw),v=sin(yaw);
    const support=max(abs(a)*22+b*26,abs(a)*4.1-b*30,abs(a)*16+b*16);
    for(const p of vertices){
      const offset=b*p.x+a*p.y;
      const dx=x-camera+offset*u+p.z*v;
      const dz=z+p.z*u-offset*v;
      const dy=b*p.y-a*p.x+height+support;
      const scale=1080/(1080-dz);
      p.px=dx*scale;
      p.py=(.345*dz-dy)*scale;
    }
    const scale=1080/(1080-z),tx=(x-camera)*scale,ty=z*.345*scale;
    const tilt=min(1,abs(angle));
    ctx.save();
    ctx.globalAlpha=.23/(1+height*.025);
    global.District.oval(ctx,tx+6,ty+3,33+tilt*7,8,'#020817');
    ctx.globalAlpha=.51/(1+height*.081);
    global.District.oval(ctx,tx,ty+3,21+tilt*12,6,'#010619');
    if(height<15){
      ctx.globalAlpha=.23*(1-height/15)*light;
      global.District.oval(ctx,tx+2,ty+11,15+tilt*11,2.4,'#a54524');
      global.District.oval(ctx,tx-1,ty+15,7+tilt*8,1.2,'#fbba6d');
    }
    ctx.lineJoin='round';
    ctx.globalAlpha=1;
    const index=min(15,max(0,Math.round((light-.61)/.064)));
    // Push the base behind the wall when seen from above. Draw from the
    // other end for a tumbling cone that exposes its underside.
    const flip=b*.345-v*a-a*u*(x-camera)/1080<0;
    for(let i=0;i<sides.length;i++){
      const side=sides[flip?sides.length-i-1:i];
      const p=side.p;
      const f=p[0],g=p[1],j=p[2];
      if((g.px-f.px)*(j.py-f.py)-(g.py-f.py)*(j.px-f.px)<=0)continue;
      ctx.fillStyle=ctx.strokeStyle=side.shades[index];
      ctx.lineWidth=.77;
      ctx.beginPath();ctx.moveTo(f.px,f.py);
      for(let k=1;k<p.length;k++)ctx.lineTo(p[k].px,p[k].py);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  global.RoadCone={rest,draw:paintCone};
})(window);