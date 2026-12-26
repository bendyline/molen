/**
 * The Al-Rahma mosque of Jeddah as open photographs of 2011 to 2019 show it: an octagonal hall with
 * tan fluted panels and a turquoise dome, a white minaret, and a terrace of horseshoe arches with one
 * low dome a bay, all on piles in the Red Sea. A footbridge leads to the Corniche.
 *
 * Meters. The origin lies under the middle of the dome at the level of the sea. Local +Z looks along the
 * footbridge to the shore, local +X runs north along the sea front of the arcade.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  white: { graph: 'plaster_lime', slot: 'wall', metallic: 0, roughness: 0.8 },
  panel: { graph: 'stucco', slot: 'trim', metallic: 0, roughness: 0.86 },
  dome: { graph: 'metal_painted', slot: 'roof', metallic: 0.08, roughness: 0.55 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark mosque windows',
    slot: 'window',
    metallic: 0.05,
    roughness: 0.35,
  },
};
const white = rgb('ebe7dd'),
  shade = rgb('d9d3c6'),
  cream = rgb('e9dfca'),
  tan = rgb('c5b49b'),
  tanDark = rgb('ab9a82'),
  script = rgb('9c978d'),
  turquoise = rgb('86bcb9'),
  turquoiseDark = rgb('6fa9a8'),
  pane = rgb('252c33'),
  gray = rgb('77736c'),
  floor = rgb('b9aa98'),
  metal = rgb('c9c9c4');

const PILE_FOOT = -4.5;
/** Terrace: underside, floor, top of the solid parapet, top of the rail. */
const SLAB = 1.3,
  DECK = 2.3,
  PARAPET = 3.2,
  RAIL = 3.45;
/** Arcade: foot of the arches, middle of the arch circle, top of the wall. */
const FOOT = 5.45,
  MID = 6.12,
  CORNICE = 8.2,
  HALF_WALL = 0.25;

// ---------------------------------------------------------------- arcades
const NZ = 4.05,
  WX = 4.2,
  WEST = -37.06,
  NORTH = 48.4;
/** Every bay as [x0, x1, z0, z1]. */
const bays = [];
const westLine = (k) => (k < 5 ? WEST : k < 13 ? WEST - 1.46 : WEST - 3.91);
for (let k = 0; k < 16; k++) bays.push([NORTH - WX * (k + 1), NORTH - WX * k, westLine(k), westLine(k) + NZ]);
for (let j = 1; j < 7; j++) bays.push([NORTH - WX, NORTH, WEST + NZ * j, WEST + NZ * (j + 1)]);
/** The arcade on the north side of the hall. */
const HALL_ROW = [23.4, 27.5, 31.05, 11];
for (let i = 0; i < HALL_ROW[3]; i++)
  bays.push([HALL_ROW[0], HALL_ROW[1], HALL_ROW[2] - 4.1 * (i + 1), HALL_ROW[2] - 4.1 * i]);
/** The service block next to the shore: a ring of bays with low walls between the outer columns. */
const SX = [33.3, 37, 40.7, 44.4],
  SZ = [15.3, 19.33, 23.37, 27.4];
for (let i = 0; i < 3; i++)
  for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) bays.push([SX[i], SX[i + 1], SZ[j], SZ[j + 1]]);

const key = (...v) => v.map((n) => n.toFixed(2)).join(',');
const edges = new Map(),
  nodes = new Map();
for (const [x0, x1, z0, z1] of bays) {
  for (const x of [x0, x1]) for (const z of [z0, z1]) nodes.set(key(x, z), [x, z]);
  for (const [a, b] of [
    [
      [x0, z0],
      [x1, z0],
    ],
    [
      [x0, z1],
      [x1, z1],
    ],
    [
      [x0, z0],
      [x0, z1],
    ],
    [
      [x1, z0],
      [x1, z1],
    ],
  ]) {
    const id = key(...a, ...b);
    edges.set(id, { a, b, shared: edges.has(id) });
  }
}
/** Where the arcade steps out, two cross walls lie on one line; one of them is enough. */
for (const k of [5, 13]) {
  const x = NORTH - WX * k;
  edges.delete(key(x, westLine(k - 1), x, westLine(k - 1) + NZ));
}

/** A wall over one arch between two columns, seen from both sides. */
function archWall(out, { a, b }, steps, soffit) {
  const F = wallFace(a, b),
    L = F.length,
    end = soffit ? 0.27 : 0,
    R = L / 2 - 0.44;
  const low = Math.asin((FOOT - MID) / R);
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI - low - ((Math.PI - 2 * low) * i) / steps;
    return [L / 2 + R * Math.cos(t), MID + R * Math.sin(t)];
  });
  const half = steps / 2,
    top = arc[half][1];
  for (const side of [1, -1]) {
    const d = side * HALF_WALL;
    const face = (...p) => {
      const q = p.map(([u, y]) => F.P(u, y, d));
      quad4(out, 'white', ...(side > 0 ? q : q.reverse()), white);
    };
    for (let i = 0; i < half; i++) {
      const [u0, y0] = arc[i],
        [u1, y1] = arc[i + 1];
      face([end, y0], [u0, y0], [u1, y1], [end, y1]);
      face([L - u0, y0], [L - end, y0], [L - end, y1], [L - u1, y1]);
    }
    face([end, top], [L - end, top], [L - end, CORNICE], [end, CORNICE]);
  }
  quad4(
    out,
    'white',
    F.P(0, CORNICE, HALF_WALL),
    F.P(L, CORNICE, HALF_WALL),
    F.P(L, CORNICE, -HALF_WALL),
    F.P(0, CORNICE, -HALF_WALL),
    white,
  );
  if (!soffit) return;
  for (let i = 0; i < steps; i++) {
    const p = arc[i],
      n = arc[i + 1];
    quad4(out, 'white', F.P(...p, HALF_WALL), F.P(...p, -HALF_WALL), F.P(...n, -HALF_WALL), F.P(...n, HALF_WALL), shade);
  }
  for (const [u0, u1] of [
    [end, arc[0][0]],
    [L - arc[0][0], L - end],
  ])
    quad4(out, 'white', F.P(u0, FOOT, -HALF_WALL), F.P(u1, FOOT, -HALF_WALL), F.P(u1, FOOT, HALF_WALL), F.P(u0, FOOT, HALF_WALL), shade);
}

function column(out, [x, z], tier) {
  if (tier === 2) {
    abox(out, 'white', [x - 0.4, DECK, z - 0.4], [x + 0.4, DECK + 0.32, z + 0.4], white, { bottom: false });
    abox(out, 'white', [x - 0.29, DECK + 0.32, z - 0.29], [x + 0.29, 7.86, z + 0.29], white, { bottom: false });
    abox(out, 'white', [x - 0.42, 7.86, z - 0.42], [x + 0.42, 8.44, z + 0.42], white);
    return;
  }
  const r = 0.3,
    y1 = tier ? CORNICE + 0.1 : MID + 0.4;
  const c = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  for (let i = 0; i < 4; i++) {
    const [p, n] = [c[i], c[(i + 1) % 4]];
    quad4(out, 'white', [p[0], DECK, p[1]], [n[0], DECK, n[1]], [n[0], y1, n[1]], [p[0], y1, p[1]], white);
  }
}

function lowDome(out, [x0, x1, z0, z1], tier) {
  const c = [(x0 + x1) / 2, (z0 + z1) / 2],
    r = Math.min(x1 - x0, z1 - z0) / 2 - 0.4,
    y = 8.05;
  const layers =
    tier === 2
      ? [
          [y, r, r],
          [y + 0.42, r * 0.86, r * 0.86],
          [y + 0.74, r * 0.52, r * 0.52],
          [y + 0.86, 0, 0],
        ]
      : [
          [y, r, r],
          [y + 0.86, 0, 0],
        ];
  lathe(out, 'white', c, layers, [4, 5, 10][tier], cream, { rotation: tier ? 0.3 : Math.PI / 4 });
  quad4(out, 'white', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], shade);
  if (tier === 2) quad4(out, 'white', [x0, y - 0.14, z0], [x1, y - 0.14, z0], [x1, y - 0.14, z1], [x0, y - 0.14, z1], shade);
}

function arcades(out, tier) {
  if (tier === 0) {
    // A band for the arches and a column at every second bay line.
    const band = (x0, x1, z0, z1) => abox(out, 'white', [x0, MID + 0.4, z0], [x1, CORNICE, z1], white);
    band(NORTH - WX * 5, NORTH, WEST - 0.25, WEST + NZ);
    band(NORTH - WX * 13, NORTH - WX * 5, westLine(5) - 0.25, westLine(5) + NZ);
    band(NORTH - WX * 16, NORTH - WX * 13, westLine(13) - 0.25, westLine(13) + NZ);
    band(NORTH - WX, NORTH, WEST + NZ, WEST + NZ * 7);
    band(HALL_ROW[0], HALL_ROW[1], HALL_ROW[2] - 4.1 * HALL_ROW[3], HALL_ROW[2]);
    band(SX[0], SX[3], SZ[0], SZ[3]);
    for (const b of bays) {
      const c = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];
      lathe(
        out,
        'white',
        c,
        [
          [CORNICE, 1.75, 1.75],
          [CORNICE + 0.8, 0, 0],
        ],
        4,
        cream,
        { rotation: Math.PI / 4 },
      );
    }
    let n = 0;
    for (const p of nodes.values()) if (n++ % 4 === 0) column(out, p, 0);
    return;
  }
  for (const e of edges.values()) if (tier === 2 || !e.shared) archWall(out, e, tier === 2 ? (e.shared ? 6 : 8) : 4, tier === 2);
  let n = 0;
  for (const p of nodes.values()) if (tier === 2 || n++ % 2 === 0) column(out, p, tier);
  for (const b of bays) lowDome(out, b, tier);
}

// ---------------------------------------------------------------- terrace on piles
/** Edge of the terrace; the part behind the hall's walls is hidden. */
const TERRACE = [
  [50.3, -39.25],
  [50.3, -6.7],
  [46.3, -6.7],
  [46.3, 29.3],
  [31.2, 29.3],
  [31.2, 33],
  [21.5, 33],
  [21.5, 8],
  [12, 6],
  [-6, -8],
  [-7.6, -18.6],
  [-20.7, -18.6],
  [-20.7, westLine(13) - 2.2],
  [NORTH - WX * 13 + 0.4, westLine(13) - 2.2],
  [NORTH - WX * 13 + 0.4, westLine(5) - 2.2],
  [NORTH - WX * 5 + 0.4, westLine(5) - 2.2],
  [NORTH - WX * 5 + 0.4, -39.25],
];
/** Terrace edges with a parapet: all but the ones inside the hall. */
const HIDDEN = new Set([7, 8, 9]);

function rail(out, F, u0, u1, y) {
  fbox(out, 'white', F, u0, u1, y - 0.07, y, -0.2, -0.13, metal, { bottom: true });
}
/** Parapet with a flat blind arch and a bracket at every bay. `F` runs along the edge, outside in front. */
function parapet(out, F, L, tier) {
  if (tier < 2) {
    quad4(out, 'white', F.P(0, SLAB), F.P(L, SLAB), F.P(L, PARAPET), F.P(0, PARAPET), white);
    if (tier) quad4(out, 'white', F.P(L, DECK, -0.02), F.P(0, DECK, -0.02), F.P(0, PARAPET, -0.02), F.P(L, PARAPET, -0.02), white);
    return;
  }
  fbox(out, 'white', F, 0, L, SLAB, PARAPET, -0.28, 0, white, { bottom: true });
  rail(out, F, 0.05, L - 0.05, RAIL);
  const n = Math.max(1, Math.round(L / 4.1)),
    w = L / n;
  for (let i = 0; i < n; i++) {
    const c = w * (i + 0.5),
      h = w / 2 - 0.55;
    // Raised rim of the blind arch.
    const arc = Array.from({ length: 7 }, (_, k) => {
      const t = Math.PI - (Math.PI * k) / 6;
      return [c + h * Math.cos(t), SLAB + 0.45 + 1.15 * Math.sin(t)];
    });
    for (let k = 0; k < 6; k++) {
      const [p, q] = [arc[k], arc[k + 1]];
      quad4(out, 'white', F.P(p[0], p[1], 0.03), F.P(q[0], q[1], 0.03), F.P(q[0], q[1] + 0.13, 0.03), F.P(p[0], p[1] + 0.13, 0.03), shade);
    }
    if (i) fbox(out, 'white', F, w * i - 0.24, w * i + 0.24, SLAB - 0.3, SLAB + 0.62, 0, 0.2, white, { bottom: true });
    for (const u of [w * i + 0.06, c]) fbox(out, 'white', F, u - 0.03, u + 0.03, PARAPET, RAIL - 0.07, -0.19, -0.14, metal);
  }
}

function plate(out, slot, ring, y, up, color) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const p = [0, 1, 2].map((k) => [ring[ids[i + k]][0], y, ring[ids[i + k]][1]]);
    const cross = (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]);
    if (cross < 0 === up) tri(out, slot, ...p, color);
    else tri(out, slot, p[0], p[2], p[1], color);
  }
}
function pile(out, x, z, r, y1, tier) {
  lathe(
    out,
    'concrete',
    [x, z],
    [
      [PILE_FOOT, r, r],
      [y1, r, r],
    ],
    [3, 5, 9][tier],
    gray,
    { capTop: false },
  );
}

function terrace(out, tier) {
  const ring = outwardRing(TERRACE);
  plate(out, 'concrete', TERRACE, DECK, true, floor);
  plate(out, 'concrete', TERRACE, SLAB + 0.05, false, gray);
  for (let i = 0; i < TERRACE.length; i++) {
    if (HIDDEN.has(i)) continue;
    const a = TERRACE[i],
      b = TERRACE[(i + 1) % TERRACE.length];
    const forward = ring.findIndex((p) => p === a),
      ordered = ring[(forward + 1) % ring.length] === b ? [a, b] : [b, a];
    // The footbridge opens the edge that faces the shore.
    if (i === 5) {
      const F = wallFace(...ordered),
        L = F.length,
        near = ordered[0][0] > ordered[1][0];
      const [u0, u1] = near ? [3.45, L] : [0, L - 3.45];
      const G = { ...F, P: (u, y, d = 0) => F.P(u + u0, y, d) };
      parapet(out, G, u1 - u0, tier);
      continue;
    }
    const F = wallFace(...ordered);
    parapet(out, F, F.length, tier);
  }
  // Piles under every second column line, close to the edge and inside.
  const rows = [];
  for (let k = 0; k <= 16; k += [4, 2, 1][tier]) rows.push([NORTH - WX * k + (k ? 0 : -0.4), westLine(Math.min(k, 15)) - 0.6]);
  for (let k = 1; k <= 16; k += [8, 4, 2][tier]) rows.push([NORTH - WX * k, westLine(Math.min(k, 15)) + 5.6]);
  for (let j = 1; j <= 7; j += [3, 2, 1][tier]) rows.push([NORTH - 0.4, WEST + NZ * j]);
  for (let j = 2; j <= 16; j += [7, 4, 2][tier]) for (const x of [41.5, 32.6]) rows.push([x, WEST + NZ * j]);
  for (const x of [45, 38, 33]) rows.push([x, 27.6]);
  for (const z of [31.4, 24, 16.5]) rows.push([22.8, z]);
  for (const [x, z] of rows) pile(out, x, z, 0.68, SLAB + 0.1, tier);
}

// ---------------------------------------------------------------- footbridge to the shore
const BRIDGE = { x0: 27.75, x1: 31.15, z0: 33, z1: 61 };
function bridge(out, tier) {
  const { x0, x1, z0, z1 } = BRIDGE;
  abox(out, 'concrete', [x0 + 0.05, DECK - 0.45, z0 - 0.2], [x1 - 0.05, DECK, z1], floor);
  if (tier) abox(out, 'concrete', [x0 + 0.7, SLAB, z0], [x1 - 0.7, DECK - 0.45, z1], gray);
  for (const [a, b] of [
    [
      [x0, z0],
      [x0, z1],
    ],
    [
      [x1, z1],
      [x1, z0],
    ],
  ]) {
    const F = wallFace(a, b);
    if (tier === 0) fbox(out, 'white', F, 0, F.length, SLAB + 0.4, PARAPET, -0.25, 0, white);
    else {
      fbox(out, 'white', F, 0, F.length, SLAB + 0.4, PARAPET, -0.25, 0, white, { bottom: true });
      if (tier === 2)
        for (let u = 0.4; u + 1.9 < F.length; u += 2.3) {
          const arc = Array.from({ length: 5 }, (_, k) => {
            const t = Math.PI - (Math.PI * k) / 4;
            return [u + 0.95 + 0.85 * Math.cos(t), SLAB + 0.6 + 0.8 * Math.sin(t)];
          });
          for (let k = 0; k < 4; k++) {
            const [p, q] = [arc[k], arc[k + 1]];
            quad4(out, 'white', F.P(p[0], p[1], 0.03), F.P(q[0], q[1], 0.03), F.P(q[0], q[1] + 0.12, 0.03), F.P(p[0], p[1] + 0.12, 0.03), shade);
          }
        }
    }
  }
  const mid = (x0 + x1) / 2;
  for (const z of [36.6, 43.1, 49.6, 56.1]) {
    abox(out, 'concrete', [mid - 0.75, PILE_FOOT, z - 0.45], [mid + 0.75, 0.75, z + 0.45], gray, { bottom: false });
    if (tier) {
      // Hammerhead under the beams.
      const F = facade([mid, z + 0.5], [1, 0]);
      const outline = [
        [-0.8, 0.45],
        [0.8, 0.45],
        [1.5, SLAB + 0.42],
        [-1.5, SLAB + 0.42],
      ];
      fan(
        out,
        'concrete',
        outline.map(([u, y]) => F.P(u, y)),
        gray,
      );
      fan(
        out,
        'concrete',
        outline.map(([u, y]) => F.P(u, y, -1)).reverse(),
        gray,
      );
      for (const s of [-1, 1]) {
        const p = [F.P(s * 0.8, 0.45), F.P(s * 1.5, SLAB + 0.42), F.P(s * 1.5, SLAB + 0.42, -1), F.P(s * 0.8, 0.45, -1)];
        quad4(out, 'concrete', ...(s > 0 ? p.reverse() : p), gray);
      }
    }
  }
  // Abutment and steps down to the pavement of the Corniche.
  abox(out, 'white', [x0 - 0.35, PILE_FOOT, z1 - 0.6], [x1 + 0.35, DECK + 0.02, z1 + 2.4], white, { bottom: false });
  if (tier)
    for (let i = 0; i < 4; i++)
      abox(out, 'concrete', [x0, PILE_FOOT, z1 + 2.4 + 0.36 * i], [x1, DECK - 0.17 * (i + 1), z1 + 2.76 + 0.36 * i], floor, { bottom: false });
}

// ---------------------------------------------------------------- prayer hall
const RING = 20.4,
  WALL_FOOT = 1.65,
  SKIRT = 2.44,
  WALL_TOP = 10.15;
const OCTAGON = outwardRing(
  Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (Math.PI * i) / 4;
    return [RING * Math.cos(a), RING * Math.sin(a)];
  }),
);
/** Tan panel with vertical flutes between u0 and u1 of a hall face. */
function flutes(out, F, u0, u1, tier) {
  const y0 = 2.5,
    y1 = 9;
  if (tier < 2) {
    quad4(out, 'panel', F.P(u0, y0, 0.05), F.P(u1, y0, 0.05), F.P(u1, y1, 0.05), F.P(u0, y1, 0.05), tan);
    return;
  }
  const n = 8,
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const a = u0 + w * i,
      m = a + w / 2,
      b = a + w;
    // Each flute is a shallow fold with pointed ends.
    quad4(out, 'panel', F.P(a, y0 + 0.3, 0.05), F.P(m, y0, 0.2), F.P(m, y1, 0.2), F.P(a, y1 - 0.3, 0.05), tan);
    quad4(out, 'panel', F.P(m, y0, 0.2), F.P(b, y0 + 0.3, 0.05), F.P(b, y1 - 0.3, 0.05), F.P(m, y1, 0.2), tanDark);
  }
}
function hall(out, tier) {
  for (let i = 0; i < 8; i++) {
    const F = wallFace(OCTAGON[i], OCTAGON[(i + 1) % 8]),
      L = F.length;
    quad4(out, 'white', F.P(0, WALL_FOOT), F.P(L, WALL_FOOT), F.P(L, WALL_TOP), F.P(0, WALL_TOP), white);
    const nx = F.normal[0],
      bay = Math.abs(nx) > 0.9 || Math.abs(nx) < 0.1;
    if (tier === 0) {
      for (const [a, b] of [
        [0.06, 0.34],
        [0.66, 0.94],
      ])
        flutes(out, F, L * a, L * b, 0);
      quad4(out, 'glass', F.P(L * 0.42, 3.6, 0.06), F.P(L * 0.58, 3.6, 0.06), F.P(L * 0.58, 9, 0.06), F.P(L * 0.42, 9, 0.06), pane);
      continue;
    }
    // Skirt, corner strips, inscription and cornice.
    fbox(out, 'white', F, -0.15, L + 0.15, WALL_FOOT, SKIRT, 0, 0.36, white, { bottom: true });
    fbox(out, 'white', F, -0.17, L + 0.17, WALL_TOP - 0.12, WALL_TOP + 0.22, -0.3, 0.42, white, { bottom: true });
    if (tier === 2) {
      for (const [a, b] of [
        [-0.09, 0.72],
        [L - 0.72, L + 0.09],
      ])
        fbox(out, 'white', F, a, b, SKIRT, WALL_TOP - 0.12, 0, 0.22, white);
      quad4(out, 'panel', F.P(0.85, 9.27, 0.05), F.P(L - 0.85, 9.27, 0.05), F.P(L - 0.85, 9.92, 0.05), F.P(0.85, 9.92, 0.05), script);
      const n = 13,
        w = L / n;
      for (let k = 0; k < n; k++) {
        const u = w * (k + 0.5),
          y0 = WALL_TOP + 0.22,
          h = 0.36;
        const outline = [
          [u - h, y0],
          [u + h, y0],
          [u + h, y0 + 0.36],
          [u + 0.13, y0 + 0.62],
          [u - 0.13, y0 + 0.62],
          [u - h, y0 + 0.36],
        ];
        fan(
          out,
          'white',
          outline.map(([p, y]) => F.P(p, y, 0.3)),
          white,
        );
        fan(
          out,
          'white',
          outline.map(([p, y]) => F.P(p, y, 0.12)).reverse(),
          white,
        );
        for (let q = 1; q < 5; q++) {
          const [p, r] = [outline[q], outline[q + 1]];
          quad4(out, 'white', F.P(p[0], p[1], 0.3), F.P(p[0], p[1], 0.12), F.P(r[0], r[1], 0.12), F.P(r[0], r[1], 0.3), white);
        }
        const [p, r] = [outline[5], outline[0]];
        quad4(out, 'white', F.P(p[0], p[1], 0.3), F.P(p[0], p[1], 0.12), F.P(r[0], r[1], 0.12), F.P(r[0], r[1], 0.3), white);
      }
    } else quad4(out, 'white', F.P(0, WALL_TOP + 0.2, 0.3), F.P(L, WALL_TOP + 0.2, 0.3), F.P(L, WALL_TOP + 0.7, 0.3), F.P(0, WALL_TOP + 0.7, 0.3), shade);
    const glazing = {
      head: 'round',
      glassSlot: 'glass',
      frameSlot: 'white',
      glass: pane,
      frame: white,
      frameWidth: tier === 2 ? 0.28 : 0,
      frameDepth: 0.24,
      sill: tier === 2,
      d: 0.06,
    };
    if (bay) {
      // A tall pier over a stepped corbel between two narrow windows.
      const c = L / 2;
      flutes(out, F, L * 0.062, L * 0.27, tier);
      flutes(out, F, L * 0.73, L * 0.938, tier);
      for (const s of [-1, 1]) opening(out, F, c + s * 2.45, 3.5, 1.05, 5.55, { ...glazing, mullions: tier === 2 ? 1 : 0 });
      fbox(out, 'white', F, c - 1.55, c + 1.55, 3.05, 11.6, 0, 1.15, white, { bottom: true });
      if (tier === 2)
        for (let k = 0; k < 3; k++)
          fbox(out, 'white', F, c - 1.25 + 0.3 * k, c + 1.25 - 0.3 * k, 2.85 - 0.2 * (k + 1) + 0.2, 3.05 - 0.2 * k, 0, 0.95 - 0.25 * k, shade, { bottom: true });
    } else {
      const c = L / 2;
      flutes(out, F, L * 0.066, L * 0.345, tier);
      flutes(out, F, L * 0.655, L * 0.934, tier);
      if (tier === 2)
        for (const [a, b] of [
          [c - 2.15, c - 1.68],
          [c + 1.68, c + 2.15],
        ])
          fbox(out, 'white', F, a, b, SKIRT, 9.2, 0, 0.2, white);
      opening(out, F, c, 3.3, 2.7, 5.75, { ...glazing, mullions: tier === 2 ? 2 : 0, transoms: tier === 2 ? 2 : 0, mullionColor: pane });
    }
  }
  // Roof, underside, piles.
  fan(
    out,
    'white',
    OCTAGON.map(([x, z]) => [x, WALL_TOP, z]),
    shade,
  );
  fan(
    out,
    'concrete',
    OCTAGON.map(([x, z]) => [x, WALL_FOOT, z]).reverse(),
    gray,
  );
  const ring = [8, 8, 16][tier];
  for (let i = 0; i < ring; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / ring;
    pile(out, 17.6 * Math.cos(a), 17.6 * Math.sin(a), 0.75, WALL_FOOT + 0.1, tier);
  }
}

/** Shell of the dome: part of a sphere of 11.9 m, with a ring of windows between eight ribs. */
const shell = (y) => Math.sqrt(11.9 * 11.9 - (y - 6.8) * (y - 6.8));
function dome(out, tier) {
  const sides = [8, 16, 48][tier],
    turn = Math.PI / 8;
  const at = (ys) => ys.map((y) => [y, shell(y), shell(y)]);
  const c = [0, 0];
  const drum = [
    [WALL_TOP - 0.05, 10.9, 10.9],
    [11.85, 10.9, 10.9],
  ];
  if (tier) lathe(out, 'white', c, drum, sides, white, { capTop: false, rotation: turn });
  lathe(out, 'dome', c, [[11.75, 11, 11], ...at([12.8])], sides, turquoise, { capTop: false, rotation: turn });
  const glassRing = [
    [12.8, shell(12.8) - 0.35, shell(12.8) - 0.35],
    [13.65, shell(13.65) - 0.35, shell(13.65) - 0.35],
  ];
  lathe(out, 'glass', c, glassRing, sides, pane, { capTop: false, rotation: turn });
  if (tier === 2) {
    // The sills and the edge of the shell above the glass.
    lathe(out, 'dome', c, [[12.8, shell(12.8), shell(12.8)], glassRing[0]], sides, turquoiseDark, { capTop: false, rotation: turn });
    lathe(out, 'dome', c, [glassRing[1], [13.65, shell(13.65), shell(13.65)]], sides, turquoiseDark, { capTop: false, rotation: turn });
  }
  const rows = [[13.65, 16.4], [13.65, 15.3, 17, 18.2], [13.65, 14.8, 15.9, 16.9, 17.7, 18.3]][tier];
  lathe(out, 'dome', c, [...at(rows), [18.7, 0, 0]], sides, turquoise, { rotation: turn });
  if (tier)
    for (let i = 0; i < 8; i++) {
      const a = turn + (Math.PI * i) / 4,
        w = 0.055;
      const p = (t, y, d) => [(shell(y) + d) * Math.cos(t), y, (shell(y) + d) * Math.sin(t)];
      quad4(out, 'dome', p(a + w, 12.6, 0.05), p(a - w, 12.6, 0.05), p(a - w, 13.85, 0.05), p(a + w, 13.85, 0.05), turquoise);
      if (tier === 2)
        for (const s of [-1, 1]) {
          const q = [p(a + s * w, 12.6, 0.05), p(a + s * w, 13.85, 0.05), p(a + s * w, 13.85, -0.4), p(a + s * w, 12.6, -0.4)];
          quad4(out, 'dome', ...(s > 0 ? q : q.reverse()), turquoiseDark);
        }
    }
  finial(out, 0, 0, 18.6, 1.85, tier);
}
/** Rod with balls and a crescent. */
function finial(out, x, z, y, h, tier) {
  if (tier === 0) return;
  const r = 0.05;
  lathe(
    out,
    'dome',
    [x, z],
    [
      [y, r, r],
      [y + h * 0.72, r, r],
    ],
    tier === 2 ? 5 : 3,
    gray,
  );
  if (tier < 2) return;
  for (const t of [0.12, 0.3, 0.46])
    lathe(
      out,
      'dome',
      [x, z],
      [
        [y + h * t - 0.13, 0, 0],
        [y + h * t, 0.13, 0.13],
        [y + h * t + 0.13, 0, 0],
      ],
      6,
      gray,
    );
  const c = y + h * 0.86,
    R = h * 0.13,
    n = 9;
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = 2.2 + (4.95 * i) / n,
      w = 0.055 * Math.sin((Math.PI * i) / n) + 0.004;
    return [
      [x + (R + w) * Math.cos(a), c + (R + w) * Math.sin(a), z],
      [x + (R - w) * Math.cos(a), c + (R - w) * Math.sin(a), z],
    ];
  });
  for (let i = 0; i < n; i++)
    for (const s of [1, -1]) {
      const q = [ring[i][0], ring[i + 1][0], ring[i + 1][1], ring[i][1]].map(([a, b, d]) => [a, b, d + s * 0.03]);
      quad4(out, 'dome', ...(s > 0 ? q : q.reverse()), gray);
    }
}

// ---------------------------------------------------------------- minaret
const MINARET = [17.5, -17.65];
function minaret(out, tier) {
  const [x, z] = MINARET,
    square = Math.PI / 4,
    eight = Math.PI / 8,
    q = Math.SQRT2,
    o = 1 / Math.cos(eight);
  const stack = (slot, sides, turn, k, layers, color, caps = {}) =>
    lathe(out, slot, MINARET, layers.map(([y, r]) => [y, r * k, r * k]), sides, color, { rotation: turn, ...caps });
  // Square shaft, flared block.
  stack(
    'white',
    4,
    square,
    q,
    [
      [DECK, 1.9],
      [18.6, 1.88],
      [20.05, 2.5],
      [21.5, 2.5],
    ],
    white,
  );
  // Octagonal shaft, balcony on corbels.
  stack(
    'white',
    8,
    eight,
    o,
    [
      [21.5, 1.6],
      [32, 1.5],
      ...(tier === 2 ? [] : [[34.8, 2.5]]),
      ...(tier === 2 ? [] : [[36.6, 2.5]]),
    ],
    white,
    { capTop: tier < 2 },
  );
  if (tier === 0) {
    stack(
      'white',
      6,
      eight,
      o,
      [
        [36.6, 1.3],
        [39.6, 1.35],
        [41.9, 1.95],
        [42.1, 1.2],
        [44.6, 0],
      ],
      white,
    );
    return;
  }
  if (tier === 2) {
    // Four rows of pointed corbels: every row steps out and hangs down in points.
    for (let k = 0; k < 4; k++) {
      const r0 = 1.5 + 0.25 * k,
        r1 = r0 + 0.25,
        y = 32 + 0.7 * k;
      const n = 32;
      const at = (i, r, h) => {
        const a = eight + (2 * Math.PI * i) / n,
          s = o * r * (Math.cos(eight) / Math.cos(((((i % 4) + 4) % 4) / 4 - 0.5) * 2 * eight));
        return [x + s * Math.cos(a), h, z + s * Math.sin(a)];
      };
      for (let i = 0; i < n; i++) {
        const shift = k % 2;
        const p = (i + shift) % 2 === 0;
        const a = at(i, p ? r0 : r1, p ? y : y + 0.42),
          b = at(i + 1, p ? r1 : r0, p ? y + 0.42 : y),
          c = at(i + 1, r1, y + 0.7),
          d = at(i, r1, y + 0.7);
        quad4(out, 'white', d, c, b, a, i % 2 ? shade : white);
        // Underside between two points.
        if (p) tri(out, 'white', a, b, at(i + 2, r0, y), shade);
      }
    }
    stack(
      'white',
      8,
      eight,
      o,
      [
        [34.8, 2.5],
        [36.6, 2.5],
      ],
      white,
    );
  }
  // Lantern: columns, flared crown, cupola.
  const n = tier === 2 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    lathe(
      out,
      'white',
      [x + 1.3 * Math.cos(a), z + 1.3 * Math.sin(a)],
      [
        [36.6, 0.2, 0.2],
        [39.8, 0.2, 0.2],
      ],
      tier === 2 ? 6 : 4,
      white,
      { capTop: false },
    );
  }
  stack(
    'white',
    8,
    eight,
    o,
    [
      [39.7, 1.5],
      [40.1, 1.55],
      [41, 1.95],
      [41.9, 1.95],
      [42, 1.2],
    ],
    white,
    { capBottom: true, capTop: false },
  );
  stack(
    'white',
    tier === 2 ? 16 : 8,
    eight,
    1,
    tier === 2
      ? [
          [42, 1.25],
          [43.2, 1.27],
          [43.8, 1.1],
          [44.3, 0.72],
          [44.65, 0],
        ]
      : [
          [42, 1.25],
          [43.4, 1.2],
          [44.65, 0],
        ],
    cream,
  );
  finial(out, x, z, 44.55, 2.3, tier);
  if (tier < 2) return;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * i) / 2,
      F = facade([x + 1.89 * Math.cos(a) + 1.89 * Math.sin(a), z + 1.89 * Math.sin(a) - 1.89 * Math.cos(a)], [-Math.sin(a), Math.cos(a)]);
    // `along` turns with the face so that its normal looks out.
    const flip = F.normal[0] * Math.cos(a) + F.normal[1] * Math.sin(a) < 0;
    const G = flip
      ? facade([x + 1.89 * Math.cos(a) - 1.89 * Math.sin(a), z + 1.89 * Math.sin(a) + 1.89 * Math.cos(a)], [Math.sin(a), -Math.cos(a)])
      : F;
    fbox(out, 'white', G, 0.55, 0.75, 9.5, 17.9, 0, 0.09, white, { bottom: true });
    fbox(out, 'white', G, 3.03, 3.23, 9.5, 17.9, 0, 0.09, white, { bottom: true });
    fbox(out, 'white', G, 0.75, 3.03, 17.7, 17.9, 0, 0.09, white, { bottom: true });
    quad4(out, 'glass', G.P(1.72, 13.8, 0.05), G.P(2.06, 13.8, 0.05), G.P(2.06, 16.4, 0.05), G.P(1.72, 16.4, 0.05), pane);
  }
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const slit = (y0, y1, r, w) => {
      const s = [Math.sin(a), -Math.cos(a)],
        p = (u, y, rr) => [x + rr * Math.cos(a) + u * s[0], y, z + rr * Math.sin(a) + u * s[1]];
      quad4(out, 'glass', p(-w, y0, r + 0.04), p(w, y0, r + 0.04), p(w, y1, r + 0.02), p(-w, y1, r + 0.02), pane);
    };
    slit(22.8, 24.1, 1.6, 0.15);
    if (i % 2 === 0) {
      slit(26.7, 27.6, 1.56, 0.12);
      slit(29.4, 30.3, 1.53, 0.12);
    }
  }
}

// ---------------------------------------------------------------- service walls, signs, shades
function extras(out, tier) {
  // Low walls between the outer columns of the block next to the shore.
  const y1 = 5.3;
  const wall = (lo, hi) => abox(out, 'white', [lo[0], DECK, lo[1]], [hi[0], y1, hi[1]], white, { bottom: false });
  wall([SX[0], SZ[3] - 0.17], [SX[3], SZ[3] + 0.17]);
  wall([SX[3] - 0.17, SZ[0]], [SX[3] + 0.17, SZ[3] - 0.17]);
  if (tier < 2) return;
  const E = facade([SX[0], SZ[3] + 0.17], [1, 0]);
  // Dark glazed front in the northern bay, a door in the middle one.
  quad4(out, 'glass', E.P(7.75, 3.3, 0.04), E.P(10.75, 3.3, 0.04), E.P(10.75, 4.55, 0.04), E.P(7.75, 4.55, 0.04), pane);
  quad4(out, 'glass', E.P(4.9, DECK + 0.05, 0.04), E.P(6.2, DECK + 0.05, 0.04), E.P(6.2, 4.6, 0.04), E.P(4.9, 4.6, 0.04), pane);
  // The two signs with the name of the mosque: dark lettering stands for the script.
  const board = (F, u0, u1) => {
    fbox(out, 'white', F, u0, u1, 6.35, 8.55, 0, 0.14, shade, { bottom: true });
    const w = u1 - u0;
    for (const [a, b, c, d] of [
      [0.08, 0.68, 7.72, 7.98],
      [0.08, 0.74, 6.72, 7.24],
      [0.78, 0.94, 7.35, 8.3],
    ])
      quad4(out, 'glass', F.P(u0 + w * a, c, 0.17), F.P(u0 + w * b, c, 0.17), F.P(u0 + w * b, d, 0.17), F.P(u0 + w * a, d, 0.17), pane);
  };
  board(facade([SX[0] - 0.3, SZ[3] + 0.44], [1, 0]), 0, 3.3);
  board(facade([NORTH + 0.44, WEST + NZ * 7 + 0.2], [0, -1]), 0, 3.3);
  // Sunshades in the court.
  for (const [x, z] of [
    [38.6, -28],
    [38.6, -20.5],
    [38.6, -13],
    [33, -28],
    [33, -20.5],
    [33, -3],
    [33, 5],
  ]) {
    const r = 2.5,
      y = 5.1;
    const c = [
      [x - r, y, z + r],
      [x + r, y, z + r],
      [x + r, y, z - r],
      [x - r, y, z - r],
    ];
    for (let i = 0; i < 4; i++) tri(out, 'panel', c[i], c[(i + 1) % 4], [x, y + 0.75, z], rgb('8f9291'));
    lathe(
      out,
      'dome',
      [x, z],
      [
        [DECK, 0.06, 0.06],
        [y + 0.7, 0.06, 0.06],
      ],
      4,
      gray,
      { capTop: false },
    );
  }
}

function build(out, tier) {
  terrace(out, tier);
  bridge(out, tier);
  hall(out, tier);
  dome(out, tier);
  minaret(out, tier);
  arcades(out, tier);
  if (tier) extras(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 24000 });
