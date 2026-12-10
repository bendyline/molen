import { describe, expect, it } from 'vitest';
import { hostLandcoverColors, regionalLandColors } from '../src/client/renderers';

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

describe('regional land colors under a host palette', () => {
  // A Japanese town: unmapped ground is paving, school grounds bare earth, cemeteries stone.
  const surface = {
    default: '#7e807f',
    colors: { grass: '#7b8b63', cemetery: '#878884', sports_turf: '#a2a29e', forest: '#406047' },
    fixed: ['open_ground', 'cemetery', 'sports_turf'],
  };
  const host = { grass: '#647e5a', cemetery: '#647e5a', open_ground: '#00ff00', park: '#647e5a' };

  it('lets the host repaint every label but the ones the region fixes', () => {
    expect(regionalLandColors(surface, host)).toEqual({
      open_ground: '#7e807f',
      grass: '#647e5a',
      cemetery: '#878884',
      sports_turf: '#a2a29e',
      forest: '#406047',
      park: '#647e5a',
    });
  });

  it("is the region's own palette, unmapped ground its default, without a host", () => {
    expect(regionalLandColors(surface, undefined)).toEqual({
      open_ground: '#7e807f',
      ...surface.colors,
    });
  });

  it('leaves a region without fixed labels to the host, as before', () => {
    const { fixed: _, ...plain } = surface;
    expect(regionalLandColors(plain, host)).toEqual({
      ...plain.colors,
      ...host,
    });
  });

  it('ignores a fixed label the region gives no color', () => {
    const colors = regionalLandColors({ ...surface, fixed: ['pitch'] }, host);
    expect(colors.pitch).toBeUndefined();
    expect(colors.cemetery).toBe('#647e5a');
  });
});
