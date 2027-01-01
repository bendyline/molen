import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverMesh } from '../src/semantic-client';
import type { TerrainLandcoverFeature, TerrainSemanticTile } from '../src/semantic-types';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 2, z: 4 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [200, 400],
      chunkSize: 100,
      tileResolution: 9,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
      origin: [200, 400],
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
    origin: [200, 400],
    tileSize: 100,
    signal: new AbortController().signal,
  };
}

const rect = (x0: number, x1: number): TerrainLandcoverFeature['polygons'] => [
  {
    outer: [
      [x0, 0],
      [x1, 0],
      [x1, 1],
      [x0, 1],
    ],
  },
];

function tile(features: TerrainLandcoverFeature[]): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: features,
    transportation: [],
    buildings: [],
    water: [],
  } as unknown as TerrainSemanticTile;
}

function vertices(mesh: THREE.Mesh): { x: number; z: number; color: number[]; blend: number[] }[] {
  const position = mesh.geometry.getAttribute('position');
  const color = mesh.geometry.getAttribute('color');
  const blend = mesh.geometry.getAttribute('landcoverBlend');
  return Array.from({ length: position.count }, (_, i) => ({
    x: position.getX(i),
    z: position.getZ(i),
    color: [color.getX(i), color.getY(i), color.getZ(i)],
    blend: [blend.getX(i), blend.getY(i), blend.getZ(i), blend.getW(i)],
  }));
}

describe('landcover class blending', () => {
  it('gives both sides of a class boundary the same pair, so the hard edge disappears', () => {
    const mesh = createLandcoverMesh(
      tile([
        { class: 'grass', polygons: rect(0, 0.5) },
        { class: 'forest', polygons: rect(0.5, 1) },
      ]),
      context(),
      { landcoverColors: { grass: '#80a060', forest: '#305030' } },
    );
    if (!mesh) throw new Error('expected a landcover mesh');
    const all = vertices(mesh);
    const edge = all.filter((v) => Math.abs(v.x - 50) < 1e-6);
    expect(edge.length).toBeGreaterThan(0);
    // Both polygons' copies of a boundary vertex carry one canonical pair and weight at one
    // height, so they weld into a single vertex: the color is continuous across the former
    // polygon edge and no sliver opens between the two classes.
    const byPoint = new Map<string, typeof edge>();
    for (const v of edge) {
      const key = `${v.x.toFixed(4)}/${v.z.toFixed(4)}`;
      byPoint.set(key, [...(byPoint.get(key) ?? []), v]);
    }
    for (const copies of byPoint.values()) expect(copies).toHaveLength(1);
    const rows = mesh.geometry.getAttribute('agricultureRows');
    for (const v of edge) {
      expect(rows.getW(all.indexOf(v))).toBeCloseTo(0.58 * (1 - (v.blend[0] as number)));
    }
    const index = mesh.geometry.getIndex();
    if (!index) throw new Error('expected welded, indexed land cover');
    const welded = new Set(edge.map((v) => all.indexOf(v)).filter((i) => i >= 0));
    // Triangles from both classes share those vertices.
    const sides = new Set<string>();
    const position = mesh.geometry.getAttribute('position');
    for (let t = 0; t < index.count; t += 3) {
      const corners = [index.getX(t), index.getX(t + 1), index.getX(t + 2)];
      if (!corners.some((i) => welded.has(i))) continue;
      const x = corners.reduce((sum, i) => sum + position.getX(i), 0) / 3;
      sides.add(x < 50 ? 'grass' : 'forest');
    }
    expect(sides).toEqual(new Set(['grass', 'forest']));
    const middle = edge.find((v) => Math.abs(v.z - 50) < 15) ?? edge[0];
    expect(middle?.blend[0]).toBeGreaterThan(0.2);
    expect(middle?.blend[0]).toBeLessThan(0.8);
    // Far from the boundary each class keeps its own color and no blend.
    for (const v of all.filter((v) => v.x < 30 || v.x > 70)) expect(v.blend[0]).toBe(0);
    mesh.geometry.dispose();
  });

  it('paves classified woodland over with building coverage, as it does unmapped ground', () => {
    // A built-up tile: every cell under footprints, so urban classes are fully paved.
    const urbanGround = {
      color: '#808080',
      coverage: { size: 2, cells: new Float32Array(4).fill(1) },
    };
    const colors = { forest: '#204020', scrub: '#606030', urban_ground: '#808080' };
    const paint = (feature: TerrainLandcoverFeature): number[] => {
      const mesh = createLandcoverMesh(tile([feature]), context(), {
        landcoverColors: colors,
        urbanGround,
      });
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const grey = paint({ class: 'open_ground', polygons: rect(0, 1) } as TerrainLandcoverFeature);
    // The zoom-7 classification over a city in a wooded region says forest.
    const classified = paint({
      class: 'forest',
      polygons: rect(0, 1),
      evidence: 'classified',
    } as TerrainLandcoverFeature);
    expect(classified).toEqual(grey);
    // A mapped wood is a wood, however built up its surroundings.
    const mapped = paint({ class: 'forest', polygons: rect(0, 1) } as TerrainLandcoverFeature);
    expect(mapped).not.toEqual(grey);
    expect(mapped[1]).toBeGreaterThan(mapped[0] as number);
    // Classified scrub keeps its class: its shrub crowns are planted by class alone.
    const scrub = paint({
      class: 'scrub',
      polygons: rect(0, 1),
      evidence: 'classified',
    } as TerrainLandcoverFeature);
    expect(scrub).not.toEqual(grey);
  });

  it('grows a garden, not paving, on city ground seen under trees', () => {
    const colors = {
      open_ground: '#7e807f',
      park: '#5a6a44',
      forest: '#204020',
      urban_ground: '#808080',
    };
    const paint = (cls: string, share: number | undefined, built = 0, shaded?: false): number[] => {
      const base = tile([{ class: cls, polygons: rect(0, 1) } as TerrainLandcoverFeature]);
      const mesh = createLandcoverMesh(
        share === undefined
          ? base
          : {
              ...base,
              canopy: {
                source: 'fixture',
                year: 2020,
                columns: 1,
                rows: 1,
                box: [0, 0, 1, 1],
                values: [share],
              },
            },
        context(),
        {
          landcoverColors: colors,
          urbanGround: {
            color: '#808080',
            coverage: { size: 2, cells: new Float32Array(4).fill(built) },
            ...(shaded === undefined ? {} : { shaded }),
          },
        },
      );
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const close = (a: number[], b: number[]) => {
      for (const [i, value] of a.entries()) expect(value).toBeCloseTo(b[i] as number, 3);
    };
    const garden = paint('park', undefined);
    // Grey unmapped ground under a closed canopy is a garden, built up around it or not.
    close(paint('open_ground', 1), garden);
    close(paint('open_ground', 1, 1), garden);
    // A street half under its trees stays paved, as does ground with no canopy map.
    close(paint('open_ground', 0.5, 1), paint('open_ground', undefined, 1));
    // Ground that is green already keeps its own color, and a host can leave the evidence out.
    close(paint('forest', 1), paint('forest', undefined));
    close(paint('open_ground', 1, 1, false), paint('open_ground', undefined, 1));
  });

  it('shows rock through land cover where the ground is too steep for soil, and later under woods', () => {
    // Level, then a slope of 40 degrees from x = 50 on.
    const samples = Float32Array.from({ length: 81 }, (_, i) => {
      const x = (i % 9) * 12.5;
      return (Math.max(0, x - 50) * Math.tan((40 * Math.PI) / 180)) / 60;
    });
    const steep = {
      ...context(),
      heightfield: new Heightfield(samples, 9, 9, {
        origin: [200, 400],
        worldSize: [100, 100],
        height: { min: 0, max: 60 },
      }),
    };
    const landcoverColors = {
      grass: '#406030',
      forest: '#203018',
      farmland: '#807040',
      bare_rock: '#808080',
    };
    const greenOf = (
      feature: Partial<TerrainLandcoverFeature>,
      at: number,
      options: Parameters<typeof createLandcoverMesh>[2] = { steepGround: {} },
    ): number => {
      const mesh = createLandcoverMesh(
        tile([{ class: 'grass', polygons: rect(0, 1), ...feature } as TerrainLandcoverFeature]),
        steep,
        { landcoverColors, ...options },
      );
      if (!mesh) throw new Error('Expected land cover');
      const vertex = vertices(mesh).find((v) => Math.abs(v.x - at) < 0.01);
      if (!vertex) throw new Error(`Expected a vertex at ${at}`);
      mesh.geometry.dispose();
      const [r = 0, g = 0] = vertex.color;
      return g - r;
    };
    const lawn = greenOf({}, 87.5, {});
    // Level ground keeps its class; the slope loses part of it, and all of it to a lower limit.
    expect(greenOf({}, 25)).toBeCloseTo(lawn, 5);
    expect(greenOf({}, 87.5)).toBeLessThan(lawn * 0.8);
    expect(greenOf({}, 87.5)).toBeGreaterThan(0);
    expect(greenOf({}, 87.5, { steepGround: { from: 20, full: 35 } })).toBeCloseTo(0, 5);
    // Standing trees are evidence of soil: 40 degrees is not yet steep for them.
    expect(greenOf({ class: 'forest' }, 87.5)).toBeCloseTo(
      greenOf({ class: 'forest' }, 87.5, {}),
      5,
    );
  });

  it('reads a bank beside a mapped cliff as its rock face', () => {
    // 24 degrees, what 80 m of crag comes to once elevation posts have rounded it off.
    const samples = Float32Array.from({ length: 81 }, (_, i) => {
      const x = (i % 9) * 12.5;
      return (Math.max(0, x - 50) * Math.tan((24 * Math.PI) / 180)) / 60;
    });
    const bank = {
      ...context(),
      heightfield: new Heightfield(samples, 9, 9, {
        origin: [200, 400],
        worldSize: [100, 100],
        height: { min: 0, max: 60 },
      }),
    };
    const rockOf = (cliffs: TerrainSemanticTile['cliffs'], cls = 'grass', at = 87.5): number => {
      const mesh = createLandcoverMesh(
        {
          ...tile([{ class: cls, polygons: rect(0, 1) } as TerrainLandcoverFeature]),
          ...(cliffs ? { cliffs } : {}),
        },
        bank,
        { landcoverColors: { grass: '#406030' }, steepGround: {} },
      );
      if (!mesh) throw new Error('Expected land cover');
      const i = vertices(mesh).findIndex((v) => Math.abs(v.x - at) < 0.01);
      const share = -mesh.geometry.getAttribute('landcoverDetail').getX(i);
      mesh.geometry.dispose();
      return share;
    };
    const edge: TerrainSemanticTile['cliffs'] = [
      [
        [0.8, 0],
        [0.8, 1],
      ],
    ];
    // Nobody called it a cliff: a grass bank. Mapped, nearly all of it is rock, but for the level
    // ground at its foot; woods on it are still evidence of soil.
    expect(rockOf(undefined)).toBeCloseTo(0, 5);
    expect(rockOf(edge)).toBeGreaterThan(0.8);
    expect(rockOf(edge, 'grass', 37.5)).toBeCloseTo(0, 5);
    expect(rockOf(edge, 'forest')).toBeLessThan(rockOf(edge) * 0.6);
  });

  it('says where ground is rock below zero of its detail, for the material to bed', () => {
    const samples = Float32Array.from({ length: 81 }, (_, i) => {
      const x = (i % 9) * 12.5;
      return (Math.max(0, x - 50) * Math.tan((44 * Math.PI) / 180)) / 60;
    });
    const steep = {
      ...context(),
      heightfield: new Heightfield(samples, 9, 9, {
        origin: [200, 400],
        worldSize: [100, 100],
        height: { min: 0, max: 60 },
      }),
    };
    const detailOf = (
      cls: string,
      at: number,
      options: Parameters<typeof createLandcoverMesh>[2] = { steepGround: {} },
      rest: Partial<TerrainLandcoverFeature> = {},
    ): number => {
      const mesh = createLandcoverMesh(
        tile([{ class: cls, polygons: rect(0, 1), ...rest } as TerrainLandcoverFeature]),
        steep,
        { landcoverColors: { grass: '#406030' }, landcoverDetail: { grass: [0.4, 0] }, ...options },
      );
      if (!mesh) throw new Error('Expected land cover');
      const i = vertices(mesh).findIndex((v) => Math.abs(v.x - at) < 0.01);
      const detail = mesh.geometry.getAttribute('landcoverDetail').getX(i);
      mesh.geometry.dispose();
      return detail;
    };
    // Level ground keeps its brush; the slope gives most of itself to rock.
    expect(detailOf('grass', 25)).toBeCloseTo(0.4, 5);
    expect(detailOf('grass', 87.5)).toBeLessThan(-0.4);
    expect(detailOf('grass', 87.5)).toBeGreaterThanOrEqual(-1);
    expect(detailOf('grass', 87.5, {})).toBeCloseTo(0.4, 5);
    // Mapped rock is rock on the level too, where a host shows rock at all.
    expect(detailOf('bare_rock', 25)).toBeCloseTo(-0.8, 5);
    expect(detailOf('bare_rock', 25, {})).toBe(0);
    // An area can name its own rock: a smooth granite dome, not broken ledges.
    const smooth = {
      landcoverPaletteAreas: [
        {
          bounds: [200, 400, 300, 500] as const,
          colors: {},
          detail: { bare_rock: [-0.1, 0] as const },
        },
      ],
    };
    const dome = detailOf('grass', 87.5, { steepGround: {}, landcoverDetail: {} }, smooth);
    expect(dome).toBeLessThan(0);
    expect(dome).toBeGreaterThanOrEqual(-0.1);
  });

  it("grows undergrowth on a wood's floor, thinning out at its edge", () => {
    const mesh = createLandcoverMesh(
      tile([
        { class: 'grass', polygons: rect(0, 0.5) },
        { class: 'forest', polygons: rect(0.5, 1) },
      ]),
      context(),
      { landcoverColors: { grass: '#80a060', forest: '#305030' } },
    );
    if (!mesh) throw new Error('Expected land cover');
    const detail = mesh.geometry.getAttribute('landcoverDetail');
    const at = (x: number): number[] =>
      vertices(mesh).flatMap((v, i) => (Math.abs(v.x - x) < 1e-6 ? [detail.getY(i)] : []));
    // Below zero of `bare` is undergrowth: all of it inside the wood, none out on the grass, and
    // about half where they meet, the same on both sides.
    for (const y of at(100)) expect(y).toBe(-1);
    for (const y of at(0)) expect(y).toBeCloseTo(0, 6);
    expect(at(50).length).toBeGreaterThan(0);
    for (const y of at(50)) {
      expect(y).toBeLessThan(-0.2);
      expect(y).toBeGreaterThan(-0.8);
    }
    mesh.geometry.dispose();
    // A host that names a wood's detail has its own.
    const bare = createLandcoverMesh(tile([{ class: 'forest', polygons: rect(0, 1) }]), context(), {
      landcoverColors: { forest: '#305030' },
      landcoverDetail: { forest: [0, 0.3] },
    });
    expect(bare?.geometry.getAttribute('landcoverDetail').getY(0)).toBeCloseTo(0.3, 5);
    bare?.geometry.dispose();
  });

  it("paints mapped rock with the palette's rock, and its bare ground where it names none", () => {
    const redOf = (landcoverColors: Record<string, string>): number => {
      const mesh = createLandcoverMesh(
        tile([{ class: 'bare_rock', polygons: rect(0, 1) } as TerrainLandcoverFeature]),
        context(),
        { landcoverColors },
      );
      if (!mesh) throw new Error('Expected land cover');
      const red = vertices(mesh)[0]?.color[0] ?? Number.NaN;
      mesh.geometry.dispose();
      return red;
    };
    expect(redOf({ barren: '#406030', bare_rock: '#808080' })).toBeCloseTo(0.2158, 3);
    expect(redOf({ barren: '#406030' })).toBeCloseTo(0.0513, 3);
  });

  it('paves residential land later than other urban ground, so detached houses keep yards', () => {
    // One color for both classes, so only the paving tells them apart.
    const colors = { open_ground: '#607850', residential: '#607850', urban_ground: '#808080' };
    const paint = (
      cls: string,
      built: number,
      ramps?: Record<string, { from: number; full: number }>,
    ): number[] => {
      const urbanGround = {
        color: '#808080',
        coverage: { size: 2, cells: new Float32Array(4).fill(built) },
        ...(ramps !== undefined ? { ramps } : {}),
      };
      const mesh = createLandcoverMesh(
        tile([{ class: cls, polygons: rect(0, 1) } as TerrainLandcoverFeature]),
        context(),
        { landcoverColors: colors, urbanGround },
      );
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const lawn = paint('residential', 0);
    // A suburb's coverage: unmapped ground partly paved, a mapped residential estate untouched.
    expect(paint('residential', 0.25)).toEqual(lawn);
    expect(paint('open_ground', 0.25)).not.toEqual(lawn);
    // A dense block paves both over.
    expect(paint('residential', 0.8)).toEqual(paint('open_ground', 0.8));
    expect(paint('residential', 0.8)).not.toEqual(lawn);
    // A host can put residential land back on the shared ramp.
    expect(paint('residential', 0.25, {})).toEqual(paint('open_ground', 0.25));
  });

  it('paves unmapped ground over where built-up evidence says it is built, not mapped land use', () => {
    // A container yard: no footprints, no land use, and a settlement layer that sees it built.
    const colors = { open_ground: '#607850', park: '#507040', urban_ground: '#808080' };
    const paint = (feature: TerrainLandcoverFeature, built?: number): number[] => {
      const base = tile([feature]);
      const mesh = createLandcoverMesh(
        built === undefined
          ? base
          : {
              ...base,
              builtUp: {
                source: 'fixture',
                year: 2020,
                columns: 1,
                rows: 1,
                box: [0, 0, 1, 1],
                values: [built],
              },
            },
        context(),
        { landcoverColors: colors, urbanGround: { color: '#808080' } },
      );
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const open = { class: 'open_ground', polygons: rect(0, 1) } as TerrainLandcoverFeature;
    const lawn = paint(open);
    const yard = paint(open, 0.6);
    expect(yard).not.toEqual(lawn);
    expect(yard[0]).toBeCloseTo(yard[1] as number, 2);
    // Little evidence, little paving: below the ramp's start the ground keeps its color.
    expect(paint(open, 0.1)).toEqual(lawn);
    // A mapped park keeps its grass whatever the evidence says.
    const park = { class: 'park', polygons: rect(0, 1) } as TerrainLandcoverFeature;
    expect(paint(park, 0.6)).toEqual(paint(park));
  });

  it('keeps cultivated fields crisp on both sides', () => {
    const field: TerrainLandcoverFeature = {
      class: 'farmland',
      polygons: rect(0.5, 1),
      cultivation: { color: '#b0a060' },
    } as TerrainLandcoverFeature;
    const mesh = createLandcoverMesh(
      tile([{ class: 'grass', polygons: rect(0, 0.5) }, field]),
      context(),
      { landcoverColors: { grass: '#80a060' } },
    );
    if (!mesh) throw new Error('expected a landcover mesh');
    for (const v of vertices(mesh)) expect(v.blend[0]).toBe(0);
    mesh.geometry.dispose();
  });
});
