(function(global){
  'use strict';
  // Reuse the live geometry, world matrices and textures. A narrow render
  // target never leaves the actor's WebGL context. No readPixels, canvas
  // upload or second pose evaluation is needed for either wet surface.
  const T=global.THREE;
  let cache,blocked=false;
  const stats={frames:0,resizes:0,meshes:0};
  const vertexShader=`
    varying vec2 coord;
    void main(){
      coord=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const ink=`
    uniform sampler2D sheet;
    uniform float alpha;
    uniform bool encoded,associated;
    varying vec2 coord;
    void main(){
      vec4 c=texture2D(sheet,coord);
      if(associated)c.rgb/=max(.001,c.a);
      if(encoded)c=LinearTosRGB(c);
      gl_FragColor=vec4(c.rgb,c.a*alpha);
    }`;
  const waves=`
    attribute vec2 paint;
    varying vec2 coord,style;
    void main(){
      coord=uv;
      style=paint;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const composite=`
    uniform sampler2D strip;
    uniform vec2 span,edge;
    uniform bool pier;
    varying vec2 coord,style;
    void main(){
      vec4 c=texture2D(strip,clamp(coord*span,edge,span-edge));
      if(style.y>.5){
        float v=1.-coord.y;
        vec4 tint=pier?mix(vec4(0.,7.,21.,32.),vec4(1.,6.,18.,248.),v)
                      :v<.28?mix(vec4(0.,5.,22.,71.),vec4(1.,6.,24.,168.),v/.28)
                            :mix(vec4(1.,6.,24.,168.),vec4(2.,6.,19.,254.),(v-.28)/.72);
        tint/=255.;
        c=vec4(tint.rgb,1.)*c.a*tint.a;
      }
      gl_FragColor=c*style.x;
    }`;
  // Paint limbs in their original order. Eight texture units cover a rig
  // without resampling a texture atlas. The GPU still samples the exact
  // same live textures, including a white impact frame or a changing pose.
  function makeStripBatches(scene){
    const limit=8,capacity=192;
    const queue=[],batches=[];
    const layout=`
      attribute vec2 tag;
      varying vec2 coord;
      flat out vec2 data;
      void main(){
        data=tag;
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`;
    // WebGL requires a constant sampler index. Derivatives outside the
    // branch keep mip levels correct where neighbouring triangles differ.
    let sample='';
    for(let i=0;i<limit;i++){
      if(i)sample+='else ';
      if(i+1<limit)sample+='if(k=='+i+')';
      sample+='c=textureGrad(sheets['+i+'],coord,dx,dy);\n';
    }
    const paint=`
      uniform sampler2D sheets[${limit}];
      varying vec2 coord;
      flat in vec2 data;
      void main(){
        vec2 dx=dFdx(coord),dy=dFdy(coord);
        int k=int(abs(data.x))-1;
        vec4 c;
        ${sample}
        if(data.x<0.)c=LinearTosRGB(c);
        gl_FragColor=vec4(c.rgb,c.a*data.y);
      }`;
    const indices=[];
    for(let i=0;i<capacity*4;i+=4)indices.push(i,i+2,i+1,i+2,i+3,i+1);
    function allocate(){
      const sheets=new Array(limit).fill(null);
      const geometry=new T.BufferGeometry();
      const buf=new T.InterleavedBuffer(new Float32Array(capacity*28),7);
      buf.setUsage(T.DynamicDrawUsage);
      geometry.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
      geometry.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,3));
      geometry.setAttribute('tag',new T.InterleavedBufferAttribute(buf,2,5));
      geometry.setIndex(indices);
      const material=new T.ShaderMaterial({
        uniforms:{sheets:{value:sheets}},vertexShader:layout,fragmentShader:paint,
        transparent:true,side:T.FrontSide,depthTest:false,depthWrite:false
      });
      const mesh=new T.Mesh(geometry,material);
      mesh.frustumCulled=mesh.matrixAutoUpdate=false;
      mesh.renderOrder=batches.length;
      scene.add(mesh);
      const batch={sheets,mesh,buf};
      batches.push(batch);
      return batch;
    }
    function finish(b,n){
      b.buf.updateRange.count=n*28;
      b.buf.needsUpdate=true;
      b.mesh.geometry.setDrawRange(0,n*6);
      b.mesh.visible=true;
    }
    const order=(a,b)=>a.renderOrder-b.renderOrder;
    function flush(shift){
      queue.sort(order);
      let used=0,n=0,maps=0,b;
      for(const item of queue){
        const g=item.geometry;
        const curved=g.userData.convex;
        const corners=g.userData.flatCorners;
        const bound=g.userData.fitted;
        const quads=bound?g.userData.mirrorCount:corners?1:curved?g.attributes.position.count/2-1:Math.min(g.attributes.position.count/4,g.drawRange.count/6);
        if(!quads)continue;
        const mat=item.material,map=mat.map,m=item.matrixWorld.elements;
        const pos=g.attributes.position.array,uv=g.attributes.uv.array;
        const origin=m[13]+(item.userData.floorOffset||0)*shift;
        const mirror=m[0]*m[5]-m[1]*m[4]<0;
        let index=b?b.sheets.indexOf(map):-1;
        if(!b||n+quads>capacity||(index<0&&maps===limit)){
          if(b)finish(b,n);
          b=batches[used]||allocate();used++;
          b.sheets.fill(null);n=maps=0;index=-1;
        }
        if(index<0){index=maps++;b.sheets[index]=map;}
        const tag=(index+1)*(map.encoding===T.sRGBEncoding?-1:1);
        const dst=b.buf.array;
        let j=n*28;
        if(curved){
          // A shell has two vertices per seam. Expand adjacent columns
          // into quads, preserving the original diagonal and depth.
          for(let col=0;col<quads;col++)for(let q=0;q<4;q++){
            const k=col*2+(mirror?q:(q===1?2:q===2?1:q));
            const x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2];
            dst[j++]=x*m[0]+y*m[4]+z*m[8]+m[12];
            dst[j++]=x*m[1]+y*m[5]+z*m[9]+origin;
            dst[j++]=m[14];
            dst[j++]=uv[k*2];dst[j++]=uv[k*2+1];
            dst[j++]=tag;dst[j++]=mat.opacity;
          }
          n+=quads;
          continue;
        }
        for(let i=0;i<quads*4;i++){
          // Swapping the two shared indices reverses the winding without
          // choosing a different diagonal on a bent sleeve.
          const vertex=mirror&&((i&3)===1||(i&3)===2)?i^3:i;
          const k=bound?g.userData.mirror[vertex]:corners?corners[vertex]:vertex;
          const x=pos[k*3],y=pos[k*3+1];
          dst[j++]=x*m[0]+y*m[4]+m[12];
          dst[j++]=x*m[1]+y*m[5]+origin;
          dst[j++]=m[14];
          dst[j++]=uv[k*2];dst[j++]=uv[k*2+1];
          dst[j++]=tag;dst[j++]=mat.opacity;
        }
        n+=quads;
      }
      if(b)finish(b,n);
      for(let i=used;i<batches.length;i++){
        batches[i].mesh.visible=false;
        batches[i].sheets.fill(null);
      }
      stats.batches=used;
      queue.length=0;
    }
    return {queue,flush};
  }
  function make(sp){
    const target=new T.WebGLRenderTarget(1024,80,{
      depthBuffer:false,stencilBuffer:false,generateMipmaps:false,
      minFilter:T.LinearFilter,magFilter:T.LinearFilter
    });
    const scene=new T.Scene();
    scene.matrixWorldAutoUpdate=false;
    const camera=new T.OrthographicCamera(0,1280,720,0,-1000,1000);
    camera.position.z=500;
    const pool=[];
    const caps=sp.renderer.capabilities;
    const batches=caps?.isWebGL2&&caps.maxTextures>=8?makeStripBatches(scene):null;
    // Up to eighteen bands span both sides of Alex. Their last quad
    // is the penumbra cast away from the live key light.
    const corners=19*4;
    const geom=new T.BufferGeometry(),indices=[];
    const attr=(name,n)=>{
      const a=new T.BufferAttribute(new Float32Array(corners*n),n);
      a.setUsage(T.DynamicDrawUsage);
      geom.setAttribute(name,a);
      return a;
    };
    const pos=attr('position',3),tc=attr('uv',2),style=attr('paint',2);
    for(let i=0;i<corners;i+=4)indices.push(i,i+2,i+1,i+1,i+2,i+3);
    geom.setIndex(indices);
    const uniforms={
      strip:{value:target.texture},pier:{value:false},
      span:{value:new T.Vector2()},edge:{value:new T.Vector2()}
    };
    const plane=new T.Mesh(geom,new T.ShaderMaterial({
      uniforms,vertexShader:waves,fragmentShader:composite,
      transparent:true,premultipliedAlpha:true,side:T.FrontSide,
      depthWrite:false,depthTest:false
    }));
    plane.matrixAutoUpdate=false;
    plane.frustumCulled=false;
    plane.renderOrder=-1000000;
    plane.visible=false;
    sp.scene.add(plane);
    let used=0,quads=0,origin=0,width=0,strip,mirrorTop;
    function band(x0,x1,y0,y1,v0,v1,alpha,shade){
      const i=quads++*4;
      pos.setXYZ(i,x0,origin-y0,0);
      pos.setXYZ(i+1,x0+width,origin-y0,0);
      pos.setXYZ(i+2,x1,origin-y1,0);
      pos.setXYZ(i+3,x1+width,origin-y1,0);
      tc.setXY(i,0,v0);tc.setXY(i+1,1,v0);
      tc.setXY(i+2,0,v1);tc.setXY(i+3,1,v1);
      for(let j=i;j<i+4;j++)style.setXY(j,alpha,shade);
    }
    function collect(item){
      const m=item.material,g=item.geometry;
      if(!item.isMesh||!m?.visible||!m.map?.image||!g?.attributes?.uv)return;
      if(g.userData.costume){
        if(global.BossInk.aboveMirror(g.userData.costume,item.matrixWorld.elements,mirrorTop))return;
      }else if(!g.userData.paint&&!g.userData.flatCorners&&g.attributes.position.count!==4)return;
      if(batches){
        batches.queue.push(item);
        used++;
        return;
      }
      let part=pool[used++];
      if(!part){
        const material=new T.ShaderMaterial({
          uniforms:{sheet:{value:null},alpha:{value:1},encoded:{value:false},associated:{value:false}},
          vertexShader,fragmentShader:ink,transparent:true,side:T.FrontSide,
          depthWrite:false,depthTest:false
        });
        part=new T.Mesh(g,material);
        part.frustumCulled=false;
        part.matrixAutoUpdate=false;
        pool.push(part);scene.add(part);
      }
      // r147 renders each transparent DoubleSide plane twice. Mirrored
      // actors already reverse the winding with their negative determinant.
      part.visible=true;
      part.renderOrder=item.renderOrder;
      part.matrixWorld.copy(item.matrixWorld);
      part.matrixWorld.elements[13]+=(item.userData.floorOffset||0)*strip.shift;
      part.geometry=g;
      const u=part.material.uniforms;
      u.sheet.value=m.map;
      u.encoded.value=m.map.encoding===T.sRGBEncoding;
      u.associated.value=!!m.map.premultiplyAlpha;
      u.alpha.value=m.opacity;
    }
    function render(e,pier,train,count){
      const roots=global.ZDPuppet._activeRoots;
      const mode=global.ArtQuality.get().reflections;
      if(!pier&&mode==='none')return false;
      const full=mode==='full';
      const first=pier?0:Math.max(0,count-(full?12:1));
      const last=pier?roots.length:Math.min(count,roots.length);
      const old=used;
      strip=global.RoadDeck.probe(train&&!pier);
      mirrorTop=sp.viewH-e.groundY+strip.top;
      used=0;
      for(let i=first;i<last;i++)roots[i].traverseVisible(collect);
      if(batches)batches.flush(strip.shift);
      else for(let j=used;j<old;j++){
        pool[j].visible=false;
        pool[j].material.uniforms.sheet.value=null;
      }
      stats.meshes=used;
      if(!used)return false;
      width=e.viewWidth;
      const rw=Math.ceil(width*(pier?.46:.34)),rh=pier?77:66;
      // The pier zoom changes every frame while leaving. Only the viewport
      // follows the zoom, the allocation stays put across the entire trip.
      if(rw>target.width){
        target.setSize(Math.ceil(rw/256)*256,80);
        stats.resizes++;
      }
      target.viewport.set(0,0,rw,rh);
      camera.right=width;
      camera.bottom=sp.viewH-e.groundY+strip.bottom;
      camera.top=sp.viewH-e.groundY+strip.top;
      camera.updateProjectionMatrix();
      const r=sp.renderer;
      const before=r.getRenderTarget();
      try{
        r.setRenderTarget(target);
        r.render(scene,camera);
      }finally{
        r.setRenderTarget(before);
      }
      uniforms.edge.value.set(.5/target.width,.5/target.height);
      uniforms.span.value.set(rw/target.width,rh/target.height);
      uniforms.pier.value=pier;
      quads=0;origin=sp.viewH-e.groundY-1;
      if(pier)global.PierStage.project(e,band);
      else global.RoadDeck.project(e,train,full,band);
      pos.needsUpdate=tc.needsUpdate=style.needsUpdate=true;
      geom.setDrawRange(0,quads*6);
      plane.visible=true;
      stats.frames++;
      return true;
    }
    return {render,plane};
  }
  function before(sp,e,pier,train,actorsEnd){
    if(blocked||!e||!sp.inDom||sp.renderer?.isCanvasStage||
       !global.__IS_MOBILE_DEVICE__||!actorsEnd||!global.ZDPuppet?._activeRoots?.length)return false;
    try{
      if(!cache)cache=make(sp);
      return cache.render(e,pier,train,actorsEnd);
    }catch(error){
      blocked=true;
      if(cache)cache.plane.visible=false;
      console.warn('Using the Canvas reflection pass',error);
      return false;
    }
  }
  function after(){if(cache)cache.plane.visible=false;}
  global.WetStage={before,after,stats};
})(window);
