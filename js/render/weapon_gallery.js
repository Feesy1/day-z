(function(global){
  'use strict';
  // Each inventory icon and in-hand pose uses a single, complete drawing.
  // Empty slots fall back to the original art. No attachments are stamped on it.
  const editions = {
    pistol: {"version":"v91","levels":[["Светлый затвор","Silver slide"],["Красная вставка","Red inlay"],["Пятка магазина","Magazine base"],["Бумажный флот","Paper Fleet"]],"mount":[232,0.179,0.592,0.25,0.68,0.982,0.205]},
    deagle: {"version":"v92","base":"./assets/art_ref/weapons/deagle.webp?v=v98","levels":[["Янтарь","Amber"],["Медный клюв","Copper beak"],["Синяя сталь","Blue steel"],["Золотой орёл","Golden eagle"]],"mount":[184,0.222,0.54,0.24,0.68,0.995,0.2]},
    uzi: {"version":"v92","base":"./assets/art_ref/weapons/uzi.webp?v=v98","levels":[["Обмотка","Sea wrap"],["Бортовая скоба","Side brace"],["Плавник","Fin"],["Парные УЗИ","Twin Uzis"]],"mount":[165,0.34,0.48,0.693,0.293,0.986,0.21]},
    katana: {"version":"v92","base":"./assets/art_ref/weapons/katana.webp?v=v98","levels":[["Шёлковый узел","Silk knot"],["Солнечная гарда","Sun guard"],["Утренняя волна","Morning tide"],["Первый луч","First light"]],"mount":[595,0.186,0.48,0.11,0.5,0.984,0.111]},
    doublebarrel: {"version":"v92","base":"./assets/art_ref/weapons/doublebarrel.webp?v=v98","levels":[["Хвост змеи","Serpent tail"],["Сброшенная кожа","Scales"],["Патронташ","Shell holder"],["Змеиная пасть","Fangs"]],"mount":[365,0.233,0.585,0.633,0.444,0.987,0.217]},
    mp5: {"version":"v92","base":"./assets/art_ref/weapons/mp5.webp?v=v98","levels":[["Плечевой упор","Shoulder pad"],["Окно подачи","Magazine window"],["Городской корпус","Street kit"],["Парные МП-5","Twin MP5s"]],"mounts":[[334,0.313,0.625,0.628,0.42,0.992,0.332],[334,0.313,0.625,0.628,0.42,0.992,0.332],[334,0.313,0.625,0.628,0.42,0.992,0.332],[321,0.278,0.64,0.65,0.432,0.994,0.347],[302,0.288,0.626,0.682,0.427,0.989,0.358]]},
    ak47: {"version":"v92","base":"./assets/weapons_hd/ak47.webp?v=v98","levels":[["Морёный дуб","Smoked oak"],["Закалённый гребень","Studded comb"],["Оперение","Tail feathers"],["Жар-птица","Firebird"]],"mount":[420,0.324,0.535,0.675,0.312,0.99,0.204]},
    m4laser: {"version":"v92","base":"./assets/art_ref/weapons/m4laser.webp?v=v98","levels":[["Облегчённая рама","Light frame"],["Курьер","Courier"],["Возврат","Return"],["Обратный ход","Feedback loop"]],"mount":[390,0.302,0.666,0.619,0.461,0.984,0.42]},
    chainsaw: {"version":"v92","base":"./assets/weapons/chainsaw.webp?v=v98","levels":[["Щиток","Guard"],["Кожух стартера","Starter cover"],["Запас топлива","Fuel tank"],["Лесоруб","Lumberjack"]],"mounts":[[449,0.148,0.69,0.414,0.26,0.996,0.61],[449,0.132,0.638,0.39,0.25,0.995,0.62],[449,0.132,0.638,0.39,0.25,0.995,0.62],[453,0.128,0.624,0.39,0.26,0.989,0.556],[516,0.132,0.608,0.39,0.258,0.992,0.554]]},
    spas12: {"version":"v92","base":"./assets/art_ref/weapons/spas12.webp?v=v98","levels":[["Рёбра","Ribbed grip"],["Спасательный бандаж","Rescue pouch"],["Двойной профиль","Twin tubes"],["Полный размах","Extended stock"]],"mounts":[[392,0.167,0.698,0.651,0.538,0.971,0.438],[395,0.16,0.67,0.67,0.55,0.994,0.361],[395,0.16,0.68,0.67,0.55,0.994,0.36],[398,0.16,0.68,0.67,0.55,0.994,0.36],[517,0.367,0.574,0.743,0.53,0.994,0.367]]},
    crossbow: {"version":"v92","levels":[["Плечи из ясеня","Ash limbs"],["Оперение","Fletching"],["Лесной трофей","Forest trophy"],["Янтарный болт","Amber bolt"]],"mounts":[[397,0.295,0.67,0.62,0.585,0.99,0.425],[397,0.302,0.665,0.56,0.61,0.985,0.466],[397,0.302,0.665,0.56,0.61,0.985,0.466],[397,0.302,0.665,0.56,0.61,0.985,0.466],[397,0.302,0.665,0.56,0.61,0.985,0.466]]},
    flamer: {"version":"v92","levels":[["Латунная горловина","Brass collar"],["Броня баллона","Tank armor"],["Жаровой кожух","Heat shield"],["Двойной баллон","Twin tanks"]],"mounts":[[414,0.157,0.604,0.475,0.741,0.985,0.218],[414,0.151,0.616,0.492,0.77,0.984,0.219],[414,0.151,0.616,0.492,0.77,0.984,0.219],[414,0.151,0.616,0.492,0.77,0.984,0.219],[414,0.151,0.616,0.492,0.77,0.984,0.219]]},
    scar: {"version":"v92","base":"./assets/weapons/scar.webp?v=v98","levels":[["Затыльник","Recoil pad"],["Соты","Honeycomb"],["Пластины","Armor plates"],["Броненосец","Armadillo"]],"mount":[421,0.299,0.711,0.603,0.48,0.992,0.368]},
    cryo: {"version":"v92","base":"./assets/weapons/cryo.webp?v=v98","levels":[["Затравка","Seed crystal"],["Холодный резерв","Coolant tank"],["Радиатор","Heat sink"],["Ледяная корона","Ice crown"]],"mounts":[[421,0.218,0.647,0.527,0.69,0.985,0.45],[421,0.218,0.647,0.527,0.69,0.985,0.45],[421,0.214,0.628,0.532,0.773,0.985,0.396],[420,0.212,0.63,0.54,0.779,0.985,0.419],[427,0.213,0.645,0.53,0.775,0.986,0.41]]},
    sniper: {"version":"v92","base":"./assets/weapons/sniper.webp?v=v98","levels":[["Щека приклада","Cheek rest"],["Панорамная оптика","Wide lens"],["Складные сошки","Folding bipod"],["Полярная звезда","North Star"]],"mount":[466,0.262,0.718,0.584,0.572,0.997,0.465]},
    grenadelauncher: {"version":"v92","base":"./assets/weapons/grenadelauncher.webp?v=v98","levels":[["Обойма","Drum clamp"],["Флотская отделка","Sailor’s knot"],["Сигнальный раструб","Flared bell"],["Три сигнала","Three signals"]],"mount":[412,0.303,0.66,0.654,0.656,0.991,0.317]},
    m249: {"version":"v92","base":"./assets/weapons/m249.webp?v=v98","levels":[["Брезентовый короб","Canvas pouch"],["Открытая лента","Belt loop"],["Крышка подачи","Feed cover"],["Бесконечная лента","Endless belt"]],"mount":[436,0.309,0.635,0.613,0.536,0.986,0.34]},
    minigun: {"version":"v92","base":"./assets/weapons/minigun.webp?v=v98","levels":[["Венец","Gear ring"],["Маховик","Flywheel"],["Турбина","Turbine"],["Вулкан","Volcano"]],"mount":[480,0.098,0.362,0.413,0.18,0.982,0.462]},
    rpg: {"version":"v92","base":"./assets/weapons/rpg.webp?v=v98","levels":[["Плечевая подушка","Shoulder pad"],["Кольцо","Rear ring"],["Капсула","Capsule"],["Красный гигант","Red giant"]],"mount":[470,0.553,0.763,0.332,0.57,0.99,0.42]},
    lightsaber: {"version":"v92","levels":[["Призма","Prism"],["Двойная гарда","Twin guard"],["Прилив","Tide"],["Полярное сияние","Aurora"]],"mount":[610,0.213,0.503,0.115,0.5,0.994,0.51],"frames":[[3,3,374,47],[24,241,2130,250],[22,143,2128,440],[22,142,2125,443],[23,141,2123,443]]},
    tesla: {"version":"v92","base":"./assets/weapons/tesla.webp?v=v98","levels":[["Обмотка","Copper coils"],["Изоляторы","Insulators"],["Разрядник","Spark gap"],["Шаровая молния","Ball lightning"]],"mount":[412,0.162,0.641,0.48,0.56,0.991,0.37]},
    plasma: {"version":"v92","base":"./assets/weapons/plasma.webp?v=v98","levels":[["Тигель","Crucible"],["Двойной контур","Twin coils"],["Лепестки","Petals"],["Сверхновая","Supernova"]],"mount":[381,0.146,0.659,0.67,0.835,0.963,0.408]},
    railgun: {"version":"v92","base":"./assets/weapons/railgun.webp?v=v98","levels":[["Керамические рельсы","Ceramic rails"],["Конденсатор","Capacitor"],["Ферма","Truss"],["Титан","Titan"]],"mount":[458,0.238,0.705,0.566,0.72,0.993,0.439]}
  };
  const cache = new Map();

  function selectedArt(id,level) {
    const row=editions[id];
    if (!row) return null;
    if (row.levels) {
      const lv=Math.max(1,Math.min(row.levels.length+1,Math.floor(level)||1));
      if (lv===1 && row.base) return row.base;
      return './assets/armory/'+id+'-'+lv+'.webp?v='+row.version;
    }
    return row.base || null;
  }

  function labels(id,lang) {
    const art=editions[id];
    if (!art?.levels) return [];
    return art.levels.map(pair=>pair[lang==='en'?1:0]);
  }

  function mount(id,level) {
    const row=editions[id];
    return row?.mounts?.[level-1] || row?.mount;
  }
  function frame(id,level) { return editions[id]?.frames?.[level-1]; }

  // Keep the current design of each equipped weapon. Shop icons are plain images.
  function preload(id,level,retry=false) {
    if (!editions[id]?.levels) return null;
    level=Math.max(1,Math.min(5,Math.floor(level)||1));
    const old=cache.get(id);
    if (old?.level===level && !(retry && old.failed)) return old;
    const url=selectedArt(id,level);
    const item=decode(url,level,id);
    cache.delete(id);
    cache.set(id,item);
    if (old?.texture) old.texture.dispose();
    // Cycling through all 115 drawings in the range must not retain an
    // arsenal of decoded bitmaps on a phone. Protect the current loadout.
    if (cache.size>8) {
      for (const [key,entry] of cache) {
        if (key===id || global.SaveManager?.state?.equipped?.includes(key)) continue;
        entry.texture?.dispose();
        cache.delete(key);
        break;
      }
    }
    return item;
  }

  // A persistent menu must never invalidate a texture being equipped or
  // inspected. Reuse an equal edition, otherwise keep a private image.
  function preview(id,level){
    const old=cache.get(id);
    if(old?.level===level&&!old.failed)return old;
    return decode(selectedArt(id,level),level,id);
  }
  function decode(url,level,id){
    const image=new Image();
    const item={level,image,aspect:0,texture:null};
    item.ready=new Promise(resolve=>{
      image.onload=()=>{ item.aspect=image.naturalWidth/image.naturalHeight; resolve(); };
      image.onerror=()=>{
        item.failed=true;
        try{
          const badge=global.CelWeapons?.badge(id,level);
          if(badge){item.image=badge;item.aspect=badge.width/badge.height;}
        }catch(_){ /* The renderer can still use the base weapon. */ }
        resolve();
      };
      image.src=url;
    });
    return item;
  }

  function model(id,level,makeTexture) {
    const item=preload(id,level);
    if (item?.aspect && !item.texture) item.texture=makeTexture(item.image,256);
    return item;
  }

  function icon(id,cls,level) {
    const url=selectedArt(id,level) || global.ArtRemaster?.getWeaponIconUrl(id)
      || './assets/weapons/'+id+'.webp?v=v98';
    return '<img class="'+cls+'" src="'+url+'" alt="'+id+'" draggable="false"/>';
  }
  global.WeaponGallery={selectedArt,labels,preload,preview,model,icon,mount,frame};
})(window);
