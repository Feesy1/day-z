// node tools/smoke.cjs --hero
// Reuse the production painter, arm solver and compiled weapon gallery.
// A burst can happen before the first rendered frame after a turn.
'use strict';
const assert=require('node:assert/strict');

module.exports=async function checkHero(browser,url){
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ru-RU'});
  const faults=[];
  page.on('pageerror',e=>faults.push(e.message));
  try{
    await page.goto(url);
    await page.waitForFunction(()=>window.GameUI?.currentScreen==='menu');
    const info=await page.evaluate(async()=>{
      if(!ZDPuppet._templates.ref_alex)await ZDPuppet.prepareRig('ref_alex');
      const A=AlexMotion;
      const variants=['aim','run','up','down','fire','reload','kick','reverse'];
      const ids=Object.keys(GameData.WEAPON_MAP);
      const old=JSON.stringify(SaveManager.state.ownedWeapons);
      const lengths=new Set(['ak47','m4laser','sniper','m249','scar','spas12','rpg','railgun','crossbow','grenadelauncher','doublebarrel']);
      const dist=(a,b)=>{const u=A.pr(a),v=A.pr(b);return Math.hypot(u[0]-v[0],u[1]-v[1]);};
      const surfaces=new Set(),edge=new Map();
      const planeChecks=new Map();
      // The lighting grid must still be a single, full-size rectangle in
      // Canvas and in the mirror, including when Alex is alone on screen.
      function checkPlane(root,facing,which){
        const geo=root.geometry,sign=1<<(facing>0?1:0);
        const seen=planeChecks.get(geo)||0;
        if(seen&sign)return;
        const {position:p,uv}=geo.attributes;
        const corners=geo.userData.flatCorners;
        if(!corners||corners.length!==4||!corners.every((k,i)=>uv.getX(k)===(i&1)&&uv.getY(k)===1-(i>>1)))
          throw Error('Mirror coordinates '+which);
        const x=p.getX(corners[0]),y=-p.getY(corners[0]);
        const w=p.getX(corners[1])-x,h=-p.getY(corners[2])-y;
        root.updateMatrixWorld(true);
        for(const reflection of [false,true]){
          const stage=createCanvasStage(reflection);
          let draws=0;
          stage.render(root,{top:500,left:0},{
            save(){},restore(){},
            setTransform(a,b,c,d,tx,ty){
              if(![a,b,c,d,tx,ty].every(Number.isFinite)||Math.sign(a)!==facing||d<=0)throw Error('Canvas transform '+which);
            },
            drawImage(img,u,v,r,s){
              if(img!==root.material.map.image||u!==x||v!==y||r!==w||s!==h||w<=0||h<=0)throw Error('Canvas extent '+which);
              draws++;
            }
          });
          if(draws!==1)throw Error('Canvas hero draws '+draws+' '+which);
        }
        planeChecks.set(geo,seen|sign);
      }
      let actor,poses=0,painted=0;
      const rig={_acquire(id,init){return actor||(actor=init());}};
      const samples=[0,0,0,0];
      function count(c,x,y,w,h){
        const pixels=c.getImageData(x,y,w,h).data;
        let n=0;
        for(let i=3;i<pixels.length;i+=4)n+=pixels[i]>=141;
        return n;
      }
      for(const id of ids)for(let level=1;level<=5;level++){
        await WeaponGallery.preload(id,level,true).ready;
        for(const [j,kind] of variants.entries()){
          const shoot=kind==='fire'||kind==='up',walk=kind==='run'||kind==='reverse';
          const facing=j%2===0?-1:1;
          const time=4.16+j*.05;
          const player={activeWeaponId:id,x:402,y:391,facing,shotIdleTimer:.95,
            shotKickAnim:shoot?.92:0,muzzleFlash:shoot?.05:0,bodyClock:.15};
          if(kind==='reload')Object.assign(player,{reloading:true,reloadTimer:.48,reloadTotal:1});
          if(kind==='kick')player.frontKick={at:time-.14,dir:facing,x0:400,low:false};
          if(kind==='up'||kind==='down')player._lowAim={id,dir:facing,angle:kind==='up'?-.47:.51};
          if(kind==='reverse')player._alexMotion={cycle:.22,turn:{age:.094,brake:1,feet:[
            {x:421,h:0,a:0},{x:382,h:4,a:-.23}]},weapon:id,pace:1};
          if((id==='lightsaber'||id==='katana')&&shoot)Object.assign(player,{meleeSwing:.73,meleeStyleIdx:2});
          const o={time,stridePhase:time*7,moving:walk,moveBlend:walk?1:0,previewLevel:level,
            player,x:402,y:391,flipX:facing,height:212};
          const m=Alex2D.queue(rig,SpineWebGL,o);
          const which=id+':'+level+':'+kind;
          checkPlane(actor.root,facing,which);
          if(m.skin?.level!==level||!m.gun||!Number.isFinite(m.muzzle[0]+m.muzzle[1]+m.muzzlePitch))
            throw Error('Bad socket or art for '+which);
          if(lengths.has(id)){
            const a=m.arms[1];
            if(Math.abs(dist(a.shoulder,a.elbow)-117)>.005||Math.abs(dist(a.wrist,a.elbow)-87)>.005)
              throw Error('Arm length drift at '+which);
          }
          if(!m.arms.every(a=>[...a.elbow,...a.wrist,a.pitch].every(Number.isFinite)))throw Error('Grip '+which);
          if(kind==='up'&&lengths.has(id)&&m.tilt>-.035)throw Error('Look '+which);
          const {ctx:g,left,top,d}=actor.active;
          surfaces.add(g);
          const {width:w,height:h}=g.canvas;
          const borders=[count(g,0,0,1,h),count(g,0,0,w,1),count(g,w-1,0,1,h),count(g,0,h-1,w,1)];
          for(let k=0;k<4;k++){
            samples[k]=Math.max(samples[k],borders[k]);
            if(borders[k]>2)edge.set(id+':'+k,which);
          }
          const point=A.pr(m.head);
          if(count(g,Math.round((left+point[0]-7)*d),Math.round((top+point[1]-90)*d),8,8)>=48)painted++;
          poses++;
        }
      }
      if(old!==JSON.stringify(SaveManager.state.ownedWeapons))throw Error('Preview changed inventory');
      if([...planeChecks.values()].some(mask=>mask!==3))throw Error('Missing hero turn');
      return {poses,painted,models:ids.length,levels:5,surfaces:surfaces.size,edge:[...edge.values()],samples};
    });
    console.log(JSON.stringify(info));
    assert.equal(info.poses,info.models*info.levels*8);
    assert.equal(info.poses,info.painted);
    assert.deepEqual(info.edge,[]);
    assert.deepEqual(faults,[]);
  }finally{await page.close();}
};
