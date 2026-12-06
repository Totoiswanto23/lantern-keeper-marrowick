# The Lantern Keeper of Marrowick

<!-- make.fun badges: added by the finisher at submit time -->
[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Totoiswanto23/lantern-keeper-marrowick/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Totoiswanto23/lantern-keeper-marrowick/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure in three painted scenes. You are **Elara**,
the new keeper of the Marrowick lighthouse. The lamp has been dark three
nights, and the ship *Meridian* — forty souls aboard — comes in with the
storm. Light the lamp before the storm breaks, or the ship will find
only rocks.

## How to play

- **Click** to walk. Click a person or a thing to walk over and use it.
  Clicking a hotspot both walks Elara there and uses it in one move.
- **Hover** anything usable: it glows gold and the cursor tells you what
  will happen (talk / look / use / enter).
- **Tab** cycles the hotspots; **Enter** walks to the highlighted one.
- **Esc** pauses; **M** mutes.
- Click an item in your satchel (bottom strip) to select it, then click
  something in the world to use it there.

## The puzzle, in story order

1. **Talk to Old Tomas** on the cliff — he tells you the lamp is out and
   the ship comes at storm's end.
2. **Read the logbook** in the lighthouse, and take the **brass key** from
   the desk drawer.
3. **Show Tomas the logbook page** — he remembers whose hand wrote it, and
   gives you the **crank handle**.
4. **Unlock the lamp-room door** with the brass key and climb the stairs.
5. Take the **oil can**, pour the oil, trim the wick, and **light the lamp**.
6. **Crank the great lens** — the beam sweeps the sea, the *Meridian*
   answers, and the light is kept.

Tomas remembers what you have done: his dialogue changes after you show
him the page, after you take the crank, and after the lamp is lit.

## Lose

A storm timer runs in the top-right corner — about six minutes. If it
reaches zero before the lamp is lit, the storm breaks and **the ship
passes in the dark**. Try again; the keeper always tries again.

## Tech

- Vanilla JavaScript, one canvas, no libraries, no network requests.
- All art is drawn in code (dusk sky, sea, lighthouse, lens); all sound
  is synthesized WebAudio (waves, gulls, lamp hum, chimes).
- Screenshots are staged with `?shot=start|play|dialogue|end&seed=7`,
  through the game's own functions.
- Run locally: `node serve.ts`, then open http://localhost:8080.

## Credits

An original game: original names, characters, art and sounds. Built for
the make.fun "Make the best point and click game" bounty.
