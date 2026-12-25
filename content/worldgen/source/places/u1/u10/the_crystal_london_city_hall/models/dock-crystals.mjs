import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.16 },
  frame: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.53, metallic: 0.19 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.19 },
  solar: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.76, metallic: 0.12 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.96, metallic: 0 },
};

// +X is north and +Z is towards Royal Victoria Dock. Each wing is ordered SW, SE, NE, NW.
const wings = {
  south: {
    grade: [
      [-44.58, 0, -10.37],
      [-46.06, 0, 35.17],
      [-1.16, 0, 25.69],
      [1.84, 0, -20.48],
    ],
    rim: [
      [-44.8, 12.96, -12],
      [-46, 16.11, 32],
      [-1.5, 12.92, 24.15],
      [2, 10.64, -21.8],
    ],
    trayEdge: [
      [-40.3, 13.29, -8.9],
      [-37.9, 17.4, 22.7],
      [-3.75, 13.14, 22.85],
      [-8.4, 14.53, -7.6],
    ],
    tray: [
      [-39.5, 13.27, -7.8],
      [-37, 17.91, 21],
      [-5, 13, 21.8],
      [-9.5, 15.04, -6.3],
    ],
    centralSkylight: [
      [-32.9, 13.57, -4.1],
      [-28.7, 16.74, 18.6],
      [-11.4, 13.59, 17.9],
      [-16.8, 14.2, -1.1],
    ],
    waist: [
      [-41.99, 4.35, -8.29],
      [-43.29, 4.95, 31.79],
      [-3.78, 4.12, 23.45],
      [-1.14, 4.49, -17.18],
    ],
  },
  north: {
    grade: [
      [2.6, 0, -32.28],
      [-0.38, 0, 14.47],
      [43.56, 0, 29.51],
      [46.35, 0, -17.16],
    ],
    rim: [
      [3, 10.11, -34],
      [1, 12.46, 12.5],
      [43.7, 14.41, 24.7],
      [46, 9.08, -19.2],
    ],
    trayEdge: [
      [12.7, 13.06, -20.5],
      [4.6, 12.8, 10.9],
      [36.2, 15.48, 15],
      [44, 9.13, -17.2],
    ],
    tray: [
      [14, 12.81, -18.5],
      [6.2, 12.37, 9.4],
      [33.9, 15.91, 12.1],
      [42.4, 9.46, -15.8],
    ],
    waist: [
      [5.05, 3.75, -28.53],
      [2.43, 4.31, 12.61],
      [41.09, 4.84, 25.85],
      [43.55, 3.8, -15.22],
    ],
  },
};
const atrium = {
  floor: [
    [-4.28, 0, -25],
    [-0.4, 0, 17.65],
    [6.6, 0, 15.1],
    [7.1, 0, -23],
  ],
  transom: [
    [-4.28, 4, -25],
    [-0.4, 3.54, 17.65],
    [6.6, 3.38, 15.1],
    [7.1, 4, -23],
  ],
  roof: [
    [-4.7, 8.85, -23.4],
    [-0.5, 6.2, 17.7],
    [6.8, 5.9, 14.6],
    [8, 9.15, -23],
  ],
};
const silver = rgb('a9b6bd');
const frame = rgb('626f75');
const roofEdge = rgb('c0cacb');
const roofLip = rgb('819091');
const trough = rgb('535d62');
const solar = [rgb('353f48'), rgb('39454e'), rgb('404d55')];
// From above the south tray is as pale as the metal round it; the north one stays darker.
const trays = {
  south: [rgb('838c91'), rgb('8d969a'), rgb('798287')],
  north: [rgb('545e66'), rgb('4c565e'), rgb('545e66')],
};
// The west recess drops 3.8 m below the entrance floor (the service yard in the 1 m terrain).
const FOOTING = -4.3;
const plinth = rgb('646965');
const entryGlass = ['526b68', '6f807a', '657873', '62797a', '536865'].map(rgb);
const SHOP = '35474a',
  SKIRT = '8796a3',
  SLATE = '414b56',
  GREEN = '3c5147',
  LEAF = '4c6256',
  NAVY = '31475a',
  SKY = 'a3b8c4';
/**
 * The facets of each façade, S E N W, as the photographs from the dock and the cable car show them: glass of
 * different tint and sheen meets along slanting lines from corner to corner. A cut is the height at its
 * left and right end, 0 at the foot and 1 at the top; the tints go from the lowest facet upward.
 */
const facets = {
  south: [
    { lower: [[0.03, 0.4], [SHOP, SLATE]], upper: [[0.02, 0.72], [SLATE, GREEN]] },
    {
      lower: [[0.03, 0.93], [SHOP, SKIRT]],
      upper: [[0.62, 0.04], [0.97, 0.55], [SLATE, LEAF, NAVY]],
    },
    { lower: [[0.9, 0.2], [SHOP, NAVY]], upper: [[0.9, 0.15], ['3c5a72', NAVY]] },
    { lower: [[0.04, 0.6], [SHOP, SLATE]], upper: [[0.1, 0.55], [0.5, 0.96], [SLATE, GREEN, '4c5863']] },
  ],
  north: [
    { lower: [[0.5, 0.04], [SHOP, SLATE]], upper: [[0.75, 0.2], [GREEN, '4c5863']] },
    {
      lower: [[0.93, 0.04], [SHOP, SKIRT]],
      upper: [[0.06, 0.95], [0.3, 0.98], [GREEN, '83a0af', SKY]],
    },
    { lower: [[0.05, 0.9], [SHOP, SKIRT]], upper: [[0.94, 0.12], ['4d565c', '66737b']] },
    { lower: [[0.6, 0.05], [SHOP, SLATE]], upper: [[0.12, 0.7], [SLATE, GREEN]] },
  ],
};
const facetOf = (rows) => ({ cuts: rows.slice(0, -1), tints: rows.at(-1).map(rgb) });

const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const vertically = ([x, y, z], d) => [x, y + d, z];
const mean = (points) =>
  points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);

function face(out, slot, points, color, direction) {
  if (points.length === 4) {
    face(out, slot, points.slice(0, 3), color, direction);
    face(out, slot, [points[0], points[2], points[3]], color, direction);
    return;
  }
  let normal = normalFor(...points.slice(0, 3));
  if (normal.reduce((dot, value, i) => dot + value * direction[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points.slice(0, 3));
  }
  const uv = points.map(([x, y, z]) => (slot === 'roof' ? [z, x] : [x + z, y]));
  out.addTriangle(slot, 'palette:#ffffff', points, normal, uv, color);
}

function sideDirection(center, side) {
  const [x, , z] = mean(side);
  return [x - center[0], 0, z - center[2]];
}

function vary(color, row, col, detail) {
  const shade = detail ? [0.96, 1.01, 1.04, 0.99, 1.02][(row * 2 + col * 3) % 5] : 1;
  return color.map((value) => Math.min(1, value * shade));
}

function mullion(out, a, b, outward, width, color = frame) {
  const [x, y, z] = b.map((value, i) => value - a[i]);
  const [u, , w] = outward;
  const perpendicular = [y * w, z * u - x * w, -y * u];
  const length = Math.hypot(...perpendicular);
  const n = Math.hypot(u, w);
  const offset = (point, sign) =>
    point.map(
      (value, i) =>
        value + (0.046 * outward[i]) / n + (sign * perpendicular[i] * width) / (2 * length),
    );
  face(out, 'frame', [offset(a, -1), offset(b, -1), offset(b, 1), offset(a, 1)], color, outward);
}

function glass(out, l0, r0, l1, r1, outward, scheme, bands, detail) {
  const pointAt = (u, v) => lerp(lerp(l0, r0, u), lerp(l1, r1, u), v);
  const divisions =
    detail === 0
      ? 1
      : Math.max(
          2,
          Math.round(Math.hypot(...r1.map((p, i) => p - l1[i])) / [1, 4.1, 2.25][detail]),
        );
  const corners = [[0, 0], ...bands, [1, 1]];
  for (let row = 0; row < corners.length - 1; row++) {
    const [v0, v1] = corners[row];
    const [w0, w1] = corners[row + 1];
    const base = scheme[row % scheme.length];
    for (let col = 0; col < divisions; col++) {
      const u = col / divisions;
      const q = (col + 1) / divisions;
      const a = pointAt(u, v0 + (v1 - v0) * u);
      const b = pointAt(q, v0 + (v1 - v0) * q);
      const c = pointAt(q, w0 + (w1 - w0) * q);
      const d = pointAt(u, w0 + (w1 - w0) * u);
      const color = vary(base, row, col, detail);
      face(out, 'glass', [a, b, c, d], color, outward);
      if (detail && col > 0) mullion(out, a, d, outward, detail === 2 ? 0.057 : 0.075);
    }
    if (detail && row > 0)
      mullion(out, pointAt(0, v0), pointAt(1, v1), outward, detail === 2 ? 0.07 : 0.085);
  }
}

function roof(out, wing, key, detail) {
  const tray = trays[key];
  const top = wing.rim;
  const edge = wing.trayEdge;
  const inset = wing.tray;
  const up = [0, 1, 0];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'roof', [top[i], top[j], edge[j], edge[i]], roofEdge, up);
    face(out, 'roof', [edge[i], edge[j], inset[j], inset[i]], i % 2 ? roofLip : key === 'south' ? rgb('6d777c') : trough, up);
    if (detail) {
      beam(out, 'frame', top[i], top[j], 0.12, 0.15, frame);
      beam(out, 'frame', edge[i], edge[j], 0.14, 0.13, silver);
    }
  }
  if (wing.centralSkylight) {
    const inner = wing.centralSkylight;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(out, 'solar', [inset[i], inset[j], inner[j], inner[i]], tray[i % 2], up);
      if (detail) beam(out, 'frame', inner[i], inner[j], 0.16, 0.19, silver);
    }
    face(out, 'solar', [inner[0], inner[1], inner[2]], tray[2], up);
    face(out, 'solar', [inner[0], inner[2], inner[3]], tray[0], up);
    if (detail) beam(out, 'frame', inner[0], inner[2], 0.11, 0.13, silver);
  } else {
    face(out, 'solar', [inset[0], inset[1], inset[3]], tray[0], up);
    face(out, 'solar', [inset[1], inset[2], inset[3]], tray[1], up);
    if (detail) beam(out, 'frame', inset[1], inset[3], 0.13, 0.24, roofLip);
  }
  if (detail > 0) {
    const c = wing.centralSkylight ?? inset;
    for (let j = 1; j < (detail === 2 ? 9 : 5); j++) {
      const t = j / (detail === 2 ? 9 : 5);
      const tail = vertically(lerp(c[0], c[3], t), 0.075);
      const head = vertically(lerp(c[1], c[2], t), 0.075);
      const crease = wing.centralSkylight
        ? vertically(lerp(c[0], c[2], t), 0.075)
        : vertically(lerp(c[1], c[3], t), 0.075);
      beam(out, 'solar', tail, crease, 0.07, 0.057, roofLip);
      beam(out, 'solar', crease, head, 0.07, 0.057, roofLip);
    }
  }
}

function volume(out, wing, key, detail) {
  const { grade, waist, rim } = wing;
  const center = mean(grade);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = [grade[i], grade[j]];
    const outward = sideDirection(center, side);
    const low = facetOf(facets[key][i].lower);
    const high = facetOf(facets[key][i].upper);
    glass(out, grade[i], grade[j], waist[i], waist[j], outward, low.tints, low.cuts, detail);
    glass(out, waist[i], waist[j], rim[i], rim[j], outward, high.tints, high.cuts, detail);
    face(
      out,
      'base',
      [vertically(grade[i], FOOTING), vertically(grade[j], FOOTING), grade[j], grade[i]],
      plinth,
      outward,
    );
    if (detail) {
      beam(out, 'frame', waist[i], waist[j], 0.15, 0.14, frame);
      beam(out, 'frame', grade[i], grade[j], 0.105, 0.115, frame);
      beam(out, 'frame', waist[i], rim[i], 0.14, 0.115, frame);
      beam(out, 'frame', grade[i], waist[i], 0.115, 0.105, silver);
    }
  }
  roof(out, wing, key, detail);
}

const civicLettering = {
  C: [
    [1, 0.85, 0.8, 1],
    [0.8, 1, 0.1, 1],
    [0.1, 1, 0.1, 0],
    [0.1, 0, 0.8, 0],
    [0.8, 0, 1, 0.15],
  ],
  I: [[0.5, 0, 0.5, 1]],
  T: [
    [0, 1, 1, 1],
    [0.5, 0, 0.5, 1],
  ],
  Y: [
    [0.1, 1, 0.5, 0.52],
    [0.9, 1, 0.5, 0.52],
    [0.5, 0.52, 0.5, 0],
  ],
  H: [
    [0.08, 0, 0.08, 1],
    [0.92, 0, 0.92, 1],
    [0.08, 0.5, 0.92, 0.5],
  ],
  A: [
    [0.07, 0, 0.5, 1],
    [0.5, 1, 0.93, 0],
    [0.28, 0.42, 0.72, 0.42],
  ],
  L: [
    [0.1, 1, 0.1, 0],
    [0.1, 0, 0.93, 0],
  ],
};

function labelEntrance(out, sign) {
  const word = 'CITY HALL';
  const ink = rgb('5b6e80');
  const point = (u, v) => lerp(lerp(sign[0], sign[1], u), lerp(sign[3], sign[2], u), v);
  for (const [i, letter] of Array.from(word).entries()) {
    for (const [a, b, c, d] of civicLettering[letter] ?? []) {
      const start = point(0.26 + i * 0.055 + a * 0.04, 0.24 + b * 0.51);
      const end = point(0.26 + i * 0.055 + c * 0.04, 0.24 + d * 0.51);
      mullion(out, start, end, [0, 0, 1], 0.045, ink);
    }
  }
}

function connector(out, detail) {
  const { floor, transom, roof } = atrium;
  const center = mean(floor);
  const up = [0, 1, 0];
  for (let i = 0; i < floor.length; i++) {
    const j = (i + 1) % floor.length;
    const side = [floor[i], floor[j]];
    const outward = sideDirection(center, side);
    glass(
      out,
      floor[i],
      floor[j],
      transom[i],
      transom[j],
      outward,
      entryGlass,
      [[0.69, 0.69]],
      detail,
    );
    face(out, 'glass', [transom[i], transom[j], roof[j], roof[i]], rgb('50787d'), outward);
    face(out, 'roof', [roof[i], roof[j], mean(roof)], trough, up);
    face(
      out,
      'base',
      [vertically(floor[i], FOOTING), vertically(floor[j], FOOTING), floor[j], floor[i]],
      plinth,
      outward,
    );
    if (detail) beam(out, 'frame', transom[i], transom[j], 0.15, 0.13, silver);
  }
  const a = floor[1],
    b = floor[2];
  const canopy = (u, y, forward) => {
    const [x, , z] = lerp(a, b, u);
    return [x, y, z + forward];
  };
  const soffit = [
    canopy(0.02, 3.02, 0),
    canopy(0.98, 3.02, 0),
    canopy(0.98, 3.02, 2.15),
    canopy(0.02, 3.02, 2.15),
  ];
  face(out, 'solar', soffit, solar[0], [0, -1, 0]);
  const nose = [soffit[3], soffit[2], canopy(0.98, 3.52, 2.1), canopy(0.02, 3.89, 2.1)];
  face(out, 'solar', nose, trough, [0, 0, 1]);
  const sign = [nose[3], nose[2], canopy(0.98, 4.16, 1.91), canopy(0.02, 4.53, 1.91)];
  face(out, 'glass', sign, rgb('a2adb2'), [0, 0, 1]);
  face(
    out,
    'roof',
    [sign[3], sign[2], canopy(0.98, 4.28, 0.08), canopy(0.02, 4.6, 0.08)],
    roofLip,
    up,
  );
  for (const u of [0.02, 0.98]) {
    face(
      out,
      'solar',
      [
        canopy(u, 3.02, 0),
        canopy(u, 3.02, 2.15),
        canopy(u, u < 0.5 ? 4.53 : 4.16, 1.91),
        canopy(u, u < 0.5 ? 4.6 : 4.28, 0.08),
      ],
      trough,
      [u < 0.5 ? -1 : 1, 0, 0],
    );
  }
  if (!detail) return;
  labelEntrance(out, sign);
  for (const start of [0.17]) {
    const l = lerp(a, b, start);
    const r = lerp(a, b, start + 0.28);
    const c = lerp(l, r, 0.5);
    const door = [l, c, r].map(([x, y, z]) => [x, y + 0.055, z + 0.1]);
    for (const m of door) beam(out, 'frame', m, vertically(m, 2.65), 0.093, 0.096, silver);
    beam(out, 'frame', vertically(door[0], 2.65), vertically(door[2], 2.65), 0.105, 0.11, silver);
  }
}

function build(out, detail) {
  volume(out, wings.south, 'south', detail);
  volume(out, wings.north, 'north', detail);
  connector(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
