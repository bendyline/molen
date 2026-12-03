# meshbench task pack

What meshbench tests and how an answer becomes a judged model. Gezel's harness
(`evals/src/meshbench` in the Gezel repository) owns models, trial daemons, judges, statistics
and reports, and runs this program only through the bench-pack contract (schema version 2); see
its `MESHBENCH.md` for the method.

It is plain ESM with no build step and no dependencies of its own: three.js, glTF-Transform,
Playwright, pngjs and sharp resolve through `packages/tooling`, as `model-sheet.mjs` does. Build
the workspace once (`pnpm -r build`) and keep Playwright's Chromium installed.

```sh
node scripts/meshbench/cli.mjs describe --split all        # the manifest a harness reads
node scripts/meshbench/cli.mjs cases                       # each case's prompt, checklist, choices
node scripts/meshbench/cli.mjs references --out .artifacts/meshbench/refs
node scripts/meshbench/cli.mjs local --case dining-chair --from fixtures/reference/dining-chair.parts.json --out .artifacts/meshbench/chair
node scripts/meshbench/cli.mjs plant-defect --glb <file> --kind detach --reference suburban-house --out <file>
node --test scripts/meshbench/test/meshbench.test.mjs
```

## What is here

| Path | What it is |
| --- | --- |
| `fixtures/cases.json` | 48 test cases and 12 dev cases in six families and three tiers: prompt, weighted checklist, eight identification choices, opt-in lint |
| `fixtures/primers/` | the text each arm sends: output contracts, building guidance and size card, the parts document primer |
| `fixtures/reference/` | hand-built parts documents for 11 cases, and which part each planted defect hits |
| `lib/formats/parts.mjs` | the parts document compiler (grew from the removed `molen/structure-recipe@1`) |
| `lib/render.html`, `lib/render.mjs` | the fixed renderer (trimmed from `packages/entities/scripts/model-sheet.html`) and the sandboxed three.js builder |
| `lib/lint.mjs` | geometry lint from the GLB alone |
| `lib/defects.mjs` | planted defects and negative controls for the judge-validity study |
| `lib/arms.mjs`, `lib/run.mjs` | what each arm asks and the generate → build → check → feed back loop |

Outputs are build products and stay out of Git (`.artifacts/`, or the harness's run directory).

A planted defect must break the case's request or visibly break construction: three legs where
four were asked for, a feature buried, a part floating. Damage the request does not care about
(two slats where it asked only for "slats", one of two back posts while the slats still hold the
backrest) is no test of a judge, so `defects.json` targets each defect at a part whose loss the
checklist names, and marks a defect that cannot do that for a model with `false`. The reference
folder feeds only the validity study and is left out of the fixture hash.

## The parts document in one example

```json
{ "format": "parts@1", "colors": { "wood": "#a8743f" }, "parts": [
  { "id": "leg", "shape": "box", "size": [0.045, 0.45, 0.045], "color": "wood", "at": [0.2, 0, 0.19], "mirror": ["x", "z"] },
  { "id": "seat", "shape": "box", "size": [0.46, 0.045, 0.44], "color": "wood", "on": "leg" }
] }
```

A part is anchored at its bottom-center; `on`, `under` and `against` place it relative to an
earlier part, so the model never computes a coordinate the compiler can. Sizes are world-space
boxes after `axis`, rotations are degrees, and errors name the path and suggest the fix. If the
format earns its place in the benchmark, it is the candidate for a `molen/model@1` beside the
film and game documents.
