/** Frank Furness's Fisher library, with its irregular masonry and two reading room roofs. */
import {
  beam,
  loft,
  normalFor,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_sandstone', metallic: 0, roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', metallic: 0, roughness: 0.87 },
  copper: { slot: 'trim', graph: 'metal_copper', metallic: 0.36, roughness: 0.68 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.44 },
};
const brick = ['9b5b55', 'a56a60', 'ac6c60', '96564d', 'a46659'].map(rgb);
const stone = ['b27b6c', 'a66c61', 'bd897a', '9f665a'].map(rgb);
const clay = ['886158', '8b6259', '875f57', '896157', '8b6159'].map(rgb);
const ashlar = rgb('725e54');
const copper = rgb('6e8f80');
const glass = rgb('444f50');
const mullion = rgb('786559');
const step = rgb('90685a');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function triangle(out, slot, points, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}

function arch(out, at, radius, spring, height, level, portal = false) {
  const n = [4, 7, 11, 19][level];
  const thickness = portal ? 0.53 : 0.26;
  const ring = (i, inset) => {
    const angle = (Math.PI * i) / n;
    return [(radius + inset) * Math.cos(angle), spring + (height + inset) * Math.sin(angle)];
  };
  const p = (a, b, depth = 0) => at(a, b, depth);
  face(out, 'glass', [p(-radius, 0), p(radius, 0), p(radius, spring), p(-radius, spring)], glass);
  for (let i = 0; i < n; i++) {
    const a = ring(i, 0);
    const b = ring(i + 1, 0);
    triangle(out, 'glass', [p(0, spring), p(...a), p(...b)], glass);
    if (level === 0) continue;
    const c = ring(i, thickness);
    const d = ring(i + 1, thickness);
    face(
      out,
      'stone',
      [p(...a, 0.106), p(...c, 0.106), p(...d, 0.106), p(...b, 0.106)],
      stone[i % stone.length],
    );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const a = side * radius - thickness;
    const b = side * radius + thickness;
    const lo = side > 0 ? a + thickness : a;
    const hi = side > 0 ? b : b - thickness;
    face(
      out,
      'stone',
      [p(lo, 0, 0.1), p(hi, 0, 0.1), p(hi, spring, 0.1), p(lo, spring, 0.1)],
      stone[1],
    );
  }
  if (level <= 1) return;
  const divisions = portal ? [-0.45, 0, 0.45] : [0];
  for (const ratio of divisions)
    beam(
      out,
      'copper',
      p(ratio * radius, 0.03, 0.145),
      p(ratio * radius, spring + height * 0.8, 0.145),
      0.1,
      0.13,
      mullion,
    );
  for (const y of portal ? [spring * 0.83, spring + height * 0.14] : [spring * 0.6])
    beam(out, 'copper', p(-radius, y, 0.14), p(radius, y, 0.14), 0.095, 0.105, mullion);
}

function frontArch(out, x, y, z, radius, spring, height, level, portal = false) {
  arch(out, (u, v, d) => [x + u, y + v, z + d], radius, spring, height, level, portal);
}

function gable(out, x0, x1, z0, z1, y, high, level, acrossX) {
  const span = acrossX ? x1 - x0 : z1 - z0;
  const p = (u, y, v) => (acrossX ? [x0 + u, y, v] : [v, y, z1 - u]);
  const v0 = acrossX ? z0 : x0;
  const v1 = acrossX ? z1 : x1;
  for (const [v, flip] of [
    [v0, true],
    [v1, false],
  ]) {
    const points = [p(0, y, v), p(span, y, v), p(span / 2, high, v)];
    if (flip) points.reverse();
    triangle(out, 'brick', points, brick[1]);
    if (level > 0)
      for (const u of [0, span])
        beam(out, 'stone', p(u, y, v), p(span / 2, high, v), 0.29, 0.32, stone[2]);
  }
  for (const [end, half] of [
    [0, -1],
    [span, 1],
  ]) {
    const n = [1, 4, 8, 12][level];
    for (let row = 0; row < n; row++) {
      const u = end + ((span / 2 - end) * row) / n;
      const u1 = end + ((span / 2 - end) * (row + 1)) / n;
      const a = y + ((high - y) * row) / n + 0.07;
      const b = y + ((high - y) * (row + 1)) / n + 0.07;
      const points = [p(u, a, v0), p(u1, b, v0), p(u1, b, v1), p(u, a, v1)];
      if (half < 0) points.reverse();
      face(out, 'tile', points, clay[(row + (half > 0 ? 1 : 0)) % clay.length]);
    }
  }
  beam(out, 'copper', p(span / 2, high + 0.1, v0), p(span / 2, high + 0.1, v1), 0.18, 0.22, copper);
}

function faceToward(out, slot, points, dir, tint) {
  const normal = normalFor(...points.slice(0, 3));
  const order =
    normal.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  face(out, slot, order, tint);
}

function cap(out, material, ring, height, tint) {
  const indices = triangulate(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => [ring[index][0], height, ring[index][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    triangle(out, material, points, tint);
  }
}

function masonry(out, ring, low, top, slot, tint, level, sideDoor = false) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (width < 0.003) continue;
    const dx = (b[0] - a[0]) / width,
      dz = (b[1] - a[1]) / width,
      normal = [dz, 0, -dx];
    const point = (fraction, y, offset = 0) => [
      a[0] + dx * width * fraction + dz * offset,
      y,
      a[1] + dz * width * fraction - dx * offset,
    ];
    const panel = (key, start, end, y0, y1, color, depth = 0) => {
      if (end <= start || y1 <= y0) return;
      faceToward(
        out,
        key,
        [
          point(start, y0, depth),
          point(end, y0, depth),
          point(end, y1, depth),
          point(start, y1, depth),
        ],
        normal,
        color,
      );
    };
    if (
      sideDoor &&
      normal[0] > 0.98 &&
      Math.min(a[1], b[1]) < site.sideEntrance.z - 1.4 &&
      Math.max(a[1], b[1]) > site.sideEntrance.z + 1.4 &&
      Math.min(a[0], b[0]) > 30.3
    ) {
      const d = site.sideEntrance;
      const f = [d.z - 1.24, d.z + 1.24]
        .map((z) => (z - a[1]) / (b[1] - a[1]))
        .sort((a, b) => a - b);
      const head = d.sill + 2.95;
      panel(slot, 0, f[0], low, top, tint);
      panel(slot, f[1], 1, low, top, tint);
      panel(slot, f[0], f[1], low, d.sill, tint);
      panel(slot, f[0], f[1], head, top, tint);
      panel('glass', f[0], f[1], d.sill, head, glass, -0.04);
      for (const x of [f[0], (f[0] + f[1]) / 2, f[1]]) {
        panel('copper', x - 0.045 / width, x + 0.045 / width, d.sill, head, mullion, 0.013);
      }
      panel('copper', f[0], f[1], head - 0.065, head + 0.052, copper, 0.013);
    } else {
      panel(slot, 0, 1, low, top, tint);
    }
    if (slot !== 'brick' || level === 0 || width < 2.7) continue;
    for (const y of [2.74, top - 1.43, top - 0.49])
      panel('stone', 0, 1, y, y + 0.22, stone[1], 0.057);
    const count = Math.max(1, Math.round(width / 5.5));
    for (let j = 0; j < count; j++) {
      const center = (j + 0.5) / count;
      const radius = Math.min(1.38, width / (count * 3.05));
      const archFace = (y) => (u, v, d) => [
        a[0] + dx * (width * center - u) + dz * (d + 0.067),
        y + v,
        a[1] + dz * (width * center - u) - dx * (d + 0.067),
      ];
      arch(out, archFace(top - 8.12), radius, 4.68, 1.16, Math.min(level, 2));
      if (level > 1) arch(out, archFace(3.63), radius * 0.85, 2.53, 0.87, 1);
    }
  }
}

function apse(out, level) {
  const ring = site.apse;
  const center = [-26.18, 0.03];
  const resize = (scale) =>
    ring.map(([x, z]) => [
      center[0] + (x - center[0]) * scale,
      center[1] + (z - center[1]) * scale,
    ]);
  const profile = (height, scale) =>
    resize(scale)
      .reverse()
      .map(([x, z]) => [x, height, z]);
  const upper = resize(0.81);
  masonry(out, ring, 1.42, 6.43, 'stone', ashlar, 0);
  masonry(out, resize(1.008), 6.43, 6.94, 'stone', stone[0], 0);
  loft(out, 'tile', [profile(6.94, 1.01), profile(9.46, 0.814)], clay[2], { cap: false });
  loft(out, 'copper', [profile(6.92, 1.018), profile(7.07, 1.018)], copper, { cap: false });
  masonry(out, upper, 9.46, 19.39, 'brick', brick[1], 0);
  masonry(out, resize(0.816), 13.65, 13.89, 'stone', stone[1], 0);
  loft(out, 'tile', [profile(19.39, 0.817), profile(24.72, 0.11), profile(26.04, 0.023)], clay[2], {
    cap: false,
  });
  for (const [index, a] of upper.entries()) {
    const b = upper[(index + 1) % upper.length];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (span < 2.15 || Math.min(a[0], b[0]) > center[0] - 0.35) continue;
    const dx = (b[0] - a[0]) / span,
      dz = (b[1] - a[1]) / span;
    const normal = [dz, 0, -dx];
    const at = (u, y, d) => [
      (a[0] + b[0]) * 0.5 - u * dx + d * dz,
      y,
      (a[1] + b[1]) * 0.5 - u * dz - d * dx,
    ];
    const w = span * 0.4;
    const peak = at(0, 21.64, 0.085);
    triangle(out, 'brick', [at(-w, 19.39, 0.073), at(w, 19.39, 0.073), peak], brick[2]);
    const back = at(0, 21.55, -1.46);
    for (const sign of [-1, 1]) {
      const eave = at(sign * w, 19.39, 0.084);
      const rear = at(sign * w, 20.35, -1.46);
      faceToward(out, 'tile', [eave, rear, back, peak], [0, 1, 0], clay[0]);
      if (level > 0) beam(out, 'stone', eave, peak, 0.12, 0.18, stone[0]);
    }
    if (level > 0) {
      const pane = (y) => (u, v, d) => at(u, y + v, d + 0.083);
      const radius = Math.min(1.12, span * 0.22);
      arch(out, pane(10.04), radius, 1.82, 0.83, Math.min(level, 2));
      arch(out, pane(16.45), radius * 0.87, 1.42, 0.81, Math.min(level, 2));
      faceToward(
        out,
        'glass',
        [
          at(-radius * 0.49, 14.13, 0.082),
          at(radius * 0.49, 14.13, 0.082),
          at(radius * 0.49, 15.34, 0.082),
          at(-radius * 0.49, 15.34, 0.082),
        ],
        normal,
        glass,
      );
    }
  }
}

function fittedTower(out, level) {
  const sx = 0.94,
    sz = 0.918;
  const point = ([x, y, z]) => [-10.22 + sx * (x + 9.89), y, 11.86 + sz * (z - 11.15)];
  const normal = ([x, y, z]) => normalize([x / sx, y, z / sz]);
  const transformed = {
    addQuad(slot, ref, points, n, uv, color) {
      out.addQuad(slot, ref, points.map(point), normal(n), uv, color);
    },
    addTriangle(slot, ref, points, n, uv, color) {
      out.addTriangle(slot, ref, points.map(point), normal(n), uv, color);
    },
    addConvexPolygon(slot, ref, points, n, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(point), normal(n), uv, color);
    },
  };
  tower(transformed, level);
}

function tower(out, level) {
  const x = -9.89;
  const z = 11.15;
  const t = 5.07;
  box(out, 'stone', [x - t - 0.25, 0, z - t - 0.22], [x + t + 0.24, 2.3, z + t + 0.26], stone[3]);
  box(out, 'brick', [x - t, 2.1, z - t], [x + t, 30.88, z + t], brick[0]);
  box(
    out,
    'stone',
    [x - t - 0.32, 24.57, z - t - 0.32],
    [x + t + 0.32, 24.96, z + t + 0.32],
    stone[0],
  );
  box(
    out,
    'stone',
    [x - t - 0.44, 27.37, z - t - 0.44],
    [x + t + 0.44, 27.96, z + t + 0.44],
    stone[1],
  );
  box(
    out,
    'brick',
    [x - t - 0.59, 29.09, z - t - 0.59],
    [x + t + 0.59, 31.01, z + t + 0.59],
    brick[1],
  );
  for (const side of [-1, 1]) {
    for (const shift of [-4.82, 0, 4.82]) {
      const xt = x + shift;
      const zt = z + side * 5.17;
      box(out, 'brick', [xt - 0.66, 30.7, zt - 0.62], [xt + 0.66, 31.14, zt + 0.62], brick[2]);
      loft(
        out,
        'stone',
        [
          [31.09, 0.7],
          [31.35, 0.61],
          [31.81, 0.1],
        ].map(([y, radius]) => radialRing(y, radius, radius, 4, [xt, zt], Math.PI / 4)),
        stone[1],
      );
    }
  }
  const turretX = x - t + 0.58;
  const turretZ = z + t - 0.78;
  box(
    out,
    'brick',
    [turretX - 0.69, 20.0, turretZ - 0.68],
    [turretX + 0.69, 32.28, turretZ + 0.68],
    brick[2],
  );
  box(
    out,
    'stone',
    [turretX - 0.83, 31.9, turretZ - 0.84],
    [turretX + 0.83, 32.29, turretZ + 0.84],
    stone[0],
  );
  loft(
    out,
    'brick',
    [
      [32.25, 1.08],
      [32.82, 1.06],
      [33.05, 0.89],
    ].map(([y, r]) => radialRing(y, r, r, 4, [turretX, turretZ], Math.PI / 4)),
    brick[0],
  );
  if (level === 0) return;
  frontArch(out, x, 12.78, z + t + 0.055, 2.22, 6.0, 2.45, level, true);
  frontArch(out, x, 4.25, z + t + 0.055, 1.28, 2.48, 1.18, level);
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 1.77;
    frontArch(out, u, 25.04, z + t + 0.055, 0.63, 1.12, 0.64, level);
    if (level > 1)
      box(out, 'brick', [u - 0.4, 29.0, z + t - 0.05], [u + 0.4, 31.91, z + t + 0.72], brick[i]);
  }
  if (level < 2) return;
  const pt = (a, b) => [x + Math.cos(a) * 1.06, 20.42 + Math.sin(a) * 1.06, z + t + b];
  for (let i = 0; i < 14; i++)
    beam(
      out,
      'stone',
      pt((i * Math.PI) / 7, 0.25),
      pt(((i + 1) * Math.PI) / 7, 0.25),
      0.13,
      0.15,
      stone[0],
    );
}

function porch(out, level) {
  const ring = site.porch;
  const [west, east] = site.stairs.x;
  const [back, front] = site.stairs.z;
  const { first, last } = site.stairs;
  const count = level === 0 ? 4 : site.stairs.count;
  for (let i = 0; i < count; i++) {
    const z = (front - back) / count;
    const y = first + ((last - first) * i) / (count - 1);
    box(
      out,
      'stone',
      [west, site.foundationY, front - (i + 1) * z],
      [east, y, front - i * z],
      step,
    );
  }
  // The wall behind the arch remains dark and slightly recessed from the stair landing.
  for (const [a, b] of [
    [-5.17, -4.35],
    [1.15, 1.92],
  ]) {
    box(out, 'stone', [a, site.foundationY, 20.57], [b, 9.86, 24.93], stone[1]);
    box(out, 'stone', [a - 0.064, last, 24.77], [b + 0.064, last + 1.45, 26.38], stone[2]);
  }
  box(out, 'stone', [-4.35, 7.49, 20.58], [1.15, 9.87, 24.93], stone[1]);
  box(out, 'stone', [-4.35, site.foundationY, 20.57], [1.15, last, 24.94], stone[2]);
  box(out, 'stone', [-4.36, last, 20.55], [1.16, 7.5, 24.48], stone[3]);
  frontArch(out, -1.61, last + 0.155, 24.58, 2.42, 2.73, 2.78, level, true);
  cap(out, 'stone', ring, 9.87, stone[0]);
  gable(out, -5.52, 2.16, 20.42, 24.96, 9.79, 13.33, level, true);
}

function build(out, level) {
  masonry(out, site.outline, site.foundationY, 1.42, 'stone', ashlar, 0, true);
  masonry(out, site.main, 1.42, 18.78, 'brick', brick[1], level);
  cap(out, 'tile', site.main, 18.78, clay[2]);
  gable(out, -25.4, 20.58, -10.45, 10.89, 18.78, 27.72, level, false);
  gable(out, 2.0, 19.58, 4.3, 19.7, 18.83, 27.45, level, true);
  masonry(out, site.stacks, 1.42, 13.65, 'brick', brick[0], level);
  cap(out, 'tile', site.stacks, 13.65, clay[1]);
  gable(out, 21.25, 30.51, -15.8, 15.29, 13.65, 17.92, level, true);
  apse(out, level);
  fittedTower(out, level);
  porch(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
