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

    openComicCutscene(cfg, onContinue) {
      const modal = document.getElementById('modal-comic');
      if (!modal) {
        if (onContinue) onContinue();
        return;
      }
      const lang = global.I18n.getLang();
      const tagEl = document.getElementById('comic-strip-tag');
      const titleEl = document.getElementById('comic-strip-title');
      const img1 = document.getElementById('comic-panel-img-1');
      const img2 = document.getElementById('comic-panel-img-2');
      const cap1 = document.getElementById('comic-panel-cap-1');
      const cap2 = document.getElementById('comic-panel-cap-2');
      const btn = document.getElementById('btn-comic-continue');

      if (tagEl) tagEl.textContent = cfg.tag || (lang === 'ru' ? 'ДЕНЬ Z • ХРОНИКА' : 'Z-DAY • CHRONICLE');
      if (titleEl) titleEl.textContent = cfg.title || 'ЧАС Z';
      if (img1 && cfg.img1) img1.src = cfg.img1 + '?v=v24';
      if (img2 && cfg.img2) img2.src = cfg.img2 + '?v=v24';
      if (cap1) cap1.textContent = cfg.cap1 || '';
      if (cap2) cap2.textContent = cfg.cap2 || '';
      if (btn) btn.textContent = cfg.btnText || (lang === 'ru' ? 'В БОЙ! →' : 'CONTINUE →');

      this._comicContinueCb = onContinue || null;
      modal.classList.remove('hidden');
    },

    startPrologueSequence() {
      const lang = global.I18n.getLang();
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ЧАС НУЛЬ' : 'Z-DAY • ZERO HOUR',
        title: lang === 'ru' ? 'ОСАДА КАРАНТИННОГО МОСТА' : 'SIEGE OF THE QUARANTINE BRIDGE',
        img1: './assets/comics/panel_prologue_1.jpg',
        cap1: lang === 'ru'
          ? '00:04. Тысячи заражённых смели внешний периметр! Карантинный мост пылает под натиском бесконечной орды.'
          : '00:04. Thousands of infected overran the perimeter! The quarantine bridge burns under an endless horde.',
        img2: './assets/comics/panel_convoy.jpg',
        cap2: lang === 'ru'
          ? 'Алекс десантируется в штурмовом Экзо-Мехе с Миниганом «Вулкан» и Огнемётом, чтобы задержать прорыв ценой всего!'
          : 'Alex drops in a Heavy Combat Exo-Mech with Vulcan Minigun & Flamethrower to hold the bridge!',
        btnText: lang === 'ru' ? 'ПРИНЯТЬ УДАР ОРДЫ! →' : 'HOLD THE BRIDGE! →'
      }, () => {
        this.launchMission({ mode: 'prologue' });
      });
    },

    handlePrologueComplete() {
      const lang = global.I18n.getLang();
      this.mapChapterId = null;
      const hadAutoDaily = this._autoDailyShown;
      this._autoDailyShown = true;
      this.showScreen('journal');
      this.openComicCutscene({
        tag: lang === 'ru' ? 'ДЕНЬ Z • ДЕНЬ 1' : 'Z-DAY • DAY 1',
        title: lang === 'ru' ? 'ПОРАЖЕНИЕ НА МОСТУ' : 'FALL INTO THE ABYSS',
        img1: './assets/comics/panel_prologue_2.jpg',
        cap1: lang === 'ru'
          ? 'Чудовищный «Объект Z-0: Бегемот» оказался неуязвим для обычных пуль — одним сокрушительным ударом он разорвал Экзо-Мех и обрушил мост!'
          : 'The colossal Project Z-0 Behemoth shrugged off gunfire, ripping the Exo-Mech apart and collapsing the bridge!',
        img2: './assets/comics/panel_boss_vault.jpg',
        cap2: lang === 'ru'
          ? 'Течение вынесло тебя на берег Старого города лишь с табельным пистолетом (+1 500$ и +5 💎). Собери убойный арсенал за 30 дней и уничтожь Бегемота Z-0 в его логове!'
          : 'Washed ashore in Old Town with only your sidearm (+1,500$ & +5 Gems). Build an arsenal across 30 Days and slay Behemoth Z-0!',
        btnText: lang === 'ru' ? 'НАЧАТЬ ПУТЬ МЕСТИ →' : 'BEGIN DAY 1 →'
      }, () => {
        if (!hadAutoDaily && global.SaveManager.canClaimDaily()) {
          this.openDailyRewardModal();
        }
      });
    },

    // Complete 30-Day Graphic Novel Chronicle — shown after EVERY completed Day (Days 1..30)!
    _getDayStorySpec(dayNum, lang) {
      const P = {
        dawn:    './assets/comics/panel_riverbank_dawn.jpg',
        lab:     './assets/comics/panel_lab_outbreak.jpg',
        prison:  './assets/comics/panel_prison_breach.jpg',
        train:   './assets/comics/panel_subway_train.jpg',
        bio:     './assets/comics/panel_bio_retrieval.jpg',
        convoy:  './assets/comics/panel_convoy.jpg',
        vault:   './assets/comics/panel_boss_vault.jpg',
        bridge1: './assets/comics/panel_prologue_1.jpg',
        bridge2: './assets/comics/panel_prologue_2.jpg',
        finale:  './assets/comics/panel_victory_finale.jpg'
      };
      const RU = {
        1:  ['ДЕНЬ 1 • ПЕРВЫЙ СИГНАЛ', P.dawn, 'Выбравшись из ледяной реки у руин моста, Алекс пробился к полицейскому ретранслятору Старого города.', P.lab, 'В эфире прорвался женский голос: биолог Виктория заблокирована в комплексе «Геном-Z» с образцами антидота!'],
        2:  ['ДЕНЬ 2 • СЛЕД МУТАГЕНА', P.lab, 'Собранные в лаборатории био-кейсы подтвердили худшее: вирус был искусственно ускорен штаммом Z-0.', P.bio, 'На кладбище уничтожены первые био-коконы, но из тюремного сектора уже слышен грохот тяжёлых шагов...'],
        3:  ['ДЕНЬ 3 • ПРОРЫВ ТЮРЬМЫ', P.convoy, 'Бронефургон прорвался через горящий квартал, а платформа метро доставила боеприпасы к тюремному блоку.', P.prison, 'Командир ОМОН Z пал! Среди его жетонов найден код допуска к секретному бункеру майора Виктора.'],
        4:  ['ДЕНЬ 4 • СПАСЕНИЕ ВИКТОРИИ', P.lab, 'Во время ночного затмения отряд ликвидировал элитных мутантов в крыле криогеники.', P.convoy, 'Виктория спасена! Она передаёт чертежи уязвимых узлов панциря «Бегемота Z-0» — нужны бронебойные калибры.'],
        5:  ['ДЕНЬ 5 • КРОВАВАЯ СКОТОБОЙНЯ', P.bio, 'Новые контейнеры с реагентами доставлены в полевой штаб под непрерывным натиском подрывников.', P.prison, 'Железномасочный Мясник скотобойни повержен! К отряду присоединяется ветеран спецназа майор Виктор.'],
        6:  ['ДЕНЬ 6 • ОГНЕННЫЙ КОРИДОР', P.convoy, 'Виктор ведёт группу через склады горючего — улицы кишат заражёнными пожарными и ползунами.', P.train, 'По туннелям метро переброшены припасы для зачистки последнего рубежа Старого города.'],
        7:  ['ДЕНЬ 7 • ПЕПЕЛ СТАРОГО ГОРОДА', P.bio, 'Огненный Бригадир пытался сжечь хранилище сыворотки, но шквальный огонь остановил гиганта.', P.lab, 'Виктория синтезировала первый стабилизатор: теперь группа готова идти к гнезду Матриарха.'],
        8:  ['ДЕНЬ 8 • ПЕРЕД ШТУРМОМ УЛЬЯ', P.prison, 'Все подступы к промзоне очищены от снайперских целей и ночных стай Сирен-крикуний.', P.vault, 'Разведка докладывает: вход на Сталелитейный завод перекрывает гигантская Кислотная Матриарх!'],
        9:  ['ДЕНЬ 9 • РАЙОН II ОТКРЫТ!', P.vault, 'Кислотная Матриарх уничтожена! Ворота Промзоны и заброшенных веток метро распахнуты.', P.bio, 'Впереди — раскалённые цеха завода, где корпорация ковала броню для проекта «Бегемот Z-0».'],
        10: ['ДЕНЬ 10 • ЖАР ЛИТЕЙНОГО ЦЕХА', P.bio, 'Среди кипящего шлака найдены журналы испытаний: у Бегемота Z-0 есть центральное био-ядро в груди.', P.train, 'По подземной ветке запущен бронесостав — это единственный быстрый путь между цехами.'],
        11: ['ДЕНЬ 11 • ОХОТА ВО ТЬМЕ', P.train, 'В обесточенных туннелях метро фонари на стволах выхватывают десятки прыгунов и гончих.', P.lab, 'Виктория расшифровала карту кабелей: главный реактор питает гнездо под Военным портом.'],
        12: ['ДЕНЬ 12 • ЩИТ КАРАТЕЛЯ', P.prison, 'Бронированный Каратель спецназа держал оборону депо, но его титановый щит разлетелся в щепки!', P.convoy, 'Захваченный армейский тягач открывает дорогу в глубокие технические штольни метро.'],
        13: ['ДЕНЬ 13 • РЕЛЬСЫ В АД', P.train, 'Скоростная платформа промчалась сквозь обвал туннеля под градом искр и визгом мутантов.', P.bio, 'Подобраны три герметичных кейса с плазменными ячейками для тяжёлого вооружения отряда.'],
        14: ['ДЕНЬ 14 • ГНЕЗДО ПОД ЗАВОДОМ', P.lab, 'В подвалах химкомбината взорваны четыре гигантских кокона, питавших округу спорами.', P.vault, 'По рации перехвачен приказ: заражённый Генерал Z стягивает гвардию к центральному мосту промзоны!'],
        15: ['ДЕНЬ 15 • ЗАСАДА ГЕНЕРАЛА Z', P.vault, 'Первая схватка с Генералом Z потрясла заводские своды — командир мутантов отступил в порт, потеряв авангард.', P.convoy, 'Половина пути позади! Отряд укрепляет бронефургон для прорыва к морскому побережью.'],
        16: ['ДЕНЬ 16 • КОНВОЙ СКВОЗЬ ПЛАМЯ', P.convoy, 'Фургон с выжившими прошёл сквозь горящую эстакаду под прикрытием пулемётного огня.', P.bio, 'Виктор нашёл склад крупнокалиберных боеприпасов — самое время вооружиться по максимуму!'],
        17: ['ДЕНЬ 17 • ЛЕДЯНОЙ РУБЕЖ', P.lab, 'Экспериментальные крио-смеси помогли заморозить лавину бегунов у северного шлюза.', P.train, 'Последний состав метро пробивает баррикаду на границе закрытого Военного порта.'],
        18: ['ДЕНЬ 18 • ПАДЕНИЕ ПРОМЗОНЫ', P.prison, 'Свирепый Мясник-Альфа пал у заводских ворот! Весь Второй район очищен от вожаков орды.', P.bridge1, 'За колючей проволокой открылся Район III — затопленный Военный порт и алый Био-Купол Z!'],
        19: ['ДЕНЬ 19 • ШТУРМ ВОЕННОГО ПОРТА', P.bridge1, 'Доки встретили отряд штормовым ливнем, воем сирен и плотными рядами бронированных громил.', P.vault, 'Именно здесь, под куполом карантина, скрывается «Объект Z-0: Бегемот», сокрушивший нас в Час Нуль!'],
        20: ['ДЕНЬ 20 • ЧЁРНЫЕ ЯЩИКИ ДОКОВ', P.bio, 'С затопленного пирса эвакуированы контейнеры с кодами запуска орбитального наведения.', P.convoy, 'Авиация союзников выходит на связь: ещё немного — и мы сможем вскрыть внешний периметр купола.'],
        21: ['ДЕНЬ 21 • СТРАЖ ПРИЧАЛА', P.prison, 'Тяжёлый штурмовой джаггернаут порта рухнул на бетонный пирс под шквалом свинца.', P.train, 'По портовой узкоколейке доставлен заряд взрывчатки для внешних гермоворот.'],
        22: ['ДЕНЬ 22 • ТЬМА ПОД КУПОЛОМ', P.lab, 'В подземном госпитале порта погас свет — бой при свете наствольных фонарей шёл за каждый метр.', P.bio, 'Виктория завершила калибровку бронебойных сердечников: теперь панцирь Z-0 уязвим!'],
        23: ['ДЕНЬ 23 • ПРОРЫВ ПЕРИМЕТРА', P.convoy, 'Бронефургон протаранил стальные заграждения карантинного сектора!', P.bridge2, 'Земля содрогается: из глубин комплекса поднимается первый клон серии Z-0!'],
        24: ['ДЕНЬ 24 • КЛОН БЕГЕМОТА ПОВЕРЖЕН!', P.bridge2, 'То, что казалось невозможным на мосту, свершилось: бронебойный залп пробил ядро младшего Бегемота!', P.vault, 'Но датчики зашкаливают — в центральном реакторе пробудился сам Пациент Ноль, вдвое яростнее прежнего!'],
        25: ['ДЕНЬ 25 • ОГНЕННЫЙ ДОК', P.bio, 'Четыре последних контейнера с нейтрализатором вируса отбиты у стаи химзащитников.', P.train, 'Подземная платформа вывозит раненых из зоны поражения перед решающим штурмом.'],
        26: ['ДЕНЬ 26 • КОЛЬЦО СЖИМАЕТСЯ', P.lab, 'Уничтожены главные био-коконы вентиляции — приток новых мутантов из шахт ослабевает.', P.prison, 'Генерал Z бросил в бой последние резервы портового гарнизона!'],
        27: ['ДЕНЬ 27 • КОНЕЦ ГЕНЕРАЛА Z', P.vault, 'Генерал Z окончательно разгромлен у входа в центральный лифт Био-Купола!', P.convoy, 'Путь в сердце эпицентра открыт. Осталось зачистить внутренние шлюзы реактора.'],
        28: ['ДЕНЬ 28 • ШЛЮЗЫ РЕАКТОРА', P.train, 'Грузовой состав пробил внутренний периметр лаборатории Z-0 под рёв аварийных сирен.', P.lab, 'Виктория запускает обратный отсчёт очистки воздуха — отступать больше некуда!'],
        29: ['ДЕНЬ 29 • КАнун РЕШАЮЩЕЙ БИТВЫ', P.bridge1, 'Вся орда комплекса стянулась к последнему залу. Патроны проверены, стволы раскалены добела.', P.bridge2, 'За стальной дверью ревёт тот самый Бегемот Z-0 с карантинного моста. Время вернуть долг!'],
        30: ['ДЕНЬ 30 • ПОБЕДА! ГОРОД СПАСЁН!', P.finale, 'Пациент Ноль «Бегемот Z-0» рухнул в дымящиеся руины Био-Купола! Вирусное ядро уничтожено навсегда.', P.convoy, 'На рассвете в порт входят спасательные вертолёты. Алекс, Виктория и Виктор выстояли все 30 дней ада!']
      };
      const EN = {
        1:  ['DAY 1 • FIRST SIGNAL', P.dawn, 'Crawling onto the rain-soaked Old Town riverbank, Alex fought through the undead to a police relay.', P.lab, 'A survivor broadcast broke through: biologist Victoria is trapped inside Bio-Lab Z with vaccine data!'],
        2:  ['DAY 2 • MUTAGEN TRAIL', P.lab, 'Retrieved lab bio-cases revealed the truth: the outbreak was accelerated by artificial Strain Z-0.', P.bio, 'Three cemetery bio-nests are ash, but heavy armored footsteps echo from the prison block...'],
        3:  ['DAY 3 • PRISON BREACH', P.convoy, 'The armored van smashed through Old Town while the metro flatbed rushed ammo to the cellblock.', P.prison, 'The Riot Juggernaut fell! On his belt: security clearance to Major Viktor\'s bunker.'],
        4:  ['DAY 4 • VICTORIA RESCUED', P.lab, 'Through total blackout, the squad hunted down elite mutants in the cryo-wing.', P.convoy, 'Victoria is safe! Her schematics reveal weak points in Behemoth Z-0\'s carapace — we need heavy firepower.'],
        5:  ['DAY 5 • SLAUGHTERHOUSE', P.bio, 'Critical reagent cases reached HQ despite relentless waves of TNT exploders.', P.prison, 'The iron-masked Slaughterhouse Butcher is dead, and veteran commando Viktor joins the squad!'],
        6:  ['DAY 6 • CORRIDOR OF FIRE', P.convoy, 'Viktor leads the push past burning fuel depots crawling with infected firefighters.', P.train, 'Subway flatbeds ferry supplies toward the final Old Town barricade.'],
        7:  ['DAY 7 • ASHES OF OLD TOWN', P.bio, 'The Inferno Fire Chief tried to torch the serum vault, only to fall under concentrated fire.', P.lab, 'Victoria synthesized the first stabilizer — time to hunt the Hive Matriarch.'],
        8:  ['DAY 8 • EVE OF THE HIVE', P.prison, 'All approaches to the industrial gate are cleared of screamers and night packs.', P.vault, 'Scouts confirm: the Toxic Matriarch blocks the bridge into Sector II!'],
        9:  ['DAY 9 • SECTOR II UNLOCKED!', P.vault, 'The Toxic Matriarch is slain! The gates to the Molten Foundry and Subway stand open.', P.bio, 'Ahead lie the roaring steelworks where Behemoth Z-0\'s containment armor was forged.'],
        10: ['DAY 10 • MOLTEN FOUNDRY', P.bio, 'Foundry logs confirm Behemoth Z-0 draws power from an exposed chest bio-reactor.', P.train, 'An armored metro flatbed is online — our fastest lifeline through the tunnels.'],
        11: ['DAY 11 • DARK TUNNELS', P.train, 'Gun-mounted flashlights cut through pitch-black subway tunnels swarming with hounds.', P.lab, 'Cable schematics point straight toward the Military Port Bio-Dome.'],
        12: ['DAY 12 • SHATTERED SHIELD', P.prison, 'The Iron Warden\'s riot shield shattered under heavy fire at the rail depot!', P.convoy, 'Capturing the depot opens the deep industrial artery eastward.'],
        13: ['DAY 13 • RAILS OF SPARKS', P.train, 'Sparks flew from steel wheels as we held the speeding flatbed against leaping mutants.', P.bio, 'Three high-energy plasma cases are secured for endgame weaponry.'],
        14: ['DAY 14 • FOUNDRY NESTS', P.lab, 'Four massive spore cocoons beneath the chemical plant have been wiped out.', P.vault, 'Intercepted radio chatter: infected General Z is massing troops at the overpass!'],
        15: ['DAY 15 • GENERAL Z AMBUSH', P.vault, 'Our first clash with General Z shook the foundry — wounded, he retreated toward the Naval Port.', P.convoy, 'Halfway through the 30-day siege! The convoy rolls toward the coast.'],
        16: ['DAY 16 • FLAMING OVERPASS', P.convoy, 'The survivor van plowed across the burning highway under heavy suppression.', P.bio, 'Viktor unlocked a heavy munitions cache — stock up for the port assault!'],
        17: ['DAY 17 • SUB-ZERO LINE', P.lab, 'Cryo canisters froze a massive runner surge at the northern floodgate.', P.train, 'The final subway train rams through the Military Port blockade!'],
        18: ['DAY 18 • SECTOR II CLEARED', P.prison, 'Alpha Butcher fell at the foundry gates — Sector II is ours!', P.bridge1, 'Beyond the seawall looms Sector III: the Military Port and the crimson Bio-Dome Z!'],
        19: ['DAY 19 • PORT ASSAULT', P.bridge1, 'Storm rain and klaxons greet us on the docks as armored brutes charge.', P.vault, 'Beneath that red Bio-Dome waits Project Z-0 Behemoth — the monster from the bridge!'],
        20: ['DAY 20 • DOCKSIDE CASES', P.bio, 'Targeting transponders were recovered from the flooded pier under heavy fire.', P.convoy, 'Allied strike jets are standing by once we breach the outer dome.'],
        21: ['DAY 21 • PIER ENFORCER', P.prison, 'The armored Port Juggernaut crashed onto the concrete dock!', P.train, 'Rail charges are moving toward the Bio-Dome blast doors.'],
        22: ['DAY 22 • HOSPITAL BLACKOUT', P.lab, 'Inside the dark bunker hospital, tactical weapon lights guided every shot.', P.bio, 'Victoria finished armor-piercing core calibration — Z-0 can now be killed!'],
        23: ['DAY 23 • BREACHING THE DOME', P.convoy, 'The armored van rammed straight through the quarantine checkpoint!', P.bridge2, 'Tremors shake the pier — a Z-0 prototype is rising from the pit!'],
        24: ['DAY 24 • Z-0 CLONE SLAIN!', P.bridge2, 'Armor-piercing fire shattered the Z-0 clone\'s chest core — our weapons work!', P.vault, 'Deep in the reactor vault, the true Patient Zero Behemoth awakens in fury!'],
        25: ['DAY 25 • BURNING PIER', P.bio, 'The final four viral neutralizer cases are secured from hazmat squads.', P.train, 'An underground rail car evacuates survivors clear of the blast zone.'],
        26: ['DAY 26 • CHOKING THE HIVE', P.lab, 'Destroying the ventilation cocoons cut off reinforcements from the lower shafts.', P.prison, 'General Z commits his final elite guard to defend the reactor!'],
        27: ['DAY 27 • FALL OF GENERAL Z', P.vault, 'General Z fell before the Bio-Dome core elevator!', P.convoy, 'The path into Ground Zero is open — only the inner airlocks remain.'],
        28: ['DAY 28 • REACTOR AIRLOCKS', P.train, 'Our rail flatbed smashed into the inner Z-0 sub-level under blaring klaxons.', P.lab, 'Victoria armed the atmospheric purge — no turning back now!'],
        29: ['DAY 29 • EVE OF VENGEANCE', P.bridge1, 'Every remaining mutant converged on the core chamber. Barrels glow red-hot.', P.bridge2, 'Behind the blast door roars the very Behemoth Z-0 that threw us off the bridge!'],
        30: ['DAY 30 • VICTORY! CITY SAVED!', P.finale, 'Patient Zero Behemoth Z-0 lies defeated in the smoking ruins of the Bio-Dome!', P.convoy, 'Rescue helicopters touch down at sunrise — Alex, Victoria, and Viktor survived all 30 Days!']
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
      if (onContinue) onContinue();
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
      if (dayNum >= 19 && !s.seenComics.act3) {
        s.seenComics.act3 = true;
        global.SaveManager.save();
        this.openDayStoryComic(19);
      } else if (dayNum >= 9 && !s.seenComics.act2) {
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
        global.SaveManager.DAILY_REWARDS.forEach((rw, idx) => {
          const box = document.createElement('div');
          box.className = 'zd-cup-item' + (idx === curIdx ? ' active-cup' : (idx < curIdx ? ' claimed-cup' : ''));
          const valStr = rw.gems ? ('💎 ' + rw.gems) : ('$ ' + rw.cash);
          box.innerHTML =
            '<div class="zd-cup-ico">' + this._icons.trophyCup + '</div>' +
            '<div class="zd-cup-val">' + valStr + '</div>';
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

    openSlotsModal() {
      document.getElementById('slots-result-msg').textContent = global.I18n.t('slotsPrompt');
      document.getElementById('modal-slots').classList.remove('hidden');
    },

    _runSlotSpin(freeFromAd) {
      const res = global.SaveManager.spinSlots(freeFromAd);
      if (!res) {
        this.showToast(global.I18n.t('notEnoughMoney'));
        return;
      }
      const rEls = [0, 1, 2].map((i) => document.getElementById('slot-reel-' + i));
      const pool = [
        global.I18n.t('slotReelCash'),
        global.I18n.t('slotReelGem'),
        global.I18n.t('slotReelShd'),
        global.I18n.t('slotReelAir'),
        global.I18n.t('slotReelMed'),
        global.I18n.t('slotReelJackpot')
      ];
      let ticks = 0;
      const iv = setInterval(() => {
        ticks++;
        rEls.forEach((el, idx) => {
          if (el) el.textContent = ticks > 7 + idx * 3 ? res.reels[idx] : pool[Math.floor(Math.random() * pool.length)];
        });
        if (ticks >= 16) {
          clearInterval(iv);
          document.getElementById('slots-result-msg').textContent = res.label;
          global.AudioEngine.playVictory();
          this.updateTopBar();
          this.showToast(res.label);
        }
      }, 55);
    },

    openUpgradeModal(wid) {
      const s = global.SaveManager.state;
      const w = global.GameData.WEAPON_MAP[wid];
      const lv = s.ownedWeapons[wid] || 1;
      if (!w || lv >= 5) return;
      this.upgradeModalWeaponId = wid;
      const lang = global.I18n.getLang();
      const cur = global.GameData.getWeaponStats(wid, lv);
      const nxt = global.GameData.getWeaponStats(wid, lv + 1);
      const dmgCur = w.pellets > 1 ? cur.damage * w.pellets : cur.damage;
      const dmgNxt = w.pellets > 1 ? nxt.damage * w.pellets : nxt.damage;
      const critPct = Math.round((0.08 + (w.bonusCrit || 0) + (w.pierce > 2 ? 0.08 : 0)) * 100);
      const lvWord = global.I18n.t('lvlShort');

      document.getElementById('upg-modal-title').textContent = (w.name[lang] || w.name.ru).toUpperCase() + '  ' + lvWord + lv + ' ➜ ' + lvWord + (lv + 1);
      document.getElementById('upg-art-before').innerHTML = this._weaponArt(wid);
      document.getElementById('upg-art-after').innerHTML = this._weaponArt(wid);
      document.getElementById('upg-modal-bars').innerHTML =
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-pwr">' + global.I18n.t('statDmg') + '</span>' + this._buildSegmentsHtml(dmgCur, 310, dmgNxt) + '<b class="zd-seg-val">' + dmgCur + '→' + dmgNxt + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-rate">' + global.I18n.t('statRate') + '</span>' + this._buildSegmentsHtml(cur.fireRate, 15, nxt.fireRate) + '<b class="zd-seg-val">' + cur.fireRate + '→' + nxt.fireRate + '</b></div>' +
        '<div class="zd-seg-row"><span class="zd-seg-label lbl-crit">' + global.I18n.t('statCrit') + '</span>' + this._buildSegmentsHtml(critPct, 50, null) + '<b class="zd-seg-val">' + critPct + '%</b></div>';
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

    _startVictoryHeroAnim(survId) {
      this._stopVictoryHeroAnim();
      const canvas = document.getElementById('vic-hero-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const cid = (survId || 'alex').replace('hero_', '').replace('_body', '');
      if (!this._vicPartCache) this._vicPartCache = {};
      if (!this._vicPartCache[cid]) {
        const entry = { loaded: 0 };
        ['head', 'torso', 'arm_full', 'thigh', 'shin'].forEach((p) => {
          const im = new Image();
          im.onload = () => { entry[p] = im; entry.loaded++; };
          im.src = './assets/parts/' + cid + '/' + p + '.png?v=v24';
        });
        this._vicPartCache[cid] = entry;
      }
      const parts = this._vicPartCache[cid];
      const save = global.SaveManager ? global.SaveManager.state : null;
      const wid = (save && save.lastWeaponId && save.ownedWeapons[save.lastWeaponId]) ? save.lastWeaponId : ((save && save.equipped && save.equipped[0]) || 'pistol');

      const drawPivotImg = (img, px, py, w, h, pivX, pivY, rot, dim) => {
        if (!img || !img.naturalWidth) return;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        if (dim) ctx.filter = 'brightness(0.76)';
        ctx.drawImage(img, -w * pivX, -h * pivY, w, h);
        ctx.restore();
      };

      const t0 = performance.now();
      const tick = (now) => {
        const vicModal = document.getElementById('modal-victory');
        if (!vicModal || vicModal.classList.contains('hidden')) {
          this._vicAnimRaf = null;
          return;
        }
        const t = (now - t0) * 0.001;
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // Soft natural ground shadow right beneath both sneakers (ZERO oval disc / pedestal circle!)
        const groundY = H - 28;
        ctx.save();
        ctx.translate(W * 0.48, groundY + 3);
        ctx.scale(1, 0.22);
        const shGrd = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
        shGrd.addColorStop(0, 'rgba(5, 7, 12, 0.58)');
        shGrd.addColorStop(0.65, 'rgba(5, 7, 12, 0.24)');
        shGrd.addColorStop(1, 'rgba(5, 7, 12, 0)');
        ctx.fillStyle = shGrd;
        ctx.beginPath();
        ctx.arc(0, 0, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (parts.loaded >= 5) {
          const groove = Math.sin(t * 2.8);
          const tap = Math.max(0, Math.sin(t * 5.6)); // Rhythmic chill sneaker toe-tap!
          const sc = 1.48;
          const cx = W * 0.47 + groove * 2.2;
          const pelvisY = groundY - 49 + Math.abs(groove) * 1.8;

          // Back Leg (athletic longer legs planted firmly on street)
          const hipBX = cx - 5.5 * sc, hipBY = pelvisY + 2;
          drawPivotImg(parts.thigh, hipBX, hipBY, 13.4 * sc, 23.0 * sc, 0.50, 0.20, -0.10, true);
          drawPivotImg(parts.shin, hipBX - 1.5, hipBY + 13.0 * sc, 16.8 * sc, 27.2 * sc, 0.40, 0.22, 0.04, true);

          // Relaxed weapon resting coolly over back shoulder / side
          const weapCanvas = (global.WeaponsArt && global.WeaponsArt.getCanvasTexture) ? global.WeaponsArt.getCanvasTexture(wid) : null;
          const shBX = cx + 8 * sc, shBY = pelvisY - 19 * sc;
          drawPivotImg(parts.arm_full, shBX, shBY, 24 * sc, 8.5 * sc, 0.12, 0.50, -0.48 + groove * 0.05, true);
          if (weapCanvas) {
            const ww = 64 * (wid === 'pistol' || wid === 'deagle' || wid === 'uzi' ? 0.82 : 1.12);
            const wh = ww * (weapCanvas.height / Math.max(1, weapCanvas.width));
            ctx.save();
            ctx.translate(shBX + 14 * sc, shBY - 7 * sc);
            ctx.rotate(-0.62 + groove * 0.06);
            ctx.drawImage(weapCanvas, -ww * 0.25, -wh * 0.55, ww, wh);
            ctx.restore();
          }

          // Front Leg (cool forward knee bend + rhythmic sneaker toe-tap on the beat!)
          const hipFX = cx + 4.8 * sc, hipFY = pelvisY + 2;
          drawPivotImg(parts.thigh, hipFX, hipFY, 13.4 * sc, 23.0 * sc, 0.50, 0.20, 0.14, false);
          drawPivotImg(parts.shin, hipFX + 2.2, hipFY + 13.0 * sc, 16.8 * sc, 27.2 * sc, 0.40, 0.22, -0.06 - tap * 0.20, false);

          // Torso & Head (relaxed upright groove + happy head nod)
          const torsoRot = groove * 0.035;
          drawPivotImg(parts.torso, cx, pelvisY + 4, 29 * sc, 33 * sc, 0.52, 0.88, torsoRot, false);
          const neckX = cx + 1 * sc + torsoRot * 20, neckY = pelvisY - 22 * sc;
          drawPivotImg(parts.head, neckX, neckY, 46 * sc * (parts.head.naturalWidth / Math.max(1, parts.head.naturalHeight)), 46 * sc, 0.58, 0.88, -0.04 + Math.sin(t * 2.8 - 0.5) * 0.065, false);

          // Front Arm resting relaxed down at hip/belt!
          const shFX = cx - 8.5 * sc, shFY = pelvisY - 18.5 * sc;
          drawPivotImg(parts.arm_full, shFX, shFY, 22 * sc, 8.5 * sc, 0.12, 0.50, 1.32 + groove * 0.05, false);

          // Floating comic chill whistle notes!
          ctx.font = '900 16px "Segoe UI", sans-serif';
          for (let n = 0; n < 2; n++) {
            const ph = (t * 0.55 + n * 0.5) % 1;
            const nx = cx + 38 + n * 14 + Math.sin(t * 3 + n) * 5;
            const ny = neckY - 28 - ph * 34;
            ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.92;
            ctx.fillStyle = '#07090d';
            ctx.fillText(n === 0 ? '♪' : '♫', nx + 1.5, ny + 1.5);
            ctx.fillStyle = '#fde047';
            ctx.fillText(n === 0 ? '♪' : '♫', nx, ny);
          }
          ctx.globalAlpha = 1;
        }
        this._vicAnimRaf = requestAnimationFrame(tick);
      };
      this._vicAnimRaf = requestAnimationFrame(tick);
    },

    openPause() {
      if (!global.GameEngine.active || global.GameEngine.ended) return;
      if (global.resetAllInputs) global.resetAllInputs();
      global.GameEngine.setPaused(true);
      document.getElementById('modal-pause').classList.remove('hidden');
    },

    closePause() {
      document.getElementById('modal-pause').classList.add('hidden');
      global.GameEngine.setPaused(false);
    },

    _animateCount(el, target, prefix, suffix) {
      if (!el) return;
      const start = performance.now();
      const dur = 480;
      const step = (now) => {
        const frac = Math.min(1, (now - start) / dur);
        const val = Math.round(target * (1 - Math.pow(1 - frac, 3)));
        el.textContent = (prefix || '') + val + (suffix || '');
        if (frac < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    showMissionResult(res) {
      this.lastResult = res;
      const lang = global.I18n.getLang();
      if (res.victory) {
        const surv = global.SaveManager.getSelectedSurvivor();
        const vicPort = document.getElementById('vic-hero-portrait');
        if (vicPort && surv) vicPort.src = surv.imgPath || surv.portraitPath;

        const remPins = global.SaveManager.getRemainingDayMissions(res.day).length;
        if (res.dayAdvanced || res.allCleared) {
          this._pendingStoryDay = res.day;
        }
        const titleEl = document.getElementById('victory-title');
        if (titleEl) {
          if (res.dayAdvanced || res.allCleared) {
            titleEl.textContent = (lang === 'ru' ? ('ДЕНЬ ' + res.day + ' ПОЛНОСТЬЮ ЗАЧИЩЕН!') : ('DAY ' + res.day + ' COMPLETE!'));
          } else {
            titleEl.textContent = (lang === 'ru'
              ? ('ДЕНЬ ' + res.day + ' • ОСТАЛОСЬ ТОЧЕК: ' + remPins)
              : ('DAY ' + res.day + ' • TASKS LEFT: ' + remPins));
          }
        }
        const nextLbl = document.getElementById('btn-vic-next-lbl');
        if (nextLbl) {
          if (res.dayAdvanced) {
            nextLbl.textContent = lang === 'ru' ? ('ПЕРЕЙТИ К ДНЮ ' + res.unlockedDay + ' →') : ('ADVANCE TO DAY ' + res.unlockedDay + ' →');
          } else {
            nextLbl.textContent = lang === 'ru' ? ('НА КАРТУ (ОСТАЛОСЬ: ' + remPins + ') →') : ('BACK TO MAP (' + remPins + ' LEFT) →');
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
        if (lootEl) lootEl.textContent = (lang === 'ru' ? 'Серии +' : 'Combos +$') + (res.loot || 0) + (lang === 'ru' ? '$' : '');
        if (bonusEl) bonusEl.textContent = '$' + (res.bonus || 0);
        if (hpBonEl) hpBonEl.textContent = (lang === 'ru' ? 'ОЗ +' : 'HP +$') + (res.hpBonus || 0) + (lang === 'ru' ? '$' : '');
        document.getElementById('vic-gems').textContent = global.I18n.t('gemGain', { n: res.gems || 0 });
        this._animateCount(document.getElementById('vic-total'), res.total, '$', '');
        this._startVictoryHeroAnim(surv ? surv.id : 'alex');

        document.getElementById('btn-vic-double').classList.remove('hidden');
        document.getElementById('modal-victory').classList.remove('hidden');
      } else {
        const defBadge = document.getElementById('defeat-badge');
        const defTitle = document.getElementById('defeat-title');
        if (res.mode === 'training') {
          if (defBadge) defBadge.textContent = lang === 'ru' ? 'ПОЛИГОН ЗАВЕРШЁН' : 'TRAINING FINISHED';
          if (defTitle) defTitle.textContent = lang === 'ru' ? ('ЗАРАБОТАНО +' + res.salvaged + '$!') : ('EARNED +$' + res.salvaged + '!');
        } else {
          if (defBadge) defBadge.textContent = global.I18n.t('defeatBadge');
          if (defTitle) defTitle.textContent = global.I18n.t('defeatTitle');
        }
        document.getElementById('def-kills').textContent = String(res.kills);
        document.getElementById('def-loot').textContent = '$' + res.salvaged;
        const waveRow = document.getElementById('def-wave-row');
        if (res.mode === 'endless') {
          waveRow.classList.remove('hidden');
          document.getElementById('def-wave').textContent = String(res.wave);
        } else {
          waveRow.classList.add('hidden');
        }
        document.getElementById('btn-def-revive').classList.toggle('hidden', !res.canRevive);
        document.getElementById('modal-defeat').classList.remove('hidden');
      }
      this.updateTopBar();
    }
  });
})(window);
