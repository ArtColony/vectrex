# A field guide to the second exhibition

[Gallery](https://artcolony.github.io/vectrex/) · [Physical model and evidence](physics.md) · [Reproduction](../README.md#render)

Every entry links to its source. Use its heading as the render ID, for example
`python scripts/render.py budget`. The script writes an MP4 and a poster PNG
under build. All twelve films are 960 × 640 at 30 fps. They share
[studio.ps](../gallery/physics/studio.ps) and the checked-out lib directory.
Only the synthesizer has sound. The [manifest](../gallery/manifest.json) records
durations, poster times and principal settings. For a still from a different
instant, run the following from the repository root.

```sh
.tools/bin/psanim frame - --at 4.8 -o ship.png < gallery/physics/budget.ps
```

## museum

[Vector Display Museum](../gallery/physics/museum.ps) travels through six
instruments at 2.5 seconds per instrument. Compare the wire globe on console,
arcade, colour arcade and refreshed terminal. The scope substitutes a continuous
pair of periodic signals. The radar sends its beam around a circle once in
three seconds. Bearings determine which clusters light up. Older hits change
colour as the fast component fades. The scale marks are printed. The targets
are synthetic. Width, drive and budget are adjusted for the common viewport.
Pause at 16 seconds to compare the profiles side by side.

## geometry

[The Geometry of Light](../gallery/physics/geometry.ps) nests three square
antiprisms inside two counter-wound curves. Gold Lissajous loops run through
their centres. A vertex holds for 1.6 or 3.4 units. Revisit a crossing to see
the change in brightness. The RGB tube borrows the colour contrasts of a
vector arcade display. Its palette and the orbital motion are original.

## dwell

[Beam Dwell Laboratory](../gallery/physics/dwell.ps) combines a point that
progressively holds longer, changing corner dwell and four or seven crossing
strokes. Compare one path at 0.36, 1 and 3.2 times speed on the left with
three, two and one pass on the right. The first changes residence time and the
second spends energy on a later visit. The bottom line samples a sinusoidal
speed law at 48 intervals. Integrating that law gives the moving point's position.
The graphs illustrate the normalized speed, drive envelope and a leaky sum
of current divided by velocity over that three-second modulation. The last
graph is an educational model. Use /Probe for an actual local measurement.

## persistence

[Phosphor Persistence Laboratory](../gallery/physics/persistence.ps) drives
the same pattern at 42 Hz in each panel. The 8 ms fast component is present
in all three. The middle and right add 61% at 48 ms and 91% at 210 ms
respectively. The charts plot the remaining fraction after an isolated hit.
Watch the hexagon shut off and the centre point receive repeated visits. The
longest memory uses 38 visits. The constants illustrate a range of persistence.

## retrace

[Retrace and Blanking](../gallery/physics/retrace.ps) changes the order of four
badges every three seconds. The left is a clean mathematical drawing. The
middle leaks 24% of drive and lengthens the turn-on and turn-off intervals.
The right leaks 1.2% with a four-unit settling delay. The extremes make a
normally inconspicuous effect legible.

## deflection

[Deflection Dynamics](../gallery/physics/deflection.ps) places ideal steps,
a triangle train and a rapid sine beside two green traces. The centre
magnifies overshoot with Ring 5.2 and softened edge focus. The instrument uses
0.66. The lower graph evaluates the same damped response for a unit change
in horizontal velocity relative to the flat command. It is a normalized
response diagram, independent of the geometry above it.

## camera

[Through the Camera Lens](../gallery/physics/camera.ps) captures one 54 Hz
drawing at four rates. Each column holds the last timestamp on its own
24, 30, 60 or 120 fps clock. The rows integrate 2 and 8 ms ending at that
timestamp. A 30 fps movie plays 2.5 seconds of virtual time over ten seconds
to preserve every sample. Look for missing edges in the short exposure.
Direct observation involves a viewer's own temporal response, which this
camera experiment does not simulate.

## budget

[The Beam Has a Budget](../gallery/physics/budget.ps) uses the same Kestrel
at the centre of all three tubes. The twenty beacons arrive and leave.
The artistic renderer uses the original attenuation rule. Both physical
panels replay one compiled list of cycle starts with a nominal 52 Hz rate
and 2,280 units per tick. The right-hand tube puts 82% of the energy in a
93 ms component. The Hz counters are calculated from actual start intervals.
The [encoded test](../tests/exhibition.py) samples the stationary ship.

## arcade

[The Overloaded Vector Arcade](../gallery/physics/arcade.ps) starts with the
same craft in flight. The display list grows to include rocks, patrol ships,
pulses, fragments, a score and the closing wire cage. The top strip reads
the current cycle's vector count, projected draw distance, drawing and blank
time in ms, and reciprocal period. It is a camera annotation outside the
9,250-unit budget. The game's own labels cost beam time. This is an original
choreographed flight inspired by monochrome deflection displays.

## scope

[Analog Oscilloscope](../gallery/physics/scope.ps) steps through sine, square,
triangle, sawtooth, X–Y, AM, FM, an unstable trigger, a single shot and a damped
signal. The X–Y figure uses 384 sample intervals, the other traces 288.
The trigger lamp and dial indicate scripted settings. The trace uses a
representative timebase and voltage scale. The single shot is replayed at
one tenth speed to reveal its decay. See vx.sweep for feeding other signals.

## type

[Vector Typography](../gallery/physics/type.ps) gives 2.4 seconds each to a
refreshed terminal, a high-score table, Kestrel's controls, a stroke test and
a title. vx.glyphs varies speed per character, vx.endhold pauses the beam at
pen lifts. Letter order comes from Relay Nine's paths. The terminal simulates
refresh, including residual strokes during updates. No stored-image behaviour
or original machine font is implied.

## synth

[The Vector Synthesizer](../gallery/physics/synth.ps) pairs the original
[score](../gallery/audio/synth.py) with three displays at 53, 67 and 41 Hz.
The 48 kHz mono mix is generated offline. Every 10 ms a centred 2,048-sample
Hann window gives peak FFT amplitudes in 16 logarithmic bands between 33 Hz
and 15 kHz. Log compression and clipping map them into 0–1. Low bands move
the points, middle bands bend the oscillator and the full bank drives the
spectrum. The oscillator is a visualization of those features. Use the
following to render audio or preview a frame with the right data.

```sh
python scripts/render.py synth
.tools/bin/psanim frame - --signals build/synth.csv --at 4.03 -o synth.png < gallery/physics/synth.ps
```
