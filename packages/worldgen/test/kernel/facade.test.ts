import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { ArchStyleDoc } from '../../src/kernel/archstyle-types';
import { generateWorldgenBatch } from '../../src/kernel/batch';
import { type BuildingGenerateInput, generateBuilding } from '../../src/kernel/building';
import { buildFacade, buildOpeningFrames, type FacadeInput } from '../../src/kernel/facade';
import { distancePointToRing, pointInRing, ringBounds } from '../../src/kernel/geometry2d';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { WHITE_REF, WINDOW_GLASS } from '../../src/kernel/recipe';
import { resolveStylePackDocuments } from '../../src/kernel/stylepack';
import { FLAT_GROUND, type MeshBuffers, type Vec2 } from '../../src/kernel/types';
import '../../src/kernel';
import { STOOP_STONE } from '../../src/kernel/stoops';
import { TEST_PACK_DOCS, TEST_PACK_ROOT, testStyle } from '../helpers/pack';
import { SHAPES } from '../helpers/shapes';

const identity = { name: 'test.pack', version: '1' };

const TEXTURED_MATERIALS = {
  wall: {
    choices: [{ ref: 'matgraph:test.pack.wall', weight: 1 }],
    tint: 'none',
    uv: 'meters',
    uvScale: [3, 2],
    uvOffset: 'none',
    uvMirror: false,
  },
  roof: {
    choices: [{ ref: 'matgraph:test.pack.roof', weight: 1 }],
    tint: 'none',
    uv: 'meters',
    uvScale: [2, 2],
    uvOffset: 'none',
    uvMirror: false,
  },
  trim: {
    choices: [{ ref: 'palette:#f2efe6', weight: 1 }],
    tint: 'none',
    uv: 'meters',
    uvOffset: 'none',
    uvMirror: false,
  },
  foundation: {
    choices: [{ ref: 'palette:#8a8580', weight: 1 }],
    tint: 'none',
    uv: 'meters',
    uvOffset: 'none',
    uvMirror: false,
  },
  window: {
    choices: [{ ref: 'matgraph:test.pack.window', weight: 1 }],
    tint: 'none',
    uv: 'cell',
    uvOffset: 'none',
    uvMirror: false,
  },
};

function style(overrides: Record<string, unknown>): ArchStyleDoc {
  const parsed = validateByKind('archstyle' as never, testStyle('test.pack.facade', overrides));
  if (!parsed.ok) throw new Error(parsed.formatted);
  return parsed.value as ArchStyleDoc;
}

const GABLE_ONLY = {
  perWing: true,
  ridge: 'long-axis',
  overhang: { min: 0.5, max: 0.5 },
  complexFootprint: 'wings',
  choices: [{ type: 'gable', weight: 1, pitchDeg: { min: 35, max: 35 } }],
  fallback: 'flat',
};

const FLAT_ONLY = {
  perWing: true,
  ridge: 'long-axis',
  overhang: { min: 0.5, max: 0.5 },
  complexFootprint: 'flat',
  choices: [
    { type: 'flat', weight: 1, parapet: { height: { min: 0.6, max: 0.6 }, thickness: 0.3 } },
  ],
  fallback: 'flat',
};

function build(
  doc: ArchStyleDoc,
  overrides: Partial<BuildingGenerateInput> = {},
): ReturnType<typeof generateBuilding> & { buffers: MeshBuffers } {
  const out = new MeshBufferBuilder();
  const result = generateBuilding(
    {
      request: { identity: 'f:1', labels: ['house'], outline: SHAPES.box as Vec2[], levels: 2 },
      style: doc,
      pack: identity,
      ground: FLAT_GROUND,
      tier: 0,
      ...overrides,
    },
    out,
  );
  return { ...result, buffers: out.finalize() };
}

function uvRange(buffers: MeshBuffers, slot: string): { u: number; v: number } {
  let u = 0;
  let v = 0;
  for (const group of buffers.groups) {
    if (group.slot !== slot) continue;
    for (let index = group.start; index < group.start + group.count; index++) {
      const vertex = buffers.indices[index] as number;
      u = Math.max(u, Math.abs(buffers.uvs[vertex * 2] as number));
      v = Math.max(v, Math.abs(buffers.uvs[vertex * 2 + 1] as number));
    }
  }
  return { u, v };
}

describe('facades', () => {
  it('keeps structural door frames open and inexpensive while near frames have real depth', () => {
    const outline: Vec2[] = [
      [0, 0],
      [8, 0],
      [8, 6],
      [0, 6],
    ];
    const opening = { edge: 0, start: 3, end: 5, bottom: 0, top: 2.5, kind: 'door' as const };
    for (const relief of [false, true]) {
      const builder = new MeshBufferBuilder();
      buildOpeningFrames(
        outline,
        [opening],
        { slot: 'trim', ref: WHITE_REF, color: [1, 1, 1] },
        relief,
        builder,
      );
      const mesh = builder.finalize();
      expect(mesh.vertexCount).toBeLessThanOrEqual(relief ? 24 : 12);
      // No triangle covers the doorway or forms a threshold across its bottom.
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const vertices = [...mesh.indices.slice(i, i + 3)];
        const x = vertices.reduce((sum, v) => sum + (mesh.positions[v * 3] ?? 0), 0) / 3;
        const y = vertices.reduce((sum, v) => sum + (mesh.positions[v * 3 + 1] ?? 0), 0) / 3;
        expect(x > opening.start && x < opening.end && y < opening.top).toBe(false);
      }
      expect(Math.min(...mesh.positions.filter((_, i) => i % 3 === 2))).toBeCloseTo(
        relief ? -0.22 : -0.045,
      );
    }
  });

  it('keeps a bare door on a simplified facade, for eight vertices', () => {
    const raw = testStyle('test.pack.entry', { roof: GABLE_ONLY }) as Record<string, unknown>;
    const withEntrance = (entrance: boolean): ArchStyleDoc => {
      const parsed = validateByKind('archstyle' as never, {
        ...raw,
        facade: {
          ...(raw.facade as object),
          ...(entrance
            ? { details: { entrance: { width: 1.1, height: 2.1, style: 'single' } } }
            : {}),
        },
      });
      if (!parsed.ok) throw new Error(parsed.formatted);
      return parsed.value as ArchStyleDoc;
    };
    const doored = withEntrance(true),
      blank = withEntrance(false);
    const simple = build(doored, { simplified: true });
    const plain = build(blank, { simplified: true });
    const slotVertices = (buffers: MeshBuffers, slot: string): number =>
      new Set(
        buffers.groups
          .filter((group) => group.slot === slot)
          .flatMap((group) => [...buffers.indices.slice(group.start, group.start + group.count)]),
      ).size;
    // A leaf and its light, with no frame, handle or threshold. The leaf is the only trim a
    // simplified facade has, and the door takes the ground-floor window bay it stands in.
    expect(slotVertices(plain.buffers, 'trim')).toBe(0);
    expect(slotVertices(simple.buffers, 'trim')).toBe(4);
    expect(simple.buffers.vertexCount - plain.buffers.vertexCount).toBeGreaterThan(0);
    expect(simple.buffers.vertexCount - plain.buffers.vertexCount).toBeLessThanOrEqual(8);
    // The detailed building draws the same door its own way, in place of a framed window.
    expect(build(doored).buffers.positions).not.toEqual(build(blank).buffers.positions);
    // Walls and roof alone carry no facade, so no door either.
    expect(build(doored, { tier: 2 }).buffers.vertexCount).toBe(
      build(blank, { tier: 2 }).buffers.vertexCount,
    );
    // A raised part has no ground to enter from.
    const raised = { identity: 'f:2', labels: ['house'], outline: SHAPES.box as Vec2[] };
    expect(
      build(doored, { simplified: true, request: { ...raised, height: 9, minHeight: 3 } }).buffers
        .vertexCount,
    ).toBe(
      build(blank, { simplified: true, request: { ...raised, height: 9, minHeight: 3 } }).buffers
        .vertexCount,
    );
  });

  it('emits punched windows and bands at full detail and drops them at coarser tiers', () => {
    const doc = style({ roof: GABLE_ONLY });
    const full = build(doc);
    expect(full.facade?.windows).toBeGreaterThan(4);
    expect(full.facade?.bands).toBeGreaterThan(0);
    expect(full.buffers.groups.some((group) => group.slot === 'window')).toBe(true);
    expect(full.buffers.groups.some((group) => group.slot === 'trim')).toBe(true);
    const coarse = build(doc, { tier: 2 });
    expect(coarse.facade).toBeUndefined();
    expect(coarse.buffers.groups.some((group) => group.slot === 'window')).toBe(false);
    const again = build(doc);
    expect(again.facade).toEqual(full.facade);
  });

  it('keeps a row of windows on every floor and the same roof in the budget fallback', () => {
    const doc = style({ roof: GABLE_ONLY, materials: TEXTURED_MATERIALS });
    const request = {
      identity: 'large-facade',
      labels: ['house'],
      outline: [
        [0, 0],
        [60, 0],
        [60, 12],
        [0, 12],
      ] as Vec2[],
      levels: 8,
    };
    const full = build(doc, { request });
    const simple = build(doc, { request, simplified: true });
    expect(simple.record?.roof).toBe(full.record?.roof);
    expect(simple.record?.height).toBe(full.record?.height);
    expect(simple.facade?.bands).toBe(0);
    expect(simple.props).toHaveLength(0);
    expect(simple.buffers.vertexCount).toBeLessThan(full.buffers.vertexCount / 2);
    expect(simple.buffers.groups.every((group) => group.materialRef === WHITE_REF)).toBe(true);
    const windowVertices = (buffers: MeshBuffers): number[] =>
      buffers.groups
        .filter((group) => group.slot === 'window')
        .flatMap((group) => [...buffers.indices.slice(group.start, group.start + group.count)]);
    // The long walls draw one strip per floor; every floor that has windows at full detail
    // still has them, at the same sill and head heights.
    const levels = (buffers: MeshBuffers): number[] =>
      [
        ...new Set(
          windowVertices(buffers).map((v) =>
            Math.round((buffers.positions[v * 3 + 1] as number) * 100),
          ),
        ),
      ].sort((a, b) => a - b);
    expect(levels(simple.buffers)).toEqual(levels(full.buffers));
    expect(simple.facade?.windows).toBeGreaterThan(4 * 3 * 2);
    // The building's glass tone (a tint of `WINDOW_GLASS`'s value), not the white that would
    // read as filled-in windows.
    const tone = simple.recipe?.parts.window.color ?? [1, 1, 1];
    expect(Math.abs(tone[0] - WINDOW_GLASS[0])).toBeLessThan(0.2);
    for (const vertex of windowVertices(simple.buffers)) {
      expect(simple.buffers.colors[vertex * 3]).toBe(Math.round(tone[0] * 255));
    }
    const seamed = build(doc, {
      request: { ...request, clipped: true, seamEdges: [0, 1, 2, 3] },
      simplified: true,
    });
    expect(seamed.record?.roof).toBe('flat');
    expect(seamed.facade?.windows).toBe(0);
    expect(build(doc, { simplified: true, tier: 99 }).box).toBeDefined();
  });

  it('glazes the ground floor as a storefront and skips windows on seam edges', () => {
    const doc = style({
      roof: FLAT_ONLY,
      facade: {
        bays: { width: { min: 3, max: 3 }, cornerMargin: 0.5 },
        windows: {
          style: 'ribbon',
          width: { min: 1, max: 1 },
          height: { min: 1.2, max: 1.2 },
          sill: { min: 0.9, max: 0.9 },
          probabilityPerBay: 1,
          groundFloor: 'storefront',
        },
        bands: { base: { height: { min: 0, max: 0 } }, floorLines: true },
      },
    });
    const result = build(doc);
    const ring = SHAPES.box as Vec2[];
    const expectedWindows = ring.reduce((sum, a, index) => {
      const b = ring[(index + 1) % ring.length] as Vec2;
      return sum + Math.floor((Math.hypot(b[0] - a[0], b[1] - a[1]) - 1) / 3);
    }, 0);
    expect(result.facade?.storefronts).toBe(4);
    expect(result.facade?.windows).toBe(expectedWindows);
    // One quad per ribbon regardless of the gradient. Coarse glass stays uniform.
    const panes = (mesh: MeshBuffers) => mesh.groups.filter((g) => g.slot === 'window');
    const flat = build(doc, { simplified: true }).buffers;
    expect(panes(result.buffers)).toHaveLength(1);
    expect(panes(result.buffers)[0]?.count).toBe(8 * 6);
    const reds = (mesh: MeshBuffers) => {
      const glass = panes(mesh)[0];
      if (!glass) throw new Error('missing glass');
      return new Set(
        Array.from(
          mesh.indices.slice(glass.start, glass.start + glass.count),
          (vertex) => mesh.colors[vertex * 3],
        ),
      );
    };
    expect(reds(result.buffers).size).toBeGreaterThan(1);
    expect(reds(flat).size).toBe(1);
    const seamed = build(doc, {
      request: {
        identity: 'f:2',
        labels: ['house'],
        outline: SHAPES.box as Vec2[],
        levels: 2,
        clipped: true,
        seamEdges: [0, 1],
      },
    });
    expect(seamed.facade?.storefronts).toBe(2);
  });

  it('scales metric UVs by uvScale and folds textured refs under collapseMaterials', () => {
    const doc = style({ roof: FLAT_ONLY, materials: TEXTURED_MATERIALS });
    const textured = build(doc, { tier: 2 });
    expect(textured.buffers.groups.map((group) => group.materialRef)).toContain(
      'matgraph:test.pack.wall',
    );
    const walls = uvRange(textured.buffers, 'wall');
    expect(walls.u).toBeCloseTo(12 / 3, 5);
    expect(walls.v).toBeCloseTo((textured.record?.height ?? 0) / 2, 5);
    const collapsed = build(doc, { tier: 2, collapseMaterials: true });
    expect(collapsed.buffers.groups.every((group) => group.materialRef === WHITE_REF)).toBe(true);
    expect(collapsed.buffers.vertexCount).toBe(textured.buffers.vertexCount);
  });

  it('caps mesh groups per batch by collapsing later buildings', async () => {
    const root = structuredClone(TEST_PACK_ROOT) as Record<string, unknown>;
    const docs: Record<string, unknown> = {
      ...structuredClone(TEST_PACK_DOCS),
      'house.archstyle.json': testStyle('test.pack.house', {
        roof: FLAT_ONLY,
        materials: TEXTURED_MATERIALS,
      }),
      'materials/wall.json': {
        format: 'molen/matgraph@1',
        nodes: [{ id: 'n', type: 'const', params: { value: [0.8, 0.8, 0.8, 1] } }],
        outputs: { baseColor: 'n' },
      },
    };
    docs['materials/roof.json'] = docs['materials/wall.json'];
    docs['materials/window.json'] = docs['materials/wall.json'];
    root.materials = {
      'test.pack.wall': 'materials/wall.json',
      'test.pack.roof': 'materials/roof.json',
      'test.pack.window': 'materials/window.json',
    };
    const pack = await resolveStylePackDocuments(root, async (path) => docs[path]);
    const buildings = [0, 1, 2].map((index) => ({
      identity: `f:${index}`,
      labels: ['house'],
      outline: (SHAPES.box as Vec2[]).map(([x, z]): Vec2 => [x + index * 30, z]),
      levels: 2,
    }));
    const loose = generateWorldgenBatch({ buildings, pack, budgets: { maxMaterialGroups: 12 } });
    expect(loose.stats.materialsCollapsed).toBe(0);
    expect(loose.buildings?.groups.length).toBeGreaterThanOrEqual(4);
    const tight = generateWorldgenBatch({ buildings, pack, budgets: { maxMaterialGroups: 3 } });
    expect(tight.stats.materialsCollapsed).toBeGreaterThan(0);
    expect(tight.stats.buildingsRendered).toBe(3);
    expect(tight.buildings?.groups.length).toBeLessThanOrEqual(3);
    // A budget facade (no building here is detailed) keeps its textures too: they cost no
    // vertex, and a street drawn in flat palette colors is a row of painted boxes.
    const budget = generateWorldgenBatch({
      buildings,
      pack,
      budgets: { detailedCount: 0, maxMaterialGroups: 12 },
    });
    expect(budget.stats.materialsCollapsed).toBe(0);
    const refs = budget.buildings?.groups.map((group) => group.materialRef) ?? [];
    expect(refs).toContain('matgraph:test.pack.wall');
    expect(refs).toContain('matgraph:test.pack.roof');
    expect(refs).toContain('matgraph:test.pack.window');
    // Without the groups for them it is drawn flat, vertex for vertex the same building.
    const flat = generateWorldgenBatch({
      buildings,
      pack,
      budgets: { detailedCount: 0, maxMaterialGroups: 3 },
    });
    expect(flat.stats.materialsCollapsed).toBe(3);
    expect(flat.buildings?.groups.every((group) => group.materialRef === WHITE_REF)).toBe(true);
    expect(flat.buildings?.groups.length).toBeLessThanOrEqual(3);
    expect(flat.stats.vertices).toBe(budget.stats.vertices);
  });

  it('keeps the surfaces a full batch already draws on a building that does not fit', async () => {
    // One wall and one window for the whole street, and eight roof coverings: more than fit.
    const roofs = Array.from({ length: 8 }, (_, index) => `test.pack.roof${index}`);
    const graph = {
      format: 'molen/matgraph@1',
      nodes: [{ id: 'n', type: 'const', params: { value: [0.8, 0.8, 0.8, 1] } }],
      outputs: { baseColor: 'n' },
    };
    const root = structuredClone(TEST_PACK_ROOT) as Record<string, unknown>;
    const docs: Record<string, unknown> = {
      ...structuredClone(TEST_PACK_DOCS),
      'house.archstyle.json': testStyle('test.pack.house', {
        roof: FLAT_ONLY,
        materials: {
          ...TEXTURED_MATERIALS,
          roof: {
            ...TEXTURED_MATERIALS.roof,
            choices: roofs.map((id) => ({ ref: `matgraph:${id}`, weight: 1 })),
          },
        },
      }),
      'materials/graph.json': graph,
    };
    root.materials = Object.fromEntries(
      ['test.pack.wall', 'test.pack.window', ...roofs].map((id) => [id, 'materials/graph.json']),
    );
    const pack = await resolveStylePackDocuments(root, async (path) => docs[path]);
    const buildings = Array.from({ length: 40 }, (_, index) => ({
      identity: `f:${index}`,
      labels: ['house'],
      outline: (SHAPES.box as Vec2[]).map(([x, z]): Vec2 => [x + index * 30, z]),
      levels: 2,
    }));
    const batch = generateWorldgenBatch({
      buildings,
      pack,
      budgets: { detailedCount: 0, maxMaterialGroups: 12 },
    });
    const groups = batch.buildings?.groups ?? [];
    const refs = (slot: string): string[] =>
      groups.filter((group) => group.slot === slot).map((group) => group.materialRef);
    expect(groups.length).toBeLessThanOrEqual(12);
    // The six flat groups are held back and the wall and window are two more: four roofs fit.
    const textured = refs('roof').filter((ref) => ref !== WHITE_REF);
    expect(textured).toHaveLength(4);
    expect(refs('roof')).toContain(WHITE_REF);
    // A building whose roof is one of the other four has that roof flat, and nothing else.
    expect(refs('wall')).toEqual(['matgraph:test.pack.wall']);
    expect(refs('window')).toEqual(['matgraph:test.pack.window']);
    expect(batch.stats.materialsCollapsed).toBeGreaterThan(0);
    expect(batch.stats.materialsCollapsed).toBeLessThan(40);
    expect(batch.stats.buildingsRendered).toBe(40);
  });

  it('gives its groups to the surfaces covering the most, and to those round a viewer', async () => {
    // Three kinds of building, nine textured surfaces between them, and room for six.
    const kinds = ['hall', 'row', 'hut'];
    const graph = {
      format: 'molen/matgraph@1',
      nodes: [{ id: 'n', type: 'const', params: { value: [0.8, 0.8, 0.8, 1] } }],
      outputs: { baseColor: 'n' },
    };
    const root = structuredClone(TEST_PACK_ROOT) as Record<string, unknown>;
    const docs: Record<string, unknown> = {
      ...structuredClone(TEST_PACK_DOCS),
      'materials/graph.json': graph,
    };
    const materials: Record<string, string> = {};
    const styles = root.styles as Record<string, string>;
    for (const kind of kinds) {
      const part = (name: 'wall' | 'roof' | 'window') => ({
        ...TEXTURED_MATERIALS[name],
        choices: [{ ref: `matgraph:test.pack.${kind}_${name}`, weight: 1 }],
      });
      styles[`test.pack.${kind}`] = `${kind}.archstyle.json`;
      docs[`${kind}.archstyle.json`] = testStyle(`test.pack.${kind}`, {
        roof: FLAT_ONLY,
        materials: {
          ...TEXTURED_MATERIALS,
          wall: part('wall'),
          roof: part('roof'),
          window: part('window'),
        },
      });
      for (const name of ['wall', 'roof', 'window'])
        materials[`test.pack.${kind}_${name}`] = 'materials/graph.json';
    }
    root.materials = materials;
    const pack = await resolveStylePackDocuments(root, async (path) => docs[path]);
    const square = (size: number, x: number): Vec2[] => [
      [x, 0],
      [x + size, 0],
      [x + size, size],
      [x, size],
    ];
    // One hall 40 m square, four houses in a row, and a hut the size of one of them.
    const buildings = [
      { identity: 'hall', style: 'test.pack.hall', outline: square(40, 0), levels: 2 },
      ...[0, 1, 2, 3].map((index) => ({
        identity: `row:${index}`,
        style: 'test.pack.row',
        outline: square(10, 60 + index * 20),
        levels: 2,
      })),
      { identity: 'hut', style: 'test.pack.hut', outline: square(10, 200), levels: 2 },
    ];
    const budgets = { detailedCount: 0, maxMaterialGroups: 12 };
    const textures = (output: ReturnType<typeof generateWorldgenBatch>): string[] =>
      (output.buildings?.groups ?? [])
        .map((group) => group.materialRef)
        .filter((ref) => ref !== WHITE_REF)
        .sort();
    const refs = (kind: string): string[] =>
      ['roof', 'wall', 'window'].map((name) => `matgraph:test.pack.${kind}_${name}`);
    // The hall and the row cover the most between them: the hut is the building drawn flat.
    const plain = generateWorldgenBatch({ buildings, pack, budgets });
    expect(textures(plain)).toEqual([...refs('hall'), ...refs('row')].sort());
    expect(plain.stats.materialsCollapsed).toBe(1);
    // A viewer standing at the hut sees it in all its surfaces; the row's roof and the windows
    // further off are what give way.
    const focused = generateWorldgenBatch({
      buildings,
      pack,
      budgets,
      focus: { x: 205, z: 5, radius: 30 },
    });
    for (const ref of refs('hut')) expect(textures(focused)).toContain(ref);
    expect(textures(focused)).toHaveLength(6);
    expect(textures(focused)).toContain('matgraph:test.pack.hall_roof');
    expect(textures(focused)).not.toContain('matgraph:test.pack.row_roof');
  });
});

describe('props', () => {
  it('sets ridge props on the ridge line of the dominant wing', () => {
    const doc = style({
      roof: GABLE_ONLY,
      props: [
        {
          id: 'chimney',
          model: 'builtin:box',
          anchor: 'roof-ridge',
          probability: 1,
          count: { min: 1, max: 1 },
          roof: ['gable'],
          spacing: 4,
          margin: 1,
          scale: { min: 1, max: 1 },
          yaw: 'align-wall',
          lodTier: 0,
        },
      ],
    });
    const result = build(doc);
    expect(result.props).toHaveLength(1);
    const prop = result.props?.[0];
    const rise = result.recipe?.roof.rise ?? 0;
    const [minX, minZ, maxX, maxZ] = ringBounds(SHAPES.box as Vec2[]);
    const width = maxX - minX;
    const depth = maxZ - minZ;
    expect(prop?.y).toBeCloseTo(
      (result.record?.height ?? 0) + (Math.min(width, depth) / 2) * rise,
      6,
    );
    expect(pointInRing([prop?.x ?? 0, prop?.z ?? 0], SHAPES.box as Vec2[])).toBe(true);
    if (width >= depth) expect(prop?.z).toBeCloseTo((minZ + maxZ) / 2, 6);
    else expect(prop?.x).toBeCloseTo((minX + maxX) / 2, 6);
    expect(build(doc, { tier: 1 }).props).toHaveLength(0);
  });

  it('keeps flat-roof props inside the outline and edge props on the outline', () => {
    const doc = style({
      roof: FLAT_ONLY,
      props: [
        {
          id: 'hvac',
          model: 'builtin:box',
          anchor: 'roof-flat',
          probability: 1,
          count: { min: 3, max: 3 },
          roof: ['flat'],
          spacing: 2,
          margin: 1,
          scale: { min: 1, max: 1 },
          yaw: 'align-wall',
          lodTier: 0,
        },
        {
          id: 'canale',
          model: 'builtin:rock',
          anchor: 'roof-edge',
          probability: 1,
          count: { min: 4, max: 4 },
          roof: ['flat'],
          spacing: 3,
          margin: 1,
          scale: { min: 1, max: 1 },
          yaw: 'align-wall',
          lodTier: 0,
        },
      ],
    });
    const result = build(doc);
    const ring = SHAPES.box as Vec2[];
    const flat = (result.props ?? []).filter((prop) => prop.model === 'builtin:box');
    const edge = (result.props ?? []).filter((prop) => prop.model === 'builtin:rock');
    expect(flat).toHaveLength(3);
    expect(edge).toHaveLength(4);
    for (const prop of flat) {
      expect(pointInRing([prop.x, prop.z], ring)).toBe(true);
      expect(distancePointToRing([prop.x, prop.z], ring)).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(prop.y).toBeCloseTo(result.record?.height ?? 0, 6);
    }
    for (const prop of edge) {
      expect(distancePointToRing([prop.x, prop.z], ring)).toBeLessThan(1e-6);
      expect(prop.y).toBeCloseTo((result.record?.height ?? 0) + 0.6 - 0.15, 6);
    }
    const batch = generateWorldgenBatch({
      buildings: [{ identity: 'f:1', labels: ['house'], outline: ring, levels: 2 }],
      pack: {
        id: 'x',
        version: '1',
        hash: 'sha256:0',
        root: {
          ...(TEST_PACK_ROOT as object),
          defaults: { style: 'test.pack.facade', rules: [] },
        } as never,
        archstyles: { 'test.pack.facade': doc },
        scatters: {},
        materials: {},
        assets: {},
        warnings: [],
      },
    });
    expect(batch.placements.map((set) => set.setId).sort()).toEqual([
      'props:builtin:box',
      'props:builtin:rock',
    ]);
    expect(batch.stats.placementsByModel['builtin:box']).toBe(3);
  });
});

describe('facade scale', () => {
  function windowRows(buffers: MeshBuffers): number[] {
    const rows = new Set<number>();
    for (const group of buffers.groups) {
      if (group.slot !== 'window') continue;
      for (let i = group.start; i < group.start + group.count; i += 6) {
        const ys = [...buffers.indices.slice(i, i + 6)].map(
          (v) => buffers.positions[v * 3 + 1] as number,
        );
        rows.add(Math.round(Math.min(...ys) * 10000) / 10000);
      }
    }
    return [...rows].sort((a, b) => a - b);
  }
  it.each([1, 2, 4])('honors %s supplied storeys when height would imply more rows', (levels) => {
    const doc = style({ roof: FLAT_ONLY });
    doc.facade.windows.style = 'grid';
    doc.facade.windows.probabilityPerBay = 1;
    doc.facade.bands.floorLines = true;
    const result = build(doc, {
      request: {
        identity: 'tall-storeys',
        labels: ['building'],
        outline: SHAPES.box as Vec2[],
        height: 16,
        levels,
      },
    });
    expect(result.recipe?.floors).toBe(levels);
    expect(result.record?.height).toBe(16);
    expect(windowRows(result.buffers)).toHaveLength(levels);
    const top = Math.max(...Array.from(result.buffers.positions).filter((_, i) => i % 3 === 1));
    expect(top).toBeCloseTo(16, 5);
    const simple = build(doc, {
      request: {
        identity: 'tall-storeys',
        labels: ['building'],
        outline: SHAPES.box as Vec2[],
        height: 16,
        levels,
      },
      simplified: true,
    });
    expect(windowRows(simple.buffers).every((y) => windowRows(result.buffers).includes(y))).toBe(
      true,
    );
  });

  it('keeps storefronts below a solid wall band when upper windows are disabled', () => {
    const doc = style({ roof: FLAT_ONLY });
    doc.facade.windows.style = 'none';
    doc.facade.windows.groundFloor = 'storefront';
    doc.facade.windows.width = { min: 2, max: 2 };
    doc.facade.windows.height = { min: 3, max: 3 };
    const result = build(doc, {
      request: {
        identity: 'tall-retail',
        labels: ['retail'],
        outline: SHAPES.box as Vec2[],
        height: 9,
        levels: 1,
      },
    });
    expect(result.facade?.storefronts).toBe(4);
    expect(result.facade?.windows).toBe(0);
    expect(windowRows(result.buffers)).toEqual([0.25]);
    const glass = result.buffers.groups
      .filter((g) => g.slot === 'window')
      .flatMap((g) => [...result.buffers.indices.slice(g.start, g.start + g.count)]);
    expect(
      Math.max(...glass.map((i) => result.buffers.positions[i * 3 + 1] as number)),
    ).toBeCloseTo(3.25, 5);
    const none = structuredClone(doc);
    none.facade.windows.groundFloor = 'none';
    expect(build(none).facade?.storefronts).toBe(0);
  });
});

describe('facades on falling ground', () => {
  // A 12 x 8 m block whose front wall (edge 0, z = 0) faces -Z, its floor 2 m up.
  const ring: Vec2[] = [
    [0, 0],
    [12, 0],
    [12, 8],
    [0, 8],
  ];
  const facade = (groundAt?: FacadeInput['groundAt']) => {
    const out = new MeshBufferBuilder();
    const stats = buildFacade(
      {
        rings: [ring],
        base: 2,
        topAt: () => 8,
        floorHeight: 3,
        groundFloorHeight: 3.5,
        bayWidth: 3,
        cornerMargin: 0.5,
        salt: 7,
        relief: true,
        windows: {
          style: 'punched',
          width: 1.2,
          height: 1.3,
          sill: 0.9,
          probabilityPerBay: 1,
          groundFloor: 'same',
        },
        window: { slot: 'window', ref: 'palette:#ffffff', color: [0.3, 0.4, 0.5] },
        trim: { slot: 'trim', ref: 'palette:#ffffff', color: [0.9, 0.9, 0.9] },
        details: { entrance: { width: 1.1, height: 2.1, style: 'single' } },
        ...(groundAt ? { groundAt } : {}),
      },
      out,
    );
    const buffers = out.finalize();
    const vertices = (slot: string, stone?: boolean): number[][] => {
      const seen = new Set<number>();
      for (const group of buffers.groups)
        if (group.slot === slot)
          for (let i = group.start; i < group.start + group.count; i++)
            seen.add(buffers.indices[i] as number);
      return [...seen]
        .filter(
          (i) =>
            stone === undefined ||
            // A shaded reveal can share the stone's red channel. Match all three.
            STOOP_STONE.every((c, k) => buffers.colors[i * 3 + k] === Math.round(c * 255)) ===
              stone,
        )
        .map((i) => [...buffers.positions.subarray(i * 3, i * 3 + 3)]);
    };
    // The door leaf: the trim panel set 6.5 cm proud of the front wall, its foot at the threshold.
    const leaf = vertices('trim').filter(
      ([, y, z]) =>
        Math.abs((z as number) + 0.065) < 1e-5 && Math.abs((y as number) - 2.035) < 1e-4,
    );
    return { stats, vertices, leaf: leaf.map(([x]) => x as number) };
  };

  it('opens the storey the slope exposes and steps down from the door, nothing behind the steps', () => {
    const level = facade();
    const falling = facade((_, z) => 0.25 * z);
    // The steps are cast stone on the trim's material, adding no material group.
    expect(level.vertices('trim', true)).toEqual([]);
    expect(falling.vertices('foundation')).toEqual([]);
    const steps = falling.vertices('trim', true);
    expect(steps.length).toBeGreaterThan(0);
    expect(falling.stats.windows).toBeGreaterThan(level.stats.windows);
    // The steps stand outside the wall, from the threshold down below the ground.
    expect(Math.max(...steps.map(([, y]) => y as number))).toBeCloseTo(2.035, 4);
    for (const [, , z] of steps) expect(z as number).toBeLessThanOrEqual(1e-5);
    const [x0, x1] = [
      Math.min(...steps.map(([x]) => x as number)),
      Math.max(...steps.map(([x]) => x as number)),
    ];
    const lower = falling
      .vertices('window')
      .filter(([, y, z]) => (y as number) < 2 && Math.abs(z as number) < 0.1);
    expect(lower.length).toBeGreaterThan(0);
    for (const [x, y] of lower) {
      expect((x as number) < x0 - 0.2 || (x as number) > x1 + 0.2).toBe(true);
      expect(y as number).toBeGreaterThan(0.2);
    }
  });

  it('moves the door along its wall to where the ground climbs to meet it', () => {
    expect(Math.min(...facade().leaf)).toBeCloseTo(5.45, 4);
    const climbing = facade((x, z) => (z < 0 ? 0.3 * x - 1.6 : 2));
    expect(Math.min(...climbing.leaf)).toBeGreaterThan(9);
  });
});

describe('bands at corners', () => {
  // Twice the area of a convex polygon in x/z, signed by its winding.
  const area2 = (p: readonly Vec2[]): number =>
    p.reduce((sum, [x, z], i) => {
      const [nx, nz] = p[(i + 1) % p.length] as Vec2;
      return sum + x * nz - nx * z;
    }, 0);
  // Area shared by two triangles in plan (Sutherland-Hodgman, both wound counterclockwise).
  const shared = (a: Vec2[], b: Vec2[]): number => {
    let poly = area2(a) < 0 ? [...a].reverse() : a;
    const clip = area2(b) < 0 ? [...b].reverse() : b;
    for (let i = 0; i < clip.length && poly.length > 0; i++) {
      const [ax, az] = clip[i] as Vec2;
      const [bx, bz] = clip[(i + 1) % clip.length] as Vec2;
      const side = ([x, z]: Vec2) => (bx - ax) * (z - az) - (bz - az) * (x - ax);
      const next: Vec2[] = [];
      poly.forEach((p, j) => {
        const q = poly[(j + 1) % poly.length] as Vec2;
        const sp = side(p);
        const sq = side(q);
        if (sp > 0) next.push(p);
        if (sp > 0 !== sq > 0) {
          const t = sp / (sp - sq);
          next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      });
      poly = next;
    }
    return poly.length < 3 ? 0 : Math.abs(area2(poly)) / 2;
  };
  const facade = (ring: Vec2[]) => {
    const out = new MeshBufferBuilder();
    buildFacade(
      {
        rings: [ring],
        base: 0,
        topAt: () => 9.5,
        floorHeight: 3,
        groundFloorHeight: 3.5,
        bayWidth: 3,
        cornerMargin: 0.5,
        salt: 3,
        bands: { baseHeight: 0.5, floorLines: true, corniceHeight: 0.6 },
        window: { slot: 'window', ref: 'palette:#ffffff', color: [0.3, 0.4, 0.5] },
        trim: { slot: 'trim', ref: 'palette:#ffffff', color: [0.9, 0.9, 0.9] },
      },
      out,
    );
    const buffers = out.finalize();
    // Every level face of the bands: its height, which way it faces, and its plan.
    const faces: { y: number; up: boolean; plan: Vec2[] }[] = [];
    for (const group of buffers.groups) {
      if (group.slot !== 'trim') continue;
      for (let i = group.start; i < group.start + group.count; i += 3) {
        const v = [0, 1, 2].map((k) => buffers.indices[i + k] as number);
        const ys = v.map((n) => buffers.positions[n * 3 + 1] as number);
        if (Math.abs((ys[0] as number) - (ys[1] as number)) > 1e-6) continue;
        if (Math.abs((ys[0] as number) - (ys[2] as number)) > 1e-6) continue;
        faces.push({
          y: ys[0] as number,
          up: (buffers.normals[(v[0] as number) * 3 + 1] as number) > 0,
          plan: v.map(
            (n): Vec2 => [
              buffers.positions[n * 3] as number,
              buffers.positions[n * 3 + 2] as number,
            ],
          ),
        });
      }
    }
    return faces;
  };
  const overlaps = (faces: ReturnType<typeof facade>) => {
    let worst = 0;
    faces.forEach((a, i) => {
      for (const b of faces.slice(i + 1))
        if (a.up === b.up && Math.abs(a.y - b.y) < 1e-6)
          worst = Math.max(worst, shared(a.plan, b.plan));
    });
    return worst;
  };
  const planArea = (faces: ReturnType<typeof facade>, y: number) =>
    faces
      .filter((f) => f.up && Math.abs(f.y - y) < 1e-6)
      .reduce((sum, f) => sum + Math.abs(area2(f.plan)) / 2, 0);

  it('mitres the bands of two walls at an inner corner instead of laying one over the other', () => {
    // At the L's inner corner each wall's base band, floor lines and cornice ran on over its
    // neighbour's at exactly its height, and the two faces flickered against each other.
    for (const shape of ['L', 'T', 'U'] as const) {
      const faces = facade(SHAPES[shape] as Vec2[]);
      expect(faces.length).toBeGreaterThan(0);
      expect(overlaps(faces)).toBeLessThan(1e-6);
    }
  });

  it('leaves the bands of a box, which has no inner corner, as they were', () => {
    const box = SHAPES.box as Vec2[];
    // Four plain strips 0.24 m deep along a 12 x 8 m box: no corner trimmed.
    expect(planArea(facade(box), 9.5)).toBeCloseTo(0.24 * 2 * (12 + 8), 4);
    // The L's cornice gives up one 0.24 m square, half from each wall at its inner corner.
    const ring = SHAPES.L as Vec2[];
    const perimeter = ring.reduce((sum, a, i) => {
      const b = ring[(i + 1) % ring.length] as Vec2;
      return sum + Math.hypot(b[0] - a[0], b[1] - a[1]);
    }, 0);
    expect(planArea(facade(ring), 9.5)).toBeCloseTo(0.24 * perimeter - 0.24 * 0.24, 4);
  });
});

describe('night seeds of facade glass', () => {
  // A 30 x 8 m block: nine bays along each long wall, more than a budget facade's three columns.
  const ring: Vec2[] = [
    [0, 0],
    [30, 0],
    [30, 8],
    [0, 8],
  ];
  const facade = (budget: boolean, out = new MeshBufferBuilder()) => {
    buildFacade(
      {
        rings: [ring],
        base: 0,
        topAt: () => 12,
        floorHeight: 3,
        groundFloorHeight: 3,
        bayWidth: 3,
        cornerMargin: 0.5,
        salt: 11,
        windows: {
          style: 'punched',
          width: 1.2,
          height: 1.3,
          sill: 0.9,
          probabilityPerBay: 0.8,
          groundFloor: 'same',
        },
        ...(budget ? { maxWindowColumns: 3, maxWindowRows: 3, windowStrips: true } : {}),
        window: { slot: 'window', ref: 'palette:#ffffff', color: [0.3, 0.4, 0.5] },
        trim: { slot: 'trim', ref: 'palette:#ffffff', color: [0.9, 0.9, 0.9] },
      },
      out,
    );
    return out.finalize();
  };
  /** Each window cell of the glass, as `seed:bay`, from each quad's seed and UV span. */
  const cells = (buffers: MeshBuffers): string[] => {
    const seen: string[] = [];
    for (const group of buffers.groups) {
      if (group.slot !== 'window') continue;
      // A quad is two triangles, six indices over its four corners.
      for (let i = group.start; i < group.start + group.count; i += 6) {
        const corners = [...new Set(buffers.indices.subarray(i, i + 6))];
        const seed = buffers.nightSeeds?.[corners[0] as number] ?? 0;
        for (const v of corners) expect(buffers.nightSeeds?.[v] ?? 0).toBe(seed);
        const us = corners.map((v) => buffers.uvs[v * 2] as number);
        for (let bay = Math.min(...us); bay < Math.max(...us); bay++) seen.push(`${seed}:${bay}`);
      }
    }
    return seen.sort();
  };

  it('seeds each window by its wall and floor, the same punched or in a budget strip', () => {
    const full = facade(false);
    const strips = facade(true);
    const punched = cells(full);
    expect(punched.length).toBeGreaterThan(20);
    // Every window is seeded, and each floor of each wall has a seed of its own: four walls of
    // four floors, less any floor of a short wall whose two bays drew no window.
    expect(punched.every((cell) => !cell.startsWith('0:'))).toBe(true);
    const seeds = new Set(punched.map((cell) => cell.split(':')[0]));
    expect(seeds.size).toBeGreaterThan(12);
    expect(seeds.size).toBeLessThanOrEqual(16);
    // A punched window is its bay's cell of its floor's strip: lit alike either way.
    const strip = new Set(cells(strips));
    for (const cell of punched) expect(strip.has(cell)).toBe(true);
  });

  it('lights a building’s windows alike in full, simplified and at a coarser tier', () => {
    const doc = style({});
    const windows = (tier: number, simplified: boolean) =>
      new Set(
        cells(
          build(doc, {
            request: {
              identity: 'f:9',
              labels: ['office'],
              outline: [
                [0, 0],
                [30, 0],
                [30, 10],
                [0, 10],
              ] as Vec2[],
              levels: 5,
            },
            tier,
            simplified,
          }).buffers,
        ),
      );
    const full = windows(0, false);
    expect(full.size).toBeGreaterThan(50);
    expect([...full].some((cell) => cell.startsWith('0:'))).toBe(false);
    // Every window drawn in full is the same cell of the same seed when the building is drawn
    // simplified (outside a batch's focus, its long walls in strips) or a tier coarser.
    for (const other of [windows(0, true), windows(1, false), windows(1, true)])
      for (const cell of full) expect(other.has(cell)).toBe(true);
  });

  it('seeds a building’s windows alike whatever was built before it', () => {
    const alone = cells(facade(false));
    const out = new MeshBufferBuilder();
    out.setNightSeed(1234);
    out.addQuad(
      'window',
      'palette:#ffffff',
      [
        [-5, 0, -5],
        [-4, 0, -5],
        [-4, 1, -5],
        [-5, 1, -5],
      ],
      [0, 0, -1],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      [0.3, 0.4, 0.5],
    );
    out.setNightSeed(0);
    const after = cells(facade(false, out)).filter((cell) => cell !== '1234:0');
    expect(after).toEqual(alone);
  });
});
