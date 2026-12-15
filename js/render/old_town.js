(function(global){
'use strict';
let town, failed=false;
function buildCity() {
'use strict';
const T=global.THREE, pi=Math.PI, tau=2*pi, cos=Math.cos, sin=Math.sin, V=T.Vector3;
let seed=765321;
function r(){return ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>0)/4294967296}
const range=(a,b)=>a+(b-a)*r(), pick=a=>a[Math.floor(r()*a.length)], lim=(x,a,b)=>Math.max(a,Math.min(x,b));
function ink(c,s){return new T.Color(c).multiplyScalar(s)}
const gpu=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:true});

const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,8,-8,.1,120);
const baseFog=0x142444;scene.background=new T.Color(baseFog);scene.fog=new T.Fog(baseFog,42,60);
const path=(parent,x=0,y=0,z=0,rotY=0)=>{const a=new T.Group();a.position.set(x,y,z);a.rotation.y=rotY; parent.add(a);return a};
const solid=path(scene),live=path(scene);
const boxGeo=new T.BoxGeometry(1,1,1), planeGeo=new T.PlaneGeometry(1,1), quadGeo=new T.PlaneGeometry(1,1,8,8), cyls=new Map(),edges=new Map();
const lineM=new T.LineBasicMaterial({color:0x070d1c});
const materials=new Map(), texMats=[];
function material(col,unlit=false) {
 if(col?.isMaterial)return col;
 const c=col?.isColor?col.getHex():col,k=c+(unlit?'u':'m');
 if(!materials.has(k)) materials.set(k,unlit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
 return materials.get(k);
}
function geo(g,shape,c,x,y,z,w,h,d,line,rx=0,ry=0,rz=0){
 const m=new T.Mesh(shape,material(c)); m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);
 g.add(m);
 if(line){if(!edges.has(shape))edges.set(shape,new T.EdgesGeometry(shape,30));
 const stroke=new T.LineSegments(edges.get(shape),lineM);stroke.scale.setScalar(1.002); m.add(stroke)}
 return m;
}
const block=(g,c,x,y,z,w,h,d,outline=true,rx=0,ry=0,rz=0)=>geo(g,boxGeo,c,x,y,z,w,h,d,outline,rx,ry,rz);
const plane=(g,c,x,y,z,w,h,rx=0,ry=0,rz=0,sub=false)=>geo(g,sub?quadGeo:planeGeo,c,x,y,z,w,h,1,false,rx,ry,rz);
function cyl(g,c,x,y,z,rt,rb,h,n=10,l=false,rx=0,rz=0){
 const key=rt/rb+'_'+n;
 if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(rt/rb,1,1,n));
 return geo(g,cyls.get(key),c,x,y,z,rb,h,rb,l,rx,0,rz);
}
function bar(g,c,u,v,rad=.03,n=6){
 const a=new V(...u),b=new V(...v),m=a.clone().lerp(b,.5),arm=cyl(g,c,m.x,m.y,m.z,rad,rad,a.distanceTo(b),n);
 arm.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());return arm
}
function cable(g,c,u,v,drop,radius=.016){
 const f=t=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t-4*t*(1-t)*drop,u[2]+(v[2]-u[2])*t];
 for(let i=0;i<14;i++)bar(g,c,f(i/14),f((i+1)/14),radius,4)
}
function canvas(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');draw(c,w,h);
 const tex=new T.CanvasTexture(el);tex.anisotropy=Math.min(8,gpu.capabilities.getMaxAnisotropy());return tex
}
function paint(t,opts={},lit=false){
 const m=lit?new T.MeshLambertMaterial({map:t,side:T.DoubleSide,...opts}):new T.MeshBasicMaterial({map:t,side:T.DoubleSide,...opts});texMats.push(m);return m
}
const dark=0x12192a,black=0x090f1a,zinc=0x536078,concrete=0x787781,crimson=0x9d3e2d;
const gold=material(0xffb642,true),hot=material(0xffe7a5,true),flour=material(0xfff3cf,true);
function plaque(g,x,y,z,w,h,word,bg='#142032',fg='#ffd587',a=0,font='Oswald'){
 const t=canvas(768,Math.round(768*h/w),(c,cw,ch)=>{
  c.fillStyle=bg;c.fillRect(0,0,cw,ch);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(10,10,cw-20,ch-20);
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.floor(ch*.78)+'px '+font+', Arial';
  c.fillText(word,cw*.5,ch*.46,cw*.89);c.globalAlpha=.16;
  for(let i=0;i<380;i++){c.fillStyle=pick(['#161116','#f6e4bc']);c.fillRect(r()*cw,r()*ch,r()*20,1+r()*4)}
 });return plane(g,paint(t),x,y,z,w,h,0,a);
}
const radial=canvas(256,256,(c)=>{let k=c.createRadialGradient(128,128,0,128,128,128);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.14,'rgba(255,255,255,.62)');k.addColorStop(.44,'rgba(255,255,255,.21)');k.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=k;c.fillRect(0,0,256,256)});
function glare(g,x,y,z,s,c=0xff9525,opacity=.6){
 const m=new T.SpriteMaterial({map:radial,color:c,depthWrite:false,transparent:true,opacity,blending:T.AdditiveBlending});
 const p=new T.Sprite(m);p.scale.set(s,s,1);p.position.set(x,y,z);g.add(p);p.renderOrder=5;return p
}
const shade=new T.MeshBasicMaterial({map:radial,color:0x040712,transparent:true,opacity:.93,depthWrite:false,side:T.DoubleSide});
const shadow=(g,x,z,w,d,y=.023)=>plane(g,shade,x,y,z,w,d,-pi/2);
function glow(g,x,y,z,w,d,col,alpha=.56){
 const m=new T.MeshBasicMaterial({map:radial,color:col,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 return plane(g,m,x,y,z,w,d,-pi/2);
}
function source(g,c,x,y,z,power,distance){
 const s=new T.PointLight(c,power,distance,1.52);s.position.set(x,y,z);g.add(s);return s
}
const sky=new T.HemisphereLight(0x8caff5,0x725877,.462);scene.add(sky);
const moon=new T.DirectionalLight(0x7dacf7,.525);moon.position.set(-5,12,7);scene.add(moon);
const rim=new T.DirectionalLight(0xffce8b,.136);rim.position.set(1,3,-7);scene.add(rim);
// The road is a single shared drawing surface. Its fine scratches stay in world space.
const asphalt=canvas(1536,1536,(c,w,h)=>{
 c.fillStyle='#41485a';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(36,36);
 function cut(x,y,a,d,wid,col){
 c.strokeStyle=col;c.lineWidth=wid;c.beginPath();c.moveTo(x,y);
 for(let i=0;i<d;i++){a+=range(-1,1);x+=cos(a)*range(.07,.46);y+=sin(a)*range(.08,.38);c.lineTo(x,y);if(r()<.1&&wid>.02)cut(x,y,a+1.6,4,.013,col)}
 c.stroke()
 }
 function blot(x,y,a,b,s,fill,line){
 c.save();c.translate(x,y);c.rotate(s);c.beginPath();for(let i=0;i<25;i++){
 const phi=tau*i/25,v=range(.7,1.2);c.lineTo(v*a*cos(phi),v*b*sin(phi))}c.closePath();
 c.fillStyle=fill;c.fill();if(line){c.lineWidth=.024;c.strokeStyle=line;c.stroke()}c.restore()
 }
 for(let i=0;i<450;i++)blot(range(-20,20),range(-20,20),range(.4,4),range(.1,2),range(-2,2),pick(['#1119281c','#69707b24','#14142421','#52647729']));
 for(let j of [-3.91,3.91]){
 c.fillStyle='#8c8a7f';for(let i of [-20,4.35]){c.fillRect(i,j,15.65,.057);c.fillRect(j,i,.057,15.65)}
 }
 for(let i=-20;i<=20;i+=2.6){if(Math.abs(i)>4.95){c.fillStyle='#af935c';c.fillRect(-.12,i,.07,1.43);c.fillRect(.12,i,.07,1.43);c.fillStyle='#bcbaa6';c.fillRect(i,0,1.47,.112)}}
 for(let k=0;k<11;k++){
 c.fillStyle=pick(['#b9b7a688','#a6a99e98','#dadbc890']);c.fillRect(-3.16+.6*k,3.1,.29,1.41);c.fillRect(-4.81,-3.19+.6*k,1.32,.292)
 }
 for(let i=0;i<385;i++)cut(range(-18,18),range(-18,18),r()*tau,13,range(.009,.042),'#111b29bf');
 for(let i=0;i<133;i++){
 let x=range(-15,15),y=range(-13,13);
 blot(x,y,range(.2,2.1),range(.1,.37),range(-.55,.55),pick(['#637285','#333c53','#414963','#232e40']),'#1c2639')
 }
 for(let i=0;i<26000;i++){
 c.fillStyle=pick(['#090f2055','#e7effb28','#29273675','#0314243f']);c.fillRect(range(-20,20),range(-20,20),range(.008,.1),range(.008,.042))}
 for(let i=0;i<490;i++)c.fillRect(range(-16,16),range(-10,10),range(.12,.98),.016);
});
const road=geo(solid,new T.PlaneGeometry(42.666,42.666,120,120),paint(asphalt,{},true),0,0,0,1,1,1,false,-pi/2);
for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
 block(solid,0x4a4b64,sx*12.23,.073,sz*12.23,15.9,.146,15.9);
 for(let i=0;i<14;i++){
 const p=4.78+i;
 block(solid,0x77727a,sx*p,.141,sz*4.33,.986,.15,.23);
 block(solid,0x77727a,sx*4.33,.141,sz*p,.23,.15,.986);
 for(let j=0;j<2;j++){
 let b=4.93+1.03*j;
 block(solid,pick([0x616475,0x636778,0x58596b,0x5e6069]),sx*p,.162,sz*b,.983,.036,1.005,false);
 if(i>1)block(solid,pick([0x666677,0x606375,0x5b5f6e]),sx*b,.16,sz*p,1.01,.028,.99,false)
 }
 }
}

// Window groups have recessed panes and contrasting outer frames.
const paneColors=[0x101c2e,0x151d27,0x19304a,0x1d2b37,0x142131];
function pane(g,x,y,z,w,h,on=false,shutter=false){
 block(g,dark,x,y,z,w+.14,h+.15,.105);
 const c=on?material(pick([0xffbc62,0xffd480,0xf3973c,0xdc7340]),true):pick(paneColors);
 block(g,c,x,y,z+.064,w-.083,h-.084,.05,false);
 block(g,0x37465b,x,y+h*.17,z+.105,w,.062,.047,false);
 block(g,0x30374a,x,y,z+.106,.055,h,.053,false);
 block(g,0x8c8585,x,y-h/2-.06,z+.04,w+.31,.12,.25);
 block(g,0x535363,x,y+h/2+.065,z+.042,w+.24,.105,.17);
 if(shutter)for(let k=0;k<2;k++)block(g,k?0x695343:0x83624a,x,y+(k?.16:-.12),z+.143,w+.12,.14,.08,true,0,0,k?-.23:.14);
 if(on)glare(live,...g.localToWorld(new V(x,y,z+.25)).toArray(),w*2.7,0xf77a31,.26);
}
function wallDetail(g,w,h,d){
 for(let j=0;j<w*3.1;j++){
 let x=range(-w*.5+.35,w*.5-.35),y=range(.27,h-.3);
 block(g,pick([0x41404a,0x56545b,0x7f6a63,0x766561]),x,y,d+.017,range(.12,.49),.046,.044,false);
 if(j%8===0){
 for(let i=0;i<5;i++){
 let x2=x+range(-.16,.16),y2=y-.11-r()*.18;
 if(y2<=.18)break;
 bar(g,0x252535,[x,y,d+.035],[x2,y2,d+.035],.016,4);x=x2;y=y2
 }
 }
 }
}
function building(x,z,w,d,stories,color,shop=false){
 const h=stories*2.36+.7;const g=path(solid,x,.18,z);shadow(g,0,d*.42,w*1.94,d*1.16,.045);
 block(g,color,0,h/2,0,w,h,d);
 block(g,0x363647,0,.32,0,w+.12,.64,d+.12);
 block(g,0x333746,0,h+.075,0,w+.38,.23,d+.36);
 block(g,0x73717b,0,h+.23,0,w+.54,.11,d+.54);
 block(g,0x373d51,0,h+.29,0,w-.08,.09,d-.1);
 for(let i of [-1,1]){
 block(g,0x394358,0,h+.42,i*d*.49,w+.1,.33,.2);
 block(g,0x404c60,i*w*.49,h+.42,0,.2,.33,d);
 block(g,0x6a6770,i*(w*.5-.12),h/2,d*.5,.235,h,.14);
 }
 if(shop){
 for(let i=0;i<2;i++){
 let ax=-w*.32+i*1.35;
 block(g,zinc,ax,h+.61,.54,1.14,.6,1.14);
 cyl(g,black,ax,h+.95,.54,.42,.42,.12,16,true);
 for(let a=0;a<6;a++)block(g,0x545b67,ax,h+1.034,.54,.795,.025,.069,false,0,a*pi/6);
 }
 bar(g,dark,[w*.32,h,-1],[w*.32,h+1.93,-1],.035);
 for(let k=0;k<3;k++)block(g,0x232530,w*.32,h+1.83-k*.25,-1,.78+k*.2,.04,.05,false);
 }
 for(let side of [0,1,-1]){
 let face=path(g,side*w*.5,0,side?0:d*.5,pi*.5*side),span=side?d:w,n=Math.max(2,Math.floor(span/1.53));
 wallDetail(face,span,h,0);
 for(let i=0;i<stories;i++){
 if(!i&&!side&&shop)continue;
 for(let j=0;j<n;j++){
 pane(face,span*(j+.5)/n-span/2,1.42+i*2.36,0,Math.min(span/n-.45,1.04),1.37,r()<(shop?.44:.17),r()<.21)
 }
 }
 if(!side&&shop){
 block(face,0x172432,0,1.37,.078,span-.5,2.52,.24);
 for(let j of [-1,1]) {
 const sx=j*span*.285;
 const ww=span*.324;
 block(face,material(j===1?0xe98138:0xffb345,true),sx,1.32,.236,ww,1.87,.072);
 for(let k=0;k<4;k++)block(face,dark,sx+ww*(k-1.5)/4,1.32,.309,.047,1.91,.094,false);
 block(face,0x322c34,sx,1.65,.29,ww,.093,.1,false);
 block(face,0x59483c,sx,.57,.292,ww,.31,.06,false);
 block(face,0x473124,sx,.86,.27,ww,.044,.07,false);
 for(let k=0;k<13;k++){const h=range(.08,.38);block(face,0x8b432c,sx+range(-ww*.48,ww*.48),.82+h/2,.281,.11,h,.077,false)}
 glare(live,x+sx,1.73,z+d/2+.65,4.5,0xff9023,.39);
 }
 block(face,0x3c3939,0,1.27,.23,1.505,2.45,.12);
 block(face,0x141d2a,0,1.27,.304,1.25,2.25,.04);
 block(face,0x76513a,0,1.61,.33,1.16,1.345,.035);
 block(face,hot,.45,1.06,.372,.075,.29,.12);
 block(face,0x7b766b,0,.059,.516,1.8,.119,.89);
 block(face,black,0,2.85,.21,4.4,.78,.34);
 plaque(face,0,2.85,.396,4.24,.66,global.I18n.getLang()==='ru'?'АПТЕКА':'PHARMACY','#1c2b31','#ffe2a8');
 for(let i=0;i<15;i++){
 let xx=(i-7)*(w-.33)/15;const col=i%2?0xa73d35:0xe6b479;
 block(face,col,xx,2.32,.685,(w-.33)/15,.12,1.29,true,.331);
 block(face,col,xx,2.03,1.277,(w-.33)/15,.235,.093,true);
 }
 const plus=path(face,-w*.5+.02,2.84,.959,pi*.24);
 bar(face,black,[-w*.5,3.54,.02],[-w*.5,3.54,1.18],.05);
 block(plus,0x101927,0,0,0,1.155,1.18,.19);
 const red=material(0xff6742,true);
 for(let i=0;i<2;i++)block(plus,red,0,0,.123,i?.872:.317,i?.317:.872,.08,false);
 glare(live,x-w*.5,3.01,z+d/2+1.18,2.76,0xfc4621,.69);
 }
 }
 return g
}
building(5.15,-7.41,6.6,4.58,2,0x89695d,true);
building(10.98,-8.25,4.8,5.21,3,0x706158);
building(-.18,-10.87,4.2,4.5,2,0x60545a);
for(let k=-3;k<=3;k++){
 const x=k*5.15,z=-16.6+range(-.7,.7),h=range(5,11);
 block(solid,0x303747,x,h*.5,z,4.98,h,4.58);
 for(let j=1;j<h-1;j+=2.1)for(let a=-1;a<=1;a++)
 block(solid,r()<.18?material(0xa97847,true):0x1c2537,x+a*1.42,j,z+2.32,.71,1.06,.017,false)
}
building(-12.4,1.55,5.04,5.1,2,0x70615d);
building(14.55,2.82,5.09,5.56,2,0x615567);
function wall(x,z,n,rot=0){
 const g=path(solid,x,0,z,rot);
 for(let k=0;k<n;k++){
 const u=1.86*k;
 block(g,0x696977,u,1,0,1.854,2,.351);
 block(g,0x43485a,u,.19,0,1.86,.38,.451);
 block(g,0x444859,u,1.96,0,1.854,.21,.53);
 block(g,0x535062,u-.88,1.1,0,.204,2.2,.563);
 bar(g,dark,[u-.88,2,0],[u-.88,2.62,.21],.036);
 for(let m=0;m<2;m++)bar(g,black,[u-.91,2.27+.25*m,.12],[u+.95,2.27+.25*m,.12],.017,4);
 for(let j=0;j<6;j++){
 const p=u+range(-.71,.72);
 block(g,pick([0x6c656a,0x524f5a,0x4c5265]),p,range(.43,1.83),.186,range(.12,.41),.078,.027,false);
 bar(g,black,[p,2.42,.12],[p+.13,2.64,.15],.012,4)
 }
 }
 return g
}
wall(-14.65,-3.69,5);wall(-6.19,-5.24,6,pi/2);
const tower=path(solid,-5.91,.115,-3.38);
block(tower,0x717286,0,1.63,0,2.45,3.26,2.35);
for(let j of [-1,1])for(let s of [-1,1])block(tower,0x51556a,j*1.11,1.58,s*1.11,.25,3.16,.25);
block(tower,0x2a3447,0,3.15,0,3.1,.287,2.94);
block(tower,0x737182,0,3.36,0,3.28,.135,3.18);
block(tower,0x243246,0,4.02,0,2.36,1.29,2.38);
for(let k=0;k<4;k++){
 const g=path(tower,0,0,0,k*pi/2);
 for(let i of [-1,0,1])block(g,k<2?material(i===-1?0xf9ae48:0xffd57f,true):0x293953,i*.724,4.1,1.195,.66,.726,.046);
 block(g,0x596071,0,3.59,1.22,2.6,.358,.165);
 block(g,0x343d52,0,4.62,1.18,2.887,.194,.621);
}
block(tower,0x3d4d62,0,4.797,0,3.06,.192,3.09);
block(tower,0x657488,0,4.927,0,2.68,.083,2.68);
block(tower,dark,0,1.28,1.21,1.71,1.1,.16);
plaque(tower,0,1.28,1.308,1.62,.97,global.I18n.getLang()==='ru'?'КПП 04':'GATE 04','#273346','#ddcfaa');
bar(tower,dark,[-1.2,4.9,-1.2],[-1.2,6.21,-1.2],.038);
cyl(tower,material(0xff4027,true),-1.2,6.24,-1.2,.079,.081,.128);
glare(live,-7.11,6.36,-4.58,1.65,0xff2e11,.92);glare(live,-5.89,4.27,-1.99,4.56,0xff9337,.29);
for(let j=0;j<4;j++)block(tower,0x343c4a,0,1.95+j*.27,1.19,.67,.085,.134);
shadow(solid,-5.9,-3.38,6,6);

// Wrecked sedan. Body panels, glass, wheels and hood share the same local origin.
const origin=[1.51,.028,1.94],heading=-.23;
function auto(x,y,z,a,col){
 const g=path(solid,x,y,z,a);
 shadow(g,0,0,7.2,3.8,.008);shadow(g,0,0,5.65,2.69,.019); block(g,black,0,.013,0,3.88,.022,1.799,false);
 block(g,black,0,.39,0,3.98,.296,1.52);
 block(g,col,0,.718,0,4.145,.542,1.788);
 block(g,0x443239,-.04,1.02,0,3.923,.106,1.742);
 for(let i of [-1,1]){
 for(let l of [-1,1]){
 const m=1.362*i;
 const a0=path(g,m,.408,l*.888); shadow(g,m,l*.888,2.331,1.487,.022);
 cyl(a0,0x0b111c,0,0,0,.433,.428,.321,16,true,pi/2);
 cyl(a0,0x3c4656,0,0,l*.185,.271,.269,.079,12,true,pi/2);
 cyl(a0,0x1a2636,0,0,l*.231,.168,.168,.04,10,false,pi/2);
 cyl(a0,0x76706a,0,0,l*.258,.09,.09,.03,8,false,pi/2);
 for(let i=0;i<5;i++){const t=tau*i/5;block(a0,0x786f6a,.156*cos(t),.156*sin(t),l*.25,.075,.039,.028,false,0,0,t)}
 }
 block(g,0x191c2b,i*2.091,.52,0,.17,.22,1.912);
 block(g,0x616475,i*2.146,.591,0,.135,.078,1.869);
 for(let j of [-1,1])block(g,i===-1?material(0xd15639,true):0xc19356,i*2.092,.87,j*.621,.061,.227,.441);
 block(g,dark,i*2.095,.84,0,.064,.243,.648);
 for(let j=0;j<3;j++)block(g,0x646473,i*2.129,.754+j*.081,0,.028,.03,.619,false);
 block(g,0x132036,-.1,1.365,i*.681,1.943,.583,.119);
 block(g,0x090f1a,-.17,1.33,i*.773,1.921,.471,.108,false);
 block(g,0x6a4437,-.11,1.37,i*.805,.113,.64,.078);
 bar(g,0x596171,[-1.324,1.046,i*.805],[-.743,1.67,i*.77],.065);
 bar(g,0x3d292d,[1.291,1.034,i*.812],[.69,1.67,i*.817],.069);
 block(g,0x23252e,-.103,.743,i*.91,.038,.546,.064,false);
 for(let j of [-1,1])block(g,0x181821,j*.54,.898,i*.922,.195,.061,.067);
 block(g,0x151925,.11,.612,i*.912,1.906,.089,.056,false);
 block(g,col,.832,1.151,i*.995,.286,.162,.213);
 for(let j=0;j<8;j++)block(g,0x2d2330,range(-1.074,1.05),range(.59,.93),i*.931,range(.08,.27),.027,.023,false,0,0,range(-.55,.61));
 }
 block(g,0x192331,-1.021,1.365,0,.119,.887,1.56,true,0,0,-.766);
 block(g,0x492522,.976,1.367,0,.135,.876,1.489,true,0,0,.724);
 block(g,col,-.08,1.698,0,1.829,.149,1.668);
 block(g,0x382932,.025,1.787,0,1.223,.042,1.118,false);
 block(g,0x643a37,1.52,1.235,0,1.071,.123,1.536,true,0,.068,.361);
 block(g,0x151829,1.669,1.077,0,.885,.11,1.541);
 return g
}
auto(...origin,heading,0x883b32);
const fx=path(live,...origin,heading);
const fire=path(fx,1.435,1.073,0);
const fl=source(fire,0xff5810,0,.796,.21,4.22,6.4);
const fireBloom=glare(fire,.231,.58,.14,5.8,0xff6512,.89);
const footFire=glow(fx,1.645,.015,.11,7,5.8,0xff5d0c,.76);
const embers=[],flames=[],smoke=[];
const smokeTex=canvas(128,128,(c,w,h)=>{
 for(let j=0;j<54;j++){
 let a=tau*r(),s=r()*.37,b=range(.12,.29)*w,x=w*(.5+cos(a)*s),y=h*(.5+sin(a)*s);
 let k=c.createRadialGradient(x,y,0,x,y,b);k.addColorStop(0,'rgba(255,255,255,.55)');k.addColorStop(.59,'rgba(247,238,238,.36)');k.addColorStop(1,'rgba(197,197,197,0)');
 c.fillStyle=k;c.fillRect(0,0,w,h)
 }
});
for(let i=0;i<11;i++){
 const m=new T.SpriteMaterial({map:smokeTex,color:0x1e1a25,transparent:true,opacity:.43,depthWrite:false,rotation:range(0,6)});
 const s=new T.Sprite(m);fire.add(s);s.renderOrder=1;smoke.push([s,i/11,r()*10]);
}
function fireTongue(u,v,radius,height,offset,heat){
 const mesh=new T.BufferGeometry(),pts=[],idx=[],colors=[];
 const rings=7,segments=7;
 for(let j=0;j<rings;j++)for(let k=0;k<segments;k++){
 let t=j/(rings-1),a=tau*k/segments;
 let s=Math.max(.005,Math.pow(1-t,.756)*(.89+.41*sin(pi*t*1.72)));
 pts.push(s*radius*cos(a),t*height,s*radius*sin(a));
 const c=new T.Color(heat?0xffffe2:0xffdf37).lerp(new T.Color(heat?0xffbe13:0xff3d09),t*.997);
 colors.push(c.r,c.g,c.b);
 if(j+1<rings){let a=j*segments+k,b=j*segments+(k+1)%segments;idx.push(a,b,a+segments,a+segments,b,b+segments)}
 }
 mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3));mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.setIndex(idx);
 const obj=new T.Mesh(mesh,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));obj.position.set(u,heat?.035:0,v);obj.frustumCulled=false;fire.add(obj);
 flames.push([obj,pts,offset,height,radius]);
}
for(let j=0;j<12;j++){
 let x=range(-.61,.62),z=range(-.691,.65),w=range(.15,.43),h=range(.91,2.19)*(1-.34*Math.abs(z)),a=r()*tau;
 fireTongue(x,z,w,h,a,false);fireTongue(x+.065,z+.185,w*.81,h*.68,a,true)
}
for(let j=0;j<39;j++){
 let s=range(.009,.032),p=block(fire,j%2?gold:hot,0,0,0,s,s*2.36,s,false);
 embers.push([p,r(),range(.48,1.23),range(-.713,.71),range(-.71,.71)])
}
const lensBase=path(live,-5.24,5.84,-2.386);
cyl(lensBase,0x45546b,0,-.346,0,.15,.279,.648,10,true);
const lampHead=path(lensBase);
cyl(lampHead,0x19263a,0,0,0,.411,.296,.883,12,true,pi/2);
cyl(lampHead,0x646779,0,0,.48,.46,.467,.155,16,true,pi/2);
cyl(lampHead,flour,0,0,.562,.397,.397,.028,16,false,pi/2);
const cone=path(lampHead,0,0,.582);
const spot=new T.SpotLight(0xffedb5,3.75,16,.224,.37,1);
spot.position.set(0,0,.59);lampHead.add(spot);
const aim=path(live);spot.target=aim;
const ray=new T.Mesh(new T.CylinderGeometry(1,.17,1,44,1,true),new T.ShaderMaterial({
 uniforms:{gain:{value:1}},vertexShader:'varying vec2 v; varying vec3 pos; void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:'varying vec2 v;varying vec3 pos;uniform float gain;void main(){float h=smoothstep(.03,.46,pos.y);float a=(.024+.11*pow(1.-v.y,2.))*h*gain;gl_FragColor=vec4(1.,.865,.55,a);}',
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
cone.add(ray);ray.rotation.x=pi/2;ray.renderOrder=4;
const spotGlow=glare(lampHead,0,0,.64,3.92,0xffda73,.88);
const spotPool=glow(live,0,.031,0,5.5,4.6,0xffdc87,.52);
const spotDisk=cyl(live,new T.MeshBasicMaterial({color:0xffedb7,transparent:true,opacity:.15,depthWrite:false,blending:T.AdditiveBlending}),0,.043,0,1,1,.005,40);
const lamps=[];
function streetlamp(x,z,rot,on=true) {
 const g=path(solid,x,0,z,rot);
 cyl(g,0x1b2537,0,.32,0,.159,.248,.649,8,true);
 cyl(g,0x232637,0,2.023,0,.079,.119,3.786,9,true);
 cyl(g,0x685346,0,3.684,0,.115,.115,.087);
 for(let i=0;i<6;i++)bar(g,0x202c3a,[.51*(1-cos(pi*.15*i)),3.88+.48*sin(pi*.15*i),0],[.51*(1-cos(pi*.15*(i+1))),3.88+.48*sin(pi*.15*(i+1)),0],.065);
 cyl(g,0x343448,.997,4.006,0,.173,.341,.192,12,true);
 cyl(g,on?hot:0x2a292c,.997,3.814,0,.243,.149,.346,8,true);
 cyl(g,dark,.997,3.621,0,.183,.131,.073);
 shadow(solid,x,z,1.23,1.23,.222);
 if(on){
 const a=path(live,x+cos(rot),3.765,z-sin(rot));
 const glow0=glare(a,0,0,0,4.46,0xff9f35,.89);
 const light=source(a,0xffa02a,0,-.28,0,2.6,7.7);
 const floor=glow(live,a.position.x,.032,a.position.z,6.38,6.38,0xffa22a,.54);
 lamps.push({glow0,light,floor})
 }
}
streetlamp(-4.83,4.72,.802);streetlamp(8.27,-4.326,-1.243);streetlamp(7.84,4.66,2.213,false);
source(live,0xff8a30,4.72,1.017,-4.64,1.34,4.72);
glow(live,5.18,.242,-4.969,7.61,3.19,0xf89220,.48);

// Quarantine checkpoint, scattered debris, poles and overhead wiring.
function barrier(x,z,a,y=0){
 const g=path(solid,x,y+.03,z,a);
 for(let i of [-1,1]){
 block(g,0x353544,.851*i,.293,0,.148,.561,.616);
 block(g,0x937750,.851*i,.432,0,.116,.847,.138);
 }
 block(g,dark,0,.647,0,2.574,.483,.15);
 for(let i=-3;i<=3;i++)block(g,i%2?0xe4ad47:0xfbc252,i*.347,.647,0,.165,.49,.164,true,0,0,-.415);
 block(g,0x4b4243,0,.387,0,2.63,.081,.192);
 for(let i of [-1,1]){
 cyl(g,gold,.873*i,.984,0,.074,.104,.18,8,true);
 glare(live,x+.873*i*cos(a),1.032+y,z-.873*i*sin(a),.679,0xff8826,.72)
 }
 shadow(g,0,0,4.163,1.995,.008)
}
barrier(-3.17,-2.36,-.16);barrier(.26,-3.69,.122);barrier(-7.661,2.16,-.21);
barrier(7.92,1.685,1.47);barrier(-1.28,7.63,.059);
function traffic(x,z,a){
 const g=path(solid,x,0,z,a);
 g.rotation.z=.074;
 cyl(g,0x373743,0,1.562,0,.066,.088,3.126);
 block(g,0x18202d,0,2.72,0,.544,1.42,.471);
 for(let j=0;j<3;j++){
 const y=3.123-j*.41;
 cyl(g,j===0?material(0xff4025,true):0x24212c,0,y,.251,.161,.161,.115,12,true,pi/2);
 block(g,0x151925,0,y+.151,.336,.395,.044,.241);
 }
 glare(live,x-.23,3.11,z+.32,1.56,0xff3020,.7)
}
traffic(1.81,-4.27,0);traffic(-7.89,3.41,.626);
function bollard(x,z,h=.018){
 block(solid,black,x,h+.031,z,.491,.063,.486,true);
 cyl(solid,0xbd5036,x,h+.343,z,.057,.206,.63,8,true);
 cyl(solid,0xffdd94,x,h+.409,z,.105,.132,.113,8)
}
for(const [x,z] of [[-1.865,-1.69],[-4.82,-2.377],[.765,-3.156],[6.68,1.915],[-3.4,6.53],[5.01,2.695]])bollard(x,z);
function crate(x,y,z,a){
 const g=path(solid,x,y,z,a);
 block(g,0x735233,0,.463,0,.913,.926,.924);
 for(let k=0;k<4;k++){
 let side=path(g,0,0,0,k*pi/2);
 for(let i of [-1,1])block(side,0xa27b54,0,.463+i*.399,.476,.955,.104,.081);
 block(side,0x91694b,0,.466,.481,.106,1.036,.067,true,0,0,.775)
 }
 for(let k=-1;k<=1;k++)block(g,0x976f48,0,.939,.297*k,.932,.067,.265)
}
crate(8.145,.192,-4.85,.052);crate(8.79,.19,-5.58,-.583);crate(8.296,1.137,-4.989,-.183);
crate(-6.34,4.93*.039,5.094,.265);
function barrel(x,z,h,red){
 const g=path(solid,x,h,z);
 cyl(g,red?0x964137:0x344656,0,.478,0,.364,.368,.94,12,true);
 for(let i of [.07,.327,.717,.929])cyl(g,0x252731,0,i,0,.383,.383,.05,12);
 cyl(g,0x6a584f,0,.957,0,.344,.344,.024,12);
 cyl(g,0x282731,.198,.977,.089,.056,.056,.039);
}
barrel(-8.04,-1.68,0,true);barrel(-7.34,-1.321,0,false);barrel(4.826,4.948,.18,false);barrel(5.28,5.54,.18,true);
for(let j=0;j<125;j++){
 const x=range(-12,13),z=range(-6.41,9.5),s=range(.043,.195);
 if(Math.abs(x)>4.22&&Math.abs(z)>4.22)continue;
 block(solid,pick([0x968876,0x625569,0x36303a,0x232834]),x,s*.3,z,s*1.336,s*.59,s*.8,s>.13,range(-.33,.33),r()*pi,0)
}
for(let j=0;j<52;j++){
 let [x,z]=pick([[-3.5,2],[4.61,.801],[-1.42,-.899],[4.5,-3.3]]);x+=range(-1.121,1.121);z+=range(-1.075,1.075);
 block(solid,pick([0xb4a284,0xafa596,0x81796a,0x926859]),x,.031,z,range(.098,.186),.018,range(.076,.193),false,.019,r()*pi,0)
}
function poles(x,z,y=5.1){
 cyl(solid,0x42343a,x,y/2,z,.088,.148,y,9,true);
 for(let j=0;j<2;j++){
 block(solid,0x574247,x,y-.297-j*.48,z,1.71,.123,.154);
 for(let k of [-.7,-.31,.31,.7])cyl(solid,0x384353,x+k,y-.171-j*.48,z,.062,.07,.217,7)
 }
}
poles(-10.291,-1.718);poles(-10.5,5.11);poles(.32,-4.82);poles(9.489,-4.31);
for(let k of [-.673,-.31,.317,.692]){
 cable(solid,0x141721,[k-10.291,4.99,-1.718],[k+.32,4.99,-4.82],.957+k*.25);
 cable(solid,0x141721,[k+.32,4.99,-4.82],[k+9.489,4.99,-4.31],.65+k*.154);
 cable(solid,0x141721,[k-10.291,4.512,-1.718],[k-10.5,4.512,5.11],.666-k*.29);
}
function fence(x,z,n,a){
 const g=path(solid,x,.157,z,a);
 for(let i=0;i<n;i++){
 let h=i%5?1.321:1.689;
 bar(g,black,[.244*i,0,0],[.244*i,h,0],i%5?.033:.076);
 cyl(g,0x2a3447,.244*i,h,0,.002,.091,.192,6);
 }
 for(let h of [.33,1.126])block(g,dark,.122*(n-1),h,0,.244*(n-1),.072,.062,false)
}
fence(4.76,6.105,27,0);fence(4.76,6.105,21,-pi/2);fence(-9.714,5.679,18,0);fence(-5.539,5.679,20,-pi/2);
// Fenced service yard visible below the crossing on tall screens.
for (let i=0;i<5;i++){
 block(solid,0x939093,5.58+1.31*i,.156,12.58,.056,.014,4.7,false);
 block(solid,0x766f68,6.23+1.31*i,.156,14.95,1.27,.014,.056,false);
}
auto(8.81,.172,12.53,1.414,0x536473);
crate(5.96,.156,7.44,.128);crate(6.96,.156,7.65,-.194);crate(6.32,1.12,7.495,.061);
barrel(5.83,8.52,.157,true);barrel(5.624,9.34,.157,false);
shadow(solid,6.27,8.03,4.337,4.939,.178);
barrier(5.891,11.947,1.426,.152);
wall(4.44,15.92,6);
streetlamp(5.13,15.07,.929,false);
glow(live,5.79,.179,14.17,5.3,5.71,0xff9637,.22);
barrier(-4.614,9.908,1.621,.158);
crate(-6.48,.152,8.41,.664);crate(-6.39,.152,9.67,-.116);
// Copper streaks on wet asphalt respond to light intensity.
const glints=[];
for(let [x,z,s,hue] of [[3.06,2.46,1.225,0xff8524],[-4.18,4.16,.871,0xffac41],[8.48,-3.386,.913,0xffae47]]){
 const g=path(live,x,.04,z,.492);
 const mats=new Array(4).fill(0).map((_,i)=>new T.MeshBasicMaterial({color:hue,transparent:true,opacity:.09+i*.051,depthWrite:false,blending:T.AdditiveBlending}));
 const group=path(g);
 for(let i=0;i<55;i++){
 let v=r();
 plane(group,pick(mats),range(-.69,.69)*(1-v*.635),.002,v*s*4.143,range(.06,.791)*(1-v*.564),range(.011,.09),-pi/2,0,range(-.139,.139))
 }
 glints.push([g,mats])
}

// Batch opaque static building components. Unique canvases remain separate.
function batch(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert();
 const bins=new Map(),todos=[];
 const tr=new T.Matrix4(),nrm=new T.Matrix3(),v=new V();
 root.traverse(o=>{
 if(!(o.isMesh||o.isLineSegments)||o.material.map||o.material.transparent||o.material.isShaderMaterial)return;
 const key=o.isLineSegments?'edge':o.material.isMeshBasicMaterial?'flat':'lit';
 let b=bins.get(key);
 if(!b){b={p:[],n:[],c:[],i:[]};bins.set(key,b)}
 const a=o.geometry.attributes,sz=a.position.count,start=b.p.length/3,ix=o.geometry.index;
 const col=o.material.color;
 tr.multiplyMatrices(inv,o.matrixWorld);nrm.getNormalMatrix(tr);
 for(let i=0;i<sz;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(tr);b.p.push(v.x,v.y,v.z);
 if(key==='lit'){v.fromBufferAttribute(a.normal,i).applyMatrix3(nrm).normalize();b.n.push(v.x,v.y,v.z)}
 if(key!=='edge')b.c.push(col.r,col.g,col.b)
 }
 if(key!=='edge'){for(let i=0;i<(ix?ix.count:sz);i++)b.i.push(start+(ix?ix.getX(i):i))}
 todos.push(o)
 });
 for(let o of todos)o.removeFromParent();
 for(let [key,b] of bins){
 const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
 if(b.n.length)a.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));if(b.c.length)a.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
 if(b.i.length)a.setIndex(b.i);
 if(key==='edge')root.add(new T.LineSegments(a,lineM));
 else {const m=new (key==='flat'?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:T.DoubleSide});
 if(key==='lit'){m.polygonOffset=true;m.polygonOffsetFactor=1;m.polygonOffsetUnits=1}
 root.add(new T.Mesh(a,m))}
 }
}
batch(solid);for(let [g] of glints){let m=g.children[0]; const bins=new Map();
 for(let o of m.children){let b=bins.get(o.material)||[];let v=new V();o.updateMatrix();
 for(let i of [0,2,1,2,3,1]){v.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrix);b.push(v.x,v.y,v.z)}bins.set(o.material,b)}
 m.clear();for(let [mat,xyz] of bins){let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(xyz,3));m.add(new T.Mesh(a,mat))}
}
function animateCity(t){
 const b=.9+.081*sin(t*12)+.059*sin(t*7.7)+.035*sin(t*21.73);
 fire.visible=lighting;footFire.visible=lighting;fl.intensity=lighting?4.22*b:0;fireBloom.material.opacity=.898*b;footFire.material.opacity=.7*b;
 if(lighting){
 for(let [m,source,a,h,rad] of flames){
 let p=m.geometry.attributes.position,time=t*6+a;
 const f=.84+.153*sin(time*1.117)+.1*sin(time*.574);
 for(let i=0;i<p.count;i++){
 let k=i*3,v=source[k+1]/h,wind=v*v*(.325+.211*sin(time*.521+v*1.821));
 p.setXYZ(i,source[k]+wind+.129*v*sin(time-v*5.1),v*f*h,source[k+2]+.105*v*cos(time-v*6));
 }p.needsUpdate=true
 }
 for(let [m,v,a] of smoke){
 let u=(v+t*.321)%1,s=.629+u*1.947;
 m.position.set(.03+u*1.56+.25*sin(t+a),.882+u*3.756,.046+.191*cos(t*.956+a));m.scale.set(s,s*.96,1);
 m.material.opacity=.62*Math.pow(1-u,.82)*lim(u*4.4,0,1);m.material.rotation=a+t*.341;
 m.material.color.setRGB(.13+.358*Math.pow(1-u,7),.132+.05*(1-u),.18+.056*u)
 }
 for(let [m,v,spd,x,z] of embers){
 const u=(v+t*spd*.689)%1;
 m.position.set(x+u*u*1.147+.062*sin(t*14.37),.29+u*3.65,z+u*.396*sin(t*spd*4));m.rotation.z=-u*.44+.26*sin(t*4+v*3);m.scale.setScalar(.038*(1-u)+.0023);m.scale.y*=2.02
 }
 }
 let c=cos(t*.538),s=sin(t*.536);
 aim.position.set(-2.268+3.536*s,.017,1.962+1.49*c-.84*s);
 lampHead.lookAt(aim.position);
 const len=lensBase.position.distanceTo(aim.position)-.565;
 ray.position.z=(len+1.971)*.5;ray.scale.set(2.07,len+1.971,2.07);
 spot.intensity=lighting?4.36:0;spotGlow.visible=ray.visible=spotPool.visible=spotDisk.visible=lighting;
 for(let o of [spotPool,spotDisk]){o.position.x=aim.position.x;o.position.z=aim.position.z;o.rotation.order='YXZ';o.rotation.y=Math.atan2(aim.position.x+5.24,aim.position.z+2.386)}
 spotDisk.scale.set(1.47+.217*c,.014,2.21+s*.32);
 for(let [j,{light,glow0,floor}] of lamps.entries()){
 const on=j===1&&t%7<.15?.36:1;
 light.intensity=lighting?on*2.42:0;glow0.visible=floor.visible=lighting;glow0.material.opacity=.82*on;
 }
 for(let [j,[g,mats]] of glints.entries()){
 g.visible=lighting;g.rotation.y=view[0];for(let k=0;k<mats.length;k++)mats[k].opacity=(j===0?b*1.256:.76)*(.068+k*.061);
 }
}
const view=[.508],lighting=true;
let stamp=-Infinity,lastW=0,lastH=0;
const mobile = navigator.maxTouchPoints>0;
const motionOff = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sheet=gpu.domElement;
sheet.addEventListener('webglcontextlost',()=>{failed=true});
return function renderTown(ctx,w,h,time){
 const now=performance.now();
 const changed=w!==lastW||h!==lastH;
 if(changed){
   const ratio=Math.min(mobile?1.12:1.55,(mobile?1100:1640)/w,1050/h,global.devicePixelRatio || 1);
   gpu.setSize(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio)),false);
   lastW=w;lastH=h;
 }
 if(changed||(!motionOff&&now-stamp>(mobile?65:39))){
   const t=motionOff?3.734:now/1000;
   view[0]=.508+.044*Math.sin(t*.182);
   animateCity(t);
   const aspect=w/h;
   const width=aspect<1?Math.max(14.9,aspect*23.27):27.7*Math.min(1.34,Math.max(.84,aspect/1.82));
   const spanY=width/aspect;
   camera.left=-width/2;camera.right=width/2;camera.top=spanY*.5;camera.bottom=-camera.top;
   const pitch=.557+.013*Math.sin(t*.26);
   const focus = aspect<1 ? 1.46 : 2.12;
   camera.position.set(.02+40*sin(view[0])*cos(pitch),focus+40*sin(pitch),-.41+40*cos(view[0])*cos(pitch));
   camera.lookAt(.02,focus,-.41);camera.updateProjectionMatrix();
   gpu.render(scene,camera);
   stamp=now;
 }
 ctx.drawImage(sheet,0,0,w,h);
 return true;
};
}
global.OldTown={
 render(ctx,w,h,time){
   if(failed||!global.THREE||global.SpineWebGL?.renderer?.isCanvasStage||
      global.ArtQuality?.level==='low'||global.ArtQuality?.current?.id==='low')return false;
   try {
     if (!town) town=buildCity();
     return town(ctx,w,h,time);
   } catch(e) {
     failed=true;
     console.warn('Using illustrated city map',e.message);
     return false;
   }
 }
};
})(window);
