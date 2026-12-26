import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  seat: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  paver: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  grit: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.89, metallic: 0.15 },
};
const { axis, front, outlineUV, arcProfile, grade, stairs } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (poly) => outwardRing(poly.map(xz));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const a0 = arcProfile[0].a,
  a1 = arcProfile.at(-1).a;
const floor = (u, v) => 0.57 - 0.031 * u + 0.019 * v;
const seatLow = 15.82,
  seatHigh = 26.49,
  outerWalk = 28.17;
const limestone = rgb('b7a98f'),
  rind = rgb('9c9079'),
  ashlar = rgb('c0b39a'),
  wall = rgb('9d927d'),
  mortar = rgb('8b8067'),
  dust = rgb('a39979'),
  soil = rgb('8d8568'),
  timber = rgb('827363'),
  metal = rgb('41484a');
const tint = (c, t) => c.map((x) => clamp(x + t, 0, 1));
const uv = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
const p = (a, r, y) => P(uv(a, r)[0], y, uv(a, r)[1]);

function rim(a) {
  const n = arcProfile.findIndex((q) => q.a >= a);
  if (n === 0) return arcProfile[0];
  if (n < 0) return arcProfile.at(-1);
  const prev = arcProfile[n - 1],
    next = arcProfile[n],
    t = (a - prev.a) / (next.a - prev.a);
  const corner = (q) => uv(q.a, q.r),
    A = corner(prev),
    B = corner(next),
    D = uv(a, 1);
  const r = (A[0] * B[1] - A[1] * B[0]) / (D[0] * (B[1] - A[1]) - D[1] * (B[0] - A[0]));
  return { r, grade: lerp(prev.grade, next.grade, t) };
}
const lowerY = (a) => 1.4 - 0.04 * Math.sin(a) * seatLow;
const upperY = (a) => clamp(rim(a).grade - 0.065, lowerY(a) + 1.87, lowerY(a) + 4.59);
const topY = (a, f) => lerp(lowerY(a), upperY(a), f);
const up = (out, slot, a, b, c, d, color) => {
  const normal = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  quad4(out, slot, ...(normal > 0 ? [a, b, c, d] : [d, c, b, a]), color);
};
function planeBand(out, slot, a, b, ri, ro, ya, yb, YC, YD, color) {
  up(out, slot, p(a, ri, ya), p(b, ri, yb), p(b, ro, YD), p(a, ro, YC), color);
}
function inward(out, slot, a, b, r, low, high, c) {
  quad4(out, slot, p(a, r, low(a)), p(b, r, low(b)), p(b, r, high(b)), p(a, r, high(a)), c);
}
function segments(level, extra) {
  const count = [12, 22, 48, 62][level],
    center = [0.034, 0.035, 0.038, 0.037][level];
  const corners = [
    ...Array.from({ length: count + 1 }, (_, i) => lerp(a0, a1, i / count)),
    ...stairs.flatMap((x) => [x - center, x + center]),
    ...extra,
  ].sort((a, b) => a - b);
  return corners.filter((n, i) => i === 0 || n - corners[i - 1] > 0.00012);
}

function bowl(out, level) {
  const edges = segments(level, []),
    rows = level === 0 ? 4 : 10;
  for (let k = 0; k + 1 < edges.length; k++) {
    const a = edges[k],
      b = edges[k + 1],
      mid = (a + b) / 2;
    const channel = stairs.some((s) => Math.abs(s - mid) < [0.034, 0.035, 0.038, 0.037][level]);
    const count = channel ? rows * 2 : rows;
    const tone = tint(limestone, level > 1 ? (((k * 17 + 4) % 9) - 4) * 0.018 : 0);
    const lo = (a) => floor(...uv(a, 14.13));
    inward(out, 'rubble', a, b, 14.13, lo, lowerY, tint(wall, -0.044));
    planeBand(
      out,
      'paver',
      a,
      b,
      14.13,
      seatLow,
      lowerY(a),
      lowerY(b),
      lowerY(a),
      lowerY(b),
      ashlar,
    );
    for (let i = 0; i < count; i++) {
      const t = i / count,
        s = (i + 1) / count,
        r = lerp(seatLow, seatHigh, t),
        end = lerp(seatLow, seatHigh, s);
      inward(
        out,
        'seat',
        a,
        b,
        r,
        (u) => topY(u, t),
        (u) => topY(u, s),
        tint(rind, ((i % 4) - 1.5) * 0.013),
      );
      const c = channel ? tint(ashlar, -0.025) : tint(tone, ((i % 4) - 1.5) * 0.013);
      planeBand(
        out,
        channel ? 'paver' : 'seat',
        a,
        b,
        r,
        end,
        topY(a, s),
        topY(b, s),
        topY(a, s),
        topY(b, s),
        c,
      );
    }
    planeBand(
      out,
      'paver',
      a,
      b,
      seatHigh,
      outerWalk,
      upperY(a),
      upperY(b),
      upperY(a),
      upperY(b),
      ashlar,
    );
  }
  const width = [0.034, 0.035, 0.038, 0.037][level];
  for (const stair of stairs)
    for (const side of [-1, 1]) {
      const a = stair + side * width;
      for (let i = 0; i < rows; i++) {
        const f = (i + 0.5) / rows,
          ri = lerp(seatLow, seatHigh, i / rows),
          ro = lerp(seatLow, seatHigh, f);
        const low = topY(a, f),
          high = topY(a, (i + 1) / rows);
        const A = p(a, ri, low),
          B = p(a, ro, low),
          C = p(a, ro, high),
          D = p(a, ri, high);
        quad4(out, 'seat', ...(side < 0 ? [A, B, C, D] : [B, A, D, C]), rind);
      }
    }
  const pathPoint = (a) => {
    const k = edges.findIndex((b) => b >= a);
    if (k < 1 || Math.abs(edges[k] - a) < 0.000005) return p(a, outerWalk, upperY(a));
    const [x, y] = edges.slice(k - 1, k + 1),
      f = (a - x) / (y - x);
    return p(x, outerWalk, upperY(x)).map((v, j) => lerp(v, p(y, outerWalk, upperY(y))[j], f));
  };
  // The far level closes the back of the seating, which stands in the hillside.
  if (level === 0)
    for (let k = 0; k + 1 < arcProfile.length; k++) {
      const A = arcProfile[k],
        B = arcProfile[k + 1];
      quad4(
        out,
        'rubble',
        p(B.a, B.r, floor(...uv(B.a, B.r))),
        p(A.a, A.r, floor(...uv(A.a, A.r))),
        p(A.a, A.r, A.grade + 0.035),
        p(B.a, B.r, B.grade + 0.035),
        wall,
      );
    }
  const outerAngles = segments(
    level,
    arcProfile.map((q) => q.a),
  );
  for (let k = 0; k + 1 < outerAngles.length; k++) {
    const a = outerAngles[k],
      b = outerAngles[k + 1],
      A = rim(a),
      B = rim(b);
    up(
      out,
      'paver',
      pathPoint(a),
      pathPoint(b),
      p(b, B.r, B.grade + 0.035),
      p(a, A.r, A.grade + 0.035),
      ashlar,
    );
    const mid = (a + b) / 2;
    if (
      level === 0 ||
      Math.abs(mid) > 1.39 ||
      Math.abs(mid + 0.91) < 0.031 ||
      Math.abs(mid - 0.27) < 0.028 ||
      Math.abs(mid - 1.141) < 0.025
    )
      continue;
    const lip = (x) => {
      const q = rim(x);
      return p(x, q.r - 0.28, q.grade + 0.83 + 0.093 * Math.cos(x * 17));
    };
    const inA = p(a, A.r - 0.28, A.grade - 0.29),
      inB = p(b, B.r - 0.28, B.grade - 0.29);
    const tA = lip(a),
      tB = lip(b);
    quad4(out, 'rubble', inA, inB, tB, tA, tint(wall, ((k % 7) - 3) * 0.027));
    const eA = p(a, A.r - 0.055, tA[1] - 0.035),
      eB = p(b, B.r - 0.055, tB[1] - 0.035);
    quad4(
      out,
      'rubble',
      p(b, B.r - 0.055, B.grade - 0.32),
      p(a, A.r - 0.055, A.grade - 0.32),
      eA,
      eB,
      tint(wall, 0.07),
    );
    up(out, 'rubble', tA, tB, eB, eA, tint(wall, 0.08));
  }
}

function foundations(out, level) {
  const outline = ring(outlineUV);
  const y = ([x, z]) => floor(x * axis[0] + z * axis[1], x * front[0] + z * front[1]);
  out.addCap('grit', 'terrain', outline, [], y, [0, 1, 0], (p) => p, dust);
  // The exposed straight edges stay on the native outline and feather up to the sampled host grade.
  const edge = [...grade.slice(39), ...grade.slice(0, 7)];
  const left = (p, q) => {
    const x = q[0] - p[0],
      z = q[1] - p[1],
      length = Math.hypot(x, z);
    return [-z / length, x / length];
  };
  const cap = edge.map(([u, v, h], i) => {
    const before = i === 0 ? grade[38] : edge[i - 1];
    const after = i === edge.length - 1 ? grade[7] : edge[i + 1];
    const a = left(before, edge[i]),
      b = left(edge[i], after);
    const normal = [a[0] + b[0], a[1] + b[1]],
      width = Math.min(
        0.83,
        Math.hypot(u - before[0], v - before[1]) * 0.31,
        Math.hypot(after[0] - u, after[1] - v) * 0.31,
      );
    const len = Math.hypot(...normal);
    const next = [u + (normal[0] * width) / len, v + (normal[1] * width) / len];
    return {
      edge: [u, v, h],
      shelf: P(u, h + 0.015, v),
      foot: P(next[0], floor(...next) + 0.018, next[1]),
    };
  });
  for (let i = 0; i + 1 < cap.length; i++) {
    const a = cap[i],
      b = cap[i + 1],
      [u, v, y] = a.edge,
      [w, z, h] = b.edge;
    up(out, 'grit', a.shelf, b.shelf, b.foot, a.foot, tint(soil, i % 2 ? 0.03 : 0));
    // The closed cut edge keeps the fill continuous where the two grades meet. Round the stage it goes
    // on down as a foundation: the open terrain models differ by 1.6 m along the stage front.
    const depth = Math.min(v, z) > 1.5 ? 2.5 : 0.12;
    const lo = P(u, floor(u, v) - depth, v),
      hi = P(w, floor(w, z) - depth, z);
    const c = P(u, y + 0.21, v),
      d = P(w, h + 0.21, z);
    quad4(out, 'rubble', lo, hi, d, c, tint(wall, -0.012));
    quad4(out, 'rubble', hi, lo, c, d, tint(wall, -0.07));
  }
  // Solid cheeks are visible at the two ends of the seating curve.
  const count = level === 0 ? 5 : 10;
  for (const a of [a0, a1]) {
    const r = rim(a).r,
      b = rim(a).grade;
    const cheek = (i, y) => p(a, i, y);
    for (let i = 0; i < count; i++) {
      const r0 = lerp(seatLow, seatHigh, i / count),
        r1 = lerp(seatLow, seatHigh, (i + 1) / count);
      const A = cheek(r0, floor(...uv(a, r0))),
        B = cheek(r1, floor(...uv(a, r1))),
        C = cheek(r1, topY(a, (i + 1) / count)),
        D = cheek(r0, topY(a, (i + 1) / count));
      quad4(out, 'rubble', ...(a === a0 ? [B, A, D, C] : [A, B, C, D]), wall);
    }
    const A = cheek(seatHigh, floor(...uv(a, seatHigh))),
      B = cheek(r, floor(...uv(a, r))),
      C = cheek(r, b + 0.035),
      D = cheek(seatHigh, upperY(a));
    quad4(out, 'rubble', ...(a === a0 ? [B, A, D, C] : [A, B, C, D]), wall);
  }
}

function beam(out, slot, a, b, width, color) {
  const D = b.map((x, i) => x - a[i]),
    d = Math.hypot(...D),
    h = width / 2;
  if (d < 0.0001) return;
  const n = D.map((x) => x / d),
    v = Math.abs(n[1]) > 0.91 ? [1, 0, 0] : [0, 1, 0];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const q = cross(n, v),
    norm = Math.hypot(...q),
    A = q.map((x) => x / norm),
    B = cross(n, A);
  const loop = (p) =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([s, t]) => p.map((x, i) => x + h * (s * A[i] + t * B[i])));
  const u = loop(a),
    z = loop(b);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, u[i], u[j], z[j], z[i], color);
  }
}

function safetyRail(out, level) {
  if (!level) return;
  const count = level > 1 ? 29 : 16;
  const r = 14.13;
  for (let i = 0; i < count; i++) {
    const a = lerp(a0 + 0.065, a1 - 0.065, i / count),
      b = lerp(a0 + 0.065, a1 - 0.065, (i + 1) / count);
    if (i === Math.floor(count * 0.4) || i === Math.floor(count * 0.7)) continue;
    const l = lowerY(a),
      h = lowerY(b),
      A = p(a, r, l + 0.06),
      B = p(b, r, h + 0.06),
      C = p(a, r, l + 0.94),
      D = p(b, r, h + 0.94);
    beam(out, 'steel', A, C, 0.054, metal);
    beam(out, 'steel', C, D, 0.059, metal);
    if (level > 1) {
      beam(out, 'steel', A, D, 0.036, metal);
      beam(out, 'steel', C, B, 0.036, metal);
    }
  }
}

function scenery(out, level) {
  const a = wallFace(xz([-10.42, 1.27]), xz([10.31, 1.27]));
  fbox(out, 'timber', a, 0, a.length, 0.56, level ? 1.51 : 1.52, 0.0, 10.62, timber, {
    bottom: true,
  });
  const planks = [0, 27, 63, 81][level];
  for (let i = 0; i < planks; i++) {
    const x = (i * a.length) / planks;
    fbox(
      out,
      'timber',
      a,
      x,
      Math.min(a.length, x + a.length / planks - 0.009),
      1.517,
      1.535,
      0.021,
      10.56,
      tint(timber, (((i * 11) % 7) - 3) * 0.008),
    );
  }
  const ribs = [
    [-10.3, -5.15, 0, 5.15, 10.3],
    [-10.3, -6.86, -3.42, 0, 3.42, 6.86, 10.3],
  ];
  const frame = level > 1 ? ribs[1] : level ? ribs[0] : [-10.3, 10.3];
  const profile = [
    [1.28, 8.27],
    [3.63, 8.17],
    [6.02, 7.73],
    [8.78, 6.72],
    [11.19, 5.13],
    [12.8, 3.29],
    [13.86, 1.58],
  ];
  const points = level ? profile : [profile[0], profile[3], profile.at(-1)];
  for (const u of frame) {
    for (let i = 0; i + 1 < points.length; i++) {
      const [v, y] = points[i],
        [w, h] = points[i + 1];
      beam(out, 'steel', P(u, y, v), P(u, h, w), level ? 0.104 : 0.18, metal);
    }
  }
  for (const [i, [v, y]] of points.entries()) {
    beam(out, 'steel', P(-10.3, y, v), P(10.3, y, v), i === 0 ? 0.167 : 0.086, metal);
    if (level > 1 && i + 1 < points.length) {
      const [next, h] = points[i + 1];
      for (const [j, u] of frame.entries())
        if (j + 1 < frame.length)
          beam(out, 'steel', P(u, y, v), P(frame[j + 1], h, next), 0.052, tint(metal, 0.04));
    }
  }
  for (const u of [-10.28, 10.28]) {
    beam(out, 'steel', P(u, 0.47, 1.34), P(u, 8.19, 1.34), level ? 0.137 : 0.22, metal);
    if (level) {
      beam(
        out,
        'steel',
        P(u + (u > 0 ? -0.28 : 0.28), 0.51, 1.34),
        P(u + (u > 0 ? -0.28 : 0.28), 8.19, 1.34),
        0.078,
        metal,
      );
      for (let i = 0; i < 9; i++) {
        const y = 0.73 + i * 0.79;
        beam(
          out,
          'steel',
          P(u, y, 1.33),
          P(u + (u > 0 ? -0.28 : 0.28), y + 0.7, 1.34),
          0.035,
          metal,
        );
      }
    }
  }
  if (level) {
    const rail = wallFace(xz([-10.25, 1.2]), xz([-7.76, 1.2]));
    for (let i = 0; i < 4; i++)
      fbox(
        out,
        'timber',
        rail,
        0,
        rail.length,
        0.61,
        0.8 + i * 0.167,
        -0.97,
        0.37 - i * 0.19,
        timber,
        { bottom: true },
      );
  }
}

function build(target, level) {
  const out = withFootprintCaps(target);
  foundations(out, level);
  bowl(out, level);
  safetyRail(out, level);
  scenery(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
