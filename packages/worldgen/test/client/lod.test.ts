import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createInstancedPlacementLod, PlacementSetGroup } from '../../src/client/instanced-lod';
import { ModelLibrary, type PreparedModel } from '../../src/client/instanced-models';
import {
  createScatterMaterialAsync,
  scatterDistantShadowTerm,
} from '../../src/client/scatter-material';
import { disposeWorldgenObject } from '../../src/client/upload';
import { PLACEMENT_STRIDE, type PlacementSet } from '../../src/kernel/types';

/** The level geometry a batch draws: an instance batch wraps it with its own instance buffers. */
const shown = (mesh: THREE.InstancedMesh): THREE.BufferGeometry =>
  (mesh as THREE.InstancedMesh & { sourceGeometry?: THREE.BufferGeometry }).sourceGeometry ??
  mesh.geometry;

describe('camera-distance instance LOD', () => {
  it('preserves placement transforms and tint, reduces distant triangles, and survives rebasing', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.deciduous.oak';
    const fine = await library.prepare(ref);
    const medium = await library.prepare(ref, true);
    const distant = await library.prepare(ref, 'distant');
    expect(distant.geometry.getAttribute('position').count).toBeLessThan(
      fine.geometry.getAttribute('position').count / 10,
    );
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: ref,
      count: 2,
      data: new Float32Array([
        10, 5, 10, 0.7, 1, 2, 1, 0.3, 0.4, 0.5, 1020, 8, 10, 0, 1, 1, 1, 1, 1, 1,
      ]),
    };
    const copy = set.data.slice();
    const root = createInstancedPlacementLod(set, [fine, medium, distant]);
    expect(root.children).toHaveLength(2);
    const lod = root.children[0] as THREE.LOD;
    expect(lod.levels).toHaveLength(3);
    const near = lod.levels[0]?.object as THREE.InstancedMesh;
    const far = lod.levels[2]?.object as THREE.InstancedMesh;
    // A tree with coarser levels stays solid for walk and flight collision.
    expect(near.userData.walkIgnore).toBeUndefined();
    expect(far.instanceMatrix).toBe(near.instanceMatrix);
    expect(far.instanceColor).toBe(near.instanceColor);
    root.updateMatrixWorld(true);
    const transform = new THREE.Matrix4();
    near.getMatrixAt(0, transform);
    transform.premultiply(near.matrixWorld);
    expect(
      new THREE.Vector3().setFromMatrixPosition(transform).distanceTo(new THREE.Vector3(10, 5, 10)),
    ).toBeLessThan(1e-5);
    expect(set.data).toEqual(copy);
    expect(set.data.length).toBe(2 * PLACEMENT_STRIDE);

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 10000);
    camera.position.copy(lod.position);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(near.visible).toBe(true);
    camera.position.x += 2000;
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(near.visible).toBe(false);
    expect(far.visible).toBe(true);
    const farTriangles = (distant.geometry.getAttribute('position').count / 3) * far.count;
    expect(farTriangles).toBe(20);

    // Moving just inside the nominal threshold keeps the far level until the hysteresis band.
    const threshold = lod.levels[2]?.distance as number;
    camera.position.copy(lod.position).add(new THREE.Vector3(threshold * 0.95, 0, 0));
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(far.visible).toBe(true);
    root.position.x -= 9_000_000;
    camera.position.x -= 9_000_000;
    root.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(far.visible).toBe(true);

    // Spatial cells can be independently rejected by the view frustum.
    camera.position.set(-9_000_000, 20, 10);
    camera.lookAt(-9_000_000 + 10, 5, 10);
    camera.far = 200;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const frustum = new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    expect(frustum.intersectsObject(near)).toBe(true);
    expect(
      frustum.intersectsObject(
        (root.children[1] as THREE.LOD).levels[0]?.object as THREE.InstancedMesh,
      ),
    ).toBe(false);
    disposeWorldgenObject(root);
    library.dispose();
  });

  it('keeps every placement in one batch with an infinite cell size', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.deciduous.oak';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
    ] as const;
    // Placements on both sides of the origin and far apart would otherwise span several cells.
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: ref,
      count: 3,
      data: new Float32Array([
        -3, 0, -2, 0, 1, 1, 1, 1, 1, 1, 1020, 0, 10, 0, 1, 1, 1, 1, 1, 1, 400, 0, 2000, 0, 1, 1, 1,
        1, 1, 1,
      ]),
    };
    const root = createInstancedPlacementLod(set, models, { cellSize: Number.POSITIVE_INFINITY });
    expect(root.children).toHaveLength(1);
    expect(((root.children[0] as THREE.LOD).levels[0]?.object as THREE.InstancedMesh).count).toBe(
      3,
    );
    expect(() => createInstancedPlacementLod(set, models, { cellSize: Number.NaN })).toThrow();
    expect(() => createInstancedPlacementLod(set, models, { cellSize: 0 })).toThrow();
    disposeWorldgenObject(root);
    library.dispose();
  });

  it('switches one instanced mesh between shared level geometries, by the view camera only', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.deciduous.oak';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
    ] as const;
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: ref,
      count: 2,
      data: new Float32Array([10, 5, 10, 0, 1, 1, 1, 1, 1, 1, 30, 5, 10, 0, 1, 1, 1, 1, 1, 1]),
    };
    const policy = { viewportHeight: 900, maxPixelError: 2 };
    const root = createInstancedPlacementLod(set, models, {
      cellSize: Number.POSITIVE_INFINITY,
      screenSpace: policy,
    });
    const lod = root.children[0] as THREE.LOD;
    // One mesh, so WebGPU builds one node program for the set instead of one per level.
    const meshes: THREE.InstancedMesh[] = [];
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) meshes.push(o as THREE.InstancedMesh);
    });
    expect(meshes).toHaveLength(1);
    const mesh = meshes[0] as THREE.InstancedMesh;
    mesh.castShadow = true;
    root.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    camera.position.copy(lod.position).add(new THREE.Vector3(0, 10, 0));
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(shown(mesh)).toBe(models[0].geometry);
    expect(lod.getCurrentLevel()).toBe(0);
    camera.position.x += 50_000;
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(shown(mesh)).toBe(models[2].geometry);
    expect(mesh.castShadow).toBe(false);
    // A shadow pass's orthographic camera does not reselect while the view camera is active.
    const shadow = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    shadow.position.copy(lod.position);
    shadow.updateMatrixWorld();
    lod.update(shadow);
    expect(shown(mesh)).toBe(models[2].geometry);
    camera.position.copy(lod.position);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(shown(mesh)).toBe(models[0].geometry);
    expect(mesh.castShadow).toBe(true);
    disposeWorldgenObject(root);
    library.dispose();
  });

  it('hands a conifer to its horizon cone by the horizon budget, not the relaxed one', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.conifer.fir';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
      await library.prepare(ref, 'horizon'),
    ] as const;
    expect(new Set(models.map((model) => model.geometry)).size).toBe(4);
    const set: PlacementSet = {
      setId: 'firs',
      modelRef: ref,
      count: 1,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1]),
    };
    // A host flying high relaxes the general budget fourfold and keeps the horizon one.
    const policy: { viewportHeight: number; maxPixelError: number; horizonPixelError?: number } = {
      viewportHeight: 1080,
      maxPixelError: 10,
      horizonPixelError: 2.5,
    };
    const root = createInstancedPlacementLod(set, models, {
      cellSize: Number.POSITIVE_INFINITY,
      screenSpace: policy,
    });
    const lod = root.children[0] as THREE.LOD;
    let mesh: THREE.InstancedMesh | undefined;
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) mesh = o as THREE.InstancedMesh;
    });
    if (mesh === undefined) throw new Error('no batch');
    mesh.castShadow = true;
    root.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    const from = (meters: number): THREE.BufferGeometry => {
      camera.position.copy(lod.position).add(new THREE.Vector3(meters, 0, 0));
      camera.updateMatrixWorld();
      lod.update(camera);
      return shown(mesh as THREE.InstancedMesh);
    };
    // The skirted far model out to about 930 m (2.5 m of error at 2.5 pixels), where the relaxed
    // budget alone would have drawn the cone from about 230 m.
    expect(from(600)).toBe(models[2].geometry);
    expect(mesh.castShadow).toBe(false);
    expect(from(2_000)).toBe(models[3].geometry);
    expect(mesh.castShadow).toBe(false);
    expect(from(600)).toBe(models[2].geometry);
    delete policy.horizonPixelError;
    expect(from(600)).toBe(models[3].geometry);
    expect(from(5)).toBe(models[0].geometry);
    expect(mesh.castShadow).toBe(true);
    disposeWorldgenObject(root);
    library.dispose();
  });

  it('measures detail distance to a wide batch from its bounds, not its bounding sphere', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.deciduous.oak';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
    ] as const;
    // Two trees 1.2 km apart: the batch's sphere reaches about 600 m above the ground.
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: ref,
      count: 2,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1200, 0, 0, 0, 1, 1, 1, 1, 1, 1]),
    };
    const root = createInstancedPlacementLod(set, models, {
      cellSize: Number.POSITIVE_INFINITY,
      screenSpace: { viewportHeight: 900, maxPixelError: 2 },
    });
    const lod = root.children[0] as THREE.LOD;
    root.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    // Standing among the trees keeps near detail across the whole batch.
    camera.position.copy(lod.position).add(new THREE.Vector3(0, 2, 0));
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(0);
    // 400 m overhead is inside the sphere but far above every tree.
    camera.position.copy(lod.position).add(new THREE.Vector3(0, 400, 0));
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(1);
    disposeWorldgenObject(root);
    library.dispose();
  });

  it('hides a batch of small props once they span too few pixels, with hysteresis', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.deciduous.oak';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
    ] as const;
    const set: PlacementSet = {
      setId: 'props',
      modelRef: ref,
      count: 1,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1]),
    };
    const make = (vanishPixels?: number) =>
      createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: { viewportHeight: 900, maxPixelError: 2 },
        ...(vanishPixels !== undefined ? { vanishPixels } : {}),
      });
    const root = make(1.5);
    const plain = make();
    const lod = root.children[0] as THREE.LOD;
    const mesh = lod.children[0] as THREE.InstancedMesh;
    const plainLod = plain.children[0] as THREE.LOD;
    root.updateMatrixWorld(true);
    plain.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 1_000_000);
    const at = (distance: number) => {
      camera.position.set(distance, 2, 0);
      camera.updateMatrixWorld();
      lod.update(camera);
      plainLod.update(camera);
    };
    models[0].geometry.computeBoundingSphere();
    const size = 2 * (models[0].geometry.boundingSphere?.radius ?? 0);
    const focal = 900 / (2 * Math.tan(Math.PI / 6));
    const vanishAt = (size * focal) / 1.5;
    at(vanishAt * 0.9);
    expect(mesh.visible).toBe(true);
    at(vanishAt * 1.1);
    expect(mesh.visible).toBe(false);
    // Within the 15% hysteresis it stays hidden; nearer, it returns.
    at(vanishAt * 0.9);
    expect(mesh.visible).toBe(false);
    at(vanishAt * 0.8);
    expect(mesh.visible).toBe(true);
    // Without the option a batch draws at any distance.
    at(vanishAt * 10);
    expect((plainLod.children[0] as THREE.InstancedMesh).visible).toBe(true);
    disposeWorldgenObject(root);
    disposeWorldgenObject(plain);
    library.dispose();
  });

  it('chooses again only once the camera could have reached a handover, with the same result', async () => {
    const library = new ModelLibrary();
    const ref = 'builtin:tree.conifer.fir';
    const models = [
      await library.prepare(ref),
      await library.prepare(ref, true),
      await library.prepare(ref, 'distant'),
      await library.prepare(ref, 'horizon'),
    ] as const;
    const set: PlacementSet = {
      setId: 'firs',
      modelRef: ref,
      count: 2,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 40, 0, 10, 0, 1, 1, 1, 1, 1, 1]),
    };
    // One batch follows the flight as a frame loop would; its twin measures at every step.
    const policies = [0, 1].map(() => ({
      viewportHeight: 1080,
      maxPixelError: 2,
      horizonPixelError: 2,
    }));
    const roots = policies.map((screenSpace) =>
      createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace,
        vanishPixels: 1.5,
      }),
    );
    const [lod, twin] = roots.map((root) => {
      root.updateMatrixWorld(true);
      return root.children[0] as THREE.LOD;
    }) as [THREE.LOD, THREE.LOD];
    let measured = 0;
    const scale = lod.matrixWorld.getMaxScaleOnAxis.bind(lod.matrixWorld);
    lod.matrixWorld.getMaxScaleOnAxis = () => {
      measured++;
      return scale();
    };
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    const levels = new Set<number>();
    let steps = 0;
    // Past the batch at 30 m and out again, 5 m a frame, the budget swinging as a host's does
    // with height above the ground.
    for (let x = -4_000; x <= 4_000; x += 5) {
      const budget = 2 + 3 * (1 + Math.sin(x / 300));
      for (const policy of policies) policy.maxPixelError = budget;
      camera.position.set(x, 60, 30);
      camera.updateMatrixWorld();
      lod.update(camera);
      (twin as unknown as { slack: number }).slack = 0;
      twin.update(camera);
      steps++;
      expect(lod.getCurrentLevel(), `level at ${x} m`).toBe(twin.getCurrentLevel());
      expect(lod.children[0]?.visible, `shown at ${x} m`).toBe(twin.children[0]?.visible);
      levels.add(lod.getCurrentLevel());
    }
    // Every level was shown on the way, and most frames measured nothing.
    expect(levels.size).toBe(4);
    expect(measured).toBeLessThan(steps / 3);
    // Standing still measures nothing more, and a changed budget alone still decides.
    const settle = (budget: number): void => {
      for (const policy of policies) policy.maxPixelError = budget;
      lod.update(camera);
      (twin as unknown as { slack: number }).slack = 0;
      twin.update(camera);
    };
    camera.position.set(80, 60, 30);
    camera.updateMatrixWorld();
    settle(2);
    measured = 0;
    settle(2);
    expect(measured).toBe(0);
    const before = lod.getCurrentLevel();
    settle(40);
    expect(measured).toBe(1);
    expect(lod.getCurrentLevel()).toBeGreaterThan(before);
    expect(lod.getCurrentLevel()).toBe(twin.getCurrentLevel());
    for (const root of roots) disposeWorldgenObject(root);
    library.dispose();
  });

  it('bounds a spread set to a grid of batches', () => {
    const material = new THREE.MeshStandardMaterial();
    const model: PreparedModel = {
      ref: 'plant',
      geometry: new THREE.BoxGeometry(1, 1, 1),
      material,
      bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1)),
      builtin: false,
    };
    // Sixteen plants spread over 1.5 km, far past a two-by-two grid of 100 m cells.
    const data = new Float32Array(16 * PLACEMENT_STRIDE);
    for (let i = 0; i < 16; i++)
      data.set(
        [(i % 4) * 500, 0, Math.floor(i / 4) * 500, 0, 1, 1, 1, 1, 1, 1],
        i * PLACEMENT_STRIDE,
      );
    const set: PlacementSet = { setId: 'plants', modelRef: 'plant', count: 16, data };
    const root = createInstancedPlacementLod(set, [model, model, model], {
      cellSize: 100,
      cellGrid: { cellsPerAxis: 2 },
      screenSpace: { viewportHeight: 900, maxPixelError: 2 },
    });
    expect(root.children).toHaveLength(4);
    root.matrixAutoUpdate = false;
    root.updateMatrixWorld(true);
    const child = root.children[0] as THREE.Object3D;
    const old = child.matrixWorld.elements[12] as number;
    let updates = 0;
    const update = child.updateMatrixWorld.bind(child);
    child.updateMatrixWorld = (force) => {
      updates++;
      update(force);
    };
    root.updateMatrixWorld();
    expect(updates).toBe(0);
    child.position.x += 4;
    child.updateMatrix();
    root.updateMatrixWorld();
    expect(child.matrixWorld.elements[12]).toBeCloseTo(old + 4);
    root.position.x += 500;
    root.updateMatrix();
    root.updateMatrixWorld();
    expect(child.matrixWorld.elements[12]).toBeCloseTo(old + 504);
    const dynamic = new THREE.Group();
    child.add(dynamic);
    root.updateMatrixWorld();
    dynamic.position.x = 7;
    root.updateMatrixWorld();
    expect(dynamic.matrixWorld.elements[12]).toBeCloseTo(old + 511);
    child.remove(dynamic);
    material.dispose();
  });

  it('leaves a set out of the scene walks while none of its batches can draw, drawing the same', () => {
    const material = new THREE.MeshStandardMaterial();
    const cover: PreparedModel = {
      ref: 'fern',
      geometry: new THREE.BoxGeometry(1, 1, 1),
      material,
      bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1)),
      builtin: false,
    };
    // Near detail only: nothing to draw at its coarser levels.
    const nothing: PreparedModel = {
      ...cover,
      geometry: new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(0), 3),
      ),
    };
    // Four patches 300 m apart, one to a batch.
    const data = new Float32Array(4 * PLACEMENT_STRIDE);
    for (let i = 0; i < 4; i++)
      data.set(
        [(i % 2) * 300, 0, Math.floor(i / 2) * 300, 0, 1, 1, 1, 1, 1, 1],
        i * PLACEMENT_STRIDE,
      );
    const set: PlacementSet = { setId: 'ferns', modelRef: 'fern', count: 4, data };
    const policy = { viewportHeight: 900, maxPixelError: 2 };
    const make = (models: readonly [PreparedModel, PreparedModel, PreparedModel]) =>
      createInstancedPlacementLod(set, models, {
        cellSize: 150,
        cellGrid: { cellsPerAxis: 2 },
        screenSpace: policy,
      });
    const root = make([cover, nothing, nothing]) as THREE.LOD;
    // The same set with every batch choosing for itself each frame, as before.
    const twin = make([cover, nothing, nothing]);
    const trees = make([cover, cover, cover]) as THREE.LOD;
    // And in a group that settles its sets before three visits them, beside a set of trees.
    const hosted = make([cover, nothing, nothing]);
    const host = new PlacementSetGroup();
    host.add(hosted, make([cover, cover, cover]));
    expect(root.isLOD).toBe(true);
    expect(root.children).toHaveLength(4);
    for (const object of [root, twin, trees, host]) object.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    // As three gathers a frame: a level of detail is updated before its children are visited.
    const walk = (objects: readonly THREE.Object3D[]): number => {
      let visited = 0;
      const visit = (object: THREE.Object3D): void => {
        if (!object.visible) return;
        visited++;
        const lod = object as THREE.LOD;
        if (lod.isLOD && lod.autoUpdate) lod.update(camera);
        for (const child of object.children) visit(child);
      };
      for (const object of objects) visit(object);
      return visited;
    };
    const drawn = (object: THREE.Object3D): boolean[] =>
      object.children.map(
        (cell) => object.visible && cell.visible && cell.children[0]?.visible === true,
      );
    const frame = (x: number, z = 150): { own: number; others: number; grouped: number } => {
      camera.position.set(x, 2, z);
      camera.updateMatrixWorld();
      const own = walk([root]);
      const others = walk(twin.children);
      const grouped = walk([host]);
      expect(drawn(root), `drawn from ${x}, ${z}`).toEqual(drawn(twin));
      expect(drawn(hosted), `drawn in a group from ${x}, ${z}`).toEqual(drawn(twin));
      return { own, others, grouped };
    };
    // At one patch every batch is in the walk, and that patch draws. (The group: itself, the
    // set likewise, and the trees' set with its four batches and their meshes.)
    expect(frame(0, 0)).toEqual({ own: 1 + 4 + 1, others: 4 + 1, grouped: 1 + 6 + 9 });
    expect(drawn(root)).toEqual([true, false, false, false]);
    // Past the reach of all four (0.65 of the first handover: about 114 m at this budget) only
    // the set itself is visited, and in a group not even that; the batches on their own were
    // each still visited.
    expect(frame(-700)).toEqual({ own: 1, others: 4, grouped: 1 + 9 });
    expect(drawn(root)).toEqual([false, false, false, false]);
    expect(hosted.visible).toBe(false);
    // In and out along several lines, with the budget swinging as a host's does with height: what
    // draws is what the batches would have chosen at every step.
    for (const z of [150, -40, 420]) {
      for (let x = -700; x <= 1_000; x += 3) {
        policy.maxPixelError = 2 + 1.5 * (1 + Math.sin(x / 130));
        frame(x, z);
      }
      for (let x = 1_000; x >= -700; x -= 7) frame(x, z);
    }
    policy.maxPixelError = 2;
    // A move of the whole set (a floating-origin rebase) while its batches are out of the walk
    // reaches them when they return.
    expect(frame(-700).own).toBe(1);
    for (const object of [root, twin, host]) {
      object.position.x = 5_000;
      object.updateMatrixWorld();
    }
    for (const within of [root, hosted]) {
      const cell = within.children[0] as THREE.Object3D;
      expect(cell.matrixWorld.elements[12]).toBeCloseTo(cell.position.x, 6);
    }
    expect(frame(5_000, 0)).toEqual({ own: 1 + 4 + 1, others: 4 + 1, grouped: 1 + 6 + 9 });
    for (const within of [root, hosted]) {
      const cell = within.children[0] as THREE.Object3D;
      expect(cell.matrixWorld.elements[12]).toBeCloseTo(5_000 + cell.position.x, 6);
      expect(cell.children[0]?.matrixWorld.elements[12]).toBeCloseTo(5_000 + cell.position.x, 6);
    }
    // An orthographic view hides nothing by distance: the batches return to choose for it.
    expect(frame(-700 + 5_000).own).toBe(1);
    const ortho = new THREE.OrthographicCamera(-100, 100, 100, -100, 0.1, 10_000);
    ortho.updateMatrixWorld();
    const now = performance.now();
    const clock = vi.spyOn(performance, 'now').mockReturnValue(now + 100);
    root.update(ortho);
    expect(root.children.every((child) => !child.visible)).toBe(true);
    clock.mockReturnValue(now + 1_000);
    root.update(ortho);
    expect(root.children.every((child) => child.visible)).toBe(true);
    clock.mockRestore();
    // Trees draw at every distance: their set never leaves the walk.
    camera.position.set(-50_000, 2, 150);
    camera.updateMatrixWorld();
    expect(walk([trees])).toBe(1 + 4 + 4);
    material.dispose();
  });

  it('draws a level without leaf cards with an opaque twin of an alpha-tested material', () => {
    const material = new THREE.MeshStandardMaterial({ alphaTest: 0.5, alphaToCoverage: true });
    const model = (u: number, size: number): PreparedModel => {
      const geometry = new THREE.BoxGeometry(size, size, size);
      const uv = geometry.getAttribute('uv') as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, i === 0 ? u : 0.97, 0.5);
      return {
        ref: 'plant',
        geometry,
        material,
        bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1)),
        builtin: false,
      };
    };
    // Near and medium carry a card (a vertex left of the atlas's solid block); far does not.
    const models = [model(0.2, 2), model(0.2, 1.5), model(0.97, 1)] as const;
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: 'plant',
      count: 1,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1]),
    };
    const root = createInstancedPlacementLod(set, models, {
      cellSize: Number.POSITIVE_INFINITY,
      screenSpace: { viewportHeight: 900, maxPixelError: 2 },
    });
    const lod = root.children[0] as THREE.LOD;
    const mesh = lod.children[0] as THREE.InstancedMesh;
    root.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    camera.position.set(0, 2, 10);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(0);
    expect(mesh.material).toBe(material);
    camera.position.set(0, 2, 20_000);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(2);
    const opaque = mesh.material as THREE.MeshStandardMaterial;
    expect(opaque).not.toBe(material);
    expect(opaque.alphaTest).toBe(0);
    expect(opaque.alphaToCoverage).toBe(false);
    // Coming back restores the card material.
    camera.position.set(0, 2, 10);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(mesh.material).toBe(material);
    // A renderer prepares both materials, and the switch holds a level until its is ready.
    expect(mesh.userData.materialVariants).toEqual([material, opaque]);
    let twinReady = false;
    const asked: THREE.Material[] = [];
    mesh.userData.materialReady = (candidate: THREE.Material): boolean => {
      asked.push(candidate);
      return candidate !== opaque || twinReady;
    };
    camera.position.set(0, 2, 20_000);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(0);
    expect(mesh.material).toBe(material);
    expect(asked).toEqual([opaque]);
    // Asked again each frame, even with the camera still, until the twin is ready.
    lod.update(camera);
    expect(asked).toEqual([opaque, opaque]);
    twinReady = true;
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(2);
    expect(mesh.material).toBe(opaque);
    disposeWorldgenObject(root);
    material.dispose();
  });

  describe('leaf cards in dense stands', () => {
    const material = new THREE.MeshStandardMaterial({ alphaTest: 0.5, alphaToCoverage: true });
    /** A box model; with `cards`, one vertex samples the leaf atlas (left of its solid block). */
    const model = (cards: boolean, size: number): PreparedModel => {
      const geometry = new THREE.BoxGeometry(size, size, size);
      const uv = geometry.getAttribute('uv') as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, cards && i === 0 ? 0.2 : 0.97, 0.5);
      return {
        ref: 'plant',
        geometry,
        material,
        bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1)),
        builtin: false,
      };
    };
    // Near and medium draw cards; far does not.
    const models = [model(true, 2), model(true, 1.5), model(false, 1)] as const;
    /** `side` x `side` plants `spacing` meters apart, each `scale` times the model. */
    const grid = (side: number, spacing: number, scale: number): PlacementSet => {
      const data = new Float32Array(side * side * PLACEMENT_STRIDE);
      for (let i = 0; i < side * side; i++)
        data.set(
          [
            (i % side) * spacing,
            0,
            Math.floor(i / side) * spacing,
            0,
            scale,
            scale,
            scale,
            1,
            1,
            1,
          ],
          i * PLACEMENT_STRIDE,
        );
      return { setId: 'stand', modelRef: 'plant', count: side * side, data };
    };
    const policy = { viewportHeight: 900, maxPixelError: 2 };
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    const batches = (root: THREE.Object3D): THREE.InstancedMesh[] => {
      const found: THREE.InstancedMesh[] = [];
      root.traverse((object) => {
        if ((object as THREE.InstancedMesh).isInstancedMesh)
          found.push(object as THREE.InstancedMesh);
      });
      return found;
    };

    it('chooses card detail by cells of a wide batch within reach, and draws it whole beyond', () => {
      // 400 small plants 30 m apart: one batch 570 m across, open ground between them.
      const set = grid(20, 30, 1);
      const root = createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
        detailCells: { size: 150 },
      });
      const lod = root.children[0] as THREE.LOD;
      const mesh = lod.children[0] as THREE.InstancedMesh;
      const holder = lod.children[1] as THREE.Object3D;
      // 16 cells of 25 plants: the same plants again, in the batch's own frame.
      const parts = holder.children as THREE.LOD[];
      expect(parts).toHaveLength(16);
      const partMeshes = parts.map((part) => part.children[0] as THREE.InstancedMesh);
      expect(partMeshes.map((part) => part.count)).toEqual(new Array(16).fill(25));
      expect(partMeshes.every((part) => part.instanceMatrix !== mesh.instanceMatrix)).toBe(true);
      root.updateMatrixWorld(true);
      const world = new Set<string>();
      const matrix = new THREE.Matrix4();
      const at = new THREE.Vector3();
      for (const part of partMeshes)
        for (let i = 0; i < part.count; i++) {
          part.getMatrixAt(i, matrix);
          at.setFromMatrixPosition(matrix.premultiply(part.matrixWorld));
          world.add(`${Math.round(at.x)},${Math.round(at.z)}`);
        }
      expect(world.size).toBe(400);
      expect(world.has('0,0') && world.has('570,570') && world.has('300,90')).toBe(true);

      // Far away the batch is one draw at its level without cards, and the cells are out of it.
      camera.position.set(285, 20_000, 285);
      camera.updateMatrixWorld();
      lod.update(camera);
      expect(lod.getCurrentLevel()).toBe(2);
      expect(mesh.visible).toBe(true);
      expect(holder.visible).toBe(false);
      expect(shown(mesh)).toBe(models[2].geometry);

      // A divided stand may have dozens of dormant descendants. Keep
      // rebases correct while skipping their ordinary hidden walks.
      const part = partMeshes[0] as THREE.InstancedMesh;
      root.matrixAutoUpdate = false; // As frozen by the terrain stream.
      const walk = vi.spyOn(part, 'updateMatrixWorld');
      root.updateMatrixWorld();
      expect(walk).not.toHaveBeenCalled();
      root.updateMatrixWorld(true);
      expect(walk).toHaveBeenCalledOnce();
      walk.mockClear();

      // At one corner the whole batch would be near detail (it is measured from its nearest
      // point): 400 crowns with cards. Its cells choose instead, as three updates them after it.
      camera.position.set(0, 3, 0);
      camera.updateMatrixWorld();
      lod.update(camera);
      expect(lod.getCurrentLevel()).toBe(0);
      expect(holder.visible).toBe(true);
      expect(walk).toHaveBeenCalledOnce();
      walk.mockRestore();
      // The batch gives way only to cells that stay shown: a renderer still preparing them hides
      // them again after the update. Until then it is drawn as it was, not at their level.
      for (let frame = 0; frame < 3; frame++) {
        expect(mesh.visible).toBe(true);
        expect(shown(mesh)).toBe(models[2].geometry);
        holder.visible = false;
        lod.update(camera);
        expect(holder.visible).toBe(true);
      }
      lod.update(camera);
      expect(mesh.visible).toBe(false);
      expect(holder.visible).toBe(true);
      for (const part of parts) part.update(camera);
      const levels = parts.map((part) => part.getCurrentLevel());
      const plantsAt = (level: number): number =>
        partMeshes.reduce(
          (sum, part, index) => sum + (levels[index] === level && part.visible ? part.count : 0),
          0,
        );
      // Near detail reaches 44 m here and medium 195 m: the corner cell, the cells round it,
      // and the rest at the level without cards, drawn with the opaque twin.
      expect(plantsAt(0)).toBe(25);
      expect(plantsAt(1)).toBeGreaterThan(0);
      expect(plantsAt(1)).toBeLessThan(150);
      expect(plantsAt(0) + plantsAt(1) + plantsAt(2)).toBe(400);
      const farthest = partMeshes[levels.lastIndexOf(2)] as THREE.InstancedMesh;
      expect(shown(farthest)).toBe(models[2].geometry);
      expect((farthest.material as THREE.Material).alphaTest).toBe(0);
      // Cells are batches like any other to a host: collision flags and prepared materials.
      expect(partMeshes[0]?.userData.materialVariants).toEqual(mesh.userData.materialVariants);

      // Without the option, and for a batch too small to divide, one mesh as before.
      const whole = createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
      });
      expect(batches(whole)).toHaveLength(1);
      const few = createInstancedPlacementLod(grid(5, 100, 1), models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
        detailCells: { size: 150 },
      });
      expect(batches(few)).toHaveLength(1);
      // A model with no card level has nothing to divide for.
      const solid = createInstancedPlacementLod(
        set,
        [model(false, 2), model(false, 1.5), model(false, 1)],
        { cellSize: Number.POSITIVE_INFINITY, screenSpace: policy, detailCells: { size: 150 } },
      );
      expect(batches(solid)).toHaveLength(1);
      for (const object of [root, whole, few, solid]) disposeWorldgenObject(object);
    });

    it('eases widened plants to their finer size as the handover nears, cells and all', () => {
      // 400 plants twice the model; every other one widened 2.2 times where the finer tier
      // widens it 1.41 times.
      const set = grid(20, 30, 2);
      const share = Math.SQRT2 / 2.2;
      set.finer = new Float32Array(set.count).map((_, i) => (i % 2 === 0 ? share : 1));
      let progress = 0;
      const root = createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
        detailCells: { size: 150 },
        handover: () => progress,
      });
      const lod = root.children[0] as THREE.LOD;
      const mesh = lod.children[0] as THREE.InstancedMesh;
      const parts = (lod.children[1] as THREE.Object3D).children.map(
        (part) => part.children[0] as THREE.InstancedMesh,
      );
      expect(parts.length).toBeGreaterThan(1);
      const placed = Array.from(mesh.instanceMatrix.array);
      root.updateMatrixWorld(true);
      camera.position.set(285, 3_000, 285);
      camera.updateMatrixWorld();
      const matrix = new THREE.Matrix4();
      const scale = (batch: THREE.InstancedMesh, index: number): THREE.Vector3 => {
        const size = new THREE.Vector3();
        batch.getMatrixAt(index, matrix);
        matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), size);
        return size;
      };
      // Once drawn, a change in progress is crossed over a few frames.
      const settle = (): void => {
        for (let frame = 0; frame < 24; frame++) lod.update(camera);
      };
      // Far short of the handover: as placed, and nothing uploaded again.
      const version = mesh.instanceMatrix.version;
      progress = 0.4;
      settle();
      expect(Array.from(mesh.instanceMatrix.array)).toEqual(placed);
      expect(mesh.instanceMatrix.version).toBe(version);
      // Partway the widened plants are narrower; the rest keep their size.
      progress = 0.7;
      settle();
      expect(mesh.instanceMatrix.version).toBeGreaterThan(version);
      expect(scale(mesh, 0).x).toBeLessThan(2 * 0.95);
      expect(scale(mesh, 0).x).toBeGreaterThan(2 * share * 1.05);
      expect(scale(mesh, 1).x).toBeCloseTo(2, 5);
      // A jump to the handover (a tile budget freeing room) does not snap them in one frame.
      const before = scale(mesh, 0).x;
      progress = 1;
      lod.update(camera);
      expect(scale(mesh, 0).x).toBeLessThan(before);
      expect(scale(mesh, 0).x).toBeGreaterThan(before * share ** (3 / 24));
      // By the handover each is its finer size, the height by the square root, in its place.
      settle();
      const eased = scale(mesh, 0);
      expect(eased.x).toBeCloseTo(2 * share, 5);
      expect(eased.z).toBeCloseTo(2 * share, 5);
      expect(eased.y).toBeCloseTo(2 * Math.sqrt(share), 5);
      expect(scale(mesh, 1).x).toBeCloseTo(2, 5);
      for (let i = 0; i < set.count; i++)
        for (const k of [12, 13, 14])
          expect(mesh.instanceMatrix.array[i * 16 + k]).toBe(placed[i * 16 + k]);
      // The cells drawn in its place near the camera carry the same matrices.
      const byPlace = new Map<string, number[]>();
      for (let i = 0; i < set.count; i++) {
        const own = Array.from(mesh.instanceMatrix.array.slice(i * 16, i * 16 + 16));
        byPlace.set(`${own[12]},${own[14]}`, own);
      }
      for (const part of parts)
        for (let i = 0; i < part.count; i++) {
          const own = Array.from(part.instanceMatrix.array.slice(i * 16, i * 16 + 16));
          expect(own).toEqual(byPlace.get(`${own[12]},${own[14]}`));
        }
      // Backing away restores them exactly.
      progress = 0;
      settle();
      expect(Array.from(mesh.instanceMatrix.array)).toEqual(placed);
      disposeWorldgenObject(root);
      // A batch first drawn at the handover starts at its finer size: none is seen shrinking.
      const late = createInstancedPlacementLod(set, models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
        handover: () => 1,
      });
      const lateLod = late.children[0] as THREE.LOD;
      late.updateMatrixWorld(true);
      lateLod.update(camera);
      expect(scale(lateLod.children[0] as THREE.InstancedMesh, 0).x).toBeCloseTo(2 * share, 5);
      disposeWorldgenObject(late);
    });

    it('hands closed canopy to its level without cards sooner than open ground', () => {
      // The same 24 m crowns (the model twelve times over): 100 m apart they cover 4% of their
      // ground, 20 m apart they overlap.
      const open = createInstancedPlacementLod(grid(20, 100, 12), models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
      });
      const closed = createInstancedPlacementLod(grid(20, 20, 12), models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
      });
      const level = (root: THREE.Object3D, above: number): number => {
        const lod = root.children[0] as THREE.LOD;
        root.updateMatrixWorld(true);
        // Over the middle of the stand, `above` meters over its crowns (12 m up from the roots).
        const bounds = new THREE.Box3().setFromObject(lod.children[0] as THREE.Object3D);
        camera.position.set(
          (bounds.min.x + bounds.max.x) / 2,
          12 + above,
          (bounds.min.z + bounds.max.z) / 2,
        );
        camera.updateMatrixWorld();
        lod.update(camera);
        return lod.getCurrentLevel();
      };
      // Open ground keeps near detail to about 525 m and medium to 2.3 km at this scale.
      expect(level(open, 400)).toBe(0);
      expect(level(open, 1500)).toBe(1);
      expect(level(open, 3000)).toBe(2);
      // Closed canopy (cover 1.1 here) keeps under half of that reach, and all of its detail
      // close by.
      expect(level(closed, 100)).toBe(0);
      expect(level(closed, 400)).toBe(1);
      expect(level(closed, 1500)).toBe(2);
      // A few crowns standing together are not a canopy: a hectare at least is measured.
      const clump = createInstancedPlacementLod(grid(2, 20, 12), models, {
        cellSize: Number.POSITIVE_INFINITY,
        screenSpace: policy,
      });
      expect(level(clump, 400)).toBe(0);
      for (const object of [open, closed, clump]) disposeWorldgenObject(object);
      material.dispose();
    });
  });

  it('draws the distant level of a node material without shadow lookups, keeping the flag', async () => {
    const material = await createScatterMaterialAsync('webgpu');
    const model = (size: number): PreparedModel => ({
      ref: 'plant',
      geometry: new THREE.BoxGeometry(size, size, size),
      material,
      bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1)),
      builtin: false,
    });
    const set: PlacementSet = {
      setId: 'forest',
      modelRef: 'plant',
      count: 1,
      data: new Float32Array([0, 0, 0, 0, 1, 1, 1, 1, 1, 1]),
    };
    const root = createInstancedPlacementLod(set, [model(2), model(1.5), model(1)], {
      cellSize: Number.POSITIVE_INFINITY,
      screenSpace: { viewportHeight: 900, maxPixelError: 2 },
    });
    const lod = root.children[0] as THREE.LOD;
    const mesh = lod.children[0] as THREE.InstancedMesh;
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    root.updateMatrixWorld(true);
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 100_000);
    camera.position.set(0, 2, 20_000);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(2);
    const distant = mesh.material as THREE.Material & { receivedShadowNode?: () => unknown };
    expect(distant).not.toBe(material);
    expect(distant.receivedShadowNode?.()).toBe(scatterDistantShadowTerm(material));
    // Shaders are built for the flag, so it stays; the distant level still casts nothing.
    expect(mesh.receiveShadow).toBe(true);
    expect(mesh.castShadow).toBe(false);
    expect(mesh.userData.materialVariants).toContain(distant);
    // Unless the host's shadow map can afford every tree in range: then it casts as the near
    // levels do, and still reads no shadow itself.
    const policy = (lod as THREE.LOD & { policy: { distantShadows?: boolean } }).policy;
    policy.distantShadows = true;
    lod.update(camera);
    expect(mesh.castShadow).toBe(true);
    expect(mesh.material).toBe(distant);
    policy.distantShadows = false;
    lod.update(camera);
    expect(mesh.castShadow).toBe(false);
    disposeWorldgenObject(root);
    material.dispose();
  });
});
