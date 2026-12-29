(function(global){
  'use strict';
  // Distance is measured on foot, between the checkpoint lamp and the next
  // playable encounter. The story is delivered while the player can move.
  const stops=[
    ["d1_m0",0,"pier",["Причал 04","Pier 04"],["На кораблике две точки. Зажги оба огня.","Two dots on the paper boat. Light both lamps."]],
    ["d1_m1",1620,"scout",["Набережная","Quayside"],["С берега ответили. У патрульной машины работает рация.","They flashed back. The patrol car radio is still on."]],
    ["d2_m0",2830,"trace",["Геном-Z","Genome Z"],["«Слышишь меня? В лаборатории осталось два образца».","“Can you hear me? Two samples left in the lab.”"]],
    ["d2_m1",3180,"snare",["Старый погост","Old graves"],["На пробирке адрес водозабора. Труба уходит под могилы.","The vial says waterworks. The pipe leads under the graves."]],
    ["d3_m0",1550,"scout",["Эстакада","Flyover"],["За отбойником машет медик. Подберём её по пути к станции.","A medic is waving behind the rail. Pick her up on the way to the station."]],
    ["d3_m1",1320,"board",["Линия 2","Line 2"],["Медик знает обход. По крыше поезда доберёмся до тюрьмы.","The medic knows a way around. The train roof leads to the prison."]],
    ["d3_m2",3000,"march",["Тюремный двор","Cell yard"],["Вижу связку на поясе командира. Там ключ от архива.","The commander has the archive key on his belt."]],
    ["d4_m0",2260,"pursuit",["Крыло Б","Wing B"],["Замок щёлкнул. Внутри кто-то выключил свет.","The lock clicked. Someone inside killed the lights."]],
    ["d4_m1",3300,"return",["Архив","Archives"],["Аварийный привод остался снаружи. Запомни щиток.","The override is outside. Remember the switch."]],
    ["d4_m2",1920,"trace",["Радиоузел","Radio tower"],["Диск цел. Надо передать запись на паромную.","The disk survived. Get this recording to the ferry."]],
    ["d5_m0",3500,"march",["Бункер","Bunker"],["На записи мясник. За его спиной ящики с хладагентом.","A butcher on the tape. Coolant cases behind him."]],
    ["d5_m1",1180,"quiet",["Ледник","Cold room"],["Осторожно. Слышишь скрежет под решёткой?","Careful. Hear that scraping under the grate?"]],
    ["d5_m2",2660,"snare",["Разделочная","Cutting floor"],["Лёд треснул. Кто-то тянет цепь за дверью.","The ice cracked. Someone is dragging a chain."]],
    ["d6_m0",3010,"pursuit",["Южный пирс","South pier"],["На накладной номер баржи. След ведёт в порт.","A barge number on the manifest. Follow it to port."]],
    ["d6_m1",1540,"board",["Застава","Outpost"],["Успеем на последний вагон. Там ящики с патронами.","Catch the last car. It’s full of ammo."]],
    ["d7_m0",2180,"trace",["Верхняя трасса","High road"],["Перила разъело кислотой. Смотри на площадки.","Acid ate through the rails. Watch the platforms."]],
    ["d7_m1",3790,"return",["Резервуары","Tank farm"],["Бригадир запер хранилище. У лебёдки остался каток.","The foreman sealed the vault. The winch can pull the roller."]],
    ["d8_m0",2790,"march",["Северные ворота","North gate"],["Метки на асфальте. Здесь пристреляны миномёты.","Paint on the road. They’ve ranged their mortars."]],
    ["d8_m1",3060,"snare",["Корпус 8","Block 8"],["Сыворотка шипит рядом с корнями. Улей под полом.","The serum hisses near the roots. A hive under our feet."]],
    ["d9_m0",2940,"pursuit",["Коллектор","Conduit"],["Не останавливайся. Вожак тянет стаю из тоннеля.","Keep moving. The leader is drawing a pack from below."]],
    ["d9_m1",1620,"scout",["Литейная","Foundry"],["Все следы ведут в одну печь. Там она и гнездится.","Every trail ends at one furnace. That’s her nest."]],
    ["d10_m0",1050,"quiet",["У печей","Furnaces"],["Под скорлупой знак Z-0. Найди чертежи ядра.","A Z-0 mark under the shell. Find the core plans."]],
    ["d10_m1",3610,"trace",["Подъёмники","Hoists"],["На трассе выставили щиты. Первого бери в упор.","Shields on the highway. Hit the first at point blank."]],
    ["d11_m0",3840,"return",["Резервная линия","Grid backup"],["Завод встал. Надо вручную замкнуть линию.","The plant is down. We need to reconnect the line."]],
    ["d11_m1",2130,"scout",["Машинный зал","Turbine hall"],["Слышишь свист? Защити турбину, пока она разгоняется.","Hear that whistle? Guard the turbine as it spins up."]],
    ["d12_m0",2800,"snare",["Переезд","Crossing"],["Шлагбаум подняли. На рельсах остались ловушки для машин.","The barrier is up. Wheel traps still line the rails."]],
    ["d12_m1",3500,"march",["Караульная","Guardhouse"],["Пропуск в депо у Карателя. Держись подальше от щита.","The Warden has the depot pass. Stay clear of his shield."]],
    ["d13_m0",1320,"board",["Депо","Depot"],["Состав под напряжением. Не стой у рваного кабеля.","The train is live. Watch for the broken cable."]],
    ["d13_m1",3980,"pursuit",["Плазменный цех","Plasma works"],["Чертежи совпали. Без плазмы не прожечь броню Z-0.","Plans match. Only plasma can burn through Z-0’s armour."]],
    ["d14_m0",3280,"trace",["Сталелитейная","Steel mill"],["По бетону идут трещины. Из цеха лезут тяжёлые.","The concrete is cracking. Heavy ones coming out of the mill."]],
    ["d14_m1",3390,"return",["Аллея","Cypress walk"],["Дозор перекрыл аллею. Каток у ограды проломит ворота.","Patrol ahead. The roller by the fence can break their gate."]],
    ["d15_m0",2350,"scout",["Развязка","Interchange"],["По свежим следам шин догоним колонну Генерала.","Fresh tyre tracks. We can catch the General’s convoy."]],
    ["d15_m1",3230,"snare",["Средний пролёт","Midspan"],["Колонна встала. Клинок уже у него в руке.","The convoy stopped. His blade is out."]],
    ["d16_m0",3120,"pursuit",["Служебный ход","Service tunnel"],["Электрик застрял в тоннеле. Он знает короткий путь в порт.","An electrician is trapped in the tunnel. He knows a shortcut to the port."]],
    ["d16_m1",2590,"march",["Северный цех","North works"],["Огонь идёт по корням. Выйдем по ним к очагу.","Fire moves along the roots. Follow them to the source."]],
    ["d17_m0",3100,"trace",["Холодный склад","Cold storage"],["Дальше иней даже на проводах. Заряди криопушку.","Even the cables are frozen. Load the cryo gun."]],
    ["d17_m1",1580,"scout",["Грузовой двор","Freight yard"],["У ворот осталась охрана. Состав уже подают.","The guards held the gate. The train is pulling in."]],
    ["d18_m0",1600,"board",["Товарная ветка","Freight line"],["Взрывчатка в головном вагоне. Успей на крышу.","Explosives up front. Get onto the roof."]],
    ["d18_m1",3440,"snare",["Морозильник","Freezer"],["Ветер с моря пробился через стену. За ней Альфа.","Sea air through the breach. Alpha on the other side."]],
    ["d19_m0",3650,"pursuit",["Крановый путь","Crane rail"],["Лида слышит нас. Веди гончих мимо подвешенных плит.","Lida can hear us. Lead the hounds under the slabs."]],
    ["d19_m1",3850,"return",["Радар","Radar"],["Антенна цела. Трос лебёдки тянется к воротам.","The aerial survived. A winch cable runs to the gate."]],
    ["d20_m0",2430,"march",["Сухой док","Dry dock"],["Радар видит обломки. Достань записи из чёрных ящиков.","Debris on radar. Recover the black boxes."]],
    ["d20_m1",3160,"trace",["Радиомачта","Radio mast"],["На записи приказ глушить паромную. Иди к мачте.","An order to jam the ferry. Follow the signal to the mast."]],
    ["d21_m0",1360,"board",["Портовая ветка","Port line"],["Эфир чист. Последний поезд идёт к кораблю.","Radio clear. Last train to the ship."]],
    ["d21_m1",3840,"snare",["У трапа","Gangway"],["Швартовы срезаны. Командир держит трап.","Moorings cut. The commander is holding the gangway."]],
    ["d22_m0",3580,"pursuit",["Ночная смена","Night shift"],["В трюме бронебойные заготовки. Нужен станок.","Armour-piercing blanks in the hold. We need a lathe."]],
    ["d22_m1",1200,"quiet",["Оружейная","Armoury"],["Сердечники готовы. Забери вольфрам для дрона.","The cores are ready. Get tungsten to the drone."]],
    ["d23_m0",3180,"march",["Внешний шлюз","Outer lock"],["Дрон нашёл связиста. Он ранен и ждёт нас у шлюза.","The drone found our radio operator. He’s hurt and waiting by the lock."]],
    ["d23_m1",3890,"return",["Периметр","Perimeter"],["Связист нашёл вентиль. Сбрось хладагент под шлюз.","Our operator found the valve. Flood the lock with coolant."]],
    ["d24_m0",2380,"trace",["Инкубатор","Incubator"],["Маркировка Z-0 на каждой колбе. Найди питающие корни.","Z-0 on every vat. Find the feeder roots."]],
    ["d24_m1",1110,"quiet",["Зал колб","Vat hall"],["За стеклом он открыл глаза. Отойди от колбы.","He opened his eyes behind the glass. Stand clear."]],
    ["d25_m0",3470,"pursuit",["Нижняя кузница","Lower forge"],["Это только клон. Нужны ячейки из кузницы.","Just a clone. We need cells from the forge."]],
    ["d25_m1",3820,"snare",["Бастион","Bastion"],["Код шахты тонет в помехах. Найди три глушилки.","Shaft code lost in static. Find the three jammers."]],
    ["d26_m0",3290,"march",["Вытяжка","Exhaust duct"],["Код подошёл. Вентиляция гонит споры к реактору.","The code worked. Fans are blowing spores into the reactor."]],
    ["d26_m1",4040,"return",["Затворы","Floodgates"],["Генерал открыл затворы. Заморозь поток у вентиля.","The General opened the gates. Use the valve to freeze the flow."]],
    ["d27_m0",2840,"scout",["Последний рейс","Last haul"],["Крепление на крыше треснуло. Следи за нейтрализатором.","The roof straps are frayed. Keep an eye on the neutraliser."]],
    ["d27_m1",3410,"snare",["Ствол шахты","Shaft head"],["Генерал запер подъёмник. Сверху скрипят тросы.","The General locked the lift. Cables creak overhead."]],
    ["d28_m0",1430,"board",["Под реактором","Under the core"],["Лифт рухнул. Внизу проходит последняя ветка.","The lift collapsed. One last line down below."]],
    ["d28_m1",3490,"pursuit",["Техкоридор","Service hall"],["Снова слышу тот рёв. До реактора три лазерных поста.","That roar again. Three laser posts left."]],
    ["d29_m0",3800,"return",["Центральный пульт","Control room"],["Нейтрализатор подключён. Подай питание с резерва.","Neutraliser connected. Switch to backup power."]],
    ["d29_m1",1530,"scout",["Шлюз охраны","Guard lock"],["Путь к питающим линиям держат четверо.","Four guards between us and the power feeds."]],
    ["d30_m0",3660,"march",["Токопровод","Power bus"],["Четыре линии кормят броню. Перебей все до ядра.","Four lines feed the armour. Sever them before the core."]],
    ["d30_m1",1800,"quiet",["Эпицентр","Epicentre"],["В приёмнике голос Лиды. «Алекс, мы видим оба огня».","Lida on the radio. “Alex, we can see both lights.”"]]
  ].map(([id,length,kind,name,line],index)=>({id,length,kind,name,line,index}));
  const byId=Object.fromEntries(stops.map(s=>[s.id,s]));
  function mission(id){
    const m=/^d(\d+)_m(\d+)$/.exec(id);
    return m && global.GameData.getDayMissions(+m[1])[+m[2]];
  }
  function next(current){
    for(let i=current.index+1; i<stops.length; i++){
      const s=stops[i];
      if(!global.SaveManager.isPinCleared(s.id)||s.id==='d30_m1')return s;
    }
    return null;
  }
  // The authored on-foot distances use 72 world units per metre.
  // Keep the compass and the travelled distance on the same scale.
  const meters=pixels=>pixels/72;
  global.Itinerary={stops,byId,mission,next,meters};
})(window);
