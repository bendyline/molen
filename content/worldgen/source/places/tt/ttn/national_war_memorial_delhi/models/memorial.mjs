/** Central Courts of the National War Memorial. +Z faces India Gate along the approach. */
import {
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.83, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.76, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.54 },
  lawn: { slot: 'foundation', localRef: 'palette:#fcfffc', roughness: 0.95, metallic: 0 },
  leaves: { slot: 'wall', localRef: 'palette:#fffcff', roughness: 0.94, metallic: 0 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.88, metallic: 0 },
  glow: { slot: 'trim', localRef: 'palette:#fffdfc', roughness: 0.74, metallic: 0 },
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
/** Floor of the sunken court; the 21 mapped steps in the west climb from it to the ground. */
const court = -3.1;
/** Floor of the covered gallery, a few low steps above the court. */
const walk = -2.8;
const roofEdge = -0.15;
const red = rgb('a9634d');
const darkRed = rgb('8d4b43');
const tablet = rgb('96554b');
const plinth = rgb('b6735c');
const pale = rgb('cbbfaa');
const paleShade = rgb('b3a893');
const path = rgb('c7b19a');
const grey = rgb('b7b4a8');
const lawn = rgb('8a985f');
const plantedRoof = rgb('697749');
const bronze = rgb('5f4a3a');
const leaf = [rgb('68844b'), rgb('749151'), rgb('788f59')];
const bark = rgb('a38a6c');
const steelWhite = rgb('dcdcd8');
/** Angles run from +x (south) toward +z (west). The western stair fills this wedge of the ring. */
const STAIR = [72 * DEG, 108 * DEG];
/** Mapped arcs of the name walls: the inner and the outer ring. */
const INNER_WALLS = [
  [-38, -4],
  [4, 36],
  [47, 69],
  [110, 134],
  [144, 179],
  [187, 219],
  [230, 262],
  [282, 312],
];
const OUTER_WALLS = [
  [-38, -3],
  [3, 37],
  [43, 68],
  [111, 137],
  [143, 179],
  [186, 220],
  [226, 258],
  [280, 316],
];
const point = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];

/** Annular top, with an optional change of height from inner to outer edge. */
function band(out, slot, radii, heights, start, end, count, color) {
  const [inner, outer] = radii;
  const [low, high] = heights;
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * (end - start);
    const b = start + ((i + 1) / count) * (end - start);
    quad4(
      out,
      slot,
      point(inner, a, low),
      point(inner, b, low),
      point(outer, b, high),
      point(outer, a, high),
      color,
    );
  }
}

function curvedWall(out, slot, r, width, bottom, top, start, end, count, color) {
  const outer = r + width;
  band(out, slot, [r, outer], [top, top], start, end, count, color);
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * (end - start);
    const b = start + ((i + 1) / count) * (end - start);
    quad4(
      out,
      slot,
      point(r, a, bottom),
      point(r, b, bottom),
      point(r, b, top),
      point(r, a, top),
      color,
    );
    quad4(
      out,
      slot,
      point(outer, b, bottom),
      point(outer, a, bottom),
      point(outer, a, top),
      point(outer, b, top),
      color,
    );
  }
  if (end - start >= TAU - 0.00001) return;
  quad4(
    out,
    slot,
    point(outer, start, bottom),
    point(r, start, bottom),
    point(r, start, top),
    point(outer, start, top),
    color,
  );
  quad4(
    out,
    slot,
    point(r, end, bottom),
    point(outer, end, bottom),
    point(outer, end, top),
    point(r, end, top),
    color,
  );
}

/** An upright wall along a radius, from r0 to r1, whose top follows two heights. */
function radialWall(out, slot, angle, r0, r1, bottom, [top0, top1], width, color) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const at = (r, side, y) => [r * c - (side * width * s) / 2, y, r * s + (side * width * c) / 2];
  const ring = (y0, y1) => [at(r0, -1, y0), at(r1, -1, y1), at(r1, 1, y1), at(r0, 1, y0)];
  const low = ring(bottom, bottom),
    high = ring(top0, top1);
  quad4(out, slot, high[3], high[2], high[1], high[0], color);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(out, slot, low[i], high[i], high[k], low[k], color);
  }
}

function obelisk(out, segments, close) {
  const disc = (y0, y1, r, color) =>
    profile(
      out,
      [
        [y0, r, r],
        [y1, r, r, 'stone', color],
      ],
      segments,
    );
  disc(court - 0.17, court + 0.14, 6.4, plinth);
  disc(court + 0.14, court + 0.32, 4.6, red);
  disc(court + 0.32, court + 0.5, 3.5, plinth);
  const square = (y, w) => [
    [-w, y, w],
    [w, y, w],
    [w, y, -w],
    [-w, y, -w],
  ];
  loft(
    out,
    'stone',
    [
      square(court + 0.49, 1.7),
      square(court + 1.5, 1.7),
      square(court + 1.55, 1.18),
      square(court + 14.1, 0.78),
      square(court + 14.35, 0.9),
      square(court + 14.55, 0.9),
    ],
    red,
  );
  // The national emblem: a drum with the four lions, in dark bronze.
  loft(
    out,
    'bronze',
    [
      square(court + 14.54, 0.42),
      square(court + 14.8, 0.42),
      square(court + 14.9, 0.34),
      square(court + 15.2, 0.62),
      square(court + 15.5, 0.4),
    ],
    bronze,
  );
  box(out, 'bronze', [-0.63, court + 0.49, 2.0], [0.63, court + 0.95, 3.0], bronze);
  if (close) sphere(out, 'glow', [0, court + 1.12, 2.5], [0.24, 0.27, 0.19], rgb('f7b351'), 7, 4);
}

/** The gallery under a planted roof round the court, open to the east and walled beside the stair. */
function gallery(out, detail) {
  const steps = { skyline: 10, district: 22, street: 44 }[detail];
  const [from, to] = [STAIR[1], STAIR[0] + TAU];
  // Roof from the mapped grass ring (way 1024422181, r 31.7 to 39.7), sloping up to the ring path.
  band(out, 'lawn', [31.7, 39.7], [roofEdge, 0.02], from, to, steps, plantedRoof);
  const covered = [164 * DEG, 376 * DEG];
  const wall = (r, y0, y1, a, b, n, color, slot = 'wall') =>
    curvedWall(out, slot, r, 0.45, y0, y1, a, b, n, color);
  const share = (a, b) => Math.max(2, Math.round((steps * (b - a)) / (to - from)));
  // Solid pale walls beside the stair, the open front with its edge beam in the east.
  wall(31.72, walk - 0.2, roofEdge - 0.03, from, covered[0], share(from, covered[0]), pale);
  wall(31.72, walk - 0.2, roofEdge - 0.03, covered[1], to, share(covered[1], to), pale);
  wall(31.72, -0.62, roofEdge - 0.03, ...covered, share(...covered), pale);
  wall(38.4, walk - 0.2, roofEdge - 0.4, ...covered, share(...covered), paleShade);
  // Underside of the roof.
  for (let i = 0, n = share(...covered); i < n; i++) {
    const a = covered[0] + ((covered[1] - covered[0]) * i) / n,
      b = covered[0] + ((covered[1] - covered[0]) * (i + 1)) / n;
    quad4(
      out,
      'wall',
      point(31.9, a, -0.6),
      point(38.6, a, -0.6),
      point(38.6, b, -0.6),
      point(31.9, b, -0.6),
      paleShade,
    );
  }
  for (const a of STAIR) {
    radialWall(out, 'wall', a, 31.75, 39.6, -0.6, [0.32, 0.32], 0.5, pale);
    radialWall(out, 'wall', a, 20.4, 32.1, court - 0.3, [court + 0.5, 0.32], 0.5, pale);
  }
  if (detail === 'skyline') return;
  const bays = detail === 'street' ? 20 : 12;
  for (let i = 0; i <= bays; i++) {
    const a = covered[0] + ((covered[1] - covered[0]) * i) / bays;
    radialWall(out, 'wall', a, 32.0, 32.6, walk, [-0.6, -0.6], 0.55, pale);
  }
  if (detail !== 'street') return;
  // Six bronze murals on the back wall.
  for (let i = 0; i < 6; i++) {
    const middle = covered[0] + ((covered[1] - covered[0]) * (i + 0.5)) / 6;
    curvedWall(out, 'bronze', 38.3, 0.06, walk + 0.35, walk + 1.75, middle - 0.09, middle + 0.09, 4, bronze);
  }
}

/** One name wall: rows of red granite tablets face away from the court, a planted bank lies behind. */
function nameWall(out, inner, outer, [start, end], detail) {
  const a0 = start * DEG,
    a1 = end * DEG;
  const n = Math.max(2, Math.round((end - start) / { skyline: 20, district: 11, street: 4.5 }[detail]));
  const top = 1.8,
    lean = 0.55;
  const rows = detail === 'street' ? 9 : 1;
  const foot = detail === 'skyline' ? -0.1 : 0.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n,
      b = a0 + ((a1 - a0) * (i + 1)) / n;
    const strip = (slot, r0, y0, r1, y1, color) =>
      quad4(out, slot, point(r0, b, y0), point(r0, a, y0), point(r1, a, y1), point(r1, b, y1), color);
    // Plinth course, then the raked rows, each a little behind the one below.
    if (detail !== 'skyline') {
      strip('granite', outer + 0.3, -0.1, outer + 0.3, foot, plinth);
      strip('granite', outer + 0.3, foot, outer, foot, plinth);
    }
    for (let k = 0; k < rows; k++) {
      const y0 = foot + ((top - foot) * k) / rows,
        y1 = foot + ((top - foot) * (k + 1)) / rows;
      const r0 = outer - (lean * k) / rows,
        r1 = outer - (lean * (k + 1)) / rows;
      if (rows === 1) strip('granite', r0, y0, r1, y1, tablet);
      else {
        strip('granite', r0, y0, r0, y1 - 0.045, i % 2 === k % 2 ? tablet : darkRed);
        strip('granite', r0, y1 - 0.045, r1, y1, plinth);
      }
    }
    // Planted top and inner slope.
    strip('lawn', outer - lean, top, inner + 0.9, top, plantedRoof);
    strip('lawn', inner + 0.9, top, inner, -0.02, plantedRoof);
  }
  for (const [a, flip] of [
    [a0, false],
    [a1, true],
  ]) {
    if (detail === 'skyline') break;
    const ring = [
      point(outer + 0.3, a, -0.1),
      point(outer + 0.3, a, foot),
      point(outer - lean, a, top),
      point(inner + 0.9, a, top),
      point(inner, a, -0.1),
    ];
    fan(out, 'granite', flip ? [...ring].reverse() : ring, plinth);
  }
}

/** The mapped western stair: 21 steps from the ground at r 33 down to the court at r 20.8. */
function stair(out, detail) {
  const [a, b] = STAIR;
  const n = detail === 'street' ? 21 : 1;
  const seg = detail === 'skyline' ? 2 : 5;
  if (n === 1) {
    band(out, 'granite', [20.8, 33.2], [court, 0], a, b, seg, red);
  } else
    for (let k = 0; k < n; k++) {
      const r0 = 20.8 + (12.4 * k) / n,
        r1 = 20.8 + (12.4 * (k + 1)) / n;
      const y = court + (-court * (k + 1)) / n;
      band(out, 'granite', [r0, r1], [y, y], a, b, seg, k % 2 ? red : plinth);
      for (let i = 0; i < seg; i++) {
        const p = a + ((b - a) * i) / seg,
          q = a + ((b - a) * (i + 1)) / seg;
        const under = y + court / n;
        quad4(out, 'granite', point(r0, p, under), point(r0, q, under), point(r0, q, y), point(r0, p, y), darkRed);
      }
    }
  band(out, 'paving', [33.2, 40], [0, -0.05], a, b, seg, path);
}

/** Four flags beside the east opening: the nation and the three services. */
function flags(out, detail) {
  const list = [
    [-5, 14, ['d98a45', 'e8e6dc', '4d7a46']],
    [-1.9, 11, ['b04a45']],
    [2, 11, ['e6e6e2']],
    [4.6, 11, ['8fb4d0']],
  ];
  for (const [x, height, colors] of list) {
    const z = -43;
    box(out, 'bronze', [x - 0.07, 0, z - 0.07], [x + 0.07, height, z + 0.07], steelWhite);
    if (detail === 'skyline') continue;
    const drop = 2.6 / colors.length;
    for (const [i, hex] of colors.entries())
      box(
        out,
        'leaves',
        [x + 0.08, height - 0.3 - (i + 1) * drop, z - 0.05],
        [x + 0.95, height - 0.3 - i * drop, z + 0.05],
        rgb(hex),
      );
  }
}

function sentinelTrees(out, detail) {
  const count = detail === 'street' ? 56 : 36;
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count;
    if (Math.abs(a - Math.PI / 2) < 0.14 || Math.abs(a - (3 * Math.PI) / 2) < 0.12) continue;
    const [x, , z] = point(93.5 - (i % 2) * 3.8, a, 0);
    box(out, 'wood', [x - 0.21, -0.08, z - 0.21], [x + 0.21, 3.1, z + 0.21], bark);
    sphere(
      out,
      'leaves',
      [x, 4.1, z],
      [2.65, 2.95, 2.5],
      leaf[i % leaf.length],
      detail === 'street' ? 8 : 6,
      4,
    );
  }
}

function westApproach(out, kerbs) {
  const stations = [[86.55, 0.025, 8.3], [104, 0.02, 7.9], [126, -0.19, 5.9], [139.25, -0.32, 5.7]];
  for (let i = 1; i < stations.length; i++) {
    const [from, low, a] = stations[i - 1];
    const [to, high, b] = stations[i];
    quad4(out, 'paving', [-a, low, from], [-b, high, to], [b, high, to], [a, low, from], path);
    if (!kerbs) continue;
    // Kerbs that carry both edges down into the ground.
    for (const side of [-1, 1]) {
      const kerb = [
        [side * a, low, from],
        [side * b, high, to],
        [side * b, high - 1.6, to],
        [side * a, low - 1.6, from],
      ];
      quad4(out, 'paving', ...(side > 0 ? kerb.reverse() : kerb), path);
    }
  }
  const [end, y, half] = stations.at(-1);
  quad4(out, 'paving', [-half, y - 1.6, end], [half, y - 1.6, end], [half, y, end], [-half, y, end], path);
}

export function buildMemorial(out, detail = 'street') {
  const close = detail === 'street';
  const skyline = detail === 'skyline';
  const segments = skyline ? 14 : close ? 48 : 28;
  const [from, to] = [STAIR[1], STAIR[0] + TAU];
  const arc = Math.round(segments * 0.9);
  // Court: pale grey stone, then the red ring that steps up to the gallery walk.
  profile(
    out,
    [
      [court - 0.19, 19.5, 19.5],
      [court, 19.5, 19.5, 'paving', grey],
    ],
    segments,
  );
  band(out, 'granite', [19.5, 20.8], [court, court], 0, TAU, segments, red);
  const treads = close ? [20.8, 23.2, 25.6, 28] : [20.8, 28];
  for (let k = 0; k + 1 < treads.length; k++) {
    const y = court + ((walk - court) * k) / (treads.length - 1);
    const next = court + ((walk - court) * (k + 1)) / (treads.length - 1);
    band(out, 'granite', [treads[k], treads[k + 1]], [y, close ? y : next], from, to, arc, red);
    if (!close) continue;
    for (let i = 0; i < arc; i++) {
      const p = from + ((to - from) * i) / arc,
        q = from + ((to - from) * (i + 1)) / arc,
        r = treads[k + 1];
      quad4(out, 'granite', point(r, p, y), point(r, q, y), point(r, q, next), point(r, p, next), darkRed);
    }
  }
  band(out, 'granite', [28, 38.6], [walk, walk], from, to, arc, red);
  stair(out, detail);
  if (close) {
    // Grass arcs in the paving, as mapped: six round the obelisk, four in the eastern half.
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 + 6) * DEG;
      band(out, 'lawn', [7.2, 9], [court + 0.05, court + 0.05], a, a + 48 * DEG, 5, lawn);
    }
    for (const [a, b] of [
      [212, 231],
      [234, 267],
      [272, 307],
      [310, 326],
    ])
      band(out, 'lawn', [25.7, 27.4], [walk - 0.05, walk - 0.05], a * DEG, b * DEG, 5, lawn);
  }
  // One paved floor under the level rings outside the court; the lawns lie 5 cm above it.
  const floor = -0.05;
  band(out, 'paving', [19.2, 39.6], [court - 0.06, court - 0.06], 0, TAU, segments, darkRed);
  band(out, 'paving', [39.7, 86.65], [floor, floor], 0, TAU, segments, path);
  for (const range of INNER_WALLS) nameWall(out, 46.3, 49.8, range, detail);
  for (const range of OUTER_WALLS) nameWall(out, 61, 64.6, range, detail);
  for (const [start, end] of INNER_WALLS)
    band(out, 'lawn', [50.4, 57.9], [0, 0], start * DEG, end * DEG, skyline ? 2 : 5, lawn);
  const quarter = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const gap = i === 1 ? 0.11 : 0.036;
    const nextGap = i === 0 ? 0.11 : 0.036;
    // Lawn quarters inside the promenade, the mapped footway ring way 1024424765 (r 83.2 to 86.7).
    band(out, 'lawn', [73, 83.15], [0, 0], i * quarter + gap, (i + 1) * quarter - nextGap, Math.ceil(segments / 4), lawn);
  }
  // The outer lawn ends inside the levelled ground (r 96) and its rim runs down into it.
  if (skyline) band(out, 'lawn', [86.65, 97], [0, -0.4], 0, TAU, segments, lawn);
  else {
    band(out, 'lawn', [86.65, 95], [0, -0.04], 0, TAU, segments, lawn);
    band(out, 'lawn', [95, 98], [-0.04, -0.75], 0, TAU, segments, lawn);
  }
  westApproach(out, !skyline);
  obelisk(out, segments, close);
  gallery(out, detail);
  flags(out, detail);
  if (!skyline) sentinelTrees(out, detail);
}

export const buildSkyline = (out) => buildMemorial(out, 'skyline');
export const buildDistrict = (out) => buildMemorial(out, 'district');
