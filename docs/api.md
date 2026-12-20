# Vectrex 0.2.0 API

Load `(lib/vectrex.ps) run` once per program, from the repository root. The
library defines VX (inspect VX /Version get), vx.render, vx.font and the
RelayNine font. Reserve those names and the v. and vx. prefixes inside
drawing callbacks. From left to right, inputs precede the arrow and outputs
follow it. A dash denotes an empty stack effect on that side.

| Word | Stack | Contract |
|---|---|---|
| vx.render | profile options procedure → – | /mono, /scope, /color or /laser, dictionary and balanced scene. Clips and paints at the entry CTM, without showpage. |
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

Profile deltas are in [v.modes](../lib/vectrex.ps). Inspect
`VX /v.modes get /scope get ==`. Color and laser slots go from white through
cyan, red, gold, green and violet. Options override profile values.
Unknown keys, out-of-range settings, excessive geometry or extra operands
raise errors. Invalid types, missing profiles and bad indices can also
produce normal interpreter errors. No silent fallback to a different profile.

Limit each sample to 8192 queue entries (including kick and leakage) and
100000 visited points, coordinates within ±100000 after transformation.
Flattening happens before that visit check. Use trusted artwork and normal
host resource limits. A scene must leave the operand and dictionary stacks
balanced, refrain from consuming caller data, and avoid showpage, restore of
caller saves, global mutation and file side effects. vx.render restores local
VM, graphics state, path and random seed on return or ordinary error.
Already painted pixels cannot be rolled back. Use an outer stopped for recovery.
