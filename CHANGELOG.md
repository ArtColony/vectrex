# Vectrex release notes

## 0.3.0 · The moving beam

- Adds /Ideal, /Artistic and /Physical modes and [six instrument profiles](docs/physics.md).
  The existing four profiles keep their 0.2.0 defaults.
- Physical mode schedules independent sweeps with either a hard deadline
  or an elastic timeline. It accounts for flyback, settling, speed, turn
  dwell, beam gates, two decay components and finite camera exposures.
- Adds vx.schedule, vx.sweep, vx.glyphs, vx.endhold and vx.response,
  plus /Probe and /Meter for measurements and overlays. See the [API](docs/api.md).
- Adds [twelve films](docs/physics-gallery.md), including an original score,
  and [encoded comparisons](docs/review.md). The gallery retains all eight
  existing works. Playback remains user-initiated.
- Runs on PSCat 0.8.0 and psanim 0.3.0. No native updates required. Memory
  is bounded by a finite number of reconstructed sweeps. Colour mixing and
  dynamic deflection are approximations. Storage tubes are outside this release.

## 0.2.0

Introduced a localized moving tip, broader scattered light, a curved plate,
the projected laser fan and an encoded flicker regression.

## 0.1.0

Introduced the PostScript library, Relay Nine, four artistic profiles and
the first exhibition.
