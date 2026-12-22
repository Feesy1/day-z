(function(global){
  'use strict';
  // Each inventory icon and in-hand pose uses a single, complete drawing.
  // Empty slots fall back to the original art. No attachments are stamped on it.
  const editions = {
    ak47: {base:'./assets/weapons_hd/ak47.png?v=v53'}
  };
  const cache = new Map();

  function selectedArt(id,level) {
    const row=editions[id];
    if (!row) return null;
    if (level>1 && row.levels) return './assets/armory/'+id+'-'+level+'.webp?v=v72';
    return row.base || null;
  }

  function labels(id,lang) {
    const art=editions[id];
    if (!art?.levels) return [];
    return art.levels.map(pair=>pair[lang==='en'?1:0]);
  }

  // Keep the normal base sprite until the equipped level has decoded.
  function model(id,level,makeTexture) {
    if (!editions[id]?.levels || level<=1) return null;
    const url=selectedArt(id,level);
    if (!url) return null;
    let item=cache.get(id);
    if (item?.url===url) return item;
    const image=new Image();
    item={url,aspect:0,texture:null};
    const old=cache.get(id);
    cache.set(id,item);
    if (old?.texture) old.texture.dispose();
    image.onload=()=>{
      if (cache.get(id)!==item) return;
      item.aspect=image.naturalWidth/image.naturalHeight;
      item.texture=makeTexture(image,256);
    };
    image.onerror=()=>{ if(cache.get(id)===item) item.failed=true; };
    image.src=url;
    return item;
  }

  function icon(id,cls,level) {
    const url=selectedArt(id,level) || global.ArtRemaster?.getWeaponIconUrl(id)
      || './assets/weapons/'+id+'.png?v=v51';
    return '<img class="'+cls+'" src="'+url+'" alt="'+id+'" draggable="false"/>';
  }
  global.WeaponGallery={selectedArt,labels,model,icon};
})(window);
