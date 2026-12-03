import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.87 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  masonry: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};

const { axis, front, grades, plan } = site;
const yellow = rgb('d4a23e'),
  ochre = rgb('c18a2b'),
  edge = rgb('eedec0');
const clay = rgb('a3563c'),
  dome = rgb('9c3c33'),
  timber = rgb('513625');
const dark = rgb('282a25'),
  brick = rgb('ad7e54'),
  bronze = rgb('674938');
const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, r) => color.map((n) => n * r);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const project = (u, v) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const plusV = (v) => facade(project(0, v), axis);
const minusV = (v) =>
  facade(
    project(0, v),
    axis.map((n) => -n),
  );
const plusU = (u) =>
  facade(
    project(u, 0),
    front.map((n) => -n),
  );
const minusU = (u) => facade(project(u, 0), front);
function q(out, slot, a, b, c, d, color) {
  quad4(out, slot, W(...a), W(...b), W(...c), W(...d), color);
}
function b(out, slot, x0, x1, y0, y1, z0, z1, color) {
  fbox(out, slot, plusV(z1), x0, x1, y0, y1, z0 - z1, 0, color, { bottom: true });
}
function grade(u, v) {
  const [x, z] = project(u, v).map((r) => r + 46),
    i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(grades[j][i], grades[j][i + 1], x - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], x - i),
    z - j,
  );
}

function foundation(out, corners, y, color) {
  for (let i = 0; i < corners.length; i++) {
    const [x, z] = corners[i],
      [u, v] = corners[(i + 1) % corners.length];
    const bottom = (u, v) => Math.min(y - 0.2, grade(u, v) - 0.27);
    q(out, 'masonry', [x, bottom(x, z), z], [u, bottom(u, v), v], [u, y, v], [x, y, z], color);
  }
}

function cross(out, u, y, v, size) {
  const a = 0.035 * size;
  b(out, 'metal', u - a, u + a, y, y + size, v - a, v + a, timber);
  b(
    out,
    'metal',
    u - size * 0.27,
    u + size * 0.27,
    y + size * 0.67 - a,
    y + size * 0.67 + a,
    v - a,
    v + a,
    timber,
  );
}

function roundedDoor(out, F, center, y, w, h, depth, level, shade = timber) {
  const p = (u, v, d = 0) => F.P(center + u, v + y, d);
  const r = w / 2,
    spring = h - r,
    n = level === 0 ? 5 : level === 1 ? 8 : level === 2 ? 13 : 18;
  const outR = r + 0.19,
    interiorDepth = -depth;
  fbox(
    out,
    'timber',
    F,
    center - r,
    center + r,
    y,
    y + spring,
    interiorDepth - 0.06,
    interiorDepth,
    shade,
  );
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      c = (Math.PI * (i + 1)) / n;
    const x0 = r * Math.cos(a),
      z0 = spring + r * Math.sin(a),
      x1 = r * Math.cos(c),
      z1 = spring + r * Math.sin(c);
    const A = p(x0, z0),
      B = p(x1, z1),
      C = p(outR * Math.cos(c), spring + outR * Math.sin(c), 0.08),
      D = p(outR * Math.cos(a), spring + outR * Math.sin(a), 0.08);
    quad4(out, 'trim', A, D, C, B, edge);
    tri(
      out,
      'timber',
      p(0, spring, interiorDepth),
      p(x0, z0, interiorDepth),
      p(x1, z1, interiorDepth),
      shade,
    );
    if (level > 0)
      quad4(
        out,
        'trim',
        p(x0, z0, interiorDepth),
        p(x1, z1, interiorDepth),
        B,
        A,
        tint(edge, 0.84),
      );
  }
  for (const s of [-1, 1]) {
    const l = center + s * r;
    fbox(
      out,
      'trim',
      F,
      Math.min(l, l + s * 0.24),
      Math.max(l, l + s * 0.24),
      y,
      y + spring,
      0.002,
      0.107,
      edge,
    );
    fbox(out, 'trim', F, l - 0.15, l + 0.17, y + 0.03, y + 0.18, 0.014, 0.17, edge);
    if (level > 1)
      fbox(
        out,
        'trim',
        F,
        l - 0.125,
        l + 0.15,
        y + spring - 0.135,
        y + spring + 0.105,
        0.01,
        0.14,
        edge,
      );
  }
}

function roundWindow(out, F, u, y, r, level) {
  const n = [8, 12, 18, 24][level];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const p = (t, s, d) => F.P(u + s * Math.cos(t), y + s * Math.sin(t), d);
    tri(out, 'metal', F.P(u, y, 0.01), p(a, r, 0.013), p(b, r, 0.013), dark);
    quad4(
      out,
      'trim',
      p(a, r, 0.022),
      p(a, r + 0.104, 0.06),
      p(b, r + 0.104, 0.06),
      p(b, r, 0.022),
      edge,
    );
  }
}

function frameWindow(out, F, u, y, w, h, level) {
  if (level === 0) {
    quad4(
      out,
      'metal',
      F.P(u - w / 2, y, 0.015),
      F.P(u + w / 2, y, 0.015),
      F.P(u + w / 2, y + h, 0.015),
      F.P(u - w / 2, y + h, 0.015),
      dark,
    );
    return;
  }
  fbox(out, 'metal', F, u - w / 2, u + w / 2, y, y + h, 0.008, 0.033, dark);
  fbox(out, 'trim', F, u - w * 0.64, u + w * 0.64, y + h, y + h + 0.19, 0.018, 0.125, edge);
  fbox(out, 'trim', F, u - w * 0.58, u + w * 0.58, y - 0.13, y + 0.035, 0.012, 0.118, edge);
  if (level > 1)
    for (const a of [-0.34, -0.17, 0, 0.17, 0.34])
      fbox(
        out,
        'metal',
        F,
        u + a * w - 0.016,
        u + a * w + 0.016,
        y + 0.04,
        y + h - 0.03,
        0.027,
        0.061,
        timber,
      );
}

function nave(out, level) {
  const { x0, x1, z0, z1, eave, ridge, baseY } = plan.nave;
  const door = (x0 + x1) / 2;
  foundation(
    out,
    [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    baseY,
    brick,
  );
  b(out, 'plaster', x0, x1, baseY, eave, z0, z1 - 0.3, yellow);
  const frontWall = plusV(z1);
  fbox(out, 'plaster', frontWall, x0, x1, baseY, eave, -0.38, 0, yellow);
  fbox(
    out,
    'masonry',
    frontWall,
    door - 1.83,
    door + 1.83,
    baseY - 0.29,
    baseY + 0.087,
    -0.1,
    0.68,
    brick,
  );
  roundedDoor(out, frontWall, door, baseY + 0.087, 2.91, 4.19, -0.033, level);
  frameWindow(out, frontWall, x0 + 2.48, 2.39, 1.35, 1.83, level);
  frameWindow(out, frontWall, x1 - 2.66, 2.39, 1.4, 1.9, level);
  const frisoY = 5.34;
  for (const [u, w] of [
    [door - 2.17, 0.25],
    [door + 2.14, 0.25],
    [x0 + 0.12, 0.22],
    [x1 - 0.11, 0.23],
  ]) {
    fbox(
      out,
      'trim',
      frontWall,
      u - w / 2,
      u + w / 2,
      baseY + 0.28,
      frisoY + 0.06,
      0.01,
      0.16,
      edge,
    );
    if (level > 0)
      for (const y of [baseY + 0.27, 4.43, frisoY - 0.2])
        fbox(out, 'trim', frontWall, u - w * 0.72, u + w * 0.72, y, y + 0.13, 0.02, 0.197, edge);
  }
  fbox(out, 'trim', frontWall, x0, x1, frisoY - 0.032, frisoY + 0.15, 0.002, 0.165, edge);
  const half = (x1 - x0) / 2;
  const X = (u, y, v = 0) => frontWall.P(door + u, y, v);
  tri(out, 'plaster', X(-half, eave - 0.002), X(half, eave - 0.002), X(0, ridge - 0.08), yellow);
  tri(
    out,
    'plaster',
    W(x1, eave, z0),
    W(x0, eave, z0),
    W(door, ridge - 0.08, z0),
    tint(yellow, 0.91),
  );
  const creaseEave = eave - 0.06;
  for (const side of [-1, 1]) {
    const a = X(side * (half + 0.13), creaseEave, 0.11),
      bb = X(side * (half + 0.12), creaseEave + 0.22, 0.11),
      c = X(0, ridge + 0.1, 0.135),
      d = X(0, ridge - 0.143, 0.136);
    quad4(out, 'trim', ...(side < 0 ? [a, d, c, bb] : [d, a, bb, c]), edge);
  }
  roundWindow(out, frontWall, door, 7.53, 0.63, level);
  fbox(out, 'trim', frontWall, door - 1.45, door + 1.45, 6.55, 6.7, 0.024, 0.12, edge);
  for (const u of [door - 1.41, door + 1.41])
    fbox(out, 'trim', frontWall, u - 0.1, u + 0.1, 6.42, 9.02, 0.015, 0.12, edge);
  fbox(out, 'trim', frontWall, door - 2.32, door + 2.32, 8.94, 9.12, 0.018, 0.185, edge);
  if (level > 1)
    for (const side of [-1, 1]) {
      tri(
        out,
        'trim',
        X(side < 0 ? -1.28 : 0.38, 9.96, 0.09),
        X(side < 0 ? -0.38 : 1.28, 9.96, 0.09),
        X(side * 0.73, 10.61, 0.09),
        edge,
      );
      fbox(
        out,
        'trim',
        frontWall,
        door + side * 2.04 - 0.133,
        door + side * 2.04 + 0.133,
        5.77,
        6.25,
        0.061,
        0.19,
        edge,
      );
    }
  cross(out, door, ridge + 0.08, z1 + 0.15, 0.94);
  const right = plusU(x1 + 0.012),
    left = minusU(x0 - 0.012);
  for (const F of [right, left]) {
    fbox(out, 'trim', F, -z1, z1, eave - 0.19, eave - 0.03, 0.001, 0.141, edge);
    const windows = level === 0 ? [5.8, -6.5] : [12.19, 2.14, -6.51, -13.9];
    for (const u of windows) frameWindow(out, F, u, 3.02, 1.16, 1.58, level);
    if (level > 0)
      for (const u of [-15, -8, -0.4, 6.7, 15.2])
        fbox(
          out,
          'trim',
          F,
          u - 0.11,
          u + 0.11,
          baseY + 0.3,
          eave - 0.13,
          0.011,
          0.104,
          tint(edge, 0.95),
        );
  }
  roof(out, x0 - 0.24, x1 + 0.23, z0 - 0.27, z1 + 0.25, eave, ridge, level);
}

function roof(out, x0, x1, z0, z1, base, ridge, level) {
  const mid = (x1 + x0) / 2;
  const columns = level === 0 ? 1 : Math.ceil((z1 - z0) / [1, 2.2, 0.83, 0.57][level]);
  const rows = [1, 2, 4, 7][level];
  for (const [a, b, ha, hb, shade] of [
    [x0, mid, base, ridge, 1],
    [mid, x1, ridge, base, 0.95],
  ]) {
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const x = mix(a, b, i / rows),
          xx = mix(a, b, (i + 1) / rows);
        const y = mix(ha, hb, i / rows),
          yy = mix(ha, hb, (i + 1) / rows);
        const z = mix(z0, z1, j / columns),
          zz = mix(z0, z1, (j + 1) / columns);
        const variation =
          level === 0
            ? 1
            : 0.98 + 0.046 * Math.sin(i * 4.16 + j * 7.22) + 0.019 * Math.cos(i * 2.6 + j * 1.13);
        q(
          out,
          'clay',
          [x, y, z],
          [x, y, zz],
          [xx, yy, zz],
          [xx, yy, z],
          tint(clay, shade * variation),
        );
      }
  }
  b(out, 'clay', mid - 0.093, mid + 0.093, ridge - 0.11, ridge + 0.072, z0, z1, tint(clay, 1.1));
}

function terrace(out, level) {
  const { x0, x1, z0, z1, y } = plan.southAnnex;
  foundation(
    out,
    [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    y,
    brick,
  );
  b(out, 'plaster', x0, x1, y, 4.97, z0, z1, tint(yellow, 0.935));
  b(out, 'trim', x0 - 0.07, x1 + 0.1, 4.75, 4.9, z0 - 0.04, z1 + 0.05, edge);
  roof(out, x0 - 0.18, x1 + 0.2, z0 - 0.14, z1 + 0.16, 4.97, 6.72, level);
  if (level > 0) frameWindow(out, plusV(z1 + 0.011), (x0 + x1) / 2, 1.9, 1.06, 1.56, level);
}

const towerAngle = (i) => (tau * (i - 0.5)) / 8;
function towerPoints(u, v, r) {
  return Array.from({ length: 8 }, (_, i) => [
    u + r * Math.sin(towerAngle(i)),
    v + r * Math.cos(towerAngle(i)),
  ]);
}
function bands(out, slot, u, v, layers, c, cap = false) {
  const ring = layers.map(([y, r]) => towerPoints(u, v, r).map(([u, v]) => W(u, y, v)));
  for (let j = 1; j < layers.length; j++)
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8;
      quad4(
        out,
        slot,
        ring[j - 1][i],
        ring[j - 1][k],
        ring[j][k],
        ring[j][i],
        tint(c, 0.965 + 0.049 * Math.cos(j * 3.15 + i * 2.41)),
      );
    }
  if (cap) fan(out, slot, ring.at(-1), c);
}

function towerFaces(u, v, r) {
  const ring = towerPoints(u, v, r);
  return ring.map((a, i) => {
    const c = ring[(i + 1) % 8];
    const t = c.map((q, i) => q - a[i]),
      o = a.map((q, i) => (q + c[i]) / 2);
    const f = facade(project(...o), project(...t));
    return [f, Math.hypot(...t) / 2];
  });
}

function tower(out, level) {
  const { u, v, r, baseY } = plan.tower;
  foundation(out, towerPoints(u, v, r + 0.19), baseY, brick);
  if (level === 0) {
    const upper = r * 0.895;
    bands(
      out,
      'masonry',
      u,
      v,
      [
        [baseY, r + 0.18],
        [1.95, r],
      ],
      ochre,
    );
    bands(
      out,
      'plaster',
      u,
      v,
      [
        [1.95, r],
        [6.73, r],
      ],
      yellow,
    );
    bands(
      out,
      'trim',
      u,
      v,
      [
        [6.56, r + 0.02],
        [6.77, r + 0.22],
      ],
      edge,
    );
    bands(
      out,
      'timber',
      u,
      v,
      [
        [6.77, r + 0.42],
        [7.04, r + 0.42],
      ],
      timber,
      true,
    );
    bands(
      out,
      'plaster',
      u,
      v,
      [
        [7.0, r - 0.46],
        [9.25, r - 0.46],
      ],
      ochre,
    );
    for (const [F, w] of towerFaces(u, v, r + 0.37)) {
      quad4(
        out,
        'timber',
        F.P(-w, 7.77, 0),
        F.P(w, 7.77, 0),
        F.P(w, 7.91, 0),
        F.P(-w, 7.91, 0),
        timber,
      );
      const a = -w + 0.03;
      quad4(
        out,
        'timber',
        F.P(a, 7.0, 0),
        F.P(a + 0.1, 7.0, 0),
        F.P(a + 0.1, 9.28, 0),
        F.P(a, 9.28, 0),
        timber,
      );
    }
    bands(
      out,
      'clay',
      u,
      v,
      [
        [9.29, r + 0.72],
        [9.71, upper],
      ],
      clay,
    );
    bands(
      out,
      'plaster',
      u,
      v,
      [
        [9.69, upper],
        [12.17, upper],
      ],
      yellow,
    );
    bands(
      out,
      'trim',
      u,
      v,
      [
        [11.96, upper + 0.1],
        [12.21, upper + 0.13],
      ],
      edge,
    );
    for (const [F, w] of towerFaces(u, v, upper)) {
      const inset = w * 0.65,
        top = 16.22,
        low = 12.18,
        spring = 14.9,
        crown = 15.48;
      for (const [a, b] of [
        [-w, -inset],
        [inset, w],
      ])
        quad4(out, 'plaster', F.P(a, low), F.P(b, low), F.P(b, top), F.P(a, top), yellow);
      quad4(
        out,
        'plaster',
        F.P(-inset, spring),
        F.P(0, crown),
        F.P(0, top),
        F.P(-inset, top),
        yellow,
      );
      quad4(
        out,
        'plaster',
        F.P(0, crown),
        F.P(inset, spring),
        F.P(inset, top),
        F.P(0, top),
        yellow,
      );
    }
    bands(
      out,
      'trim',
      u,
      v,
      [
        [16.21, upper],
        [16.37, upper + 0.13],
        [16.59, upper - 0.012],
      ],
      edge,
      true,
    );
    lathe(
      out,
      'clay',
      project(u, v),
      [
        [16.56, upper * 0.98, upper * 0.98],
        [17.65, upper * 0.76, upper * 0.76],
        [18.64, upper * 0.19, upper * 0.19],
        [18.7, 0, 0],
      ],
      8,
      dome,
    );
    cross(out, u, 18.63, v, 0.85);
    return;
  }
  const plinth = [
    [baseY, r + 0.2],
    [1.49, r + 0.2],
    [1.59, r + 0.12],
    [1.67, r + 0.15],
    [1.78, r + 0.06],
    [1.9, r + 0.04],
    [1.99, r],
  ];
  bands(out, 'masonry', u, v, plinth, ochre, true);
  bands(
    out,
    'plaster',
    u,
    v,
    [
      [1.98, r],
      [7.0, r],
    ],
    yellow,
  );
  for (const [i, [F, w]] of towerFaces(u, v, r + 0.012).entries()) {
    if (level === 1 && i % 2 === 1) continue;
    frameWindow(out, F, 0, 3.05, w * 0.81, 1.69, level);
    roundedDoor(out, F, 0, 2.11, w * 1.22, 3.47, -0.027, level, tint(yellow, 0.91));
    if (level > 1)
      for (const a of [-w * 0.72, w * 0.72]) {
        fbox(out, 'trim', F, a - 0.055, a + 0.055, 2.49, 5.01, 0.021, 0.124, edge);
        fbox(out, 'trim', F, a - 0.1, a + 0.101, 2.39, 2.56, 0.012, 0.148, edge);
      }
    if (level > 1)
      for (let fan = -2; fan <= 2; fan++) {
        const angle = Math.PI * (0.5 + fan * 0.15),
          O = F.P(0, 4.67, 0.049);
        const r = w * 0.52;
        tri(
          out,
          'trim',
          O,
          F.P(r * Math.cos(angle - 0.036), 4.67 + r * Math.sin(angle - 0.036), 0.049),
          F.P(r * Math.cos(angle + 0.036), 4.67 + r * Math.sin(angle + 0.036), 0.049),
          edge,
        );
      }
  }
  bands(
    out,
    'trim',
    u,
    v,
    [
      [6.46, r + 0.045],
      [6.56, r + 0.17],
      [6.73, r + 0.19],
      [6.83, r + 0.25],
    ],
    edge,
  );
  const balcony = r + 0.46;
  bands(
    out,
    'timber',
    u,
    v,
    [
      [6.72, r + 0.29],
      [6.81, balcony],
      [7.02, balcony],
    ],
    timber,
    true,
  );
  bands(
    out,
    'plaster',
    u,
    v,
    [
      [6.98, r - 0.54],
      [9.56, r - 0.54],
    ],
    ochre,
  );
  for (const [F, w] of towerFaces(u, v, balcony - 0.05)) {
    fbox(out, 'timber', F, -w, w, 7.77, 7.88, -0.045, 0.043, timber);
    for (const a of [-w + 0.06, w - 0.06])
      fbox(out, 'timber', F, a - 0.062, a + 0.062, 7.01, 9.34, -0.061, 0.062, timber);
    const steps = level === 1 ? 2 : level === 2 ? 7 : 10;
    for (let i = 0; i < steps; i++) {
      const a = mix(-w + 0.13, w - 0.13, (i + 0.5) / steps);
      fbox(out, 'timber', F, a - 0.025, a + 0.025, 7.04, 7.79, -0.028, 0.03, timber);
    }
  }
  bands(
    out,
    'clay',
    u,
    v,
    [
      [9.13, balcony + 0.3],
      [9.34, balcony + 0.23],
      [9.76, r - 0.1],
    ],
    clay,
  );
  const upper = r * 0.896;
  bands(
    out,
    'plaster',
    u,
    v,
    [
      [9.72, upper],
      [12.09, upper],
    ],
    yellow,
  );
  bands(
    out,
    'trim',
    u,
    v,
    [
      [9.68, upper],
      [9.78, upper + 0.13],
      [9.9, upper + 0.12],
    ],
    edge,
  );
  bands(
    out,
    'trim',
    u,
    v,
    [
      [11.9, upper + 0.063],
      [12.08, upper + 0.15],
      [12.23, upper + 0.16],
    ],
    edge,
  );
  for (const [F, w] of towerFaces(u, v, upper + 0.007)) {
    roundWindow(out, F, 0, 10.83, 0.37, level);
    if (level > 1)
      for (const a of [-w * 0.67, w * 0.67]) {
        fbox(out, 'trim', F, a - 0.066, a + 0.066, 10.09, 11.55, 0.005, 0.093, edge);
        fbox(out, 'trim', F, a - 0.093, a + 0.093, 10.23, 10.42, 0.031, 0.123, edge);
      }
  }
  // Eight genuinely open belfry windows leave room for the bells and a dark central core.
  for (const [F, w] of towerFaces(u, v, upper - 0.02)) {
    const r0 = w * 0.67,
      spring = 14.86,
      top = 16.14,
      low = 12.28;
    for (const s of [-1, 1])
      fbox(
        out,
        'plaster',
        F,
        Math.min(s * r0, s * w),
        Math.max(s * r0, s * w),
        low,
        top,
        -0.26,
        0.016,
        yellow,
      );
    const n = level === 1 ? 6 : level === 2 ? 10 : 14;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n,
        b = (Math.PI * (i + 1)) / n;
      const x0 = r0 * Math.cos(a),
        x1 = r0 * Math.cos(b),
        y0 = spring + 0.66 * Math.sin(a),
        y1 = spring + 0.66 * Math.sin(b);
      quad4(
        out,
        'plaster',
        F.P(x1, y1, 0.01),
        F.P(x0, y0, 0.01),
        F.P(x0, top, 0.01),
        F.P(x1, top, 0.01),
        yellow,
      );
      if (level > 0)
        quad4(
          out,
          'trim',
          F.P(x0, y0, -0.23),
          F.P(x1, y1, -0.23),
          F.P(x1, y1, 0.013),
          F.P(x0, y0, 0.013),
          edge,
        );
    }
    for (const s of [-1, 1]) {
      const a = s * (w - 0.075);
      fbox(out, 'trim', F, a - 0.05, a + 0.05, low + 0.15, top - 0.23, 0.026, 0.143, edge);
    }
    if (level > 1) fbox(out, 'trim', F, -w, w, low - 0.028, low + 0.136, 0.016, 0.108, edge);
  }
  if (level >= 2)
    for (const [x, z] of [
      [u - 0.68, v - 0.32],
      [u + 0.72, v + 0.41],
    ]) {
      lathe(
        out,
        'metal',
        project(x, z),
        [
          [13.31, 0.39, 0.39],
          [13.44, 0.32, 0.32],
          [13.85, 0.25, 0.25],
          [14.01, 0.13, 0.13],
        ],
        level === 2 ? 8 : 12,
        bronze,
        { capBottom: true },
      );
      b(out, 'timber', x - 0.07, x + 0.07, 13.97, 16.12, z - 0.062, z + 0.062, timber);
    }
  bands(
    out,
    'trim',
    u,
    v,
    [
      [16.13, upper],
      [16.36, upper + 0.13],
      [16.51, upper + 0.095],
      [16.65, upper - 0.012],
    ],
    edge,
    true,
  );
  const domeRows = [
    [16.54, upper * 0.97],
    [16.74, upper * 0.95],
    [17.1, upper * 0.91],
    [17.46, upper * 0.82],
    [17.85, upper * 0.67],
    [18.22, upper * 0.47],
    [18.48, upper * 0.26],
    [18.61, upper * 0.125],
    [18.68, 0],
  ];
  lathe(
    out,
    'clay',
    project(u, v),
    domeRows.map(([y, r]) => [y, r, r]),
    [8, 14, 22, 30][level],
    dome,
  );
  if (level >= 2)
    for (const [F, w] of towerFaces(u, v, upper + 0.035)) {
      for (const x of [-w * 0.74, 0, w * 0.74]) {
        const a = F.P(x - 0.11, 16.47, 0.02),
          b = F.P(x + 0.11, 16.47, 0.02),
          c = F.P(x, 16.79, 0.086);
        tri(out, 'trim', a, b, c, edge);
      }
    }
  cross(out, u, 18.63, v, 0.85);
}

function build(out, level) {
  const { x0, x1, z0, z1, baseY } = plan.towerJunction;
  foundation(
    out,
    [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    baseY,
    brick,
  );
  b(out, 'plaster', x0, x1, baseY, 5.19, z0, z1, yellow);
  q(out, 'plaster', [x0, 5.17, z1], [x1, 5.17, z1], [x1, 5.63, z1], [x0, 5.21, z1], yellow);
  q(out, 'plaster', [x1, 5.17, z0], [x0, 5.17, z0], [x0, 5.21, z0], [x1, 5.63, z0], yellow);
  q(
    out,
    'clay',
    [x0, 5.21, z0 - 0.063],
    [x0, 5.21, z1 + 0.065],
    [x1, 5.63, z1 + 0.065],
    [x1, 5.63, z0 - 0.063],
    clay,
  );
  terrace(out, level);
  nave(out, level);
  tower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
