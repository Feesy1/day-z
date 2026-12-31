// The art is authored in pixels on a left-facing rest skeleton. Each sprite
// keeps its own pivot. Children inherit the rotation and location of the
// parent socket, never its proportions. This also applies to the dog.
(function (scope, make) {
  const api = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else scope.DayZRest = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  function resolve(rig, angles = {}, source = false) {
    const state = {};
    for (const [id, parent, x, y, size, offsetX = 0, offsetY = 0] of rig.bones) {
      const base = state[parent], origin = rig.anchor[parent];
      const factor = source ? 1 : size;
      let u = x, v = y;
      if (base) {
        const dx = (x - origin[0]) * base.s + (source ? 0 : offsetX);
        const dy = (y - origin[1]) * base.s + (source ? 0 : offsetY);
        u = base.x + dx * base.c - dy * base.d;
        v = base.y + dy * base.c + dx * base.d;
      }
      const a = (base ? base.a : 0) + ((angles[id] || 0) + (source ? 0 : (rig.rest?.[id] || 0))) * Math.PI / 180;
      state[id] = { x: u, y: v, a, c: Math.cos(a), d: Math.sin(a), s: factor };
    }
    return state;
  }
  function bounds(rig, pose, selection = rig.layers || rig.order) {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const id of selection) {
      const [,,,, x0, y0, x1, y1] = rig.rects[id];
      const {x,y,c,d,s} = pose[id];
      for (const u of [x0, x1]) for (const v of [y0, y1]) {
        const X = x + s * (u * c - v * d), Y = y + s * (v * c + u * d);
        l = Math.min(l, X); t = Math.min(t, Y); r = Math.max(r, X); b = Math.max(b, Y);
      }
    }
    return [l,t,r-l,b-t];
  }
  function piece(g, tex, rig, id, box, scale = 1) {
    const [u,v,w,h,l,t,r,b] = rig.rects[id];
    let x = l, y = t, a = r-l, d = b-t;
    if (box) {
      const [cx, cy, cw, ch] = box;
      const fit = Math.min(cw / a, ch / d) * scale;
      a *= fit; d *= fit; x = cx + (cw-a)/2; y = cy + (ch-d)/2;
    }
    g.drawImage(tex, u, v, w, h, x, y, a, d);
  }
  function paint(g, tex, rig, pose, selection = rig.layers || rig.order) {
    for (const id of selection) {
      const {x,y,c,d,s} = pose[id];
      g.save();
      g.transform(s*c, s*d, -s*d, s*c, x, y);
      piece(g, tex, rig, id);
      g.restore();
    }
  }
  // Controlled, reversible rotations for checking the skin and cuffs.
  // This is a joint test only. It never advances a simulation or a timer.
  function flex(rig, reach, phase = 0, regions = 'all') {
    const a = {}, k = reach, has = f => regions === 'all' || regions === f;
    if (has('head')) {
      a.head = -8*k;
      a.chest = 2*k;
      a.hair = 6*k; a.ears = 9*k;
      a.jaw = (rig.id === 'screamer' || rig.id === 'exploder' ? -3 : rig.id === 'overlord' ? -4 : -6)*k;
      a.lips = -5*k;
      a.drip = 11*k;
    }
    if (has('gear')) {
      a.key = 12*k; a.tie = -14*k; a.flap = 4*k; a.coat = -3*k; a.skirt = -3*k;
      a.ribbon = 9*k; a.streamer = -5*k; a.tape = 7*k;
      a.ring = 12*k; a.bottle = -4*k; a.tank = -4*k;
      a.pocket = 4*k; a.bag = -6*k; a.pouch = 6*k;
      a.rope = 5*k; a.chain = -2*k; a.reservoir = -4*k;
      a.wrench = 10*k; a.driver = -5*k;
    }
    if (rig.id === 'hound_z') {
      for (let i=0;i<2;i++) {
        const v = (i === phase ? 1 : .55)*k;
        if (has('arms')) { a['upper'+i] = 18*v; a['fore'+i] = -32*v; a['hand'+i] = 14*v; }
        if (has('legs')) { a['thigh'+i] = 18*v; a['calf'+i] = -39*v; a['hock'+i] = 21*v; }
      }
      if (has('gear')) a.tail = k*23;
      return a;
    }
    for (let i=0;i<2;i++) {
      const sign = i ? -1 : 1, v = (i===phase ? 1 : .75)*k;
      if (has('arms')) {
        a['upper'+i] = -sign * v * 20;
        a['guard'+i] = sign * v * 8;
        a['fore'+i] = sign * v * (rig.elbow || 73);
        a['hand'+i] = -sign * v * 15;
      }
      if (has('legs')) {
        a['thigh'+i] = v * 18;
        a['calf'+i] = -v * (rig.knee || 48);
        a['shoe'+i] = v * 23;
      }
    }
    return a;
  }
  return {resolve,bounds,paint,piece,flex};
});
