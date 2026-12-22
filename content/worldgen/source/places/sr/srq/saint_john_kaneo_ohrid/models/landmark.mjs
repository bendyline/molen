import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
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
const stone = rgb('c7c2b6'),
  base = rgb('a69a89'),
  brick = rgb('b68467'),
  arch = rgb('b27c5f'),
  ivory = rgb('c8b393'),
  chalk = rgb('9c9986'),
  tile = rgb('9b6352'),
  rim = rgb('8b5746'),
  timber = rgb('49352a'),
  recess = rgb('584a3b'),
  iron = rgb('4e5252');
const tint = (color, variance) => color.map((c) => Math.max(0, Math.min(1, c + variance)));
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const lowerEave = 3.58;
const armEave = 4.94;
const armRidge = 5.91;
const barrel = 6.52;
const l = -2.56;
const r = 1.58;
const n = minV + 0.26;
const s = maxV - 0.22;
const w = minU + 0.15;
const axisV = -0.03;
const apse = [
  [apseStart - 0.26, -2.37],
  [maxU - 0.76, -2.08],
  [maxU - 0.07, -1.08],
  [maxU - 0.07, 1.01],
  [maxU - 0.68, 2.03],
  [apseStart - 0.3, 2.39],
];
const baseBody = [
  [w, -2.96],
  [l, -2.96],
  [l, n],
  [r, n],
  [r, -2.99],
  [apseStart - 0.14, -2.99],
  [apseStart - 0.26, -2.37],
  ...apse.slice(1, -1),
  [apseStart - 0.3, 2.39],
  [apseStart - 0.19, 2.92],
  [r, 2.92],
  [r, s],
  [l, s],
  [l, 2.92],
  [w, 2.92],
];
const upperBody = [
  [w + 0.27, -1.49],
  [l, -1.49],
  [l, n],
  [r, n],
  [r, -1.49],
  [apseStart - 0.08, -1.49],
  [apseStart - 0.08, 1.46],
  [r, 1.46],
  [r, s],
  [l, s],
  [l, 1.46],
  [w + 0.27, 1.46],
];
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
  const { width, bottom, spring, door, bars } = hole;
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
    if (bars) {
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

function masonryStories(out, level) {
  extrude(out, 'rubble', ring(baseBody), -0.75, 0.31, base, { top: false, bottom: true });
  for (const [body, y0, y1] of [
    [baseBody, 0.31, lowerEave],
    [upperBody, lowerEave, armEave],
  ]) {
    const outline = ring(body);
    for (const [i, a] of outline.entries()) {
      const b = outline[(i + 1) % outline.length];
      const f = wallFace(a, b);
      const eastness = f.normal[0] * axis[0] + f.normal[1] * axis[1];
      const southness = f.normal[0] * front[0] + f.normal[1] * front[1];
      const axial = Math.abs(southness) > 0.97;
      const v = a[0] * front[0] + a[1] * front[1];
      const u = a[0] * axis[0] + a[1] * axis[1];
      const gable = axial && Math.abs(v) > 3.7 && f.length > 3.7 && f.length < 4.4;
      let hole;
      if (body === baseBody && eastness < -0.98 && u < w + 0.18 && f.length > 5)
        hole = { width: 1.19, bottom: 0.32, spring: 2.09, door: true };
      else if (gable)
        hole =
          body === baseBody
            ? { width: 0.48, bottom: 1.07, spring: 2.27, bars: true }
            : { width: 0.52, bottom: 3.79, spring: 4.51, bars: true };
      else if (
        body === baseBody &&
        eastness > 0.36 &&
        u > apseStart - 0.31 &&
        f.length > 0.97 &&
        f.length < 2.4
      )
        hole = { width: f.length > 1.5 ? 0.55 : 0.36, bottom: 1.03, spring: 2.19, bars: level > 1 };
      const apseSide = eastness > 0.25 && u > apseStart - 0.31;
      const finish = body === upperBody || apseSide ? 'brick' : 'rubble';
      wall(out, f, y0, y1, finish === 'brick' ? brick : stone, finish, hole, level);
      if (level) {
        course(out, f, 0, f.length, y1 - 0.105, 0.05, arch, 0.058);
        if (level > 1) {
          if (body === baseBody) {
            for (const y of [0.43, 0.69, 2.93, 3.2]) course(out, f, 0, f.length, y, 0.037, arch);
            if (!hole)
              for (const y of [1.31, 1.68, 2.04, 2.41])
                course(out, f, 0, f.length, y, 0.027, tint(arch, -0.046), 0.027);
          }
          if (gable && body === upperBody)
            archBand(
              out,
              f,
              f.length / 2,
              3.65,
              Math.min(1.02, f.length * 0.29),
              4.19,
              0.11,
              0.06,
              level,
            );
          if (apseSide && hole)
            archBand(
              out,
              f,
              f.length / 2,
              0.98,
              Math.min(f.length * 0.39, 0.51),
              2.18,
              0.085,
              0.065,
              level,
            );
        }
      }
    }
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

function roofs(out, level) {
  tileRoof(out, [w, -0.04], [l + 0.06, -0.04], 5.92, lowerEave, 4.82, level, [true, false]);
  tileRoof(out, [r - 0.06, -0.04], [apseStart - 0.1, -0.04], 5.9, lowerEave, 4.82, level, [
    false,
    true,
  ]);
  tileRoof(out, [w + 0.27, axisV], [apseStart - 0.08, axisV], 2.98, armEave, armRidge, level, [
    true,
    true,
  ]);
  tileRoof(out, [crown[0], n], [crown[0], s], r - l, armEave, armRidge + 0.1, level, [true, true]);
  const cap = [apse[0], ...apse.slice(1, -1), apse.at(-1)];
  const center = P(apseStart - 0.38, 5.3, 0.026);
  for (const [i, [u, v]] of cap.entries()) {
    if (i + 1 === cap.length) break;
    const [b, c] = cap[i + 1];
    const p = P(u + 0.135, 3.77, v * 1.055),
      q = P(b + 0.135, 3.77, c * 1.055);
    const points = [p, q, center];
    const orientation = (q[2] - p[2]) * (center[0] - p[0]) - (q[0] - p[0]) * (center[2] - p[2]);
    tri(
      out,
      'tile',
      ...(orientation > 0 ? points : points.toReversed()),
      tint(tile, ((i % 3) - 1) * 0.037),
    );
    quad4(out, 'brick', q, p, [p[0], 3.56, p[2]], [q[0], 3.56, q[2]], rim);
  }
  const right = xz([maxU - 0.07, 0]);
  const f = wallFace([right[0] + 0.065, right[1] + 1.05], [right[0] + 0.065, right[1] - 1.09]);
  for (const y of [3.65, 3.735]) course(out, f, 0, f.length, y, 0.036, arch, 0.023);
}

function octagon(radius) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (-(i + 0.5) * Math.PI) / 4;
    return [crown[0] + Math.cos(a) * radius, crown[1] + Math.sin(a) * radius];
  });
}

function crownDrum(out, level) {
  const baseR = 1.96,
    r = 1.82,
    spring = 8.55,
    eave = 9.11,
    body = octagon(r),
    cap = octagon(r + 0.135),
    curb = octagon(baseR + 0.05);
  extrude(out, 'brick', ring(curb), 5.28, barrel, brick, { top: true });
  extrude(out, 'stone', ring(octagon(baseR)), barrel - 0.085, barrel + 0.09, chalk);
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
      i % 2 === 0 ? { width: 0.4, bottom: 7.06, spring: 7.88, bars: true } : undefined,
      level,
    );
    tri(out, 'brick', f.P(0, eave), f.P(f.length, eave), f.P(mid, 9.63), brick);
    if (level) {
      archBand(out, f, mid, 6.84, f.length * 0.36, 7.99, 0.09, 0.05, level);
      if (level > 1) archBand(out, f, mid, 6.73, f.length * 0.422, 8.1, 0.074, 0.04, level);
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
  const top = P(crown[0], 10.65, crown[1]);
  for (const [i, [u, v]] of cap.entries()) {
    const [a, b] = cap[(i + 1) % 8];
    const left = P(u, eave, v),
      right = P(a, eave, b),
      peak = P((u + a) / 2, 9.675, (v + b) / 2);
    tri(out, 'tile', left, peak, top, tint(tile, i % 2 ? 0.02 : -0.028));
    tri(out, 'tile', peak, right, top, tint(tile, i % 2 ? -0.019 : 0.012));
    const edge = wallFace(xz([u, v]), xz([a, b]));
    const eaveEdge = [
      edge.P(0, eave - 0.125),
      edge.P(edge.length / 2, 9.57),
      edge.P(edge.length, eave - 0.125),
    ];
    const inset = (p) => {
      const c = P(crown[0], p[1], crown[1]);
      return lerp(p, c, 0.084);
    };
    const roofline = [left, peak, right];
    for (let j = 0; j < 2; j++) {
      const a = eaveEdge[j],
        b = eaveEdge[j + 1],
        c = roofline[j],
        d = roofline[j + 1];
      quad4(out, 'tile', a, b, d, c, rim);
      quad4(out, 'tile', b, a, inset(a), inset(b), rim);
      if (level < 2) continue;
      const step = level === 3 ? 9 : 5;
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
    for (const h of [6.43, 6.51])
      extrude(out, 'brick', ring(octagon(2.01)), h, h + 0.023, tint(arch, 0.02));
  }
  const [x, z] = xz(crown),
    f = wallFace([x - 0.37, z], [x + 0.37, z]);
  fbox(out, 'metal', f, 0.336, 0.404, 10.56, crossTop, -0.04, 0.04, iron, { bottom: true });
  fbox(out, 'metal', f, 0.13, 0.61, crossTop - 0.19, crossTop - 0.12, -0.042, 0.042, iron, {
    bottom: true,
  });
}

function doorLanding(out, level) {
  if (!level) return;
  const f = wallFace(xz([w, -0.94]), xz([w, 0.95]));
  for (const [d, y] of [
    [0.42, 0.08],
    [0.29, 0.167],
    [0.15, 0.25],
  ])
    fbox(out, 'stone', f, 0, f.length, -0.073, y, -0.03, d, ivory, { bottom: true });
}

function build(target, level) {
  const out = withFootprintCaps(target);
  masonryStories(out, level);
  roofs(out, level);
  crownDrum(out, level);
  doorLanding(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
