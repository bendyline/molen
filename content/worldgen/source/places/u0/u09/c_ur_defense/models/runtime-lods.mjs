/**
 * Cœur Défense's four browser levels, from its master's plan and floors
 * (next-heritage-tower-more-models.mjs). The façades are a mosaic of clear and pale panes between
 * white floor bands; each level draws that mosaic in cells of its own size, where simplification
 * tore the thousands of panes out of the blades.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  capsule,
  extrude,
  resampleRing,
} from '../../../../../../../../packages/worldgen/scripts/next-heritage-tower-more-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  face,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'window-panes',
    roughness: 0.22,
    metallic: 0,
  },
};

const data = JSON.parse(
  readFileSync(new URL('../reference-metadata.json', import.meta.url), 'utf8'),
);
const silver = [0.83, 0.85, 0.83],
  parapet = [0.71, 0.74, 0.72],
  atrium = [0.3, 0.47, 0.48],
  bars = [0.76, 0.81, 0.79];
const PANES = [
  { color: [0.7, 0.74, 0.74], share: 9 / 31 },
  { color: [0.58, 0.66, 0.68], share: 4 / 31 },
  { color: [0.29, 0.43, 0.49], share: 18 / 31 },
];
const mean = [0, 1, 2].map((i) => PANES.reduce((sum, p) => sum + p.color[i] * p.share, 0));

/** Two 161 m blades on their mapped plans, and three rounded 40 m fingers in front of them. */
const blades = (() => {
  const [lon, lat] = data.anchor,
    [cos, sin] = [Math.cos(data.heading), Math.sin(data.heading)];
  const local = (p) => {
    const e = (p.lon - lon) * 111320 * Math.cos((lat * Math.PI) / 180),
      s = -(p.lat - lat) * 111320;
    return [e * cos - s * sin, e * sin + s * cos];
  };
  return [
    ...data.elements.map((element, i) => ({
      ring: element.geometry.map(local),
      height: 161,
      floors: 41,
      seed: 10 + i,
      tower: true,
    })),
    ...[-27.55, 9.28, 46.24].map((x, i) => ({
      ring: capsule(x, 0, 18.7, 106),
      height: 40,
      floors: 9,
      seed: i,
    })),
  ];
})();

const details = [
  { cell: 15, storeys: 7, lean: 0 },
  { cell: 8.5, storeys: 3, lean: 0.35 },
  { cell: 6.8, storeys: 1, lean: 0.65 },
  { cell: 1.4, storeys: 1, lean: 1 },
];

/** The outline in steps of about `size` meters, as the master cuts its 1.4 m panes. */
function cells(ring, size) {
  const fine = resampleRing(ring);
  const count = Math.max(8, Math.round((fine.length * 1.4) / size));
  if (count >= fine.length) return fine;
  return Array.from({ length: count }, (_, i) => fine[Math.round((i * fine.length) / count)]);
}

/** The same outline without the points on its straight sides, so that bands and panes meet. */
function corners(points) {
  const kept = [points[0]];
  let from = 0;
  for (let to = 2; to <= points.length; to++) {
    const a = points[from],
      c = points[to % points.length];
    const length = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const bends = points.slice(from + 1, to).some((p) => {
      const off = (c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]);
      return Math.abs(off) / length > 0.02;
    });
    if (!bends) continue;
    from = to - 1;
    kept.push(points[from]);
  }
  return kept;
}

function around(out, slot, points, y0, y1, color, side = 1) {
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const away = [a[1] - b[1], 0, b[0] - a[0]];
    const normal = away.map((value) => (turnsRight(points) ? side : -side) * value);
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      typeof color === 'function' ? color(i) : color,
      normal,
    );
  });
}
const turnsRight = (points) =>
  points.reduce((sum, a, i) => {
    const b = points[(i + 1) % points.length];
    return sum + a[0] * b[1] - a[1] * b[0];
  }, 0) < 0;

function blade(out, { ring, height, floors, seed, tower }, level) {
  const { cell, storeys, lean } = details[level];
  const panes = cells(ring, cell),
    bands = corners(panes);
  const rows = Math.max(1, Math.round(floors / storeys));
  const storey = (height - 1.1 - (level ? 0.5 : 0)) / rows;
  const spandrel = (0.86 * floors) / rows;
  const base = level ? 0.5 : 0;
  if (level) around(out, 'concrete', bands, 0, base, [0.6, 0.63, 0.62]);
  for (let row = 0; row < rows; row++) {
    const y0 = base + row * storey,
      y1 = y0 + storey;
    around(out, 'glass', panes, y0, level ? y1 - spandrel : y1, (i) => {
      // The master's own pattern, leaning towards the mean where a cell stands for many panes.
      const pattern = (i * 19 + row * 37 + seed * 11) % 31;
      const pane = PANES[pattern < 9 ? 0 : pattern < 13 ? 1 : 2].color;
      const tone = mean.map((value, axis) => value + (pane[axis] - value) * lean);
      if (level) return tone;
      const white = row % 2 ? 0.34 : 0.14;
      return tone.map((value, axis) => value + (silver[axis] - value) * white);
    });
    if (level) around(out, 'metal', bands, y1 - spandrel, y1, silver);
  }
  // Mullions run through all floors; the master repeats them floor by floor.
  if (level === 3)
    panes.forEach(([x, z], i) => {
      const [ax, az] = panes.at(i - 1),
        [bx, bz] = panes[(i + 1) % panes.length];
      const length = Math.hypot(bx - ax, bz - az) / 0.035;
      const [tx, tz] = [(bx - ax) / length, (bz - az) / length];
      const side = turnsRight(panes) ? 1 : -1;
      const at = (along, proud) => (y) => [
        x + along * tx - proud * side * tz,
        y,
        z + along * tz + proud * side * tx,
      ];
      const [a, b, c, d] = [at(-1, -0.2), at(-1, 1), at(1, 1), at(1, -0.2)];
      for (const [p, q, way] of [
        [a, b, [-tx, 0, -tz]],
        [b, c, [-side * tz, 0, side * tx]],
        [c, d, [tx, 0, tz]],
      ])
        face(out, 'metal', [p(0.5), q(0.5), q(height - 1.1), p(height - 1.1)], silver, way);
    });
  around(out, 'metal', bands, height - 1.1, height, parapet);
  const roof = level ? height - 0.9 : height;
  // A fan from the middle covers the rounded plan.
  const middle = [0, 1].map((axis) => bands.reduce((sum, p) => sum + p[axis], 0) / bands.length);
  const rim = turnsRight(bands) ? bands : [...bands].reverse();
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    const three = [middle, a, b].map(([x, z]) => [x, roof, z]);
    const uv = three.map((p) => [p[0], p[2]]);
    out.addTriangle('metal', 'palette:#ffffff', three, [0, 1, 0], uv, silver);
  });
  if (level) around(out, 'metal', bands, roof, height, parapet, -1);
  if (!tower || !level) return;
  const span = (axis) => ring.map((p) => p[axis]);
  const [cx, cz] = [0, 1].map((axis) => (Math.min(...span(axis)) + Math.max(...span(axis))) / 2);
  for (const z of [-17, 1, 19]) {
    const top = [0.47, 0.52, 0.52];
    box(out, 'metal', [cx - 3.4, 159.9, cz + z - 3], [cx + 3.4, 160.65, cz + z + 3], top);
    for (let x = -2.7; x <= 2.8; x += [9, 9, 1.35, 0.9][level])
      if (level > 1)
        box(
          out,
          'metal',
          [cx + x, 160.65, cz + z - 2.6],
          [cx + x + 0.12, 160.78, cz + z + 2.6],
          [0.63, 0.67, 0.66],
        );
  }
}

/** Glass halls between the fingers, and the slim lift link between the two blades. */
function halls(out, level) {
  const grid = (box0, box1, color, every, faces) => {
    box(out, 'glass', [box0[0], 0.3, box0[2]], box1, color);
    if (level < 2) return;
    const [x0, , z0] = box0,
      [x1, top, z1] = box1;
    const step = level === 2 ? 2 : 1;
    for (const z of faces) {
      const front = z > 0 || z === z1 ? z1 : z0;
      const proud = front === z1 ? [z1 + 0.02, z1 + 0.1] : [z0 - 0.1, z0 - 0.02];
      for (let y = every[1] * step; y < top; y += every[1] * step)
        box(out, 'metal', [x0, y, proud[0]], [x1, y + 0.14, proud[1]], bars);
      for (let x = x0; x <= x1 + 0.01; x += every[0] * step)
        box(out, 'metal', [x - 0.05, 0, proud[0]], [x + 0.05, top, proud[1]], bars);
    }
  };
  for (const x of [-14.1, 22.7]) {
    grid([x, 0, -30], [x + 9.8, level ? 42 : 43, 27.5], atrium, [1.63, 3.5], [27.5]);
    if (!level) continue;
    // Open rafters carry a ridge over the hall.
    const step = level === 2 ? 8.1 : 5.4;
    if (level > 1)
      for (let z = -30; z < 27; z += step) {
        for (const eaves of [x, x + 9.8])
          strut(out, 'metal', [eaves, 42.1, z], [x + 4.9, 44, z], 0.14, 0.14, bars);
        strut(out, 'metal', [x, 43.3, z], [x + 9.8, 43.3, z], 0.18, 0.18, bars);
      }
  }
  grid([-55.12, 0, -29], [-42.45, 151, -14], [0.32, 0.46, 0.49], [1.5, 3.8], [-29, -14]);
}

function build(out, level) {
  const platform =
    level > 1 ? data.platformOutline : data.platformOutline.filter((_, i) => i % 4 === 0);
  extrude(out, 'concrete', platform, 0, 0.42, [0.71, 0.73, 0.71]);
  for (const item of blades) blade(out, item, level);
  halls(out, level);
  if (level < 2) return;
  // Entrance canopy, and the three bars of the building's sign.
  box(out, 'glass', [-15, 4.7, 28], [-3, 4.9, 32], [0.56, 0.7, 0.7]);
  for (const x of [-13.5, -5])
    box(out, 'metal', [x - 0.055, 0.42, 31.7], [x + 0.055, 4.7, 31.8], [0.72, 0.77, 0.77]);
  for (const [x, y0] of [
    [-11.8, 25],
    [-10.2, 23.7],
    [-8.6, 22.4],
  ])
    box(out, 'metal', [x, y0, 27.62], [x + 0.55, 30, 27.89], [0.91, 0.93, 0.89]);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
