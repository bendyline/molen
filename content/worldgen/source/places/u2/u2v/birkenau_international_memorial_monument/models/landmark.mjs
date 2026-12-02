import { readFileSync } from 'node:fs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  g = site.groundGrid;
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 1 },
  paving: { slot: 'foundation', graph: 'stone', roughness: 1 },
  edge: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  tablet: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.65 },
  cap: { slot: 'wall', graph: 'stone_granite', roughness: 0.72 },
};
const rock = rgb('696d70'),
  pale = rgb('b9b8ae'),
  edge = rgb('a8aaa4'),
  dark = rgb('555b57'),
  smooth = rgb('707477');
function h(x, z) {
  const fx = Math.max(0, Math.min(g.width - 1, (x - g.origin[0]) / g.step)),
    fz = Math.max(0, Math.min(g.height - 1, (z - g.origin[1]) / g.step)),
    a = Math.min(g.width - 2, Math.floor(fx)),
    b = Math.min(g.height - 2, Math.floor(fz)),
    u = fx - a,
    v = fz - b,
    p = (x, z) => g.values[z * g.width + x];
  return (
    (p(a, b) * (1 - u) + p(a + 1, b) * u) * (1 - v) +
    (p(a, b + 1) * (1 - u) + p(a + 1, b + 1) * u) * v
  );
}
function routeDistance(x, z) {
  let d = Infinity;
  for (const r of site.paths)
    for (let i = 1; i < r.line.length; i++) {
      const a = r.line[i - 1],
        b = r.line[i],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        l = dx * dx + dz * dz,
        t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
      d = Math.min(d, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
    }
  return d;
}
const safe = (x, z, r = 0) => routeDistance(x, z) > site.design.routeClearance + r;
function slab(out, x0, x1, z0, z1, lift) {
  const p = (x, z) => [x, h(x, z) + 0.395 + lift, z],
    a = p(x0, z0),
    b = p(x0, z1),
    c = p(x1, z1),
    d = p(x1, z0);
  const pts = [a, b, c, d],
    u = b.map((v, i) => v - a[i]),
    v = c.map((v, i) => v - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = Math.hypot(...n);
  out.addQuad(
    'paving',
    'metric:uv',
    pts,
    n.map((v) => v / l),
    pts.map((v) => [v[0] * 2.5, v[2] * 2.5]),
    pale,
  );
  if (lift) {
    const low = (q) => [q[0], q[1] - lift, q[2]];
    for (const [A, B] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ])
      quad4(out, 'edge', low(A), low(B), B, A, edge);
  }
}
function platform(out, tier) {
  const step = [10, 5, 2.5, 2.5][tier];
  for (let x = -60; x < 60; x += step)
    for (const [z0, z1, lift] of [
      [-12, -9, 0.3],
      [-9, 1, 0.3],
      [1, 5, 0.3],
      [5, 7, 0.15],
      [7, 10, 0],
    ]) {
      const x1 = Math.min(60, x + step),
        cx = (x + x1) / 2,
        cz = (z0 + z1) / 2;
      if (!safe(cx, cz, Math.hypot(x1 - x, z1 - z0) / 2)) continue;
      slab(out, x, x1, z0, z1, lift);
    }
}
function profile(out, points, x, y, z, depth, color, slot = 'stone', yaw = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    P = (p, d) => [x + c * p[0] + s * d, y + p[1], z - s * p[0] + c * d],
    cent = points.reduce((a, p) => a.map((v, i) => v + p[i] / points.length), [0, 0]);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    tri(out, slot, P(cent, depth / 2), P(a, depth / 2), P(b, depth / 2), color);
    tri(out, slot, P(cent, -depth / 2), P(b, -depth / 2), P(a, -depth / 2), color);
    quad4(out, slot, P(a, depth / 2), P(a, -depth / 2), P(b, -depth / 2), P(b, depth / 2), color);
  }
}
function block(out, x, y, z, w, height, depth, tier, shade = 1, yaw = 0) {
  if (!tier && !yaw) {
    abox(
      out,
      'stone',
      [x - w / 2, y, z - depth / 2],
      [x + w / 2, y + height, z + depth / 2],
      rock.map((v) => v * shade),
    );
    return;
  }
  const b = tier ? Math.min(0.16, w * 0.08, height * 0.12) : 0,
    p = b
      ? [
          [-w / 2 + b, 0],
          [w / 2 - b, 0],
          [w / 2, b],
          [w / 2, height - b],
          [w / 2 - b, height],
          [-w / 2 + b, height],
          [-w / 2, height - b],
          [-w / 2, b],
        ]
      : [
          [-w / 2, 0],
          [w / 2, 0],
          [w / 2, height],
          [-w / 2, height],
        ];
  profile(
    out,
    p,
    x,
    y,
    z,
    depth,
    rock.map((v) => v * shade),
    'stone',
    yaw,
  );
}
function bowl(out, x, y, z, w, height, depth, tier) {
  const p = [],
    n = [4, 8, 12, 18][tier];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i * Math.PI) / n;
    p.push([(Math.cos(a) * w) / 2, height + Math.sin(a) * height]);
  }
  profile(out, p, x, y, z, depth, rock);
}
function sculpture(out, tier) {
  const base = h(0, -4) + 0.695;
  for (const [a, b, z] of [
    [-60, -25, -6],
    [-16, 22, -6],
    [23, 57, -8],
  ]) {
    for (let x = a; x < b; x += tier ? 4 : b - a) {
      const end = Math.min(b, x + (tier ? 4 : b - a)),
        mid = (x + end) / 2;
      if (safe(mid, z, Math.hypot((end - x) / 2, 2.3)))
        block(out, mid, h(mid, z) + 0.695, z, end - x - 0.02, 0.55, 4.6, tier, 0.95);
    }
  }
  // Offset central pylon: three rough stone courses and its two smooth upper plates.
  const courses = tier ? [1.8, 1.65, 1.6] : [5.05];
  let y = base;
  for (const ht of courses) {
    block(out, 0, y, -5, 4.4, ht - 0.025, 2.6, tier);
    y += ht;
  }
  abox(out, 'cap', [-2.12, y, -6.36], [2.12, base + 10.4, -3.69], smooth);
  if (tier) {
    const F = facade([0, -3.68], [1, 0]);
    fbox(out, 'tablet', F, -2.13, 2.13, base + 7.67, base + 7.7, 0, 0.015, dark);
    for (const u of [-1.65, -0.85, 0.2, 1.2])
      fbox(
        out,
        'cap',
        F,
        u,
        u + 0.025,
        y,
        base + 10.4,
        0.012,
        0.024,
        smooth.map((v) => v * 0.8),
      );
  }
  bowl(out, 0, base + 0.5, -1.5, 4.9, 2.7, 2, tier);
  block(out, -3.4, base, -2, 1.4, 3.8, 1.7, tier);
  block(out, 3.2, base, -1.9, 1.15, 2.5, 1.8, tier);
  block(out, -3.5, base + 3.8, -2.2, 1.1, 0.85, 1.4, tier, 0.94);
  block(out, 3.2, base + 2.55, -1.9, 0.95, 0.9, 1.5, tier, 1.06);
  block(out, 0, base - 0.2, 2.3, 6.2, 0.55, 2.4, tier, 1.06);
  // Long asymmetrical frieze; native mapped connectors remain open between its groups.
  const items = [
    [-55, 4, 1.3, -6],
    [-49, 5, 1.6, -5],
    [-43, 4.5, 1.1, -5.5],
    [-37, 5, 2.0, -5],
    [-30, 4.8, 1.4, -5],
    [-13, 5, 1.5, -5],
    [-8.5, 4, 2.2, -6],
    [8.7, 5, 1.0, -5],
    [15, 5.5, 1.6, -5],
    [21, 4, 1.3, -5],
    [28, 5.5, 1.3, -7],
    [36, 6, 1.7, -7],
    [44, 5, 1.1, -8],
    [51, 4, 1.4, -9],
  ];
  for (let i = 0; i < items.length; i++) {
    const [x, w, ht, z] = items[i];
    if (!safe(x, z, Math.max(w / 2, 2))) continue;
    const by = h(x, z) + 0.695;
    block(out, x, by, z, w, ht, 3.4, tier, [0.92, 1, 1.07, 0.97][i % 4]);
    if (tier || i % 2 === 0)
      block(
        out,
        x + (i % 2 ? 0.25 : -0.35),
        by + ht,
        z - 0.45,
        w * 0.88,
        0.55,
        3,
        tier,
        0.94,
        ((i % 3) - 1) * 0.035,
      );
    if (tier > 1 && i % 2 === 0) bowl(out, x, by + ht + 0.55, z - 0.5, w * 0.5, 1.0, 2, tier);
  }
  if (tier)
    for (const [x, z, w, ht] of [
      [-52, -1, 1.2, 1.6],
      [-45, -1, 1.3, 1.8],
      [-33, -1, 1.5, 2],
      [-11, -1, 1.4, 2.6],
      [10, -1, 1.5, 1.9],
      [19, -1, 1.3, 1.4],
      [41, -3, 1.2, 1.8],
    ])
      if (safe(x, z, 2)) {
        const by = h(x, z) + 0.695;
        block(out, x, by, z, w, ht, 1.4, tier);
        bowl(out, x + 0.8, by, z + 0.5, w * 2, 1.1, 1.4, tier);
      }
}
function tablets(out, tier) {
  const xs = [
    -55, -51, -47, -43, -39, -35, -31, -27, -14, -10, -6, 6, 10, 14, 18, 22, 35, 39, 43, 47, 51, 55,
  ];
  for (const x of xs) {
    const z = 6;
    if (!safe(x, z, 1.7)) continue;
    const y = h(x, z) + 0.545,
      w = 2.4,
      d = 1.35;
    abox(out, 'tablet', [x - w / 2, y, z - d / 2], [x + w / 2, y + 0.14, z + d / 2], dark);
    if (tier > 1) {
      for (let j = 0; j < 7; j++) {
        const line = 1.75 - ((j * 3) % 4) * 0.12;
        abox(
          out,
          'tablet',
          [x - line / 2, y + 0.141, z - 0.43 + j * 0.135],
          [x + line / 2, y + 0.153, z - 0.41 + j * 0.135],
          dark.map((v) => v * 1.12),
        );
      }
    }
  }
}
function build(out, tier) {
  platform(out, tier);
  sculpture(out, tier);
  tablets(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
