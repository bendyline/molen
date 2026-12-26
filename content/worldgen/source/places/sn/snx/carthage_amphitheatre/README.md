# Carthage Amphitheatre

The excavated amphitheatre at Carthage in 2017, with its low oval wall, the open passage and its arch, the chapel block with the twisted column, and protective railings.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-003.PROGRESS.md).

- [Carthage Amphitheatre](https://qualla.com/carthage-amphitheatre/)

The model represents the surviving excavated amphitheatre and modern site fittings seen in April 2017. The vanished Roman upper tiers are outside this dated scope.

The named archaeological outline, retaining wall and mapped ruins constrain the surviving structures. The heritage institute gives the arena dimensions. The western quarter of the oval wall is not mapped and follows the same oval. The places of the two arches in that wall, of the arch over the passage and of the stair are read from photographs, good to a few meters. The overgrown limb of the ruins on the northwest side of the passage is not opened. Wall breaks and original masonry courses are simplified.

The original Terrarium grid remains intact. A narrow modeled opening exposes the photographed passages in the viewer. The excavated floor depth and paving datum are estimates.

Build: `node content/worldgen/source/places/sn/snx/carthage_amphitheatre/models/generate-carthage-amphitheatre.mjs`. Add `--check` to verify exact regeneration. 4485 triangles; 5 materials; no embedded photographs.
