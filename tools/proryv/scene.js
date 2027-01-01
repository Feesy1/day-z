// The scene borrows v107's separate, original 2D actors and docks. No campaign or SDK is loaded.
(function(global){
'use strict';
const M=global.DayZMotion,TAU=Math.PI*2;
const {sin,cos,min,max,abs,round}=Math;
const clip=(x,l=0,h=1)=>max(l,min(h,x));
const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hand=matchMedia('(pointer:coarse)').matches;
const bank={},used=new Set();
const rack={};
// Use the original rig's anchors. Keep the support palm reachable as the drawn barrel grows.
const gallery=global.WeaponGallery;
const fitLength={pistol:1.04,deagle:1.25,ak47:1.16,uzi:1.46,spas12:1.09,crossbow:1.145,sniper:1.075,doublebarrel:1.117,minigun:1.065};
global.WeaponGallery={...gallery,mount(id,level){
 const pose=gallery.mount(id,level);
 if(!pose||!fitLength[id])return pose;
 const [width,x,y,sx,sy,mx,my]=pose;
 const k=fitLength[id],grip=id==='uzi'?.505:y;
 return [width*k,x,grip,x+(sx-x)/k,grip+(sy-y)/k,mx,my];
}};
global.GameData={getWeaponStats:(id,level=1)=>({magSize:DayForge.guns[id]?.mag||9,level})};
global.RoadScatter={prepare(){},draw(){}};
function image(id){
 used.add(id);
 return new Promise((ok,fail)=>{
   const a=new Image();
   a.onload=()=>ok(a);
   a.onerror=()=>fail(Error('Не удалось загрузить '+id));
   a.src=ART[id];
 });
}
const tasks=new Map(),catalog=Object.fromEntries(global.DayZCastLayout.models.map(x=>[x.id,x]));
const R=global.DayRoad,D=global.Breakthrough,F=global.DayForge;
let needed=new Set(),artTask=null;
// Assemble one-off atlases on a software surface. Rendering complex paths directly
// on a second accelerated canvas competes with the running fight on mobile GPUs.
function staging(width,height){
 const page=document.createElement('canvas');
 page.width=width;page.height=height;
 page.getContext('2d',{willReadFrequently:true});
 return page;
}
// Between packs, yield at tile boundaries so the GPU upload never has
// to wait for a whole rig to be rasterised in one foreground task.
function idleSlot(){
 return new Promise(resolve=>{
   if(global.requestIdleCallback)global.requestIdleCallback(resolve,{timeout:32});
   else setTimeout(resolve,4);
 });
}
async function bakeAhead(id,r,img){
 const list=r.tiles;
 let index=0,tex=null,start=0;
 const partial={...r,tiles:{*[Symbol.iterator](){
   do{yield list[index++];}while(index<list.length&&performance.now()-start<2.8);
 }}};
 const reuse=()=>{tex.getContext('2d').resetTransform();return tex;};
 while(index<list.length){
   if(!needed.has(id)){if(tex)tex.width=1;return null;}
   start=performance.now();
   tex=M.page(partial,img,tex?reuse:staging,1024);
   if(index<list.length)await idleSlot();
 }
 return tex;
}
function prepare(id,background=false){
 if(bank[id])return Promise.resolve();
 if(tasks.has(id))return tasks.get(id);
 const work=async()=>{
   const s=catalog[id];
   if(!s)throw Error('Unknown figure '+id);
   const img=await M.readArt(s,image);
   if(!needed.has(id))return;
   const rig=M.prepare(s);
   const tex=background&&hand?await bakeAhead(id,rig,img):M.page(rig,img,hand?staging:null,hand?1024:1440);
   if(!tex||!needed.has(id))return;
   bank[id]={s,tex,rig};
 };
 const job=work().finally(()=>tasks.delete(id));
 tasks.set(id,job);
 return job;
}
async function load(session){
 if(!artTask)artTask=(async()=>{
   for(const id of Object.keys(F.guns)){
     const gun=ZParts.badge(id,1);
     rack[id]={image:gun,level:1,aspect:gun.width/gun.height};
   }
   if(!await global.Alex2D.load())throw Error('Алекс недоступен');
 })();
 await Promise.all([artTask,ensure(session,true)]);
}
function desired(session){
 const i=session.info,following=R.location(i.wave+1);
 if(i.isBoss&&session.phase==='walk'&&session.last?.boss&&!session.farming){
   // During the handoff the fallen boss and the last escorts are still in view.
   const bodies=new Set(session.zombies.map(z=>z.id));
   // Do not decode both streets at once. The list is ordered by first
   // appearance. After the last body falls we have another 142 ticks
   // to load the remainder before control is returned to the player.
   const incoming=R.modelList(following,false).filter(id=>!bodies.has(id));
   return [bodies,new Set(incoming.slice(0,Math.max(0,10-bodies.size)))];
 }
 const active=R.modelList(i,session.farming);
 let next=R.modelList(following,false);
 if(i.isBoss){
   if(session.farming){
     // A retry from the sweep is immediate. Its next boss must be ready.
     active.push(...R.modelList(i,false));next=[];
   }else{
     // Load the sweep and the next street in the background. The active
     // fight has first choice of the ten resident atlases.
     const now=new Set(active),soon=new Set([...R.modelList(i,true),...next]);
     next=[...soon].filter(id=>!now.has(id)).slice(0,Math.max(0,10-now.size));
   }
 }
 return [new Set(active),new Set(next)];
}
async function ensure(session,initial=false){
 if(session.truck||!session.farming&&F.convoy(session.info.wave))await global.ConvoyPaint.prepare();
 const [active,after]=desired(session);
 needed=new Set([...active,...after]);
 for(const id of Object.keys(bank)){
   if(needed.has(id))continue;
   bank[id].tex.width=1;delete bank[id];
 }
 for(const id of active)await prepare(id);
 if(initial){
   for(const id of after)await prepare(id);
 }else{
   // Decode the next group between encounters instead of keeping all 31 atlases resident.
   for(const id of after){
     if(!needed.has(id)||bank[id])continue;
     await new Promise(resolve=>setTimeout(resolve,22));
     if(needed.has(id))await prepare(id,true);
   }
 }
}
function oval(c,x,y,rx,ry,col,angle=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill();
}
function poly(c,p,col,edge='',width=1){
 c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();
 c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}
function line(c,p,col,w){
 c.beginPath();for(let i=0;i<p.length;i++)c[i?'lineTo':'moveTo'](...p[i]);
 c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
// A soft light has the same falloff at every radius. Paint it once per color
// on a small software surface and reuse it for muzzle flashes and explosions.
const lights=new Map();
function gleam(c,x,y,r,color,strength=1){
 if(!(r>0))return;
 let light=lights.get(color);
 if(!light){
   const half=112;
   light=staging(half*2,half*2);
   const cx=light.getContext('2d');
   const grad=cx.createRadialGradient(half,half,0,half,half,half);
   grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
   cx.fillStyle=grad;cx.fillRect(0,0,half*2,half*2);
   if(lights.size>=12)lights.delete(lights.keys().next().value);
   lights.set(color,light);
 }
 const alpha=c.globalAlpha;
 c.globalAlpha=alpha*strength;
 c.drawImage(light,x-r,y-r,2*r,2*r);c.globalAlpha=alpha;
}
function shadow(c,x,y,h,sun,fall=0,air=0){
 const k=h/154,dx=clip((x-sun)/340,-1,1);
 c.save();c.translate(x,y);c.scale(k,k);
 if(air>0){
   const u=clip(air/98);
   c.translate(dx*25*u,0);c.globalAlpha*=1-.62*u;c.scale(1-.17*u,1+.29*u);
 }
 poly(c,[[-31,1],[32,0],[44+dx*62,19],[15+dx*98,31],[-34+dx*66,25]],'#0a092b6e');
 oval(c,dx*7,1,63+fall*13,8,'#0e0a299c');
 oval(c,0,1.5,49,4,'#0f0b20b5');
 c.restore();
}
function bollard(c,x,y,k){
 const ink='#150f29';
 c.save();c.translate(x,y);c.scale(k,k);
 oval(c,7,0,42,7,'#19132988');
 const g=c.createLinearGradient(-24,0,21,0);
 ['#ffb342','#dc7138','#6c4048','#37263f','#161830'].forEach((a,i)=>g.addColorStop([0,.17,.34,.7,1][i],a));
 poly(c,[[-34,-3],[-32,-11],[-20,-15],[-19,-39],[-26,-44],[-27,-52],[-22,-58],[24,-58],[28,-52],[27,-44],[19,-41],[19,-16],[33,-10],[34,-3],[25,2],[-26,2]],g,ink,3.8);
 oval(c,0,-55,25,6,'#db873e');oval(c,5,-55,19,4,'#624051');
 line(c,[[-26,-49],[-26,-53],[-19,-58],[-7,-59]],'#ffda72',3);
 line(c,[[-30,-9],[-21,-12],[-4,-13]],'#f89548',3);
 line(c,[[-24,-41],[-15,-39],[18,-40]],ink,3);
 c.restore();
}
function stamp(c,id,x,y,k=1){
 const img=PierKit.get(id),w=img.width*k*.5,h=img.height*k*.5;
 c.drawImage(img,x-w*.5,y-h,w,h);
}
function drawPlace(c,env,w,h,t,s,where,progress){
 const floor=env.groundY,cam=env.cameraX,pier=where.key==='pier',top=floor-(pier?44:49);
 env.biomeKey=where.key;
 const repeat=(period,start,fn)=>{
   let idx=Math.floor((cam-start-165)/period)+1;
   for(let x=start+idx*period-cam;x<w+165;x+=period)fn(x,idx++);
 };
 let sun=w*.47;
 if(pier){
   env.shore??={};
   env.shore.start=cam-progress*(4300-w*.31);
   const view=Estuary.paint(c,env,w,top+9,t);
   sun=view.sun;
   env.shore.waterSun=sun;
   if(progress>.69){
     const u=clip((progress-.69)/.265);
     const vessel={start:cam+2000,velocity:(1-u)*167,reply:true,tug:cam+w*.73+(1-u)*(w*.38+377)};
     FerryPass.water(c,env,vessel,view.horizon,top+11);
   }
 }else{
   env.shore=null;
   const k=clip((top+8)/520,.635,1.52);
   env.plate.tileW=k*1280;env.plate.drawY=top-520*k+10;
   env.player.facing=1;env.dayConfig.day=where.i+1;
   DrawnDistrict.draw(c,env,w,h,cam*.465,env.plate,env.run);
   sun=w*(.52+.22*sin(.001*cam));
 }
 c.save();c.translate(-cam,0);RoadWorld.draw(c,env,w,h,null,false);c.restore();
 if(pier||where.key==='docks'){
   repeat(708,40,(x,i)=>{
     if(i%3===2)stamp(c,'cleat',x,floor-30,.95);
     else bollard(c,x,floor-31,.77);
   });
   repeat(2124,1235,(x,i)=>{
     if(i%3===0)stamp(c,'lifering',x,floor-34,.85);
     if(i%3===1)stamp(c,'salvage',x,floor-33,.74);
     if(i%3===2)stamp(c,'pilings',x,floor-31,.73);
   });
   c.save();c.lineCap='round';
   for(let i=0;i<5;i++){
     const x=((w*.49+51*i+9*t-cam*.088)%(w+220)+(w+220))%(w+220)-40;
     const y=top*(.31-.018*i)+sin(i*4.32+t*.37)*4;
     const a=3.4+sin(i*2.7+t*2.32)*1.6;
     line(c,[[x-9,y-a*.6],[x-4,y-a],[x,y],[x+5,y-a],[x+9,y-a*.6]],'#35213f',2.2);
   }
   c.restore();
 }
 return sun;
}
function pierParallax(e,s){
 const n=s.info;
 if(n.zone.key!=='pier')return 0;
 const from=s.farming?.905:(n.step-1)*.2;
 if(e.leg!==s.round){
   e.leg=s.round;e.origin=s.p.x;
   if(e.current==null||n.step===1||e.current<from-.21)e.current=from;
   e.frame=s.tick;
 }
 // Far scenery follows the travelled distance. Chain kills must not teleport the skyline.
 const dt=clip(s.tick-e.frame,0,12);
 const d=clip((s.p.x-e.origin)/(424+208*s.groups.length),-.2,1);
 let want=s.farming?from+.035*d:n.isBoss?.848+.071*clip(d*2):from+.191*d;
 if(s.phase==='walk'&&!s.farming)want=n.step*.2;
 e.frame=s.tick;
 e.current+=clip(want-e.current,-.00089*dt,.00113*dt)*(1-Math.pow(.18,dt));
 return clip(e.current);
}
function drawMap(c,e,w,h,t,s){
 const n=s.info,walk=s.phase==='walk',age=s.tick-s.phaseAt;
 const rate=pierParallax(e,s);
 const next=walk&&s.last?.boss&&!s.farming?R.location(s.book.wave).zone:null;
 if(!next||age<44)return drawPlace(c,e,w,h,t,s,n.zone,rate);
 if(age>=159)return drawPlace(c,e,w,h,t,s,next,0);
 const u=clip((age-44)/115),split=(w+325)*(1-u)-165;
 c.save();c.beginPath();c.rect(-15,-15,split+16,h+30);c.clip();
 const a=drawPlace(c,e,w,h,t,s,n.zone,rate);c.restore();
 c.save();c.beginPath();c.rect(split-1,-15,w-split+19,h+30);c.clip();
 const b=drawPlace(c,e,w,h,t,s,next,0);c.restore();
 // A steel pier column passes behind Alex to hide the join without obscuring combat.
 const k=e.groundY-19;
 c.save();c.translate(split,0);
 poly(c,[[-66,-17],[71,-17],[26,h*.22],[17,k],[0,k],[-22,k],[-32,h*.19]],'#34283f','#161526',6);
 poly(c,[[-27,-12],[-7,-12],[-6,k],[-21,k]],'#66506a');
 line(c,[[-29,-16],[-19,k]],'#ffac60',5);
 for(let y=0;y<k;y+=54){
   line(c,[[-23,y],[20,y]],'#191228',4);
   oval(c,6,y+9,3,3,'#937371');
 }
 poly(c,[[-37,k-70],[33,k-70],[39,k-6],[-46,k-6]],'#17162a','#100c1e',3);
 for(let j=0;j<3;j++)poly(c,[[-34+j*23,k-68],[-22+j*23,k-68],[-28+j*23,k-10],[-40+j*23,k-10]],'#ffb136');
 c.restore();
 return a+(b-a)*u;
}
// One shaft between the supporting fingers, then the same red fletching
// just beyond the last point of a piercing shot. Units follow the arm rig.
function bolt(g,load){
  g.save();g.translate(...load.at);g.rotate(load.angle);
  g.globalAlpha*=load.alpha;g.lineCap='round';g.lineJoin='round';
  line(g,[[-66,0],[104,0]],'#180f23',14);
  line(g,[[-66,-1],[104,-1]],'#d59b57',6);
  line(g,[[-51,-3],[95,-3]],'#fff59c',2.4);
  poly(g,[[-67,0],[-81,-17],[-53,-16],[-26,0],[-53,16],[-81,16]],'#f33439','#1c1122',5);
  line(g,[[-71,0],[-37,0]],'#ffbd4b',4);
  poly(g,[[91,-15],[134,0],[91,15],[100,0]],'#6e9cae','#100a1d',5);
  poly(g,[[97,-12],[127,-1],[103,-1]],'#ebffff');
  g.restore();
}
function make(canvas,view=1){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:false});
 const env={shore:{start:0},cameraX:0,groundY:0,time:0,player:{},plate:{},dayConfig:{},run:{shot:-100,blast:-100,alarm:-100,trip:-100}};
 let p,baseX=0,swing=0,drift=0,guide=0,push=0,shoe=0,fx,particles,layers,W,H,ground,X,zoom,ratio,farScale,cam=0,clock=0,random,bump,flash,snip,floorSun=0,labels=[],textScale=1,hitGlow=0;
 const Z=global.AlexMotion.scale,cases=[];
 let shake=0,shockSpeed=0;
 let pivot=450,formation=0,march=-1,squeeze=0,reach=648,focusSpeed=0,prizeTop=0,layoutId=0;
 function frameGroup(s){
   const {def,traits,gun}=s.cfg;
   const chain=traits.ram||traits.fuse||traits.arc||traits.pierce;
   const spread=gun==='spas12'||gun==='crossbow';
   // Leave the next two bodies in view when a single hit can carry
   // into them. Only the distant part of the street is compressed.
   const target=s.boss?def.reach:max(def.reach,spread||chain?674:586);
   if(view){
     // A ranged windup can start outside a short gun's reach. Frame that lane
     // before the throw, then ease back when the last projectile is spent.
     // Start easing out one group before the protected shooter enters.
     // A short gun and a backward step otherwise leave him beyond the edge.
     let sight=s.coverAt===s.next?max(target,661):target;
     for(const z of s.zombies)if(!z.dead){
       const d=z.x-s.p.x-(z.remaining||0),form=z.def.form;
       if(z.attack&&!z.used)sight=max(sight,d+40);
       else if((form==='shot'||form==='spit'||form==='howl')&&d<754&&z.cool<40)
         sight=max(sight,min(d+35,596));
     }
     for(const h of s.hazards)if(!h.dead&&h.z&&!h.z.dead)sight=max(sight,h.z.x-s.p.x+35);
     if(march!==s.round){
       reach=sight;focusSpeed=0;
     }else{
       const goal=clip((sight-reach)*.14,-2.5,6);
       focusSpeed+=clip(goal-focusSpeed,-.62,.75);
       reach=max(min(reach,target),reach+focusSpeed);
     }
   }else reach=march===s.round?reach+clip(target-reach,-19,19):target;
   if(!view&&W>=950){formation=0;return;}
   if(s.info.wave===1&&s.next===1){
     // Start the following group at the same focal distance as the opening shot.
     if(view){reach=722;focusSpeed=0;}
     formation=0;pivot=999;march=s.round;return;
   }
   let first=Infinity,n=0;
   for(const z of s.zombies)if(!z.dead){
     first=min(first,z.x-s.p.x-(z.remaining||0));
     n++;
   }
   const focus=n?clip(first-6,169,665):pivot,weight=min(1,max(0,n-1)*.52);
   if(march!==s.round){
     march=s.round;pivot=focus;formation=weight;
   }else{
     // Ease shifts between targets. A flying body keeps its direction even if the lead enemy dies.
     if(pivot>670)pivot=focus;
     pivot+=clip((focus-pivot)*.31,-8,6);
     formation+=clip((weight-formation)*.135,-.034,.055);
   }
 }
 function resize(choice){
   if(Number.isInteger(choice)&&choice>=0&&choice<=2)view=choice;
   const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),aspect=w/h;
   ratio=Math.min(window.devicePixelRatio||1,Math.sqrt((hand?1400000:2500000)/(w*h)),2.5);
   const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
   if(canvas.width!==cw)canvas.width=cw;
   if(canvas.height!==ch)canvas.height=ch;
   // Optical field of view. Fit the short axis for room above tall attacks and
   // the narrow axis for both fighters. Each layer still draws at native resolution.
   const wide=aspect<1.6?clip(228+aspect*540,552,1085):aspect>2.42?Math.min(2240,aspect*443):1085;
   const compact=clip((420-h)/210);
   W=view?max(wide/(view===1?1.39:1.62),view===1?469:428,aspect*((view===1?337:307)+compact*40)):wide;
   H=W/aspect;
   prizeTop=min(.42*H,H*(h<290?78:h<400?96:132)/h);layoutId++;
   ground=H-clip(H*(aspect<1.1?.147:.121),view?43:47,126);
   baseX=view?W*(.216+clip((aspect-2.25)*.033,0,.043)):W*(aspect<1.15?.191:aspect<1.45?.20:aspect>2.4?.267:.234);
   zoom=view?1.025:clip((W-baseX)/819,aspect<1.22?1.035:.985,1.14);
   textScale=clip(W/w,.86,1.53);
   march=-1;project();
   env.groundY=ground;env.viewWidth=W;
 }
 let knee=169,lensStop=0,frontSlope=0,nearSlope=0,beyondSlope=0;
 function project(){
   if(view){
     const n=clip((W-430)/550);
     // Keep the gun and the trailing headband in frame when the player dodges.
     guide=baseX+clip(swing*(.28+.47*n),max(88-baseX,-baseX*.28),baseX*(.175+.16*n));
     squeeze=clip((1170-W)/565);
     knee=clip(97+.075*W,128,169);
     const pin=baseX*(1.096+.072*n);
     // Keep the frame of the actors moving with the first backward step.
     // The lens itself must not breathe as a consequence of that shift.
     X=max(80,guide+drift);
     const budget=W-max(guide-2,pin+.18*(guide-pin))-knee*zoom-clip(W*.092,61,83);
     const opener=pivot>900;
     const limit=opener?722:reach;
     lensStop=opener?limit:clip(pivot,knee,limit);
     const length=max(1,limit-knee);
     farScale=clip(budget/length,.11,zoom);
     const focus=opener?0:formation*squeeze*clip((740-W)/230,.3,1);
     frontSlope=farScale*(1-.29*focus);
     const reserve=budget-frontSlope*(lensStop-knee);
     beyondSlope=max(farScale,.79-.19*squeeze);
     nearSlope=lensStop<limit?min(beyondSlope,reserve/(limit-lensStop)):beyondSlope;
     return;
   }
   X=baseX+clip(swing,-baseX*.35,baseX*(W<840?.22:.47));
   farScale=clip((W-X-169*zoom-(W<855?53:9))/(W<855?479:538),.425,zoom);
   squeeze=clip((950-W)/320);
 }
 function reset(weapon='pistol'){
   p={x:0,vx:0,facing:1,animDir:1,activeWeaponId:weapon,shotIdleTimer:0,raise:0,reloadTotal:76/60,_moveBlend:0,kickPhase:0};
   fx=[];particles=[];cases.length=0;layers=new WeakMap();clock=0;bump=0;shockSpeed=shake=0;flash=0;snip=null;cam=0;
   pivot=450;formation=0;march=-1;random=112233;env.leg=null;env.current=null;swing=0;drift=0;push=0;shoe=0;hitGlow=0;labels=[];env.run={shot:-100,blast:-100,alarm:-100,trip:-100};
 }
 function rnd(){random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296;}
 function burst(x,y,n,col,power,what=0){
   if(low)n=Math.ceil(n*.36);
   for(let j=0;j<n&&particles.length<135;j++){
     const a=rnd()*TAU,r=(.32+rnd()*.8)*power;
     particles.push({x,y,vx:cos(a)*r+.16*power,vy:sin(a)*r-.34*power,t:0,life:.17+rnd()*.27,col,width:1.55+rnd()*2.9,what});
   }
 }
 function label(key,amount,x,y,col,units=''){
   if(low||!amount)return;
   let old=labels.find(a=>a.key===key&&clock-a.time<.19);
   if(old){old.n+=amount;return;}
   if(labels.length>=5)labels.shift();
   labels.push({key,n:amount,x,y,time:clock,col,units});
 }
 function spark(kind,fields,life=.4){
   if(fx.length>33)fx.shift();
   fx.push({kind,...fields,t:clock,life});
 }
 // Point both arms and the muzzle along one line. The selected socket is
 // also the one used for impact sparks, even when the target dies that tick.
 function chest(z){
   const h=z.def.height*(1+.038*z.depth)*clip(zoom,.9,1.08)*actorDepth(z);
   const gap=clip((230-(z.x-cam))/137);
   const low=z.def.form==='dog';
   // At contact the target nearest the muzzle is the upper jaw on
   // a hound, or the abdomen and raised knee of a descending attacker.
   const base=low?.63+.087*gap:z.def.boss?.575:.645;
   const high=low?0:clip((layers.get(z)?.hop||0)/71)*(.108+0.111*gap);
   return dy(z)-h*(base-high);
 }
 function sightLine(s,shot){
   const v=s.p;
   let target=shot?.z,d=Infinity,leap=null,soon=null,near=Infinity;
   // Look through the delay to the next trigger. A hound moving past
   // another body can become the closest target in only a few frames.
   const wait=min(9,max(v.reload||0,v.echo||v.shot||0));
   if(!target&&s.cfg.def.scope)target=D.sight(s);
   if(!target)for(const z of s.zombies){
     if(z.dead||z.rise>13||z.enter>19)continue;
     const dist=z.x-v.x;
     if(dist<near){soon=z;near=dist;}
     if(z.rise>(z.hatch?0:10)+wait||z.enter>wait)continue;
     let projected=dist;
     if(z.pass&&!z.pass.dead){
       const friend=z.pass,advance=(z.closing||0)-(friend.closing||0);
       const after=advance>0?(z.x-friend.x)/advance:0;
       const gated=!friend.commit&&!friend.attack&&friend.x-v.x-after*(v.vx+(friend.closing||0))>206+s.cfg.def.reach*.23;
       projected-=max(0,advance)*max(gated?7:0,wait)/60;
     }
     if(projected>=d)continue;
     if(z.skill==='vault'&&!z.used&&(D.above(z,v.gun)||z.attack<z.strike*.65&&z.air>.46)){leap=z;continue;}
     d=projected;target=z;
   }
   if(leap){
     const ranged=target&&['howl','spit','shot'].includes(target.def.form);
     const behind=ranged?min(562,s.cfg.def.reach)+45:461;
     if(!target||d>behind&&!target.commit||wait>8||leap.attack>.83*leap.strike&&leap.air<.81)target=leap;
   }
   if(!target)target=soon;
   const ready=!!target||clock-env.run.shot<.27||v.reload>0;
   p.raise=clip((p.raise||0)+(ready?.083:-.045));
   // The base pose uses the first 0.2 s for the lift and the next 0.68 s
   // for barrel tracking. Give the lift a real share of the transition.
   p.shotIdleTimer=.2*clip(p.raise/.63)+.8*clip((p.raise-.63)/.37);
   const shoulder=104*clip(zoom,.93,1.09);
   const pitch=target?Math.atan2(chest(target)+shoulder,max(79,pos(target)-X-20)):0;
   const want=clip(pitch,-.431,.455);
   const last=p._lowAim?.angle||0;
   const angle=last+clip((want-last)*(shot?0.69:.32),-(shot?.124:.078),shot?.124:.078);
   p._lowAim={angle,id:v.gun,dir:1};
   if(v.gun==='spas12'&&!v.reload){
     if(shot&&!shot.again)p.slideAt=clock;
     p.pumpCycleAnim=clip((clock-(p.slideAt??-1))/.46);
   }else{p.slideAt=null;p.pumpCycleAnim=0;}
   if(v.gun==='sniper'&&!v.reload){
     if(shot&&!shot.again)p.boltAt=clock;
     p.boltCycleAnim=clip((clock-(p.boltAt??-1))/.53);
   }else{p.boltAt=null;p.boltCycleAnim=0;}
 }
 function update(s){
   clock=s.tick/60;
   const v=s.p;
   cam=v.x;
   const stride=v.vx;
   if(v.swing&&p.frontKick?.at!==v.swing.tick/60){
      p.frontKick={at:v.swing.tick/60,x0:v.swing.x,dir:1,low:v.swing.low,high:v.swing.catchable};
    }
    if(!v.swing)p.frontKick=null;
    p.x=v.x;p.vx=stride;p.animDir=p.vx<-7?-1:1;
    p.dashTimer=v.cut&&stride<-43&&!v.back&&s.tick-v.cut.tick<13?1:0;
   p.activeWeaponId=v.gun;p.reloadTotal=s.cfg.reload/60;
   const delta=low?.44:1;
   push+=(clip(stride*.39,-89,108)-push)*.075;
   swing+=(push*delta-swing)*.13;
   const pull=v.back?min(0,stride):min(0,stride+105);
   const shift=drift*.94+pull*delta*.54/60;
   drift=clip(stride<-24?min(drift,shift):shift,-min(baseX*.19,26),0);
   if(v.hooked&&stride>95&&s.tick%3===0)burst(v.x-24,-4,4,'#ffb96a',98,3);
   shoe+=abs(stride)/60;
   if(shoe>71){shoe%=71;burst(v.x-(stride>0?24:-11),0,3,'#d99776',47,3);}
   frameGroup(s);project();
   for(const z of s.zombies)poseState(z,s.tick);
   if(s.chase)poseState(s.chase.z,s.tick);
   sightLine(s,s.events.find(e=>e.type==='shot'));
   p._moveBlend+=(clip(abs(p.vx)/92)-p._moveBlend)*.13;
   const lean=p._leanBlend??1;
   p._leanBlend=lean+((p.vx<-26?-1:p.vx>26?1:lean)-lean)*.18;
   p.reloading=v.reload>0;p.reloadTimer=v.reload/60;
   p.shotKickAnim=max(0,(p.shotKickAnim||0)-1/12);
   p.muzzleFlash=max(0,(p.muzzleFlash||0)-1/60);
   if(p.struck&&clock-p.struck.t>.45)p.struck=null;
   p.downPose=s.phase==='fall'&&!v.hp?clip((s.tick-s.phaseAt)/28):0;
   flash*=.86;bump=0;hitGlow*=.86;
   for(const e of s.events){
     const z=e.z;
     if(e.type==='grate'){
       spark('grate',{x:z.x,open:z.toss,wait:z.patrol==='drum'?.64:0},z.patrol==='drum'?2.46:1.82);
       burst(z.x,9,10,'#ffc067',128);
     }else if(e.type==='lift'){
       spark('lid',{h:e.h},(e.h.span+39)/60);
     }else if(e.type==='land'){
       burst(z.x,4,13,'#c78c66',150,3);
     }else if(e.type==='shot'){
       env.run.shot=clock;env.run.shotX=v.x;
       const broad=e.gun==='spas12'||e.gun==='doublebarrel';
       p.shotKickAnim=1;p.muzzleFlash=.07;p.kickPhase++;
       const hits=e.victims.map(a=>{
         const at=a.x-9,y=chest(a)+(rnd()-.5)*8;
         burst(at,y,broad?8:4,a.plate?'#92e2ff':e.again?'#59ffec':'#ffb342',broad?164:128);
         if(!a.plate)burst(at+3,y+1,broad?6:3,'#bd4148',80,1);
         return [at,y];
       });
       snip={hits,broad,unload:e.gun==='doublebarrel'&&v.round>=2,breach:e.breach,press:e.press,echo:e.again,t:clock,gun:e.gun,counter:e.counter,precise:e.precise};
       if(e.press){
         p.bashAt=clock;bump=max(bump,2.38);p.shotKickAnim=1.18;
         spark('press',{x:hits[0][0],y:hits[0][1]},.18);
       }
       if(e.precise&&!e.counter){
         spark('precision',{x:hits[0][0],y:hits[0][1]},.18);
         burst(hits[0][0],hits[0][1],5,'#fff78b',199);bump=max(1.48,bump);
       }
       snip.sequence=s.shots;
       bump=max(e.breach?2.86:e.gun==='sniper'?2.29:broad?2.45:e.gun==='pistol'?.87:e.gun==='deagle'?1.64:.61,bump);
     }else if(e.type==='cut'){
       burst(v.x-21,0,6,'#dd9b69',106,3);
     }else if(e.type==='slip'){
       if(!low)spark('whiff',{x:z.x-(z.id==='raider'?114:z.def.form==='dog'?85:74),y:dy(z)-(z.def.form==='dog'?43:77)},.17);
       burst(v.x+18,-1,5,'#ffb968',118,3);
     }else if(e.type==='readied'){
       spark('slip',{x:v.x,dir:e.side},.37);
     }else if(e.type==='counter'){
       const points=e.victims.map(a=>[a.x-8,dy(a)-a.def.height*.60*zoom*actorDepth(a)]);
       spark('counter',{points},.31);
       for(const [x,y] of points)burst(x,y,low?5:12,'#ffec81',286);
       bump=max(3.12,bump);p.shotKickAnim=1.13;
     }else if(e.type==='through'){
       // Exit wound and entry point are separate; an automatic weapon
       // should not leave a continuous beam across the next two faces.
       const rapid=v.gun==='uzi'||v.gun==='ak47'||v.gun==='minigun';
       spark('ray',{from:e.a.x,h:chest(e.a),x:z.x-9,y:chest(z),rapid},rapid?.044:.077);
     }else if(e.type==='down'){
       burst(z.x,dy(z)-z.def.height*.56,6,e.kind==='ram'?'#ffcd58':'#d64449',162,1);
       if(z.def.boss){bump=6;hitGlow=1;burst(z.x,-105,25,'#ffbf6a',251);}
     }else if(e.type==='touchdown'){
       const large=z.def.height>=180,big=large||z.ramPower||z.loft>10;
       const side=z.trip&&!z.ramPower?-1:1;
       burst(z.x+side*22,floorAt(z),big?8:4,'#db9862',big?153:98,3);
       if(big)burst(z.x-side*22,floorAt(z),4,'#e1ba7d',93,3);
       if(large)bump=max(bump,z.def.boss?2.8:1.55);
     }else if(e.type==='fuel'){
       spark('blast',{x:e.x,y:-28,r:e.range,spin:rnd()*.75,thrown:false},.55);
       env.run.blast=clock;env.run.blastX=e.x;
       for(let j=0;j<3;j++)burst(e.x+j*32-32,-27,8,'#ffb447',264+43*j);
       for(let j=0;j<6;j++)burst(e.x,-49,2,j%2?'#5e3032':'#df4933',214,2);
       bump=max(e.miss?3.5:5.2,bump);
     }else if(e.type==='boot'){
       const x=v.x+(e.low?69:75),y=v.swing?.catchable?-90:e.low?-47:-71;
       spark('boot',{x,y,low:e.low},.223);
       burst(x,y,low?5:12,e.plate?'#89ffff':'#ffd051',221);
       burst(x,-5,5,'#ffb068',112,3);
       bump=max(3.41,bump);
     }else if(e.type==='ram'){
       spark('ram',{x:z.x,y:dy(z)-85});
       burst(z.x,dy(z)-77,14,'#5ffada',230);
       bump=max(3.1,bump);
     }else if(e.type==='blast'){
       env.run.blast=clock;env.run.blastX=z.x;
       const victims=e.fromGun?e.victims.map(a=>[a.x,dy(a)-a.def.height*.49]):null;
       // The Detonator acts on one or two particular neighbours. Show
       // those impacts. Reserve the wide shock wave for volatile enemies
       // and oil drums, whose damage really covers a whole stretch of road.
       if(victims){
         spark('primer',{x:z.x,y:dy(z)-64,spin:rnd()*.75,victims},.315);
         burst(z.x,dy(z)-63,8,'#ffb657',196);
         bump=max(1.84,bump);
       }else{
         spark('blast',{x:z.x,y:dy(z)-57,r:e.range,spin:rnd()*.75},.52);
         burst(z.x,dy(z)-50,16,'#ffae43',301);
         bump=max(3.5,bump);
       }
     }else if(e.type==='shard'){
       const y=dy(z)-z.def.height*.49;
       spark(e.focused?'crack':'shard',{x:z.x,y},e.focused?.34:.53);
       burst(z.x,y,e.focused?7:16,'#a2f6ff',e.focused?147:246);
     }else if(e.type==='coil'){
       spark('ring',{x:z.x,y:dy(z)-100,c:'#e0a1ff'},.31);
       spark('coil',{x:z.x,y:dy(z)-113},.38);
       burst(z.x,dy(z)-123,12,'#fc96ff',260);
       bump=max(3.2,bump);
     }else if(e.type==='beacon'){
       burst(e.x,-38,11,'#64ffd1',180,4);
       spark('pickup',{x:e.x},.36);
     }else if(e.type==='pulse'){
       spark('pulse',{x:e.x,points:e.nodes.map(a=>[a.x,dy(a)-.54*a.def.height*zoom*actorDepth(a)])},.31);
       for(const a of e.nodes)burst(a.x,-83,5,'#70ffee',165);
     }else if(e.type==='arc'){
       spark('arc',{points:e.nodes.map(a=>[a.x,dy(a)-.56*a.def.height*zoom*actorDepth(a)])},.24);
       for(const a of e.nodes)burst(a.x,-83,5,'#81e8ff',181);
     }else if(e.type==='leech'){
       label('leech',e.amount,z.x+18,-z.def.height-11,'#eb9cff','+');
       burst(z.x,-88,7,'#eb9cff',117,4);
     }else if(e.type==='heal'){
       label('hero',e.amount,v.x,-168,'#85ffc9','+');burst(v.x,-77,4,'#71e6a2',98,4);
     }else if(e.type==='block'){
       burst(z.x-40,dy(z)-79,7,'#8de6ff',193);
     }else if(e.type==='clang'){
       burst(e.x,2,7,'#ffc980',124,3);
     }else if(e.type==='rebound'){
       spark('boot',{x:e.x-15,y:-44,low:true},.203);
       burst(e.x-16,-46,9,'#73f7ff',252);bump=max(3.21,bump);
     }else if(e.type==='clash'){
       const a=fx.find(k=>k.kind==='metal'&&k.d===s.disc);
       if(a){a.flung=clock;a.exit=e.x;a.high=-99;a.life=clock-a.t+.73;}
       spark('ring',{x:e.x,y:-93,c:'#8adfff'},.27);
       burst(e.x,-94,19,'#9bffff',289);bump=max(4.46,bump);
     }else if(e.type==='break'){
       detach(z,e.disc);
       spark('ring',{x:z.x-24,y:dy(z)-91,c:'#8adfff'},.41);
       burst(z.x-30,dy(z)-88,17,'#a1f0ff',265);bump=max(3.6,bump);
     }else if(e.type==='slam'&&e.zone.type==='vault'){
       if(!e.miss){
         const y=-86;burst(z.x-68,y,5,'#ffb972',105);
         bump=max(1.63,bump);
       }
     }else if(e.type==='snag'){
       const x=e.miss?e.zone.at:p.x+24;
       burst(x,e.miss?-7:-65,10,'#ffc471',146,3);
       if(e.drag)bump=max(3.2,bump);
     }else if(e.type==='slam'&&z.id==='tank'&&z.skill==='slam'){
       const x=z.x-.51*z.def.height,y=floorAt(z);
       spark('deck',{x,y,lo:e.zone.lo,hi:e.zone.hi,miss:e.miss},.385);
       for(const dx of [-28,22])burst(x+dx,y-4,9,'#ffc075',203,3);
       bump=max(e.miss?3.5:5.72,bump);
     }else if(e.type==='slam'){
       spark('slam',{x:(e.zone.lo+e.zone.hi)*.5,y:0,miss:e.miss});
       for(let i=0;i<4;i++)burst(z.x-89-68*i,2,7,'#ffba52',215,3);
       bump=max(e.miss?2.4:5.1,bump);
     }else if(e.type==='howl'||e.type==='rage'){
       spark('ring',{x:z.x,y:dy(z)-113,c:'#ff8361'},.56);
     }else if(e.type==='emerge'){
       burst(z.x,-3,14,'#c87a54',179,3);
     }else if(e.type==='chase'){
       spark('grate',{x:z.x,wait:-.23,offset:dy(z)},1.4);
       burst(z.x,dy(z),7,'#efaa64',118,3);
     }else if(e.type==='loot'){
       const color=F.rarities[e.item.rare].col;
       if(e.kind==='boss'&&!low){
         const start=s.boss?clip(pos(s.boss)/W,.38,.76):.6;
         spark('prize',{start,col:color,model:e.item.model,rare:e.item.rare},1.34);
       }else if(!e.skip&&!s.chase&&!s.truck)spark('loot',{x:e.x+122,col:color,field:s.phase==='battle'},low?.46:.83);
       if(!s.chase&&!s.truck)burst(e.x+85,-51,9,color,143);
     }else if(e.type==='wound'){
       // 'side' is the direction of the incoming blow, not the velocity
       // of the player after it. The rear heel catches the weight.
       p.struck={t:clock,side:1,heavy:e.heavy,strength:e.heavy?1.13:.64,slide:e.heavy?.74:.39};
       bump=max(bump,4.2);flash=1;
       burst(p.x,-102,11,'#e9503e',141,1);
       label('damage',e.damage,v.x-12,-165,'#ff916a','−');
     }else if(e.type==='impact'){
       if(e.h.type==='slab'){
         bump=max(e.miss?3.2:5.1,bump);
         const at=e.h.to;
         spark('deck',{x:at,y:0,lo:e.h.low,hi:e.h.high,miss:e.miss},.39);
         burst(at,-18,12,'#ffc375',243,3);
         for(let j=-1;j<2;j++)burst(at+j*28,-11,6,j?'#8b7e82':'#dfbc81',215,2);
       }
       if(e.h.type==='lid'){
         bump=max(bump,1.64);
         burst(e.h.to,-2,7,'#fff09a',112,3);
       }
       burst((e.h.low+e.h.high)*.5,-8,9,e.h.type==='spit'||e.h.type==='acid'?'#bbff62':'#ff9b4e',144);
     }else if(e.type==='level'){
       burst(v.x,-74,20,'#ffcf53',178,4);
     }
   }
   AlexMotion.advance(p,p.vx/60,1/60,{time:clock,zombies:s.zombies});
   // Give a hit a direction and a short recovery. Repeated bullets
   // share the impulse instead of inverting the whole view each frame.
   if(!low){
     shockSpeed=.64*shockSpeed-.253*shake;
     if(bump>0)shockSpeed+=(s.p.hit===19?1:-1)*bump*.49;
     shake=clip(shake+shockSpeed,-4.2,4.2);
   }
   animate();
 }
 function animate(){
   for(let i=particles.length-1;i>=0;i--){
     const f=particles[i];f.x+=f.vx/60;f.y+=f.vy/60;f.vy+=329/60;f.t+=1/60;
     if(f.t>=f.life)particles.splice(i,1);
   }
   if(fx.length)fx=fx.filter(f=>clock-f.t<f.life);
   if(labels.length)labels=labels.filter(f=>clock-f.time<.69);
 }
 function rowDepth(z){
   if(!z.scatter)return z.depth;
   const u=clip(z.fall/(z.fallLength*.72));
   return z.depth+(z.fallRow-z.depth)*u*u*(3-2*u);
 }
 const floorAt=z=>rowDepth(z)*(13+5*squeeze)+1-(z.enter?Math.pow(z.enter/z.span,1.5)*35:0)-(1-actorDepth(z))*91;
 // Keep melee reach in actor units. Compress the far part of the pier on narrow screens.
 const dy=z=>{
   const a=layers.get(z),drop=z.fall/(a?.vault?20:14);
   return floorAt(z)-(a?.hop||0)*clip(1-drop*drop);
 };
 function sx(world){
   const d=world-cam;
   if(d<0)return X+d*min(zoom,max(.15,((view?guide:X)-44)/178));
    if(view){
      const first=min(d,knee)*zoom;
      if(d<=knee)return X+first;
      const limit=pivot>900?722:reach;
      return X+first+(min(d,lensStop)-knee)*frontSlope+
        max(0,min(d,limit)-lensStop)*nearSlope+max(0,d-limit)*beyondSlope;
    }
    const gap=max(0,d-169);
   if(!squeeze||!gap||pivot>900)return X+min(169,d)*zoom+gap*farScale;
   // Compress empty pavement on portrait screens. Leave real breathing space inside a pack.
   const stop=min(pivot,reach),before=min(gap,stop-169),pack=gap-before;
   const a=min(farScale,(W-X-169*zoom-42)/(reach-169))*(1-.31*squeeze*formation);
   const b=farScale+squeeze*max(0,.82-farScale);
   // Even the longest first shot has room for a head and torso on the right edge.
   const spare=max(0,W-X-169*zoom-42-a*(stop-169));
   const groupScale=stop<reach?min(b,spare/(reach-stop)):b;
   return X+169*zoom+before*a+min(pack,reach-stop)*groupScale+max(0,d-reach)*b;
 }
 function grate(f){
   const age=clock-f.t-(f.wait||0),x=sx(f.x),y=ground+(f.offset??13);
   if(x<-136||x>W+140)return;
   const lift=clip((age-.05)/.21)*clip((1.45-age)/.23);
   c.save();c.translate(x,y);
   c.globalAlpha=clip((1.79-age)/.25);
   oval(c,4,0,85,16,'#0e071ea8');
   oval(c,0,-2,72,16,'#19152e');
   oval(c,0,-3,64,12,'#08081c');
   c.lineWidth=3.5;c.strokeStyle='#7d6a80';c.beginPath();c.ellipse(0,-3,68,13,0,0,TAU);c.stroke();
   if(!f.open){
     c.save();c.translate(36*lift,-lift*37);
   c.rotate(lift*.28);
   c.scale(1,1+lift*1.35);
   oval(c,1,1,64,12,'#111127');
   oval(c,0,-3,63,12,'#69576c');
   oval(c,0,-5,59,9,'#3f364c');
   for(let j=-4;j<=4;j++){
     const w=6.9-.3*Math.abs(j);
     line(c,[[j*11-6,-4-w],[j*11+4,-4+w]],'#1b182b',5.2);
   }
   line(c,[[-45,-11],[-20,-14],[17,-14]],'#e99955',2.4);c.restore();
   }
   if(age<.51){
     const u=clip(age/.15),a=clip((.52-age)/.11);
     c.globalAlpha=a;oval(c,0,-3,77,18,'#ffb34529');
     c.strokeStyle='#ffc361';c.lineWidth=3;c.beginPath();c.ellipse(0,-3,70+7*u,14+4*u,0,0,TAU);c.stroke();
     for(let j of [-1,1])line(c,[[j*84,-1],[j*98,-6],[j*87,-11]],'#ffd284',4);
   }
   c.restore();
 }
 // The graphic and the road warning share world endpoints. A thrown lid
 // crosses behind the silhouettes and comes to rest on the near lip.
 function flyingCover(f,s,post){
   const h=f.h;
   const frames=(clock-f.t)*60+post;
   const a=clip((frames-2)/(h.span-2)),out=max(0,frames-h.span);
   const up=4*a*(1-a),b=clip(out/14),c2=clip((out-14)/8);
   const dx=(b*(1.46-.46*b)*48+c2*15);
   const x=sx(h.from+(h.to-h.from)*a-dx),y=ground+7;
   if(x<-95||x>W+95)return;
   const drop=4*b*(1-b)*30+4*c2*(1-c2)*8;
   const lift=up*clip(ground-82,119,204)+drop;
   const tilt=-Math.PI*a-.16*sin(a*TAU)-.235*sin(Math.PI*b);
   const height=12+15*up,scale=1-.23*up;
   const half=Math.hypot(sin(tilt)*63,cos(tilt)*height)*scale;
   const ay=y-lift-half,opacity=1-clip((out-23)/14);
   if(!opacity)return;
   c.save();c.globalAlpha=opacity;
   const radius=60-28*up;
   oval(c,x,y+3,radius,10-6*up,'#120e2870');
   if(!low&&a>.20&&a<.98){
     for(let j=0;j<3;j++){
       const n=a-.034*(j+1);
       const trail=sx(h.from+(h.to-h.from)*n);
       const hy=y-4*n*(1-n)*clip(ground-82,119,204)-half;
       line(c,[[x+12,ay+9*j],[trail+26+9*j,hy+9*j]],j===1?'#ffe9aacc':'#ffb25588',4-j);
     }
   }
   c.translate(x,ay);
   c.rotate(tilt);
   c.scale(scale,height/12*scale);
   oval(c,0,1.3,64,13,'#100d25');
   oval(c,0,1.1,61,11,'#3c314e');
   oval(c,0,-1.7,62,11,'#b76e42');
   oval(c,0,-2.4,61,10.6,'#ffd57b');
   oval(c,0,-2,56,9,'#362e48');
   oval(c,0,-1,50,7,'#6a5666');
   for(let j=-4;j<=4;j++){
     const w=5.5-.105*j*j;
     line(c,[[j*10-4,-1-w],[j*10+3,-1+w]],'#1c1932',4.4);
   }
   line(c,[[-43,-10],[-21,-12],[2,-12]],'#fff0bc',1.8);
   c.restore();
 }
 function actorDepth(z){
   if(W>=960)return 1;
   return 1-clip((z.x-cam-273)/430)*clip((960-W)/320)*(view?.105:.152);
 }
 function approach(z){
   if(!z.enter)return 0;
   // At extra-wide ratios, the vanishing point lies further to the right.
   const t=z.enter/z.span;
   const end=sx(z.x-z.remaining),u=(t<.15?t*t/.3:t-.075)/.925;
   return max(0,end+max(0,W+90-end)*u-posBase(z));
 }
 function posBase(z){return sx(z.x);}
 function pos(z){return posBase(z)+approach(z);}
 function nearLane(z){return z.depth>0&&!z.def.boss&&z.def.height<168;}
 function renderHero(time){
   c.save();c.translate(X,ground);
   const k=Z*1.12*clip(zoom,.93,1.09);
   c.scale(k,k);
   const pose=Alex2D.illustration(c,{player:p,time,moving:abs(p.vx)>15,height:237,moveBlend:p._moveBlend,leanBlend:p._leanBlend,coverArt:rack[p.activeWeaponId]});
   c.restore();
   const gun=pose.second&&pose.muzzle===pose.second.tip?pose.second:pose.gun;
   const tip=pose.muzzle,grip=gun?.grip||tip;
   const port=gun?.port;
   const ox=port?port[0]:grip[0]+(tip[0]-grip[0])*.28;
   const oy=port?port[1]:grip[1]+(tip[1]-grip[1])*.28-26;
   return [X+tip[0]*k,ground+tip[1]*k,ox*k,oy*k,gun?.angle??pose.muzzlePitch??0];
 }
 // Use the authored actions in the existing rigs. The impact pose is at
 // 58% of most clips. Interpolation follows attack progress, including frost,
 // interruptions and the faster second phase, rather than a second clock.
 function clipFor(z){
   if(!z.attack)return '';
   const k=z.skill;
   switch(z.id){
     case 'hound_z':return z.hatch||k==='vault'?'pounce':'attack';
     case 'leaper':return k==='vault'?'vault':'attack';
     case 'bucket':return z.armor?'attack':'bare';
     case 'riot':return !z.armor?'unarmed':k==='charge'?'ram':'attack';
     case 'tank':return k==='slam'||k==='slab'?k:'attack';
     case 'butcher':return k==='hook'?'hook':'attack';
     case 'scientist':return 'mutagen';
     case 'spitter':return z.turn%2?'spit':'lob';
     case 'screamer':return 'scream';
     case 'raider':return 'lunge';
     case 'plague_doc':return z.turn%2?'serum':'brew';
     case 'executioner':return z.second?'rush':'attack';
     case 'commando_z':return 'aim';
     case 'juggernaut':return k==='charge'?'charge':'rift';
     case 'warden':return z.armor?'wall':k==='charge'?'volt':'attack';
     case 'general_z':return 'mortar';
     case 'alpha_butcher':return k==='charge'?'charge':'whirl';
     case 'fire_chief':return k==='fire'?'flame':'attack';
     case 'matriarch':return k==='howl'?'brood':'attack';
     case 'colossus':return k==='charge'?'charge':'wave';
     case 'overlord':return k==='charge'?'charge':k==='fire'||k==='shot'?'beam':'wave';
     default:return 'attack';
   }
 }
 function contactTime(z){
   if(!z.attack)return 0;
   const hit=z.strike||z.def.wind*.6;
   if(z.id==='tank'&&z.skill==='slab')return z.attack<hit?.58*z.attack/hit:min(1,.58+.42*(z.attack-hit)/33);
   if(z.id==='tank'&&z.skill==='slam'){
     // In this particular clip the fist hull reaches the floor at .544.
     // Hold above the shoulders. Accelerate through the last quarter.
     const r=z.attack/hit;
     if(r<=.61){const q=r/.61;return .332*q*(1.85-.85*q);}
     if(r<=.725)return .332+.012*(r-.61)/.115;
     if(r<1){const q=(r-.725)/.275;return .344+.200*q*(.455+.545*q);}
     return .544+.456*(z.attack-hit)/(z.def.wind-hit);
   }
   return z.attack<=hit?.58*z.attack/hit:.58+.42*(z.attack-hit)/(z.def.wind-hit);
 }
 // Pose state belongs to a simulation step. A 30 Hz display and a 60 Hz
 // display therefore keep the same takeoff, interruption and release.
 function poseState(z,tick){
   let a=layers.get(z);
   if(!a){
     a={f:null,stamp:-1,hit:0,velocity:0,release:0,action:'',u:0,move:clip(z.motion),air:0};
     layers.set(z,a);
   }
   if(a.stamp===tick)return a;
   a.stamp=tick;
   // Kick the current motion instead of restarting a sine at each bullet.
   if(z.hitAt===tick)a.velocity=max(a.velocity,0)+(.32-.21*a.hit)*(z.plate&&z.armor?.51:1);
   a.velocity=.708*a.velocity-.123*a.hit;
   a.hit=clip(a.hit+a.velocity,0,.84);
   if(!a.hit)a.velocity=0;
   if(z.armor)a.release=0;
   else if(z.id==='bucket'||z.id==='riot')a.release=min(1,a.release+.082);
   // On a lethal shot keep the actual point of the swing and stride.
   // The fall solver then folds the same bones around that pose.
   if(!z.dead){
     const u=contactTime(z),swinging=z.attack>0;
     const data=bank[z.id]?.s,gait=M.gaits?.[data?.num];
     if(swinging&&(!a.action||a.turn!==z.turn)){
       a.action=clipFor(z);a.turn=z.turn;
     }
     if(swinging)a.u=u;
     else if(a.action){
       // The simulation can end at impact (a knockout), or while a
       // swing is winding up. Finish the follow-through or lower the
       // arm from its wind-up even after damage has been disabled.
       if(a.u>=.964||a.u<=.004){a.action='';a.u=0;}
       else if(a.u<(z.stagger?.21:.44))a.u=max(0,a.u-(z.def.boss?.017:.023));
       else a.u=min(.99,a.u+(z.def.boss?.018:z.stagger?.04:.028));
     }
     const kind=z.def.form,lunge=kind==='leap'||kind==='dog'||z.id==='runner';
     // The takeoff and clearance come from the collision step, including
     // a slow or an interruption. Only headroom is screen dependent.
     const vault=z.skill==='vault'&&swinging;
     const flight=lunge&&a.action?clip((a.u-.157)/.518):0;
     const lift=vault?z.air||0:4*flight*(1-flight);
     const height=vault?min(z.clearance,max(56,ground+floorAt(z)-z.def.height*1.08-45)):
       kind==='leap'?38:kind==='dog'?24:12;
     if(a.vault&&!vault&&a.hop>0){
       a.speed=min(15,(a.speed||0)+1.62);
       a.hop=max(0,a.hop-a.speed);a.air*=.81;
       if(!a.hop){a.vault=false;a.air=0;}
     }else{
       a.vault=vault;a.speed=0;
       a.air=(vault?(kind==='dog'?.83:kind==='leap'?.96:.61):kind==='leap'?.92:kind==='dog'?.62:.27)*lift;
       a.hop=height*lift;
     }
     if(z.def.boss&&swinging&&z.steps?.cast&&z.steps.rock>90){
       const lift=clip(z.attack/(z.strike*z.steps.wind)),jump=4*lift*(1-lift);
       a.air=jump*.48;a.hop=jump*(z.steps.quick?17:11);
     }
     if(a.offGround&&!a.hop&&!z.rise)burst(z.x-21,floorAt(z),a.vault?7:4,'#deb379',a.vault?146:103,3);
     a.offGround=a.hop>0;
     const dx=(z.step-(a.step??z.step))*z.def.stride;
     const unit=z.def.height*.01*(1+z.depth*.038);
     // Advance in units of the actual boot travel in the drawing. A
     // speeding runner stretches out instead of cycling the arms faster.
     const stride=(gait?.stride||z.def.stride/unit)*unit;
     const limit=kind==='dog'?2.51:z.id==='runner'?1.91:kind==='dash'||kind==='leap'?1.94:z.def.boss?1.36:1.55;
     const free=clip(a.air*(kind==='dog'?1.7:1.35));
     const travel=1-free*free*(3-2*free);
     a.phase=(a.phase??z.step)+clip(dx/stride,z.def.boss?-limit/60:0,limit/60)*travel;
     a.step=z.step;
     a.at=z.clock/60;
     const pace=clip(z.motion)*(1-(kind==='dog'?0.94:.59)*free);
     a.move+=clip(pace-a.move,-0.119,.089);
   }else if(a.phase==null){
     a.at=z.clock/60;a.phase=z.step;
   }
   return a;
 }
 // Detach the real part from the last visible pose. Keep its page in the
 // actor cache. A falling prop must not keep an old district's textures alive.
 function detach(z,d){
   if(z.id!=='riot'&&z.id!=='warden'&&z.id!=='bucket')return;
   const hat=z.id==='bucket',a=layers.get(z)?.metal;
   const k=a?.k||z.def.height*.01*(1+z.depth*.038)*clip(zoom,.9,1.08)*actorDepth(z);
   const dx=a?a.x*k:(hat?-15:z.id==='riot'?-28:12)*k;
   const y=a?a.y*k:(hat?-87:-39)*k;
   const x=z.x,base=floorAt(z),angle=a?.angle||0;
   spark('metal',{x,id:z.id,d,k,dx,y,base,angle},d?(d.span+165)/60:hat?1.32:1.13);
 }
 function metal(f,s,post){
   const entry=bank[f.id];
   if(!entry)return;
   const hat=f.id==='bucket',key=hat?'hat':'shield',d=f.d;
   const rig=entry.rig,b=rig.pieces[key],edge=rig.edge[key];
   if(!b||!edge)return;
   const t=(clock-f.t)*60+post,span=d?d.span:hat?34:27;
   let u=clip(t/span),air=4*u*(1-u),floor=f.base*(1-u)+5*u;
   const rot=hat?TAU:TAU*.75;
   let angle=f.angle+(rot-f.angle)*u,k=f.k*(1-(hat?0:.082)*u);
   let x=sx(f.x)+f.dx;
   let y=f.base+f.y;
   let out=clip((f.life*60-t)/13),toss=0;
   if(d&&!d.kicked)out=min(out,clip((d.end+(s.p.swing?.shield===d?22:14)-s.tick-post)/14));
   if(d){
     x=sx(d.x)+(sx(f.x)+f.dx-sx(d.from))*(1-u);
     if(d.kicked){
       const w=clip((s.tick+post-d.kicked)/d.travel);
       toss=w;
       angle=rot+TAU*w;
       if(f.flung!=null){
         const age=max(0,(clock-f.flung)*60+post);
         u=clip(age/25);air=4*u*(1-u);
         x=sx(f.exit+u*119);
         angle=rot+TAU+Math.PI*u;
         y=f.high;floor=5;out=min(out,clip((42-age)/13));
       }
     }
   }else{
     const distance=hat?133:-69;
     x=sx(f.x+(distance-f.dx)*u)+f.dx;
   }
   if(!out||x<-134||x>W+134)return;
   const edgeY=floor-M.support(edge,angle)*k;
   const elapsed=f.flung!=null?(clock-f.flung)*60+post-25:t-span;
   const bounce=clip(elapsed/12);
   y=min(edgeY,y+(edgeY-y)*u-(hat?65:d?39:28)*air)-bounce*(1-bounce)*(hat?61:37);
   if(d?.kicked&&f.flung==null){
     const x0=-M.support(edge,rot)*k-3;
     y=min(edgeY,x0+(-99-x0)*toss-toss*(1-toss)*69);
   }
   c.save();c.globalAlpha=out;
   const shadow=clip((y+154)/165,.1,.91);
   oval(c,x,ground+floor,shadow*(hat?33:51),shadow*7,'#120d25b6');
   if(d&&f.flung==null){
     if(!d.kicked&&s.disc===d&&D.canReturn(s)){
       gleam(c,x,ground+y,81,'#7cffff',.43);
       if(u>.84){
         const a=x-3+(low?0:4*sin(clock*16));
         line(c,[[a-9,ground+12],[a+20,ground+12]],'#192337',7);
         line(c,[[a+10,ground+4],[a+21,ground+12],[a+10,ground+20]],'#192337',8);
         line(c,[[a-9,ground+12],[a+20,ground+12]],'#87fff8',3);
         line(c,[[a+10,ground+4],[a+21,ground+12],[a+10,ground+20]],'#87fff8',3);
       }
     }else if(d.kicked){
       const len=clip((d.x-d.launch)*.66,0,85);
       for(let j of [-1,0,1]){
         const at=ground+y+16*j;
         line(c,[[x-len,at+len*.22],[x,at]],j?'#40dae7':'#ceffff',j?2:4);
       }
     }
   }
   c.translate(x,ground+y);c.rotate(angle);
   c.scale(k,k);
   const tex=entry.tex,sx0=tex.width/rig.page.width,sy0=tex.height/rig.page.height;
   c.drawImage(tex,b.u*sx0,b.v*sy0,b.w*sx0,b.h*sy0,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
   c.restore();
 }
 // Extend the existing hook by repeating its links. The first link remains
 // attached to the palm. Re-sampling the rig restores its authored rest pose.
 function castHook(f,z,x,y,k){
   if(f.action!=='hook'||z.zone?.type!=='hook')return;
   const nodes=f.nodes,base=nodes.findIndex(n=>n[0]==='hook'),end=nodes.findIndex(n=>n[0]==='barb');
   if(base<0||end-base!==2||nodes[base+1][0]!=='trace')return;
   const hand=nodes[base],tip=nodes[end],band=z.zone;
   const t=f.u;
   const reach=clip((t-.314)/.266),r=clip((t-(band.caught?.809:.707))/(band.caught?.164:.257));
   const throwing=reach*reach*(2.45-1.45*reach);
   const w=throwing*(1-r*r*(3-2*r))*clip(1-z.fall/12);
   if(w<.001)return;
   const ax=hand[1],ay=hand[2];
   // Let the first links swing with the cast. The chain straightens
   // along the pull; it slackens when the hook lands on the ground.
   const caught=band.caught;
   const target=caught?X+44:sx(clip(p.x,band.lo+22,band.at+95))+44;
   const high=caught?68:68-48*clip((t-.58)/.097);
   const dx=(target-x)/k-ax,dy=(ground-high-y)/k-ay;
   const vx=tip[1]-ax,vy=tip[2]-ay;
   const a0=Math.atan2(-vy,-vx),aim=Math.atan2(-dy,-dx);
   const arc=Math.atan2(sin(aim-a0),cos(aim-a0));
   const turn=a0+arc*(1-(1-w)**4);
   const length=Math.hypot(vx,vy)*(1-w)+Math.hypot(dx,dy)*w;
   const ex=ax-cos(turn)*length,ey=ay-sin(turn)*length-13*4*throwing*(1-throwing)*w;
   const dip=(caught?1.4:5)*w+8*w*(1-throwing);
   const len=Math.hypot(ex-ax,ey-ay);
   const links=[],run=clip(13.3/len,.02,.66);
   const n=Math.max(1,Math.round((len-13.3)/9.45));
   let a=ax,b=ay;
   for(let j=0;j<=n;j++){
     const progress=run+(1-run)*j/n;
     const nextX=ax+(ex-ax)*progress;
     const nextY=ay+(ey-ay)*progress+4*progress*(1-progress)*dip;
     links.push([j?'trace':'hook',a,b,Math.atan2(b-nextY,a-nextX)]);
     a=nextX;b=nextY;
   }
   const delta=links[n][3]-tip[3];
   const rotation=tip[3]+Math.atan2(sin(delta),cos(delta))*clip(4*w);
   nodes.splice(base,3,...links,['barb',a,b,rotation]);
 }
 function slabFlight(h,post){
   if(h.type!=='slab'||h.dead)return;
   const z=h.z;
   const k=z.def.height*.01*clip(zoom,.9,1.08)*actorDepth(z);
   const u=clip((h.age-1+post)/(h.span-1));
   const beginX=sx(z.x)-42*k,beginY=ground+floorAt(z)-63*k;
   const end=sx(h.to);
   const x=beginX+(end-beginX)*u;
   const arc=clip(beginY-25,67,125);
   const y=beginY+(ground-23-beginY)*u-4*u*(1-u)*arc;
   if(x<-86||x>W+86)return;
   oval(c,x,ground+3,25+u*24,5+u*3,'#15102d88');
   if(!low){
     const tail=clip(u*6);
     const slope=4*(1-2*u)*arc-(ground-23-beginY);
     for(const j of [-1,0,1]){
       const dy=j*11;
       line(c,[[x+tail*(j?62:85),y+dy+slope*.19*tail],[x,y+dy]],j?'#ff8b38bd':'#ffeebba6',j?2.3:4.7);
     }
   }
   global.RubblePass.carry(c,{x,y,a:-u*3.23,unit:1,slab:true,time:1,lift:1,grip:0});
 }
 function zombie(z,post=0,boss=null){
   if(!bank[z.id])return;
   const {s,tex}=bank[z.id],x=pos(z),y=ground+dy(z);
   if(x>W+163||x<-160)return;
   const rec=poseState(z,round(clock*60));
   const f=rec.f||(rec.f=M.create(s)),k=z.def.height*.01*(1+rowDepth(z)*.038)*clip(zoom,.9,1.08)*actorDepth(z)*(z.enter?1-.19*z.enter/z.span:1);
   const fall=(z.fall+(z.dead?post:0))/(46+z.serial%4*2);
   const grip=1-rec.release*rec.release*(3-2*rec.release);
   const tumble=clip((z.fall+(z.dead?post:0))/(z.fallLength||38));
   const opt={time:rec.at,seed:z.serial*.7,phase:rec.phase,move:rec.move,action:rec.action,u:rec.u,
      bare:!z.armor&&(z.id==='bucket'||z.id==='riot'),hatGrip:grip,shieldGrip:0,
      hit:rec.hit,hitHeight:.71,fall:tumble,
      fallDir:z.courier||z.trip&&!z.ramPower?-1:1,lift:z.dead?(z.ramPower?16:z.loft||4.7):0};
   if(rec.air)opt.air=rec.air*clip(1-fall*3);
   if(z.id==='riot'&&opt.bare&&grip&&rec.shield){
     Object.assign(opt,rec.shield);opt.shieldGrip=grip;
   }
   M.sample(f,opt);
   if(z.id==='butcher'&&z.skill==='hook')castHook(f,z,x,y,k);
   if(z.armor&&(z.id==='warden'||z.id==='riot'||z.id==='bucket')){
     const node=f.nodes.find(n=>n[0]===(z.id==='bucket'?'hat':'shield'));
     if(node){
       const a=rec.metal||(rec.metal={});
       a.x=node[1];a.y=node[2];a.k=k;a.angle=node[3];
     }
   }
   if(z.id==='riot'&&!opt.bare&&!z.dead){
     // reach() solves to the palm on the grip. Substituting the wrist
     // shortens the chain and can flip the elbow as the shield breaks.
     const a=f.p.upper0,b=f.palm[0],h=rec.shield||(rec.shield={});
     h.shoulderX=a.x;h.shoulderY=a.y;h.shieldX=b.x;h.shieldY=b.y;
   }
   if(z.id==='warden'&&!z.armor){
    // sample() has already built this frame's paint order from the rig.
    const index=f.nodes.findIndex(n=>n[0]==='shield');
    if(index>=0)f.nodes.splice(index,1);
   }
   c.save();c.translate(x,y);
   if(z.rise){
     const sink=z.hatch?clip(z.rise/26):z.rise/24;
     c.beginPath();c.rect(-166,-290,332,294);c.clip();c.translate(0,sink*k*112);
   }
   if(z.payload){
     const u=clip(z.fall*.1);
     gleam(c,0,-66,109,'#ff9948',.64);
     for(let j=0;j<3;j++){
       line(c,[[-54-96*u,-61+j*12],[-28,-70+j*9]],j===1?'#fff5b4':'#ff964a',4);
     }
   }
   if(z.slow>0&&!z.dead)gleam(c,0,-.52*k*100,.64*k*100,'#66cfff',.44);
   if(z.rage>0&&!z.dead)gleam(c,0,-.6*k*100,.7*k*100,'#ff691d',.29);
   c.scale(z.courier?-k:k,k);c.globalAlpha=clip((1.12-fall)*3.35)*(1-.32*clip((tumble-.594)/.231));
   if(z.scatter)c.globalAlpha*=1-clip((tumble-.34)/.86)*.87;
    if(z.courier){
      c.globalAlpha*=clip((z.clock+1)/8);
      if(!z.dead)carrierPack(f);
    }
   M.paint(c,tex,f);
   if(z.id==='tank'&&z.skill==='slab'&&!z.dead&&!z.used&&z.attack){
     const load=M.loadStone(f);
     if(load){
       load.unit=k;
       c.save();c.globalAlpha=clip(load.time*8);global.RubblePass.carry(c,load);c.restore();
     }
   }
   c.restore();
   if(z.dead)return;

   if(z.armor&&z.def.boss&&!z.enter&&!z.rise){
     const u=clip(z.armor/z.def.armor),a=k*.97;
     c.save();c.translate(x-12,y-7);c.scale(a,a);
     c.globalAlpha=clip(.20+u*.36+z.plate*.047);
     poly(c,[[-17,-61],[-32,-55],[-31,-21],[-18,-9],[-6,-20],[-5,-54]],'#279ae835','#85dfff',1.45);
     if(u<.68)line(c,[[-26,-57],[-19,-45],[-24,-32],[-16,-26]],'#aeffff',1.35);
     if(u<.31)line(c,[[-9,-52],[-17,-43],[-14,-35],[-19,-30],[-22,-18]],'#aeffff',1.35);
     c.restore();
   }
   if(z.plate&&z.armor){
     line(c,[[x-24*k,y-78*k],[x-36*k,y-58*k],[x-31*k,y-30*k]],'#a4e8ff',4);
   }
   if(z.slow&&z.slow>9){
     oval(c,x,y,45*k,5,'#affaff85');
     for(let i=-1;i<=1;i++)poly(c,[[x+i*30-9,y],[x+i*30+i*7,y-14-(i===0?8:0)],[x+i*30+6,y]],'#aadaff99','#bffbff',1.25);
   }
   if(z.attack&&!z.used&&z.skill==='howl'&&z.def.boss){
     // The sound front originates at the Matriarch and moves away from
     // her. The gap below the rings is the safe side of the telegraph.
     const open=clip(z.attack/z.strike);
     c.save();c.lineCap='round';c.lineWidth=3.5;
     for(let i=0;i<3;i++){
       const wave=low?i/3:(open*2.24+i/3)%1;
       c.strokeStyle=i===1?'#ffc579':'#ff785f';c.globalAlpha=.77*(1-wave)*clip(open*5);
       c.beginPath();c.arc(x-20*k,y-68*k,22+103*wave,2.4,3.69);c.stroke();
     }
     c.restore();
   }
   if(z.skill==='charge'&&z.attack&&!z.used&&!low&&z.motion>.8){
     const u=clip(z.attack/z.strike);
     for(let i=0;i<3;i++){
       const start=x+42*k,end=start+(44+22*i)*u,high=y-(22+11*i)*k;
       line(c,[[start,high],[end,high-8]],i===1?'#ffc976c0':'#ffdaa586',i===1?4:2);
     }
   }
   if(z.def.boss||z.rise||z.enter)return;
   if(z.hp<z.def.hp||z.attack||z.armor||z.def.leader){
     const w=z.def.height>181?65:46,b=y-100*k-13;
     let a=x-w*.5;
     // Summoned bodies may cross the boss's shoulder at the same depth.
     // Keep a minion's health bar off the face and the attack wind-up.
     if(boss&&!boss.dead){
       const bx=pos(boss),h=boss.def.height*clip(zoom,.9,1.08)*actorDepth(boss);
       const left=bx-.49*h,right=bx+.29*h;
       if(b>ground-1.11*h&&b<ground-.49*h&&a+w+3>left&&a-3<right){
         const edge=x<bx?left-w-3:right+3;
         if(!z.armor||abs(a-edge)>w*.55)return;
         a=edge;
       }
     }
     if(z.def.leader){
       c.save();c.lineJoin='round';
       for(let j=0;j<2;j++){
         const yy=b-7-j*7;
         poly(c,[[x-11,yy],[x,yy-5],[x+11,yy],[x+11,yy-5],[x,yy-10],[x-11,yy-5]],'#ffd560','#201429',2.2);
       }
       c.restore();
     }
     c.fillStyle='#180e26';c.fillRect(a-2,b-2,w+4,8);
     c.fillStyle='#57394d';c.fillRect(a,b,w,4);
     c.fillStyle=z.armor?'#80dfff':z.slow?'#87c4fc':z.def.leader?'#ffd560':'#ff674e';
     c.fillRect(a,b,w*(z.armor?z.armor/z.def.armor:z.hp/z.def.hp),4);
     if(z.armor&&z.patrol){
       c.fillStyle='#192137';for(let j=1;j<4;j++)c.fillRect(a+w*j*.25,b,1.7,4);
       poly(c,[[a-14,b-4],[a-7,b-4],[a-7,b+3],[a-10,b+7],[a-14,b+3]],'#9ae8ff','#192137',1.8);
     }
   }
 }
 // The casing is a small projectile of its own. Its origin comes from
 // the ejection port on the weapon's actual pose, even during a retreat.
 function emptyCase(muzzle,age){
   if(low||snip.brass||snip.gun==='crossbow')return;
   if(snip.gun==='doublebarrel'&&!snip.unload)return;
   if(snip.broad&&age<.097||snip.gun==='sniper'&&age<.135)return;
   snip.brass=true;
   const i=snip.sequence,k=snip.broad,small=snip.gun==='uzi',heavy=snip.gun==='deagle'||snip.gun==='sniper';
   const dx=muzzle[2],dy=muzzle[3],vx=-138+((i*71)%39)-14*k,vy=-132-(i*41)%59;
   const x=cam+dx/zoom,y=dy-1;
   while(cases.length>=(snip.unload?11:12))cases.shift();
   const land=(-vy+Math.sqrt(max(0,vy*vy-1780*y)))/890;
   cases.push({x,y,vx,vy,t:clock,angle:i*2.35,w:k?11:small?5:heavy?8:6.5,k,land});
   if(snip.unload)cases.push({x:x-4,y,vx:vx-63,vy:vy-58,t:clock,angle:i*2.35+1.6,w:11,k,land:(58-vy+Math.sqrt(max(0,(vy-58)**2-1780*y)))/890});
 }
 function brass(){
   for(let j=cases.length-1;j>=0;j--){
     const f=cases[j],age=clock-f.t,b=max(0,age-f.land),u=min(age,f.land);
     if(b>.239){cases.splice(j,1);continue;}
     const x=sx(f.x+f.vx*(u+.41*b));
     if(x<-10||x>W+12)continue;
     const y=ground-2+(b>0?min(0,b*(445*b-88)):f.y+u*(f.vy+445*u));
     c.save();c.translate(x,y);
     c.rotate(f.angle+u*19-b*10);
     c.globalAlpha=clip(1-b*4.2);
     c.fillStyle='#422126';c.fillRect(-f.w*.5-1,-2.14,f.w+2,4.28);
     c.fillStyle=f.k?'#e0482e':'#f6ae45';c.fillRect(-f.w*.5,-1.45,f.w,2.9);
     c.fillStyle='#ffe793';c.fillRect(-f.w*.5,-1.4,f.k?2.3:f.w,.98);
     c.fillRect(f.w*.5-1,-1.8,1.3,3.6);c.restore();
   }
 }
 function particlesOfShot(x,y,elapsed,accent){
   const f=snip;
   const auto=f.gun==='uzi'||f.gun==='ak47'||f.gun==='minigun',heavy=f.gun==='deagle'||f.gun==='sniper';
   const span=f.broad?.089:heavy?.088:f.gun==='uzi'?.035:auto?.054:.069;
   if(elapsed>span)return;
   const r=clip(elapsed/span);
   const v=f.sequence%3;
   const startX=X+f.from[0]+(f.from[2]-cam)*zoom,startY=ground+f.from[1];
   // A fired trace stays in the scene as the muzzle rises. Let some of
   // the automatic rounds read from their recoil and impact sparks alone.
   const trace=!f.counter&&(!auto||f.precise||f.echo||v===1);
   c.globalAlpha=clip(1.11-1.42*r);
   if(trace){
     const n=f.hits.length;
     for(let j=0;j<n;j++){
       const [a,b]=f.hits[j],u=sx(a),end=ground+b;
       if(u<=startX+14)continue;
       const spread=f.broad&&!low?(n===1?2:j===n-1?1:0):0;
       for(let i=-spread;i<=spread;i++){
         const target=end+i*(n===1?11:18);
         const at=clip((auto?.39:.18)+.93*r+(i===0?0:.1*sin(6.6*i+v)));
         const from=startX+(u-startX)*at;
         const base=startY+(target-startY)*at;
         const points=[[from,base],[u,target]];
         if(!low&&!i)line(c,points,accent+'5b',heavy?4.7:3.3);
         line(c,points,i?accent+'c0':'#fff6b8',i?1.06:auto?1.24:heavy?2.16:1.55);
       }
     }
   }
   const gap=f.hits[0]?sx(f.hits[0][0])-x:83;
   const z=clip((gap+9)/53,.42,1);
   const force=f.breach?1.34:f.counter?1.26:f.broad?1.19:heavy?1.22:f.press?1.08:f.precise?.92:f.gun==='uzi'?.62:auto?.79:.68;
   const k=force*(1-r*r*.65);
   c.translate(x,y);c.rotate(f.from[3]);
   c.scale(k*z,k*(.71+.29*z));
   c.globalAlpha=clip(1.28-1.39*r)*(low?.56:1);
   gleam(c,4,0,f.broad||heavy?66:44,accent,auto?.59:.70);
   const wide=f.broad?1.48:heavy?1.31:auto?.83:1;
   c.scale((.97+.08*v)*(1-.18*r),wide*(1+.11*r)*(v===2?-1:1));
   poly(c,[[-3,-4],[14,-7],[10,-16],[27,-7],[41,-10],[34,-3],[57,1],[32,5],[38,12],[23,9],[17,15],[11,7],[-2,4]],accent);
   poly(c,[[-2,-3],[12,-4],[16,-9],[25,-3],[43,0],[20,5],[16,8],[9,4],[-3,3]],'#fffbe0');
 }
 function shot(muzzle){
   if(!snip)return;
   const elapsed=clock-snip.t;
   if(elapsed>.192||p.activeWeaponId!==snip.gun)return;
   emptyCase(muzzle,elapsed);
   if(elapsed>.112)return;
   const [x,y]=muzzle;
   const first=!snip.from;
   if(first)snip.from=[x-X,y-ground,cam,muzzle[4]];
   c.save();c.lineCap='round';
   c.globalAlpha=clip(1-elapsed/.118);
   const accent=snip.counter?'#fff169':snip.precise?'#ff785f':snip.echo?'#59ffec':'#ffaf31';
   if(snip.gun==='crossbow'){
     let from=x,base=y;
     for(const [a,b] of snip.hits){
       const u=sx(a),v=ground+b;
       if(u>from+2){
         line(c,[[from,base],[u,v]],snip.echo?'#72ffd292':'#ffaf3e78',4.4);
         line(c,[[from,base],[u,v]],snip.echo?'#d7ffec':'#ffdf8a',1.3);
       }
       if(u>=from){from=u;base=v;}
     }
     if(from>x+18){
       const angle=Math.atan2(base-y,from-x);
       c.translate(from-6+elapsed*186,base);c.scale(.21,.21);
       bolt(c,{at:[0,0],angle,alpha:1});
     }
     c.restore();return;
   }
   // Preserve the first visible frame when a phone presents only
   // every third or fourth simulation step.
   particlesOfShot(x,y,first&&elapsed<.079?min(elapsed,snip.gun==='uzi'?.017:.028):elapsed,accent);
   c.restore();
 }
 function blink(origin,end,t){
   const b=[origin],d=Math.hypot(end[0]-origin[0],end[1]-origin[1]);
   for(let j=1;j<10;j++){
     const n=j/10,k=min(21,d*.134);
     b.push([origin[0]+(end[0]-origin[0])*n+k*sin(j*6.82+floorish(t)*3.11),origin[1]+(end[1]-origin[1])*n+k*cos(j*22.2+floorish(t)*2.1)]);
   }
   b.push(end);
   line(c,b,'#258fff73',12);line(c,b,'#2fdfff',6);line(c,b,'#fbfff7',2);
 }
 const floorish=t=>Math.floor(t*23);
 function pop(x,y,size,a,fill,n=11){
   const pts=[];
   for(let j=0;j<n*2;j++){
     const u=j*Math.PI/n+a,r=size*((j%2)?.43:.87+.14*sin(j*3.39+a));
     pts.push([x+r*cos(u),y+r*.83*sin(u)]);
   }
   poly(c,pts,fill);
 }
 // A boss drops the exact weapon shown on the card. Only the victory walk uses
 // the large reveal – a routine find must not cover an incoming attack.
 function reveal(f,r){
   const source=ZParts.badge(f.model,ZParts.paintLevel(f.rare));
   const rise=clip(r/.27),hold=1-(1-rise)**3,fall=clip((r-.62)/.38),out=fall*fall;
   const width=clip(W*.225,129,211),k=(.17+.87*hold+.07*sin(rise*Math.PI))*(1-.64*out);
   const target=W*(W/H<1.1?.18:.358);
   const middle=clip(X+(W-X)*.45,X+126,W-102);
   const x=(f.start*W+(middle-f.start*W)*hold)*(1-out*out)+target*out*out;
   const top=min(232,max(154,ground*.46));
   const w=min(width,width*.64*source.width/source.height),h=w*source.height/source.width;
   // A narrow window may wrap the victory caption. Read its final height at
   // most once per reveal and resize, after the HUD for this victory is visible.
   if(r>0&&f.layout!==layoutId&&canvas.id==='arena'){
     const card=document.getElementById('callout');
     if(card&&!card.hidden){
       f.ceiling=(card.offsetTop+card.offsetHeight+7)*H/max(1,canvas.clientHeight);
       f.layout=layoutId;
     }
   }
   const safe=(f.layout===layoutId?f.ceiling:prizeTop)+k*(h*.51+w*.14)+8;
   const y=max(safe,ground-52-top*hold+11*sin(r*7.6))+out*(H-ground+top+107);
   c.translate(x,y);
   c.globalAlpha=clip(r*17)*clip((1-r)*9);
   c.scale(k,k);
   const col=f.col;
   gleam(c,0,0,width*.75,col,.81);
   c.save();c.globalAlpha*=.51*clip((.87-r)*5);
   for(let j=0;j<10;j++){
     const a=j*TAU*.1+.45*r,s=width*(j%2?.54:.77);
     const q=width*.28;
     poly(c,[[q*cos(a-.107),.74*q*sin(a-.107)],[s*cos(a),.74*s*sin(a)],[q*cos(a+.107),.74*q*sin(a+.107)]],col);
   }
   c.restore();
   c.rotate(-.16-(1-hold)*.32+.14*out);
   c.drawImage(source,-w*.5,-h*.5,w,h);
   for(let j=0;j<3;j++){
     const q=clip(1-abs(r-.22-j*.148)*7);
     if(!q)continue;
     const a=j?j===1?.49:-.19:-.37,b=j===1?-.13:j?.18:-.19;
     c.save();c.translate(a*w,b*w);c.scale(q,q);
     poly(c,[[0,-15],[3,-3],[12,0],[3,3],[0,15],[-3,3],[-12,0],[-3,-3]],'#fffcef',col,1.5);
     c.restore();
   }
 }
 // A low fan of broken grit grows out from both fists. The two
 // directions stop at the exact edges at which the hit was resolved.
 function deckHit(f){
   const t=clip((clock-f.t)/f.life),u=1-(1-t)**3;
   const x=sx(f.x),y=ground+f.y;
   const fill=f.miss?'#92ffe1':'#ffb554';
   const stop=clip(1-t*1.13),shock=clip(1-2.95*t);
   c.save();c.lineCap='round';c.lineJoin='round';
   if(shock>0){
     gleam(c,x,y-5,93+34*u,fill,.56*shock);
     c.globalAlpha=shock;
     poly(c,[[x-52,y+2],[x-85,y-32],[x-42,y-22],[x-53,y-54],[x-6,y-21],[x+24,y-62],[x+28,y-23],[x+63,y-32],[x+49,y-3]],'#fff5bc');
   }
   for(const side of [-1,1]){
     const span=side<0?max(36,x-sx(f.lo)):max(35,sx(f.hi)-x);
     const edge=x+side*span*u,base=y+u*5;
     c.globalAlpha=stop;
     const pts=[[x,base],[x+side*span*u*.35,base+8],[edge,base+4]];
     line(c,pts,'#1c112a83',7);
     line(c,pts,fill,3.8*(1-t)+1);
     if(!low)for(let j=0;j<4;j++){
       const cx=x+side*(24+u*(span-16)*(.31+j*.21));
       const cy=base-4-j-2*t*(1-t)*(20+8*(j%3));
       const r=(7+j*3)*(.37+u);
       c.globalAlpha=stop*(.74-.096*j);
       oval(c,cx,cy,r*1.48,r,'#dc9062',-.24*side);
       c.globalAlpha=stop*.62;
       c.beginPath();c.ellipse(cx,cy,r*1.48,r,-.24*side,Math.PI*1.15,Math.PI*1.82);
       c.strokeStyle='#ffcf91';c.lineWidth=2.3;c.stroke();
     }
     c.globalAlpha=stop;
     for(let j=0;j<(low?2:6);j++){
       const air=clip(t*(1.22+j*.11)),step=24+(span-12)*(.24+.128*j);
       if(air===1)continue;
       const cx=x+side*step*(.2+.8*air),cy=y-air*(1-air)*(128+(j*67)%124);
       const dx=4*cos(j*2.7+14*air),dy=5*sin(j*2.7+14*air);
       poly(c,[[cx+dx,cy+dy],[cx-dy*1.38,cy+dx*1.38],[cx-dx,cy-dy],[cx+dy,cy-dx]],'#5b4155','#20162e',1.8);
       line(c,[[cx+dx,cy+dy],[cx-dy*1.38,cy+dx*1.38]],'#ffce72',1.42);
     }
   }
   c.restore();
 }
 function effects(muzzle,chasing){
   c.lineJoin='round';c.lineCap='round';
   for(const f of fx){
     if(f.kind==='grate'||f.kind==='lid'||f.kind==='metal'||f.kind==='deck')continue;
     const age=clock-f.t,r=clip(age/f.life),x=sx(f.x||0),y=ground+(f.y||0);
     c.save();
     if(f.kind==='ring'){
       c.globalAlpha=1-r;
       for(let j=0;j<2;j++){
         c.strokeStyle=f.c;c.lineWidth=7-5*r;
         c.beginPath();c.arc(x,y,9+149*r+j*16,-2.61,2.77);c.stroke();
       }
     }else if(f.kind==='primer'){
       const w=1-(1-r)**3,fade=clip(1.08-r*1.52),burstSize=14+31*w;
       c.globalAlpha=fade;
       gleam(c,x,y,burstSize*1.75,'#ff8b38',.53*fade);
       pop(x,y,burstSize,f.spin,'#eb4c2b',8);
       pop(x,y,burstSize*.72,f.spin+.1,'#ffaf39',8);
       if(r<.34)pop(x,y,burstSize*.49,f.spin,'#fff2b0',7);
       for(const [tx,py] of f.victims){
         const dx=sx(tx)-x,dy=ground+py-y;
         const start=clip((r-.1)*2.1),end=clip(.52+r*3.1);
         c.globalAlpha=clip(1-r)*.87;
         if(end>start&&dx*dx+dy*dy>420){
           const a=[x+start*dx,y+start*dy],b=[x+end*dx,y+end*dy];
           line(c,[a,b],'#ec6425',5-3*r);
           line(c,[a,b],'#ffec93',2.2-1.6*r);
         }
         if(r>.09){
           const size=6+14*clip(r*2);
           pop(x+dx,y+dy,size,f.spin+.16,'#ff9927',6);
           pop(x+dx,y+dy,size*.48,f.spin+.16,'#fff2af',6);
         }
       }
     }else if(f.kind==='blast'){
       // A flash at contact, then a hollow pressure wave. Leaving the
       // centre clear keeps the next opponent and their warning readable.
       const w=1-(1-r)**3,d=.52*f.r*zoom,core=clip(1.13-2.55*r);
       const strength=chasing?.45:1;
       c.globalAlpha=clip(1.28-r*1.52)*strength;
       gleam(c,x,y,22+w*d*1.16,'#ffb124',.5*core+.12);
       c.globalAlpha*=core*.95;
       pop(x,y,14+d*w,f.spin,'#ea4724');
       pop(x,y,9+d*w*.87,f.spin+.12,'#ffac29');
       if(r<.32)pop(x,y,7+d*w*.77,f.spin+.1,'#fff6b8',8);
       c.globalAlpha=strength*clip(1-r*1.21);c.lineWidth=6-4*w;c.strokeStyle='#ffcb74';
       c.beginPath();c.arc(x,y,17+d*w,.3+f.spin,4.7+f.spin);c.stroke();
     }else if(f.kind==='crack'){
       const fade=1-r;
       c.globalAlpha=clip(fade*1.65);gleam(c,x,y,66*fade,'#86ecff',.51);
       for(let j=0;j<5;j++){
         const a=j*1.2566-.15,d=24+11*(j%2)+9*r;
         c.save();c.translate(x,y);c.rotate(a);
         line(c,[[6,0],[d*.63,-5],[d*.56,1],[d,0]],'#72ddff',4*fade+1);
         line(c,[[6,-1],[d*.65,-6],[d*.59,0],[d,-1]],'#e4ffff',2*fade);
         c.restore();
       }
     }else if(f.kind==='shard'){
       c.globalAlpha=clip((1-r)*2);gleam(c,x,y,99*(1-r),'#2ddbff',.64);
       for(let j=0;j<13;j++){
         const a=j*2.17,w=(54+j*14)*(1-(1-r)**2);
         const u=x+cos(a)*w,v=y+sin(a)*w*.67+76*r*r;
         poly(c,[[u-11,v+6],[u+2,v-12],[u+9,v+2],[u+4,v+9]],'#96edff','#eaffff',1.8);
       }
     }else if(f.kind==='coil'){
       c.globalAlpha=1-r;
       for(let j=0;j<3;j++)blink([x-70+56*j,y-132],[x-36+39*j,y+64],age+j*.19);
       gleam(c,x,y,136,'#c45aff',.73);
     }else if(f.kind==='precision'){
       c.globalAlpha=clip(1.16-1.28*r);
       const width=7+32*r;
       for(let j=0;j<4;j++){
         const a=.7854+j*1.571;
         line(c,[[x+cos(a)*width,y+sin(a)*width],[x+cos(a)*(width+12),y+sin(a)*(width+12)]],'#fff499',4);
       }
       if(!low)gleam(c,x,y,49,'#ff9941',.56);
     }else if(f.kind==='whiff'){
       c.globalAlpha=clip(1.16-1.42*r);
       // Follow the missed swing in front of the fist.
       const k=1-(1-r)**2;
       c.translate(x+12-22*k,y-2+22*k);
       c.rotate(-.43-.78*k);
       c.beginPath();c.moveTo(7,-33);c.quadraticCurveTo(-31,-7,-13,28);c.quadraticCurveTo(-22,-7,7,-33);
       c.fillStyle='#ffedbb';c.fill();
       c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(-22,-21,-24,2);c.quadraticCurveTo(-27,-22,0,-34);
       c.fillStyle='#ffbe69';c.fill();
     }else if(f.kind==='slip'){
       const u=(1-r)**2;
       c.globalAlpha=clip((1-r)*1.5);
       for(let j=0;j<3;j++){
         const a=x-f.dir*(12+j*37+21*r),b=y-8-j*9;
         const w=(37+j*20)*(1-u);
         poly(c,[[a,b-4],[a-f.dir*w,b+2],[a-f.dir*9,b+3]],j?'#ffd060':'#fffad1');
       }
     }else if(f.kind==='counter'){
       if(!f.start)f.start=[muzzle[0]-X,muzzle[1]-ground,cam];
       const targets=f.points.map(([x0,y0])=>[sx(x0),ground+y0]);
       const a=X+f.start[0]+(f.start[2]-cam)*zoom,b=ground+f.start[1];
       const end=targets[targets.length-1],slope=(end[1]-b)/max(25,end[0]-a);
       const tx=end[0]+42,ty=end[1]+clip(42*slope,-29,29);
       c.globalAlpha=clip(1.37-1.6*r);
       if(tx>a+1&&r<.6){
         const u=(r/.6)**1.39;
         const source=[a+(tx-a)*u,b+(ty-b)*u],tail=[tx,ty];
         line(c,[source,tail],'#ff8b2880',13*(1-u)+2);
         line(c,[source,tail],'#ffce38',6*(1-u)+1);
         line(c,[source,tail],'#fffed0',2.87*(1-u)+.76);
       }
       for(const [ax,ay] of targets){
         const v=(1-(1-r)**3);
         gleam(c,ax,ay,66*(1-r),'#ffb92a',.84);
         c.strokeStyle='#fff698';c.lineWidth=(1-r)*4.3+.7;
         c.beginPath();c.ellipse(ax,ay,7+14*v,13+33*v,-.22,-1.25,4.38);c.stroke();
         if(!low)for(let k=0;k<6;k++){
           const t=k*1.047+.29,radius=18+52*v;
           line(c,[[ax+cos(t)*(radius-17),ay+sin(t)*(radius-17)],[ax+cos(t)*radius,ay+sin(t)*radius]],'#fffac7',2);
         }
       }
     }else if(f.kind==='ray'){
       const a=sx(f.from),b=ground+f.h,dx=x-a,dy=y-b;
       const t=clip(.13+.76*r),w=f.rapid?1.18:1.75;
       c.globalAlpha=(1-r)*.89;
       if(dx>9){
         const start=[a+dx*t,b+dy*t],end=[x,y];
         if(!low&&!f.rapid)line(c,[start,end],'#318fff78',4.2);
         line(c,[start,end],'#9feefb',w);
       }
       if(!low){
         const n=7+13*r;
         line(c,[[x+2,y-2],[x+n,y-5-n*.21]],'#b2f3ff',1.75);
         line(c,[[x+2,y+2],[x+n*.76,y+4+n*.26]],'#f2fffc',1.25);
       }
     }else if(f.kind==='pickup'){
       c.globalAlpha=1-r;
       c.beginPath();c.ellipse(x,ground+7,36+86*r,11+29*r,0,0,Math.PI*2);
       c.strokeStyle='#8fffd0';c.lineWidth=4*(1-r)+1;c.stroke();
     }else if(f.kind==='arc'||f.kind==='pulse'){
       c.globalAlpha=clip(1.44-r*1.44);let prev=f.kind==='pulse'?[sx(f.x),ground-49]:muzzle;
       for(const [a,b] of f.points){
         const end=[sx(a),ground+b];blink(prev,end,age);
         gleam(c,...end,66,'#78dafe',.89);prev=end;
       }
     }else if(f.kind==='prize'){
       reveal(f,r);
     }else if(f.kind==='loot'){
       const u=clip((r-.38)/.62),mx=x+(W*.695-x)*u*u,
          hop=f.field?23:82,my=ground-(f.field?14:43)-sin(Math.PI*min(1,r*2))*hop+u*u*(H-ground+91);
       c.globalAlpha=clip((1-r)*8);
       const k=(f.field?.4:.61)*(1-u*.52);
       gleam(c,mx,my,118*k,f.col,.69);
       stamp(c,'case',mx,my+32*k,k);
       line(c,[[mx-33*k,my+7*k],[mx+32*k,my+7*k]],f.col,4);
     }else if(f.kind==='press'){
       const d=42*(1-(1-r)**2);c.globalAlpha=1-r;
       for(let j=-2;j<3;j++){
         const sn=sin(j*.32),cs=cos(j*.32),h=d+(j?19:31)*(1-r);
         line(c,[[x+cs*d,y+sn*d],[x+cs*h,y+sn*h]],j?'#ffae46':'#fff4aa',4*(1-r)+1);
       }
     }else if(f.kind==='boot'){
       const a=1-r,u=1-a*a;
       c.globalAlpha=a;
       gleam(c,x,y,49,'#ff9e38',.35*a);
       for(let j=-2;j<3;j++){
         const angle=j*.6-(f.low?.08:.22),dx=cos(angle),dy=sin(angle);
         const d=11+34*u,h=d+(14+8*(j%2===0))*a;
         line(c,[[x+dx*d,y+dy*d],[x+dx*h,y+dy*h]],j%2?'#ff8b38':'#fff3aa',1+3*a);
       }
       if(!low){
         c.lineWidth=.8+3*a;c.strokeStyle='#fff7c0';
         c.beginPath();c.arc(x+19*u-29,y+32,43+u*5,-1.98,-.45);c.stroke();
       }
     }else if(f.kind==='ram'){
       const w=clip(age*2.7),d=94*(1-(1-w)**3)+15;
       c.globalAlpha=1-w;
       gleam(c,x,y,86,'#64f8db',.54);
       c.strokeStyle='#a4fff8';c.lineWidth=(1-w)*7+1;
       c.beginPath();c.arc(x+5,y,d,-1.16,1.16);c.stroke();
       for(let i=-1;i<=1;i++)line(c,[[x-88-37*w,y+i*20],[x+d*.5,y+i*27]],i?'#62efcf':'#f9ffdc',3);
     }else if(f.kind==='slam'){
       const u=clip(age*2.3);
       c.globalAlpha=1-u;
       const col=f.miss?'#92ffec':'#ff815a';
       oval(c,x,y,48+185*u,6+17*u,col+'7a');
       for(let i=-4;i<=4;i++){
         const a=x+i*(32+15*u),b=y+10*sin(i*7.15);
         poly(c,[[a-9,b],[a+31*i*u,b-(36+21*cos(i*4))*u],[a+9,b+3]],col);
       }
     }
     c.restore();
   }
   for(const q of particles){
     const x=sx(q.x),y=ground+q.y;
     c.globalAlpha=clip(1.42-1.42*q.t/q.life);
     if(q.what===2)line(c,[[x,y],[x+5*cos(q.t*18),y+5*sin(q.t*18)]],'#ffd785',3.3);
     else if(q.what===3)oval(c,x,min(y,ground+3),q.width*(1+3*q.t),q.width*.78,q.col+'a0');
     else if(q.what===4){line(c,[[x-3,y],[x+3,y]],q.col,2.3);line(c,[[x,y-3],[x,y+3]],q.col,2.3);}
     else line(c,[[x,y],[x-q.vx*(q.what?.02:.041),y-q.vy*.026]],q.col,q.width);
   }
   c.globalAlpha=1;
 }
 function zones(s){
   if(s.phase!=='battle')return;
   const obj=D.danger(s);
   if(obj){
     const left=sx(obj.lo),right=sx(obj.hi),y=ground;
     const safe=D.safe(s.p,obj),r=obj.u;
     c.save();
     const col=safe?'#ffa533':'#ff4034';
     poly(c,[[left+3,y-17],[right-8,y-17],[right+14,y+23],[left-3,y+23]],col+'75',col,3);
     for(let x=left+22;x<right-16;x+=24)line(c,[[x-13,y+20],[x+11,y-14]],'#ffdb976a',6);
     line(c,[[left,y-36],[left,y+22]],'#fff3bd',3.3);
     line(c,[[right,y+23],[right-(right-left)*r,y+23]],'#ffe99f',4.5);
     if(safe)oval(c,X,y+5,53,14,'#5ffada51');
     else if(!obj.blocked&&!(D.returning(s)&&obj.band===s.boss?.zone)&&!(s.p.swing?.catchable&&obj.type==='vault')){
       // When the safe edge is off-screen the two chevrons still point at it.
       const d=obj.side||-1,origin=(d===1?right:left)+(12+sin(clock*9)*3)*d;
       const lead=d<0?clip(min(origin,X-59),30,W-16):clip(max(origin,X+58),16,W-33);
       for(let j=0;j<2;j++){
         const x=lead+j*17*d;
         line(c,[[x-3*d,y-9],[x+6*d,y+1],[x-3*d,y+12]],'#fffada',6);
       }
     }
     c.restore();
   }
   for(const h of s.hazards){
     if(h.type==='drum'||h.type==='lid'||h.type==='slab')continue;
     const x=(sx(h.low)+sx(h.high))*.5,acid=h.type==='spit'||h.type==='acid';
     if(h.left>0){
       const r=h.age/h.span,from=sx(h.from);
       if(h.type==='shock'){
         const floor=sx(h.high)-(sx(h.high)-sx(h.low))*r;
         oval(c,floor,ground+3,45,11,'#ff994787');
         for(let j=0;j<3;j++){
           const at=floor-22+j*21;
           line(c,[[at-8,ground+8],[at+2,ground-14-10*cos(j*19+r*17)]],'#ffb456',4);
         }
       }else if(h.type==='shot'){
         if(h.z.id==='general_z'){
           // The saber is a signal to the battery. The strike comes from
           // above, following a fixed path through the original reticle.
           if(h.left<=11){
             const u=1-h.left/Math.min(11,h.span),ax=x+118*(1-u),ay=ground-87-250*(1-u);
             if(!low)line(c,[[ax+39,ay-83],[ax,ay]],'#ffd07890',6);
             line(c,[[ax+14,ay-30],[ax,ay]],'#1c1425',12);
             line(c,[[ax+12,ay-26],[ax,ay]],'#d95a2e',7);
             line(c,[[ax+9,ay-20],[ax+3,ay-6]],'#ffdb80',4);
           }
         }else if(h.z.id==='overlord'){
           if(h.left<=6){
             const a=pos(h.z)-18,b=ground-95;
             line(c,[[a,b],[x,ground-87]],'#ff671aa0',10);
             line(c,[[a,b],[x,ground-87]],'#ffec9c',3.3);
           }
         }else if(h.left<=5)line(c,[[from,ground-106],[x,ground-86]],'#ffec9c',2.8);
       }else{
         const ax=from+(x-from)*r,ay=ground-(1-r)*119-sin(r*Math.PI)*93-6;
         gleam(c,ax,ay,38,'#a8ff36');
         if(h.z.id==='plague_doc'){
           c.save();c.translate(ax,ay);c.rotate(-4.3*r);
           line(c,[[0,-6],[0,-19]],'#201328',11);line(c,[[0,-7],[0,-19]],'#c5fc9e',6);
           line(c,[[-5,-19],[5,-19]],'#6c3325',6);line(c,[[-5,-18],[5,-18]],'#ffb85b',3);
           oval(c,0,0,12,14,'#20152b');oval(c,0,0,10,12,'#b3dc76');
           oval(c,0,2,8,8,'#75ae32');oval(c,-3,-5,2.4,4,'#ffffbe');
           c.restore();
         }else{
           oval(c,ax,ay,13,9,'#94ec29',.4);
           oval(c,ax-3,ay-2,7,5,'#fff5b3');
         }
       }
     }else{
       const w=(sx(h.high)-sx(h.low))*.5;
       oval(c,x,ground,w,11,acid?'#8bff4980':'#ff6428b2');
       for(let j=0;j<8;j++){
          const a=x+(j/4-1)*w,b=(clock*1.63+j*.49)%1;
          oval(c,a,ground-b*46,6*(1-b)+1,13*(1-b)+2,acid?'#abff57c5':'#ffd84ad9');
       }
     }
   }
 }
 // Keep the steel drum on the same road plane as the fighters. The
 // velocity drops with friction, leaving a short fuse at the end of the roll.
 function drums(s,post){
   for(const h of s.hazards){
     if(h.type!=='drum'||h.dead)continue;
     const scale=clip(zoom,.9,1.08),age=h.age+post;
     const k=clip(age/(h.span-17)),move=k*(1.55-.55*k),t=clip(age/h.span);
     const spot=sx(h.to),origin=h.z?.def.boss?sx(h.from):max(sx(h.from),W+54);
     const x=spot+(origin-spot)*(1-move);
     const spin=(move-1)*(h.z?.def.boss?h.from-h.to:W+54-(X+106*scale))/(33*scale);
     if(x<=W+78&&x>=-78)ZDrum.draw(c,{x,y:ground+17,scale,angle:-spin-1.6,t:clock,heat:t,low});
   }
 }
 function scopeMark(s){
   if(s.phase!=='battle'||s.p.reload>25||s.p.shot>25||s.p.swing)return;
   const z=D.sight(s);
   if(!z)return;
   const x=pos(z),y=ground+chest(z),f=1-clip(max(s.p.shot,s.p.reload)/25);
   if(x<0||x>W-7)return;
   const radius=clip(19*zoom,15,23)*(1.42-.42*f);
   c.save();c.translate(x,y);c.globalAlpha=.73+.27*f;
   c.beginPath();
   for(let j=0;j<4;j++){
     const a=j*Math.PI*.5,dx=cos(a),dy=sin(a);
     c.moveTo(dx*(radius-4),dy*(radius-4));c.lineTo(dx*(radius+5),dy*(radius+5));
     const b=a+.205;
     c.moveTo(radius*cos(b),radius*sin(b));c.arc(0,0,radius,b,a+1.366);
   }
   c.lineWidth=6;c.strokeStyle='#171329';c.stroke();
   c.lineWidth=2.85;c.strokeStyle=f>.7?'#fff988':'#9cffff';c.stroke();
   c.fillStyle='#ff9521';c.beginPath();c.arc(0,0,3.55,0,Math.PI*2);c.fill();c.strokeStyle='#fffbcf';c.lineWidth=1.6;c.stroke();
   c.restore();
 }
 function floating(s){
   const obj=s.phase==='battle'&&D.danger(s);
   if(obj){
     const safe=D.safe(s.p,obj);
     // The shrinking sight stays on the marked patch of pavement, including
     // after Alex steps away. A second lock is a fresh target, not a homing shot.
     if(obj.type==='shot'){
       const cx=sx((obj.lo+obj.hi)*.5),cy=ground-87,size=low?20:19+(1-obj.u)*16;
       const color=safe?'#ffbf6a':'#ff5743';
       c.save();
       c.globalAlpha=safe?.71:.97;c.lineCap='round';
       for(let i=0;i<4;i++){
         const a=.5*Math.PI*i;
         for(let j=0;j<2;j++){
           c.beginPath();c.arc(cx,cy,size,a+.24,a+1.33);
           c.strokeStyle=j?'#ffe9b2':'#370e27';c.lineWidth=j?2:4.7;c.stroke();
         }
         line(c,[[cx+cos(a)*(size-6),cy+sin(a)*(size-6)],[cx+cos(a)*(size+5),cy+sin(a)*(size+5)]],color,3.8);
       }
       oval(c,cx,cy,3,3,color);
       c.restore();
     }
     c.save();c.lineJoin='round';
     const y=ground+18;
     poly(c,[[X-9,y+8],[X,y-4],[X+9,y+8]],safe?'#66ffee':'#fffad3','#181023',2);
     c.restore();
   }
   if(!labels.length)return;
   c.save();c.textAlign='center';c.lineJoin='round';c.lineWidth=4.5*textScale;
   c.font='900 '+round(19*textScale)+'px Golos';
   for(const b of labels){
     const t=(clock-b.time)/.69,y=ground+b.y*zoom-52*(1-(1-t)**2);
     const x=clip(sx(b.x),52,W-55);
     c.globalAlpha=clip((1-t)*2.2);c.strokeStyle='#211126';c.fillStyle=b.col;
     c.strokeText(b.units+b.n,x,y);c.fillText(b.units+b.n,x,y);
   }
   c.restore();
 }
 // A single strip is enough for the full-height hit flash. This avoids compiling
 // a new full-screen gradient during the very first hit on a mobile GPU.
 let injury=null;
 function injuryStrip(){
   if(injury)return injury;
   injury=staging(1024,4);
   const cx=injury.getContext('2d'),g=cx.createLinearGradient(0,0,1024,0);
   g.addColorStop(0,'#ff3635');g.addColorStop(1,'#ff292800');
   cx.fillStyle=g;cx.fillRect(0,0,1024,4);return injury;
 }
 function beacon(s,post){
   const b=s.beacon;
   const energy=clip((b.end-s.tick-post)/b.span),u=clock;
   const scale=clip(textScale*.92,.9,1.28);
   const cx=sx(b.x),left=cx<31*scale;
   const x=clip(cx,31*scale,W-31*scale),y=ground+13;
   c.save();
   if(left){
     // During a retreat the transmitter itself stays anchored to the road.
     // Point to it from the edge while it is outside the optical field.
     c.translate(25,y-48);const w=low?0:4*sin(11*u);
     for(const a of [0,12]){
       line(c,[[a+w,-13],[a+w-10,0],[a+w,13]],'#113d43',10);
       line(c,[[a+w,-13],[a+w-10,0],[a+w,13]],'#7effd3',5);
     }
     c.restore();return;
   }
   c.globalAlpha=clip(energy*8,.58,1);
   c.save();c.translate(x,y);c.scale(scale,scale*.32);
   c.fillStyle='#22ffb852';c.beginPath();c.arc(0,0,40,0,Math.PI*2);c.fill();
   c.strokeStyle='#0c2438';c.lineWidth=7;c.stroke();
   c.beginPath();c.arc(0,0,40,-Math.PI*.5,Math.PI*(energy*2-.5));
   c.strokeStyle=energy<.22?'#ffcd72':'#83ffcf';c.lineWidth=4;c.stroke();
   c.restore();
   gleam(c,x,y-28,59*scale,'#37f8b1',.36);
   ZBeacon.draw(c,{x,y,scale,t:u,low,energy});
   const h=y-scale*(76+(low?0:4*sin(u*9)));
   line(c,[[x-9,h-7],[x,h],[x+9,h-7]],'#102030',8);
   line(c,[[x-9,h-7],[x,h],[x+9,h-7]],'#a9ffdb',4);
   c.restore();
 }
 function delivery(s,post){
   const q=s.delivery;
   if(!q)return;
   const t=(s.tick+post-q.start)/123;
   if(t<=0||t>=1)return;
   const scale=clip(min(W/630,(ground-30)/284),.62,1.08);
   // In flight, lead Alex. On impact the crate stays on its road marking.
   const a=clip(t/.41),dx=q.landed?q.at-s.p.x:0;
   const lead=q.landed?q.lead:clip(s.p.vx,0,234)*.54*a;
   const x=X+129*scale+lead+(1-a)*67+dx,y=ground+22;
   if(x<-99*scale||x>W+99*scale)return;
   ZAirArt.draw(c,{x,y,t:low?.79:t,scale,color:F.rarities[q.rare].col,kind:q.kind});
 }
 // The satchel is attached to the runner's animated spine. Work in the
 // same local frame as the jacket so it follows the lean and footfall.
 function carrierPack(f){
   const b=f.p,hip=b.root,ax=(b.upper0.x+b.upper1.x)*.5,ay=(b.upper0.y+b.upper1.y)*.5;
   const a=Math.atan2(ax-hip.x,hip.y-ay),bx=hip.x+(ax-hip.x)*.78+24*cos(a),by=hip.y+(ay-hip.y)*.78+24*sin(a);
   c.save();c.translate(bx,by);c.rotate(a*.8);
   gleam(c,0,0,33,'#ffb537',.78);
   ZAirArt.badge(c,{kind:'kit',scale:.48,color:'#ffca45'});
   c.restore();
 }
 function courier(s,post){
   const b=s.chase,z=b.z,age=s.tick-s.phaseAt+post;
   const x=pos(z),y=ground+dy(z);
   if(b.state==='escape')grate({x:z.x,t:clock-(z.rise+9)/60,offset:y-ground});
   if(z.rise>=24)return;
   if(!z.rise&&(!z.dead||z.fall+post<41))shadow(c,x,y,z.def.height*actorDepth(z),floorSun,z.fall/49);
   if(!z.dead||z.fall+post<56)zombie(z,post);
   if(b.state==='run'){
     const left=clip((b.end-8-s.tick-post)/80),yy=y-183;
     c.save();
     c.globalAlpha=clip((age+1)/7);
     // A short countdown also indicates which moving object can be reached.
     line(c,[[x-38,yy],[x+38,yy]],'#18132d',10);
     if(left>0)line(c,[[x-38,yy],[x-38+76*left,yy]],left<.27?'#ff8b38':'#ffce4d',5);
     const f=yy+10+(low?0:3*sin(age*.18));
     line(c,[[x-9,f-3],[x,f+3],[x+9,f-3]],'#20102a',8);
     line(c,[[x-9,f-3],[x,f+3],[x+9,f-3]],'#ffdd66',4);
     c.restore();
   }
   if(b.state==='caught'){
     const u=clip((s.tick-b.at+post)/27);
     if(u<1){
       const w=sin(u*Math.PI),a=X+76*(1-u),h=ground-112-95*w;
       c.save();c.globalAlpha=clip((1-u)*5);c.translate(a,h);c.rotate(-w*.63);
       gleam(c,0,0,65,'#ffc251',.82);
       ZAirArt.badge(c,{scale:.72+.08*w,kind:'kit',color:'#ffca45'});c.restore();
     }
   }
 }
 function render(s,post=0){
   if(!canvas.width||!rack[p.activeWeaponId])return;
   global.SetPiece.startFrame();
   const t=clock;
   const id=p.activeWeaponId,item=s.book.guns[id];
   const level=ZParts.paintLevel(item?.rare);
   if(rack[id].level!==level){
     const gun=ZParts.badge(id,level);
     rack[id]={image:gun,level,aspect:gun.width/gun.height};
   }
   cam=s.p.x;if(march!==s.round&&(view||W<950))frameGroup(s);project();
   const cargo=s.truck?global.ConvoyPaint.frame(s,post,W,H,ground,X,textScale):null;
   if(cargo){X=cargo.x;cargo.low=low;}
   const shock=low?0:shake;
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   c.save();c.translate(shock,low?0:shockSpeed*.48);
   env.cameraX=p.x-(X-baseX);env.time=t;env.player.x=p.x;
   floorSun=drawMap(c,env,W,H,t,s);
   if(cargo)global.ConvoyPaint.transport(c,cargo);
   for(const f of fx)if(f.kind==='grate')grate(f);
   if(s.delivery)delivery(s,post);
   const draw=s.zombies.filter(z=>pos(z)<W+170&&(!z.dead||z.fall+post<56)).sort((a,b)=>a.depth-b.depth||Number(b.dead)-Number(a.dead)||b.x-a.x);
   shadow(c,X,ground,162,floorSun);
   for(const z of draw)if(!z.rise&&(!z.dead||z.fall+post<41)){
     if(z.scatter)c.globalAlpha=1-clip((z.fall/z.fallLength-.34)/.86);
     shadow(c,pos(z),ground+floorAt(z),z.def.height*actorDepth(z),floorSun,z.fall/49,floorAt(z)-dy(z));
     if(z.scatter)c.globalAlpha=1;
   }
   for(const z of draw)if(z.dead)zombie(z,post,s.boss);
   zones(s);
   for(const f of fx)if(f.kind==='lid')flyingCover(f,s,post);
   // A narrow ground cue shows which body is about to connect. It never
   // paints over the planted legs or the faces. The game checks the miss.
   const swiping=global.Breakthrough.firstSwing(s);
   if(swiping){
     const u=clip(swiping.attack/swiping.strike),x=pos(swiping),y=ground+floorAt(swiping)+3;
     const c1='#ff9452',c2='#ffe29e',alpha=low?.85:.78+.20*sin(u*TAU*1.35);
     c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
     c.beginPath();c.ellipse(x,y,74,13.4,0,0,TAU);c.fillStyle='#ff4d343b';c.fill();
     c.strokeStyle='#ff6549';c.lineWidth=2.8;c.stroke();
     c.beginPath();c.ellipse(x,y,74,13.4,0,0,TAU*u);c.strokeStyle='#ffe093';c.lineWidth=3.2;c.stroke();
     if(!s.p.intent){
       for(let i=0;i<2;i++){
         const q=max(38,X-80-(low?0:8*sin(u*Math.PI)))-i*19;
         line(c,[[q,ground-6],[q-11,ground+3],[q,ground+11]],i?c1:c2,4.4);
       }
     }
     c.restore();
   }
   for(const f of fx)if(f.kind==='metal'&&(!f.d||f.flung!=null))metal(f,s,post);
   // Alex keeps the near edge of his lane. A heavy's extended arm would
   // otherwise hide his entire face, gun and planted leg at contact.
   for(const z of draw)if(!z.dead&&!nearLane(z))zombie(z,post,s.boss);
   if(s.chase)courier(s,post);
   for(const f of fx)if(f.kind==='metal'&&f.d&&f.flung==null)metal(f,s,post);
   if(cases.length)brass();
   if(s.hazards.length)for(const h of s.hazards)slabFlight(h,post);
   if(s.p.hooked&&s.p.vx>53){
     const length=clip(abs(s.p.vx)*.11,14,83);
     for(const side of [-1,1]){
       const y=ground+2+side*6;
       line(c,[[X-19-length,y],[X-17,y-2]],'#532f4999',5);
       line(c,[[X-13-length*.65,y],[X-17,y]],'#ffca70ae',2);
     }
   }
   if(cargo)global.ConvoyPaint.packages(c,cargo,false);
   const muzzle=renderHero(t);
   if(cargo)global.ConvoyPaint.packages(c,cargo,true);
   for(const z of draw)if(!z.dead&&nearLane(z))zombie(z,post,s.boss);
   if(s.phase==='battle'&&s.p.counterUntil>s.tick){
     const u=low?1:.86+.14*cos(t*22);
     gleam(c,muzzle[0],muzzle[1],42*u,'#ffae22',.78);
     pop(muzzle[0],muzzle[1],10*u,t*6,'#fff6a6',5);
   }
   if(s.hazards.length)drums(s,post);
    if(s.beacon&&s.phase==='battle')beacon(s,post);
   for(const f of fx)if(f.kind==='deck')deckHit(f);
   if(s.cfg.def.scope)scopeMark(s);
   shot(muzzle);effects(muzzle,s.chase);floating(s);
   if(flash>.02&&!low){
     c.globalAlpha=.6*flash;c.drawImage(injuryStrip(),0,0,W*.4,H);c.globalAlpha=1;
   }
   if(s.info.zone.key==='pier'||s.info.zone.key==='docks')for(let at=512-((env.cameraX*1.14%1214)+1214)%1214;at<W+60;at+=1214){
     stamp(c,'near',at,ground+267,.97);
   }
   if(cargo)global.ConvoyPaint.signs(c,cargo);
   c.restore();global.SetPiece.finishFrame();
 }
 function repaint(s){
   p.activeWeaponId=s.p.gun;
   p.reloadTotal=s.cfg.reload/60;
   render(s);
 }
 reset();resize();
 return {resize,reset,update,render,repaint};
}
global.ZScene={bolt,make,load,ensure,used,models:()=>Object.keys(bank)};
})(window);
