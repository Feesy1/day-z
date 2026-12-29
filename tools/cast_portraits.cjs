// Run node tools/smoke.cjs --write-portraits after updating a costume.
// Render small icons for use before a model has been loaded. The source
// pose is identical to that used in combat and in the title scene.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

module.exports=async function portraits(browser,url,write=false){
  const dir=path.join(__dirname,'..','assets','threats');
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const faults=[];
  page.on('pageerror',err=>faults.push(err.message));
  try{
    await page.addInitScript(()=>{
      for(const key of ['AudioContext','webkitAudioContext'])
        Object.defineProperty(window,key,{value:undefined});
      HTMLMediaElement.prototype.play=async function(){this.muted=true};
    });
    await page.goto(url+'?silent=1');
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    const result=await page.evaluate(async()=>{
      const output={};
      const canvas=document.createElement('canvas');
      const width=canvas.width=canvas.height=256;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const ids=['walker',...Object.keys(GameData.THREAT_DOSSIERS)];
      for(const id of ids){
        const o={time:1.75,flipX:1,walkDistance:9,moveBlend:.16,phaseSeed:.83,
          actor:{uniform:0,_heat:1},hasArmor:true};
        c.clearRect(0,0,width,width);
        c.save();c.imageSmoothingQuality='high';
        function camera(x,y,span){
          const zoom=width/span;
          c.scale(zoom,zoom);c.translate(span*.5-x,span*.5-y);
        }
        if(BossInk.has(id)){
          // Frame the actual helmet and all of its children (jaw, hat,
          // visor). The UV strips curve with the world pose at the socket.
          const sp=SpineWebGL,p=ZDPuppet;
          await p.prepareRig(id);
          sp.beginFrame(1280,720,0,0,0);
          const isBoss=!!GameData.BOSSES[id];
          const duel=isBoss?{day:12,action:'',phase:1,releaseAt:-10,
            breakAt:-10,since:-10,recoverUntil:-10}:null;
          const actor={x:640,y:540,hp:470,maxHp:500,facing:-1,phaseOffset:.71,
            height:310,type:id,state:'chase',animTime:0,walkDistance:0,isBoss,isMiniBoss:!isBoss,duel};
          p.queueZombie(id,{...o,actor,x:640,y:540,height:310*1.08,zOrder:0});
          const r=p._pools['zdp_z_'+id]?.[0];
          if(!r?.costume)throw Error('Missing costume '+id);
          r.root.updateMatrixWorld(true);
          let l=Infinity,b=Infinity,h=-Infinity,a=-Infinity;
          r.headG.traverseVisible(node=>{
            const spec=node.geometry?.userData.costume;
            if(!spec)return;
            // Keep the eyes in the crop when hair streams behind the head.
            if(id==='matriarch'&&(spec===r.tpl.rig.mane||spec===r.tpl.rig.curl))return;
            const m=node.matrixWorld.elements,edge=spec.edge;
            for(let i=0;i<edge.length;i+=2){
              const u=edge[i],v=edge[i+1];
              const d=2*(u/spec.w+spec.piv[0])-1,z=spec.depth*(1-d*d);
              const x=m[12]+m[0]*u-m[4]*v+m[8]*z;
              const y=m[13]+m[1]*u-m[5]*v+m[9]*z;
              l=Math.min(l,x);a=Math.max(a,x);h=Math.max(h,y);b=Math.min(b,y);
            }
          });
          const span=Math.max(a-l,h-b)*(id==='matriarch'?1.38:1.24);
          const stage=createCanvasStage();
          stage.setPixelRatio(width/span);
          stage.render(r.root,{left:(a+l)*.5-.44*span,top:h+.05*span},c);
        }else if(id==='hound_z'){
          const pose=CanineMotion.sample(o,false);
          camera(pose.head[0]+1,pose.head[1]+1,57);
          Canine2D.draw(c,pose,false);
        }else{
          const [art]=await Walker2D.prefetch([id]);
          const rig=art.rig,pose=InkMotion.sample(rig,o);
          const [,x,y,r]=pose.find(n=>n[0]==='head');
          const h=a=>InkBinding.support(rig.pieces.head.edge,r+a);
          const top=y-h(Math.PI),bottom=y+h(0);
          const left=x-h(-Math.PI*.5),right=x+h(Math.PI*.5);
          const size=Math.max(right-left,bottom-top);
          const space=id==='spitter'?1.61:id==='tank'?1.4:1.31;
          const cx=(left+right)*.5+size*(id==='spitter'?.2:.056);
          camera(cx,top+size*(space*.5-.05),space*size);
          if(!Walker2D.illustration(c,id,o))throw Error('Missing portrait '+id);
        }
        c.restore();
        const p=c.getImageData(0,0,width,width).data;
        let area=0,bright=0;
        for(let i=3;i<p.length;i+=4)if(p[i]>128){
          area++;
          if(p[i-1]+p[i-2]+p[i-3]>500)bright++;
        }
        output[id]={area,bright,data:canvas.toDataURL('image/webp',.94).split(',')[1]};
      }
      return output;
    });
    let total=0;
    for(const [id,{area,bright,data}] of Object.entries(result)){
      const buffer=Buffer.from(data,'base64');
      assert(area>12200&&area<62200&&bright>170,id+' coverage '+area+' highlights '+bright);
      total+=buffer.length;
      const file=path.join(dir,'cast_'+id+'.webp');
      if(write)fs.writeFileSync(file,buffer);
      else {
        const saved=fs.readFileSync(file);
        assert.equal(saved.toString('ascii',8,12),'WEBP',id);
        // GPU and canvas backends can differ by one level on an edge.
        const mismatch=await page.evaluate(async([stored,now])=>{
          async function pixels(src){
            const pic=new Image();pic.src='data:image/webp;base64,'+src;
            await pic.decode();
            if(pic.width!==256||pic.height!==256)throw Error('Wrong icon dimensions');
            const c=document.createElement('canvas');
            c.width=c.height=256;
            const g=c.getContext('2d');g.drawImage(pic,0,0);
            return g.getImageData(0,0,256,256).data;
          }
          const a=await pixels(stored),b=await pixels(now);
          let err=0;
          for(let i=0;i<a.length;i+=4){
            err+=Math.abs(a[i+3]-b[i+3]);
            if(Math.min(a[i+3],b[i+3])>10)
              for(let j=0;j<3;j++)err+=Math.abs(a[i+j]-b[i+j]);
          }
          return err/a.length;
        },[saved.toString('base64'),data]);
        assert(mismatch<1.3,'Outdated portrait '+id+' '+mismatch);
      }
    }
    assert.deepEqual(faults,[]);
    console.log(Object.keys(result).length+' portraits, '+total+' bytes');
  }finally{await page.close();}
};
