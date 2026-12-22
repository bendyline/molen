import { createRequire } from 'node:module';
import {
  fbox,
  outwardRing,
  quad4,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../hippodrome-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

const earcut = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
)('earcut').default;
export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  coursed: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  seat: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  pedestal: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  track: { slot: 'foundation', graph: 'gravel', roughness: 1 },
};
const old = [0.475, 0.417, 0.308],
  trim = [0.617, 0.557, 0.426],
  pale = [0.716, 0.67, 0.548],
  gravel = [0.43, 0.413, 0.323],
  obelisk = [0.548, 0.479, 0.396];
const lerp = (a, b, t) => a + (b - a) * t;
const shade = (c, n) => c.map((v) => v * n);
function rng(seed) {
  let x = Math.imul(seed + 77419, 0x6eed0e9d);
  x = Math.imul(x ^ (x >>> 13), 0x3b9aca07);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967295;
}
const tint = (color, seed, min = 0.81, max = 1.14) => shade(color, lerp(min, max, rng(seed)));
const ground = (p, y = 0) => [p[0], p[1] + y, p[2]];
const xz = ([x, , z]) => [x, z];
const centre = (points) =>
  [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);
const face = (out, slot, w, a, b, y0, y1, d, c) =>
  quad4(out, slot, w.P(a, y0, d), w.P(b, y0, d), w.P(b, y1, d), w.P(a, y1, d), c);
const ringData = (ring) => {
  const points = ring.map(xz),
    outer = outwardRing(points);
  return outer === points ? ring : outer.map((p) => ring[points.indexOf(p)]);
};
function cap(out, slot, r, color) {
  const t = earcut(r.flatMap(xz), null, 2);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((j) => r[j]);
    const sign = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(sign) < 1e-6) continue;
    if (sign > 0) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}
function ashlar(out, W, len, l0, l1, r0, r1, stage, seed, slot = 'rubble', color = old) {
  if (stage < 2) return;
  const total = Math.max(l1 - l0, r1 - r0),
    rows = Math.max(1, Math.round(total / (stage === 2 ? 0.9 : 0.42)));
  const size = stage === 2 ? 1.9 : 1.19;
  for (let j = 0; j < rows; j++) {
    for (let x = 0.028, i = 0; x < len - 0.08; i++) {
      const key = seed + j * 638 + i * 117;
      const p = Math.min(
        len - 0.025,
        x + size * (i === 0 && j % 2 ? 0.45 : 0.65 + 0.62 * rng(key)),
      );
      if (p - x > 0.13) {
        const yy = (u, f) => lerp(lerp(l0, r0, u / len), lerp(l1, r1, u / len), f),
          d = 0.018 + 0.069 * rng(key + 28);
        const y = (j + 0.044) / rows,
          h = (j + 0.951) / rows,
          c = tint(color, key, 0.76, 1.14);
        const a = W.P(x, yy(x, y), d),
          b = W.P(p, yy(p, y), d),
          g = W.P(p, yy(p, h), d),
          f = W.P(x, yy(x, h), d);
        if (stage === 3 && rng(key + 42) > 0.86) {
          const u = (x + p) * 0.5,
            t = W.P(u, yy(u, (y + h) / 2), d + 0.08 + 0.04 * rng(key + 96));
          tri(out, slot, a, b, t, shade(c, 0.87));
          tri(out, slot, b, g, t, c);
          tri(out, slot, g, f, t, shade(c, 1.06));
          tri(out, slot, f, a, t, c);
        } else quad4(out, slot, a, b, g, f, c);
      }
      x = p + 0.023;
    }
  }
}
function ruin(out, model, height, stage, seed, slot = 'rubble', color = old) {
  const r = ringData(model),
    crest = r.map((p, i) => ground(p, height * (0.82 + rng(seed + i * 411) * 0.29)));
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length,
      a = r[i],
      b = r[j],
      c = crest[i],
      d = crest[j],
      W = wallFace(xz(a), xz(b));
    quad4(out, slot, ground(a, -1.13), ground(b, -1.13), d, c, tint(color, seed + i * 839));
    ashlar(
      out,
      W,
      W.length,
      a[1] - 0.17,
      c[1] - 0.04,
      b[1] - 0.17,
      d[1] - 0.04,
      stage,
      seed + i * 773,
      slot,
      color,
    );
  }
  cap(out, slot, crest, tint(color, seed + 622, 1.01, 1.17));
}
function seatedEnd(out, stage) {
  const m = plan.parts[659560065];
  ruin(out, m, 0.63, stage, 642);
  const inner = m.slice(0, 5),
    outside = m.slice(5).reverse(),
    n = [3, 7, 11, 15][stage];
  const interpolate = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const position = (i, t, y) => ground(interpolate(inner[i], outside[i], t), y);
  for (let i = 0; i < inner.length - 1; i++) {
    const following = i + 1;
    const height = (j) => [5.16, 6.28, 5.94, 5.51, 5.06][j];
    for (let j = 0; j < n; j++) {
      const t0 = j / n,
        t1 = (j + 1) / n;
      const p = (v, t, step) => position(v, t, 0.56 + (height(v) * step) / n);
      const A = p(i, t0, j),
        B = p(following, t0, j),
        C = p(following, t0, j + 1),
        D = p(i, t0, j + 1);
      const e = p(i, t1, j + 1),
        f = p(following, t1, j + 1);
      const c = tint(pale, 631 + i * 721 + j * 137, 0.87, 1.047);
      quad4(out, 'seat', A, B, C, D, shade(c, 0.91));
      quad4(out, 'seat', D, C, f, e, c);
      if (stage === 3) {
        const w = wallFace(xz(A), xz(B));
        ashlar(
          out,
          w,
          w.length,
          A[1] + 0.01,
          D[1] - 0.022,
          B[1] + 0.01,
          C[1] - 0.022,
          stage,
          j * 931 + i * 721,
          'seat',
          c,
        );
      }
    }
    const A = position(i, 1, -0.33),
      B = position(following, 1, -0.33);
    const C = position(i, 1, 0.56 + height(i)),
      D = position(following, 1, 0.56 + height(following));
    const w = wallFace(xz(B), xz(A));
    quad4(out, 'coursed', B, A, C, D, tint(trim, 808 + i * 64));
    ashlar(out, w, w.length, B[1], D[1], A[1], C[1], stage, 610 + i * 77, 'coursed', trim);
  }
}

// Keep the free standing arch and arcade openings as real voids through the masonry.
function archBand(out, W, start, end, floor, top, count, half, depth, stage, seed) {
  const span = (end - start) / count,
    spring = floor + 1.05 * half;
  const segments = [3, 5, 7, 11][stage],
    head = roundArch(half, segments);
  for (let j = 0; j < count; j++) {
    const local = start + j * span,
      center = local + span * 0.5,
      left = center - half,
      right = center + half;
    const roof = top + 0.18 * rng(seed + j * 176);
    fbox(out, 'coursed', W, local, left, floor - 1.04, roof, -depth, 0, tint(trim, seed + j * 28));
    fbox(
      out,
      'rubble',
      W,
      right,
      local + span,
      floor - 1.04,
      roof,
      -depth,
      0,
      tint(old, seed + j * 53),
    );
    if (stage >= 2) {
      const leftPier = wallFace(xz(W.P(local, 0, 0)), xz(W.P(left, 0, 0)));
      const rightPier = wallFace(xz(W.P(right, 0, 0)), xz(W.P(local + span, 0, 0)));
      for (const [i, pier] of [leftPier, rightPier].entries()) {
        ashlar(
          out,
          pier,
          pier.length,
          floor - 0.12,
          roof - 0.04,
          floor - 0.16,
          roof - 0.04,
          stage,
          seed + j * 391 + i * 43,
          i ? 'rubble' : 'coursed',
          i ? old : trim,
        );
      }
    }
    const p = (x, y, d = 0) => W.P(center + x, y, d);
    for (let i = 0; i < head.length - 1; i++) {
      const [a, y] = head[i],
        [b, z] = head[i + 1],
        A = p(a, spring + y),
        B = p(b, spring + z),
        C = p(b, spring + z, -depth),
        D = p(a, spring + y, -depth);
      quad4(out, 'coursed', A, B, p(b, roof), p(a, roof), tint(trim, seed + j * 72 + i * 15));
      quad4(out, 'rubble', C, D, p(a, roof, -depth), p(b, roof, -depth), old);
      quad4(out, 'seat', B, A, D, C, tint(trim, seed + j * 219 + i * 45));
      quad4(
        out,
        'rubble',
        p(a, roof),
        p(b, roof),
        p(b, roof, -depth),
        p(a, roof, -depth),
        tint(trim, seed + i * 79),
      );
      if (stage >= 2) {
        const scale = 1 + 0.29 / half;
        quad4(
          out,
          'seat',
          p(a, spring + y, 0.055),
          p(b, spring + z, 0.055),
          p(b * scale, spring + z * scale, 0.055),
          p(a * scale, spring + y * scale, 0.055),
          tint(pale, seed + j * 224 + i * 82),
        );
        const way = wallFace(xz(p(a * scale, 0)), xz(p(b * scale, 0)));
        ashlar(
          out,
          way,
          way.length,
          spring + y * scale + 0.059,
          roof - 0.064,
          spring + z * scale + 0.059,
          roof - 0.064,
          stage,
          seed + j * 99 + i * 127,
          'coursed',
          trim,
        );
      }
    }
  }
}

const longest = (part, predicate = () => true) => {
  const ring = ringData(part);
  return ring
    .map((p, i) => wallFace(xz(p), xz(ring[(i + 1) % ring.length])))
    .filter(predicate)
    .sort((a, b) => b.length - a.length)[0];
};
function gate(out, stage) {
  const m = plan.parts[659560066],
    y = centre(m)[1] - 0.13;
  const W = longest(m, (f) => f.normal[1] > 0.7);
  archBand(out, W, 0.06, W.length - 0.05, y, y + 5.31, 1, 2.37, 3.86, stage, 471);
  for (const [i, x] of [0.3, W.length - 2.73].entries()) {
    fbox(
      out,
      'rubble',
      W,
      x,
      x + 2.31,
      y - 1.29,
      y + 1.99 + rng(i * 81) * 0.39,
      -6.14,
      -3.7,
      tint(old, 710 + i * 91),
    );
    if (stage > 0)
      fbox(
        out,
        'coursed',
        W,
        x + 0.13,
        x + 1.88,
        y + 1.99,
        y + 3.08,
        -5.42,
        -3.7,
        tint(trim, 52 + i * 719),
      );
  }
  if (stage > 0) {
    for (let u = 0.09, i = 0; u < W.length - 0.2; i++) {
      const len = 0.61 + 0.82 * rng(i * 261 + 71),
        next = Math.min(W.length - 0.08, u + len);
      if (next - u > 0.28 && rng(i * 291 + 37) > 0.18)
        fbox(
          out,
          'rubble',
          W,
          u,
          next - 0.023,
          y + 5.23,
          y + 5.46 + 0.34 * rng(i * 291),
          -3.79 + rng(i * 419) * 0.62,
          -0.07,
          tint(trim, i * 63),
        );
      u = next;
    }
  }
}
function eastArcade(out, stage) {
  const m = plan.parts[659560072],
    y = centre(m)[1] - 0.16;
  const W = longest(m, (f) => f.normal[0] < -0.8);
  archBand(out, W, 0.04, W.length * 0.76, y, y + 4.37, 7, 1.23, 4.41, stage, 781);
  fbox(
    out,
    'rubble',
    W,
    W.length * 0.76,
    W.length - 0.063,
    y - 1.17,
    y + 2.34,
    -4.23,
    0,
    tint(old, 629),
  );
}
function lowWalls(out, stage) {
  for (const [key, path] of Object.entries(plan.walls)) {
    for (let i = 0; i + 1 < path.length; i++) {
      const a = path[i],
        b = path[i + 1],
        W = wallFace(xz(a), xz(b)),
        width = 0.76;
      const h = 0.47 + 1.22 * rng(Number(key) + i * 79);
      const low = (a[1] + b[1]) * 0.5 - 0.79;
      fbox(
        out,
        'rubble',
        W,
        0,
        W.length,
        low,
        Math.max(a[1], b[1]) + h,
        -width,
        0,
        tint(old, i * 493 + Number(key)),
      );
      ashlar(
        out,
        W,
        W.length,
        a[1] - 0.16,
        a[1] + h,
        b[1] - 0.14,
        b[1] + h,
        stage,
        i * 1041 + key.length,
      );
    }
  }
}
function obeliskAndSpina(out, stage) {
  for (let i = 0; i + 1 < plan.spina.length; i++) {
    if (i > 3 && i % 5 === 4) continue;
    const a = plan.spina[i],
      b = plan.spina[i + 1],
      y = (a[1] + b[1]) * 0.5;
    const W = wallFace(xz(a), xz(b)),
      k = tint(gravel, i * 817);
    fbox(
      out,
      'track',
      W,
      0.09,
      W.length - 0.08,
      y - 0.52,
      y + 0.13 + (i % 4) * 0.028,
      -3.54,
      3.61,
      k,
    );
    if (stage > 0) {
      const w = i % 3 === 1 ? 1.13 : 0.82;
      fbox(
        out,
        'coursed',
        W,
        0.12,
        W.length - 0.1,
        y - 0.26,
        y + 0.42 + 0.16 * rng(i * 614),
        3.51 - w,
        3.51,
        tint(trim, i * 191),
      );
      fbox(
        out,
        'coursed',
        W,
        0.1,
        W.length - 0.12,
        y - 0.26,
        y + 0.31 + 0.35 * rng(i * 61),
        -3.47,
        -3.47 + w,
        tint(trim, i * 769),
      );
    }
  }
  const [x, y, z] = plan.obelisk;
  const W = wallFace([x - 2.92, z], [x + 2.92, z]);
  const steps =
    stage === 0
      ? [
          [1.39, 0.6],
          [0.71, 0.95],
        ]
      : [
          [2.28, 0.22],
          [1.77, 0.52],
          [1.16, 0.81],
          [0.88, 1.1],
        ];
  let previous = -1.22;
  for (const [r, top] of steps) {
    fbox(
      out,
      'seat',
      W,
      2.92 - r,
      2.92 + r,
      y + previous,
      y + top,
      -r,
      r,
      tint(pale, Math.floor(top * 391)),
    );
    previous = top;
  }
  const s = 0.56,
    t = 0.45;
  const ring = (r, h) => [
    [x - r, y + h, z - r],
    [x + r, y + h, z - r],
    [x + r, y + h, z + r],
    [x - r, y + h, z + r],
  ];
  const bottom = ring(s, previous),
    top = ring(t, 7.96);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(
      out,
      'pedestal',
      bottom[j],
      bottom[i],
      top[i],
      top[j],
      tint(obelisk, i * 722, 0.96, 1.06),
    );
  }
  cap(out, 'pedestal', top, obelisk);
}
function build(out, stage) {
  seatedEnd(out, stage);
  gate(out, stage);
  eastArcade(out, stage);
  lowWalls(out, stage);
  for (const [id, part] of Object.entries(plan.parts)) {
    if ([659560065, 659560066, 659560072].includes(Number(id))) continue;
    const height =
      Number(id) === 659560067
        ? 2.8
        : Number(id) === 659560081
          ? 1.97
          : Number(id) === 659560071
            ? 2.37
            : 0.91 + rng(Number(id)) * 1.81;
    ruin(out, part, height, stage, Number(id));
  }
  obeliskAndSpina(out, stage);
}
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1)));
export const buildStreet = layered(outward((out) => build(out, 2)));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
