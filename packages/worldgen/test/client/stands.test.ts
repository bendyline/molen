import { SMALL_CASTER } from '@bendyline/molen-client/instancing';
import { WalkCollision } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { GroundOpenings } from '../../src/client/ground-openings';
import { GrowingBatch } from '../../src/client/growing-batch';
import { ModelLibrary } from '../../src/client/instanced-models';
import { createScatterMaterial } from '../../src/client/scatter-material';
import {
  STAND_FOOT_ATTRIBUTE,
  STAND_LEVELS,
  STAND_RAGGED_LEVELS,
  type StandGeometries,
} from '../../src/client/stand-geometry';
import {
  STAND_BEND,
  STAND_EDGE,
  STAND_MASK,
  STAND_SLOPE,
  standDepthMaterial,
  standMaterial,
} from '../../src/client/stand-material';
import {
  createStand,
  isStandObject,
  prepareStand,
  type StandObject,
  type StandOptions,
} from '../../src/client/stands';
import { sampleScatter } from '../../src/kernel/scatter';
import { scatterSchema } from '../../src/kernel/scatter-schema';
import {
  STAND_STRIDE,
  STAND_TYPES,
  type StandSet,
  standBit,
  standCrowns,
  standTurned,
} from '../../src/kernel/stands';
import { FLAT_GROUND } from '../../src/kernel/types';

const doc = scatterSchema.parse({
  format: 'molen/scatter@1',
  id: 'test.closed',
  title: 'A closed wood',
  version: 1,
  surface: { default: '#557744' },
  defaults: {
    avoid: { roads: 4, buildings: 4, water: 2 },
    lod: { keepByTier: [1, 0.5, 0.2], maxInstancesPerBatch: 4000 },
  },
  rules: [
    {
      id: 'forest',
      classes: ['wood'],
      densityPerHectare: 190,
      minSpacing: 1.8,
      standHeight: 25,
      stand: {
        spacing: 8,
        gaps: 0.07,
        crowns: [
          { model: 'test.canopy', weight: 5, width: [7, 12], height: [0.75, 1] },
          { model: 'test.palm', weight: 1, width: [5, 7], height: [0.6, 0.8] },
        ],
      },
      populations: [{ model: 'test.canopy', weight: 1, scale: { min: 0.8, max: 1.2 } }],
    },
  ],
});
const CELL = 40;
const ACROSS = 5;

/** A square wood `cells` lattice cells a side from (0, 0), as the batch of a tier samples it. */
function wood(cells: number, tier = 0, maxStands = 1024): StandSet {
  const size = cells * CELL;
  const { stands } = sampleScatter({
    request: {
      polygons: [
        {
          label: 'wood',
          ring: [
            [0, 0],
            [size, 0],
            [size, size],
            [0, size],
          ],
        },
      ],
      exclusions: [],
      emitBounds: [0, 0, size, size],
      frame: { originX: 0, originZ: 0, unitsPerMeter: 1, cell: CELL },
      keep: 1,
    },
    doc,
    pack: { name: 'test', version: '1' },
    ground: FLAT_GROUND,
    budget: { maxInstancesPerRule: 500, maxInstances: 500, maxPropModels: 4, maxStands },
    tier,
  });
  return stands?.[0] as StandSet;
}

const library = new ModelLibrary(undefined, {}, false, {
  'test.canopy': {
    family: 'broadleaf',
    height: 25,
    width: 10,
    form: 'umbrella',
    lean: 0.02,
    stemRadius: 0.4,
    crownBase: 0.6,
    bark: '#857b6b',
    foliage: '#55834a',
  },
  'test.palm': {
    family: 'palm',
    height: 16,
    width: 6,
    form: 'feather',
    lean: 0.02,
    stemRadius: 0.2,
    crownBase: 0.8,
    bark: '#857b6b',
    foliage: '#5f8a4a',
  },
  'test.spruce': {
    family: 'conifer',
    height: 24,
    width: 7,
    form: 'columnar',
    lean: 0,
    stemRadius: 0.3,
    crownBase: 0.15,
    bark: '#6b5a48',
    foliage: '#3f5f3f',
  },
  'test.bare': {
    family: 'broadleaf',
    height: 20,
    width: 10,
    form: 'round',
    lean: 0.02,
    stemRadius: 0.35,
    crownBase: 0.45,
    bark: '#857b6b',
    foliage: '#55834a',
    leafless: true,
  },
} as unknown as ConstructorParameters<typeof ModelLibrary>[3]);

async function stand(set: StandSet, options: StandOptions = {}): Promise<StandObject> {
  const parts = await prepareStand(library, set, (ref, error) => {
    throw new Error(`${ref}: ${error.message}`);
  });
  if (parts === undefined) throw new Error('This library draws no stands');
  const object = createStand(set, parts, options);
  object.updateMatrixWorld(true);
  return object;
}

/** The view camera at a place, 60 degrees tall, as a host hands it to the object. */
function look(object: StandObject, x: number, y: number, z: number): void {
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 20000);
  camera.position.set(x, y, z);
  camera.updateMatrixWorld(true);
  object.update(camera);
}

const at = new THREE.Vector3();
const matrix = new THREE.Matrix4();
/** Where every crown is drawn, by what draws it: a mesh's level, or `plant`. */
function drawn(object: StandObject): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const { set } = object;
  const add = (place: string, by: string): void => {
    out.set(place, [...(out.get(place) ?? []), by]);
  };
  const key = (x: number, z: number): string => `${x.toFixed(1)},${z.toFixed(1)}`;
  for (const child of object.children) {
    const mesh = child as THREE.InstancedMesh;
    // Trunks to walk into are not drawn.
    if (!mesh.visible || mesh.layers.mask === 0) continue;
    const mask = mesh.geometry.getAttribute(STAND_MASK);
    const foot = mesh.geometry.getAttribute(STAND_FOOT_ATTRIBUTE);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      matrix.premultiply(mesh.matrixWorld);
      if (mask === undefined) {
        at.setFromMatrixPosition(matrix);
        add(key(at.x, at.z), 'plant');
        continue;
      }
      const feet = new Set<string>();
      for (let v = 0; v < foot.count; v++) {
        if (((mask.getX(i) >>> Math.floor(foot.getZ(v))) & 1) === 0) continue;
        at.set(foot.getX(v), 0, foot.getY(v)).applyMatrix4(matrix);
        feet.add(key(at.x, at.z));
      }
      for (const place of feet) add(place, mesh.name.split(':').at(-1) as string);
    }
  }
  expect(set.count).toBeGreaterThan(0);
  return out;
}

/** Where a set's crowns stand. */
function places(set: StandSet): string[] {
  const out: string[] = [];
  for (let i = 0; i < set.count; i++) {
    const row = i * STAND_STRIDE;
    const code = set.data[row + 2] as number;
    for (const crown of standCrowns(set.stand, set.across, code % STAND_TYPES, set.span)) {
      if ((((set.masks[i] as number) >>> standBit(crown, set.span)) & 1) === 0) continue;
      const [x, z] = standTurned(crown.x, crown.z, Math.floor(code / STAND_TYPES));
      out.push(
        `${((set.data[row] as number) + x * set.cell).toFixed(1)},${((set.data[row + 1] as number) + z * set.cell).toFixed(1)}`,
      );
    }
  }
  return out.sort();
}

/** A closed wood of one kind of tree. */
function woodOf(model: string, width: [number, number], height: [number, number]): StandSet {
  const set = wood(2);
  return { ...set, stand: { ...set.stand, crowns: [{ model, weight: 1, width, height }] } };
}

describe.each([
  ['broadleaves and palms', wood(2)],
  ['conifers', woodOf('test.spruce', [6, 8], [0.75, 1])],
  ['bare trees', woodOf('test.bare', [7, 11], [0.75, 1])],
] as const)('stand meshes of %s', (name, set) => {
  const geometries: StandGeometries = library.standGeometries(set);

  it('has the same crowns at every level until they are a pixel or two', () => {
    for (let type = 0; type < STAND_TYPES; type++) {
      const crowns = standCrowns(set.stand, ACROSS, type).length;
      const feet = (level: number): number => {
        const foot = geometries.get(type, 1, level).getAttribute(STAND_FOOT_ATTRIBUTE);
        return new Set(Array.from({ length: foot.count }, (_, v) => Math.floor(foot.getZ(v)))).size;
      };
      for (let level = 0; level < STAND_LEVELS - 2; level++) expect(feet(level)).toBe(crowns);
      expect(feet(STAND_LEVELS - 1)).toBeLessThan(crowns);
      expect(feet(STAND_LEVELS - 1)).toBeGreaterThan(0);
    }
  });

  it('costs less with distance, and looks as light', () => {
    const triangles = Array.from(
      { length: STAND_LEVELS },
      (_, level) => (geometries.get(0, 1, level).index as THREE.BufferAttribute).count / 3,
    );
    // A tree that is its own plant is the same at both of the levels with leaves.
    expect(triangles[1]).toBeLessThanOrEqual(triangles[0] as number);
    // A bare tree is its trunk and branches at the two levels after those.
    const branches = name === 'bare trees' ? 3 : 0;
    for (let level = 2; level < STAND_LEVELS; level++)
      expect(triangles[level]).toBeLessThan(
        (triangles[level - 1] as number) + (level === branches ? 1 : 0),
      );
    expect(triangles.at(-1)).toBeLessThan(120);
    for (let level = 0; level < STAND_LEVELS; level++) {
      expect(geometries.gain(level)).toBeGreaterThan(0.75);
      expect(geometries.gain(level)).toBeLessThan(1.35);
    }
  });

  it('faces its domes outward, so none is seen through', () => {
    for (let level = 2; level < STAND_LEVELS; level++) {
      const geometry = geometries.get(1, 1, level);
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const index = geometry.index as THREE.BufferAttribute;
      const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3()) as [
        THREE.Vector3,
        THREE.Vector3,
        THREE.Vector3,
        THREE.Vector3,
      ];
      let up = 0,
        down = 0;
      for (let i = 0; i < index.count; i += 3) {
        const v = index.getX(i);
        a.fromBufferAttribute(position, v);
        b.fromBufferAttribute(position, index.getX(i + 1)).sub(a);
        c.fromBufferAttribute(position, index.getX(i + 2)).sub(a);
        n.fromBufferAttribute(normal, v)
          .add(at.fromBufferAttribute(normal, index.getX(i + 1)))
          .add(at.fromBufferAttribute(normal, index.getX(i + 2)));
        // A crown's top and its slopes: their faces wind the way their normals point.
        if (n.y < 0.9) continue;
        if (b.cross(c).dot(n) > 0) up++;
        else down++;
      }
      expect(up).toBeGreaterThan(level < STAND_LEVELS - 1 ? 16 : 3);
      expect(down).toBe(0);
    }
  });
});

describe('the meshes of a stand', () => {
  const geometries = library.standGeometries(wood(2));

  it('is shared by every tile with the same wood', () => {
    expect(library.standGeometries(wood(4))).toBe(geometries);
    expect(geometries.get(0, 1, 3)).toBe(geometries.get(0, 1, 3));
  });

  it('are built before a stand that draws them is', async () => {
    const set = woodOf('test.canopy', [6, 11], [0.7, 1]);
    await prepareStand(library, set);
    const parts = library.standGeometries(set);
    const spy = vi.spyOn(THREE.BufferGeometry.prototype, 'setIndex');
    for (let level = 0; level < STAND_LEVELS; level++)
      for (let type = 0; type < STAND_TYPES; type++) parts.get(type, 1, level);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('points a conifer, and hangs its branches', () => {
    const spruce = library.standGeometries(woodOf('test.spruce', [6, 8], [0.75, 1]));
    const slope = (of: StandGeometries): number => {
      const { boundingBox } = of.get(0, 1, 2);
      const { max } = boundingBox as THREE.Box3;
      const position = of.get(0, 1, 2).getAttribute('position');
      // The share of the crowns' own faces in the top fifth of the wood.
      let high = 0;
      for (let v = 0; v < position.count; v++) if (position.getY(v) > max.y * 0.8) high++;
      return high / position.count;
    };
    expect(slope(spruce)).toBeLessThan(slope(geometries) * 0.5);
    expect(spruce.hasTree(0)).toBe(true);
  });
});

describe('stand objects', () => {
  it('draws each crown once, where it stands, from any distance', async () => {
    const set = wood(8);
    const object = await stand(set);
    expect(isStandObject(object)).toBe(true);
    const expected = places(set);
    expect(expected.length).toBeGreaterThan(64 * 20);
    const kinds = new Set<string>();
    for (const [x, y, z] of [
      [160, 2, 160],
      [160, 40, 160],
      [160, 90, 160],
      [160, 260, 160],
      [160, 500, 160],
      [160, 1200, 160],
      [160, 4000, 160],
    ] as const) {
      look(object, x, y, z);
      const now = drawn(object);
      expect([...now.keys()].sort()).toEqual(expected);
      for (const by of now.values()) {
        expect(by).toHaveLength(1);
        kinds.add(by[0] as string);
      }
    }
    expect([...kinds].sort()).toEqual(['0', '1', '2', '3', '4', '5', 'plant']);
    object.dispose();
  });

  it('draws a coarse batch as the fine ones it hands over to', async () => {
    const fine = await stand(wood(8, 0, 64)),
      coarse = await stand(wood(8, 2, 4));
    expect([fine.set.span, coarse.set.span]).toEqual([1, 4]);
    look(fine, 160, 1000, 160);
    look(coarse, 160, 1000, 160);
    const [near, far] = [drawn(fine), drawn(coarse)];
    expect([...far.keys()].sort()).toEqual([...near.keys()].sort());
    // From above every patch is about as far: the same level draws them.
    expect(new Set([...far.values()].flat())).toEqual(new Set([...near.values()].flat()));
    fine.dispose();
    coarse.dispose();
  });

  it('stands whole plants for a camera under the crowns, and only palms for one above', async () => {
    const object = await stand(wood(8));
    const plants = (y: number): Set<string> => {
      look(object, 160, y, 160);
      const meshes = object.children as THREE.InstancedMesh[];
      return new Set(
        meshes
          .filter(
            (mesh) =>
              mesh.visible &&
              mesh.layers.mask !== 0 &&
              !mesh.geometry.hasAttribute(STAND_FOOT_ATTRIBUTE),
          )
          .map((mesh) => mesh.name.split(':').at(-3) as string),
      );
    };
    expect(plants(2)).toEqual(new Set(['test.canopy', 'test.palm']));
    // The wood is 25 m tall at most: a camera low over it, and one higher.
    expect(plants(35)).toEqual(new Set(['test.palm']));
    expect(plants(60)).toEqual(new Set(['test.palm']));
    object.dispose();
  });

  it('draws a full tree the same as a plant round the camera and in its patch', async () => {
    const set = woodOf('test.spruce', [6, 8], [0.75, 1]);
    const object = await stand(set);
    /** The world height of the top of each tree drawn, and how far round its foot it reaches. */
    const trees = (y: number, patches: boolean): Map<string, number[]> => {
      look(object, 40, y, 40);
      const out = new Map<string, number[]>();
      const add = (x: number, z: number): void => {
        const key = `${x.toFixed(1)},${z.toFixed(1)}`;
        const own = out.get(key) ?? [0, 0, 0];
        own[0] = Math.max(own[0] as number, at.y);
        own[1] = Math.max(own[1] as number, at.x - x);
        own[2] = Math.max(own[2] as number, at.z - z);
        out.set(key, own);
      };
      const foot = new THREE.Vector3();
      for (const mesh of object.children as THREE.InstancedMesh[]) {
        if (!mesh.visible || mesh.layers.mask === 0) continue;
        const own = mesh.geometry.getAttribute(STAND_FOOT_ATTRIBUTE);
        if ((own !== undefined) !== patches) continue;
        const position = mesh.geometry.getAttribute('position');
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, matrix);
          matrix.premultiply(mesh.matrixWorld);
          const mask = own && mesh.geometry.getAttribute(STAND_MASK).getX(i);
          for (let v = 0; v < position.count; v++) {
            // Bark and leaves alone: the shade under a patch's trees is no plant's.
            if (own && (own.getZ(v) % 1 < 0.1 || ((mask >>> own.getZ(v)) & 1) === 0)) continue;
            foot.set(own?.getX(v) ?? 0, 0, own?.getY(v) ?? 0).applyMatrix4(matrix);
            at.fromBufferAttribute(position, v).applyMatrix4(matrix);
            add(foot.x, foot.z);
          }
        }
      }
      return out;
    };
    const plants = trees(70, false);
    const meshes = trees(150, true);
    expect(plants.size).toBeGreaterThan(20);
    for (const [key, [top, east, south]] of plants) {
      const [height, x, z] = meshes.get(key) as [number, number, number];
      // A plant's foot is a hand's width in the ground.
      expect(Math.abs(height - (top as number))).toBeLessThan(0.2);
      expect(x).toBeCloseTo(east as number, 1);
      expect(z).toBeCloseTo(south as number, 1);
    }
    object.dispose();
  });

  it('leaves out the trees that would stand on ground the host opens', async () => {
    const set = wood(4);
    const within = (x: number, z: number): boolean => x > 60 && x < 100 && z > 60 && z < 100;
    const open = {
      near: () => true,
      at: (x: number, _y: number, z: number) => within(x, z),
    } as unknown as GroundOpenings;
    const object = await stand(set, { open });
    look(object, 80, 2, 80);
    const inside = [...drawn(object).keys()].filter((place) => {
      const [x, z] = place.split(',').map(Number) as [number, number];
      return within(x, z);
    });
    expect(inside).toEqual([]);
    expect(places(set).length).toBeGreaterThan(drawn(object).size);
    object.dispose();
  });

  it('has trunks to walk into round the camera, and nothing else to', async () => {
    const set = wood(8);
    const object = await stand(set);
    look(object, 160, 2, 160);
    expect(object.solid).toBeGreaterThan(100);
    expect(object.solid).toBeLessThan(set.count * 25);
    const collision = new WalkCollision({ radius: 24, ignoreBranches: true });
    collision.update(object, 160, 160);
    // A body among the trees finds a trunk within a crown's width of it, and leaves are none.
    const ray = (x: number, y: number, z: number, dx: number): number | false => {
      const hit = collision.octree.rayIntersect(
        new THREE.Ray(new THREE.Vector3(x - 160, y, z - 160), new THREE.Vector3(dx, 0, 0)),
      );
      return hit === false ? false : hit.distance;
    };
    const trees = places(set)
      .map((place) => place.split(',').map(Number) as [number, number])
      .filter(([x, z]) => Math.hypot(x - 160, z - 160) < 15);
    expect(trees.length).toBeGreaterThan(8);
    for (const [x, z] of trees) expect(ray(x - 2, 1.5, z, 1)).toBeLessThan(2);
    // Far above the wood there is nothing to run into, and none is kept.
    look(object, 160, 400, 160);
    expect(object.solid).toBe(0);
    object.dispose();
  });

  it('stays as it is for a reflection probe and for a camera that has barely moved', async () => {
    const object = await stand(wood(2));
    look(object, 40, 300, 40);
    const before = [...drawn(object).entries()];
    object.update(new THREE.OrthographicCamera());
    look(object, 40.5, 300, 40);
    expect([...drawn(object).entries()]).toEqual(before);
    object.dispose();
  });

  it('casts from its trees alone', async () => {
    const object = await stand(wood(2));
    look(object, 40, 60, 40);
    for (const child of object.children as THREE.InstancedMesh[]) {
      if (child.layers.mask === 0) continue;
      const patches = child.geometry.getAttribute(STAND_MASK) !== undefined;
      const level = child.name.split(':').at(-1);
      expect(child.castShadow).toBe(!patches || level === '0');
      expect(child.customDepthMaterial).toBe(
        patches && level === '0' ? standDepthMaterial() : undefined,
      );
    }
    object.dispose();
  });

  it('has none where the material is not the WebGL one', async () => {
    const nodes = new THREE.MeshStandardMaterial();
    (nodes as unknown as { isNodeMaterial: boolean }).isNodeMaterial = true;
    const other = new ModelLibrary(undefined, {}, false, {}, undefined, nodes);
    expect(await prepareStand(other, wood(2))).toBeUndefined();
  });
});

describe('stand material', () => {
  it('sets each crown on the ground and shades it as leaves', () => {
    const base = createScatterMaterial();
    const material = standMaterial(base);
    expect(standMaterial(base)).toBe(material);
    expect(material.customProgramCacheKey()).not.toBe(base.customProgramCacheKey());
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    };
    material.onBeforeCompile(
      shader as unknown as THREE.WebGLProgramParametersWithUniforms,
      undefined as unknown as THREE.WebGLRenderer,
    );
    for (const name of [STAND_MASK, STAND_EDGE, STAND_SLOPE, STAND_BEND, STAND_FOOT_ATTRIBUTE])
      expect(shader.vertexShader).toMatch(new RegExp(`attribute \\w+ ${name};`));
    expect(shader.vertexShader).toContain('transformed.y += standRise');
    expect(shader.fragmentShader).toContain('standLeaves( vMapUv, standCut )');
    // The single tree's own pattern is on the crowns that are single trees, not laid under it.
    expect(shader.fragmentShader).toMatch(
      /if \( vStandCrown\.z > 0\.5 \) diffuseColor\.rgb \*= scatterFactor\([^\n]*\n\s*else/,
    );
    const depth = { vertexShader: THREE.ShaderLib.depth.vertexShader };
    standDepthMaterial().onBeforeCompile(
      depth as unknown as THREE.WebGLProgramParametersWithUniforms,
      undefined as unknown as THREE.WebGLRenderer,
    );
    expect(depth.vertexShader).toContain('transformed.y += standRise');
    expect(STAND_RAGGED_LEVELS).toBeLessThan(STAND_LEVELS);
    base.dispose();
  });
});

describe('growing batches', () => {
  it('makes room, keeping what was written and the flags the host gave it', () => {
    const parent = new THREE.Group();
    const batch = new GrowingBatch(
      parent,
      new THREE.BoxGeometry(),
      new THREE.MeshStandardMaterial(),
      new THREE.Vector3(5, 0, 0),
      'test',
      undefined,
      [{ name: 'own', size: 1, integer: true }],
    );
    const first = batch.mesh;
    expect(first.visible).toBe(false);
    first.castShadow = false;
    first.userData[SMALL_CASTER] = true;
    for (let i = 0; i < 40; i++) {
      const slot = batch.take(i, 0, 0, 1);
      expect(slot).toBe(i);
      matrix.makeTranslation(i, 0, 0).toArray(batch.matrices, slot * 16);
      batch.colors.set([1, 1, 1], slot * 3);
      batch.values('own')[slot] = i * 3;
    }
    batch.publish();
    expect(batch.mesh).not.toBe(first);
    expect(parent.children).toEqual([batch.mesh]);
    expect(batch.mesh.count).toBe(40);
    expect(batch.mesh.castShadow).toBe(false);
    expect(batch.mesh.userData[SMALL_CASTER]).toBe(true);
    expect([0, 20, 39].map((i) => batch.values('own')[i])).toEqual([0, 60, 117]);
    batch.mesh.getMatrixAt(3, matrix);
    expect(at.setFromMatrixPosition(matrix).x).toBe(3);
    expect(batch.mesh.boundingBox).toMatchObject({ min: { x: -1 }, max: { x: 40 } });
    batch.begin();
    batch.publish();
    expect(batch.mesh.visible).toBe(false);
    batch.dispose();
  });
});
