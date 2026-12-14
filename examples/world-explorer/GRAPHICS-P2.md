# Light over Bellevue

14 December 2026 · Follow-up to [the evaluation](GRAPHICS-REVIEW.md) and [P0 and P1](GRAPHICS-IMPLEMENTATION.md)

**Keep WebGL as the default for Earth View and World Explorer.** The clearest P2 wins
are visual. Both backends now place the same clouds and reflect the same side of the street.
The flight results are encouraging, but the variance is large. Keep the new half-resolution
compute path in the benchmark. It tied or lost to full resolution in the isolated comparison.

## Looking at the scene

The [medium-fi guide](../../docs-src/guide/medium-fi.md) asks for a flat base under a
sculpted crown, atmospheric distance, a readable silhouette and restrained color. In the
Bellevue fair view you can still follow the peninsula past the golf course. The older WebGL
view broke the distant clouds into stacks of horizontal strips. The older WebGPU view
often replaced a cluster of crowns with a single bright shelf.

- **Cloud volume.** The [native WGSL march](../../packages/client/src/three/webgpu-cloud-volume.ts)
  shares the WebGL cell field, billow and detail textures, per-type parameters, wind, origin,
  light and quality settings. A curved base used to extend quadratically into empty space.
  That exaggerated the distance to the next cloud and could skip it entirely. Both shaders
  now bound the lift at the footprint edge, reserve samples for the far side of a shallow
  layer, and fade distant cumulus over several cells. A stronger trial of the sampling
  jitter broke up the steps but put conspicuous grain around the crowns. The shipped
  version uses a smaller spread. Some edge stipple remains at grazing angles.
- **Cloud sheets and shadows.** WebGPU now shades the same curved wind-aligned middle
  and high layers as WebGL. Rolling off the brightest light before blending brought the
  sheet comparison from 13.60 to 2.59 mean channel values. WebGPU keeps a bound 64²
  half-float copy of the cell field for static receivers. It uses the same signed distances
  and thresholds as the main layer, one mip coarser than WebGL.
- **Weather.** The Explorer's explicit fair preset and its fallback use 20% cover and
  720 m thickness, previously 25% and 450 m. The base still follows condensation height.
  The regional default, custom weather and flight simulation remain intact. Regional
  weather can still put the camera in a cloud. Use `?weather=fair` for a composed preview.
- **Reflections.** A horizon band and directional skylight under broken cloud give paint,
  glass and polished metal a readable highlight. A compensating shoulder keeps the
  cosine-weighted level fill stable. This approximation uses the existing panorama and
  filter. It does not render individual clouds into a second sky map.
- **Local reflections.** The [probe](../../packages/client/src/three/reflection-probe.ts)
  used Three's cube rotations with a positive 90° field of view. Three's cube camera uses
  **−90°**. The previous projection turned each face by 180°, reversed the colored wall
  panels and broke the horizon. The test reproduces that projection alone. During motion
  the probe now captures the faces across the direction of travel last so nearby facades
  are fresher at publication. A jump beyond 350 m restarts the cube. The cadence, texture
  size, one filter per complete cube and sky-only policy on constrained profiles remain.
  Keep the probe center farther from the road than its near plane. In the wide material
  row, a center 1 m high clipped the road at a 1.35 m near plane. Both projection
  controls use 1.6 m. A very wide, low vehicle can still show this limitation.
- **Ground and facades.** Distant ground reads measured canopy on woods and settled
  land. Where building footprints have dropped out, built-up evidence restores a share of
  roof color. Both reuse the existing raster. Explicit roads and footprints still draw
  on top. The [facade builder](../../packages/worldgen/src/kernel/facade.ts) uses existing
  trim vertices to shade the inner edge of a reveal, sill and moulding, and the foot of
  the base course. This is subtle in the Seattle storefront. The peninsula still has an
  abrupt transition from individual crowns to coarse cover where the data thins out.
  No extra terrain layer, invented buildings, screen-space AO or new post effect was added.

## Frame comparisons

One fixed 960 × 540 scene, synthetic sun, zero weather time, unchanged camera poses and
weather inputs on each renderer. The comparison reports the average absolute difference
per sRGB channel on a scale of 0–255. The last column counts pixels where the average of
the three absolute channel differences exceeds 20. Lower values mean closer agreement.
They cannot determine which picture looks better.

| View | Before | After | Pixels over 20 after |
| --- | ---: | ---: | ---: |
| Low from below | 30.34 | 1.82 | 1.82% |
| Medium from below | 34.53 | 0.97 | 0.78% |
| Medium near the base | 26.78 | 0.96 | 1.12% |
| High above | 84.97 | 1.69 | 1.66% |
| High inside | 116.94 | 0.68 | 0.54% |
| High middle and upper sheets | — | 2.59 | <0.01% |
| Material row with sky | 12.56 | 0.64 | 0.43% |

The simulated horizon and dark lower background isolate the sky. The materials row also
includes sky pixels. Check chrome separately. The test warms the local cube, captures
the previous projection and then the corrected one. Terracotta is on the left and blue on
the right. Both renderers applied the local map to three glossy materials, leaving the
matte reference alone. The final local frames differed by 0.64 on average. These
matched frames retain a second studio light and use a tinted clear coat on sample three.

A second control uses one daylight source and replaces that finish with a transparent
material at 55% opacity, without metal or clear coat. Switching from sky to local
reflections changed the red channel by more than three levels in 20,179 of 23,200 pixels
in the glass crop on WebGL and 17,813 on WebGPU. No pixels crossed that threshold in the
adjacent matte crop on either renderer. The local glass crops differed between backends
by 2.02 channel values on average.

In the sunny
world control the lake stayed blue, RGB (21, 35, 46) on WebGL and (33, 50, 63) on WebGPU.
WebGPU still applies fog before tone mapping and the world appears brighter.

## Bellevue flights

Chrome 158, Windows, AMD Radeon AI PRO R9700, Three 0.184.0, hardware ANGLE D3D11.
One 18 s flight per row and revision after six seconds stationary. Balanced, compact
content, 1440 × 900, 900 m altitude, 250 m/s. The baseline ran WebGL first. The final
pass reversed the order. All staged world runs used pack index SHA-256
`abc73d7cddedc036021af63f0d66a2d0d7554df09ae72e18b19431dce0f1ade5`.
These baselines were taken after P0 and P1. Use the regional rows for unchanged weather
inputs. Fair includes the preset change.

| Weather and backend | FPS before → after | Mean callback ms | p95 callback ms | Frames over 33.4 ms | GPU median ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Regional WebGL | 53.21 → 56.55 | 7.98 → 6.81 | 16.1 → 13.0 | 4.3% → 2.3% | 3.18 → 3.43 |
| Regional WebGPU | 41.34 → 48.26 | 15.43 → 13.15 | 30.8 → 23.9 | 15.8% → 8.2% | 1.87 → 1.88 |
| Fair WebGL | 52.10 → 56.21 | 8.32 → 7.26 | 16.5 → 13.9 | 4.5% → 2.2% | 2.53 → 3.94 |
| Fair WebGPU | 44.69 → 45.64 | 14.30 → 14.38 | 26.6 → 27.7 | 12.8% → 12.4% | 1.57 → 1.55 |

**The GPU cost of fair weather rose on WebGL.** More visible cloud and more accurate
marching can cost more even while the main thread completes a flight faster. WebGPU's
stationary fair callback also rose from 9.42 to 13.76 ms. Two intermediate fair runs
reached 53.32 and 53.10 FPS on WebGL, 41.45 and 40.56 on WebGPU. The intermediate regional
run reached 53.38 and 41.06. Scheduling, residency and machine load vary. Do not attribute
the final FPS difference to a single shader or treat it as sustained phone performance.

## Memory and the compute trial

On the desktop touch viewport at Seattle Minimum (844 × 390, DPR 3), attached geometry
was 70.57 MiB before the facade and raster changes and 70.69 MiB after. Texture estimates
were 13.4 MiB in both. The steps and sign checks passed. This street control already
included the first horizon adjustment. There is no demonstrated reduction in peak
phone memory.

The Bellevue table below separates attached CPU geometry before motion and at the end
of the flight from the peak queued and reserved bytes. All values are MiB. The queue
can reference attached arrays, so these columns cannot be added.

| Weather and backend | Stationary before → after | Flight end | Peak in flight |
| --- | ---: | ---: | ---: |
| Regional WebGL | 285.8 → 287.1 | 260.1 → 253.6 | 47.42 → 35.18 |
| Regional WebGPU | 302.8 → 302.9 | 336.4 → 349.5 | 53.85 → 47.42 |
| Fair WebGL | 287.3 → 287.2 | 325.7 → 272.9 | 42.33 → 40.84 |
| Fair WebGPU | 300.7 → 301.8 | 260.4 → 334.0 | 47.88 → 58.32 |

Fair WebGPU ended with 73.6 MiB more attached. The [resource report](../../packages/earth/src/client/resource-report.ts)
attributed 38.5 MiB of the increase to buildings and 31.3 MiB to terrain. Both samples
displayed 53 tiles with no fallback leaves. Shared arrays count toward the first group
that references them, including hidden detail. The separate resident terrain counter
fell from 785.0 to 777.2 MiB. These snapshots identify what was attached but cannot
distinguish a persistent regression from different timing of streaming and eviction.

A WebGPU shadow receiver now needs a 32 KiB texture in place of 16 KiB. It shares its
CPU source with a mip of the existing cell field. The two sheet layers can now share one
256² RGBA pattern instead of baking two separate 256² RGBA textures. Actual device memory
depends on which layers appear and what the driver retains.

The [isolated compute experiment](test/performance/cloud-compute.mjs) calls the production
WGSL ray function on a stationary 960 × 540 view. The reduced workload marches 480 × 270
rays, blends 35% previous color, rejects covered samples, and reconstructs at full size
across an analytic roof that moves 110 pixels. A fresh sequence starts with invalid history.
The comparison excludes a real scene depth prepass, moving-camera reprojection and post.
It uses a simplified display transform. Six alternating sets of 12 dispatch sequences were
timed to queue completion. Across three runs, median full and reduced costs in ms were
0.292/0.292, 0.250/0.250 and 0.258/0.329. The last two images differed by 0.59 channel
values on average, with 4,121 pixels over 20 and no differences on the opaque roof.
Two half-size RGBA16F surfaces alone need 4.94 MiB at 1440 × 900. With no repeatable
advantage even in this limited case, the viewer keeps full-resolution depth-tested
proxies. No phone allocates the experimental history.

## Reproduce

With built packages, staged packs and hardware Chrome, run from `examples/world-explorer`.
The style runner checks render errors, layer agreement, crown relief and the orientation
of local reflections. It uses the installed Three revision's private handles only in the
diagnostic controls. Outputs stay under `.artifacts/graphics-review/<UTC time>/`.

```sh
node test/performance/run-style-review.mjs --compute
node test/performance/run-graphics-review.mjs gpu gl --fair
node test/performance/run-graphics-review.mjs gpu gl
node test/performance/run-graphics-review.mjs gl gpu --sunny --sky
node test/performance/run-graphics-review.mjs street
```

Before raising any device quality ceilings, repeat alternating flights on integrated
graphics, then check sustained walking and flight on actual iOS and Android hardware.
Include a vehicle alongside facades, a tunnel exit, a sharp turn at the cloud base, dusk,
a rebase and background recovery. Inspect the moving edges and record process memory.

