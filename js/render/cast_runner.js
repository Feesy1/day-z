// The runner is drawn leaning into his stride. Bind the painted torso
// back to the neutral frame rather than forcing a front-view jacket to
// turn into a profile. Pattern coordinates use the approved pose sheet.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {path,oval,tile,edge,blend,ink}=M.tailorKit;
  const {sin,cos}=Math,unit=.152,lean=28*M.D;
  // Paint a shape in the coordinate system of its character sheet, then
  // bind it once in the neutral bone frame. The same transform is used
  // for the outline and collision hull. The atlas contains only local
  // features, with room for articulation where they join the body.
  function pattern(r,key,parent,k,x,y,angle,vertices,draw,res=7.48,pad=2.1,dir=0){
    const c=cos(angle),s=sin(angle),hull=[];
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(let i=0;i<vertices.length;i+=2){
      const dx=(vertices[i]-x)/k,dy=(vertices[i+1]-y)/k;
      const u=c*dx+s*dy,v=c*dy-s*dx;
      hull.push(u,v);
      left=Math.min(left,u);right=Math.max(right,u);
      top=Math.min(top,v);bottom=Math.max(bottom,v);
    }
    tile(r,key,parent,dir,left-pad,top-pad,right+pad,bottom+pad,g=>{
      g.rotate(-angle);g.scale(1/k,1/k);g.translate(-x,-y);
      const paint=(d,color,width=0,line=ink)=>path(g,d,color,width,line);
      draw(g,paint,(x,y,u,v,marks)=>blend(g,x,y,u,v,marks));
    },res);
    if(dir){
      const a=cos(dir),b=sin(dir);
      for(let j=0;j<hull.length;j+=2){
        const x=hull[j],y=hull[j+1];hull[j]=a*x-b*y;hull[j+1]=b*x+a*y;
      }
    }
    r.edge[key]=hull;
  }
  function finger(g,x,y,a,fn){
    g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();
  }
  function electricianCoat(r){
    const navy='#1b234c',deep='#0e122c',blue='#2b3972',light='#455796',haze='#5a74ae';
    const sun='#ffc32d',warm='#db731d',rim='#ffe873';
    const hull=[187,274,206,222,286,195,327,208,372,222,405,294,401,369,389,412,313,460,264,438,232,396,239,373,220,340,192,322];
    pattern(r,'chest','chest',6.52,309,416,-.2063,hull,(g,p,wash)=>{
      // The trouser seat extends under the belt, closing the gap when the
      // rear thigh swings. The stitching follows the centre seam.
      p('M259 395 L349 394 L373 428 Q353 456 320 469 L287 459 L266 429 L253 426Z',navy);
      p('M262 413 L300 426 L307 464 L280 451 L270 432Z',blue);
      p('M292 430 L291 455 L300 463 L295 451 L298 431Z',deep);
      p('M302 433 L326 431 L329 459 L310 458 L306 449Z','#252b5a');
      p('M211 231 Q268 201 298 206 L323 216 Q374 213 391 253 L389 310 L398 382 Q374 410 311 424 Q260 424 234 392 L240 379 L250 372 L237 324 L223 293 L192 281Z',wash(230,260,271,409,[[0,navy],[.64,blue],[1,deep]]),6);
      p('M221 251 L217 275 Q241 280 250 314 L273 335 L281 375 L267 366 L250 365 L239 324Z',deep);
      p('M263 280 L277 279 L290 354 L294 376 L302 392 L289 391 L278 355Z',light);
      p('M257 238 L276 263 L287 323 L310 389 L324 406 L284 402 L267 332 L263 298 L253 299Z',navy,4);
      p('M265 286 L276 298 L281 333 L299 379 L312 390 L289 389 L280 357Z',blue);
      p('M313 215 L336 221 L344 243 L327 273 L300 276 L282 304 L264 279 L263 260Z',deep);
      p('M278 231 L291 208 Q319 198 331 222 L320 285 L298 274 L288 285 L281 279 L301 258Z',light,5);
      p('M300 267 L317 237 L326 223 L318 280Z',blue);
      p('M304 268 L313 264 L317 271Z',haze);
      p('M257 263 L264 286 L250 286 L238 299 L229 280 L218 256Z',blue,4.6);
      p('M334 221 Q377 214 399 244 L382 261 L379 326 L389 343 L349 352 L324 279Z',navy);
      p('M333 223 Q372 215 396 242 Q351 224 347 270 L349 302 L328 313 L324 266Z',wash(327,239,355,276,[[0,'#ffb526'],[.57,sun],[1,warm]]),3.7);
      p('M333 229 Q361 215 382 232 Q344 220 335 261Z',rim);
      p('M333 247 Q341 227 357 226 Q342 232 340 248 L340 291 L329 296Z',sun);
      p('M346 293 Q351 324 381 337 L386 351 L345 361 L325 333Z',warm,3.8);
      p('M354 299 L359 325 L371 336 L360 336Z','#ff9c20');
      p('M231 282 L241 276 L247 307 L256 325 L240 329Z','#a44b24');
      p('M238 322 L267 325 L273 344 L243 341Z',sun,2.4);
      p('M239 323 L250 326 L257 343 L245 341Z',warm);
      p('M246 354 L275 362 L280 382 L251 372Z',sun,3);
      p('M248 355 L254 357 L261 375 L252 372Z',rim);
      p('M249 371 L279 382 L282 394 L278 410 L258 398 L236 393 L238 383Z',sun,3.7);
      p('M246 376 L278 389 L278 395 L247 383 L236 394 L239 385Z',rim);
      p('M237 391 L245 388 L275 401 L278 408Z',warm);
      p('M309 377 L390 354 L397 382 L312 408Z',wash(313,383,385,372,[[0,sun],[.56,'#ec8b20'],[1,'#ae4f23']]),4);
      p('M311 380 L366 361 L343 375 L354 374 L324 387 L317 397Z',sun);
      p('M250 227 L311 207 L316 226 L286 286 L268 281 L252 249Z','#534434',5);
      p('M266 243 L294 214 L285 251 L279 265 L263 251 L263 233Z','#1d1420');
      p('M302 237 L310 224 L312 232 L286 283 L281 279Z','#71604d');
      p('M251 283 L258 278 L264 289 L254 282Z',light);
      p('M261 296 Q270 302 273 322 L267 310Z',light);
      p('M230 288 L237 282 L241 311 L253 325 L239 324Z',warm);
      p('M236 302 L237 321 L246 322Z',sun);
      p('M288 292 L301 284 L316 288 L304 289 L294 299 L296 306Z',light);
      p('M322 233 L323 276 L317 269Z',haze);
      p('M244 343 L274 347 L277 359 L254 352Z',blue);
      p('M256 361 L276 367 L278 376Z','#f3a322');
      // A yellow notebook and three metal rings protrude from the pocket.
      p('M282 293 L340 282 Q348 282 347 292 L354 352 L348 369 Q325 380 297 377 L289 368Z',navy,4.6);
      p('M292 306 Q292 301 300 299 L335 294 L342 296 L345 339 L298 341Z',sun,4);
      p('M301 305 L338 301 L338 309 L300 312Z',rim);
      p('M301 320 L327 317',null,2.5,'#934b1d');
      for(const x of [306,318,330]){
        const y=301-(x-306)*.15;
        oval(g,x,y+5,4,4,deep);
        g.save();g.translate(x,y);
        p('M1 4 C-6 -12 7 -15 7 -4',null,7);
        p('M0 1 Q-3 -9 3 -8',null,2.9,'#b3999b');
        g.restore();
      }
      p('M290 331 L348 325 L352 360 Q350 368 343 370 L307 374 Q297 376 295 366Z',wash(300,331,314,381,[[0,light],[.5,blue],[1,navy]]),5);
      p('M294 333 L346 326 L344 331 L296 340Z',haze);
      p('M300 341 L343 337 L303 344 L309 365 L330 371 L306 372Z',navy);
      p('M246 394 L282 403 L314 404 L358 392 L370 414 L312 435 L277 426 L260 408Z','#26162b',5);
      p('M277 403 L290 405 L286 425 L275 421Z','#694057',3);
      p('M290 401 L312 404 L315 425 L288 422Z','#41283a',3);
      p('M290 408 L311 410 L311 416 L296 413 L294 422Z','#6a4650');
    },8.34,4.35);
    // The pouch swings from the right-hand belt loop independently.
    const bag=[320,399,332,390,394,379,407,404,411,442,382,455,329,464];
    pattern(r,'pocket','pocket',6.52,355,411,.0076,bag,(g,p,wash)=>{
      p('M324 399 L388 382 Q400 383 403 400 L409 441 Q401 451 336 461 Q324 460 325 449Z','#4a2030',5.5);
      p('M350 392 L387 383 Q398 382 401 399 L404 413 L362 420Z','#773739',4);
      p('M335 403 L370 400 Q385 409 384 446 Q371 456 341 457Z',wash(342,405,380,453,[[0,'#ab5032'],[.56,'#713334'],[1,'#451d2c']]),4.4);
      p('M327 407 L337 409 L343 456 L330 457Z','#984931',3.3);
      p('M327 409 L331 412 L333 445Z','#ff9e38');
      p('M323 406 Q322 395 334 394 L365 389 Q376 390 378 416 Q371 425 344 425 Q339 423 337 410 Q335 404 323 406Z',wash(348,387,357,430,[[0,'#e47335'],[.44,'#974030'],[1,'#50212d']]),5);
      p('M326 404 Q324 395 336 395 L356 392 L335 398 L337 404Z','#ffc241');
      p('M337 400 Q366 388 371 397 Q351 396 337 400Z','#d46439');
      oval(g,359,416,5,4.6,'#dd7433',2.8);
      oval(g,358,414,2.5,1.9,'#ffe381');
      p('M344 432 L354 434 L351 437 L350 452Z','#b35733');
    },8.47,1.26);
  }
  function denimTear(c){
    c.save();c.rotate(-.97656);c.scale(1/6.52,1/6.52);c.translate(-272,-431);
    path(c,'M168 486 L180 469 L176 456 L191 447 L192 442 L222 450 L247 456 L237 460 L230 489 L217 497 L223 482 L196 497Z','#172046');
    path(c,'M178 486 L186 472 L182 464 L191 451 L200 448 L203 455 Q222 449 235 453 L227 465 L226 478 Q215 491 194 501 L190 489Z','#b79a5b',5.1);
    path(c,'M184 484 L192 473 L191 461 L202 457 L201 464 L217 461 L223 467 L211 481 L196 491 L193 484Z','#d2b776');
    path(c,'M191 462 L192 455 L199 452 L199 462 L196 460 L199 471Z','#f4ac52');
    path(c,'M204 459 Q222 450 231 455 L225 467 L220 461Z M181 463 L189 454 L188 469 L191 474 L183 473Z','#674635');
    path(c,'M211 445 L222 447 L216 448Z M221 488 L230 478 L225 491Z M200 503 L211 496 L209 501Z','#384681');
    c.restore();
  }
  function electricianHands(r){
    const yellow='#fff196',sun='#efab44',light='#d8be77',medium='#bba46b',silt='#90794f',shadow='#675644',dark='#433435';
    const book=r.skin.grasps||(r.skin.grasps={});
    for(const i of [0,1]){
      const key='hand'+i,ids=book[key]=[];
      const dir=r.arms[i].gripA-(i?Math.atan2(5,42):Math.atan2(33,6));
      for(let j=0;j<5;j++){
        const id=j===1?key:key+'_'+j,t=j*.25;ids.push(id);
        if(!i){
          const hull=[29+13*t,351,37+9*t,324,74,298,114,293,149,306,150,359,140,383-17*t,113,398-11*t,81,404-14*t,48,395-7*t,36,380];
          pattern(r,id,key,6.52,139,326,0,hull,(g,p,wash)=>{
            const tan=wash(55,307,110,365,[[0,light],[.41,medium],[.83,silt],[1,shadow]]);
            // Two fingers on the underside curl in before the index.
            p('M61 335 Q97 315 128 333 L130 358 C111 329 94 337 84 350 L61 371Z',dark,6);
            finger(g,80,339,-.56*t,()=>{
              p('M76 330 C56 342 52 372 66 391 Q80 409 89 395 Q94 387 85 380 Q77 370 87 354 L97 339Z',shadow,6);
              p('M71 369 C74 381 79 390 88 389 Q88 397 81 397 Q70 393 68 381Z',dark);
            });
            finger(g,61,342,-.45*t,()=>{
              p('M51 334 C42 349 29 381 47 390 Q58 395 63 384 Q66 375 61 372 L72 354 L71 337Z',silt,6);
              p('M44 360 L52 369 C52 380 59 384 62 379 Q61 391 48 386Z',shadow);
              p('M45 357 L48 365 L43 379 Q39 372 45 357Z',sun);
            });
            const u=11*t,v=13*t;
            const outline='M145 305 Q120 291 96 298 Q78 297 68 315 Q'+(43+u)+' 319 '+(39+u)+' 330 C'+(34+u)+' 338 '+(23+u)+' 356 '+(37+u)+' 361 Q'+(49+u)+' 365 '+(56+u)+' 345 L'+(63+u)+' 339 Q'+(54+u)+' 368 '+(66+u)+' 369 C'+(92+u)+' 370 '+(75+u)+' 334 98 332 Q108 330 119 346 L132 353 L147 348';
            p(outline,tan,6);
            p('M141 305 Q118 294 95 300 Q78 299 69 319 L'+(52+u)+' 324 Q'+(41+u)+' 327 '+(34+u)+' 350 L'+(43+u)+' 343 L'+(57+u)+' 330 L'+(65+u)+' 329 L'+(62+u)+' 342 L'+(72+u)+' 336 L'+(80+u)+' 320 L90 313 L115 306 L130 310Z',light);
            p('M141 305 Q117 292 95 298 Q77 298 69 316 L'+(49+u)+' 323 L'+(60+u)+' 323 L73 320 Q79 308 87 307 L98 305 L94 302 Q113 300 141 308Z',sun);
            p('M40 339 L'+(47+u)+' 328 L'+(64+u)+' 320 L'+(57+u)+' 326Z M72 318 Q79 305 88 304 L103 302 L94 306 L83 309 L77 317Z',yellow);
            p('M'+(38+u)+' 357 Q'+(52+u)+' 351 '+(54+u)+' 336 L'+(59+u)+' 335 Q'+(51+u)+' 363 '+(38+u)+' 357Z M'+(64+u)+' 358 Q'+(75+u)+' 361 '+(80+u)+' 341 L'+(89+u)+' 329 L108 323 L95 347 L'+(85+u)+' 345 Q'+(80+u)+' 370 '+(64+u)+' 365Z',shadow);
            p('M80 341 L91 326 L100 324 L110 315 L106 325 L120 333 L120 346 Q103 330 92 338Z',dark);
            p('M62 352 Q70 337 75 351 Q69 345 64 355Z M'+(51+u)+' 337 Q'+(63+u)+' 318 '+(79+u)+' 315 L'+(68+u)+' 317 L'+(59+u)+' 325Z',shadow);
            const z=393-v;
            p('M143 307 Q154 323 148 343 L146 '+(367-v)+' C143 '+(377-v)+' 136 '+(379-v)+' '+(131-9*t)+' '+(z-6)+' Q'+(122-8*t)+' '+(z+6)+' '+(112-8*t)+' '+(z-5)+' Q'+(101-8*t)+' '+(z-16)+' 123 '+(359-v)+' L119 341 L110 332',wash(119,315,149,369,[[0,medium],[.49,light],[1,shadow]]),6);
            const a=8*t;
            p('M126 332 Q124 341 132 351 L135 '+(360-v)+' L143 '+(367-v)+' Q136 '+(366-v)+' '+(126-a)+' '+(379-v)+' L'+(124-a)+' '+(388-v)+' L'+(112-a)+' '+(385-v)+' Q'+(106-a)+' '+(377-v)+' 122 '+(362-v)+' L126 '+(359-v)+' L121 340Z',silt);
            p('M'+(114-a)+' '+(385-v)+' Q'+(108-a)+' '+(371-v)+' 134 '+(360-v)+' Q'+(119-a)+' '+(370-v)+' '+(116-a)+' '+(384-v)+'Z',light);
            p('M'+(115-a)+' '+(382-v)+' L'+(118-a)+' '+(371-v)+' L'+(129-a)+' '+(365-v)+' L'+(120-a)+' '+(374-v)+'Z',yellow);
            p('M131 331 L137 325 L136 333 L139 349 L134 342Z M108 307 L113 308 L120 315Z',silt);
          },8.58,2,dir);
        }else{
          const hull=[406,401,433,386,460,397,478,445,474-6*t,474,434,497-12*t,403,495-11*t,376,468,367,446];
          pattern(r,id,key,6.52,431,400,0,hull,(g,p,wash)=>{
            const flesh=wash(402,397,443,471,[[0,light],[.4,medium],[.78,medium],[1,shadow]]);
            p('M410 391 L413 403 Q394 414 390 435 L399 457 L463 458 Q471 421 454 407 L454 391',flesh,5);
            // The little finger rotates behind the ring finger on closing.
            finger(g,454,431,.51*t,()=>{
              p('M451 410 Q470 421 472 455 Q471 483 452 483 L441 467 L449 441',flesh,6);
              p('M457 432 L463 439 L467 456 L464 473 L456 479 L453 458 L456 448Z',shadow);
              p('M459 446 L466 456 L460 454Z',silt);
            });
            finger(g,437,433,.45*t,()=>{
              p('M433 429 Q455 437 454 460 Q454 496 431 494 Q416 492 424 472 L427 451',flesh,6);
              p('M440 458 Q444 469 433 485 L427 489 Q439 495 450 472 L450 461 L447 452Z',shadow);
              p('M432 473 Q438 477 432 486 L427 487 L429 478Z',dark);
            });
            finger(g,417,433,.396*t,()=>{
              p('M405 428 Q405 455 394 472 C386 496 409 505 420 482 Q434 464 431 440 L425 430',flesh,6);
              p('M417 442 L418 455 L412 467 L399 475 L397 484 L403 490 Q419 492 427 464 L427 448Z',silt);
              p('M409 466 L418 463 L415 480 L409 486 L402 487 L406 481 L412 477Z',shadow);
              p('M402 484 Q400 473 410 471 L409 475 L404 481Z',medium);
              p('M404 451 L408 440 L410 463 L398 474Z',light);
            });
            p('M413 401 Q438 392 453 405 Q463 418 464 438 L451 432 L448 448 L438 436 L429 442 L427 437 L417 446 L414 438 L401 441 L396 426Z',flesh);
            p('M414 383 L418 385 L420 394 L427 397 L433 395 L444 398 L450 390 L452 408 L435 405 L417 407Z',medium);
            p('M420 401 Q433 393 448 403 L453 409 L440 403 L428 401 L419 405Z',silt);
            p('M450 414 L453 414 L458 428 L447 419 L450 419 L439 411Z M433 420 L437 418 L447 431 L436 425Z M424 437 L421 431 L425 429 L427 435Z',silt);
            p('M449 416 L452 416 L453 420Z M421 430 L421 435 L418 437Z',sun);
            const h=12*t,d=5*t;
            p('M413 401 Q403 406 390 420 C'+(369+h)+' 432 '+(363+h)+' '+(456+d)+' '+(376+h)+' '+(463+d)+' Q'+(387+h)+' '+(470+d)+' '+(395+h)+' '+(444+d)+' L408 435 L407 430',flesh,6);
            p('M422 398 Q409 397 389 424 L'+(378+h)+' 435 L'+(375+h)+' 449 L'+(379+h)+' 444 L'+(385+h)+' 438 L398 430 L405 414Z',light);
            p('M419 398 Q409 399 389 422 L'+(379+h)+' 432 L'+(374+h)+' 444 L'+(378+h)+' 442 L'+(382+h)+' 433 L400 419Z',sun);
            p('M406 427 L411 435 L'+(395+h)+' '+(446+d)+' Q'+(385+h)+' '+(472+d)+' '+(375+h)+' '+(457+d)+' L'+(384+h)+' '+(452+d)+' L'+(386+h)+' '+(441+d)+'Z',shadow);
            p('M'+(376+h)+' '+(455+d)+' L'+(378+h)+' '+(446+d)+' L'+(383+h)+' '+(444+d)+' L'+(379+h)+' '+(447+d)+'Z',light);
          },8.48,2,dir);
        }
      }
    }
  }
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
  // Three-quarter leather boots. Neutral, forefoot-raised and curled
  // views share the same ankle socket. In the air we see the dark tread
  // of the leading foot and the instep of the receding foot.
  // The outside of the heel is visible on the front boot. On the other
  // boot the toe faces the camera, with the heel receding behind the calf.
  // Change only the leather creases and visible underside as the foot rolls.
  function workBoot(r,parent,key,i,f){
    const dark='#1a0d1d',shadow='#2b1422',wine='#512430',brown='#76363a',sun='#ff9330',gold='#ffd050';
    const rear=[369,641,378,609,405,593,406,539,448,496,487,524,512,563,505,594,485,613,478,639,460,655,435,662.39,383,662.39,368,654];
    const front=[45,612,50,584,66,566,103,549,135,560,153,518,219,537,227,584,216,622,216,644,211,674,190,674,128,659,91,648,52,626];
    const t=Math.max(0,f/3),b=Math.max(0,-f/3);
    const k=6.52;
    pattern(r,key,parent,k,i?436:180,i?576:577,i?-.09442864:.31992826,i?rear:front,(g,p,wash)=>{
      const lace=(x,y,a,l,wide)=>{
        g.save();g.translate(x,y);g.rotate(a);g.scale(l/36,wide);
        oval(g,17,1,7,8,dark);
        p('M-18 -3 Q-2 -10 18 -4 Q22 -1 19 5 L15 7 Q-2 1 -18 6 Q-21 2 -18 -3Z','#98402c',4.4);
        p('M-17 -2 Q-6 -9 15 -3 L14 -1 Q1 -4 -16 3Z',sun);
        p('M-17 -1 L-12 -4 L-6 -4 L-15 0Z',gold);
        g.restore();
      };
      if(i){
        const body='M402 553 Q421 508 451 507 Q491 520 498 548 C501 572 483 582 480 606 Q478 647 438 651 L391 647 L400 607 L413 584Z';
        p(body,wash(413,538,491,604,[[0,dark],[.52,wine],[.87,'#431d2a'],[1,shadow]]),6);
        p('M446 514 Q473 515 486 544 L488 561 L481 568 Q480 542 464 545 L453 545Z',brown);
        p('M438 546 Q455 542 468 529 Q477 548 475 565 L465 577 L469 581 L463 610 L444 627 L433 589 L409 585Z','#391726',3.3,dark);
        p('M463 547 Q476 556 474 565 L463 578 L462 595 L451 603 L459 577 L453 570Z',wine);
        p('M402 556 L413 593 L442 594 L453 550Z',shadow);
        lace(427,576-3*b,-.14+.1*t,35,1);
        lace(428,591-3*b,.013+.107*t,34,1);
        lace(428,605-2*b,.085,35,.95);
        p('M378 636 C369 612 390 599 412 599 Q453 597 462 623 Q458 648 407 647Z',wash(411,598,409,639,[[0,'#a74e3e'],[.47,wine],[1,shadow]]),6);
        p('M380 629 Q367 596 431 604 Q388 604 385 625 L392 634Z',sun);
        p('M384 618 Q390 601 413 603 L401 607 L393 608Z',gold);
        p('M399 616 Q430 601 449 616 L434 612 L425 616 L419 614Z','#91433a');
        p('M463 612 Q471 585 481 576 L479 593 L472 614Z',brown);
        const sole='M371 633 Q378 632 388 637 Q461 649 469 612 C471 577 501 573 485 542 Q495 544 509 566 L508 577 L504 589 L499 585 L495 597 L499 601 L488 607 Q482 615 482 627 Q478 657 444 660 L382 660 Q368 660 371 633Z';
        const s=p(sole,wash(411,640,405,664,[[0,'#68313a'],[.56,'#401a28'],[1,dark]]),6);
        g.save();g.clip(s);
        p('M367 628 L397 637 L437 640 L405 643 L379 640 L377 653 L391 658 L364 659Z',sun);
        p('M372 631 L402 638 L377 637 L375 647Z',gold);
        p('M494 550 L509 561 L508 582 L499 575 L489 590 L473 611 L478 587Z',wine);
        p('M461 631 L465 623 L470 619 L470 627 L457 639 L428 642Z','#8a4141');
        for(const [x,y,a] of [[383,651,0],[404,650,.015],[423,651,-.06],[445,647,-.15],[464,638,-.48],[478,607,-.87]]){
          g.save();g.translate(x,y);g.rotate(a);
          p('M-4 0 L3 -1 L5 17 L-6 17Z','#0c0815');g.restore();
        }
        g.restore();
      }else{
        const body='M60 593 Q70 553 100 556 Q119 557 135 573 L144 550 L148 527 Q184 516 223 549 L218 578 L214 595 Q221 620 207 643 L132 635Z';
        p(body,wash(160,562,144,607,[[0,shadow],[.36,wine],[.64,'#45202b'],[1,dark]]),6.4);
        p('M132 578 L142 557 L150 537 Q164 541 194 555 L183 571 L174 577 L144 596Z',shadow,3.8);
        p('M202 559 L218 561 L211 592 Q189 591 178 617 L170 610 L184 598 L181 593Z',wine);
        p('M176 621 Q187 587 215 602 L213 623 L207 640 L171 640Z',wash(200,597,186,627,[[0,'#743441'],[.52,wine],[1,dark]]),3.7);
        p('M188 606 Q196 593 210 602 L199 603Z','#954244');
        p('M146 551 Q150 534 161 548 L154 559 L143 572Z',sun);
        lace(168,557-1.6*t,.37-.06*t,36,1.14);
        lace(159,571-1.9*t,.44-.12*t,36,1.12);
        lace(150,581-2.6*t,.49-.096*t,37,1.14);
        const toe='M59 596 C62 570 74 554 97 555 Q132 555 151 594 L157 622Z';
        p(toe,wash(95,554,97,606,[[0,'#a74837'],[.43,'#692c31'],[.74,'#512231'],[1,shadow]]),5.4);
        p('M64 588 Q75 540 122 564 Q84 555 74 588Z',sun);
        p('M68 580 Q76 557 97 558 L82 563 L74 574Z',gold);
        p('M88 574 Q86 568 98 567 L93 574Z M118 567 L134 575 L147 596 L136 585Z',sun);
        p('M127 581 Q142 587 149 609 L147 614Z',brown);
        const side='M48 611 L54 592 Q64 578 99 590 Q120 596 149 617 Q173 628 208 635 L214 644 L209 670 Q202 675 181 670 L158 662 Q123 661 86 641 Q49 629 48 611Z';
        const s=p(side,wash(115,596,105,630,[[0,'#944335'],[.39,'#632730'],[1,'#371424']]),6.35);
        g.save();g.clip(s);
        p('M45 609 L50 584 L75 579 L112 593 L150 617 L125 606 L96 594 L65 592 L58 600 L56 611Z',sun);
        p('M56 592 Q65 584 85 590 L67 590 L60 595 L52 609Z',gold);
        p('M109 598 L165 621 L207 630 L218 649 Q167 629 143 620Z','#8f4039');
        const y=610-5*t+6*b;
        p('M40 '+y+' Q64 '+(y-12)+' 110 '+(y+6)+' L157 637 L162 638 L157 656 L204 671 L211 678 L126 683 L53 639Z','#120b16');
        if(t>0){
          p('M52 613 L62 610 L87 617 L82 618 L84 624 L61 619Z M92 627 L101 623 L124 635 L105 632 L98 634Z M114 641 L140 643 L126 648Z','#331422');
        }
        for(const [x,y] of [[63,598],[78,606],[103,614],[137,632],[156,637],[182,648]]){
          p('M'+x+' '+y+' l6 2 -3 24 -13 -3Z','#100915');
        }
        g.restore();
      }
    },7.44,1.22);
  }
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
        if(r.num===1){
          workBoot(r,pivot,key,i,f);continue;
        }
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
      // In the painted work boots the ankle sits higher than the laces.
      // Move the art and every sole contour together around that pivot.
      const rise=M.gaits[r.num].instep?.[i]||0;
      if(rise){
        for(const key of book){
          const p=r.pieces[key];
          r.pieces[key]={...p,y0:p.y0+rise,y1:p.y1+rise};
          r.edge[key]=r.edge[key].map((v,j)=>j%2?v+rise:v);
        }
      }
      r.legs[i].sole=r.edge[pivot];
      const l=r.legs[i];
      l.h=l.hip.y+l.max+M.support(l.sole,0);
    }
  }
  Object.assign(M,{pattern,electricianHands,electricianCoat,denimTear,strideBoots,runnerJacket});
})(window);
