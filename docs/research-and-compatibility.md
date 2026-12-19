# Compatibility notebook · 19 December 2026

The starting directory held only INIT.md, no Git metadata or local agent rules.
`gh repo view ArtColony/vectrex` reported public, no default branch.
`git ls-remote https://github.com/ArtColony/vectrex.git` returned no refs.
Pages initially returned 404. Initialized main here with that origin.
The shell's PSCat is 0.7.0-rc.4. Use the isolated binaries.

* [PSCat v0.8.0](https://github.com/PSCatLabs/pscat/tree/v0.8.0) a684c21a4d44d6e4f0463cb53ebbe90b2bc40989.
  [psanim v0.3.0](https://github.com/PSCatLabs/psanim/tree/v0.3.0) ec90bdd077dbf03ae064bdacedf630d2e4d1b10d locks pscat 0.8.0 in Cargo.lock.
  Inspected both tag archives. scripts/bootstrap.sh checks release SHA-256 values and both --version outputs. Verified on Apple silicon.
* ArtColony's [childrens_book](https://github.com/ArtColony/childrens_book/tree/2b02b5d796d0f02d35d8d5154fb4cef7e25f0e6d) lib/cb_kit.ps and book previews pair shared tools with standalone compositions.
  Found [paintkit](https://github.com/PSCatLabs/pscat/blob/v0.8.0/lib/paintkit.ps) in PSCat itself. See examples/paintkit_dab_demo.ps, artkit walkpath, pk-prefixed bound words, ordered load via run, and the pressure experiments. No separate pkpaint repo in the ArtColony inventory. Use one entry file and a private working dictionary. Several sibling art repos use CC0, sheet_music differs. No organization-wide mandate established.
* Inspected lib/fonts/neon.ps, strokeglyphs.ps and docs/guides/fonts.md. Type 3 BuildChar can paint strokes. Use the underlying outline for charpath. [Functor research #1773](https://github.com/PSCatLabs/pscat/issues/1773), lib/fontkit.ps and examples/fontkit_specimen.ps at local PSCat d4ebd735bb976d179630c5494ba997be75426630 keep the base separate from paint and use 1000-em units. fontkit is absent at v0.8.0. Implement a small independent adapter here.
* PSCat src/gfx.rs and src/ops/graphics.rs support setalpha, Normal and Multiply, fixed flattenpath tolerance (setflat stored only), pathforall and upath. Plan for ordered translucent passes with explicit peak compression.
* Read psanim docs/{authoring,cli,rust,security}.md, examples/hello.ps, modes guide, psanim --help and psanim api signal. Pure /scene reads now in seconds, setup once, clean state per evaluation. Rust Movie::load, render_at and render_frame expose arbitrary seeking with borrowed premultiplied frames. Use pure CLI with bounded historical redraws. Run from project root. Try psanim check, frame --at, render --poster --poster-at, --signals CSV and --audio WAV. See [avatar investigation](avatar-bridge.md).
