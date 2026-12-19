import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import profile from '../contours.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  chalk: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  greensand: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.91 },
  turf: { slot: 'wall', graph: 'earth_rammed', roughness: 0.99 },
  shingle: { slot: 'roof', graph: 'gravel', roughness: 0.94 },
};

const colors = {
  chalk: rgb('cec8b8'),
  shadow: rgb('a09b8a'),
  greensand: rgb('777c66'),
  limestone: rgb('aba494'),
  wetStone: rgb('777269'),
  turf: rgb('8b8f68'),
  ash: rgb('99988c'),
  shingle: rgb('aaa499'),
  wetShingle: rgb('797268'),
};
const mix = (a, b, t) => a + (b - a) * t;
const cubic = (v) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};
const tint = (a, b, t, s = 1) => a.map((v, i) => Math.min(1, mix(v, b[i], t) * s));
const diff = (a, b) => a.map((v, i) => v - b[i]);
const bump = (u, v) =>
  0.6 * Math.sin(u * 0.048 + v * 0.53) +
  0.28 * Math.sin(v * 0.96 - u * 0.19) +
  0.12 * Math.sin(u * 0.38 + v * 1.96);

function trace(row, t) {
  const [station, first, last, samples] = row;
  const f = t * 16;
  const left = Math.min(15, Math.floor(f));
  return [
    station,
    mix(first, last, t),
    mix(samples[left][0], samples[left + 1][0], f - left),
    mix(samples[left][1], samples[left + 1][1], f - left),
    mix(samples[left][2], samples[left + 1][2], f - left),
  ];
}

function surfacePoint(row, t, kind, end, detail) {
  const [u, v, ground, road, grid] = trace(row, t);
  const [x, z] = kind === 'east' ? [v, u] : [u, v];
  const dry = cubic((ground - 1.75) / 1.05);
  const taper = end * cubic((1 - t) / 0.2);
  const free = cubic((road - 1.25) / 1.65);
  const texture = bump(u, v);
  const shore = kind === 'shingle';
  const rockBump = shore ? 0.035 * texture : (0.23 + detail * 0.071) * texture;
  const adjusted = Math.max(ground, grid);
  const y = mix(
    Math.min(grid, ground) - 0.15,
    adjusted + (shore ? 0.27 : 0.65) + rockBump,
    dry * free * taper,
  );
  return { xyz: [x, y, z], height: ground, along: u, transverse: t, noise: texture };
}

function finish(kind, corners, lod) {
  const avg = (key) => corners.reduce((sum, p) => sum + p[key], 0) * 0.25;
  const u = avg('along'),
    t = avg('transverse'),
    y = avg('height'),
    variation = avg('noise');
  if (kind === 'shingle') {
    const carriesWater = cubic((y - 1.75) / 1.75);
    return [
      'shingle',
      tint(colors.wetShingle, colors.shingle, carriesWater, 0.97 + 0.085 * variation),
    ];
  }
  const band = Math.sin(y * 0.37 + u * 0.072 + 1.25 * Math.sin(u * 0.031));
  const cover = t * 0.6 + 0.16 * variation + 0.29 * Math.cos(u * 0.041 + t * 1.6);
  if (cover > (kind === 'east' ? 0.47 : 0.53)) {
    return [
      'turf',
      tint(colors.greensand, colors.turf, 0.43 + 0.3 * cubic(cover), 0.93 + 0.08 * variation),
    ];
  }
  if (kind === 'east') {
    const weight = cubic((y - 2.4) / 4) * (0.64 + 0.29 * band);
    return ['limestone', tint(colors.wetStone, colors.limestone, weight, 0.96 + 0.09 * variation)];
  }
  const greensand = Math.cos(u * 0.016 + y * 0.13) + 0.37 * variation;
  if (greensand > 0.73 && y < 20 && lod >= 1)
    return ['greensand', tint(colors.greensand, colors.ash, cubic(t), 0.94 + 0.09 * variation)];
  return ['chalk', tint(colors.shadow, colors.chalk, 0.54 + 0.34 * band, 0.95 + 0.1 * variation)];
}

function renderBelt(out, rows, kind, lod) {
  const { length } = rows;
  const stride = (kind === 'east' ? [12, 6, 3, 1] : [13, 6, 3, 1])[lod];
  const vertical = kind === 'shingle' ? [3, 4, 6, 12][lod] : [5, 8, 14, 24][lod];
  const steps = rows.filter((_, i) => i % stride === 0 || i === length - 1);
  const start = rows[0][0],
    finishAt = rows.at(-1)[0];
  const points = steps.map((row) => {
    const fade = cubic((row[0] - start) / 12) * cubic((finishAt - row[0]) / 12);
    return Array.from({ length: vertical + 1 }, (_, i) =>
      surfacePoint(row, i / vertical, kind, fade, lod),
    );
  });
  for (let i = 0; i + 1 < points.length; i++) {
    for (let j = 0; j < vertical; j++) {
      const a = points[i][j],
        b = points[i + 1][j],
        c = points[i + 1][j + 1],
        d = points[i][j + 1];
      const selected = [a, b, c, d];
      const [face, color] = finish(kind, selected, lod);
      const positions = selected.map((p) => p.xyz);
      const [aa, bb, cc, dd] = positions;
      const n = normalize(cross(diff(cc, aa), diff(dd, bb)));
      if (n[1] <= 0)
        n.forEach((v, k) => {
          n[k] = -v;
        });
      const uv = positions.map(([x, y, z]) =>
        kind === 'shingle' ? [x, z] : kind === 'east' ? [z, (x + y) * 0.707] : [x, (y - z) * 0.707],
      );
      const triangles = [
        [0, 1, 2],
        [0, 2, 3],
      ];
      const normals = triangles.map(([a, b, c]) =>
        cross(diff(positions[b], positions[a]), diff(positions[c], positions[a])),
      );
      const facing = (normal) => normal.reduce((k, v, i) => k + v * n[i], 0);
      if (normals.every((v) => Math.sign(facing(v)) === Math.sign(facing(normals[0])))) {
        out.addQuad(face, 'metric:uv', positions, n, uv, color);
      } else
        for (const [i, triangle] of triangles.entries()) {
          const normal = normalize(normals[i]);
          if (normal[1] < 0)
            normal.forEach((v, k) => {
              normal[k] = -v;
            });
          out.addTriangle(
            face,
            'metric:uv',
            triangle.map((j) => positions[j]),
            normal,
            triangle.map((j) => uv[j]),
            color,
          );
        }
    }
  }
}

function rockfall(out, lod) {
  const wanted =
    lod === 3
      ? [21, 35, 42, 49, 58, 65, 72, 80, 84, 88, 94, 99, 104, 108, 114, 117, 124, 131, 135, 147]
      : [35, 49, 72, 84, 99, 117, 135];
  for (const index of wanted) {
    const row = profile.shingle[index];
    const f = 0.72 + 0.16 * Math.sin(index * 1.94);
    const [x, z, ground, road, grid] = trace(row, f);
    if (road < 3 || ground < 2.48 || grid < 2.48) continue;
    const b = Math.max(ground, grid) + 0.1;
    const size = 0.16 + 0.35 * Math.pow(0.5 + 0.5 * Math.cos(index * 1.913), 2);
    const radius = 0.54 + 0.4 * Math.sin(index * 0.98) ** 2;
    const roll = index * 2.31;
    const base = Array.from({ length: 5 }, (_, i) => {
      const angle = roll + i * 1.2566370614359172;
      const r = size * (0.81 + 0.17 * Math.cos(i * 2.17 + index));
      return [x + r * Math.cos(angle), b + size * 0.12 * (i % 2), z + r * Math.sin(angle)];
    });
    const highest = [
      x + 0.21 * size * Math.cos(roll),
      b + size * radius,
      z + 0.18 * size * Math.sin(roll),
    ];
    for (let i = 0; i < base.length; i++) {
      const a = base[i],
        d = base[(i + 1) % base.length];
      const n = normalize(cross(diff(highest, a), diff(d, a)));
      const color = tint(colors.ash, colors.chalk, 0.34 + 0.14 * Math.cos(i * 1.85 + index));
      out.addTriangle(
        'chalk',
        'metric:uv',
        [a, highest, d],
        n,
        [
          [0, 0],
          [size * 0.4, size],
          [size, 0],
        ],
        color,
      );
    }
  }
}

function build(out, lod) {
  renderBelt(out, profile.north, 'north', lod);
  renderBelt(out, profile.shingle, 'shingle', lod);
  renderBelt(out, profile.east, 'east', lod);
  if (lod >= 2) rockfall(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['chalk', 'greensand', 'limestone', 'turf'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['chalk', 'greensand', 'limestone', 'turf'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['chalk', 'greensand', 'limestone', 'turf'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['chalk', 'greensand', 'limestone', 'turf'] });
export const buildMaster = buildCloseup;
