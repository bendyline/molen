# World Explorer graphics

Where Earth rendering stands, for anyone changing it. This page is kept current; the dated
journals behind it (measurements, trials and reasoning) are history in
[`docs/graphics/`](../../docs/graphics). The look itself is set by the
[medium-fi guide](../../docs-src/guide/medium-fi.md).

## Backends

- **WebGL is the default** in Earth View and World Explorer. The generic renderer's `auto`
  prefers WebGPU.
- On the last matched Bellevue flights (Windows, AMD Radeon AI PRO R9700, tier 3, 900 m at
  250 m/s), WebGL held about 51–54 FPS and compact WebGPU about 41–45. WebGPU's GPU time is
  lower; what it loses is host work in the animation callback, and its p95 frame interval is
  still about 50 ms. Low-memory profiles hold 58–59 FPS on both on that desktop.
- Before preferring WebGPU anywhere, it needs matched content and pictures, p95 work within
  10% of WebGL, no worse long frames, coverage or memory peak, and a reproducible win.

## What both backends share

- **Sun shadows**: one focused schedule (held coarse map, early refresh on drift, turn, rebase
  or resize); off-camera groups are skipped while a coarse map stands. WebGL keeps its draw
  lists and per-light culling; WebGPU keeps off-camera casters for refresh frames.
- **Haze and fog**: height-integrated aerial perspective with a fog top and sunward warmth. Both
  blend it in display space (after tone mapping): WebGPU tone-maps both colors in the shader and
  returns the radiance that shows the blend (`webgpu-display-fog.ts`), for the ground and both
  cloud layers. Captures (sky and probe) blend radiance on both.
- **Clouds**: one cell field, march, sheets and shadow field, GLSL and WGSL.
- **Lights and reflections**: the lamp field's glossy highlights (0, 0, 2, 3, 4 or 6 slots by
  level, one on low memory), the filtered sky, and the local vehicle probe, which moves with the
  floating origin rather than restarting.
- **Transitions**: LOD fade masks per draw; vegetation switch distances spread by up to 6%.

## One Earth setup for both hosts

Earth View and World Explorer take the same decisions from `@bendyline/molen-earth`, so they
cannot drift: `earthRenderProfile` (low memory, quality ceiling and starting level, memory
budget, upload release, caches and admission pacing), `earthTerrainFades` (fade budgets: 48 layers over 340 ms, or 18 layers across
seven tiles over 180 ms on low memory; frozen captures skip fades) and `EarthViewEffects`
(near-field wakes from High up without low memory, the lamp-highlight cap, and tunnel fittings
built near the camera on low memory).

## Open problems

1. **WebGPU host work in flight.** The main reason WebGL stays the default.
2. **Cloud edge speckle** at grazing angles. A reduced-resolution march with reprojected history
   (`run-style-review.mjs --compute`) beat full resolution against a 16-sample reference while
   the camera moved, and showed no trails at a moving roof. Edge error fell from 20.9 to 11.6
   levels in a 250 m/s cruise, and from 18.3 to 9.9 in a 60°/s pan. Bright silhouettes are
   blockier. On an Apple M5 Max it cost 0.12 ms against 0.17 ms, so the saving is too small to
   matter there. It has not run on a low-end integrated or phone GPU, which would decide it.
3. **Blending of transparent surfaces** still differs: WebGL blends display colors, WebGPU
   radiance before tone mapping, so a cloud's edge against the sky or glass over a street can
   differ slightly. A plain three `Fog` without haze on WebGPU also still blends radiance (Earth
   always runs haze). three's WebGPU ACES fit differs from its GLSL by under half a level.
4. **Phone memory.** No change has yet been shown to lower peak process memory on a phone. The
   gate is a sustained iOS and Android trip with garage and tunnel entry, dusk, returns and
   background/restore.
5. **Distant ground** still steps from individual crowns to coarse cover where data thins.

## Checking a change

Build the packages first. From this directory:

| Command | Checks |
| --- | --- |
| `node test/performance/run-style-review.mjs [--compute]` | Synthetic WebGL/WebGPU pairs: clouds, sheets, reflections, materials; the cloud compute trial |
| `node test/performance/run-graphics-review.mjs gl gpu` | Bellevue flight on both backends (staged packs) |
| `node test/performance/run-graphics-review.mjs phone phoneGpu --stream` | The low-memory profile, streaming and fades |
| `node test/performance/run-graphics-review.mjs street --census` | The Seattle storefront at Minimum, resource census |
| `node test/performance/run-graphics-effects.mjs` | Lamp glints, raster boundaries, wakes, fades, indirect draws |
| `node test/performance/run-ground-study.mjs --timing` | Ground blades and LOD handoffs |

In `packages/tooling`, the golden `webgpu.golden.test.ts` renders both backends in Chromium,
including the hazed-ground check that holds the two within six levels. See
[test/performance](test/performance/README.md) for the scoreboard and options.
