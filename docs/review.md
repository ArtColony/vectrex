# Studio log · 0.3.0

## What changed after watching

First reproduced the eight original works and tested the landed probe on
0.2.0. Reviewed all twelve new compositions as stills and full-length 15 fps
drafts, revised them, then decoded and inspected the final 30 fps exports.
An independent reviewer compared both rounds with hardware images and
measured playback changes. Our review used sequences, selected full-size
frames, time sheets and measurements on the decoded movies. It did not
include a real-time screening on physical CRT hardware or a listening panel.
The [gallery recipes](physics-gallery.md) describe what to watch in each film.

| Study | Draft and revision |
|---|---|
| Dwell | A point showed hard steps and a long fast stroke had visible joints. Smoothed spot passes, grouped adjacent similar chords, aligned the labels and strengthened the moving point. |
| Geometry | Early sweeps looked equally bright at different ages. We separated the drawing deadline from observation age and tested the decay after extinction. Scaled the broad loops as they rotate and put red vertices inside the cool ribbons. |
| Persistence | Kept the green shared across panels after the first pass showed readable separation without a hue cue. Reduced the moving dot's hold and shortened the caption. |
| Arcade | Rocks crossed the score around 5–8 seconds. Lowered their ceiling, moved the wire cage and reduced rock intensity to favour the projectiles. Compare the isolated bright shots in [ZKM's cabinet photographs](https://zkm.de/en/asteroids-0). |
| Budget | The separation between the two timed ships was already clear. Removed misleading wording about the beacons orbiting. They appear and disappear at fixed positions. |
| Retrace | Bright leaks filled the letters. Reduced the exaggerated rise and extinction intervals while keeping the return path visible when the route changes. |
| Scope | The X–Y study showed several parallel stripes compared with the [Lizen scope photograph](https://commons.wikimedia.org/wiki/File:Lissajous_figure_scope_1.jpg). Slowed phase motion and shortened the tail. The single shot lasted one bright proxy frame. A 0.1× replay now shows the decay for about a second. |
| Type | Overlapping lines of typing distracted from the beam order. Staggered the rows and restored a greener terminal palette. |
| Deflection | The exaggerated response ran close to the bezel. Reduced the gain and added a short blank settling interval. The hook remains visible. |
| Camera | The draft's 15 fps sampling hid half of the 120 fps changes. Adjusted row labels and verified every cadence at 30 fps. |
| Synth | The oscillator looked like a clean sine. Increased the modulation from 1.8 to 81 degrees at full input, reduced the pulse diameter and sampled the soundtrack at each visit with signalat. |
| Museum | The first radar fan had equally spaced stripes and dotted regular returns. Compared with [Telefunken](https://commons.wikimedia.org/wiki/File:PPI-scope.jpg), weakened the spokes, added clustered echoes and changed the caption to rotation rate. Some regular spokes remain visible. |

## Stationary spacecraft

The Beam Has a Budget uses the same ship geometry, position and power
in each panel. The 52 Hz limit falls to approximately 19 Hz in the timed
panels with 20 beacons. Each number is measured from decoded local video at
30 fps. Each crop uses the same fixed mask from the idle interval. See
[tests/exhibition.py](../tests/exhibition.py) for coordinates.

| Panel | Idle mean | Loaded mean | Return mean | Idle step | Loaded step | Return step |
|---|---:|---:|---:|---:|---:|---:|
| Original artistic attenuation | 163.85 | 141.04 | 163.63 | 15.42 | 17.85 | 16.70 |
| Timed, short tail | 166.01 | 103.11 | 166.14 | 6.70 | 72.94 | 6.18 |
| Timed, long tail | 168.71 | 118.50 | 168.70 | 1.37 | 22.80 | 1.07 |

Mean is luma on the 0–255 scale. Step is the mean absolute difference per
lit pixel from one frame to the next. Samples cover 27 frames each from
0, 4.6 and 9.1 s. The strongest non-DC bin of the timed ship's mean moves
from 7.78 to 11.11 Hz and back, consistent with sampling a 52 then 19 Hz
refresh at 30 fps. The original model stays at 7.78 Hz. Short records have
coarse spectral resolution. The high loaded variation deliberately
demonstrates local under-refresh. It is not a recommended default.

## Hardware comparison and controls

Re-run `python tests/exhibition.py` after a full render. Pass the local
640 × 480, 25 fps transcode of [Time/Energy Object](https://commons.wikimedia.org/wiki/File:Vector_Synthesis-_Time-Energy_Object.webm)
as an optional first argument. The old Approach probe remains at 13.22/255
before and after this release. The real Vectrex rail measures 12.98.
Whole-frame brightness CV is 0.78% in Approach and 0.21% on the reference.
Their strongest non-DC bins are 4.29 and 0.50 Hz respectively. The low
reference bin can include scene drift. No refresh rate or phosphor lifetime
can be identified uniquely from these two recordings.

Over the first 90 frames of Dwell, the four- and seven-spoke areas measured
10.25 and 11.33 levels of local change. Their strongest mean-luma bin was
10 Hz, where a 50 Hz scan aliases at 30 fps. The seven-way intersection
averaged 219 peak luma versus 153 on its right arm. The slow, normal and fast
lines averaged 225, 183 and 97. The upper hold's footprint above luma 40
grew from 77 to 654 pixels between the first and last nine frames of the
three-second ramp. This area includes both the core and optical halo.

To replicate those spatial measurements, run the following from the root.

```python
import sys
sys.path.insert(0, "tests")
from exhibition import decode, temporal
d = decode("build/dwell.mp4", 0, 90)
for x, y in [(372,261), (540,264)]:
    temporal("hub", d[:,y-28:y+28,x-28:x+28])
    print(d[:,y-3:y+4,x-3:x+4].max((1,2)).mean(),
          d[:,y-5:y+6,x+23:x+35].max(1).mean())
for y in (370,401,432):
    print(d[:,y-6:y+6,122:309].max(1).mean())
for start in (0,81):
    print((d[start:start+9,233:295,82:146] > 40).sum((1,2)).mean())
```

To measure energy independently of the optics, [tests/physics.py](../tests/physics.py)
measures a five-unit radius at 50,000 units/s. One crossing gives 0.0002
drive-seconds, two visits or half speed give 0.0004 and perfect blanking gives
zero. It verifies a turn hold, ignition and extinction, the analytic shutter
integral, decay of a single pulse, fixed deadlines, growing workloads and
identical seeks at four FPS values. In the camera film the four columns
change 59, 74, 149 and 299 times over 2.5 seconds. The encoded synthesizer
mix correlates 0.999929 with its WAV at zero lag.

## Release costs

On the ten-core Apple silicon host with pinned CLI releases, the full render
took 209 seconds summed over the manifest. Dwell took 3.77 s and Museum
29.29 s. A separate Museum frame at 16.2 s, with all six tubes, used
39,518,208 bytes peak resident memory as measured by
`/usr/bin/time -l .tools/bin/psanim frame - --at 16.2 -o build/stack.png < gallery/physics/museum.ps`.
Parallel movies use multiple interpreters. The 59 MiB gallery contains
15 films, 15 posters and five still works. Separately rendered 1920 × 1280
masters took 32.8, 30.7 and 53.0 seconds for Geometry, Synth and Museum
at CRF 15. They remain local. The 4,110 new frames total 137 seconds.

# Studio log · 0.2.0

## Photograph and film review

A second reviewer evaluated each pass, including encoded clips. Compare
[Approach](https://artcolony.github.io/vectrex/#approach) after touchdown at
9 seconds, [XY Dream](https://artcolony.github.io/vectrex/#xy) at the first
crossing, and [Signal Garden](https://artcolony.github.io/vectrex/#garden)
as the outer flowers open. All the artwork comes from PostScript. The
reference media are linked here for inspection.

| Reference | Observation | Decision |
|---|---|---|
| [Nicole Branagan's Vectrex article and close-up](https://retrorgb.com/a-quick-look-at-the-vectrex-and-pitrex.html) and [hardware photo on AtariAge](https://forums.atariage.com/topic/256262-vectrex32-smartcart/) | Concentrated white points throw a blue skirt. The visible glass curves away near the case. | Use a blue scatter field, pale core, curved deflection and inset aperture. |
| [Time/Energy Object, filmed on a Vectrex](https://commons.wikimedia.org/wiki/File:Vector_Synthesis-_Time-Energy_Object.webm) | Even a nearly fixed rail shimmers locally. A broad blue cloud forms under close parallel lines. | Keep the scope of the pulse local, separate optical spill from the fine stroke. |
| [Goldstar X–Y photograph](https://commons.wikimedia.org/wiki/File:Analog_oscilloscope.jpg) and [scope Lissajous figure](https://commons.wikimedia.org/wiki/File:Lissajous_figure_scope_1.jpg) | The tip brightens at a turn. The grid lies in a visible surface. | Dark graticule, longer persistence, slower apparent beat and green response. |
| [Slow-motion vector arcade frames](https://gigazine.net/gsc_news/en/20220123-arcade-game-slow-motion/) | Colour tubes expose bright moving spots and rapidly decaying traces. | Track the sweep continuously through a path, including blank travel. |
| [FOSS@RIT laser projection](https://fossrit.github.io/projects/lzr) and [ILDA photographs](https://www.ilda.com/controllerfaq.htm) | A bright point at the aperture opens into a fan with distinct shafts. | Project illuminated chords through cones of simulated haze. Leave off the CRT rim. |

## Iteration

1. **Baseline.** The old 60 Hz modulation sampled at 30 fps repeated the
   same phase. The strokes stayed virtually frozen after landing. XY had
   a luminous grid. The laser had no source.
2. **First pass.** Retimed the sweeps, tracked the moving tip, added glass
   and a light fan. Reviewer found circular steps at holds, dotted pulse
   tails and too little local movement. On the landed probe the mean step
   rose from 2.31 to approximately 4.5 levels.
3. **Second pass.** Built a separable blur in PSCat kernels, thinned the
   direct point halos, joined partial exposures with flat ends, and made
   the gate stronger. The reviewer could follow the tip through the scope
   crossing. The projector rays ended in a purple disc with a horizontal
   bar. It looked like a control on the screen.
4. **Final pass.** Tapered the fan back to its source, removed the bar,
   blended diffuse energy from every history sample, fixed the previous
   sweep's tail at wraparound and locked the fan phase in Quiet mode.
   The reviewer approved all three encoded studies. The haze is still
   idealized, and the visible spot deliberately exaggerates the effect of
   the camera's timing. No claim of equivalence to a particular display.

## Measuring flicker on a stationary object

`python tests/flicker.py` decodes 49 grayscale frames beginning at 10.25 s
in Approach. Use the 150 × 140 crop at (450,400) in top-left image coordinates.
Keep pixels whose temporal mean exceeds 80. Average the absolute difference
between successive samples at each of those pixels. The original film
measured 2.31/255. The final local encode measured 13.22/255 and the
[published film](https://artcolony.github.io/vectrex/approach.mp4?v=2)
measured 13.23/255. Average brightness over the whole frame had a coefficient
of variation of 0.78%. Across only the lit pixels of the frame it was 1.59%.

The same pixel-change statistic measured 12.98/255 on a nearly stationary
rail in the 640 × 480, 25 fps Wikimedia transcode of Time/Energy Object.
Use 50 frames from 9 s and a 60 × 29 crop at (240,128). That rail's mean
lit brightness varied less than the simulated lander's. Different scene,
scale, compression, camera motion and cadence all affect these figures.
These measurements are a visual reference. Hardware calibration would
require controlled recordings.
The CI guard checks for visible local change without excessive whole-scene
modulation. It does not certify display safety.

## Latest render measurements

A local Apple silicon pass with the same pinned engines took .31–.84 s per
still and 8.25, 12.74 and 23.74 s for XY, Approach and Garden respectively.
An isolated Depths render used 50,348,032 bytes peak RSS. The site is about
20 MiB. A full decode of the 1020 frames at 240 × 160 produced mean successive
channel differences of 4.59, .98 and 4.31 respectively. The XY loop check
measured .0220 at the join and .0218 next to it. See the original measurements
below for environment and commands. Wall times vary with machine load.

# Studio log · session 1

## Render passes

The first calibration used seven optical widths. Repeated holds developed
obvious concentric discs. Ten widths with lower gains in the outer bands
softened them. Rendered each static work at 1200 × 800 with Halo .7, 1 and
1.4, comparing full-scale crops of the central crossings, right edge of the
type, spacecraft hub, throat and rings. At .7 small letters stayed clean.
At 1.4 the mesh gained depth but crowded junctions pooled light. The gallery
sources retain the selected settings. To repeat a comparison, temporarily
set /Halo in the options dictionary in a copy of the source.

| Work | Observation and revision |
|---|---|
| First Light | A limb hatch exceeded the planet radius. Shortened the run and reduced stacked highlights on the hub. The wheel and cells now remain distinct. |
| Vector Observatory | The outer ring numbers crossed the axes and the rear arcs ended in open space. Moved labels out and solved a different occultation angle per radius. |
| Chromatic Depths | The top amber marker was too close to the boundary. Brought the markers inward, thinned the ribs and reduced the star count. Outer ribs deliberately leave the frame. |
| The Alphabet in Light | Extended bytes originally resolved to the same symbol. Gave them separate keys, opened the right margin and reduced the large stroke weight. |
| Four Machines | Rotations by 60° duplicated a triangle. Used 40° increments so each colour has a separate contour. Plate compares ten drive levels, one through four visits with varying widths, a blank gap and a cubic. |
| XY Dream | Bright ticks betrayed the eight-segment speed groups. Changed to butt caps for the wave, reduced exposure and history spacing, widened the sweep and moved the grid behind all samples. Very fast turns can still split into distinct trails. |
| Approach | Early terrain intersected a caption and the cabin looked like overlapping coins. Reshaped the ridgeline, flattened the cabin hoops and adjusted lateral braking. Checked the feet at rest. |
| Signal Garden | Three identical wheels and a lingering central knot obscured the unfolding. Switched side buds to seven petals, faded the opening signal, moved leaves down and shifted red toward gold. |

## Measurements

On a 10-core Apple silicon Mac mini, Python 3.12.8, official arm64 releases,
one local `python scripts/render.py` pass including file writes and encoding
gave the following wall times. Concurrent activity and encoder builds affect
these values. The site occupied about 15 MiB. A separate
`/usr/bin/time -l .tools/bin/pscat --png build/bench.png gallery/static/depths.ps`
reported 38,404,096 bytes peak resident size. This measures that still only.

| Work | Seconds | Approximate file size |
|---|---:|---:|
| First Light | .35 | 981 KiB |
| Observatory | .55 | 1.1 MiB |
| Depths | .66 | 1.5 MiB |
| Alphabet | 1.20 | 952 KiB |
| Machines | .59 | 911 KiB |
| XY Dream | 10.00 | 3.0 MiB |
| Approach | 17.37 | 1.6 MiB |
| Signal Garden including score | 31.50 | 3.2 MiB |

Tests compare four panel colour means (±2.5 code values) and counts of
pixels above 90 in any channel (±18%) to measured reference values. Use
`python scripts/review.py build/*.mp4` to decode every frame at 240 × 160
and write one thumbnail per second. At 30 fps, the mean absolute consecutive
channel differences on the 0–255 scale were 4.66 for XY, .61 for Approach
and 2.35 for Garden. XY's loop step in psanim check was .0191, equal at
four decimals to its neighbour. All three passed sampled psanim checks.

Reviewed full sequences as 84 × 56 tiles, one-second sheets, selected
full-size frames and closer crops. For example, use
`ffmpeg -i build/approach.mp4 -vf 'scale=84:56,tile=18x20' -frames:v 1 build/flight.png`.
This was frame-based inspection, without a human real-time screening.
ffprobe found Garden's audio and video start at zero and last 12 seconds.
The first 576000 decoded mono samples at 48 kHz correlated .999998 with
the source at zero lag. This confirms alignment, without a listening test.
