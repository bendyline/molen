// The page side of the benchmark: one scene drawn three ways in the browser.
//
//   - three.js's WebGLRenderer, which is what molen's Earth view uses by default;
//   - three.js's WebGPURenderer;
//   - a hand-written loop on the WebGPU API itself, issuing the same commands per mesh as the
//     native engine does. It is not a renderer anyone would ship; it shows what the browser's
//     WebGPU costs with nothing on top of it.
//
// Each reports `renderMs`, the page's own time per frame, and `frameMs`, the time per frame
// until the GPU had finished them all. `benchMirror` times the scene mirror in this page's own
// JavaScript engine: the part of a frame that stays in a web view when the native engine draws.
import { SceneMirror } from '@bendyline/molen-gpu';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { BENCH_SIZE, benchScene } from './bench-scene.js';

const WARM_UP = 50;

window.benchMirror = (count, frames) => {
  const { scene, camera, meshes } = benchScene(count);
  const mirror = new SceneMirror({ onWarning: () => {} });
  mirror.sync(scene, camera, BENCH_SIZE);
  for (let i = 0; i < WARM_UP; i++) mirror.sync(scene, camera, BENCH_SIZE);
  let started = performance.now();
  for (let i = 0; i < frames; i++) mirror.sync(scene, camera, BENCH_SIZE);
  const stillMs = (performance.now() - started) / frames;
  started = performance.now();
  for (let i = 0; i < frames; i++) {
    for (const mesh of meshes) mesh.position.y = Math.sin(i * 0.1 + mesh.position.x) * 0.2;
    mirror.sync(scene, camera, BENCH_SIZE);
  }
  return { stillMs, movingMs: (performance.now() - started) / frames, agent: navigator.userAgent };
};

window.benchWebGL = (count, frames) => {
  const { scene, camera } = benchScene(count);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(BENCH_SIZE.width, BENCH_SIZE.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.append(renderer.domElement);
  const gl = renderer.getContext();
  for (let i = 0; i < WARM_UP; i++) renderer.render(scene, camera);
  gl.finish();
  const started = performance.now();
  for (let i = 0; i < frames; i++) renderer.render(scene, camera);
  const rendered = performance.now();
  gl.finish();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    renderMs: (rendered - started) / frames,
    frameMs: (performance.now() - started) / frames,
    calls: renderer.info.render.calls,
    gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown',
  };
};

window.benchThreeWebGPU = async (count, frames) => {
  if (!navigator.gpu) return { error: 'this browser has no WebGPU' };
  const { scene, camera } = benchScene(count);
  const renderer = new WebGPURenderer({ antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(BENCH_SIZE.width, BENCH_SIZE.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.append(renderer.domElement);
  await renderer.init();
  const device = renderer.backend.device;
  if (!device) return { error: 'three.js fell back from WebGPU' };
  await renderer.compileAsync(scene, camera);
  for (let i = 0; i < WARM_UP; i++) renderer.render(scene, camera);
  await device.queue.onSubmittedWorkDone();
  const started = performance.now();
  for (let i = 0; i < frames; i++) renderer.render(scene, camera);
  const rendered = performance.now();
  await device.queue.onSubmittedWorkDone();
  return {
    renderMs: (rendered - started) / frames,
    frameMs: (performance.now() - started) / frames,
    // Every mesh in this scene is one draw; three.js's own counter here counts something else.
    calls: count,
  };
};

const RAW_SHADER = /* wgsl */ `
struct Globals { view_proj: mat4x4f, sun: vec4f }
struct Material { color: vec4f }
struct Draw { model: mat4x4f }
@group(0) @binding(0) var<uniform> globals: Globals;
@group(1) @binding(0) var<uniform> material: Material;
@group(2) @binding(0) var<uniform> draw: Draw;
struct Varyings { @builtin(position) clip: vec4f, @location(0) normal: vec3f }
@vertex fn vertex(@location(0) position: vec3f, @location(1) normal: vec3f) -> Varyings {
  var out: Varyings;
  out.clip = globals.view_proj * draw.model * vec4f(position, 1.0);
  out.normal = (draw.model * vec4f(normal, 0.0)).xyz;
  return out;
}
@fragment fn fragment(in: Varyings) -> @location(0) vec4f {
  let lit = max(dot(normalize(in.normal), globals.sun.xyz), 0.0);
  return vec4f(material.color.rgb * (0.3 + lit), 1.0);
}`;

window.benchRawWebGPU = async (count, frames) => {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return { error: 'this browser has no WebGPU adapter' };
  const device = await adapter.requestDevice();
  const { scene, camera, meshes } = benchScene(count);
  camera.coordinateSystem = THREE.WebGPUCoordinateSystem;
  camera.updateProjectionMatrix();
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();

  const buffer = (data, usage) => {
    const made = device.createBuffer({
      size: (data.byteLength + 3) & ~3,
      usage,
      mappedAtCreation: true,
    });
    new Uint8Array(made.getMappedRange()).set(
      new Uint8Array(data.buffer, data.byteOffset, data.byteLength),
    );
    made.unmap();
    return made;
  };
  const box = meshes[0].geometry;
  const positions = buffer(box.getAttribute('position').array, GPUBufferUsage.VERTEX);
  const normals = buffer(box.getAttribute('normal').array, GPUBufferUsage.VERTEX);
  const indices = buffer(box.getIndex().array, GPUBufferUsage.INDEX);

  const uniform = (dynamic) => ({
    binding: 0,
    visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
    buffer: { type: 'uniform', hasDynamicOffset: dynamic },
  });
  const layouts = [false, false, true].map((dynamic) =>
    device.createBindGroupLayout({ entries: [uniform(dynamic)] }),
  );
  const module = device.createShaderModule({ code: RAW_SHADER });
  const format = 'rgba8unorm';
  const pipeline = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: layouts }),
    vertex: {
      module,
      entryPoint: 'vertex',
      buffers: [0, 1].map((shaderLocation) => ({
        arrayStride: 12,
        attributes: [{ shaderLocation, offset: 0, format: 'float32x3' }],
      })),
    },
    fragment: { module, entryPoint: 'fragment', targets: [{ format }] },
    primitive: { cullMode: 'back' },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    multisample: { count: 4 },
  });

  const globals = new Float32Array(20);
  globals.set(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .elements,
  );
  globals.set(new THREE.Vector3(-1, 2, 1).normalize().toArray(), 16);
  const group = (layout, made, size) =>
    device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: made, size } }] });
  const globalsGroup = group(layouts[0], buffer(globals, GPUBufferUsage.UNIFORM), 80);

  // Meshes in material order, as a renderer sorts them: eight material changes a frame.
  const materials = [...new Set(meshes.map((mesh) => mesh.material))];
  const materialGroups = materials.map((material) =>
    group(
      layouts[1],
      buffer(
        new Float32Array([material.color.r, material.color.g, material.color.b, 1]),
        GPUBufferUsage.UNIFORM,
      ),
      16,
    ),
  );
  const ordered = [...meshes].sort(
    (a, b) => materials.indexOf(a.material) - materials.indexOf(b.material),
  );
  const materialOf = Uint32Array.from(ordered, (mesh) => materials.indexOf(mesh.material));
  // One model matrix per mesh, 256 bytes apart, reached with a dynamic offset.
  const models = new Float32Array(count * 64);
  for (let i = 0; i < count; i++) models.set(ordered[i].matrixWorld.elements, i * 64);
  const drawGroup = group(layouts[2], buffer(models, GPUBufferUsage.UNIFORM), 64);

  const texture = (sampleCount, textureFormat) =>
    device.createTexture({
      size: [BENCH_SIZE.width, BENCH_SIZE.height],
      sampleCount,
      format: textureFormat,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | (sampleCount === 1 ? GPUTextureUsage.COPY_SRC : 0),
    });
  const color = texture(4, format).createView();
  const resolved = texture(1, format);
  const resolve = resolved.createView();
  const depth = texture(4, 'depth24plus').createView();
  const offset = new Uint32Array(1);
  const frame = () => {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: color,
          resolveTarget: resolve,
          loadOp: 'clear',
          storeOp: 'discard',
          clearValue: [0.6, 0.75, 0.9, 1],
        },
      ],
      depthStencilAttachment: {
        view: depth,
        depthClearValue: 1,
        depthLoadOp: 'clear',
        depthStoreOp: 'discard',
      },
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, globalsGroup);
    pass.setVertexBuffer(0, positions);
    pass.setVertexBuffer(1, normals);
    pass.setIndexBuffer(indices, 'uint16');
    let bound = -1;
    for (let i = 0; i < count; i++) {
      if (materialOf[i] !== bound) {
        bound = materialOf[i];
        pass.setBindGroup(1, materialGroups[bound]);
      }
      offset[0] = i * 256;
      pass.setBindGroup(2, drawGroup, offset, 0, 1);
      pass.drawIndexed(36);
    }
    pass.end();
    device.queue.submit([encoder.finish()]);
  };
  // A fast loop proves nothing if the commands were refused: check a frame for validation
  // errors, and read the picture back to see that the boxes are in it.
  device.pushErrorScope('validation');
  frame();
  const refused = await device.popErrorScope();
  if (refused) return { error: `WebGPU refused the frame: ${refused.message}` };
  const row = Math.ceil((BENCH_SIZE.width * 4) / 256) * 256;
  const read = device.createBuffer({
    size: row * BENCH_SIZE.height,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });
  const copy = device.createCommandEncoder();
  copy.copyTextureToBuffer({ texture: resolved }, { buffer: read, bytesPerRow: row }, [
    BENCH_SIZE.width,
    BENCH_SIZE.height,
  ]);
  device.queue.submit([copy.finish()]);
  await read.mapAsync(GPUMapMode.READ);
  const pixels = new Uint8Array(read.getMappedRange());
  let drawn = 0;
  for (let y = 0; y < BENCH_SIZE.height; y += 4)
    for (let x = 0; x < BENCH_SIZE.width; x += 4) {
      const i = y * row + x * 4;
      // The clear color is (153, 191, 230).
      if (
        Math.abs(pixels[i] - 153) + Math.abs(pixels[i + 1] - 191) + Math.abs(pixels[i + 2] - 230) >
        12
      )
        drawn++;
    }
  const covered = drawn / ((BENCH_SIZE.width / 4) * (BENCH_SIZE.height / 4));
  read.unmap();

  for (let i = 0; i < WARM_UP; i++) frame();
  await device.queue.onSubmittedWorkDone();
  const started = performance.now();
  for (let i = 0; i < frames; i++) frame();
  const rendered = performance.now();
  await device.queue.onSubmittedWorkDone();
  return {
    covered,
    renderMs: (rendered - started) / frames,
    frameMs: (performance.now() - started) / frames,
    calls: count,
    gpu: adapter.info ? `${adapter.info.vendor} ${adapter.info.architecture}` : 'unknown',
  };
};

window.pageReady = true;

// Opened with `?auto=<meshes>`, on a phone say, the page runs everything by itself and posts
// what it measured to the server that served it.
const query = new URLSearchParams(location.search);
if (query.has('auto')) {
  const count = Number(query.get('auto')) || 5000;
  const frames = Number(query.get('frames')) || 120;
  const results = {};
  const status = document.body.appendChild(document.createElement('p'));
  for (const name of ['benchMirror', 'benchWebGL', 'benchThreeWebGPU', 'benchRawWebGPU']) {
    status.textContent = `${name}...`;
    // Let the page paint the line above before the benchmark holds the thread.
    await new Promise((resolve) => setTimeout(resolve, 50));
    try {
      results[name] = await Promise.race([
        window[name](count, frames),
        new Promise((resolve) =>
          setTimeout(() => resolve({ error: 'gave up after 3 minutes' }), 180_000),
        ),
      ]);
    } catch (error) {
      results[name] = { error: String(error) };
    }
    for (const canvas of document.querySelectorAll('canvas')) canvas.remove();
  }
  await fetch('/result', {
    method: 'POST',
    body: JSON.stringify({ count, frames, agent: navigator.userAgent, results }),
  });
  status.textContent = 'done';
}
