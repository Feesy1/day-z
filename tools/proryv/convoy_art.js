// The van, running gear and the road share a camera. The two cargo sprites
// are painted once. Only transforms, small lights and labels change per frame.
(function(global){
'use strict';
const {min,max,sin,cos,PI,abs}=Math,turn=PI*2,ink='#180f29';
const clip=(u,lo=0,hi=1)=>max(lo,min(hi,u));
const smooth=u=>{u=clip(u);return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const parts=['#ffd16a','#ff9537','#a34826','#59263a','#ffecb3'];
const tune=['#95ffe0','#20ccc0','#297496','#2b395f','#d3ffe4'];
const load=src=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=src});
let van=null,rim=null,job=null,stock=null;
function prepare(){
 if(!job)job=Promise.all(VAN_ART.map(load)).then(([a,b])=>{
   van=a;rim=b;stock=[paintCase(tune,true),paintCase(parts,false)];
 });
 return job;
}
function polygon(c,d,fill,stroke=ink,weight=2.7){
 c.beginPath();c.moveTo(d[0],d[1]);
 for(let i=2;i<d.length;i+=2)c.lineTo(d[i],d[i+1]);
 c.closePath();c.fillStyle=fill;c.fill();
 if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke();}
}
function ellipse(c,x,y,rx,ry,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);c.fill();
}
function halo(c,x,y,r,color,strength){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 c.save();c.globalAlpha*=strength;
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function paintCase(tint,left){
 const b=document.createElement('canvas'),k=2.6;b.width=260;b.height=208;
 const c=b.getContext('2d');c.scale(k,k);c.translate(49,72);
 c.lineJoin='round';c.lineCap='round';
 if(!left)c.scale(-1,1);
 polygon(c,[-11,-57,-11,-64,-6,-68,12,-68,16,-65,16,-56,9,-56,9,-62,-4,-62,-4,-56],'#626383');
 polygon(c,[-40,-49,-29,-60,39,-60,43,-55,43,-14,31,-1,-36,-1,-40,-6],tint[3],ink,4);
 polygon(c,[-39,-47,-28,-59,38,-59,28,-47],tint[0],ink,2.4);
 polygon(c,[30,-48,42,-55,42,-13,30,-2],tint[2]);
 polygon(c,[-39,-48,30,-48,30,-4,27,-1,-35,-1,-39,-5],tint[1],ink,3.8);
 polygon(c,[-36,-40,28,-40,28,-5,-36,-5],tint[2],null);
 polygon(c,[-35,-16,28,-26,28,-5,-35,-5],tint[3],null);
 polygon(c,[-40,-48,31,-48,31,-35,-40,-35],tint[1],ink,3);
 polygon(c,[31,-48,43,-56,43,-43,31,-35],tint[2],ink,3);
 c.fillStyle=tint[4];c.fillRect(-37,-46,64,3);
 for(let x of [-32,15]){
   polygon(c,[x,-48,x+10,-59,x+18,-59,x+9,-48], '#888396');
   polygon(c,[x,-48,x+9,-48,x+9,-1,x,-1],'#54546c',ink,2.2);
   c.fillStyle='#a5a2ad';c.fillRect(x+1,-46,6,6);c.fillRect(x+1,-32,2,23);
   for(let y of [-42,-8])ellipse(c,x+4.5,y,1.8,1.8,'#292139');
 }
 polygon(c,[-22,-32,-17,-37,7,-37,13,-32,13,-12,7,-6,-17,-6,-22,-12],'#262139',ink,2.4);
 if(!left){c.translate(-4.5,-21.5);c.scale(-1,1);}
 else c.translate(-4.5,-21.5);
 if(left){
   for(let y of [-5,5])polygon(c,[-10,y,-1,y-7,1,y-7,10,y,10,y+6,0,y,-10,y+6],y<0?tint[4]:tint[0],null);
 }else{
   const a=[];
   for(let i=0;i<32;i++){
     const x=turn*(i-.5)/32,r=i%4<2?12:9;a.push(cos(x)*r,sin(x)*r);
   }
   polygon(c,a,tint[0],null);ellipse(c,0,0,4.4,4.4,'#35253c');
 }
 return b;
}
function frame(s,post,w,h,foot,base,ts){
 const c=s.truck;if(!c)return null;
 const t=s.tick+post-c.at,close=c.got?t-c.choiceAt:0;
 const pan=smooth(t/48)*(1-smooth(close/51));
 const unit=clip(w/555,.854,1.38);
 const x=lerp(base,w*.5+(s.p.x-c.origin)*unit,pan);
 const center=x+(c.origin-s.p.x)*unit;
 return {c,t,close,w,h,foot,x,ts,center,unit,low:false};
}
function transport(c,f){
 if(!van)return;
 const {t,center,w,foot,h}=f;
 const k=clip(min(w/559,(h-68)/281),.64,1.045);
 const offset=w*.58+292*k;
 const u=clip(t/38),age=max(0,t-38);
 const dist=offset*(1-(1-u)**1.62)+age*3.1+age*age*.118;
 const mid=center-offset+dist+45;
 if(mid-221*k>w+22)return;
 const turnAngle=dist/(39*k);
 const y=foot-clip(25+w*.021,29,44);
 const spring=sin(turnAngle*.69)*1.12+sin(turnAngle*1.72)*.67;
 const tilt=.006*cos(turnAngle*1.22)+.014*sin(u*PI)*sin(u*6);
 c.save();c.translate(mid,y);c.scale(k,k);
 ellipse(c,6,-3,207,14,'#110e2a56');
 ellipse(c,8,-4,176,8,'#130d28aa');
 c.save();c.translate(0,spring);c.rotate(tilt);
 c.drawImage(van,-210,-205,420,206);
 // The roof beacon and warm side light tie the lorry to the road.
 const pulse=.5+.5*cos(t*.46);
 if(!f.low)halo(c,17,-171,48,'#ffb127',.27+.61*pulse);
 ellipse(c,15,-174,12,3.2,pulse>.56?'#fff5b7':'#ffc05c');
 if(!f.low){
   polygon(c,[151,-75,282,-83,299,-58,150,-68],'#ffdc8018',null);
   halo(c,151,-72,24,'#ffdb68',.72);
 }
 c.restore();
 for(const a of [-88.5,111.5]){
   ellipse(c,a,1,39,4.5,'#100c24c2');
   c.save();c.translate(a,-39);c.rotate(turnAngle);
   c.drawImage(rim,-39,-39,78,78);c.restore();
   ellipse(c,a-9,-58,11,2,'#ffbc5d40');
 }
 c.restore();
}
function label(c,f,x,y,left,on){
 const {w,ts,t}=f,swatch=left?tune:parts;
 const k=clip(ts,.87,1.52),width=min(w*.41,149*k),h=min(f.h-f.foot-14,27*k);
 const ux=clip(x,width*.5+9,w-width*.5-9);
 const text=left?'Оружие +1 ур.':'Детали +'+f.c.value;
 c.save();c.translate(ux,y);
 c.lineJoin='round';c.beginPath();c.roundRect(-width*.5,-h*.5,width,h,h*.23);
 c.fillStyle=on?swatch[0]:'#121428f2';c.fill();c.strokeStyle=swatch[0];c.lineWidth=1.65*k;c.stroke();
 const fg=on?ink:swatch[4],m=(left?-1:1)*(width*.5-13*k);
 c.save();c.translate(m,0);c.scale((left?-1:1)*k,k);
 polygon(c,[-5,-6,0,-6,6,0,0,6,-5,6,0,0],fg,null);c.restore();
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
 c.font='800 '+(13.6*k)+'px Golos, sans-serif';c.fillText(text,(left?1:-1)*8*k,.75,width-31*k);
 if(!left&&!f.c.input&&t<=f.c.auto){
   const u=clip((f.c.auto-t)/(f.c.auto-f.c.open));
   c.fillStyle=parts[0];c.fillRect(-width*.44,h*.5+2,width*.88*u,2.05*k);
 }
 c.restore();
}
function casePath(f,i){
 const {c,t,center,unit,foot,h,w}=f;
 const left=i===0,offset=(left?c.left:c.right)-c.origin;
 const v=t-(left?21:26),u=clip(v/32);
 const k=clip(min(w/520,h/349),.74,1.02);
 const landX=center+offset*unit;
 const launch=left?-145:25;
 const x=lerp(center+launch,landX,u);
 const loft=(1-u)*min(h*.52,206)+sin(PI*u)*min(h*.21,70);
 const b=max(0,v-32),bounce=abs(sin(b*.31))*12*Math.exp(-b*.115);
 return {left,v,u,k,landX,x,y:foot-loft-bounce,angle:(left?1:-1)*(.51*(1-u)+.16*sin(b*.29)*Math.exp(-b*.09)),foot};
}
function packages(c,f,front){
 const {t,close}=f;
 if(!stock||t<21)return;
 for(let i=0;i<2;i++){
   const a=casePath(f,i);
   if(a.v<0)continue;
   const active=(a.left?-1:1)===f.c.side,won=f.c.got&&active;
   const tint=a.left?tune:parts;
   const k=a.k*(.63+.37*a.u);
   const phi=f.c.got?clip(close/(won?16:21)):0;
   if(phi>=1)continue;
   c.save();c.globalAlpha=clip(a.v/5)*(1-phi);
   if(front){
     const x=won?lerp(a.x,f.x,phi):a.x,y=a.y-phi*(won?107:0);
     if(!f.low&&(active||a.v<49))halo(c,x,y-25*k,59*k,tint[0],active?.64:.29);
     c.save();c.translate(x,y);c.rotate(a.angle);c.scale(k*(1-.38*phi),k*(1-.38*phi));c.drawImage(stock[i],-49,-72,100,80);c.restore();
   }else{
     ellipse(c,a.x,a.foot+2,k*(23+29*a.u),7*k,'#16112795');
     ellipse(c,a.x,a.foot,k*41*a.u,5*k,'#0d0a218c');
     if(a.u===1){
       c.save();c.translate(a.x,a.foot);c.scale(1,.17);
       c.strokeStyle=tint[0];c.lineWidth=active?4:2;
       c.beginPath();c.arc(0,0,57*k,0,turn);c.stroke();c.restore();
     }
   }
   c.restore();
 }
}
function signs(c,f){
 if(f.c.got||f.t<40)return;
 c.save();c.globalAlpha=clip((f.t-40)/10);
 const y=f.foot+min(34,(f.h-f.foot)*.351);
 const dest=f.c.side||f.c.input;
 label(c,f,f.center+(f.c.left-f.c.origin)*f.unit,y,true,dest<0);
 label(c,f,f.center+(f.c.right-f.c.origin)*f.unit,y,false,dest>0);
 c.restore();
}
global.ConvoyPaint={frame,prepare,transport,packages,signs};
})(window);
