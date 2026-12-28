/** Picture-based Saint Michael's Castle exterior fit to standard viewer PMTiles. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';
import { outward } from './outward-faces.mjs';
import { buildSaintMichaelRuntime } from './saint-michaels-castle-model.mjs';

const grade = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/ud/udt/saint_michaels_castle/pmtiles-fit.json',
        import.meta.url,
      ),
    ),
  ),
  MEANS = {
    plaster: [0.8560149893924018, 0.8277277519506693, 0.7276425175607023],
    stone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
    granite: [0.7011092892788303, 0.7011092892788303, 0.7011092892788303],
    copper: [0.6357568684279634, 0.680368873795494, 0.6174688939562135],
    painted: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
    paving: [0.6893546167686782, 0.6750929657086415, 0.6305210116163465],
  };
export function saintMichaelGround(x, z) {
  const g = grade.grid,
    u = Math.max(0, Math.min(g.width - 1.000001, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1.000001, (z - g.origin[1]) / g.stepMeters)),
    i = Math.floor(u),
    j = Math.floor(v),
    fx = u - i,
    fz = v - j,
    at = (a, b) => g.heights[(j + b) * g.width + i + a] - grade.datumMeters;
  return (
    (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fz) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fz
  );
}
function reviewed(o, level) {
  const far = level === 'skyline';
  function emit(s, r, p, n, _uv, c) {
    if (far && n[1] < -0.98) return;
    // The south gate's granite threshold already fills the passage.
    if (s === 'stone' && n[1] > 0.98 && p.every((point) => point[1] === 0)) return;
    const ps = p.map(([x, y, z]) =>
        // Extend only the wet face and obelisk plinths below the moat bed.
        [x, y === 0 && n[1] < 0.98 ? (z + 0.34 * x > 53 ? -23.8 : -21.75) : y - 21, z].map(
          Math.fround,
        ),
      ),
      col = far ? c.map((v, i) => v * (MEANS[s]?.[i] ?? 1)) : c;
    for (let i = 1; i < ps.length - 1; i++) {
      const t = [ps[0], ps[i], ps[i + 1]];
      o.addTriangle(
        s,
        r,
        t,
        normalFor(...t),
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        col,
      );
    }
  }
  buildSaintMichaelRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
  );
  // Keep the court opening inside the palace, clear of the canal and south moat.
  const inner = [
      [-52, -29],
      [-49, -32],
      [31, -60],
      [37, -57],
      [66, 24],
      [63, 30],
      [-18, 58],
      [-24, 55],
    ],
    outer = inner.map(([x, z]) => {
      const scale = 2 / Math.hypot(x, z);
      return [x * (1 + scale), z * (1 + scale)];
    }),
    color = [0.485, 0.445, 0.38].map((v, i) => (far ? v * MEANS.paving[i] : v));
  function floor(points) {
    const ps = points.map((p) => p.map(Math.fround));
    for (let i = 1; i < ps.length - 1; i++) {
      const t = [ps[0], ps[i], ps[i + 1]];
      o.addTriangle(
        'paving',
        'palette:#ffffff',
        t,
        normalFor(...t),
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
    }
  }
  // At skyline distance a single slab reaches under the walls.
  floor((far ? outer : inner).map(([x, z]) => [x, -21.15, z]).reverse());
  if (far) return;
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length,
      a = inner[i],
      b = inner[j],
      A = outer[i],
      B = outer[j];
    floor([
      [b[0], -21.15, b[1]],
      [a[0], -21.15, a[1]],
      [A[0], -21.75, A[1]],
      [B[0], -21.75, B[1]],
    ]);
  }
}
function palace(level, maxTriangles) {
  const options = { grade: -24, ground: ['paving'], maxTriangles };
  return layered(
    outward((o) => reviewed(o, level), options),
    { ...options, over: ['granite', 'stone'] },
  );
}
export const buildSaintMichaelReviewedMaster = palace('closeup', 64000);
export const buildSaintMichaelReviewedSkyline = palace('skyline', 1000);
export const buildSaintMichaelReviewedDistrict = palace('district', 4000);
export const buildSaintMichaelReviewedStreet = palace('street', 16000);
export const buildSaintMichaelReviewedCloseup = buildSaintMichaelReviewedMaster;
