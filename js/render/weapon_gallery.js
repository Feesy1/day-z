(function(global){
  'use strict';
  // Each inventory icon and in-hand pose uses a single, complete drawing.
  // Empty slots fall back to the original art. No attachments are stamped on it.
  const editions = {
    pistol: {version:'v91',levels:[
      ['Светлый затвор','Silver slide'],
      ['Красная вставка','Red inlay'],
      ['Пятка магазина','Magazine base'],
      ['Бумажный флот','Paper Fleet']
    ]},
    ak47: {base:'./assets/weapons_hd/ak47.png?v=v53'}
  };
  const cache = new Map();

  function selectedArt(id,level) {
    const row=editions[id];
    if (!row) return null;
    if (row.levels) {
      const lv=Math.max(1,Math.min(row.levels.length+1,Math.floor(level)||1));
      return './assets/armory/'+id+'-'+lv+'.webp?v='+row.version;
    }
    return row.base || null;
  }

  function labels(id,lang) {
    const art=editions[id];
    if (!art?.levels) return [];
    return art.levels.map(pair=>pair[lang==='en'?1:0]);
  }

  // Only the equipped design needs a texture. Shop previews use plain images.
  function preload(id,level,retry=false) {
    if (!editions[id]?.levels || !(level>1)) return null;
    const old=cache.get(id);
    if (old?.level===level && !(retry && old.failed)) return old;
    const url=selectedArt(id,level);
    const image=new Image();
    const item={level,image,aspect:0,texture:null};
    cache.set(id,item);
    if (old?.texture) old.texture.dispose();
    item.ready=new Promise(resolve=>{
      image.onload=()=>{ item.aspect=image.naturalWidth/image.naturalHeight; resolve(); };
      image.onerror=()=>{ item.failed=true; resolve(); };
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
      || './assets/weapons/'+id+'.png?v=v51';
    return '<img class="'+cls+'" src="'+url+'" alt="'+id+'" draggable="false"/>';
  }
  global.WeaponGallery={selectedArt,labels,preload,model,icon};
})(window);
