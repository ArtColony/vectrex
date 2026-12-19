# Pure motion and offline cues

psanim 0.3.0 executes setup once. Declare Size, Duration in seconds and FPS.
Implement /scene, passing now to /Time. Use vx.time inside the callback so
that prior exposures sample earlier geometry. The interpreter resets between
output frames. A random seek reconstructs exactly the same history as a
sequential sample at equal time. No frame index or wall clock enters decay.
Use /Quiet true to remove ripple and jitter. No autoplay is requested.

The oldest sample at frame zero can have negative time. Use periodic motion
for a loop, clamp before zero for a held opening, or omit drawing before zero
for a cold start. [XY Dream](../gallery/animated/xy.ps) blends second and
fourth harmonics against a predominantly third-harmonic horizontal signal.
The slow tail varies through its ten-second cycle. The small independent jitter
need not return to exactly the same subpixel. [Approach](../gallery/animated/approach.ps)
holds the starting pose before zero. At t=9, altitude and thrust reach zero
and both skids are at y=110. The last three seconds show the landed craft.

## Score v1

[score.py](../gallery/audio/score.py) synthesizes an original mono 48 kHz,
16-bit PCM track and a 100 Hz control file. Both begin at t=0 with zero
intentional latency. The CSV is ordinary psanim numeric signals.

    time,rms,low,mid,high,onset,beat

Time is seconds in strictly increasing order. Each row measures the following
10 ms window. RMS is linear amplitude relative to full scale. Low, mid and
high are RMS from the bass, struck fundamental and inharmonic bell parts
before mixing. These are isolated score voices. Onset is an exact note gate
decaying with a 70 ms constant. These five tracks are in [0,1]. Beat is
unwrapped quarter notes, exactly 2 × seconds (120 BPM). Use the fractional
part for phase. The last row at 12 seconds is silent. psanim interpolates
linearly between rows and holds the endpoints. Missing tracks read zero.
validate() checks the header, row shape, finite ordered times, ranges, beat
clock and end time for this score. Validate edited data before passing it to
the CLI. The generator validates its own output.

[Signal Garden](../gallery/animated/garden.ps) maps RMS to the cyan wave,
bass to petal reach and leaf rotation, high voice to bloom width, and onsets
to point holds. The middle voice contributes through mixed RMS. vx.cue gates
the entrances, vx.mix maps envelopes to coordinates and the palette shift.
The initial figure fades while the stems rise. The same curved petal topology
expands on each flower with blanked moves between shapes. The outer tips
change from red to gold. psanim signal reads the current host time for all
historical sub-samples. The laser shot holds features over a 9 ms shutter
interval while evaluating motion at both times.

```sh
python gallery/audio/score.py
.tools/bin/psanim check - --signals build/garden.csv < gallery/animated/garden.ps
.tools/bin/psanim render - --signals build/garden.csv --audio build/garden.wav -o build/garden.mp4 < gallery/animated/garden.ps
.tools/bin/psanim render - --signals build/garden.csv -o build/silent.mp4 < gallery/animated/garden.ps
.tools/bin/psanim frame - --at 9.5 -o build/landed.png < gallery/animated/approach.ps
```

The browser receives H.264 MP4 with AAC only on Garden. Source, posters and
local rebuilds remain usable without browser video support.
