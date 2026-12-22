# Continuation brief · 0.3.0

Start on main, make one small branch per change, and keep the instrument studies in sync. [Live gallery](https://artcolony.github.io/vectrex/)
and [Pages build](https://github.com/ArtColony/vectrex/actions/runs/50947495293)
are public. Code changes on main rerender the exhibition. Markdown-only pushes
leave its media in place. The release number labels this library API. No
upstream fork, registry release or hardware interface was created.

## Starting points

- Run scripts/bootstrap.sh for PSCat **0.8.0** and psanim **0.3.0**. Use
  the [README commands](../README.md#render) for the Python environment.
  `python tests/check.py`, `python scripts/render.py`, `python tests/flicker.py`,
  `python scripts/site.py`,
  `python scripts/review.py build/*.mp4` and `python tests/live.py` were exercised.
  Use stdin with psanim to keep library paths relative to the repository.
- Preserve vx.render, vx.path, vx.line, vx.dwell, vx.text, vx.outline,
  vx.font and vx.time as the common entry points for this series. Read
  [the API](api.md) before extending it. Keep v. helpers private, balance
  stacks and add measured regressions. [Manifest](../gallery/manifest.json)
  is the complete exhibit and source index.
- Start tuning with [machines.ps](../gallery/static/machines.ps). Set Gamma
  to 1 and Exposure to 1, then adjust geometry and power before changing
  halo. Gamma acts on dose before exponential compression. Multiple colours
  at a crossing are order dependent. The base exposure is timed per group.
  The fresh tip follows the individual chords. Scope trails resolve into
  separate samples under rapid motion.
- The artistic limits are 12 temporal samples, 8192 entries and 100000 points
  per sample. [Measured wall times](review.md) were .31–.84 s per still and
  8.25–23.74 s per movie. The full-size Depths still used about 50 MB peak RSS.
  Huge cubic paths can exhaust host resources before point validation.
  Profile the real jobs before changing allocation or batching.
- The plate now bends the drawing. Compare /Quiet true and the active
  beam before changing the pulse. The smooth laser haze is stylized. Seek
  a human review of perceived phosphor realism, movement at
  normal viewing distance and the mix on speakers. No claim of photometric
  calibration. Confirm licensing and naming before offering reuse rights.

## Timed rendering

Read [the new profiles](physics.md), [twelve recipes](physics-gallery.md)
and [validation log](review.md). Run `python tests/physics.py` before
rendering, then `python tests/exhibition.py` on the complete outputs.
Keep local energy accounting independent of optics, camera timing and
movie FPS. Preserve the original gallery as a second regression target.
Next experiments worth testing against the same scenes include a linear
RGB accumulation target, response state carried across short vectors,
and a recording of a known pulse alongside shutter data. For Agora, reuse
vx.sweep and the signalat adapter with the existing score as a sync fixture.
Any storage terminal needs a separately modeled write and erase cycle.

## Next four branches

### Fable · type and instrument art

Extend Relay Nine from shared stroke data. Draw at least one new still with
an instrument identity distinct from the four plates. Try an amber profile
with its own temporal response. Accept when retained advances and punctuation
pass tests, the new coverage has a specimen at 10, 16 and 48 units, and a
calibration crop demonstrates more than a palette change. Compare serif
and sans counters at actual delivery size.

### Astra · descent and sound

Expand [Approach](../gallery/animated/approach.ps) into a longer successful
landing. Plan distinct approach, braking, flare, contact and aftermath beats.
Tie depth, lateral velocity, altitude and exhaust to the same trajectory.
Add a score reader with explicit timing offsets and historical feature
sampling. Accept when contact is visible and sustained, animation seeks
match at two frame rates, sound cues land within one frame and benchmarks
show the cost of higher history density.

### Fable · virtual planetarium

Develop [Garden](../gallery/animated/garden.ps) into a multi-scene performance.
Use a new original score, a continuous parametric scene and at least two
legible pictures. Plan point correspondences or deliberately blank during
changes of topology. Check colour clipping on small screens and leave dark
rest intervals. Deliver a synced master, silent replay, cue table and a
user-initiated gallery player. Keep all output virtual.

### Collaborative avatar session

Reconfirm the [psavatar snapshot](avatar-bridge.md) and actor-specific controls.
Start with one original shutter-faced administrator or crescent-eyed alien.
Use a recorded, validated clip and two view rigs. Accept when gaze, blink,
jaw and visemes remain independently readable with both mono and colour
profiles. Verify anchors and deterministic replay without a live service.
Leave speech and persona ownership upstream.
