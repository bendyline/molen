import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
};
const C = {
  brick: rgb('a56450'),
  brickShade: rgb('855646'),
  lime: rgb('e1dbcc'),
  panels: rgb('bfbfb4'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('d4c8b2'),
  ceiling: rgb('dedbd0'),
  slate: rgb('575450'),
  shallowRoof: rgb('92918a'),
  porch: rgb('ac7760'),
  wood: rgb('4c5b46'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const axis = site.axes;
const orient = ([x, h, z]) => [-x * axis.u[0] - z * axis.v[0], h, -x * axis.u[1] - z * axis.v[1]];
const wrapped = (out) => ({
  addQuad(s, m, p, n, uv, c) {
    out.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    out.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, m, a, b, low, high, l, r, c, base) =>
  abox(out, m, [a, low, l], [b, high, r], c, { bottom: base ?? false });
const trim = (out, F, left, right, low, high, d0, d1) =>
  fbox(out, 'plaster', F, left, right, low, high, d0, d1, C.lime);

function face(out, F, u0, u1, y0, y1, c, depth = 0, slot = 'brick') {
  if (u1 - u0 > 0.001 && y1 - y0 > 0.001)
    quad4(
      out,
      slot,
      F.P(u0, y0, depth),
      F.P(u1, y0, depth),
      F.P(u1, y1, depth),
      F.P(u0, y1, depth),
      c,
    );
}
function pane(out, F, a, b, lo, hi, lod, shutters, pediment = false) {
  const depth = -0.1;
  const points = [F.P(a, lo, depth), F.P(b, lo, depth), F.P(b, hi, depth), F.P(a, hi, depth)];
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    [F.normal[0], 0, F.normal[1]],
    [
      [0.11, 0.15],
      [0.89, 0.15],
      [0.89, 0.85],
      [0.11, 0.85],
    ],
    C.glass,
  );
  trim(out, F, a - 0.065, a + 0.025, lo, hi, -0.105, 0.035);
  trim(out, F, b - 0.025, b + 0.065, lo, hi, -0.105, 0.035);
  trim(out, F, a - 0.085, b + 0.085, lo - 0.065, lo + 0.035, -0.105, 0.105);
  trim(out, F, a - 0.075, b + 0.075, hi - 0.035, hi + 0.06, -0.105, 0.048);
  if (lod >= 2) {
    for (const fraction of [0.33, 0.67])
      trim(
        out,
        F,
        a,
        b,
        lo + (hi - lo) * fraction,
        lo + (hi - lo) * fraction + 0.032,
        depth + 0.004,
        depth + 0.017,
      );
    trim(
      out,
      F,
      (a + b) * 0.5 - 0.014,
      (a + b) * 0.5 + 0.014,
      lo,
      hi,
      depth + 0.007,
      depth + 0.019,
    );
  }
  if (shutters) {
    fbox(out, 'wood', F, a - 0.39, a - 0.1, lo + 0.01, hi, 0.014, 0.071, C.wood);
    fbox(out, 'wood', F, b + 0.1, b + 0.39, lo + 0.01, hi, 0.014, 0.071, C.wood);
  }
  if (pediment) {
    trim(out, F, a - 0.17, b + 0.17, hi + 0.075, hi + 0.159, -0.01, 0.135);
    tri(
      out,
      'plaster',
      F.P(a - 0.15, hi + 0.16, 0.105),
      F.P(b + 0.15, hi + 0.16, 0.105),
      F.P((a + b) / 2, hi + 0.37, 0.105),
      C.lime,
    );
  }
}
function brickWall(out, F, bottom, top, rows, lod, c = C.brick) {
  let bottomBand = bottom;
  for (const row of lod === 0 ? [] : rows) {
    const { lo, hi, centres, width, shutters = true, pediment = false } = row;
    face(out, F, 0, F.length, bottomBand, lo, c);
    let edge = 0;
    for (const centre of centres) {
      const [a, b] = [centre - width / 2, centre + width / 2];
      face(out, F, edge, a, lo, hi, c);
      pane(out, F, a, b, lo, hi, lod, shutters, pediment);
      edge = b;
    }
    face(out, F, edge, F.length, lo, hi, c);
    bottomBand = hi;
  }
  face(out, F, 0, F.length, bottomBand, top, c);
}
function door(out, F, a, b, lo, hi, lod, hasGlass = false) {
  fbox(out, 'wood', F, a, b, lo, hi, -0.13, -0.105, C.wood);
  trim(out, F, a - 0.078, a + 0.045, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, b - 0.045, b + 0.078, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, a - 0.09, b + 0.09, hi - 0.035, hi + 0.094, -0.133, 0.074);
  if (lod > 1) {
    const middle = (a + b) * 0.5;
    fbox(
      out,
      'wood',
      F,
      middle - 0.012,
      middle + 0.01,
      lo + 0.02,
      hi - 0.029,
      -0.114,
      -0.094,
      C.wood,
    );
    for (const center of [(a + middle) / 2, (middle + b) / 2]) {
      for (const factor of [0.13, 0.43, 0.78]) {
        const h = lo + (hi - lo) * factor;
        if (hasGlass && factor > 0.7)
          pane(out, F, center - 0.17, center + 0.17, h - 0.22, h + 0.35, 1, false);
        else
          fbox(
            out,
            'wood',
            F,
            center - 0.204,
            center + 0.204,
            h - 0.16,
            h + 0.2,
            -0.105,
            -0.083,
            C.wood,
          );
      }
    }
  }
}

const { join, deckSections } = site;
const inner = (z) => 2.668 + (z - join.zSouth) * 0.00148;
const outer = (z) => 5.344 + (z - join.zSouth) * 0.00495;
const back = (z) => -2.806 + (z - join.zSouth) * 0.0074;
const yOffset = (z) => 3.165 + ((3.18 - 3.165) * (z - join.zSouth)) / (join.zNorth - join.zSouth);
function floorAt(z) {
  const i = deckSections.findIndex((p) => p[0] > z);
  if (i < 0) return deckSections.at(-1)[1];
  if (!i) return deckSections[0][1];
  const [z0, y0] = deckSections[i - 1],
    [z1, y1] = deckSections[i];
  return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
}
const stackColor = rgb('925c46'),
  walkColor = rgb('a1755f'),
  deckColor = rgb('a59b8c'),
  panel = rgb('707b60');

function band(out, slot, left, right, z0, z1, y0, y1, c, underside = false) {
  const a = [left(z0), y0, z0],
    b = [left(z1), y1, z1],
    d = [right(z0), y0, z0],
    e = [right(z1), y1, z1];
  quad4(out, slot, ...(underside ? [d, e, b, a] : [a, b, e, d]), c);
}
function edge(out, slot, x0, x1, z0, z1, low0, low1, high0, high1, tint) {
  quad4(out, slot, [x1, low1, z1], [x0, low0, z0], [x0, high0, z0], [x1, high1, z1], tint);
}
function floorTrim(out, F, u0, u1, base0, base1, min, max) {
  quad4(
    out,
    'plaster',
    F.P(u0, base0 + min, 0.101),
    F.P(u1, base1 + min, 0.101),
    F.P(u1, base1 + max, 0.101),
    F.P(u0, base0 + max, 0.101),
    C.lime,
  );
}
function rails(out, F, y0, y1, lod) {
  const sections = Math.max(1, Math.round(F.length / 1.61)),
    local = (u) => y0 + ((y1 - y0) * u) / F.length;
  floorTrim(out, F, 0, F.length, y0, y1, 0.05, 0.109);
  floorTrim(out, F, 0, F.length, y0, y1, 0.783, 0.842);
  for (let i = 0; i <= sections; i++) {
    const u = (F.length * i) / sections,
      h = local(u);
    trim(out, F, u - 0.035, u + 0.035, h + 0.018, h + 0.842, 0.026, 0.132);
    if (lod < 2 || i === sections) continue;
    const v = (F.length * (i + 1)) / sections,
      ya = local(u + 0.055),
      yb = local(v - 0.053);
    for (const s of [-1, 1]) {
      const a = ya + (s < 0 ? 0.151 : 0.738),
        b = yb + (s < 0 ? 0.738 : 0.151);
      const points = [
        F.P(u + 0.039, a - 0.024, 0.079),
        F.P(v - 0.039, b - 0.024, 0.079),
        F.P(v - 0.039, b + 0.024, 0.079),
        F.P(u + 0.039, a + 0.024, 0.079),
      ];
      quad4(out, 'plaster', ...points, C.lime);
      quad4(
        out,
        'plaster',
        ...points
          .toReversed()
          .map((p) => [p[0] - F.normal[0] * 0.049, p[1], p[2] - F.normal[1] * 0.049]),
        C.stone,
      );
    }
  }
}
function row(out, lod) {
  const first = join.zSouth + 0.075,
    last = join.zNorth - 0.045,
    span = (last - first) / 8;
  const colors = [C.brick, C.brick, C.brickShade, C.brick, C.brick, C.brick, C.brickShade, C.brick];
  for (let i = 0; i < 8; i++) {
    const a = last - (i + 1) * span,
      b = last - i * span,
      top = floorAt((a + b) * 0.5) + 3.25;
    const front = wallFace([inner(b), b], [inner(a), a]),
      rear = wallFace([back(a), a], [back(b), b]);
    const ground = Math.max(floorAt((a + b) * 0.5), floorAt(a) - 0.092);
    if (lod > 0) {
      const F = front,
        f = F.length;
      const apertures = [
        [f * 0.262 - 0.444, f * 0.262 + 0.444, ground + 0.086, ground + 2.155],
        [f * 0.708 - 0.51, f * 0.708 + 0.51, ground + 0.731, ground + 2.155],
      ];
      let u = 0;
      for (const [j, [l, r, lo, hi]] of apertures.entries()) {
        face(out, F, u, l, -0.56, top, colors[i]);
        face(out, F, l, r, -0.56, lo, colors[i]);
        face(out, F, l, r, hi, top, colors[i]);
        for (const [at, sign] of [
          [l, 1],
          [r, -1],
        ]) {
          const ds = sign > 0 ? [-0.135, 0] : [0, -0.135];
          quad4(
            out,
            'brick',
            F.P(at, lo, ds[0]),
            F.P(at, lo, ds[1]),
            F.P(at, hi, ds[1]),
            F.P(at, hi, ds[0]),
            C.brickShade,
          );
        }
        if (j === 0) {
          const Fd = { ...F, P: (u, h, d = 0) => F.P(u, h, d - 0.018) };
          door(out, Fd, l, r, lo, hi, lod);
          if (lod >= 2)
            for (const d of [lo + 0.34, lo + 1.06])
              fbox(out, 'wood', Fd, l + 0.105, r - 0.105, d, d + 0.254, -0.08, -0.071, panel);
        } else pane(out, F, l, r, lo, hi, lod, true);
        u = r;
      }
      face(out, F, u, f, -0.56, top, colors[i]);
    } else face(out, front, 0, front.length, -0.56, top, colors[i]);
    const rows =
      lod === 1
        ? []
        : [
            {
              lo: ground + 0.76,
              hi: ground + 2.22,
              centres: [rear.length * 0.5],
              width: 0.84,
              shutters: true,
            },
          ];
    brickWall(out, rear, -0.77, top, rows, lod, C.brickShade);
    band(out, 'slate', back, inner, a, b, top + 0.009, top + 0.009, C.slate);
    const nextFloor = floorAt(a - 0.015) + 3.26;
    if (i < 7 && Math.abs(nextFloor - top) > 0.017) {
      const F = wallFace([inner(a), a], [back(a), a]);
      face(
        out,
        F,
        0,
        F.length,
        Math.min(top - 0.14, nextFloor - 0.14),
        Math.max(top + 0.01, nextFloor),
        C.brickShade,
      );
    }
  }
  for (const [z, sign] of [
    [first, -1],
    [last, 1],
  ]) {
    const endpoints = [
      [back(z), z],
      [inner(z), z],
    ];
    const F = wallFace(...(sign > 0 ? endpoints : endpoints.reverse()));
    face(out, F, 0, F.length, -0.6, floorAt(z) + 3.26, C.brickShade);
  }
  for (const [ix, z] of [-11.42, -3.85, 3.89, 11.62].entries()) {
    const h = floorAt(z) + 3.16,
      x = 0.17 + ix * 0.028;
    box(out, 'brick', x - 0.363, x + 0.363, h, h + 1.13, z - 0.363, z + 0.363, stackColor);
    if (lod > 0)
      box(
        out,
        'brick',
        x - 0.407,
        x + 0.407,
        h + 1.06,
        h + 1.183,
        z - 0.405,
        z + 0.405,
        C.brickShade,
      );
    if (lod > 1)
      box(out, 'slate', x - 0.442, x + 0.442, h + 0.035, h + 0.09, z - 0.436, z + 0.436, C.slate);
  }
}
function supports(out, lod) {
  const posts = lod === 0 ? 8 : 17;
  for (let i = 0; i < posts; i++) {
    const z = join.zSouth + 0.59 + ((join.zNorth - join.zSouth - 1.18) * i) / (posts - 1),
      y = floorAt(z),
      x = outer(z) - 0.23,
      hi = y + yOffset(z) - 0.32;
    const r = 0.164;
    box(out, 'plaster', x - 0.219, x + 0.219, y, y + 0.07, z - 0.219, z + 0.219, C.stone);
    const ring =
      lod > 1
        ? [
            [y + 0.055, r * 1.2, r * 1.2],
            [y + 0.121, r * 1.19, r * 1.19],
            [y + 0.174, r, r],
            [y + 1.22, r * 0.95, r * 0.95],
            [hi - 0.118, r * 0.825, r * 0.825],
            [hi - 0.056, r * 1.21, r * 1.21],
          ]
        : [
            [y + 0.065, r, r],
            [hi - 0.056, r * 0.84, r * 0.84],
          ];
    lathe(out, 'plaster', [x, z], ring, [5, 7, 10, 14][lod], C.lime, { capTop: false });
    box(out, 'plaster', x - 0.217, x + 0.217, hi - 0.063, hi, z - 0.217, z + 0.217, C.lime);
    if (lod > 1)
      box(
        out,
        'plaster',
        inner(z) + 0.013,
        outer(z) - 0.093,
        hi - 0.041,
        hi + 0.058,
        z - 0.041,
        z + 0.041,
        C.stone,
      );
  }
}
function colonnade(out, lod) {
  for (let i = 1; i < deckSections.length; i++) {
    const [z0, y0] = deckSections[i - 1],
      [z1, y1] = deckSections[i];
    if (z0 === z1) {
      const F = wallFace([outer(z0), z0], [inner(z0), z0]);
      face(out, F, 0, F.length, y0 - 0.013, y1, walkColor, 0, 'paving');
      face(out, F, 0, F.length, y0 + yOffset(z0) - 0.12, y1 + yOffset(z1), C.lime, 0, 'plaster');
      continue;
    }
    band(out, 'paving', inner, outer, z0, z1, y0, y1, walkColor);
    edge(out, 'paving', outer(z0), outer(z1), z0, z1, y0 - 0.242, y1 - 0.242, y0, y1, stackColor);
    const a = y0 + yOffset(z0),
      b = y1 + yOffset(z1);
    band(out, 'wood', inner, outer, z0, z1, a, b, deckColor);
    band(out, 'plaster', inner, outer, z0, z1, a - 0.326, b - 0.326, C.stone, true);
    const F = wallFace([outer(z1), z1], [outer(z0), z0]);
    edge(
      out,
      'plaster',
      outer(z0) + 0.065,
      outer(z1) + 0.065,
      z0,
      z1,
      a - 0.322,
      b - 0.322,
      a + 0.021,
      b + 0.021,
      C.lime,
    );
    if (lod > 0) {
      floorTrim(out, F, 0, F.length, b, a, -0.258, -0.19);
      floorTrim(out, F, 0, F.length, b, a, -0.107, -0.05);
      rails(out, F, b, a, lod);
    }
  }
  supports(out, lod);
}
function build(out, lod) {
  const target = wrapped(out);
  row(target, lod);
  colonnade(target, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'] });
export const buildMaster = buildCloseup;
