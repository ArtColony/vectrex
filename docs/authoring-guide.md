# Drawing with a beam

Start with [first.ps](../examples/first.ps). Keep the art at its intended
display size. Use `--dpi 144` in PSCat or `--scale 2` in psanim for a double
resolution master. A 600 × 900 page and matching /Size work for portrait.

1. Sketch a silhouette with moveto, lineto, curveto or arc. Call vx.path in
   place of stroke. A new moveto blanks the return. Save and restore the CTM
   around a model and queue its geometry before grestore.
2. Set the hierarchy before adding glow. Try .3 vx.power on guides, .8 for
   structure, 1.4 for a rim. Give stars different holds with vx.dwell. Avoid
   stacking many bright outlines over small labels.
3. Open [Four Machines](../gallery/static/machines.ps). Read the ten steps
   at left. The blank jump below should remain dark. Increase /Budget if
   the entire drawing fades after adding a dense mesh. Leave room for some
   dimming on especially busy frames.
4. Use [type.ps](../examples/type.ps) for ordinary show and beam text.
   Inspect labels at delivery resolution. Plan about 8/9 cap height per byte.
5. Move geometry with vx.time as in [orbit.ps](../examples/orbit.ps).
   In artistic mode use /Quiet true for fixed technical plates. On a moving display, /Pulse
   sets the white spot and /Ripple varies illumination through the sweep.
   The 0.2 tube uses an inset, curved viewport, so avoid aligning direct
   page overlays to beam coordinates near the edges. For planar work
   set /Glass 0. Use /Haze 0 on laser to isolate the projected lines. Start with two history samples
   then lengthen the trail only if it contributes to the gesture.

Add a gallery source under gallery/static, gallery/animated or gallery/physics. Add its
metadata to gallery/manifest.json, run `python scripts/render.py ID` and
rebuild the site after rendering all works. The exhibition section breaks
in scripts/site.py use the ID of the first item in each section. Update them if reordering.
Compare full-size cores, the darkest area and at least one smaller preview.
See [review notes](review.md).

## Elastic refresh

This complete psanim example compiles the sweep starts during setup. The
radial strokes become too expensive to fit in 20 ms. To monitor the refresh rate, borrow the counter from [budget.ps](../gallery/physics/budget.ps).

```postscript
<< /Size [480 320] /Duration 4 /FPS 30 >> animation
(lib/vectrex.ps) run
/target {
  240 160 translate
  0 1 2 0 3 vx.cue 19 mul add cvi {
    pop -115 0 115 0 vx.line 17 rotate
  } for
} def
/settings << /Size [480 320] /Budget 2400 /Shutter .016 >> def
/starts /console settings /target load 4 vx.schedule def
/scene {
  settings /Time now put settings /Plan starts put
  /console settings /target load vx.render
} def
```

Compile with the same profile, workload, viewport and transform. The plan
stores starts, so reuse it for different decay, camera or exposure choices.
Use vx.time for geometry. Keep the callback deterministic, seed any randomness
at the start of each sweep and avoid changing outer dictionaries. Do not
paint overlays in a scheduled callback. The dry pass executes it too.
Keep annotations in /Meter, or add them after vx.render. Use an unplanned
profile to explore fixed-deadline clipping. For a single still load
[physical.ps](../examples/physical.ps) directly into PSCat.

Check the new scene at final resolution. For a higher-resolution exhibition
copy run the following from the repository root.

```sh
.tools/bin/psanim render - --scale 2 --crf 15 -o build/large.mp4 < gallery/physics/geometry.ps
```
