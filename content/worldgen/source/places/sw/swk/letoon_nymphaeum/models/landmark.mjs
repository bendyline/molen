/** Present low-water basin and surviving limestone at the Letoon Nymphaeum. */

import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  rim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  grade: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
};

const paint = Object.fromEntries(
  Object.entries({
    chalk: 'b9baac',
    warm: 'c8c4ae',
    stone: 'a5a99f',
    patina: '8a9187',
    moss: '6f7b59',
    joint: '84877c',
    ledge: '98927d',
    bank: '8f9278',
    dry: 'a39b83',
    silt: '8e8e74',
    spring: 'aaa48d',
    damp: '797f68',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (x, y, t) => x + (y - x) * t;
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const tone = (a, t) => a.map((x) => x * t);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const up = [0, 1, 0];
const sample = (a, b, c = 0) => 0.5 + 0.5 * Math.sin(a * 28.248 + b * 11.293 + c * 8.387);

function triangle(out, slot, points, color, dir = up) {
  const vertices = points.map((point) => point.map(Math.fround));
  let n = normalFor(...vertices);
  if (Math.hypot(...n) < 0.9) return;
  if (n.reduce((sum, v, i) => sum + v * dir[i], 0) < 0) {
    vertices.reverse();
    n = normalFor(...vertices);
  }
  out.addTriangle(slot, '', vertices, n, undefined, color);
}

function quad(out, slot, a, b, c, d, color, dir = up) {
  triangle(out, slot, [a, b, c], color, dir);
  triangle(out, slot, [a, c, d], color, dir);
}

function cap(out, slot, ring, height, color) {
  const indices = earcut(ring.flat(), null, 2);
  if (indices.length === 0) throw Error('Could not triangulate the mapped Nymphaeum basin');
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices
      .slice(i, i + 3)
      .map((j) => ring[j])
      .map(([x, z]) => [x, height([x, z]), z]);
    triangle(out, slot, points, color);
  }
}

const boundary = site.perimeter;
const area = site.outline.reduce((sum, [x, z], i) => {
  const [u, v] = site.outline[(i + 1) % site.outline.length];
  return sum + x * v - u * z;
}, 0);
const edgeNormal = (a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    factor = Math.sign(area) / Math.hypot(dx, dz);
  return [-dz * factor, dx * factor];
};
const bank = boundary.map(({ point, height }, i) => {
  const a = edgeNormal(boundary[(i - 1 + boundary.length) % boundary.length].point, point);
  const b = edgeNormal(point, boundary[(i + 1) % boundary.length].point);
  const join = a.map((v, j) => v + b[j]);
  const n = join.map((v) => v / Math.hypot(...join));
  const rise = Math.max(0.52, a[0] * n[0] + a[1] * n[1]);
  const inward = (width) => point.map((v, j) => v + (n[j] * width) / rise);
  return { point, height: height + 0.027, inward };
});

function bedY([x, z]) {
  return (
    site.bed +
    0.045 * Math.sin(0.21 * x) +
    0.032 * Math.cos(z * 0.305) +
    0.034 * Math.sin((x + z) * 0.63)
  );
}

function bed(out, tier) {
  const width = 1.45;
  const points = bank.map(({ inward }) => inward(width));
  cap(out, 'grade', points, bedY, paint.dry);
  const start = bank.map(({ point, height }) => [point[0], height, point[1]]);
  const end = points.map((q) => [q[0], bedY(q), q[1]]);
  const mid = bank.map(({ inward, height }, i) => {
    const u = inward(width * 0.52);
    const y = mix(height, end[i][1], 0.37 + 0.11 * sample(i * 0.23, 0));
    return [u[0], y, u[1]];
  });
  for (let i = 0; i < start.length; i++) {
    const j = (i + 1) % start.length;
    const tint = 0.98 + 0.06 * sample(i / 11, 0.23);
    if (tier === 0) quad(out, 'grade', start[i], start[j], end[j], end[i], tone(paint.bank, tint));
    else {
      quad(out, 'grade', start[i], start[j], mid[j], mid[i], tone(paint.bank, tint));
      quad(
        out,
        'grade',
        mid[i],
        mid[j],
        end[j],
        end[i],
        tone(shade(paint.bank, paint.silt, 0.5), tint),
      );
    }
  }
  // The shallow drowned patch is exposed silt in the dry-season view.
  const wet = site.wetPatch;
  const [cx, cz] = wet.reduce((s, [x, z]) => [s[0] + x / wet.length, s[1] + z / wet.length], [0, 0]);
  const inner = wet.map(([x, z]) => [mix(cx, x, 0.67), mix(cz, z, 0.67)]);
  cap(out, 'grade', inner, (p) => bedY(p) + 0.048, shade(paint.silt, paint.damp, 0.45));
  for (let i = 0; i < wet.length; i++) {
    const j = (i + 1) % wet.length;
    const y = (p, rise) => [p[0], bedY(p) + rise, p[1]];
    quad(
      out,
      'grade',
      y(wet[i], 0.027),
      y(wet[j], 0.027),
      y(inner[j], 0.048),
      y(inner[i], 0.048),
      shade(paint.silt, paint.dry, 0.38),
    );
  }
  const spring = site.springFloor;
  cap(out, 'grade', spring, () => site.stagingFloor, paint.spring);
  for (let i = 0; i < spring.length; i++) {
    const a = spring[i],
      b = spring[(i + 1) % spring.length];
    const n = edgeNormal(a, b).map((v) => -v);
    quad(
      out,
      'grade',
      [a[0], bedY(a) - 0.05, a[1]],
      [b[0], bedY(b) - 0.05, b[1]],
      [b[0], site.stagingFloor, b[1]],
      [a[0], site.stagingFloor, a[1]],
      paint.ledge,
      [n[0], 0, n[1]],
    );
  }
}

function solid(out, slot, ring, base, high, color) {
  const winding = Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0),
  );
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    quad(out, slot, [x, base, z], [u, base, v], [u, high, v], [x, high, z], color, [
      (v - z) * winding,
      0,
      (x - u) * winding,
    ]);
  }
  cap(out, slot, ring, () => high, color);
}

function masonry(out, slot, a, b, width, base, high, color, offset = 0) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const direction = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const n = [-direction[1], direction[0]];
  const chamfer = Math.min(0.082, width * 0.14, d * 0.12);
  const left = -width / 2 + offset,
    right = width / 2 + offset;
  const ring = [
    [0, left + chamfer],
    [chamfer, left],
    [d - chamfer, left],
    [d, left + chamfer],
    [d, right - chamfer],
    [d - chamfer, right],
    [chamfer, right],
    [0, right - chamfer],
  ].map(([along, across]) => [
    a[0] + along * direction[0] + across * n[0],
    a[1] + along * direction[1] + across * n[1],
  ]);
  solid(out, slot, ring, base, high, color);
}

function baseline(out, slot, a, b, width, y0, y1, color) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [((b[1] - a[1]) * width) / (2 * d), (-(b[0] - a[0]) * width) / (2 * d)];
  const ring = [
    a.map((v, i) => v + n[i]),
    b.map((v, i) => v + n[i]),
    b.map((v, i) => v - n[i]),
    a.map((v, i) => v - n[i]),
  ];
  solid(out, slot, ring, y0, y1, color);
}

function wallRun(out, wall, index, tier) {
  const isSpring = wall.id.startsWith('spring');
  const low = isSpring ? site.stagingFloor - 0.12 : site.bed - 0.13;
  const top = (point) =>
    wall.height +
    (isSpring ? site.stagingFloor - 0.03 : site.bed + 0.33) +
    0.07 * Math.sin(point[0] * 0.59);
  for (let i = 1; i < wall.edge.length; i++) {
    const a = wall.edge[i - 1],
      b = wall.edge[i];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const h = top(blend(a, b, 0.5));
    const shared = tone(
      shade(paint.stone, paint.warm, 0.22 + 0.25 * sample(index, i)),
      0.97 + 0.07 * sample(i, index),
    );
    if (tier <= 1) {
      baseline(out, 'ashlar', a, b, wall.width, low, h - 0.13, shared);
      if (tier === 1)
        baseline(out, 'rim', a, b, wall.width + 0.1, h - 0.13, h, shade(shared, paint.chalk, 0.55));
      continue;
    }
    // A setback support fills the recessed joints and keeps the masonry planted.
    baseline(out, 'stone', a, b, wall.width * 0.81, low, h - 0.07, paint.joint);
    const courses = wall.height > 0.7 ? 3 : 2;
    for (let row = 0; row < courses; row++) {
      const steps = Math.max(1, Math.round(span / (tier === 2 ? 1.55 : 0.96)));
      const base = mix(low, h, row / courses),
        cap = mix(low, h, (row + 1) / courses);
      for (let j = 0; j < steps; j++) {
        const k = sample(index * 2 + i * 0.42, 3.31 * j, row);
        const from = (j + (j === 0 ? 0 : (row % 2) * 0.28)) / steps;
        const until = (j + 1 + (j + 1 === steps ? 0 : (row % 2) * 0.28)) / steps;
        const floor = row === courses - 1,
          gap = Math.min(0.012, 0.026 / span);
        const start = blend(a, b, from + gap),
          end = blend(a, b, until - gap);
        const worn = floor && k > 0.75 ? 0.11 * k : 0;
        const color = shade(shared, floor ? paint.warm : paint.patina, 0.17 + 0.35 * k);
        masonry(
          out,
          floor ? 'rim' : 'ashlar',
          start,
          end,
          wall.width * (0.91 + 0.1 * k),
          base - 0.016,
          cap - worn,
          color,
          0.024 * Math.sin(j * 4 + i),
        );
      }
    }
  }
}

function within([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i],
      [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

function fallen(out, tier) {
  if (tier === 0) return;
  for (const [i, [x, z, l, w, h]] of site.stones.entries()) {
    if (tier === 1 && i % 2 === 1) continue;
    const twist = i * 1.773;
    const tail = [x - (l / 2) * Math.sin(twist), z - (l / 2) * Math.cos(twist)];
    const head = [x + (l / 2) * Math.sin(twist), z + (l / 2) * Math.cos(twist)];
    const bottom = Math.max(
      bedY([x, z]) - 0.05,
      within([x, z], site.springFloor) ? site.stagingFloor - 0.055 : -2,
    );
    masonry(
      out,
      'stone',
      tail,
      head,
      w,
      bottom,
      bottom + h,
      tone(shade(paint.patina, paint.chalk, 0.33 + 0.23 * sample(i, 0.5)), 0.99),
    );
  }
  if (tier < 2) return;
  // Grass and moss in the former spring pool read as irregular subdued patches.
  for (const [i, [x, z, rx, rz]] of site.mossPatches.entries()) {
    const ring = Array.from({ length: 8 }, (_, k) => {
      const a = (k * Math.PI) / 4,
        scale = 0.77 + 0.31 * sample(i, k, 0.42);
      return [x + rx * scale * Math.cos(a), z + rz * scale * Math.sin(a)];
    });
    cap(
      out,
      'grade',
      ring,
      (p) => bedY(p) + 0.043,
      shade(paint.moss, paint.silt, 0.14 + 0.23 * sample(i, 0.17)),
    );
  }
}

export function buildModel(out, level) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[level];
  if (tier === undefined) throw Error('Unknown Nymphaeum detail level ' + level);
  bed(out, tier);
  for (const [index, wall] of site.walls.entries()) wallRun(out, wall, index, tier);
  fallen(out, tier);
}
export const buildSkyline = outward((out) => buildModel(out, 'skyline'), { ground: ['grade'] });
export const buildDistrict = outward((out) => buildModel(out, 'district'), { ground: ['grade'] });
export const buildStreet = outward((out) => buildModel(out, 'street'), { ground: ['grade'] });
export const buildCloseup = outward((out) => buildModel(out, 'closeup'), { ground: ['grade'] });
export const buildMaster = outward((out) => buildModel(out, 'master'), { ground: ['grade'] });
