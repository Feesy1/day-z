// node tools/smoke.cjs --sfx
// Use real event listeners, generated effects and Web Audio scheduling.
// No real-time audio device, game startup, music or network is needed.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async function testEffects(browser){
  const page=await browser.newPage();
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('pageerror',e=>errors.push(String(e)));
  try{
    await page.evaluate(()=>{
      for(const name of ['AudioContext','webkitAudioContext'])
        Object.defineProperty(window,name,{value:undefined,writable:false});
    });
    for(const file of ['core/events.js','audio.js']){
      await page.addScriptTag({path:path.join(__dirname,'..','js',file)});
    }
    const report=await page.evaluate(async()=>{
      const a=AudioEngine,rate=44100;
      a.musicOff=true;a.bindEvents(EventBus);
      const results=[];
      for(const [event,key,options] of [
        ['survival:cleared','squelch',{wave:2,x:0}],
        ['blackout:flare','flare',{vx:20}],
        ['boss:step','tread',{x:0,side:-1}],
        ['boss:step','tread',{x:0,side:1,rush:true}],
        ['defense:ground','coil',{kind:'steam',x:0}],
        ['defense:short','duelCore',{late:false,x:0}],
        ['survival:cleared','squelch',{wave:3,x:0}]
      ]){
        const ctx=new OfflineAudioContext(2,rate*2,rate);
        // AudioEngine ordinarily waits for an unlocked real-time context.
        // Permit scheduling into this offline buffer before rendering.
        a.ctx=ctx;a._canPlay=()=>a.ctx===ctx&&!a.muted;
        a.sfxGain=ctx.createGain();a.sfxGain.connect(ctx.destination);
        const cached=a.buffers[key];
        EventBus.emit(event,options);
        if(!(a.buffers[key] instanceof AudioBuffer)||cached&&cached!==a.buffers[key])
          throw Error('Effect unavailable or rebaked for '+event);
        const rendered=await ctx.startRendering();
        let start=-1,peak=0,total=0;
        for(let i=0;i<rendered.length;i++){
          const v=Math.abs(rendered.getChannelData(0)[i]);
          if(!Number.isFinite(v))throw Error('Nonfinite SFX in '+event);
          if(start===-1&&v>.0001)start=i/rate;
          total+=v*v;peak=Math.max(peak,v);
        }
        results.push({event,cache:!!cached,start:+start.toFixed(3),
          peak:+peak.toFixed(4),rms:+Math.sqrt(total/rendered.length).toFixed(5)});
      }
      return results;
    });
    assert.deepEqual(errors,[]);
    for(const row of report){
      assert(row.peak>.004&&row.peak<1&&row.rms>.00015,JSON.stringify(row));
      if(row.event==='survival:cleared')assert(row.start>=.31&&row.start<.34,JSON.stringify(row));
    }
    assert(report.at(-1).cache);
    console.log('Offline effects:',JSON.stringify(report));
  }finally{await page.close();}
};
