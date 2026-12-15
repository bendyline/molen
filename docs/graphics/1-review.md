# Earth graphics review

> **History.** A dated journal of the December 2026 Earth graphics work, moved here from
> `examples/world-explorer`. It records measurements and reasoning at the time and is not
> kept up to date. For the current state see
> [World Explorer graphics](../../examples/world-explorer/GRAPHICS.md).

14 December 2026 · World Explorer and `mountEarthView` · Windows desktop measurements

> **Follow-up** — [Implementation and measured results](2-p0-p1.md).
> This review records the earlier baseline. The implementation fixes the brown water,
> adopts shared scheduling and changes both constrained hosts.

**Keep WebGL as the Earth default.** The best WebGPU experiment nearly caught it at altitude,
but still missed more frames and shaded the same lake brown. The largest repeatable gain came
from doing less scene preparation and reusing coarse shadows. The most promising phone saving
came from building fewer rooms and underground details while keeping the street intact.

Recommended order of work

1. Make the constrained profile consistent between hosts and measure peak memory by owner.
   Trial smaller interior working sets and on-demand tunnel dressing first.
2. Fix WebGPU lighting and haze parity. A faster renderer still needs to pass the
   [medium-fi picture rules](../../docs-src/guide/medium-fi.md#the-picture).
3. Share visibility, shadow scheduling and tile invalidation between backends. Keep their
   submission paths independent. Test WebGPU bundles only where replay pays for preparation.
4. Spend recovered time on distant shapes, cloud composition and reflection quality. Enable
   additional passes by measured headroom, separately from the choice of API.

The original evaluation used temporary test-server interventions. The current runner uses the
built implementation and public settings.

## What is shared today

The client already has a useful boundary. Terrain and world generation publish groups into
one Three scene. A floating origin keeps coordinates small. A queue budgets new work entering
the frame. The viewer selects the driver at startup. Keep that boundary and move decisions
about *what changed* ahead of the driver. These are the main differences in the current
[renderer](../../packages/client/src/three/renderer.ts) and [driver](../../packages/client/src/three/webgpu-driver.ts).

| Area | WebGL | WebGPU |
| --- | --- | --- |
| Static world | Bounds culling and retained lists for eligible distant groups | Instance sharing and batching, optional scene walk to validate render bundles |
| Sun | Held coarse maps, per-light group culling, separate subject and far shadow support | Focused map refreshed each lit frame, first allocation retained |
| Air and transitions | Height-dependent haze, fog top, injected LOD fade, v2 cloud volume | Linear distance fog, v1 cloud volume, no equivalent GL fade hook |
| Reflections | Filtered sky and local subject cube | Same inputs, separate node-based filtering and shading |
| Constrained devices | Can release marked CPU attributes after upload | No equivalent release policy in Earth, no low-memory millisecond limit in the admission helper |

The private [scene mirror](../../packages/gpu/README.md) and [Rust wgpu renderer](../../crates/README.md)
are a separate native route. Neither handled the browser frames here. Share geometry identity,
revision and release signals with the mirror. Measure the cost of its scene walk, transfer
and any simultaneous copies against WebKit on the same phone before choosing a native host.

## What the same flight costs

World Explorer over Bellevue, 900 m, Balanced pinned, 1440 × 900, typical regional weather.
Each row is a fresh browser, six seconds settled, then 18 seconds moving at 250 m/s. The
flight covers an arc of a 4 km radius circle. The table uses frame intervals for FPS and long
frames. Work is elapsed time inside animation callbacks, in milliseconds per frame.

| Case | Still FPS | Still work | Flight FPS | Flight work mean / p95 | Interval p95 | Over 33.4 ms | Draws / frame | M triangles / frame | Peak displayed MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| WebGL, default | 60.0 | 3.4 | **56.2** | **8.1 / 15.0** | 16.9 | 1.6% | 287 | 2.22 | 350 |
| WebGPU, compact | 33.3 | 27.4 | 26.1 | 24.5 / 39.9 | 66.8 | 45.7% | 367 | 2.71 | 375 |
| WebGPU, compact, optimizer off | 58.8 | 16.0 | 31.7 | 20.9 / 32.3 | 50.2 | 28.4% | 410 | 3.08 | 376 |
| WebGPU, compact, optimizer off + trial | 60.0 | 10.2 | **48.1** | **13.1 / 24.5** | 33.5 | 8.0% | 281 | 2.21 | 394 |
| WebGPU, compact, optimizer on + trial | 51.6 | 17.3 | 28.4 | 25.1 / 44.2 | 66.7 | 37.1% | 259 | 1.95 | 357 |
| WebGPU, default content | 50.1 | 19.0 | 33.1 | 19.1 / 30.9 | 50.1 | 26.1% | 411 | 3.16 | 387 |

The generic [client](../../packages/client/src/three/renderer.ts) tries WebGPU in Auto.
[Explorer](../../examples/world-explorer/src/backend-options.ts) and [Earth](../../packages/earth/src/client/earth-view.ts)
choose WebGL explicitly. They also normally select compact content for WebGL. Merely changing
`backend` changed settled scatter from 33,606 to 48,248 instances. Use `compact=1` to match
content policy. This still leaves differences in fog, cloud model, shadow passes, materials,
tile readiness and scene traversal. Draws include extra passes. The scene inventory counts
attached visible objects, including ones outside the frustum.

**The gap survives matching the draw count.** The trial and WebGL submitted nearly identical
mean draws and triangles in flight, but the trial still needed 4.9 ms more main-thread work.
In the row with the fewest draws, 37% of frames exceeded 33.4 ms. The latest
available GPU timer medians were 3.54 ms for GL, 1.74 for compact GPU and 1.79 for the trial.
Those timers differ in coverage and update asynchronously. They can repeat a previous reading.
They suggest CPU work is worth tackling first. Never add them to callback time.

A separate pass gave 50.8 FPS on GL, 33.6 on compact GPU and 46.6 on the trial. The compact GPU run
in the table took 31 s to settle versus 17–20 s for the others. Scheduling and machine load
varied. At flight end all six had complete coverage in the nearest 2 km and zero tile/layer
failures, but two still had 23 layers in flight. Avoid ranking the two stock GPU content
policies from these serial runs. The [earlier laptop measurements](../../examples/world-explorer/test/performance/README.md#webgl-and-webgpu)
also found WebGPU cost more main-thread time. The within-page test below is stronger evidence
for *which work* to remove.

### One change at a time on WebGPU

The [trial](../../examples/world-explorer/test/performance/run-graphics-review.mjs) enables the client's existing
[focused shadow schedule](../../packages/client/src/three/shadow-focus.ts) on WebGPU and skips
off-camera groups only when no sun map needs drawing. This preserves off-camera casters on
refresh frames. It leaves the ordinary WebGPU draw path in place. The independent switch
`gpuOptimizations=0` bypasses the scene optimizer and its bundle/instance work. Other driver
adapters, including shared instancing and resource release, remain active.

With a clear sky and optimizer off, the same page alternated all three policies three times
each. Each window ran for 2.4 s after 450 ms to settle. Values are means per window.

| Policy | Work in the three windows (ms) | Median | Mean draws, approximately |
| --- | --- | ---: | ---: |
| Redraw every frame, ordinary traversal | 15.34, 15.13, 14.65 | 15.13 | 631 |
| Reuse coarse sun map | 11.35, 10.24, 9.48 | 10.24 | 506 |
| Reuse map and skip off-camera groups | 9.54, 9.21, 9.04 | 9.21 | 506 |

That is **39% less callback work** with both changes. A separate pass gave 16.06 → 11.70 →
10.13 ms. The first and last policies differed at 21 of 1,296,000 pixels in the repeat, by
at most one channel step (23 pixels in the earlier pass). This checks a stationary camera only.
A fine map at ≤0.3 m/texel still updates every frame. The day hold tops out at 250 ms, with
early refresh on focus drift, sun turn, rebase, resize or explicit invalidation. Expect much
less benefit on foot. Check moving cars, rotating planes, dawn, newly published casters and
camera cuts before shipping. Check that a map *actually refreshes* on each backend.

Short Chrome CPU profiles taken separately from timing help explain the result. In the compact
WebGPU still, 42% of sampled frame stacks passed through
[`WebGpuSceneOptimizer.prepare`](../../packages/client/src/three/webgpu-scene-optimizer.ts),
including world matrices and object visits. With that optimizer off, shadow rendering appeared
in about 30% of frame stacks, falling to about 3% with the trial. A clear WebGL frame spent
about half its samples under `renderObjects`. These are inclusive stack shares from 3.6 s
samples and their costs overlap. The optimizer waits for eight stable camera frames to cache the
view, but still does substantial preparation during motion.

## Phones and memory

The [existing WebKit measurements](../../docs-src/guide/webkit-memory.md) are the best evidence
here about **real phones**. They record a roughly 1,536 MB page limit on one iPhone 14 Pro Max,
1,225–1,250 MB during arrival, a 200–400 MB residual after travel, and a termination on boarding
an aircraft in Noida. These are device-specific observations. A 128 MiB terrain budget leaves
out much of the process. Shrinking tile count globally already cost a walker the buildings and
roads underfoot in that investigation.

I tested the real Earth host on **desktop Chrome** with touch enabled, 844 × 390 CSS pixels,
DPR 3, forced low-memory mode and Auto capped at Minimum. At the Seattle storefront the actual
drawing buffer was 844 × 390. These are attached, de-duplicated buffer estimates in MiB after
arrival. GPU means potential geometry storage, including the arrays already released on the CPU.
Textures are separate. Do not add these counters to terrain bytes, heap or process footprint.

| Experiment | CPU | Potential GPU | Textures | Draws | M triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standard constrained view | 80.52 | 86.00 | 13.43 | 436 | 1.384 |
| Keep all upload arrays | 86.21 | 86.21 | 13.43 | 437 | 1.384 |
| Omit tunnel fittings | 75.95 | 81.43 | 13.43 | 429 | 1.319 |
| Omit fittings and shrink interior radius | **68.94** | **74.42** | 13.43 | **401** | **1.293** |
| Omit fittings and disable interiors | 65.36 | 70.84 | 11.43 | 361 | 1.252 |

- **Keep the close street.** The [interior streamer](../../packages/worldgen/src/client/interior-streamer.ts)
  defaults to 65/90 m load/unload and 12 rooms. The trial used 25/40 m and four rooms,
  leaving the byte limit alone. Paired with omitted [tunnel fittings](../../packages/terrain/src/tunnels.ts),
  it reduced attached CPU buffers 14% and draws 8%. A repeat went from 81.61 to 69.31 MiB
  and 436 to 402 draws. In the first pair, 212 CSS pixels differed by more than eight channel
  steps, versus 426 across two normal arrivals. Removing interiors altogether changed 104,353
  and erased the shop sign and entrance. The controls obscure part of the view. Test other
  angles, interiors, garages, entry and exit before relying on this single view.
- **Turn omissions into scheduling.** The test never entered a tunnel. It kept lining and
  collision. The original scene held about 4.5 MiB of fittings and 1.4 MiB of glow geometry
  in CPU arrays. Publish decoration separately, preload on approach using speed and route,
  pin the occupied space and visible portals, and retire with hysteresis. Keep door/frontage
  geometry visible independently of distant furnishings. Prioritize freeing whole allocations
  over adding many small buffers.
- **Preserve upload release where recoverable.** The baseline had freed 5.48 MiB of marked
  WebGL attributes. Keep positions, collision, re-cuttable surfaces and a tested context-restore
  path. Releasing arrays requires rebuilding layers after loss. There was still an estimated
  8 MiB shadow target at Minimum with shadows parked.
- **Resolve the concurrency contract.** [EarthViewOptions](../../packages/earth/src/client/earth-view.ts)
  describes a 4 tile / 6 layer bound. [`earthPerformanceTier`](../../packages/earth/src/client/performance.ts)
  floors Auto at 12/24, and `earthTerrainCacheBudget` applies 4/6 as another *floor*.
  The live low-memory Auto budget read **12/24** even at Minimum. Configured slots can exceed
  the number of tasks actually running at once. Forcing 4/6 gave 18.1 and 31.5 MiB peak pending
  vs 20.4–25.0 for normal arrivals. Sampled arrival JS heap peaked at 721–744 MiB vs 657–705.
  These noisy results do not establish a saving. Compare caps with a byte limit on queued,
  decoding and ready-to-publish tiles on-device. Prioritize the tile underfoot and the next
  tile on the route.
- **Unify host policy.** Touch devices reporting under 8 GiB or no memory figure normally
  select the constrained Earth profile. It limits Auto to Medium, scales worker caches, disables
  default prefetch and paces WebGL admission at 12% of frame time (2–6 ms). An arrival with the usual
  constrained ceiling was still at Low and already showed 135 MiB against the 128 MiB target. The memory
  guard can lower scene detail, but runs out of levels at Minimum. [Explorer](../../examples/world-explorer/src/main.ts)
  inherits the smaller cache, narrower periphery and night-only light preparation. It calls the
  regular admission governor, omits Earth’s upload-release default and does not pass the same
  ceiling into shadow reservation. A WebGPU reservation can therefore be High (estimated
  128 MiB) where constrained Earth would reserve Medium (32 MiB). Resolve the profile once
  before renderer creation and apply it in both hosts, preserving explicit overrides.

Even on the desktop, the end of the GL flight showed 277 MiB of displayed terrain but 730 MiB
resident, including 452 MiB hidden. The WebGPU trial reached 781 MiB resident. Reusing shadows
saved work without demonstrating a memory win. Extend the current resource counters to record
peak **simultaneous** bytes by owner and phase, including queued transfers, worker archives,
decoded caches, warm tiles, render targets, MSAA, probes and retired resources awaiting release.
Track counts and size classes of buffers alongside bytes. Correlate these with OS process
footprint and context loss, including after an idle period back at the same camera.

## Making Molen more recognizable

**Fix lighting before tuning palettes.** In the clear view, GL has readable roads, a blue
lake, warm roofs and cooler tree masses. The foreground lake is very dark, even for the regional
navy. GPU keeps almost exactly the same sky but turns the water brown, loses the golf course
and puts bright roofs against nearly black ground. The effect persists with the optimizer off.

| Clear view, same camera | WebGL | WebGPU compact | WebGPU, reversed sky rows |
| --- | ---: | ---: | ---: |
| Horizon mean sRGB | 152, 171, 184 | 152, 171, 185 | 152, 171, 185 |
| Water mean sRGB | 21, 35, 46 | 58, 52, 36 | 28, 32, 35 |
| Town mean HSL lightness | 34.1% | 22.3% | 23.5% |
| Town pixels below 8% lightness | 0.1% | 19.0% | 12.0% |

Regions in the 1440 × 900 PNG (x, y, width, height) were horizon (460, 360, 320, 18),
water (45, 805, 200, 65), town (630, 570, 400, 150). These are screen diagnostics. The
guide's dark-shape rule also depends on connected area and scale. Both horizons are around
66% lightness, below its 88% limit. Water hue goes from about 206° to 44° against the guide's
185–215° for a lake. Preserve the local deep-water exception when judging brightness.

The last column reverses the rows of the shared [sky radiance texture](../../packages/client/src/three/sky-reflections.ts)
and reruns the [WebGPU environment filter](../../packages/client/src/three/webgpu-sky-reflections.ts)
in the same page. Changing only that input removes the brown but leaves grey water and deep
shadows. Do **not** ship the flip. Trace the direction convention through the panorama,
prefilter and Three's PMREM node, which negates Y in this revision. Render a labelled six-axis
environment on up/down normals and roughness steps, with direct light off, on both backends.
Test diffuse and specular separately, then reintroduce the sun, shadows and atmosphere.
GL has [height-aware aerial perspective](../../packages/earth/src/client/atmosphere.ts) while
GPU uses the linear fog path. As a control, calling `setHaze(undefined)` in the clear GL view
dropped town lightness from 34.1% to 30.0% and the water from 13.0% to 7.3%. The water stayed
blue. Haze accounts for some of the tonal difference, but leaves the hue problem unexplained.
Check the two paths in scene-linear space as well as after tone mapping.

### Where to spend visual detail

- **Aerial views.** The near canopy and roof clusters end abruptly at smooth far ground.
  Transfer mean crown color, canopy coverage and roof/street proportions into existing coarse
  landcover as the individual silhouettes disappear. Use broad crown groups and a few roof
  ridges at intermediate range. Preserve shore outlines, warm sun, cool shade and isolated
  high-chroma signs or vehicles. Compare thumbnail, city block and moving views for speckle,
  pops and changes in value. Avoid adding a second full terrain layer for the transition.
- **Clouds.** The [WebGL v2 volume](../../packages/client/src/weather/cloud-volume.ts) and
  [WebGPU v1 volume](../../packages/client/src/three/webgpu-clouds.ts) already render volumetric
  clouds. The typical sky obscured the peninsula on both, with visible bands on GL and a shelf
  cut on GPU. In a GL control, `?weather=fair` exposed the whole peninsula at 60 FPS settled
  (3.29 ms callback mean), though distant cloud edges still broke into strips. Try it for
  composed orbit previews. Preserve regional weather for pilots and explicit weather choices.
  Share the v2 density and lighting reference first. Then try a half-width, half-height
  WebGPU compute pass with depth-aware reconstruction and a short history, invalidated on
  disocclusion, rebase, cut or weather change. Two RGBA16F history surfaces alone
  cost about 4.9 MiB at this size. Retain the existing cheaper path on phones. Reject trails
  at roof edges or a flatter cloud silhouette.
- **Street and vehicle.** At Minimum the shop reads through lettering, steps and glass, yet
  the facade looks flat. Spend a few vertex colors on recesses, sill undersides and contact at
  the base. Keep the silhouettes and warm/cool split as resolution drops. Both APIs already have
  a filtered sky and a [local vehicle probe](../../packages/client/src/three/reflection-probe.ts)
  from Balanced, amortized over frames. Check clear coat, metal and glass under the corrected
  environment. Trial a compute prefilter or prioritize the most changed cube face on WebGPU
  before adding another pass across the city. Keep sky-only reflections on constrained views.
  [Explorer's AO switch](../../examples/world-explorer/src/backend-options.ts) documents a warm-up interaction that loses
  facade textures. Resolve that regression before considering wider use.

## Architecture and decision gates

1. **At tile publication**, keep a versioned list of static opaque draws, bounds, material
   identity, LOD thresholds, resource owners and pass membership. Reuse the existing render
   groups and stale flags. Separate animated, transparent, fading and mutable objects. Mark
   changes at publish, upload, visibility changes, eviction and disposal. Keep a conservative
   walk for unknown host mutations. Count list hits, invalidations by cause, visits, upload
   bytes, the longest individual admission job and queue age per layer.
2. **At frame start**, select groups for camera, each shadow light and any probe separately.
   Test bounds in the current floating origin. Keep the [WebGL draw lists](../../packages/client/src/three/group-draw-lists.ts)
   and their near, motion, age and fresh-upload exceptions. A GL control with lists on/off
   measured 3.22/3.60 ms settled for the same 509 draws, 8.13/8.30 ms in flight and 51.4/53.5
   FPS. The small flight difference is inconclusive. Share the invalidation rules and shadow
   clock with WebGPU. Never use camera visibility alone for a light pass.
3. **At submission**, let WebGPU skip bundle bookkeeping while moving. Record only groups
   that repay their construction and keep view, sky and time in live uniforms. Invalidate on
   pipeline, target, material, instance-buffer or LOD change. Guard Three internals with
   revision-specific tests and a fallback. Only then benchmark compute culling of large scatter
   batches with GPU-resident counts. Avoid GPU readback for the next frame's visibility.
4. **In Auto**, separate the slow memory/geometry decision from fast resolution and effect
   changes. When CPU-bound, reduce scene visits and stagger costly publications. When GPU-bound,
   cut cloud resolution, probe cadence or pixel count. Under memory pressure, evict unneeded
   detail and slow new allocations before touching coverage. Keep an explicit backend override.
   Avoid probing by loading two copies of the world on a phone.

Proposed acceptance tests, beyond this evaluation

- Repeat in alternating order at least five times on the desktop, integrated graphics and a
  second browser. Include a stationary view, jet arc, ground turn, downtown at dusk, vehicle
  and a full lap back to the start. Report p50/p95/p99 intervals, callback work, GPU timings,
  arrival time, coverage, peak and post-return bytes. Check shadow-refresh and held frames
  separately. A single sampled draw count can pick either.
- Before preferring WebGPU for any device class, require matched content and picture checks,
  p95 work within 10% of GL, no worse long-frame rate, near coverage or memory peak, and a
  reproducible performance or visual advantage. Check default browser eligibility without
  overrides and exercise device loss. Keep a higher-quality optional path if only that wins.
- On real constrained iOS WebKit and Android hardware, exercise cold arrival, a 20-minute
  Seattle trip, Noida boarding, tunnel entry, night, repeated jumps and background/restore.
  Target 30 FPS sustained, unchanged time to nearby complete coverage and at least 10% lower
  peak process footprint in dense scenes. Require zero terminations, no missing ground,
  intact shop fronts and no growing residual on successive returns. These are proposed
  criteria for future device runs.

## Reproduction

Use current built libraries and staged packs (`pnpm dev:content` from the repository root
when staging is needed), installed Chrome, and a stable workspace. From `examples/world-explorer`

```sh
node test/performance/run-graphics-review.mjs gl gpu raw full walked
node test/performance/run-graphics-review.mjs gpu --sunny --alternate
node test/performance/run-graphics-review.mjs gl gpu --sunny --sky
node test/performance/run-graphics-review.mjs street keep phone
node test/performance/run-graphics-review.mjs street --census
```

The current commands above exercise production scheduling, daylight and nearby detail.
The old omission and flipped-sky cases below the baseline tables were diagnostic experiments.
The runner stores JSON and PNG locally in `.artifacts/graphics-review/<time>/`. It pins the
pack index per invocation. Keep the referenced pack files available. Test-server substitutions
target this build and assert their anchors. Recheck them after a build layout change. The
[scoreboard](../../examples/world-explorer/test/performance/README.md) remains the normal regression suite.

- Checkout base `e8e6fe6c99`, Three 0.184.0, Vite dev server, headless Chrome 158.0.8127.108,
  Windows, AMD Radeon AI PRO R9700 driver 32.0.32029.2010. The runner requests ANGLE D3D11,
  enables experimental WebGPU and ignores the browser blocklist. It checks actual backend
  and software fallback in Explorer. Pack index SHA-256 for the recorded comparison was
  `7171d7eae747a573c77e65a622976a9444c5bd21697089edebf09d9b19215385`.
- Explorer starts at 47.6, −122.22, yaw −π/2, dive 0.12, 2026-09-15 19:00 UTC. Wait for
  five idle polls 450 ms apart including layers, morphs and landmarks. Start the flight clock
  after the still. The street case uses Earth at 47.6092, −122.3372 in walk mode, five idle
  polls 500 ms apart plus 5.2 s. Pilot CPU profiles, object breakdowns and heap samples were
  separate diagnostics. The runner captures the case comparisons without a profiler attached.
