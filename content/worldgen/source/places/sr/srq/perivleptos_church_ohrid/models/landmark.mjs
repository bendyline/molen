import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
};
const {
  axis,
  front,
  shape: { minU, maxU, minV, maxV, crown, apseStart, crossTop },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const stone = rgb('b8a185'),
  base = rgb('968570'),
  brick = rgb('aa7355'),
  arch = rgb('ab6b4e'),
  ivory = rgb('c8b393'),
  chalk = rgb('9c9986'),
  tile = rgb('af5740'),
  rim = rgb('933e2c'),
  timber = rgb('49352a'),
  recess = rgb('584a3b'),
  iron = rgb('4e5252');
const tint = (color, variance) => color.map((c) => Math.max(0, Math.min(1, c + variance)));
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const ring = (shape) => outwardRing(shape.map(xz));
const segment = (out, slot, f, a, b, y0, y1, d, color) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), color);
const course = (out, f, left, right, y, width, color, depth = 0.043) =>
  segment(out, 'brick', f, left, right, y, y + width, depth, color);

function archPath(u, y, half, spring, steps) {
  return [
    [u - half, y],
    ...roundArch(half, steps).map(([a, b]) => [u + a, spring + b]),
    [u + half, y],
  ];
}

function archBand(out, f, u, y, half, spring, width, depth, level) {
  const count = level > 1 ? 10 : 4;
  const inside = archPath(u, y, half, spring, count);
  const outside = archPath(u, y - 0.025, half + width, spring, count);
  for (let i = 0; i < inside.length - 1; i++) {
    const a = inside[i],
      b = inside[i + 1],
      c = outside[i + 1],
      d = outside[i];
    quad4(
      out,
      'brick',
      f.P(...a, depth),
      f.P(...b, depth),
      f.P(...c, depth),
      f.P(...d, depth),
      tint(arch, level > 1 ? (((i * 37) % 7) - 3) * 0.019 : 0),
    );
  }
}

function wall(out, f, y0, y1, color, slot, hole, level) {
  if (!hole) {
    segment(out, slot, f, 0, f.length, y0, y1, 0, color);
    return;
  }
  const { width, bottom, spring, door, bars, twin } = hole;
  const u = f.length / 2,
    half = width / 2,
    depth = door ? 0.39 : 0.22;
  const head = roundArch(half, level ? 8 : 4).map(([a, b]) => [u + a, spring + b]);
  const shape = archPath(u, bottom, half, spring, level ? 8 : 4);
  segment(out, slot, f, 0, u - half, y0, y1, 0, color);
  segment(out, slot, f, u + half, f.length, y0, y1, 0, color);
  if (bottom > y0 + 0.015) segment(out, slot, f, u - half, u + half, y0, bottom, 0, color);
  for (let i = 0; i < head.length - 1; i++) {
    const a = head[i],
      b = head[i + 1];
    quad4(out, slot, f.P(...a, 0), f.P(...b, 0), f.P(b[0], y1, 0), f.P(a[0], y1, 0), color);
  }
  const backing = door ? 'wood' : 'stone';
  const shade = door ? timber : recess;
  const fan = f.P(u, bottom + (spring - bottom) * 0.52, -depth);
  const closed = [...shape, shape[0]];
  for (let i = 0; i < shape.length; i++) {
    const a = closed[i],
      b = closed[i + 1];
    quad4(out, 'stone', f.P(...b, 0), f.P(...a, 0), f.P(...a, -depth), f.P(...b, -depth), base);
    tri(out, backing, fan, f.P(...b, -depth), f.P(...a, -depth), shade);
  }
  archBand(out, f, u, bottom, half, spring, door ? 0.14 : 0.1, 0.025, level);
  if (level && !door) {
    fbox(
      out,
      'stone',
      f,
      u - half - 0.085,
      u + half + 0.085,
      bottom - 0.08,
      bottom,
      -0.08,
      0.085,
      chalk,
    );
    if (twin) {
      const face = -0.091;
      const high = spring + 0.155;
      for (const center of [u - 0.297, u + 0.297]) {
        for (const x of [center - 0.206, center, center + 0.206])
          fbox(
            out,
            'stone',
            f,
            x - 0.024,
            x + 0.024,
            bottom,
            high - (x === center ? 0.01 : 0.1),
            -depth,
            face,
            ivory,
          );
        for (let i = 0; i <= (level > 1 ? 5 : 4); i++) {
          const y = bottom + ((high - bottom) * i) / 6;
          fbox(out, 'stone', f, center - 0.206, center + 0.206, y, y + 0.034, -depth, face, ivory);
        }
        archBand(out, f, center, bottom, 0.215, high - 0.108, 0.044, -0.095, level);
      }
    } else if (bars) {
      fbox(out, 'stone', f, u - 0.045, u + 0.045, bottom, spring, -depth, -0.045, ivory);
      for (let i = 1; i <= 3; i++) {
        const y = bottom + (spring - bottom) * (i / 4);
        fbox(
          out,
          'stone',
          f,
          u - half + 0.005,
          u + half - 0.005,
          y - 0.025,
          y + 0.025,
          -depth,
          -0.055,
          chalk,
        );
      }
    }
  }
  if (level > 1 && door) {
    for (const p of [-0.35, -0.18, 0, 0.18, 0.35])
      fbox(
        out,
        'wood',
        f,
        u + p - 0.012,
        u + p + 0.012,
        bottom + 0.04,
        spring - 0.04,
        -depth,
        -depth + 0.015,
        tint(timber, 0.04),
      );
    for (const y of [bottom + 0.31, spring - 0.38])
      fbox(
        out,
        'metal',
        f,
        u - half + 0.06,
        u + half - 0.06,
        y,
        y + 0.043,
        -depth + 0.01,
        -depth + 0.029,
        iron,
      );
  }
}

function tileRoof(out, a, b, width, yEave, yRidge, level, ends = [true, true]) {
  const [u0, v0] = a,
    [u1, v1] = b;
  const cut = 0.13;
  gableRoof(out, 'tile', xz(a), xz(b), width, yEave, yRidge, tile, {
    overhang: cut,
    endSlot: 'brick',
    endColor: brick,
    ends,
  });
  if (!level) return;
  const len = Math.hypot(u1 - u0, v1 - v0),
    A = [(u1 - u0) / len, (v1 - v0) / len];
  const V = [-A[1], A[0]],
    r0 = width / 2 + cut;
  const y0 = yEave - (cut * (yRidge - yEave)) / (width / 2);
  const row = (cross, along, h) =>
    P(u0 + A[0] * along + V[0] * cross, h, v0 + A[1] * along + V[1] * cross);
  const count = level > 1 ? Math.ceil(len / 0.27) : Math.ceil(len / 0.56);
  for (const sign of [-1, 1]) {
    for (let i = 0; i <= count; i++) {
      const x = -0.08 + ((len + 0.16) * i) / count;
      const base = [row(sign * r0, x - 0.024, y0 + 0.011), row(0, x - 0.024, yRidge + 0.011)];
      const high = [row(sign * r0, x + 0.018, y0 + 0.05), row(0, x + 0.018, yRidge + 0.047)];
      const back = [row(sign * r0, x + 0.047, y0 + 0.012), row(0, x + 0.047, yRidge + 0.012)];
      const c = tint(tile, (((i * 13 + sign + 17) % 7) - 3) * 0.022);
      const first = [base[1], high[1], high[0], base[0]];
      const second = [high[1], back[1], back[0], high[0]];
      for (const [points, color] of [
        [first, c],
        [second, tint(c, -0.018)],
      ]) {
        const [a, b, c] = points;
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
        quad4(out, 'tile', ...(up ? points : points.toReversed()), color);
      }
    }
  }
}

function octagon(radius) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (-(i + 0.5) * Math.PI) / 4;
    return [crown[0] + Math.cos(a) * radius, crown[1] + Math.sin(a) * radius];
  });
}

function crownDrum(out, level) {
  const baseR = 2.43,
    r = 2.21,
    barrel = 9.53,
    eave = 12.04,
    body = octagon(r),
    cap = octagon(r + 0.135),
    curb = octagon(baseR + 0.05);
  extrude(out, 'brick', ring(curb), 8.33, barrel, brick, { top: true });
  extrude(out, 'stone', ring(octagon(baseR)), barrel - 0.085, barrel + 0.09, chalk);
  const edgeHeights = level ? [0, 0.34, 0.44, 0.34, 0] : [0, 0.44, 0];
  const raw = ring(body);
  for (const [i, a] of raw.entries()) {
    const b = raw[(i + 1) % 8],
      f = wallFace(a, b),
      mid = f.length / 2;
    wall(
      out,
      f,
      barrel,
      eave,
      brick,
      'brick',
      level && i % 2 === 0 ? { width: 0.47, bottom: 10.04, spring: 10.93, bars: true } : undefined,
      level,
    );
    for (let j = 1; j < edgeHeights.length; j++) {
      const a = (f.length * (j - 1)) / (edgeHeights.length - 1),
        b = (f.length * j) / (edgeHeights.length - 1);
      const lo = f.P(a, eave),
        hi = f.P(b, eave);
      const x = f.P(a, eave + edgeHeights[j - 1]),
        y = f.P(b, eave + edgeHeights[j]);
      if (j === 1) tri(out, 'brick', lo, hi, y, brick);
      else if (j === edgeHeights.length - 1) tri(out, 'brick', lo, hi, x, brick);
      else quad4(out, 'brick', lo, hi, y, x, brick);
    }
    if (level) {
      archBand(out, f, mid, 9.81, f.length * 0.36, 10.91, 0.09, 0.05, level);
      if (level > 1) archBand(out, f, mid, 9.69, f.length * 0.422, 11.04, 0.074, 0.04, level);
      course(out, f, 0, f.length, eave - 0.15, 0.048, arch, 0.076);
      course(out, f, 0, f.length, barrel + 0.13, 0.06, chalk, 0.055);
      if (level > 1) {
        for (let j = 0; j < 6; j++) {
          const y = barrel + 0.3 + j * 0.24;
          for (const u of [0.02, f.length - 0.23])
            course(out, f, u, u + 0.21, y, 0.037, arch, 0.022);
        }
      }
    }
  }
  const top = P(crown[0], 13.77, crown[1]);
  for (const [i, [u, v]] of cap.entries()) {
    const [a, b] = cap[(i + 1) % 8];
    const edge = wallFace(xz([u, v]), xz([a, b]));
    const profile = (h) =>
      edgeHeights.map((d, j) => edge.P((edge.length * j) / (edgeHeights.length - 1), eave + d + h));
    const eaveEdge = profile(-0.126),
      roofline = profile(0.028);
    const inset = (p) => lerp(p, P(crown[0], p[1], crown[1]), 0.079);
    for (let j = 0; j + 1 < roofline.length; j++) {
      const a = eaveEdge[j],
        b = eaveEdge[j + 1],
        c = roofline[j],
        d = roofline[j + 1];
      tri(out, 'tile', c, d, top, tint(tile, (((i + j) % 4) - 1.5) * 0.026));
      quad4(out, 'tile', a, b, d, c, rim);
      quad4(out, 'tile', b, a, inset(a), inset(b), rim);
      if (level < 2) continue;
      const step = level === 3 ? 6 : 4;
      for (let tileIndex = 1; tileIndex <= step; tileIndex++) {
        const f = tileIndex / (step + 1),
          w = 0.033;
        const lo = lerp(c, d, f - w),
          hi = lerp(c, d, f + w);
        const tip = lerp(lerp(c, d, f), top, 0.955);
        const lift = (p, h) => [p[0], p[1] + h, p[2]];
        tri(
          out,
          'tile',
          lift(lo, 0.012),
          lift(hi, 0.017),
          lift(tip, 0.027),
          tint(tile, ((tileIndex % 3) - 1) * 0.046),
        );
      }
    }
  }
  if (level) {
    for (const h of [9.51, 9.59])
      extrude(out, 'brick', ring(octagon(2.48)), h, h + 0.023, tint(arch, 0.02));
  }
  const [x, z] = xz(crown),
    f = wallFace([x - 0.37, z], [x + 0.37, z]);
  fbox(out, 'metal', f, 0.336, 0.404, 13.67, crossTop, -0.04, 0.04, iron, { bottom: true });
  fbox(out, 'metal', f, 0.13, 0.61, crossTop - 0.19, crossTop - 0.12, -0.042, 0.042, iron, {
    bottom: true,
  });
}

const lowerEave = 5.42;
const upperEave = 7.6;
const westCore = -7.06;
const armMin = -0.12;
const armMax = 6.41;
const southArm = 6.39;
const northArm = -6.42;
const apse = [
  [apseStart - 0.42, -2.94],
  [maxU - 0.65, -2.53],
  [maxU - 0.15, -1.43],
  [maxU - 0.15, 1.41],
  [maxU - 0.65, 2.48],
  [apseStart - 0.42, 2.99],
];
const mainFootprint = [
  [westCore, -5.68],
  [armMin, -5.68],
  [armMin, northArm],
  [armMax, northArm],
  [armMax, -5.08],
  [apseStart - 0.65, -5.08],
  apse[0],
  ...apse.slice(1, -1),
  apse.at(-1),
  [apseStart - 0.65, 5.08],
  [armMax, 5.08],
  [armMax, southArm],
  [armMin, southArm],
  [armMin, 5.09],
  [westCore, 5.09],
];
const crosses = [
  [-6.55, -2.21],
  [armMin, -2.21],
  [armMin, northArm],
  [armMax, northArm],
  [armMax, -2.21],
  [9.18, -2.21],
  [9.18, 2.205],
  [armMax, 2.205],
  [armMax, southArm],
  [armMin, southArm],
  [armMin, 2.205],
  [-6.55, 2.205],
];
const side = (f, n) => f.normal[0] * n[0] + f.normal[1] * n[1];
const centerU = (p) => p[0] * axis[0] + p[1] * axis[1];
const centerV = (p) => p[0] * front[0] + p[1] * front[1];

function brickBelt(out, f, u0, u1, y, level) {
  course(out, f, u0, u1, y, 0.06, arch, 0.066);
  if (level < 2) return;
  const teeth = Math.max(1, Math.floor((u1 - u0) / 0.22));
  for (let j = 0; j < teeth; j++) {
    const u = u0 + ((u1 - u0) * j) / teeth;
    const step = (u1 - u0) / teeth;
    const tone = tint(brick, (((j * 7 + 1) % 5) - 2) * 0.022);
    tri(
      out,
      'brick',
      f.P(u, y + 0.069, 0.065),
      f.P(u + step * 0.86, y + 0.069, 0.065),
      f.P(u + step * 0.39, y + 0.18, 0.065),
      tone,
    );
  }
}

function mainMasonry(out, level) {
  extrude(out, 'rubble', ring(mainFootprint), -1.66, 0.4, base, { top: false, bottom: true });
  for (const [footprint, y0, y1] of [
    [mainFootprint, 0.4, lowerEave],
    [crosses, lowerEave, upperEave],
  ]) {
    const lower = footprint === mainFootprint;
    const outline = ring(footprint);
    for (const [i, a] of outline.entries()) {
      const b = outline[(i + 1) % outline.length];
      const f = wallFace(a, b),
        east = side(f, axis),
        south = side(f, front);
      const u = (centerU(a) + centerU(b)) / 2,
        v = (centerV(a) + centerV(b)) / 2;
      const isArm = Math.abs(south) > 0.987 && Math.abs(v) > 6.3;
      const isEast = east > 0.3 && u > apseStart - 0.55;
      const isWest = east < -0.987 && u < -6;
      const double = isArm && !lower;
      const primary = lower ? (isEast ? 'brick' : 'rubble') : 'brick';
      let hole;
      if (double) hole = { width: 1.21, bottom: 5.8, spring: 6.73, twin: !!level };
      else if (isArm && lower) hole = { width: 0.53, bottom: 2.12, spring: 3.14, bars: level > 1 };
      else if (isEast && lower && f.length > 2.15)
        hole = { width: 0.77, bottom: 2.18, spring: 3.8, bars: !!level };
      else if (isWest && lower && f.length > 4)
        hole = { width: 1.42, bottom: 0.41, spring: 3.24, door: true };
      else if (isWest && !lower) hole = { width: 0.66, bottom: 5.45, spring: 6.32, bars: !!level };
      wall(out, f, y0, y1, primary === 'rubble' ? stone : brick, primary, hole, level);
      if (level) {
        brickBelt(out, f, 0.01, f.length - 0.01, y1 - 0.168, level);
        if (double) {
          archBand(out, f, f.length / 2, 5.6, 1.46, 6.73, 0.22, 0.068, level);
          if (level > 1) archBand(out, f, f.length / 2, 5.48, 1.79, 6.69, 0.21, 0.083, level);
          fbox(
            out,
            'stone',
            f,
            f.length / 2 - 0.78,
            f.length / 2 + 0.78,
            5.58,
            5.68,
            -0.025,
            0.094,
            chalk,
          );
        }
        if (lower && isEast && f.length > 1.12) {
          archBand(out, f, f.length / 2, 1.7, f.length * 0.3, 3.95, 0.115, 0.04, level);
          if (level > 1)
            archBand(out, f, f.length / 2, 1.59, f.length * 0.4, 3.88, 0.099, 0.054, level);
        }
        if (lower && primary === 'rubble') {
          for (const y of [1.35, 3.62, 4.78]) {
            if (!hole || y > hole.spring + hole.width / 2 + 0.11)
              course(out, f, 0.02, f.length - 0.02, y, 0.051, arch, 0.035);
          }
        }
        if (isWest && !lower) {
          archBand(out, f, f.length / 2, 5.24, 1.13, 6.52, 0.145, 0.057, level);
        }
      }
    }
  }
}

function ceramicFace(out, a, b, c, d, level) {
  const corners = [a, b, c, d];
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
  quad4(out, 'tile', ...(up ? corners : corners.toReversed()), tile);
  if (!level) return;
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]),
    count = Math.ceil(len / (level > 1 ? 0.36 : 0.71));
  const offset = (p, y) => [p[0], p[1] + y, p[2]];
  for (let i = 0; i < count; i++) {
    const l = i / count,
      h = (i + 0.47) / count,
      r = (i + 0.93) / count;
    const r1 = [
      offset(lerp(a, b, l), 0.013),
      offset(lerp(a, b, h), 0.038),
      offset(lerp(d, c, h), 0.038),
      offset(lerp(d, c, l), 0.014),
    ];
    const r2 = [
      offset(lerp(a, b, h), 0.038),
      offset(lerp(a, b, r), 0.013),
      offset(lerp(d, c, r), 0.014),
      offset(lerp(d, c, h), 0.038),
    ];
    const tone = tint(tile, (((i * 11) % 7) - 3) * 0.009);
    quad4(out, 'tile', ...(up ? r1 : r1.toReversed()), tone);
    quad4(out, 'tile', ...(up ? r2 : r2.toReversed()), tint(tone, -0.012));
  }
}

function mainRoofs(out, level) {
  tileRoof(out, [westCore, -0.29], [armMin + 0.065, -0.29], 10.8, lowerEave, 7.05, level, [
    true,
    false,
  ]);
  tileRoof(out, [armMax - 0.065, 0], [apseStart - 0.64, 0], 10.2, lowerEave, 6.47, level, [
    false,
    true,
  ]);
  tileRoof(out, [-6.55, -0.003], [9.18, -0.003], 4.425, upperEave, 8.75, level);
  tileRoof(out, [3.145, northArm], [3.145, southArm], armMax - armMin, upperEave, 8.9, level);
  if (level) {
    const f = wallFace(xz([westCore, -5.67]), xz([westCore, 5.08]));
    archBand(out, f, f.length / 2, 4.04, 1.36, 5.22, 0.16, 0.044, level);
    if (level > 1) archBand(out, f, f.length / 2, 4.02, 1.68, 5.19, 0.16, 0.063, level);
  }
  const apseJoin = [
    [apseStart - 0.83, -3.14],
    [apseStart - 0.24, -3.14],
    [apseStart - 0.24, 3.15],
    [apseStart - 0.83, 3.15],
  ];
  extrude(out, 'brick', ring(apseJoin), 5.32, 5.66, arch);
  const q = apse.map(([u, v]) => P(u + 0.17, 5.64, v * 1.065)),
    top = P(apseStart - 0.66, 6.46, 0);
  for (let i = 0; i + 1 < q.length; i++) {
    const a = q[i],
      b = q[i + 1];
    tri(out, 'tile', b, a, top, tint(tile, ((i % 3) - 1) * 0.028));
    const lo = [a[0], 5.37, a[2]],
      hi = [b[0], 5.37, b[2]];
    quad4(out, 'tile', hi, lo, a, b, rim);
    quad4(
      out,
      'tile',
      lo,
      hi,
      P(apse[i + 1][0] - 0.05, 5.4, apse[i + 1][1]),
      P(apse[i][0] - 0.05, 5.4, apse[i][1]),
      rim,
    );
  }
}

const porch = minU + 0.23;
const porchFace = porch + 2.51;
const porchNorth = minV + 0.24;
const porchSouth = maxV - 0.24;
const annexEnd = 2.67;

function porchDeck(out, level) {
  const f = wallFace(xz([porch, porchNorth]), xz([porch, porchSouth])),
    len = f.length;
  fbox(out, 'rubble', f, 0, len, -1.93, -0.45, -2.68, 0.11, base, { bottom: true });
  const entry = len * 0.53;
  for (const [i, y] of [-1.13, -0.91, -0.68, -0.45].entries()) {
    const half = 2.33 - i * 0.125,
      d = 0.72 - i * 0.182;
    fbox(out, 'stone', f, entry - half, entry + half, -1.65, y, -0.085, d, i % 2 ? stone : ivory, {
      bottom: true,
    });
  }
  for (const v of [porchNorth + 0.33, porchNorth + 5.69, porchNorth + 10.68, porchSouth - 0.29]) {
    const x = porch + 0.18,
      center = xz([x, v]);
    const shaft = level
      ? [
          [-0.45, 0.275, 0.275],
          [-0.33, 0.275, 0.275],
          [-0.28, 0.182, 0.182],
          [2.52, 0.151, 0.151],
          [2.61, 0.236, 0.236],
          [2.74, 0.245, 0.245],
        ]
      : [
          [-0.45, 0.2, 0.2],
          [2.74, 0.185, 0.185],
        ];
    lathe(out, 'stone', center, shaft, level > 1 ? 8 : 4, ivory, {
      capBottom: false,
      capTop: false,
    });
  }
}

function annex(out, level) {
  const s = porchSouth,
    n = porchNorth;
  const faces = [
    { a: [porchFace, n], b: [porchFace, s], door: true },
    { a: [porchFace, s], b: [annexEnd, s], door: true, quarter: true, dir: -1 },
    { a: [annexEnd - 0.55, n], b: [porchFace, n], quarter: true, dir: 1 },
    { a: [annexEnd, -5.24], b: [annexEnd, n] },
    { a: [annexEnd, s], b: [annexEnd, 5.08] },
  ];
  for (const face of faces) {
    const { a, b, door, quarter, dir } = face;
    const f = wallFace(xz(a), xz(b)),
      ph = quarter ? 0.71 : 1.41;
    if (quarter) {
      const mark = f.length - 3.78;
      const holeF = wallFace(xz(a), xz(lerp(a, b, mark / f.length)));
      wall(
        out,
        holeF,
        -1.62,
        2.99,
        stone,
        'rubble',
        level ? { width: 0.75, bottom: 1.38, spring: 2.42, bars: level > 1 } : undefined,
        level,
      );
      const remainder = wallFace(xz(lerp(a, b, mark / f.length)), xz(b));
      wall(
        out,
        remainder,
        -1.62,
        2.99,
        stone,
        'rubble',
        dir > 0 ? undefined : { width: 0.78, bottom: 0.25, spring: 1.98, door: true },
        level,
      );
      if (level > 1) {
        for (const u of [1.15, 5.81]) {
          if (u + 0.38 > f.length) continue;
          segment(out, 'wood', f, u - 0.38, u + 0.38, 1.37, 2.59, 0.018, timber);
          for (const x of [u - 0.25, u - 0.11, u + 0.014, u + 0.145, u + 0.27])
            fbox(out, 'metal', f, x - 0.012, x + 0.012, 1.37, 2.59, 0.025, 0.042, iron);
          for (const y of [1.67, 2.01, 2.33]) {
            fbox(out, 'metal', f, u - 0.38, u + 0.38, y - 0.013, y + 0.013, 0.025, 0.042, iron);
          }
        }
      }
    } else {
      wall(
        out,
        f,
        -1.53,
        2.99,
        stone,
        'rubble',
        door ? { width: ph, bottom: -0.44, spring: 1.97, door: true } : undefined,
        level,
      );
    }
    if (level && quarter) {
      course(out, f, 0, f.length, 0.19, 0.045, tint(brick, -0.068), 0.071);
      if (!door) course(out, f, 0, f.length, 1.03, 0.055, tint(brick, -0.061), 0.079);
    }
  }
  const p0 = P(porch - 0.11, 2.77, n - 0.12),
    p1 = P(porch - 0.11, 2.77, s + 0.12);
  const q0 = P(porchFace + 0.45, 4.28, n + 1.86),
    q1 = P(porchFace + 0.45, 4.28, s - 1.86);
  ceramicFace(out, p0, p1, q1, q0, level);
  ceramicFace(
    out,
    q0,
    q1,
    P(westCore + 0.06, 3.93, 5.057),
    P(westCore + 0.06, 3.93, -5.647),
    level,
  );
  ceramicFace(
    out,
    P(porch - 0.11, 2.77, s + 0.12),
    P(annexEnd + 0.12, 2.97, s + 0.12),
    P(annexEnd + 0.06, 4.29, 4.43),
    P(porchFace + 0.45, 4.28, s - 1.86),
    level,
  );
  ceramicFace(
    out,
    P(annexEnd - 0.45, 2.97, n - 0.12),
    P(porch - 0.11, 2.77, n - 0.12),
    P(porchFace + 0.45, 4.28, n + 1.86),
    P(annexEnd - 0.61, 4.29, -4.55),
    level,
  );
  // The inner slopes bind the low wings to the medieval stone body.
  ceramicFace(
    out,
    P(porchFace + 0.45, 4.28, s - 1.86),
    P(annexEnd + 0.06, 4.29, 4.43),
    P(annexEnd + 0.06, 4.02, 3.89),
    P(porchFace + 0.45, 4.02, 4.01),
    level === 3 ? 1 : 0,
  );
  ceramicFace(
    out,
    P(annexEnd - 0.61, 4.29, -4.55),
    P(porchFace + 0.45, 4.28, n + 1.86),
    P(porchFace + 0.45, 4.02, -4.58),
    P(annexEnd - 0.61, 4.02, -4.27),
    level === 3 ? 1 : 0,
  );
  tileRoof(out, [porch - 0.16, 0.1], [porchFace - 0.4, 0.1], 4.03, 2.83, 3.84, level, [
    true,
    false,
  ]);
}

function build(target, level) {
  const out = withFootprintCaps(target);
  mainMasonry(out, level);
  mainRoofs(out, level);
  porchDeck(out, level);
  annex(out, level);
  crownDrum(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
