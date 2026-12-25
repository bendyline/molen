/** Picture-based Beaumaris Castle exterior: wall feet follow the open 1 m lidar ground and the moat bed. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from './authored-structure-mesh.mjs';
import { buildBeaumarisRuntime } from './beaumaris-castle-model.mjs';
import { layered } from './layered-faces.mjs';

const grade = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/gc/gcm/beaumaris_castle/lidar-ground.json',
        import.meta.url,
      ),
    ),
  ),
  MEANS = {
    limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
    weathered: [0.44849861649919487, 0.44906994842942866, 0.37575318374011624],
    wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
  };
export function beaumarisGround(x, z) {
  const g = grade.grid,
    u = Math.max(0, Math.min(g.width - 1.000001, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1.000001, (z - g.origin[1]) / g.stepMeters)),
    i = Math.floor(u),
    j = Math.floor(v),
    fx = u - i,
    fz = v - j,
    at = (a, b) => g.heights[(j + b) * g.width + i + a] - grade.baseElevationMeters;
  return (
    (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fz) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fz
  );
}
const WARD = 0.6, // lawn of both wards above the model zero
  SHEET = 0.04, // the drawn moat pieces in the architectural master
  WATER = -0.95;
function reviewed(o, level) {
  const far = level === 'skyline';
  function emit(s, r, p, n, _uv, c) {
    if (far && n[1] < -0.98) return;
    // Walls and towers stand in the moat or on the lawn: what starts at the ward floor goes on
    // down below the ground outside, except the timber crossing. The water sheet of the model
    // lies under the water that the viewer draws from the map.
    const foot = Math.abs(n[1]) < 0.02 && s !== 'wood' && p.every((v) => v[1] !== 0),
      sheet = p.every((v) => v[1] === SHEET),
      ps = p.map(([x, y, z]) => [
        x,
        sheet
          ? WATER
          : (y === 0 && n[1] < 0.98) || (foot && y === WARD)
            ? Math.min(-0.3, beaumarisGround(x, z) - 1)
            : y,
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
  buildBeaumarisRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
  );
}
export const buildBeaumarisReviewedMaster = layered((o) => reviewed(o, 'closeup'));
export const buildBeaumarisReviewedSkyline = layered((o) => reviewed(o, 'skyline'));
export const buildBeaumarisReviewedDistrict = layered((o) => reviewed(o, 'district'));
export const buildBeaumarisReviewedStreet = layered((o) => reviewed(o, 'street'));
export const buildBeaumarisReviewedCloseup = layered((o) => reviewed(o, 'closeup'));
