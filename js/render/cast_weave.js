// Bind the painted surface in the coordinate system of its own pose.
// The reference is sampled once, while constructing the atlas. A single
// triangle strip follows the skin through the elbow, knee and hock.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {min,max,abs,sqrt}=Math;
  const {blend,path}=M.tailorKit;
  function paintSkin(r,id,pose,k,draw,density=4.21){
    const bind=r.skin.bindings[id],base=Object.create(null);
    const f={rig:r,p:base,hidden:{}};
    for(const key in pose){
      const v=pose[key];
      base[key]={x:v[0]/k,y:v[1]/k,a:v[2]||0};
    }
    const mesh=M.skinLimb(f,bind);
    const n=mesh.n,xy=mesh.points,uv=new Float32Array(xy.length);
    let x0=1e5,y0=1e5,x1=-1e5,y1=-1e5;
    for(let i=0;i<xy.length;i+=2){
      x0=min(x0,xy[i]);y0=min(y0,xy[i+1]);x1=max(x1,xy[i]);y1=max(y1,xy[i+1]);
    }
    x0-=2.2;y0-=2.2;x1+=2.2;y1+=2.2;
    const w=x1-x0,h=y1-y0;
    for(let i=0;i<n;i++){
      const p=4*i;
      for(let j=0;j<2;j++){
        const s=mesh.bands[i*16+2+j];
        uv[p+2*j]=(xy[p]+(xy[p+2]-xy[p])*s-x0)/w;
        uv[p+2*j+1]=(xy[p+1]+(xy[p+3]-xy[p+1])*s-y0)/h;
      }
    }
    const key='material_'+id;
    const cell=r.pieces[key]={x0,y0,x1,y1,w:Math.ceil(w*density),h:Math.ceil(h*density),draw(c){
      c.scale(100/w,100/h);
      c.translate(-(x0+x1)*.5,-(y0+y1)*.5);
      c.scale(1/k,1/k);
      // The unexposed backs of the limbs still need a solid colour when
      // the animal turns. No transparent hole beneath the painted fur.
      c.beginPath();c.rect(x0*k,y0*k,w*k,h*k);c.clip();
      c.fillStyle=bind.colors[2];
      c.fillRect(x0*k,y0*k,w*k,h*k);
      const paint=(d,col,line=0,stroke)=>path(c,d,col,line,stroke);
      draw(c,paint,(x,y,u,v,marks)=>blend(c,x,y,u,v,marks),x0*k,y0*k,w*k,h*k);
    }};
    (r.skin.maps||(r.skin.maps=[])).push(key);
    bind.material={cell,uv,cuts:bind.arm?6:4};
    bind.motifs=[];
  }

  // A canvas cannot transform the four corners of a bent sleeve with a
  // single affine draw. Follow the same UV coordinates as the
  // WebGL strip. A scanline uses integer pixel centres, including the
  // left edge but excluding the right, so adjacent facets share a seam.
  const surfaces=new WeakMap();
  let buffer=null;
  function sheet(c,w,h){
    const a=global.document?global.document.createElement('canvas'):new c.canvas.constructor(w,h);
    a.width=w;a.height=h;
    return a;
  }
  function texture(c,img,skin){
    let table=surfaces.get(img);
    if(!table)surfaces.set(img,table=new Map());
    const b=skin.cell;
    let item=table.get(b);
    if(item)return item;
    const rx=img.width/b.pageW,ry=img.height/b.pageH;
    const w=Math.ceil(b.w*rx),h=Math.ceil(b.h*ry);
    const a=sheet(c,w,h),g=a.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,b.u*rx,b.v*ry,b.w*rx,b.h*ry,0,0,w,h);
    const data=g.getImageData(0,0,w,h);
    const step=2*(skin.cuts+1),map=new Float32Array(skin.uv.length/4*step);
    const plane=skin.uv;
    for(let i=0,j=0;i<plane.length;i+=4){
      for(let k=0;k<=skin.cuts;k++){
        const s=k/skin.cuts;
        map[j++]=(plane[i]+(plane[i+2]-plane[i])*s)*w-.5;
        map[j++]=(plane[i+1]+(plane[i+3]-plane[i+1])*s)*h-.5;
      }
    }
    // The affine error at the fourth corner gives the curvature across
    // a quad. A rigid section can share its diagonal without extra cuts.
    const warp=new Float32Array(plane.length);
    for(let i=0,j=0;i<map.length-step;i+=step,j+=4){
      const b=i+step,l=i+step-2,r=b+step-2;
      const ux=map[b]-map[i],uy=map[b+1]-map[i+1];
      const vx=map[l]-map[i],vy=map[l+1]-map[i+1];
      const wx=map[r]-map[i],wy=map[r+1]-map[i+1];
      const det=ux*vy-vx*uy,det2=(wx-vx)*(wy-uy)-(wy-vy)*(wx-ux);
      const inverse=abs(det)>1e-6?1/det:0;
      warp[j]=(wx*vy-wy*vx)*inverse;
      warp[j+1]=(wy*ux-wx*uy)*inverse;
      warp[j+2]=max(1,abs(det/det2))**2;
    }
    item={warp,data:new Uint32Array(data.data.buffer),w,h,map,xy:new Float32Array(map.length)};
    table.set(b,item);
    return item;
  }
  function target(c,w,h){
    if(buffer&&buffer.w>=w&&buffer.h>=h)return buffer;
    const width=max(buffer?.w||0,Math.ceil(w/64)*64),height=max(buffer?.h||0,Math.ceil(h/64)*64);
    const a=sheet(c,width,height),g=a.getContext('2d',{willReadFrequently:true});
    const bytes=g.createImageData(width,height);
    buffer={a,g,w:width,h:height,bytes,out:new Uint32Array(bytes.data.buffer)};
    return buffer;
  }
  function facet(src,dst,a,b,d){
    const {xy:p,data:tex,w,map}=src;
    if(p[b+1]<p[a+1]){const k=a;a=b;b=k;}
    if(p[d+1]<p[b+1]){const k=b;b=d;d=k;}
    if(p[b+1]<p[a+1]){const k=a;a=b;b=k;}
    const x=p[a],y=p[a+1];
    let row=Math.ceil(y);
    const cut=Math.ceil(p[b+1]),end=Math.ceil(p[d+1]);
    if(row>=end)return;
    const bx=p[b]-x,by=p[b+1]-y,dx=p[d]-x,dy=p[d+1]-y;
    const det=bx*dy-dx*by;
    if(abs(det)<1e-6)return;
    const u=map[a],v=map[a+1];
    const bu=map[b]-u,bv=map[b+1]-v,du=map[d]-u,dv=map[d+1]-v;
    const ux=(bu*dy-du*by)/det,uy=(du*bx-bu*dx)/det;
    const vx=(bv*dy-dv*by)/det,vy=(dv*bx-bv*dx)/det;
    const slope=dx/dy,s0=by>0?bx/by:0,s1=dy>by?(dx-bx)/(dy-by):0;
    const out=dst.out;
    for(;row<end;row++){
      const left=x+slope*(row-y);
      const right=row<cut?x+s0*(row-y):p[b]+s1*(row-p[b+1]);
      const l=Math.ceil(min(left,right)),r=Math.ceil(max(left,right));
      let tx=u+ux*(l-x)+uy*(row-y),ty=v+vx*(l-x)+vy*(row-y);
      let at=row*dst.w+l;
      for(let j=l;j<r;j++,tx+=ux,ty+=vx){
        // The entire material is opaque. Two colour lanes can share
        // a multiply. UV padding keeps all four samples in this cell.
        const x0=tx|0,y0=ty|0,i=y0*w+x0;
        const fx=((tx-x0)*256)|0,fy=((ty-y0)*256)|0;
        const aa=tex[i],bb=tex[i+1],cc=tex[i+w],dd=tex[i+w+1];
        const rb0=(((aa&0xff00ff)*(256-fx)+(bb&0xff00ff)*fx)>>>8)&0xff00ff;
        const rb1=(((cc&0xff00ff)*(256-fx)+(dd&0xff00ff)*fx)>>>8)&0xff00ff;
        const g0=((aa&65280)*(256-fx)+(bb&65280)*fx)>>>8;
        const g1=((cc&65280)*(256-fx)+(dd&65280)*fx)>>>8;
        out[at++]=0xff000000|(((rb0*(256-fy)+rb1*fy)>>>8)&0xff00ff)|(((g0*(256-fy)+g1*fy)>>>8)&65280);
      }
    }
  }
  // Rotating a painted limb does not change its UVs. Reuse its last
  // surface only when *every* sample of the deformed rails still lands
  // within one third of an output pixel. The ink always uses live rails.
  const surfacesByMesh=new WeakMap();
  function reuse(c,src,m,scale){
    const t=surfacesByMesh.get(m);
    if(!t||t.src!==src||t.lo!==m.first||t.hi!==m.last||t.scale<scale*.994||t.scale>scale*1.03)return false;
    const a=m.axis-t.axis,u=Math.cos(a),v=Math.sin(a);
    const tx=m.x-u*t.px+v*t.py,ty=m.y-v*t.px-u*t.py;
    const p=m.points,z=t.points,b=m.bands,limit=.11/(scale*scale);
    for(let i=4*m.first;i<=4*m.last;i+=4){
      const x=p[i],y=p[i+1],dx=p[i+2]-x,dy=p[i+3]-y;
      for(let j=0;j<=2;j+=2){
        const xx=z[i+j],yy=z[i+j+1],d=b[4*i+2+(j>>1)];
        const ex=tx+u*xx-v*yy-x-d*dx,ey=ty+v*xx+u*yy-y-d*dy;
        if(ex*ex+ey*ey>limit)return false;
      }
    }
    c.transform(u,v,-v,u,tx,ty);
    c.drawImage(t.a,0,0,t.w,t.h,t.x,t.y,t.w/t.scale,t.h/t.scale);
    return true;
  }
  function cache(c,m,src,scale,w,h,x0,y0,dst){
    let t=surfacesByMesh.get(m);
    if(!t){
      t={points:new Float32Array(m.points.length)};
      surfacesByMesh.set(m,t);
    }
    if(!t.a||w>t.a.width||h>t.a.height){
      t.a=sheet(c,max(t.a?.width||0,(w+31)&-32),max(t.a?.height||0,(h+31)&-32));
      t.g=t.a.getContext('2d',{willReadFrequently:true});
    }
    t.src=src;t.scale=scale;t.axis=m.axis;t.px=m.x;t.py=m.y;t.lo=m.first;t.hi=m.last;
    t.x=x0-1/scale;t.y=y0-1/scale;t.w=w;t.h=h;
    t.g.putImageData(dst.bytes,0,0,0,0,w,h);
    c.drawImage(t.a,0,0,w,h,t.x,t.y,w/scale,h/scale);
    const step=2*(m.bind.material.cuts+1),q=src.xy;
    for(let j=4*m.first,i=m.first*step;j<=4*m.last;j+=4,i+=step){
      t.points[j]=(q[i]-.5)/scale+x0;
      t.points[j+1]=(q[i+1]-.5)/scale+y0;
      t.points[j+2]=(q[i+step-2]-.5)/scale+x0;
      t.points[j+3]=(q[i+step-1]-.5)/scale+y0;
    }
  }
  function paintMaterial(c,img,m){
    const skin=m.bind.material,src=texture(c,img,skin);
    const tr=c.getTransform(),scale=min(6.7,max(.83,sqrt(tr.a*tr.a+tr.b*tr.b)));
    const cacheable=!!global.document&&scale<=5&&Number.isFinite(m.axis);
    if(cacheable&&reuse(c,src,m,scale))return;
    const step=2*(skin.cuts+1),lo=m.first*step,hi=(m.last+1)*step;
    const p=m.points,q=src.xy;
    let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5;
    for(let j=m.first*4,u=lo;j<=(m.last*4);j+=4){
      const x=p[j],y=p[j+1],dx=p[j+2]-x,dy=p[j+3]-y;
      const s=m.bands[j*4+2],t=m.bands[j*4+3];
      const lx=x+dx*s,ly=y+dy*s,rx=x+dx*t,ry=y+dy*t;
      x0=min(x0,lx,rx);y0=min(y0,ly,ry);x1=max(x1,lx,rx);y1=max(y1,ly,ry);
      for(let i=0;i<=skin.cuts;i++){
        const w=i/skin.cuts;
        q[u++]=lx+(rx-lx)*w;
        q[u++]=ly+(ry-ly)*w;
      }
    }
    const w=Math.ceil((x1-x0)*scale)+3,h=Math.ceil((y1-y0)*scale)+3;
    const dst=target(c,w,h);
    dst.out.fill(0,0,dst.w*h);
    for(let j=lo;j<hi;j+=2){
      q[j]=(q[j]-x0)*scale+.5;q[j+1]=(q[j+1]-y0)*scale+.5;
    }
    const warp=src.warp;
    for(let j=lo,t=m.first*4;j<hi-step;j+=step,t+=4){
      const b=j+step,l=b-2,r=l+step;
      const u=warp[t],v=warp[t+1];
      const dx=q[r]-q[j]-u*(q[b]-q[j])-v*(q[l]-q[j]);
      const dy=q[r+1]-q[j+1]-u*(q[b+1]-q[j+1])-v*(q[l+1]-q[j+1]);
      const err=(dx*dx+dy*dy)*warp[t+2];
      const stride=err<.94?step-2:err<3.76?skin.cuts:err<8.46&&skin.cuts===6?4:2;
      for(let i=j;i<l;i+=stride){
        facet(src,dst,i,i+step,i+stride);facet(src,dst,i+step,i+step+stride,i+stride);
      }
    }
    if(cacheable&&w*h<=77000)cache(c,m,src,scale,w,h,x0,y0,dst);
    else{
      dst.g.putImageData(dst.bytes,0,0,0,0,w,h);
      c.drawImage(dst.a,0,0,w,h,x0-1/scale,y0-1/scale,w/scale,h/scale);
    }
  }
  Object.assign(M,{paintSkin,paintMaterial});
})(window);
