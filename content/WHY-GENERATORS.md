# Decision record: models are generator scripts

Status: in effect. Written down as a rule on 2026-09-28; binding since 2026-10-08.
Recorded 2026-12-10, after the fact. No record from the time compares the alternatives, and the
history before 2026-09-22 is not in this repository. This record reconstructs the decision from
the repository: its design plan, its commits and the pipeline that depends on it.

## Decision

Every model the engine ships is the output of a deterministic program checked into Git, almost
always JavaScript run in Node. A GLB is a build output, never the source of truth. Where a family
of shapes reduces to a known set of parameters, the source is a data document instead of code:
building styles, figure descriptors, material graphs, liveries. Textures follow the same rule:
shared surfaces are `molen/matgraph@1` graphs baked at runtime, and the few PNG libraries (the
aircraft cockpit finishes) are written by a script.

## How it was reached

It was not chosen up front. The design plan stayed neutral, practice converged on generators, and
the build system then made them a requirement.

| Date | What happened |
| --- | --- |
| Design plan | [docs/11-3d-model-assets.md](../docs/11-3d-model-assets.md) says the asset scaffold "should not assume Blender, an image model, or a particular geometry generator", and keeps complex modeling in DCC or specialized generation tools. Code was for "simple deterministic geometry". |
| 2026-09-03 | The red barn test, before this repository's history: a text-to-image base-color texture, PBR maps derived by script, geometry from `generate-barn.mjs`. It proved import, verification and headless capture end to end. |
| 2026-09-22 | First check-in. GLBs are committed in Git. |
| 2026-09-28 | `7d092029ec` moves the GLBs out of Git into release snapshots pinned by `asset-lock.json`. `cf4346c3c0` adds "Prefer a generator for anything new", the byte-determinism rule and the five vehicle masters as the only exception. |
| 2026-10-08 | `d4d884c127` deletes `asset-lock.json` and adds `scripts/asset-inputs.mjs`, which names the bundle after its inputs. A model without a deterministic generator can no longer take part in a reproducible build. |
| 2026-12-10 | 4,835 generator jobs and about 6,300 imports. |

The shipped guide, [3D model assets](../docs-src/guide/3d-model-assets.md), still leaves the tool
open for projects built on Molen. The rule here governs the engine's own content.

## Why generators

These are the properties the pipeline relies on today. They explain why the approach held; they
are not a record of the original reasoning.

1. **The author cannot see, but can compute.** A model writing code works in measurements. The
   Space Needle's generator carries its 605 ft height, the OpenStreetMap part IDs of its footprint
   and a source for every dimension, next to the geometry they produce.
2. **Code reuses code.** Generators import shared kits (`place-recipe-kit.mjs`,
   `place-master-emitter.mjs`, `architectural-surface-authoring.mjs`) and engine code itself:
   six landmarks take their statues from `packages/figures`.
3. **Changes are small and reviewable.** An edit is a diff to a recipe, and the authoring loop
   regenerates and imports only the changed IDs.
4. **Determinism makes the build content-addressed.** Byte-identical output on every machine lets
   the bundle be named after its inputs, keeps GLBs out of Git, and makes `pnpm assets:fetch` and
   `pnpm assets:build` interchangeable.
5. **It fits the target look.** The [medium-fi style](../docs-src/guide/medium-fi.md) is a
   bright polygonal model railroad, made of the flat and lathed hard surfaces code builds well.
6. **One language with the engine.** Generators run in the same Node as the build, need no extra
   install, and write GLBs with the engine's own `encodeGlb`.

## Alternatives

| Option | Where it appears | Why it is not the default |
| --- | --- | --- |
| Parameter documents (JSON) | Building styles, figures, material graphs, liveries, regional catalogs | Preferred wherever shapes reduce to known parameters. A unique landmark does not: it needs loops, functions and imports |
| Mesh data as JSON | The trees and boulder's `model.json`, read by `generate-json-models.mjs` | Raw vertex arrays. Workable for six simple shapes, but nobody edits them by intent |
| Committed binary GLBs | The five vehicle masters | Their generators were lost, so the binary is the source and can only be replaced, not edited |
| Text-to-image textures | The red barn's wood | Usable for base color. Data maps (normal, roughness) are derived by code, since image models do not keep their semantics |
| Text-to-3D models | Not used | No measured dimensions, no deterministic bytes, uncontrolled topology, no license record |
| DCC scripting (Blender Python) | Not used | Also code, with a heavy dependency and no shared language with the engine. Lantern Dungeon's Python generator uses only Pillow |

## Consequences

- Generators are long. The Space Needle's two files total 1,272 lines.
- The author cannot see its output, so render-and-review is part of making every model: the
  [medium-fi checklist](../docs-src/guide/medium-fi.md#review-before-submitting),
  [entity model quality](entities/MODEL-QUALITY.md) and the vehicle photo overlays. Proportion
  errors that a modeler would see at once survive until a render shows them.
- The build is large: about 4,800 generators and 44 GB of GLBs, built in one CI job with a
  355-minute limit. Generator code must stay byte-deterministic on every OS and CPU (the
  `Math.pow` rule in [Repository GLBs](ASSET-PACKS.md)).
- Organic, sculpted shapes are poorly served. The only organic generator is the figures
  capability, which is parametric and runs at runtime.
- A lost generator turns a model into a binary that cannot be edited, as the five masters show.

## Revisit when

- a class of model needs sculpted or organic forms that figures cannot provide;
- a generation tool produces dimension-accurate, deterministic, licensable models;
- the full build no longer fits in CI.
