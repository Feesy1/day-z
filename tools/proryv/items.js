// Standalone field workshop. Only the player's choices and progression live in this record.
// Enemy ticks, reload state, projectiles and transient canvases never go to local storage.
(function (root) {
  'use strict';
  const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const integer=(n,max=1e9,fallback=0)=>Number.isFinite(n)?cap(Math.floor(n),0,max):fallback;
  const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
  const own=(o,k)=>o&&has(o,k)?o[k]:undefined;
  const names={
    gun:['Оружие','Урон в секунду'],vest:['Бронежилет','Здоровье'],gloves:['Перчатки','Урон выстрела'],
    pack:['Разгрузка','Быстрее перезарядка'],boots:['Ботинки','Защита от урона']
  };
  const guns={
    pistol: {title:'Пистолет',hit:37,space:22,mag:9,reload:68,reach:463,chain:2,lastHit:0.9,role:'Второй в цель +90% · контрвыстрел ×2',audio:'gun_pistol',load:'reload_pistol'},
    ak47:   {title:'АК-47',hit:25,space:7,pause:18,mag:21,reload:82,reach:570,chain:3,lastHit:0.62,role:'Вся очередь в цель · третья пуля +62%',audio:'gun_ak47',load:'reload_rifle'},
    spas12: {title:'SPAS-12',hit:118,space:52,mag:6,reload:93,reach:418,role:'До трёх целей залпом',audio:'gun_spas12',load:'reload_shotgun'},
    uzi:    {title:'УЗИ',hit:14,space:5,mag:30,reload:74,reach:445,role:'Частые попадания',audio:'gun_uzi',load:'reload_smg'},
    deagle: {title:'Дезерт Игл',hit:80,space:32,mag:7,reload:73,reach:518,role:'Сильно бьёт по броне',audio:'gun_deagle',load:'reload_pistol'},
    crossbow:{title:'Арбалет',hit:138,space:52,mag:1,reload:87,reach:648,role:'Болт прошивает ряд',audio:'gun_bow',load:'reload_bow'},
    doublebarrel:{title:'Обрез',hit:109,space:12,mag:2,reload:79,reach:361,close:236,role:'Два ствола · второй в упор +50%',audio:'gun_doublebarrel',load:'reload_break'},
    sniper:{title:'M200',hit:190,space:55,mag:4,reload:109,reach:668,scope:true,role:'Сначала целится в босса и стрелков',audio:'gun_sniper',load:'reload_rifle'},
    minigun:{title:'Миниган',hit:14,space:4,mag:72,reload:135,reach:502,spin:true,role:'Разгон с 7,5 до 15 выстр./с',audio:'gun_minigun',load:'reload_heavy'}
  };
  const rarities=[
    {word:'Обычное',col:'#becbdd',value:1},
    {word:'Редкое',col:'#59dcff',value:1.15},
    {word:'Эпическое',col:'#d6a1ff',value:1.36},
    {word:'Легендарное',col:'#ffbd51',value:1.64}
  ];
  const mods={
    ram:{title:'Отбойник',col:'#ffc156',verb:'Сбивает врагов друг о друга',why:'Убитый выстрелом враг сбивает одного соседа и прерывает его замах. Столкновение не передаётся дальше.',up:l=>'Урон столкновения '+(58+7*l)+'% от урона пули.'},
    pierce:{title:'Пробой',col:'#68e9ff',verb:'Пули пробивают щиты и ряд',why:'Пробивает защиту и ранит ещё одну цель за первой.',up:l=>'Сквозной урон '+(54+l*7)+'%.'},
    fuse:{title:'Детонатор',col:'#ff8855',verb:'Взрыв за 3 заряда',why:'Выстрел, убивший одного или нескольких зомби, даёт один заряд. На третьем взрыв задевает до двух соседей. Если рядом никого нет, заряд сохранится. Подрывник взрывается сам и заряда не даёт.',up:l=>'Сила взрыва '+(63+8*l)+'% от урона пули.'},
    rush:{title:'Разгон',col:'#ffcd65',verb:'Убийства ускоряют стрельбу',why:'Каждое убийство ускоряет стрельбу на 4 с. До пяти зарядов.',up:l=>'За заряд +'+(7+l)+'% к темпу.'},
    echo:{title:'Дуплет',col:'#75ffc1',verb:'Каждый третий выстрел двойной',why:'После каждого третьего выстрела следует бесплатный повтор. Работает и с дробью.',up:l=>'Урон повтора '+(62+8*l)+'%.'},
    arc:{title:'Разряд',col:'#78d6ff',verb:'Молния бьёт по группе',why:'Каждые четыре выстрела разряд перескакивает между тремя врагами и бьёт по броне.',up:l=>'Урон дуги '+(40+6*l)+'% от силы разряда. Тяжёлые пули дают более сильную дугу.'},
    frost:{title:'Иней',col:'#99d4ff',verb:'Попадания замедляют врага',why:'После попадания противник медленнее движется и дольше замахивается. Боссы устойчивее.',up:l=>'Замедление '+(30+4*l)+'%.'},
    drain:{title:'Второе дыхание',col:'#ff89a1',verb:'Убийства лечат Алекса',why:'С каждым поверженным противником возвращается часть максимального здоровья.',up:l=>'Лечение '+(2+l)+'%.'},
    mark:{title:'Метка',col:'#d9a1ff',verb:'Повторные попадания сильнее',why:'Серия по одной цели увеличивает урон до восьми раз подряд. Особенно полезно против босса.',up:l=>'За попадание +'+(5+l)+'% к урону.'}
  };
  const pairs=[
    {a:'ram',b:'fuse',id:'shell',title:'Живой снаряд',text:'При трёх зарядах тело несёт взрывчатку к следующему врагу. Удар тела вдвое слабее, зато взрыв задевает до двух целей.'},
    {a:'echo',b:'frost',id:'shard',title:'Осколки льда',text:'Повторный выстрел разбивает лёд на цели. Осколки ранят и замедляют соседей. Если рядом никого нет, они бьют по самой цели.'},
    {a:'mark',b:'arc',id:'coil',title:'Перегрузка',text:'Когда отмеченный враг остаётся один, вся дуга проходит через него. Урон растёт вместе с меткой.'}
  ];
  // A trophy keeps its effect while equipped. Dismantling releases the
  // next rank permanently, so the player can use it with any gun.
  const native=item=>item?.from==='boss'&&item.slot==='gun'?item.mod||'':'';
  const equipped=(p,k)=>p.active.includes(k)||native(p.guns[p.held])===k;
  function salvage(p,a){
    if(!native(a))return 1;
    const n=rank(p,a.mod);
    return n<5?charges[n]-(p.mods[a.mod]||0):1;
  }
  const pairFor=k=>pairs.find(link=>link.a===k||link.b===k);
  const paired=(p,k)=>{const a=pairFor(k);return a&&equipped(p,a.a)&&equipped(p,a.b)?a:null;};
  const linkWith=k=>{const a=pairFor(k);return a?(a.a===k?a.b:a.a):'';};
  const sockets=p=>p.wave>10?3:2;
  const hitSources=['bullet','echo','ram','fuse','detonator','burst','pierce','arc','shard','counter','drum','precision','pulse','boot','return','breach'];
  const slotKeys=Object.keys(names),traitKeys=Object.keys(mods),gunKeys=Object.keys(guns);
  const charges=[1,3,7,14,24],forgeCosts=[0,12,32,64,115,190,299,460,706,1050,1560,2340];
  const rank=(p,k)=>charges.filter(t=>(p.mods[k]||0)>=t).length;
  function level(p){
    // Cost of the first promotion is 36 XP. Later gaps grow by six.
    return 1+Math.floor((Math.sqrt(1089+12*p.xp)-33)/6);
  }
  const threshold=n=>(n-1)*(33+3*(n-1));
  const shopLevel=p=>forgeCosts.filter(x=>x<=p.parts).length;
  const quality=(smith)=>[
    [86,13,1,0],[74,22,4,0],[63,29,8,0],[56,31,12,1],
    [47,34,17,2],[42,35,20,3],[34,36,25,5],[28,37,28,7],
    [21,38,32,9],[16,38,34,12],[11,35,38,16],[7,32,41,20]
  ][cap(smith-1,0,11)];
  const costs=(item)=>({parts:2+item.rare*2,xp:4+item.rare*3});
  // A gun delivery calibrates the workshop. Its minimum level follows
  // Alex when he switches models. Rarity and properties stay on the gun.
  const tuned=(p,a)=>a?.slot==='gun'&&a.level<p.armory?{...a,level:p.armory}:a;
  function calibrate(p,level){
    p.armory=Math.max(1,p.armory||1,Math.min(100000,level));
    for(const k of Object.keys(p.guns))p.guns[k]=tuned(p,p.guns[k]);
  }
  // Workshop experience is cumulative. Buying a weapon spends only the
  // available parts, never the level already earned by dismantling gear.
  const catalogue=[
    ['pistol',6,1,'Точный второй выстрел','Второй выстрел подряд в ту же цель сильнее на 90%. Контрвыстрел наносит двойной урон.'],
    ['uzi',14,6,'Непрерывный огонь','Выпускает 12 пуль в секунду. Магазина хватает на 2,5 с огня.'],
    ['deagle',19,7,'Пробивает броню','Часть урона проходит сквозь щит. Семь выстрелов до перезарядки.'],
    ['spas12',39,6,'Дробь по группе','Задевает до трёх врагов. Чем ближе враг, тем сильнее залп.'],
    ['ak47',84,9,'Очередь по три','Если все три пули попали в одного врага, последняя наносит на 62% больше урона.'],
    ['crossbow',154,13,'Прострел насквозь','Один болт прошивает до трёх целей. После выстрела Алекс заново натягивает тетиву.'],
    ['doublebarrel',275,16,'Второй ствол · +50% в упор','Вблизи второй выстрел сбивает замах обычного зомби без брони.'],
    ['sniper',560,31,'Снайперская винтовка','Целится в босса и стрелков за толпой. Вблизи бьёт ближайшего.'],
    ['minigun',980,46,'Лента на 72 патрона','После 12 пуль огонь вдвое быстрее. Смена ленты сбрасывает разгон.']
  ].map(([model,price,found,role,about])=>({model,price,found,role,about}));
  const rack=Object.fromEntries(catalogue.map(a=>[a.model,a]));
  const wallet=p=>Math.max(0,p.parts+p.kills-(p.spent||0));
  const pendingGun=(p,id)=>p.queue.find(a=>a.slot==='gun'&&a.model===id);
  // A van leaves two crates in a cleared stretch. Only the unfinished
  // stop is serialized. No extra currency or equipment slots are involved.
  function convoy(wave){
    if(!Number.isSafeInteger(wave)||wave<1||wave%5!==1)return 0;
    const stop=Math.floor((wave-1)/5)%12;
    if(![1,3,4,6,7,9,11].includes(stop))return 0;
    return 9+3*Math.min(9,Math.floor(wave/10));
  }
  function takeCrate(p,side){
    const value=convoy(p.freight);
    if(!value||p.freight+1!==p.wave||side!==1&&side!==-1)return null;
    const wave=p.freight,gun=p.guns[p.held];
    delete p.freight;
    if(side<0&&gun&&gun.level<100000){
      const before=gun.level;
      gun.level++;
      return {wave,side,gun:p.held,before,level:gun.level};
    }
    const parts=Math.min(value,1e9-p.parts);p.parts+=parts;
    return {wave,side:1,parts};
  }
  function stock(p,id){
    const row=own(rack,id);
    if(!row)return;
    const owned=own(p.guns,id),drop=pendingGun(p,id);
    const rare=id==='pistol'?0:shopLevel(p)>=8?2:1;
    const item=owned||tuned(p,drop)||{slot:'gun',model:id,level:Math.max(p.armory,level(p)),rare,mod:''};
    return {...row,item,owned:!!owned,drop,price:owned||drop?0:row.price};
  }
  function nextGun(p){
    const wanted=own(rack,p.target);
    if(wanted&&!p.guns[p.target])return wanted;
    const high=catalogue.reduce((n,a)=>p.guns[a.model]?Math.max(n,a.price):n,0);
    return catalogue.find(a=>!p.guns[a.model]&&a.price>high)||catalogue.find(a=>!p.guns[a.model]);
  }
  function order(p,id){
    const a=stock(p,id);
    if(!a||a.owned||a.drop||wallet(p)<a.price)return;
    const q=make(p,'gun',id,a.item.rare,'',a.item.level);
    p.spent=(p.spent||0)+a.price;p.guns[id]=q;p.held=id;
    if(p.target===id)p.target='';
    return {action:'buy',item:q,paid:a.price};
  }
  const gear=(p,k)=>k==='gun'?p.guns[p.held]:p.wear[k]||null;
  const title=item=>item?(item.slot==='gun'?guns[item.model].title:names[item.slot][0]):'Пусто';
  const sustained=g=>g.chain?1+g.lastHit/g.chain:1;
  function interval(g,round){
    if(g.spin)return g.space+Math.max(0,4-Math.floor((round-1)/3));
    return g.pause&&round%3===0?g.pause:g.space;
  }
  const fireAvg=(id)=>{
    const g=guns[id];
    let ticks=0;
    for(let i=1;i<g.mag;i++)ticks+=interval(g,i);
    return g.mag*60/(ticks+g.reload);
  };
  function score(a){
    if(!a)return 0;
    const k=a.level-1,r=a.rare,power=rarities[r].value;
    switch(a.slot){
      case 'gun':return Math.round(fireAvg(a.model)*guns[a.model].hit*sustained(guns[a.model])*power*(1+.035*k));
      case 'gloves':return Math.round((9+1.25*k)*power);
      case 'vest':return Math.round((24+4.8*k)*power);
      case 'pack':return Math.round((12+1.85*k)*power);
      case 'boots':return Math.round((7+17*k/(22+k))*power);
    }
    return 0;
  }
  const unit=item=>['gloves','pack','boots'].includes(item.slot)?'%':'';
  const stat=item=>score(item)+unit(item);
  function config(p){
    const piece=gear(p,'gun'),g=guns[p.held],lv=level(p);
    const strength=rarities[piece.rare].value*(1+.035*(piece.level-1));
    const scale=(1+score(gear(p,'gloves'))/100)*(1+.018*(lv-1));
    const hit=g.hit*scale*strength;
    const armor=score(gear(p,'boots'));
    const reload=Math.max(16,Math.round(g.reload/(1+score(gear(p,'pack'))/100)));
    // The animation between two shots keeps running during a reload. Fast
    // packs can finish earlier than a single-shot bow can fire again.
    const cycle=Math.max(reload,g.pause&&g.mag%3===0?g.pause:g.space);
    const traits={};for(const k of p.active)if(k)traits[k]=rank(p,k);
    const star=native(piece);
    if(star)traits[star]=(traits[star]?traits[star]+1:Math.max(1,rank(p,star)))+(piece.perfect?1:0);
    return {gun:p.held,def:g,hit,reload,cycle,traits,scale,base:Math.round((58+1.15*lv)*scale*strength),
      max:120+3*(lv-1)+Math.max(0,lv-20)*3+score(gear(p,'vest')),armor,
      rate:Math.round(g.mag*60*hit*sustained(g)/((g.mag*60/fireAvg(p.held))-g.reload+cycle))};
  }
  // A set only references owned models and learned perks. The inventory,
  // ranks, worn armour and workshop levels remain single sources of truth.
  function validSet(p,o){
    return !!(p.wave>5&&o&&(o.role==='boss'||o.role==='road')&&gunKeys.includes(o.held)&&has(p.guns,o.held)&&
      Array.isArray(o.active)&&o.active.length<=sockets(p)&&new Set(o.active).size===o.active.length&&
      o.active.every(k=>traitKeys.includes(k)&&rank(p,k)));
  }
  function copySet(p,role){return {role,held:p.held,active:p.active.slice()};}
  function setRole(p){return p.other?p.other.role==='boss'?'road':'boss':p.forSet||'';}
  function recipient(p,k){
    return p.other&&p.blocked&&k&&counterFor(p)===k?'boss':setRole(p);
  }
  function loadSlots(p,role){return p.other&&p.other.role===role?p.other.active:p.active;}
  function outfit(p,role){
    const o=p.other;
    return o&&o.role===role?{...p,held:o.held,active:o.active.slice(),other:null,forSet:role}:p;
  }
  function deploy(p,role){
    const next=p.other;
    if(!next||next.role!==role)return false;
    if(!validSet(p,next)){p.other=null;return false;}
    p.other=copySet(p,role==='boss'?'road':'boss');
    p.held=next.held;p.active=next.active;
    return true;
  }
  function destination(p,a){
    return a.slot==='gun'&&p.other?.held===a.model&&a.model!==p.held?p.other.role:'';
  }
  function forecast(p,a){
    // A replacement may release the previous donor and auto-salvage
    // hidden copies. Count both before promising a damage or HP change.
    if(p.queue.length&&p.queue.some(x=>x.id===a.id)&&useful(p,a)){
      const clone={...p,other:p.other?copySet(p.other,p.other.role):null,guns:{...p.guns},wear:{...p.wear},active:p.active.slice(),
        mods:{...p.mods},queue:p.queue.map(x=>x.id===a.id?{...x}:x)};
      take(clone,a.id,'equip');
      const to=destination(p,a);
      return {cfg:config(clone),xp:clone.xp,...(to?{other:config(outfit(clone,to))}:{})};
    }
    a=tuned(p,a);
    const old=same(p,a);
    const xp=p.xp+(old?costs(old).xp:0);
    const trial=a.slot==='gun'?{...p,xp,held:a.model,guns:{...p.guns,[a.model]:a}}:{...p,xp,wear:{...p.wear,[a.slot]:a}};
    const to=destination(p,a);
    if(to)return {cfg:config({...trial,held:p.held}),xp,other:config(outfit(trial,to))};
    return {cfg:config(trial),xp};
  }
  const preview=(p,a)=>forecast(p,a).cfg;
  function random(p){
    p.seed=(Math.imul(p.seed,1664525)+1013904223)>>>0;
    return p.seed/4294967296;
  }
  function make(p,slot='gun',model='pistol',rare=0,mod='',lv=level(p)){
    return {id:++p.id,slot,model:slot==='gun'?model:'',rare,mod,level:Math.max(1,slot==='gun'?p.armory:1,Math.floor(lv))};
  }
  function create(seed=325) {
    const p={format:1,medals:[],assist:true,hold:0,cacheKills:0,beaconWave:0,boosts:0,armory:1,radioSeed:seed>>>0,relayed:0,wave:1,kills:0,bosses:0,report:null,previous:null,xp:0,parts:0,spent:0,target:'',seed:seed>>>0,id:0,draws:0,misses:0,
      held:'pistol',guns:{},wear:{},mods:{},active:[],other:null,queue:[],offline:0,last:0,
      blocked:0,best:0,losses:0,attempts:0,allFalls:0,record:0,auto:true,sweeps:0,clue:0,opened:0,stashed:0};
    p.guns.pistol=make(p);
    return p;
  }
  function battleNote(o){
    if(!o||!integer(o.wave)||o.wave%5!==0||!gunKeys.includes(o.gun)||!Array.isArray(o.mods))return null;
    const n={wave:integer(o.wave,1e6),gun:o.gun,mods:o.mods.filter(k=>traitKeys.includes(k)).slice(0,3),
      reason:['clear','time','health'].includes(o.reason)?o.reason:'health'};
    for(const k of ['time','hp','shield','evades','wounds','left','best','damage'])n[k]=integer(o[k]);
    if(integer(o.leech))n.leech=integer(o.leech);
    if(o.perfect===true&&n.reason==='clear'&&!n.wounds)n.perfect=true;
    if(traitKeys.includes(o.bound))n.bound=o.bound;
    if(o.bonus===true&&n.bound)n.bonus=true;
    if(o.hits&&typeof o.hits==='object'){
      n.hits={};
      for(const k of hitSources)if(integer(o.hits[k]))n.hits[k]=integer(o.hits[k]);
    }
    n.damage=Math.min(100,n.damage);n.best=Math.min(100,n.best);n.left=Math.min(100,n.left);
    return n;
  }
  // Three cleared waves switch on the repeater in each district. The record
  // advances on a first clear only, so neither retries nor sweeps print calls.
  const calls=p=>Math.max(0,Math.floor((Math.min(p.record,p.wave-1)+2)/5));
  function normalize(raw){
    if(!raw||typeof raw!=='object'||raw.format!==1)return null;
    const p=create(integer(raw.seed,4294967295,325));
    for(const k of ['kills','bosses','xp','parts','draws','misses','offline','losses','attempts','allFalls','record','sweeps','clue','opened','stashed']){
      p[k]=integer(raw[k]);
    }
    p.spent=integer(raw.spent,p.kills+p.parts);
    p.target=has(rack,raw.target)?raw.target:'';
    p.report=battleNote(raw.report);p.previous=battleNote(raw.previous);
    p.id=Math.max(1,integer(raw.id,1e12));
    p.last=integer(raw.last,9e15);p.wave=cap(integer(raw.wave),1,1000000);
    if(raw.freight===p.wave-1&&raw.freight===p.record&&convoy(raw.freight))p.freight=raw.freight;
    if(Array.isArray(raw.medals)){
      const horizon=Math.min(12,Math.floor(Math.min(p.record,p.wave-1)/5));
      p.medals=[...new Set(raw.medals.slice(0,12).filter(n=>Number.isInteger(n)&&n>=0&&n<horizon))];
    }
    const lastBeacon=integer(raw.beaconWave);
    if(lastBeacon<=p.wave&&lastBeacon%5===2){
      p.beaconWave=lastBeacon;
      p.boosts=integer(raw.boosts,Math.min(3,Math.floor((lastBeacon+3)/5)));
    }
    p.radioSeed=integer(raw.radioSeed,4294967295,p.seed);
    // Existing players can try the receiver straight away without having to
    // unpack dozens of historical awards from a long run.
    p.relayed=integer(raw.relayed,calls(p),Math.max(0,calls(p)-1));
    p.auto=raw.auto!==false;
    p.assist=typeof raw.assist==='boolean'?raw.assist:p.auto;
    p.offline=integer(raw.offline,12);
    p.blocked=p.wave%5===0&&raw.blocked===p.wave?p.wave:0;
    p.hold=p.blocked&&raw.hold===p.wave?p.wave:0;
    if(p.wave%5===0&&(p.losses||p.blocked))p.cacheKills=integer(raw.cacheKills,7);
    p.best=integer(raw.best,99);
    function parse(a){
      if(!a||!slotKeys.includes(a.slot)||!integer(a.id,1e12))return;
      if(a.slot==='gun'&&!gunKeys.includes(a.model))return;
      const id=integer(a.id,1e12);p.id=Math.max(p.id,id);
      return {id,slot:a.slot,level:Math.max(1,integer(a.level,100000)),rare:integer(a.rare,3),
        ...(a.perfect===true&&a.from==='boss'&&a.slot==='gun'&&a.rare===3&&traitKeys.includes(a.mod)?{perfect:true}:{}),
        model:a.slot==='gun'?a.model:'',mod:traitKeys.includes(a.mod)?a.mod:'',...(a.counter&&p.wave%5===0?{counter:1}:{}),...(['cache','counter','boss','reserve','courier'].includes(a.from)?{from:a.from}:{})};
    }
    const basic=p.guns.pistol;p.guns={};
    for(const k of gunKeys){
      const a=parse(own(raw.guns,k));if(a&&a.slot==='gun'&&a.model===k)p.guns[k]=a;
    }
    if(!Object.keys(p.guns).length)p.guns.pistol=basic;
    p.held=has(p.guns,raw.held)?raw.held:Object.keys(p.guns)[0];
    // Pre-workshop saves keep an existing level lead from earlier drops.
    const lead=Math.max(...Object.values(p.guns).map(a=>a.level),1);
    calibrate(p,integer(raw.armory,100000,p.relayed>0&&lead>level(p)+2?lead:1));
    for(const k of slotKeys.slice(1)){
      const a=parse(own(raw.wear,k));if(a&&a.slot===k)p.wear[k]=a;
    }
    for(const k of traitKeys){const n=integer(own(raw.mods,k));if(n)p.mods[k]=n;}
    if(p.guns[p.target])p.target='';
    if(Array.isArray(raw.active))p.active=[...new Set(raw.active.filter(k=>has(p.mods,k)))].slice(0,sockets(p));
    if(validSet(p,raw.other))p.other=copySet(raw.other,raw.other.role);
    if(Array.isArray(raw.queue)){
      const ids=new Set([...Object.values(p.guns),...Object.values(p.wear)].map(a=>a.id));
      for(const row of raw.queue.slice(0,8)){
        const a=parse(row);
        if(!a||ids.has(a.id))continue;
        ids.add(a.id);p.queue.push(a);
      }
    }
    return p;
  }
  // Extraction has the same recipient and slot rules in a preview and a
  // real choice. This view must not allocate items or mutate either build.
  function transfer(p,a){
    const k=a.mod;
    if(!k)return null;
    const role=(a.counter||a.from==='courier'&&k===counterFor(p)&&p.wave%5===0)&&p.other?'boss':recipient(p,k);
    const slots=loadSlots(p,role),before=rank(p,k),amount=(p.mods[k]||0)+salvage(p,a);
    const after=charges.filter(t=>amount>=t).length;
    const active=slots.includes(k);
    const free=slots.length<sockets(p);
    const added=!active&&canInsert(p,k,slots);
    return {role,active,added,free,before,after,amount};
  }
  const canInsert=(p,k,slots)=>k!=='fuse'&&slots.length<sockets(p)&&!slots.includes(k);
  function collect(p,a,install=true,role=''){
    if(!a)return null;
    const value=costs(a),k=a.mod;
    const before=rank(p,k),prev=shopLevel(p),lv=level(p);
    p.xp+=value.xp;p.parts+=value.parts;
    let added=false;
    role=role||recipient(p,k);
    if(k){
      p.mods[k]=(p.mods[k]||0)+salvage(p,a);
      const slots=loadSlots(p,role);
      if(install&&canInsert(p,k,slots)){slots.push(k);added=true;}
    }
    return {...value,mod:k,before,after:rank(p,k),added,...(role&&k?{role}:{}),forge:shopLevel(p)>prev,level:level(p)>lv};
  }
  function same(p,a){return a.slot==='gun'?p.guns[a.model]:p.wear[a.slot];}
  function useful(p,a){
    const was=same(p,a);return !was||score(tuned(p,a))>score(was)||
      !!(native(a)&&(native(a)!==native(was)||a.perfect&&!was.perfect)&&score(tuned(p,a))>=score(was)*.93);
  }
  // Match the recommendation to what is approaching. The target range
  // is fixed (six seconds including reloads). No prediction of player input.
  function test(p,cfg,scene=root.DayForge.range(p)){
    return Math.round(root.DayForge.drill(cfg,scene.width,scene.plate,6,scene.field)/6);
  }
  function comparison(p,current,after,context){
    if(!root.DayForge.drill||p.wave<=10)return null;
    const scene=context||root.DayForge.range(p);
    if(scene.width===3&&after.rate<current.rate*.90)return null;
    return {scene,before:test(p,current,scene),after:test(p,after,scene)};
  }
  // A shotgun can trail the upgraded rifle in single-target DPS and still
  // win against a full row. Show that difference on the first trophy.
  function firstScatter(p,a){
    return !!(p.wave>=6&&p.wave<=9&&!p.other&&!p.forSet&&p.held!=='spas12'&&
      a?.from==='boss'&&a.model==='spas12'&&native(a)==='rush');
  }
  function focus(p,a,current,after,group=comparison(p,current,after)){
    if(firstScatter(p,a)&&root.DayForge.drill){
      const scene={width:3,plate:0,name:'В ряд'};
      return {scene,before:test(p,current,scene),after:test(p,after,scene)};
    }
    if(setRole(p)||a.from!=='boss'||group?.scene?.width!==3||p.wave<=10||
       group.after>group.before*1.045||group.after<=group.before*.36)return group;
    // The first pack after a trophy is usually a column of three. A shot
    // through all three dummies understates the value of a focused weapon.
    // Highlight a clear advantage against the next boss when it exists.
    const wave=5*Math.ceil(p.wave/5),scene=root.DayForge.range({...p,wave});
    const before=test(p,current,scene),next=test(p,after,scene);
    if(next<=before*1.20)return group;
    return {scene:{...scene,name:'Босс '+wave},before,after:next,group};
  }
  function advice(p,a,current=config(p),after=preview(p,a),table){
    if(!useful(p,a))return 'extract';
    const to=destination(p,a);
    if(to){
      const other=outfit(p,to);
      return advice(other,a,config(other),forecast(p,a).other,table);
    }
    // An unlearned counter can stay on a trophy. A field donor must be
    // dismantled to transfer its effect to the active build.
    const mod=a.mod,link=linkWith(mod);
    if(mod&&!native(a)&&!p.mods[mod]&&(a.counter||link&&equipped(p,link)||mod===counterFor(trophy(p.wave))))return 'extract';
    if(a.slot==='gun'){
      const was=same(p,a);
      // A marginal base increase can cost a trophy's extra rank. Include
      // the equipped property even if the model and its name are unchanged.
      if(native(a)&&native(was)===native(a)&&!!a.perfect!==!!was?.perfect&&a.model===p.held){
        if(a.perfect&&!was.perfect&&after.rate>=current.rate)return 'equip';
        const scene=root.DayForge.range?.(p);
        if(scene&&root.DayForge.drill){
          const before=test(p,current,scene),next=test(p,after,scene);
          if(next!==before)return next>before?'equip':'extract';
        }
      }
      // Keep a first high-grade weapon instead of automatically treating
      // lower group damage as a reason to take it apart.
      const collectNew=!was&&!a.counter&&!p.blocked&&p.wave>10&&
        (p.target===a.model||native(a)||a.rare>=2&&rack[a.model].price>=84);
      const alternate=collectNew?'storeGun':'extract';
      const rangeTest=focus(p,a,current,after,table);
      if(rangeTest&&(a.model!==p.held||native(a)!==native(p.guns[p.held]))){
        return rangeTest.after>rangeTest.before*1.045?'equip':alternate;
      }
      if(after.rate<=current.rate)return alternate;
    }
    if(a.slot==='pack'&&after.cycle===current.cycle&&mod&&!p.mods[mod])return 'extract';
    return 'equip';
  }
  function shouldKeep(p,a){
    return a.from==='boss'||useful(p,a)||a.counter||a.mod&&rank(p,a.mod)===0;
  }
  // A bag can sit open while the player is steering. Recheck field
  // duplicates only after a choice. The current card, prizes and items
  // saved for a rematch remain untouched until the player acts on them.
  function recycle(p,keepFirst=true){
    if(!p.auto)return;
    let n=0,xp=0,parts=0;
    for(let i=p.queue.length-1;i>=(keepFirst?1:0);i--){
      const a=p.queue[i];
      if(a.from||a.counter||shouldKeep(p,a))continue;
      p.queue.splice(i,1);
      const r=collect(p,a,false);
      n++;xp+=r.xp;parts+=r.parts;p.stashed++;
    }
    if(n)return {n,xp,parts};
  }
  function take(p,id,action){
    const index=p.queue.findIndex(a=>a.id===id);
    if(index<0||!['equip','extract','storeGun'].includes(action))return;
    const a=tuned(p,p.queue[index]),old=same(p,a);
    if(action==='storeGun'){
      if(a.slot!=='gun'||old)return;
      p.queue.splice(index,1);
      delete a.counter;
      p.guns[a.model]=a;
      if(p.target===a.model)p.target='';
      return {action,item:a};
    }
    const role=destination(p,a);
    if(action==='equip'&&!useful(p,a))return;
    p.queue.splice(index,1);
    let reward;
    if(action==='equip'){
      delete a.counter;
      if(a.slot==='gun'){p.guns[a.model]=a;if(!role)p.held=a.model;if(p.target===a.model)p.target='';}
      else p.wear[a.slot]=a;
      reward=collect(p,old,true,role||setRole(p));
    }else reward=collect(p,a,true,transfer(p,a)?.role||'');
    const recycled=recycle(p,index!==0);
    return {action,item:a,old,reward,...(action==='equip'&&role?{role}:{}),...(recycled?{recycled}:{})};
  }
  function dismantle(p,id){
    // Recover a property from a previously equipped donor. The active gun is never removed.
    if(!has(p.guns,id)||p.held===id)return;
    const a=p.guns[id];
    const role=p.other?.held===id?p.other.role:'';
    if(role)p.other.held=p.held;
    delete p.guns[id];
    return {action:'extract',item:a,reward:collect(p,a,true,role)};
  }
  function removeGear(p,k){
    if(k==='gun'||!slotKeys.includes(k)||!p.wear[k])return;
    const a=p.wear[k];delete p.wear[k];
    return {action:'extract',item:a,reward:collect(p,a)};
  }
  function install(p,k,index,role=''){
    if(role&&p.other?.role===role)p={...p,active:p.other.active};
    if(!traitKeys.includes(k)||!rank(p,k)||!Number.isInteger(index)||index<0||index>=sockets(p))return false;
    const old=p.active.indexOf(k);
    if(old===index){p.active.splice(index,1);return true;}
    if(old>=0){
      if(index<p.active.length)[p.active[old],p.active[index]]=[p.active[index],p.active[old]];
      else {p.active.splice(old,1);p.active.push(k);}
    }else p.active[Math.min(p.active.length,index)]=k;
    return true;
  }
  function switchGun(p,id){
    if(!has(p.guns,id)||id===p.held)return false;
    p.held=id;
    return true;
  }
  function roll(p){
    let r=100*random(p),qualityId=0;
    for(const v of quality(shopLevel(p))){
      if(r<v)break;
      qualityId++;r-=v;
    }
    qualityId=Math.min(3,qualityId);
    if(p.misses>=4)qualityId=Math.max(qualityId,1);
    p.misses=qualityId?0:p.misses+1;
    return qualityId;
  }
  const counterFor=p=>{
    const seq=['pierce','frost','mark','frost','arc','frost','pierce','mark','echo','echo','mark','pierce'];
    return seq[(Math.floor(p.wave/5)+11)%seq.length];
  };
  // Compare the guns already in the bag against this boss, including the
  // current shield and each gun's innate effect. No clicks, XP or rolls.
  // A full bag can hide a significantly stronger gun behind several
  // weaker pieces. Show the real preview for moving that card to the front.
  // Never spend parts, dismantle a card, change a set or start a rematch.
  function rematchFind(p,spare=null){
    if(!p.blocked||p.sweeps<2||p.hold===p.wave||!root.DayForge.drill)return null;
    const set=outfit(p,'boss'),now=config(set),scene=root.DayForge.range(set);
    let best=null,base=0;
    for(const entry of p.queue){
      if(entry.slot!=='gun')continue;
      const a=tuned(p,entry),role=destination(p,a);
      // A new gun on the road must not be suggested for a different boss kit.
      if(p.other&&role!=='boss'||!useful(p,a))continue;
      const moved=p.queue[0].id===a.id?p:{...p,queue:[entry,...p.queue.filter(b=>b!==entry)]};
      const forecasted=forecast(moved,a),cfg=forecasted.other||forecasted.cfg;
      if(!base)base=test(set,now,scene);
      const after=test(set,cfg,scene);
      if(after<base*1.25||after<=(spare?.after||0)||after<=(best?.after||0))continue;
      if(advice(set,a,now,cfg,{before:base,after,scene})!=='equip')continue;
      best={id:a.id,gun:a.model,level:a.level,before:base,after,scene};
    }
    return best;
  }
  function rematch(p){
    p=outfit(p,'boss');
    if(!p.blocked||p.losses<2||!root.DayForge.drill)return null;
    const scene=root.DayForge.range(p),before=test(p,config(p),scene);
    let next=null;
    for(const gun of gunKeys){
      if(gun===p.held||!p.guns[gun])continue;
      const after=test(p,config({...p,held:gun}),scene);
      if(after>before*1.08&&after>(next?.after||0))next={gun,before,after,scene};
    }
    return next;
  }
  function cachePlan(p){
    p=outfit(p,'boss');
    // A gun for the rematch, a weak equipment slot and a different weapon are separate reasons to linger.
    const seq=p.sweeps,cycle=Math.floor(seq/3),needed=counterFor(p);
    if(seq%3===0)return {slot:'gun',model:p.held,mod:needed,focus:true};
    if(seq%3===1){
      let slot='vest',weakest=Infinity;
      for(const k of ['vest','gloves','boots','pack']){
        const all=[p.wear[k],...p.queue.filter(a=>a.slot===k)].filter(Boolean);
        const strength=all.reduce((high,a)=>Math.max(high,a.level+2.7*a.rare),0);
        if(strength<weakest){slot=k;weakest=strength;}
      }
      return {slot,model:'',mod:''};
    }
    const weapons=['ak47','spas12','uzi','deagle','crossbow','pistol'].filter(k=>k!==p.held);
    let model=weapons[(cycle+Math.max(0,Math.floor(p.wave/5)-1))%weapons.length];
    const synergy=p.active.map(linkWith).find(k=>k&&!p.mods[k]&&!p.queue.some(a=>a.mod===k));
    const pool=traitKeys.slice(0,Math.min(9,4+Math.floor(p.wave/2)));
    const perk=synergy||pool[(cycle+2)%pool.length];
    if(p.losses>=3&&p.report?.wave===p.wave&&root.DayForge.drill){
      // A third failed approach earns a targeted sidegrade. Prefer a gun
      // whose next issue beats what is in hand against this very shield.
      const scene=root.DayForge.range(p);
      let best=test(p,config(p),scene)*1.045;
      for(const id of weapons){
        const old=p.guns[id],lv=recoveryLevel(p,old);
        const item={slot:'gun',model:id,mod:perk,level:lv,rare:Math.max(old?.rare||0,2)};
        if(!useful(p,item))continue;
        const value=test(p,config({...p,held:id,guns:{...p.guns,[id]:item}}),scene);
        if(value>best){best=value;model=id;}
      }
      return {slot:'gun',model,mod:perk,rescue:true};
    }
    return {slot:'gun',model,mod:perk};
  }
  function recoveryLevel(p,old){
    const floor=Math.max(level(p),p.armory);
    return Math.min(floor+8,Math.max(floor+2,(old?.level||0)+1));
  }
  function cacheDrop(p){
    const plan=cachePlan(p),lv=level(p);
    const old=plan.slot==='gun'?p.guns[plan.model]:p.wear[plan.slot];
    const shift=plan.focus?(p.losses>2?3:1):1;
    const floor=plan.focus?Math.min(3,1+Math.floor(p.losses/2)):1;
    const grade=Math.max(old?.rare||0,floor,plan.rescue?2:0,roll(p));
    // The ceiling rises with losses, never simply by looping an easy sweep.
    const ceiling=plan.focus?Math.max(lv+11,p.armory+10)+2*Math.max(0,p.losses-2):lv+11;
    const target=Math.min(ceiling,Math.max((old?.level||0)+shift,lv+(plan.focus?Math.min(8,p.losses+1):1)));
    p.sweeps++;
    return make(p,plan.slot,plan.model,grade,plan.mod,plan.rescue?recoveryLevel(p,old):target);
  }
  const trophyModels=['spas12','uzi','deagle','crossbow','ak47','pistol','doublebarrel','sniper','minigun'];
  // Every district promises a named weapon. The next circuit moves each
  // district to the next model, while previously earned prizes stay intact.
  const trophyStops=[0,1,2,3,6,4,7,5,0,8,2,4];
  function trophy(wave){
    const n=Math.max(0,Math.ceil(wave/5)-1);
    const model=trophyModels[(trophyStops[n%12]+Math.floor(n/12))%trophyModels.length];
    const mod=['rush','echo','arc','mark','ram','pierce','frost','drain','fuse'][n%9];
    return {wave:(n+1)*5,slot:'gun',model,mod,rare:n%3===2||n>=12&&n%3===0?3:2};
  }
  function prizeFor(wave,id){
    if(!gunKeys.includes(id))return null;
    // A shifted circuit can repeat a late prize before an early one.
    for(let i=0;i<24;i++){
      const a=trophy(wave+5*i);
      if(a.model===id)return a;
    }
    return null;
  }
  // UI and generator read the same early rewards. Looking up an item must never
  // advance the drop sequence or consume a roll.
  const trail=[
    ['gloves','',1],['gun','pistol',0,'ram',1],
    ['vest','',1],['gun','pistol',1],
    ['boots','',0,'fuse',1],['pack','',0],['boots','',1],
    ['gun','pistol',0,'pierce',1],['gloves','',1,'rush'],
    ['gun','pistol',0,'frost',1],['pack','',1,'echo']
  ];
  // A known reward can be shown without drawing it, rolling a rarity or
  // changing a player's position in the field sequence.
  function upcoming(p){
    const row=trail[p.draws];
    if(!row)return null;
    const [slot,model,rare,mod='']=row;
    return {slot,model,rare,mod};
  }
  function source(p,k){
    if(!traitKeys.includes(k))return null;
    const queued=p.queue.find(a=>a.mod===k&&a.counter)||p.queue.find(a=>a.mod===k);
    if(queued)return {where:'queue',item:queued};
    const owned=Object.values(p.guns).find(a=>a.mod===k&&a.model!==p.held)||
      Object.values(p.wear).find(a=>a.mod===k)||(p.guns[p.held]?.mod===k?p.guns[p.held]:null);
    if(owned)return {where:'worn',item:owned};
    if(p.blocked===p.wave&&counterFor(p)===k)return {where:'cache',count:1+(3-p.sweeps%3)%3};
    const index=trail.findIndex((a,i)=>i>=p.draws&&a[3]===k);
    if(index>=0)return {where:'early',slot:trail[index][0],model:trail[index][1],count:index-p.draws+1};
    for(let i=0;i<9;i++){
      const a=trophy(p.wave+5*i);
      if(a.mod===k)return {where:'boss',item:a};
    }
    return null;
  }
  // A reclaimed case contains an upgrade for Alex's least equipped slot.
  // Keep the normal drop sequence and the rarity guarantee intact.
  function intercept(p){
    const lv=level(p)+1,rare=shopLevel(p)>=7?3:2;
    let slot='vest',weakest=Infinity;
    for(const k of ['vest','gloves','pack','boots']){
      const inBag=p.queue.filter(a=>a.slot===k);
      const old=Math.max(score(p.wear[k]),...inBag.map(score));
      const ratio=old/score({slot:k,level:lv,rare});
      if(ratio<weakest){slot=k;weakest=ratio;}
    }
    const counter=counterFor(p),targets=outfit(p,'boss').active;
    const mod=[counter,...targets.map(linkWith),...targets,...traitKeys].find(k=>k&&rank(p,k)<5)||'';
    const a=make(p,slot,'',rare,mod,lv);
    if(mod===counter)a.counter=1;
    return a;
  }
  function generate(p,kind='field'){
    const lv=level(p);
    if(kind==='counter'){
      const id=p.held==='pistol'?'uzi':'pistol';
      return {...make(p,'gun',id,0,counterFor(p),Math.max(1,lv-2)),counter:1};
    }
    if(kind==='cache')return cacheDrop(p);
    if(kind==='courier')return intercept(p);
    if(kind==='boss'){
      // Victory has advanced the saved wave before awarding the trophy.
      const reward=trophy(p.wave-1);
      // A named trophy can also be the player's current model. A higher
      // level earned on that model must survive the change of its built-in perk.
      const levelFloor=Math.max(p.guns[reward.model]?.level||1,Math.max(lv,p.armory)+2);
      return make(p,'gun',reward.model,Math.max(reward.rare,roll(p)),reward.mod,Math.min(100000,levelFloor));
    }
    // A small teaching sequence, then a seeded stream independent of the combat RNG.
    if(kind==='field'){
      const guaranteed=trail[p.draws++];
      if(guaranteed)return make(p,...guaranteed);
    }
    const pick=list=>list[Math.floor(random(p)*list.length)];
    const rare=roll(p);
    const slot=random(p)<.44?'gun':pick(slotKeys.slice(1));
    const model=slot==='gun'?pick(gunKeys.filter(k=>has(p.guns,k)||p.wave>=rack[k].found)):'';
    const pool=traitKeys.slice(0,Math.min(traitKeys.length,4+Math.floor(p.wave/2)));
    const perk=slot==='gun'||random(p)<.17+.12*rare?pick(pool):'';
    const base=slot==='gun'?Math.max(p.armory,lv):lv;
    const spread=slot==='gun'?1+Math.min(4,Math.floor(base/21)):1;
    return make(p,slot,model,rare,perk,base+(random(p)<.18?spread:random(p)<.34?-1:0));
  }
  // A full bag already displaces one item. During a sweep only, put
  // otherwise discarded body gear into an empty slot. Never replace
  // worn gear, touch the active gun or silently remove an installed mod.
  function displaced(p,a){
    const help=p.assist&&p.blocked&&!a.counter&&a.from!=='boss';
    if(help&&!a.mod&&a.slot!=='gun'&&!p.wear[a.slot]){
      p.wear[a.slot]=a;
      return {worn:a.slot,xp:0,parts:0};
    }
    p.stashed++;
    return collect(p,a,!!(help&&a.mod&&!rank(p,a.mod)));
  }
  function offer(p,a,front=false){
    p.opened++;
    let recovered=null;
    const skip=()=>{p.stashed++;return {id:a.id,item:a,skip:true,auto:collect(p,a,false)};};
    if(!front&&p.auto&&!shouldKeep(p,a))return skip();
    if(a.from==='cache'){
      // Cash in extra copies without flooding the belt when the player walks away.
      const copy=p.queue.findIndex(b=>b.from==='cache'&&b.slot===a.slot&&b.model===a.model);
      if(copy>=0){
        if(score(tuned(p,p.queue[copy]))>=score(tuned(p,a)))return skip();
        recovered=displaced(p,p.queue.splice(copy,1)[0]);
      }
    }
    if(p.queue.length>=8){
      if(!front&&!shouldKeep(p,a))return skip();
      let victim=-1,lowest=Infinity;
      for(let i=1;i<p.queue.length;i++){
        const b=p.queue[i];
        const unique=b.slot!=='gun'&&!p.queue.some(x=>x!==b&&x.slot===b.slot);
        const replaces=a.slot===b.slot&&a.model===b.model&&score(tuned(p,a))>=score(tuned(p,b));
        const weight=(b.counter?250:0)+(b.from==='boss'?85:0)+(b.from==='cache'?43:b.from==='courier'?55:0)+(unique?68:0)-(replaces?82:0)+
          (b.mod&&!rank(p,b.mod)?33:0)+(useful(p,b)?12:0)+b.rare*7;
        if(weight<lowest){lowest=weight;victim=i;}
      }
      if(victim<0)return skip();
      recovered=displaced(p,p.queue.splice(victim,1)[0]);
    }
    if(front){
      const offset=a.from==='cache'&&p.queue[0]?.counter&&!rank(p,p.queue[0].mod)?1:0;
      p.queue.splice(offset,0,a);
    }else p.queue.push(a);
    return {id:a.id,item:a,skip:false,auto:recovered};
  }
  function award(p,kind='field',perfect=false){
    const a=generate(p,kind);
    if(kind==='boss'&&perfect){
      // Upgrade the same roll. Keep the RNG sequence and the workshop floor.
      a.rare=3;a.perfect=true;
    }
    if(kind!=='field')a.from=kind;
    return offer(p,a,kind==='counter'||kind==='boss'||kind==='cache'||kind==='courier');
  }
  function tidy(p){
    let n=0,xp=0,parts=0;
    for(let i=p.queue.length-1;i>=0;i--){
      const a=p.queue[i];
      if(!shouldKeep(p,a)){
        p.queue.splice(i,1);const r=collect(p,a,false);
        n++;xp+=r.xp;parts+=r.parts;p.stashed++;
      }
    }
    return {n,xp,parts};
  }
  function away(p,now){
    const dt=p.last?cap(Math.floor((now-p.last)/1000),0,4*3600):0;
    p.last=now;
    if(!p.kills||dt<120)return;
    const parts=Math.floor(dt/120),cases=Math.min(12-p.offline,Math.floor(dt/720));
    p.parts+=parts;p.offline+=cases;
    return {dt,parts,cases};
  }
  function unseal(p){
    if(p.offline<=0||p.queue.length>=8)return;
    p.offline--;return award(p,'reserve');
  }
  root.DayForge={convoy,takeCrate,interval,catalogue,rack,wallet,stock,nextGun,order,transfer,setRole,recipient,loadSlots,validSet,copySet,outfit,deploy,destination,focus,forecast,comparison,test,native,equipped,salvage,hitSources,pairs,pairFor,paired,linkWith,names,guns,rarities,mods,gunKeys,traitKeys,slotKeys,charges,sockets,rank,
    forgeCosts,level,shopLevel,threshold,quality,costs,gear,title,stat,score,unit,config,preview,removeGear,
    create,make,normalize,tuned,calibrate,calls,take,install,switchGun,dismantle,advice,useful,shouldKeep,same,offer,award,tidy,away,unseal,counterFor,cachePlan,rematch,rematchFind,trophy,prizeFor,source,upcoming};
})(typeof window==='undefined'?module.exports:window);
