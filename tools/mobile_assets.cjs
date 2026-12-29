/* node tools/smoke.cjs --mobile-assets
 * Exercise the same actor on both renderers, including a failed network
 * request, recovery, loss of a running GL context and the legacy setting.
 */
const assert=require('node:assert/strict');

module.exports=async function mobileAssets(browser,url){
  let reference;
  for(const mode of ['webgl','canvas','missing','classic']){
    const page=await browser.newPage({
      viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:'ru-RU'
    });
    try{
      const errors=[],network=[];
      let denied=0,broken=mode==='missing';
      page.on('pageerror',err=>errors.push(err.message));
      page.on('request',req=>network.push(new URL(req.url()).pathname));
      page.on('console',e=>{
        if(e.type()==='error'&&!e.text().includes('ERR_FAILED'))errors.push(e.text().slice(0,200));
      });
      if(broken)await page.route('**/assets/art_ref/**',async route=>{
        if(broken&&/\/(runner|worker|alex78)\.webp/.test(route.request().url())){
          denied++;
          return route.abort('failed');
        }
        await route.continue();
      });
      await page.addInitScript(()=>{
        for(const key of ['AudioContext','webkitAudioContext'])
          Object.defineProperty(window,key,{value:undefined});
        HTMLMediaElement.prototype.play=async function(){this.muted=true};
        localStorage.setItem('zday_art_quality_v1','high');
      });
      await page.goto(url+'?mobile=1&silent=1&'+mode+'=1');
      await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
      const opening=await page.evaluate(()=>({
        ready:ZDPuppet.hasHero('alex'),
        key:ZDPuppet._resolveHeroKey('alex')
      }));
      assert(opening.ready,'No hero on initial frame');
      const classic=mode==='missing'||mode==='classic';
      assert.equal(opening.key,classic?'alex':'ref_alex');
      for(const actor of ['alex','walker']){
        assert.equal(network.some(f=>f.includes('/assets/parts/'+actor+'/')),classic,mode+' '+actor);
      }
      const spriteCheck=await page.evaluate(async mode=>{
        const e=GameEngine;
        const native=createImageBitmap,active=new WeakSet(),close=ImageBitmap.prototype.close;
        const metrics={calls:0,current:0,peak:0};
        window.createImageBitmap=async(source,...args)=>{
          if(!(source instanceof Blob))return native.call(window,source,...args);
          metrics.calls++;
          if(mode==='canvas')throw Error('Use HTML decoder');
          const image=await native.call(window,source,...args);
          active.add(image);
          metrics.peak=Math.max(metrics.peak,++metrics.current);
          return image;
        };
        ImageBitmap.prototype.close=function(){
          if(active.delete(this))metrics.current--;
          close.call(this);
        };
        GameUI.launchMission({mode:'endless',biome:'suburbs'});
        e.update=()=>{};
        const ids=['walker','runner','bucket','leaper','scientist','firefighter','fire_chief',
          'spitter','exploder','riot','hazmat','raider','tank','screamer','hound_z'];
        await Promise.all(ids.map(id=>ZDPuppet.prepareRig(id)));
        window.createImageBitmap=native;
        ImageBitmap.prototype.close=close;
        if(!ids.every(id=>ZDPuppet.hasZombie(id)))
          throw Error('Missing '+ids.filter(id=>!ZDPuppet.hasZombie(id)));
        window.poseTest=()=>{
          const p=e.player,sp=SpineWebGL;
          sp.beginFrame(e.viewWidth,e.viewHeight,e.cameraX,0,0);
          for(const [i,id] of ids.entries()){
            const count=sp._usedCount;
            ZDPuppet.queueZombie(id,{x:p.x-240+i*48,y:e.groundY,flipX:i%2?1:-1,
              height:210,moveBlend:1,walkDistance:60,time:3.5,phaseSeed:1});
            if(sp._usedCount<=count)throw Error('Missing draw '+id);
          }
          if(!ArtRemaster._classic){
            for(const type of ['walker',...Object.keys(InkFrames)]){
              if(!Walker2D.ready(type))continue;
              for(const part of ['arm','leg']){
                if(!Walker2D.queueLimb({x:p.x,y:p.y,rot:0,type,flipX:1},part))
                  throw Error('Missing fragment '+type+' '+part);
              }
            }
          }
          const canvas=document.getElementById('game-canvas');
          sp.flushTo2D(canvas.getContext('2d'),e.viewWidth,e.viewHeight);
          return {actors:sp._usedCount,ink:['walker','runner'].map(k=>Walker2D.ready(k)),
            canvas:!!sp.renderer.isCanvasStage,hero:ZDPuppet.hasHero('alex')};
        };
        if(mode!=='canvas'&&mode!=='webgl')return;
        const shape={};
        for(const key of Object.keys(InkFrames)){
          const [art]=await Walker2D.prefetch([key]);
          if(!art)throw Error('No atlas for '+key);
          const r=art.rig;
          shape[key]=[r.page.width,r.page.height,r.pieces];
          for(let i=-200;i<=200;i++){
            const t=i*.01;
            shape[key].push(r.legs?r.legs.map(l=>[l.footX(t),l.footH(t),l.roll(t)]):[r.groundX(t),r.sole(t),r.roll(t)]);
          }
        }
        return {shape,metrics};
      },mode);
      if(spriteCheck){
        const {shape,metrics}=spriteCheck;
        assert(metrics.calls>=4,'Missing mobile decode coverage');
        assert.equal(metrics.peak,mode==='canvas'?0:1);
        assert.equal(metrics.current,0);
        if(reference)assert.deepEqual(shape,reference,'Changed actor geometry or walking contact');
        reference=shape;
        console.log(mode,metrics.calls,'sheets, simultaneous bitmaps',metrics.peak);
      }
      const first=await page.evaluate(()=>poseTest());
      assert.ok(first.actors>=15&&first.hero);
      if(mode==='missing'){
        assert(denied>0&&denied<13);
        assert.deepEqual(first.ink,[false,false]);
        broken=false;
        const recovered=await page.evaluate(async()=>{
          await Walker2D.prefetch(['walker','runner']);
          await ZDPuppet.prepareRig('alex');
          return poseTest();
        });
        assert.deepEqual(recovered.ink,[true,true]);
        assert.equal(await page.evaluate(()=>ZDPuppet._resolveHeroKey('alex')),'ref_alex');
      }else if(mode==='canvas'||mode==='webgl'){
        assert.equal(first.canvas,mode==='canvas');
        assert.deepEqual(first.ink,[true,true]);
        assert(!network.some(f=>/\/(ref_runner|ref_bucket|ref_exploder|ref_scientist)\/.+\.(?:png|webp)$/.test(f)));
      }
      if(mode==='webgl'){
        const loss=await page.evaluate(()=>{
          const ext=SpineWebGL.renderer.getContext().getExtension('WEBGL_lose_context');
          if(!ext)return false;
          ext.loseContext();
          return true;
        });
        assert(loss,'No context loss extension');
        if(loss){
          await page.waitForFunction(()=>SpineWebGL.renderer.isCanvasStage);
          const fallback=await page.evaluate(()=>poseTest());
          assert(fallback.canvas&&fallback.actors===first.actors);
        }
      }
      assert.deepEqual(errors,[]);
      console.log(mode,first.actors,'draws,',denied,'unavailable requests, OK');
    } finally {await page.close();}
  }
};
