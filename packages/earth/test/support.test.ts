import { describe, expect, it } from 'vitest';
import { drawEarthCredits, earthCredits, formatEarthCredits } from '../src/client/attribution';
import { EARTH_PACK_IDS, loadEarthContent } from '../src/client/content';
import {
  earthPerformanceTier,
  earthPixelRatio,
  earthQualityLevel,
} from '../src/client/performance';

describe('earth credits', () => {
  it('puts OpenStreetMap first, links it, and shortens labels to the credited party', () => {
    const credits = earthCredits([
      {
        text: 'Mapzen Terrain Tiles; USGS 3DEP and SRTM',
        license: 'Public domain',
        licenseUrl: 'https://example.test/joerd',
      },
      { text: '© OpenStreetMap contributors; Protomaps Basemap', license: 'ODbL-1.0' },
    ]);
    expect(credits.map((credit) => credit.label)).toEqual([
      '© OpenStreetMap contributors',
      'Mapzen Terrain Tiles',
    ]);
    expect(credits[0]?.url).toBe('https://www.openstreetmap.org/copyright');
    expect(credits[1]?.url).toBe('https://example.test/joerd');
    expect(formatEarthCredits(credits)).toBe('© OpenStreetMap contributors · Mapzen Terrain Tiles');
  });

  it('keeps the copyright holder a product credit names after its first semicolon', () => {
    const credits = earthCredits([
      {
        text: 'Daylight Landcover; © ESA WorldCover project, modified Copernicus Sentinel data',
        license: 'CC-BY-4.0',
      },
      {
        text: 'Geoscience Australia; Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017',
        license: 'CC-BY-4.0',
      },
      { text: 'Natural Earth; public domain', license: 'Public domain' },
      { text: '© OpenStreetMap contributors; Protomaps Basemap © 2024', license: 'ODbL-1.0' },
    ]);
    expect(credits.map((credit) => credit.label)).toEqual([
      '© OpenStreetMap contributors',
      'Daylight Landcover, © ESA WorldCover project',
      'Geoscience Australia, © Commonwealth of Australia (Geoscience Australia) 2017',
      'Natural Earth',
    ]);
  });

  it('draws credits in the corner of a frame, wrapping between them', () => {
    const calls: { text: string; x: number; y: number }[] = [];
    const boxes: number[][] = [];
    const context = {
      font: '',
      textAlign: 'start',
      textBaseline: 'alphabetic',
      fillStyle: '',
      save: () => {},
      restore: () => {},
      // 8 px a character, so the wrapping is predictable.
      measureText: (text: string) => ({ width: text.length * 8 }),
      fillRect: (...box: number[]) => boxes.push(box),
      fillText: (text: string, x: number, y: number) => calls.push({ text, x, y }),
    } as unknown as Parameters<typeof drawEarthCredits>[0];
    const credits = earthCredits([
      { text: '© OpenStreetMap contributors; Protomaps Basemap', license: 'ODbL-1.0' },
      { text: 'Mapzen/USGS terrain tiles; Mapzen Terrain Tiles', license: 'Public domain' },
      { text: 'Daylight Landcover; © ESA WorldCover project, Copernicus', license: 'CC-BY-4.0' },
    ]);
    drawEarthCredits(context, credits, 640, 360);
    // 60% of 640 px fits 48 characters: each credit wraps onto its own line.
    expect(calls.map((call) => call.text)).toEqual([
      '© OpenStreetMap contributors',
      'Mapzen/USGS terrain tiles',
      'Daylight Landcover, © ESA WorldCover project',
    ]);
    for (const call of calls) expect(call.x).toBeLessThan(640);
    expect(calls.every((call, index) => index === 0 || call.y > (calls[index - 1]?.y ?? 0))).toBe(
      true,
    );
    expect(Math.max(...calls.map((call) => call.y))).toBeLessThanOrEqual(360);
    const [box] = boxes;
    expect((box?.[0] ?? 0) + (box?.[2] ?? 0)).toBe(640);
    expect((box?.[1] ?? 0) + (box?.[3] ?? 0)).toBe(360);
    drawEarthCredits(context, [], 640, 360);
    expect(calls).toHaveLength(3);
  });
});

describe('earth performance tiers', () => {
  it('grows budgets with level and maps presets to levels', () => {
    const low = earthPerformanceTier(0);
    const high = earthPerformanceTier(5);
    expect(high.terrain.viewDistance).toBeGreaterThan(low.terrain.viewDistance);
    expect(high.terrain.maxResidentTiles).toBeGreaterThan(low.terrain.maxResidentTiles);
    expect(earthPerformanceTier(99).name).toBe(high.name);
    expect([
      earthQualityLevel('economy'),
      earthQualityLevel('balanced'),
      earthQualityLevel('high'),
      earthQualityLevel('ultra'),
    ]).toEqual([1, 3, 4, 5]);
  });

  it('caps total pixels as well as the device ratio', () => {
    expect(earthPixelRatio(3, 400, 300, 3)).toBe(2);
    // A 4K canvas at level 0 is held to the level's pixel budget.
    const ratio = earthPixelRatio(0, 3840, 2160, 2);
    expect(3840 * 2160 * ratio * ratio).toBeLessThanOrEqual(earthPerformanceTier(0).maxPixels + 1);
  });
});

describe('earth content', () => {
  it('turns features off rather than failing when packs are missing', async () => {
    const bare = await loadEarthContent([], { stylePack: false });
    expect(bare.types).toBeUndefined();
    expect(bare.worldgen).toBeUndefined();
    expect(bare.worldgenError).toBeUndefined();
    expect(bare.parkedVehicles).toEqual([]);
    expect(await bare.stars()).toEqual([]);

    const styled = await loadEarthContent([]);
    expect(styled.worldgen).toBeUndefined();
    expect(styled.worldgenError).toContain(EARTH_PACK_IDS.style);
  });
});
