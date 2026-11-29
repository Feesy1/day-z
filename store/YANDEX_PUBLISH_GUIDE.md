# Инструкция по публикации «День Z» (`Z-Day: Last Stand`) на Яндекс Игры

## 1. Файлы для загрузки в Консоль Яндекс Игр (`https://games.yandex.ru/console/`)

- **Архив с игрой (Черновик -> Файл с исходным кодом):**
  - `C:\Users\peter\.gemini\antigravity\scratch\dead-journal-yandex.zip` (размер `~27.8 МБ`, `index.html` в корне, без папки `store`/`docs`/`tools`, без чит-кнопки `ТЕСТ` и без гача-кейсов).
- **Иконка (`512×512 PNG`, без текста):**
  - `store/yandex_icon_512x512.png`
- **Обложка (`800×470 JPG` / `1920×1080 JPG`, без текста):**
  - `store/yandex_cover_800x470.jpg` (и широкоформатная `store/yandex_cover_1920x1080.jpg`)
- **Скриншоты для карточки (папка `store/screenshots/`):**
  - Десктоп (`1920×1080`): `pc_01_boss_combat_1920x1080.jpg` .. `pc_05_subway_train_1920x1080.jpg`
  - Мобильные (`1280×720`): `mobile_01_combat_1280x720.jpg`, `mobile_02_armory_1280x720.jpg`

---

## 2. Настройки черновика в Консоли

- **Ориентация экрана:** Горизонтальная (`Landscape`) — поддерживаются ПК, планшеты и смартфоны (`iOS` / `Android`).
- **Поддерживаемые языки:** Русский (`RU`) и Английский (`EN`).
- **Возрастной рейтинг:** `12+` (или `16+` из-за мультяшных сражений с зомби).
- **Категории / Теги (до 2 основных категорий):** `Экшен` (`Action`), `Шутеры` (`Shooters`); теги: `Зомби`, `Выживание`, `Оружие`, `Аркады`, `Боссы`.
- **Облачные сохранения:** Включены (игра использует `player.getData()` / `player.setData()` с защитой от отката прогресса).
- **Лидерборд (Раздел «Лидерборды» в консоли):**
  - Создай таблицу лидеров с техническим именем: **`endless_survival`**
  - Название (RU): `Арена выживания (Волны)`
  - Название (EN): `Endless Survival`
  - Тип: `Числовой` (`Numeric`), сортировка по убыванию (`Больше — лучше`).

---

## 3. Готовые тексты карточки — РУССКИЙ (`RU`)

### Название
`День Z`

### Краткое описание (SEO, до 150 символов)
Динамичный 2D зомби-шутер с сюжетом-комиксом на 30 дней, 23 видами оружия, битвами на крышах поездов метро, опасными боссами и ареной выживания!

### Описание игры
Вирус «Штамм Z-0» превратил мегаполис в смертельную зону карантина! После обрушения моста в Час Нуль тебе предстоит пробиться через 30 дней сюжетной кампании в трёх районах города, собрать отряд выживших и уничтожить Пациента Ноль — чудовищного Бегемота Z-0.

Особенности игры:
• 30 сюжетных дней и иллюстрированная книжка-комикс с досье каждого нового мутанта и босса.
• Разнообразные миссии: зачистка улиц, ночные рейды с фонариком во тьме, сражения на крышах мчащихся поездов метро, сопровождение бронефургона и сжигание био-коконов.
• 23 вида оружия с 5 уровнями прокачки: от пистолетов, дробовиков, катаны и АК-47 до огнемёта, крио-пушки, минигана «Вулкан», светового клинка и рельсотрона!
• 3 уникальных героя (Алекс, медик Виктория, коммандос Виктор) и верный напарник Кибер-Пёс.
• Бесконечные улицы без тупиков и тактический рывок сквозь орду — не дай стае зажать себя в кольцо!
• Режим «Выживание (Волны ∞)» с таблицей рекордов лучших бойцов.

### Как играть
Задача — выполнять боевые задания на карте города, улучшать арсенал и выживать под натиском волн заражённых.

Управление на ПК:
• A / D или Стрелки влево/вправо — движение по улице
• Пробел или Левая кнопка мыши — стрельба / удар
• Shift или F — тактический рывок сквозь толпу зомби
• 1, 2, 3, 4 или Q / E — смена оружия
• R — перезарядка
• Esc или P — пауза

Управление на смартфоне и планшете:
• Кнопки со стрелками слева — движение
• Красная кнопка прицела справа — огонь
• Кнопка с молнией — тактический рывок
• Кнопка барабана — перезарядка, иконки оружия сверху — смена ствола

---

## 4. Готовые тексты карточки — ENGLISH (`EN`)

### Title
`Z-Day: Last Stand`

### Short Description (SEO)
Action-packed 2D comic zombie shooter! Fight through a 30-day story campaign, upgrade 23 weapons, battle giant bosses, and conquer Endless Waves!

### Full Description
The Z-0 plague has turned the city into a deadly quarantine zone! After the collapse of the Quarantine Bridge at Hour Zero, fight your way across 30 story days spanning three city sectors, rescue fellow survivors, and defeat Patient Zero — the colossal Behemoth Z-0.

Features:
• 30-Day Story Campaign presented as an illustrated hardcover comic book with tactical mutant dossiers.
• Varied mission types: street blitzes, pitch-black flashlight blackouts, rooftop battles aboard speeding metro trains, armored convoy escorts, and hive purges.
• 23 weapons with 5 upgrade tiers: pistols, shotguns, steel katana, AK-47, flamethrower, cryo cannon, M134 rotary minigun, plasma saber, and Titan railgun!
• 3 playable heroes (Alex, Medic Victoria, Commando Viktor) plus a loyal Cyber-Hound companion.
• Infinite left-right arenas and a Tactical Dash to break through surrounding zombie packs!
• Endless Wave Survival mode with global leaderboards.

### How to Play
Complete sequential story missions across the city map, upgrade your weapons and armor in the Weapons Shop, and survive escalating zombie waves.

PC Controls:
• A / D or Left/Right Arrows — Move
• Space or Left Mouse Click — Shoot / Melee Attack
• Shift or F — Tactical Dash through zombies
• 1–4 or Q / E — Switch weapons
• R — Reload
• Esc or P — Pause

Mobile / Touch Controls:
• Left/Right arrows — Move
• Red reticle button — Fire
• Lightning bolt button — Tactical Dash
• Cylinder button — Reload, tap weapon slots to switch guns
