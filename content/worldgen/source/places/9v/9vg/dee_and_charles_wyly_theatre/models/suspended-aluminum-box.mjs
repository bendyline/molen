/** Wyly Theatre: a tall box hung with aluminium tubes over a glazed stage level, reached down a sloping plaza. */
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  siding: { graph: 'metal_painted', slot: 'wall', metallic: 0.12, roughness: 0.55 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.15, roughness: 0.6 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wyly transparent stage level',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.25,
  },
};

const aluminum = [0.8, 0.82, 0.82];
const joint = [0.47, 0.5, 0.5];
const steel = [0.5, 0.53, 0.53];
const panel = [0.72, 0.74, 0.75];
const concrete = [0.6, 0.6, 0.56];
const pale = [0.72, 0.72, 0.68];
const glazing = [0.17, 0.25, 0.27];
const band = [0.1, 0.13, 0.13];
const planting = [0.34, 0.37, 0.2];
const lawn = [0.36, 0.45, 0.22];
const gold = [0.93, 0.72, 0.3];

/** Sides in the order north-west (Flora Street), south-west, south-east, north-east. */
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const center = [5.36, 0.66];
const HALF = [14.53, 17.72];
const FOOT = 7.9;
const TOP = 38.1;
/** x runs to the viewer's right, z outward from the axis. */
const pt = (side, x, y, z) => [
  center[0] + side[1] * x + side[0] * z,
  y,
  center[1] - side[0] * x + side[1] * z,
];
const extent = (s) => (s % 2 === 0 ? HALF : [HALF[1], HALF[0]]);

/** Windows behind the tubes: left, right, bottom, top. Read from the open photographs. */
const windows = [
  [
    [-13.6, 13.4, 26.9, 29.25],
    [-13.65, -0.32, 20.35, 25.85],
  ],
  [[8.4, 16.6, 33.7, 36.5]],
  [
    [-13.9, 13.9, 33.9, 36.3],
    [-13.9, 13.9, 26.4, 28.9],
    [-13.9, 13.9, 23.4, 25.8],
  ],
  [],
];
const terrace = [-16.25, -4.72, 30.5, 36.47];
const canopy = [-8, 7.56, 8.2, 12.35];

function face(out, slot, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? pts : [...pts].reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
const sheet = (out, slot, side, [x0, x1, y0, y1], z, color) =>
  face(
    out,
    slot,
    [pt(side, x0, y0, z), pt(side, x1, y0, z), pt(side, x1, y1, z), pt(side, x0, y1, z)],
    [side[0], 0, side[1]],
    color,
  );

/** Outer half of a tube against the wall; its radius may change from foot to head. */
function rib(out, slot, side, x, z, [y0, r0], [y1, r1], color, caps = false) {
  const ring = (y, r) =>
    [
      [-1, 0],
      [-0.6, 0.9],
      [0.6, 0.9],
      [1, 0],
    ].map(([a, b]) => pt(side, x + a * r, y, z + b * r));
  const [a, b] = [ring(y0, r0), ring(y1, r1)];
  const dirs = [-1, 0, 1].map((t) => [side[0] + side[1] * t, 0, side[1] - side[0] * t]);
  for (let i = 0; i < 3; i++)
    face(out, slot, [a[i], a[i + 1], b[i + 1], b[i]], dirs[i], color);
  if (!caps) return;
  face(out, slot, a, [0, -1, 0], color);
  face(out, slot, b, [0, 1, 0], color);
}

function skin(out, tier) {
  const count = [0, 34, 60, 89][tier];
  const wall = tier === 0 ? panel : joint;
  for (const [s, side] of sides.entries()) {
    const [half, z] = extent(s);
    const holes = s === 1 ? [terrace] : [];
    if (holes.length) {
      const [x0, x1, y0, y1] = terrace;
      sheet(out, 'siding', side, [-half, half, FOOT, y0], z, wall);
      sheet(out, 'siding', side, [-half, half, y1, 38], z, wall);
      sheet(out, 'siding', side, [-half, x0, y0, y1], z, wall);
      sheet(out, 'siding', side, [x1, half, y0, y1], z, wall);
    } else sheet(out, 'siding', side, [-half, half, FOOT, 38], z, wall);
    for (const w of windows[s]) sheet(out, 'glass', side, w, z + 0.035, band);
    for (let i = 0; i < count; i++) {
      const x = -half + ((i + 0.5) * 2 * half) / count;
      const r = (half / count) * (0.58 + 0.13 * ((i * 7 + s * 3) % 4));
      const tone = 0.94 + 0.03 * ((i * 5 + s) % 4);
      const color = aluminum.map((v) => v * tone);
      const inside = ([x0, x1]) => x > x0 && x < x1;
      const foot = s === 0 && inside(canopy) ? canopy[3] - 0.1 : FOOT;
      const head = TOP - 0.05 * ((i * 3) % 3);
      // Stretches of full tube, and lenses where it narrows in front of a window.
      const cuts = tier === 1 ? [] : windows[s].filter(inside).map((w) => [w[2], w[3], true]);
      cuts.push(...holes.filter(inside).map((w) => [w[2], w[3], false]));
      cuts.sort((a, b) => a[0] - b[0]);
      let y = foot;
      for (const [y0, y1, lens] of cuts) {
        rib(out, 'siding', side, x, z, [y, r], [y0, r], color);
        if (lens) {
          const mid = (y0 + y1) / 2;
          rib(out, 'siding', side, x, z + 0.036, [y0, r], [mid, r * 0.42], color);
          rib(out, 'siding', side, x, z + 0.036, [mid, r * 0.42], [y1, r], color);
        }
        y = y1;
      }
      rib(out, 'siding', side, x, z, [y, r], [head, r], color, tier === 3 && cuts.length === 0);
    }
  }
  const [w, d] = HALF;
  const plate = (y, color, up) =>
    face(
      out,
      'siding',
      [
        [center[0] - w, y, center[1] - d],
        [center[0] + w, y, center[1] - d],
        [center[0] + w, y, center[1] + d],
        [center[0] - w, y, center[1] + d],
      ],
      [0, up, 0],
      color,
    );
  plate(38, panel, 1);
  plate(FOOT, joint, -1);
  if (tier > 0) box(out, 'frame', [2.6, 38, 7.2], [6.4, 38.8, 9], steel);
}

/** The open terrace high at the western corner, with its leaning brace and glass balustrade. */
function corner(out, tier) {
  const side = sides[1];
  const [x0, x1, y0, y1] = terrace;
  const [, z] = extent(1);
  const back = z - 5.2;
  const dark = [0.16, 0.18, 0.17];
  sheet(out, 'glass', side, [x0, x1, y0, y1], back, [0.09, 0.12, 0.12]);
  const p = (x, y, q) => pt(side, x, y, q);
  const out3 = [side[1], 0, -side[0]];
  face(out, 'frame', [p(x0, y0, z), p(x1, y0, z), p(x1, y0, back), p(x0, y0, back)], [0, 1, 0], concrete);
  face(out, 'frame', [p(x0, y1, z), p(x1, y1, z), p(x1, y1, back), p(x0, y1, back)], [0, -1, 0], dark);
  face(out, 'frame', [p(x0, y0, z), p(x0, y1, z), p(x0, y1, back), p(x0, y0, back)], out3, dark);
  face(out, 'frame', [p(x1, y0, z), p(x1, y1, z), p(x1, y1, back), p(x1, y0, back)], out3.map((v) => -v), dark);
  if (tier === 0) return;
  // The brace leans from the head of the opening on the left down towards its middle.
  const q0 = z - 1.4;
  const q1 = z - 0.5;
  const brace = [0.66, 0.6, 0.52];
  const foot = [-11.5, -10.2];
  const head = [-15.5, -14.2];
  const at = (xs, y, q) => xs.map((x) => p(x, y, q));
  const [fa, fb] = at(foot, y0, q1);
  const [ha, hb] = at(head, y1, q1);
  const [ga, gb] = at(foot, y0, q0);
  const [ia, ib] = at(head, y1, q0);
  face(out, 'grade', [fa, fb, hb, ha], [side[0], 0, side[1]], brace);
  face(out, 'grade', [fa, ha, ia, ga], out3.map((v) => -v), brace);
  face(out, 'grade', [fb, hb, ib, gb], out3, brace);
  sheet(out, 'glass', side, [x0, x1, y0, y0 + 1], z - 0.05, [0.5, 0.6, 0.6]);
  tube(out, 'frame', p(x0, y0 + 1.03, z - 0.05), p(x1, y0 + 1.03, z - 0.05), 0.05, aluminum, 4);
}

function stageLevel(out, tier) {
  // Concrete slab and walls below, dark lobby glass set back under the slab at the plaza.
  box(out, 'grade', [-9.3, -5.72, -17.19], [19.97, -4.28, 18.66], concrete);
  box(out, 'grade', [-9.3, -4.28, -17.19], [19.97, -0.45, 17], concrete);
  box(out, 'grade', [-9.3, -0.45, -17.19], [19.97, 0.46, 18.66], pale);
  face(
    out,
    'glass',
    [
      [-8, -4.26, 17.05],
      [18.7, -4.26, 17.05],
      [18.7, -0.5, 17.05],
      [-8, -0.5, 17.05],
    ],
    [0, 0, 1],
    [0.12, 0.16, 0.16],
  );
  box(out, 'grade', [-9.3, -4.28, 17], [-8, -0.45, 18.6], concrete);
  box(out, 'grade', [18.7, -4.28, 17], [19.97, -0.45, 18.6], concrete);
  for (const [s, side] of sides.entries()) {
    const [half, depth] = extent(s).map((v) => v - 0.45);
    sheet(out, 'glass', side, [-half, half, 0.46, FOOT], depth, glazing);
    if (tier === 0) continue;
    const hidden = (x) => s === 3 && x > -10.6 && x < 6.6;
    const bays = [0, 1, 2, 2][tier] * (s % 2 === 0 ? 9 : 11);
    for (let i = 0; i <= bays; i++) {
      const x = -half + 0.08 + ((2 * half - 0.16) * i) / bays;
      if (!hidden(x)) rib(out, 'frame', side, x, depth, [0.46, 0.075], [FOOT, 0.075], aluminum);
    }
    for (const y of tier === 1 ? [5.4] : [1.45, 3.2, 5.55])
      sheet(out, 'frame', side, [-half, half, y, y + 0.09], depth + 0.05, steel);
  }
  // Panelled canopy in front of the tubes, over the stage-level glass.
  const [a, b, c, d] = canopy;
  const x = center[0];
  const z = center[1] + HALF[1];
  box(out, 'siding', [x + a, c, z - 0.02], [x + b, d, z + 2.8], panel);
  if (tier > 1) {
    for (let i = 1; i < 26; i++)
      sheet(out, 'frame', sides[0], [a + ((b - a) * i) / 26 - 0.02, a + ((b - a) * i) / 26 + 0.02, c, d], HALF[1] + 2.835, steel);
    // Lights hung in rows in the lobby.
    for (let i = 0; i < 36; i++) {
      const at = -5.6 + Math.floor(i / 4) * 2.7 + (i % 4) * 0.34;
      box(out, 'frame', [at, -1.7, 17.14], [at + 0.07, -0.6, 17.21], gold);
    }
  }
}

/** Two outside lift shafts and the plain service block on the north-east side. */
function services(out, tier) {
  // The inward corner stands last, so that the roof is fanned from it and keeps to the outline.
  const block = [
    [-12.46, 7.04],
    [-9.56, 6.96],
    [-10.89, -9.68],
    [-26.46, -9.6],
    [-26.72, 5.87],
    [-12.5, 5.59],
  ];
  prism(out, 'grade', [...block].reverse(), -1.55, 9.2, [0.58, 0.58, 0.54]);
  for (const [z0, z1, x0, top] of [
    [10.6, 14.6, -11.9, 25.25],
    [3, 7.2, -11.7, 36.8],
  ]) {
    const x1 = -9.1;
    box(out, 'siding', [x0 - 0.12, top - 2.3, z0 - 0.12], [x1, top, z1 + 0.12], panel);
    if (tier === 0) {
      box(out, 'frame', [x0 + 0.2, -1.55, z0 + 0.2], [x1, top - 2.3, z1 - 0.2], steel);
      continue;
    }
    box(out, 'frame', [x0 + 1, -1.55, z0 + 1.1], [x1, top - 2.3, z1 - 1.1], [0.3, 0.32, 0.32]);
    for (const [x, z] of [
      [x0, z0],
      [x0, z1 - 0.2],
      [x1 - 0.5, z0],
      [x1 - 0.5, z1 - 0.2],
      [x0, (z0 + z1) / 2 - 0.1],
    ])
      box(out, 'frame', [x, -1.55, z], [x + 0.2, top - 2.3, z + 0.2], steel);
    if (tier === 1) continue;
    const step = 3.1;
    for (let y = 2.4; y < top - 3; y += step) {
      box(out, 'frame', [x0 - 0.03, y, z0 + 0.2], [x0 + 0.13, y + 0.18, z1 - 0.2], steel);
      for (const z of [z0 - 0.03, z1 - 0.13])
        box(out, 'frame', [x0 + 0.2, y, z], [x1, y + 0.18, z + 0.16], steel);
    }
  }
}

/** The plaza falls in one plane to the lobby, with planted ramp walls down its middle. */
function plaza(out, tier) {
  const pit = [
    [-8.92, 18.66],
    [18.57, 18.66],
    [24.3, 54.7],
    [-17.9, 54.7],
  ];
  const left = (z) => -8.92 - ((z - 18.66) / 36.04) * 8.98;
  const right = (z) => 18.57 + ((z - 18.66) / 36.04) * 5.73;
  const level = (z) => (z <= 24 ? -4.28 : -4.28 + ((z - 24) / 30.7) * 4.43);
  prism(out, 'grade', pit, -5.6, -4.5, concrete);
  for (const [z0, z1] of [
    [18.66, 24],
    [24, 54.7],
  ])
    face(
      out,
      'grade',
      [
        [left(z0), level(z0), z0],
        [right(z0), level(z0), z0],
        [right(z1), level(z1), z1],
        [left(z1), level(z1), z1],
      ],
      [0, 1, 0],
      pale,
    );
  face(
    out,
    'grade',
    [
      [-17.9, -4.5, 54.7],
      [24.3, -4.5, 54.7],
      [24.3, 0.15, 54.7],
      [-17.9, 0.15, 54.7],
    ],
    [0, 0, 1],
    concrete,
  );
  for (const [edge, w] of [
    [left, -0.4],
    [right, 0.4],
  ]) {
    const ring = [
      [edge(18.66), 18.66],
      [edge(54.7), 54.7],
      [edge(54.7) + w, 54.7],
      [edge(18.66) + w, 18.66],
    ];
    prism(out, 'grade', w < 0 ? ring : [...ring].reverse(), -5.6, 0.55, concrete);
    if (tier < 2) continue;
    const rail = (z) => [edge(z) + w / 2, 1.45, z];
    tube(out, 'frame', rail(19), rail(54.4), 0.04, aluminum, 4);
    for (let i = 0; i <= 8; i++) {
      const p = rail(19 + (35.4 * i) / 8);
      tube(out, 'frame', [p[0], 0.5, p[2]], p, 0.035, aluminum, 4);
    }
  }
  const rows = 8;
  for (let i = 0; i < rows; i++) {
    const z0 = 26.6 + i * 3.35;
    const z1 = z0 + 1.35;
    const ends = i % 2 === 0 ? [0.95, 0.2] : [0.2, 0.95];
    const [x0, x1] = i % 2 === 0 ? [-3.4, 8.2] : [-1.6, 10];
    const y = (rise) => level(z1) + rise;
    const foot = level(z0) - 0.2;
    const [ya, yb] = ends.map(y);
    face(out, 'grade', [[x0, foot, z0], [x1, foot, z0], [x1, yb, z0], [x0, ya, z0]], [0, 0, -1], concrete);
    face(out, 'grade', [[x0, foot, z1], [x1, foot, z1], [x1, yb, z1], [x0, ya, z1]], [0, 0, 1], concrete);
    face(out, 'grade', [[x0, foot, z0], [x0, foot, z1], [x0, ya, z1], [x0, ya, z0]], [-1, 0, 0], concrete);
    face(out, 'grade', [[x1, foot, z0], [x1, foot, z1], [x1, yb, z1], [x1, yb, z0]], [1, 0, 0], concrete);
    face(out, 'grade', [[x0, ya, z0], [x1, yb, z0], [x1, yb, z1], [x0, ya, z1]], [0, 1, 0], planting);
  }
  for (const z of [30, 37.5, 45]) {
    const x = 14.4;
    face(
      out,
      'grade',
      [
        [x, level(z) + 0.05, z],
        [x + 3.4, level(z) + 0.05, z],
        [x + 3.4, level(z + 3.4) + 0.05, z + 3.4],
        [x, level(z + 3.4) + 0.05, z + 3.4],
      ],
      [0, 1, 0],
      lawn,
    );
  }
}

function build(out, tier) {
  stageLevel(out, tier);
  skin(out, tier);
  corner(out, tier);
  services(out, tier);
  plaza(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildMaster = outward((out) => build(out, 3));
