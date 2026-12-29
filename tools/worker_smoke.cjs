// node tools/smoke.cjs --worker
// Trace the elbow, knuckles and loaded boot through an actual attack and
// a fall in both directions. All inputs are local to the test page.
'use strict';
const assert=require('node:assert/strict');

module.exports=async function(browser,url){
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ru-RU'});
  const faults=[];
  page.on('pageerror',err=>faults.push(err.message));
  try{
    await page.addInitScript(()=>{
      for(const k of ['AudioContext','webkitAudioContext'])
        Object.defineProperty(window,k,{value:undefined});
      HTMLMediaElement.prototype.play=async function(){this.muted=true};
    });
    await page.goto(url+'?mobile=1&silent=1');
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    const info=await page.evaluate(async()=>{
      const [walker,spitter,fire,...painted]=await Walker2D.prefetch([
        'walker','spitter','firefighter','runner','leaper','scientist','bucket','exploder','tank','riot','hazmat','screamer','raider'
      ]);
      const require=(v,m)=>{if(!v)throw Error(m)};
      const {abs,cos,sin,hypot}=Math;
      const ellipses=[];
      const g=District.layer(450,265);
      const oval=g.ellipse.bind(g);
      g.ellipse=(...args)=>{ellipses.push(args);oval(...args)};
      let total=0,falls=0,contacts=0,impacts=0,slip=0,drift=0,elbows=0;
      function planted(gait,z,time){
        const {legs}=gait;
        require(legs.length===2,'Missing legs');
        const prev=ellipses.length;
        z._paintedPose=gait;
        GroundContact.undead(g,z,time,1);
        for(const leg of legs){
          const a=leg.ankle;
          if(!a||a.hidden||a.lift>12)continue;
          const x=z.x+(a.x+(a.tx||0))*(z.roadScale||1);
          require(ellipses.slice(prev).some(e=>abs(e[0]-x)<.02),'No contact under this boot');
          contacts++;
        }
      }
      function check(rig,row,armed=true){
        require(row.length<=(rig.capacity||14),'Geometry capacity');
        for(const node of row)require(node.slice(1).every(Number.isFinite),'Missing transform '+node[0]);
        for(let i=0;i<2;i++){
          const sleeve=row.find(j=>j[0]==='sleeve'+i),fore=row.find(j=>j[0]==='fore'+i);
          require(!!sleeve===!!fore&&!!sleeve===(armed||!i),'Incomplete arm');
          if(!fore)continue;
          const [u,v]=rig.elbows[i],angle=sleeve[3];
          const dx=sleeve[1]+u*cos(angle)-v*sin(angle),dy=sleeve[2]+u*sin(angle)+v*cos(angle);
          drift=Math.max(drift,hypot(fore[1]-dx,fore[2]-dy));elbows++;
        }
      }
      require(walker.outfits.length===5,'Missing work clothes');
      // Measure the actual outline, not the ankle. A long boot can
      // scrape the ground in the middle of an otherwise valid swing.
      const chase=painted.find(a=>a.rig.key==='runner').rig;
      let flight=0;
      for(const rig of [chase,walker.rig]){
        const actor={x:200,y:224,uniform:0};
        const samples=240;
        for(let i=0;i<samples;i++){
          const pose=InkMotion.sample(rig,{actor,moveBlend:1,walkDistance:i*rig.stride/samples,phaseSeed:0,time:i/60});
          let airborne=true;
          for(const [k,{ankle}] of pose.legs.entries()){
            const [id,,y,r]=pose.find(p=>p[0]==='shoe'+k);
            const clearance=-y-InkBinding.support(rig.pieces[id].edge,r);
            require(abs(clearance-ankle.lift)<.01,'Shadow detached from '+rig.key+' foot');
            if(ankle.planted)require(abs(clearance)<.01,'Unloaded stance');
            if(rig===chase&&ankle.phase>.5&&ankle.phase<.9)
              require(clearance>.25,'Runner drags foot during swing');
            if(clearance<=.2)airborne=false;
          }
          if(airborne&&rig===chase)flight++;
          if(airborne&&rig!==chase)throw Error('Walker lost both contacts');
        }
      }
      require(flight>0,'Missing sprint flight');
      const rigs=[...walker.outfits,...painted];
      for(const [uniform,{rig}] of rigs.entries()){
        require(rig.elbows&&rig.chin,'No articulated arms or jaw '+rig.key);
        require(rig.page.width<=768&&rig.page.height<=512,'Oversized work clothes');
        for(let i=0;i<36;i++){
          const distance=rig.stride*(i+.1)/36;
          const actor={uniform,stepDistance:distance,roadScale:.82,x:210,y:228,facing:-1};
          const opts={actor,phaseSeed:.83+uniform*2.17,flipX:1,time:8,walkDistance:distance,moveBlend:1};
          const draw=change=>InkMotion.sample(rig,{...opts,...change});
          if(rig.coal)actor._heat=i%3;
          const before=draw({});
          if(rig.coal)require(before.some(x=>x[0]==='coal'+i%3),'Incorrect warning level');
          planted(before,actor,8);
          actor._inMeleeRange=true;
          InkMotion.plant(rig,actor,8);
          const mark=actor._attackFooting;
          let last;
          for(let j=0;j<=60;j++){
            const t=j/60,time=8+t*.36;
            const frame=draw({time,moveBlend:Math.exp(-t*5.7),attackLunge:1-t});
            check(rig,frame);total++;
            let fixed=0;
            for(let k=0;k<2;k++){
              const boot=frame.legs[k].ankle;
              const q=boot.x-rig.legs[k].roll(boot.r);
              if(mark.feet[k].planted&&mark.leading!==k)slip=Math.max(slip,abs(q-mark.feet[k].to));
              if(boot.lift<.03)fixed++;
              if(last)require(abs(boot.x-last.legs[k].ankle.x)<6.6,'Foot teleported '+[uniform,i,j,k]);
            }
            if(j>=10||!mark.feet.some(f=>f.landing))require(fixed>=1,'Both soles left the ground at '+[uniform,i,j]);
            if(j===35){require(fixed===2,'Sliding on impact');impacts++;}
            if(j%15===0)planted(frame,actor,time);
            last=frame;
          }
          for(const dir of [-1,1]){
            for(let j=0;j<=16;j++){
              const hasArmor=rig.key!=='riot'&&(rig.key!=='bucket'||i%2===0);
              const frame=draw({previous:before,fall:j/16,fallDir:dir,armLost:i%3===0,hasArmor});
              if(rig.key==='bucket'){
                require(frame.some(p=>p[0]===(hasArmor?'head':'bare')),'Incorrect helmet');
                require(frame.some(p=>p[0]==='jaw'),'Missing jaw under hard hat');
              }
              check(rig,frame,i%3!==0);falls++;
              for(const [id,,y,a] of frame){
                const depth=y+InkBinding.support(rig.pieces[id].edge,a);
                require(depth<.1,'Buried '+id+' '+depth);
                if(j===16&&(id==='head'||id==='bare'||id.startsWith('shoe')))
                  require(depth>-.8,'Floating '+rig.key+' '+id+' '+depth);
              }
            }
          }
        }
        const wire=InkMotion.sample(rig,{actor:{uniform,wire:{progress:.22,age:.14,hang:1}},flipX:1,time:.17});
        const [,,y,a]=wire.find(p=>p[0]==='fore1');
        const x=wire.find(p=>p[0]==='fore1')[1];
        const [hx,hy]=rig.hand||[16.7,34.2];
        const u=hx-rig.elbows[1][0],v=hy-rig.elbows[1][1];
        require(hypot(wire.hook[0]-x-u*cos(a)+v*sin(a),wire.hook[1]-y-u*sin(a)-v*cos(a))<.01,'Lost cable');
        if(!wire.detachable)continue;
        const worn=InkMotion.sample(rig,{actor:{uniform},legCrippled:true,time:1});
        ellipses.length=0;
        planted(worn,{x:200,y:224},1);
        require(ellipses.length===2,'Shadow under missing boot');
      }
      // Trace a complete pickup, full release, ground pound, recovery and
      // shield charge at two scales. Check the path at the hand, not just
      // the shoulder. An angle can be equivalent modulo a full turn while
      // the interpolated wrist jumps through the character's head.
      let paths=0,fastest=0;
      for(const size of [.84,1])for(const dir of [-1,1])for(let i=0;i<8;i++){
        const key=i>4?'riot':'tank';
        const {rig}=painted.find(x=>x.rig.key===key);
        let last,low=-1000;
        for(let j=0;j<=180;j++){
          const u=j/180,time=8;
          const state=[
            {castSlab:{age:u,span:1,dir}},
            {slabRelease:time-.32*u},
            {slamWindup:.48*(1-u)+.0001},
            {_slamAt:time-.345*u},
            {rockWindup:.52*(1-u)+.0001},
            {shieldBashWindup:.48*(1-u)+.0001},
            {shieldBashRush:.42*(1-u)+.0001},
            {exposedTimer:1.55*(1-u)}
          ][i];
          const z={x:212,y:288,facing:dir,armor:j>=90?129:280,maxArmor:280,roadScale:size,...state};
          const frame=InkMotion.sample(rig,{actor:z,time,flipX:-dir,hasArmor:true},size);
          check(rig,frame);paths++;
          const now={};
          for(const [id,x,y,a] of frame){
            const plate=id==='scored'||id==='shield';
            if(!id.startsWith('fore')&&!plate)continue;
            const bottom=y+InkBinding.support(rig.pieces[id].edge,a);
            require(bottom<=.01,'Buried hand or shield '+[i,id,j,bottom]);
            low=Math.max(low,bottom);
            const k=id==='fore0'?[-24,4]:plate?[0,0]:[2,24];
            const at=plate?'shield':id;
            const X=x+cos(a)*k[0]-sin(a)*k[1],Y=y+sin(a)*k[0]+cos(a)*k[1];
            if(last?.[at])fastest=Math.max(fastest,hypot(X-last[at][0],Y-last[at][1]));
            now[at]=[X,Y];
          }
          last=now;
          const [x,y]=frame.knuckles;
          if(key==='riot'){
            const [sx,sy]=frame.shield;
            require(hypot(x-sx,y-sy)<15,'Shield detached');
            require(frame.some(p=>p[0]===(j<90?'shield':'scored')),'Armor damage missing');
          }
          if(z.castSlab){
            const s=z.castSlab;
            require(abs(s.handX-z.x+dir*(x-4)*size)<.01&&abs(s.handY-z.y-(y-7)*size)<.01,'Slab slipped');
            const [X,Y]=RubblePass.held(z,u,s.handX,s.handY,z.x+dir*53,z.y-192,dir,true);
            if(u===1)require(abs(X-z.x-dir*53)+abs(Y-z.y+192)<.01,'Throw release');
            if(u>.2&&u<.82)require(hypot(X-s.handX,Y-s.handY)<.01,'Disconnected pickup');
          }
        }
        if(i===2)require(low>-.2,'Ground pound missed ground');
      }
      require(fastest<6,'Wrist jump '+fastest);
      let forks=0;
      const raider=painted.find(x=>x.rig.key==='raider').rig;
      for(let kind=0;kind<6;kind++){
        let last;
        for(let i=0;i<=240;i++){
          const u=i/240;
          const state=[{lungeWindup:.55*(1-u)+.0001},{lungeRush:.28*(1-u)+.0001},
            {_lungeAt:8-.28-u*.18,exposedTimer:1.55},{},{},{}][kind];
          const row=InkMotion.sample(raider,{time:8,actor:state,walkDistance:u*144,
            moveBlend:kind===3||kind===5?1:0,attackLunge:kind===4?1-u:0,flinch:kind===5?u:0});
          const [,x,y,r]=row.find(p=>p[0]==='fork');
          const [,fx,fy,fr]=row.find(p=>p[0]==='fore0');
          const U=53*PatrolGear.unit,V=15*PatrolGear.unit;
          const gx=fx-U*cos(fr)-V*sin(fr),gy=fy-U*sin(fr)+V*cos(fr);
          const s=row.shaft;
          require(s>=10&&s<=29,'Gripping the tines');
          require(hypot(gx-x+s*cos(r),gy-y+s*sin(r))<.01,'Far hand lost grip');
          if(last)require(hypot(gx-last[0],gy-last[1])<2&&hypot(fx-last[2],fy-last[3])<2,
            'Discontinuous regrip');
          last=[gx,gy,fx,fy];
          if(kind===1&&i>85)require(row.fork[0]<-96&&row.fork[0]>-120,'Out of attack range');
          forks++;
        }
      }
      const vial=spitter.rig;
      require(vial.page.width<=768&&vial.page.height<=640,'Oversized glass assembly');
      let launches=0;
      for(const lob of [true,false])for(const dir of [-1,1])for(const size of [.86,1]){
        const actor={x:212,y:280,facing:dir,roadScale:size,_moveBlend:.6,walkDistance:35,phaseOffset:.4};
        Walker2D.braceSpitter(actor,2);
        const wind=lob?.73:.45;
        let last;
        const levels=new Set();
        for(let i=0;i<=180;i++){
          const elapsed=wind*i/120;
          actor.spit={wind,lob,elapsed,released:i>=120};
          const frame=Walker2D.spitterPose(actor,2+elapsed);
          check(vial,frame);
          const tank=frame.find(n=>n[0].startsWith('bottle'));
          const head=frame.find(n=>n[0]==='head'),q=head[3];
          const dx=vial.lips[0]*cos(q)-vial.lips[1]*sin(q);
          const dy=vial.lips[0]*sin(q)+vial.lips[1]*cos(q);
          const [x,y]=Spitter.point(actor,frame,'mouth');
          require(abs(x-actor.x+dir*(head[1]+dx)*size)<.01,'Lost lips');
          require(abs(y-actor.y-(head[2]+dy)*size)<.86,'Spit detached');
          if(last)require(hypot(last[0]-x,last[1]-y)<4,'Spit teleported');
          last=[x,y];levels.add(tank[0]);
          require(hypot(tank[1]-frame.tank[0],tank[2]-frame.tank[1])<.001,'Tank light drifted');
          if(i===120)require(!frame.find(n=>n[0]==='drop'),'Duplicate droplet');
          launches++;
        }
        require(levels.size>=4,'No pressure change');
        for(let j=0;j<=60;j++){
          const previous=Walker2D.spitterPose(actor,3);
          const frame=InkMotion.sample(vial,{previous,fallDir:dir,fall:j/60});
          check(vial,frame);falls++;
          require(frame.filter(n=>n[0].startsWith('bottle')).length===1,'Missing or double tank');
          for(const [id,,y,r] of frame){
            const depth=y+InkBinding.support(vial.pieces[id].edge,r);
            require(depth<.12,'Buried '+id);
            if(j===60&&(id==='head'||id.startsWith('shoe')||dir>0&&id==='bottle6'))
              require(depth>-.8,'Unbalanced '+id+' '+depth);
          }
        }
      }
      const [lineman]=await Walker2D.prefetch(['climber']);
      const wire=lineman.rig;
      let claws=0,steps=0;
      const gap=(point,id)=>point[2]+InkBinding.support(wire.pieces[id].edge,point[3]);
      for(let i=0;i<690;i++){
        const w=i/5,move={time:1+w/126,actor:{},moveBlend:1,walkDistance:w,flipX:1};
        const pose=InkMotion.sample(wire,move);
        for(let l=0;l<2;l++){
          const id='shoe'+l,sole=pose.find(n=>n[0]===id),height=gap(sole,id);
          require(height<.002,'Sunken crampon '+height);
          if(pose.legs[l].ankle.planted){
            require(Math.abs(height)<.002,'Suspended boot '+l+' '+height);
            steps++;
          }
        }
      }
      for(const dir of [-1,1])for(const mask of [0,1,2,4,7]){
        const previous=InkMotion.sample(wire,{time:1.75,moveBlend:1,walkDistance:60});
        for(let j=0;j<=90;j++){
          const pose=InkMotion.sample(wire,{fallDir:dir,fall:j/90,previous,headless:mask&1,armLost:mask&2,legCrippled:mask&4});
          let floor=-Infinity;
          for(const pt of pose){
            const name=pt[0],h=gap(pt,name);
            floor=Math.max(floor,h);
            if(j===90&&(name==='head'||name.startsWith('shoe'))&&!(mask&1)){
              require(Math.abs(h)<.65,'Floating climber '+name+' '+dir+' '+h);claws++;
            }
          }
          require(Math.abs(floor)<.002,'Broken fall contact');
          for(let l=0;l<2;l++){
            const joint=(a,b,len)=>{
              const A=pose.find(n=>n[0]===a+l),B=pose.find(n=>n[0]===b+l);
              if(A&&B)require(Math.abs(hypot(A[1]-B[1],A[2]-B[2])-len)<.002,'Detached '+b);
            };
            joint('thigh','shin',28.6);joint('shin','shoe',25.9);
            joint('sleeve','fore',21.8);joint('fore','claw',27);
          }
        }
      }
      require(steps>500&&claws>12,'Climber sample count');
      for(const {rig} of [spitter,fire]){
        const actor={x:213,y:210};
        planted(InkMotion.sample(rig,{actor,moveBlend:0,time:6}),actor,6);
      }
      const z={x:210,y:210};
      const stance=InkMotion.sample(walker.rig,{actor:z,time:7});
      stance.legs[0].ankle.lift=27;
      ellipses.length=0;
      planted(stance,z,7);
      require(ellipses.length===2,'Contact under a raised boot');
      // Hidden limbs must not pull either the outline or its opacity
      // towards an invisible boot. Exercise the low pier light too.
      const savedShore=GameEngine.shore;
      const silhouette=District.layer(450,265);
      const lost=stance.legs[1].ankle;
      const capture=()=>{
        silhouette.clearRect(0,0,450,265);
        GroundContact.undead(silhouette,z,7,1);
        return silhouette.getImageData(0,0,450,265).data;
      };
      try{
        GameEngine.shore={};
        const body={...z,type:'walker',facing:-1,life:5,lastPaintedPose:stance};
        let peak=256;
        for(const t of [0,.16,.44,.7,.95,1]){
          silhouette.clearRect(0,0,450,265);
          GroundContact.falling(silhouette,GameEngine,body,t,24*t*(1-t));
          const rgba=silhouette.getImageData(0,0,450,265).data;
          let next=0;
          for(let i=3;i<rgba.length;i+=4)next=Math.max(next,rgba[i]);
          require(next<=peak&&(t===1?next===0:next>0),'Broken shadow along fall '+t);
          peak=next;
        }
        lost.hidden=true;
        const one=capture();
        require(one.some(v=>v>0),'Missing shadow on a hop');
        lost.x+=66;lost.lift+=38;
        const shifted=capture();
        require(one.every((v,i)=>v===shifted[i]),'Hidden boot still casts a shadow');
        stance.legs[0].ankle.lift=0;
        const landing=capture();
        require(one.some((v,i)=>v!==landing[i]),'Landing did not change the shadow');
      }finally{GameEngine.shore=savedShore;}
      require(slip<.002&&drift<.002,'Detached joint or moving support');
      return {rigs:rigs.length,flight,steps,claws,launches,paths,forks,fastest:+fastest.toFixed(2),total,falls,contacts,impacts,elbows,slip:+slip.toFixed(5),drift:+drift.toFixed(5)};
    });
    console.log(info);
    assert.deepEqual(faults,[]);
  }finally{await page.close()}
};
