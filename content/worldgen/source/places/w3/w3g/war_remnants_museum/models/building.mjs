/**
 * The War Remnants Museum in Ho Chi Minh City: a grey box of two tall storeys, clad in tan stone where
 * the cladding steps down from the top left of its front, raised over an open ground floor of dark
 * columns; the emblem, the gilt name and the banner; and the captured F-5 fighter in its court.
 *
 * Frame (footprint.json): the origin is the middle of the mapped roof over the atrium, +X runs along the
 * front to the north-east, +Z faces Vo Van Tan street in the south-east. The plan is the mapped one; the
 * heights and the pattern of the front were measured in one photograph of the corner. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { letters } from './letters.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  cladding: { slot: 'trim', graph: 'stone_granite', roughness: 0.55 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.45 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.15 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.5 },
};

const GROUND = -1.5,
  FLOOR = 0.9,
  LOW = 5.4,
  TOP = 15.5;
const GREY = rgb('8d939c'),
  TAN = rgb('948c81'),
  BAND = rgb('b3c0c9'),
  WHITE = rgb('e4e5e2'),
  DARK = rgb('3c4245'),
  SHADOW = rgb('2b2e31'),
  JOINT = rgb('6f6860'),
  TEAL = rgb('a6cbc6'),
  GILT = rgb('dcbf7a'),
  PINK = rgb('cb9ac6'),
  DECK = rgb('8b8a86'),
  PAVING = rgb('b3aca0');

// The front runs from x0 to x1 at z1; the recess on the north-east side lies between r1 and r0.
const [x0, x1, z1] = [-19.88, 17.66, 18.46],
  [r0, r1, rx] = [3.1, 8.7, 9.9];
const RING = [[x0, z1], [x1, z1], [x1, r1], [rx, r1], [rx, r0], [x1, r0], [17.76, -21.99], [-2.57, -22.1], [-2.69, -18], [-11.61, -18.04], [-11.52, -13.75], [x0, -13.91]];
const FRONT = facade([x0, z1], [1, 0]),
  SIDE = facade([x1, z1], [0, -1]),
  WIDTH = x1 - x0;

/** A quad on a facade from u0..u1, y0..y1, `D` in front of it. */
const pane = (out, slot, F, u0, u1, y0, y1, D, color) => quad4(out, slot, F.P(u0, y0, D), F.P(u1, y0, D), F.P(u1, y1, D), F.P(u0, y1, D), color);

function shell(out, d) {
  // The raised box, its roof behind a parapet, and the underside of the overhang.
  extrude(out, 'plaster', RING, LOW, TOP, GREY, { top: false });
  extrude(out, 'roof', RING, TOP - 0.02, TOP, DECK, {});
  const under = [[x0, z1], [x1, z1], [x1, r1], [x0, r1]];
  quad4(out, 'plaster', ...[under[3], under[2], under[1], under[0]].map(([x, z]) => [x, LOW, z]), rgb('c3c0b8'));
  quad4(out, 'plaster', [x0, LOW, -13.9], [x1, LOW, -13.9], [x1, LOW, r0], [x0, LOW, r0], rgb('c3c0b8'));
  if (d > 0)
    RING.forEach((p, i) => {
      const q = RING[(i + 1) % RING.length],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      fbox(out, 'plaster', facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), 0, l, TOP - 0.05, TOP + 0.1, -0.3, 0.06, rgb('4a4c4f'));
    });
  // Tan stone: four steps on the front, the whole wall beyond the recess and on the back.
  const u = (t) => WIDTH - t;
  const steps = [[10.4, 13.3, TOP], [14.8, 10.7, 13.3], [19.2, 8.1, 10.7], [28.5, LOW, 8.1]];
  for (const [t, y, Y] of steps) fbox(out, 'cladding', FRONT, 0, u(t), y, Y, 0, 0.08, TAN, { bottom: true });
  if (d > 0) for (const [t, y] of [[14.8, 12.88], [19.2, 10.42], [28.5, 6.2]]) pane(out, 'cladding', FRONT, 0, u(t), y, y + 0.2, 0.1, BAND);
  // The long courses of the stone show as fine dark joints.
  const joints = (F, end, D) => {
    if (d > 2) for (let y = LOW + 0.45; y < TOP - 0.2; y += 0.45) pane(out, 'cladding', F, 0, end(y), y - 0.012, y + 0.012, D, JOINT);
  };
  joints(FRONT, (y) => u(steps.find(([, a]) => y >= a)[0]), 0.09);
  RING.forEach((p, i) => {
    if (i < 5) return;
    const q = RING[(i + 1) % RING.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    pane(out, 'cladding', F, 0, l, LOW, TOP - 0.05, 0.06, TAN);
    joints(F, () => l, 0.07);
    if (d > 1) for (const y of [10.42, 12.88]) pane(out, 'cladding', F, 0, l, y, y + 0.2, 0.08, BAND);
  });
  recess(out, d);
  // The pyramid over the atrium.
  const [a, h] = [5.45, 2.1],
    c = [[-a, a], [a, a], [a, -a], [-a, -a]];
  extrude(out, 'roof', c, TOP, TOP + 0.6, WHITE, { top: false });
  c.forEach((p, i) => {
    const q = c[(i + 1) % 4];
    tri(out, 'glass', [p[0], TOP + 0.6, p[1]], [q[0], TOP + 0.6, q[1]], [0, TOP + 0.6 + h, 0], rgb('8fa3ab'));
    if (d < 2) return;
    for (let k = 1; k < (d > 2 ? 8 : 4); k++) {
      // Glazing bars rising to the hips.
      const t = k / (d > 2 ? 8 : 4),
        dir = [(q[0] - p[0]) / (2 * a), (q[1] - p[1]) / (2 * a)],
        along = a * (2 * t - 1),
        m = 1 - Math.abs(along) / a,
        at = (s, e) => [dir[1] * -a * (1 - s) + dir[0] * (along + e), TOP + 0.64 + h * s, dir[0] * a * (1 - s) + dir[1] * (along + e)];
      quad4(out, 'paint', at(0, -0.06), at(0, 0.06), at(m, 0.06), at(m, -0.06), WHITE);
    }
  });
  if (d < 2) return;
  // Two flags on the roof.
  for (const [x, z] of [[-6.4, 15.6], [-4.4, 14.4]]) {
    lathe(out, 'paint', [x, z], [[TOP, 0.05, 0.05], [TOP + 4.4, 0.03, 0.03]], 4, WHITE, { capTop: false });
quad4(out, 'paint', [x, TOP + 2.9, z], [x + 1.6, TOP + 2.7, z + 0.35], [x + 1.6, TOP + 3.9, z + 0.35], [x, TOP + 4.1, z], rgb('c22a22'));
  }
}

/** The tall recess on the side: pale walls, two storeys of steel windows. */
function recess(out, d) {
  const B = facade([rx, r1], [0, -1]),
    l = r1 - r0;
  // Lintel over the recess and its lining.
  fbox(out, 'plaster', SIDE, z1 - r1, z1 - r0, 12.8, TOP - 0.01, -(x1 - rx), 0, GREY, { bottom: true });
  pane(out, 'plaster', B, 0, l, LOW, 12.8, 0.05, TEAL);
  for (const [z, s] of [[r1, -1], [r0, 1]]) {
    const q = [[rx, LOW, z + s * 0.05], [x1, LOW, z + s * 0.05], [x1, 12.8, z + s * 0.05], [rx, 12.8, z + s * 0.05]];
    quad4(out, 'plaster', ...(s > 0 ? q : q.reverse()), TEAL);
  }
  quad4(out, 'roof', [rx, LOW, r1], [x1, LOW, r1], [x1, LOW, r0], [rx, LOW, r0], DECK);
  if (d < 1) return;
  for (const [y, Y] of [[5.8, 8.6], [9.3, 12.2]]) {
    pane(out, 'glass', B, 0.4, l - 0.4, y, Y, 0.09, rgb('5d6b72'));
    if (d < 2) continue;
    const n = d > 2 ? 6 : 3;
    for (let k = 0; k <= n; k++) pane(out, 'paint', B, 0.4 + ((l - 0.8) * k) / n - 0.04, 0.4 + ((l - 0.8) * k) / n + 0.04, y, Y, 0.13, WHITE);
    for (const t of d > 2 ? [0.33, 0.66] : [0.5]) pane(out, 'paint', B, 0.4, l - 0.4, y + (Y - y) * t - 0.04, y + (Y - y) * t + 0.04, 0.14, WHITE);
  }
}

function ground(out, d) {
  // The platform, the set-back rooms and the dark columns that carry the box.
  extrude(out, 'granite', [[x0, z1 - 0.2], [x1 - 0.2, z1 - 0.2], [17.5, -21.8], [-2.5, -21.9], [-2.6, -17.8], [-11.5, -17.9], [-11.4, -13.7], [x0, -13.7]], GROUND, FLOOR, rgb('7d8083'), { topColor: PAVING });
  const rooms = [[x0 + 2.2, z1 - 6.2], [x1 - 3.4, z1 - 6.2], [x1 - 3.4, -21.6], [-2.3, -21.7], [-2.4, -17.6], [-11.3, -17.7], [-11.2, -13.5], [x0 + 2.2, -13.5]];
  extrude(out, 'plaster', rooms, FLOOR, LOW, rgb('9aa0a3'), { top: false });
  const G = facade(rooms[0], [1, 0]),
    w = rooms[1][0] - rooms[0][0];
  pane(out, 'glass', G, 0.4, w - 0.4, FLOOR + 0.1, 4.4, 0.05, SHADOW);
  if (d > 0) {
    const N = facade(rooms[1], [0, -1]);
    pane(out, 'glass', N, 0.6, 13, FLOOR + 0.3, 4.2, 0.05, SHADOW);
    if (d > 1) for (let k = 1; k < 9; k++) pane(out, 'granite', G, (w * k) / 9 - 0.15, (w * k) / 9 + 0.15, FLOOR, 4.4, 0.1, DARK);
  }
  const mid = (x0 + x1) / 2,
    line = [-16.3, -10.45, -4.65, 4.65, 10.45, 16.3].map((v) => mid + v);
  const col = (x, z, a = 0.6, b = 0.42) => {
    const F = facade([x - a, z], [1, 0]);
    fbox(out, 'granite', F, 0, 2 * a, FLOOR, LOW, -b, b, DARK);
  };
  for (const x of line) col(x, z1 - 1.9);
  if (d > 0) for (const z of [10.6, 3.4, -4, -11.4, -18.6]) col(line[5], z, 0.42, 0.6);
  if (d < 1) return;
  // White beams between the columns, just behind them.
  const E = facade([x0 + 0.4, z1 - 2.4], [1, 0]);
  fbox(out, 'plaster', E, 0, WIDTH - 1.2, 4.3, LOW - 0.02, -0.3, 0, WHITE, { bottom: true });
  const S = facade([x1 - 1.7, z1 - 2.4], [0, -1]);
  fbox(out, 'plaster', S, 0, 37, 4.3, LOW - 0.02, -0.3, 0, WHITE, { bottom: true });
  // Beams running back under the box, two to a bay.
  if (d > 1)
    for (let i = 0; i + 1 < line.length; i++)
      for (const t of i === 2 ? [0.25, 0.5, 0.75] : [0.33, 0.67]) {
        const F = facade([line[i] + (line[i + 1] - line[i]) * t - 0.13, z1 - 0.05], [1, 0]);
        fbox(out, 'plaster', F, 0, 0.26, LOW - 0.22, LOW - 0.02, -6.1, -0.7, WHITE, { bottom: true });
      }
  // Steps in the middle of the front, white parapets beside them.
  const n = d > 2 ? 6 : 1,
    [a, b] = [mid - 5.6, mid + 5.6],
    P = facade([a, z1 - 0.2], [1, 0]);
  if (n === 1) quad4(out, 'granite', P.P(0, 0, 2), P.P(b - a, 0, 2), P.P(b - a, FLOOR, 0), P.P(0, FLOOR, 0), PAVING);
  else for (let i = 0; i < n; i++) fbox(out, 'granite', P, 0, b - a, i ? (FLOOR * i) / n : GROUND, (FLOOR * (i + 1)) / n, 0, 2 - (2 * i) / n, i % 2 ? PAVING : rgb('a39c91'));
  if (d < 2) return;
  for (const [u0, u1] of [[0, a - x0], [b - x0, WIDTH - 0.3]]) {
    const W = facade([x0, z1 - 0.2], [1, 0]);
    fbox(out, 'plaster', W, u0, u1, FLOOR, FLOOR + 0.85, -0.2, 0, WHITE);
  }
  for (const u of [0, b - a]) fbox(out, 'plaster', P, u - 0.12, u + 0.12, GROUND, 0.95, 0, 2.1, WHITE);
}

const area = (p) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);

/** Emblem, name and banner. */
function signs(out, d) {
  // The banner of peace on the north-east side.
  const [s0, s1] = [0.95, 7.9];
  pane(out, 'paint', SIDE, s0, s1, 5.42, TOP - 0.05, 0.05, PINK);
  if (d < 1) return;
  const u = (t) => WIDTH - t,
    n = [0, 8, 16, 24][d],
    disc = (r, D, color, from = 0, to = n) => {
      for (let i = from; i < to; i++) {
        const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
        tri(out, 'paint', FRONT.P(u(5.1), 11.7, D), FRONT.P(u(5.1) + r * Math.cos(a), 11.7 + r * Math.sin(a), D), FRONT.P(u(5.1) + r * Math.cos(b), 11.7 + r * Math.sin(b), D), color);
      }
    };
  disc(1.45, 0.06, WHITE);
  if (d > 1) {
    disc(1.16, 0.08, rgb('bcd7e8'));
    // Three falling bombs, pale blue with darker fins, the middle one standing over the rim; a white dove.
    const c = u(5.1),
      shape = (points, D, color) => {
        for (let i = 1; i + 1 < points.length; i++) tri(out, 'paint', ...[points[0], points[i], points[i + 1]].map(([x, y]) => FRONT.P(c + x, 11.7 + y, D)), color);
      };
    for (const [x, y, Y] of [[-0.62, -0.85, 0.5], [0, -1, 0.95], [0.62, -0.85, 0.5]]) {
      shape([[x - 0.27, y + 0.35], [x - 0.13, y], [x + 0.13, y], [x + 0.27, y + 0.35], [x + 0.27, Y], [x - 0.27, Y]], 0.09, rgb('8db4d6'));
      shape([[x - 0.3, Y - 0.1], [x + 0.3, Y - 0.1], [x + 0.3, Y + 0.55], [x, Y + 0.3], [x - 0.3, Y + 0.55]], 0.1, rgb('7f93b0'));
      shape([[x - 0.1, Y + 0.2], [x + 0.1, Y + 0.2], [x, Y + 0.68]], 0.11, rgb('7f93b0'));
    }
    for (const p of [
      [[-0.32, -0.42], [0, -0.62], [0.32, -0.42], [0.28, 0], [0, 0.22], [-0.26, 0]],
      [[-0.2, -0.35], [-0.2, 0.02], [-0.98, 0.42], [-0.9, -0.05], [-0.6, -0.3]],
      [[0.2, -0.35], [0.75, -0.2], [1.05, 0.35], [1.1, 0.95], [0.18, 0.05]],
      [[-0.16, 0.05], [0.12, 0.1], [0.08, 0.42], [-0.1, 0.45], [-0.26, 0.3]],
      [[-0.2, -0.45], [0.2, -0.45], [0.26, -0.85], [-0.26, -0.85]].reverse(),
    ])
      shape(area(p) < 0 ? [...p].reverse() : p, 0.13, WHITE);
  }
  const text = (F, s, a, b, y, Y, color, D) => {
    if (d < 2) return;
    letters((p) => {
      const front = p.map(([q, h]) => F.P(q, h, D));
      for (let i = 1; i + 1 < p.length; i++) tri(out, 'paint', front[0], front[i], front[i + 1], color);
      if (d < 3 || D < 0.1) return;
      // Sides of a letter that stands off the wall.
      p.forEach(([q, h], i) => {
        const j = (i + 1) % p.length;
        quad4(out, 'paint', F.P(q, h, 0.02), F.P(...p[j], 0.02), front[j], front[i], color);
      });
    }, s, a, b, y, Y, d === 2);
  };
  text(FRONT, 'BẢO TÀNG CHỨNG TÍCH CHIẾN TRANH', u(16.9), u(1.5), 8.1, 8.78, GILT, 0.12);
  text(FRONT, 'WAR REMNANTS MUSEUM', u(14.5), u(4.2), 7.02, 7.52, GILT, 0.12);
  if (d < 2) return;
  // The star and the words of the banner.
  const c = [(s0 + s1) / 2 + 0.25, 13.55],
    star = Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 0.55 : 1.4;
      return SIDE.P(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), 0.08);
    });
  star.forEach((p, i) => tri(out, 'paint', SIDE.P(...c, 0.08), p, star[(i + 1) % 10], WHITE));
  if (d < 3) return;
  const words = [['HÒA BÌNH', 'PEACE'], ['ĐOÀN KẾT', 'SOLIDARITY'], ['HỮU NGHỊ', 'FRIENDSHIP'], ['HỢP TÁC', 'COOPERATION'], ['PHÁT TRIỂN', 'DEVELOPMENT']];
  words.forEach(([a, b], i) => {
    const y = 10.7 - i * 1.05;
    text(SIDE, a, s0 + 0.5, s0 + 0.5 + a.length * 0.29, y, y + 0.42, WHITE, 0.08);
    text(SIDE, b, s1 - 0.4 - b.length * 0.25, s1 - 0.4, y - 0.56, y - 0.18, WHITE, 0.08);
  });
}

// ---------------------------------------------------------------------------------- the fighter in the court

const CAMO = [rgb('6f7a3e'), rgb('454b36'), rgb('a58a63'), rgb('5b6838')];
const patch = (i, j) => CAMO[(i * 7 + j * 3 + ((i * j) % 5)) % 4];

/** Body of revolution along the nose direction: stations [along, centre height, half width, half height]. */
function fuselage(out, F, stations, n, color) {
  const ring = ([u, y, w, h]) => Array.from({ length: n }, (_, k) => F.P(u, y + h * Math.sin((k * 2 * Math.PI) / n), w * Math.cos((k * 2 * Math.PI) / n)));
  const all = stations.map(ring);
  for (let i = 1; i < all.length; i++)
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n,
        [a, b, c, e] = [all[i - 1][k], all[i][k], all[i][j], all[i - 1][j]];
      tri(out, 'paint', a, b, c, color(i, k));
      tri(out, 'paint', a, c, e, color(i, k));
    }
  for (const [r, s, flip] of [[all[0], stations[0], false], [all.at(-1), stations.at(-1), true]])
    for (let k = 0; k < n; k++) {
      const t = [F.P(s[0], s[1], 0), r[k], r[(k + 1) % n]];
      tri(out, 'paint', ...(flip ? t.reverse() : t), SHADOW);
    }
}
/** A thin tapered plate given by its outline in the frame, `lift` moving its underside down. */
function plate(out, points, lift, color, under = color) {
  const low = points.map((p) => p.map((v, i) => v - lift[i]));
  for (let i = 1; i + 1 < points.length; i++) {
    tri(out, 'paint', points[0], points[i], points[i + 1], color(i, 1));
    tri(out, 'paint', low[0], low[i + 1], low[i], under(i, 2));
  }
  points.forEach((p, i) => {
    const j = (i + 1) % points.length;
    tri(out, 'paint', low[i], low[j], points[j], color(1, 1));
    tri(out, 'paint', low[i], points[j], p, color(1, 1));
  });
}
/** Wings and tailplanes: root and tip chords as [back, front] along the nose direction. */
function surfacesOf(out, F, { root, tip, span, y, dihedral = 0, half = 0 }, color, under) {
  for (const s of [1, -1]) {
    const p = [F.P(root[0], y, s * half), F.P(root[1], y, s * half), F.P(tip[1], y + dihedral, s * span), F.P(tip[0], y + dihedral, s * span)];
    plate(out, s > 0 ? p.reverse() : p, [0, 0.12, 0], color, under);
  }
}
const fin = (out, F, p, color) => {
  // A quad standing in the plane of symmetry, 0.14 m thick.
  const [a, b] = [0.07, -0.07].map((v) => p.map(([u, y]) => F.P(u, y, v)));
  for (let i = 1; i + 1 < p.length; i++) {
    tri(out, 'paint', a[0], a[i], a[i + 1], color(i, 3));
    tri(out, 'paint', b[0], b[i + 1], b[i], color(i, 3));
  }
  p.forEach((_, i) => {
    const j = (i + 1) % p.length;
    quad4(out, 'paint', b[i], b[j], a[j], a[i], color(i, 1));
  });
};
const legs = (out, F, list) => {
  for (const [u, v, y] of list) {
    fbox(out, 'paint', F, u - 0.08, u + 0.08, 0.2, y, v - 0.08, v + 0.08, rgb('8b8d8a'));
    fbox(out, 'granite', F, u - 0.55, u + 0.55, GROUND, 0.22, v - 0.4, v + 0.4, rgb('5b6163'));
    fbox(out, 'paint', F, u - 0.3, u + 0.3, 0.22, 0.75, v - 0.1, v + 0.1, SHADOW, { bottom: true });
  }
};
const pale = () => rgb('b9b6a8');

function fighter(out, d) {
  if (d < 1) return;
  const n = [0, 4, 6, 10][d],
    glass = rgb('8fa4a8');
  // The F-5 fighter stands left of the way from the gate to the steps, its nose to the gate.
  const A = facade([-8.6, 33.4], [0.364, 0.931]);
  fuselage(out, A, d > 1 ? [[0, 1.75, 0.8, 0.45], [1.6, 1.75, 0.95, 0.6], [5.5, 1.75, 0.95, 0.68], [8.2, 1.8, 0.72, 0.72], [10.6, 1.8, 0.5, 0.62], [12.6, 1.72, 0.28, 0.32], [14.2, 1.66, 0.04, 0.04]] : [[0, 1.75, 0.85, 0.55], [8, 1.78, 0.75, 0.7], [14.2, 1.66, 0.05, 0.05]], n, patch);
  surfacesOf(out, A, { root: [3.6, 7.6], tip: [3.7, 5], span: 4.05, y: 1.45, half: 0.8 }, patch, pale);
  surfacesOf(out, A, { root: [0.2, 2.1], tip: [-0.2, 0.7], span: 2.15, y: 1.3, half: 0.7 }, patch, pale);
  fin(out, A, [[0.5, 2.3], [3.8, 2.3], [1.5, 4.07], [0.3, 4.07]], patch);
  if (d > 1) {
    fuselage(out, A, [[8.3, 2.45, 0.2, 0.05], [9.3, 2.5, 0.34, 0.32], [10.4, 2.32, 0.3, 0.3], [11.2, 2.15, 0.1, 0.08]], n, () => glass);
    // Air intakes along the sides and the two exhausts.
    for (const s of [1, -1]) {
      const at = (v) => {
        const o = A.P(0, 0, s * v);
        return facade([o[0], o[2]], [0.364, 0.931]);
      };
      fuselage(out, at(0.78), [[1.4, 1.75, 0.2, 0.42], [5, 1.72, 0.34, 0.46], [7.9, 1.75, 0.3, 0.42], [8.6, 1.78, 0.26, 0.4]], n, patch);
      fuselage(out, at(0.42), [[-0.75, 1.74, 0.27, 0.27], [0.4, 1.75, 0.34, 0.34]], d > 2 ? 12 : 8, () => rgb('55534e'));
    }
    if (d > 2)
      for (const s of [1, -1]) {
        // White star in a blue disc with its bars on the top of each wing.
        const c = A.P(4.9, 1.47, s * 2.7),
          q = (u, v) => [c[0] + 0.364 * u - 0.931 * v, 1.475, c[2] + 0.931 * u + 0.364 * v],
          turn = (r, k, m) => q(r * Math.cos((2 * Math.PI * k) / m), r * Math.sin((2 * Math.PI * k) / m));
        for (let k = 0; k < 10; k++) tri(out, 'paint', q(0, 0), turn(0.4, k + 1, 10), turn(0.4, k, 10), rgb('35466b'));
        for (let k = 0; k < 10; k++) {
          const [a, b] = [turn(k % 2 ? 0.15 : 0.38, k, 10), turn(k % 2 ? 0.38 : 0.15, k + 1, 10)].map(([x, y, z]) => [x, y + 0.02, z]);
          const o = q(0, 0);
          tri(out, 'paint', [o[0], o[1] + 0.02, o[2]], b, a, WHITE);
        }
      }
    legs(out, A, [[10.6, 0, 1.4], [4.9, 1.6, 1.4], [4.9, -1.6, 1.4]]);
  }
}

function draw(out, d) {
  shell(out, d);
  ground(out, d);
  signs(out, d);
  fighter(out, d);
}

const over = ['granite', 'plaster', 'cladding', 'roof', 'glass', 'paint'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 990 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3900 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15800 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 60000 }), { over });
