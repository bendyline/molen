# CONVENTIONS

Conventions for working in the Molen monorepo. Start at [AGENTS.md](AGENTS.md).

## Names

- Product **Molen**; private root package and CLI bin **`molen`**; serialized format namespace
  **`molen/<kind>@n`**; npm scope **`@bendyline/molen-*`**. The scope is final, not a placeholder.
- One naming shape everywhere: a published package is **`@bendyline/molen-<name>`** (a capability's
  kernel/client halves are subpath exports of it, never separate packages); a demo is
  **`@bendyline/molen-examples-<name>`** and private; the site is **`@bendyline/molen-docs-site`**
  and private. The CLI is published as the `molen` bin of `@bendyline/molen-tooling` — the
  unscoped `molen` name on npm belongs to an unrelated package.
- Package `description` fields start with **Molen**, never the pre-rename "Experience engine": npm
  and the generated API index print them verbatim.
- The plan's `@bendyline/molen-docs` package was never built: the shipped docs bundle lives inside
  `@bendyline/molen-tooling` (`dist/docs-src`). Don't create it.

## Shipped docs are written for npm users

- The reader of `docs-src/`, package READMEs, the samples' READMEs and molen.dev has installed from
  npm and never cloned this repository. Commands are `npx molen …` / `npm …` run inside their
  project (or a `--template` copy of a sample), never `pnpm …` or `node packages/tooling/dist/cli.mjs`.
  Something that genuinely needs the repository (regenerating a catalog, the golden suites) says
  "in the engine repository" where it starts.
- Samples reach users three ways, and a sample page names each that applies: play it at
  `molen.dev/play/<id>/` (the site build stages every example's `dist/`), copy it with
  `molen new <name> --template <id>` (the smaller samples ship in `@bendyline/molen-tooling`
  `dist/templates/`), read it on GitHub. A sample README runs from the sample's own directory, so
  the same commands work in the repo and in a copy; link outside the sample with absolute URLs.
- Content packs reach users from `molen.dev/packs/index.json` (`molen pack fetch`), staged by the
  site build from `content/`. Document that, not `content/` paths.
- Every molen.dev page follows [docs-site/STYLE.md](docs-site/STYLE.md): the look (tokens in the
  theme, never on a page), one `#` title, a lede, nested headings, a language on every code block,
  GitHub alerts (`> [!TIP]`) rather than `:::` in `docs-src/`, and "in the engine repository" before
  any `pnpm` or `node packages/…` command. `docs-site/scripts/check-style.mjs` (in
  `pnpm docs:site:check`) enforces the mechanical rules.
- Links out of `docs-src/` are absolute (`https://github.com/bendyline/molen/…` or
  `https://molen.dev/…`): a relative link that climbs out of the bundle is dead inside the npm
  tarball and dropped on the site. `scripts/check-shipped-docs.mjs` (in `pnpm lint`) enforces it.

## Truth vs plan

- `docs/` = historical design plan (may lag the code); `docs-src/` + `packages/` = shipped truth.
  Don't implement against `docs/` without checking the code.

## Build & test

- Use the exact pnpm version in `package.json` locally and in CI. pnpm 11 audits through npm's
  bulk advisory endpoint; pnpm 10 uses the legacy endpoint that timed out in CI. Keep
  `audit:prod` at `--prod --audit-level critical`, with registry failures still failing the check.
  `pnpm-workspace.yaml` explicitly skips esbuild's install script as before; its platform binary
  comes from an optional dependency.
- Regression checks use the Node major in `.node-version`, shared by CI and Release; any release
  of that major works. `dmath` still re-exports native transcendentals, and their bits follow the
  V8 line: native fractional powers differ between Node 22 and 24, enough to change figure
  animation phases by about 1e-15 and invalidate a pinned hash. The root test/verify entry points
  check the major first (`pnpm build` does not). Published packages still support Node ≥22.13; the
  packed-install CI job tests Node 22 independently of the regression fixtures.
- `pnpm build` compiles and bundles; it does not execute unit or browser assertions.
  `pnpm verify` adds the headless checks, while `pnpm all` includes the browser golden tests.
- Biome respects Git ignore files and checks authored source, including app HTML and inline SVG
  accessibility. Pinned Americana SVG inputs and archived reference/licensing HTML under model
  source bundles are excluded: they are upstream evidence, not maintained UI. Preserve their
  original bytes and hashes; fix accessibility in the application that presents the content.
  Generated data (glyph atlases, PMTiles extracts) is excluded too; other content JSON, place
  model scripts and the generated source galleries (`content/worldgen/source/*/gallery.html`)
  may be up to 16 MiB before Biome skips them. Fix a gallery finding in its generator, then
  regenerate: each generator's `--check` compares the page byte for byte.
- **Format generated text with `biomeFormat`** (`scripts/biome-format.mjs`), never by piping it to
  `biome format` with `execFileSync`'s `input`. On macOS that pipe now and then never delivers
  end-of-input, and the build waits on an idle Biome forever; the helper gives Biome a file, with a
  timeout and one retry. Three scripts still pipe because editing them is expensive:
  `packages/worldgen/scripts/format-json.mjs` reruns some 3,300 asset jobs and stales their
  captures, `scripts/import-asset.mjs` re-imports every model, and `generate-site-structures.mjs`
  moves the bundle key. Switch each when it next changes for another reason.
- Place model scripts (`content/worldgen/source/places/**/*.mjs`) and the shared recipes listed in
  `authoring-index.json` feed `modelInputHash`, which capture and placement reports record. A
  lint-only edit to one of them outdates its captures and reviews. Biome therefore does not report
  unused bindings, `let`-for-`const`, string concatenation or `flatMap`/`continue`/`Math.pow`
  nits there, and does not format place scripts, sort their imports or flag a `forEach` arrow that
  returns a value (330 place scripts arrived unformatted on 2026-12-02; reformatting them would
  have rerun some 500 asset jobs and re-pinned about 200 places). Clean those up while the model is being authored, before it is captured. A recipe
  whose old warnings were waived is listed by name in `biome.json`. Generator entry scripts
  (`packages/worldgen/scripts/generate-*.mjs`) skip the string-concatenation rule as a family:
  most are recipes, and every one is an asset-build job whose edit reruns it and moves the bundle
  key. Measured dimensions Biome mistakes for math constants (`0.434` m read as `LOG10E`) are
  waived per file, as are false accumulating-spread reports on two-point `reduce` pairs. So is
  any other finding in a captured model whose fix would leave its geometry unchanged, rule by
  rule: an over-long literal that parses to the same double (`noPrecisionLoss`), a comma
  operator, a boolean ternary.
- **Build before typecheck/test.** Packages import each other's `dist`. Use the root scripts
  (`pnpm typecheck`, `pnpm test:unit`) which rebuild the library packages first via `pre*`
  hooks, or run `pnpm -r --filter './packages/**' build` before invoking `tsc`/`vitest`
  inside a package. Headless unit/type checks do not build browser apps or their content packs.
  `pnpm test:golden` builds libraries, stages the shared packs once, and builds only examples
  with a golden suite; example suites consume those builds rather than rebuilding themselves.
  `pnpm assets:test` builds the schema package before loading its source-bundle checks, so it
  also works in a fresh checkout whose GLBs came from a release or cache.
- **Asset tests rebuild temporary copies.** Use
  `packages/tooling/test/fixtures/runtime-lod-fixture.mjs` before regenerating landmark LODs.
  Tests must leave installed GLBs and sidecars untouched, including while a build reads them.
  The root `test:unit` post-hook checks the installed bundle again to catch persistent changes.
- **Tests do not repeat content.** A test may check that a placement agrees with the model or the
  terrain. It must not restate a value of a content file (a datum, an elevation, whether a footprint
  is replaced) or compare a review's `inputHash`: a review changes those on purpose, and the only
  thing such a test can find is that nobody edited the test too.
- CI runs only plain `pnpm` scripts: `pnpm lint`, `pnpm typecheck`, `pnpm source:check`,
  `pnpm test:unit`, `pnpm test:lods`, `pnpm audit:prod`, `pnpm docs:check`, `pnpm smoke:packed`,
  `pnpm docs:site:check`, `pnpm test:golden`. Local green must equal CI green.
  `pnpm all` runs the lot in the right order; `pnpm verify` is the fast subset of it (lint,
  typecheck, source and docs checks, test:unit, test:lods, production audit). The Release workflow
  runs CI (`ci.yml`) itself on the commit it releases, the same checks a pull request gets, and
  reads no other run's result; neither it nor Site repeats a check of its own, so a green `pnpm all`
  means a release will not fail on a check you could have run yourself. `check-release-gate.mjs` in
  `pnpm lint` enforces that: CI runs every check of `verify`, Release calls CI and tags only after
  that call passes, and every script the workflows run is reachable from `all`. Local source copies
  without `.github/workflows` explicitly skip that comparison; CI and checkouts with a workflows
  directory still require the workflows.
- **Landmark LOD suites are their own task.** `packages/tooling/test/*-lods.test.mjs` regenerate
  detail levels of real landmarks and are nearly all of tooling's test time, so `pnpm test:lods`
  runs them and `pnpm test:unit` does not. CI runs them in shards, and skips them when they already
  passed on the same content and geometry code (`scripts/lod-test-inputs.mjs`). Run one with
  `pnpm --filter @bendyline/molen-tooling test:lods <name>`.
  The recursive test scripts pass `--no-bail` on purpose: without it one failing package stops the
  run and every package after it reports nothing, so a red CI has to be fixed one round-trip at a
  time. Both also pin `--workspace-concurrency=1`. The golden suites drive real browsers on a
  software rasterizer, and run in parallel they starve each other until a page misses a
  timing-sensitive wait that passes when the suite runs alone. Each unit suite already spreads its
  files across every core, so running packages side by side only oversubscribes a CI runner: the
  simulation- and bake-heavy tests (ambient, worldgen materials, client navigation) crossed their
  timeouts at random, failing a second run of a commit whose first run passed. Serial is slower
  and honest.
  The root scripts run every recursive `pnpm -r <script>` through `scripts/workspace-run.mjs`
  (same flags after the script name). pnpm's interactive reporter drops a failing package's output
  when it bails, and under `--no-bail` later packages scroll it away. The wrapper prefixes every
  line with its package and, when the run fails, prints each failed package's output again at the
  very end with a one-line summary, so a copied tail of the terminal holds the error. Each failed
  package's whole output goes to `.artifacts/logs/<script>--<package>.log`. Even under
  `--no-bail`, pnpm silently skips every package that depends on a failed one, so the summary
  ends with the `--filter "...{./<package>}"` rerun that covers them after a fix. `pnpm lint`
  reprints its failed steps the same way. Children of the wrapper write to a pipe, so vitest
  prints its plain, non-interactive report.
  Golden tests also print a timestamp when each file/test starts and finishes. CI wraps the full
  build/test command with `scripts/run-golden-diagnostics.mjs`: memory, CPU/I/O pressure, disk,
  largest processes and cgroup OOM counters print every 15 seconds. Logs upload as
  `golden-diagnostics` even after failure/cancellation when the runner survives; the samples in
  the Actions log remain useful when the host disappears before artifact upload.
- **Render tests need no reference image.** A software rasterizer is deterministic per build, not
  across machines, so a committed PNG only holds on the machine that recorded it, and every
  renderer change means re-recording it there. The `test:golden` suites instead check what a frame
  must show on any machine: the same input renders the same frame twice (`diffImages` at 0), a
  change of input renders a different one, and `frameStats` measures coverage, variety and mean
  color, for the frame or a region (the player is in the middle, the sky is above the island).
  Set thresholds well inside the observed values, and say in a comment what those values were.
  Keep DOM overlays out of a captured frame (world-explorer's `hud=0`): text metrics differ between
  platforms, and a frame that includes them is a font test wearing a render test's clothes.
- **GLBs are generated, never committed.** Every model comes from a generator listed in
  `asset-build.json` (or one of its few declared `masters`), and so does the `asset.json` sidecar
  beside each runtime model. An asset build writes nothing else into the checkout.
  The bundle is named after its inputs, not its bytes, and there is no lock file. A model change is a source change plus
  `pnpm assets:build` and `pnpm assets:check`; CI builds a bundle whose inputs are unpublished and
  publishes the release that `pnpm assets:fetch` downloads from `main`. Generators must be
  byte-deterministic on every OS and CPU: no clocks, unseeded randomness or locale formatting, no
  `**` except with a literal 2 or 0.5 (asset builds replace `Math`'s transcendental functions with
  CPU-independent ports; `**` bypasses them), and no hashes of checkout-dependent bytes. Asset
  builds run on the Node major `asset-build.json` pins.
  Models share textures through material graphs (`extras.molenSurface`) rather than embedding
  copies. See [content/ASSET-PACKS.md](content/ASSET-PACKS.md).
- **Derived content: `pnpm content`.** After a change to a model, a livery design, an entity
  definition or other source data, `pnpm content` brings every committed file derived from it up to
  date, in dependency order: the GLB bundle (`assets:fetch`, which builds what is unpublished), the
  entity metadata measured from models (collision, lamps, flight and driving profiles), aircraft
  liveries, the type catalogs, the livery preview sheets, the structure indexes, the ecology,
  wildlife and atlas catalogs, and the sign fonts. Each step records the repository files
  it read and wrote (`.artifacts/content/`) and is skipped while they are unchanged, so a run with
  nothing to do costs about half a minute. `pnpm all` runs it first; `pnpm content:check` names the
  stale steps without writing. The package builds and `verify` still run each step's `--check`; a
  new generator of committed files with a `--check` belongs in the step list in
  `scripts/content.mjs` too. Model review sheets (`model-sheet.mjs`) are local evidence under
  `shots/` and stay out of it.
- Generated script types: `molen-scripts.d.ts` + `tsconfig.json` beside a scripts directory come
  from `molen types gen` (scene + registry). Never edit them by hand — change the scene or the
  component schema and regenerate; `molen types gen --check` flags staleness and
  `molen scripts check` refuses to run against stale declarations.
- Generated docs: `docs-src/schemas/*.md` come from the registry (`pnpm docs:gen`); never edit
  them by hand — add `.describe()` to the Zod field and regenerate.
- Generated site: `docs-site/` (molen.dev) builds its API, CLI/MCP, guide, schema and sample pages
  from the shipped build (`pnpm docs:site:gen`); those directories are gitignored build output, so
  never edit them by hand — fix the TSDoc comment, the `OPS_CATALOG` entry, or the `docs-src/`
  page instead. Only the landing page, the VitePress config and the editorial arrays in
  `docs-site/scripts/*` are hand-written. See [docs-site/README.md](docs-site/README.md).
- ESM-only, Node ≥ 22.13. Bundling via tsdown; typecheck via `tsc`. `isolatedDeclarations` is on, so
  **every exported symbol needs an explicit type annotation** (the `.d.ts` is the API contract).
  `stripInternal` is on too: a member marked `/** @internal */` stays at runtime and inside the
  package but is removed from the published `.d.mts`, which is how an accessor like
  `World._internal()` can exist without becoming a public API. Keep the marker on anything a
  consumer should not see, and remember the doc comments that survive it are shipped text — a
  citation to `docs/` (the repo-only design plan) is a dead pointer in a consumer's editor.

## Package boundaries

- `@bendyline/molen-schema` depends on nothing. It owns formats **and the component vocabulary**
  (register new components with `registerComponent`).
- `@bendyline/molen-kernel` depends only on schema (+ `ses` for the script Compartment). No
  DOM/three.js/WASM. Subpaths: `/testing`, `/kinematics`, `/character`, `/scripting`, `/terrain`,
  `/platformer`, `/determinism`, `/content`, `/vehicles`, `/boats`, `/aircraft`, `/world` (the ECS
  World without the SES scripting runtime, for main-thread hosts) and `/trials` (scripted pilots
  and drivers that fly and drive the production solvers through test procedures; the kernel's
  tests, calibration and the trial scorecards share them).
  `buildWorld` is the one build order every host uses (data systems → commands → entities →
  physics hook → terrain hook → setup → scripts).
- `@bendyline/molen-client` depends on schema + materials (+ three.js); never imports kernel
  internals. (materials is pure CPU — the client's MaterialResolver bakes doc-backed
  materialRefs at load time.) Subpaths: `/camera-track`, `/vite`, `/vehicles`, `/aircraft`,
  `/navigation`, `/markers`, `/audio`, `/snow`, `/console`, `/video`. The main barrel is the rendering surface only: finished game
  content sits behind a subpath that mirrors the kernel's, so `/vehicles` and `/aircraft` are
  the render halves of the kernel subpaths of the same name. Put the next `createXVisual`
  there, not in `index.ts`. `/navigation` (camera controllers and input), `/markers` (world
  billboards) and `/audio` (the sound director and Web Audio backend) are host-side aids with no
  kernel twin; `/audio` is three-free at runtime so tooling runs its director in Node. `/snow`
  holds what a material needs to take the weather's lying snow (`enableSnowCover`, and the shared
  snow-line shader code the terrain's ground materials build on). `/console` is the vehicle
  console: touch controls drawn as the vehicle's own, lifted from its model (a host-side aid like
  `/navigation`, whose touch zones it builds on). `/video` encodes frames drawn on request into an
  MP4 (WebCodecs H.264 and AAC, `mp4-muxer`), adapted from squisq's exporter (see the client's
  NOTICE.md); three-free, like `/audio`.
- `@bendyline/molen-terrain` is a capability package split into `/kernel` and `/client` — it has
  **no `.` export**. New capability packages follow this kernel/client-halves pattern.
- `@bendyline/molen-ambient` (ambient life: transport networks and NPC traffic, walkers, trains
  and aircraft) follows it too. Its kernel half depends on kernel **subpaths only** (`/world`,
  `/determinism`, `/terrain`, never the SES-loading root), schema and terrain `/kernel`, because the
  Earth view steps it on the main thread; a boundary test enforces that. Its client half uses the
  figures client for walkers. The Earth package depends on it, never the reverse.
- `@bendyline/molen-earth` is a composition, not a capability: `/client` (the `mountEarthView`
  facade and the pieces it is built from) plus one-line `/workers/*` entries. It depends on the
  capability packages and never the reverse, so keep Earth-host policy (modes, quality tiers,
  re-anchoring) here and generic mechanisms in the packages it composes.
- `@bendyline/molen-pack` depends only on schema (+ `fflate`). Its `.` entry runs in browsers,
  Workers and Node and imports no `node:` modules; file-system helpers live in `/node`. `/cache`
  (the persistent byte cache: block cache, IndexedDB store, PMTiles and pack adapters) imports
  nothing at all, so a host can cache map bytes without loading the pack reader. The
  client does not depend on it: a pack set hands the client an `AssetProvider`-shaped object.
- **Content is not in npm packages.** Models, style packs, catalogs and the star table live under
  the top-level `content/<pack>/` directories, each with a `molen-pack.source.json`, and ship as
  content packs. A package's `files` is `["dist"]`. Library code never fetches content on its own
  and never names a host; the app passes in documents or a pack, and without them the feature is
  simply absent (no stars, no parked cars, no recognized businesses), never a hidden default.
  `scripts/check-package-contents.mjs` enforces this in `pnpm lint` and again on the release
  tarballs: no content files or directories, no JSON reached outside a package, no chunk large
  enough to be data.
- `@bendyline/molen-tooling` sits on top; nothing imports it. All logic lives in `src/ops/*` as
  `(input) => output`; the CLI and MCP server are thin mappings over those ops.

## Determinism (the headline guarantee)

- Kernel/sim code must use `dmath`, never transcendental `Math.*` (enforced by
  `scripts/check-dmath.mjs`). Scripts get a `Math` endowment routed through `dmath` and have no
  `Math.random`, `Date`, or `Intl` — use `molen.rng` and `molen.tick`. Those endowments are
  determinism tooling, **not** a security boundary: a script shares the host realm's mutable
  intrinsics and runs with the host process's authority (the CLI and MCP server evaluate scripts
  in-process), so a scene manifest is source code, not data. `hardenScripts()` is the opt-in SES
  `lockdown()` for a kernel-only host — see docs-src/guide/scripting.md ("Script trust").
  `check-dmath.mjs` takes one or more roots (a directory or a single file), so a package guards
  exactly the modules whose output reaches the state hash — `@bendyline/molen-terrain` guards
  `heightfield.ts` + `gen.ts` (a `Heightfield` is the kernel's structural `GroundField`) and not
  its projection/streaming code. `@bendyline/molen-materials` is deliberately **not** guarded: it
  is render-only, never enters the state hash, and importing `dmath` would make it depend on the
  kernel. Its real contract — identical bytes in Node and the browser — is tested directly by
  `packages/tooling/test/golden/material-cross-env.golden.test.ts`.
- **Two regression artifacts per example, and they do different jobs.** A pinned `stateHash` in
  `test/headless.test.ts` freezes one run of the current build; comparing a run with itself only
  proves reproducibility, so a refactor that moves the whole simulation passes it. A committed
  `*.replay.json` next to the scene freezes a recorded command log plus per-tick hashes, so a
  divergence reports the first tick that differs and says whether the build is non-deterministic
  or the behaviour drifted. Re-record intentional changes with `molen replay <fixture> --record`.
- Reads are freeze-on-write: `world.get`/query rows return the stored object (frozen in dev);
  a write installs a new object, so reference identity is the change signal (rapier relies on
  it). Never mutate a read.
- Formats are beta: bump the version (`molen/scene@3`) instead of carrying migrations.
- Content outlives engines: runtime readers of built content (pack manifests, style packs,
  catalogs, anything a pack carries) ignore keys they do not know (molen-schema's
  `unknownKeys: 'ignore'`, `parseIgnoringUnknownKeys`), so an older engine reads packs a newer one
  built. Adding an optional field an older engine may safely skip is therefore not a breaking
  change; a field an older engine would misread when it skips it (a new compression, a changed
  unit) needs a format version bump. Authoring and pack tools stay strict. A new runtime reader of
  pack content reads leniently too, and leaves out one bad item rather than the whole set where it
  can (docs-src/guide/earth-view.md, "Packs built by a newer molen").
- Adding a new op? Add it to `src/ops/`, surface it on **both** the CLI and the MCP server, and
  add an entry to `OPS_CATALOG` (`src/ops/describe.ts`) so `molen describe` / `describe_op` see it.

## Releases

- Each `@bendyline/molen-*` package has its own version line. multi-semantic-release reads the
  Conventional Commits on `main` that touch a package: `fix:` for a patch, `feat:` for a minor,
  and a breaking change for a minor while the project is on 0.x. A package whose Molen
  dependencies release gets a patch release too. Release metadata is committed once after
  publication; see CONTRIBUTING.md.
