(function (global) {
  'use strict';

  // Reuse the orthographic skeleton and its world transforms in WebViews without WebGL.
  // Winding, pivot, pose, draw order and the bending arm strips come from the same meshes.
  global.createCanvasStage = function (reflection = false) {
    const parts = [];
    let dpr = 1, mirrorTop = 0;
    const collect = obj => {
      if (!obj.isMesh || !obj.material?.visible || !obj.material.map?.image) return;
      if (reflection) {
        const g=obj.geometry;
        if(g.userData.costume){
          if(global.BossInk.aboveMirror(g.userData.costume,obj.matrixWorld.elements,mirrorTop))return;
        }else if(!g.userData.paint&&!g.userData.flatCorners&&g.attributes.position?.count!==4)return;
      }
      parts.push(obj);
    };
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
    function triangle(ctx, img, cols, i, point, b, c, origin) {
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
    function drawPart(ctx, mesh, camera) {
      const mat = mesh.material;
      let img = mat.map.image;
      if(mat.userData?.pulse && img?.width)img=global.BossGear.canvas(img,mat.userData.pulse);
      if (!reflection && mat.userData?.impact && img?.width) img = flashImage(img);
      const pos = mesh.geometry.attributes.position;
      if (!img.width || !img.height || !pos?.count) return;
      const m = mesh.matrixWorld.elements;
      const sy=reflection ? camera.stretch||dpr : dpr;
      const offset=reflection ? (mesh.userData.floorOffset||0)*(camera.shift||0) : 0;
      const a = m[0]*dpr, b = -m[1]*sy, c = -m[4]*dpr, d = m[5]*sy;
      const x0 = (m[12]-camera.left)*dpr, y0 = (camera.top-m[13]-offset)*sy;
      ctx.globalAlpha = mat.opacity;
      const {paint,pieces}=mesh.geometry.userData;
      if (paint) {
        // Combine the camera, actor and piece transforms once. No temporary
        // canvas stack or repeated state changes for each piece of a crowd.
        for (let i=0; i<paint.length; i++) {
          const node = paint[i], cloth = node[4];
          if (node.mesh) {
            ctx.setTransform(a,b,c,d,x0,y0);
            global.DayZMotion.paintLimb(ctx,node.mesh,reflection,mat.userData?.impact,img);
            continue;
          }
          if (cloth) {
            ctx.setTransform(a,b,c,d,x0,y0);
            global.Firefighter2D.drawCloth(ctx,img,cloth);
            continue;
          }
          const item=pieces[node[0]], x=node[1], y=node[2], cs=Math.cos(node[3]), sn=Math.sin(node[3]);
          ctx.setTransform(a*cs+c*sn,b*cs+d*sn,c*cs-a*sn,d*cs-b*sn,a*x+c*y+x0,b*x+d*y+y0);
          const sx=item.pageW?img.width/item.pageW:1, sy=item.pageH?img.height/item.pageH:1;
          if(node.bend)global.DayZMotion.paintStrip(ctx,img,item,node.bend,sx,sy);
          else ctx.drawImage(img,item.u*sx,item.v*sy,item.w*sx,item.h*sy,item.x0,item.y0,item.x1-item.x0,item.y1-item.y0);
        }
        return;
      }
      const corners = mesh.geometry.userData.flatCorners;
      if (pos.count === 4 || corners) {
        ctx.setTransform(a,b,c,d,x0,y0);
        const src = mesh.geometry.userData.sourceRect;
        const x = pos.getX(0), y = -pos.getY(0);
        const w = pos.getX(corners ? corners[1] : 1)-x;
        const h = pos.getY(0)-pos.getY(corners ? corners[2] : 2);
        if (src) ctx.drawImage(img,src[0],src[1],src[2],src[3],x,y,w,h);
        else ctx.drawImage(img,x,y,w,h);
        return;
      }
      // Map both triangles, including the fourth corner of each bent strip.
      // Clip in device pixels. A subpixel bleed keeps the shared edges closed.
      const cols = pos.count / 2 - 1;
      const point = i => {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        return [(x*m[0] + y*m[4] + z*m[8] + m[12] - camera.left) * dpr,
                (camera.top - x*m[1] - y*m[5] - z*m[9] - m[13] - offset) * sy];
      };
      let prevTop = point(0), prevBottom = point(1);
      for (let i=0; i<cols; i++) {
        const top = point(2*i+2), bottom = point(2*i+3);
        triangle(ctx, img, cols, i, prevTop, prevBottom, top, prevTop);
        triangle(ctx, img, cols, i, bottom, prevBottom, top,
          [prevBottom[0]+top[0]-bottom[0], prevBottom[1]+top[1]-bottom[1]]);
        prevTop = top;
        prevBottom = bottom;
      }
    }
    return {
      isCanvasStage: true,
      setPixelRatio(value) { dpr = value; },
      render(scene, camera, ctx) {
        // The game has already drawn the floor. Paint straight onto it,
        // without clearing and copying another full-screen RGBA surface.
        parts.length = 0;
        mirrorTop = camera.top;
        scene.traverseVisible(collect);
        parts.sort((a,b) => a.renderOrder-b.renderOrder);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        for (const mesh of parts) drawPart(ctx,mesh,camera);
        ctx.restore();
      }
    };
  };
})(window);
