/** Two-storey red-brick museum with a sloped green roof edge, a columned entrance recess and a raised forecourt. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { entrance, footing, forecourt, levels, outline } from './plan.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.67 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const tint = Object.fromEntries(
  Object.entries({
    brick: '9a5a48',
    brickAlt: '95574a',
    brickDark: '6f4038',
    paving: '9c6757',
    pavingAlt: '8f5d50',
    step: 'a17465',
    cream: 'dcd6bd',
    creamShade: 'bdb8a3',
    roof: '6f8f82',
    roofAlt: '7a988b',
    rib: '5d7c70',
    glass: '4f5f66',
    slot: '2e2a2a',
    frame: '4c4844',
    granite: '9b978c',
  }).map(([k, v]) => [k, rgb(v)]),
);
const up = [0, 1, 0];
const floor = levels.floor;
const brickTop = floor + levels.brick;
const roofTop = floor + levels.roof;
const frontZ = outline[0][1];
const lerp = (a, b, t) => a + (b - a) * t;

/** One flat quad with its texture in metres, turned towards `toward`. */
function face(out, slot, points, toward, color) {
  const raw = normalFor(points[0], points[1], points[2]);
  const n = raw.reduce((sum, v, i) => sum + v * toward[i], 0) < 0 ? raw.map((v) => -v) : raw;
  const length = Math.hypot(...points[1].map((v, i) => v - points[0][i]));
  const height = Math.hypot(...points[2].map((v, i) => v - points[1][i]));
  const u = points[0][0] + points[0][2],
    v = points[0][1];
  out.addQuad(
    slot,
    'metric:uv',
    points,
    n,
    [
      [u, v],
      [u + length, v],
      [u + length, v + height],
      [u, v + height],
    ],
    color,
  );
}
/** The mapped edges with their outward direction. */
const edges = outline.map((a, i) => {
  const b = outline[(i + 1) % outline.length],
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return { a, b, length, along: [dx / length, dz / length], out: [-dz / length, dx / length] };
});
const area = outline.reduce((sum, [x, z], i) => {
  const [p, q] = outline[(i + 1) % outline.length];
  return sum + x * q - z * p;
}, 0);
if (area > 0) for (const edge of edges) edge.out = edge.out.map((v) => -v);
/** The outline moved inwards by `distance`, corner by corner. */
const inset = (distance) =>
  edges.map((edge, i) => {
    const before = edges[(i + edges.length - 1) % edges.length];
    const c = 1 + before.out[0] * edge.out[0] + before.out[1] * edge.out[1];
    return edge.a.map((v, k) => v - ((before.out[k] + edge.out[k]) * distance) / c);
  });
/** A wall panel on an edge, from s0 to s1 metres along it, `off` metres in front of it. */
function panel(out, slot, edge, [s0, s1], [y0, y1], color, off = 0) {
  const at = (s, y) => [
    edge.a[0] + edge.along[0] * s + edge.out[0] * off,
    y,
    edge.a[1] + edge.along[1] * s + edge.out[1] * off,
  ];
  face(out, slot, [at(s0, y0), at(s1, y0), at(s1, y1), at(s0, y1)], [edge.out[0], 0, edge.out[1]], color);
}
function window(out, edge, s, tier) {
  const low = floor + 5.1,
    high = floor + 6.9;
  panel(out, 'frame', edge, [s - 1.12, s + 1.12], [low - 0.07, high + 0.07], tint.frame, 0.04);
  panel(out, 'glass', edge, [s - 1.02, s + 1.02], [low, high], tint.glass, 0.08);
  if (tier >= 2)
    panel(out, 'frame', edge, [s - 1.02, s + 1.02], [low + 0.42, low + 0.49], tint.frame, 0.12);
}
function walls(out, tier) {
  const { centre, lower, upper } = entrance;
  for (const [i, edge] of edges.entries()) {
    const color = i % 2 ? tint.brickAlt : tint.brick;
    if (i > 0) panel(out, 'brick', edge, [0, edge.length], [footing, brickTop], color);
    else {
      // The long east front runs from north to south, so s grows towards the south.
      const s = (x) => edge.a[0] - x;
      const [u0, u1] = [s(centre + upper.half), s(centre - upper.half)];
      const [l0, l1] = [s(centre + lower.half), s(centre - lower.half)];
      panel(out, 'brick', edge, [0, u0], [footing, brickTop], color);
      panel(out, 'brick', edge, [u1, edge.length], [footing, brickTop], color);
      panel(out, 'brick', edge, [u0, u1], [floor + upper.top, brickTop], color);
      panel(out, 'brick', edge, [u0, l0], [footing, floor + upper.floor], color);
      panel(out, 'brick', edge, [l1, u1], [footing, floor + upper.floor], color);
      panel(out, 'brick', edge, [l0, l1], [footing, floor], color);
    }
    // Upper-floor windows stand on the walls that face the forecourt.
    if (tier >= 1 && edge.out[1] > 0.9) {
      const spots = [];
      if (i === 0) {
        for (let k = 0; k < 5; k++)
          for (const x of [centre - upper.half - 6 - 3.9 * k, centre + upper.half + 6 + 3.9 * k])
            spots.push(edge.a[0] - x);
      } else {
        const count = Math.floor((edge.length - 3.5) / 3.9);
        for (let k = 0; k < count; k++) spots.push(edge.length / 2 + (k - (count - 1) / 2) * 3.9);
      }
      for (const s of spots) if (s > 1.6 && s < edge.length - 1.6) window(out, edge, s, tier);
    }
    // A row of narrow slots in the brickwork under the roof.
    if (tier >= 2) {
      const count = Math.floor((edge.length - 1) / 1.03);
      for (let k = 0; k < count; k++) {
        const s = edge.length / 2 + (k - (count - 1) / 2) * 1.03;
        panel(out, 'frame', edge, [s - 0.06, s + 0.06], [floor + 9.3, floor + 10.2], tint.slot, 0.035);
      }
    }
  }
}
function porch(out, tier) {
  const { centre, lower, upper, columns, piers } = entrance;
  const back = frontZ - 4,
    y = (h) => floor + h;
  const [l0, l1] = [centre - lower.half, centre + lower.half],
    [u0, u1] = [centre - upper.half, centre + upper.half];
  const wall = (slot, x0, x1, low, high, z, color) =>
    face(out, slot, [[x0, low, z], [x1, low, z], [x1, high, z], [x0, high, z]], [0, 0, 1], color);
  const level = (slot, x0, x1, h, z0, z1, color, side) =>
    face(out, slot, [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], [0, side, 0], color);
  const cheek = (x, low, high, side) =>
    face(
      out,
      'brick',
      [
        [x, low, back],
        [x, low, frontZ],
        [x, high, frontZ],
        [x, high, back],
      ],
      [side, 0, 0],
      tint.brickDark,
    );
  // Street-level hall front: dark glass between brick, under a cream soffit.
  wall('glass', l0, l1, floor, y(lower.top), back, tint.glass);
  level('concrete', l0, l1, floor, back, frontZ, tint.paving, 1);
  level('concrete', l0, l1, y(lower.top), back, frontZ, tint.creamShade, -1);
  cheek(l0, floor, y(lower.top), 1);
  cheek(l1, floor, y(lower.top), -1);
  // Upper gallery behind the cream frame.
  wall('brick', u0, u1, y(upper.floor), y(upper.top), back, tint.brickDark);
  level('concrete', u0, u1, y(upper.floor), back, frontZ, tint.creamShade, 1);
  level('concrete', u0, u1, y(upper.top), back, frontZ, tint.creamShade, -1);
  cheek(u0, y(upper.floor), y(upper.top), 1);
  cheek(u1, y(upper.floor), y(upper.top), -1);
  box(out, 'concrete', [l0, y(lower.top), frontZ - 0.5], [l1, y(upper.floor) + 0.04, frontZ + 0.08], tint.cream);
  box(out, 'concrete', [u0, y(upper.lintel), frontZ - 0.5], [u1, y(upper.top), frontZ + 0.08], tint.cream);
  const post = (x, low, high) =>
    box(out, 'concrete', [x - 0.38, low, frontZ - 0.7], [x + 0.38, high, frontZ + 0.04], tint.cream);
  for (const c of columns) {
    post(centre + c, floor, y(lower.top));
    post(centre + c, y(upper.floor) + 0.04, y(upper.lintel));
  }
  for (const c of piers) post(centre + c, y(upper.floor) + 0.04, y(upper.lintel));
  if (tier < 1) return;
  // Brick piers divide the hall front into five bays; the three middle ones hold doors.
  for (const c of columns)
    wall('brick', centre + c - 0.8, centre + c + 0.8, floor, y(lower.top), back + 0.05, tint.brickAlt);
  if (tier >= 2)
    for (const c of [-3.9, 0, 3.9])
      for (const x of [-1.1, 0, 1.1])
        box(
          out,
          'frame',
          [centre + c + x - 0.05, floor, back],
          [centre + c + x + 0.05, floor + 2.5, back + 0.12],
          tint.frame,
        );
}
function roof(out, tier) {
  const ledge = inset(0.25),
    crown = inset(1.9);
  for (const [i, edge] of edges.entries()) {
    const k = (i + 1) % edges.length;
    const q = (p, y) => [p[0], y, p[1]];
    face(
      out,
      'roof',
      [q(edge.a, brickTop), q(edge.b, brickTop), q(ledge[k], brickTop), q(ledge[i], brickTop)],
      up,
      tint.rib,
    );
    const toward = [edge.out[0], 1, edge.out[1]];
    face(
      out,
      'roof',
      [q(ledge[i], brickTop), q(ledge[k], brickTop), q(crown[k], roofTop), q(crown[i], roofTop)],
      toward,
      i % 2 ? tint.roof : tint.roofAlt,
    );
    if (tier < 2) continue;
    // Standing ribs on the sloped edge, clear of the corners.
    const count = Math.floor((edge.length - 4.4) / 1.8);
    for (let n = 0; n < count; n++) {
      const s = edge.length / 2 + (n - (count - 1) / 2) * 1.8;
      const at = (t, depth, y) => [
        edge.a[0] + edge.along[0] * t - edge.out[0] * depth,
        y + 0.06,
        edge.a[1] + edge.along[1] * t - edge.out[1] * depth,
      ];
      face(
        out,
        'roof',
        [at(s - 0.07, 0.25, brickTop), at(s + 0.07, 0.25, brickTop), at(s + 0.07, 1.9, roofTop), at(s - 0.07, 1.9, roofTop)],
        toward,
        tint.rib,
      );
    }
  }
  const triangles = earcut(crown.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((n) => [crown[n][0], roofTop, crown[n][1]]);
    const p = normalFor(...points)[1] < 0 ? [points[0], points[2], points[1]] : points;
    out.addTriangle('roof', 'palette:#ffffff', p, up, p.map(([x, , z]) => [x * 0.06, z * 0.06]), tint.roof);
  }
  ridge(out, -40.2, 57.4, -27.2, -16.7);
  ridge(out, -40.4, 54.2, -13.6, -3.1);
  ridge(out, -67.4, -44.6, 2.3, 23.4);
}
/** A low roof ridge over a gallery wing, set back from the edge. */
function ridge(out, x0, x1, z0, z1) {
  const middle = (z0 + z1) / 2,
    low = roofTop + 0.3,
    high = roofTop + 1.3;
  box(out, 'roof', [x0, roofTop - 0.1, z0], [x1, low, z1], tint.rib);
  for (const [z, color] of [
    [z0, tint.roofAlt],
    [z1, tint.roof],
  ])
    face(out, 'roof', [[x0, low, z], [x1, low, z], [x1, high, middle], [x0, high, middle]], up, color);
  for (const [x, side] of [
    [x0, -1],
    [x1, 1],
  ]) {
    let p = [
      [x, low, z0],
      [x, high, middle],
      [x, low, z1],
    ];
    if (normalFor(...p)[0] * side < 0) p = [p[0], p[2], p[1]];
    out.addTriangle('roof', 'palette:#ffffff', p, [side, 0, 0], [[0, 0], [0.5, 1], [1, 0]], tint.rib);
  }
}
/** Raised forecourt with central steps between brick cheeks and a paved slope on each side. */
function court(out, tier) {
  const { half, front, steps, slopes, toe } = forecourt,
    c = entrance.centre;
  const flat = (x0, x1, y0, y1, z0, z1, color) =>
    face(out, 'brick', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], up, color);
  flat(c - half, c + half, floor, floor, frontZ, front, tint.paving);
  for (const side of [-1, 1])
    face(
      out,
      'brick',
      [
        [c + side * half, footing, frontZ],
        [c + side * half, footing, front],
        [c + side * half, floor, front],
        [c + side * half, floor, frontZ],
      ],
      [side, 0, 0],
      tint.brickAlt,
    );
  for (const side of [-1, 1]) {
    const [x0, x1] = [c + side * slopes.half, c + side * half].sort((a, b) => a - b);
    face(
      out,
      'brick',
      [
        [x0, footing, front],
        [x1, footing, front],
        [x1, floor, front],
        [x0, floor, front],
      ],
      [0, 0, 1],
      tint.brickAlt,
    );
    const [s0, s1] = [c + side * steps.half, c + side * slopes.half].sort((a, b) => a - b);
    flat(s0, s1, floor, toe, front, slopes.foot, tint.pavingAlt);
    const x = c + side * slopes.half;
    face(
      out,
      'brick',
      [
        [x, footing, front],
        [x, footing, slopes.foot],
        [x, toe, slopes.foot],
        [x, floor, front],
      ],
      [side, 0, 0],
      tint.brickAlt,
    );
    // Brick cheek between the steps and the slope.
    const w = 0.28,
      m = c + side * steps.half,
      foot = steps.foot + 0.6;
    const top = [
      [floor + 0.75, front - 0.4],
      [toe + 1.5, foot],
    ];
    for (const s of [-1, 1])
      face(
        out,
        'brick',
        [
          [m + s * w, footing, top[0][1]],
          [m + s * w, footing, top[1][1]],
          [m + s * w, top[1][0], top[1][1]],
          [m + s * w, top[0][0], top[0][1]],
        ],
        [s, 0, 0],
        tint.brick,
      );
    flat(m - w, m + w, top[0][0], top[1][0], top[0][1], top[1][1], tint.step);
    face(
      out,
      'brick',
      [
        [m - w, footing, foot],
        [m + w, footing, foot],
        [m + w, top[1][0], foot],
        [m - w, top[1][0], foot],
      ],
      [0, 0, 1],
      tint.brick,
    );
    face(
      out,
      'brick',
      [
        [m - w, floor, top[0][1]],
        [m + w, floor, top[0][1]],
        [m + w, top[0][0], top[0][1]],
        [m - w, top[0][0], top[0][1]],
      ],
      [0, 0, -1],
      tint.brick,
    );
  }
  const count = [2, 6, steps.count, steps.count][tier],
    [x0, x1] = [c - steps.half + 0.28, c + steps.half - 0.28];
  for (let i = 0; i < count; i++) {
    const z0 = lerp(front, steps.foot, i / count),
      z1 = lerp(front, steps.foot, (i + 1) / count),
      y0 = lerp(floor, toe, i / count),
      y1 = lerp(floor, toe, (i + 1) / count);
    face(out, 'brick', [[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], [0, 0, 1], tint.brickAlt);
    flat(x0, x1, y1, y1, z0, z1, tint.step);
  }
  if (tier < 1) return;
  // Granite pedestal with two upright stones in the middle of the forecourt.
  box(out, 'concrete', [c - 1.9, floor - 0.1, front - 6.4], [c + 1.9, floor + 0.35, front - 3.6], tint.granite);
  box(out, 'concrete', [c - 1.1, floor + 0.25, front - 5.7], [c + 1.1, floor + 0.7, front - 4.3], tint.granite);
  for (const side of [-1, 1])
    box(
      out,
      'concrete',
      [c + side * 0.55 - 0.24, floor + 0.6, front - 5.4],
      [c + side * 0.55 + 0.24, floor + 3.6, front - 4.6],
      tint.granite,
    );
}
function draw(out, tier) {
  walls(out, tier);
  porch(out, tier);
  roof(out, tier);
  court(out, tier);
}
export const buildSkyline = outwardFaces((out) => draw(out, 0), { grade: -2 });
export const buildDistrict = outwardFaces((out) => draw(out, 1), { grade: -2 });
export const buildStreet = outwardFaces((out) => draw(out, 2), { grade: -2 });
export const buildCloseup = outwardFaces((out) => draw(out, 3), { grade: -2 });
