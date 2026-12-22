# Vectrex 0.3.0 API

Load `(lib/vectrex.ps) run` once per program, from the repository root. The
library defines VX (inspect VX /Version get), vx.render, vx.schedule, vx.font and the
RelayNine font. Reserve those names and the v. and vx. prefixes inside
drawing callbacks. From left to right, inputs precede the arrow and outputs
follow it. A dash denotes an empty stack effect on that side.

| Word | Stack | Contract |
|---|---|---|
| vx.render | profile options procedure → – | A profile from the table below, dictionary and balanced scene. Clips and paints at the entry CTM, without showpage. |
| vx.schedule | profile options procedure seconds → starts | Compile an elastic refresh plan for a positive duration up to 120 seconds. [Recipe](authoring-guide.md#elastic-refresh). |
| vx.font | base rgb → fontdict | Unscaled outline font and RGB array. Register with definefont. [Example](../examples/type.ps). |

The remaining words are visible inside the scene. Each historical evaluation
starts with power, weight and default speed at 1 (or /Speed) and palette index
zero. Setters last until changed within that sample, across gsave/grestore.

| Word | Stack | Contract |
|---|---|---|
| vx.path | – → – | Consume current path. Transform to viewport, flatten curves, blank between subpaths. Ignores zero-length draws. |
| vx.line | x0 y0 x1 y1 → – | Replace current path with a segment and consume it. |
| vx.blank | x y → – | Move scanner, preserve current path. |
| vx.dwell | x y hold → – | Visit a point for 0–100 nominal dwell units. One costs four units of normal drawing. Preserve path. |
| vx.power | p → – | 0–8 relative output. Zero still takes scan time. |
| vx.speed | s → – | .05–20 relative speed. |
| vx.weight | w → – | .1–6 times core width. |
| vx.channels | – → n | Number of palette entries. |
| vx.color | index → – | Zero-based integer palette slot. |
| vx.rgb | rgb → – | Select a custom three-component array, each 0–1. |
| vx.text | x y height bytes → – | Relay Nine cap height in artwork units. Start at left baseline. Preserve path. |
| vx.outline | x y scaledFont bytes → – | Queue charpath from a scaled outline font. Preserve path and font. |
| vx.time | – → t | Sample time in seconds, possibly negative. |
| vx.oldest | – → bool | True on first sample, useful for drawing a direct, fixed underlay once. |
| vx.mix | a b u → value | Linear interpolation, u=0 at a, u=1 at b. Extrapolates. |
| vx.cue | start end → u | Clamped smoothstep at vx.time, seconds, use end greater than start. |
| vx.wave | n stride proc → – | Consume current path. Sample proc (u → x y) at n+1 positions from 0 through 1. n integer 1–65536, stride positive nominal distance per step in artwork units. Restores speed. |
| vx.sweep | n stride proc → – | Equal-time waveform. Evaluate proc (u → x y) n+1 times. Set speed per chord relative to stride, clamp to .05–20, restore speed. Same n and stride constraints as vx.wave. |
| vx.glyphs | x y height bytes style → – | Apply style (byte index → –) before tracing each Relay Nine character. Advances stay at 8/9 height. |
| vx.endhold | hold → – | 0–10 units. Physical mode adds a hold at each drawn subpath end. |
| vx.response | u → factor | Normalized damped deflection response for nonnegative time in recovery units. |

## Modes and profiles

| Profiles | Default /Mode | Style |
|---|---|---|
| /mono, /scope, /color, /laser | /Artistic | Existing four renderers and original defaults |
| /console, /arcade, /prism | /Physical | Home monochrome, compensated monochrome, colour arcade |
| /bench, /radar, /terminal | /Physical | Analog scope, two-colour radar, refreshed terminal |

Override /Mode with /Ideal for geometry alone. It preserves ink and
line width, suppressing the tube, current, history and timing. Use /Artistic
for the original illuminated path and /Physical for timed traversal. Use
/laser in artistic mode for a projected beam. The physical renderer models
phosphor. It has no projector fan.

## Options

Capitalized PostScript names. All numbers finite. Defaults below are /mono.
Use separate /Size and page or animation declarations, normally identical.
A scale applied before vx.render scales everything. Inner transforms affect
geometry while beam dimensions remain in viewport units.

| Key | Default | Range and meaning |
|---|---|---|
| Size | [960 640] | width and height each 1–8192 units, either orientation |
| Black | [.068 .081 .103] | RGB bed, components 0–1 |
| Palette | [[.72 .90 1]] | nonempty array of RGB triples in 0–1 |
| Width | 1.24 | .15–10 viewport units |
| Halo | 1 | 0–4 wide-pass gain |
| Glass | 1 | 0–2 optical bed gain, zero selects flat Black and bypasses tube warp, lip and diffuse scatter |
| Exposure | 1 | 0–6 global gain |
| Gamma | 1 | .5–2 shaping exponent denominator |
| Speed | 1 | .05–20 initial pen speed |
| Budget | 30000 | 1–10 million equivalent distance units per sweep |
| Hz | 55.8 | 1–500 refresh cycles per second |
| Ripple | .33 | 0–.45 scan modulation strength |
| Pulse | 1 | 0–2 fresh tip and tail strength, zero disables both |
| Haze | 0 | 0–2 projection fan and source gain, laser defaults to 1 |
| Grid | 0 | 0–1000 graticule spacing in viewport units, zero omits it |
| Quiet | false | true disables ripple, jitter and pulse and holds haze phase still |
| Corner | .42 | 0–6 units of turn rounding |
| Kick | 0 | 0–4 units of forward overshoot and point compensation on rounded turns |
| Retrace | 0 | 0–.4 return leakage |
| Jitter | .21 | 0–3 units of trajectory displacement |
| Seed | 71 | 0–2147483647 phase and glass seed |
| Time | 0 | −10 million to 10 million seconds |
| Samples | 1 | integer 1–12, including present |
| Step | .02 | .001–.25 seconds between exposures |
| Fast, Slow | .012, .065 | .001–1 and .001–3 seconds respectively |
| Tail | .2 | 0–1 fraction in slow component |

Artistic mode uses Samples, Step, Pulse, Ripple, Haze, Corner and Kick.
Physical mode takes history at actual cycle boundaries. Quiet removes jitter
there, leaving genuine shutter beats intact. To compare without flicker use
/Ideal or artistic /Quiet true.

### Timed mode options

Defaults in this table are base settings. Read the [six overrides](../lib/physics.ps)
for each physical preset. One nominal unit of time is 1 / (Budget × Hz)
seconds. Use [the model](physics.md) for the exact timing and optical response.

| Key | Base | Contract |
|---|---|---|
| Plan | null | Fixed deadline, or the unchanged starts array from vx.schedule |
| Shutter | .015 | .00001–.5 seconds ending at Time |
| History | 6 | 1–90 whole sweeps including the partial current sweep |
| Flight | 0 | 0–1000 minimum nominal chord length before speed adjustment |
| Compensate | 0 | 0–1 speed exponent in current compensation |
| Turn | .3 | 0–50 nominal time units per right angle |
| Settle | 4 | 0–2000 blank units after a jump |
| Ignition, Extinction | 0, 0 | 0–200 and 0–500 units of reduced drive at start and residual drive during flyback |
| Ring, Recovery | .14, 5 | 0–30 displacement gain and 0–500 nominal settling units. Recovery has a .001 internal floor. |
| Vertical | 1.15 | .2–5 multiplier for vertical ringing amplitude and time |
| Edge, Bloom | .18, .24 | 0–2 focus variation and 0–2 intensity-dependent spot growth |
| After | null | Optional slow-component RGB triple, same ink by default |
| Probe | null | Optional [x y radius] in projected viewport units, radius positive |
| Meter | {} | Balanced annotation procedure called once after painting, inside the aperture |

Inside Meter, Vectors counts nonzero drawn chords, Distance sums their
projected lengths and Energy gives the planned cycle's drive-seconds up
to the deadline. Draw and Blank are requested durations in seconds, including
holds and settling respectively. Period is the actual interval. Start and
Clock are sweep start and shutter close. These values describe the current
list, even if the shutter closes early. With a probe, LocalEnergy sums
drive-seconds in the disc up to shutter close over the bounded history,
Excitation measures the undecayed remainder and Captured measures the
integrated light before optical gain. These three values are zero without
a probe. See [the example](../examples/physical.ps).

Original profile deltas are in [v.modes](../lib/vectrex.ps). Inspect
`VX /v.modes get /scope get ==`. Color and laser slots go from white through
cyan, red, gold, green and violet. Options override profile values.
Unknown keys, out-of-range settings, excessive geometry or extra operands
raise errors. Invalid types, missing profiles and bad indices can also
produce normal interpreter errors. No silent fallback to a different profile.

In artistic mode limit each sample to 8192 queue entries (including kick and leakage) and
100000 visited points, coordinates within ±100000 after transformation.
Flattening happens before that visit check. Use trusted artwork and normal
host resource limits. A scene must leave the operand and dictionary stacks
balanced, refrain from consuming caller data, and avoid showpage, restore of
caller saves, global mutation and file side effects. vx.render restores local
VM, graphics state, path and random seed on return or ordinary error.
Already painted pixels cannot be rolled back. Use an outer stopped for recovery.
