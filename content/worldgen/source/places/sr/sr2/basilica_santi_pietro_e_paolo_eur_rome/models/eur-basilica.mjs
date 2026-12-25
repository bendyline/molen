import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  slate: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.05 },
  marble: {
    localRef: 'palette:#ffffff',
    name: 'carved statue stone',
    slot: 'trim',
    roughness: 0.82,
    metallic: 0,
  },
  shadow: {
    localRef: 'palette:#ffffff',
    name: 'bronze doors, barred windows and dark openings',
    slot: 'window',
    roughness: 0.7,
    metallic: 0,
  },
};

const TAN = rgb('dccfb4');
const TAN_WARM = rgb('d8caad');
const CORNER = rgb('dfd4bd');
const PALE = rgb('ebe4d6');
const PANEL = rgb('d3c9b7');
const STEP = rgb('c4bdae');
const STEP_EDGE = rgb('d2ccbf');
const SCALE = [rgb('a89c84'), rgb('a3967e'), rgb('ada18a')];
const SCALE_EDGE = rgb('6b6354');
const BRONZE = rgb('4f7f6c');
const DARK = rgb('26231f');
const GLASS = rgb('3b4248');
const IRON = rgb('4a463f');
const LETTER = rgb('a89a80');

// Heights over the foot of the steps. Plan: OpenStreetMap way 23432370, made regular.
const FOUNDATION = -7.8;
const FLOOR = 2.4;
const FRIEZE = 20.9;
const CORNICE = 24;
const CUBE = 30.9;
const RING = 39.2;
const LANTERN = 56;
const ARM = 12.45;
const END = 27.7;
const CORE = 17.8;
const FLANK = END - CORE;

const around = (reach) => [
  [-reach, -reach],
  [-reach, reach],
  [reach, reach],
  [reach, -reach],
];
/** Level rectangle, seen from above or (with `up` false) from below. */
function level(out, slot, x0, x1, z0, z1, y, color, up = true) {
  const ring = [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  quad4(out, slot, ...(up ? ring : ring.reverse()), color);
}
/** Walls of a square block with its top and, on request, its underside. */
function block(out, slot, reach, y0, y1, color, { top = true, bottom = false, at = [0, 0] } = {}) {
  const ring = around(reach).map(([x, z]) => [at[0] + x, at[1] + z]);
  extrude(out, slot, ring, y0, y1, color, { top: false });
  const sides = [at[0] - reach, at[0] + reach, at[1] - reach, at[1] + reach];
  if (top) level(out, slot, ...sides, y1, color);
  if (bottom) level(out, slot, ...sides, y0, color, false);
}
/** The cross as a slab: walls along the outline, faces split into five rectangles. */
function crossSlab(out, grow, y0, y1, color, top) {
  extrude(out, 'stone', crossOutline(grow), y0, y1, color, { top: false });
  const [a, e, c] = [ARM + grow, END + grow, CORE + grow];
  for (const [y, up] of top
    ? [
        [y0, false],
        [y1, true],
      ]
    : [[y0, false]]) {
    level(out, 'stone', -c, c, -c, c, y, color, up);
    level(out, 'stone', -a, a, c, e, y, color, up);
    level(out, 'stone', -a, a, -e, -c, y, color, up);
    level(out, 'stone', c, e, -a, a, y, color, up);
    level(out, 'stone', -e, -c, -a, a, y, color, up);
  }
}
/** Outline of the Greek cross with the corners of the central block; `grow` moves it outward. */
function crossOutline(grow) {
  const [a, e, c] = [ARM + grow, END + grow, CORE + grow];
  const quarter = [
    [a, e],
    [a, c],
    [c, c],
    [c, a],
    [e, a],
  ];
  const turn = ([x, z]) => [z, -x];
  const ring = [];
  let part = quarter;
  for (let i = 0; i < 4; i++) {
    ring.push(...part);
    part = part.map(turn);
  }
  return ring;
}

/** A wall from FLOOR to CORNICE: tan brickwork with narrow pale bands under a pale frieze. */
function bandedWall(out, detail, F, u0, u1, d = 0) {
  const face = (low, high, color) =>
    quad4(
      out,
      'stone',
      F.P(u0, low, d),
      F.P(u1, low, d),
      F.P(u1, high, d),
      F.P(u0, high, d),
      color,
    );
  if (detail === 0) face(FLOOR, FRIEZE, TAN);
  else {
    const pitch = (FRIEZE - FLOOR) / 7.5;
    for (let i = 0; i < 8; i++) {
      const low = FLOOR + i * pitch;
      const top = Math.min(FRIEZE, low + pitch - 0.48);
      face(low, top, i % 2 ? TAN_WARM : TAN);
      if (top < FRIEZE) face(top, low + pitch, PALE);
    }
  }
  face(FRIEZE, CORNICE - 0.9, PALE);
}

/** Opening set back into a wall plane: four reveals and a dark back. */
function recess(out, F, u0, u1, y0, y1, depth, reveal, backSlot, back) {
  const p = (u, y, d) => F.P(u, y, d);
  if (y0 === FLOOR) {
    // A low threshold keeps the floor of the opening clear of the paving.
    y0 += 0.12;
    quad4(out, 'stone', p(u0, FLOOR, 0), p(u1, FLOOR, 0), p(u1, y0, 0), p(u0, y0, 0), reveal);
  }
  quad4(out, 'stone', p(u0, y0, 0), p(u0, y0, -depth), p(u0, y1, -depth), p(u0, y1, 0), reveal);
  quad4(out, 'stone', p(u1, y0, -depth), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, -depth), reveal);
  quad4(out, 'stone', p(u0, y1, -depth), p(u1, y1, -depth), p(u1, y1, 0), p(u0, y1, 0), reveal);
  quad4(out, 'stone', p(u0, y0, 0), p(u1, y0, 0), p(u1, y0, -depth), p(u0, y0, -depth), reveal);
  quad4(
    out,
    backSlot,
    p(u0, y0, -depth),
    p(u1, y0, -depth),
    p(u1, y1, -depth),
    p(u0, y1, -depth),
    back,
  );
}

/** Flank of an arm. The stack of six barred windows and a small door stands beside the corner. */
function flank(out, detail, F, windowsAtStart) {
  const [w0, w1] = windowsAtStart ? [0.12, 1.12] : [FLANK - 1.12, FLANK - 0.12];
  if (detail === 0) {
    bandedWall(out, 0, F, 0, FLANK);
    return;
  }
  bandedWall(out, detail, F, 0, w0);
  bandedWall(out, detail, F, w1, FLANK);
  const pitch = (FRIEZE - FLOOR) / 7.5;
  const strip = (low, high) =>
    quad4(out, 'stone', F.P(w0, low), F.P(w1, low), F.P(w1, high), F.P(w0, high), PALE);
  for (let i = 0; i < 7; i++) {
    const low = FLOOR + i * pitch;
    const top = low + pitch - 0.48;
    if (detail === 2) recess(out, F, w0, w1, low, top, 0.45, PALE, 'shadow', DARK);
    else quad4(out, 'shadow', F.P(w0, low), F.P(w1, low), F.P(w1, top), F.P(w0, top), DARK);
    strip(top, low + pitch);
    if (detail === 2 && i > 0)
      for (const share of [0.27, 0.5, 0.73]) {
        const u = w0 + share * (w1 - w0);
        quad4(
          out,
          'shadow',
          F.P(u - 0.035, low, -0.2),
          F.P(u + 0.035, low, -0.2),
          F.P(u + 0.035, top, -0.2),
          F.P(u - 0.035, top, -0.2),
          IRON,
        );
      }
  }
  strip(FLOOR + 7 * pitch, CORNICE - 0.9);
}

/** Round limb from a to b with a closed end on either side. */
function limb(out, slot, a, b, ra, rb, color, sides = 6) {
  const d = b.map((v, i) => v - a[i]);
  const n = Math.hypot(...d);
  const axis = d.map((v) => v / n);
  const seed = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const u0 = cross(seed, axis);
  const m = Math.hypot(...u0);
  const u = u0.map((v) => v / m);
  const w = cross(axis, u);
  const ring = (c, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i * Math.PI * 2) / sides;
      return c.map((v, k) => v + r * (Math.cos(t) * u[k] + Math.sin(t) * w[k]));
    });
  const [A, B] = [ring(a, ra), ring(b, rb)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, A[i], A[j], B[j], B[i], color);
  }
  fan(out, slot, B, color);
  fan(out, slot, A.slice().reverse(), color);
}

/** Standing draped figure: a lathe of four rings, a head and two arms. */
function figure(out, slot, [x, y, z], height, color, { sides = 8, arm = 0, wings = 0 } = {}) {
  const s = height / 6;
  const layers = (list, dz) =>
    lathe(
      out,
      slot,
      [x, z + dz * s],
      list.map(([h, rx, rz]) => [y + h * s, rx * s, rz * s]),
      sides,
      color,
    );
  if (sides < 5) {
    layers(
      [
        [0, 1.05, 0.8],
        [4.9, 0.95, 0.6],
        [6, 0.35, 0.35],
      ],
      0,
    );
    return;
  }
  layers(
    [
      [0, 0.92, 0.72],
      [1.7, 0.8, 0.6],
      [3.4, 0.98, 0.62],
      [4.7, 1.0, 0.5],
      [5.02, 0.42, 0.34],
      [5.1, 0.2, 0.22],
    ],
    0,
  );
  layers(
    [
      [4.95, 0.2, 0.22],
      [5.2, 0.3, 0.36],
      [5.6, 0.34, 0.38],
      [5.9, 0.24, 0.27],
      [6, 0.08, 0.08],
    ],
    0.06,
  );
  const F = facade([x, z], [1, 0]);
  const arms = sides < 7 ? 3 : 6;
  for (const side of [-1, 1]) {
    // Upper arm down the side, forearm across the body or raised.
    const at = (u, h, d) => F.P(u * side * s, y + h * s, d * s);
    limb(out, slot, at(0.82, 4.62, 0), at(1.08, 3.2, 0.12), 0.27 * s, 0.24 * s, color, arms);
    if (side === arm)
      limb(out, slot, at(1.06, 3.25, 0.15), at(1.12, 4.5, 0.75), 0.23 * s, 0.14 * s, color, arms);
    else if (arms > 3)
      limb(out, slot, at(1.06, 3.25, 0.12), at(0.42, 3.05, 0.78), 0.23 * s, 0.16 * s, color, arms);
    if (wings) {
      const inner = side * 0.3 * s;
      const outer = side * 1.75 * s;
      const p = [
        F.P(inner, y + 2.2 * s, -0.62 * s),
        F.P(outer, y + 3.4 * s, -0.95 * s),
        F.P(outer, y + 6.1 * s, -0.95 * s),
        F.P(inner, y + 4.7 * s, -0.62 * s),
      ];
      const q = p.map(([px, py, pz]) => [px, py, pz - 0.14]);
      const front = side > 0 ? p : p.slice().reverse();
      const rear = side > 0 ? q.slice().reverse() : q;
      quad4(out, slot, ...front, color);
      quad4(out, slot, ...rear, color);
      for (let i = 0; i < 4; i++) {
        const [m, n] = side > 0 ? [i, (i + 1) % 4] : [(i + 1) % 4, i];
        quad4(out, slot, q[m], q[n], p[n], p[m], color);
      }
    }
  }
}

/** One arm: end wall with its tall portal, and the two flanks. `side` 0 is the main front. */
function arm(out, detail, turn, side) {
  const at = (x, z) => {
    const [c, s] = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][turn];
    return [x * c + z * s, -x * s + z * c];
  };
  const face = (from, to) => facade(from, [to[0] - from[0], to[1] - from[1]]);
  const F = face(at(-ARM, END), at(ARM, END));
  const mid = ARM;
  const half = 3.85;
  const outer = 5.35;
  flank(out, detail, face(at(ARM, END), at(ARM, CORE)), false);
  flank(out, detail, face(at(-ARM, CORE), at(-ARM, END)), true);
  bandedWall(out, detail, F, 0, mid - outer - 0.12);
  bandedWall(out, detail, F, mid + outer + 0.12, 2 * ARM);
  // Frieze over the portal, and the narrow dark joints beside the pilasters.
  quad4(
    out,
    'stone',
    F.P(mid - outer - 0.12, FRIEZE),
    F.P(mid + outer + 0.12, FRIEZE),
    F.P(mid + outer + 0.12, CORNICE - 0.9),
    F.P(mid - outer - 0.12, CORNICE - 0.9),
    PALE,
  );
  for (const [a, b] of [
    [mid - outer - 0.12, mid - outer],
    [mid + outer, mid + outer + 0.12],
  ])
    if (detail) recess(out, F, a, b, FLOOR, FRIEZE, 0.3, PANEL, 'stone', LETTER);
    else quad4(out, 'stone', F.P(a, FLOOR), F.P(b, FLOOR), F.P(b, FRIEZE), F.P(a, FRIEZE), LETTER);
  for (const [a, b] of [
    [mid - outer, mid - half],
    [mid + half, mid + outer],
  ])
    if (detail) fbox(out, 'stone', F, a, b, FLOOR, FRIEZE - 0.02, -0.3, 0.16, PALE);
    else quad4(out, 'stone', F.P(a, FLOOR), F.P(b, FLOOR), F.P(b, FRIEZE), F.P(a, FRIEZE), PALE);
  const depth = 3.6;
  const door = side === 0 ? [2.7, 5.6] : [2.4, 3.4];
  recess(out, F, mid - half, mid + half, FLOOR, FRIEZE, depth, PALE, 'stone', PANEL);
  const back = (u0, u1, y0, y1, d, color, slot = 'stone') =>
    fbox(out, slot, F, mid + u0, mid + u1, y0, y1, -depth, -depth + d, color);
  back(-door[0] / 2, door[0] / 2, FLOOR, FLOOR + door[1], 0.42, DARK, 'shadow');
  if (detail === 0) return;
  if (side === 0) {
    // White door frame, inscription slab, coronation relief and a small figure under it.
    back(-2.15, -1.35, FLOOR, FLOOR + 6.4, 0.5, PALE);
    back(1.35, 2.15, FLOOR, FLOOR + 6.4, 0.5, PALE);
    back(-2.15, 2.15, FLOOR + 5.6, FLOOR + 6.4, 0.52, PALE);
    back(-2.15, 2.15, FLOOR + 6.75, FLOOR + 7.95, 0.14, PALE);
  }
  if (detail < 2) {
    if (side === 0) back(-1.85, 1.85, FLOOR + 10.9, FLOOR + 14.9, 0.3, PALE);
    return;
  }
  // Grid of relief panels on the back wall and on both reveals.
  const rows = [0.9, 3.4, 5.9, 8.4, 10.9, 13.4, 15.9];
  for (const [row, low] of rows.entries())
    for (let column = -2; column <= 2; column++) {
      const inside = Math.abs(column) < 2;
      if (side === 0 && inside && (row < 3 || (row >= 4 && row < 6))) continue;
      if (side === 0 && column === 0 && row === 3) continue;
      if (side !== 0 && inside && row < 2) continue;
      const u = column * 1.48;
      back(u - 0.54, u + 0.54, FLOOR + low, FLOOR + low + 1.95, 0.12, PALE);
    }
  for (const low of rows)
    for (const d of [0.55, 2.0]) {
      const [y0, y1] = [FLOOR + low, FLOOR + low + 1.95];
      const [a, b] = [-d - 1.05, -d];
      const left = mid - half + 0.1;
      const right = mid + half - 0.1;
      quad4(
        out,
        'stone',
        F.P(left, y0, b),
        F.P(left, y0, a),
        F.P(left, y1, a),
        F.P(left, y1, b),
        PANEL,
      );
      quad4(
        out,
        'stone',
        F.P(right, y0, a),
        F.P(right, y0, b),
        F.P(right, y1, b),
        F.P(right, y1, a),
        PANEL,
      );
      for (const y of [y1]) {
        quad4(
          out,
          'stone',
          F.P(left - 0.1, y, b),
          F.P(left, y, b),
          F.P(left, y, a),
          F.P(left - 0.1, y, a),
          PANEL,
        );
        quad4(
          out,
          'stone',
          F.P(right, y, b),
          F.P(right + 0.1, y, b),
          F.P(right + 0.1, y, a),
          F.P(right, y, a),
          PANEL,
        );
      }
    }
  if (side === 0) {
    back(-1.95, 1.95, FLOOR + 10.85, FLOOR + 15.0, 0.12, PANEL);
    const [cx, cz] = [0, END - depth + 0.3];
    for (const [dx, dy, size] of [
      [0, 1.35, 2.5],
      [-1.15, 0.35, 2.9],
      [1.1, 0.35, 2.9],
      [0.35, 0.2, 1.7],
      [-0.6, 2.75, 1.1],
      [0.75, 2.75, 1.1],
    ])
      figure(out, 'marble', [cx + dx, FLOOR + 10.9 + dy, cz], size, PALE, { sides: 5 });
    figure(out, 'marble', [cx, FLOOR + 8.3, cz + 0.1], 2.3, PALE, { sides: 6 });
  } else {
    // Iron gate across the foot of the side and rear portals.
    for (let i = 0; i <= 12; i++) {
      const u = mid - half + 0.1 + (i * (2 * half - 0.2)) / 12;
      fbox(
        out,
        'metal',
        F,
        u - 0.04,
        u + 0.04,
        FLOOR,
        FLOOR + (i % 3 ? 3.3 : 3.9),
        -0.6,
        -0.52,
        IRON,
      );
    }
    for (const y of [0.35, 2.9])
      fbox(
        out,
        'metal',
        F,
        mid - half,
        mid + half,
        FLOOR + y,
        FLOOR + y + 0.1,
        -0.61,
        -0.51,
        IRON,
        {
          bottom: true,
        },
      );
  }
  // The two-line inscription, one strip a word.
  const words =
    side === 0
      ? [
          [5, 2, 8, 9, 11, 5, 2, 5],
          [1, 5, 4, 4, 9, 9, 2, 9, 8, 8],
        ]
      : [
          [4, 6, 9, 3, 7, 8, 5],
          [6, 5, 8, 2, 9, 7],
        ];
  for (const [line, lengths] of words.entries()) {
    const total = lengths.reduce((sum, n) => sum + n + 1.1, -1.1);
    const unit = 22.4 / total;
    let u = mid - 11.2;
    const y = CORNICE - 1.75 - line * 0.72;
    for (const n of lengths) {
      quad4(
        out,
        'stone',
        F.P(u, y, 0.035),
        F.P(u + n * unit, y, 0.035),
        F.P(u + n * unit, y + 0.42, 0.035),
        F.P(u, y + 0.42, 0.035),
        LETTER,
      );
      u += (n + 1.1) * unit;
    }
  }
}

/** Round drum with eight oculi in flat rectangular recesses. */
function drum(out, detail) {
  const radius = 16.4;
  const low = CUBE - 0.1;
  const high = 38.1;
  const top = 37.3;
  if (detail === 0) {
    lathe(
      out,
      'stone',
      [0, 0],
      [
        [low, radius, radius],
        [high, radius, radius],
      ],
      20,
      CORNER,
      { capTop: false },
    );
  } else {
    const half = Math.asin(2.85 / radius);
    const plain = Math.PI / 4 - 2 * half;
    const cuts = detail === 2 ? 5 : 3;
    const p = (a, y, r = radius) => [r * Math.sin(a), y, r * Math.cos(a)];
    for (let i = 0; i < 8; i++) {
      const middle = (i * Math.PI) / 4;
      for (let k = 0; k < cuts; k++) {
        const a = middle + half + (k * plain) / cuts;
        const b = a + plain / cuts;
        quad4(out, 'stone', p(a, low), p(b, low), p(b, high), p(a, high), CORNER);
      }
      const chord = radius * Math.cos(half);
      const [dx, dz] = [Math.sin(middle), Math.cos(middle)];
      const F = facade([dx * chord - dz * 2.85, dz * chord + dx * 2.85], [dz, -dx]);
      const arc = [0, 1, 2, 3, 4].map((k) => middle - half + (k * half) / 2);
      // Curved lintel over the recess, with its underside.
      for (let k = 0; k < 4; k++) {
        const [a, b] = [arc[k], arc[k + 1]];
        quad4(out, 'stone', p(a, top), p(b, top), p(b, high), p(a, high), PALE);
      }
      fan(
        out,
        'stone',
        [...arc.map((a) => p(a, top)).reverse(), F.P(0, top, -0.75), F.P(5.7, top, -0.75)],
        PANEL,
      );
      const q = (u, y, d) => F.P(u, y, d);
      quad4(out, 'stone', q(0, low, 0), q(0, low, -0.75), q(0, top, -0.75), q(0, top, 0), PANEL);
      quad4(
        out,
        'stone',
        q(5.7, low, -0.75),
        q(5.7, low, 0),
        q(5.7, top, 0),
        q(5.7, top, -0.75),
        PANEL,
      );
      quad4(
        out,
        'stone',
        q(0, low, -0.75),
        q(5.7, low, -0.75),
        q(5.7, top, -0.75),
        q(0, top, -0.75),
        PALE,
      );
      const sides = detail === 2 ? 18 : 8;
      const y = 34.6;
      const o = (r, d, k) => {
        const a = (k * Math.PI * 2) / sides;
        return q(2.85 + r * Math.cos(a), y + r * Math.sin(a), d);
      };
      for (let k = 0; k < sides; k++) {
        if (detail === 2)
          quad4(
            out,
            'stone',
            o(1.95, -0.75, k),
            o(1.95, -0.75, k + 1),
            o(1.9, -0.45, k + 1),
            o(1.9, -0.45, k),
            PALE,
          );
        quad4(
          out,
          'stone',
          o(1.9, -0.45, k),
          o(1.9, -0.45, k + 1),
          o(1.6, -0.45, k + 1),
          o(1.6, -0.45, k),
          PALE,
        );
        quad4(
          out,
          'stone',
          o(1.6, -0.45, k),
          o(1.6, -0.45, k + 1),
          o(1.32, -0.71, k + 1),
          o(1.32, -0.71, k),
          PANEL,
        );
      }
      fan(
        out,
        'shadow',
        Array.from({ length: sides }, (_, k) => o(1.33, -0.71, k)),
        GLASS,
      );
      if (detail === 2)
        for (const t of [-0.66, 0, 0.66]) {
          const reach = Math.sqrt(1.32 ** 2 - t ** 2);
          const bar = (u0, u1, y0, y1) =>
            quad4(
              out,
              'shadow',
              q(u0, y0, -0.66),
              q(u1, y0, -0.66),
              q(u1, y1, -0.66),
              q(u0, y1, -0.66),
              IRON,
            );
          bar(2.85 + t - 0.035, 2.85 + t + 0.035, y - reach, y + reach);
          bar(2.85 - reach, 2.85 + reach, y + t - 0.035, y + t + 0.035);
        }
    }
  }
  const sides = [20, 28, 72][detail];
  const ring =
    detail === 2
      ? [
          [high - 0.02, 16.35],
          [38.12, 16.75],
          [38.5, 16.8],
          [38.56, 17.05],
          [RING - 0.15, 17.15],
          [RING, 17.05],
          [RING, 15.9],
        ]
      : [
          [high - 0.02, 16.35],
          [38.12, 16.95],
          [RING, 17.1],
          [RING, 15.9],
        ];
  lathe(
    out,
    'stone',
    [0, 0],
    ring.map(([y, r]) => [y, r, r]),
    sides,
    PALE,
    { capTop: false },
  );
}

/** Raised hemisphere in overlapping rows of stone scales, lantern and the bronze figure. */
function domeAndLantern(out, detail, coarse) {
  const rise = LANTERN - RING + 0.3;
  const lowest = 16.05;
  const at = (t) => {
    const angle = t * 1.337;
    return [RING - 0.05 + (rise * Math.sin(angle)) / Math.sin(1.337), lowest * Math.cos(angle)];
  };
  const sides = coarse ? 44 : [20, 28, 72][detail];
  const rows = coarse ? 14 : [4, 7, 22][detail];
  const point = ([y, r], i) => {
    const a = (i * Math.PI * 2) / sides;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  };
  for (let row = 0; row < rows; row++) {
    const low = at(row / rows);
    const high = at((row + 1) / rows);
    // Each row starts a little outside the one below: the lower edges of the scales cast a line.
    const lip = detail === 2 && !coarse && row > 0 ? 0.13 : 0;
    const foot = [low[0] - lip * 0.3, low[1] + lip];
    for (let i = 0; i < sides; i++) {
      const shade =
        SCALE[detail === 2 && !coarse ? (i * 2 + row * 5 + ((i * row) % 3)) % 3 : row % 2];
      quad4(
        out,
        'slate',
        point(foot, i),
        point(foot, i + 1),
        point(high, i + 1),
        point(high, i),
        shade,
      );
      if (lip)
        quad4(
          out,
          'slate',
          point(low, i),
          point(low, i + 1),
          point(foot, i + 1),
          point(foot, i),
          SCALE_EDGE,
        );
    }
  }
  const small = [8, 12, 24][detail];
  const pillarTop = 59.5;
  const turn = (profile, slot, color, count = small, options = { capTop: false }) =>
    lathe(
      out,
      slot,
      [0, 0],
      profile.map(([y, r]) => [y, r, r]),
      count,
      color,
      options,
    );
  turn(
    [
      [LANTERN - 1.2, 4.0],
      [LANTERN, 4.0],
      [LANTERN, 0.5],
    ],
    'stone',
    PALE,
  );
  if (detail === 0)
    turn(
      [
        [LANTERN, 3.35],
        [pillarTop, 3.35],
      ],
      'stone',
      PANEL,
    );
  else {
    turn(
      [
        [LANTERN, 2.6],
        [pillarTop, 2.6],
      ],
      'shadow',
      DARK,
      12,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + Math.PI / 12;
      const [dx, dz] = [Math.sin(a), Math.cos(a)];
      const F = facade([dx * 3.88 - dz * 0.38, dz * 3.88 + dx * 0.38], [dz, -dx]);
      fbox(out, 'stone', F, 0, 0.76, LANTERN - 0.05, pillarTop + 0.05, -0.9, 0, PALE);
    }
  }
  if (detail === 0) {
    turn(
      [
        [pillarTop, 3.35],
        [59.9, 4.2],
        [60.6, 4.2],
        [61.45, 3.05],
        [68, 0.6],
      ],
      'stone',
      PALE,
      8,
    );
    turn(
      [
        [67.9, 0.6],
        [71.2, 0.6],
        [72, 0.2],
      ],
      'metal',
      BRONZE,
      4,
      { capTop: true },
    );
    return;
  }
  turn(
    [
      [pillarTop, 2.2],
      [pillarTop, 3.95],
      [60.2, 4.02],
      [60.25, 4.3],
      [60.6, 4.3],
      [60.65, 3.5],
      [61.4, 3.4],
      [61.45, 3.05],
      [66.9, 0.66],
      [67.0, 0.85],
      [67.5, 0.85],
      [67.6, 0.45],
      [68.0, 0.45],
    ],
    'stone',
    PALE,
    small,
    { capTop: true },
  );
  turn(
    [
      [67.95, 0.3],
      [68.3, 0.58],
      [68.7, 0.3],
    ],
    'metal',
    BRONZE,
    8,
    { capTop: true },
  );
  figure(out, 'metal', [0, 68.6, 0], 3.4, BRONZE, { sides: 6, arm: 1 });
}

function podium(out, detail) {
  const count = [3, 6, 16][detail];
  const top = 31.4;
  const bottom = 37.2;
  extrude(out, 'step', around(bottom), FOUNDATION, 0, STEP, { top: false });
  for (let i = 0; i < count; i++) {
    const reach = bottom - ((bottom - top) * i) / count;
    const inner = bottom - ((bottom - top) * (i + 1)) / count;
    const [y0, y1] = [(FLOOR * i) / count, (FLOOR * (i + 1)) / count];
    extrude(out, 'step', around(reach), y0, y1, STEP_EDGE, { top: false });
    if (i + 1 === count) level(out, 'step', -reach, reach, -reach, reach, y1, STEP);
    else {
      level(out, 'step', -reach, reach, inner, reach, y1, STEP);
      level(out, 'step', -reach, reach, -reach, -inner, y1, STEP);
      level(out, 'step', inner, reach, -inner, inner, y1, STEP);
      level(out, 'step', -reach, -inner, -inner, inner, y1, STEP);
    }
  }
  if (detail < 2) return;
  // Handrails on the front flight.
  for (const x of [-9, 9]) {
    const F = facade([x, 0], [1, 0]);
    for (const share of [0.06, 0.5, 0.94]) {
      const d = bottom - (bottom - top) * share;
      const base = FLOOR * share;
      fbox(out, 'metal', F, -0.03, 0.03, base - 0.1, base + 1.0, d - 0.03, d + 0.03, IRON);
    }
    const a = [bottom - (bottom - top) * 0.06, FLOOR * 0.06 + 1];
    const b = [bottom - (bottom - top) * 0.94, FLOOR * 0.94 + 1];
    const P = (u, [d, h], up) => [x + u, h + up, d];
    quad4(
      out,
      'metal',
      P(-0.04, a, 0.05),
      P(0.04, a, 0.05),
      P(0.04, b, 0.05),
      P(-0.04, b, 0.05),
      IRON,
    );
    quad4(out, 'metal', P(-0.04, b, 0), P(0.04, b, 0), P(0.04, a, 0), P(-0.04, a, 0), IRON);
    quad4(out, 'metal', P(0.04, a, 0), P(0.04, b, 0), P(0.04, b, 0.05), P(0.04, a, 0.05), IRON);
    quad4(out, 'metal', P(-0.04, b, 0), P(-0.04, a, 0), P(-0.04, a, 0.05), P(-0.04, b, 0.05), IRON);
  }
}

function church(out, detail, coarse = false) {
  podium(out, detail);
  for (let turn = 0; turn < 4; turn++) arm(out, detail, turn, turn);
  // Corners of the central block between the arms: plain brickwork without bands.
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ]) {
    const wall = (from, to) => {
      const F = facade(from, [to[0] - from[0], to[1] - from[1]]);
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      quad4(
        out,
        'stone',
        F.P(0, FLOOR),
        F.P(length, FLOOR),
        F.P(length, CORNICE - 0.9),
        F.P(0, CORNICE - 0.9),
        CORNER,
      );
    };
    const a = [sx * ARM, sz * CORE];
    const b = [sx * CORE, sz * CORE];
    const c = [sx * CORE, sz * ARM];
    if (sx * sz > 0) {
      wall(a, b);
      wall(b, c);
    } else {
      wall(c, b);
      wall(b, a);
    }
  }
  if (detail === 0) crossSlab(out, 0.35, CORNICE - 0.9, CORNICE, PALE, true);
  else {
    crossSlab(out, 0.2, CORNICE - 0.9, CORNICE - 0.55, PALE, false);
    crossSlab(out, 0.55, CORNICE - 0.55, CORNICE, PALE, true);
  }
  block(out, 'stone', CORE, CORNICE - 0.02, CUBE - 0.4, CORNER, { top: false });
  block(out, 'stone', CORE + 0.28, CUBE - 0.4, CUBE, PALE, { bottom: true });
  drum(out, detail);
  domeAndLantern(out, detail, coarse);
  if (detail) {
    // Two angels beside a tall cross over the main front.
    const sides = detail === 2 ? 8 : 5;
    const F = facade([0, END - 0.9], [1, 0]);
    fbox(out, 'stone', F, -2.4, 2.4, CORNICE - 0.02, CORNICE + 0.3, -0.75, 0.75, PALE);
    fbox(out, 'stone', F, -0.17, 0.17, CORNICE + 0.28, CORNICE + 5.4, -0.17, 0.17, PALE);
    fbox(out, 'stone', F, -1.15, 1.15, CORNICE + 3.95, CORNICE + 4.27, -0.16, 0.16, PALE, {
      bottom: true,
    });
    for (const x of [-1.5, 1.5])
      figure(out, 'marble', [x, CORNICE + 0.28, END - 0.9], 3.5, PALE, { sides, wings: 1 });
  }
  // Saint Peter and Saint Paul at the head of the long stair (OSM nodes 6882249473, 6882249474).
  for (const [x, raised] of [
    [-10.5, -1],
    [7.4, 0],
  ]) {
    const z = 87.45;
    block(out, 'stone', 1.6, -4.5, -1.1, STEP, { at: [x, z] });
    block(out, 'stone', 1.28, -1.12, 0.65, PALE, { top: false, at: [x, z] });
    block(out, 'stone', 1.45, 0.65, 1, PALE, { bottom: true, at: [x, z] });
    figure(out, 'marble', [x, 0.98, z], 6.1, PALE, { sides: [4, 6, 12][detail], arm: raised });
  }
}

export function buildMaster(out) {
  church(out, 2);
}
/** The master with a dome of plain rows: the simplifier smeared the colors of its scales. */
export function buildStreet(out) {
  church(out, 2, true);
}
export function buildDistrict(out) {
  church(out, 1);
}
export function buildSkyline(out) {
  church(out, 0);
}
