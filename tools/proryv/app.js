(function(global){
'use strict';
const F=DayForge,D=Breakthrough,R=DayRoad,A=ZSound,{icon,paint,image,apply,symbols}=ZParts;
const $=id=>document.getElementById(id);
const game=$('game'),arena=$('arena');
const put=(id,t)=>{const a=$(id);if(a&&a.textContent!==String(t))a.textContent=t;};
const show=(id,on)=>{let a=$(id);if(a&&a.hidden===!!on)a.hidden=!on;};
const pct=t=>Math.max(0,Math.min(1,t));
function bar(id,t){
 const a=$(id);if(!a)return;
 const v=Math.round(1000*pct(t))/1000;
 if(a.$fill!==v){a.$fill=v;a.style.transform='scaleX('+v+')';}
}
function setHTML(id,t){const a=$(id);a.innerHTML=t;apply(a);}
const htmlMode=val=>game.dataset.mode=val;
const online=()=>game.dataset.mode==='play';
const coarse=matchMedia('(pointer:coarse)').matches;
const key='day-z.breakthrough.save.1';
// A shared link can start a fresh run on the pier. Use the same game
// rules, isolated in this tab, without ever opening the campaign slots.
const practice=new URLSearchParams(global.location.search).get('try')==='pier';
let canSave=true,hasHistory=false,book=null,s,world,away=null,dirty=0,touched=0,hiddenAt=0;
let move=0,grab=null,heldKeys=new Set(),keyDir=0,frame=0,last=null,lag=0;
let feedUntil=0,callUntil=0,loadStamp='',offerStamp='',repriceAt=Infinity,headId=0,notice='',selected='',confirm='',focusBefore=null;
let began=false,renderError=false,hiddenPaused=false;
const dots=Array.from($('trail').children);
const statTitles={gun:'Урон/с',vest:'Здоровье',gloves:'Урон',boots:'Защита',pack:'Перезарядка'};
const rarWords=['Обычн.','Редк.','Эпич.','Легенд.'];
const mod=k=>F.mods[k];
const col=a=>F.rarities[a?.rare||0].col;
const label=a=>F.title(a);
function box(a,more=''){
 const k=F.native(a),t=mod(k);
 const badge=t?'<i class="engraved" style="--ink:'+t.col+'" title="Встроено · '+t.title+'">'+icon(k)+'</i>':'';
 return '<span class="cell '+more+'" style="--rar:'+col(a)+'">'+image(a)+badge+'</span>';
}
const bonus=(x,k)=>Math.min(F.charges.at(-1),x.mods[k]||0);
const meter=(t,s='')=>'<span class="meter"><i style="transform:scaleX('+pct(t)+');'+s+'"></i></span>';
const quality=lv=>F.quality(lv);
const shop=()=>F.shopLevel(book);
const count=x=>Number(x).toLocaleString('ru-RU');
const slotLabel=(a,fallback='Свободно')=>a?mod(a).title:fallback;
const dps=()=>count(s.cfg.rate)+' урона/с';
// Compare before writing so that a second tab cannot silently roll back a run.
const backupKey=key+'.recovery';
let disk=null,recoveryMessage='',stale=false;
function decode(value){
 if(!value)return null;
 try{return F.normalize(JSON.parse(value));}catch(e){return null;}
}
function profile(){
 if(practice){
   canSave=false;book=F.create(325);
   book.wave=3;book.record=2;book.draws=4;book.held='ak47';
   book.guns.ak47=F.make(book,'gun','ak47',2,'',2);
   book.mods.pierce=3;book.active=['pierce'];
   return;
 }
 let p;
 try{
   disk=localStorage.getItem(key);p=decode(disk);
   if(disk&&!p){
     const fallback=decode(localStorage.getItem(backupKey));
     if(fallback){p=fallback;recoveryMessage='Восстановлен прогресс из резервной копии.';}
     else recoveryMessage='Сохранение повреждено. Новый забег начнётся с первой волны.';
   }
 }catch(e){canSave=false;}
 hasHistory=!!p?.kills;
 book=p||F.create(Math.floor(Math.random()*4294967296));
 away=F.away(book,Date.now());
}
function currentCopy(){
 if(stale)return false;
 if(localStorage.getItem(key)===disk)return true;
 stale=true;canSave=false;
 feedback('Прогресс изменился в другой вкладке. Загрузи его через паузу.',276);
 return false;
}
function write(now=Date.now()){
 if(!canSave||!book?.kills)return;
 try{
   if(!currentCopy())return;
   book.last=now;
   const data=JSON.stringify(book);
   localStorage.setItem(key,data);disk=data;
   // Optional second record. A full drive must not disable the primary save.
   try{localStorage.setItem(backupKey,data);}catch(e){}
   touched=s.tick;dirty=0;
 }catch(e){
   canSave=false;feedback('В браузере нет места для сохранения',205);
 }
}
function leftBehind(r){
 if(!r)return '';
 return 'За время отдыха +'+r.parts+' дет.'+(r.cases?' · тайники +'+r.cases:'');
}
function audioButton(){
 const on=A.on();
 for(const elem of document.querySelectorAll('[data-do="sound"]')){
   elem.setAttribute('aria-pressed',String(on));
   elem.setAttribute('aria-label',on?'Выключить звук':'Включить звук');
   elem.innerHTML=icon(on?'loud':'muted')+(elem.id==='sound'?'':on?'Звук включён':'Звук выключен');
 }
}
function tell(t,sub='',duration=117,tone=''){
 put('callTitle',t);put('callSub',sub);$('callout').dataset.tone=tone;callUntil=s.tick+duration;
}
function feedback(t,duration=128,tone='gold'){
 put('feed',t);put('live',t);$('feed').dataset.tone=tone;feedUntil=s.tick+duration;
}
function route(){
 const {zone,step,wave}=s.info;
 const active=s.farming||s.phase==='recall';
 put('area',active?'Зачистка':zone.title);
 put('wave',active?'Тайник '+book.cacheKills+'/'+s.total:'Волна '+wave);
 for(let i=0;i<5;i++){
   const k=i===step-1?'here':i<step-1?'past':'';
   if(dots[i].className!==k)dots[i].className=k;
 }
 const current=dots[step-1],r=s.boss?D.progress(s):Math.floor(100*(active?book.cacheKills:s.stageKills)/s.total);
 if(current.$v!==r){current.$v=r;current.style.setProperty('--done',r+'%');}
}
function belt(force=false){
 const u=F.gear(book,'gun'),list=book.active,engraved=F.native(u);
 const stamp=[u.id,book.other?.role,s.cfg.rate,s.cfg.max,F.sockets(book),list.map(k=>k+F.rank(book,k)),book.offline].join('|');
 receiver();
 if(force||stamp!==loadStamp){
   loadStamp=stamp;
   const compact=({deagle:'Дигл',pistol:'Пист.'})[u.model]||label(u);
   $('current').setAttribute('aria-label',label(u)+' · База '+dps()+(engraved?' · Встроено '+slotLabel(engraved):'')+' · Экипировка');
   setHTML('current',box(u)+'<span class="meta" style="--rar:'+col(u)+'"><b><span class="longGun">'+label(u)+'</span><span class="shortGun">'+compact+'</span> <span class="lv">ур. '+u.level+'</span></b><small><span class="baseText">База </span>'+shortCount(s.cfg.rate)+'/с'+(book.other?'<span class="loadRole"> · '+(book.other.role==='road'?'Босс':'Волна')+'</span>':'')+'</small><span class="meter"><i id="reload"></i></span></span><span class="more">'+icon('more')+'</span>');
   let row='',pair=list.map(k=>F.paired(book,k)).find(Boolean);
   for(let i=0;i<F.sockets(book);i++){
     const k=list[i],a=mod(k);
     row+=a?'<span class="socket'+(F.paired(book,k)?' together':'')+'" data-mod="'+k+'" style="--rar:'+a.col+'" title="'+a.title+' · '+a.verb+'">'+icon(k)+'<small>'+s.cfg.traits[k]+'</small></span>':
       '<span class="socket open" title="Свободно">'+icon('hp')+'</span>';
   }
   setHTML('installed',row+(pair?'<small class="paired">'+pair.title+'</small>':'<small>Свойства</small>'));
   for(const a of $('installed').querySelectorAll('[data-mod]'))a.shown=s.special[a.dataset.mod]||0;
   $('installed').setAttribute('aria-label','Свойства. '+list.map(k=>mod(k).title).join(', ')+(pair?'. Связка '+pair.title:''));
   show('stash',book.offline>0);put('stash',book.offline);
 }
}
function waiting(){
 return '<article class="find empty"><div class="thumbnail" id="prizeArt"></div><div class="desc"><div class="quality"><span id="toward"></span></div><h3 id="target"></h3><span class="detail" id="objective"></span><span class="meter"><i id="findProgress"></i></span></div><div class="await"><strong id="foundOf"></strong><small class="micro" id="unit"></small></div></article>';
}
function prizeArt(a){
 const el=$('prizeArt');if(!el)return;
 const key=a?a.model+':'+a.rare:'box';
 if(el.dataset.key===key)return;
 el.dataset.key=key;
 el.parentElement.style.setProperty('--rar',a?col(a):'#bec6df');
 setHTML('prizeArt',a?box(a,'wide'):paint('box'));
}
function bossPrize(){
 const a=F.trophy(book.wave),z=R.location(a.wave).zone,name=R.byID[z.boss].title;
 const word=a.rare===3?'Легендарное':'Эпическое или лучше';
 return '<div class="box row prize" style="--rar:'+col(a)+'">'+box(a)+
    '<div class="meta"><small>'+name+' · волна '+a.wave+'</small><b>'+label(a)+' · '+slotLabel(a.mod)+'</b><small>'+word+(a.wave===10?' · третье место для свойства':' · '+mod(a.mod).verb)+'</small></div></div>';
}
function nextLoot(){
 const move=s.phase==='walk',big=!!s.boss&&!move,first=s.info.wave===1&&!book.draws;
 const prize=(big||!move&&!s.farming&&s.info.step===4)?F.trophy(s.info.wave):null;
 if(big&&!s.wounds)prize.rare=3;
 prizeArt(prize);
 let total=s.total,n=s.stageKills,prefix='Следующая находка',task='',description='',unit='врагов',score='';
 if(big){
   total=100;n=D.progress(s);unit='к трофею';score=n+'%';
   prefix='За босса · '+slotLabel(prize.mod);task=label(prize);
   const broken=s.boss.def.armor&&!s.boss.armor;
   description=D.returning(s)?'Щит летит обратно в босса.':
     D.canReturn(s)?'Ударь по щиту, чтобы сбить замах босса.':
     broken?(s.boss.id==='riot'?'Щит разбит. Выйди из зоны замаха, чтобы ответить выстрелом.':
     s.boss.id==='warden'?'Щит разбит. Жди рывок и подкрепление.':
     s.boss.id==='overlord'?'Щит разбит. Уходи с линии луча и из огня.':s.info.zone.hint):s.info.zone.hint;
 }else if(s.farming){
   const plan=F.cachePlan(book);n=book.cacheKills;
   prefix='Тайник за '+total+' врагов';task=(plan.focus?'Усиление · ':'В тайнике · ')+label(plan);
   description=plan.mod?'Можно снять «'+mod(plan.mod).title+'» и поставить на любое оружие.':'В тайнике снаряжение для слабого места в экипировке.';
 }else if(move){
   n=total;prefix='Путь свободен';task='Волна '+book.wave;
   description=s.last?.boss?'Дальше '+R.location(book.wave).zone.title+'. Вещи и свойства останутся с тобой.':R.location(book.wave).isBoss?'Впереди '+R.byID[s.info.zone.boss].title+'. '+s.info.zone.hint:'Алекс идёт дальше. Добыча останется с тобой.';
 }else if(prize){
   const name=R.byID[s.info.zone.boss].title;
   prefix='За босса · '+slotLabel(prize.mod);task=label(prize);
   description=name+' на волне '+prize.wave+'. '+(prize.wave===10?'Откроется третье место для свойства.':'Без ран получишь легендарный трофей.');
 }else{
   if(!s.midDrop)total=Math.floor(s.total*.5);
   const left=total-n;
   task=first?'Ящик с оружием':s.midDrop?'Награда за волну':'Припасы на пути';
   description=first?'Первые три врага принесут АК-47. Сравни его с пистолетом.':
     s.info.wave===1?'Снимешь свойство с вещи — сама вещь исчезнет, а свойство останется у тебя.':
     s.info.pursuit&&s.info.step>1&&!s.midDrop?s.info.pursuit.line:
     book.offline?'В рюкзаке ждут тайники. Их можно открыть в разделе «Добыча».':
     'Осталось врагов до находки — '+left+'. Мастерская ур. '+s.forge+'.';
 }
 score=score||n+' / '+total;
 put('toward',prefix);put('target',task);put('objective',description);
 put('foundOf',score);put('unit',unit);bar('findProgress',n/total);
}
function choice(item,action,style,text,sub='',pic=''){
 return '<button data-do="'+action+'" data-id="'+item.id+'" class="'+style+'">'+(pic?icon(pic):'')+'<span>'+text+(sub?'<small>'+sub+'</small>':'')+'</span></button>';
}
function statsFor(a,preview=F.preview(book,a),current=s.cfg){
 const rpm=c=>(c.cycle/60).toFixed(2).replace('.',',');
 const data={
   gun:['Урон/с',count(current.rate),count(preview.rate),preview.rate>current.rate],
   vest:['Здоровье',count(current.max),count(preview.max),preview.max>current.max],
   gloves:['Урон/с',count(current.rate),count(preview.rate),preview.rate>current.rate],
   pack:['Зарядка',rpm(current)+' с',rpm(preview)+' с',preview.cycle<current.cycle],
   boots:['Защита',current.armor+'%',preview.armor+'%',preview.armor>current.armor]
 }[a.slot];
 return data[0]+' '+data[1]+' → <em'+(data[3]?'':' class="space"')+'>'+data[2]+'</em>';
}
function linkNotice(k){
 const pair=F.pairFor(k);
 if(!pair)return '';
 const other=F.linkWith(k),open=!!F.paired(book,k);
 const hint=open?'Активно'+(s.special[pair.id]?' · срабатываний '+s.special[pair.id]:'')+' · ':'';
 return '<button class="link'+(open?' on':'')+'" data-do="select" data-key="'+other+'"><b>'+
   icon(k)+' + '+icon(other)+' '+pair.title+'</b><span>'+hint+pair.text+'</span>'+
   '<span class="lookAt">К свойству «'+slotLabel(other)+'» '+icon('more')+'</span></button>';
}
function sourceLine(k,lv){
 const src=F.source(book,k);
 if(!src||lv>=5)return '';
 const a=src.item;
 if(src.where==='queue')return menuAct('inspect',icon('chest')+' Показать в добыче · '+label(a),'soft findSource','data-id="'+a.id+'"');
 if(src.where==='worn'&&!lv){
   return menuAct('locate',icon('bag')+' Показать в рюкзаке · '+label(a),'soft findSource','data-key="'+k+'"');
 }
 if(lv)return '';
 let hint='';
 if(src.where==='boss'){
   const name=R.byID[R.location(a.wave).zone.boss].title;
   hint='Волна '+a.wave+' · '+name+' · '+label(a)+'. Может попасться раньше.';
 }else if(src.where==='cache')hint='В тайнике. До него осталось врагов — '+(8*src.count-book.cacheKills)+'.';
 else hint=(src.count===1?'В следующей находке · ':'В первых волнах · ')+F.guns[src.model].title+'.';
 return '<p class="hint">'+hint+'</p>';
}
function comboTitle(a){
 const k=a.mod,link=F.linkWith(k);
 if(link&&F.equipped(book,link)&&!F.paired(book,k))return F.pairFor(k).title;
 return '';
}
function shortCount(n){
 return n<10000?count(n):(Math.round(n/100)/10).toString().replace('.',',')+' тыс.';
}
function offer(a,fresh){
 a=F.tuned(book,a);
 const gun=a.slot==='gun',isNew=gun&&!book.guns[a.model],cost=F.costs(a);
 const usable=F.useful(book,a),t=mod(a.mod),pair=comboTitle(a),gift=F.native(a);
 const role=F.destination(book,a),forSet=F.outfit(book,role);
 const before=role?F.config(forSet):s.cfg;
 const projected=usable?F.forecast(book,a):null,after=projected?.other||projected?.cfg;
 // Kills can push the equipment preview over a level threshold before Alex
 // himself levels. Cache the exact next crossing, including hidden salvage.
 repriceAt=usable?book.xp+F.threshold(F.level(projected)+1)-projected.xp:Infinity;
 const range=role==='boss'?F.range({...book,wave:F.trophy(book.wave).wave}):role==='road'?{width:3,plate:0,name:'В ряд'}:D.rangeNow(s);
 const compare=gun&&after?F.focus(forSet,a,before,after,F.comparison(forSet,before,after,range)):null;
 const prefer=F.advice(forSet,a,before,after,compare)==='extract';
 hud.betterOffer=0;
 if(s.farming&&hud.rematch&&gun&&after&&!prefer&&(!book.other||role==='boss')&&F.test(forSet,after,hud.rematch.scene)>hud.rematch.after)hud.betterOffer=a.id;
 const inherited=gift&&forSet.active.includes(gift);
 const firstAK=isNew&&a.model==='ak47'&&book.wave<=5&&book.held==='pistol'&&!a.mod;
 const rankNow=gift?F.rank(forSet,gift):0;
 const detail=firstAK?'Третья пуля в ту же цель +62%':gift&&a.perfect?slotLabel(gift)+' · ранг '+(after?.traits[gift]||(inherited?rankNow+2:Math.max(1,rankNow)+1)):gift?t.title+(inherited?' · ранг +1':' · встроено'):
   pair?(F.pairFor(a.mod).id==='shell'?'Взрыв при столкновении':F.pairFor(a.mod).id==='coil'?'Разряд бьёт по метке':'Дуплет расколет лёд'):t?t.verb:gun?F.guns[a.model].role:!usable?'Текущая вещь лучше':
   ({vest:'Повышает запас здоровья',gloves:'Сильнее каждый выстрел',boots:'Снижает входящий урон',pack:'Меньше времени на перезарядку'})[a.slot];
 const total=book.queue.length;
 const more=total>1?'<button data-do="next" data-id="'+a.id+'" aria-label="Следующая находка. Всего '+total+'">Ещё '+(total-1)+' '+icon('more')+'</button>':'';
 const rank=F.rank(book,a.mod);
 const gain=gift&&rank<5?rank?'Ранг '+rank+' → '+(rank+1):'Для всех пушек':t&&rank<5?(!rank?'+ ':'')+t.title+(rank?' +1':''):'+'+cost.parts+' дет. · +'+cost.xp+' опыта';
 const secondary=choice(a,'extract',t?'soft steal'+(prefer?' only':''):prefer?'strong':'soft',
   gift&&rank<5?'Снять свойство':'Разобрать',gain,t&&rank<5?a.mod:'parts');
 const use=usable?choice(a,'equip',prefer?'soft':'strong',gun?(role?role==='boss'?'Для босса':'На волны':isNew?'Взять '+label(a):book.held===a.model?'Заменить':'Взять'):'Надеть',
    firstAK?'Стрелять очередями':role?'Обновить набор':gift?'Со свойством':t?'Без свойства':'',isNew||prefer?'':'up'):'';
 const stats=compare?compare.scene.name+(compare.group?' · ':' ')+shortCount(compare.before)+' → <em'+(compare.after>compare.before?'':' class="space"')+'>'+shortCount(compare.after)+'/с</em>':
   usable?statsFor(a,after,before):gun?label(F.gear(forSet,'gun'))+' остаётся':'Снаряжение лучше';
 const name=a.from==='courier'?'Перехват':a.counter?'Для босса':a.from==='cache'?'За зачистку':gift?(a.perfect?'★ Трофей':'Трофей'):F.rarities[a.rare].word;
 return '<article class="find'+(fresh?' new':'')+'" style="--rar:'+col(a)+';--mod:'+(t?.col||'#fcdb86')+'"><div class="thumbnail">'+box(a,'wide')+'</div>'+
  '<div class="desc"><div class="quality"><span>'+name+' · ур. '+a.level+'</span>'+more+'</div><h3>'+label(a)+'</h3>'+
  '<span class="stat">'+stats+'</span><span class="detail"'+(t?' style="color:'+t.col+'"':'')+'>'+detail+'</span></div>'+
  '<div class="choices">'+use+secondary+'</div></article>';
}
let pending=null;
function exchange(k,role){
 const set=F.outfit(book,role);
 const a=mod(k),linked=F.linkWith(k);
 const free=set.active.length<F.sockets(book);
 const lock=set.active.map(id=>F.paired(set,id)).find(Boolean);
 const choices=free?'<button class="strong" style="flex:1" data-do="fill" data-key="'+k+'">Установить «'+a.title+'»</button>':set.active.map((id,i)=>{
   const match=linked&&set.active.includes(linked)&&linked!==id;
   const t=mod(id);
   return '<button class="swapTarget'+(match?' linkable':'')+'" style="--rar:'+t.col+'" data-do="quick" data-slot="'+i+'" data-key="'+id+'">'+
     icon(id)+'<span>'+t.title+'</span></button>';
 }).join('');
 return '<article class="trade" style="--rar:'+a.col+'"><div class="row"><span class="emblem">'+icon(k)+'</span><span class="meta"><b>'+a.title+'</b><small>'+a.verb+'</small></span>'+
 '<button class="soft" data-do="keep">В запас <small id="keepTimer"></small></button></div><div class="question">'+(role?planTitle(role)+' · ':'')+(free?'Свободное место':'Что заменить?')+' <span>'+(free?'Без замены':linked&&set.active.includes(linked)?'Для связки оставь «'+slotLabel(linked)+'»':lock&&set.active.length===2?'«'+lock.title+'» отключится':'Свойства сохранятся')+'</span></div><div class="exchange">'+choices+'</div></article>';
}
function quick(k,role=F.setRole(book)){
 pending={key:k,role,until:s.tick+780,signature:F.loadSlots(book,role).join(',')};
 offerStamp='';headId=0;loot(true);
}
function cancelQuick(){
 if(!pending)return;
 pending=null;offerStamp='';loot(true);
}
function shieldStep(){
 if(!s.boss||s.phase!=='battle')return -1;
 return s.boss.armor?Math.ceil(4*s.boss.armor/s.boss.def.armor):0;
}
function loot(force=false){
 hud.shieldStep=shieldStep();
 if(pending){
   if(s.tick>=pending.until||pending.signature!==F.loadSlots(book,pending.role).join(',')||!!pending.role!==!!book.other||!pending.role&&book.blocked&&s.phase==='fall')pending=null;
   else{
     const id='swap-'+pending.key+'-'+pending.role+'-'+F.sockets(book);
     if(force||offerStamp!==id){offerStamp=id;setHTML('loot',exchange(pending.key,pending.role));}
     return;
   }
 }
 const a=book.queue[0];
 const stamp=a?[a.id,hud.shieldStep,book.other?.role,book.other?.held,book.other?.active?.join(','),book.wave,book.armory,book.queue.length,s.cfg.gun,s.cfg.max,s.cfg.rate,s.cfg.reload,book.active.join(','),F.gear(book,a.slot)?.id,book.mods[a.mod],F.useful(book,a)].join(':'):'idle';
 if(force||stamp!==offerStamp||a&&book.xp>=repriceAt){
   offerStamp=stamp;
   setHTML('loot',a?offer(a,a.id!==headId):waiting());
   headId=a?.id||0;
 }
 if(!a)nextLoot();
}
// The text beside the retry button is also a shortcut to the right donor or socket.
// It only selects – the player always decides whether to dismantle a find.
function farmGuide(){
 if(s.returnAt)return {tip:'Остаться на зачистке',target:'stay',hint:'Отложить этот реванш до нажатия «К боссу»'};
 const key=F.counterFor(book),title=slotLabel(key);
 const spare=hud.rematch,bossSet=F.outfit(book,'boss');
 if(spare&&!pending){
   if(hud.betterOffer&&hud.betterOffer===book.queue[0]?.id)return {tip:'Лучше взять находку внизу ↓'};
   const gain=Math.round((spare.after/spare.before-1)*100),gun=label(book.guns[spare.gun]);
   return {tip:(book.other?'К боссу · ':'Взять ')+gun+' · тест +'+gain+'%',target:'rearm',key:spare.gun,
    hint:'Взять '+gun+' из рюкзака. '+spare.scene.name+' за 6 секунд на '+gain+'% больше урона.'};
 }
 if(F.equipped(bossSet,key))return {tip:'Дальше · '+(hud.prize||label(F.cachePlan(book)))};
 if(pending?.key===key&&pending.role==='boss')return {tip:'Выбери замену внизу ↓'};
 if(book.other?.role==='boss'&&book.mods[key])return {tip:'Для босса · «'+title+'» ›',target:'prepare',key};
 if(pending?.key===key)return {tip:'Выбери замену внизу ↓'};
 if(book.mods[key])return {tip:'Установить «'+title+'» ›',target:'mods',key};
 const donor=book.queue.find(a=>a.counter&&a.mod===key)||book.queue.find(a=>a.mod===key);
 if(donor){
   if(!pending&&book.queue[0]===donor)return {tip:'Сними «'+title+'» внизу ↓'};
   return {tip:'Показать «'+title+'» ›',target:'find',id:donor.id};
 }
 for(const a of Object.values(book.guns))if(a.mod===key)return {tip:'«'+title+'» на '+label(a)+' ›',target:'gun',key};
 for(const a of Object.values(book.wear))if(a.mod===key)return {tip:'Где взять «'+title+'» ›',target:'gun',key};
 return {tip:'Ищи «'+title+'» в тайниках'};
}
function locateDonor(k){
 const src=F.source(book,k);
 if(src?.where!=='worn')return;
 const a=src.item,gun=a.slot==='gun';
 const hint=gun&&a.model===book.held?'Возьми другое оружие. Затем разбери '+label(a)+'.':'Разбери '+label(a)+', чтобы получить «'+slotLabel(k)+'».';
 openMenu('kit',gun?'':a.slot,hint);
 const row=document.querySelector(gun?'.gunRow[data-model="'+a.model+'"]':'#page .pick');
 if(row){row.classList.add('pointTo');row.scrollIntoView({block:'center'});}
}
function showDonor(){
 const guide=farmGuide();
 if(!guide.target)return;
 if(guide.target==='stay'){
   if(D.defer(s)){
     hud(true);write();feedback('Реванш отложен · нажми «К боссу»',126,'ok');
   }
   return;
 }
 cancelQuick();
 if(guide.target==='prepare'){openMenu('kit');editPlan(guide.key);return;}
 if(guide.target==='rearm'){
   if(book.other?.role==='boss')act('other',{...book.other,held:guide.key});
   else act('gun',guide.key);
   return;
 }
 if(guide.target==='find'){
   const i=book.queue.findIndex(a=>a.id===guide.id);
   if(i>0)book.queue.unshift(book.queue.splice(i,1)[0]);
   headId=0;hud(true);write();return;
 }
 if(guide.target==='gun'){locateDonor(guide.key);return;}
 openMenu(guide.target,guide.key);
}
function glow(k,n){
 const a=$('installed').querySelector('[data-mod="'+k+'"]');
 if(!a||(a.shown||0)===n)return;
 a.shown=n;
 if(!a.classList.contains('fired')){
   a.classList.add('fired');
   a.addEventListener('animationend',()=>a.classList.remove('fired'),{once:true});
 }
}
function hud(force=false){
 const lv=s.level,p=s.p;
 if(pending&&s.tick>=pending.until){cancelQuick();feedback('Новое свойство в запасе',92);}
 if(force||hud.changed!==s.changed){
   hud.changed=s.changed;hud.rematch=s.farming?F.rematch(book):null;hud.prize=s.farming?label(F.cachePlan(book)):'';belt(force);loot(force);
 }else if(!pending&&book.queue.length&&(book.xp>=repriceAt||hud.shieldStep!==shieldStep()))loot();
 else if(!pending&&!book.queue.length&&hud.previousKills!==s.stageKills)nextLoot();
 hud.previousKills=s.stageKills;
 if(!pending&&!book.queue.length&&s.boss&&s.tick%3===0)nextLoot();
 if(pending)put('keepTimer',Math.ceil((pending.until-s.tick)/60)+' с');
 const danger=D.danger(s);
 const returns=D.canReturn(s),returning=D.returning(s);
 show('hurry',!!danger);
 if(danger){
   if((danger.type==='vault'||returns||returning)&&callUntil>s.tick){callUntil=0;show('callout',false);}
   const okay=D.safe(p,danger);
   $('hurry').classList.toggle('ok',okay);
   const aimed=okay&&p.dodge?.band===danger.band&&!danger.band.escaped;
   const teach=!s.special.counter&&s.boss?.id==='riot'&&s.boss.zone===danger.band&&!danger.band.escaped;
   const meet=D.canMeet(s,danger);
   const move=danger.side<0?'← Отойди влево':'Шаг вправо →';
   let prompt=teach?move+' для контрвыстрела':move+' · '+danger.label;
   if(danger.type==='vault'){
     if(p.swing?.catchable)prompt='Встречный удар →';
     else if(meet)prompt='← Отход · Удар ногой →';
     else if(danger.ticks<11)prompt='Прыжок';
   }
   if(returns&&danger.band===s.boss?.zone)prompt='← Отход · Верни щит →';
   if(danger.blocked)prompt='Нет места для шага';
   if(okay)prompt=aimed?'Вне удара · отпусти':'Вне удара';
   if(returning&&danger.band===s.boss?.zone)prompt='Удар щитом →';
   put('hurry',prompt);
 }
 const beacon=s.phase==='battle'&&s.beacon;
 const chase=s.chase?.state==='run';
 const message=s.tick<feedUntil&&!beacon&&!chase&&!returns&&!returning;
 show('feed',message&&!danger);
 if(returning)put('controlHint','Удар щитом →');
 else if(returns)put('controlHint',coarse?'Верни щит · держи справа →':'Верни щит · держи D →');
 else if(chase)put('controlHint',coarse?'Догони · удерживай справа →':'Догони · держи D →');
 else if(beacon){
   const right=beacon.side>0;
   put('controlHint',coarse?(right?'К маяку · удерживай справа →':'← К маяку · удерживай слева'):
     (right?'К маяку · держи D →':'← К маяку · держи A'));
 }
 $('controlHint').classList.toggle('beacon',!!beacon||returns||returning);
 show('controlHint',!message&&!danger&&(!!beacon||chase||returns||returning||s.info.wave===1&&s.tick>20&&s.tick<341&&!s.special.boot));
 if(!force&&s.tick-hud.last<3&&s.stageKills===hud.kills&&p.hp===hud.hp)return;
 hud.kills=s.stageKills;hud.last=s.tick;hud.hp=p.hp;
 put('level',lv);
 put('health',Math.ceil(p.hp)+' / '+s.cfg.max);bar('hp',p.hp/s.cfg.max);
 bar('xp',(book.xp-F.threshold(lv))/(F.threshold(lv+1)-F.threshold(lv)));
 bar('reload',p.reload?1-p.reload/s.cfg.reload:1-p.round/s.cfg.def.mag);
 for(const k of book.active)glow(k,s.special[k]||0);
 route();
 const b=s.boss,active=s.phase==='battle',farm=D.canRetry(s);
 const bossVisible=!!b&&active;
 show('elite',bossVisible);
 if(hud.bossVisible!==bossVisible){
   game.dataset.elite=bossVisible?'1':'0';hud.bossVisible=bossVisible;
 }
 if(b&&active){
   const clean=!s.wounds;
   $('elite').classList.toggle('clean',clean);
   put('bossWave',s.info.wave);
   put('bossName',b.def.title+(b.armor?' · Щит '+Math.ceil(100*b.armor/b.def.armor)+'%':' · '+Math.ceil(100*b.hp/b.def.hp)+'%'));
   show('bossPrev',!!book.best||clean);if(clean||book.best)put('bossPrev',book.best?'Рекорд '+book.best+'%':'★ Без ран');
   put('countdown',Math.max(0,Math.ceil(s.left/60))+' с');$('countdown').classList.toggle('last',s.left<=300);
   bar('bossHP',b.hp/b.def.hp);show('armorBar',!!b.armor);
   if(b.armor)bar('armor',b.armor/b.def.armor);
 }
 show('sweep',farm);
 if(farm){
   const g=farmGuide(),guide=$('sweepGuide');
   if(guide.disabled===!!g.target)guide.disabled=!g.target;
   put('sweepName',s.returnAt?'Реванш через '+Math.max(1,Math.ceil((s.returnAt-s.tick)/60))+' с':R.byID[s.info.zone.boss].title+' · лучший урон '+book.best+'%');
   put('sweepTip',g.tip);
   if(guide.title!==(g.hint||''))guide.title=g.hint||'';
 }
 show('callout',s.tick<callUntil&&!farm&&(!b||!active));
}

function tab(id,text,pic){
 return '<button data-do="'+id+'" aria-current="'+(game.dataset.mode===id)+'">'+icon(pic)+text+'</button>';
}
function menuAct(action,name,cls='soft',data=''){
 return '<button data-do="'+action+'" class="'+cls+'" '+data+'>'+name+'</button>';
}
function wearDetail(){
 const a=book.wear[selected];if(!a)return '';
 const m=mod(a.mod),cost=F.costs(a),warn=confirm==='remove'+selected;
 const title=label(a)+' · ур. '+a.level;
 const summary=warn?'Снять и разобрать? Вещь исчезнет, вместе с ней пропадёт бонус.':F.names[a.slot][1]+' +'+F.stat(a);
 return '<div class="box panel pick" style="--rar:'+col(a)+'"><div class="row"><b>'+title+'</b><small>'+F.rarities[a.rare].word+'</small></div><p>'+summary+'</p><p class="hint">Разбор даст '+cost.xp+' опыта и '+cost.parts+' дет.'+(m?' Сохранишь свойство «'+m.title+'».':'')+'</p>'+
   '<div class="actions">'+menuAct('remove',warn?'Да, разобрать':'Разобрать',warn?'soft warn':'soft','data-key="'+a.slot+'"')+
   menuAct('cancel',warn?'Отмена':'Закрыть','soft')+'</div></div>';
}
let draft=null;
const planTitle=role=>role==='boss'?'Боссы':'Волны';
const otherRole=()=>s.boss&&s.phase==='battle'?'road':'boss';
function planCard(){
 if(book.wave<=5)return '';
 const o=book.other;
 const action=menuAct('planOpen',o?'Изменить':'Настроить','soft compact');
 if(!o)return '<div class="row box reserveSet"><span class="meta"><b>Волны и боссы</b><small>Выбери второй набор оружия и свойств. Алекс будет сам менять наборы перед боем с боссом и после него.</small></span>'+action+'</div>';
 const names=o.active.map(k=>slotLabel(k));
 const text=names.length?names.join(' · '):'Без установленных свойств';
 return '<div class="box reserveSet"><div class="row"><span class="meta"><small>Второй набор · '+planTitle(o.role)+'</small><b>'+label(book.guns[o.held])+' · ур. '+book.guns[o.held].level+'</b><small>'+text+'</small></span>'+action+'</div></div>';
}
function planEditor(){
 const {held,active,role}=draft,limit=F.sockets(book);
 const boss=role==='boss',n=F.trophy(book.wave).wave;
 const at=R.location(n),target=R.byID[at.zone.boss];
 const test=boss?F.range({...book,wave:n}):{width:3,plate:0,name:'В ряд'};
 const view={...book,held,active,other:null};
 const compiled=F.config(view),built=F.native(book.guns[held]);
 const link=F.pairs.filter(pair=>F.paired(view,pair.a));
 const guns=Object.keys(book.guns).map(id=>{
   const a=book.guns[id],on=held===id,t=F.native(a),c=on?compiled:F.config({...view,held:id});
   const rate=F.test(view,c,test);
   const detail=t?'+'+slotLabel(t):F.guns[id].role;
   return menuAct('planGun',box(a)+'<span class="meta"><b>'+label(a)+'</b><small>'+shortCount(rate)+'/с</small></span>',
     'loadGun','data-key="'+id+'" aria-pressed="'+on+'" style="--rar:'+col(a)+'" title="'+detail+'"');
 }).join('');
 const traits=F.traitKeys.filter(k=>book.mods[k]).map(k=>{
   const on=active.includes(k),m=mod(k),add=draft.pick===k,rank=F.rank(book,k);
   return menuAct('planMod',icon(k)+'<span>'+m.title+' <b>'+rank+'</b></span>',
     'loadMod'+(add?' wanted':'')+(draft.pick&&on?' choose':''),'data-key="'+k+'" style="--tone:'+m.col+'" aria-pressed="'+on+'" title="'+m.verb+'"');
 }).join('');
 const goal=boss?target.title+' · '+n+'-я волна':'Три противника в ряд';
 const stat=F.test(view,compiled,test);
 const second=boss&&test.plate?' · Без щита '+shortCount(F.test(view,compiled,{width:1,plate:0}))+'/с':'';
 const prev=F.outfit(book,role);
 const before=F.test(prev,F.config(prev),test);
 const picture=goal+second;
 draft.result=test.name+' '+(before!==stat?shortCount(before)+' → ':'')+shortCount(stat)+'/с';
 draft.delta=stat-before;
 const badge=built?' · Встроено «'+slotLabel(built)+'»':'';
 const note=link.map(a=>a.title).join(' · ');
 return '<div class="stack planEditor"><div class="row"><span class="meta"><b>'+picture+'</b>'+
    '<small>Тир · средний урон в секунду со свойствами за 6 с. Без бонусов за убийства и уклонения.</small></span></div>'+
    '<div class="loadGuns">'+guns+'</div><p class="hint">'+F.guns[held].role+badge+'</p>'+
    '<div class="row"><h3>Свойства · '+active.length+' / '+limit+'</h3><span class="planCombo">'+note+'</span></div>'+
    (traits?'<div class="loadMods">'+traits+'</div>':'<p>Свойства появятся после разбора находок.</p>')+
    (draft.last?'<p class="hint">'+slotLabel(draft.last)+' · '+mod(draft.last).why+'</p>':'')+
    '<p class="hint">Алекс сам меняет наборы до и после босса. Уровни оружия, свойства и броня общие. В бою выбираешь вещи для текущего набора. Улучшение запасного оружия останется за ним.</p>'+
    (book.other?'<div class="actions">'+menuAct('planOff',draft.off?'Да, оставить текущий набор':'Один набор для всех боёв','soft compact'+(draft.off?' warn':''))+'</div>':'')+'</div>';
}
function editPlan(key=''){
 if(book.wave<=5)return;
 const role=otherRole(),from=book.other||book;
 draft={...F.copySet(from,role),pick:'',last:'',off:false};
 if(key&&book.mods[key]&&!draft.active.includes(key)){
    if(draft.active.length<F.sockets(book))draft.active.push(key);
    else draft.pick=key;
    draft.last=key;
 }
 selected='';notice='';confirm='';sheet();
}
function handlePlan(id,k){
 if(id==='planOpen'){editPlan();return;}
 if(!draft)return;
 if(id==='planExit'){draft=null;sheet();return;}
 if(id==='planOff'||draft.off&&id==='planSave'){
   if(!draft.off){draft.off=true;draft.pick='';sheet(true);return;}
   if(D.change(s,'same')){
     draft=null;write();notice='Алекс оставит оружие в руках для всех боёв. Вещи сохранены.';sheet();
   }
   return;
 }
 draft.off=false;
 if(id==='planGun'&&F.gunKeys.includes(k)&&book.guns[k])draft.held=k;
 if(id==='planMod'&&F.traitKeys.includes(k)&&book.mods[k]){
   const i=draft.active.indexOf(k);
   draft.last=k;
   if(draft.pick===k)draft.pick='';
   else if(i>=0){
     if(draft.pick){draft.active[i]=draft.last=draft.pick;draft.pick='';}
     else draft.active.splice(i,1);
   }else if(draft.active.length<F.sockets(book))draft.active.push(k);
   else draft.pick=k;
 }
 if(id==='planSave'&&!draft.pick){
   if(D.change(s,'other',draft)){
     draft=null;write();
     notice=planTitle(book.other.role)+' · '+label(book.guns[book.other.held])+' · набор сохранён';
     A.fx('ui_accept',.4);sheet();return;
   }
 }
 sheet(true);
}
function kitPage(){
 const level=s.level,lo=F.threshold(level),go=F.threshold(level+1),own=book.guns;
 const slots=F.slotKeys.map(k=>{
   const a=F.gear(book,k);
   return '<button class="piece'+(selected===k?' chosen':'')+'" '+(a?'data-do="'+(k==='gun'?'weapons':'piece')+'" data-key="'+k+'"':'disabled')+(a?' style="--rar:'+col(a)+'"':'')+'>'+(a?box(a):'<div class="cell">'+icon('hp')+'</div>')+
    '<small>'+({gun:'Оружие',vest:'Жилет',gloves:'Перчатки',boots:'Ботинки',pack:'Разгрузка'})[k]+'</small><b>'+(a?(k==='gun'?shortCount(s.cfg.rate)+'/с':'+'+F.stat(a)):'—')+'</b></button>';
 }).join('');
 const guns=Object.keys(own).sort((a,b)=>(b===book.held)-(a===book.held)||F.score(own[b])-F.score(own[a])).map(id=>{
   const a=own[id],active=id===book.held,t=mod(a.mod),selected=confirm==='strip'+id;
   const built=F.native(a),cfg=active?s.cfg:F.config({...book,held:id});
   const trial=book.wave>10?'<small class="bench">В цель '+shortCount(F.test(book,cfg,{width:1,plate:0}))+'/с · В ряд '+shortCount(F.test(book,cfg,{width:3,plate:0}))+'/с</small>':'';
   const reserved=book.other?.held===id;
   if(selected)return '<section class="stack box"><p>Разобрать '+label(a)+' ур. '+a.level+'? Оружие исчезнет.'+(reserved?' В наборе «'+planTitle(book.other.role)+'» его заменит '+label(book.guns[book.held])+'.':'')+(t?' «'+t.title+'» останется у тебя.':'')+'</p><div class="actions">'+
      menuAct('strip','Разобрать','soft warn','data-key="'+id+'"')+menuAct('cancel','Оставить')+'</div></section>';
   return '<div class="box row gunRow" data-model="'+id+'" style="--rar:'+col(a)+'">'+box(a)+
    '<div class="meta"><b>'+label(a)+' <span class="tag">ур. '+a.level+'</span>'+(reserved?' <span class="planCombo">'+planTitle(book.other.role)+'</span>':'')+'</b><small>'+shortCount(cfg.rate)+' урона/с · '+F.guns[id].role.toLowerCase()+'</small>'+trial+
    (t?'<small style="color:'+t.col+'">'+(built?(a.perfect?'★ Встроено · ':'Встроено · ')+t.title+' '+cfg.traits[built]:'При разборе · '+t.title)+'</small>':'')+'</div><div class="util">'+
    (active?'<b class="has">'+icon('check')+' В руках</b>':menuAct('gun','Взять','soft','data-key="'+id+'"')+menuAct('strip',t?'Снять':'Разобрать','soft','data-key="'+id+'"'))+'</div></div>';
 }).join('');
 return '<div class="stack"><div class="progress"><div class="row"><h3>Алекс · ур. '+level+'</h3><span class="rowTitle">'+(book.xp-lo)+' / '+(go-lo)+' опыта</span></div>'+
   meter((book.xp-lo)/(go-lo))+'<div class="info"><span>'+icon('hp')+' '+Math.ceil(s.p.hp)+' / '+s.cfg.max+'</span><span>'+icon('shield')+' '+s.cfg.armor+'% защиты</span><span>'+icon('attack')+' '+dps()+'</span></div></div>'+
   '<div class="carry">'+slots+'</div>'+wearDetail()+'<p class="hint">За уровень Алекс получает здоровье и урон. '+(book.armory>1?'Рация подняла уровень всего оружия минимум до '+book.armory+'. ':'')+'Нажми на вещь для осмотра.</p>'+
   planCard()+currentDamage()+'<div class="row" id="weapons"><h3>Оружие</h3><span class="rowTitle">'+Object.keys(own).length+' из '+F.gunKeys.length+'</span></div>'+guns+
   '<p class="hint">У трофея свойство работает без установки. Совпадение с установленным свойством и победа без ран дают по +1 к рангу в этой пушке. Разбор повышает постоянный ранг до следующего, максимум до пяти. Чтобы разобрать оружие в руках, возьми другое.</p>'+
   '<p class="hint">База учитывает экипировку, точные серии и перезарядку. Тир показывает результат со свойствами. '+(book.wave>10?'Для сравнения в тире Алекс стреляет шесть секунд по одной цели, по трём в ряд или по щиту. Числа показывают урон в секунду со свойствами. В строке «Босс» учтён щит следующего главаря. Эффекты за убийства и уклонения в тире не работают.':'Точные серии прерываются при смене цели.')+'</p></div>';
}
function modsPage(){
 const known=F.traitKeys.filter(k=>book.mods[k]),limit=F.sockets(book),built=F.native(book.guns[book.held]);
 if(!selected||!mod(selected))selected=built||known[0]||'ram';
 const k=selected,a=mod(k),lv=F.rank(book,k),on=book.active.indexOf(k),n=bonus(book,k);
 let slots='',acts='';
 for(let i=0;i<limit;i++){
   const id=book.active[i];
   if(!id){slots+='<button disabled>'+icon('hp')+' Свободно</button>';continue;}
   slots+=menuAct('select',icon(id)+slotLabel(id),id===k?'picked':'','style="--rar:'+mod(id).col+'" data-key="'+id+'"');
 }
 if(limit===2)slots+='<button disabled title="После волны 10">'+icon('lock')+' Волна 10</button>';
 if(lv){
   if(on!==-1)acts=menuAct('fit',built===k?'Освободить место':'Убрать из оружия','soft','data-slot="'+on+'"');
   else if(book.active.length<limit)acts=menuAct('fit','Установить','strong','data-slot="'+book.active.length+'"');
   else acts=book.active.map((id,i)=>menuAct('fit','Вместо «'+slotLabel(id)+'»','soft','data-slot="'+i+'"')).join('');
 }
 const tiles=F.traitKeys.slice().sort((x,y)=>Number(!!book.mods[y])-Number(!!book.mods[x])).map(id=>{
   const t=mod(id),stage=F.rank(book,id),unlocked=stage>0||id===built;
   const origin=unlocked?null:F.source(book,id);
   return menuAct('select',icon(id)+'<span class="meta"><b>'+t.title+'</b><small>'+(id===built?'Встроено · '+s.cfg.traits[id]:unlocked?(book.active.includes(id)?'В оружии':'В запасе')+' · '+stage:origin?.where==='queue'?'Есть в добыче':origin?.where==='worn'?'На снаряжении':origin?.where==='boss'?icon('lock')+' Волна '+origin.item.wave:icon('lock')+' В пути')+'</small></span>',
   'skill'+(k===id?' picked':'')+(unlocked?'':' locked'),'data-key="'+id+'"'+(unlocked?' style="--rar:'+t.col+'"':''));
 }).join('');
 const advance=lv===5?'Максимальный ранг':lv?'До ранга '+(lv+1)+' · '+n+' / '+F.charges[lv]:k===built?'Только с трофеем':'Пока не найдено';
 return '<div class="stack"><div class="row"><h3>В оружии</h3><span class="rowTitle">'+book.active.length+' / '+limit+' мест</span></div>'+
   '<div class="tray">'+slots+'</div>'+
   (built?menuAct('select',icon(built)+' '+label(book.guns[book.held])+' · '+'Встроено · '+slotLabel(built)+' '+s.cfg.traits[built],'soft compact engravedLine','data-key="'+built+'"'):'')+
   '<article class="box panel pick" style="--rar:'+a.col+'"><div class="row"><b>'+icon(k)+' '+a.title+(lv?' · '+lv:'')+'</b><small>'+advance+'</small></div>'+
   (lv&&lv<5?meter(n/F.charges[lv],'background:'+a.col):'')+'<p>'+a.why+' <b>'+a.up(s.cfg.traits[k]||lv||1)+'</b></p>'+
   (acts?'<div class="actions">'+acts+'</div>':'<p class="hint">'+(built===k?'Свойство действует с этим стволом. Разбери его для установки на другой.':'Разбери вещь, чтобы навсегда забрать свойство.')+'</p>')+
   sourceLine(k,lv)+linkNotice(k)+'</article><div class="row"><h3>Коллекция</h3><span class="rowTitle">'+known.length+' из '+F.traitKeys.length+'</span></div><div class="modsList">'+tiles+'</div>'+
   '<p class="hint">Свойства работают на любом оружии. Установка и замена бесплатны. Копии усиливают эффект. Третье место даётся за десятую волну.</p></div>';
}
// The combat belt keeps a small receiver. Opening it pauses the scene, and
// leaving it via the cross does not spend the signal or change its two marks.
const G=global.ZRadio;
const station={gun:'Оружие',kit:'Экипировка',trait:'Свойство'};
const broadcast={gun:'#ffb958',kit:'#79dfff',trait:'#be9fff'};
let tune=null,radioLock='';
function radioSwap(k){
 const set=F.outfit(book,F.recipient(book,k));
 if(set.active.includes(k))return 'В оружии';
 if(set.active.length<F.sockets(set))return 'Сразу в оружие';
 const fixed=F.native(set.guns[set.held]);
 const pairs=set.active.map(key=>key!==fixed&&F.paired(set,key));
 if(pairs.length&&pairs.every(Boolean))return pairs.every(x=>x===pairs[0])?'Замена отключит «'+pairs[0].title+'»':'Замена отключит связку';
 return 'Выбор замены в бою';
}
function selectTrait(){
 const list=G.targets(book);
 if(radioLock&&list.includes(radioLock))return radioLock;
 const k=list[0];
 const set=F.outfit(book,F.recipient(book,k));
 if(!k||set.active.length<F.sockets(book)||F.equipped(set,k))return k||'';
 const fixed=F.native(set.guns[set.held]);
 if(!set.active.every(id=>id!==fixed&&F.paired(set,id)))return k;
 // When every replacement would break a combo, lead with its next rank.
 // All other choices remain one tap away.
 return set.active.filter(id=>list.includes(id)).sort((a,b)=>F.rank(book,a)-F.rank(book,b))[0]||k;
}
function receiver(){
 const n=G.available(book),step=n?3:Math.max(0,3-(G.nextWave(book)-book.record));
 const key=n+':'+step+':'+G.nextWave(book)+':'+book.boosts,el=$('receiver');
 if(el.$status===key)return;
 el.$status=key;el.dataset.power=step;
 el.classList.toggle('ready',n>0);el.classList.toggle('charged',book.boosts>0);
 const what=n?'Радиосброс готов · '+n:'Следующий сигнал после волны '+G.nextWave(book);
 el.title=what+(book.boosts?' · маяки '+book.boosts:'');el.setAttribute('aria-label',el.title);
 show('callCount',n>0);put('callCount',n>9?'9+':n);
}
function dial(kind,last=false,boosted=false){
 const name=kind?station[kind]:'Твой знак';
 const art=kind?'<canvas width="184" height="152" data-station="'+kind+'" aria-hidden="true"></canvas>':'<b>?</b>';
 return '<div class="dial'+(boosted?' ignited':'')+(last?' tune':'')+(kind&&tune?.pick===kind?' match':'')+'" style="--freq:'+(broadcast[kind]||'#fff2cc')+'">'+art+'<small>'+(boosted?'Маяк':name)+'</small></div>';
}
function paintDials(){
 for(const el of $('page').querySelectorAll('canvas[data-station]')){
   const kind=el.dataset.station,c=el.getContext('2d');
   ZAirArt.badge(c,{x:92,y:78,scale:2,color:broadcast[kind],kind});
 }
}
function targetLine(k){
 if(!k)return '';
 const b=F.trophy(book.wave);
 if(k===G.need(book))return 'Против босса · волна '+b.wave;
 const other=F.linkWith(k);
 if(other&&book.mods[other])return 'Связка · '+F.pairFor(k).title;
 return mod(k).verb;
}
function radioStat(a,v){
 return a.stat==='rate'?count(v)+' урона/с':a.stat==='cycle'?(v/60).toFixed(2).replace('.',',')+' с':a.stat==='armor'?v+'%':a.stat==='max'?count(v)+' ОЗ':'ур. '+v;
}
function radioSummary(a,short=false){
 if(a.key)return slotLabel(a.key)+' · '+(a.before?'ранг '+a.before+' → '+a.after:'новое свойство'+(a.after>1?' · ранг '+a.after:''));
 if(a.training)return 'Алекс · ур. '+a.before+' → '+a.after;
 return label(a.item)+' · '+(short?'ур. '+a.item.level:radioStat(a,a.before)+' → '+radioStat(a,a.after));
}
function stationRow(k){
 const a=G.preview(book,k,tune.target),picked=tune.pick===k;
 const title=a.item?label(a.item):a.key?slotLabel(a.key):'Опыт Алекса';
 const name=F.rarities[a.rare].word;
 const rarity=F.rarities[a.rare].col;
 const benefits=a.item?({rate:'Урон/с',max:'Здоровье',armor:'Защита',cycle:'Зарядка'})[a.stat]+' '+
   (a.stat==='cycle'?radioStat(a,a.before):count(a.before))+' → '+(a.stat==='cycle'?radioStat(a,a.after):count(a.after)+(a.stat==='armor'?'%':'')):
   a.training?'Уровень '+a.before+' → '+a.after:
   (a.before?'Ранг '+a.before+' → '+a.after:'Открыть · ранг '+a.after)+(a.gain>1?' · +'+a.gain+' коп.':'');
 const pic=a.item?box(a.item):'<span class="freqMark" style="--rar:'+(mod(a.key)?.col||'#ffcb65')+'">'+icon(a.key||'star')+'</span>';
 const change=k==='trait'&&a.key&&G.targets(book).length>1?menuAct('retarget',icon('swap')+'<small>Другое</small>','retarget','aria-label="Выбрать другое свойство"'):'';
 return '<div class="channel'+(picked?' picked':'')+'" style="--tone:'+rarity+';--freq:'+broadcast[k]+'">'+
   menuAct('tune',pic+'<span class="meta"><span class="kind">'+station[k]+' <i data-quality="'+rarWords[a.rare]+'">×'+a.rare+'</i></span><b>'+title+'</b><small>'+benefits+'</small></span><span class="tally"><span>'+name+'</span>'+icon(picked?'check':'more')+'</span>',
   'setChannel','aria-pressed="'+picked+'" data-key="'+k+'"')+change+'</div>';
}
function traitPage(){
 const list=G.targets(book);
 return '<div class="stack"><div class="row"><h3>Какое свойство вызвать?</h3>'+
   menuAct('backToRadio','Назад','soft compact')+'</div><p class="hint">Свойство останется у тебя. При свободном месте оно сразу заработает на оружии.</p>'+
   '<div class="radioTargets">'+list.map(k=>{
    const a=G.preview(book,'trait',k);
    const reason=targetLine(k);
    return menuAct('lockOn','<span class="freqMark">'+icon(k)+'</span><span class="meta"><b>'+slotLabel(k)+'</b><small>'+mod(k).verb+'</small>'+
      (reason!==mod(k).verb?'<small class="forBoss">'+reason+'</small>':'')+'</span><strong>'+(a.before?a.before+' → '+a.after:'+'+a.after)+'</strong>',
      'reachMod'+(k===tune.target?' match':'') ,'data-key="'+k+'" style="--rar:'+mod(k).col+'"');
   }).join('')+'</div></div>';
}
function signalPage(){
 const n=G.available(book),next=G.nextWave(book);
 if(!n){
   const z=R.location(next),boss=R.byID[z.zone.boss].title;
   return '<div class="quietRadio"><div class="dialBoard">'+dial('gun')+dial('kit')+dial('trait')+'</div>'+
    '<h3>Сигнал после волны '+next+'</h3>'+meter(Math.max(0,3-(next-book.record))/3)+
    (book.boosts?'<p>Маяки в запасе · '+book.boosts+'. Маяк подстроит один знак под твой выбор.</p>':'<p>Пройди первые три волны района. По рации можно усилить оружие, экипировку или вызвать нужное свойство.</p>')+
    '<p class="hint">Два знака приходят по рации. Третьим ты выбираешь посылку. Чем больше знаков совпало, тем сильнее награда.</p>'+
    '<p class="forBoss">'+boss+' · волна '+(next+2)+' · пригодится «'+slotLabel(F.counterFor({wave:next+2}))+'».</p></div>';
 }
 if(!tune||tune.index!==book.relayed+1)tune={index:book.relayed+1,pick:'',target:selectTrait(),map:false};
 if(tune.map)return traitPage();
 const [a,b]=G.marks(book),k=tune.pick;
 const help=k?G.preview(book,k,tune.target):null;
 const set=F.outfit(book,help?.key&&F.recipient(book,help.key));
 const detail=help?(k==='trait'&&!help.training?(set!==book?'Для босса · ':'')+(set.active.includes(help.key)&&F.paired(set,help.key)?'Усиливает «'+F.paired(set,help.key).title+'»':mod(help.key).verb)+' · '+radioSwap(help.key):help.training?'Даст Алексу '+help.xp+' опыта':
    (help.old?'Ур. '+help.old.level+' → '+help.item.level:'Ур. '+help.item.level)+' · '+(k==='gun'?'Все стволы получат минимум ур. '+help.item.level+'.':help.old?.mod?'Свойство на вещи сохранится.':'Усиление сразу вступит в силу.')):
    book.boosts?'Маяк подстроит один знак под твой выбор. Если все три совпадут сами, маяк останется.':'Выбери третий знак. Он определит, что сбросят. Совпадения усилят награду.';
 const replaceA=help?.boosted&&a!==k,replaceB=help?.boosted&&!replaceA;
 const marks='<div class="dialBoard">'+dial(replaceA?k:a,false,replaceA)+dial(replaceB?k:b,false,replaceB)+'<span class="dialAdd">+</span>'+dial(k,true)+'</div>';
 return '<div class="signalPanel"><div class="tuner"><div class="stationHead"><b>Рация</b><span>'+(book.boosts?'Маяки '+book.boosts+' · ':'')+'Сигналы '+n+'</span></div>'+marks+
  '<p>'+detail+'</p></div><div class="channels">'+G.kinds.map(stationRow).join('')+'</div></div>';
}
function radioFooter(id){
 const radio=id==='signal',ready=radio&&G.available(book)>0,selecting=ready&&tune.map;
 const call=$('sendSignal');
 show('resume',!ready);show('sendSignal',ready&&!selecting);
 if(!radio)return;
 paintDials();
 call.disabled=!tune?.pick;
 if(!ready){put('sheetNotice','Сигналы можно копить.');return;}
 if(selecting){put('sheetNotice','Выбери свойство для посылки.');return;}
 const k=tune.pick,a=k?G.preview(book,k,tune.target):null;
 const advice=a?a.key?targetLine(a.key):radioSummary(a):'Выбери одну из трёх посылок.';
 put('sheetNotice',advice);
 put('sendSignal',a?'Вызвать сброс':'Вызвать');
 call.dataset.id=tune.index;
}
function dispatch(index){
 if(game.dataset.mode!=='signal'||!tune?.pick||tune.map||index!==tune.index)return;
 if(canSave){try{currentCopy();}catch(e){canSave=false;}}
 if(stale){openMenu('pause','','Сохранилась другая вкладка. Загрузи её прогресс.');return;}
 const a=G.claim(book,index,tune.pick,tune.target);
 if(!a)return;
 // Persist the upgrade first. A reload or closing the tab during the
 // parachute animation cannot grant a second crate or lose its contents.
 D.configure(s);write();tune=null;radioLock='';
 if(callUntil>s.tick&&$('callTitle').textContent==='Пойман сигнал')callUntil=0;
 s.delivery={start:s.tick,kind:a.kind,rare:a.rare,line:radioSummary(a,true)};
 resume();
 A.fx('radio_in',.38,1.08);
 if(a.key&&!a.active)quick(a.key,a.role);
}
function landing(){
 const parcel=s.delivery;
 if(!parcel)return;
 const t=s.tick-parcel.start;
 if(t===50){
   parcel.landed=true;parcel.at=s.p.x;parcel.lead=Math.min(234,Math.max(0,s.p.vx))*.54;
   A.fx('mech_land',.37,1.31);
 }
 if(t===76){
   A.fx('ui_accept',.43,1.01+.054*parcel.rare);
   feedback('Сброс · '+parcel.line,136,'ok');
 }
 if(t>=123)s.delivery=null;
}
function supplyPage(){
 const lv=shop(),old=F.forgeCosts[lv-1],need=F.forgeCosts[lv],to=quality(lv),next=quality(lv+1);
 const repeats=book.queue.filter(a=>!F.shouldKeep(book,a)).length;
 const rates=to.map((r,i)=>'<span style="--rar:'+F.rarities[i].col+'">'+F.rarities[i].word+'<b>'+r+'%</b></span>').join('');
 const crates=book.queue.map(a=>F.tuned(book,a)).map((a,i)=>'<div class="row box"><span class="meta"><b style="color:'+col(a)+'">'+label(a)+' · ур. '+a.level+'</b><small>'+statTitles[a.slot]+' '+F.stat(a)+(a.mod?' · '+slotLabel(a.mod):'')+'</small></span>'+
   menuAct('inspect',i?'Показать':'К выбору','soft compact','data-id="'+a.id+'"')+'</div>').join('');
 return '<div class="stack"><div class="row"><h3>Мастерская · ур. '+lv+'</h3><span class="accent">'+icon('parts')+' '+count(book.parts)+(need?' / '+need:'')+'</span></div>'+
   '<div class="progress">'+meter(need?(book.parts-old)/(need-old):1,'background:#ffbc49')+'<div class="rates">'+rates+'</div></div>'+
   '<p class="hint">Разбор даёт опыт и детали. Мастерская растёт сама. '+(need?'На следующем уровне шанс получить редкую вещь или лучше вырастет с '+(100-to[0])+' до '+(100-next[0])+'%. ':'')+'После четырёх обычных находок следующая будет как минимум редкой. Награды за боссов и стартовые предметы выдаются отдельно.</p>'+
   '<div class="row box"><div class="meta"><b>'+icon('chest')+' Тайники · '+book.offline+'</b><small>'+(book.offline&&book.queue.length>=8?'Освободи место в добыче.':'Вне игры каждые 2 мин приходит деталь, каждые 12 мин — тайник. До 4 часов и 12 тайников.')+'</small></div>'+
   menuAct('reserve','Открыть','strong compact',book.offline&&book.queue.length<8?'':'disabled')+'</div>'+
   bossPrize()+'<div class="row"><h3>Находки · '+book.queue.length+' / 8</h3>'+menuAct('tidy','Разобрать слабые · '+repeats,'soft compact',repeats?'':'disabled')+'</div>'+
   (crates||'<p>Новые предметы появятся во время боя.</p>')+
   '<div class="row box"><div class="meta"><b>Разбирать слабые сразу</b><small>Новые свойства и улучшения остаются на выбор. Автоматически разобрано '+count(book.stashed)+'.</small></div>'+
   menuAct('auto',book.auto?'Вкл.':'Выкл.','soft compact'+(book.auto?' yes':''),'aria-pressed="'+book.auto+'"')+'</div>'+
   '<p class="hint">Когда рюкзак заполнен, Алекс разбирает старые вещи. На зачистке каждые восемь врагов дают тайник. Прогресс сохраняется при возврате к боссу.</p></div>';
}
// Account for actual losses of shield and health. Mark, rapid fire and the
// armor multiplier are included in their impacts, never added a second time.
const sources={
 bullet:['Выстрелы','#7bd8ff'],echo:['Дуплет','#75ffc1'],ram:['Удары тел','#ffc156'],
 fuse:['Взрывы','#ff8855'],pierce:['Навылет','#82ffe3'],arc:['Разряд','#b79bff'],shard:['Осколки','#c6edff'],counter:['Контрвыстрел','#ffdf61'],drum:['Бочка','#ff733c'],precision:['Точные серии','#ffcc7b'],pulse:['Маяк','#78ffca'],boot:['Удар ногой','#ffb365'],return:['Возврат щита','#7eedff']
};
const totalHits=h=>Object.values(h||{}).reduce((a,b)=>a+b,0);
function splitView(h,share,shade){
 const total=totalHits(h);
 if(!total)return meter(share,'background:'+shade);
 const bits=F.hitSources.filter(k=>h[k]).sort((a,b)=>h[b]-h[a]);
 const strip=bits.map(k=>'<i style="width:'+(100*share*h[k]/total)+'%;background:'+sources[k][1]+'"></i>').join('');
 const rows=bits.map(k=>'<span style="--src:'+sources[k][1]+'">'+sources[k][0]+' '+count(h[k])+'</span>').join('');
 return '<div class="strikeSum" role="img" aria-label="Урон с учётом щита '+count(total)+'">'+strip+'</div><div class="strikeParts"><b>Урон</b>'+rows+'</div>';
}
function currentDamage(){
 const vsBoss=!!s.boss,hit=vsBoss?s.bossHits:s.hits,total=totalHits(hit);
 if(!total||vsBoss&&s.phase!=='battle')return '';
 return '<div class="box panel fightLog"><div class="row"><h3>'+(vsBoss?'Попадания по боссу':s.farming?'Зачистка':'Волна '+s.info.wave)+'</h3><span class="rowTitle">'+count(total)+' урона</span></div>'+
    splitView(hit,1,'var(--mint)')+(s.leech?'<small>Босс восстановил '+count(s.leech)+' здоровья</small>':'')+
    '<p class="hint">Учтены щиты и здоровье. Лишний урон при добивании отброшен.</p></div>';
}
function waveImpact(){
 const h=s.hits;
 if(h.ram&&h.fuse)return 'Удары тел и взрывы · '+count(h.ram+h.fuse);
 const top=F.hitSources.filter(k=>k!=='bullet'&&h[k]).sort((a,b)=>h[b]-h[a])[0];
 return top?sources[top][0]+' · '+count(h[top])+' урона':'';
}
function reportView(){
 const last=book.report;
 if(!last)return '';
 const zone=R.location(last.wave).zone,name=R.byID[zone.boss].title;
 const secs=t=>(t/60).toFixed(1).replace('.',',')+' с';
 const previous=book.previous?.wave===last.wave?book.previous:null;
 const attempt=(a,earlier)=>{
   const line=a.mods.filter(k=>k!==a.bound).map(k=>mod(k).title);
   if(a.bound){
      const extra=Number(a.mods.includes(a.bound))+Number(!!a.bonus);
      line.push(mod(a.bound).title+(extra?' (+'+extra+' от оружия)':' (от оружия)'));
    }
   const status=a.perfect?'Без ран':a.reason==='clear'?'Победа':a.reason==='time'?'Время вышло':'Ранение';
   const gear=F.guns[a.gun].title;
   const shield=a.shield?'Щит разбит за '+secs(a.shield):a.left?'Осталось щита '+a.left+'%':'';
   const perf='Пропущено '+a.wounds+' · Уклонений '+a.evades;
   const shade=a.reason==='clear'?'#65eac1':earlier?'#9a9ebb':'#ffb749';
   return '<div class="record"><div class="row"><b style="color:'+shade+'">'+a.damage+'% · '+gear+'</b><small>'+status+' · '+secs(a.time)+'</small></div>'+
     splitView(a.hits,a.damage/100,shade)+'<span>'+(line.join(' · ')||'Без свойств')+'</span><small>'+(shield?shield+' · ':'')+perf+'</small>'+
      (a.leech?'<small class="drained">Босс вернул себе '+count(a.leech)+' здоровья</small>':'')+'</div>';
 };
 return '<div class="box panel fightLog"><div class="row"><h3>'+name+' · '+last.wave+'</h3><span class="rowTitle">'+(previous?'Две попытки':'Последний бой')+'</span></div>'+
    (previous?attempt(previous,true)+'<hr>':'')+attempt(last,false)+'</div>';
}
const viewKey='day-z.breakthrough.lens.1',viewTitles=['Обзор','Ближе','Крупно'];
let camera=1;
function chooseCamera(which,persist=false){
 if(!Number.isInteger(which)||which<0||which>2)return;
 camera=which;game.dataset.lens=String(which);
 if(persist&&!practice){
   try{localStorage.setItem(viewKey,String(camera));}catch(e){}
 }
 if(world){world.resize(which);world.repaint(s);}
}
function cameraMenu(){
 return '<div class="lensChoice" role="group" aria-label="Камера"><b>Камера</b>'+viewTitles.map((name,i)=>
   menuAct('lens',name,'lensButton','data-key="'+i+'" aria-pressed="'+(i===camera)+'"')
 ).join('')+'</div>';
}
function cleanPanel(){
 if(book.wave<5&&!book.medals.length)return '';
 const counts=book.medals,number=R.districts.length;
 const items=R.districts.map(z=>{
   const done=counts.includes(z.i),first=5*(z.i+1);
   const visit=first+Math.max(0,Math.ceil((book.wave-first)/R.span))*R.span;
   return '<div class="seal'+(done?' won':'')+'">'+icon(done?'star':'skull')+
     '<span><b>'+R.byID[z.boss].title+'</b><small>'+(done?'Без ран':'Волна '+visit)+'</small></span></div>';
 }).join('');
 return '<details class="box cleanPanel"><summary>Без ран · '+counts.length+' из '+number+' боссов</summary>'+
   '<p>Победи босса, не пропустив ни одного удара за весь бой. Урон от свиты и ловушек тоже считается. За каждую такую победу получишь легендарное оружие с дополнительным рангом встроенного свойства.</p>'+
   '<div class="seals">'+items+'</div></details>';
}
function pausePage(){
 const at=s.info;
 const record=book.blocked?'Лучший урон по боссу '+book.best+'%. '+at.zone.hint:at.pursuit&&!at.isBoss?at.pursuit.name+'. '+at.pursuit.line:at.zone.line;
 if(confirm==='reset')return '<div class="stack"><h3>Начать с первой волны?</h3><p>Все находки и усиления в «Прорыве» будут удалены. Сохранение основной игры останется нетронутым.</p><div class="actions">'+menuAct('cancel','Оставить прогресс','strong')+menuAct('reset','Сбросить «Прорыв»','soft warn')+'</div></div>';
 const ctrl=coarse?'Удерживай слева, чтобы отойти. Справа — чтобы шагнуть вперёд.':'Зажми A или D, стрелки или любую половину сцены для шага. E открывает рюкзак, Esc ставит игру на паузу.';
 return '<div class="stack"><div class="row"><h3>'+at.zone.title+' · волна '+at.wave+'</h3><span class="rowTitle">Круг '+(at.lap+1)+'</span></div>'+
  (practice?'<div class="row box"><span class="meta"><b>Пробный бой</b><small>Без записи прогресса. Обновление страницы вернёт тебя на волну 3.</small></span>'+menuAct('reset','Заново','soft compact')+'</div>':'')+
  '<p class="story">'+record+'</p><div class="info"><span>'+icon('skull')+' Побеждено '+count(book.kills)+'</span><span>Боссы '+count(book.bosses)+'</span><span>Находки '+count(book.opened)+'</span></div>'+
  '<div class="actions">'+menuAct('kit',icon('bag')+' Рюкзак')+menuAct('sound','Звук')+'</div>'+
  cameraMenu()+cleanPanel()+
  '<div class="row box"><div class="meta"><b>Помощь после поражения</b><small>Во время зачистки Алекс займёт пустые места вещами из авторазбора и вернётся к боссу, когда сможет победить. Оружие выбираешь ты.</small></div>'+
  menuAct('assist',book.assist?'Вкл.':'Выкл.','soft compact'+(book.assist?' yes':''),'aria-label="Помощь после поражения" aria-pressed="'+book.assist+'"')+'</div>'+
  (s.boss&&s.phase==='battle'||!book.report?currentDamage():'')+reportView()+'<hr><h3>Как пробиться дальше</h3><p><b class="accent">Движение.</b> Алекс сам идёт и стреляет. '+ctrl+' Если враг замахнулся в упор, между выстрелами Алекс иногда отбивается ногой. Держи вперёд, чтобы ударить первым даже на перезарядке. Врага в прыжке можно встретить ногой или отойти под контрвыстрел. Перед обычным ударом шагни назад. Если враг промахнётся, Алекс ответит контрвыстрелом. Ближний выстрел на ходу отбрасывает врага без брони. У Щитоносца и Надзирателя можно отбить упавший щит. Удерживай вправо, пока щит на дороге, чтобы сорвать удар и ранить босса.</p><p><b class="accent">Контрвыстрел.</b> Выведи Алекса за край красной полосы и отпусти. Если враг промахнётся, следующий выстрел пробьёт до трёх целей и сильнее ударит по щиту.</p>'+
  '<p><b class="accent">Выбор.</b> Возьми вещь для себя или разбери её ради свойства, опыта и деталей. Первые два свойства устанавливаются сразу. Меняй их в рюкзаке.</p>'+
  '<p><b class="accent">Каждая пятая волна.</b> Победи босса до конца отсчёта. За победу без ран трофей станет легендарным и получит +1 к рангу встроенного свойства. Если не вышло, Алекс вернётся за добычей. На зачистке можно нажать «К боссу» в любой момент. Если включена помощь, Алекс сам вернётся, когда будет готов.</p>'+
  (practice?'</div>':'<hr><div class="row"><span class="meta"><b>'+(stale?'Открыта другая копия':canSave?'Локальное сохранение':'Запись недоступна')+'</b><small>'+
  (stale?'Загрузи прогресс из другой вкладки. Изменения в этой копии не сохраняются.':canSave?'Продолжишь с начала текущей волны в этом браузере.':'Закрытие вкладки может удалить прогресс.')+'</small></span>'+
  (stale?menuAct('restore','Загрузить','strong compact'):menuAct('reset','Сначала','soft compact warn'))+'</div></div>');
}
const pages={signal:signalPage,kit:kitPage,mods:modsPage,supply:supplyPage,pause:pausePage};
function sheet(keep=false){
 const id=game.dataset.mode;
 if(!pages[id])return;
 const y=keep?$('page').scrollTop:0;
 const edit=id==='kit'&&draft;
 $('sheet').classList.toggle('editingSet',!!edit);
 $('sheetNotice').removeAttribute('data-change');
 const back=$('resume');
 back.dataset.do=edit?'planSave':'close';back.disabled=!!edit&&!!draft.pick;
 put('resume',edit?draft.off?'Подтвердить':'Сохранить':'В бой');
 if(edit){
   put('sheetTitle','Набор · '+planTitle(draft.role));
   setHTML('tabs',menuAct('planExit','‹ В рюкзак без изменений','soft compact'));
   setHTML('page',planEditor());$('page').scrollTop=y;
   put('sheetNotice',draft.off?'Оставить только оружие и свойства в руках?':draft.pick?'Вместо чего поставить «'+slotLabel(draft.pick)+'»?':draft.result);
   if(!draft.pick&&!draft.off)$('sheetNotice').dataset.change=draft.delta>0?'plus':draft.delta<0?'minus':'same';
   radioFooter(id);return;
 }
 put('sheetTitle',id==='signal'?'Радиосброс':id==='pause'?'Пауза':id==='mods'?'Свойства':id==='supply'?'Добыча':'Рюкзак');
 setHTML('tabs',id==='pause'||id==='signal'?'':tab('kit','Вещи','bag')+tab('mods','Свойства','arc')+tab('supply','Добыча','chest'));
 setHTML('page',pages[id]());
 $('page').scrollTop=y;
 put('sheetNotice',notice||(stale&&id==='pause'?'Внизу доступен прогресс из другой вкладки.':'')||(id==='mods'?'При замене оба свойства остаются в коллекции.':id==='pause'?'Игра приостановлена.':'Пока рюкзак открыт, бой на паузе.'));
 radioFooter(id);audioButton();
}
function openMenu(id,focus='',message=''){
 draft=null;
 if(!pages[id]||!began)return;
 if(online())focusBefore=document.activeElement;
 stop();release();A.quiet(true);write();selected=focus;confirm='';notice=message;
 htmlMode(id);show('shade',true);
 $('field').inert=true;$('rail').inert=true;
 sheet();$('sheet').focus({preventScroll:true});
}
function resume(){
 if(!pages[game.dataset.mode])return;
 draft=null;
 show('shade',false);$('field').inert=false;$('rail').inert=false;
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 focusBefore=null;notice='';confirm='';selected='';
 A.quiet(false);audioButton();
 htmlMode('play');world.repaint(s);hud(true);pump();
}

function benefit(result){
 const q=result.r,bonus=q.reward,k=bonus?.mod;
 if(result.action==='fit'&&result.role){
    const set=F.outfit(book,result.role);
    return planTitle(result.role)+' · '+(F.paired(set,selected)?.title||slotLabel(selected));
 }
 if(bonus?.added&&bonus.role){
    const set=F.outfit(book,bonus.role);
    return planTitle(bonus.role)+' · '+(F.paired(set,k)?.title||slotLabel(k));
 }
 if(q.role)return planTitle(q.role)+' · '+label(book.guns[book.other.held])+' · ур. '+book.guns[book.other.held].level;
 if(result.action==='fit')return F.paired(book,selected)?'Связка · '+F.paired(book,selected).title:(book.active.includes(selected)?'Установлено':'В запасе')+' · '+slotLabel(selected);
 if(result.action==='gun')return label(F.gear(book,'gun'))+' · '+dps();
 if(result.action==='tidy')return 'Разобрано '+q.n+' · +'+q.parts+' дет. · +'+q.xp+' опыта';
 if(result.action==='reserve')return label(q.item)+(q.skip?' · сразу разобрано':' · в добыче');
 if(q.action==='equip'&&F.native(q.item))return label(q.item)+' · '+slotLabel(q.item.mod)+' '+s.cfg.traits[q.item.mod];
 let msg=q.action==='equip'?label(q.item)+' · '+(q.item.slot==='gun'?dps():statTitles[q.item.slot]+' +'+F.stat(q.item)):'';
 if(bonus?.added)return F.paired(book,k)?'Связка · '+F.paired(book,k).title:slotLabel(k)+' · установлено на '+label(F.gear(book,'gun'));
 if(k&&bonus.after>bonus.before&&bonus.before)return slotLabel(k)+' · ранг '+bonus.after+(F.equipped(F.outfit(book,bonus.role),k)?'':' в запасе');
 if(k&&!F.loadSlots(book,bonus.role).includes(k))return slotLabel(k)+' · добавлено в запас';
 if(!msg&&bonus&&k&&bonus.before===5)msg='+'+bonus.parts+' дет. · +'+bonus.xp+' опыта';
 if(!msg&&bonus)msg=(k?slotLabel(k)+' +1 · ':'')+'+'+bonus.parts+' дет. · +'+bonus.xp+' опыта';
 if(result.shop)msg+=' · Мастерская '+shop();
 return msg;
}
function act(action,a,b,role=''){
 const res=D.change(s,action,a,b,role);if(!res)return;
 const q=res.r,k=q.reward?.mod,set=F.outfit(book,q.reward?.role);
 write();hud(true);world.repaint(s);
 const msg=benefit(res);
 if(online()){
   A.fx(res.swapped?'gun_swap':q.reward?.mod?'ui_accept':'ui_equip',.48);
   feedback(msg,138,'ok');
   const released=!!k&&q.action==='equip'&&!res.swapped&&F.native(q.old)===k&&!F.equipped(set,k);
   if(k&&!set.active.includes(k)&&(released||!q.reward.before||q.item?.counter||q.action==='extract'&&set.active.includes(F.linkWith(k))&&q.reward.after>q.reward.before)){
     quick(k,q.reward.role);
     if(released)feedback(slotLabel(k)+' · ранг '+q.reward.after+' в запасе',118,'ok');
     else feedUntil=0;
   }
 }else{
   if((action==='strip'||action==='remove')&&k&&!set.active.includes(k)){
     if(set!==book){openMenu('kit');editPlan(k);}else openMenu('mods',k,msg);return;
   }
   if(action==='reserve'&&!q.skip){
     pending=null;
     const n=book.queue.findIndex(a=>a.id===q.id);
     if(n>0)book.queue.unshift(book.queue.splice(n,1)[0]);
     write();resume();feedback('Из тайника · '+label(q.item),105);return;
   }
   confirm='';notice=msg;sheet(action!=='fit');
 }
}
function action(btn){
 const {do:id,key:k,id:str,slot}=btn.dataset;
 const n=Number(str);
 if(id==='sound'){
   const job=A.toggle();audioButton();
   job.then(()=>{if(!online()&&began)A.quiet(true);audioButton();});
   return;
 }
 if(id==='go'){
   if(!began&&game.dataset.mode==='start'){
     began=true;htmlMode('play');$('go').blur();A.quiet(false);A.fx('ui_tap',.42);
     if(s.boss)A.fx('boss_roar',.4,.94,.18);
     if(s.info.wave===1)tell('До босса 4 волны','Сними свойства с находок, чтобы пробить щит',164);
     else if((!practice||s.info.wave!==3)&&!s.farming&&!s.boss)districtIntro(s.info);
     hud(true);write();pump();
   }
   return;
 }
 if(!began)return;
 if(id==='close'){resume();return;}
 if(id==='dispatch'){dispatch(n);return;}
 if(game.dataset.mode==='signal'&&tune&&G.available(book)){
   if(id==='tune'&&G.kinds.includes(k)){tune.pick=k;sheet(true);return;}
   if(id==='retarget'){tune.map=true;sheet();return;}
   if(id==='backToRadio'){tune.map=false;sheet();return;}
   if(id==='lockOn'&&G.targets(book).includes(k)){
     radioLock=k;tune.map=false;tune.target=k;tune.pick='trait';sheet();return;
   }
 }
 if(id==='signal'){tune=null;}
 if(pages[id]){
   if(id==='mods'&&pending){
     const k=pending.key,editing=pending.role&&pending.role===book.other?.role;cancelQuick();
     if(editing){openMenu('kit');editPlan(k);}else openMenu(id,k);
   }
   else if(id==='mods'&&D.canRetry(s)&&farmGuide().target==='mods')openMenu(id,F.counterFor(book));
   else openMenu(id);
   return;
 }
 if(id==='lens'&&game.dataset.mode==='pause'){
   chooseCamera(Number(k),true);resume();feedback('Камера · '+viewTitles[camera],62,'ok');return;
 }
 if(id==='keep'&&online()&&pending){
   feedback(slotLabel(pending.key)+' · в запасе',83,'ok');cancelQuick();return;
 }
 if(id==='fill'&&online()&&pending?.key===k){
   const role=pending.role,slots=F.loadSlots(book,role);
   if(slots.length<F.sockets(book)&&!slots.includes(k)){
     pending=null;selected=k;
     act('fit',k,slots.length,role);selected='';
   }
   return;
 }
 if(id==='quick'&&online()&&pending&&F.loadSlots(book,pending.role).length===F.sockets(book)&&F.loadSlots(book,pending.role)[Number(slot)]===k){
   const {key:trait,role}=pending;pending=null;selected=trait;
   act('fit',trait,Number(slot),role);selected='';return;
 }
 if(id==='suggest'&&online()&&D.canRetry(s)){showDonor();return;}
 if(id==='retry'&&online()&&D.retry(s)){
   release();callUntil=0;feedUntil=0;hud(true);A.fx('gun_swap',.38,1.06);
   return;
 }
 if(['equip','extract','next'].includes(id)){
   if(!online()||book.queue[0]?.id!==n)return;
   if(id==='next'){
     if(book.queue.length>1){book.queue.push(book.queue.shift());A.fx('ui_tap',.34);loot();write();}
   }else act(id,n);
   return;
 }
 if(!pages[game.dataset.mode])return;
 notice='';
 if(game.dataset.mode==='kit'&&id?.startsWith('plan')){handlePlan(id,k);return;}
 if(id==='select'){selected=k;confirm='';sheet();return;}
 if(id==='weapons'){$('weapons').scrollIntoView({block:'start'});return;}
 if(id==='piece'){selected=selected===k?'':k;confirm='';sheet();return;}
 if(id==='remove'){if(confirm!=='remove'+k){confirm='remove'+k;sheet();}else act('remove',k);return;}
 if(id==='cancel'){confirm='';if(book.wear[selected])selected='';sheet(true);return;}
 if(id==='assist'){
   book.assist=!book.assist;book.hold=0;s.returnAt=0;s.probe=null;
   notice=book.assist?'Алекс сам вернётся к боссу, когда будет готов.':'Снаряжение и реванш выбираешь ты.';
   write();sheet(true);return;
 }
 if(id==='auto'){book.auto=!book.auto;notice=book.auto?'Слабые повторы будут разобраны.':'Оставляем выбор за тобой.';write();sheet(true);return;}
 if(id==='strip'&&confirm!=='strip'+k){confirm='strip'+k;sheet(true);return;}
 if(id==='strip'||id==='gun'){act(id,k);return;}
 if(id==='fit'){act('fit',selected,Number(slot));return;}
 if(id==='locate'){locateDonor(k);return;}
 if(id==='inspect'){
   pending=null;
   const i=book.queue.findIndex(a=>a.id===n);
   if(i>=0){book.queue.unshift(book.queue.splice(i,1)[0]);write();resume();}
   return;
 }
 if(id==='tidy'||id==='reserve'){act(id);return;}
 if(id==='restore'&&stale){
   began=false;stop();A.quiet(true);global.location.reload();return;
 }
 if(id==='reset'&&practice){
   began=false;stop();A.quiet(true);global.location.reload();return;
 }
 if(id==='reset'){
   if(confirm!=='reset'){confirm='reset';sheet();return;}
   if(stale){confirm='';sheet();return;}
   if(canSave){
     try{
       if(!currentCopy()){confirm='';sheet();return;}
       localStorage.removeItem(backupKey);localStorage.removeItem(key);
     }catch(e){
       notice='Браузер заблокировал удаление сохранения.';confirm='';sheet();return;
     }
   }
   // Neither pagehide nor visibilitychange may write the old record back.
   began=false;canSave=false;stop();A.quiet(true);
   global.location.reload();
 }
}
function districtIntro(at){
 if(at.pursuit){
   tell('Круг '+(at.lap+1)+' · '+at.pursuit.name,at.pursuit.line,213);
 }else tell(at.zone.title,at.zone.line,202);
}
function announce(e){
 if(e.type==='begin'){
   ZScene.ensure(s).catch(fail);
   callUntil=0;
   if(e.boss){
     feedUntil=0;
     if(book.other)feedback('Боссы · '+label(book.guns[book.held]),104,'ok');
     else if(e.info.wave===5||e.info.wave===10)feedback('Без ран → легендарный трофей',144,'gold');
     else if(pending||book.queue.length)feedback(s.info.zone.hint,221,'gold');
   }else if(!e.farm&&e.info.wave===16)tell('Эстакада · стрелок за щитом','Пробой достанет до заднего ряда.',167);
   else if(!e.farm&&e.info.step===1)districtIntro(e.info);
   else if(!e.farm&&e.info.wave===8)tell('Люки на дороге','Отойди от бочки. Взрыв заденет зомби.',155);
   else if(!e.farm&&e.info.step===4)tell('Дальше '+R.byID[e.info.zone.boss].title,e.info.zone.hint,212);
   dirty=2;
 }else if(e.type==='ready'){
   feedback('Снаряжение готово к реваншу',112,'ok');
   A.fx('gun_swap',.31,1.08);
 }else if(e.type==='roadClear'){
   ZScene.ensure(s).catch(fail);
 }else if(e.type==='lost'){
   const out=e.outcome;
   const why=out.reason==='time'?'Время вышло':'Алекс ранен';
   if(out.boss)tell(why+' · урон '+out.damage+'%',out.armor?'Щит устоял. Ищем «'+mod(F.counterFor(book)).title+'».':'Вернёмся за снаряжением',124,'bad');
   else tell(why,'Вещи сохранены. Повтор волны.',124,'bad');
   release();feedUntil=0;dirty=2;
 }else if(e.type==='won'){
   const o=e.outcome;
   // A continuous finger drag or held key is valid across a clear.
   // Only pause, loss, cancellation or release should end the input.
   if(o.boss){
     ZScene.ensure(s).catch(fail);
     if(o.perfect){
       const a=F.trophy(o.wave);
       tell('Победа без ран · '+book.medals.length+'/'+R.districts.length,label(a)+' · '+slotLabel(a.mod)+' +1',193,'gold');
     }else tell(o.title+' побеждён',o.wave%R.span===0?'Круг '+(s.info.lap+1)+' пройден · новый сигнал с причала':o.prev?'Было '+o.prev+'% → 100% · дальше '+R.location(book.wave).zone.title:'Впереди '+R.location(book.wave).zone.title,193,'ok');
     if(o.wave===5)feedback('В рюкзаке открылись наборы для волн и боссов',181,'gold');
      else if(o.wave===10)feedback('Открылось третье место для свойства',193,'gold');
   }else if(s.chase){
     tell('Бегун с грузом','Перехвати снаряжение до босса',s.chase.end-s.tick,'gold');
   }else if(!o.farm&&o.wave%5===3){
     if(book.record===3)tell('Пойман сигнал','Нажми на рацию рядом с рюкзаком',109,'ok');
     else tell('Волна '+o.wave+' пройдена','Радиосброс готов',85,'ok');
     A.fx('radio_in',.34,1.14,0,.49);
   }else if(!o.farm)tell('Волна '+o.wave+' пройдена',R.location(book.wave).isBoss?'Босс · '+R.byID[s.info.zone.boss].title:waveImpact(),99,'ok');
   dirty=2;
 }else if(e.type==='chase'){
   A.fx('radio_in',.29,1.31,0,.22);feedUntil=0;
 }else if(e.type==='escape'){
   callUntil=0;
 }else if(e.type==='level'){
   if(s.tick>=feedUntil)feedback('Алекс · уровень '+e.value,101,'gold');
   dirty=2;
 }else if(e.type==='loot'){
   if(e.kind==='courier'){
     feedUntil=0;
     tell('Груз перехвачен',label(e.item)+(e.item.mod?' · '+slotLabel(e.item.mod):''),81,'ok');
   }else if(e.auto?.worn)feedback('Надето · '+label(book.wear[e.auto.worn]),118,'ok');
   else if(e.auto?.added)feedback('В свободное место · '+slotLabel(e.auto.mod),113,'ok');
   else if(e.skip&&s.tick>=feedUntil)feedback('Разбор · +'+e.auto.parts+' дет. · +'+e.auto.xp+' опыта',92);
   else if(e.kind==='cache'&&s.tick>=feedUntil)feedback('За зачистку · '+label(e.item)+' ур. '+e.item.level,119,'gold');
   dirty=2;
 }else if(e.type==='beacon'){
   feedback('Маяк · +1 совпадение по рации',122,'ok');
   A.fx('radio_in',.38,1.26,0,.33);
   dirty=2;
 }else if(e.type==='wound'&&s.boss&&s.wounds===1){
   if($('feed').textContent.startsWith('Без ран'))feedUntil=0;
 }else if(e.type==='down')dirty=Math.max(1,dirty);
 else if(e.type==='fuel'&&e.miss&&e.amount>0)feedback('Бочка · '+count(e.amount)+' урона',88,'ok');
 else if(e.type==='counter'&&e.amount>0)feedback('Контрвыстрел · '+count(e.amount)+' урона',88,'gold');
 else if(e.type==='clash')feedback((e.stopped?'Удар сорван · ':'Щитом · ')+count(e.amount)+' урона',78,'ok');
 else if(e.type==='break'&&!e.disc&&e.z.def.boss)feedback('Щит разбит',75,'ok');
 else if(e.type==='rage')feedback('Босс в ярости',80);
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=null;lag=0;}
function pump(){
 if(frame||!online()||document.hidden||renderError)return;
 last=null;lag=0;frame=requestAnimationFrame(step);
}
function step(time){
 frame=0;
 if(!online()||document.hidden||renderError)return;
 lag+=last===null?0:Math.min(.2,Math.max(0,(time-last)/1000));
 last=time;
 try{
   let count=0;
   while(lag+1e-8>=1/60&&count<12){
     D.tick(s,keyDir||move);
     for(const e of s.events){announce(e);A.event(s,e);}
     landing();A.stride(s);world.update(s);
     lag-=1/60;count++;
   }
   if(count){
     world.render(s,lag*60);hud();
     if(canSave&&(dirty>1||dirty&&s.tick-touched>157||s.tick-touched>790))write();
   }
 }catch(e){fail(e);return;}
 frame=requestAnimationFrame(step);
}
function fail(err){
 if(renderError)return;
 stop();A.quiet(true);write();renderError=true;
 console.error('Прорыв',err?.stack||err);
 htmlMode('loaderror');show('shade',false);
 $('field').inert=false;$('rail').inert=false;
 put('startTitle','Браузер прервал загрузку');
 put('startNote','Открой файл в полноценном браузере и попробуй снова.');
 put('saveNote',canSave&&book?.kills?'Прогресс сохранён.':'');
 $('go').disabled=false;$('go').dataset.do='';put('go','Повторить');
 $('go').onclick=()=>global.location.reload();
}
function multiKey(){
 keyDir=Number(heldKeys.has('KeyD')||heldKeys.has('ArrowRight'))-Number(heldKeys.has('KeyA')||heldKeys.has('ArrowLeft'));
 game.dataset.dir=keyDir||move;
}
function release(){
 if(grab!==null&&arena.hasPointerCapture?.(grab))arena.releasePointerCapture(grab);
 grab=null;move=0;heldKeys.clear();multiKey();
}
function side(e){
 if(grab!==e.pointerId||!online())return;
 const r=arena.getBoundingClientRect();
 const frac=(e.clientX-r.left)/r.width;
 move=frac<.48?-1:frac>.52?1:0;
 game.dataset.dir=keyDir||move;
}
function listen(){
 let pressId=0;
 game.addEventListener('pointerdown',e=>{
   const button=e.target.closest('button');
   pressId=Number(button?.dataset.id||0);
 },true);
 game.addEventListener('click',e=>{
   const btn=e.target.closest('button');
   if(!btn||btn.disabled||!game.contains(btn))return;
   if(e.detail&&pressId&&btn.dataset.id&&Number(btn.dataset.id)!==pressId)return;
   action(btn);
 });
 $('shade').addEventListener('click',e=>{if(e.target===$('shade'))resume();});
 arena.addEventListener('pointerdown',e=>{
   if(!online()||grab!==null||e.button!==0)return;
   grab=e.pointerId;arena.setPointerCapture?.(grab);side(e);e.preventDefault();
 });
 arena.addEventListener('pointermove',side);
 for(const id of ['pointerup','pointercancel','lostpointercapture'])arena.addEventListener(id,e=>{
   if(e.pointerId===grab){move=0;grab=null;game.dataset.dir=keyDir;}
 });
 arena.addEventListener('contextmenu',e=>e.preventDefault());
 global.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(['KeyD','KeyA','ArrowLeft','ArrowRight'].includes(e.code)&&online()){
     heldKeys.add(e.code);multiKey();e.preventDefault();return;
   }
   if(e.repeat)return;
   if(online()&&['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code)){
     e.preventDefault();const delta=e.code==='Equal'||e.code==='NumpadAdd'?1:-1;
     chooseCamera(Math.max(0,Math.min(2,camera+delta)),true);
     feedback('Камера · '+viewTitles[camera],62,'ok');return;
   }
   if(e.code==='Escape'||e.code==='KeyP'){if(online())openMenu('pause');else if(began)resume();}
   else if(e.code==='KeyE'&&began){online()?openMenu('kit'):resume();}
   else if((e.code==='Space'||e.code==='Enter')&&game.dataset.mode==='start'&&document.activeElement?.tagName!=='BUTTON'){
     e.preventDefault();$('go').click();
   }
 });
 global.addEventListener('keyup',e=>{heldKeys.delete(e.code);multiKey();});
 global.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{
   if(!began)return;
   if(document.hidden){
     hiddenAt=Date.now();hiddenPaused=online();release();stop();A.quiet(true);write(hiddenAt);
   }else{
     if(hiddenAt)away=F.away(book,Date.now());
     if(away){D.configure(s);hud(true);write();}
     if(hiddenPaused&&hiddenAt&&Date.now()-hiddenAt>1800){
       openMenu('pause','',leftBehind(away));
     }else if(online()){
       A.quiet(false);pump();
     }else if(!online()&&away){
       notice=leftBehind(away);sheet(true);
     }
     hiddenAt=0;hiddenPaused=false;away=null;
   }
 });
 global.addEventListener('pagehide',()=>{if(began){write(hiddenAt||Date.now());A.quiet(true);stop();}});
 global.addEventListener('pageshow',e=>{if(e.persisted&&online()&&!document.hidden)pump();});
 const adjust=()=>{if(world){world.resize();world.repaint(s);}};
 if(typeof ResizeObserver==='function')new ResizeObserver(adjust).observe($('field'));
 else global.addEventListener('resize',adjust);
}
async function boot(){
 symbols();for(const a of document.querySelectorAll('[data-pic]'))a.innerHTML=icon(a.dataset.pic);
 audioButton();profile();
 s=D.create(book);listen();
 put('controlHint',coarse?'← Отскок · Удерживай для удара →':'← A Отскок · D Удар ногой →');
 await Promise.all([ZScene.load(s),document.fonts?.ready]);
 let choice=null;
 if(!practice)try{choice=localStorage.getItem(viewKey);}catch(e){}
 chooseCamera(['0','1','2'].includes(choice)?Number(choice):1);
 world=ZScene.make(arena,camera);world.reset(book.held);world.render(s);
 hud(true);
 put('startTitle',practice?'Пробный бой · Волна 3':s.info.zone.title+' · Волна '+book.wave);
 put('startNote',practice?'Бегун прыгнет на тебя. Удерживай правую часть экрана, чтобы встретить его ногой.':hasHistory?(book.blocked?'Повтори бой с боссом или собери ещё добычу.':'Ур. '+s.level+' · '+label(F.gear(book,'gun'))+' · '+dps()):'Алекс стреляет сам. Вперёд — удар ногой, назад — отход.');
 put('saveNote',practice?'Без сохранения. Твой забег останется на прежней волне.':!canSave?'Браузер запретил сохранения. Игра доступна до закрытия вкладки.':recoveryMessage||leftBehind(away));
 if(away||recoveryMessage)write();away=null;
 setHTML('go',(practice?'В бой':hasHistory?'Продолжить':'В путь')+icon('next'));
 $('go').disabled=false;
 htmlMode('start');
}
boot().catch(fail);
})(window);
