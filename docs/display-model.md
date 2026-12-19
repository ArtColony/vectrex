# Display model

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
group's end divided by Budget. The phase term samples a nominal refresh
at t − q/Hz. For an emitting group, before optical response,

    dose = power / sqrt(speed) × exposure × historyWeight
           × (1 + ripple × min(1,L) × sin(2π(Hz × t − q) + seedAngle))
           / sqrt(max(1,L))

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

Ten strokes span .56 to 19 times Width. Each response uses
`alpha = 1 − exp(−passGain × dose^(1/Gamma))`, with Halo multiplying the
outer seven gains. The innermost colour mixes 34% white. Source-over gives
a saturating build-up for repeated like-coloured marks. Unlike colours
remain order dependent. Crossings within a single path can share coverage.
This is a visual approximation, with neither linear light summation nor an
absolute luminance scale. The glass kernel adds edge darkening, grain and
a weak off-axis reflection. Set Glass to zero for flat Black, and Quiet to
true for no scan modulation or motion of the beam.
