import {
  facade,
  fbox,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.89 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  dark: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
};
const { axis, front, grades, plan } = site;
const salmon = rgb('b96659'),
  orange = rgb('a67551'),
  lip = rgb('c27a6a'),
  plinth = rgb('937465');
const cream = rgb('ddd0a6'),
  clay = rgb('aa623f'),
  shutter = rgb('537473'),
  panel = rgb('555e4c');
const dark = rgb('312f29'),
  stone = rgb('9c8d79'),
  tread = rgb('c0ab91'),
  joist = rgb('4c3f32');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, x) => c.map((n) => n * x);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const project = (u, v) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const towardV = (z) => facade(project(0, z), axis);
const awayV = (z) =>
  facade(
    project(0, z),
    axis.map((n) => -n),
  );
const towardU = (x) =>
  facade(
    project(x, 0),
    front.map((n) => -n),
  );
const awayU = (x) => facade(project(x, 0), front);
const q = (out, slot, a, b, c, d, color) =>
  quad4(out, slot, W(...a), W(...b), W(...c), W(...d), color);
const box = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  fbox(out, slot, towardV(z1), x0, x1, y0, y1, z0 - z1, 0, color, { bottom: true });

function grade(u, v) {
  const [x, z] = project(u, v).map((n) => n + 36),
    i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(grades[j][i], grades[j][i + 1], x - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], x - i),
    z - j,
  );
}

function skirt(out, x0, x1, z0, z1, height, color) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let i = 0; i < ring.length; i++) {
    const [u, v] = ring[i],
      [x, z] = ring[(i + 1) % ring.length];
    q(
      out,
      'stone',
      [u, Math.min(height - 0.14, grade(u, v) - 0.22), v],
      [x, Math.min(height - 0.14, grade(x, z) - 0.22), z],
      [x, height, z],
      [u, height, v],
      color,
    );
  }
}

function roof(out, x0, x1, z0, z1, eave, ridge, level) {
  const mid = (x0 + x1) / 2;
  const cols = level === 0 ? 1 : Math.ceil((z1 - z0) / [1, 2.1, 1.08, 0.63][level]);
  const rows = [1, 1, 3, 5][level];
  for (const [a, b, ha, hb, color] of [
    [x0, mid, eave, ridge, clay],
    [mid, x1, ridge, eave, tint(clay, 0.945)],
  ]) {
    q(
      out,
      'wood',
      [a, ha - 0.105, z0],
      [b, hb - 0.105, z0],
      [b, hb - 0.105, z1],
      [a, ha - 0.105, z1],
      joist,
    );
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const u = mix(a, b, i / rows),
          v = mix(a, b, (i + 1) / rows),
          y = mix(ha, hb, i / rows),
          yy = mix(ha, hb, (i + 1) / rows);
        const z = mix(z0, z1, j / cols),
          zz = mix(z0, z1, (j + 1) / cols);
        const shade = level === 0 ? 1 : 0.97 + 0.038 * Math.sin(i * 4.58 + j * 6.95);
        q(out, 'clay', [u, y, z], [u, y, zz], [v, yy, zz], [v, yy, z], tint(color, shade));
      }
  }
  tri(
    out,
    'plaster',
    W(x0, eave, z1 - 0.1),
    W(x1, eave, z1 - 0.1),
    W(mid, ridge, z1 - 0.1),
    salmon,
  );
  tri(
    out,
    'plaster',
    W(x1, eave, z0 + 0.1),
    W(x0, eave, z0 + 0.1),
    W(mid, ridge, z0 + 0.1),
    tint(salmon, 0.92),
  );
  q(
    out,
    'wood',
    [x0, eave - 0.105, z1],
    [x0, eave - 0.105, z0],
    [x0, eave, z0],
    [x0, eave, z1],
    joist,
  );
  q(
    out,
    'wood',
    [x1, eave - 0.105, z0],
    [x1, eave - 0.105, z1],
    [x1, eave, z1],
    [x1, eave, z0],
    joist,
  );
  box(out, 'clay', mid - 0.082, mid + 0.082, ridge - 0.07, ridge + 0.07, z0, z1, tint(clay, 1.04));
}

function recess(
  out,
  F,
  u,
  y,
  w,
  h,
  level,
  { shutters = true, color = shutter, frame = stone } = {},
) {
  if (level === 0) {
    quad4(
      out,
      'wood',
      F.P(u - w / 2, y, 0.014),
      F.P(u + w / 2, y, 0.014),
      F.P(u + w / 2, y + h, 0.014),
      F.P(u - w / 2, y + h, 0.014),
      dark,
    );
    return;
  }
  opening(out, F, u, y, w, h, {
    glassSlot: 'dark',
    frameSlot: 'trim',
    frameWidth: 0.065,
    frameDepth: 0.048,
    glass: dark,
    frame,
    d: 0.025,
    sill: false,
  });
  if (shutters)
    for (const side of [-1, 1]) {
      const a = u + side * w * 0.5,
        b = u + side * w * 0.91;
      fbox(
        out,
        'wood',
        F,
        Math.min(a, b),
        Math.max(a, b),
        y + 0.021,
        y + h - 0.014,
        0.035,
        0.087,
        color,
      );
      if (level > 1)
        for (const f of [0.1, 0.49, 0.87])
          fbox(
            out,
            'wood',
            F,
            Math.min(a, b) + 0.018,
            Math.max(a, b) - 0.018,
            y + h * f,
            y + h * f + 0.052,
            0.079,
            0.104,
            tint(color, 0.91),
          );
    }
}

function faceWithDoor(out, F, u0, u1, c, width, y0, y1, crest, shade) {
  for (const [a, b] of [
    [u0, c - width / 2],
    [c + width / 2, u1],
  ])
    quad4(out, 'plaster', F.P(a, y0), F.P(b, y0), F.P(b, crest), F.P(a, crest), shade);
  quad4(
    out,
    'plaster',
    F.P(c - width / 2, y1),
    F.P(c + width / 2, y1),
    F.P(c + width / 2, crest),
    F.P(c - width / 2, crest),
    shade,
  );
}

function landingArch(out, F, level) {
  const { ground, landing, passage } = plan;
  const u = -passage.center,
    w = passage.innerWidth,
    spring = ground + 0.91,
    half = w / 2;
  for (const [a, b] of [
    [-1.89, u - half],
    [u + half, 2.17],
  ])
    fbox(out, 'plaster', F, a, b, ground, landing, -0.3, 0, salmon);
  const arc = roundArch(half, [5, 8, 13, 17][level]);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, y] = arc[i],
      [b, z] = arc[i + 1];
    quad4(
      out,
      'plaster',
      F.P(u + a, spring + y),
      F.P(u + b, spring + z),
      F.P(u + b, landing),
      F.P(u + a, landing),
      salmon,
    );
    quad4(
      out,
      'dark',
      F.P(u + a, spring + y, -1.28),
      F.P(u + b, spring + z, -1.28),
      F.P(u + b, spring + z),
      F.P(u + a, spring + y),
      tint(stone, 0.69),
    );
  }
}

function passage(out, level) {
  const { passage, ground } = plan;
  const { center, seaDoor, seaFloor } = passage;
  const x0 = -15.13,
    x1 = -0.85,
    split = -3.3;
  const half = passage.innerWidth * 0.5;
  const coords = [
    [x0, seaFloor, seaDoor],
    [split, ground, center],
    [x1, ground, center],
  ];
  for (let i = 0; i < coords.length - 1; i++) {
    const [a, y, z] = coords[i],
      [b, yy, v] = coords[i + 1];
    const w = i === 0 ? passage.seaWidth * 0.5 : half;
    q(
      out,
      'stone',
      [a, y, z - w],
      [a, y, z + w],
      [b, yy, v + half],
      [b, yy, v - half],
      tint(tread, 0.78),
    );
    for (const side of [-1, 1]) {
      const corners = [
        [a, y, z + side * w],
        [b, yy, v + side * half],
        [b, yy + 1.96, v + side * half],
        [a, y + 1.96, z + side * w],
      ];
      q(out, 'dark', ...(side < 0 ? corners : corners.slice().reverse()), tint(stone, 0.6));
    }
    q(
      out,
      'dark',
      [a, y + 1.96, z + w],
      [a, y + 1.96, z - w],
      [b, yy + 1.96, v - half],
      [b, yy + 1.96, v + half],
      dark,
    );
  }
  if (level > 1)
    box(
      out,
      'stone',
      x0 - 0.07,
      x0 + 0.28,
      seaFloor - 0.12,
      seaFloor + 0.015,
      seaDoor - passage.seaWidth * 0.5,
      seaDoor + passage.seaWidth * 0.5,
      stone,
    );
}

function seaward(out, level) {
  const { ground, landing, passage } = plan;
  const wall = awayU(-15.096),
    inside = towardU(-2.17),
    seaFloor = passage.seaFloor;
  const x0 = -15.096,
    x1 = -2.15,
    z0 = -8.326,
    z1 = 9.698;
  for (const [a, b] of [
    [z0, passage.seaDoor - passage.seaWidth * 0.5],
    [passage.seaDoor + passage.seaWidth * 0.5, z1],
  ]) {
    const aY = Math.min(seaFloor - 0.08, grade(x0, a) - 0.27),
      bY = Math.min(seaFloor - 0.08, grade(x0, b) - 0.27);
    quad4(
      out,
      'stone',
      wall.P(a, aY),
      wall.P(b, bY),
      wall.P(b, seaFloor),
      wall.P(a, seaFloor),
      plinth,
    );
  }
  faceWithDoor(
    out,
    wall,
    z0,
    z1,
    passage.seaDoor,
    passage.seaWidth,
    seaFloor,
    seaFloor + 1.96,
    landing - 0.06,
    salmon,
  );
  if (level > 0)
    for (const u of [-6.26, -3.28, 1.91, 4.79, 7.25])
      recess(out, wall, u, 1.6, 0.22, 0.43, level, { shutters: false, frame: tint(salmon, 0.84) });
  fbox(out, 'trim', wall, z0, z1, landing - 0.26, landing + 0.44, -0.17, 0.05, tint(salmon, 1.02));
  const seaColumns = [-8.2, -5.7, -3.24, -0.74, 1.82, 4.36, 6.9, 9.56];
  for (const u of seaColumns)
    fbox(out, 'trim', wall, u - 0.112, u + 0.111, landing + 0.38, 6.74, -0.24, -0.017, cream);
  fbox(out, 'trim', wall, z0, z1, 6.63, 6.83, -0.32, 0.052, cream);
  const rear = awayU(-13.38);
  fbox(out, 'plaster', rear, z0, z1, landing, 6.7, -0.37, 0, orange);
  for (const a of [-6.93, -4.42, -1.92, 0.49, 3.08, 5.66, 8.19])
    recess(out, rear, a, landing + 0.16, 0.77, 1.82, level, {
      shutters: level > 1,
      color: panel,
      frame: tint(salmon, 0.9),
    });
  box(out, 'stone', -15.06, -13.22, landing - 0.23, landing, z0, z1, tread);
  fbox(out, 'plaster', towardV(z1), x0, x1, ground - 0.49, 6.81, -0.28, 0, salmon);
  fbox(out, 'plaster', awayV(z0), -x1, -x0, ground - 0.49, 6.81, -0.28, 0, salmon);
  const low = -5.41,
    high = 4.79,
    c = -passage.center;
  faceWithDoor(
    out,
    inside,
    low,
    high,
    c,
    passage.innerWidth,
    ground,
    ground + 1.95,
    landing,
    salmon,
  );
  for (const [a, b] of [
    [-z1, low],
    [high, -z0],
  ])
    fbox(out, 'plaster', inside, a, b, ground - 0.2, 6.82, -0.25, 0, salmon);
  box(out, 'stone', -4.47, -2.12, landing - 0.23, landing, z0, z1, tread);
  const gallery = towardU(-4.36);
  fbox(out, 'plaster', gallery, -z1, -z0, landing, 6.73, -0.3, -0.016, orange);
  for (const a of [-4.49, -2.81, -1.22, 0.44, 2.23, 3.83])
    recess(out, gallery, a, landing + 0.04, 0.76, 2.06, level);
  for (const a of [-5.42, -3.68, -1.9, -0.1, 1.69, 3.46, 4.83]) {
    const width = level < 2 ? 0.158 : 0.148;
    fbox(out, 'plaster', inside, a - width, a + width, landing, 6.74, -0.27, 0.051, salmon);
    if (level > 0) fbox(out, 'trim', inside, a - 0.225, a + 0.225, 6.5, 6.66, -0.293, 0.077, lip);
  }
  fbox(out, 'plaster', inside, -z1, -z0, 6.56, 6.84, -0.42, 0.072, salmon);
  if (level > 1)
    for (let i = 0; i < 14; i++) {
      const u = mix(-5.25, 4.67, (i + 0.5) / 14);
      fbox(out, 'wood', inside, u - 0.04, u + 0.04, 6.57, 6.65, -2.19, 0.1, joist);
    }
  box(out, 'stone', -2.12, -0.869, landing - 0.14, landing, -2.17, 1.89, tread);
  landingArch(out, towardU(-0.85), level);
  roof(out, x0 - 0.18, x1 + 0.19, z0 - 0.15, z1 + 0.17, 6.81, 8.62, level);
}

function wing(out, x0, x1, z0, z1, eave, ridge, face, level) {
  const { ground } = plan;
  skirt(out, x0, x1, z0, z1, ground - 0.03, plinth);
  box(out, 'plaster', x0, x1, ground - 0.04, eave, z0, z1, tint(salmon, 0.95));
  roof(out, x0 - 0.08, x1 + 0.065, z0 - 0.085, z1 + 0.08, eave, ridge, level);
  const f = face > 0 ? towardV(z1 + 0.019) : awayV(z0 - 0.019);
  for (const [x, w] of [
    [0.45, 0.88],
    [3.67, 0.77],
    [7.74, 0.85],
  ]) {
    if (x > x0 && x < x1) recess(out, f, face * x, ground + 0.16, w, 1.8, level);
  }
  if (level > 0)
    for (const x of [1.79, 5.8]) {
      if (x > x0 && x < x1) recess(out, f, face * x, ground + 2.72, 0.66, 1.12, level);
    }
}

function inland(out, level) {
  const { ground, passage } = plan;
  const a = passage.streetWidth * 0.5,
    c = passage.streetCenter;
  const face = towardU(11.34),
    court = awayU(5.96),
    street = towardU(9.72);
  wing(out, -2.13, 9.67, -8.32, -4.88, 4.94, 6.02, 1, level);
  wing(out, -2.12, 9.66, 5.52, 9.68, 5.14, 6.19, -1, level);
  for (const [z0, z1] of [
    [-4.85, c - a],
    [c + a, 5.52],
  ]) {
    skirt(out, 5.96, 9.73, z0, z1, ground - 0.016, plinth);
    box(out, 'plaster', 5.96, 9.73, ground - 0.03, 4.28, z0, z1, tint(salmon, 0.94));
  }
  faceWithDoor(
    out,
    face,
    -4.77,
    3.41,
    -c,
    passage.streetWidth,
    ground,
    ground + 2.14,
    4.21,
    tint(salmon, 0.94),
  );
  faceWithDoor(
    out,
    court,
    -4.84,
    5.49,
    c,
    passage.streetWidth,
    ground,
    ground + 2.14,
    4.21,
    salmon,
  );
  box(out, 'plaster', 5.93, 11.38, ground + 2.15, 4.2, c - a, c + a, salmon);
  for (const [z0, z1] of [
    [-3.36, c - a],
    [c + a, 4.77],
  ])
    box(out, 'plaster', 9.7, 11.34, ground, 4.2, z0, z1, salmon);
  roof(out, 5.91, 11.42, -3.39, 4.82, 4.24, 5.29, level);
  if (level > 0) {
    recess(out, street, 3.91, ground + 0.32, 0.55, 1.04, level, { shutters: false });
    recess(out, court, 3.68, ground + 0.12, 1.02, 1.91, level);
    recess(out, court, -3.11, ground + 0.21, 0.84, 1.73, level);
    for (const k of [-1, 1]) {
      const u = -c + k * (a + 0.128);
      fbox(out, 'trim', face, u - 0.114, u + 0.114, ground, ground + 2.32, 0.009, 0.081, lip);
    }
    fbox(
      out,
      'trim',
      face,
      -c - a - 0.23,
      -c + a + 0.23,
      ground + 2.17,
      ground + 2.34,
      0.003,
      0.073,
      lip,
    );
  }
  box(out, 'stone', 5.95, 11.47, ground - 0.116, ground, c - a, c + a, tread);
}

function stair(out, level, trace) {
  const { ground, landing } = plan;
  const [a, m, b] = trace,
    width = 0.94;
  const control = m.map((v, i) => 2 * v - (a[i] + b[i]) * 0.5);
  const point = (t) =>
    a.map((v, i) => (1 - t) * (1 - t) * v + 2 * t * (1 - t) * control[i] + t * t * b[i]);
  const rim = (t, d, y) => {
    const p = point(t),
      l = point(Math.max(0, t - 0.002)),
      r = point(Math.min(1, t + 0.002));
    const [u, v] = r.map((n, i) => n - l[i]),
      len = Math.hypot(u, v);
    return [p[0] - (v * d) / len, y, p[1] + (u * d) / len];
  };
  const number = [6, 10, 14, 16][level];
  for (let i = 0; i < number; i++) {
    const a = i / number,
      b = (i + 1) / number;
    const ya = mix(landing - 0.01, ground, a),
      yb = mix(landing - 0.01, ground, b);
    const stoneShade = tint(tread, 0.97 + 0.055 * Math.sin(i * 1.25));
    q(
      out,
      'stone',
      rim(a, -width * 0.5, ya),
      rim(a, width * 0.5, ya),
      rim(b, width * 0.5, ya),
      rim(b, -width * 0.5, ya),
      stoneShade,
    );
    q(
      out,
      'stone',
      rim(b, -width * 0.5, yb),
      rim(b, -width * 0.5, ya),
      rim(b, width * 0.5, ya),
      rim(b, width * 0.5, yb),
      tint(stoneShade, 0.92),
    );
  }
  const div = [8, 16, 28, 38][level];
  for (const side of [-1, 1])
    for (let i = 0; i < div; i++) {
      const a = i / div,
        b = (i + 1) / div;
      const f = (n) => mix(landing + 0.7, ground + 0.19, n) + 0.11 * Math.sin(n * Math.PI);
      const A = (t, y) => rim(t, side * (width * 0.5 - 0.012), y),
        B = (t, y) => rim(t, side * (width * 0.5 + 0.175), y);
      const strip = (p) => [p(a, ground - 0.033), p(b, ground - 0.033), p(b, f(b)), p(a, f(a))];
      q(out, 'plaster', ...(side < 0 ? strip(A) : strip(A).slice().reverse()), salmon);
      q(out, 'plaster', ...(side > 0 ? strip(B) : strip(B).slice().reverse()), tint(salmon, 0.96));
      const ledge = [A(a, f(a)), A(b, f(b)), B(b, f(b)), B(a, f(a))];
      q(out, 'trim', ...(side > 0 ? ledge.slice().reverse() : ledge), lip);
      if (i === div - 1) {
        const edge = [A(b, ground - 0.033), A(b, f(b)), B(b, f(b)), B(b, ground - 0.033)];
        q(out, 'plaster', ...(side > 0 ? edge : edge.slice().reverse()), salmon);
      }
    }
}

function build(out, level) {
  const { ground, stairTraces } = plan;
  q(
    out,
    'stone',
    [-2.16, ground, 5.53],
    [5.98, ground, 5.53],
    [5.98, ground, -4.88],
    [-2.16, ground, -4.88],
    tread,
  );
  seaward(out, level);
  passage(out, level);
  inland(out, level);
  for (const trace of stairTraces) stair(out, level, trace);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
