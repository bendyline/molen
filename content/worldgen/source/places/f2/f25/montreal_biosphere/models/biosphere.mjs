/**
 * Montreal Biosphere: the open steel lattice of the 1967 dome with the museum's platforms inside.
 * +X is east, +Z south; the origin is the middle of the dome at its foot, 62 m under the top and 1.8 m under the plaza.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Twice the signed area of a plan ring in x and z. */
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A level or sloping surface over any plan outline, holes after the outer ring. */
function cap(out, slot, rings, height, up, color) {
  const points = rings.flat();
  const holes = [];
  let count = 0;
  for (const ring of rings) {
    if (count) holes.push(count);
    count += ring.length;
  }
  const y = typeof height === 'function' ? height : () => height;
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((k) => [points[k][0], y(...points[k]), points[k][1]]);
    poly(out, slot, p, [0, up, 0], color);
  }
}

/** Upright faces along a plan ring, looking away from its inside (or into it). */
function wall(out, slot, ring, y0, y1, color, { inward = false, open = false } = {}) {
  const side = area(ring) > 0 !== inward ? 1 : -1;
  for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const points = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    poly(out, slot, points, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], color);
  }
}

/** An upright block over a plan ring: walls, top and, on request, its underside. */
function solid(out, slot, ring, y0, y1, color, { bottom = false, top = slot, topColor } = {}) {
  wall(out, slot, ring, y0, y1, color);
  cap(out, top, [ring], y1, 1, topColor ?? color);
  if (bottom) cap(out, slot, [ring], y0, -1, color);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

export const surfaces = {
  lattice: {
    graph: 'metal_asanoha',
    slot: 'trim',
    roughness: 0.55,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.3],
  },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.12 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  cladding: { graph: 'metal_painted', slot: 'wall', roughness: 0.7, metallic: 0.08 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'museum glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.07,
  },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'grass bank',
    slot: 'foundation',
    roughness: 1,
    metallic: 0,
  },
};
const silver = [0.47, 0.475, 0.45];
const strut = [0.46, 0.465, 0.44];
const beige = [0.5, 0.44, 0.35];
const fascia = [0.54, 0.53, 0.5];
const gravel = [0.34, 0.33, 0.3];
const white = [0.7, 0.69, 0.65];
const post = [0.5, 0.49, 0.45];
const dark = [0.085, 0.085, 0.08];
const slat = [0.44, 0.36, 0.25];
const pane = [0.1, 0.17, 0.16];
const sea = [0.19, 0.38, 0.33];
const deep = [0.08, 0.2, 0.18];
const ivy = [0.055, 0.11, 0.03];
const grass = [0.12, 0.16, 0.05];

const RADIUS = 38.1;
const CENTER = 62 - RADIUS;
/** Struts along one edge of the basic icosahedron. */
const FREQUENCY = 16;
/** Edge of one triangle in the shared lattice pattern, meters. */
const PATTERN = 0.16;

const onDome = (p, r) => {
  const l = Math.hypot(...p);
  return [(p[0] / l) * r, (p[1] / l) * r + CENTER, (p[2] / l) * r];
};

/** The ten pairs of icosahedron faces: corners a, b, c, d with the shared edge b-c. */
function diamonds() {
  const at = (row, i) => {
    const turn = (Math.PI * (2 * i + (row > 0 ? 0 : 1))) / 5;
    return [
      Math.cos(turn) * (2 / Math.sqrt(5)),
      row / Math.sqrt(5),
      Math.sin(turn) * (2 / Math.sqrt(5)),
    ];
  };
  const list = [];
  for (let i = 0; i < 5; i++) {
    list.push([[0, 1, 0], at(1, i), at(1, i + 1), at(-1, i)]);
    list.push([at(1, i), at(-1, i - 1), at(-1, i), [0, -1, 0]]);
  }
  return list;
}

/** Point (s, t) of a diamond with sides 0 to 1. */
function inside([a, b, c, d], s, t) {
  const w = s + t <= 1 ? [1 - s - t, s, t, 0] : [0, 1 - t, 1 - s, s + t - 1];
  return a.map((_, k) => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]);
}

/** Struts and their inner bracing as a pattern on a round shell that faces both ways. */
function shell(out, cells, radius, lowest) {
  const pitch = (PATTERN * FREQUENCY) / cells;
  const uv = (i, j) => [pitch * (i + j / 2), pitch * j * Math.sqrt(0.75)];
  for (const diamond of diamonds())
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        const list = [
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
          [i, j],
        ];
        const p = list.map(([s, t]) => onDome(inside(diamond, s / cells, t / cells), radius));
        if (Math.max(...p.map((q) => q[1])) < lowest) continue;
        const n = newell(p);
        const out1 = dot(n, [p[0][0], p[0][1] - CENTER, p[0][2]]) > 0;
        const uvs = list.map(([s, t]) => uv(s, t));
        const face = (points, normal, map) =>
          out.addQuad('lattice', 'metric:uv', points, normal, map, silver);
        const back = [p[0], p[3], p[2], p[1]];
        const backUv = [uvs[0], uvs[3], uvs[2], uvs[1]];
        const minus = n.map((v) => -v);
        if (out1) {
          face(p, n, uvs);
          face(back, minus, backUv);
        } else {
          face(back, minus, backUv);
          face(p, n, uvs);
        }
      }
}

/** The outer struts as real bars, for the closest view. */
function struts(out, lowest) {
  const done = new Set();
  const key = (p) => p.map((v) => Math.round(v * 100)).join();
  for (const diamond of diamonds())
    for (let i = 0; i <= FREQUENCY; i++)
      for (let j = 0; j <= FREQUENCY; j++) {
        const at = (s, t) => onDome(inside(diamond, s / FREQUENCY, t / FREQUENCY), RADIUS);
        const a = at(i, j);
        const ends = [];
        if (i < FREQUENCY) ends.push(at(i + 1, j));
        if (j < FREQUENCY) ends.push(at(i, j + 1));
        if (i > 0 && j < FREQUENCY) ends.push(at(i - 1, j + 1));
        for (const b of ends) {
          if (Math.max(a[1], b[1]) < lowest) continue;
          const [p, q] = [key(a), key(b)].sort();
          if (done.has(`${p}/${q}`)) continue;
          done.add(`${p}/${q}`);
          bar(out, 'steel', a, b, 0.1, strut, 3);
        }
      }
}

function dome(out, detail) {
  const lowest = -2.8;
  if (detail === 3) {
    struts(out, lowest);
    shell(out, 8, RADIUS - 0.6, lowest);
  } else shell(out, [4, 6, 8][detail], RADIUS, lowest);
}

/** The main deck runs north, seven degrees off the grid: a to the east and b to the north from its corner. */
const COS = Math.cos(0.122);
const SIN = Math.sin(0.122);
const on = (a, b) => [0.3 + COS * a + SIN * b, 26.8 + SIN * a - COS * b];
const plan = (a0, b0, a1, b1) => [on(a0, b0), on(a1, b0), on(a1, b1), on(a0, b1)];
const round = (x, z, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + Math.cos((i / n) * Math.PI * 2) * r,
    z + Math.sin((i / n) * Math.PI * 2) * r,
  ]);
const UNDER = 21.8;
const DECK = 23.2;

function block(out, slot, ring, y0, y1, color, look = {}) {
  solid(out, slot, ring, y0, y1, color, look);
  if (look.under) cap(out, slot, [ring], y0, -1, look.under);
}

/** The flat building under the platforms and the low rooms outside the lattice. */
function podium(out, detail) {
  const n = [10, 20, 28, 36][detail];
  const west = -14;
  const span = Math.acos(west / 34.4);
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const t = -span + (2 * span * i) / n;
    return [Math.cos(t) * 34.4, Math.sin(t) * 34.4];
  });
  wall(out, 'concrete', ring, -3, 6.4, beige);
  wall(out, 'concrete', ring, 6.4, 7.9, fascia);
  cap(out, 'concrete', [ring], 7.9, 1, gravel);
  const rooms = [
    [
      [-6.3, 37.3],
      [-0.6, 37.8],
      [5.2, 37.4],
      [10.5, 36.3],
      [15.2, 34.6],
      [14.5, 47.5],
      [-6.3, 45.9],
    ],
    [
      [5, -37.4],
      [5.5, -41.3],
      [14, -40],
      [13.4, -35.3],
      [9.4, -36.6],
    ],
    [
      [-42.2, -14],
      [-42.2, -21.9],
      [-41.6, -27.2],
      [-27.4, -26.4],
      [-30.6, -22.3],
      [-33.8, -16.9],
      [-35.3, -13.4],
    ],
    [
      [-20.4, -31.8],
      [-19.9, -38.2],
      [-9.8, -37.4],
      [-9.8, -36.6],
      [-15.7, -34.3],
    ],
  ];
  rooms.forEach((room, i) => {
    const top = i ? 5.85 : 6.05;
    wall(out, 'concrete', room, -3, top, beige);
    if (!i)
      poly(
        out,
        'concrete',
        [
          [-6.36, -3, 37.4],
          [-6.36, -3, 45.9],
          [-6.36, top, 45.9],
          [-6.36, top, 37.4],
        ],
        [-1, 0, 0],
        ivy,
      );
    cap(out, 'concrete', [room], top, 1, gravel);
  });
  // The planted bank round the northern and eastern side.
  const steps = [5, 10, 16, 24][detail];
  const arc = (radius, y) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = -1.72 + (3.1 * i) / steps;
      const w = Math.min(1, 4 * (i / steps), 4 * (1 - i / steps));
      return [Math.cos(t) * radius, -1.5 + (y + 1.5) * w, Math.sin(t) * radius];
    });
  const rows = [arc(34.3, 5.4), arc(43, 5.7), arc(50, 3.4), arc(63, -4)];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < steps; i++) {
      const face = [rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]];
      poly(out, 'turf', [face[0], face[1], face[2]], [0, 1, 0], grass);
      poly(out, 'turf', [face[0], face[2], face[3]], [0, 1, 0], grass);
    }
  if (!detail) return;
  // Entrance: doors under a glass front at the southwest corner.
  const [x0, x1, z] = [-14.4, -9.6, 32.9];
  const front = (slot, a, b, y0, y1, d, color) =>
    poly(
      out,
      slot,
      [
        [a, y0, z + d],
        [b, y0, z + d],
        [b, y1, z + d],
        [a, y1, z + d],
      ],
      [0, 0, 1],
      color,
    );
  block(
    out,
    'concrete',
    [
      [x0 - 1.4, 30],
      [-6.3, 30],
      [-6.3, z],
      [x0 - 1.4, z],
    ],
    -2,
    6.4,
    beige,
    { top: 'concrete', topColor: gravel },
  );
  front('steel', x0, x1, 3.9, 6.3, 0.03, dark);
  front('steel', x0, x1, 1.7, 3.9, 0.03, dark);
  front('concrete', x1 + 0.2, -6.3, -2, 5.6, 0.05, ivy);
  const k = detail > 1 ? 6 : 1;
  for (let i = 0; i < k; i++) {
    const [a, b] = [i, i + 1].map((j) => x0 + ((x1 - x0) * j) / k);
    front('glass', a + 0.06, b - 0.06, 4, 6.2, 0.07, pane);
    if (i > 0 && i < 5) front('glass', a + 0.08, b - 0.08, 1.85, 3.75, 0.07, pane);
  }
}

function decks(out, detail) {
  const fine = detail > 1;
  const main = plan(0, 0, 13.5, 47);
  const side = plan(-11.8, 23.6, 0, 38);
  for (const ring of [main, side]) {
    wall(out, 'cladding', ring, UNDER, DECK, fascia);
    cap(out, 'cladding', [ring], UNDER, -1, dark);
    cap(out, 'concrete', [ring], DECK, 1, gravel);
  }
  const legs = [];
  for (const b of [5, 18.3, 31.6, 43]) legs.push(on(2, b), on(11.6, b));
  legs.push(on(-9.6, 26), on(-9.6, 35.4));
  const n = [3, 4, 6, 10][detail];
  for (const [x, z] of legs.slice(0, detail ? 10 : 6))
    wall(out, 'steel', round(x, z, 0.46, n), 7.8, UNDER + 0.1, post);
  // The white rooms on the south end and the glazed rooms on the western arm.
  block(out, 'cladding', plan(1.9, 4.3, 9.4, 13.6), DECK - 0.1, 26.4, white);
  const room = plan(-11.2, 24.2, 0.6, 37.4);
  wall(out, 'glass', room, DECK, 25.7, pane);
  const eave = plan(-11.8, 23.6, 1.2, 38);
  block(out, 'cladding', eave, 25.7, 26.2, dark, { under: dark });
  if (fine)
    room.forEach((a, i) => {
      const b = room[(i + 1) % 4];
      const count = 6;
      for (let j = 0; j < count; j++)
        bar(
          out,
          'steel',
          [a[0] + ((b[0] - a[0]) * j) / count, DECK, a[1] + ((b[1] - a[1]) * j) / count],
          [a[0] + ((b[0] - a[0]) * j) / count, 25.8, a[1] + ((b[1] - a[1]) * j) / count],
          0.12,
          dark,
          3,
        );
    });
  // Lower terrace in the west on four legs, with a frame for screens.
  const terrace = [
    [-26.1, 4],
    [-10.8, 4],
    [-10.8, 18.6],
    [-26.1, 18.6],
  ];
  wall(out, 'cladding', terrace, 13, 14, fascia);
  cap(
    out,
    'cladding',
    [terrace],
    13,
    -1,
    slat.map((v) => v * 0.5),
  );
  cap(out, 'concrete', [terrace], 14, 1, gravel);
  for (const [x, z] of [
    [-14.3, 14.6],
    [-22.9, 14.6],
    [-14.3, 7.4],
    [-22.9, 7.4],
  ].slice(0, detail ? 4 : 2))
    wall(out, 'steel', round(x, z, 0.42, n), -3, 13.1, post);
  if (detail) {
    const f = [
      [-25.2, 12.6],
      [-20.2, 12.6],
      [-20.2, 16],
      [-25.2, 16],
    ];
    block(out, 'cladding', f, 16.7, 17, dark, { under: dark });
    for (const [x, z] of f) bar(out, 'steel', [x, 14, z], [x, 16.8, z], 0.16, dark, 3);
  }
  if (!fine) return;
  // Railings of the terraces.
  const rail = (ring, y) =>
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      for (const h of [0.55, 1.05])
        bar(out, 'steel', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.06, post, 3);
      const k = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4);
      for (let j = 0; j < k; j++) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k];
        bar(out, 'steel', [x, y, z], [x, y + 1.05, z], 0.06, post, 3);
      }
    });
  rail(plan(0.2, 0.2, 13.3, 46.8), DECK);
  rail(
    [
      [-25.9, 4.2],
      [-11, 4.2],
      [-11, 18.4],
      [-25.9, 18.4],
    ],
    14,
  );
}

/** The long tilted sunshade over the eastern half of the deck. */
function canopy(out, detail) {
  const [a0, a1, b0, b1] = [8.4, 15.6, 2.6, 44];
  const at = (a, b, off = 0) => {
    const [x, z] = on(a, b);
    return [x, 25.5 + ((a - a0) * 1.8) / (a1 - a0) + off, z];
  };
  if (detail < 2) {
    const face = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
    poly(out, 'steel', face, [0, 1, 0], slat);
    poly(
      out,
      'steel',
      face.map(([x, y, z]) => [x, y - 0.12, z]),
      [0, -1, 0],
      slat.map((v) => v * 0.6),
    );
  } else {
    for (const a of [a0, (a0 + a1) / 2, a1])
      bar(out, 'steel', at(a, b0, -0.1), at(a, b1, -0.1), 0.24, dark, 4);
    const n = detail > 2 ? 46 : 24;
    for (let i = 0; i < n; i++) {
      const b = b0 + ((b1 - b0) * i) / n;
      const w = ((b1 - b0) / n) * 0.62;
      const face = [at(a0, b), at(a1, b), at(a1, b + w), at(a0, b + w)];
      poly(out, 'steel', face, [0, 1, 0], slat);
      poly(
        out,
        'steel',
        face.map(([x, y, z]) => [x, y - 0.05, z]),
        [0, -1, 0],
        slat.map((v) => v * 0.7),
      );
    }
  }
  for (const [b, top] of [
    [3.4, 31.6],
    [15.5, 29.2],
    [27, 28],
    [39, 28],
  ]) {
    const [x, z] = on(12.4, b);
    bar(out, 'steel', [x, DECK, z], [x, top, z], 0.42, post, detail > 1 ? 6 : 3);
  }
}

/** Open stair tower with the round tank on top, the lift shaft and the green glass tower. */
function towers(out, detail) {
  const [sx, sz, h] = [21, 6, 4];
  const corner = [
    [sx - h, sz - h],
    [sx + h, sz - h],
    [sx + h, sz + h],
    [sx - h, sz + h],
  ];
  for (const [x, z] of corner)
    bar(out, 'steel', [x, 7.8, z], [x, 30.6, z], 0.34, post, detail > 1 ? 4 : 3);
  const top = [
    [sx - 5, sz - 5],
    [sx + 5, sz - 5],
    [sx + 5, sz + 5],
    [sx - 5, sz + 5],
  ];
  block(out, 'steel', top, 30.4, 30.8, dark, { under: dark });
  const floors = detail ? [11.6, 15.4, 19.2, 23, 26.8] : [19.2];
  floors.forEach((y, i) => {
    const z0 = i % 2 ? sz - h : sz + 1.4;
    block(
      out,
      'steel',
      [
        [sx - h, z0],
        [sx + h, z0],
        [sx + h, z0 + 2.6],
        [sx - h, z0 + 2.6],
      ],
      y - 0.25,
      y,
      dark,
      { under: dark },
    );
    if (detail < 2) return;
    corner.forEach((a, k) => {
      const b = corner[(k + 1) % 4];
      bar(out, 'steel', [a[0], y, a[1]], [b[0], y, b[1]], 0.2, dark, 3);
      if (detail > 2 && k % 2)
        bar(out, 'steel', [a[0], y - 3.8, a[1]], [b[0], y, b[1]], 0.14, dark, 3);
    });
    // One flight of steps between two landings.
    const from = i % 2 ? sz + 2 : sz - 2;
    const to = i % 2 ? sz - 1.6 : sz + 1.6;
    const x = i % 2 ? sx - 2 : sx + 2;
    const flight = [
      [x - 0.9, y - 3.8, from],
      [x + 0.9, y - 3.8, from],
      [x + 0.9, y, to],
      [x - 0.9, y, to],
    ];
    poly(out, 'steel', flight, [0, 1, 0], post);
    poly(
      out,
      'steel',
      flight.map((p) => [p[0], p[1] - 0.2, p[2]]),
      [0, -1, 0],
      dark,
    );
  });
  const n = [6, 8, 14, 20][detail];
  block(out, 'cladding', round(20.4, 7.2, 2.7, n), 30.8, 35, fascia);
  if (detail) {
    wall(out, 'steel', round(20.4, 7.2, 2.78, n), 31.6, 31.9, dark);
    wall(out, 'steel', round(20.4, 7.2, 2.78, n), 34.6, 35.1, dark);
  }
  // Lift shaft: a round glass front between stone sides, closed at the top.
  const shaft = round(11.6, -13.4, 2.4, n);
  wall(out, 'glass', shaft, 7.9, 34, deep);
  wall(out, 'concrete', shaft, 34, 36.6, beige);
  cap(out, 'concrete', [shaft], 36.6, 1, gravel);
  block(out, 'cladding', round(11.6, -13.4, 2.5, n), 38.2, 38.8, dark, { under: dark });
  if (detail) {
    for (const [x, z] of round(11.6, -13.4, 2.1, 4))
      bar(out, 'steel', [x, 36.6, z], [x, 38.3, z], 0.16, dark, 3);
    bar(out, 'steel', [11.6, 38.8, -13.4], [11.6, 46, -13.4], 0.12, white, 3);
  }
  const [x0, x1, z0, z1] = [9.9, 14, -29.8, -16];
  block(
    out,
    'concrete',
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    7.8,
    37,
    beige,
    { top: 'concrete', topColor: gravel },
  );
  const rows = detail > 1 ? 9 : 1;
  const cols = detail > 1 ? 4 : 1;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const gap = detail > 1 ? 0.07 : 0;
      const [u, v] = [
        z1 - 1.2 - ((z1 - z0 - 1.6) * j) / cols - gap,
        z1 - 1.2 - ((z1 - z0 - 1.6) * (j + 1)) / cols + gap,
      ];
      const [y0, y1] = [8.4 + (28 * i) / rows + gap, 8.4 + (28 * (i + 1)) / rows - gap];
      poly(
        out,
        'glass',
        [
          [x1 + 0.08, y0, u],
          [x1 + 0.08, y0, v],
          [x1 + 0.08, y1, v],
          [x1 + 0.08, y1, u],
        ],
        [1, 0, 0],
        i > rows / 2 ? sea : deep,
      );
    }
}

function build(out, detail) {
  podium(out, detail);
  decks(out, detail);
  canopy(out, detail);
  towers(out, detail);
  // Last, because the lattice is a blended surface.
  dome(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
