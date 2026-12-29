/* node tools/smoke.cjs --mobile-start
 * Add --slow-network for a 2 MB/s connection with 25 ms latency.
 * Chromium's CPU throttle does not simulate the GPU or a phone's memory.
 */
const assert=require('node:assert/strict');

module.exports=async function mobileStart(browser,url){
  const limited=process.argv.includes('--slow-network');
  const scenes=[
    [1,null,'pistol',1],
    [12,null,'mp5',5],
    [30,null,'m249',5],
    [12,{id:'d12_m0',atSite:true,activeWeaponId:'m4laser'},'m4laser',5],
    [30,{id:'d19_m0',patrol:1,beacons:true},'m249',5]
  ];
  for(const [day,journey,weapon,rank] of (limited?scenes.slice(0,3):scenes)){
    const page=await browser.newPage({
      viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:3,locale:'ru-RU'
    });
    try{
      const failures=[];
      page.on('pageerror',e=>failures.push(e.message));
      page.on('response',x=>{if(x.status()>=400)failures.push(x.url())});
      page.on('console',e=>{if(/Deferred opening|Opening surface unavailable|Road mesh unavailable/.test(e.text()))failures.push(e.text())});
      await page.addInitScript(({day,journey})=>{
        for(const k of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,k,{value:undefined});
        HTMLMediaElement.prototype.play=async function(){this.muted=true};
        localStorage.setItem('zday_art_quality_v1','high');
        performance.setResourceTimingBufferSize(2048);
        if(day>1)localStorage.setItem('dead_journal_save_v2',JSON.stringify({
          muted:true,musicOff:true,unlockedDay:day,prologueDone:true,journey
        }));
      },{day,journey});
      const cdp=await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.PERF_CPU||3});
      if(limited){
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions',{
          offline:false,latency:25,downloadThroughput:2e6,uploadThroughput:9e5
        });
      }
      await page.goto(url+'?mobile=1&silent=1',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
      const menu=await page.evaluate(()=>{
        const f=performance.getEntriesByType('resource');
        if(f.some(e=>/\/(?:pier_(?:deck|horizon|props|wharf)|bg_zd_\w+|train_car_comic)\./.test(e.name)))
          throw Error('Unused scene bitmap requested during boot');
        if(f.some(e=>e.name.includes('city_map_act')))throw Error('Archive fetched during gameplay boot');
        const cast=GameRenderer._openingCast();
        if(cast.ferry&&!(window.Estuary&&window.PierKit?.get('launch')?.width&&RoadWorld.prepare({shore:true},null,false)?.width))
          throw Error('Missing boat scenery');
        return {menuMs:Math.round(performance.now()),requests:f.length,
          kib:Math.round(f.reduce((a,f)=>a+f.encodedBodySize,0)/1024)};
      });
      await page.waitForTimeout(425);
      const game=await page.evaluate(()=>new Promise((resolve,reject)=>{
        const eng=GameEngine,g=GameRenderer,old=g.renderWorld;
        const timer=setTimeout(()=>reject(Error('No frame')),12000);
        const start=performance.now();
        g.renderWorld=function(...args){
          g.renderWorld=old;
          const begin=performance.now();
          old.apply(this,args);
          const finish=performance.now();
          clearTimeout(timer);
          const id=eng.player.activeWeaponId,level=GameData.getWeaponStats(id).level;
          const skin=WeaponGallery.preload(id,level);
          resolve({id:eng.journey.post.id,mode:eng.journey.mode,weapon:id,rank:level,
            ready:!!skin?.aspect,firstMs:Math.round(finish-start),drawMs:Math.round(finish-begin),
            quality:ArtQuality.level,scale:window.__DYN_RES_SCALE__,backing:SpineWebGL.canvas.width});
        };
        document.getElementById('btn-play-campaign').click();
      }));
      console.log(JSON.stringify({...menu,...game}));
      assert(await page.evaluate(()=>{
        const actual=MobileControls.readLayout(window.__WORLD_ZOOM__);
        const cached=GameEngine.touchLayout;
        return ['bottom','left','right','textTop'].every(k=>actual[k]===cached?.[k]);
      }),'Stale safe area on first frame');
      assert.equal(game.id,journey?.id||'d'+day+'_m0');
      assert.equal(game.weapon,weapon);
      assert.equal(game.rank,rank);
      assert(game.ready,'Missing weapon art on first display');
      assert.equal(game.quality,'high');assert.equal(game.scale,1);assert.equal(game.backing,2532);
      if(!limited&&journey?.atSite){
        assert.equal(game.mode,'field');
        await page.evaluate(()=>{
          GameEngine.stopMission();
          GameUI.showScreen('journal');
        });
        await page.waitForFunction(()=>GameRenderer.images.city_map_act2?.width>0);
        const archive=await page.evaluate(()=>GameUI.currentScreen);
        assert.equal(archive,'journal');
      }
      assert.deepEqual(failures,[]);
    }finally{await page.close();}
  }
};
