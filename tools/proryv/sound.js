(function(global){
'use strict';
let ctx=null,bus=null,loading,enabled=false,silent=false;
const clips={},voices=new Set(),recent=new Map();
async function prepare(){
 for(const id of Object.keys(SAMPLES)){
   const str=atob(SAMPLES[id].split(',')[1]);
   const bytes=new Uint8Array(str.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
   try{clips[id]=await ctx.decodeAudioData(bytes.buffer);}catch(e){console.warn('Пропущен звук '+id);}
 }
 return true;
}
async function toggle(){
 if(enabled){enabled=false;quiet(true);return false;}
 try{
   if(!ctx){
     const C=global.AudioContext||global.webkitAudioContext;
     ctx=new C();bus=ctx.createGain();bus.connect(ctx.destination);
   }
   if(ctx.state==='suspended')await ctx.resume();
   enabled=true;quiet(false);
   if(!loading)loading=prepare();
   await loading;
   if(enabled)fx('case_mag',.54,1.08);
   return enabled;
 }catch(e){enabled=false;return false;}
}
function quiet(mute){
 silent=mute;
 if(!ctx)return;
 if(mute)for(const v of voices){try{v.stop();}catch(e){}}
 bus.gain.value=(mute||!enabled)?0:.55;
}
function fx(id,vol=.4,rate=1,delay=0,gap=.047){
 if(!enabled||silent||!clips[id]||document.hidden||voices.size>=16)return;
 const t=ctx.currentTime;
 if(t-(recent.get(id)??-Infinity)<gap)return;
 recent.set(id,t);
 const src=ctx.createBufferSource(),g=ctx.createGain();
 src.buffer=clips[id];src.playbackRate.value=rate;g.gain.value=vol;
 src.connect(g);g.connect(bus);voices.add(src);
 src.onended=()=>{voices.delete(src);src.disconnect();g.disconnect();};
 src.start(t+delay);
}
function event(s,e){
 if(!enabled||silent)return;
 switch(e.type){
  case 'shot':{
   const i=s.shots,id=e.gun==='ak47'?['gun_ak47','gun_ak47_b','gun_ak47_c'][i%3]:DayForge.guns[e.gun].audio;
   const belt=e.gun==='minigun',scope=e.gun==='sniper';
   const vol=belt?.178:e.again?.24:e.gun==='uzi'?.22:e.gun==='ak47'?.32:scope?.49:.44;
   const rate=belt?.858+.17*Math.min(1,s.p.round/12)+(i%3)*.008:e.counter?.84:e.precise?.9:e.again?1.09:.963+(i%4)*.022;
   fx(id,vol,rate,0,.026);
   if(scope&&!e.again&&!s.p.reload)fx('case_mag',.27,1.08,.24,.14);
   fx(e.z.plate?'armor_hit':i%2?'hit_flesh_1':'hit_flesh_2',belt?.14:e.z.plate?.32:.22,.93+i%5*.03,.027,.093);
   break;
  }
  case 'loading':fx(DayForge.guns[e.id].load,.42,1,.1);break;
  case 'freight':
    if(e.reward.side<0){fx('gun_swap',.45,1.08);fx('ui_equip',.29,1.14,.095);}
    else fx('pick_coin',.48,.95);
    break;
  case 'crateDown':fx('mech_land',.32,1.03);break;
  case 'loaded':if(s.cfg.gun!=='crossbow')fx('case_mag',.23,1.14);break;
  case 'cut':fx('step_dry_0',.29,.87,0,.12);break;
  case 'slip':fx('step_dry_1',.23,1.31,.025,.13);break;
  case 'readied':fx('case_mag',.27,1.3,0,.24);break;
  case 'counter':fx('armor_hit',.36,.98,.061,.22);break;
  case 'danger':fx('armor_hit',.4,.72,0,.4);
    if(e.z?.skill==='hook')fx('case_mag',.27,.64,.27,.11);break;
  case 'snag':fx('mech_land',e.miss?.4:.51,.81,0,.24);fx('armor_hit',.33,1.14,.085,.08);break;
  case 'wound':fx('hero_hit',e.heavy?.62:.44,.94,0,.22);break;
  case 'clang':fx('armor_hit',.3,.81,0,.2);break;
  case 'rebound':fx('armor_hit',.54,1.08);break;
  case 'clash':fx('armor_break',.55,.76);fx('body_land',.32,1.07,.052);break;
  case 'break':fx('armor_break',.55,.91);break;
  case 'slam':
    if(e.zone.type==='vault')fx('body_land',e.miss?.27:.34,1.14,.085,.12);
    else fx('mech_land',e.miss?.44:.62,.89);
    break;
  case 'down':
    fx(e.z.serial%2?'zombie_kill_1':'zombie_kill_0',.26,.94+e.z.serial%5*.05,0,.22);
    break;
  case 'touchdown':{
    const z=e.z,heavy=z.def.height>=180,hard=z.ramPower||z.loft>10;
    fx('body_land',z.def.boss?.56:heavy?.4:hard?.33:.215,heavy?.78:z.trip?1.12:.9+(z.serial%5)*.032,0,heavy?.068:.14);
    break;
  }
  case 'boot':
    fx(e.plate?'armor_hit':'hit_flesh_2',.56,e.plate?.78:.87,0,.13);
    break;
  case 'ram':fx('armor_hit',.55,1.21);break;
  case 'arc':fx('gun_tesla',.47,1.12);break;
  case 'blast':fx('explosion_0',e.fromGun?.25:.38,e.fromGun?1.47:1.25,0,.13);break;
  case 'heal':fx('pick_health',.18,1.15,0,.94);break;
  case 'begin':if(e.boss)fx('boss_roar',.5,.92);else if(!e.farm&&e.info.step===1)fx('radio_in',.28);break;
  case 'rage':case 'howl':fx('boss_roar',.44,1.02,0,1.2);break;
  case 'roll':fx('armor_hit',.27,.62,.06,.12);fx('case_mag',.23,.72,.47,.12);break;
  case 'fuel':fx('explosion_0',.47,.94,0,.11);break;
  case 'lift':fx('armor_break',.22,.78,.055,.12);break;
  case 'grate':fx('armor_hit',.22,.72);break;
  case 'land':fx('body_land',.37,1.08);break;
  case 'coil':fx('gun_tesla',.46,.86);break;
  case 'shard':fx('armor_break',.42,1.61);break;
  case 'emerge':fx('zombie_snarl_0',.27,1.12,0,.91);break;
  case 'cast':
    if(e.h.type==='shot'){
      if(e.z.id==='general_z')fx('mech_land',.32,.68,0,.38);
      else if(e.z.id==='overlord')fx('gun_tesla',.34,.66,0,.17);
      else fx('gun_deagle',.25,.78,0,.16);
    }else if(e.h.type==='slab')fx('armor_break',.34,.71,0,.24);
    else if(e.h.type==='shock')fx('mech_land',.34,.68,0,.21);
    else fx('cryo_start',.26,.88,0,.39);
    break;
  case 'impact':
    if(e.h.type==='lid'){fx('armor_hit',.4,.62);fx('case_mag',.27,.64,.235,.12);}
      else if(e.h.type==='slab'){fx('mech_land',.64,.77,0,.16);fx('armor_break',.27,.83,.069,.17);}
      else if(e.h.z?.id==='general_z')fx('explosion_0',.32,1.21,0,.13);
    else if(e.h.type==='acid')fx('armor_break',.22,1.26,0,.13);
    break;
  case 'loot':if(!e.skip)fx(e.kind==='boss'?'ui_accept':'pick_coin',.32,1+e.item.rare*.062,0,.51);break;
  case 'level':fx('ui_accept',.24,1.15);break;
 }
}
function stride(s){
 if(!enabled||silent)return;
 if(Math.abs(s.p.vx)>69&&s.tick%18===4)fx('step_dry_'+(s.tick%36<18?0:1),.115,.9+(s.tick%13)*.02);
 if(s.tick%24===2&&s.zombies.some(z=>!z.dead&&z.def.form==='dog'&&z.x-s.p.x<336))fx('zombie_hound_bark',.2,1.09,0,1.8);
}
global.ZSound={toggle,quiet,fx,event,stride,on:()=>enabled,ready:()=>Object.keys(clips).length};
})(window);
