/**
 * Chenab Rail Bridge in the gorge of the Chenab, Reasi district, Jammu and Kashmir (2022): the highest railway bridge
 * of the world, a dark green steel arch of 467 m with the deck 359 m over the river bed. Two ribs lean together from
 * 30 m apart at the ground to 10.5 m at the crown. Each is a deep truss between broad chords, and the frames on the
 * arch and the tall trestles beside it stand in the same two leaning planes. The deck is a pair of steel girders with
 * slanting webs under a grating with one track. On the Kauri side it goes on over concrete piers and swings north.
 *
 * Frame: origin over the middle of the arch, +X south-east to Bakkal and Katra, -X north-west to Kauri and Srinagar,
 * +Z south-west; Y = 0 is the river bed, 359 m under the deck.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, mirrored, plate, sheet, solid, stations, steps, sweep } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.15 },
  deck: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0.1 },
  track: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.2 },
};
const STEEL = rgb('55635b'),
  CHORD = rgb('66756d'),
  WEB = rgb('4b5851'),
  GIRDER = rgb('5b6860'),
  DARK = rgb('353e39'),
  GRATING = rgb('a3a49d'),
  EDGE = rgb('8f9a92'),
  RAILING = rgb('3f5a48'),
  CONCRETE = rgb('b5ada0'),
  FOOTING = rgb('a49d92'),
  BED = rgb('5d625b'),
  SLEEPER = rgb('7d8078'),
  IRON = rgb('6b5f56'),
  MAST = rgb('8d9795');

const TOP = 359, // deck over the river bed
  SOFFIT = TOP - 6,
  BAY = 49.36, // between the frames on the arch
  EAST = 427, // abutment at Bakkal
  WEST = -888, // abutment at Kauri, along the track
  BEND = -693, // the curve starts here
  RADIUS = 636,
  WIDE = 6.75; // half the width of the deck

/** Point at s along the track and u to its south-western side. */
const at = (s, u = 0) => {
  if (s >= BEND) return [s, u];
  const w = (BEND - s) / RADIUS;
  return [BEND - (RADIUS + u) * Math.sin(w), (RADIUS + u) * Math.cos(w) - RADIUS];
};
/** Half the distance between the two leaning planes that hold ribs, frames and trestles. */
const lean = (y) => 5.25 + 0.0762 * (352 - y);
/** Top of the arch, its slope, and the depth of the ribs. */
const crown = (x) => 352 - 0.001694 * x * x - 8.6e-9 * Math.pow(x, 4);
const slope = (x) => -2 * 0.001694 * x - 4 * 8.6e-9 * Math.pow(x, 3);
const depth = (x) => 9.3 + 3.4 * Math.pow(x / 240, 2);
const LEFT = -238.5,
  RIGHT = 246;
const FRAMES = [-4, -3, -2, -1, 1, 2, 3, 4].map((k) => k * BAY);

/** Nodes of a rib: [x, y] on the top chord and across from it on the lower one. */
function nodes(detail) {
  const marks = [LEFT, ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((k) => detail || k).map((k) => k * BAY), RIGHT],
    pace = [60, 18, 8.4, 8.4][detail],
    xs = [marks[0]];
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [marks[i - 1], marks[i]],
      arc = Math.hypot(b - a, crown(b) - crown(a));
    xs.push(...steps(a, b, (b - a) / Math.max(1, Math.round(arc / pace))).slice(1));
  }
  return xs.map((x) => {
    const m = slope(x),
      l = Math.hypot(1, m),
      n = [m / l, -1 / l],
      p = (d) => [x + n[0] * d, crown(x) + n[1] * d];
    return { x, n, top: p(0.6), low: p(depth(x) - 0.6) };
  });
}

function arch(out, detail) {
  const list = nodes(detail),
    broad = [4, 4.4, 4.4, 4.4][detail],
    deep = [1.8, 1.4, 1.15, 1.15][detail];
  for (const q of [-1, 1]) {
    // Broad chords.
    for (const key of ['top', 'low']) {
      const ring = ({ n, [key]: [x, y] }) => {
        const z = q * lean(y),
          c = (d, u) => [x + (n[0] * d * deep) / 2, y + (n[1] * d * deep) / 2, z + (u * broad) / 2];
        return [c(1, -1), c(-1, -1), c(-1, 1), c(1, 1)];
      };
      const look = ['steel', key === 'top' ? CHORD : STEEL];
      for (let i = 1; i < list.length; i++) solid(out, 'steel', [ring(list[i - 1]), ring(list[i])], look[1], { top: false });
    }
    // The web: a post at every node and a diagonal in every panel, in two planes close to.
    const planes = detail === 3 ? [-1.7, 1.7] : [0],
      size = [2.2, 1.1, 0.72, 0.5][detail],
      options = { sides: detail < 2 ? 2 : 4 };
    const point = ([x, y], u) => [x, y, q * lean(y) + u];
    for (const u of planes)
      list.forEach((node, i) => {
        if (detail > 0) beam(out, 'steel', point(node.low, u), point(node.top, u), size, size, WEB, options);
        if (!i) return;
        const before = list[i - 1],
          up = node.x <= 0.01;
        beam(out, 'steel', point(up ? before.low : before.top, u), point(up ? node.top : node.low, u), size * 0.9, size * 0.9, WEB, options);
      });
    // A ladder lies in the groove of the top chord.
    if (detail === 3)
      for (let i = 1; i < list.length; i++) {
        const side = ({ n, top: [x, y] }, u) => [x - n[0] * 0.62, y - n[1] * 0.62, q * lean(y) + u];
        for (const u of [-0.3, 0.3]) beam(out, 'steel', side(list[i - 1], u), side(list[i], u), 0.1, 0.1, DARK, { sides: 3 });
        for (const t of [0.17, 0.5, 0.83]) beam(out, 'steel', side(list[i - 1], -0.3).map((v, m) => v + (side(list[i], -0.3)[m] - v) * t), side(list[i - 1], 0.3).map((v, m) => v + (side(list[i], 0.3)[m] - v) * t), 0.12, 0.12, DARK, { sides: 2 });
      }
  }
  // Bracing from rib to rib, over and under.
  const every = [2, 2, 2, 2][detail],
    some = list.filter((_, i) => i % every === 0),
    w = [1.2, 0.9, 0.5, 0.55][detail],
    how = { sides: detail < 2 ? 2 : detail === 2 ? 3 : 4 };
  for (const key of detail === 0 ? [] : ['top', 'low'])
    some.forEach((node, i) => {
      const [x, y] = node[key],
        z = lean(y) - 2;
      if (detail > 0) beam(out, 'steel', [x, y, -z], [x, y, z], w * 0.94, w * 0.94, STEEL, how);
      if (!i) return;
      const [x0, y0] = some[i - 1][key],
        z0 = lean(y0) - 2;
      beam(out, 'steel', [x0, y0, -z0], [x, y, z], w, w, WEB, how);
      if (detail > 0) beam(out, 'steel', [x0, y0, z0], [x, y, -z], w, w, WEB, how);
    });
}

/** Heights of the joints of a braced frame, from its head down: half a cross, then crosses about as high as wide. */
function joints(y0, y1, coarse) {
  const list = [y1];
  let y = y1 - lean(y1) * 1.05;
  while (y > y0 + lean(y) * 0.9) {
    list.push(y);
    y -= lean(y) * 2.15 * coarse;
  }
  list.push(y0);
  return list;
}

/** Legs and crosses in the leaning planes at x; `apart(y)` is half the distance of the legs along the bridge, or 0. */
function trestle(out, x, y0, y1, apart, leg, detail) {
  // From afar the legs of a trestle run together in each plane.
  if (detail === 0 && apart) return trestle(out, x, y0, y1, null, [2.4, 0.8], 0);
  const [hx, hz] = leg;
  const sides = apart ? [-1, 1] : [0];
  const px = (y, s) => x + (apart ? s * apart(y) : 0);
  for (const s of sides)
    for (const q of [-1, 1]) {
      const ring = (y) => plate(px(y, s), y, q * lean(y), hx, hz);
      solid(out, 'steel', [ring(y0), ring(y1)], STEEL, { bottom: true, top: detail > 0 });
    }
  const list = joints(y0, y1, [3, 1.8, 1, 1][detail]),
    size = [1.1, 1, 0.75, 0.75][detail] * (apart ? 0.9 : 1.15),
    how = { sides: detail < 2 ? 2 : 4 };
  const across = (s, a, b, w, color) => beam(out, 'steel', [px(a, s), a, -lean(a) + hz], [px(b, s), b, lean(b) - hz], w, w, color, how);
  for (const s of sides)
    for (let i = 1; i < list.length; i++) {
      const [b, a] = [list[i - 1], list[i]];
      if (detail === 0) {
        across(s, i % 2 ? a : b, i % 2 ? b : a, size * 1.3, WEB);
        continue;
      }
      if (i === 1) {
        // Half a cross under the head.
        for (const q of [-1, 1]) beam(out, 'steel', [px(a, s), a, q * (lean(a) - hz)], [px(b, s), b - 0.4, q * 0.5], size, size, WEB, how);
        continue;
      }
      across(s, a, b, size, WEB);
      across(s, b, a, size, WEB);
      if (detail > 1 && apart) across(s, (a + b) / 2, (a + b) / 2, size * 0.8, STEEL);
    }
  if (!apart || detail < 1) return;
  // Zigzag along the bridge.
  for (const q of [-1, 1]) {
    const fine = list.flatMap((y, i) => (i && detail > 1 ? [(list[i - 1] + y) / 2, y] : [y]));
    for (let i = 1; i < fine.length; i++) {
      const [b, a] = [fine[i - 1], fine[i]],
        s = i % 2 ? 1 : -1;
      beam(out, 'steel', [px(b, s), b, q * lean(b)], [px(a, -s), a, q * lean(a)], size * 0.7, size * 0.7, WEB, how);
      if (detail === 3) beam(out, 'steel', [px(a, -1), a, q * lean(a)], [px(a, 1), a, q * lean(a)], size * 0.62, size * 0.62, STEEL, how);
    }
  }
}

/** Crosshead and gangway under the deck. */
function head(out, x, reach, detail) {
  if (detail === 0) return;
  abox(out, 'steel', [x - reach, 350.6, -6.2], [x + reach, 352.9, 6.2], STEEL, { bottom: true });
  if (detail < 2) return;
  const [gx, gz] = [reach + 1.1, 7.9];
  abox(out, 'steel', [x - gx, 351.1, -gz], [x + gx, 351.3, gz], DARK, { bottom: true });
  const rail = (a, b) => {
    for (const h of detail === 3 ? [0.55, 1.1] : [1]) beam(out, 'steel', [a[0], 351.3 + h, a[1]], [b[0], 351.3 + h, b[1]], 0.07, detail === 3 ? 0.07 : 0.16, RAILING, { sides: detail === 3 ? 3 : 2 });
    if (detail === 3) for (const t of [0, 1 / 3, 2 / 3, 1]) beam(out, 'steel', [a[0] + (b[0] - a[0]) * t, 351.3, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * t, 352.4, a[1] + (b[1] - a[1]) * t], 0.07, 0.07, RAILING, { sides: 3 });
  };
  for (const q of [-1, 1]) {
    rail([x - gx, q * gz], [x + gx, q * gz]);
    for (const s of [-1, 1]) rail([x + s * gx, q * 6.4], [x + s * gx, q * gz]);
  }
}

/** Steel trestles beside the arch: place, foot and depth of the concrete under it. */
const TRESTLES = [[-313.8, 296, 272], [-246.8, 241, 186], [246.8, 221, 186], [312.8, 268.5, 251.5], [378.8, 316, 299]];
/** Concrete piers of the approach at Kauri: distance along the track and ground over the river bed. */
const PIERS = [309, 326, 330, 330, 329, 327, 320, 314, 311, 309, 318].map((y, k) => [-358 - 48.18 * k, y]);

function piers(out, detail) {
  for (const [x, foot, base] of TRESTLES) {
    trestle(out, x, foot, 351, (y) => 3.5 + (351 - y) * 0.014, [0.75, 0.6], detail);
    head(out, x, 4.6, detail);
    const inner = x === 246.8 ? -0.5 : -7.8,
      z = lean(foot);
    if (detail === 0) abox(out, 'concrete', [x - 6, base, -z - 3], [x + 6, foot, z + 3], CONCRETE, { bottom: true });
    else for (const q of [-1, 1]) abox(out, 'concrete', [x + inner, base, Math.min(q * (z - 4), q * (z + 4))], [x + 7.8, foot + 0.02, Math.max(q * (z - 4), q * (z + 4))], CONCRETE, { bottom: true });
  }
  for (const x of FRAMES) {
    if (detail === 0 && Math.abs(x) < 60) continue;
    trestle(out, x, crown(x) - 1, 351, null, [1.2, 0.62], detail);
    head(out, x, 1.9, detail);
  }
  if (detail > 0) for (const q of [-1, 1]) abox(out, 'steel', [-1.6, 351.5, q * 5.25 - 1], [1.6, SOFFIT, q * 5.25 + 1], STEEL, { bottom: true });
  // The abutments of the arch: 50 m wide, with a face square to the ribs.
  for (const [x, s] of [[LEFT, -1], [RIGHT, 1]]) {
    const m = slope(x),
      l = Math.hypot(1, m),
      d = depth(x) + 0.4,
      [a, b] = [[x - (m / l) * -0.4, crown(x) + 0.4 / l], [x + (m / l) * d, crown(x) - d / l]];
    const outline = [a, b, [b[0], 178], [a[0] + s * 1.4, 178], [a[0] + s * 1.4, a[1]]];
    const flat = (z) => outline.map(([px, py]) => [px, py, z]);
    solid(out, 'concrete', [flat(-25), flat(25)], FOOTING, { bottom: true });
  }
  // Concrete piers with flaring heads.
  PIERS.forEach(([s, ground]) => {
    const ring = (y, hs, hu) => [[-hs, -hu], [hs, -hu], [hs, hu], [-hs, hu]].map(([a, u]) => {
      const [px, pz] = at(s + a, u);
      return [px, y, pz];
    });
    const y = SOFFIT - 1;
    if (detail === 0) return solid(out, 'concrete', [ring(ground - 9, 1.9, 3.4), ring(SOFFIT, 1.9, 3.4)], CONCRETE, { top: false, bottom: true });
    if (detail === 1) return solid(out, 'concrete', [ring(ground - 9, 1.9, 3), ring(y - 7, 1.9, 3), ring(SOFFIT, 2.5, 5.6)], CONCRETE, { top: false, bottom: true });
    solid(out, 'concrete', [ring(ground - 9, 1.9, 3), ring(y - 7, 1.9, 3), ring(y - 2, 2.5, 5.6), ring(y, 2.5, 5.6)], CONCRETE, { bottom: true });
    if (detail > 1) {
      solid(out, 'concrete', [ring(ground - 9, 4.5, 5.5), ring(ground + 0.4, 4.5, 5.5)], FOOTING, { bottom: true });
      for (const u of [-3.9, 3.9]) solid(out, 'steel', [ring(y, 0.8, 0.8), ring(SOFFIT + 0.1, 0.8, 0.8)].map((r) => r.map(([px, py, pz]) => {
        const [cx, cz] = at(s, u),
          [ox, oz] = at(s, 0);
        return [px + cx - ox, py, pz + cz - oz];
      })), DARK, { top: false });
    }
  });
  // Abutments of the whole bridge: a wall under the end of the girders and wings behind it.
  for (const [s, d, base] of [[EAST, 1, 334], [WEST, -1, 326]]) {
    const ring = (y) => [[0, -7.4], [d * 9, -7.4], [d * 9, 7.4], [0, 7.4]].map(([a, u]) => {
      const [px, pz] = at(s + a, u);
      return [px, y, pz];
    });
    solid(out, 'concrete', [ring(base), ring(TOP - 0.1)], CONCRETE, { bottom: true });
  }
}

function deck(out, detail) {
  const xs = detail === 0 ? [WEST, -790, BEND, EAST] : stations([WEST, BEND, 0, EAST], [0, 65, 48, 24.6][detail]);
  const row = (points) => (s) => points.map(([y, u]) => {
    const [x, z] = at(s, u);
    return [x, TOP + y, z];
  });
  const web = ['steel', GIRDER],
    under = ['steel', DARK],
    edge = ['steel', EDGE],
    top = ['deck', GRATING],
    flange = ['steel', STEEL];
  if (detail < 2) sweep(out, xs, row(mirrored([[-6, 4.7], [0, WIDE]])), [web, top, web, under], under);
  else sweep(out, xs, row(mirrored([[-1.3, 3.5], [-5.9, 3.7], [-6, 4.7], [-0.7, 6.4], [-0.62, WIDE], [0, WIDE]])), [under, flange, web, under, edge, top, edge, under, web, flange, under, under]);
  if (detail === 0) return;
  if (detail > 1) for (const s of steps(WEST + 0.3, EAST - 0.3, detail === 3 ? 8.2 : 24.6)) {
    // Cross frames between the girders.
    const [a, b, c, d] = row([[-5.4, -3.6], [-5.4, 3.6], [-1.4, 3.45], [-1.4, -3.45]])(s);
    sheet(out, 'steel', [a, b, b.map((v, i) => (i === 1 ? v + 0.9 : v)), a.map((v, i) => (i === 1 ? v + 0.9 : v))], STEEL);
    if (detail === 3) for (const [p, q] of [[a, c], [b, d]]) beam(out, 'steel', p, q, 0.3, 0.3, STEEL, { sides: 3 });
  }
  furniture(out, detail, xs, row);
}

/** Track, railings and the portals that carry the wire. */
function furniture(out, detail, xs, row) {
  const strip = (key, u0, u1, y, color) => {
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [row([[y, u0], [y, u1]])(xs[i - 1]), row([[y, u0], [y, u1]])(xs[i])];
      fan(out, key, [a[1], b[1], b[0], a[0]], color);
    }
  };
  strip('track', -1.7, 1.7, 0.05, BED);
  if (detail === 1) {
    for (const u of [-6.6, 6.6]) for (let i = 1; i < xs.length; i++) sheet(out, 'steel', [xs[i - 1], xs[i]].flatMap((s, k) => (k ? row([[1.2, u], [0, u]])(s) : row([[0, u], [1.2, u]])(s))), RAILING);
    return;
  }
  if (detail === 3) {
    for (const s of steps(WEST + 0.5, EAST - 0.5, 1.3)) {
      const p = row([[0.12, -1.35], [0.12, 1.35]]);
      const [a, b, c, d] = [...p(s - 0.13), ...p(s + 0.13)];
      fan(out, 'track', [b, d, c, a], SLEEPER);
    }
    for (const u of [-0.87, 0.87]) sweep(out, xs, row([[0.12, u - 0.06], [0.32, u - 0.06], [0.32, u + 0.06], [0.12, u + 0.06]]), [['track', IRON], ['track', MAST], ['track', IRON], null]);
    // Edges of the grating beside the sunken track.
    for (const u of [-1.78, 1.78]) sweep(out, xs, row([[0.02, u - 0.08], [0.22, u - 0.08], [0.22, u + 0.08], [0.02, u + 0.08]]), [['track', DARK], ['track', DARK], ['track', DARK], null]);
  } else for (const u of [-0.87, 0.87]) strip('track', u - 0.09, u + 0.09, 0.16, MAST);
  for (const q of [-1, 1]) {
    const u = q * 6.55;
    for (const h of detail === 3 ? [0.45, 0.85, 1.25] : [0.65, 1.2])
      for (let i = 1; i < xs.length; i++) beam(out, 'steel', row([[h, u]])(xs[i - 1])[0], row([[h, u]])(xs[i])[0], 0.07, detail === 3 ? 0.08 : 0.14, RAILING, { sides: 2 });
    for (const s of steps(WEST, EAST, detail === 3 ? 2.5 : 12)) {
      const w = detail === 3 ? 0.06 : 0.14;
      sheet(out, 'steel', [...row([[0, u], [1.28, u]])(s - w), ...row([[1.28, u], [0, u]])(s + w)], RAILING);
    }
  }
  for (let s = 24.7 - 18 * BAY; s < EAST; s += BAY) {
    const p = (y, u, ds = 0) => row([[y, u]])(s + ds)[0];
    for (const q of [-1, 1]) {
      beam(out, 'steel', p(0, q * 5.7), p(8, q * 5.7), 0.4, 0.4, MAST, { ends: true, sides: detail === 3 ? 4 : 3 });
      if (detail === 3) beam(out, 'steel', p(6.4, q * 5.6), p(7.6, q * 4.2), 0.14, 0.14, MAST, { sides: 3 });
    }
    if (detail === 2) beam(out, 'steel', p(7.6, -5.6), p(7.6, 5.6), 0.5, 0.6, MAST, { sides: 3 });
    else {
      for (const y of [7.25, 7.9]) for (const ds of [-0.22, 0.22]) beam(out, 'steel', p(y, -5.6, ds), p(y, 5.6, ds), 0.1, 0.1, MAST, { sides: 3 });
      for (let i = 0; i < 12; i++) beam(out, 'steel', p(i % 2 ? 7.25 : 7.9, -5.5 + (11 * i) / 12, 0.22), p(i % 2 ? 7.9 : 7.25, -5.5 + (11 * (i + 1)) / 12, 0.22), 0.07, 0.07, MAST, { sides: 2 });
      // Drop post and arm to the wire.
      beam(out, 'steel', p(7.25, 2.4), p(5.2, 2.4), 0.18, 0.18, MAST, { sides: 3 });
      beam(out, 'steel', p(6.9, 2.4), p(6.6, 0), 0.08, 0.08, MAST, { sides: 3 });
      beam(out, 'steel', p(5.4, 2.4), p(5.9, 0), 0.08, 0.08, MAST, { sides: 3 });
    }
  }
  if (detail === 3) for (const y of [5.75, 6.6]) for (let i = 1; i < xs.length; i++) beam(out, 'steel', row([[y, 0]])(xs[i - 1])[0], row([[y, 0]])(xs[i])[0], 0.03, 0.035, DARK, { sides: 2 });
}

function build(out, detail) {
  piers(out, detail);
  arch(out, detail);
  deck(out, detail);
}
/** For the placement record and its checks. */
export const frame = { TOP, EAST, WEST, WIDE, at, PIERS, TRESTLES };
export const parts = { piers, arch, deck };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'steel', 'deck', 'track'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
