/**
 * Hajj Terminal, King Abdulaziz International Airport (Jeddah): 210 fabric tents in ten modules of
 * three by seven, five modules in each of two banks with a planted mall between them.
 *
 * Every tent hangs from the four steel pylons at its corners: cables run from the pylon heads to a
 * ring at the top of the cone. The pylons stand alone inside a module, in pairs along the edges and
 * across the gaps between modules, and in fours at the corners and junctions of the long sides;
 * deep white box girders tie the pairs and fours together at the top and below the membrane.
 *
 * Plan: the pitch and the gap come from the two mapped roof outlines. Heights: the published pylon
 * height and a camera fit of one open photograph of the apron side.
 * +X is east-northeast, +Z runs along the banks to the south-southeast; y = 0 is the plaza.
 */
import { abox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  ground: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  masts: { graph: 'metal_painted', slot: 'trim', metallic: 0.1, roughness: 0.57 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'terminal windows and painted panels',
    slot: 'window',
    metallic: 0.04,
    roughness: 0.55,
  },
  fabric: {
    localRef: 'palette:#ffffff',
    name: 'sand-white membrane, cables and far steelwork',
    slot: 'roof',
    metallic: 0,
    roughness: 0.74,
    doubleSided: true,
  },
};

const { abs, cos, hypot, max, min, sin, PI } = Math;
const PITCH = 44.6,
  GAP = 12.3,
  OUT = 12.2,
  HALF = PITCH / 2;
const TOP = 45.7,
  FOOT = -2;
const BANK_X = [-257.5, 259.5];
const BANK_Z = 2.8;
/** Cone profile above the middle of a tent: radius and height. */
const RING = 2.35;
const CONE = [
  [16.5, 23.9],
  [10.5, 27.4],
  [7, 30],
  [4.2, 33],
  [RING, 35.6],
];
const membrane = rgb('ddd1ba'),
  steel = rgb('e6e7e6'),
  cable = rgb('8d8f90'),
  ringTint = rgb('b7ab96'),
  plaza = rgb('b9ad97'),
  hallWall = rgb('b5aa99'),
  hallRoof = rgb('8f897e'),
  panel = rgb('dcd9d1'),
  shade = rgb('3f3d3b');
/** The colour of the stripes and piers changes from hall to hall. */
const STRIPES = [rgb('b5612a'), rgb('d2a928'), rgb('1f6a49')];
const tint = (c, f) => c.map((v) => v * f);

/** A flat face turned to `dir`. */
function face(out, key, pts, dir, col) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? pts : [...pts].reverse();
  (p.length === 3 ? tri : quad4)(out, key, ...p, col);
}

function tent(out, x, z, sides, cone, seams) {
  const edge = (a) => {
    const f = HALF / max(abs(cos(a)), abs(sin(a)));
    return [x + f * cos(a), 23.9 - 0.2527 * (f - 16.5), z + f * sin(a)];
  };
  const round = (a, [r, y]) => [x + r * cos(a), y, z + r * sin(a)];
  for (let i = 0; i < sides; i++) {
    const a = PI / 4 + (i * 2 * PI) / sides,
      b = PI / 4 + ((i + 1) * 2 * PI) / sides;
    const col = seams ? tint(membrane, i % 2 ? 1.02 : 0.97) : membrane;
    const rows = [[edge(a), edge(b)], ...cone.map((c) => (c[0] ? [round(a, c), round(b, c)] : [[x, c[1], z]]))];
    for (let k = 1; k < rows.length; k++) {
      const [p, q] = rows[k - 1],
        [s, t] = rows[k];
      const mid = (a + b) / 2;
      const up = [cos(mid) * 0.5, 1, sin(mid) * 0.5];
      if (!t) face(out, 'fabric', [p, q, s], up, col);
      else {
        face(out, 'fabric', [p, q, t], up, col);
        face(out, 'fabric', [p, t, s], up, col);
      }
    }
  }
}

/** The steel ring that crowns a tent, open in the middle. */
function crown(out, x, z, sides) {
  const y0 = 35.2,
    y1 = 36.3,
    r = RING + 0.12;
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * PI) / sides,
      b = ((i + 1) * 2 * PI) / sides,
      m = (a + b) / 2;
    const p = (t, y) => [x + r * cos(t), y, z + r * sin(t)];
    face(out, 'masts', [p(a, y0), p(b, y0), p(b, y1), p(a, y1)], [cos(m), 0, sin(m)], ringTint);
    if (i > 0 && i < sides - 1) face(out, 'masts', [p(0, y1), p(a, y1), p(b, y1)], [0, 1, 0], shade);
  }
}

function pylon(out, [x, z], sides) {
  const r0 = sides > 4 ? 1.35 : 1.45,
    r1 = sides > 4 ? 0.75 : 0.95;
  const p = (i, r, y) => {
    const a = PI / sides + (i * 2 * PI) / sides;
    return [x + r * cos(a), y, z + r * sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const m = (2 * PI * (i + 1)) / sides;
    face(
      out,
      'masts',
      [p(i, r0, FOOT), p(i + 1, r0, FOOT), p(i + 1, r1, TOP), p(i, r1, TOP)],
      [cos(m), 0, sin(m)],
      steel,
    );
    if (i > 0 && i < sides - 1) face(out, 'masts', [p(0, r1, TOP), p(i, r1, TOP), p(i + 1, r1, TOP)], [0, 1, 0], steel);
  }
}

/** Box girder between two pylons; the hidden ends inside the pylons stay open. */
function girder(out, [ax, az], [bx, bz], y0, y1) {
  const t = 0.5,
    alongX = abs(bx - ax) > abs(bz - az);
  const lo = [min(ax, bx) - (alongX ? 0 : t), y0, min(az, bz) - (alongX ? t : 0)],
    hi = [max(ax, bx) + (alongX ? 0 : t), y1, max(az, bz) + (alongX ? t : 0)];
  const [x0, , z0] = lo,
    [x1, , z1] = hi;
  for (const [y, d] of [
    [y0, -1],
    [y1, 1],
  ])
    face(
      out,
      'masts',
      [
        [x0, y, z0],
        [x1, y, z0],
        [x1, y, z1],
        [x0, y, z1],
      ],
      [0, d, 0],
      steel,
    );
  for (const s of [0, 1])
    if (alongX) {
      const z = s ? z1 : z0;
      face(
        out,
        'masts',
        [
          [x0, y0, z],
          [x1, y0, z],
          [x1, y1, z],
          [x0, y1, z],
        ],
        [0, 0, s ? 1 : -1],
        steel,
      );
    } else {
      const x = s ? x1 : x0;
      face(
        out,
        'masts',
        [
          [x, y0, z0],
          [x, y0, z1],
          [x, y1, z1],
          [x, y1, z0],
        ],
        [s ? 1 : -1, 0, 0],
        steel,
      );
    }
}

/** Upright ribbon, seen from both sides: a cable, or steelwork in the far levels. */
function strip(out, a, b, width, col) {
  const h = width / 2;
  face(
    out,
    'fabric',
    [
      [a[0], a[1] - h, a[2]],
      [b[0], b[1] - h, b[2]],
      [b[0], b[1] + h, b[2]],
      [a[0], a[1] + h, a[2]],
    ],
    [b[2] - a[2], 0, a[0] - b[0]],
    col,
  );
}
function post(out, [x, z], turn, r, y1 = TOP) {
  const dx = r * 0.7071,
    dz = turn ? dx : -dx;
  face(
    out,
    'fabric',
    [
      [x - dx, FOOT, z - dz],
      [x + dx, FOOT, z + dz],
      [x + dx * 0.7, y1, z + dz * 0.7],
      [x - dx * 0.7, y1, z - dz * 0.7],
    ],
    [dz, 0, -dx],
    steel,
  );
}

/** Pylon positions of one bank: singles, pairs and fours. */
function layout(side) {
  const x0 = BANK_X[side] - 3.5 * PITCH;
  const start = (m) => BANK_Z - 7.5 * PITCH - 2 * GAP + m * (3 * PITCH + GAP);
  const singles = [],
    outer = [],
    across = [],
    fours = [];
  const gx = (i) => x0 + i * PITCH;
  for (let m = 0; m < 5; m++) {
    const z0 = start(m),
      z1 = z0 + 3 * PITCH;
    for (const r of [1, 2]) {
      const z = z0 + r * PITCH;
      for (let i = 1; i < 7; i++) singles.push([gx(i), z]);
      outer.push([
        [gx(0), z],
        [gx(0) - OUT, z],
      ]);
      outer.push([
        [gx(7), z],
        [gx(7) + OUT, z],
      ]);
    }
    for (let i = 1; i < 7; i++) {
      if (m === 0)
        outer.push([
          [gx(i), z0],
          [gx(i), z0 - OUT],
        ]);
      if (m === 4)
        outer.push([
          [gx(i), z1],
          [gx(i), z1 + OUT],
        ]);
      else
        across.push([
          [gx(i), z1],
          [gx(i), start(m + 1)],
        ]);
    }
    for (const [x, s] of [
      [gx(0), -1],
      [gx(7), 1],
    ]) {
      if (m === 0) fours.push([x, z0, x + s * OUT, z0 - OUT]);
      fours.push(m === 4 ? [x, z1, x + s * OUT, z1 + OUT] : [x, z1, x + s * OUT, start(m + 1)]);
    }
  }
  return { gx, start, singles, outer, across, fours };
}
const corners = ([x0, z0, x1, z1]) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Two-storey hall on the apron side of a module, its coloured face toward the open plaza. */
function hall(out, side, x7, z0, number, detail) {
  const s = side ? 1 : -1;
  const xa = x7 - s * 6,
    xp = x7 - s * (2 * PITCH - 5),
    xl = xp + s * 3.2;
  const z1 = z0 + 3 * PITCH - 4,
    za = z0 + 4;
  const span = (a, b, y0, y1, zA, zB, key, col, bottom = false) =>
    abox(out, key, [min(a, b), y0, zA], [max(a, b), y1, zB], col, { bottom });
  if (!detail) {
    span(xa, xp, -0.4, 8.2, za, z1, 'wall', hallWall);
    return;
  }
  span(xa, xl, -0.4, 3.9, za, z1, 'wall', hallWall);
  span(xa, xp, 3.9, 8.2, za, z1, 'wall', hallWall, true);
  span(xa - s * 9, xp + s * 9, 8.2, 9.5, za + 9, z1 - 9, 'wall', hallRoof);
  const stripe = STRIPES[number % 3];
  /** Panels stand 6 cm proud of the wall they lie on. */
  const pane = (x, d, za0, za1, y0, y1, col) =>
    face(
      out,
      'glass',
      [
        [x + d * 0.06, y0, za0],
        [x + d * 0.06, y0, za1],
        [x + d * 0.06, y1, za1],
        [x + d * 0.06, y1, za0],
      ],
      [d, 0, 0],
      col,
    );
  const length = z1 - za,
    bays = 26,
    step = length / bays;
  pane(xp, -s, za + 0.5, z1 - 0.5, 4.05, 8.05, panel);
  for (let i = 0; i < bays; i++) {
    const c = za + (i + 0.5) * step;
    if (i % 9 !== 8) {
      pane(xa, s, c - 1.35, c + 1.35, 5, 7.3, shade);
      pane(xa, s, c - 1.35, c + 1.35, 0.6, 3, shade);
    }
    if (i % 2) pane(xp - s * 0.06, -s, c - 1.1, c + 1.1, 4.05, 8.05, stripe);
  }
  for (const [a, b] of [
    [za - 0.4, za + 7],
    [z1 - 7, z1 + 0.4],
  ]) {
    span(xp - s * 1.6, xp + s * 6, -0.4, 10.4, a, b, 'wall', panel);
    pane(xp - s * 1.6, -s, (a + b) / 2 - 2, (a + b) / 2 + 2, 0.2, 10.2, stripe);
  }
}

/** The plaza slab stops short of the kerb roads that run below the long edges. */
function floor(out, L, side) {
  const z0 = L.start(0) + 1,
    z1 = L.start(4) + 3 * PITCH - 1;
  const x0 = L.gx(0) + (side ? 9 : 4),
    x1 = L.gx(7) - (side ? 4 : 9);
  abox(out, 'ground', [x0, FOOT, z0], [x1, 0, z1], plaza, { bottom: false });
}

function build(out, level) {
  for (const side of [0, 1]) {
    const L = layout(side);
    floor(out, L, side);
    for (let m = 0; m < 5; m++) {
      const z0 = L.start(m);
      hall(out, side, side ? L.gx(7) : L.gx(0), z0, m + side, level === 'closeup');
      for (let c = 0; c < 7; c++)
        for (let r = 0; r < 3; r++) {
          const x = L.gx(c) + HALF,
            z = z0 + (r + 0.5) * PITCH;
          if (level === 'closeup') {
            tent(out, x, z, 16, CONE, true);
            crown(out, x, z, 10);
            for (const [sx, sz] of [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ])
              strip(
                out,
                [x + sx * (HALF - 0.6), TOP - 0.7, z + sz * (HALF - 0.6)],
                [x + sx * 1.72, 36, z + sz * 1.72],
                0.16,
                cable,
              );
          } else tent(out, x, z, 8, [CONE[1], CONE[3], [0, 36]], false);
        }
      if (level === 'closeup') {
        const stay = (a, b) => {
          strip(out, [a[0], TOP - 1, a[1]], [b[0], 21.4, b[1]], 0.14, cable);
          strip(out, [b[0], TOP - 1, b[1]], [a[0], 21.4, a[1]], 0.14, cable);
        };
        for (let r = 0; r < 4; r++)
          for (let c = 0; c < 7; c++)
            stay([L.gx(c) + 0.7, z0 + r * PITCH], [L.gx(c + 1) - 0.7, z0 + r * PITCH]);
        for (let c = 0; c < 8; c++)
          for (let r = 0; r < 3; r++)
            stay([L.gx(c), z0 + r * PITCH + 0.7], [L.gx(c), z0 + (r + 1) * PITCH - 0.7]);
      }
    }
    const sides = level === 'closeup' ? 8 : 3;
    for (const p of L.singles) pylon(out, p, sides);
    for (const [a, b] of [...L.outer, ...L.across]) {
      pylon(out, a, sides);
      pylon(out, b, sides);
      girder(out, a, b, 40.4, 45.5);
      girder(out, a, b, 13.9, 19);
    }
    for (const f of L.fours) {
      const c = corners(f);
      for (let i = 0; i < 4; i++) {
        pylon(out, c[i], sides);
        girder(out, c[i], c[(i + 1) % 4], 40.4, 45.5);
        girder(out, c[i], c[(i + 1) % 4], 13.9, 19);
      }
    }
  }
}

export const buildMaster = (out) => build(out, 'closeup');
export const buildStreet = (out) => build(out, 'street');

export function buildDistrict(out) {
  for (const side of [0, 1]) {
    const L = layout(side);
    floor(out, L, side);
    for (let m = 0; m < 5; m++)
      for (let c = 0; c < 7; c++)
        for (let r = 0; r < 3; r++)
          tent(out, L.gx(c) + HALF, L.start(m) + (r + 0.5) * PITCH, 4, [[8.5, 28.2], [0, 36.5]], false);
    const beam = (a, b, y0, y1) => strip(out, [a[0], (y0 + y1) / 2, a[1]], [b[0], (y0 + y1) / 2, b[1]], y1 - y0, steel);
    L.singles.forEach((p, i) => post(out, p, i % 2, 1.5));
    L.across.forEach(([a, b], i) => post(out, i % 2 ? a : b, i % 2, 1.6));
    for (const [a, b] of L.outer) {
      post(out, a, 0, 1.6);
      post(out, b, 1, 1.6);
      beam(a, b, 40.4, 45.5);
      beam(a, b, 13.9, 19);
    }
    for (const f of L.fours) {
      const c = corners(f);
      for (let i = 0; i < 4; i++) {
        post(out, c[i], i % 2, 1.6);
        beam(c[i], c[(i + 1) % 4], 40.4, 45.5);
        beam(c[i], c[(i + 1) % 4], 13.9, 19);
      }
    }
  }
}

export function buildSkyline(out) {
  for (const side of [0, 1]) {
    const L = layout(side);
    floor(out, L, side);
    for (let m = 0; m < 5; m++)
      for (let c = 0; c < 7; c++)
        for (let r = 0; r < 3; r++)
          tent(out, L.gx(c) + HALF, L.start(m) + (r + 0.5) * PITCH, 4, [[0, 32]], false);
    for (const f of L.fours) {
      const [a, , b] = corners(f);
      const r = hypot(b[0] - a[0], b[1] - a[1]) / 2;
      post(out, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], (b[0] - a[0]) * (b[1] - a[1]) > 0 ? 1 : 0, r * 0.5);
    }
  }
}
