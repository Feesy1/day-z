/* Run from the repository with Playwright available. Test data stays in an isolated browser context. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.js':'text/javascript', '.css':'text/css', '.html':'text/html',
  '.ttf':'font/ttf', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml',
  '.json':'application/json', '.mp3':'audio/mpeg', '.wav':'audio/wav',
  '.webmanifest':'application/manifest+json'
};

function serve(req, res) {
  const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const local = name === '/' ? 'index.html' : name.slice(1);
  const file = path.resolve(root,local);
  if (!/^(index\.html$|(?:js|css|assets)\/|manifest\.webmanifest$|day-z-worker\.js$|offline-pack\.json$|store\/yandex_icon_512x512\.png$)/.test(local) || !file.startsWith(root+path.sep) ||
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
  if (canvas) await page.tap('#modal-controls [data-page="audio"]');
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
  await page.evaluate(async () => {
    const hero = SaveManager.getSelectedSurvivor();
    const hud = document.getElementById('hud-avatar');
    await hud.decode();
    if (GameData.SURVIVORS.length !== 1 || hero.id !== 'alex' ||
        hud.getAttribute('src') !== hero.portraitPath || document.querySelector('[data-tab="survivors"]'))
      throw Error('Expected only Alex and his HUD portrait');
  });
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

  // Idle time must neither start combat nor clear the pier. After walking
  // into the first encounter, doing nothing must lead to a real defeat.
  const idle = await page.evaluate(() => {
    const e = GameEngine;
    AudioEngine.setMuted(true);
    for (let i=0; i<1800; i++) e.update(1/30);
    if (e.ended || e.zombies.length || e.shore.phase !== 'walk' || e.player.x !== e.shore.start)
      throw Error('The pier advanced without input');
    for (let i=0; i<2700 && !e.journey.wait; i++) {
      e.keys.KeyD = e.shore.phase === 'walk';
      e.update(1/30);
    }
    // Death returns to a safe post without a defeat modal or another tap.
    if(!e.journey.wait || !e.journey.returning || e.ended || GameUI.currentScreen!=='game')throw Error('Checkpoint recovery');
    for(let i=0;i<800;i++)e.update(1/30);
    return [e.journey.attempt,e.kills,e.shore.shots,SaveManager.isPinCleared('d1_m0'),SaveManager.state.unlockedDay];
  });
  assert.deepEqual(idle,[1,0,0,false,1]);
  const tip = page.locator('#hud-onboard-bar');
  assert(await tip.isVisible());
  assert.doesNotMatch(await tip.innerText(), /бочк|drum|barrel/i);
  assert(!await page.isVisible('#modal-defeat'));
  await page.waitForFunction(() => GameEngine.shore?.phase === 'walk' && !GameEngine.ended);

  const firstDay = await page.evaluate(() => {
    const e = GameEngine, s = e.shore, p = e.player, save = SaveManager.state;
    if (p.hp !== p.maxHp || p.x !== s.start || e.kills || s.shots || s.drum || e.zombies.length)
      throw Error('Pier retry retained state from the failed run');
    const inventory = () => JSON.stringify([save.ownedWeapons,save.equipped,save.lastWeaponId,save.ammo]);
    const before = inventory(), shells = [];
    let rearShot = false;
    const off = EventBus.on('weapon:fired', ({weaponId}) => {
      if (weaponId === 'doublebarrel') shells.push(s.beat);
      if (s.beat === 'crossfire' && p.facing === -1) rearShot = true;
    });
    for (let i=0; i<1800 && !e.ended && !e.atExit; i++) {
      const z = e.zombies[0], dx = z ? Math.abs(z.x-p.x) : Infinity;
      const drum = s.beat === 'drum' && !s.drum.exploded;
      const shotgun = p.activeWeaponId === 'doublebarrel';
      e.keys.KeyA = !!z?.rear && p.facing !== -1;
      e.keys.KeyD = !z?.rear && (drum ? p.x < s.drum.x-303 : dx > (shotgun ? 340 : 262));
      e.keys.Space = s.phase === 'fight' && (drum ? s.ready :
        dx < (shotgun ? 172 : 196) && e.time-s.lastShot > .61);
      e.update(1/30);
    }
    off();
    return {
      kills:e.journey.lastField?.kills, cleared:SaveManager.isPinCleared('d1_m0'), rank:e.journey.lastField?.rank,
      rearShot, barrel:s.barrelKills, shells, reply:s.reply,
      weapon:p.activeWeaponId, inventoryKept:inventory() === before, day:save.unlockedDay
    };
  });
  assert.deepEqual(firstDay,{
    kills:16, cleared:true, rank:'S', rearShot:true, barrel:4,
    shells:['firstSalvo','lastStand'], reply:true, weapon:'pistol', inventoryKept:true, day:1
  });
  assert(!await page.isVisible('#modal-victory'));
  const nextDay = await page.evaluate(() => {
    const e = GameEngine;
    const held=e.keys;
    e.keys.KeyD=e.keys.Space=true;
    let road=false,field=false;
    for (let i=0; i<1600 && !e.ended && e.dayConfig.day===1; i++) {
      if(e.keys!==held||!e.keys.KeyD||!e.keys.Space||GameUI.currentScreen!=='game')throw Error('Interrupted walk');
      if(!e.shore&&e.onRoad)road=true;
      if(!e.shore&&!e.travelling)field=true;
      if(i===186)e.triggerDash();
      e.update(1/30);
    }
    if(!road||!field||!e.onRoad||e.dayConfig.missionId!=='d2_m0')throw Error('Missed exit');
    if(SaveManager.state.journey.id!=='d2_m0')throw Error('Stale checkpoint');
    return SaveManager.state.unlockedDay;
  });
  assert.equal(nextDay,2);
  await page.reload();
  await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
  assert.equal(await page.evaluate(()=>SaveManager.state.unlockedDay),2);

  await page.evaluate(async canvas => {
    // Match the horizontal span of a desktop on a normal landscape phone.
    // Zoom does not depend on device density or adaptive resolution.
    const expected=640*16/9;
    if (canvas) {
      for (const [w,h] of [[844,390],[932,430],[1280,591],[1920,1080]]) {
        const v=computeWorldViewport(w,h);
        if (Math.abs(v.w-expected)>.01 || Math.abs(v.h*v.zoom-h)>.01)
          throw Error('Mobile framing '+w+'x'+h);
      }
      if(computeWorldViewport(844,315).h<511.99) throw Error('Phone toolbar clearance');
    }
    const [art]=await Walker2D.prefetch(['firefighter']);
    if(!art)throw Error('Missing firefighter');
    const rig=art.rig;
    const draw=o=>InkMotion.sample(rig,o,1);
    const step=draw({moving:true,walkDistance:.41*rig.stride});
    const bash=draw({strike:{elapsed:.646,start:step}});
    // A bend should only move vertices. Removing a shoe and returning to
    // the stride must also restore each cloth strip's original UV slot.
    let slot;
    const pool={_acquire:(name,make)=>slot||(slot=make())};
    function checkCloth(opts) {
      Walker2D.queue(pool,SpineWebGL,{x:10,y:15,zOrder:1,...opts},146,'firefighter');
      const geo=slot.root.geometry, uv=geo.attributes.uv;
      let index=0;
      for(const node of geo.userData.paint) {
        const cloth=node[4];
        if(!cloth) { index+=4; continue; }
        for(let j=0;j<cloth.length-2;j+=2)for(let k=0;k<4;k++,index++) {
          const point=cloth[j+k];
          if(Math.abs(uv.getX(index)-point[2]/rig.page.width)>1e-6 ||
             Math.abs(uv.getY(index)-(1-point[3]/rig.page.height))>1e-6)
            throw Error('Incorrect firefighter cloth UV');
        }
      }
      if(index*1.5!==geo.drawRange.count)throw Error('Incorrect cloth draw range');
      return uv.version;
    }
    const version=checkCloth({moving:true,walkDistance:.41*rig.stride});
    if(checkCloth({moving:true,walkDistance:.77*rig.stride})!==version)
      throw Error('Redundant firefighter texture update');
    checkCloth({strike:{elapsed:.646,start:step}});
    checkCloth({previous:bash,fall:.83,fallDir:1,flipX:-1,legCrippled:true});
    checkCloth({moving:true,walkDistance:.41*rig.stride});
    slot.root.geometry.dispose();
    for(const previous of [step,bash])for(const flipX of [-1,1])for(const side of [-1,1]){
      const death=(fall,opts={})=>draw({previous,fall,fallDir:side*flipX,flipX,...opts});
      if(JSON.stringify(death(0))!==JSON.stringify(previous))throw Error('Firefighter pose popped on kill');
      const final=death(1), torso=final.find(n=>n[0]==='coat');
      if(!torso || torso[3]*side<1.17 || !final.some(q=>q[0]==='tool'))throw Error('Firefighter still standing');
      if(JSON.stringify(final)!==JSON.stringify(death(1)))throw Error('Unstable landing');
      const lost=death(.83,{armLost:true,legCrippled:true,headless:true});
      if(!lost.some(q=>q[0]==='jacket') || lost.some(q=>['coat','axe','tool','hand','shoe1'].includes(q[0])))
        throw Error('Duplicate firefighter part');
      for(let i=1;i<=30;i++) {
        const pose=death(i/30);
        let count=0;
        for(const [id,x,y,a,cloth] of pose){
          if(!Number.isFinite(x+y+a))throw Error('Invalid firefighter transform');
          if(cloth) {
            if(!cloth.every(v=>v.every(Number.isFinite)))throw Error('Invalid knee');
            count+=cloth.length/2-1;
          }else{
            if (y+InkBinding.support(rig.pieces[id].edge,a)>.16) throw Error('Buried '+id);
            count++;
          }
        }
        if(count>rig.capacity) throw Error('Firefighter geometry overflow');
      }
    }
  },canvas);

  await page.evaluate(require('./canine_smoke.cjs'));

  await page.evaluate(async () => {
    if ('crawler' in GameData.ZOMBIES || 'spawnCrawlerFromZombie' in EnemySystem)
      throw Error('Retired enemy still available');
    for (let day=1;day<=30;day++) for (const m of GameData.getDayMissions(day)) {
      if (m.threat === 'crawler' || m.pool?.includes('crawler')) throw Error('Retired encounter');
    }
    const ids = ['walker','runner','scientist','leaper','bucket','exploder'];
    await Walker2D.prefetch(ids);
    for (const id of ids) {
      let test;
      const fake = {_worker:ZDPuppet._worker, _acquire:(name,make)=>test||(test=make())};
      const pose = opts => {
        if (!Walker2D.queue(fake,SpineWebGL,{x:20,y:90,hasArmor:true,zOrder:1,...opts},146,id))
          throw Error('Missing page '+id);
        const {geometry:g,material:m,position:p,scale:s} = test.root;
        const {paint,pieces}=g.userData;
        if(!paint?.length || paint.length*6!==g.drawRange.count || !m?.map?.image ||
          !Number.isFinite(p.x+p.y) || s.x!==(opts.flipX||1) || s.y!==1)
          throw Error('Invalid pose '+id);
        // Every drawing must keep its exact width, height and UV assignment,
        // including during hits and at the loop boundary.
        for(const [i,[name,x,y,a]] of paint.entries()){
          const n=i*4, pos=g.attributes.position, b=pieces[name];
          const span=k=>Math.hypot(pos.getX(n+k)-pos.getX(n),pos.getY(n+k)-pos.getY(n));
          if(!Number.isFinite(x+y+a+span(1)+span(2))||
            Math.abs(span(1)-(b.x1-b.x0))>.0001||Math.abs(span(2)-(b.y1-b.y0))>.0001||
            Math.abs(g.attributes.uv.getX(n)-b.uv[0])>1e-6||Math.abs(g.attributes.uv.getY(n)-b.uv[1])>1e-6)
            throw Error('Paint drift '+id+' '+name);
        }
        return paint;
      };
      const length={walker:135.68,runner:146,scientist:122,leaper:154,bucket:115,exploder:139}[id];
      const signature=nodes=>nodes.map(q=>q.slice(1).map(v=>v.toFixed(5)).join('/')).join('|');
      const phases=new Set(),eyeHeights=[];
      const originalBob={walker:1.75,runner:2.35,leaper:2.1,scientist:1.7,bucket:1.45,exploder:1.35};
      const names=pose({}).map(q=>q[0]).join();
      let previous;
      for(let i=0;i<240;i++){
        const d=length*i/240;
        const p=pose({moving:true,walkDistance:d,flipX:i%2?1:-1});
        if (names!==p.map(q=>q[0]).join())throw Error('Pose swap '+id);
        phases.add(signature(p));
        eyeHeights.push(p.find(q=>q[0]==='head')[2]);
        if(previous)for(const [k,q] of p.entries()){
          if(Math.abs(q[3]-previous[k][3])>.19)throw Error('Joint discontinuity '+id+' '+q[0]);
        }
        for(const [j,l] of p.legs.entries()){
          const a=l.ankle,b=previous?.legs[j].ankle;
          if(b?.planted&&a.planted&&b.r===0&&a.r===0&&Math.abs(a.x-b.x-length/240)>1e-5)
            throw Error('Sliding sole '+id);
        }
        previous=p;
      }
      const bob=(Math.max(...eyeHeights)-Math.min(...eyeHeights))*.5;
      if(Math.abs(bob-originalBob[id])>.035)throw Error('Excessive head movement '+id);
      if(phases.size!==240||signature(pose({moving:true,walkDistance:0}))!==signature(pose({moving:true,walkDistance:length})))
        throw Error('Broken cycle '+id);
      for(const path of [t=>({attackLunge:1-t}),t=>({flinch:t}),t=>({fall:t}),t=>({fall:t,fallDir:-1})]){
        const poses=new Set();
        for(let i=0;i<60;i++)poses.add(signature(pose(path(i/60))));
        if(poses.size!==60)throw Error('Repeated action frames '+id);
      }
      const actor={};
      const before=pose({moving:true,walkDistance:41.5,actor});
      const death=pose({fall:0,previous:actor._paintedPose});
      if(signature(before)!==signature(death))throw Error('Death transition '+id);
      for(const dir of [1,-1]){
        const rest=pose({fall:1,fallDir:dir,previous:before});
        for(const [name,x,y,a] of rest){
          const h=y+InkBinding.support(test.root.geometry.userData.pieces[name].edge,a);
          if(h>.001||((name==='head'||name.startsWith('shoe'))&&h<-.8))throw Error('Rest contact '+id+' '+name);
        }
      }
      if(id==='bucket'&&!pose({hasArmor:false}).some(q=>q[0]==='bare'))throw Error('Helmet intact after break');
      if(id==='leaper'&&signature(pose({jumpZ:62}))===signature(pose({})))throw Error('Leap pose');
      if(pose({fall:.5,headless:true}).some(q=>q[0]==='head'))throw Error('Duplicated head');
      const wounded=pose({moving:true,legCrippled:true,armLost:true});
      if(wounded.filter(q=>['shoe1','shin1','sleeve1'].includes(q[0])).length!==(id==='walker'?0:3))
        throw Error('Wound state '+id);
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
    for (const [day,slot,type,target] of [[4,2,'defend',35],[16,1,'purge_nests',4],[25,1,'hunt_elites',3]]) {
      launch(day,slot);
      if (e.dayConfig.type !== type || e.dayConfig.target !== target || e.dayConfig.missionId !== 'd'+day+'_m'+slot)
        throw Error('Wrong solo mission for day '+day);
      if (type === 'defend' && !PropsSystem.generator) throw Error('Missing generator');
      GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
      e.stopMission();
    }
    launch(4,1);
    const p = e.player;
    EnemySystem.spawnZombieAt(p.x+58,'walker',1,e);
    const walker = EnemySystem.zombies.at(-1), before = p.hp;
    GameRenderer.renderWorld(ctx,e.viewWidth,e.viewHeight,e,fx);
    const worker = ZDPuppet._pools.worker?.find(r => r.root.visible);
    const body = worker?.root.geometry;
    if (!body?.userData.fitted || !body.userData.paint?.length || !walker._paintedPose?.cast)
      throw Error('Walker skin unavailable');
    const checkSkin = geo => {
      let spans=0, limbs=0;
      for (const node of geo.userData.paint) {
        const m=node.mesh;
        if (!m) { spans+=node.bend?4:1; continue; }
        limbs++;
        if (m.first>=m.bind.hinge || m.last<=m.bind.hinge ||
            !m.points.every(Number.isFinite) || !m.bands.every(Number.isFinite))
          throw Error('Broken skin at '+node[0]);
        // A painted limb has one outline and a subdivided texture.
        // Solid-colour limbs still use six separate strips.
        const material=m.bind.material;
        if (material && (!Number.isInteger(material.cuts) || material.cuts<1 ||
            !material.uv.every(Number.isFinite))) throw Error('Broken skin UVs at '+node[0]);
        spans+=(m.last-m.first)*(material?1+material.cuts:6);
        for (const mark of m.marks) spans+=mark.xy.length/4-1;
      }
      if (limbs!==4) throw Error('Walker lost a limb');
      if (!SpineWebGL.renderer.isCanvasStage &&
          (geo.drawRange.count!==spans*6 || geo.drawRange.count>geo.index.count))
        throw Error('Wrong walker triangle range '+geo.drawRange.count+' vs '+spans*6);
    };
    checkSkin(body);
    const actor = ZDPuppet._pools.zdp_hero_ref_alex?.find(r => r.root.visible);
    if (!actor?.pose || actor.root.material.map !== actor.active.texture ||
        Math.abs(actor.root.scale.y * 857 - 142) > .01) throw Error('Incorrect Alex height or texture');
    // Keep the planted tread at a fixed world point even on a reversed
    // cycle. The two gun grips must follow the actual forearms.
    for (const sign of [-1, 1]) {
      for (const [mode, q] of [['walk', 0], ['run', 1]]) {
        const gait = AlexMotion.gait[mode];
        const anchor = [null, null];
        for (let i=0; i<=80; i++) {
          const cycle = sign*i/80;
          const o = {moveBlend:1, animDir:sign, player:{_alexMotion:{cycle,pace:q,dash:0}}};
          const pose = AlexMotion.posture(o);
          AlexMotion.equip(pose,o,'uzi',1,GameData.getWeaponStats('uzi',5));
          if (!pose.dual || !Number.isFinite(pose.muzzle[0]+pose.muzzle[1])) throw Error('Dual Uzi');
          for (const [j,leg] of pose.legs.entries()) {
            const foot = leg.sole;
            if (leg.ratio > 1 || foot.h < -1) throw Error('Alex leg '+mode);
            if (!foot.ground) { anchor[j]=null; continue; }
            const x = cycle*gait.dist + foot.point[0] - foot.roll;
            anchor[j] ??= x;
            if (Math.abs(x-anchor[j]) > .01) throw Error('Alex foot slip '+mode);
          }
          for (const arm of pose.arms) {
            const E=AlexMotion.pr(arm.elbow), W=AlexMotion.pr(arm.wrist);
            const neutral=Math.atan2(W[1]-E[1],W[0]-E[0]) + (arm.near ? .085 : .091);
            if (Math.abs(arm.pitch-neutral) > .0001) throw Error('Alex wrist '+mode);
          }
        }
      }
    }
    const testOptions = {moveBlend:1, time:2, player:{shotIdleTimer:1,shotKickAnim:.72}};
    for (const w of GameData.WEAPONS) {
      for (const level of [1,5]) {
        const pose = AlexMotion.posture(testOptions);
        const stats = GameData.getWeaponStats(w.id,level);
        AlexMotion.equip(pose,testOptions,w.id,2,stats);
        if (!Number.isFinite(pose.muzzle[0]+pose.muzzle[1]) || pose.dual!==!!stats.dualWield)
          throw Error('Alex weapon '+w.id+' '+level);
      }
    }
    const shot = ZDPuppet.shotSocket(e), rendered = SpineWebGL.lastHeroMuzzle;
    if (Math.hypot(shot.worldX-rendered.worldX,shot.worldY-rendered.worldY)>.01)
      throw Error('Muzzle not registered to hero');

    // Inspect the live draw path in both directions. Use a separate actor
    // so the test cannot change the enemy's next combat sample.
    const subject={uniform:walker.uniform}, strideFrames=new Set();
    const stage={_acquire:()=>worker};
    for (let i=0; i<106; i++) {
      const flipX=i%2?-1:1;
      const o={actor:subject,x:walker.x,y:walker.y,flipX,time:1+i/60,
        moving:true,walkDistance:i*1.28,height:146,zOrder:1};
      if (!DayZBattle.queue(stage,SpineWebGL,'walker',o)) throw Error('Missing walker material');
      const pose=subject._paintedPose;
      strideFrames.add(pose.phase);
      checkSkin(worker.root.geometry);
      if (Math.abs(worker.root.scale.x-1.46*flipX)>.001 ||
          worker.root.position.y!==SpineWebGL.viewH-walker.y ||
          worker.root.material!==DayZBattle.pages.get(pose.cast).mat ||
          !pose.legs.some(({ankle},j)=>{
            // Each walker has a different stance in perspective. A foot
            // above the four-pixel splash plane still carries weight.
            const gait=DayZMotion.gaits[pose.cast],plane=gait.planes[j]*pose.unit;
            return ankle.phase<=gait.duty && Math.abs(ankle.lift-plane)<.03 &&
              (ankle.lift>=4 || ankle.planted);
          }))
        throw Error('Skinned walker foot pivot or facing '+[i,pose.cast,pose.unit,
          JSON.stringify(pose.legs.map(l=>l.ankle))]);
    }
    if (strideFrames.size!==106) throw Error('Skinned walker gait incomplete');
    // Switch the very same pool slot to reserve art and test its original
    // quad layout even while the normal campaign uses the deformed skin.
    const film = new Set(), art = ZDPuppet._worker;
    for (let i=0; i<106; i++) {
      const o = {x:walker.x, y:walker.y, moving:true, walkDistance:i*1.28, flipX:i%2 ? -1 : 1};
      const root = worker.root;
      const probe = { _worker:art, _acquire:() => worker };
      Walker2D.queue(probe,SpineWebGL,o,146);
      const pose=root.geometry.userData.paint;
      film.add(pose.phase);
      if (root.geometry.userData.fitted || root.geometry.drawRange.count!==pose.length*6 ||
          root.scale.x !== o.flipX || root.position.y !== SpineWebGL.viewH-walker.y ||
          !pose.some(q=>q[0]==='coat') || root.material!==art.mat)
        throw Error('Walker foot pivot or facing');
    }
    if(film.size!==106)throw Error('Walker gait incomplete');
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
  p.hp = p.maxHp;
  ps.spawnBuffDrop(p.x,p.y,'heal');
  ps.update(.01,e);
  if (e.runLoot.medkits!==1 || !ps.buffDrops.some(b=>b.kind==='heal')) throw Error('Full health consumed heal');
  p.hp -= 10;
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
    const electrified = spawn('hound_z');
    const priorBody = v.corpses.at(-1);
    cs.damageZombie(electrified, 100000, 45, 1, false, {id:'tesla',isTesla:true,shockSlow:.4}, e);
    const dogBody = v.corpses.at(-1);
    if (electrified.freezeTimer || !electrified.shockTimer || dogBody===priorBody || dogBody?.type!=='hound_z')
      throw Error('Shock must preserve the hound collapse');
    cs.damageZombie(spawn('hound_z'), 100000, 45, 1, false, {id:'cryo',isCryo:true}, e);
    if (v.corpses.at(-1)!==dogBody) throw Error('Frozen hound should shatter');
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
    if (node.querySelector('[data-weapon-kit],canvas:not(.weapon-fx-preview)') || images.some(img=>!img.naturalWidth))
      throw Error('A full weapon sprite failed to render');
    return images.map(img=>img.src);
  }
  const icons=await ready(test);
  const sample=document.createElement('canvas');
  sample.width=336;
  sample.height=160;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  if (icons.length!==GameData.WEAPONS.length*5) throw Error('Wrong weapon preview count');
  let i=0;
  for (const w of GameData.WEAPONS) {
    const row=icons.slice(i,i+5); i+=5;
    const levels=WeaponsArt.getModLabels(w.id,'ru');
    if (w.id==='pistol' && (levels.length!==4 || WeaponsArt.getModLabels(w.id,'en').length!==4 ||
        row.some((src,k)=>!src.includes('/armory/pistol-'+(k+1)+'.webp'))))
      throw Error('Missing P220 upgrade artwork or captions');
    if (levels.length!==4 || WeaponsArt.getModLabels(w.id,'en').length!==4 || new Set(row).size!==5)
      throw Error('Incomplete evolution set for '+w.id);
    for (let lv=1;lv<=5;lv++) {
      await WeaponGallery.preload(w.id,lv).ready;
      const model=WeaponGallery.model(w.id,lv,image=>new THREE.Texture(image));
      if (model.texture?.image?.src!==row[lv-1] || WeaponGallery.mount(w.id,lv)?.length!==7)
        throw Error('Wrong in-hand artwork or pose for '+w.id+' level '+lv);
      let first, changed=false;
      for (const time of [0,.48,1.3,1.87]) {
        ctx.clearRect(0,0,336,160);
        const wPx=Math.min(300,140*model.aspect);
        const item={w:wPx,h:wPx/model.aspect};
        ctx.save();
        ctx.translate((336-item.w)/2,(160-item.h)/2);
        if (!WeaponFX.draw(ctx,item,model.image,{id:w.id,level:lv,time}))
          throw Error('Missing effect for '+w.id+' level '+lv);
        ctx.restore();
        const data=ctx.getImageData(0,0,336,160).data;
        if (first && data.some((n,k)=>Math.abs(n-first[k])>12)) { changed=true; break; }
        first=data;
      }
      if (!changed) throw Error('No visible movement for '+w.id+' level '+lv);
    }
    if (w.id==='ak47' && !row[0].includes('/weapons_hd/ak47.webp')) throw Error('Truncated AK');
    if (row.some(src=>src.startsWith('data:'))) throw Error('Composited icon for '+w.id);
  }
  test.remove();
  for (const id of ['pistol','ak47']) {
    ui.openUpgradeModal(id);
    const dialog=await ready(document.querySelector('.zd-upg-compare'));
    if (document.querySelectorAll('.zd-upg-compare .weapon-fx-preview').length!==2)
      throw Error('Missing live comparison for '+id);
    const lv=save.ownedWeapons[id]||1;
    if (id==='pistol' && dialog.some((src,k)=>!src.includes('/armory/pistol-'+(lv+k)+'.webp')))
      throw Error('Wrong P220 level shown in the upgrade preview');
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
    browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined, args:['--mute-audio','--enable-unsafe-swiftshader']});
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    if (process.argv.includes('--cover')) {
      await require('./cover_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--trail-map')) {
      await require('./trail_map_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--mobile-start')) {
      await require('./mobile_start.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--mobile-assets')) {
      await require('./mobile_assets.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--portraits') || process.argv.includes('--write-portraits')) {
      await require('./cast_portraits.cjs')(browser, url, process.argv.includes('--write-portraits'));
      return;
    }
    if (process.argv.includes('--worker')) {
      await require('./worker_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--cast') || process.argv.includes('--chief')) {
      await require('./cast_smoke.cjs')(browser, url);
      if (!process.argv.includes('--chief')) return;
      await require('./chief_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--hero')) {
      await require('./hero_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--sfx')) {
      await require('./effects_smoke.cjs')(browser);
      return;
    }
    if (process.argv.includes('--hud-layout')) {
      await require('./hud_layout.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--scenery')) {
      await require('./scenery_smoke.cjs')(browser, url);
      return;
    }
    if (process.argv.includes('--perf')) {
      await require('./mobile_perf.cjs')(browser, url);
      return;
    }
    for (const canvas of [false,true]) await check(browser,url,canvas);
    await require('./mobile_smoke.cjs')(browser, url);
    if (process.argv.includes('--offline')) await require('./offline_smoke.cjs')(browser, serve);
  } finally {
    await browser?.close();
    server.close();
  }
}
main().catch(err=>{ console.error(err); process.exitCode = 1; });
