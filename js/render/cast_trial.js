// Deterministic rehearsal. This also supplies the per-clip timing markers
// for the in-game inspection screen, so scrubbing never simulates combat.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {clamp,gate,pulse,wrap,TAU,mix}=M;
  const {min,max,sin,cos,PI}=Math;
  const pace=[0,1.08,.54,1.26,1.34,.99,.84,.475,.73,.85,1.07,1.15,1.25,.567,1.39,1.19,1.11,1.3,1.1,1.08,1.12,1.18,.81,1.33,1.09,1.13,1.3,.96,1.19,1.1,1.43,1.39];
  const strike=[0,.79,.555,.94,1.05,.8,.655,.61,.65,.76,1.42,.97,1.18,.59,.9,.82,.73,1.09,.77,.91,.86,1.1,.71,1.08,.9,.77,1,.97,1.08,.87,1.2,1.22];
  const seconds={
    pounce:.88,vault:1.04,climb:1.43,bare:.74,unarmed:.88,ram:1.12,slam:1.44,throw:1.13,slab:1.34,
    mutagen:1.1,spit:1.04,lob:1.32,scream:1.46,lunge:1.1,brew:1.34,raise:1.68,smoke:1.15,
    serum:.636,anchor:.697,beacon:.628,
    rush:1.58,stuck:1.21,aim:1.41,backflip:1.07,rift:1.38,double:1.09,charge:1.41,freight:1.32,volt:1.23,
    mortar:1.35,wall:1.56,slash:1.03,blade:.94,command:1.31,cross:1.34,hook:1.44,cleaver:1.4,
    axe:1.52,whirl:1.47,flame:1.38,rocket:1.28,brood:1.66,rain:1.32,acid:1.26,wave:1.4,reactor:1.68,
    beam:1.6,leap:1.56
  };
  const cues={vault:.79,backflip:.81,leap:.8,pounce:.592,climb:.4,cross:.61,whirl:.66,stuck:.21};
  const dashes=new Set(['charge','double','rocket','rush','blade','ram','lunge','command','whirl']);
  const brake=n=>n===7?0:min(.293,.172+pace[n]*.094);
  function transfer(o,k){
    if(k>0&&k<1)o.review=k;
    o.move=1-gate(k,0,1);
  }
  const cards=[null],projectiles={hook:'hook',cleaver:'cleaver',axe:'battleaxe'};
  for(let n=1;n<=31;n++){
    const list=cards[n]=[];
    function entry(id,ru,en,dur,cue){
      const o={id,ru,en,dur,cue};
      list.push(o);return o;
    }
    const combat=Object.values(M.catalogue[n]).sort((a,b)=>Number(b.id==='attack')-Number(a.id==='attack'));
    const wind=2*pace[n]+brake(n),len=wind+strike[n]+.38;
    entry('cycle','Подход и атака','Approach and attack',len,(wind+.58*strike[n])/len);
    entry('move',n===7?'Галоп':n===2||n===13?'Бег':'Походка',n===7?'Gallop':n===2||n===13?'Run':'Walk',pace[n]*2);
    if(n===2)entry('sprint','Ускорение','Sprint',pace[n]*1.57);
    for(const c of combat)entry(c.id,c.ru,c.en,c.id==='attack'?strike[n]:seconds[c.id]||1.02,cues[c.id]??.58);
    entry('hit','Попадание','Hit',.87,.31);
    entry('fall','Падение назад','Fall back',n>=23?1.46:1.14,.28);
    entry('trip','Падение вперёд','Fall forward',n>=23?1.4:1.09,.28);
    entry('idle','В стойке','Guard',1/M.gaits[n].hz);
  }
  function trial(n,key,t){
    const cardsN=cards[n],clip=(typeof key==='string'?cardsN.find(q=>q.id===key):cardsN[key])||cardsN[0];
    const id=clip.id,time=clamp(t)*clip.dur;
    const o={time,phase:0,move:0,action:'',u:0,fade:1};
    if(id==='move'||id==='sprint'){
      o.move=1;o.phase=2*t;o.sprint=id==='sprint'?1:0;
      o.time=t*Math.max(1,Math.round(clip.dur*M.gaits[n].hz))/M.gaits[n].hz;
    }else if(id==='cycle'){
      const stop=2*pace[n],hold=brake(n),advance=stop+hold,at=(time-advance)/strike[n];
      o.phase=min(2,time/pace[n]);
      if(n===7)o.move=1-gate(time,advance-.24*pace[n],advance+.08*strike[n])+gate(at,1,1+.38/strike[n]);
      else if(n!==17&&at>1)transfer(o,clamp((clip.dur-time)/.38));
      else transfer(o,clamp((time-stop)/hold));
      if(n===2)o.sprint=gate(time,.2,.56)*(1-gate(time,stop-.22,advance));
      if(at>=0){o.action='attack';o.u=clamp(at);}
    }else if(id==='hit'){
      o.hit=pulse(t,.178,.31,.73);o.hitHeight=.83;
      o.phase=t*.61;o.move=1-.86*pulse(t,.12,.34,.92);
    }else if(id==='fall'||id==='trip'){
      const q=min(.31,t);
      o.time=q*clip.dur;o.phase=q*1.35;o.hit=pulse(q,.179,.28,.435);o.move=1-.66*gate(q,.179,.35);
      o.fall=clamp((t-.31)/.559);o.fallDir=id==='fall'?1:-1;
      o.lift=id==='fall'?4.5:0;
    }else if(id!=='idle'){
      o.action=id;o.u=t;
      if(id==='bare'||id==='unarmed')o.bare=true;
      if(dashes.has(id)){
        const start=id==='rush'?.335:.412,end=id==='whirl'?.841:.752;
        o.surge=true;
        transfer(o,t<start?clamp((start-t)/.155):clamp((t-end)/.16));
        o.phase=clamp((t-start)/(end-start))*(id==='rush'?2:1);
      }
    }
    // Close the breathing cycle on replay, without changing cue times.
    if(id!=='move'&&id!=='sprint'&&id!=='fall'&&id!=='trip'){
      const cycles=clip.dur*M.gaits[n].hz;
      o.seed=(max(1,Math.round(cycles))-cycles)*t*TAU;
    }
    const a=o.action,u=o.u;
    if(n===17&&a){
      o.fade=1-gate(u,.578,.649);
      o.u=min(.593,u);o.burst=clamp((u-.56)/.3);o.move*=1-gate(u,.43,.58);
    }
    if(a==='pounce'||a==='vault'||a==='backflip'||a==='smoke'||a==='leap'){
      const start=a==='leap'?.383:a==='backflip'?.204:a==='smoke'?.405:n===7?.31:.21;
      const end=a==='smoke'?.74:n===7?.764:a==='leap'?.785:.805;
      const p=clamp((u-start)/(end-start));
      const height=a==='pounce'?44:a==='smoke'?15:a==='backflip'?57:a==='vault'?52:68;
      o.liftPose=4*p*(1-p)*height;
      o.air=sin(PI*p);
      if(a==='backflip')o.rot=TAU*gate(p,.01,.98);
      if(a==='vault')o.rot=-.32*o.air;
    }
    if(a==='climb'){
      o.air=gate(u,.036,.225)*(1-gate(u,.74,.96));
    }
    if(projectiles[a]&&u>.58&&u<.91){
      o.flight=(u-.58)/.33;o.cast=projectiles[a];
    }
    return o;
  }
  function trialBounds(f,clip){
    const r=f.rig,n=r.num;
    const toss=n===12&&(clip.id==='throw'||clip.id==='slab');
    let left=Infinity,top=-20,right=-Infinity,bottom=0;
    for(let i=0;i<=72;i++){
      const opt=trial(n,clip.id,i/72);
      M.sample(f,opt);
      const q=M.limits(f);
      left=min(left,q.l);top=min(top,q.t);right=max(right,q.r);bottom=max(bottom,q.b);
      if(toss){
        const load=M.loadStone(f);
        if(load){
          const radius=load.slab?27:16;
          left=min(left,load.x-radius);right=max(right,load.x+radius);
          top=min(top,load.y-radius);
        }
      }
    }
    // Leave room for the first part of the device arc. Resolve its
    // initial position independently of playback speed and scrub time.
    let socket,cargo;
    if(toss){
      M.sample(f,trial(n,clip.id,.58));
      const q=M.loadStone(f);
      cargo={x:q.x,y:q.y,slab:q.slab};
      left=min(left,q.x-(q.slab?65:54));top=min(top,q.y-(q.slab?62:25));
    }
    if(clip.id===M.deployments[n]){
      M.sample(f,trial(n,clip.id,.58));
      socket={x:f.palm[0].x,y:f.palm[0].y};
      left=min(left,socket.x-33);top=min(top,socket.y-34);
    }
    return {left:left-1.6,right:right+1.6,top:top-2,bottom:bottom+1,socket,cargo};
  }
  // Inspection poses use the same lengths, pivots, cuffs and underpainting
  // as combat. Never reassemble the old cut-outs for a bend test.
  function study(f,k=0,side=0,region='all'){
    const r=f.rig,p=f.p,n=r.num;
    const all=region==='all',arms=all||region==='arms',legs=all||region==='legs';
    const flex=global.DayZRest.flex(r.s,k,side,region);
    M.begin(f,{time:0,phase:0,move:0});
    f.action='';f.u=0;f.track=null;
    for(const id in f.twist)f.twist[id]=0;
    if(n===7){
      M.hound(f,{time:0,phase:0,move:0});
      const front=arms?6*k:0,back=legs?6*k:0;
      p.chest.a+=(back-front)*M.D;
      p.root.y+=back;p.chest.y+=back;p.head.y+=front;
      p.head.a+=(flex.head||0)*M.D;
      for(let i=0;i<2;i++){
        const d=side===i?1:.75;
        for(const fore of [true,false]){
          const a=(fore?'upper':'thigh')+i,b=(fore?'fore':'calf')+i,v=(fore?'hand':'hock')+i;
          const root=p[a],end=p[v];
          root.y+=d*(fore?front:back);
          root.x-=d*(fore?front:back)*.36;
          M.solve(root,p[b],end,end.x,end.y,r.base[b],r.base[v],fore?-1:1);
        }
      }
    }else{
      f.lean=-(flex.chest||0);
      f.look=(flex.head||0)-f.lean;
      f.shift=legs?(side?-1:1)*k*1.72:0;
      f.twistBody=f.breath=0;
      f.sink=-1.42+(legs?5.18*k:0);
      const left=r.legs[0],right=r.legs[1];
      f.width=clamp(.5*(Math.abs(left.knee.x+left.ankle.x)+Math.abs(right.knee.x+right.ankle.x)),4.5,9.4);
      M.plant(f);M.torso(f);
      for(let i=0;i<2;i++){
        const d=i?-1:1,arm=r.arms[i],v=arms?k*(side===i?1:.73):0;
        const open=clamp(Math.abs(arm.elbow.dir/M.D),31,53);
        const angle=(open+(n===30?3:0))*d;
        const hinge=clamp(r.s.elbow||71,52,84);
        const upper=angle-d*18*v,fore=angle+d*(3+v*(hinge-18));
        const palm=d*(min(open,35)+v*(hinge-32));
        M.arm(f,i,[upper,fore,palm]);M.clearance(f,i);
      }
    }
    for(const b of r.links)f.twist[b.id]=flex[b.id]||0;
    M.detail(f);
    if(n!==7){
      for(const b of r.links)if(b.id.startsWith('guard'))p[b.id].a=p.chest.a+(flex[b.id]||0)*.48*M.D;
    }
    return M.nodes(f);
  }
  function studyBounds(f){
    let left=Infinity,top=-20,right=-Infinity,bottom=0;
    for(const phase of [0,1])for(const amount of [0,.5,1]){
      study(f,amount,phase);
      const q=M.limits(f);
      left=min(left,q.l);top=min(top,q.t);right=max(right,q.r);bottom=max(bottom,q.b);
    }
    return [left-2,top-2,right+4-left,bottom+4-top];
  }
  Object.assign(M,{cards,trial,pace,strike,trialBounds,projectiles,study,studyBounds});
})(window);