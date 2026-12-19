# A proposed avatar adapter

Inspected PSCatLabs/psavatar main at
[47eead1](https://github.com/PSCatLabs/psavatar/tree/47eead1e51da605d31747353ae7ed12789fc166b),
matching the local checkout. Remote branches at review were main and gh-pages
(7489e0e06d259b6f2fe9a462911f10d53ed56192). The open PR list was empty.
The following distinction matters when developing in parallel.

**Committed upstream.** docs/performance-schema.md, gallery/companion-happy
and its events.jsonl describe a version 1 clip with microsecond events, sequence
numbers and one view. Clip::sample evaluates pose from immutable input.
Visemes are AA, EE, O, FV, mid, MBP and rest. docs/illustration-api.md defines
describe, pose, mixPose, anchors and draw inside Avatar. A style can replace
paint or specific parts and needs explicit model compatibility
(docs/style-authoring.md and examples/wash.ps). A fill-based paint hook alone
does not recover intended centerlines.

**Proposal here.** Keep actor identity, speech, gestures, idle dynamics,
viseme interpolation and cancellation upstream. For each psanim sample,
evaluate the performance at round(1e6 × vx.time) microseconds with an
explicit pre-roll policy. Pass the resulting normalized numeric pose and
actor/view ID to an original geometry rig. Allow separate front and right
three-quarter path sets with stable anchors. Supply the display profile
separately to vx.render. Emit in order, blanking between independent paths.

| Proposed groups | Upstream inputs to use |
|---|---|
| cranium, housing and antennae | view 0/1, tilt, turn, breath and lift in −1…1 |
| eye rims, pupils, lids, brows | gx, gy, lid, brow, asym in −1…1 and blink 0…1 |
| cheek panels, jaw hinge, mouth and tongue | smile in −1…1, jaw, tongue and roundness in 0…1 |

A possible administrator is a stack of three sliding triangular shutters
around an off-axis aperture. An older creature might have two crescent
eyelids sharing a suspended jaw and a slow travelling wave along its crown.
Keep idle motion in the pose layer. The renderer can alter focus and emission
without changing expression. No actor, registration, event parser or voice
integration ships here. Recheck the upstream revision before implementing.
