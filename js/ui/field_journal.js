// Field notes are optional. No extra attention or inputs during the fight.
(function(global){
  'use strict';
  const byId=id=>document.getElementById(id);
  const lang=()=>global.I18n.getLang();
  const ru=()=>lang()==='ru';
  const log=global.FieldLog;
  const stamp='<svg class="merit-seal" viewBox="0 0 42 46" aria-hidden="true">'+
    '<path d="M12 25 6 44l9-4 5 5 3-17m6-4 7 19-9-3-4 5-4-16" fill="var(--ribbon)" stroke="var(--edge)" stroke-width="2"/>'+
    '<path d="m21 1 4 3 6-1 2 5 5 2-1 6 3 4-4 5-1 5-6 1-3 5-5-2-5 2-3-5-6-1-1-5-4-5 3-5-1-5 5-2 2-5 6 1z" fill="var(--coin)" stroke="var(--edge)" stroke-width="2"/>'+
    '<circle cx="21" cy="18.5" r="13" stroke="var(--etch)" stroke-width="1.6" fill="none"/>'+
    '<path d="m21 8 3 7 8 .5-6 5 1.8 7.5L21 24l-7 4 2-7.5-6-5 8-.5z" fill="var(--etch)"/></svg>';

  // A concrete tactic sits next to the numeric target. Both are localised.
  const how={
    focus:['Стреляй по метке у головы','Fire at the head cue'],
    best:['Не прерывай серию убийств','Keep the kill streak going'],
    clean:['Донеси кейс без ранений','Take no hits while carrying a case'],
    pulse:['С кейсом убей двоих рядом','Kill two nearby with a case'],
    rupture:['Добей кокон с открытым ядром','Finish an exposed cocoon'],
    pierce:['Пробей зомби и кокон насквозь','Shoot through a zombie into a nest'],
    turn:['Рывком навстречу импульсу','Dash into a pulse'],
    cut:['Убей зомби на привязи','Kill the tethered zombie'],
    hit:['Дай отвалу сбить зомби','Leave targets for the plough'],
    charge:['Убей троих возле фургона','Kill three near the van'],
    van:['Защити броню фургона','Protect the van'],
    generator:['Сбереги генератор','Keep the generator intact'],
    brake:['Уходи рывком при торможении','Dash as the brakes hit'],
    wire:['Рывок в момент разряда','Dash into the live wire'],
    gate:['Пройди преграды рывком','Dash through barricades'],
    vent:['Попади до плевка','Fire as it prepares to spit'],
    crane:['Заведи зомби под груз','Lure zombies under the crate'],
    beam:['Пройди луч рывком','Dash through the beam'],
    reflected:['Рывок или выстрел в упор','Dash or fire at close range'],
    hook:['Рывком сорвись с крюка','Dash free of the hook'],
    nest:['Разбей кокон до вылупления','Break a cocoon before it hatches'],
    flare:['Убей четверых в луче','Kill four in the beam'],
    lit:['Убивай в свете ракет','Kill enemies in the flare light'],
    elite:['Убей носителя батареи','Kill the battery carrier'],
    shut:['Закрой люк рывком','Dash over a rattling hatch'],
    spark:['Убивай у генератора','Kill near the generator'],
    chain:['Убей бегуна перед толпой','Knock a runner into the horde'],
    3:['Уйди с пути ударной волны','Get clear of the shock wave'],
    7:['Рывком сквозь волну огня','Dash through the wall of fire'],
    12:['Зажги три лампы на щите','Light all three shield cells'],
    21:['Сбей пластины на плечах','Break the shoulder plates'],
    24:['Верни волну огнём или рывком','Shoot the orb or dash into the wave'],
    30:['Сорви заряд луча выстрелами','Interrupt the beam with gunfire']
  };
  function tip(m,g){
    const steps=how[g.key==='duel'?m.day:g.key];
    return steps?.[ru()?0:1]||log.text(g,lang());
  }
  function time(t){
    if (!t) return '—';
    const pad=n=>String(n).padStart(2,'0');
    return pad(Math.floor(t/600))+':'+pad(Math.floor(t/10)%60)+(ru()?',':'.')+(t%10);
  }
  function photo(m, fallback){
    if(m.biome!=='art_test' && /^d(?:[1-9]|[12]\d|30)_m[012]$/.test(m.missionId||'')){
      return './assets/dispatch/'+m.missionId+'.webp?v=v96';
    }
    const raw=fallback||global.GameData.BIOMES[m.biome]?.preview||'./assets/bg_zd_street.jpg';
    return raw.includes('?')?raw:raw+'?v=v51';
  }
  function amount(g,n){
    return n+'/'+g.target+(g.percent?'%':'');
  }
  function badge(el,medal){
    el.classList.remove('hidden');
    el.classList.toggle('has-merit',!!medal);
    el.innerHTML=stamp;
  }
  function add(el,tag,content,cls){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    node.textContent=content;
    el.appendChild(node);
    return node;
  }
  function brief(m){
    const el=byId('brief-decoration'),row=byId('brief-reward-row');
    row.classList.toggle('from-log',!!m?.replay);
    if (!m?.missionId || m.biome==='art_test'){
      el.classList.add('hidden');
      return;
    }
    const g=log.goal(m),rec=global.SaveManager.state.fieldMarks[m.missionId],done=rec?.[0]>=g.target;
    badge(el,done);
    const text=add(el,'div','');
    const header=log.text(g,lang());
    el.setAttribute('aria-label',(done?(ru()?'Медаль получена':'Medal earned'):(ru()?'За медаль':'For a medal'))+' · '+header);
    const number=rec?amount(g,rec[0]):(g.percent?g.target+'%':'×'+g.target);
    add(text,'b',header+' · '+number);
    add(text,'span',tip(m,g));
    if (m.replay){
      byId('brief-reward-lbl').textContent=ru()?'Повтор · только добыча':'Replay · loot only';
      byId('btn-accept-mission').textContent=ru()?'Повторить →':'Replay →';
    }
  }
  function pause(e){
    const el=byId('pause-decoration'),p=log.summary(e,false);
    if (!p?.goal || e.dayConfig.biome==='art_test' || e.shore && !e.isReplay){
      el.classList.add('hidden');
      return;
    }
    const g=p.goal;
    badge(el,p.score>=g.target);
    add(el,'span',log.text(g,lang())+'  '+amount(g,p.score));
    add(el,'small',tip(e.dayConfig,g));
  }
  function report(res){
    const el=byId('report-decoration'),p=res.performance;
    if(!p?.goal){
      el.classList.add('hidden');
      return;
    }
    badge(el,p.earned);
    el.classList.toggle('new-merit',p.first);
    const g=p.goal,stat=log.text(g,lang());
    const pier=global.GameEngine.shore;
    const label=p.first?(ru()?'Новая медаль':'New medal'):p.earned?(ru()?'Медаль':'Medal'):(ru()?'За медаль':'For a medal');
    const text=add(el,'div','');
    add(text,'b',label);
    add(text,'span',stat+'  '+amount(g,p.score));
    if (!pier){
      const metric=add(el,'div','','report-extra');
      const personal=global.SaveManager.state.fieldMarks[res.missionId];
      const showTime=g.key==='best'||(p.faster && !p.streak);
      add(metric,'b',showTime?(p.faster?(ru()?'Новый рекорд':'New best'):(ru()?'Лучшее время':'Best time')):
        (p.streak?(ru()?'Новая серия':'New streak'):(ru()?'Лучшая серия':'Best streak')));
      add(metric,'span',showTime?time(personal?.[2]||p.time):'×'+p.best);
    }
    if(pier){
      byId('pier-score').textContent=ru()?('Бочкой ×'+pier.barrelKills+'    За залп ×'+pier.bestVolley):
        ('Barrel ×'+pier.barrelKills+'    Best blast ×'+pier.bestVolley);
    }
  }
  function history(){
    const book=[],data=global.GameData,s=global.SaveManager.state;
    let count=0,total=0,marks=0;
    for(const entry of data.DAYS){
      const day=entry.day||book.length+1;
      const all=data.getDayMissions(day);
      total+=all.length;
      const rows=all.filter(m=>log.canReplay(m,s));
      if(!rows.length)continue;
      count+=rows.length;
      const earned=rows.filter(m=>s.fieldMarks[m.missionId]?.[0]>=log.goal(m).target).length;
      marks+=earned;
      book.push({day,rows,earned});
    }
    return {book,count,total,marks};
  }
  function refresh(n,max){
    const b=byId('btn-signals'),h=history();
    b.classList.toggle('hidden',!h.count&&!n);
    b.querySelector('span').textContent=ru()?'Журнал':'Journal';
    b.title=ru()?'Повторы и записи эфира':'Mission replays and radio log';
    byId('journal-runs').textContent=(ru()?'Повторы  ':'Replays  ')+h.count+'/'+h.total;
    byId('journal-runs').disabled=!h.count;
    byId('journal-fleet').textContent=(ru()?'Эфир  ':'Radio  ')+n+'/'+max;
    const tally=byId('journal-tally');
    badge(tally,true);
    add(tally,'span',h.marks+'/'+h.total);
    tally.title=ru()?'Собрано медалей':'Medals earned';
  }
  function select(kind){
    const modal=byId('modal-signals'),runs=kind==='runs';
    byId('journal-runs').setAttribute('aria-pressed',String(runs));
    byId('journal-fleet').setAttribute('aria-pressed',String(!runs));
    modal.dataset.page=kind;
    byId('signals-title').textContent=runs?(ru()?'Журнал':'Journal'):(ru()?'Бумажный флот':'Paper fleet');
    modal.querySelector('article').classList.toggle('hidden',runs);
    byId('journal-pages').classList.toggle('hidden',!runs);
  }
  function page(entry){
    const deck=byId('journal-pages');
    const s=global.SaveManager.state;
    deck.replaceChildren();
    for(const m of entry.rows){
      const g=log.goal(m),rec=s.fieldMarks[m.missionId],done=rec?.[0]>=g.target;
      const stars=s.missionStars[m.missionId];
      const button=add(deck,'button','','old-run');
      button.type='button';
      button.dataset.id=m.missionId;
      const pic=add(button,'span','','log-photo');
      const img=add(pic,'img','');
      img.alt='';
      img.src=photo(m);
      if(stars)add(pic,'small','★'.repeat(Math.min(3,stars))+'☆'.repeat(Math.max(0,3-stars)));
      const text=add(button,'div','');
      const name=m.storyTitle?.[lang()]||m.storyTitle?.ru||global.GameData.STAGE_TITLES[m.biome][lang()];
      add(text,'strong',name);
      const hasStats=rec&&(ru()?'Серия ×':'Streak ×')+rec[1]+'   ·   '+time(rec[2]);
      add(text,'small',hasStats||(ru()?'Нет записей о бое':'No battle stats yet'));
      const goal=add(text,'div','','log-medal');
      badge(goal,done);
      add(goal,'span',log.text(g,lang())+'  '+amount(g,rec?.[0]||0));
      const arr=add(button,'b','→','log-arrow');
      arr.setAttribute('aria-hidden','true');
      button.onclick=()=>{
        global.GameUI._playUi('tap');
        byId('modal-signals').classList.add('hidden');
        global.GameUI.openMissionBriefing({...m,replay:true});
      };
    }
    deck.scrollTop=0;
  }
  function open(day){
    const h=history();
    if(!h.count)return global.Transmissions.open();
    select('runs');
    const modal=byId('modal-signals'),nav=modal.querySelector('nav');
    nav.replaceChildren();
    const choose=entry=>{
      global.FieldJournal.day=entry.day;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(+b.dataset.day===entry.day));
      page(entry);
    };
    for(const entry of h.book){
      const btn=add(nav,'button',(ru()?'День ':'Day ')+String(entry.day).padStart(2,'0'));
      btn.type='button';
      btn.dataset.day=entry.day;
      add(btn,'small',entry.earned+'/'+entry.rows.length);
      btn.onclick=()=>{global.GameUI._playUi('tap');choose(entry);};
    }
    choose(h.book.find(d=>d.day===day)||h.book[h.book.length-1]);
    modal.querySelector('aside').textContent=ru()?
      'В повторе остаётся добыча. Сюжет и награда за задание не меняются.':
      'Keep the loot. Replays do not change story progress or repeat mission rewards.';
    modal.classList.remove('hidden');
    nav.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'});
  }
  global.FieldJournal={open,select,refresh,brief,photo,pause,report};
})(window);
