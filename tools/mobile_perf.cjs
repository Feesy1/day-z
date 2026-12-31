/* node tools/smoke.cjs --perf
 * Uses the game's real animation loop. The viewport and CPU load are
 * simulated, the GPU and display refresh rate belong to the test host.
 */
const assert = require('node:assert/strict');

module.exports = async function mobilePerf(browser, url) {
  const cpu = Number(process.env.PERF_CPU || 3);
  const seconds = Number(process.env.PERF_SECONDS || 6);
  const rate = process.env.PERF_RATE || 'auto';
  const fallback = process.env.PERF_CANVAS === '1';
  assert(cpu >= 1 && cpu <= 20 && seconds >= 2 && seconds <= 120);
  assert(['auto','max','eco'].includes(rate));
  const page = await browser.newPage({
    viewport: {width:844, height:390}, deviceScaleFactor:3, isMobile:true, hasTouch:true, locale:'ru-RU'
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  try {
    await page.addInitScript(rate => {
      Object.defineProperty(window,'AudioContext',{value:undefined});
      Object.defineProperty(window,'webkitAudioContext',{value:undefined});
      HTMLMediaElement.prototype.play = async function () { this.muted = true; };
      localStorage.setItem('zday_art_quality_v1','high');
      localStorage.setItem('zday_touch_layout_v1', JSON.stringify({ rate, rumble:'off', fps:'on' }));
      localStorage.setItem('dead_journal_save_v2', JSON.stringify({
        muted:true, musicOff:true, unlockedDay:21, prologueDone:true,
        lastWeaponId:'ak47', equipped:['ak47','pistol'], ownedWeapons:{ak47:5,pistol:5}, ammo:{ak47:9999}
      }));
    }, rate);
    await page.goto(url + '?mobile=1&silent=1' + (fallback ? '&canvas=1' : ''));
    await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
    const info = await page.evaluate(async () => {
      await WeaponGallery.preload('ak47',5).ready;
      await Promise.all(['walker', ...Object.keys(InkFrames)].map(id=>ZDPuppet.prepareRig(id)));
      const gl = SpineWebGL.renderer.getContext?.();
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      return {
        quality: ArtQuality.level, rate: MobileControls.rate, backend: gl ? 'WebGL' : 'Canvas',
        powerPreference: gl?.getContextAttributes()?.powerPreference,
        gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : undefined
      };
    });
    console.log(JSON.stringify({ cpu, seconds, ...info }));
    assert.equal(info.quality, 'high');
    assert.equal(info.rate, rate);
    if (fallback) assert.equal(info.backend,'Canvas');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    if (process.argv.includes('--night')) {
      await require('./mobile_night.cjs')(page,seconds,info.backend);
      assert.deepEqual(errors,[]);
      return;
    }
    if (process.argv.includes('--gates')) {
      await require('./mobile_gates.cjs')(page,info.backend);
      assert.deepEqual(errors,[]);
      return;
    }
    for (const scene of ['street','mixed','wave']) {
      const result = await page.evaluate(async ({scene,seconds}) => {
        const eng = GameEngine, enemies = EnemySystem, renderer = GameRenderer;
        const update = eng.update, draw = renderer.renderWorld, spawn = enemies._updateSpawning;
        const random = Math.random;
        let seed = 124774;
        Math.random = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
        const street = ['walker','runner','scientist','leaper','bucket','walker','runner','firefighter'];
        const cast = scene === 'street' ? street :
          [...street,'hound_z','spitter','riot','hazmat','firefighter','hound_z','tank','raider'];
        const canvas = document.querySelector('#game-canvas');
        const frames = [], cpuTime = [];
        const perSecond = new Array(Math.floor(seconds)).fill(0);
        let timer, first, last, start, began, minimumWidth = Infinity, minimumHeight = Infinity;
        let minEnemies = cast.length, maxEnemies = 0, peakSkinned = 0;
        try {
          GameUI.launchMission({mode:'endless', biome:'suburbs'});
          enemies.reset();
          DayZBattle.chapter(new Set(cast));
          eng.firstRun = false;
          const p = eng.player;
          p.maxHp = p.hp = 1000000;
          p.mags.ak47 = 9999;
          const x = p.x = eng.cameraX + eng.viewWidth*.5;
          const step = 380 / (cast.length/2 - 1);
          const crowd = cast.map((kind,i) => {
            const pos = x + (i%2 ? 1 : -1)*(110 + Math.floor(i/2)*step);
            enemies.spawnZombieAt(pos,kind,1,eng);
            const z = enemies.zombies.at(-1);
            if (scene !== 'wave') z.hp = z.maxHp = 500000;
            return {z,pos};
          });
          // Hold a known number of animated targets in view for two scenes.
          // In the third, allow actual kills, falls, reinforcements and loot.
          if (scene !== 'wave') enemies._updateSpawning = () => {};
          return await new Promise((resolve,reject) => {
            timer = setTimeout(() => reject(Error('No completed battle frames')), (seconds+20)*1000);
            eng.update = function(dt) {
              if (scene === 'wave') enemies.spawnTimer = 0;
              else {
                p.x = x + Math.sin(eng.elapsed * 1.5)*13;
                p.vx = 0;
                for (const {z,pos} of crowd) z.x = pos + Math.sin(eng.elapsed + pos)*12;
              }
              eng.touchState.fire = true;
              eng.touchState.aim = 1;
              start = performance.now();
              update.call(this,dt);
            };
            renderer.renderWorld = function(...args) {
              draw.apply(this,args);
              const now = performance.now();
              if (eng.paused || eng.ended) return reject(Error('Battle interrupted'));
              if (began === undefined) began = now;
              minimumWidth = Math.min(minimumWidth,canvas.width);
              minimumHeight = Math.min(minimumHeight,canvas.height);
              if (now-began < 1500) return;
              if (first === undefined) { first = last = now; return; }
              minEnemies = Math.min(minEnemies,eng.zombies.length);
              maxEnemies = Math.max(maxEnemies,eng.zombies.length);
              let visible=0;
              for (const z of eng.zombies) if (z._paintedPose?.cast && z._paintedPose.source.time===eng.time) visible++;
              peakSkinned = Math.max(peakSkinned,visible);
              const second = Math.ceil((now-first)/1000)-1;
              if (second>=0 && second<perSecond.length) perSecond[second]++;
              frames.push(now-last);
              cpuTime.push(now-start);
              last = now;
              if (now-first < seconds*1000) return;
              const p95 = a => +a.sort((x,y) => x-y)[Math.ceil(a.length*.95)-1].toFixed(2);
              resolve({
                scene, frames:frames.length, fps:+(frames.length*1000/(last-first)).toFixed(1),
                slowestSecondFps:Math.min(...perSecond),
                secondsAt60:perSecond.filter(n=>n>=60).length, fullSeconds:perSecond.length,
                p95FrameMs:p95(frames), p95WorkMs:p95(cpuTime), gapsOver25ms:frames.filter(t=>t>25).length,
                minEnemies, maxEnemies, peakSkinned, fired:9999-p.mags.ak47, minimumWidth, minimumHeight,
                quality:ArtQuality.level, scale:window.__DYN_RES_SCALE__
              });
            };
          });
        } finally {
          clearTimeout(timer);
          renderer.renderWorld = draw;
          eng.update = update;
          enemies._updateSpawning = spawn;
          Math.random = random;
          eng.stopMission();
        }
      }, {scene,seconds});
      console.log(JSON.stringify(result));
      assert.ok(result.fired > 0 && result.frames > 0);
      assert.ok(result.peakSkinned>0,'Missing live skeletal actors');
      if (scene !== 'wave') assert.equal(result.minEnemies, scene === 'street' ? 8 : 16);
      assert.equal(result.quality, 'high');
      assert.deepEqual([result.minimumWidth,result.minimumHeight,result.scale],[2532,1170,1]);
    }
    assert.deepEqual(errors,[]);
  } finally {
    await page.close();
  }
};
