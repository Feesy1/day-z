// The return run follows the ferry, then makes eight circuits of the city.
// Each six-stop outing has a different destination, gate and final fight.
(function(global){
  'use strict';
  const world=global.Itinerary;
  const legacy=[38,43,51,39,55,37,48,44,47,45,36,49,56,52,53,40,41,46,54,57,58,50,59,42,60,61];
  const rounds=[
    [[39,47,41,54,43,44],["Паромная","Ferry"],[
      ["Лида нашла ещё одну семью. Там, у крайнего крана.","Lida spotted another family under the last crane."],
      ["Фургон забрал людей. Доведи их до внешних ворот.","They made it to the van. Escort it to the outer gate."],
      ["Все на борту. Дрон вернулся за ящиками сигнальных ракет.","Everyone’s aboard. The drone is back for the flare cases."],
      ["Трап завалило. Толкай грузовые тележки в завал.","The gangway is blocked. Send the carts into the debris."],
      ["Поезд везёт последнюю смену. На крыше кто-то есть.","The late shift is on that train. Something’s on the roof."],
      ["Лида видит на трапе броню. Она не подплывёт, пока он там.","Lida sees armour on the ramp. She can’t dock with him there."]
    ]],
    [[46,23,18,15,25,16],["Водозабор","Waterworks"],[
      ["В лазарете сухие краны. Дрон заберёт фильтры для насосов.","The clinic taps ran dry. Send the pump filters by drone."],
      ["Фильтры у Грача. Он просит свет вдоль резервной линии.","Rook has the filters. Light up the backup line for him."],
      ["В дренажных трубах кладка. Вот куда уходит вода.","Eggs in the drains. That’s where all the water went."],
      ["Под асфальтом слышно воду. Труба идёт к эстакаде.","Hear that water? The pipe runs along the overpass."],
      ["В кузове едут слесари. Пропусти машину к насосной.","The pump crew are in that van. Help them get through."],
      ["Бригадир бьёт по задвижке. Не подпусти его к слесарям.","The foreman is at the valve. Keep him off the crew."]
    ]],
    [[21,34,27,24,19,20],["Литейная","Foundry"],[
      ["На винте буксира трещина. Отправь слитки в цех.","The tug’s propeller cracked. Ship the ingots to the shop."],
      ["Цех тёплый, хотя печи погасли. Проверь кладки.","The furnace is cold. Broods are keeping the shop warm."],
      ["Формы для лопастей на поезде. Довези их до депо.","The new moulds are on the train. Get them to the depot."],
      ["Ток пошёл. Удержи генератор до конца плавки.","We have power. Guard the generator until the pour ends."],
      ["Ковши уже на рельсах. Пробей им путь через тоннель.","The ladles are on the rails. Clear them a path."],
      ["Ещё одна лопасть. Матка встала между нами и отливкой.","One blade left. The Matriarch is guarding the casting."]
    ]],
    [[22,17,40,42,31,26],["Гарнизон","Garrison"],[
      ["Радист пропал в горах. Кабель уводит к подъёмникам.","Our operator is missing. Follow the cable to the lifts."],
      ["Кто-то несёт его рацию. Проверь офицеров у ворот.","One of the officers at the gate has his radio."],
      ["Сигнал тонет в шуме. Удержи питание радара.","We’re losing the signal. Keep power going to the radar."],
      ["В эфире азбука Морзе. У мачты осталась охрана.","Morse code on the air. Clear the guards at the mast."],
      ["«Я в караульной». Срезай через развязку.","“I’m in the guardhouse.” Cut through the junction."],
      ["Слышу его за дверью. Ключи у Карателя.","I hear him behind the door. The Warden has the keys."]
    ]],
    [[37,35,36,28,29,38],["Лазарет","Clinic"],[
      ["В лазарете кончился инсулин. Едем за ним на склад.","The clinic needs insulin. Take the freight line to storage."],
      ["Холодильники ещё гудят. Зажги свет в проходах.","The fridges are still humming. Light up the aisles."],
      ["Пломбы сорваны. Вон тот отряд вышел со склада.","Broken seals. That squad just left the warehouse."],
      ["Нашли ампулы. Дрон ждёт в соседнем цеху.","Found the vials. The drone is in the next workshop."],
      ["Первый ящик у врачей. Вентиляцию затянуло кладками.","The first case is safe. Clear the nests in the vents."],
      ["Последний ящик за мясным крюком. Осторожно, Алекс.","Last case is behind that meat hook. Careful, Alex."]
    ]],
    [[33,14,45,30,53,32],["Эстакада","Flyover"],[
      ["С дороги машут белой тряпкой. Прикрой фургон с людьми.","A white flag by the road. Escort the van of evacuees."],
      ["Дальше по рельсам. Не дай стае вскрыть вагоны.","We go by rail now. Keep the pack out of the cars."],
      ["Мост теряется в тумане. Дай водителям ориентиры.","The bridge is lost in fog. Light the way for the drivers."],
      ["На аллее засада. Выбей командиров из оцепления.","Ambush in the alley. Take down their officers."],
      ["Они лезут из вытяжки. Уничтожь гнёзда в шахтах.","They’re coming through the vents. Clear the shafts."],
      ["Колонна встала. На среднем пролёте спускаются тросы.","The convoy stopped. Ropes are dropping on the middle span."]
    ]],
    [[55,48,52,51,58,56],["Периметр","Perimeter"],[
      ["Одна из дверей открыта. Проведи ремонтников к шахте.","A seal is open. Get the repair crew to the shaft."],
      ["Бригада у ворот. Разгони тележки вдоль забора.","The crew made it. Send the carts along the fence."],
      ["Кто-то отключил замки. У охраны ещё горят маяки.","Someone cut the locks. The guards’ beacons are still live."],
      ["Нашли запасной пульт. Отправь его наверх с дроном.","Found a spare controller. Send it up with the drone."],
      ["Пульт ожил. Дойди до конца кабельного коридора.","It’s online. Follow the cable duct to the end."],
      ["Створки сходятся. Генерал зовёт подкрепление.","The doors are closing. The General is calling for help."]
    ]],
    [[57,61,59,49,60,50],["Карантин","Containment"],[
      ["Под реактором слышен пульс. Лида послала поезд.","A pulse under the reactor. Lida sent a train for us."],
      ["Кто-то тянет ток из сети. Сбрось наросты с кабелей.","Something is drawing current. Tear it off the lines."],
      ["Включаю сканер. Не дай им обесточить пульт.","Starting the scan. Keep power going to the console."],
      ["Сканер видит движение в колбах. Выжги кладку.","Movement in the tanks. Clear the incubator."],
      ["За стеной топот. Дежурная смена рвётся к шлюзу.","Footsteps behind the wall. The watch is rushing the lock."],
      ["Стекло треснуло. Назад, Алекс! Он уже на ногах.","Glass cracking. Back up, Alex! It’s on its feet."]
    ]]
  ];
  const stop=(n,memo)=>{
    const cycle=Math.floor((n-1)/48);
    const i=(Math.floor((n-1)/6)+cycle*3)%8,k=(n-1)%6;
    const [order,area,briefs]=rounds[i];
    let row=world.stops[order[k]];
    if(memo&&memo!==row.id){
      const old=world.stops[legacy[(n-1+Math.floor((n-1)/legacy.length)*7)%legacy.length]];
      if(memo!==old.id)return null;
      return {...old,number:n};
    }
    const route={...row,area,number:n,leg:k,brief:briefs[k]};
    // Keep landmarks and their story together on later rounds, but
    // change the approaches, their length and which ambush lies in wait.
    if(cycle>0){
      const offset=cycle*7+i*4+k*5;
      const paths=['pursuit','march','trace','scout','snare','return'];
      if(row.kind!=='board'&&row.kind!=='quiet')route.kind=paths[offset%paths.length];
      route.length=Math.max(route.kind==='return'?2950:1650,
        Math.round(row.length*(1+((offset%7)-3)*.071)));
      if(route.kind==='snare'||route.kind==='return'){
        route.gear=['electric','cold','drum'][(cycle+i+k)%3];
      }
    }
    if(n===1){
      route.ferry=true;
      route.name=['Обратный рейс','Return trip'];
      route.length=5050;
      route.kind='ferry';
      route.brief=['Лида выходит на связь. «Зажги оба огня, Алекс. Мы идём за тобой».',
        'Lida on the radio. “Light both beacons, Alex. We’re coming for you.”'];
    }
    return route;
  };
  function adapt(m,n){
    const strain=1-Math.exp(-n/21);
    const boss=m.type==='boss';
    // Increase pressure through formation and approach speed. A tank
    // must still fit a magazine and the boss must keep its counter windows.
    const strength=boss?1.62+m.hpScale*.57:3.47+m.hpScale*.21;
    const hpScale=strength*(1+strain*(boss?.16:.33));
    const spawnRate=Math.max(.31,Math.min(m.spawnRate,.608)-.112*strain);
    const cycle=Math.floor((n-1)/48);
    const guest=(n%2===0 && m.day<16 || cycle>0&&!boss)?
      ['hound_z','leaper','riot','spitter','screamer','hazmat'][(Math.floor(n/2)+cycle)%6]:null;
    const pool=guest&&!m.pool.includes(guest)?[...m.pool,guest]:m.pool;
    return {...m,pool,allowSurge:true,hpScale,spawnRate,maxAlive:Math.max(17,m.maxAlive)};
  }
  global.Patrol={stop,adapt};
})(window);