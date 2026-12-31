(function(global){
'use strict';
const paths={
 play:'M7 3v18l14-9z',
 pause:'M5 4h5v16H5zm9 0h5v16h-5z',
 loud:'M2 9h4l5-5v16l-5-5H2zm12-3a7 7 0 010 12l-1.4-1.6a5 5 0 000-8.8zm3-3a11 11 0 010 18l-1.3-1.6a9 9 0 000-14.8z',
 muted:'M2 9h4l5-5v16l-5-5H2zm12-1.5l3.5 3.2L21 7.5 22.5 9 19 12.3l3.5 3.2L21 17l-3.5-3.2L14 17l-1.5-1.5 3.5-3.2-3.5-3.3z',
 more:'M7 4l8 8-8 8 2 2 10-10L9 2z',next:'M4 5l7 7-7 7h5l7-7-7-7zm9 0l7 7-7 7h4l7-7-7-7z',
 cross:'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',
 up:'M2 13l10-10 10 10h-6v8H8v-8z',check:'M2 13l3-3 5 5L20 4l3 3-13 13z',
 hp:'M8 3h8v5h5v8h-5v5H8v-5H3V8h5z',attack:'M3 19l9-12 8-4 1 1-3 8-12 10zm3-2 3 2 1-1-3-3z',
 clock:'M8 1h8v3H8zm4 4a9 9 0 100 18 9 9 0 000-18zm0 2.8a6.2 6.2 0 110 12.4 6.2 6.2 0 010-12.4zM11 9h2v4l3 1-1 2-4-1z',
 chest:'M1 8l3-5h16l3 5v3h-8V9H9v2H1zm0 5h8v3h6v-3h8v7H1zm10-2h2v3h-2z',
 bag:'M7 6V3l1-2h8l1 2v3l3 3v12l-1 1H5l-1-1V9zm2-1h6V3H9zm-2 5v2h10v-2zm1 6v3h8v-3zM1 13h2v7H1zm20 0h2v7h-2z',
 parts:'M8 1h8l.6 3.3 2.6.9 2.7 4.7-2 2.1 2 2.1-2.7 4.7-2.6.9L16 23H8l-.6-3.3-2.6-.9-2.7-4.7 2-2.1-2-2.1 2.7-4.7 2.6-.9zM8 12a4 4 0 108 0 4 4 0 10-8 0z',
 skull:'M12 1C2 1-1 13 5 16l2 1v5h3v-3h1v3h2v-3h1v3h3v-5l2-1C25 13 22 1 12 1zM5 9l6 2c-1 5-6 4-6-2zm14 0c0 6-5 7-6 2z',
 shield:'M12 1L2 5l1 10 3 4 6 4 6-4 3-4 1-10zm0 3v15l-5-4-2-8z',
 swap:'M1 7h15V3l7 6-7 6v-4H1zm22 6v4H8v4l-7-6 7-6v4z',
 lock:'M6 10V7a6 6 0 0112 0v3h2v12H4V10zm3 0h6V7a3 3 0 00-6 0zm2 3v5h2v-5z',
 star:'M12 1l3 7 8 1-6 6 1 7-6-4-6 4 1-7-6-6 8-1z',
 ram:'M1 7l8-5 6 7-4 7-7-2zm12 10 4-8 4 4-4 8zm7-10 2-6-5 4zM8 19l-7 2 8 1z',
 pierce:'M13 1h4l-3 7h-4zM8 16h4l-3 7H5zm-7-6h13V6l9 6-9 6v-4H1z',
 fuse:'M10 1l3 7 7-5-3 7 7 1-6 4 4 6-9-3-4 6-1-8-8 2 5-6-5-6 9 3z',
 rush:'M3 6h6l6 6-6 6H3l6-6zm9 0h5l6 6-6 6h-5l6-6z',
 echo:'M2 13l8-10 5-2-1 6L6 17zm5 6 8-10 6-2-2 6-8 10zm-7-3 1-2 5 4-2 2z',
 arc:'M11 1h10l-8 9h7L4 24l5-10H3z',
 frost:'M11 1h2v6l4-3 2 2-5 5h9v2h-9l5 5-2 2-4-3v6h-2v-6l-4 3-2-2 5-5H1v-2h9L5 6l2-2 4 3z',
 drain:'M12 22L2 12C-3 4 8 0 12 7c4-7 15-3 10 5zM7 12v2h4v3h2v-3h4v-2h-4V9h-2v3z',
 mark:'M11 1h2v2a9 9 0 018 8h2v2h-2a9 9 0 01-8 8v2h-2v-2a9 9 0 01-8-8H1v-2h2a9 9 0 018-8zm1 5a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 100 6 3 3 0 000-6z'
};
const body={
vest:'<path fill="url(#ink)" d="M27 10l10 7 9 2 11-2 8-7 15 6-3 21 9 11-6 35-33 7-31-9-5-34 10-11-3-21z"/><path fill="#704442" d="M23 15l8-3 5 15 24-1 4-14 8 3-4 18 9 10-8 29-20 8-24-9-6-27 8-11z"/><path fill="url(#twill)" d="M23 39l24 5 25-6-3 26-21 7-23-6z"/><path fill="url(#gold)" d="M40 43h14v8H40zM21 19l7-2 4 13-7 3zM63 17l9 1-5 13-7-2z"/><path fill="#32324d" d="M13 55h15l4 15-2 7-16-3zm66 0H65l-2 19 15-2z"/><path stroke="#fff1b1" stroke-width="2.1" d="M23 41l22 4m8 0 11-3M30 59l15 4"/>',
pack:'<path fill="url(#ink)" d="M31 19l4-11h25l5 13 9 5 7 57-54 4-13-17 1-37z"/><path fill="#c35939" d="M17 33q12-19 42-15l13 7 5 45-11 13-45-7z"/><path fill="url(#gold)" d="M15 31q9-12 38-12l10 5-5 21-40-3z"/><path fill="url(#twill)" d="M18 45l42 3 3 31-39-5zM66 46l14-5 5 27-16 8z"/><path fill="#ffb751" d="M36 35h9l-1 20-9-1zM27 65l26 2-1 7-25-3z"/><path stroke="#ffe8aa" stroke-width="2" d="M19 30l25-5M23 49l27 2m25-3 7-2"/>',
gloves:'<path fill="url(#twill)" d="M13 44l4-11 4-15 9-5 6 4 4-10h8l3 5 9-1 5 6h7l5 9-4 22 4 17-9 20-41-5-2-19z"/><path fill="url(#gold)" d="M18 29l13-6 5 9 4-12 9 3 3-6 12 4 11 7-4 12-24-3-16 6z"/><path fill="#e77139" d="M18 37q4-6 11-1l11 6-4 18-14-4-9-12z"/><path fill="url(#ink)" d="M35 42l27-1 5 14-13 14-19-7zM27 62l48 7-6 18-45-7z"/><path fill="url(#gold)" d="M42 67l24 4-2 9-24-4z"/><path stroke="#ffeaba" stroke-width="2" d="M19 39l7 1m16 6h17M25 67l15 2"/>',
boots:'<path fill="url(#ink)" d="M37 9l41 2-4 43 7 14-1 12-46 4H12L9 66l8-10 19-8z"/><path fill="url(#twill)" d="M39 11l38 3-6 36-22 8-16-11z"/><path fill="#bd503d" d="M46 41l11 4 6 10 11-6 5 16-61 8-7-4q1-12 19-15z"/><path fill="url(#gold)" d="M31 47l17 4-3 7-17-4zM35 12l42 4-3 11-41-5zM34 32l18 3-2 7-17-3z"/><path stroke="#ffce88" stroke-width="3" d="M13 67l11-6 19 1M63 13l-21-2"/><path stroke="#141428" stroke-width="6" d="M23 80v7m16-9v7m24-10v7m9-7v6"/>',
box:'<path fill="url(#twill)" d="M6 35l18-15 65 7v45L67 84 7 77z"/><path fill="url(#gold)" d="M6 35l18-15 65 7-21 16z"/><path fill="url(#ink)" d="M7 35l61 8-2 39-58-6z"/><path fill="url(#gold)" d="M6 49l61 7 22-12v8L67 65 6 56z"/><path fill="#dda757" d="M18 37l20-15 8 1-18 17-1 38-10-2zM47 41l20-16h9L57 43l-1 38h-9z"/><path fill="#ffc257" d="M30 48l14 2v16l-14-2z"/><path stroke="#fff5c3" d="M9 34l57 7 18-11"/>'
};
const defs='<linearGradient id="twill" x2="0.35" y2="1"><stop stop-color="#b5accc"/><stop offset=".24" stop-color="#616895"/><stop offset=".7" stop-color="#4f4975"/><stop offset="1" stop-color="#25243f"/></linearGradient><linearGradient id="gold" x2=".4" y2="1"><stop stop-color="#fffab4"/><stop offset=".36" stop-color="#ffc049"/><stop offset="1" stop-color="#e95c23"/></linearGradient><linearGradient id="ink" x2=".4" y2="1"><stop stop-color="#5a5974"/><stop offset="1" stop-color="#21233b"/></linearGradient>';
function icon(id){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+id+'"/></svg>';}
function paint(slot){
 return '<svg class="paint" viewBox="0 0 96 96" aria-hidden="true"><use href="#i-'+slot+'"/></svg>';
}
const badges=new Map();
const paintLevel=rarity=>[1,3,4,5][rarity]||1;
function badge(model,level){
 const ref=model+'-'+level;
 if(!badges.has(ref)){
   const canvas=CelWeapons.badge(model,level);
   if(!canvas)throw Error('Нет рисунка оружия '+model);
   badges.set(ref,canvas);
 }
 return badges.get(ref);
}
function image(a){
 if(!a)return paint('box');
 return a.slot==='gun'?'<canvas class="model '+a.model+'" data-art="'+a.model+'" data-finish="'+paintLevel(a.rare)+'" aria-hidden="true"></canvas>':paint(a.slot);
}
function apply(node){
 for(const el of node.querySelectorAll('canvas[data-art]')){
   if(el.$complete)continue;
   const source=badge(el.dataset.art,Number(el.dataset.finish));
   el.width=source.width;el.height=source.height;
   el.getContext('2d').drawImage(source,0,0);
   el.$complete=true;
 }
}
function symbols(){
 document.getElementById('symbols').innerHTML='<defs>'+defs+
 Object.entries(paths).map(([k,v])=>'<path id="i-'+k+'" fill-rule="evenodd" d="'+v+'"/>').join('')+
 Object.entries(body).map(([k,v])=>'<g id="i-'+k+'" stroke="#110f21" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">'+v+'</g>').join('')+'</defs>';
}
global.ZParts={badge,paintLevel,icon,paint,image,apply,symbols};
})(window);
