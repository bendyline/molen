/**
 * Sarawak State Museum, Kuching: the old building of 1891 (wing of 1911), as it stands since the restoration that began
 * in 2017. A long two-storey plastered brick house, 160 by 44 feet, of three gabled cross wings joined by two ranges of
 * five bays, with shaped gables, quoins, lattice-topped windows, dormers and a concrete drive-in porch.
 *
 * Frame (footprint.json): origin in the middle of the mapped outline, +Z to the north-north-east (the porch side), +X to
 * the west-north-west. Lengths come from camera positions solved on six photographs with the published length and width.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, alongOf, arch, bars, block, dash, face, flat, looking, mix, mould, offset, outOf, pane, pick, range, rod, shift, strip, stud, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  metal: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const WALL = rgb('ecebe6'),
  SHADE = rgb('cfd0ce'),
  TRIM = rgb('b4bcc7'),
  MOULD = rgb('acacb0'),
  STONE = rgb('d5d7d8'),
  SLATE = rgb('595e6b'),
  RIDGE = rgb('4c505a'),
  GUTTER = rgb('6e737a'),
  FRAME = rgb('eceeee'),
  DARK = rgb('2b3035'),
  PALE = rgb('4a5258'),
  LEAF = rgb('2a2b2d'),
  IRON = rgb('33383c'),
  SOFFIT = rgb('c4c6c6'),
  PORCH = rgb('e6e5de');

const D = 6.68, // face of the wings
  R = 6.46, // face of the ranges
  L = 24.4,
  FOOT = -1.1,
  STRING = 3.7,
  EAVE = 8.6,
  TOP = 12.15,
  OUT = 7.3,
  RAKE = (TOP - EAVE) / OUT,
  BACK = 6.28; // back of the gable walls
const WINGS = [
  { g: -20.95, half: 3.45, foot: 8.6, tip: 12.55, end: -1 },
  { g: -0.55, half: 4.1, foot: 9.2, tip: 13.55, end: 0 },
  { g: 20.62, half: 3.78, foot: 8.6, tip: 12.55, end: 1 },
];
const RANGES = [[-17.5, -4.65], [3.55, 16.84]];
const FACES = [{ F: looking.front(0), s: 1 }, { F: looking.back(0), s: -1 }];
const PLAN = [[L, D], ...[[16.84, 3.55], [-4.65, -17.5]].flatMap(([a, b]) => [[a, D], [a, R], [b, R], [b, D]]), [-L, D], [-L, -D], ...[[-17.5, -4.65], [3.55, 16.84]].flatMap(([a, b]) => [[a, -D], [a, -R], [b, -R], [b, -D]]), [L, -D]];
const BAYS = { front: [[-16, -13.55, -11.1, -8.65, -6.2], [5.3, 7.8, 10.25, 12.7, 15.2]], back: [[-15.95, -13.45, -11.1, -8.73, -6.3], [5.2, 7.68, 10.03, 12.45, 14.95]] };

/** A wall of two storeys with the openings of each. */
function storeys(out, F, a, b, top, lower, upper, d) {
  if (d < 2) return flat(out, 'wall', F, a, b, FOOT, top, 0, WALL);
  const steps = d === 3 ? 4 : 2;
  flat(out, 'wall', F, a, b, FOOT, 0, 0, WALL);
  wall(out, 'wall', F, a, b, 0, STRING + 0.1, lower, WALL, { steps });
  wall(out, 'wall', F, a, b, STRING + 0.1, top, upper, WALL, { steps });
}
/** Quoins up a corner: alternate long and short blocks from y to Y; `into` is the direction along the wall away from the corner. */
function quoins(out, F, u, into, y, Y, d) {
  const put = (a, b, p, q, o) => { const [l, r] = a < b ? [a, b] : [b, a]; if (d === 3) stud(out, 'trim', F, l, r, p, q, 0, o, TRIM, { bottom: true }); else flat(out, 'trim', F, l, r, p, q, o, TRIM); };
  if (d < 2) return put(u, u + into * 0.7, y, Y, 0.04);
  const n = Math.round((Y - y) / 0.37),
    h = (Y - y) / n;
  for (const i of range(n)) put(u - into * (d === 3 ? 0.06 : 0), u + into * (i % 2 ? 0.52 : 0.92), y + i * h + 0.02, y + (i + 1) * h - 0.02, 0.06);
}
/** Quoined jambs either side of an opening. */
function jambs(out, F, u, half, y, Y, wide, d) {
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [u - half - wide, u - half] : [u + half, u + half + wide];
    if (d < 2) { if (d === 1) flat(out, 'trim', F, a, b, y, Y, 0.03, TRIM); continue; }
    const n = Math.max(3, Math.round((Y - y) / 0.29)),
      h = (Y - y) / n;
    for (const i of range(n)) {
      const k = i % 2 ? 0.05 : 0,
        [p, q] = s < 0 ? [a + k, b] : [a, b - k];
      if (d === 3) stud(out, 'trim', F, p, q, y + i * h + 0.014, y + (i + 1) * h - 0.014, 0, 0.06, TRIM);
      else flat(out, 'trim', F, p, q, y + i * h + 0.02, y + (i + 1) * h - 0.02, 0.04, TRIM);
    }
  }
}
const sill = (out, F, u, half, y, d, h = 0.16) => { if (d > 1) stud(out, 'trim', F, u - half, u + half, y - h, y, 0, 0.13, MOULD, { bottom: true }); else if (d) flat(out, 'trim', F, u - half, u + half, y - h, y, 0.04, MOULD); };
/** A moulded hood: a narrow foot spreading to a broad top. */
function hood(out, F, u, half, y, h, d, proud = 0.24) {
  if (d === 0) return;
  if (d === 1) return flat(out, 'trim', F, u - half, u + half, y, y + h, 0.05, MOULD);
  const rows = d === 3 ? [[-0.16, 0.03, 0], [-0.1, 0.09, 0.35], [-0.09, 0.12, 0.4], [-0.02, proud - 0.04, 0.8], [0, proud, 0.84], [0, proud, 1]] : [[-0.16, 0.04, 0], [0, proud, 0.8], [0, proud, 1]];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, p, s] = rows[i],
      [b, q, t] = rows[i + 1],
      [y0, y1] = [y + h * s, y + h * t];
    quad4(out, 'trim', F.P(u - half - a, y0, p), F.P(u + half + a, y0, p), F.P(u + half + b, y1, q), F.P(u - half - b, y1, q), MOULD);
    for (const k of SIDES) face(out, 'trim', [F.P(u + k * (half + a), y0, 0), F.P(u + k * (half + a), y0, p), F.P(u + k * (half + b), y1, q), F.P(u + k * (half + b), y1, 0)], alongOf(F, k), MOULD);
  }
  face(out, 'trim', [F.P(u - half, y + h, 0), F.P(u + half, y + h, 0), F.P(u + half, y + h, proud), F.P(u - half, y + h, proud)], UP, MOULD);
  face(out, 'trim', [F.P(u - half + 0.16, y, 0), F.P(u + half - 0.16, y, 0), F.P(u + half - 0.16, y, 0.03), F.P(u - half + 0.16, y, 0.03)], DOWN, MOULD);
}
/** Casement glazing in a flat opening: `lights` side by side, `rows` of panes, a lattice band above `transom`. */
function casement(out, F, { u, half, low, spring }, d, { lights = 2, rows = 3, transom = 0, cols = 2, depth = -0.17 } = {}) {
  if (d === 0) return flat(out, 'glass', F, u - half, u + half, low, spring, 0.03, DARK);
  if (d === 1) {
    flat(out, 'glass', F, u - half, u + half, low, spring, 0.03, DARK);
    for (const i of range(lights - 1)) { const c = u - half + ((i + 1) * 2 * half) / lights; flat(out, 'white', F, c - 0.06, c + 0.06, low, spring, 0.05, FRAME); }
    if (transom) flat(out, 'white', F, u - half, u + half, transom - 0.05, transom + 0.05, 0.05, FRAME);
    return;
  }
  const H = { u, half, low, spring, kind: 'flat' },
    line = arch(H),
    w = (2 * half) / lights,
    ribs = range(lights + 1).map((i) => u - half + i * w);
  strip(out, 'wall', F, line, line, 0, depth, SHADE);
  pane(out, 'glass', F, line, depth, DARK, 'flat');
  const put = (a, b, y, Y, q) => (d === 3 ? stud(out, 'white', F, a, b, y, Y, depth, depth + q, FRAME, { bottom: true }) : flat(out, 'white', F, a, b, y, Y, depth + q, FRAME));
  ribs.forEach((c, i) => put(c - (i ? 0.05 : 0), c + (i < lights ? 0.05 : 0), low, spring, 0.07));
  put(u - half, u + half, low, low + 0.07, 0.06);
  put(u - half, u + half, spring - 0.07, spring, 0.06);
  if (transom) put(u - half, u + half, transom - 0.05, transom + 0.05, 0.065);
  const head = transom || spring - 0.07;
  for (const i of range(lights)) {
    const a = ribs[i] + 0.05,
      b = ribs[i + 1] - 0.05,
      G = shift(F, depth);
    for (const j of range(cols - 1)) { const c = mix(a, b, (j + 1) / cols); flat(out, 'white', G, c - 0.018, c + 0.018, low, head, 0.03, FRAME); }
    for (const j of range(rows - 1)) { const y = mix(low + 0.07, head, (j + 1) / rows); flat(out, 'white', G, a, b, y - 0.018, y + 0.018, 0.028, FRAME); }
    if (!transom) continue;
    const y0 = transom + 0.05,
      y1 = spring - 0.07,
      n = d === 3 ? 5 : 2,
      h = y1 - y0,
      q = (b - a) / n;
    // Diagonals across the top light, clipped to its frame.
    for (const s of SIDES)
      for (let k = -Math.ceil(h / q); k < n + Math.ceil(h / q); k++) {
        const x0 = a + (k + 0.5) * q,
          X = x0 + s * h,
          t0 = Math.max(0, Math.min(1, s > 0 ? (a - x0) / h : (x0 - b) / h)),
          t1 = Math.max(0, Math.min(1, s > 0 ? (b - x0) / h : (x0 - a) / h));
        if (t1 - t0 < 0.05) continue;
        dash(out, 'white', G, [mix(x0, X, t0), mix(y0, y1, t0)], [mix(x0, X, t1), mix(y0, y1, t1)], d === 3 ? 0.012 : 0.02, 0.03, FRAME);
      }
  }
}
/** A pair of small round-arched windows with quoined surrounds on one sill; `blind` ones are walled up. */
const pairOf = (u) => SIDES.map((s) => ({ u: u + s * 0.72, half: 0.38, low: 0.88, spring: 2.02, kind: 'round' }));
function pair(out, F, u, d, { blind = false } = {}) {
  for (const H of pairOf(u)) {
    if (d === 0) { if (!blind) flat(out, 'glass', F, H.u - 0.3, H.u + 0.3, H.low, H.spring, 0.03, DARK); continue; }
    const st = pick(d, 1, 2, 2, 4),
      line = arch(H, st),
      depth = blind ? -0.16 : -0.24;
    if (d === 1) { pane(out, blind ? 'wall' : 'glass', F, line, 0.03, blind ? SHADE : DARK, 'round'); }
    else {
      strip(out, 'wall', F, line, line, 0, depth, SHADE);
      pane(out, 'wall', F, line, depth, blind ? WALL : SHADE, 'round');
      if (!blind) {
        const a = H.u - 0.24, b = H.u + 0.24, y = H.low + 0.04, Y = H.spring - 0.12;
        flat(out, 'glass', F, a, b, y, Y, depth + 0.02, DARK);
        for (const [p, q, r, s] of [[a - 0.05, a, y, Y], [b, b + 0.05, y, Y], [a, b, Y - 0.02, Y + 0.05], [a, b, mix(y, Y, 0.5) - 0.025, mix(y, Y, 0.5) + 0.025]]) flat(out, 'white', F, p, q, r, s, depth + 0.045, FRAME);
      }
    }
    // Blocks up the jambs and voussoirs round the head.
    const w = 0.2;
    if (d > 1) {
      const n = 4, h = (H.spring - H.low) / n;
      for (const s of SIDES) for (const i of range(n)) {
        const k = i % 2 ? 0.05 : 0,
          [p, q] = s < 0 ? [H.u - H.half - w + k, H.u - H.half] : [H.u + H.half, H.u + H.half + w - k];
        if (d === 3) stud(out, 'trim', F, p, q, H.low + i * h + 0.012, H.low + (i + 1) * h - 0.012, 0, 0.06, TRIM);
        else flat(out, 'trim', F, p, q, H.low + i * h + 0.015, H.low + (i + 1) * h - 0.015, 0.04, TRIM);
      }
      const m = d === 3 ? 7 : 5;
      for (const i of range(m)) {
        const a0 = Math.PI * (1 - (i + 0.05) / m), a1 = Math.PI * (1 - (i + 0.95) / m),
          at = (r, a, q) => F.P(H.u + r * Math.cos(a), H.spring + r * Math.sin(a), q),
          [r0, r1, q] = [H.half, H.half + w, d === 3 ? 0.06 : 0.04];
        quad4(out, 'trim', at(r1, a0, q), at(r0, a0, q), at(r0, a1, q), at(r1, a1, q), TRIM);
        if (d === 3) quad4(out, 'trim', at(r1, a0, 0), at(r1, a0, q), at(r1, a1, q), at(r1, a1, 0), TRIM);
      }
    } else strip(out, 'trim', F, arch({ ...H, half: H.half + w }, st), line, 0.03, 0.03, TRIM);
  }
  sill(out, F, u, 1.42, 0.88, d, 0.18);
}
/** A little stone bud on a neck. */
function bud(out, [x, z], y, k, d) {
  if (d === 0) return;
  const rows = pick(d, [], [[0, 0.16], [0.42, 0.13], [0.8, 0]], [[0, 0.17], [0.22, 0.08], [0.36, 0.2], [0.8, 0]], [[0, 0.2], [0.12, 0.2], [0.16, 0.09], [0.24, 0.08], [0.3, 0.16], [0.42, 0.2], [0.55, 0.15], [0.82, 0]]);
  turn(out, 'trim', [x, z], rows.map(([v, r]) => [y + v * k, r * k]), pick(d, 4, 4, 6, 8), STONE, { capTop: false });
}

/** The front of one wing: storeys, cornice and shaped gable. `s` is the side it looks to. */
function wingFront(out, w, side, d) {
  const F = shift(side.F, D),
    c = w.g * side.s,
    [a, b] = [c - w.half, c + w.half],
    front = side.s > 0,
    upper = { u: c, half: w.end ? 0.98 : 1.08, low: 4.97, spring: 6.95, kind: 'flat' },
    centre = !w.end,
    door = centre && front ? { u: c - 0.1, half: 1.3, low: 0.05, spring: 2.65, kind: 'flat' } : null,
    blind = front && w.end === 1,
    pairs = door ? [] : pairOf(c),
    line = w.foot - 0.42;
  storeys(out, F, a, b, line, door ? [door] : pairs, [upper], d);
  casement(out, F, upper, d, { lights: 3, transom: 6.36 });
  jambs(out, F, c, upper.half, upper.low, upper.spring + 0.05, 0.55, d);
  sill(out, F, c, upper.half + 0.6, upper.low, d, 0.2);
  hood(out, F, c, upper.half + 0.68, 7.25, 0.32, d, 0.3);
  if (door) {
    if (d < 2) flat(out, 'door', F, door.u - 1.3, door.u + 1.3, 0, door.spring, 0.03, LEAF);
    else {
      const l = arch(door);
      strip(out, 'wall', F, l, l, 0, -0.3, SHADE);
      pane(out, 'door', F, l, -0.3, LEAF, 'flat');
      // The folding grille across it.
      const n = d === 3 ? 22 : 8;
      for (const i of range(n + 1)) { const u = mix(door.u - 1.28, door.u + 1.28, i / n); flat(out, 'metal', F, u - 0.012, u + 0.012, 0.06, 2.6, -0.24, rgb('6b6f72')); }
      if (d === 3) for (const i of range(n)) for (const j of range(4)) for (const s of SIDES) { const p = mix(door.u - 1.28, door.u + 1.28, i / n), q = mix(door.u - 1.28, door.u + 1.28, (i + 1) / n), y = 0.2 + j * 0.62; dash(out, 'metal', F, [s > 0 ? p : q, y], [s > 0 ? q : p, y + 0.5], 0.008, -0.235, rgb('6b6f72')); }
    }
    jambs(out, F, door.u, 1.3, 0.02, 2.65, 0.75, d);
  } else pair(out, F, c, d, { blind });
  for (const [u, k] of [[a, 1], [b, -1]]) { quoins(out, F, u, k, 0, STRING, d); quoins(out, F, u, k, STRING + 0.27, line, d); }

  // Cornice at the gable's foot.
  if (d > 0) {
    const rows = d === 3 ? [[0.02, 0], [0.1, 0.1], [0.1, 0.16], [0.24, 0.3], [0.3, 0.33], [0.3, 0.42]] : [[0.02, 0], [0.3, 0.3], [0.3, 0.42]];
    for (let i = 0; i + 1 < rows.length; i++) {
      const [[p, y], [q, Y]] = [rows[i], rows[i + 1]];
      quad4(out, 'trim', F.P(a - p, line + y, p), F.P(b + p, line + y, p), F.P(b + q, line + Y, q), F.P(a - q, line + Y, q), MOULD);
      for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'trim', [F.P(u + k * p, line + y, -0.45), F.P(u + k * p, line + y, p), F.P(u + k * q, line + Y, q), F.P(u + k * q, line + Y, -0.45)], alongOf(F, k), MOULD);
    }
    face(out, 'trim', [F.P(a - 0.3, w.foot, -0.45), F.P(b + 0.3, w.foot, -0.45), F.P(b + 0.3, w.foot, 0.3), F.P(a - 0.3, w.foot, 0.3)], UP, MOULD);
  }
  gable(out, F, c, w, d);
}
/** A shaped gable: raking sides up to square shoulders, then a steeper point, coped, with buds at the feet and the tip. */
function gable(out, F, c, w, d) {
  const y0 = d ? w.foot : w.foot - 0.42,
    k = w.tip - w.foot,
    sh = w.tip - 1.42,
    [p, q] = [w.half * 0.57, 1.45],
    foot = w.half - 0.42,
    half = [[foot, w.foot + k * 0.24], [p, sh - 0.55], [p, sh], [q, sh], [0, w.tip]];
  const profile = [...half.map(([u, y]) => [c - u, y]), ...half.slice(0, -1).reverse().map(([u, y]) => [c + u, y])];
  const win = d > 1 ? { u: c, half: 0.42, low: w.tip - 3.42, spring: w.tip - 2.28, kind: 'flat' } : null,
    topAt = (u) => { let y = -1; for (let i = 0; i + 1 < profile.length; i++) { const [a, A] = profile[i], [b, B] = profile[i + 1]; if (b - a > 1e-6 && u >= a - 1e-6 && u <= b + 1e-6) y = Math.max(y, A + ((B - A) * (u - a)) / (b - a)); } return y; };
  // Front and back in upright strips under the profile.
  const cuts = [c - w.half, ...profile.map(([u]) => u), ...(win ? [c - 0.42, c + 0.42] : []), c + w.half].sort((a, b) => a - b).filter((u, i, l) => !i || u - l[i - 1] > 1e-6);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      e = 1e-5,
      Y = [a + e, b - e].map((u) => (Math.abs(u - c) > foot ? w.foot + 0.8 : topAt(u)));
    const put = (lo, hi, z, s) => face(out, 'wall', [F.P(a, lo, z), F.P(b, lo, z), F.P(b, hi[1], z), F.P(a, hi[0], z)], outOf(F, s), WALL);
    if (win && a > c - 0.43 && b < c + 0.43) { put(y0, [win.low, win.low], 0, 1); put(win.spring, Y, 0, 1); } else put(y0, Y, 0, 1);
    if (d) put(w.foot, Y, BACK - D, -1);
  }
  if (win) {
    casement(out, F, win, d, { lights: 2, rows: 2, cols: 1 });
    jambs(out, F, c, 0.42, win.low, win.spring, 0.36, d);
    sill(out, F, c, 0.85, win.low, d, 0.15);
    hood(out, F, c, 0.92, win.spring + 0.24, 0.24, d, 0.22);
  } else if (d === 1) { flat(out, 'glass', F, c - 0.4, c + 0.4, w.tip - 3.4, w.tip - 2.3, 0.03, DARK); jambs(out, F, c, 0.4, w.tip - 3.4, w.tip - 2.3, 0.36, 1); }
  else flat(out, 'glass', F, c - 0.4, c + 0.4, w.tip - 3.4, w.tip - 2.3, 0.03, DARK);
  if (d === 0) return;
  // Coping: a band along the profile, proud of the wall and running over its thickness.
  const back = BACK - D - 0.06,
    low = offset(profile, -0.26, false),
    edge = d === 3 ? offset(profile, -0.12, false) : null;
  for (let i = 0; i + 1 < profile.length; i++) {
    const [A, B, C, E] = [profile[i], profile[i + 1], low[i + 1], low[i]],
      n = [-(B[1] - A[1]), B[0] - A[0]],
      dir = [F.along[0] * n[0], n[1], F.along[1] * n[0]];
    if (edge) {
      const [G, H] = [edge[i], edge[i + 1]];
      face(out, 'trim', [F.P(...A, 0.22), F.P(...B, 0.22), F.P(...H, 0.18), F.P(...G, 0.18)], outOf(F), MOULD);
      face(out, 'trim', [F.P(...G, 0.18), F.P(...H, 0.18), F.P(...C, 0.06), F.P(...E, 0.06)], outOf(F), MOULD);
    } else face(out, 'trim', [F.P(...A, 0.2), F.P(...B, 0.2), F.P(...C, 0.06), F.P(...E, 0.06)], outOf(F), MOULD);
    face(out, 'trim', [F.P(...A, back), F.P(...B, back), F.P(...B, edge ? 0.22 : 0.2), F.P(...A, edge ? 0.22 : 0.2)], dir, MOULD);
    if (d > 1) face(out, 'trim', [F.P(...A, back), F.P(...B, back), F.P(...C, back), F.P(...E, back)], outOf(F, -1), MOULD);
  }
  const at = (u, q) => { const [x, , z] = F.P(u, 0, q); return [x, z]; };
  // Pedestals at the feet with a spreading cap and a bud.
  for (const s of SIDES) {
    const u = c + s * (w.half - 0.16),
      G = shift(F, -0.18);
    stud(out, 'wall', G, u - 0.3, u + 0.3, w.foot, w.foot + 0.86, -0.3, 0.3, WALL, { top: false });
    face(out, 'wall', [G.P(u - 0.3, w.foot, -0.3), G.P(u + 0.3, w.foot, -0.3), G.P(u + 0.3, w.foot + 0.86, -0.3), G.P(u - 0.3, w.foot + 0.86, -0.3)], outOf(F, -1), WALL);
    const ring = [[-0.3, 0.3], [0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]].map(([a, q]) => at(u + a, q - 0.18));
    mould(out, 'trim', ring, d === 3 ? [[0, w.foot + 0.72], [0.06, w.foot + 0.78], [0.24, w.foot + 0.96], [0.24, w.foot + 1.02], [0, w.foot + 1.1]] : [[0, w.foot + 0.74], [0.24, w.foot + 0.98], [0, w.foot + 1.1]], MOULD, { top: true });
    bud(out, at(u, -0.18), w.foot + 1.08, 0.85, d);
  }
  bud(out, at(c, -0.14), w.tip - 0.08, 1.05, d);
}

/** A range between two wings on one side: walls, bays, canopy, eaves, pipes. */
function rangeFront(out, [x0, x1], side, bays, d) {
  const F = shift(side.F, R),
    [a, b] = side.s > 0 ? [x0, x1] : [-x1, -x0],
    front = side.s > 0,
    us = bays.map((x) => x * side.s),
    // On the lawn side the bay nearest the end of the building is a door.
    door = front ? null : us.reduce((m, u) => (Math.abs(u) > Math.abs(m) ? u : m), 0);
  const upper = us.map((u) => ({ u, half: 0.52, low: 4.97, spring: 6.95, kind: 'flat' })),
    lower = us.map((u) => (u === door ? { u, half: 0.62, low: 0.02, spring: 2.47, kind: 'flat', door: true } : { u, half: 0.6, low: front ? 0.62 : 0.82, spring: 2.6, kind: 'flat' }));
  storeys(out, F, a, b, 8.45, lower, upper, d);
  for (const H of upper) {
    casement(out, F, H, d, { transom: 6.36 });
    jambs(out, F, H.u, H.half, H.low, H.spring + 0.05, 0.4, d);
    sill(out, F, H.u, H.half + 0.45, H.low, d);
    hood(out, F, H.u, H.half + 0.46, front ? 7.42 : 7.3, front ? 0.42 : 0.3, d, 0.2);
  }
  for (const H of lower) {
    jambs(out, F, H.u, H.half, H.low, H.spring, 0.38, d);
    if (H.door) {
      if (d < 2) { flat(out, 'door', F, H.u - H.half, H.u + H.half, 0, H.spring, 0.03, LEAF); continue; }
      const l = arch(H);
      strip(out, 'wall', F, l, l, 0, -0.16, SHADE);
      pane(out, 'door', F, l, -0.16, LEAF, 'flat');
      if (d === 3) for (const s of SIDES) for (const [y, Y] of [[0.2, 0.8], [0.95, 1.55], [1.7, 2.3]]) stud(out, 'door', F, H.u + (s > 0 ? 0.06 : -0.54), H.u + (s > 0 ? 0.54 : -0.06), y, Y, -0.16, -0.13, LEAF, { bottom: true });
      continue;
    }
    casement(out, F, H, d, { rows: 5 });
    sill(out, F, H.u, H.half + 0.43, H.low, d);
  }
  if (d === 0) return;
  // The thin concrete canopy over the ground floor.
  const reach = front ? 0.85 : 0.5;
  stud(out, 'wall', F, a, b, 2.74, 2.92, 0, reach, front ? SHADE : WALL, { bottom: true });
  // Rainwater pipes in the corners.
  if (d > 1) for (const u of [a + 0.22, b - 0.22]) stud(out, 'white', F, u - 0.06, u + 0.06, 0.05, front ? 7.9 : 7.5, 0.02, 0.14, WALL);
  if (d === 3) for (const u of [a + 0.22, b - 0.22]) {
    if (front) rod(out, 'white', F.P(u, 7.85, 0.08), F.P(u, 8.36, 0.72), 0.06, 0.06, WALL);
    else stud(out, 'white', F, u - 0.18, u + 0.18, 7.5, 7.72, 0, 0.26, WALL, { bottom: true });
  }
}
/** The eaves on a facade: soffit and gutter. */
function eaves(out, F, a, b, wallAt, d) {
  if (d === 0) return;
  const e = wallAt === L ? 0.55 : OUT - wallAt;
  face(out, 'trim', [F.P(a, 8.45, 0), F.P(b, 8.45, 0), F.P(b, 8.38, e), F.P(a, 8.38, e)], DOWN, SOFFIT);
  stud(out, 'metal', F, a, b, 8.36, 8.62, e - 0.08, e + 0.08, GUTTER, { bottom: d > 1 });
}

/** A dormer on a slope: `F` faces out, its sill line at height y and depth q. */
function dormer(out, F, u, q, y, slope, d) {
  if (d === 0) return;
  const [w, eave, tip] = [0.62, y + 1.0, y + 1.75],
    back = (h) => q - (h - (y - 0.06)) / slope;
  const G = F;
  const hole = { u, half: 0.42, low: y + 0.12, spring: y + 0.98, kind: 'flat' };
  wall(out, 'white', shift(G, q), u - w, u + w, y - 0.15, eave, d > 1 ? [hole] : [], FRAME);
  face(out, 'white', [G.P(u - w, eave, q), G.P(u + w, eave, q), G.P(u, tip - 0.08, q)], outOf(F), FRAME);
  if (d > 1) {
    const S = shift(G, q),
      l = arch(hole);
    strip(out, 'white', S, l, l, 0, -0.07, FRAME);
    pane(out, 'glass', S, l, -0.07, PALE, 'flat');
    bars(out, 'white', S, l, [u], [mix(hole.low, hole.spring, 0.5)], 0.07, -0.07, -0.01, FRAME);
  } else flat(out, 'glass', shift(G, q), u - 0.42, u + 0.42, hole.low, hole.spring, 0.03, PALE);
  for (const s of SIDES) {
    face(out, 'white', [G.P(u + s * w, y - 0.15, q), G.P(u + s * w, eave, q), G.P(u + s * w, eave, back(eave))], alongOf(F, s), FRAME);
    const o = 0.24, r = (tip - eave) / w, yo = eave - o * r + 0.05,
      f = q + 0.2,
      slab = [G.P(u, tip, f), G.P(u + s * (w + o), yo, f), G.P(u + s * (w + o), yo, back(yo)), G.P(u, tip, back(tip) - 0.1)];
    face(out, 'roof', slab, UP, SLATE);
    if (d > 1) {
      face(out, 'white', slab.map(([x, v, z]) => [x, v - 0.07, z]), DOWN, FRAME);
      // Bargeboard, scalloped close up.
      const at = (t, v) => G.P(u + s * t * (w + o + 0.02), mix(tip, yo, t) + v, f + 0.02),
        n = d === 3 ? 6 : 1;
      face(out, 'white', [at(0, 0.03), at(1, 0.03), at(1, -0.12), at(0, -0.12)], outOf(F), FRAME);
      if (d === 3) for (const i of range(n)) face(out, 'white', [at(i / n, -0.12), at((i + 1) / n, -0.12), at((i + 0.5) / n, -0.24)], outOf(F), FRAME);
    }
  }
}

function roofs(out, d) {
  const wingRake = (w) => (RAKE * BACK) / w.half,
    at = (x, z) => [x, TOP - RAKE * Math.abs(z), z];
  for (const s of SIDES) {
    // The long slopes between the wings, down to the eaves.
    WINGS.slice(0, 2).forEach((w, i) => {
      const v = WINGS[i + 1],
        [a, b] = [w.g + w.half, v.g - v.half];
      face(out, 'roof', [at(w.g, 0), at(v.g, 0), at(b, s * BACK), at(a, s * BACK)], UP, SLATE);
      face(out, 'roof', [at(a, s * BACK), at(b, s * BACK), at(b, s * OUT), at(a, s * OUT)], UP, SLATE);
    });
    // The wings' own slopes, meeting them in valleys.
    for (const w of WINGS)
      for (const k of SIDES) {
        if (w.end === k) continue;
        tri3(out, [w.g, TOP, 0], [w.g, TOP, s * BACK], [w.g + k * w.half, TOP - wingRake(w) * w.half, s * BACK]);
      }
  }
  for (const w of WINGS) {
    if (!w.end) continue;
    const e = L + 0.55, y = TOP - ((TOP - EAVE) / (L + 0.55 - Math.abs(w.g))) * (e - Math.abs(w.g));
    face(out, 'roof', [[w.g, TOP, -BACK], [w.g, TOP, BACK], [w.end * e, y, BACK], [w.end * e, y, -BACK]], UP, SLATE);
  }
  if (d > 1) {
    rod(out, 'roof', [WINGS[0].g, TOP, 0], [WINGS[2].g, TOP, 0], 0.1, 0.1, RIDGE);
    for (const w of WINGS) rod(out, 'roof', [w.g, TOP, -BACK], [w.g, TOP, BACK], 0.1, 0.1, RIDGE);
  }
  // Two dormers over each range on the lawn side, two on each end.
  const B = FACES[1].F,
    q = 6.1;
  for (const x of [-13.2, -9.1, 6.75, 10.75]) dormer(out, B, -x, q, TOP - RAKE * q, RAKE, d);
  for (const w of [WINGS[0], WINGS[2]]) {
    const r = (TOP - EAVE) / (L + 0.55 - Math.abs(w.g)),
      F = w.end > 0 ? looking.right(0) : looking.left(0),
      p = L - 0.55;
    for (const u of [-2.3, 2.3]) dormer(out, F, u - (w.end < 0 ? 0.7 : 0), p, TOP - r * (p - Math.abs(w.g)), r, d);
  }
  // The iron weather vane.
  if (d > 1) {
    const x = 10.9;
    rod(out, 'metal', [x, TOP, 0], [x, TOP + 2.2, 0], 0.035, 0.025, IRON);
    for (const [y, l] of [[1.25, 0.42], [1.75, 0.22]]) rod(out, 'metal', [x - l, TOP + y, 0], [x + l, TOP + y, 0], 0.025, 0.025, IRON);
    rod(out, 'metal', [x, TOP + 1.25, -0.42], [x, TOP + 1.25, 0.42], 0.025, 0.025, IRON);
    if (d === 3) for (const s of SIDES) { rod(out, 'metal', [x + s * 0.02, TOP + 0.5, 0], [x + s * 0.28, TOP + 0.82, 0], 0.025, 0.02, IRON); block(out, 'metal', x + s * 0.42 - 0.06, -0.02, x + s * 0.42 + 0.06, 0.02, TOP + 1.18, TOP + 1.32, IRON, { bottom: true }); }
  }
}
const tri3 = (out, a, b, c) => face(out, 'roof', [a, b, c], UP, SLATE);

/** One end of the building: two three-light windows over two pairs of arches. */
function end(out, k, d) {
  const F = k > 0 ? looking.right(L) : looking.left(-L),
    us = [-2.5, 2.5],
    upper = us.map((u) => ({ u, half: 0.98, low: 4.95, spring: 6.75, kind: 'flat' }));
  storeys(out, F, -D, D, 8.45, us.flatMap(pairOf), upper, d);
  for (const H of upper) {
    casement(out, F, H, d, { lights: 3, transom: 6.2 });
    jambs(out, F, H.u, H.half, H.low, H.spring + 0.05, 0.55, d);
    sill(out, F, H.u, H.half + 0.6, H.low, d, 0.2);
    hood(out, F, H.u, H.half + 0.68, 7.05, 0.32, d, 0.3);
    pair(out, F, H.u, d);
  }
  for (const [u, s] of [[-D, 1], [D, -1]]) { quoins(out, F, u, s, 0, STRING, d); quoins(out, F, u, s, STRING + 0.27, 8.18, d); }
  eaves(out, F, -BACK, BACK, L, d);
}

/** The flat-roofed concrete porch of the entrance side. */
function porch(out, d) {
  const [a, b, z] = [-3.5, 2.42, 12.0],
    p = 0.6;
  if (d === 0) return block(out, 'wall', a, D - 0.02, b, z, 3.45, 4.85, PORCH, { bottom: true });
  const F = looking.front(z);
  for (const [x0, z0] of [[a, z - p], [b - p, z - p], [a, D - 0.02], [b - p, D - 0.02]]) block(out, 'wall', x0, z0, x0 + p, z0 + p, FOOT, 3.46, PORCH, { top: false });
  if (d === 3) for (const x0 of [a, b - p]) for (const i of range(3)) flat(out, 'wall', F, x0 + 0.12 + i * 0.14, x0 + 0.2 + i * 0.14, 0.3, 3.3, 0.012, SHADE);
  const ring = [[b, D], [b, z], [a, z], [a, D]].reverse();
  mould(out, 'wall', ring, [[0, 3.45], [0, 4.5]], PORCH, { closed: false });
  const inner = [[b - p, D], [b - p, z - p], [a + p, z - p], [a + p, D]];
  for (let i = 0; i < 3; i++) { const [m, n] = [inner[i], inner[i + 1]]; face(out, 'wall', [[m[0], 3.45, m[1]], [n[0], 3.45, n[1]], [n[0], 3.95, n[1]], [m[0], 3.95, m[1]]], i === 0 ? [-1, 0, 0] : i === 1 ? [0, 0, -1] : [1, 0, 0], SHADE); }
  // Underside of the beams, then the ceiling between them.
  for (const [x0, z0, x1, z1, y] of [[a, D, a + p, z, 3.45], [b - p, D, b, z, 3.45], [a + p, z - p, b - p, z, 3.45], [a + p, D, b - p, z - p, 3.95]]) face(out, 'wall', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], DOWN, SHADE);
  const closed = { closed: false };
  mould(out, 'trim', ring, d === 3 ? [[0, 3.74], [0.05, 3.77], [0.05, 3.84], [0.02, 3.86], [0.09, 3.93], [0.09, 3.99], [0, 4.02]] : [[0, 3.74], [0.08, 3.8], [0.08, 3.96], [0, 4.02]], MOULD, closed);
  mould(out, 'trim', ring, d === 3 ? [[0, 4.45], [0.08, 4.5], [0.3, 4.68], [0.34, 4.7], [0.34, 4.82]] : [[0, 4.45], [0.34, 4.7], [0.34, 4.82]], MOULD, closed);
  face(out, 'trim', [[a - 0.34, 4.82, D], [b + 0.34, 4.82, D], [b + 0.34, 4.82, z + 0.34], [a - 0.34, 4.82, z + 0.34]], UP, SOFFIT);
  if (d < 3) return;
  // The date on the fascia, in strokes.
  const ink = (u, pts) => { for (let i = 0; i + 1 < pts.length; i++) dash(out, 'door', F, [u + pts[i][0], 4.1 + pts[i][1]], [u + pts[i + 1][0], 4.1 + pts[i + 1][1]], 0.022, 0.015, LEAF); };
  const loop = (cx, cy, r, s) => range(9).map((i) => [cx + r * Math.cos((i / 8) * Math.PI * 2), cy + s * Math.sin((i / 8) * Math.PI * 2)]);
  const m = (a + b) / 2;
  ink(m - 0.36, [[0, 0], [0, 0.3]]);
  ink(m - 0.2, loop(0.04, 0.22, 0.07, 0.075));
  ink(m - 0.2, loop(0.04, 0.075, 0.085, 0.075));
  ink(m + 0.06, loop(0.02, 0.215, 0.08, 0.085));
  ink(m + 0.06, [[0.1, 0.2], [0.06, 0.06], [-0.05, 0]]);
  ink(m + 0.32, [[0, 0], [0, 0.3]]);
}

function build(out, d) {
  for (const [i, side] of FACES.entries()) {
    for (const w of WINGS) wingFront(out, w, side, d);
    RANGES.forEach((r, j) => {
      rangeFront(out, r, side, (i ? BAYS.back : BAYS.front)[j], d);
      const [a, b] = side.s > 0 ? r : [-r[1], -r[0]];
      eaves(out, shift(side.F, R), a, b, R, d);
    });
  }
  for (const k of SIDES) end(out, k, d);
  // The sides of the wings where they stand proud of the ranges and rise over their eaves.
  for (const [x0, x1] of RANGES) for (const [x, k] of [[x0, 1], [x1, -1]]) for (const s of SIDES) {
    const w = WINGS.find((v) => Math.abs(Math.abs(x - v.g) - v.half) < 0.1),
      z = s > 0 ? [BACK, D] : [-D, -BACK];
    face(out, 'wall', [[x, FOOT, z[0]], [x, FOOT, z[1]], [x, w.foot + (d ? 0 : 0.5), z[1]], [x, w.foot + (d ? 0 : 0.5), z[0]]], [k, 0, 0], WALL);
  }
  mould(out, 'trim', PLAN, d === 0 ? [[0.06, STRING], [0.06, STRING + 0.25]] : d === 3 ? [[0, STRING], [0.07, STRING + 0.05], [0.07, STRING + 0.12], [0.13, STRING + 0.17], [0.13, STRING + 0.23], [0, STRING + 0.27]] : [[0.1, STRING], [0.1, STRING + 0.22], [0, STRING + 0.27]], MOULD);
  roofs(out, d);
  porch(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['roof', 'wall', 'trim', 'glass', 'white', 'door', 'metal'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
