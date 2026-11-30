import { describe, expect, it } from 'vitest';
import { hostLandcoverColors } from '../src/client/renderers';

describe('host land colors by biome', () => {
  const landcover = { landcoverColors: { scrub: '#7c9161', park: '#6f9b58' } };
  const desert = { park: '#6f9b58' };
  const options = {
    landcover,
    landcoverColorsByBiome: [
      { biomes: [13], colors: desert },
      { biomes: [13, 7], colors: { park: '#000000' } },
    ],
  };

  it("uses a biome's own palette there and the general one elsewhere", () => {
    expect(hostLandcoverColors(options, 13)).toBe(desert);
    expect(hostLandcoverColors(options, 7)).toEqual({ park: '#000000' });
    expect(hostLandcoverColors(options, 4)).toBe(landcover.landcoverColors);
    // Ground the atlas does not cover keeps the general palette.
    expect(hostLandcoverColors(options, undefined)).toBe(landcover.landcoverColors);
  });

  it('is the general palette, or none, without biome entries', () => {
    expect(hostLandcoverColors({ landcover }, 13)).toBe(landcover.landcoverColors);
    expect(hostLandcoverColors({}, 13)).toBeUndefined();
  });
});
