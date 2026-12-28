/**
 * Marina City, Chicago (Bertrand Goldberg, 1959-1967).
 *
 * Two round towers of sixteen wedges on the north bank of the Chicago River: a parking ramp of flared
 * columns, an open laundry floor, then forty floors of apartments whose balconies swell out like petals.
 * With them stand the saddle-roofed theatre, the slab of the former office building (now a hotel) and the
 * podium over the marina.
 *
 * Frame: +X east, +Z south (the river). Y = 0 is the lower level, 177.0 m above sea level (NAVD88); the
 * plaza lies 9.6 m above it. Plan from OpenStreetMap; heights from USGS lidar (2017).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const CONCRETE = rgb('cfc6b3'),
  UNDER = rgb('a79d8c'),
  CORE = rgb('d3ccbd'),
  FLUTED = rgb('958c7d'),
  RAMPED = rgb('857d70');
const DARK = rgb('57534f'),
  SHADOW = rgb('3a3734'),
  PANE = rgb('56636b'),
  SHADED = rgb('968e7e'),
  CURTAIN = rgb('b3a48c');
const LEAD = rgb('7d8287'),
  LEADWALL = rgb('6b7076'),
  DECK = rgb('b1aba0'),
  GRAVEL = rgb('a39d93'),
  FLOOR = rgb('77726b'),
  GREEN = rgb('6f7f55'),
  TENT = rgb('ecebe6'),
  STONE = rgb('bdb4a2');
const CARS = ['b9bcc0', '8f1f24', 'e4e4e2', '2f3338', '3c4f6e', '77797c', '5b2b28', 'c9c4b8'].map((c) => rgb(c));

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

// Storeys: the plaza, the first flared floor of the ramp, its top deck, the first apartment floor, the roof, the core's top.
const FOOT = -3,
  PLAZA = 9.6,
  RAMP = 17.2,
  TOP = 52.5,
  FIRST = 59.4,
  ROOF = 165.2,
  HEAD = 180.5;
const FLOORS = 40,
  DECKS = 15;
/** Where the petals meet, the chord behind a balcony and a balcony's tip, from the tower's axis; the ramp's rim. */
const CUSP = 17.4,
  CHORD = CUSP * Math.cos(Math.PI / 16),
  TIP = 20.2,
  RIM = 19.9;
const TOWERS = [[-30.1, 4.2], [23.9, -23.8]];
const TURN = Math.PI * 2;

/** A point at radius r and angle a round a tower's axis. */
const at = ([x, z], r, a, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

/** The outline of the sixteen petals, n steps to each, as [radius, angle]. */
function petals(n) {
  const half = CUSP * Math.sin(Math.PI / 16);
  const list = [];
  for (let k = 0; k < 16; k++)
    for (let i = 0; i < n; i++) {
      const f = (Math.PI * i) / n,
        w = -half * Math.cos(f),
        d = CHORD + (TIP - CHORD) * Math.sin(f);
      list.push([Math.hypot(w, d), (k * TURN) / 16 + Math.atan2(w, d)]);
    }
  return list;
}
const circle = (r, n, turn = 0) => Array.from({ length: n }, (_, i) => [r, (i / n) * TURN + turn]);

/** The wall standing on an outline. */
function wall(out, slot, c, ring, y, Y, color, grow = 0) {
  for (let i = 0; i < ring.length; i++) {
    const [r, a] = ring[i],
      [q, b] = i + 1 < ring.length ? ring[i + 1] : [ring[0][0], ring[0][1] + TURN];
    quad4(out, slot, at(c, q + grow, b, y), at(c, r + grow, a, y), at(c, r + grow, a, Y), at(c, q + grow, b, Y), color);
  }
}

/** A round slab: its rim, and its upper and under sides between the rim and a smaller circle. */
function slab(out, c, r, inner, n, y, thick, color, { top = 'concrete', under = UNDER, topColor = color } = {}) {
  wall(out, 'concrete', c, circle(r, n), y - thick, y, color);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TURN,
      b = ((i + 1) / n) * TURN;
    quad4(out, top, at(c, r, b, y), at(c, r, a, y), at(c, inner, a, y), at(c, inner, b, y), topColor);
    quad4(out, 'concrete', at(c, r, a, y - thick), at(c, r, b, y - thick), at(c, inner, b, y - thick), at(c, inner, a, y - thick), under);
  }
}

/** A lid over an outline that every point of it can see the middle of. */
function lid(out, slot, c, ring, y, color) {
  const mid = [c[0], y, c[1]];
  for (let i = 0; i < ring.length; i++) {
    const [r, a] = ring[i],
      [q, b] = ring[(i + 1) % ring.length];
    tri(out, slot, mid, at(c, q, b, y), at(c, r, a, y), color);
  }
}

/** One storey of the balconies: sixteen scalloped slabs in front of the glass. */
function balconies(out, c, n, y, thick) {
  const ring = petals(n);
  wall(out, 'concrete', c, ring, y - thick, y, CONCRETE);
  for (let k = 0; k < 16; k++) {
    const rim = Array.from({ length: n + 1 }, (_, i) => ring[(k * n + i) % ring.length]);
    fan(out, 'concrete', rim.map(([r, a]) => at(c, r, a, y)).reverse(), CONCRETE);
    fan(out, 'concrete', rim.map(([r, a]) => at(c, r, a, y - thick)), UNDER);
  }
}

/** A repeatable scatter: 0..1 for any two whole numbers. */
const chance = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** A flared column of the ramp, standing on one floor and spreading out under the next. */
function flared(out, c, a, y, Y) {
  const F = facade([c[0] + 19.35 * Math.cos(a), c[1] + 19.35 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
  const h = Y - y;
  const rungs = [[0, 0.42], [0.48, 0.27], [0.8, 0.62], [1, 1.75]];
  for (let i = 0; i + 1 < rungs.length; i++) {
    const [t, w] = rungs[i],
      [T, W] = rungs[i + 1];
    const y0 = y + h * t,
      y1 = y + h * T;
    quad4(out, 'concrete', F.P(-w, y0, 0), F.P(w, y0, 0), F.P(W, y1, 0), F.P(-W, y1, 0), CONCRETE);
    quad4(out, 'concrete', F.P(w, y0, 0), F.P(w, y0, -0.5), F.P(W, y1, -0.5), F.P(W, y1, 0), CONCRETE);
    quad4(out, 'concrete', F.P(-w, y0, -0.5), F.P(-w, y0, 0), F.P(-W, y1, 0), F.P(-W, y1, -0.5), CONCRETE);
  }
}

/** A car backed up to the ramp's edge. */
function car(out, c, a, y, color) {
  const F = facade([c[0], c[1]], [Math.sin(a), -Math.cos(a)]);
  fbox(out, 'glass', F, -0.85, 0.85, y + 0.25, y + 0.85, 14.6, 18.6, color);
  fbox(out, 'glass', F, -0.7, 0.7, y + 0.85, y + 1.35, 15.4, 18.1, DARK);
}

function tower(out, c, detail, which) {
  const n = [2, 2, 3, 6][detail];
  const ring = petals(n);
  const storey = (ROOF - FIRST) / FLOORS,
    level = (TOP - RAMP) / DECKS;
  // The core's drum on the roof.
  lathe(out, 'concrete', c, [[ROOF - 0.1, 5.9, 5.9], [HEAD - 1.8, 5.9, 5.9], [HEAD - 1.8, 3.2, 3.2], [HEAD, 3.2, 3.2]], [6, 8, 16, 24][detail], CORE);
  lid(out, 'deck', c, ring, ROOF, GRAVEL);

  if (detail === 0) {
    wall(out, 'concrete', c, ring, FIRST, ROOF, FLUTED);
    wall(out, 'glass', c, circle(15.5, 8), TOP, FIRST, SHADOW);
    wall(out, 'concrete', c, circle(RIM, 12), PLAZA, TOP, RAMPED);
    return lid(out, 'deck', c, circle(RIM, 12), TOP, DECK);
  }
  if (detail < 3) {
    // From afar the balconies are bands on a fluted shaft, in pairs of floors from farther off.
    const step = detail === 1 ? 2 : 1,
      tall = detail === 1 ? 1.35 : 0.72;
    wall(out, 'glass', c, ring, FIRST - 0.4, ROOF, SHADED);
    for (let k = 0; k <= FLOORS; k += step) wall(out, 'concrete', c, ring, Math.max(FIRST - 0.4, FIRST + k * storey - tall), FIRST + k * storey, CONCRETE, 0.07);
    fanUnder(out, c, ring, FIRST - 0.4);
    const m = detail === 1 ? 12 : 24;
    wall(out, 'glass', c, circle(19.4, m), PLAZA, TOP, rgb('625c53'));
    for (let k = 0; k <= DECKS; k += step) wall(out, 'concrete', c, circle(19.48, m), RAMP + k * level - (detail === 1 ? 1.1 : 0.55), RAMP + k * level, CONCRETE);
    lid(out, 'concrete', c, circle(19.48, m), TOP, DECK);
    if (detail === 2)
      for (let k = 0; k < 16; k++) {
        const a = ((k + 0.5) / 16) * TURN;
        const F = facade([c[0], c[1]], [Math.sin(a), -Math.cos(a)]);
        flat(out, 'concrete', F, -0.4, 0.4, PLAZA, TOP, 19.55, CONCRETE);
      }
  } else {
    for (let k = 0; k <= FLOORS; k++) balconies(out, c, n, FIRST + k * storey, 0.38);
    wall(out, 'glass', c, circle(CUSP, 16, TURN / 32), FIRST - 0.38, ROOF - 0.1, DARK);
    // Curtains and blinds behind some of the windows.
    for (let k = 0; k < FLOORS; k++)
      for (let i = 0; i < 16; i++) {
        const q = chance(k + which * 50, i);
        if (q > 0.42) continue;
        const a = (i / 16) * TURN;
        const F = facade([c[0], c[1]], [Math.sin(a), -Math.cos(a)]);
        const u = q < 0.2 ? -3 : -0.2;
        flat(out, 'glass', F, u, u + 1.4 + q * 4, FIRST + k * storey + 0.1, FIRST + (k + 1) * storey - 0.5, CHORD + 0.06, q % 0.1 < 0.05 ? CURTAIN : PANE);
      }
    // The ramp: a round deck to each storey, columns that flare out under the next, and the cars.
    for (let k = 0; k <= DECKS; k++) {
      const y = RAMP + k * level;
      slab(out, c, RIM, 12.9, 32, y, 0.32, CONCRETE, { topColor: k === DECKS ? DECK : FLOOR, under: rgb('7d766b') });
      if (k === DECKS) break;
      for (let i = 0; i < 16; i++) {
        flared(out, c, ((i + 0.5) / 16) * TURN, y, y + level - 0.32);
        if (k < 11) for (const s of [-1, 1]) if (chance(k * 3 + which * 91, i * 2 + s) < 0.3) car(out, c, ((i + s * 0.21) / 16) * TURN, y, CARS[Math.floor(chance(i + 7, k * 2 + s + which) * 8)]);
      }
    }
    wall(out, 'glass', c, circle(13, 16), PLAZA, TOP + 0.1, SHADOW);
  }
  // The open floor under the apartments: round columns' stubs, the laundry behind glass, a white drum.
  const m = [0, 8, 16, 32][detail];
  wall(out, 'concrete', c, circle(12.6, m), TOP - 0.1, 55.6, CORE);
  if (detail > 1) slab(out, c, 16.6, 10, m, 56.4, 0.4, CONCRETE);
  wall(out, 'glass', c, circle(15.8, m), 56.3, FIRST - 0.3, PANE);
  if (detail < 3) wall(out, 'glass', c, circle(11.5, m), 55.6, 56.4, SHADOW);
  else wall(out, 'glass', c, circle(9.9, 16), 55.5, 56.1, SHADOW);
  if (detail > 1)
    for (let k = 0; k < 16; k++) {
      const a = ((k + 0.5) / 16) * TURN;
      const F = facade([c[0], c[1]], [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'concrete', F, -0.4, 0.4, TOP - 0.05, FIRST - 0.3, 16.4, 17.3, CONCRETE);
      if (detail < 3) continue;
      fbox(out, 'concrete', F, -0.42, 0.42, PLAZA - 0.05, RAMP - 0.3, 17.4, 18.4, CONCRETE);
    }
  if (detail === 3) {
    for (const y of [12.4, 14.85]) slab(out, c, 18.7, 12.9, 32, y, 0.3, CONCRETE, { topColor: DECK });
    wall(out, 'glass', c, circle(16.2, 32), PLAZA, 12.15, PANE);
  }
}

/** The underside of the first apartment floor. */
function fanUnder(out, c, ring, y) {
  const mid = [c[0], y, c[1]];
  for (let i = 0; i < ring.length; i++) {
    const [r, a] = ring[i],
      [q, b] = ring[(i + 1) % ring.length];
    tri(out, 'concrete', mid, at(c, r, a, y), at(c, q, b, y), UNDER);
  }
}

/** The theatre: a vault in lead that climbs to the west between two arched ends. */
function theatre(out, detail) {
  // x, eaves, ridge, half width; read off the lidar.
  const all = [[-53.6, 27.4, 37.8, 13.6], [-46, 24.4, 35.3, 14.2], [-38, 22.2, 33.1, 14.3], [-28, 19.8, 30.7, 14.3], [-18, 18.2, 28.5, 14], [-8, 17, 26.6, 13.7], [-1.6, 16.4, 25.6, 12.4]];
  const ribs = detail > 1 ? all : [all[0], all[3], all[6]];
  const n = [4, 6, 8, 14][detail];
  const z = -30.2;
  const arc = ([x, lo, hi, w], i) => {
    const f = (Math.PI * i) / n;
    return [x, lo + (hi - lo) * Math.pow(Math.sin(f), 0.75), z - w * Math.cos(f)];
  };
  for (let j = 0; j + 1 < ribs.length; j++) {
    const a = ribs[j],
      b = ribs[j + 1];
    for (let i = 0; i < n; i++) {
      const p = [arc(a, i), arc(a, i + 1), arc(b, i + 1), arc(b, i)];
      tri(out, 'lead', p[0], p[1], p[2], LEAD);
      tri(out, 'lead', p[0], p[2], p[3], LEAD);
    }
    for (const s of [-1, 1]) {
      const g = [[b[0], FOOT, z + s * b[3]], [a[0], FOOT, z + s * a[3]], [a[0], a[1], z + s * a[3]], [b[0], b[1], z + s * b[3]]];
      if (s > 0) g.reverse();
      tri(out, 'lead', g[0], g[1], g[2], LEADWALL);
      tri(out, 'lead', g[0], g[2], g[3], LEADWALL);
    }
  }
  for (const [e, s] of [[ribs[0], -1], [ribs.at(-1), 1]]) {
    const rim = Array.from({ length: n + 1 }, (_, i) => arc(e, i));
    const face = [[e[0], FOOT, z - e[3]], ...rim, [e[0], FOOT, z + e[3]]];
    fan(out, 'lead', s > 0 ? face : face.slice().reverse(), LEADWALL);
    if (detail < 2) continue;
    // The roof's thick lip over the arched end.
    for (let i = 0; i < n; i++) {
      const p = rim[i],
        q = rim[i + 1];
      const lip = [[p[0] + s * 0.5, p[1], p[2]], [q[0] + s * 0.5, q[1], q[2]], [q[0] + s * 0.5, q[1] - 0.8, q[2] * 0.985 + z * 0.015], [p[0] + s * 0.5, p[1] - 0.8, p[2] * 0.985 + z * 0.015]];
      const flip = (l) => (s > 0 ? l : l.slice().reverse());
      fan(out, 'lead', flip(lip.slice().reverse()).slice().reverse(), LEAD);
      tri(out, 'lead', ...flip([p, q, lip[1]]), LEAD);
      tri(out, 'lead', ...flip([p, lip[1], lip[0]]), LEAD);
      tri(out, 'lead', ...flip([lip[3], lip[2], [q[0], lip[2][1], lip[2][2]]]), LEADWALL);
      tri(out, 'lead', ...flip([lip[3], [q[0], lip[2][1], lip[2][2]], [p[0], lip[3][1], lip[3][2]]]), LEADWALL);
    }
  }
}

const SOUTH = facade([0, 0], [1, 0]),
  NORTH = facade([0, 0], [-1, 0]),
  EAST = facade([0, 0], [0, -1]),
  WEST = facade([0, 0], [0, 1]);

/** The office slab, a hotel since 1998, and the low block behind it. */
function hotel(out, detail) {
  const X0 = -56.4,
    X1 = 41.4,
    Z0 = -74,
    Z1 = -53.4,
    Y = 63.7;
  abox(out, 'concrete', [X0, FOOT, -99.6], [X1, 22.4, Z0], STONE, { bottom: false });
  if (detail) for (const [y, Y2] of [[5, 7.4], [11, 13.4], [16.6, 19]]) {
    flat(out, 'glass', NORTH, -X1 + 3, -X0 - 3, y, Y2, 99.68, DARK);
    for (const [F, d] of [[EAST, X1], [WEST, -X0]]) flat(out, 'glass', F, F === EAST ? 77 : -97, F === EAST ? 97 : -77, y, Y2, d + 0.08, DARK);
  }
  abox(out, detail ? 'glass' : 'concrete', [X0, FOOT, Z0], [X1, Y, Z1], detail ? DARK : FLUTED, { bottom: false });
  abox(out, 'concrete', [-21.5, Y, -70.4], [2, 71.3, -57], STONE, { bottom: false });
  if (!detail) return;
  const sides = [[SOUTH, X0, X1, Z1], [NORTH, -X1, -X0, -Z0], [EAST, -Z1, -Z0, X1], [WEST, Z0, Z1, -X0]];
  for (const [F, a, b, d] of sides) {
    const low = F === NORTH ? 22.4 : PLAZA;
    const n = Math.round((b - a) / [0, 6.1, 3.05, 1.53][detail]),
      w = [0, 1.7, 0.95, 0.5][detail];
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      flat(out, 'concrete', F, Math.max(a, u - w / 2), Math.min(b, u + w / 2), low + 5, Y, d + 0.14, STONE);
    }
    flat(out, 'concrete', F, a, b, low + 4.2, low + 5.3, d + 0.18, STONE);
    flat(out, 'concrete', F, a, b, Y - 1.3, Y + 0.02, d + 0.18, STONE);
    if (detail > 2) for (let y = low + 9.5; y < Y - 3; y += 4.4) flat(out, 'concrete', F, a, b, y, y + 0.5, d + 0.1, UNDER);
  }
  quad4(out, 'deck', [X0, Y + 0.03, Z1], [X1, Y + 0.03, Z1], [X1, Y + 0.03, Z0], [X0, Y + 0.03, Z0], GRAVEL);
}

/** The podium: the marina open to the river below, the restaurant's long window above it, the plaza on top. */
function podium(out, detail) {
  const upper = outwardRing([[-52.5, -53.4], [42.8, -53.4], [42.8, 22.4], [-8, 22.9], [-8, 25.4], [-52.5, 25.9]]);
  const lower = outwardRing([[-52.5, -53.4], [42.8, -53.4], [42.8, 13.5], [-52.5, 13.5]]);
  extrude(out, 'concrete', upper, 5.9, PLAZA, CONCRETE, { topSlot: 'deck', topColor: DECK, bottom: true });
  extrude(out, 'concrete', lower, FOOT, 5.95, UNDER, { top: false });
  const R = [[42.8, 22.4], [-8, 22.9], [-8, 25.4], [-52.5, 25.9]];
  for (const [i, j] of [[3, 2], [1, 0]]) {
    const F = wallFace(R[i], R[j]);
    flat(out, 'glass', F, 0.4, F.length - 0.4, 6.5, 8.9, 0.06, PANE);
    if (detail < 2) continue;
    const n = Math.round(F.length / (detail === 2 ? 4.4 : 2.2));
    for (let k = 1; k < n; k++) flat(out, 'concrete', F, (F.length * k) / n - 0.1, (F.length * k) / n + 0.1, 6.5, 8.9, 0.12, CONCRETE);
    const p = Math.round(F.length / 8.4);
    for (let k = 0; k <= p; k++) {
      const u = 0.8 + ((F.length - 1.6) * k) / p;
      fbox(out, 'concrete', F, u - 0.35, u + 0.35, FOOT, 5.95, -1.2, -0.5, CORE);
      if (detail > 2) fbox(out, 'concrete', F, u - 0.35, u + 0.35, FOOT, 5.95, -7, -6.3, UNDER);
    }
    fbox(out, 'deck', F, 0.3, F.length - 0.3, PLAZA - 0.05, PLAZA + 0.55, -0.9, -0.1, GREEN);
  }
  // Back of the marina: shops and the boat store in shadow.
  flat(out, 'glass', SOUTH, -51.5, 41.8, 0.4, 5, 13.56, SHADOW);
  // Street fronts on Dearborn and State: shop windows above, garage doors below.
  if (detail)
    for (const [F, a, b, d] of [[WEST, -52, 13, 52.5], [EAST, -13, 52, 42.8]]) {
      flat(out, 'glass', F, a + 1, b - 1, 6.4, 8.9, d + 0.08, PANE);
      if (detail < 2) {
        flat(out, 'glass', F, a + 4, b - 4, 0.3, 4.2, d + 0.08, SHADOW);
        continue;
      }
      for (let u = a + 2; u + 5 < b; u += 7) flat(out, 'glass', F, u, u + 5, 0.3, 4.2, d + 0.08, SHADOW);
      if (detail > 2) for (let u = a + 3.5; u < b - 2; u += 2.5) flat(out, 'concrete', F, u - 0.12, u + 0.12, 6.4, 8.9, d + 0.13, CONCRETE);
      course(out, facade([F.normal[0] * d, F.normal[2] === undefined ? F.normal[1] * d : F.normal[2] * d], F.along), a, b, 5.5, 5.95, 0.3, CONCRETE, 'concrete');
    }
  // The steak house on the plaza, its glass lantern, and the terrace's tents.
  abox(out, 'concrete', [2, PLAZA - 0.1, -2.6], [32, 13.2, 12.4], STONE, { bottom: false });
  if (detail) {
    hip(out, 'lead', [1.4, -3.2, 32.6, 13], 13.2, [8, 2.6, 26, 7.2], 14.7, LEADWALL);
    if (detail > 1) hip(out, 'glass', [13, 1.6, 21, 8.2], 14.4, [16.9, 4.9, 17.1, 5], 16.6, PANE, { top: false });
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 5.6;
      if (detail < 2) {
        if (i === 1) hip(out, 'concrete', [2.2, 13.4, 24.6, 19], 12.2, [6, 16, 21, 16.2], 14, TENT, { top: false });
        continue;
      }
      hip(out, 'concrete', [x - 2.7, 13.4, x + 2.7, 19], 12.2, [x - 0.6, 15.6, x + 0.6, 16.8], 13.3, TENT, { top: false });
      hip(out, 'concrete', [x - 0.6, 15.6, x + 0.6, 16.8], 13.3, [x - 0.02, 16.18, x + 0.02, 16.22], 15, TENT, { top: false });
      if (detail > 2) for (const [a, b] of [[-2.6, 13.5], [2.6, 13.5], [-2.6, 18.9], [2.6, 18.9]]) abox(out, 'concrete', [x + a - 0.06, PLAZA, b - 0.06], [x + a + 0.06, 12.25, b + 0.06], TENT, { bottom: false });
    }
    if (detail > 1) for (let u = 3.4; u < 31; u += 3.1) flat(out, 'glass', SOUTH, u, u + 2.2, 10.4, 12.6, 12.48, PANE);
  }
  // The keeper's house of the State Street bridge at the corner.
  abox(out, 'concrete', [39.6, FOOT, 12.6], [45, 12.6, 18], CORE, { bottom: false });
  if (detail > 1) {
    abox(out, 'concrete', [39.3, 11.6, 12.3], [45.3, 12.2, 18.3], CORE);
    lathe(out, 'concrete', [42.3, 15.3], [[12.5, 2.3, 2.3], [14.6, 2.3, 2.3], [14.6, 2.7, 2.7], [15, 2.7, 2.7], [16, 0, 0]], 8, CORE);
    for (const [F, u, d] of [[SOUTH, 42.3, 18], [EAST, -15.3, 45], [NORTH, -42.3, -12.6]]) flat(out, 'glass', F, u - 0.5, u + 0.5, 6.5, 9.5, d + 0.07, DARK);
  }
}

function skyline(out) {
  build(out, 0);
}

function build(out, detail) {
  podium(out, detail);
  theatre(out, detail);
  hotel(out, detail);
  TOWERS.forEach((c, i) => tower(out, c, detail, i));
}

const OVER = ['concrete', 'deck', 'lead', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

