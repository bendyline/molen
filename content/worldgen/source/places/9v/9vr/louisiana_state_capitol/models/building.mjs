/**
 * Louisiana State Capitol, Baton Rouge (Weiss, Dreyfous and Seiferth, 1932): the limestone Art Deco
 * tower with its stepped crown, corner buttress figures, observation deck and glazed lantern, standing in
 * a stepped base between the two legislative wings, above the granite steps of the south front.
 *
 * Frame (footprint.json): the tower stands at the origin, +Z is the front (south) and +X is east.
 * The plan is the mapped one; storeys, bays and crown are read from photographs scaled to the plan
 * width and the published 137 m (reference-observations.json). One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
};

const STONE = rgb('e3d9c2'),
  PALE = rgb('ebe2cd'),
  SHADE = rgb('cabfa7'),
  WORN = rgb('d0c7b3'),
  BASE = rgb('d6ccb5');
const STEP = rgb('a6a6a2'),
  ROOF = rgb('a8a49a'),
  PAVE = rgb('b8b2a4');
const GLASS = rgb('46525c'),
  DARK = rgb('2f363b'),
  BRONZE = rgb('4a4438'),
  STEEL = rgb('8f9a9c');

const FLOOR = 6.4; // the entrance floor above the plaza: forty-eight steps
const T = 11.6; // half the tower
const ROWS = 16,
  ROW0 = 31.6,
  RISE = 3.8;

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const sides = (hx, hz, cx = 0, cz = 0) => [
  { F: facade([cx, cz + hz], [1, 0]), w: hx, front: true },
  { F: facade([cx + hx, cz], [0, -1]), w: hz },
  { F: facade([cx, cz - hz], [-1, 0]), w: hx },
  { F: facade([cx - hx, cz], [0, 1]), w: hz },
];

/**
 * A wall u0..u1, y0..y1 with rectangular openings set in it. `columns` lists { u, w, holes: [[y, Y]…] }
 * from left to right. Up close the panes sit back in reveals; from farther off they lie on the wall.
 */
function punched(out, slot, F, u0, u1, y0, y1, columns, color, detail, { depth = 0.45, d = 0, pane = GLASS, bars = 0 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, u0, u1, y0, y1, d, color);
    for (const { u, w, holes } of columns)
      for (const [y, Y] of holes) flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, d + 0.07, pane);
    return;
  }
  let at = u0;
  for (const { u, w, holes } of columns) {
    const a = u - w / 2,
      b = u + w / 2;
    flat(out, slot, F, at, a, y0, y1, d, color);
    let y = y0;
    for (const [low, high] of holes) {
      flat(out, slot, F, a, b, y, low, d, color);
      const q = d - depth;
      flat(out, 'glass', F, a, b, low, high, q, pane);
      quad4(out, slot, F.P(a, low, d), F.P(b, low, d), F.P(b, low, q), F.P(a, low, q), PALE);
      quad4(out, slot, F.P(a, high, q), F.P(b, high, q), F.P(b, high, d), F.P(a, high, d), SHADE);
      quad4(out, slot, F.P(a, low, d), F.P(a, low, q), F.P(a, high, q), F.P(a, high, d), SHADE);
      quad4(out, slot, F.P(b, low, q), F.P(b, low, d), F.P(b, high, d), F.P(b, high, q), SHADE);
      if (bars) {
        const m = (low + high) / 2;
        flat(out, 'metal', F, a, b, m - 0.06, m + 0.06, q + 0.06, STEEL);
      }
      y = high;
    }
    flat(out, slot, F, a, b, y, y1, d, color);
    at = b;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A block whose top is a flat roof with a low parapet round it. */
function roof(out, x0, z0, x1, z1, y, detail, color = ROOF) {
  quad4(out, 'granite', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  if (detail < 2) return;
  for (const s of sides((x1 - x0) / 2, (z1 - z0) / 2, (x0 + x1) / 2, (z0 + z1) / 2))
    fbox(out, 'stone', s.F, -s.w, s.w, y - 0.02, y + 0.75, -0.55, 0, PALE);
}

/** A shallow fluted pilaster: ribs up close, one strip farther off. */
function fluted(out, F, u, w, y, Y, d, detail, ribs = 4, color = PALE) {
  if (detail < 2) return flat(out, 'stone', F, u - w / 2, u + w / 2, y, Y, d, color);
  fbox(out, 'stone', F, u - w / 2, u + w / 2, y, Y, 0, d, color);
  if (detail < 3) return;
  const step = w / ribs;
  for (let i = 0; i < ribs; i++)
    fbox(out, 'stone', F, u - w / 2 + step * (i + 0.18), u - w / 2 + step * (i + 0.72), y + 0.3, Y - 0.5, d - 0.02, d + 0.12, STONE);
}

// -------------------------------------------------------------------------------------- the tower

function shaft(out, detail) {
  const top = 91.6,
    crown = 105.5,
    low = 20;
  const centre = Array.from({ length: 5 }, (_, i) => (i - 2) * 2.4);
  const win = (i) => [ROW0 + RISE * i - 1.3, ROW0 + RISE * i + 1.2];
  for (const { F, front } of sides(T, T)) {
    const y0 = front ? FLOOR : low;
    // The bay of five windows between its piers; the corner bays, each with one deep window.
    const holes = Array.from({ length: ROWS + 3 }, (_, i) => win(i));
    const corner = Array.from({ length: ROWS }, (_, i) => win(i));
    const mid = 6.35;
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-T, -mid] : [mid, T];
      punched(out, 'stone', F, a, b, y0, top, [{ u: s * 8.75, w: 1.25, holes: corner }], STONE, detail, { depth: 0.75, pane: DARK });
    }
    if (detail === 1) {
      flat(out, 'stone', F, -mid, mid, front ? 27.4 : y0, crown, 0, SHADE);
      for (const u of centre) {
        for (const [y, Y] of holes) flat(out, 'glass', F, u - 0.65, u + 0.65, y, Y, 0.1, GLASS);
      }
      for (let i = 0; i < 6; i++) flat(out, 'stone', F, (i - 2.5) * 2.4 - 0.5, (i - 2.5) * 2.4 + 0.5, front ? 28 : 28.2, crown, 0.22, PALE);
    } else {
      const back = -0.35;
      punched(out, 'stone', F, -mid, mid, front ? 27.4 : low, crown - 3.4, centre.map((u) => ({ u, w: 1.3, holes })), SHADE, detail, { depth: 0.25, d: back, bars: 1 });
      // Piers, running down to little corbels over the entrance wall.
      for (let i = 0; i < 6; i++) {
        const u = (i - 2.5) * 2.4;
        const w = i === 0 || i === 5 ? 0.35 : 0.5;
        fbox(out, 'stone', F, u - w, u + w, 26.6, crown + 0.35, back, 0.12, PALE, { bottom: true });
        if (detail === 3) {
          fbox(out, 'stone', F, u - 0.16, u + 0.16, 34, crown - 4, 0.1, 0.24, STONE);
          fbox(out, 'stone', F, u - w - 0.08, u + w + 0.08, 90.2, 91.6, 0.05, 0.36, PALE, { bottom: true });
          // The pelican-like finials over the pierced frieze.
          fbox(out, 'stone', F, u - 0.42, u + 0.42, crown - 3.2, crown + 0.2, 0.1, 0.55, PALE, { bottom: true });
          fbox(out, 'stone', F, u - 0.24, u + 0.24, crown - 0.9, crown + 0.7, 0.3, 0.8, PALE, { bottom: true });
        }
      }
      if (front) flat(out, 'stone', F, -mid, mid, FLOOR, 27.4, 0, STONE);
      for (const s of [-1, 1]) {
        // Cheeks between the recessed bay and the corner bays.
        const q = [F.P(s * mid, front ? 27.4 : low, back), F.P(s * mid, front ? 27.4 : low, 0), F.P(s * mid, top, 0), F.P(s * mid, top, back)];
        quad4(out, 'stone', ...(s > 0 ? q.reverse() : q), SHADE);
      }
      if (front) quad4(out, 'stone', F.P(-mid, 27.4, 0), F.P(mid, 27.4, 0), F.P(mid, 27.4, back), F.P(-mid, 27.4, back), PALE);
      // The pierced frieze under the parapet.
      flat(out, 'stone', F, -mid, mid, crown - 3.4, crown, back, WORN);
      for (const u of centre) {
        flat(out, 'glass', F, u - 0.6, u + 0.6, crown - 2.9, crown - 1.6, back + 0.1, DARK);
        if (detail === 3) {
          fbox(out, 'stone', F, u - 0.12, u + 0.12, crown - 3, crown - 1.5, back + 0.05, back + 0.35, PALE);
          for (const s of [-1, 1]) flat(out, 'glass', F, u + s * 0.3 - 0.16, u + s * 0.3 + 0.16, crown - 1.1, crown - 0.5, back + 0.12, DARK);
        }
      }
    }
    if (front && detail === 1) flat(out, 'stone', F, -mid, mid, FLOOR, 27.4, 0, STONE);
    // Fluting beside the corner windows, near the shoulder.
    if (detail > 1) fbox(out, 'stone', F, -T - 0.12, -mid - 0.05, top - 1.1, top, -0.3, 0.14, PALE, { bottom: true });
    if (detail > 1) fbox(out, 'stone', F, mid + 0.05, T + 0.12, top - 1.1, top, -0.3, 0.14, PALE, { bottom: true });
  }
  // Shoulders: four corner masses, set back and chamfered, where the buttress figures stand.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const o = T - 0.65,
        c = 1.5;
      const ring = (k) =>
        [
          [5, 5],
          [5, o - k],
          [o - c - k, o - k],
          [o - k, o - c - k],
          [o - k, 5],
        ].map(([x, z]) => [x * sx, z * sz]);
      extrude(out, 'stone', ring(0), top - 0.3, 103.2, STONE);
      if (detail > 1) extrude(out, 'stone', ring(0.7), 103.2, crown, PALE);
      else extrude(out, 'stone', ring(0.7), 103.2, crown, PALE);
      // The figure's place: a plain faceted mass on the chamfer.
      const p = o - 1.25;
      const at = [p * sx, p * sz];
      lathe(
        out,
        'stone',
        at,
        detail > 1
          ? [
              [top - 0.2, 1.75, 1.75],
              [top + 2.4, 1.6, 1.6],
              [top + 3.1, 1.25, 1.25],
              [top + 9.4, 1.4, 1.4],
              [top + 10, 0.95, 0.95],
              [top + 11.2, 1, 1],
              [top + 11.9, 0.5, 0.5],
            ]
          : [
              [top - 0.2, 1.7, 1.7],
              [top + 11.6, 1, 1],
            ],
        detail > 1 ? 8 : 4,
        STONE,
        { rotation: 0 },
      );
    }
  // The shoulder ledge.
  quad4(out, 'stone', [-T, top, T], [T, top, T], [T, top, -T], [-T, top, -T], PALE);
  // A cross-shaped roof behind the pierced parapets.
  const e = T - 0.35,
    m = 6.36,
    y = crown - 0.02;
  quad4(out, 'granite', [-m, y, e], [m, y, e], [m, y, -e], [-m, y, -e], ROOF);
  for (const s of [-1, 1]) quad4(out, 'granite', [s < 0 ? -e : m, y, m], [s < 0 ? -m : e, y, m], [s < 0 ? -m : e, y, -m], [s < 0 ? -e : m, y, -m], ROOF);
}

function octagon(half, chamfer) {
  const h = half,
    c = half - chamfer;
  return [
    [-c, h],
    [c, h],
    [h, c],
    [h, -c],
    [c, -h],
    [-c, -h],
    [-h, -c],
    [-h, c],
  ];
}

/** The crown: a set-back step, the observation drum with its corner piers, stepped top and lantern. */
function crown(out, detail) {
  extrude(out, 'stone', octagon(9.3, 3), 105.2, 106.5, PALE);
  extrude(out, 'stone', octagon(7.6, 1.5), 106.3, 107.8, PALE, { topSlot: 'granite', topColor: ROOF });
  const y = 107.5;
  // The square body behind the piers, then two steps up to the lantern.
  extrude(out, 'stone', octagon(5.2, 0.9), y, 118.2, STONE);
  extrude(out, 'stone', octagon(4.6, 1.2), 118, 121.6, PALE);
  extrude(out, 'stone', octagon(3.7, 1.2), 121.4, 123.9, PALE);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const o = 6.25,
        q = 3.3,
        c = 1.2;
      const pier = (k) =>
        [
          [q, q],
          [q, o - k],
          [o - c - k, o - k],
          [o - k, o - c - k],
          [o - k, q],
        ].map(([x, z]) => [x * sx, z * sz]);
      extrude(out, 'stone', pier(0), y, 117.3, STONE);
      if (detail > 0) extrude(out, 'stone', pier(0.8), 117.1, 118.6, PALE);
      if (detail > 1) {
        // Eagles as plain perched masses, each with a flying strut back to the core.
        const e = 4.55;
        lathe(out, 'stone', [e * sx, e * sz], [[118.5, 0.85, 0.85], [119.9, 0.75, 0.75], [120.6, 0.35, 0.35], [120.9, 0.12, 0.12]], detail === 3 ? 8 : 5, WORN);
      }
      if (detail === 3) {
        // Fluting on the corner piers.
        for (const F of [facade([0, o * sz], [sz, 0]), facade([o * sx, 0], [0, -sx])])
          for (let i = 0; i < 3; i++) {
            const along = F.along[0] ? sx * sz : -sz * sx;
            const u = along * (3.55 + i * 0.56);
            fbox(out, 'stone', F, u - 0.17, u + 0.17, y + 0.3, 116.9, -0.05, 0.14, PALE);
          }
      }
    }
  for (const { F } of sides(5.2, 5.2)) {
    if (detail < 2) {
      flat(out, 'glass', F, -1.3, 1.3, 108.2, 113.2, 0.1, DARK);
      continue;
    }
    fbox(out, 'stone', F, -3.2, -1.3, y, 116, -0.1, 0.55, PALE);
    fbox(out, 'stone', F, 1.3, 3.2, y, 116, -0.1, 0.55, PALE);
    fbox(out, 'stone', F, -1.3, 1.3, 113.2, 116, -0.1, 0.55, PALE, { bottom: true });
    fbox(out, 'stone', F, -3.2, 3.2, 116, 116.5, -0.1, 0.75, PALE, { bottom: true });
    flat(out, 'glass', F, -1.3, 1.3, 107.8, 113.2, 0.06, DARK);
    for (const u of detail === 3 ? [-0.65, 0, 0.65] : [0]) fbox(out, 'metal', F, u - 0.06, u + 0.06, 107.8, 113.2, 0.05, 0.18, BRONZE);
    for (const v of detail === 3 ? [109.6, 111.4] : []) fbox(out, 'metal', F, -1.3, 1.3, v - 0.06, v + 0.06, 0.05, 0.16, BRONZE);
    // Grilles between short piers above the pediment.
    const G = facade(F.P(0, 0, -0.6).filter((_, i) => i !== 1), F.along);
    for (const u of [-1.55, 0, 1.55]) flat(out, 'glass', G, u - 0.38, u + 0.38, 118.5, 121, 0.07, DARK);
    for (const u of [-2.4, -0.78, 0.78, 2.4]) fbox(out, 'stone', G, u - 0.3, u + 0.3, 118, 122.1, -0.1, 0.35, PALE);
    if (detail === 3) fbox(out, 'stone', F, -1.6, 1.6, 116.5, 117.3, -0.1, 0.6, PALE);
  }
  // The glazed lantern in its metal ribs.
  const n = detail === 0 ? 6 : detail === 1 ? 8 : 12;
  lathe(out, 'stone', [0, 0], [[123.8, 2.3, 2.3], [124.4, 2.1, 2.1]], n, PALE);
  lathe(out, 'glass', [0, 0], [[124.3, 1.62, 1.62], [128.3, 1.5, 1.5]], n, rgb('8ea2a8'));
  lathe(out, 'metal', [0, 0], [[128.2, 1.75, 1.75], [128.9, 1.6, 1.6], [129.6, 0.35, 0.35]], n, STEEL, { capBottom: true });
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI + Math.PI / 8;
      const F = facade([1.55 * Math.cos(a), 1.55 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'metal', F, -0.14, 0.14, 124.3, 128.6, -0.2, 0.28, STEEL);
    }
  lathe(out, 'metal', [0, 0], [[129.3, 0.13, 0.13], [137.2, 0.08, 0.08]], detail > 1 ? 6 : 3, rgb('c9cccb'));
}

// -------------------------------------------------------------------------------------- the base

/** The frieze of carved figures along the top of the blocks beside the tower, as an uneven band. */
function frieze(out, F, a, b, y, Y, d, detail) {
  fbox(out, 'stone', F, a, b, y, Y, 0, d, WORN);
  if (detail < 3) return;
  const n = Math.round((b - a) / 0.85);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    const h = 0.62 + 0.24 * ((i * 7) % 5) / 5;
    fbox(out, 'stone', F, u - 0.24, u + 0.24, y + 0.15, y + (Y - y) * h, d - 0.02, d + 0.13, PALE);
  }
}

function base(out, detail) {
  const B = 25.2,
    front = 11.9,
    Y = 29.7;
  // Blocks either side of the tower: in front they flank the entrance.
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-B, -10.1] : [10.1, B];
    abox(out, 'stone', [x0, -1.2, -10], [x1, Y, front], STONE, { bottom: false });
    roof(out, x0, -10, x1, front, Y + 0.02, detail);
    if (detail === 0) continue;
    frieze(out, facade([s * B, 0.95], [0, -s]), -10.8, 10.8, 26.9, 29.2, 0.14, detail);
    const F = facade([0, front], [1, 0]);
    frieze(out, F, x0 + 0.1, x1 - 0.1, 26.9, 29.2, 0.14, detail);
    const u = s * 15.6;
    flat(out, 'glass', F, u - 0.85, u + 0.85, 7.6, 13.9, 0.08, DARK);
    if (detail > 1) {
      fbox(out, 'stone', F, u - 1.35, u - 0.85, FLOOR, 14.4, 0, 0.2, PALE);
      fbox(out, 'stone', F, u + 0.85, u + 1.35, FLOOR, 14.4, 0, 0.2, PALE);
      flat(out, 'glass', F, u - 0.45, u + 0.45, 20.3, 24, 0.08, DARK);
      if (detail === 3)
        for (let i = 0; i < 5; i++) fbox(out, 'stone', F, u - 0.45, u + 0.45, 20.6 + i * 0.75, 20.82 + i * 0.75, 0.05, 0.16, PALE);
      for (const e of [-3.4, 3.4]) fluted(out, F, u + e, 2.2, 21.6, 25.4, 0.24, detail, 4);
      fbox(out, 'stone', F, u - 2.35, u - 2.2, 14.4, 25.4, 0, 0.12, SHADE);
    }
  }
  // The entrance between them, on the tower's own wall.
  const E = facade([0, T], [1, 0]);
  if (detail > 0) {
    fbox(out, 'stone', E, -4.75, -3.1, FLOOR, 21.4, 0, 0.35, PALE);
    fbox(out, 'stone', E, 3.1, 4.75, FLOOR, 21.4, 0, 0.35, PALE);
    fbox(out, 'stone', E, -3.1, 3.1, 19.2, 21.4, 0, 0.35, PALE, { bottom: true });
    flat(out, 'glass', E, -3.1, 3.1, FLOOR, 19.2, 0.06, DARK);
  }
  if (detail > 1) {
    for (let i = 0; i <= 6; i++) fbox(out, 'metal', E, -3.1 + (6.2 * i) / 6 - 0.07, -3.1 + (6.2 * i) / 6 + 0.07, FLOOR, 19.2, 0.05, 0.18, BRONZE);
    for (let i = 0; i < 6; i++) fbox(out, 'metal', E, -3.1, 3.1, 9.4 + i * 1.75, 9.52 + i * 1.75 + (i === 0 ? 0.9 : 0), 0.05, 0.2, BRONZE);
    // Relief panels: the state seal over the door, the bands beside it, left plain.
    fbox(out, 'stone', E, -2.7, 2.7, 22.4, 25.2, 0, 0.16, WORN);
    fbox(out, 'stone', E, -1.2, 1.2, 22.2, 25.6, 0, 0.26, PALE);
    for (const s of [-1, 1]) fbox(out, 'stone', E, s < 0 ? -9.7 : 5.2, s < 0 ? -5.2 : 9.7, 7.6, 9.8, 0, 0.14, WORN);
  }
  // Rear: the office block and the tier over it.
  abox(out, 'stone', [-20, 15, -20], [20, 27.7, -9], STONE, { bottom: false });
  roof(out, -20, -20, 20, -9, 27.72, detail);
  const R = facade([0, -24.3], [-1, 0]);
  const rows = [
    [16.8, 19.4],
    [12.5, 15.2],
    [7.2, 10.2],
  ].reverse();
  const col = (u, w = 1.45) => ({ u, w, holes: rows });
  const list = [];
  for (const s of [-1, 1]) for (const g of [11.9, 16.3, 20.7]) for (const e of [-1.05, 1.05]) list.push(col(s * g + e));
  for (const u of [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3]) list.push(col(u + Math.sign(u) * (Math.abs(u) > 3 ? 0.6 : 0)));
  list.sort((a, b) => a.u - b.u);
  punched(out, 'stone', R, -B, B, FLOOR, 21.5, list, STONE, detail, { depth: 0.5, bars: 1 });
  for (const s of [-1, 1]) {
    // Its short ends.
    const S = facade([s * B, -17.2], [0, -s]);
    punched(out, 'stone', S, -7.3, 7.3, FLOOR, 21.5, [-5, -2.9, 1.2, 3.3].map((u) => col(u * s, 1.45)).sort((a, b) => a.u - b.u), STONE, detail, { depth: 0.5, bars: 1 });
  }
  roof(out, -B, -24.3, B, -9.9, 21.52, detail);
  if (detail > 0) {
    const N = facade([0, -20], [-1, 0]);
    for (const u of [-16.5, -13.8, -10.6, 10.6, 13.8, 16.5]) flat(out, 'glass', N, u - 0.7, u + 0.7, 24.2, 25.8, 0.08, GLASS);
    for (let i = 0; i < 5; i++) flat(out, 'glass', N, (i - 2) * 2.3 - 0.75, (i - 2) * 2.3 + 0.75, 22.4, 25, 0.08, DARK);
    if (detail > 1) {
      frieze(out, N, -6.8, 6.8, 25.7, 27.3, 0.14, detail);
      // The balcony over the rear door.
      fbox(out, 'stone', R, -4.6, 4.6, 5.6, 6.9, 0, 1.6, PALE, { bottom: true });
      for (const u of [-3.6, 0, 3.6]) fbox(out, 'stone', R, u - 0.4, u + 0.4, 4.4, 5.6, 0, 1.3, PALE, { bottom: true });
    }
  }
}

/** A wing: tall windows between fluted pilasters over a plain battered base. */
function wing(out, s, detail) {
  const x0 = Math.min(s * 18.3, s * 52.3),
    x1 = Math.max(s * 18.3, s * 52.3),
    z0 = -12.3,
    z1 = 16.6,
    Y = 20.6;
  const cx = (x0 + x1) / 2,
    half = (x1 - x0) / 2;
  const tall = [[8.1, 15.3]];
  const runs = [
    { F: facade([cx, z1], [1, 0]), w: half, bays: [-7.7, -2.55, 2.6, 7.75].map((u) => u + s * 1.6) },
    { F: facade([s * 52.3, 2.15], [0, -s]), w: 14.45, bays: [-5.2, 0, 5.2], blind: true },
    { F: facade([cx + s * 3.5, z0], [-1, 0]), w: 13.5, bays: [-7.7, -2.55, 2.6].map((u) => u + s * 2) },
  ];
  abox(out, 'stone', [x0 + 0.6, FLOOR, z0 + 0.6], [x1 - 0.6, Y, z1 - 0.6], STONE, { bottom: false });
  for (const [k, { F, w, bays, blind }] of runs.entries()) {
    if (blind) {
      flat(out, 'stone', F, -w, w, FLOOR, Y, 0, STONE);
      if (detail > 0) for (const u of [-11.6, 11.6]) flat(out, 'glass', F, u - 0.5, u + 0.5, 8.1, 10.4, 0.07, DARK);
      if (detail > 1) for (const u of bays) flat(out, 'stone', F, u - 1.35, u + 1.35, 7.6, 15.6, 0.06, SHADE);
    } else punched(out, 'stone', F, -w, w, FLOOR, Y, bays.map((u) => ({ u, w: 2.4, holes: tall })), STONE, detail, { depth: 0.55, pane: DARK });
    quad4(out, 'stone', F.P(-w, Y, 0), F.P(w, Y, 0), F.P(w, Y, -1.2), F.P(-w, Y, -1.2), PALE);
    if (detail === 0) continue;
    const edges = [bays[0] - 2.6, ...bays.map((u) => u + 2.58)];
    for (const u of edges) fluted(out, F, u, 1.8, FLOOR, Y - 0.1, 0.22, detail);
    if (detail > 1) {
      for (const u of bays) {
        fbox(out, 'stone', F, u - 0.55, u + 0.55, 16.9, 18.1, 0, 0.14, WORN);
        if (detail === 3 && !blind) for (const e of [-0.4, 0.4]) fbox(out, 'metal', F, u + e * 1 - 0.05, u + e * 1 + 0.05, 8.1, 15.3, -0.5, -0.38, BRONZE);
        if (detail === 3 && !blind) fbox(out, 'metal', F, u - 1.2, u + 1.2, 11.6, 11.72, -0.5, -0.36, BRONZE);
      }
      if (k === 0) flat(out, 'glass', F, s * 14.6 - 0.5, s * 14.6 + 0.5, 8.1, 10.4, 0.07, DARK);
    }
  }
  // The inner corner beside the entrance.
  const inner = facade([s * 18.3, 14.2], [0, s]);
  flat(out, 'stone', inner, -2.4, 2.4, FLOOR, Y, 0, STONE);
  quad4(out, 'stone', inner.P(-2.4, Y, 0), inner.P(2.4, Y, 0), inner.P(2.4, Y, -1.2), inner.P(-2.4, Y, -1.2), PALE);
  // The set-back attic and roof.
  abox(out, 'stone', [x0 + 1.1, Y - 0.2, z0 + 1.1], [x1 - 1.1, 21.6, z1 - 1.1], WORN, { bottom: false });
  roof(out, x0 + 1.1, z0 + 1.1, x1 - 1.1, z1 - 1.1, 21.62, detail > 1 ? 1 : detail);
  // Roof plant seen from the air.
  if (detail > 1) abox(out, 'granite', [cx + s * 9, 21.6, -7], [cx + s * 12.5, 23.4, -3], PALE, { bottom: false });
}

/** The low base storey under everything, with its projecting ledge. */
function plinth(out, detail) {
  const p = 0.7;
  const ring = [
    [-52.3 - p, 16.6 + p],
    [-18.3 + p, 16.6 + p],
    [-18.3 + p, 13.4],
    [18.3 - p, 13.4],
    [18.3 - p, 16.6 + p],
    [52.3 + p, 16.6 + p],
    [52.3 + p, -12.3 - p],
    [25.2 + p, -12.3 - p],
    [25.2 + p, -24.3 - p],
    [-25.2 - p, -24.3 - p],
    [-25.2 - p, -12.3 - p],
    [-52.3 - p, -12.3 - p],
  ];
  extrude(out, 'stone', ring, -1.2, FLOOR - 0.35, BASE);
  extrude(out, 'stone', ring.map(([x, z]) => [x * 1.003, z * 1.006]), FLOOR - 0.36, FLOOR, PALE, { bottom: true });
  if (detail < 1) return;
  // Base windows and doors at the rear and the ends.
  const R = facade([0, -24.3 - p], [-1, 0]);
  flat(out, 'glass', R, -1.6, 1.6, 0.3, 4.2, 0.08, DARK);
  for (const s of [-1, 1]) {
    flat(out, 'glass', R, s * 16 - 4, s * 16 + 4, 0.6, 3.2, 0.08, DARK);
    const N = facade([s * 39, -12.3 - p], [-1, 0]);
    for (const u of [-9, -7.4, -2.5, -0.9, 4, 5.6]) flat(out, 'glass', N, u - 0.5, u + 0.5, 1.6, 4, 0.08, DARK);
    if (detail > 1) {
      const S = facade([s * (52.3 + p), 2.15], [0, -s]);
      for (const u of [-8, 0, 8]) flat(out, 'glass', S, u - 0.6, u + 0.6, 1.6, 4, 0.08, DARK);
    }
  }
}

/** The south steps in two broad flights between plain sculpture plinths. */
function steps(out, detail) {
  const W = 23.4;
  const lo = 3.1;
  const landing = (z0, z1, y) => {
    quad4(out, 'granite', [-W, y, z1], [W, y, z1], [W, y, z0], [-W, y, z0], PAVE);
    for (const s of [-1, 1]) {
      const p = [[s * W, -1.2, z0], [s * W, y, z0], [s * W, y, z1], [s * W, -1.2, z1]];
      quad4(out, 'granite', ...(s < 0 ? p.reverse() : p), PAVE);
    }
  };
  landing(13, 24, FLOOR);
  const flight = (z0, z1, y0, y1, w, n) => {
    if (detail < 2) {
      quad4(out, 'granite', [-w, y1, z1], [w, y1, z1], [w, y0, z0], [-w, y0, z0], STEP);
      for (const s of [-1, 1]) {
        const p = [[s * w, -1.2, z0], [s * w, y0, z0], [s * w, y1, z1], [s * w, -1.2, z1]];
        quad4(out, 'granite', ...(s < 0 ? p.reverse() : p), STEP);
      }
      return;
    }
    const dz = (z1 - z0) / n,
      dy = (y0 - y1) / n;
    for (let i = 0; i < n; i++) {
      const y = y0 - dy * (i + 1);
      quad4(out, 'granite', [-w, y, z0 + dz * i], [w, y, z0 + dz * i], [w, y + dy, z0 + dz * i], [-w, y + dy, z0 + dz * i], rgb('9b9b97'));
      quad4(out, 'granite', [-w, y, z0 + dz * (i + 1)], [w, y, z0 + dz * (i + 1)], [w, y, z0 + dz * i], [-w, y, z0 + dz * i], STEP);
    }
    for (const s of [-1, 1]) {
      const p = [[s * w, -1.2, z0], [s * w, y0, z0], [s * w, y1, z1], [s * w, -1.2, z1]];
      quad4(out, 'granite', ...(s < 0 ? p.reverse() : p), STEP);
    }
  };
  const n = detail === 3 ? 16 : 8;
  flight(24, 32, FLOOR, lo, W, n);
  landing(32, 44, lo);
  flight(44, 53, lo, 0.35, W + 2, n);
  for (const s of [-1, 1]) {
    // Cheek walls and the two plinths; the sculpture groups on them are left out.
    const box = (a, b, z, Z, y, c = BASE) => abox(out, 'stone', [Math.min(s * a, s * b), -1.2, z], [Math.max(s * a, s * b), y, Z], c, { bottom: false });
    box(W - 0.2, W + 4.4, 17.2, 27.5, 7.4);
    if (detail > 0) box(W + 0.5, W + 3.6, 18.4, 25.6, 9.6, PALE);
    box(W - 0.2, W + 2.4, 27.4, 44, 4);
    box(W - 0.2, W + 4.4, 43.9, 49.5, 4.6);
  }
}

function build(out, detail) {
  plinth(out, detail);
  base(out, detail);
  for (const s of [-1, 1]) wing(out, s, detail);
  shaft(out, detail);
  crown(out, detail);
  steps(out, detail);
}

/** From kilometers away: the masses, dark window stripes up the shaft, the stepped crown. */
function skyline(out) {
  const box = (lo, hi, c = STONE) => abox(out, 'stone', lo, hi, c, { bottom: false });
  box([-52.9, -1.2, -12.9], [52.9, 21, 17.2]);
  box([-25.2, -1.2, -24.3], [25.2, 21.5, -12]);
  box([-20, 21, -20], [20, 27.7, -9]);
  box([-25.2, 20, -10], [25.2, 29.7, 12]);
  quad4(out, 'granite', [-51, 21.1, 16], [51, 21.1, 16], [51, 21.1, -11.8], [-51, 21.1, -11.8], ROOF);
  box([-T, 20, -T], [T, 91.6, T]);
  extrude(out, 'stone', octagon(T - 0.65, 2.2), 91.4, 105.5, STONE);
  extrude(out, 'stone', octagon(8.6, 2), 105.2, 107.8, PALE);
  extrude(out, 'stone', octagon(6.25, 1.2), 107.5, 117.6, STONE);
  extrude(out, 'stone', octagon(4.6, 1.2), 117.4, 121.6, PALE);
  extrude(out, 'stone', octagon(3.6, 1), 121.4, 124.3, PALE);
  lathe(out, 'metal', [0, 0], [[124, 1.7, 1.7], [128.4, 1.7, 1.7], [129.6, 0.2, 0.2]], 6, STEEL);
  lathe(out, 'metal', [0, 0], [[129, 0.18, 0.18], [137.2, 0.1, 0.1]], 3, rgb('c9cccb'));
  const stripe = rgb('7d8181');
  for (const { F, front } of sides(T, T)) {
    for (const s of [-1, 1]) flat(out, 'glass', F, s * 8.75 - 0.6, s * 8.75 + 0.6, 30.4, 89.9, 0.15, stripe);
    for (let i = 0; i < 5; i++) flat(out, 'glass', F, (i - 2) * 2.4 - 0.6, (i - 2) * 2.4 + 0.6, 30.4, 91.4, 0.15, stripe);
    if (front) flat(out, 'glass', facade([0, 17.2], [1, 0]), -3.1, 3.1, FLOOR, 19.2, 0.15, DARK);
  }
  for (const { F } of sides(T - 0.65, T - 0.65)) for (let i = 0; i < 5; i++) flat(out, 'glass', F, (i - 2) * 2.4 - 0.6, (i - 2) * 2.4 + 0.6, 91.6, 101.8, 0.15, stripe);
  for (const { F } of sides(6.25, 6.25)) flat(out, 'glass', F, -1.4, 1.4, 108, 113.4, 0.15, DARK);
  for (const s of [-1, 1]) {
    const F = facade([s * 35.3, 17.2], [1, 0]);
    for (let i = 0; i < 4; i++) flat(out, 'glass', F, (i - 1.5) * 5.15 + s * 1.6 - 1.2, (i - 1.5) * 5.15 + s * 1.6 + 1.2, 8.1, 15.3, 0.15, DARK);
  }
  const R = facade([0, -24.3], [-1, 0]);
  for (const y of [7.2, 12.5, 16.8]) for (const [a, b] of [[-22, -10.5], [-7, 7], [10.5, 22]]) flat(out, 'glass', R, a, b, y, y + 2.6, 0.15, stripe);
  steps(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'granite', 'metal', 'glass'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
