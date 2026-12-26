/**
 * Cathédrale Sainte-Marie de Conakry: a long church with low aisles, a transept, a round apse and a
 * belfry beside the front. The front, +Z, looks to the Boulevard Général Lansana Conté. The plan is
 * the outline of OpenStreetMap way 549242648; the front was measured on a rectified open photograph
 * (apricot walls, white trim, gable, rose, portal). Sides, crossing and belfry are estimates.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  spire,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.82, metallic: 0.1 },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  window: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.6,
    metallic: 0.05,
    name: 'Dark openings and doors',
  },
};

const apricot = rgb('dfae74');
const apricotShade = rgb('cd9c63');
const white = rgb('e9e7e1');
const sheet = rgb('8b6353');
const sheetLight = rgb('9d7a68');
const plinth = rgb('a89f90');
const dark = rgb('2c2826');
const door = rgb('4a2a22');

const BASE = -2.5;
/** Axis of nave and apse, the front plane and the eaves. */
const X = -2.65;
const Z = 27.2;
const EAVE = 14.3;
const HALF = 6.6;
const AISLE = 10.1;
/** The door stands this far behind the front wall. */
const RECESS = 0.4;

const front = facade([X, Z], [1, 0]);

const turned = (out, slot, layers, sides, center, color) =>
  lathe(out, slot, center, layers, sides, color);

/** Convex panel standing `d1` in front of a wall, with its edges back to `d0`. */
function panel(out, slot, F, ring, d0, d1, color) {
  fan(
    out,
    slot,
    ring.map(([u, y]) => F.P(u, y, d1)),
    color,
  );
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(
      out,
      slot,
      F.P(b[0], b[1], d1),
      F.P(a[0], a[1], d1),
      F.P(a[0], a[1], d0),
      F.P(b[0], b[1], d0),
      color,
    );
  }
}

/** A round-headed window: white surround, dark opening and a white lattice. */
function arched(out, F, u, y0, w, h, detail, { d = 0, frame = 0.2 } = {}) {
  const n = detail === 2 ? 8 : 4;
  const shape = (half, low, top) => [
    [u - half, low],
    [u + half, low],
    ...roundArch(half, n)
      .reverse()
      .map(([a, b]) => [u + a, top - half + b]),
  ];
  const at = (ring, k) => ring.map(([a, b]) => F.P(a, b, d + k));
  if (detail) fan(out, 'trim', at(shape(w / 2 + frame, y0 - frame, y0 + h + frame), 0.06), white);
  fan(out, 'window', at(shape(w / 2, y0, y0 + h), 0.1), dark);
  if (detail < 2) return;
  for (const k of [-0.5, 0, 0.5])
    fbox(
      out,
      'trim',
      F,
      u + k * w * 0.62 - 0.05,
      u + k * w * 0.62 + 0.05,
      y0,
      y0 + h - w * 0.22,
      d + 0.1,
      d + 0.16,
      white,
    );
  for (let y = y0 + 0.5; y < y0 + h - w * 0.4; y += 0.55)
    fbox(out, 'trim', F, u - w / 2, u + w / 2, y - 0.05, y + 0.05, d + 0.1, d + 0.15, white);
}

/** White cross panel. */
function cross(out, F, u, y, s, d) {
  fbox(out, 'trim', F, u - s * 0.17, u + s * 0.17, y - s / 2, y + s / 2, d, d + 0.08, white);
  fbox(out, 'trim', F, u - s / 2, u + s / 2, y - s * 0.17, y + s * 0.17, d, d + 0.081, white);
}

/** Frieze under the eaves: a projecting band with white upright bars. */
function frieze(out, F, u0, u1, d, detail) {
  fbox(out, 'plaster', F, u0, u1, EAVE - 1.15, EAVE, 0, d, apricot, { bottom: true });
  if (!detail) return;
  if (detail === 1) {
    fbox(out, 'trim', F, u0 + 0.15, u1 - 0.15, EAVE - 1.0, EAVE - 0.15, d, d + 0.05, white);
    return;
  }
  const n = Math.max(3, Math.round((u1 - u0) / 0.62));
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / n;
    fbox(out, 'trim', F, u - 0.08, u + 0.08, EAVE - 1.1, EAVE - 0.12, d, d + 0.07, white);
  }
}

function rose(out, F, y, r, detail) {
  const n = [8, 16, 28][detail];
  const ring = (k, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return F.P(k * Math.cos(a), y + k * Math.sin(a), d);
    });
  const outer = ring(r, 0.16);
  const inner = ring(r * 0.84, 0.16);
  const wall = ring(r, 0);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'trim', outer[i], outer[j], inner[j], inner[i], white);
    if (detail) quad4(out, 'trim', wall[i], wall[j], outer[j], outer[i], white);
  }
  fan(out, 'window', ring(r * 0.84, 0.05), dark);
  if (!detail) return;
  const q = r * 0.84;
  const lines = detail === 2 ? [-0.75, -0.5, -0.28, -0.1, 0.1, 0.28, 0.5, 0.75] : [-0.5, 0, 0.5];
  const t = detail === 2 ? 0.055 : 0.12;
  for (const k of lines) {
    const c = Math.sqrt(1 - k * k) * q;
    fbox(out, 'trim', F, k * q - t, k * q + t, y - c, y + c, 0.05, 0.13, white);
    fbox(out, 'trim', F, -c, c, y + k * q - t, y + k * q + t, 0.05, 0.12, white);
  }
}

function portal(out, detail) {
  const F = facade([X, Z - RECESS], [1, 0]);
  const D = 0.52 + RECESS;
  const hw = 3.15;
  const topAt = (u) => 8.2 - (Math.abs(u) / 3.45) * 1.85;
  if (!detail) {
    panel(
      out,
      'plaster',
      F,
      [
        [-hw, 0],
        [hw, 0],
        [hw, topAt(hw)],
        [0, topAt(0)],
        [-hw, topAt(hw)],
      ],
      0,
      D,
      apricot,
    );
    fan(
      out,
      'window',
      [
        [-1.4, 0.4],
        [1.4, 0.4],
        [1.4, 4.7],
        [0, 6.2],
        [-1.4, 4.7],
      ].map(([u, y]) => F.P(u, y, D + 0.05)),
      door,
    );
    return;
  }
  const r = 1.55;
  const spring = 4.7;
  const n = detail === 2 ? 12 : 6;
  const arch = roundArch(r, n).map(([u, y]) => [u, spring + y]);
  // Piers beside the opening, the wall above the arch and the sides of the block.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-hw, -r] : [r, hw];
    quad4(
      out,
      'plaster',
      F.P(a, 0, D),
      F.P(b, 0, D),
      F.P(b, spring, D),
      F.P(a, spring, D),
      apricot,
    );
    quad4(
      out,
      'plaster',
      F.P(a, spring, D),
      F.P(b, spring, D),
      F.P(b, topAt(b), D),
      F.P(a, topAt(a), D),
      apricot,
    );
    const side = [
      F.P(s * hw, 0, 0),
      F.P(s * hw, 0, D),
      F.P(s * hw, topAt(hw), D),
      F.P(s * hw, topAt(hw), 0),
    ];
    fan(out, 'plaster', s > 0 ? [side[1], side[0], side[3], side[2]] : side, apricot);
    // Reveal of the opening.
    const jamb = [
      F.P(s * r, 0, D),
      F.P(s * r, 0, 0.12),
      F.P(s * r, spring, 0.12),
      F.P(s * r, spring, D),
    ];
    fan(out, 'trim', s < 0 ? jamb : [jamb[1], jamb[0], jamb[3], jamb[2]], white);
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [arch[i], arch[i + 1]];
    quad4(
      out,
      'plaster',
      F.P(a[0], a[1], D),
      F.P(b[0], b[1], D),
      F.P(b[0], topAt(b[0]), D),
      F.P(a[0], topAt(a[0]), D),
      apricot,
    );
    quad4(
      out,
      'trim',
      F.P(a[0], a[1], 0.12),
      F.P(b[0], b[1], 0.12),
      F.P(b[0], b[1], D),
      F.P(a[0], a[1], D),
      white,
    );
    // White archivolt.
    const o = (p) => [(p[0] / r) * 2.12, spring + ((p[1] - spring) / r) * 2.12];
    const [c, e] = [o(a), o(b)];
    quad4(
      out,
      'trim',
      F.P(a[0], a[1], D + 0.16),
      F.P(b[0], b[1], D + 0.16),
      F.P(e[0], e[1], D + 0.16),
      F.P(c[0], c[1], D + 0.16),
      white,
    );
    quad4(
      out,
      'trim',
      F.P(c[0], c[1], D + 0.16),
      F.P(e[0], e[1], D + 0.16),
      F.P(e[0], e[1], D),
      F.P(c[0], c[1], D),
      white,
    );
    quad4(
      out,
      'trim',
      F.P(a[0], a[1], D),
      F.P(b[0], b[1], D),
      F.P(b[0], b[1], D + 0.16),
      F.P(a[0], a[1], D + 0.16),
      white,
    );
  }
  // Back of the niche: door, lintel and dark tympanum.
  quad4(
    out,
    'plaster',
    F.P(-r, 0, 0.12),
    F.P(r, 0, 0.12),
    F.P(r, spring, 0.12),
    F.P(-r, spring, 0.12),
    apricotShade,
  );
  quad4(
    out,
    'window',
    F.P(-0.98, 0.3, 0.17),
    F.P(0.98, 0.3, 0.17),
    F.P(0.98, 3.65, 0.17),
    F.P(-0.98, 3.65, 0.17),
    door,
  );
  fan(
    out,
    'window',
    [...roundArch(r, n)].reverse().map(([u, y]) => F.P(u * 0.98, spring + y * 0.98, 0.15)),
    door,
  );
  // Raking cornice, impost blocks and paired columns.
  for (const s of [-1, 1]) {
    const p = (u, y, d) => F.P(s * u, y, d);
    const flip = (q) => (s > 0 ? q : [...q].reverse());
    const c = 0.52;
    fan(
      out,
      'trim',
      flip([
        p(3.45, topAt(3.45), D + 0.22),
        p(3.45, topAt(3.45) + c, D + 0.22),
        p(0, topAt(0) + c, D + 0.22),
        p(0, topAt(0), D + 0.22),
      ]),
      white,
    );
    fan(
      out,
      'trim',
      flip([
        p(3.45, topAt(3.45) + c, D + 0.22),
        p(3.45, topAt(3.45) + c, 0),
        p(0, topAt(0) + c, 0),
        p(0, topAt(0) + c, D + 0.22),
      ]),
      white,
    );
    fan(
      out,
      'trim',
      flip([
        p(3.45, topAt(3.45), 0),
        p(3.45, topAt(3.45) + c, 0),
        p(3.45, topAt(3.45) + c, D + 0.22),
        p(3.45, topAt(3.45), D + 0.22),
      ]),
      white,
    );
    fan(
      out,
      'trim',
      flip([
        p(0, topAt(0), D + 0.22),
        p(0, topAt(0), D),
        p(3.45, topAt(3.45), D),
        p(3.45, topAt(3.45), D + 0.22),
      ]),
      white,
    );
    const [a, b] = s < 0 ? [-3.1, -1.6] : [1.6, 3.1];
    fbox(out, 'trim', F, a, b, 4.2, 4.72, D - 0.02, D + 0.42, white, { bottom: true });
    for (const u of [2.02, 2.7]) {
      const at = F.P(s * u, 0, D + 0.12);
      turned(
        out,
        'trim',
        [
          [0.3, 0.3, 0.3],
          [0.55, 0.24, 0.24],
          [3.75, 0.21, 0.21],
          [4.2, 0.3, 0.3],
        ],
        detail === 2 ? 10 : 5,
        [at[0], at[2]],
        white,
      );
    }
  }
}

function mainFront(out, detail) {
  const F = front;
  // Broad pilaster fields beside the recessed centre.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-HALF, -2.85] : [2.85, HALF];
    fbox(out, 'plaster', F, a, b, BASE, EAVE - 1.1, -RECESS, 0.4, apricot);
    if (detail) {
      fbox(
        out,
        'trim',
        F,
        a - (s < 0 ? 0.05 : -0.35),
        b + (s < 0 ? -0.35 : 0.05),
        3.2,
        4.4,
        0.0,
        0.46,
        white,
        { bottom: true },
      );
      for (const u of [4.35, 4.92])
        fbox(out, 'trim', F, s * u - 0.09, s * u + 0.09, 4.5, 13.0, 0.4, 0.46, white);
      fbox(out, 'plaster', F, s * 4.65 - 0.62, s * 4.65 + 0.62, 3.1, 4.4, 0.4, 0.54, apricot, {
        bottom: true,
      });
      fbox(out, 'plaster', F, s * 4.65 - 0.78, s * 4.65 + 0.78, 4.4, 4.56, 0.4, 0.6, apricotShade, {
        bottom: true,
      });
      if (detail === 2) cross(out, F, s * 4.65, 3.75, 0.85, 0.54);
    }
    const [c, d] = s < 0 ? [-6.8, -2.85] : [2.85, 6.8];
    frieze(out, F, c, d, 0.62, detail);
  }
  fbox(out, 'plaster', F, -2.85, 2.85, 6.4, EAVE, -RECESS, 0, apricot);
  // Gable standing forward over the centre, with a white coping.
  const g = [
    [-6.8, EAVE],
    [6.8, EAVE],
    [6.8, 15.35],
    [0, 19.5],
    [-6.8, 15.35],
  ];
  panel(out, 'plaster', F, g, -0.4, 0.7, apricot);
  for (const s of [-1, 1]) {
    const e = [
      [s * 6.86, 15.2],
      [s * 6.86, 15.5],
      [0, 19.68],
      [0, 19.38],
    ];
    panel(out, 'trim', F, s > 0 ? e : [...e].reverse(), -0.45, 0.78, white);
  }
  if (detail) cross(out, F, 0, 17.7, 1.1, 0.7);
  rose(out, F, 11.75, 2.5, detail);
  portal(out, detail);
  // Steps to the door.
  const n = detail === 2 ? 2 : 1;
  for (let i = 0; i < n; i++)
    fbox(out, 'stone', F, -3.6, 3.6, BASE, 0.3 - i * 0.15, i ? 1.9 : 0, 1.9 + i * 0.4, plinth);
}

function clerestory(out, F, u0, u1, detail) {
  const n = Math.max(1, Math.round((u1 - u0) / 4.4));
  if (detail) {
    frieze(out, F, u0, u1, 0.22, detail === 2 ? 1 : 0);
    if (detail === 2)
      for (let i = 0; i < n * 5; i++) {
        const u = u0 + ((i + 0.5) * (u1 - u0)) / (n * 5);
        fbox(out, 'plaster', F, u - 0.2, u + 0.2, EAVE - 1.0, EAVE - 0.15, 0.22, 0.31, apricot);
      }
  }
}

function aisle(out, F, length, depth, bays, detail) {
  // Wall, white cornice and lean-to roof.
  fbox(out, 'plaster', F, 0, length, BASE, AISLE, -depth, 0, apricot);
  fbox(out, 'trim', F, -0.12, length + 0.12, AISLE, AISLE + 0.42, -depth, 0.14, white, {
    bottom: true,
  });
  fbox(out, 'trim', F, -0.26, length + 0.26, AISLE + 0.42, AISLE + 0.85, -depth, 0.28, white, {
    bottom: true,
  });
  const [y0, y1] = [AISLE + 0.86, AISLE + 1.95];
  const q = (u, y, d) => F.P(u, y, d);
  const [a, b] = [-0.34, length + 0.34];
  quad4(out, 'roof', q(a, y0, 0.4), q(b, y0, 0.4), q(b, y1, -depth), q(a, y1, -depth), sheet);
  tri(out, 'roof', q(b, y0, 0.4), q(b, y0, -depth), q(b, y1, -depth), sheet);
  tri(out, 'roof', q(a, y0, -depth), q(a, y0, 0.4), q(a, y1, -depth), sheet);
  const step = length / bays;
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * step;
    arched(out, F, u, 4.4, 1.5, 3.9, detail);
    if (detail && i)
      fbox(
        out,
        'plaster',
        F,
        i * step - 0.3,
        i * step + 0.3,
        BASE,
        AISLE - 0.6,
        0,
        0.28,
        apricotShade,
      );
  }
}

function body(out, detail) {
  const back = -23.3;
  const box = (slot, x0, x1, z0, z1, y0, y1, color) =>
    fbox(out, slot, facade([x0, z1], [1, 0]), 0, x1 - x0, y0, y1, -(z1 - z0), 0, color);
  // Nave.
  box('plaster', X - HALF, X + HALF, back, Z - RECESS, BASE, EAVE, apricot);
  gableRoof(out, 'roof', [X, back], [X, Z - 0.42], 2 * HALF, EAVE + 0.02, 18.6, sheet, {
    overhang: 0.4,
    endSlot: 'plaster',
    endColor: apricot,
  });
  // Transept, with a gable at each end.
  const [t0, t1] = [-8.1, 4.0];
  const mid = (t0 + t1) / 2;
  box('plaster', -15.1, 15.1, t0, t1, BASE, EAVE, apricot);
  gableRoof(out, 'roof', [-15.1, mid], [15.1, mid], t1 - t0, EAVE + 0.02, 18.1, sheet, {
    overhang: 0.4,
    endSlot: 'plaster',
    endColor: apricot,
  });
  for (const [x, dir] of [
    [15.1, -1],
    [-15.1, 1],
  ]) {
    const F = facade([x, mid], [0, dir]);
    for (const u of [-3.3, 0, 3.3]) arched(out, F, u, 3.4, 1.5, u ? 5.4 : 6.6, detail);
    if (detail) {
      const w = (t1 - t0) / 2;
      fbox(out, 'trim', F, -w, w, EAVE - 1.0, EAVE - 0.7, 0, 0.14, white, { bottom: true });
      cross(out, F, 0, 15.9, 1.1, 0.02);
    }
  }
  // Aisles beside the nave, before and behind the transept; the front ones end 0.7 m behind the front.
  const nz = Z - 0.7;
  const left = facade([-13.2, t1], [0, 1]);
  const right = facade([7.9, 19.3], [0, -1]);
  aisle(out, left, nz - t1, -13.2 * -1 + X - HALF, 5, detail);
  aisle(out, right, 19.3 - t1, 7.9 - X - HALF, 4, detail);
  aisle(out, facade([-13.2, back], [0, 1]), t0 - back, 13.2 + X - HALF, 3, detail);
  aisle(out, facade([7.9, t0], [0, -1]), t0 - back, 7.9 - X - HALF, 3, detail);
  // Front ends of the aisles: the left one, and the right one with the foot of the belfry.
  arched(out, facade([-11.2, nz], [1, 0]), 0, 6.6, 1.1, 2.3, detail);
  const F = facade([X + HALF, nz], [1, 0]);
  const w = 12.0 - X - HALF;
  fbox(out, 'plaster', F, 0, w, BASE, AISLE, 19.3 - nz, 0, apricot);
  fbox(out, 'trim', F, 0, w + 0.12, AISLE, AISLE + 0.42, 19.18 - nz, 0.14, white, { bottom: true });
  fbox(out, 'trim', F, 0, w + 0.26, AISLE + 0.42, AISLE + 0.85, 19.04 - nz, 0.28, white, {
    bottom: true,
  });
  fbox(out, 'roof', F, 0, w, AISLE + 0.85, AISLE + 1.1, 19.3 - nz, 0, sheetLight);
  arched(out, F, 1.95, 6.6, 1.1, 2.3, detail);
  arched(out, F, 5.8, 3.0, 1.3, 4.6, detail);
  // Nave walls above the aisles.
  clerestory(out, facade([X - HALF, t1], [0, 1]), 0.5, Z - t1 - 0.8, detail);
  clerestory(out, facade([X + HALF, Z], [0, -1]), 0.8, Z - t1 - 0.5, detail);
  clerestory(out, facade([X - HALF, back], [0, 1]), 0, t0 - back - 0.5, detail);
  clerestory(out, facade([X + HALF, t0], [0, -1]), 0.5, t0 - back, detail);
  // Round apse.
  const n = [8, 12, 20][detail];
  turned(
    out,
    'plaster',
    [
      [BASE, 3.8, 3.9],
      [9.6, 3.8, 3.9],
    ],
    n,
    [X - 0.1, back],
    apricot,
  );
  if (detail)
    turned(
      out,
      'trim',
      [
        [9.6, 4.0, 4.1],
        [10.1, 4.0, 4.1],
      ],
      n,
      [X - 0.1, back],
      white,
    );
  spire(out, 'roof', [X - 0.1, back], 4.2, n, 10.1, 2.3, sheet);
}

function crossing(out, detail) {
  const n = [8, 8, 16][detail];
  const c = [X, -2.05];
  turned(
    out,
    'plaster',
    [
      [14.6, 4.3, 4.3],
      [19.6, 4.3, 4.3],
    ],
    n,
    c,
    apricot,
  );
  if (detail)
    turned(
      out,
      'trim',
      [
        [19.3, 4.5, 4.5],
        [19.75, 4.5, 4.5],
      ],
      n,
      c,
      white,
    );
  turned(
    out,
    'roof',
    detail === 2
      ? [
          [19.75, 4.55, 4.55],
          [21.0, 3.9, 3.9],
          [22.0, 2.7, 2.7],
          [22.6, 1.3, 1.3],
          [22.75, 0.2, 0.2],
        ]
      : [
          [19.75, 4.5, 4.5],
          [21.5, 3.3, 3.3],
          [22.75, 0.2, 0.2],
        ],
    n,
    c,
    sheet,
  );
}

function belfry(out, detail) {
  const s = 4.4;
  const [x, z] = [12.0 - s / 2, 23.0];
  const top = 23.4;
  const F = facade([x, z + s / 2], [1, 0]);
  fbox(out, 'plaster', F, -s / 2, s / 2, AISLE + 0.6, top, -s, 0, apricot);
  const sides = [
    F,
    facade([x + s / 2, z], [0, -1]),
    facade([x, z - s / 2], [-1, 0]),
    facade([x - s / 2, z], [0, 1]),
  ];
  for (const G of sides) {
    arched(out, G, 0, 18.3, 1.7, 3.9, detail);
    if (!detail) continue;
    if (detail === 2) arched(out, G, 0, 13.2, 0.9, 2.6, 1);
    for (const k of [-1, 1])
      fbox(out, 'trim', G, k * 1.85 - 0.09, k * 1.85 + 0.09, 11.4, 22.2, 0, 0.07, white);
  }
  const band = (y0, y1, e) =>
    fbox(
      out,
      'trim',
      facade([x, z + s / 2 + e], [1, 0]),
      -s / 2 - e,
      s / 2 + e,
      y0,
      y1,
      -s - 2 * e,
      0,
      white,
      { bottom: true },
    );
  if (detail) band(16.9, 17.3, 0.14);
  band(top, top + 0.55, 0.3);
  const e = s / 2 + 0.4;
  const y = top + 0.56;
  const p = [
    [x - e, y, z + e],
    [x + e, y, z + e],
    [x + e, y, z - e],
    [x - e, y, z - e],
  ];
  for (let i = 0; i < 4; i++) tri(out, 'roof', p[i], p[(i + 1) % 4], [x, y + 4.6, z], sheet);
  if (detail) {
    const c = facade([x, z], [1, 0]);
    fbox(out, 'trim', c, -0.06, 0.06, y + 4.4, y + 6.2, -0.06, 0.06, white);
    fbox(out, 'trim', c, -0.45, 0.45, y + 5.45, y + 5.57, -0.05, 0.05, white);
  }
}

function build(out, detail) {
  body(out, detail);
  mainFront(out, detail);
  crossing(out, detail);
  belfry(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
