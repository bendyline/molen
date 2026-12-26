/**
 * Futurium on the bend of the Spree in Berlin, by Richter Musikowski (opened in 2019): a five-sided block
 * whose skin of about 8,000 cast-glass cassettes folds under at both ends. The north and the south front are
 * dark sheets of glass 28 m wide that hang some 6 m over the forecourts; below them the skin runs back as a
 * soffit and two slanting flanks to the glazed entrances. The roof falls from both fronts to a valley, with
 * rows of solar collectors sunk between the paths of the Skywalk.
 *
 * Frame: +X east, +Z toward the Spree; Y = 0 at 32.144 m. The outline is OpenStreetMap way 500735910. Heights
 * are solved from four open photographs against that outline and Berlin's terrain model, and set 2.8 m lower than
 * the true ones, because the ground of the World lies that much lower here (reference-rights/open-review.md).
 */
import {
  fan,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  skin: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.42, metallic: 0.1 },
  walk: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  glazing: { localRef: 'palette:#fefefe', slot: 'window', roughness: 0.16, metallic: 0.2 },
  trim: { localRef: 'palette:#fdfdfd', slot: 'trim', roughness: 0.55, metallic: 0 },
};

const LIGHT = [0.62, 0.66, 0.6],
  SHADE = [0.4, 0.45, 0.42],
  JOINT = [0.27, 0.31, 0.3],
  WINDOW = [0.38, 0.55, 0.53],
  UNDER_LIGHT = [0.3, 0.33, 0.3],
  UNDER_SHADE = [0.19, 0.215, 0.2],
  UNDER_JOINT = [0.1, 0.115, 0.11];
const GLASS = rgb('20272c'),
  PRINT = rgb('363d41'),
  LINE = rgb('5b6468'),
  ENTRY = rgb('38424a'),
  WARM = rgb('8b7f66'),
  FRAME = rgb('1c2022'),
  WHITE = rgb('eceeec'),
  WALK = rgb('b9beba'),
  DECK = rgb('3c4144'),
  CURB = rgb('8f9694'),
  SOLAR = rgb('2b3b66'),
  THERMAL = rgb('453d52'),
  GRID = rgb('9aa3a3');

const [SW, NW, N, E, S] = site.outer; // corners, from the southwest clockwise
const DEEP = -1.2, // under the lowest ground at the feet of the flanks
  SOUTH = 6.2, // lower edge of the south front
  NORTH = 7,
  VALLEY = -11.75;
/** The roof: a valley across the block, 1.8 m lower at its east end, and a slope up to either front. */
const roofY = (x, z) => 18.4 - 0.025 * (x - NW[0]) + (z > VALLEY ? 0.0353 * (z - VALLEY) : 0.17 * (VALLEY - z));
const top = ([x, z]) => roofY(x, z);

// ------------------------------------------------------------------------------------- plane geometry

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Part of a convex polygon where side(p) >= 0. */
const clip = (poly, side) =>
  poly.flatMap((a, i) => {
    const b = poly[(i + 1) % poly.length],
      u = side(a),
      v = side(b);
    return [...(u >= 0 ? [a] : []), ...(u >= 0 !== v >= 0 ? [lerp(a, b, u / (u - v))] : [])];
  });
const area = (poly) =>
  poly.reduce((s, [x, y], i) => {
    const [u, v] = poly[(i + 1) % poly.length];
    return s + (x * v - u * y) / 2;
  }, 0);
const ccw = (poly) => (area(poly) < 0 ? poly.slice().reverse() : poly.slice());
const edges = (poly) =>
  poly.map(([a, b], i) => {
    const [c, d] = poly[(i + 1) % poly.length],
      l = Math.hypot(c - a, d - b) || 1;
    return ([x, y]) => ((c - a) * (y - b) - (d - b) * (x - a)) / l;
  });
/** A flat convex face; corners on a straight line or on each other are left out first. */
function face(out, slot, points, color) {
  const kept = points.filter((p, i) => {
    const q = points[(i + points.length - 1) % points.length];
    return Math.hypot(...p.map((v, k) => v - q[k])) > 1e-3;
  });
  const bent = kept.filter((p, i) => {
    const a = kept[(i + kept.length - 1) % kept.length],
      b = kept[(i + 1) % kept.length],
      u = p.map((v, k) => v - a[k]),
      w = b.map((v, k) => v - p[k]);
    return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) > 1e-4;
  });
  if (bent.length > 2) fan(out, slot, bent, color);
}
/** Convex polygon moved in by g on every side. */
const inset = (poly, g) => edges(poly).reduce((p, e) => clip(p, (q) => e(q) - g), poly);

/** A plane field seen from outside: at(u, v, d) is a point, `pieces` its convex parts in (u, v). */
function cassettes(out, at, pieces, detail, [light, shade, joint], tintAt) {
  for (const piece of pieces) face(out, 'skin', ccw(piece).map(([u, v]) => at(u, v, 0)), detail ? joint : lerp(light, shade, 0.5));
  if (detail === 0) return;
  const w = detail === 1 ? 3.6 : 1.3,
    h = detail === 1 ? 5 : 1.85,
    g = detail === 1 ? 0.96 : 0.91;
  for (const raw of pieces) {
    const piece = ccw(raw),
      sides = edges(piece);
    const us = piece.map((p) => p[0]),
      vs = piece.map((p) => p[1]);
    for (let row = Math.floor((2 * Math.min(...vs)) / h) - 1; row <= (2 * Math.max(...vs)) / h + 1; row++)
      for (let col = Math.floor(Math.min(...us) / w) - 1; col <= Math.max(...us) / w + 1; col++) {
        const u = (col + (row % 2 ? 0.5 : 0)) * w,
          v = (row * h) / 2;
        // The cast glass is printed with a drifting pattern of clouds.
        const cloud = 1 + 0.07 * Math.sin(u * 0.21 + v * 0.33) + 0.045 * Math.sin(u * 0.53 - v * 0.71 + 2) + 0.025 * (((row * 7 + col * 13) % 5) - 2);
        const [a, b] = tintAt?.(u, v) ?? [light, shade];
        for (const [s, color] of [[1, a], [-1, b]]) {
          let part = [[u - (g * w) / 2, v], [u + (g * w) / 2, v], [u, v + (s * g * h) / 2]];
          if (s < 0) part.reverse();
          for (const side of sides) if (part.length > 2) part = clip(part, side);
          if (part.length < 3 || area(part) < 0.03) continue;
          face(out, 'skin', part.map(([p, q]) => at(p, q, 0.05)), color.map((c) => c * cloud));
        }
      }
  }
}

/** Frame of a sloping plane through a, with +u toward b and +v toward c; at() looks to the side of `eye`. */
function plane(a, b, c, eye) {
  const sub = (p, q) => p.map((v, i) => v - q[i]),
    dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0),
    unit = (p) => p.map((v) => v / Math.sqrt(dot(p, p)));
  const e = unit(sub(b, a)),
    w = sub(c, a),
    f = unit(w.map((v, i) => v - dot(w, e) * e[i]));
  let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const flip = dot(n, sub(eye, a)) < 0;
  if (flip) n = n.map((v) => -v);
  // With the plane seen from behind, u runs the other way round to keep the winding.
  const k = flip ? -1 : 1;
  return {
    at: (u, v, d) => a.map((p, i) => p + e[i] * u * k + f[i] * v + n[i] * d),
    uv: (p) => [k * dot(sub(p, a), e), dot(sub(p, a), f)],
  };
}

// ------------------------------------------------------------------------------------- the parts

/** Outer face of a side wall from corner a to b; `cuts` says how far the skin folds under at either end. */
function side(out, a, b, detail, cuts, kink, tintAt) {
  const F = wallFace(a, b),
    L = F.length,
    y = (u) => top(lerp(a, b, u / L));
  const [p, q] = cuts;
  const ring = [
    ...(p ? [[p.foot, DEEP], [0, p.y]] : [[0, DEEP]]),
    [0, y(0)],
    ...(kink ? [[kink, y(kink)]] : []),
    [L, y(L)],
    ...(q ? [[L, q.y], [L - q.foot, DEEP]] : [[L, DEEP]]),
  ];
  const pieces = kink ? [clip(ring, (r) => kink - r[0]), clip(ring, (r) => r[0] - kink)] : [ring];
  cassettes(out, F.P, pieces, detail, [LIGHT, SHADE, JOINT], detail > 1 ? tintAt : undefined);
  // Edge strip under the roof path.
  if (detail)
    for (const [u, v] of kink ? [[0, kink], [kink, L]] : [[0, L]])
      quad4(out, 'trim', F.P(u, y(u) - 0.3, 0.09), F.P(v, y(v) - 0.3, 0.09), F.P(v, y(v), 0.09), F.P(u, y(u), 0.09), CURB);
}

/** Letters of the name as strokes on a grid 1 wide and 1 high. */
const LETTERS = {
  F: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.52, 0.8, 0.52]],
  U: [[0, 0, 0, 1], [0, 0, 1, 0], [1, 0, 1, 1]],
  T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 0.5, 1, 1], [0, 0.5, 1, 0.5], [0.95, 0, 0.95, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  M: [[0, 0, 0, 1], [0, 1, 1, 1], [0.5, 0.3, 0.5, 1], [1, 0, 1, 1]],
};

/** A hanging glass front a → b with its soffit, slanting flanks and the entrance behind them. */
function front(out, a, b, low, detail, { rows, depth, floor, head, feet, t0, t1 }) {
  const F = wallFace(a, b),
    L = F.length,
    ya = top(a),
    yb = top(b);
  quad4(out, 'glazing', F.P(0, low), F.P(L, low), F.P(L, yb), F.P(0, ya), GLASS);
  const flat = (slot, u, v, y, Y, d, color) => quad4(out, slot, F.P(u, y, d), F.P(v, y, d), F.P(v, Y, d), F.P(u, Y, d), color);
  const at = (u) => ya + ((yb - ya) * u) / L,
    sill = low + 1.95,
    lintel = sill + rows * 3.84;
  if (detail) {
    // Printed glass round the clear panes.
    flat('glazing', 0, L, low, sill, 0.04, PRINT);
    quad4(out, 'glazing', F.P(0, lintel, 0.04), F.P(L, lintel, 0.04), F.P(L, at(L), 0.04), F.P(0, at(0), 0.04), PRINT);
    for (const [u, v] of [[0, 0.75], [L - 0.75, L]]) flat('glazing', u, v, sill, lintel, 0.04, PRINT);
  }
  if (detail > 1) {
    for (let i = 0; i <= rows; i++) flat('trim', 0, L, sill + i * 3.84 - 0.045, sill + i * 3.84 + 0.045, 0.08, LINE);
    for (let i = 0; i <= 12; i++) {
      const u = 0.75 + ((L - 1.5) * i) / 12;
      quad4(out, 'trim', F.P(u - 0.035, low, 0.08), F.P(u + 0.035, low, 0.08), F.P(u + 0.035, at(u), 0.08), F.P(u - 0.035, at(u), 0.08), LINE);
    }
    [...'FUTURIUM'].forEach((letter, i) => {
      const u = L - 7.5 + i * 0.82,
        w = 0.56,
        h = 0.72,
        r = 0.075;
      for (const [x0, y0, x1, y1] of LETTERS[letter]) flat('trim', u + x0 * w - r, u + x1 * w + r, low + 0.75 + y0 * h - r, low + 0.75 + y1 * h + r, 0.12, WHITE);
    });
  } else if (detail) for (let i = 1; i < 6; i++) quad4(out, 'trim', F.P((L * i) / 6 - 0.08, low, 0.08), F.P((L * i) / 6 + 0.08, low, 0.08), F.P((L * i) / 6 + 0.08, at((L * i) / 6), 0.08), F.P((L * i) / 6 - 0.08, at((L * i) / 6), 0.08), LINE);

  // Behind and below the front: B at the foot of the entrance glass, T at its head.
  const A = [F.P(0, low), F.P(L, low)],
    B = [F.P(-feet[2], DEEP, -depth), F.P(L + feet[3], DEEP, -depth)],
    T = [F.P(t0, head, -depth), F.P(L - t1, head, -depth)],
    G = feet.slice(0, 2);
  // All of the fold is seen from below.
  const middle = F.P(L / 2, -80, -depth / 2);
  const under = [UNDER_LIGHT, UNDER_SHADE, UNDER_JOINT];
  const field = (points) => {
    const P = plane(points[0], points[1], points[2], middle);
    cassettes(out, P.at, [points.map(P.uv)], detail, under);
  };
  field([A[0], A[1], T[1]]);
  field([A[0], T[1], T[0]]);
  for (const k of [0, 1]) {
    field([A[k], T[k], B[k]]);
    field([A[k], B[k], G[k]]);
  }
  // Entrance glass between the flanks.
  const D = wallFace([B[0][0], B[0][2]], [B[1][0], B[1][2]]),
    W = D.length,
    [h0, h1] = [t0 + feet[2], W - t1 - feet[3]];
  const left = (y) => (h0 * (y - DEEP)) / (head - DEEP),
    right = (y) => W - ((W - h1) * (y - DEEP)) / (head - DEEP);
  const strip = (slot, y, Y, d, color) => quad4(out, slot, D.P(left(y), y, d), D.P(right(y), y, d), D.P(right(Y), Y, d), D.P(left(Y), Y, d), color);
  strip('plinth', DEEP, floor, 0, rgb('8c8a84'));
  strip('glazing', floor, head, 0, ENTRY);
  if (!detail) return;
  const n = detail > 1 ? 16 : 6;
  for (let i = 0; i < n; i++) {
    const u = h0 + ((h1 - h0) * i) / n,
      v = h0 + ((h1 - h0) * (i + 1)) / n;
    // Light timber walls of the foyer show through some panes.
    if (i % 4 === 1) quad4(out, 'glazing', D.P(u, floor + 2.65, 0.04), D.P(v, floor + 2.65, 0.04), D.P(v, head - 0.1, 0.04), D.P(u, head - 0.1, 0.04), WARM);
    if (detail > 1) quad4(out, 'trim', D.P(u - 0.05, floor, 0.08), D.P(u + 0.05, floor, 0.08), D.P(u + 0.05, head, 0.08), D.P(u - 0.05, head, 0.08), FRAME);
  }
  if (detail < 2) return;
  strip('trim', floor + 2.5, floor + 2.65, 0.08, FRAME);
  for (const u of [0.3, 0.52, 0.74]) for (const s of [-1, 0, 1]) quad4(out, 'trim', D.P(u * W + s * 0.95 - 0.06, floor, 0.12), D.P(u * W + s * 0.95 + 0.06, floor, 0.12), D.P(u * W + s * 0.95 + 0.06, floor + 2.5, 0.12), D.P(u * W + s * 0.95 - 0.06, floor + 2.5, 0.12), FRAME);
}

function roof(out, detail) {
  const on = (poly, h, slot, color) => face(out, slot, ccw(poly).reverse().map(([x, z]) => [x, roofY(x, z) + h, z]), color);
  const V = [NW[0], VALLEY],
    ring = ccw([NW, V, SW, S, E, N]),
    north = clip(ring, ([, z]) => VALLEY - z),
    south = clip(ring, ([, z]) => z - VALLEY);
  if (detail === 0) {
    for (const [half, s] of [[north, -1], [south, 1]]) {
      on(half, 0, 'walk', WALK);
      on(clip(inset(ring, 3), ([, z]) => s * (z - VALLEY) - 1.2), 0.15, 'roof', SOLAR);
    }
    return;
  }
  // Paths of the Skywalk along the edge and through the valley, the collector fields sunk between them.
  const inner = inset(ring, 2.9),
    WELL = -0.9;
  const fields = [clip(inner, ([, z]) => VALLEY - 1.1 - z), clip(inner, ([, z]) => z - VALLEY - 1.1)];
  for (const half of [north, south]) {
    const field = half === north ? fields[0] : fields[1];
    // The half less its field: cut along the field's own sides.
    let rest = half;
    for (const e of edges(ccw(field))) {
      const piece = clip(rest, (p) => -e(p));
      if (piece.length > 2 && Math.abs(area(piece)) > 0.02) on(piece, 0, 'walk', WALK);
      rest = clip(rest, e);
    }
    on(field, WELL, 'roof', DECK);
    const loop = ccw(field);
    loop.forEach((a, i) => {
      const b = loop[(i + 1) % loop.length];
      quad4(out, 'walk', [a[0], roofY(...a) + WELL, a[1]], [b[0], roofY(...b) + WELL, b[1]], [b[0], roofY(...b), b[1]], [a[0], roofY(...a), a[1]], CURB);
    });
  }
  // Rows of collectors, tilted south; the wide ones in the north are solar thermal.
  const rows = [
    ...[-34.2, -30.3, -26.2, -22.2].map((z) => [z, 0.95, THERMAL]),
    ...[-19, -16.1].map((z) => [z, 0.65, SOLAR]),
    ...Array.from({ length: 15 }, (_, i) => [-8.4 + i * 2.8, 0.65, SOLAR]),
  ];
  for (const [z, r, color] of detail === 1 ? rows.filter((_, i) => i % 2 === 0).map(([z, r, c]) => [z, r * 1.9, c]) : rows) {
    const field = z < VALLEY ? fields[0] : fields[1];
    const band = clip(clip(inset(field, 0.4), (p) => p[1] - z + r), (p) => z + r - p[1]);
    if (band.length < 3) continue;
    const at = (Z) => {
      const xs = band.filter((p) => Math.abs(p[1] - Z) < 0.02).map((p) => p[0]);
      return xs.length > 1 ? [Math.min(...xs), Math.max(...xs)] : null;
    };
    const lo = at(z + r),
      hi = at(z - r);
    if (!lo || !hi) continue;
    const x0 = Math.max(lo[0], hi[0]),
      x1 = Math.min(lo[1], hi[1]);
    for (const [a, b] of z < VALLEY || z > 16 ? [[x0, x1]] : [[x0, -5.4], [5.6, x1]]) {
      if (b - a < 2) continue;
      const p = (x, k) => [x, roofY(x, z) + (k > 0 ? -0.65 : -0.05), z + k * r];
      quad4(out, 'glazing', p(a, 1), p(b, 1), p(b, -1), p(a, -1), color);
      if (detail > 1) {
        const q = (x) => [x, roofY(x, z) + WELL, z - r];
        quad4(out, 'trim', q(b), q(a), p(a, -1), p(b, -1), GRID);
      }
    }
  }
  // Spur of the path with the plant well beside it and a glass deck at its end.
  const block = (x0, x1, z0, z1, h, slot, color) => {
    const ring = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]],
      p = ([x, z], g) => [x, roofY(x, z) + g, z];
    face(out, slot, ring.map((c) => p(c, h)), color);
    ring.forEach((a, i) => quad4(out, slot, p(a, -1.3), p(ring[(i + 1) % 4], -1.3), p(ring[(i + 1) % 4], h), p(a, h), color));
  };
  block(-4.6, -0.9, -10.7, 6.6, 0.05, 'walk', WHITE);
  block(-4.6, 4.9, 6.6, 14.8, 0.1, 'walk', GRID);
  if (detail === 1) return block(-0.9, 4.9, -10.7, 6.6, 0.1, 'roof', DECK);
  for (const [x0, x1, z0, z1] of [[-0.9, -0.4, -10.7, 6.6], [4.4, 4.9, -10.7, 6.6], [-0.4, 4.4, -10.7, -10.2], [-0.4, 4.4, 6.1, 6.6]]) block(x0, x1, z0, z1, 0.6, 'walk', WHITE);
  block(0.6, 3.4, -7.6, 5.4, -0.2, 'trim', GRID);
  for (let i = 0; i < 7; i++)
    for (const x of [1.3, 2.7]) {
      const z = -6.6 + i * 1.85;
      lathe(out, 'trim', [x, z], [[roofY(x, z) - 0.3, 0.6, 0.6], [roofY(x, z) + 0.05, 0.6, 0.6]], 8, FRAME, { capBottom: false });
    }
  lathe(out, 'glazing', [1.2, 11], [[roofY(1.2, 11), 1.35, 1.35], [roofY(1.2, 11) + 0.55, 1.1, 1.1], [roofY(1.2, 11) + 0.85, 0, 0]], 14, rgb('c3cccb'), { capBottom: false });
}

function futurium(out, detail) {
  const west = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]),
    southEast = Math.hypot(E[0] - S[0], E[1] - S[1]),
    northEast = Math.hypot(N[0] - E[0], N[1] - E[1]);
  // How far along each side wall the fold meets the ground (carried on down to DEEP).
  const foot = { nw: 13.7, sw: 18.8, s: 15.2, n: 16.2 };
  // Clearer panes in front of the galleries, in three storeys on the west side.
  const bright = (u, v) => (u > 19 && u < 49 && [8.6, 11.7, 14.6].some((y) => Math.abs(v - y) < 1.05) ? [WINDOW, WINDOW.map((c) => c * 0.72)] : null);
  side(out, NW, SW, detail, [{ foot: foot.nw, y: NORTH }, { foot: foot.sw, y: SOUTH }], VALLEY - NW[1], bright);
  side(out, S, E, detail, [{ foot: foot.s, y: SOUTH }, null]);
  side(out, E, N, detail, [null, { foot: foot.n, y: NORTH }]);
  const on = (a, b, d) => {
    const [x, z] = lerp(a, b, d);
    return [x, DEEP, z];
  };
  front(out, SW, S, SOUTH, detail, { rows: 2, depth: 17, floor: 0.35, head: 5.9, feet: [on(SW, NW, foot.sw / west), on(S, E, foot.s / southEast), 5.4, 5], t0: 0.4, t1: -1 });
  front(out, N, NW, NORTH, detail, { rows: 3, depth: 13, floor: 1.75, head: 6.8, feet: [on(N, E, foot.n / northEast), on(NW, SW, foot.nw / west), 9.4, 2.5], t0: -2.5, t1: 2 });
  roof(out, detail);
}

export const buildMaster = (out) => futurium(out, 2);
export const buildDistrict = (out) => futurium(out, 1);
export const buildSkyline = (out) => futurium(out, 0);
