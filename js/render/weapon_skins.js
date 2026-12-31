// Paths are registered to the paint on each level, before the hand transform.
// No full-screen passes or screen-space particles. The small and full views
// share timing, with fewer strokes on the in-game version.
(function (global) {
  'use strict';
  const { clamp, step, bell, frac, TAU, shape, stroke, fill, linear, glow, star, sweep } = global.WeaponFX.tools;
  const { sin, cos, PI, max, min, abs } = Math;
  const ice = '105,247,255',
    gold = '255,184,47',
    sun = '255,236,133',
    red = '255,49,22',
    snow = '224,248,255';
  const blue = '53,151,255',
    mint = '32,254,182',
    purple = '196,96,255',
    green = '166,252,65';
  const inks = Object.create(null);
  const routes = new Map();

  // Sample each fixed engraving once. The leading glint and its taper follow
  // distance along the curve, including bends, coils and closed paths.
  function track(d) {
    let path = routes.get(d);
    if (path) return path;
    const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    curve.setAttribute('d', d);
    const length = curve.getTotalLength(),
      n = min(128, max(12, Math.ceil(length / 5)));
    const points = [];
    for (let i = 0; i <= n; i++) {
      const p = curve.getPointAtLength((length * i) / n);
      points.push([p.x, p.y]);
    }
    path = { points, n, length };
    routes.set(d, path);
    return path;
  }
  function along(d, u) {
    const { points, n } = track(d);
    const at = clamp(u) * n,
      i = min(n - 1, Math.floor(at)),
      k = at - i;
    const a = points[i],
      b = points[i + 1];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  function dash(c, d, p, size, width, color, a) {
    if (a < 0.015) return;
    const length = track(d).length;
    c.save();
    c.setLineDash([size, length + size + 5]);
    c.lineDashOffset = size - length * p;
    stroke(c, d, color, width, a);
    c.restore();
  }
  function flow(c, d, p, w, rgb, a = 1, len = 56) {
    const fade = sin(PI * clamp(p)),
      k = a * min(1, fade * 3);
    if (k < 0.015) return;
    const [x, y] = along(d, p);
    c.save();
    c.globalCompositeOperation = 'lighter';
    dash(c, d, p, len, w, 'rgb(' + rgb + ')', k * 0.53);
    dash(c, d, p, len * 0.51, w * 0.51, '#fff9ec', k * 0.91);
    glow(c, x, y, 4.4 * w, 3.8 * w, rgb, 0.82 * k);
    c.restore();
  }
  function dot(c, x, y, r, col, a = 1) {
    if (a < 0.01 || r <= 0) return;
    c.save();
    c.globalAlpha *= clamp(a);
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.restore();
  }
  function rim(c, x, y, r, a, len, w, col, light = 1) {
    if (light < 0.01) return;
    const p = new Path2D();
    p.arc(x, y, r, a, a + len);
    stroke(c, p, col, w, light);
  }
  function glint(c, x, y, size, color, k, tilt = -0.15) {
    if (k < 0.015) return;
    glow(c, x, y, size * 1.52, size * 0.53, color, 0.78 * k, tilt);
    star(c, x, y, size * (0.4 + 0.6 * k), color, k, tilt, 0.72);
  }
  function cycle(t, period = 2.4, offset = 0) {
    return frac(t / period + offset);
  }
  // Rotate only the barrels and wooden fore-end around the receiver pin.
  // Both slices include the animated finish of the equipped barrel.
  function hinged(c,item,img,skin,secondary) {
    const {w,h}=item;
    const open=skin.breech;
    const late=skin.level===5;
    const bore=late?.684:.469;
    const joint=late?.698:.601;
    const hingeX=joint*w,hingeY=h*(late?.421:.376);
    const fixed={...skin,breech:0};
    function edge(){
      c.moveTo(bore*w,0);
      c.lineTo(bore*w,h*.256);
      c.lineTo((joint+.03)*w,h*.27);
      c.lineTo((joint+.026)*w,h*.49);
      c.lineTo((joint+.023)*w,h);
    }
    c.save();
    c.beginPath();edge();c.lineTo(-2,h);c.lineTo(-2,-2);
    c.closePath();c.clip();draw(c,item,img,fixed,secondary);c.restore();
    c.save();
    c.translate(hingeX,hingeY);
    c.rotate(.714*open);
    c.translate(-hingeX,-hingeY);
    c.save();
    c.beginPath();edge();c.lineTo(w+2,h);c.lineTo(w+2,-2);c.closePath();c.clip();
    draw(c,item,img,fixed,secondary);
    c.restore();
    const cx=bore*w,cy=(late?.167:.143)*h;
    c.translate(cx,cy);
    c.beginPath();c.ellipse(0,0,w*.016*open,h*.101,-.12,0,TAU);
    c.fillStyle='#120e1c';c.fill();
    c.strokeStyle='#e99d5a';c.lineWidth=2.7*open;c.stroke();
    c.restore();
    return true;
  }
  // Three planes keep the trigger guard behind the fingers and the
  // polished sights on the moving slide. The magazine stays with the grip.
  const shortGuns=[];
  function preparePistol(level){
    function bake(paint){
      const canvas=document.createElement('canvas');
      canvas.width=328;canvas.height=224;
      const ctx=canvas.getContext('2d');
      ctx.scale(3,3);ctx.translate(4,4);
      paint(global.FieldArt.pen(ctx));
      return canvas;
    }
    const ink='#070515';
    const frame=bake(({p,l,r,g})=>{
      p('M5 17L93 16L92 29Q92 32 88 31L62 30L61 41Q60 48 51 48L33 47L27 64Q23 70 12 67Q0 66 2 60L9 38L0 27Z',g(51,19,51,39,'#6b4c60','#271932','#130c1b'),4.4,ink);
      p('M32 29L58 29L57 41Q57 46 51 46L31 45Z',g(37,34,55,43,'#160d20','#302237','#53465c'),1.85,ink);
      p('M42 29L53 30Q57 43 50 43L41 43Z','#100918');
      l('M47 31Q43 38 47 41','#130d1c',3.3);
      l('M47 31L45 36L46 39','#db9872',1.8);
      p('M13 33L33 35L27 56L5 56Z','#6e1721',3.3,ink);
      p('M6 57L23 61L20 65L7 63Z',level>=4?'#fc4e1b':'#9a2530');
      r(1,23,11,5,'#706471',ink,2.4);
      l('M2 25H8','#f2a64e',2.1);
    });
    const tube=bake(({p,l})=>{
      p('M68 8H97L99 13V20L78 22H71Z','#382740',3,ink);
      l('M73 10L97 10','#c39b79',2.5);
    });
    const slide=bake(({p,l,g})=>{
      p('M11 5Q10 -3 16 -2Q22 -2 21 5ZM82 8Q82 -2 88 0Q94 0 94 9Z','#51455c',3.6,ink);
      l('M15 .6L17 1M86 2L89 2','#ffdb83',2.45);
      // The top plane gets a narrow warm edge. A cooler bevel below
      // the barrel separates the moving slide from the dark grip.
      p('M1 21Q3 3 6 3L92 5Q100 5 99 15L99 19L95 20L93 29Q75 29 55 27L21 23L5 24Z',g(48,4,50,27,level>1?'#e7d6bc':'#aa8984','#63536f','#756074','#39283d'),4,ink);
      p('M6 4L91 6Q95 6 97 9L86 9L84 12L84 9L20 7L16 11L17 7L6 7Z',level>=3?'#ed2931':'#f4cb82');
      l('M7 6L16 6M22 6L80 8M85 8H90','#ffdf94',2.18);
      p('M33 12L45 11L44 16L32 16Z',ink);
      p('M33 11L42 11L41 14L33 14Z','#574256');
      l('M28 17L44 17.5M47 21L76 23','#c8a694',1.62);
      p('M45 18L60 18L91 20L92 22L45 20ZM89 13Q90 8 94 10L94 19L89 19Z','#150b21');
      l('M21 4Q19 11 16 13M82 6L81 11M89 12L89 18',ink,1.75);
      p('M60 26L71 24L86 24L87 28Z','#251b39');
      if(level===5)p('M48 13L62 14L72 10L69 16L77 13L72 20H61Z','#fff29c');
    });
    return {frame,tube,slide};
  }
  function sidearm(c,item,skin){
    const p=skin.player,L=skin.level|0,heavy=skin.id==='deagle';
    const k=clamp(p?.shotKickAnim||0);
    const reload=p?.reloading?clamp(1-p.reloadTimer/max(.01,p.reloadTotal)):0;
    const locked=reload>0&&!p.mags?.[skin.id],shot=1-k;
    const back=step(0,.205,shot)*(1-step(.31,.89,shot));
    const hold=locked?step(0,.06,reload)*(1-step(.745,.851,reload)):
      step(.705,.79,reload)*(1-step(.79,.875,reload));
    const dx=max(back,hold)*(heavy?19:16);
    c.save();c.scale(item.w/100,item.h/70);
    if(!heavy){
      const art=shortGuns[L]??=preparePistol(L);
      c.drawImage(art.frame,-4,-4,328/3,224/3);
      if(dx>.015)c.drawImage(art.tube,-4,-4,328/3,224/3);
      c.drawImage(art.slide,-4-dx,-4,328/3,224/3);
      c.restore();
      return true;
    }
    const {p:mark,r,l,e}=global.FieldArt.pen(c);
    const rim='#1d1326',warm='#ffe89a';
    const steel=L===5?'#ffbf43':L>=3?'#5c7996':'#d9ab70';
    mark('M4 20L94 18L91 32H68L58 43H29L22 65H2L9 38L2 34Z','#493854',4,rim);
    mark('M26 30L45 31L39 39L26 40Z','#b7a89c',2.2,rim);
    mark('M12 35L27 36L19 61L5 61Z','#503134',2,rim);
    l('M10 55L20 42M8 48L19 57',warm,2.4);
    mark('M70 25L91 25L89 31H65Z','#ba5c28',2,rim);
    if(L>=4)mark('M7 56L23 56L24 62L5 62Z','#f4512c',2.8,rim);
    if(dx>.015){
      r(69,10,29,9,'#514264',rim,2.7);r(71,11,25,2.5,warm);
    }
    c.translate(-dx,0);
    mark('M2 23L6 10L32 10L39 3H78L81 0H90L91 4H98V26L2 27Z',steel,4,rim);
    mark('M8 16L26 19L35 13L88 17L94 13L94 21L11 21Z',L>=3?'#e78229':'#664961');
    l('M7 13L32 13L41 6H84',warm,3);
    l('M42 8L57 8',rim,4.5);
    l('M92 10V22M11 16V23M17 16V23M23 16V23',rim,2.8);
    if(L===5)mark('M57 14L64 16L71 11L69 16L81 13L75 20H61Z','#fff29c');
    e(8,28,2.3,2.3,'#ffb74c');
    c.restore();
    return true;
  }
  function draw(c, item, img, skin, secondary) {
    if(skin.small&&(skin.id==='pistol'||skin.id==='deagle'))return sidearm(c,item,skin);
    if(skin.id==='doublebarrel' && skin.breech>.001)return hinged(c,item,img,skin,secondary);
    const fn = inks[skin.id];
    if (!fn) return false;
    const p = skin.player,
      l = skin.level,
      small = !!skin.small,
      t = skin.time + (secondary ? 0.32 : 0);
    const own = !skin.dual || !!secondary === !!((p?.kickPhase || 0) % 2);
    const kick = p ? clamp(p.shotKickAnim || 0) * (own ? 1 : 0.07) : bell(cycle(t, 3.2), 0.59, 0.036);
    const reload = p?.reloading ? clamp(1 - p.reloadTimer / max(0.01, p.reloadTotal)) : 0;
    const feed = sin(reload * PI);
    const hot = p
      ? max(kick, p._prevWantShoot && !p.reloading && p.fireCooldown > 0 ? 0.66 : 0)
      : step(0.41, 0.59, cycle(t, 3.2)) * (1 - step(0.64, 0.83, cycle(t, 3.2)));
    if (skin.id !== 'chainsaw') c.drawImage(img, 0, 0, item.w, item.h);
    c.save();
    const [w, h] = fn.space;
    c.scale(item.w / w, item.h / h);
    fn(c, { l, t, kick, hot, feed, reload, small, img, p, capacity: skin.capacity });
    c.restore();
    return true;
  }
  function register(id, w, h, paint) {
    paint.space = [w, h];
    inks[id] = paint;
  }

  // П220. A folded paper boat rides two waves inside the red slide.
  register('pistol', 640, 476, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 2.4),
      phase = f * TAU;
    if (l === 5) {
      c.save();
      c.clip(shape('M217 106L230 84L375 84Q393 83 394 46L615 45L616 88L572 89Q559 92 558 107Z'));
      c.fillStyle = linear(c, 300, 45, 300, 111, [
        [0, '#970d10'],
        [0.46, '#c71c18'],
        [1, '#850508'],
      ]);
      c.fillRect(212, 40, 412, 72);
      const lift = sin(phase) * 4,
        x = 524 + 7 * cos(phase) - 6 * kick;
      for (let j = 0; j < 2; j++) {
        const band = new Path2D(),
          end = j ? 620 : 486;
        const height = (u) =>
          96 + j * 5 + (j ? 5 : 10) * sin(u * 0.039 - phase - j * 2.7) + (j ? 1 : 3) * sin(u * 0.064 - phase);
        for (let i = 220; i <= end; i += 7) band.lineTo(i, height(i));
        for (let i = end; i >= 220; i -= 7)
          band.lineTo(i, height(i) + (0.4 + 0.6 * sin((PI * (i - 220)) / (end - 220))) * (j ? 4.7 : 7));
        fill(c, band, j ? '#fbd4c8' : '#fff9e6');
      }
      c.translate(x, 80 + lift - 3 * kick);
      c.rotate(0.048 * cos(phase) - 0.06 * kick);
      fill(
        c,
        'M-59 -20L-35 15L-4 0ZM-20 -7L2 -34L-1 -2ZM6 -34L27 -10L4 -1ZM7 1L58 -18L31 16ZM-32 19L2 4L33 19Z',
        '#fff8e9'
      );
      fill(c, 'M-54 -21L-20 -11L-8 -3ZM24 -10L54 -17L11 -5ZM2 4L30 19H17Z', '#ffb3ab');
      c.restore();
      glow(c, 430, 77, 265, 50, red, 0.2 + 0.65 * kick);
      glint(c, x, 48 + lift, small ? 34 : 22, snow, bell(f, 0.38, 0.081) + 0.42 * kick);
    } else {
      sweep(
        c,
        'M226 108L247 37H283V85H397V38H612V85H565L557 109Z',
        105 + 565 * f,
        78,
        64,
        snow,
        l === 1 ? 0.4 : 0.68
      );
    }
    if (l >= 3) {
      const z = cycle(t, 1.42);
      glow(c, 450 + 103 * z, 150, 56, 17, red, 0.6 * sin(PI * z) + kick);
      flow(c, 'M447 150H551', z, 5, sun, 0.89, 23);
    }
    if (l >= 4) {
      for (let j = 0; j < 8; j++) {
        const a = bell(f, 0.08 + 0.048 * j, 0.068);
        glow(c, 92 + j * 16, 80, 10, 40, red, a * 0.6 + kick * 0.46, 0.26);
      }
      glow(c, 76, 437, 80, 18, red, feed + 0.2 + 0.18 * cos(phase));
    }
  });

  // Desert Eagle. Light moves from the engraved grip to the feather tips.
  register('deagle', 696, 432, (c, { l, t, kick, feed, p, small }) => {
    const f = cycle(t, 2.85),
      z = cycle(t, 2.85, 0.29);
    if (l === 5) {
      flow(c, 'M96 316Q120 274 165 234', z, 9, gold, 0.78 + feed, 37);
      for (const [j, d] of [
        'M268 89Q326 132 427 83L464 79',
        'M264 130C339 94 360 169 458 86',
        'M387 137L455 103L479 100',
      ].entries())
        flow(c, d, clamp(f * 1.72 - 0.11 * j), 10, j === 1 ? gold : sun, 0.91, 58);
      // The three cut-outs belong to the painted compensator. Two light
      // up as shots land. The last one vents during the powered shot.
      const marks=p?.eagleHits||0;
      const spent=p?._lastVolley?.heavyRound?kick:0;
      if(small && (marks||spent)){
        const ready=marks===2;
        const tone=ready?sun:gold;
        for(let i=0;i<3;i++){
          const x=628+21*i;
          const heat=i<marks?1:spent;
          if(!heat)continue;
          glow(c,x,58,43,64,tone,.74*heat);
          stroke(c,'M'+x+' 45v25','#fffac2',11,heat);
          if(spent>.18&&!global.VfxSystem?.reduced){
            const h=21-(1-spent)*120-i*8;
            const gas=new Path2D();
            gas.moveTo(x,38);gas.lineTo(x-12,h);
            stroke(c,gas,'#ffb337',11,spent*.81);
            stroke(c,gas,'#fffee6',5,spent);
          }
        }
        if(ready){
          glow(c,481,91,209,111,gold,.69);
          glow(c,620,92,155,108,sun,.78);
          stroke(c,'M298 152H644L669 123','#fff2ab',9,.93);
        }
      }
      const eye = (marks===2?.94:.18) + 0.27 * sin(f * PI) ** 6 + kick;
      glow(c, 488, 89, 44, 28, gold, eye);
      glint(c, 488, 89, 36, gold, bell(f, 0.66, 0.065) + kick);
      glint(c, 534, 95, 25, sun, bell(f, 0.74, 0.048));
    } else {
      sweep(c, 'M298 93H563L524 132L295 130Z', 186 + 495 * f, 109, 66, l === 4 ? blue : snow, 0.55 * sin(f * PI));
      if (l >= 2) glow(c, 142, 239, 57, 120, gold, 0.29 + 0.3 * cos(f * TAU) + feed * 0.41, 0.55);
    }
    if (l >= 3) flow(c, 'M561 91H601Q607 105 608 106H669', cycle(t, 1.88), 8, gold, 0.68 + kick, 37);
    glint(c, 338, 154, 29, sun, 0.7 * bell(z, 0.11, 0.056) + feed * 0.67);
  });

  // Micro Uzi. Two independent tides. The rear weapon trails the front one.
  register('uzi', 677, 580, (c, { l, t, kick, hot, feed, small }) => {
    const a = cycle(t, 1.69),
      b = cycle(t, 1.69, 0.38);
    if (l === 5) {
      const crest = 'M78 20Q-21 98 68 156Q154 205 283 102Q350 62 411 103';
      flow(c, crest, a, 18, ice, 1, 98);
      flow(c, 'M30 154Q95 226 227 174L302 153', b, 10, mint, 0.95, 88);
      glow(c, 81, 75, 118, 101, ice, 0.24 + 0.23 * cos(a * TAU) + kick * 0.56);
      for (let j = 0; j < 3; j++) {
        const k = bell(a, 0.63 + j * 0.095, 0.074) + kick * 0.74;
        glow(c, 302 + j * 36, 131 + j * 1.22, 29, 25, sun, k);
        dot(c, 302 + j * 36, 131 + j * 1.22, 5, '#ffffe9', k);
      }
      if (!small)
        for (let j = 0; j < 5; j++) {
          const r = frac(a * 2 + j * 0.157),
            m = sin(PI * r);
          const x = 48 + 96 * r + j * 18,
            y = 37 - 59 * sin(r * PI) + j * 3;
          glow(c, x, y, 10 * m, 13 * m, ice, 0.61 * m);
          dot(c, x, y, m * 3.1, '#d7ffff', m);
        }
    } else if (l >= 3) {
      flow(c, 'M21 136Q68 208 186 177T362 147', a, 11, ice, 0.98, 80);
      if (l === 4)
        for (let i = 0; i < 3; i++)
          glow(c, 72 + 42 * i, 105 - i * 6, 20, 47, ice, bell(b, 0.2 + i * 0.18, 0.12) + kick, 0.46);
    } else flow(c, 'M144 68H268', a, 6, snow, 0.48, 51);
    if (l >= 2) {
      glow(c, 497, 136, 35, 69, ice, 0.3 + 0.44 * hot + 0.2 * sin(a * TAU));
      for (let j = 0; j < 4; j++)
        glow(c, 242, 518 - 31 * j, 55, 17, ice, 0.57 * bell(a, 0.17 + j * 0.18, 0.095) + feed * 0.6, -0.29);
    }
  });

  // Katana. The edge catches a sliver of sunrise as the sun guard winds up.
  register('katana', 696, 136, (c, { l, t, kick, p }) => {
    const f = cycle(t, 2.31),
      u = p?.meleeSwing ? 1 - p.meleeSwing : 0;
    const strike = max(kick, bell(u, 0.17, 0.058), p?.meleeStyleIdx === 3 ? bell(u, 0.56, 0.05) : 0);
    const edge =
      l === 5 ? 'M227 95C351 97 527 93 624 54Q663 39 685 11' : 'M261 97C412 99 551 94 624 71Q663 56 684 26';
    flow(c, edge, f, l < 3 ? 6 : 9, l >= 3 ? sun : snow, 0.97, 138);
    const [x, y] = along(edge, f);
    glint(c, x, y, 39, l >= 3 ? sun : snow, sin(f * PI) ** 2 * 0.9, -0.08);
    if (l >= 3) {
      const gx = l === 5 ? 191 : 225;
      glow(c, gx, 71, 77, 73, red, 0.23 + 0.19 * sin(f * TAU) + strike * 0.56);
      rim(c, gx, 71, 26, f * TAU, 1.8, 4, '#ffec9c', 0.92);
      for (let i = 0; i < 4; i++) {
        const a = f * TAU + i * PI * 0.5;
        glow(c, gx + cos(a) * 42, 71 + sin(a) * 42, 24, 8, gold, 0.64 + strike, a);
      }
    }
    if (l >= 4) {
      flow(
        c,
        l === 5
          ? 'M263 81C317 110 327 67 378 86S455 61 509 72S574 52 655 27'
          : 'M322 83C379 97 383 73 430 84S507 60 548 68S607 72 673 32',
        cycle(t, 1.53),
        9,
        gold,
        0.93,
        100
      );
      glow(c, 493, 67, 235, 41, gold, 0.14 + strike * 0.67, -0.1);
    }
    if (l === 5) {
      const b = bell(f, 0.66, 0.135) + strike;
      glow(c, 550, 70, 72, 48, gold, 0.28 + b * 0.68);
      glint(c, 546, 62, 39, sun, b * 0.86);
      glint(c, 680, 12, 54, sun, bell(f, 0.96, 0.04) + strike * 0.65, -0.43);
    }
  });

  // Sawed-off shotgun. Light rolls over three staggered rows of scales,
  // then the eye narrows. The brass shell ends pulse as the breech closes.
  register('doublebarrel', 696, 300, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 2.77),
      blink = bell(f, 0.74, 0.025);
    if (l === 1) {
      sweep(c, 'M331 32H670V76H331Z', 239 + 492 * f, 50, 68, snow, 0.52);
      return;
    }
    const y = l === 5 ? 0 : -11;
    c.save();
    c.translate(0, y);
    flow(c, 'M38 228Q-7 316 120 284Q171 258 105 264', cycle(t, 2.1), 5, mint, 0.88, 40);
    if (l >= 3) {
      const field = 'M467 83H647L614 130L474 144L464 113Z';
      c.save();
      c.clip(shape(field));
      const crest = 480 + 167 * cycle(t, 1.66);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4; i++) {
          const x = 474 + 56 * i + (j % 2 ? 0 : 26),
            v = 78 + 21 * j;
          const k = bell(x, crest - 9 * j, 35) + kick * 0.62 + feed * 0.32;
          if (k < 0.04) continue;
          c.save();
          c.translate(x, v);
          fill(c, 'M-27 -12L0 0L27 -12L0 -23Z', '#60ffc3', 0.52 * k);
          stroke(c, 'M-25 -12L0 0L24 -12', '#c9ffba', small ? 6 : 3, k);
          c.restore();
        }
      glow(c, crest, 101, 69, 85, mint, 0.48 + kick * 0.46);
      c.restore();
    }
    if (l >= 4)
      for (let i = 0; i < 3; i++) {
        const a = bell(f, 0.11 + i * 0.09, 0.055) + feed * 0.84;
        glint(c, 145 + i * 43, 46 - i * 11, 26, gold, a, -0.24);
      }
    c.restore();
    if (l === 5) {
      const eye = 'M319 45L340 38Q370 35 404 59Q365 85 319 45Z';
      c.save();
      c.clip(shape(eye));
      glow(c, 363, 54, 45, 34, red, 0.42 + sin(f * TAU) * 0.15 + kick);
      c.save();
      c.translate(361 + sin(f * TAU) * 4, 54);
      c.scale(1 - 0.48 * kick, 1);
      fill(c, 'M0 -16Q12 -10 1 16Q-12 0 0 -16Z', '#160e08');
      dot(c, -6, -8, 3.8, '#fff6b8');
      c.restore();
      c.fillStyle = '#13522d';
      c.fillRect(313, 26, 97, 47 * blink);
      c.restore();
      glow(c, 361, 52, 78, 50, red, (1 - blink) * (0.23 + 0.61 * kick));
      glint(c, 354, 46, 19, gold, (1 - blink) * (0.33 + 0.58 * bell(f, 0.55, 0.09) + kick));
      flow(c, 'M361 106Q371 132 360 151', cycle(t, 2.77, 0.27), 5, snow, 0.72, 20);
    }
  });

  // MP5. Charge travels through the lightning-shaped stock and magazine
  // windows. On the final pair the two counters fire out of phase.
  register('mp5', 696, 340, (c, { l, t, kick, feed, hot, p, capacity }) => {
    const f = cycle(t, 1.52);
    if (l === 1) {
      flow(c, 'M173 69H279', f, 6, snow, 0.76, 47);
      return;
    }
    const last = l === 5;
    const k = last ? 0 : l === 4 ? 1 : 2;
    const stock = last ? 'M43 171L70 145L41 130L80 115L47 95' : 'M39 170L65 148L38 131L75 116L43 97';
    flow(c, stock, clamp(f * 2.7), 8, green, 0.88, 51);
    glow(c, 56, 131, 39, 73, green, 0.17 + 0.18 * hot + 0.1 * sin(f * TAU));
    if (l >= 3) {
      const windows = last
        ? [
            [407, 304],
            [388, 277],
            [380, 252],
            [370, 226],
            [364, 202],
          ]
        : [
            [388 - 8 * k, 308],
            [368 - 8 * k, 280],
            [355 - 9 * k, 254],
            [346 - 7 * k, 226],
            [340 - 7 * k, 199],
          ];
      const ammo = p?.mags?.mp5;
      const charge = !capacity || ammo == null ? 1 : clamp(ammo / capacity);
      for (const [j, [x, y]] of windows.entries()) {
        const light = bell(f, 0.07 + j * 0.09, 0.064) + feed * 0.8 + kick * 0.48;
        if (j / 5 >= charge && !feed) {
          glow(c, x, y, 26, 13, red, 0.34, -0.24);
        } else {
          glow(c, x, y, 28, 13, green, 0.35 + 0.6 * light, -0.24);
          glow(c, x, y - 2, 19, 6, snow, 0.85 * light, -0.24);
        }
      }
    }
    if (last) {
      flow(c, 'M170 100L196 79L289 83L333 68L323 84L380 80', clamp((f - 0.25) * 2.1), 11, green, 0.97, 83);
      glow(c, 269, 87, 135, 45, green, 0.2 + 0.43 * kick + bell(f, 0.53, 0.1) * 0.22);
    }
    if (l >= 4) {
      const wire = last ? 'M458 160L484 192H545L562 176' : 'M429 160L455 192H510L526 176';
      flow(c, wire, clamp((f - 0.55) * 2.45), 7, green, 0.9, 50);
      glow(c, last ? 509 : 485, 143, 89, 20, green, 0.15 + 0.42 * kick);
    }
    if (last) glow(c, 666, 111, 15, 51, green, hot * 0.75 + bell(f, 0.86, 0.084) * 0.75);
  });

  // AK. A firebird ignites from the curved magazine, not the muzzle.
  register('ak47', 696, 238, (c, { l, t, kick, hot, feed, small }) => {
    const f = cycle(t, 2.09);
    if (l === 1) {
      flow(c, 'M211 50L230 30H354', f, 5, snow, 0.75, 56);
      return;
    }
    if (l <= 3) {
      flow(c, 'M439 50Q470 22 510 43L539 32', f, 6, gold, 0.78, 40);
      if (l === 3)
        for (let j = 0; j < 3; j++)
          glint(c, 100 + 30 * j, 66 - j * 4, 18, gold, bell(f, 0.24 + j * 0.16, 0.064) + kick * 0.42);
      return;
    }
    const ready = feed * 0.7 + kick * 0.46;
    flow(c, 'M391 197Q343 165 317 111', cycle(t, 1.63), 8, gold, 0.93, 55);
    flow(c, 'M413 182Q377 155 350 115', cycle(t, 1.63, 0.24), 7, red, 0.96, 53);
    glow(c, 365, 160, 40, 86, red, 0.19 + ready, -0.69);
    glint(c, 432, 182, 32, gold, feed + bell(f, 0.13, 0.06));
    if (l === 4) {
      flow(c, 'M430 62Q479 34 525 60', f, 8, gold, 0.84, 36);
      return;
    }
    const blaze = cycle(t, 1.85);
    for (const [j, d] of ['M370 12L437 31L480 24', 'M338 33L442 56L480 45', 'M393 66L432 88L502 58'].entries()) {
      const u = frac(blaze + j * 0.22);
      flow(c, d, u, 10, j === 2 ? red : gold, 0.96, 45);
    }
    glow(c, 435, 50, 133, 61, red, 0.25 + 0.28 * hot + 0.11 * sin(t * 9));
    glint(c, 509, 38, 34, gold, 0.35 + kick + bell(blaze, 0.84, 0.085));
    const count = small ? 3 : 8;
    for (let i = 0; i < count; i++) {
      const u = frac(blaze * 2 + i * 0.618),
        a = sin(PI * u) ** 1.4;
      const x = 441 - 119 * u - (i % 3) * 13,
        y = 33 + 10 * (i % 4) - 59 * u - 9 * cos(t * 6 + i);
      glow(c, x, y, 19, 7, red, a * 0.81, 0.38);
      dot(c, x, y, (small ? 4.7 : 2.9) * a, '#ffe074', a);
    }
  });

  // M4A1. The two painted return arrows turn around a fixed amber stone.
  register('m4laser', 696, 327, (c, { l, t, kick, feed, reload, img }) => {
    const f = cycle(t, 2.04);
    if (l === 1) {
      flow(c, 'M266 52H342', f, 6, blue, 0.78, 38);
      return;
    }
    flow(c, 'M49 159L52 210L133 150L54 150L47 156', cycle(t, 2.08), 6, ice, 0.87, 65);
    if (l >= 3) {
      for (let j = 0; j < 3; j++) {
        const a = bell(f, 0.63 + j * 0.117, 0.084) + 0.48 * kick;
        glow(c, 439 + j * 38, 153, 41, 20, blue, a);
        c.save();
        c.translate(439 + j * 38, 152);
        stroke(c, 'M-17 -5L0 4L18 -8', '#a7faff', 3.1, a);
        c.restore();
      }
    }
    if (l === 4) {
      flow(c, 'M372 207Q367 151 302 194', f, 10, ice, 0.94, 62);
      return;
    }
    if (l === 5) {
      const a = -t * 1.35 - reload * TAU - 0.22 * kick;
      bearing(c, img, 696, 327, 334, 198, 36.3, a, 16.9);
      for (let i = 0; i < 2; i++) {
        const q = a + PI * i;
        rim(c, 334, 198, 41, q, 1.5, 4, '#67dfff', 0.92);
        glow(c, 334 + cos(q) * 39, 198 + sin(q) * 39, 33, 27, blue, 0.85);
      }
      glint(c, 334, 197, 35, gold, 0.23 + 0.57 * bell(f, 0.51, 0.092) + feed + kick * 0.67);
      glow(c, 334, 197, 85, 80, blue, 0.14 + 0.41 * feed + 0.41 * kick);
      flow(c, 'M224 97L246 94L263 74H365L377 94', frac(f + 0.4), 6, ice, 0.72, 60);
    }
  });

  // Track continuous rotation per player. Raising the RPM changes velocity
  // without resetting the chain or the flywheel on the next shot.
  const drives = new WeakMap();
  function rotation(p, id, t, hot, idle, extra) {
    if (!p) return t * idle + extra * (t * 0.32 - 0.14 * sin((t * TAU) / 3.2));
    let state = drives.get(p);
    if (!state || state.id !== id || t < state.t) {
      state = { id, t, a: t * idle };
      drives.set(p, state);
    }
    const dt = min(0.08, t - state.t);
    state.t = t;
    state.a += dt * (idle + hot * extra);
    return state.a;
  }

  // The bar and case stay put. Replace only the outline of the stationary
  // teeth with links at equal distances along a continuous rounded track.
  register('chainsaw', 696, 311, (c, { l, t, kick, feed, hot, p, img, small }) => {
    const v = l <= 3,
      y = l === 1 ? 194 : v ? 193 : 174,
      x = l === 1 ? 610 : l === 5 ? 637 : 619;
    const r = l === 1 ? 56 : l === 5 ? 51 : 55,
      slope = l === 1 ? 0.036 : 0.031;
    const root = l === 1 ? 346 : 350,
      run = x - root;
    const angle = rotation(p, 'chainsaw', t, hot, 1.58, 5.6);
    c.save();
    const outline = new Path2D();
    outline.moveTo(0, 0);
    outline.lineTo(root, 0);
    outline.lineTo(root, y - r + slope * run - 4);
    outline.lineTo(x, y - r - 4);
    outline.arc(x, y, r + 4, -PI / 2, PI / 2);
    outline.lineTo(root, y + r + 4 + slope * run);
    outline.lineTo(root, 311);
    outline.lineTo(0, 311);
    outline.closePath();
    c.clip(outline);
    c.drawImage(img, 0, 0, 696, 311);
    c.restore();
    const length = 2 * run + PI * r,
      count = 14,
      pitch = length / count;
    const offset = frac(angle * 1.6) * pitch;
    for (let i = 0; i < count; i++) {
      const s = i * pitch + offset;
      let tx, ty, dir;
      if (s < run) {
        tx = root + s;
        ty = y - r + (x - tx) * slope;
        dir = -slope;
      } else if (s < run + PI * r) {
        dir = (s - run) / r;
        tx = x + r * sin(dir);
        ty = y - r * cos(dir);
      } else {
        tx = x - (s - run - PI * r);
        ty = y + r + (x - tx) * slope;
        dir = PI - slope;
      }
      const k = min(1, (length - s) / 22, s / 22);
      c.save();
      c.translate(tx, ty);
      c.rotate(dir);
      c.scale(k, k);
      const tooth = 'M-17 1Q-9 -10 -18 -23Q11 -20 17 0Z';
      fill(c, tooth, i % 2 ? '#756c6d' : '#827d80');
      fill(c, 'M-16 -22Q5 -19 13 -4L7 -7L1 -13L-12 -17Z', '#eee5d9');
      fill(c, 'M-13 0Q-7 -12 -13 -18L2 -3L15 0Z', '#39363b');
      stroke(c, tooth, '#110e13', 3.3);
      if (!small) stroke(c, 'M-14 -20Q2 -17 10 -7', '#fff6ef', 1.8);
      c.restore();
    }
    const f = cycle(t, 1.32);
    if (l >= 3) {
      const cx = l === 5 ? 281 : 284,
        cy = l === 3 ? 232 : l === 5 ? 203 : 204;
      c.save();
      c.translate(cx, cy);
      const disk = new Path2D();
      disk.arc(0, 0, 49, 0, TAU);
      c.clip(disk);
      c.rotate(angle);
      dot(c, 0, 0, 51, '#f35013');
      for (let j = 0; j < 10; j++) {
        c.rotate(TAU / 10);
        fill(c, 'M8 16C31 23 43 12 42 3C34 15 24 19 8 16Z', '#31140e');
        fill(c, 'M16 12C24 10 34 8 36 -7Q52 0 42 9Q32 17 16 12Z', '#180f11');
      }
      c.restore();
      for (const [bx, by] of [
        [cx, cy - 35],
        [cx - 51, cy + 27],
        [cx + 47, cy + 26],
      ]) {
        c.save();
        c.beginPath();
        c.arc(bx, by, 11.8, 0, TAU);
        c.clip();
        c.drawImage(img, 0, 0, 696, 311);
        c.restore();
      }
      glow(c, cx, cy, 78, 67, red, 0.11 + hot * 0.43);
    }
    if (l >= 4) glow(c, 254, 283, 50, 12, gold, 0.3 + 0.36 * feed + 0.42 * hot);
    if (l === 5) {
      const rip = 'M360 216L451 187L429 203L555 160L543 173L612 147';
      flow(c, rip, f, 6, gold, 0.72 + 0.26 * hot, 66);
      for (const [i, [sx, sy]] of [
        [424, 186],
        [600, 161],
        [604, 204],
      ].entries())
        glint(c, sx, sy, 26, sun, bell(f, 0.21 + i * 0.25, 0.068) + 0.37 * kick, -0.66);
    } else flow(c, v ? 'M359 173L587 163' : 'M359 150L589 141', f, 5, snow, 0.73, 54);
  });

  // SPAS-12. Brass heads count across the shell carrier. The vented
  // shroud gives a short, fading heat signature after cycling.
  register('spas12', 696, 226, (c, { l, t, kick, feed, reload }) => {
    const v = l === 5,
      n = l < 3 ? 3 : 5;
    const x = v ? 296 : l === 1 ? 202 : l === 2 ? 183 : 143,
      y = v ? 46 : l === 1 ? 43 : 56;
    const pitch = v ? 30 : l === 1 ? 35 : 42;
    const f = cycle(t, 2.38);
    for (let j = 0; j < n; j++) {
      const r = bell(f, 0.11 + 0.105 * j, 0.059) + bell(reload, 0.14 + 0.144 * j, 0.082);
      const z = x + j * pitch;
      glow(c, z, y, 23, 17, gold, 0.7 * r + 0.24 * kick);
      glint(c, z - 5, y - 3, 17, sun, r * 0.93);
    }
    if (l >= 2) {
      const first = v ? 487 : 371,
        spacing = v ? 28.6 : 40;
      for (let j = 0; j < (v ? 6 : 7); j++) {
        const a = kick * 0.68 + bell(f, 0.59 + 0.05 * j, 0.06) * 0.57;
        glow(c, first + j * spacing, v ? 47 : 57, 18, 14, red, a);
      }
    }
    if (l >= 4) {
      for (let j = 0; j < 3; j++) {
        const k = bell(f, 0.53 + j * 0.122, 0.103);
        glow(c, (v ? 511 : 441) + j * (v ? 44 : 62), v ? 112 : 120, 13, 35, sun, 0.38 * k + 0.45 * feed, 0.14);
      }
      glow(c, 666, 117, 15, 37, red, 0.36 + 0.47 * kick);
    }
  });

  // Crossbow. Gold travels down the cocked string, through the shaft and
  // into the amber head. The jewel flashes on release.
  register('crossbow', 696, 261, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 2.2);
    if (l === 1) {
      glow(c, 655, 98, 57, 38, gold, 0.37 + 0.22 * sin(t * 6) + kick);
      glint(c, 666, 98, 29, sun, bell(f, 0.73, 0.079));
      return;
    }
    const last = l === 5;
    const shaft = last ? 'M226 115H475' : 'M237 119H483';
    const line = last ? 'M388 34L316 80' : 'M407 39L329 81';
    flow(c, line, clamp(f * 3), 4, sun, 0.87, 26);
    flow(c, last ? 'M391 233L278 156' : 'M400 236L290 156', clamp(f * 3), 4, sun, 0.88, 40);
    flow(c, shaft, clamp(f * 2.35 - 0.46), 7, gold, 1, 86);
    if (l >= 4) {
      const x = last ? 494 : 520;
      glow(c, x, 129, 53, 52, mint, 0.21 + bell(f, 0.62, 0.066) * 0.76 + kick * 0.61);
      glint(c, x - 4, 120, 23, ice, bell(f, 0.65, 0.062) + feed * 0.6);
    }
    const hit = bell(f, 0.78, 0.135),
      energy = hit + kick + 0.75 * feed;
    glow(c, 635, 120, last ? 87 : 49, last ? 68 : 32, gold, 0.25 + 0.54 * energy);
    glint(c, 675, 120, small ? 51 : 35, sun, 0.82 * energy);
    if (last) {
      sweep(c, 'M574 123L606 80L680 118L608 165Z', 537 + 193 * clamp((f - 0.52) * 2.5), 121, 32, sun, 0.84);
      flow(c, 'M613 94L593 123L609 137L597 153', frac(f + 0.14), 5, sun, 0.86, 25);
      glint(c, 558, 116, 22, mint, hit);
    }
  });

  // Flame projector. The pilot light flickers in the bell, the gauge
  // responds to fuel draw and the two reservoirs equalize in succession.
  register('flamer', 696, 256, (c, { l, t, kick, hot, feed, small }) => {
    const f = cycle(t, 2.38),
      fire = 0.45 + 0.14 * sin(t * 11) + 0.09 * sin(t * 19) + 0.06 * sin(t * 7) + hot * 0.35;
    const sy = l === 1 ? 56 : l < 4 ? 51 : 65;
    if (l >= 2) {
      const x = l === 5 ? 225 : 230,
        y = 125;
      c.save();
      c.translate(x, y);
      dot(c, 0, 0, 11.9, '#f9efce');
      c.rotate(-0.53 + 0.76 * hot - 0.54 * feed + 0.11 * sin(t * 8));
      stroke(c, 'M-5 0H12', '#a51312', 2.55);
      dot(c, 0, 0, 2.7, '#31180c');
      c.restore();
      glow(c, x, y, 23, 23, gold, 0.12 + 0.5 * hot);
      const tanks = l === 5 ? [141, 195] : [162];
      for (const [j, cy] of tanks.entries()) {
        const a = frac(f + j * 0.45),
          z = 304 + 153 * a;
        glow(c, z, cy, 54, 24, red, sin(PI * a) * 0.69 + 0.25 * feed);
        glow(c, z, cy - 9, 24, 4, sun, sin(PI * a) * 0.79);
      }
    }
    if (l >= 4) {
      for (const [i, [x, y]] of [
        [607, 40],
        [610, 70],
        [611, 96],
      ].entries()) {
        glow(c, x, y, 39, 19, gold, 0.25 + fire * 0.47 + 0.23 * sin(t * 8 + i), -0.43 + i * 0.42);
      }
      glow(c, 660, 65, 58, 87, red, 0.54 * fire);
    }
    const cx = l === 1 ? 690 : l < 4 ? 686 : 675;
    glow(c, cx, sy, 69, 55, red, fire + 0.1);
    glow(c, cx + 3, sy, 34 + 19 * fire, 31, gold, fire);
    c.save();
    c.translate(cx, sy);
    c.scale(0.75 + 0.56 * fire, 0.55 + 0.59 * fire);
    c.rotate(-0.13 + 0.14 * sin(t * 10));
    fill(c, 'M-6 10Q-3 -9 12 -14Q9 -5 22 -6Q32 -7 33 -21Q39 -3 24 6Q25 12 34 9Q18 20 -6 10Z', '#ff7420', 0.87);
    fill(c, 'M-3 6Q4 -8 16 0L25 -3Q14 12 -3 6Z', '#fff2a1');
    c.restore();
    if (!small && l >= 4)
      for (let j = 0; j < 4; j++) {
        const u = frac(f * 3 + j * 0.31),
          r = sin(PI * u);
        glow(c, cx + 14 + 36 * u, sy - 7 - 43 * u * u - 7 * j, 8 * r, 4 * r, gold, 0.92 * r, -0.5);
      }
  });

  // SCAR. The honeycomb cells fill out from the centre, then hand the
  // pulse off to the overlapping plates of the armadillo shell.
  register('scar', 696, 241, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 2.52);
    if (l === 1) {
      flow(c, 'M223 72H392', f, 6, sun, 0.61, 65);
      return;
    }
    glow(c, 101, 93, 42, 13, gold, 0.27 + 0.56 * bell(f, 0.09, 0.07) + feed * 0.58);
    flow(c, 'M77 98L90 88H122', cycle(t, 2.52, 0.1), 5, sun, 0.65, 23);
    if (l >= 3) {
      for (let j = 0; j < 3; j++) {
        const a = bell(f, 0.32 + j * 0.142, 0.094) + kick * 0.73 + feed * 0.32;
        const x = (l === 5 ? 389 : 393) + 43 * j;
        c.save();
        c.translate(x, 82);
        glow(c, 0, 0, 31, 34, gold, 0.12 + a * 0.68);
        const cell = 'M-17 0L-9 -14H9L17 0L9 14H-9Z';
        stroke(c, cell, '#ffec88', small ? 4.6 : 2.4, a);
        c.scale(0.27 + 0.66 * clamp(a), 0.27 + 0.66 * clamp(a));
        fill(c, cell, '#fffebe', a * 0.8);
        c.restore();
      }
    }
    if (l >= 4) flow(c, 'M179 127L201 133L222 126L268 142Q284 114 310 117', frac(f + 0.2), 6, gold, 0.9, 45);
    if (l === 5) {
      for (const [j, d] of [
        'M172 52Q184 24 204 15',
        'M226 52Q238 25 268 10',
        'M310 42L343 10',
        'M360 47L410 14',
      ].entries()) {
        const a = bell(f, 0.55 + 0.088 * j, 0.074) + 0.36 * kick;
        stroke(c, d, '#fff1a1', 5.5, a);
        glow(c, 183 + 65 * j, 31, 43, 19, gold, a * 0.82, -0.76);
      }
      sweep(
        c,
        'M204 49L262 8H345L307 41ZM326 40L365 8H407L360 45ZM377 50L428 10H464L426 46Z',
        113 + 419 * f,
        32,
        55,
        sun,
        0.58
      );
    }
  });

  // Cryo. The frozen jewel is faceted, while the coolant below it remains
  // liquid. Displace the meniscus and bubbles inside the reservoir only.
  register('cryo', 696, 232, (c, { l, t, kick, hot, feed, small }) => {
    const f = cycle(t, 2.48);
    if (l === 1) {
      glow(c, 391 + 55 * f, 100, 102, 45, ice, 0.29 + 0.35 * hot + 0.23 * sin(f * PI));
      flow(c, 'M362 91H444', f, 6, snow, 0.95, 39);
      return;
    }
    const y = l === 2 ? 9 : 0;
    c.save();
    c.translate(l === 2 ? -5 : 0, y);
    sweep(c, 'M321 94L366 70H446L480 96L447 123H345L319 105Z', 290 + 234 * f, 95, 41, ice, 0.9);
    glint(c, 443, 71, 35, ice, bell(f, 0.68, 0.07) + kick);
    glow(c, 401, 96, 112, 62, ice, 0.16 + 0.15 * sin(t * 4) + 0.48 * feed + 0.49 * kick);
    c.restore();
    if (l >= 3) {
      c.save();
      c.clip(shape('M323 193Q327 170 359 168L422 168Q451 169 458 193Q457 213 438 216H342Q322 211 323 193Z'));
      c.fillStyle = linear(c, 0, 165, 0, 219, [
        [0, '#2c638c'],
        [0.47, '#062d52'],
        [0.51, '#087397'],
        [1, '#16d1e5'],
      ]);
      c.fillRect(319, 160, 148, 62);
      const water = new Path2D();
      for (let x = 320; x < 465; x += 5) {
        const h = 191 + 2.7 * sin(x * 0.084 - t * 4.2) + 2 * cos(x * 0.021 + t * 3) + 9 * feed + 3 * hot;
        water.lineTo(x, h);
      }
      stroke(c, water, '#abfdff', 2.4, 0.95);
      for (const [j, [cx, cy, r]] of [
        [354, 198, 13.4],
        [388, 183, 10],
        [424, 196, 16.3],
      ].entries()) {
        const x = cx + 3 * cos(t * 2.52 + j),
          yy = cy + 4 * sin(t * 3.1 + j) - hot * 6;
        dot(c, x, yy, r, '#41e9ff', 0.27);
        glow(c, x, yy + r * 0.48, r * 1.6, r, ice, 0.73);
        rim(c, x, yy, r, 0, TAU, 1.9, '#94faff');
        rim(c, x, yy, r - 1, PI, 1.95, 2, '#eeffff');
        dot(c, x - r * 0.4, yy - r * 0.53, r * 0.19, '#fff');
      }
      c.restore();
    }
    if (l >= 4)
      for (let j = 0; j < 3; j++) {
        const q = bell(f, 0.35 + j * 0.17, 0.119);
        glow(c, 512 + j * 31, 61, 24, 57, ice, q * 0.76 + 0.23 * hot, 0.43);
      }
    if (l === 5) {
      flow(c, 'M17 133L44 88L92 78L121 53L189 38L225 42', f, 5, snow, 0.9, 83);
      const shards = [
        [648, 32],
        [676, 53],
        [685, 103],
        [651, 171],
      ];
      for (const [j, [x, y]] of shards.entries()) {
        const k = bell(f, 0.24 + j * 0.162, 0.066) + kick * 0.52;
        glint(c, x, y, 29, ice, k, -0.66 + j * 0.26);
      }
      glow(c, 632, 104, 101, 120, blue, 0.27 + 0.39 * hot);
      const n = small ? 3 : 9;
      for (let j = 0; j < n; j++) {
        const u = frac(f * 2 + j * 0.612),
          k = sin(PI * u);
        const x = 589 + j * 11 + 23 * sin(5 * u + j),
          y = 109 + 128 * u + (j % 3) * 10;
        star(c, x, y, (small ? 10 : 7) * k, ice, k * 0.93, u * 2, 0.87);
      }
    }
  });

  // CheyTac. A narrow reflection crosses the convex objective. The four
  // points on the receiver converge just before the lens catches the light.
  register('sniper', 696, 211, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 3.54);
    const x = l >= 3 ? 399 : 368,
      y = l >= 3 ? 37 : 33;
    if (l < 3) {
      sweep(c, 'M279 26L356 16L366 23V45L344 51L300 43L284 40Z', 251 + 168 * f, y, 26, snow, l === 1 ? 0.42 : 0.76);
      flow(c, 'M194 106L225 104L237 96L306 96', f, 5, snow, 0.81, 40);
      return;
    }
    const peak = bell(f, 0.61, 0.039) + kick * 0.67;
    c.save();
    c.beginPath();
    c.ellipse(x, y, 8, 25, -0.04, 0, TAU);
    c.clip();
    const u = clamp((f - 0.28) * 1.6);
    c.fillStyle = linear(c, 0, 12, 0, 64, [
      [0, '#b7fcff'],
      [0.46, '#09ade0'],
      [1, '#045699'],
    ]);
    c.fillRect(x - 11, 9, 22, 57);
    glow(c, x + 3, y + 22 - 52 * u, 13, 20, ice, 0.72);
    c.translate(x, y + 30 - 63 * u);
    c.rotate(-0.43);
    c.fillStyle = '#edffff';
    c.fillRect(-21, -3, 42, 6);
    c.restore();
    glint(c, x, y - 6, small ? 57 : 41, ice, peak, -0.015);
    glow(c, x, y, 24, 53, blue, 0.18 + 0.57 * peak);
    if (l >= 4) flow(c, 'M452 145L540 168', cycle(t, 3.54, 0.4), 4, gold, 0.83, 26);
    if (l === 5) {
      const a = bell(f, 0.4, 0.119) + 0.39 * feed;
      glow(c, 270, 132, 51, 39, gold, 0.17 + 0.62 * a);
      for (let j = 0; j < 4; j++) {
        const angle = PI * 0.5 * j;
        const dist = 5 + (1 - clamp(a)) * (j % 2 ? 14 : 22);
        glow(c, 269 + dist * cos(angle), 132 + dist * sin(angle), 14, 6, sun, 0.92 * a, angle);
      }
      star(c, 269, 132, 27, sun, a * 0.98, 0.02, 0.72);
      flow(c, 'M343 111L438 110L457 102', f, 5, snow, 0.87, 40);
    }
  });

  // Signal launcher. A fuse follows the embroidered knot into three
  // chambers, then passes to the star and the flare inside the bell.
  register('grenadelauncher', 696, 221, (c, { l, t, feed, kick, reload }) => {
    const f = cycle(t, 2.63),
      jolt = kick * 0.64 + feed * 0.24;
    if (l >= 3) {
      flow(
        c,
        'M55 138Q97 130 127 106C156 86 137 156 103 126C43 71 52 163 80 136L108 110L139 113',
        frac(f + 0.21),
        5,
        sun,
        0.94,
        34
      );
    }
    if (l < 5) {
      const x = l === 1 ? 379 : 387;
      const cy = l === 1 ? 116 : 109;
      for (let i = 0; i < 3; i++) {
        const a = bell(f, 0.19 + i * 0.21, 0.09) + jolt;
        glow(c, x, cy + (i - 1) * 30, 39, 13, gold, 0.86 * a);
      }
      if (l >= 2) glint(c, 387, 25, 26, gold, bell(f, 0.69, 0.077) + kick);
      return;
    }
    for (let i = 0; i < 3; i++) {
      const y = 70 + i * 35,
        r = bell(f, 0.22 + i * 0.147, 0.087);
      const a = 0.43 + 0.53 * cos(TAU * (f - i * 0.145)) ** 2;
      c.save();
      c.translate(382, y);
      fill(c, 'M-21 -8H20V8H-21Z', '#863002', 0.76 * (1 - r) * (1 - jolt));
      const d = new Path2D();
      d.moveTo(-14, -1);
      d.lineTo(14, -1);
      stroke(c, d, '#fff1a5', 4, a * (0.19 + jolt + r));
      glow(c, 0, 0, 44, 21, gold, 0.18 + r * 0.9 + bell(reload, 0.23 + i * 0.23, 0.094) + kick * 0.55);
      c.restore();
    }
    const blast = bell(f, 0.82, 0.078) + kick;
    glint(c, 590, 95, 36, gold, bell(f, 0.69, 0.08) + jolt, 0);
    glow(c, 674, 81, 27, 64, red, 0.2 + 0.72 * blast);
    glow(c, 676, 82, 12, 31, sun, blast);
    flow(c, 'M671 49Q683 75 674 112', f, 5, gold, 0.88, 27);
  });

  // Reuse the painted metal inside a circular bearing and leave all of
  // its fasteners fixed to the housing.
  function bearing(c, img, w, h, x, y, r, angle, hub = 0) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    if (hub) c.arc(0, 0, hub, 0, TAU, true);
    c.clip('evenodd');
    c.rotate(angle);
    c.drawImage(img, -x, -y, w, h);
    c.restore();
  }

  register('m249', 696, 300, (c, { l, t, kick, hot, feed, p, img, small }) => {
    const f = cycle(t, 1.97);
    if (l < 3) {
      for (let j = 0; j < 4; j++)
        glow(c, 347, 145 - j * 15, 38, 10, gold, bell(f, 0.15 + j * 0.17, 0.08) + 0.45 * hot);
      return;
    }
    const a = rotation(p, 'm249', t, hot, 1.84, 5.4);
    if (l === 5) {
      const loop =
        'M335 136C359 113 376 103 396 103C443 103 446 165 398 165C357 165 314 104 271 104C223 104 222 166 271 166C291 166 313 155 335 136Z';
      bearing(c, img, 696, 300, 275, 135, 27, -a, 12);
      bearing(c, img, 696, 300, 398, 135, 26, a, 12);
      const n = small ? 12 : 18;
      for (let j = 0; j < n; j++) {
        const u = frac(a / TAU + j / n),
          [x, y] = along(loop, u);
        const [tx, ty] = along(loop, frac(u + 0.009));
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(ty - y, tx - x));
        stroke(c, 'M-5 0H5', '#5f310c', 6, 0.85);
        stroke(c, 'M-4 -1H5', '#ffd46e', 2.9, 0.95);
        c.restore();
      }
      flow(c, loop, frac(a / TAU), 7, sun, 0.94, 54);
      glow(c, 335, 136, 35, 28, gold, 0.12 + 0.5 * kick + 0.4 * feed);
    }
    const rounds =
      l === 5
        ? [
            [269, 183],
            [283, 188],
            [302, 191],
            [321, 188],
            [340, 183],
          ]
        : [
            [259, 147],
            [274, 159],
            [293, 164],
            [316, 163],
            [340, 148],
            [354, 136],
            [360, 118],
            [354, 101],
          ];
    for (let i = 0; i < rounds.length; i++) {
      const [x, y] = rounds[i],
        pulse = bell(frac(f + 0.28), 0.08 + (0.81 * i) / rounds.length, 0.072);
      glint(c, x, y, 18, gold, pulse + 0.34 * feed + 0.26 * kick, 0.12);
    }
    if (l >= 4) glow(c, 318, 77, 32, 28, sun, 0.57 * bell(f, 0.51, 0.08) + feed * 0.36);
  });

  // M-134. A spinning flywheel drives offset highlights on the three barrels.
  // Shroud vents take on an orange cast as the barrel group spins up.
  register('minigun', 696, 318, (c, { l, t, hot, feed, kick, p, img }) => {
    const a = rotation(p, 'minigun', t, hot, 1.36, 8.65);
    const k = clamp(0.19 + hot * 0.67 + kick * 0.17);
    if (l >= 3) {
      bearing(c, img, 696, 318, 193, 240, 45, a, 16);
      glow(c, 193, 240, 68, 71, red, k * 0.72);
      rim(c, 193, 240, 43, a, 1.02, 4, '#ffb541', k);
      rim(c, 193, 240, 43, a + PI, 1.02, 4, '#ffb541', k);
    } else {
      flow(c, 'M136 114H225', cycle(t, 2.1), 5, snow, 0.73, 48);
    }
    for (let j = 0; j < 3; j++) {
      const y = (l === 1 ? 101 : 105) + j * (l === 1 ? 41 : 46);
      const u = frac(a * 0.44 - j / 3);
      if (l <= 3) {
        const d = new Path2D();
        d.moveTo(l === 1 ? 348 : 354, y - 12 + u * 24);
        d.lineTo(480, y - 12 + u * 24);
        stroke(c, d, '#fff6df', 5, 0.54 * sin(PI * u));
      } else {
        const x = 388 + j * 39;
        glow(c, x, y, 96, 12, gold, k * 0.36);
        const energy = bell(u, 0.42, 0.18) * 0.57 + hot * 0.59;
        glow(c, j === 1 ? 682 : 672, 105 + 45 * j, 16, 30, gold, energy);
      }
    }
    if (l >= 4) {
      const f = frac(a * 0.2);
      flow(c, 'M353 149H520', f, 7, l === 5 ? sun : red, 0.95, 68);
      for (let j = 0; j < 5; j++) {
        const p = bell(f, 0.13 + j * 0.17, 0.107) + k * 0.82;
        glow(c, 370 + 36 * j, 187, 13, 22, red, p, 0.47);
        if (l === 4 || j > 2) glow(c, 370 + 36 * j, 104, 13, 22, red, p, 0.47);
      }
    }
    if (l === 5) {
      for (const [x, y] of [
        [414, 69],
        [415, 119],
        [403, 204],
      ])
        glow(c, x, y, 69, 14, gold, 0.28 + k * 0.61);
      glow(c, 611, 150, 26, 76, gold, k + 0.42 * feed);
    }
  });

  // RPG. The three jewels light in turn, ending on the white star of the
  // capsule. The rear vents respond to the launch, not to idle motion.
  register('rpg', 696, 219, (c, { l, t, kick, feed, small }) => {
    const f = cycle(t, 2.78);
    if (l >= 3)
      for (let i = 0; i < 3; i++)
        glow(
          c,
          33,
          61 + 33 * i,
          32,
          15,
          red,
          0.19 + 0.67 * kick + 0.5 * bell(f, 0.07 + i * 0.092, 0.052),
          (i - 1) * -0.36
        );
    if (l < 4) {
      const y = l === 1 ? 90 : 91;
      flow(c, 'M546 82L582 72L667 88', f, 7, sun, 0.66, 44);
      glow(c, 599, y, 93, 49, red, 0.16 + 0.55 * kick + 0.17 * cos(f * TAU));
      return;
    }
    if (l === 4) {
      sweep(c, 'M544 80L589 65L636 75L680 94L637 113L581 121L546 111Z', 513 + 216 * f, 91, 36, gold, 0.77);
      glint(c, 523, 86, 26, sun, 0.67 * feed + bell(f, 0.24, 0.062) + kick * 0.5);
      return;
    }
    const charge = bell(f, 0.81, 0.095) + kick * 0.56;
    glow(c, 603, 91, 102, 97, red, 0.16 + charge * 0.41 + 0.14 * feed);
    for (const [i, [x, y]] of [
      [601, 41],
      [607, 91],
      [604, 143],
    ].entries()) {
      const a = bell(f, 0.31 + i * 0.155, 0.09) + 0.53 * kick + 0.45 * feed;
      glow(c, x, y, 31, 31, gold, a);
      star(c, x, y, 18, sun, a * 0.95, 0.26, 0.84);
    }
    flow(c, 'M539 117Q551 97 583 84', frac(f + 0.11), 7, sun, 0.78, 27);
    glint(c, 652, 79, small ? 48 : 38, sun, 0.15 + charge);
    if (kick > 0.05) {
      for (let j = 0; j < 4; j++) {
        const u = 1 - kick,
          y = 92 + (j - 1.5) * (12 + 25 * u);
        glow(c, 14 - u * (48 + j * 4), y, 34 * kick, 8, gold, kick, (j - 1.5) * 0.24);
      }
    }
  });

  // Electrical arcs keep both contacts fixed. Mix a slow bend with short
  // irregular branches, so paused frames and slow motion are deterministic.
  function arc(c, x, y, tx, ty, t, noise, w, alpha) {
    const dx = tx - x,
      dy = ty - y,
      n = max(1, Math.hypot(dx, dy));
    const a = dy / n,
      b = -dx / n;
    const d = new Path2D();
    d.moveTo(x, y);
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      const shift =
        sin(PI * u) *
        noise *
        (0.56 * sin(17 * u + 13 * t) + 0.47 * sin(32 * u - 15 * t) + 0.34 * sin(9 * u + 5 * t));
      d.lineTo(x + u * dx + a * shift, y + u * dy + b * shift);
    }
    d.lineTo(tx, ty);
    stroke(c, d, '#035bde', w * 3, 0.34 * alpha);
    stroke(c, d, '#0bfcff', w * 1.52, 0.83 * alpha);
    stroke(c, d, '#f1ffff', w * 0.65, alpha);
  }
  function discharge(c, x, y, r, t, hot, small) {
    const count = small ? 3 : 6;
    for (let j = 0; j < count; j++) {
      const a = (j * TAU) / count + sin(t * 3 + j) * 0.26 + t * 0.71;
      arc(c, x, y, x + r * cos(a), y + r * sin(a), t + 0.77 * j, r * 0.32, small ? 3.7 : 2.7, 0.91);
    }
    glow(c, x, y, r * 2.35, r * 2.35, blue, 0.56 + hot * 0.33);
    glow(c, x, y, r * 1.16, r * 1.16, ice, 0.65 + 0.16 * sin(t * 9) + hot * 0.38);
    star(c, x, y, r * (0.73 + 0.51 * hot), snow, 0.97, t * 0.56, 0.83);
  }
  register('tesla', 696, 262, (c, { l, t, kick, hot, small }) => {
    const f = cycle(t, 1.53);
    const x = [0, 386, 396, 395, 381, 381][l],
      y = [0, 100, 100, 129, 129, 129][l];
    const spacing = l === 1 ? 94 : l >= 4 ? 90 : 101;
    const extent = l === 1 ? 53 : 51;
    for (let j = 0; j < 3; j++) {
      const cx = x + spacing * j,
        power = bell(f, 0.16 + j * 0.242, 0.123);
      if (j !== 2)
        for (let k = -1; k <= 1; k++) {
          if (small && k === 0) continue;
          arc(
            c,
            cx + 22,
            y + extent * k,
            cx + spacing - 24,
            y + extent * k,
            t + j - 1.6 * k,
            9 + 7 * hot,
            small ? 5 : 3.3,
            0.74 + 0.18 * power
          );
        }
      glow(c, cx, y, 36, 101, blue, power * 0.47 + kick * 0.23);
      const sy = y + 66 * sin(t * 5.2 - j * 0.76);
      glow(c, cx, sy, 36, 24, ice, 0.43 + 0.26 * hot, -0.37);
      glow(c, cx - 3, sy - 1, 21, 6, snow, 0.52 + 0.2 * hot, -0.37);
    }
    if (l >= 3) {
      const offset = l === 3 ? 14 : 0;
      arc(c, 146 + offset, 11, 245 + offset, 11, t, 10, 3.8, 0.82);
      glow(c, 146 + offset, 13, 39, 39, ice, 0.31 + 0.45 * kick);
      glow(c, 245 + offset, 13, 39, 39, ice, 0.31 + 0.42 * kick);
    }
    if (l === 4) {
      arc(c, 672, 98, 672, 151, t + 1, 19, 6, 1);
      glow(c, 672, 125, 42, 63, ice, 0.34 + 0.43 * hot);
    }
    if (l === 5) {
      const power = bell(f, 0.86, 0.134);
      discharge(c, 77, 126, 17, t * 0.7, kick, small);
      arc(c, 665, 80, 665, 177, t + 1, 21, 5, 0.95);
      discharge(c, 664, 130, 27, t, hot + power * 0.47, small);
      if (!small) {
        arc(c, 636, 129, 666, 130, t, 8, 4, 0.89);
        for (let j = 0; j < 3; j++) {
          const u = frac(f + j / 3);
          arc(c, 661, 130, 665 + 36 * u, 130 + 51 * sin(j * 2.1 + t * 5), t - j, 9, 2.4, sin(u * PI) * 0.74);
        }
      }
    }
  });

  // Omega. The two filaments wind around the same sphere. Draw the far
  // halves first, the plasma core second and the near halves last.
  function plasmaCoil(c, phase, front, small) {
    const cx = 435,
      radius = 65,
      span = 144,
      start = 143;
    for (let j = -3; j <= 2; j++) {
      const angle = PI * j;
      const y = start + ((angle - phase) * span) / TAU;
      if (y > 258 || y + span < 18) continue;
      const near = j % 2 === 0;
      if (near !== front) continue;
      for (let side = 0; side < 2; side++) {
        const d = new Path2D(),
          count = small ? 11 : 22;
        for (let i = 0; i <= count; i++) {
          const u = i / count,
            a = angle + u * PI;
          const x = cx + radius * cos(a),
            sy = y + span * 0.5 * u + sin(a) * 11 + side * span * 0.5;
          if (i === 0) d.moveTo(x, sy);
          else d.lineTo(x, sy);
        }
        stroke(c, d, '#ff4407', near ? 31 : 24, near ? 0.48 : 0.29);
        stroke(c, d, near ? '#ff9b06' : '#dc4407', near ? 19 : 16);
        stroke(c, d, near ? '#ffec2d' : '#ff9907', near ? 12 : 9);
        stroke(c, d, near ? '#ffffdc' : '#ffe253', near ? 4 : 3, near ? 0.94 : 0.59);
      }
    }
  }
  register('plasma', 696, 383, (c, { l, t, kick, feed, hot, img, small }) => {
    const f = cycle(t, 2.09);
    if (l <= 2) {
      for (let j = 0; j < 2; j++) {
        const x = 410 + j * 68,
          y = 63 + 144 * frac(f * 2 + j * 0.4);
        glow(c, x + (y - 104) * 0.2, y, 42, 48, gold, 0.75);
        glow(c, x + 3 + (y - 104) * 0.2, y, 15, 34, sun, 0.86, -0.24);
      }
    } else {
      c.save();
      const cell =
        l === 5
          ? 'M341 83Q353 58 429 59Q496 58 519 80V210Q516 231 448 230L372 228Q352 225 341 214Z'
          : 'M342 77Q352 55 430 55Q495 54 526 76V218Q513 232 447 231H403Q365 230 342 215Z';
      c.clip(shape(cell));
      c.fillStyle = linear(c, 345, 0, 524, 0, [
        [0, '#2c100b'],
        [0.46, '#803012'],
        [1, '#29100d'],
      ]);
      c.fillRect(332, 48, 210, 200);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#ff975431';
        c.fillRect(337, 89 + i * 36, 194, 3);
      }
      const phase = f * TAU;
      plasmaCoil(c, phase, false, small);
      const r = 37 + 2 * sin(phase * 2) + 7 * hot;
      c.save();
      c.translate(434, 148);
      c.rotate(-phase * 0.5);
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.clip();
      const sx = l === 5 ? 611 : 434,
        sy = l === 5 ? 160 : 147;
      c.drawImage(img, sx - 36, sy - 36, 72, 72, -r, -r, 2 * r, 2 * r);
      c.restore();
      rim(c, 434, 148, r, 0, TAU, 3, '#fff37c');
      glow(c, 433, 148, 105, 110, gold, 0.58 + 0.34 * kick);
      plasmaCoil(c, phase, true, small);
      c.restore();
      glow(c, 439, 138, 150, 151, red, 0.13 + 0.24 * hot + 0.1 * feed);
    }
    if (l >= 2)
      for (let j = 0; j < 3; j++) {
        const a = bell(f, 0.18 + j * 0.28, 0.14);
        glow(c, 379 + 66 * j, j === 1 ? 298 : 288, 22, 44, gold, 0.17 + 0.67 * a + kick * 0.42);
      }
    if (l === 4) {
      flow(c, 'M539 177Q563 125 625 109Q669 87 670 51', f, 10, gold, 0.95, 64);
    }
    if (l === 5) {
      bearing(c, img, 696, 383, 611, 161, 39, -t * 1.14);
      glow(c, 611, 161, 89, 85, gold, 0.34 + 0.37 * hot + 0.15 * sin(t * 8));
      glint(c, 626, 147, 65, sun, bell(f, 0.7, 0.089) + kick, 0.46);
      flow(c, 'M562 103Q589 75 622 72Q681 60 685 15', f, 7, gold, 0.92, 52);
      flow(c, 'M558 222Q591 251 633 255Q681 269 685 301', frac(f + 0.4), 7, gold, 0.92, 52);
      if (!small)
        for (let j = 0; j < 6; j++) {
          const u = frac(f * 2 + j * 0.618),
            a = u * TAU + j;
          const x = 611 + (45 + 39 * u) * cos(a),
            y = 161 + (46 + 36 * u) * sin(a);
          glow(c, x, y, 13, 6, gold, 0.96 * sin(u * PI), a);
          dot(c, x, y, 2.6, '#ffe690', sin(u * PI));
        }
    }
  });

  // Railgun. The capacitor fills, both rails pulse in sequence and the
  // whole packet converges on the crystal in the nose.
  register('railgun', 696, 235, (c, { l, t, kick, hot, feed, small }) => {
    const f = cycle(t, 1.87),
      last = l === 5;
    const y = l >= 4 ? 121 : 106,
      x0 = last ? 339 : l === 1 ? 367 : 356,
      end = last ? 601 : l === 1 ? 647 : 660;
    const u = clamp((f - 0.17) / 0.62),
      v = sin(PI * u);
    const head = x0 + u * (end - x0);
    if (l >= 3) {
      const cx = last ? 306 : l === 4 ? 325 : 333;
      const cy = l === 3 ? 110 : 121;
      const g = cycle(t, 1.87, 0.21);
      const power = bell(g, 0.28, 0.159) + feed * 0.47;
      glow(c, cx, cy, 45, 95, ice, 0.18 + power * 0.61);
      for (let j = 0; j < 3; j++) {
        const q = frac(g * 2 + j / 3);
        glow(c, cx, cy + 44 - q * 89, 24, 9, snow, sin(PI * q) * 0.96, -0.3);
      }
      glint(c, cx, cy - 36, 30, snow, 0.96 * power);
    }
    c.save();
    c.beginPath();
    c.rect(x0, y - 13, end - x0, 26);
    c.clip();
    c.fillStyle = linear(c, 0, y - 13, 0, y + 13, [
      [0, '#1ad8e9'],
      [0.21, '#006789'],
      [0.43, '#1197c9'],
      [0.53, '#79efff'],
      [0.66, '#137dad'],
      [1, '#13c9cc'],
    ]);
    c.globalAlpha = 0.78 - 0.43 * kick;
    c.fillRect(x0, y - 13, end - x0, 26);
    c.globalAlpha = 1;
    const d = new Path2D();
    d.moveTo(x0, y);
    d.lineTo(end, y);
    stroke(c, d, '#deffff', 3, 0.73 + 0.22 * hot);
    glow(c, head - 43, y, 126, 22, ice, 0.92 * v);
    for (let j = -1; j <= 1; j++) {
      const z = head - abs(j) * 11,
        p = new Path2D();
      p.moveTo(z - 92, y + j * 10);
      p.lineTo(z, y);
      p.lineTo(z - 70, y + j * 4);
      fill(c, p, '#efffff', v);
    }
    c.restore();
    glow(c, head, y, 57, 38, ice, 0.83 * v);
    if (l >= 2) {
      const n = last ? 3 : 4;
      for (let j = 0; j < n; j++) {
        const a = bell(u, (j + 0.62) / n, 0.125);
        const x = (last ? 381 : 404) + j * (last ? 71 : 82);
        glow(c, x, y - 37, 14, 25, gold, 0.74 * a + 0.24 * kick, 0.5);
        glow(c, x, y + 37, 14, 25, gold, 0.74 * a + 0.24 * kick, -0.5);
      }
    }
    const hit = bell(f, 0.802, 0.08) + kick;
    if (last) {
      const gem = 'M623 107L648 93L673 108V134L648 148L623 134Z';
      sweep(c, gem, 606 + 98 * clamp((f - 0.6) * 2.87), 121, 17, snow, 0.96);
      glow(c, 648, 120, 72, 66, ice, 0.27 + 0.66 * hit);
      glint(c, 648, 120, small ? 53 : 70, snow, 0.17 + 0.79 * hit, 0);
      rim(c, 648, 120, 33 + 29 * (1 - hit * 0.6), t * 2, 1.34, 2.5, '#88ffff', 0.61 * hit);
    } else glow(c, end, y, 44, 35, ice, 0.78 * hit);
  });

  global.WeaponSkins = { draw };
})(window);
