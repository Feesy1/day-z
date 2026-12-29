// node tools/smoke.cjs --hud-layout
// Exercise a loaded HUD while the train brakes. The corner arrows are
// drawn on canvas. The health, gear and action layer are HTML.
const assert=require('node:assert/strict');

module.exports=async function checkLayout(browser,url){
  const loot=process.argv.includes('--trophies');
  const sizes=[
    [844,390],[736,414],[667,375],[640,360],[568,320],[540,300],
    [520,300],[480,300],[424,280],[384,260],[360,240],[426,240],
    [400,224],[480,270],[565,245],[526,290],[566,300],[600,335],
    [635,338],[652,340],[604,348],[320,568],[360,780],[390,844],
    [412,844],[430,926],[768,1024],[1180,820],[1024,768]
  ];
  const errors=[];
  const page=await browser.newPage({
    viewport:{width:844,height:390}, isMobile:true,hasTouch:true,locale:'ru-RU'
  });
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.addInitScript(()=>{
      Object.defineProperty(window,'AudioContext',{value:undefined});
      Object.defineProperty(window,'webkitAudioContext',{value:undefined});
      HTMLMediaElement.prototype.play=async function(){this.muted=true};
    });
    await page.goto(url+'?mobile=1&silent=1');
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    await page.evaluate(loot=>{
      AudioEngine.setMuted(true);
      const e=GameEngine,s=SaveManager.state;
      const step=e.update.bind(e);
      e.update=()=>{};
      s.unlockedDay=loot?3:4;
      s.prologueDone=true;
      s.equipped=['ak47','pistol','spas12','uzi'];
      s.lastWeaponId='ak47';
      for(const id of s.equipped){s.ownedWeapons[id]=3;s.ammo[id]=998;}
      if(loot){
        for(const k of Itinerary.stops)if(k.index<5)s.clearedPins[k.id]=true;
        s.journey={id:'d3_m1',atSite:true,arrived:true,
          trophy:{parts:211,charge:6,mod:'blast',quality:2,plate:2,wave:1,
            pending:{mod:'arc',quality:3,alt:'blast'}}};
        GameUI.launchMission(Journey.options());
        if(!e.journey?.trophy.box||e.dayConfig.type!=='subway_train')throw Error('Missing train cache '+e.dayConfig?.missionId+' '+JSON.stringify(e.journey?.trophy));
        e.journey.wait=false;
      }else GameUI.launchMission({mode:'campaign',mission:GameData.getDayMissions(3)[1]});
      e.elapsed=9;
      step(1/60);
      e.combo=111;e.comboTimer=3;
      e.texts.push({kind:'comboCash',amount:885,life:1.75,x:-5000,y:0,text:'+885'});
      Object.assign(PropsSystem,{shieldTimer:10,dmgBoostTimer:11,speedTimer:11});
      e.touchState.right=e.touchState.fire=true;
      GameUI.updateHud(true);
    },loot);
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await page.waitForFunction(([w,h])=>Math.abs(GameEngine.viewWidth/GameEngine.viewHeight-w/h)<.002,
        [width,Math.max(240,height)]);
      for(const lang of ['ru','en']){
        const errorsAtSize=await page.evaluate(async lang=>{
          const e=GameEngine,r=GameRenderer,$=s=>document.querySelector(s);
          I18n.setLang(lang);
          document.body.dataset.padSize=lang==='ru'?'normal':'large';
          document.body.dataset.fireHand=lang==='ru'?'right':'left';
          if(!$('#modal-pause').classList.contains('hidden'))$('#btn-resume').click();
          e.trainBrakeState='warn';e.trainBrakeTimer=1;
          GameUI.updateHud(true);
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const items=[],bad=[];
          function check(id,b){
            if(b.left<-.6||b.top<-.6||b.right>innerWidth+.6||b.bottom>innerHeight+.6)bad.push(id+' outside screen');
            for(const [name,v] of items){
              const w=Math.min(v.right,b.right)-Math.max(v.left,b.left);
              const h=Math.min(v.bottom,b.bottom)-Math.max(v.top,b.top);
              if(w>1&&h>1)bad.push(id+' intersects '+name);
            }
            items.push([id,b]);
          }
          const hands=['#touch-left-btn','#touch-right-btn','#touch-fire-btn','#btn-use-dash','#btn-use-reload','#touch-switch-btn'];
          const portrait=innerWidth<=innerHeight;
          const fields=['#btn-hud-pause','#btn-hud-sound','#hud-combo-wrap','#hud-boost-wrap',
            '#phone-brake','#hud-weapons','.zd-hp-shell'];
          if(e.journey)fields.push('#hud-salvage');
          if(portrait||innerHeight>335)fields.push('.zd-objective-row');
          if(portrait||innerWidth>519)fields.push('.zd-portrait-hex');
          for(const id of hands.concat(fields)){
            const el=$(id),b=el.getBoundingClientRect();
            if(!b.width||!b.height||getComputedStyle(el).visibility==='hidden'){bad.push(id+' hidden');continue;}
            if(hands.includes(id)){
              if(!el.querySelector('.pad-mark')?.clientWidth)bad.push(id+' missing art');
              if(!el.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)))bad.push(id+' missing touch');
            }else if(el.scrollWidth>el.clientWidth+2)bad.push(id+' overflow');
            check(id,b);
          }
          const head=(e.groundY-139)*innerHeight/e.viewHeight;
          if($('#phone-brake').getBoundingClientRect().bottom>head)bad.push('Train warning covers Alex');
          const old=r._drawTouchThreat;
          try{
            r._drawTouchThreat=(ctx,x,y,side,n,scale)=>{
              check('arrow '+side,new DOMRect(x/scale+(side===1?0:-35),y/scale-11,35,22));
              // The old baseline crossed a runner's face at the edge
              // of a portrait phone. Allow either side of the head band.
              if(portrait&&y+11*scale>e.groundY-176&&y-11*scale<e.groundY-82)
                bad.push('Threat counter covers the face line');
            };
            const sample=Object.create(e);
            Object.defineProperty(sample,'zombies',{value:[{x:e.cameraX-5,hp:1},{x:e.cameraX+e.viewWidth,hp:1}]});
            r._drawEdgeIndicators(document.createElement('canvas').getContext('2d'),e.viewWidth,sample);
            if(items.filter(([id])=>id.startsWith('arrow')).length!==2)bad.push('Missing arrows');
          }finally{r._drawTouchThreat=old;}
          if(bad.length)bad.push(items.filter(([id])=>/arrow|combo|boost|touch-left|touch-fire|salvage/.test(id))
            .map(([id,b])=>id+'='+Math.round(b.top)+'..'+Math.round(b.bottom)).join(' '));
          return bad;
        },lang);
        if(errorsAtSize.length)errors.push(width+'x'+height+' '+lang+' '+errorsAtSize.join(', '));
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Touch HUD:',sizes.length*2,'viewports and layouts OK');
  }finally{await page.close();}
};
