'use strict';
// Browser decode check for all losslessly packed character and weapon
// textures. Compare straight alpha as used by collision masks and lighting.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=path.resolve(__dirname,'../source/sprites'),dest=path.resolve(__dirname,'../assets');
async function compare([a,b]){
  async function pixels(url){
    const i=new Image();
    i.src=url;await i.decode();
    const c=document.createElement('canvas');
    const w=c.width=i.naturalWidth,h=c.height=i.naturalHeight;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(i,0,0);
    const read=()=>new Uint32Array(g.getImageData(0,0,w,h).data.buffer);
    const data=read();
    g.fillStyle='#000';g.fillRect(0,0,w,h);g.drawImage(i,0,0);
    const dark=read();
    g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(i,0,0);
    const light=read();
    c.width=c.height=1;
    return {w,h,data,dark,light};
  }
  const p=await pixels(a),q=await pixels(b);
  if(p.w!==q.w||p.h!==q.h)throw Error('Different texture dimensions');
  // PNG and WebP decoders can round a premultiplied edge in opposite
  // directions. Measure that edge after compositing on black and white.
  let off=0,edge=0,worst=0;
  function difference(a,b){
    if(a===b)return 0;
    return Math.max(Math.abs((a&255)-(b&255)),Math.abs((a>>>8&255)-(b>>>8&255)),Math.abs((a>>>16&255)-(b>>>16&255)));
  }
  for(let i=0;i<p.data.length;i++){
    const a=p.data[i]>>>24,b=q.data[i]>>>24;
    if(a!==b||a===255&&p.data[i]!==q.data[i])off++;
    const d=Math.max(difference(p.dark[i],q.dark[i]),difference(p.light[i],q.light[i]));
    if(d){
      edge++;
      worst=Math.max(worst,d);
    }
  }
  return {count:p.data.length,off,edge,worst};
}
async function main(){
  const files=fs.readdirSync(source,{recursive:true}).filter(n=>n.endsWith('.png')).sort();
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--mute-audio']});
  let pixels=0,diff=0,edges=0,worst=0;
  try{
    const page=await browser.newPage({isMobile:true,viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:3});
    for(const n of files){
      const p=path.join(source,n);
      const q=path.join(dest,n.replace(/\.png$/,'.webp'));
      const r=await page.evaluate(compare,[
        'data:image/png;base64,'+fs.readFileSync(p).toString('base64'),
        'data:image/webp;base64,'+fs.readFileSync(q).toString('base64')]);
      if(r.off)console.log(n,r);
      diff+=r.off;
      edges+=r.edge;worst=Math.max(worst,r.worst);
      pixels+=r.count;
    }
  }finally{await browser.close();}
  console.log({files:files.length,pixels,diff,edges,worst});
  assert(pixels>0);
  assert.equal(diff,0);
  assert(worst<=1);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
