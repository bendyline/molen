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
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.86, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.11 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'old iron frame glazing',
    slot: 'window',
    roughness: 0.39,
    metallic: 0.08,
  },
};
const brick = rgb('b57f4f'),
  darkBrick = rgb('a37046'),
  white = rgb('dfdcd0'),
  relief = rgb('c9c4b5'),
  tile = rgb('935a42'),
  shedRoof = rgb('958378'),
  shedUnder = rgb('5e4f42'),
  lattice = rgb('39332e'),
  bars = rgb('a29c90'),
  ochre = rgb('d3a446'),
  spireRed = rgb('a35341'),
  steel = rgb('66716d'),
  floor = rgb('9b958a'),
  step = rgb('8b877f'),
  pane = rgb('3e4a4c'),
  shutter = rgb('56605a'),
  door = rgb('4a3a30'),
  dial = rgb('2f3b3a');

// Plan in metres from OSM way 404608979; y = 0 is the ground floor and the platforms.
const lerp = (a, b, t) => a + (b - a) * t;
const FOOT = -3.9,
  REAR = -4.5,
  E_WALL = 11,
  W_WALL = 9;

/** Brick block whose rear wall, under the train shed, is painted ochre. */
function body(out, x0, x1, top, z1) {
  const split = Math.min(top, 6.3);
  const back = (y0, y1, color) => quad4(out, 'brick', [x1, y0, REAR], [x0, y0, REAR], [x0, y1, REAR], [x1, y1, REAR], color);
  back(FOOT, split, ochre);
  if (top > split) back(split, top, brick);
  quad4(out, 'brick', [x0, FOOT, z1], [x1, FOOT, z1], [x1, top, z1], [x0, top, z1], brick);
  quad4(out, 'brick', [x0, FOOT, REAR], [x0, FOOT, z1], [x0, top, z1], [x0, top, REAR], brick);
  quad4(out, 'brick', [x1, FOOT, z1], [x1, FOOT, REAR], [x1, top, REAR], [x1, top, z1], brick);
  quad4(out, 'brick', [x0, top, z1], [x1, top, z1], [x1, top, REAR], [x0, top, REAR], brick);
}

/** White string courses and the deep eaves cornice round a brick block. */
function courses(out, x0, x1, z0, z1, top, detail, { floorBand = 5, heads = true } = {}) {
  const lip = (y0, y1, over, color = white) =>
    abox(out, 'stone', [x0 - over, y0, z0 - over], [x1 + over, y1, z1 + over], color);
  if (floorBand) lip(floorBand, floorBand + 0.75, 0.14);
  lip(top - 0.75, top, detail ? 0.16 : 0.3);
  if (!detail) return;
  lip(top - 0.22, top + 0.02, 0.42);
  if (heads) lip(top - 1.42, top - 1.12, 0.08);
  if (detail < 2) return;
  if (floorBand) lip(floorBand + 0.55, floorBand + 0.8, 0.26);
}
/** Tiled roof with hips at both ends, or with a straight end where it meets another block. */
function hip(out, x0, x1, z0, z1, y, rise, { along = 'x', cut = [0, 0], color = tile } = {}) {
  const over = 0.35;
  x0 -= over;
  x1 += over;
  z0 -= over;
  z1 += over;
  const p = along === 'x' ? (a, b, c) => [a, b, c] : (a, b, c) => [c, b, a];
  const [a0, a1, b0, b1] = along === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = (b0 + b1) / 2,
    run = (b1 - b0) / 2;
  const r0 = a0 + (cut[0] ? 0 : run),
    r1 = a1 - (cut[1] ? 0 : run);
  const face = (...q) => {
    const s = along === 'x' ? q : q.reverse();
    if (s.length === 4) quad4(out, 'roof', ...s, color);
    else tri(out, 'roof', ...s, color);
  };
  const top = y + rise;
  if (r1 - r0 < 0.05) {
    const apex = p((a0 + a1) / 2, top, m);
    face(p(a0, y, b1), p(a1, y, b1), apex);
    face(p(a1, y, b0), p(a0, y, b0), apex);
    face(p(a0, y, b0), p(a0, y, b1), apex);
    face(p(a1, y, b1), p(a1, y, b0), apex);
    return;
  }
  face(p(a0, y, b1), p(a1, y, b1), p(r1, top, m), p(r0, top, m));
  face(p(a1, y, b0), p(a0, y, b0), p(r0, top, m), p(r1, top, m));
  if (!cut[0]) face(p(a0, y, b0), p(a0, y, b1), p(r0, top, m));
  if (!cut[1]) face(p(a1, y, b1), p(a1, y, b0), p(r1, top, m));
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
    'glass',
    [line[0], line.at(-1), ...head.slice().reverse()].map(([a, y]) => F.P(a, y, o.d ?? 0.04)),
    o.glass,
  );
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
/** Tall upper-floor window with a low curved white head; `n` lights stand close together. */
function upper(out, F, u, y0, n, detail, { width = 0.95, height = 3 } = {}) {
  // The groups of three are narrow lights; a group is about as wide as two single windows.
  if (n > 1) width = 0.56;
  const gap = n > 1 ? 0.26 : 0,
    pitch = width + gap,
    whole = n * pitch - gap;
  if (detail < 2) {
    fbox(out, 'glass', F, u - whole / 2, u + whole / 2, y0, y0 + height, 0, 0.05, pane);
    if (detail)
      fbox(
        out,
        'stone',
        F,
        u - whole / 2 - 0.2,
        u + whole / 2 + 0.2,
        y0 + height,
        y0 + height + 0.35,
        0,
        0.18,
        white,
      );
    return;
  }
  for (let i = 0; i < n; i++) {
    const c = u - whole / 2 + width / 2 + i * pitch;
    lowArch(out, F, c, y0, width, height, width * 0.24, {
      slot: 'stone',
      depth: 0.14,
      frame: n > 1 ? 0.13 : 0.2,
      glass: i % 2 ? pane : shutter,
      color: white,
    });
    fbox(out, 'stone', F, c - width / 2, c + width / 2, y0 + 1.7, y0 + 1.8, 0.04, 0.1, relief);
  }
  fbox(out, 'stone', F, u - whole / 2 - 0.25, u + whole / 2 + 0.25, y0 - 0.2, y0, 0, 0.22, white, {
    bottom: true,
  });
}
function ground(out, F, u, kind, detail) {
  if (!detail) return;
  const isDoor = kind === 'door';
  const [w, y0, h] = isDoor ? [2.1, 0, 3.3] : [1.5, 1, 2.4];
  if (detail < 2) {
    fbox(out, 'glass', F, u - w / 2, u + w / 2, y0, y0 + h, 0, 0.05, isDoor ? door : pane);
    return;
  }
  opening(out, F, u, y0, w, h, {
    glass: isDoor ? door : pane,
    frameSlot: 'stone',
    frame: white,
    frameWidth: 0.18,
    frameDepth: 0.12,
    sill: !isDoor,
    mullions: 1,
    transoms: isDoor ? 0 : 1,
    mullionColor: relief,
  });
}

/** Lean-to of tiles on slim iron posts along the street front. */
function canopy(out, x0, x1, wall, edge, detail) {
  const yw = 4.95,
    ye = 3.95;
  quad4(out, 'roof', [x0, ye, edge], [x1, ye, edge], [x1, yw, wall], [x0, yw, wall], tile);
  quad4(
    out,
    'roof',
    [x1, ye - 0.12, edge],
    [x0, ye - 0.12, edge],
    [x0, yw - 0.12, wall],
    [x1, yw - 0.12, wall],
    darkBrick,
  );
  abox(out, 'iron', [x0, ye - 0.3, edge - 0.06], [x1, ye + 0.03, edge + 0.06], steel);
  for (const x of [x0, x1]) {
    const p = [
      [x, ye - 0.12, edge],
      [x, ye, edge],
      [x, yw, wall],
      [x, yw - 0.12, wall],
    ];
    quad4(out, 'iron', ...(x === x0 ? p.reverse() : p), steel);
  }
  abox(out, 'base', [x0, FOOT, wall], [x1, 0, edge + 0.4], floor, { bottom: false });
  if (!detail) return;
  const n = Math.round((x1 - x0) / 4.8);
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.3 + ((x1 - x0 - 0.6) * i) / n,
      z = edge - 0.22;
    if (detail < 2) {
      abox(out, 'iron', [x - 0.08, 0, z - 0.08], [x + 0.08, ye - 0.3, z + 0.08], steel, {
        bottom: false,
      });
      continue;
    }
    lathe(
      out,
      'iron',
      [x, z],
      [
        [0, 0.15, 0.15],
        [0.9, 0.12, 0.12],
        [1, 0.08, 0.08],
        [3.1, 0.075, 0.075],
        [3.65, 0.17, 0.17],
      ],
      6,
      steel,
      { capTop: false },
    );
    for (const s of [-1, 1]) {
      const [a, b] = [x + s * 0.07, x + s * 0.75];
      quad4(
        out,
        'iron',
        [a, 2.95, z + 0.03],
        [b, 3.6, z + 0.03],
        [b, 3.66, z + 0.03],
        [a, 3.2, z + 0.03],
        steel,
      );
    }
  }
}

/** The gabled entrance block that runs through the whole depth of the building. */
function entrance(out, detail) {
  const [x0, x1, z1] = [-50, -40.8, 13.7],
    c = (x0 + x1) / 2,
    eave = 11.2,
    ridge = 15.7;
  body(out, x0, x1, eave, z1);
  courses(out, x0, x1, REAR, z1, eave, detail, { floorBand: 5 });
  const A = facade([c, z1], [1, 0]),
    B = facade([c, REAR], [-1, 0]);
  for (const F of [A, B])
    tri(out, 'brick', F.P(-4.6, eave, 0), F.P(4.6, eave, 0), F.P(0, ridge, 0), brick);
  for (const s of [-1, 1]) {
    const p = [
      [c + s * 5, eave - 0.1, z1 - 0.35],
      [c + s * 5, eave - 0.1, REAR + 0.35],
      [c, ridge + 0.12, REAR + 0.35],
      [c, ridge + 0.12, z1 - 0.35],
    ];
    quad4(out, 'roof', ...(s > 0 ? p : p.reverse()), tile);
    // White copings along the gables.
    for (const F of [A, B]) {
      const a = [s * 5.05, eave - 0.25],
        b = [0, ridge + 0.05],
        t = 0.55;
      const q = [a, b, [b[0], b[1] + t], [a[0], a[1] + t]].map(([u, y]) => F.P(u, y, 0.14));
      const r = [a, b, [b[0], b[1] + t], [a[0], a[1] + t]].map(([u, y]) => F.P(u, y, -0.4));
      const turn = (list) => (s > 0 ? list : list.reverse());
      quad4(out, 'stone', ...turn(q.slice()), white);
      if (detail) {
        quad4(out, 'stone', ...turn(r.slice()).reverse(), white);
        quad4(out, 'stone', ...turn([q[3], q[2], r[2], r[3]]), white);
        quad4(out, 'stone', ...turn([q[1], q[0], r[0], r[1]]), white);
      }
    }
  }
  const finial = [
    [ridge + 0.3, 0.42, 0.42],
    [ridge + 1.1, 0.36, 0.36],
    [ridge + 1.15, 0.5, 0.5],
    [ridge + 1.55, 0.2, 0.2],
    [ridge + 1.95, 0.05, 0.05],
  ];
  if (detail)
    for (const z of [z1 - 0.13, REAR + 0.13])
      lathe(out, 'stone', [c, z], finial, 4, white, { rotation: Math.PI / 4 });
  // Round window in the gable.
  if (detail)
    for (const F of [A, B]) {
      const n = detail === 2 ? 16 : 8;
      const ring = (r) =>
        Array.from({ length: n }, (_, i) => [
          r * Math.cos((i / n) * Math.PI * 2),
          12.95 + r * Math.sin((i / n) * Math.PI * 2),
        ]);
      fan(
        out,
        'stone',
        ring(0.95).map(([u, y]) => F.P(u, y, 0.06)),
        white,
      );
      fan(
        out,
        'glass',
        ring(0.68).map(([u, y]) => F.P(u, y, 0.1)),
        pane,
      );
      if (detail === 2)
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI,
            [e, f] = [Math.cos(a), Math.sin(a)],
            w = 0.05;
          quad4(
            out,
            'stone',
            F.P(-0.68 * e + w * f, 12.95 - 0.68 * f - w * e, 0.14),
            F.P(0.68 * e + w * f, 12.95 + 0.68 * f - w * e, 0.14),
            F.P(0.68 * e - w * f, 12.95 + 0.68 * f + w * e, 0.14),
            F.P(-0.68 * e - w * f, 12.95 - 0.68 * f + w * e, 0.14),
            white,
          );
        }
    }
  upper(out, A, 0, 6.45, 3, detail, { width: 0.8 });
  for (const u of [-3.1, 3.1]) upper(out, A, u, 6.45, 1, detail, { width: 0.8 });
  // Side windows: two toward the clock tower, one on the side of the longer wing.
  const west = facade([x1, 0], [0, -1]),
    east = facade([x0, 0], [0, 1]);
  for (const z of [12.4, 10.2]) upper(out, west, -z, 6.45, 1, detail);
  upper(out, east, 12.4, 6.45, 1, detail);
  if (!detail) {
    fbox(out, 'glass', A, -1.3, 1.3, 0, 3.9, 0, 0.05, door);
    return;
  }
  // The arched main door between two tall windows.
  opening(out, A, 0, 0, 2.7, 4.3, {
    head: 'round',
    glass: door,
    frameSlot: detail === 2 ? 'brick' : 'stone',
    frame: detail === 2 ? darkBrick : white,
    frameWidth: 0.5,
    frameDepth: 0.2,
    sill: false,
  });
  if (detail === 2) {
    fbox(out, 'stone', A, -1.35, 1.35, 2.8, 3.05, 0.03, 0.16, white);
    fbox(out, 'stone', A, -0.28, 0.28, 4.35, 5.35, 0, 0.42, white);
    for (const x of [-1.35, 1.17]) fbox(out, 'stone', A, x, x + 0.18, 0, 2.8, 0.03, 0.14, white);
  }
  for (const u of [-3.1, 3.1])
    opening(out, A, u, 1, 0.95, 2.6, {
      glass: pane,
      frameSlot: 'stone',
      frame: white,
      frameWidth: 0.22,
      frameDepth: 0.14,
      transoms: detail === 2 ? 1 : 0,
    });
  for (let i = 0; i < 4; i++)
    abox(
      out,
      'base',
      [x0 - 0.4 - i * 0.35, FOOT, z1],
      [x1 + 0.4 + i * 0.35, -0.02 - i * 0.17, z1 + 1.6 + i * 0.35],
      step,
      { bottom: false },
    );
}

/** The clock tower stands in the corner between the entrance block and the west wing. */
function clockTower(out, detail) {
  const [x0, x1, z0, z1] = [-40.75, -36.9, 5.4, 9.25],
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  abox(out, 'brick', [x0, FOOT, z0], [x1, 15.2, z1], brick, { bottom: false });
  const box = (slot, r, y0, y1, color, options) =>
    abox(out, slot, [cx - r, y0, cz - r], [cx + r, y1, cz + r], color, options);
  if (detail) {
    abox(out, 'stone', [x0 - 0.1, 12.95, z0 - 0.1], [x1 + 0.1, 13.2, z1 + 0.1], white);
    box('stone', 2.06, 15, 15.6, white);
    if (detail === 2) {
      box('stone', 2.18, 15.3, 15.52, relief);
      box('stone', 2.2, 16, 16.25, white);
    }
  }
  box('stone', 2.1, 15.2, 19.6, white, { bottom: false });
  const sides = [
    facade([cx, cz + 2.1], [1, 0]),
    facade([cx + 2.1, cz], [0, -1]),
    facade([cx, cz - 2.1], [-1, 0]),
    facade([cx - 2.1, cz], [0, 1]),
  ];
  const y = 17.9,
    n = [6, 10, 20][detail];
  for (const F of sides) {
    // Each clock face ends in a rounded pediment.
    const arc = Array.from({ length: detail === 2 ? 9 : 5 }, (_, i, a = 0) => {
      const t = Math.PI * (0.16 + (0.68 * i) / (detail === 2 ? 8 : 4));
      return [2.05 * Math.cos(t) + a, y + 2.42 * Math.sin(t)];
    });
    const shape = [[-2.1, 19.3], [2.1, 19.3], ...arc];
    fan(
      out,
      'stone',
      shape.map(([u, v]) => F.P(u, v, 0.1)),
      white,
    );
    fan(out, 'stone', shape.map(([u, v]) => F.P(u, v, -0.5)).reverse(), white);
    for (let i = 1; i < shape.length; i++) {
      const [a, b] = [shape[i], shape[(i + 1) % shape.length]];
      quad4(out, 'stone', F.P(...a, 0.1), F.P(...a, -0.5), F.P(...b, -0.5), F.P(...b, 0.1), white);
    }
    const disc = (r, d, slot, color) =>
      fan(
        out,
        slot,
        Array.from({ length: n }, (_, i) =>
          F.P(r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d),
        ),
        color,
      );
    if (detail) disc(1.12, 0.14, 'brick', brick);
    disc(0.86, 0.18, 'glass', dial);
    if (detail < 2) continue;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI,
        [e, f] = [Math.cos(a), Math.sin(a)],
        w = 0.045;
      quad4(
        out,
        'stone',
        F.P(0.6 * e + w * f, y + 0.6 * f - w * e, 0.22),
        F.P(0.8 * e + w * f, y + 0.8 * f - w * e, 0.22),
        F.P(0.8 * e - w * f, y + 0.8 * f + w * e, 0.22),
        F.P(0.6 * e - w * f, y + 0.6 * f + w * e, 0.22),
        white,
      );
    }
    fbox(out, 'stone', F, -0.04, 0.04, y, y + 0.68, 0.18, 0.24, white);
    fbox(out, 'stone', F, 0, 0.48, y - 0.04, y + 0.04, 0.18, 0.26, white);
    fbox(out, 'stone', F, -0.22, 0.22, 20.1, 20.75, 0, 0.22, white);
  }
  if (detail)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        lathe(
          out,
          'stone',
          [cx + sx * 1.95, cz + sz * 1.95],
          [
            [18.9, 0.34, 0.34],
            [19.9, 0.3, 0.3],
            [20.5, 0.05, 0.05],
          ],
          detail === 2 ? 6 : 4,
          white,
        );
  // Red spire with a flared foot.
  const layers = [
    [19.55, 2.75, 2.75],
    [20.6, 1.95, 1.95],
    [22.2, 1.35, 1.35],
    [24.2, 0.98, 0.98],
    [29.4, 0.06, 0.06],
  ];
  lathe(out, 'roof', [cx, cz], detail ? layers : [layers[0], layers[2], layers[4]], 4, spireRed, {
    rotation: Math.PI / 4,
  });
  if (detail) abox(out, 'iron', [cx - 0.04, 29.3, cz - 0.04], [cx + 0.04, 30.6, cz + 0.04], steel);
  if (detail === 2) {
    fbox(out, 'stone', sides[0], -0.32, 0.32, 9.4, 12.2, -0.22, -0.06, white);
    fbox(out, 'glass', sides[0], -0.16, 0.16, 9.7, 11.9, -0.1, -0.02, pane);
  }
}

/** White bay window with its own red pointed roof, over the canopy of the west wing. */
function oriel(out, x, detail) {
  const z = W_WALL,
    ring = [
      [-1.35, 0],
      [-0.75, 1.15],
      [0.75, 1.15],
      [1.35, 0],
    ];
  const wall = (y0, y1, k0, k1, slot, color) => {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      quad4(
        out,
        slot,
        [x + a[0] * k0, y0, z + a[1] * k0],
        [x + b[0] * k0, y0, z + b[1] * k0],
        [x + b[0] * k1, y1, z + b[1] * k1],
        [x + a[0] * k1, y1, z + a[1] * k1],
        color,
      );
    }
  };
  wall(4.6, 5.9, 0.35, 1, 'stone', relief);
  wall(5.9, 9.5, 1, 1, 'stone', white);
  wall(9.5, 9.75, 1.12, 1.12, 'stone', white);
  const cap = ring.map(([u, d]) => [x + u * 1.12, 9.75, z + d * 1.12]);
  for (let i = 0; i < 3; i++) tri(out, 'roof', cap[i], cap[i + 1], [x, 12.3, z + 0.15], tile);
  // The small roof also closes toward the wall, above the eaves of the wing.
  tri(out, 'roof', cap[3], cap[0], [x, 12.3, z + 0.15], tile);
  if (!detail) return;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const F = facade([x + a[0], z + a[1]], [b[0] - a[0], b[1] - a[1]]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'glass', F, 0.24, l - 0.24, 6.9, 9.1, 0, 0.05, pane);
  }
}

/** The two canopied street wings with their rhythm of single and grouped windows. */
function wings(out, detail) {
  const wing = (x0, x1, front, top, rise, lights, cut) => {
    body(out, x0, x1, top, front);
    courses(out, x0, x1, REAR, front, top, detail);
    hip(out, x0, x1, REAR, front, top, rise, { cut });
    const F = facade([0, front], [1, 0]),
      R = facade([0, REAR], [-1, 0]);
    for (const [x, n] of lights) {
      if (n) upper(out, F, x, 6.15, n, detail, { height: top - 7.6 });
      if (detail) upper(out, R, -x, 7.1, 1, detail, { height: top - 9 });
    }
    const count = Math.round((x1 - x0) / 3.3);
    for (let i = 0; i < count; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
      ground(out, F, x, i % 3 === 1 ? 'door' : 'window', detail);
      ground(out, R, -x, i % 2 ? 'door' : 'window', detail);
    }
  };
  wing(
    -40.8,
    -3.9,
    W_WALL,
    10.7,
    3,
    [
      [-35.3, 3],
      [-32.4, 1],
      [-29.5, 0],
      [-26.6, 1],
      [-23.7, 3],
      [-20.8, 1],
      [-17.9, 1],
      [-15, 3],
      [-12.1, 1],
      [-9.2, 1],
      [-6.3, 1],
    ],
    [1, 0],
  );
  wing(
    -77.6,
    -50,
    E_WALL,
    9.8,
    3,
    [
      [-52.2, 1],
      [-55.4, 3],
      [-58.8, 1],
      [-62, 1],
      [-65.4, 3],
      [-68.7, 1],
      [-71.9, 1],
      [-75.2, 3],
    ],
    [0, 1],
  );
  oriel(out, -29.5, detail);
  canopy(out, -40.8, -3.9, W_WALL, 13.25, detail);
  canopy(out, -77.6, -50, E_WALL, 13.4, detail);
}

/** The two-storey hipped pavilions that end the street front. */
function pavilions(out, detail) {
  const block = (x0, x1, z1, sideFrom) => {
    body(out, x0, x1, 10, z1);
    courses(out, x0, x1, REAR, z1, 10, detail, { floorBand: 4.95 });
    hip(out, x0, x1, REAR, z1, 10, 3, { along: 'z' });
    if (!detail) return;
    const faces = [
      [facade([(x0 + x1) / 2, z1], [1, 0]), [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]],
      [facade([x1, 0], [0, -1]), sideFrom[1].map((z) => -z)],
      [facade([x0, 0], [0, 1]), sideFrom[0]],
    ];
    for (const [F, list] of faces)
      for (const [i, u] of list.entries()) {
        upper(out, F, u, 6, 1, detail, { width: 1.15, height: 2.35 });
        ground(out, F, u, i % 4 === 1 || i % 4 === 2 ? 'door' : 'window', detail);
      }
  };
  block(-3.9, 14.6, 25.4, [
    [15.2, 17.9, 20.6, 23.3],
    [11.5, 14.5, 17.5, 20.5, 23.5],
  ]);
  block(-95.6, -77.6, 14.4, [[7.5, 11.5], [12.7]]);
}

/** Plain lower halls beyond the pavilions; no open photograph shows them closely. */
function halls(out, detail) {
  const hall = (x0, x1, z0, z1, top, rise, along, color, slot = 'brick') => {
    if (z0 === REAR) body(out, x0, x1, top, z1);
    else abox(out, slot, [x0, FOOT, z0], [x1, top, z1], color, { bottom: false });
    if (detail)
      abox(out, 'stone', [x0 - 0.15, top - 0.4, z0 - 0.15], [x1 + 0.15, top, z1 + 0.15], white);
    hip(out, x0, x1, z0, z1, top, rise, { along });
    if (!detail) return;
    const n = Math.max(1, Math.round((x1 - x0) / 4.6)),
      F = facade([0, z1], [1, 0]);
    for (let i = 0; i < n; i++)
      ground(out, F, x0 + ((x1 - x0) * (i + 0.5)) / n, i % 3 === 1 ? 'door' : 'window', detail);
  };
  hall(14.6, 135, REAR, 9.5, 5.6, 2.6, 'x', brick);
  hall(23.7, 43.4, REAR, 25.4, 6, 3, 'z', brick);
  hall(50, 97, 5, 25.4, 6, 3.4, 'x', brick);
  hall(-133.2, -95.6, 5.8, 14.4, 5.6, 2, 'x', white, 'stone');
  hall(-118.8, -100.2, -3.2, 5.8, 4.8, 1.6, 'x', white, 'stone');
}

/** Iron train shed over two tracks and an island platform, with a raised lantern along the ridge. */
function shed(out, detail) {
  const [x0, x1, z0, z1] = [-95.6, 105.7, -26.3, REAR],
    c = (z0 + z1) / 2,
    h = (z1 - z0) / 2,
    eave = 6.4;
  const lantern = { half: 2.3, foot: 9.85, top: 10.65, over: 0.35, ridge: 11.6 };
  const flat = (slot, z, y, w, v, color, up) => {
    const p = [
      [x0, y, z],
      [x1, y, z],
      [x1, v, w],
      [x0, v, w],
    ];
    quad4(out, slot, ...(w < z === up ? p : p.reverse()), color);
  };
  for (const s of [-1, 1]) {
    const edge = s > 0 ? z1 - 0.05 : z0 - 0.5,
      side = c + s * lantern.half,
      over = c + s * (lantern.half + lantern.over);
    flat('iron', edge, eave, side, lantern.foot, shedRoof, true);
    flat('iron', edge, eave - 0.18, side, lantern.foot - 0.18, shedUnder, false);
    flat('iron', over, lantern.top, c, lantern.ridge, shedRoof, true);
    flat('iron', side, lantern.top, c, lantern.ridge - 0.12, shedUnder, false);
    // Low side wall of the lantern with its row of small openings.
    const F = s > 0 ? facade([0, side], [1, 0]) : facade([0, side], [-1, 0]);
    const [a, b] = s > 0 ? [x0, x1] : [-x1, -x0];
    quad4(out, 'iron', F.P(a, lantern.foot - 0.18, 0), F.P(b, lantern.foot - 0.18, 0), F.P(b, lantern.top + 0.1, 0), F.P(a, lantern.top + 0.1, 0), lattice);
    const n = [0, 12, 50][detail];
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * (i + 0.5)) / n,
        w = ((b - a) / n) * 0.3;
      quad4(out, 'glass', F.P(u - w, 10.02, 0.05), F.P(u + w, 10.02, 0.05), F.P(u + w, 10.56, 0.05), F.P(u - w, 10.56, 0.05), bars);
    }
  }
  // End gables: upright bars before dark sheeting, over an iron chord that rises to the middle.
  const roofAt = (u) =>
    Math.abs(u) < lantern.half
      ? lerp(lantern.ridge, lantern.top, Math.abs(u) / lantern.half) - 0.06
      : lerp(lantern.foot, eave, (Math.abs(u) - lantern.half) / (h - lantern.half)) - 0.06;
  const chordAt = (u) => eave - 0.25 + 1.45 * Math.min(1, (h - Math.abs(u)) / (h * 0.72));
  const eps = 0.001;
  const cuts = [h, h * 0.28, lantern.half + eps, lantern.half - eps, 0, -lantern.half + eps, -lantern.half - eps, -h * 0.28, -h].sort((a, b) => b - a);
  for (const [x, turn] of [
    [x0, true],
    [x1, false],
  ]) {
    const F = turn ? facade([x, c], [0, 1]) : facade([x, c], [0, -1]);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [b, a] = [cuts[i], cuts[i + 1]];
      if (b - a < 0.01) continue;
      const q = [F.P(a, chordAt(a), 0), F.P(b, chordAt(b), 0), F.P(b, roofAt(b), 0), F.P(a, roofAt(a), 0)];
      quad4(out, 'iron', ...q, lattice);
      quad4(out, 'iron', ...q.map((p) => [p[0] + (turn ? 0.1 : -0.1), p[1], p[2]]).reverse(), shedUnder);
      if (detail === 0) continue;
      for (const [low, high] of [
        [(u) => chordAt(u) - 0.08, (u) => chordAt(u) + 0.16],
        [(u) => roofAt(u) - 0.16, (u) => roofAt(u) + 0.1],
      ])
        quad4(out, 'iron', F.P(a, low(a), 0.09), F.P(b, low(b), 0.09), F.P(b, high(b), 0.09), F.P(a, high(a), 0.09), bars);
    }
    const n = [0, 13, 37][detail];
    for (let i = 0; i < n; i++) {
      const u = -h + 0.6 + ((2 * h - 1.2) * i) / (n - 1);
      if (roofAt(u) - chordAt(u) < 0.45) continue;
      quad4(out, 'iron', F.P(u - 0.06, chordAt(u), 0.06), F.P(u + 0.06, chordAt(u), 0.06), F.P(u + 0.06, roofAt(u) - 0.05, 0.06), F.P(u - 0.06, roofAt(u) - 0.05, 0.06), bars);
    }
  }
  // Platforms: one along the building, one island between the tracks.
  abox(out, 'base', [x0, FOOT, -8.7], [x1, -0.05, REAR], floor, { bottom: false });
  abox(out, 'base', [x0, FOOT, -21], [x1, -0.05, -12.3], floor, { bottom: false });
  if (!detail) {
    for (let i = 0; i <= 8; i++) {
      const x = x0 + 0.3 + ((x1 - x0 - 0.6) * i) / 8;
      abox(out, 'iron', [x - 0.15, FOOT, z0], [x + 0.15, eave, z0 + 0.3], steel, { bottom: false });
    }
    return;
  }
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / n;
    abox(out, 'iron', [x - 0.13, FOOT, z0 - 0.13], [x + 0.13, eave - 0.1, z0 + 0.13], steel, {
      bottom: false,
    });
    if (x > 14.6 && x < 105) continue;
    if (x < -78)
      abox(out, 'iron', [x - 0.13, -0.05, z1 - 0.4], [x + 0.13, eave - 0.1, z1 - 0.14], steel, {
        bottom: false,
      });
  }
  if (detail < 2) return;
  // Lower chords of the trusses.
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / n;
    const pts = [z0, c - h * 0.28, c + h * 0.28, z1].map((z) => [z, chordAt(z - c) - 0.02]);
    for (let j = 0; j < 3; j++) {
      const [a, b] = [pts[j], pts[j + 1]];
      for (const s of [-1, 1]) {
        const p = [
          [x + s * 0.06, a[1] - 0.1, a[0]],
          [x + s * 0.06, b[1] - 0.1, b[0]],
          [x + s * 0.06, b[1] + 0.12, b[0]],
          [x + s * 0.06, a[1] + 0.12, a[0]],
        ];
        quad4(out, 'iron', ...(s > 0 ? p.reverse() : p), steel);
      }
      quad4(
        out,
        'iron',
        [x - 0.06, a[1] - 0.1, a[0]],
        [x + 0.06, a[1] - 0.1, a[0]],
        [x + 0.06, b[1] - 0.1, b[0]],
        [x - 0.06, b[1] - 0.1, b[0]],
        steel,
      );
    }
  }
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        entrance(out, detail);
        clockTower(out, detail);
        wings(out, detail);
        pavilions(out, detail);
        halls(out, detail);
        shed(out, detail);
      },
      { grade: FOOT, maxTriangles },
    ),
    { over: ['base', 'brick', 'roof', 'stone', 'glass', 'iron'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildMaster = wrap(2, 16000);
