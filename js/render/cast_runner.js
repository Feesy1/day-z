// The runner is drawn leaning into his stride. Bind the painted torso
// back to the neutral frame rather than forcing a front-view jacket to
// turn into a profile. Pattern coordinates use the approved pose sheet.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {path,oval,tile,edge,blend,ink}=M.tailorKit;
  const {sin,cos}=Math,unit=.152,lean=28*M.D;
  function runnerJacket(r){
    const c=cos(lean),s=sin(lean);
    const vertices=[154,333,181,291,211,211,283,178,348,177,386,255,386,292,418,328,400,368,421,405,316,404,243,412,230,390];
    const hull=[];
    for(let i=0;i<vertices.length;i+=2){
      const x=(vertices[i]-343)*unit,y=(vertices[i+1]-410)*unit;
      hull.push(c*x-s*y,s*x+c*y);
    }
    const xs=hull.filter((_,i)=>!(i&1)),ys=hull.filter((_,i)=>i&1);
    tile(r,'chest','chest',0,Math.min(...xs)-4,Math.min(...ys)-3.4,Math.max(...xs)+3.6,Math.max(...ys)+2.5,g=>{
      g.rotate(lean);g.scale(unit,unit);g.translate(-343,-410);
      const draw=(d,paint,w=0,stroke=ink)=>path(g,d,paint,w,stroke);
      const wash=(x,y,v,w,marks)=>blend(g,x,y,v,w,marks);
      const jean=wash(255,235,396,377,[[0,'#1c193a'],[.47,'#30406b'],[.79,'#465788'],[1,'#242543']]);
      const shirt=wash(217,306,400,402,[[0,'#bc3721'],[.43,'#ff7b12'],[.77,'#d94c16'],[1,'#942a1c']]);
      // Back panel and torn far armhole.
      draw('M177 304 Q197 263 218 245 L290 249 L258 345 L265 410 Q235 408 214 362 L206 353 L188 332 Q182 313 177 304Z','#161228',6.9);
      draw('M182 302 Q190 291 197 285 Q222 291 230 333 L244 380 L213 351 L198 329Z','#312643');
      draw('M188 307 L210 319 L231 365 L193 332Z','#663f40');
      draw('M207 293 Q229 306 237 356 L255 398 Q235 392 227 357 L216 345Z','#66647c',4.7);
      draw('M205 315 L223 312 L233 339 L218 342Z','#7e7280',3.3);
      oval(g,221,329,3.8,3.7,'#ffc460',2.2);
      draw('M236 359 L243 371 L245 382 L236 377Z','#e7b265');
      // Chest. The lower orange hem overlaps the pelvis even at the
      // most compressed point of the run and the recoil from a strike.
      draw('M209 239 L288 202 L369 268 L375 302 L392 343 L389 352 Q415 379 419 407 Q347 395 279 411 Q262 405 276 389 L265 381 L258 362 Q235 351 222 324 L205 283Z',shirt,6.6);
      draw('M202 277 L230 282 L277 289 Q272 340 350 356 L319 336 L366 339 L388 366 L359 366 Q338 374 314 391 L331 372 L281 381 L263 363 L258 348 Q253 315 222 309Z','#bc391b');
      draw('M248 328 Q265 354 302 356 L282 360 L291 365 Q260 354 248 328Z','#932421');
      draw('M270 387 Q302 369 354 368 Q335 370 299 389 L317 386 L284 400 L273 398Z','#6e2022');
      draw('M289 393 Q322 379 349 376 Q320 387 307 395 L331 393 L294 401 Q277 402 289 393Z','#ff9623');
      draw('M358 390 L392 369 L409 398 L389 390 L397 391 L387 379Z','#ec5e1f');
      draw('M240 312 Q258 336 303 340 L286 338 L306 350 Q257 340 240 312Z','#ff9b0f');
      draw('M267 357 L284 366 L314 365 L284 375Z','#ff6f0b');
      // Neck, collar and ribbing.
      draw('M211 252 Q196 244 206 206 L267 195 L283 277 Q268 316 250 312 Q218 306 211 252Z','#7c3527',6);
      draw('M211 247 L260 226 Q248 266 268 285 Q242 268 244 291 L217 277Z','#3c1b27');
      draw('M228 286 Q250 300 263 290 L255 302 Q240 299 228 286Z','#bd572e');
      draw('M220 288 Q256 339 285 299',null,4.3,'#932421');
      // The short waistcoat has a rolling outside hem and contrasting
      // piping. The upper seam stays underneath the shoulder socket.
      draw('M259 209 Q292 196 330 189 Q345 210 365 258 L384 302 Q404 311 416 326 Q413 356 370 393 C323 355 281 333 269 281 Q259 242 259 209Z',jean,6.7);
      draw('M283 216 Q283 272 312 306 L338 323 L317 319 L344 349 Q309 330 281 291Z','#58658e');
      draw('M313 295 Q335 313 373 314 L360 322 L366 326 L338 326 L348 320Z','#202346');
      draw('M335 334 Q365 334 393 311 Q378 337 361 344 L352 342 L364 351 Q352 348 335 334Z','#38456d');
      draw('M287 275 L274 281 L282 298 L307 296 L315 279Z','#101129');
      draw('M284 293 L309 280 L330 303 L318 318 L301 322Z','#797e9c',5.3);
      draw('M288 296 L309 285 L305 291 L293 299Z','#aeafbf');
      oval(g,307,305,5.2,5.8,'#ffc85e',2.54);
      draw('M272 263 L284 279 L290 282 L277 285 L287 302 Q264 264 265 223Z','#777a9d');
      draw('M287 317 Q328 353 368 373 L374 385 Q336 358 287 317Z','#bba8a6');
      draw('M325 337 L349 352 L368 370',null,3.9,'#17162e');
      draw('M383 303 Q392 311 410 325 L386 370 L371 363 Q393 325 383 303Z','#7c829e',3.68);
      draw('M390 313 L405 324 L408 330 L395 323Z','#efc792');
      draw('M366 358 Q348 350 342 342',null,2.4,'#626b97');
      for(const [x,y,k] of [[333,346,4.45],[353,361,3.63],[367,373,4.97]]){
        oval(g,x,y,k,k*1.1,'#d19052',2.36);
        oval(g,x-1.08,y-1.25,1.56,1.6,'#ffe7a7');
      }
    },9.3);
    r.edge.chest=hull;
  }
  function runnerHands(r){
    const skin='#eb894a',light='#ffbd68',sun='#ffe884',shade='#bc5233',deep='#7d342b',shadow='#411a26';
    function drawFar(c,outline){
      // Front palm with a curled thumb and stepped knuckles.
      c.save();c.rotate(-Math.PI*.5);
      const shell='M1.16 -2.96 L-1 -3.32 Q-2.25 -7.11 -6.62 -7.12 Q-9.17 -7.05 -9.83 -4.96 Q-10.52 -4.53 -10.38 -3.44 Q-12.14 -3.78 -12.86 -2.32 Q-13.41 -.81 -12.5 .18 Q-14.33 1.53 -13.27 3.43 Q-13.81 6.05 -11.03 6.55 Q-6.92 7.77 -4.8 5.85 Q-2.49 5.14 -1.06 3.09 L1.88 2.64Z';
      path(c,shell,outline?ink:deep,outline?1.95:0);
      if(!outline){
        path(c,'M-4.81 -4.55 Q-3.85 -5.9 -1.53 -3.47 L1.62 -2.79 L1.27 2.39 L-1.6 3.13 Q-3.95 6.23 -7.54 6.19 L-6.43 5.12 L-5.31 3.41 L-6.39 3.91 Q-3.84 -.22 -5.41 -1.08Z',shade);
        path(c,'M-3.81 -4.27 L-.98 -3.21 L1.35 -2.47 L1.17 .52 L-1.42 .68 L-4.34 3.29 L-3.07 .91Z',skin);
        path(c,'M-12 5.76 Q-8.51 7.02 -7.18 4.65 L-6.71 1.18 L-3.88 -1.4 L-6.53 -3.99 L-10.24 -3.93Z',shadow);
        path(c,'M-6.94 -5.4 Q-4.42 -5.08 -3.9 -4.18 L-4.72 -1.02 L-7.03 .65 L-11.21 -.5Z',ink);
        for(let i=0;i<4;i++){
          c.save();
          c.translate([-7.96,-10.07,-10.82,-10.96][i],[-5.09,-1.69,1.43,4.27][i]);
          c.rotate([.04,.18,.22,.07][i]);c.scale(1-.062*i,1-.056*i);
          path(c,'M-2.46 -.12 Q-2.47 -2.44 .31 -2.21 Q2.99 -2.11 3.15 -.09 Q3.26 1.74 1.47 2.05 L-.5 1.86 Q-2.46 1.84 -2.46 -.12Z',shade,.8);
          path(c,'M-2.01 .63 Q-2.58 -1.33 -.36 -1.88 Q1.29 -2.18 2.57 -.83 L2.27 .09 L.94 -.38 L-.44 .4Z',skin);
          path(c,'M-2.11 .11 Q-2.11 -1.64 .04 -1.87 Q1.87 -1.79 2.41 -.94 L.3 -.87 L-1.5 .16Z',i?light:sun);
          path(c,'M-2.27 -.03 Q-1.97 -1.72 -.06 -1.8 L-1.14 -1 L-1.49 .12Z',sun);
          path(c,'M-.83 1.07 Q.98 1.19 2.64 .09 Q2.32 1.93 1 1.82Z',deep);
          c.restore();
        }
        path(c,'M-1.17 -3.19 Q-3.31 -5.11 -5.46 -3.28 L-6.83 -.99 Q-7.3 1.56 -5.64 1.89 Q-3.92 2.51 -3.26 .51 L-2.44 .65Z',shade,.83);
        path(c,'M-6.43 .34 Q-6.34 -2.7 -3.68 -3.43 Q-2 -3.73 -1.18 -2.52 L-2.3 -.13 Q-4.18 -.87 -4.58 .49Z',skin);
        path(c,'M-6.12 -.04 Q-5.48 -2.93 -3.33 -3.08 L-2.19 -2.73 L-4.29 -2.01Z',light);
        path(c,'M-2.87 .11 L-1.96 -1 Q-2.51 -2.37 -.94 -2.46 L1.8 -2.12 L1.35 .16Z',skin);
      }
      c.restore();
    }
    function drawNear(c,outline){
      const shape='M-3.07 -1.88 L3.31 -1.13 C3.94 1.41 6.23 3.77 6.53 6.15 Q6.86 8.97 4.16 9.79 Q3.48 11.77 .91 12.21 Q-1.07 13.11 -3.03 11.44 L-4.32 9.67 Q-6.85 8.86 -6.49 6.03 Q-6.26 3.24 -3.95 2.17Z';
      path(c,shape,outline?ink:skin,outline?1.92:0);
      if(outline)return;
      path(c,'M-6.12 5.59 Q-5.21 3.36 -3.39 2.39 L-3.06 .09 L-1.79 1.13 L-2.02 2.79 L-3.22 3.58 L-2.56 4.87 L-4.45 5.93 L-4.54 8.14 Q-6.38 8 -6.12 5.59Z',light);
      path(c,'M-5.81 4.63 L-3.33 2.59 L-4.32 4.51 L-5.91 6.3Z',sun);
      path(c,'M-6.35 7.71 L-4.64 7.34 L-4.23 5.71 L-2.25 6.06 L-.51 8.11 L1.81 7.85 L1.1 6.13 L3.01 6.52 L4.31 8.06 L5.3 7.19 L5.55 5.24 L6.49 6.3 Q6.63 8.94 4.09 9.56 C2.3 13.19 -2.24 13.24 -4.42 9.41 L-5.7 8.86Z',shade);
      path(c,'M-5.71 8.59 L-4.65 8.48 L-4.08 6.21 Q-1.28 6.66 -2.14 9.17 L-.89 10.77 Q.94 11.52 2.64 9.56 L1.67 8.91 L5.49 8.36 Q5.14 9.32 3.85 9.6 Q.93 14.19 -3.01 11.15 L-4.42 9.28 L-5.6 8.89Z',deep);
      path(c,'M-4.53 9.52 Q-3.27 8.01 -4.76 6.87 Q-2.38 7.27 -2.77 9.08 L-2.43 10.96Z M3.76 10.26 Q4.56 8.78 3.11 7.33 Q5.35 8.33 4.57 9.61Z M.37 5.87 L-.04 3.91 L1.44 5.13Z',shadow);
      path(c,'M4.49 5.73 L3.47 3.54 L2.11 3.11 L2.56 4.43Z M-1.29 3.87 L-.31 1.21 L.61 2.76Z',shade);
      path(c,'M-2.44 .45 L-.31 1.42 L-1.46 1.66 L-2.56 2.87Z',light);
      // The thumb folds in front of the curled index. The last two
      // fingers stay in shade, with a narrow cut at each knuckle.
      path(c,'M-5.67 8.44 Q-4.47 9.16 -3.58 8.44 Q-2.93 7.03 -3.02 5.86 Q-1.27 6.34 -1.6 8.65 L-2.28 10.11 L-1.37 12.21 Q-3.19 11.61 -4.43 9.46Z',ink);
      path(c,'M-5.98 7.41 Q-5.52 5.3 -3.31 5.32 L-2.61 6.12 Q-4.14 6.05 -4.25 8.06 L-5.64 8.09Z',shade);
      path(c,'M3.3 7.86 Q4.34 8.1 3.91 9.23 L3.15 10.18 Q3.86 8.42 2.7 8.17Z M.37 8.36 Q2.09 9.63 .2 11.67 L.31 10.13 L-.48 8.32Z',deep);
      path(c,'M-3.39 3.01 L-1.3 2.36 L-1.77 3.46 L-3.17 4.12Z M-.41 2.58 L1.69 2.83 L1.74 3.72 L.44 3.17Z',light);
    }
    for(const i of [0,1]){
      const arm=r.arms[i],id='hand'+i,dir=arm.gripA;
      const draw=i?drawNear:drawFar;
      const box=[-9,-4,9,16.9];
      tile(r,'i_'+id,id,dir,...box,c=>draw(c,true),7.1);
      tile(r,id,id,dir,...box,c=>draw(c,false),10.5);
      const e=edge(dir,[[0,0,3.8],[0,i?6.44:7.53,i?7.04:7.65,i?6.74:6.8],[0,i?9:10.73,5.48,4.33]]);
      r.edge['i_'+id]=r.edge[id]=e;
      r.skin.groups.find(g=>g.arm&&g.i===i).closed=id;
    }
  }
  function runnerSleeve(c,o){
    path(c,'M-5.32 -2.72 Q-2.33 -6.83 3.62 -4.54 Q6.17 -.1 5.48 5.23 Q1.57 3.48 -5.91 6.2 Q-6.32 1.11 -5.32 -2.72Z','#ba371d',1.03);
    path(c,'M-5.09 4.13 Q-5.49 -.89 -2.88 -2.76 Q1.45 -2.29 3.11 .59 L.34 -.08 L1.51 1.87 Q-1.41 1.98 -5.09 4.13Z','#f97310');
    path(c,'M-5.26 4.85 Q-4.41 .76 -1.97 -.85 L-3.46 1.11 L-1.2 .88Z','#ffbf23');
    path(c,'M-4.32 4.21 L-4.21 2.36 L-2.97 .28 L-4.13 1.04 L-5.12 3.85Z','#fee579');
    path(c,'M-5.55 5.44 Q-1.37 2.66 5.29 4.31 L4.86 5.7 Q-.71 4.57 -5.98 7.54Z','#f17014',.84);
    path(c,'M-5.16 5.88 Q-3.62 4.49 .7 4.44 Q-2.73 5.04 -5.17 6.65Z','#ffcb35');
  }
  // Three-quarter leather boots. Neutral, forefoot-raised and curled
  // views share the same ankle socket. In the air we see the dark tread
  // of the leading foot and the instep of the receding foot.
  function deckShoe(r,pivot,key,f){
    // Dock crew lead at three quarters. The second foot turns toward
    // the viewer. Its visible toe is shorter and its heel turns behind it.
    const rise=Math.max(0,f/3),back=Math.max(0,-f/3);
    const y=4.81-1.47*rise+.25*back,ty=8.67;
    const points=(...p)=>p.join(' ');
    const light=r.num===1?'#98433a':'#853e3a';
    const border='#281326',amber='#ffa339';
    tile(r,key,pivot,0,-15.08,-11.64,9.78,10.53,c=>{
      const oil=blend(c,-6,-2,7,3,[[0,'#a74e39'],[.46,'#632833'],[.86,'#341829'],[1,'#231121']]);
      path(c,'M-5.67 -7.1 Q-.13 -9.93 5.34 -8.1 L5.55 -2.35 L7.15 .72 L8.14 2.92 L7.87 6.17 L-.24 7.24 L-8.19 6.64 L-8.65 -.68 Q-8.71 -1.42 -6.31 -3.09Z',oil,1.04);
      path(c,'M-5.44 -5.57 L3.43 -6.5 L4.65 -3.05 L.13 -2.6 L1.51 -3.8 L-4.1 -3.98 L-6.73 -2.04Z',light);
      path(c,'M-5.62 -.89 Q-7.5 1.05 -3.28 2.17 L-1.53 1.12 L4.89 -.18 L5.69 1.93 L-.52 4.35 L-7.85 3.26Z','#773137');
      path(c,'M-6.31 -6.11 L-5.78 -9.13 Q-1.71 -10.58 5.06 -9.27 Q6.16 -8.07 5.75 -6.55 Q.59 -7.67 -6.31 -6.11Z',oil,.74);
      path(c,'M-5.78 -6.6 L-5.63 -8.93 Q-4.35 -9.82 -1.07 -9.53 L-3.99 -8.85 L-3.65 -6.99Z',amber);
      const top=y-5.67;
      const cap='M-12.87 '+(y+.21)+' C'+points(-13.31,top+1.81,-10.51,top,-7.76,top-.24)+
        ' Q'+points(-1.06,top-.94,1.75,y-2.4)+' L'+points(4.93,y,4.52,y+1.76,-12,y+1.48)+'Z';
      path(c,cap,blend(c,-8,top,-6,y+1,[[0,'#ad553c'],[.37,light],[.59,'#6c2d31'],[.98,'#3b1725']]),.93);
      path(c,'M'+points(-12.48,y-.44)+' C'+points(-12.59,top+2.42,-10.43,top+.23,-6.84,top+.07)+
        ' L'+points(-4.2,top+.69,-6.97,top+.79,-8.22,top+1.78,-10.14,top+2.06,-11.51,top+4.18,-10.94,top+4.67)+'Z',amber);
      path(c,'M'+points(-12.17,y-.63)+' Q'+points(-12.1,top+.98,-8.35,top+.27)+
        ' L'+points(-10.52,top+1.88,-11.57,top+3.99)+'Z','#ffe17b');
      path(c,'M'+points(-9.43,top+2.81,-6.72,top+1.47,-2.14,top+1.98,-4.57,top+2.21,-6.63,top+2.06)+'Z','#b55d43');
      path(c,'M-1.56 .14 Q.67 1.13 1.34 3.34 L5.71 3.09 Q2.15 2.59 1.59 .44Z','#341528');
      // Top edges of the toe panel cover the tongue, while the two
      // lower laces cross that seam. Keep them clear of the trouser hem.
      const dy=-.48*rise+.34*back;
      c.save();c.translate(0,dy);
      path(c,'M-7.17 -.06 L-5.46 -4.74 L-1.05 -4.09 L1.09 -.13 L-.23 1.76 L-3.68 .29Z','#462031',.53);
      path(c,'M-1.6 -3.49 L.78 -3.99 L4.94 -1.6 L6.16 2.67 L2.91 3.78 L1.61 1.64Z','#612134',.61);
      path(c,'M2.08 -2.2 L4.16 -1.83 L4.18 .84 L3.17 1.2Z',light);
      for(let j=0;j<3;j++){
        c.save();c.translate(-3.76-j*.48,-3.93+j*1.63);c.rotate(-.07+j*.162);
        oval(c,2.38,.55,.72,.68,border,.36);
        path(c,'M-2.27 .37 Q.22 -1.31 2.63 .06 L2.45 1.09 Q.48 .34 -2.01 1.33Z','#c4552f',.57);
        path(c,'M-2.1 .55 Q-.45 -.49 1.34 .05 L.15 .17 L-1.55 .98Z','#ffb33f');
        c.restore();
      }
      path(c,'M-6.49 1.64 Q-3.94 1.08 -1.21 2.82 L-4.11 1.98 L-5.23 2.36Z','#8d4737');
      c.restore();
      const sole='M'+points(-13.65,y-.57)+' Q'+points(-6.07,y+.99,2.61,y-.68)+
        ' L5.68 2.69 L7.96 2.58 L8.27 6.1 L5.17 7.6 L3.18 7.41 L1.85 8.86 Q-6.6 9.77 -12.98 7.99 Q'+points(-14.11,7.47,-13.65,y-.57)+'Z';
      const p=path(c,sole,blend(c,0,y,0,9.46,[[0,light],[.36,'#52202b'],[1,border]]),1.01);
      c.save();c.clip(p);
      path(c,'M'+points(-13.62,y-.24)+' Q'+points(-5.96,y+1.26,1.49,y-.79)+
        ' L'+points(.15,y+.06,-8.38,y+.79,-12.05,y+.57,-12.67,7.32,-13.82,7.03)+'Z','#ce6841');
      path(c,'M6.69 2.51 L1.28 4.48 L.75 5.21 L4.1 4.65 L5.42 5.07Z','#78303a');
      if(rise>0){
        path(c,'M'+points(-14.02,6.99-1.52*rise)+' Q'+points(-4,8-1.57*rise,1.88,6.51-1.42*rise)+' L3.02 9.84 L-13.31 9.95Z','#281023');
      }
      for(const [x,v] of [[-11.19,.25],[-7.22,.63],[-3.13,.14],[.63,.02],[4.43,-1.47]]){
        path(c,'M'+points(x,ty-1.31+v,x+1.37,ty-1.54+v,x+1.47,ty+1.13+v,x-.47,ty+1.25+v)+'Z','#110c1e');
      }
      c.restore();
    },7.79);
    r.edge[key]=[-14.16,y-.99,-12.37,y-4.82,-8.79,y-6.99,-6.09,-9.54,.56,-10.27,5.61,-9.6,8.48,1.94,
      8.82,6.39,5.34,8.07,2.03,9.35,-4.58,9.77,-9.76,9.28,-13.38,8.45,-14.17,6.68];
  }
  function strideBoots(r){
    const runner=r.num===2,porter=r.num===3;
    const variants=r.skin.soles=[];
    const sx=runner?1.011:porter?1.007:1.021,sy=runner?1.104:1.015;
    const finish=runner?'#7b3734':porter?'#632d34':'#632d37';
    const red=runner?'#a14632':'#90453c';
    const toe=runner?'#ae5341':'#96473f';
    const ankle=runner?'#8a3935':'#773339';
    const upper=runner?'#5e282d':'#632b34';
    const dark='#37182a',shadow='#231123',cream='#ffdd72',shine='#ff9836';
    const line=runner?1.02:1.04;
    const keys=[];
    // The ink is shared by the two feet. The light stays on the upper
    // left edge in world space even as the heel swings past the knee.
    for(let i=0;i<2;i++){
      const pivot='shoe'+i;
      const book=variants[i]=[];
      for(let f=-3;f<=3;f++){
        const key=f===0?pivot:pivot+'v'+(f<0?'b'+(-f):'a'+f);
        book[f+3]=key;
        if(i===1&&!runner){
          deckShoe(r,pivot,key,f);continue;
        }
        if(i===1){
          const from=keys[f+3];
          r.pieces[key]=r.pieces[from];
          r.edge[key]=r.edge[from];
          r.skin.angle[key]=0;r.skin.drivers[key]=pivot;r.skin.pivots[key]=pivot;
          continue;
        }
        keys[f+3]=key;
        const up=Math.max(0,f/3),back=Math.max(0,-f/3);
        const t=-18.7+up*.85+back*1.26;
        const y=4.94-up*2.39+back*.56;
        const peak=y-5.84-.66*up-.89*back;
        const heel=6.57+.1*back,ty=8.71-.53*back;
        const points=(...p)=>p.join(' ');
        tile(r,key,pivot,0,-20.71*sx,-12.1*sy,8.52*sx,10.05*sy,c=>{
          c.scale(sx,sy);
          const light=blend(c,-6,-4,4,.4,[[0,red],[.33,finish],[.83,dark],[1,shadow]]);
          const body='M-5.1 -7.46 Q-.99 -9.69 4.74 -7.98 L4.7 -5.97 Q5.82 -5.29 5.07 -3.69 L5.91 -.44 Q7.1 1.18 6.61 5.17 L5.48 6.93 L-12.14 5.43 L-11.74 .07 L-7.03 -2.22 Q-7.28 -4.19 -5.71 -4.96Z';
          path(c,body,light,line);
          path(c,'M-5.42 -6.99 Q-1.42 -8.13 4.26 -7.64 L3.91 -5.82 L1.26 -5.24 L3.8 -4.39 L3.62 -3.39 L1.21 -3.68 L-.14 -2.28 L-4.81 -2.74Z',ankle);
          path(c,'M-5.16 -5.83 Q-1.51 -7.13 3.97 -5.9 Q-.87 -5.98 -3.12 -4.15 L-5.88 -3.51Z',red);
          path(c,'M-5.68 -4.42 Q-3.66 -6.75 2.98 -5.74 L1.57 -5.1 L-2.13 -4.73Z',dark);
          path(c,'M-4.39 -6.64 L-1.86 -7.49 L-2.52 -6.54Z',shine);
          path(c,'M-7.32 -2.23 Q-5.84 -.04 -2.07 -.83 L.52 .34 L3.42 -1.32 L.95 2.56 L1.52 4.09 L-9.16 5.74Z',upper);
          path(c,'M.61 4.29 Q.02 -.16 5.35 -.31 L6.16 1.04 L3.47 2.11 L2.1 4.8Z',dark,.47);
          path(c,'M2.43 1.55 Q3.86 -.54 5.23 .37 L5.51 .86 L4.16 .84Z',back>.35?red:ankle);
          // Padded tongue sits inside the leather rim, below the folded cuff.
          path(c,'M-6.64 -5.88 Q-7.18 -8.13 -6.08 -9.43 Q-2.27 -11.12 5.29 -9.62 Q6.38 -8.63 5.28 -6.2 Q.05 -7.52 -6.64 -5.88Z',light,.87);
          path(c,'M-6.24 -6.59 L-5.63 -9.26 L-3.54 -9.72 L-2.63 -7.13Z',red);
          path(c,'M-6.17 -6.59 L-5.91 -9.21 Q-4.48 -10.27 -1.12 -9.77 Q-4.55 -9.13 -4.38 -7.15Z',back>.35?red:shine);
          path(c,'M-1.42 -9.01 L2.97 -9.2 L3.78 -7.08 L-1 -7.21Z',ankle);
          path(c,'M-.44 -9.23 L1.88 -9.17 L2.11 -7.37 L-.22 -7.28Z',dark,.34);
          const toeWash=blend(c,t,peak,t+1,6.1,[[0,toe],[.31,finish],[.65,upper],[1,dark]]);
          // The toe sweeps over the instep. Contours turn back under the
          // lace ends and never cut across the front of the ankle.
          const top='M'+points(t+.34,y+.64)+' C'+points(t-.45,peak+1.86,t+3.33,peak-.23,t+6.84,peak)+
            ' Q'+points(t+9.33,peak+.06,-8.92,-1.62-.95*up)+
            ' L-6.64 -4.36 L-2.07 -.69 L-1.17 3.19 L1.44 5.28 L-3.63 6.63Z';
          path(c,top,toeWash);
          path(c,'M'+points(t+.32,y+.64)+' C'+points(t-.45,peak+1.86,t+3.33,peak-.23,t+6.84,peak)+
            ' Q'+points(t+9.33,peak+.06,-8.92,-1.62-.95*up),null,line);
          path(c,'M'+points(t+1.05,y-1.12)+' Q'+points(t+1.72,peak+.33,t+6.77,peak+.61)+
            ' L'+points(t+8.81,peak+1.43,t+6.45,peak+1.13,t+7.13,peak+1.67,t+4.38,peak+1.52,t+1.85,y-.51)+'Z',back>.35?red:shine);
          if(back<.66){
            path(c,'M'+points(t+.81,y-1.11)+' Q'+points(t+1.45,peak+.44,t+5.23,peak+.58)+
              ' L'+points(t+2.97,peak+1.59,t+2.13,peak+2.54)+'Z',cream);
          }
          path(c,'M'+points(t+3.07,y-.99,t+6.07,y-2.18,t+8.61,y-1.43,t+8.22,y-1.11,t+3.91,y-.74)+'Z',red);
          path(c,'M'+points(t+7.32,peak+.25)+' Q'+points(-9.33,peak+.28,-8.11,y-1.32)+
            ' L'+points(-8.27,y-.69,-9.41,y-1.82)+'Z',dark);
          // Three eyelets and the warm outside of the laces.
          for(let j=0;j<3;j++){
            c.save();c.translate(-8.97+j*1.81,-.71-j*1.59-.83*up+.5*back);
            c.rotate(.068*j-.138);
            oval(c,2.1,1.43,.88,.94,shadow,.3);
            path(c,'M-.32 -.77 Q1.81 -.97 2.47 1.06 Q2.31 2.33 1.45 1.51 Q.81 .28 -.91 .34 Q-1.51 -.51 -.32 -.77Z',back>.4?'#78312b':'#b95327',.56);
            path(c,'M-.66 -.38 Q1.36 -.81 1.67 .48 L.14 -.16 L-.84 .01Z',back>.4?red:'#ffc457');
            c.restore();
          }
          // Forefoot, waist and heel block. The toe stays hooked into
          // the ground during the roll. On release the waist narrows.
          const wall='M'+points(t+.39,y-.71)+' Q'+points(t+6.01,y-1.62,-6.12,y-.04)+
            ' L'+points(-3.64,y+.99,-.92,5.51,.1,4.23,heel-.46,3.98)+
            ' Q'+points(heel+.48,4.83,heel+.16,ty-.42)+
            ' Q'+points(heel-3.24,ty+.19,.03,ty-.13)+
            ' L'+points(-.89,ty-1.52,-3.96,ty-1.41,-5.01,ty+.14)+
            ' Q'+points(t+3.38,ty+.32,t+.23,ty-1.05-1.32*back)+
            ' Q'+points(t-.74,y+.52,t+.39,y-.71)+'Z';
          const p=path(c,wall,blend(c,t,y,t+1,ty,[[0,back>.3?'#8f4340':'#ad5041'],[.46,'#52232f'],[1,'#291328']]),line);
          c.save();c.clip(p);
          path(c,'M'+points(t-.38,y-.87)+' Q'+points(t+7.61,y-1.61,-4.41,y+.11)+
            ' L'+points(-3.18,y+1.14,-9.6,y+.37,t+1.28,y-.11,t+1.14,ty,t-.62,ty)+'Z',back>.3?red:shine);
          if(up){
            path(c,'M'+points(t,y+2.32)+' Q'+points(t+5.33,y+.87,-4.81,y+2.47)+
              ' L'+points(-3.58,y+6.39,t,ty+.57)+'Z',shadow);
            for(let j=0;j<2;j++){
              const d=y+2.33+j*1.72;
              path(c,'M'+points(t+1,d,t+3.89,d-.55,t+6.36,d-.06,t+9.74,d-.37,-5.7,d+.31,-6.9,d+.95,-10.07,d+.44,t+5.94,d+.77,t+3.64,d+.3,t+.94,d+.68)+'Z','#472239');
            }
          }
          for(const [x,a] of [[t+3.65,0],[t+7.64,.27],[-7.15,.45],[1.44,.09],[4.4,.09]]){
            path(c,'M'+points(x,ty-1.26-a,x+1.21,ty-1.65-a,x+1.31,ty+.8,x-.27,ty+.8)+'Z','#110c1e');
          }
          path(c,'M.06 4.42 L6.19 4.09 L6 5.19 L1.12 5.07Z',back>.3?red:ankle);
          c.restore();
          if(back>.28){
            path(c,'M5.39 -.76 Q4.52 -2.05 4.97 -3.49 L5.72 -.52 L6.07 2.92 L5.56 2.27Z',shine);
            path(c,'M4.49 -.57 L5.59 -.77 L6.31 2.71 L5.64 1.49Z',cream);
          }
        },7.6);
        const outer=[t-.49,ty-.92-1.23*back,t-.37,y-.84,t+1.61,peak+.65,t+4.49,peak-.46,
          -6.99,-5.14,-6.81,-9.64,-1,-10.69,5.58,-9.95,6.82,1.52,heel+.67,ty-.58,heel+.17,ty+.22,
          .32,ty+.46,-5.21,ty+.58,t+5.06,ty+.48,t+.72,ty-.04];
        r.edge[key]=outer.map((x,j)=>x*(j%2?sy:sx));
      }
      r.legs[i].sole=r.edge[pivot];
      const l=r.legs[i];
      l.h=l.hip.y+l.max+M.support(l.sole,0);
    }
  }
  Object.assign(M,{strideBoots,runnerJacket,runnerHands,runnerSleeve});
})(window);
