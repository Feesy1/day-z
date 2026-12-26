(function (global) {
  'use strict';
  // Optional story thread. Missed broadcasts follow the player to the next suitable arena.
  const calls = [
    ['Четвёртый причал','Pier four','Здесь Лида, диспетчер паромной. У меня в будке одиннадцать человек. Самому младшему сегодня шесть. Кто-нибудь слышит?', 'Lida, ferry dispatch. Eleven people in my booth. The youngest turned six today. Is anyone out there?'],
    ['Бумажный флот','Paper fleet','У именинника есть план. Он складывает из билетов кораблики и спускает их на воду. На каждом я пишу наш адрес.', 'The birthday boy has a plan. He folds boats out of ferry tickets and floats them downriver. I write our address on each one.'],
    ['Два огонька','Two lights','Напротив нас дважды моргнул фонарь. Мы ответили. Теперь на том берегу каждую ночь горит свет.', 'A lamp blinked twice across the river. We blinked back. Now that shore lights up every night.'],
    ['Дежурный','Night shift','Это Грач с литейной. Поймал ваш кораблик у водозабора. У нас есть старый буксир. Дайте мне пару дней.', 'Rook at the foundry. Caught your paper boat in the intake. We have an old tug. Give me a couple of days.'],
    ['Пуск','Ignition','Движок завёлся. Заодно проснулся весь цех. Будем спускаться по течению в тишине, на последней миле заведёмся снова.', 'The engine works. Woke the whole foundry, too. We’ll drift down in silence and restart for the last mile.'],
    ['Белая простыня','White sheet','Лида, на пристани всё затянуло дымом. Вывеси что-нибудь белое, когда услышишь три коротких гудка.', 'Lida, the pier is buried in smoke. Hang out something white when you hear three short blasts.'],
    ['Три гудка','Three blasts','Слышу вас! У нас только красная штора. Вон она, на крыше. Держитесь правее, под водой обломки моста.', 'I hear you! All we have is a red curtain. Look on the roof. Keep right, the bridge wreckage is just below the surface.'],
    ['Перекличка','Roll call','Все на борту. Пересчитала трижды. Теперь у нас двенадцать пассажиров. На палубе обнаружился рыжий кот.', 'Everyone aboard. I counted three times. Twelve passengers now. We found a ginger cat on deck.'],
    ['Обратный рейс','Return trip','Паромная снова в эфире. Если видите на воде бумажный кораблик, зажгите два огонька. Мы за вами вернёмся.', 'Ferry dispatch is back on air. If you see a paper boat, turn on two lights. We’ll come back for you.']
  ];
  const limit = day => day < 3 ? 0 : day < 9 ? 3 : day < 19 ? 6 : calls.length;
  const count = () => Math.min(calls.length, Math.max(0, Math.floor(Number(global.SaveManager.state.signals) || 0)));
  const russian = () => global.I18n.getLang() === 'ru';
  const channel = n => 'FM  ' + (94.1 + n*.4).toFixed(1);
  const range = 108;
  const seconds = 2.4;
  function setup(e) {
    e.relay = null;
    e.receiver = e.dayConfig?.missionId === 'd1_m1' ? { x:e.evacX, progress:0, goal:true } : null;
    const cfg = e.dayConfig;
    if (!cfg || e.mode !== 'campaign' || cfg.biome === 'art_test') return;
    const n = count();
    if (n >= limit(cfg.day) || ['boss','subway_train','convoy'].includes(cfg.type)) return;
    const dir = cfg.type === 'defend' ? -1 : 1;
    const objects = [...e.barrels, ...e.streetHazards, ...e.nests, ...e.bioCases];
    let x = e.player.x + dir * 365;
    for (let i=0; i<10; i++) {
      if (!objects.some(obj => Math.abs(obj.x-x) < (obj.kind ? 245 : 130))) break;
      x += dir*100;
    }
    e.relay = { index:n, x, progress:0, received:false, tuned:false };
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
    if (!r || r.received || e.ended || e.player.hp <= 0) return;
    const inside = Math.abs(e.player.x-r.x) <= range;
    if (!inside) {
      r.progress = Math.max(0, r.progress - dt*.12);
      r.tuned = false;
      return;
    }
    if (!r.tuned) global.AudioEngine.playRelay(false);
    r.tuned = true;
    r.progress = Math.min(1,r.progress+dt/seconds);
    if (r.progress < 1) return;
    r.received = true;
    global.SaveManager.state.signals = r.index+1;
    const hp = Math.min(e.player.maxHp-e.player.hp,Math.ceil(e.player.maxHp*.18));
    e.player.hp += hp;
    global.SaveManager.addGems(1);
    global.AudioEngine.playRelay(true);
    global.VfxSystem.spawnRing(r.x,e.groundY-40,136,'#81f5ce');
    const text = '+1 ◆' + (hp ? '   +' + hp + (russian()?' ОЗ':' HP') : '');
    global.VfxSystem.addText(r.x,e.groundY-162,text,'#96ffdf',true);
    global.EventBus.emit('mission:radio', {
      sender:channel(r.index) + '  /  ' + calls[r.index][russian()?0:1],
      text:calls[r.index][russian()?2:3], portrait:'./assets/prop_field_radio.webp'
    });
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
    if (!r || r.received) return '';
    const delta = r.x - e.player.x;
    if (Math.abs(delta) > range + 68) return '';
    if (Math.abs(delta) > range) {
      const text = russian() ? 'К рации' : 'Radio';
      return delta < 0 ? '←  ' + text : text + '  →';
    }
    const left = Math.ceil((1 - r.progress) * seconds * 10) / 10;
    return channel(r.index) + (russian() ? '  ·  Оставайся рядом ' + left.toFixed(1).replace('.', ',') + ' с'
      : '  ·  Stay close for ' + left.toFixed(1) + ' s');
  }

  // The receiver sits slightly upstage of the walking line. Only its dial
  // is powered. The tuning radius and sweep appear as Alex approaches it.
  function fieldRadio(ctx, e, r, distance) {
    const img = global.GameRenderer.images.prop_field_radio;
    const active = !r.received;
    const near = r.goal ? 1 : Math.max(0, Math.min(1, (252 - distance) / 120));
    const wave = .5 + .5 * Math.sin(e.time * 3.8);
    const x = -39, y = -92, w = 78, h = 84;
    const circle = (rx, ry, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(0, -6, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    if (img && !global.GameData.BIOMES[e.biomeKey]?.indoor) {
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
    circle(54, 8, '#03071257');
    circle(40, 5, '#060a10c4');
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
    if (e.shore) {
      const px = e.shore.start + 148;
      if (px > e.cameraX-65) paperBoat(ctx,px,e.groundY+43,e.time,true);
    }
    const r = e.relay || e.receiver;
    if (!r || Math.abs(r.x-e.cameraX-e.viewWidth/2)>e.viewWidth/2+160) return;
    ctx.save();
    ctx.translate(r.x, e.groundY);
    fieldRadio(ctx, e, r, Math.abs(e.player.x - r.x));
    if (r.received) paperBoat(ctx, 55, 0, e.time, false);
    ctx.restore();
  }

  function refresh() {
    const b = document.getElementById('btn-signals');
    const n=count(), day=global.SaveManager.state.unlockedDay;
    b.classList.toggle('hidden',day<3);
    b.querySelector('span').textContent=(russian()?'Эфир ':'Radio ')+ n + ' / ' + calls.length;
  }

  function open() {
    const ru=russian(), n=count(), day=global.SaveManager.state.unlockedDay;
    const modal=document.getElementById('modal-signals');
    const panel=modal.querySelector('article');
    const list=modal.querySelector('nav');
    list.replaceChildren();
    modal.querySelector('h2').textContent=ru?'Бумажный флот':'Paper fleet';
    const buttons=[];
    const show = i => {
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      panel.querySelector('small').textContent=channel(i);
      panel.querySelector('h3').textContent=calls[i][ru?0:1];
      panel.querySelector('p').textContent=calls[i][ru?2:3];
      panel.querySelector('footer').textContent=ru?'Сигнал записан   +1 ◆':'Signal recorded   +1 ◆';
      global.AudioEngine.playRelay(false);
    };
    calls.forEach((entry,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.textContent=String(i+1).padStart(2,'0')+'   '+(i<n?entry[ru?0:1]:channel(i));
      b.disabled=i>=n;
      b.addEventListener('click',()=>show(i));
      list.appendChild(b);buttons.push(b);
    });
    if (n) show(n-1);
    else {
      panel.querySelector('small').textContent=channel(0);
      panel.querySelector('h3').textContent=ru?'Кто-то в эфире':'Someone is broadcasting';
      panel.querySelector('p').textContent=ru?'Найди приёмник на ящике. У него светится зелёная шкала. Оставайся в круге до конца записи.':'Find the radio on a crate with a glowing green dial. Stay in the circle until the recording ends.';
      panel.querySelector('footer').textContent=ru?'Каждая запись даёт 1 ◆ и лечит до 18% здоровья.':'Each recording grants 1 ◆ and heals up to 18% health.';
    }
    modal.querySelector('aside').textContent=n===calls.length
      ? (ru?'Все записи собраны':'All recordings found')
      : n>=limit(day) ? ((ru?'Следующий сигнал в день ':'Next signal on day ')+(n<6?9:19))
      : (ru?'Подойди к приёмнику, чтобы увидеть круг':'Move closer to the radio to see the circle');
    modal.classList.remove('hidden');
    buttons[Math.max(0,n-1)].scrollIntoView({block:'nearest'});
  }
  global.Transmissions = {setup,update,draw,refresh,open,hint};
})(window);
