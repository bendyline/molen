# WebGPU and WebGL rendering

Molen renders through Three.js WebGPU or the Three.js `WebGLRenderer`. Selecting one is a
`backend` option, not a choice of function: every client factory is asynchronous because picking
a backend is, and `backend` defaults to `'auto'`, which probes WebGPU and falls back to WebGL.
So a page that does nothing special gets WebGPU where the browser has it.

```ts
import { mountExperience } from '@bendyline/molen-client';

const { client, dispose } = await mountExperience({
  link: worker,
  scene: manifest,
  canvas,
});                                          // backend: 'auto' is the default

console.log(client.renderer.backend);        // 'webgpu' or 'webgl'
console.log(client.renderer.fallbackReason); // explains an automatic WebGL fallback
```

`createClient(link, options)`, `createSnapshotViewer(keyframe, options)`, `createViewer(options)`
and the low-level `Renderer.create(options)` take the same option and return the same promise;
`createViewer` is the one for terrain viewers and other hosts without a simulation Worker.
Awaiting the factory *is* awaiting initialization, so the client you get back is ready for
backend-specific materials and the first frame. `createClientCore` stays synchronous — it has no
renderer to initialize.

| `backend` | Behavior |
| --- | --- |
| `'auto'` (default) | Initialize WebGPU when available; otherwise initialize the legacy Three.js WebGL renderer and expose the reason. |
| `'webgpu'` | Require WebGPU. Initialization rejects if it cannot be used; this is useful for testing that WebGPU actually executes. |
| `'webgl'` | Use the legacy Three.js WebGL renderer directly, skipping the WebGPU probe. |

Pin `'webgl'` when the pixels have to be reproducible rather than fast: a golden frame must not
depend on which backend a runner happened to offer. The CLI capture harness and the worldgen
preview page both pass `backend: 'webgl'` explicitly for that reason.

WebGPU requires a supporting browser, GPU adapter, and secure context (HTTPS or localhost).
Its availability can vary with browser policy, graphics drivers and execution environment.
The browser exposing `navigator.gpu` alone does not establish that device initialization works.
An automatic fallback uses `THREE.WebGLRenderer`, preserving existing GLSL materials and the
legacy rendering path, rather than Three's alternate WebGL implementation inside
`WebGPURenderer`.

Automatic fallback covers initialization. A device lost after startup cannot switch the
same canvas into a WebGL context safely; use `onDeviceLost(reason)` to show recovery UI and
reload with `backend: 'webgl'`. The world explorer stops its frame loop and displays this
recovery instruction. Reconstructing the GPU world after a runtime loss is not automatic.

## What WebGPU costs your bundle

`three/webgpu` is a second Three.js build, so the WebGPU backend is real bytes: bundled, it is
about **530 KB** beyond the WebGL core. Molen keeps it behind a dynamic import, and the engine only
reaches that import after `navigator.gpu.requestAdapter()` hands back an adapter. Two consequences
worth knowing:

- **A device without WebGPU never downloads it.** A page served to headless Chromium with software
  rendering requests only the app and worker chunks; the WebGPU chunk is not fetched. Falling back
  costs one adapter request, not a download.
- **Your bundler still emits the chunk.** It is in the module graph, so a production build contains
  it whether or not your users have WebGPU. That is the price of supporting both backends from one
  package, and it is lazy rather than wasted.

`backend: 'webgl'` skips the probe at runtime but does not remove the chunk from a build. A
deployment that will never use WebGPU can drop it by pointing the specifier at a stub. The client
takes exactly four runtime names from `three/webgpu`, so the stub is short:

```js
// webgpu-stub.js
const missing = () => {
  throw new Error('three/webgpu was stubbed out at build time');
};
export const WebGPURenderer = missing;
export const WebGPUBackend = missing;
export const CanvasTarget = missing;
export const BundleGroup = missing;
```

```js
// vite.config.js
export default { resolve: { alias: { 'three/webgpu': '/webgpu-stub.js' } } };
```

Measured over the published client entry, that removes 532 KB and one chunk. Pair it with
`backend: 'webgl'` so nothing ever reaches the stub; if something does, the throw is caught and
`'auto'` falls back to WebGL with the reason on `renderer.fallbackReason`.

## Materials and existing hosts

Standard Three materials, geometry, textures, instancing, lighting and Molen's camera APIs are
shared between the backends. Custom `ShaderMaterial`, `RawShaderMaterial`, and GLSL
`onBeforeCompile` hooks need node-material/TSL equivalents for WebGPU. Select the material
from the **actual** `renderer.backend`, since an `auto` request may have fallen back.

The world explorer includes both atmosphere implementations: `Sky` for WebGL and the
node-based `SkyMesh` for WebGPU. Atmospheric parameters, sun direction and depth settings are
aligned, and SkyMesh's default clouds are disabled to preserve the existing clear sky.
Both keep the sky outside the world's floating-origin group.
The sky depth-tests against the correct far plane, including reverse depth, so cached terrain
commands can execute before the sky without being covered by it.

Generated building and landmark uploads align packed RGB vertex colors to a four-byte stride
for WebGPU. The color attribute remains a normalized RGB triplet, preserving its WebGL
appearance and the kernel/worker buffer format.

For terrain water, use terrain's own asynchronous material factory when supporting both
backends:

```ts
import {
  createTerrainWaterMaterialAsync,
  setTerrainWaterTime,
} from '@bendyline/molen-terrain/client';

const water = await createTerrainWaterMaterialAsync(
  { color: '#286d83', waveScale: 0.028, waveStrength: 0.045 },
  client.renderer.backend,
);

// Each frame: compensate for origin rebasing so wave patterns remain world-anchored.
const origin = client.renderer.getWorldOrigin();
setTerrainWaterTime(water, seconds, [origin[0], origin[2]]);
```

Terrain keeps a synchronous `createTerrainWaterMaterial()` that returns the existing WebGL
material. WebGPU-specific code and shader modules are loaded on demand by the asynchronous path.
Code directly using `renderer.three` should check `renderer.backend` before accessing APIs
specific to one backend, such as a WebGL context.

`preserveDrawingBuffer` is a WebGL option. For WebGPU canvas readback, render immediately
before capturing in the same task, or use a render target and explicit readback. CLI reference
captures stay on WebGL by pinning `backend: 'webgl'`.

For nearby wakes, pass a view-owned `WaterWakeField` from `@bendyline/molen-terrain/client`
as the water option `wakes`. Each frame, call `wakes.disturb(x, z, strength)` for moving
sources before `wakes.update(seconds, eyeX, eyeZ, [originX, originZ])`. Supply absolute
coordinates in metres and strength from 0 to 1. Use the same time and origin as
`setTerrainWaterTime`. The field perturbs surface normals across tile boundaries and leaves
simulation height unchanged. Call `wakes.dispose()` when the view closes. Omitting the
field skips the extra sampler, grid and uploads.

A reflection subject can lend its filtered map to one nearby `companion` with its own
materials. Pass both in the object given to `renderer.setReflectionSubject`. Both objects
stay out of the capture. Removing the companion returns its materials to the previous
environment. Keep this local to avoid a distant surface reflecting the wrong street.

## WebGPU performance

For an isolated, dense stand of identical objects in one view, the experimental
`createStaticVisibility(renderer, source)` from `@bendyline/molen-client/instancing` can
compact visible transforms on the GPU and issue an indirect draw. Await the result.
On `undefined`, draw the source `InstanceBatch` normally. Otherwise put the returned
`mesh` in the source's place, call `update(camera)` before each draw and `dispose()` it
before the source. Keep the source for picking. Use only a fixed model and transforms
with one opaque material, no per-instance colors, no shadow casting and no other cameras
or probe captures. A different view needs its own visibility list. The extra GPU storage
is about 80 bytes per instance and two dispatches per batch cost time even when every
instance is visible. Ordinary Earth streaming keeps its CPU-selected batches.

`backend: 'auto'` prefers WebGPU. WebGPU optimization is enabled by default too;
pass `optimizeWebGpu: false` to disable the instance-upload and command-cache optimizations
for a controlled comparison. This does not change backend selection, resolution or detail.

Small instance sets use Three's uniform-buffer shaders. Molen avoids uploading unchanged
instance matrices again, using the attribute's `version` rather than comparing matrix contents.
After `setMatrixAt` or direct array edits, set `mesh.instanceMatrix.needsUpdate = true`, as
required by Three. Shared LOD attributes retain their identity. A local adapter for Three's
WebGPU backend (r184–r186, the supported peer range) applies this check only to recognized
instance-matrix buffers; camera, material, animation and other uniforms continue updating
normally. Revalidate this adapter before widening the three peer range. Large instance buffers retain Three's vertex-attribute path.

Use `renderer.createRenderGroup()` for independent opaque terrain/content chunks. It returns
a managed WebGPU `BundleGroup`, or a normal Three `Group` on WebGL, which the renderer leaves out
of the scene walks and shadow maps its stated bounds cannot reach (see
[graphics performance](graphics-performance.md#staged-preparation-and-admission)). The pyramid
terrain stream accepts `createTileGroup: () => renderer.createRenderGroup()` and keeps each
tile's bounds; World Explorer already uses it.
The renderer checks command state on settled frames, updating LOD and re-recording when the
camera, hierarchy, visibility, transforms, draw counts, geometry, materials or lighting change.
During camera motion it uses normal draw submission and skips command snapshots, retaining
Three's frustum and LOD decisions without rebuilding bundles on every frame. Caching resumes
after eight stable frames. The first two frames initialize the camera.
Statistics include draws executed from cached bundles, not just newly recorded commands.
The pinned renderer also refreshes every instance's material observer even in a static bundle.
Molen skips that refresh only for an initialized, verified unchanged render object without
node animation; changed frames, new objects and animated materials retain normal updates.

These chunks must be independent in draw order. Do not put content requiring ordering across
chunks (such as coplanar overlays) into separate render groups. Transparent materials, disabled
depth testing/writing, skinning, video textures, custom draw callbacks, clipping, XR, shadows and
scene overrides use ordinary rendering instead of command caching. Nested managed groups disable
the outer cache.
Time-based node materials still receive Three's per-frame node updates.

The world explorer also accepts `gpuOptimizations=0` for an uncached WebGPU comparison.

## What differs between the backends

Both backends integrate the same height-dependent haze along the view ray. WebGPU mixes it
in scene space before tone mapping. Distant water and terrain can look brighter than on WebGL.

| | WebGL | WebGPU |
| --- | --- | --- |
| Near sun shadows (`near` in `setShadowFocus`) | A finer shadow map in front of a camera close to the ground: 1 to 2 cm texels | None: the focused map's texels, 8 cm around a walker |
| Far sun shadows (`setFarShadowCasters`) | A second, wider shadow map | None: scenery past the focused map stays sunlit |
| The focused sun map from high up, and at night (`holdShadows`) | Stands between drawings while its texels are coarse or its sun is dark | Same schedule, with all casters available on redraws |
| The driven car's or flown aircraft's sun shadow (`setShadowSubject`) | A map of its own that travels with it: the shadow holds its shape | The focused map: the shadow's outline changes as it moves; from a car's driver's seat the car casts none, and an aircraft casts none once the map's texels pass 0.15 m |
| Sun shadow filter | A smooth tent over 3 x 3 texels | Soft PCF, except at the low shadow quality |
| Shadows that blur with distance (`setShadowSoftness`) | The Earth view has them on at High and Ultra | None: the same edge everywhere |
| Ambient occlusion | Over the drawn frame, sky light only; the Earth view has it on at High and Ultra | A pass of its own that also dims the sun; off by default |
| Contact shadows, bloom and the grade (`setContactShadows`, `setBloom`, `setColorGrade`) | Over the drawn frame; the Earth view has them on at High and Ultra | None |
| Reflections of the picture in water, wet streets and glass (`setScreenReflections`) | From the last frame, in the materials themselves; off by default, and never on Direct3D (browsers on Windows) | None: the sky alone |
| Cloud deck haze | Mixed in after tone mapping | Mixed in before it, so distant clouds are brighter |
| Earth view scene | Compact: half the plant scatter, and at High under half the building vertices | Compact on the low-memory profile, otherwise full |
| Depth over a large view range (`reverseDepthBuffer`) | A reversed float buffer: the canvas's where it has one, else a frame target of the renderer's own ([terrain](terrain.md)) | A reversed float buffer |
| Render groups (terrain tiles) out of view | Left out of the scene's walks and of shadow maps they cannot reach (`cullRenderGroups`) | Skipped outside the camera view between shadow redraws |
| What stands behind buildings, and parts of large meshes out of sight | Left out of the frame, and far parts of streets drawn coarser (`cullHidden`) | Drawn, as built |
| Settled render groups in view | Drawn from kept draw lists between walks (`listRenderGroups`) | Recorded as bundles while the camera is still, and only groups with no see-through part |

In World Explorer the main-thread work of a frame is higher on WebGPU for the same scene, and the
GPU time equal: on one Windows laptop with an NVIDIA GPU at Balanced (2026-11-27), about 6 ms
against 17 to 19 ms a frame for a settled view from the air, 120 frames a second against 52 to
56, and 102 to 108 against 46 to 50 circling at 250 m/s. Drawing the same scene with the same
features (WebGL's tile culling and shadow hold switched off), a frame took 8 ms on WebGL and
18 ms on WebGPU: three's WebGPU path spends about three times the main thread on a draw (21
against 7 microseconds), and its sun shadow pass walks and draws the whole scene every frame
(5 ms against 1.4). The command-state check described under
[WebGPU performance](#webgpu-performance) is a further 5 to 6 ms a frame and saves less than
that: a tile is bundled only when nothing in it is see-through, and every tile of buildings holds
a night-window overlay, so about 80 of 365 draws came from bundles. `gpuOptimizations=0` measured
18 ms against 21 ms with it on.

## Testing the world explorer

Open [World Explorer](https://molen.dev/play/world-explorer/), then compare the same location
and settings using [`?backend=webgpu`](https://molen.dev/play/world-explorer/?backend=webgpu) and
[`?backend=webgl`](https://molen.dev/play/world-explorer/?backend=webgl). World Explorer defaults
to WebGL, as the embedded Earth view does: WebGPU currently builds node state for every new
instanced mesh, which can leave terrain preparation behind a fast aircraft despite low GPU draw
times. Explicit `?backend=auto` still negotiates WebGPU with fallback; `?backend=webgpu` pins it.
On WebGL the explorer draws the Earth view's [screen effects](earth-view.md#screen-effects) at High
and Ultra, and `?ao=0`, `?contact=0`, `?bloom=0` or `?grade=0` leaves one out for comparison.
`?reflect=1` adds the [reflections](sky.md#screen-reflections), which are off without it. On
WebGPU ambient occlusion stays off unless `?ao=1` is added. The general client/viewer default remains `auto`.
The performance HUD displays
the backend that actually rendered and any automatic fallback reason; its
`#performance-status` element also exposes `data-backend` and `data-fallback-reason` for tests.

For comparisons, keep `quality`, viewport dimensions, device-pixel ratio, camera position,
layer mode and loaded assets the same. A manual quality such as `quality=balanced` prevents
the adaptive controller from choosing different detail during a comparison. `freeze` freezes
the water animation for screenshots. World Explorer requests multisample antialiasing by default
(4x MSAA on WebGPU; context antialiasing on WebGL); pass `antialias=0` only when measuring its
cost. Allow tiles, assets and shader pipelines to warm up
before collecting frame statistics; record startup separately.

Use `renderer.createGpuTimer()` for optional asynchronous GPU timing. It returns `undefined`
when the backend or device lacks usable timestamps. Unavailable timestamps are not zero GPU
cost; CPU/frame timings remain useful. The world explorer already integrates this timer into
its adaptive-quality controller.

WebGPU is an additional rendering backend, not a guaranteed frame-rate improvement. Backend
comparisons require the same workload on real GPU hardware. Software adapters are useful for
API/shader correctness and fallback testing, but their timings do not predict hardware gains.
Keep WebGL reference screenshots pinned to `backend=webgl`; test WebGPU separately rather than
silently regenerating a backend's visual baseline from another renderer.

In the engine repository, after building, `pnpm -r test:golden` runs browser regression coverage,
including the backend suite. That suite's default launch uses explicit SwiftShader flags for portable software
execution; WebGPU cases report a skip if Chromium cannot create an adapter/device, while the
WebGL and fallback cases still run. Require WebGPU and use the browser's normal hardware
selection with these PowerShell commands:

```powershell
pnpm -r build
$env:MOLEN_REQUIRE_WEBGPU = '1'
$env:MOLEN_WEBGPU_ARGS = '[]'
$env:MOLEN_WEBGPU_CHANNEL = 'chrome'
pnpm --filter @bendyline/molen-tooling exec vitest run --config vitest.golden.config.ts test/golden/webgpu.golden.test.ts
```

`MOLEN_REQUIRE_WEBGPU=1` makes an unavailable adapter/device fail the suite and also defaults
to normal browser arguments. `MOLEN_WEBGPU_CHANNEL=chrome` selects installed Google Chrome;
omit it to use Playwright's bundled Chromium. Browser builds can have different GPU support,
so an unavailable adapter in bundled Chromium does not establish that installed Chrome lacks
WebGPU. `MOLEN_WEBGPU_ARGS` accepts a JSON array that overrides launch
flags; `[]` explicitly selects normal browser behavior. To require execution through a
software WebGPU adapter, supply
`["--enable-unsafe-webgpu","--use-webgpu-adapter=swiftshader","--use-angle=swiftshader","--enable-unsafe-swiftshader"]`
instead. The suite writes capability diagnostics with browser version, launch flags and
adapter information, so a passing run can be identified as hardware or software execution.

`MOLEN_SKIP_WEBGPU=1` does the opposite: every golden suite treats WebGPU as unavailable, so
WebGPU cases report a skip while the WebGL, fallback and node-WebGL cases still run. CI's golden
job sets it. Its CPU-only runners expose a SwiftShader WebGPU adapter but lose the device on the
world explorer's scenes, which leaves a blank canvas and "Instance dropped" errors. WebGPU coverage
therefore comes from local runs and from GPU runners with `MOLEN_REQUIRE_WEBGPU=1`. The two
switches contradict each other; with both set, the suites fail.

Earth selects terrain on the CPU on both backends. Only the opt-in single-camera
`createStaticVisibility` path uses compute culling and indirect draws.
