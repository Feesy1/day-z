(function (global) {
  'use strict';

  // ============================================================================
  // TRUE FLASH / SPINE-STYLE MODULAR KEYFRAME PUPPET ENGINE (ZOMBIE DIARY 2 STD)
  // Drives ALL 3 Heroes (Alex, Vika, Viktor) + ALL 7 Zombie Types (Walker,
  // Runner, Leaper, Tank, Spitter/Toxic, SWAT Riot w/ detachable Shield, Exploder)
  // using 100% separately hand-painted modular PNG limbs (assets/parts/*) with:
  //   - ZERO procedural Canvas sausage arms!
  //   - ZERO scissor cutouts or rubber-band mesh stretching!
  //   - Chunky stocky Zombie Diary 2 chibi proportions & overlapping knee cuffs!
  //   - Authored multi-keyframe animation tracks + exact sole-to-ground clamping!
  // ============================================================================

  // Shared studio weapon grip/length calibration (in world px at standard 228px hero height)
  // Realistic 2D side-scroller stance: rifle stocks tucked firmly into shoulder/chest with natural bent elbows!
  const WEAPON_SPECS = {
    pistol:          { len: 66,  grip: [0.22, 0.44], fore: [0.30, 0.48], muz: [0.98, 0.24], ox: 11.0, oy: 35.0 },
    deagle:          { len: 74,  grip: [0.21, 0.44], fore: [0.31, 0.48], muz: [0.98, 0.24], ox: 11.2, oy: 35.2 },
    uzi:             { len: 74,  grip: [0.37, 0.50], fore: [0.68, 0.42], muz: [0.98, 0.26], ox: 9.4,  oy: 34.4, vibrate: true },
    doublebarrel:    { len: 118, grip: [0.24, 0.58], fore: [0.64, 0.48], muz: [0.99, 0.34], ox: 6.4,  oy: 34.6 },
    shotgun:         { len: 128, grip: [0.25, 0.56], fore: [0.64, 0.52], muz: [0.99, 0.32], ox: 6.2,  oy: 34.6, pump: true },
    mp5:             { len: 116, grip: [0.34, 0.60], fore: [0.66, 0.48], muz: [0.99, 0.36], ox: 7.4,  oy: 34.8, vibrate: true },
    katana:          { len: 136, grip: [0.19, 0.54], fore: [0.10, 0.53], muz: [0.98, 0.20], ox: 14.2, oy: 33.8, meleeSwing: true, oneHand: true },
    ak47:            { len: 130, grip: [0.31, 0.60], fore: [0.64, 0.48], muz: [0.99, 0.34], ox: 6.6,  oy: 34.8, vibrate: true },
    spas12:          { len: 130, grip: [0.26, 0.62], fore: [0.65, 0.54], muz: [0.99, 0.32], ox: 6.2,  oy: 34.6, pump: true },
    chainsaw:        { len: 144, grip: [0.14, 0.62], fore: [0.42, 0.24], muz: [0.96, 0.58], ox: 6.8,  oy: 30.8, vibrate: true },
    m4laser:         { len: 128, grip: [0.31, 0.60], fore: [0.64, 0.48], muz: [0.99, 0.40], ox: 6.6,  oy: 34.8 },
    crossbow:        { len: 130, grip: [0.33, 0.56], fore: [0.64, 0.48], muz: [0.99, 0.42], ox: 6.8,  oy: 34.6 },
    flamer:          { len: 138, grip: [0.21, 0.58], fore: [0.58, 0.48], muz: [0.99, 0.36], ox: 6.6,  oy: 33.8 },
    scar:            { len: 130, grip: [0.30, 0.60], fore: [0.64, 0.48], muz: [0.99, 0.38], ox: 6.6,  oy: 34.8 },
    cryo:            { len: 138, grip: [0.21, 0.62], fore: [0.60, 0.52], muz: [0.99, 0.42], ox: 6.6,  oy: 33.8 },
    sniper:          { len: 146, grip: [0.25, 0.60], fore: [0.58, 0.48], muz: [0.99, 0.42], ox: 6.0,  oy: 34.8 },
    lightsaber:      { len: 140, grip: [0.21, 0.50], fore: [0.12, 0.50], muz: [0.99, 0.48], ox: 14.2, oy: 33.8, meleeSwing: true, oneHand: true },
    grenadelauncher: { len: 128, grip: [0.32, 0.58], fore: [0.66, 0.52], muz: [0.99, 0.38], ox: 7.0,  oy: 34.4 },
    tesla:           { len: 138, grip: [0.16, 0.64], fore: [0.52, 0.54], muz: [0.99, 0.44], ox: 6.4,  oy: 33.8 },
    m249:            { len: 144, grip: [0.29, 0.62], fore: [0.62, 0.48], muz: [0.99, 0.38], ox: 6.6,  oy: 33.4, vibrate: true },
    minigun:         { len: 152, grip: [0.10, 0.36], fore: [0.40, 0.22], muz: [0.99, 0.52], ox: 5.6,  oy: 29.8, vibrate: true },
    rpg:             { len: 142, grip: [0.55, 0.62], fore: [0.38, 0.54], muz: [0.99, 0.46], ox: 8.2,  oy: 38.0 },
    plasma:          { len: 128, grip: [0.20, 0.64], fore: [0.58, 0.56], muz: [0.99, 0.48], ox: 6.8,  oy: 34.0 },
    railgun:         { len: 148, grip: [0.20, 0.62], fore: [0.56, 0.54], muz: [0.99, 0.48], ox: 6.4,  oy: 34.2 }
  };

  // Exact chunky Zombie Diary 2 chibi proportions in a 100-unit frame (0 = ground asphalt, 100 = top of head)
  const CHAR_RIGS = {
    // --- 3 PLAYABLE HEROES (Cartoon Chibi Proportions + Un-twisted Near/Far Hips & Distinct Back-Leg Shading!) ---
    alex: {
      role: 'hero', nativeDir: 1, partsList: ['head', 'torso', 'arm_full', 'thigh', 'shin'],
      head:     { h: 49, piv: [0.58, 0.86] },
      torso:    { h: 34, piv: [0.56, 0.88], neck: [0.2, 26.8], shF: [-9.2, 21.0], shB: [7.8, 19.8], hipF: [-2.6, 4.6], hipB: [2.8, 4.6] },
      thigh:    { w: 13.0, h: 22.8, piv: [0.50, 0.20], boneLen: 12.6 },
      shin:     { w: 16.4, h: 27.0, piv: [0.38, 0.22], soleDrop: 20.2 },
      arm_full: { h: 9.4, shU: 0.14, wrU: 0.76, gripU: 0.88, L1: 11.2, L2: 12.0 },
      blood: '#dc2626'
    },
    vika: {
      role: 'hero', nativeDir: 1, partsList: ['head', 'torso', 'arm_full', 'thigh', 'shin'],
      head:     { h: 49, piv: [0.62, 0.86] },
      torso:    { w: 36.2, h: 34.0, piv: [0.665, 0.88], neck: [-0.5, 26.8], shF: [-7.6, 20.8], shB: [7.4, 19.8], hipF: [-3.0, 4.8], hipB: [3.2, 4.8] },
      thigh:    { w: 13.0, h: 22.8, piv: [0.50, 0.20], boneLen: 12.6 },
      shin:     { w: 16.0, h: 27.0, piv: [0.40, 0.22], soleDrop: 20.2 },
      arm_full: { h: 8.8, shU: 0.14, wrU: 0.76, gripU: 0.88, L1: 10.6, L2: 11.2 },
      blood: '#dc2626'
    },
    viktor: {
      role: 'hero', nativeDir: 1, partsList: ['head', 'torso', 'arm_full', 'thigh', 'shin'],
      head:     { h: 49, piv: [0.54, 0.86] },
      torso:    { h: 35, piv: [0.52, 0.88], neck: [0.6, 27.4], shF: [-9.8, 21.8], shB: [9.0, 20.6], hipF: [-2.6, 4.6], hipB: [2.8, 4.6] },
      thigh:    { w: 13.6, h: 23.2, piv: [0.50, 0.20], boneLen: 12.8 },
      shin:     { w: 16.8, h: 27.4, piv: [0.40, 0.22], soleDrop: 20.6 },
      arm_full: { h: 10.0, shU: 0.14, wrU: 0.76, gripU: 0.88, L1: 11.2, L2: 12.2 },
      blood: '#dc2626'
    },

    // --- CYBER-HOUND COMPANION ---
    dog: {
      role: 'dog', nativeDir: 1, partsList: ['torso', 'leg_front', 'leg_hind'],
      torso:     { w: 96, h: 54, piv: [0.48, 0.65], shF: [6.5, -4.2], shB: [11.5, -3.6], hipF: [-18.5, -2.2], hipB: [-13.5, -1.8] },
      leg_front: { w: 22, h: 44, piv: [0.46, 0.18], soleDrop: 35.0 },
      leg_hind:  { w: 27, h: 44, piv: [0.48, 0.18], soleDrop: 35.0 }
    },

    // --- ALL 7 REGULAR ZOMBIE TYPES (Native facing LEFT -X, chunky stubby ZD2 legs!) ---
    walker: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 56, piv: [0.52, 0.86] },
      torso:     { h: 35, piv: [0.50, 0.84], neck: [-1.0, 24.0], shF: [7.0, 18.0], shB: [-6.8, 18.0], hipF: [-4.6, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 12.6, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.8, h: 19.6, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 14.8, h: 7.4,  piv: [0.82, 0.50], boneLen: 9.2 },
      arm_fore:  { w: 18.8, h: 7.6,  piv: [0.84, 0.50], gripLen: 13.5 },
      blood: '#dc2626', track: 'walker'
    },
    runner: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 55, piv: [0.42, 0.86] },
      torso:     { h: 34, piv: [0.50, 0.84], neck: [-0.8, 23.5], shF: [6.4, 17.6], shB: [-6.6, 17.6], hipF: [-4.4, 4.8], hipB: [4.4, 4.8] },
      thigh:     { w: 12.4, h: 14.6, piv: [0.50, 0.22], boneLen: 8.2 },
      shin:      { w: 16.2, h: 19.6, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 14.2, h: 7.2,  piv: [0.82, 0.50], boneLen: 8.8 },
      arm_fore:  { w: 18.0, h: 8.0,  piv: [0.84, 0.50], gripLen: 12.8 },
      blood: '#dc2626', track: 'runner'
    },
    tank: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 48, piv: [0.52, 0.84] },
      torso:     { h: 42, piv: [0.50, 0.84], neck: [-1.5, 29.5], shF: [10.5, 23.0], shB: [-9.8, 23.0], hipF: [-6.4, 5.2], hipB: [6.4, 5.2] },
      thigh:     { w: 15.6, h: 16.5, piv: [0.50, 0.22], boneLen: 9.2 },
      shin:      { w: 19.6, h: 20.5, piv: [0.60, 0.24], soleDrop: 15.4 },
      arm_upper: { w: 20.5, h: 12.8, piv: [0.82, 0.50], boneLen: 12.8 },
      arm_fore:  { w: 25.5, h: 12.8, piv: [0.84, 0.50], gripLen: 18.2 },
      blood: '#b91c1c', track: 'tank'
    },
    spitter: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 55, piv: [0.52, 0.85] },
      torso:     { h: 35, piv: [0.50, 0.84], neck: [-1.0, 24.0], shF: [7.2, 18.0], shB: [-7.0, 18.0], hipF: [-4.8, 4.8], hipB: [4.8, 4.8] },
      thigh:     { w: 13.0, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.4, h: 19.6, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 15.0, h: 7.8,  piv: [0.82, 0.50], boneLen: 9.2 },
      arm_fore:  { w: 18.8, h: 9.8,  piv: [0.84, 0.50], gripLen: 13.2 },
      blood: '#84cc16', track: 'walker'
    },
    riot: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'shield', 'thigh', 'shin'],
      hasShield: true,
      head:      { h: 54, piv: [0.50, 0.86] },
      torso:     { h: 36, piv: [0.50, 0.84], neck: [-0.8, 24.8], shF: [7.0, 18.4], shB: [-7.2, 18.4], hipF: [-4.8, 4.8], hipB: [4.8, 4.8] },
      thigh:     { w: 12.6, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.2, h: 20.0, piv: [0.60, 0.24], soleDrop: 15.0 },
      arm_upper: { w: 15.4, h: 8.4,  piv: [0.82, 0.50], boneLen: 9.6 },
      shield:    { w: 26.5, h: 44.0, piv: [0.56, 0.52] },
      blood: '#b91c1c', track: 'riot'
    },
    exploder: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 55, piv: [0.50, 0.86] },
      torso:     { h: 35, piv: [0.50, 0.84], neck: [-0.8, 24.0], shF: [7.2, 18.2], shB: [-7.2, 18.2], hipF: [-4.8, 4.8], hipB: [4.8, 4.8] },
      thigh:     { w: 12.6, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.4, h: 19.6, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 14.8, h: 7.4,  piv: [0.82, 0.50], boneLen: 9.2 },
      arm_fore:  { w: 18.6, h: 8.2,  piv: [0.84, 0.50], gripLen: 13.2 },
      blood: '#f97316', track: 'runner'
    },
    scientist: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 56, piv: [0.46, 0.88] },
      torso:     { h: 36, piv: [0.50, 0.84], neck: [-0.8, 24.5], shF: [6.8, 18.2], shB: [-6.8, 18.2], hipF: [-4.6, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 12.4, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.4, h: 19.6, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 14.6, h: 7.4,  piv: [0.82, 0.50], boneLen: 9.0 },
      arm_fore:  { w: 18.4, h: 7.6,  piv: [0.84, 0.50], gripLen: 13.0 },
      blood: '#dc2626', track: 'walker'
    },
    bucket: {
      role: 'zombie', nativeDir: -1, partsList: ['head', 'head_bare', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 58, piv: [0.42, 0.88] },
      head_bare: { h: 54, piv: [0.52, 0.86] },
      torso:     { h: 36, piv: [0.50, 0.84], neck: [-0.8, 24.4], shF: [7.2, 18.2], shB: [-7.0, 18.2], hipF: [-4.8, 4.8], hipB: [4.8, 4.8] },
      thigh:     { w: 12.8, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 16.6, h: 19.8, piv: [0.60, 0.24], soleDrop: 14.8 },
      arm_upper: { w: 15.0, h: 7.8,  piv: [0.82, 0.50], boneLen: 9.2 },
      arm_fore:  { w: 18.8, h: 8.0,  piv: [0.84, 0.50], gripLen: 13.4 },
      blood: '#b91c1c', track: 'walker'
    },

    // --- ALL 4 SECTOR BOSSES & MINI-BOSSES (Seamless 1-Piece Unbreakable Weapon Arms & Exact Pivots!) ---
    butcher: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_cleaver_1p', 'arm_back_1p', 'arm_fore', 'thigh', 'shin'],
      head:           { h: 44, piv: [0.54, 0.86] },
      torso:          { h: 40, piv: [0.45, 0.90], neck: [-1.2, 30.0], shF: [8.2, 23.6], shB: [-6.4, 23.2], hipF: [-3.4, 5.2], hipB: [2.6, 5.2] },
      thigh:          { w: 14.0, h: 17.8, piv: [0.52, 0.20], boneLen: 9.4 },
      shin:           { w: 19.5, h: 22.0, piv: [0.60, 0.22], soleDrop: 16.6 },
      arm_cleaver_1p: { w: 38.0, h: 36.2, piv: [0.78, 0.26] },
      arm_back_1p:    { w: 30.5, h: 30.5, piv: [0.78, 0.20] },
      arm_fore:       { w: 38.0, h: 25.0, piv: [0.86, 0.34] },
      blood: '#b91c1c', track: 'boss_cleave'
    },
    warden: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, hasShield: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_baton_1p', 'arm_back_1p', 'arm_fore', 'shield', 'thigh', 'shin'],
      head:          { h: 43, piv: [0.54, 0.86] },
      torso:         { h: 39, piv: [0.50, 0.90], neck: [-1.2, 29.5], shF: [7.6, 24.8], shB: [-4.0, 23.0], hipF: [-4.6, 4.8], hipB: [4.2, 4.8] },
      thigh:         { w: 14.8, h: 17.6, piv: [0.50, 0.22], boneLen: 9.2 },
      shin:          { w: 18.2, h: 22.0, piv: [0.60, 0.22], soleDrop: 16.6 },
      arm_baton_1p:  { w: 41.0, h: 38.7, piv: [0.80, 0.24] },
      arm_back_1p:   { w: 26.5, h: 20.4, piv: [0.835, 0.241] },
      arm_fore:      { w: 38.0, h: 25.4, piv: [0.88, 0.44] },
      shield:        { w: 24.5, h: 47.0, piv: [0.54, 0.52] },
      blood: '#b91c1c', track: 'warden_shield'
    },
    overlord: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'arm_fore', 'thigh', 'shin'],
      head:          { h: 29.5, piv: [0.74, 0.80] },
      torso:         { h: 49.5, piv: [0.50, 0.88], neck: [-5.4, 33.2], shF: [11.2, 28.0], shB: [-8.8, 27.6], hipF: [-3.4, 4.0], hipB: [3.8, 4.0] },
      thigh:         { w: 16.4, h: 25.0, piv: [0.50, 0.24], boneLen: 15.8 },
      shin:          { w: 21.8, h: 27.5, piv: [0.58, 0.17], soleDrop: 21.6 },
      arm_weapon_1p: { w: 49.5, h: 25.5, piv: [0.84, 0.30] },
      arm_back_1p:   { w: 46.0, h: 26.0, piv: [0.83, 0.28] },
      arm_fore:      { w: 38.0, h: 18.8, piv: [0.88, 0.38] },
      blood: '#ef4444', track: 'hulk_titan'
    },
    matriarch: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 44, piv: [0.46, 0.86] },
      torso:         { w: 26.8, h: 42.5, piv: [0.48, 0.86], neck: [-1.2, 30.6], shF: [6.0, 23.4], shB: [-6.4, 23.2], hipF: [-4.4, 7.2], hipB: [4.8, 7.2] },
      thigh:         { w: 13.6, h: 19.8, piv: [0.50, 0.16], boneLen: 11.4 },
      shin:          { w: 13.8, h: 23.0, piv: [0.60, 0.14], soleDrop: 18.8 },
      arm_weapon_1p: { w: 33.5, h: 31.8, piv: [0.80, 0.22] },
      arm_back_1p:   { w: 31.5, h: 30.0, piv: [0.80, 0.22] },
      blood: '#84cc16', track: 'boss_cleave'
    },

    // --- MUTANTS, MINI-BOSSES, PLAGUE HOUND & BOSSES (2-Arm Rigs & Calibrated Pivots!) ---
    hazmat: {
      role: 'zombie', isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 54, piv: [0.50, 0.84] },
      torso:         { h: 35, piv: [0.50, 0.88], neck: [-1.0, 25.0], shF: [5.8, 20.5], shB: [-4.2, 20.0], hipF: [-4.6, 4.8], hipB: [4.6, 4.8] },
      thigh:         { w: 12.8, h: 15.0, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:          { w: 16.4, h: 19.8, piv: [0.60, 0.22], soleDrop: 14.8 },
      arm_weapon_1p: { w: 26.0, h: 21.2, piv: [0.78, 0.20] },
      arm_back_1p:   { w: 25.0, h: 18.2, piv: [0.80, 0.24] },
      blood: '#84cc16', track: 'walker'
    },
    screamer: {
      role: 'zombie', nativeDir: -1,
      partsList: ['head', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 48, piv: [0.66, 0.85] },
      torso:     { h: 35, piv: [0.46, 0.86], neck: [-1.7, 25.0], shF: [7.8, 20.6], shB: [-5.8, 19.6], hipF: [-4.2, 4.8], hipB: [4.2, 4.8] },
      thigh:     { w: 12.4, h: 14.8, piv: [0.50, 0.22], boneLen: 8.4 },
      shin:      { w: 15.2, h: 20.2, piv: [0.62, 0.22], soleDrop: 15.0 },
      arm_upper: { w: 15.6, h: 8.6,  piv: [0.80, 0.50], boneLen: 9.2 },
      arm_fore:  { w: 18.2, h: 8.0,  piv: [0.84, 0.50], gripLen: 12.8 },
      blood: '#38bdf8', track: 'screamer'
    },
    executioner: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 44, piv: [0.52, 0.86] },
      torso:         { h: 42, piv: [0.50, 0.90], neck: [-1.2, 31.0], shF: [7.2, 24.5], shB: [-4.5, 23.5], hipF: [-5.2, 4.8], hipB: [5.2, 4.8] },
      thigh:         { w: 15.2, h: 18.0, piv: [0.50, 0.22], boneLen: 9.4 },
      shin:          { w: 19.2, h: 22.0, piv: [0.60, 0.22], soleDrop: 16.6 },
      arm_weapon_1p: { w: 48.0, h: 29.0, piv: [0.83, 0.22] },
      arm_back_1p:   { w: 28.0, h: 20.4, piv: [0.80, 0.24] },
      blood: '#b91c1c', track: 'boss_cleave'
    },
    plague_doc: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 48, piv: [0.58, 0.86] },
      torso:         { h: 40, piv: [0.48, 0.88], neck: [-2.0, 28.5], shF: [4.8, 21.5], shB: [-5.5, 21.5], hipF: [-4.6, 5.2], hipB: [4.6, 5.2] },
      thigh:         { w: 14.2, h: 18.5, piv: [0.50, 0.22], boneLen: 9.4 },
      shin:          { w: 17.5, h: 22.0, piv: [0.60, 0.20], soleDrop: 16.8 },
      arm_weapon_1p: { w: 41.0, h: 32.0, piv: [0.86, 0.22] },
      arm_back_1p:   { w: 26.5, h: 26.8, piv: [0.76, 0.24] },
      blood: '#84cc16', track: 'boss_cleave'
    },
    commando_z: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, hideBackArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 46, piv: [0.52, 0.86] },
      torso:         { h: 40, piv: [0.48, 0.88], neck: [-1.2, 29.0], shF: [6.8, 22.0], shB: [-5.0, 21.5], hipF: [-4.8, 5.0], hipB: [4.8, 5.0] },
      thigh:         { w: 13.6, h: 18.2, piv: [0.50, 0.22], boneLen: 9.4 },
      shin:          { w: 17.2, h: 22.4, piv: [0.60, 0.20], soleDrop: 17.0 },
      arm_weapon_1p: { w: 42.5, h: 32.2, piv: [0.74, 0.24] },
      arm_back_1p:   { w: 26.0, h: 24.3, piv: [0.78, 0.26] },
      blood: '#dc2626', track: 'boss_cleave'
    },
    general_z: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 45, piv: [0.52, 0.86] },
      torso:         { h: 41, piv: [0.50, 0.90], neck: [-1.2, 30.0], shF: [7.2, 23.5], shB: [-4.5, 22.8], hipF: [-5.0, 4.8], hipB: [5.0, 4.8] },
      thigh:         { w: 14.8, h: 18.0, piv: [0.50, 0.22], boneLen: 9.4 },
      shin:          { w: 19.2, h: 21.5, piv: [0.60, 0.22], soleDrop: 16.4 },
      arm_weapon_1p: { w: 48.0, h: 33.0, piv: [0.79, 0.20] },
      arm_back_1p:   { w: 28.0, h: 20.4, piv: [0.80, 0.24] },
      blood: '#ef4444', track: 'boss_cleave'
    },
    hound_z: {
      role: 'hound_z', nativeDir: -1, partsList: ['torso', 'leg_front', 'leg_hind'],
      torso:     { w: 96, h: 48, piv: [0.50, 0.62], shF: [-2.2, -2.2], shB: [-7.5, -2.0], hipF: [25.8, -1.8], hipB: [21.0, -1.8] },
      leg_front: { w: 17.5, h: 41.5, piv: [0.52, 0.16] },
      leg_hind:  { w: 16.5, h: 41.5, piv: [0.50, 0.18] },
      blood: '#dc2626'
    },
    firefighter: {
      role: 'zombie', isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 50, piv: [0.50, 0.86] },
      torso:         { h: 36, piv: [0.50, 0.88], neck: [-1.2, 25.5], shF: [6.8, 20.8], shB: [-4.4, 20.0], hipF: [-4.6, 4.8], hipB: [4.6, 4.8] },
      thigh:         { w: 11.8, h: 15.8, piv: [0.50, 0.22], boneLen: 8.8 },
      shin:          { w: 12.6, h: 20.8, piv: [0.58, 0.22], soleDrop: 15.6 },
      arm_weapon_1p: { w: 33.0, h: 28.8, piv: [0.79, 0.24] },
      arm_back_1p:   { w: 25.5, h: 18.6, piv: [0.80, 0.24] },
      blood: '#b91c1c', track: 'walker'
    },
    raider: {
      role: 'zombie', isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 50, piv: [0.52, 0.86] },
      torso:         { h: 36, piv: [0.50, 0.88], neck: [-1.0, 25.5], shF: [6.8, 20.8], shB: [-4.2, 20.0], hipF: [-4.6, 4.8], hipB: [4.6, 4.8] },
      thigh:         { w: 11.6, h: 15.8, piv: [0.50, 0.22], boneLen: 9.0 },
      shin:          { w: 16.6, h: 20.6, piv: [0.62, 0.22], soleDrop: 15.4 },
      arm_weapon_1p: { w: 41.0, h: 21.8, piv: [0.86, 0.28] },
      arm_back_1p:   { w: 25.5, h: 18.6, piv: [0.80, 0.24] },
      blood: '#dc2626', track: 'runner'
    },
    juggernaut: {
      role: 'zombie', isBossRig: true, isOnePieceArm: true, nativeDir: -1,
      partsList: ['head', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 44, piv: [0.52, 0.86] },
      torso:         { h: 42, piv: [0.50, 0.88], neck: [-1.2, 30.5], shF: [8.0, 24.2], shB: [-4.8, 23.2], hipF: [-5.4, 4.8], hipB: [5.4, 4.8] },
      thigh:         { w: 14.8, h: 18.4, piv: [0.50, 0.22], boneLen: 9.6 },
      shin:          { w: 18.2, h: 22.8, piv: [0.62, 0.22], soleDrop: 17.0 },
      arm_weapon_1p: { w: 38.5, h: 41.8, piv: [0.66, 0.24] },
      arm_back_1p:   { w: 28.0, h: 20.4, piv: [0.80, 0.24] },
      blood: '#b91c1c', track: 'boss_cleave'
    },

    // --- REFERENCE-EXACT CHUNKY CARTOON-ARCADE RIGS (~2.15-2.30 HEADS TALL — ISOLATED TO ART_TEST!) ---
    ref_alex: {
      role: 'hero', isRefRig: true, assetDir: './assets/art_ref/ref_alex/', nativeDir: 1,
      partsList: ['head', 'head_idle', 'head_blink', 'head_shout', 'head_hurt', 'torso', 'arm_full', 'thigh', 'shin'],
      head:     { h: 39.0, piv: [0.54, 0.85] },
      torso:    { h: 31.8, piv: [0.50, 0.88], neck: [2.0, 27.2], shF: [-6.6, 22.0], shB: [7.4, 21.6], hipF: [3.2, 4.4], hipB: [-3.8, 4.4] },
      thigh:    { w: 13.8, h: 20.6, piv: [0.50, 0.16], boneLen: 13.2 },
      shin:     { w: 18.2, h: 20.6, piv: [0.36, 0.16], soleDrop: 16.0 },
      arm_full: { h: 10.9, shU: 0.148, wrU: 0.74, gripU: 0.88, L1: 12.7, L2: 13.2 },
      blood: '#b91c1c'
    },
    ref_walker: {
      role: 'zombie', isRefRig: true, refScale: 0.78, assetDir: './assets/art_ref/ref_walker/', nativeDir: -1,
      partsList: ['head', 'head_attack', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 41.5, piv: [0.50, 0.86] },
      torso:     { h: 32.5, piv: [0.50, 0.86], neck: [-2.0, 26.8], shF: [8.4, 21.6], shB: [-6.6, 21.2], hipF: [-4.2, 4.8], hipB: [4.4, 4.8] },
      thigh:     { w: 13.2, h: 19.8, piv: [0.50, 0.15], boneLen: 12.8 },
      shin:      { w: 17.8, h: 21.4, piv: [0.58, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 17.4, h: 9.6,  piv: [0.86, 0.48], boneLen: 11.2 },
      arm_fore:  { w: 21.0, h: 10.0, piv: [0.85, 0.46], gripLen: 14.8 },
      blood: '#b91c1c', track: 'ref_walker'
    },
    ref_bucket: {
      role: 'zombie', isRefRig: true, refScale: 0.87, assetDir: './assets/art_ref/ref_bucket/', nativeDir: -1,
      partsList: ['head', 'head_bare', 'head_attack', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 44.5, piv: [0.50, 0.86] },
      head_bare: { h: 41.5, piv: [0.50, 0.86] },
      torso:     { h: 35.5, piv: [0.50, 0.86], neck: [-2.2, 28.8], shF: [9.6, 22.8], shB: [-7.4, 22.4], hipF: [-4.8, 5.0], hipB: [5.0, 5.0] },
      thigh:     { w: 15.6, h: 20.0, piv: [0.52, 0.16], boneLen: 13.0 },
      shin:      { w: 19.2, h: 21.6, piv: [0.58, 0.16], soleDrop: 16.6 },
      arm_upper: { w: 19.4, h: 12.2, piv: [0.86, 0.48], boneLen: 11.8 },
      arm_fore:  { w: 23.6, h: 11.6, piv: [0.85, 0.48], gripLen: 15.8 },
      blood: '#b91c1c', track: 'ref_bucket'
    },
    ref_runner: {
      role: 'zombie', isRefRig: true, refScale: 1.04, assetDir: './assets/art_ref/ref_runner/', nativeDir: -1,
      partsList: ['head', 'head_attack', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 41.5, piv: [0.46, 0.85] },
      torso:     { h: 33.5, piv: [0.50, 0.86], neck: [-2.4, 27.6], shF: [8.4, 22.2], shB: [-6.8, 21.8], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 14.6, h: 20.6, piv: [0.50, 0.16], boneLen: 13.4 },
      shin:      { w: 17.4, h: 21.6, piv: [0.58, 0.16], soleDrop: 16.8 },
      arm_upper: { w: 18.2, h: 10.6, piv: [0.86, 0.46], boneLen: 11.6 },
      arm_fore:  { w: 22.2, h: 9.4,  piv: [0.85, 0.48], gripLen: 15.6 },
      blood: '#b91c1c', track: 'ref_runner'
    },
    ref_riot: {
      role: 'zombie', isRefRig: true, refScale: 0.89, hasShield: true, hideBackArm: true, assetDir: './assets/art_ref/ref_riot/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'shield', 'thigh', 'shin'],
      head:      { h: 44.0, piv: [0.50, 0.86] },
      torso:     { h: 34.0, piv: [0.50, 0.86], neck: [-1.8, 27.8], shF: [10.4, 23.0], shB: [-6.4, 21.4], hipF: [-4.4, 4.6], hipB: [4.6, 4.6] },
      thigh:     { w: 15.2, h: 19.8, piv: [0.52, 0.16], boneLen: 12.6 },
      shin:      { w: 18.4, h: 21.4, piv: [0.58, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 20.6, h: 11.4, piv: [0.80, 0.44], boneLen: 11.4 },
      shield:    { w: 28.5, h: 49.0, piv: [0.54, 0.50] },
      blood: '#b91c1c', track: 'ref_riot'
    },
    ref_hazmat: {
      role: 'zombie', isRefRig: true, refScale: 0.85, assetDir: './assets/art_ref/ref_hazmat/', nativeDir: -1,
      partsList: ['head', 'head_attack', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 43.0, piv: [0.50, 0.86] },
      torso:     { h: 33.8, piv: [0.50, 0.86], neck: [-2.0, 27.6], shF: [8.6, 22.0], shB: [-6.6, 21.6], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 14.2, h: 20.0, piv: [0.50, 0.16], boneLen: 12.8 },
      shin:      { w: 18.2, h: 21.4, piv: [0.58, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 17.2, h: 9.8,  piv: [0.84, 0.50], boneLen: 11.0 },
      arm_fore:  { w: 21.6, h: 11.8, piv: [0.84, 0.48], gripLen: 15.2 },
      blood: '#84cc16', track: 'ref_walker'
    },
    ref_firefighter: {
      role: 'zombie', isRefRig: true, isOnePieceArm: true, refScale: 0.88, assetDir: './assets/art_ref/ref_firefighter/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 44.5, piv: [0.50, 0.86] },
      torso:         { h: 35.5, piv: [0.50, 0.86], neck: [-2.0, 28.6], shF: [9.0, 23.2], shB: [-6.6, 22.4], hipF: [-4.6, 4.8], hipB: [4.8, 4.8] },
      thigh:         { w: 14.6, h: 20.4, piv: [0.50, 0.16], boneLen: 13.0 },
      shin:          { w: 18.4, h: 21.8, piv: [0.58, 0.16], soleDrop: 16.8 },
      arm_weapon_1p: { w: 34.5, h: 22.2, piv: [0.85, 0.24] },
      arm_back_1p:   { w: 27.5, h: 12.4, piv: [0.86, 0.34] },
      blood: '#b91c1c', track: 'walker'
    },
    ref_scientist: {
      role: 'zombie', isRefRig: true, isOnePieceArm: true, refScale: 0.82, assetDir: './assets/art_ref/ref_scientist/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 42.5, piv: [0.48, 0.86] },
      torso:         { h: 34.0, piv: [0.50, 0.86], neck: [-2.0, 27.4], shF: [8.4, 22.4], shB: [-6.4, 21.6], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:         { w: 13.4, h: 20.0, piv: [0.50, 0.16], boneLen: 12.8 },
      shin:          { w: 17.6, h: 21.4, piv: [0.60, 0.16], soleDrop: 16.4 },
      arm_weapon_1p: { w: 26.8, h: 22.8, piv: [0.84, 0.15] },
      arm_back_1p:   { w: 26.8, h: 22.8, piv: [0.84, 0.16] },
      blood: '#dc2626', track: 'walker'
    },
    ref_raider: {
      role: 'zombie', isRefRig: true, isOnePieceArm: true, refScale: 0.86, assetDir: './assets/art_ref/ref_raider/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_weapon_1p', 'arm_back_1p', 'thigh', 'shin'],
      head:          { h: 44.0, piv: [0.52, 0.86] },
      torso:         { h: 34.5, piv: [0.50, 0.86], neck: [-1.8, 28.0], shF: [8.6, 22.6], shB: [-6.4, 22.0], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:         { w: 13.8, h: 20.2, piv: [0.50, 0.16], boneLen: 13.0 },
      shin:          { w: 18.2, h: 21.6, piv: [0.60, 0.16], soleDrop: 16.6 },
      arm_weapon_1p: { w: 35.0, h: 26.5, piv: [0.82, 0.28] },
      arm_back_1p:   { w: 26.5, h: 24.0, piv: [0.80, 0.20] },
      blood: '#dc2626', track: 'runner'
    },
    ref_exploder: {
      role: 'zombie', isRefRig: true, refScale: 0.86, assetDir: './assets/art_ref/ref_exploder/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 43.0, piv: [0.50, 0.86] },
      torso:     { h: 36.5, piv: [0.50, 0.86], neck: [-2.0, 29.0], shF: [9.8, 23.0], shB: [-7.4, 22.4], hipF: [-4.8, 4.8], hipB: [5.0, 4.8] },
      thigh:     { w: 14.8, h: 19.8, piv: [0.50, 0.16], boneLen: 12.8 },
      shin:      { w: 18.0, h: 21.4, piv: [0.60, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 17.6, h: 10.6, piv: [0.84, 0.48], boneLen: 11.2 },
      arm_fore:  { w: 22.6, h: 9.6,  piv: [0.85, 0.48], gripLen: 15.6 },
      blood: '#f97316', track: 'ref_runner'
    },
    ref_spitter: {
      role: 'zombie', isRefRig: true, refScale: 0.84, assetDir: './assets/art_ref/ref_spitter/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 42.5, piv: [0.52, 0.86] },
      torso:     { h: 34.5, piv: [0.50, 0.86], neck: [-2.0, 27.6], shF: [8.8, 22.0], shB: [-6.6, 21.6], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 14.2, h: 19.8, piv: [0.50, 0.16], boneLen: 12.8 },
      shin:      { w: 18.0, h: 21.4, piv: [0.60, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 17.8, h: 10.8, piv: [0.84, 0.46], boneLen: 11.2 },
      arm_fore:  { w: 22.8, h: 10.4, piv: [0.84, 0.46], gripLen: 15.6 },
      blood: '#84cc16', track: 'ref_walker'
    },
    ref_tank: {
      role: 'zombie', isRefRig: true, refScale: 0.94, assetDir: './assets/art_ref/ref_tank/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 42.5, piv: [0.50, 0.86] },
      torso:     { h: 40.5, piv: [0.50, 0.86], neck: [-2.0, 32.0], shF: [11.6, 25.0], shB: [-9.2, 24.4], hipF: [-5.6, 5.0], hipB: [5.8, 5.0] },
      thigh:     { w: 16.8, h: 20.6, piv: [0.50, 0.16], boneLen: 13.4 },
      shin:      { w: 20.4, h: 22.0, piv: [0.60, 0.16], soleDrop: 16.8 },
      arm_upper: { w: 22.0, h: 14.4, piv: [0.84, 0.48], boneLen: 13.8 },
      arm_fore:  { w: 26.8, h: 13.4, piv: [0.84, 0.48], gripLen: 18.4 },
      blood: '#b91c1c', track: 'tank'
    },
    ref_screamer: {
      role: 'zombie', isRefRig: true, refScale: 0.85, assetDir: './assets/art_ref/ref_screamer/', nativeDir: -1,
      partsList: ['head', 'head_pain', 'head_dead', 'torso', 'arm_upper', 'arm_fore', 'thigh', 'shin'],
      head:      { h: 44.0, piv: [0.58, 0.86] },
      torso:     { h: 34.5, piv: [0.50, 0.86], neck: [-2.0, 27.8], shF: [8.4, 22.2], shB: [-6.4, 21.8], hipF: [-4.4, 4.8], hipB: [4.6, 4.8] },
      thigh:     { w: 13.8, h: 19.8, piv: [0.50, 0.16], boneLen: 12.8 },
      shin:      { w: 17.6, h: 21.4, piv: [0.60, 0.16], soleDrop: 16.4 },
      arm_upper: { w: 17.6, h: 11.4, piv: [0.82, 0.44], boneLen: 11.2 },
      arm_fore:  { w: 22.4, h: 10.2, piv: [0.84, 0.46], gripLen: 15.4 },
      blood: '#38bdf8', track: 'screamer'
    },
    ref_hound_z: {
      role: 'hound_z', isRefRig: true, assetDir: './assets/art_ref/ref_hound_z/', nativeDir: -1,
      partsList: ['torso', 'leg_front', 'leg_hind'],
      torso:     { w: 98, h: 48, piv: [0.50, 0.60], shF: [-2.0, -2.0], shB: [-7.5, -1.8], hipF: [25.6, -1.6], hipB: [20.8, -1.6] },
      leg_front: { w: 17.5, h: 41.5, piv: [0.52, 0.16] },
      leg_hind:  { w: 17.5, h: 41.5, piv: [0.50, 0.18] },
      blood: '#dc2626'
    }
  };

  // ============================================================================
  // AUTHORED MULTI-KEYFRAME ANIMATION TRACKS (True Flash / Spine Animation!)
  // ============================================================================
  const TRACKS = {
    hero_idle: [
      { t: 0.00, bob: -0.2, torso: 0.022, head: -0.024, thF: -0.10, shF: -0.09, thB: 0.14, shB: -0.11 },
      { t: 0.50, bob:  1.35, torso: 0.006, head:  0.022, thF: -0.07, shF: -0.05, thB: 0.11, shB: -0.07 },
      { t: 1.00, bob: -0.2, torso: 0.022, head: -0.024, thF: -0.10, shF: -0.09, thB: 0.14, shB: -0.11 }
    ],
    // Lively, athletic Zombie Diary 2 run cycle: crisp knee drive, springy bounce & un-crossed near/far hips!
    hero_run: [
      { t: 0.000, bob:  0.6, torso: 0.055, head: -0.032, thF:  0.50, shF: -0.16, thB: -0.44, shB: -0.42 },
      { t: 0.125, bob: -1.7, torso: 0.076, head:  0.028, thF:  0.28, shF: -0.34, thB: -0.18, shB: -0.64 },
      { t: 0.250, bob:  0.9, torso: 0.048, head:  0.015, thF: -0.04, shF: -0.12, thB:  0.22, shB: -0.70 },
      { t: 0.375, bob:  2.3, torso: 0.038, head: -0.028, thF: -0.35, shF: -0.24, thB:  0.48, shB: -0.28 },
      { t: 0.500, bob:  0.6, torso: 0.055, head: -0.032, thF: -0.44, shF: -0.42, thB:  0.50, shB: -0.16 },
      { t: 0.625, bob: -1.7, torso: 0.076, head:  0.028, thF: -0.18, shF: -0.64, thB:  0.28, shB: -0.34 },
      { t: 0.750, bob:  0.9, torso: 0.048, head:  0.015, thF:  0.22, shF: -0.70, thB: -0.04, shB: -0.12 },
      { t: 0.875, bob:  2.3, torso: 0.038, head: -0.028, thF:  0.48, shF: -0.28, thB: -0.35, shB: -0.24 },
      { t: 1.000, bob:  0.6, torso: 0.055, head: -0.032, thF:  0.50, shF: -0.16, thB: -0.44, shB: -0.42 }
    ],
    walker_walk: [
      { t: 0.000, bob:  0.0, torso: 0.15, head: -0.05, thF:  0.44, shF: -0.18, thB: -0.34, shB: -0.26, aF:  0.14, fF:  0.16, aB: -0.10, fB:  0.22 },
      { t: 0.160, bob: -1.6, torso: 0.21, head:  0.07, thF:  0.24, shF: -0.32, thB: -0.22, shB: -0.40, aF:  0.06, fF:  0.10, aB: -0.04, fB:  0.26 },
      { t: 0.330, bob:  0.6, torso: 0.13, head:  0.03, thF: -0.04, shF: -0.10, thB:  0.14, shB: -0.56, aF: -0.06, fF:  0.20, aB:  0.10, fB:  0.16 },
      { t: 0.500, bob:  1.2, torso: 0.11, head: -0.05, thF: -0.32, shF: -0.24, thB:  0.40, shB: -0.18, aF: -0.10, fF:  0.24, aB:  0.16, fB:  0.14 },
      { t: 0.680, bob: -1.3, torso: 0.19, head:  0.06, thF: -0.18, shF: -0.40, thB:  0.20, shB: -0.30, aF: -0.02, fF:  0.18, aB:  0.08, fB:  0.12 },
      { t: 0.850, bob:  0.6, torso: 0.14, head:  0.02, thF:  0.16, shF: -0.54, thB: -0.08, shB: -0.14, aF:  0.10, fF:  0.16, aB: -0.06, fB:  0.20 },
      { t: 1.000, bob:  0.0, torso: 0.15, head: -0.05, thF:  0.44, shF: -0.18, thB: -0.34, shB: -0.26, aF:  0.14, fF:  0.16, aB: -0.10, fB:  0.22 }
    ],
    // Straitjacket Sonic Screamer fast sprint: keeps collar & skull base locked 1:1 with zero neck drift!
    screamer_walk: [
      { t: 0.000, bob:  0.3, torso: 0.11, head: -0.02, thF:  0.54, shF: -0.24, thB: -0.46, shB: -0.46, aF:  0.14, fF:  0.22, aB: -0.14, fB:  0.26 },
      { t: 0.250, bob: -1.0, torso: 0.13, head:  0.02, thF:  0.04, shF: -0.16, thB:  0.20, shB: -0.78, aF: -0.06, fF:  0.26, aB:  0.10, fB:  0.20 },
      { t: 0.500, bob:  0.3, torso: 0.11, head: -0.02, thF: -0.46, shF: -0.46, thB:  0.54, shB: -0.24, aF: -0.14, fF:  0.26, aB:  0.14, fB:  0.22 },
      { t: 0.750, bob: -1.0, torso: 0.13, head:  0.02, thF:  0.20, shF: -0.78, thB:  0.04, shB: -0.16, aF:  0.10, fF:  0.20, aB: -0.06, fB:  0.26 },
      { t: 1.000, bob:  0.3, torso: 0.11, head: -0.02, thF:  0.54, shF: -0.24, thB: -0.46, shB: -0.46, aF:  0.14, fF:  0.22, aB: -0.14, fB:  0.26 }
    ],
    // Smooth, fluid fast-zombie sprint (no frantic leg twitching!)
    runner_walk: [
      { t: 0.000, bob:  0.3, torso: 0.22, head: -0.10, thF:  0.56, shF: -0.24, thB: -0.48, shB: -0.48, aF:  0.20, fF:  0.24, aB: -0.18, fB:  0.30 },
      { t: 0.125, bob: -1.2, torso: 0.26, head: -0.04, thF:  0.34, shF: -0.44, thB: -0.28, shB: -0.68, aF:  0.10, fF:  0.18, aB: -0.06, fB:  0.32 },
      { t: 0.250, bob:  0.6, torso: 0.21, head: -0.08, thF:  0.02, shF: -0.14, thB:  0.22, shB: -0.82, aF: -0.08, fF:  0.28, aB:  0.12, fB:  0.22 },
      { t: 0.375, bob:  1.4, torso: 0.19, head: -0.12, thF: -0.34, shF: -0.22, thB:  0.54, shB: -0.36, aF: -0.18, fF:  0.30, aB:  0.22, fB:  0.24 },
      { t: 0.500, bob:  0.3, torso: 0.22, head: -0.10, thF: -0.48, shF: -0.48, thB:  0.56, shB: -0.24, aF: -0.16, fF:  0.28, aB:  0.18, fB:  0.24 },
      { t: 0.625, bob: -1.2, torso: 0.26, head: -0.04, thF: -0.28, shF: -0.68, thB:  0.34, shB: -0.44, aF: -0.04, fF:  0.30, aB:  0.08, fB:  0.18 },
      { t: 0.750, bob:  0.6, torso: 0.21, head: -0.08, thF:  0.22, shF: -0.82, thB:  0.02, shB: -0.14, aF:  0.14, fF:  0.22, aB: -0.10, fB:  0.28 },
      { t: 0.875, bob:  1.4, torso: 0.19, head: -0.12, thF:  0.54, shF: -0.36, thB: -0.34, shB: -0.22, aF:  0.22, fF:  0.24, aB: -0.20, fB:  0.30 },
      { t: 1.000, bob:  0.3, torso: 0.22, head: -0.10, thF:  0.56, shF: -0.24, thB: -0.48, shB: -0.48, aF:  0.20, fF:  0.24, aB: -0.18, fB:  0.30 }
    ],
    // Massive heavy stomping Brute Tank lumber!
    tank_walk: [
      { t: 0.000, bob:  0.0, torso: 0.14, head: -0.05, thF:  0.38, shF: -0.16, thB: -0.30, shB: -0.20, aF: -0.62, fF:  0.42, aB: -0.95, fB:  0.34 },
      { t: 0.250, bob: -2.2, torso: 0.20, head:  0.06, thF:  0.10, shF: -0.22, thB:  0.06, shB: -0.44, aF: -0.82, fF:  0.34, aB: -0.55, fB:  0.44 },
      { t: 0.500, bob:  0.8, torso: 0.12, head: -0.04, thF: -0.30, shF: -0.20, thB:  0.38, shB: -0.16, aF: -0.95, fF:  0.34, aB: -0.62, fB:  0.42 },
      { t: 0.750, bob: -2.0, torso: 0.18, head:  0.05, thF:  0.06, shF: -0.44, thB:  0.10, shB: -0.22, aF: -0.55, fF:  0.44, aB: -0.82, fB:  0.34 },
      { t: 1.000, bob:  0.0, torso: 0.14, head: -0.05, thF:  0.38, shF: -0.16, thB: -0.30, shB: -0.20, aF: -0.62, fF:  0.42, aB: -0.95, fB:  0.34 }
    ],
    // Disciplined heavy SWAT Riot Shield march!
    riot_walk: [
      { t: 0.000, bob:  0.0, torso: 0.08, head: -0.03, thF:  0.36, shF: -0.16, thB: -0.28, shB: -0.22, aF: -0.12, fF:  0.10, aB: -0.42, fB:  0.22 },
      { t: 0.250, bob: -1.4, torso: 0.11, head:  0.03, thF:  0.04, shF: -0.14, thB:  0.10, shB: -0.48, aF: -0.08, fF:  0.08, aB: -0.22, fB:  0.26 },
      { t: 0.500, bob:  0.4, torso: 0.07, head: -0.02, thF: -0.28, shF: -0.22, thB:  0.36, shB: -0.16, aF: -0.14, fF:  0.12, aB: -0.48, fB:  0.20 },
      { t: 0.750, bob: -1.4, torso: 0.11, head:  0.03, thF:  0.10, shF: -0.48, thB:  0.04, shB: -0.14, aF: -0.08, fF:  0.08, aB: -0.22, fB:  0.26 },
      { t: 1.000, bob:  0.0, torso: 0.08, head: -0.03, thF:  0.36, shF: -0.16, thB: -0.28, shB: -0.22, aF: -0.12, fF:  0.10, aB: -0.42, fB:  0.22 }
    ],
    // Heavy Butcher / Overlord / Matriarch Cleave Stride!
    boss_cleave_walk: [
      { t: 0.000, bob:  0.0, torso: 0.10, head: -0.04, thF:  0.38, shF: -0.18, thB: -0.30, shB: -0.24, aF:  0.16, fF:  0.14, aB: -0.26, fB:  0.18 },
      { t: 0.250, bob: -1.8, torso: 0.15, head:  0.04, thF:  0.08, shF: -0.22, thB:  0.08, shB: -0.46, aF:  0.04, fF:  0.06, aB: -0.10, fB:  0.24 },
      { t: 0.500, bob:  0.6, torso: 0.09, head: -0.03, thF: -0.30, shF: -0.24, thB:  0.38, shB: -0.18, aF: -0.08, fF:  0.10, aB:  0.08, fB:  0.16 },
      { t: 0.750, bob: -1.8, torso: 0.14, head:  0.04, thF:  0.08, shF: -0.46, thB:  0.08, shB: -0.22, aF:  0.08, fF:  0.18, aB: -0.16, fB:  0.20 },
      { t: 1.000, bob:  0.0, torso: 0.10, head: -0.04, thF:  0.38, shF: -0.18, thB: -0.30, shB: -0.24, aF:  0.16, fF:  0.14, aB: -0.26, fB:  0.18 }
    ],
    // Iron Warden marching behind spiked riot shield with shock-baton poised!
    warden_shield_walk: [
      { t: 0.000, bob:  0.0, torso: 0.07, head: -0.02, thF:  0.34, shF: -0.16, thB: -0.28, shB: -0.22, aF:  0.28, fF:  0.18, aB: -0.18, fB:  0.12 },
      { t: 0.250, bob: -1.4, torso: 0.10, head:  0.03, thF:  0.06, shF: -0.18, thB:  0.08, shB: -0.44, aF:  0.20, fF:  0.12, aB: -0.12, fB:  0.16 },
      { t: 0.500, bob:  0.5, torso: 0.06, head: -0.02, thF: -0.28, shF: -0.22, thB:  0.34, shB: -0.16, aF:  0.16, fF:  0.14, aB: -0.22, fB:  0.10 },
      { t: 0.750, bob: -1.4, torso: 0.10, head:  0.03, thF:  0.08, shF: -0.44, thB:  0.06, shB: -0.18, aF:  0.24, fF:  0.16, aB: -0.14, fB:  0.14 },
      { t: 1.000, bob:  0.0, torso: 0.07, head: -0.02, thF:  0.34, shF: -0.16, thB: -0.28, shB: -0.22, aF:  0.28, fF:  0.18, aB: -0.18, fB:  0.12 }
    ],
    // Iron Warden AFTER shield breaks — aggressive forward shock-baton rush!
    warden_berserk_walk: [
      { t: 0.000, bob:  0.2, torso: 0.18, head: -0.08, thF:  0.46, shF: -0.22, thB: -0.38, shB: -0.32, aF:  0.12, fF:  0.08, aB: -0.34, fB:  0.24 },
      { t: 0.250, bob: -1.6, torso: 0.22, head: -0.02, thF:  0.10, shF: -0.28, thB:  0.12, shB: -0.56, aF: -0.06, fF:  0.02, aB: -0.12, fB:  0.28 },
      { t: 0.500, bob:  0.8, torso: 0.16, head: -0.06, thF: -0.38, shF: -0.32, thB:  0.46, shB: -0.22, aF: -0.18, fF:  0.06, aB:  0.14, fB:  0.18 },
      { t: 0.750, bob: -1.6, torso: 0.21, head: -0.02, thF:  0.12, shF: -0.56, thB:  0.10, shB: -0.28, aF:  0.04, fF:  0.12, aB: -0.18, fB:  0.22 },
      { t: 1.000, bob:  0.2, torso: 0.18, head: -0.08, thF:  0.46, shF: -0.22, thB: -0.38, shB: -0.32, aF:  0.12, fF:  0.08, aB: -0.34, fB:  0.24 }
    ],
    // Colossal Hulk-Proportioned Behemoth Z-0 Stride (Grounded heavy titan stomps — thighs stay cleanly tucked under waist armor!)
    hulk_titan_walk: [
      { t: 0.000, bob:  0.4, torso: 0.14, head: -0.05, thF:  0.28, shF: -0.20, thB: -0.24, shB: -0.22, aF: -0.28, fF:  0.0, aB:  0.04, fB:  0.0 },
      { t: 0.250, bob: -2.0, torso: 0.18, head:  0.03, thF:  0.06, shF: -0.22, thB:  0.08, shB: -0.40, aF: -0.12, fF:  0.0, aB: -0.10, fB:  0.0 },
      { t: 0.500, bob:  0.6, torso: 0.13, head: -0.04, thF: -0.24, shF: -0.22, thB:  0.28, shB: -0.20, aF:  0.04, fF:  0.0, aB: -0.28, fB:  0.0 },
      { t: 0.750, bob: -2.0, torso: 0.17, head:  0.03, thF:  0.08, shF: -0.40, thB:  0.06, shB: -0.22, aF: -0.10, fF:  0.0, aB: -0.12, fB:  0.0 },
      { t: 1.000, bob:  0.4, torso: 0.14, head: -0.05, thF:  0.28, shF: -0.20, thB: -0.24, shB: -0.22, aF: -0.28, fF:  0.0, aB:  0.04, fB:  0.0 }
    ],

    // --- BRAND-NEW FLUID ACTION ANIMATION TRACKS FOR REFERENCE-STYLE CHARACTERS! ---
    // Natural, upright, relaxed alert Idle when NOT shooting (chest & face 100% readable!)
    ref_hero_idle: [
      { t: 0.00, bob: -0.2, torso: 0.04, head: -0.02, thF: 0.18, shF: -0.20, thB: -0.18, shB: -0.06 },
      { t: 0.50, bob:  1.1, torso: 0.02, head:  0.01, thF: 0.15, shF: -0.16, thB: -0.15, shB: -0.04 },
      { t: 1.00, bob: -0.2, torso: 0.04, head: -0.02, thF: 0.18, shF: -0.20, thB: -0.18, shB: -0.06 }
    ],
    // Bold, fluid athletic bipedal sprint when walking/running OUTSIDE firing stance!
    ref_hero_run: [
      { t: 0.000, bob:  0.8, torso: 0.13, head: -0.05, thF:  0.76, shF: -0.26, thB: -0.68, shB: -0.48 },
      { t: 0.125, bob: -2.0, torso: 0.16, head: -0.01, thF:  0.42, shF: -0.50, thB: -0.32, shB: -0.82 },
      { t: 0.250, bob:  1.2, torso: 0.12, head: -0.04, thF: -0.06, shF: -0.16, thB:  0.34, shB: -0.90 },
      { t: 0.375, bob:  2.8, torso: 0.10, head: -0.06, thF: -0.52, shF: -0.32, thB:  0.74, shB: -0.34 },
      { t: 0.500, bob:  0.8, torso: 0.13, head: -0.05, thF: -0.68, shF: -0.48, thB:  0.76, shB: -0.26 },
      { t: 0.625, bob: -2.0, torso: 0.16, head: -0.01, thF: -0.32, shF: -0.82, thB:  0.42, shB: -0.50 },
      { t: 0.750, bob:  1.2, torso: 0.12, head: -0.04, thF:  0.34, shF: -0.90, thB: -0.06, shB: -0.16 },
      { t: 0.875, bob:  2.8, torso: 0.10, head: -0.06, thF:  0.74, shF: -0.34, thB: -0.52, shB: -0.32 },
      { t: 1.000, bob:  0.8, torso: 0.13, head: -0.05, thF:  0.76, shF: -0.26, thB: -0.68, shB: -0.48 }
    ],
    // Natural hunched zombie shamble: arms hang DOWN & bend forward near waist/hip (ZERO stiff horizontal Frankenstein sticks!)
    ref_walker_walk: [
      { t: 0.000, bob:  0.0, torso: 0.18, head: -0.06, thF:  0.54, shF: -0.42, thB: -0.44, shB: -0.28, aF: -1.36, fF:  0.56, aB: -0.96, fB:  0.38 },
      { t: 0.250, bob: -1.8, torso: 0.24, head:  0.05, thF:  0.10, shF: -0.24, thB:  0.14, shB: -0.58, aF: -1.20, fF:  0.48, aB: -1.12, fB:  0.44 },
      { t: 0.500, bob:  0.8, torso: 0.16, head: -0.05, thF: -0.44, shF: -0.28, thB:  0.54, shB: -0.42, aF: -1.08, fF:  0.44, aB: -1.26, fB:  0.50 },
      { t: 0.750, bob: -1.6, torso: 0.22, head:  0.04, thF:  0.14, shF: -0.58, thB:  0.10, shB: -0.24, aF: -1.28, fF:  0.52, aB: -1.02, fB:  0.40 },
      { t: 1.000, bob:  0.0, torso: 0.18, head: -0.06, thF:  0.54, shF: -0.42, thB: -0.44, shB: -0.28, aF: -1.36, fF:  0.56, aB: -0.96, fB:  0.38 }
    ],
    // Heavy stomping Construction Hardhat brute: beefy arms hanging low at sides with bent elbows & clenched fists (1:1 reference!)
    ref_bucket_walk: [
      { t: 0.000, bob:  0.0, torso: 0.16, head: -0.04, thF:  0.48, shF: -0.34, thB: -0.40, shB: -0.26, aF: -1.46, fF:  0.32, aB: -1.22, fB:  0.28 },
      { t: 0.250, bob: -2.2, torso: 0.22, head:  0.05, thF:  0.10, shF: -0.24, thB:  0.12, shB: -0.54, aF: -1.34, fF:  0.26, aB: -1.36, fB:  0.32 },
      { t: 0.500, bob:  0.8, torso: 0.14, head: -0.03, thF: -0.40, shF: -0.26, thB:  0.48, shB: -0.34, aF: -1.26, fF:  0.24, aB: -1.42, fB:  0.34 },
      { t: 0.750, bob: -2.0, torso: 0.20, head:  0.04, thF:  0.12, shF: -0.54, thB:  0.10, shB: -0.24, aF: -1.40, fF:  0.30, aB: -1.28, fB:  0.30 },
      { t: 1.000, bob:  0.0, torso: 0.16, head: -0.04, thF:  0.48, shF: -0.34, thB: -0.40, shB: -0.26, aF: -1.46, fF:  0.32, aB: -1.22, fB:  0.28 }
    ],
    // Ferocious low predatory lunge sprint for the blazing-eyed Enraged Mutant (clawed arms pumping down-forward!)
    ref_runner_walk: [
      { t: 0.000, bob:  0.4, torso: 0.34, head: -0.14, thF:  0.68, shF: -0.46, thB: -0.60, shB: -0.44, aF: -1.28, fF:  0.54, aB: -0.78, fB:  0.42 },
      { t: 0.250, bob: -1.8, torso: 0.40, head: -0.06, thF:  0.08, shF: -0.22, thB:  0.28, shB: -0.80, aF: -0.92, fF:  0.46, aB: -1.16, fB:  0.50 },
      { t: 0.500, bob:  0.7, torso: 0.32, head: -0.12, thF: -0.60, shF: -0.44, thB:  0.68, shB: -0.46, aF: -0.76, fF:  0.44, aB: -1.26, fB:  0.54 },
      { t: 0.750, bob: -1.8, torso: 0.40, head: -0.06, thF:  0.28, shF: -0.80, thB:  0.08, shB: -0.22, aF: -1.14, fF:  0.48, aB: -0.94, fB:  0.46 },
      { t: 1.000, bob:  0.4, torso: 0.34, head: -0.14, thF:  0.68, shF: -0.46, thB: -0.60, shB: -0.44, aF: -1.28, fF:  0.54, aB: -0.78, fB:  0.42 }
    ],
    // Heavy armored SWAT Riot advance behind battered steel shield (armored shoulder pad locked into vest armhole!)
    ref_riot_walk: [
      { t: 0.000, bob:  0.0, torso: 0.14, head: -0.04, thF:  0.46, shF: -0.24, thB: -0.38, shB: -0.28, aF: -0.82, fF:  0.10, aB: -0.42, fB:  0.22 },
      { t: 0.250, bob: -1.8, torso: 0.18, head:  0.02, thF:  0.06, shF: -0.20, thB:  0.14, shB: -0.54, aF: -0.74, fF:  0.08, aB: -0.22, fB:  0.26 },
      { t: 0.500, bob:  0.6, torso: 0.12, head: -0.03, thF: -0.38, shF: -0.28, thB:  0.46, shB: -0.24, aF: -0.86, fF:  0.12, aB: -0.48, fB:  0.20 },
      { t: 0.750, bob: -1.8, torso: 0.18, head:  0.02, thF:  0.14, shF: -0.54, thB:  0.06, shB: -0.20, aF: -0.74, fF:  0.08, aB: -0.22, fB:  0.26 },
      { t: 1.000, bob:  0.0, torso: 0.14, head: -0.04, thF:  0.46, shF: -0.24, thB: -0.38, shB: -0.28, aF: -0.82, fF:  0.10, aB: -0.42, fB:  0.22 }
    ]
  };

  const _poseScratch = {}, _poseAlt = {}, _poseBlend = {};
  function sampleTrack(frames, rawT, outObj) {
    const dst = outObj || _poseScratch;
    let t = rawT % 1;
    if (t < 0) t += 1;
    let a = frames[0], b = frames[frames.length - 1];
    for (let i = 0; i < frames.length - 1; i++) {
      if (t >= frames[i].t && t <= frames[i + 1].t) {
        a = frames[i]; b = frames[i + 1]; break;
      }
    }
    const span = Math.max(1e-5, b.t - a.t);
    const u = Math.max(0, Math.min(1, (t - a.t) / span));
    const e = u * u * (3 - 2 * u);
    for (const k in a) {
      if (k === 't') continue;
      dst[k] = a[k] + (b[k] - a[k]) * e;
    }
    return dst;
  }

  function blendPoses(a, b, t, outObj) {
    if (t <= 0.001) return a;
    if (t >= 0.999) return b;
    const dst = outObj || _poseBlend;
    for (const k in a) {
      const av = a[k];
      const bv = b[k] !== undefined ? b[k] : av;
      dst[k] = av + (bv - av) * t;
    }
    return dst;
  }

  const _ikOut = [0, 0];
  function solve2BoneUp(sx, sy, tx, ty, L1, L2, bendDir) {
    const dx = tx - sx, dy = ty - sy;
    const rawD = Math.hypot(dx, dy);
    const dist = Math.max(2, Math.min(L1 + L2 - 0.15, rawD));
    const ang = Math.atan2(dy, dx);
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
    const jAng = ang + (bendDir || -1) * Math.acos(cosA);
    _ikOut[0] = sx + Math.cos(jAng) * L1;
    _ikOut[1] = sy + Math.sin(jAng) * L1;
    return _ikOut;
  }

  const IS_MOB_PUPPET = typeof navigator !== 'undefined' && (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
    (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 960)
  );

  // Paint lids into the original silhouette once, before upload. A hit never
  // substitutes the unrelated pain/death drawings or changes the head pivot.
  function walkerEyes(img, lid) {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const g = canvas.getContext('2d');
    g.drawImage(img, 0, 0);
    g.scale(canvas.width/358, canvas.height/392);
    function eye(x,y,r,offset) {
      g.save(); g.translate(x,y); g.rotate(-.08);
      g.beginPath(); g.arc(0,0,r,0,Math.PI*2); g.clip();
      const light = g.createRadialGradient(-r*.21,-r*.22,r*.02,0,0,r);
      light.addColorStop(0,'#fff9c6'); light.addColorStop(.6,'#ffe066'); light.addColorStop(1,'#e49727');
      g.fillStyle=light; g.fillRect(-r,-r,r*2,r*2);
      g.fillStyle='#280e19'; g.beginPath(); g.ellipse(offset,1.3,r*.16,r*.185,0,0,Math.PI*2); g.fill();
      g.fillStyle='#fffee4'; g.beginPath(); g.arc(offset-1,-1.7,r*.056,0,Math.PI*2); g.fill();
      if (lid > 0) {
        const h = r*(2.2*lid-1), skin=g.createLinearGradient(0,-r,0,r);
        skin.addColorStop(0,'#605133');skin.addColorStop(.41,'#b3a267');skin.addColorStop(1,'#685234');
        g.fillStyle=skin; g.strokeStyle='#24141a';g.lineWidth=.11*r;
        g.beginPath();g.moveTo(-r,-r);g.lineTo(-r,h);
        g.quadraticCurveTo(0,h+r*.21,r,h-r*.16);g.lineTo(r,-r);g.fill();g.stroke();
        if (lid===1) {g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,r*.58,r,-r*.15);g.stroke();}
      }
      g.restore();
    }
    eye(194,197,41.4,-15); eye(55,225,30.5,-9);
    return canvas;
  }

  function poseFace(rec, opts, flinch) {
    const p = rec.tpl.parts;
    const bare = p.head_bare && opts.hasArmor === false;
    const isWalker = rec.tpl.id === 'ref_walker';
    const part = bare ? p.head_bare :
      isWalker && opts.fall > .48 ? p.head_dead :
      isWalker && flinch > .28 ? p.head_pain : p.head;
    rec.headM.geometry = bare ? p.head_bare.geo : p.head.geo;
    rec.headM.material = opts.useWhite ? part.whiteMat : part.frontMat;
    rec.headG.scale.set(1,1,1);
  }

  function makeTex(img, maxMobDim) {
    const T = global.THREE;
    let src = img;
    let isCanvas = false;
    if (IS_MOB_PUPPET && src) {
      const iw = src.naturalWidth || src.width || 0;
      const ih = src.naturalHeight || src.height || 0;
      const cap = maxMobDim || 216;
      const maxSide = Math.max(iw, ih);
      if (maxSide > cap && iw > 0 && ih > 0) {
        const sc = cap / maxSide;
        const dw = Math.max(2, Math.round(iw * sc));
        const dh = Math.max(2, Math.round(ih * sc));
        const c = document.createElement('canvas');
        c.width = dw;
        c.height = dh;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(src, 0, 0, dw, dh);
        src = c;
        isCanvas = true;
      }
    }
    // Some original transparent margins contain pure magenta RGB. A canvas
    // upload clears those hidden colours before interpolation builds mipmaps.
    if (!isCanvas && src && src.naturalWidth && src.naturalHeight) {
      const c = document.createElement('canvas');
      c.width=src.naturalWidth;c.height=src.naturalHeight;
      c.getContext('2d').drawImage(src,0,0);
      src=c;isCanvas=true;
    }
    const tex = isCanvas ? new T.CanvasTexture(src) : new T.Texture(src);
    tex.encoding = T.sRGBEncoding;
    const mip = !!global.SpineWebGL?.renderer?.capabilities?.isWebGL2;
    tex.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = mip;
    tex.needsUpdate = true;
    return tex;
  }

  function makeMat(tex, tintHex) {
    const T = global.THREE;
    const m = new T.MeshBasicMaterial({
      map: tex,
      color: tintHex !== undefined ? tintHex : 0xffffff,
      transparent: true,
      alphaTest: 0.03,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide
    });
    if (global.ArtLighting && global.ArtLighting.enhanceMaterial) {
      global.ArtLighting.enhanceMaterial(m);
    }
    return m;
  }

  // A short, warm highlight that preserves the painted contour and face.
  function makeWhiteFlashMat(tex) {
    const T = global.THREE;
    const m = new T.MeshBasicMaterial({
      color: 0xffffff, map: tex, transparent: true, alphaTest: 0.03,
      depthTest: false, depthWrite: false, side: T.DoubleSide
    });
    m.userData.impact = true;
    m.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'float tone = smoothstep(0.01, 0.42, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));',
        'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.79,.58), .018 + .145 * tone);'
      ].join('\n'));
    };
    m.customProgramCacheKey = () => 'zd_impact_66';
    return m;
  }

  function makeBoneStumpTex(bloodCol) {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 72;
    const g = c.getContext('2d');
    const isAcid = bloodCol && bloodCol.indexOf('84cc16') !== -1;
    g.translate(54, 36);
    // Ragged dark-crimson torn flesh & splatter shoulder cap (ZERO cartoon white dog-bone!)
    g.fillStyle = isAcid ? '#365314' : '#4c050d';
    g.strokeStyle = '#090b10';
    g.lineWidth = 4.5;
    g.beginPath();
    g.ellipse(0, 0, 18, 20, -0.15, 0, Math.PI * 2);
    g.arc(-16, -6, 10, 0, Math.PI * 2);
    g.arc(-19, 7, 9, 0, Math.PI * 2);
    g.arc(-8, 15, 7, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.fillStyle = bloodCol || '#dc2626';
    g.beginPath();
    g.ellipse(-2, -1, 12, 14, -0.15, 0, Math.PI * 2);
    g.arc(-14, -5, 6.5, 0, Math.PI * 2);
    g.arc(-16, 6, 5.5, 0, Math.PI * 2);
    g.arc(-30, -10, 4.2, 0, Math.PI * 2);
    g.arc(-28, 12, 3.8, 0, Math.PI * 2);
    g.fill();
    const T = global.THREE;
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    const mip = !!global.SpineWebGL?.renderer?.capabilities?.isWebGL2;
    tex.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = mip;
    tex.needsUpdate = true;
    return tex;
  }

  // Build rigid pivot-aligned PlaneGeometry in 100-unit character space (+Y UP!)
  // Supports explicit chunky (w, h) override OR aspect-preserving single dimension!
  function buildPartGeo(imgW, imgH, spec) {
    const T = global.THREE;
    const asp = imgW / Math.max(1, imgH);
    let drawW, drawH;
    if (spec.w !== undefined && spec.h !== undefined) {
      drawW = spec.w;
      drawH = spec.h;
    } else if (spec.w !== undefined) {
      drawW = spec.w;
      drawH = spec.w / asp;
    } else {
      drawH = spec.h;
      drawW = spec.h * asp;
    }
    const geo = new T.PlaneGeometry(drawW, drawH);
    if (spec.piv) {
      const cx = (0.5 - spec.piv[0]) * drawW;
      const cy = (spec.piv[1] - 0.5) * drawH;
      geo.translate(cx, cy, 0);
    }
    return { geo: geo, w: drawW, h: drawH };
  }

  // Spine 2D 18-Column Smooth 2-Bone Skinned Arm Mesh:
  // Bends ONE single hand-painted arm PNG cleanly at the elbow with ZERO black joint circle,
  // ZERO overlapping oval seam, and 100% rigid undistorted tactical glove!
  const ARM_COLS = IS_MOB_PUPPET ? 10 : 16;
  function createSkinnedArmGeo() {
    const T = global.THREE;
    const geo = new T.BufferGeometry();
    const numVerts = (ARM_COLS + 1) * 2;
    const pos = new Float32Array(numVerts * 3);
    const uv = new Float32Array(numVerts * 2);
    const idx = [];
    for (let i = 0; i <= ARM_COLS; i++) {
      const u = i / ARM_COLS;
      // Top vertex (v = 1 in Three.js texture coords = top of PNG)
      uv[(i * 2) * 2]     = u;
      uv[(i * 2) * 2 + 1] = 1.0;
      // Bottom vertex (v = 0 = bottom of PNG)
      uv[(i * 2 + 1) * 2]     = u;
      uv[(i * 2 + 1) * 2 + 1] = 0.0;
      if (i < ARM_COLS) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    return geo;
  }

  function updateSkinnedArmMesh(mesh, sx, sy, ex, ey, gx, gy, spec) {
    const posAttr = mesh.geometry.attributes.position;
    const arr = posAttr.array;
    const halfH = (spec.h || 8.8) * 0.5;
    const shU = spec.shU || 0.09;
    const wrU = spec.wrU || 0.72;
    const gripU = spec.gripU || 0.86;

    // Direction of upper arm (S->E) & forearm (E->G)
    const u1x = ex - sx, u1y = ey - sy;
    const L1 = Math.max(0.5, Math.hypot(u1x, u1y));
    const d1x = u1x / L1, d1y = u1y / L1;

    const u2x = gx - ex, u2y = gy - ey;
    const L2 = Math.max(0.5, Math.hypot(u2x, u2y));
    const d2x = u2x / L2, d2y = u2y / L2;

    // Wrist cuff sits slightly back along Bone 2 before the grip center
    const gloveSpan = Math.max(2.0, (1.0 - wrU) * (L1 + L2) / Math.max(0.3, gripU - shU));
    const gripBack = ((gripU - wrU) / Math.max(0.05, 1.0 - wrU)) * gloveSpan;
    const wcx = gx - d2x * gripBack;
    const wcy = gy - d2y * gripBack;

    // Control point slightly past elbow so the quadratic Bezier passes smoothly right over the elbow!
    const midX = (sx + wcx) * 0.5, midY = (sy + wcy) * 0.5;
    const cpx = ex + (ex - midX) * 0.24;
    const cpy = ey + (ey - midY) * 0.24;

    const capLen = (shU / Math.max(0.2, gripU - shU)) * (L1 + L2);

    for (let i = 0; i <= ARM_COLS; i++) {
      const u = i / ARM_COLS;
      let cx, cy, tx, ty;
      if (u <= shU) {
        const back = ((shU - u) / Math.max(0.01, shU)) * capLen;
        cx = sx - d1x * back;
        cy = sy - d1y * back;
        tx = d1x; ty = d1y;
      } else if (u <= wrU) {
        const t = (u - shU) / Math.max(0.01, wrU - shU);
        const omt = 1 - t;
        cx = omt * omt * sx + 2 * omt * t * cpx + t * t * wcx;
        cy = omt * omt * sy + 2 * omt * t * cpy + t * t * wcy;
        const dtx = 2 * omt * (cpx - sx) + 2 * t * (wcx - cpx);
        const dty = 2 * omt * (cpy - sy) + 2 * t * (wcy - cpy);
        const tl = Math.max(1e-4, Math.hypot(dtx, dty));
        tx = dtx / tl; ty = dty / tl;
      } else {
        // 100% rigid clenched hand-painted tactical glove (ZERO distortion!)
        const f = (u - wrU) / Math.max(0.01, 1.0 - wrU);
        cx = wcx + d2x * (f * gloveSpan);
        cy = wcy + d2y * (f * gloveSpan);
        tx = d2x; ty = d2y;
      }
      // Perpendicular upward normal (+Y up in Three.js world space)
      const nx = -ty, ny = tx;
      const topIdx = (i * 2) * 3;
      const botIdx = (i * 2 + 1) * 3;
      arr[topIdx]     = cx + nx * halfH;
      arr[topIdx + 1] = cy + ny * halfH;
      arr[topIdx + 2] = 0;
      arr[botIdx]     = cx - nx * halfH;
      arr[botIdx + 1] = cy - ny * halfH;
      arr[botIdx + 2] = 0;
    }
    posAttr.needsUpdate = true;
  }

  function setOrd(obj, ord) {
    if (obj) obj.renderOrder = ord;
  }

  // Worker v67. Shared painted pieces, individual ankle and elbow pivots.
  // Rectangles are texture coordinates; heights and joint lengths are in rig units.
  const workerAtlas = {
    face:  [4,10,439,493,42,.62,.818],
    vest:  [444,30,412,477,38,.51,.86],
    upper: [914,38,235,463,21.5,.51,.25],
    hand:  [1240,34,237,480,21,.69,.15],
    belt:  [10,620,450,295,15,.5,.5],
    thigh: [480,542,298,426,21.5,.57,.21],
    cuff:  [817,556,254,369,17,.57,.2],
    shoe:  [1106,659,416,305,14,.67,.34]
  };

  function loadWorker() {
    return new Promise(resolve => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        const parts = {};
        for (const [name,[x,y,w,h,height,u,v]] of Object.entries(workerAtlas)) {
          const image = document.createElement('canvas');
          image.width = w; image.height = h;
          image.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
          const tex = makeTex(image,288);
          const { geo } = buildPartGeo(w,h,{h:height,piv:[u,v]});
          parts[name] = {geo, front:makeMat(tex), back:makeMat(tex,0x939bb3), flash:makeWhiteFlashMat(tex)};
        }
        resolve(parts);
      };
      img.src = './assets/art_ref/ref_walker/worker.png?v=v67';
    });
  }

  function buildWorker(parts) {
    const T = global.THREE, root = new T.Group(), hip = new T.Group();
    root.add(hip);
    const layers = [];
    function piece(parent,name,far=false) {
      const p = parts[name], mat = far ? p.back : p.front;
      const mesh = new T.Mesh(p.geo,mat);
      mesh.frustumCulled = false;
      parent.add(mesh);
      layers.push({mesh,mat,flash:p.flash});
      return mesh;
    }
    function leg(far) {
      const thigh = piece(hip,'thigh',far);
      const cuff = piece(thigh,'cuff',far);
      const shoe = piece(cuff,'shoe',far);
      // The folded cuff covers the boot shaft.
      const bootLayer = layers.pop();
      layers.splice(layers.length-1,0,bootLayer);
      cuff.position.set(0,-13,0);
      shoe.position.set(0,-11,0);
      return {thigh,cuff,shoe};
    }
    const trunk = new T.Group();
    hip.add(trunk);
    function arm(far) {
      const upper = piece(trunk,'upper',far);
      upper.position.set(far ? -10 : 7.4,far ? 20 : 21,0);
      const hand = piece(upper,'hand',far);
      hand.position.set(-.65,-12.4,0);
      return {upper,hand};
    }
    const backLeg=leg(true), backArm=arm(true);
    piece(hip,'belt').position.y=1.5;
    const frontLeg=leg(false);
    piece(trunk,'vest');
    const head=piece(trunk,'face');
    const frontArm=arm(false);
    head.position.set(-5.4,27.3,0);
    return {root,hip,trunk,head,frontLeg,backLeg,frontArm,backArm,layers};
  }

  const smoothStep = (a,b,x) => {
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };

  // During stance the foot moves exactly against the distance travelled.
  // During swing the heel lifts and the knee leads. Solve the two rigid bones
  // separately so flexing the ankle never stretches the trouser texture.
  function plantLeg(leg, phase, side, move, lift, wind, reach, fall, limp) {
    const swing = phase >= .5;
    const u = swing ? (phase-.5)*2 : phase*2;
    const arc = swing ? Math.sin(Math.PI*u) : 0;
    const stride = swing ? 11*Math.cos(Math.PI*u) : 22*u-11;
    const planted = side*(8+wind*3+reach*5);
    const heel = arc*move;
    const footX = planted*(1-move) + (stride+side*2)*move;
    const dx = footX-side*3 + reach*5-wind*2;
    const dy = lift-8.5-heel*5.3-fall*3;
    const d = Math.min(23.99,Math.max(3,Math.hypot(dx,dy)));
    const theta = Math.atan2(dx,dy);
    const thigh = theta-Math.acos((d*d+48)/(26*d));
    const shin = theta+Math.acos((d*d-48)/(22*d));
    leg.thigh.position.set(side*3,0,0);
    leg.thigh.rotation.z = thigh - fall*.62;
    leg.cuff.visible = !limp;
    leg.cuff.rotation.z = shin-thigh;
    leg.shoe.rotation.z = -shin+heel*(.35+.32*Math.cos(Math.PI*u))-.06;
  }

  function queueWorker(puppet,sp,o) {
    const rec = puppet._acquire('worker67', () => buildWorker(puppet._worker));
    const scale = (o.height || 235)*.00885*(o.scaleVar || 1);
    const dir=o.flipX || 1, time=o.time || 0, seed=o.phaseSeed || 0;
    const fall=o.fall || 0, hit=o.flinch || 0;
    const attack=o.attackLunge ? 1-o.attackLunge : 0;
    const wind=smoothStep(0,.39,attack)*(1-smoothStep(.39,.58,attack));
    const reach=smoothStep(.39,.58,attack)*(1-smoothStep(.63,1,attack));
    const move=(o.moveBlend ?? (o.moving?1:0))*(1-fall)*(1-wind)*(1-reach);
    const cycle = o.walkDistance == null ? (o.stridePhase || 0)/(2*Math.PI)
      : o.walkDistance/(44*scale)+seed/(Math.PI*2);
    const phase=cycle-Math.floor(cycle), a=phase*2*Math.PI;
    const sway=Math.cos(a)*move, breath=Math.sin(time*2.7+seed)*(1-move);
    const lift=29.2+move*(-.6-1.6*Math.cos(2*a))-.9*wind-3.1*reach-1.6*hit-9*fall;
    const order=(o.zOrder!==undefined?100+o.zOrder:120+(++sp._drawSeq))*30;
    for(let i=0;i<rec.layers.length;i++) {
      const l=rec.layers[i];
      l.mesh.renderOrder=order+i;
      l.mesh.material=o.useWhite?l.flash:l.mat;
    }
    const angle=-(o.fallDir || dir)*(o.collapseRot || 0);
    rec.root.position.set(o.x-(sp._cameraX||0),sp.viewH-o.y-(o.riseFrac||0)*scale*70+fall*17*scale,0);
    rec.root.rotation.z=angle-(o.launchRot||0);
    rec.root.scale.set(dir*scale,scale,1);
    rec.hip.position.set(2*wind-5*reach+hit*2,lift,0);
    plantLeg(rec.frontLeg,phase,1,move,lift,wind,reach,fall,false);
    plantLeg(rec.backLeg,(phase+.5)%1,-1,move,lift,wind,reach,fall,!!o.legCrippled);
    rec.trunk.rotation.z=.16+.033*Math.sin(a*2)*move+.024*breath-.33*wind+.355*reach-.47*hit-.2*fall;
    rec.head.visible=!o.headless;
    rec.head.rotation.z=-.12+.043*Math.sin(a*2-.82)*move-.029*breath+.12*wind-.25*reach-.23*hit;
    rec.frontArm.upper.visible=!o.armLost;
    rec.frontArm.upper.rotation.z=.09+.39*sway+.045*breath+1.48*wind-1.47*reach+.43*hit-.78*fall;
    rec.frontArm.hand.rotation.z=-.45-.12*Math.sin(a)*move-1.95*wind-.15*reach;
    rec.backArm.upper.rotation.z=-.52-.27*sway-.053*breath-.29*wind-1.59*reach-.68*hit+.42*fall;
    rec.backArm.hand.rotation.z=-.54+.12*Math.sin(a)*move+.19*reach;
  }


  const ZDPuppet = {
    ready: false,
    _templates: {},
    _pools: {},
    _poolCursor: {},
    _boneStumpMats: {},

    _buildDerivedVariants() {
      if (this._templates.runner && !this._templates.leaper) {
        const rTpl = this._templates.runner;
        const lParts = {};
        Object.keys(rTpl.parts).forEach((p) => {
          const src = rTpl.parts[p];
          lParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xd8b4fe),
            backMat: makeMat(src.frontMat.map, 0x9b7cc4),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        if (!this._boneStumpMats['#a855f7']) this._boneStumpMats['#a855f7'] = makeMat(makeBoneStumpTex('#a855f7'));
        this._templates.leaper = { id: 'leaper', rig: rTpl.rig, parts: lParts, stumpMat: this._boneStumpMats['#a855f7'] };
      }
      if (this._templates.butcher && !this._templates.alpha_butcher) {
        const bTpl = this._templates.butcher;
        const aParts = {};
        Object.keys(bTpl.parts).forEach((p) => {
          const src = bTpl.parts[p];
          aParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xfca5a5),
            backMat: makeMat(src.frontMat.map, 0xc08497),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        this._templates.alpha_butcher = { id: 'alpha_butcher', rig: bTpl.rig, parts: aParts, stumpMat: bTpl.stumpMat };
      }
      if (this._templates.overlord && !this._templates.colossus) {
        const oTpl = this._templates.overlord;
        const cParts = {};
        Object.keys(oTpl.parts).forEach((p) => {
          const src = oTpl.parts[p];
          cParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xffffff),
            backMat: makeMat(src.frontMat.map, 0xa8b2c4),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        this._templates.colossus = { id: 'colossus', rig: oTpl.rig, parts: cParts, stumpMat: oTpl.stumpMat };
      }
      if (this._templates.firefighter && !this._templates.fire_chief) {
        const fTpl = this._templates.firefighter;
        const fcParts = {};
        Object.keys(fTpl.parts).forEach((p) => {
          const src = fTpl.parts[p];
          fcParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xfecaca),
            backMat: makeMat(src.frontMat.map, 0xb91c1c),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        const fcRig = Object.assign({}, fTpl.rig, { isBossRig: true, track: 'boss_cleave' });
        this._templates.fire_chief = { id: 'fire_chief', rig: fcRig, parts: fcParts, stumpMat: fTpl.stumpMat };
      }
      if (!this._templates.crawler && this._templates.walker) {
        this._templates.crawler = this._templates.walker;
      }
      // Derived Remaster Variants so leaper & fire_chief NEVER fall back to old chibi sprites!
      if (this._templates.ref_runner && !this._templates.ref_leaper) {
        const rr = this._templates.ref_runner;
        const rlParts = {};
        Object.keys(rr.parts).forEach((p) => {
          const src = rr.parts[p];
          rlParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xd8b4fe),
            backMat: makeMat(src.frontMat.map, 0x8b6eb8),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        if (!this._boneStumpMats['#a855f7']) this._boneStumpMats['#a855f7'] = makeMat(makeBoneStumpTex('#a855f7'));
        this._templates.ref_leaper = { id: 'ref_leaper', rig: rr.rig, parts: rlParts, stumpMat: this._boneStumpMats['#a855f7'] };
      }
      if (this._templates.ref_firefighter && !this._templates.ref_fire_chief) {
        const rf = this._templates.ref_firefighter;
        const rfcParts = {};
        Object.keys(rf.parts).forEach((p) => {
          const src = rf.parts[p];
          rfcParts[p] = {
            geo: src.geo, w: src.w, h: src.h,
            frontMat: makeMat(src.frontMat.map, 0xfecaca),
            backMat: makeMat(src.frontMat.map, 0x993333),
            whiteMat: makeWhiteFlashMat(src.frontMat.map)
          };
        });
        const rfcRig = Object.assign({}, rf.rig, { isBossRig: true, refScale: 1.0, track: 'boss_cleave' });
        this._templates.ref_fire_chief = { id: 'ref_fire_chief', rig: rfcRig, parts: rfcParts, stumpMat: rf.stumpMat };
      }
    },

    _buildCharTemplate(cid, imgs) {
      if (!global.THREE || this._templates[cid]) return;
      const rig = CHAR_RIGS[cid];
      if (!rig) return;
      // Optional head_* facial expressions never block core template creation if a single variant misses!
      const ok = rig.partsList.every((p) => (p.indexOf('head_') === 0 && p !== 'head_bare') ? true : !!imgs[p]);
      if (!ok) return;
      const bCol = rig.blood || '#dc2626';
      if (!this._boneStumpMats[bCol]) this._boneStumpMats[bCol] = makeMat(makeBoneStumpTex(bCol));

      const parts = {};
      rig.partsList.forEach((p) => {
        let img = imgs[p];
        if (cid === 'ref_walker' && (p === 'head' || p === 'head_pain' || p === 'head_dead')) {
          img = walkerEyes(imgs.head, p === 'head' ? 0 : p === 'head_pain' ? .34 : 1);
        }
        if (!img) return;
        const tex = makeTex(img, rig.isBossRig ? 360 : rig.isRefRig ? 288 : 216);
        const spec = rig[p] || (p.indexOf('head_') === 0 ? rig.head : null);
        const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        // Narrow the jacket, retaining the old height and the painted shoulder coordinates.
        const gInfo = buildPartGeo(cid === 'ref_alex' && p === 'torso' ? w*.927 : w, h, spec);
        parts[p] = {
          geo: gInfo.geo,
          w: gInfo.w,
          h: gInfo.h,
          frontMat: makeMat(tex, 0xffffff),
          backMat: makeMat(tex, cid === 'alex' || cid === 'vika' || cid === 'viktor' ? 0x9aa6be : 0xb6bfd4),
          whiteMat: makeWhiteFlashMat(tex, !!rig.isRefRig)
        };
      });
      // UV centres of the painted sleeve openings on each torso, measured
      // before rotation. Keep the socket in torso space for every pose.
      const socket = {
        ref_alex: [.143,.314], ref_walker: [.847,.33], ref_runner: [.785,.35],
        ref_scientist: [.85,.32], ref_bucket: [.828,.36], ref_exploder: [.85,.283],
        ref_spitter: [.853,.336], ref_riot: [.838,.424], ref_tank: [.845,.356],
        ref_hazmat: [.845,.36], ref_screamer: [.798,.254], ref_firefighter: [.839,.365],
        ref_raider: [.863,.311]
      }[cid];
      let boundRig = rig;
      if (socket && parts.torso) {
        const [u,v] = rig.torso.piv;
        const shF = [(socket[0]-u) * parts.torso.w, (v-socket[1]) * parts.torso.h];
        boundRig = { ...rig, torso: { ...rig.torso, shF } };
      }
      this._templates[cid] = { id: cid, rig: boundRig, parts: parts, stumpMat: this._boneStumpMats[bCol] };
      this._buildDerivedVariants();
      if (global.ArtCharMaterials && global.ArtCharMaterials.hdActive) {
        global.ArtCharMaterials.applyToLoadedPuppets(true);
      }
    },

    _loadCharRig(cid, onPartTick) {
      const baseCid = (cid === 'leaper') ? 'runner'
        : (cid === 'alpha_butcher' ? 'butcher'
          : (cid === 'colossus' ? 'overlord'
            : (cid === 'fire_chief' ? 'firefighter' : cid)));
      if (!CHAR_RIGS[baseCid] || this._templates[baseCid]) {
        this._buildDerivedVariants();
        return Promise.resolve();
      }
      if (!this._rigLoading) this._rigLoading = {};
      if (this._rigLoading[baseCid]) return this._rigLoading[baseCid];
      const imgs = {};
      const rigDef = CHAR_RIGS[baseCid];
      const plist = rigDef.partsList;
      const basePath = rigDef.assetDir || ('./assets/parts/' + baseCid + '/');
      const vTag = rigDef.isRefRig ? '?v=v61' : '?v=v51';
      const p = Promise.all(plist.map((pname) => new Promise((resolve) => {
        const done = () => { if (onPartTick) onPartTick(); resolve(); };
        if (rigDef.role === 'zombie' && /^head_(attack|pain|dead)$/.test(pname)) {
          done(); return;
        }
        const img = new Image();
        img.onload = () => { imgs[pname] = img; done(); };
        img.onerror = done;
        img.src = basePath + pname + '.png' + vTag;
      }))).then(() => {
        delete this._rigLoading[baseCid];
        this._buildCharTemplate(baseCid, imgs);
      });
      this._rigLoading[baseCid] = p;
      return p;
    },

    preloadAll(onProgress) {
      const allIds = Object.keys(CHAR_RIGS).filter((k) => !CHAR_RIGS[k].isRefRig);
      const st = (global.SaveManager && global.SaveManager.state) ? global.SaveManager.state : null;
      const selSurv = (st && st.selectedSurvivor) || 'alex';
      const curDay = (st && st.unlockedDay) || 1;
      // Fast Critical-Path Rigs: Hero + Prologue & Day N enemies (cuts cold-start boot ~3x!)
      const critSet = curDay === 1 ? {alex:true,walker:true,runner:true} : { alex: true, walker: true, runner: true, hazmat: true, screamer: true, hound_z: true, overlord: true };
      critSet[selSurv] = true;
      if (st && st.hasCyberDog) critSet.dog = true;
      if (global.GameData && global.GameData.getDayMissions) {
        (global.GameData.getDayMissions(curDay) || []).forEach((m) => {
          (m.pool || []).forEach((z) => {
            const zk = this._resolveZombieKey(z);
            if (CHAR_RIGS[zk]) critSet[zk] = true;
          });
          if (m.bossId) {
            const bk = this._resolveZombieKey(m.bossId);
            if (CHAR_RIGS[bk]) critSet[bk] = true;
            if (bk === 'alpha_butcher') critSet.butcher = true;
            if (bk === 'fire_chief') critSet.firefighter = true;
          }
          if (m.featuredElite) {
            const ek = this._resolveZombieKey(m.featuredElite);
            if (CHAR_RIGS[ek]) critSet[ek] = true;
          }
        });
      }
      const critIds = allIds.filter((cid) => !!critSet[cid]);
      this._deferredCharIds = allIds.filter((cid) => !critSet[cid]);

      let total = 0;
      let done = 0;
      critIds.forEach((cid) => { total += CHAR_RIGS[cid].partsList.length; });
      const tick = () => {
        done++;
        if (onProgress && total > 0) onProgress(done / total);
      };

      const worker = loadWorker().then(parts => { this._worker = parts; });
      return Promise.all([worker, ...critIds.map((cid) => this._loadCharRig(cid, tick))]).then(() => {
        this._buildDerivedVariants();
        this.ready = Object.keys(this._templates).length > 0;
        if (onProgress) onProgress(1);
      });
    },

    preloadRemaining() {
      if (!this._deferredCharIds || !this._deferredCharIds.length) return;
      const list = this._deferredCharIds.slice();
      this._deferredCharIds = [];
      let idx = 0;
      const pump = () => {
        if (idx >= list.length) return;
        // Pause non-essential background rig streaming during live combat (prevents periodic frame hitches!)
        if (global.GameEngine && global.GameEngine.active) {
          setTimeout(pump, 1500);
          return;
        }
        const cid = list[idx++];
        this._loadCharRig(cid, null).then(() => setTimeout(pump, 75));
      };
      pump();
      pump();
    },

    _isArtRemasterOn() {
      const eng = global.GameEngine;
      if (!eng) return false;
      if (eng.biomeKey === 'art_test') return true;
      return !!(global.ArtRemaster && global.ArtRemaster.isActive(eng));
    },

    _resolveHeroKey(heroId) {
      const base = (heroId || 'alex').replace('hero_', '').replace('_body', '');
      const isArtTest = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
      if (this._isArtRemasterOn() && (base === 'alex' || isArtTest) && this._templates.ref_alex) {
        return 'ref_alex';
      }
      return base;
    },

    _resolveZombieKey(typeKey) {
      let k = String(typeKey || 'walker').replace(/^z_/, '').replace(/^boss_/, '');
      if (k === 'toxic') k = 'spitter';
      if (k === 'crawler') k = 'walker';
      if (this._isArtRemasterOn() && this._templates['ref_' + k]) {
        return 'ref_' + k;
      }
      return k;
    },

    hasHero(heroId) {
      if (!this.ready) return false;
      const id = this._resolveHeroKey(heroId);
      return !!(this._templates[id] && this._templates[id].rig.role === 'hero');
    },

    hasZombie(typeKey) {
      if (!this.ready) return false;
      const k = this._resolveZombieKey(typeKey);
      return !!(this._templates[k] && (this._templates[k].rig.role === 'zombie' || this._templates[k].rig.role === 'hound_z' || this._templates[k].rig.role === 'crawler'));
    },

    hasMech() {
      return !!(this.ready && this._templates.mech);
    },

    hasDog() {
      return !!(this.ready && this._templates.dog);
    },

    beginFrame() {
      if (this._activeRoots && this._activeRoots.length) {
        for (let i = 0; i < this._activeRoots.length; i++) {
          this._activeRoots[i].visible = false;
        }
        this._activeRoots.length = 0;
      }
      const keys = this._poolKeys;
      if (!keys) return;
      for (let ki = 0; ki < keys.length; ki++) {
        this._poolCursor[keys[ki]] = 0;
      }
    },

    updateActiveMatrices() {
      const ar = this._activeRoots;
      if (!ar) return;
      for (let i = 0; i < ar.length; i++) {
        ar[i].updateMatrixWorld(true);
      }
    },

    _acquire(poolKey, factory) {
      const sp = global.SpineWebGL;
      if (!sp || !sp.scene) return null;
      if (!this._pools[poolKey]) {
        this._pools[poolKey] = [];
        if (!this._poolKeys) this._poolKeys = [];
        this._poolKeys.push(poolKey);
      }
      const cur = this._poolCursor[poolKey] || 0;
      this._poolCursor[poolKey] = cur + 1;
      let rec = this._pools[poolKey][cur];
      if (!rec) {
        rec = factory();
        sp.scene.add(rec.root);
        this._pools[poolKey][cur] = rec;
      }
      rec.root.visible = true;
      if (!this._activeRoots) this._activeRoots = [];
      this._activeRoots.push(rec.root);
      sp._usedCount++;
      return rec;
    },

    _createPuppetInst(tpl) {
      const T = global.THREE;
      const P = tpl.parts;
      const rig = tpl.rig;
      const dir = rig.nativeDir;

      const root = new T.Group();
      const pelvis = new T.Group();
      root.add(pelvis);

      // Back Leg (hip -> thighB -> knee -> shinB)
      const thighBG = new T.Group();
      const thighBM = new T.Mesh(P.thigh.geo, P.thigh.backMat); thighBM.frustumCulled = false;
      thighBG.add(thighBM);
      const shinBG = new T.Group(); shinBG.position.set(0, -rig.thigh.boneLen, 0);
      const shinBM = new T.Mesh(P.shin.geo, P.shin.backMat); shinBM.frustumCulled = false;
      shinBG.add(shinBM);
      thighBG.add(shinBG);
      pelvis.add(thighBG);

      // Front Leg (hip -> thighF -> knee -> shinF)
      const thighFG = new T.Group();
      const thighFM = new T.Mesh(P.thigh.geo, P.thigh.frontMat); thighFM.frustumCulled = false;
      thighFG.add(thighFM);
      const shinFG = new T.Group(); shinFG.position.set(0, -rig.thigh.boneLen, 0);
      const shinFM = new T.Mesh(P.shin.geo, P.shin.frontMat); shinFM.frustumCulled = false;
      shinFG.add(shinFM);
      thighFG.add(shinFG);
      pelvis.add(thighFG);

      // Torso -> Head + Back Arm + Front Arm (+ Shield for Riot!)
      const torsoG = new T.Group();
      const torsoM = new T.Mesh(P.torso.geo, P.torso.frontMat); torsoM.frustumCulled = false;
      torsoG.add(torsoM);
      pelvis.add(torsoG);

      const headG = new T.Group();
      headG.position.set(rig.torso.neck[0], rig.torso.neck[1], 0);
      const headM = new T.Mesh(P.head.geo, P.head.frontMat); headM.frustumCulled = false;
      headG.add(headM);
      torsoG.add(headG);

      // Back & Front Arms:
      // Heroes use Spine 2D continuous 18-column 2-bone skinned single-piece arm mesh (ZERO black elbow/shoulder plugs!)
      // Zombies keep rigid 2-segment modular arms + detachable shield/stump.
      let armBG = null, armBM = null, foreBG = null, foreBM = null;
      let armFG = null, armFM = null, foreFG = null, foreFM = null, shieldM = null;
      if (P.arm_full) {
        armBM = new T.Mesh(createSkinnedArmGeo(), P.arm_full.backMat);
        armBM.frustumCulled = false;
        pelvis.add(armBM);
        armFM = new T.Mesh(createSkinnedArmGeo(), P.arm_full.frontMat);
        armFM.frustumCulled = false;
        pelvis.add(armFM);
      } else if (rig.isOnePieceArm) {
        const frontArmPart = P.arm_cleaver_1p || P.arm_baton_1p || P.arm_weapon_1p;
        const backArmPart = P.arm_back_1p || frontArmPart;
        armBG = new T.Group();
        armBG.position.set(rig.torso.shB[0], rig.torso.shB[1], 0);
        armBM = new T.Mesh(backArmPart.geo, backArmPart.backMat); armBM.frustumCulled = false;
        if (rig.hideBackArm) armBM.visible = false;
        armBG.add(armBM);
        torsoG.add(armBG);

        armFG = new T.Group();
        armFG.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
        armFM = new T.Mesh(frontArmPart.geo, frontArmPart.frontMat); armFM.frustumCulled = false;
        armFG.add(armFM);
        if (P.shield) {
          shieldM = new T.Mesh(P.shield.geo, P.shield.frontMat);
          shieldM.frustumCulled = false;
          shieldM.position.set(-14.5, 16.0, 0);
          torsoG.add(shieldM);
        }
        torsoG.add(armFG);
      } else {
        armBG = new T.Group();
        armBG.position.set(rig.torso.shB[0], rig.torso.shB[1], 0);
        armBM = new T.Mesh(P.arm_upper.geo, P.arm_upper.backMat); armBM.frustumCulled = false;
        armBG.add(armBM);
        const backForePart = P.arm_fore_back || P.arm_fore;
        if (backForePart) {
          foreBG = new T.Group(); foreBG.position.set(dir * rig.arm_upper.boneLen, 0, 0);
          foreBM = new T.Mesh(backForePart.geo, backForePart.backMat); foreBM.frustumCulled = false;
          foreBG.add(foreBM);
          armBG.add(foreBG);
        }
        torsoG.add(armBG);

        armFG = new T.Group();
        armFG.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
        armFM = new T.Mesh(P.arm_upper.geo, P.arm_upper.frontMat); armFM.frustumCulled = false;
        armFG.add(armFM);
        if (P.arm_fore) {
          foreFG = new T.Group(); foreFG.position.set(dir * rig.arm_upper.boneLen, 0, 0);
          foreFM = new T.Mesh(P.arm_fore.geo, P.arm_fore.frontMat); foreFM.frustumCulled = false;
          foreFG.add(foreFM);
          armFG.add(foreFG);
        }
        if (P.shield) {
          shieldM = new T.Mesh(P.shield.geo, P.shield.frontMat);
          shieldM.frustumCulled = false;
          shieldM.position.set(-14.5, 16.0, 0);
          torsoG.add(shieldM);
        }
        torsoG.add(armFG);
      }

      // Shared geometry instances to avoid duplicate GPU VBO allocations across pooled zombies/heroes
      if (!this._sharedStumpGeo) this._sharedStumpGeo = new T.PlaneGeometry(18, 12);
      if (!this._sharedUnitGeo) this._sharedUnitGeo = new T.PlaneGeometry(1, 1);

      // Bloody bone stump for zombie arm dismemberment!
      const stumpM = new T.Mesh(this._sharedStumpGeo, tpl.stumpMat);
      stumpM.frustumCulled = false;
      stumpM.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
      stumpM.visible = false;
      torsoG.add(stumpM);

      // Weapon meshes for Heroes
      let weapM = null, weapMat = null, dualWeapM = null, dualWeapMat = null;
      if (rig.role === 'hero') {
        weapMat = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide });
        if (global.ArtLighting && global.ArtLighting.enhanceMaterial) global.ArtLighting.enhanceMaterial(weapMat);
        weapM = new T.Mesh(this._sharedUnitGeo, weapMat);
        weapM.frustumCulled = false;
        pelvis.add(weapM);

        dualWeapMat = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide });
        if (global.ArtLighting && global.ArtLighting.enhanceMaterial) global.ArtLighting.enhanceMaterial(dualWeapMat);
        dualWeapM = new T.Mesh(this._sharedUnitGeo, dualWeapMat);
        dualWeapM.frustumCulled = false;
        pelvis.add(dualWeapM);
      }

      return {
        root: root, pelvis: pelvis, tpl: tpl,
        thighBG: thighBG, thighBM: thighBM, shinBG: shinBG, shinBM: shinBM,
        thighFG: thighFG, thighFM: thighFM, shinFG: shinFG, shinFM: shinFM,
        torsoG: torsoG, torsoM: torsoM, headG: headG, headM: headM,
        armBG: armBG, armBM: armBM, foreBG: foreBG, foreBM: foreBM,
        armFG: armFG, armFM: armFM, foreFG: foreFG, foreFM: foreFM,
        shieldM: shieldM, stumpM: stumpM, weapM: weapM, weapMat: weapMat,
        dualWeapM: dualWeapM, dualWeapMat: dualWeapMat, isWhite: false
      };
    },

    _setFlash(rec, useWhite) {
      if (rec.isWhite === useWhite) return;
      rec.isWhite = useWhite;
      const P = rec.tpl.parts;
      rec.thighBM.material = useWhite ? P.thigh.whiteMat : P.thigh.backMat;
      rec.shinBM.material  = useWhite ? P.shin.whiteMat  : P.shin.backMat;
      rec.thighFM.material = useWhite ? P.thigh.whiteMat : P.thigh.frontMat;
      rec.shinFM.material  = useWhite ? P.shin.whiteMat  : P.shin.frontMat;
      rec.torsoM.material  = useWhite ? P.torso.whiteMat : P.torso.frontMat;
      rec.headM.material   = useWhite ? P.head.whiteMat  : P.head.frontMat;
      if (P.arm_full) {
        rec.armBM.material = useWhite ? P.arm_full.whiteMat : P.arm_full.backMat;
        rec.armFM.material = useWhite ? P.arm_full.whiteMat : P.arm_full.frontMat;
      } else if (rec.tpl.rig.isOnePieceArm) {
        const fPart = P.arm_cleaver_1p || P.arm_baton_1p || P.arm_weapon_1p;
        const bPart = P.arm_back_1p || fPart;
        rec.armBM.material = useWhite ? bPart.whiteMat : bPart.backMat;
        rec.armFM.material = useWhite ? fPart.whiteMat : fPart.frontMat;
      } else {
        rec.armBM.material = useWhite ? P.arm_upper.whiteMat : P.arm_upper.backMat;
        rec.armFM.material = useWhite ? P.arm_upper.whiteMat : P.arm_upper.frontMat;
        const bFore = P.arm_fore_back || P.arm_fore;
        if (rec.foreBM && bFore) rec.foreBM.material = useWhite ? bFore.whiteMat : bFore.backMat;
        if (rec.foreFM && P.arm_fore) rec.foreFM.material = useWhite ? P.arm_fore.whiteMat : P.arm_fore.frontMat;
      }
      if (rec.shieldM && P.shield)  rec.shieldM.material = useWhite ? P.shield.whiteMat : P.shield.frontMat;
    },

    _calcMinSoleY(rig, thF, shF, thB, shB, dir) {
      const L1 = rig.thigh.boneLen;
      const L2 = rig.shin.soleDrop;
      const soleY = (hipY, th, sh) => {
        const a1 = dir * th;
        const a2 = a1 + dir * sh;
        const ky = hipY - L1 * Math.cos(a1);
        // Heel and toe bound the contact, not just the ankle centre.
        const end = Math.sin(a2) * rig.shin.w;
        const toe = end < 0 ? rig.shin.piv[0] : 1 - rig.shin.piv[0];
        return ky - L2 * Math.cos(a2) - Math.abs(end) * toe * .64;
      };
      return Math.min(soleY(rig.torso.hipF[1], thF, shF), soleY(rig.torso.hipB[1], thB, shB));
    },

    _poseSkinnedHeroArm(rig, armMesh, torsoG, shLocal, targetPelvisX, targetPelvisY, bendDir) {
      const tRot = torsoG.rotation.z;
      const cT = Math.cos(tRot), sT = Math.sin(tRot);
      const sx = torsoG.position.x + shLocal[0] * cT - shLocal[1] * sT;
      const sy = torsoG.position.y + shLocal[0] * sT + shLocal[1] * cT;

      const spec = rig.arm_full;
      const baseL1 = spec.L1 || 9.8;
      const baseL2 = spec.L2 || 11.4;
      const rawD = Math.hypot(targetPelvisX - sx, targetPelvisY - sy);
      const maxR = baseL1 + baseL2;
      if (rig.isRefRig && rawD > maxR * 1.14) {
        const reach = maxR * 1.14 / rawD;
        targetPelvisX = sx + (targetPelvisX - sx) * reach;
        targetPelvisY = sy + (targetPelvisY - sy) * reach;
      }
      const stretch = Math.max(1, Math.min(1.14, rawD / maxR));
      const L1 = baseL1 * stretch, L2 = baseL2 * stretch;

      const [ex, ey] = solve2BoneUp(sx, sy, targetPelvisX, targetPelvisY, L1, L2, bendDir);
      updateSkinnedArmMesh(armMesh, sx, sy, ex, ey, targetPelvisX, targetPelvisY, spec);
    },

    _poseSkinnedHeroArmFK(rig, armMesh, torsoG, shLocal, a1Rel, a2Rel) {
      const tRot = torsoG.rotation.z;
      const cT = Math.cos(tRot), sT = Math.sin(tRot);
      const sx = torsoG.position.x + shLocal[0] * cT - shLocal[1] * sT;
      const sy = torsoG.position.y + shLocal[0] * sT + shLocal[1] * cT;
      const spec = rig.arm_full;
      const L1 = spec.L1 || 9.8;
      const L2 = spec.L2 || 11.4;
      const a1 = tRot + a1Rel;
      const a2 = a1 + a2Rel;
      const ex = sx + Math.cos(a1) * L1;
      const ey = sy + Math.sin(a1) * L1;
      const gx = ex + Math.cos(a2) * L2;
      const gy = ey + Math.sin(a2) * L2;
      updateSkinnedArmMesh(armMesh, sx, sy, ex, ey, gx, gy, spec);
    },

    // ========================================================================
    // 1. ALL 3 MODULAR KEYFRAME HEROES (Alex, Vika, Viktor — 0 Sausage Arms!)
    // ========================================================================
    queueHero(heroId, opts) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready) return;
      const id = this._resolveHeroKey(heroId);
      let tpl = this._templates[id];
      if (!tpl) {
        this._loadCharRig(id, null);
        tpl = this._templates.alex;
      }
      if (!tpl) return;

      const rec = this._acquire('zdp_hero_' + (tpl.id || id), () => this._createPuppetInst(tpl));
      if (!rec) return;
      const rig = tpl.rig;
      const dir = rig.nativeDir;
      const targetH = opts.height || 242;
      const sc = (targetH * (rig.isRefRig ? 0.88 : 1.0)) / 100.0;
      const flipX = opts.flipX || 1;
      const moving = !!opts.moving;
      const stride = opts.stridePhase || 0;
      const isAir = (opts.jumpZ || 0) > 5;
      const time = opts.time || 0;
      const player = opts.player;
      const firing = !!(player && player.muzzleFlash > 0);
      const recoil = opts.recoil || 0;
      const meleeSwing = (player && player.meleeSwing) || 0;

      const sx = opts.x - (sp._cameraX || 0);
      const sy = sp.viewH - opts.y;
      const baseOrd = ((opts.zOrder !== undefined ? (100 + opts.zOrder) : (120 + (++sp._drawSeq))) * 30);

      const wid = player ? player.activeWeaponId : null;
      const ws = WEAPON_SPECS[wid || 'pistol'] || WEAPON_SPECS.pistol;
      const wStatsPre = (player && global.GameData && global.GameData.getWeaponStats) ? global.GameData.getWeaponStats(wid) : null;
      const isDualNow = !!(ws.dual || (wStatsPre && wStatsPre.dualWield));
      const isPistol = (wid === 'pistol' || wid === 'deagle');
      const isHeavyGun = (wid === 'deagle' || wid === 'shotgun' || wid === 'doublebarrel' || wid === 'spas12' || wid === 'sniper' || wid === 'rpg' || wid === 'railgun' || wid === 'minigun');
      const shotActive = !!(player && !ws.meleeSwing && !player.reloading && (firing || (player.shotIdleTimer || 0) > 0 || (player.shotKickAnim || 0) > 0 || (player.gunSpinTimer || 0) > 0 || (player.jumpShotTimer || 0) > 0));
      const alex = id === 'ref_alex' || id === 'alex';
      const shotStance = (player && shotActive && !alex) ? (player.shotStanceIdx || 0) : 0;
      // Pistol grip mode: 'two' (Stance 0/3), 'far' (Stance 1 one-hand swagger), 'near' (Stance 2 cross-hand swap!)
      const pistolGripMode = (isPistol && player && !player.reloading && shotActive)
        ? (shotStance === 2 ? 'near' : (shotStance === 1 ? 'far' : 'two'))
        : 'two';

      // Dynamic Layer Ordering (supports seamless Pistol Hand-Swap between Far & Near hands!)
      setOrd(rec.shinBM,    baseOrd + 1);
      setOrd(rec.thighBM,   baseOrd + 2);
      if ((ws.oneHand || pistolGripMode === 'far') && player) {
        setOrd(rec.weapM,     baseOrd + 5);
        setOrd(rec.armBM,     baseOrd + 6);
        setOrd(rec.foreBM,    baseOrd + 6);
        setOrd(rec.dualWeapM, baseOrd + 4);
      } else if (pistolGripMode === 'near' && player) {
        setOrd(rec.armBM,     baseOrd + 4);
        setOrd(rec.foreBM,    baseOrd + 5);
        setOrd(rec.dualWeapM, baseOrd + 6);
        setOrd(rec.weapM,     baseOrd + 19);
      } else {
        setOrd(rec.armBM,     baseOrd + 4);
        setOrd(rec.foreBM,    baseOrd + 5);
        setOrd(rec.dualWeapM, baseOrd + 6);
        setOrd(rec.weapM,     baseOrd + 18);
      }
      setOrd(rec.shinFM,    baseOrd + 8);
      setOrd(rec.thighFM,   baseOrd + 9);
      setOrd(rec.torsoM,    baseOrd + 12);
      setOrd(rec.headM,     baseOrd + 15);
      setOrd(rec.armFM,     baseOrd + 21);
      setOrd(rec.foreFM,    baseOrd + 22);

      this._setFlash(rec, !!opts.hurt);
      // Live Multi-Expression Facial Animation for Hero Alex (Idle / Blink / Gritting Shoot / Battle-Cry Shout / Hurt Pain!)
      if (rig.isRefRig && rec.tpl.parts) {
        const P = rec.tpl.parts;
        const hurtNow = !!(player?.downPose || opts.hurt || (global.GameEngine && global.GameEngine.hurtFlash > 0.04));
        const meleeNow = !!(ws.meleeSwing && meleeSwing > 0);
        const shoutNow = meleeNow || (isHeavyGun && shotActive && (player.shotKickAnim || 0) > .42);
        const blinkNow = !hurtNow && !firing && !shotActive && !meleeNow && (((time + 0.8) % 3.4) < 0.12);
        let hPart = P.head;
        let hSx = 1.0, hSy = 1.0;
        if (hurtNow && P.head_hurt) {
          hPart = P.head_hurt;
          hSx = 1; hSy = 1;
        } else if (shoutNow && P.head_shout) {
          hPart = P.head_shout;
          hSx = 1; hSy = 1;
        } else if ((firing || shotActive) && P.head) {
          hPart = P.head;
        } else if (blinkNow && P.head_blink) {
          hPart = P.head_blink;
        } else if (P.head_idle) {
          hPart = P.head_idle;
        }
        if (rec.headM.geometry !== hPart.geo) rec.headM.geometry = hPart.geo;
        rec.headM.material = opts.hurt ? hPart.whiteMat : hPart.frontMat;
        rec.headG.scale.set(hSx, hSy, 1);
      } else {
        rec.headG.scale.set(1, 1, 1);
      }
      // Keep lead gun arm crisp & lit whenever shooting 1-handed with far arm!
      if (!opts.hurt && rec.tpl.parts.arm_full) {
        rec.armBM.material = ((ws.oneHand || pistolGripMode === 'far') && player) ? rec.tpl.parts.arm_full.frontMat : rec.tpl.parts.arm_full.backMat;
      }

      rec.root.position.set(sx, sy, 0);
      rec.root.scale.set(flipX * sc * (opts.squashX || 1), sc * (opts.squashY || 1), 1);

      const mb = (opts.moveBlend !== undefined && opts.moveBlend !== null) ? Math.max(0, Math.min(1, opts.moveBlend)) : (moving ? 1 : 0);
      const ab = (opts.airBlend !== undefined && opts.airBlend !== null) ? Math.max(0, Math.min(1, opts.airBlend)) : (isAir ? 1 : 0);
      const leanSign = (opts.leanBlend !== undefined && opts.leanBlend !== null) ? opts.leanBlend : (opts.animDir || 1);

      const idleTrack = rig.isRefRig ? TRACKS.ref_hero_idle : TRACKS.hero_idle;
      const runTrack  = rig.isRefRig ? TRACKS.ref_hero_run  : TRACKS.hero_run;
      const idleP = sampleTrack(idleTrack, (time * 0.68) % 1, _poseScratch);
      let gndPose = idleP;
      if (mb > 0.001) {
        const runP = sampleTrack(runTrack, stride / (Math.PI * 2), _poseAlt);
        if (leanSign < 0) runP.torso = runP.torso * (1 + leanSign) + (-0.05) * (-leanSign);
        gndPose = blendPoses(idleP, runP, mb, _poseBlend);
      }
      let pose = gndPose;
      if (ab > 0.001) {
        const airP = { bob: 4.5, torso: 0.16, head: -0.06, thF: 0.78, shF: -1.06, thB: -0.44, shB: -0.60 };
        pose = blendPoses(gndPose, airP, ab, _poseAlt);
      }

      let torsoLean = player ? pose.torso : 0.0;
      let lungeX = 0;
      let meleeHopY = 0;
      let pelvisSpin = 0;
      let meleeHeadExtra = 0;
      let meleeScaleX = 1.0;
      let meleeScaleY = 1.0;
      let meleePoseWRot = null;
      let meleeOffX = 0;
      let meleeOffY = 0;
      let meleeOffArmA1 = null;
      let meleeOffArmA2 = null;
      let gunStanceOffX = 0;
      let gunStanceOffY = 0;
      let gunStanceRot = 0;
      let gunSpinRot = 0;
      let gunOffArmA1 = null;
      let gunOffArmA2 = null;

      let legThF = pose.thF, legShF = pose.shF, legThB = pose.thB, legShB = pose.shB;
      const inArtTest = this._isArtRemasterOn();
      if (inArtTest && player) {
        if (rig.isRefRig) {
          // Youthful Reference Commando: carbine sits squarely at chest height cleanly below gritting chin & mouth!
          gunStanceOffX += 4.6;
          gunStanceOffY += -3.6;
          const idleW = Math.max(0, 1 - mb * 1.4) * (1 - ab);
          if (idleW > 0.01 && !shotActive && !(ws.meleeSwing && meleeSwing > 0)) {
            const br = Math.sin(time * 2.8);
            gunStanceOffY += br * 1.0;
          }
          if (mb > 0.15 && !ab) {
            gunStanceOffY += Math.sin(stride * 2.0) * 2.2 * mb;
            gunStanceRot += Math.sin(stride) * 0.05 * mb;
          }
        } else {
          // Upgraded grounded combat readiness in Idle + dynamic athletic sprint lean in Run!
          const idleW = Math.max(0, 1 - mb * 1.4) * (1 - ab);
          if (idleW > 0.01 && !shotActive && !(ws.meleeSwing && meleeSwing > 0)) {
            const br = Math.sin(time * 2.8);
            torsoLean += (0.068 + br * 0.014) * idleW;
            meleeHeadExtra += (-0.025 + br * 0.018) * idleW;
            gunStanceOffY += (br * 1.2 - 1.4) * idleW;
            legThF = legThF + (0.28 - legThF) * idleW * 0.72;
            legShF = legShF + (-0.34 - legShF) * idleW * 0.72;
            legThB = legThB + (-0.24 - legThB) * idleW * 0.72;
            legShB = legShB + (-0.16 - legShB) * idleW * 0.72;
          }
          if (mb > 0.15 && !ab) {
            torsoLean += 0.085 * mb * (leanSign >= 0 ? 1 : -0.45);
            gunStanceOffY += Math.sin(stride * 2.0) * 1.8 * mb - 1.2 * mb;
            gunStanceRot += Math.sin(stride) * 0.045 * mb;
          }
        }
        // Expressive brief stagger lean when Hero takes damage!
        const hFl = (global.GameEngine.hurtFlash || 0);
        if (hFl > 0.02) {
          torsoLean -= hFl * 0.22;
          lungeX -= hFl * 5.2;
          meleeHeadExtra -= hFl * 0.16;
        }
      }
      const meleeStyleIdx = (player && player.meleeStyleIdx) || 0;
      const shotKick = (player && !ws.meleeSwing && player.shotKickAnim) ? Math.max(0, Math.min(1, player.shotKickAnim)) : 0;
      const kickAlt = (player && (player.kickPhase || 0) % 2 === 1) ? 1.08 : 0.94;
      const wind = 1 - shotKick;
      const peak = isHeavyGun ? .22 : .154;
      const end = isHeavyGun ? .96 : .63;
      const returnPhase = Math.max(0, Math.min(1,(wind-peak)/(end-peak)));
      const impulse = wind < peak ? Math.sin(wind / peak * Math.PI*.5)
        : 1-returnPhase*returnPhase*(3-2*returnPhase);
      const shotSnap = shotKick > 0 ? (alex ? impulse :
        Math.sin(Math.min(1,wind/.34)*Math.PI))*kickAlt : 0;
      const shotSettle = (shotKick > 0 && shotKick < 0.56) ? (-Math.sin(((0.56 - shotKick) / 0.56) * Math.PI) * 0.16) : 0;

      if (wid === 'chainsaw') {
        const sawFiring = !!(player && (firing || (player.shotIdleTimer || 0) > 0.65));
        torsoLean += sawFiring ? 0.24 : 0.08;
        lungeX = sawFiring ? (6.5 + Math.sin(time * 52) * 1.6) : 2.8;
        if (sawFiring && mb < 0.35) {
          const sb = (1 - mb / 0.35) * 0.82;
          legThF = legThF + (0.70 - legThF) * sb;
          legShF = legShF + (-0.82 - legShF) * sb;
          legThB = legThB + (-0.64 - legThB) * sb;
          legShB = legShB + (-0.24 - legShB) * sb;
        }
      } else if (ws.meleeSwing && meleeSwing > 0) {
        // 4 GROUNDED, SNAPPY, INSTANT-SYNC CINEMATIC KATANA / LIGHTSABER STRIKES (ZERO AERIAL JUMPS!)
        const tn = 1 - meleeSwing;
        const ss = (v) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
        const eo3 = (v) => { const c = Math.max(0, Math.min(1, v)); return 1 - Math.pow(1 - c, 3); };
        let mThF = legThF, mShF = legShF, mThB = legThB, mShB = legShB;
        let stanceBlend = Math.sin(Math.min(1, tn / 0.94) * Math.PI) * (mb > 0.2 ? 0.72 : 0.94);

        if (meleeStyleIdx === 0) {
          // STRIKE 0 — Быстрый диагональный разрез сверху (Grounded Kesagiri!)
          if (tn < 0.14) {
            const e = ss(tn / 0.14);
            torsoLean = pose.torso * (1 - e) - 0.08 * e;
            lungeX = -4.0 * e;
            meleePoseWRot = 0.48 + 1.25 * e;
            meleeOffX = -4.5 * e;
            meleeOffY = 12.5 * e;
            mThF = 0.48; mShF = -0.58; mThB = -0.44; mShB = -0.30;
            meleeOffArmA1 = -1.36 + 0.42 * e;
            meleeOffArmA2 = 0.72 + 0.42 * e;
          } else if (tn < 0.50) {
            const u = (tn - 0.14) / 0.36;
            const e = eo3(u);
            torsoLean = -0.08 + 0.42 * e;
            lungeX = -4.0 + 19.0 * e;
            meleeHeadExtra = 0.08 * e;
            meleePoseWRot = 1.73 - 2.15 * e; // clean diagonal-to-waist follow-through (-0.42 rad!)
            meleeOffX = -4.5 + 24.5 * e;
            meleeOffY = 12.5 - 15.5 * e;
            mThF = 0.78; mShF = -0.86; mThB = -0.70; mShB = -0.22;
            meleeOffArmA1 = -0.94 - 1.56 * e;
            meleeOffArmA2 = 1.14 - 0.78 * e;
          } else {
            const e = ss((tn - 0.50) / 0.50);
            torsoLean = 0.34 + (pose.torso - 0.34) * e;
            lungeX = 15.0 * (1 - e);
            meleeHeadExtra = 0.08 * (1 - e);
            meleePoseWRot = -0.42 + (0.48 + 0.42) * e;
            meleeOffX = 20.0 * (1 - e);
            meleeOffY = -3.0 * (1 - e);
            mThF = 0.78 * (1 - e) + pose.thF * e; mShF = -0.86 * (1 - e) + pose.shF * e;
            mThB = -0.70 * (1 - e) + pose.thB * e; mShB = -0.22 * (1 - e) + pose.shB * e;
            meleeOffArmA1 = -2.50 + (-1.36 + 2.50) * e;
            meleeOffArmA2 = 0.36 + (0.72 - 0.36) * e;
          }
        } else if (meleeStyleIdx === 1) {
          // STRIKE 1 — Восходящий срез от бедра (Grounded Athletic Rising Cut!)
          if (tn < 0.14) {
            const e = ss(tn / 0.14);
            torsoLean = pose.torso * (1 - e) + 0.26 * e;
            lungeX = -4.0 * e;
            meleePoseWRot = 0.48 - 1.24 * e;
            meleeOffX = -6.0 * e;
            meleeOffY = -6.5 * e;
            mThF = 0.74; mShF = -0.94; mThB = -0.58; mShB = -0.42;
            meleeOffArmA1 = -1.36 + 0.24 * e;
            meleeOffArmA2 = 0.72 + 0.48 * e;
          } else if (tn < 0.52) {
            const u = (tn - 0.14) / 0.38;
            const e = eo3(u);
            torsoLean = 0.26 - 0.32 * e;
            lungeX = -4.0 + 18.0 * e;
            meleeHeadExtra = -0.08 * e;
            meleePoseWRot = -0.76 + 2.66 * e;
            meleeOffX = -6.0 + 23.0 * e;
            meleeOffY = -6.5 + 23.5 * e;
            mThF = 0.62; mShF = -0.66; mThB = -0.64; mShB = -0.22;
            meleeOffArmA1 = -1.12 - 1.28 * e;
            meleeOffArmA2 = 1.20 - 0.76 * e;
          } else {
            const e = ss((tn - 0.52) / 0.48);
            torsoLean = -0.06 + (pose.torso + 0.06) * e;
            lungeX = 14.0 * (1 - e);
            meleeHeadExtra = -0.08 * (1 - e);
            meleePoseWRot = 1.90 + (0.48 - 1.90) * e;
            meleeOffX = 17.0 * (1 - e);
            meleeOffY = 17.0 * (1 - e);
            mThF = 0.62 * (1 - e) + pose.thF * e; mShF = -0.66 * (1 - e) + pose.shF * e;
            mThB = -0.64 * (1 - e) + pose.thB * e; mShB = -0.22 * (1 - e) + pose.shB * e;
            meleeOffArmA1 = -2.40 + (-1.36 + 2.40) * e;
            meleeOffArmA2 = 0.44 + (0.72 - 0.44) * e;
          }
        } else if (meleeStyleIdx === 2) {
          // STRIKE 2 — Молниеносный выпад Иайдо (Grounded Level Samurai Split-Thrust!)
          if (tn < 0.14) {
            const e = ss(tn / 0.14);
            torsoLean = pose.torso * (1 - e) + 0.30 * e;
            lungeX = -5.5 * e;
            meleePoseWRot = 0.48 - 0.54 * e;
            meleeOffX = -10.0 * e;
            meleeOffY = -2.5 * e;
            mThF = 0.84; mShF = -1.06; mThB = -0.72; mShB = -0.38;
            meleeOffArmA1 = -1.36 + 0.16 * e;
            meleeOffArmA2 = 0.72 + 0.66 * e;
          } else if (tn < 0.52) {
            const u = (tn - 0.14) / 0.38;
            const e = eo3(u);
            torsoLean = 0.30 + 0.08 * e;
            lungeX = -5.5 + 27.5 * e;
            meleeHeadExtra = 0.08 * e;
            meleePoseWRot = -0.06 + 0.14 * Math.sin(u * Math.PI) + 0.06 * e;
            meleeOffX = -10.0 + 36.5 * e;
            meleeOffY = -2.5 + 8.0 * e;
            mThF = 0.98; mShF = -1.04; mThB = -0.92; mShB = -0.18;
            meleeOffArmA1 = -1.20 - 1.44 * e;
            meleeOffArmA2 = 1.38 - 1.04 * e;
          } else {
            const e = ss((tn - 0.52) / 0.48);
            torsoLean = 0.38 + (pose.torso - 0.38) * e;
            lungeX = 22.0 * (1 - e);
            meleeHeadExtra = 0.08 * (1 - e);
            meleePoseWRot = 0.00 + 0.48 * e;
            meleeOffX = 26.5 * (1 - e);
            meleeOffY = 5.5 * (1 - e);
            mThF = 0.98 * (1 - e) + pose.thF * e; mShF = -1.04 * (1 - e) + pose.shF * e;
            mThB = -0.92 * (1 - e) + pose.thB * e; mShB = -0.18 * (1 - e) + pose.shB * e;
            meleeOffArmA1 = -2.64 + (-1.36 + 2.64) * e;
            meleeOffArmA2 = 0.34 + (0.72 - 0.34) * e;
          }
        } else {
          // STRIKE 3 — Двойной крестовой росчерк на земле (Grounded Fast X-Cross Slash!)
          if (tn < 0.12) {
            const e = ss(tn / 0.12);
            torsoLean = pose.torso * (1 - e) - 0.06 * e;
            lungeX = -3.0 * e;
            meleePoseWRot = 0.48 + 1.24 * e;
            meleeOffX = -4.0 * e;
            meleeOffY = 12.0 * e;
            mThF = 0.58; mShF = -0.72; mThB = -0.48; mShB = -0.32;
            meleeOffArmA1 = -1.36 - 0.35 * e;
            meleeOffArmA2 = 0.72 + 0.25 * e;
          } else if (tn < 0.42) {
            const u = (tn - 0.12) / 0.30;
            const e = eo3(u);
            torsoLean = -0.06 + 0.36 * e;
            lungeX = -3.0 + 18.0 * e;
            meleePoseWRot = 1.72 - 2.38 * e;
            meleeOffX = -4.0 + 23.0 * e;
            meleeOffY = 12.0 - 17.0 * e;
            mThF = 0.84; mShF = -0.92; mThB = -0.74; mShB = -0.22;
            meleeOffArmA1 = -1.71 - 0.70 * e;
            meleeOffArmA2 = 0.97 - 0.55 * e;
          } else if (tn < 0.72) {
            const u = (tn - 0.42) / 0.30;
            const e = eo3(u);
            torsoLean = 0.30 - 0.24 * e;
            lungeX = 15.0 + 5.0 * e;
            meleePoseWRot = -0.66 + 2.48 * e;
            meleeOffX = 19.0 + 4.0 * e;
            meleeOffY = -5.0 + 21.0 * e;
            mThF = 0.74; mShF = -0.78; mThB = -0.68; mShB = -0.24;
            meleeOffArmA1 = -2.41 - 0.16 * e;
            meleeOffArmA2 = 0.42;
          } else {
            const e = ss((tn - 0.72) / 0.28);
            torsoLean = 0.06 + (pose.torso - 0.06) * e;
            lungeX = 20.0 * (1 - e);
            meleePoseWRot = 1.82 + (0.48 - 1.82) * e;
            meleeOffX = 23.0 * (1 - e);
            meleeOffY = 16.0 * (1 - e);
            mThF = 0.74 * (1 - e) + pose.thF * e; mShF = -0.78 * (1 - e) + pose.shF * e;
            mThB = -0.68 * (1 - e) + pose.thB * e; mShB = -0.24 * (1 - e) + pose.shB * e;
            meleeOffArmA1 = -2.57 + (-1.36 + 2.57) * e;
            meleeOffArmA2 = 0.42 + (0.72 - 0.42) * e;
          }
        }

        legThF = legThF + (mThF - legThF) * stanceBlend;
        legShF = legShF + (mShF - legShF) * stanceBlend;
        legThB = legThB + (mThB - legThB) * stanceBlend;
        legShB = legShB + (mShB - legShB) * stanceBlend;
      } else if (player && shotActive) {
        // CLASS-DISTINCT GROUNDED FIREARM SHOOTING ANIMATIONS FOR ALL 24 WEAPONS!
        const standW = mb < 0.38 ? (1 - mb / 0.38) : 0.20;
        const spinT = player.gunSpinTimer || 0;
        const swapT = player.handSwapTimer || 0;
        const pumpT = player.pumpCycleAnim || 0;
        const boltT = player.boltCycleAnim || 0;
        const isShotgunCls = (wid === 'shotgun' || wid === 'spas12' || wid === 'doublebarrel');
        const isRifleSmgCls = (wid === 'mp5' || wid === 'uzi' || wid === 'ak47' || wid === 'm4laser' || wid === 'scar');
        const isSniperCls = (wid === 'sniper' || wid === 'railgun' || wid === 'plasma' || wid === 'crossbow');
        const isBeamStream = (wid === 'flamer' || wid === 'cryo' || wid === 'tesla');

        if (isDualNow) {
          // Lv.5 Evolved Dual UZI / Dual MP5: Aggressive Forward Alternating Akimbo Spray!
          torsoLean += (0.18 * standW - 0.04 * shotSnap);
          lungeX += (4.2 * standW - 1.8 * shotSnap);
          meleeHeadExtra += (0.06 * standW);
          gunStanceOffX += 3.4;
          const sb = standW * 0.82;
          legThF = legThF + (0.62 - legThF) * sb;
          legShF = legShF + (-0.74 - legShF) * sb;
          legThB = legThB + (-0.56 - legThB) * sb;
          legShB = legShB + (-0.24 - legShB) * sb;
        } else if (isPistol) {
          const pKick = wid === 'deagle' ? 1.25 : 0.92;
          if (shotStance === 0) {
            torsoLean += (0.18 * standW - 0.06 * shotSnap * pKick);
            lungeX += (3.6 * standW - 2.4 * shotSnap * pKick);
            meleeHeadExtra += (0.05 * standW - 0.04 * shotSnap);
            gunStanceOffX += 2.2 * standW;
            gunStanceOffY += -1.5 * standW;
            const sb = standW * 0.80;
            legThF = legThF + (0.58 - legThF) * sb;
            legShF = legShF + (-0.74 - legShF) * sb;
            legThB = legThB + (-0.50 - legThB) * sb;
            legShB = legShB + (-0.30 - legShB) * sb;
          } else if (shotStance === 1) {
            torsoLean += (0.14 * standW - 0.06 * shotSnap * pKick);
            lungeX += (3.0 * standW - 2.4 * shotSnap * pKick);
            meleeHeadExtra += (0.04 * standW - 0.04 * shotSnap);
            gunStanceOffX += 5.2;
            gunStanceOffY += 0.5;
            gunOffArmA1 = -1.15 - shotSnap * 0.14;
            gunOffArmA2 = 1.48;
            const sb = standW * 0.78;
            legThF = legThF + (0.52 - legThF) * sb;
            legShF = legShF + (-0.58 - legShF) * sb;
            legThB = legThB + (-0.54 - legThB) * sb;
            legShB = legShB + (-0.24 - legShB) * sb;
          } else {
            torsoLean += (0.12 * standW - 0.06 * shotSnap * pKick);
            lungeX += (2.8 * standW - 2.4 * shotSnap * pKick);
            meleeHeadExtra += (0.04 * standW - 0.04 * shotSnap);
            gunStanceOffX += 3.4;
            gunStanceOffY += 0.8;
            gunOffArmA1 = -1.65 - shotSnap * 0.12;
            gunOffArmA2 = 1.12;
            const sb = standW * 0.78;
            legThF = legThF + (0.54 - legThF) * sb;
            legShF = legShF + (-0.64 - legShF) * sb;
            legThB = legThB + (-0.48 - legThB) * sb;
            legShB = legShB + (-0.28 - legShB) * sb;
          }
        } else if (isShotgunCls) {
          const pumpArc = (pumpT > 0.12 && pumpT < 0.82) ? Math.sin(((pumpT - 0.12) / 0.70) * Math.PI) : 0;
          torsoLean += (0.16 * standW - 0.09 * shotSnap);
          lungeX += (2.5 * standW - 4.2 * shotSnap);
          meleeHeadExtra += (0.05 * standW - 0.05 * shotSnap);
          gunStanceOffY += (shotStance === 1 ? -3.0 : 0.5) + pumpArc * 2.2;
          gunStanceRot += pumpArc * 0.13 + (wid === 'doublebarrel' ? shotSnap * 0.18 : 0);
          const sb = standW * 0.86;
          legThF = legThF + (0.64 - legThF) * sb;
          legShF = legShF + (-0.78 - legShF) * sb;
          legThB = legThB + (-0.60 - legThB) * sb;
          legShB = legShB + (-0.24 - legShB) * sb;
        } else if (isRifleSmgCls) {
          // Grounded Athletic Combat Stance: upright readable chest/face + vertical planted front shin + driving rear leg (1:1 reference!)
          const inArt = this._isArtRemasterOn();
          const isRef = !!rig.isRefRig;
          const leanAdd = isRef ? 0.09 : (inArt ? 0.24 : 0.18);
          torsoLean += (leanAdd * standW - 0.055 * shotSnap);
          lungeX += ((isRef ? 4.8 : (inArt ? 5.2 : 3.8)) * standW - 2.6 * shotSnap);
          meleeHeadExtra += (0.04 * standW - 0.03 * shotSnap);
          gunStanceOffX += (isRef ? 2.4 : 0) + (shotStance === 1 ? 2.6 : 1.0);
          gunStanceOffY += (isRef ? -0.4 : (inArt ? -2.6 : 0.4)) + (shotStance === 1 ? -1.8 : 0.6);
          // True Grounded Reference Firing Lunge (activates ONLY when shooting — front shin vertical, BOTH boots solidly on ground!)
          const sb = standW * (isRef ? 0.98 : (inArt ? 0.92 : 0.80));
          legThF = legThF + ((isRef ? 0.84 : (inArt ? 0.72 : 0.56)) - legThF) * sb;
          legShF = legShF + ((isRef ? -0.82 : (inArt ? -0.84 : -0.68)) - legShF) * sb;
          legThB = legThB + ((isRef ? -0.68 : (inArt ? -0.66 : -0.52)) - legThB) * sb;
          legShB = legShB + ((isRef ? -0.26 : (inArt ? -0.24 : -0.26)) - legShB) * sb;
        } else if (isSniperCls) {
          const boltArc = (boltT > 0.10 && boltT < 0.80) ? Math.sin(((boltT - 0.10) / 0.70) * Math.PI) : 0;
          torsoLean += (0.20 * standW - 0.08 * shotSnap);
          lungeX += (2.0 * standW - 4.5 * shotSnap);
          meleeHeadExtra += (0.09 * standW - 0.05 * shotSnap);
          gunStanceOffY += -1.5 + boltArc * 1.8;
          gunStanceRot += boltArc * 0.09 + (wid === 'crossbow' ? -shotSnap * 0.10 : 0);
          const sb = standW * 0.88;
          legThF = legThF + (0.68 - legThF) * sb;
          legShF = legShF + (-0.86 - legShF) * sb;
          legThB = legThB + (-0.62 - legThB) * sb;
          legShB = legShB + (-0.26 - legShB) * sb;
        } else if (isBeamStream) {
          // Flamer / Cryo / Tesla: Sweeping Thermal-Hose Stance with Smooth Nozzle Arc!
          const sweep = firing ? Math.sin(time * 7.5) : 0;
          torsoLean += (0.15 * standW + sweep * 0.04);
          lungeX += (2.2 * standW - 1.5 * shotSnap);
          gunStanceOffY += -2.5 + sweep * 2.4;
          gunStanceRot += sweep * 0.09;
          const sb = standW * 0.86;
          legThF = legThF + (0.68 - legThF) * sb;
          legShF = legShF + (-0.82 - legShF) * sb;
          legThB = legThB + (-0.64 - legThB) * sb;
          legShB = legShB + (-0.24 - legShB) * sb;
        } else {
          // Heavy Weapons (Minigun, M249, Grenade Launcher, RPG): Deep Power-Brace Anchor!
          torsoLean += (0.12 * standW - 0.08 * shotSnap);
          lungeX += (1.5 * standW - (wid === 'rpg' ? 6.5 : 3.8) * shotSnap);
          meleeHeadExtra += (0.04 * standW - 0.04 * shotSnap);
          gunStanceOffY += wid === 'rpg' ? 1.5 : -2.8;
          gunStanceRot += wid === 'rpg' ? (shotSnap * 0.18) : 0;
          const sb = standW * 0.88;
          legThF = legThF + (0.72 - legThF) * sb;
          legShF = legShF + (-0.86 - legShF) * sb;
          legThB = legThB + (-0.68 - legThB) * sb;
          legShB = legShB + (-0.22 - legShB) * sb;
        }

        if (swapT > 0 && isPistol && !alex) {
          const su = 1 - swapT;
          const tossArc = Math.sin(su * Math.PI);
          gunStanceOffY += tossArc * 7.5;
          gunStanceOffX += tossArc * 2.5;
          gunSpinRot += tossArc * 0.85;
        }
        if (spinT > 0 && isPistol && !firing && !alex) {
          const spU = 1 - spinT;
          const spEase = 1 - Math.pow(1 - spU, 2.4);
          gunSpinRot += spEase * Math.PI * 2;
          gunStanceOffY += Math.sin(spU * Math.PI) * 9.0;
          gunStanceOffX += Math.sin(spU * Math.PI) * 2.2;
          meleeHeadExtra -= Math.sin(spU * Math.PI) * 0.07;
        }
      }
      torsoLean -= Math.min(0.045, recoil * 0.0038);

      // Smooth temporal pose damping (flows like butter between firearm stances, crisp & snappy during Katana acrobatics!)
      if (player) {
        const dtAnim = (rec._lastHeroTime !== undefined) ? (time - rec._lastHeroTime) : 0;
        rec._lastHeroTime = time;
        const sm = rec._heroSmooth || (rec._heroSmooth = {
          torso: torsoLean, lunge: lungeX, hop: meleeHopY, head: meleeHeadExtra,
          thF: legThF, shF: legShF, thB: legThB, shB: legShB,
          gOx: gunStanceOffX, gOy: gunStanceOffY, gRot: gunStanceRot
        });
        const isAcroMelee = !!(ws.meleeSwing && meleeSwing > 0 && (meleeStyleIdx === 2 || meleeStyleIdx === 3));
        if (dtAnim > 0.0005 && dtAnim < 0.08 && !isAcroMelee) {
          const rate = ws.meleeSwing ? 28 : 15;
          const kBody = 1 - Math.exp(-dtAnim * rate);
          const kHop  = 1 - Math.exp(-dtAnim * (ws.meleeSwing ? 34 : 22));
          sm.torso += (torsoLean - sm.torso) * kBody;
          sm.lunge += (lungeX - sm.lunge) * kBody;
          sm.hop   += (meleeHopY - sm.hop) * kHop;
          sm.head  += (meleeHeadExtra - sm.head) * kBody;
          sm.thF   += (legThF - sm.thF) * kBody;
          sm.shF   += (legShF - sm.shF) * kBody;
          sm.thB   += (legThB - sm.thB) * kBody;
          sm.shB   += (legShB - sm.shB) * kBody;
          sm.gOx   += (gunStanceOffX - sm.gOx) * kBody;
          sm.gOy   += (gunStanceOffY - sm.gOy) * kBody;
          sm.gRot  += (gunStanceRot - sm.gRot) * kBody;
          torsoLean = sm.torso; lungeX = sm.lunge; meleeHopY = sm.hop; meleeHeadExtra = sm.head;
          legThF = sm.thF; legShF = sm.shF; legThB = sm.thB; legShB = sm.shB;
          gunStanceOffX = sm.gOx; gunStanceOffY = sm.gOy; gunStanceRot = sm.gRot;
        } else {
          sm.torso = torsoLean; sm.lunge = lungeX; sm.hop = meleeHopY; sm.head = meleeHeadExtra;
          sm.thF = legThF; sm.shF = legShF; sm.thB = legThB; sm.shB = legShB;
          sm.gOx = gunStanceOffX; sm.gOy = gunStanceOffY; sm.gRot = gunStanceRot;
        }
      }

      // Alex plants the forward boot, folds the back knee and lowers his
      // head. Solve the hands after the pose so the grip stays connected.
      const down = heroId === 'alex' ? (player?.downPose || 0) : 0;
      if (down > 0) {
        const buckle = Math.min(1,down*1.35);
        legThF += (1.42-legThF)*buckle;
        legShF += (-1.71-legShF)*buckle;
        legThB += (.25-legThB)*buckle;
        legShB += (-1.90-legShB)*buckle;
        torsoLean += .64*down - .22*Math.sin(down*Math.PI);
        meleeHeadExtra += .36*down;
        lungeX -= 4.5*buckle;
        meleeHopY *= 1-buckle;
      }
      rec.root.scale.set(
        flipX * sc * (opts.squashX || 1) * meleeScaleX,
        sc * (opts.squashY || 1) * meleeScaleY,
        1
      );

      const minSole = this._calcMinSoleY(rig, legThF, legShF, legThB, legShB, dir);
      // Ground-locked crouch via _calcMinSoleY (boots stay flush on asphalt!) + positive aerial hops/flips!
      const pelvisY = (isAir ? (31.0 + pose.bob) : (-minSole + Math.max(0, pose.bob * 0.35))) + Math.max(0, meleeHopY);

      rec.pelvis.position.set(lungeX, pelvisY, 0);
      rec.pelvis.rotation.z = -dir * pelvisSpin;
      rec.thighFG.position.set(rig.torso.hipF[0], rig.torso.hipF[1], 0);
      rec.thighBG.position.set(rig.torso.hipB[0], rig.torso.hipB[1], 0);
      rec.thighFG.rotation.z = dir * legThF;
      rec.shinFG.rotation.z  = dir * legShF;
      rec.thighBG.rotation.z = dir * legThB;
      rec.shinBG.rotation.z  = dir * legShB;

      const torsoRotZ = -dir * torsoLean;
      rec.torsoG.position.set(0, 0, 0);
      rec.torsoG.rotation.z = torsoRotZ;
      rec.headG.rotation.z = -torsoRotZ * 0.45 - dir * (pose.head + meleeHeadExtra) + (firing ? 0.045 : 0);

      // Alex's bandana is painted into every head expression. Drawing another
      // silhouette on the world layer detached the tails during a turn.

      // Unarmed Hero / Rescue Civilian (Vika calling "СПАСИ!" or running "ПРИКРОЙ!")
      if (!player) {
        rec.weapM.visible = false;
        rec.dualWeapM.visible = false;
        if (moving) {
          const sw = Math.sin(stride) * 0.68;
          this._poseSkinnedHeroArmFK(rig, rec.armFM, rec.torsoG, rig.torso.shF, -1.35 + sw, 0.65);
          this._poseSkinnedHeroArmFK(rig, rec.armBM, rec.torsoG, rig.torso.shB, -1.35 - sw, 0.65);
        } else {
          // Far arm waving clearly forward-out ("СПАСИ!"), near arm relaxed naturally down at hip!
          const wave = Math.sin(time * 8.5) * 0.24;
          this._poseSkinnedHeroArmFK(rig, rec.armBM, rec.torsoG, rig.torso.shB, 0.28 + wave, 0.36);
          this._poseSkinnedHeroArmFK(rig, rec.armFM, rec.torsoG, rig.torso.shF, -1.42, 0.22);
        }
        return;
      }

      // Bind Studio Weapon PNG — WITH Live Modular Attachments (Lv 2 -> Lv 5) rendered directly in the hero's hands!
      const wLv = (global.SaveManager && global.SaveManager.state && global.SaveManager.state.ownedWeapons && global.SaveManager.state.ownedWeapons[wid]) || 1;
      let wTex = sp._weaponTex[wid];
      let wAsp = sp._weaponAspect[wid] || 2.1;
      let padInfo = null;
      if (global.ArtCharMaterials && global.ArtCharMaterials.hdActive && global.ArtCharMaterials.getHdWeaponTex) {
        const hdW = global.ArtCharMaterials.getHdWeaponTex(wid);
        if (hdW && hdW.tex) {
          wTex = hdW.tex;
          wAsp = hdW.aspect;
        }
      } else if (wLv > 1 && global.WeaponsArt && global.WeaponsArt.getUpgradedSpriteInfo) {
        const upg = global.WeaponsArt.getUpgradedSpriteInfo(wid, wLv);
        if (upg && upg.canvas) {
          const modKey = wid + '_lv' + wLv;
          if (!sp._weaponTex[modKey]) {
            sp._weaponTex[modKey] = makeTex(upg.canvas);
            sp._weaponAspect[modKey] = upg.canvas.width / Math.max(1, upg.canvas.height);
          }
          wTex = sp._weaponTex[modKey];
          wAsp = sp._weaponAspect[modKey];
          padInfo = upg;
        }
      }
      if (!wTex && global.WeaponsArt && global.WeaponsArt.getCanvasTexture) {
        const wc = global.WeaponsArt.getCanvasTexture(wid);
        if (wc) {
          const tex = makeTex(wc);
          sp._weaponTex[wid] = tex;
          sp._weaponAspect[wid] = wc.width / Math.max(1, wc.height);
          wTex = tex; wAsp = sp._weaponAspect[wid];
        }
      }
      if (wTex && rec.weapMat.map !== wTex) {
        rec.weapMat.map = wTex; rec.weapMat.needsUpdate = true;
        rec.dualWeapMat.map = wTex; rec.dualWeapMat.needsUpdate = true;
          // Never block frame on weapon switch (normal map is pre-cached at boot or baked in 0.2ms on next frame!)
          if (global.ArtCharMaterials && global.ArtLighting && global.ArtLighting.setMaterialNormalTex) {
            const cachedWn = global.ArtCharMaterials.getCachedNormalTex
              ? global.ArtCharMaterials.getCachedNormalTex(wTex)
              : null;
            if (cachedWn) {
              global.ArtLighting.setMaterialNormalTex(rec.weapMat, cachedWn, 1.0);
              global.ArtLighting.setMaterialNormalTex(rec.dualWeapMat, cachedWn, 1.0);
            } else if (global.ArtCharMaterials.queueNormalFor) {
              global.ArtCharMaterials.queueNormalFor(rec.weapMat, wTex, true);
              global.ArtCharMaterials.queueNormalFor(rec.dualWeapMat, wTex, true);
            }
          }
      }

      const wStats = (player && global.GameData && global.GameData.getWeaponStats) ? global.GameData.getWeaponStats(wid) : null;
      const bladeScale = (ws.meleeSwing && wStats && wStats.bladeVisualScale) ? wStats.bladeVisualScale : 1.0;
      const isRefCarbine = !!(rig.isRefRig && wid === 'ak47');
      const refScaleMap = {
        ak47: 0.85, spas12: 0.84, deagle: 0.80, katana: 0.92,
        pistol: 0.78, uzi: 0.80, doublebarrel: 0.84, mp5: 0.86, m4laser: 0.88
      };
      const refGunScale = rig.isRefRig ? (refScaleMap[wid] || 0.94) : 1.0;
      const baseDrawW = (((ws.len || 136) * bladeScale * refGunScale) * (targetH / 234)) / sc;
      const padScaleX = padInfo ? (1 + padInfo.pL + padInfo.pR) : 1;
      const padScaleY = padInfo ? (1 + padInfo.pT + padInfo.pB) : 1;
      const wDrawW = baseDrawW * padScaleX;
      const wDrawH = (wDrawW / bladeScale) / Math.max(0.65, wAsp) * (1 + (bladeScale - 1) * 0.35);
      const gripU = isRefCarbine ? 0.18 : (padInfo ? ((padInfo.pL + ws.grip[0]) / padScaleX) : ws.grip[0]);
      const gripV = isRefCarbine ? 0.72 : (padInfo ? ((padInfo.pT + ws.grip[1]) / padScaleY) : ws.grip[1]);
      const foreU = isRefCarbine ? 0.64 : (padInfo ? ((padInfo.pL + ws.fore[0]) / padScaleX) : ws.fore[0]);
      const foreV = isRefCarbine ? 0.50 : (padInfo ? ((padInfo.pT + ws.fore[1]) / padScaleY) : ws.fore[1]);
      const muzU  = isRefCarbine ? 0.97 : (padInfo ? ((padInfo.pL + ws.muz[0] + (wLv >= 4 && !ws.meleeSwing ? 0.16 : 0)) / padScaleX) : ws.muz[0]);
      const muzV  = isRefCarbine ? 0.36 : (padInfo ? ((padInfo.pT + ws.muz[1]) / padScaleY) : ws.muz[1]);

      const kickX = ws.meleeSwing ? 0 : (-Math.min(6.4, recoil * 0.55) - (isPistol ? (shotSnap * (wid === 'deagle' ? 5.2 : 3.8)) : (shotSnap * (isHeavyGun ? 5.6 : 2.2))));
      const kickY = ws.meleeSwing ? 0 : (Math.min(3.4, recoil * 0.25) + (isPistol ? (shotSnap * (wid === 'deagle' ? 4.2 : 3.0)) : (shotSnap * (isHeavyGun ? 2.8 : 1.0))));
      const kickRot = ws.meleeSwing ? 0 : (Math.min(0.18, recoil * 0.014) + (isPistol ? ((shotSnap * (wid === 'deagle' ? 0.36 : 0.25)) + shotSettle * 0.32) : (shotSnap * (isHeavyGun ? 0.20 : 0.07) + shotSettle * 0.14)));
      const vibY = (ws.vibrate && firing) ? (Math.sin(time * 95) * 1.8) : 0;
      const vibRot = (ws.vibrate && firing) ? (Math.cos(time * 82) * 0.045) : 0;
      const carryBobY = (!firing && player && !player.reloading)
        ? (mb * Math.sin(stride * 2) * 0.95 + (1 - mb) * Math.sin(time * 2.8) * 0.52)
        : 0;
      const carrySwayRot = (!firing && !ws.meleeSwing && player && !player.reloading)
        ? (-mb * Math.cos(stride) * 0.024 + (1 - mb) * Math.sin(time * 2.4) * 0.018)
        : 0;

      let wRot = carrySwayRot + kickRot + vibRot + gunStanceRot + gunSpinRot;
      let mOffX = gunStanceOffX, mOffY = gunStanceOffY;
      let reloadProg = -1;
      if (ws.meleeSwing) {
        if (meleeSwing > 0 && meleePoseWRot !== null) {
          wRot = meleePoseWRot;
          mOffX = meleeOffX;
          mOffY = meleeOffY;
        } else {
          wRot = 0.48 + Math.sin(time * 3.2) * 0.035;
          mOffX = 0; mOffY = 0;
        }
      } else if (player.reloading) {
        // 3-STAGE TACTICAL RELOAD (1: Tilt & eject spent mag -> 2: Bring fresh mag from belt & slap up -> 3: Rack slide/bolt!)
        reloadProg = Math.max(0, Math.min(1, 1 - (player.reloadTimer / Math.max(0.1, player.reloadTotal))));
        if (reloadProg < 0.28) {
          const u = reloadProg / 0.28;
          wRot = 0.24 * u;
          mOffX = -3.6 * u;
          mOffY = 1.6 * u;
        } else if (reloadProg < 0.68) {
          const u = (reloadProg - 0.28) / 0.40;
          const slap = u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI) : 0;
          wRot = 0.24 + slap * 0.09;
          mOffX = -3.6;
          mOffY = 1.6 + slap * 2.5;
        } else {
          const u = (reloadProg - 0.68) / 0.32;
          const rack = Math.sin(Math.min(1, u / 0.75) * Math.PI);
          const settle = 1 - u;
          wRot = 0.24 * settle - rack * 0.08;
          mOffX = -3.6 * settle - rack * 2.6;
          mOffY = 1.6 * settle;
        }
      }

      if (down > 0) {
        mOffY -= 13*down;
        mOffX += 3*down;
        wRot -= .7*down;
      }
      let gripPelvisX = ws.ox + kickX + mOffX;
      let gripPelvisY = (ws.oy - 24.5) + kickY + vibY + carryBobY + mOffY;
      if (rig.isRefRig && !ws.oneHand && pistolGripMode !== 'far') {
        // Keep the carried object and hand together at the end of the reach.
        const [ax,ay] = rig.torso.shF;
        const c = Math.cos(torsoRotZ), s = Math.sin(torsoRotZ);
        const dx = gripPelvisX - ax*c + ay*s;
        const dy = gripPelvisY - ax*s - ay*c;
        const excess = 1 - 1.125 * (rig.arm_full.L1 + rig.arm_full.L2) / Math.max(1,Math.hypot(dx,dy));
        if (excess > 0) { gripPelvisX -= dx * excess; gripPelvisY -= dy * excess; }
      }
      const gOffX = (0.5 - gripU) * wDrawW;
      const gOffY = (gripV - 0.5) * wDrawH;
      const cR = Math.cos(wRot), sR = Math.sin(wRot);
      const wCenterX = gripPelvisX + gOffX * cR - gOffY * sR;
      const wCenterY = gripPelvisY + gOffX * sR + gOffY * cR;

      rec.weapM.visible = !!wTex;
      rec.weapM.position.set(wCenterX, wCenterY, 0);
      rec.weapM.rotation.z = wRot;
      rec.weapM.scale.set(wDrawW, wDrawH, 1);

      const muzLocalX = (muzU - 0.5) * wDrawW;
      const muzLocalY = (0.5 - muzV) * wDrawH;
      const muzRootX = lungeX + wCenterX + muzLocalX * cR - muzLocalY * sR;
      const muzRootY = pelvisY + wCenterY + muzLocalX * sR + muzLocalY * cR;
      const muzScreenX = sx + flipX * sc * (opts.squashX || 1) * muzRootX;
      const muzScreenY = sp.viewH - (sy + sc * (opts.squashY || 1) * muzRootY);
      sp.lastHeroMuzzle = {
        screenX: muzScreenX,
        screenY: muzScreenY,
        worldX: muzScreenX + (sp._cameraX || 0),
        worldY: muzScreenY,
        heroX: opts.x,
        facing: flipX
      };

      if (isDualNow && wTex) {
        const dualAlt = (player && (player.kickPhase || 0) % 2 === 1) ? 1 : -1;
        const dualKick = shotSnap * 3.4 * dualAlt;
        rec.dualWeapM.visible = true;
        rec.dualWeapM.position.set(wCenterX + 7.5 - dualKick, wCenterY + 5.0 + Math.abs(dualKick) * 0.5, 0);
        rec.dualWeapM.rotation.z = wRot + 0.06 + dualAlt * shotSnap * 0.16;
        rec.dualWeapM.scale.set(wDrawW * 0.94, wDrawH * 0.94, 1);
      } else {
        rec.dualWeapM.visible = false;
      }

      // Real visible Shotgun Forend Pump-Action stroke & Sniper Bolt-Action pull!
      const pCyc = (ws.pump && player && player.pumpCycleAnim > 0.12 && player.pumpCycleAnim < 0.82)
        ? Math.sin(((player.pumpCycleAnim - 0.12) / 0.70) * Math.PI)
        : 0;
      const pumpOff = ws.pump ? (-(firing ? 0.05 : 0) - pCyc * 0.14 / padScaleX) : 0;
      const fLocalX = (foreU + pumpOff - 0.5) * wDrawW;
      const fLocalY = (0.5 - foreV) * wDrawH;
      let foreX = wCenterX + fLocalX * cR - fLocalY * sR;
      let foreY = wCenterY + fLocalX * sR + fLocalY * cR;
      // Sniper bolt-action rear hand lift & pull cycle!
      let boltHandX = gripPelvisX, boltHandY = gripPelvisY;
      if (wid === 'sniper' && player && player.boltCycleAnim > 0.10 && player.boltCycleAnim < 0.80 && reloadProg < 0) {
        const bArc = Math.sin(((player.boltCycleAnim - 0.10) / 0.70) * Math.PI);
        boltHandX = gripPelvisX - bArc * 5.2;
        boltHandY = gripPelvisY + bArc * 5.5;
      }

      // Helper computing 3-stage reload off-hand target (belt pouch -> magwell insert -> top slide/bolt rack!)
      let reloadHandX = foreX, reloadHandY = foreY;
      if (reloadProg >= 0) {
        const magWellX = gripPelvisX + (ws.oneHand ? 0.5 : 3.8);
        const magWellY = gripPelvisY - (ws.oneHand ? 3.2 : 2.6);
        const beltX = 2.0, beltY = 2.2;
        const slideX = wCenterX + (ws.oneHand ? -1.5 : 2.5), slideY = wCenterY + wDrawH * 0.28;
        if (reloadProg < 0.28) {
          const u = reloadProg / 0.28;
          reloadHandX = magWellX + (beltX - magWellX) * u;
          reloadHandY = magWellY + (beltY - magWellY) * u;
        } else if (reloadProg < 0.68) {
          const u = Math.min(1, (reloadProg - 0.28) / 0.32);
          const e = u * u * (3 - 2 * u);
          reloadHandX = beltX + (magWellX - beltX) * e;
          reloadHandY = beltY + (magWellY + 1.2 - beltY) * e;
        } else {
          const u = (reloadProg - 0.68) / 0.32;
          if (u < 0.55) {
            const k = u / 0.55;
            reloadHandX = slideX - Math.sin(k * Math.PI * 0.5) * 4.8;
            reloadHandY = slideY;
          } else {
            const k = (u - 0.55) / 0.45;
            const destX = ws.oneHand ? 0.0 : foreX;
            const destY = ws.oneHand ? 1.5 : foreY;
            reloadHandX = (slideX - 4.8) + (destX - (slideX - 4.8)) * k;
            reloadHandY = slideY + (destY - slideY) * k;
          }
        }
      }

      if (isDualNow) {
        this._poseSkinnedHeroArm(rig, rec.armBM, rec.torsoG, rig.torso.shB, gripPelvisX + 7.5, reloadProg >= 0 ? reloadHandY : (gripPelvisY + 5.0), -1);
        this._poseSkinnedHeroArm(rig, rec.armFM, rec.torsoG, rig.torso.shF, gripPelvisX, gripPelvisY, -1);
      } else if (pistolGripMode === 'near' && reloadProg < 0) {
        // Cross-Hand Swapped Pistol: FRONT/NEAR arm shoots pistol while far arm sweeps behind for counterbalance!
        const sw = mb * Math.sin(stride) * 0.35;
        this._poseSkinnedHeroArmFK(rig, rec.armBM, rec.torsoG, rig.torso.shB, (gunOffArmA1 !== null ? gunOffArmA1 : -2.36) + sw, gunOffArmA2 !== null ? gunOffArmA2 : 0.46);
        this._poseSkinnedHeroArm(rig, rec.armFM, rec.torsoG, rig.torso.shF, gripPelvisX, gripPelvisY, -1);
      } else if (ws.oneHand || pistolGripMode === 'far') {
        this._poseSkinnedHeroArm(rig, rec.armBM, rec.torsoG, rig.torso.shB, gripPelvisX, gripPelvisY, -1);
        if (reloadProg >= 0) {
          // Left hand actively loads fresh mag into pistol grip & racks top slide!
          this._poseSkinnedHeroArm(rig, rec.armFM, rec.torsoG, rig.torso.shF, reloadHandX, reloadHandY, -1);
        } else if (ws.meleeSwing) {
          // Visible martial-arts counter-balance near arm on Katana & Lightsaber (synced to all 4 combo styles!)
          const strideSw = mb * Math.sin(stride) * 0.48 + (1 - mb) * Math.sin(time * 3.0) * 0.08;
          if (meleeSwing > 0 && meleeOffArmA1 !== null) {
            this._poseSkinnedHeroArmFK(rig, rec.armFM, rec.torsoG, rig.torso.shF, meleeOffArmA1 + strideSw * 0.15, meleeOffArmA2);
          } else {
            this._poseSkinnedHeroArmFK(rig, rec.armFM, rec.torsoG, rig.torso.shF, -1.36 + strideSw, 0.72);
          }
        } else {
          const swing = mb * Math.sin(stride) * 0.42 + (1 - mb) * Math.sin(time * 2.8) * 0.05;
          const a1 = gunOffArmA1 !== null ? gunOffArmA1 : (-1.78 + swing);
          const a2 = gunOffArmA2 !== null ? gunOffArmA2 : (0.46 + Math.abs(swing) * 0.25);
          this._poseSkinnedHeroArmFK(rig, rec.armFM, rec.torsoG, rig.torso.shF, a1, a2);
        }
      } else {
        this._poseSkinnedHeroArm(rig, rec.armBM, rec.torsoG, rig.torso.shB, reloadProg >= 0 ? reloadHandX : foreX, reloadProg >= 0 ? reloadHandY : foreY, -1);
        this._poseSkinnedHeroArm(rig, rec.armFM, rec.torsoG, rig.torso.shF, boltHandX, boltHandY, -1);
      }
    },

    // ========================================================================
    // 2. ALL 7 MODULAR KEYFRAME ZOMBIES (Walker, Runner, Leaper, Tank, Spitter, Riot, Exploder)
    // ========================================================================
    queueZombie(typeKey, opts) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready) return;
      // Full-scale 1:1 Crawler uses the ACTUAL zombie's own rig ('walker'/'runner'/etc.) in belly-crawl pose (NEVER tiny mismatched crawler template!)
      const k = this._resolveZombieKey(typeKey);
      let tpl = this._templates[k];
      if (!tpl) {
        this._loadCharRig(k, null);
        tpl = this._templates.walker;
      }
      if (!tpl) return;
      if (this._worker && !opts.isCrawler && (k === 'ref_walker' || (k === 'walker' && this._isArtRemasterOn()))) {
        queueWorker(this,sp,opts);
        return;
      }
      if (tpl.rig.role === 'hound_z') {
        this._queueHoundZombie(tpl, opts);
        return;
      }

      const rec = this._acquire('zdp_z_' + (tpl.id || k), () => this._createPuppetInst(tpl));
      if (!rec) return;
      const rig = tpl.rig;
      const dir = rig.nativeDir;
      const drawH = (opts.height || 225) * (opts.scaleVar || 1) * (rig.refScale || 1.0);
      const sc = drawH / 100.0;
      const flipX = opts.flipX || 1;
      const moving = !!opts.moving;
      const stride = opts.stridePhase || 0;
      const isAir = (opts.jumpZ || 0) > 6;
      const time = opts.time || 0;
      const flinch = Math.min(.82, opts.flinch || 0);
      const lunge = opts.attackLunge || 0;
      const armLost = !!opts.armLost && !rig.hasShield && !rig.isBossRig;
      const legCrippled = !!opts.legCrippled && !rig.isBossRig;
      const headless = !!opts.headless;

      const sx = opts.x - (sp._cameraX || 0);
      const riseDrop = (opts.riseFrac || 0) * drawH * 0.72;
      const sy = sp.viewH - opts.y - (opts.collapseDrop || 0) - riseDrop;
      const ordSlot = opts.zOrder !== undefined ? (100 + opts.zOrder) : (120 + (++sp._drawSeq));
      const baseOrd = ordSlot * 30;

      // Thighs overlap shin tops (+2 over +1, +9 over +8) for solid chunky trousers!
      // For Warden: shield (+18) sits cleanly over torso (+12) while weapon arm (+19/+20) swings freely in front!
      setOrd(rec.shinBM,  baseOrd + 1);
      setOrd(rec.thighBM, baseOrd + 2);
      setOrd(rec.armBM,   baseOrd + 4);
      if (rec.foreBM) setOrd(rec.foreBM, baseOrd + 5);
      setOrd(rec.shinFM,  baseOrd + 8);
      setOrd(rec.thighFM, baseOrd + 9);
      setOrd(rec.torsoM,  baseOrd + 12);
      setOrd(rec.headM,   baseOrd + 15);
      setOrd(rec.stumpM,  baseOrd + 17);
      if (rec.shieldM) setOrd(rec.shieldM, rig.isBossRig ? (baseOrd + 18) : (baseOrd + 23));
      setOrd(rec.armFM,   baseOrd + 19);
      if (rec.foreFM) setOrd(rec.foreFM, baseOrd + 20);

      // Whirlwind spin flips silhouette rapidly & rocks horizontally for Alpha Butcher's Death Whirlwind!
      const whirlSign = opts.whirlSpin ? (Math.cos(opts.whirlSpin) >= 0 ? 1 : -1) : 1;
      const whirlScaleX = opts.whirlSpin ? (Math.max(0.32, Math.abs(Math.cos(opts.whirlSpin))) * whirlSign) : 1;
      rec.root.position.set(sx, sy, 0);
      rec.root.scale.set(flipX * sc * whirlScaleX, sc, 1);
      rec.root.rotation.z = -(opts.fallDir || flipX) * (opts.collapseRot || 0);
      if (opts.fall) {
        // Lift the rotating body by the side depth at contact. Its pivot is
        // between the feet and the hips, independent of which way it faced.
        const tilt = Math.sin(opts.collapseRot);
        rec.root.position.x -= (opts.fallDir || flipX) * tilt * sc * 13;
        rec.root.position.y += sc * tilt * tilt * (rig.head.h * .335 + .7);
      }

      let trackKey = rig.track;
      if (k === 'scientist' && opts.enraged) trackKey = 'runner';
      else if (k === 'warden' && opts.hasArmor === false) trackKey = 'warden_berserk';
      const trackFrames = TRACKS[trackKey + '_walk'] || TRACKS.walker_walk;
      const zMb = (opts.moveBlend !== undefined && opts.moveBlend !== null) ? Math.max(0, Math.min(1, opts.moveBlend)) : (moving ? 1 : 0);
      const zAb = (opts.airBlend !== undefined && opts.airBlend !== null) ? Math.max(0, Math.min(1, opts.airBlend)) : (isAir ? 1 : 0);
      const isHulk = (rig.track === 'hulk_titan');
      const br = Math.sin(time * (isHulk ? 2.4 : 3.0));
      const restingPose = {
        bob: 0, torso: 0.04, head: -0.06,
        thF: 0.10, shF: -0.14, thB: -0.06, shB: -0.12,
        aF: -1.54, fF: 0.13, aB: -1.16, fB: 0.19
      };
      const zIdleP = {
        bob: br * (isHulk ? 1.15 : 0.7),
        torso: isHulk ? (0.15 + br * 0.025) : (rig.isRefRig ? (rig.track === 'ref_runner' ? 0.34 : 0.18) : (rig.track === 'runner' ? 0.20 : 0.11)),
        head: br * 0.04,
        thF: isHulk ? 0.34 : (rig.isRefRig ? 0.36 : 0.20),
        shF: isHulk ? -0.30 : (rig.isRefRig ? -0.36 : -0.20),
        thB: isHulk ? -0.30 : (rig.isRefRig ? -0.32 : -0.16),
        shB: isHulk ? -0.22 : (rig.isRefRig ? -0.22 : -0.14),
        aF: (rig.track === 'tank' ? -0.70 : (isHulk ? -0.22 : (rig.isRefRig ? (rig.track === 'ref_bucket' ? -1.42 : -1.32) : (rig.isBossRig ? 0.22 : 0.08)))) + br * 0.06,
        fF: rig.isRefRig ? (rig.track === 'ref_bucket' ? 0.30 : 0.52) : (rig.isBossRig ? 0.14 : 0.20),
        aB: (rig.track === 'tank' ? -0.78 : (isHulk ? -0.08 : (rig.isRefRig ? (rig.track === 'ref_bucket' ? -1.24 : -0.96) : -0.12))) - br * 0.06,
        fB: rig.isRefRig ? (rig.track === 'ref_bucket' ? 0.26 : 0.38) : 0.18
      };
      // Bend the knees first, let the shoulders follow. Never snap from the
      // walk cycle to the landing silhouette midway through a fall.
      if (opts.fall) {
        const f = opts.fall, drop = Math.sin(Math.PI * f);
        for (const key of Object.keys(restingPose)) zIdleP[key] += (restingPose[key]-zIdleP[key])*f;
        zIdleP.thF += drop*.66; zIdleP.shF -= drop*1.03;
        zIdleP.thB -= drop*.16; zIdleP.shB -= drop*.58;
        zIdleP.head -= drop*.21; zIdleP.torso -= drop*.17;
        zIdleP.aF += drop*.45; zIdleP.aB -= drop*.34;
      }
      let zGndP = zIdleP;
      if (zMb > 0.001) {
        const zWalkP = sampleTrack(trackFrames, stride / (Math.PI * 2), _poseScratch);
        zGndP = blendPoses(zIdleP, zWalkP, zMb, _poseBlend);
      }
      let pose = zGndP;
      if (zAb > 0.001) {
        const zAirP = { bob: 5.0, torso: 0.30, head: -0.14, thF: 0.72, shF: -0.90, thB: -0.54, shB: -0.60, aF: 0.38, fF: 0.24, aB: 0.20, fB: 0.32 };
        pose = blendPoses(zGndP, zAirP, zAb, _poseAlt);
      }

      // Chronological Windup -> Overhead Cleave Slam -> Recovery (atkProg: 0 -> 1)
      let atkTorso = 0, atkArmF = 0, atkForeF = 0, atkArmB = 0, lungeStep = 0;
      if (lunge > 0) {
        const atkProg = Math.max(0, Math.min(1, 1 - lunge));
        const isHeavy = !!(rig.isBossRig || rig.track === 'tank');
        const ampUp = rig.isOnePieceArm ? 0.88 : (isHeavy ? 0.78 : 0.58);
        const ampDown = rig.isOnePieceArm ? 1.56 : (isHeavy ? 1.42 : 1.08);
        const ampRec = rig.isOnePieceArm ? 0.68 : (isHeavy ? 0.64 : 0.50);
        if (atkProg < 0.45) {
          // Phase 1: Raise cleaver / shock-baton / BOTH Hulk arms HIGH overhead!
          const u = atkProg / 0.45;
          const e = 1 - Math.pow(1 - u, 2);
          atkTorso = -0.18 * e;
          atkArmF  = ampUp * e;
          atkForeF = (isHeavy ? 0.62 : 0.36) * e;
          atkArmB  = (isHulk ? ampUp * 0.86 : -0.20) * e;
          lungeStep = -2.5 * e;
        } else if (atkProg < 0.74) {
          // Phase 2: Crash blade / TWO-FISTED HULK SMASH all the way DOWN & lunge forward into hero!
          const u = (atkProg - 0.45) / 0.29;
          const e = 1 - Math.pow(1 - u, 3);
          atkTorso = -0.18 + 0.50 * e;
          atkArmF  = ampUp - ampDown * e;
          atkForeF = (isHeavy ? 0.62 : 0.36) - (isHeavy ? 1.18 : 0.60) * e;
          atkArmB  = isHulk ? (ampUp * 0.86 - ampDown * 0.88 * e) : (-0.20 + 0.42 * e);
          lungeStep = -2.5 + (isHeavy ? 17.5 : 11.0) * e;
        } else {
          // Phase 3: Recover cleanly to stance
          const rem = 1 - (atkProg - 0.74) / 0.26;
          atkTorso = 0.32 * rem;
          atkArmF  = -ampRec * rem;
          atkForeF = -(isHeavy ? 0.56 : 0.24) * rem;
          atkArmB  = (isHulk ? -ampRec * 0.88 : 0.22) * rem;
          lungeStep = (isHeavy ? 15.0 : 8.5) * rem;
        }
      }

      const limpHunch = legCrippled ? (0.18 + Math.abs(Math.sin(stride)) * 0.14) : 0;
      const specTorso = (opts.crouchPose ? 0.34 : 0)
        + (opts.sawStuck ? (0.48 + Math.sin(time * 42) * 0.06) : 0)
        + (opts.exhausted ? (0.32 + Math.sin(time * 9.5) * 0.08) : 0)
        + (opts.raiseRitual ? -0.22 : 0)
        + (opts.packBoost ? 0.14 : 0);
      const torsoLean = pose.torso + limpHunch + atkTorso + specTorso - flinch * 0.26;
      const lungeShiftX = dir * lungeStep - dir * flinch * 4.8 + (opts.sawStuck ? Math.sin(time * 48) * 1.6 : 0);

      const isCrawler = !!opts.isCrawler && !rig.isBossRig;
      rec.torsoM.scale.set(1,1,1);
      rec.shinFM.visible = true;
      rec.headM.scale.set(1,1,1);
      if (isCrawler) {
        const lower = 1 - Math.min(1, (opts.fallToCrawl || 0) / .42);
        const u = lower*lower*(3-2*lower), rest = opts.fall || 0;
        const live = 1 - rest;
        // Keep the head and shoulder dimensions from the donor. Cap only the
        // exceptional runners/tanks, preserving the first frame of the fall.
        const crawlH = Math.min(182, drawH);
        const cs = (drawH + (crawlH - drawH) * u) / 100;
        rec.root.position.set(sx, sp.viewH - opts.y, 0);
        rec.root.rotation.z = 0;
        rec.root.scale.set(flipX * cs, cs, 1);
        setOrd(rec.headM, baseOrd + 18);
        const cp = opts.crawlPhase ?? stride;
        const effort = zMb * live;
        const pull = Math.sin(cp*2) * effort;
        const hip = (1-u)*25 + u * (9.5 + live*(1.1 + pull*1.08 + Math.sin(time*3.1)*.29));
        const lean = .21 + u*(1.028 + rest*.287 + pull*.056 + atkTorso*.19);
        const tr = -dir*lean;
        rec.pelvis.position.set(lungeShiftX + dir*pull*1.6, hip, 0);
        rec.pelvis.rotation.z = 0;
        rec.torsoG.position.set(0, 0, 0);
        rec.torsoG.rotation.z = tr;
        // The far leg is the one shed by combat. The near thigh and boot
        // remain attached, dragging with a small phase lag behind the hip.
        rec.thighFG.visible = true;
        rec.thighBG.visible = u < .31;
        rec.thighFG.position.set(rig.torso.hipF[0]+u*4, rig.torso.hipF[1]-u*1.6,0);
        rec.thighBG.position.set(...rig.torso.hipB,0);
        const drag = Math.sin(cp*2-.91)*effort;
        rec.thighFG.rotation.z = -dir*(u*(1.25+.038*drag) - (1-u)*pose.thF);
        rec.thighBG.rotation.z = -dir*u*1.51;
        rec.shinFG.rotation.z = -dir*(u*(.39-.064*drag) - (1-u)*pose.shF);
        rec.shinBG.rotation.z = -dir*u*.28;
        rec.shinBM.visible = !legCrippled;
        rec.torsoM.scale.x = 1 - .16*u;
        rec.headG.position.set(rig.torso.neck[0],rig.torso.neck[1] + 1.8*u,0);
        rec.headG.visible = !headless;
        rec.headG.rotation.z = -tr*.89 + dir*(.055*live - 1.14*rest + flinch*.085 + pull*.04);
        rec.headG.scale.set(1,1,1);
        // Alternate a planted palm with a reaching arm. Solve in torso space
        // so the shoulder does not slip as the upper body rises and falls.
        const support = (front,phase) => {
          const pivot = front ? rig.torso.shF : rig.torso.shB;
          const arm = front ? rec.armFG : rec.armBG;
          const fore = front ? rec.foreFG : rec.foreBG;
          arm.visible = !front || !armLost;
          const localX = pivot[0]*(1-.16*u);
          arm.position.set(localX,pivot[1],0);
          const shoulderY = hip + localX*Math.sin(tr) + pivot[1]*Math.cos(tr);
          const cycle = ((phase/(Math.PI*2))%1+1)%1;
          const swing = Math.max(0, (cycle-.57)/.43);
          const advance = swing*swing*(3-2*swing);
          const lift = Math.sin(swing*Math.PI)*4.65*effort;
          const drop = Math.max(.2,shoulderY - 3.75 - lift);
          // Counter the distance travelled during support. The free hand then
          // reaches forward while its partner remains on the road.
          const strideLen = 56 / Math.max(1.32,cs);
          const reach = (front ? 13 : 15) + (.285-cycle+advance)*strideLen*effort - pull*1.6 + rest*4;
          if (!fore || !rig.arm_upper) {
            // One-piece artwork already includes a bent elbow. Subtract
            // that angle before aiming the hand at the pavement.
            const part = front ? rig.arm_weapon_1p : rig.arm_back_1p;
            const authored = part ? Math.atan2(part.h * (.83-part.piv[1]),
              part.w * (part.piv[0] - .12)) : .42;
            const reachAngle = Math.asin(Math.min(.95,drop/Math.max(20,(part?.w || 32)*.86)));
            arm.rotation.z = -tr - dir * (reachAngle - authored + .08 * effort * Math.cos(phase));
            return;
          }
          const upper = rig.arm_upper.boneLen, lowerArm = rig.arm_fore.gripLen || 14;
          const dx = Math.min(reach,Math.sqrt(Math.max(2,Math.pow(upper+lowerArm-.15,2)-drop*drop)));
          // Bend toward the chest when the elbow would sink below the road.
          const elbow = solve2BoneUp(0,0,dx,-drop,upper,lowerArm,-1);
          if (elbow[1] < -shoulderY+2.7) solve2BoneUp(0,0,dx,-drop,upper,lowerArm,1);
          const a = Math.atan2(elbow[1],elbow[0]);
          const b = Math.atan2(-drop-elbow[1],dx-elbow[0]);
          arm.rotation.z = dir*a - tr;
          fore.rotation.z = dir*(b-a);
        };
        support(false,cp+Math.PI);
        support(true,cp);
        rec.stumpM.position.set(...rig.torso.shF,0);
        rec.stumpM.visible = armLost;
        if (rec.shieldM) rec.shieldM.visible = false;
        this._setFlash(rec,!!opts.useWhite);
        poseFace(rec, opts, flinch);
        return;
      }

      rec.thighFG.visible = true;
      rec.thighBG.visible = true;
      rec.headG.position.set(rig.torso.neck[0], rig.torso.neck[1], 0);
      rec.armFG.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
      rec.armBG.position.set(rig.torso.shB[0], rig.torso.shB[1], 0);
      rec.stumpM.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);

      const effThB = legCrippled ? -0.38 : pose.thB;
      const effShB = legCrippled ? -0.55 : pose.shB;
      const minSole = legCrippled
        ? (rig.torso.hipF[1] - rig.thigh.boneLen * Math.cos(dir * pose.thF) - rig.shin.soleDrop * Math.cos(dir * (pose.thF + pose.shF)))
        : this._calcMinSoleY(rig, pose.thF, pose.shF, effThB, effShB, dir);
      const weightShift = rig.isBossRig ? Math.min(1,Math.abs(atkTorso)*3.1) : 0;
      const specPelvisDrop = -weightShift*2.85 + (opts.crouchPose ? -8.5 : 0) + (opts.sawStuck ? -5.0 : 0) + (opts.exhausted ? (-4.5 + Math.sin(time * 9.5) * 1.8) : 0);
      const pelvisY = isAir ? 23.0 : (-minSole + Math.max(0, pose.bob * 0.35) + specPelvisDrop - (legCrippled ? Math.abs(Math.sin(stride)) * 2.4 : 0));

      rec.pelvis.position.set(lungeShiftX, pelvisY, 0);
      rec.pelvis.rotation.z = opts.launchRot ? (-dir * opts.launchRot) : (opts.backflipRot ? (dir * opts.backflipRot) : 0);
      rec.thighFG.position.set(rig.torso.hipF[0], rig.torso.hipF[1], 0);
      rec.thighBG.position.set(rig.torso.hipB[0], rig.torso.hipB[1], 0);
      const crouchKnee = opts.crouchPose ? 0.55 : weightShift*.25;
      rec.thighFG.rotation.z = dir * (pose.thF + crouchKnee);
      rec.shinFG.rotation.z  = dir * (pose.shF - crouchKnee * 1.35);
      rec.thighBG.rotation.z = dir * (effThB - crouchKnee * 0.35);
      rec.shinBG.rotation.z  = dir * (effShB - crouchKnee * 0.85);
      rec.shinBM.visible = !legCrippled;

      const pSeed = opts.phaseSeed || 0;
      const pHunch = rig.isRefRig ? (Math.sin(pSeed * 11.7) * .049) : 0;
      const pArmBiasF = rig.isRefRig ? (Math.cos(pSeed * 7.3) * 0.16) : 0;
      const pArmBiasB = rig.isRefRig ? (Math.sin(pSeed * 13.1) * 0.16) : 0;
      const pHeadTilt = rig.isRefRig ? (Math.cos(pSeed * 9.1) * 0.055) : 0;

      const torsoRotZ = -dir * (torsoLean + pHunch - (rig.isRefRig ? flinch * .11 : 0));
      rec.torsoG.position.set(0, 0, 0);
      rec.torsoG.rotation.z = torsoRotZ;

      rec.headG.visible = !headless;
      if (!headless) {
        const jawNod = Math.sin(stride * 2.0 + time * 4.2 + pSeed * 2.1) * 0.048 * (0.4 + zMb * 0.6);
        if (k === 'screamer') {
          rec.headG.rotation.z = -torsoRotZ * 0.85 - dir * (pose.head + jawNod) + dir * flinch * 0.22;
        } else {
          // Expressive head/jaw bob in gait + dramatic backward head whip on bullet impact (Reference style!)
          const flSnap = .31;
          rec.headG.rotation.z = -torsoRotZ * 0.35 - dir * (pose.head + jawNod + pHeadTilt) + dir * flinch * flSnap + (opts.exhausted ? (-dir * 0.24) : 0);
        }
      }

      const swingMult = rig.isOnePieceArm ? (rig.isBossRig ? 1.11 : 1.24) : 1.0;
      // Positive flArm raises hanging zombie arms UP & OUT defensively when struck by gunfire (1:1 Hit Walker #2 in reference!)
      const flArmF = rig.isRefRig ? (flinch * .54) : 0;
      const flArmB = rig.isRefRig ? (flinch * .35) : 0;
      const specArmF = (opts.raiseRitual ? 1.15 : 0) + (opts.sawStuck ? (-0.95 + Math.sin(time * 45) * 0.14) : 0) + (opts.whirlSpin ? -0.25 : 0) + (opts.packBoost ? 0.26 : 0) + (opts.riseFrac > 0 ? 0.85 : 0);
      const specArmB = (opts.raiseRitual ? 1.05 : 0) + (opts.packBoost ? 0.32 : 0) + (opts.riseFrac > 0 ? 0.78 : 0);
      rec.armBG.rotation.z = -(pose.aB * swingMult + pArmBiasB + atkArmB + specArmB + flArmB);
      if (rec.foreBG) rec.foreBG.rotation.z = -(pose.fB + flArmB * 0.42);

      rec.armFG.visible = !armLost;
      rec.stumpM.visible = armLost && !(rig.isRefRig && opts.collapseRot);
      if (!armLost) {
        rec.armFG.rotation.z = -(pose.aF * swingMult + pArmBiasF + atkArmF + specArmF + flArmF);
        if (rec.foreFG) rec.foreFG.rotation.z = -(pose.fF + atkForeF + flArmF * 0.48);
      }

      if (rec.shieldM) {
        rec.shieldM.visible = opts.hasArmor !== false;
        const bashX = lunge > 0 ? (-Math.sin(lunge * Math.PI) * 5.5) : 0;
        rec.shieldM.position.set(-14.5 + bashX, 16.5 + Math.sin(stride) * 1.1, 0);
        rec.shieldM.rotation.z = -torsoRotZ * 0.65 + (moving ? Math.sin(stride) * 0.05 : 0);
      }

      this._setFlash(rec, !!opts.useWhite);
      poseFace(rec, opts, flinch);
    },

    queueSeveredHead(typeKey, x, y, height, flipX, rot) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready) return;
      const k = this._resolveZombieKey(typeKey);
      const tpl = this._templates[k];
      if (!tpl) return;
      const headPart = tpl.parts.head || tpl.parts.torso;
      const rec = this._acquire('zdp_head_' + k, () => {
        const T = global.THREE;
        const root = new T.Group();
        const m = new T.Mesh(headPart.geo, headPart.frontMat);
        m.frustumCulled = false;
        root.add(m);
        return { root: root, mesh: m };
      });
      if (!rec) return;
      const sc = ((height || 220) * 0.85) / 100.0;
      setOrd(rec.mesh, (500 + (++sp._drawSeq)) * 30);
      rec.root.position.set(x - (sp._cameraX || 0), sp.viewH - y, 0);
      rec.root.scale.set((flipX || 1) * sc, sc, 1);
      rec.root.rotation.z = -(rot || 0);
    },

    queueSeveredArm(typeKey, x, y, height, flipX, rot) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready) return;
      const k = this._resolveZombieKey(typeKey);
      const tpl = this._templates[k];
      if (!tpl) return;
      const armPart = tpl.parts.arm_fore || tpl.parts.arm_weapon_1p || tpl.parts.arm_cleaver_1p || tpl.parts.arm_baton_1p;
      if (!armPart) return;
      const rec = this._acquire('zdp_arm_' + k, () => {
        const T = global.THREE;
        const root = new T.Group();
        const m = new T.Mesh(armPart.geo, armPart.frontMat);
        m.frustumCulled = false;
        root.add(m);
        return { root: root, mesh: m };
      });
      if (!rec) return;
      const sc = ((height || 220) * 0.95) / 100.0;
      setOrd(rec.mesh, (500 + (++sp._drawSeq)) * 30);
      rec.root.position.set(x - (sp._cameraX || 0), sp.viewH - y, 0);
      rec.root.scale.set((flipX || 1) * sc, sc, 1);
      rec.root.rotation.z = -(rot || 0);
    },

    queueSeveredLeg(typeKey, x, y, height, flipX, rot) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready) return;
      const k = this._resolveZombieKey(typeKey);
      const tpl = this._templates[k];
      if (!tpl || !tpl.parts.shin) return;
      const rec = this._acquire('zdp_leg_' + k, () => {
        const T = global.THREE;
        const root = new T.Group();
        const m = new T.Mesh(tpl.parts.shin.geo, tpl.parts.shin.frontMat);
        m.frustumCulled = false;
        root.add(m);
        return { root: root, mesh: m };
      });
      if (!rec) return;
      const sc = ((height || 220) * 0.95) / 100.0;
      setOrd(rec.mesh, (500 + (++sp._drawSeq)) * 30);
      rec.root.position.set(x - (sp._cameraX || 0), sp.viewH - y, 0);
      rec.root.scale.set((flipX || 1) * sc, sc, 1);
      rec.root.rotation.z = -(rot || 0);
    },

    queueCorpse(typeKey, x, y, height, flipX, prog, decapitated, splitHalf, bloodColor, deathStyle, isCrawler, body = {}) {
      const t = Math.min(1, Math.max(0,prog));
      const settle = Math.max(0,(t-.82)/.18);
      const fall = Math.min(1,t/.82);
      const ease = fall * (.2 + .8*fall) - Math.sin(settle*Math.PI)*.024;
      // Let the knees fold under a large boss on narrow screens. Calculate
      // the pivot once in world space so the body never follows the camera.
      if (body.bossId) {
        const sp = global.SpineWebGL, dir = body.fallDir || flipX;
        if (body.foldOffset == null && sp?.viewW) {
          const px = x - (sp._cameraX || 0);
          const room = dir > 0 ? sp.viewW-px : px;
          body.foldOffset = px < 0 || px > sp.viewW ? 0
            : Math.min(height*.60, Math.max(0,height*.86 + 23 - room));
        }
        x -= dir * (body.foldOffset || 0) * ease;
      }
      this.queueZombie(typeKey, {
        x, y, height, flipX, moving:false, isCrawler:!!isCrawler,
        headless:!!decapitated, armLost:!!splitHalf, hasArmor:!!body.hasArmor,
        legCrippled:!!body.legCrippled, scaleVar:body.scaleVar || 1,
        walkDistance:body.walkDistance, phaseSeed:body.phaseSeed || 0, stridePhase:body.stridePhase || 0,
        moveBlend:(body.moveBlend || 0)*Math.max(0,1-t*3),
        useWhite:deathStyle === 'zap' && prog < .12,
        collapseRot:ease * 1.55, fall:ease, fallDir:body.fallDir || flipX,
        zOrder:-60, time:0
      });
    },

    // ========================================================================
    // 3. CYBER-HOUND & PLAGUE HOUND
    // ========================================================================
    hasMech() { return false; },
    queueMech() {},

    _queueHoundZombie(tpl, opts) {
      const sp = global.SpineWebGL;
      const rig = tpl.rig;
      const P = tpl.parts;
      const rec = this._acquire('zdp_' + (tpl.id || 'hound_z'), () => {
        const T = global.THREE;
        const root = new T.Group();
        const pelvis = new T.Group();
        root.add(pelvis);
        const legHB = new T.Mesh(P.leg_hind.geo, P.leg_hind.backMat); legHB.frustumCulled = false;
        const legFB = new T.Mesh(P.leg_front.geo, P.leg_front.backMat); legFB.frustumCulled = false;
        const torsoM = new T.Mesh(P.torso.geo, P.torso.frontMat); torsoM.frustumCulled = false;
        const legHF = new T.Mesh(P.leg_hind.geo, P.leg_hind.frontMat); legHF.frustumCulled = false;
        const legFF = new T.Mesh(P.leg_front.geo, P.leg_front.frontMat); legFF.frustumCulled = false;
        pelvis.add(legHB, legFB, torsoM, legHF, legFF);
        return { root: root, pelvis: pelvis, legHB: legHB, legFB: legFB, torsoM: torsoM, legHF: legHF, legFF: legFF };
      });
      if (!rec) return;
      const sc = ((opts.height || 132) * (opts.scaleVar || 1)) / 100.0;
      const flipX = opts.flipX || 1;
      const moving = !!opts.moving;
      const stride = opts.stridePhase || 0;
      const time = opts.time || 0;
      const lunge = opts.attackLunge || 0;
      const deadProg = opts.collapseRot ? Math.min(1, opts.collapseRot / 1.46) : 0;
      const sx = opts.x - (sp._cameraX || 0);
      const sy = sp.viewH - opts.y;
      const baseOrd = ((opts.zOrder !== undefined ? (100 + opts.zOrder) : (120 + (++sp._drawSeq))) * 30);
      setOrd(rec.legHB,  baseOrd + 1);
      setOrd(rec.legFB,  baseOrd + 2);
      setOrd(rec.torsoM, baseOrd + 8);
      setOrd(rec.legHF,  baseOrd + 12);
      setOrd(rec.legFF,  baseOrd + 13);

      const useW = !!opts.useWhite;
      rec.torsoM.material = useW ? P.torso.whiteMat : P.torso.frontMat;
      rec.legFF.material  = useW ? P.leg_front.whiteMat : P.leg_front.frontMat;
      rec.legFB.material  = useW ? P.leg_front.whiteMat : P.leg_front.backMat;
      rec.legHF.material  = useW ? P.leg_hind.whiteMat  : P.leg_hind.frontMat;
      rec.legHB.material  = useW ? P.leg_hind.whiteMat  : P.leg_hind.backMat;

      rec.root.position.set(sx, sy, 0);
      rec.root.scale.set(flipX * sc, sc, 1);

      // Dead hound collapses flat onto its side on the asphalt (NEVER 60-90 deg vertical on its tail!)
      if (deadProg > 0) {
        rec.root.rotation.z = -flipX * (0.12 * deadProg);
        rec.pelvis.position.set(0, 34.0 * (1 - deadProg) + 12.5 * deadProg, 0);
        rec.torsoM.rotation.z = 0.08 * deadProg;
        rec.legFF.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
        rec.legFB.position.set(rig.torso.shB[0], rig.torso.shB[1], 0);
        rec.legHF.position.set(rig.torso.hipF[0], rig.torso.hipF[1], 0);
        rec.legHB.position.set(rig.torso.hipB[0], rig.torso.hipB[1], 0);
        rec.legFF.rotation.z = -1.12 * deadProg;
        rec.legFB.rotation.z = -0.88 * deadProg;
        rec.legHF.rotation.z =  1.10 * deadProg;
        rec.legHB.rotation.z =  0.86 * deadProg;
        return;
      }

      rec.root.rotation.z = 0;
      const pant = Math.sin(time * 7.0);
      let lungeX = 0, biteRot = 0, slashF = 0, braceH = 0, biteHop = 0;
      if (lunge > 0) {
        const atkP = 1 - lunge;
        const arc = Math.sin(atkP * Math.PI);
        lungeX = -14.0 * arc;
        biteHop = 4.2 * arc;
        biteRot = atkP < 0.42 ? (-0.18 * (atkP / 0.42)) : (0.20 * Math.sin(((atkP - 0.42) / 0.58) * Math.PI));
        slashF = -0.58 * arc;
        braceH = 0.36 * arc;
      }

      // Dynamic Predator Rotary Gallop: wide fore/hind extension + knee-tuck lift on airborne recovery + torso stretch/bunch!
      const hMb = (opts.moveBlend !== undefined && opts.moveBlend !== null) ? Math.max(0, Math.min(1, opts.moveBlend)) : (moving ? 1 : 0);
      const ph = stride;
      // Front lead/trail & Hind drive/trail phases (authentic rotary canine gallop!)
      const sNearF = Math.sin(ph);
      const sFarF  = Math.sin(ph - 0.85);
      const sNearH = Math.sin(ph + 2.45);
      const sFarH  = Math.sin(ph + 1.65);
      const liftNF = Math.max(0, Math.cos(ph));
      const liftFF = Math.max(0, Math.cos(ph - 0.85));
      const liftNH = Math.max(0, -Math.cos(ph + 2.45));
      const liftFH = Math.max(0, -Math.cos(ph + 1.65));

      const gallopBob = (Math.sin(ph - 0.4) * 4.2 + 2.0) * hMb + (pant * 0.65 + biteHop) * (1 - hMb);
      const spinePitch = (Math.cos(ph - 0.3) * 0.16) * hMb + (biteRot + pant * 0.02) * (1 - hMb);
      const bodyStretch = 1.0 + (Math.sin(ph - 0.3) * 0.055) * hMb;

      rec.pelvis.position.set(lungeX, 32.5 + gallopBob, 0);
      rec.torsoM.rotation.z = spinePitch;
      rec.torsoM.scale.set(bodyStretch, 2 - bodyStretch, 1);

      rec.legFF.position.set(rig.torso.shF[0], rig.torso.shF[1] + liftNF * 2.8 * hMb, 0);
      rec.legFB.position.set(rig.torso.shB[0], rig.torso.shB[1] + liftFF * 2.5 * hMb, 0);
      rec.legHF.position.set(rig.torso.hipF[0], rig.torso.hipF[1] + liftNH * 2.8 * hMb, 0);
      rec.legHB.position.set(rig.torso.hipB[0], rig.torso.hipB[1] + liftFH * 2.5 * hMb, 0);

      // Compress Y slightly during airborne knee-tuck so paws visibly fold off the pavement instead of swinging like rigid stilts!
      rec.legFF.scale.set(1, 1 - liftNF * 0.22 * hMb, 1);
      rec.legFB.scale.set(1, 1 - liftFF * 0.20 * hMb, 1);
      rec.legHF.scale.set(1, 1 - liftNH * 0.22 * hMb, 1);
      rec.legHB.scale.set(1, 1 - liftFH * 0.20 * hMb, 1);

      rec.legFF.rotation.z = (-sNearF * 0.72 - 0.06) * hMb + (-0.08 + slashF + pant * 0.03) * (1 - hMb);
      rec.legFB.rotation.z = (-sFarF  * 0.66 - 0.04) * hMb + (0.08 + slashF * 0.6 - pant * 0.025) * (1 - hMb);
      rec.legHF.rotation.z = (-sNearH * 0.74 + 0.10) * hMb + (0.10 + braceH - pant * 0.025) * (1 - hMb);
      rec.legHB.rotation.z = (-sFarH  * 0.68 + 0.08) * hMb + (-0.06 + braceH * 0.6 + pant * 0.02) * (1 - hMb);
    },

    queueDog(opts) {
      const sp = global.SpineWebGL;
      if (!sp || !sp._activeFrame || !this.ready || !this._templates.dog) return;
      const tpl = this._templates.dog;
      const rig = tpl.rig;
      const P = tpl.parts;
      const rec = this._acquire('zdp_dog', () => {
        const T = global.THREE;
        const root = new T.Group();
        const pelvis = new T.Group();
        root.add(pelvis);

        const legHB = new T.Mesh(P.leg_hind.geo, P.leg_hind.backMat); legHB.frustumCulled = false;
        const legFB = new T.Mesh(P.leg_front.geo, P.leg_front.backMat); legFB.frustumCulled = false;
        const torsoM = new T.Mesh(P.torso.geo, P.torso.frontMat); torsoM.frustumCulled = false;
        const legHF = new T.Mesh(P.leg_hind.geo, P.leg_hind.frontMat); legHF.frustumCulled = false;
        const legFF = new T.Mesh(P.leg_front.geo, P.leg_front.frontMat); legFF.frustumCulled = false;
        pelvis.add(legHB, legFB, torsoM, legHF, legFF);
        return { root: root, pelvis: pelvis, legHB: legHB, legFB: legFB, torsoM: torsoM, legHF: legHF, legFF: legFF };
      });
      if (!rec) return;

      const sc = (opts.height || 105) / 100.0;
      const flipX = opts.flipX || 1;
      const moving = !!opts.moving;
      const stride = opts.stridePhase || 0;
      const lunge = opts.lunge || 0;
      const time = opts.time || 0;

      const sx = opts.x - (sp._cameraX || 0);
      const sy = sp.viewH - opts.y;
      const baseOrd = ((120 + (++sp._drawSeq)) * 30);
      setOrd(rec.legHB,  baseOrd + 1);
      setOrd(rec.legFB,  baseOrd + 2);
      setOrd(rec.torsoM, baseOrd + 8);
      setOrd(rec.legHF,  baseOrd + 12);
      setOrd(rec.legFF,  baseOrd + 13);

      rec.root.position.set(sx, sy, 0);
      rec.root.scale.set(flipX * sc, sc, 1);

      const phD = stride * 1.10;
      const bob = moving ? (Math.cos(phD * 2 - 0.35) * 2.8 + 1.8) : Math.sin(time * 4.0) * 0.8;
      const pitch = moving ? (-Math.sin(phD + 0.85) * 0.13) : (lunge * 0.18);
      rec.pelvis.position.set(lunge * 8.0, 36.5 + bob, 0);
      rec.torsoM.rotation.z = pitch;

      rec.legFF.position.set(rig.torso.shF[0], rig.torso.shF[1], 0);
      rec.legFB.position.set(rig.torso.shB[0], rig.torso.shB[1], 0);
      rec.legHF.position.set(rig.torso.hipF[0], rig.torso.hipF[1], 0);
      rec.legHB.position.set(rig.torso.hipB[0], rig.torso.hipB[1], 0);

      rec.legFF.rotation.z = moving ? Math.sin(phD) * 0.56 : 0.08;
      rec.legFB.rotation.z = moving ? Math.sin(phD - 1.15) * 0.50 : -0.08;
      rec.legHF.rotation.z = moving ? -Math.sin(phD + 0.18) * 0.56 : -0.10;
      rec.legHB.rotation.z = moving ? -Math.sin(phD - 0.97) * 0.50 : 0.06;
    }
  };

  global.ZDPuppet = ZDPuppet;
})(window);
