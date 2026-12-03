/** Extant San Biagio shell and its connected Temple of Demeter footing. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import foundation from '../foundation-plan.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_ashlar', 0.94),
  footing: surface('foundation', 'stone_limestone_weathered', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.93),
  iron: surface('door', 'metal_painted', 0.83),
};

const color = palette({
  wall: 'cfaa72',
  pale: 'e6c590',
  warm: 'c79e69',
  repair: 'b58b59',
  stone: 'c4b193',
  stoneLight: 'd2c1a1',
  stoneDark: 'a9957b',
  joint: '9a7d59',
  shade: '38332b',
  ridge: 'a78b76',
  clay: '958377',
  warmTile: 'a7836e',
  coolTile: '817870',
  iron: '554a40',
});
const s = site.body;
const point = (u, y, v) => [
  u * site.east[0] + v * site.south[0],
  y,
  u * site.east[1] + v * site.south[1],
];
const front = point(-1, 0, 0);
const rear = point(1, 0, 0);
const up = [0, 1, 0];
const tone = (seed) => ((13 * seed * seed + 19 * seed + 12) % 127) / 126;
const tint = (a, b, f) => a.map((p, i) => mix(p, b[i], f));

function box(out, slot, u, y, v, U, Y, V, shade, bevel = 0) {
  function ring(h, b) {
    return [
      [u + b, v + b],
      [u + b, V - b],
      [U - b, V - b],
      [U - b, v + b],
    ].map(([x, z]) => point(x, h, z));
  }
  const rings = bevel
    ? [ring(y, bevel), ring(y + bevel, 0), ring(Y - bevel, 0), ring(Y, bevel)]
    : [ring(y, 0), ring(Y, 0)];
  loft(out, slot, rings, shade);
}

function panel(out, slot, axis, outer, holes, direction, shade) {
  const points = outer.concat(...holes);
  let offset = outer.length;
  const starts = holes.map((hole) => {
    const index = offset;
    offset += hole.length;
    return index;
  });
  const indices = earcut(points.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => axis(...points[j])),
      direction,
      shade,
    );
  }
}

function arch(v, low, spring, crown, half, slices, pointed = false) {
  const result = [
    [v - half, low],
    [v + half, low],
  ];
  for (let i = 0; i <= slices; i++) {
    const a = (Math.PI * i) / slices;
    const z = Math.cos(a);
    const rising = pointed
      ? Math.sqrt(Math.max(0, 1.48 ** 2 - (Math.abs(z) + 0.48) ** 2)) / 1.4
      : Math.sin(a);
    result.push([v + half * z, mix(spring, crown, rising)]);
  }
  return result;
}

function circle(v, y, r, slices) {
  return Array.from({ length: slices }, (_, i) => {
    const a = (2 * Math.PI * i) / slices;
    return [v + r * Math.cos(a), y + r * Math.sin(a)];
  });
}

function setBack(out, hole, distance, shade = color.shade) {
  const p = ([v, y], d) => point(s.start + d, y, v);
  for (let i = 0; i < hole.length; i++) {
    const h = hole[i];
    const j = hole[(i + 1) % hole.length];
    const inward = point(0, j[0] - h[0], h[1] - j[1]);
    face(out, 'wall', [p(h, 0), p(j, 0), p(j, distance), p(h, distance)], inward, color.joint);
  }
  panel(out, 'wall', (v, y) => p([v, y], distance), hole, [], front, shade);
}

function moulding(out, inner, outer, n, first, last, depth) {
  for (let i = first; i < last; i++) {
    const j = (i + 1) % inner.length;
    const shade = tint(color.pale, color.repair, tone(i + 2) * 0.32);
    const lip = (k) => outer[k].map((v, axis) => mix(v, inner[k][axis], 0.13));
    face(
      out,
      'wall',
      [outer[i], lip(i), lip(j), outer[j]].map(([v, y]) => point(s.start - depth - 0.001, y, v)),
      n,
      color.joint,
    );
    const pts = [lip(i), inner[i], inner[j], lip(j)];
    face(
      out,
      'wall',
      pts.map(([v, y]) => point(s.start - depth, y, v)),
      n,
      shade,
    );
    for (const side of [inner, outer]) {
      const [v, y] = side[i];
      const [w, h] = side[j];
      face(
        out,
        'wall',
        [
          point(s.start - depth, y, v),
          point(s.start, y, v),
          point(s.start, h, w),
          point(s.start - depth, h, w),
        ],
        point(0, h - y, v - w),
        tint(shade, color.joint, 0.25),
      );
    }
  }
}

function gable(upper, low = 0.1) {
  return [
    [s.north, low],
    [s.south, low],
    [s.south, s.eaves],
    [s.center, upper],
    [s.north, s.eaves],
  ];
}

function frontWall(out, level) {
  const n = [4, 6, 10, 16][level];
  const v = s.center;
  const door = arch(v, 0.12, 2.53, 3.37, 0.75, n, true);
  const oculus = circle(v, 5.99, 0.29, n + 4);
  const lights = [-3.19, 3.12].map((offset) => arch(v + offset, 4.88, 5.98, 6.24, 0.235, n));
  const holes = [door, oculus, ...lights];
  panel(out, 'wall', (v0, y) => point(s.start, y, v0), gable(s.ridge), holes, front, color.wall);
  for (const [i, hole] of holes.entries()) setBack(out, hole, i === 0 ? 0.32 : 0.28);

  if (level > 0) {
    moulding(out, door, arch(v, 0.12, 2.54, 3.54, 0.89, n, true), front, 1, n + 3, 0.034);
    moulding(out, oculus, circle(v, 5.99, 0.46, n + 4), front, 0, n + 4, 0.029);
    const inner = arch(v, 5.21, 6.1, 7.13, 0.87, n);
    const outer = arch(v, 5.16, 6.12, 7.36, 1.08, n);
    moulding(out, inner, outer, front, 1, n + 3, 0.028);
    for (const [i, light] of lights.entries()) {
      const offset = [-3.19, 3.12][i];
      moulding(out, light, arch(v + offset, 4.88, 5.98, 6.47, 0.41, n), front, 2, n + 2, 0.023);
    }
  }

  if (level === 0) {
    box(out, 'iron', s.start + 0.19, 0.13, v - 0.61, s.start + 0.23, 2.52, v + 0.61, color.iron);
  } else {
    for (let i = -3; i <= 3; i++) {
      const z = v + 0.204 * i;
      const y = 2.51 + 0.75 * Math.pow(Math.max(0, 1 - (i / 3.6) ** 2), 0.67);
      box(out, 'iron', s.start + 0.14, 0.13, z - 0.042, s.start + 0.22, y, z + 0.042, color.iron);
    }
    box(out, 'iron', s.start + 0.155, 0.49, v - 0.69, s.start + 0.205, 0.57, v + 0.69, color.iron);
    box(out, 'iron', s.start + 0.155, 2.28, v - 0.69, s.start + 0.205, 2.33, v + 0.69, color.iron);
  }
  if (level > 1) {
    for (const [i, [z, y]] of [
      [-4.65, 3.78],
      [-1.87, 4.06],
      [1.76, 4.0],
      [4.44, 4.32],
    ].entries()) {
      box(
        out,
        'iron',
        s.start - 0.009,
        y,
        v + z,
        s.start + 0.012,
        y + 0.23 + i * 0.018,
        v + z + 0.078,
        color.shade,
      );
    }
  }
  alterations(
    out,
    level,
    (u, y, d) => point(s.start - d, y, u),
    front,
    s.north + 0.15,
    s.south - 0.1,
    (u, y) => {
      return (
        y < s.eaves &&
        !(Math.abs(u - v) < 1.22 && (y < 3.72 || y > 4.65)) &&
        !(Math.abs(u - v + 3.19) < 0.55 && y > 4.61 && y < 6.61) &&
        !(Math.abs(u - v - 3.12) < 0.55 && y > 4.61 && y < 6.61)
      );
    },
  );
}

function alterations(out, level, axis, normal, low, high, clear) {
  if (level < 2) return;
  const rows = level === 3 ? 19 : 10;
  const count = Math.ceil((high - low) / (level === 3 ? 0.67 : 1.29));
  const length = (high - low) / count;
  const rise = 7.05 / rows;
  for (let i = 0; i < rows; i++) {
    const y = 0.13 + i * rise;
    for (let j = 0; j < count; j++) {
      const seed = i * count + j;
      const weight = tone(seed);
      if (weight < 0.45) continue;
      const u = low + (j + 0.24 * (i % 2)) * length;
      const U = Math.min(high, u + length * (0.52 + 0.39 * tone(seed + 6)));
      const Y = y + rise * (0.62 + 0.25 * weight);
      if (
        ![
          [u, y],
          [u, Y],
          [U, y],
          [U, Y],
        ].every(([x, z]) => clear(x, z))
      )
        continue;
      const shade = tint(color.wall, weight > 0.8 ? color.repair : color.pale, 0.48 * weight);
      face(
        out,
        'wall',
        [
          axis(u, y, 0.006),
          axis(U, y + 0.02, 0.006),
          axis(U - 0.02, Y, 0.006),
          axis(u + 0.025, Y, 0.006),
        ],
        normal,
        shade,
      );
    }
  }
}

function walls(out, level) {
  const count = [4, 7, 13, 24][level];
  const apse = site.apse;
  const p = [[s.end, apse[0][1]], ...apse.slice(1, -1), [s.end, apse.at(-1)[1]]];
  const edgeCount = p.length - 1;
  // Densify the measured arc without introducing a second footprint at any tier.
  const arc = [
    p[0],
    ...Array.from({ length: edgeCount }, (_, i) => {
      const a = p[i],
        b = p[i + 1];
      return Array.from({ length: Math.ceil(count / edgeCount) }, (_, j) => {
        const t = (j + 1) / Math.ceil(count / edgeCount);
        return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
      });
    }).flat(),
  ];
  for (const [v, sign] of [
    [s.north, -1],
    [s.south, 1],
  ]) {
    const aim = point(0, 0, sign);
    const axis = (u, y, d = 0) => point(u, y, v + sign * d);
    const holes = (sign > 0 ? [-7.95, -3.05, 5.45, 8.45] : [-6.1, 2.31, 8.19]).map((u, i) =>
      arch(u, 4.56 + 0.13 * (i % 2), 5.19, 5.3, 0.078, 4),
    );
    panel(
      out,
      'wall',
      axis,
      [
        [s.start, 0.12],
        [s.end, 0.12],
        [s.end, s.eaves],
        [s.start, s.eaves],
      ],
      holes,
      aim,
      color.wall,
    );
    for (const h of holes) {
      panel(out, 'wall', (u, y) => axis(u, y, -0.13), h, [], aim, color.shade);
      for (let j = 0; j < h.length; j++) {
        const [u, y] = h[j];
        const [U, Y] = h[(j + 1) % h.length];
        face(
          out,
          'wall',
          [axis(u, y), axis(U, Y), axis(U, Y, -0.13), axis(u, y, -0.13)],
          point(Y - y, u - U, 0),
          color.joint,
        );
      }
    }
    alterations(out, level, axis, aim, s.start + 0.05, s.end - 0.08, (u, y) => {
      return y < 4.45 || y > 5.55 || holes.every((h) => Math.abs(h[0][0] - u) > 0.44);
    });
  }
  panel(out, 'wall', (v, y) => point(s.end, y, v), gable(s.ridge), [], rear, color.wall);
  const apseHeight = 6.82;
  for (let j = 1; j < arc.length; j++) {
    const [a, v] = arc[j - 1];
    const [b, w] = arc[j];
    const facing = point(w - v, 0, a - b);
    const bands = level < 2 ? 1 : level === 2 ? 8 : 17;
    for (let k = 0; k < bands; k++) {
      const lo = mix(0.14, apseHeight, k / bands);
      const hi = mix(0.14, apseHeight, (k + 1) / bands);
      const shade = tint(color.wall, color.repair, 0.07 + tone(j + k * 3) * 0.24);
      face(
        out,
        'wall',
        [point(a, lo, v), point(b, lo, w), point(b, hi, w), point(a, hi, v)],
        facing,
        shade,
      );
    }
    const eave = (u, z) => point(u + 0.075 * (w - v), apseHeight + 0.04, z + 0.075 * (a - b));
    face(
      out,
      'roof',
      [eave(a, v), eave(b, w), point(s.end - 0.04, 7.92, 0.14)],
      up,
      tint(color.clay, color.warmTile, 0.38 * tone(j + 14)),
    );
  }
}

function roof(out, level) {
  const left = s.start - 0.12,
    right = s.end + 0.14;
  const steps = [1, 8, 18, 27][level];
  const runs = [1, 4, 9, 15][level];
  for (const eave of [s.north - 0.14, s.south + 0.14]) {
    const location = (u, f, y = 0) =>
      point(u, mix(s.eaves - 0.05, s.ridge + 0.046, f) + y, mix(eave, s.center, f));
    for (let i = 0; i < steps; i++) {
      const a = i / steps,
        b = (i + 1) / steps;
      for (let j = 0; j < runs; j++) {
        const u = mix(left, right, j / runs),
          v = mix(left, right, (j + 1) / runs);
        const jitter = tone(i * runs + j + (eave > 0 ? 112 : 93));
        const shade = tint(
          color.clay,
          jitter > 0.38 ? color.warmTile : color.coolTile,
          0.21 + jitter * 0.48,
        );
        face(
          out,
          'roof',
          [location(u, a), location(v, a), location(v, b), location(u, b)],
          up,
          shade,
        );
      }
    }
    const a = location(left, 0),
      b = location(right, 0);
    face(
      out,
      'roof',
      [a, b, location(right, 0, -0.14), location(left, 0, -0.14)],
      point(0, 0, eave - s.center),
      color.clay,
    );
  }
  if (level > 0) {
    box(
      out,
      'roof',
      left + 0.04,
      s.ridge + 0.015,
      s.center - 0.061,
      right - 0.035,
      s.ridge + 0.119,
      s.center + 0.061,
      color.ridge,
      0.018,
    );
  }
}

function foundations(out, level) {
  const packed = -3.46;
  // The continuous podium is beneath the occupied shell. The exposed grate is a separate set of connected ribs.
  box(
    out,
    'footing',
    s.start - 0.085,
    packed,
    s.north - 0.11,
    s.end + 0.14,
    0.225,
    s.south + 0.14,
    color.stone,
    0.035,
  );
  box(
    out,
    'footing',
    s.start - 0.1,
    0.12,
    s.north - 0.125,
    s.end + 0.17,
    0.24,
    s.south + 0.16,
    color.stoneLight,
    0.015,
  );
  for (const [i, [u, U, v, V, height]] of foundation.visibleRibs.entries()) {
    const top = (x, z) =>
      height - (x - s.end) * 0.158 - ((z - s.north) / (s.south - s.north)) * (x - s.end) * 0.12;
    const crossing = i > 6;
    const count =
      level === 0
        ? 1
        : Math.max(1, Math.round((crossing ? V - v : U - u) / [5, 2.45, 1.23, 0.91][level]));
    for (let j = 0; j < count; j++) {
      const shade = tint(color.stoneLight, color.stoneDark, tone(i * 11 + j) * 0.72);
      const a = crossing ? u : mix(u, U, j / count);
      const b = crossing ? U : mix(u, U, (j + 1) / count);
      const c = crossing ? mix(v, V, j / count) : v;
      const d = crossing ? mix(v, V, (j + 1) / count) : V;
      const settle = 0.11 * (tone(j + i * 19) - 0.5);
      const y = top((a + b) * 0.5, (c + d) * 0.5) + settle;
      const q = i <= 6 ? tone(i * 9 + j) : 1;
      const rim = i <= 6 && (i === 0 || i === 6);
      const cap = i > 6 ? 0.28 : rim ? 0.19 : 0.14;
      box(out, 'footing', a, packed, c, b, y - 0.025, d, shade);
      if (level > 1) {
        box(
          out,
          'footing',
          a + 0.018 + 0.053 * q,
          y - 0.125,
          c + 0.021,
          b - 0.024,
          y + cap * (0.56 + 0.36 * q),
          d - 0.033 - 0.036 * q,
          tint(shade, color.stoneLight, 0.36),
          0.04,
        );
      }
    }
  }
  if (level === 0) return;
  const exposed = level === 3 ? 14 : level === 2 ? 10 : 6;
  for (let row = 0; row < 3; row++) {
    const y = -0.09 - row * 0.72;
    for (let i = 0; i < exposed; i++) {
      const u = s.start + ((i + 0.31 * (row % 2)) * (s.end - s.start)) / exposed;
      const U = Math.min(s.end + 0.05, u + (0.98 * (s.end - s.start)) / exposed);
      const shade = tint(color.stone, color.stoneLight, tone(i * 7 + row) * 0.5);
      box(
        out,
        'footing',
        u,
        y - 0.69,
        s.south - 0.06,
        U,
        y,
        s.south + 0.165 + 0.051 * tone(i + row),
        shade,
        0.025,
      );
    }
  }
}

function build(out, level) {
  foundations(out, level);
  walls(out, level);
  frontWall(out, level);
  roof(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
