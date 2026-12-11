// The mirror's side of the bargain: each thing crosses once, and a frame costs what changed.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  LOD,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
} from 'three';
import { expect, test } from 'vitest';
import { Op, SceneMirror } from '../src/index.js';
import { commands, opcodes } from './engine.js';

const TARGET = { width: 64, height: 64 };
const COMMIT_ONLY = [Op.COMMIT];

function setup(): {
  scene: Scene;
  camera: PerspectiveCamera;
  mirror: SceneMirror;
  warnings: string[];
} {
  const warnings: string[] = [];
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  return {
    scene: new Scene(),
    camera,
    mirror: new SceneMirror({ onWarning: (message) => warnings.push(message), forgetAfter: 3 }),
    warnings,
  };
}

test('the first sync opens the stream and sends each resource before what uses it', () => {
  const { scene, camera, mirror } = setup();
  scene.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial()));
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([
    Op.HELLO,
    Op.VIEWPORT,
    Op.GEOMETRY,
    Op.MATERIAL,
    Op.MESH,
    Op.CAMERA,
    Op.ENVIRONMENT,
    Op.COMMIT,
  ]);
});

test('a still scene costs a commit, and a moved mesh one matrix', () => {
  const { scene, camera, mirror } = setup();
  const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  scene.add(mesh);
  mirror.sync(scene, camera, TARGET);
  const still = mirror.sync(scene, camera, TARGET);
  expect(opcodes(still)).toEqual(COMMIT_ONLY);
  expect(still.byteLength).toBe(16);
  mesh.position.x = 2;
  const moved = mirror.sync(scene, camera, TARGET);
  expect(opcodes(moved)).toEqual([Op.MESH_TRANSFORMS, Op.COMMIT]);
  // A header, a count, an id and sixteen floats, padded; then the commit.
  expect(moved.byteLength).toBe(80 + 16);
});

test('meshes that share a geometry and a material send them once', () => {
  const { scene, camera, mirror } = setup();
  const geometry = new BoxGeometry();
  const material = new MeshStandardMaterial();
  for (let i = 0; i < 3; i++) scene.add(new Mesh(geometry, material));
  const sent = opcodes(mirror.sync(scene, camera, TARGET));
  expect(sent.filter((op) => op === Op.GEOMETRY)).toHaveLength(1);
  expect(sent.filter((op) => op === Op.MATERIAL)).toHaveLength(1);
  expect(sent.filter((op) => op === Op.MESH)).toHaveLength(3);
  expect(mirror.counts).toEqual({ geometries: 1, materials: 1, textures: 0, meshes: 3 });
});

test('hiding a mesh, or anything above it, flags it and sends nothing else', () => {
  const { scene, camera, mirror } = setup();
  const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  scene.add(mesh);
  mirror.sync(scene, camera, TARGET);
  scene.visible = false;
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.MESH_FLAGS, Op.COMMIT]);
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual(COMMIT_ONLY);
  scene.visible = true;
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.MESH_FLAGS, Op.COMMIT]);
});

test('a mesh on a layer the camera does not see is not drawn, but its children are', () => {
  const { scene, camera, mirror } = setup();
  const parent = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  parent.layers.set(3);
  parent.add(new Mesh(new BoxGeometry(2, 2, 2), new MeshStandardMaterial()));
  scene.add(parent);
  const sent = opcodes(mirror.sync(scene, camera, TARGET));
  expect(sent.filter((op) => op === Op.MESH)).toHaveLength(1);
});

test('a material is sent again when a value changes, without being told', () => {
  const { scene, camera, mirror } = setup();
  const material = new MeshStandardMaterial({ color: '#ff0000' });
  scene.add(new Mesh(new BoxGeometry(), material));
  mirror.sync(scene, camera, TARGET);
  material.color.set('#00ff00');
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.MATERIAL, Op.COMMIT]);
  material.opacity = 0.5;
  material.transparent = true;
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.MATERIAL, Op.COMMIT]);
});

test('an attribute edited in place is sent as an update of the range that changed', () => {
  const { scene, camera, mirror } = setup();
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(300), 3);
  geometry.setAttribute('position', position);
  scene.add(new Mesh(geometry, new MeshBasicMaterial()));
  mirror.sync(scene, camera, TARGET);

  position.setXYZ(10, 1, 2, 3);
  position.addUpdateRange(30, 3);
  position.needsUpdate = true;
  const ranged = mirror.sync(scene, camera, TARGET);
  expect(opcodes(ranged)).toEqual([Op.GEOMETRY_UPDATE, Op.COMMIT]);
  // A header, sixteen bytes of fields and one vertex of three floats, padded.
  expect(ranged.byteLength).toBe(8 + 16 + 12 + 4 + 16);
  expect(position.updateRanges).toHaveLength(0);

  position.needsUpdate = true;
  const whole = mirror.sync(scene, camera, TARGET);
  expect(opcodes(whole)).toEqual([Op.GEOMETRY_UPDATE, Op.COMMIT]);
  expect(whole.byteLength).toBe(8 + 16 + 1200 + 16);
});

test('a geometry that grows is sent whole again under the same id', () => {
  const { scene, camera, mirror } = setup();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(9), 3));
  scene.add(new Mesh(geometry, new MeshBasicMaterial()));
  mirror.sync(scene, camera, TARGET);
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(18), 3));
  // The mesh follows, because the run of vertices it draws grew with the geometry.
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.GEOMETRY, Op.MESH, Op.COMMIT]);
  expect(mirror.counts.geometries).toBe(1);
});

test('an interleaved attribute is picked out of its buffer', () => {
  const { scene, camera, mirror } = setup();
  // Position and a normal packed side by side, as molen's building cells arrive.
  const buffer = new InterleavedBuffer(new Int16Array(4 * 8), 8);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new InterleavedBufferAttribute(buffer, 3, 0, true));
  geometry.setAttribute('normal', new InterleavedBufferAttribute(buffer, 3, 4, true));
  scene.add(new Mesh(geometry, new MeshStandardMaterial()));
  const sent = commands(mirror.sync(scene, camera, TARGET)).find(
    (command) => command.op === Op.GEOMETRY,
  );
  // Fields, two table rows, and two attributes of four vertices of three 16-bit values.
  expect(sent?.length).toBe(32 + 16 + 24 + 24);
});

test('disposing a geometry or a material frees it in the engine', () => {
  const { scene, camera, mirror } = setup();
  const geometry = new BoxGeometry();
  const material = new MeshStandardMaterial();
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);
  mirror.sync(scene, camera, TARGET);
  scene.remove(mesh);
  geometry.dispose();
  material.dispose();
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([
    Op.GEOMETRY_DISPOSE,
    Op.MATERIAL_DISPOSE,
    Op.MESH_FLAGS,
    Op.COMMIT,
  ]);
  expect(mirror.counts).toMatchObject({ geometries: 0, materials: 0 });
});

test('a mesh left unreached is freed, and sent again if it returns', () => {
  const { scene, camera, mirror } = setup();
  const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  scene.add(mesh);
  mirror.sync(scene, camera, TARGET);
  scene.remove(mesh);
  const later: number[][] = [];
  for (let i = 0; i < 5; i++) later.push(opcodes(mirror.sync(scene, camera, TARGET)));
  expect(later[0]).toEqual([Op.MESH_FLAGS, Op.COMMIT]);
  expect(later.flat()).toContain(Op.MESH_DISPOSE);
  expect(mirror.counts.meshes).toBe(0);
  scene.add(mesh);
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.MESH, Op.COMMIT]);
});

test('a level of detail is chosen before its levels are walked', () => {
  const { scene, camera, mirror } = setup();
  const lod = new LOD();
  lod.addLevel(new Mesh(new BoxGeometry(), new MeshStandardMaterial()), 0);
  lod.addLevel(new Mesh(new BoxGeometry(2, 2, 2), new MeshStandardMaterial()), 50);
  scene.add(lod);
  const near = opcodes(mirror.sync(scene, camera, TARGET));
  expect(near.filter((op) => op === Op.MESH)).toHaveLength(1);
  camera.position.z = 80;
  // The far level appears and the near one is flagged hidden.
  const far = opcodes(mirror.sync(scene, camera, TARGET));
  expect(far.filter((op) => op === Op.MESH)).toHaveLength(1);
  expect(far).toContain(Op.MESH_FLAGS);
});

test('what the engine cannot draw yet is left out and named once', () => {
  const { scene, camera, mirror, warnings } = setup();
  scene.add(new Mesh(new BoxGeometry(), new ShaderMaterial()));
  scene.add(new Mesh(new BoxGeometry(), new ShaderMaterial()));
  const sent = opcodes(mirror.sync(scene, camera, TARGET));
  mirror.sync(scene, camera, TARGET);
  expect(sent).not.toContain(Op.MATERIAL);
  expect(warnings).toEqual(['ShaderMaterial is not drawn by the GPU engine yet']);
});

test('the strongest directional light is the sun, and a change of light is sent', () => {
  const { scene, camera, mirror } = setup();
  const sun = new DirectionalLight('#ffffff', 3);
  sun.position.set(0, 10, 0);
  scene.add(sun, new DirectionalLight('#ffffff', 1));
  mirror.sync(scene, camera, TARGET);
  sun.intensity = 2;
  expect(opcodes(mirror.sync(scene, camera, TARGET))).toEqual([Op.ENVIRONMENT, Op.COMMIT]);
});
