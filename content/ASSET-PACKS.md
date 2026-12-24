# Repository GLBs

Every GLB in this repository is a build output of checked-in source, except five small authored
masters. Git holds the generators, their specs, shared materials and textures, sidecars and
review reports. Full-size review captures stay local (see below). Asset inputs name the reproducible model bundle. When
no release exists for a commit's inputs, the Assets workflow builds the bundle from a clean
checkout, on the pull request that changes them, and publishes it as a GitHub release that
`pnpm assets:fetch` downloads. Building and fetching produce identical files.

## How the pieces fit

`pnpm dev` repackages the browser packs whose `content/` files changed since they were built,
and never invokes this GLB pipeline.
Run `pnpm dev:prepare` explicitly for initial setup; its `assets:fetch` step may fall back to a
local source build when the bundle for the current input hash is unpublished. After targeted
model generation/import, `pnpm dev:content` repackages the current runtime assets for the browser.
CI and production builds retain their normal restoration, packaging and verification checks.

| Stage | Input in Git | Output (ignored by Git) |
| --- | --- | --- |
| Generate | The programs in [`asset-build.json`](../asset-build.json), plus the specs, material graphs and textures they read | `models/source.glb` in each source bundle, and a few direct runtime models |
| Import | Each bundle's `source.json` model entry (`pipeline`, sidecar `output`) and optional `spec.json` `importOptions`, then the `afterImport` scripts in `asset-build.json` that derive reports from the imported models | The runtime `model.glb` beside each `asset.json` sidecar |
| Verify | The installed bundle's record, `.artifacts/asset-packs/installed.json` (its input key and every file's hash) | Nothing; `pnpm assets:check` fails if the bundle was built from other inputs or any file differs |
| Derive landmark detail levels (after import, before verification) | The imported structure master and `packages/tooling/scripts/landmark-lods.mjs` | Separate `model.skyline.glb`, `model.district.glb`, `model.street.glb`, `model.closeup.glb`, plus hash/cost metadata in the sidecar |

The generators are the source of truth; [WHY-GENERATORS.md](WHY-GENERATORS.md) records how that
was decided and what it costs. Dedicated place generators (including Willis Tower,
Galata Tower, Gamla bron, Severn Bridge and Książ site components) live in the geographic
`content/worldgen/source/places/<gh2>/<gh3>/<bundle>/models/` directories and are listed in
their source manifests. Shared helpers and multi-place batch generators still live in
`packages/worldgen/scripts/` (landmarks, bridges, stadiums, towers, lighthouses, props).
The other generators include the aircraft recipes in
`content/entities/source/aircraft/*/models/generate.mjs`,
`packages/entities/scripts/generate-json-models.mjs` (trees and the boulder, from each bundle's
`models/model.json`), the red barn's `scripts/generate-barn.mjs`, and Lantern Dungeon's
`tools/generate-assets.py`. Each source bundle's README names the command that regenerates it.

The five vehicle `source.glb` files are listed as `masters` in `asset-build.json`. No generator
for them survives, so the committed binary is their source (about 125 KB each). Their runtime
models are still imported by the build. Prefer a generator for anything new.

There is no lock file. The bundle's release name, `assets-<16 hex>`, hashes what builds it:
`asset-build.json`, every generator script with the relative modules it imports, the authored
masters and the source data `asset-build.json` declares, less its `inputs.exclude` names: documents,
review records and `*.test.mjs` files (`scripts/asset-inputs.mjs`). Outputs are
not inputs, so every machine computes the same name. `node scripts/asset-packs.mjs key --explain`
prints the name and the inputs that differ from the installed bundle. Engine code under
`packages/` is not an input; bump `inputs.version` in `asset-build.json` when an engine change
should rebuild the assets. The exception is a generator that carves engine code into its models and
says so: a job's `engine` lists package entry points, whose sources are then inputs, and the job
runs again when their compiled code differs (`scripts/asset-engine.mjs`). Six landmarks take their
statues from `packages/figures` this way, through `worldgen-authored-places`. Rebuild the packages
before `pnpm assets:build` so the job runs the new code.

Two things that cannot change a GLB do not change the name either:

- **Files a generator only writes.** A generator that writes a file among the source data, such as
  the hang glider's `entity.types.json`, lists it in its job's `writeOnly`. No job may read it:
  `pnpm assets:pack` fails when a job record shows one did. Most aircraft and vehicle generators
  read the definition they write, so theirs stay inputs.
- **Line endings.** A text file with CRLF hashes as the same file with LF, in the name, in the job
  records' dependencies and in `pnpm content`'s step records. Binary files (those with a NUL in their
  first 8,000 bytes, as Git decides it) hash byte for byte.

## Get the GLBs

### Model review images

Render and inspect the changed model in Molen before recording visual acceptance. Keep the
turntables, detail shots, lighting variants and medium-fi contact sheets in ignored `shots/`,
`medium-fi/` or `.artifacts/` directories. These are disposable local review outputs: a clean
checkout, model build and ordinary CI must work without them or a review-image download.

Keep these durable artifacts in Git:

- Model recipes, specs, source textures, heightmaps and other required authored inputs.
- Concise review reports with the source/model hashes, render commands and camera settings,
  what was actually inspected, the decision and remaining limitations.
- One or two curated small summary previews per model, normally `preview.png` beside its
  source bundle. Prefer a web-sized image, roughly 1024 pixels on the long edge; do not promote
  an entire capture set. Source textures are separate assets, not review screenshots.
  To judge a generator change before importing it, `node packages/entities/scripts/model-sheet.mjs`
  renders source GLBs (and figure or wildlife bodies) from calibrated views, side by side or as
  before/after pairs; see [entity model quality](entities/MODEL-QUALITY.md).
  For the entity fleet, `node packages/entities/scripts/preview-fleet.mjs` composes each
  bundle's `preview.png` (exterior and operator view, listed in `source.json` and linked from the
  README) and the per-collection contact sheets in `content/entities/` from the local
  `capture-fleet.mjs` output; rerun it after every capture pass so the tracked images match the
  models.

Reports and older `source.json` inventories may retain local capture paths and hashes. Their
absence does not invalidate the source bundle or trigger a download. Required source files,
reports and summary previews are still checked. Missing images also do not establish a new
visual approval: re-render and inspect the affected model when performing a new visual review.

Vehicle reviews aim for calibrated drawing/photo overlays of both exterior and interior,
following the [vehicle reference overlay goal](../docs-src/guide/medium-fi.md#vehicle-reference-overlays).
Keep bulk overlays and research images local with the other captures. The concise report retains
reference provenance, calibration controls, camera settings, source/runtime hashes, independent
landmark discrepancies and explicit gaps where useful reference material was unavailable.
Required authored source inputs remain durable; a disposable overlay is not a replacement for
them. Inspect the actual comparisons before accepting a model; merely producing overlays or
listing reference URLs does not establish fidelity.

`.gitignore` excludes bulk captures and `pnpm source:check` fails if capture images have been
staged or tracked in Git, even when force-added. It runs in both CI and `pnpm verify`. Model
tests should validate geometry, source/runtime hashes, materials and budgets; render tests
should generate the views they exercise. A small explicit golden fixture is a deliberate test
asset, not an archive of every model review.

Captures are not archived anywhere: render them again when a review needs them.

### Reference material

References are scratch. Read what a model needs, write down what you used, and let the files go: no
checkout has to hold them, no build, test or `pnpm source:check` needs them, and nothing pins, archives
or publishes them. (The Qualla authoring checks still read local copies of some documents.) Git ignores reference photos and scans, plans, scanned books and other PDFs, and raw terrain downloads:
every file with an extension under a `references/`, `reference-images/`, `reference-originals/` or
`terrain-sources/` directory, except text records (JSON, Markdown, text, scripts, CSV, XML and the
like), any PDF or TIFF under `content/`, a saved web page (`.html`, `.htm`) in any of those
directories or in `reference-rights/`, `primary-source/` or `map-sources/`, and the verbatim text of
a document (`reference-rights/original-*.txt`), each of which is a copy like a PDF. A name that starts with a year
(`original-1918-title-page.txt`) is a transcribed title page or credit of an old printed work, which is
rights evidence and stays. [`scripts/reference-material.mjs`](../scripts/reference-material.mjs) defines
the rule, the first block of `.gitignore` mirrors it, and `pnpm source:check` fails when one is tracked.

Keep the record of each reference in Git, because it is what a later review or edit needs:

- its URL, the date it was read, and an [archive.org](https://web.archive.org/save) copy of the page
  where one can be made, so it can be read again if the original goes away;
- what was taken from it: the dimensions, dates and identities a model relies on;
- what its license said at the time, as a small JSON record under `reference-rights/`. Pages and licenses
  change, so this is the part that cannot be recreated. Quote the page's own words on copyright and
  reuse rather than saving the page: `reference-rights/source-pages.json` does this for the 239 pages
  that were saved in bundles until 2026-12-15 (address, hash and size of the bytes read, the quoted
  rights wording, and the files that record the facts taken from each);
- the data derived from it that generators read, such as terrain grids and map controls.

A hash beside a source says which bytes were read. It is a note, not a promise to keep them. Being
usable for research does not make a file ours to redistribute: never attach one to a release or
commit it.

### Source licences

Models, placements and their reviews may rely only on sources whose licence allows commercial
reuse. That rule covers every shape, position, orientation, size, colour and detail, and every check
made during a review. These licences qualify:

- public domain, CC0 and US federal works (USGS, NAIP, HABS/HAER, NPS);
- CC BY and CC BY-SA. Record the credit and licence. A share-alike source makes the record built
  from it share-alike, as SESC Pompeia already is;
- OpenStreetMap (ODbL) and other open database licences;
- government open-data licences, such as OGL (UK, Canada, British Columbia), Etalab 2.0, dl-de/by,
  dl-de/zero and Taiwan's OGDL;
- national orthophotos released under one of these licences, such as ČÚZK, PNOA, PDOK, IGN BD ORTHO
  and NAIP. Copernicus Sentinel data also qualifies.

These do not qualify:

- non-commercial (NC) or no-derivatives (ND) licences;
- all-rights-reserved photographs, drawings, plans and maps, including copies marked "reference
  only" or "visual study only";
- any source whose licence you cannot establish;
- commercial map imagery (next section).

A plain fact stated in text, such as a published height, span, date or count, may come from any
reputable publication; cite it. Measuring, tracing or reading a position off a restricted image or
drawing is not a fact stated in text, so it needs an open source.

When no open source settles a value, use a generic estimate and write down the rule that produced
it. Simple and approximate is acceptable. Never choose a rule because it reproduces a value taken
from a restricted source.

Two sources await the owner's decision. Leave existing reliance on them as it is, and add none:

- the Sicily SITR "Ortofoto AGEA 2019" (© AGEA). SITR's CC BY 4.0 page does not say it covers this
  layer;
- the Hellenic Cadastre WMS (gis.ktimanet.gr), whose licence is unconfirmed.

Records written before 2026-12-16 may still cite restricted references. Add no new reliance on them.
When you rework or review a value that rests on one, re-derive it from an open source or a stated
rule, and say so in the review.

### Commercial map imagery

Do not fetch, trace, measure or cite commercial map imagery for a model or a placement, not even as
a check. That covers:

- Google Maps and Google Earth, including Street View and its panoramas on Google Arts & Culture;
- Esri World Imagery and its Wayback archive;
- Bing, Apple and Maxar imagery or 3D;
- Yandex, Baidu, Amap, Tencent, Naver and Kakao maps;
- sites that embed any of these, such as Virtual Globetrotting.

Their terms keep that content inside their own products. Esri's master agreement, for example, says
"Customer may only use Data with the Products for which Esri has provided the Data" and "may not
otherwise scrape, download, or store Data". Our models ship under open licences.

Place, orient and size models from these sources instead:

- OpenStreetMap;
- orthophotos that carry a named open licence (see Source licences);
- plans and drawings under such a licence, and dimensions stated in published text;
- photographs whose licence allows commercial reuse.

OSM's own `source` tags that name such imagery stay as they are, because OSM has those providers'
permission. On 2026-12-15 every bundle that had relied on commercial imagery was re-derived from
open sources or given generic values.

### Restore model assets

In the engine repository, with Node 22.13 or newer:

```sh
pnpm install --frozen-lockfile
pnpm assets:fetch     # download the bundle named by asset inputs, or build from source
pnpm build
```

`pnpm assets:fetch` checks archives, restored files and existing GLBs against the bundle's
SHA-256 hashes. A cached installation record and matching file size do not prove that a
checkout holds the expected bytes. Matching files are reused; missing or changed bundle files
are restored. `--force` restores even matching files. `--offline` uses only the local cache in
`.artifacts/asset-packs/`, and `--prefix content/worldgen/assets/places/c2/` restores part of the
tree. `pnpm all` and `pnpm dev` fetch automatically.

When the release for the current inputs is not published yet, `pnpm assets:fetch` builds the
bundle locally instead (`--no-build` exits with status 3, which CI uses to build it itself).
`pnpm assets:check` fails when the installed bundle was built from other inputs, a bundled file is
missing or changed, or a runtime sidecar records other bytes than its GLB or detail levels have;
after editing a generator, run `pnpm assets:build` and check again. `--committed` also fails when a
sidecar on disk is not the committed one, and leaves the difference in
`.artifacts/asset-build/sidecars.patch`.

To build everything from source instead, with no network access for models (Node 24, the major
`asset-build.json` pins):

```sh
pnpm assets:build
```

This compiles packages if needed and builds only jobs whose recorded inputs or outputs changed.
Successful local generators, imports and after-import jobs keep dependency records under
`.artifacts/asset-build/jobs/`; an unpublished release does not invalidate those records.
Node generators record the files and directories they read, including dynamically imported
recipes. A shared recipe edit invalidates its dependents. Missing or changed output bytes also
invalidate their job. Successful jobs survive a failed sibling, so retrying resumes the work.
Existing batch generators remain one cache unit; imports are cached per model. A record whose
inputs the build changed back before saving it (a generator-rewritten index), or whose job was
stopped, is kept as stale: never reused, but its after-import outputs stay in place for the job
to verify, so the landmark LODs reuse their unchanged levels instead of rebuilding them all.

Local builds use file size, modification/change timestamps and file identity as a fast hint,
reusing saved content hashes when those are unchanged. A changed hint triggers hashing; merely
touching a file without changing its contents does not rebuild its model. These hash hints live
in `.artifacts/asset-build/file-hashes.json`. Missing or invalid hints are rebuilt automatically.
Release integrity checks still read and hash the actual bytes.

The first build after installing this cache records the dependencies. Later unchanged builds
report zero generators and zero imports. `pnpm assets:build --force` explicitly rebuilds all
generators and imports, including derived GLBs. Keep `.artifacts/asset-build/jobs/` to retain
local build records; removing it requests a fresh baseline. Records hold repository-relative paths
and content hashes, so they move between machines: CI starts each build from an earlier one's
records and bundle (see [In CI](#in-ci)).
Non-Node generators declare their output trees in `asset-build.json`; those authored trees and
the generator's scripts and pinned requirements form their cache inputs.

The Lantern Dungeon
generator needs Python 3.10+. The build discovers a compatible installed interpreter, including
versioned commands such as `python3.12`, so an older system `python3` does not block it. When
the pinned packages are missing, it creates `.artifacts/asset-build/python/` and installs them
there from `examples/lantern-dungeon/tools/requirements.txt` (the first install needs network
access). Later builds reuse that environment without installing again. System Python packages
are left alone. Set `PYTHON` to choose an interpreter explicitly; that override must already
have the required version and pinned packages. All Python checks finish before generators start.
A full build (about 4,800 generators and 6,300 imports, then the landmark LODs) takes hours (see
[In CI](#in-ci)) and writes about 36,600 GLBs, 44 GB. The report and one log per generator are in
`.artifacts/asset-build/`.

### In CI

Three workflows read GLBs and one builds them:

- `.github/workflows/assets.yml` builds and publishes. CI calls it as its `assets` job. Its `key`
  job computes the bundle's name; when that release exists, which is the usual case, nothing is
  built and it is done in minutes. Otherwise its `build` job builds the bundle and publishes it,
  from pull requests as well as `main`. A branch builds one bundle at a time (a concurrency group
  named after it): a push waits for the build before it, then finds its bundle published or starts
  from the one that was. On `main` the group is named after the bundle instead, so a push cannot
  cancel the build a release waits for.
- `.github/workflows/ci.yml`: `check` needs no GLBs and waits for nothing. It compiles packages with
  plain `tsdown`, then runs `tsc`, lint, the docs check, `assets:test` and the production audit, so
  those errors surface in minutes. The full package builds run content validators that open GLBs
  (`validate-structure-materials` reads every `source.glb`); `unit` runs them in `pretest:unit`.
  `content` (`assets:check` and `source:check`), `unit`, `lods`, `docs-site`, `packed` and `golden`
  read GLBs. Each waits for `check` and `assets`, then restores the bundle from its release
  (`.github/actions/restore-assets`). They never build. A newer push to a pull request cancels
  `check` and these jobs in the runs before it, but never `assets`; `newest` skips them in a run
  whose commit was replaced while it waited for its bundle.
- `.github/workflows/site.yml` restores the bundle the same way. Release reads no GLBs at all.

A source build rewrites the sidecar of every GLB it builds differently, but only the GLBs are
published; the other jobs have the committed sidecars. So `build` fails when a build changed a
committed sidecar, and uploads those changes as the `asset-sidecars` artifact (kept 14 days).
Review and commit them (a sidecar whose `recipeHash` alone moved is only noted: its GLBs are the same,
and the next local build you commit refreshes it):

```sh
gh run download <run id> -n asset-sidecars && git apply sidecars.patch
```

The bundle is published by then. Sidecars are not asset inputs, so the push that commits them names
the same bundle and builds nothing. A push or rerun without them fails in `key`, which compares every
committed sidecar with the manifest's hashes (`asset-packs.mjs state --check`, or locally
`pnpm assets:check --published`) before any other job pairs the two. That run has no patch, since nothing was rebuilt: use the first run's.

When no bundle exists for the inputs, `build` starts from an earlier one instead of from nothing:

1. `node scripts/asset-packs.mjs seed` looks at the newest few published bundles and installs the one
   whose inputs differ least from this checkout's: the pull request's own last bundle, else main's.
   It comes with the job records that built it, an attachment of the same release
   (`asset-records.tar.gz`: the job records, the landmark LOD reports and the build's inputs).
2. `pnpm assets:build` reruns only the jobs whose recorded inputs or outputs differ. Records are
   checked against the bytes on disk, so a seed that does not match costs reruns, never a wrong GLB.
   With no records at all, generators rerun but unchanged imports and LODs are still verified and
   kept.
3. `pnpm assets:pack` archives what no published bundle holds (see [Releases](#releases)).
4. `pnpm assets:publish` uploads those archives, the manifest and this build's job records.
5. `pnpm assets:check --committed` compares the sidecars, as above.

A release is the only place a bundle or its records are kept. The Actions cache held both until
2026-11-24. GitHub keeps 10 GB of caches for a repository and evicts the least recently used; one
bundle is most of that, so bundles evicted each other and the 14 MB of records, and a pull request's
caches are invisible to `main`. In the 32 hours before a release timed out, one bundle was built from
nothing ten times.

A pull request from a fork cannot publish, so one that changes asset inputs fails in `build`; push its
branch to this repository. Downloads from a release (manifests, archives and the release list) are
tried four times, 2, 8 and 30 seconds apart, when the network or a busy server fails them; a missing
release or a checksum mismatch fails at once.

The build job has to finish within GitHub's six hours. A seeded build took between 4 and 50 minutes on
2026-11-24. Building everything from nothing (a Node major, an `inputs.version` bump, an edit to
`scripts/asset-job-cache.mjs` or `scripts/trace-asset-job.mjs`) was estimated at about five hours
when there were 2,109 generators. There were 4,835 on 2026-12-10, and the time grows with them,
so split the build across jobs before it outgrows the limit.

## Change a model

Once a change is ready, `pnpm content` brings everything that depends on it up to date in one
command: it restores or builds the bundle as `pnpm assets:fetch` does, then reruns only the stale
derived steps (entity metadata measured from models, aircraft liveries, type catalogs, livery
preview sheets, structure indexes and catalogs). `pnpm all` runs it first. See CONVENTIONS.md
"Derived content".

### Fast authoring loop

Use the existing package builds until a generator dependency or runtime package changes.
For an individual structure, generate and import only its ID. For example:

```sh
node packages/worldgen/scripts/generate-signature-towers.mjs --ids=two_prudential_plaza
# Only when a new source bundle was added:
node packages/worldgen/scripts/index-structure-sources.mjs
# When a source bundle or model recipe was added, before import and review captures:
node packages/worldgen/scripts/index-structure-authoring.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=two_prudential_plaza
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=two_prudential_plaza
```

Validate the changed GLB's attributes, winding, bounds, material bindings and source/runtime
hashes. During geometry iteration, inspect the silhouette and affected detail views. Once that
model's geometry is stable, capture and inspect its complete required portable/shared-material
review set. For real structures, compare the roof, walls and distinctive accents against the
daylight photos already used for the model. Review color in the placed, shared-material view
as part of this pass. In the existing QA notes, name the main surface colors and any recognizable
accents, and record the correction or the photographic basis for a muted palette. Check that the
same material distinctions are visible at skyline and district distances. For an accepted model
with a visible mismatch, start with its current preview and the original reference photos. Reuse
the placement evidence for a targeted color review. If several thumbnails share a cast, test the
preview lighting and tone mapping on one representative model with a fixed camera before
changing individual materials. Compare matched views and check the affected levels after a
correction. See the
[medium-fi review checklist](../docs-src/guide/medium-fi.md#review-before-submitting).

To diagnose a gallery thumbnail, render the authored stage, neutral tone mapping, and a
neutral daylight stage with the same asset and camera.

```sh
node packages/worldgen/scripts/capture-structure-models.mjs --color-review --ids=pamplona_cathedral
```

The three diagnostic images and a `comparison.json` with model and image hashes and camera
settings go in `.artifacts/structure-color-review/<id>/`. If the visible
façade is in shade, add `--front-light` to capture a fourth image with neutral sunlight from
the camera side at the same sun elevation. To compare a surface obscured in the gallery angle,
add `--camera=<name>` using a view from the model's `spec.json` `qaCameras`. The detail images go
in the named subfolder. Compare these views with the existing daylight photos and placed view.
Record the observed wall, roof and accent colors and any follow-up in the existing QA notes.
For a structured record, use `sharedSurfaceReview.colorReview`. Include the daylight references
and inspected views with the finding. A pending finding should name the surface to revisit and
whether the comparison points to the preview, authored palette, shared material or detail level.

Re-render when geometry, materials, placement or capture behavior changes; do not
re-render unchanged models. Placement changes additionally require a geographic fit review.
Register new recipes before the final captures: review input hashes include the recipe files
listed in the authoring index, so adding that registration later invalidates those reviews.

**Complete each model in one continuous authoring pass.** The owner clarified this on
2026-10-19: reference selection, geometry, shared materials, map fit, LODs and visual checks
belong to the same round. Carry the working brief and inspected evidence through that round;
do not hand a finished draft into a separate queue that restarts research and reconstructs its
status. Inspect while building, fix concrete defects, run the selected integrity checks and
record one concise completion decision before moving to the next model. Completion still
requires the visual and placement checks; they are part of making the model, not a later
re-evaluation project.

Use the smallest capture set that covers the required views, modes and distances. One frame
can cover several checks. Add views or probes to answer a specific unresolved issue, rather
than creating new review obligations after each successful check. Reuse unchanged inputs and
results. Reopen an accepted model only for a reported defect, relevant source/runtime change
or a failing batch check. Catalog refreshes, lock updates and broad reproducibility checks stay
at batch milestones.

After accepting a changed model, refresh its readiness record with
`node packages/worldgen-earth/scripts/build-structure-readiness.mjs --ids=temple_of_hercules_victor` (comma-separated
IDs are supported). This runs the ordinary evidence checks for those candidates and retains
the other records from the last full ledger; it does not re-approve or rehash unchanged models.
The selected mode requires an existing ledger with matching catalog identities and collection
membership. It is an incremental authoring update, not a full integrity assertion. The default
command and `--check` still verify every candidate; `--check` rejects `--ids`. Run that full check
at the batch milestone and in CI.

For the current structure backlog, use reference pictures for appearance and standard viewer
PMTiles for location, orientation, footprint and terrain fit. The owner explicitly requested
this scope on 2026-10-11. Do not research separate surveys, cadastral records, local LiDAR or
signed doorway sources for each artifact. Record approximate exterior fit honestly and inspect
the affected renders. Exact thresholds and navigable interiors are outside this review scope.
The owner reiterated this on2026-10-12: normally inspect one or two useful pictures, reuse
existing source facts, and decide fit from the standard PMTiles. Additional bespoke evidence
is not a completion gate for this backlog. Record unresolved precision as a limitation and
continue with a reasonable visualization fit; do not start a new research campaign per model.

An independent site building can be absent from the map. A collection with
`identityKind: "site-members"` lists all required `membershipEvidence.memberIds` and retains
`featureIds` for the members that actually have OSM features. An unmapped member needs an
attributed `positionReference` with a source URL and an explicit approximation basis. Never
invent an OSM ID or take ownership of a neighboring building to register it. Its ordinary
source frame, position, material, terrain-contact and visual checks still apply. Shared site
QIDs retain independent, disjoint position ranges.

Structure bundles can keep per-model review scope in `review-scope.json` and attributed
signed map controls in `map-frame.json`; the source generator preserves these documents.
Declare the frame's signed axes in its `axis` text before capture, including positive `+X`
and `+Z`. Numeric reconstruction axes and `nativeAxes` alone do not satisfy that declaration.
Use `qaCameraOverrides`, keyed by existing camera name with `position` and `lookAt`, to move
review cameras when a derivative changes the working floor. This preserves the original
architectural recipe and avoids adding duplicate cameras through `qaCameras`.
When a mapped point fixes location but pictures and PMTiles cannot establish exact facing,
record the chosen facing as approximate. Set `geographic.orientationPolicy` to
`"approximate-visualization"` and the source frame's `orientationControl.status` to
`"reviewed-approximation"`, with the chosen heading, review date, picture references and
honest angular uncertainty (up to 180 degrees). Current placement QA must still pass.
Retain the mapped point; do not fabricate a footprint or describe the choice as a measured bearing.
The source builder accepts point and centerline frames as well as outlines. For an ensemble
located by a named constituent, preserve both the site and component identities and explain
their reviewed association; do not claim that distinct Wikidata IDs are an exact match.
Dense ensembles may use an `osm-members` collection: each member keeps its own attributed
`featureId`; a member with a known independent Wikidata ID also records its exact `identitySource`.
Other members retain the site ID plus their distinct map identity. A geographic proposal may
set `mapIdentity.maxDistance` to a positive radius of at most 80 metres (default 80). Shared-site
members still require disjoint matching radii and anchors within 2 metres of their recorded
member controls; a small radius does not permit duplicate features or moved identities.
A skyline that automatic reduction cannot represent can declare `runtimeLodOverlay` in
that review scope: `level: "skyline"`, a `packages/worldgen/scripts/*.mjs` module, its exported
builder and a conservative `errorMeters`. The registered runtime-LOD generator rebuilds
that silhouette from source and retains the three ordinary derivatives. The authoring
index includes the declared module. Its fingerprint changes only the affected model's
overlay; unrelated recipe fingerprints stay unchanged. See Jeddah Light's source bundle
and `jeddah-skyline-model.mjs` for an example. Master bytes remain separate.

When near automatic reductions fail, `authoredLevels` can declare district, street or
closeup exports from the same source module, an explicit semantic `surfaces` mapping
and conservative `errorMeters`. The builder preserves shared metric surfaces and
separate GPU streams and rejects triangle overages. Tahkuna provides district/street
examples. An optional `sourceGeometry` module/export keeps a current
source reconstruction separate from a retained original recipe; its declared facts
and dimensions are preserved in the review scope and authoring index.

For signature-tower and castle recipes, a scope can also select `surfaceOverrides`,
`geographic`, `previewGround`, `previewTerrain`, `previewEntities` and `sourceDocuments`. Preserve the original
recipe and measured controls; use a separate current leaf for architectural or ground repairs.
Turku Castle demonstrates an attributed height grid, reconstructed court levels and a source
terrain fixture. Declare measured and reconstructed elevations separately, including the datum
the host must supply. A review fixture does not establish the host's terrain accuracy.
Heritage-tower and lighthouse scopes also accept `previewGround`, `previewTerrain`,
`camera` and `sourceDocuments` for retaining standard PMTiles review fixtures.
Leeds Castle pairs its attributed terrain with a source-local palette box for lake water;
the medium-fi fixture accepts these explicit boxes without running scene scripts. Set
`mediumFiContext.groundY` to the absolute base datum for geographic placement captures.

An optional `caps` object can request a small additional district, street or closeup
reduction with `triangles`, absolute `errorMeters` and optional `prune`. Every material
group is retained, accumulated error includes pruning allowance, and failure to meet
the strict 4000/16000/64000 ceilings stops generation. Inspect affected details again;
do not accept nominal triangle overages. Keri Lighthouse provides a street-cap example.

Tall or asymmetric models should add explicit whole-model cameras to their scope.
If the library's four automatic whole views crop an elongated group, use
`capture-landmark-library.mjs --turntable-padding=1.2`; the report records explicit native-frame
camera poses. The default camera path and rendering fixture are unchanged.
An optional `reviewLod` on a QA camera chooses the derivative in the medium-fi fixture;
portable and shared source captures still show the detailed master. `qaLodCameras` adds
browser-only detail cameras for changed derivatives without altering source review views.

Complete each model in one authoring cycle: resolve usable references, build its defining
geometry, import and check its runtime levels, inspect the affected views and ground contact,
then record readiness and story links. Do not defer those steps to a second batch-wide artistic
review. Reuse current evidence when the rendered inputs are unchanged; metadata or naming
corrections alone do not require new captures. Reopen a completed model only for a relevant
geometry, material, terrain or placement change, invalid supporting evidence, or an observed
failure. Concentrate review cameras on the silhouette, defining details, shared materials,
ground contact and actual runtime levels; avoid duplicate views that add no coverage.

Refresh the catalog, galleries and aggregate texture inventory once per meaningful batch.
For Qualla-linked structures, also refresh the [story backlog and Qualla model annotations](worldgen/source/qualla-structures/README.md#remembering-model-coverage-in-qualla)
after the source, registration, placement and readiness catalogs are current. The explicit
scan/sync step remembers model IDs in the sibling Qualla curation catalog, including models
that still need review; an asset build alone does not update story coverage.
For the Qualla workstream, every structure catalog candidate and collection member is reserved for
production on a separate device. Retain coverage links, but exclude these models from local
authoring and refinement; the Qualla batch preparation check enforces this ownership rule.
After the selected generators and imports have run, a local checkpoint can use
`pnpm assets:build --no-generate`: this reuses current source GLBs and imports only stale runtime
models without running every generator. Review that only the intended paths changed and none
disappeared. This checkpoint does **not** prove a clean source rebuild; use the full build below
once at a batch milestone, and CI rebuilds from source.

Model-only iterations do not require `pnpm verify`, `pnpm audit:prod`, `pnpm smoke:packed`,
documentation builds or the full engine golden suite. Those checks cover engine packaging,
dependencies and unrelated applications. Run relevant engine tests when changing the loader,
renderer, shared authoring infrastructure or build workflow; leave the complete release gate
to its CI/batch boundary. A dependency audit is not a model-quality check.

### Runtime landmark detail levels

The `worldgen-runtime-lods` after-import job applies to every registered
`molen.worldgen.structure.*` asset. It reads the canonical import without changing it or its
source master. The four runtime files are independent downloads and use separate vertex
attribute streams to avoid duplicate Float32/Uint8 GPU uploads. Detailed levels retain the
master's shared-material references; their portable embedded fallback images are omitted.
The distant skyline uses vertex colors and shader-derived flat normals, requiring no textures.
Each skyline face is colored from the master as it renders up close: rays cast inward from just
outside the face average what they meet first, with shared surfaces at their tint times their
graph's mean color (`SHARED_MATERIAL_MEANS`) and textured glass at its own tone. The vertices a
simplification keeps are only a sample of the facade (a tower's window corners turned Smith
Tower's shaft glass-dark), so their colors are not used. A skyline that a source-local or
authored recipe replaces is not derived at all.

The skyline recipe partitions source geometry into local convex pieces and simplifies their
exterior. Small openings and thin details can disappear. The other levels weld coincident
vertices, remove narrow trim within a 2% surface-area allowance per material, and simplify with
a bounded error setting. When a level stays more than 15% over its triangle target, the
generator doubles the error budget and lets meshoptimizer prune isolated parts until the level
fits, up to 2% of the model's extent for district, 0.6% for street and 0.15% for closeup, and
finally drops components thinner than that error (smallest first, at most a quarter of each
material's area). The recorded error grows with the reduction, so the streamer uses the level
from farther away. A closeup that still does not fit stays over target rather than blur; its
master needs re-authoring. `node packages/tooling/scripts/check-medium-fi.mjs` audits every
structure against the [medium-fi style guide](../docs-src/guide/medium-fi.md). The viewer admits an upgrade only
within its geometry and render budgets; additional authored LODs may be needed to
make those structures detailed on phones. Estimated geometric error is not a certified bound.

`asset.json.runtimeLods` records each level's hash, raw/gzip sizes, geometry bytes, triangle/draw
costs and estimated error, bound to both the master hash and generator recipe hash. CI rebuilds
and verifies these files through `asset-build.json`, and release packs include them
automatically. No GLBs are committed.

For a targeted visual comparison and integrity check:

```sh
node examples/world-explorer/test/performance/review-lods.mjs --ids=istanbul_sapphire
node packages/tooling/scripts/check-landmark-lods.mjs
```

For one model, pass `--ids=nina_tower` to the LOD checker. Source-authored skyline overrides
live beside the detailed model recipes and are registered in
`packages/tooling/scripts/authored-landmark-lods.mjs`. Use these when automatic reduction
loses characteristic openings or crowns. The normal LOD generator and release source build
apply them automatically. Their recipe hash includes the model recipe and shared geometry
helpers; other models retain their existing derivative hashes. Review every override beside
its master. Nina Tower is the first example: its two towers, open crowns and skybridge are
preserved in a 65 KB silhouette, with no embedded textures.

The integrity check covers all registered structures, source hashes, runtime hashes, material
bindings and vertex layouts. Comparison renders cover selected models, not a visual approval
of every generated level. See `examples/world-explorer/test/performance/README.md` for the
repeatable loading benchmark and device-testing limitations.

### Finalize a model batch

This is an aggregate consistency and source-reproducibility checkpoint. Per-model visual
reviews and integration should already be complete; do not restart them here unless the
checkpoint exposes a relevant change or failure.

1. Edit the generator, spec, material graph or texture. Iterate with the bundle's own command,
   for example `node packages/worldgen/scripts/generate-stadium-models.mjs --ids=munich_olympic_stadium`.
2. Once the batch is stable, run `pnpm assets:build`, then `pnpm assets:check`. The build reruns
   only the generators and imports whose recorded dependencies changed and installs the bundle
   for the new inputs. There is no lock to update (`--update-lock` was removed with
   `asset-lock.json` on 2026-10-08).
3. Review the diff: generator code and regenerated metadata (`source.json`, `spec.json`,
   sidecars, README). Commit them together. Never commit a built GLB, and there is nothing to
   upload. When the build reports that generators "would change" committed metadata it kept,
   those bundles' pins no longer match what their generator produces, and a build that runs the
   generator (CI's, seeded from an older bundle) derives the runtime sidecars from what it
   writes, so `--committed` fails there. Even a comment-only edit to a model script changes its
   pins. Regenerate them with their own command, or with `node scripts/regenerate-metadata.mjs
   <path>…`, which reruns the generators that wrote them, then build again and review them before
   committing. `pnpm content` does this for what its build reports.
4. The pull request's Assets workflow finds no published bundle for the new inputs, builds what
   changed and publishes it as the release those inputs name. Its other jobs, the merge to `main` and
   a release all restore that bundle.

To add a generator, append it to `generators` in `asset-build.json`. Every GLB the build produces
must be in the lock, and every locked GLB must be produced. A GLB that is neither locked nor a
listed master fails `pnpm assets:check`.

Generators also rewrite their JSON and Markdown metadata. A successful `pnpm assets:build`
keeps generated runtime `assets/**/asset.json` sidecars with the GLBs they describe, including
their hashes, bounds, statistics and detail-level metadata. Restoring older sidecars would leave
the built models unusable for verified packaging. Authored source and review documents retain
their original bytes; the build lists proposed changes to those files and CI annotates them.
A failed build restores all original text, and so does a stopped one: Ctrl+C (or SIGTERM, SIGHUP,
Ctrl+Break) ends the running jobs and their processes, restores the text, then exits. A build that
is killed outright cannot do that, so before any build process first changes a committed text
file it copies the original to `.artifacts/asset-build/rollback/`. The next build puts those
originals back before it reads anything; `pnpm assets:build --recover` does only that. A file
edited after the killed build stopped is kept and reported. A file whose content is unchanged
keeps its original bytes even if a generator lays it out differently, because review evidence
pins some of these files byte for byte.

## Determinism

The lock only works if every machine builds the same bytes, so generators must be
deterministic:

- No clocks, unseeded randomness or locale-dependent formatting.
- Iterate in a stable order.
- Don't hash files whose bytes vary by checkout. A Windows `core.autocrlf` working tree reads
  text files with CRLF.
- Hash only what a model depends on. Hashing an entire shared evidence file makes every model
  that cites it stale whenever any entry changes.
- Node's transcendental `Math` functions are C++: fdlibm, and the C library's `pow`. They round
  differently on arm64, where the compiler fuses multiply-adds (about 0.1-0.6% of results differ
  from x64 in the last bit), and `pow` differs between C libraries. That changed dozens of
  models, mostly through near-zero coordinates and UV projection ties. Every Node process an
  asset build starts therefore runs with
  `packages/worldgen/scripts/install-deterministic-math.mjs`, which replaces those functions with
  pure-JS ports in `deterministic-math.mjs`: V8's fdlibm expression for expression and glibc's
  `pow`, which return x64's results on any CPU. Worldgen generators also import it first, so a
  direct run matches the build. Test a change to the ports on arm64 and x64 before relying on it.
- The `**` operator calls the C library directly, and nothing can replace it. In generators,
  write `Math.pow` for any exponent other than 2 or 0.5, which V8 computes exactly. Biome's
  `useExponentiationOperator` is off for generator code, and a worldgen test rejects other `**`
  exponents there.
- Asset builds are also pinned to the Node major in `asset-build.json` (`"node": "24"`) and
  refuse to run on another one, so a V8 or three.js change arrives as a deliberate upgrade.
- Python's `math` is the C library's, whose results can differ in the last bit. Derive stored
  data (normals, UVs) from the float32 values the GLB will hold, as Lantern Dungeon's generator
  does.
- Don't re-encode images during a build: PNG compression depends on the platform's zlib. Commit
  derived textures and embed or reference their bytes. Lantern Dungeon re-derives its maps only
  with `--derive-textures`.

The CI asset build pins Node 24 (`.node-version`) and Python 3.12. When another workflow has to build from
source, it switches to Node 24 for the build only. Pillow is pinned by
`examples/lantern-dungeon/tools/requirements.txt`. A runner-image update that changes a byte
shows up only when the inputs next change and CI rebuilds; the bundle name does not move with it.

## Shared materials and textures

Structures reference shared, procedural material graphs
(`content/worldgen/materials/*.matgraph.json`) through `extras.molenSurface` on their glTF
materials. The client bakes each graph once and shares it across every model that uses it, so
the landmark GLBs embed no textures beyond a few kilobyte-sized portable fallbacks. Model size
is geometry. Canonical imports can contain millions of triangles; the viewer now streams the
separate source-derived levels described above. Further source instancing and compression can
reduce the cost of detailed levels that still exceed practical device budgets.

Two sets still embed image textures. Each textured Lantern Dungeon model carries its own copy of
the shared limestone set from `asset-src/shared/textures/`. The red barn embeds its three
weathered-wood maps.

## Releases

The Assets workflow publishes a bundle as soon as it is built (`pnpm assets:publish --target <commit>`),
so the release exists before anything reads it. Packing groups the built GLBs into `.tar.gz` archives
by content role and geohash2 region, about 256 MiB each. Publishing uploads them with
`asset-manifest.json`, `asset-records.tar.gz` and `ASSET-NOTICES.txt` to a draft release, checks every
attachment's digest, then publishes the release without marking it latest. A release that is
already published is left untouched. Its tag marks main's newest commit at the time; its notes name
the commit that was built. The owner can run the same command with GitHub CLI credentials that have
release write access.

**A bundle lists its archives wherever they are.** Packing starts from the manifests of published
bundles it knows (`.artifacts/asset-packs/published/`: each one fetched, seeded from or published
here). An earlier archive that still holds mostly files of the new bundle, at least two thirds by
size, is listed again in the release that has it; only the remaining files need new archives. A new
place therefore uploads that place, and not the rest of its region: replayed over the five bundles up
to 2026-11-23, the last four would have uploaded 2.8 GB instead of 14.8 GB, for 2.5% more to download
in a full restore. A region that gets a new archive takes its small ones into it, so archives do not
pile up. Publishing checks that every listed archive is still where the manifest says.

So **releases named `assets-*` must not be deleted**: later bundles list their archives.

| Archive example | Contents |
| --- | --- |
| `worldgen-models-c2-part-001.tar.gz` | Imported landmarks in geohash2 cell `c2` |
| `worldgen-sources-c2-part-001.tar.gz` | Their generated source GLBs |
| `worldgen-reusable-models-part-001.tar.gz` | Reusable structures without a location |
| `entities-models-part-001.tar.gz` | Imported entity models |
| `lantern-dungeon-sources-part-001.tar.gz` | The example's generated source GLBs |

These archives restore repository build outputs. Applications use the `molen/pack@1` content
packs and geographic model archives published with the site; a browser never downloads a
repository snapshot.

## Git tracking

`.gitignore` ignores `*.glb` except the listed masters. GLBs committed before this layout stay in
the index until the owner removes them once, keeping the local files:

```sh
git ls-files -- '*.glb' | grep -v '^content/entities/source/vehicles/' | xargs git rm --cached --
```

Removing them from the index does not remove old blobs from history.

Reference material and review captures that were once committed or archived stay in history too.
