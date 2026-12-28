'use strict';
// A fresh local campaign in memory. Load the same system scripts, in the
// same order, as index.html. No network, speakers, SDK or persistence.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const noop=()=>{};
global.window=global;
global.document={body:{dataset:{}},getElementById:()=>null,querySelector:()=>null};
global.location={search:''};
global.__IS_MOBILE_DEVICE__=false;
global.I18n={t:key=>key,getLang:()=> 'ru'};
global.YandexSDK={gameplayStart:noop,gameplayStop:noop,saveCloudData:noop,isMobileDevice:()=>false};
global.AudioEngine={playStep:noop,playRelay:noop,stopAllStreams:noop};
global.GameRenderer={images:{},prepareMission:noop};
global.GameUI={touchVisible:false};
global.MobileControls={readLayout:()=>({bottom:109})};
global.PierStage={prepare:noop};
let seed=123456;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(const file of ['core/events','data','save','render/canine_motion'])require(path.join(root,'js',file+'.js'));
const markup=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of markup.matchAll(/src="\.\/(js\/systems\/[\w-]+\.js)/g))require(path.join(root,m[1]));
require(path.join(root,'js/engine.js'));
const eng=GameEngine,save=SaveManager;
const missions=GameData.DAYS.flatMap((_,i)=>GameData.getDayMissions(i+1));
assert.equal(missions.length,63);
const results=[];
eng.onMissionEnd=r=>results.push(r);
function start(day,type,options={}){
  const cfg=missions.find(x=>x.day===day && x.type===type);
  assert(cfg,'missing mission '+[day,type]);
  eng.stopMission();
  save.resetAll();
  results.length=0;
  save.state.prologueDone=true;
  save.state.unlockedDay=day;
  for(const s of GameData.getDayMissions(day)) {
    if(s.slot<cfg.slot)save.state.clearedPins[s.missionId]=true;
  }
  eng.setViewport(options.width||1280,options.height||720,!!options.mobile);
  eng.startMission({mode:'campaign',mission:cfg});
  eng.player.invuln=0;
  return eng.player;
}
function tick(n,dt=1/60){
  for(let i=0;i<n&&!eng.ended;i++)eng.update(dt);
}
module.exports={eng,save,missions,results,start,tick};