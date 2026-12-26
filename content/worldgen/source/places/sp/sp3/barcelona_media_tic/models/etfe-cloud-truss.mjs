/**
 * Media-TIC in Barcelona: a 44 m cube of offices hung from four green steel frames, each side different.
 * Southeast (+Z) a net of triangles filled with silver and hollow olive cushions around open bays; northeast
 * (+X) blue glass behind the end frame with its columns, two-story truss and hangers; northwest (-Z) dark walls
 * behind an open net; southwest (-X) upright cloud cushions. Sizes are published; the knots of the southeast
 * net are measured in a photograph, row by row. One recipe draws three levels: master, district, skyline.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.75, metallic: 0.04 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.13 },
  etfe: { localRef: 'palette:#eaf8f6', slot: 'window', roughness: 0.36, metallic: 0.05 },
};

const GREEN = [0.45, 0.58, 0.22],
  GREEN_DEEP = [0.27, 0.36, 0.15],
  SILVER = [0.56, 0.61, 0.69],
  OLIVE = [0.235, 0.3, 0.095],
  PERFORATED = [0.6, 0.62, 0.6],
  BLUE = [0.15, 0.22, 0.38],
  NIGHT = [0.045, 0.055, 0.065],
  PANEL = [0.075, 0.072, 0.08],
  STONE = [0.5, 0.5, 0.47],
  PLANT = [0.3, 0.33, 0.24],
  CELLS = [0.05, 0.075, 0.13];
const tint = (rgb, n) => rgb.map((v) => v * n);

/** Heights of the ten rows of the net, which are the floors, up to the published 37.82 m. */
const EDGE = 21.9,
  LEVELS = [0.32, 3.4, 7.15, 11.7, 15.6, 19.4, 23.2, 27, 30.7, 34.35, 37.82],
  TOP = 10,
  level = (k) => LEVELS[k];
/** A side seen from outside: u to the right, y up, d inward from the net. */
const southeast = (u, y, d = 0) => [u, y, 21.9 - d];
const northwest = (u, y, d = 0) => [-u, y, -21.9 + d];

/**
 * The southeast net from the top row down, west to east. Each strip lies between the knots `lo` of one level and
 * the knots `hi` of the next; its triangles all carry the same filling, or only bars.
 */
const STRIPS = [
  [9, 'silver', [-8.8, -4.9, -1.85, 1.7, 4.7, 8.7], [-7.5, -3.5, -0.1, 3.3, 7.2]],
  [8, 'open', [-EDGE, -15.5], [-19, -13.3]],
  [8, 'silver', [-15.5, -10, -6.1, -3.3, 0, 3.3, 6, 9.9, 15.3], [-13.3, -8.8, -4.9, -1.85, 1.7, 4.7, 8.7, 13.2]],
  [8, 'open', [15.3, EDGE], [13.2, 18.7]],
  [7, 'open', [-18.8, -12], [-EDGE, -15.5]],
  [7, 'silver', [-12, -7.5, -4.6, -1.6, 1.6, 4.7, 7.4, 11.9], [-15.5, -10, -6.1, -3.3, 0, 3.3, 6, 9.9, 15.3]],
  [7, 'open', [11.9, 18.7], [15.3, EDGE]],
  [6, 'olive', [-EDGE, -14.9, -8.9], [-18.8, -12]],
  [6, 'silver', [-8.9, -5.8, -3, 0], [-12, -7.5, -4.6, -1.6, 1.6]],
  [6, 'open', [0, 3.1, 5.9, 9.2, 14.8], [1.6, 4.7, 7.4, 11.9]],
  [6, 'silver', [14.8, EDGE], [11.9, 18.7]],
  [5, 'olive', [-18.3, -11.9, -7.4], [-EDGE, -14.9, -8.9]],
  [5, 'silver', [-7.4, -4.4, -1.4, 1.5], [-8.9, -5.8, -3, 0]],
  [5, 'open', [1.5, 4.5, 7.5, 11.9], [0, 3.1, 5.9, 9.2, 14.8]],
  [5, 'silver', [11.9, 18.4], [14.8, EDGE]],
  [4, 'open', [-EDGE, -14.5, -9.5], [-18.3, -11.9]],
  [4, 'olive', [-9.5], [-11.9, -7.4]],
  [4, 'silver', [-9.5, -5.9, -2.7, 0.1, 3, 6.3, 9.5], [-7.4, -4.4, -1.4, 1.5, 4.5, 7.5, 11.9]],
  [4, 'olive', [9.5, 14.5, EDGE], [11.9, 18.4]],
  [3, 'olive', [-17.3, -11.9, -7.9], [-EDGE, -14.5, -9.5]],
  [3, 'silver', [-7.9, -4.5, -1.5, 1.8, 4.7, 7.9], [-9.5, -5.9, -2.7, 0.1, 3, 6.3, 9.5]],
  [3, 'olive', [7.9, 12, 17], [9.5, 14.5, EDGE]],
  [2, 'olive', [-EDGE, -14.4, -10.4], [-17.3, -11.9, -7.9]],
  [2, 'silver', [-10.4, -7.3, -3.5, 0.2, 3.8, 7.3, 10.6], [-7.9, -4.5, -1.5, 1.8, 4.7, 7.9]],
  [2, 'open', [10.6, 15.3, EDGE], [7.9, 12, 17]],
  [1, 'open', [-17.3, -13.8, -10.1], [-EDGE, -14.4, -10.4]],
  [1, 'silver', [-10.1, -6.4, -2.1, 2.4, 6.4, 10.1], [-10.4, -7.3, -3.5, 0.2, 3.8, 7.3, 10.6]],
  [1, 'olive', [10.1, 13.8, 17.3], [10.6, 15.3, EDGE]],
];
/** Tall triangles at the two edges, over two rows: lower level, its filling, the knot between. */
const EDGES = [
  [8, 'silver', -19],
  [8, 'silver', 18.7],
  [6, 'silver', -18.8],
  [6, 'silver', 18.7],
  [4, 'olive', -18.3],
  [4, 'silver', 18.4],
  [2, 'olive', -17.3],
  [2, 'olive', 17],
];
/** Knots pushed into the building, so that the olive cushions around them form hollows. */
const PUSHED = new Map([
  ['6:-14.9', 3.5],
  ['5:-18.3', 3.4],
  ['5:-11.9', 3.4],
  ['4:14.5', 3.5],
  ['3:12', 3],
  ['3:17', 3],
  ['3:-17.3', 3.3],
  ['3:-11.9', 3],
  ['2:-14.4', 3],
  ['1:13.8', 2],
  ['1:17.3', 2],
]);
/** Struts from the lowest knots to the pavement: level, knot, foot. */
const STRUTS = [
  [-17.3, -21],
  [-17.3, -17.5],
  [-13.8, -17.5],
  [-13.8, -13.3],
  [-10.1, -13.3],
  [6.4, 9],
  [10.1, 9.4],
  [10.1, 11.8],
  [13.8, 11.8],
  [17.3, 16],
  [17.3, 21.6],
];
const knot = (k, u) => [u, level(k), PUSHED.get(`${k}:${u}`) ?? 0];

/** Triangles between two rows of knots, each counterclockwise as seen from outside. */
function weave(row, below, above) {
  const lo = below.map((u) => knot(row, u)),
    hi = above.map((u) => knot(row + 1, u));
  const out = [];
  let i = 0,
    j = 0;
  while (i < lo.length - 1 || j < hi.length - 1) {
    const step =
      j === hi.length - 1 ||
      (i < lo.length - 1 && lo[i][0] + lo[i + 1][0] <= hi[j][0] + hi[j + 1][0]);
    out.push(step ? [lo[i], lo[i + 1], hi[j]] : [lo[i], hi[j + 1], hi[j]]);
    if (step) i++;
    else j++;
  }
  return out;
}

/** Every triangle of the net with its filling. */
const NET = [
  ...STRIPS.flatMap(([row, kind, lo, hi]) =>
    weave(row, lo, hi).map((corners) => ({ row, kind, corners })),
  ),
  ...EDGES.map(([row, kind, u]) => {
    const side = Math.sign(u) * EDGE;
    const [low, mid, high] = [knot(row, side), knot(row + 1, u), knot(row + 2, side)];
    return { row, kind, corners: u < 0 ? [low, mid, high] : [low, high, mid] };
  }),
];

const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

function face(out, slot, points, color) {
  const p = points.map(([u, y, d]) => southeast(u, y, d));
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    p.map(([x, y]) => [x, y]),
    color,
  );
}

/** One air cushion: a triangle with cut corners, blown up towards the middle, on its dark green seat. */
function cushion(out, corners, color, swell) {
  const middle = [0, 1, 2].map((i) => (corners[0][i] + corners[1][i] + corners[2][i]) / 3);
  const sides = corners.map((p, i) => distance(p, corners[(i + 1) % 3]));
  const half = (sides[0] + sides[1] + sides[2]) / 2;
  const inner = Math.sqrt(((half - sides[0]) * (half - sides[1]) * (half - sides[2])) / half);
  const inset = corners.map((p) => mixed(p, middle, 0.055 / inner));
  const rim = inset.flatMap((p, i) =>
    [inset[(i + 2) % 3], inset[(i + 1) % 3]].map((other) =>
      mixed(p, other, Math.min(0.55, inner * 0.5) / distance(p, other)),
    ),
  );
  const ring = (share, lift) =>
    rim.map((p) => {
      const q = mixed(p, middle, share);
      return [q[0], q[1], q[2] - swell * lift];
    });
  const shoulder = ring(0.36, 0.72),
    crown = ring(0.76, 1);
  for (let i = 0; i < 6; i++) {
    const n = (i + 1) % 6;
    face(out, 'etfe', [rim[i], rim[n], shoulder[n]], tint(color, 0.95));
    face(out, 'etfe', [rim[i], shoulder[n], shoulder[i]], tint(color, 0.95));
    face(out, 'etfe', [shoulder[i], shoulder[n], crown[n]], color);
    face(out, 'etfe', [shoulder[i], crown[n], crown[i]], color);
  }
  for (let i = 1; i < 5; i++) face(out, 'etfe', [crown[0], crown[i], crown[i + 1]], color);
  face(
    out,
    'steel',
    corners.map(([u, y, d]) => [u, y, d + 0.12]),
    GREEN_DEEP,
  );
}

/** A flat bar on a side, for the far levels: seen from outside only. */
function ribbon(out, side, a, b, width, color) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    s = ((b[1] - a[1]) / l) * (width / 2),
    c = ((b[0] - a[0]) / l) * (width / 2);
  const p = [
    side(a[0] + s, a[1] - c, a[2]),
    side(b[0] + s, b[1] - c, b[2]),
    side(b[0] - s, b[1] + c, b[2]),
    side(a[0] - s, a[1] + c, a[2]),
  ];
  quad(out, 'steel', p, normalFor(p[0], p[1], p[2]), color);
}

function bar(out, side, a, b, width, near, color = GREEN) {
  if (near) beam(out, 'steel', side(...a), side(...b), width, width, color);
  else ribbon(out, side, a, b, width * 1.5, color);
}

/** The plate that joins the bars at a knot. */
function plate(out, side, [u, y, d], size = 0.4) {
  const p = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * i) / 3;
    p.push(side(u + Math.cos(angle) * size, y + Math.sin(angle) * size, d - 0.2));
  }
  out.addConvexPolygon('steel', 'palette:#ffffff', p, normalFor(p[0], p[1], p[2]), (q) => q, GREEN);
}

function cushionNet(out, tier) {
  const near = tier === 'master';
  const bars = new Map(),
    knots = new Map();
  for (const [n, { row, kind, corners }] of NET.entries()) {
    for (const p of corners)
      knots.set(p.join(), { p, open: kind === 'open' || knots.get(p.join())?.open });
    if (kind === 'open') {
      for (let i = 0; i < 3; i++) {
        const pair = [corners[i], corners[(i + 1) % 3]].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        bars.set(pair.join('|'), pair);
      }
      continue;
    }
    const color = tint(kind === 'olive' ? OLIVE : SILVER, 0.95 + ((n * 5 + row * 3) % 7) * 0.016);
    if (near) cushion(out, corners, color, kind === 'silver' ? 0.34 : 0.2);
    else face(out, 'etfe', corners, color);
    // The top row and the upper corners stand free above the terraces: they have a back.
    if (row >= 8)
      face(
        out,
        'etfe',
        [corners[0], corners[2], corners[1]].map(([a, y, d]) => [a, y, d + 0.2]),
        tint(SILVER, 0.8),
      );
  }
  for (const [a, b] of bars.values()) {
    if (tier === 'skyline' && a[1] !== b[1]) continue;
    bar(out, southeast, a, b, a[1] === b[1] ? 0.32 : 0.2, near);
  }
  // Ground floor: beam, struts, the perforated wall with its three doors and the dark wall next to it.
  for (const [a, b] of [
    [-EDGE, -10.1],
    [6.4, 17.3],
  ])
    bar(out, southeast, [a, level(1), 0.2], [b, level(1), 0.2], 0.36, near);
  if (tier !== 'skyline')
    for (const [u, foot] of STRUTS)
      bar(out, southeast, [foot, level(0) - 0.1, 0.1], knot(1, u), 0.24, near);
  quad(
    out,
    'wall',
    [
      southeast(-10.1, level(0), 0.05),
      southeast(4.6, level(0), 0.05),
      southeast(6.4, level(1), 0.05),
      southeast(-10.1, level(1), 0.05),
    ],
    [0, 0, 1],
    PERFORATED,
  );
  box(out, 'wall', [-10.1, level(0) - 0.05, 18.3], [4.6, level(1), 21.8], tint(PERFORATED, 0.8));
  box(out, 'wall', [4.6, level(0) - 0.05, 18.3], [8, level(1), 21.3], PANEL);
  if (!near) return;
  for (const u of [-7.3, -2.3, 2.7])
    box(
      out,
      'wall',
      [u, level(0), 21.8],
      [u + 1.45, level(0) + 2.4, 21.9],
      tint(PERFORATED, 0.78),
    );
  for (const { p, open } of knots.values()) plate(out, southeast, p, open ? 0.42 : 0.34);
}

/** The open net before the dark northwest wall, with the floor beams. */
function openNet(out, tier) {
  const near = tier === 'master';
  const step = tier === 'skyline' ? 2 : 1,
    pitch = (2 * EDGE) / 8;
  // Even levels have a knot at the corner, as in the photographs.
  const row = (k) => {
    const shifted = Math.floor(k / step) % 2 === 0;
    const list = [];
    for (let u = shifted ? -EDGE : -EDGE + pitch / 2; u <= EDGE + 0.01; u += pitch) list.push(u);
    return list;
  };
  for (let k = tier === 'skyline' ? 2 : 1; k <= TOP; k += step) {
    bar(out, northwest, [-EDGE, level(k), 0.12], [EDGE, level(k), 0.12], 0.42, near);
    if (k + step > TOP) break;
    const lo = row(k),
      hi = row(k + step);
    for (const a of lo)
      for (const b of hi)
        if (Math.abs(a - b) < pitch * 0.6)
          bar(out, northwest, [a, level(k), 0], [b, level(k + step), 0], 0.18, near);
    if (near) for (const u of lo) plate(out, northwest, [u, level(k), 0]);
  }
  if (near)
    for (const u of row(1))
      for (const s of [-1, 1])
        bar(out, northwest, [u + (s * pitch) / 2, 0.3, 0], [u, level(1), 0], 0.18, true);
}

/** The rooms: a dark block behind every side, with floors, windows and the roof. */
function rooms(out, tier) {
  const near = tier === 'master';
  box(out, 'ground', [-21.9, -0.9, -21.9], [21.9, 0.3, 21.9], STONE);
  const roof = level(TOP) - 0.9,
    front = 17.9;
  box(out, 'glass', [-19.4, 0.3, -19.6], [19.4, level(2), front], NIGHT);
  box(out, 'wall', [-20.9, level(2) - 0.45, -20.7], [20.9, level(2), front], PANEL);
  box(out, 'wall', [-20.9, level(2), -20.7], [20.9, level(9), front], PANEL);
  // Behind the free top row of the net the roof is one story lower.
  box(out, 'wall', [-20.9, level(9), -20.7], [20.9, roof, 9], PANEL);
  box(out, 'roof', [-20.9, level(9), 9], [20.9, level(9) + 0.1, front], PLANT);
  box(out, 'roof', [-20.9, roof, -20.7], [20.9, roof + 0.1, 9], PLANT);
  if (tier !== 'skyline') {
    // Floors that reach the net, as far as the hollows leave room.
    for (const [k, west, east] of [
      [1, 8, 10.1],
      [2, -10.4, 21.4],
      [3, -7.9, 7.9],
      [4, -21.4, 9.5],
      [5, -7.4, 21.4],
      [6, -8.9, 21.4],
      [7, -21.4, 21.4],
      [8, -21.4, 21.4],
      [9, -21.4, 21.4],
    ]) {
      if (near) box(out, 'steel', [west, level(k) - 0.28, 20.7], [east, level(k) + 0.1, 21.2], GREEN);
      if (near || k > 3)
        box(out, 'wall', [west, level(k) - 0.2, front], [east, level(k), 20.7], tint(PANEL, 1.4));
    }
    for (const x of [-7.25, 7.25])
      box(out, 'steel', [x - 0.3, 0.3, 20.1], [x + 0.3, level(9), 20.68], GREEN);
    // Bands of window in the northwest wall, the tall dark recess beside its middle and the glass corner.
    for (let k = 2; k < 9; k++)
      for (const [a, b] of [
        [-3, 3.4],
        [8, 18],
      ])
        if ((k * 3 + Math.round(a)) % 4 !== 0)
          quad(
            out,
            'glass',
            [
              northwest(a, level(k) + 1.5, 1.14),
              northwest(b, level(k) + 1.5, 1.14),
              northwest(b, level(k) + 2.3, 1.14),
              northwest(a, level(k) + 2.3, 1.14),
            ],
            [0, 0, -1],
            BLUE,
          );
    box(out, 'glass', [3.6, level(1), -20.76], [6.6, level(9), -20.7], NIGHT);
    box(out, 'glass', [13, level(2), -20.76], [20.9, level(9), -20.7], tint(BLUE, 0.4));
  }
  // Roof: rows of solar panels and the stair and plant house.
  box(out, 'wall', [-5, roof, -9], [5, roof + 0.85, 3], tint(STONE, 0.8));
  const rows = near ? 6 : 3;
  for (const west of [-19, 7])
    for (let i = 0; i < rows; i++) {
      const z = -19 + (26 / rows) * i,
        y = roof + 0.15;
      const p = [
        [west, y, z + 16 / rows],
        [west + 12, y, z + 16 / rows],
        [west + 12, y + 0.6, z],
        [west, y + 0.6, z],
      ];
      quad(out, 'glass', p, normalFor(p[0], p[1], p[2]), CELLS);
      const q = [p[3], p[2], [west + 12, y, z], [west, y, z]];
      quad(out, 'steel', q, normalFor(q[0], q[1], q[2]), tint(STONE, 0.7));
    }
}

/** An end frame in its own plane: double columns, the two-story truss and seven bays of hangers. */
function endFrame(out, tier, x, hangers) {
  const near = tier === 'master';
  const inner = 17.9,
    pitch = (2 * inner) / 7,
    s = Math.sign(x);
  for (const z of [-21.4, -inner, inner, 21.4])
    box(out, 'steel', [x - 0.35, 0.3, z - 0.42], [x + 0.35, level(TOP), z + 0.42], GREEN);
  for (const y of hangers ? [level(8) - 0.4, level(TOP) - 0.75] : [level(TOP) - 0.75])
    box(out, 'steel', [x - 0.33, y, -inner], [x + 0.33, y + 0.75, inner], GREEN);
  if (tier === 'skyline') return;
  for (const side of [-1, 1])
    for (let k = 1; k < TOP; k++) {
      const a = [x, level(k) + 0.4, side * 21.1],
        b = [x, level(k + 1) - 0.5, side * 18.2];
      if (near) {
        beam(out, 'steel', a, b, 0.32, 0.32, GREEN);
        box(
          out,
          'steel',
          [x - 0.2, level(k) - 0.2, side > 0 ? 18.3 : -21],
          [x + 0.2, level(k) + 0.2, side > 0 ? 21 : -18.3],
          GREEN,
        );
      }
    }
  for (let i = 0; i <= 7; i++) {
    const z = -inner + i * pitch;
    if (hangers && i > 0 && i < 7) {
      box(
        out,
        'steel',
        [x - 0.26, level(8), z - 0.26],
        [x + 0.26, level(TOP) - 0.7, z + 0.26],
        GREEN,
      );
      if (near) {
        tube(out, 'steel', [x, level(2) - 0.8, z], [x, level(8), z], 0.15, GREEN, 6);
        for (let k = 2; k < 8; k++)
          box(
            out,
            'steel',
            [x - s * 0.75 - 0.35, level(k) - 0.3, z - 0.24],
            [x - s * 0.75 + 1.0, level(k) + 0.3, z + 0.24],
            GREEN,
          );
      } else
        box(out, 'steel', [x - 0.13, level(2), z - 0.13], [x + 0.13, level(8), z + 0.13], GREEN);
    }
    // The diagonals rise towards the columns.
    if (i < 7 && i !== 3 && hangers) {
      const down = i < 3 ? z + pitch : z,
        up = i < 3 ? z : z + pitch;
      beam(out, 'steel', [x, level(8) + 0.2, down], [x, level(TOP) - 0.5, up], 0.46, 0.4, GREEN);
    }
  }
}

/** The northeast side: blue panes and louvered bands of the hung floors behind the frame. */
function glassSide(out, tier) {
  const near = tier === 'master';
  const inner = 17.9,
    x = 20.96;
  for (let k = 2; k < TOP; k++) {
    const y = level(k),
      top = k === TOP - 1 ? level(TOP) - 0.95 : level(k + 1),
      south = k === TOP - 1 ? 9 : inner; // the terrace behind the top row of the net is open
    box(out, 'glass', [x, y + 0.55, -inner], [x + 0.06, top - 0.55, south], tint(BLUE, 0.9 + (k % 3) * 0.1));
    if (!near) continue;
    for (const lift of [-0.38, -0.08, 0.22])
      box(
        out,
        'wall',
        [x, y + lift, -inner],
        [x + 0.16, y + lift + 0.17, south],
        tint(PANEL, 2.2),
      );
    for (let i = 0; i < 21; i++) {
      const z = -inner + (2 * inner * i) / 21;
      if (i % 3 === 0 || z > south) continue;
      box(out, 'steel', [x + 0.06, y + 0.55, z - 0.04], [x + 0.13, top - 0.55, z + 0.04], tint(BLUE, 0.6));
    }
  }
}

/** The southwest side: upright lens-shaped cushions of the cloud system, two to a bay. */
function cloudSide(out, tier) {
  const count = tier === 'skyline' ? 7 : 14,
    inner = 17.4,
    parts = tier === 'master' ? 4 : 2;
  const y0 = level(2),
    y1 = level(TOP) - 0.9;
  for (let i = 0; i < count; i++) {
    const z0 = -inner + (2 * inner * i) / count + 0.12,
      width = (2 * inner) / count - 0.24;
    const profile = [];
    for (let j = 0; j <= parts; j++) {
      const t = j / parts;
      profile.push([-21.35 - 0.95 * 4 * t * (1 - t), z0 + width * t]);
    }
    for (let j = 0; j < parts; j++) {
      const [xa, za] = profile[j],
        [xb, zb] = profile[j + 1];
      const p = [
        [xa, y0, za],
        [xb, y0, zb],
        [xb, y1, zb],
        [xa, y1, za],
      ];
      quad(out, 'etfe', p, normalFor(p[0], p[1], p[2]), tint(SILVER, 0.93 + (i % 3) * 0.04));
    }
    for (const [y, up] of [
      [y0, false],
      [y1, true],
    ]) {
      const cap = profile.map(([a, b]) => [a, y, b]);
      if (up) cap.reverse();
      if (cap.length > 2)
        out.addConvexPolygon(
          'etfe',
          'palette:#ffffff',
          cap,
          [0, up ? 1 : -1, 0],
          (p) => [p[0], p[2]],
          SILVER,
        );
    }
  }
  box(out, 'wall', [-21.35, y0 - 0.1, -inner], [-20.9, y1 + 0.02, inner], GREEN_DEEP);
}

function asset(out, tier) {
  rooms(out, tier);
  cushionNet(out, tier);
  openNet(out, tier);
  glassSide(out, tier);
  endFrame(out, tier, 21.55, true);
  endFrame(out, tier, -21.55, false);
  cloudSide(out, tier);
  // The top beam runs the whole way over the northwest net, but to the southeast only behind the cushions.
  box(out, 'steel', [-21.2, level(TOP) - 0.42, -21.9], [21.2, level(TOP), -21.4], GREEN);
  box(out, 'steel', [-7.4, level(TOP) - 0.4, 21.3], [7.1, level(TOP) - 0.02, 21.7], GREEN);
}
export const buildMaster = layered((out) => asset(out, 'master'));
export const buildDistrict = layered((out) => asset(out, 'district'));
export const buildSkyline = layered((out) => asset(out, 'skyline'));
