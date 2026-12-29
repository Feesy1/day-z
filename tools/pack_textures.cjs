'use strict';
// Rebuild only when the original textures change. Ordinary game builds
// use the checked-in WebP files and do not require a codec or package manager.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const source=path.resolve(__dirname,'../source/sprites'),dest=path.resolve(__dirname,'../assets');
const check=process.argv.includes('--check');
function files(base){
  return fs.readdirSync(base,{recursive:true}).filter(n=>n.endsWith('.png')).sort();
}
async function convert(rel,stats){
  const filename=path.join(source,rel),target=path.join(dest,rel.replace(/\.png$/,'.webp'));
  const src=fs.readFileSync(filename);
  const m=await sharp(src).metadata();
  if(m.hasProfile||m.depth!=='uchar'||m.space!=='srgb'||m.orientation>1)
    throw Error('Expected 8-bit sRGB drawing '+rel);
  const {data,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const result=check?fs.readFileSync(target):await sharp(src).webp({lossless:true,effort:5}).toBuffer();
  const next=await sharp(result).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const pixels=next.data;
  assert.equal(next.info.width,info.width,rel);
  assert.equal(next.info.height,info.height,rel);
  for(let i=0;i<data.length;i+=4){
    // Fully transparent RGB values are not sampled by the art or collisions.
    if(data[i+3]!==pixels[i+3]||data[i+3]&&data.readUInt32LE(i)!==pixels.readUInt32LE(i))
      throw Error(rel+' differs at pixel '+i/4);
  }
  if(!check){
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,result);
  }
  stats.files++;stats.pixels+=pixels.length/4;
  stats.source+=src.length;stats.packed+=result.length;
}
async function main(){
  sharp.concurrency(1);
  const stats={files:0,pixels:0,source:0,packed:0};
  for(const rel of files(source))await convert(rel,stats);
  assert(stats.files>0&&stats.source>stats.packed);
  console.log(stats);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
