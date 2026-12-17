import {
  injectLodFade,
  isLodFading,
  lodFadeReady,
  RENDER_MATRICES_STALE,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Heightfield } from '../src/heightfield';
import { createTerrainPyramidStream, TERRAIN_COVERS_GROUND } from '../src/pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidTileKey,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from '../src/pyramid-types';
import { TerrainLayerFades } from '../src/stream-fades';

const d: TerrainPyramidDescriptor = {
  name: 'fade-test',
  origin: [0, 0],
  rootSize: 512,
  minLevel: 4,
  maxLevel: 4,
  tileResolution: 3,
  height: { min: 0, max: 100 },
  layers: [{ name: 'ground', color: '#668855', tiling: 1 }],
  skirts: true,
};

function flatTile(address: TerrainPyramidTileAddress): Heightfield {
  const size = terrainPyramidTileSize(d, address.level);
  return new Heightfield(new Float32Array(9).fill(0.1), 3, 3, {
    origin: terrainPyramidTileOrigin(d, address),
    worldSize: [size, size],
    height: d.height,
  });
}

/** A renderer's build of a material variant: its own hook, then the lit-shader hook. */
function build(material: THREE.Material): void {
  const shader = {
    uniforms: {},
    vertexShader: 'void main() {}',
    fragmentShader: 'void main() {\n}\n',
  } as unknown as THREE.WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
  injectLodFade(shader);
}

/** Prepare as a preparing renderer does for marked meshes: variants build on their first ask. */
async function prepare(object: THREE.Object3D): Promise<void> {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh !== true || mesh.userData.materialVariants === undefined) return;
    const built = new Set<THREE.Material>();
    mesh.userData.materialReady = (variant: THREE.Material): boolean => {
      if (built.has(variant)) return true;
      build(variant);
      built.add(variant);
      return false;
    };
  });
}

const VIEW = { verticalFov: Math.PI / 2, viewportHeight: 1_000 };
const HERE = { ...VIEW, position: [80, 10, 80] as [number, number, number] };
const THERE = { ...VIEW, position: [304, 10, 80] as [number, number, number] };

function layerMesh(stream: { object: THREE.Object3D }, key: string): THREE.Mesh | undefined {
  return stream.object.getObjectByName(`layer:detail:${key}`)?.children[0] as
    | THREE.Mesh
    | undefined;
}

describe('terrain layer fades', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('dissolves layers leaving and arriving together, keeping a leaving tile until it is gone', async () => {
    const real = performance.now.bind(performance);
    let offset = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => real() + offset);
    const material = new THREE.MeshBasicMaterial();
    const objects = new Map<string, THREE.Group>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 45,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        prepareObject: prepare,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              const group = new THREE.Group();
              group.add(new THREE.Mesh(new THREE.BoxGeometry(), material));
              objects.set(terrainPyramidTileKey(address), group);
              return group;
            },
          },
        ],
      },
    );
    try {
      stream.update(HERE);
      await stream.whenIdle();
      // Asked for as each layer was prepared, the twins were built in time for the first layers
      // to fade in.
      const before = stream.displayedTiles().map(terrainPyramidTileKey);
      expect(before.length).toBeGreaterThan(0);
      const sample = objects.get(before[0] as string) as THREE.Group;
      expect(isLodFading(sample.children[0] as THREE.Mesh)).toBe(true);
      offset += 1_000;
      stream.updateTransitions();
      expect(lodFadeReady(sample)).toBe(true);

      stream.update(THERE);
      await stream.whenIdle();
      const after = stream.displayedTiles().map(terrainPyramidTileKey);
      const left = before.filter((key) => !after.includes(key));
      const arrived = after.filter((key) => !before.includes(key));
      expect(left.length).toBeGreaterThan(0);
      expect(arrived.length).toBeGreaterThan(0);
      // Leaving: still drawn, by a twin, its tile still in the scene.
      const leaving = left[0] as string;
      expect(objects.get(leaving)?.visible).toBe(true);
      expect(isLodFading(layerMesh(stream, leaving) as THREE.Mesh)).toBe(true);
      expect(stream.object.getObjectByName(`tile:${leaving}`)).toBeDefined();
      // Arriving: drawn by a twin too.
      const arriving = arrived[0] as string;
      expect(objects.get(arriving)?.visible).toBe(true);
      expect(isLodFading(layerMesh(stream, arriving) as THREE.Mesh)).toBe(true);
      expect(stream.stats().resident).toBeGreaterThan(0);

      offset += 1_000;
      stream.updateTransitions();
      expect(objects.get(leaving)?.visible).toBe(false);
      expect(stream.object.getObjectByName(`tile:${leaving}`)).toBeUndefined();
      const settled = objects.get(arriving)?.children[0] as THREE.Mesh;
      expect(isLodFading(settled)).toBe(false);
      expect(settled.material).toBe(material);
    } finally {
      stream.dispose();
    }
  });

  it('keeps bare ground undrawn while one level of ground cover dissolves into another', async () => {
    const real = performance.now.bind(performance);
    let offset = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => real() + offset);
    const pyramid: TerrainPyramidDescriptor = { ...d, rootSize: 64, minLevel: 0, maxLevel: 1 };
    const material = new THREE.MeshBasicMaterial();
    const covers = new Map<string, THREE.Group>();
    const stream = createTerrainPyramidStream(
      pyramid,
      {
        load: async (address) => {
          const size = terrainPyramidTileSize(pyramid, address.level);
          // Each level at its own height: a finer tile's ground stands above its parent's.
          return new Heightfield(new Float32Array(9).fill(0.1 + address.level * 0.1), 3, 3, {
            origin: terrainPyramidTileOrigin(pyramid, address),
            worldSize: [size, size],
            height: pyramid.height,
          });
        },
      },
      {
        maxScreenSpaceError: 100,
        viewDistance: 400,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        prepareObject: prepare,
        layers: [
          {
            id: 'landcover',
            category: 'classification',
            createTile({ address }) {
              const cover = new THREE.Group();
              cover.userData[TERRAIN_COVERS_GROUND] = true;
              cover.add(new THREE.Mesh(new THREE.BoxGeometry(), material));
              covers.set(terrainPyramidTileKey(address), cover);
              return cover;
            },
          },
        ],
      },
    );
    const far = { ...VIEW, position: [32, 300, 32] as [number, number, number] };
    const near = { ...VIEW, position: [32, 4, 32] as [number, number, number] };
    const surfaceMask = (key: string): number | undefined =>
      (stream.object.getObjectByName(`surface:${key}`) as THREE.Mesh | undefined)?.layers.mask;
    const fading = (key: string): boolean =>
      isLodFading(covers.get(key)?.children[0] as THREE.Mesh);
    try {
      stream.update(far);
      await stream.whenIdle();
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toEqual(['0/0/0']);
      // Dissolving in onto bare ground, which shows through it until it is whole.
      expect(fading('0/0/0')).toBe(true);
      expect(surfaceMask('0/0/0')).toBe(1);
      offset += 1_000;
      stream.updateTransitions();
      expect(surfaceMask('0/0/0')).toBe(0);

      // Refined: the root's cover dissolves out through exactly the pixels its children's leave.
      stream.update(near);
      await stream.whenIdle();
      const children = stream.displayedTiles().map(terrainPyramidTileKey);
      expect(children).toHaveLength(4);
      expect(children.every((key) => key.startsWith('1/'))).toBe(true);
      expect(fading('0/0/0')).toBe(true);
      for (const key of children) {
        expect(fading(key)).toBe(true);
        // The children's bare ground stands above the root's cover: drawn, it would show in every
        // pixel left to that cover.
        expect(surfaceMask(key)).toBe(0);
      }
      offset += 1_000;
      stream.updateTransitions();
      for (const key of children) {
        expect(fading(key)).toBe(false);
        expect(surfaceMask(key)).toBe(0);
      }

      // Coarsened: the four children's covers together hand the whole root back.
      stream.update(far);
      await stream.whenIdle();
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toEqual(['0/0/0']);
      expect(fading('0/0/0')).toBe(true);
      expect(surfaceMask('0/0/0')).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('keeps the ground unready to stand on while the level it replaced is still fading out', async () => {
    const real = performance.now.bind(performance);
    let offset = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => real() + offset);
    const pyramid: TerrainPyramidDescriptor = { ...d, rootSize: 64, minLevel: 0, maxLevel: 1 };
    const material = new THREE.MeshBasicMaterial();
    const stream = createTerrainPyramidStream(
      pyramid,
      {
        load: async (address) => {
          const size = terrainPyramidTileSize(pyramid, address.level);
          return new Heightfield(new Float32Array(9).fill(0.1), 3, 3, {
            origin: terrainPyramidTileOrigin(pyramid, address),
            worldSize: [size, size],
            height: pyramid.height,
          });
        },
      },
      {
        maxScreenSpaceError: 100,
        viewDistance: 400,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        prepareObject: prepare,
        layers: [
          {
            id: 'landcover',
            category: 'classification',
            createTile() {
              const cover = new THREE.Group();
              cover.userData[TERRAIN_COVERS_GROUND] = true;
              cover.add(new THREE.Mesh(new THREE.BoxGeometry(), material));
              return cover;
            },
          },
        ],
      },
    );
    const far = { ...VIEW, position: [32, 300, 32] as [number, number, number] };
    const near = { ...VIEW, position: [32, 4, 32] as [number, number, number] };
    try {
      stream.update(far);
      await stream.whenIdle();
      offset += 1_000;
      stream.updateTransitions();
      expect(stream.isAreaReady(16, 16, 2)).toBe(true);

      // Refined: the four children are on screen, but the root's cover is still dissolving out
      // over them, solid to a walker, at its own heights (a coarse tile's can stand far above the
      // finer ground on a slope). Not ready until it has gone.
      stream.update(near);
      await stream.whenIdle();
      expect(
        stream
          .displayedTiles()
          .map(terrainPyramidTileKey)
          .every((key) => key.startsWith('1/')),
      ).toBe(true);
      expect(stream.object.getObjectByName('tile:0/0/0')).toBeDefined();
      expect(stream.isAreaReady(16, 16, 2)).toBe(false);
      offset += 1_000;
      stream.updateTransitions();
      expect(stream.object.getObjectByName('tile:0/0/0')).toBeUndefined();
      expect(stream.isAreaReady(16, 16, 2)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('changes at once without a preparing renderer', async () => {
    const objects = new Map<string, THREE.Group>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 45,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              const group = new THREE.Group();
              group.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
              objects.set(terrainPyramidTileKey(address), group);
              return group;
            },
          },
        ],
      },
    );
    try {
      stream.update(HERE);
      await stream.whenIdle();
      const before = stream.displayedTiles().map(terrainPyramidTileKey);
      stream.update(THERE);
      await stream.whenIdle();
      const after = stream.displayedTiles().map(terrainPyramidTileKey);
      const leaving = before.find((key) => !after.includes(key)) as string;
      expect(objects.get(leaving)?.visible).toBe(false);
      expect(objects.get(leaving)?.children[0]?.userData.materialVariants).toBeUndefined();
    } finally {
      stream.dispose();
    }
  });
});

describe('TerrainLayerFades', () => {
  function ready(object: THREE.Object3D): void {
    object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh !== true) return;
      mesh.userData.materialReady = (variant: THREE.Material): boolean => {
        build(variant);
        return true;
      };
    });
    lodFadeReady(object);
  }

  function layer(): { object: THREE.Group; mesh: THREE.Mesh; root: THREE.Group } {
    const object = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial());
    object.add(mesh);
    const root = new THREE.Group();
    root.add(object);
    return { object, mesh, root };
  }

  it('fades a pass together, or applies it at once when anything in it cannot fade', () => {
    const fades = new TerrainLayerFades(400);
    const a = layer();
    const b = layer();
    ready(a.object);
    // b's twin is still being built: the whole pass changes at once.
    b.mesh.userData.materialReady = (): boolean => false;
    a.object.visible = false;
    fades.request(a.object, true, 'a', a.root);
    fades.request(b.object, false, 'b', b.root);
    expect(fades.commit(0)).toBe(true);
    expect(a.object.visible).toBe(true);
    expect(b.object.visible).toBe(false);
    expect(fades.size).toBe(0);
    ready(b.object);
    // A mesh added after its layer was prepared can never fade: it does not hold the pass back,
    // and draws whole through it.
    const late = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhongMaterial());
    b.object.add(late);
    fades.request(a.object, false, 'a', a.root);
    fades.request(b.object, true, 'b', b.root);
    fades.commit(0);
    expect(a.object.visible).toBe(true);
    expect(b.object.visible).toBe(true);
    expect(fades.lingers('a')).toBe(true);
    expect(fades.fadingIn(b.object)).toBe(true);
    expect(isLodFading(b.mesh)).toBe(true);
    expect(isLodFading(late)).toBe(false);
    expect(a.root.userData[RENDER_MATRICES_STALE]).toBe(true);
  });

  it('never fades just one side of a handover over budget', () => {
    const fades = new TerrainLayerFades(400, 1);
    const a = layer(),
      b = layer();
    ready(a.object);
    ready(b.object);
    a.object.visible = false;
    fades.request(a.object, true, 'a', a.root);
    fades.request(b.object, false, 'b', b.root);
    fades.commit(0);
    expect(fades.size).toBe(0);
    expect(a.object.visible).toBe(true);
    expect(b.object.visible).toBe(false);
  });

  it('reserves an intact parent and descendants when unrelated changes overflow', () => {
    const fades = new TerrainLayerFades(180, 3);
    const other = layer(),
      parent = layer(),
      child = layer(),
      deep = layer();
    for (const entry of [parent, child, deep, other]) ready(entry.object);
    child.object.visible = deep.object.visible = false;
    fades.request(other.object, false, '1/0/0', other.root, 'signs', { level: 1, x: 0, z: 0 });
    fades.request(child.object, true, '2/0/0', child.root, 'cover', { level: 2, x: 0, z: 0 });
    fades.request(deep.object, true, '3/3/2', deep.root, 'cover', { level: 3, x: 3, z: 2 });
    fades.request(parent.object, false, '1/0/0', parent.root, 'cover', { level: 1, x: 0, z: 0 });
    fades.commit(0);
    expect(fades.size).toBe(3);
    expect(other.object.visible).toBe(false);
    for (const incoming of [child, deep])
      expect(fades.leavingWith(incoming.object)).toEqual([{ key: '1/0/0', object: parent.object }]);
    fades.step(181);
    expect(parent.object.visible).toBe(false);
    expect(fades.size).toBe(0);
  });

  it('allows layers to share a tile slot but never exceeds either cap', () => {
    const fades = new TerrainLayerFades(180, 3, 2);
    const advance = (key: string, x: number, id: string) => {
      const { object, root } = layer();
      ready(object);
      object.visible = false;
      fades.request(object, true, key, root, id, { level: 2, x, z: 0 });
      return object;
    };
    const a = advance('2/0/0', 0, 'cover');
    const b = advance('2/1/0', 1, 'cover');
    fades.commit(0);
    expect(fades.size).toBe(2);
    const tooFar = advance('2/2/0', 2, 'cover');
    const c = advance('2/1/0', 1, 'trees');
    fades.commit(10);
    expect(fades.fadingIn(tooFar)).toBe(false);
    expect(tooFar.visible).toBe(true);
    expect([a, b, c].every((o) => fades.fadingIn(o))).toBe(true);
    const full = advance('2/0/0', 0, 'trees');
    fades.commit(20);
    expect(fades.fadingIn(full)).toBe(false);
    expect(fades.size).toBe(3);
    fades.step(200);
    expect(fades.size).toBe(0);
  });

  it('fits a three-layer family while a two-tile flight handoff finishes', () => {
    const fades = new TerrainLayerFades(180, 18, 7);
    const request = (key: string, id: string, visible: boolean) => {
      const { object, root } = layer();
      ready(object);
      object.visible = !visible;
      const [level, x, z] = key.split('/').map(Number) as [number, number, number];
      fades.request(object, visible, key, root, id, { level, x, z });
    };
    // Reproduce the overlapping groups seen on a flight round Bellevue.
    request('13/1315/2861', 'land', false);
    request('14/2630/5722', 'land', true);
    request('14/2630/5722', 'human', true);
    fades.commit(0);
    expect(fades.size).toBe(3);
    for (const id of ['water', 'land', 'human']) {
      request('11/328/714', id, false);
      for (const x of [656, 657]) for (const z of [1428, 1429]) request(`12/${x}/${z}`, id, true);
    }
    fades.commit(75);
    expect(fades.size).toBe(18);
    fades.step(190);
    expect(fades.size).toBe(15);
    expect(fades.lingers('11/328/714')).toBe(true);
    expect(fades.lingers('13/1315/2861')).toBe(false);
    fades.step(300);
    expect(fades.size).toBe(0);
  });

  it('isolates a pending twin without splitting its own family', () => {
    const fades = new TerrainLayerFades(180, 6);
    const a = layer(),
      b = layer(),
      c = layer();
    ready(a.object);
    ready(c.object);
    b.mesh.userData.materialReady = () => false;
    b.object.visible = c.object.visible = false;
    fades.request(a.object, false, '1/0/0', a.root, 'cover', { level: 1, x: 0, z: 0 });
    fades.request(b.object, true, '2/0/0', b.root, 'cover', { level: 2, x: 0, z: 0 });
    fades.request(c.object, true, '2/3/3', c.root, 'cover', { level: 2, x: 3, z: 3 });
    fades.commit(0);
    expect(a.object.visible).toBe(false);
    expect(b.object.visible).toBe(true);
    expect(fades.size).toBe(1);
    expect(fades.fadingIn(c.object)).toBe(true);
    fades.dispose();
  });

  it('cuts a fade the camera turns back from', () => {
    const fades = new TerrainLayerFades(400);
    const a = layer();
    ready(a.object);
    fades.request(a.object, false, 'a', a.root);
    fades.commit();
    expect(fades.lingers('a')).toBe(true);
    // Wanted again: whole at once.
    fades.request(a.object, true, 'a', a.root);
    expect(fades.lingers('a')).toBe(false);
    expect(a.object.visible).toBe(true);
    expect(isLodFading(a.mesh)).toBe(false);
    a.object.visible = false;
    fades.request(a.object, true, 'a', a.root);
    fades.commit();
    expect(fades.fadingIn(a.object)).toBe(true);
    // Fading in and wanted gone: hidden at once.
    fades.request(a.object, false, 'a', a.root);
    expect(a.object.visible).toBe(false);
    expect(fades.size).toBe(0);
  });

  it('does not let a cover fading in hide the ground, as the stream asks', () => {
    const fades = new TerrainLayerFades(400);
    const a = layer();
    a.object.userData[TERRAIN_COVERS_GROUND] = true;
    ready(a.object);
    a.object.visible = false;
    fades.request(a.object, true, 'a', a.root);
    fades.commit(performance.now());
    expect(fades.fadingIn(a.object)).toBe(true);
    expect(fades.step(performance.now() + 1_000)).toEqual(new Set(['a']));
    expect(fades.fadingIn(a.object)).toBe(false);
  });
});
