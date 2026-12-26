/**
 * Kimmel Center: a glazed barrel vault over two halls, behind walls of dark red brick.
 *
 * Frame: +Z is the Broad Street front (east), +X the Spruce Street side (north), y = 0 the pavement.
 * The outline is the mapped one. The vault is 44.65 m high (published). The 18.1 m walls, the 1.65 m
 * pitch of their joints, the terrace, canopy, lift tower, corner blocks and street windows were read
 * from open photographs of the north-east and north-west corners, with the cameras fitted to the plan.
 */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'clay_fired', metallic: 0, roughness: 0.88 },
  panel: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.62 },
  corrugated: { slot: 'trim', graph: 'metal_corrugated', metallic: 0, roughness: 0.6 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.36 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.12,
    roughness: 0.36,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.66],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
  timber: { slot: 'wall', graph: 'wood_plain', metallic: 0, roughness: 0.83 },
};

const BRICK = rgb('7d483e');
const JOINT = rgb('3f2925');
const METAL = rgb('a39f95');
const SOFFIT = rgb('807d75');
const SHADE = rgb('45464a');
const CORRUGATED = rgb('b4b3ad');
const LOUVRE = rgb('4b4d4f');
const SLAT = rgb('8a8a85');
const ROOF = rgb('8d8a83');
const COPPER = rgb('9a6a55');
const RIB = rgb('c3c9ca');
const MULLION = rgb('5c6b76');
const PANE = rgb('3c4a54');
const SKY = rgb('8fa9b8');
const FRAME = rgb('a9a9a4');
const VAULT = ['8198a8', '748c9d', '8ea4b1', '7c93a2'].map(rgb);
const LIT = rgb('b9ccd4');
const BLACK = rgb('26292c');
const BEIGE = rgb('b3a88f');
const GARDEN = rgb('86b0b2');
const TIMBER = rgb('856450');
const HEDGE = rgb('4d5d3b');

const FOOT = -1.8;
/** Top of the brick, and the pitch of the joints in it. */
const WALL = 18.1;
const COURSE = 1.65;
const SPRUCE = 33.7;
const BROAD = 61.8;
const FIFTEENTH = -59.5;
/** Underside of the brick that hangs over the two Spruce Street corners. */
const LIP = 10.95;
const VAULT_HALF = 26.19;
const VAULT_END = 53.42;
const RISE = 44.65 - WALL;
/** The five entrance canopies along Spruce Street. */
const CANOPIES = [0, 1, 2, 3, 4].map((i) => [-49.9 + i * 15.07, -37.6 + i * 15.07]);
/** The irregular Cypress Street side as mapped, from Broad Street round to 15th Street. */
const SOUTH = [
  [-41.9, 61],
  [-41.96, 35.7],
  [-38.4, 19.9],
  [-41.8, 19],
  [-37.8, 0.5],
  [-40.8, -1.1],
  [-39.1, -9],
  [-39, -14.6],
  [-41, -15],
  [-39.3, -23.6],
  [-41.8, -23.6],
  [-41.8, -35.2],
  [-34, -35.5],
  [-33.8, -38.8],
  [-41.7, -38.5],
  [-41.5, -50.8],
  [-34.3, -50.8],
  [-34, -60.1],
];

function face(out, slot, points, color, toward) {
  const normal = normalFor(...points.slice(0, 3));
  if (toward && normal.reduce((sum, v, i) => sum + v * toward[i], 0) < 0) {
    const turned = [...points].reverse();
    quad(out, slot, turned, normalFor(...turned.slice(0, 3)), color);
  } else quad(out, slot, points, normal, color);
}

function cap(out, slot, ring, y, color, sign = 1) {
  const triangles = earcut(ring.flat(), null, 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    if (normalFor(...points)[1] * sign < 0) points.reverse();
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
    ];
    out.addTriangle(slot, 'palette:#ffffff', points, [0, sign, 0], uv, color);
  }
}

/** A wall in its own frame: s metres from a to b, height y, d metres outwards. */
function wall(out, a, b, dir) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / width, (b[1] - a[1]) / width];
  const at = (s, y, d) => [
    a[0] + along[0] * s + dir[0] * d,
    y,
    a[1] + along[1] * s + dir[2] * d,
  ];
  const panel = (slot, s0, s1, y0, y1, color, d = 0) => {
    if (s1 - s0 < 0.02 || y1 - y0 < 0.02) return;
    face(out, slot, [at(s0, y0, d), at(s1, y0, d), at(s1, y1, d), at(s0, y1, d)], color, dir);
  };
  return { width, panel };
}

/** Brick from y0 to y1 with the dark recessed joints of its panels, and optional upright joints. */
function brick(out, a, b, dir, y0, y1, level, { jointed = [[0, Infinity]], uprights = [] } = {}) {
  const w = wall(out, a, b, dir);
  w.panel('brick', 0, w.width, y0, y1, BRICK);
  if (level === 0) return w;
  const step = level === 1 ? 2 * COURSE : COURSE;
  const thick = level === 1 ? 0.2 : 0.13;
  for (let y = WALL - COURSE; y > Math.max(0.3, y0 + 0.2); y -= step) {
    if (y > y1 - 0.3) continue;
    for (const [s0, s1] of jointed)
      w.panel('panel', s0, Math.min(s1, w.width), y - thick, y, JOINT, 0.04);
  }
  for (const s of uprights) w.panel('panel', s - 0.11, s + 0.11, y0, y1, JOINT, 0.06);
  return w;
}

/** A framed window lying on a wall. */
function glass(w, s0, s1, y0, y1, level, lights = 3, color = PANE) {
  w.panel('pane', s0, s1, y0, y1, color, 0.1);
  if (level < 2) return;
  const t = 0.07;
  w.panel('panel', s0, s1, y1 - t, y1, FRAME, 0.15);
  w.panel('panel', s0, s1, y0, y0 + t, FRAME, 0.15);
  for (let i = 0; i <= lights; i++) {
    const s = s0 + t / 2 + ((s1 - s0 - t) * i) / lights;
    w.panel('panel', s - t / 2, s + t / 2, y0 + t, y1 - t, FRAME, 0.15);
  }
}

const NORTH = [1, 0, 0];
const SOUTHWARD = [-1, 0, 0];
const EAST = [0, 0, 1];
const WEST = [0, 0, -1];

/** Brick walls on the four streets, with the open lower corners on Spruce Street. */
function walls(out, level) {
  // Spruce Street: s runs from Broad Street (0) westwards.
  const s = (z) => BROAD - z;
  const total = BROAD - FIFTEENTH;
  const bays = [[42, 51.7], [26, 39.4], ...[...CANOPIES].reverse()];
  const jointed = [[0, s(55.9)], ...bays.map(([lo, hi]) => [s(hi), s(lo)]), [s(-53.8), total]];
  const uprights = level < 2 ? [] : bays.flatMap(([lo, hi]) => [s(hi), s(lo)]);
  if (level > 1) uprights.push(s(55.9), s(-53.8));
  brick(out, [SPRUCE, BROAD], [SPRUCE, FIFTEENTH], NORTH, LIP, WALL, level, { jointed, uprights });
  const lower = brick(out, [SPRUCE, 55.9], [SPRUCE, -53.8], NORTH, FOOT, LIP, level, {
    jointed: bays.map(([lo, hi]) => [55.9 - hi, 55.9 - lo]),
    uprights: level < 2 ? [] : bays.flatMap(([lo, hi]) => [55.9 - hi, 55.9 - lo]),
  });
  if (level > 0) {
    glass(lower, 3.5, 12.5, 5.9, 8.9, level, 4);
    glass(lower, 3.5, 12.5, 3.1, 5.2, level, 4);
    lower.panel('panel', 3.5, 12.5, 5.2, 5.9, METAL, 0.13);
    lower.panel('panel', 3.5, 12.5, 0.4, 3.1, rgb('7f9994'), 0.09);
  }
  // Broad Street: the Spruce corner block, then the block at Cypress Street.
  brick(out, [22.5, BROAD], [SPRUCE, BROAD], EAST, LIP, WALL, level, {
    uprights: level < 2 ? [] : [5.3],
  });
  brick(out, [22.5, BROAD], [27.8, BROAD], EAST, FOOT, LIP, level);
  brick(out, [27.8, BROAD], [27.8, 55.9], NORTH, FOOT, LIP, 0);
  brick(out, [27.8, 55.9], [SPRUCE, 55.9], EAST, FOOT, LIP, 0);
  brick(out, [22.5, BROAD], [22.5, 50], SOUTHWARD, FOOT, WALL, 0);
  const low = brick(out, [-41.9, 61], [-21.9, 61], EAST, FOOT, WALL, level, {
    uprights: level < 2 ? [] : [9.2],
  });
  brick(out, [-21.9, 61], [-21.9, 50], NORTH, FOOT, WALL, 0);
  brick(out, [-21.9, 61], [-6.3, 61], EAST, FOOT, 5.3, level);
  brick(out, [-6.3, 61], [-6.3, 56], NORTH, FOOT, 5.3, 0);
  face(
    out,
    'brick',
    [
      [-21.9, 5.3, 61],
      [-6.3, 5.3, 61],
      [-6.3, 5.3, 58],
      [-21.9, 5.3, 58],
    ],
    BRICK,
    [0, 1, 0],
  );
  if (level > 0) {
    glass(low, 0.6, 5.8, 0.5, 3.1, level, 4, rgb('74827f'));
    low.panel('panel', 14.6, 16, 0.1, 2.5, rgb('a33a34'), 0.09);
  }
  // 15th Street, with s from Spruce Street southwards.
  const at15 = (x) => SPRUCE - x;
  brick(out, [SPRUCE, FIFTEENTH], [25.8, FIFTEENTH], WEST, LIP, WALL, level);
  brick(out, [25.8, FIFTEENTH], [-34, FIFTEENTH], WEST, FOOT, WALL, level, {
    uprights: level < 2 ? [] : [25.8 - 20.6, 25.8 + 16, 25.8 + 16.8],
  });
  brick(out, [25.8, FIFTEENTH], [25.8, -53.8], NORTH, FOOT, LIP, 0);
  brick(out, [25.8, -53.8], [SPRUCE, -53.8], WEST, FOOT, LIP, 0);
  if (level > 0) {
    const w = wall(out, [SPRUCE, FIFTEENTH], [-34, FIFTEENTH], WEST);
    glass(w, at15(33), at15(30.2), 12.8, 15.25, level, 1, SKY);
    glass(w, at15(13.8), at15(4.2), 2.75, 4.3, level, 3);
    glass(w, at15(3.1), at15(-17.6), 2.75, 4.3, level, 6);
    w.panel('panel', at15(22.4), at15(20.6), 0, 2.3, rgb('a33a34'), 0.09);
    const north = wall(out, [SPRUCE, BROAD], [SPRUCE, FIFTEENTH], NORTH);
    glass(north, s(-37.7), s(-49.8), 12.9, 15.4, level, 4, SKY);
    // The window that turns the corner of Broad and Spruce Streets.
    glass(north, 0, s(56.1), 12.7, 15.2, level, 2, SKY);
    const broad = wall(out, [SPRUCE, BROAD], [22.5, BROAD], EAST);
    glass(broad, 0, 2.9, 12.7, 15.2, level, 1, SKY);
  }
  // Under the corners: soffits, the bay window at 15th Street, the shop at Broad Street.
  for (const [x0, z0, z1] of [
    [27.8, 55.9, BROAD],
    [25.8, FIFTEENTH, -53.8],
  ])
    face(
      out,
      'panel',
      [
        [x0, LIP, z0],
        [SPRUCE, LIP, z0],
        [SPRUCE, LIP, z1],
        [x0, LIP, z1],
      ],
      COPPER,
      [0, -1, 0],
    );
  if (level > 0) {
    box(out, 'panel', [28.4, 6.9, -59.3], [33.5, 8.1, -54.6], METAL);
    box(out, 'panel', [29, 6, -58.7], [32.9, 6.9, -54.9], SOFFIT);
    box(out, 'pane', [28.5, 8.1, -59.2], [33.4, LIP, -54.7], PANE);
    box(out, 'panel', [28.9, FOOT, 56.6], [33.2, 4.3, 61.3], BLACK);
    box(out, 'pane', [30, 4.3, 58], [33.1, 7.4, 61.2], PANE);
  }
  if (level > 1) {
    box(out, 'brick', [25.9, FOOT, -59.4], [33.6, 0.95, -55.4], BRICK);
    box(out, 'roof', [26.4, 0.95, -59], [33.2, 1.9, -55.8], HEDGE);
    const bay = wall(out, [33.4, -59.2], [28.5, -59.2], WEST);
    for (const s0 of [0, 2.4, 4.8]) bay.panel('panel', s0, s0 + 0.1, 8.1, LIP, FRAME, 0.05);
    const turn = wall(out, [33.4, -59.2], [33.4, -54.7], NORTH);
    for (const s0 of [0, 2.2]) turn.panel('panel', s0, s0 + 0.1, 8.1, LIP, FRAME, 0.05);
  }
  // Cypress Street as mapped.
  SOUTH.slice(1).forEach((b, i) => {
    const a = SOUTH[i];
    const run = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dir = [(a[1] - b[1]) / -run, 0, (b[0] - a[0]) / -run];
    brick(out, a, b, dir, FOOT, WALL, run > 8 ? level : 0);
  });
  brick(out, [-34, -60.1], [-34, FIFTEENTH], NORTH, FOOT, WALL, 0);
  cap(out, 'roof', [...SOUTH, [-34, FIFTEENTH], [-21.9, FIFTEENTH], [-21.9, 61]], WALL, ROOF);
  cap(
    out,
    'roof',
    [
      [-21.9, FIFTEENTH],
      [SPRUCE, FIFTEENTH],
      [SPRUCE, BROAD],
      [22.5, BROAD],
      [22.5, -50],
      [-21.9, -50],
    ],
    WALL,
    ROOF,
  );
}

/** Curved terracotta canopies over the Spruce Street doors, with glass below. */
function canopies(out, level) {
  if (level === 0) return;
  const deep = 38.5;
  const steps = level === 1 ? 1 : level === 2 ? 4 : 8;
  for (const [z0, z1] of CANOPIES) {
    const w = wall(out, [SPRUCE, z1], [SPRUCE, z0], NORTH);
    glass(w, 0.5, z1 - z0 - 0.5, 0.35, 3.6, level, 5, PANE);
    w.panel('panel', 0.5, z1 - z0 - 0.5, 3.6, 4.1, METAL, 0.12);
    glass(w, 0.5, z1 - z0 - 0.5, 4.1, 5.05, level, 5, PANE);
    box(out, 'panel', [SPRUCE + 0.02, 6.9, z0], [deep, 7.7, z1], COPPER);
    const curve = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (Math.PI / 2) * (i / steps);
      return [SPRUCE + 0.05 + (deep - 0.4 - SPRUCE) * (1 - Math.cos(t)), 5.05 + 1.85 * Math.sin(t)];
    });
    for (let i = 0; i < steps; i++) {
      const [a, b] = [curve[i], curve[i + 1]];
      face(
        out,
        'panel',
        [
          [a[0], a[1], z0],
          [b[0], b[1], z0],
          [b[0], b[1], z1],
          [a[0], a[1], z1],
        ],
        COPPER,
        [1, -1, 0],
      );
      for (const [z, dir] of [
        [z0, WEST],
        [z1, EAST],
      ])
        face(
          out,
          'panel',
          [
            [SPRUCE, a[1], z],
            [a[0], a[1], z],
            [b[0], b[1], z],
            [SPRUCE, b[1], z],
          ],
          COPPER,
          dir,
        );
    }
  }
}

/** The louvred plant box that leans out over 15th Street, and the plant above the parapets. */
function plant(out, level) {
  box(out, 'corrugated', [-15.8, 14.2, -62.3], [15.3, 24.3, -59.4], SLAT);
  if (level > 0) {
    const fins = level === 1 ? [] : [-15.6, -5.3, 5, 15.1];
    face(
      out,
      'pane',
      [
        [-15.7, 10.6, -59.56],
        [15.2, 10.6, -59.56],
        [15.2, 14.2, -62.1],
        [-15.7, 14.2, -62.1],
      ],
      PANE,
      [0, -1, -1],
    );
    for (const x of fins) {
      for (const [side, dir] of [
        [x - 0.35, SOUTHWARD],
        [x + 0.35, NORTH],
      ])
        face(
          out,
          'panel',
          [
            [side, 10, -59.45],
            [side, 10, -60],
            [side, 14.3, -62.9],
            [side, 14.3, -59.45],
          ],
          METAL,
          dir,
        );
      face(
        out,
        'panel',
        [
          [x - 0.35, 10, -60],
          [x + 0.35, 10, -60],
          [x + 0.35, 14.3, -62.9],
          [x - 0.35, 14.3, -62.9],
        ],
        METAL,
        [0, -1, -1],
      );
    }
  }
  box(out, 'corrugated', [16.6, WALL, -58.4], [22.7, 24.4, -53.6], CORRUGATED);
  box(out, 'corrugated', [9.4, WALL, -58.4], [16.6, 28.8, -53.6], CORRUGATED);
  box(out, 'corrugated', [27.4, WALL, -32], [32.6, 26.8, -19], CORRUGATED);
  box(out, 'corrugated', [27.4, WALL, 32], [32.6, 24.4, 40], CORRUGATED);
  // The long bank of louvres that screens the foot of the vault on the Spruce Street side.
  box(out, 'panel', [26.3, WALL, -49.5], [30.6, 22.4, 51], LOUVRE);
  if (level > 1)
    for (let y = 18.6; y < 22.3; y += level === 2 ? 0.9 : 0.45) {
      const strip = wall(out, [30.6, 51], [30.6, -49.5], NORTH);
      strip.panel('panel', 0, 100.5, y, y + 0.12, SLAT, 0.05);
      for (const [z, dir] of [
        [51, EAST],
        [-49.5, WEST],
      ])
        wall(out, [26.3, z], [30.6, z], dir).panel('panel', 0, 4.3, y, y + 0.12, SLAT, 0.05);
    }
}

/** The recessed entrance, terrace, canopy and lift tower on Broad Street. */
function broadStreet(out, level) {
  const [w0, w1] = [-21.9, 20.8];
  // Recess: floor, ceiling and back wall.
  box(out, 'roof', [w0, FOOT, 55.6], [22.5, 0.3, BROAD], rgb('8f8b84'));
  face(
    out,
    'panel',
    [
      [w0, 9.8, 56],
      [22.5, 9.8, 56],
      [22.5, 9.8, BROAD],
      [w0, 9.8, BROAD],
    ],
    SHADE,
    [0, -1, 0],
  );
  const back = wall(out, [w0, 56], [22.5, 56], EAST);
  back.panel('panel', 0, back.width, 0.3, 9.8, SHADE);
  if (level > 0) {
    const doors = 30.6;
    glass(back, doors, back.width, 0.35, 2.7, level, 7, SKY);
    glass(back, doors, back.width, 2.8, 5.2, level, 7, PANE);
    back.panel('panel', 15.6, back.width, 5.2, 5.9, METAL, 0.12);
    glass(back, 0.3, back.width, 5.9, 8.4, level, 11, rgb('6d7f88'));
    // The black wall that carries the name bends round towards the brick at its southern end.
    const bend =
      level === 1
        ? [
            [-10.4, 56],
            [-10.4, 58.4],
            [8.7, 58.4],
            [8.7, 56],
          ]
        : [
            [-8.6, 56],
            [-9.9, 56.7],
            [-10.4, 57.6],
            [-10, 58.4],
            [-8.8, 58.9],
            [-6.5, 59.1],
            [8.7, 58.2],
            [8.7, 56],
          ];
    for (let i = 1; i < bend.length; i++) {
      const [a, b] = [bend[i - 1], bend[i]];
      const dir = [-(b[1] - a[1]), 0, b[0] - a[0]];
      const run = Math.hypot(dir[0], dir[2]);
      wall(
        out,
        a,
        b,
        dir.map((v) => v / run),
      ).panel('panel', 0, run, 0.3, 6.3, BLACK);
    }
    cap(out, 'panel', bend, 6.3, BLACK);
    if (level > 1) {
      // A lighter band stands for the raised name, which is too small to letter.
      const sign = wall(out, [-6.5, 59.1], [8.7, 58.2], [0.0591, 0, 0.9983]);
      sign.panel('panel', 6, 14, 2.75, 2.95, METAL, 0.05);
      sign.panel('panel', 6.6, 13.4, 2.25, 2.4, METAL, 0.05);
      for (const x of [-14.6, -6.6])
        box(out, 'panel', [x - 0.25, 5.3, 57.4], [x + 0.25, 9.8, 58.8], METAL);
    }
  }
  // Louvred joints between the terrace and the brick on both sides.
  for (const [x0, x1, z] of [
    [w1, 22.5, 60.8],
    [w0, w0 + 1.6, 60.2],
  ]) {
    box(out, 'panel', [x0, 9.8, 55], [x1, WALL, z], LOUVRE);
    if (level > 1)
      for (let y = 11.4; y < 18; y += level === 2 ? 0.8 : 0.4)
        wall(out, [x0, z], [x1, z], EAST).panel('panel', 0, x1 - x0, y, y + 0.1, SLAT, 0.05);
  }
  // Terrace tray: a deep edge on a soffit that rises towards the street.
  const front = 67.35;
  const profile = [
    [front, 12.65],
    [front, 11.6],
    [BROAD - 0.4, 9.75],
  ];
  const t0 = w0 + 0.1;
  const span = (a, b, color, toward) =>
    face(
      out,
      'panel',
      [
        [t0, a[1], a[0]],
        [w1, a[1], a[0]],
        [w1, b[1], b[0]],
        [t0, b[1], b[0]],
      ],
      color,
      toward,
    );
  span(profile[0], profile[1], METAL, EAST);
  span(profile[1], profile[2], SOFFIT, [0, -1, 0.3]);
  span(profile[0], [56, 12.65], ROOF, [0, 1, 0]);
  for (const [x, dir] of [
    [t0, SOUTHWARD],
    [w1, NORTH],
  ]) {
    face(
      out,
      'panel',
      [
        [x, 12.65, front],
        [x, 11.6, front],
        [x, 9.75, BROAD - 0.4],
        [x, 12.65, BROAD - 0.4],
      ],
      METAL,
      dir,
    );
  }
  // Glass pavilion on the terrace, its rail, and the thin canopy that shades it.
  box(out, 'pane', [t0 + 0.6, 12.65, 56], [w1 - 0.2, 16.5, 64.4], rgb('9fb5b6'));
  if (level > 0) {
    const pane = wall(out, [t0 + 0.6, 64.4], [w1 - 0.2, 64.4], EAST);
    const n = level === 1 ? 6 : 12;
    for (let i = 0; i <= n; i++) {
      const s = ((pane.width - 0.1) * i) / n;
      pane.panel('panel', s, s + 0.1, 12.7, 16.4, FRAME, 0.05);
    }
  }
  if (level > 1) {
    const rail = [
      [t0 + 0.1, 64.4, t0 + 0.1, front - 0.1],
      [t0 + 0.1, front - 0.1, w1 - 0.1, front - 0.1],
      [w1 - 0.1, front - 0.1, w1 - 0.1, 64.4],
    ];
    for (const [xa, za, xb, zb] of rail) {
      face(
        out,
        'glazing',
        [
          [xa, 12.65, za],
          [xb, 12.65, zb],
          [xb, 13.7, zb],
          [xa, 13.7, za],
        ],
        LIT,
      );
      beam(out, 'panel', [xa, 13.72, za], [xb, 13.72, zb], 0.07, 0.07, FRAME);
    }
  }
  const lid = 17.75;
  const edge = 66.4;
  const ends = [w0, 21.3];
  const canopy = (za, ya, zb, yb, color, toward) =>
    face(
      out,
      'panel',
      [
        [ends[0], ya, za],
        [ends[1], ya, za],
        [ends[1], yb, zb],
        [ends[0], yb, zb],
      ],
      color,
      toward,
    );
  canopy(edge, lid, edge, 17.1, METAL, EAST);
  canopy(edge, 17.1, 62.5, 16.5, SHADE, [0, -1, 0]);
  canopy(edge, lid, 50, lid, METAL, [0, 1, 0]);
  for (const [x, dir] of [
    [ends[0], SOUTHWARD],
    [ends[1], NORTH],
  ])
    face(
      out,
      'panel',
      [
        [x, lid, edge],
        [x, 17.1, edge],
        [x, 16.5, 62.5],
        [x, lid, 62.5],
      ],
      METAL,
      dir,
    );
  // Lift tower in front of the arch: glass to the street, metal on its sides.
  const tower = { x: [-15.7, -9.8], z: [56.4, 60], top: 35 };
  box(out, 'panel', [tower.x[0], lid, tower.z[0]], [tower.x[1], tower.top, tower.z[1]], METAL);
  const shaft = wall(out, [tower.x[0], tower.z[1]], [tower.x[1], tower.z[1]], EAST);
  if (level === 0) shaft.panel('pane', 0.3, 5.6, lid, tower.top - 0.3, SKY, 0.1);
  else {
    const floor = (tower.top - 0.3 - lid) / 5;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        glass(
          shaft,
          0.3 + j * 2.65,
          2.95 + j * 2.65,
          lid + i * floor,
          lid + (i + 1) * floor,
          level,
          1,
          [rgb('5f7c90'), rgb('6d8a9c'), rgb('54707f')][(i * 2 + j) % 3],
        );
    if (level > 1)
      for (const [x, dir] of [
        [tower.x[0], SOUTHWARD],
        [tower.x[1], NORTH],
      ]) {
        const side = wall(out, [x, tower.z[0]], [x, tower.z[1]], dir);
        for (let i = 1; i < 5; i++)
          side.panel('panel', 0, 3.6, lid + i * floor - 0.04, lid + i * floor + 0.04, SHADE, 0.04);
        side.panel('panel', 1.76, 1.84, lid, tower.top, SHADE, 0.05);
      }
    box(out, 'pane', [-13.2, 24.2, 44], [-10.6, 27.2, 56.4], GARDEN);
  }
}

/** Folded glass vault: ridges at the light ribs, valleys half a bay between them. */
function vault(out, level) {
  const segments = [10, 14, 30, 30][level];
  const bays = [8, 16, 32, 32][level];
  const fold = level === 0 ? 0 : 0.75;
  const at = (i, z, inset = 0) => {
    const angle = (Math.PI * i) / segments;
    return [
      (VAULT_HALF - inset) * Math.cos(angle),
      WALL + (RISE - inset) * Math.sin(angle),
      z,
    ];
  };
  const lines = [];
  for (let j = 0; j <= bays; j++) {
    const z = -VAULT_END + (2 * VAULT_END * j) / bays;
    lines.push([z, 0]);
    if (fold && j < bays) lines.push([z + VAULT_END / bays, fold]);
  }
  for (let j = 1; j < lines.length; j++) {
    const [[z0, r0], [z1, r1]] = [lines[j - 1], lines[j]];
    for (let i = 0; i < segments; i++) {
      const points = [at(i, z0, r0), at(i + 1, z0, r0), at(i + 1, z1, r1), at(i, z1, r1)];
      const angle = (Math.PI * (i + 0.5)) / segments;
      face(out, 'glazing', points, VAULT[(i * 3 + j) % 4], [Math.cos(angle), Math.sin(angle), 0]);
    }
    if (level < 2) continue;
    // Glazing bars across each fold.
    for (let i = 1; i < segments; i++) {
      const angle = (Math.PI * i) / segments;
      const out3 = [Math.cos(angle), Math.sin(angle)];
      const across = [-Math.sin(angle) * 0.045, Math.cos(angle) * 0.045];
      const lift = (p) => [p[0] + out3[0] * 0.05, p[1] + out3[1] * 0.05, p[2]];
      const [a, b] = [lift(at(i, z0, r0)), lift(at(i, z1, r1))];
      face(
        out,
        'panel',
        [
          [a[0] - across[0], a[1] - across[1], a[2]],
          [b[0] - across[0], b[1] - across[1], b[2]],
          [b[0] + across[0], b[1] + across[1], b[2]],
          [a[0] + across[0], a[1] + across[1], a[2]],
        ],
        MULLION,
        [out3[0], out3[1], 0],
      );
    }
  }
  const strip = (z, half, lift, i, color) => {
    const angle = (Math.PI * (i + 0.5)) / segments;
    face(
      out,
      'panel',
      [at(i, z - half, -lift), at(i + 1, z - half, -lift), at(i + 1, z + half, -lift), at(i, z + half, -lift)],
      color,
      [Math.cos(angle), Math.sin(angle), 0],
    );
  };
  for (let j = 1; j < bays; j++) {
    if (level === 1 && j % 2) continue;
    const z = -VAULT_END + (2 * VAULT_END * j) / bays;
    for (let i = 0; i < segments; i++) strip(z, level < 2 ? 0.28 : 0.15, 0.08, i, RIB);
  }
  // The ends: an open steel arch at the edge and the glass wall set back behind it.
  for (const sign of [-1, 1]) {
    const edge = sign * VAULT_END;
    const wallZ = sign * (VAULT_END - 3.4);
    const depth = level < 2 ? 1 : 0.8;
    for (let i = 0; i < segments; i++) {
      beam(out, 'panel', at(i, edge - sign * 0.3, 0.9), at(i + 1, edge - sign * 0.3, 0.9), depth, 0.5, METAL);
      if (level > 1) {
        beam(out, 'panel', at(i, edge, 0.05), at(i + 1, edge, 0.05), 0.16, 0.16, RIB);
        beam(out, 'panel', at(i, edge - sign * 1.4, 2.1), at(i + 1, edge - sign * 1.4, 2.1), 0.16, 0.16, RIB);
        beam(out, 'panel', at(i, edge, 0), at(i, edge - sign * 1.4, 2.1), 0.08, 0.08, RIB);
      }
    }
    const columns = [8, 14, 26, 26][level];
    const top = (x) => WALL + (RISE - 0.8) * Math.sqrt(Math.max(0, 1 - (x / (VAULT_HALF - 0.8)) ** 2));
    const xs = Array.from(
      { length: columns + 1 },
      (_, i) => -(VAULT_HALF - 0.8) * Math.cos((Math.PI * i) / columns),
    );
    for (let i = 0; i < columns; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      face(
        out,
        'glazing',
        [
          [a, WALL - 0.4, wallZ],
          [b, WALL - 0.4, wallZ],
          [b, top(b) + 0.001, wallZ],
          [a, top(a) + 0.001, wallZ],
        ],
        LIT,
        [0, 0, sign],
      );
    }
    if (level < 2) continue;
    // The cable grid of the end wall.
    const z = wallZ + sign * 0.06;
    const pitch = level === 2 ? 3.5 : 1.75;
    for (let x = -Math.floor(25 / pitch) * pitch; x < 25.3; x += pitch)
      face(
        out,
        'panel',
        [
          [x - 0.03, WALL, z],
          [x + 0.03, WALL, z],
          [x + 0.03, top(x), z],
          [x - 0.03, top(x), z],
        ],
        FRAME,
        [0, 0, sign],
      );
    for (let y = WALL + pitch; y < 43; y += pitch) {
      const x = (VAULT_HALF - 0.8) * Math.sqrt(1 - ((y - WALL) / (RISE - 0.8)) ** 2);
      face(
        out,
        'panel',
        [
          [-x, y - 0.03, z],
          [x, y - 0.03, z],
          [x, y + 0.03, z],
          [-x, y + 0.03, z],
        ],
        FRAME,
        [0, 0, sign],
      );
    }
  }
}

/** What shows through the glass: the recital hall with its roof garden, and the timber concert hall. */
function halls(out, level) {
  box(out, 'panel', [-20, WALL - 6, 26], [-4, 30.4, 44], BEIGE);
  if (level > 0) box(out, 'glazing', [-16.5, 30.4, 26.5], [-4.2, 34.6, 43.8], GARDEN);
  loft(
    out,
    'timber',
    [
      chamferedRectangle(1.8, WALL - 6, -22.7, 38, 42, 7.45),
      chamferedRectangle(1.8, 21, -22.7, 41, 44, 8.3),
      chamferedRectangle(1.8, 28.6, -22.7, 29.5, 31.9, 6),
    ],
    TIMBER,
  );
  // A dark floor inside, so that the ground outside does not show through the glass.
  const z = VAULT_END - 3.5;
  face(
    out,
    'panel',
    [
      [-26, WALL - 6, -z],
      [26, WALL - 6, -z],
      [26, WALL - 6, z],
      [-26, WALL - 6, z],
    ],
    SHADE,
    [0, 1, 0],
  );
}

function build(out, level) {
  walls(out, level);
  canopies(out, level);
  plant(out, level);
  broadStreet(out, level);
  halls(out, level);
  vault(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
