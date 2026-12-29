(function (global) {
  'use strict';
  // Optional story thread. Missed broadcasts follow the player to the next suitable arena.
  const calls = [
    {
      day: 4, title: ['Четвёртый причал', 'Pier four'],
      brief: ['Это Лида с паромной. Нас одиннадцать. Кто-нибудь слышит?', 'Lida at the ferry. Eleven of us here. Anyone out there?'],
      full: ['Здесь Лида, диспетчер паромной. У меня в будке одиннадцать человек. Самому младшему сегодня шесть. Кто-нибудь слышит?',
        'Lida, ferry dispatch. Eleven people in my booth. The youngest turned six today. Is anyone out there?']
    },
    {
      day: 6, title: ['Бумажный флот', 'Paper fleet'],
      brief: ['Спускаем на воду кораблики. На каждом наш адрес.', 'We’re floating paper boats. Our address is on each one.'],
      full: ['У именинника есть план. Он складывает из билетов кораблики и спускает их на воду. На каждом я пишу наш адрес.',
        'The birthday boy has a plan. He folds boats out of ferry tickets and floats them downriver. I write our address on each one.']
    },
    {
      day: 8, title: ['Два огонька', 'Two lights'],
      brief: ['Мы видели ваши два огонька. Теперь вы не одни.', 'We saw your two lights. You’re not alone anymore.'],
      full: ['Напротив нас дважды моргнул фонарь. Мы ответили. Теперь на том берегу каждую ночь горит свет.',
        'A lamp blinked twice across the river. We blinked back. Now that shore lights up every night.']
    },
    {
      day: 9, title: ['Дежурный', 'Night shift'],
      brief: ['Это Грач. Поймал ваш кораблик. У нас есть буксир.', 'Rook here. Found your paper boat. We’ve got a tug.'],
      full: ['Это Грач с литейной. Поймал ваш кораблик у водозабора. У нас есть старый буксир. Дайте мне пару дней.',
        'Rook at the foundry. Caught your paper boat in the intake. We have an old tug. Give me a couple of days.']
    },
    {
      day: 13, title: ['Пуск', 'Ignition'],
      brief: ['Мотор завёлся. До пристани пойдём по течению.', 'Engine’s running. We’ll drift down to the pier.'],
      full: ['Движок завёлся. Заодно проснулся весь цех. Будем спускаться по течению в тишине, на последней миле заведёмся снова.',
        'The engine works. Woke the whole foundry, too. We’ll drift down in silence and restart for the last mile.']
    },
    {
      day: 16, title: ['Белая простыня', 'White sheet'],
      brief: ['Лида, после трёх гудков вывеси что-нибудь белое.', 'Lida, hang out something white after three blasts.'],
      full: ['Лида, на пристани всё затянуло дымом. Вывеси что-нибудь белое, когда услышишь три коротких гудка.',
        'Lida, the pier is buried in smoke. Hang out something white when you hear three short blasts.']
    },
    {
      day: 19, title: ['Три гудка', 'Three blasts'],
      brief: ['Слышу вас! Ищите красную штору на крыше.', 'I hear you! Look for a red curtain on the roof.'],
      full: ['Слышу вас! У нас только красная штора. Вон она, на крыше. Держитесь правее, под водой обломки моста.',
        'I hear you! All we have is a red curtain. Look on the roof. Keep right, the bridge wreckage is just below the surface.']
    },
    {
      day: 23, title: ['Перекличка', 'Roll call'],
      brief: ['Все на борту. Нас теперь двенадцать, если считать кота.', 'All aboard. Twelve of us now, counting the cat.'],
      full: ['Все на борту. Пересчитала трижды. Теперь у нас двенадцать пассажиров. На палубе обнаружился рыжий кот.',
        'Everyone aboard. I counted three times. Twelve passengers now. We found a ginger cat on deck.']
    },
    {
      day: 28, title: ['Обратный рейс', 'Return trip'],
      brief: ['Зажгите два огонька. Мы за вами вернёмся.', 'Turn on two lights. We’ll come back for you.'],
      full: ['Паромная снова в эфире. Если видите на воде бумажный кораблик, зажгите два огонька. Мы за вами вернёмся.',
        'Ferry dispatch is back on air. If you see a paper boat, turn on two lights. We’ll come back for you.']
    }
  ];
  const eligible = cfg => !['boss', 'subway_train', 'convoy'].includes(cfg.type);
  const count = () => Math.min(calls.length, Math.max(0, Math.floor(Number(global.SaveManager.state.signals) || 0)));
  const russian = () => global.I18n.getLang() === 'ru';
  const channel = n => 'FM  ' + (94.1 + n*.4).toFixed(1);
  const range = 108;
  const seconds = 2.4;
  const approach = range + 68;
  function underPressure(e) {
    const x = e.player.x;
    return e.hurtFlash > 0 || e.player.burnTimer > 0 ||
      e.zombies?.some(z => z && !z._dead && z.hp > 0 &&
        (Math.abs(z.x-x) < 225 || (z.spit && Math.abs(z.spit.x-x) < 100))) ||
      e.enemyProjectiles?.some(p => p && (Math.abs(p.x-x) < 225 || Math.abs(p.targetX-x) < 100));
  }

  function visible(id) {
    const node = global.document?.getElementById(id);
    return node && !node.classList.contains('hidden');
  }

  // Require continuous silence. A tactical call may be queued just behind a banner.
  function broadcast(e, r, dt) {
    if (!r.pending) return;
    if (underPressure(e) || e.blackoutFlickerTimer > 0 ||
        (e._scheduledBlackoutAt > 0 && e._scheduledBlackoutAt <= e.elapsed + 4.5) ||
        e._radioEvents?.some(ev => ev.t <= e.elapsed + 4.5) ||
        visible('hud-banner') || visible('hud-radio')) {
      r.quiet = 0;
      return;
    }
    r.quiet += dt;
    if (r.quiet < .5) return;
    r.pending = false;
    const call = calls[r.index], lang = russian() ? 0 : 1;
    global.EventBus.emit('mission:radio', {
      sender:channel(r.index) + '  /  ' + call.title[lang],
      text:call.brief[lang], portrait:'./assets/prop_field_radio.webp'
    });
  }

  function playback(e,dt){
    const t=e.journey;
    if(!t.tape)return;
    const r=t.tape,call=calls[r.n-1];
    if(!call){t.tape=null;return;}
    // A receiver can be crossed under fire. Save its message and use the
    // normal single-line story slot after the firefight, even across a gate.
    const raid=t.raid;
    const ahead=t.push?.cables?.find(b=>!b.passed);
    const onWire=e.night?.high||ahead&&ahead.x-e.player.x<728;
    const busy=!e.onRoad&&(onWire||raid?.at!=null&&raid.phase!=='clear'||
      e.generator?.dynamo&&e.generator.dynamo.phase!=='charge');
    if(t.cue?.station===r.n){
      if(busy){t.cue=null;r.quiet=0;return;}
      if(!visible('hud-banner')&&!visible('hud-radio')&&!t.locked)r.seen+=dt;
      if(r.seen>=Math.min(2.42,r.duration*.74)){
        t.tape=null;
        if(global.SaveManager.state.journey)global.SaveManager.state.journey.tape=0;
      }
      return;
    }
    const blocked=e.atExit||busy||e._finish||e.getActiveBoss()||t.locked||t.cue||e.trainBrakeState==='warn'||
      t.approach?.trigger!=null||underPressure(e)||e.blackoutFlickerTimer>0||
      visible('hud-banner')||visible('hud-radio')||
      e.onRoad && (!t.line||t.site-e.player.x<735)||
      !e.onRoad && e._radioEvents?.some(ev=>ev.t>=e.elapsed&&ev.t<e.elapsed+3);
    if(blocked){r.quiet=0;return;}
    r.quiet+=dt;
    if(r.quiet<.48)return;
    const i=russian()?0:1;
    const line=channel(r.n-1)+'  ·  '+call.brief[i];
    r.duration=Math.max(3.21,Math.min(4.79,line.length*.068));
    global.Journey.cue(e,call.title[i],line,r.duration);
    t.cue.station=r.n;
    t.lastCall=r.n;
    global.EventBus.emit('journey:listen',{index:r.n-1});
  }
  function brief(n,ru){
    const call=calls[n-1];
    return call?channel(n-1)+'  ·  '+call.brief[ru?0:1]:'';
  }
  function setup(e) {
    e.relay = null;
    e.receiver = e.dayConfig?.missionId === 'd1_m1' ? { x:e.evacX, progress:0, goal:true } : null;
    const cfg = e.dayConfig;
    if (!cfg || e.journey?.post.ferry || e.isReplay || e.mode !== 'campaign' || cfg.biome === 'art_test') return;
    const n = count();
    if (!calls[n] || cfg.day < calls[n].day || !eligible(cfg)) return;
    const dir = cfg.type === 'defend' ? -1 : 1;
    const objects = [...e.barrels, ...e.streetHazards, ...e.nests, ...e.bioCases];
    let x = e.player.x + dir * 365;
    for (let i=0; i<10; i++) {
      if (!objects.some(obj => Math.abs(obj.x-x) < (obj.kind ? 245 : 130))) break;
      x += dir*100;
    }
    e.relay = { index:n, x, progress:0, received:false, tuned:false,
      near:false, away:0, arrowLeft:2.2, dwell:0, dangerHold:0 };
  }

  function boatSide(e, x) {
    const side = e.player.x < x ? 1 : -1;
    // The folded ticket lands 68 px away and needs another 27 px for its bow.
    const blocked = (obj, halfWidth) => {
      const gap = side * (obj.x - x);
      return gap > 0 && gap < halfWidth + 100;
    };
    const occupied = e.nests.some(n => !n.destroyed && blocked(n, 111)) ||
      e.streetHazards.some(h => !h.exploded && blocked(h, h.kind === 'alarm_car' ? 180 : 96)) ||
      e.bioCases.some(c => !c.collected && blocked(c, 38)) ||
      e.barrels.some(b => !b.exploded && blocked(b, 31));
    return occupied ? -side : side;
  }

  function update(e, dt) {
    const r = e.relay;
    if (e.receiver) {
      const radio = e.receiver;
      const d = radio.x - e.player.x;
      radio.progress = Math.max(0, Math.min(1,1 - (d-35)/500));
      if (d < 420 && !radio.tuned) {
        radio.tuned = true;
        global.AudioEngine.playRelay(false);
      }
    }
    if (!r || e.ended || e.player.hp <= 0) return;
    if (r.received) return e.journey ? undefined : broadcast(e, r, dt);
    const distance = Math.abs(e.player.x-r.x);
    // Let Alex hover at the edge without flashing the arrow or retriggering the chime.
    if (distance <= approach) r.near = true;
    if (r.near && distance > approach + 32) {
      r.near = false;
      r.arrowLeft = 0;
    }
    if (r.near) {
      r.away = 0;
      r.arrowLeft = Math.max(0, r.arrowLeft - dt);
      r.dangerHold = underPressure(e) ? .65 : Math.max(0, r.dangerHold - dt);
    } else {
      r.away += dt;
    }
    if (distance > range) {
      r.dwell = 0;
      r.progress = Math.max(0, r.progress - dt*.12);
      if (r.away >= 2.5 && !r.progress) {
        r.tuned = false;
        r.arrowLeft = 2.2;
      }
      return;
    }
    if (!r.tuned) global.AudioEngine.playRelay(false);
    r.tuned = true;
    r.dwell += dt;
    const pass=e.journey?Math.max(0,(range-distance)/(range-40)):0;
    r.progress=Math.min(1,Math.max(pass,r.progress+dt/seconds));
    if (r.progress < 1) return;
    r.received = true;
    r.receivedAt = e.time;
    r.boatDir = boatSide(e, r.x);
    if(count()>r.index)return;
    global.SaveManager.state.signals = r.index+1;
    if(e.journey){
      const n=r.index+1;
      e.journey.tape={n,seen:0,quiet:0};
      if(global.SaveManager.state.journey)global.SaveManager.state.journey.tape=n;
    }
    const hp = Math.min(e.player.maxHp-e.player.hp,Math.ceil(e.player.maxHp*.18));
    e.player.hp += hp;
    global.SaveManager.addGems(1);
    global.AudioEngine.playRelay(true);
    global.VfxSystem.spawnRing(r.x,e.groundY-40,136,'#81f5ce');
    const text = '+1 ◆' + (hp ? '   +' + hp + (russian()?' ОЗ':' HP') : '');
    global.VfxSystem.addText(r.x,e.groundY-162,text,'#96ffdf',true);
    r.pending = !e.journey;
    r.quiet = 0;
  }

  // A folded ferry ticket on the pier foreshadows Lida's first transmission.
  function paperBoat(ctx,x,y,t,floating) {
    ctx.save();
    ctx.translate(x + (floating ? Math.sin(t*.8)*9 : 0),y);
    if (floating) {
      ctx.strokeStyle = '#b1e2f5';ctx.lineWidth = 1.4;
      for (let i=0; i<2; i++) {
        const a = (t*.54+i*.5)%1;
        ctx.globalAlpha = (1-a)*.64;
        ctx.beginPath();ctx.ellipse(0,0,24+a*27,4+a*6,0,.4,5.75);ctx.stroke();
      }
      ctx.globalAlpha=1;
      ctx.translate(0,Math.sin(t*2.7)*1.5);
      ctx.rotate(.055*Math.sin(t*2));
    }
    const fold = (a,b,c,d,e,f,fill) => {
      ctx.fillStyle = fill;ctx.strokeStyle='#2e303d';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineTo(e,f);
      ctx.closePath();ctx.fill();ctx.stroke();
    };
    fold(-14,-4,1,-25,14,-4,'#ffe9b2');
    fold(1,-25,15,-5,2,-4,'#b5865c');
    fold(-27,-13,-15,1,14,1,'#eee4c6');
    fold(-14,1,27,-14,15,1,'#fbedd1');
    ctx.fillStyle='#a42e1e';ctx.fillRect(11,-6,5,3);
    ctx.restore();
  }

  function hint(e) {
    const r = e.relay;
    if (e.journey?.raid || !r || r.received || !r.near || r.dangerHold > 0) return '';
    const delta = r.x - e.player.x;
    if (Math.abs(delta) > range) {
      if (r.tuned || !r.arrowLeft) return '';
      const text = russian() ? 'К рации' : 'Radio';
      return delta < 0 ? '←  ' + text : text + '  →';
    }
    if (e.journey||r.dwell<.15)return '';
    const left = Math.ceil((1 - r.progress) * seconds);
    return (russian() ? 'Оставайся у рации · ' + left + ' с' : 'Stay by the radio · ' + left + ' s');
  }

  // The receiver sits slightly upstage of the walking line. Only its dial
  // is powered. The tuning radius and sweep appear as Alex approaches it.
  function fieldRadio(ctx, e, r, distance) {
    const img = global.GameRenderer.images.prop_field_radio;
    const active = !r.received;
    const near = r.goal ? 1 : Math.max(0, Math.min(1, (252 - distance) / 120));
    const wave = .5 + .5 * Math.sin(e.time * 3.8);
    const x = -39, y = -92, w = 78, h = 84;
    if (img && !global.GameData.BIOMES[e.biomeKey]?.indoor && global.ArtQuality?.get().reflections === 'full') {
      // Broken, compressed reflection of the wooden box on wet asphalt.
      ctx.save();
      ctx.translate(0, -8);
      ctx.scale(1, -.31);
      ctx.globalAlpha = .17;
      ctx.beginPath();
      ctx.rect(-37, -26, 73, 23);
      ctx.rect(-29, -45, 54, 14);
      ctx.rect(-18, -56, 44, 5);
      ctx.clip();
      ctx.drawImage(img, x + 1, -h, w, h);
      ctx.restore();
    }
    const shadow = global.GameRenderer._getSoftShadowSprite();
    ctx.drawImage(shadow, -62, -16, 124, 20);
    ctx.drawImage(shadow, -43, -11, 86, 10);
    if (active && near > 0) {
      ctx.save();
      ctx.globalAlpha = near;
      const radius = r.goal ? 46 : range;
      const depth = r.goal ? 10 : 14;
      const sweep = (color, thickness, amount) => {
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, depth, 0, .5 * Math.PI, (.5 + amount * 2) * Math.PI);
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.stroke();
      };
      ctx.lineCap = 'round';
      ctx.setLineDash([17, 7]);
      sweep('rgba(127,239,188,' + (.42 + wave * .15) + ')', 1.65, 1);
      ctx.setLineDash([]);
      if (r.progress > 0 && !r.goal) sweep('#afeac6', 3, r.progress);
      ctx.restore();
    }
    if (!img) return;
    ctx.drawImage(img, x, y, w, h);
    const dx = x + .586 * w, dy = y + .526 * h;
    if (!active) {
      ctx.fillStyle = '#202f2cd9';
      ctx.fillRect(dx - 8.5, dy - 2, 17, 4);
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .38 + .29 * wave + near * .23;
    const lamp = ctx.createRadialGradient(dx, dy, 0, dx, dy, 15);
    lamp.addColorStop(0, '#98fa96b0');
    lamp.addColorStop(.55, '#67ee9859');
    lamp.addColorStop(1, '#5cdb8900');
    ctx.fillStyle = lamp;
    ctx.fillRect(dx - 15, dy - 15, 30, 30);
    ctx.restore();
  }

  function draw(ctx,e) {
    const r = e.relay || e.receiver;
    if (!r || Math.abs(r.x-e.cameraX-e.viewWidth/2)>e.viewWidth/2+160) return;
    ctx.save();
    ctx.translate(r.x, e.groundY);
    fieldRadio(ctx, e, r, Math.abs(e.player.x - r.x));
    if (r.received) {
      // The ticket slips off the receiver on the side away from Alex's boots.
      const u = Math.min(1, (e.time - r.receivedAt) / .72);
      const x = r.boatDir * (68 - 46 * (1-u) ** 2);
      const y = -68 * (1-u*u);
      ctx.save();
      ctx.globalAlpha *= .18 + .82 * u*u;
      ctx.drawImage(global.GameRenderer._getSoftShadowSprite(), x-31, -5, 62, 11);
      ctx.restore();
      ctx.translate(x, y);
      if (u < 1) {
        ctx.globalAlpha *= Math.min(1, u * 7);
        ctx.rotate(r.boatDir * .22 * Math.sin(u*Math.PI*3));
      }
      paperBoat(ctx, 0, 0, e.time, false);
    }
    ctx.restore();
  }

  function refresh() {
    global.FieldJournal.refresh(count(), calls.length);
  }

  function nextSignal(n, day, ru) {
    if (!calls[n]) return ru ? 'Все записи собраны' : 'All recordings found';
    const lastDay = global.GameData.DAYS.length;
    for (let d = Math.max(day, calls[n].day); d <= lastDay; d++) {
      const m = global.SaveManager.getRemainingDayMissions(d).find(eligible);
      if (m) return ru ? 'Рация · день ' + d + ', этап ' + (m.slot + 1)
                       : 'Radio · day ' + d + ', stage ' + (m.slot + 1);
    }
    // Missed transmissions can also be found on patrol.
    return ru?'Ищи зелёную шкалу рации на пути дозора':'Look for a green radio dial on patrol';
  }

  function open() {
    const ru=russian(), n=count(), day=global.SaveManager.state.unlockedDay;
    const modal=document.getElementById('modal-signals');
    const panel=modal.querySelector('article');
    const list=modal.querySelector('nav');
    list.replaceChildren();
    global.FieldJournal.select('fleet');
    const buttons=[];
    const show = i => {
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      panel.querySelector('small').textContent=channel(i);
      panel.querySelector('h3').textContent=calls[i].title[ru?0:1];
      panel.querySelector('p').textContent=calls[i].full[ru?0:1];
      panel.querySelector('footer').textContent=ru?'Сигнал записан   +1 ◆':'Signal recorded   +1 ◆';
      global.AudioEngine.playRelay(false);
    };
    calls.forEach((entry,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.textContent=String(i+1).padStart(2,'0')+'   '+(i<n?entry.title[ru?0:1]:channel(i));
      b.disabled=i>=n;
      b.addEventListener('click',()=>show(i));
      list.appendChild(b);buttons.push(b);
    });
    if (n) show(n-1);
    else {
      panel.querySelector('small').textContent=channel(0);
      panel.querySelector('h3').textContent=ru?'Кто-то в эфире':'Someone is broadcasting';
      panel.querySelector('p').textContent=ru?'У рации на ящике светится зелёная шкала. Пройди рядом с ней. Алекс сохранит запись и включит её в затишье.':'Walk past the radio with the green dial. Alex will record the call and play it when the coast is clear.';
      panel.querySelector('footer').textContent=ru?'Каждая запись даёт 1 ◆ и лечит до 18% здоровья.':'Each recording grants 1 ◆ and heals up to 18% health.';
    }
    modal.querySelector('aside').textContent = nextSignal(n, day, ru);
    modal.classList.remove('hidden');
    buttons[Math.max(0,n-1)].scrollIntoView({block:'nearest'});
  }
  global.Transmissions = {setup,update,draw,refresh,open,hint,paperBoat,playback,brief};
})(window);
