/**
 * GUM, the Upper Trading Rows on Red Square in Moscow, Alexander Pomerantsev, 1890-1893, with the glass
 * roofs of Vladimir Shukhov: a block of 260 by 95 m around three glazed arcades that run its length, an
 * octagonal glass dome where the middle one crosses the entrance hall, and a stone front of 24 bays in
 * the manner of seventeenth-century Moscow between tent-roofed pavilions.
 *
 * Frame (footprint.json): +Z faces Red Square, +X runs southeast toward Saint Basil's; the origin lies
 * on the square's side of the middle arcade. Plan, piers and part heights are the mapped ones; storey
 * heights come from the photographs in reference-observations.json. Levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('d6c8a4'),
  PALE = rgb('e3d7b7'),
  SHADE = rgb('b6a785'),
  GRANITE = rgb('8a6a5c'),
  TILE = rgb('5f7265'),
  TILE_B = rgb('4c5d52'),
  ZINC = rgb('98a2a8'),
  DECK = rgb('6f6c68'),
  AWNING = rgb('7d2b38'),
  IRON = rgb('3c423f'),
  GLASS = rgb('4a5661'),
  VAULT = rgb('7f8380'),
  VAULT_B = rgb('727672'),
  DARK = rgb('2d2926');

const EAVE = 16.4;
const BODY = [[-131, 31.8], [-68.4, 31.8], [-68.4, 27.2], [46.4, 27.2], [46.4, 32.6], [109, 32.6], [125.6, -64], [-136, -64], [-138.8, -27], [-141.2, 8], [-141.4, 20], [-137.4, 25.9], [-131, 26]];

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
/** One bay of the trading rows: shop window, the great arch over three lights, two hooded windows. */
function bay(out, F, u, w, detail, y = 0, awning = true) {
  const r = Math.min(w * 0.44, 2.45);
  if (detail === 1) {
    archPane(out, 'glass', F, u, 5.4, r * 0.8, 8.3, r * 0.8, 2, 0.12, GLASS);
    pane(out, 'glass', F, u - 1.4, u + 1.4, 12, 13.9 + y, 0.12, GLASS);
    pane(out, awning ? 'roof' : 'glass', F, u - 1.5, u + 1.5, 1.2, 4, 0.12, awning ? AWNING : GLASS);
    return;
  }
  const n = pick(detail, 0, 0, 5, 10);
  // Shop window under its awning.
  pane(out, 'glass', F, u - 1.45, u + 1.45, 0.9, 3.5, 0.08, GLASS);
  if (awning) quad4(out, 'roof', F.P(u - 1.6, 3, 1.05), F.P(u + 1.6, 3, 1.05), F.P(u + 1.6, 4.2, 0.1), F.P(u - 1.6, 4.2, 0.1), AWNING);
  else archivolt(out, 'stone', F, u, 3.5, archPts(1.45, 0.6, 5), archPts(1.75, 0.9, 5), 0.2, undefined, PALE);
  if (detail === 3 && awning)
    for (const s of [-1, 1]) {
      const p = [F.P(u + s * 1.6, 3, 0.1), F.P(u + s * 1.6, 3, 1.05), F.P(u + s * 1.6, 4.2, 0.1)];
      tri(out, 'roof', ...(s > 0 ? p.reverse() : p), AWNING);
    }
  // The arch and its three lights.
  archivolt(out, 'stone', F, u, 8.35, archPts(r * 0.8, r * 0.8, n), archPts(r, r, n), detail === 3 ? 0.42 : 0.25, detail === 3 ? 0.03 : undefined, PALE, detail === 3);
  if (detail === 3) {
    archivolt(out, 'stone', F, u, 8.35, archPts(r * 0.6, r * 0.6, 8), archPts(r * 0.8, r * 0.8, 8), 0.16, undefined, SHADE);
    archPane(out, 'stone', F, u, 8.35, r * 0.6, 8.35, r * 0.6, 8, 0.1, STONE);
    for (const s of [-1, 0, 1]) archPane(out, 'glass', F, u + s * r * 0.53, 5.3, r * 0.235, 8.1 + (s ? 0 : 0.45), r * 0.235, 4, 0.2, GLASS);
    for (const s of [-1.55, -0.52, 0.52, 1.55]) fbox(out, 'stone', F, u + s * r * 0.51 - 0.09, u + s * r * 0.51 + 0.09, 5.3, 8.2, 0.05, 0.36, PALE);
  } else {
    archPane(out, 'glass', F, u, 5.3, r * 0.78, 8.35, r * 0.5, 4, 0.1, GLASS);
    for (const s of [-1, 1]) pane(out, 'stone', F, u + s * r * 0.27 - 0.1, u + s * r * 0.27 + 0.1, 5.3, 9.2, 0.16, PALE);
  }
  // Two windows with pointed hoods.
  const x = Math.min(1.15, w * 0.21), top = 13.75 + y;
  for (const s of [-1, 1]) {
    archPane(out, 'glass', F, u + s * x, 11.95, 0.45, top - 0.4, 0.4, pick(detail, 0, 0, 2, 4), 0.08, GLASS);
    const h = [[-0.85, top + 0.2], [0.85, top + 0.2], [0, top + 1.35]].map(([a, b]) => [u + s * x + a, b]);
    if (detail === 2) tri(out, 'stone', ...h.map(([a, b]) => F.P(a, b, 0.22)), PALE);
    else {
      for (const k of [-0.62, 0.62]) fbox(out, 'stone', F, u + s * x + k - 0.13, u + s * x + k + 0.13, 11.75, top + 0.2, 0, 0.26, PALE);
      tri(out, 'stone', ...h.map(([a, b]) => F.P(a, b, 0.34)), PALE);
      quad4(out, 'stone', F.P(...h[1], 0.34), F.P(...h[1], 0), F.P(...h[2], 0), F.P(...h[2], 0.34), PALE);
      quad4(out, 'stone', F.P(...h[2], 0.34), F.P(...h[2], 0), F.P(...h[0], 0), F.P(...h[0], 0.34), PALE);
      quad4(out, 'stone', F.P(...h[0], 0), F.P(...h[1], 0), F.P(...h[1], 0.34), F.P(...h[0], 0.34), PALE);
    }
  }
}

/** Courses that run the length of a wall: plinth, two strings, the frieze and its cornice. */
function courses(out, F, a, b, top, detail, ends = 0.3) {
  if (detail === 0) {
    fbox(out, 'stone', F, a, b, top - 1.1, top + 0.1, -1, 0.5, PALE, { bottom: true });
    return;
  }
  fbox(out, 'stone', F, a, b, -1.2, 0.9, -0.5, 0.22, GRANITE);
  fbox(out, 'stone', F, a - ends, b + ends, top - 0.55, top + 0.15, -1, 0.7, PALE, { bottom: true });
  if (detail === 1) {
    pane(out, 'stone', F, a, b, 4.5, 5.1, 0.12, PALE);
    pane(out, 'stone', F, a, b, 10.95, 11.5, 0.12, PALE);
    return;
  }
  fbox(out, 'stone', F, a, b, 4.5, 5.05, -0.5, 0.3, PALE, { bottom: true });
  fbox(out, 'stone', F, a, b, 10.95, 11.45, -0.5, 0.36, PALE, { bottom: true });
  fbox(out, 'stone', F, a, b, top - 1.35, top - 1.1, -0.5, 0.28, PALE, { bottom: true });
  if (detail === 3) {
    const n = Math.round((b - a) / 1.4);
    for (let i = 0; i < n; i++) {
      const u = a + ((i + 0.5) * (b - a)) / n;
      pane(out, 'stone', F, u - 0.4, u + 0.4, top - 1.02, top - 0.62, 0.08, SHADE);
    }
  }
}

function piers(out, F, us, y1, detail, d = 0.42) {
  if (detail < 2) return;
  for (const u of us) {
    if (detail === 2) strip(out, 'stone', F, u - 0.55, u + 0.55, 0.9, y1, 0, d, PALE);
    else {
      fbox(out, 'stone', F, u - 0.55, u + 0.55, 0, 4.55, 0, d, STONE);
      for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 0.34 - 0.2, u + s * 0.34 + 0.2, 5, 8.1, 0, d, PALE);
      fbox(out, 'stone', F, u - 0.65, u + 0.65, 8.1, 8.6, 0, d + 0.12, PALE, { bottom: true });
      pane(out, 'stone', F, u - 0.3, u + 0.3, 9.2, 9.9, 0.1, SHADE);
      for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 0.3 - 0.17, u + s * 0.3 + 0.17, 11.4, y1, 0, d - 0.1, PALE);
    }
  }
}

/** A run of n equal bays from u = a to b on the plane of F. */
function wing(out, F, a, b, n, detail, { top = EAVE, y = 0, inner = true, awning = true } = {}) {
  const w = (b - a) / n;
  courses(out, F, a, b, top, detail);
  if (detail === 0) {
    pane(out, 'glass', F, a + 0.8, b - 0.8, 5.6, 9.8, 0.16, rgb('8b8575'));
    pane(out, 'glass', F, a + 0.8, b - 0.8, 12, 13.8, 0.16, rgb('98917f'));
    return;
  }
  for (let i = 0; i < n; i++) bay(out, F, a + (i + 0.5) * w, w, detail, y, awning);
  piers(out, F, Array.from({ length: n + 1 }, (_, i) => a + i * w).slice(inner ? 1 : 0, inner ? -1 : undefined), top - 1.2, detail);
}

/** The deep arched entrance of a pavilion with its splayed orders. */
function portal(out, F, u, hw, spring, detail, d = 0) {
  if (detail < 2) return archPane(out, 'glass', F, u, 0.2, hw, spring, hw, 4, d + 0.13, DARK);
  const n = pick(detail, 0, 0, 6, 12);
  const orders = pick(detail, 0, 0, 1, 3);
  for (let i = 0; i < orders; i++) {
    const r1 = hw * 1.42 - (i * hw * 0.42) / orders, r0 = hw * 1.42 - ((i + 1) * hw * 0.42) / orders;
    const dd = d + 0.62 - i * 0.18;
    archivolt(out, 'stone', F, u, spring, archPts(r0, r0, n), archPts(r1, r1, n), dd, i ? undefined : d, i % 2 ? SHADE : PALE, false);
    if (detail === 3) {
      const a = archPts(r0, r0, n);
      for (let k = 0; k < n; k++) quad4(out, 'stone', F.P(u + a[k][0], spring + a[k][1], dd - 0.18), F.P(u + a[k + 1][0], spring + a[k + 1][1], dd - 0.18), F.P(u + a[k + 1][0], spring + a[k + 1][1], dd), F.P(u + a[k][0], spring + a[k][1], dd), STONE);
    }
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [u - r1, u - r0] : [u + r0, u + r1];
      strip(out, 'stone', F, a, b, 0, spring, dd - 0.18 - (i ? 0 : 0.44), dd, i % 2 ? SHADE : PALE);
    }
  }
  archPane(out, 'glass', F, u, 0.1, hw, spring, hw, n, d + 0.08, DARK);
  if (detail === 3) {
    for (const s of [-0.5, 0, 0.5]) fbox(out, 'stone', F, u + s * hw - 0.07, u + s * hw + 0.07, 0.1, spring, d + 0.08, d + 0.2, GRANITE);
    fbox(out, 'stone', F, u - hw, u + hw, spring - 0.12, spring + 0.12, d + 0.08, d + 0.22, GRANITE);
  }
}

/** A window under an ogee kokoshnik on two little columns. */
function fancy(out, F, u, y0, y1, hw, detail, d = 0) {
  if (detail === 1) return pane(out, 'glass', F, u - hw, u + hw, y0, y1, d + 0.12, GLASS);
  archPane(out, 'glass', F, u, y0, hw, y1 - hw * 0.8, hw * 0.8, pick(detail, 0, 0, 2, 6), d + 0.08, GLASS);
  const n = detail === 3 ? 8 : 4, r = hw * 1.75;
  if (detail === 3) {
    archivolt(out, 'stone', F, u, y1, archPts(r * 0.62, r * 0.55, n, 0.5), archPts(r, r * 1.05, n, 0.6), d + 0.36, d, PALE);
    for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * hw * 1.35 - 0.14, u + s * hw * 1.35 + 0.14, y0 - 0.3, y1, d, d + 0.32, PALE);
    fbox(out, 'stone', F, u - hw * 1.7, u + hw * 1.7, y0 - 0.45, y0 - 0.2, d, d + 0.36, PALE, { bottom: true });
  } else archPane(out, 'stone', F, u, y1 + 0.15, r, y1 + 0.15, r, n, d + 0.2, PALE, 0.6);
}

/** Dormer on a slope: a small house with a pointed roof. */
function dormer(out, F, u, y, d, w, h, detail) {
  const back = -2.2;
  if (detail < 2) return;
  fbox(out, 'roof', F, u - w / 2, u + w / 2, y, y + h, d + back, d, TILE_B);
  pane(out, 'glass', F, u - w * 0.3, u + w * 0.3, y + 0.25, y + h - 0.15, d + 0.07, DARK);
  const p = (a, b, k) => F.P(u + a * w * 0.72, y + b, d + k);
  tri(out, 'roof', p(-1, h, 0.25), p(1, h, 0.25), p(0, h + w * 0.95, 0.25), TILE_B);
  quad4(out, 'roof', p(1, h, 0.25), p(1, h, back), p(0, h + w * 0.95, back), p(0, h + w * 0.95, 0.25), TILE);
  quad4(out, 'roof', p(0, h + w * 0.95, 0.25), p(0, h + w * 0.95, back), p(-1, h, back), p(-1, h, 0.25), TILE);
  if (detail === 3) quad4(out, 'roof', p(-1, h, back), p(1, h, back), p(1, h, 0.25), p(-1, h, 0.25), TILE_B);
}

/** Wrought-iron cresting round a roof platform, with a pinnacle at each corner. */
function crest(out, [x0, z0, x1, z1], y, h, detail) {
  if (detail < 2) return;
  const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [c[i], c[(i + 1) % 4]];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (detail === 3) {
      for (const k of [0.45, 1]) beam(out, 'roof', [a[0], y + h * k, a[1]], [b[0], y + h * k, b[1]], 0.12, 0.12, IRON);
      const m = Math.max(2, Math.round(n / 0.9));
      for (let j = 0; j < m; j++) beam(out, 'roof', [lerp(a[0], b[0], j / m), y, lerp(a[1], b[1], j / m)], [lerp(a[0], b[0], (j + 0.5) / m), y + h, lerp(a[1], b[1], (j + 0.5) / m)], 0.09, 0.09, IRON);
    } else beam(out, 'roof', [a[0], y + h * 0.7, a[1]], [b[0], y + h * 0.7, b[1]], 0.16, h * 0.3, IRON);
    lathe(out, 'roof', a, [[y - 0.1, 0.16, 0.16], [y + h, 0.12, 0.12], [y + h * 2.3, 0, 0]], detail === 3 ? 6 : 3, IRON);
  }
}

/** One of the two side pavilions on the square: the portal between two narrow bays under a tent roof. */
function sidePavilion(out, c, z, detail) {
  const F = facade([c, z], [1, 0]);
  const w = 9.35, H = 18.9;
  abox(out, 'stone', [c - w, -1.2, z - 12.6], [c + w, H, z], STONE, { bottom: false });
  abox(out, 'stone', [c - 5.2, -1.2, z - 11], [c + 5.2, H + 1.2, z + 0.55], STONE, { bottom: false });
  hip(out, 'roof', [c - 7.6, z - 12, c + 7.6, z - 0.2], [c - 2.6, z - 8, c + 2.6, z - 3.4], H + 0.1, 28, TILE);
  abox(out, 'roof', [c - 2.9, 27.9, z - 8.3], [c + 2.9, 28.5, z - 3.1], TILE_B);
  crest(out, [c - 2.6, z - 8, c + 2.6, z - 3.4], 28.5, 1.4, detail);
  if (detail === 0) {
    fbox(out, 'stone', F, -w - 0.4, w + 0.4, H - 1.2, H + 0.1, -13, 0.4, PALE, { bottom: true });
    pane(out, 'glass', F, -2, 2, 0, 7, 0.7, DARK);
    pane(out, 'glass', F, -3.3, 3.3, 11, 14.4, 0.7, GLASS);
    return;
  }
  const sides = [F, facade([c - w, z - 6.3], [0, 1]), facade([c + w, z - 6.3], [0, -1])];
  for (const [i, S] of sides.entries()) {
    const half = i ? 6.3 : w;
    fbox(out, 'stone', S, -half - 0.5, half + 0.5, H - 0.6, H + 0.1, -1, 0.7, PALE, { bottom: true });
    if (detail > 1) {
      fbox(out, 'stone', S, -half, half, H - 1.6, H - 1.3, -0.5, 0.3, PALE, { bottom: true });
      fbox(out, 'stone', S, -half, half, 10.9, 11.3, -0.5, 0.3, PALE, { bottom: true });
    }
  }
  fbox(out, 'stone', F, -5.6, 5.6, H + 0.6, H + 1.3, -11.5, 1.15, PALE, { bottom: true });
  const M = facade([c, z + 0.55], [1, 0]);
  portal(out, M, 0, 2.05, 4.9, detail);
  for (const u of [-2.1, 0, 2.1]) fancy(out, M, u, 11.3, 14.5, 0.62, detail);
  const small = pick(detail, 0, 1, 5, 9);
  for (let i = 0; i < small; i++) {
    const u = small === 1 ? 0 : -3.4 + (6.8 * i) / (small - 1);
    pane(out, 'glass', M, u - (small === 1 ? 3.4 : 0.26), u + (small === 1 ? 3.4 : 0.26), 16.4, 17.6, 0.12, GLASS);
  }
  for (const s of [-1, 1]) {
    fancy(out, F, s * 7.3, 11.6, 14.4, 0.62, detail);
    fancy(out, F, s * 7.3, 5.6, 7.7, 0.5, detail);
    if (detail > 1) for (const k of [5.75, 8.9]) strip(out, 'stone', F, s * k - 0.36, s * k + 0.36, 0.9, H - 1.6, 0, 0.36, PALE);
    if (detail > 1) strip(out, 'stone', M, s * 4.75 - 0.4, s * 4.75 + 0.4, 0.9, H, 0, 0.36, PALE);
    const S = sides[s < 0 ? 1 : 2];
    for (const u of [2.4 * s]) fancy(out, S, u, 11.6, 14.4, 0.62, detail);
  }
  if (detail > 1) {
    fbox(out, 'stone', M, -5.2, 5.2, 9.6, 10.1, -0.4, 0.34, PALE, { bottom: true });
    fbox(out, 'stone', F, -w, w, -1.2, 0.9, -0.5, 0.2, GRANITE);
    fbox(out, 'stone', M, -5.2, -2.95, -1.2, 0.9, -0.5, 0.2, GRANITE);
    fbox(out, 'stone', M, 2.95, 5.2, -1.2, 0.9, -0.5, 0.2, GRANITE);
  }
  for (const u of [-1.5, 1.5]) dormer(out, M, u, 20.6, -2.2, 1.35, 1.7, detail);
  for (const S of sides.slice(1)) dormer(out, S, 0, 20.6, -3.3, 1.35, 1.7, detail);
}

/** The middle of the front: the great portal, two arcaded storeys and the twin tent towers. */
function centre(out, detail) {
  const c = -10.5, z = 28.6;
  const F = facade([c, z], [1, 0]);
  const flank = facade([c, 27.9], [1, 0]);
  abox(out, 'stone', [c - 18.7, -1.2, 17.6], [c + 18.7, 19, 27.9], STONE, { bottom: false });
  abox(out, 'stone', [c - 10.6, -1.2, 16], [c + 10.6, 24, z], STONE, { bottom: false });
  hip(out, 'roof', [c - 13.4, 15.5, c + 13.4, 28], [c - 7, 20.5, c + 7, 25], 23.6, 28.4, TILE);
  if (detail === 0) {
    fbox(out, 'stone', F, -11, 11, 22.6, 24.1, -12.6, 0.5, PALE, { bottom: true });
    archPane(out, 'glass', F, 0, 0, 2.5, 5.6, 2.5, 4, 0.16, DARK);
    pane(out, 'glass', F, -5, 5, 10.4, 14, 0.16, GLASS);
    pane(out, 'glass', F, -6, 6, 18, 20.6, 0.16, SHADE);
  }
  for (const s of [-1, 1]) {
    // Tent tower: a steep green pyramid, a little arcaded lantern, a spire.
    const x = c + s * 7.1, zz = z - 3.6;
    hip(out, 'roof', [x - 3.5, zz - 3.5, x + 3.5, zz + 3.5], [x - 1.45, zz - 1.45, x + 1.45, zz + 1.45], 24.1, 31.4, TILE);
    abox(out, 'roof', [x - 1.35, 31.3, zz - 1.35], [x + 1.35, 34, zz + 1.35], TILE_B);
    hip(out, 'roof', [x - 1.75, zz - 1.75, x + 1.75, zz + 1.75], [x, zz, x, zz], 34, 39.2, TILE);
    lathe(out, 'roof', [x, zz], [[38.6, 0.16, 0.16], [42, 0.05, 0.05]], detail > 1 ? 6 : 3, IRON);
    // The gabled side bays.
    const g = s < 0 ? [c - 18.7, c - 10.6] : [c + 10.6, c + 18.7];
    const m = (g[0] + g[1]) / 2;
    hip(out, 'roof', [g[0] - 0.3, 17.6, g[1] + 0.3, 28.4], [s < 0 ? g[0] + 4 : g[0], 21, s < 0 ? g[1] : g[1] - 4, 25], 19, 22.6, TILE);
    if (detail === 0) continue;
    abox(out, 'roof', [x - 1.8, 33.7, zz - 1.8], [x + 1.8, 34.1, zz + 1.8], TILE_B);
    abox(out, 'roof', [x - 1.75, 31.2, zz - 1.75], [x + 1.75, 31.7, zz + 1.75], TILE_B);
    if (detail > 1) {
      for (const [q, S] of [facade([x, zz + 1.35], [1, 0]), facade([x + 1.35, zz], [0, -1]), facade([x, zz - 1.35], [-1, 0]), facade([x - 1.35, zz], [0, 1])].entries()) {
        for (const k of detail === 3 ? [-0.75, 0, 0.75] : [0]) archPane(out, 'glass', S, k, 31.9, detail === 3 ? 0.24 : 0.8, 33, 0.24, 2, 0.06, DARK);
        const D = facade([S.P(0, 0, 0)[0], S.P(0, 0, 0)[2]], S.along);
        if (q !== 2) dormer(out, D, 0, 25.6, 1.75, 1.15, 1.5, detail);
      }
      if (detail === 3) lathe(out, 'roof', [x, zz], [[39.1, 0.05, 0.05], [39.45, 0.34, 0.34], [39.8, 0.05, 0.05]], 8, IRON);
    }
    const A = facade([m, 27.9], [1, 0]);
    // Double windows in two storeys, a small gable over them.
    for (const u of [-1.9, 1.9]) {
      for (const [y0, y1] of [[5.4, 8.8], [11.7, 15]]) {
        if (detail === 1) { pane(out, 'glass', A, u - 1, u + 1, y0, y1, 0.12, GLASS); continue; }
        for (const k of [-0.62, 0.62]) archPane(out, 'glass', A, u + k, y0, 0.45, y1 - 0.45, 0.45, detail === 3 ? 6 : 2, 0.08, GLASS);
        archivolt(out, 'stone', A, u, y1 - 0.3, archPts(1.25, 1.25, detail === 3 ? 8 : 4), archPts(1.6, 1.6, detail === 3 ? 8 : 4), 0.3, detail === 3 ? 0 : undefined, PALE);
        if (detail === 3) fbox(out, 'stone', A, u - 0.12, u + 0.12, y0 - 0.2, y1 - 0.3, 0, 0.26, PALE);
      }
      if (detail > 1) {
        pane(out, 'glass', A, u - 1.3, u + 1.3, 0.9, 3.5, 0.08, GLASS);
        quad4(out, 'roof', A.P(u - 1.4, 3, 1.05), A.P(u + 1.4, 3, 1.05), A.P(u + 1.4, 4.2, 0.1), A.P(u - 1.4, 4.2, 0.1), AWNING);
      }
    }
    const gab = [[m - 2.4, 19.1], [m + 2.4, 19.1], [m, 21.6]];
    const G = (p, d) => [p[0], p[1], 27.9 + d];
    tri(out, 'stone', G(gab[0], 0.5), G(gab[1], 0.5), G(gab[2], 0.5), PALE);
    quad4(out, 'roof', G(gab[1], 0.5), G(gab[1], -3), G(gab[2], -3), G(gab[2], 0.5), TILE);
    quad4(out, 'roof', G(gab[2], 0.5), G(gab[2], -3), G(gab[0], -3), G(gab[0], 0.5), TILE);
    if (detail > 1) for (const u of [-4, 0, 4]) strip(out, 'stone', A, u - 0.35, u + 0.35, 0.9, 17.4, 0, 0.32, PALE);
    fbox(out, 'stone', A, -4.4, 4.4, 18, 19.1, -10.6, 0.6, PALE, { bottom: true });
    if (detail > 1) {
      fbox(out, 'stone', A, -4.05, 4.05, 10.3, 10.8, -0.5, 0.32, PALE, { bottom: true });
      fbox(out, 'stone', A, -4.05, 4.05, 4.5, 5, -0.5, 0.32, PALE, { bottom: true });
      fbox(out, 'stone', A, -4.05, 4.05, -1.2, 0.9, -0.5, 0.2, GRANITE);
      const E = facade([c + s * 18.7, 24.6], [0, -s]);
      fancy(out, E, 0, 11.7, 14.6, 0.62, detail);
    }
  }
  if (detail === 0) return;
  fbox(out, 'stone', F, -11.1, 11.1, 23.2, 24.1, -12.8, 0.7, PALE, { bottom: true });
  portal(out, F, 0, 2.5, 5.6, detail);
  // The arcade over the portal, five pairs of lights, and the blind gallery above it.
  const n = pick(detail, 0, 5, 5, 10);
  for (let i = 0; i < n; i++) {
    const u = -4.6 + (9.2 * (i + 0.5)) / n;
    const hw = (9.2 / n) * (detail === 3 ? 0.36 : 0.33);
    archPane(out, 'glass', F, u, 10.6, hw, 13.4, hw, pick(detail, 0, 2, 3, 5), detail === 1 ? 0.14 : 0.08, GLASS);
    if (detail === 3) fbox(out, 'stone', F, u + 0.46 - 0.11, u + 0.46 + 0.11, 10.4, 13.4, 0, 0.3, PALE);
    if (detail > 1) archivolt(out, 'stone', F, u, 13.4, archPts(hw, hw, detail === 3 ? 5 : 3), archPts(hw * 1.36, hw * 1.36, detail === 3 ? 5 : 3), 0.24, undefined, PALE);
  }
  const g = pick(detail, 0, 1, 7, 13);
  for (let i = 0; i < g; i++) {
    const w = 13.6 / g, u = -6.8 + w * (i + 0.5);
    archPane(out, 'stone', F, u, 18.3, w * 0.36, 20, detail === 1 ? 0.4 : w * 0.36, pick(detail, 0, 2, 3, 6), 0.14, SHADE);
    if (detail === 3) fbox(out, 'stone', F, u - w / 2 - 0.1, u - w / 2 + 0.1, 18, 20.4, 0, 0.32, PALE);
  }
  for (const s of [-1, 1]) {
    fancy(out, F, s * 7.3, 11.4, 14.6, 0.6, detail);
    fancy(out, F, s * 7.3, 5.8, 7.8, 0.5, detail);
    if (detail > 1) for (const k of [5.35, 9.1]) strip(out, 'stone', F, s * k - 0.4, s * k + 0.4, 0.9, 21.3, 0, 0.36, PALE);
    if (detail > 1) for (const S of [facade([c + s * 10.6, 22.3], [0, -s])]) for (const u of [-3, 0, 3]) pane(out, 'stone', S, u - 0.9, u + 0.9, 20, 21.6, 0.12, SHADE);
  }
  if (detail > 1) {
    for (const [y0, y1, d] of [[9.4, 9.9, 0.34], [17.2, 17.8, 0.42], [21.3, 21.8, 0.42]]) fbox(out, 'stone', F, -10.6, 10.6, y0, y1, -0.5, d, PALE, { bottom: true });
    fancy(out, F, 0, 8.6, 9.3, 0.3, 2, 0.1);
    fbox(out, 'stone', F, -10.6, -3.6, -1.2, 0.9, -0.5, 0.2, GRANITE);
    fbox(out, 'stone', F, 3.6, 10.6, -1.2, 0.9, -0.5, 0.2, GRANITE);
    const k = detail === 3 ? 14 : 0;
    for (let i = 0; i < k; i++) pane(out, 'stone', F, -10 + i * 1.5, -9.2 + i * 1.5, 22.2, 22.9, 0.1, SHADE);
    // The iron crest with the store's name along the ridge.
    crest(out, [c - 6.8, 20.8, c + 6.8, 24.7], 28.4, 1.7, detail);
    dormer(out, F, -1.6, 24.4, -1.2, 1.2, 1.5, detail);
    dormer(out, F, 1.6, 24.4, -1.2, 1.2, 1.5, detail);
  }
}

/** Corner pavilion: three bays, a taller cornice, a low hipped roof. */
function cornerPavilion(out, ring, F, length, detail) {
  extrude(out, 'stone', ring, -1.2, 18.9, STONE);
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  hip(out, 'roof', [Math.min(...xs) + 0.4, Math.min(...zs) + 0.2, Math.max(...xs) - 0.9, Math.max(...zs) - 0.2], [Math.min(...xs) + 6, Math.min(...zs) + 5.8, Math.max(...xs) - 6.5, Math.max(...zs) - 5.8], 18.9, 22, ZINC);
  wing(out, F, 0, length, 3, detail, { top: 18.9, y: 1.1 });
  if (detail > 1) for (const u of [0.55, length - 0.55]) piers(out, F, [u], 17.6, detail);
}

/** Glazed barrel vault of an arcade, ribbed across. */
function vault(out, x0, x1, z0, z1, detail) {
  const n = pick(detail, 4, 6, 8, 12), h = 5.1, c = (z0 + z1) / 2, r = (z1 - z0) / 2;
  const at = (i, k = 0) => [c + Math.cos((i / n) * Math.PI) * (r + k), EAVE + 0.4 + Math.sin((i / n) * Math.PI) * (h + k)];
  const cells = pick(detail, 1, 1, Math.round((x1 - x0) / 12), Math.round((x1 - x0) / 6));
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < n; i++) {
      const [a, y] = at(i), [b, Y] = at(i + 1), X = lerp(x0, x1, j / cells), W = lerp(x0, x1, (j + 1) / cells);
      quad4(out, 'glass', [X, y, a], [W, y, a], [W, Y, b], [X, Y, b], (i + j) % 2 && detail > 1 ? VAULT_B : VAULT);
    }
  for (const [x, s] of [[x0, -1], [x1, 1]])
    for (let i = 0; i < n; i++) {
      const [a, y] = at(i), [b, Y] = at(i + 1), m = [x, EAVE + 0.4, c];
      if (i > 0 || detail) if (Math.abs(y - EAVE - 0.4) > 1e-3 || Math.abs(Y - EAVE - 0.4) > 1e-3) tri(out, 'glass', ...(s > 0 ? [m, [x, y, a], [x, Y, b]] : [m, [x, Y, b], [x, y, a]]), VAULT_B);
    }
  if (detail > 1) {
    const ribs = detail === 3 ? cells * 1 : cells;
    for (let j = 0; j <= ribs; j++) {
      const X = lerp(x0, x1, j / ribs);
      for (let i = 0; i < n; i++) {
        const [a, y] = at(i, 0.12), [b, Y] = at(i + 1, 0.12);
        quad4(out, 'roof', [X - 0.13, y, a], [X + 0.13, y, a], [X + 0.13, Y, b], [X - 0.13, Y, b], IRON);
      }
    }
    if (detail === 3)
      for (const i of [3, 6, 9]) {
        const [a, y] = at(i, 0.14);
        beam(out, 'roof', [x0, y, a], [x1, y, a], 0.16, 0.12, IRON);
      }
  }
  abox(out, 'stone', [x0 - 0.3, EAVE - 0.2, z0 - 0.4], [x1 + 0.3, EAVE + 0.45, z1 + 0.4], DECK, { bottom: false });
}

function roofs(out, detail) {
  extrude(out, 'stone', BODY, EAVE - 0.3, EAVE + 0.05, DECK);
  vault(out, -130.2, -20.5, -25.6, -12.4, detail);
  vault(out, 0, 107.8, -25.6, -12.3, detail);
  vault(out, -130.2, -18.8, -4, 11.6, detail);
  vault(out, -2, 103, -3.8, 12.5, detail);
  vault(out, -130.2, 113.5, -49.8, -34.4, detail);
  // The dome over the crossing and the green hall roof between it and the front.
  const o = [-10.5, -18.8];
  const n = 8;
  const rot = Math.PI / 8;
  lathe(out, 'stone', o, [[EAVE - 0.4, 9.9, 9.9], [EAVE + 2.6, 9.9, 9.9]], n, STONE, { rotation: rot, capTop: false });
  const rings = pick(detail, 3, 4, 5, 6);
  const prof = Array.from({ length: rings + 1 }, (_, i) => {
    const t = (i / rings) * 0.94;
    return [EAVE + 2.6 + 6.2 * Math.sin((t * Math.PI) / 2), 9.7 * Math.cos((t * Math.PI) / 2)];
  });
  for (let i = 0; i < rings; i++) lathe(out, 'glass', o, [[prof[i][0], prof[i][1], prof[i][1]], [prof[i + 1][0], prof[i + 1][1], prof[i + 1][1]]], n * (detail === 3 ? 2 : 1), i % 2 ? VAULT : VAULT_B, { rotation: rot, capTop: i === rings - 1 });
  if (detail > 1)
    for (let k = 0; k < n; k++) {
      const a = rot + (k / n) * TAU;
      for (let i = 0; i < rings; i++) beam(out, 'roof', [o[0] + (prof[i][1] + 0.1) * Math.cos(a), prof[i][0] + 0.05, o[1] + (prof[i][1] + 0.1) * Math.sin(a)], [o[0] + (prof[i + 1][1] + 0.1) * Math.cos(a), prof[i + 1][0] + 0.05, o[1] + (prof[i + 1][1] + 0.1) * Math.sin(a)], 0.26, 0.2, IRON);
    }
  abox(out, 'stone', [-18.2, EAVE - 0.4, -9.4], [-2.6, 21, 17], STONE, { bottom: false });
  hip(out, 'roof', [-18.6, -9.8, -2.2, 17.5], [-10.4, -6, -10.4, 17.5], 21, 25.2, TILE);
  // The metal attic over the lane behind, with its row of small windows.
  const B = facade([125, -62.6], [-1, 0]);
  for (const [a, b] of [[2, 60.6], [80, 124.6], [149, 192.6], [212, 259]]) {
    quad4(out, 'roof', B.P(a, EAVE, 0), B.P(b, EAVE, 0), B.P(b, EAVE + 2.6, -1.2), B.P(a, EAVE + 2.6, -1.2), ZINC);
    quad4(out, 'roof', B.P(a, EAVE + 2.6, -1.2), B.P(b, EAVE + 2.6, -1.2), B.P(b, EAVE, -11.4), B.P(a, EAVE, -11.4), DECK);
    tri(out, 'roof', B.P(a, EAVE, -11.4), B.P(a, EAVE, 0), B.P(a, EAVE + 2.6, -1.2), ZINC);
    tri(out, 'roof', B.P(b, EAVE, 0), B.P(b, EAVE, -11.4), B.P(b, EAVE + 2.6, -1.2), ZINC);
    if (detail > 1) {
      const m = Math.round((b - a) / (detail === 3 ? 2.8 : 5.6));
      for (let i = 0; i < m; i++) {
        const u = lerp(a, b, (i + 0.5) / m), k = detail === 3 ? 0.42 : 0.8;
        quad4(out, 'glass', B.P(u - k, EAVE + 0.8, -0.28), B.P(u + k, EAVE + 0.8, -0.28), B.P(u + k, EAVE + 1.9, -0.78), B.P(u - k, EAVE + 1.9, -0.78), DARK);
      }
    }
  }
  if (detail === 0) return;
  // Stair hoods, air shafts and skylights between the vaults (mapped).
  const hoods = [[-116.5, -31], [-89, -31], [-65, -31], [10, -31], [43, -31], [66.5, -31], [94, -31], [-126.5, 17.3], [-72, 17.3], [-25, 14.6], [95, 14.8], [11, -6.4], [43.5, -6.4], [67, -6.4], [96, -6.2], [-40.6, -57], [15.3, -57.6], [94.4, -57.4]];
  for (const [x, z] of hoods) {
    abox(out, 'stone', [x - 2, EAVE - 0.2, z - 1.6], [x + 2, EAVE + 2.4, z + 1.6], STONE, { bottom: false });
    hip(out, 'roof', [x - 2.3, z - 1.9, x + 2.3, z + 1.9], [x - 1, z, x + 1, z], EAVE + 2.4, EAVE + 3.6, ZINC);
    if (detail > 1) abox(out, 'roof', [x + 5, EAVE - 0.1, z - 0.9], [x + 8, EAVE + 1.3, z + 0.9], ZINC, { bottom: false });
  }
  // The two tall chimneys behind the front.
  for (const x of [-34.5, 13.8]) {
    abox(out, 'stone', [x - 1.4, EAVE - 0.2, 20], [x + 1.4, 21.4, 22.4], PALE, { bottom: false });
    abox(out, 'stone', [x - 1.7, 21.4, 19.7], [x + 1.7, 21.9, 22.7], PALE);
    hip(out, 'roof', [x - 1.7, 19.7, x + 1.7, 22.7], [x - 0.4, 21, x + 0.4, 21.4], 22.3, 23.2, IRON);
    if (detail > 1) abox(out, 'roof', [x - 1.2, 21.8, 20.2], [x + 1.2, 22.4, 22.2], IRON);
  }
}

/** Entrance pavilion on the lane and the side streets: a portal in a higher block with a hipped roof. */
function backPavilion(out, F, half, depth, detail, color) {
  fbox(out, 'stone', F, -half, half, -1.2, 18.7, -depth, 0.5, STONE);
  const c = F.P(0, 0, -depth / 2 + 0.25);
  const x = Math.abs(F.along[0]) > 0.7;
  const [hx, hz] = x ? [half, depth / 2 + 0.25] : [depth / 2 + 0.25, half];
  const k = Math.min(hx, hz) * 0.62;
  hip(out, 'roof', [c[0] - hx - 0.2, c[2] - hz - 0.2, c[0] + hx + 0.2, c[2] + hz + 0.2], [c[0] - hx + k, c[2] - hz + k, c[0] + hx - k, c[2] + hz - k], 18.8, color === TILE ? 23 : 21.6, color);
  if (detail === 0) return;
  const M = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.5) };
  fbox(out, 'stone', F, -half - 0.3, half + 0.3, 17.9, 18.85, -depth - 0.2, 1.05, PALE, { bottom: true });
  portal(out, M, 0, 2.1, 4.9, detail);
  for (const u of [-1.9, 0, 1.9]) fancy(out, M, u, 11.6, 14.6, 0.6, detail);
  for (const s of [-1, 1]) {
    const u = s * (half * 0.5 + 1.8);
    bay(out, M, u, Math.min(4.6, half * 0.8), detail, 0.8, false);
    if (detail > 1) for (const q of [half - 0.55, 3.5]) strip(out, 'stone', M, s * q - 0.4, s * q + 0.4, 0.9, 17, 0, 0.34, PALE);
  }
  if (detail > 1) {
    fbox(out, 'stone', M, -half, half, 16.9, 17.3, -0.5, 0.3, PALE, { bottom: true });
    fbox(out, 'stone', M, -half, half, 10.95, 11.4, -0.5, 0.3, PALE, { bottom: true });
  }
}

function build(out, detail) {
  extrude(out, 'stone', BODY, -1.2, EAVE - 0.3, STONE, { top: false });
  const opt = { inner: false, awning: false };
  // Red Square.
  const S = (z) => facade([0, z], [1, 0]);
  wing(out, S(31.8), -113.4, -87.6, 5, detail);
  wing(out, S(27.2), -68.4, -29.2, 7, detail);
  wing(out, S(27.2), 8.2, 46.4, 7, detail);
  wing(out, S(32.6), 65.2, 91.6, 5, detail);
  cornerPavilion(out, [[-131, 32.6], [-113.4, 32.6], [-113.4, 21], [-131, 21]], facade([-131, 32.6], [1, 0]), 17.6, detail);
  cornerPavilion(out, [[91.6, 33.7], [109.2, 33.7], [111.3, 20.6], [91.6, 20.6]], facade([91.6, 33.7], [1, 0]), 17.6, detail);
  const turn = wallFace([109.2, 33.7], [111.3, 20.6]);
  wing(out, turn, 0.2, turn.length - 0.2, 2, detail, { top: 18.9, y: 1.1, inner: false, awning: false });
  wing(out, facade([-131, 26], [0, 1]), 0.3, 6.4, 1, detail, { top: 18.9, y: 1.1, inner: false, awning: false });
  sidePavilion(out, -77.8, 32.6, detail);
  sidePavilion(out, 55.7, 33.7, detail);
  centre(out, detail);
  // Vetoshny lane.
  const B = facade([125.6, -64], [-1, 0]);
  wing(out, B, 0.3, 61, 11, detail, opt);
  wing(out, B, 80.4, 125.8, 8, detail, opt);
  wing(out, B, 148.6, 193.4, 8, detail, opt);
  wing(out, B, 212, 261.3, 9, detail, opt);
  backPavilion(out, facade([54.8, -64.1], [-1, 0]), 9.6, 13.5, detail, ZINC);
  backPavilion(out, facade([-11.6, -64.1], [-1, 0]), 11.5, 11.5, detail, TILE);
  backPavilion(out, facade([-77.2, -64.1], [-1, 0]), 9.2, 12.5, detail, ZINC);
  // Nikolskaya street (north) and Ilyinka street (south).
  const ends = (a, b, n, o) => {
    const F = wallFace(a, b);
    wing(out, F, 0.2, F.length - 0.2, n, detail, { awning: false, ...o });
  };
  ends([-136, -64], [-138.8, -27], 7);
  ends([-140, -10.4], [-141.4, 20], 5);
  ends([-141.4, 20], [-137.4, 25.9], 1);
  ends([-137.4, 25.9], [-131, 26], 1);
  ends([119.2, -26.7], [125.6, -64], 7);
  ends([111.3, 19.4], [116.3, -9.8], 5);
  backPavilion(out, wallFaceMid([-138.8, -27], [-140, -10.4]), 8.3, 9.5, detail, ZINC);
  backPavilion(out, wallFaceMid([116.3, -9.8], [119.2, -26.7]), 8.5, 9.5, detail, ZINC);
  roofs(out, detail);
}
/** The facade along a to b with u = 0 at its middle. */
function wallFaceMid(a, b) {
  return facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]]);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'glass'] });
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
