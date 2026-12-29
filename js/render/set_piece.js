(function(global){
  'use strict';
  const D=global.District;
  const {min,max}=Math;
  const rooms=Object.create(null),cache=new Map();
  const meters={pixels:0,bakes:0,passes:0};
  const ink='#111925';

  // Artwork is kept in the same 1280 by 720 drawing space as the room.
  // Cache a surface once. No atlas, WebGL context or canvas per instance.
  function layer(key,w,h,draw,options){
    let sheet=cache.get(key);
    if(sheet){
      cache.delete(key);cache.set(key,sheet);
      return sheet;
    }
    const c=D.layer(w,h,options);
    c.lineJoin='round';c.lineCap='round';
    draw(c,w,h);
    sheet=c.canvas;cache.set(key,sheet);
    meters.pixels+=w*h;meters.bakes++;
    while(meters.pixels>4750000&&cache.size>1){
      const [id,old]=cache.entries().next().value;
      cache.delete(id);meters.pixels-=old.width*old.height;
    }
    return sheet;
  }
  function grad(c,x,y,u,v,...colors){
    const fill=c.createLinearGradient(x,y,u,v);
    for(let i=0;i<colors.length;i++)fill.addColorStop(i/(colors.length-1),colors[i]);
    return fill;
  }
  function block(c,x,y,w,h,fill,edge,t=1){
    if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
    if(edge){c.lineWidth=t;c.strokeStyle=edge;c.strokeRect(x,y,w,h);}
  }
  function weather(c,w,h,seed,n,light='#cbcdbe26',shade='#07102136'){
    const r=D.seed(seed);
    for(let i=0;i<n;i++){
      const x=r()*w,y=r()*h,dx=(r()-.47)*7,dy=.4+r()*2;
      if(i%11===0)D.line(c,x,y,x-.5,y+r()*16,shade,r()*1.7+.3);
      block(c,x,y,dx,dy,i%3?shade:light);
    }
  }

  // At z=0 the front of a building meets the back edge of RoadWorld.
  // A positive depth is a distance into a shop or down a side street.
  // Using the road's horizon lets depths cross exactly at the vanishing
  // point while the camera reverses, zooms or enters the adjacent district.
  class Room{
    set(c,d,p){
      this.c=c;this.d=d;this.p=p;
      this.cx=d.w*.5-p.x;
      this.cy=(d.e.groundY-372.6-d.plate.drawY)/d.s;
      this.near=.8668*d.s/1080;
      this.w=d.w;this.t=d.t;this.j=p.j;
      this.cutL=(d.left??0)-p.x;this.cutR=(d.right??d.w)-p.x;
      this.floor=(d.plate.floorY-d.plate.drawY)/d.s;
      return this;
    }
    k(z){return 1/(1+z*this.near);}
    x(x,z){return x+(this.cx-x)*(1-this.k(z));}
    y(y,z){return y+(this.cy-y)*(1-this.k(z));}
    visible(x,w,margin=25){return x+w+margin>this.cutL&&x-margin<this.cutR;}
    panel(x,y,w,h,z,fill,edge,stroke=1){
      const k=this.k(z);
      const left=this.x(x,z),width=w*k;
      if(this.visible(left,width,stroke*k+3))block(this.c,left,this.y(y,z),width,h*k,fill,edge,stroke*k);
    }
    print(sheet,x,y,z,w=sheet.width,h=sheet.height){
      const k=this.k(z);
      const left=this.x(x,z),width=w*k;
      if(this.visible(left,width,4))this.c.drawImage(sheet,left,this.y(y,z),width,h*k);
    }
    face(x,y,u,v,a,b,fill,line,width=1){
      const xa=this.x(x,a),ua=this.x(u,a),xb=this.x(x,b),ub=this.x(u,b);
      if(Math.max(xa,ua,xb,ub)+width+3<this.cutL||Math.min(xa,ua,xb,ub)-width-3>this.cutR)return;
      D.path(this.c,[xa,this.y(y,a),ua,this.y(v,a),ub,this.y(v,b),xb,this.y(y,b)],fill,line,width);
    }
    bar(x,y,z,u,v,b,col,width=1){
      const a=this.x(x,z),end=this.x(u,b);
      if(Math.max(a,end)+width+3<this.cutL||Math.min(a,end)-width-3>this.cutR)return;
      D.line(this.c,a,this.y(y,z),end,this.y(v,b),col,width);
    }
    // Casing with a visible return. The sign of depth determines which
    // side is exposed when the viewer walks past the centre of the jamb.
    surround(x,y,w,h,a,b,side,top,floor,line=ink){
      const inside=b>a;
      if((this.cy>y)===inside)this.face(x,y,x+w,y,a,b,top,line);
      if((this.cy<y+h)===inside)this.face(x,y+h,x+w,y+h,a,b,floor,line);
      if((this.cx>x)===inside)this.face(x,y,x,y+h,a,b,side,line);
      if((this.cx<x+w)===inside)this.face(x+w,y,x+w,y+h,a,b,side,line);
    }
    slab(x,y,w,h,a,depth,front,side,top,under,line=ink){
      this.surround(x,y,w,h,a,a-depth,side,top,under,line);
      this.panel(x,y,w,h,a-depth,front,line,1.5);
    }
    // Extrude a clockwise ink contour in room space. Each pair of points
    // describes an edge, in drawing units. Skip returns facing away from
    // the eye. A separate painted front can contain windows and cutouts.
    shell(x,y,xy,back,front,palette,edge=ink,dir=1,scale=1){
      let a=x+dir*xy[0]*scale,b=y+xy[1]*scale;
      for(let j=2;j<=xy.length;j+=2){
        const u=x+dir*xy[j%xy.length]*scale,v=y+xy[(j+1)%xy.length]*scale;
        if(((u-a)*(this.cy-b)-(v-b)*(this.cx-a))*dir<0){
          const fill=palette[j/2-1]??palette[palette.length-1];
          if(fill)this.face(a,b,u,v,front,back,fill,edge,1.3);
        }
        a=u;b=v;
      }
    }
    decal(sheet,x,y,z,dir,scale=1){
      const k=this.k(z)*scale,c=this.c;
      c.save();c.translate(this.x(x,z),this.y(y,z));c.scale(dir*k,k);
      c.drawImage(sheet,0,0);c.restore();
    }
    // Texture a horizontal plane with narrow strips in camera space.
    // The local affine derivative avoids steps along diagonal paint and
    // lets the centre of a tile pass the vanishing point without a pop.
    pave(sheet,x,y,w,z1,z2,strips=12){
      const size=sheet.height;
      const left=x+w*.5;
      const step=(z2-z1)/strips;
      const c=this.c;
      c.save();
      const p=c.getTransform(),dw=w/sheet.width;
      const sy=size/strips;
      for(let j=0;j<strips;j++){
        const a=z1+step*j,b=a+step;
        const u=(this.x(left,a)+this.x(left,b))*.5;
        const k=this.k((a+b)*.5);
        if(!this.visible(u-w*k*.5,w*k))continue;
        const dx=(this.x(left,b)-this.x(left,a))/sy,dy=(this.y(y,b)-this.y(y,a))/sy;
        c.setTransform(p);
        c.transform(dw*k,0,dx,dy,this.x(left,a)-w*k*.5,this.y(y,a));
        c.drawImage(sheet,0,sy*j,sheet.width,sy,0,0,sheet.width,sy+.84);
      }
      c.restore();
    }
    // A clipped frustum for windows and corridors. Several can be nested.
    open(x,y,w,h){
      const c=this.c;
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    }
    shut(){this.c.restore();}
  }
  const view=new Room();
  function draw(c,d,p){
    const scene=rooms[d.e.biomeKey];
    scene(c,view.set(c,d,p),d,p);
    meters.passes++;
  }
  function paint(c,d){
    if(!rooms[d.e.biomeKey]||global.SetPiece.disabled)return;
    D.tiles(c,d,draw,106);
    view.c=view.p=view.d=null;
  }
  global.SetPiece={rooms,paint,meters,Room,layer,grad,block,weather};
})(window);
