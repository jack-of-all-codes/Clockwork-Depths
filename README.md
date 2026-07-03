# Clockwork Depths
Build the machine. Equip your gear. Dive deep.

Clockwork Depths is a clockwork-themed roguelite dungeon diver. You equip gear, build a Heart Machine out of cogs, and push deeper for better loot, stronger builds, and harder encounters.

## Screenshots

![Combat screenshot](docs/screenshot-combat.png)

![Shop screenshot](docs/screenshot-shop.png)

## How to play / run

### Option A: no tools
1. On GitHub, choose **Code → Download ZIP**.
2. Unzip the archive anywhere on your computer.
3. Double-click `index.html`.

This works in any modern browser and runs fully offline.

### Option B: git
```bash
git clone <repository-url>
cd Clockwork-Depths
```
Then open `index.html` in your browser.

### Option C: optional local server
If you prefer a local server, you can run:
```bash
cd clockwork-depths
python3 -m http.server 8099
```
Then visit `http://localhost:8099`.

The server is optional; `file://` works directly.

## Controls

| Input | Action |
| --- | --- |
| `D` | Dive |
| `Space` | Next room |
| `A` | Attack |
| `L` | Loot |
| `R` | Retreat |
| `F` | Flee |
| `B` | Shop |
| `J` | Achievements |
| `1` - `4` | Combat abilities |
| Mouse | Click gear, slots, buttons, and shop items |

## Features

- Roguelite dungeon diving
- Rarity-tiered loot from common to unknown
- Heart Machine cog crafting
- Shop with rotating items
- Achievements
- Autobattle
- Synthesized sound effects
- Automatic saves

## Tech

- Vanilla HTML, CSS, and JavaScript
- HTML5 canvas rendering
- Web Audio API for sound
- No dependencies
- No build step

## Is it safe? Yes.

- 100% client-side: it runs entirely in your browser.
- Zero network requests: fonts are bundled locally, and the game does not make external calls.
- No servers, accounts, analytics, tracking, or cookies.
- The only saved data is your game state in browser `localStorage` under the key `cw-save-v4`.
- Your save never leaves your machine.
- It works fully offline.
- The source is open and self-contained in this repository; you can read every line yourself.
- The **Hard Reset** button on the splash screen clears your save.

## License

MIT License. See [`LICENSE`](LICENSE).

Bundled fonts are licensed separately under the SIL Open Font License 1.1; see [`clockwork-depths/assets/fonts/OFL.txt`](clockwork-depths/assets/fonts/OFL.txt).
