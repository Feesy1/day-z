// Fixtures in the playable lane. A plate at z=0 sits on its interactive
// mark. Its feet, side walls, lids and fittings use the lens of RoadWorld.
(function(global){
  'use strict';
  const S=global.SetPiece,D=global.District;
  const {line,oval,path,glow,seed}=D;
  const {layer,block,grad}=S;
  const {min}=Math;
  const ink='#101626',black='#070f1c',rim='#c7c3ad',gold='#e6ac55';
  const metal=['#767d82','#4c5362','#292f41'];
  const gun=['#525c6b','#38424f','#1a2636'];
  const red=['#cc6a45','#99422e','#492535'];
  const brass=['#ffdc8d','#d78942','#763829'];

  // Manufacture each enamel and weathered face once at double resolution.
  // The cache budget is shared with the scenery; keys describe artwork,
  // never positions, elapsed time or the index of the current checkpoint.
  function skin(key,w,h,draw,dpi=2){
    return layer('tool:'+key,w*dpi,h*dpi,c=>{
      c.scale(dpi,dpi);draw(c,w,h);
    });
  }
  function edge(c,x,y,u,v,col,width=1){
    line(c,x,y,u,v,ink,width+2.6);
    line(c,x,y,u,v,col,width);
    line(c,x,y-width*.32,u,v-width*.32,'#dec79a66',.8);
  }
  function rivet(c,x,y,r=1.65,col='#9a9693'){
    oval(c,x,y+.55,r+.62,r+.6,black);
    oval(c,x,y-.12,r*.8,r*.81,col);
    oval(c,x-r*.22,y-r*.51,r*.33,r*.24,rim);
  }
  function scars(c,x,y,w,h,n,key=6){
    const r=seed(key);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    for(let i=0;i<n;i++){
      const u=x+r()*w,v=y+r()*h;
      const paint=i%8?'#dcca9f50':'#a55232af';
      const len=r()*4;
      if(i%7===0){
        line(c,u,v,u+1,v+2+r()*13,'#1518265e',.38+1.6*r());
        line(c,u-1,v,u-.8,v+6,'#d7a47b28',.6);
      }
      line(c,u,v,u+len,v-1.6*r(),i%3?'#10182d67':paint,.46+r()*.9);
      if(i%4===0)line(c,u,v+.64,u+len*.5,v+.5,paint,.7);
    }
    for(let j=0;j<w/11;j++){
      const u=x+r()*w,v=j%3?y:y+h-1;
      block(c,u,v,1+r()*3,r()*.9+.2,j%2?'#e7d8af66':'#472220a5');
    }
    c.restore();
  }
  function armor(c,x,y,w,h,colors=metal,stroke=1.6){
    const [light,mid,shadow]=colors;
    block(c,x,y,w,h,grad(c,x,y,x,y+h,light,mid,shadow),ink,stroke);
    block(c,x+1,y+1,w-2,1.1,'#eae2c96f');
    block(c,x+1,y+h-2,w-2,1,'#0c102767');
  }
  function chevron(c,x,y,w,h,col=gold,step=12){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    block(c,x,y,w,h,black);
    for(let j=-step;j<w+step;j+=step){
      const a=x+j,b=a+h*.68,d=step*.48;
      path(c,[a,y+h,b,y,b+d,y,a+d,y+h],col);
    }
    c.restore();
  }
  function lens(c,x,y,r,light,level){
    oval(c,x,y,r+2.3,r+2.3,ink);
    oval(c,x,y,r+1.1,r+1.1,'#5d616a');
    oval(c,x,y,r+.45,r+.45,black);
    c.save();c.globalAlpha*=.25+.75*min(1,level);
    oval(c,x,y,r*.84,r*.84,light);
    if(level>.2)oval(c,x,y-r*.12,r*.47,r*.48,'#fff5cd');
    c.restore();
    oval(c,x-r*.31,y-r*.38,r*.28,r*.2,'#fffdeca8');
    glow(c,x,y,r*10,r*9,light,.57*level);
  }
  function wheel(c,x,y,r,angle,fill='#715850'){
    c.save();c.translate(x,y);c.rotate(angle);
    oval(c,0,0,r,r,black);
    oval(c,0,0,r*.78,r*.78,'#736d6b');
    oval(c,0,0,r*.66,r*.66,ink);
    for(let j=0;j<5;j++){
      block(c,-r*.096,0,r*.192,r*.736,fill);
      block(c,-r*.02,r*.23,r*.096,r*.45,'#fae3c74f');
      c.rotate(Math.PI*.4);
    }
    oval(c,0,0,r*.35,r*.35,fill);
    rivet(c,0,0,r*.18,'#d7ad75');
    c.restore();
    c.beginPath();c.arc(x,y,r*.83,3.55,5.08);
    c.lineWidth=r*.11;c.strokeStyle='#e2c095a6';c.stroke();
  }
  class Fixture extends S.Room{
    // Callers translate to the pivot so that moving pieces can continue
    // using the same joint coordinates and collision boxes.
    at(c,e,x,y,scale=1){
      this.c=c;this.e=e;this.wx=x;this.wy=y;
      this.cx=(e.cameraX+e.viewWidth*.5-x)/scale;
      this.cy=(e.groundY-372.6-y)/scale;
      this.near=scale/1080;
      this.cutL=(e.cameraX-x)/scale;
      this.cutR=this.cutL+e.viewWidth/scale;
      this.unit=scale;
      return this;
    }
    contact(w,h=9,x=0,y=0){
      this.c.drawImage(global.GameRenderer._getSoftShadowSprite(),x-w*.5,y-h*.5,w,h);
    }
    foot(img,w,h,y=0,x=0){
      global.PropDepth.ground(this.c,x,y,img,h,w*.55,false,this.wx+x*this.unit);
    }
    enamel(img,x,y,w,h,z=0){
      const k=this.k(z);
      global.PropLight.paint(this.c,img,this.x(x,z),this.y(y,z),w*k,h*k,this.wx+(x+w*.5)*this.unit);
    }
    case(x,y,w,h,z,depth,colors=metal,edge=ink){
      const [light,mid,shadow]=colors;
      this.slab(x,y,w,h,z+depth,depth,mid,shadow,light,black,edge);
      this.bar(x+1,y+1,z,x+w-1,y+1,z,'#fff5d767',1);
      const side=this.cx>x+w?x+w:this.cx<x?x:null;
      if(side!=null&&depth>15&&h>=9){
        this.bar(side,y+2,z,side,y+2,z+depth,'#ffdea044',1);
        this.bar(side,y+h-2,z,side,y+h-2,z+depth,'#060d18b3',1.2);
      }
    }
    // A round top follows the tilt of the eye line. The transform
    // accounts for the sideways slant visible at the screen edges.
    lid(x,y,r,top,trim=ink){
      const c=this.c,ky=(y-this.cy)*this.near;
      if(ky<=.01)return;
      c.save();c.translate(x,y);
      c.transform(1,0,(x-this.cx)*this.near,ky,0,0);
      oval(c,0,0,r,r,trim);oval(c,0,.7,r-.95,r-1,top);
      oval(c,0,-.7,r*.68,r*.66,'#10132355');c.restore();
    }
  }
  const fixture=new Fixture();
  global.Hardware={fixture,ink,black,rim,gold,metal,gun,red,brass,
    skin,edge,rivet,scars,armor,chevron,lens,wheel};
})(window);
