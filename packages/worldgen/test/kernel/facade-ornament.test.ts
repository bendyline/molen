import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { ArchOrnament, ArchStyleDoc } from '../../src/kernel/archstyle-types';
import { type BuildingGenerateInput, generateBuilding } from '../../src/kernel/building';
import { buildFacade, type FacadeInput } from '../../src/kernel/facade';
import { ornamentBudget, pickOrnament } from '../../src/kernel/facade-ornament';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { WHITE_REF } from '../../src/kernel/recipe';
import { FLAT_GROUND, type MeshBuffers, type Vec2 } from '../../src/kernel/types';
import '../../src/kernel';
import { testStyle } from '../helpers/pack';

/** A palace block free on all sides, and a terrace house between party walls (edges 1 and 3). */
const BLOCK: Vec2[] = [
  [0, 0],
  [26, 0],
  [26, 16],
  [0, 16],
];
const PLOT: Vec2[] = [
  [0, 0],
  [8, 0],
  [8, 13],
  [0, 13],
];

const FLAT_ROOF = {
  perWing: true,
  ridge: 'long-axis',
  overhang: { min: 0.3, max: 0.3 },
  complexFootprint: 'flat',
  choices: [
    { type: 'flat', weight: 1, parapet: { height: { min: 0.9, max: 0.9 }, thickness: 0.3 } },
  ],
  fallback: 'flat',
};
const MANSARD = {
  perWing: true,
  ridge: 'long-axis',
  overhang: { min: 0.1, max: 0.1 },
  complexFootprint: 'flat',
  choices: [{ type: 'mansard', weight: 1, pitchDeg: { min: 70, max: 70 } }],
  fallback: 'flat',
};
const GABLE = {
  perWing: true,
  ridge: 'long-axis',
  overhang: { min: 0.1, max: 0.1 },
  complexFootprint: 'wings',
  choices: [{ type: 'gable', weight: 1, pitchDeg: { min: 45, max: 45 } }],
  fallback: 'flat',
};

/** One of each kind of ornament, with the roof it belongs under. */
const KINDS: Record<string, { ornament: ArchOrnament; roof?: Record<string, unknown> }> = {
  heads: { ornament: { heads: { principal: ['pediment'], upper: ['cornice'] } } },
  'round arches': { ornament: { arches: { floors: 'all', shape: 'round' } } },
  'pointed arches': { ornament: { arches: { floors: 'principal', shape: 'pointed' } } },
  'horseshoe arches': { ornament: { arches: { floors: 'top', shape: 'horseshoe' } } },
  arcade: { ornament: { ground: { form: 'arcade', shape: 'round' } } },
  shops: { ornament: { ground: { form: 'shops' } } },
  rustication: { ornament: { rustication: { floors: 1, course: 0.5 } } },
  quoins: { ornament: { quoins: true } },
  pilasters: { ornament: { order: { form: 'pilaster', every: 1, from: 'first' } } },
  columns: { ornament: { order: { form: 'column', every: 1, from: 'ground' } } },
  belts: { ornament: { belts: 'all' } },
  dentils: { ornament: { cornice: { form: 'dentil', height: 0.6, depth: 0.5 } } },
  modillions: { ornament: { cornice: { form: 'modillion', height: 0.8, depth: 0.7 } } },
  balustrade: { ornament: { parapet: 'balustrade' } },
  panels: { ornament: { parapet: 'panels' } },
  pediment: { ornament: { pediment: { form: 'triangular', probability: 1 } } },
  portico: { ornament: { portico: { columns: 6, depth: 3, storeys: 2, probability: 1 } } },
  'stepped gable': {
    ornament: { gable: { form: 'stepped', at: 'end', probability: 1 } },
    roof: GABLE,
  },
  'bell gable': { ornament: { gable: { form: 'bell', at: 'centre', probability: 1 } } },
  dormers: { ornament: { dormers: { every: 1, head: 'pediment' } }, roof: MANSARD },
  'box oriels': {
    ornament: { oriels: { form: 'box', every: 2, depth: 0.9, from: 'first', probability: 1 } },
  },
  'canted oriels': {
    ornament: { oriels: { form: 'canted', every: 2, depth: 0.9, from: 'ground', probability: 1 } },
  },
  'iron balconies': { ornament: { balconies: { form: 'iron', runs: 'ends', windows: true } } },
  'stone balconies': {
    ornament: { balconies: { form: 'stone', runs: 'principal', windows: true } },
  },
  'balcony stacks': {
    ornament: {
      balconies: {
        form: 'iron',
        runs: 'none',
        windows: false,
        stacks: { every: 2, depth: 1.2, railing: 'solid', awnings: 0.5 },
      },
    },
  },
  piers: { ornament: { piers: { every: 1, depth: 0.4, crown: 1.2, spandrels: true } } },
  shelves: { ornament: { screens: { form: 'shelves', depth: 0.6 } } },
  fins: { ornament: { screens: { form: 'fins', depth: 0.5 } } },
  lattice: { ornament: { screens: { form: 'lattice', depth: 0.2 } } },
  portal: { ornament: { portal: 'pediment' } },
  turret: { ornament: { turret: { probability: 1 } } },
};

function ornate(
  ornament: ArchOrnament | undefined,
  roof: Record<string, unknown> = FLAT_ROOF,
): ArchStyleDoc {
  const base = testStyle('test.pack.ornate') as Record<string, unknown>;
  const parsed = validateByKind('archstyle' as never, {
    ...base,
    roof,
    facade: {
      ...(base.facade as object),
      windows: { ...(base.facade as { windows: object }).windows, probabilityPerBay: 1 },
      details: {
        entrance: { width: 1.4, height: 2.4, style: 'double' },
        ...(ornament === undefined ? {} : { ornament }),
      },
    },
  });
  if (!parsed.ok) throw new Error(parsed.formatted);
  return parsed.value as ArchStyleDoc;
}

function build(
  style: ArchStyleDoc,
  request: Partial<BuildingGenerateInput['request']> = {},
  extra: Partial<BuildingGenerateInput> = {},
): MeshBuffers {
  const out = new MeshBufferBuilder();
  generateBuilding(
    {
      request: { identity: 'o:1', labels: ['building'], outline: BLOCK, levels: 4, ...request },
      style,
      pack: { name: 'test.pack', version: '1' },
      ground: FLAT_GROUND,
      tier: 0,
      ...extra,
    },
    out,
  );
  return out.finalize();
}

function points(mesh: MeshBuffers): [number, number, number][] {
  return Array.from({ length: mesh.vertexCount }, (_, i) => [
    mesh.positions[i * 3] as number,
    mesh.positions[i * 3 + 1] as number,
    mesh.positions[i * 3 + 2] as number,
  ]);
}

/** How far a point stands outside an axis-aligned plot from the origin to (width, depth). */
const outside = (p: readonly number[], width: number, depth: number): number =>
  Math.max(
    -(p[0] as number),
    (p[0] as number) - width,
    -(p[2] as number),
    (p[2] as number) - depth,
  );

describe('facade ornament', () => {
  for (const [name, { ornament, roof }] of Object.entries(KINDS)) {
    const style = ornate(ornament, roof);
    const bare = ornate(undefined, roof);

    it(`builds ${name} as a sound mesh, bounded and the same every time`, () => {
      const mesh = build(style);
      const plain = build(bare);
      expect(mesh.positions).not.toEqual(plain.positions);
      expect(build(style).positions).toEqual(mesh.positions);
      for (const values of [mesh.positions, mesh.normals, mesh.uvs])
        expect(values.every(Number.isFinite)).toBe(true);
      expect(mesh.indices.every((index) => index < mesh.vertexCount)).toBe(true);
      const at = points(mesh);
      // Nothing under the ground, or farther out than the deepest portico and its steps.
      expect(Math.min(...at.map((p) => p[1]))).toBeGreaterThan(-1.5);
      expect(Math.max(...at.map((p) => outside(p, 26, 16)))).toBeLessThan(5.5);
      // Every triangle faces the way its normals say, so none is seen from behind.
      let turned = 0;
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => mesh.indices[i + k] as number) as [
          number,
          number,
          number,
        ];
        const [pa, pb, pc] = [at[a], at[b], at[c]] as [number, number, number][];
        if (pa === undefined || pb === undefined || pc === undefined) throw new Error('index');
        const u = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]] as const;
        const v = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]] as const;
        const n = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ] as const;
        const area = Math.hypot(...n);
        if (area < 1e-5) continue;
        let facing = 0;
        for (const vertex of [a, b, c])
          for (let k = 0; k < 3; k++)
            facing += (n[k] as number) * (mesh.normals[vertex * 3 + k] as number);
        if (facing / area < -0.05) turned++;
      }
      expect(turned).toBe(0);
      // Four streets of it: the ornament's own allowance, and what its windows cost over plain ones.
      expect(mesh.vertexCount - plain.vertexCount).toBeLessThan(ornamentBudget(84) + 4000);
    });

    it(`keeps ${name} off the neighbours of a terrace house`, () => {
      const request = { outline: PLOT, partyEdges: [1, 3], streetEdges: [0] };
      const over = (doc: ArchStyleDoc): number =>
        Math.max(...points(build(doc, request)).map((p) => Math.max(-p[0], p[0] - 8)));
      expect(over(style)).toBeLessThanOrEqual(Math.max(0.02, over(bare)) + 1e-6);
    });
  }

  it('draws nothing of it on a simplified or distant building', () => {
    const { ornament } = KINDS.heads as { ornament: ArchOrnament };
    for (const extra of [{ simplified: true }, { tier: 1 }, { tier: 2 }])
      expect(build(ornate(ornament), {}, extra).vertexCount).toBe(
        build(ornate(undefined), {}, extra).vertexCount,
      );
  });

  it('dresses the walls on the street, and all four where none is named', () => {
    const style = ornate({
      heads: { principal: ['pediment'], upper: ['pediment'] },
      balconies: { form: 'iron', runs: 'principal', windows: false },
    });
    const proud = (streetEdges?: number[]): boolean[] => {
      const at = points(build(style, streetEdges === undefined ? {} : { streetEdges })).filter(
        (p) => p[1] > 3.6 && p[1] < 11,
      );
      return [
        at.some((p) => p[2] < -0.3),
        at.some((p) => p[0] > 26.3),
        at.some((p) => p[2] > 16.3),
        at.some((p) => p[0] < -0.3),
      ];
    };
    expect(proud()).toEqual([true, true, true, true]);
    expect(proud([0])).toEqual([true, false, false, false]);
    expect(proud([0, 1])).toEqual([true, true, false, false]);
  });

  it('draws each choice once per building, at its share of buildings', () => {
    const spec: ArchOrnament = {
      heads: { principal: ['pediment', 'segmental'] },
      pediment: { form: 'triangular', probability: 0.25 },
    };
    const picks = Array.from({ length: 2000 }, (_, salt) => pickOrnament(spec, salt * 7919));
    const share = (test: (pick: (typeof picks)[number]) => boolean): number =>
      picks.filter(test).length / picks.length;
    expect(share((pick) => pick.pediment)).toBeGreaterThan(0.2);
    expect(share((pick) => pick.pediment)).toBeLessThan(0.3);
    expect(share((pick) => pick.principal === 'segmental')).toBeGreaterThan(0.45);
    expect(share((pick) => pick.principal === 'segmental')).toBeLessThan(0.55);
    expect(share((pick) => pick.portico)).toBe(0);
  });
});

describe('ornament on a wall', () => {
  const surface = { slot: 'trim', ref: WHITE_REF, color: [1, 1, 1] as const };
  /** Edge 0 of a 60 m by 12 m block, five storeys. */
  const long: Vec2[] = [
    [0, 0],
    [60, 0],
    [60, 12],
    [0, 12],
  ];
  const facade = (ornament: ArchOrnament, extra: Partial<FacadeInput> = {}): MeshBuffers => {
    const out = new MeshBufferBuilder();
    buildFacade(
      {
        rings: [long],
        base: 0,
        topAt: () => 16.5,
        floorHeight: 3.3,
        groundFloorHeight: 3.3,
        floorCount: 5,
        bayWidth: 3,
        cornerMargin: 0.6,
        salt: 5,
        windows: {
          style: 'punched',
          width: 1.2,
          height: 1.7,
          sill: 0.8,
          probabilityPerBay: 1,
          groundFloor: 'same',
        },
        relief: true,
        window: { ...surface, slot: 'window' },
        trim: surface,
        wall: { ...surface, slot: 'wall' },
        streetEdges: new Set([0]),
        details: { ornament },
        ...extra,
      } as FacadeInput,
      out,
    );
    return out.finalize();
  };

  /** The front of a row house `width` across, of three storeys, with a door, and its parts. */
  const house = (width: number, ornament: ArchOrnament, extra: Partial<FacadeInput> = {}) => {
    const mesh = facade(ornament, {
      rings: [
        [
          [0, 0],
          [width, 0],
          [width, 12],
          [0, 12],
        ],
      ],
      topAt: () => 9.9,
      floorCount: 3,
      blindEdges: new Set([1, 3]),
      details: { ornament, entrance: { width: 1, height: 2.2, style: 'single' } },
      ...extra,
    } as Partial<FacadeInput>);
    const all = points(mesh);
    /** Where along the front the glass of a floor runs, to the nearest half meter. */
    const glass = (floor: number): number[] => {
      const at = new Set<number>();
      for (const group of mesh.groups) {
        if (group.slot !== 'window') continue;
        for (let index = group.start; index < group.start + group.count; index++) {
          const [x, y, z] = all[mesh.indices[index] as number] as [number, number, number];
          if (z < 1 && y > floor * 3.3 + 0.7 && y < floor * 3.3 + 2.6)
            at.add(Math.round(x * 2) / 2);
        }
      }
      return [...at].sort((a, b) => a - b);
    };
    return { front: all.filter((p) => p[2] < -0.02), glass };
  };

  it('stands the door of a two-window house beside its window, not between the two', () => {
    const plain = house(7.4, { belts: 'all' });
    const upper = plain.glass(1),
      ground = plain.glass(0);
    // One of the two windows upstairs has one under it; the door, with a pane of its own, has the
    // other's place.
    const ends = [upper[0], upper.at(-1)] as number[];
    expect(new Set(ends).size).toBe(2);
    expect(ends.filter((x) => ground.includes(x))).toHaveLength(1);
    // A front made round its middle keeps its door there.
    const centred = house(7.4, {
      belts: 'all',
      pediment: { form: 'triangular', probability: 1 },
      portal: 'arch',
    });
    const portal = centred.front.filter((p) => p[1] < 2 && p[2] < -0.05).map((p) => p[0]);
    expect((Math.min(...portal) + Math.max(...portal)) / 2).toBeCloseTo(3.7, 1);
  });

  it('runs a bay from the ground beside the door, and from the first floor where none fits', () => {
    const oriels = {
      form: 'canted',
      every: 2,
      depth: 0.7,
      from: 'ground',
      probability: 1,
    } as const;
    const lowest = (width: number): number =>
      Math.min(
        ...house(width, { oriels })
          .front.filter((p) => p[2] < -0.5)
          .map((p) => p[1]),
      );
    expect(lowest(7.4)).toBeLessThan(1);
    // One window wide: the bay is over the door.
    expect(lowest(5)).toBeGreaterThan(2.4);
    expect(lowest(5)).toBeLessThan(5);
  });

  it('stands pilasters and piers at both ends of a front, however many bays it has', () => {
    for (const ornament of [
      { order: { form: 'pilaster', every: 2, from: 'first' } },
      { piers: { every: 2, depth: 0.4, crown: 0, spandrels: false } },
    ] as ArchOrnament[])
      for (const width of [4.4, 7.4, 10.4, 16.4]) {
        const at = house(width, ornament)
          .front.filter((p) => p[1] > 4 && p[1] < 9 && p[2] < -0.08)
          .map((p) => p[0]);
        expect(at.length, `${width}`).toBeGreaterThan(0);
        // The same from either end: a pilaster on one side only reads as a mistake.
        expect(Math.min(...at), `${width}`).toBeCloseTo(width - Math.max(...at), 1);
      }
  });

  it('draws the bay in to a front that holds none, and leaves a sliver blank', () => {
    const wide = { bayWidth: 4.6 };
    expect(house(5, { belts: 'all' }, wide).glass(1).length).toBeGreaterThan(0);
    expect(house(2.6, { belts: 'all' }, wide).glass(1)).toEqual([]);
  });

  it('has its shops and its door at the street, however far that is below the level floor', () => {
    const shops: ArchOrnament = { ground: { form: 'shops' }, belts: 'all', portal: 'cornice' };
    const door = { width: 1, height: 2.2, style: 'single' as const };
    /** The front's ground `drop` meters down, the building's level floor and its back at 0. */
    const down = (drop: number, extra: Partial<FacadeInput> = {}) =>
      house(11, shops, {
        groundAt: (_x: number, z: number) => (z < 0 ? -drop : 0),
        details: { ornament: shops, entrance: door },
        ...extra,
      });
    const flat = down(0);
    // Two storeys down: every floor is dressed as the one two above it is on level ground.
    const low = down(6.6);
    expect(low.glass(-2)).toEqual(flat.glass(0));
    expect(low.glass(0)).toEqual(flat.glass(1));
    expect(low.glass(0)).not.toEqual(flat.glass(0));
    expect(Math.min(...low.front.map((p) => p[1]))).toBeCloseTo(-6.6, 0);
    // The street a little higher or lower than a floor line changes the ground floor's height,
    // not the lines above it.
    for (const drop of [5.9, 7.4]) {
      const between = down(drop);
      expect(between.glass(1)).toEqual(flat.glass(1));
      expect(between.glass(0)).toEqual(flat.glass(1));
      expect(Math.min(...between.front.map((p) => p[1]))).toBeLessThan(-drop + 0.5);
    }
    // Steps are enough for a small drop, and a real way in keeps the floor it opens from.
    expect(down(1.2).glass(0)).toEqual(flat.glass(0));
    const open = { edge: 0, bottom: 0, top: 2.2, start: 5, end: 6, kind: 'door' as const };
    const real = { structuralOpenings: [open] };
    expect(down(6.6, real).glass(0)).toEqual(down(0, real).glass(0));
  });

  it('finishes a row it starts: every bay of a floor is dressed, or none is', () => {
    const rows: ArchOrnament[] = [
      { heads: { principal: ['pediment'], upper: ['pediment'] } },
      { order: { form: 'column', every: 1, from: 'ground' } },
      {
        heads: { principal: ['segmental'], upper: ['cornice'] },
        balconies: { form: 'stone', runs: 'none', windows: true },
        order: { form: 'column', every: 1, from: 'first' },
        rustication: { floors: 2, course: 0.4 },
      },
      {
        balconies: {
          form: 'iron',
          runs: 'none',
          windows: false,
          stacks: { every: 2, depth: 1.2, railing: 'open' },
        },
      },
      // More than the allowance holds, in several ways: something is left out, never cut short.
      ...(['fins', 'grid', 'shelves', 'lattice'] as const).map(
        (form): ArchOrnament => ({
          screens: { form, depth: 0.4 },
          balconies: {
            form: 'iron',
            runs: 'none',
            windows: false,
            stacks: { every: 1, depth: 1.2, railing: 'open' },
          },
          heads: { principal: ['cornice'], upper: ['cornice'] },
        }),
      ),
      {
        piers: { every: 1, depth: 0.4, crown: 1, spandrels: true },
        cornice: { form: 'modillion', height: 0.7, depth: 0.6 },
        balconies: { form: 'iron', runs: 'ends', windows: true },
        heads: { principal: ['pediment'], upper: ['segmental'] },
      },
    ];
    for (const ornament of rows) {
      const at = points(facade(ornament)).filter((p) => p[2] < -0.06);
      expect(at.length).toBeGreaterThan(0);
      for (let floor = 1; floor < 5; floor++) {
        const y0 = floor * 3.3;
        const row = at.filter((p) => p[1] >= y0 && p[1] < y0 + 3.3).map((p) => p[0]);
        if (row.length === 0) continue;
        // What a floor has reaches from one end of the front to the other.
        expect(Math.min(...row)).toBeLessThan(9);
        expect(Math.max(...row)).toBeGreaterThan(51);
        const thirds = [0, 20, 40].map((from) => row.filter((x) => x >= from && x < from + 20));
        const counts = thirds.map((third) => third.length);
        expect(Math.max(...counts)).toBeLessThan(2 * Math.min(...counts));
      }
    }
  });

  it('leaves the doorway of a real interior open', () => {
    const door = { edge: 0, start: 29, end: 31, bottom: 0, top: 2.6, kind: 'door' as const };
    for (const ornament of [
      { order: { form: 'column', every: 1, from: 'ground' } },
      { rustication: { floors: 1, course: 0.4 } },
      { ground: { form: 'arcade', shape: 'round' } },
      { ground: { form: 'shops' } },
      { portal: 'pediment' },
      { portico: { columns: 4, depth: 2.5, storeys: 1, probability: 1 } },
      { portico: { columns: 5, depth: 2.5, storeys: 2, probability: 1 } },
      { oriels: { form: 'canted', every: 1, depth: 0.8, from: 'ground', probability: 1 } },
    ] as ArchOrnament[]) {
      const mesh = facade(ornament, { structuralOpenings: [door] });
      const at = points(mesh);
      let blocked = 0;
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => at[mesh.indices[i + k] as number]) as [
          [number, number, number],
          [number, number, number],
          [number, number, number],
        ];
        const x = (a[0] + b[0] + c[0]) / 3,
          y = (a[1] + b[1] + c[1]) / 3,
          z = (a[2] + b[2] + c[2]) / 3;
        if (z < 0.1 && x > 29.2 && x < 30.8 && y > 0.3 && y < 2.4) blocked++;
      }
      expect(blocked, JSON.stringify(ornament)).toBe(0);
    }
  });
});

describe('a shop in an ornamented front', () => {
  const style = ornate({
    order: { form: 'column', every: 1, from: 'ground' },
    oriels: { form: 'canted', every: 2, depth: 0.9, from: 'first', probability: 1 },
    balconies: { form: 'iron', runs: 'principal', windows: true },
    heads: { principal: ['pediment'] },
  });
  const tall = {
    ...style,
    massing: { ...style.massing, groundFloorHeight: { min: 4.5, max: 4.5 } },
  } as ArchStyleDoc;
  const shop = {
    identity: 'poi:1',
    at: [13, 0] as Vec2,
    signModel: 'test.sign',
    accent: '#103050',
    width: 8,
  };
  const wall = { streetEdges: [0], storefronts: [shop] };

  it('keeps its fascia under the first floor, and columns and oriels above it', () => {
    const accent = new Set<number>();
    const mesh = build(tall, wall);
    const at = points(mesh);
    const key = (i: number): string =>
      [0, 1, 2].map((k) => (mesh.colors?.[i * 3 + k] ?? 0).toFixed(3)).join();
    // The shop's own geometry is its accent color; the wall and trim are pale.
    const counts = new Map<string, number>();
    for (let i = 0; i < mesh.vertexCount; i++) counts.set(key(i), (counts.get(key(i)) ?? 0) + 1);
    for (let i = 0; i < mesh.vertexCount; i++) {
      const [r = 0, , b = 0] = [0, 1, 2].map((k) => mesh.colors?.[i * 3 + k] ?? 0);
      if (b > 3 * r && b > 0.01 && (at[i]?.[2] ?? 0) < -0.2) accent.add(i);
    }
    expect(accent.size).toBeGreaterThan(0);
    const base = 0.6;
    expect(Math.max(...[...accent].map((i) => at[i]?.[1] ?? 0))).toBeLessThan(base + 4.5);
    // Nothing but the shop stands out from the wall across its width, below its fascia's top.
    const others = at.filter(
      (p, i) => !accent.has(i) && p[0] > 9.5 && p[0] < 16.5 && p[1] < 3.6 && p[2] < -0.45,
    );
    expect(others).toEqual([]);
    // Without the shop, columns stand there.
    const bare = points(build(tall, { streetEdges: [0] })).filter(
      (p) => p[0] > 9.5 && p[0] < 16.5 && p[1] < 3.6 && p[2] < -0.45,
    );
    expect(bare.length).toBeGreaterThan(0);
  });

  it('leaves a shop as it was on a front with no ornament', () => {
    const plain = ornate(undefined);
    const top = (request: Partial<BuildingGenerateInput['request']>): number =>
      Math.max(
        ...points(build(plain, request))
          .filter((p) => p[2] < -0.2 && p[0] > 9 && p[0] < 17)
          .map((p) => p[1]),
      );
    expect(top(wall)).toBeGreaterThan(5);
  });
});
