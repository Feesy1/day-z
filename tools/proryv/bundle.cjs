'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const raw=fs.readFileSync(path.join(process.env.OUTKIT,'Day-Z-Breakthrough.html'));
const page=raw.toString('utf8');
assert(!page.includes('\ufffd'));
assert.equal(page.split('<script>').length,2);
assert.equal(page.split('</script>').length,2);
const program=page.slice(page.indexOf('<script>')+8,page.indexOf('</script>'));
new Function(program);
const start=program.indexOf('const ART={');
const sep=program.indexOf(', SAMPLES={',start);
const end=program.indexOf('};',sep);
assert(start>0&&sep>start&&end>sep);
const art=JSON.parse(program.slice(start+'const ART='.length,sep)),samples=JSON.parse(program.slice(sep+', SAMPLES='.length,end+1));
const {DayRoad:R}=require('./route.js'),actors=require('./cast.json');
const names=new Set(R.specs.flatMap(o=>actors[o.id]));
assert.equal(R.specs.length,31);
assert.equal(R.span,60);
assert.deepEqual([...names].sort(),Object.keys(art).sort());
const bytes=p=>fs.readFileSync(path.join(process.env.GAME,'assets',p));
function embedded(url,type,file){
 const prefix='data:'+type+';base64,';
 assert(url.startsWith(prefix),file);
 const embedded=Buffer.from(url.slice(prefix.length),'base64');
 assert(embedded.equals(bytes(file)),file);
}
for(let [name,v] of Object.entries(art))embedded(v,'image/webp','cast/'+name+'.webp');
const convoy=JSON.parse(program.split('const VAN_ART=')[1].split('];')[0]+']');
 assert.equal(convoy.length,2);
 ['prop_convoy_van_body','prop_convoy_wheel'].forEach((key,i)=>embedded(convoy[i],'image/png',key+'.png'));
const stock=program.split('const GUN_ART=')[1].split('};')[0]+'}';
const panels=JSON.parse(stock);
const defaults={sniper:'weapons',minigun:'weapons',doublebarrel:'art_ref/weapons',deagle:'art_ref/weapons',uzi:'art_ref/weapons',ak47:'weapons_hd',spas12:'art_ref/weapons'};
for(const gun of require('./items.js').DayForge.gunKeys){
  assert.equal(panels[gun].length,4);
  [1,3,4,5].forEach((lv,i)=>{
    const f=lv===1&&defaults[gun]?defaults[gun]+'/'+gun:'armory/'+gun+'-'+lv;
    embedded(panels[gun][i],'image/webp',f+'.webp');
  });
}
assert.equal(Object.keys(samples).length,43);
for(let [name,v] of Object.entries(samples))embedded(v,'audio/mpeg','sfx/'+name+'.mp3');
for(const id of ['golostext','oswald'])assert(page.includes('data:font/ttf;base64,'+bytes('fonts/'+id+'.ttf').toString('base64')));
const local=['items.js','radio.js','air_art.js','drum_art.js','beacon_art.js','convoy_art.js','route.js','fight.js','scene.js','range.js','street_cache.js','icons.js','app.js','style.css','sound.js'];
for(let name of local)assert(page.includes(fs.readFileSync(path.join(__dirname,name),'utf8').replace(/<\/script/gi,'<\\/script')),name);
const markup=page.slice(0,page.indexOf('<script>'));
assert(!/\b(?:src|href)\s*=\s*['"](?:https?:|\/\/|file:)/i.test(markup));
assert(!/\burl\((?!["']?data:)/i.test(markup));
console.log('PASS',raw.length,'bytes,',names.size,'actor images for',R.specs.length,'enemies,',Object.keys(samples).length,'sounds, 2 fonts,',local.length,'local modules, SHA256',crypto.createHash('sha256').update(raw).digest('hex'));
