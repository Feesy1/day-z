(function (global) {
  'use strict';

  const WEAPON_SVGS = {
    pistol: '<svg viewBox="0 0 120 50"><path d="M22 14h56v12H54l-6 18H30l6-18H22z" fill="#64748b" stroke="#090b10" stroke-width="3"/><rect x="25" y="10" width="52" height="7" rx="2" fill="#e2e8f0" stroke="#090b10" stroke-width="2.5"/><rect x="38" y="16" width="24" height="4" fill="#facc15"/><rect x="77" y="14" width="14" height="7" fill="#1e293b" stroke="#090b10" stroke-width="2.5"/><rect x="72" y="7" width="4" height="4" fill="#ef4444"/></svg>',
    deagle: '<svg viewBox="0 0 120 50"><path d="M18 12h72v14H56l-7 20H29l7-20H18z" fill="#cbd5e1" stroke="#090b10" stroke-width="3"/><rect x="22" y="9" width="66" height="8" rx="2" fill="#f8fafc" stroke="#090b10" stroke-width="2.5"/><rect x="30" y="16" width="48" height="5" fill="#f59e0b"/><rect x="88" y="12" width="14" height="10" fill="#1e293b" stroke="#090b10" stroke-width="2.5"/><rect x="84" y="6" width="5" height="5" fill="#ef4444"/></svg>',
    uzi: '<svg viewBox="0 0 120 50"><path d="M22 12h48v15H56v19H42V27H22z" fill="#334155" stroke="#090b10" stroke-width="3"/><rect x="70" y="15" width="26" height="7" fill="#1e293b" stroke="#090b10" stroke-width="2.5"/><rect x="27" y="15" width="38" height="4" fill="#64748b"/><rect x="28" y="21" width="26" height="4" fill="#f97316"/><rect x="44" y="34" width="10" height="12" fill="#1e232b" stroke="#090b10" stroke-width="2"/><rect x="45" y="38" width="8" height="3" fill="#facc15"/></svg>',
    shotgun: '<svg viewBox="0 0 120 50"><path d="M8 26l18-11h16v13H26l-10 13H6z" fill="#9a4d22" stroke="#090b10" stroke-width="3"/><rect x="38" y="12" width="72" height="8" fill="#cbd5e1" stroke="#090b10" stroke-width="3"/><rect x="38" y="20" width="58" height="6" fill="#334155" stroke="#090b10" stroke-width="2.5"/><rect x="54" y="20" width="28" height="9" rx="2" fill="#f59e0b" stroke="#090b10" stroke-width="2.5"/><rect x="42" y="15" width="10" height="4" fill="#facc15"/></svg>',
    doublebarrel: '<svg viewBox="0 0 120 50"><path d="M10 27l18-10h14v12H26l-10 12H8z" fill="#7c2d12" stroke="#090b10" stroke-width="3"/><rect x="40" y="13" width="60" height="9" fill="#94a3b8" stroke="#090b10" stroke-width="3"/><rect x="40" y="21" width="42" height="6" fill="#78350f" stroke="#090b10" stroke-width="2.5"/></svg>',
    mp5: '<svg viewBox="0 0 120 50"><rect x="10" y="17" width="18" height="7" fill="#1e293b" stroke="#090b10" stroke-width="2.5"/><rect x="26" y="12" width="50" height="14" rx="2" fill="#1f2937" stroke="#090b10" stroke-width="3"/><rect x="30" y="15" width="38" height="4" fill="#38bdf8"/><path d="M52 26h10l7 18H59z" fill="#334155" stroke="#090b10" stroke-width="2.5"/><rect x="76" y="14" width="32" height="9" rx="3" fill="#0f172a" stroke="#090b10" stroke-width="2.5"/><rect x="42" y="6" width="14" height="6" fill="#334155" stroke="#090b10" stroke-width="2"/></svg>',
    katana: '<svg viewBox="0 0 120 50"><path d="M8 35l25-6 4 7-25 6z" fill="#991b1b" stroke="#090b10" stroke-width="2.5"/><rect x="34" y="20" width="7" height="19" rx="2" fill="#facc15" stroke="#090b10" stroke-width="2.5"/><path d="M41 26L114 8l-9 13-64 12z" fill="#f1f5f9" stroke="#090b10" stroke-width="2.8"/><path d="M43 30L106 18" stroke="#ff3b4a" stroke-width="3"/><path d="M43 24L110 10" stroke="#ffffff" stroke-width="2"/></svg>',
    ak47: '<svg viewBox="0 0 120 50"><path d="M6 22l20-7h12v14H12z" fill="#9a4f23" stroke="#090b10" stroke-width="3"/><rect x="34" y="13" width="44" height="14" fill="#272f3d" stroke="#090b10" stroke-width="3"/><rect x="36" y="15" width="38" height="4" fill="#64748b"/><path d="M56 27h12l7 18H63z" fill="#b45309" stroke="#090b10" stroke-width="2.5"/><rect x="78" y="15" width="34" height="6" fill="#64748b" stroke="#090b10" stroke-width="2.5"/><rect x="64" y="10" width="18" height="8" fill="#f59e0b" stroke="#090b10" stroke-width="2.5"/></svg>',
    spas12: '<svg viewBox="0 0 120 50"><path d="M8 14h24v5H14v12H8z" fill="#334155" stroke="#090b10" stroke-width="2.8"/><rect x="28" y="13" width="80" height="13" rx="2" fill="#1e293b" stroke="#090b10" stroke-width="3"/><rect x="32" y="15" width="70" height="4" fill="#64748b"/><rect x="36" y="18" width="18" height="6" fill="#dc2626" stroke="#090b10" stroke-width="1.5"/><rect x="62" y="23" width="30" height="8" rx="2" fill="#475569" stroke="#090b10" stroke-width="2.5"/><path d="M36 26h12l-5 15H32z" fill="#1f2937" stroke="#090b10" stroke-width="2.5"/></svg>',
    chainsaw: '<svg viewBox="0 0 120 50"><rect x="12" y="12" width="40" height="27" rx="4" fill="#ea580c" stroke="#090b10" stroke-width="3"/><rect x="17" y="17" width="28" height="6" fill="#facc15"/><path d="M22 12v-6h20v6" fill="none" stroke="#1e293b" stroke-width="4.5"/><path d="M52 16h52c8 0 8 18 0 18H52z" fill="#e2e8f0" stroke="#090b10" stroke-width="3"/><rect x="56" y="23" width="42" height="4" fill="#dc2626"/><path d="M56 13h44M56 37h44" stroke="#090b10" stroke-width="3.5" stroke-dasharray="5 4"/></svg>',
    m4laser: '<svg viewBox="0 0 120 50"><rect x="10" y="16" width="20" height="12" fill="#1e2430" stroke="#090b10" stroke-width="3"/><rect x="30" y="14" width="46" height="13" fill="#272f3d" stroke="#090b10" stroke-width="3"/><rect x="35" y="17" width="34" height="4" fill="#94a3b8"/><rect x="44" y="6" width="19" height="8" fill="#111827" stroke="#090b10" stroke-width="2"/><path d="M51 27h10l5 16h-10z" fill="#1f2937" stroke="#090b10" stroke-width="2.5"/><rect x="76" y="16" width="34" height="6" fill="#475569" stroke="#090b10" stroke-width="2.5"/></svg>',
    crossbow: '<svg viewBox="0 0 120 50"><path d="M8 24l24-8h52v11H28l-16 11z" fill="#7c2d12" stroke="#090b10" stroke-width="3"/><path d="M78 4Q98 24 78 45" fill="none" stroke="#cbd5e1" stroke-width="5"/><line x1="78" y1="6" x2="54" y2="21" stroke="#facc15" stroke-width="2"/><line x1="78" y1="43" x2="54" y2="21" stroke="#facc15" stroke-width="2"/><line x1="54" y1="21" x2="112" y2="21" stroke="#e2e8f0" stroke-width="3.5"/><polygon points="104,15 117,21 104,27" fill="#f97316" stroke="#090b10" stroke-width="2"/></svg>',
    flamer: '<svg viewBox="0 0 120 50"><rect x="14" y="22" width="38" height="19" rx="7" fill="#dc2626" stroke="#090b10" stroke-width="3"/><rect x="20" y="28" width="26" height="5" fill="#facc15"/><rect x="24" y="11" width="56" height="12" fill="#475569" stroke="#090b10" stroke-width="3"/><rect x="80" y="13" width="20" height="8" fill="#cbd5e1" stroke="#090b10" stroke-width="2.5"/><path d="M101 17c7-9 16-6 16 0s-9 9-16 0z" fill="#f97316" stroke="#fef08a" stroke-width="2"/></svg>',
    scar: '<svg viewBox="0 0 120 50"><path d="M6 16h24v15H12z" fill="#b48a54" stroke="#090b10" stroke-width="3"/><rect x="30" y="13" width="54" height="15" rx="2" fill="#d4a359" stroke="#090b10" stroke-width="3"/><rect x="34" y="16" width="44" height="4" fill="#fde68a"/><rect x="42" y="6" width="22" height="7" fill="#1e293b" stroke="#090b10" stroke-width="2"/><rect x="54" y="28" width="12" height="16" fill="#475569" stroke="#090b10" stroke-width="2.5"/><rect x="84" y="16" width="28" height="7" fill="#334155" stroke="#090b10" stroke-width="2.5"/></svg>',
    cryo: '<svg viewBox="0 0 120 50"><rect x="14" y="13" width="56" height="22" rx="5" fill="#1e3a8a" stroke="#090b10" stroke-width="3"/><rect x="26" y="18" width="28" height="12" rx="4" fill="#38bdf8" stroke="#090b10" stroke-width="2"/><rect x="30" y="20" width="20" height="3.5" fill="#ffffff"/><rect x="70" y="15" width="32" height="16" fill="#cbd5e1" stroke="#090b10" stroke-width="3"/><circle cx="107" cy="23" r="7" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/></svg>',
    sniper: '<svg viewBox="0 0 120 50"><path d="M5 20h27v13H11z" fill="#9a7248" stroke="#090b10" stroke-width="3"/><rect x="30" y="15" width="38" height="13" fill="#475569" stroke="#090b10" stroke-width="3"/><rect x="36" y="6" width="28" height="8" rx="2" fill="#111827" stroke="#090b10" stroke-width="2.5"/><rect x="60" y="8" width="3" height="4" fill="#38bdf8"/><rect x="68" y="18" width="42" height="6" fill="#cbd5e1" stroke="#090b10" stroke-width="2.5"/><rect x="106" y="14" width="9" height="13" fill="#1e293b" stroke="#090b10" stroke-width="2"/></svg>',
    lightsaber: '<svg viewBox="0 0 120 50"><rect x="8" y="20" width="30" height="11" rx="3" fill="#334155" stroke="#090b10" stroke-width="2.8"/><rect x="14" y="22" width="10" height="7" fill="#0f172a"/><rect x="32" y="17" width="8" height="17" rx="2" fill="#94a3b8" stroke="#090b10" stroke-width="2.5"/><rect x="40" y="19" width="74" height="13" rx="6" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/><rect x="42" y="22.5" width="68" height="6" rx="3" fill="#ffffff"/></svg>',
    grenadelauncher: '<svg viewBox="0 0 120 50"><path d="M8 26l22-11h18v15H24l-14 12z" fill="#92400e" stroke="#090b10" stroke-width="3"/><rect x="44" y="11" width="58" height="18" rx="3" fill="#334155" stroke="#090b10" stroke-width="3"/><rect x="48" y="14" width="48" height="5" fill="#94a3b8"/><rect x="56" y="22" width="28" height="7" fill="#facc15" stroke="#090b10" stroke-width="2"/><circle cx="105" cy="20" r="8" fill="#f59e0b" stroke="#090b10" stroke-width="2.5"/></svg>',
    tesla: '<svg viewBox="0 0 120 50"><rect x="12" y="14" width="46" height="22" rx="4" fill="#1e293b" stroke="#090b10" stroke-width="3"/><rect x="18" y="20" width="30" height="5" fill="#facc15"/><rect x="58" y="17" width="42" height="14" fill="#0f172a" stroke="#090b10" stroke-width="3"/><ellipse cx="70" cy="24" rx="4.5" ry="13" fill="#38bdf8" stroke="#090b10" stroke-width="2"/><ellipse cx="86" cy="24" rx="4.5" ry="12" fill="#38bdf8" stroke="#090b10" stroke-width="2"/><path d="M100 24l8-9 4 9 6-7" fill="none" stroke="#67e8f9" stroke-width="3.5"/></svg>',
    m249: '<svg viewBox="0 0 120 50"><rect x="8" y="15" width="24" height="14" fill="#1e293b" stroke="#090b10" stroke-width="3"/><rect x="32" y="12" width="52" height="16" fill="#334155" stroke="#090b10" stroke-width="3"/><rect x="48" y="28" width="22" height="15" rx="2" fill="#4d7c0f" stroke="#090b10" stroke-width="2.5"/><rect x="84" y="16" width="28" height="7" fill="#94a3b8" stroke="#090b10" stroke-width="2.5"/></svg>',
    minigun: '<svg viewBox="0 0 120 50"><rect x="12" y="11" width="38" height="28" rx="4" fill="#1e293b" stroke="#090b10" stroke-width="3"/><rect x="50" y="13" width="60" height="5.5" fill="#94a3b8" stroke="#090b10" stroke-width="2"/><rect x="50" y="22" width="60" height="5.5" fill="#f1f5f9" stroke="#090b10" stroke-width="2"/><rect x="50" y="31" width="60" height="5.5" fill="#94a3b8" stroke="#090b10" stroke-width="2"/><rect x="74" y="11" width="10" height="27" fill="#facc15" stroke="#090b10" stroke-width="2.5"/></svg>',
    rpg: '<svg viewBox="0 0 120 50"><rect x="8" y="16" width="78" height="16" rx="2" fill="#4d7c0f" stroke="#090b10" stroke-width="3"/><rect x="44" y="17" width="8" height="14" fill="#facc15"/><path d="M86 11l28 13-28 13z" fill="#dc2626" stroke="#090b10" stroke-width="3"/><rect x="34" y="32" width="9" height="12" fill="#1c1917" stroke="#090b10" stroke-width="2.5"/></svg>',
    plasma: '<svg viewBox="0 0 120 50"><path d="M10 13h64l10 6v12l-10 6H10z" fill="#4c1d95" stroke="#090b10" stroke-width="3"/><rect x="24" y="18" width="42" height="13" rx="4" fill="#f97316" stroke="#090b10" stroke-width="2"/><rect x="28" y="21" width="30" height="4" fill="#fef08a"/><rect x="84" y="16" width="24" height="17" fill="#7e22ce" stroke="#090b10" stroke-width="3"/><circle cx="109" cy="24" r="7" fill="#fb923c" stroke="#fef08a" stroke-width="2"/></svg>',
    railgun: '<svg viewBox="0 0 120 50"><rect x="6" y="14" width="42" height="22" rx="3" fill="#0f172a" stroke="#090b10" stroke-width="3"/><rect x="14" y="18" width="26" height="10" rx="2" fill="#38bdf8" stroke="#090b10" stroke-width="2"/><rect x="48" y="11" width="64" height="9" fill="#94a3b8" stroke="#090b10" stroke-width="2.5"/><rect x="48" y="29" width="64" height="9" fill="#94a3b8" stroke="#090b10" stroke-width="2.5"/><rect x="48" y="21" width="66" height="7" fill="#e0f2fe"/><rect x="64" y="10" width="8" height="29" fill="#0284c7" stroke="#090b10" stroke-width="2"/><rect x="88" y="10" width="8" height="29" fill="#0284c7" stroke="#090b10" stroke-width="2"/></svg>'
  };

  // ============================================================================
  // BALANCED FIXED-STAT ARSENAL (ZERO WEAPON UPGRADES + WELL-SPACED PRICE LADDER!)
  // - M4A1 is now a true 5.56mm ballistic assault rifle (muzzle flame + smoke + hit decal!)
  // - CheyTac M200 fires a visible supersonic .408 copper bullet punching through 6 foes!
  // ============================================================================
  const WEAPONS = [
    {
      id: 'pistol', category: 'SIDEARM',
      name: { ru: 'Пистолет П220', en: 'SIG-P220' },
      desc: { ru: 'Табельный 9-мм пистолет: бесконечный боезапас, стрельба на всю длину улицы и чёткая отдача.', en: '9mm service sidearm: infinite ammo, full-screen range, reliable backup.' },
      price: 0, currency: 'cash', damage: 36, fireRate: 2.65, magSize: 99, reloadTime: 0.1,
      range: 1500, spread: 0.015, pellets: 1, pierce: 1, knockback: 95, projectileSpeed: 4200,
      infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#fef08a'
    },
    {
      id: 'deagle', category: 'HAND CANNON',
      name: { ru: 'Пустынный Орёл .50', en: 'Desert Eagle .50' },
      desc: { ru: 'Крупнокалиберный .50: тяжёлый выстрел через весь экран, мощный отброс и +22% крита!', en: 'Heavy .50 AE magnum: full-screen stopping power, knockback, and +22% crit!' },
      price: 3400, currency: 'cash', damage: 99, fireRate: 2.25, magSize: 10, reloadTime: 1.05,
      range: 1550, spread: 0.016, pellets: 1, pierce: 1, knockback: 220, projectileSpeed: 4400,
      bonusCrit: 0.22, infiniteAmmo: false, startAmmo: 80, ammoPackSize: 40, ammoPrice: 180, color: '#fde047'
    },
    {
      id: 'uzi', category: 'SMG',
      name: { ru: 'Микро-УЗИ', en: 'Micro UZI' },
      desc: { ru: 'Компактный скорострельный ПП ближнего боя: плотная очередь быстро сбивает каски и бегунов! На Ур.5 — Парные УЗИ ×2!', en: 'High-RPM compact SMG shredding rushing packs! Lv.5 Evolution unlocks Dual UZI ×2!' },
      price: 6500, currency: 'cash', damage: 35, fireRate: 10.0, magSize: 48, reloadTime: 1.10,
      range: 650, spread: 0.055, pellets: 1, pierce: 1, knockback: 60, projectileSpeed: 4100,
      infiniteAmmo: false, startAmmo: 240, ammoPackSize: 96, ammoPrice: 240, color: '#fde047'
    },
    {
      id: 'katana', category: 'MELEE',
      name: { ru: 'Катана «Рассвет»', en: 'Steel Katana' },
      desc: { ru: 'Удар по трём врагам. Взмах навстречу тесаку отбивает его в босса. Патроны не нужны.', en: 'Cut through three enemies. Time a swing to send a cleaver back at a boss. No ammo needed.' },
      price: 18000, currency: 'cash', damage: 154, fireRate: 2.35, magSize: 99, reloadTime: 0.4,
      range: 116, spread: 0, pellets: 1, pierce: 3, knockback: 250, projectileSpeed: 0,
      bonusCrit: 0.20, isMelee: true, meleeStyle: 'katana', infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#e2e8f0'
    },
    {
      id: 'doublebarrel', category: 'SHOTGUN',
      name: { ru: 'Обрез «Анаконда»', en: 'Sawed-Off Double' },
      desc: { ru: 'Медленный двуствольный монстр: 10 крупных картечин с чудовищным отбросом!', en: 'Slow, devastating double-barrel: 10 heavy pellets with massive knockback!' },
      price: 20000, currency: 'cash', damage: 52, fireRate: 1.25, magSize: 2, reloadTime: 1.15,
      range: 440, spread: 0.23, pellets: 10, pierce: 1, knockback: 380, projectileSpeed: 3800,
      infiniteAmmo: false, startAmmo: 48, ammoPackSize: 24, ammoPrice: 280, color: '#fb923c'
    },
    {
      id: 'mp5', category: 'SMG',
      name: { ru: 'Штурмовой ПП МП-5', en: 'MP5 Tactical SMG' },
      desc: { ru: 'Спецназовский 9-мм ПП: мягкая отдача, высокая кучность и +15% крита.', en: 'Spec-ops SMG: cushioned recoil, tight mid-range grouping, +15% crit.' },
      price: 26500, currency: 'cash', damage: 47, fireRate: 10.2, magSize: 50, reloadTime: 1.08,
      range: 740, spread: 0.035, pellets: 1, pierce: 1, knockback: 72, projectileSpeed: 4300,
      bonusCrit: 0.15, infiniteAmmo: false, startAmmo: 250, ammoPackSize: 100, ammoPrice: 320, color: '#fde047'
    },
    {
      id: 'ak47', category: 'RIFLE',
      name: { ru: 'Автомат АК-47', en: 'AK-47 Assault' },
      desc: { ru: 'Легендарный 7.62×39 мм: бьёт через весь экран, сочный лязг затвора и +14% крита!', en: 'Iconic 7.62x39mm rifle: full-screen reach, crisp steel bolt clack, +14% crit!' },
      price: 33000, currency: 'cash', damage: 91, bossMult: 1.12, fireRate: 6.7, magSize: 32, reloadTime: 1.22,
      range: 1550, spread: 0.034, pellets: 1, pierce: 1, knockback: 190, projectileSpeed: 4400,
      bonusCrit: 0.14, infiniteAmmo: false, startAmmo: 192, ammoPackSize: 96, ammoPrice: 490, color: '#fde68a'
    },
    {
      id: 'm4laser', category: 'RIFLE',
      name: { ru: 'Карабин М4А1', en: 'M4A1 Tactical Carbine' },
      desc: { ru: 'Армейский карабин 5.56 мм: точный огонь на всю видимую дистанцию и +22% крита!', en: '5.56mm tactical carbine: rapid full-screen accuracy, crisp muzzle flash, +22% crit!' },
      price: 47000, currency: 'cash', damage: 70, fireRate: 8.8, magSize: 36, reloadTime: 1.14,
      range: 1600, spread: 0.020, pellets: 1, pierce: 1, knockback: 160, projectileSpeed: 4500,
      hasLaser: false, bonusCrit: 0.22, infiniteAmmo: false, startAmmo: 216, ammoPackSize: 108, ammoPrice: 550, color: '#fde047'
    },
    {
      id: 'chainsaw', category: 'MELEE',
      name: { ru: 'Бензопила «Жнец»', en: 'Ripper Chainsaw' },
      desc: { ru: 'Цепь задевает до 4 зомби. Держи пилу на одном враге, чтобы быстрее сорвать броню.', en: 'The chain bites up to 4 zombies. Hold it against the same target to chew through armour faster.' },
      price: 36000, currency: 'cash', damage: 49, fireRate: 11.5, magSize: 90, reloadTime: 1.35,
      range: 112, spread: 0, pellets: 1, pierce: 4, knockback: 175, projectileSpeed: 0,
      isMelee: true, meleeStyle: 'chainsaw', infiniteAmmo: false, startAmmo: 270, ammoPackSize: 180, ammoPrice: 520, color: '#fbbf24'
    },
    {
      id: 'spas12', category: 'SHOTGUN',
      name: { ru: 'Дробовик СПАС-12', en: 'SPAS-12 Tactical' },
      desc: { ru: 'Скорострельный полуавтомат: меньший разовый урон, но бешеный темп стрельбы!', en: 'Rapid-fire semi-auto shotgun: lighter per-shot damage with blistering fire rate!' },
      price: 37500, currency: 'cash', damage: 38, bossMult: 1.09, fireRate: 3.20, magSize: 10, reloadTime: 1.22,
      range: 500, spread: 0.17, pellets: 6, pierce: 1, knockback: 260, projectileSpeed: 3900,
      infiniteAmmo: false, startAmmo: 80, ammoPackSize: 40, ammoPrice: 550, color: '#fb923c'
    },
    {
      id: 'crossbow', category: 'EXPLOSIVE',
      name: { ru: 'Арбалет «Охотник»', en: 'Explosive Crossbow' },
      desc: { ru: 'Тяжёлые болты с взрывным наконечником: пробивают и подрывают группу врагов (+22% крит)!', en: 'Explosive-tipped bolts detonating inside zombie packs (+22% crit)!' },
      price: 43500, currency: 'cash', damage: 276, fireRate: 2.0, magSize: 5, reloadTime: 1.28,
      range: 1500, spread: 0.015, pellets: 1, pierce: 2, splashRadius: 105, knockback: 265, projectileSpeed: 1850,
      isCrossbow: true, bonusCrit: 0.22, bossMult: 1.15, infiniteAmmo: false, startAmmo: 45, ammoPackSize: 25, ammoPrice: 640, color: '#fb923c'
    },
    {
      id: 'flamer', category: 'ELEMENTAL',
      name: { ru: 'Огнемёт «Инферно»', en: 'Hellfire Flamethrower' },
      desc: { ru: 'Ревущая струя жидкого напалма: игнорирует щиты и сжигает целые толпы!', en: 'Roaring pressurized napalm stream bypassing shields and torching entire hordes!' },
      price: 52000, currency: 'cash', damage: 45, fireRate: 12.5, magSize: 85, reloadTime: 1.55,
      range: 400, spread: 0.16, pellets: 1, pierce: 5, knockback: 45, projectileSpeed: 680,
      isFlame: true, burnDps: 52, infiniteAmmo: false, startAmmo: 255, ammoPackSize: 170, ammoPrice: 690, color: '#f97316'
    },
    {
      id: 'scar', category: 'RIFLE',
      name: { ru: 'Винтовка СКАР-Н', en: 'SCAR-H Battle Rifle' },
      desc: { ru: 'Тяжёлая штурмовая винтовка 7.62 мм: бьёт через весь экран, +22% крита и +25% по боссам!', en: 'Heavy 7.62 NATO battle rifle: full-screen stopping power, +22% crit and +25% Boss damage!' },
      price: 68500, currency: 'cash', damage: 98, fireRate: 6.8, magSize: 32, reloadTime: 1.20,
      range: 1650, spread: 0.022, pellets: 1, pierce: 1, knockback: 215, projectileSpeed: 4500,
      bonusCrit: 0.22, bossMult: 1.25, infiniteAmmo: false, startAmmo: 192, ammoPackSize: 96, ammoPrice: 710, color: '#fde047'
    },
    {
      id: 'cryo', category: 'ELEMENTAL',
      name: { ru: 'Крио-пушка «Ноль»', en: 'Sub-Zero Nitrogen Gun' },
      desc: { ru: 'Мощная струя жидкого азота: сковывает орду ледяной коркой и замедляет даже боссов!', en: 'Pressurized liquid-nitrogen jet encasing hordes in solid ice!' },
      price: 77000, currency: 'cash', damage: 74, fireRate: 8.0, magSize: 45, reloadTime: 1.35,
      range: 460, spread: 0.12, pellets: 1, pierce: 4, knockback: 75, projectileSpeed: 980,
      isCryo: true, infiniteAmmo: false, startAmmo: 180, ammoPackSize: 90, ammoPrice: 880, color: '#38bdf8'
    },
    {
      id: 'sniper', category: 'SNIPER',
      name: { ru: 'Снайперка ЧейТак .408', en: 'CheyTac M200 .408' },
      desc: { ru: 'Сверхзвуковая пуля .408 пробивает 6 врагов сквозь любую каску и щит! +35% крит и +50% по боссам!', en: 'Supersonic .408 slug pierces 6 targets through armor & shields (+35% crit, +50% Boss)!' },
      price: 92500, currency: 'cash', damage: 370, fireRate: 1.35, magSize: 6, reloadTime: 1.50,
      range: 1850, spread: 0.004, pellets: 1, pierce: 6, knockback: 380, projectileSpeed: 5800,
      isSniper: true, bonusCrit: 0.35, bossMult: 1.50, infiniteAmmo: false, startAmmo: 42, ammoPackSize: 24, ammoPrice: 970, color: '#fbbf24'
    },
    {
      id: 'grenadelauncher', category: 'EXPLOSIVE',
      name: { ru: 'Гранатомёт М-79', en: 'M79 Grenade Launcher' },
      desc: { ru: 'Прямое попадание в броню, элиту или босса оставляет заряд. Через 0,4 с он нанесёт ещё 65% урона. По боссам +35%.', en: 'Direct hits on armor, elites or bosses plant a charge. It deals another 65% damage after 0.4s. +35% against bosses.' },
      price: 79500, currency: 'cash', damage: 390, fireRate: 1.60, magSize: 6, reloadTime: 1.60,
      range: 1150, spread: 0.04, pellets: 1, pierce: 1, splashRadius: 175, knockback: 380, projectileSpeed: 820,
      isGrenadeLauncher: true, bossMult: 1.35, infiniteAmmo: false, startAmmo: 42, ammoPackSize: 24, ammoPrice: 850, color: '#f59e0b'
    },
    {
      id: 'm249', category: 'HEAVY',
      name: { ru: 'Пулемёт М-249', en: 'M249 Squad SAW' },
      desc: { ru: 'Ленточный пулемёт на 100 патронов: шквальный огонь на всю длину улицы и +25% по боссам!', en: '100-round belt-fed machine gun delivering full-screen suppression (+25% Boss)!' },
      price: 100000, currency: 'cash', damage: 80, fireRate: 10.6, magSize: 100, reloadTime: 1.95,
      range: 1550, spread: 0.056, pellets: 1, pierce: 1, knockback: 165, projectileSpeed: 4400,
      bossMult: 1.25, infiniteAmmo: false, startAmmo: 300, ammoPackSize: 200, ammoPrice: 1120, color: '#fde047'
    },
    {
      id: 'minigun', category: 'HEAVY',
      name: { ru: 'Миниган М-134 «Вулкан»', en: 'M134 Rotary Minigun' },
      desc: { ru: 'Шестиствольный ураган на 15 выстрелов в секунду через весь экран и водопад гильз!', en: '15 rounds/sec six-barrel rotary storm—total full-screen ballistic supremacy!' },
      price: 127000, currency: 'cash', damage: 70, fireRate: 15.0, magSize: 140, reloadTime: 1.90,
      range: 1500, spread: 0.075, pellets: 1, pierce: 1, knockback: 115, projectileSpeed: 4300,
      bossMult: 1.30, infiniteAmmo: false, startAmmo: 420, ammoPackSize: 280, ammoPrice: 1390, color: '#facc15'
    },
    {
      id: 'rpg', category: 'EXPLOSIVE',
      name: { ru: 'Базука РПГ-9', en: 'RPG-9 Warhead' },
      desc: { ru: 'Колоссальный осколочно-фугасный взрыв и +60% урона по боссам. Стирает любого гиганта!', en: 'Colossal 210px warhead blast and +60% Boss damage!' },
      price: 102000, currency: 'cash', damage: 780, fireRate: 1.0, magSize: 4, reloadTime: 1.85,
      range: 1550, spread: 0.015, pellets: 1, pierce: 1, splashRadius: 210, knockback: 450, projectileSpeed: 940,
      isRocket: true, bossMult: 1.60, infiniteAmmo: false, startAmmo: 24, ammoPackSize: 12, ammoPrice: 1360, color: '#f97316'
    },
    {
      id: 'lightsaber', category: 'MELEE',
      name: { ru: 'Световой Клинок', en: 'Plasma Saber' },
      desc: { ru: 'Клинок бьёт до 5 врагов сквозь щиты. Взмах отражает встречные клинки и сбивает плевки.', en: 'Cut through shields and up to 5 targets. A swing deflects incoming blades and disperses acid spit.' },
      price: 55, currency: 'gems', damage: 210, fireRate: 2.7, magSize: 99, reloadTime: 0.4,
      range: 134, spread: 0, pellets: 1, pierce: 5, knockback: 270, projectileSpeed: 0,
      isMelee: true, meleeStyle: 'lightsaber', bonusCrit: 0.25, infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#38bdf8'
    },
    {
      id: 'tesla', category: 'ENERGY',
      name: { ru: 'Тесла-пушка «Гром»', en: 'Tesla Arc Cannon' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: цепная молния бьёт по 4 мутантам сквозь щиты и парализует толпу током!', en: 'Special Z-0 prototype: chain lightning arcing across 4 mutants through shields and shocking them!' },
      price: 350, currency: 'gems', damage: 190, fireRate: 3.8, magSize: 22, reloadTime: 1.40,
      range: 600, spread: 0, pellets: 1, pierce: 4, knockback: 155, projectileSpeed: 0,
      isTesla: true, shockSlow: 0.40, infiniteAmmo: false, startAmmo: 110, ammoPackSize: 66, ammoPrice: 920, color: '#67e8f9'
    },
    {
      id: 'plasma', category: 'ENERGY',
      name: { ru: 'Плазменная пушка Ω', en: 'Omega Plasma Cannon' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: термоядерный луч испепеляет до 8 целей через весь экран (+30% по боссам)!', en: 'Special Z-0 prototype: thermonuclear plasma beam vaporizing up to 8 targets (+30% Boss)!' },
      price: 450, currency: 'gems', damage: 380, fireRate: 2.4, magSize: 14, reloadTime: 1.60,
      range: 1600, spread: 0.02, pellets: 1, pierce: 8, splashRadius: 155, knockback: 315, projectileSpeed: 1100,
      isPlasma: true, bossMult: 1.30, infiniteAmmo: false, startAmmo: 70, ammoPackSize: 42, ammoPrice: 1220, color: '#e879f9'
    },
    {
      id: 'railgun', category: 'ENERGY',
      name: { ru: 'Рельсотрон «Титан»', en: 'Titan Railgun' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: гиперзвуковой электромагнитный разряд прошивает 10 врагов (+70% по боссам)!', en: 'Special Z-0 prototype: electromagnetic hyper-beam piercing 10 foes (+70% Boss)!' },
      price: 600, currency: 'gems', damage: 880, fireRate: 1.25, magSize: 5, reloadTime: 1.70,
      range: 1850, spread: 0, pellets: 1, pierce: 10, knockback: 460, projectileSpeed: 3200,
      isRailgun: true, hasLaser: true, bonusCrit: 0.45, bossMult: 1.70, infiniteAmmo: false, startAmmo: 30, ammoPackSize: 15, ammoPrice: 1470, color: '#38bdf8'
    }
  ];

  const WEAPON_MAP = {};
  WEAPONS.forEach(function (w) { WEAPON_MAP[w.id] = w; });

  // 5-Tier Weapon Upgrade & Lv.5 EVOLUTION System:
  // - Lv 1 -> Lv 4: Steady damage upgrade + visible tactical visual module at every step (NO early gimmicks)
  // - Lv 5 (EVOLUTION): Unlocks EACH weapon's signature special bonus + final visual evolution (Dual UZI/MP5, 50% Crit Pistol, 20% Pierce Deagle, Long Katana, +3 Shells & Range Shotguns, etc.)!
  function getWeaponStats(id, overrideLv) {
    const base = WEAPON_MAP[id] || WEAPONS[0];
    const ownedMap = (global.SaveManager && global.SaveManager.state && global.SaveManager.state.ownedWeapons)
      ? global.SaveManager.state.ownedWeapons
      : null;
    const fieldLevel=global.GameEngine?.journey?.levels?.[base.id]||0;
    const rawLv = overrideLv !== undefined ? overrideLv : Math.max(fieldLevel, ownedMap?.[base.id]||1);
    const lv = Math.max(1, Math.min(5, Math.floor(Number(rawLv) || 1)));
    const u = lv - 1;
    const isEvo = (lv >= 5);

    const lv1Dmg = Math.max(10, Math.round(base.damage * 0.90));
    let dmg = Math.round(lv1Dmg * (1 + u * 0.13));
    let range = base.range;
    let bladeVisualScale = 1.0;
    let fireRate = base.fireRate;
    let reloadTime = base.reloadTime;
    let spread = base.spread;
    let magSize = base.magSize;
    let pierce = base.pierce || 1;
    let bonusCrit = base.bonusCrit || 0;
    let bossMult = base.bossMult || 1.0;
    let splashRadius = base.splashRadius || 0;
    let dualWield = false;
    let evoMagnum = false;
    let evoBurnChance = 0;
    let evoCritRefund = false;
    let evoArmorMult = 1.0;
    let evoExplosiveBolt = false;
    let evoFrostShatter = false;
    let evoFreeAmmoChance = 0;
    let evoExtraChain = 0;
    let evoClusterCount = 0;
    let evoLabelRu = '';
    let evoLabelEn = '';

    // Signature Lv.5 Evolution Definitions (shown as preview at Lv 1-4, ACTIVE ONLY at Lv 5!)
    if (base.id === 'pistol') {
      evoLabelRu = 'Шанс крита взлетает до 50%!';
      evoLabelEn = 'Crit chance boosted to 50%!';
      if (isEvo) bonusCrit = 0.42; // 8% base + 42% = 50% crit!
    } else if (base.id === 'deagle') {
      evoLabelRu = 'Два попадания заряжают выстрел ×3 по трём целям.';
      evoLabelEn = 'Land two hits for 3× damage to up to 3 targets.';
      evoMagnum = isEvo;
    } else if (base.id === 'uzi') {
      evoLabelRu = 'Парные УЗИ ×2 (+50% урона и магазина)!';
      evoLabelEn = 'Dual UZI ×2 (+50% dmg & mag)!';
      if (isEvo) {
        dualWield = true;
        dmg = Math.round(dmg * 1.50);
        magSize = Math.round(base.magSize * 1.50);
        fireRate = +(base.fireRate * 1.15).toFixed(2);
      }
    } else if (base.id === 'mp5') {
      evoLabelRu = 'Парные МП-5 ×2 (+40% урона и магазина)!';
      evoLabelEn = 'Dual MP5 ×2 (+40% dmg & mag)!';
      if (isEvo) {
        dualWield = true;
        dmg = Math.round(dmg * 1.40);
        magSize = Math.round(base.magSize * 1.40);
        fireRate = +(base.fireRate * 1.12).toFixed(2);
      }
    } else if (base.id === 'katana') {
      evoLabelRu = 'Удлинённый клинок (+42px, +1 цель)!';
      evoLabelEn = 'Extended masterwork blade (+42px, +1 cleave)!';
      if (isEvo) {
        bladeVisualScale = 1.34;
        range = base.range + 42;
        pierce = (base.pierce || 3) + 1;
      }
    } else if (base.id === 'lightsaber') {
      evoLabelRu = 'Удлинённый плазменный клинок (+38px, +1 цель)!';
      evoLabelEn = 'Extended plasma blade (+38px, +1 cleave)!';
      if (isEvo) {
        bladeVisualScale = 1.30;
        range = base.range + 38;
        pierce = (base.pierce || 4) + 1;
      }
    } else if (base.id === 'doublebarrel' || base.id === 'spas12') {
      evoLabelRu = 'Дальность +38% и +3 патрона в магазине!';
      evoLabelEn = '+38% range & +3 shells in magazine!';
      if (isEvo) {
        range = Math.round(base.range * 1.38);
        magSize = base.magSize + 3;
      }
    } else if (base.id === 'ak47') {
      evoLabelRu = '25% шанс зажигательной пули (горение)!';
      evoLabelEn = '25% chance for incendiary burn rounds!';
      if (isEvo) evoBurnChance = 0.25;
    } else if (base.id === 'm4laser') {
      evoLabelRu = 'Каждый крит возвращает 1 патрон в магазин!';
      evoLabelEn = 'Every crit refunds 1 round into mag!';
      if (isEvo) evoCritRefund = true;
    } else if (base.id === 'chainsaw') {
      evoLabelRu = 'Удлинённая шина (+28px и +30 топлива)!';
      evoLabelEn = 'Extended saw bar (+28px & +30 fuel)!';
      if (isEvo) {
        range = base.range + 28;
        magSize = base.magSize + 30;
      }
    } else if (base.id === 'crossbow') {
      evoLabelRu = 'Взрыв болта наносит 80% урона вместо 58%';
      evoLabelEn = 'Bolt blast deals 80% damage instead of 58%';
      if (isEvo) evoExplosiveBolt = true;
    } else if (base.id === 'flamer') {
      evoLabelRu = 'Дальность пламени +28% и +25 топлива!';
      evoLabelEn = '+28% flame reach & +25 fuel!';
      if (isEvo) { range = Math.round(base.range * 1.28); magSize = base.magSize + 25; }
    } else if (base.id === 'scar') {
      evoLabelRu = 'Бронебойные пули (+45% урона по броне и щитам)!';
      evoLabelEn = 'AP core (+45% damage vs armor & shields)!';
      if (isEvo) evoArmorMult = 1.45;
    } else if (base.id === 'cryo') {
      evoLabelRu = 'Ледяной раскол при смерти замороженных врагов!';
      evoLabelEn = 'Frozen enemies shatter in frost splash!';
      if (isEvo) evoFrostShatter = true;
    } else if (base.id === 'sniper') {
      evoLabelRu = '+2 цели навылет и +25% урона по боссам!';
      evoLabelEn = '+2 pierce & +25% boss damage!';
      if (isEvo) { pierce += 2; bossMult = +(bossMult + 0.25).toFixed(2); }
    } else if (base.id === 'grenadelauncher') {
      evoLabelRu = 'Кассетный подрыв (+2 мини-гранаты)!';
      evoLabelEn = 'Cluster warhead (+2 sub-grenades)!';
      if (isEvo) { evoClusterCount = 2; splashRadius = Math.round(splashRadius * 1.22); }
    } else if (base.id === 'tesla') {
      evoLabelRu = '+2 дополнительные дуги цепной молнии!';
      evoLabelEn = '+2 extra chain-lightning arcs!';
      if (isEvo) evoExtraChain = 2;
    } else if (base.id === 'm249') {
      evoLabelRu = '22% шанс выстрела без расхода патрона!';
      evoLabelEn = '22% chance not to consume ammo!';
      if (isEvo) evoFreeAmmoChance = 0.22;
    } else if (base.id === 'minigun') {
      evoLabelRu = 'Разгон стволов (+20% темп и +1 цель навылет)!';
      evoLabelEn = 'Overclocked barrels (+20% RoF & +1 pierce)!';
      if (isEvo) { fireRate = +(base.fireRate * 1.20).toFixed(2); pierce += 1; }
    } else if (base.id === 'rpg') {
      evoLabelRu = 'Термобарический заряд (+32% радиус взрыва)!';
      evoLabelEn = 'Thermobaric warhead (+32% blast radius)!';
      if (isEvo) splashRadius = Math.round(splashRadius * 1.32);
    } else if (base.id === 'plasma') {
      evoLabelRu = 'Перегретая плазма (+1 цель и +25% по броне)!';
      evoLabelEn = 'Superheated plasma (+1 pierce & +25% vs armor)!';
      if (isEvo) { pierce += 1; evoArmorMult = 1.25; }
    } else if (base.id === 'railgun') {
      evoLabelRu = 'Импульс рельсотрона (+25% урона по боссам)!';
      evoLabelEn = 'Railgun overdrive (+25% boss damage)!';
      if (isEvo) bossMult = +(bossMult + 0.25).toFixed(2);
    }

    const perkLabelRu = (isEvo ? '⚡ ЭВОЛЮЦИЯ АКТИВНА: ' : '🔒 ЭВОЛЮЦИЯ (УР.5): ') + evoLabelRu;
    const perkLabelEn = (isEvo ? '⚡ EVOLUTION ACTIVE: ' : '🔒 EVOLUTION (LV.5): ') + evoLabelEn;

    let upgradeCost = 0;
    if (lv < 5) {
      if (base.id === 'pistol') {
        upgradeCost = [550, 1100, 2100, 3800][u];
      } else {
        const baseCost = base.currency === 'gems' ? Math.round(base.price * 125) : Math.max(950, Math.round(base.price * 0.22));
        upgradeCost = Math.round((baseCost * Math.pow(1.52, u)) / 50) * 50;
      }
    }

    return Object.assign({}, base, {
      level: lv,
      isEvolved: isEvo,
      damage: dmg,
      range: range,
      bladeVisualScale: bladeVisualScale,
      fireRate: fireRate,
      reloadTime: reloadTime,
      spread: spread,
      magSize: magSize,
      pierce: pierce,
      bonusCrit: bonusCrit,
      bossMult: bossMult,
      splashRadius: splashRadius,
      dualWield: dualWield,
      evoMagnum,
      evoBurnChance: evoBurnChance,
      evoCritRefund: evoCritRefund,
      evoArmorMult: evoArmorMult,
      evoExplosiveBolt: evoExplosiveBolt,
      evoFrostShatter: evoFrostShatter,
      evoFreeAmmoChance: evoFreeAmmoChance,
      evoExtraChain: evoExtraChain,
      evoClusterCount: evoClusterCount,
      perkLabelRu: perkLabelRu,
      perkLabelEn: perkLabelEn,
      upgradeCost: upgradeCost
    });
  }

  const SURVIVORS = [
    {
      id: 'alex',
      sprite: 'hero_alex_body',
      imgPath: './assets/art_ref/ref_alex/card78.webp',
      portraitPath: './assets/art_ref/ref_alex/portrait78.webp',
      nameKey: 'survAlexName',
      descKey: 'survAlexDesc',
      price: 0, currency: 'cash',
      bonusCash: 0, bonusHp: 0, bonusHeal: 0, bonusDmg: 0, bonusReload: 0
    }
  ];

  const HERO_UPGRADES = [
    { id: 'hp', nameKey: 'upgHpName', descKey: 'upgHpDesc', maxLevel: 5, basePrice: 700 },
    { id: 'speed', nameKey: 'upgSpeedName', descKey: 'upgSpeedDesc', maxLevel: 5, basePrice: 700 },
    { id: 'crit', nameKey: 'upgCritName', descKey: 'upgCritDesc', maxLevel: 5, basePrice: 850 },
    { id: 'reload', nameKey: 'upgReloadName', descKey: 'upgReloadDesc', maxLevel: 5, basePrice: 800 }
  ];

  // ============================================================================
  // 9 DISTINCT ZOMBIE ARCHETYPES WITH SPAWN WEIGHTS & SIMULTANEOUS CAPS!
  // Tough specialist zombies (Bucket-Head, Shield Riot, Tank) NEVER spam nonstop!
  // ============================================================================
  const ZOMBIES = {
    walker: {
      id: 'walker', sprite: 'z_walker', labelKey: 'zWalker',
      hp: 102, speed: 128, damage: 16, attackRange: 78, attackCd: 0.88,
      width: 120, height: 218, reward: 16, blood: '#dc2626',
      spawnWeight: 10.0, maxSimultaneous: 16, minGap: 0
    },
    runner: {
      id: 'runner', sprite: 'z_runner', labelKey: 'zRunner',
      hp: 68, speed: 226, damage: 15, attackRange: 74, attackCd: 0.66,
      width: 116, height: 208, reward: 20, blood: '#ef4444',
      spawnWeight: 7.5, maxSimultaneous: 10, minGap: 0.6
    },
    scientist: {
      id: 'scientist', sprite: 'z_walker', labelKey: 'zScientist',
      hp: 132, speed: 130, enragesOnHit: true, enrageMult: 1.75,
      damage: 19, attackRange: 78, attackCd: 0.70,
      width: 120, height: 220, reward: 25, blood: '#dc2626',
      spawnWeight: 3.6, maxSimultaneous: 4, minGap: 2.6
    },
    climber: {
      id:'climber',sprite:'z_runner',labelKey:'zClimber',
      hp:129,speed:217,damage:18,attackRange:86,attackCd:.91,
      width:112,height:201,reward:47,blood:'#a51c36',
      spawnWeight:0,maxSimultaneous:2,minGap:4
    },
    leaper: {
      id: 'leaper', sprite: 'z_runner', labelKey: 'zLeaper',
      hp: 114, speed: 236, damage: 21, attackRange: 80, attackCd: 0.66,
      width: 116, height: 206, reward: 28, leaps: true, blood: '#e11d48',
      spawnWeight: 2.8, maxSimultaneous: 3, minGap: 3.8
    },
    bucket: {
      id: 'bucket', sprite: 'z_riot', labelKey: 'zBucket',
      hp: 175, armor: 205, hasPotHelmet: true, speed: 112, damage: 21, attackRange: 82, attackCd: 0.90,
      width: 124, height: 226, reward: 38, blood: '#b91c1c',
      spawnWeight: 1.8, maxSimultaneous: 3, minGap: 5.8
    },
    exploder: {
      id: 'exploder', sprite: 'z_exploder', labelKey: 'zExploder',
      hp: 108, speed: 180, damage: 36, attackRange: 82, attackCd: 0.88,
      width: 122, height: 214, reward: 32, explodes: true, explodeRadius: 170, blood: '#f97316',
      spawnWeight: 2.2, maxSimultaneous: 3, minGap: 4.5
    },
    spitter: {
      id: 'spitter', sprite: 'z_toxic', labelKey: 'zSpitter',
      hp: 145, speed: 120, damage: 18, attackRange: 400, attackCd: 2.05,
      width: 122, height: 216, reward: 34, ranged: true, blood: '#84cc16',
      spawnWeight: 2.3, maxSimultaneous: 3, minGap: 4.2
    },
    riot: {
      id: 'riot', sprite: 'z_riot', labelKey: 'zRiot',
      hp: 245, armor: 280, hasShield: true, speed: 102, damage: 25, attackRange: 86, attackCd: 0.96,
      width: 132, height: 228, reward: 48, blood: '#b91c1c',
      spawnWeight: 1.6, maxSimultaneous: 3, minGap: 6.5
    },
    tank: {
      id: 'tank', sprite: 'z_tank', labelKey: 'zTank',
      hp: 460, speed: 88, damage: 38, attackRange: 98, attackCd: 1.15,
      width: 158, height: 256, reward: 82, blood: '#991b1b',
      spawnWeight: 1.05, maxSimultaneous: 2, minGap: 10.0
    },
    hazmat: {
      id: 'hazmat', sprite: 'z_toxic', labelKey: 'zHazmat',
      hp: 182, speed: 118, damage: 20, attackRange: 80, attackCd: 0.90,
      width: 124, height: 222, reward: 38, blood: '#84cc16',
      immuneFlame: true, dropsAcidOnDeath: true,
      spawnWeight: 2.5, maxSimultaneous: 4, minGap: 3.4
    },
    screamer: {
      id: 'screamer', sprite: 'z_runner', labelKey: 'zScreamer',
      hp: 128, speed: 162, damage: 18, attackRange: 82, attackCd: 0.78,
      width: 118, height: 216, reward: 40, blood: '#38bdf8',
      sonicAura: true,
      spawnWeight: 2.1, maxSimultaneous: 2, minGap: 4.8
    },
    hound_z: {
      id: 'hound_z', sprite: 'z_runner', labelKey: 'zHound',
      hp: 86, speed: 262, damage: 17, attackRange: 84, attackCd: 0.60,
      width: 158, height: 162, reward: 22, blood: '#dc2626',
      spawnWeight: 3.9, maxSimultaneous: 5, minGap: 1.8
    },
    firefighter: {
      id: 'firefighter', sprite: 'z_riot', labelKey: 'zFirefighter',
      hp: 168, armor: 95, speed: 116, damage: 20, attackRange: 90, attackCd: 0.90,
      width: 126, height: 222, reward: 30, blood: '#b91c1c',
      immuneFlame: true,
      spawnWeight: 3.0, maxSimultaneous: 4, minGap: 3.0
    },
    raider: {
      id: 'raider', sprite: 'z_runner', labelKey: 'zRaider',
      hp: 124, speed: 176, damage: 19, attackRange: 96, attackCd: 0.76,
      width: 120, height: 218, reward: 26, leaps: true, blood: '#dc2626',
      spawnWeight: 3.5, maxSimultaneous: 5, minGap: 2.0
    }
  };

  const BOSSES = {
    juggernaut: {
      id: 'juggernaut', sprite: 'boss_warden', nameKey: 'bossJuggernaut',
      hp: 3450, armor: 800, speed: 108, damage: 28, attackRange: 174, attackCd: 1.22,
      width: 256, height: 424, reward: 2200, gems: 3, ability: 'juggernaut_seismic'
    },
    butcher: {
      id: 'butcher', sprite: 'boss_butcher', nameKey: 'bossButcher',
      hp: 3760, speed: 112, damage: 34, attackRange: 178, attackCd: 1.22,
      width: 262, height: 432, reward: 2800, gems: 4, ability: 'butcher_hook'
    },
    fire_chief: {
      id: 'fire_chief', sprite: 'boss_butcher', nameKey: 'bossFireChief',
      hp: 4340, armor: 890, speed: 116, damage: 36, attackRange: 180, attackCd: 1.18,
      width: 268, height: 438, reward: 3400, gems: 5, ability: 'fire_chief_inferno', immuneFlame: true
    },
    matriarch: {
      id: 'matriarch', sprite: 'boss_matriarch', nameKey: 'bossMatriarch',
      hp: 4750, speed: 114, damage: 38, attackRange: 178, attackCd: 1.18,
      width: 270, height: 442, reward: 4200, gems: 6, ability: 'matriarch_hive'
    },
    warden: {
      id: 'warden', sprite: 'boss_warden', nameKey: 'bossWarden',
      hp: 6600, armor: 1480, hasShield: true, speed: 108, damage: 44, attackRange: 184, attackCd: 1.22,
      width: 276, height: 450, reward: 5200, gems: 7, ability: 'warden_volt'
    },
    general_z: {
      id: 'general_z', sprite: 'boss_warden', nameKey: 'bossGeneralZ',
      hp: 8100, armor: 1180, speed: 120, damage: 46, attackRange: 186, attackCd: 1.12,
      width: 280, height: 456, reward: 6200, gems: 8, ability: 'general_blade'
    },
    alpha_butcher: {
      id: 'alpha_butcher', sprite: 'boss_butcher', nameKey: 'bossAlphaButcher',
      hp: 9500, speed: 124, damage: 48, attackRange: 192, attackCd: 1.08,
      width: 288, height: 468, reward: 7200, gems: 9, ability: 'alpha_boomerang'
    },
    colossus: {
      id: 'colossus', sprite: 'boss_overlord', nameKey: 'bossColossus',
      hp: 11500, armor: 2500, speed: 126, damage: 58, attackRange: 215, attackCd: 1.10,
      width: 318, height: 506, reward: 8500, gems: 10, ability: 'colossus_reactor'
    },
    overlord: {
      id: 'overlord', sprite: 'boss_overlord', nameKey: 'bossOverlord',
      hp: 17800, armor: 3400, speed: 130, damage: 64, attackRange: 222, attackCd: 1.02,
      width: 328, height: 518, reward: 12000, gems: 15, ability: 'overlord_apocalypse'
    }
  };

  // ============================================================================
  // 11 DISTINCT 2.5D COMBAT STAGES ACROSS 3 EVOLVING CITY REGIONS!
  // Indoor stages ('indoor: true') spawn High-Voltage Shock Panels instead of street cars!
  // ============================================================================
  const BIOMES = {
    suburbs:    { id: 'suburbs',    bg: 'bg_zd_street',    preview: './assets/bg_zd_street.jpg',    tint: null, rain: false, embers: false, indoor: false },
    highway:    { id: 'highway',    bg: 'bg_zd_prison',    preview: './assets/bg_zd_prison.jpg',    tint: null, rain: false, embers: false, indoor: true  },
    industrial: { id: 'industrial', bg: 'bg_zd_lab',       preview: './assets/bg_zd_lab.jpg',       tint: null, rain: false, embers: false, indoor: true  },
    downtown:   { id: 'downtown',   bg: 'bg_zd_cemetery',  preview: './assets/bg_zd_cemetery.jpg',  tint: null, rain: true,  embers: false, indoor: false },
    slaughter:  { id: 'slaughter',  bg: 'bg_zd_slaughter', preview: './assets/bg_zd_slaughter.jpg', tint: null, rain: false, embers: false, indoor: true  },
    overpass:   { id: 'overpass',   bg: 'bg_zd_overpass',  preview: './assets/bg_zd_overpass.jpg',  tint: null, rain: false, embers: true,  indoor: false },
    factory:    { id: 'factory',    bg: 'bg_zd_factory',   preview: './assets/bg_zd_factory.jpg',   tint: null, rain: false, embers: true,  indoor: true  },
    subway:     { id: 'subway',     bg: 'bg_zd_subway',    preview: './assets/bg_zd_subway.jpg',    tint: null, rain: false, embers: false, indoor: true  },
    docks:      { id: 'docks',      bg: 'bg_zd_docks',     preview: './assets/bg_zd_docks.jpg',     tint: null, rain: true,  embers: false, indoor: false },
    quarantine: { id: 'quarantine', bg: 'bg_zd_military',  preview: './assets/bg_zd_military.jpg',  tint: null, rain: true,  embers: true,  indoor: false },
    reactor:    { id: 'reactor',    bg: 'bg_zd_reactor',   preview: './assets/bg_zd_reactor.jpg',   tint: null, rain: false, embers: true,  indoor: true  },
    art_test:   { id: 'art_test',   bg: 'bg_zd_subway',    preview: './assets/bg_zd_subway.jpg',    tint: null, rain: false, embers: false, indoor: true  }
  };

  const STAGE_TITLES = {
    suburbs:    { ru: 'КРОВАВАЯ УЛИЦА',            en: 'THE BLOOD STREET' },
    highway:    { ru: 'ТЮРЕМНЫЙ БЛОК',             en: 'PRISON CELLBLOCK' },
    industrial: { ru: 'БИОХИМ-ЛАБОРАТОРИЯ',        en: 'BIOCHEMICAL LAB' },
    downtown:   { ru: 'ПРОКЛЯТОЕ КЛАДБИЩЕ',        en: 'HAUNTED CEMETERY' },
    slaughter:  { ru: 'ЛЕДЯНАЯ СКОТОБОЙНЯ',        en: 'COLD SLAUGHTERHOUSE' },
    overpass:   { ru: 'КАРАНТИННАЯ ЭСТАКАДА',      en: 'QUARANTINE OVERPASS' },
    factory:    { ru: 'СТАЛЕЛИТЕЙНЫЙ ЗАВОД',       en: 'MOLTEN FOUNDRY' },
    subway:     { ru: 'ЗАБРОШЕННОЕ МЕТРО',         en: 'ABANDONED SUBWAY' },
    docks:      { ru: 'ШТОРМОВОЙ ПИРС ПОРТА',      en: 'STORMY NAVAL PIER' },
    quarantine: { ru: 'ВОЕННЫЙ БАСТИОН КУПОЛА',    en: 'QUARANTINE BASTION' },
    reactor:    { ru: 'ЯДРО БИО-РЕАКТОРА Z-0',     en: 'BIO-REACTOR CORE Z-0' },
    art_test:   { ru: 'ART_TEST_LOCATION • СЕКТОР A-3', en: 'ART_TEST_LOCATION • SECTOR A-3' }
  };

  // 3 Full-Bleed City Map Chapters (unlocking at Day 1, Day 9, and Day 19!)
  const CITY_CHAPTERS = [
    {
      id: 1, minDay: 1, maxDay: 8, mapKey: 'city_map_act1',
      title: { ru: 'РАЙОН I • СТАРЫЙ ГОРОД', en: 'SECTOR I • OLD TOWN' },
      biomes: ['highway', 'suburbs', 'downtown', 'industrial', 'slaughter', 'overpass', 'docks', 'subway'],
      anchors: {
        highway:    [{ x: 0.24, y: 0.27 }, { x: 0.34, y: 0.35 }],
        suburbs:    [{ x: 0.74, y: 0.26 }, { x: 0.83, y: 0.35 }],
        downtown:   [{ x: 0.24, y: 0.73 }, { x: 0.34, y: 0.65 }],
        industrial: [{ x: 0.75, y: 0.73 }, { x: 0.66, y: 0.65 }],
        slaughter:  [{ x: 0.31, y: 0.33 }, { x: 0.24, y: 0.27 }],
        overpass:   [{ x: 0.78, y: 0.31 }, { x: 0.68, y: 0.24 }],
        docks:      [{ x: 0.82, y: 0.56 }, { x: 0.74, y: 0.26 }],
        subway:     [{ x: 0.34, y: 0.65 }, { x: 0.64, y: 0.68 }]
      },
      endlessPos:  { x: 0.50, y: 0.51 }
    },
    {
      id: 2, minDay: 9, maxDay: 18, mapKey: 'city_map_act2',
      title: { ru: 'РАЙОН II • ПРОМЗОНА И МЕТРО', en: 'SECTOR II • FOUNDRY & SUBWAY' },
      biomes: ['factory', 'overpass', 'subway', 'industrial', 'slaughter', 'highway', 'downtown'],
      anchors: {
        factory:    [{ x: 0.24, y: 0.29 }, { x: 0.34, y: 0.36 }],
        overpass:   [{ x: 0.74, y: 0.28 }, { x: 0.82, y: 0.36 }],
        suburbs:    [{ x: 0.74, y: 0.28 }, { x: 0.82, y: 0.36 }],
        subway:     [{ x: 0.24, y: 0.73 }, { x: 0.33, y: 0.66 }],
        industrial: [{ x: 0.75, y: 0.72 }, { x: 0.66, y: 0.64 }],
        slaughter:  [{ x: 0.34, y: 0.36 }, { x: 0.24, y: 0.29 }],
        highway:    [{ x: 0.66, y: 0.64 }, { x: 0.33, y: 0.66 }],
        downtown:   [{ x: 0.78, y: 0.34 }, { x: 0.68, y: 0.26 }]
      },
      endlessPos:  { x: 0.50, y: 0.50 }
    },
    {
      id: 3, minDay: 19, maxDay: 30, mapKey: 'city_map_act3',
      title: { ru: 'РАЙОН III • ВОЕННЫЙ ПОРТ', en: 'SECTOR III • MILITARY PORT' },
      biomes: ['docks', 'quarantine', 'factory', 'subway', 'industrial', 'overpass', 'reactor'],
      anchors: {
        docks:      [{ x: 0.25, y: 0.27 }, { x: 0.34, y: 0.35 }],
        quarantine: [{ x: 0.76, y: 0.71 }, { x: 0.25, y: 0.27 }],
        factory:    [{ x: 0.73, y: 0.26 }, { x: 0.82, y: 0.36 }],
        overpass:   [{ x: 0.73, y: 0.26 }, { x: 0.82, y: 0.36 }],
        subway:     [{ x: 0.23, y: 0.73 }, { x: 0.33, y: 0.66 }],
        industrial: [{ x: 0.66, y: 0.64 }, { x: 0.33, y: 0.66 }],
        reactor:    [{ x: 0.78, y: 0.73 }, { x: 0.68, y: 0.66 }]
      },
      endlessPos:  { x: 0.50, y: 0.50 }
    }
  ];

  function getChapterForDay(dayNum) {
    if (dayNum >= 19) return CITY_CHAPTERS[2];
    if (dayNum >= 9) return CITY_CHAPTERS[1];
    return CITY_CHAPTERS[0];
  }

  const DAYS = Array.from({ length: 30 }, (_, i) => ({ day: i + 1 }));

  const ACHIEVEMENTS = [
    { id: 'first_blood', title: { ru: 'ПЕРВАЯ КРОВЬ', en: 'FIRST BLOOD' }, desc: { ru: 'Уничтожить первого зомби', en: 'Kill 1 zombie' }, check: (s) => (s.totalKills || 0) >= 1, progress: (s) => [Math.min(1, s.totalKills || 0), 1], rewardCash: 800, rewardGems: 1 },
    { id: 'kills_100',   title: { ru: 'ОХОТНИК УЛИЦ', en: 'STREET HUNTER' }, desc: { ru: 'Уничтожить 100 зомби', en: 'Kill 100 zombies' }, check: (s) => (s.totalKills || 0) >= 100, progress: (s) => [Math.min(100, s.totalKills || 0), 100], rewardCash: 2200, rewardGems: 2 },
    { id: 'kills_500',   title: { ru: 'НЕУДЕРЖИМЫЙ', en: 'UNSTOPPABLE' }, desc: { ru: 'Уничтожить 500 зомби', en: 'Kill 500 zombies' }, check: (s) => (s.totalKills || 0) >= 500, progress: (s) => [Math.min(500, s.totalKills || 0), 500], rewardCash: 5500, rewardGems: 4 },
    { id: 'kills_2000',  title: { ru: 'ЖНЕЦ МЕРТВЕЦОВ', en: 'GRIM REAPER' }, desc: { ru: 'Уничтожить 2 000 зомби', en: 'Kill 2,000 zombies' }, check: (s) => (s.totalKills || 0) >= 2000, progress: (s) => [Math.min(2000, s.totalKills || 0), 2000], rewardCash: 14000, rewardGems: 8 },
    { id: 'sector_2',    title: { ru: 'ПРОРЫВ В ПРОМЗОНУ', en: 'INDUSTRIAL BREACH' }, desc: { ru: 'Открыть Район II (День 9)', en: 'Unlock Sector II (Day 9)' }, check: (s) => (s.unlockedDay || 1) >= 9, progress: (s) => [Math.min(9, s.unlockedDay || 1), 9], rewardCash: 8500, rewardGems: 5 },
    { id: 'sector_3',    title: { ru: 'ШТУРМ ПОРТА', en: 'PORT ASSAULT' }, desc: { ru: 'Открыть Район III (День 19)', en: 'Unlock Sector III (Day 19)' }, check: (s) => (s.unlockedDay || 1) >= 19, progress: (s) => [Math.min(19, s.unlockedDay || 1), 19], rewardCash: 18000, rewardGems: 8 },
    { id: 'guns_6',      title: { ru: 'ОРУЖЕЙНЫЙ БАРОН', en: 'ARMS DEALER' }, desc: { ru: 'Собрать 6 видов оружия', en: 'Own 6 weapons' }, check: (s) => Object.keys(s.ownedWeapons || {}).length >= 6, progress: (s) => [Math.min(6, Object.keys(s.ownedWeapons || {}).length), 6], rewardCash: 12000, rewardGems: 5 },
    { id: 'endless_5',   title: { ru: 'ЖЕЛЕЗНЫЙ РУБЕЖ', en: 'IRON BASTION' }, desc: { ru: 'Дойти до 5-й волны в Выживании', en: 'Reach Wave 5 in Endless' }, check: (s) => (s.bestEndlessWave || 0) >= 5, progress: (s) => [Math.min(5, s.bestEndlessWave || 0), 5], rewardCash: 9000, rewardGems: 5 },
    { id: 'day_30',      title: { ru: 'ЛЕГЕНДА ВЫЖИВАНИЯ', en: 'SURVIVAL LEGEND' }, desc: { ru: 'Пройти все 30 дней', en: 'Complete all 30 Days' }, check: (s) => (s.dayStars && s.dayStars[30] || 0) > 0, progress: (s) => [(s.dayStars && s.dayStars[30] || 0) > 0 ? 1 : 0, 1], rewardCash: 45000, rewardGems: 18 }
  ];

  function pickRecommendedItem(dayNum) {
    if (dayNum <= 2) return { kind: 'weapon', id: 'deagle' };
    if (dayNum <= 4) return { kind: 'weapon', id: 'uzi' };
    if (dayNum <= 6) return { kind: 'weapon', id: 'doublebarrel' };
    if (dayNum <= 9) return { kind: 'weapon', id: 'mp5' };
    if (dayNum <= 12) return { kind: 'weapon', id: 'ak47' };
    if (dayNum <= 16) return { kind: 'weapon', id: 'm4laser' };
    if (dayNum <= 21) return { kind: 'weapon', id: 'flamer' };
    return { kind: 'weapon', id: 'sniper' };
  }

  // Illustrated Mutant, Elite Mini-Boss & Sector Boss Dossiers for Pre-Mission Comic Briefings!
  const THREAT_DOSSIERS = {
    scientist: {
      img: './assets/threats/threat_scientist.png', kind: 'zombie',
      name: { ru: 'ЗАРАЖЁННЫЙ ЛАБОРАНТ', en: 'INFECTED SCIENTIST' },
      role: { ru: 'После первого ранения бросается на тебя. Держи его под огнём до конца.', en: 'He sprints at you after the first hit. Keep firing until he drops.' }
    },
    raider: {
      img: './assets/threats/threat_raider.png', kind: 'zombie',
      name: { ru: 'СМОТРИТЕЛЬ С ВИЛАМИ', en: 'THE GRAVEDIGGER' },
      role: { ru: 'Бросается вперёд с вилами. Держись подальше от острия и стреляй на подлёте.', en: 'He lunges with a pitchfork. Keep out of reach and shoot as he leaps.' }
    },
    firefighter: {
      img: './assets/threats/threat_firefighter.png', kind: 'zombie',
      name: { ru: 'ПОЖАРНЫЙ', en: 'FIREFIGHTER' },
      role: { ru: 'Костюм защищает от огня. Выстрел в спину пробьёт баллон. Через полторы секунды он взорвётся.', en: 'His suit resists fire. A hit from behind punctures the tank. It explodes a second and a half later.' }
    },
    hound_z: {
      img: './assets/threats/threat_hound_z.webp', kind: 'zombie',
      name: { ru: 'ЧУМНАЯ ГОНЧАЯ', en: 'PLAGUE HOUND' },
      role: { ru: 'Обгоняет орду и прыгает к ногам. После укуса ты ещё полторы секунды теряешь кровь.', en: 'It outruns the pack and leaps at your legs. Its bite makes you bleed for a second and a half.' }
    },
    screamer: {
      img: './assets/threats/threat_screamer.png', kind: 'zombie',
      name: { ru: 'СИРЕНА', en: 'SCREAMER' },
      role: { ru: 'Крик ускоряет стаю, а вблизи притягивает тебя. Рывок прервёт крик.', en: 'Her scream speeds up the pack and pulls you in at close range. Dash to break free.' }
    },
    hazmat: {
      img: './assets/threats/threat_hazmat.png', kind: 'zombie',
      name: { ru: 'ЛИКВИДАТОР', en: 'HAZMAT TROOPER' },
      role: { ru: 'Скафандр не горит. После гибели ликвидатора отойди от кислотной лужи.', en: 'His suit stops fire. Step clear of the acid pool he leaves behind.' }
    },
    bucket: {
      img: './assets/threats/threat_bucket.png', kind: 'zombie',
      name: { ru: 'ЗОМБИ В КАСКЕ', en: 'HARD HAT' },
      role: { ru: 'Сбей каску прямым попаданием. Она может оглушить следующего зомби.', en: 'Knock off the helmet with a direct hit. It can stun the next zombie in line.' }
    },
    exploder: {
      img: './assets/threats/threat_exploder.png', kind: 'zombie',
      name: { ru: 'ПОДРЫВНИК', en: 'BOMBER' },
      role: { ru: 'Взрывается рядом с тобой, генератором или фургоном. Подстрели его издалека, пока он в толпе.', en: 'He explodes near you, the generator or the van. Shoot him at a distance while he’s still in the pack.' }
    },
    leaper: {
      img: './assets/threats/threat_leaper.png', kind: 'zombie',
      name: { ru: 'ТОННЕЛЬНЫЙ ПРЫГУН', en: 'TUNNEL LEAPER' },
      role: { ru: 'Приседает и прыгает за спину. После отрыва от земли уже не меняет цель.', en: 'It crouches, then leaps behind you. Once airborne, it can’t change course.' }
    },
    spitter: {
      img: './assets/art_ref/ink/spitter.webp', kind: 'zombie',
      name: { ru: 'ПЛЕВАЛЬЩИК', en: 'ACID SPITTER' },
      role: { ru: 'Плюёт поверх толпы. Отойди, когда баллон засветится. Кислота ранит и замедлит стаю.', en: 'It spits over the crowd. Move when its tank glows. The acid hurts and slows the pack.' }
    },
    riot: {
      img: './assets/threats/threat_riot.png', kind: 'zombie',
      name: { ru: 'ЩИТОНОСЕЦ', en: 'RIOT TROOPER' },
      role: { ru: 'Щит прикрывает весь строй. Огонь и разряды проходят сквозь него.', en: 'His shield covers the whole line. Fire and electricity get through.' }
    },
    tank: {
      img: './assets/threats/threat_tank.png', kind: 'zombie',
      name: { ru: 'ГРОМИЛА', en: 'TANK' },
      role: { ru: 'Долго замахивается, зато бьёт далеко. Отступи на замахе и стреляй, пока он восстанавливает равновесие.', en: 'His slow swing has a long reach. Step out as he winds up and fire while he regains his balance.' }
    },
    // --- 3 BESPOKE ELITE MINI-BOSSES ---
    plague_doc: {
      img: './assets/threats/threat_plague_doc.png', kind: 'elite',
      name: { ru: 'ЧУМНОЙ ХИРУРГ', en: 'PLAGUE DOCTOR' },
      role: { ru: 'Лечит стаю. Потеряв половину здоровья, отскакивает и оставляет ядовитое облако.', en: 'He heals the pack. At half health he leaps back, leaving a toxic cloud.' }
    },
    executioner: {
      img: './assets/threats/threat_executioner.png', kind: 'elite',
      name: { ru: 'ПАЛАЧ', en: 'EXECUTIONER' },
      role: { ru: 'Разгоняется с бензопилой. Дай ему промахнуться и бей, пока пила застряла в дороге.', en: 'He charges with a chainsaw. Sidestep the rush and attack while the saw is stuck in the road.' }
    },
    commando_z: {
      img: './assets/threats/threat_commando_z.png', kind: 'elite',
      name: { ru: 'ШТУРМОВИК', en: 'COMMANDO' },
      role: { ru: 'Красный лазер отмечает место взрыва. Отойди от метки до падения мины.', en: 'A red laser marks the blast site. Move away before the shell lands.' }
    },
    // --- 9 SECTOR BOSSES ---
    juggernaut: {
      img: './assets/threats/threat_juggernaut.png', kind: 'boss',
      name: { ru: 'КОМАНДИР ОМОН Z', en: 'RIOT JUGGERNAUT' },
      role: { ru: 'Молот раскалывает дорогу. Выйди из полосы удара или пройди рывком сквозь трещину.', en: 'His hammer tears up the road. Move out of the marked lane or dash into the crack.' }
    },
    butcher: {
      img: './assets/threats/threat_butcher.png', kind: 'boss',
      name: { ru: 'МЯСНИК', en: 'THE BUTCHER' },
      role: { ru: 'Крюк тащит тебя к тесаку. Вырвись рывком и стреляй, пока Мясник оглушён.', en: 'His hook pulls you toward the cleaver. Dash free, then fire while he’s stunned.' }
    },
    fire_chief: {
      img: './assets/threats/threat_fire_chief.png', kind: 'boss',
      name: { ru: 'ОГНЕННЫЙ БРИГАДИР', en: 'FIRE CHIEF' },
      role: { ru: 'Огня не боится. Уходит в таран и оставляет за собой горящую полосу.', en: 'He resists fire. Stay clear of the burning trail he leaves when he charges.' }
    },
    matriarch: {
      img: './assets/threats/threat_matriarch.png', kind: 'boss',
      name: { ru: 'МАТРИАРХ', en: 'MATRIARCH' },
      role: { ru: 'Выплёвывает по четыре капли кислоты и оставляет коконы. Отойди от места падения капель.', en: 'She spits four globs of acid and lays sacs. Move away from the landing spots.' }
    },
    warden: {
      img: './assets/threats/threat_warden.png', kind: 'boss',
      name: { ru: 'КАРАТЕЛЬ', en: 'WARDEN' },
      role: { ru: 'Спереди его прикрывает электрический щит. Попадание в спину сразу сорвёт защиту.', en: 'An electric shield protects his front. One shot from behind cuts its power.' }
    },
    general_z: {
      img: './assets/threats/threat_general_z.png', kind: 'boss',
      name: { ru: 'ГЕНЕРАЛ Z', en: 'GENERAL Z' },
      role: { ru: 'После потери половины здоровья делает два выпада подряд. Береги рывок для второго.', en: 'At half health he lunges twice in a row. Save your dash for his second pass.' }
    },
    alpha_butcher: {
      img: './assets/threats/threat_alpha_butcher.png', kind: 'boss',
      name: { ru: 'МЯСНИК-АЛЬФА', en: 'ALPHA BUTCHER' },
      role: { ru: 'Когда начинает крутиться, отходи. После остановки он на секунду останется без защиты.', en: 'Back away when he spins. He’s exposed for a moment when he stops.' }
    },
    colossus: {
      img: './assets/threats/threat_colossus.png', kind: 'boss',
      name: { ru: 'КОЛОСС', en: 'COLOSSUS' },
      role: { ru: 'Во второй фазе пускает две волны. Уйди с пути тарана, и гигант потеряет равновесие.', en: 'In phase two he sends two waves. Get clear of his charge to knock him off balance.' }
    },
    overlord: {
      img: './assets/threats/threat_overlord.png', kind: 'boss',
      name: { ru: 'БЕГЕМОТ Z-0', en: 'BEHEMOTH Z-0' },
      role: { ru: 'Перед прыжком метит место посадки. Уходи с метки, как только Бегемот оторвётся от земли.', en: 'He marks the landing spot before a leap. Leave the marker as soon as he takes off.' }
    }
  };

  const COMIC_PANELS = {
    dawn:        './assets/comics/panel_riverbank_dawn.jpg',
    day1_street: './assets/comics/panel_day1_street.jpg',
    lab:         './assets/bg_art_ref_lab.jpg',
    plague_doc:  './assets/comics/panel_plague_doc.jpg',
    prison:      './assets/bg_art_ref_prison.jpg',
    train:       './assets/bg_art_ref_subway.jpg',
    bio:         './assets/comics/panel_bio_retrieval.jpg',
    convoy:      './assets/comics/panel_convoy.jpg',
    vault:       './assets/bg_zd_reactor.jpg',
    bridge1:     './assets/bg_zd_overpass.jpg',
    bridge2:     './assets/bg_zd_reactor.jpg',
    finale:      './assets/comics/panel_riverbank_dawn.jpg',
    foundry:     './assets/bg_zd_factory.jpg',
    crypt:       './assets/comics/panel_cemetery_crypt.jpg',
    hospital:    './assets/comics/panel_hospital_blackout.jpg',
    sniper:      './assets/comics/panel_sniper_rooftop.jpg',
    docks:       './assets/comics/panel_port_docks.jpg',
    executioner: './assets/comics/panel_port_docks.jpg',
    fire_chief:  './assets/bg_art_ref_factory.jpg',
    commando:    './assets/comics/panel_commando_mortar.jpg',
    tank:        './assets/comics/panel_tank_smash.jpg',
    hive:        './assets/comics/panel_matriarch_hive.jpg',
    warden:      './assets/bg_art_ref_military.jpg',
    butcher:     './assets/comics/panel_butcher_slaughter.jpg',
    general:     './assets/comics/panel_general_ambush.jpg',
    reactor:     './assets/bg_art_ref_reactor.jpg'
  };

  // ============================================================================
  // FULLY AUTHORED 30-DAY STORY CAMPAIGN (Sequential Stages 1->2->3 + 1:1 Model-Synced Comics!)
  // ============================================================================
  const CAMPAIGN_30_DAYS = {
    1: [
      { biome: 'docks', type: 'kills', target: 16, comic: 'dawn', threat: 'walker', debut: true, spawnMiniBoss: false, allowCrates: false, allowSurge: false, pool: ['walker','runner'],
        title: { ru: 'ЧЕТВЁРТЫЙ ПРИЧАЛ', en: 'PIER FOUR' },
        ru: 'У обломков моста Алекс выловил бумажный кораблик. На борту надпись «Если вы живы, зажгите два огня».\nПробейся к сигнальным фонарям',
        en: 'Alex finds a paper boat by the broken bridge. A message on its side reads “If you’re alive, light two lamps.”\nReach the signal lamps' },
      { biome: 'suburbs', type: 'reach', meters: 38, comic: 'day1_street', threat: 'walker', debut: false, spawnMiniBoss: false, allowCrates: false, allowSurge: false, pool: ['walker'],
        title: { ru: 'РАЦИЯ В ПАТРУЛЬНОЙ МАШИНЕ', en: 'THE PATROL RADIO' },
        ru: 'Из машины доносится голос. Задержись у капота и собери заражённых у разлитого бензина.\nПробейся через квартал · {n} м',
        en: 'A voice crackles over the radio. Hold your ground by the hood and draw the pack into the fuel spill.\nFight across the block · {n} m' }
    ],
    2: [
      { biome: 'industrial', type: 'bio_retrieval', target: 2, comic: 'lab', threat: 'scientist', debut: true, spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'scientist'],
        title: { ru: 'СИГНАЛ ИЗ «ГЕНОМА-Z»', en: 'A CALL FROM GENOME Z' },
        ru: 'Отнеси антидот к синему маяку. Когда возьмёшь второй кейс, следи за трещинами на капсулах.\nОтнеси дрону {n} кейса по одному',
        en: 'Carry the antidote to the blue beacon. Watch for cracks in the tanks when you take the second case.\nBring the drone {n} cases, one at a time' },
      { biome: 'downtown', type: 'purge_nests', target: 3, comic: 'crypt', threat: 'raider', debut: true, trialWeapon: 'doublebarrel', spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'runner', 'raider'],
        title: { ru: 'КОРНИ ПОД КЛАДБИЩЕМ', en: 'ROOTS UNDER THE GRAVES' },
        ru: 'Зараза попала в воду через старые могилы. Убей зомби у кокона и выстрели в открытое ядро.\nРазбей {n} кокона',
        en: 'The old graves are poisoning the water. Kill a zombie by a cocoon, then fire into its exposed core.\nDestroy {n} cocoons' }
    ],
    3: [
      { biome: 'overpass', type: 'convoy', meters: 45, comic: 'convoy', threat: 'firefighter', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'firefighter'],
        title: { ru: 'ФУРГОН НА ЭСТАКАДЕ', en: 'OVERPASS CONVOY' },
        ru: 'Везём заряды к тюремным воротам. Зомби спускаются по тросам. Сбивай их с бортов огнём или рывком.\nПроведи фургон {n} м',
        en: 'The van carries charges for the prison gate. Shoot the boarders off the sides or dash through them.\nEscort the van for {n} m' },
      { biome: 'subway', type: 'subway_train', target: 45, comic: 'train', threat: 'hound_z', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'hound_z'],
        title: { ru: 'ОБХОДНАЯ ВЕТКА', en: 'THE DETOUR' },
        ru: 'Ворота заклинило. Едем в обход. Пока поезда идут вровень, следи за прыгунами на соседней крыше.\nПродержись на крыше {n} с',
        en: 'The gate is jammed. We’ll take the train around it. Watch the other roof when the trains draw level.\nStay on the train roof for {n} s' },
      { biome: 'highway', type: 'boss', bossId: 'juggernaut', killQuota: 42, comic: 'prison', threat: 'juggernaut', debut: true, pool: ['walker', 'runner', 'firefighter', 'raider'],
        title: { ru: 'СВЯЗКА КЛЮЧЕЙ', en: 'THE KEY RING' },
        ru: 'Ключ от карантинного крыла висит у командира на поясе. Вымани его из архива, расчищая двор.\nОдолей командира ОМОН Z',
        en: 'The commander wears the quarantine key on his belt. Clear the yard to draw him out of the archive.\nDefeat the Riot Juggernaut' }
    ],
    4: [
      { biome: 'downtown', type: 'blackout_hold', target: 45, comic: 'hospital', threat: 'screamer', debut: true, trialWeapon: 'ak47', spawnMiniBoss: false, pool: ['walker', 'runner', 'screamer'],
        title: { ru: 'СВЕТ В КАРАНТИННОМ КРЫЛЕ', en: 'LIGHTS OUT' },
        ru: 'Сразу за дверью погас свет. Убей четверых в луче фонаря, и за спиной вспыхнет сигнальная ракета.\nВыживи в темноте {n} с',
        en: 'The lights die as the door opens. Kill four in the flashlight beam to light a flare behind you.\nSurvive in the dark for {n} s' },
      { biome: 'industrial', type: 'hunt_elites', target: 2, comic: 'plague_doc', threat: 'plague_doc', debut: true, elite: 'plague_doc', pool: ['walker', 'scientist', 'firefighter'],
        title: { ru: 'ЗАПЕРТЫЙ АРХИВ', en: 'THE SEALED ARCHIVE' },
        ru: 'Диск спрятан в архиве. Разбей зелёную колбу выстрелом, пока из неё не вылез заражённый.\nУбей обоих Чумных хирургов',
        en: 'The disk is in the archive. Shoot the green vial before an infected crawls out.\nKill both Plague Doctors' },
      { biome: 'suburbs', type: 'defend', target: 35, comic: 'day1_street', threat: 'hazmat', debut: true, spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'runner', 'hazmat', 'hound_z'],
        title: { ru: 'ПОСЛЕДНЯЯ ЧАСТОТА', en: 'THE LAST FREQUENCY' },
        ru: 'Передатчик считывает диск. Если искры пойдут по кабелю к генератору, пробеги по люку у другого конца.\nЗащищай генератор {n} с',
        en: 'The transmitter is reading the disk. When sparks run down a cable, step on the hatch at the other end.\nProtect the generator for {n} s' }
    ],
    5: [
      { biome: 'suburbs', type: 'bio_retrieval', target: 3, comic: 'bio', threat: 'bucket', debut: true, elite: 'plague_doc', pool: ['walker', 'runner', 'bucket', 'firefighter'],
        title: { ru: 'ПОД СТАРОЙ СКОТОБОЙНЕЙ', en: 'BELOW THE SLAUGHTERHOUSE' },
        ru: 'Хладагент в бункере. Убей двоих рядом, пока несёшь кейс. Заражённые замёрзнут на ледяном следе.\nПередай дрону {n} кейса',
        en: 'Pick up the coolant. Two close kills while carrying it leave a trail of ice that freezes pursuers.\nDeliver {n} cases to the drone' },
      { biome: 'slaughter', type: 'defend', target: 45, comic: 'butcher', threat: 'exploder', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'bucket', 'exploder'],
        title: { ru: 'ЛЁД В ЗАМКАХ', en: 'FROZEN LOCKS' },
        ru: 'Замки оттаивают. Пока люк дрожит, проскочи по нему рывком и запри заражённых внизу.\nЗащищай генератор {n} с',
        en: 'The locks are thawing. Dash across a rattling hatch to seal the infected below.\nProtect the generator for {n} s' },
      { biome: 'slaughter', type: 'boss', bossId: 'butcher', killQuota: 52, comic: 'butcher', threat: 'butcher', debut: true, pool: ['walker', 'runner', 'bucket', 'exploder'],
        title: { ru: 'ЗА ЛЕДЯНОЙ ДВЕРЬЮ', en: 'BEHIND THE ICE' },
        ru: 'Мясник встал между Алексом и оружейным складом. Слышишь звон цепи — приготовься к броску крюка.\nПобеди Мясника',
        en: 'The Butcher blocks the armory door. Listen for the rattle of his chain before he throws the hook.\nDefeat the Butcher' }
    ],
    6: [
      { biome: 'docks', type: 'hunt_elites', target: 2, comic: 'executioner', threat: 'executioner', debut: true, elite: 'executioner', trialWeapon: 'm4laser', pool: ['walker', 'runner', 'firefighter', 'hound_z'],
        title: { ru: 'НОМЕР ПРИЧАЛА', en: 'A CHALK MARK' },
        ru: 'Палачи перекрыли путь к барже. Выстрели из карабина по якорю на цепи, чтобы заклинить пилу.\nУбей двух Палачей',
        en: 'The Executioners block the barge. Shoot the anchor on the end of the chain to jam the saw.\nKill both Executioners' },
      { biome: 'subway', type: 'subway_train', target: 48, comic: 'train', threat: 'leaper', debut: true, elite: 'executioner', pool: ['walker', 'runner', 'leaper', 'hound_z'],
        title: { ru: 'НА ЮЖНУЮ ЗАСТАВУ', en: 'SOUTHBOUND' },
        ru: 'Последний вагон забит патронами. Перед торможением очисти левый край крыши или уйди рывком.\nУдержи крышу поезда {n} с',
        en: 'The last car is full of ammo. Clear the left side of the roof before the brakes hit, or dash to safety.\nHold the train roof for {n} s' }
    ],
    7: [
      { biome: 'overpass', type: 'reach', meters: 58, comic: 'commando', threat: 'spitter', debut: true, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'firefighter', 'bucket'],
        title: { ru: 'КИСЛОТА НАД ШОССЕ', en: 'ACID RAIN' },
        ru: 'На двух площадках над дорогой сидят плевальщики. Сорви плевок выстрелом, и кислота польётся на толпу.\nПройди {n} м до хранилища',
        en: 'Spitters hold two platforms above the road. Interrupt a spit with a shot to spill acid onto the crowd.\nReach the vault {n} m away' },
      { biome: 'industrial', type: 'boss', bossId: 'fire_chief', killQuota: 58, comic: 'fire_chief', threat: 'fire_chief', debut: true, pool: ['walker', 'runner', 'firefighter', 'spitter', 'hazmat'],
        title: { ru: 'ОГОНЬ У ХРАНИЛИЩА', en: 'FIRE AT THE VAULT' },
        ru: 'За этой стеной хранится сыворотка. Когда Бригадир пронесётся мимо, развернись и стреляй в баллон.\nОстанови Бригадира',
        en: 'The serum is right behind that wall. Let the Chief rush past, then turn and shoot the tank on his back.\nStop the Fire Chief' }
    ],
    8: [
      { biome: 'downtown', type: 'hunt_elites', target: 2, comic: 'commando', threat: 'commando_z', debut: true, elite: 'commando_z', trialWeapon: 'grenadelauncher', pool: ['walker', 'runner', 'hound_z', 'spitter'],
        title: { ru: 'МИНОМЁТЫ У ВОРОТ', en: 'MORTAR ALLEY' },
        ru: 'Миномёты бьют по дороге на завод. Разбей красный маяк из М79, и мины полетят в Штурмовика.\nУбей двух Штурмовиков',
        en: 'Mortars cover the factory gate. Smash the red beacon with your M79 to turn the barrage on the Commando.\nKill both Commandos' },
      { biome: 'industrial', type: 'purge_nests', target: 4, comic: 'plague_doc', threat: 'plague_doc', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'screamer', 'spitter', 'hazmat'],
        title: { ru: 'УЛЕЙ ПОД ЗАВОДОМ', en: 'THE HIVE BELOW' },
        ru: 'Корни проломили пол лаборатории. Разорви связь с заражённым и добей кокон до выброса спор.\nРазбей {n} кокона',
        en: 'Roots burst through the lab floor. Sever the tether to the infected host and hit the cocoon before it vents.\nDestroy {n} cocoons' }
    ],
    9: [
      { biome: 'subway', type: 'blitz', target: 62, comic: 'train', threat: 'leaper', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'leaper', 'spitter', 'hound_z'],
        title: { ru: 'БЕГУЩИЕ ИЗ ТОННЕЛЯ', en: 'TUNNEL RUSH' },
        ru: 'Из тоннеля вырываются стаи. Стреляй по бегуну с огненным следом, пока за ним несутся остальные.\nУбей {n} заражённых',
        en: 'Packs pour out of the tunnel. Drop the runner with a fiery trail while the others are close behind.\nKill {n} infected' },
      { biome: 'factory', type: 'boss', bossId: 'matriarch', killQuota: 64, comic: 'hive', threat: 'matriarch', debut: true, pool: ['walker', 'runner', 'spitter', 'hazmat', 'exploder'],
        title: { ru: 'ХОЗЯЙКА ЛИТЕЙНОЙ', en: 'QUEEN OF THE FOUNDRY' },
        ru: 'У входа в цех шипит кислота. Разбей кокон до вылупления, и у тебя появится время ударить по Матриарху.\nПобеди Матриарха',
        en: 'Acid hisses at the foundry door. Break a sac before it hatches to stun the Matriarch.\nDefeat the Matriarch' }
    ],
    10: [
      { biome: 'factory', type: 'bio_retrieval', target: 3, comic: 'foundry', threat: 'hazmat', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hazmat', 'firefighter', 'exploder'],
        title: { ru: 'ЧЕРТЕЖИ Z-0', en: 'THE Z-0 BLUEPRINTS' },
        ru: 'Сбей бегуна с чертежами. Два убийства вблизи с кейсом пустят разряд по трём врагам.\nПередай дрону {n} кейса',
        en: 'Stop the runner with the plans. Two close kills while carrying them will shock up to three enemies.\nDeliver {n} cases to the drone' },
      { biome: 'highway', type: 'reach', meters: 62, comic: 'warden', threat: 'riot', debut: true, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'bucket', 'spitter'],
        title: { ru: 'ЩИТЫ У ПОДЪЁМНИКОВ', en: 'SHIELD LINE' },
        ru: 'Подъёмники перекрыты щитоносцами. Выбей первый щит огнём в упор, чтобы сбить с ног следующий ряд.\nПробейся через {n} м коридора',
        en: 'Shield troops block the lifts. Knock the first shield loose at close range to topple the next rank.\nFight through the {n} m corridor' }
    ],
    11: [
      { biome: 'industrial', type: 'blackout_hold', target: 50, comic: 'hospital', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'flamer', pool: ['walker', 'runner', 'screamer', 'leaper', 'riot'],
        title: { ru: 'ЗАПАСНАЯ ЛИНИЯ', en: 'BACKUP POWER' },
        ru: 'Свет вернётся, когда заработает турбина. Веди струю огнемёта сквозь щиты. Береги топливо для толпы.\nВыживи в темноте {n} с',
        en: 'The lights are out until the turbine spins up. Fire through shields and save fuel for the pack.\nSurvive in the dark for {n} s' },
      { biome: 'factory', type: 'defend', target: 50, comic: 'lab', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'riot', 'spitter'],
        title: { ru: 'ПУСК ТУРБИНЫ', en: 'COLD START' },
        ru: 'Турбина набирает обороты. Вернись к искрящему люку, чтобы починить генератор и отбросить толпу.\nЗащищай генератор {n} с',
        en: 'The turbine is gathering speed. Run over the sparking hatch to repair the generator and push the horde back.\nProtect the generator for {n} s' }
    ],
    12: [
      { biome: 'overpass', type: 'convoy', meters: 56, comic: 'convoy', threat: 'riot', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'hound_z', 'firefighter'],
        title: { ru: 'БЛОКАДА ПЕРЕЕЗДА', en: 'THE BLOCKADE' },
        ru: 'Отвал упёрся в баррикады. Три убийства рядом с фургоном дадут водителю разогнаться и снести преграду.\nПроведи фургон {n} м',
        en: 'Barricades block the crossing. Three kills near the van give the driver enough power to ram through.\nEscort the van for {n} m' },
      { biome: 'highway', type: 'boss', bossId: 'warden', killQuota: 70, comic: 'warden', threat: 'warden', debut: true, pool: ['walker', 'runner', 'riot', 'spitter', 'leaper'],
        title: { ru: 'КЛЮЧИ ОТ ДЕПО', en: 'KEYS TO THE DEPOT' },
        ru: 'Ключи у начальника охраны. Бей по щиту, пока на нём не загорятся три лампы. Молния ударит в Карателя.\nПобеди Карателя',
        en: 'The head guard has the keys. Light all three cells on his shield with gunfire to turn the bolt against him.\nDefeat the Warden' }
    ],
    13: [
      { biome: 'subway', type: 'subway_train', target: 52, comic: 'train', threat: 'hound_z', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hound_z', 'leaper', 'exploder'],
        title: { ru: 'КОНТАКТНЫЙ ПРОВОД', en: 'LIVE WIRE' },
        ru: 'В тоннеле оборван кабель. Уйди рывком в момент разряда, и ток ударит по заражённым на крыше.\nУдержи крышу поезда {n} с',
        en: 'A cable hangs loose in the tunnel. Dash as it sparks to send the current through the infected on the roof.\nHold the train roof for {n} s' },
      { biome: 'factory', type: 'bio_retrieval', target: 3, comic: 'foundry', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'hazmat', 'spitter'],
        title: { ru: 'ПЛАЗМЕННЫЕ ЯЧЕЙКИ', en: 'PLASMA CELLS' },
        ru: 'С первым кейсом иди вправо. Два убийства вблизи пустят вперёд волну плазмы. За ней не страшны плевки.\nДоставь дрону {n} ячейки',
        en: 'Go right with the first cell. Two close kills send a plasma wave ahead. It burns through incoming spit.\nDeliver {n} cells to the drone' }
    ],
    14: [
      { biome: 'industrial', type: 'purge_nests', target: 4, comic: 'tank', threat: 'tank', debut: true, elite: 'plague_doc', trialWeapon: 'sniper', pool: ['walker', 'runner', 'tank', 'spitter', 'riot'],
        title: { ru: 'СТАЛЬНОЙ ПАНЦИРЬ', en: 'IRON SHELLS' },
        ru: 'Корни связывают коконы с танками. Выстрой громилу и кокон в одну линию для сквозного выстрела из винтовки.\nРазбей {n} кокона',
        en: 'Tanks are tethered to the cocoons. Line up a brute with its cocoon and put a rifle round through both.\nDestroy {n} cocoons' },
      { biome: 'downtown', type: 'hunt_elites', target: 3, comic: 'commando', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'tank', 'hound_z', 'spitter'],
        title: { ru: 'ПЕРЕДОВОЙ ДОЗОР', en: 'ADVANCE PATROL' },
        ru: 'Разведка Генерала Z заняла кладбище. У второго офицера батарея за спиной. Разорви кабель рывком.\nУбей {n} офицеров',
        en: 'General Z’s scouts hold the cemetery. The second officer’s battery is behind him. Dash through the cable.\nKill {n} officers' }
    ],
    15: [
      { biome: 'suburbs', type: 'reach', meters: 66, comic: 'day1_street', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'spitter', 'hound_z'],
        title: { ru: 'НАПЕРЕРЕЗ КОЛОННЕ', en: 'CUT THEM OFF' },
        ru: 'Генерал уходит по эстакаде. Вражеский фургон высаживает бойцов у перекрёстков. Убирай их с дороги.\nПрорвись к мосту · {n} м',
        en: 'The General is heading for the bridge. His truck drops troops at each crossing. Clear the road and catch him.\nReach the bridge {n} m ahead' },
      { biome: 'overpass', type: 'boss', bossId: 'general_z', killQuota: 78, comic: 'general', threat: 'general_z', debut: true, pool: ['walker', 'runner', 'riot', 'tank', 'spitter'],
        title: { ru: 'НА СЕРЕДИНЕ МОСТА', en: 'HALFWAY ACROSS' },
        ru: 'Колонна остановилась. Когда летящий клинок станет золотым, стреляй ему навстречу.\nОдолей Генерала Z',
        en: 'The convoy has stopped. Shoot into the incoming blade as it flashes gold to send it back.\nDefeat General Z' }
    ],
    16: [
      { biome: 'subway', type: 'convoy', meters: 64, comic: 'convoy', threat: 'spitter', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'leaper', 'hound_z'],
        title: { ru: 'ПОГОНЯ ПОД ЗЕМЛЁЙ', en: 'UNDERGROUND PURSUIT' },
        ru: 'Раненый генерал уходит к порту. Срежем путь через метро. Проверь задний борт, когда фургон замедлится.\nПроведи фургон {n} м',
        en: 'The wounded General is heading for the port. Take the service tunnel. Check for boarders if the van slows.\nEscort the van for {n} m' },
      { biome: 'factory', type: 'purge_nests', target: 4, comic: 'foundry', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'firefighter', 'exploder', 'leaper'],
        title: { ru: 'СЕВЕРНЫЙ ЦЕХ', en: 'THE NORTH FOUNDRY' },
        ru: 'От печей по корням бежит огонь. Рывок навстречу волне вернёт её в кокон.\nРазбей {n} кокона',
        en: 'Fire races along the roots from the furnace. Dash into the wave to send it back to the cocoon.\nDestroy {n} cocoons' }
    ],
    17: [
      { biome: 'slaughter', type: 'blackout_hold', target: 54, comic: 'hospital', threat: 'leaper', debut: false, elite: 'plague_doc', trialWeapon: 'cryo', pool: ['walker', 'runner', 'leaper', 'screamer', 'tank'],
        title: { ru: 'МОРОЗИЛЬНАЯ КАМЕРА', en: 'COLD STORAGE' },
        ru: 'Слышны шаги по льду. Заморозь первых заражённых у двери, затем поверни фонарь к тем, кто заходит сзади.\nВыживи в темноте {n} с',
        en: 'Footsteps crunch on ice. Freeze the first rank by the door, then turn the light on the pack behind you.\nSurvive in the dark for {n} s' },
      { biome: 'slaughter', type: 'hunt_elites', target: 3, comic: 'executioner', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hound_z', 'bucket', 'exploder'],
        title: { ru: 'КАРАУЛ У ВОРОТ', en: 'GATE WATCH' },
        ru: 'У ворот в порт осталась охрана Альфы. Убей носителя батареи во время разгона Палача, чтобы сбить таран.\nУбей {n} стражей',
        en: 'The Alpha left guards at the port gate. Kill the battery carrier during the Executioner’s run to stop him.\nKill {n} guards' }
    ],
    18: [
      { biome: 'subway', type: 'subway_train', target: 55, comic: 'train', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'hound_z', 'leaper'],
        title: { ru: 'ВАГОН СО ВЗРЫВЧАТКОЙ', en: 'THE POWDER CAR' },
        ru: 'Состав идёт на ворота. Когда сработают тормоза, уйди рывком. Летящие зомби собьют встречную стаю.\nУдержи крышу поезда {n} с',
        en: 'The train is headed for the gate. Dash when the brakes hit to send flying zombies into the next pack.\nHold the train roof for {n} s' },
      { biome: 'slaughter', type: 'boss', bossId: 'alpha_butcher', killQuota: 84, comic: 'butcher', threat: 'alpha_butcher', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'screamer'],
        title: { ru: 'ЗАПАХ МОРЯ', en: 'SALT IN THE AIR' },
        ru: 'За воротами уже слышен прибой. Отбей тесак выстрелом в упор. Пропустил его — следи за спиной.\nПобеди Мясника-Альфу',
        en: 'You can hear the sea beyond the gate. Shoot the cleaver up close or turn to catch it on its way back.\nDefeat the Alpha Butcher' }
    ],
    19: [
      { biome: 'docks', type: 'reach', meters: 70, comic: 'docks', threat: 'hound_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'hound_z', 'riot', 'spitter', 'tank'],
        title: { ru: 'ПОД СТРЕЛОЙ КРАНА', en: 'UNDER THE CRANE' },
        ru: 'Из контейнеров рвутся гончие. Подведи стаю под груз и выйди из отмеченной зоны до удара.\nПройди {n} м по пирсу',
        en: 'Hounds burst out of the containers. Lead the pack under a load, then step out of the marked area.\nCross {n} m of the pier' },
      { biome: 'quarantine', type: 'defend', target: 56, comic: 'vault', threat: 'tank', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'tank', 'hazmat', 'exploder', 'screamer'],
        title: { ru: 'БЕРЕГОВОЙ РАДАР', en: 'COASTAL RADAR' },
        ru: 'Радар ищет вход в шахту реактора. Добеги до искрящего люка, и радар наведёт разряд на врагов.\nЗащищай генератор {n} с',
        en: 'The radar is scanning for the reactor shaft. Step on the sparking hatch to call in targeted strikes.\nProtect the generator for {n} s' }
    ],
    20: [
      { biome: 'docks', type: 'bio_retrieval', target: 4, comic: 'bio', threat: 'spitter', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'riot', 'hound_z', 'tank'],
        title: { ru: 'ЧЁРНЫЕ ЯЩИКИ', en: 'BLACK BOXES' },
        ru: 'Чёрные ящики передают координаты. Убей двоих вблизи, пока несёшь кейс, и лётчики расчистят путь.\nПередай дрону {n} кейса',
        en: 'The boxes broadcast coordinates. Two close kills with a case call in an airstrike on the route to the beacon.\nDeliver {n} cases to the drone' },
      { biome: 'quarantine', type: 'hunt_elites', target: 3, comic: 'plague_doc', threat: 'plague_doc', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'hazmat', 'riot', 'screamer'],
        title: { ru: 'РАДИОМОЛЧАНИЕ', en: 'RADIO SILENCE' },
        ru: 'У ангаров снова пропал сигнал. Второй Хирург бросает две колбы. Одна упадёт за спиной.\nУбей {n} офицеров',
        en: 'The signal cuts out at the hangars. The second Surgeon throws two vials. One lands behind you.\nKill {n} officers' }
    ],
    21: [
      { biome: 'subway', type: 'subway_train', target: 58, comic: 'train', threat: 'leaper', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'leaper', 'hound_z', 'exploder', 'riot'],
        title: { ru: 'ПОРТОВАЯ ВЕТКА', en: 'HARBOR LINE' },
        ru: 'Везём заряды к воротам купола. Если на крышу прыгают сразу с двух сторон, верни разряд в толпу рывком.\nУдержи крышу поезда {n} с',
        en: 'The train carries charges for the dome. When both flanks close in, dash into the spark to shock the crowd.\nHold the train roof for {n} s' },
      { biome: 'docks', type: 'boss', bossId: 'juggernaut', killQuota: 92, comic: 'prison', threat: 'juggernaut', debut: false, pool: ['walker', 'runner', 'raider', 'tank', 'hound_z'],
        title: { ru: 'У КОРАБЕЛЬНОГО ТРАПА', en: 'THE GANGWAY' },
        ru: 'У трапа ждёт гигант с двумя бронепластинами. Выбей их огнём и следи за тенью падающих грузов.\nПобеди Джаггернаута',
        en: 'The giant at the gangway wears two shoulder plates. Shoot them off and watch for falling cargo.\nDefeat the Juggernaut' }
    ],
    22: [
      { biome: 'industrial', type: 'blackout_hold', target: 58, comic: 'hospital', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'minigun', pool: ['walker', 'runner', 'screamer', 'leaper', 'tank', 'riot'],
        title: { ru: 'НОЧНАЯ СМЕНА', en: 'NIGHT SHIFT' },
        ru: 'Станок точит бронебойные сердечники. Пока горит ракета, накрывай длинной очередью оба края коридора.\nВыживи в темноте {n} с',
        en: 'The lathe is cutting tungsten cores. While the flare burns, sweep both ends of the corridor with the minigun.\nSurvive in the dark for {n} s' },
      { biome: 'industrial', type: 'bio_retrieval', target: 4, comic: 'lab', threat: 'hazmat', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'hazmat', 'spitter', 'tank', 'exploder'],
        title: { ru: 'ВОЛЬФРАМ ДЛЯ БЕГЕМОТА', en: 'TUNGSTEN ROUNDS' },
        ru: 'Дрон вооружён вольфрамовыми пулями. Два убийства вблизи с кейсом дадут сигнал к залпу.\nПередай дрону {n} кейса',
        en: 'The drone carries tungsten rounds. Score two close kills while carrying a case to call for covering fire.\nDeliver {n} cases to the drone' }
    ],
    23: [
      { biome: 'docks', type: 'convoy', meters: 72, comic: 'convoy', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'tank', 'hound_z', 'spitter'],
        title: { ru: 'ВНЕШНИЙ ШЛЮЗ', en: 'THE OUTER GATE' },
        ru: 'До ворот купола остался один пирс. Разгони фургон на первой стае и отойди за отвал.\nПроведи фургон {n} м',
        en: 'One last pier separates us from the dome. Build speed on the first pack, then let the plough take the lead.\nEscort the van for {n} m' },
      { biome: 'quarantine', type: 'blitz', target: 96, comic: 'docks', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'screamer', 'exploder'],
        title: { ru: 'СИРЕНЫ КУПОЛА', en: 'DOME ALARM' },
        ru: 'Шлюз поддался. Выстрели в машину, чтобы сирена собрала орду. Рывок мимо молнии на дверце вызовет взрыв.\nУбей {n} заражённых',
        en: 'The gate gives way. Shoot the police car to lure the pack, then dash past the bolt on its door to blow it up.\nKill {n} infected' }
    ],
    24: [
      { biome: 'reactor', type: 'purge_nests', target: 5, comic: 'reactor', threat: 'spitter', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'spitter', 'hazmat', 'tank', 'leaper'],
        title: { ru: 'ЗАЛ КРАСНЫХ КОЛБ', en: 'THE RED CHAMBERS' },
        ru: 'Каждая колба питает инкубатор. Верни волну рывком, пока по цепи не пошли новые импульсы.\nРазбей {n} коконов',
        en: 'Each tube feeds the incubator. Dash into a pulse to turn it against its source before the next one arrives.\nDestroy {n} cocoons' },
      { biome: 'reactor', type: 'boss', bossId: 'colossus', killQuota: 98, comic: 'bridge2', threat: 'colossus', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'hazmat', 'spitter'],
        title: { ru: 'ПЕРВЫЙ КЛОН', en: 'THE FIRST CLONE' },
        ru: 'Из разбитой колбы вышел клон Бегемота. Разбей золотой шар на волне. Обратный удар сорвёт щит.\nУничтожь Колосса',
        en: 'A clone of the Behemoth breaks out. Shatter the gold orb on the wave to send it back through his shield.\nDestroy the Colossus' }
    ],
    25: [
      { biome: 'factory', type: 'bio_retrieval', target: 4, comic: 'foundry', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'firefighter', 'exploder'],
        title: { ru: 'ПОДЗЕМНАЯ КУЗНИЦА', en: 'THE UNDERGROUND FORGE' },
        ru: 'Два убийства вблизи зарядят ячейку. Рывком протяни трос под током сквозь толпу.\nДоставь дрону {n} ячейки',
        en: 'Two close kills charge the Tesla cell. Dash through a crowd to drag the live cable across it.\nDeliver {n} cells to the drone' },
      { biome: 'quarantine', type: 'hunt_elites', target: 3, comic: 'commando', threat: 'commando_z', debut: false, elite: 'commando_z', trialWeapon: 'tesla', pool: ['walker', 'runner', 'riot', 'hound_z', 'spitter', 'tank'],
        title: { ru: 'ГЛУШИЛКИ БАСТИОНА', en: 'SIGNAL JAMMERS' },
        ru: 'Три глушилки мешают принять код шахты. Пускай молнию через охрану к батареям за спинами офицеров.\nУбей {n} офицеров',
        en: 'Three jammers block the shaft code. Chain a Tesla discharge through the guards to the batteries behind them.\nKill {n} officers' }
    ],
    26: [
      { biome: 'industrial', type: 'purge_nests', target: 5, comic: 'hive', threat: 'hazmat', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'hazmat', 'spitter', 'screamer', 'tank'],
        title: { ru: 'ОБРАТНАЯ ТЯГА', en: 'BACKDRAFT' },
        ru: 'Вентиляция тянет споры к реактору. Разрывай связи с заражёнными, чтобы развернуть поток воздуха.\nРазбей {n} коконов',
        en: 'The fans draw spores into the reactor. Break the tethers to reverse the airflow.\nDestroy {n} cocoons' },
      { biome: 'docks', type: 'blitz', target: 88, comic: 'docks', threat: 'exploder', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'firefighter', 'tank', 'exploder', 'leaper'],
        title: { ru: 'ПРОРЫВ У ДОКОВ', en: 'BREACH AT THE DOCKS' },
        ru: 'Генерал открыл шлюзы у причала. Дай подрывникам смешаться со стаей, прежде чем стрелять.\nУбей {n} заражённых',
        en: 'The General opened the dock gates. Let the bombers run into the pack before you shoot them.\nKill {n} infected' }
    ],
    27: [
      { biome: 'overpass', type: 'convoy', meters: 76, comic: 'convoy', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'hound_z', 'exploder'],
        title: { ru: 'ГРУЗ ДЛЯ РЕАКТОРА', en: 'THE NEUTRALIZER' },
        ru: 'В кузове нейтрализатор. Следи за тросами над дорогой. Сбивать зомби проще, пока они ещё в воздухе.\nПроведи фургон {n} м',
        en: 'The neutralizer is on board. Watch the cables overhead and shoot the infected before they grab the van.\nEscort the van for {n} m' },
      { biome: 'quarantine', type: 'boss', bossId: 'general_z', killQuota: 108, comic: 'general', threat: 'general_z', debut: false, pool: ['walker', 'runner', 'riot', 'tank', 'spitter', 'screamer'],
        title: { ru: 'ТУПИК У ШАХТЫ', en: 'NO WAY OUT' },
        ru: 'Генерал запер подъёмник. Он целится то в корпус, то в голову. Последний клинок возвращается.\nОстанови Генерала Z',
        en: 'The General locked the lift. His blades alternate between high and low cuts. The last one doubles back.\nStop General Z' }
    ],
    28: [
      { biome: 'subway', type: 'subway_train', target: 62, comic: 'train', threat: 'leaper', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'leaper', 'hound_z', 'exploder', 'riot'],
        title: { ru: 'НИЖНИЙ ГОРИЗОНТ', en: 'THE LOWER LEVEL' },
        ru: 'Последний состав уходит под реактор. Оторванный кабель бьёт по крыше. Сохрани рывок для вспышки.\nУдержи крышу поезда {n} с',
        en: 'The last train descends below the reactor. A loose cable whips across the roof. Save your dash for the spark.\nHold the train roof for {n} s' },
      { biome: 'industrial', type: 'reach', meters: 78, comic: 'lab', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'plasma', pool: ['walker', 'runner', 'screamer', 'tank', 'leaper', 'spitter'],
        title: { ru: 'ТРИ ЛАЗЕРНЫХ ПОСТА', en: 'THREE LASER GATES' },
        ru: 'За шлюзом слышен рёв. Бей плазмой вдоль коридора. Пройди рывком сквозь луч, чтобы ударить по стае.\nПройди {n} м до пульта',
        en: 'Something roars beyond the lock. Fire plasma down the hall. Dash through a laser to hit the pack.\nReach the console {n} m ahead' }
    ],
    29: [
      { biome: 'reactor', type: 'defend', target: 64, comic: 'reactor', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'tank', 'riot', 'spitter'],
        title: { ru: 'ПРОТОКОЛ ОЧИСТКИ', en: 'PURGE CYCLE' },
        ru: 'Алекс подключил нейтрализатор. Замкни искрящий кабель у люка, чтобы пустить ток в обе стороны.\nЗащищай генератор {n} с',
        en: 'Alex connects the neutralizer. Run over the sparking hatch to send a surge down both sides of the line.\nProtect the generator for {n} s' },
      { biome: 'reactor', type: 'hunt_elites', target: 4, comic: 'executioner', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'hound_z', 'screamer', 'hazmat'],
        title: { ru: 'ЛИЧНАЯ СТРАЖА', en: 'THE HONOR GUARD' },
        ru: 'Четверо охраняют выход на эстакаду. Следи за синими кабелями. Без батареи страж уязвим.\nУбей {n} стражей',
        en: 'Four guards hold the way to the overpass. Follow the blue cables. Cut the power to expose a guard.\nKill {n} guards' }
    ],
    30: [
      { biome: 'overpass', type: 'purge_nests', target: 4, comic: 'bridge1', threat: 'tank', debut: false, elite: 'commando_z', trialWeapon: 'railgun', pool: ['walker', 'runner', 'tank', 'riot', 'hound_z', 'spitter', 'screamer'],
        title: { ru: 'ЧЕТЫРЕ ПИТАЮЩИЕ ЛИНИИ', en: 'FOUR POWER LINES' },
        ru: 'Коконы питают панцирь Бегемота. Каждое взорванное ядро снимет 20% его стартовой брони в финале.\nРазбей {n} кокона',
        en: 'The cocoons feed the Behemoth’s armor. Each core you rupture removes 20% of his starting armor in the final fight.\nDestroy {n} cocoons' },
      { biome: 'reactor', type: 'boss', bossId: 'overlord', killQuota: 125, comic: 'bridge2', threat: 'overlord', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'spitter', 'hazmat', 'leaper'],
        title: { ru: 'ПАЦИЕНТ НОЛЬ', en: 'PATIENT ZERO' },
        ru: 'Тот самый рёв, что на мосту. Уйди с пути Бегемота. Когда ядро станет лиловым, бей в грудь.\nУничтожь Бегемота Z-0',
        en: 'The same roar Alex heard on the bridge. Let the charge miss. When the core turns violet, fire into his chest.\nDestroy Behemoth Z-0' }
    ]
  };

  // Story encounters. Route positions are world pixels, arena positions are offsets
  // from the center so the traps stay near the fight even on ultrawide displays.
  const STORY_TRAPS = {
    // Keep the final barrel on the playable side of the extraction line.
    d3_m0:  { drums: [890, 2010, 3030], alarms: [1450], tanks: [2520] },
    d7_m0:  { drums: [915, 2280, 3950], alarms: [2520], tanks: [3075] },
    d10_m1: { drums: [830, 1430, 3160, 4290] },
    d12_m0: { drums: [1320, 2430, 3740], alarms: [800, 3220], tanks: [1940] },
    d15_m0: { drums: [995, 2930, 3600, 4730], alarms: [630], tanks: [1500, 4140] },
    d16_m0: { drums: [1160, 1840, 3490, 4170] },
    d19_m0: { drums: [1430, 2050, 3610, 4985], alarms: [765], tanks: [2970] },
    d23_m0: { drums: [880, 1710, 3310, 4660], alarms: [2770], tanks: [2220, 4040] },
    d27_m0: { drums: [1390, 2940, 3570, 5130], alarms: [820, 4490], tanks: [2060] },
    d28_m1: { drums: [1220, 2790, 4730, 5480] },

    // Leave room around the cases. A drum behind a case covers the return trip.
    d5_m0:  { drums: [730, 1870, 3450], alarms: [2840] },
    d10_m0: { drums: [730, 1690, 3440] },
    d13_m1: { drums: [1540, 2240, 3010] },
    d20_m0: { drums: [740, 2640, 3870], alarms: [1640] },
    d22_m1: { drums: [1540, 2850, 3800] },
    d25_m0: { drums: [800, 1780, 2530] },

    // Inter-nest gaps. Keep at least 390 px clearance from either cocoon.
    d8_m1:  { drums: [1230, 3050, 4320] },
    d14_m0: { drums: [1770, 2780, 4980] },
    d16_m1: { drums: [1180, 1830, 3400, 4450] },
    d24_m0: { drums: [1260, 2600, 3610, 4990] },
    d26_m0: { drums: [1430, 2360, 3860, 4750] },
    d30_m0: { drums: [1760, 2820, 4370], alarms: [1170, 4950], tanks: [3410] },

    // Asymmetric flanks for defensive stands, hunts and boss arenas.
    d4_m0:  { centered: true, drums: [-1650, -580, 1030, 1750], alarms: [510], tanks: [-1100] },
    d4_m2:  { centered: true, drums: [-1360, -570, 480, 1560], alarms: [990] },
    d6_m0:  { centered: true, drums: [-1750, -1050, 480, 1520], alarms: [-530], tanks: [1000] },
    d7_m1:  { centered: true, drums: [-1650, -690, 480, 1860] },
    d8_m0:  { centered: true, drums: [-1780, -1020, 590, 1940], alarms: [-490], tanks: [1230] },
    d9_m0:  { centered: true, drums: [-1170, -480, 520, 1340] },
    d9_m1:  { centered: true, drums: [-1970, -510, 940, 1530] },
    d11_m0: { centered: true, drums: [-1180, -640, 430, 1750] },
    d11_m1: { centered: true, drums: [-1480, -580, 510, 1190] },
    d12_m1: { centered: true, drums: [-1550, -450, 730, 2060] },
    d14_m1: { centered: true, drums: [-1890, -560, 1170, 1770], alarms: [520], tanks: [-1190] },
    d15_m1: { centered: true, drums: [-1490, -490, 1090, 2100], alarms: [510], tanks: [-1010] },
    d17_m0: { centered: true, drums: [-1800, -450, 610, 1160] },
    d17_m1: { centered: true, drums: [-1600, -890, 530, 1220] },
    d18_m1: { centered: true, drums: [-1090, -490, 830, 2010] },
    d19_m1: { centered: true, drums: [-1740, -630, 1140, 1810], alarms: [738], tanks: [-1170] },
    d20_m1: { centered: true, drums: [-1890, -1180, 490, 1740], alarms: [-530, 1100] },
    d21_m1: { centered: true, drums: [-1790, -1120, 570, 1430], alarms: [-510], tanks: [2020] },
    d22_m0: { centered: true, drums: [-1050, -470, 450, 1060] },
    d23_m1: { centered: true, drums: [-1500, -440, 970, 1480], alarms: [-980, 470] },
    d24_m1: { centered: true, drums: [-1870, -660, 540, 1160] },
    d25_m1: { centered: true, drums: [-1610, -470, 1250, 1830], alarms: [-1030], tanks: [560] },
    d26_m1: { centered: true, drums: [-1590, -1030, 510, 1640], alarms: [-470], tanks: [1080] },
    d27_m1: { centered: true, drums: [-1770, -530, 1160, 1900], alarms: [610], tanks: [-1130] },
    d29_m0: { centered: true, drums: [-1090, -530, 440, 1040] },
    d29_m1: { centered: true, drums: [-1450, -620, 480, 1770] },
    d30_m1: { centered: true, drums: [-1210, -510, 510, 1210] }
  };

  function getDayMissions(dayNum) {
    const d = Math.max(1, Math.min(30, Math.floor(Number(dayNum) || 1)));
    const chap = getChapterForDay(d);
    const baseHp = +(1.04 + Math.max(0, d - 2) * 0.088 + Math.pow(Math.max(0, d - 8), 1.24) * 0.024).toFixed(2);
    // Total daily payout calibrated cleanly so 2–3 story pins award generous, balanced progression!
    const plan = CAMPAIGN_30_DAYS[d] || CAMPAIGN_30_DAYS[1];
    const pinScale = plan.length <= 2 ? 1.32 : 1.08;
    const baseCash = Math.round((1350 + (d - 1) * 98 + Math.pow(d, 1.08) * 15) * pinScale);
    const hours = ['05:40', '09:15', '13:30', '18:10', '22:45'];

    return plan.map((spec, slot) => {
      const biome = spec.biome || 'suburbs';
      const anchList = chap.anchors[biome] || chap.anchors[chap.biomes[slot % chap.biomes.length]];
      const anch = anchList[slot % anchList.length];
      const stg = STAGE_TITLES[biome] || STAGE_TITLES.suburbs;
      const isBoss = spec.type === 'boss';
      const meters = spec.meters || 55;
      const pxDist = meters * (spec.type === 'convoy' ? 68 : 72);
      const targetVal = isBoss
        ? 1
        : (spec.type === 'convoy' || spec.type === 'reach' ? pxDist : (spec.target || 45));

      let arenaW = 5800;
      if (spec.type === 'subway_train') arenaW = 5240;
      else if (spec.type === 'bio_retrieval') arenaW = 3400 + (targetVal || 3) * 320;
      else if (spec.type === 'convoy' || spec.type === 'reach') arenaW = Math.max(4200, pxDist + 650);

      let rewardCash = Math.round(baseCash * (spec.type === 'blitz' || spec.type === 'hunt_elites' || spec.type === 'convoy' ? 1.18 : 1.08));
      let rewardGems = 1;
      if (isBoss && spec.bossId && BOSSES[spec.bossId]) {
        rewardCash = Math.round(baseCash * 1.48) + Math.round((BOSSES[spec.bossId].reward || 2500) * 0.35);
        rewardGems = BOSSES[spec.bossId].gems || 4;
      } else if (d === 1) {
        rewardCash = 1400;
        rewardGems = 1;
      }

      const threatObj = spec.threat ? THREAT_DOSSIERS[spec.threat] : null;
      const featuredEnemy = (threatObj && threatObj.kind === 'zombie') ? spec.threat : null;
      const featuredElite = spec.elite || ((threatObj && threatObj.kind === 'elite') ? spec.threat : null);
      const stepTag = plan.length > 1 ? ((slot + 1) + '/' + plan.length) : '';

      const missionId = 'd' + d + '_m' + slot;
      // The briefing and comic share a single order. Display metres for
      // travel and use the exact timer or quota for other objectives.
      const displayTarget=spec.meters??targetVal;
      return {
        missionId,
        traps: STORY_TRAPS[missionId] || null,
        day: d,
        slot: slot,
        stepTag: stepTag,
        chapterId: chap.id,
        biome: biome,
        type: spec.type,
        difficulty: isBoss ? 5 : Math.min(5, 1 + Math.floor(d / 6) + (spec.type === 'blitz' || spec.type === 'hunt_elites' ? 1 : 0)),
        isNewThreat: !!spec.debut || isBoss,
        isDebut: !!spec.debut,
        threatId: spec.threat || null,
        featuredEnemy: featuredEnemy,
        featuredElite: featuredElite,
        comicImg: COMIC_PANELS[spec.comic] || BIOMES[biome].preview,
        storyTitle: spec.title || stg,
        trialWeapon: spec.trialWeapon || null,
        spawnMiniBoss: spec.spawnMiniBoss !== undefined
          ? spec.spawnMiniBoss
          : (!isBoss && spec.type !== 'hunt_elites' && d >= 4 && (!!featuredElite || slot === 0 || spec.type === 'blitz')),
        mapX: spec.mapX !== undefined ? spec.mapX : anch.x,
        mapY: spec.mapY !== undefined ? spec.mapY : anch.y,
        timeStr: hours[(d + slot) % hours.length],
        recommend: pickRecommendedItem(d),
        target: targetVal,
        killQuota: isBoss ? (spec.killQuota || Math.round(40 + d * 2.8)) : 0,
        meters: meters,
        bossId: spec.bossId || null,
        reward: rewardCash,
        gems: rewardGems,
        spawnRate: d === 1 ? 1.34 : (d === 2 ? 1.30 : (d === 3 ? 1.12 : Math.max(0.38, (spec.type === 'blitz' ? 0.78 : 0.98) - d * 0.016))),
        maxAlive: d === 1 ? 6 : (d === 2 ? 7 : (d === 3 ? 9 : Math.min(22, (spec.type === 'blitz' ? 12 : 10) + Math.floor(d * 0.40)))),
        hpScale: d === 1 ? 0.90 : (d === 2 ? 0.95 : (isBoss ? +(baseHp * 1.04).toFixed(2) : baseHp)),
        pool: spec.pool || ['walker', 'runner'],
        arenaWidth: arenaW,
        allowBarrels: d > 1 && !(d === 2 && spec.type === 'bio_retrieval') && spec.type !== 'subway_train',
        allowCrates: spec.allowCrates !== undefined ? spec.allowCrates : (d >= 2),
        allowSurge: spec.allowSurge !== undefined ? spec.allowSurge : (d >= 3 && !isBoss),
        title: stg,
        story: { ru: spec.ru.replace('{n}',displayTarget), en: spec.en.replace('{n}',displayTarget) }
      };
    });
  }

  global.GameData = {
    WEAPON_SVGS: WEAPON_SVGS,
    WEAPONS: WEAPONS,
    WEAPON_MAP: WEAPON_MAP,
    STAGE_TITLES: STAGE_TITLES,
    THREAT_DOSSIERS: THREAT_DOSSIERS,
    CITY_CHAPTERS: CITY_CHAPTERS,
    getChapterForDay: getChapterForDay,
    getWeaponStats: getWeaponStats,
    getDayMissions: getDayMissions,
    pickRecommendedItem: pickRecommendedItem,
    SURVIVORS: SURVIVORS,
    HERO_UPGRADES: HERO_UPGRADES,
    ZOMBIES: ZOMBIES,
    BOSSES: BOSSES,
    BIOMES: BIOMES,
    DAYS: DAYS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    SUPPLY_PRICES: {
      ammoPack: 1400,
      cyberDog: 9500
    }
  };
})(window);
