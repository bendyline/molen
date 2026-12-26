# AGENTS.md — building on molen

molen is an **AI-legible 3D experience engine**: a deterministic headless simulation **kernel**
(no DOM/three.js; runs in a Web Worker and in Node) + a three.js **client**, joined by a message
protocol, over a data-only **schema** package, with an agent **tooling** package (the `molen`
CLI + an MCP server) on top. Its #1 design goal is that an agent can build a complete small
experience with **zero human intervention** from shipped docs, schemas, and the headless loop.

> **Building an app on Molen? You do not need this repository.** Install from npm
> (`npx @bendyline/molen-tooling new <name> [--template <sample>]`), then read the version-locked
> docs bundle at `node_modules/@bendyline/molen-tooling/dist/docs-src/llms.txt`; every scaffolded
> project carries its own `AGENTS.md` pointing there. Samples play at https://molen.dev/play/ and
> content packs come from `molen pack fetch https://molen.dev/packs/index.json`. This file is for
> agents working **on** the engine.

## START HERE

1. Read the shipped agent bundle: **[docs-src/llms.txt](docs-src/llms.txt)** (index) →
   [docs-src/guide/agent-loop.md](docs-src/guide/agent-loop.md) (the loop) →
   [docs-src/guide/scripting.md](docs-src/guide/scripting.md) (game logic).
   For prompt-driven models and textures, continue to
   [docs-src/guide/3d-model-assets.md](docs-src/guide/3d-model-assets.md);
   [docs-src/guide/content-overview.md](docs-src/guide/content-overview.md) maps which content is
   a baked GLB and which the engine generates at runtime, and how the two meet. Anything drawn in
   the Earth view (buildings, styles, palettes, landmarks, vehicles, props) follows the
   [medium-fi style guide](docs-src/guide/medium-fi.md); the corpus audit and its backlog are in
   [content/worldgen/source/MEDIUM-FI-REVIEW.md](content/worldgen/source/MEDIUM-FI-REVIEW.md),
   and the whole-scene review of the World Explorer against that guide, with its backlog, is in
   [examples/world-explorer/VISUAL-REVIEW.md](examples/world-explorer/VISUAL-REVIEW.md); the
   review from eye height (houses, doors, yards, planting, animals) is in
   [examples/world-explorer/GROUND-LEVEL-REVIEW.md](examples/world-explorer/GROUND-LEVEL-REVIEW.md),
   and the review of generated buildings in towns around the world (regional families, roofs,
   rows, places of worship) is in
   [examples/world-explorer/BUILDING-DIVERSITY-REVIEW.md](examples/world-explorer/BUILDING-DIVERSITY-REVIEW.md),
   followed by a survey of 31 towns, villages and wild places against photographs of them
   (invented streets, how tall an unmeasured building is drawn, mid-rise blocks) in
   [examples/world-explorer/WORLD-SURVEY-REVIEW.md](examples/world-explorer/WORLD-SURVEY-REVIEW.md).
   Vehicles, people, animals and other moving models also follow
   [content/entities/MODEL-QUALITY.md](content/entities/MODEL-QUALITY.md) (proportion archetypes,
   family review, the `model-sheet.mjs` review tool).
2. Build once, then drive everything through the CLI (or the MCP server, which mirrors it):

```sh
pnpm install && pnpm assets:fetch && pnpm -r build  # restore GLBs, then build before checks
node packages/tooling/dist/cli.mjs --help  # NOTE: dist/cli.mjs (.mjs, not .js)
node packages/tooling/dist/cli.mjs new my-experience   # scaffold a runnable starter
```

If `molen` is on your PATH (via the `bin`), drop the `node packages/tooling/dist/cli.mjs` prefix.

## The truth rule (important)

- **`docs/`** is the original **DESIGN PLAN**: historical, not maintained, and it may lag the code
  (see [docs/README.md](docs/README.md)). Treat it as intent, not fact.
- **`docs-src/`** (shipped docs bundle) and **`packages/`** (the implementation) are the
  **shipped truth**. When they disagree with `docs/`, trust `docs-src/` + `packages/`.
- `search_docs` / `molen docs search` default to `docs-src/` only; pass `--design` to also search
  `docs/` (those hits are tagged `[DESIGN PLAN]`).

## Names

- **Molen** is the engine and product name.
- `molen` is the private root package name, the CLI executable (shipped as the `molen` bin of
  `@bendyline/molen-tooling`), and the serialized format namespace (`"format": "molen/<kind>@n"`).
- `@bendyline/molen-*` is the npm scope for every published package (`@bendyline/molen-<name>`,
  e.g. `@bendyline/molen-kernel`). It is the real scope, not a placeholder — never introduce a
  second scope or an unscoped package name.
- Private workspace members use the same shape: `@bendyline/molen-examples-<name>` for the demos,
  `@bendyline/molen-docs-site` for the site.

## The headless loop (the inner dev loop)

```sh
molen validate scene.json                                  # cheap; do it constantly
molen sim run scene.json --ticks 30 --setup ./setup.mjs --commands cmds.json --assert checks.json --hash
molen shot scene.json --ticks 30 --camera 0,6,16 --look 0,0,0 --out shot.png
molen replay demo.replay.json --setup ./setup.mjs         # localizes divergence on mismatch
```

Discover the surface without reading source:
`molen describe`, `molen schema list|get <kind>`, `molen components`, `molen component <name>`.
The MCP server exposes the same operations as tools (`molen mcp`); see llms.txt for the list.

## Authoring an experience

- **Data**: a `scene.json` (`molen/scene@3`) with `prefabs` + `entities`, the `commands` the
  scene accepts (optionally with JSON Schema payloads), custom `components` it declares, and
  `camera` / `input` / `physics` / `terrain` blocks the runtime consumes — entities may
  instantiate project-registry types from `molen/types@1` docs bound by a `project.json` (see
  docs-src/guide/project.md). Components are validated against a known vocabulary —
  `molen components` lists it; typos get did-you-mean, near-miss custom names get a notice.
- **Logic** (see scripting.md): **scene-data `scripts`** in the manifest (`code` inline or
  `path` file refs) — deterministic, no build step. Scripts handle input with
  `molen.onCommand`, so a complete game is data + scripts. A **`setup.mjs`** (or a
  `defineExperience({...})` result) adds ECS systems in other phases and typed authoring; set
  `"setup"` in project.json and every op picks it up.
- **Browser**: the same manifest runs in a Worker (`buildWorld` installs its scripts) and the
  page mounts on it with `await mountExperience` (docs-src/guide/browser-mount.md). Every client
  factory is async because it picks a graphics backend — `backend` defaults to `'auto'` (WebGPU,
  falling back to WebGL); capture paths pin `backend: 'webgl'`.
- **Scripts are TypeScript and type-checked**: author `scripts/*.ts`; types are erased where the
  scene is loaded (whitespace-preserving, so error line numbers still match the file) — the
  tooling loader in Node, `molenScripts()` from `@bendyline/molen-client/vite` in the browser.
  `molen types gen` writes `molen-scripts.d.ts` + `tsconfig.json` beside each scripts directory
  (component names, entity ids, command payloads, `config`) and `molen scripts check` checks the
  scripts against them, so a component typo or a bad payload is an error before the first tick.
  Only erasable syntax is allowed (no enums/namespaces/parameter properties); `.js` still works.
- Determinism is the headline guarantee: route randomness through `molen.rng` / the world RNG and
  math through `molen.math` (dmath). The script Compartment has no `Math.random` and shadows
  `Date`/`Intl`/`Promise`, so a script cannot break determinism by accident.
- **Scripts are not sandboxed from the host.** A script runs with the authority of the process
  that evaluates it, and the CLI and MCP server evaluate a manifest's scripts **in-process**:
  treat a `scene.json` like source code and only run manifests you would run as a program. The
  Compartment and its tamed endowments buy determinism, not containment — intrinsics are shared
  and mutable, and the host global is one expression away. A kernel-only host (a Worker, a
  dedicated Node process) can opt into the real boundary with `hardenScripts()` from
  `@bendyline/molen-kernel`; see the "Script trust" section of
  [docs-src/guide/scripting.md](docs-src/guide/scripting.md).
- Reads are immutable: `world.get` / `molen.get` return the stored object (frozen in dev). Never
  mutate what you read; `set`/`patch` install a new object.

## Sources for models, placements and reviews

Every model, placement, terrain fit and review in this repository ships under an open licence, so
everything it rests on must allow commercial reuse. The rules are in
[content/ASSET-PACKS.md](content/ASSET-PACKS.md#source-licences); in short:

- **Use** public-domain, CC0, CC BY and CC BY-SA sources. Also use OpenStreetMap (ODbL),
  government open-data licences (OGL, Etalab, dl-de, OGDL) and orthophotos released under one of
  these licences, such as USGS NAIP, ČÚZK, PNOA, PDOK, IGN and Copernicus. A plain fact stated in
  published text, such as a height, span, date or count, may be cited from any reputable source.
- **Never use** commercial map imagery or 3D, not even as a check. That means Google Maps, Google
  Earth, Street View (including its panoramas on Google Arts & Culture), Esri World Imagery and its
  Wayback archive, Bing, Apple, Maxar, Yandex, Baidu and Amap, and any site that embeds them, such
  as Virtual Globetrotting. Never use all-rights-reserved, non-commercial (NC), no-derivatives (ND)
  or "reference only" photos, plans and drawings, or anything whose licence you cannot establish.
- When no open source settles a value, use a simple generic estimate and write down its rule. Being
  approximate is fine. Copying a value from a restricted source is not.
- Do not add reliance on the Sicily SITR "Ortofoto AGEA 2019" or the Hellenic Cadastre WMS. Their
  licences await the owner. Ask before relying on any other source whose licence is unclear.
- Older planning notes and logs, such as `WORLD-HERITAGE.json` targets and `CURRENT-ROUND.md`, can
  say "aerial", "overhead" or "panorama". These were written before this rule. Read them as "an
  open-licence orthophoto or OSM", or skip that step.

Before any model, placement or review work, read
[content/worldgen/source/AGENTS.md](content/worldgen/source/AGENTS.md). It covers the review loop,
the model check every structure must pass, the
review worklist and what counts as a finished review.

## Git is the owner's (hands off)

Models and agents do **not** perform git operations in this repo. No `git commit`, `add`,
`stash`, `checkout`/`switch`, `branch`, `reset`, `rebase`, `merge`, `push`, `worktree`, tag, or
history rewriting — and no PR creation. Git semantics (branching, commit boundaries, messages,
merging, releases) are managed by the owner. Read-only inspection (`git status`, `git diff`,
`git log`, `git show`) is fine. Leave your work in the working tree and say what changed.

## Build invariant & conventions

- **Build before typecheck/test**: packages consume each other's `dist`. The root scripts encode
  this (`pretypecheck`/`pretest:unit` rebuild the library packages); run `pnpm typecheck`,
  `pnpm test:unit` from the root, or `pnpm -r --filter './packages/**' build` first if invoking
  `tsc`/`vitest` in a package directly. `pnpm test:golden` additionally stages shared packs once
  and builds the examples with golden suites. `pnpm assets:test` builds its schema prerequisite,
  including when asset restoration downloads or reuses cached GLBs without compiling packages.
- **Agents check what they changed**: run lint, typecheck and tests for the packages you touched,
  once, and say what you did not run. Run the full CI set only when the owner asks. For a
  performance, memory or visual fix, measure or capture the reported case once before and once after.
  The full CI set is `pnpm verify` (lint, typecheck, source and docs checks,
  test:unit, test:lods, production audit), then `pnpm smoke:packed` (the release tarballs installed with npm
  into a fresh project), `pnpm docs:site:check` and `pnpm test:golden`. `pnpm all` is all of it in order.
  The Release workflow runs CI itself on the commit it releases and tags nothing until that run
  passes; neither it nor Site repeats a check of its own, so a green `pnpm all` means a release will
  not fail on a check you could have run yourself. `pnpm docs:gen` regenerates `docs-src/schemas/*.md`
  (including components.md) from the registry; `pnpm docs:site:gen` regenerates the public site in
  [docs-site/](docs-site/README.md) — API reference from the built `.d.mts`, CLI/MCP reference
  from `OPS_CATALOG`, sample pages from `examples/`. Preview it with `pnpm docs:site:dev`. Pages
  follow [docs-site/STYLE.md](docs-site/STYLE.md), which `pnpm docs:site:check` enforces.
- **Model-only iteration is a targeted loop**: for structure recipes, specs and model metadata,
  generate/import only the changed IDs, then pass
  `node packages/tooling/scripts/check-structure-models.mjs --ids=<ids>` before taking any picture. It
  finds what a still hides (flicker, holes, levels that come apart); `pnpm source:check` fails while a
  new model has never passed; a model that has passed once is not asked for again. Validate source/runtime hashes and inspect the affected renders and
  shared-material bindings. Compare walls, roofs and distinctive
  accents with the same daylight photos during the placed review, including at skyline and
  district distances. Record the observed colors and the basis for any muted palette in the
  existing QA notes. Use the [matched-camera color check](content/ASSET-PACKS.md#fast-authoring-loop)
  for an older preview with a visible mismatch. Reuse current package builds.
  Do not run the repository-wide suite above, npm audit, documentation builds, packed-install
  smoke tests, or every model generator after each model or chat turn. Refresh catalogs and the
  lock for a meaningful batch; use the full source rebuild once at a batch milestone to prove
  reproducibility. Full engine CI belongs to release CI and to runs the owner asks for;
  dependency audits belong to dependency/security work and CI. See the targeted authoring loop
  in [content/ASSET-PACKS.md](content/ASSET-PACKS.md). This is the owner's model-workflow exception
  to the general CI guidance above.
- **ESM-only, Node ≥ 22.13.** Subpath exports matter: `@bendyline/molen-kernel` also exposes
  `/testing`, `/kinematics`, `/character`, `/scripting`, `/terrain`, `/platformer`,
  `/determinism`, `/content`, `/vehicles`, `/aircraft`, `/trials`, `/world`; `@bendyline/molen-client`
  also exposes `/camera-track`, `/vite`, `/vehicles`, `/aircraft`, `/navigation`, `/markers`, `/audio`, `/snow`,
  `/console`, `/video`;
  `@bendyline/molen-terrain` and `@bendyline/molen-ambient` expose only `/kernel` and `/client`
  (no `.`); `@bendyline/molen-figures` adds the host-side `/look` (pure data) and `/designer`
  (designer model and preview, three.js, no kernel runtime).
- **Content lives in `content/`, not in packages.** Each `content/<pack>/` directory builds into
  one content pack (`molen pack build content/<pack>`). CLI ops find packs through the project's
  `packs`, `MOLEN_PACKS`, or a worldgen op's `--pack`; see [content/README.md](content/README.md).
- **Render evidence stays local.** Inspect current renders during model authoring, but keep bulk
  turntables, detail shots and medium-fi images in ignored `shots/`, `medium-fi/` or `.artifacts/`.
  Git keeps source inputs, concise hash/command/review reports and one or two small summary
  previews per model. Source textures and heightmaps remain required inputs. Captures are
  never archived or published; `pnpm source:check` rejects tracked ones. Reference photos, PDFs and
  other research copies are scratch the same way: Git keeps each one's URL, date, license record and
  the facts taken from it, never the copy. See the review image and reference policies in
  [content/ASSET-PACKS.md](content/ASSET-PACKS.md).
- **GLBs are build outputs, not Git content.** Generators in Git (listed in `asset-build.json`)
  write every GLB. The asset bundle is named after its inputs (`asset-build.json`, the generator
  scripts and their imports, masters and declared source data), never its outputs; there is no
  lock file. `pnpm assets:fetch` downloads the release for the current inputs (or builds from
  source when it is not published yet); `pnpm assets:build` builds from source with no download.
  After a batch of model changes, run `pnpm assets:build` then `pnpm assets:check`, and commit the
  source; never commit a GLB or an `asset.json` under `assets/`, or upload anything.
  `node scripts/asset-packs.mjs key --explain` names the inputs that changed. CI builds a bundle
  whose inputs are unpublished and publishes it from `main`. Generators must be byte-deterministic
  on every OS and CPU; in generator code write `Math.pow` for any exponent but 2 or 0.5. See
  [content/ASSET-PACKS.md](content/ASSET-PACKS.md). Runtime content packs are separate.

See [CONVENTIONS.md](CONVENTIONS.md) for the full convention list.
