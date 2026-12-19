# Where the light is made

The public entry point loads two companion files. [vectrex.ps](../lib/vectrex.ps)
owns configuration, the screen, path capture, scan scheduling and deposition.
[relay.ps](../lib/relay.ps) supplies shared glyph paths and two Type 3 interfaces.
[motion.ps](../lib/motion.ps) provides the point sampler and time mappings.
Everything that draws an exhibit runs inside PSCat.

A render owns a local VM save, an entry transform and a rectangular clip. A
fresh scene dictionary protects the caller's names. The scene queues paths
for one sample. The adapter enumerates flattened geometry at the original CTM,
records travel, rebuilds the path with one vertex of look-ahead for turns, then
stores a user path. Each queue entry holds relative power adjusted for speed,
RGB, weight, cumulative cost, cap style and geometry. Blank moves advance the
clock even when no light is deposited. Optional leakage and corner dots are
separate entries. One submitted path is one timed stroke group. For exact order
between intersecting strokes, submit separate paths. There is no per-pixel
clock along a long stroke.

The whole scan cost is known before emission. Entries are replayed in submission
order with ten optical widths. Samples run oldest first. No previous movie
frames or external cache are needed. Each sample allocates one 8192-slot array.
Only its own geometry is needed for emission. Allow for delayed VM reclamation
until restore and for the renderer's page buffers. Work scales with samples,
flattened points and stroke coverage. Keep large static backgrounds outside
the repeated beam list using vx.oldest if a direct underlay is acceptable.

Python synthesizes audio, drives pinned CLIs, checks measurements and packages
HTML. FFmpeg encodes inside psanim. The site contains actual PNGs and MP4s,
ordinary controls and relative source links. No drawing is delegated to CSS.
