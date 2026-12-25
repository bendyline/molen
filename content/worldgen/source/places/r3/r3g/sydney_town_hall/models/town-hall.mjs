/**
 * Sydney Town Hall: the sandstone front building with its corner pavilions, iron-crested mansards and clock
 * tower on George Street, and the long Centennial Hall behind it.
 * Local +Z faces George Street (east), +X Druitt Street (north); y = 0 is 21.4 m above sea level, the
 * forecourt at the foot of the George Street stair.
 */
import {
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  sandstone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.92, metallic: 0 },
  trim: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.88, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  slate: { graph: 'slate', slot: 'roof', roughness: 0.85, metallic: 0 },
  sheet: { graph: 'metal_painted', slot: 'roof', roughness: 0.65, metallic: 0.1 },
  zinc: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.75, metallic: 0.1 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.1 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.35, metallic: 0.05 },
};
const stone = rgb('c99f6b'),
  light = rgb('d8b684'),
  deep = rgb('b1854f'),
  gray = rgb('9f937d'),
  tread = rgb('b9ad97'),
  slate = rgb('4b4d55'),
  sheet = rgb('8f9793'),
  flat = rgb('7e7d76'),
  iron = rgb('6a2f2a'),
  green = rgb('27463a'),
  pane = rgb('262f35'),
  dial = rgb('ece6d2'),
  black = rgb('1f2022');

const FOOT = -6.6,
  PLINTH = 2.9,
  STRING = 9.9,
  CORNICE = 16.6,
  TOP = 17.9;

/* The mapped outline, walked with the outside on the left of the walker's right hand: every pair is a wall
   with u running to the right seen from outside. */
const OUTLINE = [
  [-22.4, 17.5],
  [-22.4, 26.2],
  [-8.7, 26.2],
  [-8.7, 31.4],
  [8.8, 31.4],
  [8.8, 27.7],
  [23.9, 27.7],
  [23.9, 18.9],
  [22.2, 18.9],
  [22.2, 4.6],
  [24.4, 4.6],
  [24.4, -3.2],
  [27.6, -3.2],
  [27.6, -9.7],
  [29.7, -9.7],
  [29.7, -25.2],
  [28.4, -25.2],
  [28.4, -32.3],
  [24.8, -32.3],
  [24.8, -39.7],
  [20.8, -39.7],
  [20.8, -61.8],
  [-15.5, -61.8],
  [-16, -40.7],
  [-20.5, -40.7],
  [-20.5, -33.6],
  [-24.4, -33.6],
  [-24.4, -25.9],
  [-26.2, -25.9],
  [-26.2, -11.6],
  [-24.9, -11.6],
  [-24.9, -4.8],
  [-22.8, -4.8],
  [-22.8, 3.2],
  [-20.5, 3.2],
  [-20.5, 17.5],
];

/** The same outline without its small steps, for the farthest look. */
const FAR = [
  [-22.4, 17.5],
  [-22.4, 26.2],
  [-8.7, 26.2],
  [-8.7, 31.4],
  [8.8, 31.4],
  [8.8, 27.7],
  [23.9, 27.7],
  [22.2, 11],
  [24.4, -3.2],
  [29.7, -9.7],
  [29.7, -25.2],
  [24.8, -39.7],
  [20.8, -39.7],
  [20.8, -61.8],
  [-15.5, -61.8],
  [-16, -40.7],
  [-24.4, -33.6],
  [-26.2, -11.6],
  [-20.5, 3.2],
];

/** The outline pushed out by d with mitred corners. */
function offset(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const e = (s, t) => {
      const x = t[0] - s[0],
        z = t[1] - s[1],
        l = Math.hypot(x, z);
      return [-z / l, x / l];
    };
    const [ax, az] = e(a, p),
      [bx, bz] = e(p, b),
      k = d / (1 + ax * bx + az * bz);
    return [p[0] + (ax + bx) * k, p[1] + (az + bz) * k];
  });
}
/** Moulding all round: `profile` lists [d, y] from the bottom up. */
function band(out, slot, ring, profile, color) {
  const rows = profile.map(([d, y]) => offset(ring, d).map(([x, z]) => [x, y, z]));
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      quad4(out, slot, rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i], color);
    }
}
function deck(out, slot, ring, y, color) {
  const f = earcut(ring.flat());
  for (let i = 0; i < f.length; i += 3) {
    const [a, b, c] = [f[i], f[i + 1], f[i + 2]].map((k) => [ring[k][0], y, ring[k][1]]);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];

const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Block standing out from a wall, open at its back. */
function raised(out, slot, F, u0, u1, y0, y1, d, color, back = 0) {
  const P = F.P;
  panel(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, P(u0, y0, back), P(u0, y0, d), P(u0, y1, d), P(u0, y1, back), color);
  quad4(out, slot, P(u1, y0, d), P(u1, y0, back), P(u1, y1, back), P(u1, y1, d), color);
  quad4(out, slot, P(u0, y1, d), P(u1, y1, d), P(u1, y1, back), P(u0, y1, back), color);
  quad4(out, slot, P(u0, y0, back), P(u1, y0, back), P(u1, y0, d), P(u0, y0, d), color);
}
/** Lathe about a vertical axis: `profile` lists [r, y] from the bottom up. */
function turned(out, slot, x, z, profile, sides, color, start = 0) {
  const p = ([r, y], i) => {
    const t = start + (2 * Math.PI * i) / sides;
    return [x + r * Math.cos(t), y, z - r * Math.sin(t)];
  };
  for (let k = 0; k + 1 < profile.length; k++)
    for (let i = 0; i < sides; i++) {
      const a = p(profile[k], i),
        b = p(profile[k], i + 1),
        c = p(profile[k + 1], i + 1),
        d = p(profile[k + 1], i);
      if (profile[k + 1][0] === 0) tri(out, slot, a, b, c, color);
      else if (profile[k][0] === 0) tri(out, slot, a, c, d, color);
      else quad4(out, slot, a, b, c, d, color);
    }
}

/** Free-standing Corinthian column on its base, u and d on a wall plane. */
function column(out, F, u, d, y0, y1, r, tier) {
  const [x, , z] = F.P(u, 0, d),
    sides = tier > 2 ? 8 : 6,
    cap = r * 2.3;
  const profile =
    tier > 2
      ? [
          [r * 1.35, y0],
          [r * 1.35, y0 + r * 0.6],
          [r, y0 + r * 0.9],
          [r * 0.86, y1 - cap],
          [r * 1.45, y1],
        ]
      : [
          [r * 1.1, y0],
          [r * 0.9, y1 - cap],
          [r * 1.4, y1],
        ];
  turned(out, 'trim', x, z, profile, sides, light);
}

/** Round-headed window; the glass lies on the wall and a raised stone frame gives it depth. */
function arched(out, F, u, w, y0, spring, tier, { key = true, proud = 0.3 } = {}) {
  const r = w / 2,
    n = [2, 3, 5, 8][tier],
    P = F.P;
  const at = (i, k) => {
    const t = Math.PI - (Math.PI * i) / n;
    return [u + k * Math.cos(t), spring + k * Math.sin(t)];
  };
  panel(out, 'glass', F, u - r, u + r, y0, spring, 0.04, pane);
  for (let i = 0; i < n; i++) {
    const a = at(i, r),
      b = at(i + 1, r);
    tri(out, 'glass', P(u, spring, 0.04), P(b[0], b[1], 0.04), P(a[0], a[1], 0.04), pane);
  }
  if (tier < 2) return;
  if (tier > 2) {
    const mid = (y0 + spring) / 2;
    panel(out, 'iron', F, u - r, u + r, mid - 0.07, mid + 0.07, 0.09, green);
    panel(out, 'iron', F, u - r, u + r, spring - 0.07, spring + 0.07, 0.09, green);
    for (const s of [-1, 1])
      panel(
        out,
        'iron',
        F,
        Math.min(u + s * r, u + s * (r - 0.12)),
        Math.max(u + s * r, u + s * (r - 0.12)),
        y0,
        spring,
        0.09,
        green,
      );
  }
  const R = r + 0.38;
  for (let i = 0; i < n; i++) {
    const a = at(i, r),
      b = at(i + 1, r),
      c = at(i + 1, R),
      e = at(i, R);
    const q = ([s, y], d) => P(s, y, d);
    quad4(out, 'trim', q(a, proud), q(b, proud), q(c, proud), q(e, proud), light);
    if (tier > 2) {
      quad4(out, 'trim', q(a, 0), q(b, 0), q(b, proud), q(a, proud), light);
      quad4(out, 'trim', q(e, proud), q(c, proud), q(c, 0), q(e, 0), light);
    }
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - R, u - r] : [u + r, u + R];
    if (tier > 2) raised(out, 'trim', F, a, b, y0, spring, proud, light);
    else jamb(out, F, a, b, y0, spring, proud);
  }
  if (tier > 2)
    raised(out, 'trim', F, u - R - 0.15, u + R + 0.15, y0 - 0.4, y0, proud + 0.12, light);
  else panel(out, 'trim', F, u - R - 0.1, u + R + 0.1, y0 - 0.4, y0, proud, light);
  if (key && tier > 2)
    raised(
      out,
      'trim',
      F,
      u - 0.2,
      u + 0.2,
      spring + r - 0.1,
      spring + R + 0.35,
      proud + 0.18,
      light,
    );
}

/** Upright strip of a window frame without its hidden ends. */
function jamb(out, F, u0, u1, y0, y1, d) {
  const P = F.P;
  panel(out, 'trim', F, u0, u1, y0, y1, d, light);
  quad4(out, 'trim', P(u0, y0, 0), P(u0, y0, d), P(u0, y1, d), P(u0, y1, 0), light);
  quad4(out, 'trim', P(u1, y0, d), P(u1, y0, 0), P(u1, y1, 0), P(u1, y1, d), light);
}

/** Alternating corner stones at the end of a wall. */
function quoins(out, F, u, side, y0, y1, tier) {
  if (tier < 3) {
    if (tier > 1)
      raised(out, 'trim', F, ...(side > 0 ? [u - 0.9, u] : [u, u + 0.9]), y0, y1, 0.14, light);
    return;
  }
  const n = Math.round((y1 - y0) / 0.95),
    h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.75 : 1.15,
      [a, b] = side > 0 ? [u - w, u + 0.14] : [u - 0.14, u + w];
    raised(out, 'trim', F, a, b, y0 + i * h + 0.06, y0 + (i + 1) * h - 0.06, 0.14, light);
  }
}

/** Both storeys of a plain wall: arched windows with twin pilasters between them. */
function arcade(out, F, u0, u1, tier) {
  const n = Math.max(1, Math.round((u1 - u0) / 3.7)),
    w = (u1 - u0) / n;
  if (u1 - u0 < 2.4) return;
  for (const [y0, spring, foot, head] of [
    [4, 7.1, PLINTH, 6.5],
    [11.2, 14.3, STRING + 0.1, 13.7],
  ]) {
    for (let i = 0; i < n; i++) arched(out, F, u0 + w * (i + 0.5), 1.6, y0, spring, tier);
    if (tier < 3 || w < 3.2) continue;
    for (let i = 0; i <= n; i++) {
      const c = u0 + w * i,
        ends = i === 0 ? [0.42] : i === n ? [-0.42] : [-0.42, 0.42];
      for (const e of ends)
        raised(out, 'trim', F, c + e - 0.22, c + e + 0.22, foot + 0.9, head, 0.2, light);
      raised(
        out,
        'trim',
        F,
        Math.max(u0, c - 0.75),
        Math.min(u1, c + 0.75),
        head,
        head + 0.6,
        0.28,
        light,
      );
    }
  }
}
/** Pavilion wall: one tall arched window between paired columns on each storey, quoins at the corners. */
function pavilion(out, F, u0, u1, tier) {
  const c = (u0 + u1) / 2,
    half = Math.min(3.1, (u1 - u0) / 2 - 1.5);
  for (const [foot, y0, spring, top] of [
    [PLINTH, 4.1, 7, 8.7],
    [STRING, 11.2, 14, 15.8],
  ]) {
    arched(out, F, c, 1.7, y0, spring, tier);
    if (tier < 2) continue;
    for (const s of [-1, 1]) {
      const a = c + s * (half - 1.1),
        b = c + s * half;
      raised(
        out,
        'trim',
        F,
        Math.min(a, b) - 0.5,
        Math.max(a, b) + 0.5,
        foot,
        foot + 1.1,
        1,
        light,
      );
      for (const u of [a, b]) column(out, F, u, 0.55, foot + 1.1, top, 0.31, tier);
    }
    raised(out, 'trim', F, c - half - 0.6, c + half + 0.6, top, top + 0.7, 1, light);
    quoins(out, F, u0, -1, foot, top + 0.5, tier);
    quoins(out, F, u1, 1, foot, top + 0.5, tier);
  }
}

/** Small open stone lantern with a pointed cap, as they stand on the pavilion corners. */
function aedicule(out, x, z, y, tier, s = 1) {
  const ring = (h) => rect(x - h * s, x + h * s, z - h * s, z + h * s);
  if (tier < 3) {
    band(
      out,
      'trim',
      ring(0.55),
      [
        [0, y],
        [0, y + 2.5 * s],
      ],
      light,
    );
    turned(
      out,
      'trim',
      x,
      z,
      [
        [0.8 * s, y + 2.5 * s],
        [0, y + 3.9 * s],
      ],
      4,
      light,
      Math.PI / 4,
    );
    return;
  }
  band(
    out,
    'trim',
    ring(0.62),
    [
      [0, y],
      [0, y + 0.6 * s],
      [-0.6 * s, y + 0.6 * s],
    ],
    light,
  );
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      turned(
        out,
        'trim',
        x + a * 0.4 * s,
        z + b * 0.4 * s,
        [
          [0.13 * s, y + 0.6 * s],
          [0.13 * s, y + 1.9 * s],
        ],
        5,
        light,
      );
  band(
    out,
    'trim',
    ring(0.6),
    [
      [-0.58 * s, y + 1.9 * s],
      [0, y + 1.9 * s],
      [0.1, y + 2.3 * s],
      [-0.55 * s, y + 2.75 * s],
    ],
    light,
  );
  turned(
    out,
    'trim',
    x,
    z,
    [
      [0.12 * s, y + 2.6 * s],
      [0.3 * s, y + 3.05 * s],
      [0, y + 3.9 * s],
    ],
    6,
    light,
  );
}
/** Ironwork along the edge of a mansard: posts, two rails and spikes. */
function cresting(out, ring, y, h, tier) {
  if (tier < 2) return;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % n]);
    for (const [y0, y1] of tier > 2
      ? [
          [y + 0.1, y + 0.18],
          [y + h * 0.62, y + h * 0.7],
        ]
      : [[y, y + h * 0.7]]) {
      panel(out, 'iron', F, 0, F.length, y0, y1, 0.02, iron);
      quad4(
        out,
        'iron',
        F.P(F.length, y0, -0.02),
        F.P(0, y0, -0.02),
        F.P(0, y1, -0.02),
        F.P(F.length, y1, -0.02),
        iron,
      );
    }
    if (tier < 3) continue;
    const m = Math.max(2, Math.round(F.length / 0.55));
    for (let k = 0; k < m; k++) {
      const [x, , z] = F.P((F.length * k) / m, 0, 0),
        big = k === 0;
      turned(
        out,
        'iron',
        x,
        z,
        [
          [big ? 0.09 : 0.06, y],
          [0, y + (big ? h * 1.7 : h)],
        ],
        big ? 4 : 3,
        iron,
      );
    }
  }
}
/** Steep slate roof on a pavilion, with a round-headed stone dormer in each open side. */
function mansard(out, [x0, x1, z0, z1], y, h, inset, tier, { dormers = 'nsew', crest = 1.1 } = {}) {
  const a = rect(x0, x1, z0, z1),
    mid = offset(a, -inset * 0.72),
    top = offset(a, -inset);
  const row = (ring, yy) => ring.map(([x, z]) => [x, yy, z]);
  const levels =
    tier > 1 ? [row(a, y), row(mid, y + h * 0.55), row(top, y + h)] : [row(a, y), row(top, y + h)];
  for (let k = 0; k + 1 < levels.length; k++)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, 'slate', levels[k][i], levels[k][j], levels[k + 1][j], levels[k + 1][i], slate);
    }
  if (tier === 0) {
    deck(out, 'iron', top, y + h, iron);
    return;
  }
  const lip = offset(top, 0.25);
  band(
    out,
    'iron',
    lip,
    [
      [-0.3, y + h - 0.05],
      [0, y + h],
      [0, y + h + 0.35],
      [-0.2, y + h + 0.4],
    ],
    iron,
  );
  deck(out, 'sheet', lip, y + h + 0.33, flat);
  cresting(out, top, y + h + 0.35, crest, tier);
  if (tier < 2) return;
  const sides = {
    w: 3,
    e: 1,
    n: 2,
    s: 0,
  };
  for (const key of dormers) {
    const i = sides[key],
      F = wallFace(a[i], a[(i + 1) % 4]);
    dormer(out, F, F.length / 2, y, 1.5, tier, -inset * 0.75);
  }
}
/** Stone lunette window in front of a roof. */
function dormer(out, F, u, y, w, tier, back) {
  const r = w / 2 + 0.55,
    n = tier > 2 ? 8 : 6,
    spring = y + 1.2,
    P = F.P;
  const at = (i, k) => {
    const t = Math.PI - (Math.PI * i) / n;
    return [u + k * Math.cos(t), spring + k * Math.sin(t)];
  };
  const face = [[u + r, y], ...Array.from({ length: n + 1 }, (_, i) => at(n - i, r)), [u - r, y]];
  const c = [u, y + 0.6];
  for (let i = 0; i + 1 < face.length; i++) {
    const p = face[i],
      q = face[i + 1];
    tri(out, 'trim', P(c[0], c[1], 0.02), P(p[0], p[1], 0.02), P(q[0], q[1], 0.02), light);
    quad4(
      out,
      'trim',
      P(p[0], p[1], 0.02),
      P(p[0], p[1], back),
      P(q[0], q[1], back),
      P(q[0], q[1], 0.02),
      light,
    );
  }
  if (tier > 1)
    for (let i = 0; i + 1 < face.length; i++) {
      const p = face[i],
        q = face[i + 1];
      tri(out, 'trim', P(c[0], c[1], back), P(q[0], q[1], back), P(p[0], p[1], back), light);
    }
  arched(out, { P: (s, yy, d) => P(s, yy, d + 0.03) }, u, w, y + 0.35, spring, Math.min(tier, 2), {
    key: false,
    proud: 0.18,
  });
  if (tier > 2) {
    const [x, , z] = P(u, 0, -0.2);
    turned(
      out,
      'trim',
      x,
      z,
      [
        [0.3, spring + r - 0.1],
        [0.36, spring + r + 0.5],
        [0, spring + r + 1.7],
      ],
      4,
      light,
      Math.PI / 4,
    );
  }
}

/** Balustrade between solid blocks. */
function balustrade(out, F, u0, u1, y, tier, h = 1.05) {
  if (tier < 2) return;
  if (tier < 3) {
    raised(out, 'trim', F, u0, u1, y, y + h, 0.12, light, -0.12);
    quad4(
      out,
      'trim',
      F.P(u1, y, -0.12),
      F.P(u0, y, -0.12),
      F.P(u0, y + h, -0.12),
      F.P(u1, y + h, -0.12),
      light,
    );
    return;
  }
  for (const [a, b] of [
    [y, y + 0.2],
    [y + h - 0.2, y + h],
  ]) {
    raised(out, 'trim', F, u0, u1, a, b, 0.18, light, -0.18);
    quad4(
      out,
      'trim',
      F.P(u1, a, -0.18),
      F.P(u0, a, -0.18),
      F.P(u0, b, -0.18),
      F.P(u1, b, -0.18),
      light,
    );
  }
  const n = Math.max(1, Math.round((u1 - u0) / 0.42));
  for (let i = 0; i < n; i++) {
    const [x, , z] = F.P(u0 + ((u1 - u0) * (i + 0.5)) / n, 0, 0);
    turned(
      out,
      'trim',
      x,
      z,
      [
        [0.07, y + 0.2],
        [0.14, y + 0.42],
        [0.07, y + h - 0.2],
      ],
      4,
      light,
    );
  }
}

/** Walls that read as pavilions, named by the outline corner they start from. */
const PAVILIONS = new Set(['-22.4,17.5', '23.9,27.7', '24.4,4.6', '-22.8,-4.8']);

function farWalls(out) {
  band(
    out,
    'base',
    FAR,
    [
      [0.2, FOOT],
      [0.2, PLINTH],
    ],
    gray,
  );
  band(
    out,
    'sandstone',
    FAR,
    [
      [0, PLINTH],
      [0, CORNICE],
    ],
    stone,
  );
  band(
    out,
    'trim',
    FAR,
    [
      [0, CORNICE - 0.4],
      [1, CORNICE + 0.6],
      [0, TOP + 0.4],
    ],
    light,
  );
  deck(out, 'sheet', FAR, TOP + 0.4, flat);
  for (let i = 0; i < FAR.length; i++) {
    const F = wallFace(FAR[i], FAR[(i + 1) % FAR.length]),
      m = Math.floor(F.length / 5.5);
    for (let k = 0; k < m; k++)
      for (const y of [4, 11.2]) {
        const u = (F.length * (k + 0.5)) / m;
        panel(out, 'glass', F, u - 0.8, u + 0.8, y, y + 4, 0.06, pane);
      }
  }
}
function walls(out, tier) {
  if (tier === 0) return farWalls(out);
  const n = OUTLINE.length;
  band(
    out,
    'base',
    OUTLINE,
    [
      [0.3, FOOT],
      [0.3, PLINTH - 0.25],
      [0, PLINTH],
    ],
    gray,
  );
  band(
    out,
    'sandstone',
    OUTLINE,
    [
      [0, PLINTH],
      [0, CORNICE],
    ],
    stone,
  );
  if (tier > 0)
    band(
      out,
      'trim',
      OUTLINE,
      tier > 1
        ? [
            [0, STRING - 0.9],
            [0.25, STRING - 0.75],
            [0.7, STRING - 0.2],
            [0.7, STRING],
            [0, STRING + 0.15],
          ]
        : [
            [0, STRING - 0.8],
            [0.6, STRING - 0.1],
            [0, STRING + 0.1],
          ],
      light,
    );
  band(
    out,
    'trim',
    OUTLINE,
    tier > 1
      ? [
          [0, CORNICE - 0.9],
          [0.22, CORNICE - 0.8],
          [0.22, CORNICE - 0.1],
          [1, CORNICE + 0.35],
          [1.1, CORNICE + 0.75],
          [0.1, CORNICE + 0.95],
        ]
      : [
          [0, CORNICE - 0.6],
          [1.05, CORNICE + 0.4],
          [1.05, CORNICE + 0.75],
          [0.1, CORNICE + 0.95],
        ],
    light,
  );
  band(
    out,
    'trim',
    OUTLINE,
    [
      [0.1, CORNICE + 0.95],
      [0.1, TOP + 0.5],
      [-0.5, TOP + 0.5],
      [-0.5, TOP - 0.3],
    ],
    light,
  );
  deck(out, 'sheet', offset(OUTLINE, -0.5), TOP - 0.3, flat);
  for (let i = 0; i < n; i++) {
    const a = OUTLINE[i],
      F = wallFace(a, OUTLINE[(i + 1) % n]),
      L = F.length;
    if (tier > 2 && L > 1.5) {
      const m = Math.round(L / 0.95);
      for (let k = 0; k < m; k++) {
        const u = (L * (k + 0.5)) / m;
        raised(out, 'trim', F, u - 0.16, u + 0.16, CORNICE - 0.35, CORNICE + 0.2, 0.72, light, 0.2);
      }
    }
    const key = a.join(',');
    if (key === '-22.4,26.2') {
      pavilion(out, F, 0, 9, tier);
      triple(out, F, 11.4, tier);
    } else if (key === '8.8,27.7') {
      triple(out, F, 3, tier);
      pavilion(out, F, 6, L, tier);
    } else if (key === '-8.7,31.4') upperFront(out, F, tier);
    else if (key === '29.7,-9.7' || key === '-26.2,-25.9') hallBay(out, F, tier);
    else if (PAVILIONS.has(key)) pavilion(out, F, 0, L, tier);
    else arcade(out, F, 0.2, L - 0.2, tier);
  }
}
/** Link of the front: an arched window between two narrow flat ones, on both storeys. */
function triple(out, F, c, tier) {
  for (const [y0, spring] of [
    [4, 7],
    [11.2, 14.1],
  ]) {
    arched(out, F, c, 1.5, y0, spring, tier);
    for (const s of [-1, 1]) {
      const u = c + s * 1.85;
      panel(out, 'glass', F, u - 0.42, u + 0.42, y0, spring - 0.1, 0.04, pane);
      if (tier < 2) continue;
      raised(out, 'trim', F, u - 0.65, u + 0.65, spring - 0.1, spring + 0.3, 0.3, light);
      raised(out, 'trim', F, u - 0.65, u + 0.65, y0 - 0.4, y0, 0.3, light);
      raised(
        out,
        'trim',
        F,
        u + s * 0.42 - 0.12,
        u + s * 0.42 + 0.12,
        y0,
        spring - 0.1,
        0.24,
        light,
      );
    }
  }
}
/** Pair of flat pilasters on the front. */
function pilasters(out, F, c, y0, foot, top, tier) {
  if (tier < 1) return;
  if (tier < 2) return raised(out, 'trim', F, c - 0.65, c + 0.65, y0, top, 0.3, light);
  raised(out, 'trim', F, c - 0.8, c + 0.8, y0, foot, 0.42, light);
  for (const e of [-0.37, 0.37]) {
    raised(out, 'trim', F, c + e - 0.27, c + e + 0.27, foot, top - 0.55, 0.28, light);
    raised(out, 'trim', F, c + e - 0.34, c + e + 0.34, top - 0.55, top, 0.38, light);
  }
}
/** Upper storey of the middle: an open loggia between columns, an arched window on each side. */
function upperFront(out, F, tier) {
  const m = F.length / 2,
    y = STRING + 0.2,
    top = 15.7;
  panel(out, 'trim', F, m - 3.7, m + 3.7, y, top - 0.1, 0.05, hollow);
  panel(out, 'glass', F, m - 0.9, m + 0.9, y, y + 3, 0.09, black);
  for (const s of [-1, 1]) {
    arched(out, F, m + s * 6.1, 1.6, y + 1.2, 13.9, tier);
    for (const c of [4.5, 7.8]) pilasters(out, F, m + s * c, y, y + 1.2, top, tier);
    if (tier > 1)
      raised(out, 'trim', F, m + s * 1.9 - 0.75, m + s * 1.9 + 0.75, y, y + 1.2, 1.05, light);
    for (const e of tier > 1 ? [-0.36, 0.36] : [0])
      column(
        out,
        F,
        m + s * 1.9 + e,
        0.55,
        tier > 1 ? y + 1.2 : y,
        top,
        tier > 1 ? 0.3 : 0.5,
        tier,
      );
  }
  raised(out, 'trim', F, m - 3.75, m + 3.75, top, CORNICE - 0.85, 0.95, light);
}
const hollow = rgb('5b4128');

const PORCH = [-8.7, 8.8, 31.3, 34.6],
  LEVEL = -0.4;
/** Ground storey of the middle: closed bays with an arched window left and right of the open porch, terrace on top. */
function portico(out, tier) {
  const [x0, x1, zb, zf] = PORCH,
    y = PLINTH,
    head = 8.6;
  const ring = rect(x0, x1, zb, zf);
  band(
    out,
    'base',
    ring,
    [
      [0.02, FOOT],
      [0.02, y],
    ],
    gray,
  );
  deck(out, 'base', ring, y, tread);
  const F = wallFace([x0, zf], [x1, zf]),
    m = F.length / 2;
  band(
    out,
    'trim',
    ring,
    [
      [-0.9, head],
      [0, head],
      [0, 9.3],
      [0.55, 9.6],
      [0.55, STRING],
    ],
    light,
  );
  deck(out, 'trim', offset(ring, 0.55), STRING, light);
  // Underside of the ceiling, seen from the stair.
  quad4(
    out,
    'trim',
    [x0, head + 0.05, zb],
    [x1, head + 0.05, zb],
    [x1, head + 0.05, zf],
    [x0, head + 0.05, zf],
    deep,
  );
  // Back of the porch with its arched door.
  const B = wallFace([x0, zb + 0.15], [x1, zb + 0.15]);
  panel(out, 'sandstone', B, 4.9, F.length - 4.9, y, head, 0, hollow);
  arched(out, B, m, 1.9, y, 6, tier);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [x0, x0 + 4.9] : [x1 - 4.9, x1];
    band(
      out,
      'sandstone',
      rect(a, b, zb, zf - 0.2),
      [
        [0, y],
        [0, head],
      ],
      stone,
    );
    const G = { ...F, P: (u, yy, d) => F.P(u, yy, d - 0.2) };
    arched(out, G, m + s * 6.35, 1.7, 4.4, 7.2, tier);
    pilasters(out, G, m + s * 8, y, 4.3, head, tier);
    pilasters(out, G, m + s * 4.66, y, 4.3, head, tier);
    if (tier > 0)
      post(out, F, m + s * 1.95 - 0.8, m + s * 1.95 + 0.8, y, y + 1.4, -0.05, -1.05, light);
    for (const e of tier > 1 ? [-0.38, 0.38] : [0])
      column(
        out,
        F,
        m + s * 1.95 + e,
        -0.55,
        tier > 0 ? y + 1.4 : y,
        head,
        tier > 1 ? 0.33 : 0.5,
        tier,
      );
    // Side walls of the terrace storey.
    const E = s < 0 ? wallFace([x0, zb], [x0, zf]) : wallFace([x1, zf], [x1, zb]);
    if (tier > 1)
      balustrade(out, { ...E, P: (u, yy, d) => E.P(u, yy, d + 0.2) }, 0, E.length, STRING, tier);
  }
  if (tier < 1) return;
  const rail = { ...F, P: (u, yy, d) => F.P(u, yy, d + 0.2) };
  balustrade(out, rail, 0, F.length, STRING, Math.max(tier, 2));
  if (tier > 1)
    for (const u of [0.6, 4.2, 6.8, 10.7, 13.3, 16.9])
      post(out, rail, u - 0.65, u + 0.65, STRING, STRING + 1.15, 0.24, -0.24, light);
}
/** Pediment on the middle of the front, attic blocks with urns beside it. */
function crown(out, tier) {
  const y = TOP + 0.45,
    F = wallFace([-8.7, 31.7], [8.8, 31.7]);
  gable(out, F, 8.75, CORNICE + 0.8, 5.9, 2.6, 0.2, 4.6, tier);
  for (const s of [-1, 1]) {
    const c = 0.05 + s * 6.4,
      ring = rect(c - 2.1, c + 2.1, 26.6, 30.6);
    band(
      out,
      'trim',
      ring,
      [
        [0, y - 0.6],
        [0, 20],
        [0.45, 20.4],
        [0.45, 20.7],
        [0, 20.8],
      ],
      light,
    );
    deck(out, 'sheet', ring, 20.8, flat);
    if (tier < 2) continue;
    const G = wallFace(ring[1], ring[2]);
    raised(out, 'sandstone', G, 0.9, 3.3, y + 0.5, 19.7, 0.12, deep);
    for (const x of [c - 1.6, c + 1.6]) urn(out, x, 30.1, 20.8, 1.7, tier);
  }
}
function urn(out, x, z, y, h, tier) {
  turned(
    out,
    'trim',
    x,
    z,
    tier > 2
      ? [
          [0.32, y],
          [0.2, y + h * 0.2],
          [0.45, y + h * 0.45],
          [0.42, y + h * 0.62],
          [0.14, y + h * 0.75],
          [0.2, y + h * 0.86],
          [0, y + h],
        ]
      : [
          [0.3, y],
          [0.45, y + h * 0.5],
          [0, y + h],
        ],
    tier > 2 ? 8 : 5,
    light,
  );
}
/** Pediment: triangular front with a raking cornice, running back into the roof. */
function gable(out, F, c, y, half, rise, d, back, tier) {
  const P = F.P,
    t = 0.45,
    k = half + 0.5;
  const face = (dd, w, y0, y1, color) =>
    tri(out, 'trim', P(c - w, y0, dd), P(c + w, y0, dd), P(c, y1, dd), color);
  face(d, half, y, y + rise, deep);
  for (const s of [-1, 1]) {
    const q = (a, b, e, f, color) =>
      s > 0 ? quad4(out, 'trim', a, b, e, f, color) : quad4(out, 'trim', b, a, f, e, color);
    const u = (v) => c + s * v;
    // Front of the raking cornice, its underside and the roof behind it.
    q(
      P(u(half - 0.6), y, d + 0.5),
      P(u(k), y, d + 0.5),
      P(c, y + rise + t, d + 0.5),
      P(c, y + rise - 0.25, d + 0.5),
      light,
    );
    q(
      P(u(half - 0.6), y, d),
      P(u(half - 0.6), y, d + 0.5),
      P(c, y + rise - 0.25, d + 0.5),
      P(c, y + rise - 0.25, d),
      light,
    );
    q(
      P(u(half - 0.6), y, -0.3),
      P(u(k), y, -0.3),
      P(u(k), y, d + 0.5),
      P(u(half - 0.6), y, d + 0.5),
      light,
    );
    q(
      P(u(k), y, d + 0.5),
      P(u(k), y, -back),
      P(c, y + rise + t, -back),
      P(c, y + rise + t, d + 0.5),
      sheet,
    );
  }
  if (tier < 2) return;
  // Carved shield with scrolls, as plain blocks.
  raised(out, 'trim', F, c - 0.55, c + 0.55, y + 0.35, y + rise * 0.72, d + 0.3, light, d);
  for (const s of [-1, 1])
    for (const [a, h] of [
      [1.35, 0.42],
      [2.3, 0.3],
    ])
      raised(
        out,
        'trim',
        F,
        c + s * a - 0.38,
        c + s * a + 0.38,
        y + 0.3,
        y + 0.3 + rise * h,
        d + 0.2,
        light,
        d,
      );
}

/** Wide bay in the flank of the hall: three large glazed openings between giant columns under a pediment. */
function hallBay(out, F, tier) {
  const L = F.length,
    m = L / 2,
    k = L / 15.5,
    y = 11.3,
    top = 15.7;
  const n = Math.round(L / 3.8);
  for (let i = 0; i < n; i++) arched(out, F, (L * (i + 0.5)) / n, 1.7, 4, 7.1, tier);
  for (const [a, b] of [
    [-5.75, -3.25],
    [-1.8, 1.8],
    [3.25, 5.75],
  ]) {
    const [u0, u1] = [m + a * k, m + b * k];
    panel(out, 'glass', F, u0, u1, y, top - 0.1, 0.04, pane);
    if (tier < 2) continue;
    const c = Math.round((u1 - u0) / 0.65);
    if (tier > 2)
      for (let i = 0; i <= c; i++) {
        const u = u0 + ((u1 - u0) * i) / c;
        panel(
          out,
          'iron',
          F,
          Math.max(u0, u - 0.035),
          Math.min(u1, u + 0.035),
          y,
          top - 0.1,
          0.08,
          green,
        );
      }
    for (const v of tier > 2 ? [12.3, 13.7, 14.9] : [13.7])
      panel(out, 'iron', F, u0, u1, v - 0.05, v + 0.05, 0.12, green);
    balustrade(
      out,
      { ...F, P: (u, yy, d) => F.P(u, yy, d + 0.45) },
      u0,
      u1,
      STRING + 0.15,
      tier,
      1.1,
    );
  }
  for (const s of [-1, 1]) {
    pilasters(out, F, m + s * 7 * k, STRING + 0.1, y, top, tier);
    for (const [c, w] of [
      [2.5, 0.85],
      [6, 0.5],
    ]) {
      if (tier > 1)
        raised(out, 'trim', F, m + s * c * k - w, m + s * c * k + w, STRING + 0.1, y, 1, light);
      const e = tier < 1 ? [] : c === 2.5 && tier > 1 ? [-0.38, 0.38] : [0];
      for (const v of e) column(out, F, m + s * c * k + v, 0.52, y, top, 0.32, tier);
    }
  }
  if (tier > 0) raised(out, 'trim', F, 0.3, L - 0.3, top, CORNICE - 0.85, 0.95, light);
}
/** Attic over that bay: stone box, curved corrugated roof and the dark red vent on top. */
function hallAttic(out, [xa, xb], z0, z1, tier) {
  const ring = rect(Math.min(xa, xb), Math.max(xa, xb), z0, z1),
    y = 20.6;
  band(
    out,
    'trim',
    ring,
    [
      [0, TOP - 0.3],
      [0, y - 0.4],
      [0.3, y - 0.2],
      [0.3, y],
      [-0.5, y],
    ],
    light,
  );
  const n = tier > 2 ? 6 : tier > 1 ? 4 : tier > 0 ? 2 : 1,
    profile = Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / (2 * n);
      return [-0.5 - 3.4 * (1 - Math.cos(t)), y + 3.6 * Math.sin(t)];
    });
  band(out, 'zinc', ring, profile, sheet);
  deck(out, 'zinc', offset(ring, -3.9), y + 3.6, sheet);
  const [cx, cz] = [(xa + xb) / 2, (z0 + z1) / 2],
    box = rect(cx - 1.8, cx + 1.8, cz - 1.8, cz + 1.8);
  band(
    out,
    'iron',
    box,
    tier > 1
      ? [
          [0, y + 3.5],
          [0, y + 4.1],
          [0.3, y + 4.2],
          [0.3, y + 4.9],
          [0, y + 5],
          [0, y + 5.3],
          [0.4, y + 5.6],
          [0.4, y + 5.75],
        ]
      : [
          [0, y + 3.5],
          [0.2, y + 5.75],
        ],
    iron,
  );
  deck(out, 'sheet', offset(box, tier > 1 ? 0.4 : 0.2), y + 5.75, flat);
}
/** Free-standing pier, u0..u1 wide, from d1 back to d0. */
function post(out, G, u0, u1, y0, y1, d1, d0, color) {
  raised(out, 'trim', G, u0, u1, y0, y1, d1, color, d0);
  quad4(out, 'trim', G.P(u1, y0, d0), G.P(u0, y0, d0), G.P(u0, y1, d0), G.P(u1, y1, d0), color);
}

/** The George Street stair of 1934: a landing on an arch, then steps that spread toward the street. */
function stair(out, tier) {
  const y = PLINTH,
    z0 = 34.6,
    z1 = 39.2,
    z2 = 43.4,
    low = 0.9,
    xl = -2.3,
    xr = 6.2;
  deckQuad(out, xl, xr, z0, z1, y);
  const n = tier > 2 ? 11 : tier > 1 ? 6 : 1;
  const flare = (z) => (1.8 * (z - z1)) / (z2 - z1);
  if (n === 1)
    quad4(out, 'base', [xl - 1.8, low, z2], [xr + 1.8, low, z2], [xr, y, z1], [xl, y, z1], tread);
  else
    for (let i = 0; i < n; i++) {
      const a = z1 + ((z2 - z1) * i) / n,
        b = z1 + ((z2 - z1) * (i + 1)) / n,
        h = y - ((y - low) * (i + 1)) / n,
        above = y - ((y - low) * i) / n,
        f = flare(b),
        g = flare(a);
      quad4(out, 'base', [xl - g, h, a], [xl - f, h, b], [xr + f, h, b], [xr + g, h, a], tread);
      quad4(
        out,
        'base',
        [xl - g, h, a],
        [xr + g, h, a],
        [xr + g, above, a],
        [xl - g, above, a],
        gray,
      );
    }
  quad4(
    out,
    'base',
    [xl - 1.8, FOOT, z2],
    [xr + 1.8, FOOT, z2],
    [xr + 1.8, low, z2],
    [xl - 1.8, low, z2],
    gray,
  );
  // Side walls: an arched way passes under the landing, solid below the steps.
  for (const s of [-1, 1]) {
    const x = s < 0 ? xl : xr,
      G = s < 0 ? wallFace([x, z0], [x, z1]) : wallFace([x, z1], [x, z0]),
      E = s < 0 ? wallFace([x, z1], [x - 1.8, z2]) : wallFace([x + 1.8, z2], [x, z1]);
    panel(out, 'base', G, 0, G.length, FOOT, y, 0, gray);
    if (tier > 0) passage(out, G, G.length / 2, tier);
    const [ya, yb] = s < 0 ? [y, low] : [low, y],
      M = E.length;
    quad4(out, 'base', E.P(0, FOOT), E.P(M, FOOT), E.P(M, yb), E.P(0, ya), gray);
    if (tier < 1) continue;
    const back = { ...G, P: (u, yy, d) => G.P(u, yy, d - 0.2) };
    balustrade(out, back, 0, G.length, y, tier, 0.95);
    // Sloping rail along the steps with an end block and its lamp.
    const h = 0.95,
      p = (u, yy, d) => E.P(u, yy, d - 0.2);
    for (const [u, v, d] of [
      [0, M, 0.18],
      [M, 0, -0.18],
    ]) {
      const [a, b] = u === 0 ? [ya, yb] : [yb, ya];
      const drop = d < 0 ? 0.35 : 0;
      quad4(
        out,
        'trim',
        p(u, a - drop, d),
        p(v, b - drop, d),
        p(v, b + h, d),
        p(u, a + h, d),
        light,
      );
    }
    quad4(
      out,
      'trim',
      p(0, ya + h, 0.18),
      p(M, yb + h, 0.18),
      p(M, yb + h, -0.18),
      p(0, ya + h, -0.18),
      light,
    );
    const u = s < 0 ? M : 0;
    post(out, { P: p }, u - 0.4, u + 0.4, FOOT, low + 1.35, 0.4, -0.4, light);
    if (tier > 1) {
      const [bx, , bz] = p(u, 0, 0);
      turned(
        out,
        'iron',
        bx,
        bz,
        [
          [0.16, low + 1.35],
          [0.07, low + 1.8],
          [0.07, low + 3.3],
        ],
        6,
        green,
      );
      turned(
        out,
        'trim',
        bx,
        bz,
        [
          [0.16, low + 3.3],
          [0.34, low + 3.9],
          [0, low + 4.3],
        ],
        6,
        dial,
      );
    }
  }
}
const deckQuad = (out, x0, x1, z0, z1, y) =>
  quad4(out, 'base', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], tread);
/** Dark flat-arched opening in a base wall. */
function passage(out, F, c, tier) {
  const w = 1.6,
    y0 = LEVEL,
    y1 = 1.1,
    n = tier > 2 ? 8 : 4;
  panel(out, 'base', F, c - w, c + w, y0, y1, 0.04, black);
  for (let i = 0; i < n; i++) {
    const at = (k) => {
      const t = (Math.PI * k) / n;
      return F.P(c + w * Math.cos(t), y1 + 0.8 * Math.sin(t), 0.04);
    };
    tri(out, 'base', F.P(c, y1, 0.04), at(i), at(i + 1), black);
  }
}

const TX = 0.35,
  TZ = 22.5;
/** Clock face with a stone ring, hands and marks. */
function clock(out, F, c, y, tier) {
  const n = tier > 2 ? 24 : tier > 1 ? 16 : 8;
  const at = (k, r, d) =>
    F.P(c + r * Math.cos((2 * Math.PI * k) / n), y + r * Math.sin((2 * Math.PI * k) / n), d);
  for (let k = 0; k < n; k++) {
    tri(out, 'trim', F.P(c, y, 0.12), at(k, 1.25, 0.12), at(k + 1, 1.25, 0.12), dial);
    if (tier < 2) continue;
    quad4(
      out,
      'trim',
      at(k, 1.25, 0.32),
      at(k, 1.6, 0.32),
      at(k + 1, 1.6, 0.32),
      at(k + 1, 1.25, 0.32),
      light,
    );
    quad4(
      out,
      'trim',
      at(k, 1.6, 0.32),
      at(k, 1.6, 0),
      at(k + 1, 1.6, 0),
      at(k + 1, 1.6, 0.32),
      light,
    );
    quad4(
      out,
      'trim',
      at(k, 1.25, 0.12),
      at(k, 1.25, 0.32),
      at(k + 1, 1.25, 0.32),
      at(k + 1, 1.25, 0.12),
      light,
    );
  }
  if (tier < 2) return;
  const bar = (t, a0, a1, w0, w1, d) => {
    const p = (a, b) =>
      F.P(c + a * Math.sin(t) + b * Math.cos(t), y + a * Math.cos(t) - b * Math.sin(t), d);
    quad4(out, 'iron', p(a0, -w0), p(a0, w0), p(a1, w1), p(a1, -w1), black);
  };
  bar((10.15 * Math.PI) / 6, -0.2, 0.7, 0.09, 0.05, 0.17);
  bar((9 * Math.PI) / 30, -0.2, 1.05, 0.06, 0.03, 0.18);
  if (tier > 2) for (let k = 0; k < 12; k++) bar((Math.PI * k) / 6, 0.92, 1.15, 0.05, 0.05, 0.15);
}
function tower(out, tier) {
  const A = rect(-4.4, 5, 18, 27),
    C = rect(-3.8, 4.5, 18.6, 26.4),
    B = rect(-2.9, 3.6, 19.3, 25.7),
    side = (ring, i) => wallFace(ring[i], ring[(i + 1) % 4]);
  // Square shaft with banded corners and an arched window.
  band(
    out,
    'sandstone',
    A,
    [
      [0, TOP - 0.3],
      [0, 27.6],
    ],
    stone,
  );
  band(
    out,
    'trim',
    A,
    tier > 1
      ? [
          [0, 27.3],
          [0.5, 27.7],
          [0.5, 28],
          [-0.5, 28.6],
        ]
      : [
          [0, 27.3],
          [0.5, 27.8],
          [-0.5, 28.6],
        ],
    light,
  );
  for (let i = 0; i < 4; i++) {
    const F = side(A, i);
    arched(out, F, F.length / 2, 2, 22, 24.7, tier);
    if (tier > 1 && i === 1) raised(out, 'trim', F, 2.6, F.length - 2.6, 21.1, 21.6, 0.5, light);
    quoins(out, F, 0, -1, 19, 27.2, tier);
    quoins(out, F, F.length, 1, 19, 27.2, tier);
  }
  // Belfry: three narrow arches between columns, buttresses at the corners.
  band(
    out,
    'sandstone',
    C,
    [
      [0, 28.2],
      [0, 32.2],
    ],
    stone,
  );
  band(
    out,
    'trim',
    C,
    tier > 1
      ? [
          [0, 32],
          [0.2, 32.2],
          [0.2, 32.6],
          [0.85, 33],
          [0.85, 33.3],
          [-0.8, 33.8],
        ]
      : [
          [0, 32],
          [0.8, 33.1],
          [-0.8, 33.8],
        ],
    light,
  );
  for (let i = 0; i < 4; i++) {
    const F = side(C, i),
      c = F.length / 2;
    if (tier === 0) panel(out, 'glass', F, c - 1.7, c + 1.7, 29.2, 31.3, 0.05, pane);
    for (const e of tier > 0 ? [-1.35, 0, 1.35] : []) {
      arched(out, F, c + e, 0.75, 29.2, 30.8, Math.min(tier, 2) === 2 ? 1 : tier);
    }
    if (tier > 0) raised(out, 'trim', F, c - 2.35, c + 2.35, 31.2, 31.6, 0.5, light);
    if (tier > 0)
      for (const e of [-2.02, -0.67, 0.67, 2.02])
        column(out, F, c + e, 0.25, 28.15, 31.2, 0.19, Math.min(tier, 2));
    for (const s of [-1, 1]) {
      const u = c + s * (c - 0.55);
      if (tier > 0) raised(out, 'trim', F, u - 0.55, u + 0.55, 28.1, 32.2, 0.4, light);
    }
  }
  // Clock stage with corner pilasters, a low curved gable over each face and balls on the corners.
  band(
    out,
    'sandstone',
    B,
    [
      [0, 33.4],
      [0, 39.6],
    ],
    stone,
  );
  band(
    out,
    'trim',
    B,
    tier > 1
      ? [
          [0, 39.2],
          [0.15, 39.4],
          [0.15, 39.8],
          [0.6, 40.1],
          [0.6, 40.4],
          [-0.3, 40.8],
          [-0.3, 41.6],
          [-0.8, 41.9],
        ]
      : [
          [0, 39.2],
          [0.6, 40.2],
          [-0.8, 41.6],
        ],
    light,
  );
  deck(out, 'trim', offset(B, -0.8), tier > 1 ? 41.9 : 41.6, light);
  for (let i = 0; i < 4; i++) {
    const F = side(B, i),
      c = F.length / 2;
    clock(out, F, c, 37.2, tier);
    if (tier < 2) continue;
    for (const s of [-1, 1]) {
      raised(out, 'trim', F, c + s * 2.55 - 0.55, c + s * 2.55 + 0.55, 33.7, 34.5, 0.34, light);
      for (const e of [-0.27, 0.27])
        raised(
          out,
          'trim',
          F,
          c + s * 2.55 + e - 0.2,
          c + s * 2.55 + e + 0.2,
          34.5,
          39.2,
          0.24,
          light,
        );
    }
    raisedArch(out, F, c, 40.4, 1.9, 1.2, 0.35, tier);
  }
  if (tier > 1) for (const [x, z] of offset(B, -0.1)) urn(out, x, z, 40.4, 1.6, tier);
  // Round lantern with its ten columns, dome and finial.
  if (tier === 0) {
    turned(
      out,
      'trim',
      TX,
      TZ,
      [
        [2.4, 41.5],
        [1.9, 43.4],
        [1.9, 47.9],
        [2.5, 49],
        [1.65, 51.4],
        [0, 55],
      ],
      6,
      light,
    );
    return;
  }
  const s = tier > 2 ? 20 : tier > 1 ? 12 : tier > 0 ? 10 : 6;
  turned(
    out,
    'trim',
    TX,
    TZ,
    [
      [2.5, tier > 1 ? 41.85 : 41.5],
      [2.5, 42.6],
      [2.2, 43.4],
      [2.2, 43.9],
      [0, 43.9],
    ],
    s,
    light,
  );
  turned(
    out,
    'sandstone',
    TX,
    TZ,
    [
      [1.2, 43.8],
      [1.2, 48],
    ],
    tier > 1 ? 10 : 6,
    tier > 1 ? hollow : stone,
  );
  if (tier > 0)
    for (let k = 0; k < 10; k++) {
      const t = (Math.PI * (k + 0.5)) / 5;
      const F = { P: (_u, y) => [TX + 1.85 * Math.cos(t), y, TZ - 1.85 * Math.sin(t)] };
      column(out, F, 0, 0, 43.9, 47.9, 0.23, tier > 1 ? tier : 2);
    }
  else
    turned(
      out,
      'trim',
      TX,
      TZ,
      [
        [1.9, 43.9],
        [1.9, 47.9],
      ],
      6,
      light,
    );
  turned(
    out,
    'trim',
    TX,
    TZ,
    [
      [1.1, 47.9],
      [2.1, 47.9],
      [2.15, 48.6],
      [2.55, 48.9],
      [2.55, 49.2],
      [2.1, 49.3],
      ...(tier > 1
        ? [
            [2, 50.3],
            [1.65, 51.4],
            [1.1, 52.3],
            [0.5, 52.9],
            [0.4, 53.4],
            [0.5, 53.6],
            [0.12, 54],
            [0, 55],
          ]
        : [
            [1.65, 51.4],
            [0.4, 53.2],
            [0, 55],
          ]),
    ],
    s,
    light,
  );
}
/** Low curved gable standing on a cornice. */
function raisedArch(out, F, c, y, half, rise, d, tier) {
  const n = tier > 2 ? 8 : 4,
    at = (i, dd) => {
      const v = -1 + (2 * i) / n;
      return F.P(c + half * v, y + rise * (1 - v * v) + 0.02, dd);
    };
  for (let i = 0; i < n; i++) {
    tri(out, 'trim', F.P(c, y, d), at(i + 1, d), at(i, d), light);
    quad4(out, 'trim', at(i, d), at(i + 1, d), at(i + 1, -0.7), at(i, -0.7), light);
  }
}

/** Centennial Hall: high walls with round windows under a hipped metal roof with ridge vents. */
function hall(out, tier) {
  const ring = rect(-12, 14.6, -56, -5),
    top = 21;
  band(
    out,
    'sandstone',
    ring,
    [
      [0, TOP - 0.4],
      [0, top],
    ],
    stone,
  );
  band(
    out,
    'trim',
    ring,
    [
      [0, top - 0.5],
      [0.6, top],
      [0.6, top + 0.35],
    ],
    light,
  );
  const eave = offset(ring, 0.6),
    y0 = top + 0.35,
    y1 = 26.4,
    r = 11;
  const [a, b, c, d] = eave.map(([x, z]) => [x, y0, z]),
    m = 1.3,
    e = [m, y1, eave[1][1] - r],
    f = [m, y1, eave[0][1] + r];
  quad4(out, 'zinc', a, b, e, f, sheet);
  tri(out, 'zinc', b, c, e, sheet);
  quad4(out, 'zinc', c, d, f, e, sheet);
  tri(out, 'zinc', d, a, f, sheet);
  if (tier < 1) return;
  for (const z of [-20, -31, -42]) {
    const v = rect(m - 1.1, m + 1.1, z - 1.6, z + 1.6);
    band(
      out,
      'sheet',
      v,
      [
        [0, y1 - 1.2],
        [0, y1 + 0.9],
        [0.3, y1 + 0.9],
        [-0.9, y1 + 1.8],
      ],
      sheet,
    );
    deck(out, 'sheet', offset(v, -0.9), y1 + 1.8, sheet);
  }
  for (const i of [0, 2]) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    for (let k = 0; k < 11; k++)
      arched(out, F, (F.length * (k + 0.5)) / 11, 2, 18.4, 19.3, Math.min(tier, 2), {
        proud: 0.15,
      });
  }
}

function roofs(out, tier) {
  const y = TOP - 0.3;
  mansard(out, [14.9, 23.4, 19.4, 27.2], y, 6.2, 1.9, tier, { crest: 1.7 });
  mansard(out, [-21.9, -13.4, 18, 25.7], y, 6.2, 1.9, tier, { crest: 1.7 });
  mansard(out, [15.2, 23.9, -2.7, 4.1], y, 5.2, 1.6, tier, { crest: 1.5 });
  mansard(out, [-22.3, -13.6, -4.3, 2.7], y, 5.2, 1.6, tier, { crest: 1.5 });
  hallAttic(out, [15.2, 28.6], -24.6, -10.4, tier);
  hallAttic(out, [-25.1, -12.6], -25.3, -12.2, tier);
  for (const [i, x] of [28.6, -25.1].entries()) {
    const F = i ? wallFace([-26.2, -25.9], [-26.2, -11.6]) : wallFace([29.7, -9.7], [29.7, -25.2]);
    gable(
      out,
      F,
      F.length / 2,
      CORNICE + 0.8,
      F.length / 2 - 0.2,
      2.9,
      0.4,
      Math.abs(F.P(0, 0)[0] - x) + 0.5,
      tier,
    );
  }
  if (tier > 1) {
    for (const [x0, x1, z0, z1] of [
      [14.9, 23.9, 18.9, 27.7],
      [-22.4, -13.4, 17.5, 26.2],
    ]) {
      for (const [x, z] of rect(x0 + 0.7, x1 - 0.7, z0 + 0.7, z1 - 0.7))
        aedicule(out, x, z, TOP + 0.4, tier);
      turned(
        out,
        'iron',
        (x0 + x1) / 2,
        (z0 + z1) / 2,
        [
          [0.09, y + 6.4],
          [0.05, 33.5],
          [0, 33.7],
        ],
        5,
        dial,
      );
    }
  }
  // Oval glass dome over the vestibule.
  const n = tier > 2 ? 20 : tier > 1 ? 14 : 8;
  const at = (k, i) => {
    const t = (2 * Math.PI * i) / n,
      [r, yy] = [
        [1, y],
        [1, y + 1.2],
        [0.86, y + 2.4],
        [0.5, y + 3.4],
        [0, y + 3.8],
      ][k];
    return [0.4 + 5 * r * Math.cos(t), yy, 9.5 - 6.4 * r * Math.sin(t)];
  };
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < n; i++)
      if (k === 3) tri(out, 'glass', at(3, i), at(3, i + 1), at(4, 0), rgb('8fa3a3'));
      else
        quad4(
          out,
          k ? 'glass' : 'sheet',
          at(k, i),
          at(k, i + 1),
          at(k + 1, i + 1),
          at(k + 1, i),
          k ? rgb('8fa3a3') : sheet,
        );
}

function build(out, tier) {
  walls(out, tier);
  portico(out, tier);
  stair(out, tier);
  crown(out, tier);
  tower(out, tier);
  hall(out, tier);
  roofs(out, tier);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
