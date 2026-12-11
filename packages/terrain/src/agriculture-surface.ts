/** Field parameters preserve world row phase across tile clipping and floating-origin rebases. */
import * as THREE from 'three';
import { hypot2 } from './hypot';
import type { TerrainSurfaceMeshBuilder } from './linear-features';
import type { TerrainCultivation, TerrainLandcoverFeature } from './semantic-types';

/** The share of a planted field its crop covers, the rest showing soil. */
export function agricultureCropCover(cultivation: TerrainCultivation): number {
  return cultivation.stage === 'sown' || cultivation.stage === 'stubble'
    ? 0.25
    : cultivation.pattern === 'grove'
      ? 0.45
      : 0.85;
}

/**
 * A planted field's color where its rows no longer resolve: what the ground material settles to
 * with distance (rows fade to an even six tenths of the crop's cover).
 */
export function agricultureFarColor(
  cultivation: TerrainCultivation,
  out: THREE.Color,
): THREE.Color {
  out.set(cultivation.color);
  if (cultivation.pattern === 'plain') return out;
  scratchSoil.set(cultivation.soil).lerp(out, 0.6 * agricultureCropCover(cultivation));
  return out.copy(scratchSoil);
}
const scratchSoil = new THREE.Color();

export function appendAgricultureAttributes(
  builder: TerrainSurfaceMeshBuilder,
  start: number,
  feature: TerrainLandcoverFeature,
): void {
  const cultivation = feature.cultivation;
  const soil = new THREE.Color(cultivation?.soil ?? '#ffffff');
  const angle = ((cultivation?.rowAngle ?? 0) * Math.PI) / 180;
  const sin = Math.sin(angle),
    cos = Math.cos(angle),
    spacing = cultivation?.spacing ?? 1;
  const phase =
    ((-sin * builder.context.origin[0] + cos * builder.context.origin[1]) / spacing) % 8;
  const size = builder.context.tileSize;
  // Field edges as (ax, az, bx, bz) runs of one array, measured from every vertex of the field:
  // as arrays of their own, read with destructuring, each vertex made an iterator per edge.
  const edges: number[] = [];
  if (cultivation && cultivation.pattern !== 'plain')
    for (const polygon of feature.polygons)
      for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length];
          if (!b) return;
          if (
            (Math.abs(a[0] - b[0]) < 1e-6 &&
              (Math.abs(a[0]) < 1e-6 || Math.abs(a[0] - 1) < 1e-6)) ||
            (Math.abs(a[1] - b[1]) < 1e-6 && (Math.abs(a[1]) < 1e-6 || Math.abs(a[1] - 1) < 1e-6))
          )
            return;
          edges.push(a[0] * size, a[1] * size, b[0] * size, b[1] * size);
        });
  // Rows, then soil, as before: the builder keeps its attributes in the order they first came.
  const soilValues = [soil.r, soil.g, soil.b];
  if (!cultivation || cultivation.pattern === 'plain') {
    builder.fillAttributeSince('agricultureRows', 4, start, NO_ROWS);
    builder.fillAttributeSince('agricultureSoil', 3, start, soilValues);
    return;
  }
  // One result for every vertex: attributeSince reads it at once.
  const rows = [0, 0, 0, 0];
  const cover = agricultureCropCover(cultivation);
  builder.attributeSince('agricultureRows', 4, start, (x, z) => {
    let margin = Number.POSITIVE_INFINITY;
    for (let e = 0; e + 3 < edges.length; e += 4) {
      const ax = edges[e] as number,
        az = edges[e + 1] as number,
        bx = edges[e + 2] as number,
        bz = edges[e + 3] as number;
      const dx = bx - ax,
        dz = bz - az,
        length = dx * dx + dz * dz;
      const t = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
      margin = Math.min(margin, hypot2(x - ax - t * dx, z - az - t * dz));
    }
    rows[0] = phase + (-sin * x + cos * z) / spacing;
    rows[1] = Number.isFinite(margin) ? margin : 3;
    rows[2] = 1;
    rows[3] = cover;
    return rows;
  });
  builder.fillAttributeSince('agricultureSoil', 3, start, soilValues);
}

/** Crop rows where there are none: plain ground or no crop. */
const NO_ROWS: readonly number[] = [0, 0, 0, 0];
