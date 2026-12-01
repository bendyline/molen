import {
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  wood: { slot: 'wall', graph: 'wood_vertical', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.93 },
};
const {
  axis,
  front,
  shape: { nave, apse, door, tower, foot, wallTop },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const white = rgb('e1ded0'),
  warmWhite = rgb('d7d2c4'),
  chalk = rgb('d9d6c6');
const stone = rgb('a0947d'),
  stoneGrey = rgb('81796c'),
  ash = rgb('4d463e');
const dark = rgb('2d2a25'),
  wood = rgb('413931'),
  oak = rgb('594739'),
  lath = rgb('5c4d3d');
const cap = rgb('51453a'),
  base = rgb('575048'),
  lead = rgb('697574'),
  iron = rgb('4a5654');
const timberTints = ['413931', '493f35', '4c4136', '42382e', '594739', '463b31'].map(rgb);
const shingleTints = ['4a4036', '55493b', '5a4f41', '53463b', '625141', '4d4339'].map(rgb);
function face(out, slot, F, a, b, y0, y1, d, color) {
  if (b > a && y1 > y0)
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function box(out, slot, F, a, b, y0, y1, v0, v1, tone, bottom = true) {
  fbox(out, slot, F, a, b, y0, y1, v0, v1, tone, { bottom });
}
const uvBox = (out, slot, a, b, y0, y1, v0, v1, tone, bottom = true) =>
  box(out, slot, { P }, a, b, y0, y1, v0, v1, tone, bottom);
function draw(out, slot, points, tone) {
  const p = points.map(([u, y, v]) => P(u, y, v));
  if (p.length === 3) tri(out, slot, ...p, tone);
  else quad4(out, slot, ...p, tone);
}
function openingProfile(o, steps) {
  return pointedArch(o.r, o.rise, steps).map(([u, y]) => [o.u + u, o.spring + y]);
}
function limestoneWall(out, F, lo, hi, y0, y1, holes, level, shade) {
  const count = [2, 3, 5, 7][level];
  let last = lo;
  for (const o of holes) {
    const l = o.u - o.r,
      r = o.u + o.r;
    face(out, 'lime', F, last, l, y0, y1, 0, shade);
    face(out, 'lime', F, l, r, y0, o.base, 0, shade);
    const arch = openingProfile(o, count);
    const d = -o.depth;
    for (let i = 0; i < arch.length - 1; i++) {
      const [a, b] = arch.slice(i, i + 2);
      const [u, y] = a,
        [v, z] = b;
      quad4(out, 'lime', F.P(u, y, 0), F.P(v, z, 0), F.P(v, y1, 0), F.P(u, y1, 0), shade);
      quad4(out, 'lime', F.P(u, y, 0), F.P(u, y, d), F.P(v, z, d), F.P(v, z, 0), stone);
      if (i === 0)
        tri(out, 'recess', F.P(u, o.spring, d), F.P(v, o.spring, d), F.P(v, z, d), o.tone);
      else if (i === arch.length - 2)
        tri(out, 'recess', F.P(u, o.spring, d), F.P(v, o.spring, d), F.P(u, y, d), o.tone);
      else
        quad4(
          out,
          'recess',
          F.P(u, o.spring, d),
          F.P(v, o.spring, d),
          F.P(v, z, d),
          F.P(u, y, d),
          o.tone,
        );
    }
    face(out, 'recess', F, l, r, o.base, o.spring, d, o.tone);
    quad4(
      out,
      'lime',
      F.P(l, o.base, 0),
      F.P(l, o.base, d),
      F.P(l, o.spring, d),
      F.P(l, o.spring, 0),
      stone,
    );
    quad4(
      out,
      'lime',
      F.P(r, o.base, d),
      F.P(r, o.base, 0),
      F.P(r, o.spring, 0),
      F.P(r, o.spring, d),
      stone,
    );
    quad4(
      out,
      'stone',
      F.P(l, o.base, 0),
      F.P(r, o.base, 0),
      F.P(r, o.base, d),
      F.P(l, o.base, d),
      stoneGrey,
    );
    if (level > 0) {
      face(out, 'lime', F, l - 0.055, r + 0.055, o.base - 0.104, o.base - 0.022, 0.024, chalk);
      if (o.door) {
        for (const u of [-0.32, -0.177, -0.044, 0.117, 0.273, 0.408]) {
          if (level === 1 && u < 0) continue;
          face(
            out,
            'recess',
            F,
            o.u + u - 0.012,
            o.u + u + 0.012,
            o.base + 0.054,
            o.spring - 0.009,
            d + 0.014,
            lath,
          );
        }
      } else if (level > 1) {
        face(
          out,
          'metal',
          F,
          o.u - 0.022,
          o.u + 0.022,
          o.base + 0.119,
          o.spring + 0.178,
          d + 0.046,
          iron,
        );
        face(
          out,
          'metal',
          F,
          l + 0.09,
          r - 0.09,
          o.spring - 0.445,
          o.spring - 0.406,
          d + 0.047,
          iron,
        );
      }
    }
    last = r;
  }
  face(out, 'lime', F, last, hi, y0, y1, 0, shade);
}

function walls(out, level) {
  const W = nave.half;
  const F = { P: (u, y, d) => P(u, y, nave.front + d) };
  const aperture = {
    u: door.u,
    r: door.width * 0.5,
    base: door.threshold,
    spring: door.threshold + door.height - 0.534,
    rise: 0.534,
    depth: 0.386,
    tone: dark,
    door: true,
  };
  limestoneWall(out, F, -W, W, foot, wallTop, [aperture], level, white);
  const win = (u, isPorch = false) => ({
    u,
    r: isPorch ? 0.315 : 0.281,
    base: isPorch ? 0.525 : 1.129,
    spring: isPorch ? 1.879 : 2.285,
    rise: isPorch ? 0.485 : 0.432,
    depth: 0.23,
    tone: ash,
  });
  const ends = [
    [
      { P: (u, y, d) => P(W + d, y, -u) },
      -nave.front,
      -nave.rear,
      [win(-4.395, true), win(-0.34), win(2.236)],
      warmWhite,
    ],
    [
      { P: (u, y, d) => P(-W - d, y, u) },
      nave.rear,
      nave.front,
      [win(-2.31), win(-0.345), win(4.39, true)],
      white,
    ],
  ];
  for (const [frame, lo, hi, holes, color] of ends)
    limestoneWall(out, frame, lo, hi, foot, wallTop, holes, level, color);
  const rear = { P: (u, y, d) => P(-u, y, nave.rear - d) };
  face(out, 'lime', rear, -W, -apse.half - apse.center, foot, wallTop, 0, chalk);
  face(out, 'lime', rear, apse.half - apse.center, W, foot, wallTop, 0, chalk);
  face(
    out,
    'lime',
    rear,
    -apse.half - apse.center,
    apse.half - apse.center,
    apse.top,
    wallTop,
    0,
    chalk,
  );
  const a = apse.half + apse.center,
    b = -apse.half + apse.center;
  face(
    out,
    'lime',
    { P: (u, y, d) => P(a + d, y, -u) },
    -nave.rear,
    -apse.rear,
    foot,
    apse.top,
    0,
    warmWhite,
  );
  face(
    out,
    'lime',
    { P: (u, y, d) => P(b - d, y, u) },
    apse.rear,
    nave.rear,
    foot,
    apse.top,
    0,
    white,
  );
  limestoneWall(
    out,
    { P: (u, y, d) => P(-u, y, apse.rear - d) },
    -a,
    -b,
    foot,
    apse.top,
    [],
    level,
    chalk,
  );
  if (level > 1) {
    const g = door.threshold;
    uvBox(
      out,
      'stone',
      door.u - 0.751,
      door.u + 0.751,
      g - 0.331,
      g - 0.084,
      6.005,
      6.684,
      stoneGrey,
    );
    uvBox(out, 'stone', door.u - 0.649, door.u + 0.649, g - 0.185, g, 6.006, 6.421, stone);
  } else {
    uvBox(
      out,
      'stone',
      door.u - 0.687,
      door.u + 0.687,
      door.threshold - 0.286,
      door.threshold,
      6.006,
      6.548,
      stone,
    );
  }
}

function mix(a, b, t) {
  return a.map((x, i) => x + (b[i] - x) * t);
}
function roofFace(out, points, level, tone) {
  const [a, b, c, d] = points;
  if (Math.hypot(...c.map((x, i) => x - d[i])) < 1e-6) draw(out, 'shingles', [a, b, c], tone);
  else draw(out, 'shingles', points, tone);
  if (level < 2) return;
  const rows = level === 2 ? 6 : 11;
  for (let i = 0; i < rows; i++) {
    const t = i / rows + 0.042;
    const lo = mix(a, d, t),
      hi = mix(b, c, t);
    const bottom = mix(a, d, t + 0.021),
      top = mix(b, c, t + 0.021);
    const n = level === 2 ? 5 : 9;
    for (let j = 0; j < n; j++) {
      if ((j + i) % 3 === 2) continue;
      const k = j / n,
        l = (j + 0.942) / n;
      const p = [mix(lo, hi, k), mix(lo, hi, l), mix(bottom, top, l), mix(bottom, top, k)].map(
        ([u, y, v]) => [u, y + 0.018, v],
      );
      draw(out, 'shingles', p, shingleTints[(i + j) % 6]);
    }
  }
}
function hip(out, u0, u1, v0, v1, y0, i0, i1, r0, r1, y1, level, tone) {
  const A = [u0, y0, v0],
    B = [u1, y0, v0],
    C = [u1, y0, v1],
    D = [u0, y0, v1];
  const a = [i0, y1, r0],
    b = [i1, y1, r0],
    c = [i1, y1, r1],
    d = [i0, y1, r1];
  for (const points of [
    [D, C, c, d],
    [C, B, b, c],
    [B, A, a, b],
    [A, D, d, a],
  ])
    roofFace(out, points, level, tone);
  draw(out, 'shingles', [A, B, C, D], ash);
  if (i1 - i0 > 0.012 && r1 - r0 > 0.012) draw(out, 'shingles', [d, c, b, a], tone);
}
function roofAndTimber(out, level) {
  hip(out, -3.456, 3.456, -4.04, 2.608, wallTop - 0.06, 0, 0, -2.723, 1.939, 7.851, level, cap);
  hip(
    out,
    apse.center - apse.half - 0.171,
    apse.center + apse.half + 0.171,
    -7.376,
    -3.659,
    apse.top - 0.033,
    apse.center,
    apse.center,
    -6.289,
    -3.597,
    apse.roofRidge,
    level,
    base,
  );
  hip(
    out,
    -3.475,
    3.475,
    1.613,
    6.191,
    wallTop - 0.03,
    -2.437,
    2.437,
    1.821,
    5.85,
    tower.skirtTop,
    level,
    cap,
  );
  timberStage(out, 2.432, 1.804, 5.844, tower.skirtTop - 0.031, tower.lowTop, level);
  hip(
    out,
    -2.558,
    2.558,
    1.668,
    5.981,
    tower.lowTop - 0.04,
    -1.946,
    1.946,
    2.138,
    5.529,
    tower.lowTop + 0.425,
    level,
    base,
  );
  timberStage(out, 1.94, 2.129, 5.546, tower.lowTop + 0.398, tower.upperTop, level);
  hip(
    out,
    -2.104,
    2.104,
    1.969,
    5.711,
    tower.upperTop - 0.052,
    0,
    0,
    tower.centerV,
    tower.centerV,
    tower.spire,
    level,
    cap,
  );
  const [x, , z] = P(0, 0, tower.centerV);
  lathe(
    out,
    'metal',
    [x, z],
    [
      [tower.spire - 0.022, 0.063, 0.063],
      [tower.spire + 0.151, 0.146, 0.146],
      [tower.spire + 0.299, 0.099, 0.099],
      [tower.spire + 0.352, 0.051, 0.051],
    ],
    level >= 2 ? 12 : 6,
    lead,
  );
  uvBox(
    out,
    'metal',
    -0.035,
    0.035,
    tower.spire + 0.221,
    tower.tip,
    tower.centerV - 0.028,
    tower.centerV + 0.028,
    iron,
    false,
  );
  uvBox(
    out,
    'metal',
    -0.252,
    0.252,
    tower.tip - 0.21,
    tower.tip - 0.168,
    tower.centerV - 0.029,
    tower.centerV + 0.029,
    iron,
    false,
  );
}
function timberStage(out, w, v0, v1, y0, y1, level) {
  const c = (v0 + v1) / 2,
    h = (v1 - v0) / 2;
  const frames = [
    [{ P: (u, y, d) => P(u, y, v1 + d) }, w],
    [{ P: (u, y, d) => P(w + d, y, c - u) }, h],
    [{ P: (u, y, d) => P(-u, y, v0 - d) }, w],
    [{ P: (u, y, d) => P(-w - d, y, c + u) }, h],
  ];
  for (const [F, half] of frames) {
    const l = -0.341,
      r = 0.341,
      low = y0 + 0.571,
      high = y1 - 0.422,
      d = -0.176;
    face(out, 'wood', F, -half, l, y0, y1, 0, wood);
    face(out, 'wood', F, r, half, y0, y1, 0, wood);
    face(out, 'wood', F, l, r, y0, low, 0, wood);
    face(out, 'wood', F, l, r, high, y1, 0, wood);
    face(out, 'recess', F, l, r, low, high, d, dark);
    quad4(out, 'wood', F.P(l, low, 0), F.P(l, low, d), F.P(l, high, d), F.P(l, high, 0), oak);
    quad4(out, 'wood', F.P(r, low, d), F.P(r, low, 0), F.P(r, high, 0), F.P(r, high, d), oak);
    quad4(out, 'wood', F.P(l, low, 0), F.P(r, low, 0), F.P(r, low, d), F.P(l, low, d), oak);
    quad4(out, 'wood', F.P(l, high, d), F.P(r, high, d), F.P(r, high, 0), F.P(l, high, 0), oak);
    if (level > 0) {
      const bars = level === 1 ? 5 : 9;
      for (let i = 0; i < bars; i++) {
        const y = low + 0.072 + ((high - low - 0.167) * i) / bars;
        quad4(
          out,
          'wood',
          F.P(l + 0.043, y - 0.038, -0.027),
          F.P(r - 0.043, y - 0.038, -0.027),
          F.P(r - 0.043, y + 0.047, -0.114),
          F.P(l + 0.043, y + 0.047, -0.114),
          lath,
        );
      }
      const rails = level === 1 ? 3 : level === 2 ? 10 : 15;
      for (let i = 0; i < rails; i++) {
        const u = -half + ((i + 0.51) * half * 2) / rails;
        if (Math.abs(u) < 0.388) continue;
        face(
          out,
          'wood',
          F,
          u - 0.013,
          u + 0.013,
          y0 + 0.023,
          y1 - 0.04,
          0.014,
          timberTints[i % 6],
        );
      }
    }
  }
}

function build(out, level) {
  walls(out, level);
  roofAndTimber(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
