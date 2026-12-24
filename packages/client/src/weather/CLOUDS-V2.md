# Clouds v2: shapes, types, light and feel

A plan, written 2026-12-08 at the owner's request ("more accurate clouds and more accurate types
of clouds, and improving the volume-ness of those clouds ... while keeping the performance impact
minimal"), and the record of its work. [Status](#status) says what each phase delivered;
[What is left](#what-is-left) and [Decisions for the owner](#decisions-for-the-owner) follow it.

## Summary

Clouds today are one volume ray-marched between a base and a top, cut from a 2D weather map and
carved by 3D noise, plus a flat cirrus sheet. They read as smooth lenses from the ground and as
thin streaks from inside the layer, and the style guide calls that unfinished
([medium-fi](../../../../docs-src/guide/medium-fi.md), "Clouds are sculpted").
[VISUAL-REVIEW](../../../../examples/world-explorer/VISUAL-REVIEW.md) items 4 and 7 are the same
findings from the scene review.

V2 keeps the architecture (a forward march on camera-centred proxies, no extra render targets,
uniform-driven quality) and changes what it computes:

- **Light:** one budget for what the sky's clouds let through, so an overcast noon is soft and
  bright rather than dusk, fog casts no shadows, and every consumer (sun, sky fill, reflections,
  haze, fog) reads the same figures.
- **Shape:** convective clouds stand on an analytic field of cells with real sizes, stored as a
  signed distance, so a cumulus has a flat base, steep billowed sides and a top at the height it
  should reach. The same field is pure arithmetic in the schema package, so the flight model
  feels the lift under a cloud the renderer draws.
- **March:** empty sky is skipped by that distance, the surface is found by a secant, and the
  steps saved go into the cloud, so the clouds gain body at today's cost.
- **Types:** a middle and a high layer beside the main one (altocumulus, altostratus, cirrus,
  cirrocumulus, cirrostratus) as cheap shaded sheets, nimbostratus for rain, presets re-authored
  from real bases and depths.
- **Formations, feel, region:** fog with a top that fills valleys, rain shafts and virga, cap
  clouds over named peaks, anvils; lift and bumps in cloud; and a typical sky for each region,
  season and hour, from a small built-in climate table (no live weather).

## Owner decisions (2026-12-08)

1. All three extras are in scope: regional default skies, special formations, flight feel.
2. Cost: Minimum through Balanced (cloud quality `low`, `medium`) hold today's cloud GPU time;
   High and Ultra may spend up to about 1 ms more.
3. WebGL first; WebGPU gets one port at the end, and keeps drawing v1-compatible clouds until then.
4. Build every phase, reporting at the end of each.

## Status

**Phase 0 (baseline), done.** Probe `.artifacts/clouds-v2/run.mjs` (ignored) builds a page from
the client source of HEAD and of the working tree with esbuild, draws a plain ground under the
Earth sky, fog and tone mapping, and captures fixed views and GPU time (timer queries, clouds
shown minus hidden). Baseline at 1280x720 on the development laptop (NVIDIA N1X, ANGLE D3D11):

| View | medium (ms) | high (ms) |
|---|---|---|
| Fair, from the ground, 22° up | 0.86 | 1.32 |
| Fair, toward the horizon | 0.62 | 0.96 |
| Fair, inside the layer | 0.93 | 1.29 |
| Fair, from above | 0.58 | 0.84 |
| Overcast, from the ground | 0.78 | 1.18 |
| Storm, from the ground | 1.27 | 1.81 |
| Storm, from 7 km | 1.75 | 2.47 |

**Phase 1 (light budget), done.** `light.ts`: each layer is a coverage and an optical depth; the
budget gives the beam, all light reaching level ground, and the sky cover. The sky (`SkyVisual
.setCloudLayers`), authored rigs, the reflection map, haze warmth and fog greying read it.
Exposure adapts back as the beam goes (`total^(-0.9 (1 - beam))`). Poor visibility counts as a
layer of murk. A layer the murk hides entirely is not drawn, and a dark directional light (the
moon by day) skips the cloud-shadow lookup. Lit ground, display value 0-255, street view at a 60°
sun: clear 127; overcast 55 → 118; rain 45 → 117; snow 67 → 119; storm 89 → 111. `setCloudAttenuation`
remains for hosts that drive a sky themselves.

**Phase 2 (cell field), done.** `packages/schema/src/convection.ts`: `convectionField`,
`convectionThreshold`, `convectionModulation`, `convectionAt`, `cloudPatternOffset`; pure
arithmetic, guarded by `check-dmath` in the schema's lint. Coverage is the sky fraction within
0.02 for cumulus (12 cells per tile) and storms (3). The client rasterises it once per page per
cell count into a half-float map (`CloudTextures.cells`, 683 KB with mips; 8-bit distances
terraced the surfaces). WebGL cloud shadows read the same map, threshold and slow variation.

**Phase 3 (volume, WebGL), done.** `cloud-volume.ts`. As built, departing from the plan:

- Sun toward each lit sample: low reads it from the depth already known (no fetch), medium from one
  probe toward the sun (one fetch), high and ultra march 3 and 4 steps through the bodies. Three
  steps at medium cost a third of the frame's cloud time for little visible difference.
- One bisection plus a secant at entry (three cost more than they showed), and the first sample
  half a step past the surface. Where strong billows make the secant miss, the march starts from
  the bracket's inside end.
- The volume has its own iteration counts, 6 / 14 / 22 / 32 for low to ultra (v1: 10 / 20 / 28
  / 44): cost follows iterations almost linearly, and skipping clear air needs fewer.
- Sky light is occluded by a tenth of the whole column above as well as by the depth inside the
  surface; without it the underside of a tall tower lit like open sky.
- Light through a thick column: a two-stream term (`1 / (1 + 0.075 τ)`) keeps the base of a
  closed deck grey, and the light budget's exposure lifts the cloud's own light for a camera under
  the layer as it lifts the ground's.
- A sheet above the camera draws before the volume: three sorts transparent objects by projected
  depth, which reversed depth inverts, so the cirrus plane had drawn over storm towers.

GPU time, clouds only, interleaved against v1 in one browser (1280x720, ms):

| Quality | Fair, ground | Fair, horizon | Fair, inside | Fair, above | Overcast | Storm, ground | Storm, 7 km |
|---|---|---|---|---|---|---|---|
| low | 0.45 → 0.44 | 0.30 → 0.32 | 0.54 → 0.46 | 0.28 → 0.34 | 0.44 → 0.39 | 0.69 → 0.47 | 1.04 → 1.06 |
| medium | 0.88 → 0.82 | 0.64 → 0.63 | 1.07 → 0.65 | 1.01 → 0.66 | 0.80 → 0.50 | 1.26 → 0.79 | 1.79 → 1.52 |
| high | 1.34 → 1.27 | 0.99 → 1.05 | 1.37 → 0.90 | 0.86 → 1.05 | 1.20 → 0.81 | 1.84 → 1.60 | 2.55 → 2.49 |

Medium is at or under v1 everywhere. Low is over in two views: fair cumulus from above, +0.065 ms
(1.23x), and toward the horizon, +0.02 ms. High stays well inside its +1 ms allowance.

**Phase 4 (schema, presets), done.** `clouds.middle` (altocumulus, altostratus) and `clouds.high`
(cirrus, cirrocumulus, cirrostratus), `nimbostratus`, `clouds.virga`, `clouds.caps`, `fogTop`,
`wind.convection`. In resolved weather `cirrus` is 0 and a plain cirrus layer is `high`, so
resolved weather is valid input that resolves to itself; giving both forms is rejected.
`cumulusBaseAltitude` puts cumulus at the lifting condensation level of the air. Presets
re-authored (atmosphere, wind and precipitation unchanged; storm humidity 0.85 → 0.7):
partly-cloudy cumulus 1250-2150 m under cirrus; overcast stratocumulus 800-1200 m; rain
nimbostratus 600-3600 m under altostratus; storm cumulonimbus 750 m to the tropopause under
cirrostratus; snow nimbostratus 500-3000 m, 1.2 km visibility; fog no cloud. Partly-cloudy and
storm carry `wind.convection: 0.6`, felt once phase 7 lands. Regenerated: `docs-src/schemas`,
the seven projects' script types.

**Phase 5 (sheets, controls), done.** `cloud-sheets.ts`: the middle and high layers are each one
camera-centred sheet following the Earth's curve, over one RGBA pattern (`noise.ts`
`sheetPattern`: fibres, cells, rolls, veil, each equalized). WebGL shades them (one fetch at low
and medium, three at high and ultra: a finer look and a lit side); WebGPU draws a baked plane, as
v1's cirrus, until the port. Sheets draw before the volume when above the camera, are hidden
behind a closed, opaque main deck or deep murk, and use the clouds' own haze (thinner looking up);
a closed veil hazes to grey rather than fading to the sky. Explorer: middle type and cover, high
type, nimbostratus. Recognisable in captures: cirrus fibres along the wind, cirrocumulus ripples in
rows, altocumulus puff fields, altostratus as grey ground glass with a blurred sun, cirrostratus as a
milky sky. Open: the 22° halo of cirrostratus does not show yet (the term is in the shader and its
uniforms are set; not found why); altocumulus puffs are too even and lack grey centres.

**Phase 6 (formations), in part.** Fog with a top (`fogTop`): only the stretch of a view below
the top is fogged in the WebGL shader chunk and WebGPU fog node (`molenFogTop`),
so valleys fill and ground and sky above stand clear. The veil is as deep as the
fog overhead and gone above it; clouds seen from above it are not hazed; the light budget's murk is
shallow. Anvils are in the march (phase 3). Rain shafts and virga (`cloud-formations.ts`): one
instanced draw of soft curtains under up to 16 mature cells within 40 km
(`convectionCellsNear` in the schema), leaning downwind by wind over fall speed; rain reaches the
ground, virga stops half way. Cap clouds: `Renderer.setCloudPeaks(peaks)` names summits (absolute
X, Z, height); with `clouds.caps` above 0 each gets three stacked lenses, one instanced draw. Both
are stock materials, so WebGPU draws them too. Since December 2026 a shaft is a soft card turned to
the camera, in the shaded base's grey and without fog, thinning with distance and close by, and snow's
is much fainter than rain's: the first cut's cylinders were fogged to the horizon's color and stood
like beams of light at dusk. Open: the explorer names no peaks yet; fog tops read blue-grey from
above.

**Phase 7 (flight feel), done.** `packages/kernel/src/wind.ts`: with `wind.convection` and a
convective main layer, the wind sample adds lift under each cumulus (0 at the ground, 0.8 of the
core at the base, peaking above it, gone at the top; core `1.2 + 0.0019 × depth` m/s: 2.1 under a
450 m cumulus, 9 in a 4 km tower), sink to 0.3 of it within 500 m beside it, and turbulence inside
it, from the same field the renderer draws (`convectionAt`). Without it the wind computes exactly
as before (tested bit for bit, and on layer clouds). Audio: `listener.inCloud` (0–1, from
`WeatherVisual.cloudAt`) and, in the open, up to 3 dB less and a low-pass toward 2.5 kHz. The
explorer draws clouds on simulation time (`tick × dt`), the clock the flight model samples.

**Phase 8 (regional skies), done.** `packages/earth/src/client/sky-climate.ts`:
`earthSkyClimate` places a point in one of ten classes (latitude, a few regional boxes, height);
`earthTypicalWeather({ latitude, longitude, utcMs, seed })` gives that place's typical sky for the
date and hour. Each class has per-season shares of clear, fair, broken, overcast, rain and storm
days, marine-layer and fog mornings, afternoon build-up, humidity, cirrus and visibility (drafts
from general climatology: check against climate normals before relying on them). A slow sky
index (four sinusoids of 3 to 14 days, phases from the place's 5° cell and the seed) picks the
kind of day; cover fades through nothing at each change of kind, so a genus changes only with no
cover, and moves at most about 1.5% a minute. Cumulus base at the condensation level of the
hour's air; storms build after 11:00 local; marine layers burn off between 09:30 and 16:00 and fog
lifts from 07:00, both formed after 01:00, so a day's draw never pops at midnight. Altocumulus
stand over about a third of broken days (`ALTOCUMULUS_SHARE`: a slow index of their own, faded
at the edge). They had been on every broken day, about 13% of Seattle's daylight hours, and the
field of puffs read as too common (owner, 2026-12-16); now about 4%. The explorer
opens on "Typical here" (its region's airport, the sky's date and hour, `?skySeed=`), asked again
each minute of sky time; `?weather=` and the menu override it. The sky-slider and controls goldens
pin `weather=fair`.

**Look pass (2026-12-10), WebGL.** Asked for: puffier clouds, natural from below, not flat
underneath. The explorer's typical sky in Rome on a December evening showed the worst of it: a
rain day fading in (nimbostratus at 15% cover, base 550 m, 2.8 km deep). A few percent of a layer
cloud drew as smooth isolated domes up to 2.6 km tall, whose 200 m soft edge and 500 m soft base
were see-through (hollow-looking, with lit inner walls); Balanced's light toward the sun switched
between lit and the whole reach at a slope cut-off, which stippled tops under a low sun; and fair
cumulus were smooth cupcakes on flat plates. Changes (v1 on WebGPU reads the same R channel and
uniforms as before):

- Puffs: a G channel in the shape noise (`noise.ts` `puffs`), the union of spheres 0.8 to 1.25
  cells across at 3, 6 and 12 cells per tile, the two highest caps smoothly joined. The surface is
  displaced by it: bulges by the whole amplitude, creases by half (`CLOUD_CREASE_DEPTH`), from the
  level where the two balance (`shapeLevel`), so a cloud keeps the size its coverage gives it.
  Billow tiles: cumulus 1100 to 1500 m, stratus 3000 to 2200, nimbostratus 4000 to 2600.
- Base: level in the middle, rising toward the footprint's edge by `baseLift` of the column
  (cumulus 0.22), so it curves up into the sides; displaced there by `baseRipple` of the
  amplitude (0.25 before; cumulus 0.4).
- Broken layer clouds: stratocumulus, stratus and nimbostratus blend toward `BROKEN` as coverage
  falls from 0.85 to 0.3: a 45 m edge, a dense base, displacement 0.4 of the column (at most
  300 m), 0.4 of the layer's depth. A closed deck is unchanged.
- Light: High and Ultra read the billows once more a little way toward the sun, so each billow has
  a lit and a shaded side (at most optical depth 2.5 of shade); Balanced reads the billows at its
  existing probe instead. Balanced's path toward the sun is continuous in the slope. A cloud's
  sides see the sky beside them: the tenth of the column above now dims only where the body faces
  down, which had left the shaded side of a tall cloud near black at dusk.
- March: the 200 to 2500 m shell gets the full step count (half before; inside a layer Balanced
  ran out of iterations, and the widened edges showed as stipple and ghost shapes), and a lit step
  no longer reaches past the end of its range (a band was counted twice where a cloud crossed a
  shell).
- The shape noise builds in 285 ms rather than 189, and yields every 16 rows (about 1 ms).

GPU time of the clouds, before and after, at 3840x2160 on an RTX 5070 Ti laptop GPU (ANGLE D3D11):
one timer query around every frame, the 20th percentile of 400 to 1800 frames, less the same view
with no cloud. Fair is the explorer's fair cumulus at noon; rain is the Rome evening above, from
the ground. About a ninth of these at 1280x720.

| Quality | Fair, ground | Fair, horizon | Fair, inside | Rain, ground |
|---|---|---|---|---|
| low | 1.46 → 1.61 | 0.98 → 1.15 | 2.09 → 2.57 | 2.12 → 1.95 |
| medium | 2.39 → 2.85 | 1.67 → 2.00 | 2.95 → 3.60 | 3.51 → 3.52 |
| high | 3.72 → 4.45 | 2.78 → 3.12 | 3.76 → 4.65 | 5.24 → 5.08 |

This is over the phase 3 rule for low and medium (hold their cost): 11 to 24% more for fair
cumulus. Of it, Balanced's billow read toward the sun is about 5%, the full march in the third
shell is the extra inside a layer, and the rest follows the bumpier surfaces. Fewer low and medium
iterations, or no billow read at medium, would win it back at some cost to the look; not done.

## Where v1 stands

Measured on a CPU twin of the v1 shader over the real noise arrays, for the explorer's fair sky
(cumulus, coverage 0.3, density 0.45, thickness 600 m, pattern 24 km):

- **Flat.** The visible top (optical depth 1 from above) has median 118 m and p90 228 m in a
  600 m layer: `1 - smoothstep(0.3, 1, h)` fades every column over its upper 70%, and the taper
  shrinks the footprint 616 m per column height, so sides slope 25-45°. Footprints have median
  chord 1.2 km, and half the cloud area is in pads over 5 km across: width to height 8-14:1.
- **Thin.** Median vertical optical depth is 2.4; a third of cloudy columns are below 1. The 3D
  noise only erodes.
- **Glowing rims.** The forward phase lobe multiplies the whole direct term: partly transparent
  margins average 3.8 times the radiance of solid cores.
- **Stipple.** A ray grazing the layer at 3° gets 0.8 lit steps on average and per-pixel jitter
  noise of 0.038; inside the layer opacity is 0.62 / 0.87 / 0.97 at low / medium / ultra.
- **Wasted work.** 69% of rays at 45° in a fair sky hit nothing and pay every step; the light
  march reads the 3D noise at 130-500 m spacing.
- **Coverage is not sky fraction.** Coverage 0.3 puts cloud over 34.5% of the sky.
- **Light.** Cloud cover removed up to 92% of the sun with nothing given back: overcast noon was
  as dark as dusk, and fog (coverage 0.3 behind 450 m visibility) left sharp shadows.

## Design

### Light budget

Per layer `i`: coverage `c`, vertical optical depth `τ`, sun height `μ = max(sin elevation, 0.1)`.

- Beam: `Π [1 - c (1 - exp(-b τ / μ))]`, `b = 1` for water cloud, 0.4 for ice (delta scaling).
- All light: `Π [1 - c (1 - t)]`, `t = 1 / (1 + (1 - g) τ / 2)`, `g` 0.85 water, 0.77 ice.
- Cover: `1 - Π (1 - c (1 - e^-τ))`.
- Exposure `k = total^(-0.9 (1 - beam))`; sun gain `beam_unshadowed × k`, fill gain
  `k ((S + D) total - S beam) / D` for a rig putting `S` (sun) and `D` (fill) on level ground.
- Optical depth per meter at density 1: cumulus 0.02, stratocumulus 0.04, stratus 0.03,
  nimbostratus and cumulonimbus 0.012, altocumulus 0.02, altostratus 0.008, cirrus 0.0008,
  cirrostratus 0.001, cirrocumulus 0.003. Murk: `3 × depth / visibility`, ramped in from 20 km
  to 8 km visibility, depth 1.5 km or to the fog top.

### Convective cell field

A jittered grid (12 cells per tile for cumulus, 3 for cumulonimbus; centres within [0.2, 0.8] of
their cell so 3x3 neighbours suffice), each cell a disc of radius 0.14-0.56 cell (weighted to
small) with two satellite lobes. The field is the signed distance into their union,
`s(p) = max_i (r_i - |p - c_i|)`. Coverage is a uniform dilation, `footprint = { s > thr(c) }`,
with `thr` from a table baked as constants, so `coverage` is the sky fraction within 0.02.
Coverage is modulated by three triangle waves of 37, 53 and 71 km to break the repeat seen from
altitude. Pure `+ - × /`, `sqrt`, `imul`, `floor`: the kernel and the renderer agree.

The client rasterises it into the weather map: R the footprint distance, G the top fraction, B
the stratiform noise (as v1), A cell maturity and precipitation. Cloud shadows read the same map.

### Density

One 2D fetch gives the distance into an undisplaced body: an ellipse quadrant whose shoulder
radius is `aspect × column height`, cut flat at the base and at the slab top. The 3D shape noise
displaces that surface by a signed amount (bulges and creases), stronger toward the top. Liquid
water rises with height above the base. Anvils are a height-dependent dilation shifted downwind.

| Type | Channel | Top min | Aspect | Edge (m) | Displacement (×H, cap m) | Shape tile (m) |
|---|---|---|---|---|---|---|
| cumulus | R, 12 cells | 0.45 | 0.75 | 35 | 0.30, 200 | 1700 |
| stratocumulus | B | 0.7 | 1.2 | 80 | 0.15, 120 | 2000 |
| stratus | B, half frequency | 0.85 | 2.5 | 150 | 0.06, 60 | 4500 |
| nimbostratus | B, half frequency | 0.9 | 3 | 200 | 0.05, 80 | 6000 |
| cumulonimbus | R, 3 cells | 0.6 | 0.5 | 60 (anvil 400) | 0.30, 600 | 6000 |

### March

Each iteration reads the map once. Where the distance says the ray is surely outside, it skips by
that distance; on the first hit a secant between the last outside and first inside values places
the entry; lit steps then grow by 1.3. A floor on the step, rising as iterations run out, makes
sure the ray always reaches the end of its range. The light march reads only the 2D map. Level of
detail follows the pixel's footprint, not the step length. Iterations per quality stay 10, 20, 28,
44; light steps 2, 3, 4, 5.

### Lighting

Four octaves of multiple scattering (`a = 0.4`, `b = 0.5`, normalised) replace the single lobe
times a diffusion constant; sky light is occluded by the cloud above a point and ground light by
the cloud below it; a crease term from the shape sample darkens folds. No extra fetches.

### Inside the layer

Shells at 2, 20, 200 and 2500 m with 0.2, 0.2, 0.5 and 1.0 of the steps; the CPU drops shells
the field says are empty or hidden.

### Layers and types

`clouds` keeps its fields as the main (low and convective) layer and gains `middle` (altocumulus,
altostratus) and `high` (cirrus, cirrocumulus, cirrostratus), each one coverage, density, base,
thickness and scale; `nimbostratus` joins the main types. `cirrus` and `cirrusAltitude` remain as
the short form of a plain cirrus `high` layer. Middle and high layers are shaded sheets: one
shader and one RGBA pattern texture (fibres, cells, rolls, veil) for all five, one fetch at low
and medium, three at high and ultra, a 22° halo for cirrostratus. New: `fogTop`,
`wind.convection`, `clouds.virga`, `clouds.caps`.

### Formations

- Fog with a top: a closed-form height term beside the haze in every lit shader, the clouds and
  the veil, so valleys fill and ridges stand clear.
- Rain shafts and virga: one instanced draw of soft curtains under the strongest precipitating
  cells of the field.
- Cap clouds: instanced stacked lenses at peaks the host names (`Renderer.setCloudPeaks`).
- Anvils: in the march.

### Flight feel

With `wind.convection` > 0, the kernel's wind sample adds lift under each cumulus (about 2 m/s
under a small one, 8 inside a towering one, 15 and more in a storm), gentle sink beside it and
rough air inside, from the shared field. Absent, wind is bit for bit as before. Audio gains
`listener.inCloud`, with subtle muffling.

### Regional skies

`packages/earth/src/client/sky-climate.ts`: ten climate classes from the RESOLVE biome or
latitude, a per-season mix of day types (clear, fair, broken, overcast, rain, storm), marine and
fog mornings, afternoon build-up. A day's sky is a deterministic function of the region's anchor,
UTC time and a seed; every parameter changes smoothly through the day. Hosts opt in with
`weather: 'typical'`; the explorer opens on it, and `?weather=` overrides.

## Phases

| # | Phase | Done when |
|---|---|---|
| 0 | Baseline probe and ledger | Done |
| 1 | Light budget | Done |
| 2 | Cell field, weather map v2, shadows | Sky fraction within 0.02 of coverage; shadows under clouds |
| 3 | Density, lighting, march, shells (WebGL) | Tops reach 60% of thickness; noon top ≥ 240 and base 150-185 display; low and medium GPU within noise of phase 0; separate clouds inside the layer |
| 4 | Schema layers and fields, presets, generated files | Every check green; existing data renders as before |
| 5 | Sheets and explorer controls | Each sheet type recognisable; cost held |
| 6 | Formations | Valley fog from above; shafts under cells; caps; anvils |
| 7 | Flight feel | Bit-equal without convection; lift and bumps where clouds are drawn |
| 8 | Regional skies | Deterministic, continuous, overridable |
| 9 | High and Ultra extras | Within 1 ms of phase 0 |
| 10 | WebGPU port | Paired captures match |

## What is left

In rough order of what each would buy:

1. **Phase 10, WebGPU port, complete 2026-12-14.** The native WGSL functions in
   `three/webgpu-cloud-volume.ts` and `three/webgpu-cloud-sheets.ts` share the WebGL noise,
   uniforms, light budget and quality tables. The directional light node uses the same footprint
   thresholds with a permanently bound 64² half-float level. Both renderers bound the lift of
   the base at the footprint edge, fade distant small cumulus and roll off sheet highlights.
   See the fixed poses in `examples/world-explorer/test/performance/run-style-review.mjs`.
2. The owner's look review at the medium-fi standard views (`docs-src/guide/medium-fi.md`), with
   the tuning it brings: cloud base values (storm bases read near black), sun gain, shaft color.
3. The cirrostratus halo (in the shader, uniforms verified, not visible: unexplained).
4. Minimum and Low: fair cumulus from above is +0.065 ms over v1, toward the horizon +0.02 ms.
5. Climate table figures checked against climate normals for each explorer region.
6. Peaks for cap clouds in the explorer (Rainier, Fuji and others from the regions' data).
7. Golden captures (`pnpm test:golden`) and the WebGPU smoke set were not run in this pass.

## Decisions for the owner

1. **Presets carry `wind.convection: 0.6`** (partly-cloudy, storm, the explorer's fair and typical
   skies), so games calling `weatherProfile('partly-cloudy')` fly through lift under cumulus.
   Recommended; the alternative is presets at 0 and the explorer setting it.
2. **The explorer opens on "Typical here"** rather than Fair: the sky follows the region, season
   and hour (marine mornings in Seattle, storms in the afternoon in Kyoto in summer). Recommended,
   as asked; goldens pin `weather=fair`.
3. **Snow visibility 1.2 km** (2.5 km before; under 1 km is typical of moderate snow).
4. **Exposure hold 0.9**: rain reads about 18% darker than a clear day on level ground, a storm
   about 27%. Brighter or darker is a one-number change in `weather/light.ts`.
5. **No cloud shadows below High**, as before: one lookup per lit fragment would break the
   Minimum-to-Balanced cost rule.

## Costs and constraints

- Tiers change cost, never what is shown. Quality stays uniform-driven: no shader rebuilds.
- Patterns stay a pure function of seed and weather time (captures use `?freeze`).
- The cell field is in the schema package and passes `check-dmath`.
- Schema additions are optional fields; no format version bump (as `wind` and `snowCover`). They
  need `pnpm docs:gen` and `types gen` for the examples and content projects.
- Keep the paired WebGL and WebGPU material inputs in sync. Run the fixed poses after changing
  either shader.

## References

- WMO International Cloud Atlas (WMO-No. 407): genera, étages, species.
- Rossow and Schiffer (1999), BAMS 80: ISCCP optical depth classes.
- Wrenninge, Kulla and Lundqvist (2013), "Oz: the great and volumetric": multiple-scattering
  octaves. Hillaire (2016), "Physically based sky, atmosphere and cloud rendering in Frostbite".
- Schneider (2015, 2017), "The real-time volumetric cloudscapes of Horizon Zero Dawn" / Nubis.
- Joseph, Wiscombe and Weinman (1976): delta-Eddington. Bohren (1987), Am. J. Phys. 55: two-stream
  transmission of clouds.
- Lawrence (2005), BAMS 86: dew point and the lifting condensation level.
