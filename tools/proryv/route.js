// The road is continuous. Each five-wave block is a physical district, not a menu level.
(function(root){
  'use strict';
  function enemy(id,title,form,hp,pace,range,wind,hit,height,armor=0){
    return {id,title,form,hp,pace,range,wind,hit,height,armor,stride:form==='dash'?152:form==='dog'?138:form==='slam'?108:128};
  }
  const specs=[
    enemy('worker1','Электрик','walk',93,88,121,52,10,153),
    enemy('worker0','Докер','walk',122,75,118,55,12,151),
    enemy('worker2','Слесарь','walk',114,93,119,51,11,154),
    enemy('worker3','Смена','walk',103,104,121,49,10,151),
    enemy('worker4','Рабочий','walk',133,85,124,54,13,157),
    enemy('runner','Бегун','dash',72,213,147,36,9,147),
    enemy('hound_z','Гончая','dog',62,247,143,35,8,98),
    enemy('climber','Лазутчик','dash',106,182,154,46,13,135),
    enemy('leaper','Прыгун','leap',115,158,174,56,15,155),
    enemy('bucket','Ведро','walk',135,83,123,55,12,159,61),
    enemy('riot','Щитоносец','guard',178,73,137,64,16,171,117),
    enemy('tank','Громила','slam',295,97,228,104,24,189),
    enemy('scientist','Лаборант','spit',103,97,362,99,13,156),
    enemy('spitter','Плевальщик','spit',114,102,384,96,16,154),
    enemy('hazmat','Химик','toxic',160,78,144,61,15,163),
    enemy('screamer','Крикун','howl',142,110,368,108,10,158),
    enemy('exploder','Подрывник','burst',125,150,185,69,20,164),
    enemy('raider','Налётчик','dash',146,174,149,43,14,156),
    enemy('firefighter','Пожарный','guard',182,108,148,63,16,168,75),
    enemy('plague_doc','Хирург','spit',215,107,345,88,18,173),
    enemy('executioner','Палач','slam',321,84,219,104,26,184),
    enemy('commando_z','Коммандос','shot',176,119,348,85,16,160),
    enemy('juggernaut','Джаггернаут','slam',296,82,230,106,22,182,103),
    enemy('warden','Надзиратель','guard',248,101,142,69,18,177,121),
    enemy('general_z','Генерал','shot',228,117,344,87,20,169),
    enemy('butcher','Мясник','slam',302,112,222,100,24,186),
    enemy('alpha_butcher','Альфа','slam',325,117,230,112,26,188),
    enemy('fire_chief','Брандмейстер','fire',256,86,254,110,19,181,64),
    enemy('matriarch','Матриарх','howl',244,87,305,117,14,177),
    enemy('colossus','Колосс','slam',389,82,238,116,26,193),
    enemy('overlord','Владыка','slam',398,97,228,103,23,199,134)
  ];
  const byID=Object.fromEntries(specs.map(d=>[d.id,d]));
  const districts=[
    ['pier','Причал 04','У парома пропал сигнал. Расчисти путь к трапу.','riot','shield','За щитом уязвим для взрывов, столкновений и пробоя.',['worker1','worker0','runner','worker1','worker0']],
    ['docks','Гавань','Паром доставил нас на другой берег. Ищи радиовышку.','tank','heavy','Пройди под плитой Громилы, затем отступи от тарана.',['worker2','worker0','runner','bucket','worker1']],
    ['suburbs','Район связи','Включи передатчик на крыше старой почты.','butcher','rage','Отступи от крюка. Раненый Мясник бьёт быстрее.',['worker3','worker2','hound_z','runner','exploder']],
    ['overpass','Эстакада','На частоте спасателей слышен поезд. Держись путей.','commando_z','volley','Три пули летят в одно место. Смени позицию.',['worker4','bucket','leaper','runner','raider']],
    ['downtown','Старый город','До метро короче через кладбище. Слышишь крик?','matriarch','swarm','Перед криком шагни к ней. Стаю бей взрывом или дробью.',['worker1','screamer','climber','hound_z','hazmat']],
    ['subway','Красная линия','Состав встал. Открой выход из тоннеля.','executioner','heavy','После удара пилой идёт вторая волна. Не спеши подойти.',['worker3','raider','leaper','spitter','tank']],
    ['highway','Блок 9','Путь наверх через изолятор. Ключ у Надзирателя.','warden','shield','Когда щит падёт, отойди от рывка. Пробой поможет против охраны.',['worker0','riot','runner','firefighter','juggernaut']],
    ['quarantine','Карантин','В журнале эвакуации есть координаты очага.','general_z','volley','Даёт сигнал миномётам. После залпа смени позицию ещё раз.',['worker4','commando_z','hound_z','exploder','riot']],
    ['slaughter','Хладокомбинат','След от заражённого груза ведёт в цех.','alpha_butcher','leech','Лечится при попадании. Избегай размашистых ударов.',['worker2','butcher','climber','screamer','spitter']],
    ['factory','Литейная','Сбрось давление, чтобы пройти в лабораторию.','fire_chief','flame','Отойди от бочки. Взрыв достанет и Брандмейстера.',['firefighter','bucket','runner','exploder','colossus']],
    ['industrial','Лаборатория','Добытые образцы помогут найти источник заражения.','plague_doc','acid','Колбы оставляют яд на земле. Выйди из лужи.',['scientist','hazmat','leaper','spitter','juggernaut']],
    ['reactor','Реактор','Отключи сирену. За стеной ещё один сигнал с причала.','overlord','final','Сбей щит. После огня жди рывок и очередь.',['worker4','riot','raider','hazmat','colossus']]
  ].map(([key,title,line,boss,role,hint,pool],i)=>({key,title,line,boss,role,hint,pool,i}));
  const span=districts.length*5;
  // Following the second signal, squads from other districts cross Alex's route.
  // Their leaders use normal attack rules and can be interrupted before the wind-up finishes.
  const pursuits=[
    ['commando_z','riot','Засада','Щитоносцы прикрывают стрелка. Пробей строй.','tight'],
    ['matriarch','hound_z','Стая','Матриарх подгоняет гончих. Холод замедлит стаю.','rush'],
    ['executioner','leaper','Тяжёлый отряд','Уходи от замаха Палача. Прыгуны идут следом.','grate'],
    ['plague_doc','hazmat','Утечка','Хирург держится за химиками. Выходи из луж.','close'],
    ['fire_chief','exploder','Огненный след','Брандмейстер подожжёт дорогу. Взорви подрывников.','grate'],
    ['juggernaut','raider','Налёт','Налётчики заходят за бронированным Джаггернаутом.','close']
  ].map(([leader,guard,name,line,style])=>({leader,guard,name,line,style}));
  function pursuit(zone,lap){
    if(!lap)return null;
    let i=(zone.i+lap-1)%pursuits.length;
    for(let n=0;n<pursuits.length;n++){
      const group=pursuits[i];
      if(group.leader!==zone.boss&&!zone.pool.includes(group.leader))return group;
      i=(i+1)%pursuits.length;
    }
    return pursuits[i];
  }
  function location(n){
    const wave=Math.max(1,Math.floor(n));
    const local=(wave-1)%span,step=local%5+1,lap=Math.floor((wave-1)/span);
    const zone=districts[Math.floor(local/5)];
    return {zone,step,lap,wave,pursuit:pursuit(zone,lap),isBoss:step===5,index:Math.floor((wave-1)/5)};
  }
  const nextPlace=n=>location(n+1).zone;
  // Relative pace comes from group composition and spacing. Single enemies never receive the boss health curve.
  const shapes=[
    ['ab','aab','ca','ba','db','ac'],
    ['caa','db','cbc','ada','cc','abd','da'],
    ['adb','ce','bda','cc','aab','bdc','e'],
    ['cba','adbc','ca','ebb','cc','dae','bca','d']
  ];
  // A local encounter is part of an ordinary pack. These are first-clear
  // threats only. Farming, boss rematches and the first pier stay predictable.
  const patterns=[
    'bdtb','btdb','tbdb','sbtd','bsdt','dsbt',
    'tsdb','stbd','tbds','dtsb','sbtd','bdts'
  ];
  const guards=['bucket','bucket','worker3','riot','riot','tank','riot','riot','butcher','firefighter','juggernaut','riot'];
  const shots=['','', '', 'commando_z','spitter','spitter','commando_z','commando_z','spitter','spitter','scientist','commando_z'];
  const jumpers=['runner','runner','hound_z','leaper','hound_z','leaper','runner','raider','climber','leaper','hazmat','leaper'];
  const heaviest=['bucket','bucket','tank','bucket','butcher','tank','juggernaut','riot','butcher','colossus','juggernaut','colossus'];
  function barrier(info,scene,base=0){
    const d=info.index;
    return Math.max(base,Math.round((145+56*d+2.96*d*d)*(scene==='cover'?.89:1)));
  }
  function incident(info,farm){
    const i=info.zone.i,d=info.index;
    if(farm||info.isBoss||d===0)return null;
    const letter=patterns[i][(info.step-1+info.lap)%4];
    const scene=letter==='s'?'cover':letter==='d'?'drum':letter==='t'?'drive':'ambush';
    const beat=info.step===1&&info.pursuit?3:info.step%2===1?2:1;
    const guard=guards[i],runner=jumpers[i];
    const signature=scene==='ambush'?[runner,info.zone.pool[0],runner]:
      scene==='cover'?[guard,shots[i],info.zone.pool[1]]:
      scene==='drive'?[heaviest[i],info.zone.pool[1],runner]:
      [guard,info.zone.pool[1],runner];
    return {scene,beat,signature};
  }
  // The escort is part of the boss fight. It teaches the same pressure
  // as the district and gives crowd-control builds a target for their opener.
  const escorts=[
    ['worker1','worker1'],['bucket','worker2'],['runner','exploder'],
    ['riot','raider'],['hound_z','climber','hound_z'],['leaper','spitter'],
    ['riot','juggernaut'],['riot','commando_z'],['butcher','climber'],
    ['firefighter','exploder'],['hazmat','spitter'],['riot','raider','riot']
  ];
  // Give a duplicate worker its own stride and timing. A district with only
  // one local worker can draw on the shifts already seen on the road.
  function spreadWorkers(row,pool){
    for(let i=1;i<row.length;i++){
      if(!row[i].startsWith('worker')||row[i]!==row[i-1])continue;
      const spare=pool.find(id=>id.startsWith('worker')&&!row.includes(id))||
        ['worker0','worker2','worker3','worker1','worker4'].find(id=>!row.includes(id));
      if(spare){row[i]=spare;continue;}
      const j=row.findIndex((a,k)=>k!==i&&k!==i-1&&a.startsWith('worker')&&a!==row[i]);
      if(j>=0){
        const edge=j<i?i-1:i;
        [row[edge],row[j]]=[row[j],row[edge]];
      }
    }
  }
  function groups(info,farm,sweeps=0){
    const {zone:z,step,lap}=info;
    const pool=z.pool;
    if(farm){
      const [a,b,c]=pool;
      return [
        [['worker1',a,c],[b,a],[c,a,c]],
        [[b,c],[a,a,'worker1'],[c,b,a]],
        [[c,a],[b,c],['worker1',a],[b,c]]
      ][sweeps%3];
    }
    if(info.isBoss)return [[...escorts[z.i],z.boss]];
    if(z.i===0&&!lap){
      return [
        [['worker1','worker0'],['worker1','runner'],['worker0','worker1','runner']],
        [['runner','worker1'],['worker0','worker1','runner'],['runner','worker0','worker1'],['worker0','runner']],
        [['worker1','worker0','worker1'],['worker0','runner','worker1'],['worker0','worker0','runner','worker1'],['runner','worker1'],['worker1','worker0']],
        [['worker1','worker1','worker0'],['runner','worker0'],['worker1','runner','worker0'],['worker0','runner','runner'],['runner','worker1','runner'],['worker1','worker0']]
      ][step-1];
    }
    const group=shapes[step-1].map((s,i)=>[...s].map(c=>pool[c.charCodeAt(0)-97]));
    if(z.i>1){
      // Introduce each district's new threat ahead of a different group.
      group[(z.i+step)%group.length].unshift(pool[4]);
      if(step===4)group.splice(4,0,[pool[2],pool[2]]);
    }
    if(z.i>4||lap)group[1].push(pool[(step+lap+2)%pool.length]);
    if(z.i>=1){
      group.splice(3,0,[pool[(step+1)%5],pool[1],pool[3]]);
      if(step===4||z.i>=5)group.push([pool[0],pool[2],pool[3]]);
    }
    if(info.pursuit){
      const {leader,guard,style}=info.pursuit;
      const column=style==='grate'||leader==='juggernaut'?[leader,guard,guard]:[guard,leader,guard];
      group.splice(1+step,0,column);
      group[group.length-1]=[guard,pool[2],pool[3]];
      if(lap>1)group[group.length-2]=[guard,pool[1],guard,pool[0]];
    }
    const event=incident(info,farm);
    for(const row of group)spreadWorkers(row,pool);
    if(event)group[event.beat]=event.signature;
    return group;
  }
  // Brief interception on the road to the first shield, then every other district.
  const courier=(info,farm)=>!farm&&(info.wave===4||info.wave%10===9);
  function modelList(info,farm){
    const set=new Set(groups(info,farm).flat());
    if(courier(info,farm))set.add('runner');
    if(info.isBoss&&!farm){
      if(info.zone.role==='swarm')set.add(info.zone.pool[3]);
      if(info.zone.boss==='warden')set.add('riot');
      set.add(info.zone.pool[0]);set.add(info.zone.pool[2]);set.add(info.zone.boss);
    }
    return [...set];
  }
  // Open stretches, broken grates and groups arriving under cover have different spacing.
  // Never start a new threat under the player's feet.
  function formation(info,i,farm,sweeps=0){
    if(farm&&sweeps%3===1)return {style:i===1?'close':'road',lead:[615,449,727][i]||718,beat:97};
    if(farm&&sweeps%3===2)return {style:i===2?'grate':i===1?'rush':'road',lead:[595,611,255,721][i]||712,beat:103};
    const set=incident(info,farm);
    if(set&&set.beat===i){
      const what=set.scene;
      return {style:what==='ambush'||what==='drum'?'grate':'tight',beat:79,
        lead:what==='ambush'?227:what==='cover'?395:what==='drive'?368:231,scene:what};
    }
    const n=info.wave;
    if(info.isBoss||farm||n===1)return {style:'road',lead:n===1&&!i?382:n===1?i===1?459:563:i?692:618,beat:[0,114,82,140,96,81,116,96,105][i]||115};
    const phrase=[
      ['road','close','rush','grate','road','tight','close','rush','tight','grate'],
      ['rush','grate','tight','road','grate','rush','close','road','tight','rush'],
      ['road','tight','grate','rush','close','road','grate','close','road','grate'],
      ['close','road','rush','grate','tight','road','grate','close','rush','close']
    ][(info.step+info.zone.i+info.lap)%4];
    if(info.pursuit&&i===1+info.step){
      const {style}=info.pursuit;
      return {style,lead:style==='grate'?238:style==='rush'?401:385,beat:85};
    }
    const style=phrase[i%phrase.length],phase=(info.wave*1307+i*47)%55;
    const lead=style==='grate'?214+phase:style==='close'?423+phase:style==='rush'?604+phase:style==='tight'?564+phase:692+phase;
    const beat=style==='grate'?93:style==='close'?91:style==='rush'?106:style==='tight'?82:122;
    // Reduce empty approach time between packs without shortening attack warnings.
    const haste=Math.min(3,info.lap);
    return {style,lead:Math.max(style==='grate'?195:350,lead-61*haste),beat:Math.round(beat*(1-.105*haste))};
  }
  // Room for the signature attack in each district. The later circuits
  // already add a larger escort and use the main progression curve.
  const endurance=[0,.10,.14,.12,.19,.15,.19,.06,.22,.28,.18,.27];
  function stats(info,id,boss=false,farm=false){
    const f=byID[id];
    const d=info.index,step=info.step;
    if(boss){
      const role=info.zone.role;
      const armor=role==='shield'||role==='final';
      const shooter=role==='acid'||role==='volley';
      const heavy=role==='heavy'||role==='rage'||role==='leech';
      // After the second pass begins, the equipment curve flattens as ranks cap.
      const scale=1+.446*d+.034*d*d-.011*Math.max(0,d-15)**2;
      const force=1+.117*d-.034*Math.max(0,d-13);
      return {...f,boss:true,role,height:role==='shield'?202:211,
         hp:Math.round((role==='swarm'?1200:1050)*scale*(1+endurance[info.zone.i]*Math.max(.4,1-.34*info.lap))),armor:armor?Math.round(437*(1+.22*d)):0,
         pace:role==='rage'?139:110,range:shooter?318:role==='swarm'?353:238,
         hit:Math.round((shooter?17:heavy?27:21)*force*(d===0?1:role==='final'?1.06:1+Math.min(d*.043,.14))),wind:role==='rage'?88:shooter?98:role==='leech'?101:109,seconds:23+(d>5?2:0)};
    }
    const bulk=(1+.046*d+.012*(step-1))*(farm?.86:1);
    if(!farm&&!info.isBoss&&info.pursuit?.leader===id){
      const multiplier=1+.66*info.lap;
      return {...f,leader:true,hp:Math.round(f.hp*bulk*multiplier),armor:Math.round(f.armor*bulk*multiplier),
        height:f.height+9,wind:Math.round(f.wind*.82),pace:f.pace*1.35,hit:Math.round(f.hit*(1+.064*d))};
    }
    return {...f,hp:Math.round(f.hp*bulk),armor:Math.round(f.armor*bulk),
      pace:f.pace*(1+.011*Math.min(11,d)),hit:Math.round(f.hit*(1+.064*d)*(farm?.72:1))};
  }
  root.DayRoad={specs,byID,districts,span,location,nextPlace,incident,barrier,groups,formation,modelList,courier,stats};
})(typeof window==='undefined'?module.exports:window);
