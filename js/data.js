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
      price: 3400, currency: 'cash', damage: 76, fireRate: 2.25, magSize: 10, reloadTime: 1.05,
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
      desc: { ru: 'Бритвенно-острый стальной клинок без затрат патронов: точный рубящий удар рассекает до 3 врагов!', en: 'Razor steel katana requiring zero ammo: precise forward slash cleaves up to 3 zombies!' },
      price: 25000, currency: 'cash', damage: 125, fireRate: 2.35, magSize: 99, reloadTime: 0.4,
      range: 116, spread: 0, pellets: 1, pierce: 3, knockback: 250, projectileSpeed: 0,
      bonusCrit: 0.20, isMelee: true, meleeStyle: 'katana', infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#e2e8f0'
    },
    {
      id: 'doublebarrel', category: 'SHOTGUN',
      name: { ru: 'Обрез «Анаконда»', en: 'Sawed-Off Double' },
      desc: { ru: 'Медленный двуствольный монстр: 10 крупных картечин с чудовищным отбросом!', en: 'Slow, devastating double-barrel: 10 heavy pellets with massive knockback!' },
      price: 38000, currency: 'cash', damage: 44, fireRate: 1.25, magSize: 2, reloadTime: 1.15,
      range: 440, spread: 0.23, pellets: 10, pierce: 1, knockback: 380, projectileSpeed: 3800,
      infiniteAmmo: false, startAmmo: 48, ammoPackSize: 24, ammoPrice: 340, color: '#fb923c'
    },
    {
      id: 'mp5', category: 'SMG',
      name: { ru: 'Штурмовой ПП МП-5', en: 'MP5 Tactical SMG' },
      desc: { ru: 'Спецназовский 9-мм ПП: мягкая отдача, высокая кучность и +15% крита.', en: 'Spec-ops SMG: cushioned recoil, tight mid-range grouping, +15% crit.' },
      price: 50000, currency: 'cash', damage: 38, fireRate: 10.2, magSize: 50, reloadTime: 1.08,
      range: 740, spread: 0.035, pellets: 1, pierce: 1, knockback: 72, projectileSpeed: 4300,
      bonusCrit: 0.15, infiniteAmmo: false, startAmmo: 250, ammoPackSize: 100, ammoPrice: 380, color: '#fde047'
    },
    {
      id: 'ak47', category: 'RIFLE',
      name: { ru: 'Автомат АК-47', en: 'AK-47 Assault' },
      desc: { ru: 'Легендарный 7.62×39 мм: бьёт через весь экран, сочный лязг затвора и +14% крита!', en: 'Iconic 7.62x39mm rifle: full-screen reach, crisp steel bolt clack, +14% crit!' },
      price: 60000, currency: 'cash', damage: 70, fireRate: 6.7, magSize: 32, reloadTime: 1.22,
      range: 1550, spread: 0.034, pellets: 1, pierce: 1, knockback: 190, projectileSpeed: 4400,
      bonusCrit: 0.14, infiniteAmmo: false, startAmmo: 192, ammoPackSize: 96, ammoPrice: 580, color: '#fde68a'
    },
    {
      id: 'm4laser', category: 'RIFLE',
      name: { ru: 'Карабин М4А1', en: 'M4A1 Tactical Carbine' },
      desc: { ru: 'Армейский карабин 5.56 мм: точный огонь на всю видимую дистанцию и +22% крита!', en: '5.56mm tactical carbine: rapid full-screen accuracy, crisp muzzle flash, +22% crit!' },
      price: 70000, currency: 'cash', damage: 60, fireRate: 8.8, magSize: 36, reloadTime: 1.14,
      range: 1600, spread: 0.020, pellets: 1, pierce: 1, knockback: 160, projectileSpeed: 4500,
      hasLaser: false, bonusCrit: 0.22, infiniteAmmo: false, startAmmo: 216, ammoPackSize: 108, ammoPrice: 650, color: '#fde047'
    },
    {
      id: 'chainsaw', category: 'MELEE',
      name: { ru: 'Бензопила «Жнец»', en: 'Ripper Chainsaw' },
      desc: { ru: 'Рёв двухтактного мотора: непрерывно шинкует и отталкивает до 4 зомби вплотную!', en: 'Roaring 2-stroke grinder shredding and staggering up to 4 zombies at point-blank!' },
      price: 70000, currency: 'cash', damage: 42, fireRate: 11.5, magSize: 90, reloadTime: 1.35,
      range: 112, spread: 0, pellets: 1, pierce: 4, knockback: 175, projectileSpeed: 0,
      isMelee: true, meleeStyle: 'chainsaw', infiniteAmmo: false, startAmmo: 270, ammoPackSize: 180, ammoPrice: 620, color: '#fbbf24'
    },
    {
      id: 'spas12', category: 'SHOTGUN',
      name: { ru: 'Дробовик СПАС-12', en: 'SPAS-12 Tactical' },
      desc: { ru: 'Скорострельный полуавтомат: меньший разовый урон, но бешеный темп стрельбы!', en: 'Rapid-fire semi-auto shotgun: lighter per-shot damage with blistering fire rate!' },
      price: 72000, currency: 'cash', damage: 30, fireRate: 3.20, magSize: 10, reloadTime: 1.22,
      range: 500, spread: 0.17, pellets: 6, pierce: 1, knockback: 260, projectileSpeed: 3900,
      infiniteAmmo: false, startAmmo: 80, ammoPackSize: 40, ammoPrice: 660, color: '#fb923c'
    },
    {
      id: 'crossbow', category: 'EXPLOSIVE',
      name: { ru: 'Арбалет «Охотник»', en: 'Explosive Crossbow' },
      desc: { ru: 'Тяжёлые болты с взрывным наконечником: пробивают и подрывают группу врагов (+22% крит)!', en: 'Explosive-tipped bolts detonating inside zombie packs (+22% crit)!' },
      price: 80000, currency: 'cash', damage: 240, fireRate: 2.0, magSize: 5, reloadTime: 1.28,
      range: 1500, spread: 0.015, pellets: 1, pierce: 2, splashRadius: 105, knockback: 265, projectileSpeed: 1850,
      isCrossbow: true, bonusCrit: 0.22, bossMult: 1.15, infiniteAmmo: false, startAmmo: 45, ammoPackSize: 25, ammoPrice: 760, color: '#fb923c'
    },
    {
      id: 'flamer', category: 'ELEMENTAL',
      name: { ru: 'Огнемёт «Инферно»', en: 'Hellfire Flamethrower' },
      desc: { ru: 'Ревущая струя жидкого напалма: игнорирует щиты и сжигает целые толпы!', en: 'Roaring pressurized napalm stream bypassing shields and torching entire hordes!' },
      price: 85000, currency: 'cash', damage: 38, fireRate: 12.5, magSize: 85, reloadTime: 1.55,
      range: 400, spread: 0.16, pellets: 1, pierce: 5, knockback: 45, projectileSpeed: 680,
      isFlame: true, burnDps: 52, infiniteAmmo: false, startAmmo: 255, ammoPackSize: 170, ammoPrice: 820, color: '#f97316'
    },
    {
      id: 'scar', category: 'RIFLE',
      name: { ru: 'Винтовка СКАР-Н', en: 'SCAR-H Battle Rifle' },
      desc: { ru: 'Тяжёлая штурмовая винтовка 7.62 мм: бьёт через весь экран, +22% крита и +25% по боссам!', en: 'Heavy 7.62 NATO battle rifle: full-screen stopping power, +22% crit and +25% Boss damage!' },
      price: 85000, currency: 'cash', damage: 98, fireRate: 6.8, magSize: 32, reloadTime: 1.20,
      range: 1650, spread: 0.022, pellets: 1, pierce: 1, knockback: 215, projectileSpeed: 4500,
      bonusCrit: 0.22, bossMult: 1.25, infiniteAmmo: false, startAmmo: 192, ammoPackSize: 96, ammoPrice: 850, color: '#fde047'
    },
    {
      id: 'cryo', category: 'ELEMENTAL',
      name: { ru: 'Крио-пушка «Ноль»', en: 'Sub-Zero Nitrogen Gun' },
      desc: { ru: 'Мощная струя жидкого азота: сковывает орду ледяной коркой и замедляет даже боссов!', en: 'Pressurized liquid-nitrogen jet encasing hordes in solid ice!' },
      price: 110000, currency: 'cash', damage: 60, fireRate: 8.0, magSize: 45, reloadTime: 1.35,
      range: 460, spread: 0.12, pellets: 1, pierce: 4, knockback: 75, projectileSpeed: 980,
      isCryo: true, infiniteAmmo: false, startAmmo: 180, ammoPackSize: 90, ammoPrice: 1050, color: '#38bdf8'
    },
    {
      id: 'sniper', category: 'SNIPER',
      name: { ru: 'Снайперка ЧейТак .408', en: 'CheyTac M200 .408' },
      desc: { ru: 'Сверхзвуковая пуля .408 пробивает 6 врагов сквозь любую каску и щит! +35% крит и +50% по боссам!', en: 'Supersonic .408 slug pierces 6 targets through armor & shields (+35% crit, +50% Boss)!' },
      price: 115000, currency: 'cash', damage: 370, fireRate: 1.35, magSize: 6, reloadTime: 1.50,
      range: 1850, spread: 0.004, pellets: 1, pierce: 6, knockback: 380, projectileSpeed: 5800,
      isSniper: true, bonusCrit: 0.35, bossMult: 1.50, infiniteAmmo: false, startAmmo: 42, ammoPackSize: 24, ammoPrice: 1150, color: '#fbbf24'
    },
    {
      id: 'grenadelauncher', category: 'EXPLOSIVE',
      name: { ru: 'Гранатомёт М-79', en: 'M79 Grenade Launcher' },
      desc: { ru: 'Фирменный глухой выстрел и навесной 40-мм снаряд — мощный взрыв разносит толпу в клочья!', en: 'Classic hollow THOOMP launching arcing 40mm shells (175px blast, +35% Boss)!' },
      price: 115000, currency: 'cash', damage: 390, fireRate: 1.60, magSize: 6, reloadTime: 1.60,
      range: 1150, spread: 0.04, pellets: 1, pierce: 1, splashRadius: 175, knockback: 380, projectileSpeed: 820,
      isGrenadeLauncher: true, bossMult: 1.35, infiniteAmmo: false, startAmmo: 36, ammoPackSize: 18, ammoPrice: 1200, color: '#f59e0b'
    },
    {
      id: 'm249', category: 'HEAVY',
      name: { ru: 'Пулемёт М-249', en: 'M249 Squad SAW' },
      desc: { ru: 'Ленточный пулемёт на 100 патронов: шквальный огонь на всю длину улицы и +25% по боссам!', en: '100-round belt-fed machine gun delivering full-screen suppression (+25% Boss)!' },
      price: 130000, currency: 'cash', damage: 80, fireRate: 10.6, magSize: 100, reloadTime: 1.95,
      range: 1550, spread: 0.056, pellets: 1, pierce: 1, knockback: 165, projectileSpeed: 4400,
      bossMult: 1.25, infiniteAmmo: false, startAmmo: 300, ammoPackSize: 200, ammoPrice: 1350, color: '#fde047'
    },
    {
      id: 'minigun', category: 'HEAVY',
      name: { ru: 'Миниган М-134 «Вулкан»', en: 'M134 Rotary Minigun' },
      desc: { ru: 'Шестиствольный ураган на 15 выстрелов в секунду через весь экран и водопад гильз!', en: '15 rounds/sec six-barrel rotary storm—total full-screen ballistic supremacy!' },
      price: 150000, currency: 'cash', damage: 70, fireRate: 15.0, magSize: 140, reloadTime: 1.90,
      range: 1500, spread: 0.075, pellets: 1, pierce: 1, knockback: 115, projectileSpeed: 4300,
      bossMult: 1.30, infiniteAmmo: false, startAmmo: 420, ammoPackSize: 280, ammoPrice: 1650, color: '#facc15'
    },
    {
      id: 'rpg', category: 'EXPLOSIVE',
      name: { ru: 'Базука РПГ-9', en: 'RPG-9 Warhead' },
      desc: { ru: 'Колоссальный осколочно-фугасный взрыв и +60% урона по боссам. Стирает любого гиганта!', en: 'Colossal 210px warhead blast and +60% Boss damage!' },
      price: 150000, currency: 'cash', damage: 780, fireRate: 1.0, magSize: 4, reloadTime: 1.85,
      range: 1550, spread: 0.015, pellets: 1, pierce: 1, splashRadius: 210, knockback: 450, projectileSpeed: 940,
      isRocket: true, bossMult: 1.60, infiniteAmmo: false, startAmmo: 24, ammoPackSize: 12, ammoPrice: 1800, color: '#f97316'
    },
    {
      id: 'lightsaber', category: 'MELEE',
      name: { ru: 'Световой Клинок', en: 'Plasma Saber' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: энергетический меч без патронов разрубает до 5 врагов сквозь щиты и броню!', en: 'Special Z-0 prototype: zero-ammo energy blade slicing through shields and cleaving 5 foes!' },
      price: 55, currency: 'gems', damage: 210, fireRate: 2.7, magSize: 99, reloadTime: 0.4,
      range: 134, spread: 0, pellets: 1, pierce: 5, knockback: 270, projectileSpeed: 0,
      isMelee: true, meleeStyle: 'lightsaber', bonusCrit: 0.25, infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#38bdf8'
    },
    {
      id: 'tesla', category: 'ENERGY',
      name: { ru: 'Тесла-пушка «Гром»', en: 'Tesla Arc Cannon' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: цепная молния бьёт по 4 мутантам сквозь щиты и парализует толпу током!', en: 'Special Z-0 prototype: chain lightning arcing across 4 mutants through shields and shocking them!' },
      price: 350, currency: 'gems', damage: 150, fireRate: 3.8, magSize: 22, reloadTime: 1.40,
      range: 600, spread: 0, pellets: 1, pierce: 4, knockback: 155, projectileSpeed: 0,
      isTesla: true, shockSlow: 0.40, infiniteAmmo: false, startAmmo: 110, ammoPackSize: 66, ammoPrice: 1100, color: '#67e8f9'
    },
    {
      id: 'plasma', category: 'ENERGY',
      name: { ru: 'Плазменная пушка Ω', en: 'Omega Plasma Cannon' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: термоядерный луч испепеляет до 8 целей через весь экран (+30% по боссам)!', en: 'Special Z-0 prototype: thermonuclear plasma beam vaporizing up to 8 targets (+30% Boss)!' },
      price: 450, currency: 'gems', damage: 380, fireRate: 2.4, magSize: 14, reloadTime: 1.60,
      range: 1600, spread: 0.02, pellets: 1, pierce: 8, splashRadius: 155, knockback: 315, projectileSpeed: 1100,
      isPlasma: true, bossMult: 1.30, infiniteAmmo: false, startAmmo: 70, ammoPackSize: 42, ammoPrice: 1450, color: '#e879f9'
    },
    {
      id: 'railgun', category: 'ENERGY',
      name: { ru: 'Рельсотрон «Титан»', en: 'Titan Railgun' },
      desc: { ru: 'Спецразработка Z-0 за кристаллы: гиперзвуковой электромагнитный разряд прошивает 10 врагов (+70% по боссам)!', en: 'Special Z-0 prototype: electromagnetic hyper-beam piercing 10 foes (+70% Boss)!' },
      price: 600, currency: 'gems', damage: 880, fireRate: 1.25, magSize: 5, reloadTime: 1.70,
      range: 1850, spread: 0, pellets: 1, pierce: 10, knockback: 460, projectileSpeed: 3200,
      isRailgun: true, hasLaser: true, bonusCrit: 0.45, bossMult: 1.70, infiniteAmmo: false, startAmmo: 30, ammoPackSize: 15, ammoPrice: 1750, color: '#38bdf8'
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
    const rawLv = overrideLv !== undefined ? overrideLv : (ownedMap ? ownedMap[base.id] : 1);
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
    let evoPierceChance = 0;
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
      evoLabelRu = '20% шанс пробить врагов навылет!';
      evoLabelEn = '20% chance for piercing through-shots!';
      if (isEvo) evoPierceChance = 0.20;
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
      evoPierceChance: evoPierceChance,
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
      hp: 1900, armor: 520, speed: 108, damage: 28, attackRange: 174, attackCd: 1.22,
      width: 256, height: 424, reward: 2200, gems: 3, ability: 'juggernaut_seismic'
    },
    butcher: {
      id: 'butcher', sprite: 'boss_butcher', nameKey: 'bossButcher',
      hp: 2850, speed: 112, damage: 34, attackRange: 178, attackCd: 1.22,
      width: 262, height: 432, reward: 2800, gems: 4, ability: 'butcher_hook'
    },
    fire_chief: {
      id: 'fire_chief', sprite: 'boss_butcher', nameKey: 'bossFireChief',
      hp: 3800, armor: 820, speed: 116, damage: 36, attackRange: 180, attackCd: 1.18,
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
      hp: 13200, armor: 2500, speed: 126, damage: 58, attackRange: 215, attackCd: 1.10,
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
      name: { ru: 'ОЧКАРИК-ЛАБОРАНТ', en: 'ENRAGED LAB SCIENTIST' },
      role: { ru: 'Сотрудник комплекса «Геном-Z». После первого ранения впадает в Ярость и несётся вперёд с удвоенной скоростью!', en: 'Bio-Lab researcher: enrages on first wound and sprints at nearly double speed!' }
    },
    raider: {
      img: './assets/threats/threat_raider.png', kind: 'zombie',
      name: { ru: 'МУТАНТ-ЖНЕЦ С ВИЛАМИ', en: 'PITCHFORK RAIDER' },
      role: { ru: 'Одичавший смотритель кладбища: охраняет био-коконы и совершает резкие горизонтальные выпады вилами.', en: 'Cemetery groundskeeper guarding bio-cocoons with sudden forward pitchfork lunges.' }
    },
    firefighter: {
      img: './assets/threats/threat_firefighter.png', kind: 'zombie',
      name: { ru: 'ПОЖАРНЫЙ В БРОНЕБОЁВКЕ', en: 'FIREFIGHTER MUTANT' },
      role: { ru: 'Боец расчёта с моста Часа Нуль: каска держит урон, костюм не горит в пламени, рубит пожарным топором!', en: 'Armored bridge responder: fireproof turnout coat and heavy axe strikes.' }
    },
    hound_z: {
      img: './assets/threats/threat_hound_z.webp', kind: 'zombie',
      name: { ru: 'ГОНЧАЯ ЧУМЫ', en: 'PLAGUE HOUND' },
      role: { ru: 'Обгоняет орду и прыгает к ногам. Укус вызывает кровотечение на 1,5 секунды.', en: 'Outruns the horde and lunges at your legs. Its bite causes bleeding for 1.5 seconds.' }
    },
    screamer: {
      img: './assets/threats/threat_screamer.png', kind: 'zombie',
      name: { ru: 'СИРЕНА-КРИКУНЬЯ', en: 'SONIC SCREAMER' },
      role: { ru: 'Пациентка изолятора в смирительной рубашке: звуковой волной ускоряет всех зомби рядом на +45% — убивай первой!', en: 'Asylum patient whose sonic shriek accelerates nearby zombies by +45% — take her down first!' }
    },
    hazmat: {
      img: './assets/threats/threat_hazmat.png', kind: 'zombie',
      name: { ru: 'ХИМЗАЩИТНИК «Z»', en: 'HAZMAT BIO-TROOPER' },
      role: { ru: 'Ликвидатор в жёлтом скафандре: неуязвим к огню, а при гибели разливает на полу едкую лужу кислоты!', en: 'Sealed hazmat unit immune to fire; ruptures into a corrosive acid puddle upon death!' }
    },
    bucket: {
      img: './assets/threats/threat_bucket.png', kind: 'zombie',
      name: { ru: 'ЗОМБИ В КАСКЕ', en: 'HARD HAT' },
      role: { ru: 'Каска принимает первые попадания. Когда она слетит, пули нанесут полный урон.', en: 'The helmet absorbs the first hits. Knock it off to deal full damage.' }
    },
    exploder: {
      img: './assets/threats/threat_exploder.png', kind: 'zombie',
      name: { ru: 'ПОДРЫВНИК С ДИНАМИТОМ', en: 'TNT EXPLODER' },
      role: { ru: 'Обвязан шашками взрывчатки: бежит напролом и детонирует у генератора или героя — взрывай на дистанции!', en: 'Strapped with TNT charges — shoot him at range before he detonates at point-blank!' }
    },
    leaper: {
      img: './assets/threats/threat_leaper.png', kind: 'zombie',
      name: { ru: 'ТУННЕЛЬНЫЙ ПРЫГУН', en: 'TUNNEL LEAPER' },
      role: { ru: 'Приседает и прыгает за спину. После отрыва от земли уже не меняет цель.', en: 'Crouches and jumps behind you. Once airborne, it cannot change its target.' }
    },
    spitter: {
      img: './assets/art_ref/ink/spitter.webp', kind: 'zombie',
      name: { ru: 'КИСЛОТНЫЙ ПЛЕВАЛЬЩИК', en: 'ACID SPITTER' },
      role: { ru: 'Плюёт поверх толпы. Когда баллон засветится, отойди. Кислота ранит и замедлит зомби в луже.', en: 'Spits over the horde. Step away when the tank glows. The acid hurts and slows zombies in the puddle.' }
    },
    riot: {
      img: './assets/threats/threat_riot.png', kind: 'zombie',
      name: { ru: 'СПЕЦНАЗ СО ЩИТОМ', en: 'RIOT SHIELD TROOPER' },
      role: { ru: 'Прикрывает толпу пуленепробиваемым щитом! Сделай шаг назад при его замахе для Контр-Удара или выбей щит!', en: 'Blocks bullets with a ballistic shield — bait his swing to expose him or shatter the shield!' }
    },
    tank: {
      img: './assets/threats/threat_tank.png', kind: 'zombie',
      name: { ru: 'ГРОМИЛА-ТАНК', en: 'MUTANT TANK BRUTE' },
      role: { ru: 'Чудовищная гора мышц: медленно продавливает линию огня и наносит сокрушительные удары кулаками!', en: 'Towering muscle-bound colossus soaking heavy gunfire and smashing the frontline!' }
    },
    // --- 3 BESPOKE ELITE MINI-BOSSES ---
    plague_doc: {
      img: './assets/threats/threat_plague_doc.png', kind: 'elite',
      name: { ru: 'ЭЛИТА: ЧУМНОЙ ХИРУРГ', en: 'ELITE: PLAGUE SURGEON' },
      role: { ru: 'Опасный мини-босс в клювовидной маске: кидает веером 3 колбы кислоты и укрывает орду зелёным био-щитом!', en: 'Elite Mini-Boss: lobs a 3-flask acid fan and grants nearby zombies mutagen bio-armor!' }
    },
    executioner: {
      img: './assets/threats/threat_executioner.png', kind: 'elite',
      name: { ru: 'ЭЛИТА: ПАЛАЧ С БЕНЗОПИЛОЙ', en: 'ELITE: CHAINSAW EXECUTIONER' },
      role: { ru: 'Мини-босс хладокомбината: раскручивает искрящую бензопилу и несётся в стремительный таран — увернись для контр-удара!', en: 'Elite Mini-Boss: revs his sparking chainsaw into a high-speed rush — dodge to expose him!' }
    },
    commando_z: {
      img: './assets/threats/threat_commando_z.png', kind: 'elite',
      name: { ru: 'ЭЛИТА: ШТУРМОВИК Z-СПЕЦНАЗА', en: 'ELITE: Z-SPEC-OPS COMMANDO' },
      role: { ru: 'Бронированный мини-босс: наводит красный лазерный прицел на землю и накрывает точку зажигательной миной!', en: 'Armored Elite: locks a red laser sight onto your position before firing an incendiary mortar!' }
    },
    // --- 9 SECTOR BOSSES ---
    juggernaut: {
      img: './assets/threats/threat_juggernaut.png', kind: 'boss',
      name: { ru: 'БОСС: КОМАНДИР ОМОН Z', en: 'BOSS: RIOT JUGGERNAUT' },
      role: { ru: 'Закованный в сапёрную броню гигант с бетонным молотом: разбегается в таран и сотрясает землю ударом!', en: 'EOD-armored juggernaut wielding a rebar concrete hammer with devastating charge slams!' }
    },
    butcher: {
      img: './assets/threats/threat_butcher.png', kind: 'boss',
      name: { ru: 'БОСС: МЯСНИК СКОТОБОЙНИ', en: 'BOSS: SLAUGHTERHOUSE BUTCHER' },
      role: { ru: 'Хозяин ледяного цеха в клёпаной железной маске: рубит гигантским тесаком с разбега!', en: 'Iron-masked terror of the cold meat-locker charging with a massive cleaver!' }
    },
    fire_chief: {
      img: './assets/threats/threat_fire_chief.png', kind: 'boss',
      name: { ru: 'БОСС: ОГНЕННЫЙ БРИГАДИР', en: 'BOSS: INFERNO FIRE CHIEF' },
      role: { ru: 'Командир пожарной части в тяжёлой броне: полностью неуязвим к огню и проламывает строй топором!', en: 'Heavily armored fire-immune chief smashing through defenses with a blazing axe!' }
    },
    matriarch: {
      img: './assets/threats/threat_matriarch.png', kind: 'boss',
      name: { ru: 'БОСС: КИСЛОТНАЯ МАТРИАРХ', en: 'BOSS: TOXIC MATRIARCH' },
      role: { ru: 'Королева био-улья на границе Промзоны: заливает арену залпами из 4 кислотных снарядов!', en: 'Queen of the subterranean hive unleashing 4-round corrosive acid barrages!' }
    },
    warden: {
      img: './assets/threats/threat_warden.png', kind: 'boss',
      name: { ru: 'БОСС: КАРАТЕЛЬ СПЕЦНАЗА', en: 'BOSS: IRON WARDEN' },
      role: { ru: 'Командир охраны депо с титановым щитом и электро-дубинкой: разбей его щит и остерегайся подкрепления!', en: 'Shielded security commander wielding a shock-baton — shatter his shield to break his guard!' }
    },
    general_z: {
      img: './assets/threats/threat_general_z.png', kind: 'boss',
      name: { ru: 'БОСС: ГЕНЕРАЛ Z', en: 'BOSS: GENERAL Z' },
      role: { ru: 'Тактический вожак мутантов с энерго-клинком: чередует стремительные штурмовые рывки и залпы!', en: 'Mutant warlord wielding a crimson energy blade, alternating blitz charges and barrages!' }
    },
    alpha_butcher: {
      img: './assets/threats/threat_alpha_butcher.png', kind: 'boss',
      name: { ru: 'БОСС: МЯСНИК-АЛЬФА', en: 'BOSS: ALPHA BUTCHER' },
      role: { ru: 'Мутировавший страж ворот Военного порта: бешеная скорость рывка и чудовищный урон тесака!', en: 'Hyper-mutated gatekeeper of the Naval Port with relentless cleaver charges!' }
    },
    colossus: {
      img: './assets/threats/threat_colossus.png', kind: 'boss',
      name: { ru: 'БОСС: КЛОН БЕГЕМОТА Z-0', en: 'BOSS: BEHEMOTH Z-0 CLONE' },
      role: { ru: 'Первый боевой образец серии Z-0 из внешнего шлюза реактора: проверь бронебойную мощь своего арсенала!', en: 'Outer-reactor Z-0 prototype armored titan — test your armor-piercing arsenal!' }
    },
    overlord: {
      img: './assets/threats/threat_overlord.png', kind: 'boss',
      name: { ru: 'ФИНАЛ: ПАЦИЕНТ НОЛЬ «БЕГЕМОТ Z-0»', en: 'FINALE: PATIENT ZERO BEHEMOTH Z-0' },
      role: { ru: 'Тот самый титан, сокрушивший тебя на мосту в Час Нуль! Призывает свиту, таранит и заливает залпами — уничтожь ядро!', en: 'The supreme monster from Hour Zero! Unstoppable charges, acid barrages, and horde summons!' }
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
        ru: 'После обрушения моста Алекс выбрался на причал. Из воды он выловил бумажный кораблик. На борту надпись «Если вы живы, зажгите два огня».\nПробейся к сигнальным фонарям.',
        en: 'Alex washed ashore after the bridge collapsed. A paper boat carries a message. “If you are alive, light two lamps.”\nFight your way to the beacon.' },
      { biome: 'suburbs', type: 'reach', meters: 38, comic: 'day1_street', threat: 'walker', debut: false, spawnMiniBoss: false, allowCrates: false, allowSurge: false, pool: ['walker'],
        title: { ru: 'ПРОРЫВ К РАЦИИ ПАТРУЛЯ', en: 'PUSH TO THE POLICE RELAY' },
        ru: 'ЭТАП 2: впереди у горящей патрульной машины работает полицейский ретранслятор! Пробейся 38 метров сквозь толпу заражённых, чтобы выйти на связь!\nЗАДАНИЕ: ПРОРВАТЬСЯ НА 38 МЕТРОВ.',
        en: 'STAGE 2: Push 38 meters past the infected to the burning police cruiser\'s radio relay!\nMISSION: REACH EXTRACTION (38M).' }
    ],
    2: [
      { biome: 'industrial', type: 'bio_retrieval', target: 2, comic: 'lab', threat: 'scientist', debut: true, spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'scientist'],
        title: { ru: 'СИГНАЛ ИЗ «ГЕНОМА-Z»', en: 'SIGNAL FROM BIO-LAB Z' },
        ru: 'На частоте лаборатории зациклена запись. Два образца антидота ещё целы. Вынеси их по одному, пока работает охлаждение.\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 2 БИО-КЕЙСА.',
        en: 'A looped distress call from the lab says two samples are still cold. Bring them back one at a time before the coolers fail.\nMISSION: RELAY 2 BIO-CASES.' },
      { biome: 'downtown', type: 'purge_nests', target: 3, comic: 'crypt', threat: 'raider', debut: true, trialWeapon: 'doublebarrel', spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'runner', 'raider'],
        title: { ru: 'СПОРОВЫЕ ОЧАГИ НА ПОГОСТЕ', en: 'SPORE NESTS IN THE CEMETERY' },
        ru: 'Анализ воды привёл Алекса на старое кладбище. В корнях у водозабора зреют три кокона. Разнеси их из обреза.\nЗАДАНИЕ: УНИЧТОЖИТЬ 3 БИО-КОКОНА.',
        en: 'Spore cocoons in the old cemetery are poisoning the district. Take the trial Sawed-Off Shotgun and destroy all 3 bio-nests!\nMISSION: DESTROY 3 BIO-NESTS.' }
    ],
    3: [
      { biome: 'overpass', type: 'convoy', meters: 45, comic: 'convoy', threat: 'firefighter', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'firefighter'],
        title: { ru: 'ПРОРЫВ БРОНЕФУРГОНА ПО ЭСТАКАДЕ', en: 'ARMORED VAN OVERPASS RUN' },
        ru: 'Мы нашли штурмовой фургон! Расчищай эстакаду перед тараном 45 метров, чтобы доставить взрывчатку к воротам тюрьмы.\nЗАДАНИЕ: ПРОВЕСТИ БРОНЕФУРГОН (45 М).',
        en: 'Escort the armored ram-van 45 meters across the quarantine overpass to haul breaching charges to the prison!\nMISSION: ESCORT CONVOY VAN (45M).' },
      { biome: 'subway', type: 'subway_train', target: 45, comic: 'train', threat: 'hound_z', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'hound_z'],
        title: { ru: 'ОБХОДНОЙ ПУТЬ ПО РЕЛЬСАМ', en: 'SUBWAY FLATBED BYPASS' },
        ru: 'Ворота тюрьмы заблокированы снаружи — мчимся в обход на крышах вагонов метро! Сбрасывай запрыгивающих с краёв Гончих чумы!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (45 СЕК).',
        en: 'Bypass the outer prison wall atop speeding metro cars! Repel Plague Hounds leaping onto the roofs for 45s!\nMISSION: HOLD MOVING TRAIN (45S).' },
      { biome: 'highway', type: 'boss', bossId: 'juggernaut', killQuota: 42, comic: 'prison', threat: 'juggernaut', debut: true, pool: ['walker', 'runner', 'firefighter', 'raider'],
        title: { ru: 'ШТУРМ ТЮРЕМНОГО БЛОКА', en: 'PRISON CELLBLOCK BREACH' },
        ru: 'Архив с кодами охраняет командир ОМОН Z. Продержись до его появления. Чем быстрее падают заражённые, тем раньше он выйдет с молотом.\nЗАДАНИЕ: ПОБЕДИ КОМАНДИРА ОМОН Z.',
        en: 'The Riot Juggernaut guards the prison archive. Hold out until he appears. Clearing the crowd faster draws him out sooner.\nMISSION: DEFEAT THE RIOT JUGGERNAUT.' }
    ],
    4: [
      { biome: 'downtown', type: 'blackout_hold', target: 45, comic: 'hospital', threat: 'screamer', debut: true, trialWeapon: 'ak47', spawnMiniBoss: false, pool: ['walker', 'runner', 'screamer'],
        title: { ru: 'ЗАТМЕНИЕ У КАРАНТИННОГО КРЫЛА', en: 'QUARANTINE BLACKOUT' },
        ru: 'Тюремный код сработал, но в карантинном крыле погас свет. Отбивайся от орды при свете фонаря на АК-47.\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ 45 СЕК.',
        en: 'The prison code worked, but the quarantine wing went dark. Use the flashlight on your AK-47 to hold the line.\nMISSION: SURVIVE BLACKOUT 45S.' },
      { biome: 'industrial', type: 'hunt_elites', target: 2, comic: 'plague_doc', threat: 'plague_doc', debut: true, elite: 'plague_doc', pool: ['walker', 'scientist', 'firefighter'],
        title: { ru: 'ЛИКВИДАЦИЯ ЧУМНЫХ ХИРУРГОВ', en: 'HUNT THE PLAGUE SURGEONS' },
        ru: 'Лабораторию удерживают элитные Чумные Хирурги, лечащие стаю мутагеном! Уничтожь обоих вожаков, чтобы снять блокировку дверей!\nЗАДАНИЕ: ОХОТА НА ЭЛИТУ (2 ЦЕЛИ).',
        en: 'Two Plague Surgeons have sealed the lab and are healing the horde. Take them down to release the door locks.\nMISSION: HUNT 2 ELITE TARGETS.' },
      { biome: 'suburbs', type: 'defend', target: 35, comic: 'day1_street', threat: 'hazmat', debut: true, spawnMiniBoss: false, allowSurge: false, pool: ['walker', 'runner', 'hazmat', 'hound_z'],
        title: { ru: 'ПОСЛЕДНЯЯ ЧАСТОТА', en: 'LAST FREQUENCY' },
        ru: 'На КПП-04 передатчик считывает диск лаборатории. Если орда разнесёт генератор, координаты хранилища пропадут.\nЗАДАНИЕ: ЗАЩИЩАЙ ГЕНЕРАТОР ПЕРЕДАТЧИКА 35 СЕК.',
        en: 'The transmitter at Gate 04 is reading the lab drive. Keep the generator running or the vault coordinates will be lost.\nMISSION: DEFEND THE TRANSMITTER GENERATOR FOR 35 SEC.' }
    ],
    5: [
      { biome: 'suburbs', type: 'bio_retrieval', target: 3, comic: 'bio', threat: 'bucket', debut: true, elite: 'plague_doc', pool: ['walker', 'runner', 'bucket', 'firefighter'],
        title: { ru: 'КРИО-РЕАГЕНТЫ ДЛЯ ХЛАДОКОМБИНАТА', en: 'CRYO-SERUM RELAY' },
        ru: 'Координаты с КПП ведут в бункер под скотобойней. Для запуска системы охлаждения нужны три крио-кейса.\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 3 БИО-КЕЙСА.',
        en: 'The coordinates lead to a bunker under the slaughterhouse. Bring back three cryo cases to restart the cooling system.\nMISSION: RELAY 3 BIO-CASES.' },
      { biome: 'slaughter', type: 'defend', target: 45, comic: 'butcher', threat: 'exploder', debut: true, spawnMiniBoss: false, pool: ['walker', 'runner', 'bucket', 'exploder'],
        title: { ru: 'ГЕНЕРАТОР РАЗМОРОЗКИ ШЛЮЗА', en: 'THAWING THE MEAT-LOCKER GATE' },
        ru: 'Чтобы открыть промёрзшие ворота, нужно прогреть замки. Не подпускай подрывников к генератору.\nЗАДАНИЕ: ОБОРОНЯТЬ ГЕНЕРАТОР 45 СЕК.',
        en: 'Inside the freezing slaughterhouse! Defend the blast-door generator from TNT Exploders for 45 seconds!\nMISSION: DEFEND GENERATOR 45S.' },
      { biome: 'slaughter', type: 'boss', bossId: 'butcher', killQuota: 52, comic: 'butcher', threat: 'butcher', debut: true, pool: ['walker', 'runner', 'bucket', 'exploder'],
        title: { ru: 'ХОЗЯИН ЛЕДЯНОЙ СКОТОБОЙНИ', en: 'TERROR OF THE SLAUGHTERHOUSE' },
        ru: 'За промёрзшими воротами Мясник в железной маске сторожит вход на оружейный склад.\nЗАДАНИЕ: ПОБЕДИ МЯСНИКА.',
        en: 'The iron-masked Butcher guards the armory behind the frozen gates.\nMISSION: DEFEAT THE BUTCHER.' }
    ],
    6: [
      { biome: 'docks', type: 'hunt_elites', target: 2, comic: 'executioner', threat: 'executioner', debut: true, elite: 'executioner', trialWeapon: 'm4laser', pool: ['walker', 'runner', 'firefighter', 'hound_z'],
        title: { ru: 'ЗАСАДА НА РЕЧНОМ ПРИЧАЛЕ', en: 'RIVER PIER CHAINSAW AMBUSH' },
        ru: 'В бункере нашёлся карабин М4А1. Испытай его на двух Палачах с бензопилами, которые отрезали путь к барже.\nЗАДАНИЕ: ОХОТА НА ЭЛИТУ (2 ЦЕЛИ).',
        en: 'Try the M4A1 from the bunker on the two Chainsaw Executioners blocking the supply barge.\nMISSION: HUNT 2 ELITE TARGETS.' },
      { biome: 'subway', type: 'subway_train', target: 48, comic: 'train', threat: 'leaper', debut: true, elite: 'executioner', pool: ['walker', 'runner', 'leaper', 'hound_z'],
        title: { ru: 'БРОНЕПОЕЗД К ЮЖНОЙ ЗАСТАВЕ', en: 'METRO EXPRESS SOUTH' },
        ru: 'Перебрасываем боеприпасы на юг Старого города по длинному составу метро! Сбрасывай запрыгивающих за кадром Прыгунов и Гончих!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (48 СЕК).',
        en: 'Ride the 6-car metro express toward the southern cordon while fending off purple Tunnel Leapers!\nMISSION: HOLD MOVING TRAIN (48S).' }
    ],
    7: [
      { biome: 'overpass', type: 'reach', meters: 58, comic: 'commando', threat: 'spitter', debut: true, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'firefighter', 'bucket'],
        title: { ru: 'ОГНЕННЫЙ КОРИДОР К ХРАНИЛИЩУ', en: 'BLAZING OVERPASS BREAKTHROUGH' },
        ru: 'Над горящей эстакадой засели Кислотные Плевальщики! Прорвись 58 метров сквозь кислотный обстрел к хранилищу сыворотки!\nЗАДАНИЕ: ПРОРВАТЬСЯ НА 58 МЕТРОВ.',
        en: 'Acid Spitters rain bile across the burning overpass! Push 58 meters to reach the serum vault!\nMISSION: REACH EXTRACTION (58M).' },
      { biome: 'industrial', type: 'boss', bossId: 'fire_chief', killQuota: 58, comic: 'fire_chief', threat: 'fire_chief', debut: true, pool: ['walker', 'runner', 'firefighter', 'spitter', 'hazmat'],
        title: { ru: 'БИТВА ЗА СЫВОРОТКУ «ГЕНОМ-Z»', en: 'DEFENSE OF THE SERUM VAULT' },
        ru: 'Огненный Бригадир проломил стену лаборатории. Если загорится хранилище, мы потеряем антидот.\nЗАДАНИЕ: ОСТАНОВИ ОГНЕННОГО БРИГАДИРА.',
        en: 'The Fire Chief broke through the lab wall. If the vault burns, we lose the antidote.\nMISSION: STOP THE FIRE CHIEF.' }
    ],
    8: [
      { biome: 'downtown', type: 'hunt_elites', target: 2, comic: 'commando', threat: 'commando_z', debut: true, elite: 'commando_z', trialWeapon: 'grenadelauncher', pool: ['walker', 'runner', 'hound_z', 'spitter'],
        title: { ru: 'ЗАСЛОН СПЕЦНАЗА Z У ПРОМЗОНЫ', en: 'SPEC-OPS Z CORDON' },
        ru: 'Перед воротами Промзоны высадились заражённые Штурмовики Z-Спецназа с лазерными миномётами! Испытай М-79 и убери обоих!\nЗАДАНИЕ: ОХОТА НА ЭЛИТУ (2 ЦЕЛИ).',
        en: 'Infected Z-Spec-Ops Commandos with laser-guided mortars guard the Sector II gate! Test the M79 and eliminate 2 Elites!\nMISSION: HUNT 2 ELITE TARGETS.' },
      { biome: 'industrial', type: 'purge_nests', target: 4, comic: 'plague_doc', threat: 'plague_doc', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'screamer', 'spitter', 'hazmat'],
        title: { ru: 'ВСКРЫТИЕ ПОДЗЕМНОГО УЛЬЯ', en: 'BREACHING THE OUTER HIVE' },
        ru: 'Подземный вестибюль перед заводом зарос 4 пульсирующими коконами под охраной Чумного Хирурга. Сожги коконы, чтобы выманить Матриарха!\nЗАДАНИЕ: УНИЧТОЖИТЬ 4 БИО-КОКОНА.',
        en: 'Destroy 4 pulsing spore cocoons guarded by a Plague Surgeon to flush out the Toxic Matriarch!\nMISSION: DESTROY 4 BIO-NESTS.' }
    ],
    9: [
      { biome: 'subway', type: 'blitz', target: 62, comic: 'train', threat: 'leaper', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'leaper', 'spitter', 'hound_z'],
        title: { ru: 'РОЙ ИЗ ГЛУБИНЫ ТУННЕЛЯ', en: 'SWARM FROM THE HIVE SHAFT' },
        ru: 'Коконы сожжены — разъярённый рой Прыгунов и Гончих хлынул из туннеля метро! Отрази лавинный штурм перед логовом королевы!\nЗАДАНИЕ: ШТУРМ ОРДЫ (62 МУТАНТА).',
        en: 'Burning the nests triggered a massive tunnel swarm! Crush 62 mutants pouring out of the hive shaft!\nMISSION: HORDE BLITZ (62 KILLS).' },
      { biome: 'factory', type: 'boss', bossId: 'matriarch', killQuota: 64, comic: 'hive', threat: 'matriarch', debut: true, pool: ['walker', 'runner', 'spitter', 'hazmat', 'exploder'],
        title: { ru: 'ЛОГОВО КИСЛОТНОЙ МАТРИАРХ', en: 'LAIR OF THE TOXIC MATRIARCH' },
        ru: 'У ворот литейного цеха под ногами шипит кислота. Кислотная Матриарх отрезала путь в промзону.\nЗАДАНИЕ: ПОБЕДИ ХОЗЯЙКУ ЦЕХА.',
        en: 'Acid hisses underfoot at the foundry gates. The Toxic Matriarch blocks the way into the industrial district.\nMISSION: DEFEAT THE TOXIC MATRIARCH.' }
    ],
    10: [
      { biome: 'factory', type: 'bio_retrieval', target: 3, comic: 'foundry', threat: 'hazmat', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hazmat', 'firefighter', 'exploder'],
        title: { ru: 'ЧЕРТЕЖИ ЯДРА Z-0 В ЛИТЕЙНОЙ', en: 'FOUNDRY Z-0 SCHEMATICS' },
        ru: 'РАЙОН II ОТКРЫТ! В огненном литейном цеху спрятаны 3 термо-кейса с чертежами нагрудного био-ядра Бегемота Z-0!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 3 БИО-КЕЙСА.',
        en: 'SECTOR II UNLOCKED! Extract 3 thermal cases holding schematics of Behemoth Z-0\'s chest core from the molten foundry!\nMISSION: RELAY 3 BIO-CASES.' },
      { biome: 'highway', type: 'reach', meters: 62, comic: 'warden', threat: 'riot', debut: true, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'bucket', 'spitter'],
        title: { ru: 'ФАЛАНГА ЩИТОНОСЦЕВ ДЕПО', en: 'SHIELD PHALANX BLOCKADE' },
        ru: 'Коридор охранного блока перекрыл заражённый Спецназ с пуленепробиваемыми щитами! Пробей их строй на 62 метра!\nЗАДАНИЕ: ПРОРВАТЬСЯ НА 62 МЕТРА.',
        en: 'Armored Riot Shield troopers form a wall across the depot corridor — punch through 62 meters!\nMISSION: REACH EXTRACTION (62M).' }
    ],
    11: [
      { biome: 'industrial', type: 'blackout_hold', target: 50, comic: 'hospital', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'flamer', pool: ['walker', 'runner', 'screamer', 'leaper', 'riot'],
        title: { ru: 'ОБЕСТОЧЕННЫЙ ЭНЕРГОУЗЕЛ', en: 'DARK POWER SUBSTATION' },
        ru: 'Пока запускается резервная линия, в техблоке темно. Струя «Инферно» достанет заражённых даже за щитами.\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ 50 СЕК.',
        en: 'The backup circuit needs time to restart. Use the Inferno to burn through riot shields in the dark.\nMISSION: SURVIVE BLACKOUT 50S.' },
      { biome: 'factory', type: 'defend', target: 50, comic: 'lab', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'riot', 'spitter'],
        title: { ru: 'ЗАПУСК ТУРБИНЫ ПРОМЗОНЫ', en: 'FOUNDRY TURBINE RESTART' },
        ru: 'Питание подано — защити главный генератор литейного цеха 50 секунд, чтобы открыть бронированные ворота депо Карателя!\nЗАДАНИЕ: ОБОРОНЯТЬ ГЕНЕРАТОР 50 СЕК.',
        en: 'Power is flowing — protect the main foundry generator for 50s to unlock the Iron Warden\'s depot gates!\nMISSION: DEFEND GENERATOR 50S.' }
    ],
    12: [
      { biome: 'overpass', type: 'convoy', meters: 56, comic: 'convoy', threat: 'riot', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'hound_z', 'firefighter'],
        title: { ru: 'ТАРАН УКРЕПЛЁННОГО ПЕРЕЕЗДА', en: 'RAMMING THE DEPOT CHECKPOINT' },
        ru: 'Ведём тяжёлый бронефургон по заводской эстакаде прямо на баррикады Карателя! Расчищай щитоносцев перед отвалом 56 м!\nЗАДАНИЕ: ПРОВЕСТИ БРОНЕФУРГОН (56 М).',
        en: 'Escort the armored ram-van 56m across the industrial overpass to smash the outer depot barricade!\nMISSION: ESCORT CONVOY VAN (56M).' },
      { biome: 'highway', type: 'boss', bossId: 'warden', killQuota: 70, comic: 'warden', threat: 'warden', debut: true, pool: ['walker', 'runner', 'riot', 'spitter', 'leaper'],
        title: { ru: 'БАСТИОН КАРАТЕЛЯ СПЕЦНАЗА', en: 'BASTION OF THE IRON WARDEN' },
        ru: 'Ключи от тягача у Карателя. Сначала расколи его титановый щит.\nЗАДАНИЕ: ПОБЕДИ КАРАТЕЛЯ СПЕЦНАЗА.',
        en: 'The Iron Warden has the truck keys. Break his titanium shield first.\nMISSION: DEFEAT THE IRON WARDEN.' }
    ],
    13: [
      { biome: 'subway', type: 'subway_train', target: 52, comic: 'train', threat: 'hound_z', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hound_z', 'leaper', 'exploder'],
        title: { ru: 'ЭШЕЛОН СКВОЗЬ ИСКРЫ МЕТРО', en: 'SPARKING METRO CONVOY' },
        ru: 'На захваченном составе мчимся к глубоким плазменным цехам! Удерживай крыши вагонов 52 секунды против стай Гончих и Прыгунов!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (52 СЕК).',
        en: 'Ride the captured metro train toward the deep plasma works! Hold the car roofs for 52 seconds!\nMISSION: HOLD MOVING TRAIN (52S).' },
      { biome: 'factory', type: 'bio_retrieval', target: 3, comic: 'foundry', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'hazmat', 'spitter'],
        title: { ru: 'ПЛАЗМЕННЫЕ ЯЧЕЙКИ КУЗНИЦЫ', en: 'PLASMA CELL EXTRACTION' },
        ru: 'Для пробития брони Z-0 нужны три плазменные ячейки из раскалённого цеха. Следи за лазером миномётчика.\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 3 БИО-КЕЙСА.',
        en: 'Extract 3 high-energy plasma cells one by one from the molten forge while dodging laser-guided mortars!\nMISSION: RELAY 3 BIO-CASES.' }
    ],
    14: [
      { biome: 'industrial', type: 'purge_nests', target: 4, comic: 'tank', threat: 'tank', debut: true, elite: 'plague_doc', trialWeapon: 'sniper', pool: ['walker', 'runner', 'tank', 'spitter', 'riot'],
        title: { ru: 'ГИГАНТЫ В ШАХТАХ ХИМКОМБИНАТА', en: 'BRUTES IN THE CHEMICAL SHAFTS' },
        ru: 'ТЕСТ ЧЕЙТАК .408! Из глубоких шахт вышли чудовищные Громилы-Танки! Прошивай толпу и щиты снайперкой и разнеси 4 споровых кокона!\nЗАДАНИЕ: УНИЧТОЖИТЬ 4 БИО-КОКОНА.',
        en: 'CHEYTAC .408 TRIAL! Massive Mutant Tanks guard 4 spore cocoons in the chemical shafts — pierce through them!\nMISSION: DESTROY 4 BIO-NESTS.' },
      { biome: 'downtown', type: 'hunt_elites', target: 3, comic: 'commando', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'tank', 'hound_z', 'spitter'],
        title: { ru: 'РАЗВЕДДОЗОР ГЕНЕРАЛА Z', en: 'GENERAL Z\'S ADVANCE GUARD' },
        ru: 'Радиоперехват подтвердился: авангард Генерала Z занял подступы перед эстакадой! Ликвидируй 3 элитных офицеров колонны!\nЗАДАНИЕ: ОХОТА НА ЭЛИТУ (3 ЦЕЛИ).',
        en: 'General Z\'s vanguard has taken the approach! Eliminate all 3 marked Elite commanders!\nMISSION: HUNT 3 ELITE TARGETS.' }
    ],
    15: [
      { biome: 'suburbs', type: 'reach', meters: 66, comic: 'day1_street', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'spitter', 'hound_z'],
        title: { ru: 'НАПЕРЕРЕЗ КОЛОННЕ', en: 'CUT OFF THE COLUMN' },
        ru: 'Колонна Генерала Z свернула на эстакаду. Срежь путь через жилой квартал и перехвати её у въезда на мост.\nЗАДАНИЕ: ПРОБЕГИ 66 М ДО ЭСТАКАДЫ.',
        en: 'General Z took his column onto the overpass. Cut through the neighborhood and intercept him at the bridge.\nMISSION: REACH THE OVERPASS (66 M).' },
      { biome: 'overpass', type: 'boss', bossId: 'general_z', killQuota: 78, comic: 'general', threat: 'general_z', debut: true, pool: ['walker', 'runner', 'riot', 'tank', 'spitter'],
        title: { ru: 'ДУЭЛЬ С ГЕНЕРАЛОМ Z НА МОСТУ', en: 'AMBUSH OF GENERAL Z' },
        ru: 'Мы опередили колонну. На середине горящего моста Генерал Z обнажил багровый клинок.\nЗАДАНИЕ: ОДОЛЕЙ ГЕНЕРАЛА Z.',
        en: 'We got ahead of the column. General Z draws his crimson blade in the middle of the burning bridge.\nMISSION: DEFEAT GENERAL Z.' }
    ],
    16: [
      { biome: 'subway', type: 'convoy', meters: 64, comic: 'convoy', threat: 'spitter', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'leaper', 'hound_z'],
        title: { ru: 'ПОГОНЯ ПОД ЗЕМЛЁЙ', en: 'UNDERGROUND PURSUIT' },
        ru: 'Раненый Генерал Z отступает к порту. Мост горит. Проведи бронефургон через служебный тоннель метро к литейному цеху.\nЗАДАНИЕ: ПРОВЕДИ БРОНЕФУРГОН 64 М.',
        en: 'General Z is wounded and heading for the port. The bridge is on fire. Escort the van through the subway service tunnel to the foundry.\nMISSION: ESCORT THE VAN (64 M).' },
      { biome: 'factory', type: 'purge_nests', target: 4, comic: 'foundry', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'firefighter', 'exploder', 'leaper'],
        title: { ru: 'ГНЕЗДО В СЕВЕРНОМ ЦЕХЕ', en: 'THE FOUNDRY NEST' },
        ru: 'Четыре кокона перекрыли проход к складу. Когда половина сгорит, на шум придёт Палач с бензопилой.\nЗАДАНИЕ: УНИЧТОЖЬ 4 БИО-КОКОНА.',
        en: 'Four cocoons block the route to the armory. Destroying the second will draw a Chainsaw Executioner.\nMISSION: DESTROY 4 BIO-NESTS.' }
    ],
    17: [
      { biome: 'slaughter', type: 'blackout_hold', target: 54, comic: 'hospital', threat: 'leaper', debut: false, elite: 'plague_doc', trialWeapon: 'cryo', pool: ['walker', 'runner', 'leaper', 'screamer', 'tank'],
        title: { ru: 'ЛЕДЯНОЙ ТЕРМИНАЛ ВО ТЬМЕ', en: 'SUB-ZERO STORAGE BLACKOUT' },
        ru: 'ТЕСТ КРИО-ПУШКИ «НОЛЬ»! Поток жидкого азота замораживает даже Громил-Танков! Выдержи 54 сек в тёмном хладокомбинате у границы порта!\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ 54 СЕК.',
        en: 'CRYO-GUN TRIAL! Liquid nitrogen freezes even Mutant Tanks solid! Survive 54s inside the dark cold-storage hall!\nMISSION: SURVIVE BLACKOUT 54S.' },
      { biome: 'slaughter', type: 'hunt_elites', target: 3, comic: 'executioner', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'hound_z', 'bucket', 'exploder'],
        title: { ru: 'ЗАЧИСТКА СВИТЫ МЯСНИКА-АЛЬФА', en: 'SLAY THE BUTCHER\'S VANGUARD' },
        ru: 'Свита Мясника-Альфа перекрыла ворота в порт. Первым идёт Палач с бензопилой. Дождись его рывка и отойди в сторону.\nЗАДАНИЕ: УНИЧТОЖЬ 3 ОТМЕЧЕННЫЕ ЦЕЛИ.',
        en: 'The Alpha Butcher’s guard has sealed the port gates. A Chainsaw Executioner leads the pack. Dodge as he charges.\nMISSION: ELIMINATE 3 MARKED ELITES.' }
    ],
    18: [
      { biome: 'subway', type: 'subway_train', target: 55, comic: 'train', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'hound_z', 'leaper'],
        title: { ru: 'ТАРАННЫЙ ПРОЕЗД ПОД ВОРОТАМИ', en: 'METRO BREACH TO SECTOR III' },
        ru: 'Разгоняем сцепку вагонов со взрывчаткой по ветке под заводскими воротами! Не дай подрывникам и гончим сорвать прорыв 55 сек!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (55 СЕК).',
        en: 'Protect the explosives train speeding beneath the Sector II border gates for 55 seconds!\nMISSION: HOLD MOVING TRAIN (55S).' },
      { biome: 'slaughter', type: 'boss', bossId: 'alpha_butcher', killQuota: 84, comic: 'butcher', threat: 'alpha_butcher', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'screamer'],
        title: { ru: 'ПАДЕНИЕ СТРАЖА ПРОМЗОНЫ', en: 'FALL OF ALPHA BUTCHER' },
        ru: 'За воротами уже слышен прибой. Последний проход к военному порту охраняет Мясник-Альфа.\nЗАДАНИЕ: ПОБЕДИ МЯСНИКА-АЛЬФУ.',
        en: 'You can hear the surf beyond the gates. The Alpha Butcher guards the last passage to the naval port.\nMISSION: DEFEAT THE ALPHA BUTCHER.' }
    ],
    19: [
      { biome: 'docks', type: 'reach', meters: 70, comic: 'docks', threat: 'hound_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'hound_z', 'riot', 'spitter', 'tank'],
        title: { ru: 'ВЫСАДКА НА ШТОРМОВОМ ПИРСЕ', en: 'STORMING THE NAVAL PIER' },
        ru: 'РАЙОН III ОТКРЫТ! Под проливным морским ливнем пробейся 70 метров вдоль кранов и эсминца к внешнему периметру Био-Купола!\nЗАДАНИЕ: ПРОРВАТЬСЯ НА 70 МЕТРОВ.',
        en: 'SECTOR III UNLOCKED! Fight 70 meters along the storm-lashed naval container pier toward the Bio-Dome!\nMISSION: REACH EXTRACTION (70M).' },
      { biome: 'quarantine', type: 'defend', target: 56, comic: 'vault', threat: 'tank', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'tank', 'hazmat', 'exploder', 'screamer'],
        title: { ru: 'РАДАР БЕРЕГОВОГО БАСТИОНА', en: 'COASTAL RADAR GENERATOR' },
        ru: 'Защити генератор портового радара 56 секунд, чтобы засечь глубину подземного реактора, где прячется Бегемот Z-0!\nЗАДАНИЕ: ОБОРОНЯТЬ ГЕНЕРАТОР 56 СЕК.',
        en: 'Defend the coastal radar generator for 56s to pinpoint Behemoth Z-0\'s underground reactor chamber!\nMISSION: DEFEND GENERATOR 56S.' }
    ],
    20: [
      { biome: 'docks', type: 'bio_retrieval', target: 4, comic: 'bio', threat: 'spitter', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'spitter', 'riot', 'hound_z', 'tank'],
        title: { ru: 'ЧЁРНЫЕ ЯЩИКИ С ЗАТОПЛЕННОГО ДОКА', en: 'PIER TRANSPONDER RELAY' },
        ru: 'На пирсе разбросаны 4 герметичных кейса с кодами наведения авиации союзников. Вынеси все 4 кейса по очереди под огнём!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 4 БИО-КЕЙСА.',
        en: 'Relay 4 sealed targeting transponder cases one by one across the storm-swept naval pier!\nMISSION: RELAY 4 BIO-CASES.' },
      { biome: 'quarantine', type: 'hunt_elites', target: 3, comic: 'plague_doc', threat: 'plague_doc', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'hazmat', 'riot', 'screamer'],
        title: { ru: 'ОФИЦЕРЫ БИО-ЛАБОРАТОРИИ ПОРТА', en: 'PURGE DOCKYARD BIO-OFFICERS' },
        ru: 'У ангаров пропал сигнал союзной эскадрильи. Первым на перехват вышел Чумной Хирург. Держись вне ядовитого облака.\nЗАДАНИЕ: УНИЧТОЖЬ 3 ОТМЕЧЕННЫЕ ЦЕЛИ.',
        en: 'The squadron signal went dead near the hangars. A Plague Surgeon is the first to intercept you. Avoid his toxic cloud.\nMISSION: ELIMINATE 3 MARKED ELITES.' }
    ],
    21: [
      { biome: 'subway', type: 'subway_train', target: 58, comic: 'train', threat: 'leaper', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'leaper', 'hound_z', 'exploder', 'riot'],
        title: { ru: 'ДОСТАВКА ДОННЫХ ЗАРЯДОВ ПО МЕТРО', en: 'DEMOLITION TRAIN TO PIER 4' },
        ru: 'По портовой ветке метро перебрасываем тяжёлые заряды к внешним гермоворотам купола! Держи крыши вагонов 58 секунд!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (58 СЕК).',
        en: 'Guard the demolition charges aboard the port metro line for 58 seconds!\nMISSION: HOLD MOVING TRAIN (58S).' },
      { biome: 'docks', type: 'boss', bossId: 'juggernaut', killQuota: 92, comic: 'prison', threat: 'juggernaut', debut: false, pool: ['walker', 'runner', 'raider', 'tank', 'hound_z'],
        title: { ru: 'БРОНИРОВАННЫЙ СТРАЖ ПРИЧАЛА', en: 'ENFORCER OF THE NAVAL DOCK' },
        ru: 'У сходней военного корабля стоит Джаггернаут. Он перекрыл путь к воротам купола.\nЗАДАНИЕ: ПОБЕДИ ДЖАГГЕРНАУТА ПОРТА.',
        en: 'A Juggernaut blocks the gangway. He stands between you and the dome gates.\nMISSION: DEFEAT THE PORT JUGGERNAUT.' }
    ],
    22: [
      { biome: 'industrial', type: 'blackout_hold', target: 58, comic: 'hospital', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'minigun', pool: ['walker', 'runner', 'screamer', 'leaper', 'tank', 'riot'],
        title: { ru: 'БУНКЕРНЫЙ ГОСПИТАЛЬ ВО ТЬМЕ', en: 'BUNKER HOSPITAL BLACKOUT' },
        ru: 'Станок калибрует бронебойные сердечники для боя с Z-0. Удержи тёмный коридор с миниганом «Вулкан».\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ 58 СЕК.',
        en: 'The machine is calibrating rounds to pierce Z-0 armor. Hold the dark corridor with the Vulcan minigun.\nMISSION: SURVIVE BLACKOUT 58S.' },
      { biome: 'industrial', type: 'bio_retrieval', target: 4, comic: 'lab', threat: 'hazmat', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'hazmat', 'spitter', 'tank', 'exploder'],
        title: { ru: 'ВОЛЬФРАМОВЫЕ СЕРДЕЧНИКИ ПРОТИВ Z-0', en: 'ANTI-Z-0 CORE CALIBRATION' },
        ru: 'Формула готова! Вынеси по одному 4 кейса с бронебойными сердечниками — теперь панцирь клонов Бегемота Z-0 станет уязвим!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 4 БИО-КЕЙСА.',
        en: 'Extract 4 armor-piercing core cases one by one — Z-0\'s carapace can finally be pierced!\nMISSION: RELAY 4 BIO-CASES.' }
    ],
    23: [
      { biome: 'docks', type: 'convoy', meters: 72, comic: 'convoy', threat: 'commando_z', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'riot', 'tank', 'hound_z', 'spitter'],
        title: { ru: 'ТАРАН КАРАНТИННОГО ШЛЮЗА ПОРТА', en: 'RAMMING THE BIO-DOME GATE' },
        ru: 'Заряжаем бронебойные ленты и ведём штурмовой бронефургон 72 метра вдоль пирса на пролом внешнего шлюза Красного Купола!\nЗАДАНИЕ: ПРОВЕСТИ БРОНЕФУРГОН (72 М).',
        en: 'Escort the armored ram-truck 72 meters down the pier to smash straight through the outer Bio-Dome airlock!\nMISSION: ESCORT CONVOY VAN (72M).' },
      { biome: 'quarantine', type: 'blitz', target: 96, comic: 'docks', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'screamer', 'exploder'],
        title: { ru: 'ТРЕВОГА ВНЕШНЕГО КУПОЛА', en: 'OUTER DOME BREACH ALARM' },
        ru: 'Шлюз пробит! Сирены ревут на весь порт — сокруши 96 мутантов внутренней охраны перед встречей с первым клоном серии Z-0!\nЗАДАНИЕ: ШТУРМ ОРДЫ (96 МУТАНТОВ).',
        en: 'The outer airlock is breached! Wipe out 96 inner-perimeter mutants pouring out under blaring sirens!\nMISSION: HORDE BLITZ (96 KILLS).' }
    ],
    24: [
      { biome: 'reactor', type: 'purge_nests', target: 5, comic: 'reactor', threat: 'spitter', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'spitter', 'hazmat', 'tank', 'leaper'],
        title: { ru: 'ВХОД В ЗАЛ КРАСНЫХ КОЛБ Z-0', en: 'ENTERING THE Z-0 VAT HALL' },
        ru: 'Мы впервые спустились в багровый зал био-реактора! Уничтожь 5 питающих коконов вдоль красных колб инкубатора!\nЗАДАНИЕ: УНИЧТОЖИТЬ 5 БИО-КОКОНОВ.',
        en: 'Inside the crimson Z-0 reactor hall! Destroy 5 nutrient bio-cocoons lining the containment vats!\nMISSION: DESTROY 5 BIO-NESTS.' },
      { biome: 'reactor', type: 'boss', bossId: 'colossus', killQuota: 98, comic: 'bridge2', threat: 'colossus', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'hazmat', 'spitter'],
        title: { ru: 'ИСПЫТАНИЕ ОГНЁМ: КЛОН БЕГЕМОТА Z-0', en: 'Z-0 BEHEMOTH PROTOTYPE' },
        ru: 'Из разбитой капсулы вырвался клон Бегемота Z-0. Пора проверить, выдержит ли его панцирь бронебойные сердечники.\nЗАДАНИЕ: УНИЧТОЖЬ КЛОНА БЕГЕМОТА Z-0.',
        en: 'A Behemoth clone burst from its vat. Time to test the armor-piercing rounds against its shell.\nMISSION: DESTROY THE BEHEMOTH CLONE.' }
    ],
    25: [
      { biome: 'factory', type: 'bio_retrieval', target: 4, comic: 'foundry', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'firefighter', 'exploder'],
        title: { ru: 'ТЯЖЁЛЫЕ ЭНЕРГОЯЧЕЙКИ КУЗНИЦЫ', en: 'MUNITIONS FORGE CELLS' },
        ru: 'Клон повержен, но настоящий Пациент Ноль вдвое мощнее! Собери по одному 4 энергоячейки в подземном оружейном цеху!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 4 БИО-КЕЙСА.',
        en: 'The clone fell, but Patient Zero is twice as strong! Relay 4 heavy power cells from the underground forge!\nMISSION: RELAY 4 BIO-CASES.' },
      { biome: 'quarantine', type: 'hunt_elites', target: 3, comic: 'commando', threat: 'commando_z', debut: false, elite: 'commando_z', trialWeapon: 'tesla', pool: ['walker', 'runner', 'riot', 'hound_z', 'spitter', 'tank'],
        title: { ru: 'ГЛУШИЛКИ БАСТИОНА', en: 'BASTION JAMMERS' },
        ru: 'От энергоячеек заработала тесла-пушка «Гром». Бей по группам цепной молнией. Три мутанта с глушилками мешают принять код шахты.\nЗАДАНИЕ: УНИЧТОЖЬ 3 ОТМЕЧЕННЫЕ ЦЕЛИ.',
        en: 'The power cells brought the Tesla Arc Cannon online. Chain lightning through groups to take out the jammers blocking the shaft code.\nMISSION: ELIMINATE 3 MARKED ELITES.' }
    ],
    26: [
      { biome: 'industrial', type: 'purge_nests', target: 5, comic: 'hive', threat: 'hazmat', debut: false, elite: 'plague_doc', pool: ['walker', 'runner', 'hazmat', 'spitter', 'screamer', 'tank'],
        title: { ru: 'ЗАЧИСТКА ВЕНТИЛЯЦИОННЫХ ШАХТ', en: 'CHOKING THE VENTILATION HIVE' },
        ru: 'Перекрой приток подкреплений снизу: сожги все 5 гигантских био-коконов в вентиляционном коллекторе над реактором!\nЗАДАНИЕ: УНИЧТОЖИТЬ 5 БИО-КОКОНОВ.',
        en: 'Cut off reinforcements from below by destroying 5 giant bio-cocoons in the reactor ventilation shafts!\nMISSION: DESTROY 5 BIO-NESTS.' },
      { biome: 'docks', type: 'blitz', target: 88, comic: 'docks', threat: 'exploder', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'firefighter', 'tank', 'exploder', 'leaper'],
        title: { ru: 'ПРОРЫВ У ДОКОВ', en: 'FLOODGATES' },
        ru: 'Генерал Z открыл шлюзы у причала. К бронефургону с нейтрализатором хлынула орда. Подрывай взрывников в гуще толпы.\nЗАДАНИЕ: УНИЧТОЖЬ 88 ЗАРАЖЁННЫХ.',
        en: 'General Z opened the dock gates. The horde is closing in on the van carrying the neutralizer. Hit the Exploders in the crowd.\nMISSION: KILL 88 INFECTED.' }
    ],
    27: [
      { biome: 'overpass', type: 'convoy', meters: 76, comic: 'convoy', threat: 'tank', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'riot', 'hound_z', 'exploder'],
        title: { ru: 'ПРОРЫВ К ПОДЪЁМНИКУ БИО-КУПОЛА', en: 'CONVOY TO THE CENTRAL SHAFT' },
        ru: 'Ведём бронефургон с зарядами нейтрализатора 76 метров по подъездной эстакаде прямо к командному бункеру Генерала Z!\nЗАДАНИЕ: ПРОВЕСТИ БРОНЕФУРГОН (76 М).',
        en: 'Escort the neutralizer convoy van 76 meters down the approach ramp to General Z\'s command bunker!\nMISSION: ESCORT CONVOY VAN (76M).' },
      { biome: 'quarantine', type: 'boss', bossId: 'general_z', killQuota: 108, comic: 'general', threat: 'general_z', debut: false, pool: ['walker', 'runner', 'riot', 'tank', 'spitter', 'screamer'],
        title: { ru: 'ПОСЛЕДНИЙ РУБЕЖ ГЕНЕРАЛА Z', en: 'FINAL STAND OF GENERAL Z' },
        ru: 'Генерал Z отступил к шахте реактора. За его спиной запертый подъёмник. На этот раз бежать ему некуда.\nЗАДАНИЕ: УНИЧТОЖЬ ГЕНЕРАЛА Z.',
        en: 'General Z has fallen back to the reactor shaft. With the lift locked behind him, there is nowhere left to run.\nMISSION: KILL GENERAL Z.' }
    ],
    28: [
      { biome: 'subway', type: 'subway_train', target: 62, comic: 'train', threat: 'leaper', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'leaper', 'hound_z', 'exploder', 'riot'],
        title: { ru: 'ПОДЗЕМНЫЙ СОСТАВ В ЯДРО Z-0', en: 'SUB-LEVEL REACTOR EXPRESS' },
        ru: 'Шахта открыта! Спускаемся на бронированном техническом поезде на нижний горизонт комплекса Z-0. Держи вагоны 62 секунды!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (62 СЕК).',
        en: 'Ride the subterranean armored train into the deepest Z-0 reactor ring — hold the deck for 62 seconds!\nMISSION: HOLD MOVING TRAIN (62S).' },
      { biome: 'industrial', type: 'reach', meters: 78, comic: 'lab', threat: 'screamer', debut: false, elite: 'plague_doc', trialWeapon: 'plasma', pool: ['walker', 'runner', 'screamer', 'tank', 'leaper', 'spitter'],
        title: { ru: 'КОРИДОР К ЯДРУ', en: 'THE CORE ACCESS CORRIDOR' },
        ru: 'Поезд встал у лаборатории. За шлюзом слышен рёв Пациента Ноль. Стреляй из плазменной пушки Ω вдоль коридора и беги к пульту реактора.\nЗАДАНИЕ: ПРОБЕГИ 78 М ДО ШЛЮЗА.',
        en: 'The train stopped at the lab. Patient Zero is roaring beyond the airlock. Fire the Omega Plasma Cannon down the corridor and push toward the reactor controls.\nMISSION: REACH THE AIRLOCK (78 M).' }
    ],
    29: [
      { biome: 'reactor', type: 'defend', target: 64, comic: 'reactor', threat: 'exploder', debut: false, elite: 'commando_z', pool: ['walker', 'runner', 'exploder', 'tank', 'riot', 'spitter'],
        title: { ru: 'ЗАПУСК ПРОТОКОЛА ОЧИСТКИ ЯДРА', en: 'ARMING THE BIO-PURGE CORE' },
        ru: 'Алекс подключил нейтрализатор к пульту реактора. Не дай подрывникам и танкам уничтожить генератор до конца цикла.\nЗАДАНИЕ: ОБОРОНЯТЬ ГЕНЕРАТОР 64 СЕК.',
        en: 'Alex wired the neutralizer to the reactor console. Keep Tanks and Exploders off the generator until the cycle ends.\nMISSION: DEFEND GENERATOR 64S.' },
      { biome: 'reactor', type: 'hunt_elites', target: 4, comic: 'executioner', threat: 'executioner', debut: false, elite: 'executioner', pool: ['walker', 'runner', 'tank', 'hound_z', 'screamer', 'hazmat'],
        title: { ru: 'ЛИЧНАЯ СТРАЖА ПАЦИЕНТА НОЛЬ', en: 'PATIENT ZERO\'S PRAETORIANS' },
        ru: 'Генератор запущен. Четверо стражей перекрыли выход на эстакаду над ядром. Впереди Палач с бензопилой.\nЗАДАНИЕ: УНИЧТОЖЬ 4 ОТМЕЧЕННЫЕ ЦЕЛИ.',
        en: 'The generator is online. Four guards block the gantry above the core. A Chainsaw Executioner leads the charge.\nMISSION: ELIMINATE 4 MARKED ELITES.' }
    ],
    30: [
      { biome: 'overpass', type: 'purge_nests', target: 4, comic: 'bridge1', threat: 'tank', debut: false, elite: 'commando_z', trialWeapon: 'railgun', pool: ['walker', 'runner', 'tank', 'riot', 'hound_z', 'spitter', 'screamer'],
        title: { ru: 'ПАНЦИРЬ ПАЦИЕНТА НОЛЬ', en: 'PATIENT ZERO’S ARMOR' },
        ru: 'Четыре кокона питают панцирь Пациента Ноль. Возьми рельсотрон «Титан». Выстрой заражённых в линию и прошей их вместе с коконом.\nЗАДАНИЕ: УНИЧТОЖЬ 4 БИО-КОКОНА.',
        en: 'Four nests feed Patient Zero’s armor. Take the Titan Railgun. Line up the infected and punch through them into the nests.\nMISSION: DESTROY 4 BIO-NESTS.' },
      { biome: 'reactor', type: 'boss', bossId: 'overlord', killQuota: 125, comic: 'bridge2', threat: 'overlord', debut: true, pool: ['walker', 'runner', 'tank', 'riot', 'spitter', 'hazmat', 'leaper'],
        title: { ru: 'ВОЗМЕЗДИЕ ЗА ЧАС НУЛЬ: БЕГЕМОТ Z-0', en: 'RECKONING: PATIENT ZERO BEHEMOTH Z-0' },
        ru: 'Среди алых колб реактора поднимается тот самый гигант, который обрушил мост. Алекс снова слышит его рёв.\nЗАДАНИЕ: УНИЧТОЖЬ БЕГЕМОТА Z-0.',
        en: 'The giant that brought down the bridge rises among the red reactor vats. Alex hears that roar again.\nMISSION: DESTROY PATIENT ZERO, BEHEMOTH Z-0.' }
    ]
  };

  // Story encounters. Route positions are world pixels, arena positions are offsets
  // from the center so the traps stay near the fight even on ultrawide displays.
  const STORY_TRAPS = {
    // Keep the final barrel on the playable side of the extraction line.
    d3_m0:  { drums: [890, 2010, 3030], alarms: [1450], tanks: [2520] },
    d7_m0:  { drums: [940, 2280, 3960], alarms: [1560], tanks: [3350] },
    d10_m1: { drums: [830, 1430, 3160, 4290] },
    d12_m0: { drums: [1320, 2430, 3740], alarms: [800, 3220], tanks: [1940] },
    d15_m0: { drums: [940, 2980, 3620, 4680], alarms: [2360], tanks: [1510, 4180] },
    d16_m0: { drums: [1160, 1840, 3490, 4170] },
    d19_m0: { drums: [1430, 2080, 3620, 4850], alarms: [830, 4200], tanks: [2820] },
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
    d19_m1: { centered: true, drums: [-1740, -630, 1140, 1810], alarms: [460], tanks: [-1170] },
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
        story: { ru: spec.ru, en: spec.en }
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
