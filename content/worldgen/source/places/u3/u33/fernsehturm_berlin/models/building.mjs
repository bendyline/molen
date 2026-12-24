/**
 * Fernsehturm Berlin (1965-1969): the flaring concrete foot and tapering shaft, the two escape
 * platforms, the sphere of stainless-steel pyramids with its two rings of windows, the open galleries of
 * the radio relay antennas under the ice plate, the red and white mast, and at the foot the raised deck
 * with its folded-plate roofs, which end in white points: some rise into the air, some stand on the ground.
 *
 * Frame (footprint.json): the tower's axis is the origin; +X runs to Alexanderplatz station (the entrance
 * pavilion), -X to the open stairs facing the Rathausforum. The plan is symmetric about z = 0. Plan from the
 * map and Berlin's orthophoto, heights of the tower from its published levels, the rest from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  shell: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.88 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.5 },
  mast: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const CONCRETE = rgb('bdb6a7'),
  CONCRETE_DARK = rgb('a19a8c'),
  SHADOW = rgb('55524c');
const WHITE = rgb('e9e6de'),
  SHADED = rgb('cfcbc1'),
  PAVING = rgb('b3aea3'),
  ASPHALT = rgb('6f6e6a');
const ROOF = rgb('76807f'),
  ROOF_DARK = rgb('5b6365');
const STEEL = [rgb('b4b9be'), rgb('a1a7ad'), rgb('8b9197'), rgb('9ba1a7')],
  FRAME = rgb('a9a9a4'),
  GAP = rgb('4b4e52');
const PANE = rgb('3a3230'),
  GLASS = rgb('42525b');
const RED = rgb('d8472c'),
  MAST_WHITE = rgb('eceded');

const TAU = Math.PI * 2;
const pick = (detail, ...values) => values[detail];
const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];

/**
 * A profile [[r, y], …] turned round the axis: read upward along the outside, outward along an
 * underside, inward over a top.
 */
function turn(out, slot, profile, n, color) {
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU;
      if (r < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, r, y), color);
      else quad4(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), at(b, r, y), color);
    }
  }
}

// -------------------------------------------------------------------------------------- the shaft

const SHAFT = [
  [16, -1.2],
  [16, 0],
  [13.3, 2.5],
  [11.7, 5],
  [10.4, 8.5],
  [9.3, 13],
  [8.55, 18],
  [8, 24],
  [7.35, 50],
  [6.45, 95],
  [5.6, 140],
  [4.95, 180],
  [4.62, 199.5],
];
const shaftRadius = (y) => {
  for (let i = 1; i < SHAFT.length; i++) {
    const [r, a] = SHAFT[i - 1],
      [R, b] = SHAFT[i];
    if (y <= b) return r + ((R - r) * (y - a)) / (b - a);
  }
  return SHAFT.at(-1)[0];
};

function shaft(out, detail) {
  const n = pick(detail, 8, 14, 24, 48);
  const profile = detail === 0 ? SHAFT.filter((_, i) => [0, 1, 3, 5, 7, 10, 12].includes(i)) : SHAFT;
  turn(out, 'concrete', profile, n, CONCRETE);
  // The low ring round the foot, and the two platforms people would leave the sphere by.
  if (detail > 0) turn(out, 'concrete', [[21, -1.2], [21, 0.9], [15, 1.1]], n, CONCRETE_DARK);
  for (const y of detail === 0 ? [187.6] : [187.4, 190.7]) {
    const H = detail === 0 ? 5 : 2;
    turn(out, 'concrete', [[4.6, y - 0.9], [6.35, y - 0.3], [6.35, y + H]], n, CONCRETE);
    turn(out, 'concrete', [[6.35, y + H], [detail > 1 ? 6.05 : 4.6, y + H]], n, CONCRETE);
    if (detail > 1) turn(out, 'concrete', [[6.05, y + H], [6.05, y + 0.5], [4.6, y + 0.5]], n, CONCRETE_DARK);
  }
  if (detail < 2) return;
  // Portholes: one ring at every intermediate floor and a few on the foot.
  const port = (a, y, r) => {
    const p = [];
    const R = shaftRadius(y) + 0.06,
      s = detail === 3 ? 8 : 4;
    for (let k = 0; k < s; k++) {
      const t = (k / s) * TAU + Math.PI / s,
        h = y + r * Math.sin(t);
      const q = shaftRadius(h) - shaftRadius(y);
      p.push(at(a - (r * Math.cos(t)) / R, R + q, h));
    }
    for (let k = 1; k + 1 < s; k++) tri(out, 'glass', p[0], p[k], p[k + 1], SHADOW);
  };
  for (const [y, count] of [[13.5, 8], [46, 8], [48.6, 8], [91, 8], [93.6, 8], [136, 8], [138.6, 8], [181, 8], [183.6, 8]])
    for (let i = 0; i < count; i++)
      if (detail === 3 || y % 1 === 0) port(((i + 0.5) / count) * TAU, y, 0.42);
}

// ------------------------------------------------------------------------------------- the sphere

const MID = 213.78,
  R = 16,
  RAD = Math.PI / 180;
/** Rows of the skin as [from, to, kind] in degrees of latitude, read from the photographs. */
const ROWS = [
  ...[0, 1, 2, 3, 4].map((i) => [-73.1 + i * 6.8, -73.1 + (i + 1) * 6.8, 'tile']),
  [-39.1, -30, 'pane'],
  [-30, -22.8, 'tile'],
  [-22.8, -12.3, 'pane'],
  ...[0, 1, 2, 3, 4].map((i) => [-12.3 + i * 7.8, -12.3 + (i + 1) * 7.8, 'tile']),
  [26.7, 28.6, 'gap'],
  ...[0, 1, 2, 3, 4].map((i) => [28.6 + i * 7.6, 28.6 + (i + 1) * 7.6, 'tile']),
];
const FAR_ROWS = [
  [-73.1, -55, 'tile'],
  [-55, -39.1, 'tile'],
  [-39.1, -30, 'pane'],
  [-30, -22.8, 'tile'],
  [-22.8, -12.3, 'pane'],
  [-12.3, 0.7, 'tile'],
  [0.7, 13.7, 'tile'],
  [13.7, 27.6, 'tile'],
  [27.6, 47, 'tile'],
  [47, 66.6, 'tile'],
];
const onBall = (a, lat, d = 0) => at(a, (R + d) * Math.cos(lat * RAD), MID + (R + d) * Math.sin(lat * RAD));

function sphere(out, detail) {
  const n = pick(detail, 10, 24, 60, 60);
  if (detail === 0) {
    const lat = [-73, -39, -31, -22.8, -12.3, 14, 42, 66.6];
    for (let j = 0; j + 1 < lat.length; j++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU;
        const pane = j === 1 || j === 3;
        quad4(out, pane ? 'glass' : 'steel', onBall(a, lat[j]), onBall(a, lat[j + 1]), onBall(b, lat[j + 1]), onBall(b, lat[j]), pane ? PANE : STEEL[j > 3 ? 0 : 2]);
      }
    return;
  }
  for (const [lo, hi, kind] of detail === 1 ? FAR_ROWS : ROWS)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU,
        m = (a + b) / 2;
      const d = kind === 'gap' ? -0.7 : 0;
      const q = [onBall(a, lo, d), onBall(a, hi, d), onBall(b, hi, d), onBall(b, lo, d)];
      if (kind === 'tile') {
        if (detail === 1) quad4(out, 'steel', ...q, STEEL[(i + (lo > 0 ? 0 : 1)) % 2 ? 1 : hi < -20 ? 2 : 0]);
        else {
          const top = onBall(m, (lo + hi) / 2, 0.24);
          for (let k = 0; k < 4; k++) tri(out, 'steel', q[k], q[(k + 1) % 4], top, STEEL[k]);
        }
      } else if (kind === 'gap') {
        quad4(out, 'steel', ...q, GAP);
        for (const [e, up] of [[lo, true], [hi, false]]) {
          const p = [onBall(a, e), onBall(a, e, d), onBall(b, e, d), onBall(b, e)];
          quad4(out, 'steel', ...(up ? p : p.reverse()), FRAME);
        }
      } else {
        quad4(out, detail === 1 ? 'glass' : 'steel', ...q, detail === 1 ? PANE : FRAME);
        if (detail === 1) continue;
        const w = (b - a) * 0.12,
          e = (hi - lo) * 0.1;
        quad4(out, 'glass', onBall(a + w, lo + e, 0.07), onBall(a + w, hi - e, 0.07), onBall(b - w, hi - e, 0.07), onBall(b - w, lo + e, 0.07), PANE);
      }
    }
  if (detail < 2) return;
  // Twenty meridian ribs, and rings above and below each band of windows.
  const half = 0.1;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    for (const [lo, hi, kind] of ROWS) {
      if (kind === 'gap') continue;
      const w = half / (R * Math.cos(((lo + hi) / 2) * RAD));
      const f = (s, lat, d) => onBall(a + s * w, lat, d);
      quad4(out, 'mast', f(-1, lo, 0.17), f(-1, hi, 0.17), f(1, hi, 0.17), f(1, lo, 0.17), FRAME);
      if (detail < 3) continue;
      quad4(out, 'mast', f(-1, lo, 0), f(-1, hi, 0), f(-1, hi, 0.17), f(-1, lo, 0.17), FRAME);
      quad4(out, 'mast', f(1, lo, 0.17), f(1, hi, 0.17), f(1, hi, 0), f(1, lo, 0), FRAME);
    }
  }
  for (const [lat, t] of [[-39.1, 0.4], [-30, 0.3], [-22.8, 0.3], [-12.3, 0.4], [26.7, 0.3], [28.6, 0.3]]) {
    const e = 0.45;
    const p = (l, d) => [(R + d) * Math.cos(l * RAD), MID + (R + d) * Math.sin(l * RAD)];
    turn(out, 'mast', [p(lat - e, 0), p(lat - e, t), p(lat + e, t), p(lat + e, 0)], detail === 3 ? n : 30, FRAME);
  }
  if (detail < 3) return;
  // Small portholes in every bay of three rows of the closed floors.
  for (const lat of [7.2, -0.6, 22.8])
    for (let i = 0; i < 20; i++) {
      const a = ((i + 0.5 / 3) / 20) * TAU,
        w = 0.24 / (R * Math.cos(lat * RAD)),
        h = 0.24 / R / RAD;
      quad4(out, 'glass', onBall(a - w, lat - h, 0.27), onBall(a - w, lat + h, 0.27), onBall(a + w, lat + h, 0.27), onBall(a + w, lat - h, 0.27), SHADOW);
    }
}

// -------------------------------------------------------------- relay galleries and the ice plate

function head(out, detail) {
  const n = pick(detail, 10, 12, 24, 40);
  if (detail > 0) turn(out, 'steel', [[6.4, 228], [6.6, 228.4], [6.6, 229.9]], n, STEEL[1]);
  if (detail === 0) {
    turn(out, 'concrete', [[6.3, 228], [7.9, 229.9], [7.9, 232.2], [5.8, 232.2]], n, CONCRETE);
    turn(out, 'glass', [[5.8, 232.2], [5.8, 247.5]], n, rgb('7a756c'));
    turn(out, 'concrete', [[5.8, 247.5], [7.9, 247.9], [7.9, 250.2], [1.4, 250.2]], n, CONCRETE);
    return;
  }
  turn(out, 'concrete', [[6.6, 229.5], [7.9, 229.9], [7.9, 232.1], [7.55, 232.1], [7.55, 231], [4.4, 231]], n, CONCRETE);
  turn(out, 'concrete', [[4.4, 231], [4.4, 247.7]], n, CONCRETE_DARK);
  turn(out, 'concrete', [[4.4, 247.7], [7.9, 247.9], [7.9, 250.2], [7.55, 250.2], [7.55, 249.1], [1.5, 249.1]], n, CONCRETE);
  const floors = pick(detail, 0, 4, 8, 8);
  for (let k = 0; k < floors; k++) {
    const y = 233.7 + (k * 12.9) / (floors - 1);
    turn(out, 'concrete', [[4.4, y - 0.18], [6.2, y - 0.18], [6.2, y + 0.18], [4.4, y + 0.18]], n, CONCRETE);
    if (detail === 3) turn(out, 'mast', [[6.12, y + 0.95], [6.24, y + 0.95], [6.24, y + 1.12], [6.12, y + 1.12], [6.12, y + 0.95]], n, FRAME);
  }
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * TAU;
    beam(out, 'mast', at(a, 6.5, 231), at(a, 6.5, 247.9), 0.42, 0.42, FRAME);
  }
  if (detail < 2) return;
  // Dishes and horn antennas; the maintenance crane with its jib folded down on the northeast side.
  const dish = (a, y, r, reach = 6.9) => {
    const F = [-Math.sin(a), 0, Math.cos(a)];
    const c = at(a, reach, y),
      d = at(a, reach + 0.5, y);
    const s = detail === 3 ? 14 : 8;
    const p = (o, k) => {
      const t = (k / s) * TAU;
      return [o[0] + F[0] * r * Math.cos(t), o[1] + r * Math.sin(t), o[2] + F[2] * r * Math.cos(t)];
    };
    for (let k = 0; k < s; k++) {
      tri(out, 'mast', d, p(d, k + 1), p(d, k), MAST_WHITE);
      tri(out, 'mast', c, p(c, k), p(c, k + 1), SHADED);
      quad4(out, 'mast', p(c, k + 1), p(c, k), p(d, k), p(d, k + 1), SHADED);
    }
  };
  for (const [turnBy, y, r] of [[0.05, 234.3, 1.35], [0.13, 234.4, 1.25], [0.2, 235.6, 0.9], [0.3, 243.9, 0.95], [0.36, 239.8, 0.65], [0.44, 234.2, 1.2], [0.52, 242.2, 0.85], [0.6, 235.3, 1.1], [0.69, 240, 0.7], [0.78, 234.6, 1.3], [0.86, 244.2, 0.8], [0.93, 239.6, 0.7]])
    dish(turnBy * TAU, y, r);
  for (const [turnBy, y] of [[0.27, 233.3], [0.63, 245], [0.71, 232.9]]) {
    const F = wallFace([at(turnBy * TAU, 7.4, 0)[0], at(turnBy * TAU, 7.4, 0)[2]].map((v, i) => v + (i ? -Math.cos(turnBy * TAU) : Math.sin(turnBy * TAU)) * 1.1), [at(turnBy * TAU, 7.4, 0)[0], at(turnBy * TAU, 7.4, 0)[2]]);
    fbox(out, 'mast', F, 0, 2.2, y, y + 3.4, 0, 1.5, rgb('93a0a8'), { bottom: true });
  }
  abox(out, 'mast', [6.4, 250.2, -1.3], [9.2, 252.6, 1.3], MAST_WHITE);
  beam(out, 'mast', [8.8, 251.4, 0], [9.6, 236.6, 0], 0.7, 0.9, MAST_WHITE);
  beam(out, 'mast', [9.6, 236.9, 0], [7.9, 232.4, 0], 0.55, 0.6, MAST_WHITE);
}

const BANDS = [250, 251, 257, 264.8, 270.3, 277.1, 283.5, 290, 295.8, 301.2, 306.7, 313.2, 319.2, 325.7, 331.7, 336.8, 341.8, 346.8, 351.6, 356.5, 361.4, 367.4];
const MAST = [[2.9, 249], [2.75, 251], [2.3, 253.6], [2.05, 256], [2, 265], [1.65, 268], [1.55, 301], [1.1, 305], [0.95, 326], [0.85, 330], [0.72, 367.4]];
const mastRadius = (y) => {
  for (let i = 1; i < MAST.length; i++)
    if (y <= MAST[i][1]) return MAST[i - 1][0] + ((MAST[i][0] - MAST[i - 1][0]) * (y - MAST[i - 1][1])) / (MAST[i][1] - MAST[i - 1][1]);
  return MAST.at(-1)[0];
};

function mast(out, detail) {
  const n = pick(detail, 4, 5, 10, 20);
  for (let i = 0; i + 1 < BANDS.length; i++) {
    const cuts = [BANDS[i], ...(detail > 0 ? MAST.map((m) => m[1]).filter((y) => y > BANDS[i] + 0.2 && y < BANDS[i + 1] - 0.2) : []), BANDS[i + 1]];
    if (i === 0) cuts[0] = 249;
    turn(out, 'mast', cuts.map((y) => [mastRadius(y), y]), n, i % 2 ? MAST_WHITE : RED);
  }
  turn(out, 'mast', [[0.72, 367.4], [0.72, 368], [0, 368]], n, MAST_WHITE);
  for (const [y, r] of [[254.2, 3.7], [265.3, 2.8], [302.2, 2.4], [326.6, 1.9]]) {
    const q = mastRadius(y);
    if (detail === 0) {
      if (y < 260) turn(out, 'mast', [[q - 0.1, y - 0.6], [r, y], [r, y + 1], [q - 0.2, y + 1]], n, MAST_WHITE);
      continue;
    }
    turn(out, 'mast', [[q - 0.1, y - 0.8], [r, y], [r, y + 1.05], [r - 0.18, y + 1.05]], n, MAST_WHITE);
    turn(out, 'mast', [[r - 0.18, y + 1.05], [r - 0.18, y + 0.3], [q - 0.2, y + 0.3]], n, SHADED);
  }
  if (detail < 3) return;
  // Rungs of small aerials on the lower mast.
  for (let y = 271.5; y < 300; y += 2.1)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      beam(out, 'mast', at(a, 1.4, y), at(a, 2.15, y), 0.16, 0.16, FRAME);
    }
}

// ----------------------------------------------------------------- the pavilion round the foot

const DECK = 5.1,
  VALLEY = 8.9,
  RIDGE = 10.3,
  SOFFIT = 8.3;
const HALL = { A: [-50, 8.3], B: [-62, 28.6], C: [-45.6, 57.9], D: [-37, 73.2], E: [-19, 73.2], F: [-10.5, 58.7], H: [-40, 8.3] };
const OUTER = [[-52.4, 0], [-47.4, 8.3], HALL.A, HALL.B, HALL.D, HALL.E, HALL.F, [-23.2, 37.2], [-19.6, 31.2], [42, 31.2], [47, 21.5], [55, 2.6]];
const HOLE = [[-31.6, 0], [-16.2, 25.7], [25.5, 25.7], [38, 2.2]];
const mirrored = (half) => [...half, ...half.filter((p) => p[1] > 0).reverse().map(([x, z]) => [x, -z])];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A ring moved `d` metres inward (outward when negative), mitred. */
function inset(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const N = (u, v) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [(-(v[1] - u[1])) / l, (v[0] - u[0]) / l];
    };
    const m = N(a, p),
      q = N(p, b),
      k = d / (1 + m[0] * q[0] + m[1] * q[1]);
    return [p[0] - (m[0] + q[0]) * k, p[1] - (m[1] + q[1]) * k];
  });
}

/** The zigzag of `folds` plates along an edge a→b, as points valley, ridge, …, valley. */
const zigzag = (a, b, folds, low = VALLEY, high = RIDGE) =>
  Array.from({ length: folds * 2 + 1 }, (_, i) => {
    const [x, z] = lerp(a, b, i / (folds * 2));
    return [x, i % 2 ? high : low, z];
  });

/**
 * Folded plates fanning from a zigzag edge to one point: top, underside, and the two free edges.
 * `s` mirrors the plate across z = 0.
 */
function plate(out, edge, tip, s, detail, { slot = 'shell', color = WHITE, under = SHADED, thick = 0.35 } = {}) {
  const M = (p) => [p[0], p[1], p[2] * s];
  const T = (a, b, c, o, k) => tri(out, o, ...(s > 0 ? [a, b, c] : [a, c, b]).map(M), k);
  const down = ([x, y, z], t = thick) => [x, y - t, z];
  const area = (edge.at(-1)[0] - edge[0][0]) * (tip[2] - edge[0][2]) - (edge.at(-1)[2] - edge[0][2]) * (tip[0] - edge[0][0]);
  const e = area < 0 ? edge : edge.slice().reverse();
  for (let i = 0; i + 1 < e.length; i++) {
    T(e[i], e[i + 1], tip, slot, color);
    T(down(e[i + 1]), down(e[i]), down(tip), 'shell', under);
  }
  if (detail === 0) return;
  for (const [a, b] of [[e.at(-1), tip], [tip, e[0]]]) {
    T(a, down(a), down(b), 'shell', color);
    T(a, down(b), b, 'shell', color);
  }
}

function hall(out, s, detail) {
  const { A, B, C, D, E, F, H } = HALL;
  const Q = (a, b, c, d, slot, color) => {
    const p = [a, b, c, d].map(([x, y, z]) => [x, y, z * s]);
    quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
  };
  // Folds run along x; their number between the plan's corners keeps every corner on a valley.
  const west = (z) => (z <= B[1] ? A[0] + ((B[0] - A[0]) * (z - A[1])) / (B[1] - A[1]) : B[0] + ((D[0] - B[0]) * (z - B[1])) / (D[1] - B[1]));
  const east = (z) => (z <= F[1] ? H[0] + ((F[0] - H[0]) * (z - H[1])) / (F[1] - H[1]) : F[0] + ((E[0] - F[0]) * (z - F[1])) / (E[1] - F[1]));
  const lines = [];
  for (const [z, Z, folds] of detail === 0 ? [[A[1], B[1], 1], [B[1], F[1], 2], [F[1], D[1], 1]] : [[A[1], B[1], 4], [B[1], F[1], 6], [F[1], D[1], 3]])
    for (let i = 0; i < folds * 2; i++) lines.push([z + ((Z - z) * i) / (folds * 2), i % 2 ? RIDGE : VALLEY]);
  lines.push([D[1], VALLEY]);
  for (let i = 0; i + 1 < lines.length; i++) {
    const [z, y] = lines[i],
      [Z, Y] = lines[i + 1];
    Q([west(Z), Y, Z], [east(Z), Y, Z], [east(z), y, z], [west(z), y, z], 'roof', i % 2 ? ROOF_DARK : ROOF);
    Q([east(Z), SOFFIT, Z], [east(Z), Y, Z], [east(z), y, z], [east(z), SOFFIT, z], 'shell', WHITE);
    Q([west(z), SOFFIT, z], [west(z), y, z], [west(Z), Y, Z], [west(Z), SOFFIT, Z], 'shell', WHITE);
  }
  Q([A[0], SOFFIT, A[1]], [H[0], SOFFIT, H[1]], [H[0], VALLEY, H[1]], [A[0], VALLEY, A[1]].map((v) => v), 'shell', WHITE);
  Q([D[0], SOFFIT, D[1]], [E[0], SOFFIT, E[1]], [E[0], VALLEY, E[1]], [D[0], VALLEY, D[1]], 'shell', WHITE);
  const plan = [A, B, D, E, F, H].map(([x, z]) => [x, z * s]);
  if (detail > 0) out.addConvexPolygon('shell', 'palette:#ffffff', outwardRing(plan).slice().reverse().map(([x, z]) => [x, SOFFIT, z]), [0, -1, 0], () => [0, 0], SHADED);
  // The glazed upper storey, set back under the roof.
  glazed(out, inset(plan, 2.6), DECK, SOFFIT, detail);
  // Points: one standing on the ground by the open stairs, two rising from the outer corners.
  const f = (k) => (detail === 0 ? 1 : k);
  plate(out, zigzag(A, B, f(4)), [-74.8, 0.1, 8.3], s, detail);
  plate(out, zigzag(C, D, f(3)), [-54.8, 16.4, 73.3], s, detail);
  plate(out, zigzag(E, F, f(3)), [-2.4, 15.4, 72.8], s, detail);
  if (detail === 0) return;
  // Under each rising point the deck comes down to the ground in a triangular ramp with stairs.
  for (const [a, b, tip] of [[C, D, [-53, 71.8]], [E, F, [-4.4, 71.6]]]) {
    const m = [lerp(a, b, 0.04), lerp(a, b, 0.96)];
    ramp(out, m[0], m[1], tip, s, detail);
  }
}

function ramp(out, a, b, tip, s, detail) {
  const M = ([x, z], y) => [x, y, z * s];
  const flip = ((b[0] - a[0]) * (tip[1] - a[1]) - (b[1] - a[1]) * (tip[0] - a[0])) * s > 0;
  const [p, q] = flip ? [b, a] : [a, b];
  tri(out, 'shell', M(p, DECK), M(q, DECK), M(tip, 0.35), WHITE);
  for (const [u, v, yu, yv] of [[q, tip, DECK, 0.35], [tip, p, 0.35, DECK]]) {
    const lo = (y) => Math.max(-0.6, y - 1.35);
    quad4(out, 'shell', M(u, lo(yu)), M(v, lo(yv)), M(v, yv), M(u, yu), WHITE);
  }
  tri(out, 'shell', M(q, DECK - 1.35), M(p, DECK - 1.35), M(tip, -0.6), SHADED);
  if (detail < 2) return;
  // The flight itself, a darker run of steps down the middle.
  const c = lerp(p, q, 0.5);
  const n = detail === 3 ? 16 : 6;
  for (let i = 0; i < n; i++) {
    const t = i / n * 0.8,
      T = (i + 0.72) / n * 0.8;
    const w = (k) => 0.3 * (1 - k);
    const y = (k) => DECK + (0.35 - DECK) * k + 0.07;
    const L = (k, e) => lerp(lerp(p, tip, k), lerp(q, tip, k), 0.5 + e * w(k) / Math.max(0.2, 1 - k));
    quad4(out, 'shell', M(L(t, -1), y(t)), M(L(t, 1), y(t)), M(L(T, 1), y(T)), M(L(T, -1), y(T)), PAVING);
  }
  void c;
}

/** A storey of dark glass with pale posts. */
function glazed(out, ring, y0, y1, detail) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length < 0.02) continue;
    quad4(out, 'glass', F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), GLASS);
    if (detail < 2 || F.length < 0.6) continue;
    const n = Math.max(1, Math.round(F.length / (detail === 3 ? 2.1 : 4.2)));
    for (let k = 0; k <= n; k++) {
      const u = 0.12 + ((F.length - 0.24) * k) / n;
      if (detail === 3) fbox(out, 'shell', F, u - 0.12, u + 0.12, y0, y1, -0.02, 0.14, SHADED);
      else quad4(out, 'shell', F.P(u - 0.14, y0, 0.08), F.P(u + 0.14, y0, 0.08), F.P(u + 0.14, y1, 0.08), F.P(u - 0.14, y1, 0.08), SHADED);
    }
    if (detail === 3 && y1 - y0 > 2)
      quad4(out, 'shell', F.P(0, y1 - 0.95, 0.09), F.P(F.length, y1 - 0.95, 0.09), F.P(F.length, y1 - 0.75, 0.09), F.P(0, y1 - 0.75, 0.09), SHADED);
  }
}

function deck(out, detail) {
  const outer = mirrored(OUTER),
    hole = mirrored(HOLE);
  // The yard round the foot is asphalt.
  if (detail > 0)
    out.addConvexPolygon('concrete', 'palette:#ffffff', outwardRing(hole).map(([x, z]) => [x, 0.32, z]), [0, 1, 0], () => [0, 0], ASPHALT);
  if (detail === 0) {
    extrude(out, 'shell', outer, -1.2, DECK, SHADED, { holes: [hole], topColor: PAVING });
    return;
  }
  extrude(out, 'shell', outer, DECK - 1.45, DECK, WHITE, { holes: [hole], bottom: detail > 0, top: true, topColor: PAVING });
  // Ground floor: glass set back between the columns that carry the deck.
  const back = inset(outer, 2.3);
  glazed(out, back, -1.2, DECK - 1.45, detail);
  flipWalls(out, hole, -1.2, DECK - 1.45);
  const r = outwardRing(inset(outer, 0.7));
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    const n = Math.max(1, Math.round(F.length / (detail === 1 ? 14 : 7)));
    for (let k = 0; k < n; k++) {
      const [x, , z] = F.P((F.length * k) / n, 0);
      if (Math.abs(z) < 7.6 && x < 0) continue;
      abox(out, 'shell', [x - 0.28, -1.2, z - 0.28], [x + 0.28, DECK - 1.4, z + 0.28], WHITE, { bottom: false });
    }
  }
  if (detail > 1) {
    // Railing on the parapet, and the red discs on it.
    const e = outwardRing(outer);
    for (let i = 0; i < e.length; i++) {
      const F = wallFace(e[i], e[(i + 1) % e.length]);
      if (F.length < 3 || Math.abs(F.P(F.length / 2, 0)[2]) < 6) continue;
      fbox(out, 'shell', F, 0.1, F.length - 0.1, DECK + 0.55, DECK + 0.68, -0.32, -0.18, WHITE, { bottom: true });
      const n = Math.max(1, Math.round(F.length / (detail === 3 ? 3 : 6)));
      for (let k = 0; k <= n; k++) {
        const u = 0.3 + ((F.length - 0.6) * k) / n;
        quad4(out, 'shell', F.P(u - 0.08, DECK, -0.2), F.P(u + 0.08, DECK, -0.2), F.P(u + 0.08, DECK + 0.55, -0.2), F.P(u - 0.08, DECK + 0.55, -0.2), WHITE);
        if (detail === 3 && k < n)
          quad4(out, 'mast', F.P(u + 1.2, DECK - 0.95, 0.06), F.P(u + 1.55, DECK - 0.95, 0.06), F.P(u + 1.55, DECK - 0.6, 0.06), F.P(u + 1.2, DECK - 0.6, 0.06), RED);
      }
    }
    // Rooflights over the ground floor, between the halls and the pit.
    for (const s of [-1, 1]) {
      const a = [-37.6, 9.4],
        b = [-24.4, 29.4];
      const F = s > 0 ? wallFace(a, b) : wallFace([b[0], -b[1]], [a[0], -a[1]]);
      fbox(out, 'glass', F, 0, F.length, DECK - 0.1, DECK + 0.6, -3.9, 0, rgb('6f97ab'));
    }
  }
  // The open stairs to the Rathausforum.
  const steps = pick(detail, 0, 5, 12, 30);
  for (let i = 0; i < steps; i++) {
    const x = -63.4 + (11 * i) / steps,
      y = ((i + 1) * DECK) / steps;
    abox(out, 'concrete', [x, -1.2, -7.6], [i === steps - 1 ? -49.5 : x + 11 / steps, y - 0.02, 7.6], i % 2 ? PAVING : CONCRETE, { bottom: false });
  }
}

/** Walls seen from inside a pit: the ring's faces turned inward. */
function flipWalls(out, ring, y0, y1) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, 'concrete', [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], CONCRETE_DARK);
  }
}

function entrance(out, detail) {
  const folds = pick(detail, 1, 3, 5, 5);
  for (const s of [-1, 1]) {
    const edge = zigzag([42.2, 23], [54, 2.6], folds, 9.2, 10.8);
    plate(out, edge, [66.6, 0.1, 23], s, detail);
    plate(out, edge, [30, 8.8, 1.4], s, detail, { slot: 'roof', color: ROOF_DARK });
    if (detail > 0) glazed(out, inset([[33.5, 2.2], [42.2, 20.6], [52.6, 2.2]].map(([x, z]) => [x, z * s]), 0.9), DECK, 9, detail);
  }
  // The passage from the pavilion across the pit to the lifts.
  abox(out, 'roof', [9, 8.7, -2.6], [55.4, 9.9, 2.6], ROOF_DARK, { bottom: detail > 0 });
  if (detail === 0) return;
  abox(out, 'glass', [8.5, DECK - 0.2, -2.1], [54.2, 8.7, 2.1], GLASS, { bottom: false });
  abox(out, 'shell', [8.5, DECK - 1.2, -2.5], [55.2, DECK, 2.5], WHITE);
  if (detail < 2) return;
  for (const z of [-2.7, 2.5]) abox(out, 'shell', [10.5, 9.7, z], [55.5, 10.15, z + 0.2], WHITE);
  for (let x = 14; x < 54; x += detail === 3 ? 2.5 : 5)
    for (const z of [-2.2, 2.08]) abox(out, 'shell', [x - 0.1, DECK, z], [x + 0.1, 8.7, z + 0.12], SHADED, { bottom: false });
}

// ------------------------------------------------------------------------------------------ levels

function build(out, detail) {
  shaft(out, detail);
  sphere(out, detail);
  head(out, detail);
  mast(out, detail);
  deck(out, detail);
  for (const s of [-1, 1]) hall(out, s, detail);
  entrance(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'steel', 'shell', 'mast', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
