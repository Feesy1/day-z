'use strict';
// Repack the archived raster poses for comparison with the old renderer.
// Runs only when the source drawings change, not during a normal build.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const cells=require('../source/poses/cells.json');
const home=path.resolve(__dirname,'..');
const dest=path.join(home,'source/poses/packed');
const check=process.argv.includes('--check');
const packedFrames={};
function copy(src,stride,x,y,dst,row,u,v,w,h){
  for(let n=0;n<h;n++){
    const start=((y+n)*stride+x)*4;
    src.copy(dst,((v+n)*row+u)*4,start,start+w*4);
  }
}
async function bake(key,layout){
  const filename=key+'.webp';
  const file=path.join(home,'source/poses',filename);
  const bytes=fs.readFileSync(file);
  const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const rectangles=Object.values(layout);
  packedFrames[key]={};
  const width=rectangles.reduce((s,v)=>s+v[2]+2,0),height=2+Math.max(...rectangles.map(v=>v[3]));
  const raw={width,height,channels:4};
  const packed=Buffer.alloc(width*height*4);
  let u=1;
  for(const [id,[x,y,w,h,...bounds]] of Object.entries(layout)){
    packedFrames[key][id]=[u,1,w,h,...bounds];
    assert(x>=0&&y>=0&&x+w<=info.width&&y+h<=info.height);
    copy(data,info.width,x,y,packed,width,u,1,w,h);
    u+=w+2;
  }
  const bytes2=check?fs.readFileSync(path.join(dest,filename)):await sharp(packed,{raw}).webp({lossless:true,effort:6}).toBuffer();
  const result=await sharp(bytes2).ensureAlpha().raw().toBuffer();
  assert.equal(result.length,packed.length);
  for(let i=0;i<result.length;i+=4){
    const same=packed[i+3]===result[i+3]&&(!packed[i+3]||packed.readUInt32LE(i)===result.readUInt32LE(i));
    if(!same)throw Error(key+' channel difference '+i);
  }
  if(!check)fs.writeFileSync(path.join(dest,filename),bytes2);
  console.log(key,bytes.length,bytes2.length,info.width*info.height,width*height);
}
(async()=>{
  if(!check)fs.mkdirSync(dest,{recursive:true});
  for(const [key,layout] of Object.entries(cells))await bake(key,layout);
  const target=path.join(home,'source/poses/ink_frames.js');
  const {worker,...ink}=packedFrames;
  const source=[
    '// Packed by tools/pack_poses.cjs. [x,y,w,h,left,top,width,height] in source pixels and world units.',
    'window.WorkerFrames = '+JSON.stringify(worker)+';',
    'window.InkFrames = {',
    '  firefighter: { parts: [0,0,1504,1488] },',
    '  spitter: { w0: [0,0,564,850,-50.8,-149,100.95,152.15] },',
    ...Object.entries(ink).map(([k,row])=>'  '+k+': {\n'+
      Object.entries(row).map(([id,f])=>'    '+id+': '+JSON.stringify(f)).join(',\n')+'\n  },'),
    '};',''
  ].join('\n');
  if(check)assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),source);
  else fs.writeFileSync(target,source);
})().catch(err=>{console.error(err);process.exitCode=1;});
