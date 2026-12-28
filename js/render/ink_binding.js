(function (global) {
  'use strict';
  // Build once, from the shipped WebPs. All dimensions below are constant
  // for the lifetime of the page, including across hits, stuns and attacks.
  const { min, max, ceil, cos, sin, atan2, hypot } = Math;
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function hull(a) {
    const sorted = a.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    function chain(list) {
      const out = [];
      for (const p of list) {
        while (out.length >= 2) {
          const a = out[out.length - 2],
            b = out[out.length - 1];
          if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();
      return out;
    }
    return chain(sorted).concat(chain(sorted.reverse())).flat();
  }
  function support(edge, a) {
    const c = cos(a),
      s = sin(a);
    let extent = -Infinity;
    for (let i = 0; i < edge.length; i += 2) extent = max(extent, edge[i] * s + edge[i + 1] * c);
    return extent;
  }

  // Pack trimmed selections with a transparent gutter. Only the boot sole and
  // the support points for a fall need a contour. No pixel reads during play.
  function pack(items, width) {
    let x = 6,
      y = 6,
      row = 0;
    for (const it of items.sort((a, b) => b.h - a.h)) {
      if (x + it.w + 6 > width) {
        y += row + 12;
        x = 6;
        row = 0;
      }
      it.u = x;
      it.v = y;
      x += it.w + 12;
      row = max(row, it.h);
    }
    const page = canvas(width, y + row + 6),
      g = page.getContext('2d');
    for (const it of items) {
      g.drawImage(it.source, it.l, it.t, it.w, it.h, it.u, it.v, it.w, it.h);
      delete it.source;
      it.uv = [it.u / width, 1 - it.v / page.height, (it.u + it.w) / width, 1 - (it.v + it.h) / page.height];
    }
    return page;
  }
  function cut(name, source, px, py, sx, sy) {
    const { width: w, height: h } = source;
    const g = source.getContext('2d', { willReadFrequently: true });
    const p = g.getImageData(0, 0, w, h).data,
      edge = [];
    let left = w,
      right = 0,
      top = h,
      bottom = 0;
    for (let y = 0; y < h; y++) {
      let l = w,
        r = -1;
      for (let x = 0; x < w; x++) {
        const a = p[(y * w + x) * 4 + 3];
        if (a < 3) continue;
        left = min(left, x);
        right = max(right, x);
        top = min(top, y);
        bottom = max(bottom, y);
        if (a >= 115) {
          l = min(l, x);
          r = max(r, x);
        }
      }
      if (r >= 0) edge.push([(l - px) * sx, (y + 0.5 - py) * sy], [(r + 1 - px) * sx, (y + 0.5 - py) * sy]);
    }
    if (edge.length < 4) throw Error('Missing source pixels for ' + name);
    return {
      name,
      source,
      l: left,
      t: top,
      w: right + 1 - left,
      h: bottom + 1 - top,
      x0: (left - px) * sx,
      y0: (top - py) * sy,
      x1: (right + 1 - px) * sx,
      y1: (bottom + 1 - py) * sy,
      edge: hull(edge),
    };
  }
  function collar(g, points, head, tail) {
    const z = head ? -200 : 200;
    g.beginPath();
    g.moveTo(-190, z);
    g.lineTo(-190, points[1]);
    for (let j = 0; j < points.length; j += 2) {
      const gap = tail && points[j] >= 36 ? (head ? 1 : 4.5) : head ? 0 : -3.5;
      g.lineTo(points[j], points[j + 1] + gap);
    }
    g.lineTo(190, points[points.length - 1]);
    g.lineTo(190, z);
    g.closePath();
    g.clip();
  }
  function* steps(key, img, sheet, registration) {
    if (key === 'firefighter') return yield* global.Firefighter2D.steps(img, canvas, cut, pack, support);
    const worker = key === 'worker';
    const spec = global.InkSkeleton[key],
      reg = registration[key];
    const walk = sheet[worker ? 'walk0' : 'w0'];
    const [x, y, w, h, L, T, W, H] = walk,
      [cx, cy] = spec.center;
    const source = spec.source;
    const [ex, ey] = source ? [0, 0] : reg.eyes[1];
    const ry = source ? 0 : reg.eyes[reg.source || 0][1];
    // Match the existing first contact on the ground, once. Never normalise
    // individual poses against their changing eye or crown height.
    const wave = cos(4 * Math.PI * 0.071),
      eyeX = source ? 0 : reg.x + 0.85 * wave;
    const k = source ? 1 : (ry + reg.bob * wave) / ey,
      sx = source ? source[2] : (W * k) / w,
      sy = source ? source[2] : (H * k) / h;
    const offset = (u, v) => [(u - cx) * sx, (v - cy) * sy];
    const home = source ? [(cx-source[0])*sx,(cy-source[1])*sy] : [eyeX + (L - ex) * k + cx * sx, T * k + cy * sy];
    const eye = source ? offset(...spec.skull) : [(ex - L) * k - cx * sx, (-ey - T) * k - cy * sy];
    const pieces = {};
    function select(name, contour, px, py) {
      const src = canvas(w, h),
        g = src.getContext('2d', { willReadFrequently: true });
      for (const [shape, ...rect] of spec.backing?.[name] || []) {
        g.save();
        g.clip(new Path2D(shape));
        g.drawImage(img, ...rect);
        g.restore();
      }
      const mask = new Path2D(contour);
      if (name === 'coat' && !worker && !source) {
        // Keep the original shoulder behind the sleeve during an upswing.
        const [u, v] = spec.front,
          r = key === 'leaper' ? 13 : 16;
        const seam = new Path2D();
        seam.ellipse(u - 6, v, r + 5, r * 1.03, 0, 0, Math.PI * 2);
        mask.addPath(seam);
      }
      g.clip(mask);
      if (name === 'coat' && !source) {
        g.save();
        const tx = ((ex - L) * k) / sx,
          ty = ((-ey - T) * k) / sy;
        g.translate(tx, ty);
        g.scale(1 / sx, 1 / sy);
        collar(g, reg.cut, false, key === 'leaper');
        g.setTransform(1, 0, 0, 1, 0, 0);
      }
      g.drawImage(img, x, y, w, h, 0, 0, w, h);
      if (name === 'coat' && !source) g.restore();
      return (pieces[name] = cut(name, src, px, py, sx, sy));
    }
    function head(id, r, f) {
      const [a, b, width, height, left, top, dw, dh] = f;
      const [rx, ry] = r.eyes[r.source || 0];
      const px = ((rx - left) * width) / dw,
        py = ((-ry - top) * height) / dh;
      const c = canvas(width, height),
        g = c.getContext('2d', { willReadFrequently: true });
      g.translate(px, py);
      g.scale(width / dw, height / dh);
      collar(g, r.cut, true, key === 'leaper');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(img, a, b, width, height, 0, 0, width, height);
      pieces[id] = cut(id, c, px, py, dw / width, dh / height);
    }
    if (source) {
      for (const [id, [u, v, path]] of [['head', spec.skull], ['jaw', spec.jaw], ['drop', spec.drop]]) {
        select(id, path, u, v);
        yield;
      }
    } else head('head', reg, worker ? walk : sheet.idle);
    if (key === 'bucket') head('bare', registration.bare, sheet.bidle);
    yield;
    select('coat', spec.trunk, cx, cy);
    yield;
    select('waist', spec.waist, cx, cy);
    yield;
    const shoulders = [];
    for (const [u, v, path] of [spec.back, spec.front]) {
      select('sleeve' + shoulders.length, path, u, v);
      shoulders.push(offset(u, v));
      yield;
    }
    const [hx, hy, kx, ky, thigh] = spec.thigh;
    const [jx, jy, ax, ay, shin, foot] = spec.support;
    const supportFrame = source ? walk : sheet[worker ? 'walk2' : 'w1'];
    function bootPart(id, path, px, py) {
      const [u, v, sw, sh] = supportFrame,
        c = canvas(sw, sh),
        g = c.getContext('2d', { willReadFrequently: true });
      g.clip(new Path2D(path));
      g.drawImage(img, u, v, sw, sh, 0, 0, sw, sh);
      return (pieces[id] = cut(id, c, px, py, sx, sy));
    }
    const [ox, oy, mx, my, tx, ty, backThigh, backShin] = spec.far;
    select('thigh0', backThigh, ox, oy);
    yield;
    select('shin0', backShin, mx, my);
    yield;
    select('thigh1', thigh, hx, hy);
    yield;
    bootPart('shin1', shin, jx, jy);
    yield;
    const shoeMesh = bootPart('shoe1', foot, ax, ay);
    yield;
    const page = pack(Object.values(pieces), source ? 1024 : worker ? 768 : 576);
    // Foot support callbacks keep the binding scope alive. The detached
    // cutouts now live on the atlas, so release the original multi-pose page.
    img = null;
    pieces.shoe0 = shoeMesh;
    const legs = [0, 1].map((i) => {
      const pitch = 0,
        boot = shoeMesh;
      const hip = [i ? -2.65 : 2.65, -(key === 'worker' ? 1.5 : key === 'exploder' ? 3.4 : 2.25)];
      const dx = (i ? kx - hx : mx - ox) * sx,
        dy = (i ? ky - hy : my - oy) * sy;
      const fx = (i ? ax - jx : tx - mx) * sx,
        fy = (i ? ay - jy : ty - my) * sy;
      const footH = (r) => support(boot.edge, r - pitch);
      // Integrate the radius of the actual sole. At contact the displacement
      // caused by ankle rotation cancels the rolling velocity of the outsole.
      const table = new Float32Array(401), height = new Float32Array(401);
      for(let i=0;i<height.length;i++)height[i]=footH((i-200)*.01);
      for (let j = 1; j <= 200; j++)
        for (const sign of [-1, 1]) {
          const v = sign * j;
          table[200 + v] = table[200 + v - sign] + sign * 0.005 * (height[200+v]+height[200+v-sign]);
        }
      function roll(r) {
        const q = max(0, min(399.999, 200 + 100 * r)),
          i = Math.floor(q);
        return table[i] + (table[i + 1] - table[i]) * (q - i);
      }
      // The derivative of the rotated outline's height gives the X of
      // the loaded edge. Average over several tread blocks on a flat sole.
      function footX(r){
        const i=max(5,min(395,Math.round(200+100*r)));
        return (height[i+5]-height[i-5])*10;
      }
      return {
        hip,
        pitch,
        footH,
        footX,
        roll,
        a: hypot(dx, dy),
        b: hypot(fx, fy),
        upper: atan2(-dx, dy),
        lower: atan2(-fx, fy),
      };
    });
    const rig = { key, pieces, page, home, eye, legs, shoulders, stride: spec.stride, fast: !!spec.fast };
    if (source) {
      rig.xs = sx;
      rig.tank = offset(443, 212);
      rig.lips = [(72-spec.skull[0])*sx, (273-spec.skull[1])*sy];
      rig.chin = [(spec.jaw[0]-spec.skull[0])*sx, (spec.jaw[1]-spec.skull[1])*sy];
    }
    return rig;
  }
  function finish(iterator) {
    let step;
    do { step=iterator.next(); } while(!step.done);
    return step.value;
  }
  function bind(...args) {return finish(steps(...args));}
  global.InkBinding = { bind, support, steps, finish };
})(window);
