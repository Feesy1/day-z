'use strict';
// A full moving beam, a lamp, a flare, live muzzle flashes, a mixed
// horde and the darkness mask at native mobile resolution. The seed,
// shot angle, positions and crowd size are fixed between measurements.
const assert=require('node:assert/strict');

module.exports=async function darkPerf(page,seconds,backend){
  for(const id of ['d4_m0','d11_m0','d22_m0']){
    const result=await page.evaluate(async({id,seconds})=>{
      const e=GameEngine,r=GameRenderer,ai=EnemySystem;
      const cfg=Itinerary.mission(id);
      const canvas=document.querySelector('#game-canvas');
      const scene=id+'-lights',cast=['runner','screamer','walker','hazmat','leaper','scientist',
        'hound_z','runner','tank','walker','bucket','riot'];
      let seed=1474288,timer,began,start,first,last;
      const rand=Math.random;
      const update=e.update,draw=r.renderWorld,spawn=ai._updateSpawning;
      const proto=CanvasRenderingContext2D.prototype,gradient=proto.createRadialGradient;
      const frames=[],work=[],lamps=new Set();
      let gradients=0,beam=0,minWidth=1e6,minHeight=1e6;
      try{
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        GameUI.launchMission({mode:'campaign',mission:cfg,journey:true,resume:{id,atSite:true}});
        const t=e.journey,q=t.push,p=e.player,n=e.night;
        if(!n||!q?.dark||e.onRoad)throw Error('Missing darkness');
        e.firstRun=false;e.zombies.length=0;
        ai._updateSpawning=()=>{};
        n.raid=n.plan.length;e.blackoutTimer=1000;e.blackoutFlickerTimer=0;
        n.lit=q.index=q.lastLit=1;
        const lamp=q.nodes[0];
        lamp.active=999;lamp.lit=-1;
        const x=p.x=lamp.x+115;
        t.lastX=x;
        e.cameraX=x-e.viewWidth*.36;
        for(const h of q.hatches)h.spent=true;
        e.barrels.length=e.streetHazards.length=0;
        p.hp=p.maxHp=1e6;
        p.mags[p.activeWeaponId]=9999;
        n.flare={x:x-194,h:4,angle:.23,vx:0,vz:0,spin:0,age:1,life:999,bounce:2,glow:1};
        const crowd=cast.map((type,i)=>{
          const pos=x+(i%3===0?-1:1)*(122+i*37);
          const z=ai.spawnZombieAt(pos,type,1,e);
          z.hp=z.maxHp=1e6;z.stalker=true;
          return {pos,z};
        });
        proto.createRadialGradient=function(...args){
          if(first!==undefined)gradients++;
          return gradient.apply(this,args);
        };
        return await new Promise((resolve,reject)=>{
          timer=setTimeout(()=>reject(Error('Lighting measurement stalled')),(seconds+18)*1000);
          e.update=function(dt){
            p.x=x+12*Math.sin(e.elapsed*1.6);p.vx=0;
            e.touchState.fire=true;e.touchState.aim=1;
            for(const {pos,z} of crowd)z.x=pos+14*Math.sin(pos+e.elapsed);
            start=performance.now();
            update.call(this,dt);
          };
          r.renderWorld=function(...args){
            draw.apply(this,args);
            const now=performance.now();
            if(e.paused||e.ended||e.blackoutTimer<=0||!n.flare||q.index!==1)
              return reject(Error('Lost lighting workload '+[e.paused,e.ended,e.blackoutTimer,!!n.flare,q.index,e.time,e.elapsed,t.mode,e.journey===t]));
            if(began===undefined)began=now;
            if(now-began<1600)return;
            if(first===undefined){first=last=now;return;}
            if(e.zombies.length!==cast.length)return reject(Error('Changed crowd size '+e.zombies.length));
            minWidth=Math.min(minWidth,canvas.width);minHeight=Math.min(minHeight,canvas.height);
            frames.push(now-last);work.push(now-start);last=now;
            beam+=Number(!!r._darkCanvas);
            lamps.add(r._darkCanvas.width+'x'+r._darkCanvas.height);
            if(last-first<seconds*1000)return;
            const p95=a=>+a.sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1].toFixed(2);
            resolve({scene,fps:+(frames.length*1000/(last-first)).toFixed(1),p95:p95(frames),
              p95cpu:p95(work),over25:frames.filter(t=>t>25).length,gradients:+(gradients/frames.length).toFixed(1),
              beam,frames:frames.length,masks:[...lamps],minWidth,minHeight,
              fired:9999-p.mags[p.activeWeaponId],quality:ArtQuality.level,scale:window.__DYN_RES_SCALE__});
          };
        });
      }finally{
        clearTimeout(timer);
        proto.createRadialGradient=gradient;
        Math.random=rand;e.update=update;r.renderWorld=draw;ai._updateSpawning=spawn;
        e.stopMission();
      }
    },{id,seconds});
    console.log(JSON.stringify({backend,...result}));
    assert(result.frames>0&&result.frames===result.beam&&result.fired>0);
    assert.deepEqual([result.minWidth,result.minHeight,result.quality,result.scale],[2532,1170,'high',1]);
    assert.equal(result.masks.length,1);
  }
};
