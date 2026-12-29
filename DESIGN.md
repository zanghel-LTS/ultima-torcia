# Ultima torcia / Last Torch: design, version 3

**Question to answer:** is it fun to choose between going deeper and turning back?

**What changed after the first playtest:** more exploration, more combat, no strict step counting, a character sheet, an inventory, and an inked, dreamlike look in place of pixels.

## Rules
| Topic | Rule |
|---|---|
| Goal | Four worlds, one beneath the other. Beat the sleeping king, take the crown (500 gold), walk back to the door |
| Endings | Out with the crown; out without it, keeping the gold; dead, losing everything |
| Torch | A mood, not a countdown: five flames of 80 steps each, day slowly turning to night. Fights cost nothing. When it is out you see less far and shadows come; darkness itself does no damage |
| Pressure | Health, supplies, and new monsters that drift in every 80 steps |
| Fight | The enemy's next move and its damage are shown. Attack, defend (a quarter of the damage, builds focus), special blow (needs full focus, depends on the weapon), item, flee |
| Growing | Experience from fights. Each level: +4 health and one point in Might, Guard or Agility |
| Equipment | One weapon of 5, one clothing of 4, one charm of 5. Backpack of 10; equal supplies share a slot |
| Gold | It is the score, but only if carried out alive. It is also money: each purchase trades score for strength |
| Merchants | One in every world. They sell supplies and equipment, buy things back at a third of the price, and each teaches one lesson (an ability point) that costs 60 gold, then 30 more each time |
| Character sheet | Name, title that follows your strongest ability and level, abilities split into own and from items, equipment, special blow, enemies beaten, journey |
| Places | Spring (heals), brazier (torch), sleeper (6 health for one ability point). Each works once |
| Walking | Tap a place already seen on the map to walk there; it stops when something happens |
| After the crown | Every monster hunts you and each world gains one more |

| Monster | Decision it forces |
|---|---|
| Moth | Fast, dims the torch, hard to hit while fluttering: choose the moment |
| Raider | Steals gold: defend at the right time, or chase |
| Strider | Fast double peck: cannot be outrun |
| Colossus | Huge telegraphed blow, slow: fight patiently or leave |
| Medusa | Heals itself and drains focus: do not let it last |
| Eye | Charges a beam: one hit of 6 or more cancels it |
| Guardian | Never moves, sits on a casket: greed or caution |
| Shadow | Only when the torch is out: little reward |
| Sleeping king | Guards the crown; his wave can be cancelled by a hit of 9 or more |

## Look
Ink outlines, flat colour, hatching in the shade, haze in the distance. Walls are low and there is always a sky. Each world has a different landmark for each compass direction, so the horizon tells you where you are facing. All drawings are original and made by code.

## Sound
Everything is made by code in `sound.js`: no recordings, no files. Each world has its own scale, chords and instrument (desert strings, glass bells, gliding calls, a music-box waltz). Fights keep the key of the world but add drums and speed; the king has his own music; the music darkens as the torch fades; the crown adds a heartbeat. Every event in the rules has an effect, creatures and weapons have their own. Nothing is told by sound alone. It starts at the first tap, stops when the page is hidden, and music and effects switch off separately.

## Decisions
- **Session length grew** from about 150 to about 700 steps in a careful simulated game. Progress is saved after every action, so a run can be split.
- **The crown rose from 200 to 500 gold**, or spending would never have been worth it. Records from earlier versions are therefore easy to beat.
- A run saved before merchants existed gets them on loading.
- **First balance was too easy** (careful player 99%). Damage now grows faster with depth than the hero's protection.
- Guardians never block a path. The king does stand on the crown, and can be left alone if you turn back.
- A run saved by version 1 cannot continue, because its rules no longer exist. The record is kept.
- Content (`content.js`) stays separate from rules (`engine.js`), so "your files are the dungeon" is still possible.

## Balance (careful: 1,000 dungeons; others: 300 each)
| Simulated player | Home with crown | Left without | Died | Gold home | Gold spent |
|---|---|---|---|---|---|
| Random | 0% | 53% | 47% | 1 | 2 |
| Hasty: dives, skips exploring | 4% | 31% | 65% | 26 | 58 |
| Ignores the enemy's next move | 0% | 81% | 19% | 14 | 104 |
| Never buys | 4% | 76% | 19% | 186 | 0 |
| Timid | 36% | 55% | 9% | 251 | 406 |
| Careful | 51% | 30% | 19% | 349 | 490 |
| Bold | 54% | 14% | 32% | 351 | 523 |
| Reckless: never turns back | 56% | 0% | 44% | 358 | 530 |

Merchants first made the game far too easy (careful 91%), so deeper monsters and the king are tougher, enemies drop less gold and lessons are limited to one per merchant. Turning back now costs almost nothing compared with pushing on (349 against 358 gold), where in version 2 it cost 94.

## Not included
Story, classes, multiplayer, accounts, app packaging, reading real files.

## Checks
`node test.cjs` (rules, under a minute) and `node browser-test.cjs` (real buttons in phone-size browsers), `node sound-test.cjs` (levels of every sound and tune; the last two need Playwright).
Font: Delius, SIL Open Font License (`delius-LICENSE.txt`).
