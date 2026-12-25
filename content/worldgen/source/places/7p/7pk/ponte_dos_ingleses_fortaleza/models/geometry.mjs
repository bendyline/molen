import {
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'stucco', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.72, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.78, metallic: 0 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.7, metallic: 0 },
  pile: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.95, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone', roughness: 0.95, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.75, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.05 },
};

const white = [0.8, 0.8, 0.78];
const shade = [0.62, 0.62, 0.59];
const cream = [0.6, 0.6, 0.44];
const floor = [0.3, 0.295, 0.275];
const tile = [0.52, 0.52, 0.5];
const pile = [0.17, 0.15, 0.125];
const girder = [0.23, 0.215, 0.19];
const rock = [0.24, 0.19, 0.15];
const bench = [0.075, 0.035, 0.022];
const pane = [0.2, 0.27, 0.28];
const dark = [0.05, 0.055, 0.06];
const lamp = [0.7, 0.71, 0.72];

// Metres from the mapped middle of the pier: +Z to the shore, +X east, 0 = top of the deck.
const seaEnd = -74.9;
const neck = 38.4;
const foot = -11;
const west = -9;
/** The deck grows a little wider toward its sea end. */
const east = (z) => 8.2 + (2.1 * Math.max(0, 25 - z)) / 100;
const bulb = [
  [-21, 47.7],
  [-18.4, 42.9],
  [-16.2, 40.9],
  [-12.6, 39],
  [-9.7, neck],
  [8.2, neck],
  [12.7, 38.6],
  [17.3, 41.9],
  [19.4, 43.9],
  [11.5, 51.5],
  [8.4, 52.8],
  [-0.1, 53],
  [-21.6, 53.4],
];

const eight = (cx, cz, r) =>
  Array.from({ length: 8 }, (_, i) => {
    const t = (-(i + 0.5) * Math.PI) / 4;
    return [cx + r * Math.cos(t), cz + r * Math.sin(t)];
  });
const ring = (points, y) => points.map(([x, z]) => [x, y, z]);
const four = (cx, cz, a, b, y) => [
  [cx - a, y, cz + b],
  [cx + a, y, cz + b],
  [cx + a, y, cz - b],
  [cx - a, y, cz - b],
];

/** Flat bar in an upright plane, open at its ends where posts and rails cover it. */
function lath(out, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, [0, 1, 0]));
  const other = cross(axis, across);
  const at = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) =>
      c.map((n, i) => n + (across[i] * u * depth) / 2 + (other[i] * v * width) / 2),
    );
  loft(out, 'trim', [at(a), at(b)], color, { cap: false });
}

/** White concrete railing with a lattice of crossed bars between posts. */
function railing(out, a, b, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s, y) => [
    a[0] + ((b[0] - a[0]) * s) / length,
    y,
    a[1] + ((b[1] - a[1]) * s) / length,
  ];
  lath(out, at(0, 1.12), at(length, 1.12), 0.15, 0.2, white);
  if (!detail) {
    lath(out, at(0, 0.45), at(length, 0.45), 0.7, 0.12, shade);
    return;
  }
  lath(out, at(0, 0.12), at(length, 0.12), 0.22, 0.2, white);
  if (detail === 1) lath(out, at(0, 0.62), at(length, 0.62), 0.36, 0.1, shade);
  const n = Math.max(1, Math.round(length / (detail === 1 ? 11.7 : 1.95)));
  for (let i = 0; i <= n; i++) {
    const [x, , z] = at((length * i) / n, 0);
    box(out, 'trim', [x - 0.13, -0.05, z - 0.13], [x + 0.13, 1.27, z + 0.13], white);
  }
  if (detail === 1) return;
  const crosses = 2;
  const wide = 0.13;
  for (let i = 0; i < n * crosses; i++) {
    const [s, t] = [(length * i) / (n * crosses), (length * (i + 1)) / (n * crosses)];
    lath(out, at(s, 0.2), at(t, 1.06), wide, 0.09, white);
    lath(out, at(s, 1.06), at(t, 0.2), wide, 0.075, white);
  }
}

function deck(out, detail) {
  const strip = (y0, y1, grow, slot, color, z0 = seaEnd, z1 = neck) =>
    prism(
      out,
      slot,
      [
        [west - grow, z0],
        [east(z0) + grow, z0],
        [east(z1) + grow, z1],
        [west - grow, z1],
      ],
      y0,
      y1,
      color,
    );
  strip(-0.42, 0, 0, 'deck', floor);
  strip(-0.36, -0.06, 0.14, 'trim', white, seaEnd - 0.14);
  prism(out, 'deck', bulb, -0.45, 0, floor);
  const shrink = bulb.map(([x, z]) => [x * 0.985, 46 + (z - 46) * 0.97]);
  prism(out, 'stone', shrink, foot, -0.4, rock);
  // Bents six metres apart: a cross beam on four square piles.
  const bents = Array.from({ length: 18 }, (_, i) => seaEnd + 1.6 + i * 6);
  if (detail)
    for (const side of [-1, 1]) {
      const x = (z) => (side < 0 ? west + 1.2 : east(z) - 1.2);
      const at = (z, y, w) => [
        [x(z) - w, y, z],
        [x(z) + w, y, z],
      ];
      const [a, b] = [seaEnd + 0.2, neck];
      const rib = (y0, y1, w, z0, z1, color) => {
        const [[p, q], [r, s]] = [at(z0, y0, w), at(z1, y0, w)];
        const up = (v) => [v[0], y1, v[2]];
        loft(
          out,
          'pile',
          [[p, q, up(q), up(p)].reverse(), [r, s, up(s), up(r)].reverse()].reverse(),
          color,
        );
      };
      rib(-1.05, -0.38, 0.3, a, b, girder);
      // Low tie beams near the water join the seaward piles.
      rib(-5.3, -4.85, 0.28, a + 1, 5.6, pile);
    }
  for (const z of detail ? bents : bents.filter((_, i) => i % 3 === 0)) {
    const [x0, x1] = [west + 0.5, east(z) - 0.5];
    if (!detail) {
      box(out, 'pile', [x0, foot, z - 0.6], [x1, -0.4, z + 0.6], pile);
      continue;
    }
    box(out, 'pile', [x0, -1.45, z - 0.5], [x1, -0.4, z + 0.5], girder);
    for (const f of [0, 1 / 3, 2 / 3, 1]) {
      const x = x0 + 0.7 + (x1 - x0 - 1.4) * f;
      box(out, 'pile', [x - 0.52, foot, z - 0.48], [x + 0.52, -0.42, z + 0.48], pile);
    }
    if (detail < 2) continue;
    for (const [x, s] of [
      [west, -1],
      [east(z), 1],
    ])
      box(
        out,
        'trim',
        [x - (s < 0 ? 0.2 : 0.5), -0.95, z - 0.28],
        [x + (s < 0 ? 0.5 : 0.2), -0.35, z + 0.28],
        shade,
      );
  }
  // Railings on both sides, round the sea end and along the round place at the shore.
  const runs = [
    [
      [west + 0.12, seaEnd + 0.14],
      [west + 0.12, neck],
    ],
    [
      [east(neck) - 0.12, neck],
      [east(seaEnd) - 0.12, seaEnd + 0.14],
    ],
    [
      [east(seaEnd) - 0.12, seaEnd + 0.14],
      [west + 0.12, seaEnd + 0.14],
    ],
  ];
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [5, 6],
    [6, 7],
    [7, 8],
  ]) {
    const pull = ([x, z]) => [x * 0.99, 46 + (z - 46) * 0.985];
    if (detail || i === 0 || i === 7) runs.push([pull(bulb[i]), pull(bulb[j])]);
  }
  for (const [a, b] of runs) railing(out, a, b, detail);
  if (!detail) return;
  // Low stone walls close the shore side beside the entrance.
  box(out, 'stone', [-21.4, -0.3, 52.6], [-13.5, 1, 53.2], rock);
  if (detail < 2) return;
  const patch = (x0, x1, z0, z1) =>
    quad(
      out,
      'deck',
      [
        [x0, 0.035, z1],
        [x1, 0.035, z1],
        [x1, 0.035, z0],
        [x0, 0.035, z0],
      ],
      [0, 1, 0],
      tile,
    );
  for (const z of bents) {
    patch(west + 1.5, west + 2.4, z + 2.4, z + 3.6);
    patch(east(z) - 2.4, east(z) - 1.5, z + 2.4, z + 3.6);
  }
  patch(-6.5, 2.5, 38.6, 39.6);
  patch(-6.5, 2.5, 42.6, 43.6);
  patch(-6.5, -5.5, 39.6, 42.6);
  patch(1.5, 2.5, 39.6, 42.6);
  // Square lamp posts with flat round heads stand on every third railing post.
  for (let i = 0; i < 19; i++) {
    const z = seaEnd + 0.6 + (i * 112) / 18;
    for (const x of [west + 0.12, east(z) - 0.12]) {
      box(out, 'trim', [x - 0.1, 1.2, z - 0.1], [x + 0.1, 4, z + 0.1], white);
      tube(out, 'trim', [x, 4, z], [x, 4.35, z], 0.05, lamp, 4);
      tube(out, 'trim', [x, 4.33, z], [x, 4.42, z], 0.36, lamp, 8);
    }
  }
}

/** Slatted band under an eave, from a to b. */
function slats(out, a, b, y0, y1, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s, y) => [
    a[0] + ((b[0] - a[0]) * s) / length,
    y,
    a[1] + ((b[1] - a[1]) * s) / length,
  ];
  if (detail < 2) {
    lath(out, at(0, (y0 + y1) / 2), at(length, (y0 + y1) / 2), y1 - y0, 0.07, [0.45, 0.45, 0.4]);
    return;
  }
  lath(out, at(0, y0), at(length, y0), 0.1, 0.12, white);
  const n = Math.round(length / 0.3);
  for (let i = 1; i < n; i++) {
    const [x, , z] = at((length * i) / n, 0);
    tube(out, 'trim', [x, y0, z], [x, y1, z], 0.07, shade, 3);
  }
}

/** Eight-sided kiosk under a wide roof with a small lantern. */
function kiosk(out, cx, cz, glazed, detail) {
  const wall = eight(cx, cz, 3.35);
  const eave = eight(cx, cz, 5.25);
  loft(out, 'roof', [ring(eave, 2.95), ring(eave, 3.32), ring(eight(cx, cz, 0.7), 4.95)], white);
  loft(out, 'white', [ring(eight(cx, cz, 0.62), 4.8), ring(eight(cx, cz, 0.62), 6.4)], cream, {
    cap: false,
  });
  loft(
    out,
    'roof',
    [
      ring(eight(cx, cz, 1.05), 6.35),
      ring(eight(cx, cz, 1.05), 6.72),
      ...(detail ? [ring(eight(cx, cz, 0.45), 6.8)] : []),
      ring(eight(cx, cz, 0.04), 7.15),
    ],
    white,
  );
  const inside = eight(cx, cz, 3.22);
  if (glazed) loft(out, 'glass', [ring(inside, -0.05), ring(inside, 3)], pane);
  else {
    loft(out, 'white', [ring(inside, -0.05), ring(inside, detail ? 2.3 : 3)], shade);
    if (detail) loft(out, 'glass', [ring(eight(cx, cz, 3), 2.2), ring(eight(cx, cz, 3), 3)], dark);
  }
  if (!detail) return;
  loft(out, 'white', [ring(wall, -0.05), ring(wall, glazed ? 0.25 : 0.62)], white);
  for (let i = 0; i < 8; i++) {
    const [a, b] = [wall[i], wall[(i + 1) % 8]];
    box(out, 'trim', [a[0] - 0.12, 0, a[1] - 0.12], [a[0] + 0.12, 3, a[1] + 0.12], white);
    if (!glazed || detail === 2) slats(out, a, b, 2.35, 2.97, detail);
    else lath(out, [a[0], 2.4, a[1]], [b[0], 2.4, b[1]], 0.12, 0.1, white);
  }
}

/** Open hall between the kiosks: posts, slatted band, hipped roof and square lantern. */
function hall(out, detail) {
  const [cx, cz, hx, hz] = [-1.7, 11, 4.9, 11.05];
  loft(
    out,
    'roof',
    [four(cx, cz, hx, hz, 2.98), four(cx, cz, hx, hz, 3.36), four(cx, cz, 0.35, hz - 4.6, 5.35)],
    white,
  );
  loft(
    out,
    'white',
    [four(cx, cz - 0.3, 1.2, 1.2, 4.5), four(cx, cz - 0.3, 1.2, 1.2, 7.15)],
    white,
  );
  loft(
    out,
    'roof',
    [
      four(cx, cz - 0.3, 2.1, 2.1, 7.1),
      four(cx, cz - 0.3, 2.1, 2.1, 7.46),
      four(cx, cz - 0.3, 0.75, 0.75, 7.55),
      four(cx, cz - 0.3, 0.03, 0.03, 8.25),
    ],
    white,
  );
  const [px, pz] = [3.1, 9.2];
  const across = detail ? 3 : 1;
  const along = detail ? 8 : 1;
  for (let i = 0; i <= along; i++)
    for (let j = 0; j <= across; j++) {
      if (i > 0 && i < along && j > 0 && j < across) continue;
      const [x, z] = [cx - px + (2 * px * j) / across, cz - pz + (2 * pz * i) / along];
      box(out, 'trim', [x - 0.12, -0.05, z - 0.12], [x + 0.12, 3, z + 0.12], white);
    }
  if (!detail) return;
  const c = [
    [cx - px, cz + pz],
    [cx + px, cz + pz],
    [cx + px, cz - pz],
    [cx - px, cz - pz],
  ];
  for (let i = 0; i < 4; i++) slats(out, c[i], c[(i + 1) % 4], 2.4, 2.98, detail);
  if (detail < 2) return;
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1]) {
      const [x, z] = [cx + s * (i % 2 ? 1.2 : 2.2), cz - 8 + i * 2.3];
      box(out, 'wood', [x - 0.35, 0, z - 0.6], [x + 0.35, 0.45, z + 0.6], bench);
    }
}

/** Lookout tower on four legs near the outer half of the deck. */
function tower(out, detail) {
  const [cx, cz, r] = [0, -39.6, 1.65];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, z] = [cx + sx * (r - 0.17), cz + sz * (r - 0.17)];
      box(out, 'white', [x - 0.17, -0.05, z - 0.17], [x + 0.17, 4.1, z + 0.17], white);
    }
  loft(out, 'white', [four(cx, cz, r, r, 3.95), four(cx, cz, r, r, 10)], white);
  loft(
    out,
    'roof',
    [
      four(cx, cz, 2.65, 2.65, 9.95),
      four(cx, cz, 2.65, 2.65, 10.25),
      four(cx, cz, 0.05, 0.05, 11.85),
    ],
    white,
  );
  if (!detail) return;
  // Steep stair up through the legs.
  loft(
    out,
    'white',
    [
      [
        [cx - 0.5, 0, cz + 1.4],
        [cx + 0.5, 0, cz + 1.4],
        [cx + 0.5, 0, cz + 1.05],
        [cx - 0.5, 0, cz + 1.05],
      ],
      [
        [cx - 0.5, 4, cz - 1],
        [cx + 0.5, 4, cz - 1],
        [cx + 0.5, 4, cz - 1.35],
        [cx - 0.5, 4, cz - 1.35],
      ],
    ],
    shade,
  );
  const face = (nx, nz) => {
    const at = (u, y, d) => [cx + nz * u + nx * (r + d), y, cz - nx * u + nz * (r + d)];
    const flat = (slot, points, d, color) =>
      out.addConvexPolygon(
        slot,
        'palette:#ffffff',
        points.map(([u, y]) => at(u, y, d)),
        [nx, 0, nz],
        (p) => [p[0] + p[2], p[1]],
        color,
      );
    const n = detail >= 2 ? 8 : 4;
    for (const u of [-0.75, 0.75]) {
      const arch = Array.from({ length: n + 1 }, (_, i) => [
        u + 0.5 * Math.cos((Math.PI * i) / n),
        8.95 + 0.5 * Math.sin((Math.PI * i) / n),
      ]);
      flat('glass', [[u - 0.5, 8.55], [u + 0.5, 8.55], ...arch], 0.03, dark);
      if (detail >= 2)
        flat(
          'glass',
          [
            [u - 0.14, 6.3],
            [u + 0.14, 6.3],
            [u + 0.14, 6.6],
            [u - 0.14, 6.6],
          ],
          0.03,
          dark,
        );
    }
    if (detail >= 2)
      for (const y of [5.4, 7.2])
        flat(
          'trim',
          [
            [-r, y],
            [r, y],
            [r, y + 0.07],
            [-r, y + 0.07],
          ],
          0.03,
          shade,
        );
  };
  for (const [nx, nz] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ])
    face(nx, nz);
}

function pier(out, detail) {
  deck(out, detail);
  hall(out, detail);
  tower(out, detail);
  kiosk(out, -12.4, 46.7, false, detail);
  kiosk(out, 7.5, 46.5, false, detail);
  kiosk(out, -2, 33.2, false, detail);
  kiosk(out, -1.5, -14, true, detail);
}

export const buildSkyline = (out) => pier(out, 0);
export const buildDistrict = (out) => pier(out, 1);
export const buildMaster = (out) => pier(out, 2);
