/**
 * St. Augustine Light (1874): the brick tower with its black and white spiral bands, black iron gallery and red lantern,
 * the white oil house with its red cross-gabled roof at its foot, and across the yard the keepers' double house of 1876 with its
 * two-storey verandas, clustered chimneys and two brick summer kitchens, between pierced brick garden walls.
 *
 * Frame (footprint.json): +X from the tower toward the keepers' house, east by 7.2 degrees north; Y 0 is the yard, 4.2 m over the
 * sea. Outlines and heights off the 2018 airborne laser survey; bands, windows and the iron work off photographs. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** A pierced parapet standing on a wall head, its face `d` out: dark piercings in the front from the street level up. */
function rail(out, F, a, b, y, Y, d, detail, color, dark, { thick = 0.3, slot = 'trim', step = 1.1 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, a, b, y, Y, d, color);
    quad4(out, slot, F.P(b, y, d - thick), F.P(a, y, d - thick), F.P(a, Y, d - thick), F.P(b, Y, d - thick), color);
    quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - thick), F.P(a, Y, d - thick), color);
    if (detail < 2) return;
  } else fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 4))),
    s = (b - a) / n,
    h = Y - y;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 3) flat(out, slot, F, u - s * 0.38, u + s * 0.38, y + h * 0.25, Y - h * 0.22, d + 0.05, dark);
    else pane(out, slot, F, [[u - s * 0.36, y + h * 0.5], [u, Y - h * 0.14], [u + s * 0.36, y + h * 0.5], [u, y + h * 0.16]], d + 0.05, dark);
  }
}
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WHITE = rgb('ebe7de'),
  BLACK = rgb('46494b'),
  IRON = rgb('3d4143'),
  RED = rgb('a63f38'),
  RUST = rgb('b04f48'),
  BRICK = rgb('a97c6d'),
  BRICK2 = rgb('966b5e'),
  SHINGLE = rgb('8b857d'),
  BOARD = rgb('e9e6de'),
  DECK = rgb('b3aca1'),
  STEP = rgb('a9a59c');
const PANE = rgb('46525a'),
  GLOW = rgb('c3ccc6'),
  DARK = rgb('2b2c2e');
const B = -1.2,
  T = [1.1, 0.3],
  Z = 0.2;

/** The part of a polygon in (angle, height) between two heights. */
function band(poly, lo, hi) {
  for (const [c, s] of [[lo, 1], [hi, -1]]) {
    const q = [];
    for (const i of range(poly.length)) {
      const [a, b] = [poly[i], poly[(i + 1) % poly.length]],
        [da, db] = [(a[1] - c) * s, (b[1] - c) * s];
      if (da >= 0) q.push(a);
      if (da >= 0 !== db >= 0) q.push([a[0] + ((b[0] - a[0]) * da) / (da - db), c]);
    }
    poly = q.filter((p, i) => Math.hypot(p[0] - q[(i + 1) % q.length][0], (p[1] - q[(i + 1) % q.length][1]) * 0.3) > 0.004);
    if (poly.length < 3) return [];
  }
  return poly;
}

/** The tapering shaft in two black and two white bands climbing to the right, 19.6 m to a turn. */
function shaft(out, L) {
  const [y0, y1, r0, r1] = [3.2, 37.6, 4.05, 2.95],
    n = pick(L, 10, 16, 32, 56),
    half = 4.9,
    rise = 19.6 / (2 * Math.PI);
  const R = (y) => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  for (const i of range(n)) {
    const [a, b] = [(2 * Math.PI * i) / n, (2 * Math.PI * (i + 1)) / n],
      m = (a + b) / 2;
    // A band's lower edge at angle t: 19.4 - half / 2 - rise * t (+X at 0, falling toward +Z, so it climbs to the right).
    for (let k = -8; k < 8; k++) {
      const e = (t) => 19.4 - half / 2 + half * k - rise * t;
      const p = band([[a, e(a)], [b, e(b)], [b, e(b) + half], [a, e(a) + half]], y0, y1);
      if (p.length < 3) continue;
      face(out, 'wall', p.map(([t, y]) => [T[0] + R(y) * Math.cos(t), y, T[1] + R(y) * Math.sin(t)]), [Math.cos(m), 0.03, Math.sin(m)], k % 2 ? WHITE : BLACK);
    }
  }
  return R;
}

/** The light tower: octagonal foot, banded shaft with hooded windows, bracketed gallery, lantern. */
function tower(out, L) {
  const o = 8,
    turn = Math.PI / 8;
  lathe(out, 'wall', T, [[B, 5.25, 5.25], [0.45, 5.25, 5.25], [0.55, 5.1, 5.1]], o, BLACK, { rotation: turn, capTop: false });
  lathe(out, 'wall', T, [[0.5, 5.1, 5.1], [2.2, 4.95, 4.95]], o, WHITE, { rotation: turn, capTop: false });
  lathe(out, 'wall', T, [[2.2, 5.05, 5.05], [2.6, 5.25, 5.25], [2.9, 5.2, 5.2], [3.3, 4, 4]], o, BLACK, { rotation: turn });
  const R = shaft(out, L);
  if (L) for (const [turnTo, ys] of [[90, [8.6, 18.6, 30.6]], [270, [13.6, 24.6]], [0, [11, 27]], [180, [16, 34]]]) for (const y of ys) {
    const F = tangent(T, R(y) - 0.05, turnTo),
      dark = turnTo === 90 ? BLACK : WHITE;
    if (L < 2) {
      flat(out, 'glass', F, -0.5, 0.5, y - 1.1, y + 1.1, 0.15, DARK);
      continue;
    }
    // Hood and jambs in the color of the band behind, the sash in white bars.
    for (const s of [-1, 1]) stud(out, 'wall', F, s * 0.62 - 0.17, s * 0.62 + 0.17, y - 1.25, y + 1.2, -0.3, 0.3, dark, { bottom: true });
    stud(out, 'wall', F, -0.95, 0.95, y + 1.2, y + 1.55, -0.3, 0.45, dark, { bottom: true });
    stud(out, 'wall', F, -0.85, 0.85, y - 1.45, y - 1.2, -0.3, 0.4, dark, { bottom: true });
    flat(out, 'glass', F, -0.45, 0.45, y - 1.2, y + 1.2, 0.1, PANE);
    if (L > 2) {
      flat(out, 'trim', F, -0.04, 0.04, y - 1.2, y + 1.2, 0.14, WHITE);
      for (const v of [-0.6, 0, 0.6]) flat(out, 'trim', F, -0.45, 0.45, y + v - 0.03, y + v + 0.03, 0.14, WHITE);
    }
  }
  // Watch room: a black drum over a molded ring, brackets swinging out to the gallery.
  const n = pick(L, 8, 12, 16, 32),
    g = 4.2,
    deck = 42.9;
  lathe(out, 'trim', T, L ? [[37.3, 3, 3], [37.5, 3.25, 3.25], [37.9, 3.25, 3.25], [38.1, 3.05, 3.05], [42.2, 3.05, 3.05]] : [[37.4, 3.1, 3.1], [41, 3.1, 3.1]], n, IRON, { capTop: false });
  lathe(out, 'trim', T, L ? [[41.6, 3.05, 3.05], [42.35, g - 0.15, g - 0.15], [42.4, g, g], [deck, g, g], [deck, 2.3, 2.3]] : [[40.4, 3.1, 3.1], [42.4, g, g], [deck, g, g], [deck, 2.2, 2.2]], n, IRON, { capTop: false });
  if (L) for (const i of range(16)) {
    const F = tangent(T, 3.05, (i * 360) / 16);
    if (L < 2) {
      face(out, 'trim', [F.P(0, 38.3, 0.15), F.P(0, 42.3, 1.05), F.P(0, 42.3, 0)], [F.along[0], 0, F.along[1]], IRON);
      face(out, 'trim', [F.P(0, 38.3, 0.15), F.P(0, 42.3, 1.05), F.P(0, 42.3, 0)], [-F.along[0], 0, -F.along[1]], IRON);
      continue;
    }
    const arc = L > 2 ? [[38.2, 0.12], [39.6, 0.2], [40.7, 0.42], [41.6, 0.78], [42.3, 1.1]] : [[38.2, 0.12], [40.7, 0.42], [42.3, 1.1]];
    for (const s of [-1, 1]) for (const j of range(arc.length - 1)) {
      const [[y, d], [Y, D]] = [arc[j], arc[j + 1]];
      face(out, 'trim', [F.P(s * 0.09, y, -0.02), F.P(s * 0.09, y, d), F.P(s * 0.09, Y, D), F.P(s * 0.09, Y, -0.02)], [F.along[0] * s, 0, F.along[1] * s], IRON);
      if (s > 0) face(out, 'trim', [F.P(-0.09, y, d), F.P(0.09, y, d), F.P(0.09, Y, D), F.P(-0.09, Y, D)], [F.normal[0], -0.6, F.normal[1]], IRON);
    }
    const p = F.P(0, 0, 0.98);
    if (L > 2) lathe(out, 'trim', [p[0], p[2]], [[41.35, 0, 0], [41.55, 0.13, 0.13], [41.75, 0.07, 0.07], [42.3, 0.09, 0.09]], 5, IRON, { capTop: false });
    if (i % 4 === 2) {
      flat(out, 'trim', F, 0.35, 1.05, 39.2, 41.2, 0.05, WHITE);
      flat(out, 'glass', F, 0.43, 0.97, 39.3, 41.1, 0.09, PANE);
    }
  }
  // Gallery rail, red.
  const rail = 24;
  if (L > 1) {
    for (const [i, F] of faces(T, (g - 0.1) * Math.cos(Math.PI / rail), rail, 0).entries()) {
      const h = (g - 0.1) * Math.sin(Math.PI / rail);
      for (const [y, t] of L > 2 ? [[0.12, 0.05], [0.6, 0.04], [1.08, 0.07]] : [[0.3, 0.06], [1.05, 0.1]]) for (const k of [1, -1]) flat(out, 'trim', k > 0 ? F : { ...F, along: F.along.map((v) => -v), normal: F.normal.map((v) => -v), P: (u, yy, d) => F.P(-u, yy, -d) }, -h, h, deck + y - t, deck + y + t, 0, RED);
      const step = L > 2 ? 5 : 1;
      for (const j of range(step)) {
        const u = -h + (2 * h * j) / step,
          w = j ? 0.025 : 0.05;
        for (const k of [1, -1]) face(out, 'trim', [F.P(u - w, deck, 0), F.P(u + w, deck, 0), F.P(u + w, deck + 1.1, 0), F.P(u - w, deck + 1.1, 0)], out3(F, k), RED);
      }
    }
  } else if (L) lathe(out, 'trim', T, [[deck + 0.85, g - 0.1, g - 0.1], [deck + 1.1, g - 0.1, g - 0.1], [deck + 1.1, g - 0.3, g - 0.3], [deck + 0.85, g - 0.3, g - 0.3]], n, RED, { capTop: false });
  // Lantern: red wall, glass in sixteen panes, red roof and vent ball.
  const m = L > 1 ? 16 : L ? 10 : 8;
  lathe(out, 'trim', T, [[deck - 0.1, 2.35, 2.35], [44.5, 2.35, 2.35], [44.6, 2.15, 2.15]], m, RED, { capTop: false });
  lathe(out, 'glass', T, [[44.5, 2.05, 2.05], [47.7, 2.05, 2.05]], m, GLOW, { capTop: false });
  if (L > 1) {
    for (const i of range(m)) {
      const F = tangent(T, 2.07, ((i + 0.5) * 360) / m);
      stud(out, 'trim', F, -0.05, 0.05, 44.5, 47.7, -0.05, 0.1, RED);
    }
    for (const F of faces(T, 2.06 * Math.cos(Math.PI / m), m, 0)) flat(out, 'trim', F, -0.42, 0.42, 46.1, 46.17, 0.05, RED);
  }
  lathe(out, 'trim', T, L ? [[47.6, 2.1, 2.1], [47.55, 2.65, 2.65], [47.85, 2.7, 2.7], [48.75, 0.75, 0.75], [49.05, 0.45, 0.45], [49.2, 0.6, 0.6], [49.6, 0.42, 0.42], [49.85, 0.08, 0.08], [50.6, 0, 0]] : [[47.5, 2.6, 2.6], [47.8, 2.6, 2.6], [48.9, 0.6, 0.6], [50, 0, 0]], m, RUST);
}

/** A gabled roof, ridge along Z: two slabs with white barge boards. `line` holds [x, y] from the west eave over the ridge to the east. */
function gable(out, line, z0, z1, L, { slot = 'roof', color = SHINGLE, thick = 0.25, board = BOARD } = {}) {
  for (const i of range(line.length - 1)) {
    const [[a, ya], [b, yb]] = [line[i], line[i + 1]];
    const s = yb > ya ? -1 : 1;
    face(out, slot, [[a, ya, z0], [a, ya, z1], [b, yb, z1], [b, yb, z0]], [s * 0.4, 1, 0], color);
    face(out, 'trim', [[a, ya - thick, z0], [a, ya - thick, z1], [b, yb - thick, z1], [b, yb - thick, z0]], [-s * 0.4, -1, 0], board);
    for (const [z, d] of [[z0, -1], [z1, 1]]) face(out, 'trim', [[a, ya - thick, z], [b, yb - thick, z], [b, yb, z], [a, ya, z]], [0, 0, d], board);
  }
  for (const [[x, y], d] of [[line[0], -1], [line.at(-1), 1]]) face(out, 'trim', [[x, y - thick, z0], [x, y - thick, z1], [x, y, z1], [x, y, z0]], [d, 0, 0], board);
}

/** The roof's height over x. */
const under = (line, x) => {
  const i = Math.max(0, line.findIndex((p, k) => k && p[0] >= x) - 1),
    [[a, ya], [b, yb]] = [line[i], line[i + 1]];
  return ya + ((yb - ya) * (x - a)) / (b - a);
};

/** Walls under a gabled roof. */
function body(out, slot, line, x0, x1, z0, z1, color, { foot = null } = {}) {
  const t = 0.12,
    mid = line.filter(([x]) => x > x0 && x < x1);
  for (const [z, d] of [[z0, -1], [z1, 1]]) face(out, slot, [[x0, B, z], [x1, B, z], [x1, under(line, x1) - t, z], ...mid.map(([x, y]) => [x, y - t, z]).reverse(), [x0, under(line, x0) - t, z]], [0, 0, d], color);
  for (const [x, d] of [[x0, -1], [x1, 1]]) face(out, slot, [[x, B, z0], [x, B, z1], [x, under(line, x) - t, z1], [x, under(line, x) - t, z0]], [d, 0, 0], color);
  if (foot) sweep(out, slot, rect(x0, z0, x1, z1), [[0.08, B], [0.08, foot[0]], [0, foot[0] + 0.05]], foot[1]);
}

/** An open wooden rail between two plan points. */
function fence(out, a, b, y, h, L, { color = BOARD, Y = y } = {}) {
  if (!L) return;
  const F = wallFace(a, b),
    n = F.length,
    at = (u, v, d) => F.P(u, v + ((Y - y) * u) / n, d);
  const bar = (u0, u1, v0, v1) => {
    for (const k of [1, -1]) face(out, 'trim', [at(u0, v0, k * 0.03), at(u1, v0, k * 0.03), at(u1, v1, k * 0.03), at(u0, v1, k * 0.03)], out3(F, k), color);
  };
  bar(0, n, y + h - 0.12, y + h);
  if (L < 2) return bar(0, n, y + 0.1, y + h * 0.55);
  bar(0, n, y + 0.1, y + 0.2);
  const m = Math.round(n / (L > 2 ? 0.26 : 0.9));
  for (const i of range(m)) bar(((i + 0.5) * n) / m - 0.035, ((i + 0.5) * n) / m + 0.035, y + 0.2, y + h - 0.12);
}

/** A sash window or a door in white boards. */
function sash(out, F, u, y, w, h, L, { door = false } = {}) {
  if (!L) return;
  if (L < 2) return flat(out, door ? 'trim' : 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.07, door ? BOARD : PANE);
  flat(out, 'trim', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.12, y + h + 0.12, 0.05, BOARD);
  if (door) {
    flat(out, 'glass', F, u - w / 2, u + w / 2, y + h - 0.45, y + h - 0.05, 0.09, PANE);
    if (L > 2) for (const [a, b] of [[0.2, 1.1], [1.3, h - 0.65]]) flat(out, 'trim', F, u - w * 0.36, u + w * 0.36, y + a, y + b, 0.09, DECK);
    return;
  }
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.09, PANE);
  if (L < 3) return;
  for (const k of [-1, 0, 1]) flat(out, 'trim', F, u + (k * w) / 4 - 0.02, u + (k * w) / 4 + 0.02, y, y + h, 0.12, BOARD);
  for (const v of [0.25, 0.5, 0.75]) flat(out, 'trim', F, u - w / 2, u + w / 2, y + v * h - (v === 0.5 ? 0.045 : 0.02), y + v * h + (v === 0.5 ? 0.045 : 0.02), 0.12, BOARD);
}

/** A brick stack with a corbelled head under a small arch. */
function chimney(out, x, z, y, Y, L, { slot = 'brick', color = BRICK2, hx = 0.45, hz = 0.32 } = {}) {
  if (L < 2) return block(out, slot, x - hx, z - hz, x + hx, z + hz, y, Y, color);
  sweep(out, slot, rect(x - hx, z - hz, x + hx, z + hz), [[0, y], [0, Y - 1.2], [0.12, Y - 1.05], [0.12, Y - 0.75], [0.02, Y - 0.7]], color);
  cap(out, slot, offset(rect(x - hx, z - hz, x + hx, z + hz), 0.12), Y - 0.72, color);
  const q = [[-hx, Y - 0.72], [-hx, Y - 0.35], [-hx * 0.6, Y - 0.05], [0, Y], [hx * 0.6, Y - 0.05], [hx, Y - 0.35], [hx, Y - 0.72]];
  for (const s of [-1, 1]) face(out, slot, q.map(([a, v]) => [x + a, v, z + s * hz]), [0, 0, s], color);
  for (const i of range(6)) face(out, slot, [[x + q[i][0], q[i][1], z - hz], [x + q[i][0], q[i][1], z + hz], [x + q[i + 1][0], q[i + 1][1], z + hz], [x + q[i + 1][0], q[i + 1][1], z - hz]], [q[i][0] + q[i + 1][0], 1.2 * Math.abs(q[i + 1][1] - q[i][1]) > 0.3 ? 0.4 : 1, 0], color);
  if (L > 2) for (const s of [-1, 1]) face(out, 'trim', [[-0.2, -0.66], [-0.2, -0.38], [0, -0.2], [0.2, -0.38], [0.2, -0.66]].map(([a, v]) => [x + a, Y + v, z + s * (hz + 0.03)]), [0, 0, s], DARK);
}

/** The oil house at the tower's foot. */
function oilHouse(out, L) {
  const line = [[6.1, 4.05], [10, 5.75], [14, 4.05]];
  body(out, 'wall', line, 6.8, 13.4, Z - 4.7, Z + 4.7, WHITE, { foot: L > 1 ? [0.85, STEP] : null });
  gable(out, line, Z - 5.4, Z + 5.4, L, { slot: 'trim', color: RUST, thick: 0.18, board: RUST });
  // Cross gable from the tower over the door.
  const g = [[Z - 1.75, 4.5], [Z, 5.75], [Z + 1.75, 4.5]],
    [a, b] = [4.6, 14.9];
  for (const s of [0, 1]) {
    const [[p, yp], [q, yq]] = [g[s], g[s + 1]],
      d = s ? 1 : -1;
    face(out, 'trim', [[a, yp, p], [b, yp, p], [b, yq, q], [a, yq, q]], [0, 1, d * 0.5], RUST);
    if (L) {
      face(out, 'trim', [[13.4, yp - 0.18, p], [b, yp - 0.18, p], [b, yq - 0.18, q], [13.4, yq - 0.18, q]], [0, -1, -d * 0.5], IRON);
      face(out, 'trim', [[b, yp - 0.18, p], [b, yq - 0.18, q], [b, yq, q], [b, yp, p]], [1, 0, 0], IRON);
    }
  }
  block(out, 'wall', 4.6, Z - 1.4, 7, Z + 1.4, B, 4.7, WHITE);
  for (const s of [-1, 1]) chimney(out, 10, Z + s * 3.9, 4.6, 6.9, L, { slot: 'wall', color: WHITE, hx: 0.36, hz: 0.36 });
  if (!L) return;
  const F = facade([13.4, Z], [0, -1]);
  flat(out, 'glass', F, -0.55, 0.55, 0.85, 3.2, 0.08, DARK);
  if (L > 1) {
    for (const s of [-1, 1]) stud(out, 'trim', F, s * 0.72 - 0.12, s * 0.72 + 0.12, 0.85, 3.4, 0, 0.12, WHITE);
    stud(out, 'trim', F, -0.9, 0.9, 3.3, 3.55, 0, 0.2, WHITE, { bottom: true });
    for (const s of [-1, 1]) for (const k of [-1, 1]) face(out, 'trim', [F.P(s * 1.35, 2.7, 0.02), F.P(s * 1.35, 4.35, 1.4), F.P(s * 1.35, 4.35, 0.02)], [F.along[0] * k, 0, F.along[1] * k], IRON);
    stairs(out, 'wall', F, -1.1, 1.1, 0, 0.85, 0.1, 1.5, 5, STEP);
  }
  for (const [z, along] of [[Z + 4.7, [1, 0]], [Z - 4.7, [-1, 0]]]) {
    const G = facade([10.1, z], along);
    for (const s of [-1, 1]) {
      sash(out, G, s * 1.25, 1.5, 0.85, 1.6, L);
      if (L > 1) stud(out, 'trim', G, s * 1.25 - 0.65, s * 1.25 + 0.65, 3.25, 3.45, 0, 0.3, IRON, { bottom: true });
    }
    if (L > 1) for (const s of [-1, 0, 1]) for (const k of [1, -1]) face(out, 'trim', [G.P(s * 2.8 + k * 0.06, s ? 3.4 : 4.6, 0), G.P(s * 2.8 + k * 0.06, s ? 4.25 : 5.45, 0.6), G.P(s * 2.8 + k * 0.06, s ? 4.25 : 5.45, 0)], [G.along[0] * k, 0, G.along[1] * k], IRON);
  }
}

/** The keepers' double house: brick, verandas on two floors before and behind under one long roof. */
function house(out, L) {
  const line = [[31, 7.5], [38.5, 10.4], [46, 7.5]],
    [x0, x1] = [34.1, 43.4],
    [z0, z1] = [Z - 7.9, Z + 7.9];
  const F1 = 1.15,
    F2 = 4.65;
  body(out, 'brick', line, x0, x1, z0, z1, BRICK);
  gable(out, line, z0 - 0.75, z1 + 0.75, L);
  for (const x of [36, 40.7]) for (const s of [-1, 1]) chimney(out, x, Z + s * 6.8, 8.6, 12.5, L);
  if (!L) {
    for (const [a, b] of [[31.5, x0], [x1, 45.6]]) block(out, 'trim', a, z0, b, z1, F2 - 0.25, F2 + 0.6, BOARD, { bottom: true, topColor: DECK });
    return;
  }
  for (const [a, b, along, x, wall] of [[31.4, x0, [0, 1], 31.4, x0], [x1, 45.7, [0, -1], 45.7, x1]]) {
    const west = along[1] > 0,
      F = facade([x, Z], along),
      G = facade([wall, Z], along),
      d = west ? 1 : -1;
    block(out, 'trim', a, z0, b, z1, F1 - 0.3, F1, BOARD, { bottom: true, topColor: DECK });
    block(out, 'trim', a, z0, b, z1, F2 - 0.3, F2, BOARD, { bottom: true, topColor: DECK });
    // White boards closing the veranda's gable over the rail.
    const xs = west ? [-7.6, -3.8, 0, 3.8, 7.6] : [-7.6, -4.6, -1.6, 1.6, 4.6, 7.6];
    for (const u of xs) {
      const p = F.P(u, 0, -0.18);
      block(out, 'trim', p[0] - 0.1, p[2] - 0.1, p[0] + 0.1, p[2] + 0.1, B, L > 1 ? 7.45 : 7.4, BOARD, { top: false });
      if (L > 1) for (const y of [F2 - 0.3, 7.3]) for (const s of [-1, 1]) {
        if (Math.abs(u + s * 0.9) > 7.9) continue;
        for (const k of [1, -1]) face(out, 'trim', [F.P(u, y - 0.95, -0.18 + k * 0.05), F.P(u + s * 0.9, y - 0.05, -0.18 + k * 0.05), F.P(u + s * 0.68, y - 0.05, -0.18 + k * 0.05), F.P(u, y - 0.72, -0.18 + k * 0.05)], out3(F, k), BOARD);
      }
    }
    const P = (u, dd = -0.18) => { const p = F.P(u, 0, dd); return [p[0], p[2]]; };
    fence(out, P(-7.6), P(7.6), F2, 1.05, L);
    if (west) {
      fence(out, P(-7.6), P(-1.6), F1, 1, L);
      fence(out, P(1.6), P(7.6), F1, 1, L);
    } else fence(out, P(-7.6), P(7.6), F1, 1, L);
    for (const s of [-1, 1]) for (const y of [F1, F2]) {
      const [p, q] = [[x + d * 0.18, Z + s * 7.8], [wall, Z + s * 7.8]];
      if (s * d > 0) fence(out, p, q, y, 1.03, L);
      else fence(out, q, p, y, 1.03, L);
    }
    // Doors and windows behind.
    if (west) {
      for (const s of [-1, 1]) {
        sash(out, G, s * 1.05, F1 + 0.02, 1, 2.75, L, { door: true });
        sash(out, G, s * 2.9, F1 + 0.8, 0.5, 1.7, L);
        sash(out, G, s * 5.6, F1 + 0.35, 1.1, 2.2, L);
        sash(out, G, s * 1.2, F2 + 0.6, 1, 1.8, L);
        sash(out, G, s * 3.4, F2 + 0.02, 0.95, 2.5, L, { door: true });
        sash(out, G, s * 5.7, F2 + 0.6, 1, 1.8, L);
      }
      if (L > 1) {
        stairs(out, 'trim', F, -1.5, 1.5, 0, F1, 0, 1.9, 6, DECK);
        for (const s of [-1, 1]) fence(out, P(s * 1.6, 0), P(s * 1.6, 1.9), F1, 1, L, { Y: 0.1 });
        // Two flights inside the veranda, from the middle up to the ends.
        for (const s of [-1, 1]) {
          const n = L > 2 ? 16 : 8,
            [u0, u1] = [1.9, 6];
          for (const i of range(n)) {
            const [a0, a1] = [u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n],
              [ya, yb] = [F1 + ((F2 - F1) * i) / n, F1 + ((F2 - F1) * (i + 1)) / n];
            face(out, 'trim', [F.P(s * a0, yb, -0.45), F.P(s * a1, yb, -0.45), F.P(s * a1, yb, -1.45), F.P(s * a0, yb, -1.45)], UP, DECK);
            face(out, 'trim', [F.P(s * a0, ya, -0.45), F.P(s * a0, yb, -0.45), F.P(s * a0, yb, -1.45), F.P(s * a0, ya, -1.45)], [-F.along[0] * s, 0, -F.along[1] * s], BOARD);
          }
          for (const [dd, k] of [[-0.42, 1], [-1.48, -1]]) face(out, 'trim', [F.P(s * u0, F1 - 0.2, dd), F.P(s * u1, F2 - 0.2, dd), F.P(s * u1, F2 + 0.15, dd), F.P(s * u0, F1 + 0.2, dd)], out3(F, k), BOARD);
          face(out, 'trim', [F.P(s * u0, F1 - 0.2, -0.42), F.P(s * u1, F2 - 0.2, -0.42), F.P(s * u1, F2 - 0.2, -1.48), F.P(s * u0, F1 - 0.2, -1.48)], DOWN, BOARD);
          const [p, q] = [P(s * u0, -0.4), P(s * u1, -0.4)];
          if (s > 0) fence(out, p, q, F1 + 0.15, 0.95, L, { Y: F2 + 0.1 });
          else fence(out, q, p, F2 + 0.1, 0.95, L, { Y: F1 + 0.15 });
        }
      }
    } else for (const s of [-1, 1]) {
      sash(out, G, s * 1.5, F1 + 0.02, 1.3, 2.8, L, { door: true });
      for (const u of [4.2, 6.6]) {
        sash(out, G, s * u, F1 + 0.3, 1.1, 2.3, L);
        sash(out, G, s * u, F2 + 0.6, 1, 1.8, L);
      }
      sash(out, G, s * 1.5, F2 + 0.02, 1, 2.5, L, { door: true });
    }
  }
  // Gable ends: paired windows, attic window, brackets under the barge boards, scrolled finials.
  for (const [z, along] of [[z1, [1, 0]], [z0, [-1, 0]]]) {
    const G = facade([38.6, z], along);
    for (const s of [-1, 1]) sash(out, G, s * 0.85, F2 + 0.4, 0.95, 1.8, L);
    sash(out, G, 0, 7.6, 0.7, 1.4, L);
    if (L > 1) {
      for (const u of [-7, -4.4, -2.2, 0, 2.2, 4.4, 7]) {
        const y = under(line, 38.6 + u) - 0.3;
        if (Math.abs(u) < 5) stud(out, 'trim', G, u - 0.07, u + 0.07, y - 1, y, 0, 0.14, BOARD, { bottom: true });
        for (const k of [1, -1]) face(out, 'trim', [G.P(u + k * 0.07, y - 0.9, 0), G.P(u + k * 0.07, y - 0.1, 0.7), G.P(u + k * 0.07, y - 0.1, 0)], [G.along[0] * k, 0, G.along[1] * k], BOARD);
      }
      const e = z + (z > Z ? 0.72 : -0.72);
      for (const [x, y] of [[31.45, 7.55], line[1], [45.55, 7.55]]) for (const k of [1, -1]) face(out, 'trim', [[-0.35, 0], [0.35, 0], [0.25, 0.45], [0.08, 0.95], [-0.08, 0.95], [-0.25, 0.45]].map(([a, v]) => [x + a, y + v, e + k * 0.04]), [0, 0, k], BOARD);
    }
  }
}

/** A summer kitchen beside the house, for the +Z side or the -Z side (s). */
function kitchen(out, L, s) {
  const line = [[29.6, 4.1], [32.9, 5.1], [36.1, 4.1]],
    [a, b] = s > 0 ? [Z + 8.4, Z + 14.8] : [Z - 15, Z - 8.4];
  body(out, 'brick', line, 30.3, 35.4, a, b, BRICK2);
  gable(out, line, a - (s > 0 ? 0 : 0.6), b + (s > 0 ? 0.6 : 0), L);
  chimney(out, 32.9, s > 0 ? b - 0.6 : a + 0.6, 4.4, 6.9, L);
  if (!L) return;
  const F = facade([30.3, (a + b) / 2], [0, 1]);
  for (const u of [-1.6, 1.6]) sash(out, F, u, 1.7, 0.9, 1.1, L);
  sash(out, facade([35.4, (a + b) / 2], [0, -1]), 0, 0.5, 1, 2.3, L, { door: true });
  if (L > 1) {
    const G = s > 0 ? facade([32.9, b], [1, 0]) : facade([32.9, a], [-1, 0]);
    for (const u of [-2.4, 0, 2.4]) for (const k of [1, -1]) face(out, 'trim', [G.P(u + k * 0.07, 2.9 + (u ? 0 : 0.9), 0), G.P(u + k * 0.07, 3.8 + (u ? 0 : 0.9), 0.6), G.P(u + k * 0.07, 3.8 + (u ? 0 : 0.9), 0)], [G.along[0] * k, 0, G.along[1] * k], BOARD);
  }
}

/** Pierced brick garden walls between posts under white caps. */
function yard(out, L) {
  for (const [z, runs] of [[-13, [[-4.6, 19.6], [21.6, 28.6]]], [13.6, [[-4.6, 28.8]]]]) for (const [a, b] of runs) {
    block(out, 'brick', a, z - 0.12, b, z + 0.12, B, 1.2, BRICK);
    if (!L) continue;
    const n = Math.max(1, Math.round((b - a) / 3.6));
    for (const i of range(n + 1)) {
      const x = a + ((b - a) * i) / n;
      block(out, 'brick', x - 0.25, z - 0.25, x + 0.25, z + 0.25, B, 1.35, BRICK2, { top: false });
      lathe(out, 'trim', [x, z], [[1.35, 0.45, 0.45], [1.45, 0.45, 0.45], [1.7, 0, 0]], 4, WHITE, { rotation: Math.PI / 4 });
      if (i === n || L < 3) continue;
      const w = (b - a) / n;
      for (const s of [1, -1]) for (const r of range(4)) for (const k of range(9)) {
        const u = x + 0.5 + ((w - 1) * (k + (r % 2 ? 0.75 : 0.25))) / 9;
        face(out, 'trim', [[u - 0.07, 0.3 + r * 0.2, z + s * 0.15], [u + 0.07, 0.3 + r * 0.2, z + s * 0.15], [u + 0.07, 0.4 + r * 0.2, z + s * 0.15], [u - 0.07, 0.4 + r * 0.2, z + s * 0.15]], [0, 0, s], DARK);
      }
    }
  }
}

function build(out, L) {
  tower(out, L);
  oilHouse(out, L);
  house(out, L);
  for (const s of [-1, 1]) kitchen(out, L, s);
  yard(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'brick', 'trim', 'roof', 'glass'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
