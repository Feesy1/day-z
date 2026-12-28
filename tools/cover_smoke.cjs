/* node tools/smoke.cjs --cover
 * Compare the printed route on the cover with the physical spawn loaded
 * by Continue. All states are ephemeral and local to this browser. */
const assert=require('node:assert/strict');
module.exports=async function(browser,url){
  const small=[[568,320],[640,360],[667,320],[740,360],[844,390],[896,414],
    [915,412],[932,430],[960,540],[1098,620],[1133,744],[1280,720],[1440,810],
    [390,844],[360,740],[320,568]];
  const folder=process.env.MENU_SAMPLES;
  let count=0,total=0;
  for(const mobile of [true,false]){
    const page=await browser.newPage({isMobile:mobile,hasTouch:mobile,locale:'ru-RU',
      viewport:{width:mobile?844:1280,height:mobile?390:720},deviceScaleFactor:1});
    try{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.addInitScript(()=>{
        for(const k of ['AudioContext','webkitAudioContext'])
          Object.defineProperty(window,k,{value:undefined});
        HTMLMediaElement.prototype.play=async function(){this.muted=true};
      });
      await page.goto(url+'?silent=1'+(mobile?'&mobile=1':''));
      await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
      await page.evaluate(async()=>{
        await document.fonts.ready;
        window.setPost=(i,mark=false)=>{
          const s=SaveManager.state,patrol=Math.max(0,i-62);
          const entry=patrol?Patrol.stop(patrol):Itinerary.stops[i];
          const mission=Itinerary.mission(entry.id);
          s.unlockedDay=patrol?30:mission.day;
          document.body.dataset.day=String(s.unlockedDay);
          s.clearedPins={};
          for(const pin of Itinerary.stops.slice(0,i))s.clearedPins[pin.id]=true;
          s.journey=mark||i?{id:entry.id,patrol,atSite:mark,arrived:mark,way:mark?{n:1}:null}:null;
          if(mark&&mission.type==='boss')s.journey.atBoss=true;
          GameUI.renderMenu();
          return entry;
        };
      });
      const screens=mobile?small:[[1133,744],[1220,690],[1280,720],[1920,1080]];
      for(const [width,height] of screens){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const result=await page.evaluate(()=>{
          const $=id=>document.getElementById(id);
          const box=id=>$(id).getBoundingClientRect();
          let bad=0,count=0,examples={};
          for(const [lang,n] of [['ru',0],['en',1]]){
            I18n.setLang(lang);
            for(let i=0;i<111;i++){
              const mark=i%3===2;
              const p=setPost(i,mark),press=Journey.options();
              const check=(a,isBad)=>{
                if(!isBad)return;
                bad++;
                examples[a]??=[lang,i,$('cover-site').innerText];
              };
              check('dest',p.id!==press.mission.missionId||$('cover-site').textContent!==p.name[n]);
              const b=box('btn-play-campaign'),action=box('cover-action'),arrow=document.querySelector('#btn-play-campaign svg').getBoundingClientRect();
              const start=box('cover-route'),site=box('cover-site'),story=box('cover-story'),issue=box('issue-label');
              const dev=box('btn-open-dev'),pro=box('btn-play-prologue');
              check('clip',issue.top<1||b.bottom>innerHeight-2||pro.bottom>innerHeight-1||b.left<0||b.right>innerWidth);
              check('dev',!dev.width||dev.right>innerWidth+1||dev.bottom>innerHeight+1||dev.top<b.bottom&&dev.left<b.right);
              check('action',action.right>arrow.left+.5||action.left<b.left||b.height<41||arrow.right>b.right+.5);
              check('label',site.right>box('cover-step').left||start.bottom>story.top+1||story.bottom>b.top+1);
              check('story',!story.width||!story.height||$('cover-story').scrollWidth>$('cover-story').clientWidth+1);
              check('version',box('build-version').right>innerWidth||!box('build-version').width);
              count++;
            }
          }
          return {bad,count,examples};
        });
        count+=result.count;
        total+=result.bad;
        if(result.bad)console.log(width,height,result.bad,result.examples);
        if(folder&&[568,844,320,1280,1440].includes(width)){
          for(const position of [0,5,45,63]){
            await page.evaluate(i=>{I18n.setLang('ru');setPost(i,i===5)},position);
            await page.screenshot({path:folder+'/c'+width+'-'+position+'.jpg',quality:94});
          }
        }
      }
      await page.evaluate(()=>{I18n.setLang('ru');setPost(0,true)});
      await page.locator('#btn-play-campaign').click();
      await page.waitForFunction(()=>GameEngine.active&&!!GameEngine.journey);
      const spot=await page.evaluate(()=>[GameEngine.shore.beat,GameEngine.journey.wait,GameEngine.player.x]);
      assert.deepEqual(spot,['wreck',true,2272]);
      assert.deepEqual(errors,[]);
    }finally{await page.close()}
  }
  console.log({count,total});
  assert.equal(total,0);
};