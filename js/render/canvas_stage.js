(function (global) {
  'use strict';

  // Reuse the orthographic skeleton and its world transforms in WebViews without WebGL.
  // Winding, pivot, pose, draw order and the bending arm strips come from the same meshes.
  global.createCanvasStage = function (canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const parts = [];
    let dpr = 1;
    const collect = obj => {
      if (obj.isMesh && obj.material?.visible && obj.material.map?.image) parts.push(obj);
    };
    function clear() {
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    const highlights = new WeakMap();
    function flashImage(image) {
      let lit = highlights.get(image);
      if (lit) return lit;
      lit = document.createElement('canvas');
      lit.width = image.width;
      lit.height = image.height;
      const g = lit.getContext('2d',{willReadFrequently:true});
      g.drawImage(image, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(255,215,164,.23)';
      g.fillRect(0, 0, lit.width, lit.height);
      highlights.set(image, lit);
      return lit;
    }
    function triangle(img, cols, i, point, b, c, origin) {
      const [x,y] = origin;
      const u = c[0]-x, v = c[1]-y, s = b[0]-x, t = b[1]-y;
      if (Math.abs(u*t-v*s) < .01) return;
      const mx = (point[0]+b[0]+c[0])/3, my = (point[1]+b[1]+c[1])/3;
      ctx.save();
      ctx.setTransform(1,0,0,1,0,0);
      ctx.beginPath();
      for (const p of [point,b,c]) {
        const dx = p[0]-mx, dy = p[1]-my;
        const pad = .38 / Math.max(.01, Math.hypot(dx,dy));
        ctx.lineTo(p[0]+dx*pad,p[1]+dy*pad);
      }
      ctx.closePath();
      ctx.clip();
      ctx.setTransform(u,v,s,t,x,y);
      ctx.drawImage(img,-i,0,cols,1);
      ctx.restore();
    }
    function drawPart(mesh, camera) {
      const mat = mesh.material;
      let img = mat.map.image;
      if (mat.userData?.impact && img?.width) img = flashImage(img);
      const pos = mesh.geometry.attributes.position;
      if (!img.width || !img.height || !pos?.count) return;
      const m = mesh.matrixWorld.elements;
      ctx.setTransform(m[0]*dpr, -m[1]*dpr, m[4]*dpr, -m[5]*dpr,
        (m[12]-camera.left)*dpr, (camera.top-m[13])*dpr);
      ctx.globalAlpha = mat.opacity;
      const {paint,pieces}=mesh.geometry.userData;
      if (paint) {
        ctx.scale(1,-1);
        for (const [id,x,y,a,cloth] of paint) {
          if (cloth) {
            global.Firefighter2D.drawCloth(ctx,img,cloth);
            continue;
          }
          const item=pieces[id];
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(a);
          const sx=item.pageW?img.width/item.pageW:1, sy=item.pageH?img.height/item.pageH:1;
          ctx.drawImage(img,item.u*sx,item.v*sy,item.w*sx,item.h*sy,item.x0,item.y0,item.x1-item.x0,item.y1-item.y0);
          ctx.restore();
        }
        return;
      }
      if (pos.count === 4) {
        ctx.scale(1,-1);
        const src = mesh.geometry.userData.sourceRect;
        const x = pos.getX(0), y = -pos.getY(0);
        const w = pos.getX(1)-x, h = pos.getY(0)-pos.getY(2);
        if (src) ctx.drawImage(img,src[0],src[1],src[2],src[3],x,y,w,h);
        else ctx.drawImage(img,x,y,w,h);
        return;
      }
      // Map both triangles, including the fourth corner of each bent strip.
      // Clip in device pixels. A subpixel bleed keeps the shared edges closed.
      const cols = pos.count / 2 - 1;
      const point = i => {
        const x = pos.getX(i), y = pos.getY(i);
        return [(x*m[0] + y*m[4] + m[12] - camera.left) * dpr,
                (camera.top - x*m[1] - y*m[5] - m[13]) * dpr];
      };
      let a = point(0), b = point(1);
      for (let i=0; i<cols; i++) {
        const c = point(2*i+2), d = point(2*i+3);
        triangle(img, cols, i, a, b, c, a);
        triangle(img, cols, i, d, b, c, [b[0]+c[0]-d[0], b[1]+c[1]-d[1]]);
        a = c;
        b = d;
      }
    }
    return {
      isCanvasStage: true,
      clear,
      setPixelRatio(value) { dpr = value; },
      setSize(w,h) { canvas.width = Math.floor(w*dpr); canvas.height = Math.floor(h*dpr); },
      render(scene, camera) {
        clear();
        parts.length = 0;
        scene.traverseVisible(collect);
        parts.sort((a,b) => a.renderOrder-b.renderOrder);
        for (const mesh of parts) drawPart(mesh,camera);
        ctx.globalAlpha = 1;
      }
    };
  };
})(window);
