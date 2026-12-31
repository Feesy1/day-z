// Field supply drop. All coordinates are local to the landing point.
// The two drawings share the same case, hardware and enamel insignia.
(function(global){
'use strict';
const {sin,cos,PI,max,min}=Math;
const ink='#150f29',edge='#29203a',light='#fff2ac',rim='#ffbc4c',metal='#727396';
const clamp=x=>max(0,min(1,x));
function ease(x){x=clamp(x);return x*x*(3-2*x);}
function finish(c,col,line,width){
  if(col){c.fillStyle=col;c.fill();}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
}
function path(c,p,col,line,width){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();finish(c,col,line,width);
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function line(c,x,y,u,v,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
  finish(c,null,col,w);
}
function oval(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);finish(c,color);
}
const flare=[0,-10,2,-2,8,0,2,2,0,10,-2,2,-8,0,-2,-2];
function star(c,x,y,k,col){
  c.save();c.translate(x,y);c.scale(k,k);path(c,flare,col);c.restore();
}

// Front face, right return and boot plates, before the final perspective shear.
const base=[-28,-29,28,-29,41,-36.5,41,-7,28,0,-25,0,-28,-3];
const mouth=[-28,-29,-15,-36.5,41,-36.5,28,-29];
const inside=[-21,-30,-14,-34.5,34,-34.5,27,-30];
const side=[28,-29,41,-36.5,41,-7,28,0];
const sidePad=[31,-16,38,-20,38,-11,31,-7];
const moulding=[-28,-29,28,-29,28,0,-25,0,-28,-3];
const face=[-25,-26,24,-26,24,-5,-25,-5];
const panel=[-15,-22,14,-22,14,-8,-15,-8];
const channel=[-3,0,3,0,3,24,1,26,-3,26];
const joint=[-5,-3,4,-3,5,0,5,4,-5,4];
const seal=[-12,-6,-8,-10,8,-10,12,-6,12,6,8,10,-8,10,-12,6];
const hatch=[-28,0,-28,-8,-25,-11,25,-11,28,-8,28,0];
const lidBand=[-25,-9,24,-9,26,-6,26,-3,-26,-3,-26,-7];
const slant=[-2,-9,2,-9,-2,-3,-6,-3];
const glaze=[-16,-24,8,-24,3,-20,-16,-12];
const sideVent=[30,-24,39,-29,39,-26,30,-21];
const corner=[-29,-5,-25,-7,-19,-7,-19,-2,-21,0,-26,0,-29,-3];
const ridge=[-6,-1,-6,-4,-4,-6,4,-6,6,-4,6,-1];
const gun=[-8,-4,5,-4,5,-5,7,-5,7,-4,9,-4,9,0,2,0,0,3,-3,3,-4,6,-9,6,-6,0,-8,0];
const vest=[-9,-6,-3,-7,-2,-4,2,-4,3,-7,9,-6,7,-2,7,6,-7,6,-7,-2];
const volt=[-2,-8,6,-8,2,-2,7,-2,-4,8,-2,2,-7,2];
function sign(c,kind,color){
  if(kind==='kit'){
    path(c,vest,color);box(c,-1,-1.5,2,7.5,ink);box(c,-6,-2,12,1.8,ink);
  }else if(kind==='trait'){
    path(c,volt,color);
  }else{
    path(c,gun,color);box(c,-3,0,3,1.5,ink);
  }
}
function clasp(c,x){
  c.save();c.translate(x,-28);
  path(c,channel,'#e07137',ink,2.4);
  box(c,-2,1,3.8,20,rim);box(c,-2,1,1.1,14,light);
  path(c,joint,'#7c7392',ink,1.8);
  box(c,-3,-2,6,1.4,'#e6d9cd');box(c,-2,0,4,2,edge);
  c.translate(0,22);path(c,joint,'#53476d',ink,1.7);
  box(c,-3,-2,6,1.4,'#ac98a1');oval(c,.3,1,1.25,1.25,ink);c.restore();
}
// The front rim rotates about the rear hinge. Project the rotated depth and
// thickness axes independently, so the underside becomes visible as it opens.
function lid(c,theta,color){
  const u=cos(theta),v=sin(theta);
  const x=13-13*u,y=-36.5+7.5*u-22*v;
  const dx=6.5*v,dy=-11*u-3.75*v;
  c.beginPath();c.moveTo(x+28,y);c.lineTo(41,-36.5);
  c.lineTo(41+dx,-36.5+dy);c.lineTo(x+28+dx,y+dy);
  c.closePath();finish(c,'#494365',ink,2.7);
  line(c,39+dx,-36+dy,x+28+dx,y+dy,'#9185aa',1.8);
  if(y>=-36.5){
    c.beginPath();c.moveTo(x-26+dx,y+dy);c.lineTo(-14+dx,-36.5+dy);
    c.lineTo(39+dx,-36.5+dy);c.lineTo(x+26+dx,y+dy);
    c.closePath();finish(c,'#846d80',ink,2.7);
    line(c,-14+dx,-36.5+dy,23+dx,-36.5+dy,'#ffc076',1.9);
    for(let i=-20;i<=20;i+=40)line(c,x+i+dx,y+dy,13+i+dx,-36.5+dy,rim,5);
    c.save();c.translate(x+5+dx,y+dy-2.7);c.scale(1,max(.03,(36.5+y)/7.5));
    path(c,ridge,null,ink,3.8);path(c,ridge,null,'#db9246',1.7);c.restore();
  }else{
    c.save();c.translate(13,-36.5);
    c.transform(1,0,(x-13)/22,(y+36.5)/22,0,0);
    box(c,-27,0,54,22,ink);box(c,-24,2,48,18,'#625675');
    box(c,-21,3,42,15,'#2d2546');
    box(c,-17,4,34,2,color);box(c,-17,8,34,1,metal);
    box(c,-17,12,34,1,metal);box(c,-17,16,34,1,metal);
    c.restore();
  }
  c.save();c.translate(x,y);
  c.transform(1,0,-dx/11,-dy/11,0,0);
  path(c,hatch,'#524466',ink,3);
  path(c,lidBand,color,ink,1.7);
  for(let j=0;j<3;j++){
    c.save();c.translate(-18+7*j,0);path(c,slant,ink);c.restore();
  }
  box(c,10,-9,11,1.6,'#fff6df');
  line(c,-26,-9,-23,-10.5,light,2.2);line(c,-23,-10.5,-5,-10.5,light,2.2);
  c.restore();
}
function crate(c,kind,color,open){
  c.save();c.transform(1,.044,0,1,-6,-2);
  path(c,base,ink,ink,3.4);path(c,mouth,metal,ink,2);
  path(c,inside,open>.42?color:ink);
  path(c,side,'#332846',ink,2.6);path(c,sidePad,'#b6553c',ink,1.5);
  path(c,sideVent,color);line(c,30,-7,38,-12,'#713c4c',2);
  line(c,39,-9,39,-22,'#59476a',2);
  path(c,moulding,'#66567b',ink,2.4);
  path(c,face,'#302840',ink,1.8);
  path(c,panel,'#524361',ink,1.4);
  path(c,glaze,'#897088');line(c,-26,-26,-26,-9,'#ffb252',2.4);
  path(c,corner,'#d98744',ink,2);
  line(c,-28,-4,-24,-6,light,1.5);
  line(c,-16,-3,15,-3,'#493852',2);
  lid(c,open,color);
  clasp(c,-20);clasp(c,20);
  c.translate(0,-15.6);
  path(c,seal,ink,color,1.9);
  sign(c,kind,color);
  c.restore();
}
function badge(c,{x=0,y=0,scale=1,color='#ffbd51',kind='gun'}={}){
  if(!(scale>0))return;
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.lineJoin='round';c.lineCap='round';
  c.save();c.translate(0,30);c.scale(1.12,1.12);
  crate(c,kind,color,0);c.restore();
  star(c,-29,-20,.85,light);star(c,37,-25,.56,color);
  c.restore();
}

// Six suspension points shared by the seams and the cords. Each one crumples at
// a slightly different time as the fabric loses tension and blows off to the right.
const rib=[-65,-42,-14,14,42,65],hem=[1,-3,-5,-5,-3,1];
const tips=new Float32Array(6),corners=new Float32Array(6);
const panes=['#fa5533','#fff1ae','#ff8035','#ffda86','#d84037'];
const seams=['#b43c3e','#d47e42','#e3482f','#ad5d4b','#832b42'];
function chute(c,u,x,y,angle,z,press){
  const fold=ease(z),wrinkle=sin(z*PI);
  const a=cos(angle),b=sin(angle),loose=ease(z*1.6);
  const sway=sin((u*1.7+.18)*PI);
  const cx=(-13*(1-u)+7*sway+13*u)*(1-fold)+52*fold;
  const cy=-120+min(y,0)*(1-loose)+116*(z*.25+z*z*.75);
  const tilt=.105*sway+.17*wrinkle;
  const ca=cos(tilt),sa=sin(tilt);
  const w=1-.51*fold,h=1-.84*fold;
  const roof=-45*h;
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*(1-ease((z-.53)/.47));
  for(let i=0;i<6;i++){
    const wiggle=sin(5*z+2.42*i);
    tips[i]=w*rib[i]+wrinkle*wiggle*3;
    corners[i]=hem[i]*h+wrinkle*wiggle*(7*h+2);
  }
  c.save();c.translate(cx,cy);c.rotate(tilt);
  // Shaded hem behind the scallops.
  c.beginPath();c.moveTo(tips[0],corners[0]);
  c.bezierCurveTo(tips[0],-24*h,tips[0]*.63,roof,0,roof);
  c.bezierCurveTo(tips[5]*.63,roof,tips[5],-24*h,tips[5],corners[5]);
  c.quadraticCurveTo(0,9*h+wrinkle*12,tips[0],corners[0]);c.closePath();
  finish(c,'#7c3040',ink,2.4);
  for(let i=1;i<5;i++){
    c.beginPath();c.moveTo(tips[i],corners[i]);
    c.lineTo(tips[i]*.72-6,-10*h);c.lineTo(tips[i]*.72+6,-10*h);
    c.closePath();finish(c,'#4e2540');
  }
  c.restore();
  for(let i=0;i<6;i++){
    const ox=tips[i],oy=corners[i];
    const px=cx+ox*ca-oy*sa,py=cy+oy*ca+ox*sa;
    const knot=(i<3?-26:15)*(1+.58*press),height=41*(1-press);
    const endX=x+a*knot+height*b,endY=y+b*knot-height*a;
    // Cord slack increases as the fabric drops. Its end follows the moving clasp.
    const slack=loose*(4+2*i);
    c.beginPath();c.moveTo(px,py);
    c.quadraticCurveTo((px+endX)*.5+slack,(py+endY)*.5+slack*3,endX,endY);
    finish(c,null,'#251636',3.3);
    finish(c,null,i%2?rim:light,1.35);
  }
  c.save();c.translate(cx,cy);c.rotate(tilt);
  for(let i=0;i<5;i++){
    const left=tips[i],right=tips[i+1],bottom=corners[i],end=corners[i+1];
    const mx=(left+right)*.5,my=(bottom+end)*.5;
    const warp=wrinkle*(i-2)*1.25;
    c.beginPath();c.moveTo(0,roof);
    c.bezierCurveTo(left*.64,roof+warp,left,-25*h,left,bottom);
    c.quadraticCurveTo(mx,my-10*h,right,end);
    c.bezierCurveTo(right,-25*h,right*.64,roof+warp+wrinkle*1.25,0,roof);
    c.closePath();finish(c,panes[i],ink,2.5);
    c.beginPath();c.moveTo(left+1,bottom-1);
    c.quadraticCurveTo(mx,my-10*h-1,right-1,end-1);
    c.lineTo(right*.97-1,end-10*h);
    c.quadraticCurveTo(mx*.96,my-17*h,left*.97+1,bottom-9*h);
    c.closePath();finish(c,seams[i]);
  }
  c.beginPath();c.moveTo(tips[0]+2,corners[0]-6*h);
  c.quadraticCurveTo(-55*w,roof+6*h,-13*w,roof+2*h);
  finish(c,null,light,2.7*w);
  c.beginPath();c.moveTo(tips[2]+3,corners[2]-16*h);
  c.quadraticCurveTo(-9*w,roof+9*h,-2*w,roof+3*h);finish(c,null,'#ffb742',2.4*w);
  oval(c,0,roof+1,8*w,3*h,ink);oval(c,-1,roof,5*w,1.5*h,'#fc9144');
  for(let i=0;i<6;i++)oval(c,tips[i],corners[i],1.6*w,1.6*w,rim);
  c.restore();c.globalAlpha=alpha;
}

// Short horizontal contact accents stay below the lid.
function impact(c,r){
  const alpha=c.globalAlpha,k=1-(1-r)*(1-r);
  c.globalAlpha=alpha*(1-r);
  c.beginPath();c.ellipse(1,0,29+59*k,4+10*k,0,0,PI*2);
  finish(c,null,'#ffb74c',2.4*(1-r));
  for(let i=0;i<8;i++){
    const j=i>>1,side=i%2?1:-1;
    const px=side*(27+k*(27+11*j)),py=-1-(14+j*6)*4*r*(1-r);
    line(c,px,py,px-side*(3+7*(1-r)),py+(3+j)*(1-2*r),i%3?rim:light,2.9*(1-r));
  }
  c.globalAlpha=alpha;
}
function treasure(c,r,kind,color){
  const alpha=c.globalAlpha;
  const launch=clamp(r/.51),rise=1-(1-launch)**3;
  const tail=1-ease((r-.76)/.24),hit=ease(r/.16)*tail;
  const y=-33-63*rise-3.5*sin(PI*launch)+2*sin(PI*3*r);
  c.save();c.translate(0,-32);
  c.globalAlpha=alpha*.3*hit;
  const length=rise*(1.17-.38*r);
  for(let j=0;j<7;j++){
    const a=1.14*(j/3-1)+.09*sin(r*6+j);
    const d=(j%2?90:64)*length,b=sin(a)*d,h=-cos(a)*d;
    c.beginPath();c.moveTo(0,0);c.lineTo(b+h*.071,h-b*.071);
    c.lineTo(b-h*.071,h+b*.071);c.closePath();
    finish(c,j%2?color:'#fff1af');
  }
  c.globalAlpha=alpha*.4*hit;
  oval(c,0,-1,35,6,color);c.globalAlpha=alpha*hit;
  oval(c,0,-1,23,2.5,light);c.restore();
  for(let i=0;i<11;i++){
    const phase=clamp((r-(i%4)*.068)/.75);
    if(phase<=0||phase>=1)continue;
    const a=i*2.39,b=1-(1-phase)**3;
    const px=sin(a)*(34+(i%3)*16)*b;
    const py=-32-b*(66+42*cos(a))+42*phase*phase;
    const glow=sin(PI*phase);
    c.globalAlpha=alpha*glow;
    star(c,px,py,(.3+.23*(i%2))*glow,i%3?light:color);
  }
  c.globalAlpha=alpha;
  const size=hit*(1.54+.34*sin(PI*launch)+.13*sin(PI*4*r));
  if(size>0){
    c.save();c.translate(0,y);c.rotate(-.43*(1-rise));c.scale(size,size);
    path(c,seal,ink,ink,5.6);path(c,seal,'#302743',color,2.6);
    line(c,-10,-7,-7,-9,light,2);
    sign(c,kind,color);
    if(r>.3&&r<.84)star(c,10,-8,.55*sin((r-.3)*PI/.54),light);
    c.restore();
  }
}
function draw(c,{x=0,y=0,t,scale=1,color='#ffbd51',kind='gun'}){
  if(!(t>0&&t<1&&scale>0))return;
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.lineJoin='round';c.lineCap='round';
  const u=clamp(t/.41),settle=clamp((t-.41)/.128);
  const fall=(1-u)*118+4*sin(2*PI*u);
  const lift=clamp((t-.435)/.066);
  const rise=.95*sin(PI*lift);
  const py=-fall-5*rise;
  const px=-20*(1-u)+14*sin(PI*u)*sin(PI*(1.46*u+.11))+2.6*rise;
  const angle=.1*sin((2.5*u-.32)*PI)*(1-.45*u)*(1-settle);
  const press=.10*sin(settle*3*PI)*Math.pow(1-settle,1.3);
  const fade=ease(t/.062)*(1-ease((t-.88)/.12));
  const a=c.globalAlpha*fade;
  c.globalAlpha=a*(.32+.68*u);
  oval(c,px*.62+6,1,25+23*u,7+2*u,'#100e2b71');
  oval(c,px*.78,0,19+19*u,4+1.6*u,'#0c0b22b8');
  c.globalAlpha=a;
  if(t<.628)chute(c,u,px,py,angle,clamp((t-.41)/.218),press);
  if(t>=.41&&t<.556)impact(c,(t-.41)/.146);
  const open=1.40*ease((t-.55)/.15)+.121*sin(PI*clamp((t-.637)/.105));
  c.save();c.translate(px,py);c.rotate(angle);
  const shrink=1-.19*ease((t-.9)/.1);
  c.scale(shrink*(1+.58*press),shrink*(1-press));
  crate(c,kind,color,open);
  c.restore();
  if(t>.62)treasure(c,(t-.62)/.38,kind,color);
  c.restore();
}
global.ZAirArt={draw,badge};
})(window);
