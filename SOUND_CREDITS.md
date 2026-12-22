# Звук боя

В версии v73 выстрелы и попадания собраны из полевых записей и шумов с лицензией [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Монтаж, синтез низких частот, пространственные отражения, динамическая обработка и сведение выполнены для «Дня Z». В игру входят готовые короткие MP3. Игра читает их локально.

## Исходники

- Выстрелы из [The Free Firearm Sound Effects Library, Still North Media](https://github.com/PanderMusubi/sound-effects-library-weapons). Использована [подготовленная библиотека с таблицей дублей](https://github.com/petroulacl/fps-asset-kit/tree/a19b7458a593598211c95ec46ef4eb4b6d1f94d7/sfx/firearm_sfx/Prepared%20SFX%20Library). Дубли A_42P, B_24P, C_28P, C_31P, D_32P, G_31P, K_22P, N_30P, O_21P, P_30P, U_14P, V_27P, W_29P, X_39P.
- Удары и механика из [Impact Sounds](https://kenney.nl/assets/impact-sounds), [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) и [RPG Audio](https://kenney.nl/assets/rpg-audio) от Kenney. Использованы звуки impactPlate, impactPunch, impactSoft, impactWood, impactTin, impactGlass, impactMetal, explosionCrunch и clothBelt2.
- Шумы ткани и влажные удары из [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) от artisticdude. Использованы cloth-heavy и slime2–7.
- Звуки ударов из [37 Hits / Punches](https://opengameart.org/content/37-hitspunches) от qubodup, файлы hit01, hit03, hit05, hit07, hit09.
- Шаг по грязи mud02 от [TinyWorlds](https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud).

Для шумов использован [каталог исходных записей с указанием авторов и лицензий](https://github.com/Mcamento8/open-game-sfx-index/blob/34bbe8b525b5ceff3804915ea745532af11f6055/SOURCES.md).

## Область применения

Новый микс охватывает gun_pistol, gun_deagle, gun_uzi, gun_mp5, gun_m4a1, gun_ak47 с двумя дополнительными вариантами, gun_scar, gun_m249, gun_minigun, gun_shotgun, gun_doublebarrel, gun_spas12, gun_sniper, hit_flesh_0–3, zombie_kill_0–4, kill_crit, armor_hit, armor_break, pot_clang и body_land.

Старый скрипт `tools/generate_studio_sfx.py` создаёт синтетические версии ряда этих звуков. Его запуск поверх готовой библиотеки заменит часть полевых записей.

## Обновление звука v81

Игра различает 23 вида оружия, 8 групп перезарядки и 5 действий в интерфейсе. Выстрелы переработаны на основе записей v73. Смена оружия, щелчок пустого магазина, возврат затвора, гильзы, шаги, рывок и подбор предметов звучат при соответствующих событиях. Для бензопилы, огнемёта и криопушки использованы непрерывные петли.

В сборках Яндекс Игр и VK новые эффекты состоят из собственного синтеза и записей CC0, указанных выше. Дополнительные исходники из тех же наборов Kenney включают impactMetal, impactGlass и impactWood. Звуки Плевальщика в этих сборках сделаны отдельно из slime2–7, mud02, механических щелчков, фильтрованного шума и синтезированных пузырьков. Банк звуков доступен локально без обращения к внешнему сервису.
