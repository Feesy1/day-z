// node tools/smoke.cjs --chief
// Exercise the reserve costumes under an actual atlas download failure.
// cast_smoke.cjs covers the normal campaign skeletons.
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
    let failedSheets=0;
    await page.route('**/assets/cast/*.webp*',route=>{
      failedSheets++;
      return route.abort('failed');
    });
    await page.goto(url+'?mobile=1&silent=1');
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    const info=await page.evaluate(async()=>{
      const E=GameEngine,sp=SpineWebGL,p=ZDPuppet;
      SaveManager.state.prologueDone=true;
      GameUI.launchMission({mode:'endless',biome:'suburbs'});
      const {abs,min,max,hypot}=Math;
      const check=(v,m)=>{if(!v)throw Error(m)};
      const models=['juggernaut','butcher','alpha_butcher','fire_chief','matriarch','warden','general_z','executioner','commando_z','plague_doc','colossus','overlord'];
      for(const type of models)await p.prepareRig(type);
      let jumps=0,waves=0,beams=0,brews=0,liveSteps=0,flips=0,devices=0,jams=0,cuts=0,launch=0,spit=0,poses=0,falls=0,tools=0,throws=0,front=0,rear=0,steps=0,slip=0,contact=0,rift=0;
      const x=600,y=540;
      function pose(type,z,o){
        sp.beginFrame(E.viewWidth,E.viewHeight,0,0,0);
        const opts={actor:z,x,y,time:4.2,walkDistance:z.walkDistance,flipX:-z.facing,height:z.height*1.08,
          moving:false,moveBlend:0,phaseSeed:.73,stridePhase:0,hasArmor:true,attackLunge:0,zOrder:0,...o};
        p.queueZombie(type,opts);
        const r=p._pools['zdp_z_'+type]?.[0];
        const f=r?.costume;
        check(f,type+' missing model');
        r.root.updateMatrixWorld(true);
        const k=r.root.scale.y;
        let high=-Infinity,gap=Infinity,feet=Infinity,body=Infinity,tool=Infinity,part=null,meshes=0;
        r.root.traverseVisible(node=>{
          const spec=node.geometry?.userData.costume;
          if(!spec)return;
          meshes++;
          const m=node.matrixWorld.elements,edge=spec.edge;
          let low=Infinity;
          for(let i=0;i<edge.length;i+=2){
            const u=edge[i],v=edge[i+1];
            const rr=2*(u/spec.w+spec.piv[0])-1;
            const h=(m[13]+m[1]*u-m[5]*v+m[9]*spec.depth*(1-rr*rr)-sp.viewH+y)/k;
            low=min(low,h);high=max(high,h);
          }
          if(low<gap){part=spec;gap=low;}
          if(spec===r.tpl.rig.shoe||spec===r.tpl.rig.tread)feet=min(feet,low);
          if(spec===r.tpl.rig.tool)tool=low;
          else body=min(body,low);
        });
        check(meshes>=10&&Number.isFinite(gap),type+' invalid mesh');
        return {r,f,k,gap,high,feet,body,tool,part};
      }
      function* table(type,facing,height=310){
       const boss=!!GameData.BOSSES[type];
       const initial={facing,height,chargeDir:facing,isBoss:boss,isMiniBoss:!boss};
       const ready={since:-5,releaseAt:-5,breakAt:-5,action:'',recoverUntil:-5,day:3,phase:1};
       function pose(stage,i,d,extra,o){
         return {type,name:stage,i,d:boss?{...ready,...d}:null,
           z:{...initial,...extra},o:{time:11.2,...o}};
       }
       for(const s of [0,.25,.5,.75,1]){
         for(let i=0;i<80;i++){
           const phase=i/80;
           const dist=phase*height*.0108*(HeavySteps.active({type})?HeavySteps.period:HeavySteps.stride);
           yield pose('walk'+s,i,null,{walkDistance:dist},{moveBlend:s,stridePhase:phase*Math.PI*2,time:11.2+phase,moving:!!s});
         }
       }
       for(let i=0;i<=80;i++){
         yield pose('attack',i,null,{}, {attackLunge:1-i/80});
         if(boss){
           yield pose('break',i,{action:'charge',breakAt:11.2},{},{time:11.2+i*.013});
           yield pose('rush',i,{action:'charge',since:11.2,duration:.72,active:.61,releaseAt:i<40?-5:11.92},{state:i<40?'windup':'charge',stateTimer:.61-(i-40)*.01525},
              {time:i<40?11.2+i*.018:11.92+(i-40)*.01525,moveBlend:i<40?0:1,walkDistance:i<40?0:(i-40)*7});
         }
         yield pose('hit',i,null,{}, {hitDir:i<40?1:-1,flinch:(i%40)/39,useWhite:i%7===0});
       }
       if(type==='juggernaut'||type==='fire_chief'){
         for(const day of type==='juggernaut'?[3,21,0]:[9]){
           const action=day?(type==='juggernaut'?'rift':'flame'):'freight';
           const active=!day?0:day===21?.66:.495, duration=day===3?.8:.76;
           for(let i=0;i<=148;i++){
              const s=(i-60)*duration/60,wind=s<0,breaker=!wind&&s<active;
              const state=wind?'windup':breaker?'breaker':'chase';
              const d={day,action,active,since:11.2,duration,releaseAt:wind?-5:11.2+duration,
                recoverUntil:wind||breaker?-5:11.2+duration+active+.45};
              const t=11.2+duration+s;
              const attackLunge=wind?0:breaker?Math.max(0,.36-s)/.8:Math.max(0,.325-s+active)/.8;
              yield pose(action+day,i,d,{state,stateTimer:breaker?active-s:0},{time:t,attackLunge});
           }
         }
       }
       if(type==='fire_chief'){
         for(let i=0;i<165;i++){
           const dt=(i-50)*.016;
           const wind=dt<0,boost=!wind&&dt<.68;
           yield pose('rocket',i,{action:'rocket',since:11.2,duration:.8,releaseAt:wind?-5:12,
             recoverUntil:boost||wind?-5:13.12,active:.68},
             {state:wind?'windup':boost?'rocket_charge':'chase',backWeakTimer:!boost&&!wind?2.54:0},
             {time:12+dt,walkDistance:boost?dt*560:0,moveBlend:boost?1:0,attackLunge:!boost&&!wind?Math.max(0,.325-dt+.68)/.8:0});
         }
       }
       if(type==='butcher'||type==='alpha_butcher'){
         for(const action of type==='butcher'?['cleaver','hook']:['axe','whirl']){
           const duration=action==='axe'?.76:action==='hook'?.69:action==='whirl'?.83:.62;
           for(let i=0;i<195;i++){
             const s=i<60?duration*(i/60-1):(i-60)*.015,wind=s<0;
             const spin=action==='whirl'&&s>=0&&s<1.26;
             const state=wind?'windup':spin?'whirlwind':'chase';
             const d={action,since:11.2,duration,releaseAt:wind?-5:11.2+duration,active:1.26,
               recoverUntil:wind||spin?-5:11.2+duration+(action==='whirl'?1.26:0)+.34};
             const t=11.2+duration+s;
             yield pose(action,i,d,{state},{time:t,whirlSpin:spin?s*8*Math.PI/1.26:0});
           }
         }
       }
       if(type==='matriarch'){
         for(const action of ['acid','brood','rain']){
           const duration=action==='acid'?.76:action==='rain'?.58:.62;
           for(let i=0;i<136;i++){
             const s=i<60?duration*(i/60-1):(i-60)*.011,wind=s<0;
             const d={action,since:11.2,duration,releaseAt:wind?-5:11.2+duration,recoverUntil:wind?-5:11.54+duration};
             yield pose(action,i,d,{state:wind?'windup':'chase'},{time:11.2+duration+s,attackLunge:wind?0:Math.max(0,.325-s)/.8});
           }
         }
       }
       if(type==='warden'){
         for(const action of ['wall','mortar','volt']){
           const duration=action==='mortar'?.53:action==='wall'?.62:.63;
           for(let i=0;i<196;i++){
             const s=i<60?duration*(i/60-1):(i-60)*.022,wind=s<0;
             const coil=action!=='mortar'&&s<.93?{grounded:i>76,released:!wind,hit:11.2}:null;
             const d={action,since:11.2,duration,releaseAt:wind?-5:11.2+duration,recoverUntil:wind?-5:11.54+duration,coil,markX:100};
             yield pose(action,i,d,{state:wind?'windup':'chase',voltShieldTimer:wind||action==='mortar'?0:Math.max(0,2.62-s)},
               {time:11.2+duration+s,attackLunge:wind?0:Math.max(0,.325-s)/.8,flinch:.4*(.5+.5*Math.sin(i))});
           }
         }
       }
       if(type==='general_z'){
         for(const action of ['slash','cross','blade','command','mortar']){
           const rush=action==='blade'||action==='command',day=action==='slash'||action==='blade'?15:27;
           const duration={slash:.72,cross:.87,blade:.62,command:.71,mortar:.53}[action];
           const active=rush?(day===27?.43:.41):0;
           const repeat=action==='slash'?.166:action==='cross'?.245:0;
           for(let i=0;i<178;i++){
             const s=i<60?duration*(i/60-1):(i-60)*.011,wind=s<0;
             const d={day,action,active,since:11.2,duration,releaseAt:wind?-5:11.2+duration,
               recoverUntil:wind?-5:11.54+duration+2*repeat+active,markX:100};
             const sprint=rush&&!wind&&s<active;
             yield pose(action,i,d,{state:wind?'windup':sprint?'blitz_dash':'chase',stateTimer:sprint?active-s:0},
               {time:11.2+duration+s,walkDistance:sprint?410*s/active:0,moveBlend:sprint?1:0,
                attackLunge:wind||sprint?0:Math.max(0,.325-s+active)/.8,flinch:.4*(.5+.5*Math.sin(i))});
           }
         }
       }
       if(!boss){
         for(let i=0;i<80;i++){
           const age=i/80;
           const eliteState=({executioner:'anchor',commando_z:'beacon',plague_doc:'serum'})[type];
           yield pose('link',i,null,{eliteState,ambush:{stage:'wind',at:10.81,wind:.39}},{time:10.81+.39*age});
           yield pose('snapped',i,null,{breakUntil:11.2},{time:10.74+.46*age});
         }
       }
       if(type==='executioner'){
         for(let i=0;i<=200;i++){
           const j=i/200,s=j*1.8;
           const t=11.2+s,rev=s<.58,rush=!rev&&s<1.16;
           if(rev||rush)yield pose(rev?'rev':'rush',i,null,{revAt:11.2,rushAt:11.78,
             eliteState:rev?'rev':'rush',rushDir:facing,sawOverheat:true,eliteTimer:rev?.58-s:1.16-s},
             {time:t,moveBlend:rush?1:0,walkDistance:rush?390*(s-.58):0,attackLunge:rev?.87:.65});
           for(const side of [-1,1]){
             yield pose('jam'+side,i,null,{sawStuckTimer:1.8-s,rushDir:facing},
               {time:t,sawStuck:s<1.8,attackLunge:Math.max(0,.22-s)/.72,flinch:.5+.5*Math.sin(i),hitDir:side});
           }
         }
       }
       if(type==='commando_z'){
         for(let i=0;i<136;i++){
           const dt=(i-85)*.72/85;
           yield pose('gun',i,null,{eliteState:dt<0?'aim':null,aimAt:10.48,firedAt:dt<0?-5:11.2,
             mortarTargetX:600+facing*345,cartridge:dt<0?0:1},
             {time:11.2+dt,flinch:.5+.5*Math.sin(i),attackLunge:dt<0?.56/.72:Math.max(0,.25-dt)/.72});
         }
       }
       if(type==='plague_doc'){
         for(let i=0;i<154;i++){
           const dt=(i-85)*.54/85;
           yield pose('brew',i,null,{eliteState:dt<0?'brew':null,brewAt:10.66,firedAt:dt<0?-5:11.2},
             {time:11.2+dt,flinch:.5+.5*Math.sin(i),attackLunge:dt<0?.58/.72:Math.max(0,.28-dt)/.72});
           yield pose('raise',i,null,{eliteState:'raise',eliteTimer:.65*(1-i/153)},
             {time:10.8+.65*i/153,raiseRitual:true,flinch:.5+.5*Math.sin(i)});
         }
       }
       if(type==='colossus'||type==='overlord'){
         for(const action of type==='colossus'?['wave','reactor']:['wave','acid','beam','leap']){
           const duration=action==='beam'?1.04:.75;
           for(let i=0;i<200;i++){
             const t=i*.012,dt=t-duration;
             const state=action==='beam'&&dt<.92?'beam_charge':dt<0?'windup':'chase';
             const d={action,duration,since:8,releaseAt:dt>=0?8+duration:-5,recoverUntil:dt>=0?8+duration+(action==='reactor'?.78:.34):-5};
             yield pose(action,i,d,{state,stateTimer:-dt,reactorShieldTimer:action==='reactor'?4-t:0},
               {time:8+t,flinch:.5+.5*Math.sin(i),hitDir:i%2?1:-1});
           }
         }
       }
      }
      for(const type of models){
        for(const facing of [-1,1]){
          const prev=[null,null];
          const starts=[];
          for(const row of table(type,facing)){
            const {name,i,d,z:initial,o}=row;
            const z={type,x,y,hp:470,maxHp:500,phaseOffset:.71,walkDistance:0,state:'chase',...initial,duel:d};
            const {r,f,k,gap,feet,part,tool}=pose(type,z,o);
            const where=type+' '+name+' '+i+' '+facing;
            if(gap<-.02||gap>.02){
              const id=Object.keys(r.tpl.rig).find(key=>r.tpl.rig[key]===part);
              throw Error(where+' ground '+id+' '+gap);
            }
            if(f.front||r.greaves){
              check(abs(feet)<.015,where+' soles '+feet);
              contact=max(contact,abs(feet));
              if(name==='walk1')for(const [n,side] of (f.front?[f.front,f.backFoot]:[r.greaves.front,r.greaves.back]).entries()){
                if(side.lift>.001){prev[n]=null;continue;}
                const foot=(side.boot||side.shoe).matrixWorld.elements[12]+facing*z.walkDistance;
                if(prev[n]!=null)slip=max(slip,abs(prev[n]-foot));
                prev[n]=foot;steps++;
              }
            }
            const m=f.grip.matrixWorld.elements;
            const drift=hypot(m[12]-z.weaponGrip.x,m[13]+z.weaponGrip.y-sp.viewH);
            check(drift<.003,where+' wrist '+drift);
            if(type==='warden'||type==='fire_chief'){
              const sockets=type==='warden'?[[z.coilHub,f.wall,-15.6,.2],[z.arrester,f.pin,0,9.3]]:
                [[z.valve,f.dial,0,0],[z.jet,f.pack,10.4,-12.1]];
              for(const [pt,node,x0,y0] of sockets){
                const m=node.matrixWorld.elements;
                const err=hypot(m[12]+m[0]*x0+m[4]*y0-pt.x,m[13]+m[1]*x0+m[5]*y0+pt.y-sp.viewH);
                check(err<.01,where+' device '+err);
              }
            }
            if(type==='juggernaut'&&z.state==='breaker'){
              const dx=z.toolTip.x-x-facing*BossAttacks.hammerOffset(z);
              check(abs(tool)<.01&&abs(dx)<.1&&abs(z.toolTip.y-y)<.1,where+' hammer '+dx+' '+tool);
              rift++;
            }
            if(type==='executioner'&&name.startsWith('jam')&&i>20&&i<173){
              const dx=z.toolTip.x-x-facing*HeavySteps.sawOffset(z);
              check(abs(dx)<.1&&abs(z.toolTip.y-y)<.1&&abs(tool)<.01,where+' jam '+dx+' '+tool);
              jams++;
            }
            if(name==='whirl'&&z.state==='whirlwind'){
              check(abs(abs(r.root.scale.x)-k)<.01,'Squeezed body');
              if(f.visor.visible)front++;
              if(f.nape.visible)rear++;
            }
            if(name==='attack'&&i===35||name==='walk1'&&i===22||name==='rift3'&&i===43||
              name==='wave'&&i===63||name==='beam'&&i===103||name==='acid'&&i===77||name==='raise'&&i===77||name==='jam1'&&i===63||name==='cross'&&i===79||name==='mortar'&&i===52||name==='whirl'&&(i===65||i===76)){
              z.spinning=o.whirlSpin;
              starts.push(z);
            }
            poses++;
          }
          if(type==='overlord'){
            for(const height of [246,280,378])for(const hitDir of [1,-1]){
              const duel={day:30,duration:.54,since:10,releaseAt:10.54,active:.91,breakAt:-5,action:'leap'};
              let prev=null;
              for(let i=0;i<271;i++){
                const v=min(1,i/200),jumpZ=512*v*(1-v);
                const z={type,x,y,facing,height,state:i<200?'overlord_jump':'chase',
                  stateTimer:.91*(1-v),impactAt:i>=200?11.45:-5,isBoss:true,duel};
                const a=pose(type,z,{time:10.54+i*.91/200,jumpZ,y:y-jumpZ,airBlend:1,
                  flinch:.5+.5*Math.sin(i),hitDir,jumpVz:512*(1-2*v)/.91});
                const low=a.gap*a.k;
                const line=height>300?535:359;
                check(a.high*a.k<line-17,type+' clipped leap '+height+' '+i+' '+a.high*a.k);
                check(low>=jumpZ-.04&&(i<200||low<.04),type+' jump '+height+' '+i+' '+low);
                if(prev!=null)check(abs(low-prev)<5,type+' sudden height change '+i);
                prev=low;jumps++;
              }
            }
          }
          if(HeavySteps.active({type})){
            for(const height of [246,271,280,310,342,369,378,390]){
              const actions=type==='overlord'?['wave','beam','acid']:['wave','reactor'];
              for(const action of actions)for(const hitDir of [-1,1])for(const flinch of [0,.5,1]){
                const beam=action==='beam',acid=action==='acid';
                const times=beam?[0,.02,.2,.77,.91]:acid?[0,.092,.184,.276]:action==='wave'?[0,.032]:[0,.032,.44,.47];
                for(const dt of times){
                  const duel={day:type==='overlord'?30:24,duration:.85,since:10,releaseAt:10.85,
                    recoverUntil:11.63,breakAt:-5,action};
                  const z={type,x,y,facing,height,state:beam?'beam_charge':'chase',stateTimer:-dt,isBoss:true,duel};
                  const a=pose(type,z,{time:10.85+dt,hitDir,flinch});
                  const hand=beam?z.emitter:acid?z.mouth:z.toolTip;
                  const err=hypot(hand.x-x-facing*(beam?66:acid?54:76),
                    hand.y-y+(beam?min(100,height*.4):acid?.64*height:0));
                  const where=type+' '+action+' '+height+' '+dt+' ';
                  check(err<.08,where+' emitter '+err);
                  check(abs(a.gap)<.01&&abs(a.feet)<.015,where+' ground '+a.gap);
                  if(beam)beams++;else if(acid)spit++;else waves++;
                }
              }
            }
          }
          if(type==='butcher'||type==='alpha_butcher'){
            for(const height of [217,246,310,342,385]){
              for(const action of type==='butcher'?['cleaver','hook']:['axe']){
                const duel={day:5,duration:.64,since:10,releaseAt:-10,breakAt:-5,action};
                const z={type,x,y,facing,height,state:'windup',isBoss:true,duel};
                const from=pose(type,z,{time:10.64});
                const err=hypot(z.toolTip.x-x-facing*76,z.toolTip.y-y+115);
                check(err<.08&&from.f.tool.visible,type+' '+action+' release '+height+' '+err);
                if(action==='hook'){throws++;continue;}
                const ep={owner:z,x:x+facing*76,y:y-115,vx:facing*580,isSpinningCleaver:action==='cleaver',
                  isBoomerangCleaver:action==='axe',flight:.04,rot:.38,age:.04};
                CombatSystem.enemyProjectiles.push(ep);
                z.state='chase';duel.releaseAt=10.64;duel.recoverUntil=10.98;
                const fly=pose(type,z,{time:10.68});
                check(!fly.f.tool.visible,type+' duplicated blade');
                const c=document.createElement('canvas').getContext('2d');
                c.translate(100-ep.x,75-ep.y);
                Ordnance.render(c,ep);
                CombatSystem.enemyProjectiles.pop();
                const returned=pose(type,z,{time:12.48});
                check(returned.f.tool.visible,type+' missing blade');
                throws++;
              }
            }
          }
          if(type==='matriarch')for(const height of [217,246,310,342,385])for(let i=0;i<4;i++){const duel={day:9,duration:.76,since:10,releaseAt:10.76,recoverUntil:11.1,breakAt:-5,action:'acid'};const z={type,x,y,facing,height,state:'chase',isBoss:true,duel};const aim=pose(type,z,{time:10.76+.092*i,attackLunge:(.325-i*.092)/.8,flinch:.57}); const err=hypot(z.toolTip.x-x-facing*54,z.toolTip.y-y+.64*height);check(err<.08&&Math.abs(aim.feet)<.015,type+' disconnected acid '+err);spit++;}
          if(type==='warden'||type==='general_z'){
            for(const height of [217,246,310,342,385]){
              for(const dx of [0,90,210,405,530,1049]){
                const duel={day:type==='warden'?12:27,markX:x+facing*dx,duration:.53,since:10,releaseAt:10.53,
                  recoverUntil:10.87,breakAt:-5,action:'mortar'};
                for(const flinch of [0,.5,1])for(const hitDir of [-1,1]){
                  const z={type,x,y,facing,height,state:'chase',isBoss:true,duel,chargeDir:facing};
                  const a=pose(type,z,{time:10.53,attackLunge:.4,flinch,hitDir});
                  const m=BossAttacks.launchPoint(z),err=hypot(z.toolTip.x-m.x,z.toolTip.y-m.y);
                  check(err<.08&&abs(a.feet)<.015,type+' disconnected mortar '+height+' '+err);
                  launch++;
                }
              }
            }
          }
          if(type==='general_z'){
            for(const height of [217,246,310,342,385])for(const action of ['slash','cross']){
              const cross=action==='cross',pace=cross?.245:.166;
              for(const hitDir of [-1,1])for(const flinch of [0,.5,1])for(let i=0;i<3;i++){
                const duel={day:cross?27:15,duration:.72,since:10,releaseAt:10.72,
                  recoverUntil:11.06+2*pace,breakAt:-5,action};
                const z={type,x,y,facing,height,state:'chase',isBoss:true,duel,chargeDir:facing};
                const a=pose(type,z,{time:10.72+i*pace,attackLunge:max(0,.325-pace*i)/.8,flinch,hitDir});
                const err=hypot(z.toolTip.x-x-facing*76,z.toolTip.y-y+(cross&&i===1?136:75));
                check(err<.08&&a.f.mask.visible===cross&&a.f.launcher.visible===cross,type+' cut '+i+' '+err);
                cuts++;
              }
            }
          }
          if(type==='commando_z'){
            for(const height of [217,246,278,310,342,385]){
              for(const flinch of [0,.5,1]){
                for(let i=0;i<=200;i++){
                  const s=.44*i/200,jumpZ=330*s-525*s*s;
                  const z={type,x,y,facing,height,state:'chase',isMiniBoss:true,
                    eliteTimer:.44-s,eliteState:'backflip'};
                  const a=pose(type,z,{time:11.2+s,y:y-jumpZ,jumpZ,airBlend:1,
                    backflipRot:facing*i/200*6.38,flinch,hitDir:1});
                  check(a.gap>-.01,type+' roll '+height+' '+i+' '+a.gap);
                  flips++;
                }
                for(const dx of [61,158,210,405,530,880])for(const hitDir of [1,-1]){
                  const z={type,x,y,facing,height,state:'chase',isMiniBoss:true,
                    firedAt:12,mortarTargetX:x+facing*dx};
                  const a=pose(type,z,{time:12,flinch,hitDir,attackLunge:.25/.72});
                  const m=CombatSystem.mortarBore(z),err=hypot(z.toolTip.x-m.x,z.toolTip.y-m.y);
                  check(err<.08&&abs(a.gap)<.01,type+' disconnected sight '+height+' '+err);
                  launch++;
                }
              }
            }
          }
          if(type==='commando_z'){
            const dtList=[15,20,30,40,60,90,120,240];
            for(const rate of dtList){
              const dt=1/rate;
              E.zombies.length=0;E.player.x=x+facing*133;E.cameraX=0;E.time=4;
              const z=EnemySystem.spawnMiniBoss(1,E,false,1,type);
              z.x=x;z.y=E.groundY;z.facing=facing;z._isMoving=true;z._moveBlend=1;z.walkDistance=95;
              let seen=0;
              for(let i=0;i<Math.ceil(.84*rate);i++){
                E.time+=dt;
                EnemySystem.update(dt,E);
                const up=z.jumpZ;
                const a=pose(type,z,{time:E.time,jumpZ:up,y:y-up,airBlend:z._airBlend,
                  backflipRot:z.backflipRot,moveBlend:z._moveBlend,moving:z._isMoving,
                  walkDistance:z.walkDistance,stridePhase:z.animTime*7.4});
                check(a.gap>-.01,type+' '+rate+'fps step '+i+' '+a.gap);
                if(z.eliteState==='backflip')seen++;
                liveSteps++;
              }
              check(seen>0&&!z.jumpZ,type+' missing landing '+rate);
            }
          }
          if(type==='plague_doc'){
            for(const height of [217,246,274,310,342,385]){
              for(const hitDir of [1,-1])for(const flinch of [0,.5,1]){
                const z={type,x,y,facing,height,state:'chase',isMiniBoss:true,firedAt:12};
                const a=pose(type,z,{time:12,flinch,hitDir,attackLunge:.28/.72});
                const err=hypot(z.toolTip.x-x-facing*83,z.toolTip.y-y+131);
                check(err<.08&&abs(a.gap)<.01,type+' injector '+height+' '+err);
                brews++;
              }
            }
          }
          if(!GameData.BOSSES[type]){
            for(const height of [217,246,278,310,342])for(const flinch of [0,.5,1])for(const hitDir of [1,-1]){
              const eliteState=({executioner:'anchor',commando_z:'beacon',plague_doc:'serum'})[type];
              const z={type,x,y,facing,height,state:'chase',isMiniBoss:true,eliteState,
                ambush:{kind:eliteState,stage:'wind',at:10.81,wind:.39}};
              const a=pose(type,z,{time:11.2,hitDir,flinch});
              const m=HuntDevices.palm(z);
              const err=hypot(z.deviceHand.x-x-facing*m.x,z.deviceHand.y-y+m.h+35);
              check(err<.08&&abs(a.gap)<.01,type+' throw '+height+' '+err);
              devices++;
            }
          }
          for(const z of starts)for(const dir of [-1,1]){
            const fallen={type,x,y,age:0,height:z.height,day:z.duel?.day,rigPose:z.rigPose,spinning:z.spinning,bossId:z.isBoss?type:null,fallDir:dir};
            for(let i=0;i<=60;i++){
              const t=i/60;
              fallen.age=t*.86;
              const a=min(1,t/.82);
              const fall=a*a*(.58+.42*a);
              const {r,f,body,gap,tool}=pose(type,z,{actor:null,fallen,collapseRot:fall*1.55,
                progress:t,fall,fallDir:dir});
              check(abs(body)<.03&&gap>-.03,type+' fall '+dir+' '+i+' '+body+' '+gap);
              if(f.tool&&!r.tpl.rig.costume.strapped&&i===60){
                check(tool<.03&&fallen.loose?.life>.99,type+' dropped tool '+tool);tools++;
              }
              falls++;
            }
          }
        }
      }
      check(slip<.002&&steps>0&&rift>0,'Slide or missing impact '+slip);
      check(front>0&&rear>0&&throws===30,'Blade coverage');
      // Compare silhouettes from both reflection paths in this test only.
      const gpu=sp.renderer;
      const stage=createCanvasStage(true);
      const canvas=document.createElement('canvas'),pw=canvas.width=Math.ceil(E.viewWidth*.34),ph=canvas.height=66;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      stage.setPixelRatio(pw/E.viewWidth);
      const cam={left:0};
      const bytes=new Uint8Array(4*pw*ph);
      const select=gpu.setRenderTarget;
      let selected;
      gpu.setRenderTarget=function(t){
        if(t?.width>=pw&&t?.height===80)selected=t;
        return select.apply(this,arguments);
      };
      let mirrors=0;
      const trial={since:-5,releaseAt:-3,breakAt:-5,action:'',recoverUntil:-5,day:24,phase:1};
      const eng={...E,groundY:540};
      for(const type of models){
       for(const facing of [-1,1]){
        const boss=!!GameData.BOSSES[type];
        const a=pose(type,{x,y,type,facing,height:310,walkDistance:0,hp:470,maxHp:500,
          isMiniBoss:!boss,isBoss:boss,state:'chase',duel:boss?trial:null},{time:14.25});
        RoadDeck.reflectCamera(cam,sp.viewH-540,66,false);
        c.clearRect(0,0,pw,ph);
        stage.render(a.r.root,cam,c);
        const test=c.getImageData(0,0,pw,ph).data;
        const ok=WetStage.before(sp,eng,false,false,p._activeRoots.length);
        check(ok&&selected,'No wet pass '+type);
        gpu.readRenderTargetPixels(selected,0,0,pw,ph,bytes);
        WetStage.after();
        let same=0,all=0,g=0,c2=0;
        for(let i=0;i<ph;i++)for(let j=0;j<pw;j++){
          const u=test[(i*pw+j)*4+3]>88,v=bytes[((ph-1-i)*pw+j)*4+3]>88;
          if(v||u)all++;
          if(u&&v)same++;
          if(v)g++;if(u)c2++;
        }
        check(g>300&&c2>300&&same/all>.92,type+' reflection '+facing+' '+g+' '+c2+' '+same/all);
        mirrors++;
       }
      }
      gpu.setRenderTarget=select;
      return {models:models.length,mirrors,jumps,waves,beams,brews,liveSteps,flips,devices,jams,cuts,launch,spit,throws,front,rear,poses,falls,steps,tools,rift,slip:+slip.toFixed(5),contact:+contact.toFixed(5)};
    });
    assert.ok(failedSheets>=info.models,'Boss backup path was never exercised');
    console.log('Reserve costumes',info);
    assert.deepEqual(faults,[]);
  }finally{await page.close()}
};
