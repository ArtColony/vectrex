# Display model · artistic mode

These are the original four profiles. See [timed traversal, physical profiles and hardware evidence](physics.md) for the 0.3 path.

## Observations and interpretation

In [Premek V.'s public-domain photograph of a Goldstar in X–Y mode](https://commons.wikimedia.org/wiki/File:Analog_oscilloscope.jpg)
the track doubles back on itself, its turning tips are especially bright, and
the graticule is visible through the trace. XY Dream uses that difference in
dwell and the subdued grid. I chose a darker room and omitted the case and
bright room reflections. The [Tektronix 4014](https://w140.com/tekwiki/wiki/4015-1)
is a reference for dense, fine scientific drawing. Its direct-view storage tube
retains the drawing. Observatory borrows the information density while using
a refreshed green display.

The [ILDA scanner illustration, p. 7](https://www.ilda.com/resources/Safety/audience-scanning_overview_latest.pdf#page=7)
describes orthogonal mirrors and ordered XY points with intensity and colour.
The [LaserShowGen manual](https://raw.githubusercontent.com/Grix/ildagen/master/help.pdf#page=30)
describes extra points near turns and blanking transitions. Garden keeps
the corners bright and models a brief camera exposure. No hardware control
data is produced. No reference graphics or photographs are shipped.

## A sweep

All parameters are artistic calibrations. /Budget is distance at unit speed
that fits a nominal refresh period of 1/Hz seconds. The scan starts at (0,0).
Moving blank costs 1 + .28 times distance. Draw cost is distance divided by
speed. Each hold adds four times its magnitude. A compensated turn adds
three times Kick. The adapter flattens at PSCat's fixed quarter-device-pixel
tolerance (setflat is only stored in 0.8.0). Above about 20 degrees of
turn it trims by the smallest of Corner and 35% of either adjacent chord,
then rounds through the vertex. Kick leaves a small bright spot ahead.
The initial vertex of a closed loop does not receive this compensation.

Let L be total cost divided by Budget, and q the cumulative cost at a
group's end divided by the total cost. Each sweep spans a complete drawing.
The scanner phase is measured in degrees. A slight deterministic drift keeps
the shutter from freezing at nearly synchronous refresh rates.

    phase = 360 × Hz × t + Seed + 9 sin(360 × 1.6 × t)
    lag = phase − 360 × q
    modulation = .78 cos(lag) + .65 sin(2 × lag + 540 × t)
    dose = power / sqrt(speed) × exposure × historyWeight
           × (1 + Ripple × modulation) / sqrt(max(1,L))

At 30 fps the monochrome 55.8 Hz sweep produces a visible 4.2 Hz beat.
The 59.2 Hz scope shows a slower progression. The 58.3 Hz laser sweeps a
visible ray through a fan of softer light. These are deliberately chosen
camera beats. The numerical rates do not characterize the reference hardware.

In the newest sample the tip moves along each chord over its actual share of
the total cost. A separate white-hot exposure follows it. Its wake falls
quadratically over 5.1% of the sweep, capped at 440 cost units. Blank travel
leaves the previous tail to fade without creating a connecting streak.
The moving spot follows straight chords while the integrated line rounds
the corners. This is an approximation at tight turns.

Hold multiplies power by 1.7 √hold. vx.wave estimates speed from distance
travelled per eight equal-time steps, limiting its relative factor to .23–3.
A static scene that overruns its budget loses brightness. We keep every
stroke and simulate overload by attenuation. We do not drop geometry or
solve the actual deflection currents.

## Decay, optics and colour

For each age a = k × Step, k from Samples−1 down to zero, normalize

    weight(a) = (1 − Tail) exp(−a/Fast) + Tail exp(−a/Slow)

by the sum over the complete window. Dark samples participate. A switched-off
trace therefore fades and is exactly gone after Samples × Step. A static
drawing gets roughly the same exposure at different sample counts. Peak
pixel values can change a little with antialiasing and mixed colour.
This finite sampled convolution is seekable and truncates the exponential.
For laser, read the weights as the shutter response. In particular one
sample at the default setting has no trail.

## Optical response

The faceplate is an eighth-power rounded aperture with edge shading, a
recessed lip, a soft reflection and stationary grain. Beam coordinates
bend inward near the edge. Long lines are subdivided before this mapping.
The optional dark graticule is on the glass. Laser bypasses tube geometry.

A separate RGB field collects energy from the whole exposure window on
a grid with pitch max(9, longest side / 250) in viewport units. Two
nine-tap passes soften the field. Bilinear interpolation and a saturating
response x/(x+.88) produce the broad spill under the drawing. Mono scatters
predominantly blue light. The soft layer composites at 32% alpha, which
also slightly darkens the glass. Dense areas share the diffuse light.

Thirteen direct stroke passes span .78 to 13 times Width. The optical
response uses `alpha = 1 − exp(−passGain × dose^(1/Gamma))`. Halo multiplies
the outer nine gains and the diffuse field. Narrow cores mix toward white.
Direct marks use source-over. Unlike colours remain order dependent and
crossings in the same stroke can share coverage. This has no absolute
luminance scale. Glass 0 disables the diffuse field and plate. Quiet true
keeps the tube, suppresses jitter, ripple and pulse, and freezes fan phase.

See the [round-by-round visual comparisons and sources](review.md).
