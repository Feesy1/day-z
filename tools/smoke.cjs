/* Run from the repository with Playwright available. Test data stays in an isolated browser context. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.js':'text/javascript', '.css':'text/css', '.html':'text/html',
  '.ttf':'font/ttf', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp',
  '.json':'application/json', '.mp3':'audio/mpeg', '.wav':'audio/wav'
};

function serve(req, res) {
  const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const local = name === '/' ? 'index.html' : name.slice(1);
  const file = path.resolve(root,local);
  if (!/^(index\.html$|(?:js|css|assets)\/)/.test(local) || !file.startsWith(root+path.sep) ||
      !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader('content-type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}

async function check(browser, url, canvas) {
  const page = await browser.newPage({
    viewport:canvas ? {width:844,height:390} : {width:1280,height:720},
    locale:'ru-RU', hasTouch:canvas, isMobile:canvas
  });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.status()>=400) errors.push(r.url()); });
  page.on('console', msg => { if (msg.type()==='error') errors.push(msg.text()); });
  await page.goto(url + (canvas ? '?canvas=1' : ''));
  await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
  assert.equal(await page.isVisible('#btn-play-prologue'), false);
  await page.click('#btn-top-settings');
  const volume = page.locator('#settings-volume-master');
  assert.equal(await volume.inputValue(), '25');
  await volume.press('ArrowLeft');
  await page.locator('#settings-volume-weapons').press('Home');
  await page.locator('#settings-volume-music').press('Home');
  await page.click('#btn-close-controls');
  await page.reload();
  await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
  assert.deepEqual(await page.evaluate(() =>
    ['master','weapons','effects','music'].map(k => AudioEngine.getLevel(k))), [24,0,100,0]);
  assert.equal(await page.locator('#pause-volume-master').inputValue(), '24');
  await page.click('#btn-play-campaign');
  await page.waitForFunction(() => window.GameEngine?.shore?.phase === 'walk');
  assert.equal(await page.isVisible('#btn-use-dash'), false);
  await page.evaluate(() => GameUI.openPause());
  const pauseVolume = page.locator('#pause-volume-master');
  await pauseVolume.press('Home');
  assert.equal(await page.evaluate(() => AudioEngine.isMuted()), true);
  await pauseVolume.press('ArrowRight');
  await page.locator('#pause-volume-weapons').press('End');
  await page.locator('#pause-volume-music').press('End');
  assert.equal(await page.evaluate(() => AudioEngine.isMuted()), false);
  assert.equal(await volume.inputValue(), '1');
  await page.click('#btn-resume');
  if (canvas) assert.equal(await page.isVisible('#touch-fire-btn'), false);

  const firstDay = await page.evaluate(() => {
    const e = GameEngine;
    AudioEngine.setMuted(true);
    for (let i=0; i<300; i++) e.update(1/30);
    if (e.zombies.length || e.shore.phase !== 'walk') throw Error('Premature encounter');
    for (let i=0; i<1800 && !e.ended; i++) {
      e.keys.KeyD = e.shore.phase !== 'fight';
      e.keys.Space = !e.keys.KeyD;
      e.update(1/30);
    }
    return [e.kills,SaveManager.isPinCleared('d1_m0')];
  });
  assert.deepEqual(firstDay,[7,true]);
  await page.click('#btn-vic-next');
  const nextDay = await page.evaluate(() => {
    const e = GameEngine;
    for (let i=0; i<1200 && !e.ended; i++) {
      e.keys.KeyD = true;
      e.keys.Space = true;
      if (i===46) e.triggerDash();
      e.update(1/30);
    }
    return SaveManager.state.unlockedDay;
  });
  assert.equal(nextDay,2);
  await page.reload();
  await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
  assert.equal(await page.evaluate(()=>SaveManager.state.unlockedDay),2);

  await page.evaluate(async () => {
    if ('crawler' in GameData.ZOMBIES || 'spawnCrawlerFromZombie' in EnemySystem)
      throw Error('Retired enemy still available');
    for (let day=1;day<=30;day++) for (const m of GameData.getDayMissions(day)) {
      if (m.threat === 'crawler' || m.pool?.includes('crawler')) throw Error('Retired encounter');
    }
    const ids = ['walker','runner','scientist','leaper','bucket','exploder'];
    await Walker2D.prefetch(ids);
    for (const id of ids) {
      const test = { root:new THREE.Mesh() };
      const fake = {_worker:ZDPuppet._worker, _acquire:()=>test};
      const pose = opts => {
        if (!Walker2D.queue(fake,SpineWebGL,{x:20,y:90,hasArmor:true,zOrder:1,...opts},146,id))
          throw Error('Missing cel page '+id);
        const {geometry:g,material:m,position:p,scale:s} = test.root;
        if (!g?.userData.sourceRect || !m?.map?.image || !Number.isFinite(p.x+p.y) ||
            Math.abs(s.x)!==1 || s.y!==1 || g.attributes.position.count!==4)
          throw Error('Invalid pose '+id+' '+JSON.stringify(opts));
        return g.name;
      };
      const steps = new Set();
      for (let i=0;i<180;i++) {
        steps.add(pose({moving:true,walkDistance:i,flipX:i%2?1:-1}));
      }
      if (steps.size!==(id==='walker'?14:12)) throw Error('Gait '+id);
      if (pose({attackLunge:.42})!=='grab' || pose({attackLunge:.8})!=='wind' ||
          pose({flinch:1})!=='recoil' || pose({fall:1})!=='rest') throw Error('Action '+id);
      if (id==='bucket' && pose({hasArmor:false})!=='bidle') throw Error('Helmet intact after break');
      if (id==='leaper' && pose({jumpZ:45})!=='grab') throw Error('Leap pose');
      pose({fall:.5,headless:true});
      pose({moving:true,hasArmor:false,legCrippled:true,armLost:true});
    }
  });
  const result = await page.evaluate(() => {
    const e = GameEngine, save = SaveManager.state;
    const ctx = document.getElementById('game-canvas').getContext('2d');
    const fx = document.getElementById('fx-canvas').getContext('2d');
    const ids = new Set(), biomes = new Set(), types = new Set();
    AudioEngine.setMuted(true);
    for (let day=1; day<=GameData.DAYS.length; day++) {
      save.unlockedDay = day;
      for (const mission of GameData.getDayMissions(day)) {
        const id = mission.missionId;
        if (ids.has(id)) throw Error('Duplicate mission '+id);
        ids.add(id);
        biomes.add(mission.biome);
        types.add(mission.type);
        GameUI.launchMission({mode:'campaign',mission});
        if (mission.type==='reach' && Math.abs(e.evacX-315-mission.meters*72)>1) throw Error('Distance '+id);
        // Stopping or reversing inside the normal camera margins must not reframe a delivery.
        if (mission.type === 'bio_retrieval') {
          const start = e.cameraX;
          for (const dir of [1,0,-1,0]) {
            e.keys.KeyD = dir === 1;
            e.keys.KeyA = dir === -1;
            e.update(1/60);
            if (e.cameraX !== start) throw Error('Delivery camera drift '+id);
          }
        }
        if (e.relay) {
          const gems = save.gems;
          e.player.x = e.relay.x;
          e.player.hp -= 10;
          for (let i=0; i<80; i++) Transmissions.update(e,.05);
          if (save.gems!==gems+1 || e.player.hp<e.player.maxHp) throw Error('Radio '+id);
        }
        // Smoke test only. Keep the hero alive to exercise each scene for the same amount of time.
        for (let j=0; j<175; j++) {
          e.player.invuln = 1;
          e.keys.Space = j%140<90;
          e.keys.KeyD = j%120<27;
          if (j===80) e.triggerDash();
          e.update(1/30);
          if (!Number.isFinite(e.player.hp+e.player.x+e.groundY+e.cameraX) ||
              e.zombies.some(z=>!Number.isFinite(z.x+z.y+z.hp))) throw Error('Invalid state '+id);
        }
        GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
        e.setPaused(true);
        const t = e.elapsed;
        e.update(.02);
        if (e.elapsed!==t) throw Error('Pause '+id);
        e.setPaused(false);
        e.stopMission();
      }
    }
    // Regression checks for the frame where a hit becomes damage, the
    // defeat pose, a destroyed mission objective and empty supply purchases.
    const launch = (day, slot) => {
      GameUI.hideAllModals();
      GameUI.launchMission({mode:'campaign', mission:GameData.getDayMissions(day)[slot]});
      EnemySystem.reset();
      e.player.invuln = 0;
    };
    // Looking back while standing still must not make Victoria cross Alex.
    launch(4,2);
    const escort = PropsSystem.civilians[0];
    for (let i=0; i<40; i++) PropsSystem.update(1/60,e);
    const standingX = escort.x;
    for (let i=0; i<90; i++) {
      e.player.facing = i<45 ? -1 : 1;
      PropsSystem.update(1/60,e);
    }
    if (escort.x !== standingX) throw Error('Escort moved on turn');
    // Stop at the threshold. Only passing the gate can finish the rescue.
    for (let i=0; i<2000 && !escort.rescued; i++) {
      e.player.x = Math.min(e.evacX-55, e.player.x+4);
      PropsSystem.update(1/60,e);
      if (escort.trail.length>24) throw Error('Unbounded escort trail');
    }
    for (let i=0; i<30; i++) PropsSystem.update(1/60,e);
    if (escort.x<e.evacX || !escort.rescued || PropsSystem.rescuedCount!==1)
      throw Error('Gate did not register a single rescue');
    GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
    e.stopMission();
    launch(4,1);
    const p = e.player;
    EnemySystem.spawnZombieAt(p.x+58,'walker',1,e);
    const walker = EnemySystem.zombies.at(-1), before = p.hp;
    GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
    const worker = ZDPuppet._pools.worker?.find(r => r.root.visible);
    if (!worker?.root.geometry.userData.sourceRect ||
        worker.root.geometry.attributes.position.count !== 4)
      throw Error('Walker art unavailable');
    // Inspect the same pool record the game uses. The walk must stay on the
    // ground in either direction and must never fall back to the old limbs.
    const film = new Set(), art = ZDPuppet._worker;
    for (let i=0; i<106; i++) {
      const o = {x:walker.x, y:walker.y, moving:true, walkDistance:i*1.28, flipX:i%2 ? -1 : 1};
      const root = worker.root;
      const probe = { _worker:art, _acquire:() => worker };
      Walker2D.queue(probe,SpineWebGL,o,146);
      film.add(root.geometry.name);
      if (root.scale.x !== o.flipX || root.position.y !== SpineWebGL.viewH-walker.y ||
          root.geometry.attributes.position.count !== 4)
        throw Error('Walker foot pivot or facing');
    }
    if (film.size!==14 || !film.has('walk13')) throw Error('Walker gait incomplete');
    for (const [options,frame] of [
      [{attackLunge:.8},'wind'], [{attackLunge:.42},'grab'], [{attackLunge:.08},'down'],
      [{armLost:true},'arm2'], [{legCrippled:true},'limp1'],
      [{fall:1,headless:true},'restNeck'], [{fall:1},'rest']
    ]) {
      Walker2D.queue({_worker:art,_acquire:()=>worker},SpineWebGL,{x:0,y:0,...options},146);
      if (worker.root.geometry.name!==frame) throw Error('Missing walker pose '+frame);
    }
    walker.attackTimer = 0;
    EnemySystem._updateZombies(1/60,e);
    if (!walker.guardStrikePending || p.hp!==before) throw Error('Early contact');
    p.x -= 180;
    for (let i=0; i<16; i++) EnemySystem._updateZombies(1/60,e);
    if (walker.guardStrikePending || p.hp!==before) throw Error('Dodged swing');
    PlayerSystem.damagePlayer(p.hp+10,e);
    const elapsed = e.elapsed;
    for (let i=0; i<13; i++) e.update(.05);
    if (!e.ended || p.downPose!==1 || elapsed!==e.elapsed || !e.revivePlayer() || p.downPose) throw Error('Revive');
    e.stopMission();
    launch(5,1);
    PropsSystem.damageGenerator(99999,e);
    if (!e.ended || !e.failedObjective() || GameUI.lastResult.canRevive || e.revivePlayer()) throw Error('Lost objective');
    e.stopMission();
    save.ownedWeapons = {pistol:1};
    save.coins = 4000;
    if (SaveManager.buySupply('ammoPack').ok || save.coins!==4000) throw Error('Empty supply pack');
    return {
      renderer:SpineWebGL.renderer.isCanvasStage ? 'Canvas' : 'WebGL',
      missions:ids.size, biomes:biomes.size, types:types.size, signals:save.signals
    };
  });
  console.log(result);
  assert.equal(result.missions,63);
  assert.equal(result.signals,9);
  if (canvas) assert.equal(result.renderer,'Canvas');
  await page.evaluate(verifyEndlessCombat);
  await page.evaluate(verifyWeaponUpgrades);
  await page.evaluate(verifyCombatFeedback);
  assert.deepEqual(errors,[]);
  await page.close();
}

// Executed inside each isolated browser, including the Canvas fallback.
function verifyEndlessCombat() {
  const e = GameEngine, cs = CombatSystem, es = EnemySystem, ps = PropsSystem;
  const launch = () => {
    GameUI.hideAllModals();
    GameUI.launchMission({ mode:'endless' });
    es.reset();
  };
  launch();
  const p = e.player, startX = p.x;
  es.spawnZombieAt(p.x+230,'screamer',1,e);
  const singer = es.zombies.at(-1);
  es.spawnZombieAt(singer.x+350,'walker',1,e);
  const ally = es.zombies.at(-1);
  singer._pullCd = 0;
  es._updateZombies(.001,e);
  if (p.screamerPullTimer>0 || !(ally.sonicBoost>0)) throw Error('Pull range or ally aura');
  singer.x = p.x+229.5;
  es._updateZombies(.001,e);
  if (p.screamerPullTimer!==1.5 || singer._pullCd!==7.5) throw Error('Pull boundary');
  p.screamerPullTimer = 0;
  p.screamerPullSource = null;
  es.reset();

  // Lock the road, move away, then pass under the projectile in flight.
  es.spawnMiniBoss(1,e,false,4);
  const elite = es.zombies.at(-1);
  elite.x = p.x+330;
  elite.eliteCd = elite.attackAnim = 0;
  es._updateEliteAI(elite,.01,-1,330,1,e);
  if (elite.eliteState!=='aim' || elite.mortarTargetX!==startX) throw Error('Mortar aim');
  const ctx = document.getElementById('game-canvas').getContext('2d');
  const fx = document.getElementById('fx-canvas').getContext('2d');
  const draw = () => GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
  draw();
  p.x += 139;
  es._updateEliteAI(elite,cs.mortarAimTime,-1,191,1,e);
  const shell = cs.enemyProjectiles.find(q=>q.isIncendiaryMortar);
  if (!shell || shell.targetX!==startX) throw Error('Mortar followed the player');
  es.reset();
  const realDamage = PlayerSystem.damagePlayer, hits = [];
  PlayerSystem.damagePlayer = n => hits.push(n);
  try {
    cs._updateEnemyProjectiles(shell.flightTime/2,e);
    if (!cs.enemyProjectiles.includes(shell) || hits.length) throw Error('Early impact');
    draw();
    cs._updateEnemyProjectiles(.6,e);
    if (hits.length || ps.fires.at(-1)?.x!==startX) throw Error('Outside the warning');
    for (const [offset,expected] of [[0,31],[106.25,4],[-106.25,4],[106.26,0],[-106.26,0]]) {
      p.x = startX+offset;
      hits.length = 0;
      cs.launchMortar(startX+330,p.y-122,startX,p.y,.68,31,12,true);
      cs._updateEnemyProjectiles(.7,e);
      if (hits.length!==(expected?1:0) || (hits[0]||0)!==expected) throw Error('Blast at '+offset);
    }
  } finally { PlayerSystem.damagePlayer = realDamage; }

  p.x = startX;
  p.hp = p.maxHp/2;
  cs.pickups.push({x:p.x,y:p.y,type:'medkit',life:2},{x:p.x+900,y:p.y,type:'medkit',life:.001});
  cs._updatePickups(.01,e);
  const crate = {x:p.x,y:p.y,isTacticalSupply:true};
  ps.crates.push(crate);
  ps.openCrate(crate,e);
  ps.openCrate(crate,e);
  ps.spawnBuffDrop(p.x,p.y,'power');
  ps.spawnBuffDrop(p.x,p.y,'heal');
  ps.update(.01,e);
  cs._collectPickup({type:'coin',value:42,x:p.x,y:p.y},e);
  GameUI.updateHud(true);
  const el = id => document.getElementById(id);
  const values = ['run-cash','run-kits','run-crates','run-boosts'].map(k=>el(k).textContent);
  if (values.join()!=='42,2,1,1' || !el('hud-run-loot').offsetWidth) throw Error('Run items '+values);
  p.hp = 0;
  e.endMission(false);
  if (GameUI.lastResult.runLoot?.medkits!==2 || el('def-run-loot').classList.contains('hidden'))
    throw Error('Run result');
  if (!e.revivePlayer() || e.runLoot.crates!==1 || e.lootCash!==42) throw Error('Revive cleared run');
  e.stopMission();
  launch();
  if (e.lootCash || Object.values(e.runLoot).some(Boolean)) throw Error('New run kept loot');
  e.stopMission();
  GameUI.launchMission({ mode:'campaign',mission:GameData.getDayMissions(3)[0] });
  GameUI.updateHud(true);
  if (e.runLoot || el('hud-run-loot').offsetWidth || !el('hud-day-label').offsetWidth)
    throw Error('Run HUD leaked into campaign');
  e.stopMission();
}

// The same shot should drive audio, impact, pose and landing, including
// on the low-effects preset. One volley can still damage several targets.
function verifyCombatFeedback() {
  const e=GameEngine, cs=CombatSystem, es=EnemySystem, v=VfxSystem, a=AudioEngine;
  GameUI.hideAllModals();
  GameUI.launchMission({mode:'endless'});
  es.reset();
  e.firstRun=false;
  const spawn=type=>{
    es.spawnZombieAt(e.player.x+295,type,1,e);
    const z=es.zombies.at(-1);
    z.facing=-1;
    return z;
  };
  const cues=[];
  const old=[a._playBuf,a._canPlay,a.ctx,a._lastPlayed,a._clusterStart,a._clusterSize,a._akTake];
  const off=EventBus.on('combat:land',c=>cues.push('land'));
  try {
    a._canPlay=()=>true;
    a._playBuf=(name)=>cues.push(name);
    a._lastPlayed={};
    if (!a.ctx) a.ctx={currentTime:20};
    const z=spawn('walker');
    z.hp=z.maxHp=10000;
    e.player.stats.critChance=0;
    for(let i=0;i<6;i++) cs.damageZombie(z,4,0,1,false,{id:'spas12',pellets:6,_hitY:z.y-66},e);
    if(v.impactDecals.length!==1 || z.hp>9980 || z.hitDir!==1) throw Error('Pellet contact count');
    const before=cues.length;
    const helmet=spawn('bucket');
    cs.damageZombie(helmet,8,2,1,false,{id:'pistol',_hitY:helmet.y-56},e);
    const point=v.impactDecals.at(-1);
    if(!point.isPot || Math.abs(point.y-helmet.y+ZDPuppet.visualHeight(helmet)*.87)>.01 ||
      cues.slice(before).join()!=='pot_clang') throw Error('Helmet double hit or wrong position '+cues);
    const shield=spawn('riot');
    shield.armor=8;
    shield.shieldBashRush=.2;
    cs.damageZombie(shield,61,60,1,false,{id:'ak47'},e);
    if(!shield.shieldLost || shield.shieldBashRush || cues.at(-1)!=='armor_break') throw Error('Shield cue');
    e.combo=4; e.blackoutTimer=4; e.lootCash=0;
    const money=()=>v.texts.filter(t=>t.kind==='comboCash').length;
    a._lastPlayed={};cues.length=0;
    cs.damageZombie(z,66666,60,1,false,{id:'ak47'},e);
    if(e.combo!==6 || e.furyTimer!==5.5 || !money() || e.lootCash<35) throw Error('4 to 6 missed bonus');
    if(cues.some(k=>k.startsWith('hit_flesh')) || !cues.some(k=>k.startsWith('zombie_kill'))) throw Error('Double hit '+cues);
    const c=v.corpses.at(-1);
    if(c){
      v.update(c.fallTime*.72,e.laneBottom);
      if(c.landed) throw Error('Early landing');
      v.update(c.fallTime*.13,e.laneBottom);
      v.update(c.fallTime*.26,e.laneBottom);
      if (!c.landed || cues.filter(k=>k==='land').length!==1) throw Error('Landing timing');
    }
    const last=spawn('walker');
    e.combo=44;e.furyTimer=0;
    const base=e.lootCash;
    cs.killZombie(last,1,e,true,{id:'ak47'});
    if (e.combo!==46 || e.furyTimer!==5.5 || e.lootCash<base+200) throw Error('44 to 46 missed bonus');
    e.combo=5;e.furyTimer=0;
    cs.killZombie(spawn('walker'),1,e,true,{id:'ak47'});
    if (e.furyTimer!==0) throw Error('Double paid crossed threshold');
  } finally {
    off();
    [a._playBuf,a._canPlay,a.ctx,a._lastPlayed,a._clusterStart,a._clusterSize,a._akTake]=old;
    e.stopMission();
  }
}

// The armory must preview the next level even on a cold start, when the
// in-hand sprites may not have loaded yet. Never modify the save to preview.
async function verifyWeaponUpgrades() {
  const ui=GameUI, save=SaveManager.state, test=document.createElement('div');
  ui.hideAllModals();
  const wallet=save.coins;
  const before=JSON.stringify(save.ownedWeapons);
  test.hidden=true;
  document.body.appendChild(test);
  for (const w of GameData.WEAPONS) {
    for (let lv=1;lv<=5;lv++) test.insertAdjacentHTML('beforeend',ui._weaponArt(w.id,lv,true));
  }
  async function ready(node) {
    const images=[...node.querySelectorAll('img')];
    await Promise.all(images.map(img=>img.decode()));
    if (node.querySelector('[data-weapon-kit],canvas') || images.some(img=>!img.naturalWidth))
      throw Error('A full weapon sprite failed to render');
    return images.map(img=>img.src);
  }
  const icons=await ready(test);
  if (icons.length!==GameData.WEAPONS.length*5) throw Error('Wrong weapon preview count');
  let i=0;
  for (const w of GameData.WEAPONS) {
    const row=icons.slice(i,i+5); i+=5;
    const levels=WeaponsArt.getModLabels(w.id,'ru');
    if (levels.length && (levels.length!==4 || new Set(row).size!==5))
      throw Error('Incomplete evolution set for '+w.id);
    if (w.id==='ak47' && !row[0].includes('/weapons_hd/ak47.png')) throw Error('Truncated AK');
    if (row.some(src=>src.startsWith('data:'))) throw Error('Composited icon for '+w.id);
  }
  test.remove();
  for (const id of ['pistol','ak47']) {
    ui.openUpgradeModal(id);
    const dialog=await ready(document.querySelector('.zd-upg-compare'));
    const lv=save.ownedWeapons[id]||1;
    const a=GameData.getWeaponStats(id,lv), b=GameData.getWeaponStats(id,lv+1);
    if (dialog.length!==2 || !document.querySelector('#upg-modal-bars').textContent.includes(a.damage+'→'+b.damage))
      throw Error('Incorrect upgrade comparison: '+id);
    ui.hideAllModals();
  }
  if (before!==JSON.stringify(save.ownedWeapons) || save.coins!==wallet) throw Error('Paid for a preview');
  ui.hideAllModals();
}

async function main() {
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined, args:['--enable-unsafe-swiftshader']});
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    for (const canvas of [false,true]) await check(browser,url,canvas);
  } finally {
    await browser?.close();
    server.close();
  }
}
main().catch(err=>{ console.error(err); process.exitCode = 1; });
