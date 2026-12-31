// node tools/smoke.cjs --cast
// Test the same materials, skeletons and render paths used in the campaign.
// The art preview also traverses these clips, including both directions of fall.
'use strict';
const assert=require('node:assert/strict');

module.exports=async function checkCast(browser,url){
  for(const canvas of [false,true]){
    const page=await browser.newPage({
      viewport:canvas?{width:844,height:390}:{width:1280,height:720},
      hasTouch:canvas,isMobile:canvas,locale:'ru-RU'
    });
    const faults=[];
    page.on('pageerror',err=>faults.push(err.message));
    page.on('console',m=>{
      if(m.type()==='error'||/Using reserve art|ZDay frame error/.test(m.text()))faults.push(m.text().slice(0,200));
    });
    try{
      await page.goto(url+'?silent=1'+(canvas?'&canvas=1&mobile=1':''));
      await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
      const info=await page.evaluate(async()=>{
        const M=DayZMotion,B=DayZBattle,sp=SpineWebGL,puppet=ZDPuppet;
        const {abs,max,min}=Math;
        const check=(v,m)=>{if(!v)throw Error(m)};
        const software=!!sp.renderer.isCanvasStage;
        const roster=DayZCastLayout.models;
        SaveManager.state.prologueDone=true;
        GameUI.launchMission({mode:'endless',biome:'suburbs'});
        const eng=GameEngine;
        eng.update=()=>{};
        // Force recycling during this pass. A second visit may find either
        // a still-resident texture or a new one attached to the same slot.
        const layer=document.createElement('canvas');
        layer.width=layer.height=356;
        const c=layer.getContext('2d',{willReadFrequently:true});
        const weapons={11:'shield',18:'pitchfork',19:'axe',20:'injector',21:'saw',22:'launcher',23:'hammer',
          25:'saber',26:'cleaver',27:'battleaxe',28:'nozzle'};
        const lead=[1,3,5,6,9,13,14,15,24,29,31],cross=[2,8,12,16,30];
        let layers=0,bridges=0,contacts=0,poses=0,clips=0,triangles=0,actors=0,mirrors=0,grips=0,worst=0;
        let strides=0,supports=0,drops=0;
        {
          const z={attackAnim:.18,attackDur:.36,_skillCd:7};
          const state={},raw={x:100,time:2,flipX:-1,moving:false,attackLunge:.5};
          check(M.intent(13,z,raw,state,1).action==='attack','cooldown replaced a jab');
          z._castingMutagen=true;
          raw.time+=.02;
          check(M.intent(13,z,raw,state,1).action==='mutagen','pulse missing');
          z.guardStrikePending=true;
          raw.time+=.02;
          check(M.intent(13,z,raw,state,1).action==='attack','pulse interrupted a jab');
        }
        function topology(g,where){
          if(software)return;
          const v=g.attributes.position.array,k=g.index.array,uv=g.attributes.uv.array;
          const used=g.attributes.position.updateRange.count/3,len=g.drawRange.count;
          check(used>0&&len>0&&len<=k.length,where+' empty buffer');
          for(let j=0;j<used*2;j++)if(!(uv[j]>=0&&uv[j]<=1))throw Error(where+' UV '+j);
          for(let j=0;j<len;j+=3){
            const l=k[j]*3,a=k[j+1]*3,b=k[j+2]*3;
            if(max(l,a,b)>=used*3)throw Error(where+' invalid index');
            const area=(v[a]-v[l])*(v[b+1]-v[l+1])-(v[b]-v[l])*(v[a+1]-v[l+1]);
            if(!(area>=-.01))throw Error(where+' fold '+j+' '+area);
          }
          triangles+=len/3;
          const data=g.userData;
          check(data.mirrorCount*4<=data.mirror.length,where+' reflection capacity');
          for(let j=0;j<data.mirrorCount*4;j++)if(data.mirror[j]>=used)throw Error(where+' reflection vertex');
        }
        for(const s of [...roster,roster[0],roster[20]]){
          const n=s.num;
          B.chapter([s.actor]);
          await puppet.prepareRig(s.actor);
          const art=B.pages.get(n);
          check(art?.mat?.map?.image?.width>1,'Missing atlas '+s.id);
          const frame=M.create(s),r=frame.rig,geo=M.skinGeometry();
          check(Object.keys(r.skin.bindings).length===4,s.id+' limb count');
          for(const [id,b] of Object.entries(r.skin.bindings)){
            check(b.rows.some(q=>q.w>0&&q.w<1),s.id+' rigid joint '+id);
            if(n===7&&id.startsWith('thigh'))check(b.hind,s.id+' hock');
          }
          for(const dir of [-1,1]){
            sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
            const z={uniform:s.uniform,type:s.actor,height:n>=20?223:146,x:328,y:290,facing:dir,
              isBoss:n>=23,isMiniBoss:n>=20&&n<23};
            const raw={actor:z,height:z.height,x:z.x,y:z.y,flipX:-dir,moveBlend:1,moving:true,
              time:1.75,walkDistance:47,phaseSeed:.73,zOrder:1,hasArmor:true};
            puppet.queueZombie(s.actor,raw);
            const root=puppet._activeRoots.find(o=>o.visible&&o.material===art.mat);
            check(root?.geometry?.userData.fitted&&z._paintedPose?.cast===n,s.id+' not drawn');
            check(dir*root.scale.x<0,s.id+' facing');
            const nodes=root.geometry.userData.paint;
            check(nodes.filter(q=>q.mesh).length===4,s.id+' lost surface');
            topology(root.geometry,s.id);
            c.clearRect(0,0,356,356);
            c.save();c.translate(178,293);c.scale(-dir*2,2);
            B.paint(c,art,nodes);c.restore();
            const rgba=c.getImageData(0,0,356,356).data;
            let ink=0;
            for(let j=3;j<rgba.length;j+=4)ink+=rgba[j]>100;
            check(ink>3500,s.id+' empty canvas');
            const uid=weapons[n];
            if(uid||lead.includes(n)||cross.includes(n)){
              eng.player.x=z.x+dir*68;
              const stance=(fraction,flash=false)=>{
                sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
                if(n===19)z.helmetBash=fraction?{elapsed:HelmetBash.hit*fraction/.58}:null;
                puppet.queueZombie(s.actor,{...raw,moveBlend:fraction?0:1,useWhite:flash,
                  attackLunge:fraction?1-fraction:0,time:raw.time+.015});
                const live=puppet._activeRoots.find(o=>o.visible&&o.geometry?.userData.fitted);
                check(live===root,s.id+' changed slot');
                return live.children.find(b=>b.visible);
              };
              for(const fraction of [.35,.58]){
                const blade=stance(fraction,fraction===.35);
                check(blade&&blade.renderOrder>root.renderOrder,s.id+' missing handoff');
                check(blade.material===root.material,s.id+' blade material');
                const tip=blade.geometry.userData.paint;
                const body=root.geometry.userData.paint;
                topology(root.geometry,s.id+' body');
                if(uid){
                  check(tip.length<=(blade.geometry.attributes.position.count/4),s.id+' weapon capacity');
                  check(tip.some(q=>q[0]===uid)&&tip.every(q=>!q.mesh),s.id+' tool missing');
                  check(tip.some(q=>q[0]===(n===11||n===25?'knuckle0':'knuckle1')),s.id+' missing grip');
                  check(!body.some(q=>q[0]===uid),s.id+' double tool');
                  check(z._paintedPose.filter(q=>q[0]===uid).length===1,s.id+' split combat pose');
                }else{
                  const side=cross.includes(n)?1:0,arm='upper'+side;
                  topology(blade.geometry,s.id+' contact arm');
                  const fore=tip.find(q=>q[0]===arm)?.mesh;
                  const upper=body.find(q=>q[0]===arm)?.mesh;
                  const palm=q=>q[0]==='hand'+side||r.skin.pivots[q[0]]==='hand'+side;
                  check(tip.some(palm)&&!body.some(palm),s.id+' loose grip');
                  if(n===14){
                    const near=q=>q[0]==='hand1'||r.skin.pivots[q[0]]==='hand1';
                    const arm1=q=>q[0]==='upper1';
                    const sleeve=body.find(arm1)?.mesh,glove=tip.find(arm1)?.mesh;
                    check(sleeve&&glove&&sleeve.last===glove.first&&sleeve.points===glove.points,
                      'hazmat torn near sleeve');
                    check(tip.findIndex(near)>tip.findIndex(palm)&&!body.some(near),
                      'hazmat glove order');
                    for(const mark of ['mark_fore0','mark_fore1']){
                      check(tip.filter(q=>q[0]===mark).length===1&&!body.some(q=>q[0]===mark),
                        'hazmat cuff '+mark);
                    }
                  }
                  check(fore&&fore.last===fore.bind.rows.length-1,s.id+' short forearm');
                  if(side)check(!upper,s.id+' double shoulder');
                  else{
                    check(upper&&upper.last===fore.first,s.id+' arm seam');
                    check(upper.points===fore.points&&upper.bands===fore.bands,s.id+' lost shared skin');
                    check(upper.marks.length+fore.marks.length===fore.bind.motifs.length,s.id+' lost markings');
                    bridges++;
                  }
                  check(z._paintedPose.filter(q=>q[0]===arm).length===1,s.id+' duplicate arm');
                }
                if(n===19){
                  const row=z._paintedPose;
                  check(row.tip&&row.tip[1]<-1,s.id+' wrong spark height on swing');
                }
                layers++;
              }
              check(!stance(0),s.id+' lingering blade');
              if(uid)check(root.geometry.userData.paint.some(q=>q[0]===uid),s.id+' missing idle tool');
              check(root.geometry.userData.paint.filter(q=>q.mesh).length===4,s.id+' incomplete idle rig');
            }
            mirrors++;
          }
          if(actors++>=roster.length){geo.dispose();continue;}
          if(n===11){
            // Losing the shield must keep the wrist in place even during
            // a charge. Begin with the hand in a real, reachable pose.
            for(const facing of [-1,1])for(const id of ['move','attack','wind','rush']){
              for(const t of [.09,.4,.58,.84]){
                const f=M.create(s),state={f},scale=1.46;
                const z={attackRange:86,stepDistance:t*M.gaits[11].stride*scale};
                const o={time:2,x:211,phaseSeed:.72,hasArmor:true,flipX:facing,
                  moving:id==='move'||id==='rush',attackLunge:id==='attack'?1-t:0};
                if(id==='rush')z.shieldBashRush=(1-t)*.42;
                if(id==='wind')z.shieldBashWindup=(1-t)*.48;
                M.sample(f,M.intent(11,z,o,state,scale));
                const {x,y}=f.palm[0];
                check(f.gear[0]?.key==='shield','Missing shield before hit');
                o.hasArmor=false;o.flinch=.75;z.stagger=.08;z.shieldLost=true;
                z.shieldBashRush=z.shieldBashWindup=0;
                for(let j=0;j<=16;j++){
                  o.time=2+j/60;
                  const input=M.intent(11,z,o,state,scale),row=M.sample(f,input);
                  if(j===0)check(Math.hypot(f.palm[0].x-x,f.palm[0].y-y)<.01,'Shield release snap');
                  if(j===16)check(input.shieldGrip===0,'Fist held after shield loss');
                  check(!row.some(q=>['shield','under0','knuckle0'].includes(q[0])),'Lost shield redrawn');
                  check(row.some(q=>q[0]==='hand0'),'Missing free fist');
                }
                drops++;
              }
            }
          }
          if(n>=23){
            // Check the damaging part itself against a narrow strip at
            // Alex's torso, legs or face, at each end of the camera zoom.
            const hit=[/^mallet/,/^hand0/,/^saber/,/^cleaver/,/^battleaxe/,
              /^nozzle/,/^(talon|finger)/,/^hand1/,/^hand0/][n-23];
            const unit=GameData.BOSSES[s.actor];
            for(const h of [.54,.69,.82]){
              const reach=unit.attackRange,k=Math.round(unit.height*h)*.0108;
              const o={time:4.5,move:0,phase:0,action:'attack',u:.58};
              M.aimContact(o,n,k,reach);
              const row=M.sample(frame,o).filter(v=>hit.test(v[0]));
              c.clearRect(0,0,356,356);
              c.save();c.translate(36+reach,158);c.scale(k,k);
              B.paint(c,art,row);
              c.restore();
              const data=c.getImageData(0,0,64,158).data;
              let count=0;
              for(let dy=4;dy<=141;dy++){
                const w=dy<60?20:dy<94?14:Math.round(2+22*Math.sqrt(max(0,1-((dy-118)/24)**2)));
                for(let x=36-w;x<=36+w;x++)if(data[((158-dy)*64+x)*4+3]>88){count++;break;}
              }
              check(count>3,s.id+' failed reach '+[h,k,reach,count]);
              contacts++;
            }
          }
          if(n!==7){
            const bootX=i=>{
              const a=frame.p['shoe'+i].a,sole=r.legs[i].sole;
              // The ankle rolls around the support patch as the heel lifts.
              const u=M.support(sole,a*.1127),v=M.support(sole,a*.5),w=M.support(sole,a*.8873);
              return frame.p['shoe'+i].x-a*(5*u+8*v+5*w)/18;
            };
            for(const [id,clip] of Object.entries(M.catalogue[n])){
              const step=clip.step;
              if(!step)continue;
              let start,landings=0,aloft=false;
              for(let i=0;i<=64;i++){
                const u=i/64;
                M.sample(frame,{action:id,u,phase:0,move:0,time:u,bare:id==='bare'||id==='unarmed'});
                const where=s.id+' '+id+' step '+i;
                if(i===0)start=[bootX(0),bootX(1)];
                check(frame.foot[1].lock&&abs(bootX(1)-start[1])<.001,where+' sliding support');
                if(frame.foot[0].lock){
                  const extension=u>=step.land&&u<=step.back?step.travel:0;
                  check(abs(bootX(0)+extension-start[0])<.001,where+' sliding lead');
                  if(aloft)landings++;
                }
                aloft=!frame.foot[0].lock;
              }
              check(landings===2,s.id+' '+id+' step count');
              strides++;
            }
            if([2,25,29].includes(n)){
              // Replay a walk, brake, strike and restart on both sides.
              // Use the simulation clocks so a regression in the phase
              // conversion cannot pass by supplying ideal animation input.
              for(const dir of [-1,1])for(const rate of [30,60,120]){
                const z={isBoss:n>22,roadScale:.86},state={},last=[null,null];
                const k=(n===2?1.32:2.41),speed=M.gaits[n].stride*k*(n===2?1.41:.61);
                const span=n===2?.36:.8,restart=n===2?.4:.47;
                frame.road=null;
                for(let j=0;j<=rate*1.63;j++){
                  const t=j/rate-.24;
                  const distance=(min(0,t)+.24+max(0,t-restart))*speed;
                  const x=380-dir*distance,moving=t<0||t>=restart;
                  z.stepDistance=distance/z.roadScale;
                  const raw={time:4+t,x,flipX:dir,phaseSeed:dir>0?.43:3.56,moving,
                    attackLunge:t>=0&&t<span?1-t/span:0};
                  const input=M.intent(n,z,raw,state,k);
                  M.sample(frame,input);
                  for(let i=0;i<2;i++){
                    if(!frame.foot[i].lock){last[i]=null;continue;}
                    const wx=x+dir*k*bootX(i);
                    if(last[i]!=null){
                      check(abs(last[i]-wx)<.15,s.id+' drift '+[dir,rate,j,i,wx-last[i]]);
                      supports++;
                    }
                    last[i]=wx;
                  }
                }
              }
            }
          }
          for(const clip of M.cards[n]){
            clips++;
            for(let i=0;i<=24;i++){
              const o=M.trial(n,clip.id,i/24),nodes=M.sample(frame,o);
              const where=s.id+' '+clip.id+' '+i;
              if(n!==7&&!frame.air&&clip.id!=='trip'&&clip.id!=='fall'&&o.fade>.55){
                for(let k=0;k<2;k++){
                  const foot=frame.foot[k],b=frame.p['shoe'+k];
                  const y=b.y+M.support(r.legs[k].sole,b.a)+r.legs[k].plane;
                  check(y<.01,where+' sole below road');
                  if(foot.height>.4)check(y<-.003,where+' toe catches during swing');
                }
              }
              if(n===11){
                const mount=r.links.find(q=>q.id==='visor'),a=frame.p.head,v=frame.p.visor;
                check(abs(Math.hypot(v.x-a.x,v.y-a.y)-Math.hypot(mount.x,mount.y))<.001,where+' visor hinge');
              }
              if(n===12){
                let joint=frame.p.chest;
                check(r.skin.strand.length===9,where+' chain count');
                for(const link of r.skin.strand){
                  const next=frame.p[link.id];
                  check(abs(Math.hypot(next.x-joint.x,next.y-joint.y)-Math.hypot(link.x,link.y))<.001,where+' chain stretch');
                  joint=next;
                }
              }
              M.updateBuffer(geo,r,nodes);
              topology(geo,where);
              for(const row of nodes){
                if(!r.pieces[row[0]]?.uv?.every(Number.isFinite))throw Error(where+' atlas cell '+row[0]);
                const m=row.mesh;
                if(m)check(m.points.every(Number.isFinite)&&m.bands.every(Number.isFinite),where+' invalid skin');
                else check(Number.isFinite(row[1]+row[2]+row[3]),where+' invalid pivot');
              }
              for(const it of frame.gear){
                worst=max(worst,abs(it.error));
                check(it.error<.01,where+' grip '+it.error);
                grips++;
              }
              poses++;
            }
          }
          geo.dispose();
        }
        // The middle steel pick must follow each cable socket. Only the
        // hand reaching forward may leave the wire during a transfer.
        await puppet.prepareRig('climber');
        let wire=0;
        for(const side of [-1,1]){
          const x=eng.cameraX+.5*eng.viewWidth;
          const line={x,side,height:258,left:x-720,right:x+837};
          const actor=Climber.perch(eng,line);
          actor.sleep=false;
          for(let index=0;index<=48;index++){
            actor.travel=index*2;actor.sway=index*.19;
            actor.x=x+actor.travel*actor.dir;
            actor.y=Climber.lineY(eng,line,actor.x,actor)+148;
            for(const [i,p] of actor.hands.entries()){
              Climber.gripStep(p,actor.travel,i);
              p.y=Climber.lineY(eng,line,actor.x-actor.dir*p.x,actor)-actor.y+p.lift;
            }
            sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
            ClimberPass.actor(c,eng,actor);
            const pose=actor._paintedPose;
            check(pose?.cast===9&&pose.source.action==='climb','Missing climber');
            let loaded=0;
            for(const [i,p] of actor.hands.entries()){
              const pick=pose.find(row=>row[0]==='talon'+i+'_1');
              check(pick&&Math.hypot(pick[1]-p.x,pick[2]-p.y)<.02,'Missed cable '+[side,index,i]);
              if(p.lift===0)loaded++;
              wire++;
            }
            check(loaded,'Both hands off the cable');
          }
        }
        // Trigger real duel releases in both directions. The game loop
        // is held still so the projectile and the actor use the same time.
        let releases=0;
        const cs=CombatSystem;
        for(const [n,action] of [[24,'mortar'],[25,'mortar'],[26,'hook'],[26,'cleaver'],
                                  [27,'axe'],[29,'acid'],[31,'acid']]){
          const s=roster[n-1];
          await puppet.prepareRig(s.actor);
          for(const dir of [-1,1]){
            eng.zombies.length=cs.enemyProjectiles.length=0;
            EnemySystem.spawnBoss(s.actor,1,eng);
            const z=eng.zombies[0];
            Object.assign(z,{x:525,y:322,entrance:0,phaseOffset:0,riseTimer:0,attackAnim:0});
            eng.player.x=z.x+dir*350;
            Duel.begin(z,eng,action,dir);
            eng.time+=z.stateTimer;z.stateTimer=.00001;
            BossAttacks.step(eng,z,.001,1);
            const start=eng.time,missile=cs.enemyProjectiles[0];
            const sample=delay=>{
              eng.time=start+delay;
              sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
              puppet.queueZombie(s.actor,{actor:z,x:z.x,y:z.y,flipX:-dir,height:z.height*1.08,
                time:eng.time,phaseSeed:0,moveBlend:0,zOrder:1});
              check(z._paintedPose?.cast===n,s.id+' lost cast on release');
            };
            check(missile,s.id+' no projectile');
            if(missile.castFrom){
              sample(0);
              const src=missile.castFrom;
              check(src.number===n&&dir===src.dir,s.id+' wrong weapon');
              let vx=-Infinity;
              for(const t of [0,.03,.063,.1,.15,.2,.29]){
                missile.flight=t;
                missile.x=missile.startX+t*missile.vx;
                missile.y=missile.startY+t*missile.vy;
                missile.rot=dir*t*18;
                sample(t);
                const projected=B.thrown(missile);
                check(projected&&dir*projected.x>=vx-.01,s.id+' backward throw');
                vx=dir*projected.x;
                if(t>.03)check(!z._paintedPose.some(q=>q[0]===src.key),s.id+' duplicate projectile');
                if(action==='hook')check(Math.hypot(z.toolTip.x-z.deviceHand.x,z.toolTip.y-z.deviceHand.y)<.01,'Wrong chain hand');
                c.save();c.translate(-z.x+178,-z.y+322);Ordnance.render(c,missile);c.restore();
              }
            }else{
              check(cs.enemyProjectiles.length===(action==='acid'?4:2),s.id+' volley count');
              for(const p of cs.enemyProjectiles){
                sample(p.delay||0);
                const diff=Math.hypot(z.toolTip.x-p.x,z.toolTip.y-p.y);
                check(diff<.12,s.id+' launch error '+diff);
              }
            }
            releases++;
          }
        }
        check(releases===14,'Duel coverage');
        // Field devices must start in the throwing palm while the
        // weapon stays in the near fist. Exercise the real fuse logic.
        let devices=0,needles=0;
        for(const n of [20,21,22]){
          const s=roster[n-1],kind=M.deployments[n];
          await puppet.prepareRig(s.actor);
          for(const dir of [-1,1]){
            eng.zombies.length=cs.devices.length=cs.enemyProjectiles.length=0;
            EnemySystem.spawnMiniBoss(1,eng,false,1,s.actor,1);
            const z=eng.zombies[0],x=eng.cameraX+eng.viewWidth*.5;
            Object.assign(z,{x,y:eng.groundY,facing:dir,riseTimer:0,attackAnim:0,phaseOffset:.72});
            eng.player.x=x+dir*min(300,eng.viewWidth*.42);
            const scenario=Object.create(eng);
            scenario.dayConfig={day:[4,6,8][n-20],hpScale:1};
            const draw=()=>{
              sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
              puppet.queueZombie(s.actor,{actor:z,x,y:z.y,flipX:-dir,height:z.height*1.08,
                time:eng.time,phaseSeed:z.phaseOffset,moveBlend:0,zOrder:1});
              return z._paintedPose;
            };
            HuntDevices.prepare(scenario,z,0);
            HuntDevices.step(scenario,z,0,1,true);
            const a=z.ambush;
            check(a.stage==='wind',s.id+' ambush start');
            eng.time=a.at+a.wind-.001;
            let pose=draw();
            check(pose.source.action===kind&&pose.some(q=>q[0].startsWith('hand0'))&&
              pose.some(q=>q[0]==='knuckle1')&&!pose.some(q=>q[0]==='knuckle0'||q[0]==='under0'),
              s.id+' device overlaps grip');
            eng.time=a.at+a.wind+.001;
            HuntDevices.step(scenario,z,.002,1,true);
            HuntDevices.update(scenario);
            pose=draw();
            const d=a.device;
            check(d.kind===kind&&d.phase==='toss'&&pose.source.u===.58,s.id+' deployment');
            const error=Math.hypot(d.x-z.deviceHand.x,d.y-35-d.rise-z.deviceHand.y);
            check(error<.02,s.id+' device gap '+error);
            check(z.firedAt!==eng.time,s.id+' spurious muzzle flash');
            eng.time+=.312;
            pose=draw();
            check(pose.some(q=>q[0]==='knuckle0')&&pose.some(q=>q[0]==='under0'),s.id+' missing regrip');
            if(n===20){
              z.ambush=null;z.eliteState='brew';z.eliteTimer=.0001;
              EnemySystem._updateEliteAI(z,.001,dir,300,1,scenario);
              pose=draw();
              check(cs.enemyProjectiles.length===3&&pose.source.action==='brew',s.id+' serum volley');
              for(const p of cs.enemyProjectiles){
                const diff=Math.hypot(z.toolTip.x-p.x,z.toolTip.y-p.y);
                check(diff<.12,s.id+' needle error '+diff);
                needles++;
              }
            }
            devices++;
          }
        }
        cs.devices.length=0;

        // A rock uses the rear hand. The late-game slab has two opposite
        // grips. Both must leave the actor at the actual release position,
        // even on the rear lane or with the thrower facing right.
        let throws=0,holds=0;
        await puppet.prepareRig('tank');
        for(const kind of ['throw','slab'])for(const dir of [-1,1])for(const scale of [.82,1]){
          eng.zombies.length=cs.enemyProjectiles.length=0;
          const x=eng.cameraX+eng.viewWidth*.5;
          eng.player.x=x+dir*min(320,eng.viewWidth*.41);
          const z=EnemySystem.spawnZombieAt(x,'tank',1,eng);
          Object.assign(z,{y:eng.groundY,roadScale:scale,facing:dir,riseTimer:0,attackAnim:0,
            phaseOffset:.29,jumpZ:0,attackTimer:0});
          const slab=kind==='slab',span=slab?.72:.52;
          const start=eng.time+=1;
          if(slab)z.castSlab={start,age:0,span,dir,targetX:eng.player.x};
          const frame=M.create(roster[11]);
          for(const ratio of [.005,.134,.22,.33,.41,.53,.58]){
            const u=ratio/.58;
            eng.time=start+span*u;
            if(slab)z.castSlab.age=span*u;
            else z.rockWindup=max(1e-10,span*(1-u));
            sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
            puppet.queueZombie('tank',{actor:z,x,y:z.y,flipX:-dir,height:z.height,
              time:eng.time,phaseSeed:z.phaseOffset,moveBlend:0,zOrder:1});
            const pose=z._paintedPose,q=pose.load;
            check(pose.source.action===kind&&q&&q.slab===slab,'Missing '+kind+' at '+ratio);
            c.save();c.translate(-x+178,-z.y+322);
            if(slab)RubblePass.hand(c,eng,z);else RubblePass.rock(c,z);
            c.restore();
            if(ratio<.18)continue;
            M.sample(frame,pose.source);
            if(slab){
              for(const i of [0,1]){
                const p=frame.palm[i],t=frame.targets[i];
                check(Math.hypot(p.x-t.x,p.y-t.y)<.02,'Lost slab grip');
                holds++;
              }
              check(abs(q.x-frame.load.x)+abs(q.y-frame.load.y-8.1*(1-q.lift))<.01,'Slab drift');
            }else{
              const p=frame.palm[1];
              check(abs(Math.hypot(p.x-q.x,p.y-q.y)-5.73)<.01,'Lost rock grip');
              holds++;
            }
          }
          const q=z._paintedPose.load,ox=q.worldX+q.unit*q.flip*q.x,oy=q.worldY+q.unit*q.y;
          const marker=eng.player.x;
          if(slab)Rubble.act(eng,z,.0001,false,0);
          else EnemySystem._updateZombies(.0001,eng);
          const p=cs.enemyProjectiles[0];
          check(p&&(slab?p.slab:p.isConcreteRock),'No '+kind+' spawned');
          const error=Math.hypot(p.x-ox,p.y-oy);
          check(error<.05,kind+' release gap '+error);
          if(slab){
            check(abs(p.span-.77-min(.16,abs(marker-x-dir*53)/3720))<.00001,'Slab timing');
            const rest=z.height*.75,peak=rest+(343-rest)**2/1296;
            const top=(p.arc+19-p.base)/(2*p.arc);
            Rubble.fly(eng,p,p.span*top);
            check(abs(eng.groundY-p.y-peak)<.01&&p.targetX===marker,'Slab path');
          }else{
            check(abs(p.x+.74*p.vx-marker)<.005&&abs(p.y+.74*p.vy+.5*p.gravity*.74**2-eng.player.y+60)<.005,
              'Rock target');
          }
          throws++;
        }
        eng.zombies.length=cs.enemyProjectiles.length=0;

        // The lips own the pressure indicator, the end of the ribbon
        // owns the projectile. Both anchors are read from the same pose.
        let jets=0;
        await puppet.prepareRig('spitter');
        for(const lob of [false,true])for(const dir of [-1,1])for(const scale of [.82,1]){
          eng.zombies.length=cs.enemyProjectiles.length=0;
          const x=eng.cameraX+eng.viewWidth*.5;
          eng.player.x=x+dir*235;
          const z=EnemySystem.spawnZombieAt(x,'spitter',1,eng);
          Object.assign(z,{y:eng.groundY,roadScale:scale,facing:dir,riseTimer:0,attackAnim:0,
            phaseOffset:.68,jumpZ:0,attackTimer:0,nextLob:lob,attackRange:409});
          const wind=lob?.73:.45;
          eng.time+=1;
          Spitter.attack(z,eng,wind-.012,dir,235,true,eng.player,1);
          check(z.spit&&!z.spit.released,'Premature spit');
          eng.time+=.019;
          Spitter.attack(z,eng,.019,dir,235,true,eng.player,1);
          sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
          puppet.queueZombie('spitter',{actor:z,x,y:z.y,flipX:-dir,height:z.height,
            time:eng.time,phaseSeed:z.phaseOffset,moveBlend:0,zOrder:1});
          const pose=z._paintedPose,ep=cs.enemyProjectiles[0];
          check(pose.strand===8&&pose.launch&&ep?.strand&&ep.lob===lob,'Jet handoff');
          for(const [id,anchor] of [['stream','mouth'],['level','tank']]){
            const mark=pose.find(q=>q[0]===id),v=pose[anchor];
            check(mark&&Math.hypot(mark[1]-v[0],mark[2]-v[1])<.01,'Spitter '+id);
          }
          const [sx,sy]=Spitter.point(z,pose,'launch');
          check(Math.hypot(ep.x-sx,ep.y-sy)<.05&&ep.targetX===eng.player.x,'Detached droplet');
          Spitter.fly(ep,.005,eng);
          Spitter.fly(ep,.021,eng);
          check((ep.x-sx)*dir>0&&ep.y<sy,'Spit arc');
          jets++;
        }
        eng.zombies.length=cs.enemyProjectiles.length=0;

        // Pull and cry can coincide. The sound front starts between the
        // visible lips, including on the rear lane at either facing.
        let voices=0;
        await puppet.prepareRig('screamer');
        for(const dir of [-1,1])for(const scale of [.82,1]){
          eng.zombies.length=0;
          const x=eng.cameraX+eng.viewWidth*.55;
          const z=EnemySystem.spawnZombieAt(x,'screamer',1,eng);
          Object.assign(z,{y:eng.groundY,roadScale:scale,facing:dir,riseTimer:0,attackAnim:0,
            phaseOffset:.68,jumpZ:0,_screechCd:1.85,_voice:0});
          const render=()=>{
            eng.time+=.016;
            sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
            puppet.queueZombie('screamer',{actor:z,x,y:z.y,flipX:-dir,height:z.height,
              time:eng.time,phaseSeed:z.phaseOffset,moveBlend:0,zOrder:1});
            return z._paintedPose;
          };
          const cry=z._cryWave=VfxSystem.spawnRing(x,z.y,48,'#22d3ee');
          const pull=z._pullWave=VfxSystem.spawnRing(x,z.y,88,'#c084fc');
          const pose=render(),lip=pose.howl;
          check(lip&&pose.cast===16&&pose.source.action==='scream','Missing cry');
          for(const id of ['echo0','echo1']){
            const q=pose.find(row=>row[0]===id);
            check(q&&Math.hypot(q[1]-lip[0],q[2]-lip[1])<.001,'Off-centre wave');
          }
          for(const r of [pull,cry]){
            check(Math.hypot(x-dir*lip[0]*scale-r.x,z.y+lip[1]*scale-r.y)<.01,'Siren origin');
            voices++;
          }
          const anchor=cry.x;
          z._screechCd=.771;
          const silent=render();
          check(!silent.some(q=>/^echo/.test(q[0]))&&cry.x===anchor&&pull.x===anchor,'Trailing cry');
        }
        eng.zombies.length=0;
        // The glow cools if the survivor retreats. The rendered flash
        // tracks an anatomical landmark without shifting the damage test.
        let cores=0;
        await puppet.prepareRig('exploder');
        for(const dir of [-1,1])for(const scale of [.82,1]){
          const x=eng.cameraX+eng.viewWidth*.75;
          const z=EnemySystem.spawnZombieAt(x,'exploder',1,eng);
          Object.assign(z,{y:eng.groundY,roadScale:scale,facing:dir,riseTimer:0,attackAnim:0,
            phaseOffset:.32,jumpZ:0});
          for(const d of [260,93,260,1]){
            eng.time+=.016;
            z._heat=d>225?0:d>95?1:2;
            z._blastMargin=d;
            sp.beginFrame(eng.viewWidth,eng.viewHeight,0,0,0);
            puppet.queueZombie('exploder',{actor:z,x,y:z.y,flipX:-dir,height:z.height,
              time:eng.time,phaseSeed:z.phaseOffset,moveBlend:1,zOrder:1});
            const hit=z._paintedPose,hot=hit.find(q=>q[0].startsWith('warmth'));
            check(hit.core&&hit.cast===17&&!!hot===(d<225),'Exploder cooling');
            if(hot){
              check(hot[0]===('warmth'+(hit.heat===1?'':hit.heat)),'Exploder intensity');
              const belly=hit.find(q=>q[0]==='belly'),turn=belly[3]-.04027;
              const u=hit.unit/7.88,c=Math.cos(turn),s=Math.sin(turn);
              const dx=belly[1]+u*(-3*c-57*s),dy=belly[2]+u*(57*c-3*s);
              check(Math.hypot(dx-hit.core[0],dy-hit.core[1])<.01,'Exploder centre');
            }
            cores++;
          }
          const flash=VfxSystem.spawnExplosion,core=z._paintedPose.core;
          let count=0;
          VfxSystem.spawnExplosion=function(x0,y0,r,ring,drum,src){
            if(src?.fromExploder){
              check(Math.hypot(x-dir*core[0]*scale-x0,z.y+core[1]*scale-y0)<.01,'Detonation origin');
              check(src.blastX===x&&src.blastY===z.y-42&&src.blastRadius===z.explodeRadius,'Detonation damage');
              count++;
            }
            return flash.apply(this,arguments);
          };
          try{cs.killZombie(z,-dir,eng,false,{isExplosive:true});}
          finally{VfxSystem.spawnExplosion=flash;}
          check(count===1,'Missing detonation');
          eng.zombies.length=0;
        }
        return {software,cores,voices,jets,strides,supports,drops,throws,holds,layers,bridges,contacts,wire,releases,devices,needles,actors:roster.length,poses,clips,mirrors,grips,triangles,error:+worst.toFixed(5)};
      });
      console.log('Day Z cast',info);
      assert.equal(info.software,canvas);
      assert.equal(info.actors,31);
      assert.equal(info.layers,116);
      assert.equal(info.drops,32);
      assert.equal(info.bridges,48);
      assert.equal(info.contacts,27);
      assert.equal(info.mirrors,66);
      assert.equal(info.devices,6);
      assert.equal(info.wire,196);
      assert.equal(info.needles,6);
      assert.equal(info.strides,43);
      assert.equal(info.jets,8);
      assert.equal(info.voices,8);
      assert.equal(info.cores,16);
      assert.ok(info.supports>1000);
      assert.equal(info.throws,8);
      assert.equal(info.holds,60);
      assert.ok(info.clips>=275&&info.grips>2000);
      assert.deepEqual(faults,[]);
    }finally{await page.close();}
  }
};
