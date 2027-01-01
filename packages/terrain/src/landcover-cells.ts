/**
 * A tile's land cover as a grid of cells, each holding which feature is drawn there.
 *
 * The blend at a class boundary (landcover-blend.ts), the painted ground texture
 * (landcover-raster.ts) and the strips beside roads and water (side-strips.ts) all read one. Pure
 * (no three.js), since the last is part of the package's kernel half.
 */
import type { TerrainLandcoverFeature } from './semantic-types';

/**
 * The feature drawn at each cell center of a `size` by `size` grid over the tile and `margin`
 * (a share of the tile) round it; -1 where none. Later features cover earlier ones.
 */
export function rasterizeLandcoverFeatures(
  features: readonly Pick<TerrainLandcoverFeature, 'polygons'>[],
  size: number,
  margin: number,
): Int16Array {
  const cells = new Int16Array(size * size).fill(-1);
  // Raster cell (i, j) covers normalized tile coordinates starting at -margin.
  const scale = size / (1 + margin * 2);
  for (let index = 0; index < features.length; index++) {
    const feature = features[index];
    if (feature === undefined) continue;
    for (const polygon of feature.polygons) {
      const rings = [polygon.outer, ...(polygon.holes ?? [])].filter((ring) => ring.length >= 3);
      if (rings.length === 0) continue;
      let minY = Number.POSITIVE_INFINITY,
        maxY = Number.NEGATIVE_INFINITY;
      for (const point of polygon.outer) {
        minY = Math.min(minY, point[1]);
        maxY = Math.max(maxY, point[1]);
      }
      const rowStart = Math.max(0, Math.ceil((minY + margin) * scale - 0.5));
      const rowEnd = Math.min(size - 1, Math.floor((maxY + margin) * scale - 0.5));
      const crossings: number[] = [];
      for (let row = rowStart; row <= rowEnd; row++) {
        const y = (row + 0.5) / scale - margin;
        crossings.length = 0;
        for (const ring of rings) {
          for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const a = ring[i] as readonly [number, number];
            const b = ring[j] as readonly [number, number];
            if (a[1] > y !== b[1] > y)
              crossings.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
          }
        }
        crossings.sort((p, q) => p - q);
        for (let k = 0; k + 1 < crossings.length; k += 2) {
          const from = Math.max(0, Math.ceil(((crossings[k] as number) + margin) * scale - 0.5));
          const to = Math.min(
            size - 1,
            Math.floor(((crossings[k + 1] as number) + margin) * scale - 0.5),
          );
          // Later features cover earlier ones, as in the draped mesh.
          for (let col = from; col <= to; col++) cells[row * size + col] = index;
        }
      }
    }
  }
  return cells;
}
