# Vectrex · 0.3.0

[Watch the films](https://artcolony.github.io/vectrex/#museum) · [Exhibition](https://artcolony.github.io/vectrex/) · [Authoring guide](docs/authoring-guide.md) · [API](docs/api.md)

**[Play Sleigh Command](https://artcolony.github.io/vectrex/sleigh/)** · [Trailer](https://artcolony.github.io/vectrex/sleigh/sleigh-command.mp4) · [Poster](https://artcolony.github.io/vectrex/sleigh/sleigh-command.png)

The Christmas special opens on NORAD's radar and turns into a three-wave
defence game. Click, tap or hold to fire. Arrows or WASD aim, Space fires,
E releases a pulse and P pauses. [Build and share the game](docs/sleigh.md).

A PostScript medium for making pictures with a moving spot of light. Trace a path,
blank the return, change speed, pause on a star. Replay the same drawing over a
short exposure for animated trails. Choose ideal paths, the artistic renderer or a timed
simulation with six instrument profiles. Existing scenes keep their defaults.

**[New in 0.3.0](CHANGELOG.md)** · [Twelve new films](docs/physics-gallery.md) · [Beam physics](docs/physics.md) · [Validation](docs/review.md)

Start with [The Beam Has a Budget](https://artcolony.github.io/vectrex/#budget).
The central ship never moves. Adding beacons delays its next refresh, and
lengthening the phosphor memory suppresses the resulting flicker.

[![First Light, a satellite crossing the limb of a planet](https://artcolony.github.io/vectrex/first-light.png)](gallery/static/first-light.ps)

## Render

Run from the project root. The bootstrap checks release archives for Apple
silicon macOS and x86-64 Linux. Other systems can put the exact CLI releases in
`.tools/bin`. Install FFmpeg with ffprobe, libx264 and AAC on PATH for films.
The scripts use Python 3.12. The Pages build also uses Node.js 22 or 24 for the game.

```sh
scripts/bootstrap.sh
.tools/bin/pscat --png first.png examples/first.ps
.tools/bin/psanim render - -o orbit.mp4 < examples/orbit.ps

python3.12 -m venv .tools/env
. .tools/env/bin/activate
python -m pip install -r requirements.txt
python tests/check.py
python tests/physics.py
python scripts/render.py budget synth
python scripts/render.py
python tests/flicker.py
python tests/exhibition.py
python scripts/site.py
python -m http.server 8080 --directory build/site
```

Visit [localhost:8080](http://localhost:8080/). Individual downloads need the
checkout's lib directory and, for the new films, gallery/physics/studio.ps. PSCat 0.8.0 reads paths from the working directory.
psanim 0.3.0 uses the input file's directory, so feed programs on stdin as above.
Keep generated media under build. Only the source, recipes and checks belong in Git.

## First trace

```postscript
<< /PageSize [480 320] >> setpagedevice
(lib/vectrex.ps) run
/scope << /Size [480 320] >> {
  240 160 96 0 360 arc vx.path
  240 256 3 vx.dwell
  201 154 12 (ZENITH) vx.text
} vx.render
showpage
```

For a timed still use [examples/physical.ps](examples/physical.ps).
The [elastic refresh recipe](docs/authoring-guide.md#elastic-refresh)
shows how to let heavier workloads extend the sweep.

## Studio notes

- [Architecture](docs/architecture.md) and [display model](docs/display-model.md)
- [Relay Nine and font adapters](docs/typography.md)
- [Pure motion and offline score](docs/animation-and-audio.md)
- [Release investigation](docs/research-and-compatibility.md), [avatar boundary](docs/avatar-bridge.md) and [next sessions](docs/NEXT.md)
- [Manifest](gallery/manifest.json), [visual log](docs/review.md) and [Pages workflow](.github/workflows/gallery.yml)

The laser profile is an image simulation only. There is no scanner or hardware output.
Licensing remains [open for the project owner](LICENSE).
