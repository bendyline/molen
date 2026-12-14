# Earth graphics implementation and measurements

14 December 2026 · Follow-up to the [graphics review](GRAPHICS-REVIEW.md)

For the later cloud, reflection and distance changes, see [P2](GRAPHICS-P2.md).
The lighting and cloud differences recorded here describe the P0 and P1 build.

**Keep WebGL as the default in World Explorer and Earth View.** On the same Bellevue arc,
the compact WebGPU scene gained 11.66 FPS. WebGL still led by 10.74 FPS. The largest
visible change was on WebGPU, where daylight now reaches the water, terrain and roofs.
The Seattle street kept its entrance steps with about 12% less attached CPU geometry.
Peak phone memory remains an open question.

## What changed

- **Lighting.** In the generated WebGPU fragment shader, the first evaluation of the
  surface normal lived inside a conditional streetlamp loop. Away from lamps, the sun
  and environment lookup could see a zero normal. [Evaluate it before the loop](../../packages/client/src/three/webgpu-lamp-field.ts).
  Six-axis and tilted sky probes agreed across backends in isolation. Keep the texture
  orientation and existing material palette. [WebGPU haze](../../packages/client/src/three/webgpu-haze.ts)
  integrates density over height for surfaces and clouds, with the existing visibility fog,
  fog top and sunward warmth. It respects a host's fog node.
- **Visibility and shadows.** Both backends use the focused sun's existing texel,
  age, movement, origin and light-change rules. While a coarse map stands, the renderer
  skips groups outside the camera. WebGL keeps its light-specific culling and draw lists.
  WebGPU keeps offscreen casters available during shadow updates. A held map can still show
  an older moving shadow until its next refresh. Fine close shadows update every frame.
- **Submission.** A moving WebGPU view goes directly to Three after a small camera check.
  New groups start with bundles disabled. After eight stable frames the optimizer compares the
  complete visible state before recording or replaying. It avoids detailed mesh comparisons
  once a group is ineligible. It suspends bundles between renders, including during warm-up.
  Arbitrary host edits still require a walk at rest. The optimizer makes no assumptions that
  a stationary camera implies a stationary scene.
- **Constrained devices.** [Both hosts resolve one profile](../../packages/earth/src/client/performance.ts)
  before the first allocation. Auto starts at Low or below and can reach Medium by default
  in Earth View. Explorer keeps its fixed Auto estimate and memory guard. Both use smaller
  decoded caches, paced publication (2–6 ms), compact scenery and a shadow allocation
  chosen for the ceiling. Adaptive WebGL releases eligible uploaded arrays and refreshes
  layers on context restoration. The diagnostic fixed grid keeps its arrays.
- **Streaming.** Four terrain loads and six layer loads bound the constrained request window,
  including old layer jobs. At one eighth of the memory target in pending and reserved
  work (16 MiB by default), new preparation falls to one slot per lane as existing work
  finishes. This preserves progress. In-flight work and a single large job can overshoot.
  It does not reduce selected coverage. The displayed budget, warm cache and pressure on
  the browser process are different quantities.
- **Nearby detail.** Constrained views keep up to four furnished interiors within 25 m,
  unloading beyond 40 m. [Tunnel fittings](../../packages/terrain/src/tunnels.ts) load one
  nearby cell per update, with a 65 m lead plus two seconds of driving up to 160 m,
  and 35 m of extra retention. The vertical gate keeps deep track out of a street view.
  Lining, portal geometry and collision remain. New meshes are counted and retired with
  their tile. Normal profiles keep the original interior settings and eager tunnel meshes.

## Flight results

One paired run per scene, in headless Chrome 158 on Windows, AMD Radeon AI PRO R9700,
Three 0.184.0. Checkout base `f038c16634`, pack index SHA-256
`7171d7eae747a573c77e65a622976a9444c5bd21697089edebf09d9b19215385`.
1440 × 900, typical weather, tier 3, 900 m altitude. The camera rested for six seconds
then flew 18 seconds at 250 m/s. Work measures wall time in animation callbacks.
The two compact scenes share the content setting. Full WebGPU uses its usual desktop content.

| Scene | FPS before → after | Mean work (ms) | p95 work (ms) | Frames over 33.4 ms | Mean draws |
| --- | ---: | ---: | ---: | ---: | ---: |
| WebGL | 53.43 → 53.93 | 8.32 → 7.95 | 15.9 → 15.7 | 4.4% → 3.8% | 286 → 285 |
| Compact WebGPU | 31.53 → 43.19 | 19.94 → 14.67 | 34.6 → 29.1 | 30.5% → 12.5% | 396 → 281 |
| Full WebGPU | 30.19 → 40.09 | 20.95 → 16.53 | 35.6 → 32.0 | 31.5% → 17.3% | 404 → 280 |

The intermediate compact run with scheduling and motion changes alone reached 41.32 FPS.
The final stills reached 60 FPS on all three, with mean work of 3.14, 9.39 and 11.30 ms
respectively. Treat the small WebGL difference as inconclusive. Streaming varies between
runs. Compact WebGPU ended with 347 MiB of attached CPU buffers versus 332 MiB before.

A second test alternated three policies in one sunny WebGPU scene. Each policy had three
2.4 s windows. Mean callback time was 16.00 ms with every shadow pass, 14.32 ms holding
the map and 10.64 ms also culling out-of-view groups. Draws fell from 758 to about 505.
Between the first and last policy's stills, 158 of 1,296,000 pixels changed, each by
at most two channel values. Test moving edges separately.

## Visual checks

At the same sunny pose, the WebGPU lake crop changed from mean RGB (58, 52, 36) to
(33, 50, 63). WebGL gave (21, 35, 46). Haze alone gave (72, 73, 67). In the town crop
the fraction below 8% HSL lightness fell from 19% to under 0.1%. The intermediate
diagnostics used ordinary WebGPU submission. The automated check uses the optimized path
and tests the lake and town on both backends. WebGPU still mixes haze before tone
mapping and looks brighter. The polygonal silhouettes and palette are unchanged.

The initial Minimum run cut attached buffers to 67.44 MiB but buried the entrance steps.
Applying the Auto ceiling before the first tile changed the initial surface from 33 samples
per edge to 17. A diagnostic with 33 everywhere restored the steps at 76.19 MiB.
Keeping 33 only at the finest level restored the walker's altitude to within 1 mm of the
original while keeping coarser terrain cheap. The test checks stair risers and sign color
in unobscured crops. This is a local check. The full street captures still differ in about
1.5% of pixels by over eight channel values, including small differences in camera placement.

## Memory and remaining risk

Earth View in walk mode at 47.6092, −122.3372, Minimum, low-memory profile, touch viewport
844 × 390 at DPR 3 on the same desktop. Values are MiB. Potential GPU bytes count attribute
views. The CPU column counts unique backing stores. These and terrain can overlap.

| Arrival | CPU buffers | Potential GPU | Peak resident terrain | Peak queue | Sampled JS heap peak | Draws |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before | 80.86 | 86.34 | 94.67 | 18.88 | 658 | 436 |
| Finest tiles corrected | 71.18 | 76.66 | 91.45 | 20.11 | 744 | 520 |
| Repeat | 70.69 | 76.17 | 90.82 | 11.87 | 753 | 385 |
| Repeat | 71.07 | 76.55 | 90.48 | 20.52 | 699 | 401 |
| Separate owner sampling | 70.60 | 76.07 | 91.66 | 21.66 | 667 | 400 |

The first corrected run had one unusually high draw count. The next two sampled another
20 frames each with medians of 385 and 401. Keeping upload arrays in a control cost about
5.4 MiB. First idle was 27.8 s before and 26.4–30.2 s after. Some repetitions overlapped
repository checks. The heap and arrival results do **not** demonstrate a peak saving.

The new queue counters retain the simultaneous high water by label. The owner-sampled run
found 21.0 MiB of geometry uploads and 0.69 MiB of semantic decoding at that peak.
At rest 2,100 of 2,710 potential uploads were under 16 KiB. The report includes shadow
and canvas estimates, displayed and hidden terrain, released bytes, decoded heights and
available host cache statistics. It cannot see every worker allocation, MSAA surface, driver
pool or retired GPU resource. Avoid adding independent peaks. Use a device process trace
for the peak that matters to a phone.

The Explorer Low profile on this desktop reached 58.66 FPS in flight, 49.5 MiB displayed
at the end and a 6.71 MiB peak queue. In sunny Low views both backends drew about 607,000
triangles. WebGPU reserved a 32 MiB shadow target. A forced WebGL context loss first darkened
the scene even though all the geometry came back. Rebuilding the filtered sky, restarting the
local reflection probe and reinstalling the shadow passes fixed that. After refreshing 64 layers,
both frames had 179 draws and 606,797 triangles. Only 780 pixels out of 1,296,000 differed by
more than eight channel values.

These tests exercise the policy on desktop hardware. The next device gate
is a sustained iOS and Android trip with garage and tunnel entry, dusk, rapid turns, repeated
returns and background/restore. Check coverage, moving shadows, context recovery and peak
process footprint before raising quality ceilings or switching defaults.

## Run it again

Use built packages and staged packs. From `examples/world-explorer` run the following.

```sh
node test/performance/run-graphics-review.mjs gl gpu full
node test/performance/run-graphics-review.mjs gl gpu --sunny --sky
node test/performance/run-graphics-review.mjs gpu --sunny --alternate
node test/performance/run-graphics-review.mjs street keep phone
node test/performance/run-graphics-review.mjs street --census
node test/performance/run-graphics-review.mjs restore --sunny
node test/performance/run-graphics-review.mjs phoneGpu --sunny --sky
```

The [runner](test/performance/run-graphics-review.mjs) writes JSON and PNG to
`.artifacts/graphics-review/<UTC time>/`. It exposes measurements through Vite and pins
the pack index for each invocation. Use `raw` to disable WebGPU bundles, `walked` to disable
WebGL draw lists, and `keep` to retain WebGL upload arrays. The separate census walks the
scene on each street poll and adds overhead. The [original review](GRAPHICS-REVIEW.md)
records the pre-implementation diagnostics.

For the two tooling suites that ordinarily skip WebGPU without an adapter, the following
PowerShell commands from `packages/tooling` require installed Chrome to execute the WebGPU
path. Run them in a dedicated test shell. These flags match the Windows benchmark machine.

```powershell
$env:MOLEN_SKIP_WEBGPU = '0'
$env:MOLEN_REQUIRE_WEBGPU = '1'
$env:MOLEN_WEBGPU_CHANNEL = 'chrome'
$env:MOLEN_WEBGPU_ARGS = '["--enable-unsafe-webgpu","--ignore-gpu-blocklist","--use-angle=d3d11"]'
node_modules/.bin/vitest.cmd run --config vitest.golden.config.ts test/golden/webgpu.golden.test.ts test/golden/sky.golden.test.ts
```

All 21 backend integration tests and both sky tests passed with this configuration, including
the cached and uncached comparison through edits, LOD changes, streaming and rebasing.
With the same environment, run `node_modules/.bin/vitest.cmd run --config vitest.golden.config.ts test/golden/weather.golden.test.ts test/golden/sky-slider.golden.test.ts`
from `examples/world-explorer`. All four browser tests passed. WebGL and WebGPU both handled
cloud cover, rain, snow, fog, time-of-day scrubbing and date changes with the camera fixed.
The Economy cloud contours, size and shading
still differ between backends. A common height response alone does not give the two decks
identical shapes.

