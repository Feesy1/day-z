// Runtime glow, travelling filaments and glints. All paths are in the source
// drawing's coordinate system and use the exact same transform as the grip.
(function(global){
'use strict'
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max
const clamp=x=>Math.max(0,Math.min(1,x))
const step=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const bell=(v,c,w)=>Math.exp(-((v-c)**2)/(w*w))
const frac=x=>x-Math.floor(x)
const sprites=new Map(),paths=new Map()
const rims=new Map()
function softEdge(c,D,light){
 let r=rims.get(D.n)
 if(!r){
  r=document.createElement('canvas');r.width=536;r.height=162
  const b=r.getContext('2d')
  b.scale(536/1610,162/484); b.translate(-711,-121)
  b.globalCompositeOperation='lighter'
  for(let i=56;i>0;i--){
   const w=i*3.2
   stroke(b,D.rim,'#21e4ff',w,.065*Math.exp(-w/39)+.013*Math.exp(-w/102))
  }
  rims.set(D.n,r)
 }
 c.save();c.globalAlpha*=Math.min(.99,light);c.globalCompositeOperation='lighter';c.drawImage(r,711,121,1610,484);c.restore()
}
function sprite(rgb){
 let img=sprites.get(rgb)
 if(img)return img
 img=document.createElement('canvas');img.width=img.height=192
 const c=img.getContext('2d'),g=c.createRadialGradient(96,96,0,96,96,96)
 for(const [x,a] of [[0,1],[.09,.9],[.23,.7],[.42,.4],[.65,.147],[.83,.038],[1,0]])g.addColorStop(x,'rgba('+rgb+','+a+')')
 c.fillStyle=g;c.fillRect(0,0,192,192)
 sprites.set(rgb,img)
 return img
}
const aqua='0,225,249',blue='27,115,255',violet='160,53,255',ice='105,253,255',white='225,253,255'
function glow(c,x,y,rx,ry,rgb,alpha,rot=0){
 if(alpha<.001||rx<.1||ry<.1)return
 c.save();c.globalAlpha*=Math.min(1,alpha);c.globalCompositeOperation='lighter'
 c.translate(x,y);if(rot)c.rotate(rot);c.drawImage(sprite(rgb),-rx,-ry,2*rx,2*ry);c.restore()
}
function shape(s){
 let p=paths.get(s)
 if(!p){p=new Path2D(s);paths.set(s,p)}
 return p
}
function stroke(c,d,k,width,a=1){
 c.save();c.globalAlpha*=clamp(a);c.strokeStyle=k;c.lineWidth=width;c.lineCap='round';c.lineJoin='round'
 c.stroke(typeof d==='string'?shape(d):d);c.restore()
}
function fill(c,d,k,a=1){
 c.save();c.globalAlpha*=clamp(a);c.fillStyle=k;c.fill(typeof d==='string'?shape(d):d);c.restore()
}
function linear(c,x,y,x1,y1,stops){
 const g=c.createLinearGradient(x,y,x1,y1)
 for(const [s,k] of stops)g.addColorStop(s,k)
 return g
}
function star(c,x,y,r,k,alpha,angle=0,slender=.55){
 if(r<.1||alpha<.005)return
 glow(c,x,y,r*1.25,r*1.02,k,alpha*.67)
 c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha)
 c.scale(r,r*slender)
 fill(c,'M-1 0Q-.08 -.05 0 -1Q.075 -.05 1 0Q.08 .045 0 1Q-.08 .045 -1 0Z','#e7ffff')
 c.restore()
}
function sweep(c,clip,x,y,w,k,a,slope=-.47){
 if(a<.006)return
 c.save();c.clip(shape(clip));c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(a)
 c.translate(x,y);c.transform(1,0,slope,1,0,0)
 c.fillStyle=linear(c,-w,0,w,0,[[0,'rgba('+k+',0)'],[.32,'rgba('+k+',.24)'],[.43,'rgba('+k+',.76)'],[.52,'rgba(250,255,255,1)'],[.63,'rgba('+k+',.46)'],[1,'rgba('+k+',0)']])
 c.fillRect(-w,-500,2*w,1000);c.restore()
}
// Two ribbons take turns passing over each other. Each half-turn is drawn
// back to front so changing the phase never flips an entire ribbon at once.
function helix(c,D,s){
 const {x,y,end,amp,cycles}=D
 const phi=frac(s.phase)*TAU
 const k=cycles*TAU,L=end-x
 const breaks=[0,1]
 for(let j=-3;j<Math.ceil(cycles*2)+2;j++){
  const u=(Math.PI*.5+j*Math.PI+phi)/k
  if(u>0&&u<1)breaks.push(u)
 }
 breaks.sort((l,r)=>l-r)
 function thread(a,b,side){
  const front=cos((a+b)*.5*k-phi)*side>0
  const violet=side===1,part=new Path2D(),z=new Path2D(),spec=new Path2D(),bot=[]
  const n=Math.max(2,Math.ceil((b-a)*(s.small?30:74)))
  for(let j=0;j<=n;j++){
   const u=a+(b-a)*j/n
   const ang=u*k-phi,depth=cos(ang)*side
   const fit=step(0,.085,u)*(1-step(.90,1,u))
   const t=x+L*u
   const h=Math.max(.4,(11.5+depth*3.1)*( .065+.935*fit))
   const cy=y+sin(ang)*side*amp*fit*(1-s.impact*.24)
   if(j===0){
    part.moveTo(t,cy-h);z.moveTo(t,cy-h*.25);spec.moveTo(t,cy-h*.58)
   }else{
    part.lineTo(t,cy-h);z.lineTo(t,cy-h*.25);spec.lineTo(t,cy-h*.58)
   }
   bot.push([t,cy+h])
  }
  for(let j=n;j>=0;j--)part.lineTo(...bot[j])
  part.closePath()
  const grad=linear(c,x,y-amp*1.4,x,y+amp*1.4,violet?
   [[0,'#e381ff'],[.42,'#ba4ee7'],[.85,'#8426c5'],[1,'#651d9f']]:
   [[0,'#24fffa'],[.4,'#0edbdf'],[.8,'#00aaba'],[1,'#006889']])
  fill(c,part,grad,.96)
  c.save();c.clip(part)
  stroke(c,z,violet?'#632196':'#007282',7,.64)
  stroke(c,spec,violet?'#f7beff':'#bfffff',5.4,front?.83:.44)
  const p=x+s.stream*L-(violet?32:0)
  c.globalCompositeOperation='lighter'
  c.fillStyle=linear(c,p-260,0,p+110,0,[[0,'#ffffff00'],[.54,'#ffffff20'],[.72,'#e5ffffce'],[.81,'#ffffff4d'],[1,'#ffffff00']])
  c.fillRect(x,y-90,L,180);c.restore()
 }
 for(let i=1;i<breaks.length;i++){
  const a=breaks[i-1],b=breaks[i],side=cos((a+b)*.5*k-phi)>=0?1:-1
  thread(a,b,-side);thread(a,b,side)
 }
}
const lv5={
 n:5,x:852,y:368,end:1950,tip:2124,mid:1480,amp:36,cycles:1.55,
 core:'M850 368 Q895 313 944 313 L1780 313 L1926 312 L2104 367 L1926 422 L1792 426 L950 426 Q897 426 850 368Z',
 rim:'M846 368Q890 302 939 302L1930 298L2122 367L1926 439L947 439Q891 439 846 368Z',
 edge:'M891 324L968 301L1928 298L2119 367L1926 439L937 438L889 419L934 427L1922 422L2092 367L1923 313L950 315Z',
 gem:'M204 370L229 314L242 297L389 297L404 312L430 352L403 404L387 444L239 445L214 414Z',
 facet:'M204 371L254 314L375 316L430 351L388 395L251 417Z',
 guard:'M807 288Q854 151 982 184Q1036 194 1046 253Q1023 184 938 253L879 268Q952 165 1025 217Q906 159 849 274Z',
 gemX:314,gemY:369,dotX:678,dotY:368,gx:0,gy:0
}
const lv4={
 ...lv5,n:4,x:927,y:364,end:2120,tip:2130,mid:1538,amp:37,cycles:1.5,
 core:'M925 363Q976 311 1013 311H1926Q2067 311 2125 363Q2072 420 1929 420H1019Q965 420 925 363Z',
 rim:'M915 363Q967 298 1008 298H1930Q2080 298 2133 363Q2078 432 1928 432H1017Q961 432 915 363Z',
 edge:'M940 330L997 296H1921Q2073 296 2126 359Q2064 311 1925 311H1020ZM939 396L1000 433H1920Q2075 433 2126 367Q2064 420 1925 420H1020Z',
 gem:'M220 366L259 289H427L476 345L435 441H259Z',facet:'M222 368L281 304L417 306L474 344L425 393L267 418Z',
 gemX:346,gemY:365,dotX:746,dotY:366,gx:76,gy:-4
}
const lv3={...lv4,n:3,tip:2129}
const lv2={...lv4,n:2,tip:2138,x:962,y:363,mid:1558,
 rim:'M954 364L1014 294H1934Q2064 294 2140 363Q2067 434 1935 434H1015Z',
 edge:'M966 362L1014 294H1930Q2076 294 2136 363Q2074 435 1930 435H1015ZM983 363L1021 319H1920Q2056 319 2110 363Q2056 409 1920 409H1023Z'}
const lv1={...lv2,n:1,x:945,tip:2124,dotX:733,dotY:365,
 rim:'M946 364L999 295H1934Q2057 295 2120 364Q2057 432 1936 432H1000Z'}
const drawings=[null,lv1,lv2,lv3,lv4,lv5]
function core(c,D,s){
 const {x,y,end}=D
 c.save();c.clip(shape(D.core))
 const column=linear(c,0,y-57,0,y+57,[[0,'#96fcff'],[.16,'#e1ffff'],[.39,'#ffffff'],[.68,'#f8fffe'],[.88,'#ccf6ff'],[1,'#8de1f1']])
 c.fillStyle=column;c.fillRect(790,270,1370,200)
 if(D.n===5){
  const dx=frac(s.phase)*400
  for(let i=-1;i<4;i++){
   c.save();c.translate(x+i*400+dx,y)
   fill(c,'M0 -58H118L-124 60H-236Z','#0795ad',.14)
   fill(c,'M118 -58L298 -58L-11 60H-124Z','#6facfa',.095)
   fill(c,'M118 -57L138 -57L-110 58H-126Z','#ffffff',.94)
   c.restore()
  }
 }
 if(D.n>=4)helix(c,D,s)
 if(D.n===5){
  // Glass point catches the travelling light beyond the braid.
  const sh='M1710 374L1921 337L2097 366L1922 407Z'
  fill(c,sh,linear(c,0,336,0,409,[[0,'#78bccd'],[.16,'#e2ffff'],[.48,'#ffffff'],[.5,'#c5f9ff'],[.9,'#5caec1'],[1,'#2087a3']]))
  fill(c,'M1722 374L1922 337L1938 374Z','#ffffff',.75)
  fill(c,'M1938 374L2094 366L1922 407Z','#e5ffff',.7)
  stroke(c,'M1745 372L1921 338L2083 365','#50b7c8',2.4,.74)
  fill(c,'M1852 313L1920 313L2092 365L1936 336Z','#06465d',.94)
  fill(c,'M1856 423L1928 422L2090 368L1922 407Z','#08385d',.91)
 }
 c.restore()
}
function flareGuard(c,D,s){
 const {impact,charge,phase}=s
 const a=frac(phase+.055),g=bell(a,.49,.106)
 glow(c,D.dotX,D.dotY,74,74,aqua,.37+.56*g+.4*charge)
 star(c,D.dotX,D.dotY-1,15+23*g,white,.16+.52*g+.5*charge,.11,.84)
 if(D.n>=3){
  for(const sign of [-1,1]){
   c.save();c.translate(D.gx,sign<0?D.gy:729+D.gy);if(sign>0)c.scale(1,-1)
   const f=clamp((a-.365)*2.95),r=sin(f*Math.PI),v=1-f
   const u=v*v*v*836+3*v*v*f*907+3*v*f*f*1023+f*f*f*1045
   const h=v*v*v*270+3*v*v*f*163+3*v*f*f*172+f*f*f*241
   glow(c,922,224,205,105,aqua,.16+.4*charge+.18*impact,-.44)
   glow(c,u,h,107,81,ice,r*.56)
   star(c,u,h,32*r,ice,r*.9,.27,.68)
   c.restore()
  }
 }
 if(D.n===1)return
 const b=bell(a,.17,.098)
 glow(c,D.gemX,D.gemY,249,150,violet,.19+.28*b+.32*charge)
 sweep(c,D.gem,D.gemX-214+471*clamp(a/.4),D.gemY,72,'223,144,255',.83)
 fill(c,D.facet,'#efaaff',(.055+.16*charge+.13*b))
 star(c,D.gemX-34,D.gemY-48,43*b,'230,167,255',.88*b,.24,.71)
}
function blade(c,img,item,state){
 const D=drawings[state.level]||lv5
 const {x,y,tip,mid}=D
 const [sx,sy,sw,sh]=state.frame
 const {impact,charge,phase,stream}=state
 const k=(state.small?1.18:1)*(.5+state.level*.1)
 const q=D.n===1?2160/380:1, offY=D.n===1?365-27*q:0
 const ox=sx*q,oy=sy*q+offY
 c.save()
 c.scale(item.w/(sw*q),item.h/(sh*q));c.translate(-ox,-oy)
 const v=!!state.frame
 if(v){
  glow(c,mid,y,975,340,blue,.31*k+.24*charge+.36*impact)
  glow(c,mid,y,816,211,aqua,.48*k+.26*charge+.4*impact)
  glow(c,x+18,y,265,280,D.n===1?aqua:violet,(.12+.5*charge)*k)
  softEdge(c,D,(.63+charge*.2+impact*.2)*(.50+D.n*.10))
 }
 c.drawImage(img,ox,oy,sw*q,sh*q)
 if(v){
  if(D.n>=4)core(c,D,state)
  flareGuard(c,D,state)
  const t=frac(phase+.55)
  const cx=x+(tip-x)*t
  glow(c,cx,y-72,197,75,aqua,.38*sin(t*Math.PI))
  glow(c,cx+42,y+75,268,88,D.n===1?ice:violet,.34*sin(t*Math.PI))
  sweep(c,D.edge,cx,y,116,white,.68*sin(t*Math.PI),-.37)
  const peak=Math.max(impact,bell(stream,.96,.092)*.61)
  glow(c,tip-35,y,176+impact*89,146+impact*72,aqua,.3+.5*peak)
  glow(c,tip-6,y,104,96,blue,.24+.4*peak)
  if(D.n>1)star(c,tip-3,y,(10+75*peak)*(.45+.11*D.n),ice,.19+.60*peak,-.085,.76)
  if(impact>.01){
   glow(c,mid,y,852,163,white,impact*.32)
   glow(c,x,y,146,193,ice,impact*.68)
  }
  if(!state.small&&D.n>2){
   for(let j=0;j<(D.n-2)*3;j++){
    const u=frac(phase*.5+j*.618),w=sin(Math.PI*u)**2
    const xx=x+80+(tip-x-150)*u, yy=y+(j%2?1:-1)*(96+21*(j%3)+u*34+12*sin(phase*TAU+j))
    glow(c,xx,yy,23,11,j%3?ice:violet,.47*w)
    star(c,xx,yy,(6+7*(j%3))*w,j%3?ice:violet,w*.84,.01,.46)
   }
  }
 }
 c.restore()
}
function streak(c,s,lineAt,begin,end,tail){
 const p=s.p
 const from=max(begin,p-tail),to=min(end,p)
 if(to<=from)return
 const count=s.eco?14:22
 const list=[]
 for(let i=0;i<=count;i++){
  const q=from+(to-from)*i/count
  list.push({xy:lineAt(q),z:clamp((p-q)/tail)})
 }
 function at(r,k){
  const [a,b,x,y]=r.xy
  return [a+(x-a)*k,b+(y-b)*k]
 }
 function edge(dist,slope,extent,width){
  const pa=new Path2D()
  const pin=(j,flip)=>{
   const u=list[j],t=j/count
   const v=dist+u.z*slope+extent*Math.sin(t*Math.PI)*(flip?width:0)
   return at(u,v)
  }
  pa.moveTo(...pin(0,false))
  for(let i=1;i<=count;i++)pa.lineTo(...pin(i,false))
  for(let i=count;i>=0;i--)pa.lineTo(...pin(i,true))
  pa.closePath();return pa
 }
 c.save();c.globalCompositeOperation='lighter'
 const intensity=step(begin,begin+.089,p)*(1-step(end-.04,end+tail,p))*(.47+.106*s.level)
 if(intensity>.002){
  // Continuous nested crescents avoid bright seams between samples of a
  // fast stroke. The leading edge is calculated from the actual tip.
  const a=at(list[0],.92),b=at(list[count],.97)
  const mid=linear(c,...a,...b,[[0,'#1c54cc00'],[.37,'#454af1a0'],[.75,'#0084e7e8'],[1,'#299affdb']])
  const outer=linear(c,...a,...b,[[0,'#734ee106'],[.42,'#4e8cfdaa'],[.75,'#26cdffff'],[1,'#3efffff2']])
  for(let j=0;j<7;j++){
   const u=j/6
   const pa=new Path2D()
   for(let i=0;i<=count;i++){
    const r=list[i]
    const l=at(r,.996-.109*r.z)
    if(i===0)pa.moveTo(...l);else pa.lineTo(...l)
   }
   for(let i=count;i>=0;i--){
    const r=list[i]
    pa.lineTo(...at(r,.996-.109*r.z-(.88*(1-u)**1.62)*(.52+.48*Math.sin(Math.PI*i/count))*(1-r.z*.57)))
   }
   pa.closePath();fill(c,pa,u<.55?mid:outer,(.11+.11*u)*intensity)
  }
 }
 fill(c,edge(.994,-.099,1,-.052),'#80fbff',.91*intensity)
 fill(c,edge(.981,-.102,1,-.018),'#f8ffff',.97*intensity)
 if(s.level>=3)fill(c,edge(.892,-.19,1,-.035),'#647cff',.87*intensity)
 if(s.level>=4)fill(c,edge(.84,-.25,1,-.026),'#c44cfe',.83*intensity)
 if(s.level>=5)fill(c,edge(.62,-.09,1,-.013),'#3999d4',.43*intensity)
 if(s.level>=3)fill(c,edge(1.026,-.058,1,-.012),'#59e7ff',.64*intensity)
 c.restore()
}
function flecks(c,s,lineAt){
 if(s.age<-.034||s.age>.53)return
 for(let j=0;j<[0,0,3,6,9,14][s.level]/(s.eco?2:1);j++){
  const u=frac(j*.618+.07),v=frac(j*.371+.126)
  const q=s.hit-.042+u*.181
  const elapsed=s.age-(q-s.hit)/s.speed
  const life=.124+.19*v
  if(elapsed<0||elapsed>life)continue
  const row=lineAt(q)
  const alpha=(1-elapsed/life)**1.35*step(0,.012,elapsed)
  const angle=(j%3===0?-.63:0)+u*1.76-1.11
  const speed=202+580*v
  const x=row[2]+cos(angle)*elapsed*speed
  const y=row[3]+sin(angle)*elapsed*speed+412*elapsed**2
  const hue=j%4===0?violet:ice
  glow(c,x,y,55*alpha,21*alpha,hue,.7*alpha,angle)
  c.save();c.translate(x,y);c.rotate(angle)
  c.scale((.44+v*.65)*alpha,.5+v*.85)
  fill(c,'M-41 0L-2 -3.2L17 0L-4 3.2Z',j%4===0?'#e792ff':'#bcffff',alpha)
  c.restore()
 }
}
function state(skin){
 const {player={},time,level,id,small}=skin
 const p=player.meleeSwing?1-player.meleeSwing:0, style=player.meleeStyleIdx||0
 const speed=player.meleeSwingSpeed||3.25,hit=style===3&&p>.42?.56:.16
 const age=p?(p-hit)/speed:10,phase=time/1.30
 return {level,small,p,age,phase,hit,speed,style,frame:global.WeaponGallery.frame(id,level),
  impact:bell(age,.019,.042),charge:bell(age,-.057,.115),stream:frac(phase+.018),
  eco:small&&global.SaveManager?.state?.reducedEffects}
}
function draw(c,item,img,skin){
 if(skin?.id!=='lightsaber')return false
 const s=state(skin)
 if(!s.frame)return false
 blade(c,img,item,s)
 return true
}
function trail(c,M){
 if(!M.bladeLine||M.skin?.id!=='lightsaber')return
 const s=state(M.skin)
 const lineAt=q=>M.bladeLine(q,s.level===5?.394:.427)
 const tail=.185+s.level*.053
 if(s.style===2){
  // Thrust along the actual blade axis.
  const [x,y,tx,ty]=lineAt(s.p)
  const k=step(.065,.15,s.p)*(1-step(.20,.52,s.p))
  if(k<=0)return
  c.save();c.translate(tx,ty);c.rotate(Math.atan2(ty-y,tx-x))
  glow(c,-85,0,270,77,ice,k*.7)
  const len=Math.hypot(tx-x,ty-y)
  for(const sign of [-1,1]){
   const d=new Path2D()
   d.moveTo(-len,sign*22);d.quadraticCurveTo(-len*.34,sign*59,37,0)
   d.quadraticCurveTo(-len*.34,sign*42,-len,sign*22)
   fill(c,d,sign===1?'#e1ffff':'#8bdfff',k)
  }
  c.restore()
 }else if(s.style===3){
  streak(c,s,lineAt,.078,.44,.264)
  streak(c,s,lineAt,.44,.73,.279)
 }else if(s.style===1)streak(c,s,lineAt,.078,.51,tail)
 else streak(c,s,lineAt,.076,.366,tail)
 flecks(c,s,lineAt)
}
global.WeaponFX={draw,trail}
})(window)
