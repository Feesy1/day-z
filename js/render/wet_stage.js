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
    uniform bool encoded;
    varying vec2 coord;
    void main(){
      vec4 c=texture2D(sheet,coord);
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
    // The pier uses ten moving bands, the pavement uses nine. Their
    // penumbra is the last quad, projected away from the active lamp.
    const geom=new T.BufferGeometry(),indices=[];
    const attr=(name,n)=>{
      const a=new T.BufferAttribute(new Float32Array(44*n),n);
      a.setUsage(T.DynamicDrawUsage);
      geom.setAttribute(name,a);
      return a;
    };
    const pos=attr('position',3),tc=attr('uv',2),style=attr('paint',2);
    for(let i=0;i<44;i+=4)indices.push(i,i+2,i+1,i+1,i+2,i+3);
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
    let used=0,quads=0,origin=0,width=0;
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
      if(!g.userData.paint&&g.attributes.position.count!==4)return;
      let part=pool[used++];
      if(!part){
        const material=new T.ShaderMaterial({
          uniforms:{sheet:{value:null},alpha:{value:1},encoded:{value:false}},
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
      part.geometry=g;
      const u=part.material.uniforms;
      u.sheet.value=m.map;
      u.encoded.value=m.map.encoding===T.sRGBEncoding;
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
      used=0;
      for(let i=first;i<last;i++)roots[i].traverseVisible(collect);
      for(let j=used;j<old;j++){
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
      camera.bottom=sp.viewH-e.groundY;
      camera.top=camera.bottom+rh*width/rw;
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
      quads=0;origin=camera.bottom-1;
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
