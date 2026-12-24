import { readFile } from 'node:fs/promises';
import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import {
  createRegionalEnvironment,
  type EcologyAtlasDoc,
  type RegionalCatalogDoc,
} from '@bendyline/molen-worldgen-earth/kernel';
import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { EARTH_WATER_COLOR } from '../src/client/look';
import { createRegionalWaterTint } from '../src/client/regional-water';

const atlas = JSON.parse(
  await readFile(new URL('../../../content/ecology/ecoregions.json', import.meta.url), 'utf8'),
) as EcologyAtlasDoc;
const catalog = JSON.parse(
  await readFile(
    new URL('../../../content/ecology/regional.catalog.json', import.meta.url),
    'utf8',
  ),
) as RegionalCatalogDoc;
const environment = createRegionalEnvironment({ atlas, catalogs: [catalog] }, 1);
// Elliott Bay off downtown Seattle (Pacific coastal), and ground whose region names no water.
const seattle = wgs84ToWorld(1, -122.352, 47.604);
const unnamed = wgs84ToWorld(1, -114.628, 32.73);

describe('regional water tint', () => {
  it('names the Pacific coastal water color in the catalog', () => {
    expect(environment.scatterAt(seattle[0], seattle[1])?.surface.water).toBe('#071f2b');
  });

  it("takes the camera's region at once, and the base color where none is named", () => {
    const color = new Color();
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR);
    // Before the environment has loaded: the base.
    expect(tint.update(undefined, seattle[0], seattle[1], 0)).toBe(true);
    expect(color.equals(new Color(EARTH_WATER_COLOR))).toBe(true);
    // The first update with an environment is the region's color, not a fade toward it.
    expect(tint.update(environment, seattle[0], seattle[1], 0.016)).toBe(true);
    expect(tint.target).toBe('#071f2b');
    expect(color.equals(new Color('#071f2b'))).toBe(true);
    expect(tint.update(environment, seattle[0], seattle[1], 0.016)).toBe(false);
  });

  it('eases across a region boundary, looking the region up at most every interval', () => {
    const color = new Color();
    const counting = Object.create(environment) as typeof environment;
    let lookups = 0;
    counting.waterAt = (x, z) => {
      lookups++;
      return x === unnamed[0] ? {} : environment.waterAt(x, z);
    };
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR, {
      lookupInterval: 0.5,
      easing: 0.8,
    });
    tint.update(counting, seattle[0], seattle[1], 0);
    expect(lookups).toBe(1);
    // Thirty frames within the interval: one lookup, and nothing changes.
    for (let frame = 0; frame < 30; frame++) tint.update(counting, unnamed[0], unnamed[1], 0.016);
    expect(lookups).toBe(1);
    expect(tint.target).toBe('#071f2b');
    // The next lookup finds the base color; the water moves toward it, not onto it.
    expect(tint.update(counting, unnamed[0], unnamed[1], 0.1)).toBe(true);
    expect(lookups).toBe(2);
    expect(tint.target).toBe(`#${new Color(EARTH_WATER_COLOR).getHexString()}`);
    const base = new Color(EARTH_WATER_COLOR);
    const navy = new Color('#071f2b');
    expect(color.b).toBeGreaterThan(navy.b);
    expect(color.b).toBeLessThan(base.b);
    // A few seconds later it has arrived exactly, and stops reporting changes.
    for (let frame = 0; frame < 400; frame++) tint.update(counting, unnamed[0], unnamed[1], 0.016);
    expect(color.equals(base)).toBe(true);
    expect(tint.update(counting, unnamed[0], unnamed[1], 0.016)).toBe(false);
  });

  it("drives a pond's color beside them, the open water's where the region names none", () => {
    const color = new Color();
    const pond = new Color();
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR, { pond, lookupInterval: 0 });
    const named = Object.create(environment) as typeof environment;
    let colors: ReturnType<typeof environment.waterAt> = { water: '#223344', pond: '#354732' };
    named.waterAt = () => colors;
    tint.update(named, 0, 0, 0);
    expect(pond.equals(new Color('#354732'))).toBe(true);
    colors = { water: '#223344', river: '#5a4e3a' };
    expect(tint.update(named, 0, 0, 60)).toBe(true);
    expect(tint.pondTarget).toBe('#223344');
    expect(pond.equals(new Color('#223344'))).toBe(true);
  });

  it("drives still water's color beside it, the open water's where the region names no river", () => {
    const color = new Color();
    const still = new Color();
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR, { still, lookupInterval: 0 });
    const named = Object.create(environment) as typeof environment;
    let colors: ReturnType<typeof environment.waterAt> = { water: '#223344', river: '#5a4e3a' };
    named.waterAt = () => colors;
    tint.update(named, 0, 0, 0);
    expect(color.equals(new Color('#223344'))).toBe(true);
    expect(still.equals(new Color('#5a4e3a'))).toBe(true);
    expect(tint.stillTarget).toBe('#5a4e3a');
    colors = { water: '#223344' };
    expect(tint.update(named, 0, 0, 60)).toBe(true);
    expect(tint.stillTarget).toBe('#223344');
    expect(still.equals(new Color('#223344'))).toBe(true);
    // Neither named: both the view's own.
    colors = {};
    tint.update(named, 0, 0, 60);
    expect(color.equals(new Color(EARTH_WATER_COLOR))).toBe(true);
    expect(still.equals(new Color(EARTH_WATER_COLOR))).toBe(true);
  });

  it('takes a new environment (a new terrain source) at once', () => {
    const color = new Color();
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR);
    tint.update(environment, unnamed[0], unnamed[1], 0);
    const other = createRegionalEnvironment({ atlas, catalogs: [catalog] }, 1);
    expect(tint.update(other, seattle[0], seattle[1], 0.016)).toBe(true);
    expect(color.equals(new Color('#071f2b'))).toBe(true);
  });

  it('takes the color water was seen to have there before the region, but for ponds', () => {
    const [color, still, pond] = [new Color(), new Color(), new Color()];
    const tint = createRegionalWaterTint(color, EARTH_WATER_COLOR, {
      still,
      pond,
      lookupInterval: 0,
    });
    const named = Object.create(environment) as typeof environment;
    named.waterAt = () => ({ water: '#223344', river: '#5a4e3a', pond: '#354732' });
    let seen: string | undefined = '#1f4a38';
    tint.update(named, 0, 0, 0, () => seen);
    expect([tint.target, tint.stillTarget, tint.pondTarget]).toEqual([
      '#1f4a38',
      '#1f4a38',
      '#354732',
    ]);
    seen = undefined;
    tint.update(named, 0, 0, 60, () => seen);
    expect([tint.target, tint.stillTarget]).toEqual(['#223344', '#5a4e3a']);
    // A river measured by name keeps its own color, and the lakes beside it take what was seen.
    named.waterAt = () => ({ water: '#223344', river: '#5a4e3a', named: ['river'] });
    seen = '#1f4a38';
    tint.update(named, 0, 0, 60, () => seen);
    expect([tint.target, tint.stillTarget]).toEqual(['#1f4a38', '#5a4e3a']);
  });
});
