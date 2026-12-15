/** Field parameters preserve world row phase across tile clipping and floating-origin rebases. */
import * as THREE from 'three';
import { hypot2 } from './hypot';
import { landcoverAppearance } from './landcover-appearance';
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

/**
 * At flight height the individual rows have merged. Broad passes along the
 * mapped row direction still catch light differently. The symmetric triangle
 * averages to the existing field color and fades before it aliases. No noise
 * samples or additional raster layers. Phase is continuous across tile edges.
 */
export function agricultureRasterColor(
  field: TerrainCultivation,
  origin: readonly [number, number],
  tileSize: number,
  texel: number,
): THREE.Color | ((u: number, v: number) => THREE.Color) {
  const mean = agricultureFarColor(field, new THREE.Color());
  const period = Math.max(32, 8 * field.spacing);
  if (field.pattern === 'plain' || texel >= period / 4) return mean;
  const angle = (field.rowAngle * Math.PI) / 180;
  const dx = -Math.sin(angle) / period;
  const dz = Math.cos(angle) / period;
  const phase = (origin[0] * dx + origin[1] * dz) % 1;
  const amplitude = 0.085 * Math.min(1, 2 - (8 * texel) / period);
  const scratch = new THREE.Color();
  return (u, v) => {
    const pass = phase + (dx * u + dz * v) * tileSize;
    const wave = 4 * Math.abs(pass - Math.floor(pass) - 0.5) - 1;
    return scratch.copy(mean).multiplyScalar(1 + amplitude * wave);
  };
}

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
    builder.fillAttributeSince('agricultureRows', 4, start, groundStrokes(feature));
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
// When z=0 the crop branch ignores the margin and cover channels. Use
// y for grass gated by the actual palette, w for mapped grass (even straw).
// Keep this in the same four floats on both sides of the worker bridge.
const LAWN = [0, 0, 0, 0.58] as const;
const MEADOW = [0, 0, 0, 1] as const;
const VERGE = [0, 0.78, 0, 0] as const;

export function groundStrokes(feature: TerrainLandcoverFeature): readonly number[] {
  if (feature.cultivation) return NO_ROWS;
  switch (landcoverAppearance(feature)) {
    case 'meadow':
    case 'grassland':
    case 'wetland':
      return MEADOW;
    case 'grass':
    case 'park':
    case 'garden':
    case 'cemetery':
      return LAWN;
    case 'open_ground':
    case 'residential':
    case 'heath':
    case 'scrub':
      return VERGE;
    default:
      return NO_ROWS;
  }
}
