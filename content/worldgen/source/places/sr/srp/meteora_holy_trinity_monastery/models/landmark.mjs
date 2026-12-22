import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../monastery-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 1 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  cliff: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
};
const rock = rgb('ab9980'),
  mortar = rgb('c7b698'),
  lintel = rgb('c0aa83'),
  stone = rgb('8b7860');
const red = rgb('b46a43'),
  burnt = rgb('9c522f'),
  wood = rgb('593d28'),
  shadow = rgb('392f25');
const A = plan.frame.axis,
  N = plan.frame.normal;
const local = ([x, z]) => [A[0] * x + A[1] * z, N[0] * x + N[1] * z];
const W = (u, d) => [A[0] * u + N[0] * d, A[1] * u + N[1] * d];
const at = (p, y) => [p[0], y, p[1]];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const tone = (c, k, v = 0.1) =>
  c.map((x) => x * (1 + v * (((Math.imul(k + 39, 0x3c6ef35f) >>> 12) & 0x7fff) / 16383 - 1)));
const patch = (o, s, F, a, b, y, h, d, c) =>
  quad4(o, s, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);
const box = (o, s, F, a, b, y, h, d, e, c) => fbox(o, s, F, a, b, y, h, d, e, c);

function roofTriangle(out, a, b, c, color) {
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (y > 0.0001) tri(out, 'tile', a, b, c, color);
  if (y < -0.0001) tri(out, 'tile', a, c, b, color);
}

function hipRoof(out, b, stage, key) {
  const ring = outwardRing(b.outline);
  const q = ring.map(local);
  const min = [0, 1].map((j) => Math.min(...q.map((v) => v[j]))),
    max = [0, 1].map((j) => Math.max(...q.map((v) => v[j])));
  const C = mix(min, max, 0.5),
    span = min.map((m, j) => max[j] - m),
    axis = span[0] > span[1] ? 0 : 1;
  const overhang = stage === 0 ? 0.07 : 0.24;
  const eave = ([u, d]) =>
    at(W(u + Math.sign(u - C[0]) * overhang, d + Math.sign(d - C[1]) * overhang), b.eave);
  const apex = (v) => {
    const p = C.slice(),
      limit = 0.37 * span[axis];
    p[axis] = C[axis] + Math.max(-limit, Math.min(limit, (v[axis] - C[axis]) * 0.74));
    return at(W(...p), b.eave + b.rise);
  };
  for (const [i, p] of q.entries()) {
    const r = q[(i + 1) % q.length],
      a = eave(p),
      v = eave(r),
      c = apex(r),
      d = apex(p);
    if (Math.hypot(v[0] - a[0], v[2] - a[2]) < 0.08) continue;
    const c0 = tone(red, key + 31 * i, 0.13);
    roofTriangle(out, a, v, c, c0);
    roofTriangle(out, a, c, d, c0);
    if (stage > 1) {
      const n = stage === 2 ? 3 : 8;
      const edge = (p, q, t) => mix(p, q, t).map((x, i) => (i === 1 ? x + 0.012 : x));
      for (let j = 1; j <= n; j++) {
        const f = j / (n + 1),
          g = f + 0.014;
        const A = edge(a, d, f),
          B = edge(v, c, f),
          C = edge(v, c, g),
          D = edge(a, d, g);
        const color = tone(burnt, j * 193 + key + i * 801, 0.1);
        roofTriangle(out, A, B, C, color);
        roofTriangle(out, A, C, D, color);
      }
      const F = wallFace([a[0], a[2]], [v[0], v[2]]);
      box(out, 'timber', F, 0, F.length, b.eave - 0.095, b.eave - 0.025, -0.16, 0.015, wood);
    }
  }
}

/**
 * The plans a block's roof covers, each by a hip of its own. One hip fitted to an L-shaped block folds
 * over at its inner corner and hangs out over the yard; two overlapping ones meet in a valley.
 */
function roofPlans(b) {
  const p = b.outline,
    q = p.map(local);
  const on = (i, j, d) => mix(p[i], p[j], (d - q[i][1]) / (q[j][1] - q[i][1]));
  if (b.name === 'middle') return [p.slice(1, 5)]; // The gallery's eave covers the strip beside it.
  if (b.name === 'west')
    return [
      [p[0], ...p.slice(2, 5), on(4, 5, q[7][1]), p[7], p[8]],
      [...p.slice(2, 8), W(q[7][0], q[0][1])],
    ];
  if (b.name === 'south')
    return [
      [p[0], p[1], on(1, 2, q[4][1]), ...p.slice(4)],
      [...p.slice(0, 5), W(q[4][0], q[0][1])],
    ];
  return [p];
}

function shutter(out, F, u, y, w, h, stage, key) {
  const a = u - w * 0.5,
    b = u + w * 0.5;
  const recess = tone(shadow, key, 0.16),
    spring = y + h - w * 0.31;
  patch(out, 'timber', F, a, b, y, stage > 1 ? spring : y + h, 0.022, recess);
  if (stage > 1) {
    const curve = roundArch(w * 0.5, stage === 2 ? 4 : 6).map(([x, r]) =>
      F.P(u + x, spring + r * 0.62, 0.026),
    );
    for (let j = 1; j + 1 < curve.length; j++)
      tri(out, 'timber', curve[0], curve[j + 1], curve[j], recess);
  }
  if (stage === 0) return;
  box(out, 'trim', F, a - 0.068, b + 0.068, y - 0.074, y + 0.045, 0.017, 0.112, lintel);
  patch(
    out,
    'timber',
    F,
    u - 0.023,
    u + 0.023,
    y + 0.014,
    y + h - 0.012,
    0.035,
    tone(wood, key, 0.19),
  );
  if (stage > 1) {
    for (const x of [a, b])
      patch(out, 'trim', F, x - 0.039, x + 0.039, y, y + h, 0.028, tone(mortar, key));
    patch(out, 'timber', F, a, b, y + h * 0.47, y + h * 0.51, 0.037, wood);
  }
}

function rockBase(out, F, bottomA, bottomB, top, key, stage) {
  const L = F.length;
  const a = F.P(0, bottomA, 0.47),
    b = F.P(L, bottomB, 0.47),
    c = F.P(L, top, 0),
    d = F.P(0, top, 0);
  const waves = stage > 1 ? 3 : 1;
  for (let i = 0; i < waves; i++) {
    const v = waves === 1 ? 0 : i / waves,
      w = (i + 1) / waves;
    const A = mix(a, d, v),
      B = mix(b, c, v),
      C = mix(b, c, w),
      D = mix(a, d, w);
    const tint = tone(stone, key + i * 813, 0.085);
    tri(out, 'cliff', A, B, C, tint);
    tri(out, 'cliff', A, C, D, tone(tint, key + i * 129, 0.055));
  }
}

function ordinaryWall(out, b, stage, key, suppress = false) {
  const ring = outwardRing(b.outline);
  const adjacent = (pts) =>
    Math.max(...pts.map((q) => local(q)[0])) - Math.min(...pts.map((q) => local(q)[0]));
  for (const [i, a] of ring.entries()) {
    const v = ring[(i + 1) % ring.length],
      F = wallFace(a, v),
      L = F.length;
    if (L < 0.045) continue;
    const baseA = Math.min(b.bottom - 0.12, b.grade[b.outline.indexOf(a)] - 0.27),
      baseB = Math.min(b.bottom - 0.12, b.grade[b.outline.indexOf(v)] - 0.27);
    const visibleGallery = suppress && adjacent([a, v]) < 1.9 && local(mix(a, v, 0.5))[0] > 36.95;
    const wall = tone(rock, key + i * 74, 0.15);
    rockBase(out, F, baseA, baseB, b.bottom - 0.048, key + i * 71, stage);
    const h = visibleGallery ? b.bottom + 0.012 : b.eave;
    patch(out, 'rubble', F, 0, L, b.bottom - 0.052, h, 0, wall);
    if (visibleGallery || L < 2.2) continue;
    if (stage > 0) {
      patch(
        out,
        'trim',
        F,
        0.035,
        L - 0.035,
        b.eave - 0.23,
        b.eave - 0.08,
        0.018,
        tone(mortar, i * 23 + key),
      );
      const apertures = Math.max(1, Math.min(7, Math.round(L / 3.25)));
      for (let j = 0; j < apertures; j++) {
        shutter(
          out,
          F,
          (L * (j + 0.54)) / apertures,
          b.eave - (j % 3 === 0 ? 2.42 : 1.98),
          j % 3 === 0 ? 0.78 : 0.67,
          j % 3 === 0 ? 1.25 : 1.1,
          stage,
          key + i * 487 + j * 35,
        );
      }
    }
    if (stage === 3) {
      for (let j = 0; j < 3 && L > 3.1; j++) {
        const h = b.bottom + 0.29 + j * 0.36;
        patch(
          out,
          'trim',
          F,
          L * 0.105,
          L * 0.82,
          h,
          h + 0.019,
          0.014,
          tone(stone, j * 493 + key + i * 41),
        );
      }
    }
  }
}

function archGallery(out, b, stage) {
  const F = wallFace(W(38.18, 10.99), W(37.59, -9.39)),
    P = F.P,
    L = F.length;
  const y = b.bottom + 0.05,
    archTop = y + 3.97,
    projection = -1.66,
    w = 4.03;
  const lower = b.bottom;
  let cursor = 0;
  for (const [i, u] of [L * 0.21, L * 0.48, L * 0.75].entries()) {
    const a = u - w / 2,
      c = u + w / 2,
      spring = archTop - w / 2;
    patch(out, 'rubble', F, cursor, a, lower, b.eave, 0, tone(mortar, i * 291));
    const curve = roundArch(w / 2, [3, 4, 6, 11][stage]).map(([x, y]) => [u + x, spring + y]);
    const depth = stage === 0 ? 0.017 : projection;
    patch(out, 'rubble', F, a, c, lower, spring, depth, shadow);
    for (let j = 1; j + 1 < curve.length; j++)
      tri(
        out,
        'rubble',
        P(...curve[0], depth),
        P(...curve[j + 1], depth),
        P(...curve[j], depth),
        shadow,
      );
    for (let j = 1; j < curve.length; j++) {
      const a = curve[j - 1],
        c = curve[j];
      quad4(
        out,
        'rubble',
        P(...a),
        P(...c),
        P(c[0], b.eave),
        P(a[0], b.eave),
        tone(mortar, i * 291),
      );
      if (stage > 0) {
        quad4(
          out,
          'trim',
          P(...c),
          P(...a),
          P(...a, depth),
          P(...c, depth),
          tone(stone, j * 63 + i * 197),
        );
        const rim = ([x, y]) => [u + (x - u) * 1.092, spring + (y - spring) * 1.092];
        quad4(
          out,
          'trim',
          P(...a, 0.016),
          P(...c, 0.016),
          P(...rim(c), 0.034),
          P(...rim(a), 0.034),
          tone(lintel, i * 517 + j * 91),
        );
      }
    }
    if (stage > 1) {
      quad4(out, 'trim', P(a, y), P(a, y, depth), P(a, spring, depth), P(a, spring), stone);
      quad4(out, 'trim', P(c, y, depth), P(c, y), P(c, spring), P(c, spring, depth), stone);
    }
    cursor = c;
  }
  patch(out, 'rubble', F, cursor, L, lower, b.eave, 0, mortar);
  for (let i = 0; i < 8; i++) {
    const u = (L * (i + 1.03)) / 9.2;
    shutter(out, F, u, b.eave - 2.78, 1.13, 1.49, stage, 465 + i * 328);
    if (stage > 1)
      patch(
        out,
        'trim',
        F,
        u - 0.65,
        u + 0.65,
        b.eave - 1.31,
        b.eave - 1.15,
        0.037,
        tone(lintel, i * 725),
      );
  }
  if (stage > 0) box(out, 'trim', F, 0, L, b.eave - 3.19, b.eave - 3.045, 0.012, 0.16, lintel);
}

function church(out, stage) {
  const center = W(22.1, 4.4),
    y = 20.19,
    r = 2.08;
  const axis = facade(W(19.3, 8.0), A);
  box(out, 'brick', axis, -0.28, 7.15, y, 24.99, -6.38, 0.45, tone(rock, 171));
  const side = [8, 8, 8, 12][stage];
  lathe(
    out,
    'brick',
    center,
    [
      [24.15, r * 1.09, r * 1.09],
      [24.64, r, r],
      [28.2, r, r],
      [28.57, r * 1.12, r * 1.12],
    ],
    side,
    tone(rock, 791),
    { capTop: true },
  );
  lathe(
    out,
    'tile',
    center,
    [
      [28.53, r * 1.28, r * 1.28],
      [29.36, r * 0.86, r * 0.86],
      [30.08, 0.2, 0.2],
      [30.17, 0.018, 0.018],
    ],
    side,
    tone(red, 397),
  );
  if (stage > 0) {
    const innerRing = Array.from({ length: side }, (_, i) => [
      center[0] + Math.cos((i * Math.PI * 2) / side) * r,
      center[1] + Math.sin((i * Math.PI * 2) / side) * r,
    ]).reverse();
    for (const [i, a] of innerRing.entries()) {
      const F = wallFace(a, innerRing[(i + 1) % side]);
      if (i % 2 === 0) shutter(out, F, F.length * 0.5, 25.11, 0.56, 2.19, stage, 61 + i * 297);
      if (stage > 1) patch(out, 'trim', F, 0.025, F.length - 0.025, 28.17, 28.29, 0.028, lintel);
    }
  }
}

function landing(out, stage) {
  const b = plan.terrace,
    r = outwardRing(b.outline),
    y = 13.43,
    center = r.reduce((s, p) => s.map((x, i) => x + p[i] / r.length), [0, 0]);
  for (const [i, a] of r.entries()) {
    const n = r[(i + 1) % r.length],
      F = wallFace(a, n);
    tri(out, 'trim', at(center, y), at(a, y), at(n, y), tone(mortar, i * 307));
    const ya = Math.min(b.grade[b.outline.indexOf(a)] - 0.13, y - 0.3),
      yn = Math.min(b.grade[b.outline.indexOf(n)] - 0.13, y - 0.3);
    const lip = y - 0.99;
    rockBase(out, F, Math.min(ya, lip - 0.1), Math.min(yn, lip - 0.1), lip, i * 267, stage);
    patch(out, 'rubble', F, 0, F.length, lip, y, 0, tone(rock, i * 413));
    if (i % 3 !== 1 && stage > 0) {
      box(out, 'rubble', F, 0.016, F.length - 0.016, y, y + 0.47, -0.29, 0.0, tone(rock, i * 299));
      box(out, 'trim', F, 0.012, F.length - 0.012, y + 0.44, y + 0.51, -0.32, 0.048, mortar);
    }
  }
}

function build(out, stage) {
  for (const [i, b] of [...plan.blocks, ...plan.sheds].entries()) {
    ordinaryWall(out, b, stage, i * 379, b.name === 'gallery');
    for (const outline of roofPlans(b)) hipRoof(out, { ...b, outline }, stage, i * 237);
    if (b.name === 'gallery') archGallery(out, b, stage);
  }
  church(out, stage);
  landing(out, stage);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['cliff'], grade: -14 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['cliff'], grade: -14 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['cliff'], grade: -14 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['cliff'], grade: -14 });
export const buildMaster = buildCloseup;
