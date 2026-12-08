# best-soccer-game

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jaysssslu/best-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jaysssslu/best-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Street Cup Soccer: an original 5-a-side football game for desktop browsers, entered on make.fun's "Make the best soccer game" bounty ($100 in USDC).

A complete, original 5-a-side football game that plays offline in a desktop
browser from static files. No network requests, no libraries, no build step:
open `game/index.html` and play.

## How to play

You are **Harbor Blues** (blue, attacking right) against **Ember Reds**.
One match lasts 90 seconds; the team ahead when the clock hits 00:00 wins.

- **Move:** WASD or arrow keys
- **Shoot:** Space (aims at the goal with a little spread)
- **Pass:** Click in a teammate's direction
- **Sprint:** Shift (drains stamina, shown above your player)
- **Pause:** P · **Restart:** R · **Sound:** M
- The ringed player is yours; control auto-switches to the Blue nearest the
  ball, and to any Blue who wins it.

The red team chases, presses, passes and shoots on its own; both goalkeepers
track the ball and rush out when it gets close. Goals show a GOAL! banner and
the other team kicks off. Season records (matches, wins, goals) are saved in
`localStorage`.

## Run it

```sh
# any static server from this directory, e.g.
python3 -m http.server 8000
# then open http://localhost:8000/game/index.html
```

Screenshot poses (deterministic renders of the real game, used for the
` screenshots/` in this repo):

- `?shot=kickoff&seed=7` — title screen, teams in formation, 01:30
- `?shot=play&seed=7` — open play, Blues attacking, 1-0, 00:47
- `?shot=goal&seed=7` — GOAL! banner, Blues 2-1, 00:31
- `?shot=end&seed=7` — full time, Blues win 3-2

## Files

- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json` with the kit's vendored
  `vendor/makefun-game.ts`.
- `game/index.html` + `game/src/*.js` — the whole game, plain ES modules:
  `config.js` (tuning/teams), `random.js` (seeded RNG), `input.js`
  (keyboard/mouse), `audio.js` (synthesized effects), `world.js` (match
  state, physics, AI), `render.js` (canvas drawing), `shots.js` (screenshot
  poses), `main.js` (loop and wiring).
- `screenshots/` — 4 real renders of the game (cover first by name).

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
