import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark green shutters and foyer glazing',
    roughness: 0.55,
    metallic: 0.04,
  },
};
const pink = rgb('dba799'),
  sage = rgb('98a287'),
  sageDark = rgb('87917a'),
  white = rgb('d9dbd2'),
  granite = rgb('b5aa97'),
  step = rgb('a5a39c'),
  gravel = rgb('9c9a90'),
  shutter = rgb('3c5b4d'),
  slat = rgb('4d6d5e'),
  pane = rgb('27343a'),
  dark = rgb('332f2c'),
  letter = rgb('eceae0'),
  iron = rgb('2f3a36');

// Metres in the frame of the mapped outline (OSM way 301188805); y = 0 is the forecourt.
const FOOT = -1.6,
  W = 23.1, // half width of the front and rear blocks
  HW = 18.3, // hall
  FRONT = 29.4,
  BACK = 16, // rear wall of the front block
  STAGE = -14.6, // front wall of the stage house
  REAR = -29.4,
  L1 = [10.75, 12.45], // cornice round the lower storeys
  M1 = [16.05, 17.05],
  HALL = [22.8, 24.8],
  M2 = [26.7, 27.9],
  TOP = [30.9, 33.8];

/** Entablature round a rectangular block: a plain band under two stepped lips. */
function cornice(out, [x0, x1, z0, z1], [y0, y1], reach, detail) {
  const lip = (a, b, o) => abox(out, 'trim', [x0 - o, a, z0 - o], [x1 + o, b, z1 + o], sage);
  const h = y1 - y0;
  if (!detail) return lip(y0, y1, reach * 0.7);
  lip(y0, y0 + h * 0.52, 0.22);
  if (detail > 1) lip(y0 + h * 0.52, y0 + h * 0.76, 0.22 + (reach - 0.22) * 0.5);
  lip(y0 + h * (detail > 1 ? 0.76 : 0.55), y1, reach);
}
/** One flat rectangle on a wall, for the far detail level. */
const panel = (out, slot, F, u, w, y0, y1, d, color) =>
  quad4(
    out,
    slot,
    F.P(u - w / 2, y0, d),
    F.P(u + w / 2, y0, d),
    F.P(u + w / 2, y1, d),
    F.P(u - w / 2, y1, d),
    color,
  );
/** Flat pilaster with base and capital. */
function pilaster(out, F, u, w, y0, y1, detail, color = sage, slot = 'trim') {
  if (!detail) {
    panel(out, slot, F, u, w, y0, y1, 0.12, color);
    return;
  }
  fbox(out, slot, F, u - w / 2, u + w / 2, y0, y1, 0, 0.3, color);
  if (detail < 2) return;
  fbox(out, slot, F, u - w / 2 - 0.12, u + w / 2 + 0.12, y1 - 0.45, y1, 0, 0.44, color);
  fbox(out, slot, F, u - w / 2 - 0.12, u + w / 2 + 0.12, y0, y0 + 0.45, 0, 0.42, color);
}
/** A row of n narrow shuttered slits centred on u. */
function slits(out, F, u, n, pitch, w, y0, y1, detail) {
  if (!detail) {
    panel(out, 'glass', F, u, ((n - 1) * pitch + w) * 0.8, y0, y1, 0.15, slat);
    return;
  }
  for (let i = 0; i < n; i++) {
    const c = u + (i - (n - 1) / 2) * pitch;
    if (detail < 2)
      quad4(
        out,
        'glass',
        F.P(c - w / 2, y0, 0.05),
        F.P(c + w / 2, y0, 0.05),
        F.P(c + w / 2, y1, 0.05),
        F.P(c - w / 2, y1, 0.05),
        shutter,
      );
    else {
      const face = (e, d) => [
        F.P(c - w / 2 - e, y0 - e, d),
        F.P(c + w / 2 + e, y0 - e, d),
        F.P(c + w / 2 + e, y1 + e, d),
        F.P(c - w / 2 - e, y1 + e, d),
      ];
      fbox(out, 'trim', F, c - w / 2 - 0.13, c + w / 2 + 0.13, y0 - 0.13, y1 + 0.13, 0, 0.1, sage);
      quad4(out, 'glass', ...face(0, 0.13), shutter);
    }
  }
}
/** Two arched shutters side by side, on a balcony where `rail` is set. */
function archPair(out, F, u, y0, h, w, detail, { rail = false, ledge = false } = {}) {
  if (!detail) {
    panel(out, 'glass', F, u, w * 2, y0, y0 + h - w * 0.2, 0.15, shutter);
    return;
  }
  for (const s of [-1, 1]) {
    const c = u + s * (w / 2 + 0.13);
    if (detail < 2) {
      lowArch(out, F, c, y0, w, h, w / 2, {
        glass: shutter,
        color: sage,
        frame: 0,
        depth: 0,
        slot: 'trim',
        steps: 4,
        plain: true,
      });
      continue;
    }
    opening(out, F, c, y0, w, h, {
      head: 'round',
      glass: shutter,
      frame: sage,
      frameWidth: 0.2,
      frameDepth: 0.16,
      sill: !rail,
    });
    for (let k = 1; k < 6; k++) {
      const y = y0 + ((h - w / 2) * k) / 6;
      quad4(
        out,
        'glass',
        F.P(c - w / 2, y - 0.05, 0.07),
        F.P(c + w / 2, y - 0.05, 0.07),
        F.P(c + w / 2, y + 0.05, 0.07),
        F.P(c - w / 2, y + 0.05, 0.07),
        slat,
      );
    }
  }
  const half = w + 0.55;
  if (rail) balcony(out, F, u, half + 0.15, y0 - 0.1, detail);
  if (ledge && detail)
    fbox(out, 'trim', F, u - half - 1.1, u + half + 1.1, y0 - 0.55, y0 - 0.12, 0, 0.55, sage);
}
function balcony(out, F, u, half, y, detail) {
  if (detail < 2) return;
  fbox(out, 'metal', F, u - half, u + half, y + 0.98, y + 1.06, 0.5, 0.58, iron);
  fbox(out, 'metal', F, u - half, u + half, y, y + 0.1, 0.1, 0.58, iron);
  const n = Math.round((half * 2) / 0.34);
  for (let i = 0; i <= n; i++) {
    const c = u - half + 0.03 + ((half * 2 - 0.06) * i) / n;
    quad4(
      out,
      'metal',
      F.P(c - 0.035, y + 0.1, 0.55),
      F.P(c + 0.035, y + 0.1, 0.55),
      F.P(c + 0.035, y + 0.98, 0.55),
      F.P(c - 0.035, y + 0.98, 0.55),
      iron,
    );
  }
}
/** Low pediment on top of the lower cornice, its short roof running back to the wall behind. */
function pediment(out, F, u, half, y, rise, d1, d0, detail) {
  const L = u - half,
    R = u + half,
    t = 0.42;
  // Upper faces, then the tympanum and the raking cornice in front of it.
  quad4(
    out,
    'trim',
    F.P(L, y, d1),
    F.P(u, y + rise, d1),
    F.P(u, y + rise, d0),
    F.P(L, y, d0),
    sage,
  );
  quad4(
    out,
    'trim',
    F.P(u, y + rise, d1),
    F.P(R, y, d1),
    F.P(R, y, d0),
    F.P(u, y + rise, d0),
    sage,
  );
  if (!detail) {
    tri(out, 'trim', F.P(L, y, d1), F.P(R, y, d1), F.P(u, y + rise, d1), sage);
    return;
  }
  const k = t / rise,
    a = half * (1 - k * 1.25);
  tri(out, 'wall', F.P(L, y, d1 - 0.5), F.P(R, y, d1 - 0.5), F.P(u, y + rise, d1 - 0.5), pink);
  for (const s of [-1, 1]) {
    const p = [
      F.P(u + s * half, y, d1),
      F.P(u, y + rise, d1),
      F.P(u, y + rise - t, d1),
      F.P(u + s * a, y, d1),
    ];
    if (s < 0) fan(out, 'trim', [p[0], p[3], p[2], p[1]], sage);
    else fan(out, 'trim', p, sage);
    const q = [
      F.P(u + s * a, y, d1),
      F.P(u, y + rise - t, d1),
      F.P(u, y + rise - t, d1 - 0.5),
      F.P(u + s * a, y, d1 - 0.5),
    ];
    fan(out, 'trim', s < 0 ? q.reverse() : q, sageDark);
  }
}
function ball(out, x, y, z, detail, r = 0.36) {
  if (detail < 2) return;
  abox(out, 'trim', [x - r, y, z - r], [x + r, y + 0.3, z + r], sage, { bottom: false });
  const layers = [
    [y + 0.3, r * 0.5, r * 0.5],
    [y + 0.3 + r * 0.55, r, r],
    [y + 0.3 + r * 1.3, r * 0.85, r * 0.85],
    [y + 0.3 + r * 1.9, 0, 0],
  ];
  lathe(out, 'trim', [x, z], layers, 7, sage, { capTop: false });
}
/** Window or door under a low curved head: glass, a raised surround and optional bars. */
function lowArch(out, F, u, y0, w, h, rise, o) {
  const half = w / 2,
    steps = o.steps ?? 4,
    spring = y0 + h - rise;
  const head = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (2 * i) / steps - 1;
    return [u + t * half, spring + rise * (1 - t * t)];
  });
  const line = [[u - half, y0], ...head, [u + half, y0]];
  fan(
    out,
    o.face ?? 'glass',
    [line[0], line.at(-1), ...head.slice().reverse()].map(([a, y]) => F.P(a, y, o.d ?? 0.04)),
    o.glass,
  );
  if (o.plain) return;
  const wide = line.map(([a, y], i) =>
    i === 0 || i === line.length - 1
      ? [a + (i ? 1 : -1) * o.frame, y]
      : [u + (a - u) * (1 + o.frame / half), y + o.frame * (1 - 0.2 * Math.abs(a - u))],
  );
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, e] = [line[i], line[i + 1], wide[i + 1], wide[i]];
    const P = ([x, y], d) => F.P(x, y, d);
    quad4(out, o.slot, P(a, o.depth), P(b, o.depth), P(c, o.depth), P(e, o.depth), o.color);
    quad4(out, o.slot, P(a, 0), P(b, 0), P(b, o.depth), P(a, o.depth), o.color);
    quad4(out, o.slot, P(e, o.depth), P(c, o.depth), P(c, 0), P(e, 0), o.color);
  }
}

const block = (out, [x0, x1, z0, z1], y0, y1) =>
  abox(out, 'wall', [x0, y0, z0], [x1, y1, z1], pink, { bottom: false });
const roof = (out, [x0, x1, z0, z1], y) =>
  abox(out, 'roof', [x0 + 0.5, y - 0.2, z0 + 0.5], [x1 - 0.5, y + 0.06, z1 - 0.5], gravel, {
    bottom: false,
  });

/** Front block: two pavilions, the attic over them and the granite portico between them. */
function front(out, detail) {
  const plan = [-W, W, BACK, FRONT],
    attic = [-22.5, 22.5, BACK, 28.5],
    N = facade([0, FRONT], [1, 0]);
  block(out, plan, FOOT, L1[1]);
  cornice(out, plan, L1, 0.85, detail);
  roof(out, plan, L1[1]);
  block(out, attic, L1[1], 17.1);
  cornice(out, attic, [16.1, 17.15], 0.8, detail);
  roof(out, attic, 17.15);
  if (detail)
    abox(out, 'base', [-W - 0.2, FOOT, BACK], [W + 0.2, 2.3, FRONT + 0.2], step, { bottom: false });
  for (const s of [-1, 1]) {
    const u = s * 17.3;
    pediment(out, N, u, 4.9, L1[1], 2.3, 0.85, -0.9, detail);
    pilaster(out, N, s * 22.1, 1.6, 2.3, L1[0], detail);
    pilaster(out, N, s * 13.9, 0.9, 2.3, L1[0], detail);
    if (detail) fbox(out, 'trim', N, u - 2.75, u + 2.75, 2.35, 10.05, 0, 0.07, white);
    const G =
      detail > 1
        ? { ...N, P: (a, y, d) => N.P(a, y, d + 0.07) }
        : { ...N, P: (a, y, d) => N.P(a, y, d + 0.1) };
    archPair(out, G, u, 6, 3.8, 1.5, detail, { rail: true, ledge: true });
    if (detail > 1)
      for (const k of [-0.82, 0.82])
        opening(out, G, u + k, 2.75, 1.5, 1.95, {
          glass: shutter,
          frame: sage,
          frameWidth: 0.12,
          frameDepth: 0.12,
          sill: false,
          transoms: 3,
          mullionColor: slat,
        });
    else if (detail) slits(out, G, u, 1, 1, 3.2, 2.75, 4.7, 1);
    // Flank: a pediment over two arched pairs.
    const F = s > 0 ? facade([W, 0], [0, -1]) : facade([-W, 0], [0, 1]),
      c = -s * 22.4;
    pediment(out, F, c, 6.4, L1[1], 2.7, 0.85, -0.6, detail);
    for (const z of [28.5, 16.9]) pilaster(out, F, -s * z, 1.5, 2.3, L1[0], detail);
    for (const k of [-2.6, 2.6])
      archPair(out, F, c + k, 6, 3.8, 1.5, detail, { rail: true, ledge: true });
    const A = s > 0 ? facade([22.5, 0], [0, -1]) : facade([-22.5, 0], [0, 1]);
    for (const z of [27.7, 16.8]) pilaster(out, A, -s * z, 1.5, L1[1], 16.1, detail);
    slits(out, A, c + s * 0.2, 7, 1.3, 0.6, 13.85, 15.75, detail);
  }
  // Attic front: five bays between broad pilasters.
  const T = facade([0, 28.5], [1, 0]);
  for (const u of [-21.7, -12.1, -4, 4, 12.1, 21.7]) pilaster(out, T, u, 1.7, L1[1], 16.1, detail);
  for (const [u, n] of [
    [-17.4, 5],
    [-8.05, 3],
    [0, 3],
    [8.05, 3],
    [17.4, 5],
  ])
    slits(out, T, u, n, n > 3 ? 1.35 : 1.5, 0.62, 13.85, 15.75, detail);
  for (const u of [-22.3, -12.1, -4, 4, 12.1, 22.3]) ball(out, u, 17.15, 28.4, detail);
  portico(out, detail);
}
function portico(out, detail) {
  const z1 = 31,
    F = facade([0, z1], [1, 0]),
    U = facade([0, FRONT + 0.35], [1, 0]);
  // Podium, steps and the sloped planters beside them.
  abox(out, 'base', [-13.4, FOOT, FRONT - 0.2], [13.4, 1.5, z1 + 0.7], step, { bottom: false });
  const n = detail > 1 ? 10 : detail ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const y = 1.5 - (1.5 * (i + 1)) / (n + 1),
      z = z1 + 0.7 + (3.6 * (i + 1)) / n,
      wide = i >= n * 0.4 ? 22.8 : 13.4;
    if (y > 0.02) abox(out, 'base', [-wide, FOOT, FRONT], [wide, y, z], step, { bottom: false });
  }
  if (detail)
    for (const s of [-1, 1]) {
      const a = [
        [s * 13.4, 1.5],
        [s * 22.8, 0.9],
      ];
      const [p, q] = s > 0 ? a : a.reverse();
      const zf = z1 + 1.9;
      quad4(out, 'base', [p[0], 0, zf], [q[0], 0, zf], [q[0], q[1], zf], [p[0], p[1], zf], step);
      quad4(
        out,
        'base',
        [p[0], p[1], zf],
        [q[0], q[1], zf],
        [q[0], q[1], FRONT],
        [p[0], p[1], FRONT],
        step,
      );
      const e = s * 22.8;
      const side = [
        [e, 0, FRONT],
        [e, 0, zf],
        [e, 0.9, zf],
        [e, 0.9, FRONT],
      ];
      fan(out, 'base', s < 0 ? side : side.reverse(), step);
      const g = s * 13.4,
        end = [
          [g, 0, zf],
          [g, 0, FRONT],
          [g, 1.5, FRONT],
          [g, 1.5, zf],
        ];
      fan(out, 'base', s < 0 ? end : end.reverse(), step);
    }
  // Frieze on four granite piers.
  abox(out, 'trim', [-13.5, 11.1, FRONT - 0.3], [13.5, 12.3, z1], sage);
  abox(out, 'trim', [-14, 12.3, FRONT - 0.3], [14, 12.95, z1 + 0.5], sage);
  for (const u of [-12.2, -4.2, 4.2, 12.2]) {
    abox(out, 'base', [u - 1, 1.4, FRONT], [u + 1, 11.1, z1 - 0.15], granite, { bottom: false });
    if (detail < 2) continue;
    abox(out, 'base', [u - 1.15, 1.4, FRONT], [u + 1.15, 2.2, z1], step, { bottom: false });
    abox(out, 'trim', [u - 1.12, 10.65, FRONT], [u + 1.12, 11.1, z1 - 0.03], sage);
    // Lantern on the pier.
    fbox(out, 'metal', F, u - 0.1, u + 0.1, 5.5, 7, -0.15, 0.14, iron);
    lathe(
      out,
      'metal',
      [u, z1 + 0.42],
      [
        [5.5, 0.08, 0.08],
        [6.1, 0.22, 0.22],
        [7.05, 0.3, 0.3],
        [7.6, 0.05, 0.05],
      ],
      6,
      iron,
    );
  }
  // Upper wall between the piers, the recessed entrance below it.
  const D = facade([0, FRONT + 0.06], [1, 0]);
  if (detail) {
    fbox(out, 'wall', U, -11.4, 11.4, 5.35, 11.1, -0.3, 0, pink, { bottom: true });
    fbox(out, 'wall', D, -11.4, 11.4, 1.5, 5.4, -0.02, 0, dark);
  }
  for (const u of [-8.2, 0, 8.2]) {
    if (!detail) {
      fbox(out, 'glass', U, u - 1.9, u + 1.9, 5.9, 10.4, -0.2, 0.05, pane);
      fbox(out, 'glass', D, u - 3, u + 3, 1.5, 5.1, -0.02, 0, dark);
      continue;
    }
    lowArch(out, U, u, 5.65, 5.2, 5.35, 1, {
      glass: white,
      color: white,
      frame: detail > 1 ? 0.12 : 0,
      depth: detail > 1 ? 0.1 : 0,
      d: 0.05,
      slot: 'trim',
      face: 'trim',
      steps: 6,
      plain: detail < 2,
    });
    const G = { ...U, P: (a, y, d) => U.P(a, y, d + 0.08) };
    lowArch(out, G, u, 5.95, 3.7, 4.55, 0.9, {
      glass: pane,
      color: sage,
      frame: detail > 1 ? 0.28 : 0,
      depth: detail > 1 ? 0.2 : 0,
      slot: 'trim',
      steps: 6,
      plain: detail < 2,
    });
    fbox(out, 'trim', U, u - 3, u + 3, 5.2, 5.6, 0, 0.75, sage, { bottom: true });
    if (detail < 2) continue;
    fbox(out, 'metal', G, u - 1.85, u + 1.85, 9.5, 9.68, 0.05, 0.14, slat);
    for (const k of [-0.62, 0.62])
      fbox(out, 'metal', G, u + k - 0.04, u + k + 0.04, 6, 9.5, 0.05, 0.12, slat);
    for (const y of [7.2, 8.4])
      fbox(out, 'metal', G, u - 1.85, u + 1.85, y - 0.04, y + 0.04, 0.05, 0.12, slat);
    for (const t of [0.22, 0.5, 0.78]) {
      const a = Math.PI * t,
        p = [u, 9.6],
        q = [u + Math.cos(a) * 1.5, 9.6 + Math.sin(a) * 0.72];
      const nx = (-(q[1] - p[1]) / 1.6) * 0.05,
        ny = ((q[0] - p[0]) / 1.6) * 0.05;
      fan(
        out,
        'metal',
        [
          G.P(p[0] - nx, p[1] - ny, 0.1),
          G.P(q[0] - nx, q[1] - ny, 0.1),
          G.P(q[0] + nx, q[1] + ny, 0.1),
          G.P(p[0] + nx, p[1] + ny, 0.1),
        ].reverse(),
        slat,
      );
    }
    balcony(out, G, u, 2.05, 5.75, detail);
    // Three-leaf glazed doors in the recess.
    fbox(out, 'trim', D, u - 1.75, u + 1.75, 4.35, 4.55, 0, 0.14, sageDark);
    for (let k = -1; k <= 1; k++) {
      fbox(out, 'glass', D, u + k * 1.1 - 0.5, u + k * 1.1 + 0.5, 1.6, 4.3, 0, 0.06, pane);
    }
    for (const k of [-1, 1])
      fbox(out, 'wall', D, u + k * 2.55 - 0.45, u + k * 2.55 + 0.45, 1.5, 5.3, 0, 0.1, pink);
  }
  if (detail > 1) letters(out, F);
}
/** The raised name on the frieze, drawn with straight strokes. */
function letters(out, F) {
  const strokes = {
    T: [
      [0, 1, 1, 1],
      [0.5, 0, 0.5, 1],
    ],
    E: [
      [0, 0, 0, 1],
      [0, 1, 0.8, 1],
      [0, 0.5, 0.65, 0.5],
      [0, 0, 0.8, 0],
    ],
    A: [
      [0, 0, 0.5, 1],
      [0.5, 1, 1, 0],
      [0.22, 0.35, 0.78, 0.35],
    ],
    R: [
      [0, 0, 0, 1],
      [0, 1, 0.8, 1],
      [0.8, 1, 0.8, 0.5],
      [0, 0.5, 0.8, 0.5],
      [0.4, 0.5, 0.9, 0],
    ],
    O: [
      [0, 0, 0, 1],
      [0, 1, 0.9, 1],
      [0.9, 1, 0.9, 0],
      [0, 0, 0.9, 0],
    ],
    S: [
      [0, 0, 0.8, 0],
      [0.8, 0, 0.8, 0.5],
      [0, 0.5, 0.8, 0.5],
      [0, 0.5, 0, 1],
      [0, 1, 0.8, 1],
    ],
    N: [
      [0, 0, 0, 1],
      [0, 1, 0.85, 0],
      [0.85, 0, 0.85, 1],
    ],
    C: [
      [0, 0, 0, 1],
      [0, 1, 0.8, 1],
      [0, 0, 0.8, 0],
    ],
    H: [
      [0, 0, 0, 1],
      [0.85, 0, 0.85, 1],
      [0, 0.5, 0.85, 0.5],
    ],
    Z: [
      [0, 1, 0.85, 1],
      [0.85, 1, 0, 0],
      [0, 0, 0.85, 0],
    ],
    G: [
      [0, 0, 0, 1],
      [0, 1, 0.85, 1],
      [0, 0, 0.85, 0],
      [0.85, 0, 0.85, 0.45],
      [0.45, 0.45, 0.85, 0.45],
    ],
    U: [
      [0, 0, 0, 1],
      [0, 0, 0.85, 0],
      [0.85, 0, 0.85, 1],
    ],
    I: [[0.3, 0, 0.3, 1]],
    L: [
      [0, 0, 0, 1],
      [0, 0, 0.8, 0],
    ],
  };
  const text = 'TEATRO SANCHEZ AGUILAR',
    size = 0.62,
    pitch = 0.71,
    t = 0.05;
  let u = -(text.length * pitch) / 2;
  for (const ch of text) {
    for (const [a, b, c, e] of strokes[ch] ?? []) {
      const p = [u + a * size * 0.8, 11.42 + b * size],
        q = [u + c * size * 0.8, 11.42 + e * size],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t];
      fan(
        out,
        'metal',
        [
          F.P(p[0] - n[0], p[1] - n[1], 0.06),
          F.P(q[0] - n[0], q[1] - n[1], 0.06),
          F.P(q[0] + n[0], q[1] + n[1], 0.06),
          F.P(p[0] + n[0], p[1] + n[1], 0.06),
        ],
        letter,
      );
    }
    u += pitch;
  }
}
/** The auditorium between front block and stage house. */
function hall(out, detail) {
  const plan = [-HW, HW, STAGE, BACK + 0.4];
  block(out, plan, FOOT, HALL[1]);
  cornice(out, plan, HALL, 0.8, detail);
  roof(out, plan, HALL[1]);
  const low = [-HW, HW, STAGE, BACK];
  if (detail)
    abox(out, 'base', [-HW - 0.15, FOOT, STAGE], [HW + 0.15, 0.9, BACK], step, { bottom: false });
  cornice(out, low, L1, 0.6, detail);
  cornice(out, low, M1, 0.45, detail);
  const posts = [11.4, 5.7, 0, -5.7, -11.4],
    bays = [8.55, 2.85, -2.85, -8.55];
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([HW, 0], [0, -1]) : facade([-HW, 0], [0, 1]);
    for (const z of posts) {
      pilaster(out, F, -s * z, 1.15, 0.9, L1[0], detail);
      pilaster(out, F, -s * z, 1.15, L1[1], M1[0], detail);
      pilaster(out, F, -s * z, 1.15, M1[1], HALL[0], detail);
    }
    pilaster(out, F, -s * (BACK - 0.35), 1.4, M1[1], HALL[0], detail);
    for (const z of bays) {
      const u = -s * z;
      bigArch(out, F, u, 17.6, 2.7, 4.5, detail);
      slits(out, F, u, 3, 1.05, 0.62, 13.55, 15.7, detail);
      archPair(out, F, u, 6, 3.8, 1.25, detail, { ledge: detail > 1 });
    }
    for (const z of [13.55, -13.15]) {
      const u = -s * z,
        n = 2;
      slits(out, F, u, n, 1.1, 0.62, 13.55, 15.7, detail);
      slits(out, F, u, n, 1.1, 0.62, 18.3, 19.9, detail);
      slits(out, F, u, n, 1.1, 0.62, 20.8, 22.2, detail);
    }
  }
  // Front wall above the attic.
  const F = facade([0, BACK + 0.4], [1, 0]);
  for (const u of [-17.5, -10.8, -3.7, 3.7, 10.8, 17.5])
    pilaster(out, F, u, 1.3, M1[1], HALL[0], detail);
  for (const u of [-7.25, 0, 7.25]) bigArch(out, F, u, 17.6, 3.2, 4.8, detail);
  for (const u of [-14.1, 14.1]) {
    slits(out, F, u, 3, 1.25, 0.62, 18.3, 19.9, detail);
    slits(out, F, u, 3, 1.25, 0.62, 20.8, 22.2, detail);
  }
  for (const u of [-17.8, -10.8, -3.7, 3.7, 10.8, 17.8]) ball(out, u, HALL[1], BACK, detail);
  for (const s of [-1, 1])
    for (const z of [11.4, 5.7, 0, -5.7, -11.4]) ball(out, s * 17.9, HALL[1], z, detail);
}
/** Tall blind arch filled with a dark green panel. */
function bigArch(out, F, u, y0, w, h, detail) {
  if (!detail) {
    fbox(out, 'glass', F, u - w / 2, u + w / 2, y0, y0 + h - w * 0.2, -0.1, 0.05, shutter);
    return;
  }
  if (detail < 2) {
    lowArch(out, F, u, y0, w, h, w / 2, {
      glass: shutter,
      frame: 0,
      depth: 0,
      steps: 6,
      plain: true,
    });
    return;
  }
  opening(out, F, u, y0, w, h, {
    head: 'round',
    glass: shutter,
    frame: sage,
    frameWidth: 0.3,
    frameDepth: 0.22,
    sill: false,
  });
}
/** Stage house, the tallest part, with the low rear block round its foot. */
function stage(out, detail) {
  const plan = [-22.4, 22.4, -28.2, STAGE];
  block(out, plan, FOOT, TOP[1]);
  cornice(out, plan, TOP, 1, detail);
  roof(out, plan, TOP[1]);
  cornice(out, plan, M2, 0.6, detail);
  cornice(out, plan, M1, 0.55, detail);
  const bays = [-17.6, -8.8, 0, 8.8, 17.6];
  for (const back of [true, false]) {
    const F = back ? facade([0, -28.2], [-1, 0]) : facade([0, STAGE], [1, 0]);
    for (const u of [-21.65, -13.2, -4.4, 4.4, 13.2, 21.65]) {
      const w = Math.abs(u) > 20 ? 1.6 : 1.15;
      pilaster(out, F, u, w, M2[1], TOP[0], detail);
      if (back || Math.abs(u) > 20) {
        pilaster(out, F, u, w, M1[1], M2[0], detail);
        pilaster(out, F, u, w, L1[1], M1[0], detail);
      }
    }
    for (const u of bays) {
      slits(out, F, u, 5, 1.32, 0.68, 28.25, 30.5, detail);
      if (!back) {
        if (Math.abs(u) > 10) slits(out, F, Math.sign(u) * 19.6, 1, 1, 0.68, 17.5, 26.3, detail);
        slits(out, F, u, 5, 1.32, 0.68, 25.1, 26.3, detail);
        continue;
      }
      slits(out, F, u, 5, 1.32, 0.68, 13.5, 15.6, detail);
      if (Math.abs(u) > 10) slits(out, F, u, 5, 1.32, 0.68, 17.5, 26.3, detail);
      else bigArch(out, F, u, 17.5, 5.3, 8.7, detail);
    }
  }
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([22.4, 0], [0, -1]) : facade([-22.4, 0], [0, 1]),
      c = s * 21.4;
    for (const z of [-27.4, -15.4]) {
      pilaster(out, F, -s * z, 1.6, M2[1], TOP[0], detail);
      pilaster(out, F, -s * z, 1.6, M1[1], M2[0], detail);
      pilaster(out, F, -s * z, 1.6, L1[1], M1[0], detail);
    }
    slits(out, F, c, 7, 1.36, 0.7, 28.25, 30.5, detail);
    slits(out, F, c, 7, 1.36, 0.7, 17.5, 26.3, detail);
    slits(out, F, c, 7, 1.36, 0.7, 13.5, 15.6, detail);
  }
}
function rearBlock(out, detail) {
  const plan = [-W, W, REAR, STAGE],
    mid = [-10.6, 10.6, -30.7, -27];
  block(out, plan, FOOT, L1[1]);
  cornice(out, plan, L1, 0.85, detail);
  roof(out, plan, L1[1]);
  block(out, mid, FOOT, L1[1]);
  cornice(out, mid, L1, 0.85, detail);
  if (detail) {
    abox(out, 'base', [-W - 0.15, FOOT, REAR - 0.15], [W + 0.15, 0.9, STAGE], step, {
      bottom: false,
    });
    abox(out, 'base', [mid[0] - 0.15, FOOT, mid[2] - 0.15], [mid[1] + 0.15, 0.9, REAR], step, {
      bottom: false,
    });
  }
  const R = facade([0, REAR], [-1, 0]),
    M = facade([0, mid[2]], [-1, 0]);
  for (const u of [-9.7, -3.35, 3.35, 9.7]) pilaster(out, M, u, 1.2, 0.9, L1[0], detail);
  for (const u of [-6.5, 0, 6.5]) slits(out, M, u, 4, 1.15, 0.65, 7, 9.9, detail);
  for (const s of [-1, 1]) {
    const u = s * 16.8;
    pediment(out, R, u, 5, L1[1], 2.3, 0.85, 1.2 - 2.4, detail);
    pilaster(out, R, s * 22.2, 1.5, 0.9, L1[0], detail);
    pilaster(out, R, s * 11.6, 1, 0.9, L1[0], detail);
    archPair(out, R, u, 6, 3.8, 1.35, detail, { rail: true, ledge: true });
    const F = s > 0 ? facade([W, 0], [0, -1]) : facade([-W, 0], [0, 1]),
      c = s * 22;
    pediment(out, F, c, 6.4, L1[1], 2.7, 0.85, -0.7, detail);
    for (const z of [-28.6, -15.4]) pilaster(out, F, -s * z, 1.5, 0.9, L1[0], detail);
    for (const k of [-2.5, 2.5])
      archPair(out, F, c + k, 6, 3.8, 1.35, detail, { rail: true, ledge: true });
    slits(out, F, c, 2, 5, 2.4, 2.9, 4.6, detail);
  }
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        front(out, detail);
        hall(out, detail);
        stage(out, detail);
        rearBlock(out, detail);
      },
      { grade: FOOT, maxTriangles },
    ),
    { over: ['base', 'roof', 'wall', 'trim', 'glass', 'metal'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildCloseup = wrap(2, 16000);
export const buildStreet = buildCloseup;
