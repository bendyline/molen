/** Teatro Teresa Carreño: a leaning concrete stage house between two service towers, and stepped roof slabs. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { deck, rim, stairRuns } from './site-outline.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.87 },
  slab: { slot: 'trim', graph: 'concrete_panel', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.42, roughness: 0.67 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.39 },
};
export const foundationInset = 4.2;
const concrete = rgb('b0a897');
const pale = rgb('bdb6a6');
const block = rgb('958d7e');
const roofTint = rgb('c9c4b8');
const soffit = rgb('77716a');
const plaster = rgb('b89a82');
const paving = rgb('b3ada0');
const foundation = rgb('8d877c');
const glass = rgb('23282f');
const mullion = rgb('4a4d52');
const pipe = rgb('4e403c');
// Plaza level. Stage house, hall roof and service towers are symmetric about z = -5.
const D = 9.3;
const axis = -5;

/** Triangle or quad that looks toward a direction. */
function face(out, slot, points, tint, toward) {
  let p = points,
    n = normalFor(p[0], p[1], p[2]);
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = p.toReversed();
    n = normalFor(p[0], p[1], p[2]);
  }
  if (p.length === 4) return quad(out, slot, p, n, tint);
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}
/** Flat convex plate. */
function cap(out, slot, ring, y, tint, up = 1) {
  const p = ring.map(([x, z]) => [x, y, z]);
  for (let i = 1; i < p.length - 1; i++) face(out, slot, [p[0], p[i], p[i + 1]], tint, [0, up, 0]);
}
/** Walls between two rings with the same number of corners. Edges in skip stay open. */
function loft(out, slot, low, y, high, Y, tint, skip = []) {
  const n = low.length,
    cx = low.reduce((s, p) => s + p[0], 0) / n,
    cz = low.reduce((s, p) => s + p[1], 0) / n;
  for (let i = 0; i < n; i++) {
    if (skip.includes(i)) continue;
    const k = (i + 1) % n,
      [a, b, c, d] = [low[i], low[k], high[k], high[i]];
    face(
      out,
      slot,
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [c[0], Y, c[1]],
        [d[0], Y, d[1]],
      ],
      tint,
      [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz],
    );
  }
}
/** Moves every edge of a convex ring inward. */
function shrink(ring, by) {
  const n = ring.length,
    cx = ring.reduce((s, p) => s + p[0], 0) / n,
    cz = ring.reduce((s, p) => s + p[1], 0) / n;
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % n],
      h = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let u = [(b[1] - a[1]) / h, (a[0] - b[0]) / h];
    if (u[0] * (a[0] - cx) + u[1] * (a[1] - cz) < 0) u = [-u[0], -u[1]];
    return [...u, u[0] * a[0] + u[1] * a[1] - by];
  });
  return ring.map((_, i) => {
    const [a, b, c] = lines[(i + n - 1) % n],
      [d, e, f] = lines[i],
      det = a * e - b * d;
    return [(c * e - b * f) / det, (a * f - c * d) / det];
  });
}
/** A roof slab as the theatre has it everywhere: flat dark soffit, short lip, long sloped edge, pale top. */
function slope(out, ring, y, h, inset, tint = concrete, skip = []) {
  const top = shrink(ring, inset);
  cap(out, 'slab', ring, y, soffit, -1);
  loft(out, 'shell', ring, y, ring, y + 0.35, tint, skip);
  loft(out, 'shell', ring, y + 0.35, top, y + h, tint, skip);
  cap(out, 'roof', top, y + h, roofTint);
}
/** Column with a flared foot and head. */
function column(out, x, z, low, high, tier) {
  const ring = (r) => {
    const c = r * 0.45;
    const square = [
      [x + r, z + r],
      [x + r, z - r],
      [x - r, z - r],
      [x - r, z + r],
    ];
    if (tier < 2) return square;
    return [
      [x + r, z + r - c],
      [x + r, z - r + c],
      [x + r - c, z - r],
      [x - r + c, z - r],
      [x - r, z - r + c],
      [x - r, z + r - c],
      [x - r + c, z + r],
      [x + r - c, z + r],
    ];
  };
  const steps = tier
    ? [
        [low, 1.7],
        [low + 3, 0.95],
        [high - 2.6, 0.9],
        [high - 1.3, 1.15],
        [high, 2.1],
      ]
    : [
        [low, 1.1],
        [high, 1.1],
      ];
  for (let i = 1; i < steps.length; i++)
    loft(out, 'shell', ring(steps[i - 1][1]), steps[i - 1][0], ring(steps[i][1]), steps[i][0], pale);
}

function groundDeck(out) {
  for (let i = 0; i < rim.length; i++) {
    const k = (i + 1) % rim.length,
      [x, y, z] = rim[i],
      [X, Y, Z] = rim[k],
      A = deck.points[i],
      E = deck.points[k];
    const middle = [(x + X) / 2, 0, (z + Z) / 2];
    // The rim runs clockwise seen from above; its left side is outside.
    face(
      out,
      'footing',
      [[x, y - foundationInset, z], A, E, [X, Y - foundationInset, Z]],
      foundation,
      sideOf([x, z], [X, Z], middle),
    );
  }
  for (let i = 0; i < deck.surface.length; i += 3)
    face(out, 'slab', [deck.surface[i], deck.surface[i + 1], deck.surface[i + 2]], paving, [0, 1, 0]);
}
const area = rim.reduce((s, a, i) => {
  const b = rim[(i + 1) % rim.length];
  return s + a[0] * b[2] - b[0] * a[2];
}, 0);
const sideOf = (a, b) => {
  const s = Math.sign(area);
  return [s * (b[1] - a[1]), 0, -s * (b[0] - a[0])];
};

const stageFoot = [
  [47, -21.4],
  [47, 11.4],
  [22, 23.4],
  [16, 23.4],
  [16, -33.4],
  [22, -33.4],
];
// The head runs parallel to the foot along the side walls, so that each of them is one flat plane.
const stageHead = [
  [40, -19.65],
  [40, 9.65],
  [22.6, 18.002],
  [16, 20.8],
  [16, -30.8],
  [22.6, -28.002],
];
const stageTop = D + 38.5;
/** Stage house: three leaning walls with large panels of split block, closed toward the hall by a sloped roof. */
function stage(out, tier) {
  loft(out, 'shell', stageFoot, D, stageHead, stageTop, concrete);
  cap(out, 'roof', stageHead, stageTop, roofTint);
  if (tier)
    box(out, 'roof', [22, stageTop, -20], [36, stageTop + 0.9, 10], soffit);
  const at = (i, s, t, d) => {
    const [a, b, c, e] = [stageFoot[i], stageFoot[i + 1], stageHead[i + 1], stageHead[i]];
    const low = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    const high = [e[0] + (c[0] - e[0]) * s, e[1] + (c[1] - e[1]) * s];
    const n = sideNormal(a, b);
    return [
      low[0] + (high[0] - low[0]) * t + n[0] * d,
      D + 38.5 * t,
      low[1] + (high[1] - low[1]) * t + n[1] * d,
    ];
  };
  const panel = (i, corners, tint = block, d = 0.1) =>
    face(out, 'slab', corners.map(([s, t]) => at(i, s, t, d)), tint, [
      sideNormal(stageFoot[i], stageFoot[i + 1])[0],
      0,
      sideNormal(stageFoot[i], stageFoot[i + 1])[1],
    ]);
  // Back wall, then the two side walls, whose panels lean toward the shafts.
  panel(0, [
    [0.05, 0.02],
    [0.95, 0.02],
    [0.95, 0.83],
    [0.05, 0.83],
  ]);
  panel(1, [
    [0.04, 0.02],
    [0.5, 0.02],
    [0.8, 0.83],
    [0.04, 0.83],
  ]);
  const last = stageFoot.length - 1;
  const wrap = (corners) => {
    const [a, b, c, e] = [stageFoot[last], stageFoot[0], stageHead[0], stageHead[last]],
      n = sideNormal(a, b);
    const p = corners.map(([s, t]) => {
      const low = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      const high = [e[0] + (c[0] - e[0]) * s, e[1] + (c[1] - e[1]) * s];
      return [low[0] + (high[0] - low[0]) * t + n[0] * 0.1, D + 38.5 * t, low[1] + (high[1] - low[1]) * t + n[1] * 0.1];
    });
    face(out, 'slab', p, block, [n[0], 0, n[1]]);
  };
  wrap([
    [0.96, 0.02],
    [0.5, 0.02],
    [0.2, 0.83],
    [0.96, 0.83],
  ]);
}
function sideNormal(a, b) {
  const h = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[1] - a[1]) / h, (a[0] - b[0]) / h];
  return u[0] * ((a[0] + b[0]) / 2 - 25) + u[1] * ((a[1] + b[1]) / 2 - axis) < 0 ? [-u[0], -u[1]] : u;
}

/** Dark glazed stair, two brown pipes and a concrete shaft with a tall sloped head, on each side of the stage. */
function serviceTower(out, side, tier) {
  const z = (v) => axis + side * v;
  const slab = (x, X, y, Y, v, V, slot, tint) =>
    box(out, slot, [x, y, Math.min(z(v), z(V))], [X, Y, Math.max(z(v), z(V))], tint);
  slab(18.6, 22, D, D + 36.6, 25.6, 30, 'shell', pale);
  // Head: wider than the shaft, with a roof that falls toward the entrance.
  const plan = [
    [17.2, z(25)],
    [17.2, z(31)],
    [23, z(31)],
    [23, z(25)],
  ];
  const y0 = D + 36.6,
    topAt = (x) => (x < 20 ? D + 43 : D + 46);
  cap(out, 'slab', plan, y0, soffit, -1);
  const centre = [20.1, z(28)];
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % 4];
    face(
      out,
      'shell',
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], topAt(b[0]), b[1]],
        [a[0], topAt(a[0]), a[1]],
      ],
      concrete,
      [(a[0] + b[0]) / 2 - centre[0], 0, (a[1] + b[1]) / 2 - centre[1]],
    );
  });
  face(out, 'roof', plan.map(([x, w]) => [x, topAt(x), w]), roofTint, [0, 1, 0]);
  const n = [0, 6, 8, 10][tier];
  if (n)
    for (const x of [15.6, 17.4]) {
      const ring = Array.from({ length: n }, (_, i) => [
        x + 0.8 * Math.cos((2 * Math.PI * i) / n),
        z(28.4) + 0.8 * Math.sin((2 * Math.PI * i) / n),
      ]);
      loft(out, 'metal', ring, D, ring, D + 36.6, pipe);
    }
  const stair = [
    [6.4, z(25)],
    [6.4, z(28.6)],
    [8.6, z(31.4)],
    [12.2, z(31.4)],
    [14.6, z(29)],
    [14.6, z(25)],
  ];
  loft(out, 'glass', stair, D, stair, D + 32.6, glass, [5]);
  cap(out, 'roof', stair, D + 32.6, roofTint);
  if (tier > 1) {
    const bands = shrink(stair, -0.05);
    for (let y = D + 2.7; y < D + 32; y += tier > 2 ? 2.7 : 5.4)
      loft(out, 'metal', bands, y, bands, y + 0.14, mullion, [5]);
  }
}

const lobby = [
  [-37, 6.5],
  [-34, 25],
  [-26, 30],
  [-8, 31],
  [2, 31.5],
  [13, 23],
  [17, 10],
  [17, -5],
  [-29, -5],
];
// The park side follows its own mapped wall.
const parkLobby = [
  [-31.5, -7],
  [-32.6, -15.2],
  [-21.7, -25.3],
  [-8, -33.9],
  [4.7, -41.6],
  [13, -36],
  [17, -20],
  [17, -5],
  [-29, -5],
];
/** Lobbies behind stacked parapets. */
function lobbies(out, tier) {
  for (const ring of [lobby, parkLobby]) {
    const inner = shrink(ring, 2.6),
      hidden = [6, 7];
    for (const [low, high] of [
      [0, 2.8],
      [4.4, 7],
      [8.6, 11.4],
      [13, 16],
    ])
      loft(out, 'slab', inner, D + low, inner, D + high, low === 13 ? glass : plaster, hidden);
    for (const [i, y] of [2.8, 7, 11.4].entries()) {
      const edge = shrink(ring, i * 0.55),
        top = shrink(edge, 0.7);
      if (tier) cap(out, 'slab', edge, D + y, soffit, -1);
      loft(out, 'shell', edge, D + y, top, D + y + 1.6, concrete, hidden);
      cap(out, 'roof', top, D + y + 1.6, paving);
    }
    if (tier > 1) {
      // Dark openings behind the parapets.
      for (const y of [0, 4.4, 8.6])
        for (const i of [0, 1, 2, 3, 4]) {
          const [a, b] = [inner[i], inner[i + 1]];
          for (const s of [0.2, 0.62]) {
            const p = (t, h) => [a[0] + (b[0] - a[0]) * t, D + h, a[1] + (b[1] - a[1]) * t];
            const cx = inner.reduce((t, q) => t + q[0], 0) / inner.length,
              cz = inner.reduce((t, q) => t + q[1], 0) / inner.length;
            let u = [b[1] - a[1], a[0] - b[0]];
            if (u[0] * (a[0] - cx) + u[1] * (a[1] - cz) < 0) u = [-u[0], -u[1]];
            const h = Math.hypot(...u);
            const q = [p(s, y), p(s + 0.22, y), p(s + 0.22, y + 2.5), p(s, y + 2.5)].map((v) => [
              v[0] + (u[0] / h) * 0.07,
              v[1],
              v[2] + (u[1] / h) * 0.07,
            ]);
            face(out, 'glass', q, glass, [u[0], 0, u[1]]);
          }
        }
    }
  }
}

/** Main hall: a broad slab over the lobbies and the folded roof that climbs to the stage. */
function hall(out) {
  const ring = [
    [-32, -13],
    [-32, 3],
    [-20, 18],
    [4, 28.5],
    [18, 22],
    [18, -32],
    [4, -38.5],
    [-20, -28],
  ];
  slope(out, ring, D + 15.6, 7, 3, concrete, [4]);
  const y = D + 22.6;
  const [a, b, c, d] = [
    [-3, y - 0.1, 12],
    [-3, y - 0.1, -22],
    [16.2, stageTop - 0.05, -30],
    [16.2, stageTop - 0.05, 20],
  ];
  const e = [16.2, y - 0.1, 22.5],
    f = [16.2, y - 0.1, -32.5];
  face(out, 'roof', [a, b, c, d], roofTint, [-1, 1, 0]);
  face(out, 'shell', [a, e, d], pale, [-0.2, 0.2, 1]);
  face(out, 'shell', [b, f, c], pale, [-0.2, 0.2, -1]);
}

/** Three stepped roof slabs lead from the entrance stair to the hall. */
function canopies(out, tier) {
  const slabs = [
    [
      [
        [-27, 50],
        [-20, 47.5],
        [-6, 47.5],
        [1.5, 52],
        [1.5, 66],
        [-4, 71],
        [-20, 71],
        [-27, 65],
      ],
      4.6,
      3,
      1.6,
    ],
    [
      [
        [-28, 32],
        [-19, 28.5],
        [5, 29.5],
        [14.5, 38],
        [13.5, 46],
        [3, 55.5],
        [-19, 55.5],
        [-28, 50],
      ],
      8.7,
      4.3,
      2.6,
    ],
    [
      [
        [-34, 10],
        [-28, 5],
        [-10, 5],
        [2, 9],
        [2, 28],
        [-6, 35.5],
        [-24, 35.5],
        [-34, 29],
      ],
      14.2,
      4.6,
      2.8,
    ],
  ];
  for (const [ring, y, h, inset] of slabs) slope(out, ring, D + y, h, inset, pale);
  for (const [x, z, low, high] of [
    [4.5, 42, 5.5, 8.7],
    [-19.5, 46, 4.5, 8.7],
    ...(tier
      ? [
          [-19.5, 34.5, 8.6, 8.7],
          [2, 33.5, 8.2, 8.7],
          [-20, 62, 4.4, 4.6],
          [-4.5, 62, 3.2, 4.6],
        ]
      : []),
  ])
    column(out, x, z, low, D + high, tier);
}

/** Low back stage: a wide plinth with a leaning box in front of the stage wall. */
function backStage(out, tier) {
  const plinth = shrink(
    [
      [46.6, -22],
      [54.5, -28.8],
      [62.8, -25.6],
      [76.8, -20.1],
      [77.4, 1],
      [56.4, 14.5],
      [46.6, 11.6],
    ],
    1.5,
  );
  loft(out, 'slab', plinth, D - 0.1, plinth, D + 6, block, [6]);
  const lip = shrink(plinth, -0.18);
  loft(out, 'shell', lip, D + 6, lip, D + 6.8, concrete, [6]);
  cap(out, 'roof', lip, D + 6.8, roofTint);
  const low = [
    [43, -23.5],
    [53.6, -20.6],
    [53.6, 10.6],
    [43, 13.5],
  ];
  const wide = [
    [43, -26.4],
    [56.6, -22.6],
    [56.6, 12.6],
    [43, 16.4],
  ];
  loft(out, 'shell', low, D + 6.6, wide, D + 9.2, concrete, [3]);
  loft(out, 'shell', wide, D + 9.2, shrink(wide, 0.6), D + 15.6, pale, [3]);
  cap(out, 'roof', shrink(wide, 0.6), D + 15.6, roofTint);
  if (!tier) return;
  for (const z of [-14, -10, -6, -2, 2])
    face(
      out,
      'glass',
      [
        [56.62, D + 9.6, z],
        [56.62, D + 9.6, z + 3.2],
        [56.44, D + 11.8, z + 3.2],
        [56.44, D + 11.8, z],
      ],
      glass,
      [1, 0, 0],
    );
}

function exteriorSteps(out, tier) {
  for (const { x, X, near, far, low, high, base } of stairRuns) {
    const steps = [1, 5, 8, 13][tier];
    const depth = (near - far) / steps;
    for (let i = 0; i < steps; i++) {
      const top = low + ((high - low) * (i + 1)) / steps;
      const edge = near - depth * i;
      box(out, 'slab', [x, base, edge - depth], [X, top, edge], paving);
    }
  }
}

function build(out, tier) {
  groundDeck(out);
  stage(out, tier);
  for (const side of [-1, 1]) serviceTower(out, side, tier);
  lobbies(out, tier);
  hall(out);
  canopies(out, tier);
  backStage(out, tier);
  exteriorSteps(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
