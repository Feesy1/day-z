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
const fx=['gun_pistol','gun_ak47','gun_ak47_b','gun_ak47_c','gun_spas12','gun_doublebarrel','gun_sniper','gun_minigun','reload_heavy','reload_break','gun_uzi','gun_deagle','gun_bow','case_mag',
 'reload_rifle','reload_pistol','reload_shotgun','reload_smg','reload_bow','armor_hit','armor_break','hero_hit','hit_flesh_1','hit_flesh_2',
 'zombie_kill_0','zombie_kill_1','body_land','step_dry_0','step_dry_1','ui_tap','mech_land','boss_roar','cryo_start',
 'explosion_0','gun_tesla','ui_equip','ui_accept','pick_coin','pick_health','gun_swap','zombie_hound_bark','zombie_snarl_0','radio_in'];
const audio=Object.fromEntries(fx.map(key=>[key,embed('assets/sfx/'+key+'.mp3','audio/mpeg')]));
const convoy=['prop_convoy_van_body','prop_convoy_wheel'].map(id=>embed('assets/'+id+'.png','image/png'));
const originals={sniper:'weapons',minigun:'weapons',doublebarrel:'art_ref/weapons',deagle:'art_ref/weapons',uzi:'art_ref/weapons',ak47:'weapons_hd',spas12:'art_ref/weapons'};
const panels={};
for(const id of require('./items.js').DayForge.gunKeys){
 panels[id]=[1,3,4,5].map(level=>{
   const file=level===1&&originals[id]?originals[id]+'/'+id:'armory/'+id+'-'+level;
   return embed('assets/'+file+'.webp');
 });
}
const art={};
const layers=require('./cast.json');
for(const id of names)for(const key of layers[id])art[key]=embed('assets/cast/'+key+'.webp');
const fonts=[['Golos','golostext','400 900'],['Oswald','oswald','200 700']].map(([family,id,w])=>'@font-face{font-family:'+family+';font-weight:'+w+';font-display:swap;src:url("'+embed('assets/fonts/'+id+'.ttf','font/ttf')+'") format("truetype")}').join('\n');
const credits=['assets/fonts/golostext-OFL.txt','assets/fonts/oswald-OFL.txt','SOUND_CREDITS.md'].map(p=>'<!-- '+read(p).replaceAll('--','—')+' -->').join('\n');
// The campaign supplies a single magazine animation for several weapons.
// Keep all pose and weapon overrides local to this standalone build.
// Fail early if the source changes rather than silently dropping the bow grip.
function adapt(source,anchor,insert){
 const start=source.indexOf(anchor);
 if(start<0||source.lastIndexOf(anchor)!==start)throw Error('Missing unique mount: '+anchor);
 return source.replace(anchor,()=>insert);
}
function roadPose(source){
 // Move the existing heel target along a high arc for a flying attacker.
 // Both the low and high strikes use the same leg lengths and knee solver.
 source=adapt(source,"boot={rise,extend,low:s.low,plant:","boot={rise,extend,low:s.low,high:s.high,plant:");
 source=adapt(source,"const farX=low?283:296,farY=low?83:-23;","const farX=low?283:296,farY=boot.high?-123:low?83:-23;");
 // Lift the muzzle clear of the leading knee, then settle before fire resumes.
 source=adapt(source,"u+=.49*pickup;","const guard=M.boot*smooth((p.frontKick?.at==null?0:.26-(t-p.frontKick.at))/.116)*(1-down)*(1-lift)*(1-reload);\n        if(guard>0){\n          u=mix(u,sidearm?0.8:1.04,guard);\n          b=mix(b,(sidearm?-0.71:-0.479)-dip,guard);\n        }\n        const recoilAge=p.struck?t-p.struck.t:1;\n        const impact=p.struck?.heavy&&recoilAge<.12?sin(PI*smooth(recoilAge/.12))*(1-reload)*(1-guard)*(1-down):0;\n        u+=impact*.19;b-=impact*.26;\n        u+=.49*pickup;");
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
const modules=['combat_signals','district','rubble_pass','set_piece','field_art','drawn_district','illustrated_exteriors','illustrated_interiors','estuary','pier_kit','ferry_pass','road_world','weapon_gallery','weapon_fx','weapon_skins','alex_motion','alex_sculpt','alex_gear','alex_2d','cel_weapons','cast_sheets',...['steps','cels','walk','attack','hands','hound','finish','skin','tailoring','bind','runner','weave','portraits','outfits','quarantine','bones'].map(s=>'cast_'+s)];
const code=["window.GameRenderer={\n    _pierPlumeSprites() {\n      if (this._pierPlume) return this._pierPlume;\n      const sheet = document.createElement('canvas');\n      const size = 80;\n      sheet.width = size*2; sheet.height = size;\n      const ctx = sheet.getContext('2d');\n      const pixels = ctx.createImageData(sheet.width,size), data = pixels.data;\n      const noise = new Float32Array(size*size);\n      let seed = 1207;\n      for (let i=0;i<noise.length;i++) {\n        seed = (Math.imul(seed,1664525)+1013904223)>>>0;\n        noise[i] = seed/4294967296-.5;\n      }\n      for (let y=0;y<size;y++) for (let x=0;x<size;x++) {\n        const u=x/size*2-1, v=y/size*2-1;\n        let grain = 0;\n        for (let s=16;s>=2;s/=2) {\n          const i = Math.floor(y/s)*size+Math.floor(x/s);\n          const a=(x%s)/s, b=(y%s)/s;\n          grain += ((noise[i]*(1-a)+noise[i+1]*a)*(1-b) +\n            (noise[i+size]*(1-a)+noise[i+size+1]*a)*b)*Math.sqrt(s)*.17;\n        }\n        const d = 1-u*u-v*v;\n        const mass = Math.max(0,Math.min(1,d*(1+grain)-.28));\n        const j=(sheet.width*y+x)*4, k=j+size*4;\n        const heat = Math.max(0, mass+v*.27);\n        data[j]=255; data[j+1]=60+215*heat; data[j+2]=12+172*heat*heat;\n        data[j+3]=mass*550;\n        data[k]=37+grain*35; data[k+1]=32+grain*26; data[k+2]=38+grain*24;\n        data[k+3]=mass*330;\n      }\n      ctx.putImageData(pixels,0,0);\n      return this._pierPlume = sheet;\n    }\n};",config,read("js/core/events.js"),...modules.flatMap(k=>{
 const source=read('js/render/'+k+'.js');
 // Relax the runner's off-hand on the return stroke, leaving the
 // contact key at 58%. A hound folds into a skid after an aerial hit.
 if(k==='cast_walk'){
   let rig=source;
   rig=adapt(rig,"i?8.82:56.2","i?8.82:21");
   rig=adapt(rig,"i?4.71:42.9","i?4.71:18.9");
   rig=adapt(rig,"arm[1]-=36.8*tucked","arm[1]-=13.7*tucked");
   rig=adapt(rig,"arm[2]-=36.1*tucked","arm[2]-=16.1*tucked");
   return [rig];
 }
 if(k==='cast_attack'){
   let rig=source;
   // A planted palm retracts before the slash. Keep the elbow pointing
   // outward and bring the claw forward at contact, not during the wind-up.
   rig=adapt(rig,"[.25,[3,2,39,-6,-2,0],[52,73,53],[-99,-56,-19]]","[.25,[3,2,39,-6,-2,0],[13,42,19],[-89,-48,-19]]");
   rig=adapt(rig,"[.415,[0,-1,33,-8,-7,2],[54,59,48],[-48,1,7]]","[.425,[2,-1,33,-8,-7,2],[3,28,8],[-28,13,16]]");
   rig=adapt(rig,"[.58,[1,-3,25,0,-9,8],[24,42,19],[38,68,72]]","[.58,[1,-3,25,0,-9,8],[26,45,19],[44,75,63]]");
   rig=adapt(rig,"[.643,[2,-4,20,1,-7,8],[29,40,26],[43,77,64]]","[.652,[1,-4,22,1,-7,8],[28,43,22],[49,81,62]]");
   rig=adapt(rig,"[.394,[-.12,5,21,-4,-8,2],[13,87,83],[-28,66,79]]","[.368,[-.12,5,21,-4,-8,2],[2,81,75],[-26,62,69]]");
   rig=adapt(rig,"[.681,[-8.3,4,36,-6,-6,7.5],[-109,-38,-9],[62,69,67]]","[.65,[-8.3,4,36,-6,-6,7.5],[-91,-18,6],[62,69,67]]");
   rig=adapt(rig,"[.81,[-1,3,25,-5,-3,3],[7,96,72],[2,87,96]]","[.84,[-1,3,25,-5,-3,3],[-13,78,71],[2,87,96]]");
   return [rig];
 }
 if(k==='cast_finish'){
   let rig=source;
   rig=adapt(rig,"const total=rot*land-side*skip*.078;","const total=rot*land-side*skip*.078+(n===7?side*.318*pulse(t,0,.32,.76)-.094*gate(t,.12,.87):0);");
   rig=adapt(rig,"if(id==='head'){b.y-=settle*.42;aim=-8;}","if(id==='head'){b.y+=settle*2.35;aim=-16;}");
   return [rig];
 }
 if(k==='alex_motion')return [roadPose(source)];
 if(k==='cel_weapons')return [bowString(source)];
 if(k==='alex_2d')return [adapt(source,'function supply(g,load) {','function supply(g,load) {\n    if(load?.bolt)return global.ZScene.bolt(g,load);')];
 return k==='set_piece'?[source,own('street_cache.js')]:[source];
}), 'const ART='+JSON.stringify(art)+', SAMPLES='+JSON.stringify(audio)+';','const VAN_ART='+JSON.stringify(convoy)+';','const GUN_ART='+JSON.stringify(panels)+';',...['items','route','fight','icons','radio','air_art','drum_art','beacon_art','convoy_art','scene','sound','range','app'].map(k=>own(k+'.js'))].join('\n;\n');
new Function(code);
const page=own('shell.html').replace('/*STYLES*/',()=>fonts+'\n'+own('style.css')).replace('/*SCRIPTS*/',()=>code.replace(/<\/script/gi,'<\\/script')).replace('<!--CREDITS-->',()=>credits);
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(path.join(dest,'Day-Z-Breakthrough.html'),page);
console.log('Day-Z-Breakthrough.html',Math.round(Buffer.byteLength(page)/1024)+' KiB');
