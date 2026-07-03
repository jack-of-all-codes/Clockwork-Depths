---
name: testing-clockwork-depths
description: Test the Clockwork Depths browser game end-to-end (balance/combat changes and UI/SFX). Use when verifying gameplay balance, combat, or UI changes.
---

# Testing Clockwork Depths

Clockwork Depths is a static, client-only browser game (plain JS, no build step, no backend).
Source lives in `clockwork-depths/` (index.html + *.js). No package manager, tests, or CI.

## Run it locally
```
cd clockwork-depths && python3 -m http.server 8099
```
Open `http://localhost:8099/index.html` in Chrome.

## Syntax check after JS edits
```
for f in clockwork-depths/*.js; do node --check "$f"; done
```

## Reaching gameplay
- Splash screen: **ENGAGE** starts/continues; **HARD RESET** wipes the save (use it to test fresh-game defaults — the game persists to localStorage, so old saves mask stat changes).
- Keyboard shortcuts drive most actions: `D` dive, `Space` next room, `A` attack, `L` loot, `R` retreat, `F` flee, `B` shop, `J` achievements.
- A dive is a row of rooms (chamber/loot/combat/boss=skull icon). Advance with `Space`; combat rooms auto-start when entered.
- Stats are visible in the top bar (HP/MP/XP/LVL/GOLD/ATK/DEF) and the left mini-stats panel. The event log (bottom center) prints damage lines like "X hits for N" / "You strike Y for N".

## Verifying balance/combat numbers
- Fresh game (level 1, no gear) is the cleanest baseline for reading raw enemy damage — fight the first uncommon enemy and read the "hits for N" log lines.
- Key balance constants: `game.js` `recalcStats()` (base + per-level HP/DEF), `config.js` `EQUIP_TYPES` (gear stat ranges) and `DEF_MIN_DMG_FRAC`, `combat.js` `enemyAtk()` (mitigation formula + floor).
- Damage formula: `mitigated = atk*(atk+12)/(atk+def+12)`, then floored at `atk * DEF_MIN_DMG_FRAC`. To verify invariants that are unreachable early (e.g. the floor engaging at very high DEF), evaluate the formula directly in the browser console with `console.log(...)` referencing the global constant — these globals are in scope on `window`. This is a legitimate way to prove a numeric invariant you can't easily reach through normal play.

## UI SFX / polish
- SFX are Web Audio synthesized in `audio.js` (`snd(type)`), wired via delegated `mouseover`/`pointerdown` listeners in `ui.js`. They no-op until audio is initialized (after ENGAGE).
- Audio isn't screenshot-provable; verify hover/click SFX as "fires without console error" plus visible CSS hover-highlight/press states. Check the browser console is clean after interacting.

## Devin Secrets Needed
None — fully local, no auth.
