import { describe, expect, it } from 'vitest';
import type { ScatterDoc } from '../../src/kernel/scatter-types';
import { hemisphereMonth, surfaceInMonth, surfaceSeason } from '../../src/kernel/surface-seasons';

const surface: ScatterDoc['surface'] = {
  default: '#344947',
  colors: { open_ground: '#344947', grass: '#2f5440', park: '#2f5440', residential: '#4a6150' },
  fixed: ['cemetery'],
  seasons: [
    {
      title: 'dry summer',
      months: [7, 8, 9],
      colors: { grass: '#9a8a62', meadow: '#9a8a62', park: '#6f7652' },
    },
  ],
};

describe('ground seasons', () => {
  it('keeps the growing-season ground when no month is named, or outside every season', () => {
    expect(surfaceInMonth(surface, undefined, false)).toBe(surface);
    expect(surfaceInMonth(surface, 3, false)).toBe(surface);
    expect(surfaceInMonth(surface, 10, false)).toBe(surface);
    expect(surfaceInMonth({ ...surface, seasons: undefined }, 8, false).colors.grass).toBe(
      '#2f5440',
    );
  });

  it("lays a season's colors over the ground and fixes them against a host palette", () => {
    const august = surfaceInMonth(surface, 8, false);
    expect(august.colors.grass).toBe('#9a8a62');
    expect(august.colors.meadow).toBe('#9a8a62');
    expect(august.colors.park).toBe('#6f7652');
    expect(august.colors.residential).toBe('#4a6150');
    expect(august.default).toBe('#344947');
    expect(august.fixed).toEqual(['cemetery', 'grass', 'meadow', 'park']);
    // The source document is not changed.
    expect(surface.colors.grass).toBe('#2f5440');
  });

  it('moves the season six months south of the equator', () => {
    expect(hemisphereMonth(8, false)).toBe(8);
    expect(hemisphereMonth(2, true)).toBe(8);
    expect(hemisphereMonth(8, true)).toBe(2);
    expect(surfaceSeason(surface, 2, true)?.title).toBe('dry summer');
    expect(surfaceSeason(surface, 8, true)).toBeUndefined();
    expect(surfaceInMonth(surface, 1, true).colors.grass).toBe('#9a8a62');
  });

  it('names the default ground when a season colors open ground', () => {
    const bare = surfaceInMonth(
      { ...surface, seasons: [{ title: 'dry', months: [8], colors: { open_ground: '#8e836a' } }] },
      8,
      false,
    );
    expect(bare.default).toBe('#8e836a');
    expect(bare.colors.open_ground).toBe('#8e836a');
  });
});
