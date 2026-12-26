import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  glass: {
    slot: 'window',
    localRef: 'palette:#2c3042',
    name: 'Dark blue shutters and glazing',
    roughness: 0.6,
  },
};
const white = rgb('e4e4e0'),
  shade = rgb('d6d6d1'),
  tile = rgb('ab543f'),
  tileEdge = rgb('7d4335'),
  plinth = rgb('5a443c'),
  step = rgb('7c675b'),
  nosing = rgb('a08d7e'),
  wood = rgb('7b3d27'),
  woodDark = rgb('57291b'),
  navy = rgb('2c3042'),
  louvre = rgb('4b5068'),
  silver = rgb('b4b8bb');

// The building's own frame, as the photographs were measured in it: X to the right for someone
// who faces the front, Y away from the front wall, Z up from the foot of the white walls.
const AXIS = site.axisCenterX,
  FRONT = 18.6,
  FLOOR = 1.5,
  BOTTOM = -2.9; // 1.4 m below the forecourt, past the lowest ground on either terrain source
const at = (X, Y, Z) => [AXIS + X, FLOOR + Z, FRONT - Y];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function cross(a, b) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const l = Math.hypot(...n) || 1;
  return n.map((v) => v / l);
}
/** One flat face that looks away from `inside`; three or four corners. */
function face(out, slot, points, inside, color) {
  let n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  if (dot(n, sub(points[0], inside)) < 0) n = n.map((v) => -v);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
const middle = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);
/** A closed block from four lower and four upper corners, both in the same turning order. */
function block(out, slot, low, high, color, top = color) {
  const inside = middle([...low, ...high]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, slot, [low[i], low[j], high[j], high[i]], inside, color);
  }
  face(out, slot, high, inside, top);
  face(out, slot, low, inside, color);
}
function box(out, slot, [X0, X1], [Y0, Y1], [Z0, Z1], color, top) {
  const ring = (Z) => [at(X0, Y0, Z), at(X1, Y0, Z), at(X1, Y1, Z), at(X0, Y1, Z)];
  block(out, slot, ring(Z0), ring(Z1), color, top);
}
/** A wall to draw on: `u` along it, `v` up, `d` out of it. */
const wallFrame = (X, Y, tX, tY, nX, nY) => (u, v, d) => at(X + tX * u + nX * d, Y + tY * u + nY * d, v);
const frontWall = (Y) => wallFrame(0, Y, 1, 0, 0, -1),
  rearWall = (Y) => wallFrame(0, Y, 1, 0, 0, 1),
  leftWall = (X) => wallFrame(X, 0, 0, 1, -1, 0),
  rightWall = (X) => wallFrame(X, 0, 0, 1, 1, 0);
/** A convex outline in the plane of a wall, given thickness. */
function plate(out, slot, wall, outline, d0, d1, color, back = true) {
  const near = outline.map(([u, v]) => wall(u, v, d1)),
    far = outline.map(([u, v]) => wall(u, v, d0));
  const inside = middle([...near, ...far]);
  for (const side of back ? [near, far] : [near])
    for (let i = 1; i + 1 < side.length; i += 2)
      face(out, slot, side.length > i + 2 ? [side[0], side[i], side[i + 1], side[i + 2]] : [side[0], side[i], side[i + 1]], inside, color);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    face(out, slot, [near[i], near[j], far[j], far[i]], inside, color);
  }
}
/** Turned body from [radius, height] layers round a vertical axis. */
function turned(out, slot, X, Y, layers, sides, color, phase = 0) {
  const p = (r, Z, i) => {
    const t = phase + (2 * Math.PI * i) / sides;
    return at(X + Math.cos(t) * r, Y + Math.sin(t) * r, Z);
  };
  for (let k = 0; k + 1 < layers.length; k++) {
    const [r0, z0] = layers[k],
      [r1, z1] = layers[k + 1];
    for (let i = 0; i < sides; i++) {
      const points =
        r1 < 1e-6
          ? [p(r0, z0, i), p(r0, z0, i + 1), p(0, z1, 0)]
          : r0 < 1e-6
            ? [p(0, z0, 0), p(r1, z1, i + 1), p(r1, z1, i)]
            : [p(r0, z0, i), p(r0, z0, i + 1), p(r1, z1, i + 1), p(r1, z1, i)];
      const flat = Math.abs(z1 - z0) < 1e-6;
      const inside = flat ? at(X, Y, z0 + (r1 < r0 ? -1 : 1)) : at(X, Y, (r0 * z0 - r1 * z1) / (r0 - r1 || 1e9) || (z0 + z1) / 2);
      face(out, slot, points, r0 === r1 ? at(X, Y, (z0 + z1) / 2) : inside, color);
    }
  }
}

/** Round-headed opening: a dark panel a hand proud of the wall, with a fan and bars close by. */
function opening(out, wall, u, foot, half, top, detail, kind = 'glass', d = 0.05) {
  const slot = kind === 'door' ? 'wood' : 'glass',
    color = kind === 'door' ? wood : navy;
  const spring = top - half;
  const n = [2, 4, 8, 12][detail];
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [u + Math.cos(t) * half, spring + Math.sin(t) * half];
  });
  const out1 = (points) =>
    face(
      out,
      slot,
      points.map(([a, b]) => wall(a, b, d)),
      wall(u, spring, -1),
      color,
    );
  out1([
    [u - half, foot],
    [u + half, foot],
    [u + half, spring],
    [u - half, spring],
  ]);
  for (let i = 0; i < n; i += 2) out1([[u, spring], arc[i], arc[i + 1], arc[i + 2]].slice(0, 4));
  if (detail < 2) return;
  const line = (a, b, w, c, s = slot) => beam(out, s, wall(...a, d), wall(...b, d), w, 0.07, c);
  const bar = kind === 'door' ? woodDark : louvre;
  line([u, foot], [u, spring], 0.07, bar);
  line([u - half, spring], [u + half, spring], 0.08, bar);
  if (detail < 3) return;
  for (const t of [0.25, 0.5, 0.75])
    line([u, spring], [u + Math.cos(Math.PI * t) * half * 0.94, spring + Math.sin(Math.PI * t) * half * 0.94], 0.05, bar);
  // White moulding round the shutters, a brown one round the doors.
  const edge = kind === 'door' ? woodDark : white,
    es = kind === 'door' ? 'wood' : 'trim';
  for (let i = 0; i < n; i++) line(arc[i], arc[i + 1], 0.13, edge, es);
  for (const s of [-1, 1]) line([u + s * half, foot], [u + s * half, spring], 0.13, edge, es);
  if (kind !== 'door') line([u - half - 0.12, foot], [u + half + 0.12, foot], 0.14, white, 'trim');
}
/** The little tiled gable over nearly every window: two slabs on timber brackets. */
function hood(out, wall, u, foot, width, rise, detail, reach = 0.75) {
  for (const s of [-1, 1]) {
    const e = [u + (s * width) / 2, foot],
      r = [u, foot + rise],
      t = 0.13;
    if (!detail) {
      const p = [wall(...e, 0), wall(...e, reach), wall(...r, reach), wall(...r, 0)];
      face(out, 'roof', p, wall(u, foot - 9, 0), tile);
      continue;
    }
    const low = [wall(...e, -0.02), wall(...e, reach), wall(...r, reach), wall(...r, -0.02)],
      up = [
        wall(e[0], e[1] + t, -0.02),
        wall(e[0], e[1] + t, reach),
        wall(r[0], r[1] + t, reach),
        wall(r[0], r[1] + t, -0.02),
      ];
    block(out, 'roof', low, up, tileEdge, tile);
    if (detail > 2) {
      const b = u + s * width * 0.36,
        v = foot + rise * 0.28;
      beam(out, 'wood', wall(b, v - 0.75, 0.03), wall(b, v - 0.02, reach * 0.8), 0.07, 0.07, woodDark);
      beam(out, 'wood', wall(b, v - 0.8, 0.03), wall(b, v, 0.03), 0.07, 0.07, woodDark);
    }
  }
}
function hooded(out, wall, u, [foot, half, top], [hoodFoot, width, rise], detail, kind) {
  opening(out, wall, u, foot, half, top, detail, kind);
  hood(out, wall, u, hoodFoot, width, rise, detail);
}
function crossOn(out, X, Y, Z, height, width, detail) {
  const w = detail ? 0.13 : 0.2;
  box(out, 'trim', [X - w / 2, X + w / 2], [Y - w / 2, Y + w / 2], [Z, Z + height], white);
  box(out, 'trim', [X - width / 2, X + width / 2], [Y - w / 2, Y + w / 2], [Z + height * 0.6, Z + height * 0.6 + w], white);
}

const UPPER = [17.28, 0.63, 20.02],
  UPPER_HOOD = [20.0, 2.65, 1.02],
  MID = [9.62, 0.6, 12.68],
  MID_HOOD = [12.45, 2.65, 1.02],
  LOW = [0.57, 0.6, 3.6],
  LOW_HOOD = [3.55, 3.25, 1.22];
const HALF = 10.43,
  DEPTH = 6;

function tower(out, s, detail) {
  const X = s * 7.63,
    Y = 2.73;
  const inner = s * 4.62,
    outer = s * HALF;
  const span = (a, b, g) => (s > 0 ? [a - g, b + g] : [b - g, a + g]);
  box(out, 'wall', span(inner, outer, 0), [0, DEPTH], [0, 15.08], white);
  box(out, 'wall', span(s * 4.88, s * 10.38, 0), [0.05, DEPTH - 0.4], [15.08, 21.1], white);
  if (detail) {
    box(out, 'trim', span(inner, outer, 0.07), [-0.07, DEPTH + 0.07], [13.92, 14.05], shade);
    box(out, 'trim', span(inner, outer, 0.18), [-0.18, DEPTH + 0.18], [14.82, 15.08], white);
    box(out, 'trim', span(s * 4.88, s * 10.38, 0.05), [0, DEPTH - 0.35], [16.1, 16.2], shade);
  }
  box(out, 'trim', span(s * 4.88, s * 10.38, 0.12), [-0.07, DEPTH - 0.28], [20.9, 21.1], white);
  // Square roof drawn in to 1.75 m a side, under a wider round lantern.
  const ring = (h, Z) => [at(X - h, Y - h, Z), at(X + h, Y - h, Z), at(X + h, Y + h, Z), at(X - h, Y + h, Z)];
  block(out, 'trim', ring(2.75, 21.1), ring(1.72, 23), white);
  const sides = [8, 12, 24, 24][detail],
    phase = Math.PI / sides;
  turned(
    out,
    'trim',
    X,
    Y,
    [
      [0, 22.95],
      [2.55, 22.95],
      [2.55, 24.62],
      ...(detail
        ? [
            [2.66, 24.62],
            [2.66, 24.95],
          ]
        : [[2.55, 24.95]]),
      [2.4, 25.12],
      ...(detail > 1
        ? [
            [1.7, 25.62],
            [0.8, 26],
          ]
        : []),
      [0, 26.2],
    ],
    sides,
    white,
    phase,
  );
  if (detail) {
    const count = detail > 1 ? 24 : 12;
    for (let i = 0; i < count; i++) {
      const t = (2 * Math.PI * i) / count,
        c = Math.cos(t),
        z = Math.sin(t),
        r = 2.55 * Math.cos(Math.PI / sides);
      const wall = wallFrame(X + c * r, Y + z * r, -z, c, c, z);
      opening(out, wall, 0, 23.42, detail > 1 ? 0.17 : 0.3, 24.36, Math.min(detail, 1), 'glass', 0.03);
    }
  }
  crossOn(out, X, Y, 26.1, 1.7, 0.75, detail);

  hooded(out, frontWall(0.05), X + s * 0.05, UPPER, UPPER_HOOD, detail);
  hooded(out, frontWall(0), s * 7.9, MID, MID_HOOD, detail);
  hooded(out, frontWall(0), s * 7.8, LOW, LOW_HOOD, detail, 'door');
  if (!detail) return;
  const outside = s < 0 ? leftWall : rightWall,
    inside = s < 0 ? rightWall : leftWall;
  hooded(out, outside(s * 10.38), 2.7, UPPER, UPPER_HOOD, detail);
  hooded(out, outside(s * HALF), 2.6, MID, MID_HOOD, detail);
  hooded(out, outside(s * HALF), 2.6, LOW, LOW_HOOD, detail, 'door');
  hooded(out, inside(s * 4.88), 2.7, UPPER, UPPER_HOOD, detail);
  hooded(out, rearWall(DEPTH - 0.4), X, UPPER, UPPER_HOOD, detail);
}

function frontCentre(out, detail) {
  // Gable wall between the towers, with its coping and cross.
  plate(
    out,
    'wall',
    frontWall(0),
    [
      [-4.62, 0],
      [4.62, 0],
      [4.62, 13.85],
      [0, 16.6],
      [-4.62, 13.85],
    ],
    -1,
    0,
    white,
  );
  if (detail)
    for (const s of [-1, 1])
      beam(out, 'trim', at(s * 4.75, 0.45, 13.85), at(0, 0.45, 16.68), 1.04, 0.2, shade);
  if (detail) crossOn(out, 0, 0.25, 16.6, 1.5, 0.75, detail);
  for (const X of [-3.29, 0.02, 3.27]) hooded(out, frontWall(0), X, MID, MID_HOOD, detail);
  // Entablature round the front block, then the portico before the three doors.
  const g = 0.2;
  const bands = detail
    ? [
        [6.42, 6.74, shade],
        [7.92, 8.21, shade],
      ]
    : [[6.42, 8.21, white]];
  for (const [a, b, c] of bands) box(out, 'trim', [-HALF - g, HALF + g], [-g, DEPTH + 0.1], [a, b], c);
  box(out, 'trim', [-5.35, 5.35], [-1.55, 0.1], [6.3, 7.95], white);
  box(out, 'trim', [-5.55, 5.55], [-1.75, 0.1], [7.95, 8.24], white);
  if (detail) box(out, 'trim', [-5.47, 5.47], [-1.67, 0.1], [6.42, 6.7], shade);
  for (const X of [-4.87, -1.62, 1.62, 4.87]) {
    const sides = [4, 6, 12, 16][detail];
    turned(
      out,
      'trim',
      X,
      -1.22,
      [
        [0.29, 0],
        [0.26, 6.32],
      ],
      sides,
      white,
      Math.PI / sides,
    );
    if (detail > 1) {
      box(out, 'trim', [X - 0.38, X + 0.38], [-1.6, -0.84], [6.08, 6.32], shade);
      box(out, 'base', [X - 0.4, X + 0.4], [-1.62, -0.82], [0, 0.18], plinth);
    }
  }
  for (const X of [-3.2, -0.05, 3.1]) {
    opening(out, frontWall(0), X, 0, 1.18, 4.32, detail, 'door');
    if (!detail) continue;
    // Round window over each door, half hidden by the entablature.
    const n = detail > 1 ? 16 : 8,
      wall = frontWall(0);
    const p = (i, r = 0.76) => {
      const t = (2 * Math.PI * i) / n;
      return wall(X + Math.cos(t) * r, 5.95 + Math.sin(t) * r, 0.05);
    };
    for (let i = 0; i < n; i += 2)
      face(out, 'glass', [wall(X, 5.95, 0.05), p(i), p(i + 1), p(i + 2)], wall(X, 5.95, -1), navy);
    if (detail > 1)
      for (let i = 0; i < 8; i++) beam(out, 'trim', wall(X, 5.95, 0.06), p((i * n) / 8, 0.74), 0.06, 0.05, white);
  }
  if (!detail) return;
  // Three silver figures on the portico: feet, folds, shoulders and head as plain turned shapes.
  for (const X of [-4.75, -0.05, 4.75])
    turned(
      out,
      'trim',
      X,
      -1.15,
      [
        [0.44, 8.24],
        [0.42, 8.55],
        [0.3, 8.6],
        [0.36, 9.3],
        [0.33, 9.8],
        [0.13, 9.98],
        [0.18, 10.15],
        [0.13, 10.36],
        [0, 10.42],
      ],
      detail > 1 ? 10 : 5,
      silver,
    );
}

/** Dark plinth, landing and the stair that widens on three sides. */
function plinthAndStair(out, detail) {
  box(out, 'base', [-HALF - 0.13, HALF + 0.13], [-0.13, 25], [BOTTOM, 0], plinth);
  box(out, 'base', [-16.68, 15.58], [24.6, 37.62], [BOTTOM, 0], plinth);
  for (const s of [-1, 1]) bay(out, s, 0.1, BOTTOM, 0, 'base', plinth);
  const n = [2, 4, 8, 8][detail];
  const x0 = 6.3,
    y0 = -2.15,
    run = 2.75;
  for (let i = 0; i < n; i++) {
    const g = (run * i) / (n - 1 || 1),
      Z = (-1.42 * i) / n;
    box(out, 'base', [-x0 - g, x0 + g], [y0 - g, -0.1], [BOTTOM, Z], step, detail > 1 ? nosing : step);
  }
}
/** Splayed corner room between nave aisle and transept, with a flat white top. */
function bay(out, s, g, Z0, Z1, slot, color) {
  const p = [
    [10.2, 17.8 - g],
    [HALF + g, 17.8 - g],
    [11.9 + g, 21.3 - g / 2],
    [11.9 + g, 24.9],
  ];
  const ring = (Z) => p.map(([X, Y]) => at(s * X, Y, Z));
  block(out, slot, ring(Z0), ring(Z1), color);
}

const VESSEL = 5.7,
  EAVE = 12.6,
  RIDGE = 16.05;
function slab(out, a, b, c, d, thick) {
  const up = (p) => [p[0], p[1] + thick, p[2]];
  block(out, 'roof', [a, b, c, d], [a, b, c, d].map(up), tileEdge, tile);
}
function nave(out, detail) {
  box(out, 'wall', [-VESSEL, VESSEL], [0.9, 28], [0, EAVE], white);
  box(out, 'wall', [-HALF, HALF], [DEPTH - 0.1, 25], [0, 5.5], white);
  for (const s of [-1, 1]) {
    slab(out, at(s * 6.02, 0.95, EAVE - 0.18), at(s * 6.02, 31, EAVE - 0.18), at(0, 31, RIDGE), at(0, 0.95, RIDGE), 0.16);
    slab(out, at(s * 10.75, DEPTH - 0.05, 5.32), at(s * 10.75, 25, 5.32), at(s * 5.6, 25, 8.95), at(s * 5.6, DEPTH - 0.05, 8.95), 0.14);
    bay(out, s, 0, 0, 5.75, 'wall', white);
    bay(out, s, 0.14, 5.75, 6, 'trim', shade);
    if (!detail) continue;
    const side = s < 0 ? leftWall : rightWall;
    hooded(out, side(s * HALF), 9, [0.05, 0.6, 3.35], [3.3, 2.5, 1], detail, 'door');
    for (const Y of [12.5, 15.9]) hooded(out, side(s * HALF), Y, [0.85, 0.5, 3.3], [3.3, 2.4, 0.95], detail, 'door');
    for (const Y of [7.6, 11.1, 14.6, 18.1, 21.6, 25.1]) opening(out, side(s * VESSEL), Y, 9.55, 0.3, 11.5, detail);
    // The window of the splayed room looks out at a slant.
    const l = Math.hypot(1.47, 3.5);
    const wall = wallFrame(s * (HALF + 0.735), 19.55, (s * 1.47) / l, 3.5 / l, (s * 3.5) / l, -1.47 / l);
    hooded(out, wall, 0, [0.85, 0.5, 3.4], [3.35, 2.5, 1], detail, 'door');
  }
}

const WEST = -16.55,
  EAST = 15.45,
  MIDDLE = 31.2;
function lancets(out, wall, u, detail) {
  if (detail > 1) {
    for (const s of [-1, 1]) opening(out, wall, u + s * 0.42, 9.3, 0.27, 11.4, detail > 2 ? 2 : 1);
    opening(out, wall, u, 11.62, 0.1, 11.82, 1);
  } else opening(out, wall, u, 9.3, 0.62, 11.5, detail);
}
function transept(out, detail) {
  const half = 4;
  box(out, 'wall', [WEST + 0.2, EAST - 0.2], [MIDDLE - half, MIDDLE + half], [0, EAVE], white);
  box(out, 'wall', [WEST + 0.2, EAST - 0.2], [24.7, 37.5], [0, 5.5], white);
  for (const s of [-1, 1]) {
    const y = (d) => MIDDLE + s * d;
    slab(out, at(WEST + 0.3, y(4.3), EAVE - 0.16), at(EAST - 0.3, y(4.3), EAVE - 0.16), at(EAST - 0.3, y(0), 15.6), at(WEST + 0.3, y(0), 15.6), 0.16);
    const wall = s < 0 ? frontWall(y(half)) : rearWall(y(half)),
      low = s < 0 ? frontWall(24.7) : rearWall(37.5);
    // The aisle roofs stop at the nave: the front ones leave its clerestory free.
    const spans = s < 0 ? [[WEST + 0.3, -5.6], [5.6, EAST - 0.3]] : [[WEST + 0.3, EAST - 0.3]];
    for (const [a, b] of spans)
      slab(out, at(a, y(6.7), 5.32), at(b, y(6.7), 5.32), at(b, y(half - 0.1), 8.95), at(a, y(half - 0.1), 8.95), 0.14);
    if (!detail) continue;
    for (const X of [-14, -11, -7.95, 6.75, 9.45, 12.32]) lancets(out, wall, X, detail);
    for (const X of [-14, 13]) hooded(out, low, X, [0, 0.75, 3.6], [3.45, 2.75, 1.05], detail, 'door');
    if (s > 0) for (const X of [-10, -5, 0, 5, 9]) opening(out, low, X, 1.2, 0.5, 3.6, detail);
  }
  // End walls: a steep gable over the high vessel and raked parapets over the aisles.
  for (const wall of [leftWall(WEST), rightWall(EAST)]) {
    const v = (d) => MIDDLE + d;
    plate(out, 'wall', wall, [[v(-4.1), 0], [v(4.1), 0], [v(4.1), 13], [v(0), 16.15], [v(-4.1), 13]], -0.45, 0, white);
    for (const k of [-1, 1])
      plate(out, 'wall', wall, [[v(k * 4.1), 0], [v(k * 6.5), 0], [v(k * 6.5), 5.85], [v(k * 4.1), 9.4]], -0.45, 0, white);
    if (!detail) continue;
    hooded(out, wall, MIDDLE, [0, 0.95, 3.9], [3.75, 3.2, 1.2], detail, 'door');
    for (const k of [-1, 1]) hooded(out, wall, v(k * 3), [0.85, 0.5, 3.4], [3.35, 2.3, 0.95], detail, 'door');
    lancets(out, wall, MIDDLE - 1.6, detail);
    lancets(out, wall, MIDDLE + 1.6, detail);
    opening(out, wall, MIDDLE, 12.6, 0.4, 13.9, detail);
  }
}

/** Eight-sided drum over the crossing, ribbed white dome, small lantern and cross. */
function dome(out, detail) {
  const X = -0.3,
    Y = 31.4,
    phase = Math.PI / 8;
  const drum = [
    [5.95, 13.4],
    [5.95, 17.25],
    [4.95, 17.25],
    [4.95, 21.45],
  ];
  if (detail) drum.push([5.95, 21.6], [5.95, 22.1], [5.5, 22.1], [5.5, 23.35]);
  else drum.push([5.7, 21.6], [5.7, 23.35]);
  drum.push([4.4, 23.35]);
  turned(out, 'trim', X, Y, drum, 8, white, phase);
  const rows = [3, 4, 7, 9][detail],
    sides = [8, 16, 24, 32][detail];
  const shell = Array.from({ length: rows + 1 }, (_, i) => {
    const t = (i / rows) * 1.36;
    return [4.6 * Math.cos(t), 23.3 + 4.75 * Math.sin(t)];
  });
  turned(out, 'trim', X, Y, shell, sides, shade, Math.PI / sides);
  if (detail > 1)
    for (let k = 0; k < 8; k++) {
      const a = phase + (k * Math.PI) / 4;
      const p = shell.map(([r, Z]) => at(X + Math.cos(a) * (r + 0.02), Y + Math.sin(a) * (r + 0.02), Z));
      for (let i = 0; i < rows; i++) beam(out, 'trim', p[i], p[i + 1], 0.2, 0.12, white);
    }
  const lantern = [
    [1.25, 27.8],
    [1.25, 28.3],
    [1.02, 28.3],
    [1.02, 30.1],
    [1.3, 30.25],
    [1.3, 30.5],
    [1.05, 30.6],
    [0.72, 31.3],
    [0, 31.75],
  ];
  turned(out, 'trim', X, Y, detail ? lantern : [[1.2, 27.8], [1.2, 30.5], [0, 31.75]], detail > 1 ? 16 : 8, white, phase);
  crossOn(out, X, Y, 31.6, 3, 1.3, detail);
  if (!detail) return;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4,
      c = Math.cos(a),
      z = Math.sin(a),
      r = 4.95 * Math.cos(phase);
    const wall = wallFrame(X + c * r, Y + z * r, -z, c, c, z);
    for (const s of [-1, 1]) {
      const u = s * 0.72;
      face(
        out,
        'glass',
        [wall(u - 0.34, 17.95, 0.04), wall(u + 0.34, 17.95, 0.04), wall(u + 0.34, 20.35, 0.04), wall(u - 0.34, 20.35, 0.04)],
        wall(u, 19, -1),
        navy,
      );
      if (detail > 1)
        beam(out, 'trim', wall(s * 1.42, 17.25, 0.05), wall(s * 1.42, 21.4, 0.05), 0.3, 0.16, white);
    }
    if (detail > 1) {
      beam(out, 'trim', wall(0, 17.25, 0.05), wall(0, 21.4, 0.05), 0.3, 0.16, white);
      const q = 1.02 * Math.cos(phase);
      const w = wallFrame(X + c * q, Y + z * q, -z, c, c, z);
      opening(out, w, 0, 28.55, 0.22, 29.9, 1, 'glass', 0.03);
    }
  }
}

function build(out, detail) {
  plinthAndStair(out, detail);
  nave(out, detail);
  transept(out, detail);
  dome(out, detail);
  frontCentre(out, detail);
  tower(out, -1, detail);
  tower(out, 1, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
