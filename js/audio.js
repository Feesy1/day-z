(function (global) {
  'use strict';

  // SFX are mixed offline for v81. See SOUND_CREDITS.md for the source recordings.
  const variations = ['gun_ak47','gun_ak47_b','gun_ak47_c'];
  const actionFiles = [
    'gun_pistol','gun_deagle','gun_uzi','gun_mp5',...variations,'gun_m4a1',
    'gun_scar','gun_shotgun','gun_sniper','gun_m249','gun_minigun',
    'gun_doublebarrel','gun_spas12','hit_flesh_0','hit_flesh_1','hit_flesh_2','hit_flesh_3',
    'zombie_kill_0','zombie_kill_1','zombie_kill_2','zombie_kill_3','zombie_kill_4',
    'kill_crit','pot_clang','armor_hit','armor_break','body_land'
  ];

  // Protect shots, fatal impacts and attack warnings when a crowd fills
  // the mix. Long acid tails can yield first; their splashes remain audible.
  function voiceLimit(name,weapon,highPriority) {
    if (name.startsWith('case_') || name.startsWith('step_') || name==='pick_coin') return 11;
    if (name==='sp_acid') return 14;
    if (name.startsWith('explosion_') || name==='armor_break' || name==='coil') return 16;
    if (weapon || highPriority || name==='hero_hit' || name==='kill_crit' || name==='cryo_crump' ||
        name.startsWith('zombie_kill_') || name.startsWith('zombie_slice_') || name.startsWith('sp_')) return 18;
    return 14;
  }

  function panFor(z) {
    const e=global.GameEngine;
    if (!z || !e?.viewWidth || !Number.isFinite(z.x)) return 0;
    return Math.max(-.55,Math.min(.55,((z.x-(e.cameraX||0))/e.viewWidth-.5)*.88));
  }

  const spitMix={ready:.43,pressure:.45,bolt:.56,lob:.58,splat:.48,splash:.59,acid:.195,vent:.47};
  const spitFiles=Object.keys(spitMix).map(key=>'sp_'+key);

  function bindSpitter(audio,bus) {
    // The intake belongs to its shooter. Release and impact are independent
    // sounds so killing the shooter after firing won't silence a flying shot.
    const active=new Set();
    function stop(v) {
      if (!active.delete(v)) return;
      const t=audio.ctx.currentTime;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(.0001,t,.005);
      v.src.stop(t+.024);
    }
    function cancelWind(z) {
      for (const v of active) if (v.wind && v.pos===z) stop(v);
    }
    function play(key,pos,rate=1,wind=null) {
      if (!audio._canPlay() || !audio.getLevel('effects')) return;
      if (!audio._throttle('sp_'+key,40)) return;
      const v=audio._playBuf('sp_'+key,spitMix[key],rate,null,0,panFor(pos));
      if (!v) return;
      Object.assign(v,{key,pos,wind});
      active.add(v);
      v.src.addEventListener('ended',()=>active.delete(v),{once:true});
    }
    bus.on('spit:wind',({z,a,rate})=>{
      cancelWind(z);
      play(a.lob?'pressure':'ready',z,rate,a);
    });
    bus.on('enemy:attack',e=>{
      if (e.type!=='spitter' || !e.shooter) return audio.playEnemyAttack(e.type);
      cancelWind(e.shooter);
      const key=e.lob?'lob':'bolt';
      if (audio.buffers['sp_'+key]) play(key,e.shooter);
      else audio.playEnemyAttack(e.type);
    });
    bus.on('spit:vent',({z})=>{cancelWind(z);play('vent',z);});
    bus.on('enemy:killed',e=>cancelWind(e.zombie));
    bus.on('spit:contact',ep=>play('splat',ep));
    bus.on('spit:pool',pool=>{play('splash',pool);play('acid',pool);});
    const clear=()=>active.forEach(stop);
    bus.on('music:mode',e=>{if (e.mode==='menu'||e.mode==='none') clear();});
    bus.on('mission:ended',clear);
    return function syncSpitter() {
      if (!active.size) return;
      if (audio.muted || audio.externalPaused || !audio.getLevel('effects')) return clear();
      const t=audio.ctx.currentTime;
      let pools=0;
      for (const v of active) {
        if (v.wind && (v.pos.spit!==v.wind || v.pos.hp<=0 || v.pos.trainLaunched)) stop(v);
        if (v.key==='acid') {
          if (v.pos.life<=0 || !global.PropsSystem.acidPools.includes(v.pos)) stop(v);
          else pools++;
        }
      }
      for (const v of active) if (v.key==='acid') {
        const pan=panFor(v.pos);
        v.panner?.pan.setTargetAtTime(pan,t,.05);
        v.gain.gain.setTargetAtTime(spitMix.acid/Math.sqrt(pools),t,.045);
      }
    };
  }

  // Mono, 12 kHz. Bake on the first audible visit only. The water has its
  // own noise source so creating the loop never advances the game's RNG.
  function bakePier(audio) {
    const sr=12000;
    audio.buffers.pier_water=audio.ctx.createBuffer(1,8*sr,sr);
    const d=audio.buffers.pier_water.getChannelData(0);
    let seed=3391, swell=0, wash=0, bass=0, wave=0, foam=0;
    for (let i=0;i<d.length;i++) {
      // These envelopes change over seconds. Update them at 187.5 Hz.
      if (!(i&63)) {
        const a=i/d.length*Math.PI*2, tide=Math.sin(3*a);
        const lap=Math.max(0,Math.sin(11*a+2*tide));
        wave=.5+.32*tide+.18*Math.sin(5*a+1);
        foam=wave*lap*lap*.37;
      }
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=seed/2147483648-1;
      bass+=.027*(n-bass);
      swell+=.14*(n-swell);
      wash+=.52*(n-wash);
      const seam=Math.min(1,i/64,(d.length-1-i)/64);
      d[i]=seam*((swell-bass)*(.32+.45*wave)+(wash-swell)*foam);
    }
    // A low displaced-water impact, followed by two short fans of spray.
    audio.buffers.pier_splash=audio.ctx.createBuffer(1,Math.floor(sr*.79),sr);
    const spray=audio.buffers.pier_splash.getChannelData(0);
    let wavePhase=0,lo=0,med=0,hi=0;
    for(let i=0;i<spray.length;i++){
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=seed/2147483648-1;
      lo+=.045*(n-lo);med+=.24*(n-med);hi+=.69*(n-hi);
      wavePhase+=(71+126*Math.exp(-t*32))*Math.PI*2/sr;
      const rush=Math.min(1,t*110)*Math.exp(-t*12);
      const air=Math.max(0,t-.039);
      const drop=Math.max(0,t-.222);
      const foam=(air*Math.exp(-air*9)*7+drop*Math.exp(-drop*9)*4);
      const tail=Math.min(1,(spray.length-i-1)/530);
      spray[i]=tail*(rush*(.36*Math.sin(wavePhase)+.97*lo+.37*med)+
        foam*((med-lo)*1.13+(hi-med)*.46));
    }
    // Distant ferry whistle. Two slightly detuned reeds, a breathy attack
    // and a short tail across the water. Keep upper partials for phones.
    audio.buffers.pier_horn=audio.ctx.createBuffer(1,sr,sr);
    const h=audio.buffers.pier_horn.getChannelData(0);
    let ph=0;
    for (let i=0;i<h.length;i++) {
      const t=i/sr;
      ph+=2*Math.PI*(173-8*Math.exp(-t*29)-6*t*t)/sr;
      const env=Math.min(1,t/.09,(1-t)/.18)*Math.exp(-Math.max(0,t-.46)*7);
      h[i]=env*(.23*Math.sin(ph)+.19*Math.sin(ph*2.013)+.11*Math.sin(ph*3)+.29*d[i]);
    }
  }

  // The internal map IDs predate the prison, cemetery and lab artwork.
  const soundscapes={
    suburbs:    {wind:1, rustle:.23},
    highway:    {wind:.4, clang:378},
    industrial: {motor:112, steam:.22},
    downtown:   {wind:.38, rain:.17},
    slaughter:  {motor:76, clang:804},
    overpass:   {wind:1.35, rumble:.6},
    factory:    {motor:59, steam:.35, clang:213},
    subway:     {rumble:1.8, clang:151},
    docks:      {wind:.76, rain:.1, surf:1},
    quarantine: {rain:.12, motor:89, wind:.35},
    reactor:    {motor:146, rumble:.78, ticks:true}
  };

  // Render only the current location. Modulate filtered noise at control
  // rate and keep low rumble centred while gusts sweep across the stereo field.
  function bakeAmbience(ctx,profile) {
    const {wind=0,rustle=0,motor=0,steam=0,rain=0,clang=0,rumble=0,surf=0,ticks}=profile;
    const sr=12000, buffer=ctx.createBuffer(2,11*sr,sr);
    const left=buffer.getChannelData(0), right=buffer.getChannelData(1);
    let seed=48019;
    function noise() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/2147483648-1;
    }
    let low=0,mid=0,gust=0,pan=0,hiss=0,drone=0,swash=0,pulse=0;
    const omega=2*Math.PI*motor/sr;
    for (let i=0;i<left.length;i++) {
      if (!(i&31)) {
        const a=i/left.length*2*Math.PI, swell=Math.sin(2*a+.7*Math.sin(3*a));
        gust=.58+.33*swell+.09*Math.sin(9*a);
        pan=.47*Math.sin(3*a+.7);
        hiss=rain+rustle*gust**3+steam*Math.max(0,Math.sin(2*a-1))**8;
        swash=surf*Math.max(0,Math.sin(5*a+swell))**2;
        drone=.044+.011*Math.sin(19*a+.6*swell);
      }
      const n=noise();
      low+=.032*(n-low);
      mid+=.18*(n-mid);
      const air=(mid-low)*(.61*wind*gust+.64*swash);
      let centre=low*(.22+rumble*(.18+gust))+.3*air;
      if (motor) centre+=drone*(Math.sin(i*omega)+.48*Math.sin(i*omega*2.016));
      if (ticks) pulse=n>.9993 ? .19 : pulse*.966;
      const side=noise()*(.56*hiss+pulse);
      const seam=Math.min(1,i/160,(left.length-1-i)/160);
      left[i]=seam*(centre+air*(.7-pan)+side);
      right[i]=seam*(centre+air*(.7+pan)+noise()*(.56*hiss+pulse));
    }
    // A loose gate or hanging chain with a faint opposite-wall reflection.
    if (clang) for (const [at,volume] of [[1.37,.19],[1.56,.078],[6.79,.13]]) {
      for (let i=0;i<sr*.68;i++) {
        const t=i/sr, phase=2*Math.PI*clang*t;
        const hit=volume*Math.min(1,i/18)*Math.exp(-10*t)*
          (Math.sin(phase)+.43*Math.sin(phase*2.73)+.35*noise());
        const k=Math.round(at*sr)+i;
        left[k]+=hit;
        right[k+427]+=hit*.49;
      }
    }
    return buffer;
  }

  // The field receiver opens for a fraction of a second between waves.
  // Band-limited static, a squelch tail and the two edges of the relay.
  function bakeSquelch(ctx) {
    const sr=22050,n=sr*.43|0,buf=ctx.createBuffer(1,n,sr),out=buf.getChannelData(0);
    let seed=17493,slow=0,fast=0,relay=0;
    for(let i=0;i<n;i++){
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      slow+=.18*(noise-slow);
      fast+=.64*(noise-fast);
      relay+=.072*(noise-relay);
      const click=Math.exp(-122*t)+(t>.24 ? .83*Math.exp(-137*(t-.24)) : 0);
      const gate=Math.min(1,t/.016)*Math.max(0,Math.min(1,(.24-t)*31));
      const body=gate*(.19+.57*Math.exp(-17*t));
      out[i]=Math.tanh((fast-slow)*(body+click*.85)+click*relay*3.4);
    }
    return buf;
  }

  // Match strike, hiss and the discontinuous crackling of a road flare.
  function bakeFlare(ctx) {
    const sr=22050, buf=ctx.createBuffer(1,Math.floor(sr*1.25),sr), out=buf.getChannelData(0);
    let seed=8127, lp=0, mid=0, ember=0;
    for(let i=0;i<out.length;i++){
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=seed/2147483648-1;
      lp+=.132*(n-lp);
      mid+=.74*(n-mid);
      if (n>.996) ember=.37;
      ember*=.966;
      const strike=Math.exp(-21*t), rush=.55*(1-Math.exp(-7*t));
      const env=Math.min(1,i/37)*(1-t/1.25)**1.35;
      out[i]=env*((n-lp)*(.56*strike+ember)+(mid-lp)*rush+lp*.57);
    }
    return buf;
  }

  // A ratchet speeds up as the weapon is drawn back. The inharmonic
  // scrape has a different colour for a metal edge and a charged core.
  function bakeTell(ctx,charged) {
    const sr=24000,n=sr*.53|0,buf=ctx.createBuffer(1,n,sr),out=buf.getChannelData(0);
    let seed=7749,lp=0,mid=0,phase=0,q=0;
    for(let i=0;i<n;i++) {
      const t=i/sr,u=i/n;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      lp+=.087*(noise-lp);
      mid+=.46*(noise-mid);
      phase+=Math.PI*2*(charged ? 88+278*u*u : 160+95*u+lp*36)/sr;
      q+=(6+u*24)/sr;
      const tick=Math.exp(-18*(q%1)),accent=charged ? .1 : .79;
      const edge=Math.sin(phase*2.174)+Math.sin(phase*3.13)*.41;
      const env=Math.min(1,t/.024,(n-i)/(sr*.064))*(.5+u*.44);
      out[i]=env*((mid-lp)*(.35+tick*accent)+.21*Math.sin(phase)+edge*(.064+accent*.22*tick));
    }
    return buf;
  }

  // Thick pressure glass splits once, then the smaller pieces ring
  // separately as they hit the grating. No live oscillators on retries.
  function bakeGlass(ctx){
    const sr=24000,n=18600,b=ctx.createBuffer(1,n,sr),a=b.getChannelData(0);
    let seed=341,low=0;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<n;i++){
      const t=i/sr,v=random()*2-1;
      low+=.18*(v-low);
      const pop=(low*.74+Math.sin(970*t)*.42)*Math.exp(-29*t);
      const spray=.27*Math.exp(-5*t)*Math.min(1,t*17);
      a[i]=Math.min(1,i/12,(n-i-1)/420)*(pop+spray*low+(v-low)*.56*Math.exp(-54*t));
    }
    for(let chip=0;chip<27;chip++){
      const t0=chip<13?.008+random()*.063:.283+random()*.335;
      const start=Math.round(t0*sr);
      const rate=(1200+random()*3430)*6.283/sr;
      const energy=(chip<13?.106:.067)*(.5+random()*.65);
      const decay=(17+random()*35)/sr;
      for(let j=0;j+start<n&&j<6400;j++){
        const ring=Math.sin(rate*j)+.36*Math.sin(1.924*rate*j);
        a[start+j]+=ring*energy*Math.min(1,j/6,(n-start-j-1)/192,(6400-j)/120)*Math.exp(-j*decay);
      }
    }
    return b;
  }

  // The pawl speeds up as the loaded chain pulls tight. This is a
  // short mechanical effect, so it cannot outlive a paused sound loop.
  function bakeWinch(ctx){
    const sr=22050,n=14333;
    const b=ctx.createBuffer(1,n,sr),a=b.getChannelData(0);
    let seed=381,phase=0,count=0,lo=0;
    for(let i=0;i<n;i++){
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const r=seed/2147483648-1;
      const rate=11+52*t;
      phase+=rate/sr;
      if(phase>=1){phase-=1;count++;}
      lo+=.18*(r-lo);
      const age=phase/rate,ring=Math.sin(age*(count%2?10993:8667));
      const clack=(r*.49+ring*.24)*Math.exp(-age*118);
      const motor=(lo*.72+.12*Math.sin(6.283*(60+162*t)*t));
      const gate=Math.min(1,i/69,(n-i-1)/1945);
      a[i]=(clack+motor)*gate;
    }
    return b;
  }

  function bakeCoil(ctx) {
    const sr=16000, buffer=ctx.createBuffer(1,2800,sr), data=buffer.getChannelData(0);
    let seed=4127, low=0;
    for (let i=0;i<data.length;i++) {
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=seed/2147483648-1;
      low+=.35*(n-low);
      const arc=Math.exp(-56*t)+(t>.037 ? .53*Math.exp(-108*(t-.037)) : 0);
      const ring=Math.sin(2*Math.PI*181*t)+.36*Math.sin(2*Math.PI*926*t);
      const fade=Math.min(1,i/12,(data.length-1-i)/120);
      data[i]=fade*(.68*arc*(n-low)+.25*ring*Math.exp(-25*t));
    }
    return buffer;
  }

  // The plank splits in three short impulses. The low hollow sound of the
  // crosspiece arrives first, followed by two brighter splinters.
  // Three contacts from a single powered step. Rubber makes the low
  // impact, followed by the steel guard settling against its hinge.
  function bakeTread(ctx){
    const hz=24000,n=9010,buffer=ctx.createBuffer(1,n,hz);
    const out=buffer.getChannelData(0),tau=Math.PI*2;
    let seed=976,lo=0,mid=0;
    for(let i=0;i<n;i++){
      const t=i/hz;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const r=seed/2147483648-1;
      lo+=.055*(r-lo);mid+=.46*(r-mid);
      const punch=Math.sin(tau*(64*t+.94*(1-Math.exp(-94*t))));
      const edge=Math.sin(tau*(143*t+.59*(1-Math.exp(-117*t))));
      let v=(punch*.55+edge*.21)*Math.exp(-t*15)+lo*Math.exp(-t*21);
      const foot=t-.017;
      if(foot>0)v+=mid*.75*Math.min(1,foot*1200)*Math.exp(-foot*45);
      const cuff=t-.071;
      if(cuff>0){
        const metal=Math.sin(tau*593*cuff)+Math.sin(tau*1031*cuff)*.53+Math.sin(tau*2151*cuff)*.38;
        v+=(metal*.148+.25*(r-mid))*Math.min(1,cuff*1300)*Math.exp(-cuff*33);
      }
      out[i]=Math.min(1,i/49,(n-1-i)/120)*Math.tanh(1.33*v);
    }
    return buffer;
  }

  function bakeWood(ctx) {
    const rate=24000, buf=ctx.createBuffer(1,9300,rate), samples=buf.getChannelData(0);
    let seed=8129;
    for(const [offset,hz,vol] of [[0,154,.91],[.023,342,.67],[.069,551,.43],[.225,211,.31],[.303,319,.17]]) {
      const first=Math.round(rate*offset);
      let lp=0;
      for(let i=first;i<samples.length;i++){
        const t=(i-first)/rate;
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const n=seed/2147483648-1;
        lp+=.36*(n-lp);
        const ring=Math.sin(t*6.283*hz)+.36*Math.sin(t*6.283*hz*2.9);
        const fade=Math.min(1,(i-first)/9,(samples.length-i-1)/80);
        samples[i]+=vol*fade*((.45*ring+.55*lp)*Math.exp(-t*45)+.44*n*Math.exp(-t*112));
      }
    }
    return buf;
  }

  // Two air valves close in succession. Pitch and rasp fall as the
  // wheel locks, then the short body resonance is all that remains.
  function bakeAirBrake(ctx){
    const sr=22050,n=Math.round(sr*.67);
    const b=ctx.createBuffer(1,n,sr),out=b.getChannelData(0);
    let s=29,low=0,mid=0,p=0;
    for(let i=0;i<n;i++){
      const t=i/sr;
      s=(Math.imul(s,1664525)+1013904223)>>>0;
      const white=s/2147483648-1;
      low+=.032*(white-low);
      mid+=.52*(white-mid);
      const hiss=Math.exp(-t*8)+(t>.073 ? .42*Math.exp((.073-t)*13):0);
      p+=Math.PI*2*(419+653*Math.exp(-t*12)+43*low)/sr;
      const chirp=Math.sin(p+.71*Math.sin(1.066*p))*(1+.44*white);
      const clunk=t>.118?Math.sin((t-.118)*402)*Math.exp((.118-t)*21):0;
      const end=Math.min(1,i/76,(n-i)/733);
      out[i]=end*(.35*clunk+hiss*(.43*(white-mid)+.23*(mid-low)+.112*chirp)+low*.32);
    }
    return b;
  }

  // The posts sink in three beats. A hydraulic hiss runs between the
  // latch and the soft, lower clunk as the plate seats in its socket.
  function bakeGate(ctx,alarm){
    const sr=22050,n=Math.round(sr*(alarm?1.26:.69));
    const buffer=ctx.createBuffer(1,n,sr),out=buffer.getChannelData(0);
    let seed=91023,lo=0,mid=0,phase=0;
    for(let i=0;i<n;i++){
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1;
      lo+=.045*(white-lo);mid+=.33*(white-mid);
      const fade=Math.min(1,i/196,(n-i)/1967);
      if(alarm){
        // A short, damaged police yelp followed by radio static.
        const k=(t*2.35)%1;
        phase+=Math.PI*2*(432+364*Math.sin(Math.PI*k)**2+11*lo)/sr;
        const amp=t<.83 ? .55-.23*k:.12*Math.exp(-21*(t-.83));
        out[i]=fade*(amp*(Math.sin(phase)+.24*Math.sin(2*phase))+
          (mid-lo)*(.14+.53*Math.exp(-31*Math.abs(t-.82))));
      }else{
        const hit=Math.exp(-66*t)+(t>.305?Math.exp(-34*(t-.305)):0);
        const bleed=Math.min(1,11*t)*Math.exp(-4.8*t);
        phase+=Math.PI*2*(114-67*t+140*hit)/sr;
        out[i]=fade*(hit*(.29*Math.sin(phase)+1.55*lo+.39*(mid-lo))+
          bleed*((white-mid)*.38+.26*Math.sin(phase*2.51)));
      }
    }
    return buffer;
  }

  // The truck downshifts, the cylinders pick up speed, then the driver
  // lets off the throttle. Generate only a one-shot so retry has no loop
  // to release and the effect also runs in a silent offline context.
  function bakeTruck(ctx) {
    const sr=22050, buf=ctx.createBuffer(1,Math.floor(sr*1.67),sr), out=buf.getChannelData(0);
    let crank=0, seed=9137, low=0, exhaust=0;
    for (let i=0;i<out.length;i++) {
      const t=i/sr;
      const rpm=1030+2260*(1-Math.exp(-t*3.1))-(t>.72 ? 745*(1-Math.exp((.72-t)*40)) : 0);
      crank+=rpm/60/sr*Math.PI*2;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=seed/2147483648-1;
      low+=.032*(n-low);
      exhaust+=.2*(n-exhaust);
      const pulse=Math.sin(3*crank+.34*Math.sin(crank));
      const clack=(n-exhaust)*Math.exp(-t*33);
      const rev=.26*pulse+.19*Math.sin(1.5*crank)+.11*Math.sin(6*crank+.7*pulse);
      const noise=low+.26*(exhaust-low)*(.8+.55*pulse);
      const rise=Math.min(1,t*18), release=Math.min(1,Math.max(0,(1.67-t)*1.95));
      const cut=1-.61*Math.exp(-Math.abs(t-.72)*33);
      out[i]=Math.min(1,i/18)*(.68*clack+(rev+noise)*rise*release*cut);
    }
    return buf;
  }

  // Short, filtered first reflections on the weapons bus only. The direct
  // attack stays centred. There is no feedback loop, even during long bursts.
  function gunRoom(audio) {
    const e=global.GameEngine,ctx=audio.ctx;
    if (!e?.active || e.shore || !ctx?.createDelay || !ctx.createBiquadFilter) return null;
    const hall=e.biomeKey==='subway' || e.biomeKey==='reactor' || e.biomeKey==='factory';
    const close=global.GameData?.BIOMES?.[e.biomeKey]?.indoor || e.biomeKey==='highway';
    const key=hall?'hall':close?'room':'open';
    if (audio._room?.key===key && audio._room.input.context===ctx) return audio._room.input;
    audio._room?.stop();
    const input=ctx.createBiquadFilter();
    input.type='lowpass';input.frequency.value=hall ? 2100 : close ? 2700 : 1550;
    input.Q.value=.5;
    const output=ctx.createGain();
    output.gain.value=hall ? .19 : close ? .135 : .083;
    output.connect(audio.gunGain);
    const reflections=hall ? [[.037,.73,-.52],[.081,.49,.59]] :
      close ? [[.023,.66,.42],[.048,.47,-.47]] : [[.092,.7,-.31]];
    for (const [seconds,level,side] of reflections) {
      const tap=ctx.createDelay(.15);tap.delayTime.value=seconds;
      const gain=ctx.createGain();gain.gain.value=level;
      input.connect(tap);tap.connect(gain);
      if (ctx.createStereoPanner) {
        const pan=ctx.createStereoPanner();pan.pan.value=side;
        gain.connect(pan);pan.connect(output);
      } else gain.connect(output);
    }
    audio._room={key,input,stop(){input.disconnect();output.disconnect();audio._room=null;}};
    return input;
  }

  function bindLocations(audio,bus) {
    let scene=null, loop=null, cachedProfile=null, ambience=null;
    const voices=new Set();
    function watch(src,gain,dest) {
      const v={src,gain,level:dest===audio.gunGain?'weapons':'effects'};
      voices.add(v);
      src.addEventListener('ended',()=>voices.delete(v),{once:true});
    }
    function stop(v) {
      voices.delete(v);
      const t=audio.ctx.currentTime;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(0,t,.004);
      v.src.stop(audio.externalPaused || global.document?.hidden ? t : t+.02);
      if (v.src===loop) loop=null;
    }
    function sync() {
      const e=global.GameEngine;
      const profile=(e?.mode==='campaign'||e?.mode==='endless') && soundscapes[e.biomeKey];
      const playing=audio.musicMode==='combat'||audio.musicMode==='boss';
      const next=e?.active && !e.paused && !e.ended && playing &&
        audio.ctx?.state==='running' && audio._canPlay() ? (e.shore || profile || null) : null;
      if (scene!==next) {
        voices.forEach(stop);
        scene=next;
      }
      if (!scene) return;
      for (const v of voices) if (!audio.getLevel(v.level)) stop(v);
      if (loop || !audio.getLevel('effects')) return;
      const ctx=audio.ctx, g=ctx.createGain();
      if (e.shore) {
        if (!audio.buffers.pier_water) bakePier(audio);
      } else if (profile!==cachedProfile) {
        ambience=bakeAmbience(ctx,profile);
        cachedProfile=profile;
      }
      loop=ctx.createBufferSource();
      loop.buffer=e.shore ? audio.buffers.pier_water : ambience;
      loop.loop=true;
      g.gain.value=0;
      g.gain.setTargetAtTime(e.shore ? .089 : .073,ctx.currentTime,.12);
      loop.connect(g);
      g.connect(audio.sfxGain);
      loop.onended=()=>g.disconnect();
      watch(loop,g);
      loop.start();
    }
    bus.on('music:mode',sync);
    bus.on('mission:ended',()=>{
      voices.forEach(stop);
      audio._room?.stop();
    });
    bus.on('blade:parry',b=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      const pan=panFor(b);
      audio._playBuf('armor_hit',.53,1.19,null,0,pan,true);
      audio._playBuf('gun_perfect',.31,1.32,null,audio.ctx.currentTime+.025,pan);
    });
    bus.on('blade:contact',b=>{
      if(!audio._canPlay() || !audio.getLevel('effects') || b.parry ||
          !audio._throttle('edge_contact',b.saw?190:106))return;
      const pan=panFor(b);
      audio._playBuf(b.metal?'armor_hit':'body_land',b.saw?.19:b.finish?.42:.31,
        b.saw?1.22:b.finish?.61:.82,null,0,pan);
      if(!b.saw && b.finish)audio._playBuf('dash_air',.26,1.38,null,audio.ctx.currentTime+.014,pan);
    });
    bus.on('launcher:breach',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects')||!audio._throttle('core_break',80))return;
      const pan=panFor(b);
      audio._playBuf('armor_break',.42,1.15,null,0,pan,true);
      audio._playBuf('body_land',.49,.62,null,audio.ctx.currentTime+.017,pan,true);
    });
    bus.on('gear:contact',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects')||!audio._throttle('gear_contact',65))return;
      const pan=panFor(b),hat=b.kind==='pot';
      audio._playBuf(hat?'pot_clang':'armor_hit',hat?.36:.43,hat?1.24:.8,null,0,pan,true);
      audio._playBuf('body_land',b.second?.17:.31,hat?1.13:.84,null,audio.ctx.currentTime+.019,pan);
    });
    bus.on('combat:domino',z=>{
      if(audio._canPlay() && audio.getLevel('effects') && audio._throttle('body_hit',165))
        audio._playBuf('body_land',.23,.83,null,0,panFor(z));
    });
    bus.on('journey:windup',p=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('dash_air',.28,1.63,null,0,panFor(p));
    });
    bus.on('pier:latch',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const side=panFor(b),t=audio.ctx.currentTime;
      audio._playBuf('armor_hit',.53,.81,null,t,side,true);
      audio._playBuf('case_mag',.27,.64,null,t+.056,side);
      audio._playBuf('case_mag',.18,.78,null,t+.23,side);
      audio._playBuf('case_mag',.16,.93,null,t+.357,side);
    });
    bus.on('pier:splash',s=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      if(!audio.buffers.pier_splash)bakePier(audio);
      audio._playBuf('pier_splash',.86,s.dir>0?1.12:.9,null,0,panFor(s),true);
    });
    bus.on('rubble:split',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const side=panFor(b);
      audio._playBuf('armor_break',.55,.76,null,0,side,true);
      audio._playBuf('armor_hit',.3,1.3,null,audio.ctx.currentTime+.048,side);
    });
    bus.on('rubble:land',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('body_land',.66,.68,null,0,panFor(b),true);
    });
    bus.on('hurdle:up',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('dash_air',.31,1.31,null,0,panFor(b));
    });
    bus.on('hurdle:plant',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('case_mag',.27,.77,null,0,panFor(b));
    });
    bus.on('hurdle:hit',h=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const side=panFor(h);
      audio._playBuf('hit_flesh_2',.63-.1*h.rank,.71+.08*h.rank,null,0,side,true);
      if(!h.rank)audio._playBuf('body_land',.58,.81,null,audio.ctx.currentTime+.019,side,true);
    });
    bus.on('hurdle:tip',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('armor_break',.66,.78,null,0,panFor(b),true);
      audio._playBuf('case_mag',.36,.71,null,audio.ctx.currentTime+.078,panFor(b));
    });
    bus.on('hurdle:drop',b=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('armor_hit',.64,.52,null,0,panFor(b),true);
      audio._playBuf('case_mag',.33,.79,null,audio.ctx.currentTime+.127,panFor(b));
    });
    bus.on('hurdle:land',p=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('body_land',.43,1.23,null,0,panFor(p));
    });
    bus.on('journey:shoulder',h=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const side=panFor(h);
      audio._playBuf('body_land',.71,.75,null,0,side,true);
      audio._playBuf('hit_flesh_1',.58,.84,null,audio.ctx.currentTime+.019,side,true);
      audio._playBuf('case_mag',.27,.68,null,audio.ctx.currentTime+.075,side);
    });
    bus.on('journey:kick',h=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const side=panFor(h);
      audio._playBuf(h.solid?'armor_hit':'hit_flesh_2',.62,h.solid?.81:.9,null,0,side,true);
      audio._playBuf('body_land',.59,.66,null,audio.ctx.currentTime+.012,side,true);
    });
    bus.on('dash:counter',z=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      const side=panFor(z);
      audio._playBuf(z.armor>0?'armor_break':'body_land',.49,.89,null,0,side,true);
      audio._playBuf('gun_perfect',.22,.84,null,audio.ctx.currentTime+.036,side);
    });
    bus.on('dash:crash',z=>{
      if(audio._canPlay() && audio.getLevel('effects'))
        audio._playBuf('body_land',.41,.7,null,0,panFor(z),true);
    });
    bus.on('train:boarding',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      const side=pos.side*.53;
      audio._playBuf('dash_air',.53,.39,null,0,side);
      audio._playBuf('case_mag',.27,.62,null,audio.ctx.currentTime+.71,side*.5);
    });
    bus.on('train:step',pos=>{
      if(!audio._canPlay() || !audio._throttle('trainstep',126))return;
      audio._playBuf('case_mag',.22,.65,null,0,panFor(pos));
    });
    bus.on('train:collision',pos=>{
      if(!audio._canPlay() || !audio._throttle('traincrash',169))return;
      audio._playBuf('body_land',.56,.87,null,0,panFor(pos),true);
      audio._playBuf('armor_break',.22,.92,null,audio.ctx.currentTime+.047,panFor(pos));
    });
    bus.on('train:coil',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.duelCore)audio.buffers.duelCore=bakeTell(audio.ctx,true);
      audio._playBuf('duelCore',.31,.45,null,0,panFor(pos));
    });
    bus.on('train:arc',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.62,pos.parried?1.13:.76,null,0,panFor(pos),true);
      audio._playBuf('gun_tesla',.34,.83,null,audio.ctx.currentTime+.035,panFor(pos));
    });
    bus.on('defense:warning',pos=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('case_mag',.27,1.35,null,0,panFor(pos));
    });
    bus.on('defense:transfer',pos=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      const pan=panFor({x:pos.to});
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.36,1.35,null,0,panFor(pos),true);
      audio._playBuf('case_mag',.39,.68,null,audio.ctx.currentTime+.09,pan);
    });
    bus.on('defense:stamp',car=>{
      if(car.early||!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('body_land',.29,.91,null,0,panFor(car));
      audio._playBuf('case_mag',.22,.81,null,0,panFor(car));
    });
    bus.on('defense:knock',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('case_mag',.27,.64,null,0,panFor(pos));
      audio._playBuf('case_mag',.24,.57,null,audio.ctx.currentTime+.17,panFor(pos));
    });
    bus.on('defense:open',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('zombie_snarl_0',.41,.84,null,0,panFor(pos));
    });
    bus.on('defense:short',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.duelCore)audio.buffers.duelCore=bakeTell(audio.ctx,true);
      audio._playBuf('duelCore',pos.late?.23:.32,pos.late?1.27:.82,null,0,panFor(pos));
    });
    bus.on('defense:trip',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('armor_break',.42,.86,null,0,panFor(pos));
      audio._playBuf('gun_tesla',.33,.51,null,0,panFor(pos));
    });
    bus.on('defense:ground',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.46,pos.kind==='steam'?.66:1.16,null,0,panFor(pos),true);
      audio._playBuf(pos.kind==='rotor'?'body_land':'case_mag',.41,.84,null,0,panFor(pos));
    });
    bus.on('defense:slam',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('body_land',.37,.68,null,0,panFor(pos));
      audio._playBuf('case_mag',.42,.55,null,0,panFor(pos));
    });
    bus.on('shield:absorb',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects') || !audio._throttle('absorb',160))return;
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.33,.68,null,0,panFor(pos));
      audio._playBuf('case_mag',.27,1.3,null,0,panFor(pos));
    });
    bus.on('survival:cleared',()=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.squelch)audio.buffers.squelch=bakeSquelch(audio.ctx);
      audio._playBuf('squelch',.28,1,null,audio.ctx.currentTime+.31,0);
    });
    bus.on('survival:start',cue=>{
      if(!audio._canPlay() || !audio.getLevel('effects') || cue.kind==='boss' || cue.wave===1)return;
      audio._playBuf('zombie_snarl_0',.26,cue.kind==='dark' ? .63 : .9,null,0,cue.side*.71);
    });
    bus.on('blitz:charge',cue=>{
      if(!audio._canPlay() || !audio.getLevel('effects') || !audio._throttle('column',1180))return;
      for(let i=0;i<3;i++)
        audio._playBuf('step_wet_'+(i%2),.23+i*.055,1.14-i*.13,null,audio.ctx.currentTime+i*.14,cue.side*.66);
    });
    bus.on('supply:incoming',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('case_mag',.27,1.34,null,0,panFor(pos));
      audio._playBuf('case_mag',.22,.93,null,audio.ctx.currentTime+.145,panFor(pos));
    });
    bus.on('road:breach',h=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.railSnap)audio.buffers.railSnap=bakeWood(audio.ctx);
      audio._playBuf('railSnap',.51,h.material==='cell' ? .74 : 1,null,0,panFor(h));
    });
    bus.on('convoy:throttle',v=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.truck)audio.buffers.truck=bakeTruck(audio.ctx);
      audio._playBuf('truck',.36,1,null,0,panFor(v));
    });
    bus.on('convoy:impact',z=>{
      if(!audio._canPlay() || !audio.getLevel('effects') || !audio._throttle('ram',104))return;
      audio._playBuf('body_land',.55,.72,null,0,panFor(z));
      audio._playBuf('case_mag',.27,.64,null,audio.ctx.currentTime+.036,panFor(z));
    });
    bus.on('blitz:chain',v=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      audio._playBuf('body_land',.58,.84+v.depth*.12,null,0,panFor(v));
      if (v.depth>1 && !audio.buffers.railSnap)audio.buffers.railSnap=bakeWood(audio.ctx);
      if (v.depth>1) audio._playBuf('railSnap',.26,.9+v.depth*.11,null,0,panFor(v));
    });
    const cueSfx=(event,fn)=>bus.on(event,cue=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      const pan=panFor(cue),at=audio.ctx.currentTime;
      fn(cue,(id,vol,rate,delay=0,priority=false)=>audio._playBuf(id,vol,rate,null,at+delay,pan,priority));
    });
    // The arch and road switch are parts of the scene. The warnings
    // follow their position, even while the player is moving backwards.
    cueSfx('climber:start',(_,play)=>{
      play('armor_hit',.28,1.48);
      play('case_mag',.27,1.11,.14);
      play('zombie_snarl_0',.29,1.23,.29);
    });
    cueSfx('climber:mark',(_,play)=>{
      play('pot_clang',.44,.76,0,true);
      play('case_mag',.4,.84,.12);
    });
    cueSfx('climber:blind',(_,play)=>{
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      play('coil',.33,1.59,0,true);
      play('zombie_snarl_0',.36,1.36,.063);
    });
    cueSfx('climber:dive',(_,play)=>play('dash_air',.53,.81,.032,true));
    cueSfx('climber:land',(_,play)=>{
      play('body_land',.49,.79);
      play('armor_hit',.23,.72,.034);
    });
    cueSfx('climber:kick',(_,play)=>{
      play('body_land',.65,.73,0,true);
      play('hit_flesh_1',.67,.87,.018,true);
      play('case_mag',.29,1.26,.092);
    });
    cueSfx('journey:lamp',(_,play)=>{
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      play('gun_lock',.24,.78);play('coil',.25,1.14,.067);
    });
    cueSfx('journey:shove',(_,play)=>{
      play('pot_clang',.35,.76);play('gun_lock',.32,.68,.054);
    });
    cueSfx('journey:jam',(_,play)=>play('armor_break',.29,.89));
    cueSfx('journey:relay',(_,play)=>{
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      play('gun_lock',.32,1.18);play('coil',.28,1.42,.053);
    });
    cueSfx('journey:trip',(c,play)=>{
      play('armor_hit',.3,.52);
      play('zombie_snarl_0',.32,.81,.13);
    });
    cueSfx('journey:crash',(_,play)=>{
      play('armor_break',.52,.68,0,true);
      play('body_land',.49,.57,.066,true);
      play('pot_clang',.25,.83,.15);
    });
    cueSfx('journey:thud',(_,play)=>play('body_land',.31,.84));
    cueSfx('journey:crack',(_,play)=>{
      if(!audio.buffers.glass)audio.buffers.glass=bakeGlass(audio.ctx);
      play('glass',.35,.96);
      play('armor_hit',.3,.81,.047);
    });
    cueSfx('journey:power',({grid,gear},play)=>{
      if(gear==='drum'){
        play('gun_lock',.41,.63,0,true);
        for(let i=0;i<5;i++){
          play(i%2?'case_mag':'armor_hit',.24+i*.024,.52+i*.085,.13+.25*i-.017*i*i);
        }
        return;
      }
      if(gear==='cold'){
        if(!audio.buffers.glass)audio.buffers.glass=bakeGlass(audio.ctx);
        play('gun_lock',.35,.69,0,true);
        play('sp_vent',.53,.81,.093,true);
        play('glass',.31,.68,.32);
        return;
      }
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      play('gun_lock',.38,.75,0,true);
      play('coil',grid?.34:.53,grid?.83:1.04,.018,true);
      if(!grid)play('armor_break',.22,.81,.177);
    });
    cueSfx('journey:rumble',(a,play)=>{
      play('armor_hit',.36,.54);
      play('pot_clang',.19,.67,.126);
      if(a.kind==='hook')play('case_mag',.27,.62,.27);
    });
    cueSfx('journey:release',(a,play)=>{
      if(a.kind==='tube'){
        if(!audio.buffers.glass)audio.buffers.glass=bakeGlass(audio.ctx);
        play('glass',.54,.71,.28,true);
      }else if(a.kind==='hive')play('zombie_snarl_0',.47,.56);
      else play('armor_break',.42,.78,.26,true);
    });
    cueSfx('journey:land',(_,play)=>play('armor_hit',.48,.53,0,true));
    const throttle=(rate,vol,play)=>{
      if(!audio.buffers.truck)audio.buffers.truck=bakeTruck(audio.ctx);
      play('truck',vol,rate);
    };
    cueSfx('raid:engine',(_,play)=>throttle(1.33,.24,play));
    cueSfx('raid:drive',(r,play)=>throttle(Math.max(.68,1.66/r.span),.42,play));
    cueSfx('raid:brake',(_,play)=>{
      if(!audio.buffers.airBrake)audio.buffers.airBrake=bakeAirBrake(audio.ctx);
      play('airBrake',.66,1);
      play('case_mag',.27,.55,.124);
    });
    cueSfx('raid:hatch',(_,play)=>{
      if(!audio.buffers.gate)audio.buffers.gate=bakeGate(audio.ctx,false);
      play('gate',.42,1.68);
    });
    cueSfx('raid:drop',(r,play)=>{
      play('body_land',.37,.81,.39);
      if(r.ride)play('dash_air',.57,1.39,.13);
    });
    cueSfx('raid:latch',(_,play)=>play('gun_lock',.32,1.16,.22));
    cueSfx('raid:grab',(_,play)=>{
      play('case_mag',.34,.66);
      play('armor_hit',.43,.57,.122);
    });
    cueSfx('raid:leave',(_,play)=>play('body_land',.32,1.07,.23));
    cueSfx('raid:boot',(_,play)=>{
      play('armor_break',.66,.68,0,true);
      play('hit_flesh_2',.55,.8,.026,true);
      play('case_mag',.41,.63,.156);
    });
    cueSfx('raid:stop',(_,play)=>{
      if(!audio.buffers.airBrake)audio.buffers.airBrake=bakeAirBrake(audio.ctx);
      play('airBrake',.39,.61);
    });
    cueSfx('van:start',(_,play)=>{
      if(!audio.buffers.patrol)audio.buffers.patrol=bakeGate(audio.ctx,true);
      play('patrol',.27,.72);
      play('dash_air',.53,.39,.39);
    });
    cueSfx('van:break',(_,play)=>{
      play('armor_break',.52,.62,0,true);
      play('gun_lock',.37,.68,.092);
    });
    cueSfx('van:open',(_,play)=>{
      play('case_mag',.44,.55);
      play('zombie_snarl_0',.32,.93,.12);
    });
    cueSfx('van:bounce',(_,play)=>play('body_land',.37,.74));
    cueSfx('van:kick',(r,play)=>play('dash_air',r.power===2?.61:.3,.83));
    cueSfx('van:slam',(_,play)=>{
      play('body_land',.5,.51,0,true);
      play('armor_hit',.4,.74,.03);
    });
    cueSfx('wire:start',(_,play)=>{
      play('pot_clang',.3,.77);
      play('zombie_snarl_0',.32,1.08,.12);
    });
    cueSfx('wire:mark',(_,play)=>play('gun_lock',.37,1.47));
    cueSfx('wire:drop',(_,play)=>play('dash_air',.42,.84));
    cueSfx('wire:cut',(_,play)=>play('armor_break',.42,1.16,0,true));
    cueSfx('wire:land',(d,play)=>{
      play('body_land',d.hit?.61:.44,.72,0,true);
      play('pot_clang',.27,.63,.079);
    });
    cueSfx('wire:arc',(d,play)=>play('gun_rail',d.n?.38:.23,1.46,0,true));
    cueSfx('crew:return',(_,play)=>{
      play('dash_air',.21,.69);
      play('gun_lock',.21,1.25,.25);
    });
    cueSfx('crew:cover',(a,play)=>{
      play('gun_sniper',.37,a.wire?1.13:.97,0,true);
      play('armor_hit',a.link?.32:.21,1.48,.046);
      if(a.hits>1)play('armor_break',.22,.91,.085);
    });
    cueSfx('crew:land',(_,play)=>play('body_land',.3,1.27));
    cueSfx('crew:catch',(a,play)=>{
      play('pick_health',.43,1.11);
      if(a.quick)play('dash_air',.33,.68,.054);
    });
    cueSfx('crew:signal',(_,play)=>{
      play('radio_in',.38,1.05);
      play('case_mag',.19,1.64,.24);
    });
    cueSfx('crew:follow',(_,play)=>play('gun_lock',.21,1.16));
    cueSfx('crew:lift',(_,play)=>{
      play('gate',.52,1.22,0,true);
      play('armor_hit',.32,.68,.22);
      play('coil',.21,.58,.34);
    });
    cueSfx('crew:shot',(_,play)=>{
      play('gun_sniper',.37,.96,0,true);
      play('case_1',.19,.9,.13);
    });
    cueSfx('crew:throw',(_,play)=>play('dash_air',.26,.84));
    cueSfx('crew:heal',(_,play)=>play('pick_health',.43,1.03));
    cueSfx('rescue:collar',(_,play)=>{
      play('case_mag',.19,1.42);
      play('case_mag',.14,1.67,.097);
    });
    cueSfx('rescue:gate',(_,play)=>{
      play('gun_lock',.37,.81);
      play('pot_clang',.27,.64,.14);
      play('case_mag',.22,.96,.33);
    });
    cueSfx('rescue:delivery',({repair},play)=>{
      play(repair?'armor_hit':'pick_health',.41,repair?1.13:1);
    });
    cueSfx('ferry:cover',(_,play)=>{
      play('gun_m4a1',.33,.81);
      play('gun_m4a1',.27,.87,.067);
    });
    cueSfx('ferry:lit',(_,play)=>play('gun_lock',.3,1.22));
    cueSfx('ferry:answer',(_,play)=>{
      play('radio_in',.38,1.06);
      for(const dt of [.16,.42,.68])play('patrol',.19,.58,dt);
    });
    cueSfx('roof:catch',(_,play)=>{
      play('case_mag',.39,.69);
      play('gun_lock',.24,.71,.084);
    });
    cueSfx('roof:open',(g,play)=>{
      play('armor_break',.42,.74,0,true);
      if(g.type==='air')play('dash_air',.68,.54,.028);
      if(g.type==='arc')play('gun_rail',.39,1.18,.023);
      if(g.type==='gun')play('case_mag',.39,.84,.12);
    });
    cueSfx('roof:fire',(_,play)=>play('gun_m4a1',.33,.79));
    cueSfx('journey:latch',(_,play)=>{
      play('case_mag',.19,.67);
      play('armor_hit',.18,.59,.274);
    });
    cueSfx('journey:pin',(_,play)=>play('gun_lock',.18,1.37,.11));
    cueSfx('journey:site',(_,play)=>{
      play('gun_lock',.21,1.36);
      play('case_mag',.17,1.41,.1);
    });
    cueSfx('trophy:drop',(_,play)=>play('case_mag',.22,1.21,.29));
    cueSfx('trophy:pick',({kind,level},play)=>{
      play('gun_lock',.33,kind==='plate'?.78:1.03);
      play(kind==='plate'?'armor_hit':'case_mag',.25,1.07+.09*level,.083);
    });
    cueSfx('trophy:hit',({kind},play)=>{
      if(kind==='frost')play('sp_vent',.25,1.47,.039);
      else if(kind==='arc')play('gun_tesla',.26,1.31,.035);
      else play('armor_break',.23,.79,.033);
    });
    cueSfx('trophy:block',(_,play)=>play('armor_hit',.46,.92));
    cueSfx('trophy:perk',({kind},play)=>{
      if(kind==='plate')play('case_mag',.27,1.31,.102);
      else if(kind==='frost')play('sp_vent',.29,1.52);
      else if(kind==='blast')play('armor_break',.32,.82);
    });
    cueSfx('trophy:boost',(_,play)=>{
      play('case_mag',.31,.71,.23);play('gun_lock',.39,1.2,.48);
    });
    cueSfx('journey:kit',({equipped},play)=>{
      play('case_mag',.39,.89);
      if(equipped)play('gun_lock',.32,1.15,.106);
    });
    cueSfx('journey:supplies',(_,play)=>{
      play('case_mag',.27,.85);play('gun_lock',.19,1.26,.083);
    });
    cueSfx('journey:clear',(_,play)=>{
      play('gun_lock',.24,.54,.041);play('pot_clang',.125,.86,.27);
    });
    const bossSfx=(event,fn)=>cueSfx('boss:'+event,fn);
    bossSfx('step',(foot,play)=>{
      if(!audio.buffers.tread)audio.buffers.tread=bakeTread(audio.ctx);
      play('tread',foot.rush?.41:.47,(foot.rush?1.19:1)+foot.side*.045);
    });
    bossSfx('ground',(_,play)=>{
      play('gun_tesla',.34,1.39);
      play('armor_hit',.22,.67,.071);
    });
    cueSfx('convoy:brake',(a,play)=>{
      play('gate',.34,a.kind==='push'?.75:1.26);
      play('armor_hit',.27,.69,.14);
    });
    cueSfx('convoy:seize',(_,play)=>{
      play('armor_hit',.49,.62,0,true);
      play('pot_clang',.3,.74,.056);
    });
    cueSfx('convoy:hook',(_,play)=>play('gun_lock',.35,1.14));
    cueSfx('convoy:reel',(_,play)=>{
      play('coil',.35,1.28);
      play('gun_lock',.37,.66,.033);
    });
    cueSfx('convoy:roll',(_,play)=>play('body_land',.49,.89,0,true));
    cueSfx('convoy:pull',(_,play)=>play('pot_clang',.44,.63));
    cueSfx('convoy:catch',(_,play)=>play('gate',.32,1.36));
    cueSfx('convoy:load',(a,play)=>{
      play('armor_hit',.38,.67);
      if(a.kind==='medic')play('pick_health',.38,.94,.13);
      if(a.kind==='cell')play('coil',.33,.75,.07);
    });
    cueSfx('convoy:push',(_,play)=>play('body_land',.34,.93));
    cueSfx('convoy:snap',(_,play)=>{
      play('armor_break',.49,.78,0,true);
      play('pot_clang',.28,1.37,.11);
    });
    cueSfx('convoy:chase',(_,play)=>play('zombie_snarl_0',.29,1.08));
    cueSfx('convoy:grip',(_,play)=>{
      play('body_land',.36,.71);
      play('case_mag',.27,.68,.052);
    });
    cueSfx('convoy:tear',(_,play)=>{
      play('case_mag',.38,.47);
      play('body_land',.33,.75,.034);
    });
    cueSfx('convoy:clear',(_,play)=>play('dash_air',.35,.86));
    cueSfx('hive:rise',(_,play)=>play('zombie_snarl_0',.32,.68));
    cueSfx('hive:cut',(_,play)=>{
      if(!audio.buffers.railSnap)audio.buffers.railSnap=bakeWood(audio.ctx);
      play('railSnap',.33,.68);
      play('case_mag',.13,1.3,.069);
    });
    cueSfx('hive:warn',(_,play)=>{
      if(!audio.buffers.duelCore)audio.buffers.duelCore=bakeTell(audio.ctx,true);
      play('duelCore',.31,.72);
    });
    cueSfx('hive:pulse',(_,play)=>play('dash_air',.53,.61));
    cueSfx('hive:turn',(_,play)=>play('gun_tesla',.34,1.22));
    cueSfx('hive:vent',(_,play)=>play('dash_air',.52,.46));
    cueSfx('post:enter',(cue,play)=>{
      if(cue.kind==='patrol'){
        if(!audio.buffers.patrol)audio.buffers.patrol=bakeGate(audio.ctx,true);
        play('patrol',.27,.93);
      }else if(cue.kind==='riot'||cue.kind==='cargo'){
        if(!audio.buffers.gate)audio.buffers.gate=bakeGate(audio.ctx,false);
        play('gate',.4,.61);
      }
    });
    cueSfx('alarm:flash',(_,play)=>{
      if(!audio.buffers.patrol)audio.buffers.patrol=bakeGate(audio.ctx,true);
      if(audio._throttle('alarm',580))play('patrol',.19,1.05);
    });
    cueSfx('alarm:crush',(_,play)=>play('armor_hit',.43,.68));
    cueSfx('alarm:burst',(a,play)=>{
      if(a.finishMode==='dash')play('armor_break',.42,.78,.031);
      play('case_mag',.27,.46,.177);
      play('armor_hit',.21,.84,.35);
    });
    cueSfx('post:siren',(_,play)=>{
      if(!audio.buffers.patrol)audio.buffers.patrol=bakeGate(audio.ctx,true);
      play('patrol',.34,1.1,0,true);
      play('patrol',.23,.86,.54);
    });
    cueSfx('post:driver',(_,play)=>{
      play('case_mag',.45,.57);
      play('zombie_snarl_0',.32,1.03,.095);
    });
    cueSfx('post:wave',(cue,play)=>{
      if(cue.kind==='cargo')play('zombie_snarl_0',.32,1.31);
      else if(cue.kind==='riot'||cue.kind==='column')play('case_mag',.27,.54);
    });
    cueSfx('post:land',(_,play)=>{
      if(audio._throttle('post_step',186))play('body_land',.21,1.16);
    });
    cueSfx('post:warn',(cue,play)=>{
      const laser=cue.kind==='laser',name=laser?'duelCore':'duelLever';
      if(!audio.buffers[name])audio.buffers[name]=bakeTell(audio.ctx,laser);
      play(name,.36,.53,0,true);
    });
    cueSfx('post:beam',(cue,play)=>{
      play('gun_tesla',.34,.76);
      if(cue.echo===cue.beamAt)play('gun_rail',.32,1.12,.042,true);
    });
    cueSfx('post:drop',(_,play)=>{
      play('body_land',.62,.54,0,true);
      play('armor_break',.42,.51,.041);
    });
    cueSfx('post:clear',(_,play)=>{
      if(!audio.buffers.gate)audio.buffers.gate=bakeGate(audio.ctx,false);
      play('gate',.61,1,0,true);
      play('case_mag',.26,.71,.24);
    });
    bossSfx('tell',(cue,play)=>{
      const charged=['beam','reactor','wall','volt','wave'].includes(cue.move);
      const key=charged ? 'duelCore':'duelLever';
      if(!audio.buffers[key])audio.buffers[key]=bakeTell(audio.ctx,charged);
      play(key,.48,cue.repeat?1.39:cue.move==='beam'?.61:.91,0,true);
    });
    bossSfx('sweep',(s,play)=>{
      if(audio._throttle('mobFall',211))play('body_land',s.down?.49:.32,.66);
    });
    bossSfx('release',(cue,play)=>{
      if (['rift','freight','mortar'].includes(cue.move))play('body_land',.49,.62);
      else if (['blade','cleaver','hook','slash','cross','axe','whirl'].includes(cue.move))play('blade',.49,.72);
      else if (['volt','wall','wave','beam','reactor'].includes(cue.move)) {
        if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
        play('coil',.49,.54);
      } else play('dash_air',.53,.61);
    });
    bossSfx('reflect',(_,play)=>{
      play('case_mag',.46,1.37,0,true);
      play('saber_swing',.47,1.51,.026);
    });
    bossSfx('collapse',(cue,play)=>{
      if (cue.id==='overlord') {
        if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
        play('coil',.53,.61,.094,true);
        play('coil',.34,.49,.42);
      }
      play('zombie_snarl_0',.46,.52,.044,true);
      play('armor_break',.39,.57,.17);
      play('case_mag',.27,.68,.38);
    });
    bossSfx('phase',(_,play)=>play('zombie_snarl_0',.57,.58,0,true));
    bossSfx('break',(_,play)=>{
      play('armor_break',.63,.69,0,true);
      play('body_land',.47,.66,.085);
      play('case_mag',.23,.87,.23);
    });
    cueSfx('hunt:deploy',(z,play)=>{
      if(z.type==='plague_doc')play('sp_pressure',.39,1.25);
      else if(z.type==='executioner')play('chainsaw',.44,.68);
      else play('gun_lock',.46,.82);
    });
    cueSfx('hunt:arm',(d,play)=>{
      if(d.kind==='anchor'){
        play('pot_clang',.39,.67);
        play('gun_lock',.27,.87,.11);
      }else if(d.kind==='beacon'){
        play('radio_in',.34,1.24);
        play('case_mag',.33,.75);
      }else play('cryo_crump',.32,1.29);
    });
    cueSfx('hunt:pull',(_,play)=>{
      if(!audio.buffers.winch)audio.buffers.winch=bakeWinch(audio.ctx);
      play('winch',.47,1,0,true);
    });
    cueSfx('hunt:stop',(d,play)=>play(d.jam?'armor_break':'body_land',.37,d.jam?.68:.84));
    cueSfx('hunt:patient',(_,play)=>play('zombie_snarl_0',.38,1.24));
    cueSfx('hunt:counter',(d,play)=>{
      if(d.kind==='serum'){
        if(!audio.buffers.glass)audio.buffers.glass=bakeGlass(audio.ctx);
        play('glass',.54,1.41);
        play('sp_splat',.42,1.19,.084);
      }else if(d.kind==='beacon'){
        if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
        play('coil',.36,1.18,0,true);
      }else play('pot_clang',.29,1.26,.11);
    });
    cueSfx('hunt:blast',(d,play)=>play('gun_grenade',.38,d.broken!=null?1.17:.83));
    bus.on('hunt:break',pos=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.33,.79,null,0,panFor(pos));
      if(pos.how!=='burnout')audio._playBuf('armor_break',.30,.9,null,audio.ctx.currentTime+.04,panFor(pos));
    });
    bus.on('blackout:flare',f=>{
      if(!audio._canPlay() || !audio.getLevel('effects'))return;
      if(!audio.buffers.flare)audio.buffers.flare=bakeFlare(audio.ctx);
      audio._playBuf('flare',.43,1,null,0,Math.sign(f.vx)*.34);
    });
    bus.on('blackout:land',f=>{
      if(audio._canPlay() && audio.getLevel('effects'))audio._playBuf('case_mag',.27,1.15,null,0,panFor(f));
    });
    bus.on('bio:snatch',z=>{
      if(!audio._canPlay()||!audio.getLevel('effects'))return;
      audio._playBuf('case_mag',.33,.79,null,0,panFor(z));
      audio._playBuf('gun_lock',.37,1.37,null,audio.ctx.currentTime+.045,panFor(z));
    });
    bus.on('bio:recover',pos=>{
      if(!audio._canPlay()||!audio.getLevel('effects')||pos.taken)return;
      audio._playBuf('case_mag',.35,.76,null,audio.ctx.currentTime+.23,panFor(pos));
    });
    cueSfx('lab:warn',(_,play)=>{
      play('gun_lock',.37,.64);
      play('cryo_crump',.25,1.42,.24);
    });
    cueSfx('lab:release',(v,play)=>{
      if(!audio.buffers.glass)audio.buffers.glass=bakeGlass(audio.ctx);
      play('glass',.68,.87+v.number*.052,0,true);
      play('zombie_snarl_0',.32,1.05-v.number*.067,.051);
    });
    cueSfx('bio:pulse',({kind},play)=>{
      if(kind==='coolant'){
        play('cryo_start',.38,1.08);play('cryo_crump',.22,.93,.1);
      }else if(kind==='strike')play('jet_pass',.29,1.28);
      else if(kind==='plasma')play('gun_plasma',.32,.81);
      else if(kind==='tungsten')play('gun_lock',.32,.79);
      else{
        if(!audio.buffers.coil)audio.buffers.coil=bakeCoil(audio.ctx);
        play('coil',.33,kind==='arc'?1.21:.81);
        if(kind==='tesla')play('gun_tesla',.27,.79,.07);
      }
    });
    cueSfx('bio:cover',(_,play)=>play('gun_rail',.26,1.46,0,true));
    const playGeneratorPulse=pos=>{
      if (!audio._canPlay() || !audio.getLevel('effects') || !audio._throttle('coil',250)) return;
      if (!audio.buffers.coil) audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.235,1,null,0,panFor(pos));
    };
    bus.on('generator:pulse',playGeneratorPulse);
    bus.on('defense:bolt',playGeneratorPulse);
    bus.on('pier:beat',({beat})=>{
      sync();
      if (!scene || !global.GameEngine?.shore || !audio.getLevel('effects')) return;
      const fx=(id,vol,rate,pan,delay=0)=>audio._playBuf(id,vol,rate,null,audio.ctx.currentTime+delay,pan);
      switch (beat) {
        case 'crossfire':
          fx('zombie_snarl_0',.56,1.08,-.74);
          fx('step_wet_1',.39,.86,-.57,.18);
          break;
        case 'firstSalvo':
          fx('case_mag',.44,.78,.13);
          fx('body_land',.15,.88,.13,.22);
          break;
        case 'signal':
        case 'second':
          fx('gun_lock',.42,.73,beat==='signal'?-.09:.09);
          fx('radio_in',.49,1.13,.09,.036);
          break;
        case 'reply':
          fx('gun_grenade',.105,1.3,-.48);
          fx('dash_air',.14,.86,-.38,.04);
          fx('pier_horn',.24,1,-.38);
          break;
      }
    });
    return {sync,watch};
  }

  const SFX_FILES = [
    'ui_tap', 'ui_close', 'ui_accept', 'ui_buy', 'ui_equip',
    'gun_dry', 'gun_swap', 'gun_lock', 'gun_perfect',
    'reload_pistol', 'reload_smg', 'reload_rifle', 'reload_shotgun', 'reload_break', 'reload_heavy', 'reload_bow', 'reload_cell',
    'gun_bow', 'gun_rocket', 'blade', 'saber_swing', 'gun_tesla', 'gun_plasma', 'gun_rail',
    'saw_loop', 'cryo_start', 'case_0', 'case_1', 'case_shell', 'case_mag',
    'step_dry_0', 'step_dry_1', 'step_wet_0', 'step_wet_1', 'dash_air', 'leap_land', 'hero_hit',
    'pick_coin', 'pick_gem', 'pick_health', 'pick_ammo', 'jet_pass', 'mech_land', 'radio_in',
    ...actionFiles, ...spitFiles, 'gun_grenade',
    'flame_start', 'flame_loop', 'cryo_loop', 'cryo_crump',
    'zombie_slice_0', 'zombie_slice_1', 'cocoon_burst',
    'zombie_groan_0', 'zombie_groan_1', 'zombie_groan_2', 'zombie_snarl_0', 'zombie_hound_bark', 'boss_roar',
    'explosion_0', 'explosion_1',
    'music_menu_grim', 'music_combat_grim', 'music_boss_grim',
    'music_menu', 'music_combat', 'music_boss'
  ];

  // One-shot sounds live on the weapons channel. The three held weapons
  // have one loop per source and do not stack samples at the combat tick rate.
  const shots = Object.freeze({
    pistol:['gun_pistol',.81], deagle:['gun_deagle',.86], uzi:['gun_uzi',.63],
    mp5:['gun_mp5',.66], m4laser:['gun_m4a1',.71], scar:['gun_scar',.76],
    m249:['gun_m249',.62], minigun:['gun_minigun',.52], shotgun:['gun_shotgun',.77],
    doublebarrel:['gun_doublebarrel',.83], spas12:['gun_spas12',.77], sniper:['gun_sniper',.85],
    grenadelauncher:['gun_grenade',.83], rpg:['gun_rocket',.84], crossbow:['gun_bow',.85],
    katana:['blade',.78], lightsaber:['saber_swing',.71],
    tesla:['gun_tesla',.77], plasma:['gun_plasma',.74], railgun:['gun_rail',.8],
    // The mech's two barrels fire every 72 ms. Fade its tail at 250 ms
    // so the next impact doesn't compete with seven overlapping reports.
    turret:['gun_uzi',.36,1.15], mech:['gun_scar',.62,.82,.25]
  });
  const heldWeapons = Object.freeze({
    flamer:['flame_loop','flame_start',.6], cryo:['cryo_loop','cryo_start',.58],
    chainsaw:['saw_loop',null,.61]
  });
  const reloadFamily = Object.freeze({
    pistol:'pistol', deagle:'pistol', uzi:'smg', mp5:'smg', crossbow:'bow',
    doublebarrel:'break', grenadelauncher:'break', shotgun:'shotgun', spas12:'shotgun',
    m249:'heavy', minigun:'heavy', rpg:'heavy', chainsaw:'heavy',
    tesla:'cell', plasma:'cell', railgun:'cell', cryo:'cell', flamer:'cell'
  });
  const defaultLevels = Object.freeze({ master:25, weapons:100, effects:100, music:100 });
  function percent(value, fallback) {
    return Number.isFinite(value) ? Math.min(100,Math.max(0,Math.round(value))) : fallback;
  }

  const AudioEngine = {
    levels: { ...defaultLevels },
    ctx: null,
    compressor: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    gunGain: null,
    buffers: {},
    rawMp3Bytes: {},
    muted: false,
    musicOff: false,
    externalPaused: false,
    musicMode: 'none',
    _menuMusicSrc: null,
    _schedTimer: null,
    _nextNoteTime: 0,
    _stepIndex: 0,
    _lastPlayed: {},
    _eventsBound: false,
    _akTake: 0,
    _hitSeq: 0,
    _killSeq: 0,
    _sliceSeq: 0,
    _expSeq: 0,
    _caseIndex: 0,
    _streams: {},
    _streamWatchTimer: null,
    _preloadStarted: false,
    _activeSfxCount: 0,

    init(initialMuted, initialMusicOff, savedLevels) {
      for (const key of Object.keys(defaultLevels)) {
        this.levels[key] = percent(savedLevels?.[key], defaultLevels[key]);
      }
      this.muted = !!initialMuted;
      this.musicOff = !!initialMusicOff;
      this._prefetchMp3Bytes();
    },

    _prefetchMp3Bytes() {
      if (this._preloadStarted) return;
      this._preloadStarted = true;
      // Load menu feedback first. Limit requests during mobile startup.
      const queue = SFX_FILES.slice();
      let cursor = 0;
      const pump = () => {
        if (cursor >= queue.length) return;
        const name = queue[cursor++];
        fetch('./assets/sfx/' + name + '.mp3?v=v81')
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((ab) => {
            if (ab) {
              if (this.ctx && !this.buffers[name]) {
                this._decodeOne(name, ab);
              } else {
                this.rawMp3Bytes[name] = ab;
              }
            }
          })
          .catch(function () {})
          .finally(() => {
            setTimeout(pump, 8);
          });
      };
      for (let w = 0; w < 5; w++) pump();
    },

    _decodeOne(name, ab) {
      if (!this.ctx || !ab || this.buffers[name]) return;
      try {
        this.ctx.decodeAudioData(ab, (decoded) => {
          this.buffers[name] = decoded;
          if (this._pendingUi?.name===name) this._flushUi();
          delete this.rawMp3Bytes[name]; // Free compressed MP3 ArrayBuffer once decoded!
          if (name.indexOf('music_') === 0 && this.musicMode !== 'none') {
            this._startMenuLoopIfReady();
          }
        }, () => {
          delete this.rawMp3Bytes[name];
        });
      } catch (_) {
        delete this.rawMp3Bytes[name];
      }
    },

    _decodeAllPending() {
      if (!this.ctx) return;
      const pending = Object.keys(this.rawMp3Bytes);
      for (let i = 0; i < pending.length; i++) {
        const name = pending[i];
        const ab = this.rawMp3Bytes[name];
        delete this.rawMp3Bytes[name];
        if (ab && !this.buffers[name]) this._decodeOne(name, ab);
      }
    },

    bindEvents(bus) {
      if (!bus || this._eventsBound) return;
      this._eventsBound = true;
      bus.on('weapon:fired', (e) => this.playShot(e.weaponId, e));
      bus.on('weapon:reloaded', (e) => this.playReload(e.weaponId,e.duration));
      bus.on('weapon:ready', (e) => this.finishReloadSound(e));
      bus.on('weapon:case', (e) => this.playCase(e));
      bus.on('weapon:dry', () => this.playDryFire());
      bus.on('weapon:switched', (e) => {
        if (e?.perfect) return;
        this._endReload();
        if (!this._canPlay() || !this._throttle('swap',90)) return;
        if (global.GameEngine?.shore && e?.weaponId==='doublebarrel' && this.buffers.reload_break) {
          this._playBuf('reload_break',.66,1.23,this.gunGain,this.ctx.currentTime+.09);
        } else this._playBuf('gun_swap',.64,1,this.gunGain);
      });
      bus.on('combat:hit', (e) => this.playHit(e));
      bus.on('combat:volley', (e) => this.playVolley(e));
      bus.on('combat:pot_clang', () => this.playPotClang());
      bus.on('map:radar', () => this.playRadarSweep());
      bus.on('combat:explosion', e => this.playExplosion(e));
      bus.on('combat:cocoon_burst', () => this.playCocoonBurst());
      this._syncSpitter=bindSpitter(this,bus);
      bus.on('enemy:groan', (e) => this.playZombieAmbient(e && e.type));
      bus.on('enemy:killed', (e) => this.playZombieDie(e));
      bus.on('combat:land', (body) => this.playLanding(body));
      bus.on('enemy:boss_spawned', () => this.playBossRoar());
      bus.on('player:hurt', () => this.playPlayerHurt());
      bus.on('player:healed', () => this.playHeal());
      bus.on('player:dash', e => this.playDash(e));
      bus.on('enemy:leap_land', z => {
        if (this._canPlay() && this._throttle('leap_land',90)) this._playBuf('leap_land',.48,1,null,0,panFor(z));
      });
      bus.on('mission:radio', () => {
        if (this._canPlay() && this._throttle('radio',1100)) this._playBuf('radio_in',.38,1);
      });
      bus.on('train:brake_warn', () => this.playTrainBrakeWarn());
      bus.on('train:brake_slam', () => this.playTrainBrakeSlam());
      bus.on('player:mech_drop', (e) => {
        if (e && e.isAirstrike) this.playAirstrike();
        else this.playMechDrop();
      });
      bus.on('pickup:collected', (e) => this.playPickup(e.type));
      bus.on('music:mode', (e) => {
        if (e.mode==='menu'||e.mode==='none') this.stopAllStreams();
        this.setMusicMode(e.mode);
      });
      bus.on('mission:ended', (e) => {
        this.stopAllStreams();
        if (e.victory) this.playVictory();
        else this.playDefeat();
      });
      this._locations=bindLocations(this,bus);
    },

    unlock() {
      this._prefetchMp3Bytes();
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        try {
          this.ctx = new AudioCtx();
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -10;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 3.6;
          this.compressor.attack.value = 0.002;
          this.compressor.release.value = 0.115;

          this.masterGain = this.ctx.createGain();
          this.sfxGain = this.ctx.createGain();
          this.gunGain = this.ctx.createGain();
          this.musicGain = this.ctx.createGain();
          this._applyGains(true);

          // Keep the original mix at 100%, with independent weapon and effect controls.
          this.gunGain.connect(this.compressor);
          this.sfxGain.connect(this.compressor);
          this.musicGain.connect(this.compressor);
          this.compressor.connect(this.masterGain);
          this.masterGain.connect(this.ctx.destination);

          this._bakeFallbackSynth();
          this._decodeAllPending();

          if (!this._streamWatchTimer) {
            this._streamWatchTimer = setInterval(() => this._checkStreams(), 45);
          }
        } catch (_) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended' && !this.externalPaused) {
        this.ctx.resume().then(() => {
          this._decodeAllPending();
          this._flushUi();
          if (this.musicMode !== 'none') this._startMenuLoopIfReady();
        }).catch(function () {});
      }
    },

    _bakeFallbackSynth() {
      // Lightweight clean synth helpers ONLY for katana/lightsaber/tesla/drums
      const sr = this.ctx.sampleRate;
      const bake = (dur, fn) => {
        const len = Math.max(1, Math.floor(sr * dur));
        const buf = this.ctx.createBuffer(1, len, sr);
        fn(buf.getChannelData(0), sr, len);
        return buf;
      };
      this.buffers.katana = bake(0.22, (d, r, len) => {
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          const wn = Math.random() * 2 - 1;
          lp += 0.16 * (wn - lp);
          const whoosh = lp * Math.sin(Math.min(1, t / 0.04) * Math.PI * 0.5) * Math.exp(-t / 0.065);
          const blade = Math.sin(2 * Math.PI * (920 - t * 1800) * t) * Math.exp(-t / 0.055) * 0.35;
          d[i] = (whoosh * 1.1 + blade) * 0.75;
        }
      });
      this.buffers.lightsaber = bake(0.28, (d, r, len) => {
        let ph1 = 0, ph2 = 0, lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          const f = 128 + 75 * Math.sin(Math.min(1, t / 0.15) * Math.PI);
          ph1 += (2 * Math.PI * f) / r;
          ph2 += (2 * Math.PI * f * 1.5) / r;
          lp += 0.12 * ((Math.random() * 2 - 1) - lp);
          const env = Math.sin(Math.min(1, t / 0.025) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.12) / 0.075);
          d[i] = (Math.sin(ph1) * 0.45 + Math.sin(ph2) * 0.25 + lp * 0.6) * env * 0.75;
        }
      });
      this.buffers.chainsaw = bake(0.15, (d, r, len) => {
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          const cyc = (t * 46) % 1;
          const chug = Math.exp(-cyc * 5.0) * 0.65 + Math.sin(2 * Math.PI * 92 * t) * 0.35;
          lp += 0.18 * (chug - lp);
          const env = Math.sin(Math.min(1, t / 0.015) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.10) / 0.035);
          d[i] = lp * env * 0.85;
        }
      });
      this.buffers.kick = bake(0.16, (d, r, len) => {
        let ph = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          ph += (2 * Math.PI * (40 + 95 * Math.exp(-t / 0.022))) / r;
          d[i] = Math.sin(ph) * Math.exp(-t / 0.068) * 0.85;
        }
      });
      this.buffers.snare = bake(0.15, (d, r, len) => {
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          lp += 0.25 * ((Math.random() * 2 - 1) - lp);
          d[i] = (Math.sin(2 * Math.PI * 175 * t) * Math.exp(-t / 0.032) * 0.5 + lp * Math.exp(-t / 0.055) * 0.55) * 0.75;
        }
      });
      this.buffers.hihat = bake(0.05, (d, r, len) => {
        let prev = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          const wn = Math.random() * 2 - 1;
          const hp = wn - prev * 0.86; prev = wn;
          d[i] = hp * Math.exp(-t / 0.014) * 0.28;
        }
      });
      this.buffers.radar_sweep = bake(0.55, (d, r, len) => {
        let ph = 0;
        for (let i = 0; i < len; i++) {
          const t = i / r;
          ph += (2 * Math.PI * (280 + 360 * (t / 0.55))) / r;
          const env = Math.sin((t / 0.55) * Math.PI);
          d[i] = Math.sin(ph) * env * 0.22;
        }
      });
    },

    _playBuf(name, vol, rate, dest, when, pan, highPriority=false, fadeEnd=0) {
      const buf = this.buffers[name];
      if (!buf || !this.ctx) return;
      const isMusic = (dest === this.musicGain);
      if (!isMusic) {
        const weapon=dest===this.gunGain;
        if (!this.getLevel(weapon ? 'weapons' : 'effects')) return;
        if (this._activeSfxCount>=voiceLimit(name,weapon,highPriority)) return;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = (rate || 1) * (name.startsWith('sp_') ? 1 : 0.96 + Math.random() * 0.08);
      const g = this.ctx.createGain();
      g.gain.value = vol !== undefined ? vol : 0.7;
      src.connect(g);
      const panner = (Math.abs(pan)>.05 || name==='sp_acid') && this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panner) { panner.pan.value=pan; g.connect(panner); }
      (panner || g).connect(dest || this.sfxGain);
      if (dest===this.gunGain && name.startsWith('gun_') && !name.startsWith('gun_lock') &&
          name!=='gun_swap' && name!=='gun_dry' && name!=='gun_perfect' && name!=='gun_reload') {
        const room=gunRoom(this);
        if (room) g.connect(room);
      }
      if (!isMusic) this._activeSfxCount++;
      if (!isMusic && global.GameEngine?.shore && !name.startsWith('ui_')) this._locations?.watch(src,g,dest);
      src.onended = () => {
        if (!isMusic) this._activeSfxCount = Math.max(0, this._activeSfxCount - 1);
        try { src.disconnect(); g.disconnect(); panner?.disconnect(); } catch (_) {}
      };
      const at=when || this.ctx.currentTime;
      src.start(at);
      if (fadeEnd) {
        g.gain.setValueAtTime(g.gain.value,at+fadeEnd*.72);
        g.gain.linearRampToValueAtTime(0,at+fadeEnd);
        src.stop(at+fadeEnd);
      }
      if (name.startsWith('sp_') || name.startsWith('reload_')) return {src,gain:g,panner};
    },

    // Smooth continuous looping stream for Flamethrower & Cryo Gun (ZERO machinegun stutter!)
    _keepStream(key, loopBufName, startBufName, vol) {
      if (!this._canPlay()) return;
      const now = performance.now();
      let st = this._streams[key];
      if (st && st.active) {
        st.lastPing = now;
        return;
      }
      const buf = this.buffers[loopBufName];
      if (!buf) return;
      if (startBufName && this.buffers[startBufName]) {
        this._playBuf(startBufName, vol * 0.9, 1.0, this.gunGain);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = this.ctx.createGain();
      const t = this.ctx.currentTime;
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(vol || 0.72, t + 0.06);
      src.connect(g);
      g.connect(this.gunGain);
      src.start(t);
      this._streams[key] = { src: src, gain: g, lastPing: now, active: true };
    },

    _checkStreams() {
      if (!this.ctx) return;
      this._syncSpitter?.();
      this._locations?.sync();
      const now = performance.now();
      Object.keys(this._streams).forEach((k) => {
        const st = this._streams[k];
        if (st && st.active && (now - st.lastPing > 135 || this.muted || this.externalPaused)) {
          st.active = false;
          try {
            const t = this.ctx.currentTime;
            st.gain.gain.cancelScheduledValues(t);
            st.gain.gain.setValueAtTime(st.gain.gain.value, t);
            st.gain.gain.linearRampToValueAtTime(0.0001, t + 0.11);
            st.src.onended = () => {
              try { st.src.disconnect(); st.gain.disconnect(); } catch (_) {}
            };
            st.src.stop(t + 0.13);
          } catch (_) {}
        }
      });
    },

    stopAllStreams() {
      this._endReload();
      Object.keys(this._streams).forEach((k) => {
        const st = this._streams[k];
        if (st && st.active) {
          st.lastPing = -Infinity;
        }
      });
      this._checkStreams();
    },

    getLevel(key) {
      if ((key === 'master' && this.muted) || (key === 'music' && this.musicOff)) return 0;
      return this.levels[key];
    },
    setLevel(key, value) {
      if (!Object.prototype.hasOwnProperty.call(defaultLevels,key)) return;
      const next = percent(value, this.levels[key]);
      // A quick mute keeps the last nonzero level for the speaker buttons.
      if (key === 'master' || key === 'music') {
        if (next > 0) this.levels[key] = next;
        if (key === 'master') this.setMuted(!next);
        else this.setMusicOff(!next);
      } else {
        this.levels[key] = next;
        this._applyGains();
        this._locations?.sync();
      }
    },
    setMuted(m) {
      this.muted=!!m;
      if (this.muted) { this._pendingUi=null; this.stopAllStreams(); }
      this._applyGains();
    },
    isMuted() { return this.muted; },
    setMusicOff(off) {
      const wasOff = this.musicOff;
      this.musicOff = !!off;
      this._applyGains();
      if (wasOff && !this.musicOff && this.musicMode !== 'none') this._startMenuLoopIfReady();
    },
    isMusicOff() { return this.musicOff; },

    setExternalPause(paused) {
      this.externalPaused = !!paused;
      if (this.externalPaused) { this._pendingUi=null; this.stopAllStreams(); }
      this._applyGains();
      if (this.ctx) {
        if (this.externalPaused && this.ctx.state === 'running') {
          this.ctx.suspend().catch(function () {});
        } else if (!this.externalPaused && this.ctx.state === 'suspended') {
          this.ctx.resume().then(() => { this._nextNoteTime = this.ctx.currentTime + 0.05; }).catch(function () {});
        }
      }
    },

    _applyGains(initial = false) {
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const set = (node, value) => {
        if (!node) return;
        if (initial) node.gain.value = value;
        else node.gain.setTargetAtTime(value, t, 0.012);
      };
      set(this.masterGain, this.externalPaused ? 0 : this.getLevel('master') / 100);
      set(this.gunGain, .75 * .69 * this.levels.weapons / 100);
      set(this.sfxGain, .75 * this.levels.effects / 100);
      set(this.musicGain, .34 * this.getLevel('music') / 100);
    },

    _canPlay() {
      if (!this.ctx || this.muted || this.externalPaused || global.document?.hidden) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
        return false;
      }
      return this.ctx.state === 'running';
    },

    _throttle(tag, minMs) {
      const now = performance.now();
      const prev = this._lastPlayed[tag] ?? -Infinity;
      if (now - prev < minMs) return false;
      this._lastPlayed[tag] = now;
      return true;
    },

    _stopMenuLoop() {
      if (this._menuMusicSrc) {
        try { this._menuMusicSrc.stop(); } catch (_) {}
        try { this._menuMusicSrc.disconnect(); } catch (_) {}
        this._menuMusicSrc = null;
      }
      this._menuMusicKey = null;
    },

    _getMusicKeyForMode(mode) {
      // Rotates between the new darker/ominous Grim tracks (played first!) and the preserved classic tracks so neither is lost!
      const rot = (this._musicVariant || 0) % 3; // 0, 1 -> grim track (2/3 weight), 2 -> classic track (1/3 weight)
      const preferGrim = rot !== 2;
      if (mode === 'menu') {
        if (preferGrim && this.buffers.music_menu_grim) return 'music_menu_grim';
        return this.buffers.music_menu ? 'music_menu' : (this.buffers.music_menu_grim ? 'music_menu_grim' : null);
      }
      if (mode === 'boss') {
        if (preferGrim && this.buffers.music_boss_grim) return 'music_boss_grim';
        return this.buffers.music_boss ? 'music_boss' : (this.buffers.music_boss_grim ? 'music_boss_grim' : null);
      }
      if (mode === 'combat') {
        if (preferGrim && this.buffers.music_combat_grim) return 'music_combat_grim';
        return this.buffers.music_combat ? 'music_combat' : (this.buffers.music_combat_grim ? 'music_combat_grim' : null);
      }
      return null;
    },

    _startMenuLoopIfReady() {
      const key = this._getMusicKeyForMode(this.musicMode);
      if (!key || this.musicOff || !this.ctx || !this.buffers[key]) return false;
      if (this._menuMusicSrc && this._menuMusicKey === key) return true;
      this._stopMenuLoop();
      if (this._schedTimer) { clearInterval(this._schedTimer); this._schedTimer = null; }
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers[key];
        src.loop = true;
        src.connect(this.musicGain);
        src.start(0);
        this._menuMusicSrc = src;
        this._menuMusicKey = key;
        return true;
      } catch (_) {
        return false;
      }
    },

    setMusicMode(mode) {
      if (this.musicMode === mode) {
        if (mode !== 'none') this._startMenuLoopIfReady();
        return;
      }
      if (mode === 'combat') {
        this._musicVariant = (this._musicVariant === undefined) ? 0 : (this._musicVariant + 1);
      }
      this.musicMode = mode;
      this._stopMenuLoop();
      if (this._schedTimer) { clearInterval(this._schedTimer); this._schedTimer = null; }
      if (mode === 'none') return;
      if (this._startMenuLoopIfReady()) return;
      if (mode === 'menu') return;
      // Fallback synth groove ONLY for the brief moment if MP3 is still decoding
      this._stepIndex = 0;
      this._nextNoteTime = this.ctx ? (this.ctx.currentTime + 0.06) : 0;
      this._schedTimer = setInterval(() => {
        if (this._startMenuLoopIfReady()) return;
        this._scheduleCombatGroove();
      }, 40);
    },

    _schedTone(f0, f1, dur, type, vol, t, dest, lpFreq) {
      const osc = this.ctx.createOscillator();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      let flt = null;
      if (lpFreq) {
        flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(lpFreq, t);
        osc.connect(flt); flt.connect(g);
      } else { osc.connect(g); }
      g.connect(dest);
      osc.onended = () => {
        try { osc.disconnect(); if (flt) flt.disconnect(); g.disconnect(); } catch (_) {}
      };
      osc.start(t); osc.stop(t + dur + 0.02);
    },

    _scheduleCombatGroove() {
      if (!this._canPlay() || this.musicOff || (this.musicMode !== 'combat' && this.musicMode !== 'boss')) return;
      const now = this.ctx.currentTime;
      if (this._nextNoteTime < now - 0.12) this._nextNoteTime = now + 0.04;
      const isBoss = this.musicMode === 'boss';
      const stepDur = isBoss ? 0.115 : 0.132;
      while (this._nextNoteTime < now + 0.16) {
        const step = this._stepIndex;
        const bar8 = Math.floor(step / 16) % 8;
        const s = step % 16;
        const roots = isBoss
          ? [73.42, 69.3, 87.31, 65.41, 73.42, 82.41, 65.41, 55.0]
          : [73.42, 58.27, 65.41, 55.0, 73.42, 87.31, 49.0, 55.0];
        const pat = [1, 0, 0, 1, 1.19, 0, 1, 0, 1.33, 0, 1.19, 0, 0.89, 0, 1, 0];
        if (pat[s] > 0) {
          const fq = roots[bar8] * pat[s];
          this._schedTone(fq, fq, stepDur * 1.15, 'triangle', 0.24, this._nextNoteTime, this.musicGain, 260);
        }
        if (s === 0 || s === 6 || s === 8) this._playBuf('kick', 0.42, 1.0, this.musicGain, this._nextNoteTime);
        if (s === 4 || s === 12) this._playBuf('snare', 0.26, 1.0, this.musicGain, this._nextNoteTime);
        if (s % 2 === 1) this._playBuf('hihat', 0.12, 1.0, this.musicGain, this._nextNoteTime);
        this._nextNoteTime += stepDur;
        this._stepIndex = (this._stepIndex + 1) % 128;
      }
    },

    // ========================================================================
    // DISTINCT UI FOLEY: tap, close (X/Back), accept (Start), buy, equip!
    // ========================================================================
    playStep(wet,left) {
      if (!this._canPlay() || !this._throttle('step',110)) return;
      const name=(wet?'step_wet_':'step_dry_')+(left?1:0);
      this._playBuf(name,.235,1,null,0,left?-.08:.08);
    },

    // A cold browser can decode the first button after the opening gesture.
    // Keep only that recent click. Never replay a queue after unmuting.
    _flushUi() {
      const q=this._pendingUi;
      if (!q) return;
      if (performance.now()-q.t>140 || this.muted || this.externalPaused) {this._pendingUi=null;return;}
      if (!this.buffers[q.name] || !this._canPlay()) return;
      this._pendingUi=null;
      this._playBuf(q.name,q.vol,1);
    },

    playUiSound(kind) {
      if (this.muted || this.externalPaused || !this.ctx || !this.getLevel('effects') || !this._throttle('ui',32)) return;
      const k=['close','accept','buy','equip'].includes(kind)?kind:'tap';
      this._pendingUi={name:'ui_'+k,vol:k==='tap' ? .61 : .66,t:performance.now()};
      this._flushUi();
    },

    playUiClick() {
      this.playUiSound('tap');
    },

    playShot(weaponId,opts) {
      if (!this._canPlay() || !this.getLevel('weapons')) return;
      const loop=heldWeapons[weaponId];
      if (loop) {
        this._keepStream(weaponId,...loop);
        return;
      }
      if (!this._throttle('shot_'+weaponId,32)) return;
      if (weaponId==='ak47') {
        const name=variations[this._akTake];
        this._akTake=(this._akTake+1+(Math.random()<.42?1:0))%3;
        this._playBuf(this.buffers[name]?name:'gun_ak47',.76,1,this.gunGain);
        return;
      }
      const [name,vol,pitch,fadeEnd]=shots[weaponId] || shots.pistol;
      if(weaponId==='deagle'&&opts?.heavyRound){
        this._playBuf(name,.92,.79,this.gunGain);
        this._playBuf('gun_lock',.24,.75,this.gunGain,this.ctx.currentTime+.084);
        this._playBuf(name,.13,.69,this.gunGain,this.ctx.currentTime+.112,-.21,false,.22);
        return;
      }
      if (weaponId==='doublebarrel' && global.GameEngine?.shore) {
        this._playBuf(name,.89,.92,this.gunGain);
        // Single short reflection from the quay, below the direct shot.
        this._playBuf(name,.15,.78,this.gunGain,this.ctx.currentTime+.084,-.32);
        return;
      }
      const blade=weaponId==='katana' || weaponId==='lightsaber';
      this._playBuf(name,blade?(opts?.vol??vol):vol,blade?(opts?.pitch??1):(pitch||1),this.gunGain,0,0,false,fadeEnd);
    },

    playCase(s) {
      if (!this._canPlay() || !this.getLevel('weapons')) return;
      const e=global.GameEngine;
      if (e && (s.x<e.cameraX-65 || s.x>e.cameraX+e.viewWidth+65)) return;
      if (!this._throttle(s.isMag?'mag_drop':'shell_drop',s.isMag?90:158)) return;
      const name=s.isMag?'case_mag':s.color==='#dc2626'?'case_shell':'case_'+(this._caseIndex^=1);
      this._playBuf(name,s.isMag ? .33 : .19,1,this.gunGain,0,panFor(s));
    },

    playExplosion(e) {
      if (!this._canPlay() || !this._throttle('explosion',95)) return;
      this._expSeq=(this._expSeq+1)%2;
      const drum=global.GameEngine?.shore?.drum;
      if (drum?.exploded && drum.x===e.x) {
        const t=this.ctx.currentTime, pan=panFor(e);
        this._playBuf('explosion_'+this._expSeq,.78,.89,null,t,pan);
        this._playBuf('armor_break',.25,.7,null,t+.115,pan);
        this._playBuf('step_wet_1',.38,.67,null,t+.47,pan-.16);
        return;
      }
      this._playBuf('explosion_'+this._expSeq,.69,.98,null,0,panFor(e));
    },

    playCocoonBurst() {
      if (!this._canPlay() || !this._throttle('cocoon_burst', 80)) return;
      if (this.buffers.cocoon_burst) {
        this._playBuf('cocoon_burst', 0.86, 0.95 + Math.random() * 0.10);
      } else {
        this._playBuf('zombie_kill_0', 0.82, 0.86);
      }
    },

    playAirstrike() {
      if (this._canPlay() && this._throttle('airstrike',500)) this._playBuf('jet_pass',.61,1);
    },

    playMechDrop() {
      if (this._canPlay() && this._throttle('mech_drop',250)) this._playBuf('mech_land',.67,1);
    },

    _endReload() {
      const v=this._reloadVoice;
      if (!v || !this.ctx) return;
      this._reloadVoice=null;
      const t=this.ctx.currentTime;
      v.gain.gain.setTargetAtTime(.0001,t,.005);
      v.src.stop(t+.024);
    },

    playReload(id,duration) {
      this._endReload();
      if (!this._canPlay() || !this.getLevel('weapons') || !this._throttle('reload',90)) return;
      const name='reload_'+(reloadFamily[id]||'rifle');
      const buf=this.buffers[name];
      if (!buf) return;
      const rate=Math.max(.78,Math.min(1.32,buf.duration/Math.max(.25,(duration||1.1)*.52)));
      const v=this._playBuf(name,.72,rate,this.gunGain);
      if (!v) return;
      this._reloadVoice=v;
      v.src.addEventListener('ended',()=>{if (this._reloadVoice===v) this._reloadVoice=null;},{once:true});
    },

    finishReloadSound(e) {
      this._endReload();
      if (!this._canPlay() || !this.getLevel('weapons')) return;
      const heavy=['rpg','minigun','m249','doublebarrel'].includes(e.weaponId);
      this._playBuf(e.perfect?'gun_perfect':'gun_lock',e.perfect ? .76 : .59,heavy ? .84 : 1,this.gunGain);
    },

    playDryFire() {
      if (this._canPlay() && this._throttle('dry',225)) this._playBuf('gun_dry',.58,1,this.gunGain);
    },

    playPotClang() {
      if (!this._canPlay() || !this._throttle('pot', 55)) return;
      this._playBuf('pot_clang', 0.74, 0.94 + Math.random() * 0.12);
    },

    playRadarSweep() {
      if (!this._canPlay() || !this._throttle('radar', 350)) return;
      this._playBuf('radar_sweep', 0.48, 1.0);
    },

    playVolley(e) {
      if (!this._canPlay() || !this.getLevel('effects') || !this._throttle('volley',123)) return;
      const pan=panFor(e),t=this.ctx.currentTime;
      // The shot and the kill own the first 40 ms. A through-shot reaches
      // the second body later, while a close fan carries a deeper thump.
      if (e.through && e.kills<2) {
        this._playBuf('hit_flesh_3',.21,.86,null,t+.056,pan,false,.15);
      } else if (e.focus || e.kills>1 || e.range<224) {
        const gain=e.kills>1 ? .29:e.focus ? .21:.17;
        this._playBuf('body_land',gain,e.focus ? .89:.72,null,t+.049,pan,false,.19);
      }
    },

    playHit(e) {
      if (!this._canPlay() || e.weaponId === 'flamer' || e.weaponId === 'cryo') return;
      const pan = panFor(e.zombie);
      if (e.isPot || e.hitArmor) {
        if (e.broken) {
          if (this._throttle('break',60)) this._playBuf('armor_break',.66,1,null,0,pan);
        } else if (this._throttle('pot',55)) {
          this._playBuf(e.isPot ? 'pot_clang' : 'armor_hit',.53,1,null,0,pan);
        }
        return;
      }
      // A fatal bullet already has its own transient. Do not layer a second
      // identical attack under it, even for multiple pellets in one frame.
      if (e.zombie?.hp <= 0 || !this._throttle('hit',46)) return;
      this._hitSeq = (this._hitSeq + 1) % 4;
      // Leave space for the kill transients in a burst. Buckshot and
      // sniper rounds retain a lower, heavier attack.
      const weapon=global.GameData?.WEAPON_MAP?.[e.weaponId];
      const punch=weapon?.pellets>1 || weapon?.isSniper;
      const now=this.ctx.currentTime;
      const burst=now-this._lastFleshTime<.14;
      this._lastFleshTime=now;
      const level=e.isCrit ? .49 : burst ? .285 : .385;
      const rate=punch ? .83 : e.isCrit ? .9 : burst ? 1.08 : 1;
      this._playBuf('hit_flesh_' + this._hitSeq,level,rate,null,0,pan);
    },

    playLanding(body) {
      if (!this._canPlay()) return;
      const e = global.GameEngine;
      if (e && (body.x < e.cameraX-80 || body.x > e.cameraX+e.viewWidth+80)) return;
      // A falling minion must not suppress a heavier impact in the same frame.
      const channel=body.bossId ? 'land_boss' : body.heavy ? 'land_heavy' : 'land';
      if (!this._throttle(channel,115)) return;
      const pan=panFor(body);
      this._playBuf('body_land',body.bossId ? .4 : body.heavy ? .28 : .18,
        body.bossId ? .72 : body.heavy ? .89 : 1,null,0,pan,!!(body.heavy || body.bossId));
      if ((body.heavy||body.bossId) && !e?.shore) {
        const wet=e?.biomeKey==='suburbs'||global.GameData?.BIOMES?.[e?.biomeKey]?.rain;
        const metal=e?.dayConfig?.type==='subway_train'||e?.biomeKey==='factory'||e?.biomeKey==='reactor';
        if (wet||metal) this._playBuf(wet?'step_wet_1':'case_mag',wet ? .25:.12,.72,null,this.ctx.currentTime+.036,pan);
      }
    },

    playZombieAmbient(type) {
      if (!this._canPlay() || !this._throttle('zgroan', 1850)) return;
      if (type === 'boss') {
        if (this.buffers.boss_roar) this._playBuf('boss_roar', 0.56, 0.92 + Math.random() * 0.12);
        return;
      }
      if (type === 'hound_z' && this.buffers.zombie_hound_bark) {
        this._playBuf('zombie_hound_bark', 0.48, 0.94 + Math.random() * 0.12);
        return;
      }
      this._groanSeq = ((this._groanSeq || 0) + 1) % 3;
      const gKey = 'zombie_groan_' + this._groanSeq;
      if (this.buffers[gKey]) {
        const rate = (type === 'tank' || type === 'riot' || type === 'bucket') ? 0.80 : ((type === 'runner' || type === 'screamer') ? 1.10 : 0.96);
        this._playBuf(gKey, 0.46, rate);
      }
    },

    playEnemyAttack(type) {
      if (!this._canPlay() || !this._throttle('eatk_' + type, 220)) return;
      if (type === 'hound_z' && this.buffers.zombie_hound_bark) {
        this._playBuf('zombie_hound_bark', 0.64, 1.02);
      } else if (type === 'tank' && this.buffers.boss_roar) {
        this._playBuf('boss_roar', 0.58, 1.16);
      } else if (this.buffers.zombie_snarl_0 && type !== 'spitter') {
        this._playBuf('zombie_snarl_0', 0.54, type === 'leaper' ? 1.12 : 0.96);
      } else {
        this._playBuf('hit_flesh_1', 0.48, type === 'tank' ? 0.68 : 0.92);
      }
    },

    // 100% ORGANIC FOLEY ZOMBIE KILL SOUND (Dry Bone Crackle + Wet Flesh/Blood Splatter — ZERO Laser/Sine Sweeps!)
    playZombieDie({zombie,deathStyle,weaponId,isCrit,combo=0}) {
      if (!this._canPlay()) return;
      const now=this.ctx.currentTime;
      // Preserve the onset of the shot. Spread up to three casualties from
      // one blast across 62 ms without changing simulation or input times.
      if (this._clusterStart==null || now-this._clusterStart>.082) {
        this._clusterStart=now;
        this._clusterSize=0;
      }
      if (this._clusterSize>=3) return;
      const order=this._clusterSize++;
      const at=Math.max(now+.006,this._clusterStart+.010+order*.031);
      const volume=order===0 ? .56 : order===1 ? .34 : .24;
      const pan=panFor(zombie);
      const type=zombie?.type;
      // Let the existing impacts rise with the streak, without allocating
      // extra voices. Preserve the authored timing of the pier sequence.
      const eng=global.GameEngine;
      const rise=eng?.shore ? 1 : 1+.011*Math.min(10,Math.max(0,combo-1));
      if (deathStyle==='cryo') {
        this._playBuf('cryo_crump',volume*1.35,rise,null,at,pan);
      } else if (weaponId==='katana' || weaponId==='lightsaber' || weaponId==='chainsaw') {
        this._sliceSeq=1-this._sliceSeq;
        this._playBuf('zombie_slice_'+this._sliceSeq,volume*1.4,rise,null,at,pan);
      } else {
        const heavy=zombie?.isBoss || zombie?.isMiniBoss || type==='tank';
        const swift=type==='runner' || type==='scientist';
        const close=!eng?.shore && Math.abs(zombie?.x-eng?.player?.x)<196;
        const weight=heavy ? .82 : close ? .9 : swift ? 1.07 : 1;
        const rate=Math.min(1.22,weight*rise*(1+order*.05));
        const shot=eng?.shore?.shot;
        const volley=eng?.player?._lastVolley;
        const focused=(weaponId==='pistol' && shot?.focused && shot.t===eng.time) ||
          (volley?.precise && volley.t===eng.time && volley.focused===zombie);
        const special=(isCrit || focused) && !order && this.buffers.kill_crit;
        if (!special || eng?.shore) this._killSeq=(this._killSeq+1)%5;
        const id=special ? 'kill_crit' : 'zombie_kill_'+this._killSeq;
        const blast=eng?.shore && (weaponId==='doublebarrel' || !weaponId);
        const level=volume*(special ? 1.14 : this._killSeq===2 ? 1.24 : 1);
        this._playBuf(id,blast ? level*.74 : level,focused ? .9 : rate,null,focused ? at+.032 : at,pan);
      }
    },

    playPlayerHurt() {
      if (!this._canPlay() || !this._throttle('phurt', 150)) return;
      this._playBuf('hero_hit',.62,1);
    },

    playRelay(locked) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const notes = locked ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 523.25];
      notes.forEach((f,i) => this._schedTone(f, f, .12, 'triangle', .12, t + i*.095, this.sfxGain));
    },

    playHeal() {
      if (this._canPlay() && this._throttle('medkit',180)) this._playBuf('pick_health',.64,1);
    },

    playDash(e) {
      if (this._canPlay() && this._throttle('dash',160)) this._playBuf('dash_air',.53,1,null,0,(e?.dir||0)*.24);
    },

    playTrainBrakeWarn() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      // Resonant metallic wheel-on-rail brake screech + double warning railway chime!
      this._schedTone(1860, 1420, 0.95, 'sawtooth', 0.08, t, this.sfxGain, 2600);
      this._schedTone(2340, 1790, 0.85, 'triangle', 0.06, t + 0.06, this.sfxGain, 3200);
      this._schedTone(880, 880, 0.14, 'square', 0.12, t, this.sfxGain, 1600);
      this._schedTone(880, 880, 0.14, 'square', 0.12, t + 0.24, this.sfxGain, 1600);
    },

    playTrainBrakeSlam() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      // Heavy metallic coupling jolt + screeching rail lockup
      this._schedTone(145, 42, 0.32, 'sawtooth', 0.28, t, this.sfxGain, 420);
      this._schedTone(1520, 620, 0.55, 'sawtooth', 0.09, t, this.sfxGain, 2200);
      this._playBuf('kick', 0.72, 0.75);
    },

    playBossRoar() {
      if (!this._canPlay() || !this._throttle('roar', 600)) return;
      if (this.buffers.boss_roar) {
        this._playBuf('boss_roar', 0.88, 0.96 + Math.random() * 0.08);
      } else {
        this._playBuf('zombie_kill_1', 0.92, 0.62);
      }
    },

    playPickup(type) {
      if (!this._canPlay() || !this._throttle('pick_' + type, 55)) return;
      if (type === 'medkit') this.playHeal();
      else this._playBuf(type==='gem'?'pick_gem':type==='ammo'?'pick_ammo':'pick_coin',type==='coin' ? .36 : .52,1);
    },

    playVictory() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this._schedTone(n, n, 0.28, 'triangle', 0.22, t + i * 0.095, this.sfxGain, 2200);
      });
    },

    playDefeat() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      [330, 277, 220, 165].forEach((n, i) => {
        this._schedTone(n, n * 0.96, 0.28, 'triangle', 0.20, t + i * 0.14, this.sfxGain, 1100);
      });
    }
  };

  global.AudioEngine = AudioEngine;
})(window);
