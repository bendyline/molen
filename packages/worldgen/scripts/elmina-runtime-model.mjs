/** Elmina Castle on its mapped plan, with heights from laser points and open photographs. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from './authored-structure-mesh.mjs';
import { buildElminaRuntime } from './elmina-castle-model.mjs';
import { outward } from './outward-faces.mjs';

const frame = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/eb/ebz/elmina_castle/map-frame.json',
        import.meta.url,
      ),
    ),
  ),
  // The court lies 0.8 m above the first controls; walls and piers end 1.2 m below zero, in the ground.
  RISE = 0.8,
  FOOT = -1.2,
  MEANS = {
    plaster: [0.8560149893924018, 0.8277277519506693, 0.7276425175607023],
    limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
    tile: [0.5592671977481501, 0.5524651935698748, 0.5295030481008905],
    brick: [0.6203447773399442, 0.5498229265059562, 0.5049628982589958],
    wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
    foliage: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
  };
function reviewed(o, level) {
  const far = level === 'skyline';
  function emit(s, r, p, n, _uv, c) {
    if (far && n[1] < -0.98) return;
    const ps = p.map(([x, y, z]) => [x, y === 0 && n[1] < 0.98 ? FOOT : y + RISE, z]),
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
  buildElminaRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
    frame.mappedPlan,
  );
}
export const buildElminaReviewedMaster = outward((o) => reviewed(o, 'closeup'), { grade: -6 });
export const buildElminaReviewedSkyline = outward((o) => reviewed(o, 'skyline'), {
  grade: -6,
  maxTriangles: 1000,
});
export const buildElminaReviewedDistrict = outward((o) => reviewed(o, 'district'), { grade: -6 });
export const buildElminaReviewedStreet = outward((o) => reviewed(o, 'street'), { grade: -6 });
export const buildElminaReviewedCloseup = outward((o) => reviewed(o, 'closeup'), { grade: -6 });
