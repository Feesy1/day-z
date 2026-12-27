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
          if (tImg) tImg.src = cfg.threat.img + '?v=v39';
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
    // Day-end journal pages share the mission art library.
    // Complete 20-Panel Graphic Novel Chronicle — distinct, non-repeating comic art across Days 1..30!
    _getDayStorySpec(dayNum, lang) {
      const P = {
        dawn:       './assets/comics/panel_riverbank_dawn.jpg',
        day1:       './assets/comics/panel_day1_street.jpg',
        lab:        './assets/bg_art_ref_lab.jpg',
        plague_doc: './assets/comics/panel_plague_doc.jpg',
        prison:     './assets/bg_art_ref_prison.jpg',
        train:      './assets/bg_art_ref_subway.jpg',
        bio:        './assets/comics/panel_bio_retrieval.jpg',
        convoy:     './assets/comics/panel_convoy.jpg',
        vault:      './assets/bg_zd_reactor.jpg',
        bridge1:    './assets/bg_zd_overpass.jpg',
        bridge2:    './assets/bg_zd_reactor.jpg',
        finale:     './assets/comics/panel_riverbank_dawn.jpg',
        foundry:    './assets/bg_zd_factory.jpg',
        crypt:      './assets/comics/panel_cemetery_crypt.jpg',
        hospital:   './assets/comics/panel_hospital_blackout.jpg',
        sniper:     './assets/comics/panel_sniper_rooftop.jpg',
        docks:      './assets/comics/panel_port_docks.jpg',
        exec:       './assets/comics/panel_port_docks.jpg',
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
        1: ["ДЕНЬ 1 • ПЕРВЫЙ СИГНАЛ", P.day1, "В разбитой патрульной машине Алекс нашёл рабочую рацию. На одной из частот сквозь треск пробился сигнал.", P.lab, "Каждые сорок секунд повторялась запись. «Геном-Z». Крыло Б. Два образца. Питание на исходе."],
        2:  ['ДЕНЬ 2 • СЛЕД МУТАГЕНА', P.crypt, 'На старом кладбище сожжены первые пульсирующие коконы, а контейнеры с реагентами по одному эвакуированы в штаб.', P.bio, 'Собранные реагенты указывают на тюремный сектор — оттуда уже доносится тяжёлый грохот Командира ОМОН Z!'],
        3: ["ДЕНЬ 3 • ТЮРЕМНЫЙ АРХИВ", P.convoy, "Бронефургон доставил взрывчатку к тюрьме. Алекс обошёл заблокированный въезд по крыше поезда.", P.prison, "На связке ключей поверженного командира ОМОН висел пропуск в карантинное крыло лаборатории."],
        4: ["ДЕНЬ 4 • ПОСЛЕДНЯЯ ЧАСТОТА", P.plague_doc, "В темноте Алекс разглядел зелёный отсвет шприцев. Когда последний Хирург упал, дверь архива открылась.", P.day1, "Генератор на КПП продержался до конца передачи. На экране появились координаты бункера под старой скотобойней."],
        5: ["ДЕНЬ 5 • ЗА ЛЕДЯНОЙ ДВЕРЬЮ", P.butcher, "Когда Мясник рухнул на бетон, Алекс выдернул из двери его тесак. За дверью тянулись ряды оружейных ящиков.", P.docks, "В одном лежал карабин М4А1. На крышке мелом вывели адрес речного причала."],
        6:  ['ДЕНЬ 6 • ОГНЕННЫЙ КОРИДОР', P.exec, 'У речного терминала отбита засада Палачей с бензопилами и чумных гончих.', P.train, 'Длинный состав метро из 6 вагонов на полном ходу пробивает путь к южной границе Старого города.'],
        7: ["ДЕНЬ 7 • ПЕПЕЛ СТАРОГО ГОРОДА", P.fire_chief, "Пожарный Бригадир пал у дверей хранилища. Огонь добрался до стеллажей, но холодильник уцелел.", P.lab, "Алекс вставил оба образца в анализатор. Распечатка указала на источник спор под промзоной."],
        8:  ['ДЕНЬ 8 • ПЕРЕД ШТУРМОМ УЛЬЯ', P.commando, 'Все подступы к промзоне очищены от миномётных заслонов Z-Спецназа и элитных мутантов.', P.sniper, 'Дозор с высотки докладывает: подземный вестибюль перед заводом превращён в гнездо Матриарха!'],
        9:  ['ДЕНЬ 9 • РАЙОН II ОТКРЫТ!', P.hive, 'Кислотная Матриарх уничтожена среди разорванных био-коконов! Ворота Промзоны и веток метро распахнуты.', P.bridge1, 'Позади остался разрушенный мост Часа Нуль — впереди гудят литейные цеха корпорации.'],
        10: ['ДЕНЬ 10 • ЖАР ЛИТЕЙНОГО ЦЕХА', P.foundry, 'Над чанами кипящей стали найдены журналы испытаний: у Бегемота Z-0 есть центральное био-ядро в груди.', P.warden, 'Дальнейший путь по рельсовому депо перекрыл бронированный отряд спецназа с титановыми щитами.'],
        11: ["ДЕНЬ 11 • ОБРАТНЫЙ ТОК", P.hospital, "Едва турбина набрала обороты, на стене подстанции вспыхнула схема энергосети.", P.reactor, "Алекс проследил кабель до самого порта. Даже в дни полного отключения реактор под причалом работал."],
        12: ['ДЕНЬ 12 • ЩИТ КАРАТЕЛЯ', P.warden, 'Бронированный Каратель спецназа держал оборону укреплённого блока, но его щит разлетелся в щепки!', P.convoy, 'Захваченный армейский тягач открывает прямую магистраль через индустриальный сектор.'],
        13: ['ДЕНЬ 13 • РЕЛЬСЫ В АД', P.train, 'Крыши шести сцепленных вагонов метро содрогаются от прыжков гончих и искр под колёсными тележками.', P.foundry, 'По одному вынесены три герметичных контейнера с плазменными ячейками из глубины цеха.'],
        14: ['ДЕНЬ 14 • ГНЕЗДО ПОД ЗАВОДОМ', P.tank, 'В нижних туннелях химкомбината сокрушены Громилы-Танки и взорваны гигантские споровые коконы.', P.commando, 'По рации перехвачен приказ: заражённый Генерал Z ведёт колонну гвардии к эстакаде!'],
        15: ['ДЕНЬ 15 • ЗАСАДА ГЕНЕРАЛА Z', P.general, 'Под проливным дождём и светом алых фальшфейеров Алекс принял бой с колонной Генерала Z!', P.sniper, 'Половина пути позади: раненый командир мутантов отступил к морскому побережью Военного порта.'],
        16: ["ДЕНЬ 16 • ГНЕЗДО В СЕВЕРНОМ ЦЕХЕ", P.convoy, "Следы колонны уводили с эстакады на север. У входа в цех бронефургон пришлось оставить.", P.foundry, "Четыре кокона лопнули один за другим. За слоем слизи на стене Алекс нашёл указатель к складу криооружия."],
        17: ['ДЕНЬ 17 • ЛЕДЯНОЙ РУБЕЖ', P.hospital, 'В обесточенных терминалах крио-смеси помогли остановить лавину стремительных бегунов.', P.exec, 'Алекс пробивает последнюю баррикаду на границе закрытого Военного порта.'],
        18: ['ДЕНЬ 18 • ПАДЕНИЕ ПРОМЗОНЫ', P.butcher, 'Свирепый Мясник-Альфа пал у заводских ворот! Весь Второй район очищен от вожаков орды.', P.bridge2, 'За колючей проволокой ждёт расплата за поражение Часа Нуль — штормовой Военный порт!'],
        19: ['ДЕНЬ 19 • ШТУРМ ВОЕННОГО ПОРТА', P.docks, 'Портовые причалы встретили Алекса штормовым ливнем, светом кранов и стаями чумных гончих.', P.reactor, 'Именно здесь, под куполом карантина, скрывается «Объект Z-0: Бегемот», разрушивший мост в Час Нуль!'],
        20: ['ДЕНЬ 20 • ЧЁРНЫЕ ЯЩИКИ ДОКОВ', P.bio, 'С затопленного пирса по одному вынесены секретные кейсы с кодами орбитального наведения.', P.plague_doc, 'Авиация союзников выходит на связь: ещё немного — и мы вскроем внешний периметр купола.'],
        21: ['ДЕНЬ 21 • СТРАЖ ПРИЧАЛА', P.prison, 'Тяжёлый штурмовой Джаггернаут порта рухнул на мокрый бетон под шквалом бронебойного свинца.', P.train, 'По портовой ветке метро переброшены заряды для подрыва внешних гермоворот.'],
        22: ["ДЕНЬ 22 • СЕРДЕЧНИКИ", P.hospital, "В подвале госпиталя до сих пор работал станок. Алекс запустил программу из заводского архива.", P.foundry, "Вольфрамовый сердечник прошил пробную пластину насквозь. Теперь можно рискнуть и выйти против Z-0."],
        23: ['ДЕНЬ 23 • ПРОРЫВ ПЕРИМЕТРА', P.convoy, 'Бронефургон на полном ходу протаранил стальные заграждения карантинного сектора порта!', P.docks, 'Сирены пирса ревут: за пробитым шлюзом берегового бункера пробуждается клон серии Z-0!'],
        24: ['ДЕНЬ 24 • КЛОН БЕГЕМОТА ПОВЕРЖЕН!', P.bridge2, 'То, что казалось невозможным на мосту, свершилось: залп пробил ядро младшего клона Бегемота!', P.reactor, 'Но датчики зашкаливают — в центральном зале реактора ревёт сам Пациент Ноль!'],
        25: ["ДЕНЬ 25 • ГЛУШИЛКИ БАСТИОНА", P.foundry, "С четырьмя энергоячейками Алекс добрался до бастиона. В эфире стоял сплошной гул.", P.commando, "Когда замолкла третья глушилка, приёмник выдал шесть цифр. Алекс записал код шахты прямо на рукаве."],
        26: ['ДЕНЬ 26 • КОЛЬЦО СЖИМАЕТСЯ', P.hive, 'Уничтожены главные био-коконы вентиляционных шахт — приток свежих мутантов иссякает.', P.commando, 'Разведка засекла колонну: Генерал Z стянул остатки гвардии к центральному подъёмнику купола!'],
        27: ['ДЕНЬ 27 • КОНЕЦ ГЕНЕРАЛА Z', P.general, 'Генерал Z окончательно разгромлен у входа в бронированную шахту Био-Купола!', P.warden, 'Элитная стража повержена — путь к внутренним шлюзам главного реактора открыт.'],
        28: ['ДЕНЬ 28 • ШЛЮЗЫ РЕАКТОРА', P.train, 'Подземный состав пробил внутреннее кольцо лаборатории Z-0 под вой аварийных сирен.', P.reactor, 'Впереди полыхают красные колбы главного реактора — отступать больше некуда!'],
        29: ["ДЕНЬ 29 • ПОСЛЕДНИЙ РУБЕЖ", P.bridge1, "Алекс подключил нейтрализатор. Пока генератор гудел, он держал оборону у пульта.", P.reactor, "За дверью послышался тот же рёв, что и на мосту. На этот раз Алекс знал, куда стрелять."],
        30: ["ДЕНЬ 30 • ГОРОД СНОВА В ЭФИРЕ", P.reactor, "Ядро Бегемота погасло. Алекс смотрел, как на пульте реактора один за другим гаснут красные огни.", P.finale, "На рассвете Алекс вернулся к реке. Впервые за тридцать дней на каждой частоте кто-то отвечал."]
      };
      const EN = {
        1: ["DAY 1 • FIRST SIGNAL", P.day1, "Alex found a working radio in a wrecked patrol car. A signal broke through the static.", P.lab, "Every forty seconds the same recording played. Bio-Lab Z. Wing B. Two samples. Backup power running low."],
        2:  ['DAY 2 • MUTAGEN TRAIL', P.crypt, 'First spore cocoons burned in the cemetery while reagent cases were extracted one by one to HQ.', P.bio, 'Recovered samples point straight to the prison block — the Riot Juggernaut approaches!'],
        3: ["DAY 3 • PRISON RECORDS", P.convoy, "The van delivered the charges. Alex rode the roof of a train past the blocked prison gate.", P.prison, "On the fallen Riot Juggernaut’s key ring, Alex found a pass to the quarantine wing."],
        4: ["DAY 4 • LAST FREQUENCY", P.plague_doc, "Green syringes glowed in the dark. When the last Surgeon fell, the archive door clicked open.", P.day1, "The generator held long enough to finish the transmission. The coordinates pointed to a bunker under the old slaughterhouse."],
        5: ["DAY 5 • BEHIND THE ICE", P.butcher, "When the Butcher fell, Alex pulled the cleaver out of the door. Rows of weapons crates lined the vault.", P.docks, "Inside one crate lay an M4A1. Someone had chalked the address of a river pier on the lid."],
        6:  ['DAY 6 • CORRIDOR OF FIRE', P.docks, 'Along the riverfront piers, endless infected firefighters and walkers swarm the road.', P.train, 'Coupled armored metro cars speed through the tunnels toward the Old Town border.'],
        7: ["DAY 7 • ASHES OF OLD TOWN", P.fire_chief, "The Fire Chief fell at the vault door. Fire swept through the shelves, but the cooler survived.", P.lab, "Alex fed both samples into the analyzer. The printout traced the spores to a nest beneath the factories."],
        8:  ['DAY 8 • EVE OF THE HIVE', P.crypt, 'All approaches to Sector II are cleared of plague hounds and night packs.', P.sniper, 'Rooftop scouts confirm: the terminal ahead has mutated into the Toxic Matriarch\'s hive!'],
        9:  ['DAY 9 • SECTOR II UNLOCKED!', P.hive, 'The Toxic Matriarch is slain amid ruptured cocoons! Sector II\'s gates stand open.', P.bridge1, 'Hour Zero\'s fallen bridge lies behind us — ahead roar the corporate steelworks.'],
        10: ['DAY 10 • MOLTEN FOUNDRY', P.foundry, 'Above rivers of molten slag, test logs reveal Behemoth Z-0\'s chest bio-reactor.', P.warden, 'Blocking the rail depot ahead stands an armored SWAT phalanx behind ballistic shields.'],
        11: ["DAY 11 • BACKFEED", P.hospital, "As the turbine spun up, a power grid diagram lit up on the wall.", P.reactor, "Alex traced the cable all the way to the port. Even during the blackouts, the reactor under the pier had kept running."],
        12: ['DAY 12 • SHATTERED SHIELD', P.prison, 'The Iron Warden\'s ballistic shield shattered inside the fortified security block!', P.convoy, 'Capturing the depot opens the industrial highway toward the coast.'],
        13: ['DAY 13 • RAILS OF SPARKS', P.train, 'Sparks fly beneath coupled metro cars as Alex fends off leaping hounds atop the roofs.', P.foundry, 'Three high-energy plasma cases were relayed one by one out of the deep foundry.'],
        14: ['DAY 14 • SUBTERRANEAN HIVE', P.hive, 'Giant spore cocoons beneath the chemical plant have been wiped out.', P.crypt, 'Intercepted radio chatter: infected General Z marches his column past the old cemetery!'],
        15: ['DAY 15 • GENERAL Z AMBUSH', P.general, 'Under storm rain and crimson flares, Alex clashed with General Z\'s column!', P.sniper, 'Halfway through the 30-day war: wounded, General Z retreated toward the Naval Port.'],
        16: ["DAY 16 • THE FOUNDRY NEST", P.convoy, "Tire tracks led north off the overpass. Alex left the van outside the foundry.", P.foundry, "Four cocoons burst in turn. Under the slime Alex found a sign pointing to cold storage and a cache of cryo weapons."],
        17: ['DAY 17 • COLD STORAGE LINE', P.hospital, 'Inside dark quarantine halls, experimental cryo rounds froze a runner surge.', P.warden, 'Alex breaches the outer barricade of the Military Port.'],
        18: ['DAY 18 • SECTOR II CLEARED', P.butcher, 'Alpha Butcher fell at the foundry gates — Sector II is ours!', P.bridge2, 'Beyond the seawall awaits payback for Hour Zero: the storm-lashed Naval Docks!'],
        19: ['DAY 19 • PORT ASSAULT', P.docks, 'Crane floodlights pierce the coastal storm as mutated plague hounds charge across wet piers.', P.vault, 'Beneath the crimson Bio-Dome waits Project Z-0 Behemoth — the monster from Hour Zero!'],
        20: ['DAY 20 • DOCKSIDE RELAY', P.bio, 'Targeting transponders were relayed one by one off the pier under heavy fire.', P.sniper, 'Allied strike jets stand ready once we breach the outer dome.'],
        21: ['DAY 21 • PIER ENFORCER', P.warden, 'The armored Port Juggernaut crashed onto the concrete dock!', P.train, 'Armored metro cars haul demolition charges toward the Bio-Dome blast doors.'],
        22: ["DAY 22 • TUNGSTEN CORES", P.hospital, "One lathe still worked under the hospital. Alex loaded the program from the factory archive.", P.foundry, "The tungsten core punched through the test plate. It was time to try it against Z-0."],
        23: ['DAY 23 • BREACHING THE DOME', P.convoy, 'The armored van rammed straight through the coastal quarantine checkpoint!', P.docks, 'Sirens wail across the pier as a Z-0 prototype awakens beyond the seawall airlock!'],
        24: ['DAY 24 • Z-0 CLONE SLAIN!', P.bridge2, 'Armor-piercing fire shattered the Z-0 clone\'s chest core — our weapons work!', P.reactor, 'Deep in the crimson reactor chamber, the true Patient Zero Behemoth roars in fury!'],
        25: ["DAY 25 • BASTION JAMMERS", P.foundry, "Alex reached the bastion with four power cells. A steady hum filled every channel.", P.commando, "The third jammer went silent and the radio read out six digits. Alex wrote the shaft code on his sleeve."],
        26: ['DAY 26 • CHOKING THE HIVE', P.hive, 'Destroying the ventilation cocoons cut off reinforcements from the lower shafts.', P.sniper, 'Scouts confirm: General Z rallies his final elite guard before the Bio-Dome elevator!'],
        27: ['DAY 27 • FALL OF GENERAL Z', P.general, 'General Z fell before the central Bio-Dome shaft!', P.warden, 'His elite shield guard is broken — Ground Zero\'s airlocks stand open.'],
        28: ['DAY 28 • REACTOR AIRLOCKS', P.train, 'Our armored metro train smashed into the inner Z-0 sub-level under blaring klaxons.', P.reactor, 'Crimson reactor vats blaze ahead — no turning back now!'],
        29: ["DAY 29 • THE LAST LINE", P.bridge1, "Alex connected the neutralizer and held his ground by the console until the cycle ended.", P.reactor, "Beyond the door he heard the same roar he remembered from the bridge. This time he knew where to aim."],
        30: ["DAY 30 • BACK ON THE AIR", P.reactor, "The Behemoth’s core went dark. One by one the red lights went out on the reactor console.", P.finale, "At dawn Alex returned to the river. For the first time in thirty days, every channel answered."]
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
      if (!global.ArtRemaster?.isClassic() && global.Alex2D?.portrait(ctx)) return;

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
      document.getElementById('modal-pause').classList.remove('hidden');
    },

    closePause() {
      if (document.hidden || global.YandexSDK.adActive) return;
      document.getElementById('modal-controls').classList.add('hidden');
      document.getElementById('modal-pause').classList.add('hidden');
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
        fire_chief: ['Бригадир защищён от огня. Стреляй издалека и обходи пламя.', 'The Chief resists fire. Shoot from a distance and avoid the flames.'],
        matriarch: ['Разбей оба кокона до того, как из них вылезут зомби.', 'Shoot both cocoons before the zombies hatch.'],
        warden: ['Пока горит электрощит, уходи от молнии. Стреляй, когда щит погаснет.', 'Dodge the lightning while the volt shield is up. Fire when it fades.'],
        general_z: ['Как только у генерала останется половина здоровья, жди двойного рывка.', 'At half health the General dashes twice. Watch for the return dash.'],
        alpha_butcher: ['Тесак возвращается. Следи за ним и после первого броска.', 'The cleaver comes back. Watch for it on the return flight.'],
        colossus: ['Щит реактора пробивают критические попадания и тяжёлое оружие.', 'Critical hits and heavy weapons break the reactor shield.'],
        overlord: ['Пока Бегемот заряжает луч, проскочи ему за спину.', 'Dash behind the Behemoth while its beam charges.']
      }[eng.dayConfig.bossId];
    },

    showMissionResult(res) {
      this.lastResult = res;
      const lang = global.I18n.getLang();
      if (res.victory) {
        const biome = global.GameData.BIOMES[global.GameEngine.dayConfig?.biome];
        const backdrop = biome?.preview || './assets/bg_zd_street.jpg';
        const scene = global.ArtRemaster?.getPreviewUrl(backdrop) || backdrop;
        document.querySelector('#modal-victory .report-print').style.setProperty('--scene', 'url("' + new URL(scene, document.baseURI).href + '")');

        const stageSt = global.SaveManager.getDayStageState ? global.SaveManager.getDayStageState(res.day) : null;
        const nextStage = (!res.dayAdvanced && !res.allCleared && stageSt) ? stageSt.activeMission : null;
        if (this.touchVisible && global.GameEngine.mode === 'campaign') {
          const next = nextStage || (res.dayAdvanced && global.SaveManager.getDayStageState(res.unlockedDay).activeMission);
          if (next) global.GameRenderer.prepareMission(next);
        }
        const isGrandFinale = !!(res.day === 30 && (res.allCleared || res.wasBoss));
        this._pendingStoryDay = res.missionId !== 'd1_m0' && (res.dayAdvanced || res.allCleared || isGrandFinale) ? res.day : 0;
        const run = global.GameEngine.shore;
        const pierScore = document.getElementById('pier-score');
        pierScore.textContent = run ? (lang==='ru'
          ? ('В упор ×'+run.focusKills+'    Бочкой ×'+run.barrelKills+'    За залп ×'+run.bestVolley)
          : ('Close ×'+run.focusKills+'    Barrel ×'+run.barrelKills+'    Best blast ×'+run.bestVolley)) : '';
        const bossId = res.wasBoss && global.GameEngine.dayConfig?.bossId;
        const bossName = bossId && global.GameData.THREAT_DOSSIERS[bossId]?.name[lang]?.replace(/^[^:]*:\s*/, '');
        const titleEl = document.getElementById('victory-title');
        if (titleEl) {
          if (res.missionId === 'd1_m0') {
            titleEl.textContent = lang === 'ru' ? 'На том берегу кто-то жив. Найди рацию.' : 'Someone is alive across the river. Find the radio.';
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
          if (res.missionId === 'd1_m0') {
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
        if (bonusEl) bonusEl.textContent = '$' + (res.bonus || 0);
        hpBonEl.hidden = !res.hpBonus;
        hpBonEl.textContent = (lang === 'ru' ? 'Здоровье +$' : 'Health +$') + (res.hpBonus || 0);
        const gems = document.getElementById('vic-gems');
        gems.textContent = '+' + (res.gems || 0);
        gems.setAttribute('aria-label', global.I18n.t('resGems') + ' ' + gems.textContent);
        this._animateCount(document.getElementById('vic-total'), res.total, '$', '');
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
        if (res.day >= 2 && !tut.firstUpgradeHint && st.coins >= firstPrice && (st.ownedWeapons.pistol || 1) === 1) {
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
        if (res.wasBoss && (res.day || 0) >= 3 && global.YandexSDK && global.YandexSDK.requestReviewIfEligible) {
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
            const tips = {
              boss: e.dayConfig?.type === 'boss' ? this._bossDefeatTip(e) : null,
              subway_train: ['При торможении зомби летят слева. Береги рывок до удара тормозов.', 'Braking flings zombies from the left. Save your dash for the jolt.'],
              blackout_hold: ['В темноте чаще оглядывайся, чтобы заметить врагов за спиной.', 'In the dark, turn often to spot enemies behind you.'],
              hunt_elites: ['Для победы нужны только элитные цели. Расчисти себе линию огня.', 'Only elite kills count. Clear a line of fire to your target.'],
              bio_retrieval: ['Верни образец к маяку слева. Ищи знак доставки.', 'Return each sample to the drop marker on the left.'],
              convoy: ['Держись рядом с фургоном. В одиночку он остановится.', 'Stay close to the van or it will stop.'],
              reach: ['Прорывайся вправо. Рывок поможет пройти сквозь толпу.', 'Move right. Dash through the crowd.'],
              defend: ['Следи за обеими сторонами генератора.', 'Watch both sides of the generator.'],
              purge_nests: ['Разрушай коконы, пока из них не вышло подкрепление.', 'Break the cocoons before reinforcements hatch.']
            };
            const tip = e.shore
              ? this._pierDefeatTip(e)
              : tips[e.dayConfig?.type] || ['Оставь место для отхода. Рывок помогает вырваться из окружения.', 'Leave room to retreat. Dash to escape a crowd.'];
            coachEl.textContent = tip[lang === 'ru' ? 0 : 1];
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
