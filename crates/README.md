# The molen GPU engine

A renderer written in Rust on [wgpu](https://wgpu.rs). It draws a molen scene with Metal, Vulkan or
Direct3D 12 in a native app. It is a second way to draw what molen's three.js client draws today,
meant for hosts where the browser's own renderer is too heavy: a phone's web view first.

This is the engine repository's native code. Nothing here is published yet, and no molen package
depends on it.

## How it fits

molen's world is built in TypeScript, as three.js objects. That does not change. The engine never
sees JavaScript or three.js; it reads a **scene stream**, a binary description of what to draw.

```text
molen in TypeScript (worldgen, streaming, simulation)
  builds a three.js scene graph, as today
        |
   SceneMirror            packages/gpu: walks the scene each frame, writes what changed
        |
   scene stream           bytes: geometry, textures, materials, meshes, camera, light
        |
   molen-gpu              crates/molen-gpu: keeps the scene on the GPU and draws it
```

Three.js stays the vocabulary for describing a scene, so the code that builds terrain, buildings
and vehicles is shared by both renderers. What differs is who draws:

- In a browser, and in Electron, three.js's WebGLRenderer or WebGPURenderer, as now.
- In a phone app built on a web view (Capacitor), the mirror runs in the web view and the stream
  crosses to this engine in the app's own process, which draws into a native view under the page.
- With no web view at all, the same TypeScript runs in an embedded JavaScript engine and hands
  the stream to this engine in the same process.

Drawing a browser page with this engine, built for WebAssembly, is not planned. The core does
compile for `wasm32-unknown-unknown`, but in a page three.js already draws its own scene graph
well, and a WebAssembly renderer would put a layer of calls between each draw and the browser's
GPU interface and keep a second copy of every buffer in memory that cannot shrink. The one
thing it would buy is a single set of shaders for web and native. That was weighed in December
2026 and set aside.

A stream is self-contained and can be saved to a file, so a recorded scene is also a test fixture
and a way to work on the engine with no JavaScript running.

## Crates

| Crate | What it is |
| --- | --- |
| `molen-gpu` | The core: stream decoding (`protocol.rs`), the retained scene and renderer (`engine.rs`), shaders (`shaders/`). It opens no window; a host gives it a device and a view to draw into. |
| `molen-gpu-shot` | A command-line tool that draws a recorded stream to a PNG with no window. The tests use it. |

## Build and test

Rust comes from [rustup](https://rustup.rs). The pinned crate versions are in `Cargo.lock`.

```sh
cd crates
cargo build --release          # the core and the headless tool
cargo test                     # stream decoding, vertex formats, shader validation
cargo clippy --all-targets     # lints; the code is formatted with cargo fmt
```

The core also builds for the phones it is meant for first:

```sh
rustup target add aarch64-apple-ios aarch64-apple-ios-sim
cargo build --release -p molen-gpu --target aarch64-apple-ios
cargo build --release -p molen-gpu --target aarch64-apple-ios-sim
```

These are compile checks: no host app runs the engine on a phone yet.

The tests that draw pictures live with the mirror, in `packages/gpu`:

```sh
pnpm --filter @bendyline/molen-gpu test:unit     # mirror tests, and engine tests once the tool is built
pnpm --filter @bendyline/molen-gpu test:golden   # the same scene in three.js and in the engine, compared
```

Engine tests skip themselves where `molen-gpu-shot` has not been built, so a checkout without
Rust still passes. Pictures worth looking at are written to `.artifacts/gpu/`.

To draw a stream by hand:

```sh
crates/target/release/molen-gpu-shot scene.stream out.png --width 1280 --height 720
```

## The scene stream

A stream is a run of commands. Each has an 8-byte header (`u16` opcode, `u16` reserved, `u32`
payload length) and a payload padded to 8 bytes; numbers are little-endian. The host owns every
id, and a command that names an existing id replaces that resource, so one command creates and
updates. A `Commit` marks a complete state.

| Opcode | Command | What it carries |
| --- | --- | --- |
| `0x01` | Hello | Magic and version; opens a stream |
| `0x02` | Commit | The frame's time; everything before it is one consistent state |
| `0x03` | Viewport | The picture's size in pixels |
| `0x10` | Geometry | Vertex attributes (position, normal, uv, color) in any of five component types, an optional index, a bounding sphere |
| `0x11` | GeometryUpdate | New bytes for part of one attribute or of the index |
| `0x20` | Texture | An RGBA8 image, its color space, wrap and filter |
| `0x30` | Material | Kind (unlit or standard), flags, base color, emissive, roughness, metalness, alpha test, base color texture |
| `0x40` | Mesh | A geometry, a matrix, flags, and one or more draws (a range and a material each) |
| `0x41` | MeshTransforms | New matrices for many meshes |
| `0x42` | MeshFlags | New flags (visibility, shadows) for many meshes |
| `0x44` | Instances | A matrix and an optional color per instance of a mesh |
| `0x50` | Camera | View and projection matrices, as doubles |
| `0x51` | Environment | Sun, sky and ground light, ambient light, fog, clear color, tone mapping, exposure |
| `0x12` `0x21` `0x31` `0x43` | Dispose | Free a geometry, texture, material or mesh |

Each payload's exact layout is documented on `Command` in `molen-gpu/src/protocol.rs`. The writer
is `packages/gpu/src/protocol.ts`. The two are kept in step by hand: change one, change the other,
and bump `VERSION` in both.

## Looking the same as three.js

The mesh shader (`shaders/mesh.wgsl`) is a port of three.js r184's WebGLRenderer path, step for
step: its GGX specular terms, Lambert diffuse over pi, hemisphere light, ACES filmic fit, sRGB
encoding after tone mapping, and fog mixed last in display space. The target is a format without
sRGB encoding, so blending and multisample resolve also happen on encoded values, as they do in a
browser canvas.

`packages/gpu/test/golden/parity.golden.test.ts` holds it to that: one scene drawn by three.js in
a browser and by this engine, compared pixel by pixel. In December 2026 the mean difference was
0.13 of 255 levels, with 0.5% of pixels (triangle edges) more than 12 levels apart.

One known difference: three.js r184 reads the split-sum specular terms from a lookup texture, and
this engine uses the analytic fit three.js used before it.

## What is drawn, and what is not yet

Drawn: indexed and non-indexed triangle meshes; instanced meshes with instance colors; packed and
interleaved attributes (16-bit positions, 8-bit normals and colors); several materials per mesh;
unlit and standard materials with vertex colors, a base color texture, alpha test, alpha and
additive blending, either or both sides, flat shading; one sun, hemisphere and ambient light;
linear and exponential fog; tone mapping; 4x multisampling; reversed float depth; frustum culling.

Not yet: shadows; environment reflections; skinned meshes (drawn in their rest pose); lines,
points and sprites; normal, roughness and emissive maps; compressed textures; point and spot
lights; molen's own materials (terrain ground, pavement, water, scatter, signs, clouds, sky, snow,
street lamps); AgX tone mapping (takes the ACES curve).
