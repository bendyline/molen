import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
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
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.85 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const xyz = ([x, z], y) => [x, y, z];
const ring = (points) => outwardRing(points.map(X));
const rect = (u0, u1, z0, z1) => [
  [u0, z0],
  [u1, z0],
  [u1, z1],
  [u0, z1],
];
const warm = rgb('cfbd96'),
  pale = rgb('ded7bf'),
  cream = rgb('e7dfc6'),
  foot = rgb('ac9d83'),
  terra = rgb('a0604f'),
  red = rgb('9e4b3e'),
  wood = rgb('845347'),
  dark = rgb('4b4438'),
  bronze = rgb('73634a');
const tone = (c, t) => c.map((x) => Math.min(1, Math.max(0, x + t)));
function prism(out, slot, p, y, h, c, opts) {
  extrude(out, slot, ring(p), y, h, c, opts);
}
function panel(out, slot, f, x, y, w, h, d, c) {
  if (w < 0.001 || h < 0.001) return;
  quad4(out, slot, f.P(x, y, d), f.P(x + w, y, d), f.P(x + w, y + h, d), f.P(x, y + h, d), c);
}
function belt(out, f, a, b, y, tier) {
  if (tier === 0) {
    panel(out, 'dress', f, a, y - 0.125, b - a, 0.24, 0.109, pale);
    return;
  }
  fbox(out, 'dress', f, a, b, y - 0.119, y + 0.101, -0.049, 0.182, cream, { bottom: true });
  if (tier > 1)
    fbox(out, 'dress', f, a - 0.017, b + 0.021, y - 0.207, y - 0.113, -0.043, 0.121, pale);
}
function archTrim(out, f, m, y, half, rise, n, d, t, c) {
  const q = roundArch(half, n),
    s = roundArch(half + t, n);
  for (const [i, [x, h]] of q.slice(0, -1).entries()) {
    const p = q[i + 1],
      o = s[i + 1],
      r = s[i];
    quad4(
      out,
      'dress',
      f.P(m + x, y + h * rise, d),
      f.P(m + p[0], y + p[1] * rise, d),
      f.P(m + o[0], y + o[1] * rise, d),
      f.P(m + r[0], y + r[1] * rise, d),
      c,
    );
  }
}
function archedFill(
  out,
  f,
  u,
  y,
  width,
  height,
  tier,
  { slot = 'shade', color = dark, d = 0.019 } = {},
) {
  const half = width / 2,
    n = [5, 7, 11, 16][tier],
    spring = y + height - half * 0.94;
  const arc = roundArch(half, n).map(([x, h]) => [u + x, spring + h * 0.94]);
  fan(
    out,
    slot,
    [[u - half, y], [u + half, y], ...arc.toReversed()].map((q) => f.P(...q, d)),
    color,
  );
  if (tier > 0) {
    archTrim(out, f, u, spring, half, 0.94, n, d + 0.032, 0.124, cream);
    for (const x of [u - half, u + half])
      panel(out, 'dress', f, x - 0.047, y, 0.094, spring - y, d + 0.034, pale);
  }
  if (tier > 1 && slot === 'shade') {
    for (const x of [-0.23, 0, 0.23])
      panel(
        out,
        'metal',
        f,
        u + width * x - 0.025,
        y + 0.025,
        0.047,
        height * 0.71,
        d + 0.021,
        bronze,
      );
    for (const y0 of [0.23, 0.49, 0.69])
      panel(out, 'metal', f, u - half, y + height * y0, width, 0.044, d + 0.023, bronze);
  }
}
function recessedDoor(out, f, m, y, w, h, tier) {
  const r = w / 2,
    n = [5, 8, 12, 16][tier],
    spring = y + h - r;
  const arc = roundArch(r, n).map(([x, h]) => [m + x, spring + h]);
  const d = 0.316;
  fan(
    out,
    'wood',
    [[m - r, y], [m + r, y], ...arc.toReversed()].map((q) => f.P(...q, -d)),
    wood,
  );
  for (const [i, p] of arc.slice(0, -1).entries()) {
    const q = arc[i + 1];
    quad4(out, 'foundation', f.P(...q), f.P(...p), f.P(...p, -d), f.P(...q, -d), tone(foot, -0.09));
  }
  for (const [i, x] of [m - r, m + r].entries()) {
    const q = [f.P(x, y), f.P(x, spring), f.P(x, spring, -d), f.P(x, y, -d)];
    quad4(out, 'foundation', ...(i === 0 ? q.toReversed() : q), foot);
  }
  archTrim(out, f, m, spring, r, 1, n, 0.082, 0.211, cream);
  for (const x of [m - r - 0.068, m + r + 0.065])
    panel(out, 'dress', f, x - 0.054, y, 0.108, spring - y, 0.081, pale);
  if (tier > 1) {
    for (const x of [m - w * 0.32, m - w * 0.116, m + w * 0.11, m + w * 0.32])
      panel(out, 'wood', f, x - 0.026, y + 0.047, 0.048, h * 0.78, -d + 0.012, tone(wood, -0.086));
    for (const x of [m - 0.117, m + 0.119])
      fbox(
        out,
        'metal',
        f,
        x - 0.037,
        x + 0.037,
        y + h * 0.36,
        y + h * 0.36 + 0.119,
        -d,
        -d + 0.035,
        bronze,
      );
  }
  return arc;
}
function pilaster(out, f, x, y, h, tier) {
  const w = 0.581;
  if (tier === 0) {
    panel(out, 'dress', f, x - w * 0.5, y, w, h - y, 0.107, cream);
    return;
  }
  fbox(out, 'dress', f, x - 0.3, x + 0.3, y + 0.04, h - 0.116, 0.004, 0.311, cream);
  for (const z of [y - 0.012, h - 0.197])
    fbox(out, 'dress', f, x - 0.382, x + 0.382, z, z + 0.178, -0.022, 0.392, pale, {
      bottom: true,
    });
  if (tier > 1)
    for (const p of [-0.176, 0, 0.18])
      panel(
        out,
        'dress',
        f,
        x + p - 0.022,
        y + 0.253,
        0.049,
        h - y - 0.494,
        0.318,
        tone(pale, -0.032),
      );
}
function portalPorch(out, f, m, y, h, tier) {
  const w = 2.87,
    base = h + 0.62;
  for (const x of [m - w, m + w]) pilaster(out, f, x, y, base, tier);
  belt(out, f, m - w - 0.331, m + w + 0.333, base + 0.058, tier);
  const wall = [
    [m - w - 0.338, base + 0.21],
    [m + w + 0.336, base + 0.21],
    [m + 0.015, base + 1.33],
  ];
  fan(
    out,
    'wall',
    wall.map((q) => f.P(...q, 0.469)),
    warm,
  );
  if (tier > 0) {
    fbox(
      out,
      'dress',
      f,
      m - w - 0.335,
      m + w + 0.335,
      base + 0.134,
      base + 0.242,
      0.103,
      0.571,
      cream,
    );
    const p = f.P(m - w - 0.368, base + 0.235, 0.607),
      a = f.P(m + 0.015, base + 1.404, 0.607),
      q = f.P(m + w + 0.366, base + 0.235, 0.607);
    quad4(
      out,
      'tile',
      p,
      a,
      f.P(m + 0.015, base + 1.404, -0.104),
      f.P(m - w - 0.368, base + 0.235, -0.104),
      terra,
    );
    quad4(
      out,
      'tile',
      a,
      q,
      f.P(m + w + 0.366, base + 0.235, -0.104),
      f.P(m + 0.015, base + 1.404, -0.104),
      tone(terra, -0.036),
    );
  }
  const cap = [
    [m - w - 0.355, base + 0.16],
    [m - w - 0.371, base + 0.29],
    [m + 0.01, base + 1.43],
    [m + w + 0.366, base + 0.29],
    [m + w + 0.34, base + 0.16],
    [m + 0.01, base + 1.271],
  ];
  if (tier > 0)
    for (const [i, a] of [
      [0, 1, 2, 5],
      [5, 2, 3, 4],
    ].entries())
      quad4(out, 'dress', ...a.map((k) => f.P(...cap[k], 0.512)), i === 0 ? cream : pale);
  if (tier > 1) {
    for (let i = 0; i < 10; i++) {
      const z = m - w + 0.21 + i * 0.58;
      panel(out, 'dress', f, z, base + 0.276, 0.154, 0.124, 0.487, cream);
    }
  }
}

function frontFacade(out, tier) {
  const m = shape.main,
    f = F([m.north, m.front], [m.south, m.front]),
    h = m.frontTop;
  prism(
    out,
    'wall',
    rect(m.south, m.north, m.front + 0.018, m.front + 1.143),
    m.aisle - 0.041,
    h - 0.019,
    warm,
    { topSlot: 'dress', topColor: pale },
  );
  const p = shape.doors.map((d) => ({ ...d, x: m.north - d.u }));
  let at = 0;
  for (const d of p) {
    const a = d.x - d.w / 2,
      b = d.x + d.w / 2;
    panel(out, 'wall', f, at, m.base, a - at, h - m.base, 0, warm);
    panel(out, 'foundation', f, a, m.base, d.w, d.y - m.base, 0, foot);
    const arc = recessedDoor(out, f, d.x, d.y, d.w, d.height, tier);
    for (const [i, q] of arc.slice(0, -1).entries()) {
      const r = arc[i + 1];
      quad4(out, 'wall', f.P(...q), f.P(...r), f.P(r[0], h), f.P(q[0], h), warm);
    }
    if (d.outer) portalPorch(out, f, d.x, d.y, d.y + d.height, tier);
    at = b;
  }
  panel(out, 'wall', f, at, m.base, f.length - at, h - m.base, 0, warm);
  const center = m.north - shape.nave.u;
  belt(out, f, 0, f.length, h - 0.139, tier);
  if (tier > 0) {
    belt(out, f, 0, center - 2.403, 6.396, tier);
    belt(out, f, center + 2.403, f.length, 6.396, tier);
    archedFill(out, f, 1.872, 7.48, 0.917, 2.42, tier, { d: 0.031 });
    archedFill(out, f, f.length - 2.23, 0.94, 1.05, 2.772, tier, { d: 0.031 });
    archedFill(out, f, 1.88, 0.963, 1.073, 2.651, tier, { d: 0.032 });
  }
  for (const u of [center - 3.32, center + 3.32]) pilaster(out, f, u, 6.42, h - 0.11, tier);
  archedFill(out, f, center, 7.31, 1.96, 4.01, tier, { d: 0.032 });
  const radius = 4.16,
    r = [5, 9, 14, 20][tier];
  const arc = roundArch(radius, r).map(([x, y]) => [center + x, h + y * 0.536]);
  fan(
    out,
    'wall',
    [[center - radius, h - 0.082], [center + radius, h - 0.082], ...arc.toReversed()].map((q) =>
      f.P(...q, 0.032),
    ),
    warm,
  );
  archTrim(out, f, center, h, radius - 0.22, 0.536, r, 0.101, 0.259, cream);
  if (tier > 0) {
    const d = 0.46,
      p = [
        f.P(center - d, h + 0.48, 0.091),
        f.P(center + d, h + 0.48, 0.091),
        f.P(center + d, h + 1.04, 0.091),
        f.P(center, h + 1.401, 0.091),
        f.P(center - d, h + 1.04, 0.091),
      ];
    fan(out, 'dress', p, pale);
    panel(out, 'dress', f, center - 0.037, h + 0.855, 0.081, 0.553, 0.118, cream);
    panel(out, 'dress', f, center - 0.228, h + 1.117, 0.453, 0.076, 0.119, cream);
  }
  for (const step of shape.frontSteps) {
    const floor = step.top;
    prism(out, 'foundation', rect(step.lo, step.hi, step.to, step.from), step.base, floor, foot, {
      topSlot: 'dress',
      topColor: pale,
    });
  }
}

function nave(out, tier) {
  const m = shape.main,
    a = shape.nave;
  const q = m.outline.toReversed();
  for (const [i, x] of q.entries()) {
    const y = q[(i + 1) % q.length];
    if (x[1] === m.front && y[1] === m.front) continue;
    const f = F(x, y);
    panel(out, 'wall', f, 0, m.base, f.length, m.aisle - m.base, 0, warm);
    belt(out, f, 0, f.length, m.aisle - 0.154, tier);
    if (f.length > 11 && tier > 0) {
      const n = Math.round(f.length / 5.72);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.53) * f.length) / n;
        archedFill(out, f, u, 2.22, 0.91, 2.12, tier);
        if (tier > 1) pilaster(out, f, u - (f.length / n) * 0.36, 0.4, m.aisle - 0.294, tier);
      }
    }
  }
  const aisleSections = [
    [m.south, a.u - a.half, m.front, 20.79],
    [a.u + a.half, m.north, m.front, m.northShift],
  ];
  for (const [lo, hi, near, far] of aisleSections) {
    const n = 6,
      west = lo < m.south + 1;
    for (let k = 0; k < n; k++) {
      const z = near + ((far - near) * k) / n,
        end = near + ((far - near) * (k + 1)) / n;
      const rise = 0.44,
        y = m.aisle + 0.057;
      const p0 = P(lo, y + (west ? 0 : rise), z),
        p1 = P(hi, y + (west ? rise : 0), z);
      quad4(
        out,
        'tile',
        P(lo, y + (west ? 0 : rise), end),
        P(hi, y + (west ? rise : 0), end),
        p1,
        p0,
        tone(terra, ((k % 4) - 1) * 0.036),
      );
      if (tier > 0) {
        const r = F([lo, z + 0.123], [hi, z + 0.123]);
        fbox(
          out,
          'dress',
          r,
          0.07,
          r.length - 0.052,
          y - 0.071,
          y + rise + 0.211,
          -0.166,
          0.039,
          pale,
        );
      }
    }
  }
  const s0 = a.u - a.half,
    s1 = a.u + a.half;
  for (const [i, u] of [s0, s1].entries()) {
    const f = i === 0 ? F([u, a.start], [u, a.end]) : F([u, a.end], [u, a.start]);
    panel(out, 'wall', f, 0, m.aisle, f.length, a.eave - m.aisle, 0, warm);
    belt(out, f, 0, f.length, a.eave - 0.081, tier);
    if (tier > 0)
      for (let k = 0; k < 5; k++)
        archedFill(out, f, ((k + 0.5) * f.length) / 5, m.aisle + 1.21, 0.824, 2.08, tier);
  }
  quad4(
    out,
    'tile',
    P(s0, a.eave, a.end),
    P(a.u, a.ridge, a.end),
    P(a.u, a.ridge, a.start),
    P(s0, a.eave, a.start),
    tone(terra, -0.045),
  );
  quad4(
    out,
    'tile',
    P(a.u, a.ridge, a.end),
    P(s1, a.eave, a.end),
    P(s1, a.eave, a.start),
    P(a.u, a.ridge, a.start),
    terra,
  );
  for (const v of [a.start, a.end]) {
    const q = [P(s0, a.eave, v), P(a.u, a.ridge, v), P(s1, a.eave, v)];
    tri(out, 'wall', ...(v === a.end ? q.toReversed() : q), warm);
  }
  const n = [6, 10, 16, 20][tier],
    R = [a.half, a.apse];
  const curve = Array.from({ length: n + 1 }, (_, j) => {
    const t = (j * Math.PI) / n;
    return [a.u - R[0] * Math.cos(t), a.end + R[1] * Math.sin(t)];
  });
  for (const [i, w] of curve.slice(0, -1).entries()) {
    const b = curve[i + 1],
      f = F(w, b);
    panel(out, 'wall', f, 0, m.aisle - 0.003, f.length, a.eave - m.aisle, 0, warm);
    tri(
      out,
      'tile',
      P(w[0], a.eave, w[1]),
      P(b[0], a.eave, b[1]),
      P(a.u, a.ridge, a.end),
      tone(terra, ((i % 4) - 2) * 0.026),
    );
  }
  const back = m.rearRoof;
  prism(out, 'foundation', m.outline, m.aisle - 0.034, m.aisle + 0.013, foot, {
    topSlot: 'tile',
    topColor: tone(terra, -0.064),
  });
  for (const p of back)
    prism(out, 'wall', p.outline, m.aisle - 0.074, p.height, warm, {
      topSlot: 'tile',
      topColor: terra,
    });
}

function octagon(t, scale = 1) {
  const { u, v, r } = t,
    b = r * 0.36;
  return [
    [-r + b, -r],
    [r - b, -r],
    [r, -r + b],
    [r, r - b],
    [r - b, r],
    [-r + b, r],
    [-r, r - b],
    [-r, -r + b],
  ].map(([x, z]) => [u + x * scale, v + z * scale]);
}
function aperture(out, f, m, b, w, h, tier) {
  const half = w / 2,
    n = [4, 7, 11, 15][tier],
    s = h - half * 0.91,
    a = m - half,
    z = m + half;
  const points = roundArch(half, n).map(([u, y]) => [m + u, s + y * 0.91]);
  const ceiling = h + 0.338;
  panel(out, 'wall', f, 0, b, a, ceiling - b, 0, warm);
  panel(out, 'wall', f, z, b, f.length - z, ceiling - b, 0, warm);
  for (const [i, p] of points.slice(0, -1).entries()) {
    const q = points[i + 1];
    quad4(out, 'wall', f.P(...p), f.P(...q), f.P(q[0], ceiling), f.P(p[0], ceiling), warm);
    quad4(
      out,
      'foundation',
      f.P(...q),
      f.P(...p),
      f.P(...p, -0.438),
      f.P(...q, -0.438),
      tone(foot, -0.05),
    );
  }
  for (const [i, x] of [a, z].entries()) {
    const q = [f.P(x, b), f.P(x, s), f.P(x, s, -0.438), f.P(x, b, -0.438)];
    quad4(out, 'foundation', ...(i === 0 ? q.toReversed() : q), foot);
  }
  archTrim(out, f, m, s, half, 0.91, n, 0.069, 0.122, cream);
}
function tower(out, t, tier) {
  const r0 = octagon(t, 1.063),
    r1 = octagon(t),
    r2 = octagon(t, 0.956),
    q = ring(r2);
  prism(out, 'wall', r0, t.bottom, t.first, warm);
  prism(out, 'wall', r1, t.first - 0.045, t.bellFloor, warm);
  prism(out, 'dress', r2, t.bellFloor - 0.275, t.bellFloor + 0.012, cream, { bottom: true });
  const lintel = t.cap - 0.335;
  for (const [i, a] of q.entries()) {
    const f = wallFace(a, q[(i + 1) % q.length]),
      m = f.length * 0.5;
    const open = f.length > t.r * 1.08;
    if (open) aperture(out, f, m, t.bellFloor, Math.min(f.length * 0.605, 2.473), lintel, tier);
    else panel(out, 'wall', f, 0, t.bellFloor, f.length, t.cap - t.bellFloor, 0, warm);
    if (tier > 0) {
      const base = ring(r1),
        shaft = wallFace(base[i], base[(i + 1) % base.length]);
      belt(out, shaft, -0.012, shaft.length + 0.012, t.first + 0.07, tier);
      if (open && t.tall) {
        const y = (t.first + t.bellFloor) * 0.5,
          w = shaft.length * 0.149,
          n = 16;
        const circle = Array.from({ length: n }, (_, j) =>
          shaft.P(
            shaft.length * 0.5 + w * Math.cos((j * Math.PI) / 8),
            y + w * Math.sin((j * Math.PI) / 8),
            0.062,
          ),
        );
        fan(out, 'dress', circle, pale);
        const pane = Array.from({ length: n }, (_, j) =>
          shaft.P(
            shaft.length * 0.5 + w * 0.68 * Math.cos((j * Math.PI) / 8),
            y + w * 0.68 * Math.sin((j * Math.PI) / 8),
            0.078,
          ),
        );
        fan(out, 'shade', pane, dark);
      }
    }
  }
  prism(out, 'dress', octagon(t, 1.049), t.cap - 0.198, t.cap + 0.178, cream, {
    bottom: true,
    topSlot: 'foundation',
  });
  const n = [8, 10, 16, 24][tier],
    steps = [3, 5, 7, 9][tier];
  const rad = t.r * 1.041;
  const crown = (i, j) => {
    const theta = (i * Math.PI * 2) / n,
      a = (j * Math.PI) / (2 * steps);
    const r = rad * Math.cos(a);
    return P(
      t.u + r * Math.cos(theta),
      t.cap + 0.123 + (t.top - t.cap - 0.123) * Math.sin(a),
      t.v + r * Math.sin(theta),
    );
  };
  for (let i = 0; i < n; i++)
    for (let k = 0; k < steps; k++) {
      const a = crown(i, k),
        b = crown(i + 1, k),
        c = tone(red, (((i + 2 * k) % 6) - 2) * 0.024);
      if (k === steps - 1) tri(out, 'tile', b, a, P(t.u, t.top, t.v), c);
      else quad4(out, 'tile', b, a, crown(i, k + 1), crown(i + 1, k + 1), c);
    }
  if (tier > 0) {
    const bellR = (r, y) =>
      Array.from({ length: 12 }, (_, i) => [
        t.u + r * Math.cos((i * Math.PI) / 6),
        y,
        t.v + r * Math.sin((i * Math.PI) / 6),
      ]);
    const rings = [
      bellR(0.68, t.bellFloor + 0.65),
      bellR(0.48, t.bellFloor + 1.12),
      bellR(0.25, t.bellFloor + 1.97),
      bellR(0.19, t.bellFloor + 2.23),
    ];
    for (const [i, q] of rings.slice(0, -1).entries()) {
      const row = rings[i + 1];
      for (const [j, p] of q.entries()) {
        const k = (j + 1) % q.length;
        quad4(out, 'metal', P(...q[k]), P(...p), P(...row[j]), P(...row[k]), bronze);
      }
    }
    beam(
      out,
      'metal',
      P(t.u, t.bellFloor + 2.2, t.v),
      P(t.u, t.cap - 0.12, t.v),
      0.107,
      0.107,
      tone(bronze, -0.06),
    );
  }
  prism(
    out,
    'dress',
    rect(t.u - 0.199, t.u + 0.188, t.v - 0.177, t.v + 0.176),
    t.top - 0.047,
    t.top + 0.309,
    cream,
  );
  beam(out, 'metal', P(t.u, t.top + 0.26, t.v), P(t.u, t.top + 1.03, t.v), 0.066, 0.069, bronze);
  beam(
    out,
    'metal',
    P(t.u - 0.255, t.top + 0.773, t.v),
    P(t.u + 0.251, t.top + 0.773, t.v),
    0.064,
    0.063,
    bronze,
  );
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  nave(out, tier);
  frontFacade(out, tier);
  for (const t of shape.towers) tower(out, t, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
