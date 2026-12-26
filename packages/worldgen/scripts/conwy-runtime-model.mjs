/** Picture-based Conwy Castle exterior on its rock: wall feet follow the open 1 m lidar ground. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from './authored-structure-mesh.mjs';
import { buildConwyRuntime } from './conwy-castle-model.mjs';
import { layered } from './layered-faces.mjs';

const grade = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/gc/gcm/conwy_castle/lidar-ground.json',
        import.meta.url,
      ),
    ),
  ),
  MEANS = {
    limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
    sandstone: [0.6849383831581978, 0.6023767969729558, 0.46768227309766186],
    slate: [0.5949296246834199, 0.6327938708909794, 0.6537532348745474],
    wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
  };
export function conwyGround(x, z) {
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
function reviewed(o, level) {
  const far = level === 'skyline';
  function emit(s, r, p, n, _uv, c) {
    if (far && n[1] < -0.98) return;
    const ps = p.map(([x, y, z]) => [
        x,
        y === 0 ? Math.min(1.5, conwyGround(x, z) - 1) : y + 1.5,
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
  buildConwyRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
  );
}
// The dressed sandstone jambs lie on the limestone walls.
const LAYERS = { over: ['sandstone'] };
export const buildConwyReviewedMaster = layered((o) => reviewed(o, 'closeup'), LAYERS);
export const buildConwyReviewedSkyline = layered((o) => reviewed(o, 'skyline'), LAYERS);
export const buildConwyReviewedDistrict = layered((o) => reviewed(o, 'district'), LAYERS);
export const buildConwyReviewedStreet = layered((o) => reviewed(o, 'street'), LAYERS);
export const buildConwyReviewedCloseup = layered((o) => reviewed(o, 'closeup'), LAYERS);
