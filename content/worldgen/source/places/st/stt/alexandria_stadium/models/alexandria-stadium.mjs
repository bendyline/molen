/**
 * Alexandria International Stadium: a long oval arena with curved stands at both ends, a south
 * stand under white tents, a royal pavilion between small stands on the north side, four lattice
 * floodlight masts and the monumental gate in the west.
 * +X runs along the field toward the east stand, +Z to the south stand; y = 0 is the field.
 */
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
  seat: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
};

const white = rgb('ece8dd');
const pale = rgb('f1eee5');
const soft = rgb('dcd5c5');
const shade = rgb('bdb5a4');
const red = rgb('8f4640');
const redDark = rgb('7a3a35');
const gold = rgb('c2a262');
const gloom = rgb('544a45');
const pane = rgb('46525a');
const step = rgb('b7b2a8');
const blue = rgb('3f69a5');
const navy = rgb('333f5b');
const rose = rgb('b0515c');
const yellow = rgb('cda63d');
const track = rgb('a85c4c');
const lane = rgb('e5dcd3');
const grass = [rgb('55833f'), rgb('63944a')];
const clay = rgb('bd7a68');
const tent = rgb('f2f1ec');
const steel = rgb('8b9196');
const lamp = rgb('d5d8d8');
const iron = rgb('3b3f41');
/** Two colours in one: `share` of b in a. Far levels carry the mean of the parts they leave out. */
const mix = (a, b, share) => a.map((c, k) => c * (1 - share) + b[k] * share);
const redWall = mix(white, red, 0.6);
/** Seat rows seen as one slope: coloured risers, grey steps and their shade. */
const slopes = new Map([
  [blue, rgb('405a80')],
  [navy, rgb('2d3542')],
  [rose, rgb('8b4f56')],
]);

const FOOT = -1.5;
const STREET = 2; // the street at the gate lies about 2 m above the field

const WEST = { c: [-63.5, 0], r: 50 };
const EAST = { c: [71.9, -1], r: 50.2 };
const at = ({ c, r }, a, d = 0) => [c[0] + Math.cos(a) * (r + d), c[1] + Math.sin(a) * (r + d)];

/** Quad in the ground plane from four [x, z] corners, any order round the ring. */
function flat(out, slot, y, a, b, c, d, color) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const p = [a, b, c, d].map(([x, z]) => [x, y, z]);
  quad4(out, slot, ...(area > 0 ? p.reverse() : p), color);
}

function arena(lv) {
  const n = lv > 1 ? 24 : lv ? 12 : 6;
  const west = Array.from({ length: n + 1 }, (_, i) => at(WEST, Math.PI * (0.5 + i / n)));
  const east = Array.from({ length: n + 1 }, (_, i) => at(EAST, Math.PI * (-0.5 + i / n)));
  return [...west, ...east];
}

function ground(out, lv) {
  extrude(out, 'field', arena(lv), FOOT, 0.04, track);
  // Way in from the gate, falling to the field between the two curved stands.
  const way = [
    [-125.8, STREET],
    [-112.6, 0.06],
  ];
  const w0 = -4.3;
  const w1 = 5.4;
  quad4(
    out,
    'concrete',
    [way[0][0], STREET, w1],
    [way[1][0], 0.06, w1],
    [way[1][0], 0.06, w0],
    [way[0][0], STREET, w0],
    step,
  );
  for (const [z, flip] of [
    [w1, false],
    [w0, true],
  ]) {
    const side = [
      [way[0][0], FOOT, z],
      [way[1][0], FOOT, z],
      [way[1][0], 0.06, z],
      [way[0][0], STREET, z],
    ];
    quad4(out, 'concrete', ...(flip ? side.reverse() : side), step);
  }
  const [x0, x1, z0, z1] = [-57.2, 55, -35.3, 36.6];
  const n = lv > 1 ? 18 : lv ? 9 : 1;
  for (let k = 0; k < n; k++) {
    const [a, b] = [x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n];
    flat(
      out,
      'field',
      0.1,
      [a, z0],
      [b, z0],
      [b, z1],
      [a, z1],
      lv ? grass[k % 2] : mix(grass[0], grass[1], 0.5),
    );
  }
  if (lv < 2) return;
  // Touch lines, halfway line, boxes and centre circle.
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [L, W] = [52.5, 33.5];
  const line = (xa, za, xb, zb) =>
    flat(out, 'field', 0.14, [xa, za], [xb, za], [xb, zb], [xa, zb], lane);
  const w = 0.09;
  for (const s of [-1, 1]) {
    line(cx - L, cz + s * W - w, cx + L, cz + s * W + w);
    line(cx + s * L - w, cz - W, cx + s * L + w, cz + W);
    for (const [d, h] of [
      [16.5, 20.15],
      [5.5, 9.15],
    ]) {
      line(cx + s * (L - d) - w, cz - h, cx + s * (L - d) + w, cz + h);
      for (const t of [-1, 1])
        line(cx + (s > 0 ? L - d : -L), cz + t * h - w, cx + (s > 0 ? L : d - L), cz + t * h + w);
    }
    // Goal.
    for (const t of [-1, 1])
      abox(
        out,
        'seat',
        [cx + s * L - 0.06, 0.1, cz + t * 3.66 - 0.06],
        [cx + s * L + 0.06, 2.54, cz + t * 3.66 + 0.06],
        pale,
      );
    abox(
      out,
      'seat',
      [cx + s * L - 0.06, 2.42, cz - 3.7],
      [cx + s * L + 0.06, 2.54, cz + 3.7],
      pale,
    );
  }
  line(cx - w, cz - W, cx + w, cz + W);
  const ring = 28;
  for (let i = 0; i < ring; i++) {
    const p = (k, r) => {
      const a = (k / ring) * Math.PI * 2;
      return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
    };
    flat(out, 'field', 0.14, p(i, 9.06), p(i + 1, 9.06), p(i + 1, 9.24), p(i, 9.24), lane);
  }
  // Running lanes.
  const loop = arena(lv);
  const centre = (p) =>
    p[0] < 0 ? [Math.max(p[0], WEST.c[0]), WEST.c[1]] : [Math.min(p[0], EAST.c[0]), EAST.c[1]];
  for (let k = 0; k < 9; k += lv > 2 ? 1 : 4) {
    const d = 1.4 + k * 1.22;
    const move = (p, by) => {
      const [x, z] = centre(p);
      const q = [p[0] - x, p[1] - z];
      const f = 1 - by / Math.hypot(...q);
      return [x + q[0] * f, z + q[1] * f];
    };
    for (let i = 0; i < loop.length; i++) {
      const [a, b] = [loop[i], loop[(i + 1) % loop.length]];
      flat(out, 'field', 0.09, move(a, d), move(b, d), move(b, d + 0.12), move(a, d + 0.12), lane);
    }
  }
}

/** Outer wall bays: pilasters, brick fields with small windows, cornice and pierced balustrade. */
function wallBay(out, F, y0, y1, lv, low) {
  const L = F.length;
  const wall = lv ? white : redWall;
  quad4(out, 'wall', F.P(0, y0, 0), F.P(L, y0, 0), F.P(L, y1, 0), F.P(0, y1, 0), wall);
  if (!lv) return;
  const top = y1 - 1.35;
  quad4(
    out,
    'brick',
    F.P(0.5, low, 0.05),
    F.P(L - 0.5, low, 0.05),
    F.P(L - 0.5, top, 0.05),
    F.P(0.5, top, 0.05),
    red,
  );
  if (lv < 2) return;
  fbox(out, 'trim', F, -0.35, 0.35, y0, top + 0.1, -0.1, 0.22, pale);
  fbox(out, 'trim', F, 0, L, top + 0.1, top + 0.4, -0.1, 0.32, pale, { bottom: true });
  opening(out, F, L / 2, top - 1.15, Math.min(1.5, L * 0.36), 0.85, {
    glassSlot: 'seat',
    glass: pane,
    frame: pale,
    frameWidth: lv > 2 ? 0.14 : 0,
    frameDepth: 0.14,
    sill: false,
    d: 0.09,
  });
  // Pierced balustrade.
  fbox(out, 'trim', F, 0, L, y1 - 0.9, y1 - 0.72, -0.22, 0.12, pale, { bottom: true });
  if (lv > 2) {
    const n = Math.max(2, Math.round(L / 0.9));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * L) / n;
      for (const s of [-1, 1])
        beam(
          out,
          'trim',
          F.P(u + s * 0.3, y1 - 0.72, 0.13),
          F.P(u - s * 0.3, y1 - 0.16, 0.13),
          0.09,
          0.09,
          soft,
        );
    }
  }
  fbox(out, 'trim', F, 0, L, y1 - 0.16, y1 + 0.04, -0.24, 0.18, pale, { bottom: true });
}

/**
 * Seats between two lines in plan: `line(t, d)` gives the point t (0..1) along the stand and d
 * metres behind its front edge.
 */
function seats(out, line, parts, { front, back, y0, y1, color, aisles }, lv) {
  const rows = lv > 2 ? 13 : lv > 1 ? 5 : 1;
  for (let i = 0; i < parts; i++) {
    const [t0, t1] = [i / parts, (i + 1) / parts];
    const p = (t, d, y) => {
      const [x, z] = line(t, d);
      return [x, y, z];
    };
    // Front wall of the stand.
    quad4(out, 'wall', p(t0, 0, FOOT), p(t1, 0, FOOT), p(t1, 0, y0), p(t0, 0, y0), white);
    quad4(out, 'concrete', p(t0, 0, y0), p(t1, 0, y0), p(t1, front, y0), p(t0, front, y0), step);
    if (rows === 1) {
      quad4(
        out,
        'seat',
        p(t0, front, y0),
        p(t1, front, y0),
        p(t1, back, y1),
        p(t0, back, y1),
        slopes.get(color),
      );
      continue;
    }
    const aisle = lv > 1 && aisles && i % aisles === aisles - 1;
    const cut = aisle ? t1 - (t1 - t0) * 0.3 : t1;
    for (let k = 0; k < rows; k++) {
      const [d0, d1] = [
        front + ((back - front) * k) / rows,
        front + ((back - front) * (k + 1)) / rows,
      ];
      const [h0, h1] = [y0 + ((y1 - y0) * k) / rows, y0 + ((y1 - y0) * (k + 1)) / rows];
      for (const [a, b, tone] of aisle
        ? [
            [t0, cut, color],
            [cut, t1, yellow],
          ]
        : [[t0, t1, color]]) {
        quad4(out, 'seat', p(a, d0, h0), p(b, d0, h0), p(b, d0, h1), p(a, d0, h1), tone);
        quad4(
          out,
          'concrete',
          p(a, d0, h1),
          p(b, d0, h1),
          p(b, d1, h1),
          p(a, d1, h1),
          tone === yellow ? yellow : step,
        );
      }
    }
  }
}

/** Closed end of a stand: the stepped profile as one wall. */
function endWall(out, line, t, first, { front, back, y0, y1, depth, top }) {
  const p = (d, y) => {
    const [x, z] = line(t, d);
    return [x, y, z];
  };
  const ring = [
    p(0, FOOT),
    p(0, y0),
    p(front, y0 + 0.5),
    p(back, top),
    p(depth, top),
    p(depth, FOOT),
  ];
  fan(out, 'wall', first ? ring : ring.slice().reverse(), white);
}

function curve(out, side, a0, a1, lv) {
  const depth = side === WEST ? 12.8 : 12.2;
  const size = Math.abs(a1 - a0);
  const parts = Math.max(2, Math.round(size / (lv > 2 ? 0.075 : lv > 1 ? 0.115 : lv ? 0.17 : 0.5)));
  // t runs so that the front edge is seen from the arena left to right.
  const line = (t, d) => at(side, a0 + (a1 - a0) * t, d);
  const S = { front: 1.1, back: 10.4, y0: 1.5, y1: 7, color: blue, aisles: 4, depth, top: 7.1 };
  seats(out, line, parts, S, lv);
  for (let i = 0; i < parts; i++) {
    const [t0, t1] = [i / parts, (i + 1) / parts];
    const p = (t, d, y) => {
      const [x, z] = line(t, d);
      return [x, y, z];
    };
    quad4(
      out,
      'concrete',
      p(t0, S.back, 7),
      p(t1, S.back, 7),
      p(t1, depth, 7),
      p(t0, depth, 7),
      step,
    );
    const F = wallFace(line(t1, depth), line(t0, depth));
    wallBay(out, F, FOOT, 8, lv, STREET + 0.6);
    const B = wallFace(line(t0, depth - 0.25), line(t1, depth - 0.25));
    quad4(out, 'wall', B.P(0, 7, 0), B.P(B.length, 7, 0), B.P(B.length, 8, 0), B.P(0, 8, 0), white);
    if (lv < 2)
      quad4(
        out,
        'trim',
        p(t0, depth - 0.25, 8),
        p(t1, depth - 0.25, 8),
        p(t1, depth, 8),
        p(t0, depth, 8),
        pale,
      );
  }
  endWall(out, line, 0, true, S);
  endWall(out, line, 1, false, S);
}

/** Straight stand along the x axis; `sign` +1 rises to the south, -1 to the north. */
function straight(x0, x1, z, sign) {
  return sign > 0 ? (t, d) => [x1 + (x0 - x1) * t, z + d] : (t, d) => [x0 + (x1 - x0) * t, z - d];
}

function southStand(out, lv) {
  const [x0, x1, z] = [-53.6, 64.6, 49.6];
  const line = (t, d) => [x0 + (x1 - x0) * t, z + d];
  const facing = straight(x0, x1, z, 1);
  const S = {
    front: 1.2,
    back: 10.6,
    y0: 1.7,
    y1: 8.9,
    color: blue,
    aisles: lv > 2 ? 3 : 2,
    depth: 13.4,
    top: 9,
  };
  seats(out, facing, lv > 2 ? 30 : lv > 1 ? 15 : lv ? 10 : 1, S, lv);
  endWall(out, facing, 0, true, S);
  endWall(out, facing, 1, false, S);
  abox(out, 'concrete', [x0 + 0.05, 8.7, z + 10.6], [x1 - 0.05, 8.97, z + 13.1], step);
  const bays = lv > 2 ? 28 : lv ? 14 : 4;
  for (let i = 0; i < bays; i++) {
    const F = wallFace(line(i / bays, 13.4), line((i + 1) / bays, 13.4));
    wallBay(out, F, FOOT, 10.1, lv, 5.2);
    if (lv > 1) fbox(out, 'trim', F, 0, F.length, 4.7, 5, -0.05, 0.14, pale, { bottom: true });
    if (lv) {
      quad4(
        out,
        'brick',
        F.P(0.8, 2.6, 0.06),
        F.P(F.length - 0.8, 2.6, 0.06),
        F.P(F.length - 0.8, 4.1, 0.06),
        F.P(0.8, 4.1, 0.06),
        redDark,
      );
    }
  }
  abox(out, 'wall', [x0, 9, z + 13.1], [x1, 10.05, z + 13.35], white, { bottom: false });
  // White tents: two high arches, then a low sagging one.
  const n = 13;
  const w = (x1 - x0) / n;
  const cuts = lv > 2 ? 8 : lv ? 4 : 2;
  for (let k = 0; k < n; k++) {
    const low = k % 3 === 2;
    const lift = (s) => (low ? -0.9 : 3) * Math.sin(Math.PI * s);
    const p = (s, j) => {
      const peak = low ? 1 : [0.35, 1, 0.55][j];
      return [x0 + (k + s) * w, 12 + lift(s) * peak, z + [1.8, 6.6, 12.4][j]];
    };
    for (let i = 0; i < cuts; i++)
      for (const j of [0, 1]) {
        const [a, b, c, d] = [
          p(i / cuts, j + 1),
          p((i + 1) / cuts, j + 1),
          p((i + 1) / cuts, j),
          p(i / cuts, j),
        ];
        quad4(out, 'roof', a, b, c, d, tent);
        // The underside, a hand below, for the seats.
        if (lv > 1)
          quad4(out, 'roof', ...[d, c, b, a].map(([x, y, zz]) => [x, y - 0.08, zz]), soft);
      }
  }
  if (lv)
    for (let k = 0; k <= n; k++) {
      const x = Math.min(x1 - 0.2, Math.max(x0 + 0.2, x0 + k * w));
      for (const [d, y] of [
        [12.4, 8.9],
        [6.6, 5.4],
      ])
        beam(out, 'seat', [x, y, z + d], [x, 12.1, z + d], lv > 1 ? 0.2 : 0.3, 0.2, steel);
    }
}

function columns(out, F, u0, u1, n, y0, y1, d, r, lv) {
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    if (lv > 2) {
      const p = F.P(u, 0, d);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [y0, r, r],
          [y1, r * 0.88, r * 0.88],
        ],
        8,
        pale,
        { capTop: false },
      );
      fbox(
        out,
        'trim',
        F,
        u - r * 1.3,
        u + r * 1.3,
        y1 - 0.18,
        y1,
        d - r * 1.3,
        d + r * 1.3,
        pale,
        { bottom: true },
      );
    } else fbox(out, 'trim', F, u - r, u + r, y0, y1, d - r, d + r, pale);
  }
}

/** Covered side stand with a gallery behind the seats. */
function coveredStand(out, x0, x1, lv) {
  const z = -50.7;
  const line = straight(x0, x1, z, -1);
  const S = { front: 1, back: 7.6, y0: 2.1, y1: 7.4, color: navy, aisles: 4, depth: 8, top: 7.5 };
  seats(out, line, lv > 1 ? 8 : 1, S, lv);
  endWall(out, line, 0, true, S);
  endWall(out, line, 1, false, S);
  abox(out, 'wall', [x0, FOOT, -63.5], [x1, 7.5, z - 7.6], white, { bottom: false });
  abox(out, 'trim', [x0 - 0.5, 11.8, -64], [x1 + 0.5, 12.5, -55], pale);
  abox(out, 'roof', [x0, 12.5, -63.6], [x1, 13.1, -55.8], soft, { bottom: false });
  const F = facade([x0, -58.6], [1, 0]);
  const L = x1 - x0;
  if (lv) {
    abox(out, 'wall', [x0 + 0.3, 7.5, -63.4], [x1 - 0.3, 11.8, -61.6], gloom, { bottom: false });
    fbox(out, 'trim', F, 0, L, 7.4, 8.3, -0.2, 0, white);
    columns(out, F, 0.4, L - 0.4, lv > 1 ? 10 : 5, 8.2, 11.8, -0.1, 0.2, lv);
  } else
    abox(out, 'wall', [x0, 7.5, -63.5], [x1, 11.8, -59], mix(white, gloom, 0.65), {
      bottom: false,
    });
}

/** Low unit with a glazed room above a few rows of red seats. */
function lowUnit(out, x0, x1, lv) {
  const z = -46.7;
  const line = straight(x0, x1, z, -1);
  const S = { front: 0.6, back: 5, y0: 1.2, y1: 3.4, color: rose, aisles: 0, depth: 5.2, top: 3.5 };
  seats(out, line, lv > 1 ? 4 : 1, S, lv > 2 ? 2 : lv);
  endWall(out, line, 0, true, S);
  endWall(out, line, 1, false, S);
  abox(out, 'wall', [x0, FOOT, -63.4], [x1, 8.6, z - 5.1], lv ? white : mix(white, pane, 0.45), {
    bottom: false,
  });
  abox(out, 'trim', [x0 - 0.3, 8.6, -63.7], [x1 + 0.3, 9.4, -50.4], pale);
  if (!lv) return;
  const F = facade([x0, z - 5.1], [1, 0]);
  const L = x1 - x0;
  opening(out, F, L / 2, 4.2, L - 1.6, 3.2, {
    glassSlot: 'seat',
    glass: pane,
    frame: pale,
    frameWidth: lv > 1 ? 0.18 : 0,
    sill: false,
    mullions: lv > 1 ? 6 : 0,
    d: 0.05,
  });
}

function awning(out, x0, x1, zf, yf, zb, yb, lv) {
  quad4(out, 'clay', [x0, yf, zf], [x1, yf, zf], [x1, yb, zb], [x0, yb, zb], clay);
  if (lv < 2) return;
  quad4(
    out,
    'trim',
    [x0, yf - 0.12, zf],
    [x0, yb - 0.12, zb],
    [x1, yb - 0.12, zb],
    [x1, yf - 0.12, zf],
    gloom,
  );
  abox(out, 'trim', [x0, yf - 0.3, zf - 0.08], [x1, yf + 0.02, zf + 0.06], pale);
}

/** Royal pavilion: open box, loggia and set-back upper floor under tiled awnings. */
function pavilion(out, lv) {
  const [x0, x1] = [-11.4, 15.9];
  const cx = (x0 + x1) / 2;
  const F = facade([x0, -47], [1, 0]);
  const L = x1 - x0;
  abox(out, 'wall', [x0, FOOT, -63], [x1, 7, -51.4], white, { bottom: false });
  abox(out, 'wall', [x0, FOOT, -51.4], [x1, 0.9, -47], redDark, { bottom: false });
  for (const x of [x0, x1 - 0.4])
    abox(out, 'wall', [x, 0.9, -51.4], [x + 0.4, 5, -47], white, { bottom: false });
  const B = facade([x0, -51.4], [1, 0]);
  quad4(
    out,
    'brick',
    B.P(0.5, 0.9, 0.05),
    B.P(L - 0.5, 0.9, 0.05),
    B.P(L - 0.5, 4.9, 0.05),
    B.P(0.5, 4.9, 0.05),
    redDark,
  );
  if (lv) {
    if (lv > 1) {
      for (const u of [L / 2 - 6.5, L / 2, L / 2 + 6.5])
        opening(out, B, u, 1, 2.2, 3, {
          glassSlot: 'seat',
          glass: gloom,
          frame: pale,
          frameWidth: 0.2,
          sill: false,
          d: 0.09,
        });
      for (const [y, d] of [
        [0.9, 1.4],
        [1.35, 2.4],
        [1.8, 3.3],
      ])
        fbox(out, 'seat', F, 1, L - 1, y, y + 0.45, -d - 0.9, -d, rose);
      fbox(out, 'trim', F, 0, L, 0.9, 1.75, -0.18, 0, pale);
    }
    columns(out, F, 0.3, L - 0.3, 4, 0.9, 5, -0.3, 0.24, lv);
  }
  awning(out, x0 - 1, x1 + 1, -45.6, 4.9, -51.4, 7, lv);
  // Loggia.
  abox(
    out,
    'wall',
    [x0 + 0.6, 7, -62.4],
    [x1 - 0.6, 10.2, -54.4],
    lv ? gloom : mix(white, gloom, 0.65),
    {
      bottom: false,
    },
  );
  if (lv) {
    const G = facade([x0 + 0.8, -51.9], [1, 0]);
    const M = L - 1.6;
    fbox(out, 'trim', G, 0, M, 7, 7.9, -0.16, 0, pale);
    columns(out, G, 0.2, M - 0.2, lv > 1 ? 12 : 6, 7.8, 10.2, -0.1, 0.17, lv);
    fbox(out, 'trim', G, -0.2, M + 0.2, 10.1, 10.5, -2.6, 0.2, pale, { bottom: true });
  }
  awning(out, x0 + 0.2, x1 - 0.2, -51.2, 10.3, -54.6, 11.5, lv);
  // Upper floor.
  abox(
    out,
    'wall',
    [cx - 12, 10.2, -65],
    [cx + 12, 14.4, -54.6],
    lv ? white : mix(white, pane, 0.22),
    { bottom: false },
  );
  abox(out, 'trim', [cx - 12.5, 14.4, -65.5], [cx + 12.5, 14.9, -54.1], pale);
  abox(out, 'roof', [cx - 11.9, 14.9, -64.9], [cx + 11.9, 15.4, -54.7], soft, { bottom: false });
  if (lv) {
    const U = facade([cx - 12, -54.6], [1, 0]);
    for (let k = 0; k < 8; k++)
      opening(out, U, 1.7 + k * 2.94, 11.9, 1.5, 1.7, {
        glassSlot: 'seat',
        glass: pane,
        frame: pale,
        frameWidth: lv > 1 ? 0.14 : 0,
        sill: lv > 1,
      });
    // Street side.
    const N = facade([cx + 12, -65], [-1, 0]);
    for (let k = 0; k < 6; k++)
      opening(out, N, 2.2 + k * 3.92, 11.7, 1.6, 1.9, {
        glassSlot: 'seat',
        glass: pane,
        frame: pale,
        frameWidth: lv > 1 ? 0.14 : 0,
        sill: lv > 1,
      });
  }
}

/** Large open stand in the north-east with a roofed gallery at its back. */
function eastNorthStand(out, lv) {
  const [x0, x1, z] = [64, 110.7, -51.6];
  const line = straight(x0, x1, z, -1);
  const S = {
    front: 1,
    back: 10.4,
    y0: 2.1,
    y1: 10.2,
    color: blue,
    aisles: 3,
    depth: 11,
    top: 10.3,
  };
  seats(out, line, lv > 1 ? 12 : 1, S, lv);
  endWall(out, line, 0, true, S);
  endWall(out, line, 1, false, S);
  const [back, cut] = lv ? [white, 0] : [redWall, 0.06];
  abox(out, 'wall', [x0 + cut, FOOT, -73.5], [x1 - cut, 10.3, z - 10.4], back, { bottom: false });
  const F = facade([x0, z - 10.8], [1, 0]);
  const L = x1 - x0;
  if (lv) {
    abox(out, 'wall', [x0 + 0.3, 10.3, -73.4], [x1 - 0.3, 13, -66], gloom, { bottom: false });
    fbox(out, 'trim', F, 0, L, 10.2, 11, -0.2, 0, white);
    columns(out, F, 0.4, L - 0.4, lv > 1 ? 16 : 8, 11, 13, -0.1, 0.2, lv);
    for (const [G, m] of [
      [facade([x0, -73.5], [0, 1]), 21.9],
      [facade([x1, -51.6], [0, -1]), 21.9],
    ]) {
      const s = m === 21.9 && G.along[1] > 0;
      const [a, b] = s ? [0.8, 10.4] : [11.5, 21.1];
      quad4(
        out,
        'brick',
        G.P(a, 2, 0.05),
        G.P(b, 2, 0.05),
        G.P(b, 9.4, 0.05),
        G.P(a, 9.4, 0.05),
        red,
      );
      if (lv > 1)
        for (const u of [a + 2.4, a + 7.2])
          opening(out, G, u, 2.4, 2.2, 4.2, {
            head: 'round',
            glassSlot: 'seat',
            glass: gloom,
            frame: pale,
            frameWidth: 0.3,
            sill: false,
            d: 0.09,
          });
    }
    // Street side: brick fields with windows between pilasters.
    const N = facade([x1, -73.5], [-1, 0]);
    const n = lv > 1 ? 10 : 5;
    for (let k = 0; k < n; k++) {
      const [a, b] = [(L * k) / n, (L * (k + 1)) / n];
      quad4(
        out,
        'brick',
        N.P(a + 0.6, 2.4, 0.05),
        N.P(b - 0.6, 2.4, 0.05),
        N.P(b - 0.6, 9.2, 0.05),
        N.P(a + 0.6, 9.2, 0.05),
        red,
      );
      if (lv > 1)
        for (const y of [3.4, 6.6])
          opening(out, N, (a + b) / 2, y, 1.7, 1.6, {
            glassSlot: 'seat',
            glass: pane,
            frame: pale,
            frameWidth: 0.16,
            sill: false,
            d: 0.09,
          });
    }
  } else
    abox(out, 'wall', [x0, 10.3, -73.5], [x1, 13, -62.8], mix(white, gloom, 0.65), {
      bottom: false,
    });
  abox(out, 'trim', [x0 - 0.5, 13, -74], [x1 + 0.5, 13.6, -61], pale);
  abox(out, 'roof', [x0, 13.6, -73.6], [x1, 14.1, -61.6], soft, { bottom: false });
}

/** Lattice floodlight mast; the lamp field looks to (tx, tz). */
function mast(out, x, z, tx, tz, lv) {
  const top = 44;
  const half = (y) => (y < 32 ? 2.7 - (1.1 * y) / 32 : 1.6);
  const corner = (k, y) => [x + [-1, 1, 1, -1][k] * half(y), y, z + [-1, -1, 1, 1][k] * half(y)];
  if (lv < 1) {
    const [a, b] = [0, top].map((y) => half(y) * 0.24);
    for (let k = 0; k < 4; k++) {
      const p = (i, h, y) => [x + [-1, 1, 1, -1][i % 4] * h, y, z + [-1, -1, 1, 1][i % 4] * h];
      quad4(out, 'seat', p(k + 1, a, FOOT), p(k, a, FOOT), p(k, b, top), p(k + 1, b, top), steel);
    }
  } else {
    const levels = lv > 2 ? 11 : lv > 1 ? 4 : 1;
    const w = lv > 1 ? 0.22 : 0.4;
    for (let k = 0; k < 4; k++) {
      beam(out, 'seat', corner(k, FOOT), corner(k, 32), w, w, steel);
      beam(out, 'seat', corner(k, 32), corner(k, top), w, w, steel);
    }
    for (let i = 0; i < levels && lv > 1; i++) {
      const [y0, y1] = [(top * i) / levels, (top * (i + 1)) / levels];
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4;
        beam(out, 'seat', corner(k, y1), corner(j, y1), 0.12, 0.12, steel);
        beam(
          out,
          'seat',
          i % 2 ? corner(k, y0) : corner(j, y0),
          i % 2 ? corner(j, y1) : corner(k, y1),
          0.12,
          0.12,
          steel,
        );
      }
    }
    if (lv > 1)
      for (const y of [21, 36])
        abox(out, 'seat', [x - 2.6, y, z - 2.6], [x + 2.6, y + 0.12, z + 2.6], steel);
  }
  // Lamp field, leaning toward the pitch.
  const d = Math.hypot(tx - x, tz - z);
  const n = [(tx - x) / d, (tz - z) / d];
  const u = [n[1], -n[0]];
  const p = (a, b, f = 0) => {
    const lean = 1.4 + b * 0.24 + f;
    return [x + u[0] * a + n[0] * lean, 43 + b * 0.97, z + u[1] * a + n[1] * lean];
  };
  const [A, H] = [5.6, 12.6];
  if (lv < 2) {
    quad4(out, 'seat', p(-A, 0), p(A, 0), p(A, H), p(-A, H), mix(lamp, steel, 0.5));
    quad4(out, 'seat', p(A, 0, -0.5), p(-A, 0, -0.5), p(-A, H, -0.5), p(A, H, -0.5), steel);
    return;
  }
  const rows = lv > 2 ? 8 : 4;
  for (let j = 0; j <= rows; j++)
    beam(out, 'seat', p(-A, (H * j) / rows), p(A, (H * j) / rows), 0.13, 0.13, steel);
  for (let i = 0; i <= 5; i++)
    beam(out, 'seat', p(-A + (2 * A * i) / 5, 0), p(-A + (2 * A * i) / 5, H), 0.13, 0.13, steel);
  for (const s of [-1, 1])
    beam(
      out,
      'seat',
      [x + u[0] * s * 1.6, 43, z + u[1] * s * 1.6],
      p(s * 2.2, H * 0.62, -0.1),
      0.16,
      0.16,
      steel,
    );
  const m = lv > 2 ? 9 : 4;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < m; i++) {
      const a = -A + ((i + 0.5) * 2 * A) / m;
      const b = ((j + 0.5) * H) / rows;
      const [ra, rb] = [lv > 2 ? 0.42 : 1, lv > 2 ? 0.46 : 1.1];
      quad4(
        out,
        'seat',
        p(a - ra, b - rb, 0.2),
        p(a + ra, b - rb, 0.2),
        p(a + ra, b + rb, 0.2),
        p(a - ra, b + rb, 0.2),
        lamp,
      );
      quad4(
        out,
        'seat',
        p(a + ra, b - rb, 0.1),
        p(a - ra, b - rb, 0.1),
        p(a - ra, b + rb, 0.1),
        p(a + ra, b + rb, 0.1),
        steel,
      );
    }
}

/** Monumental gate in the west: three arches, paired columns, frieze and attic. */
function gate(out, lv) {
  const zc = 1.33;
  const G = facade([-137.1, zc], [0, 1]);
  const s = STREET;
  const depth = 11.4;
  const body = 1.35; // the wall stands behind the columns
  const cuts = lv > 1 ? 10 : lv ? 6 : 2;
  const arches = [
    [-7.35, 1.45, 4.4],
    [0, 2.25, 6.7],
    [7.35, 1.45, 4.4],
  ];
  const top = s + 10.8;
  const both = (points) => {
    quad4(out, 'wall', ...points.map(([u, y]) => G.P(u, y, -body)), white);
    quad4(out, 'wall', ...points.map(([u, y]) => G.P(u, y, -depth)).reverse(), white);
  };
  let from = -12.2;
  for (const [u, half, spring] of arches) {
    both([
      [from, FOOT],
      [u - half, FOOT],
      [u - half, top],
      [from, top],
    ]);
    const head = roundArch(half, cuts).map(([a, y]) => [u + a, s + spring + y]);
    for (let i = 0; i + 1 < head.length; i++) {
      const [a, b] = [head[i], head[i + 1]];
      both([a, b, [b[0], top], [a[0], top]]);
      quad4(
        out,
        'wall',
        G.P(...a, -depth),
        G.P(...b, -depth),
        G.P(...b, -body),
        G.P(...a, -body),
        soft,
      );
    }
    for (const e of [-1, 1]) {
      const q = [
        G.P(u + e * half, FOOT, -body),
        G.P(u + e * half, FOOT, -depth),
        G.P(u + e * half, s + spring, -depth),
        G.P(u + e * half, s + spring, -body),
      ];
      quad4(out, 'wall', ...(e < 0 ? q : q.reverse()), soft);
    }
    // Paving of the passage.
    fbox(out, 'concrete', G, u - half, u + half, FOOT, s + 0.02, -depth, -body, step);
    from = u + half;
  }
  both([
    [from, FOOT],
    [12.2, FOOT],
    [12.2, top],
    [from, top],
  ]);
  for (const e of [-1, 1]) {
    const q = [
      G.P(e * 12.2, FOOT, -body),
      G.P(e * 12.2, FOOT, -depth),
      G.P(e * 12.2, top, -depth),
      G.P(e * 12.2, top, -body),
    ];
    quad4(out, 'wall', ...(e < 0 ? q.reverse() : q), lv ? white : mix(white, red, 0.26));
    if (lv) {
      const E =
        e > 0 ? facade([-137.1, zc + 12.2], [1, 0]) : facade([-137.1 + depth, zc - 12.2], [-1, 0]);
      quad4(
        out,
        'brick',
        E.P(3.6, s + 3.4, 0.06),
        E.P(8.8, s + 3.4, 0.06),
        E.P(8.8, s + 9.8, 0.06),
        E.P(3.6, s + 9.8, 0.06),
        red,
      );
      if (lv > 1) {
        fbox(out, 'trim', E, -0.1, depth, FOOT, s + 2.7, -0.2, 0.45, pale);
        for (const u of [1.9, 9.9])
          fbox(out, 'trim', E, u - 0.6, u + 0.6, s + 2.7, s + 10.7, -0.1, 0.22, pale);
      }
    }
  }
  // Pedestals and paired columns.
  for (const u of [-11.05, -4.45, 4.45, 11.05]) {
    fbox(out, 'trim', G, u - 1.6, u + 1.6, FOOT, s + 2.6, -body - 0.1, 0.3, pale);
    if (lv > 1)
      fbox(out, 'trim', G, u - 1.72, u + 1.72, s + 2.6, s + 2.9, -body - 0.1, 0.42, pale, {
        bottom: true,
      });
    for (const e of [-0.78, 0.78]) {
      if (lv > 1) {
        const p = G.P(u + e, 0, -0.42);
        lathe(
          out,
          'trim',
          [p[0], p[2]],
          [
            [s + 2.9, 0.62, 0.62],
            [s + 3.2, 0.54, 0.54],
            [s + 10.1, 0.46, 0.46],
            [s + 10.3, 0.62, 0.62],
            [s + 10.5, 0.62, 0.62],
          ],
          lv > 2 ? 14 : 8,
          pale,
          { capTop: false },
        );
        fbox(
          out,
          'trim',
          G,
          u + e - 0.66,
          u + e + 0.66,
          s + 10.5,
          s + 10.78,
          -1.1,
          0.26,
          lv > 2 ? gold : pale,
          { bottom: true },
        );
      } else fbox(out, 'trim', G, u + e - 0.48, u + e + 0.48, s + 2.6, s + 10.8, -body, 0.1, pale);
    }
    if (lv > 1) {
      quad4(
        out,
        'brick',
        G.P(u - 0.3, s + 3, -body + 0.05),
        G.P(u + 0.3, s + 3, -body + 0.05),
        G.P(u + 0.3, s + 10.6, -body + 0.05),
        G.P(u - 0.3, s + 10.6, -body + 0.05),
        redDark,
      );
      quad4(
        out,
        'brick',
        G.P(u + 0.3, s + 3, -depth - 0.05),
        G.P(u - 0.3, s + 3, -depth - 0.05),
        G.P(u - 0.3, s + 10.6, -depth - 0.05),
        G.P(u + 0.3, s + 10.6, -depth - 0.05),
        redDark,
      );
    }
  }
  // Entablature and attic.
  const layer = (u, y0, y1, d0, d1, color, slot = 'trim') =>
    fbox(out, slot, G, -u, u, y0, y1, d0, d1, color, { bottom: true });
  layer(12.75, top, s + 11.5, -depth - 0.2, 0.2, pale);
  layer(12.6, s + 11.5, s + 12.5, -depth - 0.05, 0.05, white, 'wall');
  layer(13.4, s + 12.5, s + 12.9, -depth - 0.8, 0.8, pale);
  layer(13.8, s + 12.9, s + 13.25, -depth - 1.2, 1.2, pale);
  layer(12.1, s + 13.25, s + 16.3, -depth + 0.5, -0.5, white, 'wall');
  layer(12.5, s + 16.3, s + 16.75, -depth + 0.1, -0.1, pale);
  layer(5.6, s + 13.25, s + 17.4, -depth + 0.15, -0.15, white, 'wall');
  layer(6.2, s + 17.4, s + 17.95, -depth - 0.45, 0.45, pale);
  if (!lv) return;
  const R = facade([-137.1 + depth, zc], [0, -1]);
  for (const [F, wall] of [
    [G, -body],
    [R, 0],
  ]) {
    const face = -0.5;
    for (const e of [-1, 1]) {
      quad4(
        out,
        'brick',
        F.P(e * 7.5 - 1.8, s + 14, face + 0.06),
        F.P(e * 7.5 + 1.8, s + 14, face + 0.06),
        F.P(e * 7.5 + 1.8, s + 15.4, face + 0.06),
        F.P(e * 7.5 - 1.8, s + 15.4, face + 0.06),
        red,
      );
      // Red field with the relief of an athlete above the side arch.
      quad4(
        out,
        'brick',
        F.P(e * 7.35 - 1.75, s + 7, wall + 0.05),
        F.P(e * 7.35 + 1.75, s + 7, wall + 0.05),
        F.P(e * 7.35 + 1.75, s + 10.3, wall + 0.05),
        F.P(e * 7.35 - 1.75, s + 10.3, wall + 0.05),
        redDark,
      );
      if (lv < 2) continue;
      fbox(
        out,
        'trim',
        F,
        e * 7.35 - 1.35,
        e * 7.35 + 1.35,
        s + 7.4,
        s + 9.8,
        wall,
        wall + 0.14,
        soft,
        { bottom: true },
      );
      const b = (x0, y0, x1, y1, w) =>
        beam(
          out,
          'trim',
          F.P(e * 7.35 + e * x0, s + 7.4 + y0, wall + 0.2),
          F.P(e * 7.35 + e * x1, s + 7.4 + y1, wall + 0.2),
          w,
          0.12,
          gold,
        );
      b(-0.1, 1.05, 0.2, 1.75, 0.3);
      b(0.28, 1.85, 0.34, 2.08, 0.22);
      if (lv > 2) {
        b(-0.1, 1.05, 0.35, 0.6, 0.17);
        b(0.35, 0.6, 0.2, 0.2, 0.13);
        b(-0.1, 1.05, -0.6, 0.75, 0.17);
        b(-0.6, 0.75, -0.95, 0.35, 0.13);
        b(0.2, 1.65, 0.75, 1.5, 0.12);
        b(0.15, 1.65, -0.55, 1.75, 0.12);
      }
      fbox(
        out,
        'trim',
        F,
        e * 10.8 - 0.62,
        e * 10.8 + 0.62,
        s + 14.1,
        s + 15.5,
        face,
        face + 0.12,
        gold,
        { bottom: true },
      );
      if (lv > 2)
        fbox(
          out,
          'trim',
          F,
          e * 10.8 - 0.3,
          e * 10.8 + 0.3,
          s + 14.45,
          s + 15.1,
          face,
          face + 0.22,
          soft,
          { bottom: true },
        );
    }
    if (lv < 2) continue;
    // Modillions and the frieze with discs.
    const n = lv > 2 ? 27 : 13;
    for (let k = 0; k < n; k++) {
      const u = -12.4 + (24.8 * (k + 0.5)) / n;
      const f = 0.05;
      fbox(out, 'trim', F, u - 0.2, u + 0.2, s + 12.2, s + 12.5, f, f + 0.6, pale, {
        bottom: true,
      });
      if (k % 2) fbox(out, 'trim', F, u - 0.24, u + 0.24, s + 11.72, s + 12.14, f, f + 0.07, gold);
      else if (lv > 2)
        for (const e of [-0.2, 0, 0.2])
          fbox(out, 'trim', F, u + e - 0.05, u + e + 0.05, s + 11.6, s + 12.15, f, f + 0.07, soft);
    }
    // Archivolts and keystones.
    for (const [u, half, spring] of arches) {
      const w = half > 2 ? 0.7 : 0.45;
      const ring = roundArch(half, cuts);
      const f = wall + 0.12;
      for (let i = 0; i + 1 < ring.length; i++) {
        const o = ([x, y]) => [u + x * (1 + w / half), s + spring + y * (1 + w / half)];
        const a = [u + ring[i][0], s + spring + ring[i][1]];
        const b = [u + ring[i + 1][0], s + spring + ring[i + 1][1]];
        const [c, d] = [o(ring[i + 1]), o(ring[i])];
        quad4(out, 'trim', F.P(...a, f), F.P(...b, f), F.P(...c, f), F.P(...d, f), pale);
        quad4(out, 'trim', F.P(...d, f), F.P(...c, f), F.P(...c, wall), F.P(...d, wall), pale);
      }
      fbox(
        out,
        'trim',
        F,
        u - 0.22,
        u + 0.22,
        s + spring + half,
        s + spring + half + w + 0.12,
        wall,
        f + 0.18,
        gold,
        { bottom: true },
      );
      for (const e of [-1, 1])
        fbox(
          out,
          'trim',
          F,
          u + e * (half + w / 2) - w / 2,
          u + e * (half + w / 2) + w / 2,
          s,
          s + spring,
          wall,
          f,
          pale,
        );
    }
    // Inscription field; the strokes only hint at the lettering.
    const q = -0.15;
    if (F === G) {
      fbox(out, 'trim', F, -3, 3, s + 13.9, s + 16.5, q, q + 0.09, soft, { bottom: true });
      fbox(out, 'trim', F, -2.8, 2.8, s + 14.05, s + 16.35, q, q + 0.13, pale, { bottom: true });
      if (lv > 2)
        for (const [y, w, k0] of [
          [15.55, 3.5, 9],
          [14.65, 2.7, 6],
        ])
          for (let k = 0; k < k0; k++) {
            const u = -w / 2 + (w * (k + 0.5)) / k0;
            const h = [0.22, 0.42, 0.16, 0.34][k % 4];
            fbox(
              out,
              'seat',
              F,
              u - (w / k0) * 0.42,
              u + (w / k0) * 0.42,
              s + y,
              s + y + 0.09,
              q + 0.13,
              q + 0.16,
              iron,
            );
            fbox(out, 'seat', F, u - 0.045, u + 0.045, s + y, s + y + h, q + 0.13, q + 0.16, iron);
          }
    } else
      quad4(
        out,
        'brick',
        F.P(-3, s + 14, q + 0.06),
        F.P(3, s + 14, q + 0.06),
        F.P(3, s + 16.3, q + 0.06),
        F.P(-3, s + 16.3, q + 0.06),
        redDark,
      );
    for (const e of [-1, 1])
      fbox(out, 'trim', F, e * 4.4 - 0.55, e * 4.4 + 0.55, s + 13.9, s + 16.7, q, q + 0.09, pale, {
        bottom: true,
      });
  }
  // Iron gates in the three passages.
  if (lv > 1)
    for (const [u, half] of arches) {
      const h = half > 2 ? 3.1 : 2.8;
      for (const y of [0.15, h - 0.35])
        fbox(out, 'seat', G, u - half, u + half, s + y, s + y + 0.1, -5.1, -5, iron, {
          bottom: true,
        });
      const n = Math.round((2 * half) / (lv > 2 ? 0.22 : 0.55));
      for (let k = 0; k <= n; k++) {
        const x = u - half + (2 * half * k) / n;
        fbox(out, 'seat', G, x - 0.025, x + 0.025, s + 0.05, s + h, -5.08, -5.02, iron);
      }
    }
}

function build(out, lv) {
  ground(out, lv);
  // Curved stands: two in the west beside the gate, one in the east.
  curve(out, WEST, Math.PI * 0.51, Math.PI * 0.966, lv);
  curve(out, WEST, Math.PI * 1.028, Math.PI * 1.497, lv);
  curve(out, EAST, -0.56, Math.PI * 0.497, lv);
  southStand(out, lv);
  for (const [a, b] of [
    [-58.2, -35.3],
    [37, 59],
  ])
    coveredStand(out, a, b, lv);
  lowUnit(out, -32.2, -11.8, lv);
  lowUnit(out, 16.2, 32.1, lv);
  pavilion(out, lv);
  eastNorthStand(out, lv);
  gate(out, lv);
  for (const [x, z] of [
    [-24.5, -68],
    [25, -68],
    [-58.4, 57],
    [68.4, 56.5],
  ])
    mast(out, x, z, x * 0.3, 0, lv);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
