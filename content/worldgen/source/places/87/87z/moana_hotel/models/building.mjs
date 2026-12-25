/**
 * Moana Hotel, Waikiki, 1901 (Oliver G. Traphagen), with the concrete wings of 1918 and the tower wing of
 * 1969: a clapboard hotel round a court on Kalakaua Avenue, entered under a porte-cochere on Ionic columns,
 * with a pavilion of stacked wide eaves in the middle, arcades and lanais beside it, and a six-storey
 * stucco wing on each side running back to the beach.
 *
 * Frame (footprint.json): origin in the middle of the historic plan, +Z to Kalakaua Avenue, the beach at -Z,
 * +X to the north-west; Y = 0 is the ground at the street. The outer walls follow the mapped outline. The
 * entrance front is symmetrical about x = AX. Its planes and heights were worked out from two photographs of
 * the front together, scaled by the mapped width of the porte-cochere; the eaves then come out at the mapped
 * 23 metres. The tower is scaled from a photograph taken off the beach to the mapped 65 metres.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox as block, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  clap: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.85 },
  stucco: { slot: 'foundation', graph: 'stucco', roughness: 0.92 },
  // The same stucco, for the inner sides of the tower's balcony fronts, which outward() must leave as they are.
  inner: { slot: 'foundation', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  shingle: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const CLAP = rgb('ccc7b9'),
  STUCCO = rgb('d3cfc4'),
  TRIM = rgb('ece8dc'),
  RAIL = rgb('d6d1c3'),
  SOFFIT = rgb('d9d2bf'),
  ROOF = rgb('75716c'),
  HIP = rgb('86827c'),
  GLASS = rgb('5d686e'),
  BLIND = rgb('c3c2b8'),
  DARK = rgb('38383a'),
  RECESS = rgb('8d8878'),
  WHITE = rgb('dfddd4'),
  PANEL = rgb('cfcdc4'),
  CONCRETE = rgb('c9c6bb'),
  WOOD = rgb('6b5442'),
  FLAT = rgb('a9a69c');

const AX = 4.4; // axis of the entrance front
const FOOT = -1.2;
const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, options = { bottom: false }) =>
  abox(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, options);
/** A block on a face; one that stands against its wall has no back. */
function fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom = false } = {}) {
  if (d0 !== 0) return block(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom });
  bar(out, slot, F, u0, u1, y0, y1, d0, d1, color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  if (bottom) quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}
/** A plane facing the street at `z`; u runs from the axis to the north-west. */
const front = (z) => facade([AX, z], [1, 0]);
const back = (z) => facade([AX, z], [-1, 0]);
/** The four walls of a rectangle: street (+Z), +X side, beach (-Z), -X side; u from the left end seen from outside. */
const walls = (x0, x1, z0, z1) => ({
  s: wallFace([x0, z1], [x1, z1]),
  e: wallFace([x1, z1], [x1, z0]),
  n: wallFace([x1, z0], [x0, z0]),
  w: wallFace([x0, z0], [x0, z1]),
});
/** A strip standing proud of a face: its front and two sides. */
function bar(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}
/** A band along points on a face, w wide to the left of the path. */
function band(out, slot, F, points, w, d, color) {
  const n = points.length,
    off = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
    });
  for (let i = 0; i + 1 < n; i++) quad4(out, slot, F.P(...points[i], d), F.P(...points[i + 1], d), F.P(...off[i + 1], d), F.P(...off[i], d), color);
}
function disc(out, slot, F, u, y, r, d, color, n) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(F.P(u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), d));
  fan(out, slot, pts, color);
}
/** A round- or elliptical-headed pane. */
function archPane(out, slot, F, u, half, y0, spring, rise, d, color, steps) {
  fan(out, slot, [F.P(u - half, y0, d), F.P(u + half, y0, d), ...roundArch(half, steps).reverse().map(([a, h]) => F.P(u + a, spring + (h * rise) / half, d))], color);
}
/** The wall over round openings [c, r, spring] between u0 and u1 up to y1, with the undersides of the arches. */
function arches(out, slot, F, { u0, u1, y1, list, d = 0, thick, steps, color, reveal = SOFFIT, rise = 1, low }) {
  let at = u0;
  const inner = d - thick;
  for (const [c, r, spring] of list) {
    if (c - r - at > 0.01) fbox(out, slot, F, at, c - r, low ?? spring, y1, inner, d, color, { bottom: true });
    const pts = roundArch(r, steps).map(([a, h]) => [a, h * rise]);
    for (let i = 0; i < steps; i++) {
      const [a, ha] = pts[i],
        [b, hb] = pts[i + 1],
        P = (u, y, e) => F.P(c + u, y, e);
      quad4(out, slot, P(a, spring + ha, d), P(b, spring + hb, d), P(b, y1, d), P(a, y1, d), color);
      quad4(out, slot, P(b, spring + hb, d), P(a, spring + ha, d), P(a, spring + ha, inner), P(b, spring + hb, inner), reveal);
    }
    at = c + r;
  }
  if (u1 - at > 0.01) fbox(out, slot, F, at, u1, low ?? list.at(-1)[2], y1, inner, d, color, { bottom: true });
}
/** The raised rim of a round arch. */
function rim(out, F, c, r, spring, w, d, steps, rise = 1) {
  band(out, 'trim', F, roundArch(r, steps).map(([a, h]) => [c + a, spring + h * rise]), w, d, TRIM);
}
/** A balustrade along a face from u0 to u1, standing on y, h high, at distance d. */
function rail(out, F, u0, u1, y, h, d, detail, { pitch = 0.26, posts = [], slim = false, both = false } = {}) {
  if (detail === 0) return;
  // Where the end of a veranda is open, its rail shows from within too.
  if (both && detail < 3) pane(out, 'trim', { P: (u, v, e) => F.P(u0 + u1 - u, v, e) }, u0, u1, y, y + h, detail === 2 ? d - 0.1 : d, RAIL);
  if (detail === 1) return pane(out, 'trim', F, u0, u1, y, y + h, d, RAIL);
  if (detail === 2) {
    pane(out, 'trim', F, u0, u1, y + 0.1, y + h - 0.1, d - 0.02, rgb('b9b4a6'));
    bar(out, 'trim', F, u0, u1, y + h - 0.12, y + h, d - 0.1, d + 0.03, TRIM);
    return;
  }
  fbox(out, 'trim', F, u0, u1, y + h - 0.09, y + h, d - 0.1, d + 0.04, TRIM, { bottom: true });
  fbox(out, 'trim', F, u0, u1, y + 0.07, y + 0.15, d - 0.07, d + 0.01, TRIM, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / pitch)),
    w = slim ? 0.018 : 0.045;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    pane(out, 'trim', F, u - w, u + w, y + 0.15, y + h - 0.09, d - 0.03, TRIM);
    quad4(out, 'trim', F.P(u + w, y + 0.15, d - 0.034), F.P(u - w, y + 0.15, d - 0.034), F.P(u - w, y + h - 0.09, d - 0.034), F.P(u + w, y + h - 0.09, d - 0.034), RAIL);
  }
  for (const u of posts) fbox(out, 'trim', F, u - 0.09, u + 0.09, y, y + h + 0.12, d - 0.13, d + 0.06, TRIM);
}
/** Four slopes between two level rectangles [x0, x1, z0, z1], closed by a flat top where one is left. */
function slopes(out, lower, y0, upper, y1, color = ROOF, slot = 'shingle') {
  const [a, b, c, d] = lower,
    [e, f, g, h] = upper,
    A = [a, y0, d], B = [b, y0, d], C = [b, y0, c], D = [a, y0, c],
    E = [e, y1, h], G = [f, y1, h], H = [f, y1, g], I = [e, y1, g],
    side = (P, Q, R, S) => {
      const same = (U, V) => Math.hypot(U[0] - V[0], U[2] - V[2]) < 0.02;
      if (same(R, S)) tri(out, slot, P, Q, R, color);
      else quad4(out, slot, P, Q, R, S, color);
    };
  side(A, B, G, E);
  side(B, C, H, G);
  side(C, D, I, H);
  side(D, A, E, I);
  if (f - e > 0.05 && h - g > 0.05) quad4(out, slot, E, G, H, I, color);
}
/** A raised course along a hip or ridge. */
function course(out, P, Q, w = 0.15, h = 0.12) {
  const dx = Q[0] - P[0],
    dz = Q[2] - P[2],
    l = Math.hypot(dx, dz) || 1,
    n = [(-dz / l) * w, (dx / l) * w],
    L = (R, s, k) => [R[0] + s * n[0], R[1] + k, R[2] + s * n[1]];
  quad4(out, 'shingle', L(P, 1, -0.02), L(Q, 1, -0.02), L(Q, 0, h), L(P, 0, h), HIP);
  quad4(out, 'shingle', L(Q, -1, -0.02), L(P, -1, -0.02), L(P, 0, h), L(Q, 0, h), HIP);
}
/** Wide eaves on brackets round a wall rectangle: slab, brackets and the slopes up to `upper`. */
function eaves(out, wall, over, y, upper, y1, detail, { pitch = 1.35, thick = 0.26, sides = 'senw', deep = 0.3, hips = true } = {}) {
  const [x0, x1, z0, z1] = wall,
    low = [x0 - over, x1 + over, z0 - over, z1 + over];
  if (detail === 0) return slopes(out, low, y, upper, y1);
  box(out, 'trim', ...low, y - thick, y - 0.02, TRIM, { bottom: true });
  slopes(out, [low[0] - 0.05, low[1] + 0.05, low[2] - 0.05, low[3] + 0.05], y, upper, y1);
  if (detail < 2) return;
  const W = walls(...wall),
    step = detail === 3 ? pitch : pitch * 2.2;
  for (const s of sides) {
    const F = W[s],
      n = Math.max(2, Math.round(F.length / step));
    for (let i = 0; i <= n; i++) {
      const u = 0.12 + ((F.length - 0.24) * i) / n;
      if (detail === 3) {
        // Shaped rafter ends: deep at the wall, thin at the edge.
        const t = 0.065, a = y - thick, o = over * 0.88;
        for (const k of [-1, 1]) {
          const P = [F.P(u + k * t, a - deep, 0), F.P(u + k * t, a - 0.1, o), F.P(u + k * t, a, o), F.P(u + k * t, a, 0)];
          quad4(out, 'trim', ...(k > 0 ? P : P.reverse()), SOFFIT);
        }
        quad4(out, 'trim', F.P(u + t, a - deep, 0), F.P(u - t, a - deep, 0), F.P(u - t, a - 0.1, o), F.P(u + t, a - 0.1, o), SOFFIT);
        quad4(out, 'trim', F.P(u - t, a - 0.1, o), F.P(u + t, a - 0.1, o), F.P(u + t, a, o), F.P(u - t, a, o), SOFFIT);
      } else pane(out, 'trim', F, u - 0.08, u + 0.08, y - thick - deep, y - thick, over * 0.5, SOFFIT);
    }
  }
  if (detail === 3 && hips) {
    const c = [[low[0], low[3]], [low[1], low[3]], [low[1], low[2]], [low[0], low[2]]],
      t = [[upper[0], upper[3]], [upper[1], upper[3]], [upper[1], upper[2]], [upper[0], upper[2]]];
    c.forEach((p, i) => course(out, [p[0], y, p[1]], [t[i][0], y1, t[i][1]]));
  }
}

/**
 * A window on a face: centre u, sill y0, head y1, width w. `arch` gives it a round head, `hood` a cornice on
 * the frame, `gable` a small pediment, `key` a keystone; `flush` leaves out the sides of the frame.
 */
function sash(out, F, u, y0, y1, w, detail, { arch = false, hood = false, gable = false, d = 0, key = false, flush = false, pane: tone = GLASS } = {}) {
  if (detail === 0) return;
  const h = w / 2,
    spring = arch ? y1 - h : y1,
    steps = pick(detail, 4, 4, 6, 10);
  const glass = (at) => (arch && detail > 1 ? archPane(out, 'glass', F, u, h, y0, spring, h, at, tone, steps) : pane(out, 'glass', F, u - h, u + h, y0, y1, at, tone));
  // Drawn blinds behind some of the sashes, chosen by their place on the wall.
  const q = Math.abs(Math.round(u * 7.3 + y0 * 11.7)) % 7,
    drawn = tone === GLASS && !arch ? [0, 0.5, 0, 0.94, 0.3, 0, 0.62][q] : 0;
  if (detail === 1) return glass(d + 0.05);
  if (detail === 2) {
    if (arch) archPane(out, 'trim', F, u, h + 0.13, y0 - 0.13, spring, h + 0.13, d + 0.04, TRIM, steps);
    else pane(out, 'trim', F, u - h - 0.13, u + h + 0.13, y0 - 0.13, y1 + (hood ? 0.3 : 0.13), d + 0.04, TRIM);
    glass(d + 0.08);
    if (drawn) pane(out, 'glass', F, u - h, u + h, y1 - drawn * (y1 - y0), y1, d + 0.1, BLIND);
    else pane(out, 'trim', F, u - h, u + h, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, d + 0.11, TRIM);
    return;
  }
  glass(d + 0.025);
  if (drawn) pane(out, 'glass', F, u - h, u + h, y1 - drawn * (y1 - y0), y1, d + 0.032, BLIND);
  const f = 0.13;
  for (const s of [-1, 1]) {
    const m = u + s * (h + f / 2);
    if (flush) pane(out, 'trim', F, m - f / 2, m + f / 2, y0, spring, d + 0.09, TRIM);
    else bar(out, 'trim', F, m - f / 2, m + f / 2, y0, spring, d, d + 0.09, TRIM);
  }
  if (arch) {
    band(out, 'trim', F, roundArch(h, steps).map(([a, b]) => [u + a, spring + b]), f, d + 0.09, TRIM);
    if (key) fbox(out, 'trim', F, u - 0.12, u + 0.12, y1 + 0.02, y1 + 0.36, d, d + 0.15, TRIM, { bottom: true });
  } else pane(out, 'trim', F, u - h - f, u + h + f, y1, y1 + f, d + 0.09, TRIM);
  fbox(out, 'trim', F, u - h - f - 0.05, u + h + f + 0.05, y0 - 0.12, y0, d, d + 0.17, TRIM);
  // Meeting rail and glazing bar.
  const mid = arch ? spring - 0.12 : (y0 + y1) / 2;
  pane(out, 'trim', F, u - h, u + h, mid - 0.04, mid + 0.04, d + 0.05, TRIM);
  if (w > 1.05) pane(out, 'trim', F, u - 0.025, u + 0.025, y0, arch ? y1 - 0.04 : y1, d + 0.04, TRIM);
  if (hood) fbox(out, 'trim', F, u - h - f - 0.12, u + h + f + 0.12, y1 + f + 0.08, y1 + f + 0.24, d, d + 0.26, TRIM, { bottom: true });
  if (gable) {
    const a = h + 0.24, b = y1 + f;
    fbox(out, 'trim', F, u - a, u + a, b + 0.16, b + 0.25, d, d + 0.2, TRIM, { bottom: true });
    tri(out, 'trim', F.P(u - a, b + 0.26, d + 0.12), F.P(u + a, b + 0.26, d + 0.12), F.P(u, b + 0.68, d + 0.12), TRIM);
    for (const s of [-1, 1]) {
      const P = F.P(u + s * a, b + 0.27, 0), Q = F.P(u, b + 0.72, 0), R = F.P(u, b + 0.72, d + 0.22), S = F.P(u + s * a, b + 0.27, d + 0.22);
      quad4(out, 'trim', ...(s < 0 ? [P, S, R, Q] : [Q, R, S, P]), TRIM);
    }
  }
}

// ------------------------------------------------------------------ the concrete wings of 1918
const FLOORS = [4.9, 8.3, 11.7, 15.1, 18.4]; // floors 2 to 6
const EAVE = 21.95;
/** The door and the five balconies of a street end: they stand on the landings, half a storey off the floors. */
const LANDINGS = [0.3, 2.75, 6.6, 10, 13.4, 16.8];
/** One bay of a long side: wide, narrow, wide on every floor. */
function bay(out, F, c, k, detail, from = 0) {
  if (from === 0) {
    for (const s of [-1, 1]) sash(out, F, c + s * k, 1.35, 3.75, 1.7, detail, { hood: true });
    if (detail > 1) sash(out, F, c, 0.9, 3.7, 1.15, detail, { arch: true, pane: DARK });
  }
  FLOORS.forEach((y, i) => {
    if (i < from - 1) return;
    for (const s of [-1, 1]) sash(out, F, c + s * k, y + 0.85, y + 2.75, 1.65, detail, { flush: true, arch: i === 3, hood: i === 0 || i === 4, key: i === 3 });
    if (detail > 1) sash(out, F, c, y + 0.95, y + (i === 4 ? 2.8 : 2.6), 0.95, detail, { flush: true, arch: i === 4, hood: i === 0 });
  });
}
/** The street end: windows at the corners and a stack of balconies in the middle. */
function streetEnd(out, F, detail) {
  const L = F.length,
    c = L / 2,
    k = L / 2 - 2.55;
  for (const s of [-1, 1]) {
    sash(out, F, c + s * k, 1.3, 3.9, 1.5, detail, { hood: true });
    FLOORS.forEach((y, i) => sash(out, F, c + s * k, y + 0.85, y + 2.75, 1.4, detail, { arch: i === 3, hood: i === 0 || i === 4, key: i === 3 }));
  }
  LANDINGS.forEach((y, i) => {
    const top = i === 5,
      half = top ? 0.95 : 0.85,
      spring = y + (top ? 3.5 : i ? 1.95 : 1.25);
    if (detail === 0) return;
    // The opening behind the balcony, dark under its round head.
    archPane(out, 'dark', F, c, half, y + 0.02, spring, 0.9, 0.04, DARK, pick(detail, 4, 4, 6, 10));
    if (detail > 1) rim(out, F, c, half, spring, 0.16, 0.1, pick(detail, 4, 4, 6, 10));
    if (detail > 1) for (const s of [-1, 1]) bar(out, 'trim', F, c + s * (half + 0.08) - 0.08, c + s * (half + 0.08) + 0.08, y, spring, 0, 0.1, TRIM);
    if (top && detail > 1) fbox(out, 'trim', F, c - 0.95, c + 0.95, spring - 0.35, spring, 0, 0.12, TRIM, { bottom: true });
    if (i === 0) return;
    // Balcony: a solid front with a cap, on brackets, with two columns up to the next one.
    fbox(out, 'stucco', F, c - 1.5, c + 1.5, y - 0.12, y + 0.85, 0, 1.25, STUCCO, { bottom: true });
    if (detail < 2) return;
    fbox(out, 'trim', F, c - 1.6, c + 1.6, y + 0.85, y + 1, 0, 1.36, TRIM, { bottom: true });
    fbox(out, 'trim', F, c - 1.62, c + 1.62, y - 0.3, y - 0.12, 0, 1.38, TRIM, { bottom: true });
    if (detail === 3) {
      fbox(out, 'trim', F, c - 1.45, c + 1.45, y - 0.45, y - 0.3, 0, 1.2, TRIM, { bottom: true });
      for (const [a, b] of [[-1.42, -1.32], [1.32, 1.42]]) bar(out, 'trim', F, c + a, c + b, y - 0.05, y + 0.85, 1.25, 1.29, TRIM);
      bar(out, 'trim', F, c - 1.42, c + 1.42, y - 0.05, y + 0.05, 1.25, 1.29, TRIM);
    }
    const foot = i === 1 ? 0.1 : LANDINGS[i - 1] + 1;
    for (const s of [-1, 1]) {
      const p = F.P(c + s * 1.22, 0, 1.05);
      if (detail === 3) {
        lathe(out, 'trim', [p[0], p[2]], [[foot, 0.17, 0.17], [foot + 0.12, 0.13, 0.13], [y - 0.72, 0.11, 0.11], [y - 0.5, 0.19, 0.19]], 8, TRIM);
        fbox(out, 'trim', F, c + s * 1.22 - 0.2, c + s * 1.22 + 0.2, y - 0.52, y - 0.44, 0.84, 1.26, TRIM);
      } else bar(out, 'trim', F, c + s * 1.22 - 0.12, c + s * 1.22 + 0.12, foot, y - 0.3, 0.9, 1.17, TRIM);
    }
  });
}
/** A small square roof house with arched openings (the belvedere) or louvres. */
function lookout(out, x, z, half, y0, y1, detail, louvre = false) {
  const wall = [x - half, x + half, z - half, z + half];
  box(out, 'clap', ...wall, y0, y1, louvre ? CLAP : TRIM);
  eaves(out, wall, louvre ? 0.7 : 0.85, y1 + 0.28, [x, x, z, z], y1 + (louvre ? 0.85 : 1.15), detail, { pitch: 0.7, thick: 0.16, deep: 0.16, hips: false });
  if (detail < 2) return;
  for (const F of Object.values(walls(...wall))) {
    const c = F.length / 2;
    if (louvre) {
      pane(out, 'dark', F, c - half * 0.7, c + half * 0.7, y1 - 0.75, y1 - 0.12, 0.03, RECESS);
      if (detail === 3) for (let i = 0; i < 4; i++) bar(out, 'trim', F, c - half * 0.7, c + half * 0.7, y1 - 0.72 + i * 0.16, y1 - 0.65 + i * 0.16, 0.03, 0.08, TRIM);
    } else for (const s of [-1, 0, 1]) sash(out, F, c + s * 0.95, y1 - 1.35, y1 - 0.2, 0.62, detail, { arch: true, pane: RECESS });
  }
}
function wing(out, [x0, x1, z0, z1], inner, detail) {
  const wall = [x0, x1, z0, z1],
    W = walls(...wall),
    side = inner === 'e' ? 1 : -1, // where the court lies
    half = (x1 - x0) / 2 + 1.45,
    m = (x0 + x1) / 2;
  box(out, 'stucco', ...wall, FOOT, EAVE - 0.2, STUCCO);
  eaves(out, wall, 1.45, EAVE, [m, m, z0 - 1.45 + half, z1 + 1.45 - half], EAVE + 3.7, detail);
  if (detail === 3) course(out, [m, EAVE + 3.7, z0 - 1.45 + half], [m, EAVE + 3.7, z1 + 1.45 - half]);
  const outer = inner === 'e' ? W.w : W.e,
    court = W[inner],
    L = outer.length;
  if (detail === 0) {
    // Rows of windows as dark bands, so that the storeys still show from afar.
    for (const F of [outer, court, W.s, W.n]) for (const y of FLOORS) if (F !== court) pane(out, 'glass', F, 1.6, F.length - 1.6, y + 1.1, y + 2.4, 0.04, rgb('9d9c93'));
  }
  if (detail > 0) {
    for (const F of Object.values(W)) {
      // String courses under the sills of the second and sixth floors; at the street the openings part them.
      for (const [y0, y1, d] of detail > 1 ? [[5.25, 5.6, 0.16], [18.8, 19.12, 0.12]] : [[5.25, 5.6, 0.1]]) {
        const c = F.length / 2;
        for (const [a, b] of F === W.s ? [[-d, c - 1.1], [c + 1.1, F.length + d]] : [[-d, F.length + d]]) bar(out, 'trim', F, a, b, y0, y1, 0, d, TRIM);
      }
      for (const [a, b] of [[-0.1, 1.25], [F.length - 1.25, F.length + 0.1]]) bar(out, 'trim', F, a, b, FOOT, EAVE - 0.26, 0, 0.1, TRIM);
    }
    const n = Math.round((L - 2.6) / 8.9),
      w = (L - 2.6) / n,
      low = inner === 'w'; // the link to the tower stands against this side
    for (let i = 0; i < n; i++) {
      const c = 1.3 + (i + 0.5) * w;
      bay(out, outer, c, w * 0.29, detail, low && c > z1 - 6.1 ? 2 : 0);
      if (i && detail > 1) bar(out, 'trim', outer, 1.3 + i * w - 0.16, 1.3 + i * w + 0.16, FOOT, EAVE - 0.26, 0, 0.07, STUCCO);
    }
    // Court side: one bay to the street, the others behind the hotel's back.
    const at = (z) => (inner === 'e' ? z1 - z : z - z0);
    bay(out, court, at(z1 - 4.25), 2.15, detail);
    sash(out, court, at(10.7), 19.35, 21.2, 0.95, detail, { arch: true });
    const from = -12.6,
      m2 = Math.max(1, Math.round((from - z0 - 1.3) / 8.9)),
      w2 = (from - z0 - 1.3) / m2;
    for (let i = 0; i < m2; i++) bay(out, court, at(z0 + 1.3 + (i + 0.5) * w2), w2 * 0.29, detail, 0);
    streetEnd(out, W.s, detail);
    bay(out, W.n, W.n.length / 2, W.n.length * 0.27, detail);
  }
  const edge = side > 0 ? x1 : x0;
  lookout(out, edge - side * 2.45, 4, 1.75, EAVE - 0.4, 26, detail);
  if (detail > 1) {
    lookout(out, edge - side * 2.1, 9.2, 1.05, EAVE - 0.4, 23.85, detail, true);
    lookout(out, m - side * 3.3, 14.6, 1.1, EAVE + 0.4, 24.7, detail, true);
  }
}

// ------------------------------------------------------------------ the wooden hotel of 1901
const ARCADE = Array.from({ length: 7 }, (_, i) => 5.42 + i * 1.43);
/** A row of dark French doors and windows behind an arcade or a lanai. */
function doors(out, F, list, y0, y1, w, detail) {
  if (detail === 0) return;
  for (const u of list) {
    pane(out, 'dark', F, u - w / 2, u + w / 2, y0, y1, 0.03, DARK);
    if (detail < 3) continue;
    for (const s of [-1, 0, 1]) bar(out, 'trim', F, u + (s * w) / 2 - 0.05, u + (s * w) / 2 + 0.05, y0, y1, 0, 0.08, TRIM);
    bar(out, 'trim', F, u - w / 2 - 0.05, u + w / 2 + 0.05, y1, y1 + 0.1, 0, 0.08, TRIM);
  }
}
/** A turned post with a small bracketed head. */
function post(out, F, u, y0, y1, d, detail) {
  if (detail === 1) return pane(out, 'trim', F, u - 0.09, u + 0.09, y0, y1, d, TRIM);
  if (detail < 3) return bar(out, 'trim', F, u - 0.08, u + 0.08, y0, y1, d - 0.16, d, TRIM);
  const p = F.P(u, 0, d - 0.08);
  lathe(out, 'trim', [p[0], p[2]], [[y0, 0.12, 0.12], [y0 + 0.9, 0.12, 0.12], [y0 + 0.98, 0.07, 0.07], [y1 - 0.45, 0.09, 0.09], [y1 - 0.3, 0.13, 0.13], [y1, 0.13, 0.13]], 8, TRIM);
  for (const s of [-1, 1]) {
    const e = 0.42;
    tri(out, 'trim', F.P(u + s * 0.08, y1 - 0.42, d - 0.04), F.P(u + s * e, y1, d - 0.04), F.P(u + s * 0.08, y1, d - 0.04), TRIM);
  }
}
/** The parts to one side (s) of the entrance pavilion. */
function flank(out, s, detail) {
  const at = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
    X = (u) => AX + s * u,
    A = front(12),
    B = front(10.2),
    C = front(8.6),
    steps = pick(detail, 3, 3, 6, 10);
  // Ground floor arcade under the balcony.
  if (detail < 1) {
    pane(out, 'dark', A, ...at(4.9, 14.6), 1.2, 3.7, -0.4, RECESS);
    box(out, 'clap', X(4.5), X(15.2), 8.6, 12, FOOT, 1.2, CLAP);
    box(out, 'clap', X(4.5), X(15.2), 8.6, 12, 3.7, 4.8, CLAP);
  } else if (detail === 1) {
    box(out, 'clap', X(4.5), X(15.2), 8.6, 12, FOOT, 4.7, CLAP);
    for (const u of ARCADE) archPane(out, 'dark', A, s * u, 0.55, 1.2, 3.1, 0.55, 0.03, u > 13 || u < 5.5 ? RECESS : DARK, 3);
    rail(out, A, ...at(4.75, 14.7), 1.2, 0.72, 0.06, 1);
  } else {
    pane(out, 'clap', C, ...at(4.5, 15.2), 1.2, 4.65, 0.02, RECESS);
    doors(out, C, ARCADE.filter((_, i) => i > 0 && i < 6).map((u) => s * u), 1.25, 3.85, 1.05, detail);
    box(out, 'clap', X(4.5), X(15.2), 8.6, 12.1, FOOT, 1.2, CLAP);
    const list = ARCADE.map((u) => [s * u, 0.55, 3.1]);
    if (s < 0) list.reverse();
    arches(out, 'clap', A, { u0: at(4.5, 15.2)[0], u1: at(4.5, 15.2)[1], y1: 4.62, list, thick: 0.32, steps, color: CLAP });
    for (const u of [...ARCADE.slice(0, -1).map((v) => v + 0.715), 4.7, 14.72]) {
      const p = A.P(s * u, 0, -0.16);
      if (detail === 3) lathe(out, 'trim', [p[0], p[2]], [[1.2, 0.15, 0.15], [1.35, 0.1, 0.1], [2.85, 0.085, 0.085], [2.95, 0.14, 0.14], [3.1, 0.17, 0.17]], 8, TRIM);
      else if (detail === 2) bar(out, 'trim', A, s * u - 0.1, s * u + 0.1, 1.2, 3.1, -0.26, -0.06, TRIM);
      else pane(out, 'trim', A, s * u - 0.12, s * u + 0.12, 1.2, 3.1, -0.02, TRIM);
    }
    if (detail > 1) for (const u of ARCADE) rim(out, A, s * u, 0.55, 3.1, 0.13, 0.04, steps);
    rail(out, A, ...at(4.75, 14.7), 1.2, 0.72, -0.08, detail);
    if (detail === 3) {
      // The pressed pattern over the arches, as rows of small lozenges.
      for (let r = 0; r < 2; r++) for (let i = 0; i < 19 - r; i++) {
        const u = s * (5 + i * 0.53 + r * 0.265), y = 4.42 - r * 0.24;
        if (r === 0 || ARCADE.every((c) => Math.abs(Math.abs(u) - c) > 0.42))
          fan(out, 'trim', [A.P(u - 0.09, y, 0.02), A.P(u, y - 0.09, 0.02), A.P(u + 0.09, y, 0.02), A.P(u, y + 0.09, 0.02)], RAIL);
      }
    }
  }
  // The end bay stands forward with a wide arch below, two window bands and an arched lanai.
  const E = front(13.4),
    c = s * 19.95,
    e0 = 15.2,
    e1 = 24.72;
  if (detail === 0) box(out, 'clap', X(e0), X(e1), 8.6, 13.4, FOOT, 14, CLAP);
  else if (detail === 1) {
    box(out, 'clap', X(e0), X(e1), 8.6, 13.4, FOOT, 14, CLAP);
    archPane(out, 'dark', E, c, 3.2, 0.75, 0.9, 3.2, 0.03, RECESS, 6);
    pane(out, 'dark', E, c - 2.4, c + 2.4, 0.95, 3, 0.06, DARK);
    fbox(out, 'trim', E, ...at(e0 - 0.1, e1), 4.62, 4.86, 0, 1.15, TRIM, { bottom: true });
    rail(out, E, ...at(e0, e1 - 0.02), 4.86, 0.75, 1.05, 1);
    for (const y of [5.75, 8.75]) for (const k of [-1.5, -0.5, 0.5, 1.5]) sash(out, E, c + k * 1.55, y, y + 1.65, 1.2, 1);
    for (const k of [-2.95, -1.65, 1.65, 2.95]) archPane(out, 'dark', E, c + k, 0.52, 11, 12.75, 0.52, 0.03, DARK, 3);
    for (const k of [-1, 1]) rail(out, E, c + k * 2.3 - 1.16, c + k * 2.3 + 1.16, 11.02, 0.85, 0.06, 1);
  } else {
    const [u0, u1] = at(e0, e1);
    // Sides and the wall over the arch.
    box(out, 'clap', X(e0), X(e1), 8.6, 12.3, FOOT, 4.6, CLAP);
    arches(out, 'clap', E, { u0, u1, y1: 4.7, list: [[c, 3.2, 0.9]], thick: 1.1, steps: steps * 2, color: CLAP, low: FOOT });
    box(out, 'clap', X(e0), X(e1), 12.2, 13.4, FOOT, 0.7, CLAP);
    const R = front(12.3);
    pane(out, 'trim', R, c - 3.2, c + 3.2, 0.7, 4.3, 0.02, SOFFIT);
    for (const k of [-1, 0, 1]) sash(out, R, c + k * 1.75, 0.95, k ? 2.95 : 3.6, 1.35, detail, { pane: DARK });
    if (detail > 1) {
      rim(out, E, c, 3.2, 0.9, 0.28, 0.06, steps * 2);
      fbox(out, 'trim', E, c - 0.22, c + 0.22, 4, 4.62, 0, 0.3, TRIM, { bottom: true });
      for (const k of [-1, 1]) {
        disc(out, 'trim', E, c + k * 3.45, 3.95, 0.52, 0.03, RAIL, pick(detail, 6, 6, 8, 14));
        if (detail === 3) band(out, 'trim', E, Array.from({ length: 15 }, (_, i) => [c + k * 3.45 + 0.52 * Math.cos((i * Math.PI) / 7), 3.95 - 0.52 * Math.sin((i * Math.PI) / 7)]), 0.1, 0.07, TRIM);
      }
      rail(out, E, c - 3, c + 3, 0.72, 0.65, -0.1, detail);
    }
    box(out, 'clap', X(e0), X(e1), 8.6, 13.4, 4.7, 10.95, CLAP);
    fbox(out, 'trim', E, ...at(e0 - 0.1, e1), 4.62, 4.86, 0, 1.15, TRIM, { bottom: true });
    rail(out, E, ...at(e0, e1 - 0.02), 4.86, 0.75, 1.05, detail, { posts: at(e0 + 0.1, e1 - 0.15) });
    for (const y of [5.75, 8.75]) {
      if (detail > 1) pane(out, 'trim', E, c - 3.25, c + 3.25, y - 0.2, y + 1.85, 0.02, TRIM);
      for (const k of [-1.5, -0.5, 0.5, 1.5]) sash(out, E, c + k * 1.55, y, y + 1.65, 1.2, detail, { d: 0.02 });
    }
    if (detail > 1) for (const k of [-1.5, -0.5, 0.5, 1.5]) pane(out, 'clap', E, c + k * 1.55 - 0.6, c + k * 1.55 + 0.6, 7.75, 8.35, 0.05, CLAP);
    // Side windows towards the court.
    const S = s > 0 ? wallFace([X(e0), 10.2], [X(e0), 13.4]) : wallFace([X(e0), 13.4], [X(e0), 10.2]);
    if (detail > 1) for (const y of [5.75, 8.75]) sash(out, S, S.length / 2, y, y + 1.6, 0.95, detail);
    // Arched lanai on the fourth floor.
    box(out, 'clap', X(e0), X(e1), 8.6, 11.9, 10.95, 14, RECESS);
    const four = [-2.95, -1.65, 1.65, 2.95].map((k) => [c + k, 0.52, 12.75]);
    arches(out, 'clap', E, { u0, u1, y1: 14, list: four, thick: 0.3, steps, color: CLAP });
    for (const [a, b] of [[u0, c - 3.47], [c - 1.13, c + 1.13], [c + 3.47, u1]]) fbox(out, 'clap', E, a, b, 10.95, 12.75, -0.3, 0, CLAP);
    const Q = s > 0 ? wallFace([X(e0), 11.9], [X(e0), 13.1]) : wallFace([X(e0), 13.1], [X(e0), 11.9]);
    pane(out, 'clap', Q, 0, Q.length, 10.95, 14, 0, CLAP);
    for (const [q] of four) {
      if (detail > 1) rim(out, E, q, 0.52, 12.75, 0.12, 0.05, steps);
      doors(out, front(11.9), [q], 11.05, 13.1, 0.95, detail);
    }
    for (const k of [-2.3, 2.3]) post(out, E, c + k, 10.95, 12.75, -0.07, detail);
    fbox(out, 'trim', E, ...at(e0 - 0.08, e1), 10.82, 11.02, 0, 0.22, TRIM, { bottom: true });
    for (const k of [-1, 1]) rail(out, E, c + k * 2.3 - 1.16, c + k * 2.3 + 1.16, 11.02, 0.85, -0.02, detail);
  }
  // Its roof, with a dormer, leans against the block that links the hotel with the wing.
  const yb = 17, zb = 8.6, over = 1.35;
  {
    const a = X(e0 - over), b = X(e1), k = X(17.4), z = 13.4 + over, y = 14.2;
    const P = (x, h, d) => [x, h, d],
      put = (p, q, r, t) => quad4(out, 'shingle', ...(s > 0 ? [p, q, r, t] : [q, p, t, r]), ROOF);
    put(P(a, y, z), P(b, y, z), P(b, yb, zb), P(k, yb, zb));
    put(P(a, y, 6.6), P(a, y, z), P(k, yb, zb), P(k, yb, 6.6));
    if (detail > 0) {
      box(out, 'trim', a, b, 9, z - 0.03, y - 0.24, y - 0.02, TRIM, { bottom: true });
      if (detail > 1) for (let i = 0; i <= 10; i++) {
        const u = s * (e0 + 0.2 + i * 0.92);
        fbox(out, 'trim', E, u - 0.06, u + 0.06, y - 0.48, y - 0.24, 0, over * 0.85, SOFFIT, { bottom: true });
      }
      if (detail === 3) course(out, P(a, y, z), P(k, yb, zb));
    }
  }
  dormer(out, X(20.1), 11.9, 7.5, 1.5, 15.2, 16.75, detail);
  // Second and third floors over the arcade, windows in pairs.
  fbox(out, 'trim', B, ...at(4.4, e0), 4.62, 4.86, 0, 2.15, detail ? TRIM : CLAP, { bottom: true });
  rail(out, B, ...at(4.5, e0), 4.86, 0.8, 2.05, detail, { posts: at(6.9, 12.2).concat([s * 9.6, s * 15]) });
  for (const y of [5.65, 8.65]) for (const [a, b] of [[6.1, 7.5], [9.35, 10.75], [12.5, 13.9]]) for (const u of [a, b]) sash(out, B, s * u, y, y + 1.65, 0.95, detail, { d: 0 });
  // The open lanai of the fourth floor under the skirt roof.
  if (detail === 0) pane(out, 'dark', B, ...at(4.5, 14), 11.2, 13, 0.2, RECESS);
  else {
    const G = front(11.6);
    fbox(out, 'trim', B, ...at(4.4, e0), 10.8, 11.05, 0, 1.4, TRIM, { bottom: true });
    pane(out, 'clap', C, ...at(4.5, e0), 11, 13.9, 0.02, RECESS);
    doors(out, C, [6.4, 9.9, 13.2].map((u) => s * u), 11.05, 13.1, 1.5, detail);
    for (const u of [4.75, 8.1, 8.85, 11.5, 12.25, 14.95]) post(out, G, s * u, 11.05, 13, -0.05, detail);
    rail(out, G, ...at(4.5, e0), 11.05, 0.85, -0.05, detail);
    if (detail > 1) for (const u of [4.9, 8.1, 8.85, 11.5, 12.25, 15]) {
      const [a, b] = [s * u - 0.07, s * u + 0.07];
      quad4(out, 'trim', B.P(a, 10.05, 0.02), B.P(b, 10.05, 0.02), B.P(b, 10.8, 1.25), B.P(a, 10.8, 1.25), TRIM);
      for (const [p, k] of [[a, -1], [b, 1]]) {
        const T = [B.P(p, 10.05, 0), B.P(p, 10.8, 1.25), B.P(p, 10.8, 0)];
        tri(out, 'trim', ...(k > 0 ? T : T.reverse()), TRIM);
      }
    }
  }
  {
    const F = front(0), y = 13.2, z = 12.95, [a, b] = at(4.4, 15.4);
    quad4(out, 'shingle', F.P(a, y, z), F.P(b, y, z), F.P(b, 17, 6.5), F.P(a, 17, 6.5), ROOF);
    if (detail > 0) {
      fbox(out, 'trim', F, a, b, y - 0.2, y - 0.02, 8.6, z - 0.03, TRIM, { bottom: true });
      if (detail > 1) for (let i = 0; i < 12; i++) {
        const u = s * (4.9 + i * 0.9);
        fbox(out, 'trim', F, u - 0.05, u + 0.05, y - 0.38, y - 0.2, 11.6, z - 0.2, SOFFIT, { bottom: true });
      }
    }
  }
  dormer(out, X(9.85), 10.1, 6.5, 1.65, 14.6, 16.4, detail);
  // The top storey: a band of windows set back, and the taller block in the corner.
  const T = front(6.5);
  if (detail > 0) {
    const n = 14;
    if (detail > 1) pane(out, 'trim', T, ...at(5, 17.2), 18.35, 19.85, 0.03, TRIM);
    if (detail === 1) pane(out, 'glass', T, ...at(5.1, 17.1), 18.5, 19.7, 0.04, GLASS);
    else for (let i = 0; i < n; i++) sash(out, T, s * (5.5 + i * 0.86), 18.5, 19.7, pick(detail, 0, 0.72, 0.68, 0.66), 1, { d: 0.02 });
  } else pane(out, 'glass', T, ...at(5, 17.2), 18.5, 19.7, 0.03, rgb('8f918c'));
  const block = [Math.min(X(17.4), X(24.72)), Math.max(X(17.4), X(24.72)), -6, 8.6];
  box(out, 'clap', ...block, 13.9, 21.1, CLAP);
  eaves(out, block, 1.1, 21.35, [block[0] + 2, block[1] - 2, -3, 5.6], 22.1, detail, { sides: s > 0 ? 'sw' : 'se' });
  const K = front(8.6);
  if (detail > 0) {
    if (detail > 1) pane(out, 'trim', K, s * 21.05 - 1.75, s * 21.05 + 1.75, 18.35, 20.35, 0.03, TRIM);
    for (const k of [-1, 0, 1]) sash(out, K, s * 21.05 + k * 1.1, 18.55, 20.15, 0.9, detail, { d: 0.02 });
    const N = s > 0 ? wallFace([X(17.4), 6.5], [X(17.4), 8.6]) : wallFace([X(17.4), 8.6], [X(17.4), 6.5]);
    if (detail > 1) for (const k of [-0.45, 0.45]) sash(out, N, 1.05 + k, 18.55, 20.15, 0.7, detail);
  }
}
/** A hipped dormer with a row of small windows. */
function dormer(out, x, z1, z0, half, y0, y1, detail) {
  const wall = [x - half, x + half, z0, z1];
  box(out, 'clap', ...wall, y0 - 0.8, y1, CLAP);
  const over = 0.95, low = [wall[0] - over, wall[1] + over, z0, z1 + over];
  if (detail > 0) box(out, 'trim', ...low, y1 - 0.02, y1 + 0.13, TRIM, { bottom: true });
  slopes(out, low, y1 + 0.14, [x - 0.5, x + 0.5, z0, z0 + 1.4], y1 + 0.9);
  const F = facade([x, z1], [1, 0]);
  if (detail > 1) for (const k of [-1, 0, 1]) sash(out, F, k * 0.72, y1 - 0.98, y1 - 0.22, 0.52, detail);
  else if (detail) pane(out, 'glass', F, -1, 1, y1 - 0.95, y1 - 0.25, 0.04, GLASS);
  if (detail === 3) {
    for (const [a, b] of [[low[0], x - 0.5], [low[1], x + 0.5]]) course(out, [a, y1 + 0.14, low[3]], [b, y1 + 0.9, z0 + 1.4], 0.12, 0.08);
    for (let i = 0; i < 6; i++) fbox(out, 'trim', F, -half + 0.1 + i * (half * 2 - 0.2) / 5 - 0.05, -half + 0.1 + i * (half * 2 - 0.2) / 5 + 0.05, y1 - 0.16, y1 - 0.02, 0, over * 0.85, SOFFIT, { bottom: true });
  }
}

/** The entrance pavilion: a wide arch, pedimented windows, round windows, two tiers of eaves, a loggia and a cupola. */
function pavilion(out, detail) {
  const h = 4.5, zf = 11.3, zb = -9.2,
    F = front(zf),
    steps = pick(detail, 4, 6, 10, 18);
  const X0 = AX - h, X1 = AX + h;
  if (detail < 1) {
    box(out, 'clap', X0, X1, zb, zf, FOOT, 20.95, CLAP);
    pane(out, 'dark', F, -3.4, 3.4, 1.2, 7, 0.03, RECESS);
  } else {
    box(out, 'clap', X0, X1, zb, 8.3, FOOT, 7.9, CLAP);
    box(out, 'clap', X0, X1, zb, zf, 7.9, 18.35, CLAP);
    box(out, 'clap', X0, X1, zb, 9.7, 18.35, 20.95, CLAP);
    // The recess of the entrance: floor, side walls, balcony under a wide flat arch.
    box(out, 'stucco', X0, X1, 8.3, zf, FOOT, 1.2, CONCRETE);
    for (const s of [-1, 1]) fbox(out, 'clap', F, s > 0 ? 3.4 : -h, s > 0 ? h : -3.4, 1.2, 7.9, -3, 0, CLAP);
    arches(out, 'clap', F, { u0: -3.4, u1: 3.4, y1: 7.9, list: [[0, 3.4, 5]], thick: 0.5, steps, color: CLAP, rise: 0.76 });
    fbox(out, 'trim', F, -3.4, 3.4, 4.1, 4.95, -3, 0.12, TRIM, { bottom: true });
    const R = front(8.62),
      U = front(10.22);
    pane(out, 'dark', R, -2.3, 2.3, 1.25, 3.55, 0.03, DARK);
    pane(out, 'dark', U, -3.4, 3.4, 4.95, 7.6, 0.02, RECESS);
    for (const s of [-1, 1]) pane(out, 'dark', R, s * 2.55 - 0.25, s * 2.55 + 0.25, 1.25, 3.55, 0.04, WOOD);
    for (const u of [-2, 0, 2]) sash(out, U, u, 5.05, 7.1, 1.25, detail, { pane: DARK, d: 0.03 });
    if (detail > 1) {
      rim(out, F, 0, 3.4, 5, 0.3, 0.07, steps, 0.76);
      for (const s of [-1, 1]) bar(out, 'trim', R, s * 2.35 - 0.07, s * 2.35 + 0.07, 1.2, 3.7, 0.03, 0.14, TRIM);
      bar(out, 'trim', R, -2.9, 2.9, 3.55, 3.75, 0.03, 0.16, TRIM);
    }
    rail(out, F, -3.4, 3.4, 4.95, 0.85, 0, detail);
    if (detail === 3) sign(out, F, 'MOANA SURFRIDER', 0, 4.42, 0.19, 2.2, 0.13);
  }
  // Fourth floor: windows with small pediments between corner pilasters, a cornice, round windows.
  if (detail > 0) {
    for (const u of [-2.76, -0.92, 0.92, 2.76]) {
      sash(out, F, u, 12.15, 14, 0.9, detail, { gable: detail === 3, hood: detail === 2 });
      if (detail > 1) sash(out, F, u, 10, 11.35, 0.9, detail, { hood: true });
    }
    for (const u of [-2.76, -0.92, 0.92, 2.76]) {
      const n = pick(detail, 5, 6, 8, 16);
      disc(out, 'trim', F, u, 16.05, 0.5, 0.03, TRIM, n);
      disc(out, 'glass', F, u, 16.05, 0.36, 0.05, GLASS, n);
      if (detail === 3) band(out, 'trim', F, Array.from({ length: 17 }, (_, i) => [u + 0.36 * Math.cos((i * Math.PI) / 8), 16.05 - 0.36 * Math.sin((i * Math.PI) / 8)]), 0.13, 0.1, TRIM);
    }
    bar(out, 'trim', F, -h - 0.1, h + 0.1, 15.1, 15.4, 0, 0.18, TRIM);
    for (const s of [-1, 1]) {
      bar(out, 'trim', F, s * 4.15 - 0.33, s * 4.15 + 0.33, 7.9, 14.75, 0, 0.12, TRIM);
      if (detail > 1) fbox(out, 'trim', F, s * 4.15 - 0.42, s * 4.15 + 0.42, 14.7, 15.1, 0, 0.22, TRIM, { bottom: true });
    }
  }
  const wall = [X0, X1, 2, zf];
  // Lower tier of eaves: a skirt round the front and sides.
  eaves(out, wall, 1.75, 17.4, [X0, X1, 2, zf], 18.4, detail, { sides: 'sew', deep: 0.36 });
  // The loggia over it: five arches, open and dark.
  if (detail > 0) {
    const list = [-2, -1, 0, 1, 2].map((k) => [k * 1.16, 0.47, 19.9]);
    pane(out, 'dark', front(9.7), -3, 3, 18.4, 20.9, 0.03, DARK);
    arches(out, 'clap', F, { u0: -2.8, u1: 2.8, y1: 20.95, list, thick: 0.3, steps: pick(detail, 3, 4, 6, 10), color: CLAP });
    for (const s of [-1, 1]) fbox(out, 'clap', F, s > 0 ? 2.8 : -h, s > 0 ? h : -2.8, 18.35, 20.95, -1.6, 0, CLAP);
    for (const [k, r, y] of list) if (detail > 1) rim(out, F, k, r, y, 0.12, 0.05, pick(detail, 3, 4, 6, 10));
    for (const u of [-1.74, -0.58, 0.58, 1.74]) post(out, F, u, 18.4, 19.92, -0.08, Math.min(detail, 2));
    rail(out, F, -2.8, 2.8, 18.42, 0.8, -0.02, detail);
  } else pane(out, 'dark', F, -2.8, 2.8, 18.5, 20.4, 0.03, RECESS);
  // Upper eaves over the whole tower, the cupola and the flagpole.
  const zc = 8.6;
  eaves(out, [X0, X1, zb, zf], 1.8, 21.3, [AX - 1.35, AX + 1.35, -5.5, zc + 1.35], 22.75, detail, { deep: 0.36 });
  const cup = [AX - 1.35, AX + 1.35, zc - 1.35, zc + 1.35];
  box(out, 'clap', ...cup, 22.3, 23.45, CLAP);
  eaves(out, cup, 0.8, 23.7, [AX, AX, zc, zc], 24.45, detail, { pitch: 0.55, thick: 0.18, deep: 0.16, hips: false });
  if (detail > 1) for (const G of Object.values(walls(...cup))) {
    pane(out, 'dark', G, 0.65, 2.05, 22.72, 23.3, 0.03, RECESS);
    if (detail === 3) for (let i = 0; i < 5; i++) bar(out, 'trim', G, 0.6, 2.1, 22.72 + i * 0.12, 22.78 + i * 0.12, 0.03, 0.08, TRIM);
  }
  if (detail > 0) lathe(out, 'trim', [AX, zc], [[24.3, 0.08, 0.08], [33.8, 0.04, 0.04], [33.95, 0.1, 0.1], [34.1, 0, 0]], pick(detail, 3, 3, 5, 8), TRIM);
  // The back of the tower towards the court.
  const B = back(zb);
  for (const s of [-1, 1]) {
    if (detail > 0) archPane(out, 'trim', B, s * 2.5, 0.95, 18.6, 19.7, 0.75, 0.04, TRIM, pick(detail, 4, 4, 6, 10));
    if (detail > 1) rail(out, B, s * 2.5 - 0.95, s * 2.5 + 0.95, 18.5, 0.6, 0.12, detail);
  }
  for (const [u, w] of [[-1.7, 0.9], [-0.5, 0.9], [1.6, 1.1]]) sash(out, B, u, 15.2, w > 1 ? 17 : 16.6, w, detail);
}
/** Plain stroke capitals for the name over the entrance. */
function sign(out, F, text, mid, y, size, width, d) {
  const G = {
      M: [[0.05, 0, 0.05, 1], [0.05, 1, 0.38, 0.2], [0.38, 0.2, 0.7, 1], [0.7, 1, 0.7, 0]],
      O: [[0.05, 0.5, 0.18, 0.95], [0.18, 0.95, 0.55, 0.95], [0.55, 0.95, 0.68, 0.5], [0.68, 0.5, 0.55, 0.05], [0.55, 0.05, 0.18, 0.05], [0.18, 0.05, 0.05, 0.5]],
      A: [[0, 0, 0.32, 1], [0.32, 1, 0.64, 0], [0.12, 0.35, 0.52, 0.35]],
      N: [[0.06, 0, 0.06, 1], [0.06, 1, 0.6, 0], [0.6, 0, 0.6, 1]],
      S: [[0.52, 0.85, 0.12, 0.92], [0.12, 0.92, 0.12, 0.55], [0.12, 0.55, 0.52, 0.45], [0.52, 0.45, 0.5, 0.06], [0.5, 0.06, 0.06, 0.12]],
      U: [[0.06, 1, 0.06, 0.15], [0.06, 0.15, 0.3, 0], [0.3, 0, 0.55, 0.15], [0.55, 0.15, 0.55, 1]],
      R: [[0.06, 0, 0.06, 1], [0.06, 0.97, 0.5, 0.9], [0.5, 0.9, 0.5, 0.58], [0.5, 0.58, 0.06, 0.5], [0.28, 0.5, 0.56, 0]],
      F: [[0.06, 0, 0.06, 1], [0.06, 0.96, 0.52, 0.96], [0.06, 0.52, 0.42, 0.52]],
      I: [[0.08, 0, 0.08, 1]],
      D: [[0.06, 0, 0.06, 1], [0.06, 0.97, 0.5, 0.75], [0.5, 0.75, 0.5, 0.25], [0.5, 0.25, 0.06, 0.03]],
      E: [[0.06, 0, 0.06, 1], [0.06, 0.96, 0.52, 0.96], [0.06, 0.52, 0.42, 0.52], [0.06, 0.04, 0.52, 0.04]],
    },
    W = { I: 0.26, ' ': 0.5, M: 0.86, O: 0.84 },
    adv = (c) => W[c] ?? 0.74,
    k = width / [...text].reduce((t, c) => t + adv(c), 0);
  let at = mid - width / 2;
  for (const c of text) {
    for (const [a, b, e, f] of G[c] ?? []) {
      const p = [at + a * k, y + b * size], q = [at + e * k, y + f * size],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * 0.013, ((q[0] - p[0]) / l) * 0.013];
      quad4(out, 'dark', F.P(p[0] - n[0], p[1] - n[1], d), F.P(q[0] - n[0], q[1] - n[1], d), F.P(q[0] + n[0], q[1] + n[1], d), F.P(p[0] + n[0], p[1] + n[1], d), DARK);
    }
    at += adv(c) * k;
  }
}

/** A fluted column on a plinth with an Ionic capital, 7.65 m to the top of the abacus. */
function column(out, x, z, detail) {
  const c = [x, z];
  if (detail < 2) return void box(out, 'trim', x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 7.65, TRIM);
  box(out, 'trim', x - 0.6, x + 0.6, z - 0.6, z + 0.6, -0.3, 1.1, TRIM);
  if (detail === 3) {
    box(out, 'trim', x - 0.68, x + 0.68, z - 0.68, z + 0.68, 1.1, 1.22, TRIM, { bottom: true });
    box(out, 'trim', x - 0.68, x + 0.68, z - 0.68, z + 0.68, -0.3, 0.2, TRIM);
    lathe(out, 'trim', c, [[1.22, 0.54, 0.54], [1.34, 0.56, 0.56], [1.4, 0.46, 0.46], [1.48, 0.46, 0.46], [1.56, 0.49, 0.49], [1.64, 0.4, 0.4]], 12, TRIM);
    const n = 40, ring = (y, r) => Array.from({ length: n }, (_, i) => [x + r * (i % 2 ? 0.9 : 1) * Math.cos((i * 2 * Math.PI) / n), y, z + r * (i % 2 ? 0.9 : 1) * Math.sin((i * 2 * Math.PI) / n)]),
      a = ring(1.64, 0.385), b = ring(6.95, 0.325);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(out, 'trim', a[j], a[i], b[i], b[j], i % 2 ? TRIM : RAIL);
    }
    lathe(out, 'trim', c, [[6.95, 0.34, 0.34], [7.05, 0.37, 0.37], [7.2, 0.36, 0.36], [7.34, 0.46, 0.46]], 12, TRIM);
    box(out, 'trim', x - 0.44, x + 0.44, z - 0.36, z + 0.36, 7.26, 7.48, TRIM, { bottom: true });
    for (const F of [facade([x, z + 0.36], [1, 0]), facade([x, z - 0.36], [-1, 0])]) for (const s of [-1, 1]) {
      disc(out, 'trim', F, s * 0.43, 7.24, 0.22, 0.04, TRIM, 14);
      const pts = [];
      for (let i = 0; i <= 11; i++) {
        const t = Math.PI / 2 + s * i * 0.62, r = 0.2 - i * 0.0125;
        pts.push([s * 0.43 + r * Math.cos(t), 7.24 + r * Math.sin(t)]);
      }
      band(out, 'trim', F, s > 0 ? pts : pts.reverse(), 0.028, 0.055, SOFFIT);
    }
    for (const s of [-1, 1]) {
      lathe(out, 'trim', [x + s * 0.43, z], [[7.03, 0.17, 0.39], [7.45, 0.17, 0.39]], 8, TRIM);
    }
  } else {
    lathe(out, 'trim', c, [[1.1, 0.5, 0.5], [1.5, 0.4, 0.4], [7.1, 0.33, 0.33], [7.45, 0.46, 0.46]], 10, TRIM);
    for (const s of [-1, 1]) box(out, 'trim', x + s * 0.42 - 0.18, x + s * 0.42 + 0.18, z - 0.38, z + 0.38, 7.05, 7.45, TRIM, { bottom: true });
  }
  box(out, 'trim', x - 0.54, x + 0.54, z - 0.46, z + 0.46, 7.48, 7.65, TRIM, { bottom: true });
}
/** The porte-cochere over the drive. */
function porte(out, detail) {
  const h = 4.35, z1 = 19.4, zr = 12.2, o = 0.45,
    X = (u) => AX + u;
  for (const u of [-h, -h / 3, h / 3, h]) column(out, X(u), z1, detail);
  for (const s of [-1, 1]) {
    if (detail > 0) column(out, X(s * h), zr, detail);
    if (detail > 1) {
      box(out, 'trim', X(s * h) - 0.42, X(s * h) + 0.42, 11.3, 11.75, FOOT, 7.65, TRIM);
      if (detail === 3) box(out, 'trim', X(s * h) - 0.5, X(s * h) + 0.5, 11.3, 11.82, 7.3, 7.65, TRIM, { bottom: true });
    }
  }
  // Entablature: three beams round a ceiling, garlands on the frieze, dentils and a deep cornice.
  const a = X(-h - o), b = X(h + o), zf = z1 + o;
  box(out, 'trim', a, b, zf - 0.9, zf, 7.65, 8.8, TRIM, { bottom: true });
  for (const s of [-1, 1]) box(out, 'trim', s > 0 ? b - 0.9 : a, s > 0 ? b : a + 0.9, 11.3, zf - 0.9, 7.65, 8.8, TRIM, { bottom: true });
  box(out, 'trim', a + 0.9, b - 0.9, 11.3, zf - 0.9, 8.35, 8.6, SOFFIT, { bottom: true });
  box(out, 'trim', a - 0.95, b + 0.95, 11.3, zf + 0.95, 8.82, 9.08, TRIM, { bottom: true });
  box(out, 'stucco', a - 0.4, b + 0.4, 11.3, zf + 0.4, 9.08, 9.14, FLAT);
  const faces = [wallFace([a, zf], [b, zf]), wallFace([b, zf], [b, 11.4]), wallFace([a, 11.4], [a, zf])];
  for (const F of faces) {
    const L = F.length;
    if (detail === 1) rail(out, F, -0.35, L + (F === faces[0] ? 0.35 : 0), 9.12, 0.8, 0.35, 1);
    if (detail < 2) continue;
    pane(out, 'trim', F, 0.1, L - 0.1, 7.98, 8.42, 0.02, RAIL);
    bar(out, 'trim', F, -0.05, L + 0.05, 7.88, 7.95, 0, 0.07, TRIM);
    bar(out, 'trim', F, -0.08, L + 0.08, 8.44, 8.52, 0, 0.1, TRIM);
    const m = Math.round(L / (detail === 3 ? 0.62 : 1.24));
    for (let i = 0; i <= m; i++) {
      const u = 0.06 + ((L - 0.12) * i) / m;
      fbox(out, 'trim', F, u - 0.07, u + 0.07, 8.68, 8.82, 0, 0.8, SOFFIT, { bottom: true });
    }
    if (detail === 3) {
      const n = Math.round(L / 0.22);
      for (let i = 0; i < n; i++) bar(out, 'trim', F, ((i + 0.2) * L) / n, ((i + 0.75) * L) / n, 8.54, 8.65, 0, 0.09, TRIM);
      const g = Math.round(L / 1.15);
      for (let i = 0; i < g; i++) {
        const u0 = 0.15 + ((L - 0.3) * i) / g, w = (L - 0.3) / g;
        band(out, 'trim', F, Array.from({ length: 7 }, (_, k) => [u0 + (w * k) / 6, 8.36 - 0.24 * Math.sin((Math.PI * k) / 6)]), 0.06, 0.05, TRIM);
        disc(out, 'trim', F, u0 + w / 2, 8.29, 0.055, 0.05, TRIM, 6);
      }
    }
    // Balustrade with turned balusters between piers.
    const from = F === faces[0] ? -0.4 : 0, to = F === faces[0] ? L + 0.4 : L,
      piers = F === faces[0] ? [from + 0.2, L * 0.27, L * 0.73, to - 0.2] : F === faces[1] ? [L * 0.4, L * 0.85] : [L * 0.15, L * 0.6];
    fbox(out, 'trim', F, from, to, 9.12, 9.24, 0.15, 0.42, TRIM);
    fbox(out, 'trim', F, from, to, 9.82, 9.95, 0.14, 0.43, TRIM, { bottom: true });
    for (const u of piers) fbox(out, 'trim', F, u - 0.24, u + 0.24, 9.1, 10.05, 0.09, 0.48, TRIM);
    const n = Math.round((to - from) / (detail === 3 ? 0.36 : 0.6));
    for (let i = 0; i < n; i++) {
      const u = from + ((i + 0.5) * (to - from)) / n;
      if (piers.some((p) => Math.abs(p - u) < 0.3)) continue;
      const p = F.P(u, 0, 0.29);
      if (detail === 3) lathe(out, 'trim', [p[0], p[2]], [[9.24, 0.05, 0.05], [9.42, 0.1, 0.1], [9.68, 0.045, 0.045], [9.82, 0.07, 0.07]], 5, TRIM, { capTop: false });
      else pane(out, 'trim', F, u - 0.12, u + 0.12, 9.24, 9.82, 0.3, TRIM);
    }
  }
  // Steps up from the drive.
  if (detail > 0) for (let i = 0; i < pick(detail, 0, 2, 6, 6); i++) {
    const n = pick(detail, 0, 2, 6, 6);
    box(out, 'stucco', X(-2.9), X(2.9), 11.3, 11.3 + (n - i) * (1.9 / n), FOOT, (1.2 * (i + 1)) / (n + 1), CONCRETE);
  }
  if (detail === 3) for (const s of [-1, 1]) {
    fbox(out, 'trim', front(11.3), s * 3 - 0.12, s * 3 + 0.12, FOOT, 1.35, 0, 2, TRIM);
  }
}
/** The body of the hotel, and its back with open lanais towards the banyan court. */
function body(out, detail) {
  const x0 = -20.3, x1 = 29.1;
  box(out, 'clap', x0, x1, -9.5, 8.6, FOOT, 4.7, CLAP);
  box(out, 'clap', x0, x1, -9.5, 10.2, 4.7, 11, CLAP);
  box(out, 'clap', x0, x1, -9.5, 8.6, 11, 14, CLAP);
  box(out, 'clap', x0, x1, -8.5, 5.6, 14, 17.4, CLAP);
  box(out, 'clap', AX - 17.6, AX + 17.6, -6, 6.5, 14, 20.55, CLAP);
  const top = [AX - 17.6, AX + 17.6, -6, 6.5];
  eaves(out, top, 1.2, 20.8, [AX - 14, AX + 14, -1.5, 2], 21.9, detail, { sides: 'sn', hips: false });
  const B = back(-9.5), L0 = AX - x1, L1 = AX - x0; // u from the court: right end is the north-west wing
  // Lanais on three floors under a sloping roof.
  const zed = 2.45;
  quad4(out, 'shingle', B.P(L0, 14.1, zed + 0.4), B.P(L1, 14.1, zed + 0.4), B.P(L1, 14.9, -1), B.P(L0, 14.9, -1), ROOF);
  if (detail === 0) {
    for (const y of [1, 5, 8.2, 11.2]) pane(out, 'dark', B, L0, L1, y, y + 2.4, 0.05, RECESS);
    return;
  }
  fbox(out, 'trim', B, L0, L1, 13.75, 14.08, 0, zed + 0.4, TRIM, { bottom: true });
  const n = 14, w = (L1 - L0) / n;
  for (const [y, h] of [[0.35, 4.2], [4.7, 3.05], [7.9, 3], [11, 2.75]]) {
    fbox(out, 'trim', B, L0, L1, y - 0.3, y, 0, zed, TRIM, { bottom: true });
    pane(out, 'clap', B, L0, L1, y, y + h, 0.02, RECESS);
    for (let i = 0; i < n; i++) doors(out, B, [L0 + (i + 0.5) * w], y + 0.05, y + 2.3, 2, Math.min(detail, 3));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(L1 - 0.1, Math.max(L0 + 0.1, L0 + i * w));
      if (detail === 1) pane(out, 'trim', B, u - 0.1, u + 0.1, y, y + h, zed - 0.03, TRIM);
      else bar(out, 'trim', B, u - 0.08, u + 0.08, y, y + h, zed - 0.2, zed - 0.03, TRIM);
    }
    rail(out, B, L0, L1, y, 0.95, zed - 0.05, detail, { slim: true, pitch: 0.42 });
  }
  // The storey over them with round-headed windows, under its own eaves.
  const D = back(-8.5);
  for (const [a, b] of [[L0, -4.5], [4.5, L1]]) {
    fbox(out, 'trim', D, a, b, 17.3, 17.5, -2.4, 0.95, TRIM, { bottom: true });
    quad4(out, 'shingle', D.P(a, 17.52, 1), D.P(b, 17.52, 1), D.P(b, 18.1, -2.5), D.P(a, 18.1, -2.5), ROOF);
    const m = (a + b) / 2;
    for (const u of [m - 6.6, m - 5.5, m - 0.55, m + 0.55, m + 5.5, m + 6.6, m - 4.4]) sash(out, D, u, 15.05, 16.9, 0.85, detail, { arch: true });
  }
  if (detail > 1) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sash(out, back(-6), s * (6.2 + i * 1.9), 18.6, 19.9, 1.2, 1);
  // Low verandas of the court, on the mapped outlines.
  for (const [x, X1, z0, z1] of [[-20.3, -14.7, -42.2, -12], [23.8, 29.1, -19, -12]]) {
    box(out, 'trim', x, X1 + 0.3, z0 - 0.3, z1, 3.9, 4.35, TRIM, { bottom: true });
    box(out, 'stucco', x, X1, z0, z1, FOOT, 0.35, CONCRETE);
    const F = x < 0 ? wallFace([X1, z1], [X1, z0]) : wallFace([x, z0], [x, z1]),
      k = Math.max(2, Math.round(F.length / 2.8));
    pane(out, 'dark', F, 0.1, F.length - 0.1, 0.35, 3.9, -0.8, DARK);
    for (let i = 0; i <= k; i++) bar(out, 'trim', F, Math.max(0, (F.length * i) / k - 0.12), Math.min(F.length, (F.length * i) / k + 0.12), 0.35, 3.9, -0.3, 0, TRIM);
    rail(out, F, 0, F.length, 0.35, 0.8, -0.08, detail, { pitch: 0.24, both: true });
  }
}

// ------------------------------------------------------------------ the tower wing of 1969
const TW = { x0: 55.2, x1: 73.4, z0: -64.2, z1: 1.6, top: 59.6, base: 4 };
const STOREY = (TW.top - TW.base) / 20;
function tower(out, detail) {
  const { x0, x1, z0, z1, top, base } = TW;
  box(out, 'stucco', x0, x1, z0, z1, FOOT, top, WHITE);
  // Roof: a slab reaching out over the fronts on a splayed soffit, a set-back top storey and the lift house.
  const R = [52.5, 76.1, -68.3, 5.6];
  slopes(out, [x0, x1, z0, z1], top - 1.6, R, top + 0.3, PANEL, 'stucco');
  box(out, 'stucco', ...R, top + 0.3, top + 2, WHITE, { bottom: true });
  box(out, 'stucco', x0 - 1, x1 + 1, z0 + 1, z1 - 1, top + 2, top + 5.4, WHITE);
  box(out, 'stucco', 60, 69, -32, -19, top + 5.4, top + 8, WHITE);
  const W = walls(x0, x1, z0, z1), n = 13, edge = 2.6;
  const dark = rgb('8a8982');
  for (const F of [W.w, W.e]) {
    // The far side stands close to the next hotel: it keeps the simpler balconies.
    const fine = detail === 3 && F === W.w,
      w = (F.length - 2 * edge) / n;
    pane(out, 'glass', F, edge + 1, F.length - edge - 1, top + 2.6, top + 4.2, 1.03, GLASS);
    for (let i = 0; i < n; i++) {
      const a = edge + i * w + 0.35, b = a + w * 0.6;
      pane(out, 'dark', F, a, b, base + 0.2, top - 1.7, 0.03, detail ? rgb('66665f') : dark);
      if (detail === 0) continue;
      // A fin beside every row of balconies carries the pierced screens.
      bar(out, 'stucco', F, b, b + 0.28, base + 0.1, top - 0.8, 0, 0.95, PANEL);
      for (let j = 0; j < 20; j++) {
        const y = base + 0.15 + j * STOREY;
        if (detail === 1) continue;
        // The balcony: a floor with a front curved in plan.
        const k = fine ? 4 : detail === 2 && F === W.e ? 1 : 2, pts = Array.from({ length: k + 1 }, (_, q) => [a + ((b - a) * q) / k, 0.55 + 0.75 * Math.sin((Math.PI * (q + 0.001)) / k)]);
        if (k === 2) pts[1][1] = 1.2;
        if (k === 1) for (const q of pts) q[1] = 0.95;
        for (let q = 0; q < k; q++) {
          quad4(out, 'stucco', F.P(pts[q][0], y - 0.12, pts[q][1]), F.P(pts[q + 1][0], y - 0.12, pts[q + 1][1]), F.P(pts[q + 1][0], y + 0.62, pts[q + 1][1]), F.P(pts[q][0], y + 0.62, pts[q][1]), WHITE);
          // The inner side of the front shows from the ends of the tower and from above (up close on both sides of it).
          if (detail === 3 || F === W.w) quad4(out, 'inner', F.P(pts[q + 1][0], y - 0.12, pts[q + 1][1]), F.P(pts[q][0], y - 0.12, pts[q][1]), F.P(pts[q][0], y + 0.62, pts[q][1]), F.P(pts[q + 1][0], y + 0.62, pts[q + 1][1]), PANEL);
        }
        if (fine) {
          fan(out, 'stucco', [F.P(b, y - 0.12, 0), ...pts.slice().reverse().map(([u, d]) => F.P(u, y - 0.12, d)), F.P(a, y - 0.12, 0)], PANEL);
          fan(out, 'stucco', [F.P(a, y + 0.02, 0.02), ...pts.map(([u, d]) => F.P(u, y + 0.02, d - 0.03)), F.P(b, y + 0.02, 0.02)], CONCRETE);
          quad4(out, 'stucco', F.P(a, y - 0.12, 0), F.P(a, y - 0.12, 0.55), F.P(a, y + 0.62, 0.55), F.P(a, y + 0.62, 0), WHITE);
          pane(out, 'dark', F, b + 0.42, b + 1.38, y + 0.5, y + 2.35, 0.05, RECESS);
          for (const h of [1.1, 1.65]) pane(out, 'stucco', F, b + 0.42, b + 1.38, y + h, y + h + 0.1, 0.07, WHITE);
        }
      }
      if (fine) for (const q of [0.72, 1.04]) pane(out, 'stucco', F, b + q - 0.04, b + q + 0.04, base + 0.6, top - 1.8, 0.09, WHITE);
      if (detail === 1) for (let j = 0; j < 20; j += 4) pane(out, 'stucco', F, a, b, base + 0.05 + j * STOREY, base + 2.1 + j * STOREY, 0.5, WHITE);
    }
  }
  for (const F of [W.s, W.n]) {
    // The ends: blank panels, and one row of balconies in the middle.
    const c = F.length / 2;
    pane(out, 'dark', F, c - 1.9, c + 1.9, base + 0.2, top - 1.7, 0.03, detail ? rgb('66665f') : dark);
    if (detail > 0) for (let j = 0; j < 20; j++) {
      const y = base + 0.15 + j * STOREY;
      if (detail === 1) {
        if (j % 2 === 0) pane(out, 'stucco', F, c - 2, c + 2, y - 0.1, y + 0.9, 0.9, WHITE);
        continue;
      }
      fbox(out, 'stucco', F, c - 2.1, c + 2.1, y - 0.14, y + 0.62, 0.02, 1.35, WHITE, { bottom: true });
    }
    if (detail > 1) for (const u of [c - 5.2, c + 5.2]) bar(out, 'stucco', F, u - 0.1, u + 0.1, base, top - 1.7, 0, 0.06, PANEL);
  }
  // Ground storey: shops and terrace under a canopy at the beach end.
  for (const F of [W.w, W.e, W.n]) pane(out, 'glass', F, 1, F.length - 1, 0.2, 3.3, 0.04, GLASS);
  box(out, 'stucco', 53.2, 75.8, -68, z0, 6.2, 7, WHITE, { bottom: true });
  if (detail > 0) for (const x of [54, 61, 68, 75]) box(out, 'stucco', x - 0.25, x + 0.25, -67.4, -66.9, FOOT, 6.2, WHITE);
}
/** The low building before the tower on the street, and the link behind it. */
function low(out, detail) {
  const wall = [53.4, 76.2, 1.6, 15.2], y = 11.3,
    F = walls(...wall);
  box(out, 'stucco', ...wall, FOOT, y - 0.1, STUCCO);
  eaves(out, wall, 0.95, y + 0.15, [59, 70.6, 7.6, 9.2], y + 3.4, detail, { sides: 'sw', pitch: 1.6 });
  const L = F.s.length;
  if (detail === 0) {
    pane(out, 'glass', F.s, 2, L - 2, 7.4, 9.8, 0.04, rgb('9d9c93'));
  } else {
    // Three storeys: openings to the street, ribbon windows, groups of round-headed windows over balconies.
    for (const [c, w] of [[5.6, 4.4], [16.8, 4.4]]) {
      pane(out, 'dark', F.s, c - w / 2, c + w / 2, 0.1, 3, 0.04, DARK);
      pane(out, 'glass', F.s, c - w / 2, c + w / 2, 4.1, 5.9, 0.04, GLASS);
      if (detail === 3) for (let i = 0; i <= 6; i++) bar(out, 'trim', F.s, c - w / 2 + (i * w) / 6 - 0.04, c - w / 2 + (i * w) / 6 + 0.04, 4.1, 5.9, 0, 0.09, TRIM);
      if (detail === 3) for (const h of [4.05, 4.7, 5.3, 5.88]) bar(out, 'trim', F.s, c - w / 2, c + w / 2, h, h + 0.06, 0, 0.08, TRIM);
      for (const k of [-1, 0, 1]) sash(out, F.s, c + k * 1.15, 7.5, 10.2, 0.9, detail, { arch: true });
      fbox(out, 'stucco', F.s, c - 2.4, c + 2.4, 6.35, 7.3, 0, 0.75, STUCCO, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F.s, c - 2.5, c + 2.5, 7.3, 7.42, 0, 0.85, TRIM, { bottom: true });
    }
    sash(out, F.s, 11.2, 7.5, 10.2, 1.5, detail, { arch: true });
    for (const u of [2.5, 7.2, 11.4]) sash(out, F.w, u, 7.5, 10.2, 1.5, detail, { arch: true });
    if (detail > 1) for (const G of [F.s, F.w]) bar(out, 'trim', G, -0.1, G.length + 0.1, 6.1, 6.3, 0, 0.1, TRIM);
  }
  // Two-storey link between the wing and the tower, with a cut corner towards the court of the pool.
  const flat = (x0, x1, z0, z1, h) => {
    box(out, 'stucco', x0, x1, z0, z1, FOOT, h, STUCCO);
    quad4(out, 'stucco', [x0, h + 0.03, z1], [x1, h + 0.03, z1], [x1, h + 0.03, z0], [x0, h + 0.03, z0], FLAT);
  };
  flat(40.7, 55.2, -29.8, 6, 8);
  // Behind the wing it follows its mapped outline, whose corner towards the sea is cut off.
  const cut = [[55.2, -54.93], [52.07, -54.93], [38.27, -39.99], [38.2, -29.8], [55.2, -29.8]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [cut[i], cut[i + 1]];
    quad4(out, 'stucco', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], 8, b[1]], [a[0], 8, a[1]], STUCCO);
  }
  fan(out, 'stucco', cut.map(([x, z]) => [x, 8.03, z]).reverse(), FLAT);
  if (detail > 0) {
    const G = wallFace([40.8, 6], [53.3, 6]);
    for (const u of [2.6, 6.2, 9.8]) {
      sash(out, G, u, 1, 3.6, 2.2, detail);
      sash(out, G, u, 5, 6.9, 2.2, detail);
    }
    bar(out, 'trim', G, 0, G.length, 7.6, 8.05, 0, 0.12, TRIM);
  }
}

function build(out, detail) {
  body(out, detail);
  for (const s of [-1, 1]) flank(out, s, detail);
  pavilion(out, detail);
  porte(out, detail);
  wing(out, [-33.7, -20.3, -43.6, 21.1], 'e', detail);
  wing(out, [29.1, 40.7, -29.9, 20.4], 'w', detail);
  tower(out, detail);
  low(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['inner'] }), { over: ['stucco', 'clap', 'shingle', 'dark', 'trim', 'glass'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
