import { buildLeptis, surfaces } from '../../../../../structure-catalog/leptis-magna-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { surfaces };

const LIMESTONE = rgb('b4a589');
const WORN = rgb('a99d88');
/** The innermost seat's share of the bowl, how far the stairways are sunk, and how the rows are cut. */
const ORCHESTRA = 0.278;
const STAIR_DROP = 0.22;
const ROWS = [5, 9, 18, 25];
const SEGMENTS = [18, 28, 42, 42];

/**
 * What the seats and the stage stand on. `buildLeptis` draws the treads and risers alone: here the
 * bowl gets its curved back wall, the two end walls stepped under its rows, and the sides of its
 * sunk stairways, and the stage and its back wall get their footings. All go down to the site's
 * foundation level, under the lowest ground round the theatre.
 */
function substructure(out, detail) {
  const p = site.theatre,
    f = facade(p.origin, p.axis);
  const n = SEGMENTS[detail],
    rows = ROWS[detail],
    foot = site.foundation;
  const point = (i, t, y) => {
    const a = (i * Math.PI) / n;
    return f.P(Math.cos(a) * p.halfSpan * t, y, p.sign * Math.sin(a) * p.radiusDepth * t);
  };
  const stairs = detail ? [0.26, 0.5, 0.74].map((share) => Math.floor(n * share)) : [];
  const height = (k) => p.ground + ((p.top - p.ground) * k) / rows;
  const reach = (k) => ORCHESTRA + ((1 - ORCHESTRA) * k) / rows;
  for (let i = 0; i < n; i++) {
    const top = p.top - (stairs.includes(i) ? STAIR_DROP : 0);
    quad4(
      out,
      'limestone',
      point(i + 1, 1, foot),
      point(i, 1, foot),
      point(i, 1, top),
      point(i + 1, 1, top),
      LIMESTONE.map((c) => c * (0.96 + 0.02 * ((i * 5) % 4))),
    );
  }
  for (let k = 0; k < rows; k++) {
    const [a, b, y] = [reach(k), reach(k + 1), height(k + 1)];
    for (const [near, far, i] of [
      [b, a, 0],
      [a, b, n],
    ])
      quad4(
        out,
        'limestone',
        point(i, near, foot),
        point(i, far, foot),
        point(i, far, y),
        point(i, near, y),
        LIMESTONE,
      );
    for (const i of stairs) {
      const low = y - STAIR_DROP;
      const left = [point(i, a, low), point(i, b, low), point(i, b, y), point(i, a, y)];
      const right = [
        point(i + 1, b, low),
        point(i + 1, a, low),
        point(i + 1, a, y),
        point(i + 1, b, y),
      ];
      for (const side of [left, right]) quad4(out, 'limestone', ...side, LIMESTONE);
    }
  }
  const span = p.halfSpan * 0.98,
    front = p.stageWidth * 0.38,
    back = -p.sign * p.stageWidth * 0.55;
  fbox(out, 'limestone', f, -span, span, foot, p.ground - 0.45, -front, front, LIMESTONE);
  fbox(out, 'limestone', f, -span, span, foot, p.ground + 1.15, back - 0.68, back + 0.68, WORN);
  // The stage floor goes on to the wall behind it.
  fbox(out, 'limestone', f, -span, span, foot, p.ground + 1.22, back + 0.68, -front, LIMESTONE);
}

const build = (detail) => (out) => {
  buildLeptis(out, site, detail);
  substructure(out, detail);
};
const ground = ['course', 'limestone'];
export const buildSkyline = outward(build(0), { ground, maxTriangles: 1000 });
export const buildDistrict = outward(build(1), { ground });
export const buildStreet = outward(build(2), { ground });
export const buildCloseup = outward(build(3), { ground });
export const buildMaster = buildCloseup;
