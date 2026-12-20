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
