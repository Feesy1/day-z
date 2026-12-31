'use strict';
const fs=require('node:fs'),path=require('node:path');
const src=process.env.GAME, dest=process.env.OUTKIT;
const read=p=>fs.readFileSync(path.join(src,p),'utf8').replace(/\r\n/g,'\n');
const own=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const embed=(p,mime='image/webp')=>'data:'+mime+';base64,'+fs.readFileSync(path.join(src,p)).toString('base64');
const names=Object.keys(require('./route.js').DayRoad.byID);
const win={};
for(const base of ['layout','contacts'])new Function('window',read('js/render/cast_'+base+'.js'))(win);
const models=win.DayZCastLayout.models.filter(s=>names.includes(s.id));
if(models.length!==names.length)throw Error('Missing model');
const shapes=win.DayZContactShapes.map((v,i)=>models.some(m=>m.num===i)?v:null);
const config='window.DayZContactShapes='+JSON.stringify(shapes)+';window.DayZCastLayout='+JSON.stringify({models})+';';
const fx=['gun_pistol','gun_ak47','gun_ak47_b','gun_ak47_c','gun_spas12','gun_uzi','gun_deagle','gun_bow','case_mag',
 'reload_rifle','reload_pistol','reload_shotgun','reload_smg','reload_bow','armor_hit','armor_break','hero_hit','hit_flesh_1','hit_flesh_2',
 'zombie_kill_0','zombie_kill_1','body_land','step_dry_0','step_dry_1','ui_tap','mech_land','boss_roar','cryo_start',
 'explosion_0','gun_tesla','ui_equip','ui_accept','pick_coin','pick_health','gun_swap','zombie_hound_bark','zombie_snarl_0','radio_in'];
const audio=Object.fromEntries(fx.map(key=>[key,embed('assets/sfx/'+key+'.mp3','audio/mpeg')]));
const art={};
const layers=require('./cast.json');
for(const id of names)for(const key of layers[id])art[key]=embed('assets/cast/'+key+'.webp');
const fonts=[['Golos','golostext','400 900'],['Oswald','oswald','200 700']].map(([family,id,w])=>'@font-face{font-family:'+family+';font-weight:'+w+';font-display:swap;src:url("'+embed('assets/fonts/'+id+'.ttf','font/ttf')+'") format("truetype")}').join('\n');
const credits=['assets/fonts/golostext-OFL.txt','assets/fonts/oswald-OFL.txt','SOUND_CREDITS.md'].map(p=>'<!-- '+read(p).replaceAll('--','—')+' -->').join('\n');
// The campaign supplies a single magazine animation for several weapons.
// Keep the two small mount overrides local to this standalone build.
// Fail early if the source changes rather than silently dropping the bow grip.
function adapt(source,anchor,insert){
 const start=source.indexOf(anchor);
 if(start<0||source.lastIndexOf(anchor)!==start)throw Error('Missing unique mount: '+anchor);
 return source.replace(anchor,()=>insert);
}
function bowPose(source){
 const mag="const mag = place(handle,breech?99:pistol?0:48,breech?-31:pistol?30:37,angle);";
 source=adapt(source,mag,"const mag=id==='crossbow'?place(handle,71,-41,angle):"+mag.slice(mag.indexOf('place(')));
 const supply='angle:far.pitch,alpha:visible,';
 return adapt(source,supply,"angle:id==='crossbow'?angle:far.pitch,bolt:id==='crossbow',alpha:visible,");
}
// Empty string, drawing and latched. These are tiny cached poses. Gear
// icons still receive the loaded pose because they have no player timer.
function bowString(source){
 const head="crossbow({p,l,e,bar,at},v){";
 source=adapt(source,head,"crossbow({p,l,e,bar,at},v,draw=0){");
 const thread=source.indexOf("l('M63 -14L32 0L61 17'",source.indexOf(head.slice(0,20)));
 const limb=source.indexOf("p('M58 -14Q63 -20",thread);
 if(thread<0||limb<0||limb-thread>450)throw Error('Missing bow string');
 const shaft=source.slice(thread,limb);
 source=adapt(source,shaft,`if(draw){
          const notch=[0,68,61,51,43,35,32][draw];
          l('M63 -14L'+notch+' 0L61 17',ink,2.1);
        }else{
          ${shaft}
        }
        `);
 const tip="if(v>=4)p('M70 -2L58 -2L53";
 source=adapt(source,tip,"if(draw)return;"+tip);
 source=adapt(source,"const key=id+level;",`
    const actor=skin?.player;
    const reload=id==='crossbow'&&actor?.reloading?1-actor.reloadTimer/max(.01,actor.reloadTotal):1;
    const draw=reload<.604?1+min(5,max(0,Math.floor((reload-.077)*29))):0;
    const key=id+level+(draw?'-'+draw:'');`);
 source=adapt(source,'const entry=sheets.get(key)||bake(id,level,key);','const entry=sheets.get(key)||bake(id,level,key,draw);');
 source=adapt(source,'function bake(id,level,key){','function bake(id,level,key,draw){');
 source=adapt(source,'const painted=!motion&&global.WeaponFX','const painted=!draw&&!motion&&global.WeaponFX');
 source=adapt(source,'if(sheets.size>=6)','if(sheets.size>=13)');
 return adapt(source,'drawings[id](pens(c),level);','drawings[id](pens(c),level,draw);');
}
const modules=['combat_signals','district','set_piece','field_art','drawn_district','illustrated_exteriors','illustrated_interiors','estuary','pier_kit','ferry_pass','road_world','weapon_gallery','weapon_fx','weapon_skins','alex_motion','alex_sculpt','alex_gear','alex_2d','cel_weapons','cast_sheets',...['steps','cels','walk','attack','hands','hound','finish','skin','tailoring','bind','runner','weave','portraits','outfits','quarantine','bones'].map(s=>'cast_'+s)];
const code=["window.GameRenderer={\n    _pierPlumeSprites() {\n      if (this._pierPlume) return this._pierPlume;\n      const sheet = document.createElement('canvas');\n      const size = 80;\n      sheet.width = size*2; sheet.height = size;\n      const ctx = sheet.getContext('2d');\n      const pixels = ctx.createImageData(sheet.width,size), data = pixels.data;\n      const noise = new Float32Array(size*size);\n      let seed = 1207;\n      for (let i=0;i<noise.length;i++) {\n        seed = (Math.imul(seed,1664525)+1013904223)>>>0;\n        noise[i] = seed/4294967296-.5;\n      }\n      for (let y=0;y<size;y++) for (let x=0;x<size;x++) {\n        const u=x/size*2-1, v=y/size*2-1;\n        let grain = 0;\n        for (let s=16;s>=2;s/=2) {\n          const i = Math.floor(y/s)*size+Math.floor(x/s);\n          const a=(x%s)/s, b=(y%s)/s;\n          grain += ((noise[i]*(1-a)+noise[i+1]*a)*(1-b) +\n            (noise[i+size]*(1-a)+noise[i+size+1]*a)*b)*Math.sqrt(s)*.17;\n        }\n        const d = 1-u*u-v*v;\n        const mass = Math.max(0,Math.min(1,d*(1+grain)-.28));\n        const j=(sheet.width*y+x)*4, k=j+size*4;\n        const heat = Math.max(0, mass+v*.27);\n        data[j]=255; data[j+1]=60+215*heat; data[j+2]=12+172*heat*heat;\n        data[j+3]=mass*550;\n        data[k]=37+grain*35; data[k+1]=32+grain*26; data[k+2]=38+grain*24;\n        data[k+3]=mass*330;\n      }\n      ctx.putImageData(pixels,0,0);\n      return this._pierPlume = sheet;\n    }\n};",config,read("js/core/events.js"),...modules.flatMap(k=>{
 const source=read('js/render/'+k+'.js');
 if(k==='alex_motion')return [bowPose(source)];
 if(k==='cel_weapons')return [bowString(source)];
 if(k==='alex_2d')return [adapt(source,'function supply(g,load) {','function supply(g,load) {\n    if(load?.bolt)return global.ZScene.bolt(g,load);')];
 return k==='set_piece'?[source,own('street_cache.js')]:[source];
}), 'const ART='+JSON.stringify(art)+', SAMPLES='+JSON.stringify(audio)+';',...['items','route','fight','icons','radio','air_art','drum_art','beacon_art','scene','sound','app'].map(k=>own(k+'.js'))].join('\n;\n');
new Function(code);
const page=own('shell.html').replace('/*STYLES*/',()=>fonts+'\n'+own('style.css')).replace('/*SCRIPTS*/',()=>code.replace(/<\/script/gi,'<\\/script')).replace('<!--CREDITS-->',()=>credits);
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(path.join(dest,'Day-Z-Breakthrough.html'),page);
console.log('Day-Z-Breakthrough.html',Math.round(Buffer.byteLength(page)/1024)+' KiB');
