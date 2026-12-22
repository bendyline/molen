import { createRequire } from 'node:module';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const req = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = req('earcut').default;
export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  wetLimestone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.82 },
  moss: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Ravine moss and duff',
    roughness: 0.97,
  },
  stair: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  hardware: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  drip: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Thin reflected seep', roughness: 0.25 },
};
const [rock, buff, dark, deep, olive, fern, step, iron, drip] = [
  '696456',
  '938569',
  '45413a',
  '2d2b25',
  '62723f',
  '75854b',
  'a69b83',
  '828982',
  '8e9d9b',
].map(rgb);
const { forward, side } = site.frame;
const cap = -10.7;
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const clamp = (t) => Math.min(1, Math.max(0, t));
const normal = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const xyz = (u, y, v) => [forward[0] * u + side[0] * v, y, forward[1] * u + side[1] * v];
const uv = ([x, z]) => [x * forward[0] + z * forward[1], x * side[0] + z * side[1]];
const smooth = (t) => t * t * (3 - 2 * t);

function sourceGrade(x, z) {
  const { origin, resolution, values } = site.terrain;
  const a = x - origin[0],
    b = z - origin[1];
  const i = Math.floor(a),
    j = Math.floor(b);
  const u = a - i,
    v = b - j;
  const at = (m, n) => values[m + n * resolution];
  return (
    ((1 - u) * at(i, j) + u * at(i + 1, j)) * (1 - v) +
    ((1 - u) * at(i, j + 1) + u * at(i + 1, j + 1)) * v
  );
}
function ground(u, v) {
  const [x, , z] = xyz(u, 0, v);
  return sourceGrade(x, z);
}
function above(u, v) {
  const dome = smooth(clamp(1 - u / 6)) * smooth(clamp(1 - Math.abs(v) / 5.38));
  const grade = ground(u, v) + 4.12 * dome;
  const j = site.front.findIndex(([x]) => v < x);
  if (j < 1) return grade;
  const [[x, a], [z, b]] = site.front.slice(j - 1, j + 1);
  const lintel = a + ((b - a) * (v - x)) / (z - x) + 0.38;
  return grade + Math.max(0, lintel - grade) * smooth(clamp(1 - u / 2.8));
}
function area([x, , z], [u, , v], [a, , b]) {
  return (v - z) * (a - x) - (u - x) * (b - z);
}
function up(out, slot, a, b, c, tint) {
  const n = area(a, b, c);
  if (Math.abs(n) > 1e-7) tri(out, slot, a, ...(n > 0 ? [b, c] : [c, b]), tint);
}
function terrainPlan(out, stage) {
  const chamberRoof = site.rim.slice(3, 11);
  const facets = [];
  const n = [1, 2, 4, 7][stage];
  const center = [4.8, 0];
  for (let k = 0; k < chamberRoof.length; k++) {
    const a = chamberRoof[k],
      b = chamberRoof[(k + 1) % chamberRoof.length];
    const point = (i, j) => {
      const [u, v] = mix(a, b, j / (i || 1));
      const [x, z] = mix(center, [u, v], i / n);
      return xyz(x, above(x, z), z);
    };
    for (let i = 1; i <= n; i++) {
      for (let j = 0; j < i; j++) {
        const c = point(i - 1, j),
          d = point(i, j),
          e = point(i, j + 1);
        const variation = clamp(
          0.5 + 0.24 * Math.sin(c[0] * 1.04 + c[2] * 0.79) + 0.2 * Math.cos(e[2] * 0.87),
        );
        const slot = variation > 0.24 ? 'moss' : 'limestone';
        const tint = slot === 'moss' ? mix(olive, fern, variation) : mix(rock, buff, variation);
        up(out, slot, c, d, e, tint);
        facets.push([c, d, e]);
        if (j < i - 1) {
          const f = point(i - 1, j + 1);
          up(out, slot, c, e, f, tint);
          facets.push([c, e, f]);
        }
      }
    }
  }
  return facets;
}

function recess(out, stage) {
  const rows = stage < 2 ? [0, 0.47, 0.82, 1] : [0, 0.16, 0.28, 0.45, 0.55, 0.71, 0.8, 0.88, 1];
  for (let i = 0; i < site.rim.length; i++) {
    const a = site.rim[i],
      b = site.rim[(i + 1) % site.rim.length];
    const [u] = mix(a, b, 0.5);
    const distance = normal(a, b),
      sections = Math.ceil(distance / [4.5, 2.8, 1.38, 0.86][stage]);
    for (let j = 0; j < sections; j++) {
      const end = (column, t) => {
        const [x, z] = mix(a, b, column / sections);
        const shelf = Math.sin(x * 1.21 - z * 0.72) * 0.11 + Math.sin(z * 3.2 + x) * 0.04;
        const inset =
          (t === 0 ? 0 : 0.12 + 0.23 * Math.sin(t * 21.5) + shelf) * Math.sin(Math.PI * t);
        const lift = mix([ground(x, z)], [cap], t)[0];
        return xyz(
          x - (inset * (b[1] - a[1])) / distance,
          lift,
          z + (inset * (b[0] - a[0])) / distance,
        );
      };
      for (let k = 1; k < rows.length; k++) {
        const t = rows[k - 1],
          f = rows[k];
        const b0 = end(j, t),
          b1 = end(j + 1, t),
          a0 = end(j, f),
          a1 = end(j + 1, f);
        const light = clamp((1 - t) * 0.66 + 0.19 * Math.sin((b0[0] - b0[2]) * 0.62 + k * 1.91));
        const mossy = u < 3 && t < 0.57 && Math.sin(b0[2] * 0.92 - b0[0] * 0.84 + k) > 0.28;
        const tint = mossy ? mix(olive, fern, light) : mix(dark, buff, light);
        quad4(out, mossy ? 'moss' : 'limestone', b1, b0, a0, a1, tint);
      }
    }
  }
  const floor = [
    [-5.7, -5.1],
    [-2.3, -7.0],
    [4.8, -5.4],
    [9.1, -3.1],
    [9, 3.8],
    [3.8, 5.7],
    [-4.85, 4.2],
  ];
  for (let i = 1; i < floor.length - 1; i++) {
    const p = ([u, v]) => xyz(u, -9.0 + 0.35 * Math.sin(u * 0.18 + v * 0.69), v);
    up(out, 'wetLimestone', p(floor[0]), p(floor[i]), p(floor[i + 1]), mix(dark, deep, 0.42));
  }
}

function entranceFace(out, stage) {
  const front = site.front;
  const capRing = [
    [-5.52, -8.9],
    [5.7, -8.9],
    [5.7, above(0, 5.7)],
    ...[4.3, 3.1, 2.1, 1.04, 0, -1.2, -2.4, -3.8].map((v) => [v, above(0, v)]),
    [-5.5, above(0, -5.5)],
  ];
  const coords = [...capRing, ...front];
  const ids = earcut(coords.flat(), [capRing.length]);
  const face = ([v, y]) => xyz(0, y, v);
  for (let i = 0; i < ids.length; i += 3) {
    const [p, q, r] = ids.slice(i, i + 3).map((k) => coords[k]);
    const direction = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const blend = clamp(0.44 + 0.18 * Math.sin(p[0] * 0.71 + q[1] * 1.43) * Math.cos(r[0] * 0.18));
    tri(
      out,
      'limestone',
      face(p),
      ...(direction > 0 ? [face(q), face(r)] : [face(r), face(q)]),
      mix(rock, buff, blend),
    );
  }
  const lengths =
    stage === 0
      ? [0, 3.5, 8.8]
      : stage === 1
        ? [0, 1.0, 2.3, 4.1, 6.9, 8.8]
        : [0, 0.53, 1.1, 1.7, 2.65, 3.4, 4.3, 5.1, 6.2, 7.5, 8.8];
  const tunnel = (u, v, y, j) => {
    const t = u / 8.8;
    const shape = 1 - t * 0.46;
    const bottom = -8.75;
    const noise = Math.sin(v * 1.72 + y * 1.48 + u * 1.96) * (u === 0 ? 0 : 0.045 + stage * 0.052);
    return xyz(
      u + noise,
      bottom + (y - bottom) * shape + noise,
      v * (1 - 0.37 * t) + noise * 0.6 * Math.sin(j),
    );
  };
  for (let i = 1; i < front.length; i++) {
    for (let j = 1; j < lengths.length; j++) {
      const [a, b] = front.slice(i - 1, i + 1);
      const u = lengths[j - 1],
        v = lengths[j];
      const p = tunnel(u, ...a, i),
        q = tunnel(v, ...a, i),
        r = tunnel(v, ...b, i + 1),
        s = tunnel(u, ...b, i + 1);
      const blend = clamp((0.8 - v / 9) * (0.85 + 0.13 * Math.cos(i * 2 + j * 2.1)));
      const tint = mix(deep, rock, blend);
      tri(out, 'wetLimestone', p, q, r, tint);
      tri(out, 'wetLimestone', p, r, s, tint);
    }
  }
  for (let i = 1; i < lengths.length; i++) {
    const a = lengths[i - 1],
      b = lengths[i],
      left = front[0],
      right = front.at(-1);
    const p = tunnel(a, ...left, 1),
      q = tunnel(a, ...right, front.length);
    const r = tunnel(b, ...right, front.length),
      s = tunnel(b, ...left, 1);
    const shade = mix(dark, deep, clamp(0.33 + b * 0.082));
    up(out, 'wetLimestone', p, q, r, shade);
    up(out, 'wetLimestone', p, r, s, shade);
  }
  const back = front.map(([v, y], i) => tunnel(8.8, v, y, i + 1));
  for (let i = 1; i < back.length - 1; i++)
    tri(out, 'wetLimestone', back[0], back[i + 1], back[i], deep);
}

function frame(p, q) {
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    d = Math.hypot(dx, dz);
  return [-dz / d, dx / d];
}
const offset = (p, n, w, y) => [p[0] + w * n[0], y, p[2] + w * n[1]];
const route = site.approach.slice(5).map((row) => row.point);
const path = [...route, xyz(3.08, -8.45, 0.06).filter((_, i) => i !== 1)];
const segment = path.slice(1).map((v, i) => normal(v, path[i]));
const run = segment.slice(0, -1).reduce((a, b) => a + b, 0);
const heights = path.map((_, i) =>
  i === path.length - 1
    ? -8.45
    : (-site.entranceDropMetres * segment.slice(0, i).reduce((a, b) => a + b, 0)) / run,
);
function center(i) {
  return [path[i][0], heights[i], path[i][1]];
}
function beam(out, a, b, r, sides, tint, slot = 'hardware') {
  const [dx, dy, dz] = b.map((x, i) => x - a[i]);
  const length = Math.hypot(dx, dy, dz);
  const axis = [dx / length, dy / length, dz / length];
  const horizontal = Math.hypot(dx, dz);
  const ortho = horizontal < 0.001 ? [1, 0, 0] : [-dz / horizontal, 0, dx / horizontal];
  const cross = [
    axis[1] * ortho[2] - axis[2] * ortho[1],
    axis[2] * ortho[0] - axis[0] * ortho[2],
    axis[0] * ortho[1] - axis[1] * ortho[0],
  ];
  const edge = (p, j) =>
    p.map(
      (v, i) =>
        v +
        r *
          (Math.cos((j / sides) * 2 * Math.PI) * ortho[i] +
            Math.sin((j / sides) * 2 * Math.PI) * cross[i]),
    );
  for (let i = 0; i < sides; i++)
    quad4(out, slot, edge(a, i), edge(a, i + 1), edge(b, i + 1), edge(b, i), tint);
}
function stairs(out, stage) {
  const first = center(0),
    incoming = site.approach[4].point;
  const approach = mix(incoming, route[0], 0.43);
  const landing = [approach[0], sourceGrade(...approach) + 0.045, approach[1]];
  const incomingNormal = frame(landing, first),
    startNormal = frame(first, center(1));
  const width = 0.8807;
  const l = offset(landing, incomingNormal, -width, landing[1]);
  const r = offset(landing, incomingNormal, width, landing[1]);
  const s = offset(first, startNormal, -width, 0.018),
    t = offset(first, startNormal, width, 0.018);
  const shade = mix(step, buff, 0.24);
  up(out, 'stair', l, r, s, shade);
  up(out, 'stair', r, t, s, shade);
  for (const [a, b] of [
    [s, l],
    [r, t],
  ])
    quad4(out, 'limestone', a, b, [b[0], -8.82, b[2]], [a[0], -8.82, a[2]], rock);
  for (let i = 1; i < path.length; i++) {
    const a = center(i - 1),
      b = center(i),
      n = frame(a, b);
    const before = i > 1 ? frame(center(i - 2), a) : n;
    const after = i < path.length - 1 ? frame(b, center(i + 1)) : n;
    const w = 0.84 + 0.11 * clamp(i * 0.37);
    const count =
      i === path.length - 1
        ? 1
        : Math.max(1, Math.round((a[1] - b[1]) / [1.4, 0.53, 0.255, 0.189][stage]));
    for (let j = 0; j < count; j++) {
      const p = mix(a, b, j / count),
        q = mix(a, b, (j + 1) / count);
      const pn = j === 0 ? mix(before, n, 0.5) : n,
        qn = j === count - 1 ? mix(n, after, 0.5) : n;
      const l = offset(p, pn, -w, p[1]),
        r = offset(p, pn, w, p[1]),
        s = offset(q, qn, -w, p[1]),
        t = offset(q, qn, w, p[1]);
      const tint = mix(
        step,
        buff,
        clamp(0.19 + 0.13 * Math.cos(p[0] * 5.3 + p[2] * 1.3) + i * 0.055),
      );
      up(out, 'stair', l, r, s, tint);
      up(out, 'stair', r, t, s, tint);
      quad4(
        out,
        'stair',
        t,
        offset(q, qn, w, q[1]),
        offset(q, qn, -w, q[1]),
        s,
        mix(tint, dark, 0.19),
      );
      for (const k of [-1, 1]) {
        const x = k < 0 ? l : r,
          y = k < 0 ? s : t;
        const foot = [x[0], Math.min(x[1] - 0.24, -8.93), x[2]],
          base = [y[0], Math.min(y[1] - 0.24, -8.93), y[2]];
        if (k < 0) quad4(out, 'limestone', x, y, base, foot, rock);
        else quad4(out, 'limestone', y, x, foot, base, rock);
      }
    }
    if (stage === 0) continue;
    for (const k of [-1, 1]) {
      const p = offset(a, mix(before, n, 0.5), k * w, a[1] + 0.99),
        q = offset(b, mix(n, after, 0.5), k * w, b[1] + 0.99);
      beam(out, p, q, 0.043, stage === 3 ? 6 : 4, iron);
      if (stage > 1) {
        beam(
          out,
          [p[0], p[1] - 0.52, p[2]],
          [q[0], q[1] - 0.52, q[2]],
          0.028,
          4,
          mix(iron, dark, 0.12),
        );
        const columns = Math.max(1, Math.round(segment[i - 1] / 1.28));
        for (let j = 0; j < columns; j++) {
          const upper = mix(p, q, j / columns),
            lower = [upper[0], upper[1] - 1.01, upper[2]];
          beam(out, lower, upper, 0.038, 4, iron);
        }
      }
    }
  }
}
function gateAndSeep(out, stage) {
  if (stage < 2) return;
  const width = 2.1,
    u = 7.05;
  const shade = mix(iron, deep, 0.68);
  for (const y of [-8.6, -6.73]) beam(out, xyz(u, y, -width), xyz(u, y, width), 0.044, 4, shade);
  for (let i = 0; i <= 16; i++) {
    const v = -width + (i / 16) * width * 2;
    beam(out, xyz(u, -8.7, v), xyz(u, -6.61, v), i % 16 === 0 ? 0.055 : 0.024, 4, shade);
  }
  if (stage < 3) return;
  for (let i = 0; i < 7; i++) {
    const v = -1.45 + i * 0.32,
      u = -0.16 - 0.11 * Math.sin(i * 4.2);
    const a = xyz(u, 0.12 + 0.25 * Math.sin(i * 1.72), v);
    const b = xyz(u - 0.04, -5.0 + 0.89 * Math.sin(i * 2.1), v + 0.08 * Math.sin(i * 1.5));
    beam(out, a, b, 0.006 + (i % 3) * 0.003, 3, mix(drip, dark, 0.55), 'drip');
  }
}

function sculptedBeds(out, stage) {
  const { front } = site;
  const find = (points, y) => {
    const i = points.findIndex(([, h]) => h >= y);
    if (i < 1) return points[0][0];
    const [[a, p], [b, q]] = points.slice(i - 1, i + 1);
    return a + ((b - a) * (y - p)) / (q - p);
  };
  const bedHeights =
    stage === 0
      ? [-7.25, -4.49, -2.23, -0.58]
      : [-7.75, -6.77, -5.94, -4.78, -3.72, -2.68, -1.88, -1.08, -0.32, 0.35];
  for (const [i, y] of bedHeights.entries())
    for (const k of [-1, 1]) {
      const profile = k < 0 ? front.slice(0, 7) : front.slice(6).reverse();
      const edge = find(profile, y) + k * 0.036;
      const end = k * (5.43 + 0.13 * Math.sin(i * 1.82));
      let outside = edge;
      for (let j = 1; j <= 16; j++) {
        const v = edge + ((end - edge) * j) / 16;
        if (above(0, v) < y + 0.46) break;
        outside = v;
      }
      if (Math.abs(outside - edge) < 0.39) continue;
      const n = stage <= 1 ? 3 : 7;
      const weight = 0.11 + 0.17 * Math.sin(i * 1.79) * Math.sin(i * 1.79);
      const stone = (j, top, inside) => {
        const t = j / n,
          v = edge + t * (outside - edge);
        const lip = inside
          ? -0.015
          : -0.27 - 0.42 * Math.sin(Math.PI * t) * (0.62 + 0.38 * Math.cos(v * 1.7 + i));
        const level = y + 0.11 * Math.sin(v * 1.24 + i * 0.82) + (top ? weight : -weight * 0.67);
        return xyz(lip, level, v);
      };
      for (let j = 1; j <= n; j++) {
        const a = stone(j - 1, true, false),
          b = stone(j, true, false);
        const c = stone(j, false, false),
          d = stone(j - 1, false, false);
        const r = stone(j - 1, true, true),
          s = stone(j, true, true);
        const shade = mix(
          rock,
          buff,
          0.3 + 0.27 * Math.sin(j * 1.75 + i * 0.57) * Math.sin(j * 1.75 + i * 0.57),
        );
        quad4(out, 'limestone', ...(k < 0 ? [a, b, c, d] : [b, a, d, c]), shade);
        up(out, 'limestone', a, b, r, shade);
        up(out, 'limestone', b, s, r, shade);
      }
    }
}

function lowFerns(out, stage, skin) {
  if (stage < 2) return;
  const clusters = stage === 2 ? 17 : 39;
  for (let i = 0; i < clusters; i++) {
    const u = 0.33 + 8.8 * ((i * 0.61803398875 + 0.14) % 1),
      v = -4.5 + 8.9 * ((i * 0.75487766625 + 0.38) % 1);
    const spread = 0.16 + 0.33 * ((i * 0.86599394 + 0.42) % 1);
    const p = xyz(u, 0, v);
    let y;
    for (const [a, b, c] of skin) {
      const n = area(a, b, c);
      const t = area(p, b, c) / n,
        s = area(a, p, c) / n,
        r = 1 - t - s;
      if (Math.min(t, s, r) < -1e-6) continue;
      y = t * a[1] + s * b[1] + r * c[1];
      break;
    }
    if (y === undefined) continue;
    const fronds = stage === 2 ? 4 : 6;
    const base = xyz(u, y - 0.08, v);
    for (let j = 0; j < fronds; j++) {
      const t = i * 1.82 + (j / fronds) * Math.PI * 2,
        ex = Math.cos(t),
        ez = Math.sin(t);
      const knee = xyz(u + ex * spread * 0.51, y + 0.21 + spread * 0.5, v + ez * spread * 0.51);
      const tip = xyz(u + ex * spread * 1.14, y + 0.09 + spread * 0.19, v + ez * spread * 1.14);
      const leaf = xyz(
        u + ex * spread * 0.52 - ez * 0.12,
        y + 0.11 + spread * 0.5,
        v + ez * spread * 0.52 + ex * 0.12,
      );
      const leaf2 = xyz(
        u + ex * spread * 0.49 + ez * 0.12,
        y + 0.13 + spread * 0.48,
        v + ez * spread * 0.49 - ex * 0.12,
      );
      const tint = mix(olive, fern, clamp(0.6 + 0.39 * Math.sin(i + j * 1.7)));
      up(out, 'moss', base, knee, leaf, tint);
      up(out, 'moss', base, knee, leaf2, tint);
      up(out, 'moss', knee, tip, leaf, tint);
      up(out, 'moss', knee, tip, leaf2, tint);
    }
  }
}
function build(out, stage) {
  const skin = terrainPlan(out, stage);
  recess(out, stage);
  entranceFace(out, stage);
  sculptedBeds(out, stage);
  stairs(out, stage);
  gateAndSeep(out, stage);
  lowFerns(out, stage, skin);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['limestone', 'moss', 'wetLimestone'], grade: -7 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['limestone', 'moss', 'wetLimestone'], grade: -7 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['limestone', 'moss', 'wetLimestone'], grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['limestone', 'moss', 'wetLimestone'], grade: -7 });
export const buildMaster = buildCloseup;
