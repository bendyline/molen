import { readFileSync } from 'node:fs';
import {
  at,
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const ashlar = 'ashlar',
  raw = 'raw',
  paving = 'paving';
export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.93),
  raw: surface('trim', 'stone_limestone_weathered', 0.96),
  paving: surface('foundation', 'stone_limestone_raw', 0.96),
};
const c = palette({
  wall: 'c9af8c',
  wallLight: 'e1ccaa',
  wallCool: 'c7b497',
  reveal: 'aa947a',
  seat: 'c8beaa',
  riser: 'b9ad96',
  chip: 'ded0b6',
  blocks: 'b8aa95',
  broken: 'd7c2a3',
  orchestra: 'bcb4a7',
  orchestraLight: 'cbc5b7',
  grunge: 'aba498',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const [cx, cz] = [-0.69, 8.68];
const radius = 23.74,
  orchestraRadius = 11.72,
  floorY = 1.52,
  deckY = 2.74;
const aisleAngles = [0.516, 1.067, 1.596, 2.109, 2.625];
const rowCount = 13;
const arc = (r, y, t) => [cx + r * Math.cos(t), y, cz + r * Math.sin(t)];

function runArc(out, slot, r1, y1, r2, y2, a, b, col) {
  const inward = r2 === r1 && y2 > y1;
  const n =
    r2 === r1
      ? [Math.cos((a + b) / 2) * (inward ? -1 : 1), 0, Math.sin((a + b) / 2) * (inward ? -1 : 1)]
      : up;
  face(out, slot, [arc(r1, y1, a), arc(r1, y1, b), arc(r2, y2, b), arc(r2, y2, a)], n, col);
}

function orchestra(out, level) {
  const n = [14, 26, 40, 70][level];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    face(
      out,
      paving,
      [[cx, floorY, cz], arc(orchestraRadius, floorY, a), arc(orchestraRadius, floorY, b)],
      up,
      c.orchestra,
    );
    runArc(out, raw, orchestraRadius, floorY, orchestraRadius, floorY + 0.32, a, b, c.riser);
    runArc(
      out,
      raw,
      orchestraRadius,
      floorY + 0.32,
      orchestraRadius + 0.33,
      floorY + 0.32,
      a,
      b,
      c.chip,
    );
  }
  block(
    out,
    paving,
    cx - orchestraRadius,
    -0.7,
    4.27,
    orchestraRadius * 2,
    floorY + 0.7,
    cz - 4.27,
    c.orchestra,
  );
  if (level < 2) return;
  const step = level === 2 ? 1.8 : 1.22,
    angle = 0.42;
  const C = Math.cos(angle),
    S = Math.sin(angle);
  for (let row = -4; row < 10; row++)
    for (let col = -11; col < 11; col++) {
      const vx = step * (col + (row % 2) * 0.46),
        vz = step * row;
      const corners = [
        [0, 0],
        [0.92, 0],
        [0.91, 0.91],
        [0, 0.95],
      ].map(([u, v]) => {
        const x = vx + u * step,
          z = vz + v * step;
        return [cx + C * x - S * z, floorY + 0.015, cz + S * x + C * z];
      });
      if (corners.some(([x, y, z]) => z < cz || Math.hypot(x - cx, z - cz) > 11.57)) continue;
      const variation = 0.5 + 0.5 * Math.sin(row * 3.2 + col * 1.8);
      const gray = tint(c.grunge, c.orchestraLight, 0.52 + variation * 0.34);
      face(out, paving, corners, up, gray);
    }
}

function tier(out, level, r, R, y, Y, rows, clipAisles = true) {
  const res = [12, 29, 47, 67][level];
  const segments = Array.from({ length: res + 1 }, (_, i) => (i * Math.PI) / res);
  const gaps = clipAisles && level > 0 ? aisleAngles.flatMap((t) => [t - 0.031, t + 0.031]) : [];
  const angles = [...segments, ...gaps].sort((a, b) => a - b);
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1],
      b = angles[i];
    const mid = (a + b) / 2;
    const inAisle = clipAisles && level > 0 && aisleAngles.some((t) => Math.abs(t - mid) < 0.031);
    const erosion =
      0.5 + 0.5 * Math.sin(mid * 23.81 + rows * 5.027) * Math.cos(mid * 12.53 - rows * 4.209);
    const debris = level > 1 ? (erosion - 0.5) * 0.056 : 0;
    const stepTop = inAisle ? Y - 0.14 : Y + debris;
    const lip = tint(c.seat, c.chip, erosion * 0.49);
    runArc(out, raw, r, y, r, stepTop, a, b, tint(c.riser, c.chip, erosion * 0.27));
    runArc(out, raw, r, stepTop, R, stepTop, a, b, lip);
  }
}

function cavea(out, level) {
  const first = orchestraRadius + 0.9;
  const blocks = [4, 8, 13, 13][level];
  let y = floorY + 0.32;
  for (let i = 0; i < blocks; i++) {
    const r = mix(first, radius, i / blocks),
      R = mix(first, radius, (i + 1) / blocks);
    const Y = floorY + 0.32 + ((i + 1) / blocks) * 0.354 * rowCount;
    tier(out, level, r, R, y, Y, i);
    y = Y;
  }
  const angleOf = ([x, z]) => Math.atan2(Math.max(0, z - cz), x - cx);
  const outer = site.rawOutline.filter(([x, z]) => z > 7.5).sort((a, b) => angleOf(a) - angleOf(b));
  for (let i = 1; i < outer.length; i++) {
    const a = outer[i - 1],
      b = outer[i];
    const entrance = (a[0] + b[0]) * 0.5 < -22 && (a[1] + b[1]) * 0.5 < 12;
    const top = y + (entrance ? -0.04 : 0.27 + 0.12 * Math.sin(i * 1.8));
    const middle = a[0] > 1.48 && b[0] < -1.48 && Math.min(a[1], b[1]) > 31.0;
    const wall = (p, q, loL, loR) =>
      face(
        out,
        ashlar,
        [at(p, loL), at(q, loR), at(q, top), at(p, top)],
        [p[0] + q[0] - 2 * cx, 0, p[1] + q[1] - 2 * cz],
        i % 3 === 0 ? c.wallLight : c.wallCool,
      );
    if (middle) {
      const edge = (x) => [x, mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))];
      const left = edge(1.48),
        right = edge(-1.48);
      wall(a, left, -2.52, -2.52);
      const pieces = level === 0 ? 4 : 9;
      for (let j = 0; j < pieces; j++) {
        const x = mix(1.48, -1.48, j / pieces),
          X = mix(1.48, -1.48, (j + 1) / pieces);
        const arch = (x) => 1.93 + 0.96 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 1.48, 2)));
        wall(edge(x), edge(X), arch(x), arch(X));
      }
      wall(right, b, -2.52, -2.52);
      block(out, raw, -1.52, 0.35, 30.44, 3.04, 2.22, 0.42, c.reveal);
      for (const x of [-1.6, 1.41]) block(out, raw, x, -0.22, 30.64, 0.19, 2.24, 1.92, c.wallCool);
    } else wall(a, b, -2.52, -2.52);
    const aa = angleOf(a),
      bb = angleOf(b);
    face(
      out,
      raw,
      [at(a, top), at(b, top), arc(radius - 0.14, y, bb), arc(radius - 0.14, y, aa)],
      up,
      c.chip,
    );
  }
}

const doors = [
  [-20.9, -19.05, 4.73],
  [-14.35, -11.54, 5.1],
  [-1.59, 1.59, 5.57],
  [11.56, 14.36, 5.02],
  [19.04, 20.8, 4.77],
];
function facadeZ(x) {
  const curved = Math.min(1, Math.abs(x) / 8.1);
  return -9.47 + 1.42 * curved * curved;
}

function wallBand(out, a, b, low, high, col, thickness = 0.92, projection = 0) {
  const f = facadeZ(a) + projection,
    g = facadeZ(b) + projection;
  face(
    out,
    ashlar,
    [
      [a, low, f],
      [b, low, g],
      [b, high, g],
      [a, high, f],
    ],
    [0, 0, 1],
    col,
  );
  face(
    out,
    ashlar,
    [
      [a, high, f],
      [b, high, g],
      [b, high, g - thickness],
      [a, high, f - thickness],
    ],
    up,
    c.wallCool,
  );
  face(
    out,
    ashlar,
    [
      [a, low, f - thickness],
      [b, low, g - thickness],
      [b, high, g - thickness],
      [a, high, f - thickness],
    ],
    [0, 0, -1],
    col,
  );
}

function stageWall(out, level) {
  const edges = [
    -22.27,
    22.05,
    ...doors.flatMap(([a, b]) => [a, b]),
    -6.8,
    -4.55,
    -2.65,
    2.9,
    4.97,
    7.1,
  ].sort((a, b) => a - b);
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1],
      b = edges[i],
      mid = (a + b) / 2;
    const aperture = doors.find(([l, r]) => mid > l && mid < r);
    const bottom = aperture ? aperture[2] : deckY;
    const crest =
      Math.abs(mid) < 2.9 ? 8.02 - 0.27 * Math.sin(i * 2.09) : 8.05 + 0.1 * Math.sin(i * 1.8);
    wallBand(out, a, b, bottom, crest, i % 3 === 0 ? c.wallLight : c.wall);
    if (aperture)
      for (const x of [a, b]) {
        const z = facadeZ(x);
        face(
          out,
          raw,
          [
            [x, deckY, z - 0.92],
            [x, deckY, z],
            [x, bottom, z],
            [x, bottom, z - 0.92],
          ],
          [x === a ? 1 : -1, 0, 0],
          c.reveal,
        );
      }
    if (Math.abs(mid) > 2.9 && level > 0) {
      const height = 7.95 + 0.045 * Math.sin(i * 2);
      wallBand(out, a, b, height, height + 0.16, c.wallLight, 1.01);
      if (level > 1) wallBand(out, a, b, 7.53, 7.75, c.chip, 1.03, 0.32);
    }
  }
  for (const [a, b, y] of doors) {
    const z = facadeZ((a + b) / 2);
    block(out, raw, a - 0.18, y - 0.13, z - 0.13, b - a + 0.36, 0.28, 0.98, c.chip);
  }
  // Walls beyond the openings remain low and fragmentary in the photographed ruin.
  block(out, ashlar, -22.26, deckY, -17.91, 43.95, 0.87, 0.64, c.wallCool);
  for (const x of [-21.7, -11.6, 8.9, 21.15])
    block(out, ashlar, x, deckY, -17.36, 0.62, 1.1 + (Math.abs(x) % 1.7), 6.82, c.wall);
  block(out, ashlar, -2.7, deckY, -14.34, 5.41, 2.13, 0.53, c.reveal);
}

function capitalColumn(out, x, z, y, height, level, extent = 1) {
  const sides = [5, 7, 14, 18][level];
  const prof =
    level <= 1
      ? [
          [0, 0.51],
          [0.4, 0.37],
          [height - 0.45, 0.32],
          [height, 0.48],
        ]
      : [
          [0, 0.48],
          [0.15, 0.48],
          [0.24, 0.39],
          [0.4, 0.35],
          [height - 0.57, 0.294],
          [height - 0.44, 0.33],
          [height - 0.35, 0.45],
          [height - 0.16, 0.49],
          [height, 0.49],
        ];
  const point = (h, r, a) => [x + r * Math.cos(a), y + h, z + r * Math.sin(a) * extent];
  for (let j = 1; j < prof.length; j++) {
    const [h, r] = prof[j - 1],
      [H, R] = prof[j];
    for (let i = 0; i < sides; i++) {
      const a = (Math.PI * 2 * i) / sides,
        b = (Math.PI * 2 * (i + 1)) / sides,
        m = (a + b) / 2;
      const shade = 0.5 + 0.5 * Math.sin(x * 0.87 + i * 0.72 + j * 0.39);
      const color = tint(c.wallLight, c.wallCool, shade * 0.42);
      face(
        out,
        raw,
        [point(h, r, a), point(h, r, b), point(H, R, b), point(H, R, a)],
        [Math.cos(m), 0, Math.sin(m)],
        color,
      );
    }
  }
  if (level > 0) block(out, raw, x - 0.55, y + height - 0.16, z - 0.52, 1.1, 0.21, 1.04, c.chip);
}

function architecture(out, level) {
  const simplified = [-21.39, -16.7, -10.2, 10.1, 16.4, 21.13];
  const full = [
    -21.39, -18.54, -16.65, -15.61, -10.92, -8.53, -6.96, -4.84, -2.98, 2.99, 4.99, 7.13, 9.73,
    10.97, 15.46, 16.64, 18.56, 21.13,
  ];
  for (const x of level === 0 ? simplified : full)
    capitalColumn(out, x, facadeZ(x) + 0.63, deckY, 4.79 + 0.11 * Math.sin(x * 1.2), level);
  const pairs = [
    [-3.25, -2.02],
    [2.15, 3.32],
  ];
  for (const [i, [a, b]] of pairs.entries()) {
    // Surviving plinths and short broken stems mark the collapsed forward portico.
    block(out, raw, a, deckY, -6.24, b - a, 0.53, 1.38, c.chip);
    if (level > 0)
      capitalColumn(out, (a + b) / 2, -5.48, deckY + 0.49, i === 0 ? 0.82 : 1.28, level, 0.79);
  }
  if (level > 0)
    for (const x of [-17.51, -12.91, -5.72, 0, 5.81, 12.92, 17.5]) {
      const z = facadeZ(x) + 0.1,
        y = x === 0 ? 6.73 : 6.18;
      block(out, raw, x - 0.39, y, z, 0.78, 1.04, 0.15, c.reveal);
      block(out, raw, x - 0.55, y - 0.1, z + 0.08, 1.1, 0.1, 0.2, c.chip);
      block(out, raw, x - 0.48, y + 0.97, z + 0.07, 0.96, 0.16, 0.23, c.wallLight);
    }
}

function podium(out, level) {
  // Up to the paving, not through it: both tops at one height would flicker.
  block(out, ashlar, -22.85, -2.38, -18.87, 45.6, deckY - 0.075 + 2.38, 22.93, c.wall);
  block(out, paving, -22.85, deckY - 0.075, -18.87, 45.6, 0.075, 22.93, c.orchestra);
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? -22.5 : 4.4;
    block(out, raw, x, floorY, 4.06, 18.1, deckY - floorY, 0.48, c.wallLight);
    if (level > 0)
      for (let i = 0; i < 9; i++) {
        const a = x + 0.46 + i * 1.89;
        block(out, raw, a, floorY + 0.19, 4.5, 1.17, 0.69, 0.17, c.reveal);
        block(out, raw, a - 0.09, floorY + 0.13, 4.52, 1.35, 0.13, 0.18, c.chip);
      }
  }
  block(out, raw, -4.42, floorY - 0.19, 4.06, 8.81, 0.75, 0.37, c.blocks);
  // Keep both lateral passages open between the low stage ends and the cavea shoulders.
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? -24.3 : 21.56;
    block(out, ashlar, x, -2.48, 5.51, 2.62, floorY + 2.48, 2.51, c.wallCool);
  }
}

function fragment(out, x, y, z, w, d, h, angle, col) {
  const s = Math.sin(angle),
    cs = Math.cos(angle);
  const pts = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ];
  const p = (i, Y) => {
    const [a, b] = pts[i];
    return [x + a * cs - b * s, Y, z + a * s + b * cs];
  };
  const crest = pts.map((_, i) => y + h * (0.74 + 0.26 * Math.sin(i * 1.83 + 0.91)));
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4,
      a = p(i, y),
      b = p(k, y);
    face(
      out,
      raw,
      [a, b, p(k, crest[k]), p(i, crest[i])],
      [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z],
      col,
    );
  }
  face(out, raw, [p(0, crest[0]), p(1, crest[1]), p(2, crest[2])], up, c.chip);
  face(out, raw, [p(0, crest[0]), p(2, crest[2]), p(3, crest[3])], up, c.broken);
}

function rubble(out, level) {
  const count = [7, 27, 68, 110][level];
  for (let i = 0; i < count; i++) {
    const u = 0.5 + 0.5 * Math.sin(i * 12.991 + 17.2),
      v = 0.5 + 0.5 * Math.sin(i * 17.11 + 9.1);
    const scattered = i % 6 === 0;
    const x = scattered
      ? (i % 2 === 0 ? 1 : -1) * (6.8 + 3.31 * u)
      : (u - 0.5) * (i % 4 === 0 ? 35 : 17.4);
    const z = scattered ? 10.5 + 5.13 * v : -6.9 + 10.7 * v;
    const w = 0.31 + 1.51 * u,
      d = 0.32 + 1.1 * v,
      h = 0.16 + 0.48 * v;
    fragment(
      out,
      x,
      scattered ? floorY : deckY,
      z,
      w,
      d,
      h,
      i * 1.71,
      i % 3 === 0 ? c.broken : c.blocks,
    );
  }
}

function build(out, level) {
  podium(out, level);
  orchestra(out, level);
  cavea(out, level);
  stageWall(out, level);
  architecture(out, level);
  rubble(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
