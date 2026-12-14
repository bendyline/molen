# World Explorer for the Qualla release

Field review and implementation · 11 December 2026 · Baseline `7132c32465`

**Try the changes** in World Explorer under **Region → Walks**. Follow the surf at Waikīkī
at midday, walk down the painted arcade at Pike Place in afternoon rain, or trace Inner
Circle along the park at Connaught Place. Each choice makes a shareable URL with its own
light, weather and pose. The [walk definitions](src/regions.ts) are small data records. The same terrain,
weather and street rules apply around the world.

## What changed

| Priority | Implemented in this pass | Still to validate or develop |
| --- | --- | --- |
| 1. Memory | During low-memory Earth loads, trim stale terrain more aggressively as the displayed set grows. Expose `view.stats().terrainMemory` with resident, displayed, hidden and warm-cache bytes. | Account for uploads, workers and other layers in Qualla. Protect the near street if the displayed set alone exceeds the cap. |
| 2. Opening | WebGL loads the 2.10 MB lettering atlas on the first draw of text. Distant ambient aircraft keep their batched silhouettes until within 1.5 km. Seattle's suggested opening is at 420 m. | WebGPU still loads the atlas up front. Measure input readiness and coarse coverage separately. |
| 3. Arrivals | On a suggested walk facing an obstruction within 3 m, check up to seven turns at eye and waist height once. Keep authored headings. Explorer uses the requested date for foliage unless `month` is supplied. | Try more locations and hemispheres. This changes facing, never the chosen coordinates. |
| 4. Hawaiʻi | Frame a sunlit stretch of the beach. Cool the wet edge and break up receding foam to reveal more pale shallows on exposed shores. | Sand still has a fixed wet band. Test wading and the changing waterline over a wave cycle. |
| 5. Seattle | Rain darkens paving by material and edge distance. The film gathers and drains on the simulation clock, with snow over it. Road grip is unchanged. | Roof and cabin glass response, windshield clearing and reflected lamps. |
| 6. New Delhi | Prefer nearby street junctions for cars and pedestrians through the seeded spawn policy. Keep lane checks, forward exclusion and the original population caps. | Count visible movement on more streets. A weighted approach can still have a quiet interval. |
| 7. Street detail | Deepen the existing door trim, shade reveals and wall bases with vertex color and lift the darkest lower foliage. | More district-specific thresholds, planting and arcades. |
| 8. Night driving | Rank existing lights around the camera and a second point ahead, using two seconds of vehicle speed plus 6 m, clamped to 16–60 m. | Evaluate bends, side looks, reversing and narrow screens. |
| 9. Flight | Fade WebGL billows and wisps as they become unresolved. Compress bright cloud highlights on both renderers. | Compare slow banks and cloud transitions across backends. |
| 10. Distant ground | Fade unresolved woodland noise toward mean cover, skip invisible noise samples and avoid temporary arrays per roof pixel. | Check full district transitions and distant coast continuity on more routes. |

All ten changes reuse existing assets and render passes. There is no new regional texture
pack, shadow map or full-screen target. The [design goals](#ten-improvements) below describe
the original observations and the wider acceptance tests. A completed change in this table
does not by itself establish that a goal has passed.

## Comparison after implementation

In five paired WebGL runs, **first-frame transfer fell from 12.28 to 10.18 MB** on each
route. The original builds requested 2,101,189 bytes of sign pixels before that frame.
In the revised build the first rendered lettering schedules that request. At Minimum on the
Seattle flight the pixels were never requested. The other routes loaded them later.
On the four Balanced routes, the original requested two aircraft models at startup. The
revision requested just one of those models on one route, a Cessna approaching Oʻahu
34.7 s after navigation. A first frame can still lack a navigable surface.

| Route | First frame (s) | MB by 15 s | Average fps | p95 frame interval (ms) | Gaps >100 ms | JS peak (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| Seattle flight, Minimum | 4.34 → 3.41 | 19.05 → 17.27 | 59.0 → 59.0 | 17.1 → 17.0 | 0 → 0 | 624 → 586 |
| Seattle flight, Balanced | 3.78 → 3.85 | 32.27 → 25.86 | 39.1 → 39.1 | 50.1 → 50.2 | 8 → 11 | 1,501 → 1,523 |
| Oʻahu flight, Balanced | 3.77 → 3.93 | 23.68 → 19.22 | 46.7 → 49.6 | 33.6 → 33.4 | 2 → 4 | 1,274 → 1,258 |
| Pike Place, Balanced | 3.48 → 3.56 | 32.03 → 28.83 | 56.9 → 59.5 | 17.3 → 16.9 | 0 → 0 | 1,136 → 1,106 |
| Connaught Place, Balanced | 3.67 → 3.58 | 27.02 → 22.36 | 37.0 → 33.5 | 49.9 → 50.2 | 3 → 0 | 1,166 → 934 |

**How to read these figures.** Earlier → revised, one pair per route, alternating which
build ran first. Chrome 158 on Windows, separate contexts, no screenshots, same local
Brotli and range server, June light and explicit December foliage on both builds. Frame
intervals use animation callbacks from the start of the movement window through the last
sample. These are desktop profiles with pinned tiers. The new Explorer option
`lowMemory=1` was added separately after this comparison. It selects the same smaller
terrain and building caches as Earth and defaults to a 128 MiB terrain budget. It leaves
Explorer's worker layout alone. Use `lowMemory=0` for a control.

Coverage, actor positions and garbage collection varied. Delhi still had 24 layers loading
at the end of the revised walk, versus none on the original. The first 100% nearby coverage
reading moved from 14.31 to 18.80 s. Neither the smaller heap there nor the frame times are
proof of a steady-state gain. The two Balanced flights showed more long gaps. The earlier
run during concurrent builds had noisier timings. Repeat on the release host.

For a second Delhi check, I waited for grounded placement, zero loading tiles and layers
and another 1.8 s before walking for seven seconds. Two pairs gave 47.5 → 53.5 and
58.0 → 45.4 fps. In the first pair the walkers finished with 923 → 922 rendered draws.
In the second pair the same pose showed 760 → 1,167 draws, with 81 → 82 resident tiles,
7 → 9 runway fragments and the same 17,294 buildings, 54 cars and six pedestrians.
On the slower revised run the count jumped from 931 to 1,167 during the walk. The cause
is unresolved. Compare the same selected tiles and per-layer draw counts before attributing
the difference to a material or actor change.

**Memory cross-check.** Repeating the [separate process test](#the-browser-memory-check)
gave 2,903 MiB peak renderer working set on Minimum and 5,277 MiB on Balanced, versus
2,900 and 5,449 respectively. The Minimum rerun ended about 345 m short of the first
route. Balanced finished within 4 m. These results establish no measurable reduction on
Minimum and no iPhone guarantee. Neither test activates the new cache profile.

A separate functional run on the revised Explorer with `tier=0&lowMemory=1` reported
a 128 MiB resident allowance, a 32 MiB warm ceiling and 66.0 MiB peak tracked terrain.
Six layers were still loading at the end. This exercised the smaller cache. A unit test
forces enough displayed bytes to shrink the ceiling and verifies the visible tiles stay put.

**Visual checks.** Ten WebGL poses and four WebGPU checks of the beach and Pike Place
reported zero loading or failed terrain and layers. The three new first-person menu starts
each advanced about 6.9 m during 4.6 seconds of forward input. I tried four alternatives
near the Delhi crossing before choosing the park-side pavement. The curving row of shops
stays visible from there and a motorbike passed in one trial. The original benchmark still
uses the earlier straight approach for comparability. Traffic is simulated, so a crossing
can still open without a passing vehicle.

On the matched Pike Place opening frame the road patch at (490, 554), 260 × 120 px,
went from 67.8% to 53.5% median
HSL lightness in rain and stayed at 64.7% in sun. The shaded Waikīkī patch stayed at
32.9%. The dark Delhi crown changed only from 3.9% to 4.3%. These are samples of the
final lit picture. The palette in the style guide applies to material colors. Disabling
cast shadows raised that crown to only 4.5%, and a sunny no-shadow control was darker
still at 2.5%. Keep investigating the shaded leaves and sky fill before changing global exposure.

The revised assisted drives covered 181 m of net displacement on 4th Avenue in rain and
283 m on South Las Vegas Boulevard at night. I checked cockpit, chase and flyby. Rain
kept the stop line and crossing clear. A second Vegas drive toggled the headlights on.
The beams picked out the near lane while the stretch beyond remained hard to read.
The assisted routes picked different starting lanes on different runs. Treat these as
visual checks only.

### Verification record

The package build, typecheck, source and documentation checks, package smoke test,
docs-site check, lint rerun, 1,232 landmark LOD tests and final asset verification passed.
The repository render suite passed in 12 packages with CI's WebGPU skip setting. Explorer
had 21 passing and two skipped cases. The four hardware WebGPU captures above were separate.

The top-level verification command stopped at formatting after the asset refresh. I fixed the
formatting and ran its remaining steps separately. The workspace unit run passed in all six
changed workspaces, including 148 Explorer tests. One cockpit test timed out in the entities
package. All 2,623 entities tests passed in a separate three-worker run against the rebuilt
client. There was no single uninterrupted green run of `pnpm verify`. The production audit
passed the repository's critical threshold and reported 6 high, 14 moderate and 3 low findings.

## Regional detail follow-up

These changes use the existing Earth profiles and procedural materials. No new textures,
packs, region-specific downloads or population slots are required.

| Change | What to look for and where it stops |
| --- | --- |
| 1. Neighbourhoods | Nearby ordinary buildings often share a regional wall and roof palette, roof family and bay rhythm. The district shells carry the same grouping. Height, outline, openings and individual details still vary. |
| 2. Shopfronts | Lower windows have shaded reveals. Wide near shopfronts spend part of the existing mullion budget on a transom and low panel. |
| 3. Street life | Some pedestrians arrive in pairs on the same walk lane or wait briefly at a crossing. The spawner uses existing slots and checks the lane and spacing. |
| 4. Planting | Calmer green ground carries through to distance. Near grass blades arch over one another, ferns spread out and small shrubs have fuller sprigs. Upper leaves catch light while the roots stay dark. |
| 5. Footpaths | A pale kerb edge and shaded sidewalk margins disappear as they approach a pixel. |
| 6. Air | Humidity changes how quickly distant streets lose contrast. Temperature gently shifts the sunlight. The far plane stays put. |
| 7. Water | Sheltered banks and exposed shores have different edge motion. Rain adds fine ripples. The regional tint also applies in Explorer. |
| 8. Night | Blinds break up large lit windows and fade at distance. Wet paint catches vehicle lights. |
| 9. Flight | Field bands line up in world coordinates and average away when the existing distant raster can no longer resolve them. |
| 10. Inspection | Read `molenFlightReport().regionalLook` or `view.stats().regionalLook` to check the selected regional profiles and water color at a pose. |

**Regional coverage.** The building rule uses staggered 144 × 108 m cells as a cheap
approximation of blocks. About 62% of eligible buildings share a choice within a cell.
It does not trace cadastral boundaries. The [regional test](../../packages/worldgen-earth/test/regional-architecture.test.ts)
uses controlled footprints at real coordinates in Amsterdam and Breda. Both draw from
the Low Countries family, while the Kyoto control draws from the East Asian family.
The Amsterdam visual review uses streamed map data. The Breda check covers generation only.

**Ground and grass.** Compare the [five fixed views](test/visual/regional-details.play.json)
using the reproduction command below with `regional-details.play.json`. Check both the
playing field on Oʻahu and its overhead view before judging green saturation. Connaught
Place should keep its dry olive verge. The grassy surface tint is selective so straw,
stone and sand keep their own colors. In a separate close-up study of seven planting
presets and 500 tufts, both renders used 9 draws and 67,470 triangles. Turf keeps its
132, 28 and 14 triangle shapes and the same distance limits. Economy still omits tufts.

### Cost of the regional changes

Here the baseline is the first implementation above. All five poses in the follow-up
play document reached zero loading tiles and layers on the local WebGL build.
The comparison used the same local packs on both sides. JavaScript transferred by first
frame grew from 2,842,888 to 2,845,647 bytes with Brotli quality 5. The local CI packs
used uncompressed entries, contributing 37.65 MB to the 40.54 MB first frame on both
builds. Compare those values only within this test. Measure the production pack delivery
separately.

| Route, first pass → regional changes | First frame, s | Mean fps while moving | p95 interval, ms | Peak tracked terrain, MiB |
| --- | --- | --- | --- | --- |
| Pike Place walk, Minimum | 3.31 → 3.25 | 60.0 → 60.0 | 16.9 → 16.9 | 67.8 → 67.0 |
| Seattle flight, Minimum | 4.17 → 3.62 | 57.6 → 58.0 | 16.9 → 16.9 | 69.0 → 69.0 |
| Seattle flight, reversed order | 3.89 → 4.02 | 58.2 → 58.5 | 17.0 → 16.9 | 70.6 → 68.9 |
| Oʻahu flight, Balanced | 3.85 → 3.37 | 58.5 → 59.5 | 16.9 → 16.9 | 543.0 → 544.5 |
| Oʻahu flight, reversed order | 3.32 → 3.24 | 59.5 → 59.7 | 16.9 → 16.9 | 538.7 → 555.7 |

All timings use animation callbacks on desktop Chrome, with screenshots disabled.
The Seattle flights ran during repository checks. The walk and both Oʻahu pairs in
the table ran with those checks stopped. Two earlier Oʻahu pairs during checks were
slower on the new build (58.7 → 57.8 and 56.5 → 53.8 fps). One concurrent walk
had a 6.12 s opening on the new build versus 3.51 s before. The isolated walk
advanced 12 m on both builds. Grounded placement took 9.41 → 9.47 s. Flights covered
slightly different distances, and tile sets and collection times varied. These short
samples show no consistent change in speed. They do not bound the cost of a long trip.

In a separate assisted drive on 4th Avenue I checked the cockpit, chase and flyby views
in rain over 303 m of net displacement. In hardware WebGPU I checked Pike Place in the
afternoon and at night, and the surf on Oʻahu. All three ran without shader errors.
The beach and surf are still visibly darker in WebGPU than WebGL at the same pose.
That difference is also present in the first pass.

For a separate 56 s memory check, I sampled Chrome 158 on Windows roughly twice a
second. Each build ran Seattle flight followed by a new context for the Pike Place walk.
Both used WebGL, a 960 × 540 viewport, a 480 × 270 drawing buffer, rain and
`tier=0&lowMemory=1&memory=64`. The terrain floor raised the allowance to 96 MiB.

| Independent peaks in MiB, first pass → regional changes | Main renderer working set | Renderer private commit | GPU process working set | JS heap |
| --- | --- | --- | --- | --- |
| Flight, about 4 km | 2,960 → 2,902 | 3,002 → 2,937 | 374 → 345 | 701 → 680 |
| Walk, forward from 32 s | 3,146 → 3,068 | 3,212 → 3,137 | 454 → 429 | 678 → 663 |

Both walk peaks occurred during loading, before the first movement input. One pair
cannot establish a memory saving. The columns overlap and peak at different times.
The GPU process includes shared browser work. These numbers leave the older iPhone
target **unverified**. The [device checks](#the-browser-memory-check) remain necessary.

**Follow-up verification.** Lint, types, source checks, schema docs, packed installation,
1,232 landmark LOD tests and 36,656 asset checks passed. The unit step timed out on
several catalog tests. The failed packages and their dependents passed on rerun, using
two workers for the Earth adapter and downstream suites. All 12 render suites passed
with the CI settings (21 passed, 2 skipped in Explorer). The hardware WebGPU runs
above were separate. The production audit reported 6 high, 14 moderate and 3 low issues.
The working tree's docs-site check flags stale aircraft preview hashes. With the seven
affected sheets regenerated in an ignored copy, the site check passed for 62 guides,
52 schemas, 66 API entry points and 11 samples. The aircraft previews in the source
tree were left alone.

## Architecture follow-up for Qualla

The constrained profile shares a shadow reservation, queue accounting and a building
detail policy across Earth View and Explorer. In the WebGL runs below the parked shadow
map shrank from 4096² to 1024². At eight bytes per pixel for color and depth this lowers
its estimated allocation from **128 MiB to 8 MiB**. Higher tiers can still resize it.
WebGPU retains its initial map size. These are estimates for one target. The older
iPhone process budget remains unverified.

### Matched low-memory routes

One paired pass against the preceding regional-detail build in desktop Chrome 158 on
Windows ARM64. Each route used a new browser context, WebGL, 960 × 540, tier 0,
`lowMemory=1`, `memory=64` and the same local packs with uncompressed entries.
The stream's resident cap had a 96 MiB tier floor. The walks started by Pike Place
Market (47.6095474, −122.3419972) at 22:00 UTC and 06:00 UTC on 20 June, with rain,
a 32-second settling period and eight seconds forward. The flight started above
Elliott Bay (47.595, −122.351) at 360 m with a 15-second hold, then flew straight at
110 m/s on yaw −1.18. Frame intervals cover the moving section through the last sample.
Ground time is the first sample reporting a grounded walker. Values read left to right
from the previous build to this one.

| Route | First frame (s) | Grounded (s) | p95 frame interval (ms) | Sampled peak resident terrain (MiB) | Sampled peak JS heap (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rainy walk | 3.23 → 3.70 | 9.46 → 10.59 | 17.1 → 17.1 | 67.2 → 63.3 | 617 → 610 |
| Night walk | 3.30 → 3.44 | 8.32 → 9.00 | 17.0 → 17.2 | 67.9 → 65.0 | 637 → 606 |
| Flight | 3.34 → 3.45 | — | 17.2 → 17.2 | 68.5 → 70.6 | 651 → 654 |

All six runs had a 16.7 ms median frame interval and ended with all selected tiles
within 2 km complete, with no bare or empty tiles there. The three pairs transferred
40.54 MB by first frame at this precision. Compressed JavaScript increased by 3,483 bytes.
Loading was slower in this pass. A trial applying the constrained Earth View admission
pace to Explorer's separate workers took 12.28 s to ground the daytime walker. Explorer
keeps its existing adaptive pacing. Repeat the cold starts on target devices before
drawing conclusions about time to play.

No generated cell needed a window light layer on the daytime walk. At night, pressure
released ten of twelve overlays and two remained. Nearby windows and the street geometry
were still present in the end views. Inspect `molenFlightReport().resources` at a stop
with autopilot enabled. The [memory guide](../../docs-src/guide/webkit-memory.md)
explains the owners, peak counters and host reservation API. The collision tree uses
the same full building faces when an aerial camera changes the visual level.

### Isolated CPU and worker checks

- All 80 material graphs baked byte-for-byte identically at their authored resolutions
  in Node 24.22.1. One alternating-order catalog pass took 68.56 s before and 14.15 s
  after compilation of constant graph data and reuse of numeric samples. A visit only
  requests a subset and may reuse cached output.
- Read nine level-15 source tiles per location around Seattle, New Delhi and Oʻahu.
  Three successive reads per tile, including one building-removal edit, matched all
  81 independent decodes. There were 27 misses and 54 hits, with a peak charge of
  8,353,088 bytes. This controlled order tests reuse and isolation. Real request order,
  idle expiry and the worker's actual heap determine the device result.

### Architecture verification

The constrained development drive in Seattle's University District exercised cockpit
and chase cameras. Both missing requests in the development log were for the favicon.
The six paired production runs reported no browser errors.

Lint, type checks, source and schema checks passed. The first unit run flagged
map-specific vocabulary in two comments in the shared generator. After that fix,
worldgen and its dependents passed across 17 packages with two workers. All 1,232
landmark detail tests and 36,656 asset checks passed. The packed install exercised
19 tarballs and seven templates. All 12 WebGL golden suites passed, with 21 passes
and two skips in Explorer. This pass did not test WebGPU or iOS. The production audit
reported six high, fourteen moderate and three low findings, with none critical.

The main site check still stops on the pre-existing `pa_28_180` preview mismatch.
The isolated check with the seven previously refreshed aircraft sheets passed
for 62 guides, 52 schemas, 66 API entry points and 11 samples. The working tree's
aircraft sheets were left untouched.

## Original field observations

**The strongest view is often a few hundred metres up.** From there the curve of Waikīkī,
the towers above Elliott Bay and the concentric streets of Connaught Place are unmistakable.
At street level those clues thin out. At Pike Place the sky knows it is raining, but the road
barely does. At the edge of the park in Delhi the simulation is busy several streets away.
On the beach a real shadow can take up nearly the whole picture.

**Make the next ten metres as distinctive as the next ten kilometres.** Spend the existing
polygons where a player can see what is happening. At walking speed that means a threshold,
a moving person and a patch of light. From the driver's seat it means the next crossing and
the surface between here and there. In flight it means one continuous skyline, coast or
line of hills while detail arrives. Keep the [medium-fi signature](../../docs-src/guide/medium-fi.md#the-signature)
at every tier. The bright paint belongs on the smallest things.

## Release decision

Use **1,500 MB** as a working ceiling for the **WebContent page process** on a constrained
iPhone. Include WebGL and canvas allocations charged to that page, the in-page host UI
and dedicated workers. Track a separate SharedWorker process and total system pressure
independently. The [device notes](../../docs-src/guide/webkit-memory.md#the-constraint)
do not establish a universal page limit or a 4 GB aggregate allowance. Older phones could
offer less room. **Hold memory sign-off until the Qualla host passes on physical devices.**
The [Windows samples](#the-browser-memory-check) guide investigation of startup and worker
allocations. Reducing visible terrain risks losing the street underfoot.

| When | Deliverable | Stop condition |
| --- | --- | --- |
| First | 1–2. Budget the whole experience and deliver a playable opening. Run the route checks below on a release build of Qualla. | Hold visual additions if the peak, loading or recovery checks fail. Keep fixes that reduce costs. |
| Release candidate | 3–6. Fix arrival and calendar coherence, then finish one walk each in Hawaiʻi, Seattle and New Delhi. Start with framing, material parameters and reallocating existing activity. | Ship each independently only when its minimum-tier image improves and the route fits. |
| Next | 7–10. Extend street character and driving legibility, then refine clouds and the distant landscape. Start experiments in parallel with device profiling. | Withhold expensive refinements until measured savings cover them, including transient uploads. |

The staged targets below are the original design brief. The implementation table above
separates changes in this checkout from longer-term work.

## Ten improvements

### 1. Keep the street under the player when memory gets tight

On the Seattle flight the final terrain sample had **973 MiB resident and 347 MiB displayed**.
Some of the difference is useful, including the next stretch of ground and replacements in
flight. The stream still reported `overBudget: false` under its 2,048 MiB desktop allowance.
In Delhi on foot the displayed ground alone was 400 MiB at Balanced. The two situations need
different responses.

- **Account before accepting work.** In [Earth performance](../../packages/earth/src/client/performance.ts)
  and the [pyramid stream](../../packages/terrain/src/pyramid-stream.ts), expose active, incoming,
  ahead, replaced and recently left bytes. Track unique CPU buffers, estimated GPU buffers,
  textures including mips, shadow/depth/MSAA targets, canvases, decoded audio and worker scratch.
  Reserve the peak of old plus new before dispatch, decode and upload. Report unknowns. Keep
  process measurements separate from estimates that can count the same memory twice.
- **If most of the cost is behind us**, cancel stale requests and shrink the warm cache first.
  Keep a short speed-dependent strip ahead. **If the displayed set itself is too large**,
  drop independent far props, interiors and distant surface detail in place. Keep near collision,
  the current road or runway, coarse roof silhouettes, water and landmark identity. At tier
  zero there must still be something optional to shed. Restore only after sustained headroom.
- Reuse the [low-memory host path](../../docs-src/guide/webkit-memory.md#what-a-host-must-do),
  including shared workers, upload release, pausing beneath stories and disposing inactive views.
  The phone trial that reduced the selected tile count stripped away the walker's own street
  and rebuilt the view. Keep that failure as a regression case.

**Pass** when a dense arrival, boarding, a turn back and a photo story all fit the device
gate below without a bare foreground, a full scene rebuild or a reload. Make the first version
a read-only ledger so its estimates can be calibrated before it starts evicting.

### 2. Give the player a view worth steering from the first frame

The local Oʻahu flight reached `first-frame` at 3.56 s. The first nearby coverage reading
of 100% came at 10.12 s. The opening capture was largely featureless. On the unmodified
Explorer URL the camera was in cloud above Boeing Field even with streaming idle.
That is a poor introduction to a world of detailed cities.

- Put recognizable coarse land, water, skyline and the player's vehicle first. Start the terrain
  request as soon as its manifest and projection are ready. Hand control over as soon as the
  route's safety surface is ready. A walk needs collision, a takeoff needs a runway and a
  flight at height can steer over a coarse coast. Preserve the horizon, heading and controls
  while layers improve. Choose a clear sightline for curated starts. Preserve authored weather
  and exact deep links.
- Split the sign faces, glyph pages and route shields out of the airborne critical path in
  [Earth content](../../packages/earth/src/client/content.ts). Keep a cheap sign shape and
  driving-side metadata. Resolve regional lettering before it is readable, using the existing
  fallback when a script is unavailable. Avoid a second build of the block when text arrives.
- Keep distant ambient aircraft as [proxies](../../packages/ambient/src/client/aircraft.ts)
  until their silhouette needs a model. Two GLBs totalled **4.12 MB** even on the beach walk.
  Load the selected vehicle first. Start nearby audio on demand and keep the existing range
  reader. Test ZIP suffix requests on every host, including the app's custom scheme.

**Pass** on a cold 20 Mbit/s, 70 ms profile with a proposed **≤8 MB** to steerable coarse
flight and **≤20 MB** through 15 s, counting every startup dependency. Eight MB already
takes 3.2 s of payload time. Aim for control within 6 s airborne, 10 s on foot or at the
runway. Record the first accepted input and visible response. Report failure if the camera
can move while its subject is still missing.

### 3. Let every arrival show a way forward, in the right season

A grounded first-person start at 47.61022, −122.34220 faced a nearly uniform wall. Eight
seconds of forward input yielded about one metre of displacement. Starting roughly 76 m
away on the mapped Pike Place line put the arcade, street sign and crossing in view. The
existing [walk placement](src/main.ts) waits for nearby collision, but clearance for the body
alone cannot guarantee a useful view.

- For suggested starts, score a handful of already resident sidewalk candidates by clear
  forward distance, headroom, slope, separation from traffic and a view of the intended place.
  Prefer a 10–20 m sightline. Keep user-specified poses, interiors and accessible routes intact.
  Return the chosen offset and reason so an agent can reproduce it.
- Set sun, vegetation, snow, typical weather and time-dependent activity from one resolved place
  and instant. Explorer currently takes foliage from the host's UTC month unless `month` is
  explicit. A June `date` in this December run produced bare canal trees. Pass the corresponding
  `vegetationMonth` to [EarthView](../../packages/earth/src/client/earth-view.ts) at mount.
  Keep the explicit preview override. Change seasonal geometry at a safe boundary, never
  on every clock-slider tick.

**Pass** when a suggested walk begins with a visible route and can advance at least 5 m
on an unobstructed test path. Check Amsterdam in June and December, then Sydney on both
dates with the local ecology. No region lookup or ray fan every frame.

### 4. Make the heat on Waikīkī Beach come from the light and the waterline

The sand is already a good warm cream in sun. The same patch at 10 a.m. local time measured
**RGB 96/91/72** in shadow and **215/206/180** with shadows disabled. At 12:30 with shadows
enabled it was **215/206/179**. The first pair's lightness ratio is 42%, inside the guide's
40–50% shade band. A blanket sand recolor would spoil the sunlit view.

- Frame the curated approach obliquely along the water, where the player can step out of
  shade. Show a warm dry strip, a cooler compact wet edge and a broken bright swash, with
  a headland or a palm crown for scale. A beach needs an expanse of light between shadows.
- Reuse [shore distance and exposure](../../packages/terrain/src/water-shore.ts) and
  [the surf phase](../../packages/terrain/src/water-surf.ts). Bake one compact wet-edge
  weight into nearby sand where the land mesh lacks the water attribute. Let it darken
  behind a receding wave, then dry slowly. Vary the existing shallow tint by bottom type and
  exposure. Match existing sand footsteps and wading splashes to that transition.
- At altitude carry only the average pale shelf and the coast's shape. Keep sheltered basins,
  Sydney Harbour and a canal distinct. No new water pass, reflection camera or foam sprites.

**Pass** when dry sand, wet sand and shallow water are distinguishable at 320 px, the strip
meets the wader's feet through a full wave cycle, and a beach in shade still looks plausible.
Check the same pose at Minimum and High as well as the sunnier opening.

### 5. Let Seattle rain change what it touches

At Pike Place, the green posts, stop sign and slope give a strong street composition.
The rain pass softened the shadows and put streaks in front of the camera. The near road
was actually a little lighter than in sun. On 4th Avenue the wipers moved across a largely
clear view. The skyline against the grey Sound was more convincing than the pavement.

- Feed one slowly rising and falling wetness value from existing precipitation into road,
  sidewalk, roof and glass materials. Use material class, slope and existing surface noise
  to give asphalt a darker body, broad cool sky glints at grazing angles, a broken bright
  gutter and duller concrete beneath the arcade. The first cut can use the existing sky color.
- At driving speed, use the existing night lamp field for a few short reflected streaks.
  Let wipers clear a cheap windshield mask only in a cabin. Thin rain inside covered areas
  using existing indoor signals. Pair with the existing roof-rain audio. No screen-space
  reflections, per-building capture or new transparent rain sheets.
- Minimum keeps the material change and suppresses glass detail first. Make wetness independent
  of road friction unless the simulation explicitly opts in. Seed spatial variation in world
  coordinates so it survives a floating-origin shift.

**Pass** when reviewers can tell wet from dry with sky, rain particles and HUD hidden, the
crosswalk remains readable at speed, the cabin stays clear in the swept arc and switching to
dry weather causes no tile rebuild or instant reset.

### 6. Spend Delhi's activity budget at the next crossing

From above, the white paths of Central Park, rings of roofs and the rail corridor make the
city legible. Below, the radial street could be almost empty even with **54 cars and six
pedestrians** active. The occasional scooter or yellow-roofed auto was more valuable than
a distant block of extra detail. Counts describe the simulation, not what the player sees.

- Use [street frontage](../../packages/terrain/src/street-frontage.ts), transit entrances,
  crossings, mapped retail and shade to weight positions and departures within the existing
  [ambient limits](../../packages/earth/src/client/performance.ts). Let two people pause
  together, then cross on a legal phase. Have traffic arrive in loose groups. Keep local lane
  rules and the [regional fleet](../../docs-src/guide/regional-fleets.md).
- The simulation chooses destinations from stable site IDs, hour and a seed. The client
  chooses which visible agents receive animation and detailed models. No spawning in sight
  when the camera turns. At Minimum, where the cap is one pedestrian, concentrate on one
  intelligible action and one passing vehicle. Keep quiet streets quiet.
- Use one small authored accent per active frontage, such as an awning or vendor canopy
  where the land use supports it. Use mapped names only with correct glyph shaping. Verify
  scripts with a local reader before shipping a new subset. No invented shop names or one
  city stereotype applied to an entire country.

**Pass** on three daytime commercial approaches when a 15 s view shows purposeful movement
in the near field, with no actor-count increase, crossing violation, visible spawn or extra
full-model request. Compare a park interior and a residential street as negative controls.

### 7. Give streets depth where buildings meet the ground

The Kyoto lane had real intimacy, then a blank return wall. Kalākaua had long dark windows
and empty setbacks. The brick across the Amsterdam canal carried more identity than the shop
on the near side. The visual unit to improve is the first storey plus the strip in front.

- Pick the public edge from a building's mapped entrances and nearby pedestrian network.
  Spend the current near-detail allowance on a recess, sill, stoop, canopy underside or
  colonnade shadow. Add a shallow contact value at wall bases and under parked wheels using
  tint or existing vertices. Remove equivalent unseen rear trim. Keep real doors, steps,
  curb cuts and collision aligned.
- Give each district two or three forms that survive simplification. Test arcade bays and a
  pale continuous fascia around Connaught Place, open shaded thresholds and narrow relief
  along Kalākaua, and eaves with a garden edge in Kyoto. Pick by mapped use and local review.
  Carry the bay rhythm as broad color blocks to the middle distance.
- In [worldgen-earth](../../packages/worldgen-earth/src/kernel/semantic-adapter.ts) keep
  sharing the existing material graphs and batches. Move color into the shaded side of
  foliage before adding leaves. The sampled dark Delhi crown was below the guide's floor.

**Pass** when a reviewer can point to the public entrance, a piece of shade and one local
accent on each route with textures disabled. Compare facades and tree crowns in grey at
320 px. Check that opaque street detail still fits its previous vertex and draw budgets.

### 8. Light the next decision from the driver's seat

On the Strip the hotel windows and a distant green building were clear. Much of the immediate
road and the dark car body merged until a lamp pool. In Seattle the chase view made the lane
easier to follow than the cabin. The close wheel, dash and moving map already do valuable work.

- Rank existing [lamp-field](../../packages/earth/src/client/night-lighting.ts) entries by
  projected contribution at the next junction, curb and bend. Retain a little light on the
  departing edge when the car turns. Use the headlight switch as ground truth. Test off and
  on separately. Low tiers keep the lane edge and signal before distant spill.
- Spend a few of the existing detail slots ahead of the vehicle on the next stop line,
  crosswalk, refuge or storefront. Fade markings by projected width to avoid sparkle.
  Include speed and steering in the visual priority calculation, with hysteresis through
  chase, cockpit and flyby. Keep navigation and braking independent of rendering.
- Keep the horizon steady and cabin instruments readable while shade and sky alternate.
  Leave blur, vignette and focus pulls off in motion. Respect reduced motion and touch controls.

**Pass** at 30 and 60 km/h when a driver can identify the next turn, stop line and road edge
two seconds ahead in daylight, rain and darkness. Replay the same turn with headlights on and
off, with a narrow viewport and after switching cameras. No new lights or full-screen buffers.

### 9. Make the sky explain the air between the camera and the city

In flight past Honolulu and Delhi, several puffs had repeated horizontal breaks along their
sides. At 6.1 km whole bright cloud tops competed with the island. Seattle rain compressed the
skyline into grey layers beautifully. Keep that depth while giving the clear skies a stronger
sun side, cool base and quiet horizon.

- Compare [cloud-volume](../../packages/client/src/weather/cloud-volume.ts) step boundaries,
  projected cell size and the exit from a cloud with the same seed. Check whether the breaks
  move with the camera before assigning a cause. Reallocate the existing steps to silhouettes,
  filter subpixel features and simplify distant puffs into the existing sheet treatment.
- Couple terrain haze, water horizon, cloud base and sky fill to one visibility estimate.
  Use [typical-weather](../../packages/earth/src/client/sky-climate.ts) parameters and explicit
  weather overrides. Keep bright tropical clarity, marine overcast and dry-season haze
  possible in any appropriate weather. Never hard-code a permanent city tint.
- Preserve flight physics and local weather during takeoff. Test the clear opening in item 2
  separately from entering, traversing and leaving real cloud. Compare WebGL and WebGPU
  independently against the [cloud implementation notes](../../packages/client/src/weather/CLOUDS-V2.md).

**Pass** on a slow bank, straight approach and overhead view with no repeated cut lines, flashing
cloud edges, white horizon or contrast step at the fog boundary. Keep the current march ceiling.
Avoid history buffers and a dependency on temporal antialiasing.

### 10. Make distance read as continuous shape

The strongest aerial cues were the sand arc against deep water, the piers below Seattle,
Delhi's train sheds, and Yuma's transition from grid to open ground. Small dark crowns became
dots on slopes. A very precise city can still meet a much plainer far surface abruptly.

- At tile build time reduce the already decoded cover and footprints into broad canopy,
  roof and street coverage. Transfer area-weighted color and crown shadow into the existing
  coarse surface as individual trees and roofs disappear. Keep a few silhouette peaks.
  At Minimum start with per-cell tint and skip a separate texture.
- Match mean lightness across adjacent levels. Use stable spatial thresholds and a short
  handover inside existing batches. Allow one replacement at a time under pressure. Preserve
  roads and shorelines across that handover. Do not hold two full districts to crossfade them.
- Reuse the [flight probe](test/performance/run-flight-streaming.mjs) to compare 0–2, 2–5,
  5–10 and 10–20 km coverage, stale layers and rebuilds. Check prefetch after a bank and
  reversal. Track the continuity of the subject separately from total tile completeness.

**Pass** when the same roof, forest and field masses persist from an airliner to a low pass,
with less than five percentage points of lightness change in matched daylight patches across a
level swap. Inspect motion as well as the endpoints. Require no additional far draw calls or
regional image downloads.

## What I ran

I used the existing World Explorer production build, its nine bundled real regional packages
and default packs. Local index SHA-256
`cbc4d15047cba9dc013b0601cc38700dc4606dad0a5314944fde37edc92eed97`.
Chrome 158.0.8127.36 on Windows, NVIDIA RTX Spark N1X, hardware rendering, 1280 × 720 CSS
pixels, DPR 1. WebGL2 unless stated. The release build of Qualla itself and physical phones
were outside this run. I reviewed visual output and telemetry. Sound recommendations draw
on the [Earth soundscape](../../packages/earth/src/client/audio.ts), without a listening test.

I recorded **44 range-enabled page runs**, including retries, controls and incomplete starts,
plus a ten-frame comparison, four assisted drives, the separate process tests and an earlier
delivery fallback test. These are exploratory samples. Some visual runs overlapped. Timings are
single observations, with capture overhead. The three main flight traces below ran in series.
I separated motion and first-load evidence from settled judgments. I reran slow walks after
waiting for the ground and layers. A loading frame can reveal the wait, but cannot establish
a missing building. The full [scene matrix](../../docs-src/guide/medium-fi.md#scene-review)
remains a release test.

| Region | What to keep | What to revisit |
| --- | --- | --- |
| Oʻahu | Walk into 0.6 m of water, rolling foam, marina and headland. Honolulu helicopter boarding, engine start, cockpit, climb to 87 ft AGL and chase view. | Shadow-dominated arrival, thin wet edge, repeated cloud shapes above town. |
| Seattle | Green arcade, street signs, layered rainy skyline, hillside homes in third person. | Dead-end start, pale road, little response to wipers, bare trees under a June sun. |
| New Delhi | Central Park ring from roof height, train sheds, scooters and autos, local paving. | Gap between a busy network and a quiet visible street. A near crown lost almost all color. |
| Kyoto | Low eaves, narrow gaps, clipped shrub groups. | A side wall can fill the view after only a short walk. Check doorway placement and recesses. |
| Amsterdam | The canal, small brick fronts and a strong rhythm of tree trunks. | The two foliage months completely change the same canal. Keep preview and play clocks coherent. |
| Rome | Column rhythm and the fragment of monumental wall by the Temple of Venus and Roma. | Blank paved foreground and a long flat side wall between the viewer and the site. |
| Las Vegas | Luminous occupied windows and the recognizable green accent down the Strip. | Test lane contrast between lamp pools and the car against the verge. |
| Sydney | Green harbour and water traffic give a distinct first impression. | During approach, land was still catching up. Repeat after settling before judging city color. |
| Yuma | Rectangular grid, open straw ground, canals and the move into irrigated fields. | Broad empty strips and an abrupt edge to urban detail. Separate the end of the extract from LOD. |

**Driving method.** I used a local Vite test hook to place and board the existing Bendy
Compact on a mapped lane and feed steering and throttle through the vehicle input filter.
I reviewed cockpit, chase and flyby frames. The Nevada and Seattle drives covered about
276 m and 244 m of net displacement respectively, reaching about 65 km/h. On Sansad Marg
the controller turned back and on Kalākaua Avenue it needed three recoveries by a pole.
Those two drives support local visual observations only. Do not infer a collision or
navigation bug from the test controller. The drive console also reported HTTP 404s whose
paths were not recorded. The range server separately identified missing favicon requests.

**Flight method.** The three comparable trajectories used Explorer's straight camera
autopilot at 110 m/s. They measured streaming, independently of the live takeoff. Use
`mode=human&hud=0&figure=ada&progressive=0&tier=3&autopilot=straight&speed=110`.
The autopilot set the actual pitch to −0.12 rad. Altitudes below are the URL's metres above
datum. Dates are UTC. For this capture set the host foliage month was December.

| Flight | Start lat, lon | Altitude / yaw | Date and weather | Start delay / sample end |
| --- | --- | --- | --- | --- |
| Honolulu toward Waikīkī | 21.284, −157.865 | 440 / 0.25 | 2026-06-21T02:00Z fair | 14 / 40.24 s |
| Elliott Bay into Seattle | 47.595, −122.351 | 360 / −1.18 | 2026-06-21T01:00Z rain | 15 / 39.64 s |
| Delhi toward the station | 28.62, 77.22 | 650 / −1.62 | 2026-06-20T10:00Z fair | 14 / 39.55 s |

| Flight | First frame / nearby 100% | Body MB at 15 s / end | Peak JS MiB | Peak tracked / final shown MiB | Motion p95 / gaps >100 ms |
| --- | --- | --- | --- | --- | --- |
| Oʻahu | 3.56 / 10.12 s | 23.96 / 26.42 | 1,296 | 556 / 339 | 17.0 ms / 0 |
| Seattle | 3.43 / 12.61 s | 33.02 / 42.37 | 1,940 | 973 / 347 | 33.5 ms / 8 |
| Delhi | 3.55 / 14.42 s | 26.00 / 31.73 | 1,758 | 857 / 540 | 33.4 ms / 2 |

First frame uses Explorer's startup stamp. Nearby means the first HUD sample reporting 100%
finished within 2 km. It does not imply all layers are ready. The flights ended with 18, 20
and 21 layers loading respectively. Motion gaps use consecutive requestAnimationFrame
timestamps from the start checkpoint to the last capture, including shots. JS is the peak
sampled Chromium `usedJSHeapSize` at roughly 4 Hz. Tracked buffers are the HUD's resident
terrain geometry and decoded heights. These numbers overlap. None is the cost of the page.

**Delivery.** Fresh browser contexts, loopback HTTP server, Brotli quality 5 for JS, JSON,
CSS and HTML, binary files as stored, ordinary and suffix ranges served as 206. Totals count
completed response bodies including workers, excluding headers. Server finish times are an
approximation to browser receipt. The production CDN and app cache may differ.

- In the Oʻahu flight, 112 responses totalling 12.28 MB finished by first frame. Earth
  pack ranges were 6.21 MB, JS 2.84 MB, loose JSON 1.47 MB and worldgen 1.41 MB. Matching
  the Earth ranges to the ZIP directory located 2.10 MB of glyph pixels, 1.10 MB of font
  documents and 1.28 MB of sign regions and shields. These are candidates for splitting.
  Some contain data needed by the active view, so 4.48 MB is not a guaranteed saving.
- Disabling both audio and ambient life on the same Oʻahu path still cost 12.28 MB at
  first frame but reduced the 15 s total from 23.96 to 16.72 MB. The useful intervention
  is to defer the unobserved work. Keep people and the sounds of the player's surroundings.
- One page-level Chrome network emulation at 20 Mbit/s and 70 ms reached first frame at
  9.04 s and the first nearby 100% reading at 18.32 s. This is directional. Verify worker
  traffic under link-wide shaping and repeat on the host.
- On the beach route the initial server answered ZIP suffix requests with 200 instead of 206.
  It transferred **126.29 MB** through wading, versus **23.25 MB** with suffix support. The
  sound archive alone went from 66.72 to 3.65 MB of responses. This reproduces the
  [whole-file fallback](../../packages/pack/src/source.ts), without establishing a Qualla
  delivery fault. Check `Content-Range`, `If-Range`, CORS and cache identity after deployment.

**Color checks.** Per-channel medians over full-size sRGB captures, top-left origin.
Waikīkī patch (400, 540), 460 × 110 px. Median per-pixel HSL lightness was 32.9% in shade
and 77.5% with shadows off. The Delhi tree patch (920, 144), 150 × 96 px, was 3.7% in the
Balanced post-walk view. The Pike Place road patch (490, 554), 260 × 120 px, was 66.3%
in rain and 62.7% in sun after the walk. Treat these as selected image samples, not albedo,
calibrated photometry or an automated judgment of a whole scene.

## The browser memory check

I repeated the Seattle route with all other review captures stopped. One Chrome instance,
one active test page at a time, new context per run, no screenshots during measurement.
I identified Chrome's renderer PIDs via the browser process list and sampled Windows
`WorkingSet64` and `PrivateMemorySize64` on the dominant renderer about twice a second.
The other renderers were small. I excluded the browser and GPU processes. Both passes
ended about 40 s after navigation, at almost the same position (within 4 m).

| Seattle flight | Drawing buffer | Effective terrain allowance | Peak tracked terrain | Peak JS | Peak renderer working set | Peak private commit | End working set |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Minimum, `tier=0&memory=64` | 640 × 360 | 96 MiB | 74 MiB | 661 MiB | **2,900 MiB** | 2,944 MiB | 2,102 MiB |
| Balanced, `tier=3` | 1280 × 720 | 2,048 MiB | 915 MiB | 1,847 MiB | **5,449 MiB** | 5,681 MiB | 5,372 MiB |

Peaks per column are independent. Working set includes shared resident pages. Private commit
can include nonresident memory. Neither gives a directly attributable WebKit footprint.
Do not add the columns or a whole GPU process. These Windows values cannot give a pass or
fail against the iPhone target. Minimum reached 1,834 MiB working set **5.8 s** into startup with only
**7 MiB** tracked terrain and 405 MiB JS. Profile content parsing, worker duplication,
shader preparation, transient allocations and browser backing stores before changing
tile selection. Their individual contributions remain unmeasured. The last Minimum HUD
read 60 fps with 46 MiB of displayed ground. That combination can still be over budget.

The [tier presets and cache](../../packages/earth/src/client/performance.ts) take the larger
of the tier's resident floor and the requested budget. The Minimum floor here is 96 MiB.
Pinned Explorer tiers bypass automatic downgrades. Explorer wires its own workers and stream.
This test does **not** exercise all of `mountEarthView({ lowMemory: true })`. Qualla's
host must be measured directly, including its navigation, photos, map and story UI.

The repo's [physical iPhone evidence](../../docs-src/guide/webkit-memory.md) is separate.
A nine-minute Seattle flight held around 1.0–1.3 GB on an iPhone 14 Pro Max, but a sixteen-minute
walk/drive session ended. WebKit can charge graphics and canvases to the page. A successful
short flight or the simulator alone cannot certify this release.

## Release checks for people and agents

Use the same route ID, time, seed, weather, input trace, viewport, device and pack hashes
before and after each change. Keep the existing schemas, regional atlas, material graphs,
fleet weights and weather profiles as the authoring surface. An agent should change a small
data entry and be able to ask which rule won, where it came from and what it cost.

**Proposed gates** apply to Qualla on its target devices. The memory thresholds below apply
to the page process including graphics charged to it. Record other process footprints separately.

| Gate | How to make the decision |
| --- | --- |
| Memory | Aim for ≤1,100 MB sustained, ≤1,300 MB at arrivals and mode changes, leaving 200 MB to the working 1,500 MB ceiling. Require a lower cap wherever the actual device needs it. Sample peaks with OS tools and use allocation events to catch short bursts. Reject any termination, unexplained reload, persistent growth across repeated loops or loss of near collision. |
| Devices | On physical iOS Safari and Qualla's WKWebView, a lower-memory Android WebView, integrated-GPU laptop and desktop, test the shipped preset plus the fallback. Capture page footprint and separate worker and graphics costs where available, without double-counting shared allocations. If attribution is unavailable, record unknown and do not declare a pass. |
| Endurance | Run at least 30 minutes per device. Repeat three ten-minute loops of walk, board, drive, fly into dense Seattle, reverse, open and close a photo story, background, resume, leave and return. Sample at each transition. Compare settled working sets at the same pose on each loop. Recheck after context loss and after shared-worker fallback. |
| Frame delivery | Target 30 fps with p95 frame interval ≤40 ms on constrained hardware and 60 fps with p95 ≤20 ms on desktop. Record gaps over 100 ms and their cause. Require no new long gaps and no regression in p95, measured without screenshots over three comparable runs. |
| Downloads | Three cold and three warm starts on the release host. Fail the cold targets in item 2 if any required worker, pack or selected model is missing from the byte count. No new regional bitmap bundle, global font set or full-screen target for these changes. A new cost needs a measured offset on the same tier. |
| Look | Review the guide's street, rooftop, low-air and airliner poses in each region, including Economy and High, time and weather variants. Compare 320 px, grey and full size. Record if a local reviewer can identify the region and the cues without labels, then review a moving approach. Do not score unfinished frames. |

### Reproduce the comparisons

From the repository root with tooling, packs and the example already built, run

```sh
node packages/tooling/dist/cli.mjs play examples/world-explorer/dist --scenario examples/world-explorer/test/visual/qualla-review.play.json --out-dir .artifacts/qualla-place-review
```

The [play document](test/visual/qualla-review.play.json) fixes the original December foliage
for the June-light comparisons and includes a separate June foliage control in Amsterdam.
I validated it with the built `parseExperiencePlayScenario` and ran its 37 actions on hardware
Chrome against the local range server. All ten captures reported zero tiles and layers loading
and zero failures in the status probes. Inspect each run's probes again. Settling is sampled,
and a new request may begin between a wait and a screenshot. The CLI uses SwiftShader, so
use it for visual reproduction, not hardware frame timings.

For continuous flight use [the performance harness](test/performance/README.md) with the
poses above. For future CI, export one machine-readable result per route with build and pack
hashes, effective tier and budget, date and foliage month, region and fallback choices, input
readiness, bytes by class, frame intervals, peak and end memory by measurement source,
tile coverage, rebuilds, and visible actors within 50 m. Distinguish `pass`, `fail` and
`unmeasured`. Make the first failing sample point to its layer and pose. Keep PNGs and
raw traces under ignored `.artifacts/`. Never make CI depend on an archived image collection.
