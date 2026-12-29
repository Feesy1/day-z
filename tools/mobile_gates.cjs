/* node tools/smoke.cjs --perf --gates
 * Use the real RAF, renderer, controls and district crossing logic. Only the
 * completed objective is staged. No wall-clock FPS requirement on CI hosts.
 */
const assert=require('node:assert/strict');

module.exports=async function gates(page, backend){
  for(const id of ['d1_m0','d3_m1','d12_m0']){
    const result=await page.evaluate(async id=>{
      const e=GameEngine,r=GameRenderer;
      const mission=Itinerary.mission(id),save=SaveManager.state;
      save.unlockedDay=mission.day;
      for(const post of GameData.getDayMissions(mission.day)){
        if(post.slot<mission.slot)save.clearedPins[post.missionId]=true;
      }
      const update=e.update,draw=r.renderWorld;
      const canvas=document.querySelector('#game-canvas');
      const actor=SpineWebGL.canvas;
      const resize=countResizes(actor);
      const wet=window.WetStage?.stats.frames||0;
      const frames=[],work=[],poses=new Set();
      let active=false,begin,last,start,dtTotal=0,timer;
      // Track assignments even if the device dimensions did not change.
      // Assigning the same size again can still discard a WebGL framebuffer.
      function countResizes(c){
        let count=0;
        for(const key of ['width','height']){
          const desc=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,key);
          Object.defineProperty(c,key,{configurable:true,get:desc.get,
            set(v){if(active)count++;desc.set.call(this,v);}});
        }
        return ()=>count;
      }
      try{
        GameUI.launchMission({mode:'campaign',mission,journey:true,resume:{atSite:true}});
        e.update=()=>{};
        await new Promise(resolve=>setTimeout(resolve,560));
        if(e.shore){
          // Retain a completed splash, as after a real barrel kill. The
          // outgoing district preview has no combat corpse collection.
          e.shore.thrown=2;
          e.player.x=4650;
          e.cameraX=e.player.x-e.viewWidth*.36;
        }
        const roof=e.journey.roof;
        if(roof){
          // The measured section starts at the physical driver's cab.
          // Park all of the completed shutters behind the camera.
          roof.index=roof.locks.length;
          for(const lock of roof.locks)lock.open=e.time-8;
          e.player.x=roof.furthest=roof.finish;
          e.cameraX=e.player.x-e.viewWidth*.36;
          e.journey.lastX=e.player.x;
          roof.dockingAt=e.time-2;
          e.trainSpeedMult=.12;
        }
        e.endMission(true);
        if(!e.atExit)throw Error('Missing departure '+id);
        const destination=e.journey.next.missionId;
        return await new Promise((resolve,reject)=>{
          timer=setTimeout(()=>reject(Error('No gate crossing '+id)),24000);
          e.update=function(dt){
            if(!active){
              active=true;
              begin=last=performance.now();
            }
            start=performance.now();
            e.touchState.left=false;e.touchState.right=true;
            e.touchState.fire=!e.atExit;
            update.call(this,dt);
            dtTotal+=dt;
          };
          r.renderWorld=function(ctx,w,h,engine,fx){
            if(Math.abs(ctx.getTransform().a-window.__WORLD_DPR__)>.0001 ||
               (fx&&Math.abs(fx.getTransform().a-window.__WORLD_DPR__)>.0001)){
              return reject(Error('Mismatched render layers '+id));
            }
            draw.apply(this,arguments);
            const now=performance.now();
            const wrong=c=>c.width!==2532||c.height!==1170;
            if(wrong(canvas)||SpineWebGL.inDom&&wrong(actor)||ArtQuality.level!=='high'||window.__DYN_RES_SCALE__!==1){
              return reject(Error('Changed resolution '+id));
            }
            poses.add(Math.round(w*10));
            frames.push(now-last);work.push(now-start);
            last=now;
            if(dtTotal<5.35)return;
            const p95=list=>+list.sort((a,b)=>a-b)[Math.ceil(list.length*.95)-1].toFixed(2);
            resolve({id,crossed:destination===e.journey.post.id&&e.onRoad,frames:frames.length,
              fps:+(frames.length*1000/(now-begin)).toFixed(1),p95FrameMs:p95(frames),p95WorkMs:p95(work),
              gapsOver25ms:frames.filter(t=>t>25).length,zooms:poses.size,
              resized:resize(),reflected:(window.WetStage?.stats.frames||0)-wet});
          };
        });
      } finally {
        clearTimeout(timer);
        delete actor.width;delete actor.height;
        e.update=update;r.renderWorld=draw;e.stopMission();
      }
    },id);
    console.log(JSON.stringify(result));
    assert(result.frames>0&&result.crossed);
    if(id==='d1_m0')assert(result.zooms>12);
    if(backend==='WebGL'){
      assert(result.reflected>result.frames*.85);
      assert(result.resized<=2);
    }
  }
};
