# @bendyline/molen-gpu

The TypeScript side of the molen GPU engine: a mirror that forwards a three.js scene graph to the
Rust renderer in [`crates/`](https://github.com/bendyline/molen/tree/main/crates) as a binary
scene stream.

This package is private to the engine repository and is not published. It has no effect on any
other molen package yet.

## What it does

molen builds its world as three.js objects. `SceneMirror` treats that scene as a description: once
a frame it walks the scene as a renderer would (visibility, layers, level-of-detail updates) and
writes the commands that bring the engine up to date. Geometry and textures cross once. A moved
mesh costs one matrix. A frame in which nothing changed is 16 bytes.

```ts
import { SceneMirror } from '@bendyline/molen-gpu';
import { ACESFilmicToneMapping } from 'three';

const mirror = new SceneMirror({ toneMapping: ACESFilmicToneMapping, exposure: 1 });

function frame(time: number) {
  const bytes = mirror.sync(scene, camera, { width, height }, time);
  engine.apply(bytes); // however this host reaches the engine
}
```

The bytes must reach the engine whole and in order. How they travel depends on the host: a
message to the app's own process in a phone app built on a web view, a direct call where the
JavaScript engine is embedded in the app, a file in tests.

Tone mapping and exposure are renderer settings in three.js, so they are options of the mirror.
Everything else comes from the scene: `scene.background`, `scene.fog`, the strongest
`DirectionalLight` (the sun), a `HemisphereLight` and any `AmbientLight`.

## What crosses

| three.js | Stream |
| --- | --- |
| `BufferGeometry` | `position`, `normal`, `uv` and `color`, as stored: floats, or packed and interleaved integers. An attribute edited in place is sent as an update of its `updateRanges`. |
| `MeshStandardMaterial`, `MeshPhysicalMaterial` | The standard kind. Lambert and Phong materials are drawn as fully rough. |
| `MeshBasicMaterial` | The unlit kind. |
| `Texture` as `map` | RGBA8 texels, read from a `DataTexture` or, in a page, from a decoded image. |
| `Mesh`, `InstancedMesh` | A mesh with its world matrix, one draw per material group, and instance matrices and colors. |
| `LOD` and subclasses | Updated before their levels are walked, so only the chosen level is visible. |

Materials are compared every frame, because a three.js material does not announce a change of
color or opacity. Disposing a geometry, material or texture frees it in the engine. A mesh the
walk has not reached for `forgetAfter` frames (default 300) is freed too, and sent again if it
returns.

Anything the engine cannot draw yet is left out and named once through `onWarning`.

## Tests

In the engine repository:

```sh
pnpm --filter @bendyline/molen-gpu test:unit
pnpm --filter @bendyline/molen-gpu test:golden
```

`test/mirror.test.ts` checks what each kind of change costs in the stream and needs no engine. The
rest draw pictures with `molen-gpu-shot` and skip themselves until it is built (`cargo build
--release` in `crates/`):

- `test/engine.test.ts` reads pixels back: colors, lighting against three.js's arithmetic, fog,
  depth, blending, textures, instances, packed attributes.
- `test/worldgen.test.ts` generates a street with `@bendyline/molen-worldgen` and draws it through
  the worldgen client's own three.js objects, unchanged.
- `test/golden/parity.golden.test.ts` draws one scene with three.js's WebGLRenderer in a browser
  and with the engine, and compares the pictures.

`test/bare.test.ts` guards the reason three.js can stay the scene graph in a host with no browser:
it bundles three.js, the mirror and a scene into one script and runs it in an empty V8 context
with a tripwire on every host global, then in whichever bare engines the machine has: macOS's
JavaScriptCore with its JIT off, and QuickJS (`qjs` on the path). The scene-graph half of
three.js reads two globals, each behind a guard (`window` and its developer tools), and needs
neither. Both engines produce the stream Node does, byte for byte.

An interpreter is slower, though. Mirroring a still scene of 5,000 meshes on an Apple M5 Max in
December 2026 took 0.44 ms a frame in JavaScriptCore with its JIT, 6.0 ms without it, and 8.4 ms
in QuickJS 2026-06-04.

Pictures are kept under `.artifacts/gpu/`.

## What a frame costs

`scripts/bench.mjs` times one scene of many separate meshes: the mirror in JavaScript, the engine
drawing natively, and three ways of drawing it in a browser on the same GPU. The third browser
row is a hand-written loop on the WebGPU API itself, issuing the same commands per mesh as the
engine: not a renderer, but a measure of what the browser's WebGPU costs with nothing on it.

```sh
pnpm --filter @bendyline/molen-gpu build
node packages/gpu/scripts/bench.mjs 5000            # this machine, Chromium
node packages/gpu/scripts/bench.mjs --device 5000   # a phone or emulator, over adb
```

With `--device` the page is served on port 8765 for a browser or web view on the device to open;
it runs by itself and posts back what it measured. The engine is run there too if it has been
built for Android (`cargo build --release -p molen-gpu-shot --target aarch64-linux-android`).

On an Apple M5 Max in December 2026, for 5,000 meshes and 5,000 draws, per frame:

| | Time on the calling thread |
| --- | --- |
| Mirror, nothing changed | 0.5 ms, of which about 0.3 ms is three.js recomposing its own matrices |
| Mirror, every mesh moved | 1.1 ms and 332 KiB of stream |
| Engine, drawing (Metal) | 0.8 to 0.9 ms |
| three.js WebGLRenderer in Chromium | 2.5 ms |
| three.js WebGPURenderer in Chromium | 3.5 to 4.5 ms |
| The WebGPU API alone in Chromium, hand-written | 0.75 to 0.9 ms |

The engine is not faster than the browser's own WebGPU: a lean loop in page JavaScript matches
it. What both beat is three.js's renderer, by about three times on WebGL and four to five on
WebGPU. The engine's draw cost comes from being a small renderer made for one job, and its other
two advantages are where it runs: off the page's thread, and outside the web view's memory.

On a phone the picture changes. A Samsung Galaxy S20 FE (Snapdragon 865, Adreno 650, Android 13)
in December 2026, with the page in Android System WebView 158, as a Capacitor app runs it:

| | 1,000 meshes | 5,000 meshes |
| --- | --- | --- |
| Mirror in the web view, nothing changed | 0.3 ms | 1.4 ms |
| Mirror in the web view, every mesh moved | 0.7 ms | 3.3 ms |
| Engine, drawing (Vulkan), on its own thread | 3.4 ms | 9.7 ms |
| three.js WebGLRenderer, on the page | 5.5 ms | 32 ms |
| three.js WebGPURenderer, on the page | 3.5 ms | 15 ms |
| The WebGPU API alone, hand-written, on the page | 0.5 ms | 4.4 ms |
| The same, until the GPU had finished | 3.0 ms | 8.5 ms |

three.js on WebGL costs about 6 microseconds a draw on that phone's page thread, twelve times
what it costs on the desktop, and its WebGPU renderer about half that. With the engine drawing,
the page keeps only the mirror. The browser's own WebGPU, which this web view has, again does as
well as the engine when nothing sits on top of it. The engine's picture was the same as the one
drawn with Metal to within 0.02 of a level. Chrome 158 on the phone gave the same figures.

An Android 17 emulator on the M5 Max gave no useful timings (its Vulkan and OpenGL ES are
translated on the host) and its web view had no WebGPU adapter; it showed only that the engine
runs there and draws the same picture.

The scene is deliberately plain: one geometry, eight materials, no shadows. It measures the cost
of a draw, not of molen's materials, which the engine does not have yet.
