# Earth graphics follow-through · P3–P6

14 December 2026. This continues the [engine review](GRAPHICS-REVIEW.md),
[first implementation](GRAPHICS-IMPLEMENTATION.md) and [P2 review](GRAPHICS-P2.md).
WebGL remains the default for Earth and World Explorer. The generic renderer's explicit
`auto` option still prefers WebGPU. No resolution, geometry range or device ceiling
was lowered to get these results. The [streaming and ground cover follow-up](GRAPHICS-STREAMING.md)
updates the low-memory fade limits and measures the new vegetation treatment.

## What changed

### P3 · Land and level changes

- The [land-cover painter](../../packages/terrain/src/landcover-raster.ts) samples a
  buffered margin. Near a natural boundary it mixes neighbouring colours in linear
  light, with broad and fine variation anchored to world metres. The target width is
  about 16 m on each side, capped at four texels. It keeps roads, fields, water and
  holes crisp. The worker bakes this into the existing texture. Tiles without source
  data beyond their edge can still show seams. Near terrain keeps its finer procedural
  detail. Moving the WebGPU green variation outside divergent shader control flow also
  fixed a separate rendering defect.
- [WebGPU material masks](../../packages/client/src/three/webgpu-driver.ts) now use
  the current draw's fade, even when materials share a compiled program. The outgoing
  and incoming levels draw complementary pixels. The terrain stream budgets 48 layers
  for 340 ms, or six for 180 ms on low memory. The group changes at once when the budget
  is full or preparation is incomplete. Transparent and custom fragment materials
  can still cut. A frozen Explorer capture disables terrain fades.
- Vegetation cells spread their switch distances by up to 6% using the unrebased
  position. This reduces simultaneous changes while keeping a single geometry per
  batch. Individual tree batches still switch discretely.

### P4 · Lighting and reflections

- The [lamp field](../../packages/client/src/three/lamp-field.ts) uses the same grid,
  attenuation, cones and normals for diffuse light and a bounded highlight. Roughness
  attenuates the highlight. Wet roads, water, painted metal and glass pick up the
  direction and colour of nearby lamps. The levels allow 0, 0, 2, 3, 4 or 6 slots
  per cell and per beam list. Low memory caps this at one. No per-lamp shadow passes
  were added. Walls can still leak light.
- A warm sunward ground reflection in the existing environment map helps curved surfaces
  read against the cool sky. When driving, a nearby aircraft with its own materials can
  share the vehicle's local capture within 18 m. Both stay out of the capture. Sharing
  costs no extra cube faces, but the second reflection has approximate parallax.
  Low-memory views skip sharing.

### P5 · Submission and storage

- [Static vegetation](../../packages/worldgen/src/client/instanced-lod.ts) can skip
  redundant transform walks. Hidden fine cells catch up on reveal, forced walks and
  origin changes. Unknown or mutable layouts retain the ordinary traversal.
- Raster grid positions keep float precision. Normals use four signed normalized bytes
  and UVs two normalized 16-bit values. This reduces **grid vertex data from 32 to
  20 bytes** before indices. Other geometry, textures and caches still dominate a view.
- [Static visibility](../../packages/client/src/three/static-visibility.ts) is an
  opt-in WebGPU API for large immutable stands. Two compute dispatches reset the
  count and compact visible transforms for an indirect draw. The renderer never reads
  the count back. Unsupported inputs return `undefined` for normal instancing.
  It costs about 80 extra GPU bytes per instance plus CPU arrays and needs a separate
  list for each camera. Earth keeps ordinary batches for its shadows, probes and
  changing LODs. The synthetic result below does not justify enabling it globally.

### P6 · Water and clouds

- [Wakes](../../packages/terrain/src/water-wakes.ts) from nearby boats and swimmers
  bend water normals across tile edges. A 64 m, 128² damped height field advances at
  24 Hz on the CPU and uploads RG8 slopes while active. Its two time slices and pixel
  buffer use 160 KiB of CPU arrays plus 32 KiB of GPU texture. The solver recentres
  on half-metre steps, clears on teleports and goes idle after disturbances decay.
  It leaves physical water height unchanged. Only views mounted at level 3 or above
  without low-memory mode allocate it.
- Both cloud shaders retain the depth-tested shapes. They add skylight in shaded
  shoulders, cool the bases and narrow the jitter on nearby high-step rays. Higher
  quality rays can reuse light depth between similar deep samples. Empty space
  invalidates the cached value. There is no new full-screen history or volume texture.
  Some speckle remains on distant silhouettes.

## Measurements

Matched builds on Windows with Chrome 158.0.8127.108, hardware AMD Radeon AI PRO R9700
and a 1440 × 900 viewport. The control used the original sources at `2d3cf6e2c3` built
separately, served through Vite aliases. Both sides used the same pack index
(`abc73d7cdded` prefix), URL parameters, building detail and flight path. Each case
settles in Bellevue at 900 m, measures six seconds stationary, then circles for
18 seconds at 250 m/s. The tier 3 WebGPU case uses the same compact scenery as WebGL. The phone cases
use tier 1 and the low-memory flag on this desktop.

The first pair ran the control first, overlapped other checks and preceded the
final cloud colour adjustment. The repeat ran the new build first, then the
control with reversed backend order. Each arrow reads control → new. Streaming,
system load and presentation cadence affect the results. Two pairs cannot establish
a general performance gain.

| Moving camera | First FPS | Repeat FPS | Repeat mean CPU ms | Repeat p95 CPU ms | Repeat median GPU ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| WebGL | 51.13 → 50.71 | 52.93 → 53.99 | 7.68 → 7.50 | 16.00 → 14.60 | 3.69 → 3.16 |
| WebGPU | 40.02 → 41.71 | 43.58 → 45.36 | 14.16 → 12.62 | 27.60 → 25.10 | 1.89 → 1.94 |
| Low memory WebGL | 58.11 → 58.50 | 59.05 → 58.61 | 3.56 → 3.55 | 7.00 → 7.10 | 1.37 → 2.41 |
| Low memory WebGPU | 58.61 → 58.61 | 58.83 → 58.44 | 4.74 → 4.45 | 9.00 → 7.90 | 0.63 → 0.65 |

CPU work measures the host's animation callbacks. The GPU timer samples draw work.
They overlap. Neither includes all the time between presented frames. At tier 3
the repeats held 60 FPS stationary. In flight WebGPU gained about 4% in each pair
while its GPU timer crept up slightly. The main improvement was lower host work.
WebGL moved in opposite directions in the two pairs and still leads overall.
The repeat averaged 283 → 284 draws on WebGL and 279 → 280 on WebGPU. The WebGPU
p95 frame interval remained 50 ms, so long frames still matter.

| Repeat memory in MiB | Stationary displayed | CPU buffers | Potential GPU buffers | Peak detail pressure |
| --- | ---: | ---: | ---: | ---: |
| WebGL | 310.12 → 309.04 | 285.59 → 284.28 | 285.58 → 284.27 | 359.60 → 362.85 |
| WebGPU | 334.50 → 331.66 | 301.27 → 298.21 | 301.26 → 298.20 | 375.43 → 371.08 |
| Low memory WebGL | 50.54 → 49.15 | 41.89 → 40.48 | 44.00 → 42.58 | 63.28 → 70.12 |
| Low memory WebGPU | 55.93 → 53.18 | 48.19 → 45.57 | 48.19 → 45.57 | 64.72 → 65.63 |

The buffer columns are stationary snapshots. Potential GPU bytes are estimates from
geometry, not driver readings. WebGL can drop some CPU copies after upload. The
[pressure counter](../../packages/earth/src/client/resource-report.ts) adds displayed,
pending and reserved bytes and tracks the high-water mark through the flight. These
can overlap. Do not sum the columns. In the first pair the low-memory displayed
snapshots moved from 49.99 to 48.42 MiB on WebGL and 54.26 to 53.27 MiB on WebGPU.
Low-memory WebGL peak detail pressure rose by 6.84 MiB in the repeat. The queue
reported a larger burst of pending work (7.38 → 14.97 MiB, all geometry uploads at
the new peak). The peaks can occur on different frames. Peak displayed terrain fell
from 57.98 to 56.02 MiB and peak resident terrain from 138.75 to 133.52 MiB.
Low-memory WebGPU peak resident terrain fell from 136.52 to 123.87 MiB. Neither
profile exceeded its 144 MiB terrain budget at the end. These readings do not
establish lower peak process memory.

The low-memory WebGL GPU median rose in the first two runs, including 1.11 → 2.26 ms in
the first. In the repeat its 25th and 75th percentiles moved by less than 0.1 ms
each (0.57 → 0.64 and 3.04 → 3.13). The distribution is broad. Treat this as
a cost to investigate before changing mobile quality, even though FPS held up.

A third WebGL pair, control first, checked the upload spike. The spike did not
repeat. FPS moved from 58.72 to 58.33 and median GPU time from 1.55 to 1.05 ms.
All three pairs reduced the peak displayed terrain. Resident terrain, queued work
and overall pressure varied with streaming. Each column has its own peak.

| Low-memory WebGL, MiB | Displayed | Resident | In flight | Detail pressure |
| --- | ---: | ---: | ---: | ---: |
| First | 57.98 → 56.24 | 120.66 → 114.97 | 7.18 → 9.20 | 61.21 → 61.24 |
| Second | 57.98 → 56.02 | 138.75 → 133.52 | 7.38 → 14.97 | 63.28 → 70.12 |
| Third | 57.98 → 56.24 | 133.06 → 136.79 | 8.39 → 7.76 | 63.06 → 61.48 |

### Visual and compute controls

[Material scenes](test/performance/graphics-scenes.mjs) at 1080 × 600 use production
materials. These controlled toggles isolate individual changes. The full Explorer
captures also include loading and view-dependent detail.

- The canal keeps all four lamps fixed. Switching on glints increased mean red in the
  warm reflection by 46.71 / 46.80 and blue in the cool one by 28.65 / 28.72
  (WebGL / WebGPU, 8-bit channels). Checking both catches a WebGPU bug where the
  inner loop hid an outer index and the previous contribution could be overwritten.
- The foothills scene toggles the raster boundary treatment while keeping the same
  track and farm plot. The water test holds the lamp grid and water clock fixed and
  applies a moving source. Fair-weather flight captures use a frozen upward view and
  High clouds. Both backends held 60 FPS there. The colour shift is most visible
  under the nearer clouds. This stationary check does not measure temporal shimmer.
- Coincident blue and orange layers reached 25.01% and 75.02% incoming coverage
  on both APIs, with zero background pixels. This tests the masks and shared
  shader clock, not how often real streaming runs out of prepared levels.
- A single WebGPU batch of 65,536 cones compacted to 4,419 at the final camera
  without changing any screenshot pixels. Two runs measured 0.50 → 0.33 ms and
  0.35 → 0.33 ms per rendered frame including queue drain. Only the fixture reads
  the indirect count, after timing. The gain depends on how many instances are
  offscreen. This batch needs roughly 5 MiB of additional GPU storage.

## Reproduce

Build the libraries and stage the Explorer packs first. In `examples/world-explorer`
with installed hardware Chrome, run the following on both revisions. Use the same
review harness for the two revisions where the original lacks a camera preset.

```sh
node test/performance/run-graphics-review.mjs gl gpu
node test/performance/run-graphics-review.mjs phone phoneGpu
node test/performance/run-graphics-review.mjs gl gpu --clouds
```

On the new build, run `node test/performance/run-graphics-effects.mjs` to toggle
the six controlled scenes. The runners write PNGs and JSON to ignored
`.artifacts/graphics-review/` and `.artifacts/graphics-effects/` directories.
They check the active backend, render errors and failed loads. The effects runner
also requires hardware, tests both reflections, checks fade coverage and compares
the indirect image byte for byte.

Before raising a ceiling or changing the default backend, measure sustained movement
and process memory on real iOS and Android devices, integrated graphics and a second
browser. Include callbacks after backgrounding, low flight over a town, reversals
near an LOD threshold, a gloss-heavy wet street and a boat crossing a tile seam.

