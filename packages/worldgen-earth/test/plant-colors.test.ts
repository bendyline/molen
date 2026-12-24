/**
 * The greens a plant or a lawn is painted with are the leaf's own, not an aerial photograph's: that
 * also holds shade and the blue of the air, which the renderer adds itself. Colors copied from
 * photographs once drew teal lawns and conifers that were nearly black from the street.
 */
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';

const catalog = regionalCatalogSchema.parse(
  JSON.parse(
    await readFile(
      new URL('../../../content/ecology/regional.catalog.json', import.meta.url),
      'utf8',
    ),
  ),
);

const hsl = (color: string): { hue: number; lightness: number; saturation: number } => {
  const { h, s, l } = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  return { hue: h * 360, saturation: s, lightness: l };
};

describe('regional plant colors', () => {
  it('keeps conifers green, and light enough to read from below', () => {
    const conifers = catalog.plants.filter(({ family }) => family === 'conifer');
    expect(conifers.length).toBeGreaterThan(5);
    for (const { id, foliage } of conifers) {
      const { hue, lightness } = hsl(foliage);
      expect(hue, id).toBeLessThanOrEqual(152);
      expect(lightness, id).toBeGreaterThanOrEqual(0.22);
    }
  });

  it('keeps grass from turning blue', () => {
    for (const { id, surface } of [...catalog.profiles, ...catalog.scatters]) {
      const grass = surface?.colors?.grass;
      if (grass === undefined) continue;
      const { hue, saturation } = hsl(grass);
      if (saturation > 0.08) expect(hue, id).toBeLessThanOrEqual(125);
    }
  });
});
