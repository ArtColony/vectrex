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

## Deployment

[GitHub's custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
describe the artifact handoff, environment and deployment permissions. Verified
current action releases and enabled workflow publishing for the public main
branch. Only the deploy job has pages: write and id-token: write. There is no
private asset store. [Initial successful run](https://github.com/ArtColony/vectrex/actions/runs/50551955348)
built, tested, rendered and deployed from the Linux archives. Documentation-only
pushes skip rerendering. To republish manually, use the Gallery workflow's
Run workflow button on main. Run `python tests/live.py` against the published
site after deployment to compare the sources and check each media response.

[Run 50552353962](https://github.com/ArtColony/vectrex/actions/runs/50552353962)
also verified the live site in Linux Chrome at 1366 and 390 CSS pixels. It
checked eight articles, eight PostScript download links, image decoding, no
horizontal overflow, no autoplay and muted playback progress for each film.
The accompanying HTTP check fetched the CSS, every poster, still, movie
and source, and compared the PS bytes against Git. Inspected both browser
screenshots. These are viewport checks, without physical mobile hardware.

[Version 0.2.0](https://github.com/ArtColony/vectrex/actions/runs/50576913242)
passed the render, encoded flicker, deployment and live checks. Inspected
the new screenshots at both widths and checked the published film with
`python tests/flicker.py` using a local download of `approach.mp4?v=2`.
The [review log](review.md) records measurements and hardware references.

## Upstream limits and minimal probes

Run `echo '/Screen setblendmode' | .tools/bin/pscat --headless -` for the
rangecheck on 0.8.0. A future optional light-accumulation group could
sum linear RGB before a single exposure transform. The current library
uses Normal and resolves same-colour buildup with diminishing alpha.
A second probe for font work is
`echo '(lib/vectrex.ps) run /RelayNine findfont 40 scalefont setfont 0 0 moveto (A) false charpath { (M) = pop pop } { (L) = pop pop } { (C) = 6 { pop } repeat } { (Z) = } pathforall' | .tools/bin/pscat --headless -`.
Type 3 advances give no drawn line geometry. A future optional font dictionary
entry returning ordered strokes could carry that information. Relay Nine
already shares its geometry between both paths. Neither proposal is required.

## 0.3.0 implementation decision

Rechecked the CLI versions, psanim help, the tagged authoring and simulation
guides, PSCat graphics operators and psanim's signal lookup in
[reads.rs](https://github.com/PSCatLabs/psanim/blob/v0.3.0/crates/psanim/src/reads.rs).
A fixed StepRate simulation is available. We retained pure seekable frames
because bounded replay of the ordered list also handles independent camera
rates and supports psanim's parallel rendering. The workload prepass can
live in ordinary program setup. signalat takes a movie-time coordinate even
when the scene is being evaluated at an earlier beam visit.

PSCat 0.8.0 supports the translated path enumeration, Normal compositing,
kernelarrays and kernelimage used in the timed backend. No engine edits,
external rasterizer or additional native runtime are required. A bounded
log with analytical decay avoids a full per-pixel phosphor update each
simulation tick. See [precision and cost](physics.md#precision-and-cost)
for the tradeoffs. The legacy Screen blend probe above still applies.

The gallery workflow divides the manifest between seven Linux jobs and
merges the distinct outputs using [download-artifact](https://github.com/actions/download-artifact).
Only the gallery builder publishes a Pages artifact. It checks timing,
the original landing regression, the loaded ship, camera sample counts
and soundtrack alignment before publication. The site verifier uses the
manifest to check every work and playback on two Chrome viewport widths.
