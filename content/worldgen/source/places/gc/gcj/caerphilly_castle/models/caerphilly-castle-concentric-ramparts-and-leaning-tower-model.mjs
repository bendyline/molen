import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  gableRoof,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = castleSurfaces;
const C = {
  rock: rgb('9d988a'),
  course: rgb('aea695'),
  roof: rgb('777b72'),
  mortar: rgb('aea493'),
};

function ruin(out, t, detail) {
  const N = detail === 0 ? 7 : detail === 1 ? 12 : 20;
  const level = Array.from({ length: N }, (_, i) => {
    const a = (-i * Math.PI * 2) / N,
      [x, z] = t.origin;
    const height = t.h * (0.9 + (0.09 * ((i * 13 + 3) % 9)) / 9);
    const c = Math.cos(a),
      s = Math.sin(a);
    const pt = (r, h) => [
      x + (t.lean[0] * h) / t.h + r * c,
      t.grade + h,
      z + (t.lean[1] * h) / t.h + r * s,
    ];
    return [
      pt(t.r * 1.02, -0.81),
      pt(t.r * 0.97, height),
      pt(t.r * 0.75, height - 0.11),
      pt(t.r * 0.77, -0.76),
    ];
  });
  const panel = (a, b, c, d, color) => {
    tri(out, 'ashlar', a, b, c, color);
    tri(out, 'ashlar', a, c, d, color);
  };
  for (const [i, p] of level.entries()) {
    const q = level[(i + 1) % N];
    panel(p[0], q[0], q[1], p[1], C.rock);
    panel(p[1], q[1], q[2], p[2], C.course);
    panel(q[3], p[3], p[2], q[2], C.rock);
  }
}

const at = (u, v) => site.origin.map((x, i) => x + site.axis[i] * u + site.cross[i] * v);
function build(output, detail) {
  const out = withFootprintCaps(output);
  const stride = detail === 0 ? 8 : detail === 1 ? 3 : 1;
  const walls = site.walls.map((w) => {
    const indices = w.points
      .map((_, i) => i)
      .filter((i) => i % stride === 0 || i === w.points.length - 1);
    return {
      ...w,
      points: indices.map((i) => w.points[i]),
      grades: indices.map((i) => w.grades[i]),
    };
  });
  const volumes =
    detail === 0
      ? site.volumes.filter((v) => [106331428, 759562018, 759562023].includes(v.id))
      : site.volumes;
  buildMappedCastle(output, { ...site, walls, volumes }, detail);
  for (const t of site.towers) ruin(out, t, detail);
  const g = site.hallGrade;
  extrude(out, 'ashlar', site.hall, g - 0.54, g + 8.35, C.mortar);
  gableRoof(out, 'roof', at(-25.6, 27.075), at(24.7, 27.075), 9.07, g + 8.28, g + 10.67, C.roof, {
    overhang: 0.11,
    endSlot: 'ashlar',
    endColor: C.mortar,
  });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
