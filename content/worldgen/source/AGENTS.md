# AGENTS.md — structure models, placements and reviews

This covers `content/worldgen/source/**`, the Earth placement records in
`content/earth/source/placements/**`, the ground, cover and water corrections beside them
([GROUND.md](../../earth/source/GROUND.md)) and the terrain files in `content/earth/terrain/`. The
root [AGENTS.md](../../../AGENTS.md) still applies; read it first. The general workflow is in
[AUTHORING.md](AUTHORING.md), [ASSET-PACKS.md](../../ASSET-PACKS.md) and the
[medium-fi style guide](../../../docs-src/guide/medium-fi.md).

## Sources: open licences that allow commercial reuse

Every shape, position, orientation, size, colour, terrain fit and review check must rest on a
source whose licence allows commercial reuse. The full rule is
[Source licences](../../ASSET-PACKS.md#source-licences); in practice:

- **Placement and footprint:** use OpenStreetMap (ODbL), orthophotos under a named open licence
  (USGS NAIP, ČÚZK, PNOA, PDOK, IGN, Taiwan NLSC) and Copernicus Sentinel. Use open terrain
  (Terrarium, national open DEMs). Cite OSM elements by type and id, with the version you read.
- **Shape and appearance:** use public-domain, CC0, CC BY and CC BY-SA photographs and drawings,
  government open data, and dimensions, dates and counts stated in published text. Wikimedia
  Commons and the Qualla library are the usual places to find them; check each file's licence.
- **Never:** commercial map imagery or 3D. That means Google Maps, Google Earth, Street View
  (including panoramas on Google Arts & Culture), Esri World Imagery and Wayback, Bing, Apple,
  Maxar, Yandex, Baidu and Amap, and sites that embed them, such as Virtual Globetrotting. Also
  never use all-rights-reserved, NC, ND or "reference only" images, plans and drawings, or any
  source whose licence you cannot establish. Do not open these even to check a value.
- **Ask first:** the Sicily SITR "Ortofoto AGEA 2019" and the Hellenic Cadastre WMS await the
  owner's decision. Leave existing reliance on them, add none, and do not remove it either.
- **No open source:** use a simple generic rule (for example, "rows evenly spaced along the
  mapped axis" or "a 6 × 4 m shed facing the nearest footway"). Write the rule into the record.
  Approximate is fine; reproducing a restricted value is not.
- **Record every source** under `reference-rights/` or `reference-observations.json`: its URL, the
  date you read it, its licence in the page's own words, and the facts you took from it. Never
  commit the file itself (see [Reference material](../../ASSET-PACKS.md#reference-material)).

Older records, planning notes and logs were written before these rules. That includes
[WORLD-HERITAGE.json](structure-catalog/WORLD-HERITAGE.json) target notes, which say things like
"fit the visible row to aerial photographs", and the entries in
[CURRENT-ROUND.md](structure-catalog/CURRENT-ROUND.md). Read "aerial", "overhead" or "panorama"
there as "an open-licence orthophoto, OSM or an open photo", and never as commercial imagery. If
a value you are reviewing rests on a restricted source, re-derive it and say so in the review.

## The worklist

"Unreviewed" means listed in
[structure-catalog/REVIEW-QUEUE.json](structure-catalog/REVIEW-QUEUE.json). Regenerate it before
you start and after each batch, once the GLBs are restored (`pnpm assets:fetch`) or built:

```sh
node packages/worldgen-earth/scripts/build-review-queue.mjs
```

Each entry names its source folder, its placement and status, and `reasons`. Its `geometry` field
tells you how much work it needs:

| `geometry` | Meaning | Work |
| --- | --- | --- |
| `same-as-reviewed` | The model that ships is the one that was reviewed; only inputs, records or the placement changed. | Re-capture, look, confirm the earlier findings still hold, record. Fix the placement if one is listed. |
| `changed-since-review` | The model changed after its review. | Full review of the model. |
| `unreviewed` | There is no model review record. | Full review. Check the sources first. |

`placement: draft, needs an open-source position` is a withdrawn or unplaced draft. Give it a
position from open sources only. If none exists, leave it as a draft and say why.

For the 1,000 catalog entries, the
[readiness ledger](../../earth/structures/readiness.json) and
[PROGRESS.md](structure-catalog/PROGRESS.md) add more conditions. They need shared-surface,
medium-fi and capture-hash evidence. The Qualla batches have their own ledger
(`node content/worldgen/source/qualla-structures/progress.mjs`).

## One model, start to finish

Work one model at a time, in a single pass (see "Fast authoring loop" in ASSET-PACKS.md). Take
batches of about 10–25 from the queue, not the whole list at once.

1. **Read the bundle.** Read its README, `spec.json`, `qa.json`, `map-frame.json`,
   `site-controls.json`, its placement record and its reference records. Note what each value rests
   on. Any value that rests on a restricted source must be re-derived (see Sources above).
2. **Fix what is wrong.** Edit the recipe or the evidence, never only the emitted `spec.json`. Run
   the bundle's generator, which the README or `authoring-index.json` (`generatorCandidates`) names
   and `asset-build.json` registers; shared generators take `--ids=<id>`. Run them with
   `node --import=./packages/worldgen/scripts/install-deterministic-math.mjs <generator> --ids=<id>`,
   then again with `--check`. Then import and build the detail levels:
   `node packages/worldgen/scripts/import-structure-models.mjs --ids=<id>`,
   `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=<id>` and
   `node packages/tooling/scripts/check-medium-fi.mjs --ids=<id> --strict`. Budgets: skyline 1,000
   triangles, district 4,000, street 16,000, closeup 64,000. Faces are drawn from the front only, so
   one that looks the wrong way, or a sheet without a back, is a hole:
   `node packages/worldgen/scripts/check-outward-faces.mjs --ids=<id>` lists them, and wrapping the
   recipe's builders in `outward()` (`packages/worldgen/scripts/outward-faces.mjs`) mends them. Two
   colors or materials on one plane, such as a roof laid on its wall block at the block's own height,
   flicker: wrap the builders in `layered()` (`layered-faces.mjs`, outside `outward()`) and name what
   lies on what. A master with every chair, pane or cable drawn cannot be simplified to the far
   levels: façades vanish, roofs tear and painted bands run together. Model those levels in
   `models/runtime-lods.mjs` from the master's own dimensions, named by `runtimeLodOverlay` in
   `review-scope.json`; `stadium-level-kit.mjs` has the parts, the Maracanã is the example.
   When you move a placement, edit its record under
   `content/earth/source/placements/`. Keep the world-fixed `buildingCutout` over the same
   ground, move `bounds` and `terrainReference` with the model, correct a sea-level elevation by
   the terrain difference, and move the file if its geohash cell changes.
3. **Capture current renders.** Capture the portable views:
   `node packages/worldgen/scripts/capture-structure-models.mjs --ids=<id> --reflections --antialias --fit-shadows`.
   Capture the placed views with shared materials:
   `node examples/world-explorer/test/visual/capture-landmark-library.mjs --ids=<id> --reflections --adaptive-clipping`.
   Capture the medium-fi context views:
   `node examples/world-explorer/test/visual/capture-medium-fi.mjs --ids=<id>`.
4. **Look at the images.** Open every frame you will list as inspected. Use the checklist in the
   style guide's "Review before submitting": silhouette, budget, palette against open daylight
   photos, context at three distances, modes and LOD transitions. For a placement, check the
   footprint, heading and terrain contact against OSM and open terrain.
5. **Record it.** Bind `qa.json` to the current `inputHash`, `sourceHash` and capture reports that
   the tools wrote. Set each review's `status` honestly (`passed` or `pending`). Write notes that
   name the open references and the views that support the decision. Record generic estimates as
   generic estimates with their rule. A placement review binds to the current `placementHash`.
6. **Refresh the ledgers** for the models you changed:
   `node packages/worldgen-earth/scripts/build-structure-readiness.mjs --ids=<ids>` (catalog entries
   only). Then rerun `build-review-queue.mjs`. A model is finalized when it has left the queue, and,
   for a catalog entry, when its readiness record is `ready`.

At a batch milestone, rebuild the indexes, galleries and assets, then run the checks:
`index-structure-sources.mjs`, `index-structure-authoring.mjs`, `build-placement-catalogs.mjs`,
`build-structure-gallery.mjs`, `build-place-gallery.mjs`, `pnpm assets:build`, `pnpm assets:check`,
`pnpm source:check`, and the tests that name the changed models (see AUTHORING.md step 5).

## Rules that keep a review honest

- **Look before you pass.** A review passes only after you have captured the current renders and
  looked at them. If you cannot capture or open images (no browser, no GPU, no network), stop. Say
  so and leave the review `pending`; never record a pass you did not see.
- **Never edit a pin by hand.** Pins are `inputHash`, `sourceHash`, `runtimeHash`, `recipeHash`,
  `placementHash`, `captureReportHash`, `mapGeometryHash` and frame hashes. Never edit one, and
  never copy a current hash into an old review, to clear a blocker. The generators and capture
  tools write them; a review binds to what you inspected. The one exception: a generator that
  asserts its own output pin (`expectedDraftMasterHash`) may have it updated to the value it
  produced.
- **A model is reviewed once** (the owner's rule, 2026-12-20). After its first passed visual review and
  model check, an edit, a rebuild, a changed shared helper or new detail levels do not reopen either.
  Do not recapture or re-review a model only because a hash moved, and do not rewrite the review's
  hashes: they record what was looked at. Look again when you change a model's shape or look on
  purpose, for your own work; nothing waits for it. A model that has never passed still needs a real
  review, and a moved placement still needs its fit checked.
- **Do not overstate precision.** A heading chosen by rule is "approximate", with an honest
  uncertainty. Use `orientationPolicy: "approximate-visualization"` where it fits.
- **Do not take over neighbours.** Never invent an OSM id or claim a neighbouring building.
- **Stop and ask the owner** before you:
  - rely on a source whose licence is unclear;
  - withdraw, add or delete a placement or a landmark;
  - edit a shared module used by many bundles, such as
    `content/worldgen/source/structure-catalog/*.mjs` or the helpers in
    `packages/worldgen/scripts/`;
  - change review or release policy.
- **Git is read-only.** Leave changes in the working tree and report them: which models passed,
  which are still pending and why, and the sources each now rests on.
