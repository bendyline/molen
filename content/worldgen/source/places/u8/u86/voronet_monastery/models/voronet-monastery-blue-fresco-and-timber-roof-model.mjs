import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = castleSurfaces;
const g = site.grade;
const C = {
  blue: rgb('426783'),
  darker: rgb('435c68'),
  stone: rgb('a69b82'),
  dark: rgb('674c3a'),
  gray: rgb('65574e'),
  roof: rgb('6d6258'),
  brown: rgb('996749'),
  pale: rgb('ab9273'),
  white: rgb('c4b090'),
  gold: rgb('c9a272'),
  red: rgb('9e5040'),
};
function shelter(out, detail) {
  const base = outwardRing(site.outline),
    center = site.origin,
    axis = site.axis,
    cross = site.cross;
  const n = [1, 3, 5, 8][detail];
  const levels = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      y = g + 9.1 + 5.18 * (0.19 * t + 0.81 * t * t);
    return base.map((p) => {
      const d = p.map((x, i) => x - center[i]),
        u = d[0] * axis[0] + d[1] * axis[1],
        v = d[0] * cross[0] + d[1] * cross[1];
      return [
        center[0] + u * axis[0] * (1 - 0.29 * t) + v * cross[0] * (1 - 0.966 * t),
        y,
        center[1] + u * axis[1] * (1 - 0.29 * t) + v * cross[1] * (1 - 0.966 * t),
      ];
    });
  });
  for (let k = 1; k < levels.length; k++) {
    for (let i = 0; i < base.length; i++) {
      const j = (i + 1) % base.length,
        a = levels[k - 1],
        b = levels[k];
      quad4(out, 'roof', a[i], a[j], b[j], b[i], C.roof);
    }
  }
  const y = levels[0][0][1];
  if (
    !out.addCap(
      'ashlar',
      'metric:uv',
      base,
      [],
      () => y - 0.23,
      [0, -1, 0],
      (p) => p,
      C.dark,
    )
  )
    throw new Error('Voroneț eave cap triangulation failed');
  if (detail)
    for (const [i, a] of base.entries()) {
      const F = wallFace(a, base[(i + 1) % base.length]);
      if (F.length < 0.05) continue;
      fbox(out, 'rubble', F, 0, F.length, y - 0.26, y - 0.015, -0.07, 0.053, C.dark);
    }
}
function tower(out, detail) {
  const n = detail >= 2 ? 16 : 8,
    p = site.drum;
  const r = 2.53;
  const shape = [
    [g + 12.05, r, r],
    [g + 14.74, r, r],
    [g + 15.03, 2.16, 2.16],
    [g + 20.5, 2.07, 2.07],
    [g + 20.93, 2.66, 2.66],
  ];
  lathe(out, 'pale', p, shape, n, C.darker, { capTop: false });
  lathe(
    out,
    'roof',
    p,
    [
      [g + 20.93, 2.66, 2.66],
      [g + 22.04, 2.44, 2.44],
      [g + 24.26, 0.23, 0.23],
      [g + 24.63, 0, 0],
    ],
    n,
    C.gray,
  );
  if (detail)
    lathe(
      out,
      'trim',
      p,
      [
        [g + 24.6, 0.1, 0.1],
        [g + 25.52, 0.045, 0.045],
        [g + 25.57, 0, 0],
      ],
      6,
      C.gold,
    );
}
function paintedWall(out, F, detail, western) {
  const margin = Math.min(F.length * 0.135, 0.31),
    a = margin,
    b = F.length - margin;
  if (b - a < 0.22) return;
  const Q = (u, v, d = 0.025) => F.P(u, v, d);
  const band = (low, high, color) =>
    quad4(out, 'pale', Q(a, low), Q(b, low), Q(b, high), Q(a, high), color);
  band(g + 1.12, g + 8.93, western ? C.blue : C.darker);
  if (!detail) return;
  const heights = western ? [2.02, 3.56, 5.15, 6.7, 8.07] : [2.28, 4.07, 6.11, 7.94];
  for (const [row, level] of heights.entries()) {
    const y = g + level;
    band(y, y + 0.083, row % 2 === 0 ? C.gold : C.pale);
    if (detail < 2) continue;
    const n = Math.max(1, Math.round(F.length / 0.68)),
      space = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const u = a + (i + 0.5) * space,
        k = Math.min(space * 0.32, 0.138),
        h = 0.46 + ((i * 7 + row * 3) % 5) * 0.071;
      const pigment = [C.white, C.brown, C.gray, C.pale, C.gold][(i + row * 3) % 5];
      quad4(
        out,
        'pale',
        Q(u - k, y + 0.12, 0.036),
        Q(u + k, y + 0.12, 0.036),
        Q(u + k * 0.48, y + h + 0.17, 0.036),
        Q(u - k * 0.48, y + h + 0.17, 0.036),
        pigment,
      );
      const p = Q(u, y + h + 0.24, 0.037),
        rho = 0.067;
      tri(
        out,
        'pale',
        Q(u - rho, y + h + 0.177, 0.037),
        Q(u + rho, y + h + 0.177, 0.037),
        p,
        C.gold,
      );
    }
  }
  if (western && detail >= 2) {
    const v = F.length;
    quad4(
      out,
      'pale',
      Q(v * 0.33, g + 1.23, 0.043),
      Q(v * 0.51, g + 1.23, 0.043),
      Q(v * 0.64, g + 6.77, 0.043),
      Q(v * 0.6, g + 6.63, 0.043),
      C.red,
    );
  }
}
function church(out, detail) {
  const p = outwardRing(site.chapel);
  extrude(out, 'masonry', p, site.foundation, g + 1.1, C.stone, { top: false });
  extrude(out, 'pale', p, g + 1.1, g + 9.15, C.darker);
  const isWest = (F) => F.normal[0] * site.axis[0] + F.normal[1] * site.axis[1] < -0.89;
  for (const [i, a] of p.entries()) {
    const W = wallFace(a, p[(i + 1) % p.length]),
      west = isWest(W) && W.length > 4.03;
    if (detail || west) paintedWall(out, W, detail, west);
  }
  shelter(out, detail);
  tower(out, detail);
}
function build(output, detail) {
  church(withFootprintCaps(output), detail);
  const volumes = detail
    ? site.annex
    : site.annex.filter((x) => [281530697, 1147386386].includes(x.id));
  buildMappedCastle(output, { ...site, volumes }, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
