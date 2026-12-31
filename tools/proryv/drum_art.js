// Rolling fuel drum. World lighting stays fixed as the steel, stencil and wick turn.
(function(global){
'use strict';
const {cos,sin,PI,min,max}=Math;
const TAU=2*PI,ink='#160f25',core='#120e21',cream='#fff4ae';
function disk(c,x,y,r,color,border,w){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke();}
}
function arc(c,x,y,r,start,end,color,w){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function line(c,x,y,u,v,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function poly(c,p,col,border,w){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke();}
}
function shadow(c){
  c.beginPath();c.ellipse(6,0,37,5.3,0,0,TAU);
  c.fillStyle='#100c2b71';c.fill();
  c.beginPath();c.ellipse(1,.2,24,3.8,0,0,TAU);
  c.fillStyle='#0f0b20b8';c.fill();
  c.beginPath();c.ellipse(-1,.1,15,2.1,0,0,TAU);
  c.fillStyle='#0c091ed6';c.fill();
}

// Each hoop is circular. A sliver of receding steel peeks out beyond the cover.
function shell(c,angle,flash){
  c.beginPath();c.moveTo(0,-31.25);
  c.lineTo(12,-31.25);c.arc(12,-.45,30.8,-PI/2,PI/2);
  c.lineTo(0,31.25);c.closePath();
  c.fillStyle='#473451';c.fill();c.strokeStyle=ink;c.lineWidth=2.9;c.stroke();
  line(c,0,-29.9,12,-29.9,'#ffb055',2.4);
  arc(c,12,-.45,29.8,-1.57,-.98,'#ffaf55',2.5);
  arc(c,12,-.45,29.8,-.98,-.25,'#9583a5',2.5);
  arc(c,12,-.45,29.8,.33,.79,'#655072',1.8);
  c.beginPath();c.moveTo(0,-29.2);c.lineTo(8,-29.2);
  c.arc(8,-.3,28.9,-PI/2,PI/2);c.lineTo(0,28.6);c.closePath();
  c.fillStyle='#63213b';c.fill();c.strokeStyle=ink;c.lineWidth=2.1;c.stroke();
  arc(c,8,-.3,25.9,-1.48,-.17,'#b52f34',4.2);
  arc(c,8,-.3,26.4,-1.18,-.79,'#ff6640',2.8);
  arc(c,8,-.3,26.6,.24,.71,'#923044',3.3);
  arc(c,8,-.3,26.8,.79,1.42,'#321b35',2.2);
  // Scuffs cross the visible portion of the barrel as the drum rolls.
  for(let i=0;i<5;i++){
    const a=angle+i*TAU/5,k=cos(a);
    if(k<.34)continue;
    const x=28.7*k,y=28.7*sin(a)-.3;
    line(c,x+1,y+.5,x+7.5,y+.2,ink,.65+1.3*k);
    line(c,x+2,y-.8,x+6,y-1,'#e46443',.92*k);
  }
  if(flash>0){
    const a=c.globalAlpha;
    c.globalAlpha=a*flash*.58;arc(c,8,-.3,26.1,-1.15,.88,'#ff732a',4.4);
    c.globalAlpha=a;
  }
}
const diamond=[0,-18.7,18.7,0,0,18.7,-18.7,0];
const bevel=[-17,0,0,14.4,17,0,0,17.1];
const chip=[-22,-7,-19,-10,-14,-12,-12,-12,-18,-9,-18,-7];
const scar=[13,14,19,10,17,13,16,13,12,17,7,18];
function warning(c,pulse){
  poly(c,diamond,'#ffca36',core,2.45);poly(c,bevel,'#ef7a2c');
  if(pulse){
    const a=c.globalAlpha;
    c.globalAlpha=a*pulse*.92;poly(c,diamond,'#fffada');c.globalAlpha=a;
  }
  line(c,-14,-1,-1,-14,cream,1.9);
  c.beginPath();c.moveTo(-2,-11);
  c.bezierCurveTo(1,-9.6,4.7,-6.8,4.3,-1.8);
  c.quadraticCurveTo(6,-2.4,6.1,-4.4);
  c.bezierCurveTo(11.4,2.6,6.7,8.1,2.2,8.5);
  c.bezierCurveTo(5.1,5.6,4.1,2.7,.1,-.8);
  c.bezierCurveTo(.8,2.8,-4.7,3.4,-2.7,8.4);
  c.bezierCurveTo(-8.1,7.3,-10.3,1.4,-5.7,-4.2);
  c.quadraticCurveTo(-5.9,-1.1,-4.1,-.6);
  c.bezierCurveTo(-4.3,-5,-.4,-6.9,-2,-11);
  c.closePath();c.fillStyle=core;c.fill();
  line(c,-4.25,10,4.25,10,core,1.7);
}
function face(c,angle,flash){
  // The rolled rim is concentric, including the bottom edge at the contact patch.
  disk(c,0,0,31.45,'#655069',ink,3.05);
  arc(c,0,0,29.2,.03,2.2,'#38243d',4);
  arc(c,0,0,29.6,.4,1.05,'#725476',1.85);
  arc(c,0,0,29.4,2.55,5.5,'#dc7044',4.1);
  arc(c,0,0,30.5,2.78,4.98,'#ffbd50',2.65);
  arc(c,0,0,30.7,3.55,4.17,cream,1.65);
  arc(c,0,0,30.3,5.27,5.96,'#aa8ea3',1.85);
  disk(c,0,0,25.6,'#5e1e34',ink,2.45);
  disk(c,-.9,-.9,23.5,'#c63532');
  arc(c,0,0,23.7,3.25,5.18,'#84203a',1.65);
  arc(c,-.5,-.5,21.4,2.95,4.94,'#f95832',4.25);
  arc(c,-.2,-.4,23.7,.48,1.89,'#ff6a42',1.2);
  if(flash){
    const a=c.globalAlpha;
    c.globalAlpha=a*flash*.73;disk(c,0,0,24.3,'#ff7925');
    arc(c,0,0,29.1,-3,2.95,'#ffd44a',3.1);c.globalAlpha=a;
  }
  c.save();c.rotate(angle);
  poly(c,chip,'#8e2632');poly(c,scar,'#6e2034');
  line(c,12,-16,16,-14,'#792137',2.4);line(c,12,-15,14,-14,'#ff9941',1.3);
  line(c,-20,8,-17,11,'#ff8b43',1.5);
  warning(c,flash);c.restore();
  // Bolt heads travel with the rim, but the reflection stays on their sunward side.
  const alpha=c.globalAlpha;
  for(let j=0;j<7;j++){
    const a=angle+j*PI/4;
    const x=28.5*cos(a),y=28.5*sin(a);
    disk(c,x,y,2.22,ink);
    c.globalAlpha=alpha*(.73-(x+y)*.0065);
    disk(c,x-.28,y-.35,1.21,cream);
    c.globalAlpha=alpha;
  }
}

// The plug replaces one bolt on the turning face. Limit radial slack under the
// axle so the incandescent tip rolls around the ground contact, never through it.
const wrap=[1.1,3.8],plain=[];
function wick(c,angle,t,h,low){
  const a=angle-PI/4;
  const ux=cos(a),uy=sin(a),x=25*ux,y=25*uy;
  const flicker=low?0:sin(t*16)*.032+sin(t*23)*.018;
  const end=a+.54-.24*h+flicker;
  const dx=cos(end),dy=sin(end);
  const r=26.5+(16-9*h)*(1-max(0,dy));
  const tx=r*dx,ty=r*dy;
  const pull=28.7+(8-5*h)*(1-max(0,uy));
  disk(c,x,y,4.35,'#b67a46',ink,2.1);
  disk(c,x-.55,y-.75,2.35,'#71404a');
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(ux*pull,uy*pull,(r+1)*cos(end-.29),(r+1)*sin(end-.29),tx,ty);
  c.strokeStyle=ink;c.lineWidth=5.1;c.stroke();
  c.strokeStyle='#ffcb68';c.lineWidth=2.7;c.stroke();
  c.setLineDash(wrap);c.strokeStyle='#9c3d27';c.lineWidth=1.8;c.stroke();c.setLineDash(plain);
  disk(c,x-.9,y-1.6,1.15,cream);
  const a0=c.globalAlpha;
  const spark=low?0:sin(t*23)*.4+sin(t*31)*.29;
  const hot=min(11+h*2+spark,32.4-ty);
  c.globalAlpha=a0*.37;disk(c,tx,ty,hot,'#ff8023');
  c.globalAlpha=a0*.64;disk(c,tx,ty,hot*.7,'#ff6015');
  c.globalAlpha=a0;
  if(!low){
    for(let i=0;i<5;i++){
      const step=t*3.1+i*.75488,rise=step-Math.floor(step);
      const ox=(17+7*h)*cos(i*2.7+4)*rise+6*rise;
      const oy=-(15+4*sin(3*i+1)+7*h)*rise+4*rise*rise;
      c.globalAlpha=a0*(1-rise*rise);
      line(c,tx+ox*.73,ty+oy*.73,tx+ox,ty+oy,i%2?cream:'#ff9632',1.8-rise);
    }
    c.globalAlpha=a0;
  }
  const fire=1+spark*.11+.13*h;
  c.beginPath();c.moveTo(tx-3*fire,ty-1);
  c.quadraticCurveTo(tx-4,ty-3,tx+1.6,ty-(10-min(1,max(0,dy))*4)*fire);
  c.quadraticCurveTo(tx+.7,ty-5,tx+4.5,ty-6);
  c.quadraticCurveTo(tx+2,ty-3,tx+3.3,ty);
  c.arc(tx,ty,3.3,0,PI);c.closePath();
  c.fillStyle='#ffae22';c.fill();
  disk(c,tx,ty-.6,2.6,'#fff6b0');
  line(c,tx-4.9,ty,tx+4.9,ty,'#fff6bc',1.3);
}
function draw(c,{x=0,y=0,scale=1,angle=0,t=0,heat=0,low=false}){
  if(!(scale>0))return;
  const h=min(1,max(0,heat)),a=t*TAU*1.22;
  // Cross-fade between fixed rates. A long-running game cannot make the beacon
  // flash faster just because its absolute clock has grown.
  const wave=low ? .32 : .5-.5*((1-h)*cos(a)+h*cos(a*2));
  const flash=h*(.12+.87*wave*wave);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.lineCap='round';c.lineJoin='round';c.lineDashOffset=0;c.setLineDash(plain);
  shadow(c);c.translate(-6,-33);
  shell(c,angle,flash);face(c,angle,flash);wick(c,angle,t,h,low);
  c.restore();
}
global.ZDrum={draw};
})(window);
