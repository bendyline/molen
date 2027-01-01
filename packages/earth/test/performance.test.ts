import { terrainPyramidBudgetForQuality } from '@bendyline/molen-terrain/client';
import { describe, expect, it } from 'vitest';
import {
  createEarthAdmissionGovernor,
  createEarthMemoryGuard,
  EARTH_BACKLOG_MS,
  EARTH_WIDE_FAR_SHADOW,
  earthAdmission,
  earthArrivalAdmission,
  earthFixedFarShadow,
  earthFixedObjectPixelError,
  earthFixedPixelRatio,
  earthFixedPreset,
  earthFixedTerrainBudget,
  earthInitialQualityLevel,
  earthLowMemoryAdmission,
  earthMemoryBudget,
  earthPerformanceTier,
  earthPixelRatio,
  earthQualityLevel,
  earthRenderProfile,
  earthShadowCeiling,
  earthShadowReservation,
  earthTerrainBudget,
  earthTerrainCacheBudget,
  earthTerrainFades,
  earthUpgradeCost,
  earthWorldgenCacheBytes,
} from '../src/client/performance';

const MIB = 1024 * 1024;

describe('earth device detail policy', () => {
  it('starts with diffuse-only lamps and bounds the glossy slots at every tier', () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => earthPerformanceTier(i).lampHighlights)).toEqual([
      0, 0, 2, 3, 4, 6,
    ]);
  });
  it('paces constrained frames and parks the smallest resizable shadow map', () => {
    expect(earthShadowReservation('webgl', true)).toBe('low');
    expect(earthShadowReservation('webgl', false)).toBe('high');
    expect(earthShadowReservation('webgpu', true)).toBe('high');
    // WebGPU keeps its first map: the most the view's highest level draws, not always High.
    expect(earthShadowReservation('webgpu', true, earthPerformanceTier(2).shadows)).toBe('medium');
    expect(earthShadowReservation('webgpu', false, earthPerformanceTier(3).shadows)).toBe('high');
    expect(earthShadowReservation('webgpu', false, 'off')).toBe('medium');
    expect(earthShadowReservation('webgl', true, 'high')).toBe('low');
    // ...and draws no finer shadows than it reserved; WebGL rebuilds its map at any size.
    expect(earthShadowCeiling('high', 'webgpu', 'medium')).toBe('medium');
    expect(earthShadowCeiling('high', 'webgpu', 'high')).toBe('high');
    expect(earthShadowCeiling('off', 'webgpu', 'medium')).toBe('off');
    expect(earthShadowCeiling('high', 'webgl', 'low')).toBe('high');
    const governor = createEarthAdmissionGovernor('webgl', true);
    expect(governor.sample(1, 16)).toBeUndefined();
    const slower = governor.sample(1, 200);
    expect(slower).toEqual(earthLowMemoryAdmission('webgl', 35));
    expect(slower?.backlog).toBeUndefined();
    expect(governor.spare).toBe(false);
  });
  it.each([
    'economy',
    'balanced',
    'high',
  ] as const)('keeps the full preparation pipeline available at manual %s quality', (quality) => {
    const rendering = terrainPyramidBudgetForQuality(quality);
    const streaming = earthTerrainCacheBudget(rendering, 512 * MIB);
    expect(streaming.maxConcurrentLoads).toBeGreaterThanOrEqual(12);
    expect(streaming.maxConcurrentLayerLoads).toBeGreaterThanOrEqual(24);
    expect(streaming.maxSelectedTiles).toBe(rendering.maxSelectedTiles);
    expect(streaming.maxSurfaceTileResolution).toBe(rendering.maxSurfaceTileResolution);
    expect(streaming.maxScreenSpaceError).toBe(rendering.maxScreenSpaceError);
  });

  it('admits the most streaming work while a view arrives', () => {
    const arrival = earthArrivalAdmission('webgl');
    expect(arrival).toEqual({ maxBytes: 16 * MIB, maxMilliseconds: 8 });
    // More than even a spare frame takes, on every backend.
    const spare = earthAdmission('webgl', true);
    expect(arrival.maxBytes).toBeGreaterThan(spare.maxBytes);
    expect(arrival.maxMilliseconds ?? 0).toBeGreaterThan(spare.maxMilliseconds ?? 0);
    expect(earthArrivalAdmission('webgpu')).toEqual({ maxBytes: 16 * MIB });
  });

  it('admits more streaming work only while frames have time to spare', () => {
    // Either budget grows to the arrival budget while work has been waiting (the backlog).
    const backlog = { afterMs: EARTH_BACKLOG_MS, maxBytes: 16 * MIB, maxMilliseconds: 8 };
    expect(earthAdmission('webgl', true)).toEqual({
      maxBytes: 8 * MIB,
      maxMilliseconds: 4,
      backlog,
    });
    expect(earthAdmission('webgl', false)).toEqual({
      maxBytes: 2 * MIB,
      maxMilliseconds: 2,
      backlog,
    });
    // WebGPU keeps its own (larger) time default, with and without a backlog.
    expect(earthAdmission('webgpu', true)).toEqual({
      maxBytes: 8 * MIB,
      backlog: { afterMs: EARTH_BACKLOG_MS, maxBytes: 16 * MIB },
    });
    const governor = createEarthAdmissionGovernor('webgl');
    expect(governor.spare).toBe(false);
    // Light frames for a while: spare, once.
    const changes = Array.from({ length: 200 }, () => governor.sample(6, 8.3)).filter(Boolean);
    expect(changes).toEqual([{ maxBytes: 8 * MIB, maxMilliseconds: 4, backlog }]);
    // Between the thresholds the choice stands; sustained heavy work takes it back.
    expect(Array.from({ length: 200 }, () => governor.sample(11.5, 16.7)).filter(Boolean)).toEqual(
      [],
    );
    const back = Array.from({ length: 200 }, () => governor.sample(20, 25)).filter(Boolean);
    expect(back).toEqual([{ maxBytes: 2 * MIB, maxMilliseconds: 2, backlog }]);
    expect(governor.sample(Number.NaN, 16)).toBeUndefined();
  });
  it('preserves flight preparation capacity and cache when render quality drops', () => {
    const minimum = earthPerformanceTier(0).terrain;
    expect(minimum.maxConcurrentLoads).toBeGreaterThanOrEqual(4);
    expect(minimum.maxConcurrentLayerLoads).toBeGreaterThanOrEqual(8);
    const memory = earthMemoryBudget({ deviceMemory: 8 });
    const high = earthTerrainCacheBudget(earthPerformanceTier(5).terrain, memory);
    const low = earthTerrainCacheBudget(minimum, memory);
    expect(low.maxResidentBytes).toBe(high.maxResidentBytes);
    expect(low.maxResidentTiles).toBe(high.maxResidentTiles);
    expect(low.maxSelectedTiles).toBe(minimum.maxSelectedTiles);
    expect(low.maxSurfaceTileResolution).toBe(minimum.maxSurfaceTileResolution);
    expect(minimum.maxResidentBytes).toBe(96 * MIB);
    expect(earthTerrainCacheBudget(minimum, 192 * MIB).maxResidentTiles).toBe(96);
    for (const bytes of [0, -1, Number.NaN, Number.POSITIVE_INFINITY])
      expect(() => earthTerrainCacheBudget(minimum, bytes)).toThrow(RangeError);
  });
  it('sizes a fixed memory budget and a starting level from what the device reports', () => {
    expect(earthMemoryBudget({ deviceMemory: 8 })).toBe(768 * MIB);
    // 8 GiB is as much as Chromium reports: many cores beside it say a workstation.
    expect(earthMemoryBudget({ deviceMemory: 8, cores: 20 })).toBe(2048 * MIB);
    expect(earthMemoryBudget({ deviceMemory: 8, cores: 12 })).toBe(768 * MIB);
    expect(earthMemoryBudget({ deviceMemory: 8, cores: 20, touch: true })).toBe(768 * MIB);
    expect(earthMemoryBudget({ deviceMemory: 4, cores: 20 })).toBe(384 * MIB);
    expect(earthMemoryBudget({ deviceMemory: 4 })).toBe(384 * MIB);
    expect(earthMemoryBudget({ deviceMemory: 0.5 })).toBe(192 * MIB);
    expect(earthMemoryBudget({ touch: true })).toBe(256 * MIB);
    expect(earthMemoryBudget({})).toBe(512 * MIB);
    expect(earthInitialQualityLevel({ touch: true, deviceMemory: 8 })).toBe(1);
    expect(earthInitialQualityLevel({ deviceMemory: 2 })).toBe(1);
    expect(earthInitialQualityLevel({ deviceMemory: 4 })).toBe(2);
    expect(earthInitialQualityLevel({ deviceMemory: 8 })).toBe(3);
    expect(earthInitialQualityLevel({})).toBe(3);
    // A software rasterizer starts lowest whatever its memory.
    expect(earthInitialQualityLevel({ deviceMemory: 8, softwareRasterizer: true })).toBe(0);
  });

  it('reflects the vehicle in hand off its surroundings from Balanced up, where shadows are high', () => {
    const tiers = Array.from({ length: 6 }, (_, level) => earthPerformanceTier(level));
    expect(tiers.map((tier) => [tier.name, tier.reflections])).toEqual([
      ['Minimum', 'sky'],
      ['Low', 'sky'],
      ['Medium', 'sky'],
      ['Balanced', 'surroundings'],
      ['High', 'surroundings'],
      ['Ultra', 'surroundings'],
    ]);
    for (const tier of tiers)
      expect(tier.reflections === 'surroundings').toBe(tier.shadows === 'high');
  });

  it('gives each tier its own wildlife count, apart from its pedestrians', () => {
    const tiers = Array.from({ length: 6 }, (_, level) => earthPerformanceTier(level));
    expect(tiers.map((tier) => [tier.name, tier.ambient.animals])).toEqual([
      ['Minimum', 6],
      ['Low', 8],
      ['Medium', 12],
      ['Balanced', 16],
      ['High', 24],
      ['Ultra', 32],
    ]);
    // Half the pedestrians, the count before, was 4 to 7 animals.
    for (const tier of tiers)
      expect(tier.ambient.animals).toBeGreaterThan(tier.ambient.pedestrians * 0.5 + 1);
  });

  it('coordinates six monotonically increasing detail and working-set budgets', () => {
    const tiers = Array.from({ length: 6 }, (_, level) => earthPerformanceTier(level));
    expect(new Set(tiers.map((tier) => tier.name)).size).toBe(6);
    for (const [index, tier] of tiers.entries()) {
      expect(tier.resolutionScale).toBeGreaterThan(0);
      expect(tier.maxPixels).toBeGreaterThan(0);
      expect(tier.surfaceScale).toBeGreaterThan(0);
      expect(tier.surfaceScale).toBeLessThanOrEqual(1);
      expect(tier.terrain.maxResidentTiles).toBeGreaterThanOrEqual(
        tier.terrain.maxSelectedTiles as number,
      );
      expect(tier.terrain.maxConcurrentLayerLoads).toBeLessThanOrEqual(
        // Each height tile needs several independent semantic layers; allow a bounded
        // family to prepare while another family provides the current view's coverage.
        2 * (tier.terrain.maxConcurrentLoads as number),
      );
      expect(tier.cacheBytes).toBeLessThanOrEqual(tier.terrain.maxResidentBytes as number);
      const cells = (tier.terrain.maxSurfaceTileResolution as number) - 1;
      expect(cells).toBeGreaterThan(0);
      expect(cells & (cells - 1)).toBe(0);
      const previous = tiers[index - 1];
      if (!previous) continue;
      for (const field of ['resolutionScale', 'maxPixels', 'surfaceScale', 'cacheBytes'] as const)
        expect(tier[field], field).toBeGreaterThanOrEqual(previous[field]);
      for (const field of [
        'viewDistance',
        'maxSelectedTiles',
        'maxSurfaceTileResolution',
        'maxConcurrentLoads',
        'maxConcurrentLayerLoads',
        'maxResidentTiles',
        'maxResidentBytes',
      ] as const)
        expect(tier.terrain[field], field).toBeGreaterThanOrEqual(
          previous.terrain[field] as number,
        );
      for (const field of [
        'cars',
        'pedestrians',
        'trains',
        'aircraft',
        'detailedCars',
        'skinnedFigures',
        'figureRadius',
        'activityRadius',
        'posesPerFrame',
      ] as const)
        expect(tier.ambient[field], field).toBeGreaterThanOrEqual(previous.ambient[field]);
      for (const field of ['detailedCarReach', 'parkedCarReach', 'curbCarReach'] as const)
        expect(tier.ambient[field], field).toBeGreaterThanOrEqual(
          previous.ambient[field] as number,
        );
      expect(tier.objectPixelError).toBeLessThan(previous.objectPixelError);
      expect(tier.terrain.maxScreenSpaceError).toBeLessThan(
        previous.terrain.maxScreenSpaceError as number,
      );
    }
  });

  it('clamps tier inputs and returns independent budgets for each application', () => {
    expect(earthPerformanceTier(-5)).toEqual(earthPerformanceTier(0));
    expect(earthPerformanceTier(200)).toEqual(earthPerformanceTier(5));
    expect(earthPerformanceTier(2.9)).toEqual(earthPerformanceTier(2));
    const tier = earthPerformanceTier(2);
    tier.terrain.maxSelectedTiles = 1;
    expect(earthPerformanceTier(2).terrain.maxSelectedTiles).toBeGreaterThan(1);
    expect(earthPerformanceTier(earthQualityLevel('economy')).quality).toBe('economy');
    expect(earthPerformanceTier(earthQualityLevel('balanced')).quality).toBe('balanced');
    expect(earthPerformanceTier(earthQualityLevel('high')).quality).toBe('high');
  });

  it.each([
    [1280, 720, 1],
    [1920, 1080, 2],
    [2560, 1440, 3],
    [3840, 2160, 4],
    [7680, 4320, 2],
    [15360, 4320, 1],
    [0, 0, 1],
  ])('respects both native ratio and hard pixel budget at %sx%s DPR%s', (width, height, dpr) => {
    let previous = 0;
    for (let level = 0; level < 6; level++) {
      const tier = earthPerformanceTier(level);
      const ratio = earthPixelRatio(level, width, height, dpr);
      expect(Number.isFinite(ratio)).toBe(true);
      expect(ratio).toBeGreaterThan(0);
      expect(ratio).toBeGreaterThanOrEqual(previous);
      expect(width * height * ratio * ratio).toBeLessThanOrEqual(tier.maxPixels + 0.00001);
      expect(ratio).toBeLessThanOrEqual(Math.max(1, Math.min(dpr, 2)) * tier.resolutionScale);
      previous = ratio;
    }
    expect(earthPixelRatio(3, width, height, 4)).toBe(earthPixelRatio(3, width, height, 2));
  });

  it('rejects invalid dimensions, device ratios and nonfinite tiers before sizing the renderer', () => {
    for (const level of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])
      expect(() => earthPerformanceTier(level)).toThrow();
    for (const dimension of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => earthPixelRatio(2, dimension, 720, 1)).toThrow();
      expect(() => earthPixelRatio(2, 1280, dimension, 1)).toThrow();
    }
    for (const dpr of [0, -1, Number.NaN, Number.POSITIVE_INFINITY])
      expect(() => earthPixelRatio(2, 1280, 720, dpr)).toThrow();
  });

  it('builds ultra as the high preset with the Ultra tier’s finer model detail', () => {
    expect(earthFixedPreset('ultra')).toBe('high');
    for (const preset of ['economy', 'balanced', 'high'] as const) {
      expect(earthFixedPreset(preset)).toBe(preset);
      expect(earthFixedObjectPixelError(preset)).toBe(2);
    }
    expect(earthFixedObjectPixelError('ultra')).toBe(earthPerformanceTier(5).objectPixelError);
    expect(earthFixedObjectPixelError('ultra')).toBeLessThan(earthFixedObjectPixelError('high'));
  });

  it('holds high between balanced and ultra in every budget', () => {
    expect(earthQualityLevel('high')).toBe(4);
    expect(earthQualityLevel('ultra')).toBe(5);
    const [balanced, high, ultra] = (['balanced', 'high', 'ultra'] as const).map((quality) =>
      earthFixedTerrainBudget(quality, terrainPyramidBudgetForQuality),
    );
    // High streams the ground adaptive quality draws at its High tier; Ultra the whole preset.
    expect(high).toEqual(earthPerformanceTier(4).terrain);
    expect(ultra).toEqual(terrainPyramidBudgetForQuality('high'));
    for (const field of ['viewDistance', 'maxSelectedTiles'] as const) {
      expect(high?.[field], field).toBeGreaterThan(balanced?.[field] as number);
      expect(high?.[field], field).toBeLessThan(ultra?.[field] as number);
    }
    expect(high?.maxScreenSpaceError).toBeLessThan(balanced?.maxScreenSpaceError as number);
    expect(high?.maxScreenSpaceError).toBeGreaterThan(ultra?.maxScreenSpaceError as number);
    // Cars that can be boarded are drawn mesh by mesh: High reaches for them no farther than
    // Balanced, though for traffic's merged ones it does.
    const ambient = [3, 4, 5].map((level) => earthPerformanceTier(level).ambient);
    for (const field of ['parkedCarReach', 'curbCarReach'] as const) {
      expect(ambient[1]?.[field], field).toBe(ambient[0]?.[field]);
      expect(ambient[2]?.[field], field).toBeGreaterThan(ambient[1]?.[field] as number);
    }
    expect(ambient[1]?.detailedCarReach).toBeGreaterThan(ambient[0]?.detailedCarReach as number);
    // Traffic changes to its models well down the street from Medium up, not at the old 45 m.
    const low = earthPerformanceTier(1).ambient;
    const medium = earthPerformanceTier(2).ambient;
    expect(medium.detailedCarReach).toBeGreaterThanOrEqual(70);
    expect(medium.detailedCarReach).toBeGreaterThan(low.detailedCarReach as number);
    expect(ambient[0]?.detailedCarReach).toBeGreaterThan(medium.detailedCarReach as number);
    // Built at the same preset, lit by the same shadows: what differs is how much, how far.
    expect(earthFixedPreset('high')).toBe(earthFixedPreset('ultra'));
  });

  it('keeps cinema’s detail farther out than ultra’s, on the high preset', () => {
    const high = terrainPyramidBudgetForQuality('high');
    expect(earthFixedPreset('cinema')).toBe('high');
    expect(earthQualityLevel('cinema')).toBe(earthQualityLevel('ultra'));
    expect(earthFixedTerrainBudget('ultra', terrainPyramidBudgetForQuality)).toEqual(high);
    const cinema = earthFixedTerrainBudget('cinema', terrainPyramidBudgetForQuality);
    expect(cinema.maxScreenSpaceError).toBeLessThan(high.maxScreenSpaceError);
    expect(cinema.viewDistance).toBeGreaterThan(high.viewDistance);
    expect(cinema.maxSelectedTiles).toBeGreaterThan(high.maxSelectedTiles);
    expect(cinema.maxResidentTiles).toBeGreaterThan(high.maxResidentTiles);
    expect(earthFixedObjectPixelError('cinema')).toBeLessThan(earthFixedObjectPixelError('ultra'));
    expect(earthFixedPixelRatio('cinema', 1920, 1080, 1)).toBe(
      earthFixedPixelRatio('ultra', 1920, 1080, 1),
    );
  });

  it('draws the sun’s far shadow across the whole view when no frame rate is kept', () => {
    // Cinema always; Ultra only while an export draws it frame by frame.
    expect(earthFixedFarShadow('cinema', false)).toBe(EARTH_WIDE_FAR_SHADOW);
    expect(earthFixedFarShadow('cinema', true)).toBe(EARTH_WIDE_FAR_SHADOW);
    expect(earthFixedFarShadow('ultra', true)).toBe(EARTH_WIDE_FAR_SHADOW);
    expect(earthFixedFarShadow('ultra', false)).toBeUndefined();
    for (const preset of ['economy', 'balanced', 'high'] as const)
      expect(earthFixedFarShadow(preset, true)).toBeUndefined();
    // Wider than the live view's far map (6 km at most), at texels a house's shadow still shows.
    expect(EARTH_WIDE_FAR_SHADOW.radius).toBeGreaterThan(6_000);
    expect((2 * EARTH_WIDE_FAR_SHADOW.radius) / EARTH_WIDE_FAR_SHADOW.mapSize).toBeLessThan(8);
  });

  it.each([
    [1280, 720, 1],
    [1920, 1080, 1],
    [2560, 1440, 1],
    [1440, 900, 2],
    [2560, 1440, 1.5],
    [3840, 2160, 2],
    [0, 0, 1],
  ])('draws ultra at least as sharp as the presets at %sx%s DPR%s', (width, height, dpr) => {
    const tier = earthPerformanceTier(5);
    for (const preset of ['economy', 'balanced', 'high'] as const) {
      const ratio = earthFixedPixelRatio(preset, width, height, dpr);
      // The device's own ratio, as far as High's pixel budget allows.
      expect(ratio).toBeLessThanOrEqual(dpr);
      expect(width * height * ratio * ratio).toBeLessThanOrEqual(
        earthPerformanceTier(4).maxPixels + 0.00001,
      );
      if (width * height * dpr * dpr <= earthPerformanceTier(4).maxPixels) expect(ratio).toBe(dpr);
    }
    const ultra = earthFixedPixelRatio('ultra', width, height, dpr);
    // Never below the device's ratio (a held Ultra tier would be, on large dense screens) ...
    expect(ultra).toBeGreaterThanOrEqual(dpr);
    expect(ultra).toBeLessThanOrEqual(dpr * tier.resolutionScale);
    // ... and supersampled only within the tier's pixel budget.
    if (ultra > dpr)
      expect(width * height * ultra * ultra).toBeLessThanOrEqual(tier.maxPixels + 0.00001);
  });

  it('supersamples ultra where the pixel budget allows', () => {
    expect(earthFixedPixelRatio('ultra', 1280, 720, 1)).toBe(1.25);
    expect(earthFixedPixelRatio('ultra', 1920, 1080, 1)).toBe(1.25);
    // 1440p at 1× has room for a little; 4K at its own 1.5 has none.
    expect(earthFixedPixelRatio('ultra', 2560, 1440, 1)).toBeCloseTo(
      Math.sqrt(4_000_000 / (2560 * 1440)),
      6,
    );
    expect(earthFixedPixelRatio('ultra', 2560, 1440, 1.5)).toBe(1.5);
    for (const dpr of [0, -1, Number.NaN])
      expect(() => earthFixedPixelRatio('ultra', 1280, 720, dpr)).toThrow();
  });

  it('draws high at a 1440p screen’s own pixels and no more of a 4K one’s', () => {
    expect(earthFixedPixelRatio('high', 2560, 1440, 1)).toBe(1);
    const uhd = earthFixedPixelRatio('high', 2560, 1440, 1.5);
    expect(uhd).toBeCloseTo(1, 2);
    expect(earthFixedPixelRatio('ultra', 2560, 1440, 1.5)).toBe(1.5);
  });
});

describe('earth terrain cache budget', () => {
  const MIB = 1024 * 1024;

  it('keeps ground just left warm within the device budget at every level', () => {
    for (let level = 0; level <= 5; level++) {
      const budget = earthTerrainBudget(earthPerformanceTier(level).terrain, 768 * MIB);
      expect(budget.maxResidentBytes).toBe(768 * MIB);
      expect(budget.maxResidentTiles).toBe(768);
      // Half for ground left behind, so a larger budget shows more rather than hides more.
      expect(budget.maxHiddenBytes).toBe(384 * MIB);
    }
  });

  it('sizes the hidden cache by the tier where the device budget is large', () => {
    const hidden = [0, 1, 2, 3, 4, 5].map((level) => {
      const budget = earthTerrainBudget(
        earthTerrainCacheBudget(earthPerformanceTier(level).terrain, 2048 * MIB),
        2048 * MIB,
      );
      // The total is the device's: a dense view may still show far more than its tier's cap.
      expect(budget.maxResidentBytes).toBe(2048 * MIB);
      // Half of it for ground the camera is coming to, half for ground it has left.
      expect(budget.maxAheadBytes).toBe((budget.maxHiddenBytes ?? 0) / 2);
      return (budget.maxHiddenBytes ?? 0) / MIB;
    });
    expect(hidden).toEqual([384, 384, 384, 504, 700, 952]);
  });

  it('leaves the low-memory profile its count of forecast tiles', () => {
    const budget = earthTerrainBudget(earthPerformanceTier(0).terrain, 128 * MIB, true);
    expect(budget.maxAheadBytes).toBeUndefined();
    expect(budget.maxSpeculativeTiles).toBe(16);
  });

  it('fits a five-tile replacement alongside two finishing tiles with the low-memory cap', () => {
    expect(earthTerrainFades(true)).toEqual({
      maxFadingLayers: 18,
      maxFadingTiles: 7,
      fadeMilliseconds: 180,
    });
    expect(earthTerrainFades()).toEqual({ maxFadingLayers: 48, fadeMilliseconds: 340 });
    expect(earthTerrainFades(true, true).fadeMilliseconds).toBe(0);
  });

  it('reserves room for incoming layers only on the low-memory profile', () => {
    const base = earthPerformanceTier(0).terrain;
    const constrained = earthTerrainBudget(base, 128 * MIB, true);
    expect(constrained.reserveForLoads).toBe(true);
    expect(constrained.maxHiddenBytes).toBe(32 * MIB);
    expect(constrained.maxSelectedTiles).toBe(base.maxSelectedTiles);
    expect(earthTerrainBudget(base, 128 * MIB).reserveForLoads).toBeUndefined();
  });

  it('never lowers a preset below its own limits', () => {
    const tier = earthPerformanceTier(5).terrain;
    const small = earthTerrainBudget(tier, 192 * MIB);
    expect(small.maxResidentBytes).toBe(tier.maxResidentBytes);
    expect(small.maxResidentTiles).toBe(tier.maxResidentTiles);
  });

  it('stops counting tiles past what memory would hold', () => {
    const budget = earthTerrainBudget(earthPerformanceTier(3).terrain, 8_000 * MIB);
    expect(budget.maxResidentBytes).toBe(8_000 * MIB);
    expect(budget.maxResidentTiles).toBe(1024);
  });

  it('keeps ground a little past the view loaded, for a turn', () => {
    const budget = earthTerrainBudget(earthPerformanceTier(3).terrain, 512 * MIB);
    expect(budget.peripheralDegrees).toBeGreaterThan(0);
    expect(budget.peripheralDetail).toBeGreaterThan(0);
  });

  it('holds ground at the level it is drawn while the tile budget is short, at every level', () => {
    for (let level = 0; level <= 5; level++) {
      const budget = earthTerrainBudget(earthPerformanceTier(level).terrain, 512 * MIB);
      // Past the stream's own 15%, and with tiles kept back from the least needed refinements.
      expect(budget.hysteresis).toBeGreaterThan(0.15);
      expect(budget.hysteresis).toBeLessThan(0.5);
      expect(budget.refinementReserve).toBeGreaterThan(0);
      expect(budget.refinementReserve).toBeLessThanOrEqual(0.2);
    }
  });

  it('keeps a quarter of the device budget of generated buildings, or the tier amount', () => {
    expect(earthWorldgenCacheBytes(48 * MIB, 768 * MIB)).toBe(192 * MIB);
    expect(earthWorldgenCacheBytes(128 * MIB, 192 * MIB)).toBe(128 * MIB);
    // A workstation's budget does not buy an ever larger one, but a host's own amount stands.
    expect(earthWorldgenCacheBytes(64 * MIB, 2048 * MIB)).toBe(320 * MIB);
    expect(earthWorldgenCacheBytes(400 * MIB, 2048 * MIB)).toBe(400 * MIB);
    // Nothing to keep where a tile's arrays go once they are on the GPU.
    expect(earthWorldgenCacheBytes(400 * MIB, 2048 * MIB, false, true)).toBe(0);
  });
});

describe('earth memory guard', () => {
  /** Frames at 60 a second for `ms`, each at `pressure`: how many times the guard asked for a step. */
  const run = (
    guard: ReturnType<typeof createEarthMemoryGuard>,
    ms: number,
    pressure: number,
    frameMs = 1000 / 60,
  ): number => {
    let steps = 0;
    for (let elapsed = 0; elapsed < ms; elapsed += frameMs)
      if (guard.sample(frameMs, pressure)) steps++;
    return steps;
  };

  it('asks for a level only after ten seconds over the budget without a break', () => {
    const guard = createEarthMemoryGuard();
    // At the budget is not over it: a dense city at the level a host sized its budget for.
    expect(run(guard, 300_000, 1)).toBe(0);
    // A handover has a tile and what replaces it on show together, for a few seconds.
    for (let i = 0; i < 20; i++) {
      expect(run(guard, 6000, 1.15)).toBe(0);
      expect(run(guard, 1000, 0.9)).toBe(0);
    }
    expect(run(guard, 9500, 1.15)).toBe(0);
    expect(run(guard, 1000, 1.15)).toBe(1);
  });

  it('asks after two seconds a quarter past the budget', () => {
    const guard = createEarthMemoryGuard();
    expect(run(guard, 1500, 1.3)).toBe(0);
    expect(run(guard, 1000, 1.3)).toBe(1);
  });

  it('lets a step take effect before judging the budget again, one level at a time', () => {
    const guard = createEarthMemoryGuard();
    expect(run(guard, 3000, 2)).toBe(1);
    // What the lower level replaces stays on show until its tiles arrive.
    expect(run(guard, 29_000, 2)).toBe(0);
    expect(run(guard, 4000, 2)).toBe(1);
    guard.reset();
    expect(run(guard, 1500, 2)).toBe(0);
    expect(run(guard, 1000, 2)).toBe(1);
  });

  it('takes a pause for a frame, and ignores what is not a measurement', () => {
    const guard = createEarthMemoryGuard();
    // A tab hidden for a minute comes back with one long frame.
    expect(guard.sample(60_000, 1.5)).toBe(false);
    expect(run(guard, 20_000, 1.5, 5000)).toBe(0);
    expect(guard.sample(0, 9)).toBe(false);
    expect(guard.sample(Number.NaN, 9)).toBe(false);
    expect(guard.sample(16, Number.NaN)).toBe(false);
  });
});

describe('earth automatic quality ceiling', () => {
  const view = { width: 1707, height: 1067, deviceRatio: 1.5, maxPixelRatio: 2 };

  it('lets a desktop earn High, and neither a touch device nor the low-memory profile', () => {
    const real = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
    const touch = (matches: boolean) =>
      Object.defineProperty(globalThis, 'matchMedia', {
        configurable: true,
        value: () => ({ matches }),
      });
    try {
      touch(false);
      expect(earthRenderProfile({ lowMemory: false }).qualityCeiling).toBe(4);
      // It starts at Balanced all the same, and a host's own ceiling wins.
      expect(earthRenderProfile({ lowMemory: false }).initialLevel).toBeLessThanOrEqual(3);
      expect(earthRenderProfile({ lowMemory: false, maxQualityLevel: 3 }).qualityCeiling).toBe(3);
      touch(true);
      expect(earthRenderProfile({ lowMemory: false }).qualityCeiling).toBe(3);
      expect(earthRenderProfile({ lowMemory: true }).qualityCeiling).toBe(2);
    } finally {
      if (real) Object.defineProperty(globalThis, 'matchMedia', real);
      else Reflect.deleteProperty(globalThis, 'matchMedia');
    }
  });

  it('predicts the step to High from the pixels it would add, where it costs more', () => {
    // Below Balanced a step is small enough to probe.
    for (const level of [0, 1, 2]) expect(earthUpgradeCost(level, view, 0)).toBeUndefined();
    const laptop = earthUpgradeCost(3, view, 0.3);
    const small = earthUpgradeCost(3, { ...view, width: 1280, height: 720, deviceRatio: 1 }, 0.3);
    expect(laptop?.gpu).toBeGreaterThan(small?.gpu as number);
    expect(small?.gpu).toBeGreaterThan(1);
    expect(laptop?.cpu).toBeGreaterThan(1);
    // A host that caps the ratio below both levels' adds no pixels.
    expect(earthUpgradeCost(3, { ...view, maxPixelRatio: 0.5 }, 0.3)?.gpu).toBeCloseTo(
      small?.gpu as number,
    );
  });

  it('does not step up where the ground would outgrow the memory budget', () => {
    expect(earthUpgradeCost(3, view, 0.9)?.gpu).toBe(Number.POSITIVE_INFINITY);
    expect(earthUpgradeCost(2, view, 0.9)).toBeUndefined();
  });
});

describe('earth low-memory admission', () => {
  it.each([
    'webgl',
    'webgpu',
  ] as const)('resolves one constrained profile on %s before allocating any tiles', (backend) => {
    const profile = earthRenderProfile({ backend, lowMemory: true });
    expect(profile).toMatchObject({
      initialLevel: 1,
      qualityCeiling: 2,
      memoryBudget: 128 * MIB,
      releaseUploads: true,
      admission: { maxMilliseconds: 2 },
      semanticCache: { decodedTileCache: 0.25 },
      heightCache: { maxDecodedArchiveTiles: 12 },
    });
    const custom = earthRenderProfile({
      backend,
      lowMemory: true,
      maxQualityLevel: 0,
      memoryBudget: 64 * MIB,
      releaseUploadedGeometry: false,
    });
    expect(custom).toMatchObject({
      initialLevel: 0,
      qualityCeiling: 0,
      memoryBudget: 64 * MIB,
      releaseUploads: false,
    });
    for (const level of [0, 1, 2, 3, 4, 5]) {
      const tier = earthPerformanceTier(level).terrain;
      const base = earthTerrainCacheBudget(tier, profile.memoryBudget, true);
      expect(earthTerrainBudget(base, profile.memoryBudget, true)).toMatchObject({
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 6,
        maxPendingBytes: 4 * MIB,
        maxSpeculativeTiles: 16,
        maxSelectedTiles: tier.maxSelectedTiles,
      });
    }
  });
  it('keeps the page copy of geometry only near the camera, but for phones and by request', () => {
    const desktop = earthRenderProfile({ lowMemory: false });
    expect(desktop.releaseUploads).toBe(true);
    const { near, far } = desktop.pageCopies ?? { near: 0, far: 0 };
    // Past what collision reads around a fast aircraft, with room between so tiles do not flicker.
    expect(near).toBeGreaterThanOrEqual(200);
    expect(far).toBeGreaterThan(near);
    expect(earthRenderProfile({ lowMemory: true }).pageCopies).toBeUndefined();
    const kept = earthRenderProfile({ lowMemory: false, releaseUploadedGeometry: false });
    expect(kept.releaseUploads).toBe(false);
    expect(kept.pageCopies).toBeUndefined();
  });
  it('admits a share of the frame, between 2 and 6 ms, and never an arrival budget', () => {
    expect(earthLowMemoryAdmission('webgl', 1000 / 60).maxMilliseconds).toBe(2);
    expect(earthLowMemoryAdmission('webgl', 1000 / 30).maxMilliseconds).toBe(4);
    expect(earthLowMemoryAdmission('webgl', 1000 / 20).maxMilliseconds).toBe(6);
    expect(earthLowMemoryAdmission('webgl', 250).maxMilliseconds).toBe(6);
    expect(earthLowMemoryAdmission('webgl', Number.NaN).maxMilliseconds).toBe(2);
    expect(earthLowMemoryAdmission('webgl', 16).backlog).toBeUndefined();
    expect(earthLowMemoryAdmission('webgpu', 16).maxMilliseconds).toBe(2);
  });
});
