/**
 * Long Bien Bridge (Pont Paul Doumer, 1899-1902), Hanoi: a steel cantilever bridge of nineteen spans over the Red River,
 * with one railway track between its trusses and a narrow road and footway hung outside them on either side. Five of its
 * double cantilevers still stand at the Hanoi end and over the island; the spans bombed between 1967 and 1972 were
 * replaced by low trusses, some on steel trestles, most of them toward the east bank.
 *
 * Frame: origin on the track half way between the ends, +X to the east bank, +Z downstream; Y = 0 is the river at low
 * water. The rhythm (towers 75 m apart, then 106.2 m) is the published one; mapped piers fix its place along the bridge.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam as straight, face, plate, rope, sheet, solid, stations, steps, sweep } from './span.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75, metallic: 0.15 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  rail: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.3 },
};
const RUST = rgb('76604f'),
  RUST_LIGHT = rgb('8b7260'),
  RUST_DARK = rgb('5b4a3f'),
  GREY = rgb('8d938f'),
  GREY_LIGHT = rgb('a1a6a1'),
  GREY_DARK = rgb('6c716e'),
  UNDER = rgb('4a4744'),
  STONE = rgb('9a8b7a'),
  STONE_TOP = rgb('b0a391'),
  CONCRETE = rgb('a7a298'),
  ROAD = rgb('8b8880'),
  WALK = rgb('a8a396'),
  BED = rgb('57504a'),
  TIE = rgb('6d6258'),
  IRON = rgb('6b5d52'),
  STEEL = rgb('8a7a6d');

/**
 * Members of different colour differ a little in width, so that none share a plane where they cross: faces in one
 * plane would be drawn apart, and the sky would show through the slit.
 */
const TRIM = new Map([[RUST_LIGHT, 0.04], [RUST_DARK, -0.04], [GREY_LIGHT, 0.04], [GREY_DARK, -0.04], [UNDER, -0.02]]);
function beam(out, key, a, b, w, h, color, options = {}) {
  const trim = options.sides === 2 ? 0 : (TRIM.get(color) ?? 0);
  straight(out, key, a, b, w > 0.12 ? w + trim : w, h > 0.12 ? h + trim : h, color, options);
}

const END = 841.3,
  ROADWAY = 14.8, // top of the road
  BOTTOM = ROADWAY - 1.5, // underside of the steel
  TRUSS = 2.6, // the trusses' planes left and right of the track
  HALF = 6.65;
/** Double cantilevers still standing: the western tower of each; the eastern one is 75 m on. */
const PERIOD = 181.2,
  FIRST = 96.6;
const UNITS = [-4, -3, -2, -1, 0].map((k) => FIRST + PERIOD * k);
const ARM = 27.6;
/** Height of the top chord over the road, by the distance from the western tower. */
const TOPS = [[-ARM, 5.4], [-15, 7.8], [0, 16.3], [15, 12], [30, 10.9], [45, 10.9], [60, 12], [75, 16.3], [90, 7.8], [75 + ARM, 5.4]];
/** Low trusses: from pier to pier, with the colour of old or replaced steel. */
const LOW = [];
{
  const bays = (list, old) => list.slice(1).forEach((x, i) => LOW.push({ a: list[i], b: x, old }));
  bays([-END, -788, -734.4, UNITS[0] - ARM], false);
  UNITS.slice(1).forEach((u, i) => bays([UNITS[i] + 75 + ARM, u - ARM], i < 3));
  bays([UNITS[4] + 75 + ARM, 251, 277.8, 354.5, 425.5, 462, 534, 612.7, 640.2, 715.2, 770, END], false);
}
const LOW_TOP = 5.4;

/** A straight member of a truss: laced close to, a bar further off, a sheet from afar. */
function member(out, a, b, size, color, detail, laced = false, shift = 0) {
  if (detail < 2) return beam(out, 'steel', [a[0], a[1], a[2] + shift], [b[0], b[1], b[2] + shift], size, size * 1.5, color, { sides: 2 });
  if (detail === 2 || !laced) return beam(out, 'steel', a, b, size, size, color, { sides: detail === 2 && size < 0.45 ? 3 : 4 });
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    w = 0.3,
    n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w],
    at = (t, s) => [a[0] + (b[0] - a[0]) * t + n[0] * s, a[1] + (b[1] - a[1]) * t + n[1] * s, a[2]];
  for (const s of [-1, 1]) beam(out, 'steel', at(0, s), at(1, s), size, 0.14, color, { sides: 3 });
  // Lacing on both faces.
  const k = Math.max(3, Math.round(l / 1.05));
  for (const f of [-1, 1])
    for (let i = 0; i < k; i++) {
      const side = i % 2 ? f : -f,
        [p, q] = [at(i / k, side), at((i + 1) / k, -side)],
        z = a[2] + f * (size / 2 - 0.03);
      sheet(out, 'steel', [[p[0], p[1] - 0.07, z], [q[0], q[1] - 0.07, z], [q[0], q[1] + 0.07, z], [p[0], p[1] + 0.07, z]], color);
    }
}
const planes = (detail) => (detail === 0 ? [0] : [-TRUSS, TRUSS]);

function cantilevers(out, detail) {
  const floor = ROADWAY - 0.4,
    thick = [1.4, 0.7, 0.5, 0.42][detail];
  for (const u of UNITS) {
    const top = TOPS.map(([x, y]) => [u + x, ROADWAY + y]);
    for (const z of planes(detail)) {
      // Top chord.
      for (let i = 1; i < top.length; i++) {
        if (detail < 2) beam(out, 'steel', [...top[i - 1], z + 0.24], [...top[i], z + 0.24], 0.6, detail === 0 ? 1.1 : 0.8, RUST_LIGHT, { sides: 2 });
        else beam(out, 'steel', [...top[i - 1], z], [...top[i], z], 0.62, 0.8, i > 1 && i < 9 ? RUST_LIGHT : RUST, { ends: false });
      }
      // The web: a peak every 15 m, feet half way between.
      const feet = [-22.5, -7.5, 7.5, 22.5, 37.5, 52.5, 67.5, 82.5, 97.5];
      feet.forEach((f, i) => {
        if (detail === 0 && (i === 0 || i === 8)) return;
        const [p, q] = [top[i], top[i + 1]],
          foot = [u + f, floor, z];
        member(out, foot, [...p, z], thick, i % 2 ? RUST : RUST_DARK, detail, true, 0.12);
        member(out, foot, [...q, z], thick, i % 2 ? RUST_DARK : RUST, detail, true, -0.12);
      });
      // Posts over the piers and at the ends of the arms, hangers from the peaks between.
      for (const i of [2, 7]) {
        const [x, y] = top[i];
        if (detail < 2) beam(out, 'steel', [x, floor, z - 0.24], [x, y, z - 0.24], 0.9, 1.1, RUST, { sides: 2 });
        else {
          beam(out, 'steel', [x, floor - 0.9, z], [x, y, z], 0.6, 1, RUST, { sides: 4 });
          if (detail === 3) solid(out, 'steel', [plate(x, y - 1.3, z, 1.1, 0.36), plate(x, y + 0.35, z, 0.75, 0.36)], RUST_LIGHT);
        }
      }
      if (detail > 0) for (const i of [0, 9]) member(out, [top[i][0], floor, z], [...top[i], z], detail === 1 ? 0.8 : 0.6, RUST_LIGHT, detail);
      if (detail > 1) for (const i of [1, 3, 4, 5, 6, 8]) member(out, [top[i][0], floor, z], [...top[i], z], 0.2, RUST_DARK, detail);
    }
    if (detail < 1) continue;
    // Bracing between the two trusses: struts at every peak, crossed bars in the roof, frames in the towers.
    const across = (x, y, w, color = RUST_DARK) => beam(out, 'steel', [x, y, -TRUSS], [x, y, TRUSS], w, w, color, { sides: detail === 3 ? 4 : detail === 2 ? 3 : 2 });
    top.forEach(([x, y], i) => {
      across(x, y, i === 2 || i === 7 ? 0.5 : 0.35, RUST);
      if (detail > 1) across(x, y - 1.5, 0.22);
      if (detail < 2 || i === 0) return;
      const [p, q] = [top[i - 1], top[i]],
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
        flat = (a, b) => beam(out, 'steel', a, b, 0.18, 0.05, RUST_DARK, { sides: detail === 3 ? 3 : 2 });
      if (detail === 3) across(m[0], m[1], 0.24);
      flat([...p, -TRUSS], [...q, TRUSS]);
      if (detail === 3) flat([...p, TRUSS], [...q, -TRUSS]);
    });
    if (detail > 1)
      for (const i of [2, 7]) {
        const [x, y] = top[i];
        for (const h of [6.2, 9.4, 12.6]) across(x, ROADWAY + h, 0.3);
        for (const [h0, h1] of [[6.2, 9.4], [9.4, 12.6], [12.6, y - ROADWAY]]) for (const s of [-1, 1]) if (detail === 3 || s > 0) beam(out, 'steel', [x, ROADWAY + h0, -s * TRUSS], [x, ROADWAY + h1, s * TRUSS], 0.16, 0.16, RUST_DARK, { sides: 3 });
        // The curved strut that steadies each tower against the wind, down to the edge of the deck.
        for (const s of [-1, 1]) {
          const n = detail === 3 ? 7 : 4;
          rope(out, 'steel', Array.from({ length: n + 1 }, (_, k) => {
            const t = k / n;
            return [x + 0.02 * t, ROADWAY + 11 * (1 - t) - 0.3 * t, s * (TRUSS + 0.3 + (HALF - TRUSS - 0.1) * Math.pow(t, 1.9))];
          }), 0.16, detail === 3 ? 5 : 3, RUST_LIGHT);
          if (detail === 3) for (const [h, w] of [[2.8, 2.6], [6, 1.15]]) beam(out, 'steel', [x, ROADWAY + h, s * TRUSS], [x, ROADWAY + h, s * (TRUSS + w)], 0.14, 0.14, RUST_DARK, { sides: 3 });
        }
      }
  }
}

function lowTrusses(out, detail) {
  const floor = ROADWAY - 0.4,
    top = ROADWAY + LOW_TOP;
  for (const { a, b, old } of LOW) {
    const [main, light, dark] = old ? [RUST, RUST_LIGHT, RUST_DARK] : [GREY, GREY_LIGHT, GREY_DARK];
    const n = Math.max(1, Math.round((b - a) / [60, 14, 8.5, 8.5][detail])),
      p = (b - a) / n;
    for (const z of planes(detail)) {
      if (detail < 2) beam(out, 'steel', [a, top, z + 0.24], [b, top, z + 0.24], 0.6, detail === 0 ? 1.8 : 0.8, light, { sides: 2 });
      else beam(out, 'steel', [a, top - 0.1, z], [b, top - 0.1, z], 0.55, 0.78, light);
      for (let i = 0; i < n; i++) {
        const x = a + p * i,
          t = [1.7, 0.6, 0.44, 0.44][detail];
        member(out, [x + (i ? 0 : 0.3), floor, z], [x + p / 2, top, z], t, main, detail, false, 0.12);
        member(out, [x + p / 2, top, z], [x + p - (i === n - 1 ? 0.3 : 0), floor, z], t, dark, detail, false, -0.12);
        if (detail === 3) member(out, [x + p / 2, floor, z], [x + p / 2, top, z], 0.28, dark, detail);
      }
      if (detail > 1) for (const x of [a + 0.3, b - 0.3]) beam(out, 'steel', [x, floor, z], [x, top, z], 0.5, 0.5, main);
    }
    if (detail < 2) continue;
    for (let i = 0; i <= n; i++) {
      const x = Math.min(b - 0.3, Math.max(a + 0.3, a + p * i));
      beam(out, 'steel', [x, top, -TRUSS], [x, top, TRUSS], 0.3, 0.3, dark, { sides: detail === 3 ? 4 : 2 });
      if (detail === 3 && i) beam(out, 'steel', [a + p * (i - 1), top, i % 2 ? -TRUSS : TRUSS], [x, top, i % 2 ? TRUSS : -TRUSS], 0.16, 0.05, dark, { sides: 3 });
    }
  }
}

function deck(out, detail) {
  const xs = detail === 0 ? [-END, END] : stations([-END, 0, END], [0, 220, 60, 30][detail]);
  const under = ['steel', UNDER],
    edge = ['steel', IRON],
    road = ['road', ROAD],
    walk = ['road', WALK],
    bed = ['rail', BED];
  if (detail === 0) {
    sweep(out, xs, (x) => [[x, BOTTOM + 0.4, -TRUSS - 1], [x, ROADWAY - 0.2, -HALF], [x, ROADWAY, -HALF], [x, ROADWAY, HALF], [x, ROADWAY - 0.2, HALF], [x, BOTTOM + 0.4, TRUSS + 1]], [under, edge, road, edge, under, under]);
    return;
  }
  // Edge beam, footway a step up, road, the sunken track between the trusses.
  const half = [[ROADWAY - 0.55, HALF], [ROADWAY + 0.12, HALF], [ROADWAY + 0.12, 5.55], [ROADWAY, 5.5], [ROADWAY, TRUSS + 0.42], [ROADWAY - 0.3, TRUSS + 0.42]];
  sweep(out, xs, (x) => [...half.map(([y, z]) => [x, y, -z]), ...[...half].reverse().map(([y, z]) => [x, y, z])], [edge, walk, walk, road, edge, bed, edge, road, walk, walk, edge, under]);
  // Bottom chords of the trusses, which carry everything.
  for (const z of [-TRUSS, TRUSS]) sweep(out, xs, (x) => [[x, BOTTOM, z - 0.27], [x, ROADWAY - 0.05, z - 0.27], [x, ROADWAY - 0.05, z + 0.27], [x, BOTTOM, z + 0.27]], [under, ['steel', IRON], under, under], under);
  if (detail < 2) return;
  // Cross beams with a bracket under each road.
  for (const x of steps(-END + 2, END - 2, detail === 3 ? 7.5 : 30)) sheet(out, 'steel', [[x, ROADWAY - 0.55, -HALF], [x, BOTTOM + 0.15, -TRUSS], [x, BOTTOM + 0.15, TRUSS], [x, ROADWAY - 0.55, HALF]], UNDER);
  const strip = (z0, z1, y, color) => {
    for (let i = 1; i < xs.length; i++) fan(out, 'rail', [[xs[i - 1], y, z1], [xs[i], y, z1], [xs[i], y, z0], [xs[i - 1], y, z0]], color);
  };
  if (detail === 3) {
    for (const x of steps(-END + 1, END - 1, 1.9)) fan(out, 'rail', [[x - 0.13, ROADWAY - 0.26, 1], [x + 0.13, ROADWAY - 0.26, 1], [x + 0.13, ROADWAY - 0.26, -1], [x - 0.13, ROADWAY - 0.26, -1]], TIE);
    for (const s of [-1, 1]) sweep(out, xs, (x) => [[x, ROADWAY - 0.28, s * 0.54 - 0.05], [x, ROADWAY - 0.12, s * 0.54 - 0.05], [x, ROADWAY - 0.12, s * 0.54 + 0.05], [x, ROADWAY - 0.28, s * 0.54 + 0.05]], [['rail', IRON], ['rail', STEEL], ['rail', IRON], null]);
  } else for (const s of [-1, 1]) strip(s * 0.54 - 0.07, s * 0.54 + 0.07, ROADWAY - 0.25, STEEL);
  // Railings: along the footways, and a bar between road and track.
  for (const s of [-1, 1]) {
    const z = s * (HALF - 0.08),
      at = (x, h) => [x, ROADWAY + h, z];
    for (let i = 1; i < xs.length; i++) {
      for (const h of detail === 3 ? [1.22, 0.72, 0.26] : [1.22, 0.3]) beam(out, 'steel', at(xs[i - 1], h), at(xs[i], h), 0.06, detail === 3 ? 0.07 : 0.1, IRON, { sides: 2 });
      if (detail === 3) beam(out, 'steel', [xs[i - 1], ROADWAY + 0.75, s * (TRUSS + 0.5)], [xs[i], ROADWAY + 0.75, s * (TRUSS + 0.5)], 0.06, 0.08, IRON, { sides: 2 });
    }
    for (const x of steps(-END, END, detail === 3 ? 2.8 : 14)) sheet(out, 'steel', [[x - 0.04, ROADWAY + 0.1, z], [x + 0.04, ROADWAY + 0.1, z], [x + 0.04, ROADWAY + 1.25, z], [x - 0.04, ROADWAY + 1.25, z]], IRON);
  }
}

const FOOT = -7;
/** A masonry pier: a long base with a sharp end upstream, and the shaft that carries the shoes. */
function stonePier(out, x, detail) {
  const top = BOTTOM - 0.5,
    ring = (y, hx, z0, z1, nose) => (nose ? [[x - hx, y, z0], [x, y, z0 - nose], [x + hx, y, z0], [x + hx, y, z1], [x - hx, y, z1]] : [[x - hx, y, z0], [x + hx, y, z0], [x + hx, y, z1], [x - hx, y, z1]]);
  if (detail === 0) return solid(out, 'stone', [ring(FOOT, 2.9, -7.5, 7.5), ring(top, 2.4, -6.4, 6.4)], STONE, { top: false });
  if (detail < 2) return solid(out, 'stone', [ring(FOOT, 2.9, -7.5, 7.5), ring(top, 2.4, -6.4, 6.4)], STONE);
  solid(out, 'stone', [ring(FOOT, 3.3, -8.4, 8, 3.4), ring(2.4, 3.3, -8.4, 8, 3.4)], STONE);
  solid(out, 'stone', [ring(2.4, 2.75, -7.2, 7.2, 2.2), ring(top - 0.7, 2.35, -6.5, 6.5, 1.8)], STONE);
  solid(out, 'concrete', [ring(top - 0.7, 2.7, -6.8, 6.8, 2), ring(top, 2.7, -6.8, 6.8, 2)], STONE_TOP);
  for (const z of [-TRUSS, TRUSS]) solid(out, 'steel', [plate(x, top, z, 0.85, 0.6), plate(x, BOTTOM, z, 0.4, 0.4)], UNDER, { top: false });
}
/** A steel trestle of the repairs: a broad head on raking legs. */
function trestle(out, x, detail) {
  const top = BOTTOM;
  if (detail === 0) return sheet(out, 'steel', [[x - 2.8, FOOT, 0], [x + 2.8, FOOT, 0], [x + 2.8, top, 0], [x - 2.8, top, 0]], GREY_DARK);
  if (detail < 2) return solid(out, 'steel', [plate(x, FOOT, 0, 2.2, 5), plate(x, top, 0, 2.2, 5)], GREY_DARK, { top: false });
  abox(out, 'steel', [x - 3.2, top - 0.9, -6], [x + 3.2, top - 0.05, 6], GREY, { bottom: true });
  const legs = detail === 3 ? [-5, -1.7, 1.7, 5] : [-5, 5];
  for (const s of [-1, 1]) {
    legs.forEach((z) => beam(out, 'steel', [x + s * 3, FOOT, z * 1.1], [x + s * 2.3, top - 0.9, z], 0.32, 0.32, GREY, { sides: detail === 3 ? 4 : 3 }));
    const e = (y) => x + s * (3 - ((y - FOOT) / (top - 0.9 - FOOT)) * 0.7);
    for (const y of detail === 3 ? [1, 5, 9] : [5]) beam(out, 'steel', [e(y), y, -5.3], [e(y), y, 5.3], 0.2, 0.2, GREY_DARK, { sides: 3 });
    for (let i = 1; i < legs.length; i++) for (const [y0, y1] of detail === 3 ? [[1, 5], [5, 9], [9, top - 0.9]] : [[-1, top - 1]]) beam(out, 'steel', [e(y0), y0, legs[i - 1] * 1.05], [e(y1), y1, legs[i] * 1.05], 0.14, 0.14, GREY_DARK, { sides: detail === 3 ? 3 : 2 });
  }
  if (detail === 3) for (const z of [-5.2, 5.2]) for (const [y0, y1] of [[1, 5], [5, 9], [9, top - 0.9]]) beam(out, 'steel', [x - 2.8, y0, z], [x + 2.6, y1, z], 0.14, 0.14, GREY_DARK, { sides: 3 });
}

function piers(out, detail) {
  for (const u of UNITS) {
    for (const x of [u, u + 75]) stonePier(out, x, detail);
    if (u === FIRST) stonePier(out, u + 37.5, detail);
    else trestle(out, u + 37.5, detail);
    for (const x of [u - ARM, u + 75 + ARM]) if (u === FIRST && x > u) stonePier(out, x, detail);
      else trestle(out, x, detail);
  }
  for (const x of [251, 277.8, 354.5, 425.5, 462, 534, 612.7, 640.2, 715.2]) stonePier(out, x, detail);
  for (const x of [-788, 770]) trestle(out, x, detail);
  stonePier(out, -734.4, detail);
  for (const s of [-1, 1]) abox(out, 'stone', [s < 0 ? -END - 5 : END - 1, 0, -HALF - 0.4], [s < 0 ? -END + 1 : END + 5, ROADWAY - (detail ? 0.56 : 0.4), HALF + 0.4], STONE);
  // The road's slab over the abutments rests on the stone.
  for (const s of [-1, 1]) {
    if (detail) abox(out, 'road', [s < 0 ? -END - 5 : END, ROADWAY - 0.6, -HALF], [s < 0 ? -END : END + 5, ROADWAY, HALF], ROAD);
    else face(out, 'road', [[s * END, ROADWAY, -HALF], [s * END, ROADWAY, HALF], [s * (END + 5), ROADWAY, HALF], [s * (END + 5), ROADWAY, -HALF]], [0, 1, 0], ROAD);
  }
  if (detail < 2) return;
  // The truss hung under the easternmost cantilever, from its pier to the one added in the middle.
  const [a, b] = [FIRST + 37.5, FIRST + 75];
  for (const z of [-3.4, 3.4]) {
    for (const y of [BOTTOM - 0.2, BOTTOM - 2.2]) beam(out, 'steel', [a, y, z], [b, y, z], 0.3, 0.3, GREY, { sides: 4 });
    const n = detail === 3 ? 12 : 6;
    for (let i = 0; i < n; i++) beam(out, 'steel', [a + ((b - a) * i) / n, BOTTOM - (i % 2 ? 0.2 : 2.2), z], [a + ((b - a) * (i + 1)) / n, BOTTOM - (i % 2 ? 2.2 : 0.2), z], 0.2, 0.2, GREY_DARK, { sides: 3 });
  }
}

/** The gate at the Hanoi end, and lamps on the trusses. */
function details(out, detail) {
  if (detail < 2) return;
  for (const e of [-1, 1]) {
    const x = e * (END - 0.4);
    for (const s of [-1, 1]) beam(out, 'steel', [x, ROADWAY - 0.3, s * TRUSS], [x, ROADWAY + LOW_TOP + 0.3, s * TRUSS], 0.8, 0.7, GREY);
    beam(out, 'steel', [x, ROADWAY + LOW_TOP + 0.1, -TRUSS - 0.4], [x, ROADWAY + LOW_TOP + 0.1, TRUSS + 0.4], 0.7, 0.8, GREY_LIGHT, { ends: true });
  }
  if (detail < 3) return;
  for (const x of steps(-END + 20, END - 20, 42)) {
    if (UNITS.some((u) => x > u - ARM && x < u + 75 + ARM)) continue;
    for (const s of [-1, 1]) {
      beam(out, 'steel', [x, ROADWAY + LOW_TOP, s * TRUSS], [x, ROADWAY + LOW_TOP + 1.8, s * TRUSS], 0.1, 0.1, GREY, { sides: 3 });
      beam(out, 'steel', [x, ROADWAY + LOW_TOP + 1.8, s * TRUSS], [x, ROADWAY + LOW_TOP + 2, s * (TRUSS + 1.3)], 0.16, 0.1, GREY_LIGHT, { sides: 3 });
    }
  }
}

function build(out, detail) {
  piers(out, detail);
  deck(out, detail);
  lowTrusses(out, detail);
  cantilevers(out, detail);
  details(out, detail);
}
/** For the placement record and its checks. */
export const frame = { END, HALF, ROADWAY, UNITS, ARM };
export const parts = { piers, deck, lowTrusses, cantilevers, details };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'stone', 'steel', 'road', 'rail'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
