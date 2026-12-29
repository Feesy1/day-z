/* node tools/smoke.cjs --trail-map
 * Open the live pause screen. Inspect every route without creating a save,
 * spending ammo, playing the audio mixer or jumping through a gate.
 */
const assert=require('node:assert/strict');
module.exports=async function testMap(browser,url){
  const diagnostics=process.env.MAP_REPORT;
  const displays=[
    [568,320],[640,360],[667,320],[740,360],[844,390],[896,414],[912,455],
    [915,412],[932,430],[960,540],[1098,620],[1133,744],[1280,720],
    [390,844],[360,740],[320,568]
  ];
  let count=0,maxScroll=0,clipped=0,text=0,pins=0;
  for(const mobile of [true,false]){
    const page=await browser.newPage({isMobile:mobile,hasTouch:mobile,locale:'ru-RU',
      viewport:{width:mobile?844:1280,height:mobile?390:720},deviceScaleFactor:1});
    try{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      page.on('response',x=>{if(x.status()>=400)errors.push(x.url())});
      await page.addInitScript(()=>{
        for(const k of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,k,{value:undefined});
        HTMLMediaElement.prototype.play=async function(){this.muted=true};
      });
      await page.goto(url+(mobile?'?mobile=1&silent=1':'?silent=1'));
      await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
      await page.locator('#btn-play-campaign').click();
      await page.waitForFunction(()=>GameEngine.active&&!!GameEngine.journey);
      await page.evaluate(()=>GameUI.openPause());
      await page.waitForFunction(()=>document.querySelector('.trail-sheet img')?.naturalWidth>0);
      await page.evaluate(()=>{
        window.inspectRoad=lang=>{
          const game=GameEngine,s=SaveManager.state;
          if(!game.paused)throw Error('World running');
          I18n.setLang(lang);
          const card=document.querySelector('#modal-pause .modal-card');
          const pauseGoal=document.querySelector('#pause-goal');
          pauseGoal.textContent=lang==='ru'?'Центральный пульт · Сбей с троса →':'Control room · Shoot him down →';
          const names=Itinerary.stops.concat(Array.from({length:48},(_,i)=>Journey.patrol(i+1)));
          const active=game.journey,all=JSON.stringify(s);
          let scroll=0,text=0,pins=0,cut=0,example='';
          for(const [i,to] of names.entries()){
            const patrol=Math.max(0,i-62);
            const test={record:null,onRoad:true,player:{x:0},journey:{post:to,site:to.length*.55,
              lastCall:0,walked:7100221,people:1023,rescued:true,patrol}};
            // Exercise every possible shape of the saved marker. The
            // campaign test covers the actual checkpoint coordinates.
            const saved=!!(i%2);
            if(saved){
              test.onRoad=false;
              const n=i%4+1;
              Object.assign(test.journey,{way:{n},push:{dark:true,nodes:Array(5)}});
            }
            FieldJournal.pause(test);
            const log=card.querySelector('#journey-log'),paper=log.querySelector('.trail-sheet');
            const markers=paper.querySelectorAll('g[data-post]');
            const ticks=paper.querySelector('[data-checkpoint]');
            if(saved!==!!ticks||saved&&(+ticks.dataset.checkpoint!==i%4+1||
               ticks.querySelectorAll('rect').length!==5))throw Error('Missing checkpoint '+i);
            const number=patrol?(patrol-1)%6+1:i+1;
            if(markers.length!==(patrol?6:i<19?19:i<39?20:24)||
              Number(paper.querySelector('svg text').textContent)!==number||
              log.querySelector('[aria-current]').textContent!==to.name[lang==='ru'?0:1]||
              log.querySelector('button,a,input')||!/10\/10/.test(log.textContent))
              throw Error('Wrong pin '+i+' '+log.textContent);
            const rect=n=>n.getBoundingClientRect();
            const r=rect(card),art=rect(paper),title=rect(paper.querySelector('span'));
            const pin=rect(paper.querySelector('svg text'));
            const ally=paper.querySelector('[data-ally]');
            const index=patrol?-1:LiftCrew.reunion(to.id,1023);
            if(index>=0&&ally?.dataset.ally!==LiftCrew.nameOf(index,lang==='ru'))
              throw Error('Missing returning ally on '+to.id);
            if(ally){
              const icon=rect(ally);
              if(patrol||icon.left<art.left-1||icon.right>art.right+1||icon.bottom>art.bottom+1||
                icon.top<art.top-1||icon.top<title.bottom&&icon.bottom>title.top&&icon.left<title.right||
                !paper.getAttribute('aria-label').includes(ally.dataset.ally))
                throw Error('Invalid ally mark on '+to.id+' at '+innerWidth+'x'+innerHeight+' '+lang);
            }
            const activeCut=pin.top<title.bottom+1&&pin.bottom>title.top-1&&pin.left<title.right;
            if(activeCut)pins++;
            const gap=card.scrollHeight-card.clientHeight;
            if(gap>scroll){scroll=gap;example=to.id;}
            for(const item of log.querySelectorAll('.route-stop,.route-stats,.route-party'))
              if(item.scrollWidth>item.clientWidth+1)text++;
            const resume=rect(document.getElementById('btn-resume'));
            if(resume.width<95||resume.height<38||resume.bottom>r.bottom+2||art.width<150||
              art.left<r.left||art.right>r.right||card.scrollWidth>card.clientWidth+1)cut++;
          }
          const cp=(t,env={})=>TrailMap.restart({journey:t,...env},0);
          assertPause(cp({ferry:{reply:true}},{onRoad:true}),'От маяка');
          assertPause(cp({atBoss:true}),'С начала боя');
          assertPause(cp({way:{n:2},push:{carts:[{},{}]}}),'От тележки 2');
          assertPause(cp({way:{n:1}},{dayConfig:{type:'convoy'}}),'От фургона');
          assertPause(cp({atBoss:true},{atExit:true}),'С последнего поста');
          function assertPause(actual,want){if(actual!==want)throw Error(actual+' != '+want)}
          if(all!==JSON.stringify(s)||game.journey!==active)throw Error('Route mutated the save');
          FieldJournal.pause(game);
          return {n:names.length,scroll,text,pins,cut,example};
        };
      });
      for(const [width,height] of (mobile?displays:[[1280,720],[960,540],[1080,655],[1600,900]])){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
        for(const lang of ['ru','en']){
          const out=await page.evaluate(lang=>inspectRoad(lang),lang);
          if(diagnostics&&(out.scroll+out.text+out.cut+out.pins>0))
            console.log([mobile?'T':'P',width,height,lang,out.scroll,out.text,out.pins,out.cut,out.example].join(' '));
          if(height<=width||height>=720)maxScroll=Math.max(maxScroll,out.scroll);
          text+=out.text;pins+=out.pins;clipped+=out.cut;count+=out.n;
        }
      }
      await page.setViewportSize({width:1150,height:650});
      await page.evaluate(()=>GameUI.closePause());
      assert(await page.evaluate(()=>!GameEngine.paused&&!document.querySelector('#journey-log img')));
      assert.deepEqual(errors,[]);
    }finally{await page.close();}
  }
  console.log({count,maxScroll,text,pins,clipped});
  assert.equal(clipped+text+pins,0);
  assert(maxScroll<3);
};