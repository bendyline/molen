import {
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  seamRoof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.64, metallic: 0.17 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.37 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.47, metallic: 0.38 },
};

const buff = rgb('bea077');
const brown = rgb('a99377');
const dressing = rgb('cbb49a');
const sage = rgb('a5a086');
const fadedRed = rgb('b8997d');
const plinth = rgb('b0a48d');
const silverRoof = rgb('9baab0');
const grayRoof = rgb('758b92');
const glass = rgb('495861');
const door = rgb('67543e');
const gold = rgb('d2ab61');
const { east, south } = site.axes;
const p = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const [e, , n] = p(x, 0, z);
  return [e, n];
};
const side = (x0, x1, z, sign) =>
  sign > 0 ? wallFace(xz(x0, z), xz(x1, z)) : wallFace(xz(x1, z), xz(x0, z));
const end = (z0, z1, x, sign) =>
  sign > 0 ? wallFace(xz(x, z1), xz(x, z0)) : wallFace(xz(x, z0), xz(x, z1));
const lerp = (a, b, t) => a + (b - a) * t;
const tone = (i, j = 0) => 0.88 + ((i * 23 + j * 11 + 59) % 28) / 100;
const shade = (c, t) => c.map((x) => Math.min(0.96, x * t));
const [towerX, towerZ] = site.cupolaControl.localCenter;
const arch = (u, y, width, height, kind = 'blind') => ({ u, y, width, height, kind });
const face = (out, slot, F, a, b, y0, y1, d, col) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), col);

function raised(out, slot, F, u0, u1, y0, y1, d0, d1, col) {
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, col);
}

function courses(out, F, u0, u1, y0, y1, depth, level, seed, col = buff) {
  if (u1 - u0 < 0.018 || y1 - y0 < 0.018) return;
  const rows = level < 2 ? 1 : Math.ceil((y1 - y0) / (level === 2 ? 1.62 : 0.91));
  const columns = level < 2 ? 1 : Math.ceil((u1 - u0) / (level === 2 ? 2.44 : 1.55));
  for (let j = 0; j < rows; j++) {
    const a = lerp(y0, y1, j / rows),
      b = lerp(y0, y1, (j + 1) / rows);
    const inset = j % 2 ? 0.18 : -0.19;
    for (let i = 0; i < columns; i++) {
      const l = i === 0 ? u0 : lerp(u0, u1, (i + inset) / columns);
      const r = i === columns - 1 ? u1 : lerp(u0, u1, (i + 1 + inset) / columns);
      face(out, 'ashlar', F, l, r, a, b, depth, shade(col, tone(i + seed, j)));
      if (level === 3 && r - l > 0.18 && b - a > 0.18)
        face(
          out,
          'ashlar',
          F,
          l + 0.012,
          r - 0.012,
          a + 0.011,
          b - 0.011,
          depth + 0.014,
          shade(col, tone(i + seed, j) * 1.055),
        );
    }
  }
}

function archBorder(out, F, u, spring, path, depth, thickness, col, level) {
  const P = ([x, y], size, d) => F.P(u + x * size, spring + y * size, d);
  const half = Math.abs(path[0][0]);
  const scale = 1 + thickness / half;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'trim',
      P(a, 1, depth),
      P(b, 1, depth),
      P(b, scale, depth + 0.04),
      P(a, scale, depth + 0.04),
      shade(col, level > 1 ? tone(i, 2) : 1),
    );
  }
}

function opening(out, F, o, level, col) {
  const { u, y, width, height, kind } = o;
  const r = width / 2;
  const a = u - r,
    b = u + r;
  const spring = y + height - r;
  const aperture = roundArch(r, level === 3 ? 12 : level === 2 ? 8 : level === 1 ? 4 : 5);
  const depth = kind === 'through' ? 4.41 : kind === 'blind' || kind === 'carved' ? 0.71 : 0.5;
  const isSolid = kind === 'blind' || kind === 'carved';
  const at = ([x, v], d = 0) => F.P(u + x, spring + v, d);
  if (kind !== 'through') {
    const back = [
      F.P(a, y, -depth),
      F.P(b, y, -depth),
      ...aperture.toReversed().map((e) => at(e, -depth)),
    ];
    fan(
      out,
      isSolid ? 'ashlar' : kind === 'door' ? 'timber' : 'glass',
      back,
      isSolid ? shade(col, 0.84) : kind === 'door' ? door : glass,
    );
  }
  for (let i = 1; i < aperture.length; i++) {
    const l = aperture[i - 1],
      r = aperture[i];
    const roof = y + height + 0.019;
    quad4(
      out,
      'ashlar',
      at(l),
      at(r),
      F.P(u + r[0], roof),
      F.P(u + l[0], roof),
      shade(col, tone(i, 3)),
    );
    quad4(out, 'trim', at(l, -depth), at(r, -depth), at(r), at(l), brown);
  }
  quad4(out, 'trim', F.P(a, y), F.P(a, y, -depth), F.P(a, spring, -depth), F.P(a, spring), brown);
  quad4(out, 'trim', F.P(b, y, -depth), F.P(b, y), F.P(b, spring), F.P(b, spring, -depth), brown);
  quad4(out, 'trim', F.P(a, y), F.P(b, y), F.P(b, y, -depth), F.P(a, y, -depth), dressing);
  if (level < 1) return;

  const t = kind === 'through' ? 0.39 : kind === 'carved' ? 0.31 : kind === 'blind' ? 0.21 : 0.12;
  if (level > 1 || kind !== 'window')
    archBorder(out, F, u, spring, aperture, 0.057, t, dressing, level);
  if (level === 1) return;
  for (const x of [a - t, b])
    raised(out, 'trim', F, x, x + t, y - 0.03, spring + 0.085, -0.01, 0.093, dressing);
  if (level >= 2) {
    archBorder(out, F, u, spring, aperture, 0.102, t * 0.43, shade(dressing, 1.06), level);
    if (!isSolid && kind === 'window') {
      raised(out, 'trim', F, u - r - 0.08, u + r + 0.08, y - 0.08, y + 0.03, -0.04, 0.1, dressing);
      if (level === 3)
        for (let h = y + 0.39; h < spring; h += 0.58)
          face(
            out,
            'glass',
            F,
            u - r + 0.04,
            u + r - 0.04,
            h,
            h + 0.034,
            -depth + 0.019,
            shade(glass, 1.32),
          );
    }
  }
}

function wall(out, F, bottom, top, openings, level, seed, col = buff) {
  // Different heights can share a strip, such as the door below a gable window.
  const cuts = [
    ...new Set([
      0,
      F.length,
      ...openings.flatMap(({ u, width }) => [u - width / 2, u + width / 2]),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const stencil = openings
      .filter((o) => o.u - o.width / 2 < b - 0.001 && o.u + o.width / 2 > a + 0.001)
      .sort((l, r) => l.y - r.y);
    let floor = bottom;
    for (const o of stencil) {
      courses(out, F, a, b, floor, o.y, 0, level, seed + i, col);
      floor = o.y + o.height + 0.019;
    }
    courses(out, F, a, b, floor, top, 0, level, seed + i, col);
  }
  for (const o of openings) opening(out, F, o, level, col);
}

function gableFace(out, F, l, r, eave, ridge, level) {
  const mid = (l + r) / 2;
  tri(out, 'ashlar', F.P(l, eave), F.P(r, eave), F.P(mid, ridge), buff);
  if (level === 0) return;
  for (const [a, b, y0, y1] of [
    [l, mid, eave, ridge],
    [mid, r, ridge, eave],
  ]) {
    quad4(
      out,
      'trim',
      F.P(a, y0 - 0.26, 0.16),
      F.P(b, y1 - 0.26, 0.16),
      F.P(b, y1, 0.21),
      F.P(a, y0, 0.21),
      dressing,
    );
    if (level >= 2)
      quad4(
        out,
        'trim',
        F.P(a, y0 - 0.54, 0.08),
        F.P(b, y1 - 0.54, 0.08),
        F.P(b, y1 - 0.38, 0.1),
        F.P(a, y0 - 0.38, 0.1),
        shade(sage, 0.9),
      );
  }
}

function topQuad(out, a, b, c, d, col) {
  const n = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
  if (n < 0) quad4(out, 'seamRoof', a, b, c, d, col);
  else quad4(out, 'seamRoof', d, c, b, a, col);
}

function roofPanel(out, a, b, c, d, level, seed) {
  topQuad(out, a, b, c, d, shade(silverRoof, tone(seed, 4)));
  if (level < 2) return;
  const count = Math.min(
    40,
    Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (level === 2 ? 1.22 : 0.7))),
  );
  const at = (from, to, t) => from.map((x, i) => lerp(x, to[i], t) + (i === 1 ? 0.075 : 0));
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count,
      w = 0.075 / count;
    topQuad(
      out,
      at(a, b, u - w),
      at(a, b, u + w),
      at(d, c, u + w),
      at(d, c, u - w),
      shade(i % 3 === 0 ? grayRoof : silverRoof, tone(i, seed)),
    );
  }
}

const west = -11.4,
  eastEnd = 15.77,
  north = -12.91,
  southEnd = 15.32;
const axisN = -5.65,
  axisS = 6.37,
  axisEave = 16.54,
  axisRidge = 20.45;
const leftArm = -5.37,
  rightArm = 6.83,
  farSouth = 10.39;

function roofAlong(out, x0, x1, z0, z1, eave, ridge, level, seed) {
  const mid = (z0 + z1) / 2;
  for (const [z, s] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const F = side(x0, x1, z, s);
    raised(out, 'trim', F, 0, F.length, eave - 0.22, eave - 0.045, -0.045, 0.17, dressing);
    roofPanel(
      out,
      p(x0 - 0.16, eave, z + s * 0.2),
      p(x1 + 0.16, eave, z + s * 0.2),
      p(x1 + 0.16, ridge, mid),
      p(x0 - 0.16, ridge, mid),
      level,
      seed + s,
    );
  }
}
function roofCross(out, z0, z1, level) {
  const mid = (leftArm + rightArm) / 2;
  for (const [x, s] of [
    [leftArm, -1],
    [rightArm, 1],
  ]) {
    roofPanel(
      out,
      p(x + s * 0.21, 16.32, z0 - 0.18),
      p(x + s * 0.21, 16.32, z1 + 0.18),
      p(mid, 20.38, z1 + 0.18),
      p(mid, 20.38, z0 - 0.18),
      level,
      13 + s,
    );
    const F = end(z0, z1, x, s);
    raised(out, 'trim', F, 0, F.length, 16.18, 16.32, -0.06, 0.17, dressing);
  }
}

function insideCarvings(out, F, center, from, to, level) {
  const height = to - from,
    d = -0.625;
  const w = 0.81;
  for (const [offset, lowerBy] of [
    [-1.7, 1.12],
    [0, 0],
    [1.7, 1.12],
  ]) {
    const c = center + offset;
    const top = to - lowerBy,
      base = from + 0.23;
    raised(
      out,
      'ashlar',
      F,
      c - w,
      c + w,
      from,
      top,
      d - 0.07,
      d + 0.03,
      offset === 0 ? fadedRed : sage,
    );
    face(out, 'glass', F, c - 0.205, c + 0.205, base + 0.23, top - 0.43, d + 0.041, glass);
    const openingRing = roundArch(0.34, 8);
    archBorder(out, F, c, top - 0.44, openingRing, d + 0.09, 0.15, dressing, level);
    for (const s of [-1, 1]) {
      const x = c + s * 0.48;
      raised(out, 'trim', F, x - 0.095, x + 0.095, base, top - 0.44, d - 0.027, d + 0.12, dressing);
    }
    if (level === 3) {
      const n = 9;
      for (let j = 0; j < n; j++) {
        const y = from + 0.42 + ((height - lowerBy - 0.66) * j) / n;
        const w = 0.13;
        for (const s of [-1, 1]) {
          const x = c + s * 0.63;
          quad4(
            out,
            'trim',
            F.P(x, y - w, d + 0.11),
            F.P(x + w, y, d + 0.13),
            F.P(x, y + w, d + 0.11),
            F.P(x - w, y, d + 0.13),
            shade(dressing, tone(j, 3)),
          );
        }
      }
    }
  }
  const fanHeight = to + 0.18;
  archBorder(
    out,
    F,
    center,
    fanHeight,
    roundArch(1.78, level === 3 ? 14 : 8),
    d + 0.158,
    0.2,
    dressing,
    level,
  );
  for (const [u, y, r] of [
    [center - 1.17, fanHeight + 0.44, 0.38],
    [center, fanHeight + 0.85, 0.48],
    [center + 1.17, fanHeight + 0.44, 0.38],
  ]) {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        b = ((i + 1) * Math.PI) / 5;
      tri(
        out,
        'trim',
        F.P(u, y, d + 0.178),
        F.P(u + r * Math.cos(a), y + r * Math.sin(a), d + 0.115),
        F.P(u + r * Math.cos(b), y + r * Math.sin(b), d + 0.115),
        shade(dressing, tone(i, 6)),
      );
    }
  }
}

function body(out, level) {
  // Nave clerestory, complete south annex and the outer aisle join into the mapped stepped plan.
  for (const [z, s] of [
    [axisN, -1],
    [axisS, 1],
  ]) {
    for (const [x0, x1, base] of [
      [west, leftArm, 13.11],
      [rightArm, eastEnd, 13.68],
    ]) {
      const F = side(x0, x1, z, s);
      const win = level >= 2 ? [arch(F.length * 0.5, base + 0.31, 0.53, 1.97, 'window')] : [];
      wall(out, F, base, axisEave, win, level, 5);
    }
  }

  const aisles = [
    { z: north, sign: -1, start: west, finish: 10.51, inner: axisN, low: 8.96, high: 13.11 },
    { z: farSouth, sign: 1, start: -12.33, finish: 10.37, inner: axisS, low: 8.98, high: 13.68 },
  ];
  for (const { z, sign, start, finish, inner, low, high } of aisles) {
    for (const [x0, x1] of [
      [start, leftArm],
      [rightArm, finish],
    ]) {
      const F = side(x0, x1, z, sign);
      const arches =
        level >= 1
          ? [
              arch(F.length * 0.26, 1.14, F.length * 0.39, 6.9, 'blind'),
              arch(F.length * 0.73, 1.11, F.length * 0.37, 6.6, 'blind'),
            ]
          : [];
      wall(out, F, 0, low, arches, level, 11);
      roofPanel(
        out,
        p(x0 - 0.15, low, z + sign * 0.19),
        p(x1 + 0.15, low, z + sign * 0.19),
        p(x1 + 0.15, high, inner),
        p(x0 - 0.15, high, inner),
        level,
        11,
      );
    }
    const G = side(leftArm, rightArm, z, sign),
      u = G.length / 2;
    const frames = level >= 1 ? [arch(u, 3.51, 7.0, 11.11, 'carved')] : [];
    if (level >= 2)
      frames.push(
        arch(u - 4.66, 5.55, 1.38, 6.78, 'blind'),
        arch(u + 4.72, 5.55, 1.38, 6.78, 'blind'),
      );
    wall(out, G, 0, 16.32, frames, level, 15);
    gableFace(out, G, 0, G.length, 16.32, 20.38, level);
    if (level >= 2) insideCarvings(out, G, u, 5.15, 12.01, level);
    for (const [e, s] of [
      [leftArm, -1],
      [rightArm, 1],
    ]) {
      const [l, r] = [z, inner].sort((a, b) => a - b);
      const F = end(l, r, e, s);
      courses(out, F, 0, F.length, 8.78, 16.32, 0, level, 6);
    }
  }

  roofAlong(out, west, eastEnd, axisN, axisS, axisEave, axisRidge, level, 22);
  roofCross(out, north, farSouth, level);
}

function panels(out, level) {
  const F = end(axisN, axisS, eastEnd, 1);
  const u = F.length / 2;
  const composed =
    level >= 1
      ? [
          arch(u, 2.0, 3.94, 13.38, 'carved'),
          arch(u - 3.78, 0.52, 2.93, 12.11, 'blind'),
          arch(u + 3.78, 0.52, 2.93, 12.11, 'blind'),
        ]
      : [];
  wall(out, F, 0, axisEave, composed, level, 28);
  gableFace(out, F, 0, F.length, axisEave, axisRidge, level);
  if (level >= 2) {
    const d = -0.655;
    raised(out, 'trim', F, u - 0.57, u + 0.57, 4.03, 7.58, d - 0.065, d + 0.053, dressing);
    face(out, 'glass', F, u - 0.145, u + 0.145, 4.32, 7.289, d + 0.062, glass);
    archBorder(out, F, u, 7.23, roundArch(0.3, 7), d + 0.09, 0.116, dressing, level);
  }
  for (const [z0, z1, sign] of [
    [-7.87, axisN, -1],
    [axisS, farSouth, 1],
  ]) {
    const front = end(z0, z1, eastEnd, 1),
      l = front.length;
    const levelTop = 10.42;
    const projection = sign > 0 ? 10.37 : 10.51;
    wall(
      out,
      front,
      0,
      levelTop,
      level >= 1 ? [arch(l / 2, 1.0, l * 0.77, 7.84, 'blind')] : [],
      level,
      24,
    );
    const outerZ = sign > 0 ? z1 : z0,
      insideZ = sign > 0 ? z0 : z1;
    const innerHeight = 13.68;
    const rising = sign > 0 ? l : 0;
    tri(
      out,
      'ashlar',
      front.P(0, levelTop),
      front.P(l, levelTop),
      front.P(rising, innerHeight),
      buff,
    );
    const sideWall = side(projection, eastEnd, outerZ, sign);
    wall(out, sideWall, 0, levelTop, [], level, 7);
    roofPanel(
      out,
      p(projection - 0.075, levelTop, outerZ + 0.17 * sign),
      p(eastEnd + 0.19, levelTop, outerZ + 0.17 * sign),
      p(eastEnd + 0.19, innerHeight, insideZ),
      p(projection - 0.075, innerHeight, insideZ),
      level,
      7,
    );
    const [a, b] = [outerZ, sign > 0 ? southEnd : north].sort((a, b) => a - b);
    const wing = end(a, b, projection, 1);
    if (sign < 0) {
      wall(
        out,
        wing,
        0,
        8.96,
        level >= 2 ? [arch(wing.length * 0.54, 2.15, 0.45, 2.39, 'window')] : [],
        level,
        12,
      );
      const above = side(projection, eastEnd, outerZ, -1);
      raised(out, 'trim', above, 0, above.length, levelTop - 0.19, levelTop, -0.04, 0.17, dressing);
      const oldWing = end(north, outerZ, projection, 1);
      tri(
        out,
        'ashlar',
        oldWing.P(0, 8.96),
        oldWing.P(oldWing.length, 8.96),
        oldWing.P(0, 12.07),
        buff,
      );
    }
  }
  const rear = end(axisN, axisS, west, -1),
    c = rear.length / 2;
  const windows =
    level >= 1 ? [arch(c, 0.2, 2.95, 4.4, 'door'), arch(c, 9.01, 0.65, 3.4, 'window')] : [];
  wall(out, rear, 0, axisEave, windows, level, 30);
  gableFace(out, rear, 0, rear.length, axisEave, axisRidge, level);
  for (const [x, l, r, slopedAt] of [
    [west, north, axisN, 1],
    [-12.33, axisS, farSouth, 0],
  ]) {
    const F = end(l, r, x, -1);
    wall(
      out,
      F,
      0,
      8.98,
      level >= 1 ? [arch(F.length * 0.49, 1.36, F.length * 0.7, 5.64, 'blind')] : [],
      level,
      31,
    );
    tri(out, 'ashlar', F.P(0, 8.98), F.P(F.length, 8.98), F.P(slopedAt * F.length, 13.13), buff);
  }
  const returnWall = side(-12.33, west, axisS, -1);
  wall(out, returnWall, 0, 13.68, [], level, 34);
}

function southChapel(out, level) {
  const x0 = -12.33,
    x1 = 10.37,
    z0 = farSouth,
    z1 = southEnd;
  const H = 6.34,
    top = 8.55;
  const F = side(x0, x1, z1, 1);
  const c = F.length * 0.36;
  const doors = level >= 1 ? [arch(c, 0.17, 1.64, 3.69, 'door')] : [];
  if (level >= 2)
    doors.push(
      arch(F.length * 0.64, 2.15, 0.51, 2.72, 'window'),
      arch(F.length * 0.84, 2.11, 0.51, 2.72, 'window'),
    );
  wall(out, F, 0, H, doors, level, 11);
  raised(out, 'trim', F, 0, F.length, H - 0.24, H + 0.034, -0.03, 0.16, dressing);
  roofPanel(
    out,
    p(x0 - 0.14, H, z1 + 0.2),
    p(x1 + 0.14, H, z1 + 0.2),
    p(x1 + 0.14, top, z0),
    p(x0 - 0.14, top, z0),
    level,
    12,
  );
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const F = end(z0, z1, x, s);
    wall(
      out,
      F,
      0,
      H,
      level >= 1 ? [arch(F.length * 0.53, 1.3, 0.43, 2.74, 'window')] : [],
      level,
      5,
    );
    tri(out, 'ashlar', F.P(0, H), F.P(F.length, H), F.P(s > 0 ? F.length : 0, top), buff);
  }
}

function narthex(out, level) {
  const x0 = -15.84,
    x1 = west,
    z0 = -3.36,
    z1 = 3.14,
    mid = (z0 + z1) / 2;
  const H = 5.88,
    ridge = 7.86;
  const F = end(z0, z1, x0, -1);
  const aperture = arch(F.length / 2, 0.2, 3.47, 4.61, 'through');
  wall(out, F, 0, H, [aperture], level, 10);
  gableFace(out, F, 0, F.length, H, ridge, level);
  for (const [z, s] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const V = side(x0, x1, z, s);
    wall(out, V, 0, H, [], level, 3);
    roofPanel(
      out,
      p(x0 - 0.22, H, z + s * 0.18),
      p(x1 + 0.091, H, z + s * 0.18),
      p(x1 + 0.091, ridge, mid),
      p(x0 - 0.22, ridge, mid),
      level,
      6,
    );
  }
  raised(out, 'trim', F, 0.19, F.length - 0.19, -0.34, 0.17, -4.38, 0.54, dressing);
  raised(out, 'trim', F, 0.1, F.length - 0.1, -0.57, -0.33, -0.016, 0.83, plinth);
}

function foundation(out) {
  const ring = site.mappedAxesOutline;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(xz(...b), xz(...a));
    raised(out, 'trim', F, -0.015, F.length + 0.015, -4.4, -0.27, -0.12, 0.1, plinth);
    raised(out, 'trim', F, -0.025, F.length + 0.025, -0.27, 0.15, -0.08, 0.22, dressing);
  }
}

const tau = 2 * Math.PI,
  faces = 14;
const drumRing = (r) =>
  Array.from({ length: faces }, (_, i) => {
    const a = ((i + 0.45) * tau) / faces;
    return [towerX + r * Math.cos(a), towerZ + r * Math.sin(a)];
  });
function cupola(out, level) {
  const radius = site.cupolaControl.meanRadius;
  const bottom = 17.28,
    archesTop = 24.74,
    cornice = 25.86;
  for (const s of [-1, 1]) {
    const F = end(towerZ - 5.6, towerZ + 5.6, towerX + s * 5.73, s);
    const V = side(towerX - 5.73, towerX + 5.73, towerZ + s * 5.6, s);
    courses(out, F, 0, F.length, 16.04, 17.55, 0, level, 4, dressing);
    courses(out, V, 0, V.length, 16.04, 17.55, 0, level, 5, dressing);
    raised(out, 'trim', F, 0, F.length, 17.36, 17.6, -0.04, 0.2, dressing);
    raised(out, 'trim', V, 0, V.length, 17.36, 17.6, -0.04, 0.2, dressing);
    roofPanel(
      out,
      p(towerX - 5.95, 17.6, towerZ + s * 5.82),
      p(towerX + 5.95, 17.6, towerZ + s * 5.82),
      p(towerX + 5.2, 18.56, towerZ + s * 3.89),
      p(towerX - 5.2, 18.56, towerZ + s * 3.89),
      level,
      5,
    );
  }
  const skirt = drumRing(radius);
  for (let i = 0; i < skirt.length; i++) {
    const a = skirt[i],
      b = skirt[(i + 1) % faces],
      F = wallFace(xz(...b), xz(...a));
    const w = F.length / 2;
    const cut = level >= 1 ? [arch(w, 18.83, 0.54, 4.9, 'window')] : [];
    wall(out, F, bottom, archesTop, cut, level, 31 + i);
    courses(out, F, 0, F.length, archesTop, cornice, 0, level, 14 + i);
    if (level >= 2) {
      archBorder(out, F, w, 23.37, roundArch(0.55, 8), 0.09, 0.188, dressing, level);
      for (const s of [-1, 1]) {
        const x = w + s * 0.64;
        raised(out, 'trim', F, x - 0.09, x + 0.09, 18.59, 23.33, -0.03, 0.1, dressing);
      }
    }
    for (const [lower, upper, outset] of [
      [17.56, 17.77, 0.16],
      [18.29, 18.48, 0.15],
      [24.58, 24.73, 0.1],
      [25.39, 25.59, 0.18],
      [25.59, 25.86, 0.27],
    ])
      if (level >= 1 || lower > 25.4)
        raised(out, 'trim', F, -0.025, F.length + 0.025, lower, upper, -0.04, outset, dressing);
  }
  const cone =
    level < 2
      ? [
          [radius + 0.28, cornice],
          [0.13, 30.46],
        ]
      : [
          [radius + 0.28, cornice],
          [radius - 0.11, 26.18],
          [3.75, 27.32],
          [2.15, 28.79],
          [0.13, 30.46],
        ];
  const rings = cone.map(([r, y]) => drumRing(r).map(([x, z]) => p(x, y, z)));
  for (let n = 1; n < rings.length; n++)
    for (let i = 0; i < faces; i++) {
      const j = (i + 1) % faces;
      roofPanel(out, rings[n - 1][j], rings[n - 1][i], rings[n][i], rings[n][j], level, 18 + i);
    }
  if (level >= 2)
    lathe(
      out,
      'gold',
      xz(towerX, towerZ),
      [
        [30.4, 0.13, 0.13],
        [30.51, 0.19, 0.19],
        [30.65, 0.13, 0.13],
      ],
      10,
      gold,
    );
  const F = side(towerX - 0.65, towerX + 0.65, towerZ, 1);
  raised(out, 'gold', F, 0.617, 0.688, 30.45, 31.51, -0.033, 0.036, gold);
  raised(out, 'gold', F, 0.25, 1.06, 31.13, 31.22, -0.034, 0.036, gold);
}

function build(out, level) {
  foundation(out);
  body(out, level);
  panels(out, level);
  southChapel(out, level);
  narthex(out, level);
  cupola(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
