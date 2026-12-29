(function (global) {
  'use strict';

  // UI Module 5/5: Victory/Defeat Dossiers, Comic Cutscenes, Daily Tasks/Rewards, Slots & Pause
  const GameUI = global.GameUI = global.GameUI || {};
  Object.assign(GameUI, {
    _ensureDefeatSaved() {
      if (!this.defeatSaved && this.lastResult && !this.lastResult.victory) {
        this.defeatSaved = true;
        global.GameEngine.finalizeDefeatSave(this.lastResult.salvaged || 0);
        this.updateTopBar();
      }
    },

    _stopComicVfxLoop() {
      if (this._comicVfxRaf) {
        cancelAnimationFrame(this._comicVfxRaf);
        this._comicVfxRaf = null;
      }
    },

    openComicCutscene(cfg, onContinue) {
      const modal = document.getElementById('modal-comic');
      if (!modal) {
        if (onContinue) onContinue();
        return;
      }
      const lang = global.I18n.getLang();
      const tagEl = document.getElementById('comic-strip-tag');
      const titleEl = document.getElementById('comic-strip-title');
      const lbl1 = document.getElementById('comic-page-lbl-1');
      const lbl2 = document.getElementById('comic-page-lbl-2');
      const img1 = document.getElementById('comic-panel-img-1');
      const img2 = document.getElementById('comic-panel-img-2');
      const cap1 = document.getElementById('comic-panel-cap-1');
      const cap2 = document.getElementById('comic-panel-cap-2');
      const backBtn = document.getElementById('btn-comic-back-brief');
      const nextBtn = document.getElementById('btn-comic-continue');
      const threatOv = document.getElementById('comic-threat-overlay');

      if (tagEl) tagEl.textContent = cfg.tag || (lang === 'ru' ? 'ДЕНЬ Z • ХРОНИКА' : 'Z-DAY • CHRONICLE');
      if (titleEl) titleEl.textContent = cfg.title || 'ЧАС Z';
      if (lbl1) lbl1.textContent = cfg.pageLbl1 || (lang === 'ru' ? 'СТРАНИЦА 01' : 'PAGE 01');
      if (lbl2) lbl2.textContent = cfg.pageLbl2 || (lang === 'ru' ? 'СТРАНИЦА 02' : 'PAGE 02');

      const p1 = cfg.img1 || './assets/bg_zd_overpass.jpg';
      const p2 = cfg.img2 || p1;
      const setComicImg = (el, src) => {
        if (!el) return;
        const full = src + (src.indexOf('?') >= 0 ? '' : '?v=v51');
        if (el.getAttribute('data-url') === full && el.complete && el.naturalWidth > 0) {
          el.style.opacity = '1';
          return;
        }
        el.setAttribute('data-url', full);
        el.style.opacity = '0';
        el.onload = () => { el.style.opacity = '1'; };
        el.onerror = () => { el.style.opacity = '1'; };
        el.src = full;
        if (el.complete && el.naturalWidth > 0) el.style.opacity = '1';
      };
      setComicImg(img1, p1);
      setComicImg(img2, p2);
      global.BattlePrint.place(cfg.fieldDay,lang);
      if (cap1) cap1.textContent = cfg.cap1 || '';
      if (cap2) cap2.textContent = cfg.cap2 || '';

      modal.classList.toggle('has-mission-dossier', !!cfg.threat);
      if (threatOv) {
        if (cfg.threat) {
          threatOv.classList.toggle('is-debut', !!cfg.threat.isDebut);
          threatOv.classList.remove('hidden');
          const tImg = document.getElementById('comic-threat-fs-img');
          const tBdg = document.getElementById('comic-threat-fs-badge');
          const tNm = document.getElementById('comic-threat-fs-name');
          const tDs = document.getElementById('comic-threat-fs-desc');
          if (tImg) tImg.src = cfg.threat.img + '?v=v100';
          if (tBdg) tBdg.textContent = cfg.threat.badge || '';
          if (tNm) tNm.textContent = cfg.threat.name || '';
          if (tDs) tDs.textContent = cfg.threat.desc || '';
        } else {
          threatOv.classList.add('hidden');
        }
      }

      this._comicContinueCb = onContinue || null;
      this._comicCancelCb = cfg.onCancel || null;

      if (backBtn) {
        if (cfg.onCancel) {
          backBtn.textContent = cfg.cancelText || (lang === 'ru' ? '← НАЗАД' : '← BACK');
          backBtn.classList.remove('hidden');
        } else {
          backBtn.classList.add('hidden');
        }
      }
      if (nextBtn) {
        nextBtn.textContent = cfg.btnText || (lang === 'ru' ? 'ПРОДОЛЖИТЬ →' : 'CONTINUE →');
      }

      this._stopComicVfxLoop();
      modal.classList.remove('hidden');
      document.getElementById('comic-book-spread').scrollTop = 0;
    },

    finishComicCutscene() {
      const modal = document.getElementById('modal-comic');
      if (modal) modal.classList.add('hidden');
      this._comicCancelCb = null;
      const cb = this._comicContinueCb;
      this._comicContinueCb = null;
      if (cb) cb();
    },

    advanceComicPage() {
      this.finishComicCutscene();
    },

    openMissionFullComic(m, onFight, onBackToBriefing) {
      if (!m || !m.day) {
        if (onFight) onFight();
        return;
      }
      const lang = global.I18n.getLang();
      const biome = global.GameData.BIOMES[m.biome] || global.GameData.BIOMES.suburbs;
      const stgTitles = global.GameData.STAGE_TITLES[m.biome] || { ru: 'КРОВАВАЯ УЛИЦА', en: 'THE BLOOD STREET' };
      const locName = stgTitles[lang] || stgTitles.ru;
      const storyHeading = m.storyTitle ? (m.storyTitle[lang] || m.storyTitle.ru) : locName;
      const rawStory = (m.story && (m.story[lang] || m.story.ru)) || '';
      const lines = rawStory.split('\n');
      const narrativePart = lines[0] || rawStory;
      const objectivePart = lines.slice(1).join(' ') || ('📍 ' + locName);

      const dossiers = (global.GameData && global.GameData.THREAT_DOSSIERS) || {};
      const tInfo = m.threatId ? dossiers[m.threatId] : null;
      const threatCfg = tInfo ? {
        isDebut: !!m.isDebut,
        img: tInfo.img,
        badge: m.isDebut
          ? (lang === 'ru' ? '☣ НОВАЯ УГРОЗА В СЕКТОРЕ!' : '☣ NEW MUTANT THREAT!')
          : (lang === 'ru' ? '⚠ ГЛАВНАЯ УГРОЗА МИССИИ' : '⚠ KEY MISSION THREAT'),
        name: tInfo.name[lang] || tInfo.name.ru,
        desc: tInfo.role[lang] || tInfo.role.ru
      } : null;

      const rewardLine = (lang === 'ru' ? 'НАГРАДА: $' : 'REWARD: $') + (m.reward || 0) + '  •  💎 ' + (m.gems || 1);

      this.openComicCutscene({
        tag: (lang === 'ru' ? 'ДЕНЬ ' : 'DAY ') + m.day + (m.stepTag ? ((lang === 'ru' ? ' • ЭТАП ' : ' • STAGE ') + m.stepTag) : '') + ' • 📍 ' + locName,
        title: storyHeading,
        pageLbl1: (lang === 'ru' ? 'СЮЖЕТ • ЭТАП ' : 'STORY • STAGE ') + (m.stepTag || '1/1'),
        pageLbl2: (lang === 'ru' ? 'ДОСЬЕ И ЦЕЛЬ • ' : 'DOSSIER • ') + locName,
        img1: m.comicImg || biome.preview || './assets/bg_zd_street.jpg',
        cap1: narrativePart,
        img2: biome.preview || './assets/bg_zd_street.jpg',
        cap2: objectivePart + '\n' + rewardLine,
        threat: threatCfg,
        btnText: lang === 'ru' ? 'В БОЙ! →' : 'START BATTLE! →',
        cancelText: lang === 'ru' ? '← К БРИФИНГУ' : '← BRIEFING',
        onCancel: onBackToBriefing || null
      }, onFight);
    },

    startPrologueSequence() {
      const lang = global.I18n.getLang();
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ЧАС НУЛЬ' : 'Z-DAY • ZERO HOUR',
        title: lang === 'ru' ? 'ОСАДА КАРАНТИННОГО МОСТА' : 'SIEGE OF THE QUARANTINE BRIDGE',
        img1: './assets/bg_zd_overpass.jpg',
        cap1: lang === 'ru'
          ? '00:04. Тысячи заражённых смели внешний периметр! Карантинный мост пылает под натиском бесконечной орды.'
          : '00:04. Thousands of infected overran the perimeter! The quarantine bridge burns under an endless horde.',
        img2: './assets/comics/panel_convoy.jpg',
        cap2: lang === 'ru'
          ? 'Алекс нашёл у блокпоста ящик с оружием. Пока мост держится, есть время задержать орду.'
          : 'Alex found a weapons crate at the checkpoint. As long as the bridge holds, he can slow the horde.',
        btnText: lang === 'ru' ? 'ПРИНЯТЬ УДАР ОРДЫ! →' : 'HOLD THE BRIDGE! →'
      }, () => {
        this.launchMission({ mode: 'prologue' });
      });
    },

    handlePrologueComplete() {
      const lang = global.I18n.getLang();
      this.mapChapterId = null;
      this.showScreen('journal');
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ДЕНЬ 1' : 'Z-DAY • DAY 1',
        title: lang === 'ru' ? 'ПОРАЖЕНИЕ НА МОСТУ' : 'FALL INTO THE ABYSS',
        img1: './assets/bg_zd_reactor.jpg',
        cap1: lang === 'ru'
          ? 'Чудовищный «Объект Z-0: Бегемот» оказался неуязвим для обычных пуль — одним сокрушительным ударом он прорвал рубеж и обрушил мост!'
          : 'The colossal Project Z-0 Behemoth shrugged off gunfire, shattering the defense line and collapsing the bridge!',
        img2: './assets/comics/panel_riverbank_dawn.jpg',
        cap2: lang === 'ru'
          ? 'Течение вынесло тебя на берег Старого города лишь с табельным пистолетом. Собери убойный арсенал за 30 дней и уничтожь Бегемота Z-0 в его логове!'
          : 'Washed ashore in Old Town with only your sidearm. Build an arsenal across 30 Days and slay Behemoth Z-0!',
        btnText: lang === 'ru' ? 'К КАРТЕ →' : 'CITY MAP →'
      }, () => this.renderCityMap());
    },
    // A combat still pairs with Alex’s journal. The first painting is the
    // fallback when resuming an old save without the original combat frame.
    _getDayStorySpec(dayNum, lang) {
      const P = {
        port:       './assets/bg_art_ref_docks.jpg',
        slaughter:  './assets/bg_art_ref_slaughter.jpg',
        day1:       './assets/comics/panel_day1_street.jpg',
        lab:        './assets/bg_art_ref_lab.jpg',
        plague_doc: './assets/comics/panel_plague_doc.jpg',
        prison:     './assets/bg_art_ref_prison.jpg',
        train:      './assets/bg_art_ref_subway.jpg',
        bio:        './assets/comics/panel_bio_retrieval.jpg',
        convoy:     './assets/comics/panel_convoy.jpg',
        vault:      './assets/bg_zd_reactor.jpg',
        bridge:     './assets/bg_art_ref_overpass.jpg',
        finale:     './assets/comics/panel_riverbank_dawn.jpg',
        foundry:    './assets/bg_art_ref_factory.jpg',
        crypt:      './assets/comics/panel_cemetery_crypt.jpg',
        sniper:     './assets/comics/panel_sniper_rooftop.jpg',
        docks:      './assets/comics/panel_port_docks.jpg',
        fire_chief: './assets/bg_art_ref_factory.jpg',
        commando:   './assets/comics/panel_commando_mortar.jpg',
        tank:       './assets/comics/panel_tank_smash.jpg',
        hive:       './assets/comics/panel_matriarch_hive.jpg',
        warden:     './assets/bg_art_ref_military.jpg',
        butcher:    './assets/comics/panel_butcher_slaughter.jpg',
        general:    './assets/comics/panel_general_ambush.jpg',
        reactor:    './assets/bg_art_ref_reactor.jpg'
      };
      const RU = {
        1: ["ДЕНЬ 1 • ПЕРВАЯ ЧАСТОТА", P.day1, "Из разбитой патрульной машины Алекс вытащил рацию. Сквозь треск пробился женский голос.", P.lab, "Сорок секунд тишины, потом снова та же запись. «Геном-Z». Крыло Б. Два образца. Питание на исходе."],
        2: ["ДЕНЬ 2 • МОКРЫЕ КОРНИ", P.crypt, "Оба образца ушли с дроном. Под последним коконом Алекс нашёл пробитую водопроводную трубу.", P.prison, "На трубе тюремный штамп. Проверю, куда она ведёт. Положил бумажный кораблик сушиться на рацию."],
        3: ["ДЕНЬ 3 • КАРАНТИННОЕ КРЫЛО", P.prison, "Командир ОМОН рухнул у ворот. На связке у него на поясе остался один целый ключ.", P.crypt, "Бирка ещё читается. «Карантин. Вход со старого кладбища». Как раз туда, где погас свет."],
        4: ["ДЕНЬ 4 • ДО КОНЦА ПЕРЕДАЧИ", P.day1, "Генератор на КПП продержался, пока передатчик считывал диск из архива.", P.slaughter, "На плане под скотобойней целый склад. Если там остался хладагент, успею спасти сыворотку."],
        5: ["ДЕНЬ 5 • ЗА ЛЕДЯНОЙ ДВЕРЬЮ", P.butcher, "Мясник упал. Алекс выдернул из двери тесак и поддел им крышку ближайшего ящика.", P.docks, "Внутри карабин, запасной магазин и билет на речной трамвай. На крышке мелом выведен номер причала."],
        6: ["ДЕНЬ 6 • ПОСЛЕДНИЙ ВАГОН", P.train, "Алекс миновал засаду на пристани. За поворотом состав вышел из тоннеля на южную ветку.", P.bridge, "Из последнего вагона видно эстакаду. В хранилище горит свет. У холодильников ещё есть питание."],
        7: ["ДЕНЬ 7 • ДВА ОБРАЗЦА", P.fire_chief, "Бригадир больше не преграждал путь. Огонь добрался до стеллажей, но холодильник уцелел.", P.lab, "Вставил оба образца в анализатор. Споры одинаковые. Судя по схеме, источник под заводом."],
        8: ["ДЕНЬ 8 • ПОД ПОЛОМ", P.lab, "Когда лопнул последний кокон, из пролома в полу потянуло горячим воздухом.", P.sniper, "Дозорный с крыши разглядел в тоннеле целую стаю. Говорит, они все бегут от чего-то."],
        9: ["ДЕНЬ 9 • ТИШИНА В ЦЕХЕ", P.hive, "Матриарх осела на бетон. Впервые за девять дней в цехе стало слышно, как работает печь.", P.foundry, "За печью нашёл сейф с клеймом Z-0. От корпуса несёт речным илом, как тогда на мосту."],
        10: ["ДЕНЬ 10 • РАЗРЕЗ Z-0", P.prison, "Последний щит отлетел к стене. За ним открылся грузовой подъёмник в архив электростанции.", P.vault, "Разложил чертёж на полу кабины. Под бронёй Бегемота, прямо в груди, бьётся второе сердце."],
        11: ["ДЕНЬ 11 • ОБРАТНЫЙ ТОК", P.foundry, "Турбина вышла на полную мощность. На стене подстанции проступила схема сети.", P.port, "Проследил кабель до самого порта. Даже в дни полного отключения реактор под причалом работал."],
        12: ["ДЕНЬ 12 • КЛЮЧ ОТ ДЕПО", P.prison, "Щит Карателя погас. Алекс подобрал ключи от депо и подал фургону сигнал проезжать.", P.train, "В расписании один поезд. Без номера. Каждую ночь он возил на завод плазменные ячейки."],
        13: ["ДЕНЬ 13 • СТУК В СТЕНЕ", P.foundry, "Дрон увёз последнюю ячейку с завода. За стеной раздался удар. Штукатурка посыпалась на пол.", P.tank, "Через дыру в стене видно, как растут корни. В броне громил они пробили сквозные отверстия."],
        14: ["ДЕНЬ 14 • СЛЕД НА КАРТЕ", P.crypt, "После боя на кладбище Алекс обыскал передовой дозор. Один офицер нёс карту, зашитую в воротник.", P.convoy, "Маршрут колонны отмечен красным. Если выйти до рассвета, встречу Генерала на мосту."],
        15: ["ДЕНЬ 15 • ПОСРЕДИ МОСТА", P.general, "Раненый Генерал ухватился за борт последнего грузовика. Колонна ушла в сторону порта.", P.train, "На дороге остался обломок его клинка. Завтра срежем через метро. В тоннеле наш фургон пройдёт впритык."],
        16: ["ДЕНЬ 16 • ГОРЯЧИЙ СЛЕД", P.foundry, "В северном цехе погасли корни. В свете печи Алекс заметил свежие следы тяжёлых сапог.", P.slaughter, "В отпечатках иней. Через двести метров за печами начинается старый холодильный склад."],
        17: ["ДЕНЬ 17 • ВМЯТИНА", P.slaughter, "За спинами стражей нашлись ворота в порт. Стальной лист выгнулся в сторону Алекса.", P.butcher, "С той стороны в дверь снова ударил тесак. Одну такую дверь я уже открывал. Теперь понадобится вагон взрывчатки."],
        18: ["ДЕНЬ 18 • ЗАПАХ МОРЯ", P.butcher, "Последний тесак Мясника-Альфы упал в воду. Сквозь пробоину в воротах были видны портовые краны.", P.docks, "С крыши таможни разглядел огни берегового радара. Надо добраться до него раньше Генерала."],
        19: ["ДЕНЬ 19 • ТРИ КОРОТКИХ", P.warden, "Пока Алекс удерживал генератор, радар нашёл под причалом вход в шахту реактора.", P.port, "С воды донеслись три гудка. На крыше паромной будки кто-то размахивал красной шторой."],
        20: ["ДЕНЬ 20 • ОТВЕТ С ВОЗДУХА", P.plague_doc, "Последний офицер упал на пороге ангара. В рации снова зазвучали голоса лётчиков.", P.commando, "Передал коды из чёрных ящиков. С воздуха видят, как у трапа что-то огромное растаскивает контейнеры."],
        21: ["ДЕНЬ 21 • ПРОВЕРКА БРОНИ", P.docks, "Джаггернаут рухнул у трапа. Алекс поднял с бетона одну из двух пластин его брони.", P.lab, "Заберу в лабораторию. Если удастся пробить такую пластину, доберусь и до сердца Z-0."],
        22: ["ДЕНЬ 22 • НАВЫЛЕТ", P.bio, "Когда дрон доставил вольфрамовые сердечники, на испытательный стенд поставили трофейную броню.", P.convoy, "В первой пластине осталась аккуратная дырка. Во второй тоже. Завтра повезём снаряды к куполу."],
        23: ["ДЕНЬ 23 • ОТКРЫТЫЙ ШЛЮЗ", P.warden, "Последние заражённые выбежали на вой сирен. За внешним шлюзом в полутьме горели красные колбы.", P.reactor, "В дальней колбе кто-то шевельнулся. На запотевшем стекле проступил след ладони размером с мою грудь."],
        24: ["ДЕНЬ 24 • СЕРИЙНЫЙ НОМЕР", P.reactor, "Колосс повалился на осколки колбы. Под обломком панциря нашлась заводская табличка.", P.vault, "«Z-0. Копия 01». Перевернул табличку. На обороте выбиты координаты кузницы."],
        25: ["ДЕНЬ 25 • ШЕСТЬ ЦИФР", P.warden, "После гибели третьего офицера гул в эфире оборвался. Приёмник выдал код шахты.", P.lab, "Записал шесть цифр на рукаве. Через вентиляцию тянет сладким дымом. Помню этот запах по кладбищу."],
        26: ["ДЕНЬ 26 • ОБРАТНАЯ ТЯГА", P.docks, "Вентиляторы выбросили споры в море. Орда, которую Генерал выпустил на причал, рассеялась.", P.general, "Получил нейтрализатор. На подъёмнике у шахты снова красный свет. Он знает, что я иду."],
        27: ["ДЕНЬ 27 • ВТОРАЯ ПОЛОВИНА", P.general, "Генерал упал у подъёмника. На этот раз за его спиной была только глухая стена.", P.train, "Приложил обломок с моста к его клинку. Сошлось идеально. Оставил обе половины на рельсах."],
        28: ["ДЕНЬ 28 • ПОД РЕАКТОРОМ", P.lab, "За третьим лазерным постом нашёлся пульт очистки. В щели под дверью мерцал красный свет.", P.vault, "Из-под земли рация почти не берёт. На секунду услышал знакомое «зажгите два огня»."],
        29: ["ДЕНЬ 29 • ЧЕТЫРЕ ЛИНИИ", P.reactor, "Последний страж упал. Нейтрализатор вошёл в систему. На пульте остались четыре красных огня.", P.bridge, "Каждая линия уходит на эстакаду. Снизу доносится тот самый рёв, что я слышал в ночь обрушения моста."],
        30: ["ДЕНЬ 30 • ДВА ОГОНЬКА", P.reactor, "Сердце Бегемота остановилось. Красный свет сменился голубым. Впервые за тридцать дней на каждой частоте кто-то отвечал.", P.finale, "Вернулся на причал. Пустил кораблик по течению. На этот раз два огонька зажглись на том берегу."]
      };
      const EN = {
        1: ["DAY 1 • FIRST CONTACT", P.day1, "Alex pulled a radio from the wrecked patrol car. A woman’s voice cut through the static.", P.lab, "Forty seconds of silence. Then the recording again. Genome Z. Wing B. Two samples. Backup power running low."],
        2: ["DAY 2 • WET ROOTS", P.crypt, "The drone took both samples. Beneath the last nest, Alex found a ruptured water pipe.", P.prison, "Prison stamp on the pipe. I’ll follow it tomorrow. Left the little paper boat on the radio to dry."],
        3: ["DAY 3 • QUARANTINE WING", P.prison, "The riot commander fell at the gate. Only one key on his belt was still intact.", P.crypt, "I can make out the tag. “Quarantine. Cemetery entrance.” Right where the lights went out."],
        4: ["DAY 4 • UNTIL THE SIGNAL CLEARED", P.day1, "The checkpoint generator held until the transmitter finished reading the disk.", P.slaughter, "There’s a depot under the slaughterhouse. If there’s coolant left, I can still save the serum."],
        5: ["DAY 5 • BEHIND THE ICE", P.butcher, "The Butcher fell. Alex pulled the cleaver out of the door and pried open the nearest crate.", P.docks, "A carbine, a magazine and a ferry ticket. Someone chalked a pier number on the lid."],
        6: ["DAY 6 • THE LAST CAR", P.train, "Alex slipped past the ambush at the docks. The train rounded a bend and emerged on the southern line.", P.bridge, "I could see the overpass from the last car. Lights on in the vault. The cold room still has power."],
        7: ["DAY 7 • TWO SAMPLES", P.fire_chief, "The Fire Chief was down. The shelves were burning, but the cold room was intact.", P.lab, "Ran both samples. Identical spores. The survey map puts the source under the factory."],
        8: ["DAY 8 • UNDER THE FLOOR", P.lab, "Hot air rushed through the gap in the floor as the last nest split open.", P.sniper, "Our rooftop lookout spotted a whole pack in the tunnel. Says they’re running away from something."],
        9: ["DAY 9 • QUIET ON THE FLOOR", P.hive, "The Matriarch sank to the floor. For the first time in nine days, you could hear the furnace.", P.foundry, "Found a safe behind it marked Z-0. Smells of river mud. The same smell I remember from the bridge."],
        10: ["DAY 10 • INSIDE Z-0", P.prison, "The last shield struck the wall, clearing the freight lift to the power station archive.", P.vault, "Spread the plans on the lift floor. There’s a second heart beating under the armor in the Behemoth’s chest."],
        11: ["DAY 11 • BACKFEED", P.foundry, "The turbine reached full speed. A grid diagram lit up on the substation wall.", P.port, "Traced the cable to the port. Even when the whole city went dark, the reactor under the pier kept running."],
        12: ["DAY 12 • THE DEPOT KEY", P.prison, "The Warden’s shield went dark. Alex took the depot keys and waved the van through.", P.train, "Only one train on the schedule. No number. It used to carry plasma cells to the factory every night."],
        13: ["DAY 13 • BEHIND THE WALL", P.foundry, "The drone left with the last cell. A blow shook the wall, scattering plaster across the floor.", P.tank, "I can see the roots growing through the hole. They’ve gone straight through the brutes’ armor."],
        14: ["DAY 14 • A LINE ON THE MAP", P.crypt, "Alex searched the fallen patrol in the cemetery. One officer had a map sewn into his collar.", P.convoy, "The convoy route is marked in red. If I leave before dawn, I can cut the General off at the bridge."],
        15: ["DAY 15 • MIDSPAN", P.general, "The wounded General caught the tailgate of the last truck. The convoy vanished toward the port.", P.train, "A piece of his blade was still on the road. Tomorrow we’ll take the subway tunnel. The van should just fit."],
        16: ["DAY 16 • HOT TRAIL", P.foundry, "The roots went dark in the north shop. In the furnace light, Alex spotted fresh boot prints.", P.slaughter, "Frost in the tread. The old cold store is two hundred meters past the furnaces."],
        17: ["DAY 17 • THE DENT", P.slaughter, "Beyond the guards was the port gate. Its steel face bulged toward Alex.", P.butcher, "Another cleaver hit the far side. I’ve opened a door like this before. This one will take a train car of explosives."],
        18: ["DAY 18 • SALT IN THE AIR", P.butcher, "The Alpha Butcher’s last cleaver fell into the water. Harbor cranes loomed through the breach.", P.docks, "Spotted the radar lights from the customs roof. I need to get there before the General does."],
        19: ["DAY 19 • THREE SHORT BLASTS", P.warden, "While Alex held the generator, the radar picked out a reactor shaft under the pier.", P.port, "Three short blasts out on the water. Someone on the roof of the ferry booth was waving a red curtain."],
        20: ["DAY 20 • AIR SUPPORT", P.plague_doc, "The last officer fell in the hangar doorway. The pilots’ voices came back over the radio.", P.commando, "Sent the black box codes. From up there they can see something huge ripping containers apart by the gangway."],
        21: ["DAY 21 • ARMOR TEST", P.docks, "The Juggernaut collapsed by the gangway. Alex picked up one of its two armor plates.", P.lab, "Taking it back to the lab. If I can put a round through this, I can reach the heart of Z-0."],
        22: ["DAY 22 • CLEAN THROUGH", P.bio, "When the drone delivered the tungsten cores, the captured armor went up on the test stand.", P.convoy, "Neat little hole in the first plate. Same in the second. Tomorrow we take the shells to the dome."],
        23: ["DAY 23 • THE OUTER GATE", P.warden, "The last infected ran toward the sirens. Beyond the outer gate, red tanks glowed in the gloom.", P.reactor, "Something moved in the last tank. A handprint appeared on the misted glass. As big as my chest."],
        24: ["DAY 24 • SERIAL NUMBER", P.reactor, "The Colossus fell on the broken glass. A metal tag lay beneath a piece of shell.", P.vault, "“Z-0. Copy 01.” Turned the tag over. Someone stamped the forge coordinates on the back."],
        25: ["DAY 25 • SIX DIGITS", P.warden, "The interference died with the third officer. A shaft access code came through on the receiver.", P.lab, "Wrote all six digits on my sleeve. Sweet smoke from the vents. I remember that smell from the cemetery."],
        26: ["DAY 26 • BACKDRAFT", P.docks, "The fans blew the spores out to sea. The pack the General had unleashed on the pier scattered.", P.general, "Got the neutralizer. The red light is back on at the shaft lift. He knows I’m coming."],
        27: ["DAY 27 • THE OTHER HALF", P.general, "The General fell by the lift. This time there was only a blank wall behind him.", P.train, "Held the piece from the bridge up to his blade. A perfect fit. Left both halves on the tracks."],
        28: ["DAY 28 • BENEATH THE REACTOR", P.lab, "Past the third laser post, Alex found the purge console. Red light flickered under the door.", P.vault, "Almost no reception down here. For a second I caught a familiar phrase. “Turn on two lights.”"],
        29: ["DAY 29 • FOUR LINES", P.reactor, "The last guard fell. The neutralizer entered the system. Four red lights stayed on at the console.", P.bridge, "Every line leads up to the overpass. That roar from below is the one I heard the night the bridge fell."],
        30: ["DAY 30 • TWO LITTLE LIGHTS", P.reactor, "The Behemoth’s heart stopped. Red light turned blue. For the first time in thirty days, every channel answered.", P.finale, "Went back to the pier. Set the paper boat on the water. This time, two little lights came on across the river."]
      };
      const tbl = lang === 'en' ? EN : RU;
      const row = tbl[dayNum] || tbl[1];
      return {
        tag: (lang === 'en' ? ('Z-DAY • DAY ' + dayNum + ' CLEARED') : ('ДЕНЬ Z • ИТОГ ДНЯ ' + dayNum)),
        title: row[0],
        img1: row[1],
        cap1: row[2],
        img2: row[3],
        cap2: row[4],
        btnText: dayNum >= 30
          ? (lang === 'en' ? 'VICTORY! TO CITY MAP →' : 'С ПОБЕДОЙ! НА КАРТУ →')
          : (lang === 'en' ? ('CONTINUE TO DAY ' + (dayNum + 1) + ' →') : ('ВПЕРЁД К ДНЮ ' + (dayNum + 1) + ' →'))
      };
    },

    openDayStoryComic(dayNum, onContinue) {
      const d = Math.max(1, Math.min(30, Math.floor(Number(dayNum) || 1)));
      const lang = global.I18n.getLang();
      const spec = this._getDayStorySpec(d, lang);
      spec.fieldDay=d;
      spec.pageLbl1=lang==='ru'?'ХРОНИКА':'CHRONICLE';
      spec.pageLbl2=lang==='ru'?'ДНЕВНИК АЛЕКСА':"ALEX’S JOURNAL";
      this.openComicCutscene(spec, onContinue);
    },

    _maybeShowCompletedDayComic(onContinue) {
      const d = this._pendingStoryDay || 0;
      this._pendingStoryDay = 0;
      if (d >= 1 && d <= 30) {
        const s = global.SaveManager.state;
        if (!s.seenComics) s.seenComics = {};
        s.seenComics['day_' + d] = true;
        if (d === 9) s.seenComics.act2 = true;
        if (d === 19) s.seenComics.act3 = true;
        global.SaveManager.save();
        this.openDayStoryComic(d, onContinue);
        return true;
      }
      return false;
    },

    _maybeShowChapterComic() {
      if (this._pendingStoryDay) {
        this._maybeShowCompletedDayComic();
        return;
      }
      const s = global.SaveManager.state;
      if (!s.seenComics) s.seenComics = {};
      const dayNum = s.unlockedDay || 1;
      if (dayNum > 19 && !s.seenComics.act3 && !s.seenComics.day_19) {
        s.seenComics.act3 = true;
        global.SaveManager.save();
        this.openDayStoryComic(19);
      } else if (dayNum > 9 && !s.seenComics.act2 && !s.seenComics.day_9) {
        s.seenComics.act2 = true;
        global.SaveManager.save();
        this.openDayStoryComic(9);
      }
    },

    openDailyRewardModal() {
      const lang = global.I18n.getLang();
      const can = global.SaveManager.canClaimDaily();
      if (!can) {
        this.showToast(global.I18n.t('dailyAlready'));
        return;
      }
      const curIdx = Math.max(0, Math.min(4, global.SaveManager.state.dailyStreak || 0));
      const wrap = document.getElementById('daily-reward-cups');
      if (wrap) {
        wrap.innerHTML = '';
        const makeDropIcon = (dayIdx) => {
          if (dayIdx === 4) {
            // Day 5: Heavy Military Vault Supply Crate + Radiant Crystal Core!
            return '<svg viewBox="0 0 64 56" width="54" height="48">'
              + '<rect x="6" y="14" width="52" height="36" rx="5" fill="#1e293b" stroke="#07090d" stroke-width="3.2"/>'
              + '<rect x="10" y="18" width="44" height="10" rx="2" fill="#f59e0b" stroke="#07090d" stroke-width="2"/>'
              + '<path d="M16 18l-4 10M26 18l-4 10M36 18l-4 10M46 18l-4 10" stroke="#0f172a" stroke-width="3"/>'
              + '<polygon points="32,4 42,14 32,26 22,14" fill="#38bdf8" stroke="#07090d" stroke-width="2.4"/>'
              + '<polygon points="32,4 36,14 32,26 28,14" fill="#bae6fd" opacity="0.7"/>'
              + '<rect x="26" y="32" width="12" height="8" rx="2" fill="#facc15" stroke="#07090d" stroke-width="2"/>'
              + '</svg>';
          }
          const bodyCol = dayIdx >= 2 ? '#334155' : '#3f4938';
          const trimCol = dayIdx >= 2 ? '#38bdf8' : '#facc15';
          return '<svg viewBox="0 0 64 56" width="52" height="46">'
            + '<rect x="8" y="16" width="48" height="32" rx="4" fill="' + bodyCol + '" stroke="#07090d" stroke-width="3"/>'
            + '<rect x="6" y="11" width="52" height="9" rx="3" fill="#475569" stroke="#07090d" stroke-width="2.6"/>'
            + '<rect x="25" y="14" width="14" height="12" rx="2" fill="' + trimCol + '" stroke="#07090d" stroke-width="2"/>'
            + '<polygon points="48,26 57,34 48,46 39,34" fill="#38bdf8" stroke="#07090d" stroke-width="2.2"/>'
            + '<polygon points="48,26 51.5,34 48,46 44.5,34" fill="#e0f2fe" opacity="0.7"/>'
            + '<circle cx="20" cy="37" r="9" fill="#facc15" stroke="#07090d" stroke-width="2.2"/>'
            + '<text x="20" y="41.5" text-anchor="middle" font-size="12" font-weight="900" fill="#78350f">$</text>'
            + '</svg>';
        };
        global.SaveManager.DAILY_REWARDS.forEach((rw, idx) => {
          const box = document.createElement('div');
          box.className = 'zd-cup-item zd-supply-day'
            + (idx === curIdx ? ' active-cup' : (idx < curIdx ? ' claimed-cup' : ''))
            + (idx === 4 ? ' day-jackpot' : '');
          const dayLbl = (lang === 'ru' ? 'ДЕНЬ ' : 'DAY ') + (idx + 1);
          box.innerHTML =
            '<div class="zd-day-ribbon">' + dayLbl + (idx < curIdx ? ' ✓' : '') + '</div>' +
            '<div class="zd-cup-ico">' + makeDropIcon(idx) + '</div>' +
            '<div class="zd-supply-vals">' +
              '<span class="zd-sup-cash">+$' + rw.cash + '</span>' +
              (rw.gems ? ('<span class="zd-sup-gem">💎 +' + rw.gems + '</span>') : '') +
            '</div>';
          wrap.appendChild(box);
        });
      }
      const btn = document.getElementById('btn-claim-daily-modal');
      if (btn) btn.textContent = lang === 'ru' ? 'ЗАБРАТЬ' : 'REWARD';
      document.getElementById('modal-daily-reward').classList.remove('hidden');
    },

    openDailyTasksModal() {
      const s = global.SaveManager.state;
      global.SaveManager._ensureDailyTasksReset();
      const lang = global.I18n.getLang();
      const bonus = document.getElementById('btn-daily-bonus');
      bonus.classList.toggle('hidden', !global.SaveManager.canClaimDaily());
      const hEl = document.getElementById('dtasks-heading');
      if (hEl) hEl.textContent = lang === 'ru' ? 'ЕЖЕДНЕВНЫЕ ЗАДАНИЯ' : 'DAILY TASKS';
      const list = document.getElementById('daily-tasks-list');
      if (!list) return;
      list.innerHTML = '';

      global.SaveManager.DAILY_TASKS.forEach((t) => {
        const claimed = !!s.claimedDailyTasks[t.id];
        const cur = s.dailyKillsToday || 0;
        const done = cur >= t.target;
        const pct = Math.min(100, Math.floor((cur / t.target) * 100));

        const row = document.createElement('div');
        row.className = 'zd-dtask-row';
        const gemTag = t.rewardGems ? (' <span class="text-gem">+' + t.rewardGems + ' 💎</span>') : '';
        row.innerHTML =
          '<span class="zd-dtask-lbl">' + (t.title[lang] || t.title.ru) + ' <small>(' + Math.min(cur, t.target) + '/' + t.target + ')</small></span>' +
          '<span class="zd-dtask-reward">$ ' + t.rewardCash + gemTag + '</span>' +
          '<div class="zd-dtask-act"></div>';

        const act = row.querySelector('.zd-dtask-act');
        if (claimed) {
          act.innerHTML = '<span class="zd-dtask-pct done-pct">✓</span>';
        } else if (done) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'zd-dtask-claim-btn';
          btn.textContent = lang === 'ru' ? 'ЗАБРАТЬ' : 'REWARD';
          btn.addEventListener('click', () => {
            if (global.SaveManager.claimDailyTask(t.id)) {
              global.AudioEngine.playVictory();
              this.updateTopBar();
              this.renderCityMap();
              this.openDailyTasksModal();
              this.showToast(global.I18n.t('cashGain', { n: t.rewardCash }) + (t.rewardGems ? (' ' + global.I18n.t('gemGain', { n: t.rewardGems })) : '!'));
            }
          });
          act.appendChild(btn);
        } else {
          act.innerHTML = '<span class="zd-dtask-pct">' + pct + '%</span>';
        }
        list.appendChild(row);
      });

      document.getElementById('modal-daily-tasks').classList.remove('hidden');
    },

    async openLeaderboardModal() {
      document.getElementById('toast').classList.add('hidden');
      const modal = document.getElementById('modal-leaderboard');
      const list = document.getElementById('leaderboard-list');
      const bestEl = document.getElementById('lb-your-best');
      if (!modal || !list) return;

      global.I18n.applyDom();
      const s = global.SaveManager.state;
      const myW = s.bestEndlessWave || 0;
      const myK = s.bestEndlessKills || 0;
      if (bestEl) {
        bestEl.textContent = global.I18n.t('lbYourRecord', { w: myW, k: myK });
      }
      list.innerHTML = '';
      modal.classList.remove('hidden');

      const data = await global.YandexSDK.getLeaderboardEntries('endless_survival');
      if (!data || !Array.isArray(data.entries)) return;
      if (!data.isLive) {
        const sub = modal.querySelector('.zd-lb-sub');
        if (sub) sub.textContent = global.I18n.getLang() === 'ru'
          ? 'Локальная таблица. Сравни свой рекорд с результатами персонажей игры.'
          : 'Local board. Compare your best run with the game’s fictional survivors.';
      }
      list.innerHTML = '';
      data.entries.forEach((row) => {
        const div = document.createElement('div');
        div.className = 'zd-lb-row'
          + (row.isUser ? ' is-user' : '')
          + (row.rank <= 3 ? (' is-top-' + row.rank) : '');
        const medal = row.rank === 1 ? '🥇' : (row.rank === 2 ? '🥈' : (row.rank === 3 ? '🥉' : String(row.rank)));
        const youTag = row.isUser ? (' <span class="zd-lb-you-pill">' + global.I18n.t('lbYouBadge') + '</span>') : '';
        const safeName = String(row.name || '').replace(/[&<>"]/g, '');
        div.innerHTML =
          '<span class="zd-lb-rank">' + medal + '</span>' +
          '<span class="zd-lb-name">' + safeName + youTag + '</span>' +
          '<strong class="zd-lb-wave">' + row.wave + '</strong>' +
          '<span class="zd-lb-kills">' + row.kills + '</span>';
        list.appendChild(div);
      });
    },

    openUpgradeModal(wid) {
      const s = global.SaveManager.state;
      const w = global.GameData.WEAPON_MAP[wid];
      const lv = s.ownedWeapons[wid] || 1;
      if (!w || lv >= 5) return;
      // The previous purchase receipt can obscure the next price on a short screen.
      clearTimeout(this._toastTimeout);
      document.getElementById('toast')?.classList.add('hidden');
      this.upgradeModalWeaponId = wid;
      const lang = global.I18n.getLang();
      const cur = global.GameData.getWeaponStats(wid, lv);
      const nxt = global.GameData.getWeaponStats(wid, lv + 1);
      const dmgCur = w.pellets > 1 ? cur.damage * w.pellets : cur.damage;
      const dmgNxt = w.pellets > 1 ? nxt.damage * w.pellets : nxt.damage;
      const critPct = this._weaponCritPct(cur);
      const critNxt = this._weaponCritPct(nxt);
      const lvWord = global.I18n.t('lvlShort');
      const mod = global.WeaponsArt.getModLabels(wid,lang)[lv-1];
      let evolution = (lang === 'ru' ? nxt.perkLabelRu : nxt.perkLabelEn).replace(/^[^:]*:\s*/, '');
      if (wid === 'pistol' && lv === 4) evolution = evolution.replace('50%', critNxt + '%');
      const perkTxt = lvWord + (lv + 1) + ' · ' + (lv === 4 ? (mod ? mod + ' · ' : '') + evolution :
        mod || ((lang === 'ru' ? 'Урон +' : 'Damage +') + (dmgNxt - dmgCur)));

      document.getElementById('upg-modal-title').textContent = (w.name[lang] || w.name.ru).toUpperCase() + '  ' + lvWord + lv + ' ➜ ' + lvWord + (lv + 1);
      document.getElementById('upg-art-before').innerHTML = this._weaponArt(wid, lv);
      document.getElementById('upg-art-after').innerHTML = this._weaponArt(wid, lv + 1);
      global.WeaponPreview.attach(document.getElementById('upg-art-before'),wid,lv);
      global.WeaponPreview.attach(document.getElementById('upg-art-after'),wid,lv+1);
      document.getElementById('upg-modal-bars').innerHTML =
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-pwr">' + global.I18n.t('statDmg') + '</span>' + this._buildSegmentsHtml(dmgCur, this._weaponMax.damage, dmgNxt) + '<b class="zd-seg-val">' + dmgCur + '→' + dmgNxt + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-rate">' + global.I18n.t('statRate') + '</span>' + this._buildSegmentsHtml(cur.fireRate, this._weaponMax.fireRate, nxt.fireRate) + '<b class="zd-seg-val">' + cur.fireRate + (cur.fireRate !== nxt.fireRate ? '→' + nxt.fireRate : '') + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-crit">' + global.I18n.t('statCrit') + '</span>' + this._buildSegmentsHtml(critPct, 100, critNxt) + '<b class="zd-seg-val">' + critPct + (critNxt > critPct ? ('→' + critNxt) : '') + '%</b></div>' +
        (perkTxt ? ('<div class="zd-upg-perk-line">' + perkTxt + '</div>') : '');
      document.getElementById('upg-modal-cost').textContent = '$' + cur.upgradeCost;
      const btn = document.getElementById('btn-confirm-upgrade');
      btn.disabled = s.coins < cur.upgradeCost;
      btn.textContent = global.I18n.t('btnUpgrade', { p: cur.upgradeCost });
      document.getElementById('modal-upgrade').classList.remove('hidden');
    },

    _stopVictoryHeroAnim() {
      if (this._vicAnimRaf) {
        cancelAnimationFrame(this._vicAnimRaf);
        this._vicAnimRaf = null;
      }
    },

    _startVictoryHeroAnim() {
      this._stopVictoryHeroAnim();
      const canvas = document.getElementById('vic-hero-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const cid = 'alex';
      if (!this._vicPrintCache) this._vicPrintCache = {};

      // Use the same face and costume as the survivor in the world.
      const weapon = global.GameEngine.player?.activeWeaponId;
      if (!global.ArtRemaster?.isClassic() && global.Alex2D?.portrait(ctx, weapon, 1.35)) {
        if (global.GameEngine.shore || global.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        // A short, one-shot settle. A static paper report costs nothing after it lands.
        const begin = performance.now();
        let drawAt = 0;
        const frame = now => {
          if (document.getElementById('modal-victory').classList.contains('hidden')) {
            this._vicAnimRaf = null;
            return;
          }
          const age = Math.max(0, (now - begin) * .001);
          if (now >= drawAt || age >= 1.35) {
            global.Alex2D.portrait(ctx, weapon, Math.min(1.35, age));
            drawAt = now + 34;
          }
          this._vicAnimRaf = age < 1.35 ? requestAnimationFrame(frame) : null;
        };
        this._vicAnimRaf = requestAnimationFrame(frame);
        return;
      }

      const drawVictoryPrint = () => {
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        const img = this._vicPrintCache[cid];
        if (!img || !img.naturalWidth) return;

        // Warm golden comic backlight behind triumphant survivor vignette
        ctx.save();
        const bgGlow = ctx.createRadialGradient(W * 0.5, H * 0.52, 10, W * 0.5, H * 0.52, W * 0.48);
        bgGlow.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
        bgGlow.addColorStop(0.6, 'rgba(245, 158, 11, 0.10)');
        bgGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = bgGlow;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.52, W * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Full-body hand-painted comic Victory Print (standing atop crushed zombie skulls/helmets!)
        const pad = 6;
        const sc = Math.min((W - pad * 2) / img.naturalWidth, (H - pad * 2) / img.naturalHeight);
        const dw = img.naturalWidth * sc;
        const dh = img.naturalHeight * sc;
        ctx.drawImage(img, (W - dw) * 0.5, H - dh - 4, dw, dh);
      };

      if (!this._vicPrintCache[cid]) {
        const im = new Image();
        im.onload = () => {
          this._vicPrintCache[cid] = im;
          drawVictoryPrint();
        };
        im.src = './assets/victory_' + cid + '.png?v=v51';
      } else {
        drawVictoryPrint();
      }
    },

    openPause() {
      if (!global.GameEngine.active || global.GameEngine.ended) return;
      if (global.resetAllInputs) global.resetAllInputs();
      this.closeAmmoOffer();
      global.GameEngine.setPaused(true);
      if (this.touchVisible) {
        const objective = document.getElementById('hud-objective-text').textContent;
        const day = document.getElementById('hud-day-label').textContent;
        document.getElementById('pause-goal').textContent = [day, objective].filter(Boolean).join(' · ');
      }
      const journey=!!global.GameEngine.journey;
      const ru=global.I18n.getLang()==='ru';
      document.getElementById('btn-restart-mission').textContent=journey?
        global.TrailMap.restart(global.GameEngine,ru?0:1):global.I18n.t('btnRestart');
      document.getElementById('btn-quit-journal').textContent=journey?
        (ru?'Архив и снаряжение':'Archive and gear'):global.I18n.t('btnQuitJournal');
      global.FieldJournal.pause(global.GameEngine);
      document.getElementById('modal-pause').classList.remove('hidden');
    },

    closePause() {
      if (document.hidden || global.YandexSDK.adActive) return;
      document.getElementById('modal-controls').classList.add('hidden');
      document.getElementById('modal-pause').classList.add('hidden');
      document.getElementById('journey-log').replaceChildren();
      global.GameEngine.setPaused(false);
    },

    _animateCount(el, target, prefix, suffix) {
      if (!el) return;
      const start = performance.now();
      const dur = 480;
      const result = this.lastResult;
      el.textContent = (prefix || '') + '0' + (suffix || '');
      const step = (now) => {
        if (result !== this.lastResult || (result?.doubled && el.id === 'vic-total')) return;
        const frac = Math.min(1, Math.max(0, (now - start) / dur));
        const val = Math.round(target * (1 - Math.pow(1 - frac, 3)));
        el.textContent = (prefix || '') + val + (suffix || '');
        if (frac < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    _defeatInstruction(e) {
      const tips = {
        boss: e.dayConfig?.type === 'boss' ? this._bossDefeatTip(e) : null,
        subway_train: ['При торможении зомби летят слева. Береги рывок до удара тормозов.', 'Braking flings zombies from the left. Save your dash for the jolt.'],
        blackout_hold: ['Убей четверых в луче фонаря. Сигнальная ракета остановит врагов за спиной.', 'Four kills in the beam ignite a flare that slows your pursuers.'],
        hunt_elites: e.dayConfig?.day===6||e.dayConfig?.day===17
          ? ['Пуля в якорь заклинит пилу. Стреляй в Палача, пока он вытаскивает её.', 'Shoot the anchor to jam the saw. Hit the Executioner while he pulls it free.']
          : e.dayConfig?.day===4||e.dayConfig?.day===20
            ? ['Стреляй в колбу Хирурга. Брызги ослабят заражённых рядом.', 'Shoot the Surgeon’s vial. The spray slows nearby infected.']
            : ['Выстрел в красный маяк вернёт миномётный залп в отряд Штурмовика.', 'Shoot the red beacon to turn the mortar strike on the Commando’s squad.'],
        bio_retrieval: ['Неси кейс к лучу дрона. Стрелка показывает, в какую сторону идти.', 'Bring the case to the drone beam. Follow the arrow to each new drop zone.'],
        convoy: ['Держись у фургона. Убей троих поблизости, чтобы водитель пошёл на таран.', 'Keep up with the van. Three kills nearby send it charging through the crowd.'],
        reach: ['Прорывайся вправо. Рывок поможет пройти сквозь толпу.', 'Move right. Dash through the crowd.'],
        defend: ['Следи за обеими сторонами генератора.', 'Watch both sides of the generator.'],
        purge_nests: ['Разрушай коконы, пока из них не вышло подкрепление.', 'Break the cocoons before reinforcements hatch.']
      };
      return e.shore
        ? this._pierDefeatTip(e)
        : e.survival ? this._waveDefeatTip(e) : tips[e.dayConfig?.type] || ['Оставь место для отхода. Рывок помогает вырваться из окружения.', 'Leave room to retreat. Dash to escape a crowd.'];
    },
    _pierDefeatTip(eng) {
      const s = eng.shore;
      switch (s.beat) {
        case 'drum':
          if (!s.drum.exploded)
            return ['Дай толпе собраться у бочки и выстрели в неё издалека.', 'Let the crowd reach the barrel, then shoot it from a safe distance.'];
          return ['После взрыва отступи и добей выживших из пистолета.', 'After the blast, back up and finish off the survivors with your pistol.'];
        case 'crossfire':
          if (eng.zombies.some(z => z.rear))
            return ['Развернись влево и первым сними бегуна за спиной.', 'Turn left and shoot the runner behind you first.'];
          return ['Убив бегуна слева, сразу развернись вправо и стреляй.', 'Once the runner on the left falls, turn right and fire.'];
        case 'firstSalvo':
        case 'lastStand':
          if (eng.player.mags.doublebarrel > 0)
            return ['Подпусти толпу ближе. Один выстрел из обреза заденет сразу нескольких.', 'Let the crowd get close. One shotgun blast can hit several enemies.'];
          return ['Когда обрез опустеет, отступай и стреляй из пистолета.', 'When the shotgun runs dry, back up and fire your pistol.'];
        case 'rush':
          return ['Сначала стреляй в бегуна. Отступай, пока целишься в следующего.', 'Shoot the runner first. Back up as you line up the next shot.'];
        default:
          return ['Подпусти зомби ближе и стреляй по сигналу на экране.', 'Let the zombie come closer and fire when the prompt appears.'];
      }
    },

    _bossDefeatTip(eng) {
      if (!eng.bossSpawned) return [
        'Доживи до появления босса. Уничтожишь его — бой закончится.',
        'Survive until the boss arrives. Take it down to finish the fight.'
      ];
      return {
        juggernaut: ['Уйди рывком от удара молота и сразу стреляй в ответ.', 'Dash past the hammer slam and fire back immediately.'],
        butcher: ['Пройди рывком сквозь крюк. Мясник откроется для контрудара.', 'Dash through the hook to expose the Butcher, then fire.'],
        fire_chief: ['После тарана развернись и стреляй в баллон за спиной.', 'Turn after the charge and shoot the tank on his back.'],
        matriarch: ['Разбей один кокон и сразу бей по Матриарху.', 'Pop one sac, then focus your fire on the Matriarch.'],
        warden: ['Бей по щиту до удара молнии. Когда загорятся три лампы, разряд уйдёт в Карателя.', 'Hit the shield before lightning strikes. Light all three cells to shock the Warden.'],
        general_z: ['Стреляй навстречу клинку, когда он вспыхнет жёлтым. После потери половины здоровья генерал делает два выпада.', 'Shoot at the blade as it flashes gold. Expect a double lunge at half health.'],
        alpha_butcher: ['Отбей тесак выстрелом в упор. Если промахнёшься, он зайдёт со спины.', 'Shoot the cleaver at close range. If it gets past you, watch your back.'],
        colossus: ['Разбей шар на волне или отбей волну рывком. Она снесёт щит.', 'Break the orb or dash into the wave to bring down the shield.'],
        overlord: ['Огонь по ядру прервёт заряд луча. Не успеваешь — уйди за спину.', 'Shoot the core as the beam charges. If you run out of time, dash behind him.']
      }[eng.dayConfig?.bossId || eng.survival?.leader];
    },

    _waveDefeatTip(e) {
      const r=e.survival;
      if(r.unit?.isBoss && !r.unit._dead)return this._bossDefeatTip(e);
      return {
        rush:['Начни с бегущего впереди. При падении он собьёт остальных.', 'Shoot the front runner. Its body can take down the column.'],
        patrol:['Выбей зомби с батареей или пройди рывком сквозь провод. Элита останется без защиты.', 'Kill the battery carrier or dash through the cable to expose the elite.'],
        pack:['Когда пёс прыгнет, пройди рывком ему навстречу. Развернись и стреляй.', 'Dash into a jumping hound, turn and fire.'],
        dark:['Убей четверых в луче. Факел за спиной замедлит вторую группу.', 'Four kills in the beam light a flare that slows the group behind you.'],
        fuel:['Дождись, пока подрывник войдёт в толпу, и стреляй в него издалека.', 'Let the bomber join the pack, then shoot it from a distance.'],
        acid:['Сначала убей плюющегося. Не стой в луже после попадания.', 'Take the spitter down first and move away from the acid pool.'],
        shield:['Проскочи мимо щита рывком и стреляй в спину.', 'Dash past the shield and fire from behind.'],
        chorus:['Если крик притянул тебя к толпе, вырвись рывком.', 'Dash free when the scream pulls you into the pack.']
      }[r.type] || ['Оставь место для отхода. Между волнами подбирай ящики с патронами.', 'Keep room to retreat and collect the supply crates between waves.'];
    },

    showMissionResult(res) {
      this.lastResult = res;
      global.BattlePrint.finish(res);
      const lang = global.I18n.getLang();
      if (res.victory) {
        const biome = global.GameData.BIOMES[global.GameEngine.dayConfig?.biome];
        const backdrop = biome?.preview || './assets/bg_zd_street.jpg';
        const scene = global.ArtRemaster?.getPreviewUrl(backdrop) || backdrop;
        document.querySelector('#modal-victory .report-print').style.setProperty('--scene', 'url("' + new URL(scene, document.baseURI).href + '")');

        const stageSt = global.SaveManager.getDayStageState ? global.SaveManager.getDayStageState(res.day) : null;
        const nextStage = (!res.replay && !res.dayAdvanced && !res.allCleared && stageSt) ? stageSt.activeMission : null;
        if (this.touchVisible && global.GameEngine.mode === 'campaign') {
          const next = nextStage || (res.dayAdvanced && global.SaveManager.getDayStageState(res.unlockedDay).activeMission);
          if (next) global.GameRenderer.prepareMission(next);
        }
        const isGrandFinale = !res.replay && !!(res.day === 30 && (res.allCleared || res.wasBoss));
        this._pendingStoryDay = !res.replay && res.missionId !== 'd1_m0' && (res.dayAdvanced || res.allCleared || isGrandFinale) ? res.day : 0;
        const run = global.GameEngine.shore;
        const pierScore = document.getElementById('pier-score');
        pierScore.textContent = run ? (lang==='ru'
          ? ('В упор ×'+run.focusKills+'    Бочкой ×'+run.barrelKills+'    За залп ×'+run.bestVolley)
          : ('Close ×'+run.focusKills+'    Barrel ×'+run.barrelKills+'    Best blast ×'+run.bestVolley)) : '';
        const bossId = res.wasBoss && global.GameEngine.dayConfig?.bossId;
        const bossName = bossId && global.GameData.THREAT_DOSSIERS[bossId]?.name[lang]?.replace(/^[^:]*:\s*/, '');
        const titleEl = document.getElementById('victory-title');
        if (titleEl) {
          if (res.replay) {
            titleEl.textContent = (lang === 'ru' ? 'Повтор · день ' : 'Replay · day ') +
              res.day + ' / ' + (res.missionSlot + 1);
          } else if (res.missionId === 'd1_m0') {
            titleEl.textContent = lang === 'ru' ? 'На том берегу кто-то жив. Найди рацию.' : 'Someone is alive across the river. Find the radio.';
          } else if(res.missionId==='d30_m0' && global.Roots.armorLoss(global.SaveManager)>0){
            const loss=global.Roots.armorLoss(global.SaveManager);
            titleEl.textContent=(lang==='ru'?'Броня Пациента Ноль −':'Patient Zero armor −')+loss+'%';
          } else if (isGrandFinale) {
            titleEl.textContent = lang === 'ru' ? 'ФИНАЛ! БЕГЕМОТ Z-0 ПОВЕРЖЕН!' : 'FINALE! BEHEMOTH Z-0 DEFEATED!';
          } else if (bossName) {
            titleEl.textContent = lang === 'ru'
              ? ('День ' + res.day + ' · ' + bossName + (bossId === 'matriarch' ? ' повержена!' : ' повержен!'))
              : ('Day ' + res.day + ' · ' + bossName + ' defeated!');
          } else if (res.dayAdvanced || res.allCleared) {
            titleEl.textContent = (lang === 'ru' ? ('День ' + res.day + ' завершён.') : ('DAY ' + res.day + ' COMPLETE!'));
          } else if (stageSt) {
            const stageNumber = Number.isInteger(res.missionSlot) ? res.missionSlot + 1 : stageSt.clearedCount;
            titleEl.textContent = (lang === 'ru'
              ? ('ДЕНЬ ' + res.day + ' • ЭТАП ' + stageNumber + ' ИЗ ' + stageSt.total + ' ПРОЙДЕН!')
              : ('DAY ' + res.day + ' • STAGE ' + stageNumber + '/' + stageSt.total + ' CLEARED!'));
          }
        }
        const nextLbl = document.getElementById('btn-vic-next-lbl');
        if (nextLbl) {
          if (res.replay) {
            nextLbl.textContent = lang === 'ru' ? 'Ещё раз →' : 'Replay →';
          } else if (res.missionId === 'd1_m0') {
            nextLbl.textContent = lang === 'ru' ? 'К рации  →' : 'To the radio  →';
          } else if (isGrandFinale) {
            nextLbl.textContent = lang === 'ru' ? 'ФИНАЛ ИСТОРИИ →' : 'GRAND FINALE →';
          } else if (nextStage) {
            nextLbl.textContent = lang === 'ru'
              ? ('К ЭТАПУ ' + (stageSt.activeIdx + 1) + '/' + stageSt.total + ' →')
              : ('NEXT: STAGE ' + (stageSt.activeIdx + 1) + '/' + stageSt.total + ' →');
          } else if (res.dayAdvanced) {
            nextLbl.textContent = lang === 'ru'
              ? ('К ДНЮ ' + res.unlockedDay + ' →')
              : ('NEXT: DAY ' + res.unlockedDay + ' →');
          } else {
            nextLbl.textContent = lang === 'ru' ? 'ДАЛЕЕ →' : 'CONTINUE →';
          }
        }

        document.getElementById('victory-stars').textContent = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
        const rankEl = document.getElementById('victory-rank');
        if (rankEl) rankEl.textContent = res.rank || 'S';
        const hpPctEl = document.getElementById('vic-hp-pct');
        if (hpPctEl) hpPctEl.textContent = (res.hpPct !== undefined ? res.hpPct : 100) + '%';
        const timeEl = document.getElementById('vic-time');
        if (timeEl) {
          const sec = res.timeSec || 0;
          const mm = String(Math.floor(sec / 60)).padStart(2, '0');
          const ss = String(sec % 60).padStart(2, '0');
          timeEl.textContent = mm + ':' + ss;
        }
        this._animateCount(document.getElementById('vic-kills'), res.kills, '', '');
        const lootEl = document.getElementById('vic-loot');
        const bonusEl = document.getElementById('vic-bonus');
        const hpBonEl = document.getElementById('vic-hp-bonus');
        lootEl.hidden = !res.loot;
        lootEl.textContent = (lang === 'ru' ? 'Добыча +$' : 'Loot +$') + (res.loot || 0);
        if (bonusEl) {
          bonusEl.parentElement.hidden = !!res.replay;
          bonusEl.textContent = '$' + (res.bonus || 0);
        }
        hpBonEl.hidden = !res.hpBonus;
        hpBonEl.textContent = (lang === 'ru' ? 'Здоровье +$' : 'Health +$') + (res.hpBonus || 0);
        const gems = document.getElementById('vic-gems');
        gems.hidden = !res.gems;
        gems.textContent = '+' + (res.gems || 0);
        gems.setAttribute('aria-label', global.I18n.t('resGems') + ' ' + gems.textContent);
        this._animateCount(document.getElementById('vic-total'), res.total, '$', '');
        global.FieldJournal.report(res);
        this._startVictoryHeroAnim();

        if (global.YandexSDK && global.YandexSDK.refreshVkAds) {
          global.YandexSDK.refreshVkAds(true);
        }
        const dblLbl = document.getElementById('btn-vic-double-lbl');
        if (dblLbl) {
          const bonusAmt = Math.max(0, Math.round(res.total || 0));
          dblLbl.textContent = lang === 'ru'
            ? ('🎬 УДВОИТЬ ЗОЛОТО: +$' + bonusAmt.toLocaleString('en-US') + ' (ЗА ВИДЕО)')
            : ('🎬 DOUBLE GOLD: +$' + bonusAmt.toLocaleString('en-US') + ' (WATCH AD)');
        }
        const hasAds = !(global.YandexSDK && global.YandexSDK.hasRewardedAds) || global.YandexSDK.hasRewardedAds();
        document.getElementById('btn-vic-double').classList.toggle('hidden', !hasAds || !(res.total > 0));
        document.getElementById('modal-victory').classList.remove('hidden');
        document.querySelector('#modal-victory .result-scroll').scrollTop = 0;

        // Keep the one-time hint in sync with the current pistol upgrade price.
        const st = global.SaveManager.state;
        const tut = st.tutorialsDone || (st.tutorialsDone = {});
        document.querySelector('#modal-victory .vic-vendor-note')?.remove();
        const firstPrice = global.GameData.getWeaponStats('pistol', 1).upgradeCost;
        if (!res.replay && res.day >= 2 && !tut.firstUpgradeHint && st.coins >= firstPrice && (st.ownedWeapons.pistol || 1) === 1) {
          tut.firstUpgradeHint = true;
          global.SaveManager.save();
          const note = document.createElement('p');
          note.className='vic-vendor-note';
          note.textContent = lang === 'ru'
            ? 'Улучши пистолет в магазине за $' + firstPrice + '.'
            : 'Upgrade your pistol in the shop for $' + firstPrice + '.';
          document.querySelector('#modal-victory .result-scroll')?.appendChild(note);
        }

        // Request Yandex Games player review once after defeating a Boss on Day 3+
        if (!res.replay && res.wasBoss && (res.day || 0) >= 3 && global.YandexSDK && global.YandexSDK.requestReviewIfEligible) {
          setTimeout(() => {
            if (this.lastResult !== res || document.hidden || global.YandexSDK.adActive ||
                document.getElementById('modal-victory').classList.contains('hidden')) return;
            global.YandexSDK.requestReviewIfEligible();
          }, 900);
        }
      } else {
        const defBadge = document.getElementById('defeat-badge');
        const defTitle = document.getElementById('defeat-title');
        if (res.mode === 'training') {
          if (defBadge) defBadge.textContent = lang === 'ru' ? 'ПОЛИГОН ЗАВЕРШЁН' : 'TRAINING FINISHED';
          if (defTitle) defTitle.textContent = lang === 'ru' ? ('ЗАРАБОТАНО +' + res.salvaged + '$!') : ('EARNED +$' + res.salvaged + '!');
        } else if (res.survival) {
          const s=res.survival;
          const time=Math.floor(s.seconds/60)+':'+String(s.seconds%60).padStart(2,'0');
          const best=res.wave>(global.SaveManager.state.bestEndlessWave||0) && res.wave>1;
          if(defBadge)defBadge.textContent=(lang==='ru'
            ? (best?'НОВЫЙ РЕКОРД':'ВЫЖИВАНИЕ')
            : (best?'NEW RECORD':'SURVIVAL'))+' · '+time;
          if(defTitle)defTitle.textContent=lang==='ru'
            ? 'Отбито волн '+s.cleared+' · Элита '+s.officers+' · Боссы '+s.bosses
            : 'Cleared '+s.cleared+' · Elites '+s.officers+' · Bosses '+s.bosses;
        } else {
          if (defBadge) defBadge.textContent = global.I18n.t('defeatBadge');
          const lost = {
            defend: ['ГЕНЕРАТОР РАЗРУШЕН', 'GENERATOR DESTROYED'],
            convoy: ['ФУРГОН ПОТЕРЯН', 'VAN LOST'],
          }[res.failedObjective];
          if (defBadge && lost) defBadge.textContent = lang === 'ru' ? 'ЦЕЛЬ ПОТЕРЯНА' : 'OBJECTIVE LOST';
          if (defTitle) defTitle.textContent = lost ? lost[lang === 'ru' ? 0 : 1] : global.I18n.t('defeatTitle');
        }
        document.getElementById('def-kills').textContent = String(res.kills);
        document.getElementById('def-loot').textContent = '$' + res.salvaged;
        const items = document.getElementById('def-run-loot');
        items.classList.toggle('hidden', !res.runLoot);
        if (res.runLoot) {
          const { medkits, crates, boosts } = res.runLoot;
          items.textContent = lang === 'ru'
            ? `Аптечки ${medkits}  ·  Ящики ${crates}  ·  Усиления ${boosts}`
            : `Medkits ${medkits}  ·  Crates ${crates}  ·  Boosts ${boosts}`;
        }
        const waveRow = document.getElementById('def-wave-row');
        if (res.mode === 'endless') {
          waveRow.classList.remove('hidden');
          document.getElementById('def-wave').textContent = String(res.wave);
        } else {
          waveRow.classList.add('hidden');
        }
        const coachEl = document.getElementById('defeat-coach-tip');
        if (coachEl) {
          if (res.mode !== 'training') {
            const e = global.GameEngine;
            coachEl.textContent = this._defeatInstruction(e)[lang === 'ru' ? 0 : 1];
            coachEl.classList.remove('hidden');
          } else {
            coachEl.classList.add('hidden');
          }
        }
        if (global.YandexSDK && global.YandexSDK.refreshVkAds) {
          global.YandexSDK.refreshVkAds(true);
        }
        const canShowRevive = !!res.canRevive && (!(global.YandexSDK && global.YandexSDK.hasRewardedAds) || global.YandexSDK.hasRewardedAds());
        document.getElementById('btn-def-revive').classList.toggle('hidden', !canShowRevive);
        document.getElementById('modal-defeat').classList.remove('hidden');
        document.querySelector('#modal-defeat .result-scroll').scrollTop = 0;
      }
      this.updateTopBar();
    }
  });
})(window);
