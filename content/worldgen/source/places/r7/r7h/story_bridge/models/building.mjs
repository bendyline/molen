/**
 * Story Bridge, Brisbane (John Bradfield; Evans Deakin and Hornibrook, 1940): a steel cantilever bridge with a main
 * span of 282 m between two peaks, 74 m over the river. Two K-braced trusses stand either side of the road on white
 * concrete portals; the suspended middle has a level top chord and plain diagonals. The lower chord, the footways'
 * fascias and the railings are green, the rest of the steel grey. South of the anchor pier the road comes down over
 * Kangaroo Point on four deep and two shallower spans of deck truss, the last one short over Wharf Street, then on five
 * concrete bays, girders over Baildon Street and a walled bank with a subway for Rotherham Street.
 *
 * Frame: origin at the middle of the main span, +X north to Fortitude Valley, +Z east (downstream, the side seen from
 * New Farm); Y = 0 is sea level. The trusses have 38 panels of 38.5 feet: nodes 0 to 38, the peaks at 7 and 31.
 * Heights follow the published 74 m to the top and 30.4 m clear at midspan; the chord between is scaled from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, lerp, mirrored, plate, post, sheet, solid, stations, steps, sweep } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.05 },
  green: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const STEEL = rgb('a3a09a'),
  STEEL_DARK = rgb('87857f'),
  LACE = rgb('8f8c86'),
  GREEN = rgb('23503c'),
  RAIL = rgb('2b5c46'),
  FLOOR = rgb('b9b5aa'),
  UNDER = rgb('6f6e6a'),
  PIER = rgb('d8d2c3'),
  PIER_SHADE = rgb('c5bfb0'),
  VOID = rgb('6a675f'),
  ASPHALT = rgb('57585a'),
  PATH = rgb('9a9a96'),
  LINE = rgb('e8e7e1'),
  LAMP = rgb('9ea3a3');

const S = -222.5, // south end of the trusses, at the anchor pier
  N = 222.5,
  PANEL = (N - S) / 38,
  END = -772; // where the mapped bridge ends on Kangaroo Point
const node = (i) => S + i * PANEL;
const HALF_HEIGHTS = [0, 7.1, 14.2, 17.5, 21.9, 27.6, 33.9, 41.3, 34.3, 29, 24, 20.4, 17, 14.6, 12.9, 12.2, 12.2, 12.2, 12.2, 12.2];
const height = (i) => HALF_HEIGHTS[i > 19 ? 38 - i : i];
const CHORD = 31.7, // middle of the lower chord
  Z = 9.9; // of the trusses
const ROAD = [
  [END, 24.9], [-700, 24], [-614, 23.3], [-553.5, 23.6], [-500, 25.3], [-440, 27.4], [-300, 32.4], [-250, 34], [S, 34.6], [-140, 34.8], [0, 35], [N, 34.8],
];
/** Height of the road, and the middle of the deck, which swings west on the southern bank. */
const road = (x) => lerp(ROAD, x);
const MID = [[END, -18.3], [-740, -13.7], [-682, -4], [-643, 0.6], [-598, 1.7], [-553.5, 1.2], [-500, 1], [-400, 0.7], [-235, 0.4], [S, 0]];
const mid = (x) => lerp(MID, x);
const HALF = [[END, 14], [-740, 14], [-643, 12.6], [-598, 11.8], [-553.5, 11.2], [-508, 11.2], [-480, 11.5], [-400, 11.8], [-300, 12.1], [-240, 12.6], [S, 13.3], [N, 13.3]];
const half = (x) => lerp(HALF, x);
const at = (x, u, dy = 0) => [x, road(x) + dy, mid(x) + u];

/** The two trusses of the main bridge. */
function truss(out, z, detail) {
  const low = (i) => [node(i), CHORD, z],
    high = (i) => [node(i), CHORD + height(i), z],
    knee = (i) => [node(i), CHORD + height(i) * 0.5, z];
  const far = detail < 2,
    opt = { sides: far ? 2 : 4 },
    thick = [1.25, 1.05, 1, 1][detail];
  const member = (a, b, w, h, color = STEEL, key = 'steel') => beam(out, key, a, b, w, h * thick, color, opt);
  // Chords.
  const marks = detail === 0 ? [0, 2, 5, 7, 10, 13, 16, 22, 25, 28, 31, 33, 36, 38] : Array.from({ length: 39 }, (_, i) => i);
  for (let k = 1; k < marks.length; k++) beam(out, 'steel', high(marks[k - 1]), high(marks[k]), 0.95, 1.65 * thick, STEEL, { sides: detail === 0 ? 2 : 4 });
  const runs = detail === 0 ? [0, 7, 31, 38] : detail === 1 ? [0, 7, 19, 31, 38] : marks;
  for (let k = 1; k < runs.length; k++) beam(out, 'green', low(runs[k - 1]), low(runs[k]), 0.85, 1.65, GREEN, { sides: detail === 0 ? 2 : 4, ends: k === 1 || k === runs.length - 1 });
  for (let i = 1; i < 38; i++) {
    const m = i > 19 ? 38 - i : i,
      peak = m === 7,
      toward = (i > 19) === (m < 7) ? -1 : 1; // toward the nearer peak
    if (detail === 0 && ![1, 3, 5, 7, 9, 11, 13, 16].includes(m)) continue;
    // Posts: solid at the peaks, laced channels elsewhere.
    if (peak) solid(out, 'steel', [plate(node(i), CHORD - 0.6, z, 1.45, 0.65), plate(node(i), CHORD + height(i) - 2.5, z, 1.25, 0.6), plate(node(i), CHORD + height(i) + 0.4, z, 0.95, 0.55)], STEEL, {});
    else if (detail < 3 || m > 15) member(low(i), high(i), 0.8, 1.05);
    else {
      for (const e of [-0.44, 0.44]) beam(out, 'steel', [node(i) + e, CHORD, z], [node(i) + e, CHORD + height(i) - 0.5, z], 0.75, 0.24, STEEL);
      lacing(out, [node(i), CHORD + 3.4, z], [node(i), CHORD + height(i) - 0.6, z], 0.7, 0.38);
    }
    if (peak) continue;
    // Web members.
    if (m === 1) member(high(i), low(i + toward), 0.6, 0.9);
    else if (m < 14) {
      const reach = detail === 0 ? 2 * toward : toward; // the skyline draws every other panel
      member(knee(i), high(i + reach), 0.75, 1.2);
      member(knee(i), low(i + reach), 0.75, 1.2);
      if (detail === 3 && m < 12) {
        // Light struts that steady the long arms.
        const [a, b, c] = [knee(i), high(i + toward), high(i)],
          t = Math.min(0.82, (c[1] - 0.6 - a[1]) / (b[1] - a[1])),
          p = a.map((v, k) => v + (b[k] - v) * t);
        beam(out, 'steel', [c[0], p[1], z], p, 0.3, 0.32, LACE);
        beam(out, 'steel', p, [c[0], a[1] + (p[1] - a[1]) * 0.45, z], 0.26, 0.28, LACE);
        const q = [a[0] + (b[0] - a[0]) * 0.5, a[1] + (CHORD - a[1]) * 0.5, z];
        beam(out, 'steel', q, [a[0], q[1] - 0.2, z], 0.26, 0.28, LACE);
      }
    } else {
      const away = -toward;
      if (m < 16 || m === 16) member(high(i), low(i + toward), 0.75, 1.1);
      if (m >= 16 && m < 19) member(high(i), low(i + away), 0.6, 0.85);
    }
  }
  if (detail < 2) return;
  // Gusset plates where the arms meet the posts and chords.
  for (let i = 1; i < 38; i++) {
    const m = i > 19 ? 38 - i : i;
    if (m > 1 && m < 14 && m !== 7) for (const s of [-1, 1]) {
      const [x, y] = knee(i);
      face(out, 'steel', [[x - 0.95, y - 1.1, z + s * 0.44], [x + 0.95, y - 1.1, z + s * 0.44], [x + 0.95, y + 1.1, z + s * 0.44], [x - 0.95, y + 1.1, z + s * 0.44]], [0, 0, s], STEEL);
    }
    if (m === 7) for (const s of [-1, 1]) {
      const y = CHORD + height(i);
      face(out, 'steel', [[node(i) - 2.1, y - 2.5, z + s * 0.68], [node(i) + 2.1, y - 2.5, z + s * 0.68], [node(i) + 2.3, y - 0.6, z + s * 0.68], [node(i) + 0.9, y + 0.7, z + s * 0.68], [node(i) - 0.9, y + 0.7, z + s * 0.68], [node(i) - 2.3, y - 0.6, z + s * 0.68]], [0, 0, s], STEEL);
    }
  }
  if (detail < 3) return;
  // Hand rails of the climb along the top chord.
  for (let i = 1; i < 38; i++) {
    const a = i === 1 ? [node(0) + 6, CHORD + 4, z] : high(i - 1),
      b = high(i);
    for (const s of [-1, 1]) {
      const lift = (p, h) => [p[0], p[1] + 0.6 + h, z + s * 0.5];
      beam(out, 'steel', lift(a, 1), lift(b, 1), 0.05, 0.05, LACE, { sides: 3 });
      for (const t of [0, 1 / 3, 2 / 3]) {
        const p = a.map((v, k) => v + (b[k] - v) * t);
        beam(out, 'steel', lift(p, 0), lift(p, 1), 0.05, 0.05, LACE, { sides: 3 });
      }
    }
  }
}
/** Zigzag bars on both faces of a laced member that stands upright. */
function lacing(out, a, b, reach, d) {
  const n = Math.max(2, Math.round((b[1] - a[1]) / 1.5)),
    y = (k) => a[1] + ((b[1] - a[1]) * k) / n;
  for (const s of [-1, 1])
    for (let k = 0; k < n; k++) {
      const [p, q] = k % 2 ? [reach / 2, -reach / 2] : [-reach / 2, reach / 2],
        z = a[2] + s * d;
      face(out, 'steel', [[a[0] + p, y(k) - 0.09, z], [a[0] + p, y(k) + 0.09, z], [a[0] + q, y(k + 1) + 0.09, z], [a[0] + q, y(k + 1) - 0.09, z]], [0, 0, s], LACE);
    }
}

/** Frames between the trusses: over the road at every post, along the top, and the floor. */
function bracing(out, detail) {
  const every = [6, 2, 1, 1][detail];
  const far = { sides: detail < 2 ? 2 : detail === 2 ? 3 : 4 };
  for (let i = 1; i < 38; i++) {
    const m = i > 19 ? 38 - i : i;
    if (m === 1 || (m % every !== 1 % every && m !== 7)) continue;
    const x = node(i),
      top = CHORD + height(i),
      gate = CHORD + 9.4;
    const peak = m === 7,
      w = peak ? 1.3 : 0.6;
    if (detail < 2) {
      if (detail === 0 && !peak) continue;
      sheet(out, 'steel', [[x, top - 1, -Z], [x, top - 1, Z], [x, top + 0.4, Z], [x, top + 0.4, -Z]], STEEL);
      if (peak) for (const y of [gate, CHORD + 25]) sheet(out, 'steel', [[x, y, -Z], [x, y, Z], [x, y + 1.6, Z], [x, y + 1.6, -Z]], STEEL_DARK);
      if (detail === 1) sheet(out, 'steel', [[x, CHORD - 0.2, -Z], [x, CHORD - 0.2, Z], [x, CHORD + 2, Z], [x, CHORD + 2, -Z]], FLOOR);
      continue;
    }
    beam(out, 'steel', [x, top - 0.1, -Z], [x, top - 0.1, Z], w, peak ? 1.6 : 0.8, STEEL_DARK, far);
    const low = m > 13 ? top - 2.6 : gate;
    if (low < top - 1.5) beam(out, 'steel', [x, low, -Z], [x, low, Z], w * 0.8, 0.7, STEEL_DARK, far);
    // Tiers of crossed bars between the gate over the road and the top.
    const tiers = m > 13 ? 1 : Math.max(1, Math.round((top - gate) / 9.5));
    for (let k = 0; k < tiers; k++) {
      const y0 = low + ((top - low) * k) / tiers + 0.3,
        y1 = low + ((top - low) * (k + 1)) / tiers - 0.4;
      if (m > 13) {
        const c = steps(-Z, Z, detail === 3 ? 3.3 : 6.6);
        for (let j = 1; j < c.length; j++) beam(out, 'steel', [x, j % 2 ? y0 : y1, c[j - 1]], [x, j % 2 ? y1 : y0, c[j]], 0.22, 0.25, LACE, { sides: 3 });
      } else {
        for (const s of [-1, 1]) beam(out, 'steel', [x, y0, -s * Z], [x, y1, s * Z], 0.35, 0.45, LACE, { sides: 3 });
        if (k) beam(out, 'steel', [x, y0 - 0.3, -Z], [x, y0 - 0.3, Z], 0.5, 0.6, STEEL_DARK, far);
      }
    }
    // Knee braces under the gate.
    if (low < top - 1.5 && detail === 3) for (const s of [-1, 1]) beam(out, 'steel', [x, low, s * (Z - 2.6)], [x, low - 2.3, s * Z], 0.4, 0.4, STEEL_DARK, { sides: 3 });
  }
  // Wind bracing in the plane of the top chords.
  if (detail > 1)
    for (let i = 1; i < 37; i++)
      for (const s of detail === 3 ? [-1, 1] : [i % 2 ? 1 : -1]) beam(out, 'steel', [node(i), CHORD + height(i), -s * Z], [node(i + 1), CHORD + height(i + 1), s * Z], 0.4, 0.4, LACE, { sides: 3 });
  if (detail < 2) return;
  // Floor beams, tapered beyond the trusses to carry the footways, and the stringers.
  for (let i = 0; i < 39; i++) {
    const x = node(i),
      ring = (z, y0, y1) => [[x - 0.2, y0, z], [x + 0.2, y0, z], [x + 0.2, y1, z], [x - 0.2, y1, z]];
    solid(out, 'steel', [ring(-Z, CHORD + 0.1, CHORD + 2.1), ring(Z, CHORD + 0.1, CHORD + 2.1)], FLOOR, { top: false });
    for (const s of [-1, 1]) solid(out, 'steel', [ring(s * Z, CHORD + 0.65, CHORD + 2.3), ring(s * 13, CHORD + 1.85, CHORD + 2.4)], FLOOR, { bottom: true });
  }
  const girders = detail === 3 ? [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5] : [-6, 0, 6];
  for (const z of girders) beam(out, 'steel', [S, CHORD + 1.7, z], [N, CHORD + 1.7, z], 0.3, 0.9, UNDER, { ends: true });
  if (detail === 3)
    for (let i = 0; i < 38; i++) beam(out, 'steel', [node(i), CHORD - 0.2, i % 2 ? -Z : Z], [node(i + 1), CHORD - 0.2, i % 2 ? Z : -Z], 0.35, 0.35, UNDER, { sides: 3 });
}

const VIADUCT = -488, // from deck trusses to concrete bays, south of Wharf Street
  BAYS = -535,
  BANK = -553.5,
  SUBWAY = [-621.5, -606.5];
/** Road, footways, fascias and railings from the northern cliff to the end of the bank. */
function deck(out, detail) {
  const marks = [END, -740, -711, -682, -643, SUBWAY[0], SUBWAY[1], -598, BANK, -500, -440, -300, -250, -235, S, 0, N];
  const xs = detail === 0 ? [END, -682, BANK, -300, S, N] : stations(marks, [0, 120, 60, 30][detail]);
  const top = ['road', ASPHALT],
    path = ['road', PATH],
    under = ['steel', UNDER],
    side = ['green', GREEN];
  const E = 9.35;
  if (detail === 0) sweep(out, xs, (x) => mirrored([[-1.1, half(x)], [0.1, half(x)]]).map(([y, u]) => at(x, u, y)), [side, top, side, under], under);
  else {
    // From the street the fascia ends in a pale line, the edge of the footway's slab.
    const near = detail > 1,
      section = (x) => mirrored([[-0.75, half(x)], ...(near ? [[-0.1, half(x)]] : []), [0.12, half(x)], [0.12, E + 1.3], [0, E]]).map(([y, u]) => at(x, u, y));
    const row = [side, ...(near ? [['concrete', PIER]] : []), path, ['concrete', PIER_SHADE]];
    sweep(out, xs, section, [...row, top, ...[...row].reverse(), under]);
    for (const [x, d] of [[END, -1], [N, 1]]) face(out, 'steel', [at(x, -half(x), -0.75), at(x, half(x), -0.75), at(x, half(x), 0.1), at(x, -half(x), 0.1)], [d, 0, 0], UNDER);
  }
  const rail = (u, y, h, color, key = 'green') => {
    for (let i = 1; i < xs.length; i++) sheet(out, key, [at(xs[i - 1], u(xs[i - 1]), y), at(xs[i], u(xs[i]), y), at(xs[i], u(xs[i]), y + h), at(xs[i - 1], u(xs[i - 1]), y + h)], color);
  };
  if (detail === 0) return;
  const outer = (s) => (x) => s * (half(x) - 0.12);
  if (detail === 1) {
    for (const s of [-1, 1]) rail(outer(s), 0.4, 0.95, RAIL);
    return;
  }
  for (const s of [-1, 1]) {
    // Footway railings: posts and three rails.
    for (const [y, h] of [[0.32, 0.1], [0.8, 0.08], [1.32, 0.12]]) rail(outer(s), y, h, RAIL);
    const pace = PANEL / (detail === 3 ? 6 : 2);
    for (let x = END + 0.5; x < N; x += pace) {
      const p = (y, k) => at(x + k, outer(s)(x), y);
      const k = detail === 3 ? 0.06 : 0.12;
      sheet(out, 'green', [p(0.12, -k), p(0.12, k), p(1.44, k), p(1.44, -k)], RAIL);
    }
    if (detail === 3) {
      // Upright bars between the posts, close to the eye only on the main bridge.
      for (let x = S; x < N; x += PANEL / 24) sheet(out, 'green', [at(x - 0.02, outer(s)(x), 0.4), at(x + 0.02, outer(s)(x), 0.4), at(x + 0.02, outer(s)(x), 1.34), at(x - 0.02, outer(s)(x), 1.34)], RAIL);
    }
    // Traffic rail beside the road.
    for (const [y, h] of [[0.4, 0.16], [0.75, 0.16]]) rail(() => s * (E + 0.15), y, h, LAMP, 'steel');
  }
  const flat = (x0, x1, u, w) => fan(out, 'paint', [at(x0, u + w, 0.03), at(x1, u + w, 0.03), at(x1, u - w, 0.03), at(x0, u - w, 0.03)], LINE);
  const w = detail === 3 ? 0.08 : 0.13;
  for (const u of [-0.22, 0.22, -9, 9]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], u, w);
  const [dash, gap] = detail === 3 ? [3, 9] : [9, 27];
  for (const u of [-6.05, -3.05, 3.05, 6.05])
    for (let i = 1; i < xs.length; i++) for (let x = xs[i - 1] + 1; x + dash < xs[i]; x += dash + gap) flat(x, x + dash, u, w);
}

/** Lamps: on the footways' edge south of the trusses, on the posts of the trusses between. */
function lamps(out, detail) {
  if (detail < 2) return;
  const sides = detail === 3 ? 6 : 3;
  const arm = (x, y, z, s, reach) => {
    beam(out, 'paint', [x, y, z], [x, y + 0.5, z - s * reach], 0.12, 0.12, LAMP, { sides: 3 });
    abox(out, 'paint', [x - 0.17, y + 0.42, z - s * reach - 0.45], [x + 0.17, y + 0.58, z - s * reach + 0.45], LAMP);
  };
  for (let x = -250; x > END + 10; x -= 38.5)
    for (const s of [-1, 1]) {
      const [, y, z] = at(x, s * (E_LAMP + 0.4));
      post(out, 'paint', [x, z], y, y + 9.5, 0.12, sides, LAMP, { r1: 0.07 });
      arm(x, y + 9.4, z, s, 2.2);
    }
  for (let i = 2; i < 37; i += 2) for (const s of [-1, 1]) arm(node(i), CHORD + 11.6, s * (Z - 0.5), s, 1.8);
}
const E_LAMP = 9.6;

/** White portal under a pair of trusses: two battered legs with a round-arched wall between, moulded caps. */
function portal(out, x, foot, top, [hx, hz], open, detail) {
  const zs = [-Z, Z];
  for (const z of zs) {
    if (detail === 0) {
      solid(out, 'concrete', [plate(x, foot, z, hx * 1.15, hz * 1.1), plate(x, top, z, hx, hz)], PIER);
      continue;
    }
    const cap = 4.8,
      grow = (y) => (top - cap - y) * 0.028;
    solid(out, 'concrete', [plate(x, foot, z, hx - 0.35 + grow(foot), hz - 0.35 + grow(foot)), plate(x, top - cap, z, hx - 0.35, hz - 0.35)], PIER, { top: false });
    const layers = detail === 1 ? [[top - cap, 0], [top, 0]] : [[top - cap, -0.35], [top - cap, 0.05], [top - cap + 0.45, 0.05], [top - cap + 0.45, -0.15], [top - 1.8, -0.15], [top - 1.8, 0.12], [top - 0.35, 0.12], [top, -0.05]];
    solid(out, 'concrete', layers.map(([y, d]) => plate(x, y, z, hx + d, hz + d)), PIER);
  }
  // The wall between, with its arch.
  const inner = Z - hz + 0.6,
    r = open,
    crown = top - 5.2,
    n = [3, 6, 10, 20][detail],
    t = hx - 1.3,
    head = top - 0.9;
  const arch = Array.from({ length: n + 1 }, (_, k) => [-r * Math.cos((Math.PI * k) / n), crown - r + r * Math.sin((Math.PI * k) / n)]);
  for (const s of [-1, 1]) {
    const X = x + s * t,
      dir = [s, 0, 0],
      p = (z, y) => [X, y, z];
    for (let k = 0; k < n; k++) face(out, 'concrete', [p(arch[k][0], arch[k][1]), p(arch[k + 1][0], arch[k + 1][1]), p(arch[k + 1][0], head), p(arch[k][0], head)], dir, PIER);
    for (const q of [-1, 1]) face(out, 'concrete', [p(q * r, foot), p(q * inner, foot), p(q * inner, head), p(q * r, head)], dir, PIER);
    if (detail === 3) for (let k = 0; k < n; k++) { // the arch's moulded edge
      const grow = ([z, y], g) => [X + s * 0.18, crown - r + (y - (crown - r)) * g, z * g];
      face(out, 'concrete', [grow(arch[k], 1), grow(arch[k + 1], 1), grow(arch[k + 1], 1.14), grow(arch[k], 1.14)], dir, PIER_SHADE);
    }
  }
  for (let k = 0; k < n; k++) {
    const [a, b] = [arch[k], arch[k + 1]],
      m = [0, crown - r - (a[1] + b[1]) / 2, -(a[0] + b[0]) / 2];
    face(out, 'concrete', [[x - t, a[1], a[0]], [x + t, a[1], a[0]], [x + t, b[1], b[0]], [x - t, b[1], b[0]]], m, PIER_SHADE);
  }
  for (const q of [-1, 1]) face(out, 'concrete', [[x - t, foot, q * r], [x + t, foot, q * r], [x + t, crown - r, q * r], [x - t, crown - r, q * r]], [0, 0, -q], PIER_SHADE);
  face(out, 'concrete', [[x - t, head, -inner], [x + t, head, -inner], [x + t, head, inner], [x - t, head, inner]], [0, 1, 0], PIER);
  // Cast bearings under the trusses.
  for (const z of zs) {
    if (detail === 0) {
      sheet(out, 'steel', [[x - 1.5, top, z], [x + 1.5, top, z], [x + 0.8, CHORD, z], [x - 0.8, CHORD, z]], STEEL);
      continue;
    }
    if (detail < 2) solid(out, 'steel', [plate(x, top - 0.05, z, 1.5, 0.9), plate(x, CHORD - 0.6, z, 0.8, 0.5)], STEEL, { top: false });
    else {
      solid(out, 'steel', [plate(x, top - 0.02, z, 1.9, 1.3), plate(x, top + 0.3, z, 1.9, 1.3)], STEEL);
      solid(out, 'steel', [plate(x, top + 0.3, z, 1.5, 0.9), plate(x, CHORD - 0.55, z, 0.55, 0.5)], STEEL, { top: false });
    }
  }
}

/** The north abutment against the cliff. */
function abutment(out, detail) {
  abox(out, 'concrete', [N - 7.5, 2, -13], [N + 1.2, CHORD - 1.6, 13], PIER);
  abox(out, 'concrete', [N + 0.1, 20, -13.2], [N + 2.5, 34.05, 13.2], PIER_SHADE);
  for (const z of [-Z, Z]) abox(out, 'steel', [N - 1.6, CHORD - 1.7, z - 0.8], [N + 0.1, CHORD - 0.6, z + 0.8], STEEL);
  if (detail > 1) abox(out, 'concrete', [N - 7.9, CHORD - 2.6, -13.4], [N + 1.2, CHORD - 1.9, 13.4], PIER_SHADE);
}

const PIERS = [-280, -327, -374, -421, -468],
  DEEP = 9, // from the road to the lower chord of the first four spans, and of the last two
  SHALLOW = 5.6;
/** Ground along the southern approach, from the elevation tiles beside the bridge. */
const GROUND = [[END, 19], [-700, 14], [-600, 17], [-553, 17], [-500, 14], [-460, 13.5], [-400, 11.5], [-340, 9], [-280, 9], [S, 6]];
const ground = (x) => lerp(GROUND, x);
function approach(out, detail) {
  // Six spans of deck truss.
  const rows = [[0], [-8.6, 8.6], [-8.6, 8.6], [-8.6, -2.9, 2.9, 8.6]][detail];
  const spans = detail === 0 ? [S, PIERS[1], PIERS[3], VIADUCT] : [S - 1.2, ...PIERS, VIADUCT];
  const y0 = (x) => road(x) - 1.35;
  for (let k = 1; k < spans.length; k++) {
    const [b, a] = [spans[k - 1], spans[k]],
      y1 = (x) => road(x) - (b > PIERS[3] ? DEEP : SHALLOW),
      n = detail === 0 || b - a < 30 ? 4 : 8,
      gap = 0.35,
      xs = steps(a + gap, b - gap, (b - a - 2 * gap) / n);
    for (const u of rows) {
      const p = (x, f) => [x, f(x), mid(x) + u],
        o = { sides: detail < 2 ? 2 : 3 };
      beam(out, 'steel', p(xs[0], y0), p(xs.at(-1), y0), 0.45, 0.6, STEEL_DARK, { sides: detail < 2 ? 2 : 4, ends: detail > 1 });
      beam(out, 'steel', p(xs[0], y1), p(xs[n], y1), 0.45, 0.6, STEEL_DARK, { sides: detail < 2 ? 2 : 4, ends: detail > 1 });
      for (let i = 0; i < n; i++) beam(out, 'steel', p(xs[i], i % 2 ? y0 : y1), p(xs[i + 1], i % 2 ? y1 : y0), 0.35, 0.45, STEEL_DARK, o);
      if (detail > 0) for (let i = 0; i <= n; i += detail > 1 ? 1 : n) beam(out, 'steel', p(xs[i], y1), p(xs[i], y0), 0.3, 0.3, STEEL_DARK, o);
    }
    if (detail < 2) continue;
    for (let i = 0; i <= n; i += 1) {
      const x = xs[i];
      beam(out, 'steel', [x, road(x) - 1.05, mid(x) - half(x) + 0.7], [x, road(x) - 1.05, mid(x) + half(x) - 0.7], 0.3, 0.6, FLOOR, { ends: true });
      if (i > 0 && i < n && detail === 3) for (const s of [-1, 1]) beam(out, 'steel', [x, y1(x), mid(x) - s * 8.6], [x, y0(x) - 0.3, mid(x) + s * 8.6], 0.2, 0.2, LACE, { sides: 3 });
    }
  }
  // Their piers: two legs, a cross beam under the trusses and one half way down where they are tall.
  for (const [i, x] of PIERS.entries()) {
    if (detail === 0 && i % 2 === 0) continue;
    const m = mid(x),
      top = road(x) - (x > -460 ? DEEP : SHALLOW) - 0.35,
      foot = ground(x) - 7;
    if (detail === 0) {
      abox(out, 'concrete', [x - 1.3, foot, m - 9.6], [x + 1.3, top, m + 9.6], PIER, { bottom: false });
      continue;
    }
    for (const u of [-8.6, 8.6]) solid(out, 'concrete', [plate(x, foot, m + u, 1.45, 1.45), plate(x, top, m + u, 1.05, 1.1)], PIER);
    abox(out, 'concrete', [x - 0.9, top - 1.6, m - 8], [x + 0.9, top - 0.05, m + 8], PIER_SHADE);
    // The pier where the trusses change depth has seats for the shallower ones.
    if (x === PIERS[3]) for (const u of [-8.6, 8.6]) abox(out, 'concrete', [x - 1, top - 0.1, m + u - 0.8], [x - 0.2, road(x) - SHALLOW - 0.3, m + u + 0.8], PIER);
    if (detail > 1 && top - ground(x) > 13) abox(out, 'concrete', [x - 0.7, ground(x) + 5.5, m - 8], [x + 0.7, ground(x) + 6.7, m + 8], PIER_SHADE);
  }
  // Five concrete bays with arched openings.
  const n = [2, 6, 10, 16][detail],
    soffit = (x) => road(x) - 0.72;
  const bays = steps(BAYS, VIADUCT, (VIADUCT - BAYS) / (detail === 0 ? 2 : 5));
  for (const x of bays) abox(out, 'concrete', [x - 0.8, ground(x) - 7, mid(x) - 10.1], [x + 0.8, soffit(x), mid(x) + 10.1], PIER);
  if (detail === 0) for (const s of [-9.9, 9.9]) sheet(out, 'concrete', [at(BAYS, s, -2.4), at(VIADUCT, s, -2.4), at(VIADUCT, s, -0.7), at(BAYS, s, -0.7)], PIER_SHADE);
  for (let k = 1; k < bays.length && detail > 0; k++) {
    const a = bays[k - 1] + 0.75,
      b = bays[k] - 0.75,
      r = (b - a) / 2,
      spring = Math.min(soffit(a), soffit(b)) - 4.4;
    const curve = Array.from({ length: n + 1 }, (_, i) => [a + r - r * Math.cos((Math.PI * i) / n), spring + 3.5 * Math.sin((Math.PI * i) / n)]);
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const [p, q] = [curve[i], curve[i + 1]],
          Zs = (x) => mid(x) + s * 10;
        face(out, 'concrete', [[p[0], p[1], Zs(p[0])], [q[0], q[1], Zs(q[0])], [q[0], soffit(q[0]), Zs(q[0])], [p[0], soffit(p[0]), Zs(p[0])]], [0, 0, s], PIER_SHADE);
      }
    for (let i = 0; i < n; i++) {
      const [p, q] = [curve[i], curve[i + 1]];
      face(out, 'concrete', [[p[0], p[1], mid(p[0]) - 10], [q[0], q[1], mid(q[0]) - 10], [q[0], q[1], mid(q[0]) + 10], [p[0], p[1], mid(p[0]) + 10]], [a + r - (p[0] + q[0]) / 2, spring - 1 - (p[1] + q[1]) / 2, 0], VOID);
    }
  }
  // Girders over Baildon Street, in one span.
  for (const u of detail < 2 ? [-10, 10] : [-10, -5, 0, 5, 10]) beam(out, 'steel', [BANK + 0.2, road(BANK) - 1.3, mid(BANK) + u], [BAYS - 0.8, road(BAYS) - 1.3, mid(BAYS) + u], 0.4, 1.15, STEEL_DARK, { sides: detail === 0 ? 2 : 4 });
  // The walled bank with the subway of Rotherham Street through it.
  const wall = (a, b) => {
    const xs = detail === 0 ? [a, b] : stations([a, b, ...[-740, -711, -682, -643, -598].filter((x) => x > a && x < b)], 60);
    const ring = (x) => {
      const w = half(x) - 0.3,
        f = ground(x) - 8;
      return [[x, f, mid(x) - w], [x, road(x) - 0.72, mid(x) - w], [x, road(x) - 0.72, mid(x) + w], [x, f, mid(x) + w]];
    };
    const look = ['concrete', PIER_SHADE];
    sweep(out, xs, ring, [look, null, look, null], look);
    if (detail > 1) for (let x = a + 4; x < b - 1; x += detail === 3 ? 6 : 12) for (const s of [-1, 1]) abox(out, 'concrete', [x - 0.25, ground(x) - 6, mid(x) + s * (half(x) - 0.3) - 0.14], [x + 0.25, road(x) - 0.75, mid(x) + s * (half(x) - 0.3) + 0.14], PIER);
  };
  wall(END, SUBWAY[0]);
  wall(SUBWAY[1], BANK);
  for (const u of [-11, -5.5, 0, 5.5, 11]) beam(out, 'steel', [SUBWAY[0], road(-614) - 1.05, mid(-614) + u], [SUBWAY[1], road(-614) - 1.05, mid(-614) + u], 0.4, 0.6, STEEL_DARK, { sides: detail < 2 ? 2 : 4 });
}

function build(out, detail) {
  for (const z of [-Z, Z]) truss(out, z, detail);
  bracing(out, detail);
  deck(out, detail);
  lamps(out, detail);
  portal(out, node(7), -6, CHORD - 1.9, [4.4, 3.5], 3.6, detail);
  portal(out, node(31), -6, CHORD - 1.9, [4.4, 3.5], 3.6, detail);
  portal(out, node(0), -3, CHORD - 1.9, [2.7, 3.1], 4.2, detail);
  abutment(out, detail);
  approach(out, detail);
}

export const frame = { road, mid, half, END, N };
export const parts = { truss: (o, d) => truss(o, Z, d), bracing, deck, lamps, portal: (o, d) => portal(o, 0, -6, 29.8, [4.4, 3.5], 3.6, d), approach };
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['concrete', 'steel', 'green', 'road', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
