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

  // A short electrical arc with a second spark and a fading coil resonance.
  // Bake once on demand, independently of the encounter's random sequence.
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
    bus.on('mission:ended',()=>voices.forEach(stop));
    bus.on('generator:pulse',pos=>{
      if (!audio._canPlay() || !audio.getLevel('effects') || !audio._throttle('coil',250)) return;
      if (!audio.buffers.coil) audio.buffers.coil=bakeCoil(audio.ctx);
      audio._playBuf('coil',.235,1,null,0,panFor(pos));
    });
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
      this._playBuf('body_land',body.bossId ? .39 : body.heavy ? .25 : .165,
        body.bossId ? .72 : 1,null,0,panFor(body),!!(body.heavy || body.bossId));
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
        const focused=weaponId==='pistol' && shot?.focused && shot.t===eng.time;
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
