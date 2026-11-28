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
      price: 0, currency: 'cash', damage: 32, fireRate: 2.3, magSize: 99, reloadTime: 0.1,
      range: 1500, spread: 0.015, pellets: 1, pierce: 1, knockback: 60, projectileSpeed: 4200,
      infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#fef08a'
    },
    {
      id: 'deagle', category: 'HAND CANNON',
      name: { ru: 'Пустынный Орёл .50', en: 'Desert Eagle .50' },
      desc: { ru: 'Крупнокалиберный .50: тяжёлый выстрел через весь экран, мощный отброс и +22% крита!', en: 'Heavy .50 AE magnum: full-screen stopping power, knockback, and +22% crit!' },
      price: 6000, currency: 'cash', damage: 76, fireRate: 2.25, magSize: 10, reloadTime: 1.05,
      range: 1550, spread: 0.016, pellets: 1, pierce: 1, knockback: 220, projectileSpeed: 4400,
      bonusCrit: 0.22, infiniteAmmo: false, startAmmo: 80, ammoPackSize: 40, ammoPrice: 180, color: '#fde047'
    },
    {
      id: 'uzi', category: 'SMG',
      name: { ru: 'Микро-УЗИ', en: 'Micro UZI' },
      desc: { ru: 'Компактный скорострельный ПП ближнего боя: плотная очередь быстро сбивает каски и бегунов!', en: 'High-RPM compact SMG: rapid close-mid bursts shred helmets and rushing packs!' },
      price: 12000, currency: 'cash', damage: 29, fireRate: 9.5, magSize: 45, reloadTime: 1.12,
      range: 640, spread: 0.06, pellets: 1, pierce: 1, knockback: 55, projectileSpeed: 4100,
      infiniteAmmo: false, startAmmo: 225, ammoPackSize: 90, ammoPrice: 240, color: '#fde047'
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
      desc: { ru: 'Двуствольный обрез: 8 крупных картечин в упор с ураганным отбрасыванием!', en: 'Sawed-off double barrel: 8 heavy buckshot pellets with massive knockback!' },
      price: 40000, currency: 'cash', damage: 29, fireRate: 1.65, magSize: 4, reloadTime: 1.10,
      range: 430, spread: 0.24, pellets: 8, pierce: 1, knockback: 340, projectileSpeed: 3800,
      infiniteAmmo: false, startAmmo: 56, ammoPackSize: 24, ammoPrice: 320, color: '#fb923c'
    },
    {
      id: 'mp5', category: 'SMG',
      name: { ru: 'Штурмовой ПП МП-5', en: 'MP5 Tactical SMG' },
      desc: { ru: 'Спецназовский 9-мм ПП на 50 патронов: мягкая отдача, высокая кучность и +15% крита.', en: '50-round spec-ops SMG: cushioned recoil, tight mid-range grouping, +15% crit.' },
      price: 50000, currency: 'cash', damage: 38, fireRate: 10.2, magSize: 50, reloadTime: 1.08,
      range: 740, spread: 0.035, pellets: 1, pierce: 1, knockback: 72, projectileSpeed: 4300,
      bonusCrit: 0.15, infiniteAmmo: false, startAmmo: 250, ammoPackSize: 100, ammoPrice: 380, color: '#fde047'
    },
    {
      id: 'shotgun', category: 'SHOTGUN',
      name: { ru: 'Дробовик М-870', en: 'M870 Pump Shotgun' },
      desc: { ru: 'Боевой помповый дробовик 12 калибра: 7 картечин и мощное передёргивание цевья.', en: '12-gauge combat pump shotgun: 7 pellets and heavy close-range stopping power.' },
      price: 55000, currency: 'cash', damage: 34, fireRate: 1.60, magSize: 7, reloadTime: 1.26,
      range: 470, spread: 0.20, pellets: 7, pierce: 1, knockback: 315, projectileSpeed: 3800,
      infiniteAmmo: false, startAmmo: 63, ammoPackSize: 28, ammoPrice: 420, color: '#fb923c'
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
      desc: { ru: 'Скорострельный полуавтоматический дробовик на 8 картечин: сметает плотный строй мутантов!', en: 'Semi-auto 8-pellet tactical shotgun obliterating dense mutant waves!' },
      price: 75000, currency: 'cash', damage: 38, fireRate: 2.10, magSize: 8, reloadTime: 1.30,
      range: 500, spread: 0.19, pellets: 8, pierce: 1, knockback: 325, projectileSpeed: 3900,
      infiniteAmmo: false, startAmmo: 72, ammoPackSize: 32, ammoPrice: 680, color: '#fb923c'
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
      desc: { ru: 'Энергетический меч без патронов: точный удар разрубает до 5 врагов сквозь щиты и броню!', en: 'Zero-ammo energy blade slicing through armor and cleaving 5 foes!' },
      price: 200, currency: 'gems', damage: 210, fireRate: 2.7, magSize: 99, reloadTime: 0.4,
      range: 134, spread: 0, pellets: 1, pierce: 5, knockback: 270, projectileSpeed: 0,
      isMelee: true, meleeStyle: 'lightsaber', bonusCrit: 0.25, infiniteAmmo: true, noReload: true, ammoPackSize: 0, ammoPrice: 0, color: '#38bdf8'
    },
    {
      id: 'tesla', category: 'ENERGY',
      name: { ru: 'Тесла-пушка «Гром»', en: 'Tesla Arc Cannon' },
      desc: { ru: 'Цепная молния бьёт по 4 мутантам сквозь щиты и парализует толпу током!', en: 'Chain lightning arcing across 4 mutants through shields and shocking them!' },
      price: 300, currency: 'gems', damage: 150, fireRate: 3.8, magSize: 22, reloadTime: 1.40,
      range: 600, spread: 0, pellets: 1, pierce: 4, knockback: 155, projectileSpeed: 0,
      isTesla: true, shockSlow: 0.40, infiniteAmmo: false, startAmmo: 110, ammoPackSize: 66, ammoPrice: 1100, color: '#67e8f9'
    },
    {
      id: 'plasma', category: 'ENERGY',
      name: { ru: 'Плазменная пушка Ω', en: 'Omega Plasma Cannon' },
      desc: { ru: 'Термоядерный луч испепеляет до 8 целей через весь экран (+30% по боссам)!', en: 'Thermonuclear plasma beam vaporizing up to 8 targets (+30% Boss)!' },
      price: 400, currency: 'gems', damage: 380, fireRate: 2.4, magSize: 14, reloadTime: 1.60,
      range: 1600, spread: 0.02, pellets: 1, pierce: 8, splashRadius: 155, knockback: 315, projectileSpeed: 1100,
      isPlasma: true, bossMult: 1.30, infiniteAmmo: false, startAmmo: 70, ammoPackSize: 42, ammoPrice: 1450, color: '#e879f9'
    },
    {
      id: 'railgun', category: 'ENERGY',
      name: { ru: 'Рельсотрон «Титан»', en: 'Titan Railgun' },
      desc: { ru: 'Гиперзвуковой электромагнитный разряд прошивает 10 врагов через весь экран (+70% по боссам)!', en: 'Electromagnetic hyper-beam piercing 10 foes through all armor (+70% Boss)!' },
      price: 500, currency: 'gems', damage: 880, fireRate: 1.25, magSize: 5, reloadTime: 1.70,
      range: 1850, spread: 0, pellets: 1, pierce: 10, knockback: 460, projectileSpeed: 3200,
      isRailgun: true, hasLaser: true, bonusCrit: 0.45, bossMult: 1.70, infiniteAmmo: false, startAmmo: 30, ammoPackSize: 15, ammoPrice: 1750, color: '#38bdf8'
    }
  ];

  const WEAPON_MAP = {};
  WEAPONS.forEach(function (w) { WEAPON_MAP[w.id] = w; });

  // Weapon upgrades removed by design so every gun stays authentically balanced!
  function getWeaponStats(id) {
    const base = WEAPON_MAP[id] || WEAPONS[0];
    return Object.assign({}, base, {
      level: 1,
      upgradeCost: 0
    });
  }

  const SURVIVORS = [
    {
      id: 'alex',
      sprite: 'hero_alex_body',
      imgPath: './assets/hero_alex.png?v=v25',
      portraitPath: './assets/portrait_alex.jpg?v=v25',
      nameKey: 'survAlexName',
      descKey: 'survAlexDesc',
      price: 0, currency: 'cash',
      bonusCash: 0, bonusHp: 0, bonusHeal: 0, bonusDmg: 0, bonusReload: 0
    },
    {
      id: 'vika',
      sprite: 'hero_vika_body',
      imgPath: './assets/hero_vika.png?v=v25',
      portraitPath: './assets/portrait_vika.jpg?v=v25',
      nameKey: 'survVikaName',
      descKey: 'survVikaDesc',
      price: 18000, currency: 'cash',
      bonusCash: 0.15, bonusHp: 45, bonusHeal: 0.22, bonusDmg: 0.05, bonusReload: 0
    },
    {
      id: 'viktor',
      sprite: 'hero_viktor_body',
      imgPath: './assets/hero_viktor.png?v=v25',
      portraitPath: './assets/portrait_viktor.jpg?v=v25',
      nameKey: 'survViktorName',
      descKey: 'survViktorDesc',
      price: 38000, currency: 'cash',
      bonusCash: 0, bonusHp: 35, bonusHeal: 0, bonusDmg: 0.18, bonusReload: 0.14
    }
  ];

  const HERO_UPGRADES = [
    { id: 'hp', nameKey: 'upgHpName', descKey: 'upgHpDesc', maxLevel: 5, basePrice: 700 },
    { id: 'speed', nameKey: 'upgSpeedName', descKey: 'upgSpeedDesc', maxLevel: 5, basePrice: 700 },
    { id: 'crit', nameKey: 'upgCritName', descKey: 'upgCritDesc', maxLevel: 5, basePrice: 850 },
    { id: 'reload', nameKey: 'upgReloadName', descKey: 'upgReloadDesc', maxLevel: 5, basePrice: 800 },
    { id: 'mech', nameKey: 'upgMechName', descKey: 'upgMechDesc', maxLevel: 5, basePrice: 1200 }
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
    },
    crawler: {
      id: 'crawler', sprite: 'z_walker', labelKey: 'zCrawler',
      hp: 68, speed: 98, damage: 15, attackRange: 74, attackCd: 0.82,
      width: 128, height: 126, reward: 15, blood: '#dc2626',
      isCrawler: true,
      spawnWeight: 1.8, maxSimultaneous: 4, minGap: 3.8
    }
  };

  const BOSSES = {
    juggernaut: {
      id: 'juggernaut', sprite: 'boss_warden', nameKey: 'bossJuggernaut',
      hp: 1900, armor: 520, speed: 108, damage: 28, attackRange: 174, attackCd: 1.22,
      width: 256, height: 424, reward: 2200, gems: 12, ability: 'cleaveCharge'
    },
    butcher: {
      id: 'butcher', sprite: 'boss_butcher', nameKey: 'bossButcher',
      hp: 2850, speed: 112, damage: 34, attackRange: 178, attackCd: 1.22,
      width: 262, height: 432, reward: 2800, gems: 15, ability: 'cleaveCharge'
    },
    fire_chief: {
      id: 'fire_chief', sprite: 'boss_butcher', nameKey: 'bossFireChief',
      hp: 3800, armor: 820, speed: 116, damage: 36, attackRange: 180, attackCd: 1.18,
      width: 268, height: 438, reward: 3400, gems: 18, ability: 'cleaveCharge', immuneFlame: true
    },
    matriarch: {
      id: 'matriarch', sprite: 'boss_matriarch', nameKey: 'bossMatriarch',
      hp: 4750, speed: 114, damage: 38, attackRange: 178, attackCd: 1.18,
      width: 270, height: 442, reward: 4200, gems: 20, ability: 'acidBarrage'
    },
    warden: {
      id: 'warden', sprite: 'boss_warden', nameKey: 'bossWarden',
      hp: 6600, armor: 1480, hasShield: true, speed: 108, damage: 44, attackRange: 184, attackCd: 1.22,
      width: 276, height: 450, reward: 5200, gems: 24, ability: 'cleaveCharge'
    },
    general_z: {
      id: 'general_z', sprite: 'boss_warden', nameKey: 'bossGeneralZ',
      hp: 8100, armor: 1180, speed: 120, damage: 46, attackRange: 186, attackCd: 1.12,
      width: 280, height: 456, reward: 6200, gems: 26, ability: 'hybrid'
    },
    alpha_butcher: {
      id: 'alpha_butcher', sprite: 'boss_butcher', nameKey: 'bossAlphaButcher',
      hp: 9500, speed: 124, damage: 48, attackRange: 192, attackCd: 1.08,
      width: 288, height: 468, reward: 7200, gems: 28, ability: 'cleaveCharge'
    },
    colossus: {
      id: 'colossus', sprite: 'boss_overlord', nameKey: 'bossColossus',
      hp: 13200, armor: 2500, speed: 126, damage: 58, attackRange: 215, attackCd: 1.10,
      width: 318, height: 506, reward: 8500, gems: 34, ability: 'cleaveCharge'
    },
    overlord: {
      id: 'overlord', sprite: 'boss_overlord', nameKey: 'bossOverlord',
      hp: 17800, armor: 3400, speed: 130, damage: 64, attackRange: 222, attackCd: 1.02,
      width: 328, height: 518, reward: 12000, gems: 45, ability: 'hybrid'
    }
  };

  // ============================================================================
  // 7 DISTINCT 2.5D COMBAT STAGES ACROSS 3 EVOLVING CITY REGIONS!
  // ============================================================================
  const BIOMES = {
    suburbs:    { id: 'suburbs',    bg: 'bg_zd_street',   preview: './assets/bg_zd_street.jpg',   tint: null, rain: false, embers: false },
    highway:    { id: 'highway',    bg: 'bg_zd_prison',   preview: './assets/bg_zd_prison.jpg',   tint: null, rain: false, embers: false },
    industrial: { id: 'industrial', bg: 'bg_zd_lab',      preview: './assets/bg_zd_lab.jpg',      tint: null, rain: false, embers: false },
    downtown:   { id: 'downtown',   bg: 'bg_zd_cemetery', preview: './assets/bg_zd_cemetery.jpg', tint: null, rain: true,  embers: false },
    factory:    { id: 'factory',    bg: 'bg_zd_factory',  preview: './assets/bg_zd_factory.jpg',  tint: null, rain: false, embers: true  },
    subway:     { id: 'subway',     bg: 'bg_zd_subway',   preview: './assets/bg_zd_subway.jpg',   tint: null, rain: false, embers: false },
    quarantine: { id: 'quarantine', bg: 'bg_zd_military', preview: './assets/bg_zd_military.jpg', tint: null, rain: true,  embers: true  }
  };

  const STAGE_TITLES = {
    suburbs:    { ru: 'КРОВАВАЯ УЛИЦА',       en: 'THE BLOOD STREET' },
    highway:    { ru: 'ТЮРЬМА АДА',           en: 'PRISON CELLBLOCK' },
    industrial: { ru: 'БИОХИМ-ЛАБОРАТОРИЯ',   en: 'BIOCHEMICAL LAB' },
    downtown:   { ru: 'ПРОКЛЯТОЕ КЛАДБИЩЕ',   en: 'HAUNTED CEMETERY' },
    factory:    { ru: 'СТАЛЕЛИТЕЙНЫЙ ЗАВОД',  en: 'MOLTEN FOUNDRY' },
    subway:     { ru: 'ЗАБРОШЕННОЕ МЕТРО',    en: 'ABANDONED SUBWAY' },
    quarantine: { ru: 'ВОЕННЫЙ ПОРТ • ДОК',   en: 'MILITARY QUARANTINE PORT' }
  };

  // 3 Full-Bleed City Map Chapters (unlocking at Day 1, Day 9, and Day 19!)
  const CITY_CHAPTERS = [
    {
      id: 1, minDay: 1, maxDay: 8, mapKey: 'city_map_act1',
      title: { ru: 'РАЙОН I • СТАРЫЙ ГОРОД', en: 'SECTOR I • OLD TOWN' },
      biomes: ['highway', 'suburbs', 'downtown', 'industrial'],
      anchors: {
        highway:    [{ x: 0.24, y: 0.27 }, { x: 0.34, y: 0.35 }], // Prison (Top-Left)
        suburbs:    [{ x: 0.74, y: 0.26 }, { x: 0.83, y: 0.35 }], // Street (Top-Right)
        downtown:   [{ x: 0.24, y: 0.73 }, { x: 0.34, y: 0.65 }], // Cemetery (Bottom-Left)
        industrial: [{ x: 0.75, y: 0.73 }, { x: 0.66, y: 0.65 }]  // Lab (Bottom-Right)
      },
      endlessPos:  { x: 0.50, y: 0.51 }
    },
    {
      id: 2, minDay: 9, maxDay: 18, mapKey: 'city_map_act2',
      title: { ru: 'РАЙОН II • ПРОМЗОНА И МЕТРО', en: 'SECTOR II • FOUNDRY & SUBWAY' },
      biomes: ['factory', 'suburbs', 'subway', 'industrial'],
      anchors: {
        factory:    [{ x: 0.24, y: 0.29 }, { x: 0.34, y: 0.36 }], // Molten Foundry (Top-Left)
        suburbs:    [{ x: 0.74, y: 0.28 }, { x: 0.82, y: 0.36 }], // Burning Overpass (Top-Right)
        subway:     [{ x: 0.24, y: 0.73 }, { x: 0.33, y: 0.66 }], // Subway Yard (Bottom-Left)
        industrial: [{ x: 0.75, y: 0.72 }, { x: 0.66, y: 0.64 }]  // Chemical Silos (Bottom-Right)
      },
      endlessPos:  { x: 0.50, y: 0.50 }
    },
    {
      id: 3, minDay: 19, maxDay: 30, mapKey: 'city_map_act3',
      title: { ru: 'РАЙОН III • ВОЕННЫЙ ПОРТ', en: 'SECTOR III • MILITARY PORT' },
      biomes: ['quarantine', 'factory', 'subway', 'industrial'],
      anchors: {
        quarantine: [{ x: 0.25, y: 0.27 }, { x: 0.76, y: 0.71 }], // Naval Dock & Red Bio-Dome
        factory:    [{ x: 0.73, y: 0.26 }, { x: 0.82, y: 0.36 }], // Bridge / Helipad
        subway:     [{ x: 0.23, y: 0.73 }, { x: 0.33, y: 0.66 }], // Bunker Hospital
        industrial: [{ x: 0.66, y: 0.64 }, { x: 0.78, y: 0.73 }]  // Bio-Dome Core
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
    { id: 'first_blood', title: { ru: 'ПЕРВАЯ КРОВЬ', en: 'FIRST BLOOD' }, desc: { ru: 'Уничтожить первого зомби', en: 'Kill 1 zombie' }, check: (s) => (s.totalKills || 0) >= 1, progress: (s) => [Math.min(1, s.totalKills || 0), 1], rewardCash: 800, rewardGems: 4 },
    { id: 'kills_100',   title: { ru: 'ОХОТНИК УЛИЦ', en: 'STREET HUNTER' }, desc: { ru: 'Уничтожить 100 зомби', en: 'Kill 100 zombies' }, check: (s) => (s.totalKills || 0) >= 100, progress: (s) => [Math.min(100, s.totalKills || 0), 100], rewardCash: 2200, rewardGems: 8 },
    { id: 'kills_500',   title: { ru: 'НЕУДЕРЖИМЫЙ', en: 'UNSTOPPABLE' }, desc: { ru: 'Уничтожить 500 зомби', en: 'Kill 500 zombies' }, check: (s) => (s.totalKills || 0) >= 500, progress: (s) => [Math.min(500, s.totalKills || 0), 500], rewardCash: 5500, rewardGems: 15 },
    { id: 'kills_2000',  title: { ru: 'ЖНЕЦ МЕРТВЕЦОВ', en: 'GRIM REAPER' }, desc: { ru: 'Уничтожить 2 000 зомби', en: 'Kill 2,000 zombies' }, check: (s) => (s.totalKills || 0) >= 2000, progress: (s) => [Math.min(2000, s.totalKills || 0), 2000], rewardCash: 14000, rewardGems: 30 },
    { id: 'sector_2',    title: { ru: 'ПРОРЫВ В ПРОМЗОНУ', en: 'INDUSTRIAL BREACH' }, desc: { ru: 'Открыть Район II (День 9)', en: 'Unlock Sector II (Day 9)' }, check: (s) => (s.unlockedDay || 1) >= 9, progress: (s) => [Math.min(9, s.unlockedDay || 1), 9], rewardCash: 8500, rewardGems: 18 },
    { id: 'sector_3',    title: { ru: 'ШТУРМ ПОРТА', en: 'PORT ASSAULT' }, desc: { ru: 'Открыть Район III (День 19)', en: 'Unlock Sector III (Day 19)' }, check: (s) => (s.unlockedDay || 1) >= 19, progress: (s) => [Math.min(19, s.unlockedDay || 1), 19], rewardCash: 18000, rewardGems: 35 },
    { id: 'guns_6',      title: { ru: 'ОРУЖЕЙНЫЙ БАРОН', en: 'ARMS DEALER' }, desc: { ru: 'Собрать 6 видов оружия', en: 'Own 6 weapons' }, check: (s) => Object.keys(s.ownedWeapons || {}).length >= 6, progress: (s) => [Math.min(6, Object.keys(s.ownedWeapons || {}).length), 6], rewardCash: 12000, rewardGems: 22 },
    { id: 'endless_5',   title: { ru: 'ЖЕЛЕЗНЫЙ РУБЕЖ', en: 'IRON BASTION' }, desc: { ru: 'Дойти до 5-й волны в Выживании', en: 'Reach Wave 5 in Endless' }, check: (s) => (s.bestEndlessWave || 0) >= 5, progress: (s) => [Math.min(5, s.bestEndlessWave || 0), 5], rewardCash: 9000, rewardGems: 18 },
    { id: 'day_30',      title: { ru: 'ЛЕГЕНДА ВЫЖИВАНИЯ', en: 'SURVIVAL LEGEND' }, desc: { ru: 'Пройти все 30 дней', en: 'Complete all 30 Days' }, check: (s) => (s.dayStars && s.dayStars[30] || 0) > 0, progress: (s) => [(s.dayStars && s.dayStars[30] || 0) > 0 ? 1 : 0, 1], rewardCash: 45000, rewardGems: 80 }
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

  // Selected Non-Boss Missions with Free Single-Run Weapon Trials!
  const TRIAL_SCHEDULE = {
    '2_1':  'shotgun',
    '4_2':  'ak47',
    '6_1':  'm4laser',
    '8_2':  'grenadelauncher',
    '11_1': 'flamer',
    '14_2': 'sniper',
    '17_1': 'cryo',
    '22_1': 'minigun'
  };

  function getDayMissions(dayNum) {
    const d = Math.max(1, Math.min(30, Math.floor(Number(dayNum) || 1)));
    const chap = getChapterForDay(d);
    // Steeper zombie durability curve matched to Active Reload, Street Hazards, Domino & Overdrive!
    const baseHp = +(1.04 + Math.max(0, d - 2) * 0.088 + Math.pow(Math.max(0, d - 8), 1.24) * 0.024).toFixed(2);
    // Tightly calibrated mission payouts so late-game money never overflows!
    const baseCash = Math.round(1350 + (d - 1) * 95 + Math.pow(d, 1.08) * 14);

    const makeM = (slot, o) => {
      const anchList = chap.anchors[o.biome] || chap.anchors[chap.biomes[slot % chap.biomes.length]];
      const anch = anchList[slot % anchList.length];
      const stg = STAGE_TITLES[o.biome] || STAGE_TITLES.suburbs;
      const hours = ['02:05', '05:40', '08:15', '11:35', '15:20', '19:45', '23:15'];
      const trialW = o.trialWeapon || (o.type !== 'boss' ? TRIAL_SCHEDULE[d + '_' + slot] : null) || null;
      const defaultArenaW = o.type === 'subway_train'
        ? 2200
        : (o.type === 'bio_retrieval'
          ? 3750
          : (o.type === 'reach' || o.type === 'rescue' ? Math.max(5800, (o.target || 3200) + 640) : 5800));
      return {
        missionId: 'd' + d + '_m' + slot,
        day: d,
        slot: slot,
        chapterId: chap.id,
        biome: o.biome,
        type: o.type,
        difficulty: o.difficulty || 1,
        isNewThreat: !!o.isNewThreat,
        trialWeapon: trialW,
        spawnMiniBoss: o.spawnMiniBoss !== undefined ? o.spawnMiniBoss : (d >= 2 && o.type !== 'boss' && o.type !== 'hunt_elites' && (slot === 0 || o.type === 'reach' || o.type === 'bio_retrieval' || o.type === 'subway_train')),
        mapX: o.mapX !== undefined ? o.mapX : anch.x,
        mapY: o.mapY !== undefined ? o.mapY : anch.y,
        timeStr: o.timeStr || hours[(d + slot) % hours.length],
        recommend: o.recommend || pickRecommendedItem(d),
        target: o.target,
        killQuota: o.killQuota || (o.type === 'boss' ? Math.round(30 + d * 2.4) : 0),
        meters: o.meters || Math.round((o.target || 3200) / 85),
        bossId: o.bossId || null,
        reward: o.reward,
        gems: o.gems !== undefined ? o.gems : 3,
        spawnRate: o.spawnRate,
        maxAlive: o.maxAlive,
        hpScale: o.hpScale,
        pool: o.pool,
        arenaWidth: o.arenaWidth || defaultArenaW,
        allowBarrels: o.allowBarrels !== undefined ? o.allowBarrels : (d >= 1 && o.type !== 'subway_train'),
        allowCrates: o.allowCrates !== undefined ? o.allowCrates : (d >= 2),
        allowSurge: o.allowSurge !== undefined ? o.allowSurge : (d >= 2 && o.type !== 'boss'),
        title: o.title || stg,
        story: o.story
      };
    };

    // --- DAY 1: Street Awakening (Walkers + Legless Crawlers!) ---
    if (d === 1) {
      return [
        makeM(0, {
          biome: 'suburbs', type: 'kills', difficulty: 1, mapX: 0.74, mapY: 0.26,
          timeStr: '05:40', recommend: { kind: 'weapon', id: 'deagle' },
          target: 18, reward: 1350, gems: 3, spawnRate: 1.28, maxAlive: 7, hpScale: 1.00,
          pool: ['walker', 'crawler'], arenaWidth: 5800, allowBarrels: true, allowCrates: false, allowSurge: false, spawnMiniBoss: false,
          story: {
            ru: 'Течение вынесло тебя на набережную Старого города. Пробейся через первых заражённых и ползунов к радиовышке!\nЗАДАНИЕ: УНИЧТОЖИТЬ 18 ЗОМБИ.',
            en: 'Washed ashore in Old Town! Fight past the infected and legless crawlers to reach the radio relay!\nMISSION: KILL 18 ZOMBIES.'
          }
        })
      ];
    }

    // --- DAY 2: Vaccine Retrieval + Mini-Boss Debut + Cemetery Bio-Cocoons w/ Shotgun Trial! ---
    if (d === 2) {
      return [
        makeM(0, {
          biome: 'industrial', type: 'bio_retrieval', difficulty: 2, isNewThreat: true, mapX: 0.75, mapY: 0.73,
          timeStr: '08:15', target: 3, reward: 1520, gems: 3, spawnRate: 1.08, maxAlive: 9, hpScale: 1.04,
          pool: ['walker', 'runner', 'scientist', 'crawler'], arenaWidth: 3650, spawnMiniBoss: true,
          story: {
            ru: 'НОВЫЙ РЕЖИМ — СБОР ВАКЦИНЫ: пробейся вглубь лаборатории, забери 3 био-кейса и вынеси их обратно к эвакуации! Берегись мини-босса!\nЗАДАНИЕ: СОБРАТЬ И ВЫНЕСТИ 3 БИО-КЕЙСА.',
            en: 'NEW MODE — VACCINE RETRIEVAL: Collect 3 glowing bio-cases deep in the lab and bring them back to extraction!\nMISSION: RETRIEVE 3 BIO-CASES.'
          }
        }),
        makeM(1, {
          biome: 'downtown', type: 'purge_nests', difficulty: 2, trialWeapon: 'shotgun', mapX: 0.24, mapY: 0.73,
          timeStr: '11:20', target: 3, reward: 1620, gems: 4, spawnRate: 1.06, maxAlive: 9, hpScale: 1.05,
          pool: ['walker', 'runner', 'raider'], arenaWidth: 5800, spawnMiniBoss: false,
          story: {
            ru: 'СПЕЦ-ВЫДАЧА: дробовик М-870! На кладбище замечены мутанты с вилами и 3 пульсирующих био-кокона — разнеси очаги!\nЗАДАНИЕ: УНИЧТОЖИТЬ 3 БИО-КОКОНА.',
            en: 'WEAPON TRIAL: M870 Shotgun! Pitchfork raiders guard 3 pulsing bio-cocoons in the cemetery — destroy them!\nMISSION: DESTROY 3 BIO-NESTS.'
          }
        })
      ];
    }

    // --- DAY 3: Armored Convoy + Moving Subway Train + FIRST BOSS (Riot Juggernaut)! ---
    if (d === 3) {
      return [
        makeM(0, {
          biome: 'suburbs', type: 'convoy', difficulty: 2, isNewThreat: true, mapX: 0.74, mapY: 0.26,
          target: 3100, meters: 45, reward: 1720, gems: 3, spawnRate: 0.96, maxAlive: 11, hpScale: 1.10,
          pool: ['walker', 'runner', 'hound_z', 'firefighter'], arenaWidth: 4100, spawnMiniBoss: true,
          story: {
            ru: 'КОНВОЙ + ПОЖАРНЫЕ-МУТАНТЫ: проведи бронефургон 45 метров! Заражённые пожарные в касках не горят и рубят топорами!\nЗАДАНИЕ: ПРОВЕСТИ БРОНЕФУРГОН (45 М).',
            en: 'CONVOY + FIREFIGHTER MUTANTS: Escort the armored van 45m! Infected firefighters resist fire and swing heavy axes!\nMISSION: ESCORT CONVOY VAN (45M).'
          }
        }),
        makeM(1, {
          biome: 'subway', type: 'subway_train', difficulty: 3, isNewThreat: true, mapX: 0.34, mapY: 0.65,
          target: 46, reward: 1800, gems: 4, spawnRate: 0.92, maxAlive: 11, hpScale: 1.10,
          pool: ['walker', 'runner', 'hound_z', 'leaper'], arenaWidth: 2200, spawnMiniBoss: true,
          story: {
            ru: 'НОВЫЙ РЕЖИМ — ПОЕЗД МЕТРО: грузовая платформа несётся сквозь туннель! Сбрасывай запрыгивающих с краёв гончих и бегунов 46 сек!\nЗАДАНИЕ: УДЕРЖАТЬ ПЛАТФОРМУ ПОЕЗДА (46 СЕК).',
            en: 'NEW MODE — SUBWAY TRAIN: Fight atop a speeding metro flatbed as zombies and hounds leap aboard from both ends for 46s!\nMISSION: HOLD MOVING TRAIN (46S).'
          }
        }),
        makeM(2, {
          biome: 'highway', type: 'boss', difficulty: 4, isNewThreat: true, mapX: 0.24, mapY: 0.27,
          target: 1, killQuota: 42, bossId: 'juggernaut', reward: 2450, gems: 12, spawnRate: 0.92, maxAlive: 11, hpScale: 1.10,
          pool: ['walker', 'runner', 'firefighter', 'raider'], arenaWidth: 5800,
          story: {
            ru: 'ПЕРВЫЙ БОСС — КОМАНДИР ОМОН Z: бронированный гигант с бетонным молотом перекрыл тюремный двор! Зачисти свиту и сокруши босса!\nЗАДАНИЕ: 42 ЗОМБИ + КОМАНДИР ОМОН Z.',
            en: 'FIRST BOSS — RIOT JUGGERNAUT: An EOD-armored mutant wielding a concrete rebar hammer blocks the prison yard!\nMISSION: 42 ZOMBIES + BOSS.'
          }
        })
      ];
    }

    // --- DAY 4: Night Blackout (AK-47 Trial) + Elite Hunt + Escort Victoria! ---
    if (d === 4) {
      return [
        makeM(0, {
          biome: 'downtown', type: 'blackout_hold', difficulty: 3, isNewThreat: true, trialWeapon: 'ak47', mapX: 0.24, mapY: 0.73,
          target: 45, reward: 1850, gems: 4, spawnRate: 0.86, maxAlive: 12, hpScale: 1.16,
          pool: ['walker', 'runner', 'screamer', 'raider', 'crawler'], arenaWidth: 5800, spawnMiniBoss: true,
          story: {
            ru: 'НОЧНОЕ ЗАТМЕНИЕ + ТЕСТ АК-47: район обесточен! Свети наствольным фонарём (комбо ×2) и сбивай Сирен-крикуний!\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ 45 СЕК.',
            en: 'BLACKOUT + AK-47 TRIAL: Power grid is dead! Sweep the dark with your gun-light (2x Combo) for 45s!\nMISSION: SURVIVE BLACKOUT 45S.'
          }
        }),
        makeM(1, {
          biome: 'industrial', type: 'hunt_elites', difficulty: 3, isNewThreat: true, mapX: 0.75, mapY: 0.73,
          target: 2, reward: 1920, gems: 4, spawnRate: 0.90, maxAlive: 11, hpScale: 1.16,
          pool: ['walker', 'hazmat', 'firefighter', 'scientist'], arenaWidth: 4200, spawnMiniBoss: false,
          story: {
            ru: 'ОХОТА НА ЭЛИТУ: в хим-лаборатории засели 2 особо опасных мини-босса и отряд химзащитников! Ликвидируй обе цели!\nЗАДАНИЕ: УНИЧТОЖИТЬ 2 ЭЛИТНЫХ МИНИ-БОССА.',
            en: 'ELITE HUNT: Track down and eliminate 2 marked mutant mini-bosses inside the bio-lab!\nMISSION: HUNT 2 ELITE TARGETS.'
          }
        }),
        makeM(2, {
          biome: 'suburbs', type: 'rescue', difficulty: 3, mapX: 0.74, mapY: 0.26,
          target: 3450, meters: 48, reward: 1880, gems: 4, spawnRate: 0.88, maxAlive: 11, hpScale: 1.16,
          pool: ['walker', 'runner', 'hound_z', 'raider'], arenaWidth: 4100, spawnMiniBoss: false,
          story: {
            ru: 'СПАСЕНИЕ РАЗВЕДЧИЦЫ: прикрой Викторию с данными лаборатории на пути 48 метров к точке эвакуации!\nЗАДАНИЕ: ПРОВЕСТИ ВЫЖИВШЕГО (48 М).',
            en: 'SURVIVOR ESCORT: Protect Victoria across 48 meters of overrun street to the extraction point!\nMISSION: ESCORT SURVIVOR (48M).'
          }
        })
      ];
    }

    // --- DAY 5: Vaccine Retrieval + Generator Defense + DAY 5 BOSS (Slaughterhouse Butcher)! ---
    if (d === 5) {
      return [
        makeM(0, {
          biome: 'suburbs', type: 'bio_retrieval', difficulty: 3, isNewThreat: true, mapX: 0.74, mapY: 0.26,
          target: 3, reward: 1980, gems: 4, spawnRate: 0.84, maxAlive: 12, hpScale: 1.24,
          pool: ['walker', 'runner', 'bucket', 'firefighter', 'exploder'], arenaWidth: 3750, spawnMiniBoss: true,
          story: {
            ru: 'СБОР ВАКЦИНЫ (ПО ОДНОМУ): среди орды вышли крепкие зомби с кастрюлями и подрывники! Доставляй био-кейсы по одному назад к точке сбора — после каждой сдачи глубже открывается следующий!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ 3 БИО-КЕЙСА.',
            en: 'VACCINE RELAY: Carry 3 vaccine cases one by one back to the drop zone — each delivery unlocks the next deeper case!\nMISSION: RELAY 3 BIO-CASES.'
          }
        }),
        makeM(1, {
          biome: 'industrial', type: 'defend', difficulty: 3, mapX: 0.75, mapY: 0.73,
          target: 45, reward: 1950, gems: 4, spawnRate: 0.86, maxAlive: 12, hpScale: 1.24,
          pool: ['walker', 'runner', 'scientist', 'exploder', 'raider', 'crawler'], arenaWidth: 5800, spawnMiniBoss: false,
          story: {
            ru: 'ОБОРОНА ГЕНЕРАТОРА: защити энергоблок связи от подрывников с динамитом и ползунов в течение 45 секунд!\nЗАДАНИЕ: ОБОРОНЯТЬ ГЕНЕРАТОР 45 СЕК.',
            en: 'DEFEND GENERATOR: Protect the comms generator from TNT exploders and crawlers for 45 seconds!\nMISSION: DEFEND GENERATOR 45S.'
          }
        }),
        makeM(2, {
          biome: 'highway', type: 'boss', difficulty: 5, isNewThreat: true, mapX: 0.24, mapY: 0.27,
          target: 1, killQuota: 54, bossId: 'butcher', reward: 2800, gems: 15, spawnRate: 0.86, maxAlive: 12, hpScale: 1.22,
          pool: ['walker', 'runner', 'bucket', 'firefighter', 'raider'], arenaWidth: 5800,
          story: {
            ru: 'БОСС ДНЯ 5 — МЯСНИК СКОТОБОЙНИ: чудовище в клёпаной железной маске с гигантским тесаком вышло на охоту!\nЗАДАНИЕ: УНИЧТОЖИТЬ 54 ЗОМБИ И МЯСНИКА.',
            en: 'DAY 5 BOSS — SLAUGHTERHOUSE BUTCHER: The iron-masked cleaver titan stalks the cellblock!\nMISSION: 54 ZOMBIES + BOSS.'
          }
        })
      ];
    }

    // --- DAYS 6–30: Strictly Unique Mission Modes Per Day + Bosses on Days 7, 9, 12, 15, 18, 21, 24, 27, 30! ---
    const bList = chap.biomes;
    const poolMain = d <= 8
      ? ['walker', 'runner', 'crawler', 'hound_z', 'scientist', 'firefighter', 'raider', 'hazmat', 'screamer', 'bucket', 'exploder']
      : (d <= 15
        ? ['walker', 'runner', 'crawler', 'hound_z', 'scientist', 'firefighter', 'raider', 'hazmat', 'screamer', 'leaper', 'bucket', 'spitter', 'exploder', 'riot']
        : ['walker', 'runner', 'crawler', 'hound_z', 'scientist', 'firefighter', 'raider', 'hazmat', 'screamer', 'leaper', 'bucket', 'spitter', 'exploder', 'riot', 'tank']);

    const bossSchedule = {
      7: 'fire_chief',
      9: 'matriarch',
      12: 'warden',
      15: 'general_z',
      18: 'alpha_butcher',
      21: 'juggernaut',
      24: 'colossus',
      27: 'general_z',
      30: 'overlord'
    };
    const bossId = bossSchedule[d] || null;
    const numRegularPins = bossId ? 2 : ((d % 3 === 0) ? 4 : 3);
    const missions = [];

    // Ordered rotation of ALL 11 distinct non-boss mission modes — guarantees ZERO duplicate modes on the same day!
    const allDistinctModes = [
      'bio_retrieval', 'subway_train', 'convoy', 'blackout_hold',
      'purge_nests', 'hunt_elites', 'rescue', 'defend', 'reach', 'blitz', 'kills'
    ];
    const startOffset = (d * 3) % allDistinctModes.length;

    for (let slot = 0; slot < numRegularPins; slot++) {
      const mType = allDistinctModes[(startOffset + slot * 2) % allDistinctModes.length];
      const biome = (mType === 'subway_train') ? 'subway' : bList[(d + slot) % bList.length];

      if (mType === 'bio_retrieval') {
        const cases = d >= 16 ? 4 : 3;
        missions.push(makeM(slot, {
          biome: biome, type: 'bio_retrieval', difficulty: Math.min(5, 3 + Math.floor(d / 8)),
          target: cases, reward: Math.round(baseCash * 1.18), gems: d >= 12 ? 2 : 1,
          spawnRate: Math.max(0.38, 0.86 - d * 0.014), maxAlive: Math.min(22, 11 + Math.floor(d * 0.40)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 3400 + cases * 320, spawnMiniBoss: true,
          story: {
            ru: (TRIAL_SCHEDULE[d + '_' + slot] ? 'ТЕСТ ОРУЖИЯ! ' : '') + 'СБОР ВАКЦИНЫ (ПО ОДНОМУ): прорывайся вглубь улицы, забирай био-контейнер, возвращай его на точку сбора и иди ещё дальше за следующим!\nЗАДАНИЕ: ВЫНЕСТИ ПО ОЧЕРЕДИ ' + cases + ' БИО-КЕЙСА.',
            en: 'VACCINE RELAY: Fight deep into the sector and carry ' + cases + ' bio-cases one by one back to extraction!'
          }
        }));
      } else if (mType === 'subway_train') {
        const secs = Math.min(64, 44 + Math.floor(d * 0.65));
        missions.push(makeM(slot, {
          biome: 'subway', type: 'subway_train', difficulty: Math.min(5, 3 + Math.floor(d / 8)),
          mapX: chap.anchors[bList[slot % bList.length]][0].x,
          mapY: chap.anchors[bList[slot % bList.length]][0].y,
          target: secs, reward: Math.round(baseCash * 1.20), gems: 2,
          spawnRate: Math.max(0.38, 0.84 - d * 0.014), maxAlive: Math.min(21, 11 + Math.floor(d * 0.36)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 2200, spawnMiniBoss: true,
          story: {
            ru: 'ПОЕЗД МЕТРО В ДВИЖЕНИИ: состав мчится сквозь туннель — сражайся на крышах длинных сцепленных вагонов метро ' + secs + ' сек!\nЗАДАНИЕ: УДЕРЖАТЬ СОСТАВ МЕТРО (' + secs + ' СЕК).',
            en: 'MOVING SUBWAY TRAIN: Fight across the roofs of coupled speeding metro cars for ' + secs + ' seconds!'
          }
        }));
      } else if (mType === 'kills' || mType === 'blitz') {
        const isBlitz = (mType === 'blitz');
        const goal = Math.min(145, (isBlitz ? 48 : 38) + Math.floor(d * 3.1) + slot * 5);
        missions.push(makeM(slot, {
          biome: biome, type: mType, difficulty: Math.min(5, (isBlitz ? 3 : 2) + Math.floor(d / 7)),
          target: goal, reward: Math.round(baseCash * (isBlitz ? 1.15 : 1.0)), gems: (isBlitz || d >= 14) ? 2 : 1,
          spawnRate: Math.max(0.35, (isBlitz ? 0.76 : 0.88) - d * 0.015), maxAlive: Math.min(24, (isBlitz ? 13 : 11) + Math.floor(d * 0.42)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 4600, spawnMiniBoss: true,
          story: isBlitz
            ? {
                ru: 'ШТУРМ ОРДЫ: лавинный прорыв мутантов и двух мини-боссов! Используй интерактивные объекты улицы и зачисти ' + goal + ' заражённых!\nЗАДАНИЕ: ШТУРМ (' + goal + ' МУТАНТОВ).',
                en: 'HORDE BLITZ: High-intensity mutant wave assault! Eliminate ' + goal + ' infected!'
              }
            : {
                ru: (TRIAL_SCHEDULE[d + '_' + slot] ? 'ТЕСТ ОРУЖИЯ НА МИССИЮ! ' : '') + 'Плотная орда заняла сектор. Свободно маневрируй и уничтожь всех врагов!\nЗАДАНИЕ: УНИЧТОЖИТЬ ' + goal + ' ЗОМБИ.',
                en: 'Infected swarm the sector. Clear out ' + goal + ' zombies!'
              }
        }));
      } else if (mType === 'convoy') {
        const meters = Math.round(50 + d * 3.8 + slot * 5);
        const pxDist = meters * 68;
        missions.push(makeM(slot, {
          biome: biome, type: 'convoy', difficulty: Math.min(5, 3 + Math.floor(d / 7)),
          target: pxDist, meters: meters, reward: Math.round(baseCash * 1.22), gems: 2,
          spawnRate: Math.max(0.38, 0.86 - d * 0.014), maxAlive: Math.min(22, 11 + Math.floor(d * 0.40)),
          hpScale: baseHp, pool: poolMain, arenaWidth: Math.max(4200, pxDist + 650),
          story: {
            ru: 'КОНВОЙ БРОНЕФУРГОНА: расчищай дорогу перед тараном фургона и прикрывай корму ' + meters + ' метров до блокпоста!\nЗАДАНИЕ: ПРОВЕСТИ ФУРГОН (' + meters + ' М).',
            en: 'ARMORED CONVOY: Clear the street ahead of the survivor van for ' + meters + ' meters!'
          }
        }));
      } else if (mType === 'blackout_hold') {
        const secs = Math.min(70, 42 + Math.floor(d * 0.9));
        missions.push(makeM(slot, {
          biome: biome, type: 'blackout_hold', difficulty: Math.min(5, 3 + Math.floor(d / 7)),
          target: secs, reward: Math.round(baseCash * 1.18), gems: 2,
          spawnRate: Math.max(0.38, 0.84 - d * 0.014), maxAlive: Math.min(22, 11 + Math.floor(d * 0.40)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 4600,
          story: {
            ru: 'НОЧНОЕ ЗАТМЕНИЕ: квартал обесточен! Сражайся при свете наствольного фонаря (двойной набор комбо) ' + secs + ' секунд!\nЗАДАНИЕ: ВЫСТОЯТЬ ВО ТЬМЕ (' + secs + ' СЕК).',
            en: 'BLACKOUT HOLD: Fight in pitch darkness with your tactical gun flashlight (2x Combo) for ' + secs + 's!'
          }
        }));
      } else if (mType === 'reach' || mType === 'rescue') {
        const meters = Math.round(52 + d * 4.6 + slot * 6);
        const pxDist = meters * 72;
        missions.push(makeM(slot, {
          biome: biome, type: mType, difficulty: Math.min(5, 2 + Math.floor(d / 6)),
          target: pxDist, meters: meters, reward: Math.round(baseCash * 1.15), gems: d >= 10 ? 2 : 1,
          spawnRate: Math.max(0.38, 0.86 - d * 0.015), maxAlive: Math.min(22, 11 + Math.floor(d * 0.40)),
          hpScale: +(baseHp * 1.04).toFixed(2), pool: poolMain, arenaWidth: pxDist + 620,
          story: mType === 'rescue'
            ? {
                ru: 'Проведи выжившего через ' + meters + ' метров заражённого района до точки эвакуации!\nЗАДАНИЕ: КОНВОЙ ВЫЖИВШЕГО (' + meters + ' М).',
                en: 'Escort the survivor ' + meters + ' meters to extraction!'
              }
            : {
                ru: (TRIAL_SCHEDULE[d + '_' + slot] ? 'ТЕСТ ОРУЖИЯ НА МИССИЮ! ' : '') + 'Дальний боевой прорыв через заслоны мутантов к маяку эвакуации!\nЗАДАНИЕ: ПРОРВАТЬСЯ НА ' + meters + ' МЕТРОВ.',
                en: 'Break through ' + meters + ' meters of undead roadblocks to extraction!'
              }
        }));
      } else if (mType === 'purge_nests') {
        const nests = Math.min(6, 3 + Math.floor(d / 8));
        missions.push(makeM(slot, {
          biome: biome, type: 'purge_nests', difficulty: Math.min(5, 3 + Math.floor(d / 8)),
          target: nests, reward: Math.round(baseCash * 1.16), gems: d >= 12 ? 2 : 1,
          spawnRate: Math.max(0.42, 0.90 - d * 0.015), maxAlive: Math.min(21, 10 + Math.floor(d * 0.38)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 3800 + nests * 320,
          story: {
            ru: (TRIAL_SCHEDULE[d + '_' + slot] ? 'ТЕСТ ОРУЖИЯ НА МИССИЮ! ' : '') + 'Продвигайся по району и уничтожь ' + nests + ' пульсирующих био-кокона вируса!\nЗАДАНИЕ: УНИЧТОЖИТЬ ' + nests + ' БИО-КОКОНА.',
            en: 'Advance through the sector and destroy ' + nests + ' pulsing viral bio-nests!'
          }
        }));
      } else if (mType === 'hunt_elites') {
        const elites = Math.min(4, 2 + Math.floor(d / 10));
        missions.push(makeM(slot, {
          biome: biome, type: 'hunt_elites', difficulty: Math.min(5, 3 + Math.floor(d / 8)),
          target: elites, reward: Math.round(baseCash * 1.22), gems: 2,
          spawnRate: Math.max(0.42, 0.92 - d * 0.015), maxAlive: Math.min(20, 10 + Math.floor(d * 0.36)),
          hpScale: baseHp, pool: poolMain, arenaWidth: 3800, spawnMiniBoss: false,
          story: {
            ru: 'В секторе замечены ' + elites + ' особо опасных мини-босса с меткой цели! Ликвидируй каждого!\nЗАДАНИЕ: ОХОТА НА ЭЛИТУ (' + elites + ' ЦЕЛИ).',
            en: 'Hunt down and eliminate ' + elites + ' marked Elite Mini-Bosses!'
          }
        }));
      } else {
        const secs = Math.min(72, 42 + Math.floor(d * 1.0));
        missions.push(makeM(slot, {
          biome: biome, type: mType, difficulty: Math.min(5, 3 + Math.floor(d / 9)),
          target: secs, reward: Math.round(baseCash * 1.14), gems: d >= 15 ? 2 : 1,
          spawnRate: Math.max(0.40, 0.85 - d * 0.015), maxAlive: Math.min(22, 11 + Math.floor(d * 0.40)),
          hpScale: +(baseHp * 1.05).toFixed(2), pool: poolMain, arenaWidth: 3600,
          story: {
            ru: 'Защити энергогенератор от волн заражённых в течение ' + secs + ' секунд!\nЗАДАНИЕ: ОБОРОНА ГЕНЕРАТОРА (' + secs + ' СЕК).',
            en: 'Defend the power generator for ' + secs + ' seconds!'
          }
        }));
      }
    }

    if (bossId && BOSSES[bossId]) {
      const bBiome = d === 30 ? 'quarantine' : bList[(d + 3) % bList.length];
      const bQuota = Math.min(140, Math.round(42 + d * 3.1));
      missions.push(makeM(missions.length, {
        biome: bBiome, type: 'boss', difficulty: 5, isNewThreat: true,
        target: 1, killQuota: bQuota, bossId: bossId,
        reward: Math.round(baseCash * 1.55) + Math.round((BOSSES[bossId].reward || 2500) * 0.35),
        gems: BOSSES[bossId].gems || 8,
        spawnRate: Math.max(0.42, 0.90 - d * 0.014),
        maxAlive: Math.min(20, 11 + Math.floor(d * 0.34)),
        hpScale: +(baseHp * 1.05).toFixed(2),
        pool: poolMain, arenaWidth: 5800, allowSurge: false,
        story: {
          ru: 'БОСС СЕКТОРА: крупная орда мутантов и их гигантский вожак! Зачисти ' + bQuota + ' заражённых и сокруши босса!\nЗАДАНИЕ: ' + bQuota + ' ЗОМБИ + БОСС.',
          en: 'SECTOR BOSS: Clear ' + bQuota + ' infected and defeat the mutant warlord!'
        }
      }));
    }

    return missions;
  }

  global.GameData = {
    WEAPON_SVGS: WEAPON_SVGS,
    WEAPONS: WEAPONS,
    WEAPON_MAP: WEAPON_MAP,
    STAGE_TITLES: STAGE_TITLES,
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
      medkit: 450,
      grenade: 550,
      turret: 1800,
      mechCore: 6500,
      airstrike: 2600,
      shieldPotion: 1350,
      ammoPack: 1400,
      cyberDog: 9500
    }
  };
})(window);
