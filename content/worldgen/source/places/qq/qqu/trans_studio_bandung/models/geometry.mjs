/** Trans Studio Bandung: yellow park hall over parking decks, finned drum, red canopy, sign tower and coaster. */
import {
  beam,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const WHITE = 'palette:#ffffff';
export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.7, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.08 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: WHITE,
    name: 'dark glass and open decks',
    roughness: 0.4,
    metallic: 0.15,
  },
};
const yellow = rgb('e2a32e');
const yellowBand = rgb('e6ae36');
const yellowSkirt = rgb('d79a29');
const seam = rgb('b98421');
const blues = ['4b95b9', '458eb2', '519bbd'].map(rgb);
const pale = rgb('d9dcdb');
const panels = ['d4d8d8', 'cbd0d1', 'dbdedd'].map(rgb);
const grey = rgb('a7a69f');
const deck = rgb('c9c6bc');
const deckWhite = rgb('dedcd4');
const plinth = rgb('8f8c84');
const roofTint = rgb('b4b3ab');
const roofLine = rgb('999890');
const cave = rgb('25272a');
const glass = rgb('34424d');
const glassLight = rgb('43525d');
const storey = rgb('6d7880');
const fin = rgb('b9c0c3');
const red = rgb('b3212b');
const redShade = rgb('9a1b25');
const column = rgb('e2dfd6');
const paving = rgb('a9a49a');
const steel = rgb('2f3238');
const rail = rgb('f0b414');
const railShade = rgb('d79c10');
const fur = ['3d3e42', '47484c', '36373b', '424347'].map(rgb);
const skinTint = rgb('73757a');
const skinLight = rgb('8b8d91');
const mouthTint = rgb('1c1416');
const tongue = rgb('a8323a');
const tooth = rgb('ebe6d6');
const stone = rgb('7c6b58');
const wing = rgb('a9894c');
const dragon = rgb('77766f');
const signBlue = rgb('1f3d86');
const signRing = rgb('2456a6');
const signRed = rgb('c63339');
const letter = rgb('f1f0ea');
const film = rgb('e8842a');
const filmGreen = rgb('3f9a55');
const filmLight = rgb('efb234');
const carRed = rgb('c22836');
const chrome = rgb('c9cdd0');
const tyre = rgb('26272a');
const hair = rgb('2c2521');
const flesh = rgb('c99a78');
const shirts = ['b9c4a8', 'd8d2c4'].map(rgb);

const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const FOOT = -1.2;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const neg = (v) => v.map((w) => -w);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((w) => w / l);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** One flat face, turned toward the given direction. */
function face(out, slot, points, tint, toward) {
  let p = points;
  let n = normalFor(p[0], p[1], p[2]);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = neg(n);
  }
  if (p.length === 4) quad(out, slot, p, n, tint);
  else
    out.addTriangle(
      slot,
      WHITE,
      p,
      n,
      p.map((v) => [v[0] + v[2], v[1]]),
      tint,
    );
}
/** A quad whose corners may leave the plane, as two triangles. */
function bent(out, slot, [a, b, c, d], tint, toward) {
  face(out, slot, [a, b, c], tint, toward);
  face(out, slot, [a, c, d], tint, toward);
}
const both = (out, slot, points, tint, toward) => {
  face(out, slot, points, tint, toward);
  face(out, slot, points, tint, neg(toward));
};
/** Axis-parallel box; faces named by the axis letter, small for the low side. */
function cuboid(out, slot, [x0, x1], [y0, y1], [z0, z1], tint, faces = 'xXzZY') {
  const p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
  const list = {
    x: [
      [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
      [-1, 0, 0],
    ],
    X: [
      [p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)],
      [1, 0, 0],
    ],
    z: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)],
      [0, 0, -1],
    ],
    Z: [
      [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
      [0, 0, 1],
    ],
    y: [[p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], DOWN],
    Y: [[p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], UP],
  };
  for (const key of faces) face(out, slot, list[key][0], tint, list[key][1]);
}

// Plan rings run so that the outer side lies to the right of the running direction (x east, z south).
const outerSide = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
};
const area = (ring) =>
  ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;
const turned = (ring) => (area(ring) > 0 ? ring : [...ring].reverse());
/** Ring moved inward by d with mitred corners. */
function inset(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = outerSide(ring[(i + n - 1) % n], p);
    const b = outerSide(p, ring[(i + 1) % n]);
    const k = d / (1 + a[0] * b[0] + a[2] * b[2]);
    return [p[0] - (a[0] + b[0]) * k, p[1] - (a[2] + b[2]) * k];
  });
}
/** Level plate over a plan ring of any shape. */
function plate(out, slot, ring, y, tint, toward = UP) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map((k) => ring[index[i + k]]);
    if (Math.abs(area(t)) < 1e-4) continue;
    face(
      out,
      slot,
      t.map(([x, z]) => [x, y, z]),
      tint,
      toward,
    );
  }
}
/** Upright strip over one plan edge. */
const strip = (out, slot, a, b, y0, y1, tint, toward = outerSide(a, b)) =>
  face(
    out,
    slot,
    [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ],
    tint,
    toward,
  );
/** Level strip between two plan rings with the same number of corners. */
function ledge(out, slot, ringA, ringB, y, tint, toward) {
  ringA.forEach((a, i) => {
    const k = (i + 1) % ringA.length;
    face(
      out,
      slot,
      [
        [a[0], y, a[1]],
        [ringA[k][0], y, ringA[k][1]],
        [ringB[k][0], y, ringB[k][1]],
        [ringB[i][0], y, ringB[i][1]],
      ],
      tint,
      toward,
    );
  });
}
const edges = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const pipe = (out, a, b, r, tint, detail) =>
  tube(out, 'trim', a, b, r, tint, detail === 3 ? 6 : detail === 2 ? 4 : 3);

// Mapped outline of the hall; the narrow slot in its western side is closed.
const HALL = [
  [-78.4, 68.7],
  [-78.4, 32],
  [-78.4, 4],
  [-78.4, -9.2],
  [-78.4, -33],
  [-80.1, -51.2],
  [-89.5, -60.8],
  [-89.5, -119.9],
  [-87.8, -121.7],
  [76.3, -74.3],
  [77.7, -22.9],
  [-0.4, -22.3],
  [-14.3, -9.2],
  [-10.6, 39.9],
  [3.7, 40.3],
  [4.2, 52.1],
  [5.4, 68.7],
];
const SKIRT = 8.95;
const SMOOTH = 11.3;
/** Three open parking storeys under the closed hall. */
function decks(out, detail) {
  const ring = HALL;
  if (!detail) {
    for (const [a, b] of edges(ring)) {
      strip(out, 'base', a, b, FOOT, 7.1, deck);
      strip(out, 'glass', a, b, 7.1, SKIRT, cave);
    }
    return;
  }
  const levels = [
    [FOOT, 1.1, plinth],
    [2.7, 4.6, deck],
    [5.6, 7.1, deckWhite],
  ];
  if (detail === 1) {
    for (const [a, b] of edges(ring)) {
      for (const [y0, y1, tint] of levels) strip(out, 'base', a, b, y0, y1, tint);
      for (const [y0, y1] of [
        [1.1, 2.7],
        [4.6, 5.6],
        [7.1, SKIRT],
      ])
        strip(out, 'glass', a, b, y0, y1, cave);
    }
    return;
  }
  const back = inset(ring, 1.4);
  for (const [a, b] of edges(back)) strip(out, 'glass', a, b, 1.1, 8.3, cave);
  for (const [y0, y1, tint] of levels) {
    for (const [a, b] of edges(ring)) strip(out, 'base', a, b, y0, y1, tint);
    ledge(out, 'base', ring, back, y1, plinth, UP);
    if (y0 > 0) ledge(out, 'base', ring, back, y0, plinth, DOWN);
  }
  ledge(out, 'base', ring, back, 8.3, plinth, DOWN);
  for (const [a, b] of edges(ring)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = outerSide(a, b);
    const count = Math.max(1, Math.round(l / (detail === 3 ? 8 : 16)));
    for (let i = 0; i <= count; i++) {
      const at = Math.min(Math.max((l * i) / count, 0.5), l - 0.5) / l;
      const c = lerp(a, b, at);
      const w = [((b[0] - a[0]) / l) * 0.3, ((b[1] - a[1]) / l) * 0.3];
      const [p, q] = [
        [c[0] - w[0] - n[0] * 0.12, c[1] - w[1] - n[2] * 0.12],
        [c[0] + w[0] - n[0] * 0.12, c[1] + w[1] - n[2] * 0.12],
      ];
      for (const [y0, y1] of [
        [1.1, 2.7],
        [4.6, 5.6],
        [7.1, 8.3],
      ])
        strip(out, 'base', p, q, y0, y1, deck, n);
    }
  }
}
/** Western face: skirt over the decks, smooth band and corrugated cladding. */
function yellowWall(out, detail, a, b, top) {
  const n = outerSide(a, b);
  strip(out, 'trim', a, b, SKIRT, SMOOTH, yellowBand);
  strip(out, 'wall', a, b, SMOOTH, top, yellow);
  if (detail < 2) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (detail === 3) {
    const count = Math.round(l / 6);
    for (let i = 1; i < count; i++) {
      const c = lerp(a, b, i / count);
      const d = [((b[0] - a[0]) / l) * 0.05, ((b[1] - a[1]) / l) * 0.05];
      const at = (s) => [c[0] + d[0] * s + n[0] * 0.03, c[1] + d[1] * s + n[2] * 0.03];
      strip(out, 'trim', at(-1), at(1), SMOOTH, top - 0.3, seam, n);
    }
  }
}
/** Sloping skirt along an open chain of the plan. */
function skirt(out, chain) {
  const far = inset(HALL, -0.9);
  for (let i = chain[0]; i < chain[1]; i++) {
    const [a, b, c, d] = [HALL[i], HALL[i + 1], far[i + 1], far[i]];
    const n = outerSide(a, b);
    face(
      out,
      'wall',
      [
        [d[0], 8.3, d[1]],
        [c[0], 8.3, c[1]],
        [b[0], SKIRT, b[1]],
        [a[0], SKIRT, a[1]],
      ],
      yellowSkirt,
      [n[0], 1, n[2]],
    );
    face(
      out,
      'trim',
      [
        [d[0], 8.3, d[1]],
        [c[0], 8.3, c[1]],
        [b[0], 8.3, b[1]],
        [a[0], 8.3, a[1]],
      ],
      yellowSkirt,
      DOWN,
    );
  }
  for (const [i, k] of [
    [chain[0], 1],
    [chain[1], -1],
  ]) {
    const [a, d] = [HALL[i], far[i]];
    const s = outerSide(HALL[k > 0 ? i : i - 1], HALL[k > 0 ? i + 1 : i]);
    face(
      out,
      'trim',
      [
        [a[0], 8.3, a[1]],
        [d[0], 8.3, d[1]],
        [a[0], SKIRT, a[1]],
      ],
      yellowSkirt,
      [-s[2] * -k, 0, s[0] * -k],
    );
  }
}
/** Flat roof behind a parapet. */
function flatRoof(out, detail, ring, top, tint, cap) {
  if (!detail) {
    plate(out, 'roof', ring, top, tint);
    return;
  }
  const inner = inset(ring, 0.45);
  ledge(out, 'trim', ring, inner, top, cap, UP);
  for (const [a, b] of edges(inner))
    strip(out, 'base', a, b, top - 0.9, top, grey, neg(outerSide(a, b)));
  plate(out, 'roof', inner, top - 0.9, tint);
  if (detail < 2) return;
  const xs = ring.map((p) => p[0]);
  for (let x = -78.4 + 12; x < Math.max(...xs); x += detail === 3 ? 12 : 24) {
    const hits = edges(inner)
      .filter(([a, b]) => a[0] > x !== b[0] > x)
      .map(([a, b]) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]))
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2)
      cuboid(
        out,
        'roof',
        [x - 0.2, x + 0.2],
        [top - 0.95, top - 0.78],
        [hits[i] + 0.1, hits[i + 1] - 0.1],
        roofLine,
        'xXY',
      );
  }
}
const MAIN = turned([
  [-78.4, 68.7],
  [-78.4, 32],
  [-60, 32],
  [-60, -33],
  [-15.6, -33],
  [-14.3, -9.2],
  [-10.6, 39.9],
  [3.7, 40.3],
  [4.2, 52.1],
  [5.4, 68.7],
]);
const NORTH = turned([
  [-78.4, -33],
  [-80.1, -51.2],
  [-89.5, -60.8],
  [-89.5, -119.9],
  [-87.8, -121.7],
  [76.3, -74.3],
  [77.7, -22.9],
  [-0.4, -22.3],
  [-14.3, -9.2],
  [-15.6, -33],
  [-60, -33],
]);
const strips = [
  [4, 32, 18.2],
  [-9.2, 4, 24.5],
  [-33, -9.2, 18.2],
];
function hall(out, detail) {
  const wall = (a, b, top) => yellowWall(out, detail, a, b, top);
  // western side, from the plaza to the mapped northern corner
  wall([-78.4, 68.7], [-78.4, 32], 28.1);
  for (const [z0, z1, top] of strips) wall([-78.4, z1], [-78.4, z0], top);
  wall([-78.4, -33], [-80.1, -51.2], 24.5);
  wall([-80.1, -51.2], [-89.5, -60.8], 24.5);
  wall([-89.5, -60.8], [-89.5, -119.9], 24.5);
  wall([-89.5, -119.9], [-87.8, -121.7], 24.5);
  wall([-87.8, -121.7], [76.3, -74.3], 24.5);
  if (detail > 1) skirt(out, [0, 9]);
  // steps between the roofs
  strip(out, 'wall', [-78.4, 32], [-60, 32], 17, 28.1, yellow);
  strip(out, 'wall', [-60, 32], [-60, -33], 17, 28.1, yellow);
  strip(out, 'wall', [-60, -33], [-15.6, -33], 23.4, 28.1, yellow);
  strip(out, 'wall', [-15.6, -33], [-14.3, -9.2], 23.4, 28.1, grey);
  strip(out, 'wall', [-78.4, 4], [-60, 4], 17, 24.5, yellow, [0, 0, 1]);
  strip(out, 'wall', [-78.4, -9.2], [-60, -9.2], 17, 24.5, yellow, [0, 0, -1]);
  strip(out, 'wall', [-78.4, -33], [-60, -33], 17, 24.5, yellow, [0, 0, 1]);
  // eastern sides, mostly against the mall
  for (const [a, b, top] of [
    [[76.3, -74.3], [77.7, -22.9], 24.5],
    [[77.7, -22.9], [-0.4, -22.3], 24.5],
    [[-0.4, -22.3], [-14.3, -9.2], 24.5],
  ]) {
    strip(out, 'base', a, b, detail > 1 ? 8.3 : SKIRT, 17, grey);
    strip(out, 'wall', a, b, 17, top, yellow);
  }
  for (const [a, b] of [
    [
      [-14.3, -9.2],
      [-10.6, 39.9],
    ],
    [
      [-10.6, 39.9],
      [3.7, 40.3],
    ],
    [
      [3.7, 40.3],
      [4.2, 52.1],
    ],
    [
      [4.2, 52.1],
      [5.4, 68.7],
    ],
  ])
    strip(out, 'base', a, b, detail > 1 ? 8.3 : SKIRT, 28.1, grey);
  // southern face in blue tiles behind the rock
  const [cols, rows] = [
    [1, 1],
    [2, 1],
    [8, 3],
    [16, 5],
  ][detail];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      strip(
        out,
        'trim',
        [-29 - (49.4 * i) / cols, 68.7],
        [-29 - (49.4 * (i + 1)) / cols, 68.7],
        SKIRT + ((28.1 - SKIRT) * j) / rows,
        SKIRT + ((28.1 - SKIRT) * (j + 1)) / rows,
        blues[(i * 2 + j) % 3],
        [0, 0, 1],
      );
  strip(out, 'base', [5.4, 68.7], [-29, 68.7], SKIRT, 28.1, grey);
  if (detail > 1) strip(out, 'base', [5.4, 68.7], [-78.4, 68.7], 8.3, SKIRT, deckWhite);
  flatRoof(out, detail, MAIN, 28.1, roofTint, pale);
  flatRoof(out, detail, NORTH, 24.5, roofTint, yellowBand);
  for (const [z0, z1, top] of strips)
    flatRoof(
      out,
      detail,
      turned([
        [-78.4, z0],
        [-60, z0],
        [-60, z1],
        [-78.4, z1],
      ]),
      top,
      roofTint,
      yellowBand,
    );
  // low mapped remainder at the northwest corner
  const low = turned([
    [-89.5, -60.8],
    [-100.5, -72],
    [-100.8, -107.7],
    [-89.5, -119.9],
  ]);
  for (const [a, b] of edges(low)) strip(out, 'base', a, b, FOOT, 4.5, grey);
  plate(out, 'base', low, 4.5, plinth);
}

const DRUM = [-18.5, 85.3];
const around = (r, k, n, y, c = DRUM) => {
  const t = (2 * Math.PI * k) / n;
  return [c[0] + r * Math.cos(t), y, c[1] + r * Math.sin(t)];
};
const radial = (k, n) => {
  const t = (2 * Math.PI * k) / n;
  return [Math.cos(t), 0, Math.sin(t)];
};
/** Round glass building with upright light fins on a gallery. */
function drum(out, detail) {
  const n = [12, 24, 48, 48][detail];
  const top = 32.4;
  const floors = detail > 1 ? [8.3, 10.1, 13.9, 17.7, 21.6, 25.4, 29.2, top] : [8.3, top];
  const ring = (slot, r, y0, y1, tint, count = n) => {
    for (let k = 0; k < count; k++)
      face(
        out,
        slot,
        [
          around(r, k, count, y0),
          around(r, k + 1, count, y0),
          around(r, k + 1, count, y1),
          around(r, k, count, y1),
        ],
        tint,
        radial(k + 0.5, count),
      );
  };
  const flat = (slot, r0, r1, y, tint, toward, count = n) => {
    for (let k = 0; k < count; k++)
      face(
        out,
        slot,
        [
          around(r0, k, count, y),
          around(r1, k, count, y),
          around(r1, k + 1, count, y),
          around(r0, k + 1, count, y),
        ],
        tint,
        toward,
      );
  };
  const disc = (slot, r, y, tint, count = n) =>
    plate(
      out,
      slot,
      Array.from({ length: count }, (_, k) => around(r, k, count, 0)).map((p) => [p[0], p[2]]),
      y,
      tint,
    );
  const R = 12.1;
  for (let j = 0; j + 1 < floors.length; j++) {
    for (let k = 0; k < n; k++)
      face(
        out,
        'glass',
        [
          around(R, k, n, floors[j]),
          around(R, k + 1, n, floors[j]),
          around(R, k + 1, n, floors[j + 1]),
          around(R, k, n, floors[j + 1]),
        ],
        (k * 5 + j * 7) % 11 < 3 ? glassLight : glass,
        radial(k + 0.5, n),
      );
    if (detail === 3 && j) ring('trim', R + 0.05, floors[j] - 0.18, floors[j] + 0.06, storey);
  }
  if (detail)
    for (let k = 0; k < n; k++) {
      const [e, t] = [radial(k, n), [-radial(k, n)[2], 0, radial(k, n)[0]]];
      const at = (r, s, y) => add(add([DRUM[0], y, DRUM[1]], e, r), t, s);
      const w = detail === 1 ? 0.22 : 0.13;
      const [r0, r1, y1] = [R - 0.1, R + 0.42, 33.2];
      face(out, 'trim', [at(r1, -w, 8.3), at(r1, w, 8.3), at(r1, w, y1), at(r1, -w, y1)], fin, e);
      if (detail < 2) continue;
      for (const s of [-1, 1])
        face(
          out,
          'trim',
          [at(r0, w * s, 8.3), at(r1, w * s, 8.3), at(r1, w * s, y1), at(r0, w * s, y1)],
          fin,
          t.map((v) => v * s),
        );
      face(out, 'trim', [at(r0, -w, y1), at(r1, -w, y1), at(r1, w, y1), at(r0, w, y1)], fin, UP);
      face(
        out,
        'trim',
        [at(r0, -w, top), at(r0, w, top), at(r0, w, y1), at(r0, -w, y1)],
        fin,
        neg(e),
      );
      // single light panels between the fins
      if (detail === 3 && (k * 7) % 5 < 2) {
        const j = 1 + ((k * 3) % 5);
        const m = (s, y) => {
          const [g, h] = [radial(k + 0.5, n), radial(k + 0.5, n)];
          return [
            DRUM[0] + g[0] * (R + 0.03) - h[2] * s,
            y,
            DRUM[1] + g[2] * (R + 0.03) + h[0] * s,
          ];
        };
        const [y0, y2] = [floors[j] + 0.1, floors[j + 1] - 0.25];
        face(
          out,
          'trim',
          [m(-0.22, y0), m(0.22, y0), m(0.22, y2), m(-0.22, y2)],
          pale,
          radial(k + 0.5, n),
        );
      }
    }
  if (detail) {
    flat('trim', R, R - 0.5, top, pale, UP);
    for (let k = 0; k < n; k++)
      face(
        out,
        'trim',
        [
          around(R - 0.5, k, n, 31.4),
          around(R - 0.5, k + 1, n, 31.4),
          around(R - 0.5, k + 1, n, top),
          around(R - 0.5, k, n, top),
        ],
        grey,
        neg(radial(k + 0.5, n)),
      );
    disc('roof', R - 0.5, 31.4, roofTint);
  } else disc('roof', R, top, roofTint);
  // gallery and recessed foot
  const g = 14.4;
  const m = detail < 2 ? n : 32;
  ring('trim', g, 7.6, 8.3, deckWhite, m);
  flat('base', 11, g, 8.3, paving, UP, m);
  if (detail) flat('base', 11, g, 7.6, plinth, DOWN, m);
  ring('glass', 11, FOOT, 7.6, cave, m);
  if (detail < 2) return;
  for (let k = 0; k < 16; k++) {
    const p = around(13.4, k + 0.5, 16, 0);
    tube(out, 'base', [p[0], FOOT, p[2]], [p[0], 7.65, p[2]], 0.38, column, detail === 3 ? 8 : 5);
  }
  for (const y of detail === 3 ? [8.75, 9.12, 9.45] : [9.2])
    for (let k = 0; k < m; k++) {
      const h = detail === 3 ? 0.07 : 0.3;
      both(
        out,
        'trim',
        [
          around(g - 0.1, k, m, y - h),
          around(g - 0.1, k + 1, m, y - h),
          around(g - 0.1, k + 1, m, y + h),
          around(g - 0.1, k, m, y + h),
        ],
        deckWhite,
        radial(k + 0.5, m),
      );
    }
  for (let k = 0; k < m; k++) {
    const p = around(g - 0.14, k, m, 0);
    beam(out, 'trim', [p[0], 8.28, p[2]], [p[0], 9.5, p[2]], 0.12, 0.12, deckWhite);
  }
}

/** White panelled block beside the drum and the grey link behind it. */
function sideBlocks(out, detail) {
  const [x0, x1, z0, z1] = [-9, 1.5, 68.7, 94];
  const [n, rows] = [
    [1, 1],
    [1, 1],
    [3, 4],
    [6, 7],
  ][detail];
  const top = 28.1;
  for (const [a, b, count] of [
    [[x0, z0], [x0, z1], n],
    [[x0, z1], [x1, z1], Math.max(1, n >> 1)],
    [[x1, z1], [x1, z0], n],
  ]) {
    const side = a[1] === b[1] ? [0, 0, 1] : [Math.sign(a[0] + 3), 0, 0];
    strip(out, 'base', a, b, FOOT, 14, grey, side);
    for (let i = 0; i < count; i++)
      for (let j = 0; j < rows; j++)
        strip(
          out,
          'trim',
          lerp(a, b, i / count),
          lerp(a, b, (i + 1) / count),
          14 + (14.1 * j) / rows,
          14 + (14.1 * (j + 1)) / rows,
          panels[(i * 2 + j) % 3],
          side,
        );
  }
  const ring = turned([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
  flatRoof(out, Math.min(detail, 1), ring, top, roofTint, pale);
  cuboid(out, 'base', [-26.5, x0], [FOOT, 24.5], [z0, 77], grey, 'xZY');
}

const LETTERS = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.22, 0.36, 0.78, 0.36],
  B: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 1, 1, 1],
  D: [0, 0, 0, 1, 0, 1, 1, 0.75, 1, 0.75, 1, 0.25, 1, 0.25, 0, 0],
  G: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0.45, 1, 0.45, 0.6, 0.45],
  I: [0.5, 0, 0.5, 1],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  O: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1],
  R: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5, 0.4, 0.5, 1, 0],
  S: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  T: [0.5, 0, 0.5, 1, 0, 1, 1, 1],
  U: [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1],
};
/** Flat strokes of one letter; place maps letter coordinates to space. */
function glyph(out, name, place, weight, tint, normal) {
  const g = LETTERS[name] ?? [];
  for (let k = 0; k < g.length; k += 4) {
    const [a, b] = [place(g[k], g[k + 1]), place(g[k + 2], g[k + 3])];
    const along = unit(add(b, a, -1)).map((v) => (v * weight) / 2);
    const wide = unit(cross(normal, along)).map((v) => (v * weight) / 2);
    face(
      out,
      'trim',
      [
        add(add(a, along, -1), wide, -1),
        add(add(b, along), wide, -1),
        add(add(b, along), wide),
        add(add(a, along, -1), wide),
      ],
      tint,
      normal,
    );
  }
}

// Canopy: three folded lines from the drum round the corner to the eastern side.
const EAVE = [
  [-25.1, 104],
  [-27.6, 131],
  [2.3, 137.7],
];
const FOLD = [
  [-11.2, 94.6],
  [-9.4, 126.6],
  [5.4, 129.6],
];
const SILL = [
  [-6.5, 94.05],
  [-6.5, 121.4],
  [7.5, 124.1],
];
const CANOPY = turned([
  ...EAVE,
  [7.5, 124.1],
  [7.8, 114.2],
  [8, 102.6],
  [5.4, 68.7],
  [1.5, 68.7],
  [1.5, 94],
  [-6.5, 94.05],
  [-11.2, 94.6],
]);
const LIP = 16.4;
function canopy(out, detail) {
  const y = [LIP - 1, LIP - 1, 8.7];
  const lift = (p, h) => [p[0], h, p[1]];
  if (detail) {
    const inner = inset(CANOPY, 0.4);
    ledge(out, 'trim', CANOPY, inner, LIP, red, UP);
    for (const [a, b] of edges(inner))
      strip(out, 'trim', a, b, LIP - 0.35, LIP, redShade, neg(outerSide(a, b)));
    plate(out, 'roof', inner, LIP - 0.35, roofTint);
  } else plate(out, 'roof', CANOPY, LIP, roofTint);
  for (const [a, b] of [
    [EAVE[1], EAVE[0]],
    [EAVE[2], EAVE[1]],
    [[7.5, 124.1], EAVE[2]],
    [EAVE[0], FOLD[0]],
  ])
    strip(out, 'trim', a, b, LIP - 1, LIP, red);
  const steps = [1, 1, 3, 5][detail];
  // the soffit drops in a hollow curve from the columns to the glass front
  const fall = (j, k) => {
    const t = k / steps;
    const p = lerp(FOLD[j], SILL[j], t * 0.55 + (1 - Math.cos((t * Math.PI) / 2)) * 0.45);
    return [p[0], y[1] + (y[2] - y[1]) * t, p[1]];
  };
  for (let i = 0; i < 2; i++) {
    bent(
      out,
      'trim',
      [lift(EAVE[i], y[0]), lift(EAVE[i + 1], y[0]), lift(FOLD[i + 1], y[1]), lift(FOLD[i], y[1])],
      red,
      DOWN,
    );
    const line = (k) => [fall(i, k), fall(i + 1, k)];
    for (let k = 0; k < steps; k++) {
      const [[a, b], [c, d]] = [line(k), line(k + 1)];
      bent(out, 'trim', [a, b, d, c], k % 2 ? red : redShade, i ? [0, -1, 1] : [-1, -1, 0]);
    }
  }
  // closed ends of the fold
  strip(out, 'trim', FOLD[0], SILL[0], y[1], LIP, redShade, [0, 0, -1]);
  for (const [j, toward] of [
    [0, [0, 0, -1]],
    [2, [1, 0, 0.4]],
  ])
    for (let k = 0; k < steps; k++)
      face(out, 'trim', [lift(SILL[j], y[1]), fall(j, k), fall(j, k + 1)], redShade, toward);
  // eastern wall of the entrance hall
  for (const [a, b] of [
    [
      [5.4, 68.7],
      [8, 102.6],
    ],
    [
      [8, 102.6],
      [7.8, 114.2],
    ],
    [
      [7.8, 114.2],
      [7.5, 124.1],
    ],
  ])
    strip(out, 'base', a, b, FOOT, LIP, grey, [1, 0, 0]);
  // glass front
  const bays = [
    [SILL[0], SILL[1], [-1, 0, 0], 9],
    [SILL[1], SILL[2], unit([-0.19, 0, 1]), 5],
  ];
  for (const [a, b, n, count] of bays) {
    strip(out, 'glass', a, b, 0, y[2], glass, n);
    if (detail < 2) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let k = 0; k <= count; k++) {
      const c = lerp(a, b, k / count);
      const at = (s) => [c[0] + t[0] * s + n[0] * 0.06, c[1] + t[1] * s + n[2] * 0.06];
      strip(out, 'trim', at(-0.08), at(0.08), 0.15, y[2], steel, n);
    }
    const shift = (p) => [p[0] + n[0] * 0.09, p[1] + n[2] * 0.09];
    for (const h of [3.1, 4.9]) strip(out, 'trim', shift(a), shift(b), h, h + 0.22, steel, n);
  }
  if (detail > 1)
    [...'TRANS STUDIO BANDUNG'].forEach((name, i) => {
      const place = (u, v) => [-6.64, 5.55 + 1.35 * v, 95.6 + (i + 0.72 * u) * 1.22];
      glyph(out, name, place, 0.27, letter, [-1, 0, 0]);
    });
  // forecourt slab under the canopy
  const slab = turned([
    [-24.2, 104.5],
    [-26.6, 130.2],
    [2, 136.6],
    [7.5, 124.1],
    [-6.5, 121.4],
    [-6.5, 94.05],
    [-11.2, 94.6],
  ]);
  plate(out, 'base', slab, 0.15, paving);
  for (const [a, b] of edges(slab)) strip(out, 'base', a, b, FOOT, 0.15, plinth);
  for (const [x, z] of [
    [-10, 97.2],
    [-10, 107.25],
    [-10, 117.3],
    [-10, 127.3],
    [0, 129.6],
  ]) {
    tube(out, 'base', [x, 0.1, z], [x, 15.7, z], 0.85, column, [4, 6, 10, 16][detail]);
    if (detail === 3)
      for (const h of [4, 8, 12])
        tube(out, 'base', [x, h - 0.04, z], [x, h + 0.04, z], 0.87, grey, 16);
  }
  if (!detail) return;
  // stay masts on the roof
  for (const [x, z, ends] of [
    [
      -4.2,
      118,
      [
        [-26.8, 124],
        [-27.2, 129.5],
        [-14, 133.6],
      ],
    ],
    [
      -3.4,
      103,
      [
        [-25.6, 106],
        [-26.1, 112],
        [-26.5, 118],
      ],
    ],
  ]) {
    pipe(out, [x, LIP - 0.4, z], [x, 23.3, z], 0.55, steel, detail);
    if (detail < 2) continue;
    cuboid(out, 'trim', [x - 0.9, x + 0.6], [21.6, 22.9], [z - 0.45, z + 0.45], steel, 'xXzZYy');
    for (const [ex, ez] of ends)
      tube(out, 'trim', [x - 0.6, 22.4, z], [ex, LIP, ez], 0.06, steel, 3);
  }
}

// Coaster: control points with the side of the track that carries the train.
const CORE = [-45.5, 21, 148];
const LAP = [
  [[-63.6, 13.4, 69], UP],
  [[-62.8, 14.6, 84], UP],
  [[-61.8, 15.6, 98], UP],
  [[-57.6, 14.2, 105], UP],
  [[-52.4, 12.2, 112], UP],
  [[-48.6, 10.4, 121], UP],
  [[-46.4, 9.1, 131], UP],
  [[-45, 8, 138.6], UP],
  [[-44, 7.4, 144], UP],
  [
    [-43.3, 7.6, 145.9],
    [-0.1, 1, 0],
  ],
  [[-41.3, 9.1, 146.6], null],
  [[-39.7, 11.2, 146.5], null],
  [[-37.5, 17.4, 146.4], null],
  [[-36.7, 22.3, 146.4], null],
  [[-36.3, 27.7, 146.4], null],
  [[-38.1, 32.8, 146.5], null],
  [[-41.6, 34.9, 147], null],
  [[-45.7, 33.9, 148], null],
  [
    [-48.3, 31, 148.6],
    [0.7, -0.6, 0.25],
  ],
  [
    [-50.8, 27.3, 149.1],
    [0.7, -0.3, 0.7],
  ],
  [
    [-53.7, 20, 149.7],
    [0, 0, 1],
  ],
  [
    [-55.6, 15, 150],
    [-0.7, 0.3, 0.7],
  ],
  [
    [-58.1, 11, 150],
    [-0.6, 0.9, 0.2],
  ],
  [[-60.7, 10.1, 148.4], UP],
  [[-61.5, 9.8, 144.4], UP],
  [[-60.4, 9.5, 136.5], UP],
  [[-58.6, 9.2, 126], UP],
  [[-59.6, 9.3, 112], UP],
  [[-61.4, 9.6, 98], UP],
  [[-62, 10, 84], UP],
  [[-62.6, 10.2, 69], UP],
];
const SPIKE = [
  [[-43.9, 7.45, 144.8], UP],
  [
    [-43.4, 8.1, 142.2],
    [0.1, 1, 0.25],
  ],
  [
    [-43.3, 10.6, 139.6],
    [0.25, 0.7, 0.65],
  ],
  [
    [-43.5, 14.5, 138],
    [0.4, 0.2, 0.9],
  ],
  [
    [-43.7, 20, 137.5],
    [0.55, 0, 0.83],
  ],
  [
    [-43.75, 27, 137.4],
    [0.55, 0, 0.83],
  ],
  [
    [-43.75, 34, 137.4],
    [0.55, 0, 0.83],
  ],
  [
    [-43.75, 42, 137.4],
    [0.55, 0, 0.83],
  ],
  [
    [-43.75, 49.2, 137.4],
    [0.55, 0, 0.83],
  ],
];
/** Smooth curve through the control points. */
function course(list, per) {
  const p = list.map(([q]) => q);
  const u = list.map(([q, side]) => side ?? add(CORE, q, -1).map((v, i) => (i === 2 ? 0 : v)));
  const rows = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    const last = i + 2 === p.length;
    for (let k = 0; k < per + (last ? 1 : 0); k++) {
      const t = k / per;
      const at = b.map(
        (_, j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
      );
      rows.push({ at, up: lerp(unit(u[i]), unit(u[i + 1]), t) });
    }
  }
  rows.forEach((r, i) => {
    const t = unit(add(rows[Math.min(rows.length - 1, i + 1)].at, rows[Math.max(0, i - 1)].at, -1));
    r.t = t;
    r.side = unit(cross(t, r.up));
    r.up = cross(r.side, t);
  });
  return rows;
}
function track(out, detail, list, tint = rail, under = railShade) {
  if (detail < 2) {
    const rows = course(list, detail ? 2 : 1);
    tubePath(
      out,
      'trim',
      rows.map((r) => r.at),
      detail ? 0.36 : 0.5,
      tint,
      detail ? 4 : 3,
    );
    return;
  }
  const rows = course(list, detail === 3 ? 4 : 2);
  for (const s of [-1, 1])
    tubePath(
      out,
      'trim',
      rows.map((r) => add(r.at, r.side, 0.48 * s)),
      0.09,
      tint,
      detail === 3 ? 5 : 3,
    );
  tubePath(
    out,
    'trim',
    rows.map((r) => add(r.at, r.up, -0.5)),
    0.16,
    under,
    detail === 3 ? 6 : 4,
  );
  const pitch = detail === 3 ? 1.25 : 2.6;
  let left = pitch / 2;
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [rows[i], rows[i + 1]];
    const l = Math.hypot(...add(b.at, a.at, -1));
    for (; left < l; left += pitch) {
      const k = left / l;
      const [at, up, side, t] = ['at', 'up', 'side', 't'].map((key) => lerp(a[key], b[key], k));
      const low = add(at, up, -0.45);
      const [p, q] = [add(at, side, -0.48), add(at, side, 0.48)];
      for (const end of [p, q]) {
        const w = unit(t).map((v) => v * 0.07);
        both(out, 'trim', [add(low, w, -1), add(low, w), add(end, w), add(end, w, -1)], tint, up);
      }
      if (detail === 3) {
        const w = unit(t).map((v) => v * 0.055);
        both(out, 'trim', [add(p, w, -1), add(p, w), add(q, w), add(q, w, -1)], tint, up);
      }
    }
    left -= l;
  }
}
/** Black steel bent under a level stretch of track. */
function bentUnder(out, detail, [x, y, z], [dx, dz], tie = true) {
  const top = y - 0.95;
  const w = 1.2;
  const [a, b] = [
    [x - dx * w, z - dz * w],
    [x + dx * w, z + dz * w],
  ];
  for (const p of [a, b]) pipe(out, [p[0], FOOT, p[1]], [p[0], top, p[1]], 0.17, steel, detail);
  if (detail === 1) return;
  pipe(out, [a[0], top - 0.1, a[1]], [b[0], top - 0.1, b[1]], 0.16, steel, detail);
  if (!tie) return;
  for (const [y0, y1] of detail === 3
    ? [
        [0.4, top / 2],
        [top / 2, top - 0.4],
      ]
    : [[0.4, top - 0.4]]) {
    pipe(out, [a[0], y0, a[1]], [b[0], y1, b[1]], 0.09, steel, 2);
    pipe(out, [b[0], y0, b[1]], [a[0], y1, a[1]], 0.09, steel, 2);
  }
}
const LEGS = [
  [-48.8, 150, 36.6],
  [-36.2, 147.4, 36.2],
  [-44.5, 136.1, 48.6],
];
const RINGS = [7.2, 14.4, 21.4, 28.6];
/** Three-legged pipe tower that holds loop, spike and sign; its rear leg carries the spike. */
function tower(out, detail) {
  for (const [x, z, top] of LEGS)
    tube(
      out,
      'trim',
      [x, FOOT, z],
      [x, top, z],
      detail ? 0.37 : 0.55,
      steel,
      [3, 4, 6, 10][detail],
    );
  const pairs = detail
    ? [
        [0, 1],
        [1, 2],
        [2, 0],
      ]
    : [[0, 1]];
  const at = (i, y) => [LEGS[i][0], y, LEGS[i][1]];
  for (const [i, j] of pairs) {
    for (const y of RINGS) pipe(out, at(i, y), at(j, y), detail ? 0.21 : 0.3, steel, detail);
    if (!detail || (detail === 1 && i)) continue;
    const list = [0.3, ...RINGS, 35.6];
    for (let k = 0; k + 1 < list.length; k++) {
      const apex = lerp(at(i, list[k + 1]), at(j, list[k + 1]), 0.5);
      pipe(out, at(i, list[k]), apex, 0.17, steel, detail);
      pipe(out, at(j, list[k]), apex, 0.17, steel, detail);
    }
  }
  if (detail > 1) {
    for (const [i, j] of pairs) pipe(out, at(i, 35.8), at(j, 35.8), 0.21, steel, detail);
    // collars on the legs
    if (detail === 3)
      for (const [x, z] of LEGS)
        for (const y of [10.8, 17.9, 25, 32.2])
          tube(out, 'trim', [x, y - 0.15, z], [x, y + 0.15, z], 0.47, steel, 10);
  }
  // post of the long descent and its struts
  pipe(out, [-54, FOOT, 150.1], [-54, 19.1, 150.1], 0.25, steel, detail);
  if (detail) {
    pipe(out, [-54, 19, 150.1], at(0, 21.4), 0.17, steel, detail);
    pipe(out, [-54, 19, 150.1], at(2, 17.5), 0.17, steel, detail);
    pipe(out, [-50.7, 27.2, 149.5], at(0, 28.6), 0.17, steel, detail);
    pipe(out, [-37.6, 32.6, 146.6], at(1, 32), 0.17, steel, detail);
    pipe(out, [-36.3, 22.3, 146.6], at(1, 21.4), 0.17, steel, detail);
  }
  // links, cap and mast of the spike
  if (detail > 1)
    for (const y of [21.4, 28.6, 35.8, 42, 47.8])
      pipe(out, [-44.5, y, 136.1], [-44, y, 137], 0.14, steel, detail);
  cuboid(out, 'trim', [-45, -43.1], [48.6, 49], [135.6, 138], rail, 'xXzZYy');
  if (detail) {
    for (const x of [-44.9, -43.2])
      for (const z of [135.7, 137.9]) beam(out, 'trim', [x, 49, z], [x, 50.1, z], 0.16, 0.16, rail);
    cuboid(out, 'trim', [-45, -43.1], [50, 50.3], [135.6, 138], rail, 'xXzZYy');
  }
  tube(out, 'trim', [-43.7, 49, 136.6], [-43.7, 53.5, 136.6], detail ? 0.07 : 0.15, steel, 3);
}
function coaster(out, detail) {
  track(out, detail, LAP);
  // the upper part of the spike is black
  track(out, detail, SPIKE.slice(0, 5));
  track(out, detail, SPIKE.slice(4), steel, steel);
  tower(out, detail);
  if (!detail) return;
  const spots = [
    [-62.6, 14.9, 88, 0],
    [-61.6, 15.6, 98.6, 0.5],
    [-52.4, 12.2, 112, 0.9],
    [-46.4, 9.1, 131, 0.2],
    [-44, 7.4, 143.8, 0],
    [-61.4, 9.75, 143.4, 0],
    [-58.6, 9.2, 126, 0],
    [-59.6, 9.3, 112, 0],
  ];
  for (const [x, y, z, turn] of spots)
    bentUnder(out, detail, [x, y, z], [Math.cos(turn), Math.sin(turn)]);
}

/** Cloud sign with the lettering, the blue ring and the film strip. */
function sign(out, detail) {
  const z = 151.5;
  const at = (u, v, o = 0) => [-43.3 + u * 0.91, 33.7 + v * 0.91, z + o * 0.91];
  const cloud = [
    [-4.3, 3.8],
    [-1.6, 2.9],
    [-0.8, 2],
    [2.1, 1.4],
    [3.6, 0.8],
    [3.9, -1],
    [4.2, -2.8],
    [3.5, -3.6],
    [2.1, -3.8],
    [0.5, -3.1],
    [-2.1, -2.3],
    [-3.2, -1.5],
    [-3.1, -0.05],
    [-3.8, 1.4],
    [-4.4, 2.4],
  ];
  const flat = (points, o, tint, toward) => {
    const index = earcut(points.flat());
    for (let i = 0; i < index.length; i += 3)
      face(
        out,
        'trim',
        [0, 1, 2].map((k) => at(...points[index[i + k]], o)),
        tint,
        toward,
      );
  };
  flat(cloud, 0, signBlue, [0, 0, 1]);
  flat(cloud, -0.5, signBlue, [0, 0, -1]);
  if (detail)
    cloud.forEach((p, i) => {
      const q = cloud[(i + 1) % cloud.length];
      const e = [q[1] - p[1], p[0] - q[0]];
      face(out, 'trim', [at(...p, -0.5), at(...q, -0.5), at(...q), at(...p)], signRing, [
        -e[0],
        -e[1],
        0,
      ]);
    });
  // ring behind the cloud; its upper right part is a green strip
  const arc = (from, to, n, tint, closed = false) =>
    tubePath(
      out,
      'trim',
      Array.from({ length: closed ? n : n + 1 }, (_, k) => {
        const t = from + ((to - from) * k) / n;
        return at(
          -0.2 + 5.95 * Math.cos(t),
          0.75 + 2 * Math.sin(t) + 0.2 * Math.cos(t),
          -0.95 - 0.35 * Math.sin(t),
        );
      }),
      detail < 2 ? 0.34 : 0.3,
      tint,
      detail === 3 ? 6 : 3,
      closed,
    );
  if (detail < 2) arc(0, 2 * Math.PI, detail ? 10 : 8, signRing, true);
  else {
    arc(1.35, 0.35 + 2 * Math.PI, detail === 3 ? 24 : 14, signRing);
    arc(0.35, 1.35, detail === 3 ? 5 : 3, filmGreen);
  }
  if (!detail) return;
  // film strip leaning out of the cloud
  const reel = (a, b, tint, o) => {
    const d = unit([b[1] - a[1], a[0] - b[0], 0]).map((v) => v * 0.62);
    both(
      out,
      'trim',
      [
        at(a[0] - d[0], a[1] - d[1], o),
        at(a[0] + d[0], a[1] + d[1], o),
        at(b[0] + d[0], b[1] + d[1], o),
        at(b[0] - d[0], b[1] - d[1], o),
      ],
      tint,
      [0, 0, 1],
    );
    if (detail === 3)
      for (let k = 1; k < 5; k++)
        for (const s of [-0.68, 0.68]) {
          const c = lerp([a[0], a[1], 0], [b[0], b[1], 0], k / 5);
          const m = [c[0] + d[0] * s, c[1] + d[1] * s];
          face(
            out,
            'trim',
            [
              at(m[0] - 0.09, m[1] - 0.12, o + 0.04),
              at(m[0] + 0.09, m[1] - 0.12, o + 0.04),
              at(m[0] + 0.09, m[1] + 0.12, o + 0.04),
              at(m[0] - 0.09, m[1] + 0.12, o + 0.04),
            ],
            signBlue,
            [0, 0, 1],
          );
        }
  };
  reel([0.7, 1.5], [1.5, 3.5], film, -0.25);
  reel([1.5, 3.5], [2, 4.7], filmLight, -0.25);
  flat(
    [
      [0.6, -0.7],
      [3.7, -1.3],
      [3.85, -2.7],
      [3.3, -3.3],
      [2.2, -3.4],
      [0.75, -2.7],
    ],
    0.07,
    signRed,
    [0, 0, 1],
  );
  if (detail === 1) {
    flat(
      [
        [-3.7, 3.1],
        [-1.9, 2.4],
        [3.3, 0.3],
        [3.3, -0.8],
        [-3, 1],
      ],
      0.12,
      letter,
      [0, 0, 1],
    );
    return;
  }
  const write = (text, [u0, v0], [u1, v1], [h0, h1], weight) =>
    [...text].forEach((name, i) => {
      const t = i / (text.length - 1);
      const h = h0 + (h1 - h0) * t;
      const w = ((u1 - u0) / (text.length - 1)) * 0.68;
      const c = [u0 + (u1 - u0) * t, v0 + (v1 - v0) * t];
      const slope = (v1 - v0) / (u1 - u0);
      const place = (x, y) =>
        at(c[0] + (x - 0.5) * w, c[1] + (y - 0.5) * h + (x - 0.5) * w * slope, 0.14);
      glyph(out, name, place, weight * 0.91, letter, [0, 0, 1]);
    });
  write('TRANS', [-2.95, 2.0], [2.75, 0.15], [2.1, 1.35], 0.42);
  write('STUDIO', [-2.35, -0.75], [3.05, -2.15], [1.45, 1.35], 0.34);
}

// Outline of the painted rock over the parking decks, west to east.
const CREST = [
  [-78.4, 24],
  [-64, 24],
  [-61, 26],
  [-58.9, 29],
  [-56.6, 32.3],
  [-53, 33.5],
  [-50, 31.8],
  [-47.5, 29],
  [-46, 27],
  [-42.5, 23.5],
  [-40, 21.7],
  [-38.4, 23.2],
  [-36.8, 23.5],
  [-34.5, 22.6],
  [-31.5, 21],
  [-29.2, 18],
];
const crest = (x) => {
  const i = Math.max(
    1,
    CREST.findIndex((p) => p[0] >= x),
  );
  const [a, b] = [CREST[i - 1], CREST[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const dome = (x, y, [cx, cy], [a, b], h) => {
  const k = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
  return k > 0 ? h * Math.sqrt(k) : 0;
};
const bump = (x, y, [cx, cy], [a, b], h) =>
  h * Math.exp(-(((x - cx) / a) ** 2) - ((y - cy) / b) ** 2);
const MOUTH = [-52.7, 20.5];
const GAPE = [2.05, 2.75];
/** How far the rock stands before the wall, and which part of the ape it is. */
function relief(x, y) {
  const v = (y - 8.6) / (crest(x) - 8.6);
  const rough = 0.4 * Math.sin(x * 1.9 + y * 0.7) + 0.32 * Math.sin(y * 1.7 - x * 0.8);
  const rock = 1.2 + 3.4 * (1 - v) ** 0.6 + rough;
  const skull = dome(x, y, [-53, 25], [7.2, 10], 6.6);
  const muzzle = dome(x, y, [-52.8, 21.6], [3.9, 5.6], 2.5);
  const parts =
    bump(x, y, [-52.8, 28.7], [3.4, 0.8], 1.2) +
    bump(x, y, [-52.8, 26.2], [1.4, 0.8], 0.9) -
    bump(x, y, [-54.7, 27.3], [0.7, 0.6], 0.9) -
    bump(x, y, [-50.9, 27.3], [0.7, 0.6], 0.9);
  const hole = ((x - MOUTH[0]) / GAPE[0]) ** 2 + ((y - MOUTH[1]) / GAPE[1]) ** 2;
  const front = Math.max(rock, skull + muzzle + parts + rough * 0.25);
  if (hole < 1) return [Math.max(1, front - 4.4), 'mouth'];
  const mask = ((x + 52.8) / 4.6) ** 2 + ((y - 23.6) / 6.6) ** 2;
  if (mask < 1) return [front, hole < 1.9 || Math.abs(y - 26.2) < 0.9 ? 'light' : 'skin'];
  return [front, 'fur'];
}
const WALL = 68.75;
function ape(out, detail) {
  const steps = [
    CREST.filter((_, i) => [0, 1, 3, 5, 7, 9, 12, 15].includes(i)).map((p) => p[0]),
    CREST.map((p) => p[0]),
    null,
    null,
  ];
  let xs = steps[detail];
  if (!xs) {
    const [far, near] = detail === 3 ? [2, 0.72] : [3.6, 1.45];
    xs = [];
    const run = (a, b, d) => {
      const n = Math.round((b - a) / d);
      for (let i = 0; i < n; i++) xs.push(a + ((b - a) * i) / n);
    };
    run(-78.4, -61, far);
    run(-61, -45.5, near);
    run(-45.5, -29.2, far);
    xs.push(-29.2);
  }
  const rows = [2, 5, 14, 30][detail];
  const node = (i, j) => {
    const x = xs[i];
    const y = 8.6 + ((crest(x) - 8.6) * j) / rows;
    const jag = detail > 1 && j === rows ? 0.35 * Math.sin(x * 5.1) : 0;
    return [x, y + jag, WALL + relief(x, Math.min(y, crest(x) - 0.05))[0]];
  };
  const tints = { mouth: mouthTint, skin: skinTint, light: skinLight };
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let j = 0; j < rows; j++) {
      const p = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)];
      const part = relief((xs[i] + xs[i + 1]) / 2, (p[0][1] + p[2][1]) / 2)[1];
      bent(out, 'base', p, tints[part] ?? fur[(i * 3 + j * 5) % 4], [0, 0.05, 1]);
    }
    const [a, b] = [node(i, rows), node(i + 1, rows)];
    const back = (p) => [p[0], p[1], WALL - 0.05];
    bent(out, 'base', [a, b, back(b), back(a)], fur[i % 4], UP);
    const low = [node(i, 0), node(i + 1, 0)];
    bent(out, 'base', [low[0], low[1], back(low[1]), back(low[0])], fur[2], DOWN);
    // rear of the head above the roof
    const foot = (p) => [p[0], 27, WALL - 0.05];
    if (Math.min(a[1], b[1]) > 27.3)
      bent(out, 'base', [foot(a), foot(b), back(b), back(a)], fur[2], [0, 0, -1]);
    else if (Math.max(a[1], b[1]) > 27.3) {
      const h = a[1] > b[1] ? a : b;
      const l = h === a ? b : a;
      face(
        out,
        'base',
        [foot(h), back(h), [l[0], Math.min(27, l[1]), WALL - 0.05]],
        fur[2],
        [0, 0, -1],
      );
    }
  }
  for (const [i, s] of [
    [0, -1],
    [xs.length - 1, 1],
  ])
    for (let j = 0; j < rows; j++) {
      const [a, b] = [node(i, j), node(i, j + 1)];
      face(out, 'base', [a, b, [b[0], b[1], WALL - 0.05], [a[0], a[1], WALL - 0.05]], fur[1], [
        s,
        0,
        0,
      ]);
    }
  if (detail < 2) return;
  const lip = (t, k = 1) => {
    const [x, y] = [MOUTH[0] + GAPE[0] * k * Math.cos(t), MOUTH[1] + GAPE[1] * k * Math.sin(t)];
    const e = relief(
      MOUTH[0] + GAPE[0] * 1.12 * Math.cos(t),
      MOUTH[1] + GAPE[1] * 1.12 * Math.sin(t),
    )[0];
    return [x, y, WALL + e];
  };
  const n = detail === 3 ? 20 : 12;
  tubePath(
    out,
    'base',
    Array.from({ length: n }, (_, i) => lip((2 * Math.PI * i) / n, 1.06)),
    0.42,
    skinLight,
    detail === 3 ? 6 : 4,
    true,
  );
  const fang = (t, l, r) => {
    const p = lip(t, 0.9);
    const s = Math.sin(t) > 0 ? -1 : 1;
    const ring = [0, 1, 2, 3].map((k) => [
      p[0] + r * Math.cos((k * Math.PI) / 2),
      p[1],
      p[2] + r * Math.sin((k * Math.PI) / 2),
    ]);
    const tip = [p[0], p[1] + s * l, p[2] + 0.1];
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % 4];
      face(out, 'trim', [a, b, tip], tooth, add(lerp(a, b, 0.5), p, -1));
    });
  };
  for (const t of [0.24, 0.76]) fang(Math.PI * t, 1.7, 0.36);
  for (const t of [1.24, 1.76]) fang(Math.PI * t, 1.3, 0.32);
  if (detail === 3) for (const t of [0.36, 0.45, 0.55, 0.64]) fang(Math.PI * t, 0.6, 0.3);
  const [tx, ty, tz] = lip(1.5 * Math.PI, 0.6);
  sphere(out, 'trim', [tx, ty, tz - 0.9], [1.1, 0.45, 1.3], tongue, 8, 4);
  const eye = (x) => {
    const e = relief(x, 27.3)[0];
    sphere(out, 'trim', [x, 27.25, WALL + e + 0.05], [0.42, 0.3, 0.25], mouthTint, 6, 4);
  };
  eye(-54.7);
  eye(-50.9);
}
/** Stone wall, winged dragon and chequered board in front of the decks. */
function scenery(out, detail) {
  if (detail) tube(out, 'trim', [-61, 27, 64], [-61, 47.5, 64], 0.11, steel, 3);
  cuboid(out, 'base', [-60.5, -54.8], [FOOT, 14], [70.4, 75.5], stone, 'xXZY');
  if (detail < 2) return;
  if (detail === 3)
    for (let y = 1.4; y < 13.5; y += 1.8)
      cuboid(out, 'base', [-60.55, -54.75], [y, y + 0.12], [70.4, 75.55], plinth, 'xXZY');
  const body = [
    [-46.2, 8.6, 76.4],
    [-46, 11.2, 76.8],
    [-45.8, 13.4, 77.2],
    [-45.9, 14.9, 78.2],
    [-46.1, 14.7, 79.4],
  ];
  for (let i = 0; i + 1 < body.length; i++)
    tube(
      out,
      'base',
      body[i],
      body[i + 1],
      [0.95, 0.85, 0.6, 0.5][i],
      dragon,
      detail === 3 ? 8 : 5,
    );
  cuboid(out, 'base', [-48.4, -43.8], [FOOT, 9.4], [72.5, 78], fur[2], 'xXZY');
  for (const s of [-1, 1]) {
    const root = [-45.9 + s * 0.6, 12.6, 76.9];
    const tips = [
      [s * 1.4, 3.6],
      [s * 4.4, 3.2],
      [s * 5.8, 1.2],
      [s * 5.2, -1.4],
      [s * 3.2, -1.9],
      [s * 1, -2.2],
    ].map(([u, v]) => [root[0] + u, root[1] + v, 76.9 + Math.abs(u) * 0.18]);
    for (let i = 0; i + 1 < tips.length; i++) {
      // the skin is cut back between the fingers
      const cut = lerp(root, lerp(tips[i], tips[i + 1], 0.5), 0.78);
      both(out, 'base', [root, tips[i], cut], wing, [0, 0, 1]);
      both(out, 'base', [root, cut, tips[i + 1]], wing, [0, 0, 1]);
    }
    if (detail === 3) for (const t of tips.slice(1, 5)) tube(out, 'base', root, t, 0.12, dragon, 4);
  }
  // chequered board
  const [bx, by, bz] = [-37, 15, 75.4];
  cuboid(out, 'trim', [bx - 1.6, bx + 1.6], [by - 1.2, by + 1.2], [68.9, bz], letter, 'xXzZYy');
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++)
      if ((i + j) % 2)
        cuboid(
          out,
          'trim',
          [bx - 1.5 + i * 0.5, bx - 1 + i * 0.5],
          [by - 1.1 + j * 0.55, by - 0.55 + j * 0.55],
          [bz, bz + 0.05],
          tyre,
          'Z',
        );
}

/** Red open car with two riders, tipped up over the southwest roof corner. */
function car(out, detail) {
  const tilt = (24 * Math.PI) / 180;
  const [f, u] = [
    [-Math.cos(tilt), Math.sin(tilt)],
    [Math.sin(tilt), Math.cos(tilt)],
  ];
  const at = (s, h, w) => [-54.2 + f[0] * s + u[0] * h, 28.6 + f[1] * s + u[1] * h, 66.2 + w];
  // stations: distance from the tail, half width, sill, shoulder
  const stations = [
    [0, 1.5, 0.7, 1.5],
    [0.8, 2.2, 0.4, 2.2],
    [3.4, 2.4, 0.3, 2.35],
    [5.6, 2.3, 0.3, 2.05],
    [9.2, 2.35, 0.35, 2.3],
    [11.8, 2.2, 0.5, 2.1],
    [12.9, 1.6, 0.8, 1.6],
  ];
  const ring = ([s, w, lo, hi]) =>
    detail < 2
      ? [at(s, lo, -w), at(s, hi, -w), at(s, hi, w), at(s, lo, w)]
      : [
          at(s, lo, -w * 0.9),
          at(s, (lo + hi) / 2, -w),
          at(s, hi - 0.15, -w * 0.94),
          at(s, hi, -w * 0.7),
          at(s, hi, w * 0.7),
          at(s, hi - 0.15, w * 0.94),
          at(s, (lo + hi) / 2, w),
          at(s, lo, w * 0.9),
        ];
  const used = detail < 2 ? [stations[0], stations[2], stations[4], stations[6]] : stations;
  loft(out, 'trim', used.map(ring).reverse(), carRed);
  for (const s of [3, 9]) {
    const foot = at(s, 0.5, 0);
    for (const w of detail ? [-1.2, 1.2] : [0])
      pipe(out, [foot[0], 27, 66.2 + w], [foot[0], foot[1], 66.2 + w], 0.2, steel, detail);
  }
  if (!detail) return;
  for (const s of [2.6, 10])
    for (const w of [-1, 1]) {
      const c = at(s, 0.6, 1.5 * w);
      const e = at(s, 0.6, 2.42 * w);
      tube(out, 'trim', c, e, 0.85, tyre, detail === 3 ? 14 : 8);
      if (detail === 3) tube(out, 'trim', e, at(s, 0.6, 2.48 * w), 0.45, chrome, 10);
    }
  if (detail < 2) return;
  // seat hollow, windscreen, grille, light side flash
  const top = (s0, s1, w, h, tint) =>
    bent(out, 'trim', [at(s0, h, -w), at(s1, h, -w), at(s1, h, w), at(s0, h, w)], tint, [
      u[0],
      u[1],
      0,
    ]);
  top(3.2, 5.9, 1.45, 2.52, tyre);
  both(
    out,
    'glass',
    [at(6.2, 2, -1.6), at(6.2, 2, 1.6), at(5.7, 3.1, 1.4), at(5.7, 3.1, -1.4)],
    glassLight,
    [-1, 0.5, 0],
  );
  for (const w of [-1, 1]) {
    const side = [0, 0, w];
    face(
      out,
      'trim',
      [
        at(4.6, 1.75, 2.46 * w),
        at(10.6, 1.62, 2.46 * w),
        at(11.2, 1.25, 2.46 * w),
        at(6.4, 1.15, 2.46 * w),
      ],
      letter,
      side,
    );
    sphere(out, 'trim', at(12.6, 1.45, 1.1 * w), [0.32, 0.32, 0.32], chrome, 8, 4);
  }
  const bumper = detail === 3 ? 8 : 5;
  tube(out, 'trim', at(12.95, 0.75, -1.7), at(12.95, 0.75, 1.7), 0.22, chrome, bumper);
  for (const w of detail === 3 ? [-0.9, -0.45, 0, 0.45, 0.9] : [0])
    beam(out, 'trim', at(12.95, 0.8, w), at(12.95, 1.4, w), 0.14, 0.14, chrome);
  [-0.8, 0.8].forEach((w, i) => {
    const k = detail === 3 ? [10, 6] : [6, 4];
    sphere(out, 'trim', at(4.5, 2.95, w), [0.62, 0.85, 0.62], shirts[i], ...k);
    sphere(out, 'trim', at(4.55, 4.2, w), [0.46, 0.56, 0.46], flesh, ...k);
    sphere(out, 'trim', at(4.4, 4.42, w), [0.5, 0.5, 0.5], hair, ...k);
  });
}

function build(out, detail) {
  decks(out, detail);
  hall(out, detail);
  drum(out, detail);
  sideBlocks(out, detail);
  canopy(out, detail);
  ape(out, detail);
  scenery(out, detail);
  car(out, detail);
  coaster(out, detail);
  sign(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
