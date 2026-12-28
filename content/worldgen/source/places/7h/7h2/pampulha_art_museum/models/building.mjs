/**
 * The Pampulha Art Museum in Belo Horizonte (Oscar Niemeyer, 1942-1943, built as a casino): a travertine block whose left part is a
 * closed box on round columns and whose right part is a two-storey glass hall behind columns, with a free-form canopy before the
 * door; behind it, towards the lake, the drum of the former nightclub.
 *
 * Frame (footprint.json, heading 141.2 degrees): +Z faces the garden (north-east), the origin is the middle of the site; Y = 0 is
 * the levelled top of the knoll. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.85 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const OVER = ['glass'];

const TRAV = rgb('d3c8b2'),
  BAND = rgb('ccc0a9'),
  JOINT = rgb('ada18b'),
  WHITE = rgb('e6e5e0'),
  FRAME = rgb('dfe0dd'),
  GLASS = rgb('77858a'),
  HALL = rgb('66716f'),
  DIM = rgb('333a3d'),
  ROOF = rgb('a9a59b'),
  SOFFIT = rgb('d6d3ca'),
  FLOOR = rgb('a8a397'),
  SETTS = rgb('84817a'),
  TILE = rgb('8fa9bd'),
  LETTER = rgb('3a3a38');

const X0 = -22.5,
  X1 = 22.5,
  Z0 = -3.2,
  Z1 = 21.5; // the main block
const TOP = 8.7, // roof edge
  UNDER = 3.75, // underside of the box
  PART = -6.6, // where the closed box ends and the glass hall begins
  BASE = 0.3; // floor

/** The drum's outline as mapped, a smooth curve from the main block round and back. */
const DRUM = (() => {
  const p = [[-6.3, -3.2], [-5.4, -8.6], [-3.2, -13.4], [-2.4, -19.6], [-0.2, -24.6], [4.3, -27.4], [10.4, -26.7], [14, -23.4], [16, -17.6], [15.1, -11], [13.1, -5.6], [12, -3.2]];
  const at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  const out = [];
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 3; k++) {
    const t = k / 3,
      [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  return [...out, p[p.length - 1]];
})();
/** An open curve moved sideways by d (positive = outwards for the drum, which runs with its outside on the right). */
const shift = (line, d) =>
  line.map((q, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [q[0] - ((b[1] - a[1]) / n) * -d, q[1] + ((b[0] - a[0]) / n) * -d];
  });
const thin = (line, step) => line.filter((_, i) => i % step === 0 || i === line.length - 1);

/** A ribbon of wall along an open curve seen from its outside. */
function along(out, slot, line, y, Y, color) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i + 1], line[i]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
/** The level strip between two such curves: seen from above, or from below. */
function between(out, slot, inner, outer, y, color, up = true) {
  for (let i = 0; i + 1 < inner.length; i++) {
    const v = [inner[i], outer[i], outer[i + 1], inner[i + 1]].map(([x, z]) => [x, y, z]);
    if (up) quad4(out, slot, v[3], v[2], v[1], v[0], color);
    else quad4(out, slot, v[0], v[1], v[2], v[3], color);
  }
}
/** Glazing bars on a curved or straight wall face: n bays between u0 and u1, cross-bars at the given heights. */
function bars(out, F, u0, u1, y, Y, n, cross, detail, { d = 0.1, w = 0.09, color = FRAME } = {}) {
  for (const i of range(n + 1)) {
    const u = u0 + ((u1 - u0) * i) / n;
    rib(out, 'trim', F, u - w / 2, u + w / 2, y, Y, 0, d, color);
  }
  for (const c of cross) fbox(out, 'trim', F, u0, u1, c - 0.05, c + 0.05, 0, d - 0.03, color, { bottom: false });
}
const pole = (out, [x, z], r, y, Y, detail, color = TRAV, slot = 'stone') => tower(out, slot, [x, z], r, [4, 6, 8, 14][detail], y, Y, color, { top: false });

function drum(out, detail) {
  const line = detail === 3 ? DRUM : thin(DRUM, detail === 2 ? 2 : 3);
  const low = shift(line, -1.3),
    pane = shift(line, -0.25);
  const [a, b, c, e] = [3, 4.35, 7.75, 9.8];
  along(out, 'stone', low, -3.2, BASE + 0.05, BAND);
  along(out, 'trim', low, BASE, 1.25, WHITE);
  along(out, 'glass', low, 1.25, a, GLASS);
  between(out, 'trim', low, line, a, SOFFIT, false);
  along(out, 'stone', line, a, b, TRAV);
  between(out, 'stone', pane, line, b, BAND);
  along(out, 'glass', pane, b, c, GLASS);
  between(out, 'trim', pane, line, c, SOFFIT, false);
  along(out, 'stone', line, c, e, TRAV);
  // The roof behind a low parapet, and the wall standing over the roof of the main block.
  const lip = shift(line, -0.35);
  between(out, 'stone', lip, line, e, BAND);
  along(out, 'stone', [...lip].reverse(), e - 0.5, e, BAND);
  fan(out, 'trim', [...lip].reverse().map(([x, z]) => [x, e - 0.5, z]), ROOF);
  const F = wallFace([line[0][0], line[0][1]], [line[line.length - 1][0], line[line.length - 1][1]]);
  fbox(out, 'stone', F, 0, F.length, TOP - 0.6, e, -0.35, 0, TRAV);
  tower(out, 'stone', [6.2, -15.5], 1.7, detail < 2 ? 6 : 14, e - 0.5, e + 0.9, TRAV, { topSlot: 'trim', topColor: ROOF });
  if (!detail) return;
  const strut = (l, y, Y, step, r, cross) => {
    // Bars at every corner of the curve and between.
    for (let i = 0; i + 1 < l.length; i++) {
      const W = wallFace(l[i + 1], l[i]);
      const n = Math.max(1, Math.round(W.length / step));
      for (const k of range(n)) rib(out, 'trim', W, (W.length * k) / n - r, (W.length * k) / n + r, y, Y, 0, 0.12, FRAME);
      for (const h of cross) fbox(out, 'trim', W, -0.02, W.length + 0.02, h - 0.05, h + 0.05, 0, 0.09, FRAME, { bottom: false });
    }
  };
  if (detail === 1) return strut(pane, b, c, 9, 0.12, [b + 0.9]);
  strut(pane, b, c, detail === 3 ? 0.85 : 1.9, detail === 3 ? 0.035 : 0.06, detail === 3 ? [b + 0.85, c - 0.7] : [b + 0.85]);
  strut(low, BASE, a, detail === 3 ? 1.7 : 3.4, 0.05, [1.25]);
  // Joints of the travertine sheets.
  if (detail < 3) return;
  for (const [y, Y] of [[a, b], [c, e]]) for (let i = 0; i + 1 < line.length; i++) {
    const W = wallFace(line[i + 1], line[i]);
    for (const k of range(2)) flat(out, 'trim', W, W.length * (0.25 + 0.5 * k) - 0.025, W.length * (0.25 + 0.5 * k) + 0.025, y + 0.02, Y - 0.02, 0.05, JOINT);
  }
}

/** The closed box on its columns, open below, with the band of windows on its south-east face. */
function box(out, detail) {
  const S = facade([X0, Z1], [1, 0]), // garden front, u from the left corner
    L = facade([X0, Z0], [0, 1]), // south-east face, u from the lake side
    deep = Z1 - Z0,
    part = PART - X0;
  const [w0, w1] = [UNDER + 0.55, TOP - 0.85];
  // Front.
  flat(out, 'stone', S, 0, part, UNDER, TOP, 0, TRAV);
  // South-east face: sill, windows set back, head and end strips.
  flat(out, 'stone', L, 0, deep, UNDER, w0, 0, TRAV);
  flat(out, 'stone', L, 0, deep, w1, TOP, 0, TRAV);
  flat(out, 'stone', L, 0, 0.35, w0, w1, 0, TRAV);
  flat(out, 'stone', L, deep - 0.35, deep, w0, w1, 0, TRAV);
  flat(out, 'glass', L, 0.35, deep - 0.35, w0, w1, -0.3, GLASS);
  quad4(out, 'trim', L.P(0.35, w0, 0), L.P(deep - 0.35, w0, 0), L.P(deep - 0.35, w0, -0.3), L.P(0.35, w0, -0.3), SOFFIT);
  quad4(out, 'trim', L.P(deep - 0.35, w1, 0), L.P(0.35, w1, 0), L.P(0.35, w1, -0.3), L.P(deep - 0.35, w1, -0.3), SOFFIT);
  const back = (d) => ({ ...L, P: (u, y, e) => L.P(u, y, e + d) });
  if (detail === 1) bars(out, back(-0.3), 0.35, deep - 0.35, w0, w1, 5, [w1 - 0.95], detail, { w: 0.16, d: 0.14 });
  if (detail > 1) bars(out, back(-0.3), 0.35, deep - 0.35, w0, w1, detail === 3 ? 24 : 12, [w0 + 0.95, w1 - 0.95], detail);
  // Underside, seen from the garden below.
  quad4(out, 'trim', [X0, UNDER, Z0], [PART + 0.3, UNDER, Z0], [PART + 0.3, UNDER, Z1], [X0, UNDER, Z1], SOFFIT);
  // The glass room below it, its corner rounded.
  const line = [[PART + 0.3, 15.4], [-9.5, 16.6], [-12.4, 16.4], [-14.6, 15], [-15.8, 12.6], [-16, 9.6], [-16, Z0 + 0.3]];
  along(out, 'glass', [...line].reverse(), BASE, UNDER, HALL);
  for (let i = 0; i + 1 < line.length; i++) {
    const W = wallFace(line[i + 1], line[i]);
    if (detail) fbox(out, 'trim', W, 0, W.length, BASE, 1.15, 0, 0.12, detail === 3 ? WHITE : WHITE);
    if (detail > 1) for (const k of range(Math.max(1, Math.round(W.length / (detail === 3 ? 1.1 : 2.2))))) rib(out, 'trim', W, k * (detail === 3 ? 1.1 : 2.2), k * (detail === 3 ? 1.1 : 2.2) + 0.09, 1.1, UNDER, 0, 0.1, FRAME);
    // Blue and white tiles under the windows.
    if (detail === 3) for (const k of range(Math.floor(W.length / 0.62))) flat(out, 'trim', W, k * 0.62 + 0.14, k * 0.62 + 0.46, BASE + 0.18 + (k % 2) * 0.24, BASE + 0.42 + (k % 2) * 0.24, 0.18, TILE);
  }
  // Columns along the two open sides.
  if (detail) {
    for (const z of [20.4, 14.6, 8.8, 3, -2.2]) pole(out, [X0 + 1, z], 0.3, -3.2, UNDER, detail);
    for (const x of [-16.2, -11, -6.9]) pole(out, [x, 20.4], 0.3, BASE - 0.1, UNDER, detail);
  } else for (const z of [20.4, 8.8, -2.2]) pole(out, [X0 + 1, z], 0.35, -3.2, UNDER, 0);
  if (detail < 2) return;
  // Letters, low at the right.
  let u = 8.9;
  for (const n of [6, 2, 4]) {
    for (const k of range(n)) flat(out, 'trim', S, u + k * 0.46, u + k * 0.46 + 0.3, UNDER + 0.42, UNDER + 0.86, 0.06, LETTER);
    u += n * 0.46 + 0.35;
  }
  if (detail < 3) return;
  for (const u of range(8)) flat(out, 'trim', S, 1.95 * (u + 1) - 0.025, 1.95 * (u + 1) + 0.025, UNDER + 0.02, TOP - 0.02, 0.05, JOINT);
  for (const y of [UNDER + 1.65, UNDER + 3.3]) for (const k of range(8)) flat(out, 'trim', S, 1.95 * k + 0.05, 1.95 * (k + 1) - 0.05, y - 0.025, y + 0.025, 0.05, JOINT);
}

/** The two-storey glass hall behind its columns, under the thin edge of the roof. */
function hall(out, detail) {
  const back = 18.2,
    H = facade([PART, back], [1, 0]),
    len = X1 - 0.45 - PART,
    y1 = TOP - 0.55;
  flat(out, 'glass', H, 0, len, BASE, y1, 0, HALL);
  // Roof edge and its underside; the end wall.
  const S = facade([PART, Z1], [1, 0]);
  flat(out, 'stone', S, 0, len + 0.45, y1, TOP, 0, TRAV);
  quad4(out, 'trim', [PART, y1, back], [X1 - 0.45, y1, back], [X1 - 0.45, y1, Z1], [PART, y1, Z1], SOFFIT);
  const R = facade([X1, Z1], [0, -1]);
  flat(out, 'stone', R, 0, Z1 - Z0, -3.2, TOP, 0, TRAV);
  flat(out, 'stone', S, len, len + 0.45, BASE - 0.1, y1, 0, TRAV);
  quad4(out, 'stone', [X1 - 0.45, BASE, Z1], [X1 - 0.45, BASE, back], [X1 - 0.45, y1, back], [X1 - 0.45, y1, Z1], TRAV);
  // The side of the closed box towards the hall.
  quad4(out, 'stone', [PART, UNDER, Z1], [PART, UNDER, back], [PART, y1, back], [PART, y1, Z1], TRAV);
  for (const x of detail ? [-3.2, 4.6, 12.4, 20] : [0, 12]) pole(out, [x, 20.5], 0.36, BASE - 0.1, y1, detail);
  if (detail === 1) bars(out, H, 0, len, BASE, y1, 6, [UNDER], detail, { w: 0.18, d: 0.14 });
  if (detail > 1) {
    bars(out, H, 0, len, BASE, y1, detail === 3 ? 28 : 14, [2.75, UNDER + 0.4], detail, { d: 0.14 });
    // The gallery floor behind the glass.
    fbox(out, 'trim', H, 0, len, UNDER - 0.1, UNDER + 0.3, 0, 0.09, SOFFIT, { bottom: true });
    for (const u of [9.4, 10.9]) flat(out, 'glass', H, u, u + 1.4, BASE, 2.7, 0.16, DIM);
  }
  if (detail < 3) return;
  for (const k of range(5)) flat(out, 'trim', R, 4.1 * (k + 1) - 0.025, 4.1 * (k + 1) + 0.025, 0.3, TOP - 0.02, 0.05, JOINT);
  for (const y of [3.1, 5.9]) for (const k of range(6)) flat(out, 'trim', R, 4.1 * k + 0.05, 4.1 * (k + 1) - 0.05, y - 0.025, y + 0.025, 0.05, JOINT);
}

/** The side towards the lake: windows of the upper floor over a set-back glass wall. */
function rear(out, detail) {
  const N = facade([X1, Z0], [-1, 0]);
  const right = X1 - 12, // the drum joins from here
    left = X1 + 6.3;
  for (const [a, b] of [[0, right], [left, X1 - X0]]) {
    flat(out, 'stone', N, a, b, UNDER, UNDER + 0.6, 0, TRAV);
    flat(out, 'stone', N, a, b, TOP - 0.85, TOP, 0, TRAV);
    flat(out, 'glass', N, a, b, UNDER + 0.6, TOP - 0.85, -0.02, GLASS);
    if (detail) bars(out, N, a + 0.05, b - 0.05, UNDER + 0.6, TOP - 0.85, Math.round((b - a) / [0, 5, 2, 1.05][detail]), detail > 1 ? [UNDER + 1.5, TOP - 1.8] : [], detail, { w: detail === 1 ? 0.18 : 0.09 });
  }
  flat(out, 'stone', N, 0, right, -3.2, BASE + 0.9, 0, BAND);
  flat(out, 'glass', N, 0, right, BASE + 0.9, UNDER, 0, HALL);
  if (detail) bars(out, N, 0.05, right, BASE + 0.9, UNDER, detail === 1 ? 2 : detail === 2 ? 5 : 9, [], detail, { w: 0.1 });
  flat(out, 'glass', N, left, X1 + 16, BASE, UNDER, -0.3, HALL);
}

/** The free-form canopy over the drive, and the paving under it. */
function canopy(out, detail) {
  const p = [[11, 18.3], [11.6, 22.4], [11, 26.4], [7, 28.6], [1.4, 28.4], [-4, 30], [-9.4, 31.2], [-13.4, 29.6], [-13.6, 26.4], [-10, 24.6], [-4.4, 24.4], [-0.4, 23], [1.2, 20.6], [1.4, 18.3]];
  const smooth = detail < 2 ? p : p.flatMap((b, i) => {
    if (i === p.length - 1) return [b];
    const [a, c, d] = [p[Math.max(0, i - 1)], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    return range(detail).map((k) => { const t = k / detail; return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); });
  });
  extrude(out, 'trim', smooth, 3.25, 3.55, WHITE, { bottom: true });
  // Setts of the drive, kept clear of the levelled ground.
  extrude(out, 'trim', [[-15.5, Z1 + 0.05], [16.5, Z1 + 0.05], [16.5, 27], [12, 33.5], [-13, 34.5], [-18, 30]], -1.6, BASE - 0.02, SETTS);
  if (!detail) return;
  const post = (a, b, r) => limb(out, 'trim', a, b, r, r, detail === 3 ? 8 : 4, WHITE, 0);
  for (const [x, z] of [[-10.6, 27.8], [-5, 27.3]]) for (const s of [-1, 1]) post([x, BASE - 0.05, z], [x + s * 1.05, 3.28, z + s * 0.35], detail === 1 ? 0.1 : 0.06);
  post([8.8, BASE - 0.05, 25.8], [8.8, 3.28, 25.8], detail === 1 ? 0.12 : 0.07);
  post([1.6, BASE - 0.05, 26.2], [1.6, 3.28, 26.2], detail === 1 ? 0.12 : 0.07);
}

/** The outside stair from the passage between block and drum down to the lawn. */
function stair(out, detail) {
  if (!detail) return;
  const F = facade([-15.2, Z0 - 2.7], [1, 0]), // seen from the block; u runs towards the drum
    len = 9.6;
  const [y0, y1] = [BASE, 4.35];
  const s = (u) => y0 + ((y1 - y0) * u) / len;
  const v = (u, y, d) => F.P(u, y, d);
  // Two cheeks with the steps between them; d runs from the lake side (0) to the block (1.8).
  for (const [a, b] of [[0, 0.25], [1.55, 1.8]]) {
    quad4(out, 'stone', v(0, s(0) - 0.4, b), v(len, s(len) - 0.45, b), v(len, s(len) + 0.95, b), v(0, s(0) + 0.95, b), TRAV);
    quad4(out, 'stone', v(len, s(len) - 0.45, a), v(0, s(0) - 0.4, a), v(0, s(0) + 0.95, a), v(len, s(len) + 0.95, a), TRAV);
    quad4(out, 'stone', v(0, s(0) + 0.95, b), v(len, s(len) + 0.95, b), v(len, s(len) + 0.95, a), v(0, s(0) + 0.95, a), BAND);
    quad4(out, 'stone', v(0, s(0) - 0.4, a), v(0, s(0) - 0.4, b), v(0, s(0) + 0.95, b), v(0, s(0) + 0.95, a), TRAV);
  }
  quad4(out, 'trim', v(len, s(len) - 0.45, 0), v(len, s(len) - 0.45, 1.8), v(0, s(0) - 0.4, 1.8), v(0, s(0) - 0.4, 0), SOFFIT);
  const n = detail === 3 ? 22 : 1;
  if (n === 1) quad4(out, 'trim', v(0, y0, 1.55), v(len, y1 - 0.1, 1.55), v(len, y1 - 0.1, 0.25), v(0, y0, 0.25), FLOOR);
  else for (const i of range(n)) {
    const a = (len * i) / n,
      b = (len * (i + 1)) / n,
      Y = s(b) - 0.1,
      y = i ? s(a) - 0.1 : y0 - 0.1;
    quad4(out, 'trim', v(a, Y, 1.55), v(b, Y, 1.55), v(b, Y, 0.25), v(a, Y, 0.25), FLOOR);
    quad4(out, 'trim', v(a, y, 0.25), v(a, y, 1.55), v(a, Y, 1.55), v(a, Y, 0.25), BAND);
  }
}

function build(out, detail) {
  // The floor, its edge a low wall where the lawn falls away.
  extrude(out, 'stone', [[X0 + 0.2, Z0], [X1 - 0.02, Z0], [X1 - 0.02, Z1 - 0.02], [X0 + 0.2, Z1 - 0.02]], -3.2, BASE, BAND, { topSlot: 'trim', topColor: FLOOR });
  // Main roof behind a low parapet.
  const P = 0.35;
  quad4(out, 'trim', [X0 + P, TOP - 0.35, Z1 - P], [X1 - P, TOP - 0.35, Z1 - P], [X1 - P, TOP - 0.35, Z0 + P], [X0 + P, TOP - 0.35, Z0 + P], ROOF);
  const ring4 = (e) => [[X0 + e, Z0 + e], [X1 - e, Z0 + e], [X1 - e, Z1 - e], [X0 + e, Z1 - e]];
  const [o, n] = [ring4(0), ring4(P)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'stone', [n[i][0], TOP, n[i][1]], [n[j][0], TOP, n[j][1]], [o[j][0], TOP, o[j][1]], [o[i][0], TOP, o[i][1]], BAND);
    if (detail) quad4(out, 'stone', [n[i][0], TOP - 0.35, n[i][1]], [n[j][0], TOP - 0.35, n[j][1]], [n[j][0], TOP, n[j][1]], [n[i][0], TOP, n[i][1]], BAND);
  }
  drum(out, detail);
  box(out, detail);
  hall(out, detail);
  rear(out, detail);
  canopy(out, detail);
  stair(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

