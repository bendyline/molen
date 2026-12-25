import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4 as drawQuad, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  pavement: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.42 },
};
const concrete = rgb('d6d1c0'),
  shellTop = rgb('cfcab9'),
  soffit = rgb('9a968a'),
  cream = rgb('e2dcc4'),
  dim = rgb('a8a496'),
  pane = rgb('5d706c'),
  paneLight = rgb('8b9d96'),
  paneBlue = rgb('33508a'),
  frame = rgb('c9cac2'),
  mural = rgb('3c4433'),
  muralFigure = rgb('c8b67c'),
  earth = rgb('a5744f'),
  bench = rgb('6f695e'),
  pitWall = rgb('8f897a');

const quad4 = drawQuad;

/** Block of way 696681410 in model axes: 60.5 by 8.4 m, seven bays, 6.39 m high. */
const X0 = -25.75,
  X1 = 34.7,
  FRONT = -5,
  REAR = -13.4,
  TOP = 6.39,
  BAYS = 7;
const bay = (i) => X0 + ((X1 - X0) * i) / BAYS;
const SOFFIT = 2.4,
  SILL = 4,
  HEAD = 5.35;

/** Upper floor: long openings whose upper corners are quarter ellipses. */
function upperFace(out, z, dir, tier) {
  // Faces are listed for the front; the rear is their mirror image, so its corners run backwards.
  const quad4 = (o, slot, a, b, c, d, tint) =>
    dir > 0 ? drawQuad(o, slot, a, b, c, d, tint) : drawQuad(o, slot, d, c, b, a, tint);
  const q = (slot, x0, y0, x1, y1, y2, y3, depth, tint) =>
    // Corners in order: lower left, lower right, upper right, upper left.
    quad4(
      out,
      slot,
      [x0, y0, z + depth * dir],
      [x1, y1, z + depth * dir],
      [x1, y2, z + depth * dir],
      [x0, y3, z + depth * dir],
      tint,
    );
  for (let i = 0; i < BAYS; i++) {
    const a = bay(i) + 0.24,
      b = bay(i + 1) - 0.24;
    const steps = [1, 3, 7][tier],
      r = 1.55;
    const xs = [a];
    for (let k = 1; k <= steps; k++) xs.push(a + r * (1 - Math.cos((Math.PI / 2) * (k / steps))));
    for (let k = steps; k >= 0; k--) xs.push(b - r * (1 - Math.cos((Math.PI / 2) * (k / steps))));
    const head = (x) => {
      const d = Math.min(x - a, b - x);
      if (d >= r) return HEAD;
      const t = (r - d) / r;
      return SILL + (HEAD - SILL) * Math.sqrt(Math.max(0, 1 - t * t));
    };
    for (let k = 1; k < xs.length; k++) {
      const x0 = xs[k - 1],
        x1 = xs[k],
        y0 = head(x0),
        y1 = head(x1);
      q('wall', x0, y0, x1, y1, TOP, TOP, 0, concrete);
      if (tier > 0)
        quad4(
          out,
          'trim',
          [x0, y0, z - 0.4 * dir],
          [x1, y1, z - 0.4 * dir],
          [x1, y1, z],
          [x0, y0, z],
          dim,
        );
    }
    for (const [x0, x1] of [
      [bay(i), a],
      [b, bay(i + 1)],
    ])
      q('wall', x0, SILL, x1, SILL, TOP, TOP, 0, concrete);
    q('glass', a, SILL, b, SILL, HEAD, HEAD, -0.4, pane);
    if (tier > 0)
      quad4(
        out,
        'trim',
        [a, SILL, z],
        [b, SILL, z],
        [b, SILL, z - 0.4 * dir],
        [a, SILL, z - 0.4 * dir],
        concrete,
      );
    if (tier === 0) continue;
    const panes = tier === 2 ? 9 : 4;
    for (let k = 1; k < panes; k++) {
      const x = a + ((b - a) * k) / panes;
      const w = tier === 2 ? 0.045 : 0.09;
      box(
        out,
        'trim',
        [x - w, SILL, Math.min(z - 0.4 * dir, z - 0.31 * dir)],
        [x + w, head(x), Math.max(z - 0.4 * dir, z - 0.31 * dir)],
        frame,
      );
    }
    if (tier === 2)
      for (const k of [2, 6]) {
        const x0 = a + ((b - a) * k) / panes + 0.06,
          x1 = a + ((b - a) * (k + 1)) / panes - 0.06;
        q('glass', x0, SILL + 0.05, x1, SILL + 0.05, HEAD - 0.05, HEAD - 0.05, -0.36, paneLight);
      }
  }
  q('wall', X0, SOFFIT, X1, SOFFIT, SILL, SILL, 0, cream);
}

function block(out, tier) {
  upperFace(out, FRONT, 1, tier);
  upperFace(out, REAR, -1, tier);
  const y = [
    [X0, FRONT],
    [X0, REAR],
    [X1, REAR],
    [X1, FRONT],
  ];
  for (const [i, j] of [
    [0, 1],
    [2, 3],
  ])
    quad4(
      out,
      'wall',
      [y[j][0], SOFFIT, y[j][1]],
      [y[i][0], SOFFIT, y[i][1]],
      [y[i][0], TOP, y[i][1]],
      [y[j][0], TOP, y[j][1]],
      concrete,
    );
  quad4(out, 'shell', ...y.map(([x, z]) => [x, TOP, z]).reverse(), shellTop);
  quad4(out, 'trim', ...y.map(([x, z]) => [x, SOFFIT, z]), soffit);
  // Floor plate, deep enough for the slope of the lot.
  box(out, 'pavement', [X0, -3.2, REAR], [X1, 0.08, FRONT], dim);
  for (let i = 0; i <= BAYS; i++) {
    const x = Math.min(X1 - 0.3, Math.max(X0 + 0.3, bay(i)));
    for (const z of [FRONT - 0.36, REAR + 0.36])
      box(out, 'trim', [x - 0.27, 0.08, z - 0.3], [x + 0.27, SOFFIT, z + 0.3], concrete);
  }
  // Rooms between the pilotis. The bays at the passage and at 17.5 to 26 m stay open.
  box(out, 'wall', [X0 + 0.7, 0.08, REAR + 0.7], [bay(2) - 0.3, SOFFIT, FRONT - 0.95], cream);
  box(out, 'wall', [bay(6) + 0.3, 0.08, REAR + 0.7], [X1 - 0.7, SOFFIT, FRONT - 0.95], cream);
  for (const [a, b, tint] of [
    [bay(2) + 0.3, 5.1, pane],
    [10.7, bay(5) - 0.3, paneBlue],
  ]) {
    box(out, 'glass', [a, 0.08, REAR + 1.2], [b, SOFFIT, FRONT - 1.2], tint);
    if (tier === 0) continue;
    const n = Math.round((b - a) / (tier === 2 ? 1.05 : 2.4));
    for (let k = 0; k <= n; k++) {
      const x = a + ((b - a) * k) / n;
      for (const [z0, z1] of [
        [FRONT - 1.2, FRONT - 1.11],
        [REAR + 1.11, REAR + 1.2],
      ])
        box(out, 'trim', [x - 0.045, 0.08, z0], [x + 0.045, SOFFIT, z1], frame);
    }
  }
  // Round water tank on the roof.
  const sides = [8, 12, 20][tier],
    ring = (r, h) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (2 * Math.PI * i) / sides;
        return [-4.5 + r * Math.cos(a), h, -9.4 + r * Math.sin(a)];
      });
  const low = ring(0.78, TOP - 0.05),
    high = ring(0.78, 9.7);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, 'wall', low[i], high[i], high[j], low[j], concrete);
    tri(out, 'wall', [-4.5, 9.7, -9.4], high[j], high[i], concrete);
  }
}

const bezier = (p, t) => {
  const s = 1 - t,
    k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return [0, 1].map((c) => k.reduce((sum, w, i) => sum + w * p[i][c], 0));
};

/** One wave: from the head of a pier or wall up over a crest and in a long sweep to the ground. */
function wave(out, { curve, z0, z1, flare = 0, thick = 0.34 }, tier) {
  const n = [6, 12, 26][tier];
  const at = (k) => {
    const t = k / n,
      [x, y] = bezier(curve, t),
      [u, v] = bezier(curve, Math.min(1, t + 0.01)),
      [a, b] = bezier(curve, Math.max(0, t - 0.01));
    const l = Math.hypot(u - a, v - b),
      dir = u > a ? 1 : -1;
    const nx = (-(v - b) / l) * dir,
      ny = ((u - a) / l) * dir;
    const w = flare * t;
    return {
      top: [x, y],
      low: [x - nx * thick, y - ny * thick],
      z0: z0 - w * 0.5,
      z1: z1 + w * 0.5,
    };
  };
  for (let k = 0; k < n; k++) {
    const p = at(k),
      q = at(k + 1);
    const P = (s, side, z) => [s[side][0], s[side][1], s[z]];
    quad4(out, 'shell', P(p, 'top', 'z0'), P(p, 'top', 'z1'), P(q, 'top', 'z1'), P(q, 'top', 'z0'), shellTop);
    quad4(out, 'shell', P(p, 'low', 'z1'), P(p, 'low', 'z0'), P(q, 'low', 'z0'), P(q, 'low', 'z1'), soffit);
    for (const z of ['z0', 'z1'])
      quad4(out, 'trim', P(p, 'low', z), P(q, 'low', z), P(q, 'top', z), P(p, 'top', z), concrete);
  }
  const a = at(0);
  quad4(
    out,
    'trim',
    [a.low[0], a.low[1], a.z0],
    [a.low[0], a.low[1], a.z1],
    [a.top[0], a.top[1], a.z1],
    [a.top[0], a.top[1], a.z0],
    concrete,
  );
}

function shells(out, tier) {
  // Over the stage: springs from the stage wall and comes down behind the last row.
  wave(
    out,
    {
      curve: [
        [-3, 2.85],
        [-5.4, 5.05],
        [-12.4, 5.35],
        [-23.2, -1.2],
      ],
      z0: 5.4,
      z1: 13.1,
    },
    tier,
  );
  // Over the front walk.
  wave(
    out,
    {
      curve: [
        [4.7, 2.75],
        [6.7, 4.8],
        [10.8, 5.7],
        [19.3, -2],
      ],
      z0: 7.4,
      z1: 11.5,
      thick: 0.3,
    },
    tier,
  );
  // Over the walk to the entrance.
  wave(
    out,
    {
      curve: [
        [12.4, 2.8],
        [15.2, 4.85],
        [22.5, 6],
        [35, -2.9],
      ],
      z0: 2.6,
      z1: 7.1,
      thick: 0.3,
    },
    tier,
  );
  // Raised light trough on the lower sweep of the stage shell.
  if (tier > 0) {
    const q = [
      [-14.2, 3.62],
      [-19.6, 1.05],
    ];
    for (const [z0, z1] of [
      [8.9, 9.06],
      [10.44, 10.6],
    ])
      for (const s of [0, 1]) {
        const z = s ? z1 : z0;
        quad4(
          out,
          'trim',
          [q[0][0], q[0][1] - 0.4, z],
          [q[1][0], q[1][1] - 0.4, z],
          [q[1][0], q[1][1] + 0.42, z],
          [q[0][0], q[0][1] + 0.12, z],
          concrete,
        );
      }
    for (const [z0, z1] of [
      [8.9, 9.06],
      [10.44, 10.6],
    ])
      quad4(
        out,
        'trim',
        [q[0][0], q[0][1] + 0.12, z0],
        [q[0][0], q[0][1] + 0.12, z1],
        [q[1][0], q[1][1] + 0.42, z1],
        [q[1][0], q[1][1] + 0.42, z0],
        concrete,
      );
  }
  // Stage wall with its mural, the flat canopy and the piers.
  box(out, 'wall', [-3.02, -2.7, 5.4], [-2.62, 2.8, 13.1], concrete);
  box(out, 'glass', [-3.09, -1.5, 5.75], [-3.02, 2.35, 12.75], mural);
  if (tier > 0) {
    box(out, 'glass', [-3.13, -1.2, 8.3], [-3.09, 0.9, 10.2], muralFigure);
    box(out, 'glass', [-3.13, 0.9, 9], [-3.09, 1.7, 9.8], muralFigure);
  }
  box(out, 'shell', [-2.62, 2.5, 7.4], [4.7, 2.8, 11.5], shellTop);
  // Flat roof that ties the two smaller waves to the block over the passage.
  box(out, 'shell', [4.95, 2.46, FRONT + 0.03], [12.4, 2.76, 7.1], shellTop);
  box(out, 'wall', [-2.62, -1.2, 7.4], [1.2, 2.5, 7.7], concrete);
  for (const [x, z] of [
    [4.72, 7.62],
    [4.72, 11.28],
    [12.42, 2.82],
    [12.42, 6.88],
  ])
    box(out, 'trim', [x - 0.22, -2.2, z - 0.22], [x + 0.22, 2.78, z + 0.22], concrete);
}

/** Low wall around the theatre: the lawn stands up to 0.35 m higher on this side in open terrain. */
const CURB = 0.4;
/** Sunken fan of the open-air theatre: ground level at the back row, 2.2 m down at the stage. */
export const pit = [
  [-3.02, 5.6],
  [-22, -2.4],
  [-22, 21.9],
  [-3.02, 13],
];
function theatre(out, tier) {
  const side = (x, far) => {
    const t = (x + 3.02) / -18.98;
    return far ? 5.6 - 8 * t : 13 + 8.9 * t;
  };
  const depth = (x) => (x > -7 ? -2.2 : -2.2 + (2.25 * (-7 - x)) / 15);
  const stops = [-3.02, -7, -22];
  for (let k = 1; k < stops.length; k++) {
    const a = stops[k - 1],
      b = stops[k];
    quad4(
      out,
      'pavement',
      [a, depth(a), side(a, true)],
      [b, depth(b), side(b, true)],
      [b, depth(b), side(b, false)],
      [a, depth(a), side(a, false)],
      earth,
    );
    for (const far of [true, false]) {
      const s = far ? -1 : 1;
      const P = (x, y, d) => [x, y, side(x, far) + d * s];
      quad4(out, 'pavement', P(a, depth(a), 0), P(b, depth(b), 0), P(b, CURB, 0), P(a, CURB, 0), pitWall);
      quad4(out, 'pavement', P(a, CURB, 0), P(b, CURB, 0), P(b, CURB, 0.26), P(a, CURB, 0.26), concrete);
      quad4(out, 'pavement', P(a, CURB, 0.26), P(b, CURB, 0.26), P(b, -1, 0.26), P(a, -1, 0.26), concrete);
    }
  }
  box(out, 'pavement', [-6.2, -2.3, side(-6.2, true)], [-3.02, -1.5, side(-6.2, false) - 2.6], pitWall);
  box(out, 'pavement', [-22.26, -1, -2.7], [-21.98, CURB, 22.2], concrete);
  const rows = [2, 5, 9][tier];
  for (let k = 0; k < rows; k++) {
    const x = -8.4 - (11.6 * k) / Math.max(1, rows - 1),
      y = depth(x);
    box(
      out,
      'trim',
      [x - 0.22, tier === 2 ? y + 0.34 : y - 0.05, side(x, true) + 0.7],
      [x + 0.22, y + 0.46, side(x, false) - 0.7],
      bench,
    );
    if (tier === 2)
      for (const t of [0.12, 0.5, 0.88]) {
        const z = side(x, true) + (side(x, false) - side(x, true)) * t;
        box(out, 'trim', [x - 0.18, y - 0.1, z - 0.14], [x + 0.18, y + 0.35, z + 0.14], pitWall);
      }
  }
}

function build(out, tier) {
  block(out, tier);
  shells(out, tier);
  theatre(out, tier);
}
const over = { over: ['trim', 'wall', 'roof'] };
export const buildMaster = layered(
  outward((out) => build(out, 2)),
  over,
);
export const buildDistrict = layered(
  outward((out) => build(out, 1)),
  over,
);
export const buildSkyline = layered(
  outward((out) => build(out, 0)),
  over,
);
