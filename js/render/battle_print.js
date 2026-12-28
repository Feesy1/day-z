(function(global){
  'use strict';
  // A single panel from the player's closing fight. Keep the three layers on
  // the graphics device, with no pixel readback, file, URL or save data.
  let shot=null, page=null, wants=null;
  const bus=global.EventBus;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function start(e){
    detach();
    shot=wants=null;
    const m=e.dayConfig;
    if(e.mode!=='campaign'||e.isReplay||!m?.missionId||m.biome==='art_test'||
        m.slot+1!==global.GameData.getDayMissions(m.day).length)return;
    shot={player:e.player,id:m.missionId,day:m.day,priority:0,takes:0};
  }
  function cue(x,priority,delay,wide=0){
    const e=global.GameEngine;
    if(!shot||shot.done||shot.player!==e.player||!e.active||e.ended||e.paused||
        priority<=shot.priority||priority<=(wants?.priority||0)||(shot.takes>=2 && priority<10))return;
    if(!Number.isFinite(x))x=e.player.x+e.player.facing*163;
    if(x-e.cameraX<-18||x-e.cameraX>e.viewWidth+18)return;
    wants={x,priority,at:e.time+delay,wide};
  }
  // Prefer events that belong to this particular order, then a volley.
  for(const [name,rank,delay,span] of [
    ['post:bonnet',10,.094,820],['post:beam',9,.04,745],['post:wave',6,.35,785],
    ['train:step',6,.05,798],['train:arc',9,.038,870],
    ['defense:ground',10,.081,876],
    ['hive:turn',8,.06,702],
    ['bio:pulse',8,.039,722],
    ['hunt:break',10,.076,671],['blitz:chain',10,.126,777],
    ['boss:break',8,.087,846],['boss:reflect',8,.10,860],
    ['boss:collapse',10,.204,871],['road:breach',5,.11,762]
  ])bus.on(name,ev=>cue(ev?.x,rank,delay,span));
  bus.on('train:boarding',ev=>cue(ev.x,9,.78,935));
  bus.on('train:collision',ev=>cue(ev.x,10,.072,802));
  bus.on('nest:rupture',ev=>cue(ev.x,global.GameEngine?.nestsDestroyed>1?10:6,.068,738));
  bus.on('generator:pulse',ev=>{if(Number.isFinite(ev.targetX))cue(ev.targetX,8,.029,810);});
  bus.on('bio:deliver',()=>cue(global.PropsSystem.bioDropZoneX,10,.224,715));
  bus.on('enemy:killed',k=>{
    if(!shot)return;
    const z=k.zombie;
    if(z?.isHuntTarget)cue(z.x,9,.086,716);
    else if(!z?.isBoss&&shot.priority===0&&global.GameEngine.elapsed>1.7)
      cue(z?.x,3,.064,650);
  });
  function frame(e,w,h,scene,actors,fx){
    if(!wants||!shot||e.paused||shot.player!==e.player||e.time<wants.at)return;
    const q=wants;
    wants=null;
    const p=e.player;
    if(!p||e.time-q.at>.29||p.flashblindTimer>.38||p.hp<=0)return;
    if(e.rail&&q.priority===9&&!e.zombies.some(z=>z.railJump&&!z._dead))return;
    const x=p.x-e.cameraX,other=q.x-e.cameraX;
    if(Math.min(x,other)<18||Math.max(x,other)>w-18)return;
    const center=(x+other)*.5;
    const width=Math.min(w,h*16/9,Math.max(q.wide,Math.abs(x-other)+334));
    const height=width*9/16;
    const left=clamp(center-width*.5,0,w-width);
    const top=clamp(e.groundY-height*.79,0,h-height);
    const pixels=clamp(Math.round(width*scene.width/w/16),24,54);
    if(!page) {
      page=document.createElement('canvas');
      page.id='comic-field-photo';
      page.setAttribute('aria-hidden','true');
    }
    const widthPx=pixels*16,heightPx=pixels*9;
    if(page.width!==widthPx||page.height!==heightPx){
      page.width=widthPx;
      page.height=heightPx;
    }
    const ctx=page.getContext('2d',{alpha:false});
    if(!ctx)return;
    for(const layer of [scene,actors,fx]){
      if(!layer)continue;
      const sx=layer.width/w,sy=layer.height/h;
      if(!(sx>0&&sy>0))return;
      ctx.drawImage(layer,left*sx,top*sy,width*sx,height*sy,0,0,widthPx,heightPx);
    }
    shot.takes++;
    shot.time=Math.max(0,Math.floor(e.elapsed*10));
    shot.priority=q.priority;
    shot.gun=p.activeWeaponId;
  }
  function finish(r){
    if(!shot)return;
    wants=null;
    if(r.victory&&r.missionId===shot.id&&shot.takes){
      shot.done=true;
      shot.player=null;
    }else shot=null;
  }
  function detach(){
    if(page?.parentNode){
      page.parentNode.classList.remove('has-field-photo');
      page.remove();
    }
  }
  function place(day,lang){
    detach();
    if(!day||!shot?.done||shot.day!==day||!page)return;
    const frame=document.getElementById('comic-frame-1');
    frame.appendChild(page);
    frame.classList.add('has-field-photo');
    const t=Math.floor(shot.time/10);
    const pad=n=>String(n).padStart(2,'0');
    const title=lang==='ru'?'ТВОЙ БОЙ':'YOUR FIGHT';
    const gun=global.GameData.WEAPON_MAP[shot.gun]?.name?.[lang];
    document.getElementById('comic-page-lbl-1').textContent=title+'  ·  '+pad(Math.floor(t/60))+':'+pad(t%60)+(lang==='ru'?',':'.')+(shot.time%10)+(gun?'  ·  '+gun:'');
  }
  global.BattlePrint={start,frame,finish,place,detach};
})(window);
