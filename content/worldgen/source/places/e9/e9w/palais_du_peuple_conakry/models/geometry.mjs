/**
 * Palais du Peuple, Conakry (1967): a tall block wrapped in pierced concrete screens between
 * slim piers, standing on a long low podium with ribbed walls, two courts and a dark recessed
 * ground floor. A deep canopy on four round columns covers the raised entrance terrace with its
 * two side stairs. +Z is the entrance front; X runs along it.
 * The plan follows OpenStreetMap relation 4800840; heights are read from open photographs.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.45,
    metallic: 0.1,
    name: 'Dark glazing and screen openings',
  },
};

const pier = rgb('cdbfb8');
const screenTone = rgb('b7bab3');
const screenPlain = rgb('9fa39d');
const hole = rgb('566060');
const cream = rgb('d9d0ae');
const creamShade = rgb('c8bf9f');
const groove = rgb('6f6a58');
const brown = rgb('8e5545');
const dark = rgb('3d4649');
const glass = rgb('4b5d66');
const canopy = rgb('d3c8bf');
const soffit = rgb('c4bbae');
const white = rgb('e6e5e0');
const stone = rgb('a9a59b');
const roofTone = rgb('a5a298');
const green = rgb('3f7d4d');
const gold = rgb('c9a63f');

const BASE = -5;
/** Outer half-width, front and back of the podium. */
const W = 63;
const FRONT = 36.7;
const BACK = -35.9;
const BAND = 2.9;
const RIB0 = 4.3;
const RIB1 = 8.1;
const PODIUM = 8.6;
/** The tall block: eleven bays wide and ten deep. */
const BAY = 5.45;
const HX = 30;
const Z1 = 34.7;
const Z0 = -19.8;
const TOP = 24.2;
const DECK = 3.3;
const DECK_X = 10.4;
const DECK_Z = 48.5;
const NOTCH = 8.7;

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];
const outline = [
  [-W, BACK],
  [-W, FRONT],
  [-NOTCH, FRONT],
  [-NOTCH, 35.4],
  [NOTCH, 35.4],
  [NOTCH, FRONT],
  [W, FRONT],
  [W, BACK],
  [33.3, BACK],
  [33.3, -51.2],
  [-33.3, -51.2],
  [-33.3, BACK],
];
const inset = [
  [-W + 1.3, BACK + 1.3],
  [-W + 1.3, FRONT - 1.3],
  [W - 1.3, FRONT - 1.3],
  [W - 1.3, BACK + 1.3],
  [32, BACK + 1.3],
  [32, -49.9],
  [-32, -49.9],
  [-32, BACK + 1.3],
];
const courts = [rect(-50.3, -33.3, -21, 15), rect(33.3, 50.3, -21, 15)];

function podium(out, d) {
  extrude(out, 'glass', inset, BASE, BAND + 0.02, d ? dark : brown, { holes: courts, top: false });
  extrude(out, 'wall', outline, BAND, PODIUM, cream, {
    holes: courts,
    bottom: true,
    topSlot: 'roof',
    topColor: roofTone,
  });
  if (!d) return;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 12 || (a[1] === 35.4 && b[1] === 35.4)) continue;
    const F = wallFace(a, b);
    const fin = d.fin?.[a[1] === FRONT && b[1] === FRONT ? 0 : 1];
    if (d === 1) {
      fbox(out, 'wall', F, 0, len, RIB0, RIB1, -0.1, 0.06, creamShade);
      continue;
    }
    // Ribbed panels: upright fins in front of a dark groove.
    fbox(out, 'glass', F, 0.02, len - 0.02, RIB0, RIB1, -0.1, 0.05, groove);
    const n = Math.round(len / fin);
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * len) / n;
      fbox(out, 'wall', F, u - fin * 0.29, u + fin * 0.29, RIB0, RIB1, 0, 0.3, cream);
    }
    fbox(out, 'trim', F, 0, len, RIB1, PODIUM + 0.15, -0.3, 0.36, cream);
    fbox(out, 'trim', F, 0, len, BAND, RIB0, -0.1, 0.36, cream, { bottom: true });
  }
  // Recessed ground floor: brown piers and sills round dark windows.
  for (let i = 0; i < inset.length; i++) {
    const a = inset[i];
    const b = inset[(i + 1) % inset.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 12) continue;
    const F = wallFace(a, b);
    const front = i === 1;
    const n = Math.round(len / d.window);
    fbox(out, 'trim', F, 0, len, BASE, 0.85, -0.1, 0.12, brown);
    for (let k = 0; k <= n; k++) {
      const u = (k * len) / n;
      if (front && Math.abs(u - len / 2) < DECK_X - 1) continue;
      fbox(
        out,
        'trim',
        F,
        Math.max(0, u - 0.35),
        Math.min(len, u + 0.35),
        0.8,
        BAND,
        -0.1,
        0.12,
        brown,
      );
      if (d.mullions && k < n) {
        const m = u + len / n / 2;
        fbox(out, 'rail', F, m - 0.05, m + 0.05, 0.85, BAND, -0.1, 0.1, white);
        fbox(out, 'rail', F, u + 0.35, u + len / n - 0.35, 2.1, 2.2, -0.1, 0.1, white);
      }
    }
  }
}

/** One wall of the tall block with its piers and pierced screens. */
function screenWall(out, F, bays, d, front) {
  const len = bays * BAY;
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(len - 0.26, Math.max(0.26, i * BAY));
    fbox(out, 'trim', F, u - 0.26, u + 0.26, PODIUM - 0.1, TOP - 0.4, -0.6, 0.05, pier);
  }
  fbox(out, 'trim', F, -0.05, len + 0.05, TOP - 0.65, TOP, -0.7, 0.12, pier, { bottom: true });
  if (d === 1 || !d.holes) return;
  const [cols, rows] = front ? d.holes : d.plain;
  const y0 = PODIUM + 0.25;
  const y1 = TOP - 0.75;
  const h = (y1 - y0) / rows;
  for (let i = 0; i < bays; i++) {
    const a = i * BAY + 0.35;
    const w = (BAY - 0.7) / cols;
    const marked = i % 2 === 0;
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        // Shorter openings make the paler courses that run through all bays.
        const pale = r === Math.floor(rows * 0.3) || r === rows - 1 || r === rows - 2;
        const big = marked && r >= rows - 2 && Math.abs(c - (cols - 1) / 2) < 1.6;
        const y = y0 + (r + (c % 2 ? 0.52 : 0.08)) * h;
        const top = Math.min(y1, y + h * (big ? 0.85 : pale ? 0.32 : 0.72));
        if (top - y < 0.15) continue;
        const u0 = a + w * (c + (big ? 0.12 : 0.24));
        const u1 = a + w * (c + (big ? 0.88 : 0.76));
        quad4(
          out,
          'glass',
          F.P(u0, y, -0.4),
          F.P(u1, y, -0.4),
          F.P(u1, top, -0.4),
          F.P(u0, top, -0.4),
          hole,
        );
      }
  }
  if (!front) return;
  // Coat of arms in the middle bay.
  const disc = (rx, ry, y, depth, color, n = 12) => {
    const ring = Array.from({ length: n }, (_, k) => {
      const t = (2 * Math.PI * k) / n;
      return [len / 2 + rx * Math.cos(t), y + ry * Math.sin(t)];
    });
    for (let k = 0; k < n; k++) {
      const [p, q] = [ring[k], ring[(k + 1) % n]];
      quad4(
        out,
        'rail',
        F.P(p[0], p[1], -0.45),
        F.P(q[0], q[1], -0.45),
        F.P(q[0], q[1], depth),
        F.P(p[0], p[1], depth),
        color,
      );
    }
    fan(
      out,
      'rail',
      ring.map(([a, b]) => F.P(a, b, depth)),
      color,
    );
  };
  disc(1.05, 1.45, 20.9, 0.1, green);
  disc(0.68, 0.98, 20.75, 0.2, gold);
}

function block(out, d) {
  const core = d ? rect(-HX + 0.45, HX - 0.45, Z0 + 0.45, Z1 - 0.45) : rect(-HX, HX, Z0, Z1);
  extrude(
    out,
    'wall',
    core,
    PODIUM - 0.1,
    TOP - 0.1,
    d && d !== 1 && d.holes ? screenTone : screenPlain,
    {
      topSlot: 'roof',
      topColor: roofTone,
    },
  );
  if (!d) return;
  screenWall(out, facade([-HX, Z1], [1, 0]), 11, d, true);
  screenWall(out, facade([HX, Z1], [0, -1]), 10, d);
  screenWall(out, facade([HX, Z0], [-1, 0]), 11, d);
  screenWall(out, facade([-HX, Z0], [0, 1]), 10, d);
}

const COLUMNS = [-8.17, -2.72, 2.72, 8.17];

function column(out, x, z, r, y0, y1, n) {
  const p = Array.from({ length: n }, (_, k) => {
    const t = (2 * Math.PI * k) / n;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  });
  extrude(out, 'trim', p.reverse(), y0, y1, white, { top: false });
}

function railing(out, d, from, to) {
  const at = (t, y) => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t + y,
    from[2] + (to[2] - from[2]) * t,
  ];
  const len = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const nx = (-(to[2] - from[2]) / len) * 0.03;
  const nz = ((to[0] - from[0]) / len) * 0.03;
  const bar = (t0, t1, y0, y1) => {
    const p = [at(t0, y0), at(t1, y0), at(t1, y1), at(t0, y1)];
    const off = (q, s) => [q[0] + nx * s, q[1], q[2] + nz * s];
    quad4(out, 'rail', ...p.map((q) => off(q, 1)), white);
    quad4(out, 'rail', ...p.reverse().map((q) => off(q, -1)), white);
  };
  bar(0, 1, 0.95, 1.08);
  bar(0, 1, 0.1, 0.17);
  const n = Math.round(len / d.bars);
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (1 - 0.05 / len);
    bar(t, t + 0.05 / len, 0.1, 1);
  }
}

function entrance(out, d) {
  // Canopy.
  extrude(out, 'trim', rect(-10.25, 10.25, Z1 - 0.5, 51.2), 8.75, 9.5, canopy, {
    bottom: true,
    topSlot: 'roof',
    topColor: roofTone,
  });
  // Terrace and the wall of the entrance.
  extrude(out, 'trim', rect(-DECK_X, DECK_X, 35.2, DECK_Z), DECK - 0.75, DECK, stone, {
    bottom: true,
  });
  const F = facade([-NOTCH, 35.4], [1, 0]);
  fbox(out, 'glass', F, 0.5, 2 * NOTCH - 0.5, DECK, 8.75, -0.1, 0.05, glass);
  for (const x of COLUMNS) {
    if (d) column(out, x, 47.2, 0.28, DECK - 0.05, 8.8, d === 1 ? 4 : d.round);
    else extrude(out, 'trim', rect(x - 0.3, x + 0.3, 46.9, 47.5), DECK, 8.8, white, { top: false });
    extrude(out, 'trim', rect(x - 0.35, x + 0.35, 46.9, 47.6), BASE, DECK - 0.7, stone, {
      top: false,
    });
  }
  const steps = d && d !== 1 ? d.steps : 5;
  const run = 7.2;
  for (const side of [-1, 1]) {
    const x = (t) => side * (DECK_X + run * t);
    const [zA, zB] = [44, 48.4];
    const S = side > 0 ? facade([DECK_X, zB], [1, 0]) : facade([-DECK_X - run, zB], [1, 0]);
    const u = (t) => (side > 0 ? t * run : run - t * run);
    for (let k = 0; k < steps; k++) {
      const [a, b] = [u(k / steps), u((k + 1) / steps)];
      const top = DECK - (DECK * (k + 1)) / (steps + 1);
      // The flight is a slab: open below its upper half.
      const low = Math.max(BASE, k / steps < 0.72 ? top - 0.75 : BASE);
      fbox(out, 'trim', S, Math.min(a, b), Math.max(a, b), low, top, zA - zB, 0, stone, {
        bottom: true,
      });
    }
    if (d && d !== 1)
      for (const z of [zA + 0.1, zB - 0.1]) railing(out, d, [x(0), DECK, z], [x(1), 0.15, z]);
  }
  if (!d || d === 1) return;
  railing(out, d, [-DECK_X + 0.1, DECK, DECK_Z - 0.1], [DECK_X - 0.1, DECK, DECK_Z - 0.1]);
  for (const s of [-1, 1])
    railing(out, d, [s * (DECK_X - 0.1), DECK, 37.1], [s * (DECK_X - 0.1), DECK, 44]);
  const w = 2 * NOTCH;
  for (const v of [0, w])
    fbox(
      out,
      'trim',
      F,
      Math.max(0.02, v - 0.7),
      Math.min(w - 0.02, v + 0.7),
      DECK,
      8.75,
      -0.1,
      0.5,
      creamShade,
    );
  for (let k = 1; k < 9; k++)
    fbox(
      out,
      'rail',
      F,
      (w * k) / 9 - (k % 3 ? 0.06 : 0.3),
      (w * k) / 9 + (k % 3 ? 0.06 : 0.3),
      DECK,
      8.75,
      -0.1,
      k % 3 ? 0.16 : 0.4,
      k % 3 ? creamShade : stone,
    );
  fbox(out, 'rail', F, 0.7, w - 0.7, 5.9, 6.1, -0.1, 0.13, creamShade);
  // Lamps in the canopy's underside.
  if (d.mullions)
    for (const x of [-5.45, 0, 5.45])
      for (const z of [41, 44.6, 49.3])
        quad4(
          out,
          'glass',
          [x - 0.6, 8.7, z - 0.25],
          [x + 0.6, 8.7, z - 0.25],
          [x + 0.6, 8.7, z + 0.25],
          [x - 0.6, 8.7, z + 0.25],
          hole,
        );
  extrude(out, 'trim', rect(-10.1, 10.1, Z1, 51.05), 8.72, 8.76, soffit, {
    bottom: true,
    top: false,
  });
}

function build(out, d) {
  podium(out, d);
  block(out, d);
  entrance(out, d);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
// The entrance front gets finer screens and fins than the walls that no photograph shows.
export const buildMaster = outward(
  (out) =>
    build(out, {
      fin: [0.62, 1.2],
      window: 3.6,
      holes: [8, 14],
      plain: [6, 9],
      round: 12,
      bars: 0.4,
      steps: 18,
      mullions: true,
    }),
  { maxTriangles: 16000 },
);
