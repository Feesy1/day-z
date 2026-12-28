'use strict';
// Run with node tools/gunplay_smoke.cjs. No GPU, account, audio or save writes.
const assert=require('node:assert/strict');
const path=require('node:path');
const events=[];
global.window={
  EnemySystem:{zombies:[]},
  EventBus:{emit:(type,data)=>events.push({type,data})},
  I18n:{t:k=>k,getLang:()=> 'ru'},
  SaveManager:{state:{ownedWeapons:{},ammo:{},reducedEffects:true},addXp(){}},
  PlayerSystem:{damagePlayer(dmg,eng){eng.player.hp-=dmg;}}
};
for (const name of ['data','systems/vfx','systems/roots','systems/props','systems/loose_armor','systems/combat','systems/weapons'])
  require(path.join(__dirname,'../js',name+'.js'));
const {WeaponSystem:gun,CombatSystem:combat,PropsSystem:props,VfxSystem:fx,EnemySystem:mob,
  SaveManager:save,GameData:db}=window;
let e,uid=0;
function start(id,dir) {
  events.length=0;
  save.state.ownedWeapons[id]=1;
  save.state.ammo[id]=1000;
  combat.reset();fx.reset();gun.reset();
  mob.zombies=[];props.barrels=[];props.streetHazards=[];props.nests=[];
  e=window.GameEngine={
    mode:'campaign',groundY:420,laneTop:420,laneBottom:420,hitstop:0,time:2,cameraX:0,
    viewWidth:1280,worldWidth:3200,addShake(){},dayConfig:{day:3},combo:0,kills:0,lootCash:0,
    player:{hp:120,maxHp:120,x:640,y:420,facing:dir,stats:{critChance:0,critMult:2,damageMult:1,cashMult:1},
      activeWeaponId:id,mags:{[id]:db.getWeaponStats(id).magSize},equipped:[id],fireCooldown:0}
  };
}
function spawn(d,hp=10000,extra={}){
  const z={uid:++uid,type:'walker',x:e.player.x+d*e.player.facing,y:e.groundY,
    height:160,width:90,facing:-e.player.facing,maxHp:hp,hp,armor:0,freezeTimer:0,...extra};
  mob.zombies.push(z);return z;
}
function fire(dt=0){
  e.time+=dt;
  e.player.fireCooldown=0;
  gun.updateSight(e);
  gun.fireActive(e);
}
const savedRng=Math.random;
Math.random=()=>.79;
try {
  for (const dir of [-1,1]) {
    start('pistol',dir);
    const first=spawn(230,102);
    const second=spawn(236,102);
    gun.updateSight(e);
    assert.equal(e.player._focusTarget,first);
    fire();
    assert.equal(e.kills,1);
    assert.equal(second.hp,102);
    assert.ok(e.cameraImpulse*dir>0);
    assert.ok(fx.impactDecals.some(m=>m.precise));
    fire(.4);
    assert.equal(second.hp,102-db.getWeaponStats('pistol').damage,'holding pistol keeps standard damage');
    fire(.58);
    assert.equal(e.kills,2);
    assert.equal(events.filter(x=>x.type==='combat:volley').length,2);
    start('pistol',dir);
    spawn(239);gun.updateSight(e);
    assert.equal(e.player._focusTarget,null);
    const plate=spawn(105,1000,{armor:70,hasShield:true});
    gun.updateSight(e);
    assert.equal(e.player._focusTarget,null);
    plate._dead=true;
    const behind=spawn(220);
    props.barrels.push({x:e.player.x+dir*152,y:420,hp:42,maxHp:42});
    fire();
    assert.equal(behind.hp,10000);
    assert.equal(props.barrels[0].hp,42-db.getWeaponStats('pistol').damage);
    start('ak47',dir);
    const front=spawn(180),back=spawn(285),last=spawn(362);
    fire();fire(.15);assert.equal(back.hp,10000);
    fire(.15);
    assert.ok(back.hp<10000 && back.hp>front.hp);
    assert.equal(last.hp,10000);
    assert.ok(fx.impactDecals.some(m=>m.through));
    assert.equal(e.player.mags.ak47,29);
    const hp=back.hp;
    fire(.15);fire(.15);fire(.65);
    assert.equal(back.hp,hp,'an interrupted burst is not consecutive');
    start('ak47',dir);
    spawn(163,10000,{hasShield:true,armor:5000,maxArmor:5000});
    const covered=spawn(219);
    fire();fire(.15);fire(.15);
    assert.equal(covered.hp,10000);
    start('ak47',dir);
    spawn(138);
    props.barrels.push({x:e.player.x+dir*222,y:420,hp:42,maxHp:42});
    fire();fire(.15);fire(.15);
    assert.equal(props.barrels[0]?.hp,42,'bonus must not detonate an unused trap');
    start('doublebarrel',dir);
    spawn(155);
    const next=spawn(232);
    const boss=spawn(268,9000,{isBoss:true});
    fire();
    assert.ok(next.vx*dir>0 && next.stagger>0);
    assert.equal(next.hp,10000);
    assert.equal(boss.vx||0,0);
    assert.equal(fx.impactDecals.length,1);
    assert.equal(e.player.mags.doublebarrel,1);
    start('doublebarrel',dir);
    spawn(120,5000,{hasShield:true,armor:5000,maxArmor:5000});
    const protectedRow=spawn(193);
    fire();
    assert.equal(protectedRow.vx||0,0);
    start('mp5',dir);
    const runner=spawn(172,10000,{type:'runner'});
    fire();fire(.09);fire(.09);fire(.09);
    assert.ok(runner.vx*dir>=183);

    for(const id of ['plasma','railgun']){
      start(id,dir);
      const screen=spawn(272,10000,{hasShield:true,armor:2400,maxArmor:2400});
      const sheltered=spawn(339);
      fire();
      const beam=fx.beams[0];
      assert.equal(beam.contacts.length,1);
      assert.equal(beam.contacts[0].shield,true);
      assert.equal(beam.x2,screen.x-dir*34);
      assert.equal(sheltered.hp,10000);
      start(id,dir);
      const bar={x:e.player.x+dir*235,y:420,hp:5000,maxHp:5000};
      props.barrels.push(bar);
      const rear=spawn(367);
      fire();
      assert.equal(rear.hp,10000);
      assert.ok(bar.hp<5000);
      assert.ok((fx.beams[0].x2-bar.x)*dir<=4);
      assert.equal(fx.beams[0].contacts.length,1);
    }
    start('tesla',dir);
    const coil=spawn(157);
    const nest={x:e.player.x+dir*268,y:420,hp:900,maxHp:900,weakUntil:0};
    props.nests.push(nest);
    const rail={x:e.player.x+dir*374,y:420,hp:1000,kind:'rail',halfW:52};
    props.streetHazards.push(rail);
    const lastLink=spawn(455);
    const unconnected=spawn(563);
    fire();
    const arc=i=>Math.round(db.getWeaponStats('tesla').damage*.88**i);
    assert.equal(10000-coil.hp,arc(0));
    assert.equal(900-nest.hp,arc(1));
    assert.equal(1000-rail.hp,arc(2));
    assert.equal(10000-lastLink.hp,arc(3));
    assert.equal(unconnected.hp,10000);
    assert.equal(fx.lightnings.at(-1).points.length,17);
    start('tesla',dir);
    const solo={...nest,hp:70};
    props.nests.push(solo);
    fire();
    assert.equal(e.nestsDestroyed,1);
    for(const id of ['tesla','railgun','pistol','sniper','crossbow','rpg','cryo','flamer','katana','grenadelauncher']){
      start(id,dir);
      let broken=0;
      const sac={x:e.player.x+dir*127,y:420,owner:{},hp:1};
      window.Duel={cocoon(eng,c){assert.equal(c,sac);broken++;}};
      combat.bioCocoons.push(sac);
      if(id==='katana')gun._applyMeleeContact(e,id,db.getWeaponStats(id),355,true);
      else fire();
      for(let t=0;t<100 && (combat.grenades.length || combat.bullets.length);t++){
        combat._updateBullets(1/60,e);
        combat._updateGrenades(1/60,e);
      }
      assert.equal(broken,1,id+' missed a cocoon');
      combat.damageCocoon(sac,990,e);
      assert.equal(broken,1,id+' broke the same cocoon twice');
      assert.equal(combat.bioCocoons.length,0);
    }
    // A road can run for three screens before district coordinate zero.
    // Moving the local origin must not change flight time or damage.
    for(const hz of [20,30,60,120])for(const id of ['rpg','crossbow','cryo','grenadelauncher']){
      const fireAt=x=>{
        start(id,dir);
        e.worldLeft=x-1280;e.worldWidth=x+1780;
        e.player.x=x;e.cameraX=x-640;
        const z=spawn(id==='cryo'?251:347);
        fire();
        const active=()=>combat.grenades[0]||combat.bullets[0];
        const b=active();
        assert(b,id+' did not create a projectile');
        const origin=b.x;
        let ticks=0;
        while(ticks<hz*2&&z.hp===10000){
          combat._updateBullets(1/hz,e);
          combat._updateGrenades(1/hz,e);
          ticks++;
          if(ticks===1){
            assert.equal(active(),b,id+' expired at the wrong wall');
            assert.ok(Math.abs((b.x-origin)-b.vx/hz)<.1,id+' crossed the old origin in one tick');
          }
        }
        assert.ok(z.hp<10000,id+' missed the target at '+x);
        return {ticks,damage:10000-z.hp};
      };
      const indoors=fireAt(1280);
      assert.deepEqual(fireAt(-2150),indoors);
      assert.deepEqual(fireAt(4821),indoors);
    }
    for(const mode of ['endless','training'])for(const id of ['sniper','railgun','grenadelauncher']){
      start(id,dir);
      e.mode=mode;e.dayConfig=null;
      e.player.x=dir*9000;
      e.cameraX=e.player.x-e.viewWidth/2;
      props.airstrikes=[];
      props._launchFreeAirstrike(e);
      const air=props.airstrikes[0];
      assert.ok(air.x<e.cameraX && air.endX>e.cameraX+e.viewWidth);
      const target=spawn(338);
      fire();
      if(id==='railgun')assert.ok((fx.beams[0].x2-e.player.x)*dir>450);
      else for(let t=0;t<65&&target.hp===10000;t++){
        combat._updateBullets(1/60,e);
        combat._updateGrenades(1/60,e);
        if(t===0 && id==='grenadelauncher')assert.equal(combat.grenades.length,1);
      }
      assert.ok(target.hp<10000,mode+' broke '+id+' past the original ground span');
    }
  }
  console.log('PASS deliberate shots, cover, sustained fire, shotgun pressure, energy chains, cocoons and extended arenas in both directions');
} finally {Math.random=savedRng;}
