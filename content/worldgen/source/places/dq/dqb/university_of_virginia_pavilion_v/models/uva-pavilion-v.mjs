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
  slate: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
};
const C = {
  brick: rgb('a3674f'),
  brickShade: rgb('8d573f'),
  lime: rgb('e8e6dc'),
  panels: rgb('d7d8d0'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('e6e0d3'),
  ceiling: rgb('dedbd0'),
  slate: rgb('66666b'),
  shallowRoof: rgb('a6a29a'),
  porch: rgb('ac7760'),
  wood: rgb('364139'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const axis = site.axes;
const orient = ([x, h, z]) => [x * axis.u[0] + z * axis.v[0], h, x * axis.u[1] + z * axis.v[1]];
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
  if (lod === 1) {
    trim(out, F, a - 0.056, b + 0.056, lo - 0.052, lo + 0.018, -0.104, 0.062);
    if (shutters) {
      fbox(out, 'wood', F, a - 0.34, a - 0.06, lo, hi, 0.012, 0.063, C.wood);
      fbox(out, 'wood', F, b + 0.06, b + 0.34, lo, hi, 0.012, 0.063, C.wood);
    }
    return;
  }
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
function entrance(out, F, a, b, lo, hi, lod, paint = C.wood) {
  const mid = (a + b) / 2;
  fbox(out, 'wood', F, a, b, lo, hi, -0.142, -0.108, paint);
  for (const j of [a, b]) trim(out, F, j - 0.067, j + 0.067, lo, hi + 0.082, -0.148, 0.064);
  trim(out, F, a - 0.098, b + 0.098, hi - 0.01, hi + 0.1, -0.148, 0.12);
  if (lod > 1) {
    for (const center of [mid - 0.27, mid + 0.27]) {
      for (const [low, high] of [
        [lo + 0.2, lo + 0.76],
        [lo + 1.02, hi - 0.17],
      ])
        fbox(out, 'wood', F, center - 0.17, center + 0.17, low, high, -0.107, -0.077, paint);
    }
    fbox(out, 'wood', F, mid - 0.014, mid + 0.014, lo + 0.045, hi - 0.045, -0.11, -0.073, C.brown);
  }
}

function facade(out, F, low, top, rows, lod, tint) {
  let prev = low;
  for (const [lo, hi, bays] of lod === 0 ? [] : rows) {
    face(out, F, 0, F.length, prev, lo, tint);
    let last = 0;
    for (const [center, width, kind] of bays) {
      const a = center - width * 0.5,
        b = center + width * 0.5;
      face(out, F, last, a, lo, hi, tint);
      if (kind === 'door' || kind === 'white') {
        entrance(out, F, a, b, lo, hi, lod, kind === 'white' ? C.panels : C.wood);
      } else {
        pane(out, F, a, b, lo, hi, lod, kind === 'sash');
      }
      last = b;
    }
    face(out, F, last, F.length, lo, hi, tint);
    prev = hi;
  }
  face(out, F, 0, F.length, prev, top, tint);
}
function fret(out, F, a, b, y, lod, pattern = 0) {
  const delta = b - a;
  const m = (a + b) / 2;
  trim(out, F, a, b, y + 0.063, y + 0.119, -0.035, 0.054);
  trim(out, F, a, b, y + 0.94, y + 1.015, -0.042, 0.066);
  for (const u of [a, b]) trim(out, F, u - 0.05, u + 0.05, y + 0.045, y + 1.01, -0.065, 0.066);
  if (lod < 1) return;
  const line = (i, j, h, k) => {
    quad4(
      out,
      'plaster',
      F.P(i, y + h - 0.022, 0.027),
      F.P(j, y + k - 0.022, 0.027),
      F.P(j, y + k + 0.022, 0.027),
      F.P(i, y + h + 0.022, 0.027),
      C.lime,
    );
    quad4(
      out,
      'plaster',
      F.P(j, y + k - 0.022, -0.025),
      F.P(i, y + h - 0.022, -0.025),
      F.P(i, y + h + 0.022, -0.025),
      F.P(j, y + k + 0.022, -0.025),
      C.lime,
    );
  };
  const l = a + 0.055,
    r = b - 0.055;
  if (pattern % 3 === 1) {
    line(l, m, 0.17, 0.92);
    line(m, r, 0.92, 0.17);
    line(l, m, 0.89, 0.15);
    line(m, r, 0.15, 0.89);
  } else {
    line(l, r, 0.17, 0.89);
    line(l, r, 0.89, 0.17);
  }
  if (lod >= 2) {
    const k = pattern % 2 === 0 ? 0.33 : 0.26;
    line(l, a + delta * k, 0.5, 0.92);
    line(l, a + delta * k, 0.5, 0.15);
    line(b - delta * k, r, 0.92, 0.5);
    line(b - delta * k, r, 0.15, 0.5);
  }
}
function hippedRoof(out, x0, x1, z0, z1, eave, ridge) {
  const nw = [x0, eave, z0],
    ne = [x1, eave, z0],
    se = [x1, eave, z1],
    sw = [x0, eave, z1];
  const end = Math.min(4.99, (x1 - x0) * 0.36),
    mid = (z0 + z1) * 0.5,
    a = [x0 + end, ridge, mid],
    b = [x1 - end, ridge, mid];
  quad4(out, 'slate', ne, nw, a, b, C.slate);
  quad4(out, 'slate', sw, se, b, a, C.slate);
  tri(out, 'slate', nw, sw, a, C.slate);
  tri(out, 'slate', se, ne, b, C.slate);
}

const front = 10.53,
  back = -0.11,
  edge = 14.54;
const n = -7.47,
  s = 6.57;
const fullShafts = [-6.795, -4.262, -1.66, 0.78, 3.31, 5.88];
const head = 6.933,
  deckY = 3.31,
  eave = 7.99;
const floorAt = (z) => site.walk.start + (z - site.walk.minZ) * site.walk.grade;
function primaryColumns(out, lod) {
  const x = 14.027,
    r = 0.342,
    count = [6, 8, 12, 18][lod],
    neck = head - 0.382;
  for (const z of fullShafts) {
    const y = floorAt(z);
    box(out, 'plaster', x - 0.435, x + 0.435, y, y + 0.09, z - 0.438, z + 0.438, C.stone);
    const divisions =
      lod < 2
        ? [
            [y + 0.088, r, r],
            [neck, r * 0.84, r * 0.84],
          ]
        : [
            [y + 0.085, r * 1.12, r * 1.12],
            [y + 0.127, r * 1.252, r * 1.252],
            [y + 0.168, r * 1.214, r * 1.214],
            [y + 0.217, r * 1.046, r * 1.046],
            [y + 0.251, r, r],
            [y + 2.6, r * 0.958, r * 0.958],
            [neck, r * 0.839, r * 0.839],
          ];
    lathe(out, 'plaster', [x, z], divisions, count, C.lime, { capTop: false });
    if (lod === 0) {
      box(out, 'plaster', x - 0.389, x + 0.405, neck, head, z - 0.516, z + 0.516, C.lime);
      continue;
    }
    lathe(
      out,
      'plaster',
      [x, z],
      [
        [neck, r * 0.84, r * 0.84],
        [head - 0.302, r * 0.9, r * 0.9],
        [head - 0.213, r * 1.15, r * 1.15],
      ],
      count,
      C.stone,
      { capTop: false },
    );
    box(
      out,
      'plaster',
      x - 0.386,
      x + 0.407,
      head - 0.231,
      head - 0.084,
      z - 0.518,
      z + 0.518,
      C.lime,
    );
    box(out, 'plaster', x - 0.412, x + 0.448, head - 0.084, head, z - 0.526, z + 0.526, C.stone);
    if (lod < 2) continue;
    for (const sign of [-1, 1]) {
      const v = z + sign * 0.371,
        Y = head - 0.248,
        turns = lod === 3 ? 21 : 12;
      const trace = (s, extra) => [
        x + 0.412,
        Y + (0.148 * (1 - s) + 0.041 + extra) * Math.sin(s * 7.55 + 1.32),
        v + sign * (0.148 * (1 - s) + 0.041 + extra) * Math.cos(s * 7.55 + 1.32),
      ];
      for (let i = 0; i < turns; i++) {
        const a = i / turns,
          b = (i + 1) / turns;
        const corners = [trace(a, -0.013), trace(b, -0.013), trace(b, 0.013), trace(a, 0.013)];
        quad4(out, 'plaster', ...corners, C.stone);
        quad4(out, 'plaster', ...corners.toReversed(), C.stone);
      }
    }
  }
}
function cornice(out, F, y, lod) {
  if (lod < 2) {
    trim(out, F, -0.05, F.length + 0.05, y, y + 0.758, -0.038, 0.168);
    return;
  }
  trim(out, F, -0.05, F.length + 0.05, y, y + 0.104, -0.03, 0.095);
  trim(out, F, -0.11, F.length + 0.11, y + 0.099, y + 0.254, -0.035, 0.162);
  fbox(out, 'plaster', F, -0.106, F.length + 0.106, y + 0.249, y + 0.531, -0.022, 0.149, C.panels);
  trim(out, F, -0.145, F.length + 0.145, y + 0.528, y + 0.64, -0.038, 0.242);
  trim(out, F, -0.174, F.length + 0.174, y + 0.634, y + 0.762, -0.035, 0.303);
  if (lod >= 2) {
    const k = Math.floor(F.length / 0.379);
    for (let i = 0; i < k; i++) {
      const u = ((i + 0.5) * F.length) / k;
      trim(out, F, u - 0.057, u + 0.057, y + 0.472, y + 0.552, 0.147, 0.216);
    }
  }
}
function frontHouse(out, lod) {
  const F = wallFace([front, s], [front, n]),
    centers = [0.111, 0.306, 0.502, 0.699, 0.889];
  facade(
    out,
    F,
    -0.81,
    7.228,
    [
      [
        0.543,
        2.89,
        centers.map((u, i) => [u * F.length, i === 2 ? 1.29 : 1.12, i === 2 ? 'door' : 'sash']),
      ],
      [
        deckY + 0.228,
        6.93,
        centers.map((u, i) => [u * F.length, i === 2 ? 1.26 : 1.1, i === 2 ? 'white' : 'sash']),
      ],
    ],
    lod,
    C.brick,
  );
  for (const F of [wallFace([front, n], [back, n]), wallFace([back, s], [front, s])]) {
    brickWall(
      out,
      F,
      -1.07,
      7.23,
      [
        { lo: 0.595, hi: 2.88, centres: [2.13, 5.27, 8.39], width: 1.12 },
        { lo: deckY + 0.49, hi: 6.94, centres: [2.13, 5.27, 8.39], width: 1.12 },
      ],
      lod,
      C.brick,
    );
  }
  for (const F of [
    wallFace([back, n], [back, s]),
    wallFace([edge, s], [edge, n]),
    wallFace([edge, n], [back, n]),
    wallFace([back, s], [edge, s]),
  ])
    cornice(out, F, eave - 0.752, lod);
  for (const F of [wallFace([back, n], [back, -4.95]), wallFace([back, 5.87], [back, s])])
    face(out, F, 0, F.length, -0.88, 7.238, C.brickShade);
  // Between them the rear wall shows above the flat roof of the link.
  const overLink = wallFace([back, -4.95], [back, 5.87]);
  face(out, overLink, 0, overLink.length, 5.3, 7.238, C.brickShade);
  box(out, 'plaster', front, edge, head, eave - 0.06, n, s, C.panels, true);
  hippedRoof(out, back - 0.208, edge + 0.294, n - 0.292, s + 0.27, eave, 10.51);
  for (const [i, x] of [3.91, 10.22].entries()) {
    const z = i === 0 ? -0.67 : -0.39,
      y = 11.61 - i * 0.52;
    box(out, 'brick', x - 0.49, x + 0.49, 9.2, y, z - 0.475, z + 0.47, C.brickShade);
    if (lod > 0)
      box(out, 'brick', x - 0.554, x + 0.554, y - 0.127, y + 0.031, z - 0.521, z + 0.533, C.brick);
  }
  const y0 = floorAt(n),
    y1 = floorAt(s);
  quad4(out, 'paving', [front, y0, n], [front, y1, s], [edge, y1, s], [edge, y0, n], C.porch);
  quad4(out, 'paving', [edge, -0.2, s], [edge, -0.2, n], [edge, y0, n], [edge, y1, s], C.porch);
  const doorZ = F.P(F.length * 0.502, 0, 0)[2];
  for (let i = 0; i < 3; i++) {
    const x = front + (0.69 - i * 0.211),
      y = floorAt(doorZ) + (i + 1) * 0.166;
    box(out, 'paving', x - 0.212, x, y - 0.17, y, doorZ - 0.736, doorZ + 0.736, C.porch);
  }
  const porch = 13.65;
  box(out, 'slate', front, porch, deckY - 0.251, deckY, n, s, C.shallowRoof, true);
  const R = wallFace([porch, s], [porch, n]);
  trim(out, R, 0, R.length, deckY - 0.29, deckY - 0.03, -0.03, 0.138);
  for (let i = 0; i < 6; i++)
    fret(out, R, (i * R.length) / 6, ((i + 1) * R.length) / 6, deckY + 0.012, lod, i);
  primaryColumns(out, lod);
}
function archedWall(out, F, bottom, spring, cap, centers, r, lod, { window = false } = {}) {
  if (lod === 0 && window) {
    face(out, F, 0, F.length, bottom, cap, C.brickShade);
    return;
  }
  const divisions = [5, 7, 10, 16][lod],
    m = window ? 'plaster' : 'brick',
    tint = window ? C.lime : C.brickShade;
  let offset = 0;
  for (const center of centers) {
    const left = center - r,
      right = center + r;
    face(out, F, offset, left, bottom, cap, C.brickShade);
    face(out, F, left, right, cap - 0.084, cap, C.brickShade);
    if (window) {
      pane(out, F, left + 0.019, right - 0.018, bottom + 0.044, spring + 0.012, lod, false);
      trim(out, F, left - 0.076, left + 0.047, bottom, spring, -0.118, 0.126);
      trim(out, F, right - 0.047, right + 0.076, bottom, spring, -0.118, 0.126);
    }
    const arc = (radius, theta, depth) =>
      F.P(center + radius * Math.cos(theta), spring + radius * Math.sin(theta), depth);
    for (let i = 0; i < divisions; i++) {
      const a = ((i + 1) * Math.PI) / divisions,
        b = (i * Math.PI) / divisions;
      const p = arc(r, a, 0),
        q = arc(r, b, 0);
      quad4(out, 'brick', p, q, [q[0], cap - 0.082, q[2]], [p[0], cap - 0.082, p[2]], C.brickShade);
      quad4(
        out,
        m,
        arc(r, a, 0.018),
        arc(r, b, 0.018),
        arc(r + 0.095, b, 0.018),
        arc(r + 0.095, a, 0.018),
        tint,
      );
      if (window) {
        const pane = [F.P(center, spring, -0.108), arc(r, b, -0.108), arc(r, a, -0.108)];
        out.addTriangle(
          'glass',
          'arched-glass',
          pane,
          [F.normal[0], 0, F.normal[1]],
          [
            [0.52, 0.18],
            [0.17, 0.47],
            [0.63, 0.7],
          ],
          C.glass,
        );
        if (lod >= 2)
          quad4(
            out,
            'plaster',
            arc(r * 0.22, a - 0.018, -0.094),
            arc(r, a - 0.018, -0.094),
            arc(r, a + 0.018, -0.094),
            arc(r * 0.22, a + 0.018, -0.094),
            C.stone,
          );
      } else {
        quad4(
          out,
          'brick',
          arc(r, b, 0.003),
          arc(r, a, 0.003),
          arc(r, a, -0.355),
          arc(r, b, -0.355),
          C.brickShade,
        );
      }
    }
    if (!window) {
      // The opening reveals a distinctly inset brick backing and jambs.
      face(out, F, left, right, bottom, spring + r + 0.04, rgb('493329'), -0.383);
      for (const x of [left, right]) {
        const [u, v] = x === left ? [0.002, -0.383] : [-0.383, 0.002];
        quad4(
          out,
          'brick',
          F.P(x, bottom, u),
          F.P(x, bottom, v),
          F.P(x, spring, v),
          F.P(x, spring, u),
          C.brickShade,
        );
      }
    }
    offset = right;
  }
  face(out, F, offset, F.length, bottom, cap, C.brickShade);
}
function rearWing(out, lod) {
  const r = -16.4,
    k = -7.78,
    a = -4.91,
    b = 5.935,
    base = -0.66,
    top = 6.14,
    e = 6.64;
  for (const F of [wallFace([k, a], [r, a]), wallFace([r, b], [k, b]), wallFace([r, a], [r, b])]) {
    brickWall(
      out,
      F,
      base,
      top,
      [
        {
          lo: 0.47,
          hi: 2.63,
          centres: [F.length * 0.207, F.length * 0.502, F.length * 0.808],
          width: 1.06,
        },
        {
          lo: 3.56,
          hi: 5.92,
          centres: [F.length * 0.207, F.length * 0.502, F.length * 0.808],
          width: 1.04,
        },
      ],
      lod,
      C.brickShade,
    );
    cornice(out, F, e - 0.759, lod);
  }
  const linkSide = wallFace([k, b], [k, a]);
  face(out, linkSide, 0, linkSide.length, 5.24, top, C.brickShade);
  cornice(out, linkSide, e - 0.759, lod);
  hippedRoof(out, r - 0.177, k + 0.173, a - 0.21, b + 0.21, e, 8.32);
  const link = wallFace([k, b], [back, b]);
  const opposite = wallFace([back, a], [k, a]);
  face(out, opposite, 0, opposite.length, base, 5.53, C.brickShade);
  const centers = [1.55, 3.84, 6.08];
  archedWall(out, link, base, 0.73, 1.69, centers, 0.65, lod);
  archedWall(out, link, 1.7, 3.5, 4.87, centers, 0.802, lod, { window: true });
  face(out, link, 0, link.length, 4.87, 5.3, C.brickShade);
  trim(out, link, 0, link.length, 1.69, 1.78, -0.04, 0.162);
  trim(out, link, 0, link.length, 4.73, 4.89, -0.035, 0.19);
  box(
    out,
    'slate',
    k - 0.034,
    back + 0.029,
    5.23,
    5.534,
    a - 0.143,
    b + 0.171,
    C.shallowRoof,
    true,
  );
  for (let i = 0; i < 4; i++)
    fret(out, link, (i * link.length) / 4, ((i + 1) * link.length) / 4, 5.524, lod, i);
}
function build(out, lod) {
  const target = wrapped(out);
  frontHouse(target, lod);
  rearWing(target, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'] });
export const buildMaster = buildCloseup;
