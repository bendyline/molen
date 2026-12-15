import * as THREE from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { type CompilingWebGlRenderer, compileWebGlAsync } from '../src/three/webgl-compile';

afterEach(() => vi.useRealTimers());

/** A renderer that "builds" one program per material, linked once `link()` says so. */
function standIn(materials: THREE.Material[], parallel = true) {
  const properties = new Map<
    object,
    { currentProgram?: { program?: unknown; isReady(): boolean } }
  >();
  let linked = false;
  for (const material of materials)
    properties.set(material, { currentProgram: { program: {}, isReady: () => linked } });
  const renderer: CompilingWebGlRenderer = {
    compile: () => new Set(materials),
    // Three's `properties.get` makes a fresh, empty entry for an object it no longer knows.
    properties: { get: (object) => properties.get(object) ?? {} },
    extensions: { get: (name) => (parallel && name === 'KHR_parallel_shader_compile' ? {} : null) },
  };
  return {
    renderer,
    link: () => {
      linked = true;
    },
    /** What disposing a material does to three's properties: the entry, and its program, go. */
    dispose: (material: THREE.Material) => properties.delete(material),
    release: (material: THREE.Material) => {
      const entry = properties.get(material);
      if (entry?.currentProgram) entry.currentProgram.program = undefined;
    },
  };
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera();

it('resolves once every program has linked', async () => {
  vi.useFakeTimers();
  const materials = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
  const { renderer, link } = standIn(materials);
  let done = false;
  void compileWebGlAsync(renderer, scene, camera).then(() => {
    done = true;
  });
  await vi.advanceTimersByTimeAsync(50);
  expect(done).toBe(false);
  link();
  await vi.advanceTimersByTimeAsync(20);
  expect(done).toBe(true);
});

it('counts a material disposed while it links as done, where three threw from its timer', async () => {
  vi.useFakeTimers();
  const kept = new THREE.MeshBasicMaterial();
  const gone = new THREE.MeshBasicMaterial();
  const { renderer, link, dispose } = standIn([kept, gone]);
  let done = false;
  void compileWebGlAsync(renderer, scene, camera).then(() => {
    done = true;
  });
  await vi.advanceTimersByTimeAsync(20);
  // The view went away (the player got out of the aircraft): its material is disposed mid-poll.
  dispose(gone);
  await vi.advanceTimersByTimeAsync(20);
  expect(done).toBe(false);
  link();
  await vi.advanceTimersByTimeAsync(20);
  expect(done).toBe(true);
});

it('counts a released program as done, and waits a tick first without parallel compilation', async () => {
  vi.useFakeTimers();
  const material = new THREE.MeshBasicMaterial();
  const { renderer, release } = standIn([material], false);
  let done = false;
  void compileWebGlAsync(renderer, scene, camera).then(() => {
    done = true;
  });
  release(material);
  expect(done).toBe(false);
  await vi.advanceTimersByTimeAsync(10);
  expect(done).toBe(true);
});
