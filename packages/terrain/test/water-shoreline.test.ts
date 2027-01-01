import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { renderedGroundSampler } from '../src/rendered-ground';
import { WATER_SHORE_MAX_DROP, WaterShore } from '../src/water-shore';
import { buildTerrainWaterBanks, type TerrainBankKind } from '../src/water-shoreline';

describe('mapped water banks', () => {
  const context = {
    origin: [200, 400],
    tileSize: 100,
    heightfield: new Heightfield(new Float32Array([0.2, 0.8, 0.4, 0.9]), 2, 2, {
      origin: [200, 400],
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
  } as TerrainPyramidTileLayerContext;
  it('closes outer and island banks against the rendered triangle surface', () => {
    const geometry = buildTerrainWaterBanks(
      [
        {
          polygon: {
            outer: [
              [0.1, 0.2],
              [0.8, 0.1],
              [0.9, 0.8],
              [0.2, 0.9],
            ],
            holes: [
              [
                [0.4, 0.4],
                [0.6, 0.4],
                [0.6, 0.6],
                [0.4, 0.6],
              ],
            ],
          },
          height: 0.5,
        },
      ],
      context,
      0.18,
    );
    expect(geometry).toBeDefined();
    if (!geometry) throw new Error('Expected visible banks');
    const p = geometry.getAttribute('position');
    const sample = renderedGroundSampler(context.heightfield, context.origin, context.tileSize);
    let islandVertices = 0;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i);
      if (x >= 40 && x <= 60 && z >= 40 && z <= 60) islandVertices++;
      if (Math.abs(y - 0.45) > 1e-5) expect(y).toBeCloseTo(sample(200 + x, 400 + z) + 0.18, 4);
      expect(Number.isFinite(y)).toBe(true);
    }
    expect(islandVertices).toBeGreaterThan(0);
    geometry.dispose();
  });
  it('paints a bank as its host says, darker at the water, and in earth where it says nothing', () => {
    const outer: [number, number][] = [
      [0.1, 0.2],
      [0.8, 0.1],
      [0.9, 0.8],
      [0.2, 0.9],
    ];
    const grass = new THREE.Color(0.1, 0.2, 0.05);
    const colorsOf = (bank?: (x: number, z: number) => THREE.Color | undefined) => {
      const geometry = buildTerrainWaterBanks(
        [{ polygon: { outer }, height: 0.3 }],
        context,
        0.18,
        undefined,
        bank,
      );
      if (!geometry) throw new Error('Expected visible banks');
      const colors = geometry.getAttribute('color');
      const seen = new Set<string>();
      for (let i = 0; i < colors.count; i++) seen.add(colors.getY(i).toFixed(3));
      geometry.dispose();
      return seen;
    };
    expect(colorsOf(() => grass)).toEqual(new Set(['0.200', '0.144']));
    // Half the shore built: earth there, grass on the rest.
    const half = colorsOf((x) => (x < 50 ? undefined : grass));
    expect(half.size).toBe(3);
    expect(colorsOf().size).toBe(1);
  });
  it("runs a beach's own sand into the water, and pale sand where nobody names one", () => {
    const outer: [number, number][] = [
      [0.1, 0.2],
      [0.8, 0.1],
      [0.9, 0.8],
      [0.2, 0.9],
    ];
    const waters = [{ polygon: { outer }, height: 0.3, sea: true, class: 'sea' }];
    const beach = {
      class: 'beach',
      polygons: [
        {
          outer: [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ] as [number, number][],
        },
      ],
    };
    const shingle = new THREE.Color(0.25, 0.2, 0.15);
    const asked: TerrainBankKind[] = [];
    const redsOf = (
      bank?: (x: number, z: number, kind: TerrainBankKind) => THREE.Color | undefined,
    ) => {
      const shore = new WaterShore(waters, context, 0.18, [beach]);
      const geometry = buildTerrainWaterBanks(waters, context, 0.18, shore, bank);
      if (!geometry) throw new Error('Expected a beach face');
      const colors = geometry.getAttribute('color');
      const reds = new Set<string>();
      for (let i = 0; i < colors.count; i++) reds.add(colors.getX(i).toFixed(3));
      geometry.dispose();
      return reds;
    };
    const own = redsOf((_x, _z, kind) => {
      asked.push(kind);
      return kind === 'beach' ? shingle : undefined;
    });
    expect(asked).toContain('beach');
    expect(own).toContain('0.250');
    expect(redsOf()).not.toContain('0.250');
  });
  it('calls a tall face a cliff, sooner at the sea than inland', () => {
    // Ground 4 to 18 m up, water at 0.3: a meadow bank by a river, washed rock by the sea.
    const outer: [number, number][] = [
      [0.1, 0.2],
      [0.8, 0.1],
      [0.9, 0.8],
      [0.2, 0.9],
    ];
    const kindsOf = (sea: boolean): Map<TerrainBankKind, number> => {
      const kinds = new Map<TerrainBankKind, number>();
      buildTerrainWaterBanks(
        [{ polygon: { outer }, height: 0.3, sea }],
        context,
        0.18,
        undefined,
        (_x, _z, kind) => {
          kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
          return undefined;
        },
      )?.dispose();
      return kinds;
    };
    expect(kindsOf(true).get('cliff')).toBeGreaterThan(kindsOf(false).get('cliff') ?? 0);
    expect(kindsOf(false).get('bank')).toBeGreaterThan(0);
    expect(kindsOf(true).has('beach')).toBe(false);
  });
  it("leans a wood's bank out over an inland water, however tall, and never past its middle", () => {
    // A river 60 m across from a shore 4 to 18 m up: most of that height is the trees'.
    const outer: [number, number][] = [
      [0.1, 0.2],
      [0.8, 0.2],
      [0.8, 0.8],
      [0.1, 0.8],
    ];
    const built = (sea: boolean, wooded?: (x: number, z: number) => boolean) => {
      const waters = [{ polygon: { outer }, height: 0.3, sea, class: sea ? 'sea' : 'river' }];
      const kinds = new Set<TerrainBankKind>();
      const geometry = buildTerrainWaterBanks(
        waters,
        context,
        0.18,
        new WaterShore(waters, context, 0.18, []),
        (_x, _z, kind) => {
          kinds.add(kind);
          return new THREE.Color(0.1, 0.2, 0.1);
        },
        wooded,
      );
      if (!geometry) throw new Error('Expected visible banks');
      geometry.computeBoundingBox();
      const { min, max } = geometry.boundingBox as THREE.Box3;
      const foot = Math.min(
        ...Array.from({ length: geometry.getAttribute('position').count }, (_, i) => {
          const [x, y, z] = new THREE.Vector3().fromBufferAttribute(
            geometry.getAttribute('position'),
            i,
          );
          // How far inside the mapped shore the bank's foot lies.
          return y < 0.3 ? Math.min(35 - Math.abs(x - 45), 30 - Math.abs(z - 50)) : 99;
        }),
      );
      geometry.dispose();
      return { kinds, width: [min.x, max.x], foot };
    };
    const wood = built(false, () => true);
    expect([...wood.kinds]).toEqual(['woods']);
    // From the mapped shore out over the water, a little way.
    expect(wood.width.map(Math.round)).toEqual([10, 80]);
    expect(wood.foot).toBeGreaterThan(1);
    expect(wood.foot).toBeLessThan(6);
    // No wood, and a wood by the sea, whose shore is washed bare: walls, as before.
    expect(built(false, () => false).foot).toBeCloseTo(0);
    expect(built(false).kinds.has('woods')).toBe(false);
    expect(built(true, () => true).kinds.has('woods')).toBe(false);
  });
  it('lights a grown bank as the level ground over it, whichever way its ring runs', () => {
    const outer: [number, number][] = [
      [0.1, 0.2],
      [0.8, 0.1],
      [0.9, 0.8],
      [0.2, 0.9],
    ];
    for (const ring of [outer, [...outer].reverse()]) {
      const geometry = buildTerrainWaterBanks(
        [{ polygon: { outer: ring }, height: 7 }],
        context,
        0.18,
        undefined,
        () => new THREE.Color(0.1, 0.2, 0.05),
      );
      if (!geometry) throw new Error('Expected visible banks');
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const [a, b, c, n, inward] = Array.from({ length: 5 }, () => new THREE.Vector3());
      for (let i = 0; i < position.count; i += 3) {
        a.fromBufferAttribute(position, i);
        b.fromBufferAttribute(position, i + 1).sub(a);
        c.fromBufferAttribute(position, i + 2).sub(a);
        const seen = b.cross(c);
        if (seen.lengthSq() === 0) continue;
        // The side that faces the pond's middle is the one looked at.
        inward.set(50 - a.x, 0, 50 - a.z);
        n.fromBufferAttribute(normal, i).multiplyScalar(Math.sign(seen.dot(inward)));
        expect(n.y).toBeGreaterThan(0.8);
      }
      geometry.dispose();
    }
  });
  it('does not construct false banks along tile seams', () => {
    const polygon = {
      outer: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as [number, number][],
    };
    expect(buildTerrainWaterBanks([{ polygon, height: 0 }], context, 0)).toBeUndefined();
  });
  it('closes water standing above its shore down to the ground', () => {
    // The sea is drawn above its datum: a beach lower than it once left the water's edge in the
    // air over the cut-away ground, the sky showing under it. The surface drops to meet such
    // ground (at most WATER_SHORE_MAX_DROP); the bank closes the rest, down past the ground.
    const geometry = buildTerrainWaterBanks(
      [
        {
          polygon: {
            outer: [
              [0.2, 0.2],
              [0.8, 0.2],
              [0.8, 0.8],
              [0.2, 0.8],
            ],
          },
          height: 30,
        },
      ],
      context,
      0,
    );
    if (!geometry) throw new Error('Expected the raised water to be closed');
    const p = geometry.getAttribute('position');
    const sample = renderedGroundSampler(context.heightfield, context.origin, context.tileSize);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (Math.abs(y - (30 - WATER_SHORE_MAX_DROP)) < 1e-4) continue;
      expect(y).toBeCloseTo(sample(200 + p.getX(i), 400 + p.getZ(i)) - 0.05, 4);
    }
    geometry.dispose();
  });
  it('closes the underside of an explicit water stage against lower dry terrain', () => {
    const geometry = buildTerrainWaterBanks(
      [
        {
          polygon: {
            outer: [
              [0, 0.25],
              [0.75, 0.25],
              [0.75, 0.75],
              [0, 0.75],
            ],
          },
          height: 30,
          fixedStage: true,
        },
      ],
      context,
      0.18,
    );
    if (!geometry) throw new Error('Expected banks below the fixed water stage');
    const positions = geometry.getAttribute('position');
    const sample = renderedGroundSampler(context.heightfield, context.origin, context.tileSize);
    let groundVertices = 0;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      if (y === 30) continue;
      expect(y).toBeCloseTo(sample(200 + positions.getX(i), 400 + positions.getZ(i)) - 0.05, 4);
      groundVertices++;
    }
    expect(groundVertices).toBeGreaterThan(0);
    for (let i = 0; i < positions.count; i += 3)
      expect([0, 1, 2].some((j) => positions.getX(i + j) > 0)).toBe(true);
    geometry.dispose();
  });
  it('builds no banks in the buffer that decoded and overzoomed areas carry past the tile', () => {
    // Open water clipped to the tile plus a 1/32 buffer, as decoded tiles carry it: its seams lie
    // outside the ground, where banks once stood as walls in the sea.
    const buffered = {
      outer: [
        [-1 / 32, -1 / 32],
        [1 + 1 / 32, -1 / 32],
        [1 + 1 / 32, 1 + 1 / 32],
        [-1 / 32, 1 + 1 / 32],
      ] as [number, number][],
    };
    expect(buildTerrainWaterBanks([{ polygon: buffered, height: 0 }], context, 0)).toBeUndefined();
    // A shore that runs on past the tile is banked only over the tile's own ground.
    const shore = {
      outer: [
        [-0.1, -0.1],
        [0.5, -0.1],
        [0.5, 1.1],
        [-0.1, 1.1],
      ] as [number, number][],
    };
    const geometry = buildTerrainWaterBanks([{ polygon: shore, height: 0 }], context, 0);
    if (!geometry) throw new Error('Expected the shore inside the tile to be banked');
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      expect(p.getX(i)).toBeCloseTo(50, 6);
      expect(p.getZ(i)).toBeGreaterThanOrEqual(-1e-9);
      expect(p.getZ(i)).toBeLessThanOrEqual(100 + 1e-9);
    }
    geometry.computeBoundingBox();
    expect(geometry.boundingBox?.min.z).toBeCloseTo(0, 6);
    expect(geometry.boundingBox?.max.z).toBeCloseTo(100, 6);
    geometry.dispose();
  });
  it('keeps a canal mouth open where both polygons share the same water stage', () => {
    const river = {
      outer: [
        [0.1, 0.2],
        [0.9, 0.2],
        [0.9, 0.5],
        [0.6, 0.5],
        [0.4, 0.5],
        [0.1, 0.5],
      ],
    } as const;
    const canal = {
      outer: [
        [0.4, 0.8],
        [0.6, 0.8],
        [0.6, 0.5],
        [0.4, 0.5],
      ],
    } as const;
    const runs = [
      {
        waters: [
          { polygon: river, height: 1 },
          { polygon: canal, height: 1 },
        ],
        hasBank: false,
      },
      {
        waters: [
          { polygon: river, height: 1 },
          { polygon: canal, height: 2 },
        ],
        hasBank: true,
      },
      {
        waters: [
          { polygon: river, height: 1 },
          { polygon: river, height: 1 },
        ],
        hasBank: true,
      },
    ];
    for (const { waters, hasBank } of runs) {
      const geometry = buildTerrainWaterBanks(waters, context, 0);
      if (!geometry) throw new Error('Expected visible outer banks');
      const position = geometry.getAttribute('position');
      let mouthTriangles = 0;
      for (let i = 0; i < position.count; i += 3) {
        if (
          [i, i + 1, i + 2].every(
            (j) => position.getZ(j) === 50 && position.getX(j) >= 40 && position.getX(j) <= 60,
          )
        )
          mouthTriangles++;
      }
      expect(mouthTriangles > 0).toBe(hasBank);
      geometry.dispose();
    }
  });
  it('runs a river on into water a little lower over a low step, with no ground between', () => {
    // The ground under both, 20 m and more over them here, was drawn as a wall across the river.
    const gorge = (height: number, fall: number) => {
      const upper = {
        outer: [
          [0.4, 0.2],
          [0.6, 0.2],
          [0.6, 0.5],
          [0.4, 0.5],
        ] as [number, number][],
      };
      const lower = {
        outer: [
          [0.4, 0.5],
          [0.6, 0.5],
          [0.6, 0.8],
          [0.4, 0.8],
        ] as [number, number][],
      };
      const geometry = buildTerrainWaterBanks(
        [
          { polygon: upper, height, heightAt: () => height },
          { polygon: lower, height: height - fall, fixedStage: true },
        ],
        context,
        0.18,
      );
      if (!geometry) throw new Error('Expected visible outer banks');
      const position = geometry.getAttribute('position');
      const across: number[] = [];
      for (let i = 0; i < position.count; i += 3)
        if ([i, i + 1, i + 2].every((j) => position.getZ(j) === 50))
          across.push(position.getY(i), position.getY(i + 1), position.getY(i + 2));
      geometry.dispose();
      return across;
    };
    const step = gorge(-20, 0.6);
    expect(step.length).toBeGreaterThan(0);
    expect(Math.max(...step)).toBeCloseTo(-20, 5);
    expect(Math.min(...step)).toBeCloseTo(-20.6 - 0.05, 5);
    expect(gorge(-20, 0)).toEqual([]);
    // A dam's ground stays: the waters are no longer one.
    expect(Math.max(...gorge(-20, 8))).toBeGreaterThan(-10);
  });
});
