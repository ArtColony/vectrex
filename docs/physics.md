# The moving beam · 0.3.0

[Exhibits and recipes](physics-gallery.md) · [API](api.md) · [Studio measurements](review.md)

## Why a second renderer

In the [0.2 artistic model](display-model.md) a constant-power stroke gains
as the inverse square root of speed, a hold gains as its square root, and
a long list dims all strokes together. Each age in a normalized history
contains a complete drawing. These choices give stable illustrations, quick
seeking and a particularly good laser effect. They cannot describe a camera
that catches only half a stroke or an unrelated object delaying the next
visit. We kept that path intact and reused its geometry idioms, font, glass,
scatter kernels and optical passes.

**Ideal** paints a path once with uniform width and the chosen ink on black.
**Artistic** keeps the original renderer, including the travelling emphasis.
**Physical** has an explicit schedule, two decay channels and a finite shutter.
Select /Mode /Ideal, /Artistic or /Physical in the options dictionary.
The four old profiles default to artistic and the six new ones to physical.

## What we know about the instruments

These are profiles inspired by particular displays. The facts in the middle
column are documented. The last column describes our interpretation. All
beam rates in drawing units, exposure settings, palette values, deflection
coefficients and exponential constants are design choices. A display can be
driven by very different programs and photographed under different conditions.

| Profile | Hardware evidence | Treatment in the library |
|---|---|---|
| /console | The [Vectrex timing tutorial](https://www.vectrexmuseum.com/share/coder/html/timing.html) describes Wait_Recal, a 30,000 cycle target at 50 Hz and a separate timing scale for vectors. | 50 Hz target, minimum travel time on short chords, no automatic power compensation, blue scatter and white core. An elastic plan can run late. |
| /arcade | The [Atari Asteroids drawing package](https://arcarc.xmission.com/PDF_Arcade_Atari_Kee/Asteroids/Asteroids_DP-143-6th-02A.pdf) describes vector timing and maintaining intensity across lengths. Compare [ZKM's cabinet photographs](https://zkm.de/en/asteroids-0). | A 54 Hz ceiling, partial speed compensation, sharp pale core and short tail. The timing rule approximates the visual goal. |
| /prism | [Fritz Mueller's Tempest repair photographs and description](https://fritzm.github.io/tempests.html) show analog integrators, X–Y deflection amplifiers and RGB drive. | A 57 Hz target, partial compensation, stronger deflection response, six vivid inks and less core whitening. No simulated shadow mask or gun alignment. |
| /bench | A [Tektronix 465 listing](https://www.radiomuseum.org/r/tektronix_465.html) specifies an 8 × 10 cm P31 tube. [Goldstar photograph](https://commons.wikimedia.org/wiki/File:Analog_oscilloscope.jpg) shows a dark graticule behind the trace. | Green response, low deflection error and no automatic corner dwell. The 62 Hz trace repetition and persistence suit the camera demonstration. They are independent of a specific oscilloscope's bandwidth. |
| /radar | [NAVSHIPS 900,171, Table 17-3](https://www.navy-radio.com/manuals/900171-ch17-tubes.pdf#page=12) lists P7 blue-white fluorescence and yellow phosphorescence. Compare the [Telefunken PPI photograph](https://commons.wikimedia.org/wiki/File:PPI-scope.jpg). | A 14 ms blue component and a 350 ms yellow one. The museum samples 32 bearings per second at 20 rpm. Its return strengths are invented. |
| /terminal | The [DEC GT40 manual](https://bitsavers.trailing-edge.com/pdf/dec/graphics/VT11/DEC-11-HGTVA-B-D_GT40_Graphic_Display_Terminal_Volume_1_Nov74.pdf#page=14) describes a VR14 magnetic deflection screen and 60 Hz synchronization. The [user guide](https://bitsavers.trailing-edge.com/pdf/dec/graphics/VT11/EK-GT40-OP-002_GT40_GT42_Users_Guide_Feb75.pdf#page=14) describes spot size and intensity controls. | A 60 Hz refreshed list, fine green core, short-vector timing floor, partial compensation and a large text budget. Continuous power remains available. |

A direct-view storage tube such as the [Tektronix 4014](https://w140.com/tekwiki/wiki/4015-1)
retains a written image. We do not offer a storage profile. Its write,
retention and erase cycle would require a separate target.

## From an ordered path to an exposure

1. **Geometry.** Each sweep calls the artwork at vx.time, the sweep start in
   seconds. PSCat flattens curves. The entry transform defines tube units.
   We project vertices through the existing curved face and interpolate each
   resulting chord. A sweep starts and returns at the centre. A nonzero jump
   consumes 0.28 times distance plus Settle. Explicit blank movement uses the
   same path. There is no random modulation of screen opacity.
2. **Clock.** The nominal velocity R is Hz × Budget in units per second.
   A chord of projected length L takes max(L, Flight) / (R × speed).
   Pausing adds 4 × hold / R. A turn adds Turn × (1 − cos angle) / R,
   ignoring costs at or below 0.08 units. A line with zero power still costs
   time. A zero length is ignored, so use vx.dwell to hold.
3. **Scheduling.** With no Plan, sweep k starts at k / Hz. Idle time is
   blank and a late stroke is cut at the deadline. With vx.schedule the
   next start is the previous start plus max(1 / Hz, actual work / R).
   The same PostScript procedures measure the work once at setup without
   painting beam hits. A binary search locates the current sweep on seek.
   Both policies are modeling choices. They do not emulate a CPU or its
   interrupt handler. The video frame rate enters only when requesting an
   observation time.
4. **Deflection and blanking.** A change in commanded velocity contributes
   an offset proportional to its previous minus new value, multiplied by
   Ring and a damped sinusoid exp(−u) sin(168° × u). Here u is elapsed travel
   divided by Recovery. Vertical scales the Y amplitude and time constant.
   Settling exponentially reduces the velocity remaining from a jump.
   Small changes bypass subdivision. The finite response restarts on each
   chord. This lightweight velocity-step approximation omits coil state
   carried across many commands. Ignition starts at 24% of the new drive,
   Extinction retains 36% of the old drive, and Retrace sets the remaining
   flyback current. Seeded sweep displacement represents supply jitter.
5. **Energy.** Let v be commanded velocity relative to R. Drive P is power
   × v raised to Compensate. In a time slice dt we deposit P × dt. The
   optical density input is this work divided by actual distance, expressed
   relative to unit speed (multiply by R). With zero compensation, halving
   speed doubles dose per length. At full compensation this difference
   disappears for constant-speed travel. A stationary pulse uses a reference
   three-unit spot. A small distance floor limits singularities on reversals.
   Width and optical controls do not change the energy ledger.
6. **Phosphor.** A visit deposits work locally on its trajectory. The
   remaining fraction at age a is (1 − Tail) exp(−a/Fast) + Tail exp(−a/Slow).
   Contributions add at a location, including when a source has since
   vanished. Replay the last History actual sweeps, oldest first. Before
   zero use the first interval and negative scene times. This finite
   reconstruction needs no previous video frame. Old contributions outside
   the window vanish without renormalization.
7. **Camera.** For each lifetime tau, the fraction radiated during the
   shutter ending at Time is exp(−max(0,a − Shutter)/tau) − exp(−a/tau).
   Future travel is clipped. This is analytic for each impulse. Travel uses
   midpoint quadrature with up to 64 slices per command, finer near ringing.
   No temporal frame averaging is used. /After changes the slow component's
   colour. Exposure multiplies the captured light.
8. **Glass and highlights.** The computed contributions feed the same
   coarse additive RGB scatter field as the artistic model. Thin direct
   strokes compress with 1 − exp(−gain × dose^(1/Gamma)). Width grows with
   intensity and distance from the axis. These are optical approximations.
   Equal-colour full-coverage marks in one pass saturate exponentially.
   Overlapping antialiased edges and unlike colours use source-over and
   remain order dependent. There is no full-resolution linear radiance
   buffer or microscopic phosphor saturation solver. The single shutter
   precedes nonlinear optical compression. No raster scanlines are added.

## Precision and cost

The probe intersects every slice with a disc before optical processing and
uses the midpoint age inside it. The optical log discards captured doses
at or below 0.003. It batches up to twelve connected, forward-going chords
of the same ink and width within 8.5% of the first dose. Separate revisits
and stationary spots retain their own passes. Tiny bends and same-path
crossings within a batch can share coverage. Increasing History is useful
until the oldest included time exceeds the shutter plus several slow
lifetimes. Undersampling a quick object exposes separate visits.

Work scales with visible history, curve subdivisions, painted area and
panel count. The log holds at most 100,000 visible slices across all sweeps
and validates up to 100,000 points per sweep. Schedule storage grows with
the number of refreshes. Only bounded geometry is retained per output
frame. See the [measurements](review.md). The two pinned engines suffice.
A future optional linear-light buffer in PSCat could improve multicolour
intersections without changing the PostScript scene contract.
