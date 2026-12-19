/** The mapped Agora portico remnants and photographed wet-season basin at Letoon. */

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
  water: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'seasonal-standing-water',
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.9],
    roughness: 0.24,
    metallic: 0.0,
    doubleSided: true,
  },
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
    dry: 'a6977e',
    silt: '8b846c',
    spring: 'aaa48d',
    damp: '6f7059',
    pool: '617675',
    shore: '6f7864',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (x, y, t) => x + (y - x) * t;
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const tone = (a, t) => a.map((x) => x * t);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const up = [0, 1, 0];
const sample = (a, b, c = 0) => 0.5 + 0.5 * Math.sin(a * 28.248 + b * 11.293 + c * 8.387);

function triangle(out, slot, points, color, dir = up, softGround = false) {
  const vertices = points.map((point) => point.map(Math.fround));
  let n = normalFor(...vertices);
  if (Math.hypot(...n) < 0.9) return;
  if (n.reduce((sum, v, i) => sum + v * dir[i], 0) < 0) {
    vertices.reverse();
    n = normalFor(...vertices);
  }
  if (softGround) {
    const slope = [n[0] * 0.24, 0.76 + n[1] * 0.24, n[2] * 0.24];
    n = slope.map((v) => v / Math.hypot(...slope));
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

const waterY = site.waterLevel;
const bedY = ([x, z]) => site.bed + 0.036 * Math.sin(0.21 * x) + 0.047 * Math.cos(z * 0.315);
const m = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function ground(out) {
  const wet = site.waterOutline;
  const early = site.perimeter.map(({ point, height }) => [point[0], height + 0.033, point[1]]);
  const shore = wet.map(([x, z]) => [x, waterY - 0.012, z]);
  const surface = [...early, ...shore];
  const indices = earcut(
    surface.flatMap(([x, , z]) => [x, z]),
    [early.length],
    2,
  );
  if (!indices.length) throw Error('Could not fit the surveyed Agora bank');
  for (let i = 0; i < indices.length; i += 3) {
    const edge = indices.slice(i, i + 3).map((j) => surface[j]);
    const k = sample(i * 0.13, 2, 7);
    const c = tone(shade(paint.dry, paint.bank, 0.23 + 0.2 * k), 0.97 + 0.055 * k);
    triangle(out, 'grade', edge, c, up, true);
  }
  cap(out, 'grade', wet, bedY, paint.damp);
  const center = wet.reduce((p, v) => p.map((x, i) => x + v[i] / wet.length), [0, 0]);
  const innerWater = wet.map((p) => m(center, p, 0.9));
  cap(out, 'water', innerWater, () => waterY, paint.pool);
  for (let i = 0; i < wet.length; i++) {
    const j = (i + 1) % wet.length;
    const wp = ([x, z]) => [x, waterY, z];
    const c = shade(paint.pool, paint.shore, 0.12 + 0.22 * sample(i * 0.73, 0));
    quad(out, 'water', wp(wet[i]), wp(wet[j]), wp(innerWater[j]), wp(innerWater[i]), c);
  }
}

function solid(out, slot, ring, low, high, color) {
  const winding = Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0),
  );
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    quad(out, slot, [x, low, z], [u, low, v], [u, high, v], [x, high, z], color, [
      (v - z) * winding,
      0,
      (x - u) * winding,
    ]);
  }
  cap(out, slot, ring, () => high, color);
}

function masonry(out, slot, a, b, width, base, high, color, chamfer = 0) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    w = width / 2;
  const direction = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [-direction[1], direction[0]];
  const c = Math.min(chamfer, length * 0.15, w * 0.23);
  const shape =
    c > 0
      ? [
          [0, -w + c],
          [c, -w],
          [length - c, -w],
          [length, -w + c],
          [length, w - c],
          [length - c, w],
          [c, w],
          [0, w - c],
        ]
      : [
          [0, -w],
          [length, -w],
          [length, w],
          [0, w],
        ];
  const ring = shape.map(([along, across]) => [
    a[0] + along * direction[0] + across * n[0],
    a[1] + along * direction[1] + across * n[1],
  ]);
  solid(out, slot, ring, base, high, color);
}

function wallRun(out, wall, index, tier) {
  const low = site.bed - 0.16;
  const shades = [paint.stone, paint.patina, paint.chalk, paint.warm];
  for (let i = 1; i < wall.edge.length; i++) {
    const a = wall.edge[i - 1],
      b = wall.edge[i];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const top = wall.height - 0.43 + 0.12 * sample(index, i) - 0.055;
    const toneFor = (j, k) =>
      shade(shades[(index + j + k) % shades.length], paint.warm, 0.16 + 0.13 * sample(i, j, k));
    if (tier < 2) {
      masonry(out, 'ashlar', a, b, wall.width, low, top, toneFor(i, 0));
      if (tier === 1)
        masonry(out, 'rim', a, b, wall.width + 0.04, top - 0.082, top + 0.06, toneFor(i, 2));
      continue;
    }
    masonry(out, 'stone', a, b, wall.width * 0.79, low, top - 0.1, paint.joint);
    const courses = tier === 3 ? 4 : 3,
      units = Math.max(1, Math.round(length / (tier === 3 ? 0.99 : 1.58)));
    for (let j = 0; j < courses; j++) {
      for (let k = 0; k < units; k++) {
        const step = (j % 2) * 0.24;
        const first = (k + (k === 0 ? 0 : step)) / units,
          last = (k + 1 + (k === units - 1 ? 0 : step)) / units;
        const gap = 0.013 / length;
        const floor = mix(low, top, j / courses) - 0.01;
        const wear = j === courses - 1 ? 0.08 * sample(index, i, k) : 0;
        const crown = mix(low, top, (j + 1) / courses) - wear;
        masonry(
          out,
          j === courses - 1 ? 'rim' : 'ashlar',
          m(a, b, first + gap),
          m(a, b, last - gap),
          wall.width * (0.9 + 0.13 * sample(i, k, j)),
          floor,
          crown,
          toneFor(j, k),
          0.078,
        );
      }
    }
  }
}

function drum(out, x, z, profile, colorFor, segments, twist, crumble) {
  const ring = ([y, r], j) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (i * 2 * Math.PI) / segments + twist;
      const rough = 1 + crumble * (sample(i, j, 0.36) - 0.5);
      return [
        x + r * Math.cos(a) * rough,
        y + (j === profile.length - 1 ? crumble * 0.43 * (sample(i, j, 0.2) - 0.5) : 0),
        z + r * Math.sin(a) * rough,
      ];
    });
  const levels = profile.map(ring);
  for (let k = 1; k < levels.length; k++) {
    const a = levels[k - 1],
      b = levels[k];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      const n = [a[i][0] + a[j][0] - 2 * x, 0, a[i][2] + a[j][2] - 2 * z];
      const color = tone(colorFor(k), 0.95 + 0.085 * sample(i, k));
      quad(out, k < 3 ? 'stone' : 'rim', a[i], a[j], b[j], b[i], color, n);
    }
  }
  out.addConvexPolygon(
    'rim',
    'palette:#ffffff',
    levels.at(-1).slice().reverse(),
    up,
    (p) => [p[0], p[2]],
    colorFor(profile.length - 1),
  );
}

function columns(out, row, ri, tier) {
  const floor = waterY - 0.064;
  for (const [i, [x, z, visible]] of row.bases.entries()) {
    const a = [x, z],
      next = row.bases[i + 1];
    const span = next && Math.hypot(next[0] - x, next[1] - z);
    if (tier > 0 && span && span < 3.65)
      masonry(
        out,
        'stone',
        a,
        next.slice(0, 2),
        0.88,
        site.bed - 0.12,
        floor - 0.07,
        shade(paint.stone, paint.damp, 0.32),
      );
    const r = 0.31 + 0.135 * sample(ri, i),
      h = waterY + visible;
    const shadeAt = (k) =>
      shade(k === 1 ? paint.stone : paint.chalk, paint.warm, 0.24 + 0.39 * sample(ri, i, k));
    if (tier === 0) {
      drum(
        out,
        x,
        z,
        [
          [waterY - 0.11, r * 1.02],
          [h, r * 0.86],
        ],
        shadeAt,
        3,
        i * 0.63,
        0.02,
      );
    } else if (tier === 1) {
      drum(
        out,
        x,
        z,
        [
          [floor - 0.07, r * 1.28],
          [floor + 0.12, r * 1.28],
          [h, r * 0.81],
        ],
        shadeAt,
        6,
        i * 0.43,
        0.036,
      );
    } else {
      masonry(
        out,
        'stone',
        [x - r * 1.13, z],
        [x + r * 1.15, z],
        r * 2.25,
        site.bed - 0.13,
        floor + 0.02,
        paint.patina,
        0.08,
      );
      const upper = h - Math.min(0.29, visible * 0.45);
      drum(
        out,
        x,
        z,
        [
          [floor, r * 1.24],
          [floor + 0.075, r * 1.24],
          [floor + 0.12, r * 1.12],
          [floor + 0.17, r * 0.93],
          [upper, r * 0.87],
          [h, r * 0.8],
        ],
        shadeAt,
        tier === 2 ? 10 : 16,
        i * 0.61,
        0.13,
      );
    }
  }
}

function fragments(out, tier) {
  if (tier < 2) return;
  for (const [i, [x, z, s]] of site.stones.entries()) {
    const a = i * 2.812,
      rad = s * 0.39;
    const u = Math.sin(a),
      v = Math.cos(a);
    const base = bedY([x, z]) - 0.085;
    const h = s * (0.49 + 0.22 * sample(i, 0.72));
    masonry(
      out,
      'stone',
      [x - u * rad, z - v * rad],
      [x + u * rad, z + v * rad],
      s * 0.69,
      base,
      base + h,
      shade(paint.stone, paint.patina, 0.28 + 0.46 * sample(i, 0.37)),
      0.077,
    );
  }
}

export function buildModel(out, name) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[name];
  if (tier === undefined) throw Error('Unknown Agora detail level ' + name);
  ground(out);
  for (const [i, row] of site.baseRows.entries()) columns(out, row, i, tier);
  for (const [i, row] of site.walls.entries()) wallRun(out, row, i, tier);
  fragments(out, tier);
}
export const buildSkyline = outward((out) => buildModel(out, 'skyline'), { ground: ['grade'], open: ['water'] });
export const buildDistrict = outward((out) => buildModel(out, 'district'), { ground: ['grade'], open: ['water'] });
export const buildStreet = outward((out) => buildModel(out, 'street'), { ground: ['grade'], open: ['water'] });
export const buildCloseup = outward((out) => buildModel(out, 'closeup'), { ground: ['grade'], open: ['water'] });
export const buildMaster = outward((out) => buildModel(out, 'master'), { ground: ['grade'], open: ['water'] });
