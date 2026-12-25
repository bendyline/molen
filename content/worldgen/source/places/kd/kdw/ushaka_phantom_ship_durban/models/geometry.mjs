/**
 * uShaka Phantom Ship in meters: +Y up from the ground, +X the stern, +Z the south-east side with
 * the entrance. The plan is the mapped outline of the ship; the openings lie where the mapped
 * walkways and the mapped lazy river meet the hull. Heights and the arrangement of the decks are
 * those of an ordinary cargo steamer of this length, because no open photograph of the ship was
 * found (reference-rights/open-review.md).
 */
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plated: { graph: 'metal_painted', slot: 'wall', roughness: 0.88, metallic: 0.1 },
  deck: { graph: 'wood_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  rig: { graph: 'metal_painted', slot: 'trim', roughness: 0.82, metallic: 0.1 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'dark portholes, windows and the inside of the hull',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.05,
  },
};

const RUST = ['7c4f38', '835740', '704734', '8a5c42', '774a36'].map(rgb);
const LOWER = ['5c4234', '634638', '553d31'].map(rgb);
const EDGE = rgb('5a3b2e');
const DARK = rgb('2b2420');
const INSIDE = rgb('1d1b1a');
const FRAME = rgb('6a4636');
const PAINT = rgb('b5a78f');
const PAINT_WORN = rgb('a08b72');
const WOOD = rgb('8d7a62');
const WOOD_DARK = rgb('6f5e4b');
const MAST = rgb('8f744f');
const SOOT = rgb('3a322e');
const FUNNEL = rgb('8b4a34');
const PANE = rgb('2e3d42');

const FOOT = -3;
const DECK = 7;
const FORE = 9.7;
const AFT = 9.5;
const RAIL = 8.1;

/**
 * Stations from the stem to the stern: place on the mapped outline [x, half width], place at the
 * ground [x, half width], and how the side changes from one to the other with the height.
 */
const flare = (y) => Math.max(0, y / FORE) ** 1.2;
const bilge = (y) => Math.min(1, Math.max(0, y / 2));
const counter = (y) => Math.max(0, (y - 2.6) / (AFT - 2.6)) ** 0.8;
const mid = (x, low = 7.7) => [[x, 8.1], [x, low], bilge];
const STATIONS = [
  [[-41.2, 0.12], [-39.4, 0.1], flare],
  [[-39.2, 2.55], [-37.6, 1.3], flare],
  [[-36, 4.95], [-34.6, 3.1], flare],
  [[-33.2, 6.4], [-32, 4.7], flare],
  [[-30.4, 7.5], [-29.6, 6.2], flare],
  mid(-27.5, 7.2),
  mid(-22),
  mid(-16.5),
  mid(-11),
  mid(-5.6),
  mid(-1),
  mid(4.6),
  mid(8.2),
  mid(12.2),
  mid(18.4),
  mid(20.6),
  mid(25),
  mid(29),
  mid(32.6, 7.3),
  [[36.7, 8.1], [34.6, 6.4], counter],
  [[40.4, 6.9], [36.3, 4.5], counter],
  [[42.1, 4.9], [37.4, 2.8], counter],
  [[43.4, 2], [38.1, 1.1], counter],
  [[43.65, 0], [38.3, 0], counter],
];
const FORE_END = 5;
const AFT_START = 17;
const LAST = STATIONS.length - 1;
const at = (i, y, side) => {
  const [top, low, change] = STATIONS[i];
  const t = change(y);
  return [low[0] + (top[0] - low[0]) * t, y, side * (low[1] + (top[1] - low[1]) * t)];
};
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/** Quad seen from outside; the points run from bow to stern, then up. */
function plate(out, side, a, b, c, d, color, slot = 'plated') {
  if (side > 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, b, a, d, c, color);
}
const pick = (list, ...n) => list[(n[0] * 7 + n[1] * 3 + n[2] * 11) % list.length];

// Openings by station, row and side. Rows: 1 = ground to 2 m, 2 = to 4.3 m, 3 = to 6.6 m.
const ROWS = [FOOT, 0, 2, 4.3, 6.6, DECK];
const DOORS = new Map([
  ['10,1,1', 'door'],
  ['10,2,1', 'door'],
  ['14,3,1', 'door'],
  ['12,1,1', 'river'],
  ['12,1,-1', 'river'],
  ['7,2,1', 'torn'],
  ['15,2,-1', 'torn'],
  ['6,3,-1', 'torn'],
  ['9,2,-1', 'torn'],
]);

function recess(out, i, row, side, kind, detail) {
  const [y0, y1] = [ROWS[row], ROWS[row + 1]];
  const depth = kind === 'torn' ? 0.5 : 1.8;
  const front = [at(i, y0, side), at(i + 1, y0, side), at(i + 1, y1, side), at(i, y1, side)];
  const back = front.map((p) => [p[0], p[1], p[2] - side * depth]);
  plate(out, side, ...back, INSIDE, 'glazing');
  // Sides of the opening; two rows of one opening share no wall between them.
  const open = (r) => DOORS.get(`${i},${r},${side}`) === kind;
  const wall = (a, b) => plate(out, side, front[a], front[b], back[b], back[a], EDGE);
  if (!open(row - 1)) wall(0, 1);
  wall(1, 2);
  if (!open(row + 1)) wall(2, 3);
  wall(3, 0);
  if (kind !== 'torn' || !detail) return;
  // Frames of the hull behind a lost plate.
  const count = detail > 1 ? 5 : 3;
  for (let k = 1; k <= count; k++) {
    const t = k / (count + 1);
    const [a, b] = [mix(back[0], back[1], t), mix(back[3], back[2], t)];
    a[2] += side * 0.16;
    b[2] += side * 0.16;
    tube(out, 'rig', a, b, 0.09, FRAME, 4);
  }
  if (detail < 2) return;
  // Bent rags of plate along the edge.
  for (let k = 0; k < 6; k++) {
    const [t0, t1] = [k / 6, (k + 1) / 6];
    const drop = [0.55, 0.2, 0.75, 0.35, 0.6, 0.25][(k + i) % 6];
    const [a, b] = [mix(front[3], front[2], t0), mix(front[3], front[2], t1)];
    const tip = mix(a, b, 0.5);
    tip[1] -= drop;
    tip[2] += side * 0.12;
    if (side > 0) tri(out, 'plated', tip, b, a, RUST[0]);
    else tri(out, 'plated', tip, a, b, RUST[0]);
    if (side > 0) tri(out, 'plated', tip, a, b, EDGE);
    else tri(out, 'plated', tip, b, a, EDGE);
  }
}

function hull(out, detail) {
  for (const side of [1, -1])
    for (let i = 0; i < LAST; i++) {
      const island = i < FORE_END ? FORE : i >= AFT_START ? AFT : 0;
      const rows = [...ROWS];
      if (island) rows.push(island);
      const steps = detail > 1 && at(i + 1, DECK, 1)[0] - at(i, DECK, 1)[0] > 3 ? 2 : 1;
      for (let row = 0; row + 1 < rows.length; row++) {
        const kind = DOORS.get(`${i},${row},${side}`);
        if (kind && detail) {
          recess(out, i, row, side, kind, detail);
          continue;
        }
        if (kind && kind !== 'torn') {
          plate(
            out,
            side,
            ...[
              [i, row],
              [i + 1, row],
              [i + 1, row + 1],
              [i, row + 1],
            ].map(([s, r]) => at(s, rows[r], side)),
            INSIDE,
            'glazing',
          );
          continue;
        }
        const [a, b, c, d] = [
          at(i, rows[row], side),
          at(i + 1, rows[row], side),
          at(i + 1, rows[row + 1], side),
          at(i, rows[row + 1], side),
        ];
        for (let k = 0; k < steps; k++) {
          const [t0, t1] = [k / steps, (k + 1) / steps];
          plate(
            out,
            side,
            mix(a, b, t0),
            mix(a, b, t1),
            mix(d, c, t1),
            mix(d, c, t0),
            pick(row < 2 ? LOWER : RUST, i + k, row, side + 1),
          );
        }
      }
      if (!detail) continue;
      // Rubbing strake along the main deck.
      const [a, b] = [at(i, DECK - 0.2, side), at(i + 1, DECK - 0.2, side)];
      tube(out, 'rig', a, b, 0.13, EDGE, detail > 1 ? 5 : 3);
    }
  // Decks: main deck between the islands, and the two raised decks.
  const floor = (i, y, color) => {
    const [a, b, c, d] = [at(i, y, 1), at(i + 1, y, 1), at(i + 1, y, -1), at(i, y, -1)];
    if (i === LAST - 1) tri(out, 'deck', a, b, d, color);
    else quad4(out, 'deck', a, b, c, d, color);
  };
  for (let i = 0; i < LAST; i++)
    if (i < FORE_END) floor(i, FORE, WOOD);
    else if (i >= AFT_START) floor(i, AFT, WOOD);
    else floor(i, DECK, i % 3 ? WOOD : WOOD_DARK);
  // Bulkheads where the raised decks end.
  const wall = (i, y, facing) => {
    const [a, b, c, d] = [at(i, DECK, 1), at(i, DECK, -1), at(i, y, -1), at(i, y, 1)];
    if (facing > 0) quad4(out, 'plated', a, b, c, d, PAINT_WORN);
    else quad4(out, 'plated', b, a, d, c, PAINT_WORN);
  };
  wall(FORE_END, FORE, 1);
  wall(AFT_START, AFT, -1);
  // Stem bar and rudder.
  tube(out, 'rig', at(0, FOOT, 1), at(0, 4, 1), 0.2, EDGE, detail ? 6 : 3);
  tube(out, 'rig', at(0, 4, 1), at(0, FORE, 1), 0.2, EDGE, detail ? 6 : 3);
  abox(out, 'plated', [38.35, FOOT, -0.15], [40.7, 3.5, 0.15], LOWER[0]);
}

/** Low plate wall round the open decks, with gaps where it is lost. */
function bulwark(out, detail) {
  for (const side of [1, -1])
    for (let i = FORE_END; i < AFT_START; i++) {
      const gap = side > 0 ? i === 14 || i === 7 : i === 6 || i === 15;
      const [a, b] = [at(i, DECK, side), at(i + 1, DECK, side)];
      const up = (p, y, inside) => [p[0], y, p[2] - side * inside];
      if (gap) {
        if (detail > 1)
          for (let k = 0; k <= 4; k++) {
            const p = mix(a, b, k / 4);
            const lean = [0.1, -0.15, 0.3, 0.05, -0.1][k];
            const foot = up(p, DECK, 0.12);
            tube(out, 'rig', foot, [foot[0] + lean, RAIL, foot[2] + side * lean], 0.04, EDGE, 3);
          }
        continue;
      }
      const color = pick(RUST, i, 4, side + 1);
      plate(out, side, a, b, up(b, RAIL, 0), up(a, RAIL, 0), color);
      plate(
        out,
        -side,
        up(a, DECK, 0.14),
        up(b, DECK, 0.14),
        up(b, RAIL, 0.14),
        up(a, RAIL, 0.14),
        PAINT_WORN,
      );
      plate(out, side, up(a, RAIL, 0), up(b, RAIL, 0), up(b, RAIL, 0.14), up(a, RAIL, 0.14), EDGE);
      for (const [p, open] of [
        [a, i === FORE_END],
        [b, i === AFT_START - 1],
      ]) {
        if (open || !detail) continue;
        const end = [p, up(p, DECK, 0.14), up(p, RAIL, 0.14), up(p, RAIL, 0)];
        const out1 = (p === a) === side > 0;
        if (out1) quad4(out, 'plated', ...end.toReversed(), EDGE);
        else quad4(out, 'plated', ...end, EDGE);
      }
    }
}

function disc(out, slot, center, side, r, color, sides) {
  const p = (k) => {
    const a = (2 * Math.PI * k) / sides;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a), center[2]];
  };
  for (let k = 0; k < sides; k++)
    if (side > 0) tri(out, slot, center, p(k), p(k + 1), color);
    else tri(out, slot, center, p(k + 1), p(k), color);
}
/** Portholes on a flat side at z. */
function portholes(out, xs, y, z, side, detail) {
  if (!detail) return;
  const sides = detail > 1 ? 10 : 5;
  for (const x of xs) {
    if (detail > 1) disc(out, 'rig', [x, y, z + side * 0.03], side, 0.42, EDGE, sides);
    disc(out, 'glazing', [x, y, z + side * 0.05], side, 0.3, PANE, sides);
  }
}
/** Row of windows on a side (along x) or on an end (along z) of a deck house. */
function windows(out, from, to, y0, y1, count, fixed, facing, detail) {
  if (!detail) return;
  const alongX = facing[0] === 0;
  const sign = alongX ? facing[2] : facing[0];
  const slots = detail > 1 ? count : Math.max(1, Math.round(count / 2));
  for (let k = 0; k < slots; k++) {
    const c = from + ((to - from) * (k + 0.5)) / slots;
    const w = ((to - from) / slots) * 0.32;
    const face = (grow, off) => {
      const p = (u, y) => (alongX ? [u, y, fixed + sign * off] : [fixed + sign * off, y, u]);
      const q = [
        p(c - w - grow, y0 - grow),
        p(c + w + grow, y0 - grow),
        p(c + w + grow, y1 + grow),
        p(c - w - grow, y1 + grow),
      ];
      return sign > 0 === alongX ? q : q.toReversed();
    };
    if (detail > 1) quad4(out, 'rig', ...face(0.1, 0.03), EDGE);
    quad4(out, 'glazing', ...face(0, 0.05), PANE);
  }
}

function railing(out, points, y, detail, closed = false) {
  if (!detail) return;
  const count = closed ? points.length : points.length - 1;
  for (let i = 0; i < count; i++) {
    const [a, b] = [points[i], points[(i + 1) % points.length]];
    const p = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t];
    tube(out, 'rig', p(0, 1.05), p(1, 1.05), detail > 1 ? 0.04 : 0.06, PAINT, 3);
    if (detail < 2) continue;
    tube(out, 'rig', p(0, 0.55), p(1, 0.55), 0.03, PAINT, 3);
    const posts = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.9));
    for (let k = 0; k < posts; k++)
      tube(out, 'rig', p(k / posts, 0), p(k / posts, 1.05), 0.035, PAINT, 3);
  }
}

function houses(out, detail) {
  const box = (lo, hi, color, slot = 'plated') => abox(out, slot, lo, hi, color, { bottom: false });
  const slab = (lo, hi, color = WOOD) => abox(out, 'deck', lo, hi, color);
  // Midship house, boat deck, officers' house, bridge.
  box([-9.8, DECK, -6.3], [13, 9.5, 6.3], PAINT_WORN);
  slab([-10.6, 9.5, -7.9], [13.8, 9.72, 7.9]);
  box([-9, 9.72, -4.6], [6.6, 12.1, 4.6], PAINT);
  slab([-9.6, 12.1, -7.9], [-3.6, 12.3, 7.9]);
  slab([-3.6, 12.1, -5], [7.2, 12.3, 5], WOOD_DARK);
  box([-8.9, 12.3, -3.3], [-4.6, 14.6, 3.3], PAINT);
  slab([-9.3, 14.6, -3.7], [-4.2, 14.8, 3.7], WOOD_DARK);
  // House on the poop, above the restaurant in the stern.
  box([31, AFT, -4.2], [38.2, 11.9, 4.2], PAINT);
  slab([30.5, 11.9, -4.8], [38.8, 12.1, 4.8], WOOD_DARK);
  for (const side of [1, -1]) {
    const f = [0, 0, side];
    windows(out, -9.2, 12.4, 7.95, 8.85, 11, side * 6.3, f, detail);
    windows(out, -8.4, 6, 10.4, 11.4, 8, side * 4.6, f, detail);
    windows(out, -8.6, -4.9, 13.2, 14.2, 3, side * 3.3, f, detail);
    windows(out, 31.5, 37.7, 10.2, 11.2, 4, side * 4.2, f, detail);
    // Large panes of the restaurant with its view of the sea.
    windows(out, 29.4, 36.5, 7.6, 8.8, 5, side * 8.1, f, detail);
    portholes(
      out,
      [-25.8, -23.7, -19.3, -14.4, -8.3, 2, 6.4, 10.2, 15.3, 22.8, 27, 30.8],
      5.5,
      side * 8.1,
      side,
      detail,
    );
    // Posts under the edge of the boat deck.
    if (detail)
      for (let k = 0; k <= 6; k += detail > 1 ? 1 : 2) {
        const x = -10.3 + (23.8 * k) / 6;
        tube(out, 'rig', [x, RAIL, side * 7.75], [x, 9.5, side * 7.75], 0.07, PAINT_WORN, 4);
        if (k < 2)
          tube(
            out,
            'rig',
            [x + 0.95, 9.72, side * 7.75],
            [x + 0.95, 12.1, side * 7.75],
            0.07,
            PAINT_WORN,
            4,
          );
      }
  }
  windows(out, -5.6, 5.6, 7.95, 8.85, 6, -9.8, [-1, 0, 0], detail);
  windows(out, -4.2, 4.2, 10.4, 11.4, 5, -9, [-1, 0, 0], detail);
  windows(out, -3.1, 3.1, 13.2, 14.2, 5, -8.9, [-1, 0, 0], detail);
  windows(out, -3.8, 3.8, 10.2, 11.2, 4, 31, [-1, 0, 0], detail);
  const deckEdge = (x0, x1, w) => [
    [x0, w],
    [x1, w],
    [x1, -w],
    [x0, -w],
  ];
  railing(out, deckEdge(-3.5, 13.6, 7.75), 9.72, detail);
  railing(out, deckEdge(-9.5, -3.8, 7.75), 12.3, detail, true);
  const fore = [5, 4, 3, 2, 1].map((i) => at(i, FORE, 1));
  const bow = [...fore, ...fore.toReversed().map(([x, y, z]) => [x, y, -z])].map(([x, , z]) => [
    x + 0.15,
    z * 0.97,
  ]);
  railing(out, bow, FORE, detail);
  const rear = [17, 18, 19, 20, 21, 22].map((i) => at(i, AFT, 1));
  const stern = [...rear, ...rear.toReversed().map(([x, y, z]) => [x, y, -z])].map(([x, , z]) => [
    x - 0.15,
    z * 0.97,
  ]);
  railing(out, stern, AFT, detail);
}

/** Rust that has run down the flat part of the sides. */
function streaks(out, detail) {
  if (detail < 2) return;
  for (const side of [1, -1])
    for (let k = 0; k < 34; k++) {
      const x = -26.8 + 1.87 * k + 0.5 * Math.sin(k * 2.4 + side);
      const w = 0.14 + 0.09 * Math.sin(k * 1.7);
      const low = 6.75 - 0.95 - 0.75 * Math.abs(Math.sin(k * 3.1 + side));
      const z = side * 8.125;
      const [a, b, c] = [
        [x, low, z],
        [x + w, 6.78, z],
        [x - w, 6.78, z],
      ];
      const color = k % 3 ? EDGE : FUNNEL;
      if (side > 0) tri(out, 'plated', a, b, c, color);
      else tri(out, 'plated', a, c, b, color);
    }
}

/** Funnel, raked toward the stern. */
function funnel(out, detail) {
  const sides = [8, 14, 28][detail];
  const rows = [
    [12.3, 2.1, FUNNEL],
    [17.6, 1.95, RUST[1]],
    [18.3, 1.95, SOOT],
    [20.4, 1.9, SOOT],
    [20.45, 1.65, INSIDE],
    [19.6, 1.6, INSIDE],
  ];
  const p = ([y, r], k) => {
    const a = (2 * Math.PI * k) / sides;
    return [2.6 + 0.09 * (y - 12.3) + r * Math.sin(a), y, 0.8 * r * Math.cos(a)];
  };
  for (let i = 0; i + 1 < rows.length; i++)
    for (let k = 0; k < sides; k++)
      quad4(
        out,
        'plated',
        p(rows[i], k),
        p(rows[i], k + 1),
        p(rows[i + 1], k + 1),
        p(rows[i + 1], k),
        rows[i][2],
      );
  const last = rows.at(-1);
  const c = [2.6 + 0.09 * (last[0] - 12.3), last[0], 0];
  for (let k = 0; k < sides; k++) tri(out, 'plated', c, p(last, k), p(last, k + 1), INSIDE);
  if (detail < 2) return;
  // Steam pipe, ventilators.
  tube(out, 'rig', [0.35, 12.3, 0], [1.05, 20.9, 0], 0.13, EDGE, 6);
  for (const [x, y, z] of [
    [5.6, 12.3, 3.2],
    [5.6, 12.3, -3.2],
    [9.4, 9.72, 2.6],
    [9.4, 9.72, -2.6],
    [12, 9.72, 0],
  ]) {
    tube(out, 'rig', [x, y, z], [x, y + 1.9, z], 0.32, PAINT_WORN, 8);
    tube(out, 'rig', [x + 0.45, y + 1.95, z], [x - 0.55, y + 2.1, z], 0.52, PAINT_WORN, 8);
    disc2(out, [x - 0.57, y + 2.1, z], 0.44);
  }
}
/** Dark mouth of a ventilator, facing the bow. */
function disc2(out, c, r) {
  const p = (k) => [
    c[0],
    c[1] + r * Math.sin((Math.PI * k) / 4),
    c[2] + r * Math.cos((Math.PI * k) / 4),
  ];
  for (let k = 0; k < 8; k++) tri(out, 'glazing', c, p(k), p(k + 1), INSIDE);
}

function rigging(out, detail) {
  const sides = [3, 5, 8][detail];
  for (const [x, top] of [
    [-19, 25.5],
    [21.2, 24.5],
  ]) {
    tube(out, 'rig', [x, DECK, 0], [x + 0.35, 17.5, 0], 0.32, MAST, sides);
    tube(out, 'rig', [x + 0.35, 17.5, 0], [x + 0.62, top, 0], 0.19, MAST, sides);
    tube(out, 'rig', [x + 0.33, 17, -2.3], [x + 0.33, 17, 2.3], 0.13, MAST, sides);
    if (!detail) continue;
    // Cargo booms over the hatches.
    for (const [dx, side] of [
      [-7.4, 1.6],
      [7.4, -1.6],
    ]) {
      tube(
        out,
        'rig',
        [x + Math.sign(dx) * 0.45, 9, side * 0.3],
        [x + dx, 14.2, side],
        0.13,
        MAST,
        sides,
      );
      if (detail > 1)
        tube(out, 'rig', [x + dx, 14.2, side], [x + 0.33, 17, side * 0.6], 0.035, SOOT, 3);
    }
    if (detail < 2) continue;
    for (const side of [1, -1])
      for (const dx of [-1.6, 0.3, 2.2])
        tube(
          out,
          'rig',
          [x + dx, RAIL, side * 7.95],
          [x + 0.33, 16.8, side * 0.25],
          0.035,
          SOOT,
          3,
        );
  }
  if (detail > 1) {
    tube(out, 'rig', [-18.5, 24.8, 0], [-39.6, FORE + 0.2, 0], 0.035, SOOT, 3);
    tube(out, 'rig', [21.7, 23.8, 0], [41.8, AFT + 0.2, 0], 0.035, SOOT, 3);
    tube(out, 'rig', [-18.4, 24.8, 0], [21.6, 23.9, 0], 0.03, SOOT, 3);
  }
  if (!detail) return;
  // Hatches: a low frame, a dark hold, and what is left of the covers.
  for (const [x0, x1, left] of [
    [-25.6, -20.8, 2],
    [-16.9, -12.2, 4],
    [14.9, 19.3, 5],
    [23.1, 27.6, 3],
  ]) {
    const [y, w] = [7.9, 2.7];
    abox(out, 'plated', [x0, DECK, w - 0.16], [x1, y, w], EDGE, { bottom: false });
    abox(out, 'plated', [x0, DECK, -w], [x1, y, 0.16 - w], EDGE, { bottom: false });
    abox(out, 'plated', [x0, DECK, 0.16 - w], [x0 + 0.16, y, w - 0.16], EDGE, { bottom: false });
    abox(out, 'plated', [x1 - 0.16, DECK, 0.16 - w], [x1, y, w - 0.16], EDGE, { bottom: false });
    const [a, b] = [x0 + 0.16, x1 - 0.16];
    const z = w - 0.16;
    quad4(out, 'glazing', [a, 7.12, z], [b, 7.12, z], [b, 7.12, -z], [a, 7.12, -z], INSIDE);
    if (!detail) continue;
    const step = (x1 - x0) / 7;
    for (let k = 0; k < left; k++) {
      const c = x0 + step * (k + 0.5);
      // The last board has slipped into the hold.
      const drop = k === left - 1 ? 0.55 : 0;
      const [p, q] = [c - step * 0.45, c + step * 0.45];
      const [h0, h1] = [y + 0.02, y + 0.1];
      const slant = (h, zz) => h - (zz > 0 ? drop : 0);
      const v = (x, h, zz) => [x, slant(h, zz), zz];
      quad4(out, 'deck', v(p, h1, w), v(q, h1, w), v(q, h1, -w), v(p, h1, -w), WOOD);
      quad4(out, 'deck', v(p, h0, w), v(q, h0, w), v(q, h1, w), v(p, h1, w), WOOD_DARK);
      quad4(out, 'deck', v(q, h0, -w), v(p, h0, -w), v(p, h1, -w), v(q, h1, -w), WOOD_DARK);
      quad4(out, 'deck', v(q, h0, w), v(q, h0, -w), v(q, h1, -w), v(q, h1, w), WOOD_DARK);
      quad4(out, 'deck', v(p, h0, -w), v(p, h0, w), v(p, h1, w), v(p, h1, -w), WOOD_DARK);
      quad4(out, 'deck', v(p, h0, -w), v(q, h0, -w), v(q, h0, w), v(p, h0, w), WOOD_DARK);
    }
  }
  if (detail < 2) return;
  // Windlass and bollards on the raised decks.
  tube(out, 'rig', [-34.5, FORE + 0.6, -1.7], [-34.5, FORE + 0.6, 1.7], 0.45, SOOT, 8);
  for (const z of [-1.8, 1.8])
    abox(out, 'rig', [-34.9, FORE, z - 0.15], [-34.1, FORE + 1.1, z + 0.15], EDGE, {
      bottom: false,
    });
  for (const [x, y, z] of [
    [-32, FORE, 4.6],
    [-32, FORE, -4.6],
    [40.4, AFT, 4],
    [40.4, AFT, -4],
  ])
    for (const dx of [-0.35, 0.35])
      tube(out, 'rig', [x + dx, y, z], [x + dx, y + 0.7, z], 0.17, SOOT, 6);
}

function build(out, detail) {
  hull(out, detail);
  streaks(out, detail);
  bulwark(out, detail);
  houses(out, detail);
  funnel(out, detail);
  rigging(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
