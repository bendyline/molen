import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  bronze: { slot: 'door', localRef: 'palette:#8d733b', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#33444a', roughness: 0.38 },
};
const yellow = rgb('d9b765');
const yellowShade = rgb('b3934d');
const white = rgb('ebe8de');
const granite = rgb('8c8d8b');
const paving = rgb('a99f93');
const redGranite = rgb('8f5f54');
const green = rgb('2f7052');
const greenDark = rgb('245a42');
const bronze = rgb('8d733b');
const gold = rgb('b8974f');
const pale = rgb('d8c793');
const glass = rgb('33444a');
const grey = rgb('9b9c9a');
const brown = rgb('7d4a40');
const flag = rgb('28a3b4');

/** Terrace level, and the front plane of the portico. */
const F = 1.6;
const FRONT = 60.6;
const BURIED = -3.35;
/** Six piers and the five bays between them, read from the 2022 front view. */
const PIERS = [-11.17, -6.7, -2.23, 2.23, 6.7, 11.17];
const BAYS = [-8.94, -4.47, 0, 4.47, 8.94];

// Plan rings run front left, front right, rear right, rear left, so their sides look out.
const main = [
  [-25.95, 53.6],
  [25.95, 53.6],
  [25.95, 51.24],
  [26.86, 51.24],
  [26.86, 38.27],
  [25.92, 38.27],
  [25.92, -30],
  [-25.9, -30.05],
  [-25.92, 39.07],
  [-26.93, 39.1],
  [-26.93, 50.95],
  [-25.95, 50.95],
];
const front = [
  [-17.5, FRONT],
  [17.5, FRONT],
  [17.5, 53.7],
  [19.4, 53.7],
  [19.4, 47.5],
  [-19.4, 47.5],
  [-19.4, 53.7],
  [-17.5, 53.7],
];
const stage = [
  [-17.9, 13.8],
  [-12.33, 13.8],
  [-12.33, 10.7],
  [12.18, 10.7],
  [12.18, 14.08],
  [17.78, 14.08],
  [17.88, -12.6],
  [-17.6, -12.8],
];
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const stageRear = rect(-17.35, -30.05, 17.95, -12.7);
const rearEast = [
  [16.45, -42.2],
  [41.7, -41.95],
  [41.83, -55.88],
  [16.55, -56.18],
];
const rearWest = [
  [-42.5, -42.87],
  [-17.22, -42.56],
  [-17.08, -56.5],
  [-42.3, -56.8],
];
const rearMiddle = [
  [-17.2, -45.5],
  [16.46, -45.1],
  [16.57, -56.15],
  [-17.08, -56.46],
];
const court = [
  [-13.3, -39.78],
  [12.12, -39.37],
  [12.1, -45.15],
  [-13.2, -45.45],
];
const westBridge = [
  [-17.26, -30.03],
  [-13.43, -30.02],
  [-13.18, -45.45],
  [-17.2, -45.5],
];
const eastBridge = [
  [12.15, -29.95],
  [16.49, -29.92],
  [16.46, -45.1],
  [12.09, -45.15],
];

/** The ring with every side moved out by `d`. */
function grow(ring, d) {
  const lines = ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const l = Math.hypot(u - x, v - z);
    const n = [-(v - z) / l, (u - x) / l];
    return { n, h: n[0] * x + n[1] * z + d };
  });
  return ring.map((_, i) => {
    const a = lines[(i + ring.length - 1) % ring.length];
    const b = lines[i];
    const det = a.n[0] * b.n[1] - a.n[1] * b.n[0];
    return [(a.h * b.n[1] - b.h * a.n[1]) / det, (a.n[0] * b.h - b.n[0] * a.h) / det];
  });
}
function cap(out, ring, y, slot, tint, down = false) {
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => ring[index]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points.map(([x, z]) => [x, y, z]),
      [0, down ? -1 : 1, 0],
      points,
      tint,
    );
  }
}
/** A moulding round a ring: levels are [height, distance out]. */
function band(out, slot, ring, levels, tint) {
  loft(
    out,
    slot,
    levels.map(([y, d]) => (d ? grow(ring, d) : ring).map(([x, z]) => [x, y, z])),
    tint,
    { cap: false },
  );
}
function mass(out, ring, low, high, slot, tint, { top = true, bottom = false } = {}) {
  band(
    out,
    slot,
    ring,
    [
      [low, 0],
      [high, 0],
    ],
    tint,
  );
  if (top) cap(out, ring, high, slot, tint);
  if (bottom) cap(out, ring, low, slot, tint, true);
}
/** A flat hipped roof on a ring of four corners. */
function hip(out, ring, y, rise, inset, eave = 0.45) {
  const base = grow(ring, eave);
  loft(
    out,
    'roof',
    [base.map(([x, z]) => [x, y, z]), grow(ring, -inset).map(([x, z]) => [x, y + rise, z])],
    green,
  );
}

/** A wall plane: `u` runs to the right along it for someone who faces it, `d` comes out of it. */
const plane = (x, z, ux, uz) => ({
  at: (u, y, d) => [x + ux * u - uz * d, y, z + uz * u + ux * d],
  n: [-uz, 0, ux],
  u: [ux, 0, uz],
});
const minus = (v) => v.map((n) => -n);
/** A raised panel on a wall plane; without `sides` only its face. */
function panel(out, slot, on, [u0, u1], [y0, y1], d, tint, sides = d >= 0.1) {
  const p = (u, y, e) => on.at(u, y, e);
  quad(out, slot, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], on.n, tint);
  if (!sides) return;
  quad(out, slot, [p(u0, y0, 0), p(u0, y0, d), p(u0, y1, d), p(u0, y1, 0)], minus(on.u), tint);
  quad(out, slot, [p(u1, y0, d), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, d)], on.u, tint);
  quad(out, slot, [p(u0, y1, d), p(u1, y1, d), p(u1, y1, 0), p(u0, y1, 0)], [0, 1, 0], tint);
  quad(out, slot, [p(u0, y0, 0), p(u1, y0, 0), p(u1, y0, d), p(u0, y0, d)], [0, -1, 0], tint);
}
const about = (c, w) => [c - w / 2, c + w / 2];
/** A pane or surround with an arched head. */
function archPanel(out, slot, on, c, w, [y0, y1], d, tint, steps, point = 0) {
  const r = w / 2;
  const spring = y1 - r - point;
  const outline = [
    [c - r, y0],
    [c + r, y0],
  ];
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps;
    outline.push([c + r * Math.cos(a), spring + (r + point) * Math.sin(a)]);
  }
  const points = outline.map(([u, y]) => on.at(u, y, d));
  out.addConvexPolygon(slot, 'palette:#ffffff', points, on.n, (p) => [p[0] + p[2], p[1]], tint);
}

const portico = plane(0, FRONT, 1, 0);
const loggia = plane(0, 56.2, 1, 0);

function porticoBlock(out, tier) {
  mass(out, front, BURIED, F + 6.6, 'wall', yellow);
  for (const s of [-1, 1])
    box(
      out,
      'wall',
      [Math.min(s * 11.9, s * 17.5), F + 6.6, 53],
      [Math.max(s * 11.9, s * 17.5), F + 16.1, FRONT],
      yellow,
    );
  box(out, 'wall', [-11.9, F + 6.6, 53], [11.9, F + 16.1, 56.2], yellow);
  mass(out, front, F + 16.1, F + 18.9, 'wall', yellow, { top: false });
  cap(out, front, F + 16.1, 'trim', white, true);

  for (const [i, x] of PIERS.entries()) {
    const end = i === 0 || i === 5;
    box(out, 'trim', [x - 0.73, F + 6.6, FRONT - 1.35], [x + 0.73, F + 15.1, FRONT + 0.12], white);
    if (tier)
      box(
        out,
        'bronze',
        [x - 0.86, F + 15.1, FRONT - 1.48],
        [x + 0.86, F + 16.1, FRONT + 0.25],
        bronze,
      );
    else panel(out, 'bronze', portico, about(x, 1.5), [F + 15.1, F + 16.1], 0.18, bronze, false);
    panel(out, 'trim', portico, about(x, 1.7), [F + 1.4, F + 6.6], 0.15, white, tier > 0);
    if (tier > 1) {
      box(
        out,
        'trim',
        [x - 0.86, F + 6.6, FRONT - 1.48],
        [x + 0.86, F + 7.25, FRONT + 0.25],
        white,
      );
      box(
        out,
        'bronze',
        [x - 0.79, F + 7.55, FRONT - 1.41],
        [x + 0.79, F + 7.75, FRONT + 0.18],
        bronze,
      );
      if (!end) {
        panel(out, 'trim', loggia, about(x, 1.1), [F + 6.6, F + 14.2], 0.3, white);
        panel(out, 'bronze', loggia, about(x, 1.24), [F + 14.2, F + 14.9], 0.36, bronze);
      }
    }
  }
  for (const x of BAYS) {
    // The arched, ornamented surround with its two windows, then the balustrade and the door.
    if (tier > 1) archPanel(out, 'trim', loggia, x, 2.75, [F + 6.7, F + 14.95], 0.05, white, 8, 0.5);
    if (tier)
      archPanel(
        out,
        'bronze',
        loggia,
        x,
        2.35,
        [F + 6.7, F + 14.7],
        tier > 1 ? 0.09 : 0.06,
        pale,
        tier > 1 ? 8 : 4,
        0.5,
      );
    panel(out, 'glass', loggia, about(x, 1.45), [F + 7.1, F + 9.7], 0.13, glass, tier > 1);
    if (tier > 1) archPanel(out, 'glass', loggia, x, 1.45, [F + 11.5, F + 13.4], 0.13, glass, 6);
    else panel(out, 'glass', loggia, about(x, 1.45), [F + 11.5, F + 13.3], 0.13, glass, false);
    if (tier)
      box(out, 'trim', [x - 1.5, F + 6.6, FRONT - 0.65], [x + 1.5, F + 7.55, FRONT - 0.4], white);
    if (tier > 1)
      for (const c of [-0.9, 0, 0.9])
        panel(
          out,
          'bronze',
          plane(x + c, FRONT - 0.4, 1, 0),
          about(0, 0.62),
          [F + 6.85, F + 7.35],
          0.04,
          gold,
          false,
        );
    panel(out, 'trim', portico, about(x, 2.35), [F, F + 3.75], 0.2, white, tier > 1);
    panel(out, 'glass', portico, about(x, 1.55), [F, F + 2.75], 0.26, glass, tier > 1);
  }
  // Solid end bays with their framed blind panel.
  for (const s of [-1, 1]) {
    const c = s * 14.7;
    if (tier) {
      for (const e of [-1.68, 1.68]) {
        panel(out, 'trim', portico, about(c + e, 0.95), [F + 6.8, F + 14.2], 0.3, white);
        if (tier > 1)
          panel(out, 'trim', portico, about(c + e, 1.3), [F + 6.75, F + 7.7], 0.42, white);
      }
      panel(out, 'trim', portico, about(c, 4.7), [F + 14.2, F + 15.2], 0.42, white);
    }
    if (tier > 1) {
      panel(out, 'bronze', portico, about(c, 4.3), [F + 14.3, F + 14.62], 0.47, bronze, false);
      panel(out, 'bronze', portico, about(c, 1.7), [F + 6.95, F + 7.4], 0.08, bronze, false);
      for (const e of [-0.92, 0.92])
        panel(out, 'trim', portico, about(c + e, 0.24), [F + 7.9, F + 13.7], 0.12, white);
      for (const y of [7.9, 13.46])
        panel(out, 'trim', portico, about(c, 1.6), [F + y, F + y + 0.24], 0.12, white);
    }
    panel(out, 'trim', portico, about(s * 14.6, 5.8), [F + 17.2, F + 18.9], 0.06, white, false);
    if (tier)
      panel(out, 'bronze', portico, about(c, 2.9), [F + 17.5, F + 18.6], 0.11, bronze, false);
    const flank = plane(s * 17.5, 57.15, 0, -s);
    panel(out, 'trim', flank, [-3.45, 3.45], [F + 16.15, F + 17.2], 0.12, white, false);
  }
  panel(out, 'bronze', portico, [-17.62, 17.62], [F + 16.1, F + 17.2], 0.16, bronze, tier > 0);
  panel(out, 'bronze', portico, [-11.7, 11.7], [F + 17.2, F + 18.9], 0.1, bronze, false);
  if (tier > 1)
    // The relief of dancers and riders, as a run of raised figures of changing height.
    for (let i = 0; i < 34; i++) {
      const x = -11.2 + (22.4 * (i + 0.5)) / 34;
      const tall = [1.25, 0.95, 1.35, 0.8, 1.15][(i * 3) % 5];
      const wide = [0.34, 0.46, 0.3, 0.5][(i * 5) % 4];
      panel(out, 'bronze', portico, about(x, wide), [F + 17.3, F + 17.3 + tall], 0.17, gold);
    }

  band(
    out,
    'trim',
    front,
    tier
      ? [
          [F + 18.9, 0.12],
          [F + 19.45, 0.35],
          [F + 19.95, 0.5],
          [F + 20.35, 1.1],
          [F + 20.9, 1.25],
        ]
      : [
          [F + 18.9, 0.12],
          [F + 20.9, 1.25],
        ],
    white,
  );
  cap(out, grow(front, 1.25), F + 20.9, 'roof', greenDark);
  band(
    out,
    'roof',
    front,
    [
      [F + 20.9, 1.2],
      [F + 21.6, -0.5],
    ],
    green,
  );
  mass(out, grow(front, -0.5), F + 21.6, F + 22.05, 'trim', grey, { top: false });
  cap(out, grow(front, -0.5), F + 22.05, 'roof', green);
  cresting(out, tier);
}
/** The openwork crest of tulips on the portico roof; from afar a low pale rim. */
function cresting(out, tier) {
  const ring = grow(front, -0.7);
  if (tier < 2) {
    for (const [i, a] of ring.entries()) {
      if (i === 4) continue;
      const b = ring[(i + 1) % ring.length];
      box(
        out,
        'trim',
        [Math.min(a[0], b[0]) - 0.08, F + 22.05, Math.min(a[1], b[1]) - 0.08],
        [Math.max(a[0], b[0]) + 0.08, F + 23.1, Math.max(a[1], b[1]) + 0.08],
        white,
      );
    }
    return;
  }
  for (const [i, a] of ring.entries()) {
    if (i === 4) continue;
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(2, Math.round(length / 0.92));
    const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    for (let k = 0; k < count; k++) {
      const t = (length * (k + 0.5)) / count;
      const x = a[0] + along[0] * t;
      const z = a[1] + along[1] * t;
      for (const [w, y0, y1] of [
        [0.13, 22.05, 22.55],
        [0.34, 22.55, 23.35],
      ]) {
        const dx = Math.abs(along[0]) * w + Math.abs(along[1]) * 0.08;
        const dz = Math.abs(along[1]) * w + Math.abs(along[0]) * 0.08;
        box(out, 'trim', [x - dx, F + y0, z - dz], [x + dx, F + y1, z + dz], white);
      }
    }
  }
}

function forecourt(out, tier) {
  box(out, 'base', [-26.4, BURIED, 53.4], [26.4, F, 63.4], granite);
  box(out, 'base', [-17.6, BURIED, 60.4], [17.6, F + 0.05, 63.8], paving);
  const steps = tier ? 9 : 3;
  for (let i = 0; i < steps; i++) {
    const drop = (2.05 * (i + 1)) / steps;
    box(
      out,
      'base',
      [-17, -2.9, 63.6],
      [17, F - drop + 0.1, 63.8 + (3.2 * (i + 1)) / steps],
      redGranite,
    );
  }
  if (tier < 2) return;
  // The two clock lanterns on red granite pedestals beside the steps.
  for (const x of [-18.6, 18.6]) {
    const z = 62.2;
    box(out, 'base', [x - 1.1, F, z - 1.1], [x + 1.1, F + 0.5, z + 1.1], redGranite);
    box(out, 'base', [x - 0.75, F + 0.5, z - 0.75], [x + 0.75, F + 1.6, z + 0.75], redGranite);
    const ring = (y, r) => rect(x - r, z - r, x + r, z + r).map(([u, v]) => [u, y, v]);
    loft(out, 'trim', [ring(F + 1.6, 0.36), ring(F + 5.4, 0.17)], white);
    box(out, 'bronze', [x - 0.75, F + 5.4, z - 0.12], [x + 0.75, F + 5.62, z + 0.12], gold);
    box(out, 'bronze', [x - 0.12, F + 5.4, z - 0.75], [x + 0.12, F + 5.62, z + 0.75], gold);
    for (const [dx, dz] of [
      [0.75, 0],
      [-0.75, 0],
      [0, 0.75],
      [0, -0.75],
    ])
      box(
        out,
        'trim',
        [x + dx - 0.17, F + 5.6, z + dz - 0.17],
        [x + dx + 0.17, F + 6.2, z + dz + 0.17],
        white,
      );
    box(out, 'bronze', [x - 0.42, F + 5.62, z - 0.42], [x + 0.42, F + 6.55, z + 0.42], gold);
    panel(
      out,
      'trim',
      plane(x, z + 0.42, 1, 0),
      [-0.3, 0.3],
      [F + 5.8, F + 6.4],
      0.04,
      white,
      false,
    );
  }
  box(out, 'trim', [-0.07, F + 21.6, 52.93], [0.07, F + 28.6, 53.07], white);
  box(out, 'bronze', [0.07, F + 26.9, 52.97], [2.5, F + 28.4, 53.03], flag);
}

function flanks(out, tier) {
  for (const s of [-1, 1]) {
    const x = s < 0 ? -26.93 : 26.86;
    const corner = plane(x, 0, 0, -s);
    const u = (z) => -s * z;
    // The projecting corner bay: a broad pilaster, then a tall window between slender ones.
    for (const [z, w] of [
      [49.7, 1.9],
      [47.1, 0.8],
      [42.3, 0.8],
      [40.1, 0.8],
    ]) {
      if (!tier && w < 1) continue;
      panel(
        out,
        'trim',
        corner,
        about(u(z), w),
        [F + 6.75, F + 15.2],
        tier ? 0.24 : 0.08,
        white,
        tier > 0,
      );
      if (tier > 1)
        panel(out, 'trim', corner, about(u(z), w + 0.2), [F + 14.5, F + 15.2], 0.33, white);
    }
    panel(out, 'glass', corner, about(u(44.7), 3), [F + 7.9, F + 14.6], 0.08, glass, false);
    if (tier > 1) {
      for (const e of [-0.5, 0.5])
        panel(out, 'glass', corner, about(u(44.7) + e, 0.09), [F + 7.9, F + 14.6], 0.12, greenDark);
      for (let i = 1; i < 6; i++)
        panel(
          out,
          'glass',
          corner,
          about(u(44.7), 3),
          about(F + 7.9 + i * 1.117, 0.08),
          0.12,
          greenDark,
        );
    }
    // Eighteen bays: a pilaster between every two windows, three rows of windows.
    const side = plane(s < 0 ? -25.92 : 25.92, 0, 0, -s);
    const from = 38.2;
    const pitch = 68.1 / 18;
    if (!tier) {
      // From afar the rows read as dark strips cut by the white pilasters.
      const run = [u(from) - (s > 0 ? 0 : 68.1), u(from) + (s > 0 ? 68.1 : 0)];
      for (const [y0, y1] of [
        [2, 5],
        [7.3, 10.6],
        [11.9, 15.1],
      ])
        for (let i = 0; i < 18; i += 2)
          panel(
            out,
            'glass',
            side,
            about(run[0] + pitch * (i + 1), 2.6),
            [F + y0, F + y1],
            0.06,
            glass,
            false,
          );
      continue;
    }
    for (let i = 0; i < 18; i++) {
      const z = from - pitch * (i + 0.5);
      panel(
        out,
        'trim',
        side,
        about(u(from - pitch * (i + 1) + 0.4), 0.8),
        [F + 6.75, F + 15.2],
        0.25,
        white,
      );
      if (tier > 1)
        panel(
          out,
          'trim',
          side,
          about(u(from - pitch * (i + 1) + 0.4), 0.98),
          [F + 14.6, F + 15.2],
          0.32,
          white,
        );
      panel(out, 'glass', side, about(u(z), 1.4), [F + 11.9, F + 15.1], 0.07, glass, false);
      panel(out, 'glass', side, about(u(z), 1.4), [F + 7.3, F + 10.6], 0.12, glass, false);
      panel(out, 'glass', side, about(u(z), 1.5), [F + 2, F + 5], 0.09, glass, false);
      if (tier > 1) {
        panel(out, 'trim', side, about(u(z), 2), [F + 7.2, F + 10.85], 0.08, white, false);
        panel(out, 'trim', side, about(u(z), 2.2), [F + 10.85, F + 11.1], 0.24, white);
      }
    }
  }
}

function body(out, tier) {
  mass(out, main, BURIED, F + 16.1, 'wall', yellow, { top: false });
  band(
    out,
    'trim',
    main,
    tier
      ? [
          [F + 15.95, 0.06],
          [F + 16.45, 0.28],
          [F + 16.85, 0.4],
          [F + 17.05, 0.85],
          [F + 17.5, 0.95],
        ]
      : [
          [F + 15.95, 0.06],
          [F + 17.5, 0.95],
        ],
    white,
  );
  cap(out, grow(main, 0.95), F + 17.5, 'roof', greenDark);
  for (const ring of tier ? [main, front] : []) {
    band(
      out,
      'base',
      ring,
      [
        [BURIED, 0.12],
        [F + 1.4, 0.12],
        [F + 1.4, 0],
      ],
      granite,
    );
    band(
      out,
      'wall',
      ring,
      [
        [F + 6.45, 0],
        [F + 6.45, 0.2],
        [F + 6.75, 0.2],
        [F + 6.75, 0],
      ],
      yellowShade,
    );
    if (tier > 1)
      for (const y of [2.45, 3.4, 4.35, 5.3])
        band(
          out,
          'wall',
          ring,
          [
            [F + y, 0.045],
            [F + y + 0.09, 0.045],
          ],
          yellowShade,
        );
  }
  // The low metal roof climbs from the cornice to the foot of the stagehouse.
  loft(
    out,
    'roof',
    [
      rect(-26.2, -30.3, 26.2, 53.8).map(([x, z]) => [x, F + 17.5, z]),
      rect(-6, -29, 6, 46.5).map(([x, z]) => [x, F + 20.7, z]),
    ],
    green,
  );
  if (tier > 1)
    for (const x of [-26.55, 26.5]) {
      box(out, 'trim', [x - 0.05, F + 18.35, -30], [x + 0.05, F + 18.45, 52.6], white);
      for (let z = -30; z < 53; z += 3.3)
        box(out, 'trim', [x - 0.05, F + 17.5, z], [x + 0.05, F + 18.35, z + 0.1], white);
    }
}

function stagehouse(out, tier) {
  mass(out, stageRear, F + 17, F + 24.4, 'wall', yellow, { top: false });
  band(
    out,
    'trim',
    stageRear,
    [
      [F + 23.8, 0.04],
      [F + 24.4, 0.3],
    ],
    white,
  );
  hip(out, stageRear, F + 24.4, 1.2, 6);
  mass(out, stage, F + 17, F + 28, 'wall', yellow, { top: false });
  band(
    out,
    'trim',
    stage,
    [
      [F + 27.35, 0.08],
      [F + 27.95, 0.3],
    ],
    white,
  );
  cap(out, grow(stage, 0.5), F + 28.15, 'roof', green);
  cap(out, grow(stage, 0.5), F + 27.95, 'roof', green, true);
  band(
    out,
    'roof',
    stage,
    [
      [F + 27.95, 0.5],
      [F + 28.15, 0.5],
    ],
    green,
  );
  if (tier)
    for (const s of [-1, 1]) {
      panel(out, 'roof', plane(s * 17.83, 0.6, 0, -s), [-13.4, 13.4], [F + 23.8, F + 24.15], 0.22, green);
      panel(out, 'roof', plane(s * 15.05, 13.95, 1, 0), [-2.95, 2.95], [F + 23.8, F + 24.15], 0.22, green);
    }
  // The gable over the recessed middle, its white raking edge and the two roof slopes.
  const ridge = F + 31.4;
  const eave = F + 28.15;
  for (const [z, n] of [
    [10.7, 1],
    [-12.7, -1],
  ])
    out.addTriangle(
      'wall',
      'palette:#ffffff',
      n > 0
        ? [
            [-17.4, eave, z],
            [17.4, eave, z],
            [0, ridge - 0.1, z],
          ]
        : [
            [17.4, eave, z],
            [-17.4, eave, z],
            [0, ridge - 0.1, z],
          ],
      [0, 0, n],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      yellow,
    );
  for (const s of [-1, 1]) {
    const slope = (y, z0, z1, thick) => [
      [
        [s * 18.4, eave + y - 0.06, z1],
        [0, ridge + y, z1],
        [0, ridge + y, z0],
        [s * 18.4, eave + y - 0.06, z0],
      ],
      thick,
    ];
    const [top] = slope(0.3, -13.1, 11.6);
    const [under] = slope(0, -13.1, 11.6);
    const up = [s * 0.18, 0.98, 0];
    quad(out, 'roof', top, up, green);
    quad(out, 'roof', under, minus(up), green);
    quad(out, 'roof', [under[0], under[1], top[1], top[0]], [0, 0, 1], greenDark);
    quad(out, 'roof', [under[3], under[2], top[2], top[3]], [0, 0, -1], greenDark);
    quad(out, 'roof', [under[0], under[3], top[3], top[0]], [s, 0, 0], greenDark);
    if (tier) {
      const rake = [
        [s * 17.4, eave, 10.95],
        [0, ridge, 10.95],
        [0, ridge - 0.65, 10.95],
        [s * 14, eave, 10.95],
      ];
      quad(out, 'trim', rake, [0, 0, 1], white);
    }
  }
  // The tent-shaped smoke hatch on the ridge.
  const tent = (z) => [
    [-3.4, F + 30.9, z],
    [3.4, F + 30.9, z],
    [0, F + 33.3, z],
  ];
  const [a, b, c] = tent(9.4);
  const [e, f, g] = tent(-2.5);
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  out.addTriangle('roof', 'palette:#ffffff', [a, b, c], [0, 0, 1], uv, greenDark);
  out.addTriangle('roof', 'palette:#ffffff', [f, e, g], [0, 0, -1], uv, greenDark);
  quad(out, 'roof', [b, f, g, c], [0.58, 0.82, 0], green);
  quad(out, 'roof', [e, a, c, g], [-0.58, 0.82, 0], green);
}

/** Two rows of windows on the outer sides of a rear building, arched above. */
function rearWindows(out, ring, sides, rows, tier) {
  for (const i of sides) {
    const [x, z] = ring[i];
    const [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    const on = plane(x, z, (u - x) / length, (v - z) / length);
    const count = Math.max(1, Math.round((length - 1) / 3.6));
    for (let k = 0; k < count; k++) {
      const c = (length * (k + 0.5)) / count;
      for (const [j, [y0, y1]] of rows.entries()) {
        if (j && tier > 1) {
          archPanel(out, 'trim', on, c, 1.9, [y0 - 0.12, y1 + 0.25], 0.05, white, 6);
          archPanel(out, 'glass', on, c, 1.4, [y0, y1], 0.09, glass, 6);
        } else {
          if (tier > 1)
            panel(out, 'trim', on, about(c, 1.9), [y0 - 0.12, y1 + 0.25], 0.05, white, false);
          panel(out, 'glass', on, about(c, 1.4), [y0, y1], 0.09, glass, false);
        }
      }
    }
  }
}
function rear(out, tier) {
  for (const [ring, eave, rise, inset, sides] of [
    [rearEast, 13.2, 3, 6.3, [0, 1, 2]],
    [rearWest, 13.2, 3, 6.3, [0, 2, 3]],
    [rearMiddle, 10.6, 2, 4.9, [2]],
  ]) {
    mass(out, ring, BURIED, eave, 'wall', yellow, { top: false });
    band(
      out,
      'trim',
      ring,
      [
        [eave - 0.5, 0.05],
        [eave, 0.35],
      ],
      white,
    );
    hip(out, ring, eave, rise, inset);
    if (tier)
      rearWindows(
        out,
        ring,
        sides,
        eave > 12
          ? [
              [5.2, 7.5],
              [9.2, 11.8],
            ]
          : [
              [5, 6.9],
              [7.8, 9.7],
            ],
        tier,
      );
  }
  mass(out, court, BURIED, 6.5, 'wall', yellow, { top: false });
  cap(out, court, 6.5, 'roof', brown);
  // The covered links carry the upper corridors over the service drive.
  for (const ring of [westBridge, eastBridge]) {
    mass(out, ring, 6.6, 9.7, 'trim', grey, { top: false, bottom: true });
    hip(out, ring, 9.7, 0.55, 1.4, 0.12);
  }
}

function build(out, tier) {
  body(out, tier);
  porticoBlock(out, tier);
  forecourt(out, tier);
  flanks(out, tier);
  stagehouse(out, tier);
  rear(out, tier);
}
const made = (tier) =>
  layered(
    outward((out) => build(out, tier), tier ? {} : { maxTriangles: 1000, dropUnseen: true }),
    { over: ['base', 'wall', 'roof', 'trim', 'bronze', 'glass'], grade: BURIED },
  );
export const buildSkyline = made(0);
export const buildDistrict = made(1);
export const buildStreet = made(2);
export const buildCloseup = made(3);
