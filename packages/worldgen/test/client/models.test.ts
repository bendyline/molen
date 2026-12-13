import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import {
  CONTAINER_PAINTS,
  containerStackMaterial,
  TIER_OVER_WIDTH,
} from '../../src/client/container-stacks';
import {
  boxWallsGeometry,
  buildingBoxGeometry,
  createInstancedPlacements,
  flatRoofGeometry,
  standInWallMaterial,
  unitBoxGeometry,
} from '../../src/client/instanced-box';
import { createInstancedPlacementLod } from '../../src/client/instanced-lod';
import { ModelLibrary, mergeSceneGeometry } from '../../src/client/instanced-models';
import type { PlantPreset } from '../../src/kernel/plant-types';
import { PLACEMENT_STRIDE, type PlacementSet } from '../../src/kernel/types';

const FIR = new URL(
  '../../../../content/entities/assets/tree/conifer/fir/model.glb',
  import.meta.url,
);

async function loadGlb(specifier: URL): Promise<THREE.Group> {
  const bytes = await readFile(specifier);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const gltf = await new GLTFLoader().parseAsync(buffer, '');
  return gltf.scene;
}

describe('model library', () => {
  it('preserves node scale when glTF positions use normalized quantized integers', () => {
    const source = new THREE.BufferGeometry();
    source.setAttribute(
      'position',
      new THREE.Int16BufferAttribute([0, 0, 0, 32767, 0, 0, 0, 32767, 0], 3, true),
    );
    source.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    const mesh = new THREE.Mesh(source, new THREE.MeshBasicMaterial());
    mesh.scale.setScalar(100);
    const merged = mergeSceneGeometry(mesh);
    expect(merged?.boundingBox?.max.x).toBeCloseTo(100, 3);
    expect(merged?.boundingBox?.max.y).toBeCloseTo(100, 3);
    merged?.dispose();
    source.dispose();
  });

  it('corrects reversed source faces so authored outward surfaces remain visible', () => {
    const source = new THREE.BufferGeometry();
    source.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 1, 0, 0], 3),
    );
    source.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    source.setAttribute('color', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
    const merged = mergeSceneGeometry(new THREE.Mesh(source, new THREE.MeshBasicMaterial()));
    expect(merged).toBeDefined();
    const positions = merged?.getAttribute('position') as THREE.BufferAttribute;
    const colors = merged?.getAttribute('color') as THREE.BufferAttribute;
    expect([positions.getX(1), positions.getY(1)]).toEqual([1, 0]);
    expect([colors.getX(1), colors.getY(1), colors.getZ(1)]).toEqual([0, 0, 1]);
    merged?.dispose();
    source.dispose();
  });

  it('merges an authored glTF model into one vertex-colored geometry', async () => {
    const scene = await loadGlb(FIR);
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        materials.add(material);
      }
    });
    expect(materials.size).toBeGreaterThanOrEqual(2);
    const merged = mergeSceneGeometry(scene);
    expect(merged).toBeDefined();
    const geometry = merged as THREE.BufferGeometry;
    expect(geometry.index).toBeNull();
    const colors = geometry.getAttribute('color');
    const positions = geometry.getAttribute('position');
    expect(positions.count).toBeGreaterThan(0);
    expect(colors.count).toBe(positions.count);
    const distinct = new Set<string>();
    for (let index = 0; index < colors.count; index++) {
      distinct.add(
        `${colors.getX(index).toFixed(2)},${colors.getY(index).toFixed(2)},${colors.getZ(index).toFixed(2)}`,
      );
    }
    expect(distinct.size).toBeGreaterThanOrEqual(2);
    const bounds = geometry.boundingBox as THREE.Box3;
    expect(bounds.min.y).toBeGreaterThan(-0.05);
    expect(bounds.max.y).toBeGreaterThan(2);
    geometry.dispose();
  });

  it('prepares each reference once, serves builtins, and rejects unknown builtins', async () => {
    let loads = 0;
    const library = new ModelLibrary(async (ref) => {
      loads++;
      expect(ref).toBe('molen.entities.tree.conifer.fir');
      return loadGlb(FIR);
    });
    const [first, second] = await Promise.all([
      library.prepare('molen.entities.tree.conifer.fir'),
      library.prepare('molen.entities.tree.conifer.fir'),
    ]);
    expect(loads).toBe(1);
    expect(first).toBe(second);
    expect(first.builtin).toBe(false);
    expect(library.get('molen.entities.tree.conifer.fir')).toBe(first);
    for (const name of ['box', 'tree.conifer', 'tree.deciduous', 'shrub', 'rock']) {
      const model = await library.prepare(`builtin:${name}`);
      expect(model.builtin).toBe(true);
      expect(model.geometry.getAttribute('color')).toBeDefined();
      expect(model.bounds.max.y).toBeGreaterThan(0);
      expect(model.material).toBe(first.material);
    }
    await expect(library.prepare('builtin:unknown')).rejects.toThrow('unknown builtin model');
    await expect(new ModelLibrary().prepare('molen.entities.tree.conifer.fir')).rejects.toThrow(
      'needs a model loader',
    );
    library.dispose();
    expect(library.get('molen.entities.tree.conifer.fir')).toBeUndefined();
  });

  it('keeps a streamed model only while resident tiles hold it', async () => {
    let loads = 0;
    const library = new ModelLibrary(
      async () => {
        loads++;
        return new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
      },
      {},
      true,
    );
    const first = await library.acquire('landmark');
    expect(await library.acquire('landmark')).toBe(first);
    expect(loads).toBe(1);
    library.release('landmark');
    expect(library.get('landmark')).toBe(first);
    library.release('landmark');
    expect(library.get('landmark')).toBeUndefined();
    await library.acquire('landmark');
    expect(loads).toBe(2);
    library.release('landmark');
    library.dispose();
  });

  it('evicts a pending model when its tile leaves before loading completes', async () => {
    let complete!: (value: THREE.Object3D) => void;
    const library = new ModelLibrary(
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
    const loading = library.acquire('faraway');
    library.release('faraway');
    complete(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
    await loading;
    await Promise.resolve();
    expect(library.get('faraway')).toBeUndefined();
    library.dispose();
  });

  it('instances a placement set with per-instance transforms and tints', () => {
    const data = new Float32Array(2 * PLACEMENT_STRIDE);
    data.set([10, 1, -5, Math.PI / 2, 2, 3, 2, 0.5, 0.25, 1], 0);
    data.set([-4, 0, 8, 0, 1, 1, 1, 1, 1, 1], PLACEMENT_STRIDE);
    const set: PlacementSet = { setId: 'test', modelRef: 'builtin:box', count: 2, data };
    const material = new THREE.MeshStandardMaterial({ vertexColors: true });
    const mesh = createInstancedPlacements(set, unitBoxGeometry(), material, 'boxes');
    expect(mesh.count).toBe(2);
    expect(mesh.name).toBe('boxes');
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    mesh.getMatrixAt(0, matrix);
    matrix.decompose(position, quaternion, scale);
    expect(position.toArray()).toEqual([10, 1, -5]);
    expect(scale.toArray().map((value) => Math.round(value * 1000) / 1000)).toEqual([2, 3, 2]);
    const heading = new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion);
    expect(heading.x).toBeCloseTo(0, 6);
    expect(heading.z).toBeCloseTo(-1, 6);
    // Placement tints are sRGB-encoded like every procedural color; instances carry them linear.
    const color = new THREE.Color();
    mesh.getColorAt(0, color);
    const expected = new THREE.Color().setRGB(0.5, 0.25, 1, THREE.SRGBColorSpace);
    expect(color.r).toBeCloseTo(expected.r, 5);
    expect(color.g).toBeCloseTo(expected.g, 5);
    expect(color.b).toBeCloseTo(1, 5);
    expect(mesh.boundingSphere).not.toBeNull();
    mesh.dispose();
    material.dispose();
  });
});

describe('building stand-ins', () => {
  /** A lit shader with the chunks three's materials carry, as far as the hook needs them. */
  const litShader = (): THREE.WebGLProgramParametersWithUniforms =>
    ({
      uniforms: {},
      vertexShader: 'void main() {\n#include <begin_vertex>\n}',
      fragmentShader: 'void main() {\n#include <color_fragment>\n}',
    }) as unknown as THREE.WebGLProgramParametersWithUniforms;

  it('draw a flat roof of its own color as walls under a cap', () => {
    const walls = boxWallsGeometry();
    expect(buildingBoxGeometry('builtin:box.walls')).toBe(walls);
    expect(walls.getAttribute('position').count).toBe(24);
    // No face looks up or down: the cap is the roof.
    const normals = walls.getAttribute('normal');
    for (let i = 0; i < normals.count; i++) expect(normals.getY(i)).toBe(0);
    expect(walls.boundingBox?.min.y).toBe(0);
    expect(walls.boundingBox?.max.y).toBe(1);
    const cap = flatRoofGeometry();
    expect(buildingBoxGeometry('builtin:roof.flat')).toBe(cap);
    expect(cap.boundingBox?.max.y).toBe(0);
    // Facing up, counter-clockwise seen from above.
    const p = cap.getAttribute('position');
    const a = new THREE.Vector3().fromBufferAttribute(p, 0);
    const b = new THREE.Vector3().fromBufferAttribute(p, 1);
    const c = new THREE.Vector3().fromBufferAttribute(p, 2);
    expect(b.sub(a).cross(c.sub(a)).y).toBeGreaterThan(0);
  });

  it('show their storeys on building walls only, keeping the base material', () => {
    const base = new THREE.MeshLambertMaterial({ vertexColors: true });
    const data = new Float32Array(PLACEMENT_STRIDE).fill(1);
    const set = (setId: string, modelRef: string): PlacementSet => ({
      setId,
      modelRef,
      count: 1,
      data,
    });
    const walls = createInstancedPlacements(
      set('buildings:box.walls', 'builtin:box.walls'),
      boxWallsGeometry(),
      base,
    );
    const boxes = createInstancedPlacements(
      set('buildings:box', 'builtin:box'),
      unitBoxGeometry(),
      base,
    );
    const roofs = createInstancedPlacements(
      set('buildings:roof.flat', 'builtin:roof.flat'),
      flatRoofGeometry(),
      base,
    );
    const hoarding = createInstancedPlacements(
      set('props:builtin:box', 'builtin:box'),
      unitBoxGeometry(),
      base,
    );
    const storeyed = walls.material as THREE.Material;
    expect(storeyed).not.toBe(base);
    expect(boxes.material).toBe(storeyed);
    expect(standInWallMaterial(base)).toBe(storeyed);
    expect(roofs.material).toBe(base);
    expect(hoarding.material).toBe(base);
    expect(storeyed.customProgramCacheKey()).toBe(`${base.customProgramCacheKey()}|storeys`);
    const shader = litShader();
    storeyed.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.vertexShader).toContain('vMolenStorey = vec2(');
    expect(shader.fragmentShader).toContain('diffuseColor.rgb *=');
    // A shader without the chunks is left alone.
    const bare = {
      uniforms: {},
      vertexShader: 'void main() {}',
      fragmentShader: 'void main() {}',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    storeyed.onBeforeCompile(bare, {} as THREE.WebGLRenderer);
    expect(bare.fragmentShader).toBe('void main() {}');
    // Disposing the base disposes its storeyed copy.
    let disposed = false;
    storeyed.addEventListener('dispose', () => {
      disposed = true;
    });
    base.dispose();
    expect(disposed).toBe(true);
  });
});

describe('container stacks', () => {
  it('are unit boxes drawn with tiers, rails and doors in their own material', () => {
    expect(buildingBoxGeometry('builtin:box.containers')).toBe(unitBoxGeometry());
    const base = new THREE.MeshLambertMaterial({ vertexColors: true });
    // A stack three tiers high: width one container's, height three tiers.
    const data = new Float32Array(PLACEMENT_STRIDE).fill(1);
    data[4] = 2.44;
    data[5] = 3 * 2.44 * TIER_OVER_WIDTH;
    data[6] = 12.19;
    const stack = createInstancedPlacements(
      {
        setId: 'mapped:builtin:box.containers',
        modelRef: 'builtin:box.containers',
        count: 1,
        data,
      },
      unitBoxGeometry(),
      base,
    );
    const crate = createInstancedPlacements(
      { setId: 'mapped:builtin:box', modelRef: 'builtin:box', count: 1, data },
      unitBoxGeometry(),
      base,
    );
    const drawn = stack.material as THREE.Material;
    expect(drawn).not.toBe(base);
    expect(containerStackMaterial(base)).toBe(drawn);
    expect(crate.material).toBe(base);
    expect(drawn.customProgramCacheKey()).toBe(`${base.customProgramCacheKey()}|containers`);
    const shader = {
      uniforms: {},
      vertexShader: 'void main() {\n#include <begin_vertex>\n}',
      fragmentShader: 'void main() {\n#include <color_fragment>\n}',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    drawn.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.vertexShader).toContain('vMolenStack = vec4(');
    // The tier count comes from the instance's proportions; a paint per lower tier.
    expect(shader.vertexShader).toContain('molenStackTiers');
    expect(shader.fragmentShader).toContain('diffuseColor.rgb *= shade;');
    for (const [r] of CONTAINER_PAINTS) expect(r).toBeGreaterThan(0);
    // A shader without the chunks is left alone; a node material is not wrapped.
    const bare = {
      uniforms: {},
      vertexShader: 'void main() {}',
      fragmentShader: 'void main() {}',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    drawn.onBeforeCompile(bare, {} as THREE.WebGLRenderer);
    expect(bare.fragmentShader).toBe('void main() {}');
    const node = Object.assign(new THREE.MeshBasicMaterial(), { isNodeMaterial: true });
    expect(containerStackMaterial(node)).toBe(node);
    let disposed = false;
    drawn.addEventListener('dispose', () => {
      disposed = true;
    });
    base.dispose();
    expect(disposed).toBe(true);
  });
});

describe('instanced placement bounds', () => {
  it('match three.js per-instance bounds for turned, scaled and mirrored placements', () => {
    const geometry = new THREE.BoxGeometry(2, 3, 1).translate(0.5, 1.5, -0.25);
    const count = 40;
    const data = new Float32Array(count * PLACEMENT_STRIDE);
    for (let i = 0; i < count; i++) {
      const o = i * PLACEMENT_STRIDE;
      data.set(
        [
          i * 7.3 - 100,
          (i % 5) * 0.4,
          -i * 3.1,
          i * 0.37,
          1 + (i % 3) * 0.5,
          0.8 + (i % 4) * 0.2,
          i % 6 === 0 ? -1.2 : 1.1,
          0.5,
          0.5,
          0.5,
        ],
        o,
      );
    }
    const set: PlacementSet = { setId: 'props', modelRef: 'builtin:box', count, data };
    const mesh = createInstancedPlacements(set, geometry, new THREE.MeshBasicMaterial());
    const gathered = (mesh.boundingBox as THREE.Box3).clone();
    mesh.boundingBox = null;
    mesh.computeBoundingBox();
    const exact = mesh.boundingBox as unknown as THREE.Box3;
    for (const axis of ['x', 'y', 'z'] as const) {
      expect(gathered.min[axis]).toBeCloseTo(exact.min[axis], 4);
      expect(gathered.max[axis]).toBeCloseTo(exact.max[axis], 4);
    }
    expect(mesh.boundingSphere?.containsPoint(exact.getCenter(new THREE.Vector3()))).toBe(true);
  });
});

describe('procedural vegetation', () => {
  it('shares opaque geometry and material without loading model assets', async () => {
    const library = new ModelLibrary(() => {
      throw new Error('vegetation must not load a GLB');
    });
    for (const species of [
      'tree.conifer.fir',
      'tree.conifer.pine',
      'tree.deciduous.oak',
      'tree.deciduous.birch',
      'shrub',
      'rock',
    ]) {
      const ref = `builtin:${species}`;
      const first = await library.prepare(ref);
      const second = await library.prepare(ref);
      expect(first).toBe(second);
      expect(first.geometry.groups).toHaveLength(0);
      expect(first.geometry.getAttribute('position').count / 3).toBeLessThanOrEqual(450);
      expect(first.material.transparent).toBe(false);
      const positions = first.geometry.getAttribute('position');
      const normals = first.geometry.getAttribute('normal');
      expect(Array.from(positions.array).every(Number.isFinite)).toBe(true);
      expect(Array.from(normals.array).every(Number.isFinite)).toBe(true);
      expect(first.geometry.boundingSphere?.radius).toBeGreaterThan(0);
    }
    library.dispose();
  });

  it('draws ground cover only as near detail, and seats it above the scatter sink', async () => {
    const library = new ModelLibrary();
    for (const species of ['groundcover.tuft', 'groundcover.fern']) {
      const ref = `builtin:${species}`;
      const near = await library.prepare(ref);
      const triangles = near.geometry.getAttribute('position').count / 3;
      expect(triangles).toBeGreaterThan(0);
      expect(triangles).toBeLessThanOrEqual(70);
      // Scatter sinks placements 0.15 m; the clump must still stand clear of the ground.
      expect(near.bounds.min.y).toBeGreaterThan(-0.15);
      expect(near.bounds.max.y - 0.15).toBeGreaterThan(0.4);
      for (const coarse of [true, 'distant'] as const)
        expect((await library.prepare(ref, coarse)).geometry.getAttribute('position').count).toBe(
          0,
        );
      // The LOD keeps the near clumps and an empty level that takes over at distance.
      const data = new Float32Array(PLACEMENT_STRIDE * 2);
      data.set([0, 0, 0, 0, 1, 1, 1, 1, 1, 1], 0);
      data.set([3, 0, 2, 0, 1, 1, 1, 1, 1, 1], PLACEMENT_STRIDE);
      const set: PlacementSet = { setId: species, modelRef: ref, count: 2, data };
      const lod = createInstancedPlacementLod(set, [
        near,
        await library.prepare(ref, true),
        await library.prepare(ref, 'distant'),
      ]);
      const meshes: THREE.InstancedMesh[] = [];
      lod.traverse((object) => {
        if ((object as THREE.InstancedMesh).isInstancedMesh)
          meshes.push(object as THREE.InstancedMesh);
      });
      expect(meshes).toHaveLength(1);
      expect(meshes[0]?.count).toBe(2);
      // Walkers and aircraft pass through ground cover.
      expect(meshes[0]?.userData.walkIgnore).toBe(true);
      const level = lod.children[0] as THREE.LOD;
      expect(level.levels).toHaveLength(2);
      expect((level.levels[1]?.object as THREE.Object3D).children).toHaveLength(0);
      // With nothing near, there is nothing to draw at all.
      expect(
        createInstancedPlacementLod(set, [
          await library.prepare(ref, true),
          await library.prepare(ref, true),
          await library.prepare(ref, 'distant'),
        ]).children,
      ).toHaveLength(0);
    }
    library.dispose();
  });

  it('marks shrubs, hedges and saplings soft for vehicles, and leaves trees solid', async () => {
    const plant = (id: string, family: PlantPreset['family'], height: number, stem: number) => ({
      id: `test.plant.${id}`,
      version: 1,
      title: id,
      family,
      form: 'round' as const,
      height,
      width: 2,
      crownBase: 0.1,
      stemRadius: stem,
      lean: 0,
      foliage: '#557744',
      bark: '#554433',
    });
    const plants = Object.fromEntries(
      [
        plant('hedge', 'hedge', 1.4, 0.06),
        plant('sapling', 'broadleaf', 3.4, 0.055),
        plant('oak', 'broadleaf', 14, 0.35),
      ].map((preset) => [preset.id, preset]),
    );
    const library = new ModelLibrary(undefined, {}, false, plants);
    const data = new Float32Array(PLACEMENT_STRIDE);
    data.set([0, 0, 0, 0, 1, 1, 1, 1, 1, 1], 0);
    const meshesOf = async (ref: string): Promise<THREE.InstancedMesh[]> => {
      const lod = createInstancedPlacementLod({ setId: ref, modelRef: ref, count: 1, data }, [
        await library.prepare(ref),
        await library.prepare(ref, true),
        await library.prepare(ref, 'distant'),
      ]);
      const meshes: THREE.InstancedMesh[] = [];
      lod.traverse((object) => {
        if ((object as THREE.InstancedMesh).isInstancedMesh)
          meshes.push(object as THREE.InstancedMesh);
      });
      return meshes;
    };
    for (const ref of ['test.plant.hedge', 'test.plant.sapling', 'builtin:shrub']) {
      expect((await library.prepare(ref)).soft).toBe(true);
      const meshes = await meshesOf(ref);
      expect(meshes.length).toBeGreaterThan(0);
      // Every level: a car meets whichever one is drawn.
      for (const mesh of meshes) expect(mesh.userData.walkSoft).toBe(true);
      // Driven through whole, so no trunk either.
      expect((await library.prepare(ref)).trunk).toBeUndefined();
      for (const mesh of meshes) expect(mesh.userData.walkTrunk).toBeUndefined();
    }
    for (const ref of ['test.plant.oak', 'builtin:tree.deciduous.oak']) {
      expect((await library.prepare(ref)).soft).toBeUndefined();
      for (const mesh of await meshesOf(ref)) expect(mesh.userData.walkSoft).toBeUndefined();
    }
    // The oak's batches, every level of them, carry its near trunk for a car to strike; the
    // builtin oak has none and collides as drawn.
    const trunk = (await library.prepare('test.plant.oak')).trunk;
    expect(trunk?.isBufferGeometry).toBe(true);
    for (const mesh of await meshesOf('test.plant.oak'))
      expect(mesh.userData.walkTrunk).toBe(trunk);
    expect((await library.prepare('builtin:tree.deciduous.oak')).trunk).toBeUndefined();
    for (const mesh of await meshesOf('builtin:tree.deciduous.oak'))
      expect(mesh.userData.walkTrunk).toBeUndefined();
    library.dispose();
  });

  it('occludes the conifer trunk throughout the crown from every heading', async () => {
    const library = new ModelLibrary();
    for (const species of ['fir', 'pine']) {
      const model = await library.prepare(`builtin:tree.conifer.${species}`);
      const mesh = new THREE.Mesh(model.geometry, model.material);
      const ray = new THREE.Raycaster();
      // A horizontal ray must hit an outward-facing leaf surface before reaching the trunk.
      // This catches inverted winding, open crowns, and the old separated-disk silhouette.
      for (let heading = 0; heading < 16; heading++) {
        // Offset rays from exact vertex seams to avoid floating-point edge ambiguity.
        const angle = (heading * Math.PI) / 8 + 0.17;
        for (let fraction = 0.3; fraction < 0.91; fraction += 0.1) {
          const y = model.bounds.max.y * fraction;
          ray.set(
            new THREE.Vector3(Math.cos(angle) * 20, y, Math.sin(angle) * 20),
            new THREE.Vector3(-Math.cos(angle), 0, -Math.sin(angle)),
          );
          const hit = ray.intersectObject(mesh)[0];
          expect(hit, `${species} heading ${heading} at ${fraction}`).toBeDefined();
          const colors = model.geometry.getAttribute('color');
          const vertex = hit?.face?.a ?? 0;
          expect(
            colors.getY(vertex),
            JSON.stringify({ species, heading, fraction, point: hit?.point }),
          ).toBeGreaterThan(colors.getX(vertex));
        }
      }
    }
    library.dispose();
  });
});

it('caches reduced vegetation detail separately while sharing the material', async () => {
  const library = new ModelLibrary();
  for (const species of ['tree.conifer.fir', 'tree.deciduous.oak', 'shrub', 'rock']) {
    const ref = `builtin:${species}`;
    const fine = await library.prepare(ref);
    const coarse = await library.prepare(ref, true);
    expect(coarse.geometry).not.toBe(fine.geometry);
    expect(coarse.material).toBe(fine.material);
    expect(coarse.geometry.getAttribute('position').count).toBeLessThan(
      fine.geometry.getAttribute('position').count * 0.6,
    );
    expect(coarse.bounds.max.y).toBeGreaterThan(fine.bounds.max.y * 0.85);
    expect(library.get(ref, true)).toBe(coarse);
    expect(await library.prepare(ref, true)).toBe(coarse);
  }
  library.dispose();
});
