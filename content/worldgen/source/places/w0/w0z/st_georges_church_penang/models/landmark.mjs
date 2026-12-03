import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};

const { axis, front, dim, apse, porch, steeple } = site;
const { rear, facade, sideA: a, sideB: b, center } = dim;
const floor = porch.floor,
  wallTop = 9.82;
const white = rgb('e1ddce'),
  light = rgb('e8e4d7'),
  shade = rgb('c6c4b7');
const stone = rgb('858582'),
  gray = rgb('92928a'),
  wood = rgb('654639');
const plaster = rgb('d6d3c7'),
  slate = rgb('7e5c51'),
  black = rgb('292c2b'),
  gold = rgb('c6b78c');
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(XZ(a), XZ(b));
const tint = (c, s) => c.map((x) => x * s);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const prism = (out, slot, plan, y0, y1, color) => extrude(out, slot, plan.map(XZ), y0, y1, color);
const box = (out, slot, u0, u1, v0, v1, y0, y1, c) =>
  prism(out, slot, rect(u0, u1, v0, v1), y0, y1, c);
const relief = (out, slot, f, m, y, w, h, d, c, d0 = 0.007) =>
  fbox(out, slot, f, m - w * 0.5, m + w * 0.5, y, y + h, d0, d, c);

function roundStack(out, slot, u, v, rows, n, color) {
  const loops = rows.map(([y, r]) =>
    outwardRing(
      Array.from({ length: n }, (_, i) => {
        const a = (Math.PI * 2 * i) / n;
        return XZ([u + r * Math.cos(a), v + r * Math.sin(a)]);
      }),
    ).map(([x, z]) => [x, y, z]),
  );
  for (let j = 1; j < loops.length; j++) {
    const p = loops[j - 1],
      q = loops[j];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, slot, p[i], p[k], q[k], q[i], tint(color, 0.98 + 0.042 * Math.cos(i * 1.56)));
    }
  }
  fan(out, slot, loops.at(-1), color);
  fan(out, slot, loops[0].toReversed(), color);
}

function plasterRoundel(out, f, m, y, r, level) {
  const n = level < 2 ? 12 : 28;
  const P = (angle, rad, dep) => f.P(m + rad * Math.cos(angle), y + rad * Math.sin(angle), dep);
  fan(
    out,
    'lime',
    Array.from({ length: n }, (_, i) => P((i * Math.PI * 2) / n, r, 0.047)),
    tint(shade, 1.02),
  );
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    quad4(
      out,
      'pale',
      P(a, r + 0.081, 0.112),
      P(b, r + 0.081, 0.112),
      P(b, r, 0.112),
      P(a, r, 0.112),
      light,
    );
  }
}

function column(out, u, v, bottom, top, r, level, stoneBase = true) {
  if (stoneBase)
    box(
      out,
      'base',
      u - r * 1.38,
      u + r * 1.38,
      v - r * 1.38,
      v + r * 1.38,
      bottom - 0.01,
      bottom + 0.61,
      stone,
    );
  const root = bottom + (stoneBase ? 0.61 : 0),
    span = top - root;
  const rows =
    level === 0
      ? [
          [root, r * 1.17],
          [root + span * 0.88, r * 0.78],
          [top, r],
        ]
      : [
          [root, r * 1.3],
          [root + 0.12, r * 1.3],
          [root + 0.2, r],
          [root + 0.67, r * 0.968],
          [root + span * 0.86, r * 0.803],
          [top - 0.31, r * 0.837],
          [top - 0.2, r * 1.05],
          [top - 0.1, r * 1.16],
          [top, r * 1.16],
        ];
  roundStack(out, 'pale', u, v, rows, [5, 8, 14, 22][level], white);
  if (level > 0)
    box(
      out,
      'pale',
      u - r * 1.13,
      u + r * 1.13,
      v - r * 1.13,
      v + r * 1.13,
      top - 0.07,
      top + 0.086,
      light,
    );
}

function window(out, f, m, y, w, h, level, closed = true) {
  opening(out, f, m, y, w, h, {
    head: 'round',
    d: 0.033,
    glassSlot: closed ? 'wood' : 'inset',
    glass: closed ? shade : black,
    frameSlot: 'lime',
    frame: white,
    frameWidth: level === 0 ? 0 : 0.135,
    frameDepth: 0.178,
    sill: level > 0,
  });
  if (level < 2 || !closed) return;
  relief(out, 'wood', f, m, y, 0.048, h - 0.11, 0.051, tint(shade, 0.85));
  const top = y + h - w * 0.5;
  const n = level === 2 ? 9 : 17;
  for (let j = 0; j < n; j++) {
    const y0 = y + 0.12 + ((top - y - 0.15) * j) / n;
    quad4(
      out,
      'wood',
      f.P(m - w * 0.467, y0, 0.061),
      f.P(m + w * 0.467, y0, 0.061),
      f.P(m + w * 0.467, y0 + 0.033, 0.061),
      f.P(m - w * 0.467, y0 + 0.033, 0.061),
      tint(shade, 0.89 + 0.06 * Math.cos(j * 0.52)),
    );
  }
}

function sideEntry(out, f, m, level) {
  opening(out, f, m, 0.94, 1.71, 3.2, {
    head: 'round',
    d: 0.142,
    glassSlot: 'wood',
    glass: wood,
    frameSlot: 'lime',
    frame: light,
    frameWidth: level === 0 ? 0 : 0.123,
    frameDepth: 0.171,
    sill: false,
  });
  if (level < 1) return;
  fbox(out, 'base', f, m - 1.5, m + 1.5, 0.16, 0.96, 0, 0.99, gray);
  fbox(out, 'base', f, m - 1.5, m + 1.5, 0.18, 0.45, 0.96, 1.46, gray);
  fbox(out, 'base', f, m - 1.5, m + 1.5, 0.43, 0.73, 0.96, 1.18, tint(gray, 1.05));
  for (const s of [-1, 1]) {
    const [x, , z] = f.P(m + s * 1.085, 0, 0.66);
    const u = x * axis[0] + z * axis[1],
      v = x * front[0] + z * front[1];
    column(out, u, v, 0.95, 5.1, 0.21, Math.min(level, 2), false);
  }
  fbox(out, 'pale', f, m - 1.54, m + 1.54, 5.06, 5.33, -0.02, 1.02, white, { bottom: true });
  const a = f.P(m - 1.53, 5.32, 1.02),
    b = f.P(m + 1.53, 5.32, 1.02),
    c = f.P(m, 6.23, 1.02);
  tri(out, 'lime', a, b, c, white);
  quad4(out, 'pale', a, c, f.P(m, 6.23, -0.08), f.P(m - 1.53, 5.32, -0.08), light);
  quad4(out, 'pale', c, b, f.P(m + 1.53, 5.32, -0.08), f.P(m, 6.23, -0.08), white);
}

function lowerChurch(out, level) {
  const u = porch.base;
  box(out, 'lime', rear, u, a, b, -0.39, wallTop, white);
  box(out, 'base', rear - 0.067, u + 0.025, a - 0.075, b + 0.075, -0.44, 1.11, stone);
  box(out, 'pale', rear - 0.105, u + 0.045, a - 0.115, b + 0.115, 1.09, 1.24, gray);
  for (const [y0, y1, over, c] of [
    [9.2, 9.34, 0.13, shade],
    [9.34, 9.55, 0.2, white],
    [9.53, 9.7, 0.31, light],
    [9.69, 9.88, 0.24, plaster],
  ]) {
    box(out, 'lime', rear - over, u + 0.1, a - over, b + over, y0, y1, c);
  }
  const back = F([rear, a], [rear, b]),
    fore = F([u, b], [u, a]);
  for (const [side, f] of [F([rear, b], [u, b]), F([u, a], [rear, a])].entries()) {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const dx = f.length / n,
        m = (i + 0.51) * dx;
      if (side === 0 && i === 5) {
        sideEntry(out, f, m, level);
        continue;
      }
      window(out, f, m, 2.15, 1.85, 4.79, level === 1 && i % 2 ? 0 : level);
      if (level === 0) continue;
      const x = (i + 0.04) * dx;
      relief(out, 'lime', f, x, 1.21, 0.45, 7.89, 0.14, light);
      relief(out, 'lime', f, x, 1.17, 0.63, 0.24, 0.204, white);
      relief(out, 'lime', f, x, 8.95, 0.56, 0.21, 0.213, plaster);
      if (level > 1) {
        relief(out, 'lime', f, m, 7.35, 2.28, 0.113, 0.15, light);
        relief(out, 'lime', f, m, 7.49, 1.93, 0.321, 0.093, plaster);
      }
    }
  }
  for (const i of [-1, 1])
    window(out, back, back.length * (0.5 + i * 0.33), 2.53, 1.41, 3.74, Math.min(level, 2));
  const ex = floor + 0.016;
  opening(out, fore, fore.length * 0.5, ex, 2.37, 4.44, {
    head: 'round',
    d: 0.137,
    glassSlot: 'wood',
    glass: wood,
    frameSlot: 'pale',
    frame: light,
    frameWidth: level < 1 ? 0 : 0.169,
    frameDepth: 0.221,
    sill: false,
  });
  if (level > 0) {
    for (const d of [-1, 1]) {
      const m = fore.length * (0.5 + d * 0.333);
      opening(out, fore, m, floor + 0.08, 1.99, 4.44, {
        head: 'round',
        d: 0.028,
        glassSlot: 'lime',
        glass: tint(white, 0.96),
        frameSlot: 'lime',
        frame: light,
        frameWidth: 0.151,
        frameDepth: 0.143,
        sill: false,
      });
      relief(out, 'wood', fore, m, 6.92, 1.87, 0.55, 0.061, shade);
    }
  }
  prism(out, 'lime', apse, -0.32, 6.76, plaster);
  prism(out, 'base', apse, -0.4, 1.11, stone);
  if (level > 0) {
    const rim = apse.map(([x, z]) => [x - 0.1, z + (z - center) * 0.024]);
    prism(out, 'lime', rim, 6.7, 6.91, white);
    prism(out, 'tile', rim, 6.89, 7.03, slate);
  }
}

function pediment(out, level) {
  const p = facade + 0.16;
  const eave = 10.02,
    peak = 12.8;
  const f = F([p, b + 0.17], [p, a - 0.17]),
    m = f.length * 0.5;
  const frontY = eave;
  tri(out, 'lime', f.P(0, frontY, 0.02), f.P(f.length, frontY, 0.02), f.P(m, peak, 0.02), white);
  const P = (u, y, d) => f.P(u, y, d);
  for (const index of [0, 1]) {
    const end = index === 0 ? 0 : f.length;
    const span = index === 0 ? 1 : -1;
    const pts = [
      P(end, frontY - 0.05, 0.171),
      P(end + span * 0.61, frontY - 0.05, 0.171),
      P(m, peak - 0.14, 0.171),
      P(m, peak + 0.14, 0.171),
    ];
    if (index === 1) pts.reverse();
    quad4(out, 'pale', ...pts, light);
  }
  if (level > 0) plasterRoundel(out, f, m, 11.08, 0.67, level);
}

function portico(out, level) {
  const edge = facade;
  const underside = outwardRing(rect(porch.base - 0.1, edge + 0.089, a - 0.074, b + 0.074).map(XZ));
  fan(
    out,
    'lime',
    underside.toReversed().map(([x, z]) => [x, 8.628, z]),
    tint(white, 0.9),
  );
  box(out, 'lime', porch.base - 0.09, edge + 0.086, a - 0.071, b + 0.071, 8.63, 10.05, white);
  box(out, 'base', porch.base - 0.04, edge + 0.31, a - 0.12, b + 0.12, -0.42, floor, stone);
  for (const [part, h] of [
    [1.04, 0.61],
    [0.68, 0.79],
    [0.38, 0.97],
  ]) {
    box(out, 'base', edge + 0.18, edge + part, center - 3.06, center + 3.06, 0.38, h, gray);
  }
  const sep = (b - a - 2.12) / 3;
  for (let i = 0; i < 4; i++) {
    const v = a + 1.06 + i * sep;
    for (const d of [-0.48, 0.48]) column(out, edge - 0.4, v + d, floor, 8.66, 0.345, level);
  }
  if (level > 0) {
    column(out, edge - 3.76, a + 0.52, floor, 8.66, 0.343, level === 1 ? 0 : 2);
    column(out, edge - 3.76, b - 0.52, floor, 8.66, 0.343, level === 1 ? 0 : 2);
  }
  for (const [y0, y1, over, c] of [
    [8.65, 8.89, 0.095, white],
    [8.89, 9.21, 0.18, plaster],
    [9.2, 9.53, 0.237, white],
    [9.53, 9.76, 0.32, shade],
    [9.76, 10.02, 0.39, light],
  ]) {
    if (level === 0 && y1 < 9.2) continue;
    box(out, 'lime', porch.base - 0.05, edge + over, a - over, b + over, y0, y1, c);
  }
  if (level > 1) {
    const f = F([edge + 0.246, b], [edge + 0.246, a]);
    const n = Math.floor(f.length / 0.48);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.55) * f.length) / n;
      relief(out, 'pale', f, x, 9.51, 0.163, 0.131, 0.081, white);
    }
    for (let i = 0; i < 8; i++) {
      plasterRoundel(out, f, ((i + 0.55) * f.length) / 8, 9.3, 0.115, 1);
    }
  }
  pediment(out, level);
}

function clayRoof(out, level) {
  const eave = 9.98,
    peak = 12.8;
  const t = facade + 0.15,
    h = rear + 6.62;
  const A = W(t, eave, a - 0.22),
    B = W(t, eave, b + 0.22),
    C = W(rear - 0.27, eave, b + 0.22),
    D = W(rear - 0.27, eave, a - 0.22);
  const P = W(t, peak, center),
    Q = W(h, peak, center);
  quad4(out, 'tile', A, D, Q, P, slate);
  quad4(out, 'tile', B, P, Q, C, tint(slate, 0.93));
  tri(out, 'tile', D, C, Q, tint(slate, 0.87));
  if (level < 1) return;
  for (const z of [a, b]) {
    const f = z === b ? F([rear, z], [porch.base - 0.02, z]) : F([porch.base - 0.02, z], [rear, z]);
    fbox(out, 'lime', f, 0, f.length, 9.86, 10.18, 0.042, 0.19, white);
    if (level > 1)
      for (let i = 0; i < 24; i++)
        relief(out, 'lime', f, ((i + 0.5) * f.length) / 24, 10.14, 0.25, 0.16, 0.15, plaster);
  }
}

function steepleRoof(out, level) {
  const [u, v] = steeple,
    x0 = u - 2.86,
    x1 = u + 2.86,
    z0 = v - 2.86,
    z1 = v + 2.86;
  const top = 15.72;
  box(out, 'lime', x0, x1, z0, z1, 10.66, top, white);
  box(out, 'lime', x0 - 0.08, x1 + 0.08, z0 - 0.08, z1 + 0.08, 14.98, 15.18, plaster);
  box(out, 'pale', x0 - 0.23, x1 + 0.23, z0 - 0.23, z1 + 0.23, 15.14, 15.47, light);
  box(out, 'lime', x0 - 0.31, x1 + 0.31, z0 - 0.31, z1 + 0.31, 15.46, 15.72, white);
  if (level > 0) {
    for (const f of [
      F([x1, z1], [x1, z0]),
      F([x0, z0], [x0, z1]),
      F([x1, z0], [x0, z0]),
      F([x0, z1], [x1, z1]),
    ]) {
      opening(out, f, f.length * 0.5, 13.16, 1.47, 2.0, {
        head: 'round',
        glassSlot: 'lime',
        glass: shade,
        frameSlot: 'lime',
        frame: light,
        frameWidth: 0.113,
        frameDepth: 0.165,
        d: 0.029,
        sill: false,
      });
      if (level > 1) {
        for (let k = 0; k < 11; k++)
          relief(out, 'pale', f, ((k + 0.5) * f.length) / 11, 15.05, 0.126, 0.081, 0.26, plaster);
      }
    }
    for (const x of [x0 + 0.11, x1 - 0.11])
      for (const z of [z0 + 0.11, z1 - 0.11])
        roundStack(
          out,
          'pale',
          x,
          z,
          [
            [top - 0.1, 0.18],
            [top + 0.16, 0.18],
            [top + 0.28, 0.27],
            [top + 0.48, 0.093],
            [top + 0.64, 0.026],
          ],
          level === 1 ? 5 : 10,
          plaster,
        );
  }
  const tip = 30.41,
    rad = 2.44;
  const r = (y) => rad + ((y - top) * (0.064 - rad)) / (tip - top);
  const oct = (y) => [
    [u + r(y), v - r(y) * 0.42],
    [u + r(y), v + r(y) * 0.42],
    [u + r(y) * 0.42, v + r(y)],
    [u - r(y) * 0.42, v + r(y)],
    [u - r(y), v + r(y) * 0.42],
    [u - r(y), v - r(y) * 0.42],
    [u - r(y) * 0.42, v - r(y)],
    [u + r(y) * 0.42, v - r(y)],
  ];
  const loop = (y) => outwardRing(oct(y).map(XZ)).map(([x, z]) => [x, y, z]);
  const low = loop(top),
    high = loop(tip);
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(
      out,
      'pale',
      low[i],
      low[j],
      high[j],
      high[i],
      tint(plaster, 0.976 + 0.044 * Math.cos(i * 1.51)),
    );
  }
  fan(out, 'pale', high, white);
  const clockHeight = 17.75,
    n = level === 0 ? 8 : level === 1 ? 14 : 32,
    radius = 0.68;
  const P = (y, z, d) => W(u + r(y) + d, y, z);
  const C = (theta, k, d) => P(clockHeight + k * Math.sin(theta), v - k * Math.cos(theta), d);
  const face = (k, d) => Array.from({ length: n }, (_, i) => C((i * Math.PI * 2) / n, k, d));
  fan(out, 'pale', face(radius + 0.113, 0.083), tint(gray, 0.9));
  fan(out, 'inset', face(radius, 0.103), black);
  if (level > 0) {
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      const a = C(t - 0.059, radius * 0.78, 0.126),
        b = C(t - 0.055, radius * 0.96, 0.126);
      const c = C(t + 0.055, radius * 0.96, 0.126),
        d = C(t + 0.059, radius * 0.78, 0.126);
      quad4(out, 'inset', a, b, c, d, gold);
    }
    for (const [angle, scale] of [
      [4.27, 0.58],
      [0.54, 0.47],
    ]) {
      const m = (angle * Math.PI) / 3;
      const a = C(m - 0.26, 0.064, 0.14),
        b = C(m - 0.05, scale, 0.14),
        c = C(m + 0.075, scale, 0.14),
        d = C(m + 0.26, 0.064, 0.14);
      quad4(out, 'inset', a, b, c, d, gold);
    }
  }
  roundStack(
    out,
    'metal',
    u,
    v,
    [
      [tip - 0.02, 0.12],
      [tip + 0.19, 0.21],
      [tip + 0.37, 0.085],
      [tip + 1.03, 0.038],
    ],
    level < 2 ? 5 : 10,
    tint(gray, 0.75),
  );
  if (level > 0) {
    box(
      out,
      'metal',
      u - 0.038,
      u + 0.038,
      v - 0.33,
      v + 0.33,
      tip + 0.76,
      tip + 0.814,
      tint(gray, 0.75),
    );
    box(
      out,
      'metal',
      u - 0.32,
      u + 0.32,
      v - 0.037,
      v + 0.037,
      tip + 0.77,
      tip + 0.823,
      tint(gray, 0.75),
    );
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  lowerChurch(out, level);
  portico(out, level);
  clayRoof(out, level);
  steepleRoof(out, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
