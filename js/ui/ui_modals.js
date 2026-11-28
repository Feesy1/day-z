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
      const closeBtn = document.getElementById('btn-comic-close');
      const threatOv = document.getElementById('comic-threat-overlay');

      if (tagEl) tagEl.textContent = cfg.tag || (lang === 'ru' ? 'ДЕНЬ Z • ХРОНИКА' : 'Z-DAY • CHRONICLE');
      if (titleEl) titleEl.textContent = cfg.title || 'ЧАС Z';

      const pages = [{ img: cfg.img1 || './assets/comics/panel_prologue_1.jpg', cap: cfg.cap1 || '' }];
      if (cfg.img2 && !cfg.singlePanel) {
        pages.push({ img: cfg.img2, cap: cfg.cap2 || '' });
      }
      this._comicPages = pages;
      this._comicPageIdx = 0;
      this._comicCfg = cfg;
      this._comicContinueCb = onContinue || null;
      this._comicCancelCb = cfg.onCancel || null;

      if (threatOv) {
        if (cfg.threat) {
          threatOv.classList.toggle('is-debut', !!cfg.threat.isDebut);
          threatOv.classList.remove('hidden');
          const tImg = document.getElementById('comic-threat-fs-img');
          const tBdg = document.getElementById('comic-threat-fs-badge');
          const tNm = document.getElementById('comic-threat-fs-name');
          const tDs = document.getElementById('comic-threat-fs-desc');
          if (tImg) tImg.src = cfg.threat.img + '?v=v33';
          if (tBdg) tBdg.textContent = cfg.threat.badge || '';
          if (tNm) tNm.textContent = cfg.threat.name || '';
          if (tDs) tDs.textContent = cfg.threat.desc || '';
        } else {
          threatOv.classList.add('hidden');
        }
      }

      if (closeBtn) closeBtn.classList.toggle('hidden', !cfg.onCancel);
      this._stopComicVfxLoop();
      this.setComicPage(0);
      modal.classList.remove('hidden');
    },

    setComicPage(idx) {
      const pages = this._comicPages || [];
      if (!pages.length) return;
      const clamped = Math.max(0, Math.min(pages.length - 1, idx | 0));
      this._comicPageIdx = clamped;
      const p = pages[clamped];
      const cfg = this._comicCfg || {};
      const lang = global.I18n.getLang();

      const img1 = document.getElementById('comic-panel-img-1');
      const cap1 = document.getElementById('comic-panel-cap-1');
      const pillsWrap = document.getElementById('comic-page-pills');
      const p1Btn = document.getElementById('btn-comic-p1');
      const p2Btn = document.getElementById('btn-comic-p2');
      const skipBtn = document.getElementById('btn-comic-skip');
      const backBtn = document.getElementById('btn-comic-back-brief');
      const nextBtn = document.getElementById('btn-comic-continue');

      if (img1 && p.img) {
        img1.classList.remove('kb-active');
        img1.src = p.img + (p.img.indexOf('?') >= 0 ? '' : '?v=v33');
        void img1.offsetWidth;
        img1.classList.add('kb-active');
      }
      if (cap1) cap1.textContent = p.cap || '';

      const multi = pages.length > 1;
      if (pillsWrap) pillsWrap.classList.toggle('hidden', !multi);
      if (p1Btn) {
        p1Btn.textContent = lang === 'ru' ? 'КАДР 1/2' : 'PANEL 1/2';
        p1Btn.classList.toggle('active', clamped === 0);
      }
      if (p2Btn) {
        p2Btn.textContent = lang === 'ru' ? 'КАДР 2/2' : 'PANEL 2/2';
        p2Btn.classList.toggle('active', clamped === 1);
      }
      if (skipBtn) {
        skipBtn.textContent = lang === 'ru' ? 'ПРОПУСТИТЬ ⏭' : 'SKIP ⏭';
        skipBtn.classList.toggle('hidden', !(multi && clamped < pages.length - 1));
      }

      if (backBtn) {
        if (multi && clamped > 0) {
          backBtn.textContent = lang === 'ru' ? '← КАДР 1' : '← PANEL 1';
          backBtn.classList.remove('hidden');
        } else if (cfg.onCancel) {
          backBtn.textContent = cfg.cancelText || (lang === 'ru' ? '← К БРИФИНГУ' : '← BRIEFING');
          backBtn.classList.remove('hidden');
        } else {
          backBtn.classList.add('hidden');
        }
      }

      if (nextBtn) {
        if (multi && clamped < pages.length - 1) {
          nextBtn.textContent = lang === 'ru'
            ? ('ДАЛЕЕ (' + (clamped + 1) + '/' + pages.length + ') →')
            : ('NEXT (' + (clamped + 1) + '/' + pages.length + ') →');
        } else {
          nextBtn.textContent = cfg.btnText || (lang === 'ru' ? 'ПРОДОЛЖИТЬ →' : 'CONTINUE →');
        }
      }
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
      const pages = this._comicPages || [];
      if (this._comicPageIdx < pages.length - 1) {
        this.setComicPage(this._comicPageIdx + 1);
        return;
      }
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

      this.openComicCutscene({
        singlePanel: true,
        tag: (lang === 'ru' ? 'ДЕНЬ ' : 'DAY ') + m.day + (m.stepTag ? (' • ЭТАП ' + m.stepTag) : '') + ' • 📍 ' + locName,
        title: storyHeading,
        img1: m.comicImg || biome.preview || './assets/bg_zd_street.jpg',
        cap1: rawStory,
        threat: threatCfg,
        btnText: lang === 'ru' ? 'В БОЙ! →' : 'START BATTLE! →',
        cancelText: lang === 'ru' ? '⚙ ЭКИПИРОВКА И БРИФИНГ' : '⚙ BRIEFING & GEAR',
        onCancel: onBackToBriefing || null
      }, onFight);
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

    // Complete 20-Panel Graphic Novel Chronicle — distinct, non-repeating comic art across Days 1..30!
    _getDayStorySpec(dayNum, lang) {
      const P = {
        dawn:     './assets/comics/panel_riverbank_dawn.jpg',
        lab:      './assets/comics/panel_lab_outbreak.jpg',
        prison:   './assets/comics/panel_prison_breach.jpg',
        train:    './assets/comics/panel_subway_train.jpg',
        bio:      './assets/comics/panel_bio_retrieval.jpg',
        convoy:   './assets/comics/panel_convoy.jpg',
        vault:    './assets/comics/panel_boss_vault.jpg',
        bridge1:  './assets/comics/panel_prologue_1.jpg',
        bridge2:  './assets/comics/panel_prologue_2.jpg',
        finale:   './assets/comics/panel_victory_finale.jpg',
        foundry:  './assets/comics/panel_foundry_forge.jpg',
        crypt:    './assets/comics/panel_cemetery_crypt.jpg',
        hospital: './assets/comics/panel_hospital_blackout.jpg',
        sniper:   './assets/comics/panel_sniper_rooftop.jpg',
        docks:    './assets/comics/panel_port_docks.jpg',
        hive:     './assets/comics/panel_matriarch_hive.jpg',
        warden:   './assets/comics/panel_warden_depot.jpg',
        butcher:  './assets/comics/panel_butcher_slaughter.jpg',
        general:  './assets/comics/panel_general_ambush.jpg',
        reactor:  './assets/comics/panel_reactor_core.jpg'
      };
      const RU = {
        1:  ['ДЕНЬ 1 • ПЕРВЫЙ СИГНАЛ', P.dawn, 'Выбравшись из ледяной реки у руин моста, Алекс пробился к полицейскому ретранслятору Старого города.', P.lab, 'В эфире прорвался женский голос: биолог Виктория заблокирована в комплексе «Геном-Z» с образцами антидота!'],
        2:  ['ДЕНЬ 2 • СЛЕД МУТАГЕНА', P.crypt, 'На старом кладбище сожжены первые пульсирующие коконы, а контейнеры с реагентами по одному эвакуированы в штаб.', P.bio, 'Собранные реагенты указывают на тюремный сектор — оттуда уже доносится тяжёлый грохот Командира ОМОН Z!'],
        3:  ['ДЕНЬ 3 • ПРОРЫВ ТЮРЬМЫ', P.convoy, 'Бронефургон прорвался через горящий квартал, доставив боеприпасы к тюремному блоку.', P.prison, 'Командир ОМОН Z пал! Среди его жетонов найден код допуска к секретному бункеру майора Виктора.'],
        4:  ['ДЕНЬ 4 • СПАСЕНИЕ ВИКТОРИИ', P.hospital, 'Во время ночного затмения отряд с наствольными фонарями зачистил крыло карантина от Сирен-крикуний.', P.sniper, 'Виктория спасена! С крыши она указывает путь к скотобойне, где держит оборону майор Виктор.'],
        5:  ['ДЕНЬ 5 • КРОВАВАЯ СКОТОБОЙНЯ', P.butcher, 'В ледяном тумане хладокомбината повержен железномасочный Мясник с гигантским тесаком!', P.warden, 'К отряду присоединяется ветеран спецназа майор Виктор — вместе мы вскрываем оружейный архив «Z-0».'],
        6:  ['ДЕНЬ 6 • ОГНЕННЫЙ КОРИДОР', P.docks, 'У речного терминала улицы кишат заражёнными пожарными, чумными гончими и ползунами.', P.train, 'Сцепка бронированных вагонов метро на полном ходу пробивает путь к южной границе Старого города.'],
        7:  ['ДЕНЬ 7 • ПЕПЕЛ СТАРОГО ГОРОДА', P.bio, 'Огненный Бригадир пытался сжечь хранилище сыворотки, но шквальный огонь остановил гиганта.', P.lab, 'Виктория синтезировала первый стабилизатор: теперь группа готова спуститься к гнезду Матриарха.'],
        8:  ['ДЕНЬ 8 • ПЕРЕД ШТУРМОМ УЛЬЯ', P.crypt, 'Все подступы к промзоне очищены от ночных стай чумных гончих и элитных мутантов.', P.sniper, 'Дозор с высотки докладывает: подземный вестибюль перед заводом превращён в гнездо Матриарха!'],
        9:  ['ДЕНЬ 9 • РАЙОН II ОТКРЫТ!', P.hive, 'Кислотная Матриарх уничтожена среди разорванных био-коконов! Ворота Промзоны и веток метро распахнуты.', P.bridge1, 'Позади остался разрушенный мост Часа Нуль — впереди гудят литейные цеха корпорации.'],
        10: ['ДЕНЬ 10 • ЖАР ЛИТЕЙНОГО ЦЕХА', P.foundry, 'Над чанами кипящей стали найдены журналы испытаний: у Бегемота Z-0 есть центральное био-ядро в груди.', P.warden, 'Дальнейший путь по рельсовому депо перекрыл бронированный отряд спецназа с титановыми щитами.'],
        11: ['ДЕНЬ 11 • ОХОТА ВО ТЬМЕ', P.hospital, 'В обесточенных технических коридорах лучи фонарей выхватывают прыгунов и крикуний, ускоряющих стаю.', P.lab, 'Виктория расшифровала схему энергосети: главный реактор питает гнездо под Военным портом.'],
        12: ['ДЕНЬ 12 • ЩИТ КАРАТЕЛЯ', P.prison, 'Бронированный Каратель спецназа держал оборону укреплённого блока, но его щит разлетелся в щепки!', P.convoy, 'Захваченный армейский тягач открывает прямую магистраль через индустриальный сектор.'],
        13: ['ДЕНЬ 13 • РЕЛЬСЫ В АД', P.train, 'Крыши сцепленных вагонов метро содрогаются от прыжков гончих и искр под колёсными тележками.', P.foundry, 'По одному вынесены три герметичных контейнера с плазменными ячейками из глубины цеха.'],
        14: ['ДЕНЬ 14 • ГНЕЗДО ПОД ЗАВОДОМ', P.hive, 'В нижних туннелях химкомбината взорваны гигантские споровые коконы, питавшие округу мутагеном.', P.crypt, 'По рации перехвачен приказ: заражённый Генерал Z ведёт колонну гвардии через старый погост к эстакаде!'],
        15: ['ДЕНЬ 15 • ЗАСАДА ГЕНЕРАЛА Z', P.general, 'Под проливным дождём и светом алых фальшфейеров отряд принял бой с колонной Генерала Z!', P.sniper, 'Половина пути позади: раненый командир мутантов отступил к морскому побережью Военного порта.'],
        16: ['ДЕНЬ 16 • КОНВОЙ СКВОЗЬ ПЛАМЯ', P.convoy, 'Бронефургон с выжившими протаранил заслоны на горящей эстакаде под прикрытием пулемётного огня.', P.foundry, 'Виктор вскрыл армейский склад крупнокалиберного вооружения в северном цеху.'],
        17: ['ДЕНЬ 17 • ЛЕДЯНОЙ РУБЕЖ', P.hospital, 'В обесточенных терминалах крио-смеси помогли остановить лавину стремительных бегунов.', P.warden, 'Передовой штурмовой отряд пробивает последнюю баррикаду на границе закрытого Военного порта.'],
        18: ['ДЕНЬ 18 • ПАДЕНИЕ ПРОМЗОНЫ', P.butcher, 'Свирепый Мясник-Альфа пал у заводских ворот! Весь Второй район очищен от вожаков орды.', P.bridge2, 'За колючей проволокой ждёт расплата за поражение Часа Нуль — штормовой Военный порт!'],
        19: ['ДЕНЬ 19 • ШТУРМ ВОЕННОГО ПОРТА', P.docks, 'Портовые причалы встретили отряд штормовым ливнем, светом кранов и стаями чумных гончих.', P.vault, 'Именно здесь, под куполом карантина, скрывается «Объект Z-0: Бегемот», сокрушивший нас в Час Нуль!'],
        20: ['ДЕНЬ 20 • ЧЁРНЫЕ ЯЩИКИ ДОКОВ', P.bio, 'С затопленного пирса по одному вынесены секретные кейсы с кодами орбитального наведения.', P.sniper, 'Авиация союзников выходит на связь: ещё немного — и мы вскроем внешний периметр купола.'],
        21: ['ДЕНЬ 21 • СТРАЖ ПРИЧАЛА', P.warden, 'Тяжёлый штурмовой Джаггернаут порта рухнул на мокрый бетон под шквалом бронебойного свинца.', P.train, 'По портовой ветке метро переброшены заряды для подрыва внешних гермоворот.'],
        22: ['ДЕНЬ 22 • ТЬМА ПОД КУПОЛОМ', P.hospital, 'В подземном госпитале бункера погас свет — бой при свете наствольных фонарях шёл за каждый метр.', P.lab, 'Виктория завершила калибровку бронебойных сердечников: теперь панцирь Z-0 уязвим!'],
        23: ['ДЕНЬ 23 • ПРОРЫВ ПЕРИМЕТРА', P.convoy, 'Бронефургон на полном ходу протаранил стальные заграждения карантинного сектора порта!', P.docks, 'Сирены пирса ревут: за пробитым шлюзом берегового бункера пробуждается клон серии Z-0!'],
        24: ['ДЕНЬ 24 • КЛОН БЕГЕМОТА ПОВЕРЖЕН!', P.bridge2, 'То, что казалось невозможным на мосту, свершилось: залп пробил ядро младшего клона Бегемота!', P.reactor, 'Но датчики зашкаливают — в центральном зале реактора ревёт сам Пациент Ноль!'],
        25: ['ДЕНЬ 25 • ОГНЕННЫЙ АРСЕНАЛ', P.foundry, 'В подземной кузнице захвачены тяжёлые энергоячейки для рельсотронов и плазменных пушек.', P.bio, 'Последние контейнеры с нейтрализатором по одному доставлены в штаб — всё готово к спуску.'],
        26: ['ДЕНЬ 26 • КОЛЬЦО СЖИМАЕТСЯ', P.hive, 'Уничтожены главные био-коконы вентиляционных шахт — приток свежих мутантов иссякает.', P.sniper, 'Разведка засекла колонну: Генерал Z стянул остатки гвардии к центральному подъёмнику купола!'],
        27: ['ДЕНЬ 27 • КОНЕЦ ГЕНЕРАЛА Z', P.general, 'Генерал Z окончательно разгромлен у входа в бронированную шахту Био-Купола!', P.warden, 'Элитная стража повержена — путь к внутренним шлюзам главного реактора открыт.'],
        28: ['ДЕНЬ 28 • ШЛЮЗЫ РЕАКТОРА', P.train, 'Подземный состав пробил внутреннее кольцо лаборатории Z-0 под вой аварийных сирен.', P.reactor, 'Впереди полыхают красные колбы главного реактора — отступать больше некуда!'],
        29: ['ДЕНЬ 29 • КАНУН РЕШАЮЩЕЙ БИТВЫ', P.bridge1, 'Память возвращает к пылающему мосту Часа Нуль. Стволы проверены, ленты заряжены до отказа.', P.lab, 'Виктория запускает финальный протокол очистки био-ядра. Время вернуть долг Бегемоту Z-0!'],
        30: ['ДЕНЬ 30 • ПОБЕДА! ГОРОД СПАСЁН!', P.vault, 'Пациент Ноль «Бегемот Z-0» рухнул в дымящиеся руины реактора! Вирусное ядро уничтожено навсегда.', P.finale, 'На рассвете над спасённым городом поднимается солнце. Алекс, Виктория и Виктор выстояли все 30 дней!']
      };
      const EN = {
        1:  ['DAY 1 • FIRST SIGNAL', P.dawn, 'Crawling onto the rain-soaked Old Town riverbank, Alex fought through the undead to a police relay.', P.lab, 'A survivor broadcast broke through: biologist Victoria is trapped inside Bio-Lab Z with vaccine data!'],
        2:  ['DAY 2 • MUTAGEN TRAIL', P.crypt, 'First spore cocoons burned in the cemetery while reagent cases were extracted one by one to HQ.', P.bio, 'Recovered samples point straight to the prison block — the Riot Juggernaut approaches!'],
        3:  ['DAY 3 • PRISON BREACH', P.convoy, 'The armored van smashed through Old Town delivering heavy ammo to the cellblock.', P.prison, 'The Riot Juggernaut fell! On his belt: security clearance to Major Viktor\'s bunker.'],
        4:  ['DAY 4 • VICTORIA RESCUED', P.hospital, 'Through total hospital blackout, weapon flashlights guided the squad past shrieking Screamers.', P.sniper, 'Victoria is safe! From the rooftop she spots the slaughterhouse where Major Viktor holds out.'],
        5:  ['DAY 5 • SLAUGHTERHOUSE', P.butcher, 'Through freezing meat-locker mist, the iron-masked Slaughterhouse Butcher fell!', P.warden, 'Veteran commando Major Viktor joins the squad as we unlock the Strain Z-0 armory.'],
        6:  ['DAY 6 • CORRIDOR OF FIRE', P.docks, 'Along the riverfront piers, endless infected firefighters and crawlers swarm the road.', P.train, 'Coupled armored metro cars speed through the tunnels toward the Old Town border.'],
        7:  ['DAY 7 • ASHES OF OLD TOWN', P.bio, 'The Inferno Fire Chief tried to torch the serum vault, only to fall under concentrated fire.', P.lab, 'Victoria synthesized the first stabilizer — time to descend into the Matriarch\'s Hive.'],
        8:  ['DAY 8 • EVE OF THE HIVE', P.crypt, 'All approaches to Sector II are cleared of plague hounds and night packs.', P.sniper, 'Rooftop scouts confirm: the terminal ahead has mutated into the Toxic Matriarch\'s hive!'],
        9:  ['DAY 9 • SECTOR II UNLOCKED!', P.hive, 'The Toxic Matriarch is slain amid ruptured cocoons! Sector II\'s gates stand open.', P.bridge1, 'Hour Zero\'s fallen bridge lies behind us — ahead roar the corporate steelworks.'],
        10: ['DAY 10 • MOLTEN FOUNDRY', P.foundry, 'Above rivers of molten slag, test logs reveal Behemoth Z-0\'s chest bio-reactor.', P.warden, 'Blocking the rail depot ahead stands an armored SWAT phalanx behind ballistic shields.'],
        11: ['DAY 11 • DARK WARDS', P.hospital, 'Flashlight beams cut through pitch-black corridors swarming with speed-buffing Screamers.', P.lab, 'Power schematics trace the main reactor straight under the Military Port.'],
        12: ['DAY 12 • SHATTERED SHIELD', P.prison, 'The Iron Warden\'s ballistic shield shattered inside the fortified security block!', P.convoy, 'Capturing the depot opens the industrial highway toward the coast.'],
        13: ['DAY 13 • RAILS OF SPARKS', P.train, 'Sparks fly beneath coupled metro cars as we fend off leaping hounds atop the roofs.', P.foundry, 'Three high-energy plasma cases were relayed one by one out of the deep foundry.'],
        14: ['DAY 14 • SUBTERRANEAN HIVE', P.hive, 'Giant spore cocoons beneath the chemical plant have been wiped out.', P.crypt, 'Intercepted radio chatter: infected General Z marches his column past the old cemetery!'],
        15: ['DAY 15 • GENERAL Z AMBUSH', P.general, 'Under storm rain and crimson flares, the squad clashed with General Z\'s column!', P.sniper, 'Halfway through the 30-day war: wounded, General Z retreated toward the Naval Port.'],
        16: ['DAY 16 • FLAMING OVERPASS', P.convoy, 'The armored van plowed across the burning highway under heavy suppression.', P.foundry, 'Viktor unlocked a heavy munitions vault inside the northern steelworks.'],
        17: ['DAY 17 • COLD STORAGE LINE', P.hospital, 'Inside dark quarantine halls, experimental cryo rounds froze a runner surge.', P.warden, 'Vanguard squads breach the outer barricade of the Military Port.'],
        18: ['DAY 18 • SECTOR II CLEARED', P.butcher, 'Alpha Butcher fell at the foundry gates — Sector II is ours!', P.bridge2, 'Beyond the seawall awaits payback for Hour Zero: the storm-lashed Naval Docks!'],
        19: ['DAY 19 • PORT ASSAULT', P.docks, 'Crane floodlights pierce the coastal storm as mutated plague hounds charge across wet piers.', P.vault, 'Beneath the crimson Bio-Dome waits Project Z-0 Behemoth — the monster from Hour Zero!'],
        20: ['DAY 20 • DOCKSIDE RELAY', P.bio, 'Targeting transponders were relayed one by one off the pier under heavy fire.', P.sniper, 'Allied strike jets stand ready once we breach the outer dome.'],
        21: ['DAY 21 • PIER ENFORCER', P.warden, 'The armored Port Juggernaut crashed onto the concrete dock!', P.train, 'Armored metro cars haul demolition charges toward the Bio-Dome blast doors.'],
        22: ['DAY 22 • BUNKER BLACKOUT', P.hospital, 'Inside the dark bunker hospital, weapon lights guided every shot.', P.lab, 'Victoria finished armor-piercing core calibration — Z-0 can now be killed!'],
        23: ['DAY 23 • BREACHING THE DOME', P.convoy, 'The armored van rammed straight through the coastal quarantine checkpoint!', P.docks, 'Sirens wail across the pier as a Z-0 prototype awakens beyond the seawall airlock!'],
        24: ['DAY 24 • Z-0 CLONE SLAIN!', P.bridge2, 'Armor-piercing fire shattered the Z-0 clone\'s chest core — our weapons work!', P.reactor, 'Deep in the crimson reactor chamber, the true Patient Zero Behemoth roars in fury!'],
        25: ['DAY 25 • FORGE OF FURY', P.foundry, 'Heavy plasma cells were seized from the underground munitions forge.', P.bio, 'The final viral neutralizer cases were relayed one by one — ready for the final descent.'],
        26: ['DAY 26 • CHOKING THE HIVE', P.hive, 'Destroying the ventilation cocoons cut off reinforcements from the lower shafts.', P.sniper, 'Scouts confirm: General Z rallies his final elite guard before the Bio-Dome elevator!'],
        27: ['DAY 27 • FALL OF GENERAL Z', P.general, 'General Z fell before the central Bio-Dome shaft!', P.warden, 'His elite shield guard is broken — Ground Zero\'s airlocks stand open.'],
        28: ['DAY 28 • REACTOR AIRLOCKS', P.train, 'Our armored metro train smashed into the inner Z-0 sub-level under blaring klaxons.', P.reactor, 'Crimson reactor vats blaze ahead — no turning back now!'],
        29: ['DAY 29 • EVE OF VENGEANCE', P.bridge1, 'Memories of the burning Hour Zero bridge fuel every round chambered.', P.lab, 'Victoria arms the final bio-purge protocol. Time to settle the score with Behemoth Z-0!'],
        30: ['DAY 30 • VICTORY! CITY SAVED!', P.vault, 'Patient Zero Behemoth Z-0 lies defeated in the smoking reactor ruins!', P.finale, 'Sunrise breaks over the saved city — Alex, Victoria, and Viktor survived all 30 Days!']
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

    _refreshCrateModalUI() {
      const s = global.SaveManager.state;
      const lang = global.I18n.getLang();
      const grid = document.getElementById('crate-exclusives-grid');
      const exclusives = (global.GameData.WEAPONS || []).filter((w) => w.exclusiveCrate);
      if (grid) {
        grid.innerHTML = '';
        exclusives.forEach((w) => {
          const owned = !!s.ownedWeapons[w.id];
          const chip = document.createElement('div');
          chip.className = 'zd-crate-item' + (owned ? ' is-owned' : '');
          chip.innerHTML =
            '<div class="zd-crate-item-art">' + this._weaponArt(w.id) + '</div>' +
            '<div class="zd-crate-item-name">' + (w.name[lang] || w.name.ru) + '</div>' +
            '<span class="zd-crate-item-tag">' + (owned ? (lang === 'ru' ? '✓ В АРСЕНАЛЕ' : '✓ OWNED') : (lang === 'ru' ? '★ ЭКСКЛЮЗИВ' : '★ EXCLUSIVE')) + '</span>';
          grid.appendChild(chip);
        });
      }
      const pityEl = document.getElementById('crate-pity-lbl');
      if (pityEl) {
        const unownedCnt = exclusives.filter((w) => !s.ownedWeapons[w.id]).length;
        if (unownedCnt === 0) {
          pityEl.textContent = lang === 'ru'
            ? 'Все 4 эксклюзивных ствола собраны! Удвоенный куш монет в кейсах!'
            : 'All 4 exclusive weapons unlocked! Double cash bounty active!';
        } else {
          const rem = Math.max(1, 4 - (s.cratePity || 0));
          pityEl.textContent = lang === 'ru'
            ? ('Шанс эксклюзива 28% • 100% гарант ствола через ' + rem + ' откр.')
            : ('28% Exclusive chance • 100% guaranteed weapon in ' + rem + ' opens');
        }
      }
      const bGems = document.getElementById('btn-spin-gems');
      const bCash = document.getElementById('btn-spin-cash');
      if (bGems) bGems.disabled = (s.gems || 0) < 25 || !!this._crateBusy;
      if (bCash) bCash.disabled = (s.coins || 0) < 18000 || !!this._crateBusy;
    },

    openSlotsModal() {
      this._crateBusy = false;
      const artEl = document.getElementById('crate-reveal-art');
      const msgEl = document.getElementById('slots-result-msg');
      if (artEl) artEl.innerHTML = '📦';
      if (msgEl) msgEl.textContent = global.I18n.t('slotsPrompt');
      this._refreshCrateModalUI();
      document.getElementById('modal-slots').classList.remove('hidden');
    },

    _runSlotSpin(payMode) {
      if (this._crateBusy) return;
      const res = global.SaveManager.openWeaponCrate(payMode);
      if (!res) {
        this._playUi('close');
        this.showToast(global.I18n.t('notEnoughMoney'));
        return;
      }
      this._crateBusy = true;
      this.updateTopBar();
      this._refreshCrateModalUI();

      const artEl = document.getElementById('crate-reveal-art');
      const msgEl = document.getElementById('slots-result-msg');
      const exclusives = (global.GameData.WEAPONS || []).filter((w) => w.exclusiveCrate);
      const previewCycle = exclusives.map((w) => this._weaponArt(w.id)).concat(['💰', '🔫', '💎']);
      let ticks = 0;
      if (msgEl) msgEl.textContent = global.I18n.getLang() === 'ru' ? 'Вскрываем замки контейнера...' : 'Unlocking armored seals...';
      const iv = setInterval(() => {
        ticks++;
        if (artEl && ticks < 12) {
          artEl.innerHTML = previewCycle[ticks % previewCycle.length];
        }
        if (ticks >= 12) {
          clearInterval(iv);
          this._crateBusy = false;
          if (artEl) {
            if (res.kind === 'weapon' && res.weaponId) artEl.innerHTML = this._weaponArt(res.weaponId);
            else if (res.kind === 'ammo') artEl.innerHTML = this._icons.ammoPack;
            else if (res.kind === 'gems') artEl.innerHTML = '💎';
            else artEl.innerHTML = '💰';
          }
          if (msgEl) msgEl.textContent = res.label;
          global.AudioEngine.playVictory();
          this.updateTopBar();
          this._refreshCrateModalUI();
          if (this.currentScreen === 'armory') this.renderArmory();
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
      const raw = (survId || 'alex').replace('hero_', '').replace('_body', '');
      const cid = (raw === 'vika' || raw === 'viktor') ? raw : 'alex';
      if (!this._vicPrintCache) this._vicPrintCache = {};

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
        im.src = './assets/victory_' + cid + '.png?v=v28';
      } else {
        drawVictoryPrint();
      }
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
