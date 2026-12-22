# Sleigh Command

Share **https://artcolony.github.io/vectrex/sleigh/** to point directly at the
game. The page supplies a 1440 × 810 Open Graph poster. When uploading the
[22-second trailer](https://artcolony.github.io/vectrex/sleigh/sleigh-command.mp4)
or the [PNG](https://artcolony.github.io/vectrex/sleigh/sleigh-command.png)
separately, include the play link in the post text.

Select **Start mission** to enable the score and play the 12-second opening.
Tap a missile or hold and drag to fire. Keyboard players use arrows or WASD
and Space. Intercept close groups to chain explosions. Rapid kills build a
multiplier up to 5×. Pulse (E) sweeps the sky and needs 14 seconds to recharge.
Save at least one shield through wave three to win. The best score stays in
this browser. P pauses, F toggles fullscreen where available and M mutes.

[View source](https://artcolony.github.io/vectrex/sleigh/#source) opens a
line-numbered reader. Choose a program from the file menu to inspect the
individual PostScript modules, game logic, browser controls or sound cues.
Opening the viewer during a flight pauses play.

## Build locally

Use Node.js 22 or 24, Bash, curl, shasum and FFmpeg with libx264 and AAC.
The build uses the repository bootstrap for PSCat 0.8.0 if needed.
From the repository root run the following commands.

```sh
scripts/sleigh.sh
node tests/sleigh.mjs
python3 -m http.server 8080 --directory build/site
```

Open [localhost:8080/sleigh/](http://localhost:8080/sleigh/). For faster art
iteration use `scripts/sleigh.sh --stills` to omit the trailer. The full
gallery build in `scripts/site.py` includes the game. With Chrome installed,
run the browser checks from a second shell.

```sh
npm install --prefix .tools --no-save --ignore-scripts playwright-core@1.66.1
NODE_PATH=.tools/node_modules node tests/sleigh.cjs http://localhost:8080/sleigh/
```

## How the film becomes playable

The interactive form of the psanim 0.3.0 WASM player is a single
`<psanim-widget>`. Its program draws the title, tracking display and live
game on one 960 × 540 surface. The build verifies the release package,
copies the worker and licences to the same origin, and assembles
[command.ps](https://artcolony.github.io/vectrex/sleigh/command.ps) from
`gallery/sleigh` with the library's exposure passes and Relay Nine
glyphs inlined. The live beam renderer uses a reduced set of optical radii
to keep frame times down. It does not simulate hardware timing.

The browser sends numeric signals from `site-src/sleigh/mission.mjs` at
each display update. The simulation advances in 1/60 s steps. A seeded
launch pattern and quadratic flight paths make replays reproducible.
`scripts/trailer.mjs` drives the same simulation and renders the same
PostScript in Node. The procedural score in `score.mjs` supplies both the
movie audio and live Web Audio cues.

When the final missile hits or is intercepted, the flight clock stops.
A second clock drives the mushroom cloud or the Christmas delivery in
`gallery/sleigh/finale.ps`. The score and replay controls appear after
the title has been drawn. The scene keeps moving unless the browser
requests reduced motion.

The [Orbitron Project Authors](https://github.com/theleagueof/orbitron)
provide the display face under the [SIL Open Font License](../site-src/sleigh/fonts/catalog/Orbitron/OFL.txt).
Native PSCat traces both title strings at build time with
`gallery/sleigh/titles.ps`. The widget receives the paths and the web
controls use the same bundled font.
