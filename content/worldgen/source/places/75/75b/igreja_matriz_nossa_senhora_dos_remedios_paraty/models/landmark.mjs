import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.92 },
};
const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const white = rgb('e2dccb'),
  warm = rgb('b07d55'),
  paint = rgb('465c52'),
  iron = rgb('3b4945'),
  dark = rgb('46403a'),
  earth = rgb('8b7d6e'),
  clay = rgb('93654f'),
  pale = rgb('c5a37d');
const tone = (c, n) => c.map((v) => Math.max(0, Math.min(1, v + n)));
const block = (out, slot, u0, u1, v0, v1, y, h, c) =>
  extrude(out, slot, outwardRing(rect(u0, u1, v0, v1).map(X)), y, h, c);
function panel(out, slot, f, x0, x1, y0, y1, d, c) {
  if (x1 - x0 < 0.0005 || y1 - y0 < 0.0005) return;
  quad4(out, slot, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
}
function trimBand(out, f, x0, x1, y0, y1, d0, d1, col, tier) {
  if (tier === 0) panel(out, 'trim', f, x0, x1, y0, y1, d1, col);
  else fbox(out, 'trim', f, x0, x1, y0, y1, d0, d1, col, { bottom: true });
}
function top(out, slot, points, color) {
  const p = points.map((v) => P(...v));
  const area = p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[2] - a[2] * b[0];
  }, 0);
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b] = area < 0 ? [i, i + 1] : [i + 1, i];
    tri(out, slot, p[0], p[a], p[b], color);
  }
}
function ellipticalInset(
  out,
  f,
  x,
  y,
  rx,
  ry,
  tier,
  { backing = dark, edge = pale, depth = 0.201, bars = true } = {},
) {
  const samples = tier > 1 ? 24 : tier === 1 ? 16 : 10;
  const point = (angle, k, d) =>
    f.P(x + Math.cos(angle) * (rx + k), y + Math.sin(angle) * (ry + k), d);
  for (let i = 0; i < samples; i++) {
    const t0 = (i * 2 * Math.PI) / samples,
      t1 = ((i + 1) * 2 * Math.PI) / samples;
    tri(out, 'recess', f.P(x, y, 0.041), point(t0, 0, 0.041), point(t1, 0, 0.041), backing);
    quad4(
      out,
      'trim',
      point(t0, 0, 0.044),
      point(t0, 0, depth),
      point(t1, 0, depth),
      point(t1, 0, 0.044),
      tone(edge, -0.066),
    );
    quad4(
      out,
      'trim',
      point(t0, 0, depth),
      point(t0, 0.192, depth),
      point(t1, 0.192, depth),
      point(t1, 0, depth),
      edge,
    );
  }
  if (tier > 0 && bars) {
    for (const a of [-0.354, -0.173, 0, 0.174, 0.354]) {
      const p = (rx * a) / 0.746;
      const height = ry * Math.sqrt(1 - (p / rx) * (p / rx));
      beam(
        out,
        'metal',
        f.P(x + p, y - height + 0.043, 0.107),
        f.P(x + p, y + height - 0.043, 0.107),
        0.021,
        0.024,
        iron,
      );
    }
    for (const b of [-0.419, 0.42]) {
      const q = (ry * b) / 1.343;
      const width = rx * Math.sqrt(1 - (q / ry) * (q / ry));
      beam(
        out,
        'metal',
        f.P(x - width + 0.041, y + q, 0.128),
        f.P(x + width - 0.041, y + q, 0.128),
        0.019,
        0.024,
        iron,
      );
    }
  }
}
function shutters(out, f, door, tier) {
  const { x, w, y, h, type } = door;
  const a = x - w * 0.5,
    b = x + w * 0.5,
    z = y + h,
    d = type === 'portal' ? -0.368 : -0.259;
  panel(out, 'wood', f, a, b, y, z, d, paint);
  panel(out, 'wood', f, x - 0.014, x + 0.014, y + 0.026, z - 0.026, d + 0.006, tone(paint, -0.107));
  quad4(out, 'trim', f.P(a, y, 0), f.P(a, y, d), f.P(a, z, d), f.P(a, z, 0), tone(pale, -0.053));
  quad4(out, 'trim', f.P(b, y, d), f.P(b, y, 0), f.P(b, z, 0), f.P(b, z, d), tone(pale, -0.053));
  quad4(out, 'trim', f.P(a, z, d), f.P(b, z, d), f.P(b, z, 0), f.P(a, z, 0), warm);
  quad4(out, 'trim', f.P(a, y, 0), f.P(b, y, 0), f.P(b, y, d), f.P(a, y, d), pale);
  const t = type === 'portal' ? 0.308 : 0.246;
  for (const [p, q] of [
    [a - t, a],
    [b, b + t],
  ])
    trimBand(out, f, p, q, y - 0.073, z + 0.143, -0.033, 0.143, warm, tier);
  trimBand(out, f, a - t - 0.052, b + t + 0.052, z - 0.029, z + 0.261, -0.033, 0.212, pale, tier);
  trimBand(out, f, a - t - 0.163, b + t + 0.163, z + 0.207, z + 0.389, -0.051, 0.364, warm, tier);
  trimBand(out, f, a - t + 0.037, b + t - 0.037, y - 0.087, y + 0.024, -0.034, 0.116, pale, tier);
  if (tier > 1) {
    trimBand(
      out,
      f,
      a - t - 0.103,
      b + t + 0.103,
      z + 0.375,
      z + 0.512,
      -0.021,
      0.422,
      tone(warm, 0.024),
      tier,
    );
    for (const c of [a - t, b + t])
      trimBand(
        out,
        f,
        c - 0.041,
        c + 0.041,
        y + 0.154,
        z + 0.088,
        -0.001,
        0.168,
        tone(pale, 0.034),
        tier,
      );
    for (const off of [-0.31, -0.245, 0.245, 0.31]) {
      const u = x + w * off;
      panel(
        out,
        'wood',
        f,
        u - 0.01,
        u + 0.01,
        y + 0.22,
        z - 0.149,
        d + 0.011,
        tone(paint, off * Math.sign(off) * 0.063),
      );
    }
    if (type === 'portal')
      for (const u of [x - 0.18, x + 0.18])
        fbox(
          out,
          'metal',
          f,
          u - 0.021,
          u + 0.021,
          y + 1.28,
          y + 1.391,
          d + 0.005,
          d + 0.039,
          iron,
        );
  }
}
function rail(out, f, x, y, w, tier) {
  const l = x - w * 0.5 - 0.035,
    r = x + w * 0.5 + 0.035,
    d = 0.641;
  trimBand(out, f, l - 0.095, r + 0.098, y - 0.176, y + 0.022, -0.027, d + 0.046, pale, tier);
  for (const h of [y + 0.127, y + 1.069]) {
    if (tier < 2) panel(out, 'metal', f, l, r, h, h + 0.048, d, iron);
    else {
      fbox(out, 'metal', f, l, r, h, h + 0.048, d - 0.022, d + 0.018, iron, { bottom: true });
      for (const side of [l, r])
        fbox(out, 'metal', f, side - 0.023, side + 0.023, h, h + 0.048, 0.061, d, iron);
    }
  }
  const n = tier > 1 ? 10 : tier === 1 ? 7 : 4;
  for (let i = 0; i <= n; i++) {
    const x = l + ((r - l) * i) / n,
      t = i === 0 || i === n ? 0.035 : 0.018;
    if (tier < 2) panel(out, 'metal', f, x - t, x + t, y + 0.116, y + 1.131, d + 0.006, iron);
    else fbox(out, 'metal', f, x - t, x + t, y + 0.09, y + 1.136, d - 0.018, d + 0.019, iron);
    if (tier > 2 && i > 0 && i < n) {
      const w = ((r - l) / n) * 0.214;
      beam(
        out,
        'metal',
        f.P(x - w, y + 0.478, d + 0.013),
        f.P(x + w, y + 0.646, d + 0.013),
        0.017,
        0.014,
        iron,
      );
      beam(
        out,
        'metal',
        f.P(x + w, y + 0.478, d + 0.016),
        f.P(x - w, y + 0.646, d + 0.016),
        0.017,
        0.014,
        iron,
      );
    }
  }
}
function pilaster(out, f, x, y, h, tier, w) {
  trimBand(out, f, x - w * 0.5, x + w * 0.5, y + 0.038, h - 0.294, -0.026, 0.159, warm, tier);
  trimBand(
    out,
    f,
    x - w * 0.66,
    x + w * 0.66,
    y - 0.028,
    y + 0.504,
    -0.074,
    0.268,
    tone(warm, -0.05),
    tier,
  );
  trimBand(out, f, x - w * 0.61, x + w * 0.61, y + 0.48, y + 0.735, -0.041, 0.212, pale, tier);
  trimBand(out, f, x - w * 0.61, x + w * 0.61, h - 0.409, h - 0.139, -0.051, 0.278, pale, tier);
  trimBand(
    out,
    f,
    x - w * 0.675,
    x + w * 0.675,
    h - 0.139,
    h - 0.048,
    -0.051,
    0.347,
    tone(warm, -0.041),
    tier,
  );
  if (tier > 1) {
    const n = Math.floor((h - y - 1.4) / 0.711);
    for (let i = 0; i < n; i++) {
      const a = y + 0.744 + i * 0.711;
      panel(
        out,
        'trim',
        f,
        x - w * 0.483,
        x + w * 0.483,
        a,
        a + 0.694,
        0.162,
        tone(warm, (((i * 7) % 8) - 3.5) * 0.02),
      );
    }
  }
}
function cornice(out, f, y, tier, a = 0, b = f.length) {
  trimBand(out, f, a, b, y - 0.663, y - 0.455, -0.062, 0.317, warm, tier);
  trimBand(out, f, a - 0.076, b + 0.077, y - 0.461, y - 0.228, -0.074, 0.487, pale, tier);
  trimBand(
    out,
    f,
    a - 0.102,
    b + 0.103,
    y - 0.228,
    y + 0.052,
    -0.102,
    0.682,
    tone(warm, -0.063),
    tier,
  );
  trimBand(out, f, a - 0.136, b + 0.133, y - 0.193, y - 0.103, -0.13, 0.738, pale, tier);
}
function standingFront(out, tier) {
  const { bounds, frontWall: t, doors, choir, ovals } = shape;
  const f = F([bounds.hi, bounds.front], [bounds.lo, bounds.front]),
    toX = (u) => bounds.hi - u;
  const openings = [
    ...doors.map((o) => ({ x: toX(o.u), w: o.width, y: o.sill, h: o.height, type: 'portal' })),
    ...choir.centers.map((u) => ({
      x: toX(u),
      w: choir.width,
      y: choir.sill,
      h: choir.height,
      type: 'choir',
    })),
  ].sort((a, b) => a.x - b.x);
  const rows = [...new Set([t.bottom, t.eave, ...openings.flatMap((a) => [a.y, a.y + a.h])])].sort(
    (a, b) => a - b,
  );
  for (let i = 0; i < rows.length - 1; i++) {
    const y = rows[i],
      h = rows[i + 1],
      m = (h + y) * 0.5;
    let p = 0;
    for (const o of openings.filter((a) => a.y < m && a.y + a.h > m)) {
      panel(out, 'lime', f, p, o.x - o.w * 0.5, y, h, 0, white);
      p = o.x + o.w * 0.5;
    }
    panel(out, 'lime', f, p, f.length, y, h, 0, white);
  }
  for (const o of openings) {
    shutters(out, f, o, tier);
    if (o.type === 'choir') rail(out, f, o.x, o.y, o.w, tier);
  }
  for (const u of [-11.155, -6.146, 6.14, 11.161])
    pilaster(out, f, toX(u), -2.52, t.eave - 0.561, tier, Math.abs(u) > 10 ? 0.876 : 0.715);
  for (const u of [-ovals.u, ovals.u]) {
    ellipticalInset(out, f, toX(u), ovals.low, ovals.radiusX, ovals.radiusY, tier);
    ellipticalInset(out, f, toX(u), ovals.high, ovals.radiusX * 0.864, ovals.radiusY * 0.815, tier);
  }
  cornice(out, f, t.eave, tier);
  for (const r of [
    [bounds.lo, -6.09],
    [6.09, bounds.hi],
  ])
    trimBand(out, f, toX(r[1]), toX(r[0]), 5.39, 5.565, -0.042, 0.177, pale, tier);
  for (const s of shape.steps)
    block(
      out,
      'foundation',
      s.u - s.width * 0.5,
      s.u + s.width * 0.5,
      s.v0,
      s.v1,
      s.base,
      s.y,
      earth,
    );
  const q = shape.pediment,
    m = toX(0),
    w = q.width * 0.5;
  const y = q.base;
  for (const d of [0.307, -q.depth]) {
    const pts = [f.P(m - w, y, d), f.P(m + w, y, d), f.P(m, q.peak, d)];
    if (d < 0) pts.reverse();
    tri(out, 'lime', ...pts, white);
  }
  for (const [a, b] of [
    [m - w, m],
    [m + w, m],
  ]) {
    const hei = q.peak;
    quad4(
      out,
      'trim',
      f.P(a, y - 0.032, -q.depth),
      f.P(b, hei, -q.depth),
      f.P(b, hei, 0.366),
      f.P(a, y - 0.032, 0.366),
      warm,
    );
    beam(out, 'trim', f.P(a, y - 0.035, 0.32), f.P(b, hei + 0.102, 0.34), 0.234, 0.199, pale);
    if (tier > 1)
      beam(
        out,
        'trim',
        f.P(a, y - 0.156, 0.452),
        f.P(b, hei - 0.074, 0.469),
        0.119,
        0.222,
        tone(warm, -0.044),
      );
  }
  const crestPlane = { ...f, P: (x, y, d) => f.P(x, y, d + 0.309) };
  ellipticalInset(out, crestPlane, m, y + 1.124, 0.589, 0.647, tier, { depth: 0.109, bars: false });
  beam(
    out,
    'metal',
    f.P(m, q.peak + 0.03, 0.292),
    f.P(m, q.peak + 1.109, 0.292),
    0.073,
    0.058,
    iron,
  );
  beam(
    out,
    'metal',
    f.P(m - 0.32, q.peak + 0.774, 0.292),
    f.P(m + 0.32, q.peak + 0.774, 0.292),
    0.054,
    0.051,
    iron,
  );
}
function towers(out, tier) {
  const { towers: t } = shape;
  for (const u of t.centers) {
    const a = u - t.width * 0.5,
      b = u + t.width * 0.5;
    block(out, 'lime', a, b, t.rear, t.front, shape.main.wallTop - 0.54, t.cap - 0.153, white);
    block(
      out,
      'trim',
      a - 0.164,
      b + 0.164,
      t.rear - 0.147,
      t.front + 0.151,
      t.cap - 0.225,
      t.cap,
      tone(pale, -0.074),
    );
    const f = F([b, t.front], [a, t.front]);
    for (const x of [0.189, f.length - 0.192])
      trimBand(out, f, x - 0.207, x + 0.207, t.base, t.cap - 0.19, -0.036, 0.089, warm, tier);
    ellipticalInset(out, f, f.length * 0.5, t.base + 1.22, 0.413, 0.443, tier, {
      depth: 0.131,
      edge: warm,
      backing: tone(pale, -0.121),
      bars: false,
    });
    if (tier > 0)
      for (const side of [F([a, t.front], [a, t.rear]), F([b, t.rear], [b, t.front])]) {
        trimBand(out, side, 0.067, 0.35, t.base, t.cap - 0.238, -0.032, 0.112, warm, tier);
      }
  }
}
function sideFen(out, f, x, y, tier, arch) {
  const width = arch ? 0.763 : 0.919;
  if (arch) {
    ellipticalInset(out, f, x, y + 0.476, width * 0.55, 0.636, tier > 1 ? 1 : 0, {
      edge: pale,
      depth: 0.115,
    });
  } else {
    panel(out, 'trim', f, x - width * 0.57, x + width * 0.57, y - 0.076, y + 1.676, 0.026, warm);
    panel(out, 'wood', f, x - width * 0.473, x + width * 0.473, y, y + 1.599, 0.042, paint);
    if (tier > 1) {
      for (const j of [-0.22, 0, 0.22])
        panel(
          out,
          'metal',
          f,
          x + j - 0.013,
          x + j + 0.013,
          y + 0.099,
          y + 1.508,
          0.051,
          tone(iron, 0.1),
        );
      for (const j of [0.71, 1.12])
        panel(
          out,
          'metal',
          f,
          x - width * 0.435,
          x + width * 0.435,
          y + j - 0.013,
          y + j + 0.013,
          0.056,
          iron,
        );
    }
  }
}
function gable(out, r, tier) {
  const { lo, hi, rear, front, base, ridge } = r,
    m = (lo + hi) * 0.5;
  top(
    out,
    'tile',
    [
      [lo, base, rear],
      [lo, base, front],
      [m, ridge, front],
      [m, ridge, rear],
    ],
    clay,
  );
  top(
    out,
    'tile',
    [
      [hi, base, front],
      [hi, base, rear],
      [m, ridge, rear],
      [m, ridge, front],
    ],
    tone(clay, -0.041),
  );
  for (const f of [F([lo, rear], [hi, rear]), F([hi, front], [lo, front])])
    tri(out, 'lime', f.P(0, base), f.P(f.length, base), f.P(f.length * 0.5, ridge), white);
  if (tier < 2) return;
  beam(
    out,
    'tile',
    P(m, ridge + 0.038, rear),
    P(m, ridge + 0.038, front),
    0.1,
    0.07,
    tone(clay, 0.054),
  );
  const count = tier > 2 ? 21 : 13;
  for (const x of [lo, hi])
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1),
        u = x + (m - x) * t,
        y = base + (ridge - base) * t + 0.017,
        w = (m - x) * 0.009;
      top(
        out,
        'tile',
        [
          [u, y, rear],
          [u + w, y + 0.02, rear],
          [u + w, y + 0.02, front],
          [u, y, front],
        ],
        tone(clay, ((i % 4) - 2) * 0.029),
      );
    }
}
function sideWalls(out, tier) {
  const { main: m, nave: n, lowRange: a, annexNave: b } = shape;
  for (const [side, other] of [
    [m.lo, n.lo],
    [m.hi, n.hi],
  ]) {
    const west = side === m.lo;
    const f = west ? F([side, m.front], [side, m.rear]) : F([side, m.rear], [side, m.front]);
    panel(out, 'foundation', f, 0, f.length, -2.917, -0.817, 0, earth);
    panel(out, 'lime', f, 0, f.length, -0.817, m.wallTop, 0, white);
    trimBand(out, f, 0, f.length, m.wallTop - 0.27, m.wallTop + 0.033, -0.021, 0.204, warm, tier);
    trimBand(out, f, 0, 0.463, -1.887, m.wallTop - 0.113, -0.016, 0.106, warm, tier);
    if (tier > 0) {
      for (const l of [0.194, 0.462, 0.772]) sideFen(out, f, f.length * l, 4.699, tier, false);
      for (const l of [0.186, 0.435, 0.759]) sideFen(out, f, f.length * l, 1.173, tier, true);
    }
    const y = n.base - 1.938;
    top(
      out,
      'tile',
      [
        [side, m.wallTop, m.rear],
        [side, m.wallTop, m.front],
        [other, y, m.front],
        [other, y, m.rear],
      ],
      tone(clay, west ? 0.036 : -0.019),
    );
    const c = west ? F([other, n.front], [other, n.rear]) : F([other, n.rear], [other, n.front]);
    panel(out, 'lime', c, 0, c.length, y - 0.03, n.base, 0, white);
    trimBand(out, c, 0, c.length, n.base - 0.219, n.base + 0.071, -0.017, 0.181, warm, tier);
    if (tier > 0)
      for (let i = 0; i < 7; i++)
        sideFen(out, c, (c.length * (i + 0.5)) / 7, y + 0.234, tier, true);
  }
  const front = F([m.hi, m.front], [m.lo, m.front]);
  panel(out, 'lime', front, 0, front.length, m.wallTop - 0.1, n.base, 0, white);
  const rear = F([m.lo, m.rear], [m.hi, m.rear]);
  const left = n.lo - m.lo,
    right = n.hi - m.lo,
    shoulder = n.base - 1.938;
  // The body's end wall comes down to the roof of the low range behind it.
  panel(out, 'lime', rear, 0, rear.length, a.base - 0.12, m.wallTop - 0.1, 0, white);
  panel(out, 'lime', rear, left, right, m.wallTop - 0.1, n.base, 0, white);
  for (const [x0, x1, y0, y1] of [
    [0, left, m.wallTop, shoulder],
    [right, rear.length, shoulder, m.wallTop],
  ]) {
    quad4(
      out,
      'lime',
      rear.P(x0, m.wallTop - 0.112),
      rear.P(x1, m.wallTop - 0.112),
      rear.P(x1, y1),
      rear.P(x0, y0),
      white,
    );
  }
  const rearEdges = rect(a.lo, a.hi, a.rear, a.front);
  for (const [i, p] of rearEdges.entries()) {
    const f = F(p, rearEdges[(i + 1) % rearEdges.length]);
    panel(out, 'foundation', f, 0, f.length, -2.918, -0.641, 0, earth);
    panel(out, 'lime', f, 0, f.length, -0.641, a.base, 0, white);
    trimBand(out, f, 0, f.length, a.base - 0.239, a.base + 0.024, -0.034, 0.133, warm, tier);
    if (tier > 0 && i !== 2) {
      const count = i === 0 ? 4 : 3;
      for (let j = 0; j < count; j++)
        for (const y of [0.871, 4.207])
          sideFen(out, f, (f.length * (j + 0.51)) / count, y, tier, false);
    }
  }
  for (const f of [F([b.lo, b.front], [b.lo, b.rear]), F([b.hi, b.rear], [b.hi, b.front])]) {
    panel(out, 'lime', f, 0, f.length, a.base - 0.12, b.base, 0, white);
    trimBand(out, f, 0, f.length, b.base - 0.218, b.base + 0.031, -0.024, 0.178, warm, tier);
    if (tier > 0)
      for (let i = 0; i < 3; i++)
        sideFen(out, f, (f.length * (i + 0.52)) / 3, b.base - 1.617, tier, true);
  }
  // Likewise the upper chancel's end wall, between its gable and the low range's roof.
  const annexRear = F([b.lo, b.rear], [b.hi, b.rear]);
  panel(out, 'lime', annexRear, 0, annexRear.length, a.base - 0.12, b.base, 0, white);
  gable(out, n, tier);
  gable(out, a, tier);
  gable(out, b, tier);
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  sideWalls(out, tier);
  standingFront(out, tier);
  towers(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
