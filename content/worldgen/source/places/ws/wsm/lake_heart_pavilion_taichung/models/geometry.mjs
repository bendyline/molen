/**
 * Lake Heart Pavilion: two square pavilions on leaning white corner fins, each under a slate roof
 * drawn up to a thin spire, joined corner to corner by a low hall that runs between them.
 *
 * All sizes were measured with the cameras of eight open photographs solved together
 * (reference-rights/open-review.md); the mapped roof outline (OpenStreetMap way 322820685) gives
 * place and scale. +X is east, +Z is south, y = 0 is the surface of the lake.
 */
import {
  abox,
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.85 },
  plaster: { graph: 'stucco', slot: 'wall', roughness: 0.86 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.74 },
  roof: { graph: 'slate', slot: 'roof', roughness: 0.85 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.05, roughness: 0.75 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0.03, roughness: 0.35 },
};

const white = rgb('d3d4cb');
const concrete = rgb('b9bab1');
const wood = rgb('74473a');
const woodLight = rgb('80503f');
const woodDark = rgb('4b2f27');
const beamDark = rgb('3a3c3d');
const slate = rgb('756b63');
const patina = rgb('84918a');
const ridge = rgb('8a7f76');
const finial = rgb('4c4642');
const green = rgb('566437');
const postGreen = rgb('6d9147');
const deck = rgb('765345');
const pane = rgb('313b3c');
const leaf = rgb('8a9a78');
const voids = rgb('2b2523');
const board = rgb('a9693a');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Pavilion centers at (C, -C) and (-C, C); wall plane, half opening, half eave. */
const C = 4.5;
const W = 2.84;
const L = 2.02;
const E = 4.28;
const S2 = Math.SQRT2;
/** Roof of a pavilion: distance from the axis and height, eave to neck. */
const ROOF = [
  [E, 4.99],
  [3.9, 5.15],
  [3.4, 5.4],
  [2.8, 5.72],
  [2.2, 6.05],
  [1.5, 6.55],
  [0.95, 7.15],
  [0.6, 7.7],
  [0.3, 8.2],
  [0.15, 8.7],
];
/** Hall roof: distance from the ridge and height. */
const HALL = [
  [3.39, 3.54],
  [2.7, 3.78],
  [2.0, 4.1],
  [1.4, 4.46],
  [0.9, 4.82],
  [0.55, 5.2],
  [0.25, 5.7],
  [0, 6.2],
];
const DECK = 0.67;
const PAVILIONS = [
  { x: C, z: -C, outer: ['n', 'e'], hall: { w: 1, s: -1 } },
  { x: -C, z: C, outer: ['s', 'w'], hall: { n: -1, e: 1 } },
];
const ALONG = { s: [1, 0], e: [0, -1], n: [-1, 0], w: [0, 1] };

/** Distance from the axis where the pavilion roof has height y. */
function radius(y) {
  for (let i = 0; i + 1 < ROOF.length; i++) {
    const [r0, y0] = ROOF[i];
    const [r1, y1] = ROOF[i + 1];
    if (y <= y1) return r0 + ((r1 - r0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return ROOF.at(-1)[0];
}

/** A flat face turned towards `dir`. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad4(out, slot, ...p, color);
  else for (let i = 1; i + 1 < p.length; i++) tri(out, slot, p[0], p[i], p[i + 1], color);
}
const minus = (a, b) => a.map((v, i) => v - b[i]);
const negate = (a) => a.map((v) => -v);

/**
 * Flat bar along points [d, y] in the plane of frame F at u: `wide` in that plane, `thick`
 * across it. Ends stay open where they meet a wall or a deck.
 */
function bar(out, slot, F, u, path, wide, thick, color) {
  const normals = path.map((_, i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, s, t) =>
    F.P(
      u + (t * thick) / 2,
      path[i][1] + (normals[i][1] * s * wide) / 2,
      path[i][0] + (normals[i][0] * s * wide) / 2,
    );
  const side = minus(F.P(1, 0, 0), F.P(0, 0, 0));
  for (let i = 0; i + 1 < path.length; i++) {
    for (const t of [-1, 1])
      face(
        out,
        slot,
        [at(i, -1, t), at(i + 1, -1, t), at(i + 1, 1, t), at(i, 1, t)],
        side.map((v) => v * t),
        color,
      );
    for (const s of [-1, 1])
      face(
        out,
        slot,
        [at(i, s, -1), at(i + 1, s, -1), at(i + 1, s, 1), at(i, s, 1)],
        minus(at(i, s, 0), at(i, -s, 0)),
        color,
      );
  }
}

/** Solid from a polygon of [d, y] points in frame F, u0 to u1. */
function prism(out, slot, F, u0, u1, points, color, { skip = [] } = {}) {
  const side = minus(F.P(1, 0, 0), F.P(0, 0, 0));
  face(out, slot, points.map(([d, y]) => F.P(u1, y, d)), side, color);
  face(out, slot, points.map(([d, y]) => F.P(u0, y, d)), negate(side), color);
  const mid = [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
  points.forEach((a, i) => {
    if (skip.includes(i)) return;
    const b = points[(i + 1) % points.length];
    const dir = minus(
      F.P(0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2),
      F.P(0, mid[1], mid[0]),
    );
    face(
      out,
      slot,
      [F.P(u0, a[1], a[0]), F.P(u1, a[1], a[0]), F.P(u1, b[1], b[0]), F.P(u0, b[1], b[0])],
      dir,
      color,
    );
  });
}

const rowColor = (y0, y1) => {
  const y = (y0 + y1) / 2;
  return mix(patina, slate, Math.min(1, Math.max(0, (y - 5) / 0.9)));
};

/** Main roof of one pavilion with rolls on the hips, spire, eave board and soffit. */
function pavilionRoof(out, p, rows, { segments = 4, rolls = true, soffit = woodDark } = {}) {
  const lift = (r, u) => {
    const t = Math.max(0, (r - 3) / 1.28) * Math.max(0, Math.abs(u / r) - 0.5) * 2;
    return segments > 1 ? 0.07 * t * t : 0;
  };
  for (const along of Object.values(ALONG)) {
    const F = facade([p.x, p.z], along);
    const at = (r, y, u) => F.P(u, y + lift(r, u), r);
    for (let i = 0; i + 1 < rows.length; i++) {
      const [r0, y0] = rows[i];
      const [r1, y1] = rows[i + 1];
      const n = r1 >= 2.8 ? segments : 1;
      const color = rowColor(y0, y1);
      for (let k = 0; k < n; k++) {
        const a = -1 + (2 * k) / n;
        const b = -1 + (2 * (k + 1)) / n;
        quad4(out, 'roof', at(r0, y0, a * r0), at(r0, y0, b * r0), at(r1, y1, b * r1), at(r1, y1, a * r1), color);
      }
      if (!rolls) continue;
      for (const s of [-1, 1]) {
        const foot = (r, y) => at(r, y - 0.02, s * (r - Math.min(0.1, r * 0.6)));
        const top = (r, y) => F.P(s * (r + 0.02), y + lift(r, r) + 0.06, r + 0.02);
        const q = [foot(r0, y0), top(r0, y0), top(r1, y1), foot(r1, y1)];
        quad4(out, 'roof', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), ridge);
      }
    }
    for (let k = 0; k < segments; k++) {
      const a = E * (-1 + (2 * k) / segments);
      const b = E * (-1 + (2 * (k + 1)) / segments);
      const y = 4.99;
      quad4(out, 'timber', at(E, y - 0.17, a), at(E, y - 0.17, b), at(E, y, b), at(E, y, a), woodDark);
      quad4(out, 'timber', at(E, y - 0.17, b), at(E, y - 0.17, a), F.P((a * 2.6) / E, 5.14, 2.6), F.P((b * 2.6) / E, 5.14, 2.6), soffit);
    }
  }
}

/** Square spire above the neck of the roof. */
function spire(out, p, rings) {
  for (const along of Object.values(ALONG)) {
    const F = facade([p.x, p.z], along);
    for (let i = 0; i + 1 < rings.length; i++) {
      const [y0, a] = rings[i];
      const [y1, b] = rings[i + 1];
      if (b === 0) tri(out, 'metal', F.P(-a, y0, a), F.P(a, y0, a), F.P(0, y1, 0), ridge);
      else quad4(out, 'metal', F.P(-a, y0, a), F.P(a, y0, a), F.P(b, y1, b), F.P(-b, y1, b), ridge);
    }
  }
}

/** Louvered dormer low on an outer roof face. */
function dormer(out, F, near) {
  const outline = near
    ? [[-1.3, 5.7], [-0.46, 6.31], [-0.2, 6.44], [0.2, 6.44], [0.46, 6.31], [1.3, 5.7]]
    : [[-1.3, 5.7], [-0.36, 6.42], [0.36, 6.42], [1.3, 5.7]];
  const front = 2.9;
  for (let i = 0; i + 1 < outline.length; i++) {
    const [u0, y0] = outline[i];
    const [u1, y1] = outline[i + 1];
    quad4(out, 'roof', F.P(u0, y0, front), F.P(u1, y1, front), F.P(u1, y1, radius(y1) - 0.05), F.P(u0, y0, radius(y0) - 0.05), slate);
  }
  if (!near) {
    face(out, 'timber', outline.map(([u, y]) => F.P(u, y, front)), minus(F.P(0, 0, 1), F.P(0, 0, 0)), mix(voids, wood, 0.45));
    return;
  }
  const inner = [[-1.0, 5.8], [-0.4, 6.23], [-0.18, 6.32], [0.18, 6.32], [0.4, 6.23], [1.0, 5.8]];
  const outward = minus(F.P(0, 0, 1), F.P(0, 0, 0));
  const back = 2.8;
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const [a, b, c, d] = [outline[i], outline[j], inner[j], inner[i]];
    face(out, 'timber', [a, b, c, d].map(([u, y]) => F.P(u, y, front)), outward, wood);
    const mid = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
    face(
      out,
      'timber',
      [F.P(d[0], d[1], front), F.P(c[0], c[1], front), F.P(c[0], c[1], back), F.P(d[0], d[1], back)],
      minus(F.P(0, 6, 0), F.P(mid[0], mid[1], 0)),
      woodDark,
    );
  }
  face(out, 'timber', inner.map(([u, y]) => F.P(u, y, back)), outward, voids);
  for (const y of [5.87, 5.96, 6.05, 6.14, 6.23]) {
    const half = y > 6.2 ? 0.34 : 1.0 - ((y - 5.8) / 0.43) * 0.6;
    quad4(out, 'timber', F.P(-half, y - 0.02, back + 0.07), F.P(half, y - 0.02, back + 0.07), F.P(half, y + 0.03, back + 0.035), F.P(-half, y + 0.03, back + 0.035), woodLight);
  }
}

/** Glass pane with a lobed outline in a pale frame. */
function lobedPane(out, F, u, y, d) {
  fbox(out, 'timber', F, u - 0.2, u + 0.2, y - 0.25, y + 0.25, d - 0.03, d + 0.02, mix(wood, white, 0.55));
  const ring = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 1 + 0.16 * Math.abs(Math.sin(2 * a)) - 0.1 * Math.abs(Math.cos(2 * a));
    ring.push(F.P(u + 0.15 * r * Math.cos(a), y + 0.19 * r * Math.sin(a), d + 0.05));
  }
  const mid = F.P(u, y, d + 0.05);
  for (let i = 0; i < 16; i++) tri(out, 'glass', mid, ring[i], ring[(i + 1) % 16], leaf);
}

/** One timber front between two white piers. `hall` tells on which side the hall joins it. */
function timberFront(out, F, hall) {
  for (const s of [-1, 1]) {
    const lo = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    fbox(out, 'timber', F, ...lo(1.4, L), 0.76, 2.73, W - 0.16, W - 0.06, wood);
    for (const [a, b] of [[1.45, 1.61], [1.63, 1.79], [1.81, 1.97]])
      fbox(out, 'timber', F, ...lo(a, b), 0.92, 1.98, W - 0.1, W - 0.02, woodLight);
    lobedPane(out, F, s * 1.7, 2.38, W - 0.06);
    fbox(out, 'timber', F, ...lo(1.33, 1.41), 0.76, 2.73, W - 0.2, W, woodDark);
    fbox(out, 'timber', F, ...lo(1.15, 1.22), 0.76, 2.73, W - 0.2, W, woodDark);
    fbox(out, 'glass', F, ...lo(1.21, 1.34), 0.76, 2.73, W - 0.12, W - 0.08, pane);
  }
  if (hall) {
    const [a, b] = hall > 0 ? [0, 1.16] : [-1.16, 0];
    fbox(out, 'timber', F, a, b, 0.76, 2.73, W - 0.18, W - 0.1, wood);
    fbox(out, 'timber', F, hall > 0 ? -0.08 : 0, hall > 0 ? 0 : 0.08, 0.76, 2.73, W - 0.2, W, woodDark);
    lobedPane(out, F, hall * 0.28, 2.38, W - 0.1);
  }
  fbox(out, 'timber', F, -L, L, 0.35, 0.76, W - 0.24, W - 0.03, woodDark, { bottom: true });
  fbox(out, 'timber', F, -L, L, 2.73, 3.0, W - 0.24, W + 0.06, beamDark, { bottom: true });
  fbox(out, 'timber', F, -L, L, 3.0, 3.21, W - 0.24, W, wood);
  fbox(out, 'timber', F, -L, L, 3.75, 3.87, W - 0.24, W, wood, { bottom: true });
  for (const u of [-1.43, -0.72, 0, 0.72, 1.43]) fbox(out, 'timber', F, u - 0.085, u + 0.085, 3.21, 3.75, W - 0.12, W, wood);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [1.5, L] : [-L, -1.5];
    for (let k = 0; k < 3; k++) {
      const u = a + ((b - a) * k) / 3;
      quad4(out, 'timber', F.P(u, 3.21, W - 0.05), F.P(u + (b - a) / 3, 3.21, W - 0.05), F.P(u + (b - a) / 3, 3.75, W - 0.05), F.P(u, 3.75, W - 0.05), k % 2 ? woodLight : wood);
    }
  }
  for (const u of [-1.075, -0.36, 0.36, 1.075]) {
    const [a, b] = [u - 0.28, u + 0.28];
    quad4(out, 'glass', F.P(a, 3.21, W - 0.1), F.P(b, 3.21, W - 0.1), F.P(b, 3.75, W - 0.1), F.P(a, 3.75, W - 0.1), pane);
    for (const t of [1 / 3, 2 / 3]) {
      const x = a + 0.56 * t;
      const y = 3.21 + 0.54 * t;
      quad4(out, 'timber', F.P(x - 0.016, 3.21, W - 0.06), F.P(x + 0.016, 3.21, W - 0.06), F.P(x + 0.016, 3.75, W - 0.06), F.P(x - 0.016, 3.75, W - 0.06), woodLight);
      quad4(out, 'timber', F.P(a, y - 0.016, W - 0.03), F.P(b, y - 0.016, W - 0.03), F.P(b, y + 0.016, W - 0.03), F.P(a, y + 0.016, W - 0.03), woodLight);
    }
  }
  const boards = 24;
  for (let k = 0; k < boards; k++) {
    const u = -L + (2 * L * k) / boards;
    const v = u + (2 * L) / boards;
    quad4(out, 'timber', F.P(u, 3.87, W - 0.04), F.P(v, 3.87, W - 0.04), F.P(v, 4.51, W - 0.04), F.P(u, 4.51, W - 0.04), [wood, woodLight, mix(wood, woodDark, 0.25)][(k * 2) % 3]);
  }
  fbox(out, 'timber', F, -L, L, 4.51, 4.72, W - 0.12, W, wood, { bottom: true });
  fbox(out, 'timber', F, -L, L, 4.72, 5.12, W - 0.12, W + 0.08, woodDark, { bottom: true });
  for (const u of [-0.75, 0.75])
    bar(out, 'metal', F, u, [[W - 0.06, 3.96], [W + 0.05, 4.06], [W + 0.08, 4.34], [W + 0.2, 4.6], [W + 0.46, 4.75], [W + 0.95, 4.96]], 0.05, 0.06, white);
}

/** Bowed balcony of an outer front: planks, edge board, white beam, middle foot and railing. */
function balcony(out, F, near) {
  const bow = (u) => 3.89 - 0.078 * u * u;
  const n = near ? 8 : 4;
  const us = Array.from({ length: n + 1 }, (_, i) => -3.3 + (6.6 * i) / n);
  const inner = (u) => Math.max(2.7, Math.abs(u) - 0.27);
  const strip = (slot, drop, y0, y1, color, bottom) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [us[i], us[i + 1]];
      const [d0, d1] = [bow(a) - drop, bow(b) - drop];
      quad4(out, slot, F.P(a, y0, d0), F.P(b, y0, d1), F.P(b, y1, d1), F.P(a, y1, d0), color);
      if (bottom) quad4(out, slot, F.P(b, y0, d1), F.P(a, y0, d0), F.P(a, y0, Math.min(d0 - 0.06, inner(a))), F.P(b, y0, Math.min(d1 - 0.06, inner(b))), color);
    }
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [us[i], us[i + 1]];
    quad4(out, 'timber', F.P(a, DECK, bow(a)), F.P(b, DECK, bow(b)), F.P(b, DECK, Math.min(bow(b) - 0.06, inner(b))), F.P(a, DECK, Math.min(bow(a) - 0.06, inner(a))), i % 2 ? deck : mix(deck, woodLight, 0.4));
  }
  strip('timber', 0, 0.5, DECK, woodDark, true);
  strip('pier', 0.1, 0.29, 0.5, white, true);
  fbox(out, 'pier', F, -0.23, 0.23, -0.7, 0.2, 3.1, 3.68, white);
  if (!near) {
    for (const y of [1.58, 1.2])
      for (let i = 0; i < n; i++) {
        const [a, b] = [us[i] * 0.93, us[i + 1] * 0.93];
        rod(out, F, a, bow(a) - 0.16, b, bow(b) - 0.16, y, 0.045);
      }
    return;
  }
  fbox(out, 'pier', F, -0.1, 0.1, 0.2, 0.46, 3.62, 3.86, white);
  for (let k = 0; k < 20; k++) {
    const u = -2.945 + k * 0.31;
    upright(out, F, u, bow(u) - 0.22);
  }
  for (const [y, o] of [[1.61, -0.02], [1.32, -0.04], [1.18, -0.01], [0.84, 0.1]])
    for (let i = 0; i < n; i++) {
      const [a, b] = [us[i] * 0.93, us[i + 1] * 0.93];
      rod(out, F, a, bow(a) - 0.22 + o, b, bow(b) - 0.22 + o, y);
    }
}

/** S-shaped iron upright; the foot swings out to the edge of the deck. */
function upright(out, F, u, d) {
  bar(out, 'metal', F, u, [[d - 0.04, 1.64], [d + 0.1, 1.5], [d - 0.02, 1.3], [d + 0.09, 1.0], [d + 0.2, 0.84], [d + 0.13, 0.67]], 0.055, 0.035, green);
}

/** Square rod at height y between two places of a frame. */
function rod(out, F, u0, d0, u1, d1, y, t = 0.018) {
  const p = (u, d, a, b) => F.P(u, y + a * t, d + b * t);
  for (const [a, b, c, e] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]])
    quad4(out, 'metal', p(u0, d0, a, b), p(u1, d1, a, b), p(u1, d1, c, e), p(u0, d0, c, e), green);
}

function pavilion(out, p, near) {
  const rows = near ? ROOF : [ROOF[0], ROOF[2], ROOF[4], ROOF[5], ROOF[7], ROOF[9]];
  pavilionRoof(out, p, rows, near ? {} : { segments: 1, rolls: false });
  spire(
    out,
    p,
    near
      ? [[8.68, 0.155], [8.93, 0.13], [8.95, 0.17], [9.02, 0.17], [9.04, 0.11], [9.42, 0.085], [9.44, 0.12], [9.5, 0.11], [9.78, 0.05], [9.8, 0.075], [9.98, 0]]
      : [[8.68, 0.155], [9.44, 0.1], [9.98, 0]],
  );
  for (const [side, along] of Object.entries(ALONG)) {
    const F = facade([p.x, p.z], along);
    const outer = p.outer.includes(side);
    for (const s of [-1, 1])
      fbox(out, 'plaster', F, s > 0 ? L : -2.62, s > 0 ? 2.62 : -L, -0.7, 5.16, 2.6, W + 0.03, white);
    if (near) timberFront(out, F, p.hall[side] ?? 0);
    else farFront(out, F, outer);
    if (outer) {
      dormer(out, F, near);
      balcony(out, F, near);
    }
    if (near)
      for (let k = 0; k < 19; k++) {
        const u = -4.05 + k * 0.45;
        const d0 = Math.max(W + 0.02, Math.abs(u) + 0.06);
        if (d0 > 4.1) continue;
        const y = (d) => 4.82 + ((E - d) / 1.68) * 0.32;
        prism(out, 'timber', F, u - 0.035, u + 0.035, [[d0, y(d0) + 0.01], [d0, y(d0) - 0.1], [4.2, y(4.2) - 0.09], [4.2, y(4.2) + 0.01]], wood, { skip: [3] });
      }
  }
  // The leaning fins on the diagonals, each on a block in the water.
  for (const along of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) {
    const D = facade([p.x, p.z], along);
    prism(out, 'plaster', D, -0.19, 0.19, [[3.6, 0.45], [5.16, 0.45], [3.89, 5.16], [3.6, 5.16]], white, { skip: [0, 2, 3] });
    prism(out, 'pier', D, -0.26, 0.26, [[3.6, -0.7], [5.26, -0.7], [5.26, 0.48], [3.6, 0.48]], white, { skip: [0, 3] });
    if (!near) continue;
    bar(out, 'metal', D, 0, [[4.08, 4.3], [4.12, 4.52], [4.35, 4.72], [5.0, 5.0]], 0.05, 0.06, white);
    fbox(out, 'metal', D, -0.09, 0.09, 4.92, 5.34, 5.86, 6.02, finial);
    fbox(out, 'metal', D, -0.05, 0.05, 5.0, 5.12, 6.02, 6.22, finial, { bottom: true });
  }
  if (near) {
    const q = 2.72;
    abox(out, 'timber', [p.x - q, 0.4, p.z - q], [p.x + q, 0.72, p.z + q], deck);
    quad4(out, 'timber', [p.x - q, 2.97, p.z - q], [p.x + q, 2.97, p.z - q], [p.x + q, 2.97, p.z + q], [p.x - q, 2.97, p.z + q], woodDark);
  }
}

/** Front in a few flat pieces for the distant levels. */
function farFront(out, F, outer) {
  const flat = (slot, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  flat('timber', -L, L, 3.0, 5.12, W, mix(wood, woodDark, 0.2));
  flat('timber', -L, L, 2.73, 3.0, W, beamDark);
  if (outer) flat('glass', -1.3, 1.3, 3.21, 3.75, W + 0.04, mix(pane, wood, 0.3));
  flat('timber', -L, -1.17, 0.35, 2.73, W, wood);
  flat('timber', 1.17, L, 0.35, 2.73, W, wood);
  flat('timber', -1.17, 1.17, 0.35, 2.73, W, mix(voids, wood, 0.35));
}

/** The hall between the pavilions, both sides alike. */
function hall(out, near) {
  const rows = near ? HALL : [HALL[0], HALL[2], HALL[4], HALL[6], HALL[7]];
  const reach = (q, y) => q + S2 * (C - (y < 4.95 ? W - 0.06 : Math.min(W - 0.06, radius(y + 0.04) - 0.03)));
  for (const side of [
    { F: facade([0, 0], [-1, 1]), lake: true },
    { F: facade([0, 0], [1, -1]), lake: false },
  ]) {
    const { F, lake } = side;
    for (let i = 0; i + 1 < rows.length; i++) {
      const [q0, y0] = rows[i];
      const [q1, y1] = rows[i + 1];
      const [a, b] = [reach(q0, y0), reach(q1, y1)];
      quad4(out, 'roof', F.P(-a, y0, q0), F.P(a, y0, q0), F.P(b, y1, q1), F.P(-b, y1, q1), mix(patina, slate, Math.min(1, 0.25 + i / rows.length)));
    }
    const e = reach(3.39, 3.54);
    quad4(out, 'timber', F.P(-e, 3.42, 3.39), F.P(e, 3.42, 3.39), F.P(e, 3.54, 3.39), F.P(-e, 3.54, 3.39), wood);
    const g = reach(1.5, 4.2);
    quad4(out, 'timber', F.P(e, 3.42, 3.39), F.P(-e, 3.42, 3.39), F.P(-g, 4.24, 1.5), F.P(g, 4.24, 1.5), woodDark);
    hallFront(out, F, near, lake);
    if (lake) veranda(out, F, near);
  }
  const R = facade([0, 0], [-1, 1]);
  fbox(out, 'roof', R, -3.55, 3.55, 6.1, 6.27, -0.11, 0.11, ridge);
}

function hallFront(out, F, near, lake) {
  const end = 3.97;
  const d = 1.6;
  const flat = (slot, u0, u1, y0, y1, k, color) =>
    quad4(out, slot, F.P(u0, y0, k), F.P(u1, y0, k), F.P(u1, y1, k), F.P(u0, y1, k), color);
  flat('timber', -end, end, 3.4, 4.3, d, woodDark);
  if (!near) {
    flat('timber', -end, end, 2.73, 3.4, d, beamDark);
    flat('timber', -end, end, 0.35, 2.73, d, mix(pane, wood, 0.4));
    return;
  }
  flat('glass', -end, end, 3.0, 3.4, d - 0.05, mix(pane, leaf, 0.35));
  fbox(out, 'timber', F, -end, end, 2.73, 3.0, d - 0.1, d + 0.1, beamDark, { bottom: true });
  fbox(out, 'timber', F, -end, end, 3.36, 3.46, d - 0.05, d + 0.04, woodDark, { bottom: true });
  for (let k = 1; k < 10; k++) {
    const u = -end + (2 * end * k) / 10;
    fbox(out, 'timber', F, u - 0.03, u + 0.03, 3.0, 3.36, d - 0.05, d + 0.02, woodDark);
  }
  flat('glass', -end, end, 0.6, 2.73, d - 0.08, pane);
  fbox(out, 'timber', F, -end, end, 0.4, 0.78, d - 0.1, d + 0.04, woodDark);
  for (const u of [-3.84, -1.6, 1.6, 3.84]) fbox(out, 'timber', F, u - 0.1, u + 0.1, 0.4, 2.73, d - 0.1, d + 0.12, beamDark);
  const leaves = (u0, u1, n, solid) => {
    const w = (u1 - u0) / n;
    for (let k = 0; k < n; k++) {
      const [a, b] = [u0 + w * k, u0 + w * (k + 1)];
      fbox(out, 'timber', F, a, a + 0.07, 0.78, 2.73, d - 0.08, d, wood);
      fbox(out, 'timber', F, b - 0.07, b, 0.78, 2.73, d - 0.08, d, wood);
      if (solid.includes(k)) {
        fbox(out, 'timber', F, a + 0.07, b - 0.07, 0.78, 2.73, d - 0.08, d - 0.03, woodLight);
        lobedPane(out, F, (a + b) / 2, 2.3, d - 0.03);
      } else {
        fbox(out, 'timber', F, a + 0.07, b - 0.07, 0.78, 1.42, d - 0.08, d - 0.03, wood);
        fbox(out, 'timber', F, a + 0.07, b - 0.07, 2.62, 2.73, d - 0.08, d - 0.03, wood);
      }
    }
  };
  leaves(-3.74, -1.7, 3, [0]);
  leaves(-1.5, 1.5, 4, []);
  leaves(1.7, 3.74, 3, [2]);
  if (!lake) {
    fbox(out, 'timber', F, -0.75, 0.75, 2.8, 3.34, d + 0.14, d + 0.22, board, { bottom: true });
  }
}

/** Straight deck over the lake along the hall, with its railing. */
function veranda(out, F, near) {
  const q = 4.45;
  const foot = 6.16;
  const bend = foot - S2 * (C - W);
  const plank = (q0, a0, q1, a1, color) =>
    quad4(out, 'timber', F.P(-a1, DECK, q1), F.P(a1, DECK, q1), F.P(a0, DECK, q0), F.P(-a0, DECK, q0), color);
  plank(1.5, 1.5 + S2 * (C - W) + 0.05, 2.6, 2.6 + S2 * (C - W) + 0.05, deck);
  plank(2.6, 2.6 + S2 * (C - W) + 0.05, bend, foot + 0.05, mix(deck, woodLight, 0.4));
  plank(bend, foot + 0.05, q, foot + 0.05, deck);
  fbox(out, 'timber', F, -foot - 0.05, foot + 0.05, 0.56, DECK - 0.002, q - 0.12, q + 0.004, woodDark, { bottom: true });
  fbox(out, 'pier', F, -foot - 0.05, foot + 0.05, 0.05, 0.56, q - 0.45, q - 0.1, white, { bottom: true });
  for (const u of [-3.95, -1.78, 1.78, 3.95]) fbox(out, 'pier', F, u - 0.31, u + 0.31, -0.7, 0.05, q - 0.5, q - 0.13, white);
  if (!near) {
    for (const y of [1.61, 1.2]) fbox(out, 'metal', F, -foot, foot, y - 0.05, y + 0.05, q - 0.2, q - 0.16, green, { bottom: true });
    return;
  }
  for (const u of [-6.08, -1.75, 1.75, 6.08]) fbox(out, 'timber', F, u - 0.09, u + 0.09, DECK - 0.03, 1.68, q - 0.26, q - 0.08, postGreen);
  const d = q - 0.24;
  for (const [a, b, n] of [[-6.0, -1.84, 13], [-1.66, 1.66, 10], [1.84, 6.0, 13]]) {
    for (let k = 0; k < n; k++) upright(out, F, a + ((b - a) * (k + 0.5)) / n, d);
    for (const [y, o] of [[1.61, -0.02], [1.32, -0.04], [1.18, -0.01], [0.84, 0.1]]) rod(out, F, a, d + o, b, d + o, y);
  }
}

/** Forecourt deck on the land side between the pavilions, with white baluster fences. */
function forecourt(sink, near) {
  const out = withFootprintCaps(sink);
  const s = 6.6;
  const i = -C + W;
  const h = 3.92;
  const ring = (k) => [[h, i], [s - k, i], [s - k, 4.5 - k * 0.4], [4.5 - k * 0.4, s - k], [i, s - k], [i, h]];
  extrude(out, 'timber', ring(0), 0.55, DECK, woodDark, { topColor: deck });
  extrude(out, 'pier', ring(0.12), 0.3, 0.55, concrete, { top: false, bottom: true });
  for (const [a, b] of [[6.2, 0.3], [6.2, 3.9], [0.3, 6.2], [3.9, 6.2]]) abox(out, 'pier', [a - 0.2, -0.7, b - 0.2], [a + 0.2, 0.3, b + 0.2], concrete, { bottom: false });
  for (const F of [facade([0, 0], [1, 0]), facade([0, 0], [0, -1])]) {
    const flip = F.normal[1] > 0.5 ? 1 : -1;
    for (const [a, b] of [[0.1, 2.5], [2.8, 4.45]]) {
      const [u0, u1] = flip > 0 ? [a, b] : [-b, -a];
      fbox(out, 'pier', F, u0, u1, 1.34, 1.46, s - 0.24, s - 0.08, concrete, { bottom: true });
      if (!near) {
        fbox(out, 'pier', F, u0, u1, DECK, 1.34, s - 0.18, s - 0.14, mix(white, woodDark, 0.4));
        continue;
      }
      fbox(out, 'pier', F, u0, u1, 0.72, 0.8, s - 0.2, s - 0.12, concrete, { bottom: true });
      const n = Math.round((b - a) / 0.18);
      for (let k = 0; k < n; k++) {
        const u = u0 + ((u1 - u0) * (k + 0.5)) / n;
        fbox(out, 'pier', F, u - 0.05, u + 0.05, 0.69, 1.34, s - 0.13, s - 0.09, white);
      }
      for (const u of [u0 + 0.05, u1 - 0.05]) fbox(out, 'pier', F, u - 0.06, u + 0.06, DECK - 0.02, 1.36, s - 0.23, s - 0.1, concrete);
    }
  }
}

export function buildCloseup(out) {
  for (const p of PAVILIONS) pavilion(out, p, true);
  hall(out, true);
  forecourt(out, true);
}

export const buildStreet = buildCloseup;

export function buildDistrict(out) {
  for (const p of PAVILIONS) pavilion(out, p, false);
  hall(out, false);
  forecourt(out, false);
}

export function buildSkyline(out) {
  for (const p of PAVILIONS) {
    pavilionRoof(out, p, [ROOF[0], ROOF[3], ROOF[5], ROOF[7], ROOF[9]], { segments: 1, rolls: false });
    spire(out, p, [[8.68, 0.155], [9.98, 0]]);
    for (const [side, along] of Object.entries(ALONG)) {
      const F = facade([p.x, p.z], along);
      const flat = (slot, u0, u1, y0, y1, color) =>
        quad4(out, slot, F.P(u0, y0, W), F.P(u1, y0, W), F.P(u1, y1, W), F.P(u0, y1, W), color);
      flat('plaster', -W, -L, -0.7, 5.12, white);
      flat('plaster', L, W, -0.7, 5.12, white);
      flat('timber', -L, L, 2.73, 5.12, mix(wood, woodDark, 0.25));
      flat('timber', -L, L, -0.7, 2.73, mix(voids, wood, 0.55));
      if (p.outer.includes(side)) {
        dormer(out, F, false);
        fbox(out, 'pier', F, -3.2, 3.2, 0.3, DECK, W, 3.7, mix(white, woodDark, 0.4), { bottom: true });
      }
    }
    for (const along of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) {
      const D = facade([p.x, p.z], along);
      prism(out, 'plaster', D, -0.19, 0.19, [[3.6, -0.7], [5.2, -0.7], [5.16, 0.45], [3.89, 5.16], [3.6, 5.16]], white, { skip: [0, 3, 4] });
    }
  }
  hall(out, false);
  forecourt(out, false);
}
