// Optional distinctions. A mark records something the player did in combat.
// It cannot block a mission, change a reward or be earned by losing.
(function(global){
  'use strict';
  const labels={
    focus:['Точные выстрелы','Precise shots'],
    best:['Лучшая серия','Best streak'],
    clean:['Кейсы без урона','Clean deliveries'],
    pulse:['Заряды кейса','Case charges'],
    rupture:['Взорвано ядер','Cores ruptured'],
    pierce:['Пробития насквозь','Piercing hits'],
    turn:['Импульсы отражены','Pulses returned'],
    cut:['Связи разорваны','Tethers cut'],
    hit:['Сбито тараном','Run over'],
    charge:['Разгоны фургона','Van boosts'],
    van:['Броня фургона','Van integrity'],
    generator:['Генератор','Generator health'],
    brake:['Чистые торможения','Clean brakes'],
    wire:['Разряды отражены','Live wires parried'],
    gate:['Преграды рывком','Dash breaches'],
    vent:['Плевки сорваны','Spits interrupted'],
    crane:['Задето грузом','Crate impacts'],
    beam:['Лучи отражены','Beams returned'],
    duel:['Оглушений босса','Boss stuns'],
    reflected:['Снаряды отражены','Shots returned'],
    hook:['Крюк отбит','Hooks evaded'],
    nest:['Выводок сорван','Brood disrupted'],
    flare:['Выпущено ракет','Flares fired'],
    lit:['Убито в свете ракет','Flare kills'],
    elite:['Отключено батарей','Links severed'],
    shut:['Люки закрыты','Hatches sealed'],
    spark:['Разряды катушки','Coil discharges'],
    chain:['Сбито бегунами','Runner impacts']
  };
  function goal(m) {
    if(!m)return null;
    const d=m.day;
    let spec;
    switch(m.type) {
      case 'kills':spec=['focus',4];break;
      case 'reach':spec=({1:['best',12],7:['vent',2],10:['gate',2],15:['best',35],
        19:['crane',2],28:['beam',2]})[d];break;
      case 'convoy':spec=({3:['hit',2],12:['van',90],16:['charge',4],23:['hit',5],27:['van',85]})[d];break;
      case 'subway_train':spec=d===13||d===21||d===28 ? ['wire',d===28?2:1] : ['brake',d===3?2:3];break;
      case 'bio_retrieval':spec=d===2||d===13||d===22?['clean',d===22?3:2]:['pulse',d<10?2:d>=20?3:2];break;
      case 'purge_nests':spec=({2:['rupture',2],8:['cut',4],14:['pierce',2],16:['turn',1],
        24:['turn',2],26:['rupture',4],30:['rupture',4]})[d];break;
      case 'defend':spec=({4:['spark',2],5:['shut',1],11:['generator',90],19:['shut',2],29:['shut',3]})[d];break;
      case 'blackout_hold':spec=d===11||d===22?['lit',d===11?5:7]:['flare',d===4?5:7];break;
      case 'blitz':spec=['chain',d===9?9:d===23?12:14];break;
      case 'hunt_elites':spec=['elite',d<8?1:d<25?2:3];break;
      case 'boss':spec=d===5?['hook',1]:d===9?['nest',1]:[15,18,27].includes(d)?
        ['reflected',d===27?2:1]:['duel',d<12?1:2];break;
    }
    const [key,target]=spec||['best',8];
    const g={key,target,percent:key==='generator'||key==='van'};
    if(key==='pulse')g.cargo=global.CaseEffect?.kinds[d];
    return g;
  }
  function text(g,lang){
    if(g.cargo)return global.CaseEffect.title(g.cargo,lang);
    return labels[g.key][lang==='en'?1:0];
  }
  const int=x=>Math.min(99999,Math.max(0,Math.floor(+x||0)));
  const clean=row=>[int(row?.[0]),int(row?.[1]),int(row?.[2])];
  // Small, separately mergeable per-mission records: objective, streak and
  // best elapsed time in tenths of a second. Older saves have none.
  function merge(a,b){
    const out={};
    for(const src of [a,b]){
      if(!src || typeof src!=='object')continue;
      for(const [id,value] of Object.entries(src)){
        if(!/^d([1-9]|[12]\d|30)_m[012]$/.test(id) || !Array.isArray(value))continue;
        const [score,best,time]=clean(value);
        if(!time)continue;
        const old=out[id];
        out[id]=old?[Math.max(score,old[0]),Math.max(best,old[1]),Math.min(time,old[2])]:[score,best,time];
      }
    }
    return out;
  }
  const rules={
    'post:clear':'post','spit:vent':'vent','bio:pulse':'pulse','nest:rupture':'rupture',
    'hive:pierce':'pierce','hive:cut':'cut','convoy:ram':'hit',
    'convoy:throttle':'charge','generator:pulse':'spark','defense:slam':'shut','boss:reflect':'reflected',
    'blackout:flare':'flare','combat:domino':'domino','blitz:chain':'chain','train:collision':'collision',
    'dash:counter':'counter','blade:parry':'parry'
  };
  function count(r,key,n=1){r[key]=(r[key]||0)+n;}
  function listen(type,fn){
    global.EventBus.on(type,data=>{
      const e=global.GameEngine;
      if(e?.record && e.active && !e.ended)fn(e.record,data,e);
    });
  }
  let bound=false;
  function bind(){
    if(bound)return;
    bound=true;
    for(const [event,key] of Object.entries(rules))listen(event,r=>count(r,key));
    listen('hive:turn',(r,k,e)=>{if(k===e.player)count(r,'turn');});
    listen('train:clean',(r,k,e)=>{r.best=Math.max(r.best,e.combo||0);});
    listen('enemy:killed',(r,k,e)=>{
      r.best=Math.max(r.best,k.combo||0,e.combo||0);
      if(k.zombie?.inFlare)count(r,'lit');
    });
    listen('boss:break',(r,k)=>{
      count(r,'duel');
      if(k.how==='hook'||k.how==='nest')count(r,k.how);
    });
    listen('hunt:break',(r,k)=>{if(k.how!=='burnout')count(r,'elite');});
    listen('post:beam',(r,k)=>{if(k.beamAt===k.echo)count(r,'beam');});
    listen('post:drop',(r,k)=>count(r,'crane',k.impacts||0));
    listen('road:breach',(r,k)=>{if(k.brokenBy==='dash')count(r,'gate');});
    listen('weapon:ready',(r,k)=>{if(k.perfect)count(r,'perfect');});
    listen('player:hurt',(r,k,e)=>{
      count(r,'damage',k.amount);
      if(e.carryingBioCase || global.PropsSystem.carryingBioCase)r.injured=true;
    });
    listen('bio:collect',r=>{r.injured=false;});
    listen('bio:deliver',r=>{if(!r.injured)count(r,'clean');});
    listen('combat:volley',(r,k)=>{
      r.salvo=Math.max(r.salvo||0,k.kills);
      if(k.focus)count(r,'focus',k.kills);
    });
  }
  function start(e) {
    bind();
    e.record={best:0};
  }
  function percent(o){
    return o?.maxHp ? Math.max(0,Math.min(100,Math.floor(100*o.hp/o.maxHp))) : 0;
  }
  function canReplay(m,state=global.SaveManager.state){
    if(!m || !m.missionId || m.day>state.unlockedDay || m.biome==='art_test')return false;
    return m.day<state.unlockedDay || !!state.clearedPins?.[m.missionId] ||
      state.missionStars?.[m.missionId]>0;
  }
  function summary(e,won) {
    const m=e.dayConfig,r=e.record;
    if(!r)return null;
    const best=Math.max(r.best,e.combo||0);
    const time=Math.max(1,Math.round((e.elapsed+(e.journey?.startSeconds||0))*10));
    if(!m || e.mode!=='campaign')return {best,time};
    const g=goal(m);
    let value=r[g.key]||0;
    if(g.key==='best')value=best;
    if(e.shore)value=e.shore.focusKills;
    if(g.key==='generator')value=percent(e.generator);
    if(g.key==='van')value=percent(e.convoyVan);
    if(g.key==='wire')value=e.rail?.reflected||0;
    if(g.key==='brake')value=e.rail?.clean||0;
    const score=int(value);
    const state=global.SaveManager.state;
    const marks=state.fieldMarks||(state.fieldMarks={});
    const old=marks[m.missionId];
    const earned=won && score>=g.target;
    if(won && m.missionId && m.biome!=='art_test'){
      marks[m.missionId]=[Math.max(score,old?.[0]||0),Math.max(best,old?.[1]||0),Math.min(time,old?.[2]||time)];
    }
    return {goal:g,score,best,time,earned,first:earned && !(old?.[0]>=g.target),
      faster:!!(won && old && old[2]>time),streak:!!(won && old && old[1]<best)};
  }
  global.FieldLog={start,summary,goal,text,merge,canReplay};
})(window);