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
    function drawPart(mesh, camera) {
      const mat = mesh.material, img = mat.map.image;
      const pos = mesh.geometry.attributes.position;
      if (!img.width || !img.height || !pos?.count) return;
      const m = mesh.matrixWorld.elements;
      ctx.setTransform(m[0]*dpr, -m[1]*dpr, m[4]*dpr, -m[5]*dpr,
        (m[12]-camera.left)*dpr, (camera.top-m[13])*dpr);
      ctx.globalAlpha = mat.opacity;
      if (pos.count === 4) {
        ctx.scale(1,-1);
        ctx.drawImage(img, pos.getX(0), -pos.getY(0),
          pos.getX(1)-pos.getX(0), pos.getY(0)-pos.getY(2));
        return;
      }
      const cols = pos.count / 2 - 1;
      const slice = img.width / cols;
      for (let i=0; i<cols; i++) {
        const a = i*2;
        const x = pos.getX(a), y = pos.getY(a);
        ctx.save();
        ctx.transform(pos.getX(a+2)-x,pos.getY(a+2)-y,pos.getX(a+1)-x,pos.getY(a+1)-y,x,y);
        ctx.drawImage(img, i*slice, 0, slice, img.height, 0, 0, 1.05, 1);
        ctx.restore();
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
