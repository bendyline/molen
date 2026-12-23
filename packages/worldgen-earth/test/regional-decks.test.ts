import type { BuildingRequest, ResolvedStylePack } from '@bendyline/molen-worldgen/kernel';
import { distantBuildingLook } from '@bendyline/molen-worldgen/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { applyRegionalDeck } from '../src/kernel/regional-decks';
import { loadDefaultPack } from './helpers/pack';

const HOTEL = 'molen.worldgen.use.hotel';
const own = (family: string) => `molen.worldgen.regional.${family}.commercial`;

describe('the flat roofs a region lays', () => {
  let pack: ResolvedStylePack;
  beforeAll(async () => {
    pack = await loadDefaultPack();
  }, 60_000);

  const building = (i: number, style = HOTEL): BuildingRequest => ({
    identity: `f:${i}`,
    labels: ['hotel'],
    style,
    height: 40,
    outline: [
      [0, 0],
      [40, 0],
      [40, 40],
      [0, 40],
    ],
  });
  /** The share of `count` hotels under the region's decks that show a white one from the air. */
  const white = (family: string, count = 300): number => {
    let bright = 0;
    for (let i = 0; i < count; i++) {
      const request = building(i);
      applyRegionalDeck(request, own(family), pack.archstyles);
      const style = pack.archstyles[HOTEL];
      if (!style) throw new Error('no hotel');
      const { roof } = distantBuildingLook(style, { name: 'test', version: '1' }, request);
      // #c8c8c8 and up: a coated deck, which nothing else on a roof is as light as.
      if (Math.min(...roof) > 0.78) bright++;
    }
    return bright / count;
  };

  it('coats them white under a hot sun and leaves them grey in the north', () => {
    expect(white('sunbelt')).toBeGreaterThan(0.6);
    for (const family of ['scottish', 'lowland', 'german']) {
      expect(white(family)).toBeGreaterThan(0.03);
      expect(white(family)).toBeLessThan(0.2);
    }
  });

  it('keeps one color for one building', () => {
    const [a, b] = [building(7), building(7)];
    applyRegionalDeck(a, own('scottish'), pack.archstyles);
    applyRegionalDeck(b, own('scottish'), pack.archstyles);
    expect(a.appearance?.known?.roof?.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(a.appearance).toEqual(b.appearance);
  });

  it('gives way to the map, to slopes and to a style the region chose', () => {
    const mapped = building(1);
    mapped.appearance = { known: { roof: { color: '#aa3322' } } };
    applyRegionalDeck(mapped, own('scottish'), pack.archstyles);
    expect(mapped.appearance.known?.roof?.color).toBe('#aa3322');
    const tiled = building(1);
    tiled.appearance = { roofType: 'hip' };
    applyRegionalDeck(tiled, own('scottish'), pack.archstyles);
    expect(tiled.appearance.known).toBeUndefined();
    const regional = building(1, own('scottish'));
    applyRegionalDeck(regional, own('scottish'), pack.archstyles);
    expect(regional.appearance).toBeUndefined();
    // A style whose roofs are something else (a station's, a church's) keeps them.
    const worship = building(1, 'molen.worldgen.use.place_of_worship');
    applyRegionalDeck(worship, own('scottish'), pack.archstyles);
    expect(worship.appearance).toBeUndefined();
  });
});
