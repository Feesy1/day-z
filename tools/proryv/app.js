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
 if(!canSave||!book||(!book.kills&&!book.target&&!disk))return;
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
// The same catalogue powers the cover, HUD and paused shop. Looking at a
// locked model never creates an item, consumes randomness or advances time.
const compactGun=id=>({deagle:'Дигл',pistol:'Пист.'})[id]||F.guns[id].title;
function displayGun(a){
 return '<img class="model '+a.model+'" alt="" draggable="false" src="'+GUN_ART[a.model][a.rare]+'">';
}
function priceTag(value){return icon('parts')+' '+count(value);}
function targetMeter(force=false){
 const v=F.wallet(book);
 if(!force&&targetMeter.v===v&&targetMeter.farm===s.farming&&targetMeter.changed===s.changed)return;
 targetMeter.v=v;targetMeter.farm=s.farming;targetMeter.changed=s.changed;
 const goal=F.nextGun(book),drop=goal&&F.stock(book,goal.model).drop;
 const ready=!!goal&&(!!drop||v>=goal.price);
 // During a rematch, keep the current gun together with its own
 // level. An unrelated untracked drop already has a card of its own.
 const here=!book.target&&(s.farming||drop);
 const showing=!here&&(!!book.target||Object.keys(book.guns).length===1||!!goal&&v<goal.price);
 const line=here?'Ур. '+F.gear(book,'gun').level+' · '+shortCount(s.cfg.rate)+'/с':!goal?dps():!showing?count(v)+' дет.':drop?compactGun(goal.model)+' · в добыче':ready?'Купить '+compactGun(goal.model):compactGun(goal.model)+' '+count(v)+'/'+goal.price;
 if(goal&&showing){
    const small=drop?'В добыче':ready?'Купить':count(v)+'/'+goal.price;
    const mark=ready?'':icon('parts')+' ';
    setHTML('armTarget',mark+'<span class="targetLong">'+line+'</span><span class="targetTiny">'+small+'</span>');
 }else put('armTarget',line);
 $('current').classList.toggle('canBuy',showing&&!!ready);
}
function startRack(){
 const a=F.nextGun(book),cur=F.gear(book,'gun'),display=a?F.stock(book,a.model):null;
 const gun=display?.item||cur,v=F.wallet(book);
 const delta=display?Math.max(0,display.price-v):0;
 const sub=display?'Цель · '+compactGun(gun.model)+(display.drop?' · в добыче':delta?' · '+count(v)+'/'+display.price+' дет.':' · доступно'):Object.keys(book.guns).length+' из '+F.gunKeys.length;
 setHTML('startStock',box(gun)+'<span><b>Оружейная</b><small>'+sub+'</small></span>'+icon('more'));
 put('startNote',practice?'Бегун прыгнет на тебя. Когда загорятся стрелки, нажми справа для удара ногой.':hasHistory?(book.blocked?'Ещё попытка против босса или сбор добычи на дороге.':'Ур. '+s.level+' · '+label(cur)+' · '+dps()):'Алекс стреляет сам. Победи Щитоносца на волне 5 и забери дробовик.');
}
// The scoreboard only appears after firing a gun. Keep the existing
// description when browsing, and never write six live numbers to a
// screen reader's status area on each bullet.
function scoreCell(value){
 if(value<10000)return String(value);
 if(value<1000000)return (value/1000).toFixed(value<100000?1:0).replace('.',',')+'к';
 return (value/1000000).toFixed(1).replace('.',',')+'м';
}
function trialReport(el){
 let cells=null;
 return rows=>{
   if(!el.isConnected||game.dataset.mode!=='arsenal')return;
   const box=$('sheetNotice');
   if(!cells){
     const score='<span class="targets" role="table" aria-label="Урон в тире за одинаковое время" aria-live="off">'+
        '<span class="testLine testHead" role="row"><b role="columnheader">Урон в тире</b><i role="columnheader">1 цель</i><i role="columnheader">3 цели</i><i role="columnheader">Со щитом</i></span>'+
        rows.map(row=>'<span class="testLine" role="row" data-bench="'+row[0]+'"><b role="rowheader">'+F.guns[row[0]].title+'</b>'+
         '<i role="cell"></i><i role="cell"></i><i role="cell"></i></span>').join('')+'</span>';
     box.removeAttribute('data-change');setHTML('sheetNotice',score);
     cells=Array.from(box.querySelectorAll('.testLine [role=cell]'));
   }
   for(let r=0;r<rows.length;r++)for(let n=0;n<3;n++){
     const a=cells[r*3+n],val=rows[r][n+1];
     if(a.dataset.points===String(val))continue;
     a.dataset.points=val;
     a.textContent=scoreCell(val);
     a.setAttribute('aria-label',String(val));
   }
   if(rows.length===2)for(let n=0;n<3;n++){
     const delta=rows[1][n+1]-rows[0][n+1],a=cells[3+n];
     const sign=delta>0?'plus':delta<0?'minus':'same';
     if(a.dataset.change!==sign)a.dataset.change=sign;
   }
 };
}
function shopPage(){
 const funds=F.wallet(book),goal=F.nextGun(book);
 const id=F.rack[selected]?selected:goal?.model||book.held;
 selected=id;
 const a=F.stock(book,id),gun=a.item,g=F.guns[id],using=id===book.held;
 const cfg=using?s.cfg:F.config({...book,guns:{...book.guns,[id]:gun},held:id});
 const need=Math.max(0,a.price-funds);
 const attr='data-key="'+id+'"',chosen=book.target===id;
 shopPage.rate=cfg.rate;
 const labelTop=using?'В руках':a.owned?'В оружейной':a.drop?'В добыче':need?'Не хватает '+count(need)+' дет.':'Доступно';
 const bought=()=>menuAct('buy','Купить и взять · '+priceTag(a.price),'strong takeGun',attr);
 const pin=()=>menuAct('track',chosen?'Снять цель '+icon('check'):'Копить на '+g.title,chosen?'soft has takeGun':'strong takeGun',attr+' aria-pressed="'+chosen+'"');
 const main=using?'<span class="armed">'+icon('check')+' В руках</span>':a.owned?menuAct('gun','Взять '+g.title,'strong takeGun',attr):
   a.drop?menuAct('inspect',began?'Показать находку':'Показать в начале боя','strong takeGun','data-id="'+a.drop.id+'"'):need?pin():bought();
 const tile=F.catalogue.map(r=>{
   const k=r.model,b=F.stock(book,k),own=b.owned,claim=b.drop,ready=!own&&(claim||funds>=r.price);
   return '<button class="rackGun'+(ready?' reachable':'')+'" data-do="browse" data-key="'+k+'" aria-pressed="'+(k===id)+'" style="--rar:'+col(b.item)+'">'+
    '<span class="rackName">'+F.guns[k].title+'</span><span class="rackDrawing">'+displayGun(b.item)+'</span>'+
    '<small>'+(book.held===k?icon('check')+' В руках':own?'Получено':claim?'В добыче':priceTag(r.price))+'</small></button>';
 }).join('');
 const lvl='Ур. '+gun.level,unit=F.rarities[gun.rare].word;
 const original=F.native(gun)?'Встроено · '+slotLabel(gun.mod):gun.mod?'При разборе · '+slotLabel(gun.mod):'';
 const future=F.prizeFor(book.wave,id);
 const origin=a.owned||a.drop?'':future?'Босс на волне '+future.wave:book.wave<a.found?'В добыче с волны '+a.found+'.':'В добыче';
 const details=original||(!a.drop&&!a.owned&&future?('Трофей · '+slotLabel(future.mod)):'');
 const time=(cfg.cycle/60).toFixed(2).replace('.',',');
 const shot=Math.round(cfg.hit);
 shopPage.cfg=cfg;shopPage.rare=gun.rare;
 const sample='<div class="gunStats"><div><small>Урон</small><b>'+count(shot)+'</b></div><div><small>Магазин</small><b>'+g.mag+'</b></div><div><small>Перезарядка</small><b>'+time+' с</b></div></div>';
 return '<div class="gunStore"><header class="purse"><span>За зомби +1 деталь · За разбор +2–8</span><b>'+priceTag(funds)+'</b></header>'+
   '<div class="gunFocus" style="--rar:'+col(gun)+'">'+
    '<button type="button" class="gunPlate" id="testWeapon" aria-label="Испытать '+g.title+'. Удерживай для стрельбы по мишеням. Бесплатно.">'+
       '<span>'+unit+' · '+lvl+'</span>'+displayGun(gun)+'<b>'+g.title+'</b><i class="tryTag">'+icon('attack')+'<em>Зажми</em> для пробы</i></button>'+
    '<div class="gunData"><h3>'+a.role+'</h3><p>'+a.about+'</p>'+sample+(details?'<small>'+details+'</small>':'')+'</div>'+
    '<div class="orderRow"><div class="quote"><b>'+(need?count(funds)+' / '+a.price+' деталей':labelTop)+'</b>'+
    (!a.owned&&!a.drop?meter(funds/a.price,'background:var(--gold)'):'')+
    '<small>'+(origin||count(cfg.rate)+' урона/с с твоим снаряжением')+'</small></div>'+main+'</div></div>'+
   '<div class="rackTiles">'+tile+'</div></div>';
}
function shopAction(id,k,n){
 const active=game.dataset.mode==='arsenal';
 if(id==='arsenal'){
   if(!began&&game.dataset.mode!=='start')return true;
   openMenu('arsenal',F.nextGun(book)?.model||book.held);return true;
 }
 if(!active)return false;
 if(id==='close'){resume();return true;}
 if(id==='inspect'&&n){
   const i=book.queue.findIndex(a=>a.id===n&&a.model===selected&&a.slot==='gun');
   if(i>=0){pending=null;book.queue.unshift(book.queue.splice(i,1)[0]);write();resume();}
   return true;
 }
 if(!Object.hasOwn(F.rack,k))return true;
 if(id==='browse'){selected=k;notice='';sheet();return true;}
 if(k!==selected)return true;
 const stock=F.stock(book,k);
 if(id==='track'&&!stock.owned&&!stock.drop){
    book.target=book.target===k?'':k;
    notice=book.target?'Цель · '+label(stock.item)+'. Детали останутся у тебя.':'Показана ближайшая покупка.';
    write();targetMeter(true);sheet(true);
 }else if(id==='buy'||id==='gun'){
    if(stale){notice='Прогресс изменился в другой вкладке.';sheet(true);return true;}
    const r=D.change(s,id,k);
    if(r){
      notice=(id==='buy'?'Куплено · ':'В руках · ')+label(F.gear(book,'gun'))+' · '+dps();
      write();hud(true);world.repaint(s);sheet(true);
    }
 }
 return true;
}
function belt(force=false){
 const u=F.gear(book,'gun'),list=book.active,engraved=F.native(u);
 const stamp=[u.id,book.other?.role,s.cfg.rate,s.cfg.max,F.sockets(book),list.map(k=>k+F.rank(book,k)),book.offline].join('|');
 receiver();
 if(force||stamp!==loadStamp){
   loadStamp=stamp;
   const compact=({deagle:'Дигл',pistol:'Пист.'})[u.model]||label(u);
   $('current').setAttribute('aria-label',label(u)+' · База '+dps()+(engraved?' · Встроено '+slotLabel(engraved):'')+' · Оружейная');
   setHTML('current',box(u)+'<span class="meta" style="--rar:'+col(u)+'"><span class="rackTitle">Оружейная</span><b><span class="longGun">'+label(u)+'</span><span class="shortGun">'+compact+'</span> <span class="lv">ур. '+u.level+'</span></b><small id="armTarget"></small><span class="meter"><i id="reload"></i></span></span><span class="more">'+icon('more')+'</span>');
   targetMeter(true);
   let row='',pair=list.map(k=>F.paired(book,k)).find(Boolean);
   for(let i=0;i<F.sockets(book);i++){
     const k=list[i],a=mod(k);
     row+=a?'<span class="socket'+(F.paired(book,k)?' together':'')+'" data-mod="'+k+'" style="--rar:'+a.col+'" title="'+a.title+' · '+a.verb+'">'+(k==='fuse'?'<span class="charge" data-charge="0" aria-hidden="true"><i></i><i></i><i></i></span>':'')+icon(k)+'<small>'+s.cfg.traits[k]+'</small></span>':
       '<span class="socket open" title="Свободно">'+icon('hp')+'</span>';
   }
   setHTML('installed','<span class="perkSlots">'+row+'</span><small>Свойства</small>');
   belt.charge=$('installed').querySelector('.charge');
   $('installed').title=pair?pair.title+' · '+pair.text:list.map(k=>mod(k).verb).join(' · ');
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
 const move=s.phase==='walk',big=!!s.boss&&!move;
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
 }else if(move&&s.truck&&!s.truck.got){
   const id=book.held,gun=book.guns[id],c=s.truck;
   if(c.preview!==s.cfg){
     c.preview=s.cfg;
     c.rate=F.config({...book,guns:{...book.guns,[id]:{...gun,level:Math.min(100000,gun.level+1)}}}).rate;
   }
   prefix='Левый ящик · '+compactGun(id);task=count(s.cfg.rate)+' → '+count(c.rate)+' урона/с';
   description='Правый ящик · детали на оружие. Будет '+count(F.wallet(book)+c.value)+' дет.';
   score='+'+c.value;unit='деталей';n=total;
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
   const guaranteed=F.upcoming(book);
   const chase=s.info.pursuit&&s.info.step>1&&!s.midDrop?s.info.pursuit.line:'';
   task=guaranteed?label(guaranteed):s.midDrop?'Награда за волну':'Припасы на пути';
   if(chase)description=chase;
   else if(guaranteed){
     const prop=guaranteed.mod;
     if(prop==='ram')description='Разбери запасной пистолет. «Отбойник» сбивает зомби друг о друга.';
     else if(prop==='fuse')description='Надень для защиты или разбери ради «Детонатора».';
     else if(prop)description='При разборе получишь «'+slotLabel(prop)+'». '+mod(prop).verb+'.';
     else if(guaranteed.slot==='gun')description='Сравни с оружием в руках. Можно взять или разобрать на детали.';
     else description=({gloves:'Победи трёх врагов. Перчатки усилят каждый выстрел.',vest:'Бронежилет даст Алексу дополнительное здоровье.',pack:'С разгрузкой Алекс быстрее перезаряжает оружие.',boots:'Ботинки уменьшают урон от атак врагов.'})[guaranteed.slot];
   }else if(book.offline)description='В рюкзаке ждут тайники. Их можно открыть в разделе «Добыча».';
   else{
      const next=F.trophy(book.wave);
      const foe=R.byID[s.info.zone.boss].title;
      description=s.midDrop?foe+' на волне '+next.wave+' охраняет '+label(next)+' со свойством «'+slotLabel(next.mod)+'».':'Победи ещё '+left+', чтобы получить вещь. Можно надеть её или разобрать.';
   }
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
 const hint=open?'Активно'+(s.special[pair.id]?' · срабатываний '+s.special[pair.id]:'')+' · ':'Установи оба свойства. ';
 return '<button class="link'+(open?' on':'')+'" data-do="select" data-key="'+other+'"><b>'+
   'Связка «'+pair.title+'»</b><span>'+icon(k)+' '+slotLabel(k)+' + '+icon(other)+' '+slotLabel(other)+'</span><span>'+hint+pair.text+'</span>'+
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
 else hint=(src.count===1?'В следующей находке · ':'В первых волнах · ')+(src.model?F.guns[src.model].title:F.names[src.slot][0])+'.';
 return '<p class="hint">'+hint+'</p>';
}
function shortCount(n){
 return n<10000?count(n):(Math.round(n/100)/10).toString().replace('.',',')+' тыс.';
}
// The coloured line and dismantle action name the same property. The
// native perk on a trophy is shown separately because it works when worn.
const onSalvage={
 ram:'Отбойник сталкивает зомби',pierce:'Пробой бьёт сквозь щит',fuse:'Детонатор · взрыв за 3 заряда',
 rush:'Разгон ускоряет стрельбу',echo:'Дуплет повторяет 3-й выстрел',arc:'Разряд бьёт по группе',
 frost:'Иней замедляет врага',drain:'Второе дыхание лечит Алекса',mark:'Метка усиливает серию'
};
function offer(a,fresh){
 a=F.tuned(book,a);
 const gun=a.slot==='gun',isNew=gun&&!book.guns[a.model],cost=F.costs(a);
 const usable=F.useful(book,a),t=mod(a.mod),gift=F.native(a);
 const role=F.destination(book,a),forSet=F.outfit(book,role);
 const before=role?F.config(forSet):s.cfg;
 const projected=usable?F.forecast(book,a):null,after=projected?.other||projected?.cfg;
 // Kills can push the equipment preview over a level threshold before Alex
 // himself levels. Cache the exact next crossing, including hidden salvage.
 repriceAt=usable?book.xp+F.threshold(F.level(projected)+1)-projected.xp:Infinity;
 const range=role==='boss'?F.range({...book,wave:F.trophy(book.wave).wave}):role==='road'?{width:3,plate:0,name:'В ряд'}:D.rangeNow(s);
 const wanted=s.farming&&hud.wanted?.id===a.id;
 const compare=wanted&&after?{scene:hud.wanted.scene,before:F.test(forSet,before,hud.wanted.scene),after:F.test(forSet,after,hud.wanted.scene)}:gun&&after?F.focus(forSet,a,before,after,F.comparison(forSet,before,after,range)):null;
 const advice=F.advice(forSet,a,before,after,compare),prefer=advice==='extract',save=advice==='storeGun'&&isNew;
 hud.betterOffer=0;
 if(s.farming&&hud.rematch&&gun&&after&&!prefer&&(!book.other||role==='boss')&&F.test(forSet,after,hud.rematch.scene)>hud.rematch.after)hud.betterOffer=a.id;
 const inherited=gift&&forSet.active.includes(gift);
 const giftRank=gift?F.rank(forSet,gift):0;
 const plan=F.transfer(book,a);
 const detail=gift&&a.perfect?slotLabel(gift)+' · ранг '+(after?.traits[gift]||(inherited?giftRank+2:Math.max(1,giftRank)+1)):gift?t.title+(inherited?' · ранг +1':' · встроено'):
   t?(plan.before>=5?t.title+' · высший ранг':onSalvage[a.mod]||t.verb):gun?F.guns[a.model].role:!usable?'Текущая вещь лучше':
   ({vest:'Повышает запас здоровья',gloves:'Сильнее каждый выстрел',boots:'Снижает входящий урон',pack:'Меньше времени на перезарядку'})[a.slot];
 const total=book.queue.length;
 const more=total>1?'<button data-do="next" data-id="'+a.id+'" aria-label="Следующая находка. Всего '+total+'">Ещё '+(total-1)+' '+icon('more')+'</button>':'';
 const duplicate=gun&&!usable;
 let extract=duplicate?'Разобрать копию':'Разобрать',gain='+'+cost.parts+' дет. · +'+cost.xp+' опыта';
 if(plan&&plan.before<5){
   const suffix=plan.added?(plan.role==='boss'?'для босса':'на оружие'):plan.active?'в оружии':'в запас';
   if(!plan.before){
     gain=t.title+' · '+suffix;
   }else if(plan.after>plan.before){
     gain=t.title+' · ранг '+plan.after;
   }else gain=t.title+' · '+plan.amount+'/'+F.charges[plan.before];
   if(gift)extract='Снять свойство';
 }
 const secondary=choice(a,'extract',t?'soft steal'+(prefer?' only':''):prefer?'strong':'soft',
   extract,gain,t&&plan.before<5?a.mod:'parts');
 const use=usable?choice(a,'equip',prefer||save?'soft':'strong',gun?(role?role==='boss'?'Для босса':'На волны':isNew?'Взять '+label(a):book.held===a.model?'Заменить':'Взять'):'Надеть',
    role?'Обновить набор':gift?'Со свойством':t?'Без свойства':'',isNew||prefer?'':'up'):'';
 const stats=compare?(compare.scene.name==='В цель'?'В тире':compare.scene.name)+(compare.group?' · ':' ')+shortCount(compare.before)+' → <em'+(compare.after>compare.before?'':' class="space"')+'>'+shortCount(compare.after)+'/с</em>':
   usable?statsFor(a,after,before):gun?(a.model===forSet.held?'Твоё оружие останется':'Такая модель уже есть'):'Снаряжение лучше';
 const name=wanted?'К реваншу':a.from==='courier'?'Перехват':a.counter?'Для босса':a.from==='cache'?'За зачистку':gift?(a.perfect?'★ Трофей':'Трофей'):F.rarities[a.rare].word;
 const picture=box(a,'wide');
 const stash=isNew?'<button class="stashGun'+(save?' preferred':'')+'" type="button" data-do="storeGun" data-id="'+a.id+'" aria-label="Сохранить '+label(a)+' в оружейной. Продолжить с '+label(F.gear(book,'gun'))+'.">'+picture+'<small>В запас</small></button>':picture;
 return '<article class="find'+(fresh?' new':'')+'" style="--rar:'+col(a)+';--mod:'+(t?.col||'#fcdb86')+'"><div class="thumbnail">'+stash+'</div>'+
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
 '<button class="soft" data-do="keep">В запас <small id="keepTimer"></small></button></div><div class="question">'+(role?planTitle(role)+' · ':'')+(free?'Установить на оружие?':'Что заменить?')+' <span>'+(free?linked&&F.equipped(set,linked)?'Связка с «'+slotLabel(linked)+'»':'Свободное место':linked&&set.active.includes(linked)?'Для связки оставь «'+slotLabel(linked)+'»':lock&&set.active.length===2?'«'+lock.title+'» отключится':'Свойства сохранятся')+'</span></div><div class="exchange">'+choices+'</div></article>';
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
 const stamp=a?[a.id,hud.shieldStep,hud.wanted?.id,book.other?.role,book.other?.held,book.other?.active?.join(','),book.wave,book.armory,book.queue.length,s.cfg.gun,s.cfg.max,s.cfg.rate,s.cfg.reload,book.active.join(','),F.gear(book,a.slot)?.id,book.mods[a.mod],F.useful(book,a)].join(':'):'idle';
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
 const find=hud.wanted;
 if(find&&!pending&&book.queue[0]?.id!==find.id){
   const item=F.guns[find.gun].title;
   return {tip:item+' ур. '+find.level+' в добыче ›',target:'find',id:find.id,
     hint:'Показать находку «'+item+'». Тир · '+find.before+' → '+find.after+' урона/с.'};
 }
 if(spare&&!pending){
   if(hud.betterOffer&&hud.betterOffer===book.queue[0]?.id)return {tip:'Лучше взять находку внизу ↓'};
   const gain=Math.round((spare.after/spare.before-1)*100),gun=label(book.guns[spare.gun]);
   return {tip:(book.other?'К боссу · ':'Взять ')+gun+' · тест +'+gain+'%',target:'rearm',key:spare.gun,
    hint:'Взять '+gun+' из рюкзака. '+spare.scene.name+' за 6 секунд на '+gain+'% больше урона.'};
 }
 if(F.equipped(bossSet,key)){
   if(find&&!pending&&book.queue[0]?.id===find.id)return {tip:'Внизу улучшение для босса ↓'};
   return {tip:'Дальше · '+(hud.prize||label(F.cachePlan(book)))};
 }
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
 if(row){const f=row.closest('details');if(f)f.open=true;row.classList.add('pointTo');row.scrollIntoView({block:'center'});}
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
   hud.changed=s.changed;hud.rematch=s.farming?F.rematch(book):null;
   hud.wanted=s.farming?F.rematchFind(book,hud.rematch):null;
   hud.prize=s.farming?label(F.cachePlan(book)):'';belt(force);loot(force);
 }else if(!pending&&book.queue.length&&(book.xp>=repriceAt||hud.shieldStep!==shieldStep()))loot();
 else if(!pending&&!book.queue.length&&hud.previousKills!==s.stageKills)nextLoot();
 hud.previousKills=s.stageKills;
 if(!pending&&!book.queue.length&&s.boss&&s.tick%3===0)nextLoot();
 if(pending)put('keepTimer',Math.ceil((pending.until-s.tick)/60)+' с');
 const danger=D.danger(s);
 const returns=D.canReturn(s),returning=D.returning(s);
 const swing=!danger&&D.firstSwing(s);
 const prepare=s.phase==='battle'&&s.info.wave===1&&s.stageKills>s.total*.5&&!s.firstSwing&&
   !s.special.counter&&!s.manual&&p.brace>s.tick+40&&p.reload;
 const respond=danger&&!danger.blocked&&!D.safe(p,danger)&&!(danger.type==='vault'&&p.swing?.catchable)&&!returning;
 const cue=swing?'-1':respond?
   ((D.canMeet(s,danger)||returns&&danger.band===s.boss?.zone)?'both':String(danger.side)):
   returns?'1':'';
 if(cue!==hud.cue){game.dataset.cue=cue;hud.cue=cue;}
 show('hurry',!!danger||!!swing);
 if(swing){
   const moving=p.retreatHeld&&(p.intent?.serial===swing.serial||p.cut?.serial===swing.serial);
   $('hurry').classList.remove('ok');
   put('hurry',moving?'← Отходишь':coarse?'← Сейчас! Нажми слева':'← Сейчас! Нажми A');
 }else if(danger){
   if((danger.type==='vault'||danger.type==='lid'||returns||returning)&&callUntil>s.tick){callUntil=0;show('callout',false);}
   const okay=D.safe(p,danger);
   $('hurry').classList.toggle('ok',okay);
   const aimed=okay&&p.dodge?.band===danger.band&&!danger.band.escaped&&p.counterReady<=s.tick+danger.ticks;
   const teach=!s.special.counter&&s.boss?.id==='riot'&&s.boss.zone===danger.band&&!danger.band.escaped;
   const meet=D.canMeet(s,danger);
   const move=danger.side<0?'← Отойди влево':'Шаг вправо →';
   let prompt=teach?move+' для контрвыстрела':move+' · '+danger.label;
   if(danger.type==='vault'){
     if(p.swing?.catchable)prompt='Встречный удар →';
     else if(meet)prompt='← Отход · Удар ногой →';
     else if(danger.ticks<11)prompt='Прыжок';
   }
   if(danger.type==='hook')prompt='← Отойди от крюка';
   if(danger.type==='slab')prompt=danger.side>0?'Под плиту · шаг вправо →':'← Уйди от плиты';
   if(danger.type==='lid')prompt=danger.side===1?'Крышка люка · шаг вправо →':'← Отойди от крышки';
   if(returns&&danger.band===s.boss?.zone)prompt='← Отход · Верни щит →';
   if(danger.blocked)prompt='Нет места для шага';
   if(okay)prompt=aimed?(keyDir||move?'Вне удара · отпусти':'Вне удара · контрвыстрел'):'Вне удара';
   if(returning&&danger.band===s.boss?.zone)prompt='Удар щитом →';
   put('hurry',prompt);
 }
 const beacon=s.phase==='battle'&&s.beacon;
 const chase=s.chase?.state==='run';
 const message=s.tick<feedUntil&&!beacon&&!chase&&!returns&&!returning;
 show('feed',message&&!danger&&!swing);
 if(prepare)put('controlHint','Для контрвыстрела отойди на замахе');
 else if(returning)put('controlHint','Удар щитом →');
 else if(returns)put('controlHint',coarse?'Верни щит · нажми справа →':'Верни щит · нажми D →');
 else if(chase)put('controlHint',coarse?'Догони · удерживай справа →':'Догони · держи D →');
 else if(beacon){
   const right=beacon.side>0;
   put('controlHint',coarse?(right?'Бонус рации · держи справа →':'← Бонус рации · держи слева'):
     (right?'Бонус рации · держи D →':'← Бонус рации · держи A'));
 }
 $('controlHint').classList.toggle('beacon',!!beacon||returns||returning);
 show('controlHint',!message&&!danger&&!swing&&(prepare||!!beacon||chase||returns||returning||s.info.wave===1&&s.tick>20&&s.tick<341&&!s.special.boot));
 if(!force&&s.tick-hud.last<3&&s.stageKills===hud.kills&&p.hp===hud.hp)return;
 hud.kills=s.stageKills;hud.last=s.tick;hud.hp=p.hp;
 targetMeter(force);put('level',lv);
 put('health',Math.ceil(p.hp)+' / '+s.cfg.max);bar('hp',p.hp/s.cfg.max);
 bar('xp',(book.xp-F.threshold(lv))/(F.threshold(lv+1)-F.threshold(lv)));
 bar('reload',p.reload?1-p.reload/s.cfg.reload:1-p.round/s.cfg.def.mag);
 if(belt.charge&&Number(belt.charge.dataset.charge)!==(s.p.fuseKills||0))belt.charge.dataset.charge=s.p.fuseKills||0;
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
 if(!o)return '<div class="row box reserveSet"><span class="meta"><b>Второй набор для '+(otherRole()==='boss'?'босса':'волн')+'</b><small>Алекс сам сменит оружие и свойства перед боссом и вернёт их после боя.</small></span>'+action+'</div>';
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
function fold(title,content,id='',open=false){
 if(!content)return '';
 return '<details class="folio"'+(id?' id="'+id+'"':'')+(open?' open':'')+'><summary>'+title+'</summary><div class="stack">'+content+'</div></details>';
}
function buyLine(){
 const goal=F.nextGun(book),a=F.stock(book,goal?.model||book.held);
 const can=F.wallet(book),left=Math.max(0,a.price-can);
 const text=a.owned?Object.keys(book.guns).length===F.gunKeys.length?'Вся коллекция · '+F.gunKeys.length+' из '+F.gunKeys.length:'В оружейной · '+Object.keys(book.guns).length+' из '+F.gunKeys.length:a.drop?label(a.item)+' ждёт в добыче':left?label(a.item)+' · нужно ещё '+count(left)+' дет.':label(a.item)+' уже можно купить';
 return menuAct('arsenal',box(a.item)+'<span class="meta"><b>Оружейная · '+priceTag(can)+' дет.</b><small>'+text+'</small></span>'+icon('more'),'nextBuy soft');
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
    (active?'<b class="has">'+icon('check')+' В руках</b>':menuAct('gun','Взять','soft','data-key="'+id+'"')+menuAct('strip','Разобрать','soft','data-key="'+id+'"'))+'</div></div>';
 }).join('');
 const breakdown=damageRecap();
 const one='<div class="row"><h3>На Алексе</h3><span class="rowTitle">Нажми на вещь</span></div><div class="carry">'+slots+'</div>'+wearDetail();
 const compare=guns+'<p class="hint">Золотая звезда отмечает победу без ран. У трофея свойство работает, пока ты держишь оружие. При разборе ты получаешь свойство навсегда.</p>'+
    '<p class="hint">Базовый урон учитывает точные серии и перезарядку. В этом сравнении Алекс стреляет по мишеням шесть секунд. Действуют все свойства, кроме эффектов за убийства и отходы.</p>';
 return '<div class="stack"><div class="progress"><div class="row"><h3>Алекс · ур. '+level+'</h3><span class="rowTitle">'+(book.xp-lo)+' / '+(go-lo)+' опыта</span></div>'+
   meter((book.xp-lo)/(go-lo))+'<div class="info"><span class="kitStat">'+icon('hp')+' '+Math.ceil(s.p.hp)+' / '+s.cfg.max+'</span><span class="kitStat">'+icon('shield')+' '+s.cfg.armor+'% защиты</span><span class="kitStat">'+icon('attack')+' '+dps()+'</span></div></div>'+
   one+buyLine()+planCard()+
   fold(Object.keys(own).length===1?'Характеристики оружия':'Сменить или разобрать оружие · '+Object.keys(own).length,compare,'weapons',confirm.startsWith('strip'))+
   fold('Откуда взялся урон',breakdown,'damageReport')+'</div>';
}
function modsPage(){
 const known=F.traitKeys.filter(k=>book.mods[k]),limit=F.sockets(book),built=F.native(book.guns[book.held]);
 if(!selected||!mod(selected))selected=book.active.find(k=>F.paired(book,k))||built||book.active[0]||known[0]||book.queue.find(a=>a.mod)?.mod||'pierce';
 const k=selected,a=mod(k),lv=F.rank(book,k),on=book.active.indexOf(k),n=bonus(book,k);
 let slots='',acts='';
 for(let i=0;i<limit;i++){
   const id=book.active[i];
   if(!id){slots+='<button disabled>'+icon('hp')+' Свободно</button>';continue;}
   slots+=menuAct('select',icon(id)+slotLabel(id),id===k?'picked':'','style="--rar:'+mod(id).col+'" data-key="'+id+'"');
 }
 if(limit===2)slots+='<button disabled title="После волны 10">'+icon('lock')+' Волна 10</button>';
 if(lv){
   if(on!==-1)acts=menuAct('fit',built===k?'Освободить место':'Снять «'+a.title+'»','soft','data-slot="'+on+'"');
   else if(book.active.length<limit)acts=menuAct('fit','Установить «'+a.title+'»','strong','data-slot="'+book.active.length+'"');
   else acts=book.active.map((id,i)=>menuAct('fit','Вместо «'+slotLabel(id)+'»','soft','data-slot="'+i+'"')).join('');
 }
 const tiles=F.traitKeys.slice().sort((x,y)=>Number(!!book.mods[y])-Number(!!book.mods[x])).map(id=>{
   const t=mod(id),stage=F.rank(book,id),unlocked=stage>0||id===built;
   const origin=unlocked?null:F.source(book,id);
   return menuAct('select',icon(id)+'<span class="meta"><b>'+t.title+'</b><small>'+(id===built?'Встроено · '+s.cfg.traits[id]:unlocked?(book.active.includes(id)?'В оружии':'В запасе')+' · '+stage:origin?.where==='queue'?'Есть в добыче':origin?.where==='worn'?'На снаряжении':origin?.where==='boss'?icon('lock')+' Волна '+origin.item.wave:icon('lock')+' В пути')+'</small></span>',
   'skill'+(k===id?' picked':'')+(unlocked?'':' locked'),'data-key="'+id+'"'+(unlocked?' style="--rar:'+t.col+'"':''));
 }).join('');
 const advance=lv===5?'Максимальный ранг':lv?'До ранга '+(lv+1)+' · '+n+' / '+F.charges[lv]:k===built?'Только с трофеем':'Пока не найдено';
 return '<div class="stack"><div class="row"><h3>На оружии · '+label(book.guns[book.held])+'</h3><span class="rowTitle">'+book.active.length+' / '+limit+' мест</span></div>'+
   '<p class="hint kitIntro">'+(book.active.length?'Нажми на свойство, чтобы узнать эффект или заменить его.':'Разбери вещь со свойством или получи его по рации. Установленное свойство меняет стрельбу.')+'</p><div class="tray">'+slots+'</div>'+
   (built?menuAct('select',icon(built)+' '+label(book.guns[book.held])+' · '+'Встроено · '+slotLabel(built)+' '+s.cfg.traits[built],'soft compact engravedLine','data-key="'+built+'"'):'')+
   '<article class="box panel pick" style="--rar:'+a.col+'"><div class="row"><b>'+icon(k)+' '+a.title+(lv?' · '+lv:'')+'</b><small>'+advance+'</small></div>'+
   (lv&&lv<5?meter(n/F.charges[lv],'background:'+a.col):'')+'<p>'+a.why+' <b>'+a.up(s.cfg.traits[k]||lv||1)+'</b></p>'+
   (k==='fuse'?chargeHint(k):'')+(acts?'<div class="actions">'+acts+'</div>':'<p class="hint">'+(built===k?'Свойство действует с этим стволом. Разбери его для установки на другой.':'Разбери вещь, чтобы навсегда забрать свойство.')+'</p>')+
   sourceLine(k,lv)+linkNotice(k)+(k==='ram'?chargeHint(k):'')+'</article><div class="row"><h3>Коллекция</h3><span class="rowTitle">'+known.length+' из '+F.traitKeys.length+'</span></div><div class="modsList">'+tiles+'</div>'+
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
 return 'В бою решишь, что заменить';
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
 const what=n?'Посылок по рации · '+n:'Следующий сигнал после волны '+G.nextWave(book);
 el.title=what+(book.boosts?' · маяки '+book.boosts:'');el.setAttribute('aria-label',el.title);
 show('callCount',n>0);put('callCount',n>9?'9+':n);
}
function dial(kind,last=false,boosted=false){
 const name=kind?station[kind]:'Твой выбор';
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
 const name=a.rare===3?'Макс. бонус':a.rare===2?'Бонус':'';
 const reward=k==='gun'?'Усилить оружие':k==='kit'?'Улучшить вещь':a.training?'Повысить уровень':a.before?'Усилить свойство':'Получить свойство';
 const rarity=F.rarities[a.rare].col;
 const benefits=a.item?({rate:'Урон/с',max:'Здоровье',armor:'Защита',cycle:'Зарядка'})[a.stat]+' '+
   (a.stat==='cycle'?radioStat(a,a.before):count(a.before))+' → '+(a.stat==='cycle'?radioStat(a,a.after):count(a.after)+(a.stat==='armor'?'%':'')):
   a.training?'Уровень '+a.before+' → '+a.after:
   (a.before?'Ранг '+a.before+' → '+a.after:mod(a.key).verb);
 const pic=a.item?box(a.item):'<span class="freqMark" style="--rar:'+(mod(a.key)?.col||'#ffcb65')+'">'+icon(a.key||'star')+'</span>';
 const change=k==='trait'&&a.key&&G.targets(book).length>1?menuAct('retarget',icon('swap')+'<small>Другое</small>','retarget','aria-label="Выбрать другое свойство"'):'';
 return '<div class="channel'+(picked?' picked':'')+'" style="--tone:'+rarity+';--freq:'+broadcast[k]+'">'+
   menuAct('tune',pic+'<span class="meta"><span class="kind">'+reward+'<i>'+name+'</i></span><b>'+title+'</b><small>'+benefits+'</small></span><span class="tally"><span>'+name+'</span>'+icon(picked?'check':'more')+'</span>',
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
function signalReason(a){
 const mark=a.boosted?'Маяк дал бонус':a.rare===3?'Три одинаковых знака':a.rare===2?'Два одинаковых знака':'Нет совпадения';
 if(a.rare===1)return 'Бонуса за совпадение нет. Награду всё равно получишь.';
 const base=G.basic(book,a);
 if(a.key&&base===a.gain)return 'Достигнут максимальный ранг. Больше усилить это свойство нельзя.';
 const what=a.key?'Копии свойства':'Уровни Алекса';
 if(a.item){
    const what={rate:'Урон/с',max:'Здоровье',armor:'Защита',cycle:'Перезарядка'}[a.stat];
    const show=v=>a.stat==='cycle'?radioStat(a,v):count(v)+(a.stat==='armor'?'%':'');
    if(a.after!==base)return mark+' · '+what+' '+show(a.after)+' вместо '+show(base)+'.';
    if(a.item.level>Math.max(F.level(book),1+(a.old?.level||0)))return mark+' · '+(a.item.level-Math.max(F.level(book),1+(a.old?.level||0)))+' доп. ур. вещи.';
    return 'Усиление уже учтено в характеристиках.';
 }
 return mark+' · '+what+' · '+base+' → '+(a.key?a.gain:a.after-a.before)+'.';
}
function signalPage(){
 const n=G.available(book),next=G.nextWave(book);
 if(!n){
   const z=R.location(next),boss=R.byID[z.zone.boss].title;
   return '<div class="quietRadio"><h3>Следующий вызов после волны '+next+'</h3>'+
    meter(Math.max(0,3-(next-book.record))/3)+
    '<p>По рации можно бесплатно заказать одну посылку. Реши, что тебе нужнее перед боссом.</p>'+
    '<div class="dialBoard">'+dial('gun')+dial('kit')+dial('trait')+'</div>'+
    '<p class="hint">Улучши оружие в руках, усиль экипировку или получи свойство. Увидишь результат до заказа.</p>'+
    (book.boosts?'<p class="forBoss">Маяк усилит следующую посылку.</p>':'<p class="forBoss">'+boss+' · волна '+(next+2)+'</p>')+'</div>';
 }
 if(!tune||tune.index!==book.relayed+1)tune={index:book.relayed+1,pick:'',target:selectTrait(),map:false};
 if(tune.map)return traitPage();
 const [a,b]=G.marks(book),k=tune.pick;
 const help=k?G.preview(book,k,tune.target):null;
 const set=F.outfit(book,help?.key&&F.recipient(book,help.key));
 const detail=help?(k==='trait'&&!help.training?(set!==book?'Для босса · ':'')+(set.active.includes(help.key)&&F.paired(set,help.key)?'Усиливает «'+F.paired(set,help.key).title+'»':mod(help.key).verb)+' · '+radioSwap(help.key):
    help.training?'Алекс получит '+help.xp+' опыта.':
    k==='gun'?'Ур. '+help.old.level+' → '+help.item.level+'. Другие пушки тоже получат минимум ур. '+help.item.level+'.':
    (help.old?'Ур. '+help.old.level+' → '+help.item.level:'Ур. '+help.item.level)+' · '+(help.old?.mod?'Свойство вещи сохранится.':'Алекс сразу наденет вещь.')):
    'Выбери одну награду. Заберёшь её, когда нажмёшь «Получить».';
 const replaceA=help?.boosted&&a!==k,replaceB=help?.boosted&&!replaceA;
 const marks='<div class="dialBoard">'+dial(replaceA?k:a,false,replaceA)+dial(replaceB?k:b,false,replaceB)+'<span class="dialAdd">+</span>'+dial(k,true)+'</div>';
 const why=help?signalReason(help):
    book.boosts?'Маяк заменит один знак, если это улучшит награду.':
    a===b?'Оба знака совпадают. Выбери «'+station[a]+'», чтобы получить самый сильный бонус.':'Бонус у наград «'+station[a]+'» и «'+station[b]+'». Он уже учтён в цифрах.';
 return '<div class="signalPanel"><div class="channels"><div class="dispatchTop"><b>Одна посылка на выбор</b><span>Вызовов · '+n+'</span></div>'+
    G.kinds.map(stationRow).join('')+'<p class="dispatchText">'+detail+'</p></div>'+
    '<div class="tuner"><div class="stationHead"><b>Бонус за совпадение</b><span>'+(book.boosts?'Маяки · '+book.boosts:'')+'</span></div>'+marks+'<p>'+why+'</p></div></div>';
}
function radioFooter(id){
 const radio=id==='signal',ready=radio&&G.available(book)>0,selecting=ready&&tune.map;
 const call=$('sendSignal');
 show('resume',!ready);show('sendSignal',ready&&!selecting);
 if(!radio)return;
 paintDials();
 call.disabled=!tune?.pick;
 if(!ready){put('sheetNotice','Вызовы можно копить.');return;}
 if(selecting){put('sheetNotice','Выбери свойство для посылки.');return;}
 const k=tune.pick,a=k?G.preview(book,k,tune.target):null;
 const advice=a?a.key?targetLine(a.key):radioSummary(a):'Один вызов на одну посылку.';
 put('sheetNotice',advice);
 put('sendSignal',a?'Получить':'Выбери награду');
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
   feedback('По рации · '+parcel.line,136,'ok');
 }
 if(t>=123)s.delivery=null;
}
function supplyPage(){
 const lv=shop(),old=F.forgeCosts[lv-1],need=F.forgeCosts[lv],to=quality(lv),next=quality(lv+1);
 const repeats=book.queue.filter(a=>!F.shouldKeep(book,a)).length;
 const rates=to.map((r,i)=>'<span style="--rar:'+F.rarities[i].col+'">'+F.rarities[i].word+'<b>'+r+'%</b></span>').join('');
 const crates=book.queue.map(a=>F.tuned(book,a)).map((a,i)=>'<div class="row box"><span class="meta"><b style="color:'+col(a)+'">'+label(a)+' · ур. '+a.level+'</b><small>'+statTitles[a.slot]+' '+F.stat(a)+(a.mod?(F.native(a)?' · Встроено · ':' · При разборе · ')+slotLabel(a.mod):'')+'</small></span>'+
   menuAct('inspect',i?'Показать':'К выбору','soft compact','data-id="'+a.id+'"')+'</div>').join('');
 return '<div class="stack"><div class="row"><h3>Находки · '+book.queue.length+' / 8</h3>'+menuAct('tidy','Разобрать слабые · '+repeats,'soft compact',repeats?'':'disabled')+'</div>'+
    '<p class="hint">Надень вещь или разбери её на детали. Если на вещи есть свойство, при разборе оно пополнит коллекцию.</p>'+
    (crates||'<div class="box">Пока пусто. Находки появятся в бою.</div>')+
    buyLine()+bossPrize()+
    '<div class="row box"><div class="meta"><b>'+icon('chest')+' Тайники · '+book.offline+'</b><small>'+(book.offline&&book.queue.length>=8?'Освободи место в добыче.':'Вне игры каждые 2 мин приходит деталь, каждые 12 мин — тайник. До 4 часов и 12 тайников.')+'</small></div>'+
    menuAct('reserve','Открыть','strong compact',book.offline&&book.queue.length<8?'':'disabled')+'</div>'+
    '<div class="row box"><div class="meta"><b>Авторазбор слабых повторов</b><small>Новые свойства и улучшения остаются на выбор. Разобрано '+count(book.stashed)+'.</small></div>'+
    menuAct('auto',book.auto?'Вкл.':'Выкл.','soft compact'+(book.auto?' yes':''),'aria-pressed="'+book.auto+'"')+'</div>'+
    fold('Мастерская · ур. '+lv+' · шансы находок','<div class="progress">'+meter(need?(book.parts-old)/(need-old):1,'background:#ffbc49')+'<div class="rates">'+rates+'</div></div>'+
      '<p class="hint">Качество находок растёт, когда ты разбираешь вещи. Покупки не снижают уровень мастерской. '+(need?'До нового уровня разбери вещей ещё на '+(need-book.parts)+' дет. ':'')+'После четырёх обычных находок следующая будет как минимум редкой. Первые вещи и трофеи боссов выдаются отдельно.</p>','workshop')+
    '<p class="hint">В полном рюкзаке Алекс разбирает старые вещи. После поражения каждые восемь врагов дают тайник для реванша.</p></div>';
}
// Account for actual losses of shield and health. Mark, rapid fire and the
// armor multiplier are included in their impacts, never added a second time.
const sources={
 bullet:['Выстрелы','#7bd8ff'],echo:['Дуплет','#75ffc1'],ram:['Отбойник','#ffc156'],
 fuse:['Взрывы','#ff8855'],detonator:['Детонатор','#ff8959'],burst:['Подрывник','#efa55d'],pierce:['Навылет','#82ffe3'],arc:['Разряд','#b79bff'],shard:['Осколки','#c6edff'],counter:['Контрвыстрел','#ffdf61'],drum:['Бочка','#ff733c'],precision:['Усиленные пули','#ffcc7b'],pulse:['Маяк','#78ffca'],boot:['Удар ногой','#ffb365'],return:['Возврат щита','#7eedff'],breach:['Второй ствол','#ffb679']
};
// Keep just the finished wave and the one in progress, independent of
// equipment changes. Never copy a wave journal into the player's save.
const pastWave=new WeakMap(),evidence=new WeakMap();
function noteHit(e){
 const h=s.hits;
 if(!h)return;
 if(e.type==='won'||e.type==='lost'){
   pastWave.set(s,{h,wave:e.outcome.wave,boss:!!e.outcome.boss,life:s.leech,farm:s.farming});
   return;
 }
 const precise=e.type==='shot'&&e.precise&&!e.again;
 const fired=e.type==='blast'&&e.fromGun&&e.amount>0;
 if(!precise&&!fired)return;
 let seen=evidence.get(h);
 if(!seen){seen={};evidence.set(h,seen);}
 if(precise)seen[e.gun]=true;
 if(fired)seen[e.thrown?'shell':'close']=true;
}
function cause(k,a){
 switch(k){
 case 'precision':return a.ak47&&a.pistol?'В цель попали подряд две пули пистолета или три пули АК-47.':
   a.ak47?'Все три пули очереди АК-47 попали в цель. Третья сильнее на 62%.':
   a.pistol?'Два попадания пистолета подряд в одну цель. Второе сильнее на 90%.':'Серия попаданий в одного врага усилила последнюю пулю.';
 case 'counter':return 'Враг промахнулся. Алекс ответил выстрелом, который бьёт до трёх целей.';
 case 'detonator':return a.shell?(a.close?'Были и обычные взрывы «Детонатора», и взрывы при столкновении тел.':
     'Сработал «Живой снаряд». «Отбойник» отбросил тело, а «Детонатор» взорвал заряд рядом с врагами.'):
     'Три выстрела с убийством зарядили взрыв. Он задевает до двух соседей.';
 case 'ram':return 'Отброшенное тело ударило соседнего врага.';
 case 'burst':return 'Подрывник нёс взрывчатку. При гибели он задел соседей. Этот взрыв срабатывает и без «Детонатора».';
 case 'drum':return 'При взрыве бочки пострадали стоявшие рядом враги.';
 case 'pulse':return 'Подобранный маяк ударил по врагам разрядом.';
 case 'boot':return 'Алекс отбился ногой. Сюда же входит урон от столкновения после пинка.';
 case 'shard':return '«Дуплет» разбил лёд от «Инея». Осколки ранили врагов.';
 case 'arc':return 'Каждый четвёртый выстрел выпускает молнию по группе.';
 case 'return':return 'Алекс пнул щит обратно в босса.';
   case 'breach':return 'Второй выстрел из обреза попал в упор. Здесь его полный урон с прибавкой 50%.';
 case 'echo':return '«Дуплет» даёт бесплатный повтор каждого третьего выстрела.';
 case 'pierce':return '«Пробой» достал ещё одного врага за основной целью.';
 default:return '';
 }
}
function waveReview(rec,past){
 const {h,wave,boss,farm,life}=rec,seen=evidence.get(h)||{},total=totalHits(h);
 if(!total)return '';
 const keys=F.hitSources.filter(k=>h[k]).sort((a,b)=>h[b]-h[a]);
 const strip=keys.map(k=>'<i style="width:'+(100*h[k]/total)+'%;background:'+sources[k][1]+'"></i>').join('');
 const rows=keys.map(k=>{
   const why=cause(k,seen),name=k==='bullet'?'Обычные попадания':sources[k][0];
   return '<div class="hitLine" data-hit="'+k+'" style="--src:'+sources[k][1]+'"><div class="row"><b>'+name+'</b><strong>'+count(h[k])+'</strong></div>'+(why?'<small>'+why+'</small>':'')+'</div>';
 }).join('');
 const title=(farm?'Зачистка':'Волна '+wave)+(past?' · прошлый бой':'');
 return '<div class="box panel fightLog hitBook" data-wave="'+wave+'"'+(past?' data-past="1"':'')+'><div class="row"><h3>'+title+'</h3><span class="rowTitle">'+count(total)+' урона</span></div>'+
  '<div class="strikeSum" role="img" aria-label="Урон с учётом щитов '+count(total)+'">'+strip+'</div>'+rows+
   (life?'<small>Босс восстановил '+count(life)+' здоровья</small>':'')+
   '<p class="hint">'+(boss?'Босс и его охрана. ':'')+'Учтён только урон, который снял здоровье или щит.</p></div>';
}
function damageRecap(){
 const prev=pastWave.get(s);
 const now=waveReview({h:s.hits,wave:s.info.wave,boss:!!s.boss,life:s.leech,farm:s.farming},false);
 const before=prev&&prev.h!==s.hits?waveReview(prev,true):'';
 return now+before;
}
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
 if(h.ram&&h.detonator)return 'Отбойник + Детонатор · '+count(h.ram+h.detonator);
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
function fieldHelp(){
 const back=coarse?'Удерживай левую половину сцены.':'Зажми A, ← или левую половину сцены.';
 const advance=coarse?'Удерживай правую половину сцены.':'Зажми D, → или правую половину сцены.';
 const tip=(head,line)=>'<div class="fieldTip"><b>'+head+'</b><p>'+line+'</p></div>';
 const names=Object.keys(s.cfg.traits).map(slotLabel).join('», «');
 const open=G.available(book);
 const active=open?'Вызовов сейчас · '+open:'Следующий вызов после волны '+G.nextWave(book);
 const where=book.wave>5?'Второй набор позволяет автоматически сменить оружие и свойства к бою с боссом.':'После первого босса откроется второй набор для боёв с боссами.';
 return fold('Как играть и что выбирать',
    tip('Алекс идёт и стреляет сам','Можно наблюдать за боем или вмешаться. '+(coarse?'Нажми на рюкзак или оружие, чтобы остановить бой и сделать выбор.':'E открывает рюкзак. Esc ставит игру на паузу.'))+
    tip('Шаг назад',back+' Если зомби промахнётся, Алекс ответит контрвыстрелом, который задевает до трёх целей. Когда видна красная полоса, нажми с подсвеченной стороны поля. Алекс сделает шаг за край, если успеет.')+
    tip('Шаг вперёд',advance+' Вблизи Алекс ударит ногой даже на перезарядке. Когда подсвечены обе стороны, нажми справа для встречного удара или возврата щита. Нажми слева для отхода.')+
    tip('Оружейная · '+label(F.gear(book,'gun')),'За зомби получаешь одну деталь. Открой оружейную, посмотри цены и зажми картинку для пробной стрельбы. Пушки также выпадают в бою.')+
    tip('Свойства',names?'На оружии «'+names+'». В разделе «Свойства» видно, как они работают вместе и чем их заменить.':'Разбери находку со свойством или получи его по рации. Свойства меняют стрельбу. Их можно переставлять бесплатно.')+
    tip('Рация','Один вызов даёт одну посылку. Выбери полезную награду по цифрам. Совпадение знаков усиливает награду. '+active+'.')+
    tip('Рюкзак','Надень находку ради её характеристик или разбери ради деталей, опыта и указанного свойства. '+where+' В разделе «Откуда взялся урон» можно сравнить этот бой с прошлым.')+
    tip('Каждая пятая волна','Победи босса до конца отсчёта. За победу без ран трофей станет легендарным и получит +1 к рангу встроенного свойства.')+
    tip('Зачистка','После поражения у босса Алекс добывает снаряжение. Нажми «К боссу» для реванша. Если включена помощь, Алекс сам вернётся, когда будет готов.'),'roadGuide');
}
function pausePage(){
 const at=s.info;
 const record=book.blocked?'Лучший урон по боссу '+book.best+'%. '+at.zone.hint:at.pursuit&&!at.isBoss?at.pursuit.name+'. '+at.pursuit.line:at.zone.line;
 if(confirm==='reset')return '<div class="stack"><h3>Начать с первой волны?</h3><p>Все находки и усиления в «Прорыве» будут удалены. Сохранение основной игры останется нетронутым.</p><div class="actions">'+menuAct('cancel','Оставить прогресс','strong')+menuAct('reset','Сбросить «Прорыв»','soft warn')+'</div></div>';
 return '<div class="stack"><div class="row"><h3>'+at.zone.title+' · волна '+at.wave+'</h3><span class="rowTitle">Круг '+(at.lap+1)+'</span></div>'+
  (practice?'<div class="row box"><span class="meta"><b>Пробный бой</b><small>Без записи прогресса. Обновление страницы вернёт тебя на волну 3.</small></span>'+menuAct('reset','Заново','soft compact')+'</div>':'')+
  '<p class="story">'+record+'</p><div class="info"><span>'+icon('skull')+' Побеждено '+count(book.kills)+'</span><span>Боссы '+count(book.bosses)+'</span><span>Находки '+count(book.opened)+'</span></div>'+
  '<div class="actions">'+menuAct('kit',icon('bag')+' Рюкзак')+menuAct('sound','Звук')+'</div>'+
  fieldHelp()+cameraMenu()+cleanPanel()+
  '<div class="row box"><div class="meta"><b>Помощь после поражения</b><small>Во время зачистки Алекс займёт пустые места вещами из авторазбора и вернётся к боссу, когда сможет победить. Оружие выбираешь ты.</small></div>'+
  menuAct('assist',book.assist?'Вкл.':'Выкл.','soft compact'+(book.assist?' yes':''),'aria-label="Помощь после поражения" aria-pressed="'+book.assist+'"')+'</div>'+
  (s.boss&&s.phase==='battle'||!book.report?currentDamage():'')+reportView()+
  (practice?'</div>':'<hr><div class="row"><span class="meta"><b>'+(stale?'Открыта другая копия':canSave?'Локальное сохранение':'Запись недоступна')+'</b><small>'+
  (stale?'Загрузи прогресс из другой вкладки. Изменения в этой копии не сохраняются.':canSave?'Продолжишь с начала текущей волны в этом браузере.':'Закрытие вкладки может удалить прогресс.')+'</small></span>'+
  (stale?menuAct('restore','Загрузить','strong compact'):menuAct('reset','Сначала','soft compact warn'))+'</div></div>');
}
const pages={arsenal:shopPage,signal:signalPage,kit:kitPage,mods:modsPage,supply:supplyPage,pause:pausePage};
function sheet(keep=false){
 ZRange.stop();
 const id=game.dataset.mode;
 if(!pages[id])return;
 const y=keep?$('page').scrollTop:0;
 const expanded=keep?Array.from($('page').querySelectorAll('details[id][open]'),el=>el.id):[];
 const edit=id==='kit'&&draft;
 $('sheet').classList.toggle('editingSet',!!edit);
 $('sheetNotice').removeAttribute('data-change');
 const back=$('resume');
 back.dataset.do=edit?'planSave':'close';back.disabled=!!edit&&!!draft.pick;
 put('resume',!began?'К старту':edit?draft.off?'Подтвердить':'Сохранить':'В бой');
 if(edit){
   put('sheetTitle','Набор · '+planTitle(draft.role));
   setHTML('tabs',menuAct('planExit','‹ В рюкзак без изменений','soft compact'));
   setHTML('page',planEditor());$('page').scrollTop=y;
   put('sheetNotice',draft.off?'Оставить только оружие и свойства в руках?':draft.pick?'Вместо чего поставить «'+slotLabel(draft.pick)+'»?':draft.result);
   if(!draft.pick&&!draft.off)$('sheetNotice').dataset.change=draft.delta>0?'plus':draft.delta<0?'minus':'same';
   radioFooter(id);return;
 }
 put('sheetTitle',id==='arsenal'?'Оружейная · '+Object.keys(book.guns).length+'/'+F.gunKeys.length:id==='signal'?'Рация':id==='pause'?'Пауза':id==='mods'?'Свойства':id==='supply'?'Добыча':'Рюкзак');
 setHTML('tabs',id==='pause'||id==='signal'||id==='arsenal'?'':tab('kit','Вещи','bag')+tab('mods','Свойства','arc')+tab('supply','Добыча','chest'));
 setHTML('page',pages[id]());
 if(id==='arsenal'){
   const trigger=$('testWeapon');
   ZRange.bind(trigger,shopPage.cfg,shopPage.rare,s.cfg,trialReport(trigger));
 }
 for(const name of expanded)if($(name))$(name).open=true;
 $('page').scrollTop=y;
 put('sheetNotice',notice||(id==='arsenal'?'Выбирай оружие для сравнения.':'')||(stale&&id==='pause'?'Внизу доступен прогресс из другой вкладки.':'')||(id==='mods'?'При замене оба свойства остаются в коллекции.':id==='pause'?'Игра приостановлена.':'Пока рюкзак открыт, бой на паузе.'));
 if(id==='arsenal'&&!notice){
   const diff=shopPage.rate-s.cfg.rate;
   put('sheetNotice',diff?'Базовый урон/с · '+count(s.cfg.rate)+' → '+count(shopPage.rate):'В руках · '+label(F.gear(book,'gun'))+' · '+dps());
   $('sheetNotice').dataset.change=diff>0?'plus':diff<0?'minus':'same';
 }
 radioFooter(id);audioButton();
}
function openMenu(id,focus='',message=''){
 draft=null;
 if(!pages[id]||!began&&id!=='arsenal')return;
 if(online()||!began)focusBefore=document.activeElement;
 stop();release();A.quiet(true);write();selected=focus;confirm='';notice=message;
 htmlMode(id);show('shade',true);
 $('field').inert=true;$('rail').inert=true;
 sheet();$('sheet').focus({preventScroll:true});
}
function resume(){
 if(!pages[game.dataset.mode])return;
 ZRange.stop();
 draft=null;
 show('shade',false);$('field').inert=false;$('rail').inert=false;
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 focusBefore=null;notice='';confirm='';selected='';
 A.quiet(false);audioButton();
 if(!began){htmlMode('start');startRack();world.repaint(s);return;}
 htmlMode('play');world.repaint(s);hud(true);pump();
}

function benefit(result){
 const q=result.r,bonus=q.reward,k=bonus?.mod;
 if(result.action==='storeGun')return label(q.item)+' в оружейной · в руках '+label(F.gear(book,'gun'));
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
function convoyNote(){
 feedUntil=0;
 tell('Забери один ящик',coarse?'Нажми слева или справа. Без выбора — детали.':'Нажми A или D. Без выбора — детали.',s.truck.auto+16,'gold');
 A.fx('radio_in',.275,.95,0,.4);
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
     if(s.truck)convoyNote();
     else if(s.info.wave===1)tell('За зомби — 1 деталь','В оружейной можно испытать и купить оружие.',157);
     else if((!practice||s.info.wave!==3)&&!s.farming&&!s.boss)districtIntro(s.info);
     hud(true);write();pump();
   }
   return;
 }
 if(shopAction(id,k,n))return;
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
 if(['equip','extract','storeGun','next'].includes(id)){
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
 if(id==='weapons'){openMenu('arsenal',book.held);return;}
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
let taughtBlast=new Set();
function explainBlast(e){
 if(!e.amount||s.tick<feedUntil||taughtBlast.has(e.source))return;
 taughtBlast.add(e.source);
 feedback(sources[e.source][0]+' · '+count(e.amount)+' урона',106,'gold');
}
function chargeHint(k){
 if(!s.cfg.traits.fuse||k!=='fuse'&&!(k==='ram'&&F.paired(book,k)))return '';
 const n=s.p.fuseKills||0;
 return '<p class="chargeHint"><b>Детонатор · '+n+' / 3</b><span>'+(
   n===3?'Заряжен. Нужна следующая цель с соседями.':n===2?'Ещё один выстрел с добиванием.':n===1?'Ещё два выстрела с добиванием.':'Три выстрела с добиванием зарядят взрыв.')+'</span></p>';
}
function announce(e){
 if(e.type==='won'||e.type==='lost'||e.type==='blast'||e.type==='shot'&&e.precise)noteHit(e);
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
   }else if(s.truck){
     convoyNote();
   }else if(s.chase){
     tell('Бегун с грузом','Перехвати снаряжение до босса',s.chase.end-s.tick,'gold');
   }else if(!o.farm&&o.wave%5===3){
     if(book.record===3)tell('Бесплатная посылка','Нажми на рацию и выбери одно усиление',109,'ok');
     else tell('Волна '+o.wave+' пройдена','По рации доступна посылка',85,'ok');
     A.fx('radio_in',.34,1.14,0,.49);
   }else if(!o.farm)tell('Волна '+o.wave+' пройдена',R.location(book.wave).isBoss?'Босс · '+R.byID[s.info.zone.boss].title:waveImpact(),99,'ok');
   dirty=2;
 }else if(e.type==='freight'){
   feedUntil=0;dirty=2;
   const box=e.reward,funds=F.wallet(book),goal=F.nextGun(book);
   if(box.side<0){
     tell(compactGun(box.gun)+' · ур. '+box.before+' → '+box.level,count(e.rate)+' → '+count(e.after)+' урона/с',74,'ok');
   }else{
     const status=goal&&!F.stock(book,goal.model).drop?
       (goal.price>funds?compactGun(goal.model)+' · '+count(funds)+' / '+goal.price:'Доступно · '+compactGun(goal.model)):'В оружейной '+count(funds)+' дет.';
     tell('Детали +'+box.parts,status,74,'ok');
   }
   targetMeter(true);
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
   feedback('Маяк усилит посылку по рации',122,'ok');
   A.fx('radio_in',.38,1.26,0,.33);
   dirty=2;
 }else if(e.type==='snag'&&e.drag){
   feedback('Крюк притянул Алекса',67);
 }else if(e.type==='wound'&&s.boss&&s.wounds===1){
   if($('feed').textContent.startsWith('Без ран'))feedUntil=0;
 }else if(e.type==='wound'&&e.z===s.firstSwing?.z&&s.tick>=feedUntil){
   feedback(coarse?'В следующий раз отойди на замахе':'На замахе нажми A для контрвыстрела',96);
 }else if(e.type==='blast')explainBlast(e);
 else if(e.type==='down')dirty=Math.max(1,dirty);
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
 if(s)s.tap=null;
 if(grab!==null&&arena.hasPointerCapture?.(grab))arena.releasePointerCapture(grab);
 grab=null;move=0;heldKeys.clear();multiKey();
}
function side(e){
 if(grab!==e.pointerId||!online())return;
 const r=arena.getBoundingClientRect();
 const frac=(e.clientX-r.left)/r.width;
 const next=frac<.48?-1:frac>.52?1:0;
 if(!keyDir&&move!==next)D.press(s,next);
 move=next;
 game.dataset.dir=keyDir||move;
}
function listen(){
 // Expanding a section near the bottom of the sheet should reveal its
 // contents. Only respond to an explicit press, not to restored open state.
 $('page').addEventListener('click',event=>{
   const panel=event.target.closest('details.folio > summary')?.parentElement;
   if(!panel||panel.open)return;
   requestAnimationFrame(()=>{
     if(!panel.isConnected||!panel.open)return;
     const page=$('page'),rect=panel.getBoundingClientRect(),box=page.getBoundingClientRect();
     const dy=Math.min(rect.bottom-box.bottom+6,rect.top-box.top-4);
     if(dy>0)page.scrollTop+=dy;
   });
 });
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
   if(e.pointerId===grab){if(id!=='pointerup'&&!keyDir&&s)s.tap=null;move=0;grab=null;game.dataset.dir=keyDir;}
 });
 arena.addEventListener('contextmenu',e=>e.preventDefault());
 global.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(['KeyD','KeyA','ArrowLeft','ArrowRight'].includes(e.code)&&online()){
     const dir=keyDir;heldKeys.add(e.code);multiKey();
     if(!e.repeat&&keyDir!==dir)D.press(s,keyDir);
     e.preventDefault();return;
   }
   if(e.repeat)return;
   if(online()&&['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code)){
     e.preventDefault();const delta=e.code==='Equal'||e.code==='NumpadAdd'?1:-1;
     chooseCamera(Math.max(0,Math.min(2,camera+delta)),true);
     feedback('Камера · '+viewTitles[camera],62,'ok');return;
   }
   if(e.code==='Escape'||e.code==='KeyP'){if(online())openMenu('pause');else if(began||game.dataset.mode==='arsenal')resume();}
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
 put('controlHint',coarse?'← Отойти · Справа удар ногой →':'← A Отойти · D Удар ногой →');
 await Promise.all([ZScene.load(s),document.fonts?.ready]);
 let choice=null;
 if(!practice)try{choice=localStorage.getItem(viewKey);}catch(e){}
 chooseCamera(['0','1','2'].includes(choice)?Number(choice):1);
 world=ZScene.make(arena,camera);world.reset(book.held);world.render(s);
 hud(true);
 put('startTitle',practice?'Пробный бой · Волна 3':s.info.zone.title+' · Волна '+book.wave);
 put('saveNote',practice?'Без сохранения. Твой забег останется на прежней волне.':!canSave?'Браузер запретил сохранения. Игра доступна до закрытия вкладки.':recoveryMessage||leftBehind(away));
 if(away||recoveryMessage)write();away=null;
 setHTML('go',(practice?'В бой':hasHistory?'Продолжить':'В путь')+icon('next'));
 $('go').disabled=false;
 show('startStock',!practice);startRack();htmlMode('start');
}
boot().catch(fail);
})(window);
