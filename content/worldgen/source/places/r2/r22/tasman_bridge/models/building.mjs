/**
 * Tasman Bridge, Hobart (Maunsell and Partners, 1964): a long concrete girder bridge that climbs over the River Derwent
 * to a navigation span of 94.5 m with an arched soffit and comes down to the eastern shore in a bend. Its spans are of
 * one size, 42.7 m, but for the three over the ship channel and one more: pier 18, lost with pier 19 when the Lake
 * Illawarra struck the bridge in 1975, was never rebuilt, and a deeper steel girder of 85.5 m bridges the place.
 *
 * Frame: origin at the middle of the navigation span, +X along the bridge to the eastern shore, +Z south (downstream);
 * Y = 0 is sea level. Stations run along the road's centre line, which is straight to 370 m and then bends north.
 * Piers are numbered from the west, 0 to 22, as in the published accounts of the collision.
 * Heights come from the published 46 m of clearance and from a photograph fitted to the known spans.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, mirrored, post, sheet, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'foundation', graph: 'wood_plain', roughness: 0.9 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.1 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const PIER = rgb('b2ac9e'),
  PIER_SHADE = rgb('a19b8e'),
  FOOT = rgb('968f81'),
  GIRDER = rgb('a8a294'),
  STEEL = rgb('9a9c98'),
  UNDER = rgb('7d796f'),
  FASCIA = rgb('d6d4cc'),
  FENDER = rgb('7b776e'), // weathered planks and the dark joints between them, seen from afar
  PLANK = rgb('8f8b81'),
  ASPHALT = rgb('595a5b'),
  PATH = rgb('a6a39a'),
  RAIL = rgb('3f4346'),
  BARRIER = rgb('c6c8c6'),
  LINE = rgb('ebeae4'),
  LAMP = rgb('b5babb'),
  SIGN = rgb('2f6b4a'),
  BLACK = rgb('2b2d2e');

const SPAN = 42.7,
  NAV = 47.25, // half the navigation span
  FLANK = NAV + 59.6; // out to the end of the spans beside it
/** Station of pier n; 18 is the one that is gone. */
const pier = (n) => (n < 14 ? -FLANK - (13 - n) * SPAN : n > 15 ? FLANK + (n - 16) * SPAN : n === 14 ? -NAV : NAV);
const WEST = pier(0) - 8, // the land side of the western abutment
  SHORE = pier(22);
/** The road's centre line on the map, in this frame. */
const LINEUP = [
  [WEST, 0], [pier(0), 0], [0, 0], [330, 0], [370, 0], [385.4, -0.5], [410.1, -2.2], [438.3, -6.5], [464.4, -12.4], [496.6, -22.5], [518.4, -31.5], [534.1, -38.8], [553.2, -49.2], [566.4, -57.3], [598.7, -79.8], [612.7, -90.3],
];
const run = [WEST];
for (let i = 1; i < LINEUP.length; i++) run.push(run[i - 1] + Math.hypot(LINEUP[i][0] - LINEUP[i - 1][0], LINEUP[i][1] - LINEUP[i - 1][1]));
const EAST = run.at(-1);
const px = through(LINEUP.map((p, i) => [run[i], p[0]])),
  pz = through(LINEUP.map((p, i) => [run[i], p[1]]));
/** Top of the road at a station. */
const road = through([[WEST, 13.9], [-400, 29.4], [-110, 45.9], [-55, 48.2], [0, 49], [55, 48.2], [110, 45.9], [SHORE, 31.1], [430, 27.9], [EAST, 20.9]]);
const HALF = 9.75, // to the fascias
  LANES = 7.75;
/** Point at a station: u to the right of the centre line (+ south), dy over the road. */
const spot = (s, u, y) => {
  const a = Math.max(WEST, s - 0.5),
    b = Math.min(EAST, s + 0.5),
    dx = px(b) - px(a),
    dz = pz(b) - pz(a),
    l = Math.hypot(dx, dz);
  return [px(s) - (u * dz) / l, y, pz(s) + (u * dx) / l];
};
const at = (s, u, dy = 0) => spot(s, u, road(s) + dy);

const DEEP = 3.8, // from the road to the bottom of the girders in most spans
  EDGE = -1.35; // bottom of the fascia
/** From the road to the bottom of the girders. */
const depth = (s) => {
  const a = Math.abs(s);
  if (a <= NAV) return 3.3 + 2.5 * Math.pow(a / NAV, 2);
  if (a < FLANK) return DEEP + 2 * Math.pow((FLANK - a) / (FLANK - NAV), 2);
  if (s > pier(17) && s < pier(19)) return DEEP + 1.3 * Math.min(1, Math.max(0, (Math.min(s - pier(17), pier(19) - s) - 2) / 13));
  return s > SHORE ? 2.6 : DEEP;
};
const LANDING = steps(SHORE, EAST, 23); // piers of the curved approach on the eastern shore

function deck(out, detail) {
  const marks = [WEST, pier(0), -400, -230, pier(13), pier(14), 0, pier(15), pier(16), pier(17), pier(19), SHORE, 420, 450, 480, 520, 560, 600, EAST];
  const xs = detail === 0 ? [WEST, pier(6), pier(14), 0, pier(15), SHORE, 450, 530, EAST] : stations(marks, [0, 60, 30, 21.35][detail]);
  const top = ['road', ASPHALT],
    path = ['road', PATH],
    edge = ['concrete', FASCIA],
    under = ['concrete', UNDER];
  if (detail === 0) sweep(out, xs, (s) => mirrored([[EDGE, HALF], [0, HALF]]).map(([y, u]) => at(s, u, y)), [edge, top, edge, under], under);
  else {
    // Fascia, lower footway, kerb, road.
    const row = [edge, path, edge];
    sweep(out, xs, (s) => mirrored([[EDGE, HALF], [-0.2, HALF], [-0.2, LANES + 0.35], [0, LANES]]).map(([y, u]) => at(s, u, y)), [...row, top, ...[...row].reverse(), under]);
    for (const [s, d] of [[WEST, -1], [EAST, 1]]) face(out, 'concrete', [at(s, -HALF, EDGE), at(s, HALF, EDGE), at(s, HALF, -0.2), at(s, LANES, 0), at(s, -LANES, 0), at(s, -HALF, -0.2)], [d, 0, 0], UNDER);
  }
  if (detail === 0) return;
  const rail = (key, u, y, h, color) => {
    for (let i = 1; i < xs.length; i++) sheet(out, key, [at(xs[i - 1], u, y), at(xs[i], u, y), at(xs[i], u, y + h), at(xs[i - 1], u, y + h)], color);
  };
  for (const s of [-1, 1]) {
    const outer = s * (HALF - 0.1),
      inner = s * (LANES + 0.18);
    if (detail === 1) {
      rail('metal', outer, 0.1, 0.9, RAIL);
      continue;
    }
    for (const [y, h] of [[0, 0.08], [1.0, 0.1]]) rail('metal', outer, y, h, RAIL);
    for (const [y, h] of [[0.32, 0.18], [0.72, 0.18]]) rail('metal', inner, y, h, BARRIER);
    const pace = detail === 3 ? 3 : 8,
      w = detail === 3 ? 0.05 : 0.11;
    for (let x = WEST + 0.4; x < EAST; x += pace) {
      sheet(out, 'metal', [at(x - w, outer, -0.2), at(x + w, outer, -0.2), at(x + w, outer, 1.1), at(x - w, outer, 1.1)], RAIL);
      sheet(out, 'metal', [at(x - w, inner, 0), at(x + w, inner, 0), at(x + w, inner, 0.9), at(x - w, inner, 0.9)], BARRIER);
    }
    if (detail === 3) for (let x = WEST + 1; x < EAST; x += 1) sheet(out, 'metal', [at(x - 0.02, outer, 0.05), at(x + 0.02, outer, 0.05), at(x + 0.02, outer, 1.02), at(x - 0.02, outer, 1.02)], RAIL);
  }
  // Five lanes: solid lines beside the kerbs, dashes between.
  const w = detail === 3 ? 0.08 : 0.13;
  const flat = (a, b, u) => fan(out, 'paint', [at(a, u + w, 0.03), at(b, u + w, 0.03), at(b, u - w, 0.03), at(a, u - w, 0.03)], LINE);
  for (const u of [-7.45, 7.45]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], u);
  const [dash, gap] = detail === 3 ? [3, 9] : [9, 27];
  for (const u of [-4.47, -1.49, 1.49, 4.47]) for (let i = 1; i < xs.length; i++) for (let x = xs[i - 1] + 1; x + dash < xs[i]; x += dash + gap) flat(x, x + dash, u);
}

/** Longitudinal girders from pier to pier; the span between piers 17 and 19 is one steel box, deeper than the rest. */
function girders(out, detail) {
  const beams = [[-6.9, 6.9, 1], [-6.9, 6.9, 1], [-6.6, 6.6, 4], [-6.6, 6.6, 6]][detail];
  const strip = (a, b, step, list, color) => {
    const xs = detail === 0 ? step : stations([a, b], step);
    for (const [u0, u1] of list) {
      const look = ['concrete', color];
      sweep(out, xs, (s) => [at(s, u0, -depth(s)), at(s, u0, -0.9), at(s, u1, -0.9), at(s, u1, -depth(s))], [look, null, look, ['concrete', detail === 0 ? UNDER : color]]);
    }
  };
  const list = beams[2] === 1 ? [[beams[0], beams[1]]] : Array.from({ length: beams[2] }, (_, i) => beams[0] + ((beams[1] - beams[0]) * i) / (beams[2] - 1)).map((u) => [u - 0.32, u + 0.32]);
  if (detail === 0) {
    strip(0, 0, [WEST, pier(6), pier(13), -NAV, 0, NAV, FLANK, SHORE], list, GIRDER);
    return strip(0, 0, [SHORE, 450, 530, EAST], list, GIRDER);
  }
  strip(WEST, pier(13), 128.1, list, GIRDER);
  const fine = [0, 15, 10, 5][detail];
  strip(pier(13), pier(14), fine, list, GIRDER);
  strip(-NAV, NAV, fine, list, GIRDER);
  strip(pier(15), pier(16), fine, list, GIRDER);
  strip(pier(16), pier(17), 60, list, GIRDER);
  const a = pier(17),
    b = pier(19),
    boxes = detail === 1 ? [[-6.9, 6.9]] : [[-6.9, -1.2], [1.2, 6.9]];
  for (const [u0, u1] of boxes) {
    const look = ['metal', STEEL];
    sweep(out, [a, a + 2, a + 15, b - 15, b - 2, b], (s) => [at(s, u0, -depth(s)), at(s, u0, -0.9), at(s, u1, -0.9), at(s, u1, -depth(s))], [look, null, look, look]);
  }
  strip(b, SHORE - 0.01, 60, list, GIRDER);
  strip(SHORE + 0.01, EAST, 23, list, GIRDER);
}

/** A level rectangle square to the road: hx along it, hz across. */
const slab = (s, y, hx, hz, u = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => {
  const [a, b] = [spot(s, u + q * hz, y), spot(s, u + q * hz + 1, y)];
  return [a[0] + (b[2] - a[2]) * p * hx, y, a[2] - (b[0] - a[0]) * p * hx];
});
/** Six-sided pile cap, pointed up and down the river. */
const boat = (s, y, hx, hz, tip) => [[-1, 1 - tip], [0, 1], [1, 1 - tip], [1, tip - 1], [0, -1], [-1, tip - 1]].map(([p, q]) => {
  const a = spot(s, q * hz, y),
    b = spot(s, q * hz + 1, y);
  return [a[0] + (b[2] - a[2]) * p * hx, y, a[2] - (b[0] - a[0]) * p * hx];
});

function piers(out, detail) {
  for (let n = 1; n < 22; n++) {
    if (n === 18) continue;
    const s = pier(n),
      main = n === 14 || n === 15,
      top = road(s) - depth(s),
      hx = main ? 1.6 : 0.95,
      LEG = 4.45,
      hz = 1.35,
      [fx, fz, rim, crown] = main ? [7.6, 13.5, 4.1, 5] : n === 17 || n === 19 ? [6, 11, 1, 2.4] : [3.9, 10.8, 1, 2.3];
    if (detail === 0) {
      for (const u of [-LEG, LEG]) solid(out, 'concrete', [slab(s, 1.5, hx, hz, u), slab(s, top + 0.5, hx, hz, u)], PIER, { top: false });
      solid(out, main ? 'dark' : 'concrete', [slab(s, -6, fx, fz), slab(s, rim + 0.6, fx, fz)], main ? FENDER : FOOT);
      continue;
    }
    // Pile cap with a sloping top; timber fenders round the two of the ship channel.
    const tip = 0.16;
    if (main) {
      solid(out, 'dark', [boat(s, -6, fx, fz, tip), boat(s, rim, fx, fz, tip)], detail === 3 ? BLACK : FENDER, { top: false });
      solid(out, 'concrete', [boat(s, rim, fx, fz, tip), boat(s, crown, hx + 0.8, LEG + hz + 1, tip)], FOOT);
      if (detail === 3) for (const y of [0.05, 1.08, 2.11, 3.14]) solid(out, 'dark', [boat(s, y, fx + 0.22, fz + 0.22, tip), boat(s, y + 0.84, fx + 0.22, fz + 0.22, tip)], PLANK, { top: true, bottom: true });
    } else solid(out, 'concrete', [boat(s, -6, fx, fz, tip), boat(s, rim, fx, fz, tip), boat(s, crown, hx + 0.7, LEG + hz + 0.8, tip)], FOOT);
    // Crosshead with ends that lean in, on two legs with a waisted beam between them.
    const h = main ? 2.3 : 1.9,
      cap = [[-7.8, 0], [-7.2, -h], [7.2, -h], [7.8, 0]];
    const cross = (list, w, color, closed = true) => {
      const ring = (d) => list.map(([u, y]) => {
        const [a, b] = [spot(s, u, top + y), spot(s, u + 1, top + y)];
        return [a[0] + (b[2] - a[2]) * d, top + y, a[2] - (b[0] - a[0]) * d];
      });
      solid(out, 'concrete', [ring(-w), ring(w)], color, { top: closed, bottom: closed });
    };
    cross(cap, hx + 0.3, PIER);
    for (const u of [-LEG, LEG]) solid(out, 'concrete', [slab(s, crown - 1, hx, hz, u), slab(s, top - h, hx, hz, u)], PIER, { top: false });
    const e = LEG - hz;
    for (const q of [-1, 1]) cross([[q * e, -h - 1.05], [0, -h - 1.6], [0, -h - 2.9], [q * e, -h - 3.35]], hx - 0.25, PIER_SHADE, detail > 1);
  }
  // Walled piers at both shores.
  const block = (s, a, b, hz, foot) => {
    const y = road(s) - depth(s - 0.01);
    solid(out, 'concrete', [slab((a + b) / 2, foot, (b - a) / 2, hz), slab((a + b) / 2, y, (b - a) / 2, hz)], PIER);
    if (detail > 1) for (const u of [-hz, hz]) for (const q of [a + 0.6, b - 0.6]) solid(out, 'concrete', [slab(q, foot, 0.7, 0.3, u), slab(q, y, 0.7, 0.3, u)], PIER_SHADE);
  };
  block(pier(0), WEST, pier(0) + 2.5, 8.6, -6);
  block(SHORE, SHORE - 4, SHORE + 4, 8, -8);
  for (const s of LANDING.slice(1, -1)) {
    const top = road(s) - depth(s),
      foot = Math.min(top - 2, 20) - (s < 520 ? 24 : 8);
    if (detail === 0) {
      sheet(out, 'concrete', [spot(s, -4.6, foot), spot(s, 4.6, foot), spot(s, 6, top), spot(s, -6, top)], PIER);
      continue;
    }
    for (const u of [-3.7, 3.7]) solid(out, 'concrete', [slab(s, foot, 0.6, 0.9, u), slab(s, top - 1, 0.6, 0.9, u)], PIER, { top: false });
    solid(out, 'concrete', [slab(s, top - 1.1, 0.8, 5.6), slab(s, top - 0.55, 0.8, 6.7), slab(s, top, 0.8, 6.7)], PIER, { bottom: true });
  }
  // The abutment at the top of the bank.
  solid(out, 'concrete', [slab(EAST - 1.6, 8, 1.5, 9), slab(EAST - 1.6, road(EAST) + EDGE - 0.01, 1.5, 9)], PIER_SHADE);
}

/** Lamp standards, staggered on both sides, and the gantries of the lane signals. */
function furniture(out, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 6 : 3;
  for (let i = 0, s = WEST + 14; s < EAST; s += 28.4, i++) {
    const q = i % 2 ? 1 : -1,
      [x, y, z] = at(s, q * (LANES + 0.7), -0.2);
    post(out, 'metal', [x, z], y, y + 10, 0.11, n, LAMP, { r1: 0.07 });
    const tip = at(s, q * (LANES - 1.6), 10.1);
    beam(out, 'metal', [x, y + 9.95, z], tip, 0.09, 0.09, LAMP, { sides: 3 });
    beam(out, 'metal', tip, at(s, q * (LANES - 2.5), 10.1), 0.34, 0.16, LAMP, { ends: true });
  }
  for (const s of [WEST + 30, pier(7), pier(13), pier(16), SHORE + 20]) {
    const h = 6.6;
    for (const u of [-8, 8]) beam(out, 'metal', at(s, u, -0.2), at(s, u, h), 0.32, 0.32, LAMP, { ends: true });
    for (const y of [h - 0.15, h - 1.05]) beam(out, 'metal', at(s, -8, y), at(s, 8, y), 0.22, 0.22, LAMP);
    const boards = s < pier(1) || s > SHORE;
    for (const [i, u] of [-5.9, -2.95, 0, 2.95, 5.9].entries()) {
      const [p, q] = [at(s - 0.3, u - 0.45, h - 1.75), at(s + 0.3, u + 0.45, h - 0.95)];
      abox(out, 'metal', [Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2])], [Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2])], BLACK, { bottom: true });
      if (!boards) continue;
      const green = s < 0 ? i > 1 : i < 2,
        c = [at(s, u - 1.4, h - 0.85), at(s, u + 1.4, h + 0.75)];
      const [a, b] = [spot(s, u - 1.4, 0), spot(s, u + 1.4, 0)];
      sheet(out, 'paint', [[a[0], c[0][1], a[2]], [b[0], c[0][1], b[2]], [b[0], c[1][1], b[2]], [a[0], c[1][1], a[2]]], green ? SIGN : LINE);
    }
  }
}

function build(out, detail) {
  girders(out, detail);
  deck(out, detail);
  piers(out, detail);
  furniture(out, detail);
}
/** For the placement record and its checks. */
export const frame = { WEST, EAST, SHORE, HALF, road, at, pier };
export const parts = { girders, deck, piers, furniture };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['dark', 'concrete', 'metal', 'road', 'paint'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
