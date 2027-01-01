import { describe, expect, it } from 'vitest';
// @ts-expect-error a build script's module, without types
import { toLab } from '../../../content/ecology/source/lab.mjs';
// @ts-expect-error a build script's module, without types
import { waterTint } from '../../../content/ecology/source/water-colors.mjs';
import type { TerrainGroundToneGrid } from '../src/ground-tone-grid';
import { createTerrainWaterTone, decodeGroundToneWater, terrainWaterTone } from '../src/water-tone';

const SOURCE = {
  urlTemplate: 'https://tiles.test/tone/{z}/{x}/{y}.json',
  level: 11,
  source: 'tone-fixture',
  year: 2025,
};

/** A document with no open ground, and 2 x 2 cells of water: `[L*, a*, b*]` or nothing each. */
function grid(
  x: number,
  z: number,
  water: Array<[number, number, number] | undefined>,
): TerrainGroundToneGrid {
  const list = (axis: 0 | 1 | 2) =>
    water.flatMap((lab) => [1, (lab?.[axis] ?? 0) + (axis === 0 ? 0 : 50)]);
  return {
    format: 'molen/ground-tone-grid@1',
    level: 11,
    x,
    z,
    resolution: 1,
    source: SOURCE.source,
    year: SOURCE.year,
    runs: [9, 0],
    a: [9, 50],
    b: [9, 50],
    water: { resolution: 2, runs: list(0), a: list(1), b: list(2) },
  };
}
const EMERALD: [number, number, number] = [26, -19, 8];
const BROWN: [number, number, number] = [40, 4, 16];
/** The point `u`, `v` across tile `x`, `z`. */
const place = (x: number, z: number, u: number, v: number): [number, number] => [
  ((x + u) / 2048) * 360 - 180,
  (Math.atan(Math.sinh(Math.PI * (1 - (2 * (z + v)) / 2048))) * 180) / Math.PI,
];
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));

describe('water tone', () => {
  it("makes dull water's color as the regional catalog's waters were made", () => {
    for (const hex of ['#393e35', '#2e323e', '#646452', '#1c2731']) {
      const [l, a, b] = (toLab as (hex: string) => [number, number, number])(hex);
      const [mine, catalog] = [
        terrainWaterTone(l, a, b),
        (waterTint as (h: string) => string)(hex),
      ];
      for (const at of [1, 3, 5])
        expect(
          Math.abs(
            Number.parseInt(mine.slice(at, at + 2), 16) -
              Number.parseInt(catalog.slice(at, at + 2), 16),
          ),
          `${hex}: ${mine} ${catalog}`,
        ).toBeLessThanOrEqual(2);
    }
  });

  it('holds vivid water back, keeping its hue and its order', () => {
    const lab = (color: string) => (toLab as (hex: string) => [number, number, number])(color);
    const chroma = (scale: number) => {
      const [, a, b] = lab(terrainWaterTone(30, -19 * scale, 8 * scale));
      expect(a).toBeLessThan(0);
      return Math.hypot(a, b);
    };
    const [dull, emerald, vivid] = [chroma(0.4), chroma(1), chroma(1.6)] as const;
    expect(emerald).toBeGreaterThan(dull);
    expect(vivid).toBeGreaterThan(emerald);
    expect(vivid - emerald).toBeLessThan((emerald - dull) * 0.6);
  });

  it('answers with the water seen near a point once its document has arrived', async () => {
    const asked: string[] = [];
    const documents: Record<string, TerrainGroundToneGrid> = {
      '1400/800': grid(1400, 800, [EMERALD, undefined, undefined, undefined]),
      '1401/800': grid(1401, 800, [undefined, BROWN, BROWN, BROWN]),
    };
    const tone = createTerrainWaterTone(SOURCE, undefined, {
      fetch: (async (url: URL) => {
        const [, x, z] = /11\/(\d+)\/(\d+)\.json/.exec(String(url)) as unknown as string[];
        asked.push(`${x}/${z}`);
        const found = documents[`${x}/${z}`];
        return found ? Response.json(found) : new Response(null, { status: 404 });
      }) as unknown as typeof fetch,
    });
    const lake = place(1400, 800, 0.2, 0.2);
    expect(tone.at(...lake)).toBeUndefined();
    await settled();
    expect(tone.at(...lake)).toBe(terrainWaterTone(...EMERALD));
    // Out of reach of any water, the region answers.
    expect(tone.at(...place(1400, 800, 0.5, 0.99))).toBeUndefined();
    // One document a tile, however often it is asked for.
    await settled();
    expect(new Set(asked).size).toBe(asked.length);
  });

  it("leaves the region's color where only a pond was seen", async () => {
    const at = (cells: number) => {
      // Sixteen cells across, about a kilometer each: one of them water, or a lake's worth.
      const list = (axis: 0 | 1 | 2) =>
        Array.from({ length: 256 }, (_, i) => [
          1,
          i % 16 < cells && i < 16 * cells ? BROWN[axis] + (axis ? 50 : 0) : axis ? 50 : 0,
        ]).flat();
      const tone = createTerrainWaterTone(SOURCE, undefined, {
        fetch: (async () =>
          Response.json({
            ...grid(1400, 800, [undefined, undefined, undefined, undefined]),
            water: { resolution: 16, runs: list(0), a: list(1), b: list(2) },
          })) as unknown as typeof fetch,
        reach: 3000,
      });
      const here = place(1400, 800, 0.26, 0.26);
      tone.at(...here);
      return settled().then(() => tone.at(...here));
    };
    expect(await at(3)).toBeUndefined();
    expect(await at(5)).toBe(terrainWaterTone(...BROWN));
  });

  it('looks farther for water from high up', async () => {
    const tone = createTerrainWaterTone(SOURCE, undefined, {
      fetch: (async (url: URL) =>
        String(url).includes('/1400/800')
          ? Response.json(grid(1400, 800, [undefined, EMERALD, undefined, EMERALD]))
          : new Response(null, { status: 404 })) as unknown as typeof fetch,
      reach: 3000,
    });
    // West of the lake by more than the reach: nothing on foot, the lake from a hill's height.
    const here = place(1400, 800, 0.4, 0.5);
    tone.at(...here);
    await settled();
    expect(tone.at(...here)).toBeUndefined();
    expect(tone.at(...here, 400)).toBeUndefined();
    expect(tone.at(...here, 5000)).toBe(terrainWaterTone(...EMERALD));
  });

  it('moves from one water to the next without a step', async () => {
    const west = grid(1400, 800, [EMERALD, EMERALD, EMERALD, EMERALD]);
    const east = grid(1401, 800, [BROWN, BROWN, BROWN, BROWN]);
    const tone = createTerrainWaterTone(SOURCE, undefined, {
      fetch: (async (url: URL) =>
        String(url).includes('/1400/800')
          ? Response.json(west)
          : String(url).includes('/1401/800')
            ? Response.json(east)
            : new Response(null, { status: 404 })) as unknown as typeof fetch,
      reach: 12_000,
    });
    tone.at(...place(1400, 800, 0.5, 0.5));
    tone.at(...place(1401, 800, 0.5, 0.5));
    await settled();
    const red = Array.from({ length: 41 }, (_, i) =>
      Number.parseInt((tone.at(...place(1400, 800, 0.5 + i / 40, 0.5)) as string).slice(1, 3), 16),
    );
    expect((red.at(-1) as number) - (red[0] as number)).toBeGreaterThan(20);
    for (let i = 1; i < red.length; i++)
      expect(Math.abs((red[i] as number) - (red[i - 1] as number)), `step ${i}`).toBeLessThan(6);
  });

  it('refuses a broken document, and reads one without water as none', () => {
    const { water: _, ...dry } = grid(1, 1, [undefined, undefined, undefined, undefined]);
    expect(decodeGroundToneWater(dry)).toBeUndefined();
    const broken = grid(1, 1, [EMERALD, EMERALD, EMERALD, EMERALD]);
    broken.water = { resolution: 65, runs: [4225, 1], a: [4225, 50], b: [4225, 50] };
    expect(() => decodeGroundToneWater(broken)).toThrow('Invalid water tone grid');
  });
});
