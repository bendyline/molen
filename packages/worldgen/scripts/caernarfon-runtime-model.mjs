/** Picture-based Caernarfon Castle exterior fit to standard viewer PMTiles. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from './authored-structure-mesh.mjs';
import { buildCaernarfonRuntime } from './caernarfon-castle-model.mjs';
import { outward } from './outward-faces.mjs';

const grade = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/gc/gck/caernarfon_castle/pmtiles-fit.json',
        import.meta.url,
      ),
    ),
  ),
  MEANS = {
    limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
    wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
    metal: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
  };
export function caernarfonGround(x, z) {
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
    const ps = p.map(([x, y, z]) => [
        x,
        y === 0 ? Math.min(0.8, caernarfonGround(x, z) - 1.5) : y + 0.8,
        z,
      ]),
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
  buildCaernarfonRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
  );
}
export const buildCaernarfonReviewedMaster = outward((o) => reviewed(o, 'closeup'), { grade: -8 });
export const buildCaernarfonReviewedSkyline = outward((o) => reviewed(o, 'skyline'), {
  grade: -8,
  maxTriangles: 1000,
});
export const buildCaernarfonReviewedDistrict = outward((o) => reviewed(o, 'district'), {
  grade: -8,
  maxTriangles: 4000,
});
export const buildCaernarfonReviewedStreet = outward((o) => reviewed(o, 'street'), {
  grade: -8,
  maxTriangles: 16000,
});
export const buildCaernarfonReviewedCloseup = outward((o) => reviewed(o, 'closeup'), { grade: -8 });
