/** The independently addressed No. 30 west gable and attached south range. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.97),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.9),
};
const t = palette({
  lime: 'dbdcd7',
  service: 'd3d1c6',
  end: 'd4d4c9',
  ochre: 'bca04c',
  ochreShade: 'b39956',
  plinth: '84898a',
  tile: 'b57255',
  tileSun: 'b77b60',
  tileShadow: '995e4a',
  wood: '706052',
  oldWood: '5b4939',
  dark: '454842',
  cross: 'b9b9ad',
  sill: 'aaaca1',
  soffit: '857664',
});
const {
  axes: { right, back },
  plan,
  grade,
  base,
} = fit;
const [streetN, joinN, joinS, streetS] = plan[0];
const [endS, startS, startN, endN] = plan[1];
const zJoin = mix(joinS[1], joinN[1], (startN[0] - joinS[0]) / (joinN[0] - joinS[0]));
const joinOnAnnex = [startN[0], zJoin];
const houseEave = 3.08,
  houseRidge = 7.54,
  wingEave = 2.49,
  wingRidge = 5.19;
const up = [0, 1, 0];
const world = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(world), world(n), uv, c),
    ]),
  );
const at = (p, y) => [p[0], y, p[1]];
const blend = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
const center = (section) => blend(section[0], section[1], 0.5);
function outward(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  return [dz / len, 0, -dx / len];
}
function section(a, b, n) {
  const point = (u, y, offset = 0) => {
    const p = blend(a, b, u);
    return [p[0] + offset * n[0], y, p[1] + offset * n[2]];
  };
  return {
    point,
    panel(out, slot, l, r, lo, hi, offset, color) {
      face(
        out,
        slot,
        [point(l, lo, offset), point(r, lo, offset), point(r, hi, offset), point(l, hi, offset)],
        n,
        color,
      );
    },
  };
}
function fillOutline(out, polygon, floors, eave, color) {
  for (const [i, p] of polygon.entries()) {
    const j = (i + 1) % polygon.length,
      q = polygon[j],
      n = outward(p, q);
    const f = section(p, q, n);
    f.panel(out, 'plaster', 0, 1, base, eave, 0, color);
    face(
      out,
      'stone',
      [
        f.point(0, base, 0.011),
        f.point(1, base, 0.011),
        f.point(1, floors[j] + 0.32, 0.011),
        f.point(0, floors[i] + 0.32, 0.011),
      ],
      n,
      t.plinth,
    );
  }
}
function roof(out, front, back, eave, ridge, lod, color) {
  for (const [pair, normal] of [
    [front, [0, 0, -1]],
    [back, [0, 0, 1]],
  ]) {
    face(
      out,
      'plaster',
      [at(pair[0], eave - 0.023), at(pair[1], eave - 0.023), at(center(pair), ridge)],
      normal,
      t.end,
    );
  }
  const peakFront = at(center(front), ridge),
    peakBack = at(center(back), ridge);
  for (const i of [0, 1]) {
    const start = at(front[i], eave),
      end = at(back[i], eave);
    face(out, 'roof', [start, end, peakBack, peakFront], up, color);
    beam(
      out,
      'wood',
      at(front[i], eave - 0.031),
      at(back[i], eave - 0.031),
      0.079,
      0.112,
      t.soffit,
    );
    if (lod >= 2) {
      const bands = Math.ceil(
        Math.hypot(start[0] - end[0], start[2] - end[2]) / (lod === 3 ? 0.33 : 0.64),
      );
      for (let j = 0; j < bands; j++) {
        const p = (j + 0.51) / bands;
        const a = start.map((v, k) => mix(v, end[k], p) + (k === 1 ? 0.024 : 0));
        const b = peakFront.map((v, k) => mix(v, peakBack[k], p) + (k === 1 ? 0.027 : 0));
        beam(
          out,
          'roof',
          a,
          b,
          lod === 3 ? 0.045 : 0.049,
          0.036,
          j % 7 === 5 ? t.tileShadow : color,
        );
      }
    }
  }
  if (lod >= 1)
    beam(
      out,
      'roof',
      at(center(front), ridge + 0.032),
      at(center(back), ridge + 0.032),
      0.115,
      0.093,
      t.tileShadow,
    );
}
function window(out, f, u, y, width, height, lod, { border = true, grille = false } = {}) {
  const a = u - width / 2,
    b = u + width / 2;
  if (border)
    f.panel(out, 'plaster', a - 0.017, b + 0.017, y - 0.094, y + height + 0.094, 0.044, t.ochre);
  f.panel(out, 'plaster', a - 0.004, b + 0.004, y - 0.026, y + height + 0.027, 0.061, t.sill);
  f.panel(out, 'wood', a, b, y, y + height, 0.068, t.wood);
  f.panel(out, 'wood', a + 0.008, b - 0.008, y + 0.069, y + height - 0.073, 0.077, t.dark);
  if (lod > 0 && grille) {
    f.panel(out, 'wood', u - 0.004, u + 0.004, y + 0.065, y + height - 0.066, 0.088, t.cross);
    f.panel(
      out,
      'wood',
      a + 0.008,
      b - 0.008,
      y + height * 0.48,
      y + height * 0.53,
      0.088,
      t.cross,
    );
  }
  if (lod > 1)
    beam(
      out,
      'stone',
      f.point(a - 0.012, y - 0.057, 0.123),
      f.point(b + 0.012, y - 0.057, 0.123),
      0.081,
      0.094,
      t.sill,
    );
}
function house(out, lod) {
  fillOutline(out, plan[0], grade[0], houseEave, t.lime);
  const f = section(streetS, streetN, outward(streetS, streetN));
  const a = f.point(0, houseEave, 0.064),
    b = f.point(1, houseEave, 0.064);
  const peak = f.point(0.5, houseRidge, 0.057);
  for (const p of [a, b]) beam(out, 'plaster', p, peak, 0.087, 0.224, t.ochre);
  beam(out, 'plaster', a, b, 0.094, 0.169, t.ochre);
  for (const u of [0.207, 0.502, 0.796])
    window(out, f, u, 0.96, 0.122, 1.34, lod, { grille: true });
  for (const u of [0.324, 0.695]) window(out, f, u, 4.4, 0.057, 0.52, lod);
  window(out, f, 0.512, 6.3, 0.044, 0.346, lod);
  roof(out, [streetS, streetN], [joinS, joinN], houseEave + 0.014, houseRidge, lod, t.tileSun);
  const side = section(streetN, joinN, outward(streetN, joinN));
  window(out, side, 0.34, 0.72, 0.113, 1.12, lod, { border: false, grille: true });
  if (lod > 0) {
    side.panel(out, 'wood', 0.63, 0.78, 0.004, 2.15, 0.052, t.oldWood);
    side.panel(out, 'plaster', 0.61, 0.8, 2.15, 2.3, 0.041, t.sill);
  }
}
function wing(out, lod) {
  fillOutline(out, plan[1], grade[1], wingEave, t.service);
  roof(out, [startS, startN], [endS, endN], wingEave + 0.014, wingRidge, lod, t.tile);
  const side = section(startN, endN, outward(startN, endN));
  for (const [j, u] of [0.172, 0.356, 0.548, 0.72, 0.874].entries()) {
    const g = mix(-0.31, -1.21, u);
    const n = j % 3 === 0 ? 0.05 : 0.033;
    side.panel(out, 'plaster', u - n - 0.01, u + n + 0.01, g + 0.06, g + 1.92, 0.041, t.sill);
    side.panel(out, 'wood', u - n, u + n, g + 0.08, g + 1.84, 0.055, t.oldWood);
    if (lod > 1) side.panel(out, 'wood', u - 0.003, u + 0.003, g + 0.1, g + 1.81, 0.071, t.wood);
    if (lod > 0 && j % 2 === 0)
      window(out, side, u + 0.061, g + 1.05, 0.03, 0.58, lod, { border: false });
  }
  const back = section(endN, endS, outward(endN, endS));
  back.panel(out, 'wood', 0.31, 0.63, -0.98, 1.44, 0.058, t.oldWood);
  if (lod > 1) {
    back.panel(out, 'wood', 0.466, 0.473, -0.96, 1.42, 0.071, t.wood);
    window(out, back, 0.5, 2.89, 0.1, 0.37, lod, { border: false });
  }
}
// The archive outlines share the southern corner and step slightly at the north seam.
// Fill that narrow wedge below the attached roof, inside the connected building envelope.
function joiningFabric(out) {
  const f = section(joinOnAnnex, startN, [1, 0, 0]);
  f.panel(out, 'plaster', 0, 1, base, wingEave, 0, t.service);
  face(
    out,
    'roof',
    [at(joinS, wingEave + 0.02), at(startN, wingEave + 0.02), at(joinOnAnnex, wingEave + 0.02)],
    up,
    t.tileShadow,
  );
}
function build(out, lod) {
  const o = rotate(out);
  house(o, lod);
  wing(o, lod);
  joiningFabric(o);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
