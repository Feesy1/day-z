// Optional hold-to-fire demonstration in the armoury. No second game, time
// source for the live run, storage writes or item rolls are started here.
(function(root){
 'use strict';
 const {min,max,sin,cos,PI}=Math,ta=2*PI;
 const D=Breakthrough;
 let active=null;
 const circle=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,ta);c.fill();};
 function line(c,x,y,u,v,col,size=1){
   c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function backdrop(w,h,dpr){
   const b=document.createElement('canvas');
   b.width=Math.round(w*dpr);b.height=Math.round(h*dpr);
   const c=b.getContext('2d',{alpha:false});
   c.scale(dpr,dpr);
   const sky=c.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,'#1c1c37');sky.addColorStop(.8,'#594456');sky.addColorStop(1,'#302b47');
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   const deck=h*.78;
   for(let y=h*.18;y<deck;y+=max(4,h*.047))line(c,0,y,w,y,'#221b3569',1.45);
   for(let i=0;i<6;i++){
     const x=w*(.06+i*.183);
     line(c,x,h*.11,x,deck,'#17152a80',h*.048);
     line(c,x+h*.017,h*.11,x+h*.017,deck,'#71799940',1.4);
     for(let q=1;q<=2;q++)circle(c,x,deck-q*h*.21,h*.008,'#77667e');
   }
   for(let i=0;i<3;i++){
     const x=w*(.19+i*.318),size=w*.12,y=h*.215;
     const pool=c.createRadialGradient(x,y,0,x,y,size*1.65);
     pool.addColorStop(0,'#ffc1776e');pool.addColorStop(.69,'#ffb05a19');pool.addColorStop(1,'#ffaf5900');
     c.fillStyle=pool;c.fillRect(x-size*2,y-2,4*size,deck-y);
     line(c,x-size*.54,y-1,x+size*.54,y-1,'#17152d',h*.05);
     line(c,x-size*.45,y+1,x+size*.45,y+1,'#ffe9b8',max(1.7,h*.015));
   }
   line(c,0,deck,w,deck,'#12162c',h*.068);
   line(c,0,deck-h*.028,w,deck-h*.028,'#ffa858',1.2);
   for(let x=0;x<w;x+=h*.38)line(c,x,deck,x+(x-w*.44)*.29,h,'#20193494',1.2);
   for(let i=0;i<2;i++)line(c,0,deck+h*(.07+i*.13),w,deck+h*(.07+i*.13),'#251c37',2);
   c.fillStyle='#0c1123e2';c.fillRect(0,0,w,h*.167);
   return b;
 }
 function stand(c,d,r,y,base,t){
   const lag=(t-d.last)/60;
   const wobble=lag<.52?Math.exp(-lag*8)*sin(lag*28)*.29:0;
   c.save();c.translate(d.x,base);
   c.fillStyle='#0b0c1a8c';c.beginPath();c.ellipse(r*.29,r*.09,r*1.42,r*.19,0,0,ta);c.fill();
   c.rotate(wobble);
   const h=y-base;
   line(c,0,0,0,h,'#141325',r*.37);line(c,0,0,0,h,'#7c718b',r*.195);
   line(c,-r*.54,0,r*.54,0,'#18142a',r*.31);line(c,-r*.48,-r*.08,r*.46,-r*.08,'#bf986b',r*.08);
   c.translate(0,h);c.scale(1,max(.7,1-wobble));
   circle(c,r*.075,r*.13,r*1.06,'#131227');circle(c,0,0,r*1.04,'#1c1a31');
   circle(c,0,0,r*.92,'#ffdda0');circle(c,0,0,r*.8,'#9b3646');
   circle(c,0,0,r*.56,'#e1c29f');circle(c,0,0,r*.34,'#ac3247');
   circle(c,0,r*.04,r*.14,'#291c32');
   if(lag<.095)circle(c,0,0,r*.95,'rgba(255,244,181,'+(.88-lag*8)+')');
   c.restore();
 }
 function createView(canvas,s,rare,w,h){
   const dpr=min(2,max(1.5,root.devicePixelRatio||1));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   const c=canvas.getContext('2d',{alpha:false});
   const bg=backdrop(w,h,dpr),id=s.cfg.gun;
   const level=ZParts.paintLevel(rare),image=ZParts.badge(id,level);
   const coverArt={image,level,aspect:image.width/image.height};
   const p={x:0,vx:0,facing:1,animDir:1,activeWeaponId:id,shotIdleTimer:1,raise:1,
     reloadTotal:s.cfg.reload/60,_moveBlend:0,_leanBlend:1,kickPhase:0,shotKickAnim:0,muzzleFlash:0};
   const height=min(h*.67,w*.35),scale=AlexMotion.scale*height/142*1.04;
   const floor=h*.932,origin=w*.169,r=min(w*.066,height*.21);
   const targetY=floor-height*.592;
   const targets=s.zombies.map((z,i)=>({x:w*(.542+.178*i),last:-1e4,total:0,hp:z.hp,hit:0}));
   const small=max(10,min(14,h*.095)),font=small+'px Arial,sans-serif';
   let sum=0,last=-1e4,shot=null;
   function draw(){
     const t=s.tick,now=t/60;
     c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
     c.drawImage(bg,0,0,w,h);
     c.lineCap='round';
     for(const d of targets)stand(c,d,r,targetY,floor,t);
     c.fillStyle='#100f24a6';c.beginPath();c.ellipse(origin,floor,height*.54,height*.068,0,0,ta);c.fill();
     c.save();c.translate(origin,floor);c.scale(scale,scale);
     const pose=Alex2D.illustration(c,{player:p,time:now,moving:false,height:237,moveBlend:0,leanBlend:1,coverArt});
     c.restore();
     const [a,b]=pose.muzzle,dx=origin+scale*a,dy=floor+scale*b;
     const age=t-last;
     if(shot&&age<=4){
       const length=min(1,(age+1)*.52),distant=targets[shot.victims.length-1];
       c.globalAlpha=1-age*.2;
       const n=id==='spas12'||id==='doublebarrel'?5:1;
       for(let j=0;j<n;j++){
         const y=targetY+(j-(n-1)/2)*r*.35;
         const x=dx+(distant.x-dx)*length;
         line(c,dx,dy,x,y,'#ff8a2888',height*.046);
         line(c,dx,dy,x,y,id==='crossbow'?'#9df4ff':'#fff6b8',max(.85,height*.014));
       }
       if(id!=='crossbow'){
         c.fillStyle='#ffae30';c.beginPath();c.moveTo(dx,dy-height*.045);
         c.lineTo(dx+height*.22,dy);c.lineTo(dx,dy+height*.05);c.closePath();c.fill();
         circle(c,dx,dy,height*.046,'#fff6c1');
       }
       c.globalAlpha=1;
     }
     const size=max(10,min(w*.041,h*.103,16));
     for(const d of targets){
       const age=t-d.last;
       if(age<15){
         for(let j=0;j<7;j++){
           const a=j*2.39+t*.003+d.last,x=d.x+r*age*.142*cos(a),y=targetY+r*(age*.108*sin(a)+age*age*.004);
           c.globalAlpha=1-age/15;
           line(c,x,y,x-r*.38*cos(a),y-r*.27*sin(a),j%2?'#ffb145':'#fff8c4',max(1,h*.012));
         }
         c.globalAlpha=1;
       }
       if(d.total){
         c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px Arial,sans-serif';
         const y=targetY-r*1.57-max(0,7-age)*.55;
         c.fillStyle=age<6?'#fff5b4':age<40?'#ffcf70':'#fff0cc';
         c.lineWidth=3;c.strokeStyle='#1b1229';c.lineJoin='round';
         const txt=d.hit.toLocaleString('ru-RU');
         c.strokeText(txt,d.x,y);c.fillText(txt,d.x,y);
       }
     }
     c.textAlign='left';c.textBaseline='middle';c.font='800 '+font;
     c.fillStyle='#ffc45d';c.fillText('ТИР',w*.023,h*.086);
     const label='Урон '+sum.toLocaleString('ru-RU');
     c.fillStyle='#fff5de';c.fillText(label,w*.023+small*2.7,h*.086,w*.375);
     c.textAlign='right';
     c.fillStyle=s.p.reload?'#ffcd75':'#bdeeff';
     c.fillText(s.p.reload?'Перезарядка':(s.cfg.def.mag-s.p.round)+' / '+s.cfg.def.mag,w*.975,h*.086,w*.375);
     if(s.p.reload)line(c,w*.65,h*.156,w*(.65+.32*(1-s.p.reload/s.cfg.reload)),h*.156,'#ffc154',2);
   }
   function step(){
     const v=s.p;
     p.shotKickAnim=max(0,p.shotKickAnim-1/12);p.muzzleFlash=max(0,p.muzzleFlash-1/60);
     p.reloading=v.reload>0;p.reloadTimer=(v.reload||0)/60;
     for(const e of s.events){
       if(e.type==='shot'){
         shot=e;last=s.tick;if(!e.again)p.cycleAt=s.tick;
         p.shotKickAnim=1;p.muzzleFlash=.07;p.kickPhase++;
         ZSound.event(s,{...e,z:{plate:true}});
       }else if(e.type==='loading')ZSound.event(s,e);
     }
     for(const z of s.zombies){
       const d=targets[z.serial],damage=d.hp-z.hp;
       if(damage){
         sum+=damage;d.hit=damage;d.total+=damage;d.hp=z.hp;d.last=s.tick;
       }
     }
     const cycling=p.reloading?1:(s.tick-(p.cycleAt??-65))/60;
      p.pumpCycleAnim=id==='spas12'?min(1,cycling/.46):0;
      p.boltCycleAnim=id==='sniper'?min(1,cycling/.53):0;
      AlexMotion.advance(p,0,1/60,{time:s.tick/60,zombies:[]});
     p._lowAim={angle:0,id,dir:1};
   }
   return {draw,step};
 }
 function stop(){
   if(!active)return;
   cancelAnimationFrame(active.frame);active.canvas.remove();
   active.el.classList.remove('firing');
   active=null;ZSound.quiet(true);
 }
 // Run the two triggers side by side. Only the selected three-target
 // lane is drawn or audible. A shield here cannot break, so the armoured
 // column measures points of health plus armour against the same cover.
 function trainer(cfg,held){
   const lane=(weapon,n,plate=0)=>{
     const s=D.rangeState(weapon,n,plate);
     s.p.shot=1;
     return s;
   };
   const rows=(held&&held.gun!==cfg.gun?[held,cfg]:[cfg]).map(w=>[
     lane(w,1),lane(w,1,1e12),lane(w,3)
   ]);
   const actual=rows[rows.length-1][2];
   const total=lane=>Object.values(lane.hits).reduce((sum,value)=>sum+value,0);
   function tick(pressed){
     let changed=false;
     for(const row of rows)for(const state of row){
       const continueBurst=state.cfg.gun==='ak47'&&state.p.round%3!==0;
       D.rangeTick(state,pressed||continueBurst);
       if(state.events.length)changed=true;
     }
     return changed;
   }
   function scores(){
      return rows.map(([one,shield,line])=>[one.cfg.gun,total(one),total(line),total(shield)]);
   }
   return {actual,tick,scores};
 }
 function begin(el,cfg,rare,held,report){
   const area=el.closest('.gunFocus'),data=area.querySelector('.gunData');
   const a=el.getBoundingClientRect(),b=data.getBoundingClientRect(),ref=area.getBoundingClientRect();
   const side=b.left>=a.right-1,w=Math.round((side?b.right:a.right)-a.left),h=Math.round(a.height);
   const canvas=document.createElement('canvas');
   canvas.setAttribute('aria-hidden','true');
   canvas.className='practiceScreen';
   Object.assign(canvas.style,{left:(a.left-ref.left-area.clientLeft)+'px',top:(a.top-ref.top-area.clientTop)+'px',width:w+'px',height:h+'px'});
   area.append(canvas);el.classList.add('firing');
   const sim=trainer(cfg,held),s=sim.actual;
   const view=createView(canvas,s,rare,w,h);
   const run=active={canvas,el,frame:0,id:null,until:0,tick:()=>s.tick};
   let then=null,left=1000/60;
   ZSound.quiet(false);
   function animate(now){
     if(active!==run)return;
     if(!el.isConnected||document.hidden){stop();return;}
     if(then!==null)left+=min(100,now-then);
     then=now;
     let dirty=false,fired=false;
     while(left>=1000/60){
       const pressed=run.id!==null||run.edge;run.edge=false;
       if(sim.tick(pressed))fired=true;
       view.step();dirty=true;left-=1000/60;
     }
     if(dirty)view.draw();
     if(fired&&report)report(sim.scores());
     if(run.id===null&&s.tick>=run.until){stop();return;}
     run.frame=requestAnimationFrame(animate);
   }
   run.frame=requestAnimationFrame(animate);
   return run;
 }
 function bind(el,cfg,rare,held,report){
   function press(id){
     if(active&&active.el!==el)stop();
     const run=active||begin(el,cfg,rare,held,report);
     run.id=id;run.edge=true;
   }
   function release(id){
     if(active?.el!==el||active.id!==id)return;
     active.id=null;active.until=active.tick()+88;
   }
   el.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return;
     el.setPointerCapture?.(e.pointerId);press(e.pointerId);
   });
   for(const event of ['pointerup','lostpointercapture'])el.addEventListener(event,e=>release(e.pointerId));
   el.addEventListener('pointercancel',stop);
   el.addEventListener('contextmenu',e=>e.preventDefault());
   el.addEventListener('keydown',e=>{
     if(e.code!=='Space'&&e.code!=='Enter')return;
     e.preventDefault();if(!e.repeat)press('key');
   });
   el.addEventListener('keyup',e=>{
     if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release('key');}
   });
   el.addEventListener('blur',()=>release('key'));
   el.addEventListener('click',e=>{
     if(!e.detail&&active?.el!==el){press('key');release('key');}
   });
 }
 root.addEventListener('blur',stop);
 root.addEventListener('pagehide',stop);
 root.addEventListener('resize',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 root.ZRange={bind,stop,trainer};
})(window);
