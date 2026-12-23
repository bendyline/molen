import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createInstancedPlacementLod, PlacementSetGroup } from '../../src/client/instanced-lod';
import { ModelLibrary, type PreparedModel } from '../../src/client/instanced-models';
import { ModelTexture } from '../../src/client/merged-placements';
import { createScatterMaterial } from '../../src/client/scatter-material';
import type { ScreenSpaceLodPolicy } from '../../src/client/screen-space-lod';
import { disposeWorldgenObject } from '../../src/client/upload';
import { PLACEMENT_STRIDE, type PlacementSet } from '../../src/kernel/types';

const library = new ModelLibrary({ material: createScatterMaterial() });
const REFS = ['builtin:tree.deciduous.oak', 'builtin:tree.conifer.fir'] as const;

type Models = readonly [PreparedModel, PreparedModel, PreparedModel, PreparedModel];
async function modelsOf(ref: string): Promise<Models> {
  return [
    await library.prepare(ref),
    await library.prepare(ref, true),
    await library.prepare(ref, 'distant'),
    await library.prepare(ref, 'horizon'),
  ];
}

/** `count` plants in a row along x, `size` times their model. */
function row(setId: string, count: number, size: number, z = 0): PlacementSet {
  const data = new Float32Array(count * PLACEMENT_STRIDE);
  for (let i = 0; i < count; i++)
    data.set([i * 10, 3, z, i, size, size, size, 0.5, 0.6, 0.7], i * PLACEMENT_STRIDE);
  return { setId, modelRef: setId, count, data };
}

interface Stand {
  group: PlacementSetGroup;
  sets: THREE.Object3D[];
  merged: THREE.InstancedMesh | undefined;
  policy: ScreenSpaceLodPolicy;
  /** A frame from `x` meters along the row: levels chosen as three walks the group. */
  frame(x: number): void;
  /** For each set, whether it draws itself. */
  own(): boolean[];
  batch(set: number): THREE.InstancedMesh;
}

async function stand(
  options: {
    policy?: Partial<ScreenSpaceLodPolicy>;
    origin?: readonly [number, number, number];
    sizes?: readonly [number, number];
    handover?: () => number;
  } = {},
): Promise<Stand> {
  const policy: ScreenSpaceLodPolicy = { viewportHeight: 900, maxPixelError: 2, ...options.policy };
  const group = new PlacementSetGroup();
  group.name = 'stand';
  const sizes = options.sizes ?? [1, 3];
  const sets: THREE.Object3D[] = [];
  for (const [index, ref] of REFS.entries()) {
    const set = row(ref, 4 + index, sizes[index] as number, index * 20);
    if (options.handover) set.finer = new Float32Array(set.count).fill(0.5);
    sets.push(
      createInstancedPlacementLod(set, await modelsOf(ref), {
        cellSize: Number.POSITIVE_INFINITY,
        origin: options.origin ?? [20, 0, 10],
        screenSpace: policy,
        ...(options.handover ? { handover: options.handover } : {}),
      }),
    );
  }
  group.add(...sets);
  group.mergeDistant();
  group.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
  const visit = (object: THREE.Object3D): void => {
    if (!object.visible) return;
    if ((object as THREE.LOD).isLOD) (object as THREE.LOD).update(camera);
    for (const child of object.children) visit(child);
  };
  const batch = (set: number): THREE.InstancedMesh =>
    sets[set]?.children[0]?.children[0] as THREE.InstancedMesh;
  return {
    group,
    sets,
    merged: group.children.find((child) => /:distant:/.test(child.name)) as
      | THREE.InstancedMesh
      | undefined,
    policy,
    frame: (x) => {
      camera.position.set(x, 3, 10);
      camera.updateMatrixWorld();
      visit(group);
    },
    own: () =>
      sets.map((set, i) => set.visible && set.children[0]?.visible === true && batch(i).visible),
    batch,
  };
}

const FAR = 6_000;

describe('distant plants drawn together', () => {
  it('holds a model once, expands its triangles, and refuses what it cannot draw', () => {
    const models = new ModelTexture();
    const box = new THREE.BoxGeometry(2, 2, 2);
    box.setAttribute('color', new THREE.BufferAttribute(new Float32Array(24 * 3).fill(0.25), 3));
    const plane = new THREE.PlaneGeometry(1, 1).toNonIndexed();
    const first = models.add(box) as number,
      second = models.add(plane) as number;
    expect(models.add(box)).toBe(first);
    // A name is the model's first triangle and how many it has: 12 of the box, then the plane's 2.
    expect([Math.floor(first / 128), first % 128]).toEqual([0, 12]);
    expect([Math.floor(second / 128), second % 128]).toEqual([12, 2]);
    const data = models.texture.image.data as Float32Array;
    const at = (vertex: number): number[] =>
      Array.from(data.subarray(vertex * 12, vertex * 12 + 12));
    const corner = box.index?.getX(4) as number;
    const p = box.getAttribute('position'),
      n = box.getAttribute('normal'),
      uv = box.getAttribute('uv');
    // Position and canopy (none: zero), normal and u, color and v.
    expect(at(4)).toEqual([
      ...[p.getX(corner), p.getY(corner), p.getZ(corner), 0],
      ...[n.getX(corner), n.getY(corner), n.getZ(corner), uv.getX(corner)],
      ...[0.25, 0.25, 0.25, uv.getY(corner)],
    ]);
    // Without colors a model is white.
    expect(at(36).slice(8, 11)).toEqual([1, 1, 1]);
    expect(models.add(new THREE.SphereGeometry(1, 32, 16))).toBeUndefined();
    expect(models.add(new THREE.BufferGeometry())).toBeUndefined();
    // Full, it grows and keeps what it holds.
    const before = at(4);
    const rows = models.texture.image.height;
    for (let i = 0; i < 300; i++) models.add(new THREE.BoxGeometry(1, 1, 1));
    expect(models.texture.image.height).toBeGreaterThan(rows);
    expect(Array.from((models.texture.image.data as Float32Array).subarray(48, 60))).toEqual(
      before,
    );
    models.dispose();
  });

  it('draws the sets far enough for their distant level in one draw, nearest handover first', async () => {
    const s = await stand();
    const merged = s.merged as THREE.InstancedMesh;
    const [small, large] = [s.batch(0), s.batch(1)];
    // One buffer: each set draws its run of it, the merged batch from its start.
    const data = (mesh: THREE.InstancedMesh): unknown =>
      (mesh.instanceMatrix as unknown as THREE.InterleavedBufferAttribute).data;
    expect(data(small)).toBe(data(merged));
    expect(data(large)).toBe(data(merged));
    s.frame(FAR);
    expect(s.own()).toEqual([false, false]);
    expect(s.sets.map((set) => set.visible)).toEqual([false, false]);
    expect([merged.visible, merged.count]).toEqual([true, 9]);
    expect([merged.castShadow, merged.receiveShadow]).toEqual([false, false]);
    // Coming in, the larger plants (their detail shows from farther) leave first, and at no
    // frame is a set drawn neither way.
    const seen = new Set<string>();
    for (let x = FAR; x >= 30; x *= 0.985) {
      s.frame(x);
      const joined = merged.visible ? merged.count : 0;
      const [a, b] = s.own();
      expect(a === true || joined >= 4, `small set from ${x}`).toBe(true);
      expect(b === true || joined === 9, `large set from ${x}`).toBe(true);
      seen.add(`${a}/${b}/${joined}`);
    }
    // Together; the large ones handing over, then on their own; then the small ones.
    expect([...seen]).toEqual([
      'false/false/9',
      'false/true/9',
      'false/true/4',
      'true/true/4',
      'true/true/0',
    ]);
    expect([s.batch(0).castShadow, s.batch(1).castShadow]).toEqual([true, true]);
    // And back out.
    for (let x = 30; x <= FAR; x *= 1.02) {
      s.frame(x);
      const joined = merged.visible ? merged.count : 0;
      const [a, b] = s.own();
      expect(a === true || joined >= 4, `small set from ${x}`).toBe(true);
      expect(b === true || joined === 9, `large set from ${x}`).toBe(true);
    }
    expect(s.own()).toEqual([false, false]);
    // Out there they are the horizon models; nearer the distant ones: another reading of the
    // names, the same instances.
    const horizon = merged.geometry;
    s.frame(2_600);
    expect([merged.visible, merged.count]).toEqual([true, 9]);
    expect(merged.geometry).not.toBe(horizon);
    expect(merged.geometry.drawRange.count).toBeGreaterThan(horizon.drawRange.count);
    disposeWorldgenObject(s.group);
  });

  it('keeps drawing sets that a renderer still preparing their batches holds back', async () => {
    const s = await stand();
    const merged = s.merged as THREE.InstancedMesh;
    s.frame(FAR);
    for (let i = 0; i < 4; i++) {
      s.frame(60);
      expect([merged.visible, merged.count]).toEqual([true, 9]);
      // As the renderer's guard does after an update that showed them.
      for (const set of s.sets) set.visible = false;
    }
    s.frame(60);
    s.frame(60);
    expect(s.own()).toEqual([true, true]);
    expect(merged.visible).toBe(false);
    // The other way: the sets stay until the merged batch does.
    for (let i = 0; i < 4; i++) {
      s.frame(FAR);
      expect(s.own()).toEqual([true, true]);
      merged.visible = false;
    }
    s.frame(FAR);
    s.frame(FAR);
    expect(s.own()).toEqual([false, false]);
    expect(merged.visible).toBe(true);
    disposeWorldgenObject(s.group);
  });

  it('leaves sets apart on request, while distant plants cast, and for an orthographic view', async () => {
    const s = await stand();
    const merged = s.merged as THREE.InstancedMesh;
    const settle = (): void => {
      for (let i = 0; i < 3; i++) s.frame(FAR);
    };
    for (const change of [{ mergeDistant: false }, { distantShadows: true }]) {
      settle();
      expect(s.own()).toEqual([false, false]);
      Object.assign(s.policy, change);
      settle();
      expect(s.own()).toEqual([true, true]);
      expect(merged.visible).toBe(false);
      Object.assign(s.policy, { mergeDistant: true, distantShadows: false });
    }
    disposeWorldgenObject(s.group);
    // Sets placed about different points have no buffer to share; nor has a lone one.
    const apart = new PlacementSetGroup();
    const models = await modelsOf(REFS[0]);
    const options = { cellSize: Number.POSITIVE_INFINITY, screenSpace: s.policy };
    apart.add(createInstancedPlacementLod(row('a', 3, 1), models, options));
    apart.add(createInstancedPlacementLod(row('b', 5, 1, 90), models, options));
    apart.mergeDistant();
    expect(apart.children).toHaveLength(2);
    disposeWorldgenObject(apart);
  });

  it('moves the plants it draws as their sets would, and frees its buffers', async () => {
    let progress = 0;
    const s = await stand({ handover: () => progress });
    const merged = s.merged as THREE.InstancedMesh;
    s.frame(FAR);
    const matrix = new THREE.Matrix4();
    const width = (mesh: THREE.InstancedMesh, index: number): number => {
      mesh.getMatrixAt(index, matrix);
      return matrix.getMaxScaleOnAxis();
    };
    const [a, b] = [width(merged, 0), width(merged, 8)];
    expect([a, b]).toEqual([expect.closeTo(1, 5), expect.closeTo(3, 5)]);
    const version = merged.instanceMatrix.version;
    progress = 1;
    for (let i = 0; i < 20; i++) s.frame(FAR);
    expect(s.own()).toEqual([false, false]);
    expect(merged.instanceMatrix.version).toBeGreaterThan(version);
    expect(width(merged, 8)).toBeLessThan(b * 0.8);
    expect(width(s.batch(1), 4)).toBe(width(merged, 8));
    // Its own buffers go with it; the corners every merged batch shares do not.
    const freed: string[][] = [];
    for (const geometry of (
      merged as unknown as { batchGeometries(): THREE.BufferGeometry[] }
    ).batchGeometries())
      geometry.addEventListener('dispose', () => freed.push(Object.keys(geometry.attributes)));
    merged.dispose();
    expect(freed.length).toBeGreaterThan(0);
    for (const names of freed) {
      expect(names).toContain('placedModel');
      expect(names).not.toContain('position');
    }
    disposeWorldgenObject(s.group);
  });

  it('reads vertices from the texture under the names the material already uses', async () => {
    const s = await stand();
    const material = (s.merged as THREE.InstancedMesh).material as THREE.Material;
    const shader = {
      uniforms: {} as Record<string, unknown>,
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    };
    material.onBeforeCompile(
      shader as unknown as THREE.WebGLProgramParametersWithUniforms,
      {} as THREE.WebGLRenderer,
    );
    expect(shader.uniforms.worldgenDistantModels).toBeDefined();
    expect(shader.vertexShader).toMatch(/void main\(\) \{\s*fetchModel\(\);/);
    for (const name of ['position', 'normal', 'uv', 'color', 'canopy'])
      expect(shader.vertexShader).toMatch(new RegExp(`#define ${name} fetched`));
    expect(material.defines).toHaveProperty('WORLDGEN_FETCHED_MODELS');
    expect(material.customProgramCacheKey()).not.toBe(
      (s.batch(0).material as THREE.Material).customProgramCacheKey(),
    );
    // Three shades a geometry without normals flat, whatever the shader reads.
    expect((s.merged as THREE.InstancedMesh).geometry.getAttribute('normal')).toBeDefined();
    disposeWorldgenObject(s.group);
  });
});
