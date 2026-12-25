/** Watershed, Cape Town: two workshop halls side by side, the longer one with a screen of blades toward the dry dock. */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

export const surfaces = {
  sheet: { graph: 'metal_painted', slot: 'wall', roughness: 0.6, metallic: 0.08 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.55, metallic: 0.12 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark workshop glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.05,
  },
};
const white = [0.54, 0.545, 0.56];
const sheet = [0.47, 0.48, 0.5];
const roofing = [0.55, 0.575, 0.6];
const slate = [0.075, 0.088, 0.115];
const beam = [0.055, 0.066, 0.09];
const dark = [0.022, 0.027, 0.034];
const pane = [0.05, 0.062, 0.074];
const yellow = [0.82, 0.52, 0.03];
const vent = [0.03, 0.105, 0.19];
const teal = [0.03, 0.2, 0.27];
const cream = [0.6, 0.5, 0.3];
const gray = [0.2, 0.21, 0.22];
const light = [0.7, 0.71, 0.72];

/** Level 0 is the quay in front of the hall. The open terrain lies up to two meters lower beside the dry dock. */
const BASE = -3;
/** Heights measured in an open photograph of June 2014 against the mapped plan. */
const TOP = 13;
const EAVE = 9.7;
const SILL = 4.9;
const FLOOR = 5.6;
const FRONT = 16.6;
/** Both halls have one width and one roof; the gutter between them lies over z -7.24. */
const HALF = 11.92;
const GUTTER = -7.24;
const dock = { x: [-63.8, 58.7], z: [GUTTER, FRONT], ridge: FRONT - HALF };
const road = { x: [-25.9, 36.1], z: [-30.5, GUTTER], ridge: -18.87 };
const high = (hall) => (z) => {
  const half = z > hall.ridge ? hall.z[1] - hall.ridge : hall.ridge - hall.z[0];
  return TOP - ((TOP - EAVE) * Math.abs(z - hall.ridge)) / half;
};
const [X0, X1] = dock.x;

/** An upright block with only the named faces: n and s along z, w and e along x, t and b. */
function block(out, slot, [x0, x1], [y0, y1], [z0, z1], color, faces = 'nswet') {
  const p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
  const all = {
    n: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)],
      [0, 0, -1],
    ],
    s: [
      [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
      [0, 0, 1],
    ],
    w: [
      [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
      [-1, 0, 0],
    ],
    e: [
      [p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)],
      [1, 0, 0],
    ],
    t: [
      [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)],
      [0, 1, 0],
    ],
    b: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)],
      [0, -1, 0],
    ],
  };
  for (const f of faces) poly(out, slot, all[f][0], all[f][1], color);
}

/** An upright wall across the hall from y0 up to the roof line. */
function across(out, slot, x, way, zs, y0, top, color) {
  for (let i = 0; i + 1 < zs.length; i++) {
    const [a, b] = [zs[i], zs[i + 1]];
    const p = [
      [x, y0, a],
      [x, y0, b],
      [x, top(b), b],
      [x, top(a), a],
    ];
    poly(out, slot, p, [way, 0, 0], color);
  }
}

/** The two roof fields of a hall and its long ventilators on the dock side of the ridge. */
function roof(out, hall, runs, detail) {
  const [x0, x1] = hall.x;
  const top = high(hall);
  const over = detail > 1 && hall === dock ? 0.45 : 0;
  for (const [a, b] of [
    [hall.z[0], hall.ridge],
    [hall.ridge, hall.z[1] + over],
  ]) {
    const [ya, yb] = [top(a), top(b)];
    poly(
      out,
      'roof',
      [
        [x0, ya, a],
        [x1, ya, a],
        [x1, yb, b],
        [x0, yb, b],
      ],
      [0, 1, 0],
      roofing,
    );
  }
  const [z0, z1] = [hall.ridge + 0.15, hall.ridge + 1.75];
  for (const run of runs)
    block(out, 'frame', run, [top(z1) - 0.1, TOP + 0.35], [z0, z1], vent, detail ? 'nswet' : 'nst');
}

/** The long front toward the dry dock. */
function front(out, detail) {
  const z = FRONT;
  block(out, 'base', [X0, X1], [BASE, 4.4], [z - 1, z], slate, 's');
  block(
    out,
    'base',
    [X0, X1],
    [4.4, SILL],
    [z - 1, z + (detail > 1 ? 0.16 : 0)],
    beam,
    detail > 1 ? 'stbwe' : 's',
  );
  const solid0 = 50.2;
  if (detail < 1) {
    block(out, 'sheet', [X0, solid0], [SILL, EAVE], [z - 1, z], lerp(white, dark, 0.42), 's');
    block(out, 'sheet', [solid0, X1], [SILL, EAVE], [z - 1, z], sheet, 's');
    return;
  }
  block(out, 'glass', [X0, solid0], [SILL, EAVE], [z - 1, z - 0.05], detail > 1 ? pane : dark, 's');
  block(out, 'sheet', [solid0, X1], [SILL, EAVE], [z - 1, z + 0.12], sheet, 'sw');
  // Upright blades, all turned the same way, so that the front looks closed from one end.
  const step = detail > 1 ? 1.1 : 2.4;
  const half = detail > 1 ? 0.28 : 0.75;
  const count = Math.floor((49 - X0) / step);
  for (let k = 0; k < count; k++) {
    const x = 48.5 - k * step;
    const [a, b] = [
      [x - half * 0.92, z + 0.36],
      [x + half * 0.92, z + 0.36 - half * 0.8],
    ];
    const quadAt = (p, q, way) =>
      poly(
        out,
        'sheet',
        [
          [p[0], SILL + 0.05, p[1]],
          [q[0], SILL + 0.05, q[1]],
          [q[0], EAVE - 0.08, q[1]],
          [p[0], EAVE - 0.08, p[1]],
        ],
        way,
        white,
      );
    quadAt(a, b, [0.4, 0, 1]);
    if (detail > 1) quadAt([a[0] - 0.02, a[1] - 0.05], [b[0] - 0.02, b[1] - 0.05], [-0.4, 0, -1]);
    if (detail > 2) quadAt([a[0] - 0.02, a[1] - 0.05], a, [-1, 0, 0]);
  }
  if (detail > 1) {
    for (const y of detail > 2 ? [SILL + 0.06, 6, 7.5, 9] : [7.5])
      block(out, 'frame', [X0, solid0], [y - 0.04, y + 0.04], [z, z + 0.08], light, 'stb');
    block(out, 'frame', [X0, X1], [EAVE - 0.12, EAVE + 0.02], [z - 0.05, z + 0.5], light, 'swetb');
    for (let x = solid0 + 1; x < X1 - 0.4; x += 1)
      if (detail > 2)
        block(
          out,
          'sheet',
          [x - 0.03, x + 0.03],
          [SILL, EAVE - 0.12],
          [z + 0.12, z + 0.17],
          white,
          'swe',
        );
    block(out, 'sheet', [solid0, X1], [7.3, 7.37], [z + 0.12, z + 0.16], white, 'stb');
  }
  // Wide workshop windows with pale frames in the western half, a door, and closed bays in the east.
  for (let x = -11.9; x > X0 + 2; x -= 4.1) {
    if (detail < 2) {
      block(out, 'glass', [x - 1.5, x + 1.5], [1.3, 4.3], [z, z + 0.03], pane, 's');
      continue;
    }
    block(out, 'frame', [x - 1.58, x + 1.58], [1.22, 4.36], [z, z + 0.05], light, 'swetb');
    block(out, 'glass', [x - 1.48, x + 1.48], [1.32, 4.28], [z, z + 0.07], pane, 's');
    const bars = detail > 2 ? [-0.98, -0.49, 0, 0.49, 0.98] : [-0.5, 0.5];
    for (const t of bars)
      block(
        out,
        'frame',
        [x + t - 0.03, x + t + 0.03],
        [1.32, 4.28],
        [z + 0.07, z + 0.1],
        light,
        'swe',
      );
    for (const y of detail > 2 ? [2.05, 2.8, 3.55] : [3.3])
      block(
        out,
        'frame',
        [x - 1.48, x + 1.48],
        [y - 0.03, y + 0.03],
        [z + 0.07, z + 0.09],
        light,
        'stb',
      );
  }
  block(out, 'glass', [-7.9, -3.7], [0, 4.2], [z, z + 0.05], pane, 's');
  if (detail < 2) return;
  for (const x of [-7.9, -5.8, -3.7])
    block(out, 'frame', [x - 0.06, x + 0.06], [0, 4.25], [z + 0.05, z + 0.12], light, 'swe');
  block(out, 'frame', [-7.9, -3.7], [3, 3.1], [z + 0.05, z + 0.12], light, 'stb');
  for (const x of [44.8, 48.6, 52.4, 56.2]) {
    block(
      out,
      'base',
      [x - 1.55, x + 1.55],
      [0, 4.1],
      [z, z + 0.05],
      lerp(slate, gray, 0.35),
      'swet',
    );
    if (detail > 2)
      block(out, 'base', [x - 0.03, x + 0.03], [0, 4.1], [z + 0.05, z + 0.08], beam, 'swe');
  }
}

/** Low workshops of the dock company against the front. */
function annexes(out, detail) {
  const z = FRONT;
  block(out, 'base', [-1.6, 4.6], [BASE, 3.4], [z, 20.2], cream, 'swet');
  block(out, 'base', [5.8, 13.6], [BASE, 3], [z, 21.4], cream, 'swet');
  block(out, 'base', [34.4, 43.3], [BASE, 2.8], [z, 21.4], light, 'swet');
  if (detail < 1) return block(out, 'frame', [13.6, 34.4], [BASE, 3.3], [z, 21.4], teal, 'swet');
  block(out, 'frame', [13.6, 34.4], [2.75, 3.3], [z, 21.4], teal, 'swetb');
  block(out, 'glass', [13.6, 34.4], [BASE, 2.75], [z, 20], lerp(teal, dark, 0.6), 's');
  block(out, 'base', [13.6, 34.4], [BASE, 0.05], [z, 21.4], gray, 'st');
  if (detail < 2) return;
  for (let k = 0; k <= 9; k++) {
    const x = 13.8 + k * 2.27;
    block(out, 'frame', [x - 0.09, x + 0.09], [0.05, 2.75], [21.1, 21.28], cream, 'nswe');
  }
  for (let k = 0; k < 4; k++)
    block(out, 'glass', [6.5 + k * 1.75, 7.6 + k * 1.75], [0.9, 2.4], [21.4, 21.44], pane, 'swetb');
  for (const x of [34.4, 38.85, 43.2])
    block(out, 'frame', [x, x + 0.14], [0, 2.8], [21.4, 21.46], vent, 'swe');
  for (const [x, y0] of [
    [36, 1.1],
    [37.2, 0],
    [40.6, 1.1],
  ])
    block(out, 'glass', [x, x + 0.95], [y0, 2.2], [21.4, 21.44], pane, 'swet');
}

/** The gable toward the harbor: white roof edge and truss before a set-back wall, with the hung floor behind it. */
function gable(out, detail) {
  const x = X1;
  const way = 1;
  const rear = GUTTER;
  const RIDGE = dock.ridge;
  const roofAt = high(dock);
  const PANEL = 9;
  const back = x - 1.6;
  if (detail < 1) {
    across(out, 'glass', x, way, [rear, RIDGE, PANEL], BASE, roofAt, dark);
    across(out, 'sheet', x, way, [PANEL, FRONT], BASE, roofAt, yellow);
    return;
  }
  // Side walls, floor and roof underside of the porch.
  const span = [back, x];
  block(out, 'base', span, [BASE, 0], [rear, FRONT], gray, 'te');
  block(out, 'sheet', span, [0, EAVE], [rear - 0.3, rear], sheet, 's');
  block(out, 'sheet', span, [0, EAVE], [FRONT, FRONT + 0.3], sheet, 'n');
  for (const [a, b] of [
    [rear, RIDGE],
    [RIDGE, FRONT],
  ])
    poly(
      out,
      'sheet',
      [
        [back, roofAt(a) - 0.12, a],
        [x, roofAt(a) - 0.12, a],
        [x, roofAt(b) - 0.12, b],
        [back, roofAt(b) - 0.12, b],
      ],
      [0, -1, 0],
      gray,
    );
  const wallTop = (z) => roofAt(z) - 0.12;
  across(out, 'glass', back, way, [rear, RIDGE, PANEL], 0, wallTop, dark);
  across(out, 'sheet', back, way, [PANEL, FRONT], 0, wallTop, yellow);
  const end = PANEL;
  const near = (d) => [back, back + d];
  block(out, 'frame', near(0.12), [FLOOR, FLOOR + 0.7], [rear, end], gray, 'etb');
  if (detail > 1) {
    // Glazing bars, the sliding door in the middle of the street and the lattice columns.
    for (let z = rear + 1.5; z < end - 0.2; z += 1.5) {
      block(out, 'frame', near(0.08), [0, wallTop(z)], [z - 0.04, z + 0.04], white, 'nswe');
    }
    for (const y of [2.8, 8.4])
      block(out, 'frame', near(0.08), [y - 0.04, y + 0.04], [rear, end], white, 'wetb');
    block(out, 'frame', near(0.35), [0, 2.95], [-3.4, 0.4], slate, 'nswet');
    block(out, 'glass', near(0.4), [0, 2.6], [-3, 0], pane, 'e');
  }
  // Truss in the plane of the gable.
  const tx = x - 0.25;
  const chord = 9.5;
  const r = detail > 1 ? 0.09 : 0.14;
  bar(out, 'frame', [tx, chord, rear], [tx, chord, FRONT], r * 1.3, light);
  for (const [a, b] of [
    [rear, RIDGE],
    [RIDGE, FRONT],
  ]) {
    const edge = (z, o) => [x, roofAt(z) + o, z];
    poly(
      out,
      'frame',
      [edge(a, -0.42), edge(b, -0.42), edge(b, 0.05), edge(a, 0.05)],
      [way, 0, 0],
      light,
    );
    if (detail < 2) continue;
    const sign = b > RIDGE ? 1 : -1;
    const far = sign > 0 ? FRONT : rear;
    const n = Math.max(2, Math.round(Math.abs(far - RIDGE) / 2.96));
    for (let k = 0; k < n; k++) {
      const [p, q] = [RIDGE + ((far - RIDGE) * k) / n, RIDGE + ((far - RIDGE) * (k + 1)) / n];
      if (k || sign > 0) bar(out, 'frame', [tx, chord, p], [tx, roofAt(p) - 0.4, p], r, light);
      if (k < n - 1 || roofAt(q) - 0.4 > chord + 0.3)
        bar(out, 'frame', [tx, chord, p], [tx, roofAt(q) - 0.4, q], r, light);
    }
  }
  for (const z of [rear + 0.35, FRONT - 0.35]) {
    if (detail < 2) {
      block(out, 'frame', [tx - 0.2, tx + 0.2], [0, chord], [z - 0.2, z + 0.2], light, 'nswe');
      continue;
    }
    const s = z > 0 ? -1 : 1;
    for (const o of [0, 0.75])
      bar(out, 'frame', [tx, 0, z + s * o], [tx, chord, z + s * o], 0.08, light);
    const n = detail > 2 ? 9 : 5;
    for (let k = 0; k < n; k++) {
      const [y0, y1] = [(k * chord) / n, ((k + 1) * chord) / n];
      bar(
        out,
        'frame',
        [tx, y0, z + s * (k % 2 ? 0.75 : 0)],
        [tx, y1, z + s * (k % 2 ? 0 : 0.75)],
        0.045,
        light,
      );
    }
  }
}

/** The other gables, the walls toward Dock Road and the low part in the northeast. */
function others(out, detail) {
  const plain = (x, way, hall, from, to) => {
    const ring = [from, hall.ridge, to];
    across(out, 'base', x, way, [from, to], BASE, () => 4.4, slate);
    across(out, 'sheet', x, way, ring, 4.4, high(hall), sheet);
    if (!detail) return;
    const near = (d) => (way > 0 ? [x, x + d] : [x - d, x]);
    const side = way > 0 ? 'e' : 'w';
    if (detail > 1) block(out, 'frame', near(0.1), [4.3, 4.5], [from, to], beam, `${side}tb`);
    for (const [a, b] of ring.slice(1).map((z, i) => [ring[i], z])) {
      const edge = (z, o) => [x + way * 0.02, high(hall)(z) + o, z];
      poly(
        out,
        'frame',
        [edge(a, -0.42), edge(b, -0.42), edge(b, 0.03), edge(a, 0.03)],
        [way, 0, 0],
        light,
      );
    }
  };
  // West end of the long hall with the doors of the market street in its middle.
  plain(X0, -1, dock, GUTTER, FRONT);
  const west = (d) => [X0 - d, X0];
  if (detail > 0) block(out, 'glass', west(0.04), [0, 4], [-5, 2.4], pane, 'w');
  if (detail > 1) {
    for (let k = 0; k <= 5; k++)
      block(out, 'frame', west(0.12), [0, 4.1], [-5.05 + k * 1.48, -4.95 + k * 1.48], light, 'nsw');
    block(out, 'frame', west(0.12), [2.7, 2.8], [-5, 2.4], light, 'wtb');
    block(out, 'frame', west(0.12), [4, 4.1], [-5, 2.4], light, 'wtb');
  }
  plain(road.x[0], -1, road, road.z[0], GUTTER);
  plain(road.x[1], 1, road, road.z[0], GUTTER);
  if (detail > 0) block(out, 'glass', [36.1, 36.16], [0, 2.5], [-26.9, -23.9], pane, 'nset');
  // Long rear walls: slate below, pale sheet with a band of windows above.
  for (const [a, b, z] of [
    [X0, road.x[0], GUTTER],
    [road.x[1], X1, GUTTER],
    [road.x[0], road.x[1], road.z[0]],
  ]) {
    block(out, 'base', [a, b], [BASE, 4.4], [z, z + 1], slate, 'n');
    block(out, 'sheet', [a, b], [4.4, EAVE], [z, z + 1], sheet, 'n');
    if (!detail) continue;
    const count = Math.max(1, Math.floor((b - a) / 4.4));
    for (let k = 0; k < count; k++) {
      const x = a + ((k + 0.5) * (b - a)) / count;
      if (detail > 1)
        block(out, 'frame', [x - 1.6, x + 1.6], [6, 8.2], [z - 0.05, z], light, 'nwetb');
      block(out, 'glass', [x - 1.5, x + 1.5], [6.1, 8.1], [z - 0.07, z], pane, 'n');
      if (detail > 1)
        for (const t of [-0.5, 0.5])
          block(
            out,
            'frame',
            [x + t - 0.03, x + t + 0.03],
            [6.1, 8.1],
            [z - 0.1, z - 0.07],
            light,
            'nwe',
          );
    }
  }
  block(out, 'base', [road.x[1], X1], [BASE, 3.8], [-13.02, GUTTER], slate, 'nwe');
  block(out, 'roof', [road.x[1], X1], [3.7, 3.8], [-13.02, GUTTER], roofing, 't');
  if (detail > 1)
    for (let k = 0; k < 7; k++) {
      const x = 37.4 + k * 3.05;
      block(out, 'frame', [x - 0.08, x + 2.58], [0.32, 3.08], [-13.07, -13.02], light, 'nwetb');
      block(out, 'glass', [x, x + 2.5], [0.4, 3], [-13.1, -13.02], pane, 'n');
    }
}

function build(out, detail) {
  roof(
    out,
    dock,
    [
      [-59.5, -23.9],
      [-20.5, 16.8],
      [19.5, 56.5],
    ],
    detail,
  );
  roof(
    out,
    road,
    [
      [-23.5, 4],
      [7, 34],
    ],
    detail,
  );
  front(out, detail);
  annexes(out, detail);
  gable(out, detail);
  others(out, detail);
}

export function buildCloseup(out) {
  build(out, 3);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildSkyline(out) {
  build(out, 0);
}
