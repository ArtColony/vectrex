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
