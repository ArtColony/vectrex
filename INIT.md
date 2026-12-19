# ArtColony / vectrex
## Session 1 — Build the vector-display medium

**Repository:** https://github.com/ArtColony/vectrex  
**Audience:** Codex Astra 6.3, starting from a new repository  
**Baseline dependencies:** PSCat **0.8.0** and psanim **0.3.0**  
**Project lead:** Jerome Banks / ArtColony

## 1. Mission

Build a reusable PostScript library for making artwork and animation look as though they were physically drawn by a vector-beam display: monochrome and color vector CRTs, early computer graphics terminals, X-Y oscilloscopes, and projected laser graphics.

This is to vector displays what paintkit is to watercolor, oil, charcoal and other artistic media. It is not a generic glow filter, a retro GUI skin, a game-engine project, or a collection of wireframe illustrations with neon outlines. The display is itself the artistic medium.

The intended audience should look at a well-made still or film and genuinely wonder if it was photographed from a vintage display. Equally important, artists and agents should be able to create new work from small, elegant PostScript programs without implementing the display physics themselves.

Original creative work is encouraged. Take inspiration from the history of vector arcade games and laboratory instruments, but invent our own spacecraft, glyphs, interfaces, creatures, compositions, scores and performances. Do not copy game ROMs, exact game screens, characters, logos, levels, or proprietary assets.

**First-session priority:** establish the medium and its public library API, demonstrate it in actual renders, build the first animation integration, and publish a first gallery. Build a strong foundation for the next creative sessions instead of trying to finish every future title or persona now.

## 2. Starting conditions and neighboring projects

Use the following known baselines, rather than silently upgrading to head or designing around unmerged dependencies.

- [PSCat](https://github.com/PSCatLabs/pscat), **0.8.0**: the primary interpreter and render engine. Pin and confirm the exact resolved version.
- [psanim](https://github.com/PSCatLabs/psanim), **0.3.0**: time-based PostScript animation and media rendering. Find and read the actual 0.3.0 release documentation, examples, CLI help, animation contract and host API before implementing adapters. Pin and confirm the exact resolved version.
- Existing ArtColony paintkit/pkpaint work: find the actual checkout or repository through the available GitHub access, local workspace, PSCat examples and related projects. Study library organization, naming, loading, gallery patterns and artistic experimentation. Do not invent its location or claim API compatibility without inspecting it.
- [psavatar](https://github.com/PSCatLabs/psavatar): you have permission to inspect the possibly in-flight work. Inspect its available branches, current documents, interfaces, samples and open PRs as useful. Record commit IDs and distinguish committed code from active proposals. Do not assume this project is already stable or block initial vectrex work on an unfinished avatar interface.
- Existing PSCat font facilities and font-functor investigations: inspect real APIs and examples. Use them where available; otherwise implement a small well-documented library-level approach.
- Review local AGENTS.md, CLAUDE.md and relevant skills before acting.

Do not casually modify other projects, overwrite in-flight work, or require unreleased PSCat/psanim changes. If a true missing primitive is discovered, create a minimal reproduction, document the exact capability gap and proposed upstream extension, work around it when reasonable, and keep the 0.8.0/0.3.0 path working. Never pretend a proposed upstream feature already exists.

At the start, record the dependency versions, discovered APIs, assumptions, and relevant commands in docs/research-and-compatibility.md. Confirm the repository's initial state and that you are working on the correct remote.

## 3. Deliverables for Session 1

Deliver a runnable vertical slice, not solely plans:

1. A versioned, reusable PostScript vector display library with sensible public procedures, protected interpreter state, sample programs and a documented API.
2. At least four independently tuned display profiles: monochrome arcade, green laboratory X-Y scope, color vector arcade/terminal, and laser projection. Add amber terminal or blue-white phosphor where creatively useful rather than just recoloring one preset.
3. An original, practical single-stroke vector font with digits, uppercase alphabet, punctuation and diagnostic specimen sheet.
4. A first font functor or explicit, tested geometry-to-beam treatment for arbitrary compatible input fonts. Document the semantic difference between outline-derived letters and genuinely centerline-drawn glyphs.
5. A psanim-compatible animation interface, including time-dependent beam behavior and persistence. Demonstrate it with reproducible rendered clips.
6. A minimal audio-feature input contract and an original, offline audio-reactive/Lissajous example driven by a deterministic synthetic track or feature dataset; do not require streaming audio integration in this session.
7. A curated initial gallery, including stills, animations, source downloads, and comparison plates. Publish it using GitHub Pages.
8. Tests, reproducible render/build commands, CI, API docs and a practical continuation brief for the next sessions.

The first release is an artistic toolkit and a proof of architecture, not a commitment to a particular internal implementation forever. Make it easy to extend; keep the actual public API small.

## 4. The visual language of a vector display

### 4.1 Historical behavior to approximate

A random-scan vector display traces geometry rather than raster-scanning an entire frame. The beam spends time changing position, draws with controllable intensity, and can blank while moving between strokes. The light emitted by phosphor persists and decays; repeated visits accumulate local energy. Deflection and electronics impose finite speed and bandwidth.

Model enough of that behavior to make interesting works credible. Draw clean comparisons to real reference images/videos of vintage hardware, preferably material with usable attribution. Research a few representative machines and oscilloscope/laser mechanisms; document what is observed versus intentionally stylized. Do not copy their exact game graphics.

Distinguish three families:

- **Vector CRT:** persistence, beam dwell, soft phosphor core, sparse additive light, deflection rounding, slight focus and brightness variations, optional curved faceplate and optical effects.
- **Analog X-Y scope:** continuous paths, time-driven parametric signals, frequency/phase relationships, finite bandwidth, characteristic bright dwell at slow-moving points, optional instrument bezel and graticule.
- **Laser projection:** sharp colored beams, scanner corner dwell and blanking, palette limitations where historically appropriate, controlled exposure and projection surface/Haze effects where wanted. Laser persistence is primarily camera/exposure integration or motion, not CRT phosphor.

Make the default result look like an authentic display, rather than bright modern neon on black. Use visual flourishes sparingly. No raster CRT scanline overlay by default: this is a vector display, not a conventional television.

### 4.2 Display pipeline

Start with one coherent internal model, proposed below. Refine it based on the actual PSCat 0.8.0 primitives and psanim 0.3.0 lifecycle.

    PostScript artwork / font / parametric curves
                   |
            ordered beam commands
                   |
       trajectory + intensity + timing
                   |
       deposition / persistence model
                   |
        optical response and exposure
                   |
           image or animation frame

A conceptual beam command contains position, pen state (blanked or emitting), color, intensity, speed or duration, and optionally dwell. Distinguish coordinate-space transforms from device-space beam widths. Include trace order; keep the user free to issue regular PostScript drawing commands through a deliberate path capture/traversal adapter.

The library should support:

- Paths (including cubic curves, flattened with a controlled error where the engine supports it); multiple disconnected subpaths; open and closed strokes; points and dwell; optional parametric trajectories.
- Blanked travel between subpaths; controllable retrace/settle artifacts only when requested.
- Intensity affected by travel speed, local dwell, repetition and beam duty cycle. Avoid noticeable unwanted double illumination of segment boundaries introduced solely by tessellation.
- Thin, resolution-aware bright core and layered halos. Preserve fine geometry and restrained contrast in rendered highlights.
- Approximate additive accumulation, physically plausible brightness roll-off and display gamma/exposure. If PSCat cannot blend truly additive layers, choose a defensible approximation; do not call normal alpha compositing physically accurate.
- Optional finite deflection bandwidth, corner behavior, subtle overshoot and jitter. Do not turn everything into visibly noisy vectors.
- Separate historical display effects from optional camera effects (black level, vignette, optics, sensor exposure, lens bloom, limited noise, camera angle if supported).
- Dark screen material/black level that remains luminous rather than crushed or filled with gradients.
- Configurable resolution and contrast, output scaling, repeatable seeded variation and sensible preset limits.

A useful model for phosphor intensity is a fast component and a slow component, each decaying exponentially after a beam hit. E.g. for each component, I(t + dt) = I(t) * exp(-dt/tau) + deposited energy. Use calibrated visual parameters, not made-up measurements presented as historical specifications. Define units and how they relate to frame time, device dimensions, beam scan budget, and exposure.

Consider the total trajectory duration including blanked movement. Over a fixed refresh budget, a more complex trace should not magically get unlimited energy. Expose a controllable refresh rate or scan budget and a perceptible but restrained correlation between scene complexity, brightness and flicker.

### 4.3 Temporal behavior

Use psanim's real supported time interface. Separate:

- scene/object coordinates at time t;
- beam scan order/time within a refresh;
- decay/exposure across refresh intervals;
- output sample frame-rate.

Do not use an independent random brightness for each video frame as a substitute for the scan. Derive small temporal variations from repeatable time/seed/trajectory data. Preserve meaningful across-frame history: if sequential accumulation is unavailable, reconstruct a bounded history from previous scene samples or an explicit state/cache supported by the host. Document which mode supports random seeking versus sequential rendering, and make results stable under reasonable FPS changes.

Avoid arbitrary frame-rate-dependent decay or unstable effects from wall-clock time. Test first frame, start/reset, seeking if supported, frame boundaries, no-motion steady state, and progression after the source disappears.

Allow occasional tasteful high-intensity localized bursts or short pulses without aggressive full-screen strobing. Keep comfortable playback defaults, add a reduced-flicker preset, and make gallery videos user-initiated (no autoplaying intense flashing). Expose animation/effect choices to the artist rather than hardcoding one visual signature.

## 5. Public PostScript API design

Read the existing PSCat and paintkit conventions before choosing exact procedure names. Use a private library dictionary or clear namespace to avoid collisions, no undocumented global stack/data requirements, and balanced save/restore and dictionary/operand stacks even when errors occur. Document stack effects for every public procedure; preserve caller graphics state, handles and resources.

A possible conceptual API, not an imposed set of syntax or an assertion about implemented procedures:

    vx.begin     -- establish explicit display profile/viewport/configuration
    vx.path      -- queue a normal PostScript current path as emitting geometry
    vx.segment   -- explicit line or beam transition
    vx.blank     -- move without depositing light
    vx.dwell     -- intentionally illuminate a point
    vx.color     -- set display palette/intensity selection
    vx.text      -- vector text with the chosen glyph source
    vx.emit      -- render queued trace at a specified time/exposure
    vx.end       -- restore state and close the display context

Provide a short path to first light: load library, select a profile, define ordinary PostScript lines/curves or text, render. Keep the beam command structure extensible without forcing users to manipulate raw data. Verify the actual operators and capabilities; provide runnable examples, not pseudo-PostScript masquerading as a working API.

Public configuration should cover resolution/aspect ratio (including portrait/landscape), phosphor/laser palette, core width, halo response, intensity, beam speed/dwell, refresh budget, decay, exposure, jitter, seed and optional optics. Unit documentation, ranges, defaults, failure cases and versioning are mandatory.

Decide how persistent history is represented, with a memory/cost bound. For huge path counts or high resolution, do not explode computation through naive repeated rendering of the entire scene. Benchmark the actual implementation and record limitations before optimizing.

Keep core artistic rendering in PostScript/PSCat. A thin host layer for orchestration, audio preprocessing, encoding, image comparison or publication is fine where required. Do not replace the library with Canvas/WebGL/HTML CSS glow or an unrelated renderer. Any browser interactive viewer should show actual PSCat/psanim output, or use a supported engine integration clearly documented.

## 6. Vector typography and font functors

### 6.1 Native vector font

Design an original coherent font specifically for beam tracing.

- A single-stroke, mostly geometric alphabet, not conventional font outlines simply stroked with glow.
- Include A–Z, 0–9, space, common ASCII punctuation and symbols useful for a space console: colon, decimal point, sign, slash, brackets, arrows and degree if practical. Lowercase, Greek/math and extended sets may follow later.
- Consistent baseline, cap height, advance metrics, width/spacing, stroke order and economical pen lifts.
- Retain honest apertures, legible disambiguation O/0, I/1, S/5 and B/8. Tune junctions so beam deposition does not make an E look like a blob.
- Provide readable small and large sizes and figure alignments. State coverage and undefined-glyph behavior.
- Evaluate real PSCat Type 3 font facilities; implement a proper native font where supported, and a reusable ordered-stroke glyph data representation for time-aware rendering. If Type 3 cannot supply trace order to an adapter, keep a shared glyph source and explicit drawing entrypoint instead of duplicating glyph geometry.
- Consider the naming and licensing of all glyph data. The first typeface may be called something original (e.g. Vectrex Trace, pending naming checks). Do not copy a specific arcade game's font from its ROM.

Include a specimen with the alphabet, digits, punctuation, readouts, scale/spacing samples, bright against dark, multiple profiles, beam order illustration, and a small text-heavy diagnostic display.

### 6.2 Font functor

Jerome's broader font-functor idea is a PostScript-level transformation from an existing font to a new artistic treatment. Investigate how to preserve the supplied glyph geometry and metrics while transforming its stroke rendering into this medium.

Implement one tested approach, where supported:

- Accept a source font/size and display style.
- Obtain outlines via supported font/glyph/path facilities (test charpath, including font-specific behavior).
- Preserve advance metrics, positioning, scaling, counters and glyph boundary semantics.
- Expose an outline-trace variant as a deliberate vector-display style. This is not a centerline font: outline geometry often yields double contours.
- An optional centerline skeletonization or simplification algorithm is exciting, but it must be a separate, explicitly experimental mode with quality tests. No false claims that arbitrary glyph outlines can always be reduced to the intended original stroke order.
- Where derived font objects are supported, present an actual font functor with a derived Type 3 font or equivalent interface; otherwise provide a renderer/functor-style wrapper, explain its limitations and propose the path to a native font abstraction.

Demonstrate at least two contrasting source typefaces that are available and licensable in the test environment. Show the originals, outline-trace treatment, and original centerline typeface side by side.

## 7. First-session gallery

This is an art project, not simply samples of a software API. Make the output beautiful, atmospheric, and technically revealing. Give each piece its own title and visual composition, with breathing room and a clear focal point. Treat the titles below as prompts, not mandatory names or literal art direction.

### Required static works

1. **First Light** — restrained monochrome vectors against an almost-black physical CRT face, an original space-themed wireframe scene or instrument readout. Establish the authentic look.
2. **Vector Observatory** — beautiful scientific console with original geometric celestial imagery, orbits, fine labels and hierarchy; green, amber or cool-white display.
3. **Chromatic Depths** — original colored wireframe geometry and deep perspective, composition inspired by early color vector displays without reproducing any game board, level or graphics.
4. **The Alphabet in Light** — native font specimen plus font-functor comparisons, including small text at actual screen size.
5. **Four Machines / Calibration Plate** — the same test geometry on different display profiles. Include line weights, corners, crossing/repeated traces, blanks, separated paths, bright points and controlled exposure. Quantitative/diagnostic and aesthetically presentable.

### Required first animated works

6. **XY Dream** — fluid cyclic Lissajous or related X-Y trajectories, changing frequency ratios and phase relationships, varying persistence and beam dwell. Make it feel like real oscilloscope footage, not a spirograph with a neon shadow. Provide a seamless loop when feasible.
7. **Approach** — short original miniature of a lunar descent: animated star/terrain geometry, a uniquely designed wireframe lander, controlled visible descent and successful touchdown, tiny plausible thrust trails, and an original instrument readout. It is a cinematic animation, not a recreation of a specific existing game; landing must visibly complete. The expanded feature film belongs in a later session.
8. **Signal Garden** — a short original color laser visualization, featuring changing parametric forms and at least one legible animated picture (e.g. a flower unfolding, a celestial creature, an abstract bird or a geometric city). Drive defined parameters from a reproducible synthetic soundtrack or supplied feature data. Provide the audio-synced export if feasible with the supported tools, and a documented silent/feature-only fallback.

Aim for at least two compelling, polished animation shots plus the short third study; do not sacrifice the core implementation to make long films. Render examples in actual PSCat/psanim and include source. For animated works choose durations appropriate to each story (roughly 8–30 seconds for initial studies) and a stable output frame rate; publish MP4 and poster images where feasible, without relying on browser-specific codecs alone. Provide WebM only if useful. Keep the content original.

Bonus if the first implementation makes it straightforward: animated vector typography, a projected logo/title reveal of your own design, a terminal diagnostic panel, or a vector creature sketch that could become an avatar. Quality matters more than count.

## 8. Audio and laser architecture

Build the first version in an offline, reproducible manner using original generated audio or a silent synthetic feature stream. Do not hardwire the library to microphone, Spotify or commercial songs.

Define a compact time-indexed audio feature format, with units/normalization, interpolation rules, source sample rate, latency and time origin. Include useful quantities such as amplitude/RMS, low/mid/high band energy, onset strength, beat/phase when reliable. If phase or tempo is inferred rather than exact, label it. Avoid treating arbitrary FFT bins as an artistic score.

Provide separate modes:
- continuous parametric X-Y patterns with audio-derived modulation;
- choreographed laser drawings using ordered points, blanking, corner compensation and palette transitions;
- picture/shape morphing with topology-aware transitions or intentional blanked redraws.

Create a small reusable mapping layer that allows artist-directed composition (cues, motifs, envelopes, intervals, transitions) as well as reactive effects. Make audio/feature time and animation time align deterministically in exported media. Do not use copyrighted recordings unless explicitly supplied with appropriate rights.

This is a software simulation for viewed images/video only, not a physical laser-control or laser-safety product. Hardware ILDA output, scanners and real laser control are out of scope.

Future session: expandable audio analysis adapters, live audio visualization if psanim supports it, structured cue tracks and fully choreographed original planetarium-scale virtual performances.

## 9. Avatar bridge (research and design now, implementation later)

The future creative goal includes vivid, threatening extraterrestrial and robot personalities as if shown on a vector arcade monitor or communications terminal. Develop original designs, not the alien character from Space Fury or a close copy.

Inspect the in-flight psavatar architecture and document a proposed boundary: psavatar owns persona, speech/lip sync, conversation and animation signals; vectrex owns the display rendering, ordered line art, beam parameters and optical response. Reuse psanim's timing contracts. Do not fork or rebuild psavatar in this repo.

Propose a frontend-friendly avatar visual contract: independent paths for skull/head, jaw, eyes, pupils, eyelids, brow, mouth/visemes, antenna/appendages or robot panels; normalized controls for pose, expression, gaze, speech and idle loops; a separate display-style profile; front and three-quarter rendering where appropriate. Avoid requiring dense raster sprites.

Provide concept notes and optionally one simple original expression test using the shared library. No production persona, live LLM, speech engine or finished rig is required in Session 1.

Later ArtColony creative sessions can design:
- an eerie ancient extraterrestrial intelligence with its own silhouette, eye geometry and facial motion;
- a cold machine administrator with mechanical facial plates;
- a sarcastic robot or malfunctioning observation probe;
- an ancient cosmic entity formed from flowing mathematical trajectories.

All should have individual personalities and visually distinct original line language. Capture actual psavatar compatibility status, don't speculate about implemented APIs as fact.

## 10. Engineering structure

Use a straightforward repository layout, adapting to observed ecosystem conventions rather than creating needless framework overhead:

    README.md
    INIT.md
    AGENTS.md                  # only add useful project-specific instructions
    LICENSE                    # choose consistent with existing ArtColony policy, do not assume
    lib/                       # reusable PostScript medium / profiles / font / functor
    examples/                  # small runnable demonstrations
    gallery/                   # original artwork source and metadata
      static/
      animated/
      audio/
    tests/
    scripts/                   # reproducible render, metrics, build, publish
    docs/
      architecture.md
      research-and-compatibility.md
      api.md
      authoring-guide.md
      display-model.md
      typography.md
      animation-and-audio.md
      avatar-bridge.md
      NEXT.md                  # next-session handoff
    site-src/                  # simple gallery website templates
    .github/workflows/

Keep generated media in an appropriate output/artifact path; do not commit bulky temporary render frames or unbounded intermediate files. Use a manifest for each gallery item: title, description, author/source, profile, source path, media paths, parameters, seed, resolution, duration/FPS and audio source/license if applicable. Build a static site from that manifest.

If existing ArtColony conventions indicate a different license or layout, use them and explain the decision. If no licensing direction is known, do not grant rights on Jerome's behalf; document unresolved licensing and avoid publishing third-party asset files lacking redistribution permission.

## 11. Testing and visual iteration — mandatory

Build measurement tools and inspect the actual pixels/motion. A passing unit test or a visually plausible source file is not sufficient.

### Automated checks

- Smoke test library loading and sample execution on pinned PSCat 0.8.0, and at least one short real psanim 0.3.0 render.
- Check state/stack hygiene, namespace collisions, repeated rendering and error behavior.
- Tests for blanking, open/closed and disconnected paths, zero-length segments, degenerate/huge inputs, clipping, transforms and aspect ratio, curve flattening and stroke order.
- Compare exposure after single vs repeated strokes; check decay after extinguishing source; test brightness behavior as speed and complexity change.
- Deterministic fixture for seed/time; test independence from output FPS within documented tolerances, reset and seek where supported.
- Include font glyph coverage, metrics, text placement and path extraction/functor tests.
- Check audio alignment, quiet input, spikes, and interpolation; reject invalid feature data.
- Golden images or tolerant image comparisons for representative profile outputs; keep numerical and visual assertions appropriate to the renderer, avoid fragile exact pixels unless deterministic across supported platforms.
- Record representative rendering performance, output sizes and history/memory bounds on the actual machine. No invented benchmarks.

### Art-director's iteration loop

For each main visual piece:

1. Establish a rough composition and a real reference panel/calibration render.
2. Render at the intended resolution, with several parameter variants.
3. Inspect the actual images and compare full-size crops of intersections, thin segments, corners, lettering, and black areas. For animation, inspect full motion and sample frames across the whole duration, not only the initial frame.
4. Identify the most visually misleading or unconvincing aspect: often excessive halo, lack of energy variation, overly perfect edges, overly saturated palette, unreadable fonts, compositional emptiness or unconvincing motion.
5. Modify the model, profile or composition accordingly. Render again and inspect.
6. Record short iteration notes and before/after examples when useful. At minimum explicitly compare multiple variants of the core profiles and revise each important gallery piece after inspection.
7. Do not stop until the piece is visually impressive, the revised output has been inspected and the requested realism is credible, or there is a concrete documented engine/time limit. Report candidly if the latter occurs.

Favor the realism of illumination over gratuitous filters, and the artistic quality of the actual subject over engineering demonstrations. No generative image model for the final gallery artwork: it is essential that the pictures and animations demonstrate the PostScript library.

Use available image/video inspection capabilities. If direct visual inspection cannot be done in the session, make contact sheets, use actual measurable diagnostics, explain precisely what could not be judged, and make human-review links available. Do not pretend to have visually examined media that was never opened.

## 12. GitHub Pages publication

Remember that Jerome wants to see the results directly in a browser. Build a tasteful, fast, static gallery, using authentic rendered images as the visual centerpiece rather than a fake arcade front end.

- ArtColony/vectrex is a public repo as of the initial brief; confirm before deployment.
- Landing page: a striking genuine work, project description, static and animated exhibits, and links to technical documentation and source. A simple elegant dark museum/display aesthetic.
- Every major piece has a dedicated view or section, accessible title/description, full-size still or playback, downloadable PostScript source and relevant build instructions. Include good poster frames for animations. Load media lazily and avoid autoplay with sound or flashing.
- Add calibration/profile comparisons and type specimen. Include a visible distinction between original art, reference links (if any), and experiments.
- Use relative/base-aware paths for images, fonts, scripts and video when hosted under a project subpath. Avoid embedding original-size MP4 data in HTML.
- Configure a reproducible GitHub Actions build/test/deploy-to-Pages workflow or use the existing suitable Pages publishing convention. Verify the setup against current GitHub documentation and actual repository settings; use minimal permissions. Do not require private local artifacts or credentials for publishing public assets.
- Prefer building pinned versions in CI or using verified compatible artifacts; check that generated gallery files exist and are reasonable sizes. Where a renderer dependency is unavailable on runners, provide a clearly documented authorized artifact workflow.
- Push source and publish the gallery when repository access allows. Expected project URL is https://artcolony.github.io/vectrex/ (verify actual Pages configuration and URL rather than reporting it as live before it is).
- Check the live deployment: HTTP success, landing page, CSS, poster images, full-resolution artwork, videos and source links from a browser, including mobile/narrow layout where possible.
- If enabling Pages requires an owner action or deployment permissions are missing, do not bypass protections. Leave a validated gallery build and workflow ready; give Jerome the exact blocking setting and deployment status. Never claim Pages was published unless verified.

## 13. Proposed order of work

### Milestone A — Investigate and design
Read neighboring projects and release docs. Confirm version pins. Record engine constraints, design a core API and trajectory/time representation, choose prototype visual profiles, implement a tiny first render. No unnecessary framework scaffolding.

### Milestone B — Static medium
Implement the reusable path-to-beam renderer and profile system. Iterate calibration plates and several artistic sources; document API. Establish initial tests.

### Milestone C — Typography
Native stroke font, specimen, outline-based functor feasibility and working treatment. Validate metrics and visual clarity. Make the capture/stroke layer reusable for text and pictorial geometry.

### Milestone D — Time and motion
Integrate psanim 0.3.0 using the actual contract. Implement persistence, dwell/trace timing and controlled flicker, test temporal semantics. Produce XY Dream, Approach and Signal Garden in stages.

### Milestone E — Release-quality gallery
Polish output, review real images/videos, compare display profiles, publish GitHub Pages and verify its links. Automate reproduction and regression checks. Commit small meaningful changes, keep working tree clean, and push.

### Milestone F — Handoff
Write docs/NEXT.md covering stable APIs, dependency pins, library conventions, tested commands, gamma/brightness conventions, visual strengths/weaknesses, performance measurements, open engine gaps, Pages status, gallery sources and recommended next work. Include concrete task briefs and acceptance criteria for:

- Fable creative session: expand typography, static original artwork, and style tuning.
- Astra animation session: a polished longer original lunar-landing short (successful landing; coherent flight and animation), richer audio analysis/feature/score support and performance work.
- Fable laser show session: multi-scene original planetarium visualization, transitions among parametric forms and pictorial imagery, original audio and choreographed spectacle.
- Later collaborative psavatar work: original alien/robot personas and their expressive dynamic vector rigs, after confirming actual psavatar integration contracts.

Prefer a shared foundation and small branches/PRs for follow-on work rather than divergent implementations of the basic display medium. Avoid scope creep into Agora, games, physical laser control, or unrelated infrastructure.

## 14. Definition of done

Session 1 can be called complete only when the following are true, or an explicit, concrete blocker is reported:

- The repo has an understandable library; examples are actually runnable with PSCat 0.8.0 and the animation path actually runs with psanim 0.3.0.
- Four tuned display profiles are visibly distinctive for reasons beyond hue.
- A user can create original still art with short PostScript source and animate the same medium through the supported psanim contract.
- The native vector font and the font functor treatment are separately demonstrated with real outputs and honest capability docs.
- The static gallery includes the required works; the animated gallery includes a genuine XY study, a visible successful landing and an original synthetic audio-driven/feature-driven laser study.
- Rendered media have been inspected, revised and tested. The visual effects do not drown out the content. The result evokes an actual physical display, not a CSS neon sign.
- The GitHub Pages site is deployed and verified, or there is a specific documented external blocker and a working site build.
- Reproduction instructions, test suite, source for all artwork, known limitations and continuation notes are present.

## 15. Working style

Work autonomously and creatively. Make engineering decisions within the scope of the project; document impactful decisions and tradeoffs instead of asking Jerome to approve every small preference. Do not stop after generating an architecture document. Build, execute, look at the output, critique, improve and repeat.

If you must make a tradeoff, prioritize the reusable medium, authenticity, a striking first gallery and dependable release compatibility. Keep a concise progress log and commit history. If your token/time budget becomes limited, leave a tested vertical slice and specific handoff rather than a half-finished rewrite.

At the end, report:
- what was built and genuinely verified;
- exact dependency versions and commands used;
- gallery URL and deployment verification or blocker;
- representative media and best sources to review;
- the important technical and artistic decisions you made;
- honest residual limitations, and the contents of the next-session handoff.

**Make light feel real. Make the art feel alive.**
