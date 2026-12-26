/**
 * Royal Hawaiian Hotel, Waikiki, 1927 (Warren and Wetmore): the pink stucco palace on the beach. A
 * six-storey spine ends in a curved gable with a painted crest towards the sea; lower wings run out from it
 * to an H, the south-east one with a pair of round gables; a square tower with an open octagonal belfry and
 * a small dome stands on the garden side.
 *
 * Frame (footprint.json): origin near the middle of the mapped plan, +Z to the beach, +X to the garden side;
 * Y = 0 is the lawn. Walls at ground level follow the mapped outline. The upper masses and all heights are
 * scaled from three photographs taken off the beach and one from the lawn, with a storey of 3.2 metres; the
 * parapet of the lower wings then comes out at the mapped 17 metres.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  flat: { slot: 'foundation', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
};

const PINK = rgb('efaca0'),
  PALE = rgb('f3bbae'),
  DEEP = rgb('dc978b'),
  TILE = rgb('5f7d80'),
  ROOF = rgb('b9aca2'),
  AWNING = rgb('7d9a92'),
  TEAL = rgb('3f7d7c'),
  GLASS = rgb('35424a'),
  DARK = rgb('2b2c30'),
  BLUE = rgb('6f80b4'),
  POT = rgb('46558c'),
  PALMS = rgb('8fa05c'),
  CREAM = rgb('e6d8c0'),
  FLOOR = rgb('b08a78'),
  SHADE = rgb('a97c70');

const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, options) =>
  abox(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, options);
/** The four walls of a rectangle: south (+Z), east, north, west; u runs from the left end seen from outside. */
const walls = (x0, x1, z0, z1) => ({
  s: wallFace([x0, z1], [x1, z1]),
  e: wallFace([x1, z1], [x1, z0]),
  n: wallFace([x1, z0], [x0, z0]),
  w: wallFace([x0, z0], [x0, z1]),
});

/** A wall whose top edge follows `profile` ([u, y] from left to right), `thick` deep behind the plane. */
function shaped(out, F, y0, profile, thick, color, d = 0) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [a, ya] = profile[i],
      [b, yb] = profile[i + 1];
    if (b - a > 1e-4) {
      quad4(out, 'stucco', F.P(a, y0, d), F.P(b, y0, d), F.P(b, yb, d), F.P(a, ya, d), color);
      quad4(out, 'stucco', F.P(b, y0, d - thick), F.P(a, y0, d - thick), F.P(a, ya, d - thick), F.P(b, yb, d - thick), color);
    }
    quad4(out, 'trim', F.P(a, ya, d + 0.06), F.P(b, yb, d + 0.06), F.P(b, yb, d - thick - 0.06), F.P(a, ya, d - thick - 0.06), PALE);
  }
  const [a, ya] = profile[0],
    [b, yb] = profile.at(-1);
  quad4(out, 'stucco', F.P(a, y0, d - thick), F.P(a, y0, d), F.P(a, ya, d), F.P(a, ya, d - thick), color);
  quad4(out, 'stucco', F.P(b, y0, d), F.P(b, y0, d - thick), F.P(b, yb, d - thick), F.P(b, yb, d), color);
}
/** Shoulders and a round head: the small gables of the wings. */
function roundGable(half, y0, y1, steps) {
  const r = half * 0.76,
    arch = roundArch(1, steps).map(([u, h]) => [u * r, y0 + 0.25 + (y1 - y0 - 0.25) * h]);
  return [[-half, y0], [-r - 0.08, y0], ...arch, [r + 0.08, y0], [half, y0]];
}

/** A canvas blind on its frame: a wedge from the wall outwards. */
function awning(out, F, u, half, y, detail, reach = 1.05, drop = 0.75) {
  const A = F.P(u - half, y, 0.02),
    B = F.P(u + half, y, 0.02),
    C = F.P(u + half, y - drop, reach),
    D = F.P(u - half, y - drop, reach);
  if (detail < 2) return pane(out, 'paint', F, u - half, u + half, y - drop, y, 0.12, AWNING);
  const E = F.P(u + half, y - drop, 0.02),
    G = F.P(u - half, y - drop, 0.02);
  quad4(out, 'paint', D, C, B, A, AWNING);
  tri(out, 'paint', G, D, A, AWNING);
  tri(out, 'paint', C, E, B, AWNING);
  if (detail === 3) {
    quad4(out, 'paint', F.P(u - half, y - drop - 0.18, reach), F.P(u + half, y - drop - 0.18, reach), C, D, AWNING);
    quad4(out, 'paint', G, E, C, D, rgb('5f7a74'));
  } else quad4(out, 'paint', G, E, C, D, rgb('5f7a74'));
}
/** A balcony with a pierced stucco front. */
function balcony(out, F, u, half, y, detail) {
  if (detail < 3) return fbox(out, 'trim', F, u - half, u + half, y - 0.16, y + 0.78, 0, 0.6, PALE, { bottom: true });
  fbox(out, 'trim', F, u - half, u + half, y - 0.16, y + 0.78, 0, 0.5, PALE, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.04, u + half + 0.04, y + 0.64, y + 0.8, 0.4, 0.58, PALE, { bottom: true });
  pane(out, 'paint', F, u - half + 0.16, u + half - 0.16, y, y + 0.62, 0.51, rgb('b9776c'));
  // The lattice.
  const n = 4,
    w = (2 * half - 0.32) / n;
  for (let i = 0; i < n; i++)
    for (const k of [0, 1]) {
      const a = u - half + 0.16 + i * w,
        ya = k ? y + 0.62 : y,
        yb = k ? y : y + 0.62;
      quad4(out, 'trim', F.P(a, ya - (k ? 0.1 : 0), 0.55), F.P(a + w, yb, 0.55), F.P(a + w, yb + 0.1, 0.55), F.P(a, ya + (k ? 0 : 0.1), 0.55), PALE);
    }
}

/**
 * One window: 'a' a tall window under a blind (balcony on the storeys in `rail`), 'n' a slit, 'c' a wide
 * casement, 't' the wide triple one of the crest bay, 'g' a plain ground-floor window.
 */
function window(out, F, u, y, kind, detail, rail) {
  const [w, lo, hi] = { a: [1.3, 0.25, 2.45], n: [0.46, 1.1, 2.4], c: [2.05, 1.3, 2.85], t: [3.7, 1.2, 2.75], g: [1.5, 0.9, 3.2] }[kind];
  const h = w / 2;
  if (detail === 0 || (detail === 1 && kind === 'n')) return;
  pane(out, 'glass', F, u - h, u + h, y + lo, y + hi, detail === 3 ? 0.03 : 0.05, GLASS);
  if (kind === 'a' || kind === 't') awning(out, F, u, h + 0.2, y + hi + 0.12, detail, kind === 't' ? 0.8 : 1.05, kind === 't' ? 0.5 : 0.75);
  if (kind === 'a' && rail && detail > 1) balcony(out, F, u, 0.95, y + 0.12, detail);
  if (detail < 3) return;
  // The painted frame stands before the glass as strips.
  const color = kind === 'g' ? DEEP : TEAL,
    strip = (u0, u1, y0, y1) => pane(out, 'paint', F, u0, u1, y + y0, y + y1, 0.08, color);
  strip(u - h - 0.07, u - h + 0.06, lo, hi);
  strip(u + h - 0.06, u + h + 0.07, lo, hi);
  strip(u - h, u + h, hi - 0.07, hi + 0.06);
  if (kind === 't') for (const s of [-1, 1]) fbox(out, 'stucco', F, u + s * 1.12 - 0.14, u + s * 1.12 + 0.14, y + lo, y + hi, 0, 0.14, PINK);
  else if (kind !== 'n') strip(u - 0.035, u + 0.035, lo, hi);
  if (kind === 'c' || kind === 't') strip(u - h, u + h, lo + 1.05, lo + 1.12);
  fbox(out, 'trim', F, u - h - 0.15, u + h + 0.15, y + lo - 0.14, y + lo, 0, 0.16, PALE, { bottom: true });
  if (kind === 'c') fbox(out, 'trim', F, u - 0.75, u + 0.75, y + hi + 0.42, y + hi + 0.5, 0, 0.07, PALE);
}

const TOP = [6, 9.2, 12.4, 15.6, 18.8]; // floor levels over the ground floor
const WING = TOP.slice(0, 3);
/** Rows of windows on a wall: `columns` are [u, kind]. */
function rows(out, F, floors, columns, detail) {
  for (const y of floors) for (const [u, kind] of columns) window(out, F, u, y, kind, detail, y > 7);
}
/** Columns in the hotel's rhythm (two tall windows, a slit) over a length, from both ends inwards. */
function rhythm(length, edge = 1.9) {
  const n = Math.max(1, Math.round((length - 2 * edge) / 3.55)),
    step = n > 0 ? (length - 2 * edge) / n : 0;
  return Array.from({ length: n + 1 }, (_, i) => [edge + i * step, i % 3 === 2 && i < n ? 'n' : 'a']);
}
/** A flat-roofed mass with a parapet and flower pots along it. */
function mass(out, x0, x1, z0, z1, y0, y1, detail) {
  if (detail > 1) box(out, 'stucco', x0, x1, z0, z1, y0, y1 - 0.95, PINK, { bottom: false });
  else {
    box(out, 'stucco', x0, x1, z0, z1, y0, y1, PINK, { bottom: false });
    quad4(out, 'flat', [x0 + 0.35, y1 + 0.02, z1 - 0.35], [x1 - 0.35, y1 + 0.02, z1 - 0.35], [x1 - 0.35, y1 + 0.02, z0 + 0.35], [x0 + 0.35, y1 + 0.02, z0 + 0.35], ROOF);
    return;
  }
  const t = 0.35,
    r = y1 - 0.95;
  for (const [a, b, c, d] of [[x0, x1, z1 - t, z1], [x0, x1, z0, z0 + t], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]])
    box(out, 'stucco', a, b, c, d, r, y1, PINK, { bottom: false });
  quad4(out, 'flat', [x0 + t, r + 0.02, z1 - t], [x1 - t, r + 0.02, z1 - t], [x1 - t, r + 0.02, z0 + t], [x0 + t, r + 0.02, z0 + t], ROOF);
}
function pots(out, F, y, us, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 7 : 5;
  for (const u of us) {
    const c = F.P(u, 0, 0.05);
    lathe(out, 'paint', [c[0], c[2]], [[y - 0.75, 0.2, 0.2], [y - 0.2, 0.5, 0.5], [y + 0.1, 0.4, 0.4]], n, POT, { capBottom: true });
    if (detail === 3) lathe(out, 'paint', [c[0], c[2]], [[y + 0.1, 0.2, 0.2], [y + 0.45, 0.55, 0.55], [y + 0.8, 0, 0]], 5, PALMS, { capBottom: true });
  }
}
/** A hipped roof of tiles with real eaves over a rectangle. */
function hip(out, x0, x1, z0, z1, y, rise, over, detail) {
  const a = x0 - over, b = x1 + over, c = z0 - over, d = z1 + over,
    along = b - a > d - c,
    half = Math.min(b - a, d - c) / 2,
    m = along ? (c + d) / 2 : (a + b) / 2,
    p = along ? [a + half, y + rise, m] : [m, y + rise, c + half],
    q = along ? [b - half, y + rise, m] : [m, y + rise, d - half],
    A = [a, y, d], B = [b, y, d], C = [b, y, c], D = [a, y, c];
  if (along) {
    quad4(out, 'tile', A, B, q, p, TILE);
    quad4(out, 'tile', C, D, p, q, TILE);
    tri(out, 'tile', B, C, q, TILE);
    tri(out, 'tile', D, A, p, TILE);
  } else {
    quad4(out, 'tile', B, C, p, q, TILE);
    quad4(out, 'tile', D, A, q, p, TILE);
    tri(out, 'tile', A, B, q, TILE);
    tri(out, 'tile', C, D, p, TILE);
  }
  if (detail === 0) return;
  box(out, 'trim', a + 0.05, b - 0.05, c + 0.05, d - 0.05, y - 0.16, y - 0.01, DARK);
  if (detail < 3) return;
  // Hips and ridge as raised courses, and rows of tiles down the slopes.
  const course = (P, Q, w, h, color) => {
    const dx = Q[0] - P[0], dz = Q[2] - P[2], l = Math.hypot(dx, dz) || 1, n = [(-dz / l) * w, (dx / l) * w],
      L = (R, s, k) => [R[0] + s * n[0], R[1] + k, R[2] + s * n[1]];
    quad4(out, 'tile', L(P, 1, 0), L(Q, 1, 0), L(Q, 0, h), L(P, 0, h), color);
    quad4(out, 'tile', L(Q, -1, 0), L(P, -1, 0), L(P, 0, h), L(Q, 0, h), color);
  };
  course(p, q, 0.16, 0.2, rgb('54706f'));
  for (const [P, Q] of [[A, along ? p : q], [B, q], [C, along ? q : p], [D, p]]) course(P, Q, 0.16, 0.18, rgb('54706f'));
  const slope = (S, E, S2, E2) => {
    const n = Math.max(2, Math.round(Math.hypot(E[0] - S[0], E[2] - S[2]) / 0.62));
    for (let i = 1; i < n; i++) {
      const t = i / n, mix = (U, V, k) => U.map((v, j) => v + (V[j] - v) * k),
        lo = mix(S, E, t);
      // The course ends where it meets a hip or the ridge.
      const run = Math.hypot(E[0] - S[0], E[2] - S[2]), left = t * run, right = run - left, hipRun = half,
        k = Math.min(1, left / hipRun, right / hipRun), inward = mix(mix(S2, E2, 0.5), mix(S, E, 0.5), 0),
        mid = mix(S, E, 0.5), dir = [inward[0] - mid[0], 0, inward[2] - mid[2]], len = Math.hypot(dir[0], dir[2]) || 1,
        hi = [lo[0] + (dir[0] / len) * hipRun * k, y + rise * k, lo[2] + (dir[2] / len) * hipRun * k];
      course(lo, hi, 0.09, 0.09, i % 2 ? TILE : rgb('688789'));
    }
  };
  if (along) {
    slope(A, B, p, q);
    slope(C, D, q, p);
    slope(B, C, q, q);
    slope(D, A, p, p);
  } else {
    slope(B, C, q, p);
    slope(D, A, p, q);
    slope(A, B, q, q);
    slope(C, D, p, p);
  }
}

/** A wall with round-headed openings through it: piers, spandrels and the undersides of the arches. */
function arcade(out, F, { u0, u1, y0, y1, arches, thick, steps, color = PINK, band = PALE }) {
  let at = u0;
  const front = 0;
  for (const [c, r, spring] of arches) {
    fbox(out, 'stucco', F, at, c - r, y0, y1, front - thick, front, color);
    const pts = roundArch(r, steps);
    for (let i = 0; i < steps; i++) {
      const [a, ha] = pts[i], [b, hb] = pts[i + 1], P = (u, y, d) => F.P(c + u, y, d);
      quad4(out, 'stucco', P(a, spring + ha, front), P(b, spring + hb, front), P(b, y1, front), P(a, y1, front), color);
      quad4(out, 'stucco', P(b, spring + hb, front - thick), P(a, spring + ha, front - thick), P(a, y1, front - thick), P(b, y1, front - thick), color);
      quad4(out, 'stucco', P(b, spring + hb, front), P(a, spring + ha, front), P(a, spring + ha, front - thick), P(b, spring + hb, front - thick), band);
    }
    quad4(out, 'stucco', F.P(c - r, y1, front), F.P(c + r, y1, front), F.P(c + r, y1, front - thick), F.P(c - r, y1, front - thick), color);
    for (const s of [-1, 1]) fbox(out, 'trim', F, c + s * r - (s > 0 ? 0.12 : 0.55), c + s * r + (s > 0 ? 0.55 : 0.12), spring - 0.35, spring, front - thick - 0.06, front + 0.1, band, { bottom: true });
    at = c + r;
  }
  fbox(out, 'stucco', F, at, u1, y0, y1, front - thick, front, color);
}

// ------------------------------------------------------------------ the parts
const AX = 1.2; // axis of the seaward gable and the loggia
/** Everything at ground level, on the mapped outline. */
const ANNEX = [[20.7, 13], [46.2, 13], [64.8, 15.9], [63.5, 37.3], [60, 37.1], [60.3, 30.7], [49.2, 29.7], [48.9, 18.3], [20.7, 18.6]];

function ground(out, detail) {
  const low = [
    // The Monarch Room and its lanai on the west lawn.
    { ring: [[-46.9, 40], [-46.9, 74.5], [-17.1, 74.5], [-17.1, 69.2], [-8.6, 60.4], [-8.7, 40]], y: 5.4 },
    { ring: [[-61, 17.7], [-68, 27.4], [-53.9, 37.3], [-53.8, 62.3], [-46.9, 62.2], [-46.9, 26.8], [-48.5, 26.8]], y: 4.6 },
    // Between the wings on the garden side.
    { ring: [[11.1, 26], [11.1, 48.2], [15.4, 39.5], [33.4, 39.6], [33.4, 18.2], [20.7, 18.6], [20.7, 13], [7.7, 13], [7.7, 26]], y: 6.4 },
    { ring: [[-14.6, -28], [-14.5, -22.3], [-10.3, -22.3], [-10.3, -28]], y: 6.4 },
    { ring: [[-15.3, 26.7], [-7.3, 26.7], [-7.4, 16.6], [-15.3, 16.6]], y: 6.4 },
    // The one-storey annex round the garden side and the back of the south-east wing.
    { ring: ANNEX, y: 5 },
  ];
  for (const { ring, y } of low) {
    extrude(out, 'stucco', ring, -1.2, y - 0.5, PINK, { topSlot: 'flat', topColor: ROOF });
    if (detail === 0) continue;
    // Parapet with a dark band of openings under it.
    const r = ring.slice();
    let area = 0;
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      area += p[0] * q[1] - q[0] * p[1];
    });
    if (area > 0) r.reverse();
    r.forEach((p, i) => {
      const F = wallFace(p, r[(i + 1) % r.length]);
      fbox(out, 'stucco', F, 0, F.length, y - 0.5, y, -0.3, 0, PINK);
    });
  }
  // Glazed fronts of the Monarch Room under a canopy, on the lawn and the beach.
  for (const [a, b] of [[[-46.9, 74.5], [-17.1, 74.5]], [[-8.6, 60.4], [-8.7, 49.2]], [[-17.1, 69.2], [-8.6, 60.4]], [[-46.9, 62.5], [-46.9, 74.5]]]) {
    const F = wallFace(a, b),
      L = F.length,
      n = Math.max(2, Math.round(L / 3));
    if (detail === 0) continue;
    pane(out, 'glass', F, 0.4, L - 0.4, 0.15, 3, 0.06, GLASS);
    if (detail < 2) continue;
    // A sloping canvas canopy on white posts.
    quad4(out, 'paint', F.P(0, 3.1, 2.2), F.P(L, 3.1, 2.2), F.P(L, 3.6, 0.02), F.P(0, 3.6, 0.02), CREAM);
    quad4(out, 'paint', F.P(L, 3.04, 2.2), F.P(0, 3.04, 2.2), F.P(0, 3.54, 0.02), F.P(L, 3.54, 0.02), CREAM);
    for (let i = 0; i <= n; i++) {
      const u = 0.4 + ((L - 0.8) * i) / n;
      fbox(out, 'paint', F, u - 0.07, u + 0.07, 0, 3.2, 0.06, 0.18, TEAL);
      if (detail === 3) fbox(out, 'paint', F, u - 0.05, u + 0.05, 0, 3.12, 2, 2.1, CREAM);
    }
  }
  // The annex opens to the garden in wide, shaded bays under its plain upper wall.
  for (const [a, b, bays] of [[ANNEX[2], ANNEX[1], 5], [ANNEX[1], ANNEX[0], 6]]) {
    if (detail === 0) continue;
    const F = wallFace(a, b),
      n = detail === 1 ? 2 : bays,
      bay = F.length / n;
    for (let i = 0; i < n; i++) {
      pane(out, 'glass', F, i * bay + 0.45, (i + 1) * bay - 0.45, 0.1, 2.9, 0.05, GLASS);
      if (detail > 1) for (const k of [1 / 3, 2 / 3]) {
        const u = i * bay + 0.45 + (bay - 0.9) * k;
        pane(out, 'paint', F, u - 0.06, u + 0.06, 0.1, 2.9, 0.09, TEAL);
      }
    }
  }
  // Garden front beside the south-east wing: tall round-headed windows.
  const G = wallFace([15.4, 39.5], [33.4, 39.6]);
  if (detail > 0) for (const u of [3, 7.5, 12, 16]) {
    if (detail > 1) fan(out, 'glass', [[u - 1.1, 0.4], [u + 1.1, 0.4], ...roundArch(1.1, 8).reverse().map(([a, h]) => [u + a, 3.6 + h])].map(([a, y]) => G.P(a, y, 0.05)), GLASS);
    else pane(out, 'glass', G, u - 1.1, u + 1.1, 0.4, 4.4, 0.05, GLASS);
  }
}

/** The loggia under the crest: three high openings to the lawn, a roofed terrace on top. */
function loggia(out, detail) {
  const x0 = -8.7, x1 = 11.1, zf = 48.6, zb = 43.25, top = 7.9,
    F = wallFace([x0, zf], [x1, zf]),
    mid = AX - x0,
    open = [mid - 5.1, mid, mid + 5.1], h = 1.78, head = 6.1;
  if (detail < 2) {
    box(out, 'stucco', x0, x1, zb, zf, -1.2, top, PINK, { bottom: false });
    if (detail === 1) for (const u of open) pane(out, 'glass', F, u - h, u + h, 0.1, head, 0.05, DARK);
  } else {
    let at = 0;
    for (const u of [...open, null]) {
      const end = u === null ? x1 - x0 : u - h;
      fbox(out, 'stucco', F, at, end, -1.2, head, -0.9, 0, PINK);
      at = u === null ? end : u + h;
    }
    fbox(out, 'stucco', F, 0, x1 - x0, head, top, -0.9, 0, PINK, { bottom: true });
    for (const [x, s] of [[x0, 1], [x1, -1]]) box(out, 'stucco', x, x + s * 0.5, zb, zf - 0.9, -1.2, top, PINK, { bottom: false });
    box(out, 'flat', x0 + 0.5, x1 - 0.5, zb, zf - 0.9, head, head + 0.4, CREAM);
    box(out, 'flat', x0, x1, zb, zf, -1.2, 0.08, FLOOR, { bottom: false });
    // The lobby wall behind with its arches and steps.
    const W = wallFace([x0, zb], [x1, zb]);
    pane(out, 'trim', W, 0.5, x1 - x0 - 0.5, 0, head, 0.05, CREAM);
    for (const u of open) {
      fan(out, 'glass', [[u - 1.45, 0.1], [u + 1.45, 0.1], ...roundArch(1.45, detail === 3 ? 14 : 8).reverse().map(([a, y]) => [u + a, 3.3 + y])].map(([a, y]) => W.P(a, y, 0.1)), DARK);
      // Blinds of clear film in the heads of the openings.
      fbox(out, 'paint', F, u - h, u + h, 3.55, 3.75, -0.4, -0.3, TEAL, { bottom: true });
      if (detail === 3) pane(out, 'glass', F, u - h, u + h, 3.75, head, -0.35, rgb('8fa3ac'));
    }
    if (detail === 3) for (let i = 0; i < 4; i++) fbox(out, 'flat', W, mid - 1.8, mid + 1.8, 0.08, 0.7 - i * 0.16, 0, 0.6 + i * 0.32, FLOOR);
    pane(out, 'glass', F, 1.2, 2.1, 1.2, 3.4, 0.05, DARK);
  }
  if (detail === 0) return;
  // Terrace roof.
  const T = wallFace([AX - 7, zf - 2.4], [AX + 7, zf - 2.4]);
  fbox(out, 'tile', T, -0.4, 14.4, 10.1, 10.45, -3.8, 0.35, TILE, { bottom: true });
  if (detail > 1) for (const u of [0.1, 4.6, 9.4, 13.9]) fbox(out, 'trim', T, u - 0.12, u + 0.12, 7.2, 10.1, -0.3, -0.06, CREAM);
}

/** Crest of the seaward gable: a shield in a wreath over two shells under a bow. */
function crest(out, F, u, y, detail) {
  if (detail < 2) {
    pane(out, 'paint', F, u - 0.8, u + 0.8, y + 2.3, y + 4.9, 0.05, TEAL);
    pane(out, 'paint', F, u - 2.8, u + 2.8, y, y + 1.7, 0.05, BLUE);
    return;
  }
  const n = detail === 3 ? 16 : 8,
    disc = (cy, rx, ry, d, color, k = n) => fan(out, 'paint', Array.from({ length: k }, (_, i) => F.P(u + rx * Math.cos((i / k) * 2 * Math.PI), cy + ry * Math.sin((i / k) * 2 * Math.PI), d)), color);
  // Wreath, shield, crown.
  if (detail === 3) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI, c = F.P(u + 0.78 * Math.cos(a), y + 3.55 + 1.12 * Math.sin(a), 0.1);
    lathe(out, 'paint', [c[0], c[2]], [[c[1] - 0.24, 0.05, 0.05], [c[1], 0.26, 0.18], [c[1] + 0.24, 0.05, 0.05]], 5, TEAL, { capBottom: true });
  }
  disc(y + 3.55, 0.95, 1.35, 0.1, TEAL);
  disc(y + 3.55, 0.66, 0.98, 0.16, PALE);
  fan(out, 'paint', [[-0.42, 4.1], [-0.42, 3.4], [0, 2.95], [0.42, 3.4], [0.42, 4.1]].map(([a, b]) => F.P(u + a, y + b, 0.21)), BLUE);
  fbox(out, 'paint', F, u - 0.36, u + 0.36, y + 4.55, y + 4.95, 0, 0.24, DEEP, { bottom: true });
  // The bow and the shells.
  const steps = detail === 3 ? 10 : 5;
  for (const s of [-1, 1]) {
    const arc = (r, i) => {
      const a = (i / steps) * (Math.PI / 2);
      return [u + s * (1.35 + r * Math.sin(a) * 0.98), y + r * Math.cos(a)];
    };
    for (let i = 0; i < steps; i++) {
      const [a, b, c, e] = [arc(1.45, i), arc(1.45, i + 1), arc(1.8, i + 1), arc(1.8, i)],
        P = (p, d) => F.P(p[0], p[1], d),
        turn = s > 0 ? (l) => l : (l) => l.slice().reverse();
      quad4(out, 'paint', ...turn([P(a, 0.25), P(b, 0.25), P(c, 0.25), P(e, 0.25)]), BLUE);
      quad4(out, 'paint', ...turn([P(e, 0.25), P(c, 0.25), P(c, 0), P(e, 0)]), BLUE);
      quad4(out, 'paint', ...turn([P(b, 0.25), P(a, 0.25), P(a, 0), P(b, 0)]), BLUE);
    }
    const shell = Array.from({ length: steps + 1 }, (_, i) => arc(1.35, i));
    fan(out, 'paint', (s > 0 ? [[u + s * 1.35, y], ...shell.slice().reverse()] : [[u + s * 1.35, y], ...shell]).map((p) => F.P(p[0], p[1], 0.1)), BLUE);
    if (detail === 3) for (let i = 1; i < 6; i++) {
      const a = (i / 6) * (Math.PI / 2), c = Math.cos(a), k = Math.sin(a), p = (r, o) => F.P(u + s * (1.35 + r * k * 0.98 + o * c), y + r * c - o * k, 0.15);
      quad4(out, 'paint', p(0.15, -0.03), p(0.15, 0.03), p(1.3, 0.06), p(1.3, -0.06), rgb('9dabd6'));
    }
  }
  disc(y + 0.7, 0.55, 0.42, 0.14, TEAL, 8);
  fbox(out, 'trim', F, u - 3.1, u + 3.1, y - 0.22, y, 0, 0.35, PALE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'paint', F, u + s * 2.55 - 0.35, u + s * 2.55 + 0.35, y - 0.95, y - 0.25, 0, 0.22, TEAL, { bottom: true });
}
/** The scrolled ornament over the top windows of the wing ends. */
function scrolls(out, F, u, y, detail) {
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'paint', F, u + s * 0.75 - 0.42, u + s * 0.75 + 0.42, y + 0.42, y + 0.58, 0, 0.12, DEEP, { bottom: true });
    if (detail === 3) {
      fbox(out, 'paint', F, u + s * 1.1 - 0.08, u + s * 1.1 + 0.08, y + 0.05, y + 0.45, 0, 0.12, DEEP, { bottom: true });
      fbox(out, 'paint', F, u + s * 0.5 - 0.08, u + s * 0.5 + 0.08, y + 0.1, y + 0.45, 0, 0.12, DEEP, { bottom: true });
    }
  }
  fbox(out, 'paint', F, u - 0.14, u + 0.14, y, y + 1.1, 0, 0.16, TEAL, { bottom: true });
}

const HIGH = 22.9; // parapet of the spine
const LOW = 16.9; // parapet of the wings
/** The seaward block with the crest and the spine behind it. */
function spine(out, detail) {
  const xl = AX - 12.3, xr = AX + 12.3, zs = 39.9, zn = 26.8;
  mass(out, xl, xr, zn, zs, -1.2, HIGH, detail);
  // Steps forward to the crest bay.
  const S = walls(AX - 8.35, AX + 8.35, 39.9, 41), C = walls(AX - 6.35, AX + 6.35, 41, 43.2);
  box(out, 'stucco', AX - 8.35, AX + 8.35, 38, 41, -1.2, 23.3, PINK, { bottom: false });
  box(out, 'stucco', AX - 6.35, AX + 6.35, 40.5, 43.2, -1.2, 24.6, PINK, { bottom: false });
  const half = [[6.35, 25.2], [4.95, 25.2], [4.7, 25.85], [4, 26.05], [3.3, 26.5], [2.7, 27.25], [2.1, 27.65], [1.3, 27.95], [0, 28.1]],
    keep = pick(detail, [0, 1, 5, 8], [0, 1, 4, 6, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]),
    side = keep.map((i) => half[i]),
    profile = [...side.map(([u, y]) => [6.35 - u, y]), ...side.slice(0, -1).reverse().map(([u, y]) => [6.35 + u, y])];
  shaped(out, C.s, 24, profile, 0.7, PINK);
  crest(out, C.s, 6.35, 22, detail);
  rows(out, C.s, TOP.slice(1), [[1.9, 'c'], [6.35, 't'], [10.8, 'c']], detail);
  for (const F of [C.e, C.w]) rows(out, F, TOP.slice(1), [[1.1, 'n']], detail);
  rows(out, S.s, TOP.slice(1), [[1, 'n'], [15.7, 'n']], detail);
  const B = walls(xl, xr, zn, zs);
  rows(out, B.s, TOP, [[1.9, 'a'], [22.7, 'a']], detail);
  rows(out, B.e, TOP, [[2.2, 'a'], [6.2, 'n'], [9.6, 'a']], detail);
  rows(out, B.w, TOP.slice(3), [[2.4, 'a'], [6.4, 'n'], [10.4, 'a']], detail);
  rows(out, B.n, TOP.slice(3), [[2.2, 'a'], [22, 'a']], detail);
  pots(out, B.e, HIGH, [8], detail);
  // The spine itself.
  const wx = -10.4, ex = 7.8, nz = -28;
  mass(out, wx, ex, nz, zn, -1.2, 22.3, detail);
  const W = walls(wx, ex, nz, zn);
  rows(out, W.w, TOP, [2, 5.4, 9, 12.4].map((u, i) => [u, i === 2 ? 'n' : 'a']).concat([[39, 'a'], [42.6, 'n'], [46, 'a'], [49.6, 'a'], [53, 'a']]), detail);
  rows(out, W.e, TOP, [2, 5.6, 9, 32, 35.6, 39, 42.6, 46.2, 50, 53].map((u, i) => [u, i % 3 === 2 ? 'n' : 'a']), detail);
  pots(out, W.w, 22.3, [5, 12, 44, 52], detail);
  pots(out, W.e, 22.3, [4, 36, 46], detail);
  // Projecting bay of the west side.
  mass(out, -12.6, wx + 0.5, -11.7, 9.1, -1.2, 22.8, detail);
  const P = walls(-12.6, wx, -11.7, 9.1);
  rows(out, P.w, TOP, rhythm(20.8, 2.2), detail);
  // North block, the counterpart of the seaward one.
  mass(out, xl, xr, -41, nz, -1.2, HIGH, detail);
  const N = walls(xl, xr, -41, nz);
  rows(out, N.n, TOP, [2.2, 6.2, 9.4, 12.3, 15.2, 18.4, 22.4].map((u, i) => [u, i === 2 || i === 4 ? 'n' : 'a']), detail);
  rows(out, N.e, TOP.slice(3), [[2.4, 'a'], [6.4, 'n'], [10.4, 'a']], detail);
  rows(out, N.w, TOP.slice(3), [[2.4, 'a'], [6.4, 'n'], [10.4, 'a']], detail);
  // Two stair towers with tiled roofs on the seaward block.
  for (const [x0, x1, z0, z1, y, rise, wins] of [[AX - 5.8, AX + 0.4, 30.4, 35.4, 26.4, 1.25, 1], [5, 9.2, 26.9, 31, 26, 1, 1]]) {
    box(out, 'stucco', x0, x1, z0, z1, 21, y, PINK, { bottom: false });
    hip(out, x0, x1, z0, z1, y + 0.1, rise, 0.35, detail === 3 ? 3 : Math.min(detail, 2));
    if (detail < 1 || !wins) continue;
    for (const F of Object.values(walls(x0, x1, z0, z1)))
      for (const k of [-1, 0, 1]) {
        const u = F.length / 2 + k * 0.92, r = 0.3, spring = y - 0.95;
        if (detail === 1) pane(out, 'glass', F, u - r, u + r, y - 2, y - 0.7, 0.05, DARK);
        else {
          fan(out, 'glass', [[u - r, y - 2.1], [u + r, y - 2.1], ...roundArch(r, detail === 3 ? 8 : 4).reverse().map(([a, h]) => [u + a, spring + h])].map(([a, b]) => F.P(a, b, 0.04)), DARK);
          if (detail === 3) fbox(out, 'trim', F, u - r - 0.1, u + r + 0.1, y - 2.24, y - 2.1, 0, 0.12, PALE, { bottom: true });
        }
      }
  }
  if (detail > 1) for (const [x, z] of [[AX - 7.4, 38.6], [AX + 6.6, 37.4]]) {
    lathe(out, 'paint', [x, z], [[22, 0.09, 0.09], [32, 0.04, 0.04]], detail === 3 ? 6 : 4, CREAM);
  }
}

/** The garden front: shaped gables either side of the tower, and its open belfry. */
function towerFront(out, detail) {
  const cz = 7.2, ex = 10.3, x1 = 13.5, half = 3.1, body = 26.7;
  box(out, 'stucco', 7, ex, cz - 10.3, cz + 10.3, -1.2, 21.6, PINK, { bottom: false });
  const E = walls(7, ex, cz - 10.3, cz + 10.3).e, n = pick(detail, 2, 4, 8, 12);
  const g = roundGable(2.9, 22.3, 23.8, n).slice(1, -1);
  // Parapet: a round gable, then a scroll up against the tower; the same mirrored.
  const left = [[0, 22.3], ...g.map(([u, y]) => [2.6 + u, y]), [5.9, 22.3], [6.3, 22.6], [6.6, 23.3], [7.2, 23.6], [7.2, 24.2]];
  shaped(out, E, 21.4, left, 0.5, PINK);
  shaped(out, E, 21.4, left.map(([u, y]) => [20.6 - u, y]).reverse(), 0.5, PINK);
  rows(out, E, TOP, [[2.4, 'a'], [5.6, 'a'], [15, 'a'], [18.2, 'a']], detail);
  // Penthouse across the roof, ending in a gable to the west.
  box(out, 'stucco', -8, 5, cz - 3, cz + 2.9, 21, 25.7, PINK, { bottom: false });
  const S = walls(-8, 5, cz - 3, cz + 2.9);
  if (detail > 0) {
    shaped(out, S.w, 24.8, roundGable(2.95, 25.8, 27, n).map(([u, y]) => [u + 2.95, y]), 0.4, PINK);
    for (const F of [S.s, S.n]) {
      pane(out, 'glass', F, 7, 9, 23.1, 24.8, 0.05, GLASS);
      if (detail === 3) for (const u of [7, 7.97, 8.94]) fbox(out, 'paint', F, u, u + 0.06, 23.1, 24.8, 0, 0.1, TEAL);
      pane(out, 'glass', F, 2.6, 3.4, 23.4, 24.6, 0.05, GLASS);
    }
  }
  // Tower.
  box(out, 'stucco', 4.6, x1, cz - half, cz + half, -1.2, body, PINK, { bottom: false });
  const T = walls(4.6, x1, cz - half, cz + half);
  if (detail > 0) for (const F of Object.values(T)) {
    fbox(out, 'trim', F, -0.12, F.length + 0.12, body - 0.35, body, 0, 0.14, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.06, F.length + 0.06, body - 1.05, body - 0.88, 0, 0.09, PALE, { bottom: true });
  }
  rows(out, T.e, TOP, [[1.7, 'a'], [4.5, 'a']], detail);
  if (detail > 0) {
    // Crest of the tower.
    const m = pick(detail, 0, 6, 8, 14);
    fan(out, 'paint', Array.from({ length: m }, (_, i) => T.e.P(half + 0.68 * Math.cos((i / m) * 2 * Math.PI), 22.9 + 1.2 * Math.sin((i / m) * 2 * Math.PI), 0.08)), TEAL);
    if (detail > 1) {
      fan(out, 'paint', [[-0.38, 0.5], [-0.38, -0.25], [0, -0.75], [0.38, -0.25], [0.38, 0.5]].map(([a, b]) => T.e.P(half + a, 23 + b, 0.13)), PALE);
      fbox(out, 'paint', T.e, half - 0.32, half + 0.32, 23.95, 24.45, 0, 0.16, DEEP, { bottom: true });
    }
    pane(out, 'glass', T.s, 1.5, 2.2, 23.4, 24.4, 0.05, GLASS);
  }
  belfry(out, [x1 - half, cz], body, detail);
}
function belfry(out, [cx, cz], y0, detail) {
  const at = (F) => F, r = 2.45, w = 1.55, top = y0 + 3.7,
    sides = [facade([cx, cz + r], [1, 0]), facade([cx + r, cz], [0, -1]), facade([cx, cz - r], [-1, 0]), facade([cx - r, cz], [0, 1])],
    c = r * 0.62,
    ring = [[-c, r], [c, r], [r, c], [r, -c], [c, -r], [-c, -r], [-r, -c], [-r, c]].map(([x, z]) => [cx + x, cz + z]);
  box(out, 'trim', cx - 2.8, cx + 2.8, cz - 2.8, cz + 2.8, y0 - 0.05, y0 + 0.12, PALE, { bottom: false });
  if (detail < 2) {
    extrude(out, 'stucco', ring, y0, top, PALE);
    if (detail === 1) for (const F of sides) pane(out, 'glass', F, -0.6, 0.6, y0 + 0.2, y0 + 2.8, 0.05, DARK);
    else for (const F of sides) pane(out, 'glass', F, -0.6, 0.6, y0 + 0.2, y0 + 2.8, 0.05, DARK);
  } else {
    const steps = detail === 3 ? 12 : 6;
    for (const F of sides) {
      // An open arch in each side under a small pediment on pilasters.
      arcade(out, at(F), { u0: -c, u1: c, y0, y1: top, arches: [[0, 0.62, y0 + 2.15]], thick: 0.45, steps, color: PALE, band: DEEP });
      for (const s of [-1, 1]) fbox(out, 'trim', F, s * 1.12 - 0.16, s * 1.12 + 0.16, y0, y0 + 2.85, 0, 0.18, PALE);
      const P = (u, y, d) => F.P(u, y, d);
      fbox(out, 'trim', F, -1.4, 1.4, y0 + 2.85, y0 + 3.02, 0, 0.26, PALE, { bottom: true });
      for (const s of [-1, 1]) {
        const a = [s * 1.45, y0 + 3.02], b = [0, y0 + 3.62], up = 0.16,
          q = [P(a[0], a[1], 0.26), P(b[0], b[1], 0.26), P(b[0], b[1] + up, 0.26), P(a[0], a[1] + up, 0.26)],
          k = [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1] + up, 0), P(a[0], a[1] + up, 0)],
          t = s < 0 ? (l) => l : (l) => l.slice().reverse();
        quad4(out, 'trim', ...t(q), PALE);
        quad4(out, 'trim', ...t([q[3], q[2], k[2], k[3]]), PALE);
        quad4(out, 'trim', ...t([k[0], k[1], q[1], q[0]]), DEEP);
      }
    }
    // Chamfered corners with a pier, an urn on a volute before each.
    for (let i = 1; i < 8; i += 2) {
      const F = wallFace(ring[i], ring[(i + 1) % 8]);
      fbox(out, 'stucco', F, 0, F.length, y0, top, -0.4, 0, PALE);
      const o = F.P(F.length / 2, 0, 0.42);
      lathe(out, 'trim', [o[0], o[2]], detail === 3 ? [[y0 + 0.1, 0.3, 0.3], [y0 + 1.3, 0.24, 0.24], [y0 + 1.4, 0.32, 0.32], [y0 + 1.55, 0.14, 0.14], [y0 + 2, 0.26, 0.26], [y0 + 2.35, 0.1, 0.1], [y0 + 2.7, 0, 0]] : [[y0 + 0.1, 0.3, 0.3], [y0 + 1.4, 0.24, 0.24], [y0 + 2.7, 0, 0]], detail === 3 ? 8 : 5, PALE);
    }
    box(out, 'flat', cx - 2.2, cx + 2.2, cz - 2.2, cz + 2.2, y0, y0 + 0.14, DEEP, { bottom: false });
    // Obelisks at the corners of the tower.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const o = [cx + sx * 2.72, cz + sz * 2.72];
      lathe(out, 'trim', o, [[y0, 0.28, 0.28], [y0 + 0.45, 0.28, 0.28], [y0 + 0.5, 0.2, 0.2], [y0 + 1.6, 0.13, 0.13], [y0 + 1.85, 0, 0]], detail === 3 ? 6 : 4, PALE, { rotation: Math.PI / 4 });
      if (detail === 3) {
        // The scroll between obelisk and belfry.
        const d = [-sx, -sz], q = (k, y, s) => [o[0] + d[0] * k + s * 0.09 * d[1], y, o[1] + d[1] * k - s * 0.09 * d[0]],
          pts = [[0.15, 0.35], [0.4, 0.4], [0.6, 0.7], [0.75, 1.3]];
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
          const l = [q(pts[i][0], y0 + 0.1, s), q(pts[i + 1][0], y0 + 0.1, s), q(pts[i + 1][0], y0 + pts[i + 1][1], s), q(pts[i][0], y0 + pts[i][1], s)];
          quad4(out, 'trim', ...(s > 0 ? l : l.reverse()), PALE);
        }
      }
    }
  }
  // Cornice, a hollow curved roof, the little lantern with its balustrade, dome and finial.
  const turn = Math.PI / 8, k = 1.0;
  const R = (y, q) => [y, q * k, q * k];
  lathe(out, 'trim', [cx, cz], detail < 2 ? [R(top, 2.6), R(top + 0.75, 2.75)] : [R(top, 2.6), R(top + 0.25, 2.6), R(top + 0.4, 2.85), R(top + 0.75, 2.85)], 8, PALE, { rotation: turn, capBottom: true });
  lathe(out, 'stucco', [cx, cz], pick(detail, [R(top + 0.75, 2.6), R(top + 1.8, 1.35)], [R(top + 0.75, 2.7), R(top + 1.2, 1.9), R(top + 1.8, 1.4)], [R(top + 0.75, 2.75), R(top + 1.05, 2.1), R(top + 1.45, 1.6), R(top + 1.8, 1.42)], [R(top + 0.75, 2.75), R(top + 0.95, 2.3), R(top + 1.2, 1.9), R(top + 1.5, 1.6), R(top + 1.8, 1.42)]), 8, PINK, { rotation: turn });
  const y1 = top + 1.8;
  if (detail < 2) {
    lathe(out, 'stucco', [cx, cz], [R(y1 - 0.1, 1.15), R(y1 + 1.75, 1.15)], detail ? 8 : 6, PALE, { rotation: turn });
    if (detail) for (const F of [facade([cx, cz + 1.07], [1, 0]), facade([cx + 1.07, cz], [0, -1]), facade([cx, cz - 1.07], [-1, 0]), facade([cx - 1.07, cz], [0, 1])]) pane(out, 'glass', F, -0.28, 0.28, y1 + 0.4, y1 + 1.4, 0.05, DARK);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = turn + (i / 8) * 2 * Math.PI;
      lathe(out, 'stucco', [cx + 1.02 * Math.cos(a), cz + 1.02 * Math.sin(a)], [[y1 - 0.1, 0.2, 0.2], [y1 + 1.6, 0.17, 0.17]], detail === 3 ? 6 : 4, PALE);
      const b = turn + ((i + 1) / 8) * 2 * Math.PI, F = wallFace([cx + 1.05 * Math.cos(b), cz + 1.05 * Math.sin(b)], [cx + 1.05 * Math.cos(a), cz + 1.05 * Math.sin(a)]);
      fbox(out, 'trim', F, 0.1, F.length - 0.1, y1 + 0.42, y1 + 0.52, -0.1, 0.04, PALE, { bottom: true });
      if (detail === 3) for (const u of [0.25, 0.4, 0.55]) fbox(out, 'trim', F, u - 0.04, u + 0.04, y1 - 0.05, y1 + 0.42, -0.07, 0.01, PALE);
    }
    lathe(out, 'flat', [cx, cz], [R(y1 - 0.1, 1.3), R(y1 + 0.03, 1.3)], 8, DEEP, { rotation: turn });
  }
  const m = pick(detail, 6, 8, 12, 20);
  lathe(out, 'trim', [cx, cz], [R(y1 + 1.55, 1.3), R(y1 + 1.72, 1.5), R(y1 + 1.9, 1.5)], detail ? 8 : 6, PALE, { rotation: turn, capBottom: true });
  const dome = pick(detail, [0, 0.6, 1], [0, 0.6, 1], [0, 0.35, 0.65, 0.88, 1], [0, 0.2, 0.4, 0.6, 0.78, 0.92, 1]);
  lathe(out, 'stucco', [cx, cz], dome.map((h) => [y1 + 1.88 + 1.35 * h, 1.08 * Math.sqrt(Math.max(0, 1 - h * h)), 1.08 * Math.sqrt(Math.max(0, 1 - h * h))]), m, PALE);
  lathe(out, 'trim', [cx, cz], detail === 3 ? [[y1 + 3.15, 0.12, 0.12], [y1 + 3.45, 0.24, 0.24], [y1 + 3.75, 0.24, 0.24], [y1 + 3.85, 0.1, 0.1], [y1 + 4.45, 0, 0]] : [[y1 + 3.1, 0.2, 0.2], [y1 + 4.45, 0, 0]], detail === 3 ? 8 : 4, PALE);
}

/** The south-west wing towards the lawn, its end pavilion and the scroll where it meets the spine. */
function southWest(out, detail) {
  const x0 = -44.6, x1 = AX - 12.3, zs = 39.9, zn = 26.8;
  mass(out, x0, x1, zn, zs, -1.2, LOW, detail);
  const W = walls(x0, x1, zn, zs);
  const cols = [[12.2, 'a'], [15.8, 'a'], [18.8, 'n'], [21.7, 'a'], [25.4, 'a'], [28.4, 'n'], [31.7, 'a']];
  rows(out, W.s, WING, cols.map(([u, k]) => [u - 0.6, k]), detail);
  rows(out, W.n, WING, cols.map(([u, k]) => [33.5 - u + 0.6, k]), detail);
  pots(out, W.s, LOW, [12.5, 16.3, 22, 26.5], detail);
  pots(out, W.n, LOW, [6, 11, 17, 21], detail);
  // End pavilion under a hipped roof.
  const px = x0 + 9;
  box(out, 'stucco', x0 - 0.05, px, zn - 1.2, zs + 1.4, -1.2, 17.35, PINK, { bottom: false });
  hip(out, x0, px, zn - 1.2, zs + 1.4, 17.45, 2.4, 0.5, detail);
  const P = walls(x0 - 0.05, px, zn - 1.2, zs + 1.4);
  rows(out, P.s, WING, [[4.5, 'a']], detail);
  rows(out, P.n, WING, [[4.5, 'a']], detail);
  rows(out, P.w, WING, [[2.4, 'a'], [7.2, 'a'], [12.6, 'a']], detail);
  scrolls(out, P.s, 4.5, 15.6, detail);
  scrolls(out, P.n, 4.5, 15.6, detail);
  if (detail > 1) box(out, 'stucco', x0 + 3.4, x0 + 4.5, zn + 2.2, zn + 3.4, 17.4, 20.7, PALE);
  // The scroll up to the six-storey block.
  if (detail === 0) return;
  for (const F of [facade([x1 - 1.7, zs], [1, 0]), facade([x1, zn], [-1, 0])]) {
    const up = F.along[0] > 0, prof = [[0, LOW], [0.12, 17.5], [0.6, 17.85], [1, 18.1], [1.35, 18.8], [1.7, 19.6]];
    shaped(out, F, LOW - 0.5, up ? prof : prof.map(([u, y]) => [1.7 - u, y]).reverse(), 0.4, PINK, up ? 0.02 : 0.02);
  }
}

/** The south-east wing: two round gables to the beach with a tiled bay between them. */
function southEast(out, detail) {
  const x0 = 33.6, x1 = 50.1, zf = 70.7, zn = 18, n = pick(detail, 2, 6, 10, 18);
  mass(out, x0 + 0.1, x1 - 0.1, zn, zf - 6, -1.2, LOW, detail);
  const E = walls(x0 + 0.1, x1 - 0.1, zn, zf - 6);
  rows(out, E.e, WING, rhythm(46.7 - 14, 2.4), detail);
  rows(out, E.w, WING, rhythm(46.7 - 22, 2.4).map(([u, k]) => [u + 22, k]), detail);
  pots(out, E.e, LOW, [3, 9, 16, 23, 30], detail);
  pots(out, E.w, LOW, [28, 34, 41], detail);
  // The gabled end.
  const w = 5.9;
  for (const x of [x0, x1 - w]) {
    box(out, 'stucco', x, x + w, zf - 6.1, zf, -1.2, 17.2, PINK, { bottom: false });
    const F = walls(x, x + w, zf - 6.1, zf);
    const gable = roundGable(w / 2, 17.95, 19.4, n).map(([u, y]) => [u + w / 2, y]);
    shaped(out, F.s, 17, gable, 0.45, PINK);
    const outer = x === x0 ? F.w : F.e,
      g2 = roundGable(3.05, 17.95, 19.4, n).map(([u, y]) => [u + 3.05, y]);
    shaped(out, outer, 17, g2, 0.45, PINK);
    if (detail > 0) box(out, 'stucco', x === x0 ? x + w - 0.45 : x, x === x0 ? x + w : x + 0.45, zf - 6.1, zf - 0.45, 17, 17.95, PINK, { bottom: false });
    rows(out, F.s, WING, [[w / 2, 'a']], detail);
    rows(out, outer, WING, [[3.05, 'a']], detail);
    scrolls(out, F.s, w / 2, 15.6, detail);
    scrolls(out, outer, 3.05, 15.6, detail);
    if (detail > 0) pane(out, 'glass', F.s, w / 2 - 1, w / 2 + 1, 0.5, 3.6, 0.05, GLASS);
  }
  const a = x0 + w, b = x1 - w, zc = zf - 0.7;
  box(out, 'stucco', a - 0.05, b + 0.05, zf - 6.1, zc, -1.2, 15.6, PINK, { bottom: false });
  const C = wallFace([a, zc], [b, zc]), L = b - a;
  quad4(out, 'tile', C.P(0, 15.65, 0.35), C.P(L, 15.65, 0.35), C.P(L, 17.9, -2.8), C.P(0, 17.9, -2.8), TILE);
  quad4(out, 'tile', C.P(L, 15.65, -5.9), C.P(0, 15.65, -5.9), C.P(0, 17.9, -2.8), C.P(L, 17.9, -2.8), TILE);
  if (detail > 1) fbox(out, 'trim', C, 0, L, 15.45, 15.63, 0, 0.35, DARK, { bottom: true });
  if (detail === 3) for (let i = 1; i < 10; i++) {
    const u = (L * i) / 10;
    quad4(out, 'tile', C.P(u - 0.09, 15.72, 0.32), C.P(u, 15.8, 0.32), C.P(u, 18.02, -2.8), C.P(u - 0.09, 17.94, -2.8), rgb('688789'));
    quad4(out, 'tile', C.P(u, 15.8, 0.32), C.P(u + 0.09, 15.72, 0.32), C.P(u + 0.09, 17.94, -2.8), C.P(u, 18.02, -2.8), rgb('54706f'));
  }
  if (detail > 0) for (const y of [0, ...WING]) {
    for (const [u, h] of [[L / 2, 0.85], [L / 2 - 1.65, 0.4], [L / 2 + 1.65, 0.4]]) {
      pane(out, 'glass', C, u - h, u + h, y + 0.6, y + 2.75, 0.05, GLASS);
      if (detail === 3) {
        for (const s of [-1, 1]) fbox(out, 'paint', C, u + s * h - 0.05, u + s * h + 0.05, y + 0.6, y + 2.75, 0, 0.12, TEAL);
        fbox(out, 'paint', C, u - h, u + h, y + 2.7, y + 2.8, 0, 0.12, TEAL);
        if (h > 0.5) fbox(out, 'paint', C, u - 0.03, u + 0.03, y + 0.6, y + 2.75, 0, 0.1, TEAL);
      }
    }
    if (detail > 1) for (const u of [L / 2 - 1.05, L / 2 + 1.05]) fbox(out, 'stucco', C, u - 0.11, u + 0.11, y + 0.3, y + 3.2, 0, 0.16, PINK);
  }
  // Pavilion with a hipped roof where the wing turns to the spine.
  box(out, 'stucco', 40, x1 + 0.5, zn - 0.1, 32, -1.2, 19, PINK, { bottom: false });
  hip(out, 40, x1 + 0.5, zn - 0.1, 32, 19.1, 2.1, 0.45, detail);
  const P = walls(40, x1 + 0.5, zn - 0.1, 32);
  rows(out, P.e, [...WING, 15.6], [[3, 'a'], [7, 'n'], [11, 'a']], detail);
  rows(out, P.n, [...WING, 15.6], [[2.8, 'a'], [7.8, 'a']], detail);
  // Four storeys linking it to the spine.
  mass(out, AX + 12.2, 40.1, 26.6, 39.4, -1.2, LOW, detail);
  const K = walls(AX + 12.2, 40.1, 26.6, 39.4);
  rows(out, K.s, WING, rhythm(19.8, 2.2), detail);
  rows(out, K.n, WING, rhythm(26.7, 2.2), detail);
  pots(out, K.s, LOW, [5, 12], detail);
}

/** The two north wings, drawn like the seaward ones without their ornament. */
function north(out, detail) {
  mass(out, -42.7, AX - 12.2, -44.4, -28, -1.2, LOW, detail);
  const A = walls(-42.7, AX - 12.2, -44.4, -28);
  rows(out, A.s, [1.6, ...WING], rhythm(31.6, 2.4), detail);
  rows(out, A.n, [1.6, ...WING], rhythm(16.4, 2), detail);
  mass(out, -42.7, -27.8, -71.1, -44.3, -1.2, LOW, detail);
  const B = walls(-42.7, -27.8, -71.1, -44.3);
  rows(out, B.e, [1.6, ...WING], rhythm(26.8, 2.4), detail);
  rows(out, wallFace([-42.7, -71.1], [-42.7, -28]), [1.6, ...WING], rhythm(43.1, 2.4), detail);
  rows(out, B.n, [1.6, ...WING], rhythm(14.9, 2.4), detail);
  mass(out, AX + 12.2, 45.4, -45, -30, -1.2, LOW, detail);
  const C = walls(AX + 12.2, 45.4, -45, -30);
  rows(out, C.s, [1.6, ...WING], rhythm(32, 2.4), detail);
  rows(out, C.n, [1.6, ...WING], rhythm(17, 2.4).map(([u, k]) => [u + 14.4, k]), detail);
  mass(out, 31.2, 45.4, -70.5, -44.9, -1.2, LOW, detail);
  const D = walls(31.2, 45.4, -70.5, -44.9);
  rows(out, wallFace([45.4, -30], [45.4, -70.5]), [1.6, ...WING], rhythm(40.5, 2.4), detail);
  rows(out, D.w, [1.6, ...WING], rhythm(25.6, 2.4), detail);
  rows(out, D.n, [1.6, ...WING], rhythm(14.2, 2.4), detail);
}

/** The porte-cochere on the garden side: an arcade with the hotel's name over the wide middle arch. */
function porte(out, detail) {
  const x0 = 10.2, x1 = 26.8, z0 = -25.4, z1 = 12.8, top = 6.9, E = wallFace([x1, z1], [x1, z0]), L = z1 - z0;
  if (detail < 2) {
    box(out, 'stucco', x0 - 2.6, x1, z0, z1, -1.2, top, PINK, { bottom: false });
    if (detail === 1) for (const [u, r] of [[4.4, 2.1], [11.2, 2.1], [L / 2, 3.1], [L - 11.2, 2.1], [L - 4.4, 2.1]]) pane(out, 'glass', E, u - r, u + r, 0.1, 4.9, 0.05, DARK);
    return;
  }
  const steps = detail === 3 ? 16 : 8;
  arcade(out, E, { u0: 0, u1: L, y0: -1.2, y1: top, arches: [[4.4, 2.1, 3], [11.2, 2.1, 3], [L / 2, 3.1, 2.35], [L - 11.2, 2.1, 3], [L - 4.4, 2.1, 3]], thick: 0.9, steps });
  for (const [a, b] of [[[x0, z1], [x1 - 0.9, z1]], [[x1 - 0.9, z0], [x0, z0]]]) {
    const F = wallFace(a, b);
    arcade(out, F, { u0: 0, u1: F.length, y0: -1.2, y1: top, arches: [[4, 2.1, 3], [11.2, 2.1, 3]], thick: 0.7, steps });
  }
  box(out, 'flat', x0 - 2.6, x1 - 0.9, z0 + 0.7, z1 - 0.7, top - 0.9, top - 0.45, CREAM);
  box(out, 'flat', x0 - 2.6, x1, z0, z1, -1.2, 0.08, FLOOR, { bottom: false });
  // The shaded wall behind with its doors.
  const W = wallFace([10.3, 12.1], [10.3, -3.1]), V = wallFace([7.8, -3.2], [7.8, -24.6]);
  for (const F of [W, V]) pane(out, 'stucco', F, 0, F.length, 0.08, top - 0.9, 0.03, SHADE);
  for (const [F, us] of [[W, [3, 7.6, 12.2]], [V, [3.2, 8, 13, 18]]]) for (const u of us)
    fan(out, 'glass', [[u - 1.2, 0.1], [u + 1.2, 0.1], ...roundArch(1.2, 8).reverse().map(([a, h]) => [u + a, 3 + h])].map(([a, y]) => F.P(a, y, 0.06)), DARK);
  // Steps, tiled panels beside the sign, and the name in script, drawn as a run of strokes.
  for (let i = 0; i < 3; i++) fbox(out, 'flat', E, L / 2 - 3.6, L / 2 + 3.6, -0.6, 0.08 - i * 0.16 - 0.0, 0, 0.45 + i * 0.4, FLOOR);
  for (const s of [-1, 1]) {
    fbox(out, 'paint', E, L / 2 + s * 3.7 - 0.34, L / 2 + s * 3.7 + 0.34, 4.9, 6.6, 0, 0.12, TEAL, { bottom: true });
    if (detail === 3) for (let i = 0; i < 4; i++) fbox(out, 'paint', E, L / 2 + s * 3.7 - 0.22, L / 2 + s * 3.7 + 0.22, 5 + i * 0.4, 5.24 + i * 0.4, 0.1, 0.17, i % 2 ? BLUE : CREAM);
  }
  if (detail === 3) script(out, E, L / 2, 5.85);
  else pane(out, 'paint', E, L / 2 - 2.6, L / 2 + 2.6, 5.9, 6.2, 0.06, TEAL);
}
/** "Royal Hawaiian" as thin strokes in a slanted hand; [x, y] in a cell one high. */
function script(out, F, mid, y) {
  const G = {
    R: [[0, 0, 0.15, 1], [0.15, 1, 0.55, 0.85], [0.55, 0.85, 0.12, 0.5], [0.12, 0.5, 0.6, 0]],
    H: [[0, 0, 0.18, 1], [0.5, 0, 0.68, 1], [0.05, 0.5, 0.62, 0.55]],
    o: [[0.05, 0.25, 0.2, 0.5], [0.2, 0.5, 0.38, 0.3], [0.38, 0.3, 0.2, 0], [0.2, 0, 0.05, 0.25]],
    y: [[0.05, 0.5, 0.2, 0.05], [0.42, 0.5, 0.1, -0.45]],
    a: [[0.36, 0.48, 0.08, 0.25], [0.08, 0.25, 0.22, 0], [0.22, 0, 0.4, 0.45], [0.36, 0.48, 0.42, 0]],
    l: [[0.05, 0, 0.25, 1]],
    w: [[0.02, 0.5, 0.12, 0], [0.12, 0, 0.28, 0.4], [0.28, 0.4, 0.38, 0], [0.38, 0, 0.52, 0.5]],
    i: [[0.08, 0, 0.16, 0.5]],
    n: [[0.04, 0, 0.12, 0.5], [0.12, 0.42, 0.32, 0.48], [0.32, 0.48, 0.36, 0]],
  };
  const W = { R: 0.66, H: 0.78, o: 0.44, y: 0.44, a: 0.48, l: 0.24, w: 0.58, i: 0.22, n: 0.44, ' ': 0.4 },
    text = [...'Royal Hawaiian'],
    total = text.reduce((s, c) => s + W[c], 0),
    k = 0.92;
  let u = mid - (total * k) / 2;
  for (const c of text) {
    for (const [a, b, e, f] of G[c] ?? []) {
      const p = [u + a * k, y + b * k * 0.9], q = [u + e * k, y + f * k * 0.9], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * 0.04, ((q[0] - p[0]) / l) * 0.04];
      quad4(out, 'paint', F.P(p[0] - n[0], p[1] - n[1], 0.08), F.P(q[0] - n[0], q[1] - n[1], 0.08), F.P(q[0] + n[0], q[1] + n[1], 0.08), F.P(p[0] + n[0], p[1] + n[1], 0.08), TEAL);
    }
    u += W[c] * k;
  }
}

function build(out, detail) {
  ground(out, detail);
  loggia(out, detail);
  spine(out, detail);
  towerFront(out, detail);
  southWest(out, detail);
  southEast(out, detail);
  north(out, detail);
  porte(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['flat', 'stucco', 'trim', 'tile', 'glass', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
