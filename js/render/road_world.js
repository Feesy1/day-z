(function(global){
  'use strict';
  const vertex=`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 albedo;
    layout(location=2) in float kind;
    uniform vec4 loose;
    uniform vec4 turn;
    uniform vec4 view;   // centre X, width, camera height in target, target height
    uniform vec4 strip;  // tile width, far Z, inverse atlas height, floor depth
    uniform float origin;
    out vec3 tint;
    out vec2 uv;
    out vec3 world;
    flat out float material;
    void main(){
      world=position+vec3(origin,0.,0.);
      tint=albedo;
      material=kind;
      float row=position.z-strip.y;
      if(kind==4.)row-=position.y*3.1;
      if(kind==5.)row=strip.w-position.y*.64;
      if(kind==6.)row=strip.w+167.+position.z-143.;
      if(kind==7.)row=strip.w+232.-position.y*1.35;
      if(kind==8.)row=strip.w+${global.RoadCast.baseline.toFixed(1)}-position.y*${global.RoadCast.scale.toFixed(1)};
      uv=vec2(position.x/strip.x,row*strip.z);
      // Only the two transform uniforms change after a kick. The mouth,
      // reflective bands and rubber shoe all share the road's perspective.
      if(kind>=9.){
        float a=turn.x,b=turn.y;
        vec2 s=vec2(dot(position.xy,vec2(b,a)),dot(position.xy,vec2(-a,b)));
        float lift=max(max(abs(a)*22.+b*26.,abs(a)*4.1-b*30.),abs(a)*16.+b*16.);
        world=loose.xyz+vec3(dot(vec2(s.x,position.z),turn.zw),s.y+lift,dot(vec2(-s.x,position.z),turn.wz));
        if(kind>9.5){
          world=vec3(loose.x,0.,loose.z)+position;
          uv=position.xz;
        }else{
          uv=position.xy;
        }
      }
      float depth=world.z/1080.;
      float q=1.-depth;
      gl_Position=vec4((world.x-view.x)*2./view.y,
          (1.-2.*view.z/view.w)*q-2.*(.345*world.z-world.y)/view.w,-depth,q);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D road;
    uniform vec4 strip;
    uniform vec4 lights;
    uniform vec4 strengths;
    uniform vec4 loose;
    uniform vec4 turn;
    uniform vec4 view;
    uniform vec3 lampTint;
    uniform vec4 blast;  // X of the blast, then its attenuated RGB
    uniform float brake;
    in vec3 tint;
    in vec2 uv;
    in vec3 world;
    flat in float material;
    out vec4 paint;
    void main(){
      if(material>9.5){
        float k=min(1.,abs(turn.x)*1.3);
        vec2 a=(uv-vec2(6.,8.))/vec2(36.+k*8.,26.);
        vec2 b=(uv-vec2(0.,6.))/vec2(23.+k*11.,21.);
        float shade=.29*(1.-smoothstep(0.,1.5,dot(a,a)))/(1.+loose.y*.024)
                   +.64*(1.-smoothstep(0.,1.32,dot(b,b)))/(1.+loose.y*.078);
        vec2 z0=(uv-vec2(1.,38.))/vec2(17.+k*9.,12.);
        float r=.36*max(0.,1.-loose.y/15.)*(1.-smoothstep(0.,1.15,dot(z0,z0)));
        paint=vec4(vec3(.005,.011,.035)*shade+r*vec3(.85,.31,.12)*loose.w,shade+r);
        return;
      }
      if(material>8.5){
        float d=abs(uv.x+.28*(16.-uv.y*.239));
        float highlight=(1.-smoothstep(.0,3.8,d))*smoothstep(-21.,-17.,uv.y);
        vec3 col=tint*loose.w+vec3(.21,.17,.12)*highlight;
        col*=.81+.19*smoothstep(-26.,-8.,uv.y);
        paint=vec4(col,1.);
        return;
      }
      vec3 base=texture(road,uv).rgb;
      float grain=dot(base,vec3(.27,.58,.15));
      float x=view.x+(world.x-view.x)/(1.-world.z/1080.);
      vec4 delta=vec4(x)-lights;
      vec4 diffuse=strengths/(1.+delta*delta*.000060);
      float spill=dot(diffuse.xyz,vec3(1.));
      float db=x-blast.x;
      vec3 fire=blast.yzw/(1.+db*db*.000037);
      vec3 sun=lampTint*spill+vec3(1.,.53,.17)*diffuse.w+fire;
      vec3 col;
      if(material==1.){
        // Tinted pools and thin, broken vertical streaks on the painted floor.
        float edge=strip.w*strip.z;
        float ripple=texture(road,vec2(uv.x*.74,fract(uv.y*3.1/edge)*edge)).r;
        vec4 offset=delta+(ripple-.18)*57.+(grain-.18)*88.;
        vec4 glint=strengths/(1.+offset*offset*.00135);
        float gl=dot(glint.xyz,vec3(1.));
        float wet=.36+min(.77,abs(grain-ripple)*2.8+grain*.94);
        col=base*vec3(.89,.94,1.)+sun*(.034+grain*.37);
        col+=(lampTint*gl+vec3(1.,.56,.19)*glint.w)*wet*.269;
        float scatter=db+(ripple-.24)*110.+(grain-.19)*166.;
        col+=fire*wet*(.043+.271/(1.+scatter*scatter*.0004));
      }else if(material>=5.){
        col=base*tint*(1.+sun*(material==5.?.16:.46));
      }else{
        // Sample along both the height and depth of vertical fixtures.
        float v=abs(world.y)*1.78+world.z-strip.y;
        vec3 wear=texture(road,vec2(uv.x,fract(v/strip.w)*strip.w*strip.z)).rgb;
        float stain=clamp(.725+dot(wear,vec3(.39,.64,.34)),.67,1.13);
        col=tint*stain*(1.+sun*.47);
        if(material==2.)col=tint*(1.+.11*spill);
        if(material==4.)col=base*vec3(.86,.87,.94)*(1.+sun*.47);
        if(material==3.)col=mix(tint,vec3(1.,.09,.025),brake);
      }
      paint=vec4(col,1.);
    }`;

  let gpu, surface, otherSurface, disabled=false, triangles=0;
  function compile(gl,type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function create(canvas=document.createElement('canvas')){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false,
      preserveDrawingBuffer:false,premultipliedAlpha:true});
    if(!gl)return null;
    const pass=gl.createProgram();
    const vs=compile(gl,gl.VERTEX_SHADER,vertex),fs=compile(gl,gl.FRAGMENT_SHADER,fragment);
    gl.attachShader(pass,vs);gl.attachShader(pass,fs);gl.linkProgram(pass);
    gl.deleteShader(vs);gl.deleteShader(fs);
    if(!gl.getProgramParameter(pass,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pass));
    gl.useProgram(pass);gl.enable(gl.DEPTH_TEST);
    const loc={};
    for(const k of ['view','strip','origin','lights','strengths','lampTint','brake','blast','loose','turn'])loc[k]=gl.getUniformLocation(pass,k);
    canvas.onwebglcontextlost=event=>{event.preventDefault();disabled=true;};
    canvas.onwebglcontextrestored=()=>{gpu=null;disabled=false;};
    return {gl,canvas,loc,count:0,loaded:null,slots:[]};
  }
  // Both floors can appear at the same time. Keep their geometry and
  // textures resident in one WebGL context, including on mobile.
  function slot(gl){
    const vao=gl.createVertexArray(),texture=gl.createTexture();
    gl.bindVertexArray(vao);
    const points=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,points);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12);
    }
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    // Avoid losing timber grain and crosswalk edges at oblique angles.
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(global.__IS_MOBILE_DEVICE__?2:4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return {vao,texture,points,source:null,count:0};
  }
  function upload(){
    const {gl,loc}=gpu;
    const slots=gpu.slots;
    let active=slots.find(item=>item.source===surface);
    if(!active){
      if(slots.length<2){active=slot(gl);slots.push(active);}
      else active=slots.find(item=>item.source!==gpu.loaded);
    }
    gl.bindVertexArray(active.vao);
    gl.bindTexture(gl.TEXTURE_2D,active.texture);
    if(active.source!==surface){
      const mesh=global.RoadMesh.build(surface);
      gl.bindBuffer(gl.ARRAY_BUFFER,active.points);
      gl.bufferData(gl.ARRAY_BUFFER,mesh.points,gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      active.count=mesh.indices.length;
      active.source=surface;
    }
    gl.uniform4f(loc.strip,surface.w,surface.back,1/surface.canvas.height,surface.front-surface.back);
    switch(surface.key){
      case 'industrial':gl.uniform3f(loc.lampTint,.41,1,.62);break;
      case 'slaughter':gl.uniform3f(loc.lampTint,.42,.8,1);break;
      case 'reactor':case 'quarantine':gl.uniform3f(loc.lampTint,1,.26,.18);break;
      default:gl.uniform3f(loc.lampTint,1,.61,.27);
    }
    gpu.deck=active.vao;
    gpu.count=active.count;
    gpu.loaded=surface;
  }

  function mesh(ctx,eng,w,h,train,loose){
    if(disabled || global.SpineWebGL?.renderer?.isCanvasStage || global.ArtQuality?.level==='low')return false;
    if(!gpu)gpu=create();
    if(!gpu){disabled=true;return false;}
    const {gl,canvas,loc}=gpu;
    if(gpu.loaded!==surface)upload();
    const joint=eng.preview||eng.travelling;
    const top=Math.max(loose?.top||0,joint?127:train?66:surface.key==='pier'?54:127);
    const height=train&&!joint?102:Math.ceil(h-eng.groundY+top+15);
    const scale=Math.min(global.__IS_MOBILE_DEVICE__?1.12:1.55,2048/w);
    const width=Math.ceil((w+16)*scale),size=Math.ceil(height*scale);
    // Keep storage stable through a camera zoom and a train/street seam.
    // The pixel density and sampled rectangle still follow each deck exactly.
    if(width>canvas.width)canvas.width=Math.ceil(width/512)*512;
    if(size>canvas.height)canvas.height=Math.ceil(size/128)*128;
    gl.viewport(0,canvas.height-size,width,size);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const middle=eng.cameraX+w/2;
    // The second half of a joint has its own mesh. Project both ends of
    // the cut and let the GPU skip all covered fragments. Four raster
    // pixels of overlap keep the filtered edges and MSAA samples intact.
    let masked=false;
    if(joint){
      const x=eng.preview?eng.gate:eng.atExit?eng.journey.gate:eng.journey?.entry;
      if(x!=null&&Math.abs(x-middle)<w*.5+342){
        const left=eng.preview?!eng.ahead:eng.atExit;
        const a=(x-middle)*(1-44/372.6),b=(x-middle)*(1+(h-eng.groundY+22)/372.6);
        const f=width*.5+(left?Math.max(a,b):Math.min(a,b))*width/(w+16);
        const u=Math.max(0,Math.min(width,left?Math.ceil(f)+4:Math.floor(f)-4));
        if(left?u<width:u>0){
          if(left?u===0:u===width)return true;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(left?0:u,canvas.height-size,left?u:width-u,size);
          masked=true;
        }
      }
    }
    gl.uniform4f(loc.view,middle,w+16,top,height);
    const art=eng.previewLight||global.ArtRemaster,ls=art._lampsCache;
    if(surface.key==='reactor'){
      const cooling=global.District.illumination(eng)?.coolant||0;
      gl.uniform3f(loc.lampTint,1-.67*cooling,.26+.66*cooling,.18+.78*cooling);
    }
    const flash=art._muzzleFloor*(global.VfxSystem?.reduced ? .35 : .86);
    const flashPoint=global.Detonation.light;
    const rgb=flashPoint.tint,k=flashPoint.power;
    gl.uniform4f(loc.blast,flashPoint.x+(eng.localOffset||0),rgb[0]*k,rgb[1]*k,rgb[2]*k);
    gl.uniform4f(loc.lights,ls[0].x,ls[1].x,ls[2].x,art._muzzleX);
    gl.uniform4f(loc.strengths,ls[0].intensity,ls[1].intensity,ls[2].intensity,flash);
    gl.uniform1f(loc.brake,eng.trainBrakeState==='brake'?1:eng.trainBrakeState==='warn'?.6+.4*Math.sin(eng.time*16):0);
    const start=Math.floor((middle-w*.59-20)/surface.w);
    const end=Math.floor((middle+w*.59+20)/surface.w);
    for(let i=start;i<=end;i++){
      gl.uniform1f(loc.origin,i*surface.w);
      gl.drawElements(gl.TRIANGLES,gpu.count,gl.UNSIGNED_SHORT,0);
    }
    global.RoadCone.submit(gpu,loose?.cones);
    if(masked)gl.disable(gl.SCISSOR_TEST);
    ctx.drawImage(canvas,0,0,width,size,eng.cameraX-8,eng.groundY-top,w+16,height);
    return true;
  }
  function flat(ctx,eng,w,train){
    // Affine scan bands keep the walkway continuous on Canvas-only devices.
    const {canvas,back,front,w:period}=surface;
    const cx=eng.cameraX+w*.5;
    const minY=Math.floor(.345*back/(1-back/1080));
    const maxY=Math.ceil(.345*front/(1-front/1080));
    const start=Math.floor((cx-w*.59-18)/period),end=Math.floor((cx+w*.59+18)/period);
    for(let i=start;i<=end;i++){
      const origin=i*period-cx;
      // Inverse projection, one destination row at a time. Wide markings
      // at a screen edge otherwise break into conspicuous stair steps.
      for(let y=minY;y<maxY;y++){
        const z0=y/(.345+y/1080),z1=(y+1)/(.345+(y+1)/1080);
        const scale=1+(y+.5)/372.6;
        ctx.drawImage(canvas,0,Math.max(0,z0-back),period,z1-z0,
          cx+origin*scale,eng.groundY+y,period*scale+.72,1.3);
      }
    }
    global.RoadDeck.draw(ctx,eng,w,surface);
  }
  function select(eng,bg,train){
    const key=train?'train':eng.shore?'pier':eng.biomeKey;
    if(surface?.key!==key||surface.bg!==bg){
      const fresh=otherSurface?.key===key&&otherSurface.bg===bg?otherSurface:
        global.RoadSurface.make(key,bg,eng.projection||global.GameRenderer._stageProjection);
      otherSurface=surface;
      surface=fresh;
    }
  }
  function prepare(eng,bg,train){
    if(!bg?.width)return;
    select(eng,bg,train);
    prime();
    if(gpu&&!disabled&&gpu.loaded!==surface){
      try{upload();}
      catch(error){disabled=true;console.warn('Road mesh unavailable',error);}
    }
  }
  function draw(ctx,eng,w,h,bg,train){
    select(eng,bg,train);
    const loose=global.RoadScatter.prepare(eng,surface);
    let done=false;
    try{
      done=mesh(ctx,eng,w,h,train,loose);
    }catch(error){
      disabled=true;console.warn('Road mesh unavailable',error);
    }
    triangles=done?gpu.count/3:0;
    if(!done)flat(ctx,eng,w,train);
    global.RoadScatter.draw(ctx,eng,surface,loose,done);
  }
  function prime(){
    // Driver initialization and shader linking can overlap the artwork
    // downloads. Never replace a live renderer or create a third context.
    if(gpu||disabled||global.SpineWebGL?.renderer?.isCanvasStage||
       global.ArtQuality?.level==='low'||global.ArtRemaster?._classic)return;
    try{gpu=create();}
    catch(error){disabled=true;console.warn('Road mesh unavailable',error);}
  }
  global.RoadWorld={draw,prepare,prime,get triangles(){return triangles;}};
})(window);
