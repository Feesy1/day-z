# Архитектура проекта и Game System Map

> Актуально для проекта **«День Z» (`Z-Day: Last Stand`)**.
> Формат сборки: чистый HTML5 Canvas + WebGL + CSS + классические модульные JS-скрипты без сборщика (мгновенная работа локально и на CDN Яндекс Игр / GitHub Pages).

---

## 1. Актуальная модульная архитектура проекта (`v18`)

| Модуль / Группа | Строк | Зона ответственности | Статус |
|---|---:|---|---|
| `index.html` + `css/style.css` | 784 + 2290 | Разметка экранов, комикс-стили, мобильная и десктопная вёрстка | Модульно |
| `js/i18n.js` | ~470 | Полная локализация RU / EN (`День Z` / `Z-Day: Last Stand`) | Изолирован |
| `js/core/events.js`, `js/yandex.js`, `js/save.js` | ~900 | `EventBus`, Yandex Games SDK v2, сохранения, прогресс и слоты | Модульно |
| `js/data.js`, `js/audio.js` | ~1700 | Единый реестр статов (24 пушки, бойцы, враги, боссы, 30 дней) и звук | SSOT |
| `js/systems/*.js` (`player`, `weapons`, `enemies`, `combat`, `props`, `vfx`) | 6 файлов | Вся боевая логика, физика, спавн, пропы, частицы и всплывающие тексты | Модульно |
| `js/render/spine_webgl.js` + `zd_puppet.js` + `weapons_art.js` + `world_map.js` | 4 файла | Единый WebGL-рендер модульных персонажей, пушек в руках и карты города | Оптимизирован |
| `js/render/assets_loader.js`, `stage_bg.js`, `entities_pass.js`, `combat_vfx_pass.js` + `js/renderer.js` | 5 файлов (`232–1066` строк) | Загрузка ассетов, фоны/свет/погода, пропы/оверлеи, боевые VFX и координатор кадра | Разделён (`v18`) |
| `js/ui.js` + `js/ui/ui_hud.js`, `ui_map.js`, `ui_armory.js`, `ui_modals.js` | 5 файлов (`327–699` строк) | Ядро экранов, боевой HUD, карта/брифинг, арсенал/прокачка и все модалки | Разделён (`v18`) |
| `js/engine.js` + `js/main.js` | 550 + 390 | Координатор цикла миссии, мультитач-ввод и ограничитель 60 FPS на смартфонах | Модульно |

### Текущая карта связей и узкое горлышко (AS-IS)

```mermaid
flowchart TD
    Main["main.js (Bootstrap + Input + RAF)"] --> Engine["engine.js (1519 строк — GOD OBJECT)"]
    Main --> Renderer["renderer.js (913 строк)"]
    Main --> UI["ui.js (835 строк)"]
    Main --> Yandex["yandex.js"]

    Engine -->|"прямые вызовы"| Audio["audio.js"]
    Engine -->|"прямые мутации state.ammo/medkits!"| Save["save.js"]
    Engine -->|"GameplayAPI"| Yandex
    Engine -->|"колбэки onHud/onEnd/onBanner"| UI

    Renderer -->|"читает внутренние массивы"| Engine
    Renderer -->|"читает survivor"| Save
    UI -->|"читает внутренние поля"| Engine
    UI -->|"покупки/сейвы"| Save
    UI -->|"реклама"| Yandex
    Save -->|"cloud sync"| Yandex
    Data["data.js (SSOT конфиги)"] --> Engine
    Data --> Save
    Data --> UI
    Data --> Renderer
```

**Главные точки риска в текущей схеме:**
1. **`engine.js` знает обо всём** — изменение логики оружия, врага или расходника легко задевает спавн, сохранения или HUD.
2. **Прямая мутация `SaveManager.state.ammo` в `startMission()` (`engine.js:129-135`):** при закрытии вкладки в середине боя патроны из магазинов теряются.
3. **Нет единого `EventBus`:** аудио, VFX, достижения, HUD и комбо вызываются вручную в десятках мест внутри `engine.js`.

---

## 2. Целевая модульная архитектура (TO-BE, адаптирована под HTML5 без лишнего бойлерплейта)

Адаптируем 12 областей под чистую структуру `js/` (каждый модуль <= 350–450 строк, единая точка истины, общение через `EventBus`, без ненужных пустых классов-обёрток):

| Область | Реальные модули в `js/` | Независимость и роль |
|---|---|---|
| **1. Core** | `core/events.js`, `core/gameState.js`, `main.js` | `EventBus` (pub/sub), жизненный цикл сцен (`loading/menu/map/armory/combat/pause/result`), игровой цикл с фиксированным/ограниченным `dt`. |
| **2. Input & Player** | `systems/input.js`, `systems/player.js` | Единый контроллер ввода (ПК + мобильный мультитач), физика 2.5D-движения, рывок, HP, урон, смерть, воскрешение, режим Экзо-Меха. |
| **3. Weapons** | `data/weapons.js` (SSOT), `systems/weapons.js` | Единая конфигурация всех 14 пушек (статы + аудио-профиль + VFX-профиль + геометрия ствола в руках), переключение, темп, перезарядка, отдача, баллистика/лучи/ближний бой. Магазины локальны для сессии (не ломают сейв при закрытии вкладки!). |
| **4. Enemies** | `data/enemies.js` (SSOT), `systems/enemies.js`, `systems/spawner.js` | Реестр 7+ врагов и 4 боссов, фабрика спавна, волновой контроллер, AI-поведения (обычные, бегуны, прыгуны, щитоносцы, плевуны, подрывники, фазы боссов). |
| **5. Combat** | `systems/combat.js` | Централизованный расчёт урона, криты, направленная броня/щит, стихийные статусы (огонь/лёд/шок), детекция попаданий с адаптивной 2.5D-коррекцией, взрывы, `hitstop`. |
| **6. Progression** | `save.js` + `data/progression.js` | Валюты (`$` + `💎`), XP/уровни игрока, разблокировка пушек/бойцов, апгрейды, бонус за сохранённое HP, достижения, ежедневные награды, безопасное монотонное облачное слияние. |
| **7. Levels** | `data/levels.js` (SSOT), `systems/missions.js` | 20 дней + Endless, биомы, задачи (Зачистка, Оборона, Прорыв, Защита объекта, Спасение, Босс), масштабирование сложности и наград. |
| **8. Audio** | `audio/sfx.js`, `audio/music.js` | Web Audio микшер с `DynamicsCompressorNode`, лимит полифонии (нет звукового хаоса), отдельные профили для всех 14 пушек и всех типов врагов, музыка на точном Web Audio lookahead-таймере (меню / бой / босс). |
| **9. Animation** | `render/animator.js` | Стейт-машина анимаций (`idle`, `run`, `shoot`, `reload`, `hit`, `attack`, `death`), модульное крепление активного оружия к рукам героя, плавные переходы и направления. |
| **10. Visual Effects** | `render/vfx.js`, `render/renderer.js` | Единый пул эффектов с жёсткими лимитами (частицы, гильзы, декали, осколки, молнии, взмахи, вспышки), pre-baked тинты вместо `ctx.filter`, кросс-браузерный полифил `roundRect`. |
| **11. UI** | `ui/hud.js`, `ui/map.js`, `ui/armory.js`, `ui/modals.js` | Декомпозированный UI, подписанный на `EventBus` (обновляется по событиям, а не поллингом), адаптация под портрет/ландшафт и Sticky-баннеры. |
| **12. Yandex Games** | `platform/yandex.js` | SDK v2, Loading/Gameplay API, автопауза, реклама, монотонное облако, **Leaderboards** для Endless. |

---

## 3. Game System Maps (Целевые потоки данных и событий)

### 3.1. Боевой контур (Combat Loop)

```mermaid
flowchart TD
    Input["Input System (Keyboard / Mouse / Touch)"] --> Player["Player Controller (2.5D Move, Dash, Mech)"]
    Player --> State["Game State (Running / Paused / Hitstop)"]
    State --> Weapons["Weapon System (Slot, Ammo, Reload, FireRate)"]
    Weapons -->|"emit: weapon:fired"| Bus(("EventBus"))
    Weapons --> Projectiles["Projectile / Ray / Melee Hitbox"]
    Projectiles --> Combat["Combat System (Damage, Crit, Shield, Burn/Freeze)"]
    Combat -->|"emit: combat:hit / combat:kill"| Bus
    Combat --> Enemies["Enemy System (HP, Armor, Stagger, AI, Death)"]
    Enemies -->|"emit: enemy:attack / boss:phase"| Bus

    Bus --> Anim["Animation System (Recoil, Flash, Death)"]
    Bus --> Audio["Audio Mixer (SFX + Polyphony Limit)"]
    Bus --> VFX["VFX Pool (Muzzle, Blood, Explosion, Decals)"]
    Bus --> HUD["UI HUD (HP, Ammo, Combo, Mech Bar)"]
    Bus --> Prog["Progression (Loot, XP, Achievements)"]
```

### 3.2. Контур единого источника данных оружия (Weapon SSOT)

```mermaid
flowchart LR
    WData["data/weapons.js (Единый реестр 14 пушек)"] --> Stats["Combat Stats (DMG, Rate, Mag, Reload, Pierce, Spread, Knockback)"]
    WData --> Role["Element & Role (Laser, Burn, Cryo, Tesla, AoE, Melee)"]
    WData --> Visual["Visual Profile (Held Weapon Socket, Tracer, Muzzle Color, SVG Icon)"]
    WData --> AudioP["Audio Profile (Shot Preset, Pitch, Tail, Reload Preset)"]
    WData --> Econ["Economy Profile (Price, Currency, Upgrade Curve, Ammo Pack)"]

    Stats --> CombatSys["systems/combat.js & systems/weapons.js"]
    Role --> CombatSys
    Visual --> RenderSys["render/renderer.js & ui/armory.js"]
    AudioP --> AudioSys["audio/sfx.js"]
    Econ --> SaveSys["save.js & ui/armory.js"]
```

### 3.3. Контур уровня, волн и прогрессии

```mermaid
flowchart TD
    LevelCfg["data/levels.js (20 Days + Endless Config)"] --> MissionMgr["systems/missions.js (Objective Tracker)"]
    LevelCfg --> Spawner["systems/spawner.js (Wave Pacing & Pool)"]
    Spawner --> Enemies["systems/enemies.js (Scaling HP / Armor / Bosses)"]
    Enemies -->|"enemy:killed"| MissionMgr
    Enemies -->|"enemy:killed"| Loot["Loot & Pickups ($, 💎, Ammo, HP)"]
    MissionMgr -->|"mission:completed"| Rewards["Rewards Calculator (Base + Loot + HP Bonus + Stars + XP)"]
    Rewards --> Save["save.js (Monotonic Merge + Cloud Sync)"]
    Save --> Armory["ui/armory.js (Unlocks & Upgrades)"]
    Save --> YandexLB["platform/yandex.js (Cloud Save + Leaderboards)"]
```

---

## 4. Общие данные, зоны конфликтов и радиус влияния изменений

| Зона / Общие данные | Какие системы читают/пишут | Потенциальный конфликт | Правило безопасности |
|---|---|---|---|
| **Боезапас (`ammo`) и расходники** | `save.js`, `engine.js`, `ui.js` | Сейчас `engine.js` списывает магазины прямо из `save.state.ammo` при старте — закрытие вкладки сжигает патроны | Хранить `sessionMag` отдельно и списывать из `save.state.ammo` **только в момент реального выстрела/перезарядки** |
| **Параметры оружия (`WEAPONS`)** | `data.js`, `engine.js`, `renderer.js`, `audio.js`, `ui.js` | Рассинхрон описания, урона, звука и визуала (пример: RPG описан как «гроза боссов», но имеет 173 Sust. DPS) | Все 5 аспектов (статы, роль, визуал, звук, экономика) задаются и проверяются через `WEAPON_AND_ENEMY_MATRICES.md` |
| **Координаты полосы улицы (`laneTop/laneBottom`)** | `engine.js`, `renderer.js`, `main.js`, `css/style.css` | На высоких экранах (1440p) полоса становится >200px, и пули могут промахиваться по Y; на мобилках тач-кнопки перекрывают нижнюю полосу | Ограничить высоту игровой полосы `clamp(56px, h * 0.12, 96px)` и привязать к `groundY` фона + высоте HUD |
| **Состояние паузы и рекламы (`paused`, `adActive`)** | `yandex.js`, `main.js`, `engine.js`, `audio.js`, `ui.js` | Двойной вызов `resume` при `focus` во время рекламы или незакрытый `GameplayAPI.start()` | Единый стек причин паузы `pauseReasons = new Set(['user', 'ad', 'blur', 'visibility'])`: игра и звук возобновляются только когда `Set` пуст |
| **Облачные сохранения** | `yandex.js`, `save.js` | Перезапись прогресса при разнице системных часов (`updatedAt`) | Перейти на **монотонное слияние** (`max` по уровню/дням/звёздам, объединение купленных пушек и бойцов) |
