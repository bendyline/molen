import type { MaterialResolver } from '@bendyline/molen-client';
import type { MatGraphDoc } from '@bendyline/molen-materials';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createBuildingCellLod } from '../../src/client/building-lod';
import { createBuildingWeathering } from '../../src/client/building-weathering';
import { GLASS_TINT_SCALE } from '../../src/client/materials';
import {
  createLayeredMaterialSet,
  type SurfaceTextureArray,
  type SurfaceTextureLayers,
} from '../../src/client/surface-materials';
import {
  CELL_VERTEX_STRIDE,
  type PreparedBuildingCell,
  prepareBuildingCells,
} from '../../src/kernel/building-cells';
import { surfaceMeanFactor, TEXTURED_SURFACE_MEAN } from '../../src/kernel/distant-look';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import type { MaterialSlot } from '../../src/kernel/types';

const LAYER = 100;

function fakeArray(): SurfaceTextureArray & { added: number[] } {
  const added: number[] = [];
  return {
    added,
    texture: new THREE.Texture(),
    get bytes() {
      return added.length * LAYER;
    },
    bytesWith: (count) => (added.length + count) * LAYER,
    add: async (data) => added.push(data[0] as number) - 1,
    dispose: vi.fn(),
  };
}

const fakeLayers = () =>
  ({ size: 64, color: fakeArray(), normal: fakeArray() }) satisfies SurfaceTextureLayers;

const surface = (over: object = {}) => ({
  size: 64,
  color: new Uint8Array([1]),
  normal: new Uint8Array([2]),
  roughness: 0.9,
  metalness: 0,
  mean: [0.5, 0.5, 0.5],
  ...over,
});

type Bake = (source: string | MatGraphDoc) => Promise<object | undefined>;

/** Bakes every ref alike unless told otherwise; the grain is the one graph passed whole. */
function fakeResolver(bake: Bake = async () => surface()) {
  const bakeSurface = vi.fn(bake);
  const acquire = vi.fn(
    async () =>
      new THREE.MeshStandardMaterial({
        map: new THREE.DataTexture(new Uint8Array(16), 2, 2),
        alphaTest: 0.5,
      }),
  );
  return {
    bakeSurface,
    acquire,
    resolver: { bakeSurface, acquire, release: vi.fn() } as unknown as MaterialResolver,
  };
}

interface Row {
  color: number[];
  layer: number;
  roughness: number;
  metalness: number;
  relief: number;
  grain: number;
}

const compiled = (material: THREE.Material): THREE.WebGLProgramParametersWithUniforms => {
  const { vertexShader, fragmentShader, uniforms } = THREE.ShaderLib.standard;
  const shader = {
    vertexShader,
    fragmentShader,
    uniforms: { ...uniforms },
  } as unknown as THREE.WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
  return shader;
};

/** What a material's shader reads for a row: its own, or a number's. */
function rowOf(material: THREE.Material, number?: number): Row {
  const { uniforms } = compiled(material);
  const at = number ?? (uniforms.surfaceRow?.value as number);
  const data = (uniforms.surfaceTable?.value as THREE.DataTexture).image.data as Float32Array;
  const v = Array.from(data.subarray(at * 8, at * 8 + 8));
  return {
    color: v.slice(0, 3),
    layer: v[3] as number,
    roughness: v[4] as number,
    metalness: v[5] as number,
    relief: v[6] as number,
    grain: v[7] as number,
  };
}

function cellOf(...groups: [MaterialSlot, string][]): PreparedBuildingCell {
  const out = new MeshBufferBuilder();
  groups.forEach(([slot, ref], i) => {
    const x = i * 10;
    out.addQuad(
      slot,
      ref,
      [
        [x, 0, 0],
        [x + 4, 0, 0],
        [x + 4, 3, 0],
        [x, 3, 0],
      ],
      [0, 0, 1],
      [
        [0, 0],
        [4, 0],
        [4, 3],
        [0, 3],
      ],
      [0.5, 0.5, 0.5],
    );
  });
  const cells = prepareBuildingCells(out.finalize(), 512);
  expect(cells).toHaveLength(1);
  return cells[0] as PreparedBuildingCell;
}

const policy = { viewportHeight: 1_000, maxPixelError: 1 };
const nearest = (lod: ReturnType<typeof createBuildingCellLod>): THREE.Mesh =>
  lod.levels[0]?.object as THREE.Mesh;

describe('layered building materials', () => {
  it('draws a cell of many surfaces with two materials, its vertices naming their rows', async () => {
    const { resolver } = fakeResolver();
    const set = createLayeredMaterialSet(resolver, fakeLayers());
    const cell = cellOf(
      ['window', 'matgraph:test_pane'],
      ['wall', 'matgraph:test_brick'],
      ['trim', 'palette:#ff0000'],
      ['wall', 'matgraph:test_stone'],
    );
    const flat = new THREE.MeshStandardMaterial();
    const mesh = nearest(createBuildingCellLod(cell, set, flat, policy));
    expect(mesh.material).toEqual([
      set.numbered.materialFor('wall'),
      set.numbered.materialFor('window'),
    ]);
    expect(mesh.geometry.groups).toEqual([
      { start: 0, count: 18, materialIndex: 0 },
      { start: 18, count: 6, materialIndex: 1 },
    ]);
    // No copy of the indices in an order of its own.
    expect(mesh.geometry.index?.array).toBe(cell.indices);

    const numbers = mesh.geometry.getAttribute('surface');
    for (const { start, count, slot, materialRef } of cell.groups)
      for (const vertex of cell.indices.subarray(start, start + count))
        expect(numbers.getX(vertex) + 128).toBe(set.numbered.numberOf(slot, materialRef));

    // Drawn again, as after a trip away or by another set: the same numbers.
    const before = cell.normals.slice();
    const other = createLayeredMaterialSet(fakeResolver().resolver, fakeLayers());
    createBuildingCellLod(cell, other, flat, policy);
    expect(cell.normals).toEqual(before);
    expect(other.numbered.numberOf('wall', 'matgraph:test_brick')).toBe(
      set.numbered.numberOf('wall', 'matgraph:test_brick'),
    );
    set.dispose();
    other.dispose();
    flat.dispose();
  });

  it('shows a flat color until a texture is in, then the texture, in the same material', async () => {
    const { resolver, bakeSurface } = fakeResolver();
    const layers = fakeLayers();
    const set = createLayeredMaterialSet(resolver, layers);
    const ref = 'matgraph:test_brick';
    const wall = set.materialFor('wall', ref) as THREE.MeshStandardMaterial;
    const number = set.numbered.numberOf('wall', ref) as number;
    const shared = set.numbered.materialFor('wall');
    // Vertices of a model tint the texture; those of a cell carry its mean already.
    expect(rowOf(wall)).toMatchObject({ layer: -1, relief: -1, grain: 0 });
    for (const c of rowOf(wall).color) expect(c).toBeCloseTo(TEXTURED_SURFACE_MEAN, 5);
    expect(rowOf(shared, number).color).toEqual([1, 1, 1]);
    const version = wall.version;

    await set.prepare([ref]);
    await vi.waitFor(() => expect(layers.normal.added).toHaveLength(2));
    expect(rowOf(wall)).toMatchObject({ color: [1, 1, 1], layer: 0, relief: 0, grain: 1 });
    expect(rowOf(wall).roughness).toBeCloseTo(0.9, 5);
    const mean = surfaceMeanFactor('wall', ref);
    rowOf(shared, number).color.forEach((c, i) => {
      expect(c).toBeCloseTo(1 / (mean[i] as number), 4);
    });
    // The same objects and program: nothing for the renderer to compile.
    expect(set.materialFor('roof', ref)).toBe(wall);
    expect(wall.version).toBe(version);
    await set.prepare([ref]);
    expect(bakeSurface.mock.calls.filter(([source]) => source === ref)).toHaveLength(1);
    // The grain was baked once, for all.
    expect(bakeSurface).toHaveBeenCalledTimes(2);
    expect(compiled(wall).uniforms.surfaceGrain?.value.toArray()).toEqual([1, 1, 2]);
    set.dispose();
    expect(layers.color.dispose).toHaveBeenCalledOnce();
    expect(layers.normal.dispose).toHaveBeenCalledOnce();
  });

  it('tints generated glass, leaves authored glass untinted, and grains neither', async () => {
    const set = createLayeredMaterialSet(fakeResolver().resolver, fakeLayers());
    const ref = 'matgraph:test_pane';
    const authored = set.materialFor('window', ref) as THREE.MeshPhysicalMaterial;
    const generated = set.generatedMaterialFor?.('window', ref) as THREE.MeshPhysicalMaterial;
    await set.prepare([ref]);
    expect(authored).not.toBe(generated);
    for (const glass of [authored, generated, set.numbered.materialFor('window')])
      expect((glass as THREE.MeshPhysicalMaterial).ior).toBeGreaterThan(2);
    // Below 0: its vertex colors mean something else, and the shader sets them aside.
    expect(rowOf(authored)).toMatchObject({ color: [1, 1, 1], grain: -1 });
    rowOf(generated).color.forEach((c, i) => {
      expect(c).toBeCloseTo(GLASS_TINT_SCALE[i] as number, 5);
    });
    expect(rowOf(generated).grain).toBe(0);
    set.dispose();
  });

  it('grains rough surfaces only: not metal, not glaze', async () => {
    const looks: Record<string, object> = {
      'matgraph:test_glaze': { roughness: 0.3 },
      'matgraph:test_metal': { roughness: 0.9, metalness: 1 },
      'matgraph:test_paint': { roughness: 0.65 },
    };
    const { resolver } = fakeResolver(async (source) =>
      surface(typeof source === 'string' ? looks[source] : {}),
    );
    const set = createLayeredMaterialSet(resolver, fakeLayers());
    await set.prepare(Object.keys(looks));
    const grain = Object.keys(looks).map((ref) => rowOf(set.materialFor('wall', ref)).grain);
    expect(grain[0]).toBe(0);
    expect(grain[1]).toBe(0);
    expect(grain[2]).toBeCloseTo(0.5, 5);
    set.dispose();
  });

  it('gives a surface no layer can hold a material of its own, in place', async () => {
    const { resolver, acquire } = fakeResolver(async (source) =>
      source === 'matgraph:test_screen' ? undefined : surface(),
    );
    const prepareChange = vi.fn(async () => {});
    const set = createLayeredMaterialSet(resolver, fakeLayers(), { prepareChange });
    const early = set.materialFor('wall', 'matgraph:test_screen') as THREE.MeshStandardMaterial;
    expect(early.alphaTest).toBe(0);
    await set.prepare(['matgraph:test_screen']);
    expect(acquire).toHaveBeenCalledOnce();
    expect(early.alphaTest).toBe(0.5);
    expect(early.map).not.toBeNull();
    expect(compiled(early).fragmentShader).not.toContain('surfaceColors');
    expect(prepareChange).toHaveBeenCalled();
    expect(set.failures.size).toBe(0);
    set.dispose();
  });

  it('leaves surfaces flat once the budget is spent, and says which failed', async () => {
    const { resolver } = fakeResolver(async (source) => {
      if (source === 'matgraph:test_broken') throw new Error('no such graph');
      return surface();
    });
    const layers = fakeLayers();
    const set = createLayeredMaterialSet(resolver, layers, {
      concurrency: 1,
      maxTextureBytes: 3 * LAYER,
    });
    const refs = ['matgraph:test_one', 'matgraph:test_two', 'matgraph:test_broken'];
    await set.prepare(refs);
    expect(rowOf(set.materialFor('wall', refs[0] as string)).layer).toBe(0);
    expect(rowOf(set.materialFor('wall', refs[1] as string)).layer).toBe(-1);
    expect([...set.failures]).toEqual([[refs[2], 'no such graph']]);
    expect(set.textureBytes).toBeLessThanOrEqual(3 * LAYER);
    set.dispose();
    expect(set.textureBytes).toBe(0);
  });

  it('bakes what a cell is drawn with when asked to prepare on use', async () => {
    const { resolver, bakeSurface } = fakeResolver();
    const set = createLayeredMaterialSet(resolver, fakeLayers(), { prepareOnUse: true });
    const flat = new THREE.MeshStandardMaterial();
    createBuildingCellLod(cellOf(['wall', 'matgraph:test_brick']), set, flat, policy);
    await set.prepare([]);
    expect(bakeSurface).toHaveBeenCalledWith('matgraph:test_brick', 64);
    set.dispose();
    flat.dispose();
  });

  it('adds itself to the lit shader beside the weathering, and refuses one it does not know', () => {
    const set = createLayeredMaterialSet(fakeResolver().resolver, fakeLayers(), {
      decorate: createBuildingWeathering(),
    });
    const material = set.numbered.materialFor('wall');
    const { vertexShader, fragmentShader } = compiled(material);
    expect(vertexShader).toContain('texelFetch(surfaceTable');
    expect(fragmentShader).toContain('buildingWeather()');
    expect(fragmentShader.indexOf('texture(surfaceColors')).toBeGreaterThan(-1);
    expect(material.customProgramCacheKey()).toContain('worldgen-surface@');
    // One program for every opaque surface, a model's own material included.
    expect(set.materialFor('wall', 'matgraph:test_brick').customProgramCacheKey()).toBe(
      material.customProgramCacheKey(),
    );
    const stray = { vertexShader: '', fragmentShader: '', uniforms: {} };
    expect(() => material.onBeforeCompile(stray as never, {} as THREE.WebGLRenderer)).toThrow(
      'color_vertex',
    );
    set.dispose();
  });

  it('keeps every vertex of a cell with the surface that draws it', () => {
    const cell = cellOf(
      ['window', 'matgraph:test_pane'],
      ['wall', 'matgraph:test_brick'],
      ['roof', 'matgraph:test_slate'],
    );
    expect(cell.groups.map(({ slot }) => slot)).toEqual(['wall', 'roof', 'window']);
    cell.groups.forEach(({ start, count }, place) => {
      for (const vertex of cell.indices.subarray(start, start + count))
        expect((cell.normals[vertex * CELL_VERTEX_STRIDE + 3] as number) + 128).toBe(place);
    });
  });

  it('gives an authored model the grain of its walls, by position', async () => {
    const { resolver, bakeSurface } = fakeResolver();
    const layers = fakeLayers();
    const set = createLayeredMaterialSet(resolver, layers);
    const stone = new THREE.MeshStandardMaterial({ roughness: 0.65 });
    const key = stone.customProgramCacheKey();
    set.grainModel(stone);
    // No surface has asked for a texture yet: a landmark alone fetches the grain.
    await vi.waitFor(() => expect(layers.color.added).toHaveLength(1));
    expect(bakeSurface).toHaveBeenCalledTimes(1);
    const { uniforms, fragmentShader, vertexShader } = compiled(stone);
    expect(uniforms.grainAmount?.value).toBeCloseTo(0.5);
    expect(uniforms.surfaceColors?.value).toBe(layers.color.texture);
    await vi.waitFor(() => expect((uniforms.surfaceGrain?.value as THREE.Vector3).x).toBe(0));
    expect(stone.customProgramCacheKey()).not.toBe(key);
    // Turned with the model but not moved, or a rebased view would drag it along the walls.
    expect(vertexShader).toContain('vGrainAt = mat3(modelMatrix) * transformed;');
    expect(fragmentShader).toContain('normal = normalize(normal + (viewMatrix');
    set.dispose();
  });

  it('leaves polished, metal and relief-mapped models as they are', () => {
    const { resolver, bakeSurface } = fakeResolver();
    const set = createLayeredMaterialSet(resolver, fakeLayers());
    for (const material of [
      new THREE.MeshStandardMaterial({ roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 1 }),
      new THREE.MeshStandardMaterial({ roughness: 0.9, normalMap: new THREE.Texture() }),
    ]) {
      const key = material.customProgramCacheKey();
      set.grainModel(material);
      expect(material.customProgramCacheKey()).toBe(key);
    }
    expect(bakeSurface).not.toHaveBeenCalled();
    set.dispose();
  });
});
