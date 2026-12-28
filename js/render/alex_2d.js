(function (global) {
  'use strict';

  const { pr, scale, mix, clip, bootPin, bootScale } = global.AlexMotion;
  const { sin, cos, hypot, atan2, PI, min, abs } = Math;
  // Face, eyelids and headband share their drawing pivot in both gaits.
  const headSize = 1.135;
  const paint = {};
  const rig = { role: 'hero', isRefRig: true, partsList: [] };
  // Offsets into the three lossless runtime atlases. Joint and clipping paths
  // stay in the local coordinates of the original drawing.
  // prettier-ignore
  const origin={
   255:[5,0],1194:[306,0],280:[10,287],480:[210,280],
   95:[3,6],674:[516,7],1101:[827,10],266:[6,586],1040:[530,589],590:[555,383],
   29:[9,9],608:[498,8],1118:[834,7],69:[11,550],1010:[362,551]
  }
  const paths = new Map();
  function curve(d) {
    let p = paths.get(d);
    if (!p) {
      p = new Path2D(d);
      paths.set(d, p);
    }
    return p;
  }
  async function load() {
    const items = [
      ['face', 'alex'],
      ['legs', 'costume'],
      ['top', 'uniform'],
    ];
    try {
      await Promise.all(
        items.map(async ([key, name]) => {
          const img = new Image();
          img.src = './assets/art_ref/ref_alex/' + name + '78.webp';
          await img.decode();
          paint[key] = img;
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          const g = c.getContext('2d');
          g.drawImage(img, 0, 0);
          g.globalCompositeOperation = 'source-atop';
          g.fillStyle = 'rgba(12,17,31,.265)';
          g.fillRect(0, 0, c.width, c.height);
          paint[key + 'D'] = c;
        })
      );
      return { id: 'ref_alex', rig };
    } catch (e) {
      console.warn('Alex artwork unavailable, using classic survivor.', e);
      return null;
    }
  }

  // The inside tangent and the elbow point move with the actual bend.
  function linear(g, p, q, colors) {
    const grad = g.createLinearGradient(p[0], p[1], q[0], q[1]);
    for (let [k, v] of colors) grad.addColorStop(k, v);
    return grad;
  }
  function rad(g, p, r, c1, c2) {
    const f = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    f.addColorStop(0, c1);
    f.addColorStop(1, c2);
    return f;
  }
  function ink(g, p, fill, line, width = 3) {
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (line) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = width;
      g.strokeStyle = line;
      g.stroke(p);
    }
  }
  function move(path, p) { path.moveTo(p[0], p[1]); }
  function lineTo(path, p) { path.lineTo(p[0], p[1]); }
  function quad(path, a, b) { path.quadraticCurveTo(a[0], a[1], b[0], b[1]); }
  function cubic(path, a, b, c) { path.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]); }

  function line(...points) {
    const p = new Path2D();
    move(p, points[0]);
    for (let i = 1; i < points.length; ) {
      const n = points.length - i;
      if (n >= 3) {
        cubic(p, points[i], points[i + 1], points[i + 2]);
        i += 3;
      } else if (n === 2) {
        quad(p, points[i], points[i + 1]);
        i += 2;
      } else {
        lineTo(p, points[i]);
        i++;
      }
    }
    return p;
  }
  function armSkin(g, a) {
    const { near, shoulder, elbow, wrist } = a;
    const [x, y] = pr(elbow),
      s = pr(shoulder),
      w = pr(wrist);
    const ul = hypot(s[0] - x, s[1] - y),
      vl = hypot(w[0] - x, w[1] - y);
    const ux = (s[0] - x) / ul,
      uy = (s[1] - y) / ul,
      vx = (w[0] - x) / vl,
      vy = (w[1] - y) / vl;
    const U = (d, b) => [x + d * ux - 1.085 * b * uy, y + d * uy + 1.085 * b * ux];
    const F = (d, b) => [x + d * vx + 1.085 * b * vy, y + d * vy - 1.085 * b * vx];
    const inX = ux + vx,
      inY = uy + vy,
      base = clip(28 / (vy * ux - uy * vx), 24, 38);
    const I = [x + base * inX, y + base * inY];
    const apex = ul - 32;
    const c = new Path2D();
    move(c, U(apex, -28));
    cubic(c, U(68, -36), U(48, -36), U(24, -29));
    cubic(c, U(6, -26), U(-4, -31), U(-12, -25));
    cubic(c, F(-20, -25), F(5, -30), F(21, -31));
    cubic(c, F(50, -34), F(62, -20), F(vl + 9, -21));
    lineTo(c, F(vl + 9, 21));
    cubic(c, F(vl - 28, 19), F(50, 32), I);
    cubic(c, U(48, 38), U(67, 35), U(apex, 28));
    c.closePath();
    const cast = near ? '#401c1f' : '#301921';
    g.save();
    g.clip(c);
    const pal = near
      ? [
          [0, '#98462c'],
          [0.11, '#e88d54'],
          [0.37, '#ffb979'],
          [0.6, '#ef915a'],
          [0.78, '#d87340'],
          [1, '#76311e'],
        ]
      : [
          [0, '#563127'],
          [0.24, '#9b543c'],
          [0.59, '#ca8255'],
          [0.76, '#e4985c'],
          [1, '#683422'],
        ];
    ink(g, c, linear(g, U(43, -33), U(43, 34), pal));
    ink(
      g,
      line(
        U(76, -26),
        U(41, -26),
        U(37, -16),
        U(-4, -15),
        U(22, -12),
        U(42, 0),
        U(39, 9),
        U(60, 0),
        U(66, -6),
        U(76, -10)
      ),
      near ? '#ffd29080' : '#eda76940'
    );
    ink(
      g,
      line(U(29, -17), U(34, -9), U(40, -13), U(64, -9), U(52, -8), U(40, -7), U(29, -17)),
      near ? '#ffd39575' : '#eeab6950'
    );
    ink(
      g,
      line(U(26, 3), U(29, 20), U(62, 18), U(77, 14), U(63, 31), U(46, 27), U(30, 18)),
      near ? '#84351f66' : '#51232766'
    );
    ink(g, line(U(10, -19), U(22, -24), U(50, -21), U(64, -28), U(41, -13), U(17, -19), U(10, -19)), '#8e3f2640');
    ink(g, line(U(-5, -28), U(12, -18), U(45, -38), U(81, -28)), null, near ? '#ffda87' : '#ffb260ad', 4.4);
    ink(
      g,
      c,
      linear(g, U(76, 0), U(36, 0), [
        [0, '#1d0d18a8'],
        [0.46, '#4013214f'],
        [0.53, '#8635270c'],
        [1, '#611a0c00'],
      ])
    );
    const contour = line(
      F(-23, -41),
      F(-28, -26),
      F(-28, 9),
      F(-9, 18),
      F(1, 28),
      F(17, 32),
      I,
      F(57, 36),
      F(vl - 17, 21),
      F(vl + 14, 21),
      F(vl + 28, -27),
      F(vl - 20, -49),
      F(-23, -41)
    );
    const fpal = near
      ? [
          [0, '#753522'],
          [0.16, '#a24e2d'],
          [0.38, '#d67843'],
          [0.61, '#f99e5e'],
          [0.86, '#ffbd77'],
          [1, '#f9cd8a'],
        ]
      : [
          [0, '#512622'],
          [0.18, '#85452e'],
          [0.44, '#ac6543'],
          [0.72, '#d8915f'],
          [1, '#edb372'],
        ];
    ink(g, contour, linear(g, F(38, -32), F(38, 30), fpal));
    ink(g, contour, rad(g, F(14, 24), 39, near ? '#ffe5ab70' : '#fdb67c40', '#f7935500'));
    ink(
      g,
      line(F(-12, 10), F(16, 3), F(22, -6), F(vl - 5, 10), F(64, 2), F(13, -15), F(-12, 10)),
      near ? '#b4502d9e' : '#67291f75'
    );
    ink(
      g,
      line(F(-16, -11), F(7, -17), F(37, -14), F(73, -3), F(49, -17), F(13, -24), F(-16, -11)),
      near ? '#782e226b' : '#38172161'
    );
    ink(
      g,
      line(F(16, 23), F(36, 24), F(55, 17), F(81, 18), F(52, 13), F(31, 19), F(16, 23)),
      near ? '#ffe5aeab' : '#ffd79779'
    );
    ink(
      g,
      line(F(-8, -9), F(4, -16), F(33, -11), F(65, 0), F(33, -3), F(10, -10), F(-8, -9)),
      near ? '#ffc48770' : '#f3a26445'
    );
    ink(g, line(U(30, 23), U(24, 18), U(18, 9), F(8, 21), F(14, 24), F(22, 25), I), near ? '#8f43278f' : '#622820aa');
    ink(
      g,
      c,
      linear(g, F(vl - 29, 0), F(vl - 10, 0), [
        [0, '#45171900'],
        [1, '#25142285'],
      ])
    );
    g.restore();
    ink(g, c, null, '#170e14', 3.65);
    ink(g, line(I, F(19, 26), F(12, 21), F(7, 21)), null, near ? '#a659368e' : '#7b4025cc', 1.8);
  }
  function neck(g, M) {
    const c = pr(M.waist),
      h = pr(M.head);
    const A = (x, y) => [c[0] + x * cos(M.lean) - y * sin(M.lean), c[1] + x * sin(M.lean) + y * cos(M.lean)];
    const H = (x, y) => [h[0] + x * cos(M.tilt) - y * sin(M.tilt), h[1] + x * sin(M.tilt) + y * cos(M.tilt)];
    const L = A(-45, -238),
      R = A(20, -216),
      TL = H(-27, -41),
      TR = H(39, -16);
    const p = new Path2D();
    move(p, L);
    cubic(p, A(-32, -244), H(-23, -10), TL);
    lineTo(p, TR);
    cubic(p, H(31, 13), A(16, -247), R);
    cubic(p, A(19, -195), A(-10, -203), L);
    p.closePath();
    g.save();
    g.clip(p);
    ink(
      g,
      p,
      linear(g, A(-47, -230), A(27, -230), [
        [0, '#e18146'],
        [0.3, '#f9ac69'],
        [0.6, '#be633e'],
        [1, '#723425'],
      ])
    );
    ink(
      g,
      p,
      linear(g, H(0, 0), A(-1, -207), [
        [0, '#2d1516ed'],
        [0.29, '#673126bd'],
        [1, '#ffb46684'],
      ])
    );
    ink(
      g,
      line(H(-14, -10), A(-22, -232), A(3, -225), A(10, -204), A(-10, -222), A(-20, -223), H(-14, -10)),
      '#ffa66199'
    );
    ink(g, line(H(-24, -8), H(-8, 3), H(1, 22), H(32, 32), H(49, 5), H(36, -12), H(-24, -8)), '#270f16cc');
    g.restore();
    ink(g, line(L, A(-32, -244), H(-23, -10), TL), null, '#1c1016', 3.3);
    ink(g, line(TR, H(31, 13), A(16, -247), R), null, '#211117', 3.4);
  }

  const path = (g, d, fill, edge, width = 3) => {
    let p = typeof d === 'string' ? curve(d) : d;
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (edge) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = width;
      g.strokeStyle = edge;
      g.stroke(p);
    }
  };
  const grad = (g, x1, y1, x2, y2, stops) => {
    let f = g.createLinearGradient(x1, y1, x2, y2);
    for (let [pos, c] of stops) f.addColorStop(pos, c);
    return f;
  };
  const dark = '#100a12';
  function shape(g, src, [l, t, w, h], [px, py], [x, y], a, sx, sy = sx, clipPath = null) {
    g.save();
    const c = cos(a), s = sin(a);
    g.transform(c*sx, s*sx, -s*sy, c*sy, x-px*c*sx+py*s*sy, y-px*s*sx-py*c*sy);
    if (clipPath) g.clip(curve(clipPath));
    const [u, v] = origin[l];
    g.drawImage(paint[src], u, v, w, h, l, t, w, h);
    g.restore();
  }

  const down = (a, b) => atan2(a[0] - b[0], b[1] - a[1]);
  const leanXY = (p, x, y, theta) => [p[0] + x * cos(theta) - y * sin(theta), p[1] + x * sin(theta) + y * cos(theta)];
  // A round trouser end stays under the padding when either bone rotates
  // through the opposite direction. Trim in the joint's own coordinate system.
  const tangent = new Path2D(
    'M-300 -310 H300 V-30 H55 Q40 -27 39 -5 C39 16 24 33 0 33 C-25 33 -39 17 -39 -5 Q-40 -27 -55 -30 H-300 Z'
  );
  function jointClip(g, b, r) {
    g.save();
    g.translate(b[0], b[1]);
    g.rotate(r);
    g.clip(tangent);
    g.rotate(-r);
    g.translate(-b[0], -b[1]);
  }
  const nearRim =
    'M297 632 C300 621 302 608 319 607 C338 607 356 614 356 630 Q354 644 340 665 C331 680 303 680 293 663 Q286 653 297 632Z';
  const farRim =
    'M489 616 C493 606 506 598 519 600 C529 601 538 623 537 635 L530 662 Q523 678 504 668 Q492 664 492 648 Z';
  const kneePaint = new WeakMap();
  function kneeGuard(g, b, upper, lower, near) {
    let tones = kneePaint.get(g);
    if (!tones) {
      tones = {
        cloth: grad(g, -34, -35, 12, 30, [
          [0, '#1c161e'],
          [0.32, '#44353b'],
          [0.5, '#352c35'],
          [0.73, '#251d27'],
          [1, '#0e0b13'],
        ]),
        padding: grad(g, -16, -41, 18, 40, [
          [0, '#50424a'],
          [0.25, '#302733'],
          [0.52, '#18131d'],
          [1, '#100d13'],
        ]),
        rim: grad(g, -6, -37, -8, 24, [
          [0, '#5d4945'],
          [0.55, '#312833'],
          [1, '#221a2b'],
        ])
      };
      kneePaint.set(g, tones);
    }
    const flex = clip((lower - upper) / 2.3),
      m = (upper + lower) * 0.5;
    // Hard shell pivots about the kneecap, its rim stays on the knee.
    // The cloth and both side straps continue to follow the leg underneath.
    const dir = Math.atan2(0.595 * sin(m), cos(m)) - 0.037;
    const tone = near ? 'face' : 'faceD';
    g.save();
    g.translate(b[0], b[1]);
    g.rotate(dir);
    const cloth = tones.cloth;
    const seam = '#110d14';
    path(
      g,
      'M-33 -21 Q-22 -40 6 -41 C28 -43 45 -25 44 2 C45 26 27 44 4 43 Q-27 39 -34 22 C-40 8 -40 -11 -33 -21Z',
      cloth
    );
    path(
      g,
      'M-34 -12 Q-24 -23 -6 -27 L15 -18 L8 -7 Q-11 -18 -34 -12 M-32 19 Q-11 20 7 28 L2 40 Q-21 33 -32 19Z',
      '#110c17bc'
    );
    for (const side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      // The return of each band runs to the tangent of its own trouser leg.
      // At full flexion the rear halves disappear into the inside fold.
      const bend = clip(side * ((side < 0 ? upper : lower) - dir), -0.24, 1.18);
      const y = 15.4 - 10.4 * flex,
        radius = side < 0 ? 41 : 39;
      const x = -min(70, (radius + y * sin(bend)) / cos(bend));
      const b1 = -17 - 7 * flex,
        b2 = x + 10 + 6 * flex;
      const thickness = 6 - 3 * flex;
      const band = new Path2D();
      band.moveTo(6, 23);
      band.bezierCurveTo(b1, 25, b2, 13 - flex * 4, x, y + thickness);
      band.quadraticCurveTo(x - 2.2, y, x + 1.6, y - thickness);
      band.bezierCurveTo(b2, y - thickness - 2, b1, 12, 6, 9);
      band.closePath();
      const textile = grad(g, x, 0, 1.5, 0, [
        [0, near ? '#986440' : '#513735'],
        [0.054, '#3f3339'],
        [0.26, '#1d1921'],
        [0.56, '#39303b'],
        [0.8, '#261e28'],
        [1, '#0e0b12'],
      ]);
      path(g, band, textile, seam, 2.3);
      g.clip(band);
      const stitch = new Path2D();
      stitch.moveTo(x + 1, y + (side > 0 ? -1 : 1) * (thickness - 2.5));
      if (side > 0) stitch.bezierCurveTo(b2, y - thickness + 1, b1, 14, 0, 11);
      else stitch.bezierCurveTo(b2, 14 - flex * 4, b1, 22, 0, 21);
      path(g, stitch, null, '#89736da5', 1.5);
      g.setLineDash([1, 2.6]);
      g.lineWidth = 0.9;
      g.strokeStyle = '#130e17';
      g.stroke(stitch);
      g.setLineDash([]);
      path(g, 'M-27 4 Q-23 15 -28 26 L-22 26 Q-18 17 -21 5Z', '#1b161d8a', '#0d0a128c', 1);
      if (flex > 0.32) {
        g.fillStyle = grad(g, x, 0, x * 0.4, 0, [
          [0, 'rgba(19,14,25,' + clip((flex - 0.32) * 1.5) + ')'],
          [1, 'rgba(17,12,19,0)'],
        ]);
        g.fillRect(x - 4, -3, 85, 32);
      }
      g.restore();
    }
    path(
      g,
      'M-13 -21 Q-10 -43 18 -44 C40 -44 51 -29 51 -4 C51 25 43 43 19 44 Q-12 44 -15 21Z',
      tones.padding,
      seam,
      2.8
    );
    path(g, 'M-10 -20 Q-4 -46 23 -41', null, '#ad8e75a0', 2.45);
    path(
      g,
      'M-12 -6 C-9 -32 -3 -41 18 -40 Q1 -36 -1 -26 L-5 0 Q-8 22 1 32 C-7 29 -15 21 -12 -6Z',
      tones.rim
    );
    path(g, 'M-6 28 Q4 45 32 40 Q18 47 4 41Z', '#44353c89');
    path(g, 'M-8 -18 Q-7 -26 -2 -32', null, near ? '#e4b7829f' : '#97705788', 2.1);
    if (near) shape(g, tone, [280, 601, 85, 84], [322, 641], [20.5, 0], -0.303, 0.942, 0.957, nearRim);
    else shape(g, tone, [480, 594, 66, 84], [512, 635], [26, 0], 0.084, 0.96, 0.966, farRim);
    g.restore();
  }
  function leg(g, leg) {
    const { near, hip, knee, ankle, sole } = leg;
    const tex = near ? 'legs' : 'legsD',
      a = pr(hip),
      b = pr(knee),
      c = pr(ankle);
    const thigh = down(a, b),
      calf = down(b, c);
    jointClip(g, b, calf + PI);
    shape(g, tex, [69, 531, 317, 470], [246, 631], b, calf - 0.057, 0.442, 0.395);
    g.restore();
    shape(
      g,
      tex,
      [1010, 552, 506, 452],
      bootPin,
      c,
      sole.a,
      bootScale,
      bootScale,
      'M1010 745 Q1136 700 1260 719 L1370 748 L1520 756 L1520 1000 L1010 1000Z'
    );
    shape(
      g,
      tex,
      [1010, 552, 506, 452],
      bootPin,
      c,
      mix(sole.a, calf, 0.79),
      bootScale,
      bootScale,
      'M1012 552 L1510 552 L1508 731 L1295 732 L1264 760 L1232 781 L1199 791 L1140 792 L1075 814 L1012 812Z'
    );
    jointClip(g, b, thigh);
    if (near) shape(g, tex, [608, 8, 309, 522], [765, 138], a, thigh - 0.086, 0.491, 0.442);
    else shape(g, tex, [1118, 7, 315, 520], [1272, 138], a, thigh - 0.067, 0.486, 0.442);
    g.restore();
    kneeGuard(g, b, thigh, calf, near);
  }
  function waist(g, M, under = false) {
    const p = pr(M.waist);
    const bottom = 'M77 128 L473 124 L448 241 Q442 325 398 344 L356 354 L235 384 L115 342 L95 296 Z';
    const belt =
      'M32 98 L476 92 L486 241 L423 253 L379 255 L344 247 L311 247 L287 248 L264 250 L251 281 L222 316 L107 295 L59 281 Z';
    shape(g, 'legs', [29, 93, 461, 373], [266, 210], p, M.bank, 0.502, 0.361, under ? bottom : belt);
  }
  function body(g, M) {
    let p = pr(M.waist);
    shape(
      g,
      'top',
      [95, 14, 490, 558],
      [356, 483],
      p,
      M.lean,
      0.546,
      0.586,
      'M95 70 L246 73 L272 73 L394 80 L516 81 L581 118 L579 561 L94 561 Z'
    );
    neck(g, M);
  }
  function arm(g, a) {
    const { near, elbow, shoulder } = a;
    const e = pr(elbow),
      s = pr(shoulder),
      phi = down(s, e);
    armSkin(g, a);
    if (near)
      shape(
        g,
        'top',
        [674, 40, 287, 528],
        [818, 192],
        s,
        phi - 0.079,
        0.471,
        0.389,
        'M665 29 L967 30 L967 360 L889 352 C853 288 760 278 701 320 L673 344 Z'
      );
    else
      shape(
        g,
        'topD',
        [1101, 38, 306, 538],
        [1250, 186],
        s,
        phi + 0.091,
        0.409,
        0.273,
        'M1102 28 L1408 35 L1404 348 L1357 324 C1304 275 1204 288 1176 344 L1100 360 Z'
      );
    glove(g, a);
  }
  function tails(g, M) {
    const p = pr(M.head);
    const tip = leanXY(p, -64 * headSize, -54 * headSize, M.tilt);
    const q = M.q;
    const u = M.t;
    const wave = x => mix(sin(2 * M.drift - x), sin(2 * u - x), M.motion),
      wind = x => mix(sin(M.drift - x), sin(u - x), M.motion);
    g.save();
    g.translate(tip[0], tip[1]);
    g.rotate(M.tilt);
    for (let i = 1; i >= 0; i--) {
      const trailWind=(M.dash||0)*(1-2*(M.dashBack||0));
      const L=(i ? mix(125,147,q) : mix(106,127,q))*(1+.15*trailWind-.23*(M.flap||0));
      let ys = [],
        thick = [];
      for (let j = 0; j <= 16; j++) {
        const a = j / 16;
        const spread = i ? mix(68, 44, q) : mix(-5, -28, q);
        const wiggle = (i ? 1 : -1) * 10 * sin(a * 5.25) * sin(PI * a);
        const flap =
          mix(0.36, 1, M.motion) *
          (mix(11, 17, q) * a * wave(a * 4.4 + i * 1.25 + 0.3) + mix(6, 9, q) * a * wind(a * 4 + i));
        // The knot follows the head immediately. The loose tails trail
        // the impact and straighten again as the shoulders settle.
        const lag=(M.flap||0)*sin(2.2*a+(i?.2:-.7));
        const trail=a*a*(12*M.brace+9*q*sin(2*u-1.7-2*a)
          +(78*(M.dashBack||0)-26)*(M.dash||0)-61*lag);
        ys.push(a * spread + wiggle + flap + trail + (i ? 4 : -4));
        thick.push(6 + 10.3 * a + 3.1 * sin(6.5 * a));
      }
      function strip(v0, v1, dx, fill, stroke) {
        let p = new Path2D();
        for (let j = 0; j <= 16; j++) p[j ? 'lineTo' : 'moveTo']((-j * L) / 16, ys[j] + v0 * thick[j]);
        if (dx) p.lineTo(-L + dx, ys[16] + 2);
        for (let j = 16; j >= 0; j--) p.lineTo((-j * L) / 16, ys[j] + v1 * thick[j]);
        p.closePath();
        path(g, p, fill, stroke, 3.8);
      }
      strip(
        -1,
        1,
        6,
        grad(g, 0, 0, -L, 12, [
          [0, '#3b0a15'],
          [0.47, '#ad2029'],
          [0.8, '#74131d'],
          [1, '#c32428'],
        ]),
        dark
      );
      strip(
        -0.81,
        -0.44,
        0,
        grad(g, 0, 0, -L, 0, [
          [0, '#842127'],
          [0.54, '#ec4d40'],
          [1, '#ce2e2c'],
        ])
      );
      strip(0.25, 0.72, 8, 'rgba(39,4,15,.36)');
    }
    g.restore();
  }
  const clipHead =
    'M314 138 L300 136 L258 113 L258 0 L535 0 L526 250 L430 241 L415 233 L393 223 L381 214 L375 196 L361 195 L355 212 L344 219 L315 219 L306 181 L315 161 Z';
  const clipSprint =
    'M1236 147 L1204 140 L1193 0 L1450 0 L1450 194 L1411 221 L1408 246 L1387 268 L1359 258 L1331 245 L1311 232 L1294 212 L1276 209 L1264 226 L1238 226 L1219 210 L1237 179 Z';
  function head(g, M) {
    let p = pr(M.head);
    if (M.run) shape(g, 'face', [1194, 0, 262, 272], [1317, 214], p, M.tilt, 0.947 * headSize, 0.947 * headSize, clipSprint);
    else shape(g, 'face', [255, 0, 285, 247], [384, 204], p, M.tilt, headSize, headSize, clipHead);
    if (M.blink) eyelids(g, p, M);
  }

  // The closed glove and cuff are part of the same drawing as the Uzi.
  // Mask out the prop for the trigger hand of the other weapon classes.
  const nearUzi = 'M298 870 Q284 827 310 778 L312 614 L364 595 L759 595 L759 797 L699 1006 L295 1006 Z';
  const farUzi = 'M1068 875 Q1050 830 1082 776 L1109 591 L1521 590 L1521 1019 L1060 1009 Z';
  const fist =
    'M298 870 Q284 827 310 778 L312 742 L386 770 Q424 715 479 722 L537 722 Q563 732 578 734 Q599 741 595 761 Q593 776 568 775 L548 774 Q592 788 579 814 L564 827 Q577 848 554 861 Q561 878 547 890 L506 889 L462 892 L298 915Z';
  const palm = 'M603 659 Q592 601 624 551 L866 515 L866 711 L603 711Z';
  const fingers = 'M766 612 Q764 567 793 536 L865 522 L869 586 Q827 642 774 636 Z';
  function glove(g, a) {
    const w = pr(a.wrist);
    if (a.hand === 'support') {
      shape(g, 'topD', [590, 530, 265, 176], [639, 647], w, a.pitch, 0.4, 0.418, palm);
    } else if (a.hand === 'uzi' && !a.near) {
      shape(g, 'top', [1040, 599, 484, 416], [1100, 836], w, a.pitch, 0.409, 0.409, farUzi);
    } else {
      shape(
        g,
        a.near ? 'top' : 'topD',
        [266, 586, 494, 426],
        [342, 831],
        w,
        a.pitch,
        0.414,
        0.409,
        a.hand === 'uzi' ? nearUzi : fist
      );
    }
  }
  function weapon(g, item, img, skin, secondary = false) {
    if (!item || !img?.width) return;
    g.save();
    g.translate(item.start[0], item.start[1]);
    g.rotate(item.angle);
    if (!global.WeaponFX?.draw(g, item, img, skin, secondary)) g.drawImage(img, 0, 0, item.w, item.h);
    g.restore();
  }
  function eyelids(g, p, M) {
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(M.tilt);
    g.scale(headSize, headSize);
    if (M.run) {
      g.scale(0.947, 0.947);
      g.translate(-140, -195);
    } else g.translate(-134, -204);
    const lid = grad(g, 0, 154, 0, 181, [
      [0, '#a1532a'],
      [0.46, '#eb9054'],
      [1, '#ffb978'],
    ]);
    path(g, 'M158 156 Q161 149 181 163 Q195 170 204 165 C200 186 166 188 158 156Z', lid);
    path(g, 'M159 157 Q178 179 201 167 Q179 189 159 157Z', '#271016');
    path(g, 'M213 171 L225 160 Q225 178 219 182 Q214 181 213 171Z', '#d87537');
    path(g, 'M213 171 Q221 177 225 160 Q225 179 217 178Z', '#271016');
    g.restore();
  }
  // The support wrist carries the new rounds from the belt to the gun.
  // Positions here are in the same drawing units as the hand's pivot.
  function supply(g,load) {
    if(!load)return;
    g.save();
    g.translate(...load.at);
    g.rotate(load.angle+(load.shells?-.67:-.31));
    if(load.short)g.scale(.73,.79);
    g.globalAlpha*=load.alpha;
    if(load.shells) {
      for(let i=0;i<2;i++){
        g.fillStyle='#24171b';g.fillRect(-18+i*24,-25,27,64);
        g.fillStyle='#af2123';g.fillRect(-14+i*24,-20,18,53);
        g.fillStyle='#ffae48';g.fillRect(-16+i*24,20,22,12);
        g.fillStyle='#ffe899';g.fillRect(-12+i*24,-20,6,40);
      }
    }else{
      g.fillStyle='#100f19';g.fillRect(-21,-47,53,99);
      g.fillStyle='#425367';g.fillRect(-14,-41,38,86);
      g.fillStyle=load.energy?'#46e6ff':'#a7afad';g.fillRect(-9,-36,10,75);
      g.fillStyle=load.energy?'#dbfcff':'#f5ba66';g.fillRect(-12,-47,35,13);
      g.fillStyle='#1d2535';g.fillRect(6,-26,11,45);
    }
    g.restore();
  }

  function draw(g, M, img) {
    const [far, near] = M.arms;
    global.WeaponFX?.trail(g, M);
    tails(g, M);
    weapon(g, M.second, img, M.skin, true);
    arm(g, far);
    leg(g, M.legs[0]);
    body(g, M);
    waist(g, M, true);
    leg(g, M.legs[1]);
    waist(g, M);
    head(g, M);
    weapon(g, M.gun, img, M.skin);
    supply(g,M.supply);
    if (far.wrap && near.hand !== 'uzi') {
      shape(g, 'top', [590, 530, 265, 176], [639, 647], pr(far.wrist), far.pitch, 0.4, 0.418, fingers);
    }
    arm(g, near);
    if (far.wrap && near.hand === 'uzi') {
      shape(g, 'top', [590, 530, 265, 176], [639, 647], pr(far.wrist), far.pitch, 0.4, 0.418, fingers);
    }
  }
  function portrait(g, weapon, age = 1.35) {
    if (!paint.face || !paint.legs || !paint.top) return false;
    const w=g.canvas.width, h=g.canvas.height;
    const id=global.GameData.WEAPON_MAP[weapon] ? weapon : 'pistol';
    const stats=global.GameData.getWeaponStats(id), level=stats.level||1;
    const version=global.WeaponGallery.preload(id,level);
    const img=version?.aspect ? version.image : global.WeaponsArt?.getCanvasTexture(id);
    const player={
      activeWeaponId:id, facing:1, shotIdleTimer:Math.max(0,.61-age*.6),
      gunSpinTimer:Math.max(0,1.15-age*1.16)
    };
    const options={time:1.75+age,moveBlend:0,player};
    const M=global.AlexMotion.posture(options);
    if(img?.width){
      global.AlexMotion.equip(M,options,id,img.width/img.height,stats,global.WeaponGallery.mount(id,level));
      M.skin={id,level,time:options.time,player,small:true,dual:M.dual,capacity:stats.magSize};
    }else{
      global.AlexMotion.equip(M,options,'uzi',1,{dualWield:true});
    }
    const blade=id==='katana' || id==='lightsaber';
    // Constant scale over the movement. Leave room for the muzzle in a
    // long-gun portrait without losing the outline of the bandanna.
    const long=(M.gun?.w||0)>235 && !blade;
    const ratio=min(w/(long?810:blade?701:626),h/466);
    g.clearRect(0,0,w,h);
    g.save();
    g.translate(w*(long?.32:blade?.334:.376),h*(blade?.11:long?.084:.031)+ratio*879);
    g.scale(ratio,ratio);
    draw(g,M,img);
    g.restore();
    const edge = grad(g, 0, h * 0.67, 0, h, [
      [0, 'rgba(9,15,28,0)'],
      [1, 'rgba(9,15,28,.94)'],
    ]);
    g.fillStyle = edge;
    g.fillRect(0, h * 0.67, w, h * 0.33);
    return true;
  }

  // Both stages consume one shared plane per actor. Repaint its texture at a
  // constant density and pivot, with extra space only for blades / long guns.
  function surface(kind) {
    const T = global.THREE;
    const bounds =
      kind === 'blade' ? [360, 1020, 1240, 210] : kind === 'long' ? [360, 680, 905, 95] : [360, 490, 905, 25];
    const [left, right, top, bottom] = bounds;
    // Keep the same source density on high-DPI phones as on desktop.
    const d = 0.45;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((left + right) * d);
    canvas.height = Math.ceil((top + bottom) * d);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    const texture = new T.CanvasTexture(canvas);
    texture.encoding = T.sRGBEncoding;
    texture.magFilter = T.LinearFilter;
    const mip = !!global.SpineWebGL.renderer?.capabilities?.isWebGL2;
    texture.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    texture.generateMipmaps = mip;
    const mat = global.Walker2D.paintedMaterial(texture);
    const geo = new T.PlaneGeometry(left + right, top + bottom);
    geo.translate((right - left) / 2, (top - bottom) / 2, 0);
    return { ctx, texture, mat, geo, left, top, d };
  }
  function fallbackModel(id, sp) {
    if (!id) return null;
    const hd = global.ArtCharMaterials?.getHdWeaponTex(id);
    const tex = hd?.tex || sp._weaponTex[id];
    if (tex?.image) return tex.image;
    if (!sp._weaponLoading?.[id]) sp._loadWeaponSprite(id);
    return global.WeaponsArt?.getCanvasTexture(id);
  }
  // Rendering only reads stats. Weapon switches and upgrades invalidate them.
  let lastWeapon, lastLevel, currentStats;
  function resolve(o, sp) {
    const id = o.player?.activeWeaponId;
    const level = Math.max(global.SaveManager?.state?.ownedWeapons?.[id]||1,o.previewLevel||global.GameEngine?.journey?.levels?.[id]||1);
    if (lastWeapon !== id || level !== lastLevel || !currentStats) {
      lastWeapon = id;
      lastLevel = level;
      currentStats = id ? global.GameData.getWeaponStats(id,level) : {};
    }
    const stats = currentStats;
    const lv = stats.level || 1;
    const version = global.WeaponGallery.preload(id, lv);
    const img = version?.aspect ? version.image : fallbackModel(id, sp);
    const M = global.AlexMotion.posture(o);
    global.AlexMotion.equip(M, o, id, img?.width / img?.height || 2.1, stats, global.WeaponGallery.mount(id, lv));
    if (version?.aspect) {
      M.skin = { id, level: lv, time: o.time || 0, player: o.player, small: true, dual: M.dual, capacity: stats.magSize, breech: M.breech };
    }
    return { M, img, id };
  }
  function socket(o, M, id) {
    if (!M.muzzle) return null;
    const facing = o.flipX || 1,
      k = (scale * (o.height || 212)) / 212;
    const x = o.x + facing * k * M.muzzle[0],
      y = o.y + k * M.muzzle[1];
    const hand=M.gun?.grip;
    const port=(id==='doublebarrel'?78:52)*k;
    return {screenX:x-(global.SpineWebGL._cameraX||0),screenY:y,worldX:x,worldY:y,
      portX:M.gun?.port ? o.x+facing*k*M.gun.port[0] : undefined,
      portY:M.gun?.port ? o.y+k*M.gun.port[1] : undefined,
      chamberX:hand ? o.x+facing*(k*hand[0]+port*cos(M.muzzlePitch)) : o.x+facing*25,
      chamberY:hand ? o.y+k*hand[1]+port*sin(M.muzzlePitch) : o.y-86,
      heroX:o.x,facing,id,pitch:M.muzzlePitch};
  }
  // The first shot can precede the next render. Resolve the equipped hand
  // immediately so a turn or an alternating burst never reuses a stale muzzle.
  function shotSocket(eng) {
    const p = eng.player;
    const o = {
      player: p,
      x: p.x,
      y: p.y - (p.jumpZ || 0),
      flipX: p.facing,
      time: eng.time,
      moveBlend: p._moveBlend,
      airBlend: p._airBlend,
      leanBlend: p._leanBlend,
      animDir: p.animDir,
      moving: abs(p.vx) > 15 && !p.jumpZ,
      hurt: eng.hurtFlash > 0.2,
    };
    const { M, id } = resolve(o, global.SpineWebGL);
    return socket(o, M, id);
  }
  // The actual painted frame supplies the afterimage, so reloading,
  // exchanging a weapon or turning cannot leave the wrong pose in a dash.
  const echoes=[];
  let echoIndex=0,lastPaint;
  function imprint(actor,ghost) {
    if(!lastPaint || lastPaint.player!==actor || global.ArtQuality?.level==='low')return;
    const {layer,k,facing}=lastPaint;
    echoIndex=(echoIndex+1)%6;
    let c=echoes[echoIndex];
    if(!c) {
      const canvas=document.createElement('canvas');
      canvas.width=244;canvas.height=197;
      c=echoes[echoIndex]=canvas.getContext('2d');
    }
    const ratio=k/layer.d, src=layer.ctx.canvas;
    c.clearRect(0,0,244,197);
    c.drawImage(src,72-layer.left*k,181-layer.top*k,src.width*ratio,src.height*ratio);
    c.globalCompositeOperation='source-atop';
    c.fillStyle='#51c6ddad';c.fillRect(0,0,244,197);
    c.globalCompositeOperation='source-over';
    ghost.paint=c.canvas;ghost.facing=facing;
  }

  function queue(puppets, sp, o) {
    const { M, img, id } = resolve(o, sp);
    const kind = id === 'katana' || id === 'lightsaber' ? 'blade' : M.gun && M.gun.w > 235 ? 'long' : 'short';
    const rec = puppets._acquire('zdp_hero_ref_alex', () => {
      const layer = surface(kind);
      const root = new global.THREE.Mesh(layer.geo, layer.mat);
      root.frustumCulled = false;
      return { root, layers: { [kind]: layer }, active: layer };
    });
    if (!rec) return;
    const layer = rec.layers[kind] || (rec.layers[kind] = surface(kind));
    const { root } = rec;
    if (rec.active !== layer) {
      rec.active = layer;
      root.material = layer.mat;
      root.geometry = layer.geo;
    }
    rec.pose = M;
    const { ctx: g, texture, left, top, d } = layer;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(d, 0, 0, d, left * d, top * d);
    draw(g, M, img);
    if (o.hurt) {
      // The canvas fallback caches highlights for static art. Here the current
      // pose itself must receive the flash on every frame, even when moving.
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(255,215,164,.20)';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      g.restore();
    }
    texture.needsUpdate = true;
    const k = (scale * (o.height || 212)) / 212;
    root.scale.set((o.flipX || 1) * k, k, 1);
    root.position.set(o.x - (sp._cameraX || 0), sp.viewH - o.y, 0);
    root.renderOrder = (o.zOrder !== undefined ? 100 + o.zOrder : 120 + ++sp._drawSeq) * 30 + 15;
    if (o.player) {
      sp.lastHeroMuzzle = socket(o, M, id);
      lastPaint={player:o.player,layer,k,facing:o.flipX||1};
      if(o.player.tow!=null){
        const waist=pr(M.waist);
        lastPaint.pin={x:o.x+9+lastPaint.facing*waist[0]*k,y:o.y+waist[1]*k+2};
      }
    }
    return M;
  }
  const beltPin=actor=>lastPaint?.player===actor?lastPaint.pin:null;
  global.Alex2D = { rig, load, queue, portrait, shotSocket, imprint, beltPin };
})(window);
