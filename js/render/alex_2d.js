(function(global){
  'use strict';
  const {pr,scale}=global.AlexMotion;
  const {sin,cos,min,abs}=Math;
  const rig={role:'hero',isRefRig:true,partsList:[]};
  let ready=false;
  async function load(){
    try{global.AlexGear.prepare();}
    catch(error){
      ready=false;
      console.warn('Using the fallback rig for Alex',error);
      return null;
    }
    ready=true;
    return {id:'ref_alex',rig};
  }
  function draw(g,m,img,isolated=false){
    global.AlexGear.draw(g,m,img,weapon,supply,isolated);
  }
  const grad = (g, x1, y1, x2, y2, stops) => {
    let f = g.createLinearGradient(x1, y1, x2, y2);
    for (let [pos, c] of stops) f.addColorStop(pos, c);
    return f;
  };
  const dark = '#100a12';
  function weapon(g, item, img, skin, secondary = false) {
    if (!item || !img?.width) return;
    g.save();
    g.translate(item.start[0], item.start[1]);
    g.rotate(item.angle);
    if (!global.CelWeapons?.draw(g, item, img, skin, secondary) &&
        !global.WeaponFX?.draw(g, item, img, skin, secondary)) g.drawImage(img, 0, 0, item.w, item.h);
    if (!secondary) global.TrophyPass?.socket(g,item,skin);
    g.restore();
  }
  // The support wrist carries the new rounds from the belt to the gun.
  // Positions here are in the same drawing units as the hand's pivot.
  function supply(g,load) {
    if(!load)return;
    g.save();
    g.translate(...load.at);
    g.rotate(load.angle+(load.shells?-.67:-.31));
    if(load.short)g.scale(.73,.79);
    g.globalAlpha*=load.alpha;
    if(load.shells) {
      for(let i=0;i<2;i++){
        g.fillStyle='#24171b';g.fillRect(-18+i*24,-25,27,64);
        g.fillStyle='#af2123';g.fillRect(-14+i*24,-20,18,53);
        g.fillStyle='#ffae48';g.fillRect(-16+i*24,20,22,12);
        g.fillStyle='#ffe899';g.fillRect(-12+i*24,-20,6,40);
      }
    }else{
      g.fillStyle='#100f19';g.fillRect(-21,-47,53,99);
      g.fillStyle='#425367';g.fillRect(-14,-41,38,86);
      g.fillStyle=load.energy?'#46e6ff':'#a7afad';g.fillRect(-9,-36,10,75);
      g.fillStyle=load.energy?'#dbfcff':'#f5ba66';g.fillRect(-12,-47,35,13);
      g.fillStyle='#1d2535';g.fillRect(6,-26,11,45);
    }
    g.restore();
  }

  // Covers use the same pose and materials as a live shot, with their own
  // camera. No player, shop or game clock is changed by a preview.
  function illustration(g,options) {
    if (!ready) return null;
    const {M,img}=resolve(options,global.SpineWebGL);
    draw(g,M,img);
    return M;
  }
  function portrait(g, weapon, age = 1.35) {
    if (!ready) return false;
    const w=g.canvas.width, h=g.canvas.height;
    const id=global.GameData.WEAPON_MAP[weapon] ? weapon : 'pistol';
    const stats=global.GameData.getWeaponStats(id), level=stats.level||1;
    const version=global.WeaponGallery.preload(id,level);
    const img=version?.aspect ? version.image : global.WeaponsArt?.getCanvasTexture(id);
    const player={
      activeWeaponId:id, facing:1, shotIdleTimer:Math.max(0,.61-age*.6),
      gunSpinTimer:Math.max(0,1.15-age*1.16)
    };
    const options={time:1.75+age,moveBlend:0,player};
    const M=global.AlexMotion.posture(options);
    if(img?.width){
      global.AlexMotion.equip(M,options,id,img.width/img.height,stats,global.WeaponGallery.mount(id,level));
      M.skin={id,level,time:options.time,player,small:true,dual:M.dual,capacity:stats.magSize};
    }else{
      global.AlexMotion.equip(M,options,'uzi',1,{dualWield:true});
    }
    const blade=id==='katana' || id==='lightsaber';
    // Constant scale over the movement. Leave room for the muzzle in a
    // long-gun portrait without losing the outline of the bandanna.
    const long=(M.gun?.w||0)>235 && !blade;
    const ratio=min(w/(long?810:blade?701:626),h/489);
    g.clearRect(0,0,w,h);
    g.save();
    g.translate(w*(long?.32:blade?.334:.376),h*(blade?.11:long?.084:.031)+ratio*902);
    g.scale(ratio,ratio);
    draw(g,M,img);
    g.restore();
    const edge = grad(g, 0, h * 0.67, 0, h, [
      [0, 'rgba(9,15,28,0)'],
      [1, 'rgba(9,15,28,.94)'],
    ]);
    g.fillStyle = edge;
    g.fillRect(0, h * 0.67, w, h * 0.33);
    return true;
  }

  // Both stages consume one shared plane per actor. Repaint its texture at a
  // constant density and pivot, with extra space only for blades / long guns.
  function surface(kind) {
    const T = global.THREE;
    const bounds =
      kind === 'blade' ? [435, 1020, 1240, 210] : kind === 'long' ? [450, 680, 956, 95] : [450, 490, 956, 90];
    const [left, right, top, bottom] = bounds;
    // Size the paint once for the destination. A phone still uploads
    // one compact texture, even with a high hardware pixel ratio.
    const d = global.__IS_MOBILE_DEVICE__ ? .45 : .48;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((left + right) * d);
    canvas.height = Math.ceil((top + bottom) * d);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    const texture = new T.CanvasTexture(canvas);
    texture.encoding = T.sRGBEncoding;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearFilter;
    texture.generateMipmaps = false;
    const mat = global.Walker2D.paintedMaterial(texture);
    // Sample the stage lamps across the painted body. With only four
    // corner vertices a muzzle flash washed over the entire silhouette.
    const cols = kind==='short' ? 5 : 7, rows = 6;
    const geo = new T.PlaneGeometry(left + right, top + bottom, cols, rows);
    // Lighting needs the internal samples. The artwork itself is a flat
    // rectangle, so the mirror and Canvas passes only need its corners.
    const bottomRow = (cols + 1) * rows;
    geo.userData.flatCorners = [0, cols, bottomRow, bottomRow + cols];
    geo.translate((right - left) / 2, (top - bottom) / 2, 0);
    return { ctx, texture, mat, geo, left, top, d };
  }
  function fallbackModel(id, sp) {
    if (!id) return null;
    const hd = global.ArtCharMaterials?.getHdWeaponTex(id);
    const tex = hd?.tex || sp._weaponTex[id];
    if (tex?.image) return tex.image;
    if (!sp._weaponLoading?.[id]) sp._loadWeaponSprite(id);
    return global.WeaponsArt?.getCanvasTexture(id);
  }
  // Rendering only reads stats. Weapon switches and upgrades invalidate them.
  let lastWeapon, lastLevel, currentStats;
  function resolve(o, sp) {
    const id = o.player?.activeWeaponId;
    const level = o.coverArt?.level || Math.max(global.SaveManager?.state?.ownedWeapons?.[id]||1,o.previewLevel||global.GameEngine?.journey?.levels?.[id]||1);
    if (lastWeapon !== id || level !== lastLevel || !currentStats) {
      lastWeapon = id;
      lastLevel = level;
      currentStats = id ? global.GameData.getWeaponStats(id,level) : {};
    }
    const stats = currentStats;
    const lv = stats.level || 1;
    const version = o.coverArt || global.WeaponGallery.preload(id, lv);
    const img = version?.aspect ? version.image : fallbackModel(id, sp);
    const M = global.AlexMotion.posture(o);
    M.actorPose = o;
    global.AlexMotion.equip(M, o, id, img?.width / img?.height || 2.1, stats, global.WeaponGallery.mount(id, lv) || (id==='uzi'?[190,.22,.59,.63,.66,.968,.22]:null));
    if (version?.aspect) {
      M.skin = { id, level: lv, time: o.time || 0, player: o.player, small: true, dual: M.dual, capacity: stats.magSize, breech: M.breech };
      if(o.previewKit)M.skin.previewKit=o.previewKit;
    }
    return { M, img, id };
  }
  function socket(o, M, id) {
    if (!M.muzzle) return null;
    const facing = o.flipX || 1,
      k = (scale * (o.height || 212)) / 212;
    const x = o.x + facing * k * M.muzzle[0],
      y = o.y + k * M.muzzle[1];
    const hand=M.gun?.grip;
    const port=(id==='doublebarrel'?78:52)*k;
    return {screenX:x-(global.SpineWebGL._cameraX||0),screenY:y,worldX:x,worldY:y,
      portX:M.gun?.port ? o.x+facing*k*M.gun.port[0] : undefined,
      portY:M.gun?.port ? o.y+k*M.gun.port[1] : undefined,
      chamberX:hand ? o.x+facing*(k*hand[0]+port*cos(M.muzzlePitch)) : o.x+facing*25,
      chamberY:hand ? o.y+k*hand[1]+port*sin(M.muzzlePitch) : o.y-86,
      heroX:o.x,facing,id,pitch:M.muzzlePitch};
  }
  // The first shot can precede the next render. Resolve the equipped hand
  // immediately so a turn or an alternating burst never reuses a stale muzzle.
  function shotSocket(eng) {
    const p = eng.player;
    const o = {
      player: p,
      x: p.x,
      y: p.y - (p.jumpZ || 0),
      flipX: p.facing,
      time: eng.time,
      moveBlend: p._moveBlend,
      airBlend: p._airBlend,
      leanBlend: p._leanBlend,
      animDir: p.animDir,
      moving: abs(p.vx) > 15 && !p.jumpZ,
      hurt: eng.hurtFlash > 0.2,
    };
    const { M, id } = resolve(o, global.SpineWebGL);
    return socket(o, M, id);
  }
  // The actual painted frame supplies the afterimage, so reloading,
  // exchanging a weapon or turning cannot leave the wrong pose in a dash.
  const echoes=[];
  let echoIndex=0,lastPaint;
  function imprint(actor,ghost) {
    if(!lastPaint || lastPaint.player!==actor || global.ArtQuality?.level==='low')return;
    const {layer,k,facing}=lastPaint;
    echoIndex=(echoIndex+1)%6;
    let c=echoes[echoIndex];
    if(!c) {
      const canvas=document.createElement('canvas');
      canvas.width=244;canvas.height=197;
      c=echoes[echoIndex]=canvas.getContext('2d');
    }
    const ratio=k/layer.d, src=layer.ctx.canvas;
    c.clearRect(0,0,244,197);
    c.drawImage(src,72-layer.left*k,181-layer.top*k,src.width*ratio,src.height*ratio);
    c.globalCompositeOperation='source-atop';
    c.fillStyle='#51c6ddad';c.fillRect(0,0,244,197);
    c.globalCompositeOperation='source-over';
    ghost.paint=c.canvas;ghost.facing=facing;
  }

  function queue(puppets, sp, o) {
    const { M, img, id } = resolve(o, sp);
    const kind = id === 'katana' || id === 'lightsaber' ? 'blade' : M.gun && M.gun.w > 235 ? 'long' : 'short';
    const rec = puppets._acquire('zdp_hero_ref_alex', () => {
      const layer = surface(kind);
      const root = new global.THREE.Mesh(layer.geo, layer.mat);
      root.frustumCulled = false;
      return { root, layers: { [kind]: layer }, active: layer };
    });
    if (!rec) return;
    const layer = rec.layers[kind] || (rec.layers[kind] = surface(kind));
    const { root } = rec;
    if (rec.active !== layer) {
      rec.active = layer;
      root.material = layer.mat;
      root.geometry = layer.geo;
    }
    rec.pose = M;
    const { ctx: g, texture, left, top, d } = layer;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(d, 0, 0, d, left * d, top * d);
    draw(g, M, img, true);
    if (o.hurt) {
      // The canvas fallback caches highlights for static art. Here the current
      // pose itself must receive the flash on every frame, even when moving.
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(255,215,164,.20)';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      g.restore();
    }
    texture.needsUpdate = true;
    const k = (scale * (o.height || 212)) / 212;
    root.scale.set((o.flipX || 1) * k, k, 1);
    root.position.set(o.x - (sp._cameraX || 0), sp.viewH - o.y, 0);
    root.renderOrder = (o.zOrder !== undefined ? 100 + o.zOrder : 120 + ++sp._drawSeq) * 30 + 15;
    if (o.player) {
      sp.lastHeroMuzzle = socket(o, M, id);
      lastPaint={player:o.player,layer,k,facing:o.flipX||1};
      if(o.player.tow!=null){
        const waist=pr(M.waist);
        lastPaint.pin={x:o.x+9+lastPaint.facing*waist[0]*k,y:o.y+waist[1]*k+2};
      }
    }
    return M;
  }
  const beltPin=actor=>lastPaint?.player===actor?lastPaint.pin:null;
  global.Alex2D = { rig, load, queue, portrait, illustration, shotSocket, imprint, beltPin };
})(window);
