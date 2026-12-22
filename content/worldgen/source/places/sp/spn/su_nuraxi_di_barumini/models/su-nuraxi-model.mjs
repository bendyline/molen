import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { ruinWall } from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  blocks: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.97 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  basalt: { slot: 'wall', graph: 'stone_basalt', roughness: 0.98 },
};
const stone = ['9e957e', '958a76', 'aea18a', 'a49a85', '8e8574', '8d8d7e', 'aa9d85'].map(rgb);
const soil = rgb('908670');
const crown = rgb('9a917d');
const rough = rgb('8f8673');
const mix = (a, b, t) => a + (b - a) * t;
const planar = ([x, z]) => [x, z];
const ringAt = ([x, z], a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function perimeterDistance(center, ring, dx, dz) {
  let radius = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    const sx = u - x,
      sz = v - z,
      X = x - center[0],
      Z = z - center[1],
      d = dx * sz - dz * sx;
    if (Math.abs(d) < 1e-8) continue;
    const t = (X * dz - Z * dx) / d,
      r = (X * sz - Z * sx) / d;
    if (r > 0 && t >= 0 && t <= 1) radius = Math.min(radius, r);
  }
  return radius;
}

function terrainRing(out, mesh, level) {
  const dx = [3, 2, 1, 1][level],
    core = site.edge.filter((_, i) => i % dx === 0);
  const holes = site.holes.map((h) =>
    h.edge.filter((_, i) => i % (level === 0 ? 4 : level === 1 ? 2 : 1) === 0),
  );
  const top = (x, z, g) => g + 2.86 + 0.53 * Math.sin(x * 0.18 + z * 0.11);
  const center = site.towers[0].center;
  const sloped = core.map(([x, z, y]) => [mix(x, center[0], 0.046), mix(z, center[1], 0.046), y]);
  const grade = new Map(
    [...sloped, ...holes.flat()].map(([x, z, y]) => [x + ',' + z, top(x, z, y)]),
  );
  const outline = outwardRing(sloped.map(planar)),
    interior = holes.map((row) => outwardRing(row.map(planar)).reverse());
  if (
    !mesh.addCap(
      'earth',
      'palette:#ffffff',
      outline,
      interior,
      ([x, z]) => grade.get(x + ',' + z),
      [0, 1, 0],
      (p) => p,
      soil,
    )
  )
    throw new Error('Su Nuraxi: invalid terrace outline');
  const bases = new Map([...core, ...holes.flat()].map(([x, z, y]) => [x + ',' + z, y - 0.64]));
  const edge = outwardRing(core.map(planar));
  for (const [i, a] of edge.entries()) {
    const j = (i + 1) % edge.length,
      b = edge[j],
      A = outline[i],
      B = outline[j];
    const P = [a[0], bases.get(a.join(',')), a[1]];
    const Q = [b[0], bases.get(b.join(',')), b[1]];
    const R = [B[0], grade.get(B.join(',')), B[1]],
      S = [A[0], grade.get(A.join(',')), A[1]];
    tri(out, 'stone', P, Q, R, stone[i % stone.length]);
    tri(out, 'stone', P, R, S, stone[i % stone.length]);
  }
  for (const ring of interior) {
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        A = a.join(','),
        B = b.join(',');
      quad4(
        out,
        'stone',
        [a[0], bases.get(A), a[1]],
        [b[0], bases.get(B), b[1]],
        [b[0], grade.get(B), b[1]],
        [a[0], grade.get(A), a[1]],
        stone[i % stone.length],
      );
    }
  }
}

function rock(out, C, r, a, y, width, height, seed) {
  const variation = 0.7 + (seed % 5) * 0.147;
  a += width * ((seed % 11) - 5) * 0.019;
  y += height * ((seed % 13) - 6) * 0.024;
  const block = ([angle, dy, dr]) => ringAt(C, angle, r + dr, y + dy);
  const w = width / 2,
    s = height / 2,
    lift = height * 0.09,
    outer = height * 0.23 * variation;
  const A = block([a - w, -s + lift, 0]),
    B = block([a + w, -s, 0]),
    C1 = block([a + w * 0.87, s * 0.82, 0]),
    D = block([a - w * 0.89, s, 0]);
  const P = block([a - w * 0.79, -s * 0.48, outer]),
    Q = block([a + w * 0.73, -s * 0.7, outer * 0.81]),
    R = block([a + w * 0.58, s * 0.57, outer]),
    S = block([a - w * 0.61, s * 0.65, outer * 0.89]);
  const tint = stone[seed % stone.length];
  for (const [a, b, c, d] of [
    [P, S, R, Q],
    [A, D, S, P],
    [Q, R, C1, B],
    [S, D, C1, R],
    [A, P, Q, B],
  ]) {
    tri(out, 'blocks', a, b, c, tint);
    tri(out, 'blocks', a, c, d, tint);
  }
}

function tower(out, row, level, index) {
  const { center, radius, grade, height, well, lip } = row;
  const n = [8, 12, 20, 32][level],
    g = grade;
  const radiusAt = (a, t) => {
    const base = Math.min(
      radius,
      perimeterDistance(center, site.outline, Math.cos(a), Math.sin(a)) - 0.08,
    );
    return (
      mix(base, Math.max(well + 1.14, base * lip), t) *
      (1 + 0.026 * Math.sin(3 * a + index) + 0.017 * Math.cos(5 * a))
    );
  };
  const at = (i, t, inner = false) => {
    const a = (i * 2 * Math.PI) / n + 0.088;
    const localHeight =
      height * (0.95 + 0.045 * Math.sin(a * 2 + index) + 0.025 * Math.cos(a * 5 + 1));
    return ringAt(
      center,
      a,
      inner ? well * (1 - t * 0.13) : radiusAt(a, t),
      g - 0.59 + (localHeight + 0.59) * t,
    );
  };
  const layers = level < 2 ? [0, 1] : [0, 0.32, 0.68, 1];
  for (let i = 0; i < n; i++) {
    const a = i,
      b = i + 1;
    for (let j = 0; j < layers.length - 1; j++) {
      const lo = layers[j],
        hi = layers[j + 1];
      const A = at(a, lo),
        B = at(b, lo),
        C = at(b, hi),
        D = at(a, hi);
      tri(out, 'basalt', A, D, C, stone[(i + j + index) % stone.length]);
      tri(out, 'basalt', A, C, B, stone[(i + j + index) % stone.length]);
    }
    const A = at(a, 1),
      B = at(b, 1),
      C = at(b, 1, true),
      D = at(a, 1, true);
    tri(out, 'stone', A, D, C, crown);
    tri(out, 'stone', A, C, B, crown);
    quad4(out, 'basalt', at(a, 0, true), at(b, 0, true), C, D, rough);
  }
  if (level >= 2) {
    const courses = Math.ceil(height / (level === 2 ? 1.84 : 0.94));
    for (let row = 0; row < courses; row++) {
      const t = (row + 0.5) / courses;
      const count = Math.round(
        (radius * 2 * Math.PI * (1 - t * 0.18)) / (level === 2 ? 2.29 : 1.52),
      );
      for (let i = 0; i < count; i++) {
        const a = ((i + (row % 2) * 0.43) * Math.PI * 2) / count;
        if ((row + i + index) % 9 === 7) continue;
        const h = height * (0.95 + 0.045 * Math.sin(a * 2 + index) + 0.025 * Math.cos(a * 5 + 1));
        rock(
          out,
          center,
          radiusAt(a, t) - 0.045,
          a,
          g - 0.52 + (h + 0.53) * t,
          ((Math.PI * 2) / count) * 0.93,
          Math.min(0.91, ((height + 0.52) / courses) * 0.76),
          row * 19 + i + index * 11,
        );
      }
    }
  }
}

function hut(out, row, level, index) {
  const { center, ring, inner, grade, height, entry } = row;
  const n = [7, 12, 16, 20][level];
  const at = (i, side, t) => {
    const a = entry + (2 * Math.PI * i) / n,
      r = perimeterDistance(center, side, Math.cos(a), Math.sin(a));
    const step = 1 + 0.1 * Math.sin(a * 4 + index) + 0.04 * Math.cos(a * 9);
    return ringAt(center, a, r, grade + mix(-0.59, height * step, t));
  };
  // The opening at the first sector leaves the room floor and exterior at the same grade.
  for (let i = 1; i < n; i++) {
    const a = at(i, ring, 0),
      b = at(i + 1, ring, 0),
      c = at(i + 1, ring, 1),
      d = at(i, ring, 1);
    const A = at(i, inner, 0),
      B = at(i + 1, inner, 0),
      C = at(i + 1, inner, 1),
      D = at(i, inner, 1);
    const tint = stone[(i + index) % stone.length];
    quad4(out, 'stone', a, d, c, b, tint);
    quad4(out, 'stone', A, B, C, D, tint);
    tri(out, 'stone', d, D, C, crown);
    tri(out, 'stone', d, C, c, crown);
    if (i === 1) quad4(out, 'stone', A, D, d, a, rough);
    if (i === n - 1) quad4(out, 'stone', b, c, C, B, rough);
  }
}

function nuraghe(out, level) {
  const mesh = withFootprintCaps(out);
  terrainRing(out, mesh, level);
  for (const [i, row] of site.towers.entries()) tower(out, row, level, i);
  for (const [i, row] of site.huts.entries()) hut(out, row, level, i);
  if (level >= 1)
    for (const [i, row] of site.walls.entries()) {
      const length = row.edge
        .slice(1)
        .reduce((n, p, j) => n + Math.hypot(p[0] - row.edge[j][0], p[1] - row.edge[j][1]), 0);
      if (length < (level === 1 ? 8.6 : level === 2 ? 2.06 : 0.17)) continue;
      ruinWall(out, row.edge, row.height, row.width, level === 1 ? 0 : level, i, 'blocks');
    }
}

export const buildSkyline = outward((out) => nuraghe(out, 0), { ground: ['earth'], grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => nuraghe(out, 1), { ground: ['earth'], grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => nuraghe(out, 2), { ground: ['earth'], grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => nuraghe(out, 3), { ground: ['earth'], grade: -4 });
export const buildMaster = buildCloseup;
