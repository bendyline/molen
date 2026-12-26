import {
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92, metallic: 0 },
  column: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.05 },
};

const pink = [0.68, 0.44, 0.43];
const white = [0.72, 0.69, 0.65];
const stone = [0.54, 0.48, 0.41];
const tile = [0.36, 0.13, 0.05];
const brownTile = [0.3, 0.155, 0.07];
const maroon = [0.15, 0.035, 0.03];
const pane = [0.05, 0.065, 0.08];
const bar = [0.6, 0.6, 0.58];
const dark = [0.025, 0.022, 0.02];
const door = [0.6, 0.59, 0.56];

const foot = -3;
// Heights above the forecourt, read from the photograph of the front.
const belt = 7.9;
const cornice = 15.3;
const parapet = 17;
const hallCornice = 22.1;
const ridge = 30.2;
const frontWall = 26.4;
const rearWall = -30.8;
const hallFront = 17.3;
const hallRear = -21.6;
const hallHalf = 13.2;
const porchFront = 32.4;

const put = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);

/** Upright planes: `u` runs to the right as seen from outside, `d` points outward. */
const south = (z) => (u, y, d) => [u, y, z + d];
const north = (z) => (u, y, d) => [-u, y, z - d];
const right = (x) => (u, y, d) => [x + d, y, -u];
const left = (x) => (u, y, d) => [x - d, y, u];

function slab(out, slot, at, points, d0, d1, color) {
  loft(
    out,
    slot,
    [points.map(([u, y]) => at(u, y, d0)), points.map(([u, y]) => at(u, y, d1))],
    color,
  );
}
function face(out, slot, at, points, d, color) {
  const [a, b] = [at(0, 0, 0), at(0, 0, 1)];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points.map(([u, y]) => at(u, y, d)),
    b.map((v, i) => v - a[i]),
    (p) => [p[0] + p[2], p[1]],
    color,
  );
}
const rect = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
const arched = (u, half, y0, top, n) => [
  [u - half, y0],
  [u + half, y0],
  ...Array.from({ length: n + 1 }, (_, i) => [
    u + half * Math.cos((Math.PI * i) / n),
    top - half + half * Math.sin((Math.PI * i) / n),
  ]),
];

/** Arched window or door with a pale surround, glazing bars and a sill. */
function opening(out, at, u, half, y0, top, detail, kind = 'window') {
  const n = [2, 4, 10][detail];
  if (!detail) {
    face(out, 'glass', at, arched(u, half, y0, top, n), 0.05, kind === 'door' ? door : pane);
    return;
  }
  const wide = kind === 'gate' ? 0 : half * 0.22;
  if (wide) face(out, 'trim', at, arched(u, half + wide, y0, top + wide, n), 0.05, white);
  if (detail === 2) {
    // A raised rib round the head.
    const spring = top - half;
    const r = half + wide + 0.05;
    for (let i = 0; i < n; i += 2) {
      const p = (k, s) => [
        u + s * Math.cos((Math.PI * k) / n),
        spring + s * Math.sin((Math.PI * k) / n),
      ];
      slab(
        out,
        'trim',
        at,
        [p(i, r - 0.16), p(i, r + 0.05), p(i + 2, r + 0.05), p(i + 2, r - 0.16)],
        -0.02,
        0.13,
        white,
      );
    }
  }
  const lower = kind === 'door' ? door : kind === 'gate' ? dark : pane;
  face(out, 'glass', at, arched(u, half, y0, top, n), 0.1, kind === 'door' ? pane : lower);
  if (kind === 'door')
    face(out, 'glass', at, rect(u - half, u + half, y0, top - half - 0.1), 0.13, door);
  if (detail < 2) return;
  const spring = top - half;
  const line = (a, b, c, e, color = bar) => face(out, 'glass', at, rect(a, b, c, e), 0.16, color);
  if (kind === 'window') {
    line(u - half, u + half, spring - 0.08, spring + 0.08);
    line(u - 0.05, u + 0.05, y0, top - 0.04);
    for (const s of [-1, 1]) line(u + s * half * 0.5 - 0.03, u + s * half * 0.5 + 0.03, y0, spring);
    for (const f of [0.33, 0.66])
      line(u - half, u + half, y0 + (spring - y0) * f - 0.03, y0 + (spring - y0) * f + 0.03);
    slab(
      out,
      'trim',
      at,
      rect(u - half - wide - 0.1, u + half + wide + 0.1, y0 - 0.26, y0 - 0.02),
      -0.05,
      0.24,
      white,
    );
  } else if (kind === 'door') {
    line(u - 0.03, u + 0.03, y0, spring - 0.1, dark);
    line(u - half, u + half, spring - 0.14, spring + 0.02, bar);
    for (const k of [1, 2, 3, 4]) {
      const [c, s] = [Math.cos((Math.PI * k) / 5), Math.sin((Math.PI * k) / 5)];
      const w = 0.035;
      face(
        out,
        'glass',
        at,
        [
          [u + s * w, spring - c * w],
          [u + c * half * 0.96 + s * w, spring + s * half * 0.96 - c * w],
          [u + c * half * 0.96 - s * w, spring + s * half * 0.96 + c * w],
          [u - s * w, spring + c * w],
        ],
        0.16,
        bar,
      );
    }
  }
}

/** Round window in the upper hall. */
function oculus(out, at, u, y, r, detail) {
  const n = [6, 8, 16][detail];
  const disc = (k) =>
    Array.from({ length: n }, (_, i) => [
      u + k * Math.cos((2 * Math.PI * i) / n),
      y + k * Math.sin((2 * Math.PI * i) / n),
    ]);
  if (detail) face(out, 'trim', at, disc(r + 0.18), 0.05, white);
  face(out, 'glass', at, disc(r), 0.1, pane);
  if (detail < 2) return;
  face(out, 'glass', at, rect(u - 0.07, u + 0.07, y - r + 0.02, y + r - 0.02), 0.14, bar);
  face(out, 'glass', at, rect(u - r + 0.02, u + r - 0.02, y - 0.04, y + 0.04), 0.17, bar);
}

/** Two-storey end block with base, belt course, cornice, parapet and corner pilasters. */
function endBlock(out, half, z0, z1, outward, detail) {
  const band = (y0, y1, grow, color = white, slot = 'trim') =>
    put(out, slot, -half - grow, half + grow, y0, y1, z0 - grow, z1 + grow, color);
  put(out, 'wall', -half, half, foot, cornice + 0.1, z0, z1, pink);
  band(cornice, cornice + 0.5, 0.45);
  const t = 0.45;
  if (detail) {
    for (const [a, b, c, d] of [
      [-half, half, outward > 0 ? z1 - t : z0, outward > 0 ? z1 : z0 + t],
      [-half, -half + t, z0 + 0.02, z1 - 0.02],
      [half - t, half, z0 + 0.02, z1 - 0.02],
    ])
      put(out, 'trim', a, b, cornice + 0.4, parapet, c, d, pink);
    put(
      out,
      'trim',
      -half - 0.08,
      half + 0.08,
      parapet - 0.16,
      parapet + 0.05,
      outward > 0 ? z1 - t - 0.05 : z0 - 0.08,
      outward > 0 ? z1 + 0.08 : z0 + t + 0.05,
      white,
    );
    band(belt, belt + 0.55, 0.28);
    band(cornice - 0.95, cornice - 0.8, 0.07);
    band(foot, 0.9, 0.12);
    if (detail === 2) {
      band(belt - 0.95, belt - 0.75, 0.07);
      band(4.75, 4.92, 0.06);
      band(12.15, 12.32, 0.06);
      band(8.9, 9.05, 0.06);
    }
    for (const x of [-half, half])
      for (const z of [z0, z1]) {
        const [a, b] = [x - (x > 0 ? 0.85 : 0.14), x + (x > 0 ? 0.14 : 0.85)];
        const [c, d] = [z - (z === z1 ? 0.85 : 0.14), z + (z === z1 ? 0.14 : 0.85)];
        if ((outward > 0 && z === z1) || (outward < 0 && z === z0))
          put(out, 'trim', a, b, 0.5, cornice + 0.05, c, d, white);
      }
  } else {
    put(out, 'trim', -half, half, cornice + 0.4, parapet - 0.3, z0, z1, pink);
  }
  // Hipped tile roof leaning against the hall.
  const inner = outward > 0 ? z0 : z1;
  const [c, d] = [z0 + 0.4, z1 - 0.4];
  const y = detail ? cornice + 0.55 : parapet - 0.35;
  const [e, f] = outward > 0 ? [inner, inner + 0.3] : [inner - 0.3, inner];
  const ring = (w, a, b, h) => [
    [-w, h, b],
    [w, h, b],
    [w, h, a],
    [-w, h, a],
  ];
  loft(out, 'roof', [ring(half - 0.4, c, d, y), ring(half - 7, e, f, 18.4)], tile);
}

function hall(out, detail) {
  const w = hallHalf;
  const section = (a, low, side, top) => [
    [-a, low],
    [a, low],
    [a, side],
    [0, top],
    [-a, side],
  ];
  const run = (slot, points, z0, z1, color) => slab(out, slot, south(0), points, z0, z1, color);
  run('wall', section(w, foot, hallCornice + 0.1, ridge - 0.65), hallRear, hallFront, pink);
  run(
    'roof',
    section(w - 0.35, hallCornice, hallCornice + 0.55, ridge - 0.12),
    hallRear + 0.45,
    hallFront - 0.45,
    brownTile,
  );
  // Raking cornices on both gables.
  for (const [z0, z1] of [
    [hallFront - 0.45, hallFront + 0.42],
    [hallRear - 0.42, hallRear + 0.45],
  ])
    for (const s of [-1, 1]) {
      const points = [
        [s * (w + 0.55), hallCornice - 0.02],
        [0, ridge - 0.62],
        [0, ridge + 0.08],
        [s * (w + 0.55), hallCornice + 0.68],
      ];
      run('trim', s > 0 ? [...points].reverse() : points, z0, z1, white);
    }
  put(
    out,
    'trim',
    -w - 0.5,
    w + 0.5,
    hallCornice - 0.35,
    hallCornice + 0.25,
    hallRear - 0.36,
    hallFront + 0.36,
    white,
  );
  for (const s of [-1, 1]) {
    const x = s * (w - 0.25);
    put(
      out,
      'trim',
      x - 0.22,
      x + 0.22,
      hallCornice + 0.2,
      23.8,
      hallRear + 0.5,
      hallFront - 0.5,
      white,
    );
  }
  // Raised hatch on the south slope near the stage.
  if (detail)
    loft(
      out,
      'roof',
      [
        [
          [-7.6, 26.1, -4.5],
          [-1.4, 29.9, -4.5],
          [-1.4, 29.9, -13.5],
          [-7.6, 26.1, -13.5],
        ],
        [
          [-7.8, 26.6, -4.5],
          [-1.6, 30.4, -4.5],
          [-1.6, 30.4, -13.5],
          [-7.8, 26.6, -13.5],
        ],
      ],
      maroon,
    );
  if (detail) {
    const [z0, z1] = [hallRear + 0.1, hallFront - 0.1];
    for (const [y0, y1, grow] of [
      [foot, 0.9, 0.12],
      [belt, belt + 0.5, 0.26],
      [cornice, cornice + 0.5, 0.4],
      [18.85, 19.35, 0.3],
    ])
      put(out, 'trim', -w - grow, w + grow, y0, y1, z0, z1, white);
  }
  for (const s of [-1, 1]) {
    const at = s > 0 ? right(w) : left(-w);
    for (let i = 0; i < 9; i++) {
      const z = hallRear + ((hallFront - hallRear) * (i + 0.5)) / 9;
      const u = s > 0 ? -z : z;
      opening(out, at, u, 0.72, 3.4, 6.7, detail);
      opening(out, at, u, 0.72, 10, 14, detail);
      if (!detail && i % 2) continue;
      oculus(out, at, u, 17.4, 0.52, detail);
      oculus(out, at, u, 20.6, 0.52, detail);
    }
  }
  for (const at of [south(hallFront), north(hallRear)]) {
    for (const u of [-7, 0, 7]) oculus(out, at, u, 20.7, 0.68, detail);
    oculus(out, at, 0, 24.9, 0.72, detail);
  }
}

function porch(out, detail) {
  const half = 8.05;
  const [z0, z1] = [frontWall - 0.2, porchFront];
  const thick = 1.05;
  const low = 6.75;
  put(out, 'stone', -half - 0.25, half + 0.25, foot, 0.18, z0, z1 + 0.25, stone);
  if (!detail) {
    put(out, 'stone', -half, half, 0, 7.9, z0, z1, stone);
    for (const u of [-4.25, 0, 4.25])
      face(out, 'glass', south(z1), arched(u, 1.36, 0.2, 6.2, 2), 0.06, dark);
    put(out, 'column', -half, half, 7.8, 9.1, z1 - 0.3, z1 + 0.1, stone);
    put(out, 'column', -8.2, 8.2, 14.5, 17.1, frontWall - 0.4, frontWall + 0.8, stone);
    return;
  }
  const n = detail === 2 ? 10 : 5;
  const arcade = (at, centres, end) => {
    const r = 1.36;
    const spring = 4.85;
    let u = -end;
    for (const c of centres) {
      slab(out, 'stone', at, rect(u, c - r, 0.1, low), -thick, 0, stone);
      u = c + r;
      const p = (i) => [
        c - r * Math.cos((Math.PI * i) / n),
        spring + r * Math.sin((Math.PI * i) / n),
      ];
      for (let i = 0; i < n; i++) {
        const [a, b] = [p(i), p(i + 1)];
        slab(out, 'wall', at, [a, b, [b[0], low], [a[0], low]], -thick, -0.04, pink);
        if (detail < 2) continue;
        const q = (k, s) => [
          c - s * Math.cos((Math.PI * k) / n),
          spring + s * Math.sin((Math.PI * k) / n),
        ];
        slab(
          out,
          'column',
          at,
          [q(i, r), q(i + 1, r), q(i + 1, r + 0.34), q(i, r + 0.34)],
          -0.06,
          0.05,
          stone,
        );
      }
    }
    slab(out, 'stone', at, rect(u, end, 0.1, low), -thick, 0, stone);
  };
  arcade(south(z1), [-4.25, 0, 4.25], half);
  const middle = (z0 + z1 - thick) / 2;
  // The side walls end at the back of the front arcade.
  const reach = (z1 - thick - z0) / 2 - 0.01;
  for (const s of [-1, 1]) {
    const base = s > 0 ? right(half) : left(-half);
    const at = (u, y, d) => base(u + (s > 0 ? -middle : middle), y, d);
    arcade(at, [0], reach);
  }
  put(out, 'column', -half, half, low - 0.02, 7.05, z0, z1 + 0.06, stone);
  put(out, 'column', -half - 0.1, half + 0.1, 7.03, 7.5, z0, z1 + 0.16, stone);
  put(out, 'column', -half - 0.42, half + 0.42, 7.48, 7.95, z0, z1 + 0.48, stone);
  // Columns in front of the piers.
  const sides = detail === 2 ? 14 : 6;
  for (const x of [-7.6, -6.55, -2.12, 2.12, 6.55, 7.6]) {
    put(out, 'stone', x - 0.52, x + 0.52, foot, 1.7, z1 - 0.1, z1 + 0.62, stone);
    tube(out, 'column', [x, 1.65, z1 + 0.18], [x, 6.8, z1 + 0.18], 0.4, stone, sides);
    if (detail < 2) continue;
    put(out, 'column', x - 0.5, x + 0.5, 6.6, 6.9, z1 - 0.1, z1 + 0.62, stone);
    put(out, 'column', x - 0.5, x + 0.5, 1.6, 1.86, z1 - 0.1, z1 + 0.64, stone);
  }
  // Balustrade of the balcony.
  const edge = [
    [-half, z0 + 0.3, -half, z1 + 0.12],
    [-half, z1 + 0.12, half, z1 + 0.12],
    [half, z1 + 0.12, half, z0 + 0.3],
  ];
  for (const [xa, za, xb, zb] of edge) {
    const [x0, x1] = [Math.min(xa, xb) - 0.16, Math.max(xa, xb) + 0.16];
    const [c0, c1] = [Math.min(za, zb) - 0.16, Math.max(za, zb) + 0.16];
    put(out, 'column', x0, x1, 7.9, 8.18, c0, c1, stone);
    put(out, 'column', x0 - 0.05, x1 + 0.05, 9, 9.22, c0 - 0.05, c1 + 0.05, stone);
    if (detail < 2) {
      put(out, 'column', x0 + 0.1, x1 - 0.1, 8.1, 9.05, c0 + 0.1, c1 - 0.1, [0.3, 0.26, 0.22]);
      continue;
    }
    const length = Math.hypot(xb - xa, zb - za);
    const k = Math.round(length / 0.36);
    for (let i = 1; i < k; i++) {
      const [x, z] = [xa + ((xb - xa) * i) / k, za + ((zb - za) * i) / k];
      const post = i % 12 === 0;
      if (post) put(out, 'column', x - 0.2, x + 0.2, 8.1, 9.05, z - 0.2, z + 0.2, stone);
      else tube(out, 'column', [x, 8.12, z], [x, 9.05, z], 0.095, stone, 5);
    }
  }
  for (const x of [-half, half])
    put(out, 'column', x - 0.27, x + 0.27, 7.9, 9.3, z1 - 0.15, z1 + 0.39, stone);
  // Upper gallery: columns and entablature in front of the three middle windows.
  const z = frontWall + 0.62;
  for (const x of [-7.75, -6.8, -2.25, 2.25, 6.8, 7.75]) {
    tube(out, 'column', [x, 7.9, z], [x, 14.5, z], 0.31, stone, sides);
    if (detail < 2) continue;
    put(out, 'column', x - 0.42, x + 0.42, 14.25, 14.62, z - 0.42, z + 0.42, stone);
    put(out, 'column', x - 0.42, x + 0.42, 7.9, 8.3, z - 0.42, z + 0.42, stone);
  }
  put(out, 'column', -8.25, 8.25, 14.55, 15.5, frontWall - 0.1, frontWall + 1.06, stone);
  put(out, 'column', -8.55, 8.55, 15.45, 15.92, frontWall - 0.1, frontWall + 1.38, stone);
  put(out, 'trim', -8.2, 8.2, 15.85, 17.12, frontWall - 0.5, frontWall + 0.7, white);
  if (detail === 2)
    for (let i = -10; i <= 10; i++)
      put(
        out,
        'column',
        i * 0.77 - 0.2,
        i * 0.77 + 0.2,
        14.85,
        15.28,
        frontWall + 0.9,
        frontWall + 1.12,
        white,
      );
}

/** Bronze lamp bearers on round pedestals beside the porch. */
function lamps(out) {
  for (const s of [-1, 1]) {
    const [x, z] = [s * 10.6, porchFront - 1.2];
    tube(out, 'column', [x, foot, z], [x, 1.1, z], 0.34, stone, 10);
    const bronze = [0.05, 0.05, 0.048];
    tube(out, 'glass', [x, 1.05, z], [x, 1.5, z], 0.24, bronze, 10);
    sphere(out, 'glass', [x, 2.05, z], [0.2, 0.66, 0.18], bronze, 8, 6);
    sphere(out, 'glass', [x, 2.72, z], [0.21, 0.34, 0.15], bronze, 8, 6);
    sphere(out, 'glass', [x, 3.14, z], [0.11, 0.14, 0.12], bronze, 8, 6);
    tube(out, 'glass', [x + 0.15, 2.9, z], [x + 0.3, 3.5, z], 0.05, bronze, 5);
    sphere(out, 'trim', [x + 0.3, 3.68, z], [0.19, 0.19, 0.19], [0.85, 0.84, 0.78], 8, 6);
  }
}

function theatre(out, detail) {
  hall(out, detail);
  endBlock(out, 14.8, hallFront, frontWall, 1, detail);
  endBlock(out, 14.4, rearWall, hallRear, -1, detail);
  porch(out, detail);
  // Front: five bays.
  const front = south(frontWall);
  for (const u of [-10.9, 10.9]) {
    opening(out, front, u, 1.38, 9.7, 14, detail);
    opening(out, front, u, 1.4, 0.3, 6.6, detail, 'door');
  }
  for (const u of [-4.5, 0, 4.5]) opening(out, front, u, 1.38, detail ? 8.1 : 9.7, 14, detail);
  if (detail)
    for (const u of [-4.25, 0, 4.25]) opening(out, front, u, 1.35, 0.18, 6.1, detail, 'gate');
  // Sides of both end blocks: two bays.
  for (const [x, zs] of [
    [14.8, [19.7, 23.9]],
    [14.4, [-28.4, -24.1]],
  ])
    for (const z of zs)
      for (const s of [-1, 1]) {
        const at = s > 0 ? right(x) : left(-x);
        const u = s > 0 ? -z : z;
        opening(out, at, u, 0.8, 2.6, 6.6, detail);
        opening(out, at, u, 0.8, 9.7, 14, detail);
      }
  // Rear: one bay at each corner and three in the middle.
  const rear = north(rearWall);
  for (const u of [-11, -3.9, 0, 3.9, 11]) {
    opening(out, rear, u, 0.8, 2.6, 6.6, detail);
    opening(out, rear, u, 0.8, 9.7, 14, detail);
  }
  if (!detail) return;
  for (const u of [-7.4, 7.4])
    slab(out, 'trim', rear, rect(u - 0.45, u + 0.45, 0.5, cornice + 0.05), -0.05, 0.14, white);
  if (detail === 2) lamps(out);
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
