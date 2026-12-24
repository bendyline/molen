/**
 * Marina Bay Sands, Singapore (Safdie Architects, 2010): three 55-storey hotel towers, each two slabs that
 * lean together, touch at half height and part again, and across their tops the SkyPark, a hull 340 m long
 * that runs 65 m past the north tower. The bay side of every tower is a flat curtain wall of glass, the
 * garden side a curved front of planted balconies; between the towers stand the glazed hotel atria.
 *
 * Frame (footprint.json): +Z looks west over Marina Bay, +X runs south, so the free end of the SkyPark is at
 * -X; Y = 0 is the level of Bayfront Avenue. The towers stand on a shallow arc: each has its own frame with
 * its bay front on v = 0, depths counted inwards. Depths and curves were read from cameras fitted to four
 * photographs (see spec.json), plan lengths from the map. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.25 },
  hull: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.35 },
  deck: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const WHITE = rgb('dcd9d1'),
  WHITE_B = rgb('d8d5cd'),
  BAND = rgb('e4e1da'),
  BAND_FAR = rgb('cbc9c2'),
  PIER = rgb('cfccc4'),
  PIER_FAR = rgb('b7b5ae'),
  SOFFIT = rgb('9a9891'),
  REVEAL = rgb('aeaba3'),
  DARK = rgb('2c3a3c'),
  BALCONY = [rgb('33464a'), rgb('2b3a3e'), rgb('3f5557'), rgb('30403f')],
  // The coarse levels have no recesses, whose white side walls and floors cover much of the glass.
  BALCONY_FAR = [rgb('5c6c6e'), rgb('556468'), rgb('657678'), rgb('596866')],
  BALCONY_MID = [rgb('54656a'), rgb('4c5c61'), rgb('5e7072'), rgb('526160')],
  BAY_GLASS = [rgb('587887'), rgb('4e6d7c'), rgb('668896'), rgb('466372')],
  FIN = rgb('8fa9ab'),
  WEDGE = rgb('3b5a6a'),
  WEDGE_BAND = rgb('5a7683'),
  CROWN = rgb('5e8586'),
  ATRIUM = [rgb('3b5a56'), rgb('4a6a64')],
  ROOF = rgb('c9c8c3'),
  HULL = [rgb('9ba0a4'), rgb('a3a8ab'), rgb('949a9e')],
  FASCIA = rgb('a9adb0'),
  RIM_COLOR = rgb('c4c5c3'),
  PAVE = rgb('a89c8b'),
  TIMBER = rgb('8a6a4c'),
  WATER = rgb('3f93a8'),
  RAIL = rgb('a9c4c6'),
  SOLAR = rgb('3b4350'),
  RED = rgb('c23b33'),
  LEAF = [rgb('3f6a30'), rgb('4c7a38'), rgb('355a2b')],
  BLOOM = rgb('7a3f63'),
  TRUNK = rgb('8d7a62');

const DEEP = -2;
const EAST_TOP = 183.5;
const WEST_TOP = 186;
const WAIST = 92;
const pick = (detail, ...values) => values[detail];
const hash = (...n) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ (Math.round(v * 16) + 1013), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const mix = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------------------------- towers

/** Middle of the bay front on the plan, turn in degrees, half the length, depth at the foot, north foot of the bay slab. */
const TOWERS = [
  { x: 112.2, z: 32.3, turn: 9.64, half: 29.2, foot: 50, north: 0 },
  { x: 0, z: 20.3, turn: 0, half: 30.4, foot: 44, north: 0 },
  { x: -98.8, z: 28.4, turn: -9.45, half: 30.2, foot: 37, north: 3 },
].map((t) => {
  const a = (t.turn * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { ...t, P: (u, d, y) => [t.x + u * c + d * s, y, t.z + u * s - d * c] };
});

/** Depth of the garden front behind the bay front at a height: wide foot, narrow waist, wide top. */
const front = (t, y) => {
  const w = 27.5;
  if (y <= WAIST) return w + (t.foot - w) * Math.pow((WAIST - Math.max(0, y)) / WAIST, 1.35);
  return w + (38.5 - w) * Math.pow((Math.min(y, EAST_TOP) - WAIST) / (EAST_TOP - WAIST), 1.4);
};
const eastInner = (t, y) => front(t, y) - 14.4 - 1.1 * Math.min(1, Math.abs(y - WAIST) / 60);
const westInner = (y) => (y <= 100 ? 12.5 : 12.5 + 5 * Math.pow((Math.min(y, WEST_TOP) - 100) / 86, 1.3));
/** Ends of the bay slab: the north end leans out seven metres on the way up. */
const westNorth = (t, y) => -t.half + t.north - (7 + t.north) * (Math.max(0, y) / WEST_TOP);
const westSouth = (t, y) => t.half - 1 + 3 * (Math.max(0, y) / WEST_TOP);

const levels = (y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => y0 + ((y1 - y0) * i) / n);

/** One slab without its long outer face: two ends, the inner face, the top. */
function slab(out, t, ys, uN, uS, dOut, dIn, topColor, glazed = false) {
  for (let i = 0; i < ys.length - 1; i++) {
    const [y, Y] = [ys[i], ys[i + 1]];
    for (const u of [uN, uS])
      quad4(out, 'concrete', t.P(u(y), dOut(y), y), t.P(u(y), dIn(y), y), t.P(u(Y), dIn(Y), Y), t.P(u(Y), dOut(Y), Y), i % 2 ? WHITE_B : WHITE);
    quad4(out, glazed ? 'glass' : 'concrete', t.P(uN(y), dIn(y), y), t.P(uS(y), dIn(y), y), t.P(uS(Y), dIn(Y), Y), t.P(uN(Y), dIn(Y), Y), glazed ? WEDGE : WHITE_B);
  }
  const Y = ys[ys.length - 1];
  quad4(out, 'concrete', t.P(uN(Y), dOut(Y), Y), t.P(uS(Y), dOut(Y), Y), t.P(uS(Y), dIn(Y), Y), t.P(uN(Y), dIn(Y), Y), topColor);
}

/** The garden front: a white parapet at every floor, recessed glass between, piers, planting. */
function balconies(out, t, detail, index) {
  const h = t.half;
  const first = 5;
  const n = pick(detail, 9, 17, 34, 51);
  const H = (EAST_TOP - first) / n;
  const strip = (slot, d, y, D, Y, color, a = -h, b = h) =>
    quad4(out, slot, t.P(a, d, y), t.P(b, d, y), t.P(b, D, Y), t.P(a, D, Y), color);
  strip('glass', front(t, 0) - (detail === 3 ? 2 : 0), DEEP, front(t, first) - (detail === 3 ? 2 : 0), first - 0.35, DARK);
  if (detail < 3) {
    const band = H * 0.36;
    for (let i = 0; i < n; i++) {
      const y = first + i * H;
      const Y = i === n - 1 ? EAST_TOP - band : y + H;
      const y1 = y + (i ? band : 0.5);
      strip('concrete', front(t, y), i ? y : y - 0.35, front(t, y1), y1, BAND_FAR);
      strip('glass', front(t, y1), y1, front(t, Y), Y, (detail < 2 ? BALCONY_FAR : BALCONY_MID)[Math.floor(hash(index, i) * 4)]);
    }
    strip('concrete', front(t, EAST_TOP - band), EAST_TOP - band, front(t, EAST_TOP), EAST_TOP, BAND_FAR);
    if (detail < 1) return;
    const piers = pick(detail, 0, 6, 11);
    const rows = levels(first, EAST_TOP, n);
    for (let k = 0; k < piers; k++) {
      const u = mix(-h + 0.4, h - 0.4, k / (piers - 1));
      for (let i = 0; i < rows.length - 1; i++)
        strip('concrete', front(t, rows[i]) + 0.12, rows[i], front(t, rows[i + 1]) + 0.12, rows[i + 1], PIER_FAR, u - 0.35, u + 0.35);
    }
    return;
  }
  strip('concrete', front(t, first - 0.35) - 2, first - 0.35, front(t, first - 0.35), first - 0.35, SOFFIT);
  const bays = 11;
  const us = [-h, ...Array.from({ length: bays }, (_, k) => mix(-h, h - 3.4, (k + 1) / bays)), h];
  for (let i = 0; i < n; i++) {
    const y = first + i * H;
    const lo = y - 0.35;
    const hi = y + 0.75;
    const next = i === n - 1 ? EAST_TOP - 1.1 : y + H - 0.35;
    const [a, b, c] = [front(t, lo), front(t, hi), front(t, next)];
    strip('concrete', a, lo, b, hi, BAND);
    strip('concrete', b, hi, b - 2, hi, SOFFIT);
    strip('concrete', c - 2, next, c, next, SOFFIT);
    for (let k = 0; k < us.length - 1; k++) {
      strip('glass', b - 2, hi, c - 2, next, BALCONY[Math.floor(hash(index, i, k) * 4)], us[k], us[k + 1]);
      const g = hash(index + 7, i, k);
      if (g < 0.36) {
        const [p, q] = [mix(us[k], us[k + 1], 0.12), mix(us[k], us[k + 1], 0.55 + g)];
        const leaf = g < 0.05 ? BLOOM : LEAF[Math.floor(g * 60) % 3];
        strip('green', b - 0.08, hi - 0.25, b - 0.35, hi + 0.5, leaf, p, q);
        strip('green', b - 0.35, hi + 0.5, b - 0.9, hi, leaf, p, q);
      }
    }
    for (let k = 0; k < us.length; k++) {
      const main = k === 0 || k === us.length - 1 || k % 2 === (i % 9 < 5 ? 1 : 0);
      const w = main ? 0.24 : 0.09;
      const u = Math.max(-h + w, Math.min(h - w, us[k]));
      const s = main ? 0.04 : 1.1;
      strip('concrete', b - s, hi, c - s, next, main ? BAND : PIER, u - w, u + w);
      for (const e of [-w, w])
        quad4(out, 'concrete', t.P(u + e, b - s, hi), t.P(u + e, b - 2, hi), t.P(u + e, c - 2, next), t.P(u + e, c - s, next), REVEAL);
    }
  }
  strip('concrete', front(t, EAST_TOP - 1.1), EAST_TOP - 1.1, front(t, EAST_TOP), EAST_TOP, BAND);
}

/** The bay front: glass in floor-high panes, a rail at every floor and upright fins, two bands of louvres. */
function curtain(out, t, detail, index) {
  const at = (f, y, d) => t.P(mix(westNorth(t, y), westSouth(t, y), f), d, y);
  const pane = (slot, f, F, y, Y, d, color) => quad4(out, slot, at(f, y, d), at(F, y, d), at(F, Y, d), at(f, Y, d), color);
  const n = pick(detail, 4, 13, 26, 53);
  const cols = pick(detail, 1, 4, 8, 14);
  const ys = levels(0, WEST_TOP, n);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < cols; k++) {
      // The panes mirror the sky in upright streaks: tones follow the column more than the floor.
      const tone = hash(index, k, Math.floor((i + k) / 7)) * 3.1 + hash(index, k, i) * 0.9;
      pane('glass', k / cols, (k + 1) / cols, i ? ys[i] : DEEP, ys[i + 1], 0, BAY_GLASS[Math.min(3, Math.floor(tone))]);
    }
  if (detail < 2) return;
  const fins = pick(detail, 0, 0, 9, 25);
  for (let k = 0; k <= fins; k++) {
    const f = k / fins;
    const w = detail === 3 ? 0.0016 : 0.004;
    pane('glass', f - w, f + w, 0, WEST_TOP, -0.45, FIN);
    if (detail === 3)
      for (const s of [-w, w]) quad4(out, 'glass', at(f + s, 0, -0.45), at(f + s, 0, 0), at(f + s, WEST_TOP, 0), at(f + s, WEST_TOP, -0.45), FIN);
  }
  if (detail < 3) return;
  for (let i = 1; i < n; i++) {
    const y = ys[i];
    pane('glass', 0, 1, y - 0.12, y + 0.12, -0.25, FIN);
    for (const e of [-0.12, 0.12]) quad4(out, 'glass', at(0, y + e, -0.25), at(1, y + e, -0.25), at(1, y + e, 0), at(0, y + e, 0), FIN);
  }
  for (const [f, F] of [
    [0.03, 0.22],
    [0.62, 0.9],
  ])
    pane('glass', f, F, 56.2, 57.8, -0.32, DARK);
}

/** The recessed glass that closes the space between the two slabs at either end. */
function wedge(out, t, detail) {
  const n = pick(detail, 6, 10, 18, 52);
  const ys = levels(DEEP, EAST_TOP - 0.2, n);
  for (const u of [-t.half + 5, t.half - 4])
    for (let i = 0; i < n; i++) {
      const [y, Y] = [ys[i], ys[i + 1]];
      const m = detail === 3 ? Y - 0.7 : Y;
      const gap = (v) => [westInner(v), Math.max(westInner(v), eastInner(t, v))];
      const [a, b, c] = [gap(y), gap(m), gap(Y)];
      if (a[1] - a[0] < 0.05 && c[1] - c[0] < 0.05) continue;
      quad4(out, 'glass', t.P(u, a[0] - 0.05, y), t.P(u, a[1] + 0.05, y), t.P(u, b[1] + 0.05, m), t.P(u, b[0] - 0.05, m), WEDGE);
      if (detail === 3) quad4(out, 'glass', t.P(u, b[0] - 0.05, m), t.P(u, b[1] + 0.05, m), t.P(u, c[1] + 0.05, Y), t.P(u, c[0] - 0.05, Y), WEDGE_BAND);
    }
  const [y, w, e] = [EAST_TOP - 0.2, westInner(EAST_TOP), eastInner(t, EAST_TOP)];
  quad4(out, 'concrete', t.P(-t.half + 5, w, y), t.P(t.half - 4, w, y), t.P(t.half - 4, e, y), t.P(-t.half + 5, e, y), WHITE_B);
}

/** The set-back glass storey under the hull and the white props that carry it. */
function crown(out, t, detail) {
  const [u0, u1, d0, d1] = [-t.half - 3, t.half - 2.5, 2.6, 35.6];
  const Y = 191.6;
  const n = pick(detail, 1, 1, 6, 12);
  const m = pick(detail, 1, 1, 4, 8);
  for (const [d, y] of [
    [d0, WEST_TOP - 0.05],
    [d1, EAST_TOP - 0.05],
  ])
    for (let k = 0; k < n; k++) quad4(out, 'glass', t.P(mix(u0, u1, k / n), d, y), t.P(mix(u0, u1, (k + 1) / n), d, y), t.P(mix(u0, u1, (k + 1) / n), d, Y), t.P(mix(u0, u1, k / n), d, Y), k % 2 ? CROWN : WEDGE_BAND);
  for (const u of [u0, u1])
    for (let k = 0; k < m; k++) quad4(out, 'glass', t.P(u, mix(d0, d1, k / m), EAST_TOP - 0.05), t.P(u, mix(d0, d1, (k + 1) / m), EAST_TOP - 0.05), t.P(u, mix(d0, d1, (k + 1) / m), Y), t.P(u, mix(d0, d1, k / m), Y), k % 2 ? CROWN : WEDGE_BAND);
  quad4(out, 'concrete', t.P(u0, d0, Y), t.P(u1, d0, Y), t.P(u1, d1, Y), t.P(u0, d1, Y), WHITE_B);
  // The north end of the crown stands beyond the balcony slab: closed below.
  quad4(out, 'concrete', t.P(u0, westInner(EAST_TOP) - 0.2, EAST_TOP - 0.05), t.P(-t.half + 0.2, westInner(EAST_TOP) - 0.2, EAST_TOP - 0.05), t.P(-t.half + 0.2, d1, EAST_TOP - 0.05), t.P(u0, d1, EAST_TOP - 0.05), WHITE_B);
  if (detail < 2) return;
  const prop = (a, b, w) => beam(out, 'concrete', a, b, w, w, WHITE);
  for (const s of [-1, 1]) {
    const u = s * (t.half - 1.4);
    prop(t.P(u, 37.2, EAST_TOP - 0.4), t.P(u - s * 3.4, 37.4, 193.6), 0.8);
    prop(t.P(u, 37.2, EAST_TOP - 0.4), t.P(u + s * 1.5, 33.5, 191.5), 0.8);
    prop(t.P(s < 0 ? -t.half - 5.4 : t.half + 0.4, 1.4, WEST_TOP - 0.4), t.P(s < 0 ? -t.half - 6.2 : t.half + 1.4, 1.1, 194), 0.9);
  }
  if (detail < 3) return;
  for (const f of [-0.45, 0, 0.45]) {
    prop(t.P(f * 2 * t.half * 0.7, 36.6, EAST_TOP - 0.3), t.P(f * 2 * t.half * 0.7, 37.3, 193.4), 0.7);
    prop(t.P(f * 2 * t.half * 0.7, 1.4, WEST_TOP - 0.3), t.P(f * 2 * t.half * 0.7, 0.9, 194), 0.7);
  }
}

function tower(out, t, detail, index) {
  const n = pick(detail, 6, 9, 16, 26);
  slab(out, t, [DEEP, ...levels(0, EAST_TOP, n)], () => -t.half, () => t.half, (y) => front(t, y), (y) => eastInner(t, y), SOFFIT);
  slab(out, t, [DEEP, ...levels(0, WEST_TOP, pick(detail, 4, 6, 10, 18))], (y) => westNorth(t, y), (y) => westSouth(t, y), () => 0, westInner, SOFFIT, true);
  balconies(out, t, detail, index);
  curtain(out, t, detail, index);
  wedge(out, t, detail);
  crown(out, t, detail);
  if (detail > 1) {
    // Floor bands on the glazed back of the bay slab, where it stands out beyond the garden slab.
    const m = detail === 3 ? 52 : 17;
    for (let i = 1; i < m; i++) {
      const y = (i * WEST_TOP) / m;
      const w = detail === 3 ? 0.35 : 0.8;
      const d = (v) => westInner(v) + 0.09;
      const [a, b] = [westNorth(t, y) + 0.9, -t.half + 5];
      quad4(out, 'glass', t.P(a, d(y - w), y - w), t.P(b, d(y - w), y - w), t.P(b, d(y + w), y + w), t.P(a, d(y + w), y + w), WEDGE_BAND);
    }
  }
  if (detail === 3)
    for (const y of [52, 66]) {
      const d = eastInner(t, y);
      if (d - 12.5 > 1) beam(out, 'concrete', t.P(-t.half + 2.5, 12, y), t.P(-t.half + 2.5, d + 0.5, y), 0.9, 1.1, WHITE);
    }
}

// ------------------------------------------------------------------------------- hotel atria

/** The glazed hall between two towers: a toothed front to the gardens, a flat metal roof. */
function atrium(out, south, north, hs, hn, detail) {
  const teeth = pick(detail, 1, 1, 5, 5);
  const back = (y) => [south.P(-south.half + 1, 2, y), north.P(north.half - 2, 2, y)];
  const line = (hS, hN) => [
    [south.P(-south.half + 0.5, eastInner(south, hS) - 1, hS), hS],
    [north.P(north.half - 0.5, front(north, hN) - 4, hN), hN],
  ];
  const [[a0], [b0]] = line(DEEP, DEEP);
  const [[a1], [b1]] = line(hs, hn);
  const lerp = (a, b, f, shift = 0) => [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f) + shift];
  const rowsN = pick(detail, 1, 1, 3, 11);
  const plan = [];
  for (let k = 0; k < teeth; k++) {
    plan.push([k / teeth, 0]);
    if (teeth > 1) plan.push([(k + 0.86) / teeth, 0 - 3.2]);
  }
  plan.push([1, 0]);
  const at = (p, r) => {
    const [f, shift] = p;
    const low = lerp(a0, b0, f, shift);
    const high = lerp(a1, b1, f, shift);
    return lerp(low, high, r);
  };
  for (let k = 0; k < plan.length - 1; k++)
    for (let i = 0; i < rowsN; i++) quad4(out, 'glass', at(plan[k], i / rowsN), at(plan[k + 1], i / rowsN), at(plan[k + 1], (i + 1) / rowsN), at(plan[k], (i + 1) / rowsN), k % 2 ? ROOF : ATRIUM[i % 2]);
  const [c0, d0] = back(DEEP);
  const [c1, d1] = [south.P(-south.half + 1, 2, hs), north.P(north.half - 2, 2, hn)];
  const cols = pick(detail, 1, 1, 4, 8);
  for (let k = 0; k < cols; k++) quad4(out, 'glass', lerp(c0, d0, k / cols), lerp(c0, d0, (k + 1) / cols), lerp(c1, d1, (k + 1) / cols), lerp(c1, d1, k / cols), ATRIUM[k % 2]);
  for (let k = 0; k < plan.length - 1; k++) quad4(out, 'hull', at(plan[k], 1), at(plan[k + 1], 1), lerp(c1, d1, plan[k + 1][0]), lerp(c1, d1, plan[k][0]), ROOF);
}

// ------------------------------------------------------------------------------- SkyPark

const R = 555;
const TIP = -187.5;
const STERN = 155.5;
const RIM = 199.5;
const FLOOR = 198.5;
/** A point of the SkyPark: metres along its axis (south positive), metres across (bay side positive), height. */
const S = (a, q, y) => {
  const f = a / R;
  return [-4 + R * Math.sin(f) - Math.sin(f) * q, y, 0.5 + R * (1 - Math.cos(f)) + Math.cos(f) * q];
};
const halfWidth = (a) => {
  const d = a - TIP;
  const e = STERN - a;
  let w = 19.3;
  if (d < 56) w *= Math.sqrt(Math.max(0, 1 - Math.pow((56 - d) / 56, 2.1)));
  if (e < 8) w = 11.3 + 8 * Math.sqrt(Math.max(0, 1 - ((8 - e) / 8) ** 2));
  return w;
};
const keel = (a) => {
  const d = Math.max(0, a - TIP);
  const e = STERN - a;
  let k = 12;
  if (d < 70) k = 2.6 + 9.4 * Math.sqrt(1 - ((70 - d) / 70) ** 2);
  if (e < 10) k = 3.5 + 8.5 * Math.sqrt(Math.max(0, 1 - ((10 - e) / 10) ** 2));
  return RIM - k;
};
const stations = (detail) => {
  const mid = pick(detail, 7, 12, 22, 38);
  const list = [];
  for (const d of pick(detail, [0.6, 8, 28], [0.5, 4, 12, 26, 44], [0.4, 2, 5, 10, 18, 28, 40], [0.3, 1.2, 2.8, 5, 8, 12, 17, 23, 30, 38, 47])) list.push(TIP + d);
  const from = TIP + pick(detail, 56, 58, 56, 56);
  for (let i = 0; i <= mid; i++) list.push(mix(from, STERN - 10, i / mid));
  for (const e of pick(detail, [0], [4, 0], [6, 3, 0.7, 0], [7, 4.5, 2.6, 1.2, 0.6, 0])) list.push(STERN - e);
  return list;
};

function hull(out, detail) {
  const list = stations(detail);
  const half = pick(detail, 2, 3, 5, 7);
  const ring = (a) => {
    const w = halfWidth(a);
    const k = keel(a);
    const lip = Math.min(1.9, (RIM - k) * 0.45);
    const pts = [[w, RIM]];
    if (detail) pts.push([w, RIM - lip]);
    for (let i = 1; i < half * 2; i++) {
      const t = (Math.PI * i) / (half * 2);
      pts.push([w * Math.cos(t), RIM - lip - (RIM - lip - k) * Math.pow(Math.sin(t), 0.78)]);
    }
    if (detail) pts.push([-w, RIM - lip]);
    pts.push([-w, RIM]);
    return pts.map(([q, y]) => S(a, q, y));
  };
  const rings = list.map(ring);
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < rings[i].length - 1; k++) {
      const edge = detail && (k === 0 || k === rings[i].length - 2);
      quad4(out, 'hull', rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k], rings[i][k], edge ? FASCIA : HULL[Math.floor(hash(i, k) * 3)]);
    }
  for (const r of [rings[0], rings[rings.length - 1]]) for (let k = 1; k < r.length - 1; k++) tri(out, 'hull', r[0], r[k], r[k + 1], HULL[0]);
  // Rim, its inner face and the deck.
  const lip = pick(detail, 0, 0, 0.7, 0.6);
  for (let i = 0; i < list.length - 1; i++) {
    const [a, b] = [list[i], list[i + 1]];
    const [w, W] = [halfWidth(a), halfWidth(b)];
    if (!lip) {
      quad4(out, 'deck', S(a, -w, RIM), S(a, w, RIM), S(b, W, RIM), S(b, -W, RIM), PAVE);
      continue;
    }
    // The deck's edge stands a rim's width inside the hull, at the ends too.
    const [g, G] = [a, b].map((e) => Math.max(TIP + 1.4, Math.min(STERN - lip, e)));
    const [v, V] = [Math.max(0.05, halfWidth(g) - lip), Math.max(0.05, halfWidth(G) - lip)];
    for (const s of [-1, 1]) {
      const [c, d, h, H] = s > 0 ? [a, b, g, G] : [b, a, G, g];
      const [o, O, n, N] = s > 0 ? [w, W, v, V] : [W, w, V, v];
      if (g < G) quad4(out, 'hull', S(c, s * o, RIM), S(d, s * O, RIM), S(H, s * N, RIM), S(h, s * n, RIM), RIM_COLOR);
      else tri(out, 'hull', S(c, s * o, RIM), S(d, s * O, RIM), S(g, s * v, RIM), RIM_COLOR);
      if (g < G) quad4(out, 'hull', S(h, s * n, RIM), S(H, s * N, RIM), S(H, s * N, FLOOR), S(h, s * n, FLOOR), RIM_COLOR);
    }
    if (g < G) quad4(out, 'deck', S(g, -v, FLOOR), S(g, v, FLOOR), S(G, V, FLOOR), S(G, -V, FLOOR), PAVE);
    if (i === 0) {
      quad4(out, 'hull', S(g, -v, RIM), S(g, v, RIM), S(g, v, FLOOR), S(g, -v, FLOOR), RIM_COLOR);
      quad4(out, 'hull', S(a, -w, RIM), S(a, w, RIM), S(g, v, RIM), S(g, -v, RIM), RIM_COLOR);
    }
    if (i === list.length - 2) {
      quad4(out, 'hull', S(G, V, RIM), S(G, -V, RIM), S(G, -V, FLOOR), S(G, V, FLOOR), RIM_COLOR);
      quad4(out, 'hull', S(G, -V, RIM), S(G, V, RIM), S(b, W, RIM), S(b, -W, RIM), RIM_COLOR);
    }
    // Glass railing round the observation deck and along the garden side.
    if (detail === 3 && i > 0)
      for (const s of [-1, 1]) {
        if (s > 0 && b > -72) continue;
        const [o, O] = [w - 0.2, W - 0.2];
        for (const e of [0, 0.12]) quad4(out, 'glass', S(a, s * (o - e), RIM), S(b, s * (O - e), RIM), S(b, s * (O - e), RIM + 1.2), S(a, s * (o - e), RIM + 1.2), RAIL);
        quad4(out, 'glass', S(a, s * o, RIM + 1.2), S(b, s * O, RIM + 1.2), S(b, s * (O - 0.12), RIM + 1.2), S(a, s * (o - 0.12), RIM + 1.2), RAIL);
      }
  }
}

/** A closed block that follows the curve of the park. */
function block(out, slot, a, A, q, Q, y, Y, color, top = color, steps = 1) {
  for (let i = 0; i < steps; i++) {
    const [b, B] = [mix(a, A, i / steps), mix(a, A, (i + 1) / steps)];
    quad4(out, slot, S(B, q, y), S(b, q, y), S(b, q, Y), S(B, q, Y), color);
    quad4(out, slot, S(b, Q, y), S(B, Q, y), S(B, Q, Y), S(b, Q, Y), color);
    quad4(out, slot, S(b, q, Y), S(b, Q, Y), S(B, Q, Y), S(B, q, Y), top);
    quad4(out, slot, S(b, q, y), S(B, q, y), S(B, Q, y), S(b, Q, y), color);
  }
  quad4(out, slot, S(a, q, y), S(a, Q, y), S(a, Q, Y), S(a, q, Y), color);
  quad4(out, slot, S(A, Q, y), S(A, q, y), S(A, q, Y), S(A, Q, Y), color);
}

/** A thin white canopy with rounded ends. */
function canopy(out, a, A, q, Q, y, detail) {
  const n = pick(detail, 6, 8, 10, 16);
  const ring = (Y, k) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * (i + 0.5)) / n;
      const c = Math.cos(t);
      const s = Math.sin(t);
      const f = Math.pow(Math.abs(c), 0.55) * Math.sign(c);
      const g = Math.pow(Math.abs(s), 0.55) * Math.sign(s);
      return S((a + A) / 2 + (k * f * (A - a)) / 2, (q + Q) / 2 + (k * g * (Q - q)) / 2, Y);
    });
  loft(out, 'hull', [ring(y, 1), ring(y + 0.7, 1), ring(y + 1.1, 0.9)], WHITE);
}

function palm(out, a, q, h, detail, seed) {
  const base = S(a, q, FLOOR - 0.1);
  const top = [base[0] + hash(seed) * 0.8 - 0.4, FLOOR + h, base[2] + hash(seed + 9) * 0.8 - 0.4];
  beam(out, 'green', base, top, 0.34, 0.34, TRUNK);
  const n = detail === 3 ? 8 : 5;
  for (let k = 0; k < n; k++) {
    const t = (2 * Math.PI * (k + hash(seed, k) * 0.6)) / n;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const L = 2.5 + hash(seed, k + 20) * 0.8;
    const at = (r, y, w) => [top[0] + c * r - s * w, top[1] + y, top[2] + s * r + c * w];
    const leaf = LEAF[(k + Math.floor(seed)) % 3];
    const mid = [at(L * 0.55, 0.75, -0.5), at(L * 0.55, 0.75, 0.5)];
    const under = at(L * 0.5, 0.35, 0);
    const root = at(0, 0, 0);
    const end = at(L, -0.9, 0);
    tri(out, 'green', root, mid[0], mid[1], leaf);
    tri(out, 'green', mid[0], end, mid[1], leaf);
    tri(out, 'green', root, mid[1], under, leaf);
    tri(out, 'green', root, under, mid[0], leaf);
    tri(out, 'green', mid[1], end, under, leaf);
    tri(out, 'green', end, mid[0], under, leaf);
  }
}

function bush(out, a, q, r, h, color, n) {
  const c = S(a, q, 0);
  const ring = (y, k) => Array.from({ length: n }, (_, i) => [c[0] + r * k * Math.cos((2 * Math.PI * i) / n), y, c[2] + r * k * Math.sin((2 * Math.PI * i) / n)]);
  loft(out, 'green', [ring(FLOOR - 0.05, 0.8), ring(FLOOR + h * 0.5, 1), ring(FLOOR + h, 0.45)], color);
}

function park(out, detail) {
  const deck = detail < 2 ? RIM - 0.6 : FLOOR - 0.05;
  // Lift and plant houses over the north and south towers.
  block(out, 'concrete', -120, -98, -5.5, 6, deck, 208.4, WHITE, WHITE_B);
  block(out, 'concrete', 100, 121, -5, 6.5, deck, 208.4, WHITE, WHITE_B);
  if (!detail) {
    block(out, 'concrete', -47, 54, -11, 1.5, deck, 203, WHITE_B, WHITE);
    block(out, 'green', -97, -50, -16, 3, deck, 204.5, LEAF[0], LEAF[1]);
    block(out, 'green', 57, 98, -16, 5, deck, 204.5, LEAF[0], LEAF[1]);
    return;
  }
  const steps = pick(detail, 1, 3, 8, 12);
  // Pool along the bay side, flush with the rim, and its timber deck.
  block(out, 'glass', -66, 78, 7, 19.05, deck, RIM + 0.08, WATER, WATER, steps);
  if (detail > 1) block(out, 'deck', -66, 78, 2.4, 7, deck, RIM + 0.12, TIMBER, TIMBER, steps);
  // The long pavilion with its solar roof between the gardens.
  block(out, 'glass', -46, 53, -10, 0.6, deck, 202.2, DARK, DARK, pick(detail, 1, 2, 5, 9));
  block(out, 'concrete', -47, 54, -11, 1.8, 202.2, 202.9, WHITE, WHITE, pick(detail, 1, 2, 5, 9));
  if (detail > 1) for (let k = 0; k < 6; k++) block(out, 'deck', -44 + k * 16.4, -32 + k * 16.4, -8.2, -2.6, 202.85, 203.3, SOLAR, SOLAR);
  // Restaurants: rounded white roofs over glass at both ends.
  block(out, 'glass', -138, -120, -8, 9, deck, 202.4, DARK, DARK, pick(detail, 1, 1, 2, 3));
  canopy(out, -146, -112, -10.5, 11.5, 202.4, detail);
  block(out, 'glass', 121, 147, -9, 10, deck, 202.4, DARK, DARK, pick(detail, 1, 1, 2, 3));
  canopy(out, 108, 152, -12, 13, 202.4, detail);
  if (detail < 2) {
    block(out, 'green', -97, -50, -17, 1.5, deck, 203.8, LEAF[0], LEAF[1]);
    block(out, 'green', 57, 98, -17, 1.5, deck, 203.8, LEAF[0], LEAF[1]);
    return;
  }
  for (let k = 0; k < 9; k++) {
    const [a, q] = [-161 + (k % 5) * 3.6, (k < 5 ? -9.5 : 8.5) + (k % 2) * 2.4];
    const c = S(a, q, 0);
    const ring = (y, r) => Array.from({ length: 6 }, (_, i) => [c[0] + r * Math.cos((Math.PI * i) / 3), y, c[2] + r * Math.sin((Math.PI * i) / 3)]);
    loft(out, 'green', [ring(201.1, 1.9), ring(201.3, 1.9), ring(202, 0.2)], RED);
    if (detail === 3) beam(out, 'hull', S(a, q, FLOOR - 0.05), S(a, q, 201.3), 0.14, 0.14, WHITE);
  }
  // Gardens: beds of shrubs under palms; a row of palms on the pool deck; planters on the east rim.
  const beds = [
    [-97, -49, -17, 1],
    [57, 99, -17, 1],
    [-97, -68, 6, 17],
    [80, 99, 7, 17],
  ];
  const step = pick(detail, 0, 0, 6.6, 4.6);
  let seed = 1;
  for (const [a0, a1, q0, q1] of beds) {
    block(out, 'green', a0, a1, q0, q1, FLOOR - 0.05, FLOOR + 0.35, LEAF[2], LEAF[2], 2);
    for (let a = a0 + 2; a < a1 - 1; a += step)
      for (let q = q0 + 2; q < q1 - 1; q += step) {
        seed++;
        const [x, y] = [a + hash(seed, 1) * 2.4 - 1.2, q + hash(seed, 2) * 2.4 - 1.2];
        const g = hash(seed, 3);
        if (g < 0.46) palm(out, x, y, 5 + hash(seed, 4) * 3.4, detail, seed);
        else bush(out, x, y, 1.6 + g, 2 + g * 2.6, LEAF[seed % 3], detail === 3 ? 6 : 5);
      }
  }
  for (let k = 0; k < pick(detail, 0, 0, 8, 14); k++) palm(out, mix(-60, 74, k / pick(detail, 1, 1, 7, 13)), 5.6, 5.6 + hash(k, 5), detail, 200 + k);
  if (detail === 3)
    for (let k = 0; k < 15; k++) {
      block(out, 'concrete', -44 + k * 6.6, -40.4 + k * 6.6, -16.6, -14.6, FLOOR - 0.05, RIM + 0.5, PAVE, LEAF[k % 3]);
      bush(out, -42.2 + k * 6.6, -15.6, 1.3, 2.2, LEAF[(k + 1) % 3], 5);
    }
}

function build(out, detail) {
  TOWERS.forEach((t, i) => tower(out, t, detail, i));
  atrium(out, TOWERS[0], TOWERS[1], 42, 34, detail);
  atrium(out, TOWERS[1], TOWERS[2], 24, 20, detail);
  hull(out, detail);
  park(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'glass', 'hull', 'deck', 'green'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
