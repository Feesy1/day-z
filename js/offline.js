(function (global) {
  'use strict';

  // An old link can still say v94 after Pages has served a newer build.
  // Read the release from this copy of the game, including offline launches.
  const build=document.getElementById('build-version')?.textContent;
  if (build && location.hostname==='feesy1.github.io' && location.pathname.startsWith('/day-z/')) {
    const link=new URL(location.href);
    const requested=link.searchParams.get('v');
    if (/^v\d+(\.\d+)?$/.test(requested) && requested!==build) {
      link.searchParams.set('v',build);
      try { history.replaceState(history.state,'',link.href); } catch {}
    }
  }

  // This module is included only by the standalone web distribution.
  // Never register a worker in the VK or Yandex host app.
  const root = new URL('./', location.href);
  const meta = 'dayz-pocket:' + root.pathname;
  const marker = new URL('offline-active', root).href;
  const listUrl = new URL('offline-pack.json', root).href;
  const workerUrl = new URL('day-z-worker.js', root).href;
  const el = name => document.getElementById('offline-' + name);
  const text = (id, args) => global.I18n.t(id, args);
  let current = null, pack = null, task = null, checking = false;

  function showMessage(label, action, allowRemove) {
    el('status').textContent = text(label);
    const save = el('save');
    save.classList.toggle('hidden', !action);
    if (action) save.textContent = text(action, { size: Math.ceil((pack?.bytes || 0) / 1048576) });
    el('remove').classList.toggle('hidden', !allowRemove);
    el('progress').classList.toggle('hidden', !task);
  }

  function showState() {
    if (current && !pack) return showMessage('offlineReady', null, true);
    if (!pack) return showMessage('offlineError', 'offlineRetry', false);
    if (!current) return showMessage('offlineIntro', 'offlineSave', false);
    if (current.revision === pack.revision) return showMessage('offlineReady', null, true);
    showMessage('offlineStale', 'offlineUpdate', true);
  }

  async function selected() {
    const data = await caches.match(marker, { cacheName: meta });
    const info = data && await data.json();
    if (!info?.name?.startsWith(meta + '#') || !await caches.has(info.name)) return null;
    return info;
  }

  async function clearInterruptedPacks() {
    // A mobile browser may kill a background tab without dispatching
    // pagehide. Do not remove fresh staging data being used by another tab.
    const expires = Date.now() - 24 * 60 * 60 * 1000;
    for (const name of await caches.keys()) {
      if (name === current?.name || !name.startsWith(meta + '#')) continue;
      const time = Number(name.slice(name.lastIndexOf('-') + 1));
      if (time > 0 && time < expires) await caches.delete(name);
    }
  }

  async function refresh() {
    if (checking || task) return;
    checking = true;
    showMessage('offlineWaiting');
    try {
      current = await selected();
      await clearInterruptedPacks();
      const response = await fetch(listUrl, { cache: 'no-cache' });
      if (!response.ok) throw Error('Download list unavailable');
      const list = await response.json();
      if (!list.revision || !list.bytes || !Array.isArray(list.files) || !list.files.includes('index.html')) {
        throw Error('Incomplete download list');
      }
      pack = list;
    } catch (_) {
      pack = null;
    } finally {
      checking = false;
      showState();
    }
  }

  function validUrl(path) {
    const url = new URL(path, root);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname) ||
        !/^(?:index\.html$|manifest\.webmanifest$|store\/yandex_icon_512x512\.png$|(?:assets|js|css)\/)/.test(url.pathname.slice(root.pathname.length))) {
      throw Error('Unknown file in download list');
    }
    return url.href;
  }

  async function install() {
    if (checking) return;
    if (task) return task.abort();
    if (!pack) return refresh();

    const controller = task = new AbortController();
    const signal = controller.signal;
    const name = meta + '#' + pack.revision + '-' + Date.now();
    const progress = el('progress');
    const files = pack.files;
    let cursor = 0, finished = 0, failed = false, committed = false;
    progress.max = files.length;
    progress.value = 0;
    showMessage('offlineWaiting', 'offlineCancel');
    try {
      const storage = await navigator.storage?.estimate?.().catch(() => null);
      if (storage && storage.quota - storage.usage < pack.bytes) {
        task = null;
        return showMessage('offlineSpace', 'offlineRetry', !!current);
      }
      const cache = await caches.open(name);
      const worker = async () => {
        while (!signal.aborted && cursor < files.length) {
          if (global.GameEngine.active && !global.GameEngine.paused && !global.GameEngine.ended) {
            await new Promise(resolve => setTimeout(resolve, 600));
            continue;
          }
          const url = validUrl(files[cursor++]);
          const res = await fetch(url, { signal, cache: 'no-cache', headers: { 'X-DayZ-Pack': '1' } });
          if (!res.ok || (res.headers.get('Content-Type')?.includes('text/html') && !url.endsWith('index.html'))) {
            throw Error('Game file unavailable');
          }
          await cache.put(url, res);
          progress.value = ++finished;
          el('status').textContent = Math.floor(finished * 100 / files.length) + '%  ·  ' + finished + ' / ' + files.length;
        }
      };
      await Promise.all(Array.from({ length: 4 }, () => worker().catch(() => {
        if (!signal.aborted) failed = true;
        controller.abort();
      })));
      if (signal.aborted) throw Error('Download stopped');
      showMessage('offlineFinishing');
      await cache.put(listUrl, new Response(JSON.stringify(pack), { headers: { 'Content-Type': 'application/json' } }));
      // Switch the active copy only after all assets are in place. A cancelled
      // or interrupted update never overwrites a working offline campaign.
      const reg = await navigator.serviceWorker.getRegistration(root.href);
      if (reg?.scope === root.href && reg.active && reg.active.scriptURL !== workerUrl) {
        throw Error('This scope is already managed');
      }
      await navigator.serviceWorker.register(workerUrl, { scope: root.pathname });
      let timeout;
      const ready = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => {
          timeout = setTimeout(() => reject(Error('Worker activation timed out')), 20000);
        })
      ]).finally(() => clearTimeout(timeout));
      if (ready.scope !== root.href) throw Error('Worker scope not ready');
      const next = { name, revision: pack.revision };
      const index = await caches.open(meta);
      const old = await selected();
      await index.put(marker, new Response(JSON.stringify(next)));
      committed = true;
      current = next;
      if (old && old.name !== name) await caches.delete(old.name).catch(() => {});
    } catch (_) {
      if (!signal.aborted) failed = true;
      if (!committed) await caches.delete(name).catch(() => {});
    } finally {
      task = null;
    }
    if (failed) showMessage('offlineError', 'offlineRetry', !!current);
    else showState();
  }

  async function remove() {
    if (!current || task || checking) return;
    checking = true;
    showMessage('offlineWaiting');
    try {
      const reg = await navigator.serviceWorker.getRegistration(root.href);
      if (reg?.scope === root.href && reg.active?.scriptURL === workerUrl) await reg.unregister();
      const old = await selected();
      await caches.delete(meta);
      if (old) await caches.delete(old.name);
      current = null;
      showMessage('offlineRemoved', pack ? 'offlineSave' : 'offlineRetry', false);
    } catch (_) {
      showMessage('offlineError', null, true);
    } finally {
      checking = false;
    }
  }

  function init() {
    if (global.top !== global.self || global.__VK_GAMES_ENV__ || !global.isSecureContext ||
        !navigator.serviceWorker || !('caches' in global) ||
        !document.documentElement.classList.contains('is-standalone-web')) return;
    const tab = document.querySelector('[data-page=offline]');
    tab.classList.remove('hidden');
    tab.parentElement.classList.add('can-download');
    el('save').addEventListener('click', install);
    el('remove').addEventListener('click', remove);
  }

  global.PocketGame = { init, refresh };
})(window);
