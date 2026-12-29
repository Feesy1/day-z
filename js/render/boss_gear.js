// Equipment lives in the same scene graph as the owner. Plane and strip
// vertices are shared by the GPU renderer and the offline Canvas renderer.
(function(global){
  'use strict';
  function paint(w,h,draw) {
    const tex=document.createElement('canvas');
    tex.width=w;tex.height=h;
    const c=tex.getContext('2d');
    c.lineJoin='round';c.lineCap='round';
    draw(c);
    return tex;
  }

  function path(c,d,fill,edge,width=4) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
    return p;
  }

  function tank(c) {
    const ink='#0b0c12';
    const tube='M90 73 Q95 39 61 24 Q30 12 7 47';
    path(c,tube,null,ink,17);
    path(c,tube,null,'#3c4651',9);
    path(c,'M91 46 Q57 -4 20 30',null,'#9b9b8b',3);
    path(c,'M66 70 L68 39 L112 39 L108 69Z','#676f7b',ink,5);
    path(c,'M101 43 L119 26 L126 30 L120 53Z','#b6a575',ink);
    for(let i=0;i<5;i++){
      c.fillStyle=i%2?'#2a2a32':'#bcbdae';c.fillRect(73+i*6,48,5,11);
    }
    const l=c.createLinearGradient(36,0,131,0);
    ['#180e14','#763021','#c33c1b','#fb7740','#be2f13','#611c17','#331519'].forEach((col,i)=>l.addColorStop(i/6,col));
    const skin=path(c,'M40 104 Q38 65 77 63 L100 62 Q134 67 134 99 L131 253 Q130 281 111 282 L57 283 Q35 282 36 260Z',l,ink,7);
    c.save();c.clip(skin);
    path(c,'M70 74 Q89 64 109 72 Q93 82 66 81Z','#ffb772');
    path(c,'M70 88 L79 81 L76 263 L66 264Z','#ffd29d43');
    path(c,'M118 110 L120 213 L110 222 L120 236 L111 300 L136 300 L136 84Z','#160d19a8');
    for(let i=1;i<58;i++) {
      const x=38+(i*59)%96,y=93+(i*43)%182;
      path(c,'M'+x+' '+y+'l'+(3+i%11)+' -'+(1+i%9)+'l-4 6Z',i%4?'#27132074':'#ffa963d9');
    }
    path(c,'M59 159 L84 126 L111 156 L82 194Z','#ebb630',ink,4);
    path(c,'M72 166 Q70 158 80 153 L83 160 Q90 154 86 143 Q106 161 89 174 L85 161 L81 174Z','#1d141c');
    for(const y of [106,215,265]) {
      const strap=c.createLinearGradient(34,0,142,0);
      strap.addColorStop(0,'#1b2028');strap.addColorStop(.54,'#798391');strap.addColorStop(1,'#141a22');
      path(c,'M32 '+y+' q44 9 110 -2 v20 q-55 12 -111 1Z',strap,ink,5);
      path(c,'M51 '+(y+6)+' q23 4 55 0',null,'#d7dccf',2.4);
      c.fillStyle='#0a1119';c.fillRect(94,y+6,10,10);
      c.fillStyle='#c1bca0';c.fillRect(96,y+7,5,4);
    }
    c.restore();
    // A pressure dial at the shoulder gives the charge a fixed source.
    c.fillStyle=ink;c.beginPath();c.arc(88,39,23,0,Math.PI*2);c.fill();
    c.fillStyle='#e2d5a5';c.beginPath();c.arc(88,39,17,0,Math.PI*2);c.fill();
    path(c,'M73 33 Q75 25 86 24 L86 30 L78 36Z','#ba3529');
    path(c,'M94 47 L78 29 L90 40Z','#271716',ink,1.3);
  }

  function coat(c){
    const body=path(c,'M7 8 C125 11 163 66 295 45 L269 60 L300 68 L242 72 Q258 84 295 92 L249 105 L279 119 L231 117 L212 147 L200 127 L154 141 L174 115 L125 135 L136 114 L62 126 L8 76Z','#4b1023','#130e18',7);
    c.save();c.clip(body);
    path(c,'M8 3 Q72 13 130 23 T309 38 L308 70 Q186 82 134 51 T18 30Z','#a22b36');
    path(c,'M11 38 C93 15 157 105 273 72 Q263 110 194 95 T12 59Z','#822439');
    path(c,'M17 56 Q70 45 149 92 Q79 77 58 99 L8 73Z','#2e1024');
    path(c,'M109 73 Q158 105 243 92 L218 105 C165 116 156 87 109 73Z','#cf3b3f');
    path(c,'M13 21 C100 21 148 79 286 56',null,'#ff8366',3);
    path(c,'M153 59 C193 71 242 74 283 66',null,'#e1a061',2.7);
    path(c,'M133 41 L160 69 L186 56 L168 81 L160 71 L154 78Z','#be7444','#491d2a',2);
    path(c,'M148 59 L160 69 L178 60',null,'#ffb678',2);
    for(let j=0;j<20;j++){
      const x=53+(j*41)%207,y=47+Math.sin(j*3.93)*28+j*2;
      path(c,'M'+x+' '+y+'l'+(9+j%21)+' 5l-7 0Z',j%3?'#1e0a1e74':'#e2806582');
    }
    c.restore();
  }

  function flutter(mesh,t,speed,shock) {
    const pos=mesh.geometry.attributes.position,N=pos.count/2-1;
    // Simulate a travelling crease and lift the free end with velocity.
    for(let i=0;i<=N;i++){
      const u=i/N,k=t*7.7-u*5.2;
      const x=u*(39+speed*8)+u*u*(Math.sin(k*1.1)*1.6+shock*4);
      const y=-u*(29-speed*23)+u*u*(Math.sin(k)*3.6+Math.sin(k*1.62)*1.2+shock*9);
      const h=12+u*1.7*Math.cos(k);
      pos.setXYZ(2*i,x,y+h-5,0);
      pos.setXYZ(2*i+1,x,y-h-5,0);
    }
    pos.needsUpdate=true;
  }

  function attach(rec,opts,base,tex,material,strip){
    const z=opts.actor || opts.fallen;
    const fuel=z?.type==='fire_chief';
    const sash=z?.type==='general_z' && (z.duel?.day || z.day)===27;
    if(rec.backGear)rec.backGear.visible=fuel||sash;
    if(!fuel && !sash)return;
    const T=global.THREE;
    if(!rec.backGear) {
      const image=fuel ? paint(155,294,tank) : paint(312,164,coat);
      const geo=fuel ? new T.PlaneGeometry(19,36) : strip();
      const mesh=new T.Mesh(geo,material(tex(image)));
      mesh.frustumCulled=false;
      rec.torsoG.add(mesh);
      rec.backGear=mesh;
    }
    const mesh=rec.backGear;
    mesh.renderOrder=base;
    if (fuel) {
      mesh.position.set(15-(opts.fall||0)*6,14,0);
      mesh.rotation.z=-.109+Math.sin((z.animTime||0)*7.4)*.016;
      mesh.material.color.setHex(z.backWeakTimer>0 ? 0xffe6af : 0xe7dada);
    } else {
      mesh.position.set(4,22,0);
      mesh.rotation.z=-.55*rec.torsoG.rotation.z-(opts.fall||0)*1.13;
      mesh.scale.x=1-(opts.fall||0)*.62;
      flutter(mesh,opts.time,z.state==='blitz_dash'?1:z._moveBlend*.32||0,opts.flinch||0);
    }
  }

  // The emissive parts of the two reactor bodies are painted into the
  // torso and head. Keep their ink, and shade the hot pigment in UV space.
  // Normal maps, limb occlusion, flipping and the fall all stay intact.
  function emitter(mat,head){
    if(!mat._artLitEnhanced)return null;
    const T=global.THREE;
    const current={value:new T.Vector4(0,0,0,head?1:0)};
    mat.userData.pulse=current.value;
    const normal=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=> 'zd_art_core_96';
    mat.onBeforeCompile=function(shader,gl){
      normal.call(this,shader,gl);
      shader.uniforms.uReactor=current;
      const colour=[
        'vec2 q=vec2(vUv.x,1.0-vUv.y);',
        'float isEye=uReactor.w;',
        'float zone=1.0-smoothstep(0.113,0.194,length((q-vec2(.416,.444))*vec2(.94,.88)));',
        'float eye=1.0-smoothstep(.04,.073,length((q-vec2(.274,.379))*vec2(.30,1.0)));',
        'float hot=smoothstep(.012,.103,zdHot);',
        'float mask=mix(zone,eye,isEye)*hot;',
        'float level=texelColor.r*.7+texelColor.g*.3;',
        'vec3 powered=mix(texelColor.rgb,vec3(.69,.32,1.)*level,uReactor.y);',
        'powered+=vec3(.18,.43,.52)*uReactor.x*level;',
        'vec3 coal=vec3(.011,.026,.043)*(.22+level*1.36);',
        'texelColor.rgb=mix(texelColor.rgb,mix(powered,coal,uReactor.z),mask);',
        'diffuseColor *= texelColor;'
      ].join('\n');
      shader.fragmentShader='uniform vec4 uReactor;\n'+shader.fragmentShader
        .replace('vec4 texelColor = texture2D( map, vUv );',
          '$& float zdHot=texelColor.r-texelColor.b*.86;')
        .replace('diffuseColor *= texelColor;',colour);
    };
    return current;
  }
  function reactor(rec,opts,material){
    const c=opts.actor||opts.fallen;
    if(!c || !(c.type==='colossus'||c.type==='overlord'))return;
    if(!rec.power){
      const parts=rec.tpl.parts;
      const head=material(parts.head.frontMat.map),chest=material(parts.torso.frontMat.map);
      rec.power={head,chest,eyes:emitter(head,true),core:emitter(chest,false)};
    }
    const p=rec.power;
    if(!p.core || !p.eyes || opts.useWhite)return;
    const d=c.duel||{},t=opts.time,awake=!!opts.actor;
    const instability=awake && c.state==='beam_charge' ? 1 :
      d.phase===3?.87:d.phase===2?.37:0;
    const dead=awake?0:Math.min(1,Math.max(0,((opts.progress||0)-.14)*1.76));
    const beat=global.VfxSystem.reduced?.48:.5+.5*Math.sin(t*(5.2+instability*6));
    const heat=awake?(beat*.52+instability*.53):1-dead;
    p.core.value.set(heat,instability,dead,0);
    p.eyes.value.set(heat*.56,instability*.65,Math.min(1,dead*1.43),1);
    rec.headM.material=p.head;
    rec.torsoM.material=p.chest;
  }

  // Canvas uses the same local coordinates. Bake each palette once.
  const plates=new WeakMap();
  function canvas(image,p){
    const mode=p.z>.21?(p.z>.59?2:1):p.y>.54?3:0;
    if(!mode)return image;
    const bank=plates.get(image)||[];
    if(bank[mode])return bank[mode];
    const c=document.createElement('canvas'),w=c.width=image.width,h=c.height=image.height;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(image,0,0);
    const data=g.getImageData(0,0,w,h),a=data.data,eye=p.w===1;
    const tone=mode===3?[.69,.34,1.14]:mode===1?[.55,.29,.31]:[.12,.18,.23];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=x/w-(eye?.274:.416),dy=y/h-(eye?.379:.444);
      if(eye ? dx*dx*.09+dy*dy>.0052 : dx*dx*.88+dy*dy*.77>.032)continue;
      const i=(y*w+x)*4;
      const hot=Math.min(1,Math.max(0,(a[i]-a[i+2]*.86-6)/58));
      const level=a[i]*.78+a[i+1]*.22;
      for(let j=0;j<3;j++)a[i+j]+=(tone[j]*level-a[i+j])*hot;
    }
    g.putImageData(data,0,0);
    bank[mode]=c;
    plates.set(image,bank);
    return c;
  }
  global.BossGear={attach,reactor,canvas,tank};
})(window);