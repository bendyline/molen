import {
  beam,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { paintHall } from './facade-painting.mjs';

const baseStone = [0.58, 0.526, 0.436];
const lightStone = [0.75, 0.645, 0.475];
const ivory = [0.88, 0.796, 0.637];
const buff = [0.774, 0.644, 0.439];
const cedar = [0.475, 0.324, 0.153];
const hardwood = [0.386, 0.266, 0.133];
const tile = [0.66, 0.338, 0.221];
const tileShade = [0.566, 0.293, 0.201];
const dark = [0.155, 0.171, 0.165];
const darkGlass = [0.133, 0.199, 0.226];
const sash = [0.559, 0.613, 0.581];
const ref = 'palette:#ffffff';

const mix = (a, b, t) => a + (b - a) * t;
const span = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const mean = (a, b) => span(a, b, 0.5);
const shift = ([x, z], y) => [x, y, z];
const scaledRing = (
  ring,
  factor,
  center = ring[0].map((_, axis) => ring.reduce((s, p) => s + p[axis] / ring.length, 0)),
) => ring.map((p) => span(center, p, factor));

function facadeFor(a, b, ordinal = 0, level = 3) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const normal = [dz / length, 0, -dx / length];
  const point = (u, y, depth = 0) => [
    a[0] + (u * dx) / length + depth * normal[0],
    y,
    a[1] + (u * dz) / length + depth * normal[2],
  ];
  return { length, normal, point, ordinal, level };
}
function facadeSheet(out, f, slot, left, right, bottom, top, color, offset) {
  const p = (u, y) => f.point(u, y, offset);
  quad(
    out,
    slot,
    [p(left, bottom), p(right, bottom), p(right, top), p(left, top)],
    f.normal,
    color,
  );
}
function facadeBar(out, f, slot, a, b, width, depth, color, offset = 0.071) {
  if (f.level === 3) {
    beam(out, slot, f.point(...a, offset), f.point(...b, offset), width, depth, color);
    return;
  }
  const [x, y] = a,
    [u, v] = b;
  const half = width / (2 * Math.hypot(x - u, y - v));
  const dx = (v - y) * half,
    dy = (x - u) * half;
  const corners = [
    [x + dx, y + dy],
    [u + dx, v + dy],
    [u - dx, v - dy],
    [x - dx, y - dy],
  ].map((p) => f.point(...p, offset));
  quad(out, slot, corners, f.normal, color);
}

function sashWindow(out, f, u, y, width, height, level, stone = false) {
  const l = u - width / 2,
    r = u + width / 2;
  facadeSheet(out, f, 'glass', l, r, y, y + height, darkGlass, 0.075);
  if (level < 2) {
    if (level === 1 && stone)
      facadeBar(
        out,
        f,
        'frame',
        [l, y + height * 0.55],
        [r, y + height * 0.55],
        0.09,
        0.06,
        sash,
        0.103,
      );
    return;
  }
  const c = stone ? sash : dark;
  for (const v of [l, u, r])
    facadeBar(out, f, 'frame', [v, y], [v, y + height], 0.055, 0.06, c, 0.096);
  for (const v of [0, 0.36, 0.68, 1])
    facadeBar(out, f, 'frame', [l, y + v * height], [r, y + v * height], 0.065, 0.06, c, 0.103);
  if (level >= 2) {
    facadeBar(
      out,
      f,
      'trim',
      [l - 0.13, y - 0.06],
      [r + 0.13, y - 0.06],
      0.1,
      0.28,
      stone ? lightStone : cedar,
      0.124,
    );
    for (const v of [l + 0.18, r - 0.19])
      facadeBar(out, f, 'frame', [v, y + 0.04], [v, y + height - 0.04], 0.032, 0.03, c, 0.106);
  }
}
function roofGable(out, ring, eave, ridge, color, eaveScale) {
  const [a, b, c, d] = scaledRing(ring, eaveScale);
  const r = mean(a, b),
    s = mean(c, d);
  for (const [p, q] of [
    [a, d],
    [c, b],
  ]) {
    const pair = p === a ? [r, s] : [s, r];
    const pts = [shift(p, eave), shift(q, eave), shift(pair[1], ridge), shift(pair[0], ridge)];
    const normal = normalFor(...pts);
    quad(out, 'tile', pts, normal[1] < 0 ? normal.map((n) => -n) : normal, color);
  }
  for (const [p, q, k] of [
    [a, b, r],
    [c, d, s],
  ]) {
    const panel = facadeFor(p, q);
    out.addTriangle(
      'plaster',
      ref,
      [shift(p, eave), shift(q, eave), shift(k, ridge)],
      panel.normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      ivory,
    );
  }
  return { a, b, c, d, r, s };
}

function dormer(out, f, u, y, depth, width, level) {
  const w = width * 0.5,
    h = level === 1 ? 0.85 : 1.15;
  const front = (z, a, k = depth) => f.point(z, a, k);
  facadeSheet(out, f, 'trim', u - w, u + w, y, y + h, lightStone, depth);
  facadeSheet(
    out,
    f,
    'glass',
    u - w * 0.62,
    u + w * 0.62,
    y + 0.11,
    y + h * 0.86,
    darkGlass,
    depth + 0.04,
  );
  if (level >= 2) {
    facadeBar(out, f, 'frame', [u, y + 0.11], [u, y + h * 0.86], 0.065, 0.065, sash, depth + 0.066);
    facadeBar(
      out,
      f,
      'frame',
      [u - w * 0.62, y + 0.51],
      [u + w * 0.62, y + 0.51],
      0.059,
      0.064,
      sash,
      depth + 0.065,
    );
  }
  const coords = [
    [-w - 0.14, h + 0.04],
    [-w * 0.67, h + 0.22],
    [-w * 0.32, h + 0.36],
    [0, h + 0.394],
    [w * 0.32, h + 0.36],
    [w * 0.67, h + 0.22],
    [w + 0.14, h + 0.04],
  ];
  const outer = level === 1 ? coords.filter((_, i) => i % 2 === 0) : coords;
  for (let i = 0; i < outer.length - 1; i++) {
    const [a, ay] = outer[i],
      [b, by] = outer[i + 1];
    const point = [
      front(u + a, y + ay, depth + 0.1),
      front(u + b, y + by, depth + 0.1),
      front(u + b * 0.67, y + by + 0.38, depth - 1.77),
      front(u + a * 0.67, y + ay + 0.38, depth - 1.77),
    ];
    const normal = normalFor(...point);
    quad(out, 'tile', point, normal[1] < 0 ? normal.map((q) => -q) : normal, tileShade);
    if (level >= 2)
      facadeBar(
        out,
        f,
        'trim',
        [u + a, y + ay],
        [u + b, y + by],
        0.1,
        0.14,
        lightStone,
        depth + 0.055,
      );
  }
  for (const d of [-1, 1]) {
    const face = [
      front(u + d * w, y, depth),
      front(u + d * w, y + h, depth),
      front(u + d * w * 0.67, y + h + 0.4, depth - 1.73),
    ];
    out.addTriangle(
      'plaster',
      ref,
      face,
      normalFor(...face),
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      buff,
    );
  }
  if (level >= 2)
    facadeBar(
      out,
      f,
      'trim',
      [u - w - 0.13, y],
      [u + w + 0.13, y],
      0.13,
      0.24,
      lightStone,
      depth + 0.065,
    );
}

function mainHall(out, site, level) {
  const ring = site.shapes.mainHall;
  const wall = 10.55;
  prism(out, 'foundation', ring, -0.92, 4.29, baseStone);
  prism(out, 'plaster', ring, 4.29, wall, buff);
  prism(out, 'trim', scaledRing(ring, 1.018), 4.18, 4.48, lightStone);
  prism(out, 'trim', scaledRing(ring, 1.028), 10.34, 10.62, lightStone);
  if (level >= 1) prism(out, 'trim', scaledRing(ring, 1.043), 10.57, 10.72, cedar);
  roofGable(out, ring, 10.68, 18.04, tile, 1.064);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      f = facadeFor(a, b, i, level);
    if (f.length < 20) {
      const center = f.length / 2;
      for (const d of [-1, 1]) {
        sashWindow(out, f, center + d * 2.16, 5.12, 1.28, 1.57, level, true);
        sashWindow(out, f, center + d * 2.16, 7.88, 1.28, 1.57, level, true);
      }
      continue;
    }
    const count = Math.round(f.length / 4.18),
      step = f.length / (count + 0.7);
    const centers = Array.from({ length: count }, (_, j) => step * (j + 0.84));
    paintHall(out, f, centers, level, wall);
    for (const u of centers) {
      sashWindow(out, f, u, 4.99, 1.34, 1.68, level, true);
      sashWindow(out, f, u, 7.94, 1.34, 1.76, level, true);
      sashWindow(out, f, u - 0.06, 1.6, 0.81, 1.21, level, true);
    }
    if (level >= 1) {
      for (const [j, u] of centers.entries()) {
        if (j % 2 === 0 || level === 3) dormer(out, f, u, 11.72, -0.59, 1.33, level);
        if (j % 2 === 1 && level === 3) dormer(out, f, u + 0.12, 14.09, -2.72, 0.96, level);
      }
      for (const u of [0.22, f.length - 0.45])
        facadeBar(out, f, 'lantern', [u, 1.16], [u, 10.61], 0.126, 0.106, [0.25, 0.32, 0.28], 0.14);
    }
    if (level >= 2 && i === 1) {
      // A small modeled extension suggests the famous projecting fresco figure.
      const u = centers[5] + 0.34;
      const foot = f.point(u - 0.16, 6.24, 0.54);
      beam(out, 'paint', f.point(u + 0.19, 6.64, 0.09), foot, 0.14, 0.18, [0.87, 0.689, 0.5]);
      sphere(out, 'paint', foot, [0.09, 0.09, 0.15], [0.82, 0.651, 0.469], 6, 4);
    }
  }
  if (level >= 2) {
    box(out, 'trim', [-1.05, 17.57, -27.6], [0.23, 18.88, -26.5], lightStone);
    box(out, 'tile', [-1.19, 18.82, -27.74], [0.38, 19.03, -26.35], tileShade);
    box(out, 'trim', [0.16, 17.08, -10.1], [0.96, 18.9, -9.37], lightStone);
    box(out, 'tile', [0.04, 18.82, -10.22], [1.08, 18.99, -9.25], tileShade);
  }
}

function frameFloor(out, f, y, y1, count, level, which) {
  const width = f.length,
    h = y1 - y,
    step = width / count;
  for (const v of [y + 0.05, y1 - 0.05])
    facadeBar(out, f, 'wood', [0.025, v], [width - 0.023, v], 0.182, 0.14, cedar);
  for (let j = 0; j <= count; j++) {
    const u = Math.min(width - 0.075, Math.max(0.08, step * j));
    facadeBar(out, f, 'wood', [u, y], [u, y1], 0.16, 0.14, cedar);
    if (j === count) continue;
    const a = step * j,
      b = step * (j + 1);
    if (level === 0 && j % 2 === 1) continue;
    if ((j + which) % 3 === 1) {
      const mid = (a + b) / 2;
      facadeBar(out, f, 'wood', [a + 0.075, y + 0.05], [mid, y1 - 0.06], 0.132, 0.13, cedar);
      facadeBar(out, f, 'wood', [b - 0.075, y + 0.05], [mid, y1 - 0.06], 0.132, 0.13, cedar);
    } else {
      const u = (a + b) / 2;
      if (level >= 1)
        sashWindow(
          out,
          f,
          u,
          y + 0.43,
          Math.min(0.94, step * 0.68),
          Math.min(1.14, h * 0.48),
          level,
          false,
        );
      else facadeSheet(out, f, 'glass', u - 0.36, u + 0.36, y + 0.56, y + 1.39, darkGlass, 0.095);
      if (level >= 2) {
        facadeBar(out, f, 'wood', [a + 0.075, y + 0.25], [u - 0.34, y + 0.73], 0.117, 0.11, cedar);
        facadeBar(out, f, 'wood', [b - 0.075, y + 0.25], [u + 0.34, y + 0.73], 0.117, 0.11, cedar);
      }
    }
    if (level === 3 && which > 0) {
      const w = step / 2;
      for (const m of [a + w / 2, a + w * 1.5]) {
        const cy = y + 0.29;
        const diamonds = [
          [m - w * 0.38, cy],
          [m, cy + 0.22],
          [m + w * 0.38, cy],
          [m, cy - 0.2],
          [m - w * 0.38, cy],
        ];
        for (let k = 0; k < 4; k++)
          facadeBar(out, f, 'wood', diamonds[k], diamonds[k + 1], 0.072, 0.076, hardwood, 0.102);
      }
    }
  }
}

function halfTimberGable(out, f, eave, ridge, level) {
  const w = f.length,
    center = w / 2,
    rise = ridge - eave;
  const top = (u) => eave + rise * (1 - Math.abs(u - center) / center);
  const shape = [
    [0, eave],
    [center, ridge],
    [w, eave],
  ];
  for (let i = 0; i < 3; i++)
    facadeBar(out, f, 'wood', shape[i], shape[(i + 1) % 3], 0.18, 0.16, cedar, 0.085);
  if (level === 0) {
    facadeSheet(
      out,
      f,
      'glass',
      center - 0.33,
      center + 0.33,
      eave + 1.63,
      eave + 2.56,
      darkGlass,
      0.095,
    );
    return;
  }
  const step = rise * 0.24;
  for (let j = 0; j < 4; j++) {
    const y = eave + step * j + 0.03;
    const reach = (w / 2) * (1 - (y - eave) / rise) - 0.09;
    facadeBar(out, f, 'wood', [center - reach, y], [center + reach, y], 0.13, 0.117, hardwood);
    const end = Math.min(ridge - 0.06, y + step);
    const aw = ((ridge - end) * center) / rise;
    const n = j === 0 ? 5 : j === 1 ? 4 : j === 2 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const u = center - aw + ((i + 0.5) * 2 * aw) / n;
      facadeBar(out, f, 'wood', [u, y], [u, Math.min(end, top(u) - 0.07)], 0.114, 0.113, cedar);
      if (i < n - 1 && level >= 2)
        facadeBar(
          out,
          f,
          'wood',
          [u, y + 0.06],
          [u + 0.63 * (aw / n), end - 0.05],
          0.107,
          0.1,
          cedar,
        );
    }
    if (j < 2)
      sashWindow(out, f, center + (j === 0 ? 0.57 : 0), y + 0.18, 0.73, 0.65, level, false);
  }
  if (level >= 2) {
    facadeBar(out, f, 'wood', [center, eave + 0.07], [center, ridge - 0.12], 0.13, 0.14, cedar);
    for (const s of [-1, 1])
      facadeBar(
        out,
        f,
        'wood',
        [center + s * 0.84, eave + 2.9],
        [center, eave + 4.77],
        0.11,
        0.12,
        cedar,
      );
  }
}

function timberWing(out, site, level) {
  const ring = site.shapes.wing;
  const pier = ring.map((p, i) => (i < 2 ? p : span(p, ring[3 - i], 0.2)));
  prism(out, 'foundation', scaledRing(pier, 0.91), -0.93, 1.52, baseStone);
  prism(out, 'plaster', scaledRing(ring, 0.982), 1.14, 3.16, ivory);
  prism(out, 'plaster', ring, 3.15, 7.76, ivory);
  const { a, b, c, d } = roofGable(out, ring, 7.8, 13.27, tile, 1.069);
  const silhouette = level === 0;
  for (const [i, v] of ring.entries()) {
    const f = facadeFor(v, ring[(i + 1) % ring.length], i, level);
    const columns = silhouette ? 3 : Math.round(f.length / 2.02);
    frameFloor(out, f, 3.19, 5.44, columns, level, 1);
    frameFloor(out, f, 5.44, 7.74, columns, level, 2);
    if (silhouette) continue;
    const low = scaledRing(ring, 0.982);
    frameFloor(
      out,
      facadeFor(low[i], low[(i + 1) % low.length], i, level),
      1.18,
      3.16,
      columns,
      level,
      0,
    );
    if (i % 2 === 1 && level >= 2) {
      for (const t of [0.3, 0.68]) {
        const u = f.length * t;
        const apex = f.point(u, 1.22, -0.07),
          heel = f.point(u, 0.1, -0.83);
        beam(out, 'wood', heel, apex, 0.22, 0.24, hardwood);
      }
      for (const u of [f.length * 0.27, f.length * 0.69])
        dormer(out, f, u, 9.15, -0.99, 0.84, level);
    }
  }
  halfTimberGable(out, facadeFor(c, d, 2, level), 7.8, 13.27, level);
  if (level >= 2) {
    halfTimberGable(out, facadeFor(a, b, 0, level), 7.8, 13.27, level);
    const pierEdge = facadeFor(pier[2], pier[3], 2, level);
    for (const v of [1.5, 3.7, 6.0, 8.5])
      facadeBar(out, pierEdge, 'trim', [v, -0.45], [v, 0.94], 0.23, 0.09, baseStone);
  }
}

export function buildTownHall(out, site, level) {
  mainHall(out, site, level);
  timberWing(out, site, level);
}
