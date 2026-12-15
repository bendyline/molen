# Earth streaming, LOD transitions and ground cover

> **History.** A dated journal of the December 2026 Earth graphics work, moved here from
> `examples/world-explorer`. It records measurements and reasoning at the time and is not
> kept up to date. For the current state see
> [World Explorer graphics](../../examples/world-explorer/GRAPHICS.md).

Follow-up to the [graphics roadmap](4-p3-p6.md). The control is
`6aac668a3e`. Earth and World Explorer still default to WebGL. The tests keep the
view distance, surface resolution and number of grass plants fixed.

## What changed

- [Terrain streaming](../../packages/terrain/src/pyramid-stream.ts) gives the
  explicit route first choice of a shared pool of predicted tiles. Low-memory
  views get 4 to 16 slots, with 16 at the usual 128 MiB profile. The layer
  queue starts fewer builds as pending and reserved uploads approach 4 MiB
  or a sixteenth of the memory budget, whichever is smaller. One job per
  lane can still make progress. Work already running can exceed the threshold.
- With both reservation and prediction limits, stale tiles and hidden forecasts
  yield the last quarter of the **resident** budget. Linear predictions go
  before route targets. The tier can set a higher resident allowance than
  the profile's nominal memory budget. At tier 1 that is 144 MiB, so forecasts
  start giving up space around 108 MiB. The view and active replacements
  can still use the full allowance. Neither value limits total process memory.
- [Layer transitions](../../packages/terrain/src/stream-fades.ts) still try a
  whole pass first. If it can't fade together, each layer's highest changing
  ancestor and its descendants stay together, including skipped levels. An
  unrelated unprepared shader no longer forces the entire pass to switch.
  Incompatible meshes, reversals and changes above either cap can still cut.
  The [Earth budget](../../packages/earth/src/client/performance.ts) lets a parent
  and its four children exchange three layers while a two-tile handoff finishes.
  That takes up to 18 layers across seven distinct tiles for 180 ms. Other
  profiles keep the 48-layer, 340 ms budget. Frozen Explorer captures skip fades.
- The [ground shader](../../packages/terrain/src/ground-material.ts) samples
  a shared [blade pattern](../../packages/terrain/src/ground-blades.ts) at two
  orientations and scales. Shaded roots, pale tips and darker olive patches
  connect the plants. The pattern follows world coordinates, recedes with pixel
  footprint and distance, and sits beneath snow. Dry meadows keep their color.
  Coverage travels in two unused components of the existing crop attribute on
  non-crop polygons. Boundary vertices use the same two-class weights so they
  still weld. Cost is one 64 KiB R8 image, about 85 KiB with GPU mipmaps, with
  no new per-tile texture or vertex channel.
- [Grass blades](../../packages/worldgen/src/client/turf-geometry.ts) spread
  farther from the center within the existing bounds. Earth staggers the two
  shape changes by about 14% using the tuft's existing yaw. The mean area
  of each LOD is preserved. No new random state, placements or instance fields.

## Controlled visual checks

Hardware Chrome 158, AMD Radeon AI PRO R9700, 960 × 540. The synthetic patch
isolates each change with the production material and tuft geometry. The brush
meshes are simple stand-ins. Count a pixel when its summed absolute RGB difference
exceeds 24. Compare each meadow with **its own** plants-hidden frame to separate
blade coverage from changes to the soil.

| Measure | WebGL before → after | WebGPU before → after |
| --- | ---: | ---: |
| Pixels affected by 940 tufts | 38,085 → 60,357 | 38,275 → 60,533 |
| Draws | 3 → 3 | 4 → 4 |
| Triangles | 159,648 → 159,648 | 159,649 → 159,649 |
| Largest of four LOD steps, pixels | 100,578 → 25,186 | 100,591 → 25,169 |
| Meadow GPU ms | 0.167 → 0.255 | 0.164 → 0.252 |
| Scrub GPU ms | 0.143 → 0.215 | 0.139 → 0.146 |
| Paving GPU ms | 0.182 → 0.122 | 0.121 → 0.182 |

The LOD fixture exchanges houses and trees in four children and one parent.
The cameras, starting and ending frames match exactly. The old six-layer
limit caused an immediate cut. The new path changes about one quarter of those
pixels per step. The test freezes the fade at quarter intervals to isolate
it from camera motion. Paving and the 4,096 m origin wrap were pixel-identical
within their respective checks. All scenes reached 60 FPS. Medians use 30
completed timer queries per scene. The unchanged paving image illustrates
the variability of sub-millisecond GPU readings. After the final fade-limit
change, all 22 PNGs matched the previous run byte for byte. Meadow GPU
time repeated at 0.255 ms on WebGL and 0.175 ms on WebGPU.

## Flights

The 18-second Bellevue circuit starts at 900 m, travels at 250 m/s and
uses a 1440 × 900 viewport. Both builds used the same frozen pack index
(`8c40271c`) and a fresh browser per backend. Tier 3 WebGPU uses compact
draws. Low is tier 1 with the low-memory profile on the same desktop.
The test does not establish a physical phone's FPS or WebKit memory limit.

Peak and p95 are computed over **resident terrain plus queued and reserved
bytes on each frame**. This includes hidden terrain, can count overlapping
buffers, and excludes browser, driver and other application memory. Cuts
count layer changes outside a fade, including offscreen changes. Ready
is the share of sampled tiles within 3 km with complete detail, sampled
roughly every 200 ms. Coarse fallback still counts as incomplete.

| Profile | FPS | Peak MiB | p95 MiB | Queue peak MiB | Unfaded layers | Largest cut | Ready % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Low WebGL | 58.2 → 59.2 | 118.8 → 111.4 | 113.4 → 101.3 | 7.3 → 6.9 | 48 → 0 | 15 → 0 | 98.59 → 98.79 |
| Low WebGPU | 58.8 → 59.1 | 109.3 → 108.9 | 100.7 → 101.0 | 8.0 → 6.9 | 46 → 1 | 15 → 1 | 98.60 → 98.08 |
| Tier 3 WebGL | 51.2 → 51.1 | 697.5 → 702.0 | 674.0 → 678.9 | 41.6 → 38.1 | 91 → 31 | 15 → 5 | 99.42 → 99.31 |
| Tier 3 WebGPU | 39.9 → 41.0 | 704.9 → 694.4 | 684.3 → 692.9 | 48.4 → 46.4 | 75 → 24 | 15 → 5 | 98.94 → 98.84 |

No sampled tile was bare or missing in these flights. At the final low-memory
settings, WebGL faded 116 of 116 changes and WebGPU faded 123 of 124. WebGPU
still cut one land-cover change. The biggest impact was fewer switches. WebGL
p95 memory pressure dropped 10.7%, while WebGPU was essentially flat. Less
cache space can mean more work on return. The stream's count of tiles loaded
again soon after eviction rose from 37 to 45 on WebGL and went from 36 to
35 on WebGPU. Nearby WebGPU detail readiness fell by 0.52 percentage points.
These are single matched runs with variable tile arrival timing.

Two timing checks informed the final limits.

1. Six shared tile slots allowed a three-layer family, but two still-fading
   tiles sometimes occupied the remaining space. A WebGPU flight showed all
   fifteen new changes cut together. The regression test replays this
   overlap with the seventh slot. In two six-slot flights the WebGL peak
   went from 124.5 to 108.0 MiB and from 118.8 to 107.7 MiB. WebGPU went
   from 132.0 to 110.6 MiB and from 109.3 to 109.8 MiB. Small variations
   in arrival order matter, particularly when the old cache was already small.
2. The first tier 3 run overlapped a busy build and repository checks.
   WebGL fell from 50.7 to 48.4 FPS and WebGPU from 40.7 to 33.3 FPS.
   The table uses the reversed-order repeat after the build. The sustained
   benefit is fewer abrupt switches. There is no clear desktop memory or
   frame rate win. WebGL remains faster in this scene.

## Seattle street arrival

The separate tier 0 check uses the public Earth View at 844 × 390 CSS pixels,
3× device scale, touch enabled. Both APIs kept the storefront sign and
stair risers visible. Geometry finished at about 1.34 million triangles.
The resource census walks the scene twice a second, so it runs separately
from the timed flights.

| Backend | Peak terrain + queue MiB | Queue high-water MiB | Peak JS heap MiB | Settled CPU buffers MiB |
| --- | ---: | ---: | ---: | ---: |
| WebGL | 89.1 → 90.2 | 21.0 → 21.1 | 676 → 657 | 70.7 → 70.7 |
| WebGPU | 100.7 → 95.9 | 13.2 → 11.0 | 751 → 770 | 84.0 → 83.1 |

The queue high-water counter catches spikes between samples. On WebGL,
geometry uploads account for 20.7 MiB at that peak. The start throttle
does little for work already admitted. The next useful experiment is
to split large geometry submissions and measure them on device. Chrome's
heap readings vary with collection timing and exclude other processes.
These runs show no consistent reduction in the whole page's memory use.

## Reproducing the checks

Build the library packages and stage the World Explorer content packs first.
Run from `examples/world-explorer` with hardware Chrome installed.

```sh
node test/performance/run-graphics-review.mjs phone phoneGpu gl gpu --stream
node test/performance/run-ground-study.mjs --timing
node test/performance/run-graphics-review.mjs street streetGpu --census
```

Compare runs with matched cameras and pack hashes. Reverse build order on
the repeat. The ground study asserts the current behavior, including a
spread-out handoff and an exact wrap. For the old-build reference, use the
same fixture with the old material, geometry, stream and six-layer limit
and record its single cut. PNGs and raw JSON stay under local `.artifacts`.
