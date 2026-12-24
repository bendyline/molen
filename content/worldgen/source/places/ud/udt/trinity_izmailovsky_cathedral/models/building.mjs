/**
 * The Trinity Cathedral of the Izmailovsky Guards in Saint Petersburg, Vasily Stasov, 1828-1835: a white
 * Greek cross with a six-columned Corinthian portico on each arm, four drums with tall arched windows over
 * the arms and a great drum ringed with twenty-four columns in the middle, all under blue domes strewn with
 * gold stars. The great dome and three others burnt in August 2006 and were rebuilt by 2010.
 *
 * Frame (footprint.json): the great dome stands at the origin, +X runs east (1.4 degrees north of it) and
 * +Z south. The four arms are drawn alike. Heights are read from A. Savin's aerial photographs against the
 * stated 80 m. Y = 0 is the pavement. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
  gilt: { slot: 'trim', graph: 'metal_painted', roughness: 0.3, metallic: 0.55 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const WHITE = rgb('f5f2ea'),
  PALE = rgb('fbf9f4'),
  SHADE = rgb('d9d5ca'),
  RELIEF = rgb('c4bfb2'),
  BLUE = rgb('2f97cf'),
  BLUE_D = rgb('2783b8'),
  LEAD = rgb('8b9aa3'),
  LEAD_L = rgb('a3b0b7'),
  GOLD = rgb('e6b144'),
  GOLD_D = rgb('b98a34'),
  PANE = rgb('55606a'),
  DARK = rgb('33353a'),
  GRANITE = rgb('8f7468'),
  STEP = rgb('a18a7e');

const WALL = 13.2, INNER = 31, EDGE = 13.9, END = 36.2, FLOOR = 1.6, CAP = 18.7, EAVE = 22, RIDGE = 25.2;

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
/** The four arms: [facade looking out of its front, direction]. */
const ARMS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
/** Point of an arm: a across (to the right of someone looking at its front), b outward. */
const spot = ([dx, dz], a, b) => [dx * b + dz * a, dz * b - dx * a];
const face = (arm, a, b) => facade(spot(arm, a, b), [arm[1], -arm[0]]);
/** The arm's side walls: s = 1 the right one. u runs from the crossing outward or back. */
const side = (arm, s) => (s > 0 ? facade(spot(arm, WALL, 0), [-arm[0], -arm[1]]) : facade(spot(arm, -WALL, 0), arm));
const cross12 = (w, e) => [[w, -e], [w, -w], [e, -w], [e, w], [w, w], [w, e], [-w, e], [-w, w], [-e, w], [-e, -w], [-w, -w], [-w, -e]];

/** A moulding round the cross plan from half-width w and arm e, standing d proud. */
function rim(out, slot, w, e, d, y0, y1, color, under = true, over = true) {
  const ring = cross12(w, e), o = cross12(w + d, e + d);
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    const [b, a, B, A] = [ring[i], ring[j], o[i], o[j]];
    quad4(out, slot, [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], color);
    if (over) quad4(out, slot, [A[0], y1, A[1]], [B[0], y1, B[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    if (under) quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [B[0], y0, B[1]], [A[0], y0, A[1]], color);
  }
}

/** A Corinthian column: moulded base, swelling shaft, two rows of leaves under a square abacus. */
function column(out, x, z, y0, y1, r, detail) {
  if (detail < 2) return lathe(out, 'stucco', [x, z], [[y0, r, r], [y1, r * 0.86, r * 0.86]], detail ? 5 : 3, PALE);
  const n = detail === 3 ? 14 : 7, cap = r * 2.35;
  lathe(out, 'stucco', [x, z], detail === 3 ? [[y0 + r * 0.55, r, r], [y0 + (y1 - y0) * 0.4, r * 0.98, r * 0.98], [y1 - cap, r * 0.84, r * 0.84]] : [[y0, r, r], [y1 - cap, r * 0.84, r * 0.84]], n, PALE);
  if (detail === 3) {
    lathe(out, 'stone', [x, z], [[y0, r * 1.32, r * 1.32], [y0 + r * 0.26, r * 1.32, r * 1.32], [y0 + r * 0.38, r * 1.14, r * 1.14], [y0 + r * 0.55, r * 1.12, r * 1.12]], n, DARK, { capTop: true });
    lathe(out, 'stucco', [x, z], [[y1 - cap, r * 0.86, r * 0.86], [y1 - cap * 0.4, r * 0.95, r * 0.95], [y1 - cap * 0.14, r * 1.28, r * 1.28]], 8, SHADE, { rotation: Math.PI / 8 });
    for (const [h0, h1, k0, k1, m] of [[0, 0.42, 0.92, 1.28, 0], [0.32, 0.78, 0.98, 1.42, 0.5]])
      for (let i = 0; i < 8; i++) {
        const a = ((i + m) / 8) * TAU, w = 0.3;
        const p = (t, k, h) => [x + r * k * Math.cos(t), y1 - cap + cap * h, z + r * k * Math.sin(t)];
        tri(out, 'stucco', p(a + w, k0, h0), p(a - w, k0, h0), p(a, k1, h1), PALE);
      }
  } else lathe(out, 'stucco', [x, z], [[y1 - cap, r * 0.86, r * 0.86], [y1 - r * 0.3, r * 1.3, r * 1.3]], 6, SHADE);
  abox(out, 'stucco', [x - r * 1.28, y1 - r * 0.3, z - r * 1.28], [x + r * 1.28, y1, z + r * 1.28], PALE, { bottom: true });
}

/** A low faceted boss on a wall. */
function relief(out, F, u, y, rx, ry, slot, color, d = 0.1, rise = 0.25, n = 8) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
    tri(out, slot, F.P(u, y, d + rise), F.P(u + rx * Math.cos(a), y + ry * Math.sin(a), d + 0.02), F.P(u + rx * Math.cos(b), y + ry * Math.sin(b), d + 0.02), color);
  }
}

/** Winged cherubs holding garlands, along a frieze from u0 to u1. */
function garlands(out, F, u0, u1, y0, y1, detail) {
  if (detail < 2) return;
  strip(out, 'stucco', F, u0, u1, y0, y1, 0, 0.08, SHADE, true);
  if (detail < 3) return;
  const n = Math.max(2, Math.round((u1 - u0) / 2.6)), w = (u1 - u0) / n, h = y1 - y0, m = (y0 + y1) / 2;
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * w;
    relief(out, F, c, m, 0.34, h * 0.44, 'stucco', PALE, 0.08, 0.3, 6);
    for (const s of [-1, 1]) relief(out, F, c + s * 0.62, m + h * 0.2, 0.42, h * 0.2, 'stucco', PALE, 0.08, 0.14, 6);
    if (i < n - 1) for (const s of [-1, 1]) {
      const p = (a, b, d) => F.P(c + w / 2 + s * a, y0 + b, d);
      const q = s > 0 ? [p(0, 0.12, 0.24), p(w * 0.3, h * 0.4, 0.2), p(w * 0.28, h * 0.66, 0.1), p(0, 0.62, 0.12)] : [p(w * 0.3, h * 0.4, 0.2), p(0, 0.12, 0.24), p(0, 0.62, 0.12), p(w * 0.28, h * 0.66, 0.1)];
      quad4(out, 'stucco', ...q, RELIEF);
    }
  }
}

/** Glazing bars over an arched or square pane. */
function bars(out, F, u, y0, y1, hw, d, cols, rows, t = 0.05) {
  for (let i = 1; i < cols; i++) pane(out, 'stucco', F, u - hw + (i * 2 * hw) / cols - t, u - hw + (i * 2 * hw) / cols + t, y0, y1, d, SHADE);
  for (let i = 1; i < rows; i++) pane(out, 'stucco', F, u - hw, u + hw, lerp(y0, y1, i / rows) - t, lerp(y0, y1, i / rows) + t, d, SHADE);
}

/** The body of the church and its four porticoes. */
function body(out, detail) {
  extrude(out, 'stucco', cross12(WALL, INNER), FLOOR, CAP, WHITE, { top: false });
  extrude(out, 'stone', cross12(WALL + 0.12, INNER), -1.6, FLOOR, GRANITE, { top: false });
  extrude(out, 'stucco', cross12(EDGE, END), CAP, EAVE - 0.5, WHITE, { top: false });
  if (detail) {
    rim(out, 'stucco', EDGE, END, 0.9, EAVE - 0.75, EAVE - 0.02, PALE);
    if (detail > 1) {
      rim(out, 'stucco', EDGE, END, 0.14, CAP + 0.95, CAP + 1.15, PALE);
      rim(out, 'stucco', EDGE, END, 0.42, EAVE - 1.1, EAVE - 0.75, PALE, true, false);
    }
  }
  const e = EDGE + 0.9, l = END + 0.9;
  for (const arm of ARMS) {
    const at = (a, b, y) => { const [x, z] = spot(arm, a, b); return [x, y, z]; };
    // Roof: two slopes to a ridge that runs into the crossing.
    quad4(out, 'metal', at(e, l, EAVE), at(e, e, EAVE), at(0, 0, RIDGE), at(0, l, RIDGE), LEAD);
    quad4(out, 'metal', at(-e, e, EAVE), at(-e, l, EAVE), at(0, l, RIDGE), at(0, 0, RIDGE), LEAD_L);
    // The porch: floor block, steps, ceiling.
    const lo = spot(arm, -EDGE, INNER), hi = spot(arm, EDGE, END + 0.5);
    abox(out, 'stone', [Math.min(lo[0], hi[0]), -1.6, Math.min(lo[1], hi[1])], [Math.max(lo[0], hi[0]), FLOOR, Math.max(lo[1], hi[1])], GRANITE);
    quad4(out, 'stucco', at(-EDGE, INNER, CAP), at(EDGE, INNER, CAP), at(EDGE, END, CAP), at(-EDGE, END, CAP), SHADE);
    const G = face(arm, 0, END), W = face(arm, 0, INNER);
    if (detail > 1) for (let i = 0; i < 6; i++) fbox(out, 'stone', G, -EDGE, EDGE, i ? 0 : -1.6, 1.34 - i * 0.26, 0.5 + i * 0.4, 0.9 + i * 0.4, STEP);
    else if (detail) fbox(out, 'stone', G, -EDGE, EDGE, -1.6, 0.8, 0.5, 2.1, STEP);
    // Pediment.
    const p = (a, y, d) => G.P(a, y, d);
    tri(out, 'stucco', p(-EDGE, EAVE, detail ? 0.1 : 0.88), p(EDGE, EAVE, detail ? 0.1 : 0.88), p(0, RIDGE - 0.1, detail ? 0.1 : 0.88), WHITE);
    if (detail) for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [[-e, EAVE], [0, RIDGE]] : [[0, RIDGE], [e, EAVE]];
      const dn = 0.62, q = ([x, y], k, d) => p(x, y - k, d);
      quad4(out, 'stucco', q(a, dn, 0.9), q(b, dn, 0.9), q(b, 0, 0.9), q(a, 0, 0.9), PALE);
      if (detail > 1) quad4(out, 'stucco', q(a, dn, 0.1), q(b, dn, 0.1), q(b, dn, 0.9), q(a, dn, 0.9), SHADE);
      if (detail === 3) quad4(out, 'stucco', q(a, dn + 0.35, 0.4), q(b, dn + 0.35, 0.4), q(b, dn, 0.4), q(a, dn, 0.4), PALE);
    }
    // Six columns.
    for (let i = 0; i < 6; i++) column(out, ...spot(arm, -13 + i * 5.2, END - 0.95), FLOOR, CAP, 0.9, detail);
    if (!detail) { pane(out, 'glass', W, -1.6, 1.6, FLOOR, 9.4, 0.12, DARK); continue; }
    porch(out, W, detail);
    for (const s of [-1, 1]) flank(out, side(arm, s), s, detail);
    if (detail === 3) {
      // Dentils under the cornice.
      for (let i = 0; i < 25; i++) fbox(out, 'stucco', G, -13.55 + i * 1.129 - 0.27, -13.55 + i * 1.129 + 0.27, EAVE - 1.02, EAVE - 0.75, 0.4, 0.72, PALE, { bottom: true });
      for (const s of [-1, 1]) {
        const S = facade(spot(arm, s * EDGE, 0), s > 0 ? [-arm[0], -arm[1]] : arm);
        for (let i = 0; i < 19; i++) { const c = s * (-15.2 - i * 1.14); fbox(out, 'stucco', S, c - 0.27, c + 0.27, EAVE - 1.02, EAVE - 0.75, 0.4, 0.72, PALE, { bottom: true }); }
      }
      // Downpipes in the corners, chimneys on the roof.
      for (const s of [-1, 1]) for (const b of [18, 24]) {
        const [x, z] = spot(arm, s * 12.6, b);
        abox(out, 'stucco', [x - 0.5, EAVE, z - 0.5], [x + 0.5, EAVE + 1.8, z + 0.5], WHITE);
      }
    }
  }
}

/** The wall behind the columns: the great door, four angels in niches, and the relief of trophies above. */
function porch(out, W, detail) {
  for (const s of [-1, 1]) {
    const u = s * (WALL - 0.95);
    fbox(out, 'stucco', W, u - 0.95, u + 0.95, FLOOR, CAP, 0, 0.35, PALE);
    if (detail > 1) fbox(out, 'stucco', W, u - 1.1, u + 1.1, CAP - 2, CAP - 0.3, 0, 0.6, SHADE, { bottom: true });
    if (detail === 3) fbox(out, 'stone', W, u - 1.1, u + 1.1, FLOOR, FLOOR + 0.45, 0, 0.5, DARK);
  }
  pane(out, 'glass', W, -1.45, 1.45, FLOOR, 8.4, 0.12, DARK);
  if (detail > 1) {
    for (const s of [-1, 1]) fbox(out, 'stucco', W, s * 1.85 - 0.4, s * 1.85 + 0.4, FLOOR, 8.8, 0, 0.35, PALE);
    fbox(out, 'stucco', W, -1.45, 1.45, 8.4, 8.8, 0, 0.35, PALE, { bottom: true });
    fbox(out, 'stucco', W, -2.9, 2.9, 9.3, 9.75, 0, 0.95, PALE, { bottom: true });
    if (detail === 3) {
      for (const s of [-1, 1]) fbox(out, 'stucco', W, s * 2.3 - 0.25, s * 2.3 + 0.25, 8.3, 9.3, 0, 0.7, SHADE, { bottom: true });
      pane(out, 'stucco', W, -0.05, 0.05, FLOOR, 8.4, 0.18, SHADE);
      for (const y of [3.7, 5.9]) pane(out, 'stucco', W, -1.45, 1.45, y - 0.06, y + 0.06, 0.18, SHADE);
    }
  }
  for (const u of [-10.35, -5.2, 5.2, 10.35]) {
    archPane(out, 'stucco', W, u, 3.4, 1.05, 9.2, 1.05, pick(detail, 0, 2, 5, 10), 0.08, SHADE);
    if (detail < 2) continue;
    const [x, , z] = W.P(u, 0, 0.5);
    lathe(out, 'stucco', [x, z], [[3.4, 0.55, 0.55], [4.4, 0.5, 0.5], [6, 0.42, 0.42], [7, 0.46, 0.46], [7.5, 0.18, 0.18], [7.9, 0.24, 0.24], [8.25, 0.08, 0.08]], detail === 3 ? 7 : 4, RELIEF);
    if (detail === 3) for (const s of [-1, 1]) tri(out, 'stucco', W.P(u + s * 0.2, 7.1, 0.4), W.P(u + s * 0.95, 7.6, 0.3), W.P(u + s * 0.4, 5.2, 0.35), RELIEF);
    fbox(out, 'stucco', W, u - 0.95, u + 0.95, 2.9, 3.4, 0, 0.95, PALE, { bottom: true });
  }
  const r0 = 14, r1 = 17.7;
  if (detail === 1) return pane(out, 'stucco', W, -11.3, 11.3, r0, r1, 0.12, RELIEF);
  strip(out, 'stucco', W, -11.3, 11.3, r0, r1, 0, 0.1, RELIEF, true);
  if (detail === 3) for (let i = 0; i < 10; i++) {
    const c = -10.2 + i * 2.27;
    relief(out, W, c, 15.9 + (i % 2 ? 0.3 : -0.3), 0.95, 1.35, 'stucco', i % 3 ? RELIEF : SHADE, 0.1, 0.35, 7);
  }
}

/** One side wall of an arm: a great arched window, pilaster at the corner, garland frieze. */
function flank(out, F, s, detail) {
  // u runs so that the outer corner lies at -s * INNER.
  const at = (b) => -s * b;
  const span = (a, b) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))];
  const c = at(22), hw = 1.35, y0 = 5.4, sp = 10;
  const n = pick(detail, 0, 3, 6, 12);
  archPane(out, 'glass', F, c, y0, hw, sp, hw, n, 0.12, PANE);
  fbox(out, 'stucco', F, ...span(29.1, 31), FLOOR, CAP, 0, 0.35, PALE);
  if (detail < 2) return;
  archivolt(out, 'stucco', F, c, sp, archPts(hw, hw, n), archPts(hw + 0.95, hw + 0.95, n), 0.32, 0, SHADE, true);
  for (const k of [-1, 1]) fbox(out, 'stucco', F, c + k * (hw + 0.45) - 0.45, c + k * (hw + 0.45) + 0.45, 4.9, sp, 0, 0.25, PALE);
  fbox(out, 'stucco', F, c - hw - 1.1, c + hw + 1.1, 4.5, 4.95, 0, 0.42, PALE, { bottom: true });
  fbox(out, 'stucco', F, ...span(29, 31.1), CAP - 2, CAP - 0.3, 0, 0.6, SHADE, { bottom: true });
  garlands(out, F, ...span(14.6, 28.6), 16.1, 18.3, detail);
  if (detail < 3) return;
  bars(out, F, c, y0, sp + 0.7, hw, 0.19, 4, 5);
  strip(out, 'stucco', F, c - 1.6, c + 1.6, 3.2, 4.3, 0, 0.08, SHADE);
  for (let i = 0; i < 3; i++) fbox(out, 'stucco', F, c - 1.25 + i * 1.05 - 0.2, c - 1.25 + i * 1.05 + 0.6, 3.35, 4.15, 0, 0.2, PALE);
  fbox(out, 'stone', F, ...span(29, 31.1), FLOOR, FLOOR + 0.45, 0, 0.5, DARK);
  strip(out, 'glass', F, c - 0.6, c + 0.6, 0.6, 1.1, 0.12, 0.2, DARK);
  fbox(out, 'stucco', F, at(14.2) - 0.1, at(14.2) + 0.1, 0.8, EAVE - 0.8, 0.05, 0.25, PALE);
}

/** Gold stars on a dome that is an ellipse of radius r and height h over y0. */
function stars(out, [x, z], r, y0, h, rows, per, size) {
  for (let j = 0; j < rows; j++) {
    const e = 0.1 + (j / (rows - 1)) * 1.08, c = Math.cos(e), s = Math.sin(e);
    const R = r * c, y = y0 + h * s, k = size * (1 - 0.42 * (j / rows));
    const nl = Math.hypot(c / r, s / h), [nr, ny] = [c / r / nl, s / h / nl];
    for (let i = 0; i < per; i++) {
      const a = ((i + (j % 2) / 2) / per) * TAU, [ca, sa] = [Math.cos(a), Math.sin(a)];
      const p = (t, d) => {
        const [u, v] = [k * Math.sin(t), k * Math.cos(t)];
        const w = R + d * nr - v * ny;
        return [x + w * ca - u * sa, y + d * ny + v * nr, z + w * sa + u * ca];
      };
      for (const [o, d] of [[0, 0.09], [Math.PI, 0.13]]) tri(out, 'gilt', p(o, d), p(o + TAU / 3, d), p(o + (2 * TAU) / 3, d), GOLD);
    }
  }
}

/** A dome on a flared blue rim, with raised seams. */
function dome(out, [x, z], r, y0, h, top, sides, bands, detail, ribs) {
  const layers = detail ? [[y0 - 0.25, r * 1.045, r * 1.045], [y0, r * 1.012, r * 1.012]] : [[y0 - 0.25, r * 1.03, r * 1.03]];
  const last = Math.asin(top);
  for (let i = 1; i <= bands; i++) { const e = (i / bands) * last; layers.push([y0 + h * Math.sin(e), r * Math.cos(e), r * Math.cos(e)]); }
  lathe(out, 'metal', [x, z], layers, sides, BLUE);
  if (detail < 3) return;
  for (let i = 0; i < ribs; i++) {
    const a = ((i + 0.5) / ribs) * TAU, w = 0.07 / r;
    for (let j = 0; j < bands; j++) {
      const p = (k, da, d) => { const e = (k / bands) * last, R = r * Math.cos(e) + d; const q = a + da * (1 + 1.5 * (k / bands)); return [x + R * Math.cos(q), y0 + h * Math.sin(e) + d * 0.6, z + R * Math.sin(q)]; };
      quad4(out, 'metal', p(j, w, 0.08), p(j, -w, 0.08), p(j + 1, -w, 0.08), p(j + 1, w, 0.08), BLUE_D);
    }
  }
}

/** An eight-windowed lantern with its railing, gilded cap, ball and cross. */
function lantern(out, [x, z], y0, r, h, tip, detail) {
  const n = pick(detail, 4, 6, 8, 16), R = Math.PI / n;
  const C = [x, z], cap = y0 + h;
  if (!detail) {
    lathe(out, 'stucco', C, [[y0 - 0.4, r * 1.3, r * 1.3], [cap, r * 1.2, r * 1.2]], 4, WHITE);
    return lathe(out, 'gilt', C, [[cap, r * 1.3, r * 1.3], [cap + r * 1.4, 0.15, 0.15]], 4, GOLD);
  }
  lathe(out, 'stucco', C, [[y0 - 0.4, r * 1.45, r * 1.45], [y0 + r * 0.25, r * 1.4, r * 1.4], [y0 + r * 0.26, r, r], [cap - r * 0.25, r, r], [cap - r * 0.12, r * 1.2, r * 1.2], [cap, r * 1.2, r * 1.2]].filter((_, i) => detail > 1 || i !== 4), n, WHITE, { rotation: R });
  lathe(out, 'gilt', C, (detail > 1 ? [[cap, 1.14], [cap + r * 0.15, 1.1], [cap + r * 0.5, 0.98], [cap + r * 0.9, 0.72], [cap + r * 1.18, 0.36], [cap + r * 1.32, 0.14]] : [[cap, 1.12], [cap + r * 0.8, 0.76], [cap + r * 1.32, 0.1]]).map(([y, k]) => [y, r * k, r * k]), n, GOLD, { rotation: R });
  if (!detail) return;
  if (detail > 1) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, F = facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    archPane(out, 'glass', F, 0, y0 + r * 0.5, r * 0.22, cap - r * 0.75, r * 0.22, detail === 3 ? 6 : 2, 0.07, PANE);
  }
  if (detail === 3) lathe(out, 'stucco', C, [[y0 + r * 0.25, r * 1.36, r * 1.36], [y0 + r * 0.25 + 0.8, r * 1.36, r * 1.36]], n, SHADE, { rotation: R });
  const b = cap + r * 1.3, br = r * 0.27;
  lathe(out, 'gilt', C, [[b, br * 0.5, br * 0.5], [b + br, br, br], [b + br * 2, br * 0.4, br * 0.4]], detail === 3 ? 10 : 5, GOLD);
  // A cross with trefoil arms, broad to the east and west.
  const y = b + br * 1.8, H = tip - y, t = Math.max(0.1, H * 0.035);
  if (detail === 1) return lathe(out, 'gilt', C, [[y, t * 1.4, t * 1.4], [tip, t, t]], 3, GOLD);
  abox(out, 'gilt', [x - t, y, z - t], [x + t, tip, z + t], GOLD);
  abox(out, 'gilt', [x - t * 0.8, y + H * 0.66, z - H * 0.25], [x + t * 0.8, y + H * 0.66 + t * 2, z + H * 0.25], GOLD, { bottom: true });
  if (detail === 3) for (const [dz, dy] of [[0, H], [H * 0.25, H * 0.66 + t], [-H * 0.25, H * 0.66 + t], [0, H * 0.68]]) {
    const q = H * 0.075;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const p = (k) => [x + s * t * 0.5, y + dy + q * Math.sin((k / 4) * TAU), z + dz + q * Math.cos((k / 4) * TAU)];
      const v = [[x + s * t * 1.5, y + dy, z + dz], p(i), p(i + 1)];
      tri(out, 'gilt', ...(s > 0 ? [v[0], v[2], v[1]] : v), GOLD);
    }
  }
}

/** One of the four lesser drums: balcony with tripod lamps, eight arched windows, toothed cornice, dome. */
function lesser(out, c, detail) {
  const [x, z] = c, n = pick(detail, 6, 8, 16, 16), R = Math.PI / n, L = Math.cos(R);
  const ring = (r, y) => [y, r / L, r / L];
  lathe(out, 'stucco', c, detail > 1 ? [ring(7.45, 21.8), ring(7.3, 24.5), ring(7.2, 28.1), ring(5.6, 28.12)] : detail ? [ring(7.3, 21.8), ring(7.2, 28.2), ring(5.6, 28.25)] : [ring(7.2, 21.8), ring(6.9, 28.2)], n, WHITE, { rotation: R });
  lathe(out, 'stucco', c, detail > 1 ? [ring(5.6, 28.1), ring(5.6, 35.7), ring(6, 35.9), ring(6.1, 36.9), ring(6.75, 37.1), ring(6.75, 37.5), ring(6.2, 37.55), ring(6.2, 38.9)] : detail ? [ring(5.6, 28.2), ring(5.6, 35.7), ring(6.6, 36.9), ring(6.2, 38.9)] : [ring(5.6, 28.1), ring(6.2, 38.9)], n, WHITE, { rotation: R });
  dome(out, c, 6.05, 39, 7.95, 0.969, pick(detail, 6, 10, 16, 28), pick(detail, 2, 3, 5, 8), detail, 16);
  if (detail > 1) stars(out, c, 6.05, 39, 7.95, detail === 3 ? 7 : 5, detail === 3 ? 18 : 12, detail === 3 ? 0.3 : 0.4);
  lantern(out, c, 46.9, 1.1, 3.4, 55.6, detail);
  if (!detail) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, F = facade([x + 5.6 * Math.sin(a), z + 5.6 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    const m = pick(detail, 0, 2, 5, 10);
    archPane(out, 'glass', F, 0, 28.9, 0.95, 33.4, 0.95, m, 0.1, PANE);
    if (detail < 2) continue;
    if (detail === 3) {
      archivolt(out, 'stucco', F, 0, 33.4, archPts(0.95, 0.95, m), archPts(1.32, 1.32, m), 0.24, 0, PALE, true);
      bars(out, F, 0, 28.9, 33.9, 0.95, 0.16, 3, 5);
    }
    // Pier between two windows, its impost, teeth of the cornice, and the lamp before it.
    const b = a + TAU / 16, G = facade([x + 5.6 * Math.sin(b), z + 5.6 * Math.cos(b)], [Math.cos(b), -Math.sin(b)]);
    fbox(out, 'stucco', G, -0.98, 0.98, 33, 33.4, -0.2, 0.3, PALE, { bottom: true });
    if (detail === 3) for (const F2 of [F, G]) for (const u of [-0.55, 0.55]) fbox(out, 'stucco', F2, u - 0.2, u + 0.2, 36.05, 37.1, 0.1, 0.85, PALE, { bottom: true });
    const B = facade([x + 7.2 * Math.sin(b), z + 7.2 * Math.cos(b)], [Math.cos(b), -Math.sin(b)]);
    const A = facade([x + 7.2 * Math.sin(a), z + 7.2 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    fbox(out, 'stucco', B, -0.95, 0.95, 26, 29.2, -0.55, 0.12, WHITE);
    fbox(out, 'stucco', A, -1.95, 1.95, 29, 29.2, -0.42, 0.06, PALE, { bottom: true });
    fbox(out, 'stucco', A, -1.95, 1.95, 28.1, 29, -0.3, -0.12, SHADE);
    if (detail === 3) {
      for (const u of [-1.2, 0, 1.2]) fbox(out, 'stucco', A, u - 0.2, u + 0.2, 28.1, 29, -0.38, -0.02, PALE);
      const [lx, , lz] = B.P(0, 0, -0.22);
      lathe(out, 'stone', [lx, lz], [[29.2, 0.34, 0.34], [30.2, 0.12, 0.12], [30.7, 0.3, 0.3], [30.9, 0.4, 0.4], [31.05, 0.12, 0.12], [31.4, 0.05, 0.05]], 5, DARK);
    }
  }
}

/** The great drum with its ring of twenty-four columns, and the dome over it. */
function great(out, detail) {
  const c = [0, 0], n = pick(detail, 8, 12, 24, 24), R = Math.PI / n, L = Math.cos(R);
  const ring = (r, y) => [y, r / L, r / L];
  lathe(out, 'stucco', c, detail > 1 ? [ring(13.5, 21.5), ring(13, 25.5), ring(12.9, 29.7), ring(13.3, 29.9), ring(13.3, 30.3), ring(10.8, 30.32)] : [ring(13.2, 21.5), ring(13.1, 30.3), ring(10.8, 30.35)], n, WHITE, { rotation: R });
  if (detail > 1) lathe(out, 'stucco', c, [ring(10.8, 30.3), ring(10.8, 32.6), ring(11, 32.7), ring(11, 33), ring(10.8, 33.1), ring(10.8, 43.2)], n, WHITE, { rotation: R });
  else lathe(out, 'stucco', c, [ring(detail ? 11 : 12, 30.3), ring(detail ? 11 : 12, 43.2)], n, detail ? SHADE : WHITE, { rotation: R });
  lathe(out, 'stucco', c, detail > 1 ? [ring(10.8, 43.2), ring(12.75, 43.21), ring(12.75, 45), ring(13.2, 45.15), ring(14.2, 45.6), ring(14.2, 46), ring(13.1, 46.1), ring(13.1, 48.5)] : detail ? [ring(10.8, 43.2), ring(12.8, 43.25), ring(14, 45.8), ring(13.1, 46.1), ring(13.1, 48.5)] : [ring(11.8, 43.2), ring(14, 45.8), ring(13.1, 48.5)], n, WHITE, { rotation: R });
  dome(out, c, 13, 48.7, 16.5, 0.969, pick(detail, 10, 16, 28, 48), pick(detail, 3, 4, 7, 12), detail, 24);
  if (detail) stars(out, c, 13, 48.7, 16.5, pick(detail, 0, 5, 8, 10), pick(detail, 0, 12, 20, 24), pick(detail, 0, 0.8, 0.62, 0.55));
  lantern(out, c, 65, 2.4, 5.9, 80.3, detail);
  if (!detail) return;
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * TAU;
    column(out, 11.95 * Math.cos(a), 11.95 * Math.sin(a), 30.3, 43.2, 0.68, detail);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, at = (r) => facade([r * Math.sin(a), r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    const F = at(10.8);
    pane(out, 'glass', F, -1.05, 1.05, 33.6, 41.6, detail === 1 ? 0.35 : 0.1, PANE);
    if (detail < 2) continue;
    if (detail === 3) bars(out, F, 0, 33.6, 41.6, 1.05, 0.16, 4, 5);
    const G = at(13.1);
    strip(out, 'stucco', G, -1.7, 1.7, 46.4, 48.1, 0, 0.1, SHADE, true);
    if (detail === 3) {
      relief(out, G, 0, 47.4, 0.45, 0.5, 'stucco', PALE, 0.1, 0.4, 7);
      for (const s of [-1, 1]) relief(out, G, s * 1.02, 47.2, 0.66, 0.42, 'stucco', PALE, 0.1, 0.25, 6);
    }
  }
}

function build(out, detail) {
  body(out, detail);
  for (const arm of ARMS) lesser(out, spot(arm, 0, 22.4), detail);
  great(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['gilt', 'glass', 'stone', 'metal', 'stucco'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
