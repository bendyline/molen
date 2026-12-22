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
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const surface = (slot, graph) => ({ slot, graph, roughness: 0.87, tint: 'multiply' });
export const surfaces = {
  mass: surface('wall', 'concrete_panel'),
  trim: surface('trim', 'concrete_plain'),
  base: surface('foundation', 'stone_granite'),
  deck: surface('roof', 'concrete_plain'),
  door: surface('door', 'wood_plain'),
  frame: surface('trim', 'metal_painted'),
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.39, metallic: 0.14 },
};
const c = {
  wall: rgb('bcb6a9'),
  light: rgb('d2cabc'),
  base: rgb('9f9b93'),
  roof: rgb('aaa99f'),
  door: rgb('5c4735'),
  shade: rgb('535858'),
  glass: ['63727d', '6b7980', '727c7d', '65747d'].map(rgb),
  metal: rgb('777471'),
};
// The mapped steps meet the mapped footway on this centerline in the civic square.
export const entranceAccess = {
  centerU: -0.6,
  width: 3.8,
  threshold: 1.22,
  lowestTread: 0.16,
  foundation: -0.3,
  landingDepth: 0.65,
  toeDepth: 2.99,
  risers: 7,
};
const center = (ring) =>
  ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const along = [Math.cos(0.05), Math.sin(0.05)];
const south = [-along[1], along[0]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const point = (a, b) => [along[0] * a + south[0] * b, along[1] * a + south[1] * b];
function span(ring) {
  const U = ring.map((p) => dot(p, along)),
    V = ring.map((p) => dot(p, south));
  return [Math.min(...U), Math.max(...U), Math.min(...V), Math.max(...V)];
}
function cap(out, slot, ring, y, color, up = true) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    const [[x, , z], [a, , b], [u, , v]] = p;
    if ((b - z) * (u - x) - (a - x) * (v - z) > 0 !== up) p.reverse();
    tri(out, slot, ...p, color);
  }
}
function volume(out, slot, r, y0, y1, color) {
  extrude(out, slot, r, y0, y1, color, { top: false });
  cap(out, slot, r, y1, color);
}
function rect(x0, x1, z0, z1) {
  return [point(x0, z0), point(x1, z0), point(x1, z1), point(x0, z1)];
}
function simplifyLine(path) {
  const a = path[0],
    b = path.at(-1),
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    length2 = dx * dx + dz * dz;
  let farthest = 0,
    max = 0.88;
  for (let i = 1; i < path.length - 1; i++) {
    const x = path[i][0] - a[0],
      z = path[i][1] - a[1];
    const t = Math.max(0, Math.min(1, (x * dx + z * dz) / length2));
    const distance = Math.hypot(x - dx * t, z - dz * t);
    if (distance > max) {
      max = distance;
      farthest = i;
    }
  }
  return farthest
    ? [
        ...simplifyLine(path.slice(0, farthest + 1)).slice(0, -1),
        ...simplifyLine(path.slice(farthest)),
      ]
    : [a, b];
}
function skylineRing(ring) {
  const from = ring[0];
  const split = ring.reduce(
    (i, p, j) =>
      Math.hypot(p[0] - from[0], p[1] - from[1]) >
      Math.hypot(ring[i][0] - from[0], ring[i][1] - from[1])
        ? j
        : i,
    1,
  );
  return [
    ...simplifyLine(ring.slice(0, split + 1)).slice(0, -1),
    ...simplifyLine([...ring.slice(split), from]).slice(0, -1),
  ];
}
function panel(out, slot, f, u0, u1, y0, y1, d, color) {
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
}
function column(out, f, u, y0, y1, r0, r1, tier) {
  const n = tier === 3 ? 12 : tier === 2 ? 8 : 4;
  const [x, , z] = f.P(u, y0, 0);
  const ring = (r) =>
    Array.from({ length: n }, (_, i) => [
      x + Math.cos((-i * Math.PI * 2) / n) * r,
      z + Math.sin((-i * Math.PI * 2) / n) * r,
    ]);
  const bottom = outwardRing(ring(r0)),
    top = outwardRing(ring(r1));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(
      out,
      'trim',
      [bottom[i][0], y0, bottom[i][1]],
      [bottom[j][0], y0, bottom[j][1]],
      [top[j][0], y1, top[j][1]],
      [top[i][0], y1, top[i][1]],
      c.light,
    );
  }
}
function entranceSteps(out, f, centerU, tier) {
  const { width, threshold, lowestTread, foundation, landingDepth, toeDepth, risers } =
    entranceAccess;
  const left = centerU - width / 2,
    right = centerU + width / 2;
  const count = tier === 1 ? 4 : risers;
  const step = (toeDepth - landingDepth) / count;
  const rise = (threshold - lowestTread) / count;
  for (let i = 0; i <= count; i++) {
    const inner = i === 0 ? -0.7 : landingDepth + (i - 1) * step;
    const outer = landingDepth + i * step;
    const y = threshold - i * rise;
    const next = i === count ? foundation : y - rise;
    const a = f.P(left, y, inner),
      b = f.P(right, y, inner),
      c1 = f.P(right, y, outer),
      d = f.P(left, y, outer);
    quad4(out, 'base', d, c1, b, a, c.base);
    quad4(out, 'base', f.P(left, next, outer), f.P(right, next, outer), c1, d, c.base);
    quad4(out, 'base', f.P(left, foundation, inner), f.P(left, foundation, outer), d, a, c.base);
    quad4(out, 'base', f.P(right, foundation, outer), f.P(right, foundation, inner), b, c1, c.base);
  }
}
function hall(out, tier) {
  const ring = tier === 0 ? skylineRing(site.body) : site.body;
  const [x0, x1, z0, z1] = span(site.body),
    g = Math.min(...site.foundationY[0]) - 0.42;
  volume(out, 'base', ring, g, 1.18, c.base);
  volume(out, 'mass', ring, 1.18, 13.72, c.wall);
  volume(out, 'deck', ring, 13.69, 14.37, c.roof);
  const f = wallFace(point(x0 + 0.45, z1 + 0.1), point(x1 - 0.45, z1 + 0.1));
  const count = Math.round(f.length / 5.85),
    step = f.length / count;
  const entry = entranceAccess.centerU - x0 - 0.45;
  for (let n = 0; n < count; n++) {
    const u = n * step,
      w = step / 2,
      mid = u + w;
    panel(
      out,
      'glass',
      f,
      u + 0.64,
      u + step - 0.64,
      4.91,
      12.8,
      0.05,
      c.glass[n % c.glass.length],
    );
    panel(
      out,
      'glass',
      f,
      u + 0.72,
      u + step - 0.74,
      1.23,
      3.64,
      0.052,
      c.glass[(n + 1) % c.glass.length],
    );
    if (tier === 0) continue;
    if (entry >= u && entry < u + step) {
      const bottom = entranceAccess.threshold;
      panel(out, 'door', f, entry - 1.28, entry + 1.28, bottom, 3.19, 0.115, c.door);
      panel(out, 'frame', f, entry - 0.027, entry + 0.027, bottom, 3.19, 0.122, c.metal);
      if (tier > 1) {
        panel(out, 'glass', f, entry - 1.12, entry - 0.13, 1.57, 2.91, 0.122, c.glass[0]);
        panel(out, 'glass', f, entry + 0.13, entry + 1.12, 1.57, 2.91, 0.122, c.glass[0]);
      }
    }
    fbox(out, 'trim', f, u + 0.1, u + 0.38, 1.24, 13.68, -0.1, 0.42, c.light);
    column(out, f, u + 0.25, 4.22, 13.49, 0.455, 0.36, tier);
    fbox(out, 'trim', f, u - 0.25, u + 0.76, 13.23, 13.68, -0.43, 0.67, c.light);
    panel(out, 'trim', f, u + 0.55, u + step - 0.55, 7.3, 7.61, 0.084, c.wall);
    panel(out, 'trim', f, u + 0.54, u + step - 0.54, 10.24, 10.59, 0.085, c.wall);
    if (tier > 1)
      for (const du of [-0.88, 0, 0.88]) {
        panel(out, 'frame', f, mid + du - 0.03, mid + du + 0.03, 4.94, 12.8, 0.1, c.metal);
        panel(out, 'frame', f, mid + du - 0.03, mid + du + 0.03, 1.29, 3.63, 0.11, c.metal);
      }
  }
  if (tier > 0) entranceSteps(out, f, entry, tier);
  fbox(out, 'trim', f, -0.1, f.length + 0.1, 13.45, 14.41, -0.7, 0.68, c.light);
  fbox(out, 'base', f, -0.1, f.length + 0.1, 3.78, 4.31, -0.5, 0.7, c.base);
  // The north face stays quiet, with gray recessed glazing against exposed concrete.
  const rear = wallFace(point(x1 - 0.6, z0 - 0.08), point(x0 + 0.6, z0 - 0.08));
  for (let j = 0; j < count; j++) {
    const a = (j * rear.length) / count + 0.74,
      b = ((j + 1) * rear.length) / count - 0.72;
    panel(out, 'glass', rear, a, b, 7.15, 10.65, 0.06, c.glass[j % c.glass.length]);
    if (tier > 1)
      panel(
        out,
        'frame',
        rear,
        (a + b) / 2 - 0.05,
        (a + b) / 2 + 0.05,
        7.15,
        10.65,
        0.075,
        c.metal,
      );
  }
}
function tower(out, tier) {
  const [x0, x1, z0, z1] = span(site.tower),
    t = rect(x0 + 0.37, x1 - 0.36, z0 + 0.4, z1 - 0.33);
  const g = Math.min(...site.foundationY[1]) - 0.45;
  volume(out, 'base', site.tower, g, 4.2, c.base);
  volume(out, 'mass', t, 4.18, 64.4, c.wall);
  volume(out, 'trim', rect(x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.05), 63.93, 64.78, c.light);
  const r = outwardRing(t);
  for (let i = 0; i < r.length; i++) {
    const f = wallFace(r[i], r[(i + 1) % r.length]);
    const cols = tier === 0 ? 3 : 5,
      dx = f.length / cols,
      rows = tier === 0 ? 9 : 18;
    for (let k = 0; k < rows; k++) {
      const y = 4.92 + (k * 57.8) / rows,
        h = 57.8 / rows;
      for (let j = 0; j < cols; j++) {
        const u = j * dx;
        panel(
          out,
          'glass',
          f,
          u + dx * 0.19,
          u + dx * 0.81,
          y + h * 0.15,
          y + h * 0.78,
          0.038,
          c.glass[(i + k + j) % c.glass.length],
        );
        if (tier > 1)
          panel(
            out,
            'frame',
            f,
            u + dx * 0.48,
            u + dx * 0.52,
            y + h * 0.15,
            y + h * 0.78,
            0.065,
            c.metal,
          );
      }
    }
    if (tier > 0) fbox(out, 'trim', f, -0.13, 0.32, 4.22, 64.73, -0.06, 0.25, c.light);
    fbox(out, 'trim', f, -0.05, 1.46, 64.63, 71.75, -1.43, 0.12, c.light);
    if (tier > 0) {
      const mid = f.length / 2;
      fbox(out, 'trim', f, mid - 0.31, mid + 0.31, 64.68, 70.96, -0.48, 0.16, c.light);
      fbox(out, 'frame', f, 1.42, f.length - 1.36, 64.82, 65.18, -0.19, 0.15, c.metal);
    }
  }
  const canopy = rect(x0, x1, z0, z1);
  volume(out, 'mass', rect(x0 + 5.6, x1 - 5.6, z0 + 5.6, z1 - 5.6), 64.2, 71.68, c.shade);
  volume(out, 'trim', canopy, 71.64, site.towerHeight, c.light);
  cap(out, 'trim', canopy, 71.64, c.light, false);
  const ctr = center(t);
  if (tier > 0)
    abox(
      out,
      'frame',
      [ctr[0] - 0.055, 72.14, ctr[1] - 0.055],
      [ctr[0] + 0.055, 76.1, ctr[1] + 0.055],
      c.metal,
    );
}
function build(out, tier) {
  hall(out, tier);
  tower(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
