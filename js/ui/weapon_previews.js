// The list keeps inexpensive static thumbnails. Only the selected weapon
// or the two sides of an upgrade comparison need live paint.
(function (global) {
  'use strict';
  const skins = new Map();
  const upgrade = document.getElementById('modal-upgrade');
  let lastFrame = 0;
  function show(canvas, image, id, level, now, fitX = 0.88, fitY = 0.82) {
    if (!image?.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return false;
    const d = Math.min(2, global.devicePixelRatio || 1, 1200 / canvas.clientWidth);
    const w = Math.round(canvas.clientWidth * d),
      h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min((w * fitX) / image.naturalWidth, (h * fitY) / image.naturalHeight);
    const item = { w: image.naturalWidth * scale, h: image.naturalHeight * scale };
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate((w - item.w) / 2, (h - item.h) / 2);
    c.imageSmoothingQuality = 'medium';
    if (!global.WeaponFX.draw(c, item, image, { id, level, time: now / 1000, small: false })) {
      c.drawImage(image, 0, 0, item.w, item.h);
    }
    c.restore();
    return true;
  }
  function attach(box, id, level) {
    const image = box.querySelector('img');
    if (!image) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'weapon-fx-preview';
    canvas.setAttribute('aria-hidden', 'true');
    box.appendChild(canvas);
    skins.set(box.id || 'detail', { image, canvas, id, level });
    lastFrame = 0;
  }
  function paint(now) {
    if (global.WeaponTest.visible || now - lastFrame < 1000 / 30 - 1.2) return;
    lastFrame = now;
    const detail = upgrade.classList.contains('hidden');
    for (const [slot, entry] of skins) {
      const { canvas, image, id, level } = entry;
      if (!canvas.isConnected) {
        skins.delete(slot);
        continue;
      }
      if ((slot === 'detail') !== detail) continue;
      if (show(canvas, image, id, level, now, detail ? 0.94 : 0.9, detail ? 0.86 : 0.89) && !entry.ready) {
        image.style.opacity = '0';
        entry.ready = true;
      }
    }
  }
  global.WeaponPreview = { show, attach, paint };
})(window);
