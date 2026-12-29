/* node tools/smoke.cjs --scenery
 * Live animation on all playspaces, plus deterministic checks on the
 * separately composited backgrounds. Uses an isolated mobile context.
 */
'use strict';
const assert=require('node:assert/strict');

module.exports=async function scenery(browser,url){
  const cpu=Number(process.env.PERF_CPU||3);
  const seconds=Number(process.env.PERF_SECONDS||2);
  const canvas=process.env.PERF_CANVAS==='1';
  const quality=process.env.PERF_QUALITY||'high';
  const ids=(process.env.PERF_SCENES||'1.0,1.1,2.0,2.1,3.0,3.1,3.2,5.1,6.0,9.0,9.1,10.0,19.1,24.0,28.0,30.1').split(',');
  assert(cpu>=1&&cpu<=20&&seconds>=.5&&seconds<=12);
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ru-RU',deviceScaleFactor:3});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  page.on('console',m=>{if(m.type()==='error'||/road mesh unavailable|ZDay frame error|[Rr]eferenceError/i.test(m.text()))errors.push(m.text());});
  try{
    await page.addInitScript(quality=>{
      Object.defineProperty(window,'AudioContext',{value:undefined});
      Object.defineProperty(window,'webkitAudioContext',{value:undefined});
      HTMLMediaElement.prototype.play=async function(){this.muted=true;};
      localStorage.setItem('zday_art_quality_v1',quality);
      localStorage.setItem('zday_touch_layout_v1',JSON.stringify({rate:'max',rumble:'off',fps:'off'}));
      localStorage.setItem('dead_journal_save_v2',JSON.stringify({
        muted:true,musicOff:true,unlockedDay:30,prologueDone:true,reducedEffects:true,
        lastWeaponId:'ak47',equipped:['ak47','pistol'],ownedWeapons:{ak47:5,pistol:5},ammo:{ak47:2600}
      }));
      let seed=341073;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    },quality);
    await page.goto(url+'?mobile=1&silent=1'+(canvas?'&canvas=1':''));
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    const info=await page.evaluate(async()=>{
      await WeaponGallery.preload('ak47',5).ready;
      await Walker2D.prefetch(['walker',...Object.keys(InkFrames)]);
      const gl=SpineWebGL.renderer.getContext?.();
      const ext=gl?.getExtension('WEBGL_debug_renderer_info');
      return {backend:gl?'WebGL':'Canvas',quality:ArtQuality.level,rooms:Object.keys(District.rooms),
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):undefined};
    });
    console.log(JSON.stringify({cpu,seconds,...info}));
    assert.equal(info.quality,quality);
    assert.equal(info.rooms.length,11);
    if(canvas)assert.equal(info.backend,'Canvas');
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    for(const id of ids){
      const result=await page.evaluate(async([id,seconds])=>{
        const [day,slot]=id.split('.').map(Number);
        const e=GameEngine,g=GameRenderer,old=g.renderWorld,update=e.update,dist=District.paint,estuary=Estuary.paint;
        const mission=GameData.getDayMissions(day)[slot];
        const intervals=[],frame=[],scene=[];
        let last,first,start,firstRendered,timer,ready=false,backendChange=false;
        let inside=0,districtCount=0,maxEnemies=0;
        const width=document.getElementById('game-canvas').width;
        const now=()=>performance.now();
        const p95=a=>a.length?+a.sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1].toFixed(2):0;
        try{
          GameUI.hideAllModals();
          GameUI.launchMission({mode:'campaign',mission});
          const key=GameData.BIOMES[e.biomeKey].bg;
          const sw=now(),passes=RoadWorld.passes;
          const measured=await new Promise((resolve,reject)=>{
            timer=setTimeout(()=>reject(Error('Stalled '+id)),(seconds+10)*1000);
            e.update=function(dt){
              start=now();inside=0;
              e.touchState.fire=true;e.touchState.aim=1;
              if(mission.type==='reach'||e.shore)e.keys.KeyD=true;
              update.call(e,dt);
            };
            District.paint=function(...args){
              const t=now();
              dist(...args);
              inside+=now()-t;districtCount++;
            };
            Estuary.paint=function(...args){
              const t=now();
              const view=estuary(...args);
              inside+=now()-t;districtCount++;
              return view;
            };
            g.renderWorld=function(...args){
              old.apply(g,args);
              const t=now();
              if(e.ended||e.paused)return reject(Error('Interrupted '+id));
              firstRendered??=t;
              if(!e.shore&&!DrawnDistrict.enabled(e)&&!g.rawBgImages?.[key])return;
              if(!ready){ready=true;firstRendered=t;return;}
              if(t-firstRendered<520)return;
              if(first==null){first=last=t;return;}
              intervals.push(t-last);last=t;
              maxEnemies=Math.max(maxEnemies,e.zombies.length);
              frame.push(t-start);scene.push(inside);
              backendChange||=document.getElementById('game-canvas').width!==width;
              if(t-first>=seconds*1000)resolve({id,key,fps:+(intervals.length*1000/(last-first)).toFixed(1),frames:intervals.length,
                startMs:Math.round(firstRendered-sw),p95ms:p95(intervals),p95cpu:p95(frame),p95scene:p95(scene),
                gaps:intervals.filter(x=>x>25).length,maxEnemies,roads:RoadWorld.passes-passes,triangles:RoadWorld.triangles,districtCount,width,backendChange});
            };
          });
          if(e.shore){
            // The hoist, the clock tower and the ferry enter at different
            // depths. Run the same marks backwards to catch clamped art,
            // cumulative camera drift or scene state written to the game.
            const test=document.createElement('canvas');
            test.width=1000;test.height=530;
            const c=test.getContext('2d'),rng=Math.random;
            const world={...e,shore:{...e.shore},viewWidth:885};
            const before=e.cameraX,metrics=SetPiece.meters;
            const marks=new Map();
            let peak=0;
            try{
              Math.random=()=>{throw Error('Pier art consumed gameplay RNG');};
              for(const x of [0,495,1505,1810,2150,2710,3730,4296,2710,1810,495,0]){
                world.cameraX=world.shore.start+x-world.viewWidth*.31;
                const view=estuary(c,world,world.viewWidth,250,10);
                const sample=[view.sun,view.station,view.ferry,view.horizon];
                if(!sample.every(Number.isFinite)||view.horizon<=50||view.horizon>=250)
                  throw Error('Invalid water plane at '+x);
                if(marks.has(x)&&sample.some((v,i)=>v!==marks.get(x)[i]))
                  throw Error('Landmark moved on return '+x);
                marks.set(x,sample);
                if(c.globalAlpha!==1||!c.getTransform().isIdentity||c.globalCompositeOperation!=='source-over')
                  throw Error('River layer state leaked');
                const count=metrics.bakes;
                estuary(c,world,world.viewWidth,250,11);
                if(metrics.bakes!==count)throw Error('New pier texture each frame '+x);
                peak=Math.max(peak,metrics.pixels);
              }
              const delta=marks.get(0).map((v,i)=>v-marks.get(4296)[i]);
              if(!(delta[0]>0&&delta[0]<delta[1]&&delta[1]<delta[2]&&delta[3]===0))
                throw Error('Sky and ferry moved together');
            }finally{Math.random=rng;}
            if(e.cameraX!==before||peak>4750000||!measured.districtCount)throw Error('Invalid river scene');
            measured.cachePixels=peak;measured.bakes=metrics.bakes;
          }else{
            // Exercise every seam in both directions. No renderer is
            // allowed to change the random stream used by level design.
            const quality=ArtQuality.level;
            const r=Math.random;
            const test=document.createElement('canvas'),plate=g._stageProjection;
            test.width=1172;test.height=640;
            if(!DrawnDistrict.enabled(e))throw Error('Unregistered district '+id);
            const c=test.getContext('2d'),img=null;
            const counter=e.kills;
            const before=e.player.x;
            const metrics=SetPiece.meters;
            let peak=0;
            try{
              Math.random=()=>{throw Error('Scenery consumed gameplay RNG in '+id);};
              const route=[1,-1,0,9,13,16,19,23,29,35,49,35,20,7,3,2,1,-1];
              for(const [index,i] of route.entries()){
                const shift=i*plate.tileW+(index%3===0?-.3:index%3===1?.4:97);
                dist(c,e,img,test.width,test.height,shift,plate);
                peak=Math.max(peak,metrics.pixels);
                if(c.globalAlpha!==1||!c.getTransform().isIdentity||c.globalCompositeOperation!=='source-over')
                  throw Error('Layer state leaked '+id);
                const baked=metrics.bakes;
                dist(c,e,img,test.width,test.height,shift,plate);
                if(metrics.bakes!==baked)throw Error('Rebaked cached artwork at rest '+id+' tile '+i);
              }
              if(peak>4750000)throw Error('Scenery cache budget exceeded '+id);
              measured.cachePixels=peak;
              measured.bakes=metrics.bakes;
            }finally{Math.random=r;}
            if(e.kills!==counter||before!==e.player.x||quality!==ArtQuality.level)throw Error('Scenery changed mission '+id);
            if(!measured.districtCount)throw Error('No scenery rendered in '+id);
          }
          return measured;
        }finally{
          clearTimeout(timer);
          g.renderWorld=old;e.update=update;District.paint=dist;Estuary.paint=estuary;
          e.stopMission();
        }
      },[id,seconds]);
      console.log(JSON.stringify(result));
      assert(result.frames>0&&result.width>=640);
      assert(result.roads>=result.frames,'Missing 2D road on '+id);
      assert.equal(result.triangles,0,'Road should not allocate geometry');
      assert.deepEqual(errors,[]);
    }
  }finally{await page.close();}
};
