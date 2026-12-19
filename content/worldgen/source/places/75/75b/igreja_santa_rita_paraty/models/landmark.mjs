import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.87 },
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
  warm = rgb('bca382'),
  paint = rgb('465c52'),
  iron = rgb('3b4945'),
  dark = rgb('46403a'),
  earth = rgb('8e8474'),
  clay = rgb('93654f'),
  gold = rgb('a59672'),
  pale = rgb('d1c3aa');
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
function rail(out, f, x, y, w, tier) {
  const l = x - w * 0.5 - 0.035,
    r = x + w * 0.5 + 0.035,
    d = 0.451;
  const u0 = l - 0.104,
    u1 = r + 0.104;
  trimBand(out, f, u0, u1, y - 0.164, y + 0.043, -0.05, 0.502, warm, tier);
  for (const h of [y + 0.132, y + 1.092]) {
    if (tier < 2) panel(out, 'metal', f, l, r, h, h + 0.046, d, iron);
    else {
      fbox(out, 'metal', f, l, r, h, h + 0.048, d - 0.027, d + 0.019, iron, { bottom: true });
      for (const x0 of [l, r])
        fbox(out, 'metal', f, x0 - 0.02, x0 + 0.02, h, h + 0.048, 0.062, d, iron);
    }
  }
  const count = tier > 2 ? 12 : tier > 1 ? 9 : tier === 1 ? 7 : 5;
  for (let i = 0; i <= count; i++) {
    const q = l + ((r - l) * i) / count,
      t = i === 0 || i === count ? 0.036 : 0.017;
    if (tier < 2) panel(out, 'metal', f, q - t, q + t, y + 0.146, y + 1.151, d + 0.009, iron);
    else fbox(out, 'metal', f, q - t, q + t, y + 0.138, y + 1.151, d - 0.02, d + 0.013, iron);
    if (tier > 1 && i > 0 && i < count) {
      const d2 = ((r - l) / count) * 0.239;
      beam(
        out,
        'metal',
        f.P(q - d2, y + 0.56, d + 0.01),
        f.P(q + d2, y + 0.716, d + 0.009),
        0.02,
        0.016,
        iron,
      );
      beam(
        out,
        'metal',
        f.P(q + d2, y + 0.56, d + 0.011),
        f.P(q - d2, y + 0.716, d + 0.01),
        0.02,
        0.016,
        iron,
      );
    }
  }
}
function arch(out, f, a, tier) {
  const { x, w, y, h, rise, type } = a,
    left = x - w * 0.5,
    right = x + w * 0.5,
    top = y + h,
    spring = top - rise;
  const cut = tier === 0 ? 3 : tier === 1 ? 6 : 9,
    d = type === 'main' ? -0.362 : type === 'cemetery' ? -0.296 : -0.244;
  const door = type === 'main' || type === 'cemetery';
  const backing = type === 'cemetery' ? tone(paint, -0.115) : paint;
  panel(out, 'wood', f, left, right, y, spring, d, backing);
  if (!door)
    panel(
      out,
      'wood',
      f,
      x - 0.016,
      x + 0.015,
      y + 0.027,
      spring - 0.014,
      d + 0.006,
      tone(backing, -0.096),
    );
  else {
    panel(
      out,
      'wood',
      f,
      x - 0.023,
      x + 0.022,
      y + 0.019,
      spring,
      d + 0.004,
      tone(backing, -0.097),
    );
    if (tier > 1)
      for (const e of [-0.206, 0.206])
        fbox(
          out,
          'metal',
          f,
          x + e - 0.017,
          x + e + 0.017,
          y + 1.33,
          y + 1.41,
          d + 0.003,
          d + 0.037,
          iron,
        );
  }
  for (let i = 0; i < cut; i++) {
    const t0 = i / cut,
      t1 = (i + 1) / cut,
      p = left + w * t0,
      q = left + w * t1;
    const archY = (t) => spring + rise * 4 * t * (1 - t);
    const py = archY(t0),
      qy = archY(t1),
      px = p - 0.146 * (1 - 2 * t0),
      qx = q - 0.146 * (1 - 2 * t1);
    if (py > spring + 0.0001 && qy > spring + 0.0001)
      quad4(
        out,
        'wood',
        f.P(p, spring, d),
        f.P(q, spring, d),
        f.P(q, qy, d),
        f.P(p, py, d),
        backing,
      );
    else if (py > spring + 0.0001)
      tri(out, 'wood', f.P(p, spring, d), f.P(q, spring, d), f.P(p, py, d), backing);
    else if (qy > spring + 0.0001)
      tri(out, 'wood', f.P(p, spring, d), f.P(q, spring, d), f.P(q, qy, d), backing);
    quad4(out, 'trim', f.P(p, py, d), f.P(q, qy, d), f.P(q, qy, 0), f.P(p, py, 0), pale);
    quad4(
      out,
      'trim',
      f.P(p, py, 0.063),
      f.P(q, qy, 0.063),
      f.P(qx, qy + 0.151, 0.063),
      f.P(px, py + 0.151, 0.063),
      warm,
    );
    const fillY = top + 0.184;
    if (!a.panelOnly)
      quad4(out, 'lime', f.P(p, py, 0), f.P(q, qy, 0), f.P(q, fillY, 0), f.P(p, fillY, 0), white);
  }
  quad4(
    out,
    'trim',
    f.P(left, y, 0),
    f.P(left, y, d),
    f.P(left, spring, d),
    f.P(left, spring, 0),
    pale,
  );
  quad4(
    out,
    'trim',
    f.P(right, y, d),
    f.P(right, y, 0),
    f.P(right, spring, 0),
    f.P(right, spring, d),
    pale,
  );
  quad4(out, 'trim', f.P(left, y, 0), f.P(right, y, 0), f.P(right, y, d), f.P(left, y, d), pale);
  trimBand(out, f, left - 0.146, left, y - 0.031, spring + 0.028, -0.016, 0.067, warm, tier);
  trimBand(out, f, right, right + 0.146, y - 0.031, spring + 0.028, -0.016, 0.067, warm, tier);
  trimBand(
    out,
    f,
    left - 0.149,
    right + 0.149,
    y - 0.077,
    y + 0.008,
    -0.06,
    type === 'upper' ? 0.117 : 0.096,
    warm,
    tier,
  );
  if (type === 'upper') rail(out, f, x, y, w, tier);
  if (tier > 1 && type !== 'service') {
    const leaves = door ? 8 : 5;
    for (let i = 1; i < leaves; i++) {
      const x0 = left + (w * i) / leaves;
      panel(
        out,
        'wood',
        f,
        x0,
        x0 + 0.012,
        y + 0.032,
        spring - 0.014,
        d + 0.007,
        tone(backing, ((i % 3) - 1) * 0.053),
      );
    }
  }
}
function vent(out, f, x, y, tier) {
  const n = tier > 1 ? 20 : tier === 1 ? 12 : 8;
  const point = (i, d, s) => {
    const a = (i * 2 * Math.PI) / n;
    const r = (0.289 + 0.077 * Math.cos(4 * a)) * s;
    return f.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) {
    const a = point(i, 0.037, 1),
      b = point(i + 1, 0.037, 1);
    tri(out, 'recess', f.P(x, y, 0.037), a, b, dark);
    quad4(out, 'trim', a, point(i, 0.071, 1.42), point(i + 1, 0.071, 1.42), b, warm);
  }
  if (tier > 1)
    for (const d of [-0.12, 0, 0.12]) {
      const l = 0.152 - Math.abs(d) * 0.3;
      beam(
        out,
        'metal',
        f.P(x - l, y + d - l, 0.063),
        f.P(x + l, y + d + l, 0.063),
        0.016,
        0.014,
        iron,
      );
      beam(
        out,
        'metal',
        f.P(x - l, y + d + l, 0.064),
        f.P(x + l, y + d - l, 0.063),
        0.016,
        0.014,
        iron,
      );
    }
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
function wallWithOpenings(out, f, openings, low, high, tier) {
  const rows = [...new Set([low, high, ...openings.flatMap((a) => [a.y, a.y + a.h + 0.184])])].sort(
    (a, b) => a - b,
  );
  for (let i = 0; i < rows.length - 1; i++) {
    const y = rows[i],
      h = rows[i + 1],
      m = (h + y) * 0.5;
    let p = 0;
    for (const a of openings.filter((o) => o.y < m && o.y + o.h + 0.184 > m)) {
      panel(out, 'lime', f, p, a.x - a.w * 0.5, y, h, 0, white);
      p = a.x + a.w * 0.5;
    }
    panel(out, 'lime', f, p, f.length, y, h, 0, white);
  }
  for (const a of openings) arch(out, f, a, tier);
}
function pilaster(out, f, x, y, top, tier, w = 0.311) {
  trimBand(out, f, x - w * 0.5, x + w * 0.5, y, top, -0.031, 0.121, warm, tier);
  trimBand(
    out,
    f,
    x - w * 0.72,
    x + w * 0.72,
    y - 0.023,
    y + 0.378,
    -0.029,
    0.175,
    tone(warm, -0.042),
    tier,
  );
  trimBand(out, f, x - w * 0.68, x + w * 0.68, top - 0.218, top - 0.023, -0.028, 0.192, pale, tier);
}
function cross(out, f, x, y, d, size) {
  beam(out, 'metal', f.P(x, y, d), f.P(x, y + size, d), 0.062, 0.048, iron);
  beam(
    out,
    'metal',
    f.P(x - size * 0.273, y + size * 0.682, d),
    f.P(x + size * 0.273, y + size * 0.682, d),
    0.052,
    0.047,
    iron,
  );
}
const crestProfile = [
  [-4.7, 0.053],
  [-4.27, 0.257],
  [-3.82, 0.286],
  [-3.34, 0.495],
  [-2.79, 0.952],
  [-2.15, 1.53],
  [-1.49, 1.992],
  [-0.73, 2.368],
  [0, 2.476],
  [0.73, 2.368],
  [1.49, 1.992],
  [2.15, 1.53],
  [2.79, 0.952],
  [3.34, 0.495],
  [3.82, 0.286],
  [4.27, 0.257],
  [4.7, 0.053],
];
function curvedCrest(out, f, y, tier) {
  const x = f.length * 0.5;
  const path = tier < 2 ? crestProfile.filter((_, i) => i % 2 === 0) : crestProfile;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      [c, d] = path[i];
    const p = f.P(x + a, y + b, 0.208),
      q = f.P(x + c, y + d, 0.208);
    quad4(out, 'lime', f.P(x + a, y - 0.04, 0.208), f.P(x + c, y - 0.04, 0.208), q, p, white);
    quad4(
      out,
      'trim',
      p,
      q,
      f.P(x + c, y + d + 0.221, 0.291),
      f.P(x + a, y + b + 0.221, 0.291),
      tone(warm, -0.059),
    );
    quad4(
      out,
      'trim',
      f.P(x + a, y + b + 0.221, 0.291),
      f.P(x + c, y + d + 0.221, 0.291),
      f.P(x + c, y + d + 0.221, -0.349),
      f.P(x + a, y + b + 0.221, -0.349),
      pale,
    );
    quad4(
      out,
      'lime',
      f.P(x + c, y - 0.04, -0.349),
      f.P(x + a, y - 0.04, -0.349),
      f.P(x + a, y + b + 0.221, -0.349),
      f.P(x + c, y + d + 0.221, -0.349),
      white,
    );
  }
  const crestFace = { ...f, P: (u, h, d) => f.P(u, h, 0.218 + d) };
  vent(out, crestFace, x, y + 1.362, tier);
  for (const c of [0.369, f.length - 0.362]) {
    trimBand(out, f, c - 0.154, c + 0.154, y - 0.035, y + 0.171, -0.017, 0.325, warm, tier);
    if (tier > 0)
      beam(
        out,
        'trim',
        f.P(c, y + 0.148, 0.219),
        f.P(c, y + 0.758, 0.219),
        0.135,
        0.125,
        tone(warm, -0.028),
      );
  }
  cross(out, f, x, y + 2.564, 0.233, 1.001);
}
function frontage(out, tier) {
  const { nave, portal, choir, bounds, steps } = shape;
  const f = F([nave.hi, bounds.front], [nave.lo, bounds.front]);
  const opens = [
    {
      x: nave.hi - portal.u,
      w: portal.width,
      y: portal.sill,
      h: portal.height,
      rise: portal.rise,
      type: 'main',
    },
    ...choir.centers.map((u) => ({
      x: nave.hi - u,
      w: choir.width,
      y: choir.sill,
      h: choir.height,
      rise: choir.rise,
      type: 'upper',
    })),
  ].sort((a, b) => a.x - b.x);
  wallWithOpenings(out, f, opens, -1.414, nave.mainTop, tier);
  for (const x of [0.269, f.length - 0.266]) pilaster(out, f, x, -1.371, nave.mainTop, tier, 0.348);
  trimBand(
    out,
    f,
    -0.044,
    f.length + 0.058,
    nave.mainTop - 0.399,
    nave.mainTop - 0.197,
    -0.026,
    0.134,
    warm,
    tier,
  );
  trimBand(
    out,
    f,
    -0.063,
    f.length + 0.061,
    nave.mainTop - 0.198,
    nave.mainTop + 0.075,
    -0.042,
    0.243,
    pale,
    tier,
  );
  curvedCrest(out, f, nave.mainTop, tier);
  for (const s of steps)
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
}
function gable(out, section, tier) {
  const { lo, rear, front, base, ridge } = section,
    hi = section.hi,
    m = (lo + hi) / 2;
  const p = [lo, base, front],
    q = [m, ridge, front],
    r = [hi, base, front];
  const a = [lo, base, rear],
    b = [m, ridge, rear],
    c = [hi, base, rear];
  top(out, 'tile', [p, a, b, q], clay);
  top(out, 'tile', [q, b, c, r], tone(clay, -0.047));
  const f = F([hi, front], [lo, front]),
    g = F([lo, rear], [hi, rear]);
  for (const f1 of [f, g])
    tri(out, 'lime', f1.P(0, base), f1.P(f1.length, base), f1.P(f1.length * 0.5, ridge), white);
  if (tier < 2) return;
  beam(
    out,
    'tile',
    P(m, ridge + 0.031, rear),
    P(m, ridge + 0.031, front),
    0.095,
    0.078,
    tone(clay, 0.071),
  );
  const count = tier > 2 ? 18 : 12;
  for (const x of [lo, hi])
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1),
        u = x + (m - x) * t,
        y = base + (ridge - base) * t + 0.013,
        d = (m - x) * 0.0071;
      top(
        out,
        'tile',
        [
          [u, y, rear],
          [u + d, y + 0.016, rear],
          [u + d, y + 0.016, front],
          [u, y, front],
        ],
        tone(clay, ((i % 4) - 2) * 0.034),
      );
    }
}
function body(out, tier) {
  const { nave, lowRange, bounds } = shape;
  const { lo, hi, rear, front } = bounds;
  const faces = [
    { p: [lo, rear], q: [hi, rear], top: lowRange.base, windows: 4 },
    { p: [hi, rear], q: [hi, lowRange.front], top: lowRange.base, windows: 8 },
    {
      p: [lowRange.hi, lowRange.front],
      q: [lowRange.lo, lowRange.front],
      top: lowRange.base,
      windows: 0,
    },
    { p: [lo, front], q: [lo, rear], top: nave.base, windows: 9 },
    { p: [nave.lo, rear], q: [nave.hi, rear], top: nave.base, windows: 0 },
    { p: [nave.hi, nave.front], q: [nave.hi, rear], top: nave.base, windows: 0 },
  ];
  for (const s of faces) {
    const f = F(s.p, s.q),
      base = -0.587;
    panel(out, 'foundation', f, 0, f.length, -1.672, base, 0, earth);
    panel(out, 'lime', f, 0, f.length, base, s.top, 0, white);
    trimBand(out, f, 0, f.length, s.top - 0.199, s.top + 0.041, -0.026, 0.126, pale, tier);
    if (tier > 0 && s.windows)
      for (let i = 0; i < s.windows; i++) {
        const x = (f.length * (i + 0.535)) / s.windows,
          y = s.top - 2.076;
        panel(out, 'trim', f, x - 0.543, x + 0.543, y - 0.061, y + 1.402, 0.02, warm);
        panel(out, 'wood', f, x - 0.449, x + 0.449, y, y + 1.338, 0.035, tone(paint, -0.075));
        if (tier > 1)
          panel(
            out,
            'wood',
            f,
            x - 0.015,
            x + 0.015,
            y + 0.049,
            y + 1.292,
            0.037,
            tone(paint, 0.072),
          );
      }
  }
  gable(out, nave, tier);
  gable(out, lowRange, tier);
}
function clock(out, f, x, y, tier) {
  const n = tier > 1 ? 24 : tier === 1 ? 12 : 8,
    r = 0.382;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const P = (angle, r, d) => f.P(x + Math.cos(angle) * r, y + Math.sin(angle) * r, d);
    tri(out, 'recess', f.P(x, y, 0.051), P(a, r, 0.051), P(b, r, 0.051), rgb('3e413e'));
    quad4(
      out,
      'metal',
      P(a, r, 0.055),
      P(a, r + 0.039, 0.078),
      P(b, r + 0.039, 0.078),
      P(b, r, 0.055),
      iron,
    );
  }
  if (tier === 0) return;
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6,
      c = Math.cos(a),
      s = Math.sin(a),
      u = x + 0.324 * c,
      z = y + 0.324 * s;
    if (tier < 2) panel(out, 'trim', f, u - 0.014, u + 0.014, z - 0.024, z + 0.024, 0.084, pale);
    else
      beam(
        out,
        'trim',
        f.P(u - 0.023 * c, z - 0.023 * s, 0.087),
        f.P(u + 0.024 * c, z + 0.024 * s, 0.087),
        0.017,
        0.008,
        pale,
      );
  }
  for (const [u, z, w] of [
    [0.084, 0.244, 0.024],
    [-0.214, -0.113, 0.025],
  ])
    beam(out, 'trim', f.P(x, y, 0.098), f.P(x + u, y + z, 0.098), w, 0.011, pale);
}
function openBellArch(out, f, t, tier) {
  const half = t.archW * 0.5,
    spring = t.top - 1.056,
    m = f.length * 0.5;
  const h = t.top - 0.151,
    d = -0.228;
  const a = roundArch(half, tier > 1 ? 9 : tier === 1 ? 5 : 3);
  panel(out, 'lime', f, 0, m - half, t.floor, h, 0, white);
  panel(out, 'lime', f, m + half, f.length, t.floor, h, 0, white);
  panel(out, 'lime', f, m - half, m + half, t.floor, t.baseArch, 0, white);
  for (const [p, q] of [
    [m - half - 0.128, m - half],
    [m + half, m + half + 0.129],
  ])
    trimBand(out, f, p, q, t.baseArch - 0.043, spring, -0.022, 0.103, warm, tier);
  trimBand(
    out,
    f,
    m - half - 0.181,
    m + half + 0.18,
    t.baseArch - 0.105,
    t.baseArch + 0.018,
    -0.07,
    0.182,
    pale,
    tier,
  );
  for (let i = 1; i < a.length; i++) {
    const [p, y] = a[i - 1],
      [q, z] = a[i];
    quad4(
      out,
      'lime',
      f.P(m + p, spring + y),
      f.P(m + q, spring + z),
      f.P(m + q, h),
      f.P(m + p, h),
      white,
    );
    quad4(
      out,
      'trim',
      f.P(m + p, spring + y, d),
      f.P(m + q, spring + z, d),
      f.P(m + q, spring + z, 0),
      f.P(m + p, spring + y, 0),
      pale,
    );
    quad4(
      out,
      'trim',
      f.P(m + p, spring + y, 0.093),
      f.P(m + q, spring + z, 0.093),
      f.P(m + q * 1.17, spring + z + 0.159, 0.093),
      f.P(m + p * 1.17, spring + y + 0.159, 0.093),
      warm,
    );
  }
  quad4(
    out,
    'trim',
    f.P(m - half, t.baseArch, 0),
    f.P(m - half, t.baseArch, d),
    f.P(m - half, spring, d),
    f.P(m - half, spring, 0),
    pale,
  );
  quad4(
    out,
    'trim',
    f.P(m + half, t.baseArch, d),
    f.P(m + half, t.baseArch, 0),
    f.P(m + half, spring, 0),
    f.P(m + half, spring, d),
    pale,
  );
  for (const x of [0.217, f.length - 0.22])
    pilaster(out, f, x, t.floor + 0.019, t.top - 0.014, tier, 0.251);
  trimBand(
    out,
    f,
    -0.072,
    f.length + 0.072,
    t.top - 0.264,
    t.top + 0.035,
    -0.046,
    0.218,
    tone(pale, -0.048),
    tier,
  );
}
function tower(out, tier) {
  const t = shape.tower;
  const center = (t.lo + t.hi) * 0.5,
    v = (t.front + t.rear) * 0.5;
  const q = rect(t.lo, t.hi, t.rear, t.front);
  for (const [i, p] of q.entries()) {
    const f = F(p, q[(i + 1) % q.length]),
      m = f.length * 0.5;
    if (i === 2) {
      wallWithOpenings(
        out,
        f,
        [{ x: m, w: 1.148, y: 2.522, h: 2.423, rise: 0.199, type: 'upper' }],
        t.base,
        t.floor,
        tier,
      );
      clock(out, f, m, 7.43, tier);
      panel(out, 'recess', f, m - 0.191, m + 0.189, 0.184, 0.962, 0.045, tone(dark, 0.026));
    } else panel(out, 'lime', f, 0, f.length, t.base, t.floor, 0, white);
    for (const x of [0.218, f.length - 0.222])
      pilaster(out, f, x, t.base + 0.29, t.floor, tier, 0.279);
    trimBand(
      out,
      f,
      -0.051,
      f.length + 0.056,
      t.floor - 0.216,
      t.floor + 0.045,
      -0.048,
      0.179,
      pale,
      tier,
    );
    openBellArch(out, f, t, tier);
  }
  block(
    out,
    'trim',
    t.lo - 0.144,
    t.hi + 0.144,
    t.rear - 0.144,
    t.front + 0.144,
    t.top - 0.181,
    t.top + 0.102,
    pale,
  );
  const radius = 1.667;
  const profile = [
    [radius, t.top + 0.096],
    [radius * 0.995, t.top + 0.383],
    [radius * 0.833, t.top + 0.818],
    [radius * 0.59, t.top + 1.271],
    [radius * 0.298, t.top + 1.657],
    [0.035, t.head],
  ];
  const [x, , z] = P(center, 0, v);
  lathe(
    out,
    'tile',
    [x, z],
    profile.map(([r, y]) => [y, r, r]),
    tier > 1 ? 20 : tier ? 14 : 8,
    tone(clay, -0.074),
  );
  if (tier > 0) {
    for (const a of [t.lo + 0.295, t.hi - 0.297])
      for (const b of [t.front - 0.279, t.rear + 0.28])
        beam(out, 'trim', P(a, t.top + 0.017, b), P(a, t.top + 0.706, b), 0.148, 0.138, warm);
    for (const x of [center - 0.691, center + 0.692])
      beam(out, 'wood', P(x, 10.076, v), P(x, 11.17, v), 0.126, 0.129, paint);
    beam(
      out,
      'wood',
      P(center - 0.847, 10.535, v),
      P(center + 0.852, 10.535, v),
      0.201,
      0.142,
      paint,
    );
    const bell = [
      [0.396, 8.766],
      [0.369, 8.866],
      [0.273, 9.044],
      [0.23, 9.394],
      [0.156, 9.601],
      [0.098, 9.729],
    ];
    lathe(
      out,
      'bronze',
      [x, z],
      bell.map(([r, y]) => [y, r, r]),
      tier > 1 ? 16 : 10,
      rgb('58655a'),
    );
    beam(out, 'bronze', P(center, 9.72, v), P(center, 10.522, v), 0.044, 0.04, iron);
    beam(out, 'bronze', P(center, 8.693, v), P(center, 9.034, v), 0.067, 0.064, iron);
  }
  beam(out, 'metal', P(center, t.head, v), P(center, t.head + 0.904, v), 0.047, 0.043, iron);
  if (tier > 0) {
    const y = t.head + 0.707,
      r = v + 0.01;
    const f = F([center + 0.6, r], [center - 0.6, r]),
      m = f.length * 0.5;
    const p = [
      [m - 0.26, y + 0.151],
      [m - 0.1, y + 0.247],
      [m + 0.04, y + 0.188],
      [m + 0.146, y + 0.304],
      [m + 0.213, y + 0.208],
      [m + 0.079, y + 0.003],
      [m - 0.14, y + 0.035],
    ];
    for (let i = 1; i < p.length - 1; i++) {
      tri(out, 'metal', f.P(...p[0], 0.037), f.P(...p[i + 1], 0.037), f.P(...p[i], 0.037), iron);
      tri(out, 'metal', f.P(...p[0], 0.015), f.P(...p[i], 0.015), f.P(...p[i + 1], 0.015), iron);
    }
  }
}
function cemetery(out, tier) {
  const c = shape.cemetery,
    { lo, hi, front, rear, portalRear, wallTop, gateTop, gateRidge, entry } = c;
  const f = F([hi, front], [lo, front]),
    g = F([lo, portalRear], [hi, portalRear]);
  const opts = {
    ...entry,
    x: hi - entry.u,
    w: entry.width,
    y: entry.sill,
    h: entry.height,
    type: 'cemetery',
  };
  wallWithOpenings(out, f, [opts], -1.552, gateTop, tier);
  panel(out, 'lime', g, 0, g.length, -1.56, gateTop, 0, white);
  for (const x of [0.203, f.length - 0.201]) pilaster(out, f, x, -1.497, gateTop, tier, 0.251);
  trimBand(out, f, 0, f.length, gateTop - 0.21, gateTop + 0.023, -0.029, 0.134, warm, tier);
  cross(out, f, f.length * 0.5, gateRidge - 0.078, 0.111, 0.637);
  gable(
    out,
    { lo, hi, rear: portalRear, front: front - 0.038, base: gateTop, ridge: gateRidge },
    tier,
  );
  for (const [a, b] of [
    [
      [hi, rear],
      [hi, front],
    ],
    [
      [lo, rear],
      [hi, rear],
    ],
  ]) {
    const f = F(a, b);
    fbox(out, 'lime', f, 0, f.length, -1.693, wallTop, -0.253, 0.009, white);
    trimBand(out, f, 0, f.length, wallTop - 0.099, wallTop + 0.079, -0.279, 0.043, pale, tier);
    if (tier > 1 && a[0] === b[0]) {
      const toward = F(b, a),
        n = 14;
      for (let i = 0; i < n; i++) {
        const x = (toward.length * (i + 0.558)) / n;
        panel(
          out,
          'trim',
          toward,
          x - 0.352,
          x + 0.352,
          wallTop - 0.917,
          wallTop - 0.442,
          0.268,
          tone(pale, -0.07),
        );
      }
    }
  }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  body(out, tier);
  frontage(out, tier);
  tower(out, tier);
  cemetery(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
