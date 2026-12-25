/**
 * Mother Temple of Africa on Kikaya Hill, measured from two open photographs that were solved
 * against the mapped nonagon and the published height: a nine-sided veranda with a zigzag fascia,
 * a low tier with small windows, the tall stone drum, an attic, the pale green mosaic dome and the lantern.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import terraceGrade from './retained-terrace-grade.json' with { type: 'json' };

export const surfaces = {
  lawn: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.98, metallic: 0 },
  masonry: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.63, metallic: 0 },
  mosaic: { graph: 'concrete_plain', slot: 'roof', roughness: 0.55, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.35, metallic: 0.05 },
};
const stone = [0.6, 0.38, 0.21],
  stoneLight = [0.65, 0.435, 0.265],
  joint = [0.38, 0.23, 0.12],
  render = [0.7, 0.55, 0.38],
  shade = [0.62, 0.48, 0.3],
  cream = [0.82, 0.78, 0.67],
  paving = [0.44, 0.38, 0.31],
  column = [0.5, 0.27, 0.12],
  door = [0.085, 0.036, 0.028],
  doorPanel = [0.125, 0.052, 0.038],
  dark = [0.05, 0.06, 0.055],
  pane = [0.07, 0.125, 0.105],
  lead = [0.62, 0.68, 0.58],
  tileGreen = [0.09, 0.2, 0.1],
  dome = [0.4, 0.45, 0.28],
  patina = [0.36, 0.45, 0.33],
  finial = [0.14, 0.12, 0.08];

const SIDES = 9,
  STEP = (2 * Math.PI) / SIDES,
  HALF = STEP / 2;
/** Middle of the mapped outline of way 44111742, and its corner towards the south. */
const CX = 0.38,
  CZ = -0.52;
const FLOOR = 0.6;
const flat = Math.cos(HALF);

const corner = (r, y, k) => [CX + r * Math.sin(k * STEP), y, CZ + r * Math.cos(k * STEP)];
/** A point in front of side k: u metres to the viewer's right, d metres from the axis. */
function sideFrame(k) {
  const a = (k + 0.5) * STEP;
  const s = Math.sin(a),
    c = Math.cos(a);
  return (u, y, d) => [CX + d * s + u * c, y, CZ + d * c - u * s];
}
/** Nine flat faces between two rings given by their corner radius. */
function tier(out, slot, r0, y0, r1, y1, color, tint = color) {
  for (let k = 0; k < SIDES; k++)
    quad4(
      out,
      slot,
      corner(r0, y0, k),
      corner(r0, y0, k + 1),
      corner(r1, y1, k + 1),
      corner(r1, y1, k),
      k % 2 ? color : tint,
    );
}
const panel = (out, slot, at, u0, y0, u1, y1, d, color) =>
  quad4(out, slot, at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), color);
/** Outline of points [u, y], counterclockwise for the viewer. */
function shape(out, slot, at, points, d, color) {
  for (let i = 1; i + 1 < points.length; i++)
    tri(out, slot, at(...points[0], d), at(...points[i], d), at(...points[i + 1], d), color);
}
/** Upright block with four sides, from wall depth d0 to d1. */
function post(out, slot, at, u, half, y0, y1, d0, d1, color) {
  panel(out, slot, at, u - half, y0, u + half, y1, d1, color);
  quad4(out, slot, at(u + half, y0, d1), at(u + half, y0, d0), at(u + half, y1, d0), at(u + half, y1, d1), color);
  quad4(out, slot, at(u - half, y0, d0), at(u - half, y0, d1), at(u - half, y1, d1), at(u - half, y1, d0), color);
  quad4(out, slot, at(u + half, y0, d0), at(u - half, y0, d0), at(u - half, y1, d0), at(u + half, y1, d0), color);
}

/** Round column with ten sides, standing d metres from the axis. */
function roundColumn(out, at, u, d, r, y0, y1) {
  const p = (i, y) => at(u + r * Math.sin((i * Math.PI) / 5), y, d + r * Math.cos((i * Math.PI) / 5));
  for (let i = 0; i < 10; i++) quad4(out, 'masonry', p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), column);
}

function gardenApproach(out, skyline) {
  const count = skyline ? 9 : 18;
  const ring = (r, y) =>
    Array.from({ length: count }, (_, i) => {
      const a = -Math.PI / 9 + (i * 2 * Math.PI) / count;
      return [r * Math.sin(a), y, r * Math.cos(a)];
    });
  const inner = ring(16.4, -0.02),
    edge = ring(22.7, -0.035);
  const toe = terraceGrade.toe.filter((_, i) => !skyline || i % 2 === 0);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    quad4(out, 'lawn', inner[i], edge[i], edge[j], inner[j], [0.218, 0.316, 0.126]);
    tri(out, 'lawn', edge[i], toe[i], toe[j], [0.199, 0.292, 0.11]);
    tri(out, 'lawn', edge[i], toe[j], edge[j], [0.199, 0.292, 0.11]);
  }
}

/** Zigzag line of one veranda side: columns at the corners and at 2.64 m from the middle. */
const ZIGZAG = [
  [-5.75, 3.55],
  [-4.2, 4.74],
  [-2.64, 3.6],
  [-0.62, 5.05],
  [0.62, 5.05],
  [2.64, 3.6],
  [4.2, 4.74],
  [5.75, 3.55],
];
function veranda(out, detail) {
  const eave = 18,
    edge = 5.72,
    low = 5.36;
  const wall = 14.3 / flat,
    line = 15.8;
  // Plinth down into the hill, floor and steps.
  tier(out, 'terrace', 17.25, -4.4, 17.25, FLOOR, paving);
  for (let k = 0; k < SIDES; k++)
    quad4(out, 'terrace', corner(17.25, FLOOR, k), corner(17.25, FLOOR, k + 1), corner(wall, FLOOR, k + 1), corner(wall, FLOOR, k), paving);
  tier(out, 'masonry', wall, FLOOR, wall, low + 0.1, render);
  // Tiled roof with its pale edge board and soffit.
  tier(out, 'tile', eave, edge, 11.9, 7.44, tileGreen);
  tier(out, 'trim', eave - 0.03, low, eave, edge, cream);
  for (let k = 0; k < SIDES; k++)
    quad4(out, 'masonry', corner(wall, low, k), corner(wall, low, k + 1), corner(eave - 0.03, low, k + 1), corner(eave - 0.03, low, k), shade);
  for (let k = 0; k < SIDES; k++) {
    const at = sideFrame(k);
    // Door with a clipped head in a pale frame.
    const head = (g) => [
      [-1.35 - g, FLOOR],
      [1.35 + g, FLOOR],
      [1.35 + g, 3.18 + g * 0.5],
      [0.62 + g * 0.4, 3.62 + g],
      [-0.62 - g * 0.4, 3.62 + g],
      [-1.35 - g, 3.18 + g * 0.5],
    ];
    if (detail > 0) shape(out, 'trim', at, head(0.14), 14.36, cream);
    shape(out, 'glass', at, head(0), 14.42, door);
    if (detail === 2)
      for (const u of [-0.98, -0.33, 0.33, 0.98])
        for (const y of [0.85, 2.05]) panel(out, 'glass', at, u - 0.24, y, u + 0.24, y + 0.95, 14.46, doorPanel);
    // Pierced screens on both sides of the door.
    for (const c of [-3, 3]) {
      const w = 0.83;
      const frame = [
        [c - w, FLOOR],
        [c + w, FLOOR],
        [c + w, 2.95],
        [c + 0.4, 3.35],
        [c - 0.4, 3.35],
        [c - w, 2.95],
      ];
      shape(out, 'trim', at, frame, 14.37, cream);
      if (detail === 1) panel(out, 'glass', at, c - w + 0.22, 0.8, c + w - 0.22, 3, 14.42, shade);
      if (detail === 2)
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 6; j++) {
            const u = c + (i - 1) * 0.47,
              y = 0.86 + j * 0.43,
              h = 0.175;
            shape(
              out,
              'glass',
              at,
              [
                [u - 0.17, y],
                [u, y - h],
                [u + 0.17, y],
                [u, y + h],
              ],
              14.42,
              dark,
            );
          }
    }
    // Zigzag fascia: plate, pale edge below it and brown columns.
    if (detail === 0) {
      panel(out, 'masonry', at, -5.75, 4.75, 5.75, low, line, render);
      for (const u of [-5.7, -2.64, 2.64]) panel(out, 'masonry', at, u - 0.25, FLOOR, u + 0.25, 4.75, line, column);
    } else
      for (let i = 0; i + 1 < ZIGZAG.length; i++) {
        const [a, b] = [ZIGZAG[i], ZIGZAG[i + 1]];
        const strip = (d, turned) => {
          const p = [at(...a, d), at(...b, d), at(b[0], low, d), at(a[0], low, d)];
          quad4(out, 'masonry', ...(turned ? p.reverse() : p), turned ? shade : render);
        };
        strip(line, false);
        strip(line - 0.28, true);
        const t = 0.3;
        quad4(
          out,
          'trim',
          at(a[0], a[1] - 0.04, line + 0.07),
          at(b[0], b[1] - 0.04, line + 0.07),
          at(b[0], b[1] + t, line + 0.07),
          at(a[0], a[1] + t, line + 0.07),
          cream,
        );
        quad4(
          out,
          'trim',
          at(a[0], a[1] - 0.04, line - 0.3),
          at(b[0], b[1] - 0.04, line - 0.3),
          at(b[0], b[1] - 0.04, line + 0.07),
          at(a[0], a[1] - 0.04, line + 0.07),
          cream,
        );
      }
    if (detail > 0) {
      for (const u of [-5.62, -2.64, 2.64])
        if (detail === 2) roundColumn(out, at, u, line - 0.11, 0.24, FLOOR, 3.75);
        else post(out, 'masonry', at, u, 0.23, FLOOR, 3.75, line - 0.32, line + 0.1, column);
      // Three steps up to each door.
      for (let i = 0; i < 3; i++) {
        const d = 16.25 + (3 - i) * 0.34,
          y = 0.15 * (i + 1);
        panel(out, 'terrace', at, -1.9, y - 0.17, 1.9, y, d + 0.02, paving);
        quad4(out, 'terrace', at(-1.9, y, d + 0.02), at(1.9, y, d + 0.02), at(1.9, y, 16.1), at(-1.9, y, 16.1), paving);
        for (const s of [-1, 1]) {
          const p = [at(s * 1.9, y - 0.17, d + 0.02), at(s * 1.9, y - 0.17, 16.1), at(s * 1.9, y, 16.1), at(s * 1.9, y, d + 0.02)];
          quad4(out, 'terrace', ...(s > 0 ? p : p.reverse()), paving);
        }
      }
    }
  }
}

function lowTier(out, detail) {
  const r = 11.9,
    d = r * flat;
  tier(out, 'masonry', r, 7.4, r, 9.35, render);
  tier(out, 'tile', 13.05, 9.6, 8.4, 10.92, tileGreen);
  tier(out, 'trim', 13.02, 9.28, 13.05, 9.6, cream);
  for (let k = 0; k < SIDES; k++) {
    quad4(out, 'masonry', corner(r, 9.29, k), corner(r, 9.29, k + 1), corner(13.02, 9.29, k + 1), corner(13.02, 9.29, k), shade);
    const at = sideFrame(k);
    if (detail === 0) panel(out, 'glass', at, -2.2, 8.0, 2.2, 8.8, d + 0.05, dark);
    else
      for (const u of [-1.76, 0, 1.76]) {
        panel(out, 'trim', at, u - 0.55, 7.88, u + 0.55, 8.93, d + 0.05, cream);
        panel(out, 'glass', at, u - 0.35, 8.06, u + 0.35, 8.75, d + 0.09, dark);
      }
  }
}

function drum(out, detail) {
  const r = 8.45,
    d = r * flat,
    top = 19.06;
  tier(out, 'masonry', r, 10.6, r, top, stone, stoneLight);
  // Cornice, attic with a pierced panel on each side.
  tier(out, 'masonry', r, top, 9.15, top + 0.22, joint);
  tier(out, 'masonry', 9.15, top + 0.22, 9.12, 19.9, stone);
  tier(out, 'masonry', 9.12, 19.9, 8, 20.35, stoneLight);
  tier(out, 'masonry', 7.95, 20.3, 7.53, 23.12, stone, stoneLight);
  tier(out, 'masonry', 7.53, 23.12, 7.68, 23.2, joint);
  tier(out, 'masonry', 7.68, 23.2, 7.4, 23.34, stone);
  for (let k = 0; k < SIDES; k++) {
    const at = sideFrame(k);
    const slope = (y) => (7.95 - ((7.95 - 7.53) * (y - 20.3)) / 2.82) * flat;
    const tilt = (g) => (u, y) => at(u, y, slope(y) + g);
    const attic = (u0, y0, u1, y1, g, slot, color) => {
      const p = tilt(g);
      quad4(out, slot, p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1), color);
    };
    attic(-1.2, 21.13, 1.2, 22.15, 0.05, 'glass', dark);
    if (detail > 0)
      for (const u of [-0.76, 0, 0.76]) {
        const p = tilt(0.09);
        const q = [
          [-0.3, 0],
          [0, -0.36],
          [0.3, 0],
          [0, 0.36],
        ].map(([a, b]) => p(u + a, 21.64 + b));
        quad4(out, 'trim', ...q, cream);
        if (detail === 2) {
          const h = tilt(0.12);
          quad4(
            out,
            'glass',
            ...[
              [-0.15, 0],
              [0, -0.18],
              [0.15, 0],
              [0, 0.18],
            ].map(([a, b]) => h(u + a, 21.64 + b)),
            dark,
          );
        }
      }
    // Tall window: three lights under three square ones, green-grey glass in pale leading.
    panel(out, 'masonry', at, -1.64, 12.0, 1.64, 17.45, d + 0.05, joint);
    if (detail === 0) {
      panel(out, 'glass', at, -1.38, 12.3, 1.38, 17.2, d + 0.1, pane);
      continue;
    }
    for (const u of [-0.96, 0, 0.96])
      for (const [y0, y1] of [
        [12.32, 16.1],
        [16.38, 17.18],
      ]) {
        panel(out, 'glass', at, u - 0.39, y0, u + 0.39, y1, d + 0.1, pane);
        if (detail < 2) continue;
        const rows = y1 - y0 > 2 ? 5 : 1;
        for (let j = 0; j < rows; j++) {
          const y = y0 + ((y1 - y0) * (j + 0.5)) / rows;
          panel(out, 'trim', at, u - 0.39, y - 0.24, u + 0.39, y - 0.19, d + 0.14, lead);
          panel(out, 'trim', at, u - 0.39, y + 0.19, u + 0.39, y + 0.24, d + 0.14, lead);
        }
        for (const s of [-0.19, 0.19]) panel(out, 'trim', at, u + s - 0.025, y0, u + s + 0.025, y1, d + 0.13, lead);
      }
    if (detail === 2) {
      // Joints between the stone slabs.
      const half = r * Math.sin(HALF) - 0.02;
      for (const y of [11.6, 12.9, 14.2, 15.5, 16.8, 17.9])
        for (const s of [-1, 1]) {
          const [a, b] = s < 0 ? [-half, -1.66] : [1.66, half];
          panel(out, 'masonry', at, a, y - 0.025, b, y + 0.025, d + 0.035, joint);
        }
      panel(out, 'masonry', at, -1.66, 17.875, 1.66, 17.925, d + 0.035, joint);
      for (const u of [-2.25, -1.25, -0.45, 0.45, 1.25, 2.25])
        panel(out, 'masonry', at, u - 0.02, 17.925, u + 0.02, top, d + 0.035, joint);
    }
  }
}

/** Dome outline read from the photographs: share of the height, share of the radius. */
const DOME = [
  [0, 1],
  [0.1, 0.982],
  [0.21, 0.955],
  [0.32, 0.92],
  [0.44, 0.868],
  [0.55, 0.8],
  [0.65, 0.722],
  [0.74, 0.632],
  [0.82, 0.527],
  [0.89, 0.41],
  [0.95, 0.28],
  [1, 0.15],
];
function crown(out, detail) {
  const y0 = 23.3,
    y1 = 31.9,
    r = 7.4;
  const rows = detail === 0 ? DOME.filter((_, i) => [0, 3, 5, 7, 9, 11].includes(i)) : DOME;
  const at = ([h, w]) => [r * w, y0 + (y1 - y0) * h];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [ra, ya] = at(rows[i]),
      [rb, yb] = at(rows[i + 1]);
    tier(out, 'mosaic', ra, ya, rb, yb, dome);
  }
  tier(out, 'masonry', 1.24, 31.6, 1.2, 34.75, stone);
  tier(out, 'masonry', 1.2, 34.75, 1.34, 34.85, joint);
  tier(out, 'masonry', 1.34, 34.85, 1.34, 35.05, stoneLight);
  if (detail > 0)
    for (let k = 0; k < SIDES; k++) {
      const f = sideFrame(k);
      panel(out, 'glass', f, -0.23, 32.8, 0.23, 34.35, 1.2 * flat + 0.05, dark);
    }
  // Swept copper cone, ball and point.
  const cone = [
    [1.34, 35.05],
    [0.82, 35.7],
    [0.42, 36.6],
    [0.2, 37.5],
    [0.1, 38.2],
  ];
  for (let i = 0; i + 1 < cone.length; i++) tier(out, 'trim', ...cone[i], ...cone[i + 1], patina);
  const ball = [
    [0.1, 38.08],
    [0.26, 38.25],
    [0.26, 38.45],
    [0.07, 38.62],
    [0.03, 39.624],
  ];
  for (let i = 0; i + 1 < ball.length; i++) tier(out, 'trim', ...ball[i], ...ball[i + 1], finial);
}

function sanctuary(out, detail) {
  gardenApproach(out, detail === 0);
  veranda(out, detail);
  lowTier(out, detail);
  drum(out, detail);
  crown(out, detail);
}

export const buildMaster = outward((out) => sanctuary(out, 2), { grade: -4 });
export const buildDistrict = outward((out) => sanctuary(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildSkyline = outward((out) => sanctuary(out, 0), { grade: -4, maxTriangles: 1000 });
