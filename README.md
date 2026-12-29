# Ultima torcia · Last Torch

A turn-based, first-person dungeon crawler for phone and computer, in Italian and English. Explore four dreamed worlds, take the sleeping king's crown and walk back out.

**Play:** https://zanghel-lts.github.io/ultima-torcia/ (once GitHub Pages is on)

Everything is made by code: pictures, music and effects. No tracking, no accounts; your game is saved only on your device.

It can be put on a phone's home screen (Safari: Share, then Add to Home Screen; Chrome: menu, then Add to Home screen) and then also works offline.

## Files
| File | What it holds |
|---|---|
| `index.html` | Screen and controls |
| `engine.js` | Rules only |
| `content.js` | Monsters, items, floors, prices: all the numbers |
| `ui.js` | All words, Italian and English |
| `art.js`, `sound.js` | Pictures, music and effects |
| `sw.js`, `manifest.json`, `icon-*.png` | Home-screen icon and offline play |
| `DESIGN.md` | Rules, decisions and balance on one page |

There is no build step: open `index.html` in a browser.

## Checks
```
node test.cjs            # 1,000 dungeons and simulated players, no installation needed
node browser-test.cjs    # whole games through the real buttons (needs Playwright)
node sound-test.cjs      # level of every sound (needs Playwright)
node offline-test.cjs    # opens without a connection, updates with one (needs Playwright)
```

The lettering is Delius, under the SIL Open Font License (`delius-LICENSE.txt`).
