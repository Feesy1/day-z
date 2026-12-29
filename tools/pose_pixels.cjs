'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const cells=require('../source/poses/cells.json');
const home=path.resolve(__dirname,'..');
const dest=path.join(home,'source/poses/packed');
global.window=global;
require('../source/poses/ink_frames.js');
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({isMobile:true,viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:3});
    for(const [key,layout] of Object.entries(cells)){
      const filename=key+'.webp';
      const file=path.join(home,'source/poses',filename);
      const b=[file,path.join(dest,filename)].map(f=>fs.readFileSync(f).toString('base64'));
      const rects=key==='worker'?WorkerFrames:InkFrames[key];
      const results=await page.evaluate(async({b,layout,rects})=>{
        const blobs=b.map(str=>new Blob([Uint8Array.from(atob(str),ch=>ch.charCodeAt(0))],{type:'image/webp'}));
        const values=[];
        for(const bitmap of [false,true]){
          async function decode(blob){
            if(bitmap)return createImageBitmap(blob);
            const url=URL.createObjectURL(blob),im=new Image();
            im.src=url;await im.decode();
            URL.revokeObjectURL(url);
            return im;
          }
          function pixels(im,x,y,w,h){
            const c=document.createElement('canvas');
            c.width=w;c.height=h;
            const g=c.getContext('2d',{willReadFrequently:true});
            g.drawImage(im,x,y,w,h,0,0,w,h);
            return g.getImageData(0,0,w,h).data;
          }
          const [original,compact]=await Promise.all(blobs.map(decode));
          let off=0,worst=0,total=0;
          for(const [id,[x,y,w,h]] of Object.entries(layout)){
            const [u,v]=rects[id];
            const a=pixels(original,x,y,w,h),b=pixels(compact,u,v,w,h);
            for(let i=0;i<a.length;i+=4){
              let error=0;
              for(let j=0;j<4;j++)error=Math.max(error,Math.abs(a[i+j]-b[i+j]));
              if(error)off++;
              worst=Math.max(worst,error);
            }
            total+=w*h;
          }
          original.close?.();compact.close?.();
          values.push({bitmap,off,worst,total});
        }
        return values;
      },{b,layout,rects});
      console.log(key,...results.map(r=>[r.total,r.off,r.worst].join('/')));
      assert(results.every(r=>!r.off),key+' changed pixels');
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
