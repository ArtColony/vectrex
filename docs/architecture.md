# Where the light is made

The public entry point loads seven companion files. [vectrex.ps](../lib/vectrex.ps)
owns configuration, path capture and scan scheduling.
[glass.ps](../lib/glass.ps) maps the aperture, reflection and grid.
[exposure.ps](../lib/exposure.ps) integrates the strokes and follows the spot.
[scatter.ps](../lib/scatter.ps) gathers light in a low-resolution RGB field.
[relay.ps](../lib/relay.ps) supplies shared glyph paths and two Type 3 interfaces.
[motion.ps](../lib/motion.ps) provides the point sampler and time mappings.
[physics.ps](../lib/physics.ps) adds ideal rendering, six historical interpretations,
the optional schedule, event traversal, local probe and camera response.
[instruments.ps](../lib/instruments.ps) adds equal-time input and glyph controls.
Everything that draws an exhibit runs inside PSCat.

A render owns a local VM save, an entry transform and a rectangular clip. A
fresh scene dictionary protects the caller's names. In artistic mode the scene queues paths
for one sample. The adapter enumerates flattened geometry at the original CTM,
records travel, rebuilds the path with one vertex of look-ahead for turns, then
stores a user path. Each queue entry holds relative power adjusted for speed,
RGB, weight, cumulative cost, cap style and geometry. Blank moves advance the
clock even when no light is deposited. Optional leakage and corner dots are
separate entries. One submitted path is one timed stroke group. For exact order
between intersecting strokes, submit separate paths. Each emitting chord
also has start and end times, endpoints, power, width and colour in a
paged table. This supports the
continuous moving spot within each group and leaves blank intervals dark.

The whole scan cost is known before emission. Entries are replayed in submission
order with thirteen optical widths. Samples run oldest first. Each sample
adds energy to the same scatter field. The renderer retains up to twelve
8192-slot group queues until it can paint the softened field and replay
those strokes above it. Each sample's segment table allocates pages of 256
records, with at most 100000 visited points. Only the newest table is needed
for the final pulse. Allow for delayed VM reclamation until restore, up to
256 × 256 grid cells per scatter channel, and the renderer's page buffers.
Work scales with samples, flattened points and stroke coverage. Keep large
static backgrounds outside the repeated beam list using vx.oldest if a
direct underlay is acceptable.

Python synthesizes audio, drives pinned CLIs, checks measurements and packages
HTML. FFmpeg encodes inside psanim. The site contains actual PNGs and MP4s,
ordinary controls and relative source links. No drawing is delegated to CSS.
