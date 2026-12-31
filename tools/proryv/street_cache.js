// The continuous road can show two complete streets in a single frame.
// Keep the layers in use until the last outgoing part of the street leaves
// the screen, then immediately return to the game's normal cache budget.
(function(global){
 'use strict';
 const {District,SetPiece}=global,live=new Map(),stats=SetPiece.meters;
 const limit=4750000;
 let frame=0;
 SetPiece.startFrame=()=>{frame++;};
 SetPiece.finishFrame=()=>{
   if(stats.pixels<=limit)return;
   for(const [name,slot] of live){
     if(stats.pixels<=limit||slot.seen===frame)break;
     live.delete(name);stats.pixels-=slot.canvas.width*slot.canvas.height;
   }
 };
 // FieldArt and its painters take this reference exactly once at module load.
 SetPiece.layer=(name,w,h,paint,settings)=>{
   let entry=live.get(name);
   if(entry)live.delete(name);
   else{
     const ctx=District.layer(w,h,settings);
     ctx.lineJoin=ctx.lineCap='round';
     paint(ctx,w,h);
     entry={canvas:ctx.canvas,seen:frame};
     stats.pixels+=entry.canvas.width*entry.canvas.height;stats.bakes++;
   }
   entry.seen=frame;live.set(name,entry);
   return entry.canvas;
 };
})(window);
