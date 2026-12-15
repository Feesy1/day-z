(function (global) {
  'use strict';

  // Day one follows the player's actions. No timeout or input device assumptions.
  const Shore = {
    init(eng) {
      eng.shore = null;
      eng.firstRun = eng.dayConfig?.missionId === 'd1_m0' && !global.SaveManager.isPinCleared('d1_m0');
      if (!eng.firstRun) return;
      const start = eng.player.x;
      eng.shore = { start, marker: start + Math.min(290, eng.viewWidth * .30), phase: 'walk', wave: 0, delay: 0 };
      eng.cameraX = start - eng.viewWidth * .30;
    },

    update(dt, eng, enemies) {
      const s = eng.shore, p = eng.player;
      const move = s.phase === 'walk' || s.phase === 'advance';
      if (move) {
        if (p.x < s.marker - 20) return;
        global.VfxSystem.spawnRing(s.marker, p.y - 20, 84, '#70ffdb');
        s.phase = 'fight';
        s.marker = p.x;
        s.delay = .52;
      }
      if (enemies.zombies.length || eng.kills >= eng.dayConfig.target) return;
      if (s.wave === 2 && eng.kills === 3 && !s.crossed) {
        s.phase = 'advance';
        s.crossed = true;
        s.marker = p.x + Math.min(440, eng.viewWidth * .38);
        return;
      }
      s.delay -= dt;
      if (s.delay > 0) return;
      // A single target, a pair, then two pairs after the second signal.
      const count = Math.min(s.wave === 0 ? 1 : 2, eng.dayConfig.target - eng.kills);
      const distance = Math.min(420, Math.max(212, eng.viewWidth * .31));
      for (let i = 0; i < count; i++) {
        enemies.spawnZombieAt(p.x + distance + 130 * i, 'walker', .84, eng);
        const z = enemies.zombies[enemies.zombies.length - 1];
        z.speed *= s.wave ? 1 : .68;
      }
      s.wave++;
      s.delay = .85;
    },

    hint(eng, touch, ru) {
      const s = eng.shore;
      if (s.phase !== 'fight') {
        if (s.phase === 'advance') return ru ? 'Иди к следующему сигналу  →' : 'Reach the next flare  →';
        if (touch) return ru ? 'Удерживай  ▶  до сигнала' : 'Hold  ▶  to reach the flare';
        return ru ? 'Удерживай D или → до сигнала' : 'Hold D or → to reach the flare';
      }
      if (eng.kills === 0) return touch
        ? (ru ? 'Удерживай кнопку прицела' : 'Hold the crosshair button')
        : (ru ? 'Удерживай пробел для стрельбы' : 'Hold Space to fire');
      if (eng.kills === 1) return ru ? 'Ещё двое справа. Удерживай огонь' : 'Two more on the right. Keep firing';
      if (eng.kills === 2) return ru ? 'Ещё один справа' : 'One more on the right';
      return '';
    },

    draw(ctx, eng) {
      const s = eng.shore;
      if (!s || s.phase === 'fight') return;
      const t = eng.time, y = eng.groundY;
      const x = Math.min(eng.cameraX + eng.viewWidth - 50, s.marker);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#65ffd3';
      ctx.strokeStyle = '#87ffdf';
      ctx.lineWidth = 3;
      ctx.globalAlpha = .8 + Math.sin(t * 4) * .17;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      const beam = ctx.createLinearGradient(0, 0, 0, -180);
      beam.addColorStop(0, 'rgba(57,255,194,.58)');
      beam.addColorStop(1, 'rgba(57,255,194,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(-39,-180,78,180);
      for (let i = 0; i < 13; i++) {
        const a = (t * .5 + i * .235) % 1;
        ctx.fillStyle = 'rgba(163,255,226,' + (1-a) + ')';
        ctx.fillRect(Math.sin(i * 5 + a) * 35, -a * 150, 3, 5);
      }
      ctx.translate(0, -112 + Math.sin(t * 4) * 6);
      ctx.fillStyle = '#92ffe2';
      ctx.strokeStyle = '#10181b';
      ctx.lineWidth = 5;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-21, -12); ctx.lineTo(0, 1); ctx.lineTo(21,-12);
        ctx.lineTo(21,0); ctx.lineTo(0,14); ctx.lineTo(-21,0); ctx.closePath();
        ctx.stroke(); ctx.fill();
        ctx.translate(0, 19);
      }
      ctx.restore();
    }
  };
  global.Shore = Shore;
})(window);
