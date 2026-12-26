/**
 * Nelum Pokuna Theatre, Colombo: a lotus of eight petals in plan whose glazed wall leans outward
 * from its foot. Terracotta louvres lie close together at the bottom and thin out toward the top,
 * where an open screen of steel and glass stands above the roof. A latticed canopy on raking
 * columns covers the broad steps in the northeast.
 *
 * The plan is OpenStreetMap way 232724407, the canopy way 1030984454. +X is east and +Z south.
 * Heights are read off the open photographs named in reference-rights/open-review.md.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  louvre: { graph: 'clay_fired', slot: 'trim', roughness: 0.78, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  panel: { graph: 'metal_painted', slot: 'wall', roughness: 0.72, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.18, metallic: 0.15 },
};

const LOUVRE = rgb('b4512f');
const STEEL = rgb('75868b');
const PALE_STEEL = rgb('9fb0b4');
const GLASS = rgb('7f9aa0');
const GLASS_DEEP = rgb('5f777d');
const SLAB = rgb('b9c0bf');
const ROOF = rgb('9b9e9c');
const HOUSE = rgb('a5694f');
const STONE = rgb('b3aca1');
const STEP = rgb('c3beb4');
const DARK = rgb('41312d');
const DOOR = rgb('9a3a2c');
const LAMP = rgb('f4f1e4');

// The mapped edge of the roof, in metres east and south of the origin.
const EDGE = [
  [-25.59, 40.79],
  [-22.3, 43.77],
  [-17.76, 46.43],
  [-12.59, 48.31],
  [-6.32, 49.88],
  [1.35, 49.72],
  [6.52, 48.47],
  [10.28, 46.43],
  [16.08, 47.05],
  [23.59, 45.81],
  [29.24, 42.82],
  [33.46, 38.44],
  [35.82, 33.74],
  [37.23, 29.98],
  [38.18, 26.38],
  [42.29, 22.83],
  [45.35, 19.21],
  [47.29, 14.86],
  [48.89, 9.55],
  [49.13, 3.75],
  [48.74, -0.52],
  [47.69, -4.63],
  [45.12, -8.94],
  [45.19, -13.32],
  [44.3, -18.56],
  [43, -23.39],
  [41.28, -27.27],
  [38.45, -31.05],
  [34.55, -35.11],
  [29.52, -37.8],
  [26.94, -38.73],
  [24.51, -39.6],
  [21.43, -41.9],
  [18.78, -44.73],
  [15.79, -46.25],
  [12.09, -47.7],
  [8.3, -48.59],
  [4.76, -49.15],
  [0.65, -49.15],
  [-3.93, -48.1],
  [-7.4, -46.98],
  [-9.98, -45.53],
  [-12.07, -43.44],
  [-15.13, -43.59],
  [-19.64, -42.87],
  [-23.99, -41.67],
  [-26.26, -40.83],
  [-28.19, -39.73],
  [-29.83, -38.77],
  [-31.6, -37.54],
  [-33.29, -35.86],
  [-34.44, -34.3],
  [-35.99, -31.59],
  [-37.93, -28.13],
  [-39.2, -25.57],
  [-40.02, -23.62],
  [-43.02, -20.27],
  [-46.35, -16.09],
  [-48.54, -11.71],
  [-49.96, -5.91],
  [-50.15, -0.97],
  [-49.11, 3.6],
  [-47.11, 8.64],
  [-45.4, 11.11],
  [-43.4, 12.45],
  [-43.54, 13.94],
  [-43.54, 16.32],
  [-43.29, 18.85],
  [-42.8, 21.2],
  [-42.06, 23.48],
  [-41.12, 26.07],
  [-39.54, 28.88],
  [-36.93, 33.25],
  [-32.66, 37.9],
  [-28.75, 40.1],
];
// The mapped outer edge of the canopy, from north to east.
const CANOPY = [
  [26.94, -38.47],
  [31.35, -45.11],
  [34.29, -43.36],
  [36.94, -41.46],
  [39.15, -39.56],
  [41.65, -37.21],
  [43.86, -34.58],
  [46.07, -32.09],
  [48.57, -28.16],
  [49.9, -25.08],
  [51.08, -22.45],
  [52.25, -18.65],
  [52.69, -15.14],
  [53.28, -11.19],
  [45.12, -8.88],
];
// Where one petal meets the next.
const CREASES = [0, 7, 14, 22, 31, 42, 55, 64];
const CENTER = [-0.5, 0.3];

// Levels above the forecourt.
const FLOOR = 2.7;
const ROOF_Y = 21.4;
const TOP = 28;
const FOOT = 0.8;
const spread = (y) => FOOT + ((1 - FOOT) * (y - FLOOR)) / (TOP - FLOOR);

/** Points spaced evenly along a chain. */
function resample(chain, count) {
  const at = [0];
  for (let i = 1; i < chain.length; i++)
    at.push(at[i - 1] + Math.hypot(chain[i][0] - chain[i - 1][0], chain[i][1] - chain[i - 1][1]));
  return Array.from({ length: count + 1 }, (_, k) => {
    const s = (at.at(-1) * k) / count;
    let i = 1;
    while (i < at.length - 1 && at[i] < s) i++;
    const t = (s - at[i - 1]) / (at[i] - at[i - 1]);
    return [0, 1].map((j) => chain[i - 1][j] + (chain[i][j] - chain[i - 1][j]) * t);
  });
}

/** The plan with the same number of steps in every petal. */
function lotus(steps) {
  return CREASES.flatMap((from, k) => {
    const to = CREASES[k + 1] ?? EDGE.length;
    const chain = Array.from({ length: to - from + 1 }, (_, i) => EDGE[(from + i) % EDGE.length]);
    return resample(chain, steps).slice(0, steps);
  });
}

/** A point of the leaning wall: `off` metres outside it. */
function lean([x, z], y, off = 0) {
  const [dx, dz] = [x - CENTER[0], z - CENTER[1]];
  const k = spread(y) + off / Math.hypot(dx, dz);
  return [CENTER[0] + dx * k, y, CENTER[1] + dz * k];
}

/** A strip of the wall between two heights. The plan runs so that its outside faces out. */
function strip(out, slot, ring, y0, y1, off, color, from = 0, to = ring.length) {
  for (let i = from; i < to; i++) {
    const [a, b] = [ring[i % ring.length], ring[(i + 1) % ring.length]];
    quad4(out, slot, lean(a, y0, off), lean(b, y0, off), lean(b, y1, off), lean(a, y1, off), color);
  }
}

function lid(out, slot, ring, y, scale, color) {
  const point = ([x, z]) => [
    CENTER[0] + (x - CENTER[0]) * scale,
    y,
    CENTER[1] + (z - CENTER[1]) * scale,
  ];
  const middle = [CENTER[0], y, CENTER[1]];
  for (let i = 0; i < ring.length; i++)
    tri(out, slot, middle, point(ring[i]), point(ring[(i + 1) % ring.length]), color);
}

function wall(out, ring, steps, detail) {
  // A plinth reaches down into the ground; the storey above it is set back behind the glass.
  const foot = (y, off) => (p) => {
    const q = lean(p, FLOOR, off);
    return [q[0], y, q[2]];
  };
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(
      out,
      'base',
      foot(-5, -0.4)(a),
      foot(-5, -0.4)(b),
      foot(FLOOR, -0.4)(b),
      foot(FLOOR, -0.4)(a),
      STONE,
    );
    quad4(
      out,
      'base',
      foot(FLOOR, -0.4)(a),
      foot(FLOOR, -0.4)(b),
      foot(FLOOR, 0.5)(b),
      foot(FLOOR, 0.5)(a),
      STONE,
    );
    quad4(
      out,
      'base',
      foot(FLOOR, 0.5)(a),
      foot(FLOOR, 0.5)(b),
      foot(FLOOR + 0.35, 0.5)(b),
      foot(FLOOR + 0.35, 0.5)(a),
      STONE,
    );
    quad4(
      out,
      'base',
      foot(FLOOR + 0.35, 0.5)(a),
      foot(FLOOR + 0.35, 0.5)(b),
      foot(FLOOR + 0.35, -0.2)(b),
      foot(FLOOR + 0.35, -0.2)(a),
      STONE,
    );
  }
  strip(out, 'glass', ring, FLOOR + 0.3, 12, 0, GLASS_DEEP);
  strip(out, 'glass', ring, 12, ROOF_Y, 0, GLASS);
  if (detail > 0)
    for (const y of [7.4, 11.9, 16.4]) strip(out, 'panel', ring, y, y + 0.42, 0.06, SLAB);
  strip(out, 'steel', ring, ROOF_Y - 0.5, ROOF_Y, 0.08, STEEL);
  lid(out, 'roof', ring, ROOF_Y, spread(ROOF_Y), ROOF);

  // Louvres: close at the foot, single bands near the roof.
  const bands =
    detail === 2
      ? [3.3, 3.95, 4.6, 5.25, 5.9, 6.55, 7.2, 7.95, 8.7, 9.5, 10.4, 11.4, 12.6, 13.9, 15.8, 18.6]
      : detail === 1
        ? [3.3, 4.6, 5.9, 7.2, 8.7, 10.4, 12.6, 15.8, 18.6]
        : [3.3, 6.2, 9.4];
  for (const y of bands) {
    const h = (detail === 0 ? 1.5 : detail === 1 ? 0.7 : 0.38) * (y > 12 ? 0.8 : 1);
    strip(out, 'louvre', ring, y, y + h, detail === 0 ? 0.3 : 0.6, LOUVRE);
  }

  // Leaning ribs at the creases and between them, up to the top of the screen.
  const every = detail === 2 ? steps / 4 : steps / 2;
  for (let i = 0; i < ring.length; i += every) {
    const thick = i % steps === 0 ? 0.5 : 0.36;
    if (detail > 0)
      beam(
        out,
        'steel',
        lean(ring[i], FLOOR + 0.3, 0.75),
        lean(ring[i], TOP, 0.05),
        thick,
        thick,
        STEEL,
      );
  }
  if (detail === 2)
    for (let i = 0; i < ring.length; i++)
      if (i % every !== 0)
        tube(out, 'steel', lean(ring[i], FLOOR + 0.3, 0.7), lean(ring[i], TOP, 0), 0.07, STEEL, 3);
}

/** The screen above the roof: open between its rods, so the sky shows through. */
function screen(out, ring, steps, detail) {
  const rails = [
    [24.6, TOP - 0.5],
    [24.6, TOP - 0.15],
    [ROOF_Y + 0.2, 24.6, TOP - 0.12],
  ][detail];
  for (const y of rails)
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [lean(ring[i], y), lean(ring[(i + 1) % ring.length], y)];
      if (detail > 0) tube(out, 'steel', a, b, y > 27 ? 0.13 : 0.1, STEEL, 3);
      else {
        const [c, d] = [lean(ring[(i + 1) % ring.length], y + 0.5), lean(ring[i], y + 0.5)];
        quad4(out, 'steel', a, b, c, d, STEEL);
        quad4(out, 'steel', b, a, d, c, STEEL);
      }
    }
  const between = detail === 2 ? 3 : detail === 1 ? 1 : 0;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    for (let k = 0; k <= between; k++) {
      if (k === 0 && detail === 2) continue;
      const t = k / (between + 1);
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      tube(
        out,
        'steel',
        lean(p, ROOF_Y - 0.1),
        lean(p, TOP - 0.1),
        detail === 0 ? 0.16 : 0.06,
        PALE_STEEL,
        3,
      );
    }
    // The edges of the glass panes, seen from both sides.
    if (detail === 2)
      for (const y of [22.6, 23.6, 25.7, 26.8]) {
        const [p, q, r, s] = [
          lean(a, y, 0.05),
          lean(b, y, 0.05),
          lean(b, y + 0.07, 0.05),
          lean(a, y + 0.07, 0.05),
        ];
        quad4(out, 'steel', p, q, r, s, PALE_STEEL);
        quad4(out, 'steel', q, p, s, r, PALE_STEEL);
      }
  }
}

/** The open-air theatre on the roof: a low rim with shallow tiers inside it. */
function roofTheatre(out, detail) {
  const sides = detail === 2 ? 32 : 12;
  const rim = 23.3;
  lathe(
    out,
    'panel',
    CENTER,
    [
      [ROOF_Y - 0.1, 23, 23],
      [rim, 22.4, 22.4],
      [rim, 21.8, 21.8],
    ],
    sides,
    HOUSE,
    {
      capTop: false,
    },
  );
  const tiers = [
    [rim, 21.8],
    [22.7, 21.8],
    [22.7, 18.6],
    [22.2, 18.6],
    [22.2, 15.4],
    [21.7, 15.4],
    [21.7, 12],
  ];
  const path = detail === 1 ? [tiers[0], [21.7, 12]] : tiers;
  lathe(
    out,
    'roof',
    CENTER,
    path.map(([y, r]) => [y, r, r]),
    sides,
    STEP,
  );
}

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function canopy(out, detail) {
  const n = [4, 7, 14][detail];
  // Both chains run from east to north, like the plan, so that their faces turn outward.
  const outer = resample(CANOPY.slice(1, -1).reverse(), n);
  const petal = resample(EDGE.slice(22, 32), n);
  const Y = 12.1;
  const inner = petal.map((p) => lean(p, Y, 0.65)).map(([x, , z]) => [x, z]);
  const at = (i, t, y) => {
    const [x, z] = lerp(inner[i], outer[i], t);
    return [x, y, z];
  };
  // The roof plate rises a little toward its thin edge.
  const top = (i, t) => at(i, t, Y + 0.55 + 0.5 * t);
  const under = (i, t) => at(i, t, Y - 0.35 + 1.0 * t);
  for (let i = 0; i < n; i++) {
    quad4(out, 'panel', top(i, 0), top(i, 1), top(i + 1, 1), top(i + 1, 0), PALE_STEEL);
    quad4(out, 'panel', under(i + 1, 0), under(i + 1, 1), under(i, 1), under(i, 0), GLASS_DEEP);
    quad4(out, 'steel', under(i, 1), under(i + 1, 1), top(i + 1, 1), top(i, 1), STEEL);
    if (detail < 2) continue;
    // The lattice under the plate, with its lamps.
    const low = (j, t) => at(j, t, Y - 0.45 + 1.0 * t);
    for (const [t0, t1] of [
      [0.02, 0.5],
      [0.5, 0.98],
    ]) {
      beam(out, 'steel', low(i, t0), low(i + 1, t1), 0.14, 0.2, STEEL);
      beam(out, 'steel', low(i + 1, t0), low(i, t1), 0.14, 0.2, STEEL);
    }
    for (const t of [0.25, 0.5, 0.75]) {
      const p = at(i, t, Y - 0.62 + t);
      const r = 0.16;
      fan(
        out,
        'glass',
        [
          [p[0] - r, p[1], p[2] - r],
          [p[0] + r, p[1], p[2] - r],
          [p[0] + r, p[1], p[2] + r],
          [p[0] - r, p[1], p[2] + r],
        ],
        LAMP,
      );
    }
  }
  for (const i of [0, n]) {
    const face = [under(i, 0), under(i, 1), top(i, 1), top(i, 0)];
    quad4(out, 'steel', ...(i === 0 ? face : face.reverse()), STEEL);
  }
  // Raking columns stand on the landing and lean out to the plate.
  const landing = FLOOR;
  const count = detail === 0 ? 2 : 4;
  for (let k = 0; k < count; k++) {
    const i = Math.round(((k + 0.5) * n) / count);
    beam(out, 'steel', at(i, 0.35, landing - 0.1), at(i, 0.73, Y + 0.6), 0.55, 0.42, STEEL);
    if (detail === 2)
      beam(out, 'steel', at(i, 0.35, landing - 0.1), at(i, 0.195, Y + 0.1), 0.3, 0.3, STEEL);
  }

  // The landing and the steps: concentric with the canopy's edge.
  const away = outer.map(([x, z]) => {
    const l = Math.hypot(x - CENTER[0], z - CENTER[1]);
    return [(x - CENTER[0]) / l, (z - CENTER[1]) / l];
  });
  const edge = (i, d, y) => [outer[i][0] + away[i][0] * d, y, outer[i][1] + away[i][1] * d];
  const base = (i, y) => {
    const p = lean(petal[i], FLOOR, -0.6);
    return [p[0], y, p[2]];
  };
  const steps = [1, 4, 9][detail];
  const rise = landing / steps;
  const run = 5.4 / steps;
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'base',
      base(i, landing),
      edge(i, 0.4, landing),
      edge(i + 1, 0.4, landing),
      base(i + 1, landing),
      STEP,
    );
    for (let s = 0; s < steps; s++) {
      const [d0, d1] = [0.4 + s * run, 0.4 + (s + 1) * run];
      const [y0, y1] = [landing - s * rise, landing - (s + 1) * rise];
      const last = s === steps - 1;
      quad4(
        out,
        'base',
        edge(i, d0, last ? -4 : y1),
        edge(i + 1, d0, last ? -4 : y1),
        edge(i + 1, d0, y0),
        edge(i, d0, y0),
        STEP,
      );
      if (!last)
        quad4(
          out,
          'base',
          edge(i, d0, y1),
          edge(i, d1, y1),
          edge(i + 1, d1, y1),
          edge(i + 1, d0, y1),
          STEP,
        );
    }
  }
  // Cheek walls close the ends.
  const reach = 0.4 + Math.max(0.8, (steps - 1) * run);
  for (const i of [0, n]) {
    const next = i === 0 ? 1 : n - 1;
    const [dx, dz] = [outer[i][0] - outer[next][0], outer[i][1] - outer[next][1]];
    const k = 0.4 / Math.hypot(dx, dz);
    const near = [
      base(i, -4),
      edge(i, reach, -4),
      edge(i, reach, Math.min(rise, 1) + 0.25),
      edge(i, 0.4, landing + 0.25),
      base(i, landing + 0.25),
    ];
    const far = near.map(([x, y, z]) => [x + dx * k, y, z + dz * k]);
    const [first, second] = i === 0 ? [far, near] : [near, far];
    fan(out, 'base', first, STONE);
    fan(out, 'base', [...second].reverse(), STONE);
    for (let j = 1; j < 5; j++) {
      const m = (j + 1) % 5;
      quad4(out, 'base', first[j], second[j], second[m], first[m], STONE);
    }
  }

  // The entrance: a dark latticed screen with red doors at its foot.
  const doors = lotusBetween(petal);
  for (let i = 0; i + 1 < doors.length; i++) {
    const [a, b] = [doors[i], doors[i + 1]];
    const face = (y0, y1, off, slot, color) =>
      quad4(
        out,
        slot,
        lean(a, y0, off),
        lean(b, y0, off),
        lean(b, y1, off),
        lean(a, y1, off),
        color,
      );
    face(FLOOR + 0.36, 11.6, 1.05, 'panel', DARK);
    if (detail > 0) face(FLOOR + 0.36, 5.6, 1.12, 'panel', DOOR);
    if (detail < 2) continue;
    for (let y = 6.4; y < 11.4; y += 0.9) face(y, y + 0.12, 1.12, 'panel', HOUSE);
    tube(out, 'steel', lean(a, FLOOR + 0.36, 1.15), lean(a, 11.6, 1.15), 0.07, STEEL, 3);
  }
}

/** The middle part of the entrance petal. */
function lotusBetween(petal) {
  const n = petal.length - 1;
  return petal.slice(Math.round(n * 0.22), Math.round(n * 0.78) + 1);
}

function build(out, detail) {
  const steps = [3, 6, 12][detail];
  const ring = lotus(steps);
  wall(out, ring, steps, detail);
  screen(out, ring, steps, detail);
  if (detail > 0) roofTheatre(out, detail);
  canopy(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures, joints or small windows. These factors, measured on rendered
// views of both levels, keep it as dark as the near ones.
const FAR = {
  louvre: [0.82, 0.8, 0.8],
  steel: [0.86, 0.86, 0.86],
  roof: [0.8, 0.79, 0.76],
  base: [0.72, 0.72, 0.72],
  panel: [0.8, 0.8, 0.8],
  glass: [0.78, 0.68, 0.67],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
