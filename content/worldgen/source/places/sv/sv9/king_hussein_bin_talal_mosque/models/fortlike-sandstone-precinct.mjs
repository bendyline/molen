/**
 * King Hussein Bin Talal Mosque: a square of crenellated limestone walls between four square minarets,
 * a prayer hall with its dome on the qibla side and two courts behind the arcaded front.
 *
 * Meters, +Y up, y 0 the floor of the arcades. +Z is the entrance front (north-northwest), -Z the qibla
 * wall. The outline and the four minarets stand where the map has them; heights, arches and the dome
 * were measured in openly licensed photographs (reference-rights/open-review.md).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.85 },
  cap: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.82 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.35, roughness: 0.56 },
  oak: {
    localRef: 'palette:#ffffff',
    name: 'dark timber viewing galleries',
    slot: 'wall',
    metallic: 0,
    roughness: 0.73,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed mosque windows and doors',
    slot: 'window',
    metallic: 0.07,
    roughness: 0.55,
  },
};
const stone = [0.8, 0.72, 0.58];
const pale = [0.87, 0.81, 0.69];
const inner = [0.84, 0.78, 0.66];
const joint = [0.6, 0.52, 0.4];
const roofing = [0.72, 0.67, 0.58];
const copper = [0.47, 0.29, 0.25];
const gold = [0.62, 0.5, 0.28];
const timber = [0.33, 0.17, 0.13];
const dark = [0.2, 0.17, 0.14];
const paving = [0.74, 0.68, 0.57];

/** Half distances of the minarets, of the outer wall faces and of the inner arcades. */
const [towerX, towerZ] = [40.4, 36.6];
const [wallX, wallZ] = [45.1, 41.3];
const [courtX, courtZ] = [37.3, 33.4];
const passage = 12;
const hallFront = 3;
const foot = -5.2;
const deck = 14.6;
const ceiling = 9.4;
const wide = 5.3;

const sides = {
  south: { at: (plane) => (u, y, d) => [u, y, plane + d], out: [0, 0, 1], along: [1, 0, 0] },
  north: { at: (plane) => (u, y, d) => [u, y, plane - d], out: [0, 0, -1], along: [1, 0, 0] },
  east: { at: (plane) => (u, y, d) => [plane + d, y, u], out: [1, 0, 0], along: [0, 0, 1] },
  west: { at: (plane) => (u, y, d) => [plane - d, y, u], out: [-1, 0, 0], along: [0, 0, 1] },
};
const minus = (v) => v.map((n) => -n);
const turned = (points, normal) => {
  const [a, b, c] = points;
  const s = b.map((v, i) => v - a[i]);
  const t = c.map((v, i) => v - a[i]);
  return (
    (s[1] * t[2] - s[2] * t[1]) * normal[0] +
      (s[2] * t[0] - s[0] * t[2]) * normal[1] +
      (s[0] * t[1] - s[1] * t[0]) * normal[2] <
    0
  );
};
/** A quad wound so that it looks along `normal`. */
function face(out, slot, points, normal, color) {
  quad(out, slot, turned(points, normal) ? [...points].reverse() : points, normal, color);
}
/** A quad whose normal is its own, turned to the side `toward` points to. */
function slope(out, slot, points, toward, color) {
  const [a, b, , d] = points;
  const s = b.map((v, i) => v - a[i]);
  const t = d.map((v, i) => v - a[i]);
  let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
  const long = Math.hypot(...n);
  n = n.map((v) => v / long);
  if (n.reduce((sum, v, i) => sum + v * toward[i], 0) < 0) n = minus(n);
  face(out, slot, points, n, color);
}
function panel(out, slot, side, plane, u0, u1, y0, y1, d, color) {
  const p = sides[side].at(plane);
  face(out, slot, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], sides[side].out, color);
}

/** Half of a two-centered pointed arch, foot to apex, as offsets from the axis. */
function pointed(half, spring, steps) {
  const radius = 1.35 * half;
  const end = Math.acos((radius - half) / radius);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = (end * i) / steps;
    return [Math.max(0, radius * Math.cos(a) - radius + half), spring + radius * Math.sin(a)];
  });
}
/** Foot to foot over the apex. */
function arch(half, spring, steps) {
  const side = pointed(half, spring, steps);
  return [
    ...side.map(([u, y]) => [-u, y]),
    ...side
      .slice(0, -1)
      .reverse()
      .map(([u, y]) => [u, y]),
  ];
}
/**
 * A wall with pointed arches at `centers`. The arches go through (`open`) or end `depth` meters
 * behind the face on a plain wall. `rear` also closes the far side of an open wall, `corner` meters
 * past both ends.
 */
function arcade(out, level, side, plane, [u0, u1], [y0, y1], centers, options = {}) {
  const { open = true, depth = 1.2, rear = open, trim = true, w = wide, spring = 5, color = stone, corner = 0 } = options;
  const p = sides[side].at(plane);
  const { out: normal, along } = sides[side];
  if (level === 0) {
    // Far away: a plain wall with the arches drawn on it.
    panel(out, 'stone', side, plane, u0, u1, y0, y1, 0, color);
    if (w && trim)
      for (const c of centers) {
        const [a, b, top] = [c - w / 2, c + w / 2, spring + 0.65 * w];
        const look = open ? joint : inner;
        face(out, 'stone', [p(a, y0, 0.08), p(b, y0, 0.08), p(b, spring, 0.08), p(a, spring, 0.08)], normal, look);
        face(out, 'stone', [p(a, spring, 0.08), p(b, spring, 0.08), p(c + 0.7, top, 0.08), p(c - 0.7, top, 0.08)], normal, look);
      }
    return;
  }
  const line = arch(w / 2, spring, level === 1 ? 2 : 6);
  const looks = rear === true ? [[0, normal], [-depth, minus(normal)]] : [[0, normal]];
  for (const [d, n] of looks) {
    // Around a court the far side runs on past the corner to the next wall.
    const past = d ? corner : 0;
    let edge = u0 - past;
    for (const c of centers) {
      face(out, 'stone', [p(edge, y0, d), p(c - w / 2, y0, d), p(c - w / 2, y1, d), p(edge, y1, d)], n, color);
      edge = c + w / 2;
      for (let i = 0; i < line.length - 1; i++) {
        const [[a, ya], [b, yb]] = [line[i], line[i + 1]];
        face(out, 'stone', [p(c + a, ya, d), p(c + b, yb, d), p(c + b, y1, d), p(c + a, y1, d)], n, color);
      }
    }
    face(out, 'stone', [p(edge, y0, d), p(u1 + past, y0, d), p(u1 + past, y1, d), p(edge, y1, d)], n, color);
  }
  if (rear === 'plain') {
    // Seen from some way off: straight openings on the far side, up to the ceiling behind.
    const q = (a, b, y, top) =>
      face(out, 'stone', [p(a, y, -depth), p(b, y, -depth), p(b, top, -depth), p(a, top, -depth)], minus(normal), color);
    const jambs = [u0 - corner, ...centers.flatMap((c) => [c - w / 2, c + w / 2]), u1 + corner];
    for (let i = 0; i < jambs.length; i += 2) q(jambs[i], jambs[i + 1], y0, ceiling);
    for (const c of centers) q(c - w / 2, c + w / 2, spring + 0.65 * w, ceiling);
  }
  for (const c of centers) {
    for (const [u, way] of [
      [c - w / 2, along],
      [c + w / 2, minus(along)],
    ])
      face(out, 'stone', [p(u, y0, 0), p(u, y0, -depth), p(u, spring, -depth), p(u, spring, 0)], way, inner);
    for (let i = 0; i < line.length - 1; i++) {
      const [[a, ya], [b, yb]] = [line[i], line[i + 1]];
      const middle = (a + b) / 2;
      slope(
        out,
        'stone',
        [p(c + a, ya, 0), p(c + b, yb, 0), p(c + b, yb, -depth), p(c + a, ya, -depth)],
        [-Math.sign(middle) * along[0], -1, -Math.sign(middle) * along[2]],
        inner,
      );
    }
    if (!open) panel(out, 'stone', side, plane, c - w / 2, c + w / 2, y0, spring + 0.7 * w, -depth, inner);
    if (trim) {
      // The pale band around the arch.
      const wider = arch(w / 2 + 0.75, spring, level === 1 ? 2 : 6);
      for (let i = 0; i < line.length - 1; i++)
        face(
          out,
          'stone',
          [
            p(c + line[i][0], line[i][1], 0.06),
            p(c + line[i + 1][0], line[i + 1][1], 0.06),
            p(c + wider[i + 1][0], wider[i + 1][1], 0.06),
            p(c + wider[i][0], wider[i][1], 0.06),
          ],
          normal,
          pale,
        );
    }
  }
}
/** Row of small arches under a cornice, drawn as shaded niches. */
function frieze(out, level, side, plane, u0, u1, y) {
  if (level < 2) return;
  const n = Math.round((u1 - u0) / 1.15);
  const step = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * step;
    panel(out, 'stone', side, plane, u - 0.32, u + 0.32, y - 0.95, y - 0.12, 0.04, joint);
  }
}
/** Cornice and merlons on a wall between two minarets. */
function crest(out, level, side, plane, u0, u1) {
  const p = sides[side].at(plane);
  const slab = (slot, a, b, y0, y1, d0, d1, color) => {
    const [m, n] = [p(a, y0, d0), p(b, y1, d1)];
    box(out, slot, m.map((v, i) => Math.min(v, n[i])), m.map((v, i) => Math.max(v, n[i])), color);
  };
  slab('stone', u0, u1, 14.3, level === 0 ? 15.5 : 14.9, -1.25, 0.2, pale);
  frieze(out, level, side, plane, u0, u1, 14.3);
  if (level === 0) return;
  const n = Math.round((u1 - u0) / (level === 2 ? 2.2 : 7));
  const step = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * step;
    const [a, b] = [u - step * 0.34, u + step * 0.34];
    if (level === 2) {
      slab('stone', a, b, 14.9, 15.9, -0.55, 0.05, pale);
      continue;
    }
    // Without the underside, which nobody sees.
    const { out: normal, along } = sides[side];
    face(out, 'stone', [p(a, 14.9, 0.05), p(b, 14.9, 0.05), p(b, 15.9, 0.05), p(a, 15.9, 0.05)], normal, pale);
    face(out, 'stone', [p(a, 14.9, -0.55), p(b, 14.9, -0.55), p(b, 15.9, -0.55), p(a, 15.9, -0.55)], minus(normal), pale);
    face(out, 'stone', [p(a, 14.9, -0.55), p(a, 14.9, 0.05), p(a, 15.9, 0.05), p(a, 15.9, -0.55)], minus(along), pale);
    face(out, 'stone', [p(b, 14.9, -0.55), p(b, 14.9, 0.05), p(b, 15.9, 0.05), p(b, 15.9, -0.55)], along, pale);
    face(out, 'stone', [p(a, 15.9, -0.55), p(b, 15.9, -0.55), p(b, 15.9, 0.05), p(a, 15.9, 0.05)], [0, 1, 0], pale);
  }
}

/** A round or eight-sided solid from `[y, radius, slot, color]` rings, flats toward the axes. */
function turnedSolid(out, rings, count, x, z) {
  const ring = ([y, r], i) => {
    const a = ((i + 0.5) / count) * 2 * Math.PI;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  for (let j = 0; j < rings.length - 1; j++) {
    const [low, high] = [rings[j], rings[j + 1]];
    for (let i = 0; i < count; i++) {
      const a = ((i + 1) / count) * 2 * Math.PI;
      const points = [ring(low, i), ring(low, i + 1), ring(high, i + 1), ring(high, i)];
      slope(out, high[2], points, [Math.cos(a), low[1] > high[1] ? 0.2 : -0.2, Math.sin(a)], high[3]);
    }
  }
}
/** Copper dome: slightly pointed, `rise` meters over `y`. */
function dome(out, level, x, z, radius, y, rise) {
  const steps = [2, 3, 7][level];
  const big = radius > 5;
  const bow = (radius * ((rise / radius) ** 2 + 1)) / 2;
  const end = Math.asin(rise / bow);
  const rings = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (end * i) / steps;
    return [y + bow * Math.sin(a), Math.max(0.1, bow * Math.cos(a) - bow + radius), 'metal', copper];
  });
  turnedSolid(out, rings, [8, big ? 16 : 8, 24][level], x, z);
  const top = y + rise;
  const size = big ? 1.3 : 1;
  if (level === 0 && !big) return;
  if (level < 2) box(out, 'metal', [x - 0.15, top - 0.1, z - 0.15], [x + 0.15, top + 2.3 * size, z + 0.15], gold);
  else
    turnedSolid(
      out,
      [
        [top - 0.15, 0.14 * size, 'metal', gold],
        [top + 0.5 * size, 0.38 * size, 'metal', gold],
        [top + 0.95 * size, 0.12 * size, 'metal', gold],
        [top + 1.4 * size, 0.28 * size, 'metal', gold],
        [top + 2.4 * size, 0.05, 'metal', gold],
      ],
      8,
      x,
      z,
    );
}

function minaret(out, level, sx, sz) {
  const [x, z] = [sx * towerX, sz * towerZ];
  const block = (slot, half, y0, y1, color) => box(out, slot, [x - half, y0, z - half], [x + half, y1, z + half], color);
  block('stone', 5.5, foot, 15.7, stone);
  if (level > 0) block('stone', 5.75, 15.7, 16.5, pale);
  block('stone', 5.05, level > 0 ? 16.5 : 15.7, 27.2, stone);
  block('stone', 5.4, 27.2, 27.9, pale);
  // Open timber gallery with a wide roof around the stone core.
  const core = [
    [27.9, 3.4, 'stone', pale],
    [34.8, 3.4, 'stone', pale],
  ];
  const lantern = [
    [34.2, 3.4, 'stone', pale],
    [36.9, 3.4, 'stone', pale],
    [37.2, 3.25, 'stone', pale],
    [39.3, 3.25, 'stone', pale],
    [39.35, 3.55, 'stone', pale],
    [39.75, 3.55, 'stone', pale],
    [39.8, 2.95, 'stone', pale],
  ];
  turnedSolid(out, level === 0 ? [core[0], [39.8, 3.3, 'stone', pale]] : core, 8, x, z);
  if (level > 0) turnedSolid(out, level === 2 ? lantern : [lantern[0], lantern[3], lantern[5], lantern[6]], 8, x, z);
  dome(out, level, x, z, 2.95, 39.75, 3.3);
  const roof = 5.95;
  for (const [ax, az] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const corner = (r, k, y) => [x + (ax ? ax * r : k * r), y, z + (az ? az * r : k * r)];
    slope(out, 'oak', [corner(roof, -1, 33.1), corner(roof, 1, 33.1), corner(3, 1, 34.7), corner(3, -1, 34.7)], [ax, 1, az], copper);
    face(out, 'oak', [corner(roof, -1, 32.6), corner(roof, 1, 32.6), corner(roof, 1, 33.1), corner(roof, -1, 33.1)], [ax, 0, az], timber);
  }
  face(out, 'oak', [[x - roof, 32.6, z - roof], [x + roof, 32.6, z - roof], [x + roof, 32.6, z + roof], [x - roof, 32.6, z + roof]], [0, -1, 0], timber);
  // The slopes end on a square; its corners stand out past the eight-sided core.
  face(out, 'oak', [[x - 3, 34.7, z - 3], [x + 3, 34.7, z - 3], [x + 3, 34.7, z + 3], [x - 3, 34.7, z + 3]], [0, 1, 0], copper);
  const posts = level === 0 ? [-1, 1] : level === 1 ? [-1, 0, 1] : [-1, -1 / 3, 1 / 3, 1];
  const thick = level === 0 ? 0.35 : 0.2;
  for (const a of posts)
    for (const b of posts) {
      if (Math.abs(a) < 1 && Math.abs(b) < 1) continue;
      const [px, pz] = [x + a * 5, z + b * 5];
      if (level === 0) {
        panel(out, 'oak', b > 0 ? 'south' : 'north', pz, px - thick, px + thick, 27.9, 32.6, thick, timber);
        panel(out, 'oak', a > 0 ? 'east' : 'west', px, pz - thick, pz + thick, 27.9, 32.6, thick, timber);
        continue;
      }
      box(out, 'oak', [px - thick, 27.9, pz - thick], [px + thick, 32.6, pz + thick], timber);
    }
  if (level === 2)
    for (const s of [-1, 1]) {
      box(out, 'oak', [x - 4.8, 28.75, z + s * 5 - 0.07], [x + 4.8, 28.95, z + s * 5 + 0.07], timber);
      box(out, 'oak', [x + s * 5 - 0.07, 28.75, z - 4.8], [x + s * 5 + 0.07, 28.95, z + 4.8], timber);
    }
  for (const side of ['south', 'north', 'east', 'west']) {
    const vertical = side === 'south' || side === 'north';
    const way = side === 'south' || side === 'east' ? 1 : -1;
    const [center, middle] = vertical ? [x, z] : [z, x];
    // Twin windows in a framed field.
    const shaft = middle + way * 5.05;
    for (const u of [-0.62, 0.62]) panel(out, 'glass', side, shaft, center + u - 0.34, center + u + 0.34, 19.9, 22, 0.09, dark);
    if (level === 0) continue;
    panel(out, 'stone', side, shaft, center - 1.75, center + 1.75, 19, 25.2, 0.05, pale);
    if (level === 2)
      for (let i = -2; i <= 2; i++)
        panel(out, 'stone', side, shaft, center + i * 0.62 - 0.2, center + i * 0.62 + 0.2, 23.2, 24.7, 0.09, joint);
    frieze(out, level, side, shaft, center - 5, center + 5, 27.2);
    const base = middle + way * 5.5;
    frieze(out, level, side, base, center - 5.4, center + 5.4, 15.7);
    // Outer faces only: round relief over a framed blind arch with a door.
    if (way * middle < 0) continue;
    if (level === 2) {
      const p = sides[side].at(base);
      for (const [r, d, color] of [
        [1.15, 0.05, pale],
        [0.62, 0.09, joint],
      ])
        for (let i = 0; i < 4; i++) {
          const at = (k) => p(center + r * Math.cos((k * Math.PI) / 4), 12.3 + r * Math.sin((k * Math.PI) / 4), d);
          face(out, 'stone', [p(center, 12.3, d), at(2 * i), at(2 * i + 1), at(2 * i + 2)], sides[side].out, color);
        }
    }
    const p = sides[side].at(base);
    const line = arch(2, 5.2, level === 2 ? 5 : 3);
    for (let i = 0; i < line.length - 1; i++)
      face(out, 'stone', [p(center + line[i][0], 0, 0.05), p(center + line[i + 1][0], 0, 0.05), p(center + line[i + 1][0], line[i + 1][1], 0.05), p(center + line[i][0], line[i][1], 0.05)], sides[side].out, pale);
    panel(out, 'glass', side, base, center - 0.9, center + 0.9, 0, 3.4, 0.09, timber);
  }
}

/** Entrance front with seven open arches; both flanks with four open and four blind ones. */
function walls(out, level) {
  const front = [-24, -16, -8, 0, 8, 16, 24];
  const flank = [3.95, 11.85, 19.75, 27.6];
  const [endX, endZ] = [towerX - 5.4, towerZ - 5.4];
  arcade(out, level, 'south', wallZ, [-endX, endX], [0, 14.3], front);
  crest(out, level, 'south', wallZ, -endX, endX);
  arcade(out, level, 'north', -wallZ, [-endX, endX], [0, 14.3], front, { open: false, depth: 0.45 });
  crest(out, level, 'north', -wallZ, -endX, endX);
  for (const [side, x] of [
    ['east', wallX],
    ['west', -wallX],
  ]) {
    arcade(out, level, side, x, [0, endZ], [0, 14.3], flank);
    const blind = flank.map((z) => -z).reverse();
    arcade(out, level, side, x, [-endZ, 0], [0, 14.3], blind, { open: false, depth: 0.45 });
    crest(out, level, side, x, -endZ, endZ);
    // The gallery behind the first blind arch, seen from inside.
    panel(out, 'stone', side === 'east' ? 'west' : 'east', x > 0 ? x - 1.2 : x + 1.2, hallFront - 7.6, 0, 0, ceiling, 0, inner);
    if (level > 0)
      for (const z of blind)
        for (const [y0, y1] of [
          [2.9, 4.5],
          [6.1, 7.6],
        ])
          panel(out, 'glass', side, x, z - 0.45, z + 0.45, y0, y1, -0.4, dark);
  }
}

function hallAndCourts(out, level) {
  const flat = (x0, x1, z0, z1, y0, y1, color = roofing) => {
    box(out, 'stone', [x0, y0, z0], [x1, y1, z1], inner);
    face(out, 'cap', [[x0, y1 + 0.04, z0], [x1, y1 + 0.04, z0], [x1, y1 + 0.04, z1], [x0, y1 + 0.04, z1]], [0, 1, 0], color);
  };
  const back = hallFront - 7.6;
  const [outX, outZ] = [wallX - 1.2, wallZ - 1.2];
  // Close up the roofs stop behind the arcades, whose tops are drawn; from afar they run on to the courts.
  const near = level === 2 ? 1 : 0.05;
  const rim = level === 2 ? 15 : deck + 0.04;
  // Prayer hall, solid behind its walls.
  flat(-wallX + 0.5, wallX - 0.5, -wallZ + 0.5, back, 0, deck);
  // Ceilings and roofs of the galleries around the courts and of the covered way between them.
  flat(-outX, outX, back, hallFront - near, ceiling, deck);
  flat(-outX, outX, courtZ + near, outZ, ceiling, deck);
  flat(-passage + near, passage - near, hallFront - near, courtZ + near, ceiling, deck);
  for (const s of [-1, 1]) {
    const [a, b] = [s * (courtX + near), s * outX].sort((m, n) => m - n);
    flat(a, b, hallFront - near, courtZ + near, ceiling, deck);
    // Inner arcades around one court.
    const [c, d] = [s * passage, s * courtX].sort((m, n) => m - n);
    const across = [16, 24, 32].map((x) => x * s).sort((m, n) => m - n);
    const deep = [8.4, 18.2, 28];
    const plain = { depth: 1, trim: level === 2, rear: level === 2 || (level === 1 && 'plain'), color: inner, corner: 1 };
    arcade(out, level, 'south', hallFront, [c, d], [0, rim], across, plain);
    arcade(out, level, 'north', courtZ, [c, d], [0, rim], across, plain);
    arcade(out, level, s > 0 ? 'west' : 'east', s * courtX, [hallFront, courtZ], [0, rim], deep, plain);
    arcade(out, level, s > 0 ? 'east' : 'west', s * passage, [hallFront, courtZ], [0, rim], deep, plain);
    if (level === 2) {
      const lip = (x0, x1, z0, z1) => box(out, 'stone', [x0, 14.64, z0], [x1, 15.1, z1], pale);
      lip(c - 0.9, d + 0.9, hallFront - 1.1, hallFront + 0.15);
      lip(c - 0.9, d + 0.9, courtZ - 0.15, courtZ + 1.1);
      lip(Math.min(s * courtX - s * 0.15, s * courtX + s * 1.1), Math.max(s * courtX - s * 0.15, s * courtX + s * 1.1), hallFront + 0.15, courtZ - 0.15);
      lip(Math.min(s * passage + s * 0.15, s * passage - s * 1.1), Math.max(s * passage + s * 0.15, s * passage - s * 1.1), hallFront + 0.15, courtZ - 0.15);
    }
  }
  if (level === 2)
    for (const x of [-4, 4]) for (const z of [8.4 + 4.9, 18.2 + 4.9]) box(out, 'stone', [x - 0.8, 0, z - 0.8], [x + 0.8, ceiling, z + 0.8], inner);
  // Wooden doors and lattice windows of the hall behind its porch.
  if (level > 0)
    for (const x of [-32, -24, -16, -8, 0, 8, 16, 24, 32]) {
      panel(out, 'glass', 'south', back, x - 1.5, x + 1.5, 0.05, 3.2, 0.05, timber);
      panel(out, 'glass', 'south', back, x - 1.9, x + 1.9, 4.2, 6.2, 0.05, timber);
    }
  // Raised roofs over the middle of the hall and the dome before the qibla wall.
  flat(-12.1, 12.1, -12.3, hallFront, deck, 18.2, roofing);
  flat(-10, 10, -19.3, -12.3, deck, 16.9, roofing);
  flat(-11, 11, -40.2, -19.3, deck, 18.5, roofing);
  const [zc, half] = [-31.6, 8.2];
  box(out, 'stone', [-half, 18.5, zc - half], [half, 20.6, zc + half], pale);
  dome(out, level, 0, zc, 7.2, 20.6, 8);
  if (level > 0)
    for (const s of [-1, 1]) {
      // Stair heads beside the outer walls.
      const [a, b] = [s * 41.2, s * 44].sort((m, n) => m - n);
      box(out, 'stone', [a, deck, 3], [b, 18.4, 6.4], pale);
    }
}

function ground(out, level) {
  box(out, 'foundation', [-46, foot, -42.2], [46, 0, 42.2], paving);
  // Front terrace with planted beds and broad steps down to the axial path.
  box(out, 'foundation', [-34, -4.2, 42.2], [34, -0.15, 51.5], paving);
  if (level === 0) {
    slope(out, 'foundation', [[-34, -0.15, 51.5], [34, -0.15, 51.5], [34, -1.65, 56], [-34, -1.65, 56]], [0, 1, 0.2], paving);
    panel(out, 'foundation', 'south', 56, -34, 34, -4.2, -1.65, 0, paving);
    return;
  }
  for (let i = 0; i < 5; i++) {
    const z = 51.5 + i * 0.9;
    box(out, 'foundation', [-34, -4.2, z], [34, -0.45 - i * 0.3, z + 0.9], paving);
  }
  for (const s of [-1, 1]) {
    const [a, b] = [s * 14, s * 34].sort((m, n) => m - n);
    box(out, 'stone', [a, -0.3, 45], [b, 1.2, 51.2], stone);
    face(out, 'foundation', [[a + 0.4, 1.25, 45.4], [b - 0.4, 1.25, 45.4], [b - 0.4, 1.25, 50.8], [a + 0.4, 1.25, 50.8]], [0, 1, 0], [0.42, 0.46, 0.28]);
  }
}
function build(out, level) {
  ground(out, level);
  walls(out, level);
  hallAndCourts(out, level);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) minaret(out, level, sx, sz);
}
/** The far level has no stone or paving pattern, which darkens the near ones; its colors make up for it. */
const farTone = { stone: [0.85, 0.83, 0.8], cap: [0.89, 0.88, 0.87], foundation: [0.89, 0.88, 0.87] };
function faded(out) {
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      const tone = farTone[slot] ?? [1, 1, 1];
      out.addQuad(slot, ref, points, normal, uv, color.map((value, i) => value * tone[i]));
    },
  };
}
export const buildSkyline = layered((out) => build(faded(out), 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
