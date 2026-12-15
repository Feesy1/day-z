/* Hand-drawn insignia in local part coordinates. Painted once per source,
   then shared by both render paths, every pose and the impact material. */
(function (global) {
  'use strict';
  const cache = new WeakMap();
  const ink = '#100f19';
  function dress(id, part, original) {
    const hero = id === 'ref_alex', head = part.startsWith('head');
    const leap = id === 'ref_leaper', chief = id === 'ref_fire_chief';
    const iron = id === 'colossus', alpha = id === 'alpha_butcher';
    if (!(hero || leap || chief || iron || alpha)) return original;
    if (!head && part !== 'torso' && !(hero && part === 'arm_full')) return original;
    if (!original?.image) return original;
    const key = id + '/' + part;
    let group = cache.get(original);
    if (!group) cache.set(original, group = new Map());
    if (group.has(key)) return group.get(key);

    const image = original.image;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const g = canvas.getContext('2d',{willReadFrequently:true});
    g.drawImage(image, 0, 0);
    g.scale(canvas.width/100, canvas.height/100);
    g.globalCompositeOperation = 'source-atop';
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const shape = (path, fill, stroke = ink, width = 1.45) => {
      const p = new Path2D(path);
      if (fill) {g.fillStyle = fill; g.fill(p);}
      if (stroke) {g.lineWidth = width; g.strokeStyle = stroke; g.stroke(p);}
    };
    const line = (d, col, w) => shape(d,null,col,w);
    const shine = (x,y,r,col) => {
      const light = g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,col); light.addColorStop(1,'rgba(8,15,28,0)');
      g.fillStyle = light; g.fillRect(x-r,y-r,2*r,2*r);
    };
    const plate = (y,end,...colors) => {
      const c=g.createLinearGradient(0,y,0,end);
      colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));
      return c;
    };
    const stud = (x,y) => {
      g.beginPath(); g.arc(x,y,1.8,0,Math.PI*2);
      g.fillStyle='#242634'; g.fill();
      g.beginPath(); g.arc(x-.35,y-.4,.93,0,Math.PI*2);
      g.fillStyle='#eddfbe'; g.fill();
    };
    const gold = plate(6,37,'#fff6b8','#dca342','#8d451a','#ffd384');
    const steel = plate(3,44,'#99b1be','#425465','#2d3546','#172337','#748c98');
    if (hero) {
      // Two warm stitched bars recur on the headband and chest harness.
      if (head) {
        line('M81 40 L79 48 M85 40 L83 48','#450e18',2.85);
        line('M81 40 L79 48 M85 40 L83 48','#ffb04e',1.45);
      } else if (part === 'arm_full') {
        shape('M3 29 L12 21 L15 50 L10 73 L4 61Z','#1d2634','#0a0c12',1);
        line('M5 38 L11 33 L12 41 M6 51 L12 46 L13 54','#feb456',1.55);
      } else {
        shape('M44 37 L59 34 L60 45 L45 48Z','#1e2630');
        line('M47 41 L56 39 M47 44 L53 43','#f1c36d',1.2);
      }
    } else if (chief) {
      if (head) {
        shape('M9 35 Q15 1 43 2 Q79 2 82 43 L68 39 Q60 11 46 7 Q60 17 58 37 L47 36 L42 15 L31 7 L14 35Z',gold);
        line('M48 5 Q66 8 73 37','#fff0ad',1.35);
        shape('M15 33 L17 16 L29 6 L43 16 L40 34Z',gold);
        shape('M19 18 L29 11 L39 17 L37 30 L21 31Z','#692531');
        line('M23 22 L29 17 L35 21 M23 28 L29 23 L35 27','#ffe9a1',2.3);
        shape('M67 36 L79 38 L85 45 L81 54 L67 50 L63 44Z',steel);
        stud(72,43); stud(79,46);
        line('M7 43 L3 67 M12 44 L10 57 M60 47 L54 65','#ffecc480',1.7);
      } else {
        shape('M13 16 L25 13 L57 79 L47 86Z','#262430');
        line('M19 18 L52 81','#dc993f',2);
        shape('M47 24 L64 21 L62 39 L55 45 L48 39Z','#e7ad45');
        line('M50 30 L56 26 L61 29 M51 35 L56 31 L61 34','#672519',1.7);
        stud(24,30); stud(47,73);
      }
    } else if (leap) {
      if (head) {
        shape('M2 41 L4 8 L62 0 L99 0 L98 46 L76 57 L82 40 L64 21 L46 33 L51 23 L31 38 L18 26 L13 40Z',
          plate(0,51,'#f1e7f8','#be99ef','#59416e','#281631'),null);
        line('M17 20 L25 27 L29 14 L28 25 L44 14 L38 22 L64 9 M68 18 L83 24 L76 24 L89 33','#f2d8fa',1.9);
        line('M8 36 L17 21 L25 27 L29 17 M61 4 L58 12 L78 5 L74 15 L95 22 L86 31 L97 30 L88 43','#24172c',2.4);
        line('M57 64 L68 52 L63 60 L72 57 L62 70 L64 63 L55 71','#c079ed',2);
        if (part !== 'head_dead') {
          shine(46,53,13,'#ec7aff'); shine(22,56,10,'#da47ff');
          line('M44 54 L48 52 M21 56 L23 57','#ffddfc',4);
        }
      } else {
        line('M20 26 L44 49 L66 24 M24 44 L44 61 L62 42','#462451',6);
        line('M20 26 L44 49 L66 24 M24 44 L44 61 L62 42','#ce8afa',2);
      }
    } else if (alpha) {
      if (head) {
        shape('M1 34 L4 3 L72 -1 L91 17 L84 26 L67 23 L61 17 L46 37 L33 45 L21 35Z',
          plate(2,42,'#da9f72','#912e2f','#541923','#1a1117'));
        line('M5 27 Q34 32 49 25 L64 11 L84 21','#ed8a43',2.6);
        line('M4 23 Q24 -3 59 3 L72 9','#211620',2.4);
        shape('M54 2 L61 2 L36 32 L46 28 L27 51 L33 34 L26 38Z','#ffbb67');
        stud(11,21);stud(21,23);stud(73,17);
        shape('M62 36 L72 31 L72 62 L58 74 L51 73 L62 59Z',steel);
        stud(68,39);stud(67,56);
        line('M65 61 L56 69 M67 50 L70 47','#f7a353',1.3);
      } else {
        shape('M11 40 L46 56 L75 33 L81 55 L69 83 L15 80Z',plate(35,81,'#7c3a2f','#412128','#24171e'));
        line('M17 46 L45 61 L72 42','#cf803f',2);
        shape('M29 70 L44 51 L58 70 L50 70 L44 61 L37 70Z','#e7ad5e');
        stud(20,54);stud(68,53);
      }
    } else if (iron) {
      if (head) {
        shape('M5 37 L8 0 L85 0 L92 25 L73 31 L67 44 L54 48 L48 31 L29 33 L24 40Z',steel);
        line('M12 25 Q30 -4 61 2 Q79 4 87 18','#0c1421',2.2);
        shape('M13 28 L16 14 L38 4 L66 4 L53 11 L37 13 L28 27Z','#5d7484');
        line('M10 32 L27 31 L39 26 L52 27 L58 42 L66 40 L72 27 L89 22','#99cad6',1.5);
        shape('M6 38 L39 31 L51 35 L56 46 L50 52 L30 50 L20 45 L6 45Z','#0a1726');
        line('M9 41 L38 37 L48 39 L44 43 L29 45 L20 41','#25617c',4.2);
        line('M9 41 L38 37 L48 39 L43 41 L30 43','#aeffff',1.8);
        shine(36,39,14,'#5affffb8');
        stud(24,21);stud(50,20);stud(75,16);
        shape('M61 49 L67 43 L75 43 L80 50 L77 59 L66 62 L60 57Z',steel);
        stud(70,52);
      } else {
        shape('M24 37 L46 28 L57 34 L59 53 L46 62 L26 57Z',steel);
        shape('M29 40 L45 33 L52 37 L54 50 L44 56 L31 53Z','#10202b');
        line('M32 43 L48 37 M33 47 L50 41 M34 51 L50 45 M40 53 L50 49','#66e4ed',1.85);
        shine(41,45,17,'#41cfff64');
        line('M66 31 L77 20 M74 32 L84 24','#cee9ed',2);
      }
    }
    const tex = new global.THREE.CanvasTexture(canvas);
    tex.encoding = original.encoding;
    tex.minFilter = original.minFilter;
    tex.magFilter = original.magFilter;
    tex.generateMipmaps = original.generateMipmaps;
    group.set(key,tex);
    return tex;
  }

  global.CastArt = { dress };
})(window);
