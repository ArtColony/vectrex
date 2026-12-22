# Relay Nine

Original monoline designs on a 6 by 9 grid with two spare units of advance.
One em equals cap height, a line of n bytes advances n × 8/9 em. Decimal
coordinate pairs in [relay.ps](../lib/relay.ps) run left to right in time,
with a space lifting the pen. The slashed zero, barred I, squared five and
waisted eight distinguish common telemetry pairs. Very small apertures close
as exposure increases. Try 12–16 units high on a 960-wide instrument.

Coverage includes A–Z, digits, space and the following characters.

    . : , ; ! ? + - = / \ | [ ] ( ) < > * % # ' " _ ^ & $ @

Use octal escapes \200, \201 and \202 for left arrow, right arrow and degree
in vx.text. Lowercase and unknown bytes fall back to question marks. Use
single-byte strings. Escape parentheses and backslashes as in ordinary
PostScript. The name is a working title. Glyphs have the same pending license
as the repository.

- vx.text constructs the paths once per string and passes them to the scanner.
  The same glyph program drives /RelayNine through Type 3 BuildChar for
  ordinary show. That route uses a fixed .52-grid-unit pen in the current
  colour. Only the queued route models scan load.
- vx.outline accepts an already scaled **outline** font. It uses false
  charpath for the full string at the requested baseline, retaining advances,
  counters and the caller's transform. Tracing both sides of a typographic
  stem produces double contours. No original writing order is inferred.
- vx.font takes the unscaled outline face, measures one byte per glyph at
  1000 units per em and returns a Type 3 dictionary for definefont. It copies
  the encoding and paints four translucent contour passes immediately for
  show. Its pen scales with type size. It has no history or scan budget.
  It supports conventional single-byte fonts with usable charpath, without
  pair shaping. PSCat Type 3 charpath advances without returning the marks,
  so Type 3 input is rejected by vx.font. Retain the original base.

[The specimen](../gallery/static/alphabet.ps) uses Times-Italic and
Helvetica-Bold from PSCat's [built-in Liberation faces](https://github.com/PSCatLabs/pscat/blob/v0.8.0/docs/guides/fonts.md)
under [SIL OFL 1.1](https://github.com/PSCatLabs/pscat/blob/v0.8.0/fonts/LICENSE).
No font files are copied into this checkout. [type.ps](../examples/type.ps)
demonstrates both Type 3 routes. The tests measure both derived faces.

## Timed lettering

In [Vector Typography](../gallery/physics/type.ps) the style callback receives
a byte and its zero-based position. For example, the following form progressively
speeds up the pen without changing the original glyph advances.

```postscript
.35 vx.endhold
40 210 64 (R8AX07) { exch pop .31 mul .44 add vx.speed } vx.glyphs
0 vx.endhold 1 vx.speed
```

The ordinary stroke program supplies the topology. This keeps timing
metadata in the renderer so the Type 3 and single-stroke paths retain the
same glyph source. The hold acts at the ends of physical subpaths.
