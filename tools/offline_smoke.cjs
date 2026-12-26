/* Optional full pack test. Use a project subdirectory like GitHub Pages. */
const assert = require('node:assert/strict');
const http = require('node:http');
const pack = require('../offline-pack.json');

module.exports = async function checkOffline(browser, serve) {
  let disconnected = false;
  let interruptedUpdate = false;
  const server = http.createServer((req, res) => {
    if (disconnected) return req.socket.destroy();
    if (!req.url.startsWith('/day-z/')) {
      res.writeHead(404);
      res.end();
      return;
    }
    req.url = req.url.slice('/day-z'.length);
    if (interruptedUpdate && req.url === '/offline-pack.json') {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ ...pack, revision: pack.revision + '-test' }));
      return;
    }
    if (interruptedUpdate && req.url === '/index.html') {
      res.writeHead(503);
      res.end();
      return;
    }
    serve(req, res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/day-z/';
  let page;
  try {
    page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, locale: 'ru-RU'
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const enter = async () => {
      await page.tap('#btn-top-settings');
      await page.tap('[data-page=offline]');
    };
    const installed = () => page.waitForSelector('#offline-remove:visible');
    const active = () => page.evaluate(async () => {
      const keys = await caches.keys();
      const names = keys.filter(name => name.startsWith('dayz-pocket:/day-z/#'));
      if (names.length !== 1) throw Error('Expected exactly one usable offline copy');
      return [names[0], (await (await caches.open(names[0])).keys()).length];
    });
    await page.goto(url);
    await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
    await enter();
    await page.waitForSelector('#offline-save:visible');
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
    await page.tap('#offline-save');
    await page.waitForFunction(() => document.getElementById('offline-progress').value > 5);
    await page.evaluate(() => document.getElementById('offline-save').click());
    await page.waitForFunction(() => document.getElementById('offline-progress').classList.contains('hidden'));
    assert.deepEqual(await page.evaluate(() => caches.keys()), []);

    await page.tap('#offline-save');
    await installed();
    const previous = await active();
    assert.equal(previous[1], pack.files.length + 1);
    interruptedUpdate = true;
    await page.tap('[data-page=pad]');
    await page.tap('[data-page=offline]');
    await page.tap('#offline-save');
    await installed();
    assert.deepEqual(await active(), previous);
    interruptedUpdate = false;

    await page.evaluate(() => {
      SaveManager.state.unlockedDay = 26;
      SaveManager.save();
    });
    const client = await page.context().newCDPSession(page);
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    disconnected = true;
    await page.context().setOffline(true);
    const response = await page.goto(url + '?v=offline');
    assert(response.fromServiceWorker());
    await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
    await page.evaluate(() => {
      GameUI.showScreen('journal');
      GameUI.renderCityMap();
    });
    await page.tap('#wmap-tasks-hint');
    await page.tap('#btn-accept-mission');
    await page.waitForFunction(() => GameEngine.active && GameEngine.elapsed > .5);
    assert.equal(await page.evaluate(() => GameEngine.dayConfig.missionId), 'd26_m0');
    disconnected = false;
    await page.context().setOffline(false);
    await page.evaluate(() => {
      GameEngine.stopMission();
      GameUI.hideAllModals();
      GameUI.showScreen('menu');
    });
    await enter();
    await installed();
    await page.tap('#offline-remove');
    await page.waitForSelector('#offline-save:visible');
    assert.deepEqual(await page.evaluate(() => caches.keys()), []);
    assert.equal(await page.evaluate(() => SaveManager.state.unlockedDay), 26);
    assert.deepEqual(errors, []);
    console.log('Offline: cancellation, rollback, cold launch, day 26 and removal OK');
  } finally {
    await page?.close();
    server.close();
  }
};

