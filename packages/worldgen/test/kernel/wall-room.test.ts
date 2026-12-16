import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { ArchFacadeDetails, ArchStyleDoc } from '../../src/kernel/archstyle-types';
import { generateBuilding } from '../../src/kernel/building';
import type { FacadeInput } from '../../src/kernel/facade';
import {
  buildFacadeDetails,
  buildPorch,
  type FacadeDetailEdge,
} from '../../src/kernel/facade-details';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { planStoop } from '../../src/kernel/stoops';
import {
  FLAT_GROUND,
  type KeepClearStretch,
  type MeshBuffers,
  type Vec2,
} from '../../src/kernel/types';
import { KEEP_CLEAR_MARGIN, leastRoom, wallRooms } from '../../src/kernel/wall-room';
import '../../src/kernel';
import { testStyle } from '../helpers/pack';

// A 10 x 6 m house wound as the builder winds its outer ring: each wall's outside is to the right
// of its direction, so edge 0 (z = 0) faces -z, edge 1 (x = 10) +x, edge 2 (z = 6) +z, edge 3 -x.
const HOUSE: Vec2[] = [
  [0, 0],
  [10, 0],
  [10, 6],
  [0, 6],
];
/** A 4 m street along the front, its asphalt 0.6 m from the wall: a fitted street's clearance. */
const FRONT_STREET: KeepClearStretch = { a: [-30, -2.6], b: [40, -2.6], halfWidth: 2 };

describe('wallRooms', () => {
  it('measures the room in front of the wall a street runs along, and only that wall', () => {
    const rooms = wallRooms(HOUSE, [FRONT_STREET]);
    expect(rooms?.size).toBe(1);
    expect(rooms?.get(0)).toBeCloseTo(0.6 - KEEP_CLEAR_MARGIN, 9);
    expect(leastRoom(rooms)).toBeCloseTo(0.35, 9);
  });

  it('leaves walls a road does not pass in front of, and buildings with no roads, unlisted', () => {
    expect(wallRooms(HOUSE, undefined)).toBeUndefined();
    expect(wallRooms(HOUSE, [])).toBeUndefined();
    // Behind the house, 2.6 m off its back wall: only the back wall has a road in front of it.
    const back = wallRooms(HOUSE, [{ a: [-30, 8.6], b: [40, 8.6], halfWidth: 2 }]);
    expect([...(back?.keys() ?? [])]).toEqual([2]);
    // A side street that stops short of the house's line meets no wall.
    expect(wallRooms(HOUSE, [{ a: [13, -40], b: [13, -5], halfWidth: 2 }])).toBeUndefined();
    expect(leastRoom(undefined)).toBe(Number.POSITIVE_INFINITY);
  });

  it('counts a diagonal road by its nearest approach over the wall', () => {
    // Centreline from 4 m out at the wall's start to 8 m out at its end, 3 m wide.
    const rooms = wallRooms(HOUSE, [{ a: [0, -4], b: [10, -8], halfWidth: 1.5 }]);
    expect(rooms?.get(0)).toBeCloseTo(4 - 1.5 - KEEP_CLEAR_MARGIN, 9);
  });

  it('gives a wall no room where the carriageway already reaches it', () => {
    // A centreline mapped 0.5 m inside the house's front: its asphalt covers the wall.
    const rooms = wallRooms(HOUSE, [{ a: [-30, 0.5], b: [40, 0.5], halfWidth: 3 }]);
    expect(rooms?.get(0)).toBe(0);
  });

  it('counts a cross street whose asphalt reaches past the corner', () => {
    // A street along the east side whose carriageway spills 0.4 m past the house's east wall
    // line: it also stands in front of the front wall, beyond its end.
    const rooms = wallRooms(HOUSE, [{ a: [12.6, -40], b: [12.6, 40], halfWidth: 3 }]);
    expect(rooms?.get(1)).toBe(0);
    expect(rooms?.has(0)).toBe(true);
  });
});

const EDGE: FacadeDetailEdge = {
  a: [0, 0],
  dir: [1, 0],
  normal: [0, 0, -1],
  length: 12,
  top: 3.4,
  key: 0,
};
const INPUT: FacadeInput = {
  rings: [],
  base: 0,
  topAt: () => 3.4,
  floorHeight: 3,
  groundFloorHeight: 3.2,
  bayWidth: 3,
  cornerMargin: 0.5,
  salt: 1,
  window: { slot: 'window', ref: 'palette:#ffffff', color: [0.1, 0.2, 0.3] },
  trim: { slot: 'trim', ref: 'palette:#ffffff', color: [0.3, 0.2, 0.1] },
};

/** How far out from the wall (along -z) the mesh reaches. */
function reach(mesh: MeshBuffers): number {
  let most = 0;
  for (let i = 2; i < mesh.positions.length; i += 3)
    most = Math.max(most, -(mesh.positions[i] ?? 0));
  return most;
}

function detailsOf(details: ArchFacadeDetails, room?: number): MeshBuffers {
  const out = new MeshBufferBuilder();
  buildFacadeDetails(
    EDGE,
    { ...INPUT, details, ...(room !== undefined ? { wallRoom: new Map([[0, room]]) } : {}) },
    [{ s0: 2, s1: 3.2, y0: 0.9, y1: 2.1, floor: 0, bay: 0 }],
    out,
    { remaining: 3600 },
  );
  return out.finalize();
}

describe('additions keep within the room in front of their wall', () => {
  const veranda: ArchFacadeDetails = { veranda: { depth: 1.3, columns: true } };

  it('builds a veranda as before where nothing passes close', () => {
    const free = detailsOf(veranda);
    expect(reach(free)).toBeGreaterThan(1.3);
    expect(detailsOf(veranda, 5)).toEqual(free);
    // Another wall's room says nothing about this one.
    const out = new MeshBufferBuilder();
    buildFacadeDetails(EDGE, { ...INPUT, details: veranda, wallRoom: new Map([[3, 0]]) }, [], out, {
      remaining: 3600,
    });
    expect(out.finalize()).toEqual(free);
  });

  it('cuts a veranda to the room, posts and all', () => {
    const cut = detailsOf(veranda, 1);
    expect(reach(cut)).toBeLessThanOrEqual(1 + 1e-6);
    expect(reach(cut)).toBeGreaterThan(0.9);
  });

  it('makes a shallow cut veranda a hood with no posts, and leaves off a shallower one', () => {
    const hood = detailsOf(veranda, 0.6);
    expect(reach(hood)).toBeLessThanOrEqual(0.6 + 1e-6);
    // No post reaches the ground: every vertex is up at the canopy.
    const heights = Array.from(hood.positions).filter((_, i) => i % 3 === 1);
    expect(Math.min(...heights)).toBeGreaterThan(2);
    expect(detailsOf(veranda, 0.4).vertexCount).toBe(0);
  });

  it('cuts awnings and balconies to the room, and leaves them off without it', () => {
    const awnings = detailsOf({ awnings: { depth: 0.7 } }, 0.4);
    expect(awnings.vertexCount).toBeGreaterThan(0);
    expect(reach(awnings)).toBeLessThanOrEqual(0.4 + 1e-6);
    expect(detailsOf({ awnings: { depth: 0.7 } }, 0.1).vertexCount).toBe(0);
    const balcony = (room?: number): MeshBuffers => {
      const out = new MeshBufferBuilder();
      buildFacadeDetails(
        { ...EDGE, top: 9 },
        {
          ...INPUT,
          topAt: () => 9,
          details: { balconies: { depth: 0.9, every: 1, railing: 'open' } },
          ...(room !== undefined ? { wallRoom: new Map([[0, room]]) } : {}),
        },
        [{ s0: 2, s1: 3.2, y0: 3.9, y1: 5.1, floor: 1, bay: 0 }],
        out,
        { remaining: 3600 },
      );
      return out.finalize();
    };
    expect(reach(balcony())).toBeGreaterThan(0.9);
    expect(reach(balcony(0.6))).toBeLessThanOrEqual(0.6 + 1e-6);
    expect(balcony(0.3).vertexCount).toBe(0);
  });

  it('cuts a porch, canopy included, to the room, and leaves it off without room', () => {
    const porch = (room?: number): MeshBuffers => {
      const out = new MeshBufferBuilder();
      buildPorch(
        EDGE,
        { ...INPUT, ...(room !== undefined ? { wallRoom: new Map([[0, room]]) } : {}) },
        { probability: 1, depth: 1.5, canopy: 'flat' } as never,
        5,
        6,
        0,
        2.2,
        out,
      );
      return out.finalize();
    };
    expect(reach(porch())).toBeGreaterThan(1.2);
    expect(reach(porch(0.8))).toBeLessThanOrEqual(0.8 + 1e-6);
    expect(porch(0.3).vertexCount).toBe(0);
  });

  it('turns door steps that would run into the road along the wall', () => {
    const wall = {
      edge: 0,
      a: [0, 0] as Vec2,
      along: [1, 0] as Vec2,
      out: [0, -1] as Vec2,
      length: 12,
      margin: 0.5,
    };
    // A threshold 0.7 m over level ground: four risers, the flight 2.2 m out from the wall.
    const ground = (): number => 0;
    expect(planStoop(wall, 5, 6, 0.7, ground)?.against).toBe('back');
    const along = planStoop(wall, 5, 6, 0.7, ground, 1.5);
    expect(along?.against).toBe('side');
  });
});

describe('a building beside a road', () => {
  const raw = testStyle('test.pack.roadside') as Record<string, unknown>;
  const parsed = validateByKind('archstyle' as never, {
    ...raw,
    roof: {
      ...(raw.roof as object),
      overhang: { min: 0.8, max: 0.8 },
      choices: [{ type: 'hip', weight: 1, pitchDeg: { min: 30, max: 30 } }],
    },
    facade: {
      ...(raw.facade as object),
      details: {
        veranda: { depth: 1.3, columns: true },
        awnings: { depth: 0.6 },
        entrance: { width: 1, height: 2.1, style: 'single' },
        porch: { probability: 1, depth: 1.2, canopy: 'pitched' },
      },
    },
  });
  if (!parsed.ok) throw new Error(parsed.formatted);
  const style = parsed.value as ArchStyleDoc;
  const build = (keepClear?: KeepClearStretch[]): MeshBuffers => {
    const out = new MeshBufferBuilder();
    generateBuilding(
      {
        style,
        pack: { name: 'test.pack', version: '1' },
        ground: FLAT_GROUND,
        tier: 0,
        request: {
          identity: 'roadside',
          labels: ['house'],
          outline: HOUSE.map(([x, z]): Vec2 => [x, z]),
          levels: 1,
          ...(keepClear !== undefined ? { keepClear } : {}),
        },
      },
      out,
    );
    return out.finalize();
  };

  it('stands nothing in the carriageway: veranda, porch and eaves stop short of the asphalt', () => {
    const lowest = (mesh: MeshBuffers): number => {
      let z = Number.POSITIVE_INFINITY;
      for (let i = 2; i < mesh.positions.length; i += 3) z = Math.min(z, mesh.positions[i] ?? 0);
      return z;
    };
    // Unclear of the road, the veranda and eaves reach well into it (the asphalt starts at -0.6).
    expect(lowest(build())).toBeLessThan(-1);
    const kept = build([FRONT_STREET]);
    expect(lowest(kept)).toBeGreaterThanOrEqual(-0.6 + KEEP_CLEAR_MARGIN - 1e-6);
    // The other walls keep their verandas: only the front was cut.
    let east = 0;
    for (let i = 0; i < kept.positions.length; i += 3)
      east = Math.max(east, kept.positions[i] ?? 0);
    expect(east).toBeGreaterThan(10 + 1);
    expect(build([FRONT_STREET])).toEqual(kept);
  });

  it('travels in a batch document', () => {
    const doc = {
      format: 'molen/worldgen-batch@1',
      name: 'roadside',
      ground: { kind: 'flat', height: 0, dx: 0, dz: 0 },
      tier: 0,
      buildings: [
        { identity: 'roadside', labels: ['house'], outline: HOUSE, keepClear: [FRONT_STREET] },
      ],
    };
    expect(validateByKind('worldgen-batch' as never, doc).ok).toBe(true);
    const bad = structuredClone(doc);
    (bad.buildings[0] as { keepClear: unknown }).keepClear = [{ a: [0, 0], b: [1, 0] }];
    expect(validateByKind('worldgen-batch' as never, bad).ok).toBe(false);
  });
});
