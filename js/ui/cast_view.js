// Optional, event-driven model viewer. Nothing in this module owns game state.
(function (global) {
  'use strict';
  const labels = {
    head:['Голова','Head'],jaw:['Нижняя челюсть','Lower jaw'],chest:['Корпус','Torso'],
    upper:['Плечо','Upper arm'],fore:['Предплечье','Forearm'],hand:['Кисть','Hand'],
    thigh:['Бедро','Thigh'],calf:['Голень','Lower leg'],shoe:['Стопа','Foot'],pad:['Наколенник','Knee pad'],
    hips:['Таз','Hips'],guard:['Наплечник','Pauldron'],hair:['Волосы','Hair'],belt:['Ремень','Belt'],
    pocket:['Подсумок','Pouch'],tape:['Повязка','Bandage'],bag:['Сумка','Bag'],wrench:['Ключ','Wrench'],
    driver:['Отвёртка','Screwdriver'],tail:['Хвост','Tail'],ring:['Кольцо','Ring'],collar:['Ошейник','Collar'],
    hock:['Плюсна','Metatarsus'],ribbon:['Лента','Ribbon'],streamer:['Вторая лента','Second ribbon'],
    rope:['Верёвка','Rope'],hat:['Головной убор','Headwear'],shield:['Щит','Shield'],chain:['Цепь','Chain'],
    tie:['Галстук','Tie'],coat:['Пола','Coat panel'],flap:['Подол','Hem'],back:['Задняя пола','Back panel'],
    drip:['Капля','Droplet'],pouch:['Подсумок','Pouch'],lips:['Губы','Mouth'],bottle:['Бак','Canister'],
    skirt:['Юбка','Skirt'],belly:['Живот','Belly'],hem:['Край рубахи','Shirt hem'],
    pitchfork:['Вилы','Pitchfork'],tank:['Баллон','Tank'],axe:['Топор','Axe'],injector:['Шприц','Syringe'],
    reservoir:['Колба','Flask'],saw:['Бензопила','Chainsaw'],launcher:['Гранатомёт','Launcher'],
    key:['Ключ','Key'],hammer:['Молот','Hammer'],saber:['Сабля','Sabre'],cleaver:['Тесак','Cleaver'],
    hook:['Крюк','Hook'],battleaxe:['Секира','Battleaxe'],nozzle:['Пожарный топор','Fire axe'],
    sacs:['Наросты','Spore sacs'],core:['Ядро','Core'],
  };
  const roles = [
    ['Рядовой','Common'],['Особый','Special'],['Элита','Elite'],['Босс','Boss']
  ];
  const section = n => n <= 6 ? 0 : n < 20 ? 1 : n < 23 ? 2 : 3;
  const nn = n => String(n).padStart(2, '0');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const glyphs = {
    motion:'M3 19l9-10m4-4l4-1-1 4-5 5m-8 1l4 4m3-4l-3 3m6-2l4 4m-3 1l3-3M4 4l5 4',
    earlier:'M5 5v14m14 0L9 12l10-7z',later:'M19 5v14M5 19l10-7L5 5z',
    pause:'M8 5v14M16 5v14',play:'M6 4l13 8L6 20z',
    impact:'M12 2v5M12 17v5M2 12h5m10 0h5M5 12a7 7 0 1 1 14 0a7 7 0 1 1-14 0M11 12h2',
    left:'M14 5l-7 7 7 7', right:'M10 5l7 7-7 7', close:'M5 5l14 14M19 5L5 19',
    dots:'M4 5h16M4 12h16M4 19h16',
    bones:'M7 6l10 5-10 7M7 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm13 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    minus:'M5 12h14', plus:'M5 12h14M12 5v14', reset:'M4 9a8 8 0 1 1 0 6M4 3v6h6',
    fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    split:'M3 4h18v16H3zM12 4v16', single:'M8 5a4 4 0 1 0 8 0 4 4 0 1 0-8 0zM4 21l1-5a7 5 0 0 1 14 0l1 5z',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    swap:'M3 7h17l-4-4M21 17H4l4 4',
  };
  const ico = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>';
  function partLabel(s,key,i) {
    const k=key.replace(/[01]$/,'');
    let name=labels[k];
    if(s.id==='hound_z'){
      name=({upper:['Плечо','Upper foreleg'],fore:['Предплечье','Foreleg'],hand:['Передняя лапа','Front paw'],shoe:['Задняя лапа','Hind paw']})[k]||name;
    }
    if(s.id==='warden'&&k==='bag')name=['Генератор','Generator'];
    if(s.id==='bucket'&&k==='hat')name=['Каска','Hard hat'];
    if(s.id==='plague_doc'&&k==='hat')name=['Цилиндр','Top hat'];
    if(s.id==='warden'&&k==='shield')name=['Энергощит','Energy shield'];
    if(s.id==='climber'&&k==='rope')name=['Бухта верёвки','Rope coil'];
    if(s.id==='tank'&&k==='chain')name=['Цепь на лямке','Sling chain'];
    if(s.id==='commando_z'&&k==='ribbon')name=['Шарф','Scarf'];
    if(s.id==='executioner'&&k==='flap')name=['Фартук','Apron'];
    if(s.id==='butcher'&&k==='flap')name=['Фартук','Apron'];
    if(s.id==='general_z'&&k==='guard')name=['Эполет','Epaulette'];
    if(k==='upper')name=s.num===7?['Передняя лапа','Front leg']:['Рука','Arm'];
    if(k==='thigh')name=s.num===7?['Задняя лапа','Hind leg']:['Нога','Leg'];
    const suffix=/[01]$/.test(key)&&s.rects[k+'0']&&s.rects[k+'1'] ? (key.endsWith(0)?' 1':' 2') : '';
    return (name?.[i]||key)+suffix;
  }

  // One still frame of the game's pier. Crop horizontally around the sunset
  // on portrait screens. The boards always stay under the character's feet.
  function backdrop(c,w,h,style,pier) {
    const palette={slate:'#80899a',night:'#19182e',paper:'#faedcf'};
    if(style!=='pier'||!pier){
      c.fillStyle=palette[style]||palette.night;
      c.fillRect(0,0,w,h);return;
    }
    const a=pier.naturalWidth,b=pier.naturalHeight,portion=Math.min(a,w*b/h);
    const start=clamp(.427*a-portion*.215,0,a-portion);
    if(w/h<=a/b)c.drawImage(pier,start,0,portion,b,0,0,w,h);
    else{
      // Extra-wide panels show more waterfront and less upper sky.
      const scale=Math.min(1.48,w*b/(a*h));
      const sh=Math.round(.76*b/scale);
      c.drawImage(pier,0,Math.round(.76*b)-sh,a,sh,0,0,w,.76*h+1);
      c.drawImage(pier,0,Math.round(.76*b),a,b-Math.round(.76*b),0,.76*h,w,.24*h);
    }
  }

  // Inspection groups complete anatomical structures. A hand is mounted
  // on its forearm and each knee guard stays with its own leg, even when
  // the user isolates a part or highlights it on the moving model.
  function inspect(s,atlas){
    const M=global.DayZMotion,frame=M.create(s),r=frame.rig;
    const span=M.studyBounds(frame);
    const groups=new Map(),components=Object.create(null);
    const detached=new Set(r.items);
    const order=['head','chest','upper0','upper1','thigh0','thigh1',...s.tools];
    function owner(id){
      let key=r.skin.pivots[id]||id;
      if(s.tools.includes(key))return key;
      if(/^(head|jaw|hair|hat|drip|lips|ears)$/.test(key))return 'head';
      if(/^(hand|fore|upper|guard)[01]$/.test(key))return 'upper'+key.slice(-1);
      if(/^(shoe|hock|calf|thigh|pad)[01]$/.test(key))return 'thigh'+key.slice(-1);
      if(key==='sacs')return 'upper1';
      return 'chest';
    }
    function add(key,id,x,y,a,mesh){
      const o=groups.get(key);
      const dx=x-o.x,dy=y-o.y;
      if(mesh){
        const saved=M.copySkin(mesh,-o.x,-o.y);
        o.l=Math.min(o.l,-M.skinSupport(saved,-Math.PI/2));
        o.r=Math.max(o.r,M.skinSupport(saved,Math.PI/2));
        o.t=Math.min(o.t,-M.skinSupport(saved,Math.PI));
        o.b=Math.max(o.b,M.skinSupport(saved,0));
        const row=[id,dx,dy,a];row.mesh=saved;o.nodes.push(row);components[id]=key;
        return;
      }
      const edge=(r.drawEdge||r.edge)[id];
      o.l=Math.min(o.l,dx-M.support(edge,a-Math.PI/2));
      o.r=Math.max(o.r,dx+M.support(edge,a+Math.PI/2));
      o.t=Math.min(o.t,dy-M.support(edge,a+Math.PI));
      o.b=Math.max(o.b,dy+M.support(edge,a));
      o.nodes.push([id,dx,dy,a]);components[id]=key;
    }
    const group=(id,x,y)=>groups.set(id,{x,y,l:Infinity,t:Infinity,r:-Infinity,b:-Infinity,nodes:[]});
    M.study(frame);
    for(const key of order){
      const a=frame.p[key];
      group(key,a.x,a.y);
    }
    for(const node of frame.nodes)add(owner(node[0]),...node,node.mesh);
    for(const key of detached){
      group(key,0,0);
      add(key,key,0,0,0);
      if(key==='hammer')add(key,'mallet',-48.3*r.defs[0].scale,0,Math.PI/2);
      if(key==='hook'&&r.num===26){
        add(key,'trace',-13.3,0,0);
        add(key,'barb',-22.75,0,0);
      }
    }
    function bounds(key){
      const o=groups.get(key);
      return [o.l-1,o.t-1,o.r+1,o.b+1];
    }
    function piece(c,key,box){
      const group=groups.get(key);
      c.save();
      if(box){
        const [x,y,w,h]=box;
        const {l,t,r,b}=group;
        const k=Math.min(w/(r-l+1),h/(b-t+1));
        c.translate(x+(w-k*(r+l))*.5,y+(h-k*(t+b))*.5);c.scale(k,k);
      }
      M.paint(c,atlas,{rig:r,nodes:group.nodes});
      c.restore();
    }
    function pick(x,y,map){
      for(let j=frame.nodes.length-1;j>=0;j--){
        if(frame.nodes[j].mesh){
          if(M.skinPick(frame.nodes[j].mesh,x,y))return components[frame.nodes[j][0]];
          continue;
        }
        const [id,px,py,a]=frame.nodes[j],p=r.pieces[id],dx=x-px,dy=y-py;
        const sn=Math.sin(a),cs=Math.cos(a);
        const u=(dx*cs+dy*sn-p.x0)/(p.x1-p.x0),v=(dy*cs-dx*sn-p.y0)/(p.y1-p.y0);
        if(u<0||u>=1||v<0||v>=1)continue;
        const index=4*((p.v+Math.floor(p.h*v))*map.width+p.u+Math.floor(p.w*u))+3;
        if(map.data[index]>55)return components[id];
      }
    }
    const active=key=>groups.has(key)&&!detached.has(key);
    function paint(c,focus){
      M.paint(c,atlas,frame);
      if(!focus)return;
      c.save();
      c.fillStyle='#100b28b8';
      c.fillRect(-240,-240,480,480);
      c.shadowColor='#ffc245';c.shadowBlur=6;
      M.paint(c,atlas,{rig:r,nodes:frame.nodes.filter(row=>components[row[0]]===focus)});
      c.restore();
    }
    return {frame,span,atlas,order,active,bounds,piece,pick,paint};
  }

  function mount(host, options={}) {
    const layout=global.DayZCastLayout, rig=global.DayZRest, M=global.DayZMotion;
    const {models}=layout, en=options.lang==='en', lang=en?'en':'ru', ix=en?1:0;
    const t=(ru,eng)=>en?eng:ru;
    let number=clamp(Math.round(Number(options.number)||1),1,models.length);
    let s=models[number-1],view=options.battle?'battle':'compare',theme='pier',region='all',phase=0,amount=0,joints=false;
    let dead=false, ticket=0, dirty=0, sheet=null, reference=null, referenceTicket=0;
    let locating=false, assembly=null, partZoom=null;
    let activePart=null, returnFocus=null, world=null, hitmap=null, pier=null, previousZoom=null;
    const zoom={ratio:1,x:0,y:0};
    const gestures=new Map();
    const prefix=options.assets||'./assets/cast/';
    const asset=(file,hash)=>options.files?.[file]||prefix+file+'.webp?v='+hash;
    const btn=(id,icon,label,show=false)=>'<button type="button" class="cv-'+id+'" title="'+label+'" aria-label="'+label+'">'+ico(icon)+(show?'<span>'+label+'</span>':'')+'</button>';
    const main=document.createElement('div');
    host.replaceChildren(main);
    main.className='cv';
    main.lang=lang;
    main.innerHTML=
      '<aside><div class="cv-brand">'+t('ДЕНЬ','DAY')+' <em>Z</em><i></i><small>'+t('ЗАРАЖЁННЫЕ','INFECTED')+'</small></div>'+
      '<nav aria-label="'+t('Все персонажи','All characters')+'"></nav></aside>'+
      '<div class="cv-work">'+
        '<div class="cv-heading">'+btn('prev','left',t('Предыдущий враг','Previous enemy'))+
          '<div class="cv-ident"><span class="cv-n"></span><strong aria-live="polite"></strong>'+
          '<label class="cv-choose">'+ico('dots')+'<select aria-label="'+t('Выбрать врага','Select enemy')+'"></select></label></div>'+
          btn('next','right',t('Следующий враг','Next enemy'))+'<div class="cv-count"></div>'+
          (options.close?btn('exit','close',t('Назад на полигон','Back to range')):'')+'</div>'+
        '<div class="cv-bar"><div class="cv-tabs" role="group" aria-label="'+t('Режим просмотра','View mode')+'">'+
          btn('battle','motion',t('Бой','Fight'),true)+btn('compare','split',t('Сравнить','Compare'),true)+btn('model','single',t('Модель','Model'),true)+
          btn('parts','grid',t('Детали','Parts'),true)+'</div><div class="cv-swatches" role="group" aria-label="'+t('Фон','Background')+'"></div></div>'+
        '<div class="cv-body">'+
          '<div class="cv-ref"><div class="cv-original"></div><div class="cv-caption">'+t('Референс с общего листа','Original concept sheet')+'</div></div>'+
          '<div class="cv-built"><div class="cv-surface">'+
            '<canvas class="cv-canvas"></canvas><div class="cv-cells"></div>'+
            '<div class="cv-state" role="status"></div></div>'+
            '<div class="cv-bottom"><div class="cv-caption" aria-live="polite"></div>'+
            '<div class="cv-magnify">'+btn('less','minus',t('Уменьшить','Zoom out'))+btn('fit','fit',t('Вписать','Fit'))+btn('more','plus',t('Увеличить','Zoom in'))+'</div>'+
            '</div></div>'+
        '</div>'+
        '<div class="cv-controls">'+
          '<div class="cv-rotation"><label for="cv-amount">'+t('Сгиб','Bend')+'</label>'+
            '<input id="cv-amount" type="range" min="0" max="100" step="1" value="0">'+
            '<output for="cv-amount">0%</output>'+btn('reset','reset',t('Вернуть стойку','Reset pose'))+'</div>'+
          '<div class="cv-group"><select class="cv-region" aria-label="'+t('Часть тела','Body region')+'"></select>'+
            btn('phase','swap',t('Сменить сторону','Swap sides'))+
            btn('locate','single',t('На модели','Locate'),true)+
            btn('rig','bones',t('Суставы','Joints'),true)+'</div>'+
          '<div class="cv-instructions"></div></div></div>';
    const $=sel=>main.querySelector(sel);
    const all=sel=>Array.from(main.querySelectorAll(sel));
    const on=(sel,fn)=>{$('.cv-'+sel).onclick=fn;};
    const nav=$('nav'),choose=$('.cv-choose select'),canvas=$('canvas'),ctx=canvas.getContext('2d'),
      grid=$('.cv-cells'),poseLabel=$('.cv-built .cv-caption'),status=$('.cv-state'),
      slider=$('#cv-amount'),select=$('.cv-region'),mirror=$('.cv-phase'),original=$('.cv-original');
    // Resolve from the document. The CSS that consumes this variable is under /css/.
    const portraits=new URL(asset('portraits',layout.portraits),document.baseURI);
    main.style.setProperty('--cv-portraits','url("'+portraits.href+'")');
    const studio=global.DayZCastPlayer.mount(main,{t,lang,btn,ico,schedule,resetZoom,update,
      initial:options.clip,rig:options.rig,rate:options.rate,change:options.onClip});
    const pageButtons=[];
    for(const [i,spec] of models.entries()){
      const button=document.createElement('button');
      button.type='button';
      button.className='cv-entry';
      button.innerHTML='<i style="--x:'+(i%8/7*100)+'%;--y:'+(Math.floor(i/8)/3*100)+'%"></i><span>'+nn(i+1)+'</span><b>'+spec[lang]+'</b>';
      button.onclick=()=>load(i+1);
      nav.append(button);pageButtons.push(button);
      choose.add(new Option(nn(i+1)+' · '+spec[lang],String(i+1)));
    }
    choose.onchange=()=>load(Number(choose.value));
    const themes={pier:t('Закат','Sunset'),slate:t('Серый фон','Grey'),night:t('Тёмный фон','Dark'),paper:t('Светлый фон','Light')};
    for(const [id,title] of Object.entries(themes)){
      const b=document.createElement('button');
      b.type='button';b.dataset.bg=id;b.title=title;b.setAttribute('aria-label',title);
      b.onclick=()=>{theme=id;update();};$('.cv-swatches').append(b);
    }
    const availableRegions=()=> {
      const dog=s.id==='hound_z';
      const choices={all:t('Всё тело','Full body'),arms:dog?t('Передние лапы','Forelegs'):t('Руки','Arms'),
        legs:dog?t('Задние лапы','Hind legs'):t('Ноги','Legs'),head:t('Голова','Head')};
      const moved=rig.flex(s,1,0,'gear');
      if((s.layers||s.order).some(name=>moved[name]))choices.gear=t('Снаряжение','Accessories');
      return choices;
    };
    function say(text,retry) {
      status.replaceChildren();
      status.hidden=!text;
      if(!text)return;
      status.append(text);
      if(retry){
        const b=document.createElement('button');
        b.type='button';b.textContent=t('Повторить','Retry');b.onclick=retry;status.append(b);
      }
    }
    function fetchImage(url) {
      return new Promise((ok,fail)=>{
        const img=new Image();
        img.decoding='async';img.draggable=false;
        img.onload=()=>ok(img);img.onerror=fail;img.src=url;
      });
    }
    fetchImage(asset('pier',layout.pier)).then(img=>{
      if(!dead){pier=img;schedule();}
    },()=>{ /* A flat background still permits every inspection. */ });
    function requestRef() {
      if((view!=='compare'&&!studio.beside())||reference||dead)return;
      const token=++referenceTicket;
      reference=true;
      original.textContent=t('Загрузка…','Loading…');
      fetchImage(asset(s.id+'-ref',s.reference)).then(img=>{
        if(dead||token!==referenceTicket)return;
        img.alt=s[lang]+t(' на исходном листе',' on the original sheet');
        original.replaceChildren(img);
      },()=>{
        if(dead||token!==referenceTicket)return;
        reference=null;
        const b=document.createElement('button');
        b.type='button';b.textContent=t('Загрузить эталон повторно','Retry reference');b.onclick=requestRef;
        original.replaceChildren(b);
      });
    }
    function load(next) {
      if(dead)return;
      const token=++ticket;
      ++referenceTicket;
      number=(next-1+models.length)%models.length+1;
      s=models[number-1];
      activePart=returnFocus=previousZoom=assembly=partZoom=null;locating=false;
      options.onSelect?.(number);
      sheet=reference=hitmap=world=null;
      gestures.clear();original.replaceChildren();grid.replaceChildren();
      main.setAttribute('data-number',number);
      main.dataset.ready='false';
      main.dataset.length=s[lang].length>14?'long':'short';
      resetZoom();amount=0;phase=0;
      $('.cv-n').textContent=nn(number);
      $('.cv-ident strong').textContent=s[lang];
      $('.cv-count').textContent=roles[section(number)][ix]+'  /  '+nn(number)+' '+t('из','of')+' '+models.length;
      for(const [idx,b] of pageButtons.entries())b.setAttribute('aria-pressed',String(idx+1===number));
      choose.value=number;
      pageButtons[number-1].scrollIntoView({block:'nearest',inline:'nearest'});
      const choices=availableRegions();
      if(!choices[region])region='all';
      select.replaceChildren();
      for(const [key,name] of Object.entries(choices))select.add(new Option(name,key));
      select.value=region;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      say(t('Загрузка…','Loading…'));
      update();
      M.readArt(s,(id,tag)=>fetchImage(asset(id,tag))).then(img=>{
        if(dead||ticket!==token)return;
        sheet=img;
        say('');
        main.dataset.ready='true';update();
      },()=>{
        if(dead||ticket!==token)return;
        say(t('Модель недоступна','Could not load model'),()=>load(number));
      });
    }
    function schedule(){
      if(dead||dirty)return;
      dirty=requestAnimationFrame(()=>{dirty=0;paint();});
    }
    function resetZoom(){
      zoom.ratio=1;zoom.x=zoom.y=0;
    }
    function magnify(ratio,cx=0,cy=0){
      const k=clamp(ratio,1,4),factor=k/zoom.ratio;
      zoom.x=cx-(cx-zoom.x)*factor;
      zoom.y=cy-(cy-zoom.y)*factor;
      zoom.ratio=k;
      if(k===1)resetZoom();
      schedule();
    }
    function currentSize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2.5,global.devicePixelRatio||1,2048/Math.max(w,h),Math.sqrt(2350000/(w*h)));
      const pixelW=Math.max(1,Math.round(w*d)),pixelH=Math.max(1,Math.round(h*d));
      if(canvas.width!==pixelW||canvas.height!==pixelH){canvas.width=pixelW;canvas.height=pixelH;}
      ctx.setTransform(pixelW/w,0,0,pixelH/h,0,0);
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality='high';
      return {w,h};
    }
    function paint(){
      if(dead)return;
      const viewport=currentSize();
      if(!viewport)return;
      const {w,h}=viewport;
      const gridView=view==='parts'&&activePart===null;
      backdrop(ctx,w,h,theme,pier);
      if(!sheet)return;
      world=null;
      if(theme==='pier'&&(gridView||activePart!==null)){
        ctx.fillStyle=gridView?'#10102ad6':'#10102ab0';ctx.fillRect(0,0,w,h);
      }
      if(view!=='battle'&&!assembly)assembly=inspect(s,studio.atlas(s,sheet));
      if(gridView){showGrid(w,h);return;}
      $('.cv-less').disabled=zoom.ratio<=1;
      $('.cv-fit').disabled=zoom.ratio<=1;
      $('.cv-more').disabled=zoom.ratio>=4;
      zoom.x=clamp(zoom.x,(1-zoom.ratio)*w/2,(zoom.ratio-1)*w/2);
      zoom.y=clamp(zoom.y,(1-zoom.ratio)*h/2,(zoom.ratio-1)*h/2);
      canvas.classList.toggle('cv-grab',zoom.ratio>1);
      if(view==='battle'){
        studio.draw(ctx,s,sheet,w,h,zoom,theme);
        return;
      }
      const full=activePart===null||locating;
      let scale,ox,oy,pose;
      if(full){
        const [l,t,a,b]=assembly.span;
        const fit=Math.min((w-10)/a,h*.944/b);
        scale=fit*zoom.ratio;
        ox=w*.5+zoom.x-scale*(l+a/2);
        // Keep a fixed floor and scale as the joints rotate. A short silhouette
        // still needs contact with the quay in a tall portrait panel.
        const center=theme==='pier'?Math.max(0,h*.36-fit*b*.375):0;
        oy=h*.5+zoom.y+center*zoom.ratio-scale*(t+b/2);
        M.study(assembly.frame,amount/100,phase,locating?'all':region);
        pose=assembly.frame.p;
        world={ox,oy,scale};
      }else{
        let [l,t,r,b]=assembly.bounds(activePart);
        if(joints){
          // A hanging coat (or a shirt above a large belly) may swing from
          // an anchor outside the painted pixels. Fit that point as well.
          l=Math.min(l,0);r=Math.max(r,0);t=Math.min(t,0);b=Math.max(b,0);
        }
        scale=Math.min(w*.8/(r-l),h*.79/(b-t))*zoom.ratio;
        ox=w*.5+zoom.x-(l+r)*scale/2;
        oy=h*.49+zoom.y-(t+b)*scale/2;
      }
      ctx.save();
      ctx.translate(ox,oy);ctx.scale(scale,scale);
      if(full){
        if(theme==='pier'&&pier)studio.shadow(ctx,assembly.frame,{});
        assembly.paint(ctx,locating?activePart:null);
      }else{
        const [l,t,r,b]=assembly.bounds(activePart);
        if(joints&&(l>0||r<0||t>0||b<0)){
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo((l+r)/2,(t+b)/2);
          ctx.lineWidth=2/scale;ctx.setLineDash([5/scale,4/scale]);ctx.strokeStyle='#ffb437';ctx.stroke();
        }
        assembly.piece(ctx,activePart);
      }
      ctx.restore();
      if(joints){
        if(locating){
          const p=pose[activePart];
          dot(ox+scale*p.x,oy+scale*p.y,5);
        }else if(full){
          ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
          M.showRig(ctx,assembly.frame,clamp(3.8/scale,.63,1.34),true);
          ctx.restore();
        }
        else dot(ox,oy,5);
      }
    }
    function dot(x,y,r){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fillStyle='#ffbf44';ctx.fill();ctx.strokeStyle='#241c2f';ctx.lineWidth=1.6;ctx.stroke();
      ctx.fillStyle='#fffae5';ctx.beginPath();ctx.arc(x,y,r*.33,0,Math.PI*2);ctx.fill();
    }
    function partName(k){return partLabel(s,k,ix);}
    function parts(){
      return assembly?.order||[];
    }
    function showGrid(w,h){
      const names=parts(),n=names.length;
      const margin=6;
      let columns=1,best=0;
      for(let k=1;k<=Math.min(10,n);k++){
        const cellW=(w-margin)/k,cellH=(h-margin)/Math.ceil(n/k);
        const score=Math.min(cellW,cellH*1.1)+Math.min(cellH,cellW)*.08;
        if(score>best){best=score;columns=k;}
      }
      const rows=Math.ceil(n/columns),dx=(w-margin)/columns,dy=(h-margin)/rows;
      const gap=w<450||h<290?3:6;
      const showNames=dx>81&&dy>68;
      if(grid.childElementCount!==n){
        grid.replaceChildren();
        for(const key of names){
          const b=document.createElement('button');
          b.type='button';b.dataset.item=key;b.title=partName(key);
          b.setAttribute('aria-label',partName(key));
          b.onclick=()=>enlarge(key,b);
          grid.append(b);
        }
      }
      for(let i=0;i<n;i++){
        const k=names[i],x=margin+i%columns*dx,y=margin+Math.floor(i/columns)*dy;
        const cw=dx-gap,ch=dy-gap,tool=s.tools.includes(k);
        const b=grid.children[i];
        Object.assign(b.style,{left:x+'px',top:y+'px',width:cw+'px',height:ch+'px'});
        ctx.beginPath();ctx.roundRect(x,y,cw,ch,Math.min(9,ch/7));
        const light=theme==='paper'||theme==='slate';
        ctx.fillStyle=theme==='paper'?'#fffae9':(theme==='slate'?'#9ca8ba':(tool?'#3b2d38':'#292942'));
        ctx.fill();
        ctx.lineWidth=tool?1.8:1;ctx.strokeStyle=tool?'#dd8546':light?'#3f2a4e42':'#48465f';ctx.stroke();
        const extra=showNames?20:0;
        assembly.piece(ctx,k,[x+5,y+5,cw-10,ch-10-extra]);
        if(showNames){
          ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.font='600 '+clamp(cw/8,11,14)+'px Golos, Arial, sans-serif';
          ctx.fillStyle=light?'#211a36':tool?'#ffc875':'#f3edde';
          ctx.fillText(partName(k),x+cw/2,y+ch-12,cw-8);
        }
      }
    }
    function partAt(x,y){
      if(!sheet||!world||!assembly||hitmap===false)return;
      if(!hitmap){
        const {atlas}=assembly;
        try{hitmap=atlas.getContext('2d').getImageData(0,0,atlas.width,atlas.height);}
        catch{hitmap=false;return;}
      }
      const {ox,oy,scale}=world;
      return assembly.pick((x-ox)/scale,(y-oy)/scale,hitmap);
    }
    function mounted(key){
      return !!assembly?.active(key);
    }
    function changePart(key){
      if(!key||key===activePart)return;
      activePart=key;partZoom=null;
      if(!mounted(key))locating=false;
      if(!locating)resetZoom();
      update();
    }
    function enlarge(key,trigger){
      if(!sheet||!assembly?.order.includes(key))return;
      returnFocus=trigger;activePart=key;previousZoom={...zoom};
      resetZoom();update();
      $('.cv-back').focus({preventScroll:true});
    }
    function dropPart(focus=true){
      if(activePart===null)return false;
      activePart=null;locating=false;partZoom=null;
      Object.assign(zoom,previousZoom);previousZoom=null;update();
      if(focus)(returnFocus?.isConnected?returnFocus:$('.cv-'+view)).focus({preventScroll:true});
      returnFocus=null;return true;
    }
    const back=document.createElement('button');
    back.type='button';back.className='cv-back';back.innerHTML=ico('left')+t('Назад','Back');
    back.onclick=()=>dropPart();
    $('.cv-bottom').prepend(back);
    function update(){
      main.dataset.view=view;
      studio.show(view==='battle',s);
      $('.cv-controls').hidden=view==='battle';
      main.dataset.theme=theme;
      const detail=activePart!==null,tiles=view==='parts'&&!detail;
      main.classList.toggle('cv-detail',detail);
      grid.hidden=!tiles;
      back.hidden=!detail;
      $('.cv-locate').hidden=!detail||!mounted(activePart);
      $('.cv-locate').setAttribute('aria-pressed',String(locating));
      main.classList.toggle('cv-locating',locating);
      $('.cv-magnify').hidden=tiles;
      for(const m of ['battle','compare','model','parts'])$('.cv-'+m).setAttribute('aria-pressed',String(m===view));
      for(const item of all('[data-bg]'))item.setAttribute('aria-pressed',String(theme===item.dataset.bg));
      $('.cv-rig').setAttribute('aria-pressed',String(joints));
      mirror.disabled=!locating&&(region==='head'||region==='gear');
      mirror.setAttribute('aria-pressed',String(Boolean(phase)&&!mirror.disabled));
      const tools=s.tools.length;
      const visible=t('Частей тела','Body groups')+' · 6';
      const equipment=tools?'   /   '+t('Предметов','Items')+' · '+tools:'';
      const poseName=amount?t('Проверка сгиба','Joint test')+' · '+amount+'%':s.id==='hound_z'?t('Нейтральная стойка','Rest stance'):t('А-поза','A-pose');
      const itemKind=mounted(activePart)?t('На модели','Worn'):t('Отдельно','Detached');
      const fullLabel=!amount&&s.id==='hound_z'?poseName:t('Сборка','Rig')+'  /  '+poseName;
      const info=view==='battle'?studio.read():detail?partName(activePart)+(s.tools.includes(activePart)?'  /  '+itemKind:''):
        tiles?visible+equipment:fullLabel;
      if(poseLabel.textContent!==info)poseLabel.textContent=info;
      canvas.setAttribute('aria-label',s[lang]+' · '+info);
      $('.cv-rotation').hidden=tiles||(detail&&!locating);
      $('.cv-group').hidden=tiles;
      select.hidden=detail;mirror.hidden=detail&&!locating;
      slider.value=amount;
      $('output').textContent=amount+'%';
      $('.cv-instructions').textContent=tiles?t('Нажми на деталь, чтобы рассмотреть её крупнее.','Select a piece to inspect it.'):
        detail?(joints?(s.tools.includes(activePart)?t('Отмечена точка крепления','Attachment point'):t('Отмечен центр вращения','Rotation pivot')):t('Выбери «Суставы», чтобы увидеть точку вращения.','Enable Joints to see the pivot.')):'';
      $('.cv-instructions').hidden=locating||(!tiles&&!detail);
      if(view==='compare'||studio.beside())requestRef();
      schedule();
    }
    function setView(next) {
      if(activePart!==null)dropPart(false);
      if(next!==view){
        view=next;gestures.clear();resetZoom();update();
      }
    }
    function previous(){load(number-1);}
    function next(){load(number+1);}
    on('prev',previous);on('next',next);
    if(options.close)on('exit',options.close);
    for(const m of ['battle','compare','model','parts'])on(m,()=>setView(m));
    on('less',()=>magnify(zoom.ratio/1.45));on('more',()=>magnify(zoom.ratio*1.45));
    on('fit',()=>{resetZoom();schedule();});
    on('locate',()=>{
      if(!activePart||!mounted(activePart))return;
      locating=!locating;
      if(locating){ partZoom={...zoom};resetZoom(); }
      else { if(partZoom)Object.assign(zoom,partZoom);else resetZoom();partZoom=null; }
      update();
    });
    on('rig',()=>{
      joints=!joints;
      if(joints&&activePart&&!locating)resetZoom();
      update();
    });
    on('phase',()=>{phase=1-phase;if(amount===0)amount=65;update();});
    on('reset',()=>{amount=0;phase=0;resetZoom();update();});
    slider.oninput=()=>{amount=Number(slider.value);update();};
    select.onchange=()=>{region=select.value;update();};
    const pinch=()=>{
      const [a,b]=gestures.values();
      return Math.hypot(a.x-b.x,a.y-b.y);
    };
    canvas.addEventListener('pointerdown',e=>{
      if(!sheet||(view==='parts'&&activePart===null)||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      gestures.set(e.pointerId,{x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,moved:false});
      if(gestures.size>1)for(const p of gestures.values())p.moved=true;
    });
    canvas.addEventListener('pointermove',e=>{
      const g=gestures.get(e.pointerId);
      if(!g)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      const before=gestures.size===2?pinch():0;
      g.x=e.clientX;g.y=e.clientY;
      if(Math.hypot(g.x-g.a,g.y-g.b)>6)g.moved=true;
      if(before>2){
        const r=canvas.getBoundingClientRect(),[a,b]=Array.from(gestures.values());
        magnify(zoom.ratio*pinch()/before,(a.x+b.x-r.width)/2-r.left,(a.y+b.y-r.height)/2-r.top);
      }else if(g.moved&&zoom.ratio>1){
        zoom.x+=dx;zoom.y+=dy;schedule();
      }
    });
    function settle(e) {
      const g=gestures.get(e.pointerId);
      gestures.delete(e.pointerId);
      if(!g||e.type!=='pointerup')return;
      const shift=e.clientX-g.a;
      if(g.moved){
        if(!gestures.size&&zoom.ratio===1&&activePart===null&&Math.abs(shift)>60&&Math.abs(shift)>Math.abs(e.clientY-g.b)*1.6){
          if(shift<0)next();else previous();
        }
      }else if(view==='battle')studio.tap();
      else if(locating||(activePart===null&&view!=='parts')){
        const r=canvas.getBoundingClientRect();
        const key=partAt(e.clientX-r.left,e.clientY-r.top);
        if(locating)changePart(key);
        else if(key)enlarge(key,$('.cv-'+view));
      }
    }
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(kind,settle);
    canvas.addEventListener('wheel',e=>{
      if(!sheet||(view==='parts'&&activePart===null)||e.ctrlKey)return;
      const r=canvas.getBoundingClientRect();
      e.preventDefault();
      magnify(zoom.ratio*Math.exp(-e.deltaY*.0017),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
    },{passive:false});
    function keyboard(e) {
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input'))return;
      if(studio.key(e))return;
      if(e.key==='Escape'){
        if(dropPart())e.preventDefault();
        return;
      }
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        if(activePart!==null){
          const names=parts(),i=names.indexOf(activePart);
          changePart(names[(i+(e.key==='ArrowLeft'?-1:1)+names.length)%names.length]);
        }else if(e.key==='ArrowRight')next();else previous();
      }
    }
    const keyTarget=options.close?main:document;
    keyTarget.addEventListener('keydown',keyboard);
    const resize=new ResizeObserver(()=>schedule());
    resize.observe(canvas);
    document.fonts?.ready.then(schedule);
    load(number);
    return {
      focus(){ $('.cv-'+view).focus({preventScroll:true}); },
      dismiss(){ return dropPart(); },
      destroy(){
        dead=true;studio.destroy();
        resize.disconnect();
        keyTarget.removeEventListener('keydown',keyboard);
        cancelAnimationFrame(dirty);gestures.clear();canvas.width=canvas.height=1;
        hitmap=sheet=reference=pier=world=returnFocus=previousZoom=partZoom=assembly=null;
        original.replaceChildren();
        main.remove();
      }
    };
  }
  global.DayZCastView={mount};
})(window);
