(function(global) {
  'use strict';

  // Artwork coordinates in percent of the original, unpadded PNG. The receiver,
  // sight rail and barrel are different on the classic and painted versions.
  // Entries are [fitting, optic, muzzle, accent]. Fitting and muzzle also give
  // width in percent, height in drawing units (400 across) and rotation in degrees.
  const mounts = {
    pistol: [[15,90,25,32,4], [36,7,66], [87,19,24,51], '#ffbb46'],
    deagle: [[18,90,24,31,3], [37,9,71], [87,21,24,53], '#84ddff'],
    uzi: [[35,84,16,45], [38,11,72], [88,22,22,48], '#ff9845'],
    mp5: [[60,76,11,27,-25], [45,16,75], [88,33,23,36], '#71e6c6'],
    ak47: [[56,73,14,30,-21], [45,11,83], [90,26,19,29], '#ff7234'],
    m4laser: [[49,79,12,34,-9], [42,15,88], [91,39,18,33], '#7eeadd'],
    scar: [[44,79,11,29], [44,19,94], [90,36,19,25], '#ffe37d'],
    doublebarrel: [[41,32,20,45], [48,10,57], [90,21,19,42], '#ff8843'],
    spas12: [[47,30,17,34], [44,11,74], [91,27,17,31], '#f97d37'],
    crossbow: [[20,62,18,29,-5], [42,36,80], [92,40,13,16], '#ff773b'],
    sniper: [[38,75,12,26,-4], [37,20,127], [90,44,19,27], '#76eeca'],
    m249: [[50,77,14,37], [40,22,75], [91,36,17,26], '#e9c254'],
    flamer: [[50,77,24,38], [25,16,67], [87,24,15,39], '#ff6935'],
    grenadelauncher: [[52,43,20,52], [48,10,63], [89,35,20,49], '#ffc444'],
    minigun: [[32,80,23,30], [49,27,62], [84,50,12,78], '#ff973d'],
    rpg: [[34,42,16,43], [54,29,69], [68,41,12,39], '#ff7946'],
    cryo: [[45,62,20,30], [36,8,62], [80,48,18,48], '#72ebff'],
    tesla: [[33,59,16,39], [29,8,62], [85,39,15,52], '#77defe'],
    plasma: [[31,31,19,41], [30,12,62], [83,43,15,88], '#ee99ff'],
    railgun: [[32,50,18,37], [34,8,71], [84,45,19,74], '#63fbf6'],
    chainsaw: [[36,67,16,43], [39,35,60], null, '#ffa345'],
    katana: [[14,47,19,23,4], [30,50], null, '#ff673d'],
    lightsaber: [[16,50,17,25], [34,50], null, '#73dffc']
  };
  const painted = {
    pistol: [[15,89,26,35,4], [38,8,70], [86,18,23,60]],
    deagle: [[18,88,25,32,3], [37,9,75], [86,22,23,58]],
    uzi: [[38,83,15,45], [37,11,75], [88,22,22,46]],
    katana: [[14,46,19,27,5], [33,49]],
    doublebarrel: [[37,32,19,43], [47,11,64], [90,20,19,43]],
    spas12: [[35,42,20,44], [45,7,74], [91,29,17,42]],
    mp5: [[58,77,10,28,-24], [44,14,78], [88,33,23,42]],
    ak47: [[43,73,20,37,-20], [32,15,90], [90,27,19,36]],
    m4laser: [[49,79,12,36,-9], [42,15,89], [91,42,17,30]]
  };
  const cold = ['#d3d9db','#66798a','#303b4c','#131b27','#49545f'];
  const gold = ['#fff0ab','#e5a84e','#a66929','#55311b','#edbd71'];
  const carbon = ['#79818b','#363f4b','#252732','#11121c','#3d424f'];
  const copper = ['#ffe7be','#ec8749','#b15a34','#602416','#da7140'];
  const ink = '#100f18';

  function compose(id, level, img, isPainted) {
    const m = mounts[id];
    if (!m || !img) return null;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;
    const [fitting, sight, muzzle] = isPainted && painted[id] || m;
    const accent = m[3];
    const evo = level >= 5;
    const blade = id === 'katana' || id === 'lightsaber';
    const energy = ['cryo','tesla','plasma','railgun'].includes(id);
    const shotgun = id === 'doublebarrel' || id === 'spas12';
    const s = iw / 400, h = ih / s;
    const x = n => n * 4, y = n => h * n / 100;
    const left = Math.ceil(6*s), top = Math.ceil((blade ? 12 : Math.max(4,45-y(sight[1]))) * s);
    const c = document.createElement('canvas');
    c.width = left + iw + Math.ceil(8*s);
    c.height = top + ih + Math.ceil((blade ? 12 : 7)*s);
    const g = c.getContext('2d');
    // These two legacy sheets include a stray fragment left of the stock.
    const trim = needsTrim(id,isPainted) ? Math.floor(iw*.049) : 0;
    g.drawImage(img,trim,0,iw-trim,ih,left+trim,top,iw-trim,ih);
    const result = { canvas:c, pL:left/iw, pR:(c.width-iw-left)/iw, pT:top/ih, pB:(c.height-ih-top)/ih };
    if (level<=1) return result;
    g.translate(left,top);
    g.scale(s,s);
    g.lineJoin = 'round';
    g.lineCap = 'round';

    function line(x1,y1,x2,y2,tone,weight=1) {
      g.strokeStyle=tone;g.lineWidth=weight;
      g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    }
    function gradient(y,h,palette) {
      const grad=g.createLinearGradient(0,y,0,y+h);
      [0,.16,.46,.88,1].forEach((p,i)=>grad.addColorStop(p,palette[i]));
      return grad;
    }
    function shell(x,y,w,h,palette=carbon,bevel=3,border=2.3) {
      const r=Math.min(w/3,h/3,bevel);
      g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.lineTo(x+w,y+r);
      g.lineTo(x+w,y+h-r);g.lineTo(x+w-r,y+h);g.lineTo(x+r,y+h);
      g.lineTo(x,y+h-r);g.lineTo(x,y+r);g.closePath();
      g.fillStyle=gradient(y,h,palette);g.fill();
      g.strokeStyle=ink;g.lineWidth=border;g.stroke();
      line(x+r+1,y+2,x+w-r-1,y+2,'#fff5d54d',1.25);
    }
    function rivet(X,Y,r=2.8) {
      g.fillStyle=ink;g.beginPath();g.arc(X,Y,r,0,Math.PI*2);g.fill();
      line(X-r*.34,Y+.5,X+r*.4,Y-.8,'#a8a9a8',1.25);
    }
    function light(X,Y,W,H,color) {
      g.save();
      g.translate(X,Y);g.scale(W,H);
      g.globalAlpha *= .7;
      const grad=g.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'#fffbdc');grad.addColorStop(.24,color);grad.addColorStop(1,color+'00');
      g.fillStyle=grad;g.globalCompositeOperation='lighter';g.fillRect(-1,-1,2,2);
      g.restore();
    }
    function clippedDetail(draw) {
      // Draw the finish into the existing silhouette without leaking a
      // second outline, particularly along the curved blades.
      g.save();g.globalCompositeOperation='source-atop';draw();g.restore();
    }
    function place([u,v,w,H,angle=0],fn) {
      g.save();g.translate(x(u),y(v));g.rotate(angle*Math.PI/180);
      fn(x(w),H);g.restore();
    }
    const trimMetal = evo ? (energy ? copper : gold) : cold;

    function clamp(W,H) {
      shell(-W/2,-H/2,W,H,carbon,5);
      shell(-W/2+2,-H/2+4,W-4,H*.46,trimMetal,3,1.7);
      rivet(7-W/2,-H*.17);rivet(W/2-7,-H*.17);
      const n=Math.max(2,Math.floor(W/17));
      for(let j=0;j<n;j++){
        const X=(j-(n-1)/2)*8;
        line(X-2,H*.28,X+1,H*.11,ink,4);
        line(X-.6,H*.31,X+2,H*.14,evo?accent:'#8b929b',1.45);
      }
    }
    function cell(W,H) {
      const col = evo ? accent : energy ? '#62d8ef' : '#ffc25e';
      shell(-W/2,-H/2,W,H,cold,6);
      shell(-W*.41,-H*.33,W*.82,H*.66,carbon,3,1.5);
      for(let k=-2;k<=2;k++) {
        const X=k*W*.14;
        line(X-2,H*.14,X+2,-H*.17,col,4.4);
        line(X+1,-H*.11,X+2,-H*.18,'#fffada',1.6);
      }
      if (evo) light(0,0,W*.6,H*.6,accent);
    }
    function shells(W,H) {
      const count = id==='grenadelauncher' ? 3 : 4;
      shell(-W/2,-H*.39,W,H*.78,carbon,4);
      const pitch=(W-9)/count;
      for(let i=0;i<count;i++){
        const X=-W/2+5+i*pitch;
        shell(X,-H/2,pitch-1,H,shotgun?['#ffb4a1','#dd5142','#a42f26','#59181b','#af3728']:gold,3,1.8);
        shell(X-1,H*.14,pitch+1,H*.3,gold,2,1.4);
        line(X+3,-H*.33,X+3,-H*.09,'#fff0c391',1.5);
      }
      shell(-W/2-1,-H*.1,W+2,H*.2,evo?gold:carbon,2,1.6);
    }
    function grip(W,H) {
      const plasma = id==='lightsaber';
      shell(-W/2,-H/2,W,H,carbon,3);
      clippedDetail(()=>{
        for(let i=-2;i<=2;i++){
          const X=i*W*.175;
          line(X-6,H*.34,X+6,-H*.34,plasma?'#586b80':'#912635',7);
          line(X-8,H*.28,X+5,-H*.35,plasma?'#b6d6e5':'#e26b62',1.6);
        }
      });
      for(const sign of [-1,1]) shell(sign*W/2-4,-H*.55,9,H*1.1,gold,2);
    }
    function optic(W) {
      const scope = id==='sniper'||id==='m4laser'||id==='crossbow'||id==='ak47'||id==='scar';
      const glass = evo ? accent : energy ? '#b7f5ff' : '#fe6b42';
      const lens = ['#e1fcff',glass,'#2c6277','#182330','#466079'];
      // Foot and rails overlap the steel receiver, not the empty top margin.
      shell(-W*.4,-6,W*.8,13,carbon,3);
      for(let i=-1;i<=1;i++) rivet(W*.23*i,1,2.4);
      if (scope) {
        const H=id==='sniper'?26:21;
        shell(-W*.3,-17,W*.58,14,trimMetal,3);
        shell(-W/2,-16-H*.5,W,H,carbon,5);
        shell(-W*.52,-16-H*.56,W*.19,H*1.12,cold,3);
        shell(W*.23,-16-H*.65,W*.26,H*1.3,carbon,4);
        shell(W*.4,-16-H*.61,6,H*1.22,evo?gold:trimMetal,1,1.6);
        shell(-W*.14,-21-H*.58,W*.23,10,trimMetal,2);
        line(W*.49,-22,W*.49,-11,glass,4);
        if(evo) light(W*.49,-17,13,12,glass);
      } else {
        shell(-W*.34,-28,W*.69,25,carbon,6);
        shell(-W*.21,-24,W*.47,16,lens,3,1.8);
        line(-W*.09,-12,W*.025,-21,'#c4f4ff',1.8);
        shell(-W*.4,-25,W*.13,22,trimMetal,2);
        line(W*.33,-21,W*.33,-9,glass,3);
        if(evo) light(W*.3,-16,11,11,glass);
      }
    }

    if (blade) place(fitting,grip);
    else if (shotgun || id==='grenadelauncher') place(fitting,shells);
    else if (energy || id==='flamer') place(fitting,cell);
    else place(fitting,clamp);

    if (level>=3) {
      if (blade) {
        const X=x(sight[0]),Y=y(sight[1]);
        shell(X-9,Y-h*.53,18,h*1.06,carbon,5);
        shell(X-4,Y-h*.49,9,h*.98,gold,3,1.8);
        for (const sign of [-1,1]) shell(X-12,Y+sign*h*.425-5,24,11,trimMetal,4,1.7);
        rivet(X,Y,4.5);
      } else if (id==='chainsaw') {
        shell(102,y(33),108,14,cold,4);
        shell(107,y(33)-7,33,23,carbon,5);
        rivet(119,y(33)+4,4);
        for(let k=0;k<4;k++) line(152+k*13,y(33)+10,157+k*13,y(33)+3,ink,3.8);
      } else {
        g.save();g.translate(x(sight[0]),y(sight[1]));
        optic(sight[2]);g.restore();
      }
    }

    function muzzleJacket(W,H) {
      if (id==='crossbow') {
        line(-W*.75,0,0,0,'#2d3740',8);
        shell(-W*.64,-H*.65,W*.59,H*1.3,trimMetal,4,1.8);
        for(let i=0;i<3;i++) line(-W*.5+i*6,-H*.5,-W*.5+i*6,H*.5,ink,2.4);
        return;
      }
      if (energy || id==='minigun') {
        // Leave the actual plasma, coil or spinning barrels visible between the braces.
        for(const sign of [-1,1]) {
          shell(-W*.5,H*.4*sign-7,W,14,carbon,4);
          shell(sign*W*.39-7,-H*.51,14,H*1.02,trimMetal,4);
          line(sign*W*.39,-H*.28,sign*W*.39,H*.24,evo?accent:'#8fb8ca',3);
        }
        if(evo) light(0,0,W*.64,H*.43,accent);
        return;
      }
      shell(-W/2,-H/2,W,H,id==='rpg'?gold:carbon,6);
      shell(-W/2,-H*.52,W*.16,H*1.04,trimMetal,3);
      shell(W*.34,-H*.49,W*.16,H*.98,trimMetal,3);
      const n = Math.max(3,Math.floor(W/16));
      for(let i=0;i<n;i++) {
        const X=(i-(n-1)/2)*W*.58/n;
        line(X-2,H*.15,X+1,-H*.18,ink,5.1);
        line(X-.4,H*.21,X+3,-H*.12,evo?accent:'#a6afb9',1.45);
      }
    }
    if (level>=4) {
      if (blade) {
        const saber = id==='lightsaber';
        clippedDetail(()=>{
          if (saber) {
            // Keep the original blade's feathered edge and white core.
            g.globalAlpha = .68;
            line(149,h*.31,382,h*.31,evo?'#6356ed':'#1481dd',6);
            line(149,h*.66,382,h*.66,evo?'#807dff':'#21dfff',6);
          } else {
            g.beginPath();g.moveTo(x(36),y(62));
            g.quadraticCurveTo(339,y(72),395,y(8));
            g.lineWidth=evo?14:7;g.strokeStyle=evo?'#e43519':'#e2814f';g.stroke();
            g.lineWidth=evo?4.5:2;g.strokeStyle='#fff7c9';g.stroke();
          }
        });
        shell(x(sight[0])+7,y(30),22,y(40),trimMetal,4);
      } else if (id==='chainsaw') {
        clippedDetail(()=>{
          for(let j=0;j<7;j++){
            line(210+j*22,y(44),219+j*22,y(34),evo?'#fe9239':'#faf3d5',7);
            line(210+j*22,y(81),202+j*22,y(91),evo?'#fe9239':'#faf3d5',7);
          }
          shell(197,y(54),134,y(16),carbon,7);
          for(let i=0;i<8;i++) line(209+15*i,y(65),217+15*i,y(57),evo?accent:'#b1bec8',5);
        });
      } else place(muzzle,muzzleJacket);
    }
    if (evo) {
      // Finishes stay on metal. The bright parts are kept small even at game scale.
      clippedDetail(()=>{
        if (blade) {
          line(142,y(49),212,y(49),accent,6);
          light(x(sight[0])+21,y(50),46,27,accent);
        } else {
          const X=x(sight[0]),Y=y(sight[1])+h*.105;
          shell(X-36,Y-7,73,16,carbon,4);
          line(X-28,Y,X+6,Y,accent,3.8);
          for(let j=0;j<3;j++) line(X+13+j*6,Y+3,X+16+j*6,Y-3,accent,2.5);
          if(muzzle){
            const mx=x(muzzle[0]),my=y(muzzle[1]);
            light(mx,my,x(muzzle[2])*.48,muzzle[3]*.28,accent);
          }
        }
      });
    }
    return result;
  }


  // A single composite per equipped source. Upgrading replaces the old GPU
  // texture instead of retaining five full-size canvases per weapon.
  const equipped = new WeakMap();
  function texture(id,level,img,painted,makeTexture) {
    if (!img || (level<=1 && !needsTrim(id,painted))) return null;
    const cached=equipped.get(img);
    if (cached?.level===level && cached.id===id && cached.painted===painted) return cached;
    const fit=compose(id,level,img,painted);
    if (!fit) return null;
    const {canvas,...pads}=fit;
    const model = {id, level, painted, ...pads,
      texture:makeTexture(canvas), aspect:canvas.width/canvas.height};
    equipped.set(img,model);
    cached?.texture.dispose();
    return model;
  }

  function needsTrim(id,isPainted) {
    return id==='crossbow' || (id==='doublebarrel' && !isPainted);
  }

  // Decode the original PNG only when the UI actually needs it. The HUD
  // and upgrade dialog can open before the WebGL scene has been initialised.
  const urls = new Map();
  function icon(id,cls,level,paintedUrl,compare) {
    if (!mounts[id]) return '';
    const lv=Math.max(1,Math.min(5,Math.round(level||1)));
    const source=paintedUrl || './assets/weapons/'+id+'.png?v=v51';
    const key=id+'-'+lv+'-'+(paintedUrl?'painted':'classic');
    const composite=lv>1 || compare || needsTrim(id,!!paintedUrl);
    const url=composite && urls.get(key);
    const pending = composite && !url;
    const data = pending ? ' data-weapon-kit="'+key+'"' : '';
    return '<img class="'+cls+'" src="'+(url||source)+'" alt="'+id+'" draggable="false"'+data+'/>';
  }
  function finishIcon(event) {
    const img=event.target;
    const key=img.dataset?.weaponKit;
    if (!key || img.tagName!=='IMG') return;
    delete img.dataset.weaponKit;
    if (urls.has(key)) { img.src=urls.get(key); return; }
    const [id,level,style]=key.split('-');
    const fit=compose(id,+level,img,style==='painted');
    if (!fit) return;
    let c=fit.canvas;
    if (+level===5 && (id==='uzi'||id==='mp5')) {
      const pair=document.createElement('canvas');
      pair.width=Math.round(c.width*1.25);pair.height=Math.round(c.height*1.31);
      const g=pair.getContext('2d');
      g.globalAlpha=.78;g.drawImage(c,pair.width-c.width,0);
      g.globalAlpha=1;g.drawImage(c,0,pair.height-c.height);
      c=pair;
    }
    let url;
    try { url=c.toDataURL('image/png'); }
    catch (_) { return; } // Leave the source icon visible on a restricted origin.
    if (urls.size>=32) urls.delete(urls.keys().next().value);
    urls.set(key,url);
    img.src=url;
  }
  document.addEventListener('load',finishIcon,true);
  global.WeaponModules = {compose,texture,icon};
})(window);
