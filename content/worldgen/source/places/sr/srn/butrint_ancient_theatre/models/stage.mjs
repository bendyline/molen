import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { caveaInnerArc } from './cavea.mjs';

const ref = 'palette:#ffffff';
const colors = {
  rub: [0.54, 0.505, 0.413],
  cap: [0.635, 0.594, 0.487],
  jamb: [0.688, 0.621, 0.485],
  brick: [0.59, 0.389, 0.268],
  shadow: [0.352, 0.332, 0.27],
  earth: [0.5, 0.484, 0.371],
  wood: [0.444, 0.426, 0.365],
  railing: [0.32, 0.299, 0.232],
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (rgb, k) => rgb.map((x) => x * k);
const jitter = (i) => ((i * 87 + 59 + (i % 7) * 337) % 127) / 126;
const p3 = ([x, z], y) => [x, y, z];

function orientedWall(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const front = [dir[1], 0, -dir[0]];
  const point = (u, y, d) => [
    a[0] + u * dir[0] + d * front[0],
    y,
    a[1] + u * dir[1] + d * front[2],
  ];
  return { length, point, front, dir: [dir[0], 0, dir[1]] };
}
function wallBand(out, ring, tag, d, y0, h0, h1, color) {
  const { length: l, point: p, front, dir } = ring;
  for (const s of [-1, 1]) {
    quad(
      out,
      tag,
      [p(0, y0, s * d), p(l, y0, s * d), p(l, h1, s * d), p(0, h0, s * d)],
      front.map((n) => n * s),
      color,
    );
  }
  const top = [p(0, h0, -d), p(0, h0, d), p(l, h1, d), p(l, h1, -d)];
  const n = normalFor(...top);
  quad(out, tag, top, n[1] < 0 ? n.map((x) => -x) : n, tint(color, 1.1));
  for (const [u, topY, s] of [
    [0, h0, -1],
    [l, h1, 1],
  ]) {
    quad(
      out,
      tag,
      [p(u, y0, -d), p(u, y0, d), p(u, topY, d), p(u, topY, -d)],
      dir.map((n) => n * s),
      color,
    );
  }
}

function brokenWall(out, a, b, width, h0, h1, level, seed) {
  const segment = orientedWall(a, b);
  const count =
    level === 0 ? 1 : Math.max(2, Math.ceil(segment.length / (level === 1 ? 1.05 : 0.64)));
  const q = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  if (level >= 1)
    wallBand(out, segment, 'rubble', width * 0.49, 0.105, h0 - 0.19, h1 - 0.19, colors.rub);
  for (let i = 0; i < count; i++) {
    const t0 = i / count,
      t1 = (i + 1) / count;
    const end0 = mix(h0, h1, t0),
      end1 = mix(h0, h1, t1);
    const v = jitter(i + seed);
    const alpha = level === 0 ? 0 : (v - 0.45) * 0.31;
    const widthHalf = (width + (level >= 2 ? (v - 0.5) * 0.12 : 0)) / 2;
    wallBand(
      out,
      orientedWall(q(t0), q(t1)),
      'rubble',
      widthHalf,
      level === 0 ? 0.105 : Math.max(0.109, Math.min(end0, end1) - 0.32),
      end0 + alpha,
      end1 + alpha,
      tint(colors.rub, 0.9 + v * 0.19),
    );
    if (level >= 2) {
      const w = Math.min((segment.length / count) * 0.77, 0.48);
      const h = 0.105 + Math.min(end0, end1) * (0.19 + v * 0.21);
      const p = (t, y, offset) => segment.point(t * segment.length, y, offset);
      // Short facing stones catch light at the weathered wall foot.
      for (const s of [-1, 1]) {
        const t = (t0 + t1) / 2,
          du = w / (segment.length * 2),
          depth = s * (widthHalf + 0.014);
        quad(
          out,
          'stone',
          [
            p(t - du, h, depth),
            p(t + du, h - 0.02, depth),
            p(t + du, h + 0.13, depth),
            p(t - du, h + 0.15, depth),
          ],
          segment.front.map((n) => n * s),
          tint(colors.cap, 0.84 + v * 0.25),
        );
      }
    }
  }
}

/** Open arched passage made from two piers and individual masonry voussoirs. */
function arch(out, u, z, w, spring, rise, thick, base, level, detail = {}) {
  const { degrees = 180, brick = true, pierHeight = spring, block = 0.58 } = detail;
  const n = level === 0 ? (w > 2 ? 5 : 4) : level === 1 ? 8 : level === 2 ? 12 : 17;
  const lo = z - thick / 2,
    hi = z + thick / 2;
  const outer = w / 2 + block;
  const radius = w / 2;
  for (const sign of [-1, 1]) {
    const a = u + sign * radius,
      b = u + sign * outer;
    const aa = Math.min(a, b),
      bb = Math.max(a, b);
    box(out, 'rubble', [aa, base, lo], [bb, pierHeight, hi], colors.rub);
    if (level >= 1)
      for (const [y, h, offset] of [
        [base, 0.12, 0.065],
        [spring - 0.125, 0.17, 0.083],
      ]) {
        box(
          out,
          'stone',
          [aa - 0.045, y, lo - offset],
          [bb + 0.05, y + h, hi + offset],
          colors.jamb,
        );
      }
  }
  const span = (degrees * Math.PI) / 180;
  const turn = (j) => Math.PI - (span * j) / n;
  const profile = (angle, l, d, height) => [
    u + Math.cos(angle) * l,
    spring + Math.sin(angle) * height,
    d,
  ];
  for (let j = 0; j < n; j++) {
    const gap = level >= 2 ? 0.009 : 0;
    const a = turn(j) - gap,
      b = turn(j + 1) + gap;
    const weight = level >= 2 ? (jitter(12 + j) - 0.5) * 0.113 : 0;
    const c = brick
      ? tint(colors.brick, 0.89 + jitter(j + 51) * 0.27)
      : tint(colors.cap, 0.9 + jitter(j + 11) * 0.24);
    const k = brick ? 'brick' : 'stone';
    const outerRadius = outer + weight,
      cap = rise + block + weight;
    const p = (ang, d, i) => profile(ang, i ? radius : outerRadius, d, i ? rise : cap);
    for (const s of [-1, 1]) {
      const depth = s === -1 ? lo : hi;
      quad(
        out,
        k,
        [p(a, depth, true), p(b, depth, true), p(b, depth, false), p(a, depth, false)],
        [0, 0, s],
        c,
      );
    }
    for (const [inner, s] of [
      [true, 1],
      [false, -1],
    ]) {
      const points = [p(a, lo, inner), p(b, lo, inner), p(b, hi, inner), p(a, hi, inner)];
      quad(
        out,
        k,
        points,
        normalFor(...points).map((q) => q * s),
        c,
      );
    }
  }
}

function footing(out, center, r, y, height, level) {
  const steps = level >= 2 ? 10 : 6;
  loft(
    out,
    'stone',
    [
      radialRing(y, r * 1.11, r * 1.11, steps, center),
      radialRing(y + 0.12, r * 1.11, r * 1.11, steps, center),
      radialRing(y + 0.22, r * 0.9, r * 0.9, steps, center),
      radialRing(y + height, r * 0.82, r * 0.82, steps, center),
    ],
    colors.jamb,
  );
}

function stageBuilding(out, site, level) {
  const [[west, depth], [east]] = site.stageBack;
  const z = depth - 0.85;
  const ruinedRuns = [
    [[west + 0.35, z + 0.19], [-4.65, z + 0.19], 1.02, 2.38, 2.87],
    [[-1.27, z + 0.18], [0.2, z + 0.15], 1.09, 2.97, 2.54],
    [[1.78, z + 0.13], [3.22, z + 0.14], 0.93, 2.39, 2.65],
    [[4.83, z + 0.11], [east - 0.25, z + 0.09], 0.93, 2.21, 1.54],
    [[west + 0.56, 4.69], [west + 0.61, z + 0.02], 0.91, 1.18, 2.43],
    [[east - 0.64, 3.82], [east - 0.63, z + 0.39], 0.78, 0.86, 1.73],
    [[-5.19, 4.83], [-5.16, z - 0.18], 0.7, 1.1, 2.35],
    [[4.96, 5.05], [5.03, z + 0.06], 0.64, 1.12, 2.24],
  ];
  for (const [i, [a, b, w, h0, h1]] of ruinedRuns.entries())
    brokenWall(out, a, b, w, h0, h1, level, i * 23 + 7);
  arch(out, -2.98, z + 0.2, 2.31, 1.92, 1.16, 0.86, 0.125, level, { block: 0.52 });
  arch(out, 0.98, z + 0.15, 1.3, 1.43, 0.66, 0.79, 0.125, level, { block: 0.37, brick: false });
  arch(out, 4.04, z + 0.11, 1.23, 1.22, 0.63, 0.78, 0.125, level, { block: 0.36, brick: false });

  for (const [x, w, y] of [
    [-6.39, 1.37, 0.82],
    [-3.86, 1.05, 0.64],
    [-2.14, 1.22, 0.83],
    [0.34, 0.82, 0.71],
    [2.68, 1.25, 0.77],
    [5.35, 0.93, 0.83],
    [7.22, 1.44, 0.67],
  ]) {
    if (level === 0) {
      box(out, 'rubble', [x - w / 2, 0.12, 5.58], [x + w / 2, y + 0.137, 6.62], colors.rub);
      continue;
    }
    box(out, 'stone', [x - w / 2, 0.12, 5.58], [x + w / 2, 0.28, 6.62], colors.jamb);
    box(out, 'rubble', [x - w * 0.43, 0.28, 5.69], [x + w * 0.43, y, 6.52], colors.rub);
    box(out, 'stone', [x - w * 0.48, y, 5.64], [x + w * 0.48, y + 0.137, 6.56], colors.cap);
    if (level >= 2 && x > -0.5)
      footing(out, [x, 6.065], w * 0.22, y + 0.137, 0.27 + ((x - 0.34) % 1), level);
  }
  if (level >= 1) {
    brokenWall(out, [-7.13, 3.81], [-4.5, 3.81], 0.46, 0.53, 0.39, level, 12);
    brokenWall(out, [6.11, 3.81], [8.85, 3.81], 0.52, 0.44, 0.56, level, 42);
  }
}

function sideEntries(out, level) {
  brokenWall(out, [-7.23, 0.95], [-6.75, -2.77], 0.81, 1.78, 3.24, level, 46);
  brokenWall(out, [-5.59, -1.41], [-4.18, -3.65], 0.53, 2.37, 3.11, level, 31);
  brokenWall(out, [7.16, -2.67], [9.23, -3.08], 0.75, 3.25, 2.85, level, 17);
  brokenWall(out, [8.86, 2.12], [8.96, -0.78], 0.46, 0.87, 1.67, level, 57);
  arch(out, -6.16, -1.67, 1.95, 1.79, 1.02, 0.83, 0.16, level, { block: 0.43 });
  arch(out, -6.52, -0.55, 0.73, 0.77, 0.39, 0.5, 0.16, level, { block: 0.23, brick: false });
  arch(out, -5.4, -0.49, 0.74, 0.78, 0.37, 0.49, 0.16, level, { block: 0.22, brick: false });
  arch(out, 8.14, -1.79, 1.69, 1.52, 0.81, 0.8, 0.14, level, { block: 0.31, degrees: 142 });
  if (level < 2) return;
  const rail = ([x, z], y) => [x, y, z];
  const a = [-7.13, 0.72],
    b = [-4.15, 0.66];
  const q = (t) => a.map((n, i) => mix(n, b[i], t));
  for (const y of [0.28, 0.77])
    beam(out, 'wood', rail(a, y), rail(b, y), 0.052, 0.074, colors.railing);
  for (let i = 0; i < 4; i++) {
    const a = q(i / 4),
      b = q((i + 1) / 4);
    beam(out, 'wood', rail(a, 0.15), rail(a, 0.805), 0.075, 0.083, colors.railing);
    beam(out, 'wood', rail(a, 0.29), rail(b, 0.74), 0.042, 0.055, colors.railing);
    beam(out, 'wood', rail(b, 0.28), rail(a, 0.73), 0.042, 0.055, colors.railing);
  }
}

function deck(out, site, level) {
  // A low liner supports the terrace where the viewer clips its coarse elevation tile.
  const center = [0.7, -0.145, 2.15];
  for (let i = 0; i < site.siteRing.length; i++) {
    const a = site.siteRing[i],
      b = site.siteRing[(i + 1) % site.siteRing.length];
    out.addTriangle(
      'earth',
      ref,
      [center, p3(a, -0.145), p3(b, -0.145)],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      colors.earth,
    );
  }
  const [[west, depth], [east]] = site.stageBack;
  const a = west + 0.115,
    b = east - 0.13;
  const y = 0.152,
    z0 = 0.89;
  const n = [1, 4, 13, 23][level];
  for (let i = 0; i < n; i++) {
    const l = mix(a, b, i / n),
      r = mix(a, b, (i + 1) / n);
    const hue = tint(colors.wood, 0.88 + jitter(i + 57) * 0.19);
    quad(
      out,
      'wood',
      [
        [l, y, z0],
        [r, y, z0],
        [r, y, depth - 0.23],
        [l, y, depth - 0.23],
      ],
      [0, 1, 0],
      hue,
    );
  }
  const curve = caveaInnerArc(site, level === 0 ? 11 : level === 1 ? 22 : level === 2 ? 41 : 68);
  for (let i = 0; i < curve.length - 1; i++) {
    const [x, y0, z] = curve[i],
      [q, y1, w] = curve[i + 1];
    quad(
      out,
      'wood',
      [
        [x, y0, z],
        [q, y1, w],
        [q, y1, z0],
        [x, y0, z0],
      ],
      [0, 1, 0],
      tint(colors.wood, 0.88 + jitter(i + 96) * 0.2),
    );
  }
  const ends = [
    [a, curve.at(-1)],
    [b, curve[0]],
  ];
  for (const [side, [x, y, z]] of ends) {
    const p = [
      [side, y, z0],
      [side, y, -0.13],
      [x, y, z],
      [x, y, z0],
    ];
    quad(out, 'wood', p, [0, 1, 0], tint(colors.wood, 0.96));
  }
}

export function buildStage(out, site, level) {
  deck(out, site, level);
  stageBuilding(out, site, level);
  sideEntries(out, level);
}
