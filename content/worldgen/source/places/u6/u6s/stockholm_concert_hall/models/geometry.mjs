/**
 * Stockholm Concert Hall, drawn from open sources: the mapped outline (OpenStreetMap, ODbL), the published
 * dimensions and open photographs, one of which had its camera solved against the outline for the heights.
 * The sources are listed in reference-rights/open-review.md.
 * +Z faces the colonnade on Hötorget, +X Kungsgatan; units are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  copper: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'dark windows', roughness: 0.3 },
};
const BLUE = rgb('8fb6d4'),
  BLUE_PALE = rgb('9cc0da'),
  BLUE_DEEP = rgb('7fa6c6'),
  GRANITE = rgb('a39990'),
  GRANITE_PALE = rgb('b5aca2'),
  GRANITE_DARK = rgb('857d77'),
  CAPITAL = rgb('99938a'),
  ROOF = rgb('676b78'),
  COPPER = rgb('5d7a6e'),
  COPPER_DARK = rgb('4a4540'),
  IRON = rgb('3b3d3f'),
  GLASS = rgb('39444c'),
  FRAME = rgb('54483f');

// Heights above the ground at the anchor.
const FLOOR = -3.9,
  LANDING = 1.6,
  ARCHITRAVE = 19.75,
  FRIEZE = 20.4,
  CORNICE = 22.1,
  TERRACE = 23.1,
  PARAPET = 24.2,
  ATTIC = 26.9;
const FRONT = 31,
  RECESS = 27.4,
  LEFT = -19.65,
  RIGHT = 17.67,
  COLUMN_Z = 30.2,
  SOUTH = 23.85,
  NORTH = -26.32,
  EAST = -30.12;
const STOREY = [20.8, 17.7, 14.1, 10.6, 6.8];
const outline = outwardRing(controls.outline);

const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Projecting course: front, top and underside. */
function course(out, slot, F, u0, u1, y0, y1, d, color) {
  panel(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}
/** Projecting upright: front and both flanks. */
function post(out, slot, F, u0, u1, y0, y1, d, color) {
  panel(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u1, y0, d), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), color);
}
/** Ring moved outward (positive) or inward along its corners' bisectors. */
function offset(ring, by) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = wallFace(r[(i + r.length - 1) % r.length], p).normal,
      b = wallFace(p, r[(i + 1) % r.length]).normal,
      k = by / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** Plain two-light window with a slim stone surround. */
function plainWindow(out, F, u, y, width, height, L) {
  const w = width / 2,
    h = height / 2;
  if (L >= 2) {
    const k = 0.14;
    if (L === 3) {
      post(out, 'granite', F, u - w - k, u - w, y - h, y + h, 0.08, BLUE_DEEP);
      post(out, 'granite', F, u + w, u + w + k, y - h, y + h, 0.08, BLUE_DEEP);
      course(out, 'granite', F, u - w - k, u + w + k, y + h, y + h + k, 0.08, BLUE_DEEP);
      course(out, 'granite', F, u - w - 0.2, u + w + 0.2, y - h - 0.16, y - h, 0.2, GRANITE_DARK);
    } else panel(out, 'granite', F, u - w - k, u + w + k, y - h - 0.16, y + h + k, 0.03, BLUE_DEEP);
  }
  panel(out, 'glass', F, u - w, u + w, y - h, y + h, 0.05, GLASS);
  if (L < 2) return;
  panel(out, 'copper', F, u - 0.05, u + 0.05, y - h, y + h, 0.08, FRAME);
  if (L < 3) return;
  for (const s of [-1, 1]) panel(out, 'copper', F, u + s * (w - 0.04) - 0.04, u + s * (w - 0.04) + 0.04, y - h, y + h, 0.08, FRAME);
  const rows = Math.max(1, Math.round(height / 1.25));
  for (let i = 1; i < rows; i++) {
    const t = y - h + (height * i) / rows;
    panel(out, 'copper', F, u - w, u + w, t - 0.04, t + 0.04, 0.08, FRAME);
  }
}
/** Round-headed shop window or door in a granite band. */
function shopArch(out, F, u, y0, y1, width, L, door = false) {
  const w = width / 2,
    spring = y1 - w,
    n = L === 3 ? 10 : 5,
    arc = (r) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * Math.PI;
        return [u + r * Math.cos(a), spring + r * Math.sin(a)];
      }),
    inner = arc(w);
  fan(out, 'glass', [[u - w, y0], [u + w, y0], ...inner].map((p) => F.P(p[0], p[1], 0.06)), door ? COPPER_DARK : GLASS);
  if (L < 2) return;
  const outer = arc(w + 0.34);
  for (let i = 0; i < n; i++) {
    quad4(out, 'granite', F.P(...inner[i], 0.12), F.P(...outer[i], 0.12), F.P(...outer[i + 1], 0.12), F.P(...inner[i + 1], 0.12), GRANITE);
    if (L === 3) quad4(out, 'granite', F.P(...outer[i], 0.12), F.P(...outer[i], 0), F.P(...outer[i + 1], 0), F.P(...outer[i + 1], 0.12), GRANITE);
  }
  post(out, 'granite', F, u - w - 0.34, u - w, y0, spring, 0.12, GRANITE);
  post(out, 'granite', F, u + w, u + w + 0.34, y0, spring, 0.12, GRANITE);
  panel(out, 'copper', F, u - w, u + w, spring - 0.06, spring + 0.06, 0.09, COPPER_DARK);
  panel(out, 'copper', F, u - 0.05, u + 0.05, y0, spring, 0.1, COPPER_DARK);
}
/** Small oval window. */
function oval(out, F, u, y, L) {
  const n = L === 3 ? 12 : 8,
    ring = (a, b, d) => Array.from({ length: n }, (_, i) => F.P(u + a * Math.cos((i / n) * 2 * Math.PI), y + b * Math.sin((i / n) * 2 * Math.PI), d));
  fan(out, 'granite', ring(0.62, 0.9, 0.04), GRANITE);
  fan(out, 'glass', ring(0.44, 0.7, 0.07), GLASS);
}
/** Balcony slab with a railing of bars. */
function balcony(out, F, u, y, width, depth, L) {
  const w = width / 2;
  fbox(out, 'granite', F, u - w, u + w, y - 0.22, y, 0, depth, GRANITE, { bottom: true });
  if (L < 2) return;
  const rail = (a, b) => {
    const G = { P: (k, h, d = 0) => { const p = F.P(a[0] + (b[0] - a[0]) * k, h, a[1] + (b[1] - a[1]) * k + (a[1] === b[1] ? d : 0)); return a[1] === b[1] ? p : [p[0] + F.along[0] * d, h, p[2] + F.along[1] * d]; } };
    for (const h of [y + 0.12, y + 0.95]) {
      quad4(out, 'copper', G.P(0, h, 0.02), G.P(1, h, 0.02), G.P(1, h + 0.08, 0.02), G.P(0, h + 0.08, 0.02), IRON);
      quad4(out, 'copper', G.P(1, h, -0.02), G.P(0, h, -0.02), G.P(0, h + 0.08, -0.02), G.P(1, h + 0.08, -0.02), IRON);
    }
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(2, Math.round(len / (L === 3 ? 0.22 : 0.5)));
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        e = 0.022 / len;
      quad4(out, 'copper', G.P(k - e, y, 0.01), G.P(k + e, y, 0.01), G.P(k + e, y + 1, 0.01), G.P(k - e, y + 1, 0.01), IRON);
      quad4(out, 'copper', G.P(k + e, y, -0.01), G.P(k - e, y, -0.01), G.P(k - e, y + 1, -0.01), G.P(k + e, y + 1, -0.01), IRON);
    }
  };
  rail([u - w, depth], [u + w, depth]);
  rail([u - w, 0], [u - w, depth]);
  rail([u + w, depth], [u + w, 0]);
}

function shell(out, L) {
  const foot = offset(outline, 0.03);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      F = wallFace(a, b),
      portico = Math.abs(a[1] - FRONT) < 0.2 && Math.abs(b[1] - FRONT) < 0.2;
    if (portico) {
      panel(out, 'granite', F, 0, F.length, ARCHITRAVE, FRIEZE, 0, GRANITE_PALE);
      panel(out, 'stucco', F, 0, F.length, FRIEZE, CORNICE, 0, BLUE);
      continue;
    }
    // The short returns of the portico hang over the open flanks of the colonnade.
    const flank = a[1] > 28 && b[1] > 28 && F.length < 3;
    if (flank) {
      panel(out, 'granite', F, 0, F.length, ARCHITRAVE, FRIEZE, 0, GRANITE_PALE);
      panel(out, 'stucco', F, 0, F.length, FRIEZE, CORNICE, 0, BLUE);
      continue;
    }
    const c = foot[i],
      d = foot[(i + 1) % foot.length];
    quad4(out, 'granite', [c[0], FLOOR, c[1]], [d[0], FLOOR, d[1]], [d[0], 1.75, d[1]], [c[0], 1.75, c[1]], GRANITE);
    if (L >= 2) quad4(out, 'granite', [c[0], 1.75, c[1]], [d[0], 1.75, d[1]], [b[0], 1.75, b[1]], [a[0], 1.75, a[1]], GRANITE);
    panel(out, 'stucco', F, 0, F.length, 1.75, CORNICE, 0, BLUE);
  }
  // Cornice all round, the parapet of the roof terrace and the terrace itself.
  const ring = (y, by) => offset(outline, by).map(([x, z]) => [x, y, z]),
    loft = (lower, upper, slot, color) => {
      for (let i = 0; i < lower.length; i++) {
        const j = (i + 1) % lower.length;
        quad4(out, slot, lower[i], lower[j], upper[j], upper[i], color);
      }
    };
  if (L === 0) loft(ring(CORNICE, 0), ring(PARAPET, 0), 'stucco', BLUE_DEEP);
  else {
    const steps = L === 1 ? [[CORNICE, 0], [CORNICE + 0.1, 0.75], [TERRACE - 0.15, 0.85], [TERRACE, 0]] : [[CORNICE, 0], [CORNICE, 0.28], [CORNICE + 0.32, 0.34], [CORNICE + 0.38, 0.72], [TERRACE - 0.22, 0.92], [TERRACE - 0.1, 0.92], [TERRACE, 0]];
    for (let i = 0; i + 1 < steps.length; i++) loft(ring(...steps[i]), ring(...steps[i + 1]), 'stucco', i === steps.length - 2 ? COPPER : BLUE_DEEP);
    loft(ring(TERRACE, -0.12), ring(PARAPET, -0.12), 'stucco', BLUE_PALE);
    loft(ring(PARAPET, -0.02), ring(PARAPET + 0.14, -0.02), 'granite', GRANITE_PALE);
    loft(ring(PARAPET + 0.14, -0.02), ring(PARAPET + 0.14, -0.55), 'granite', GRANITE_PALE);
    loft(ring(PARAPET + 0.14, -0.55), ring(TERRACE + 0.05, -0.55), 'stucco', BLUE_PALE);
    for (const r of [offset(outline, -0.12)]) {
      if (L < 2) break;
      for (let i = 0; i < r.length; i++) {
        // Groups of stone balusters let into the parapet.
        const F = wallFace(r[i], r[(i + 1) % r.length]);
        if (F.length < 9) continue;
        const n = Math.round(F.length / 7.6);
        for (let k = 0; k < n; k++) {
          const u = (F.length * (k + 0.5)) / n;
          panel(out, 'glass', F, u - 0.95, u + 0.95, TERRACE + 0.18, PARAPET - 0.12, 0.03, GRANITE_DARK);
          for (let j = 0; j < 5; j++) panel(out, 'granite', F, u - 0.86 + j * 0.38, u - 0.66 + j * 0.38, TERRACE + 0.18, PARAPET - 0.12, 0.09, GRANITE_PALE);
        }
      }
    }
  }
  extrude(out, 'roof', offset(outline, L === 0 ? 0 : -0.5), L === 0 ? PARAPET : TERRACE - 0.4, L === 0 ? PARAPET : TERRACE + 0.05, ROOF);
  if (L >= 2)
    for (let i = 0; i < outline.length; i++) {
      const F = wallFace(outline[i], outline[(i + 1) % outline.length]);
      if (Math.abs(outline[i][1] - FRONT) < 0.2 && F.length > 30) {
        course(out, 'granite', F, -0.05, F.length + 0.05, FRIEZE - 0.14, FRIEZE + 0.06, 0.1, GRANITE_PALE);
        if (L === 3)
          for (let u = 0.25; u < F.length; u += 0.55) fbox(out, 'stucco', F, u - 0.13, u + 0.13, CORNICE - 0.02, CORNICE + 0.3, 0, 0.62, BLUE_PALE, { bottom: true });
      }
    }
  // Set-back top storey with its low hipped roof.
  const top = [[-16, 29], [13.8, 29], [13.8, -24], [-16, -24]];
  extrude(out, 'stucco', top, TERRACE - 0.2, ATTIC, BLUE, { topSlot: 'roof', topColor: ROOF });
  const e = L === 0 ? 0 : 0.35,
    hip = [[-16 - e, 29 + e], [13.8 + e, 29 + e], [13.8 + e, -24 - e], [-16 - e, -24 - e]].map(([x, z]) => [x, ATTIC, z]),
    ridge = [[-1.1, ATTIC + 2.2, 14], [-1.1, ATTIC + 2.2, -9]];
  if (L > 0)
    for (let i = 0; i < 4; i++) {
      const a = hip[i],
        b = hip[(i + 1) % 4];
      quad4(out, 'stucco', [a[0], ATTIC - 0.35, a[2]], [b[0], ATTIC - 0.35, b[2]], b, a, BLUE_PALE);
    }
  fan(out, 'roof', [hip[0], hip[1], ridge[0]], ROOF);
  fan(out, 'roof', [hip[1], hip[2], ridge[1], ridge[0]], ROOF);
  fan(out, 'roof', [hip[2], hip[3], ridge[1]], ROOF);
  fan(out, 'roof', [hip[3], hip[0], ridge[0], ridge[1]], ROOF);
}

function colonnade(out, L) {
  // Ceiling, back wall and flanks of the open hall behind the columns.
  const F = facade([LEFT, RECESS], [1, 0]),
    w = RIGHT - LEFT,
    bay = 3.77,
    first = 2;
  panel(out, 'stucco', F, 0, w, LANDING, ARCHITRAVE, 0, BLUE);
  quad4(out, 'stucco', [LEFT, ARCHITRAVE, FRONT], [LEFT, ARCHITRAVE, RECESS], [RIGHT, ARCHITRAVE, RECESS], [RIGHT, ARCHITRAVE, FRONT], BLUE_PALE);
  for (const [G, l] of [[facade([LEFT, 29.1], [0, -1]), 1.7], [facade([RIGHT, RECESS], [0, 1]), 1.15]]) panel(out, 'stucco', G, 0, l, LANDING, ARCHITRAVE, 0, BLUE_DEEP);
  if (L >= 1)
    for (let i = 0; i < 9; i++) {
      const u = first + bay * (i + 0.5);
      // Copper portal in a granite frame.
      if (L >= 2) {
        post(out, 'granite', F, u - 1.2, u - 0.92, LANDING, 5.4, 0.16, GRANITE);
        post(out, 'granite', F, u + 0.92, u + 1.2, LANDING, 5.4, 0.16, GRANITE);
        course(out, 'granite', F, u - 1.2, u + 1.2, 5.12, 5.5, 0.2, GRANITE);
      }
      panel(out, 'copper', F, u - 0.92, u + 0.92, LANDING, 5.12, 0.04, L >= 2 ? COPPER_DARK : COPPER);
      if (L >= 2) {
        panel(out, 'glass', F, u - 0.75, u + 0.75, 3.95, 4.95, 0.06, GLASS);
        for (const s of [-1, 1])
          for (const [y0, y1] of [[1.8, 2.5], [2.65, 3.8]]) panel(out, y0 < 2 ? 'copper' : 'glass', F, u + s * 0.45 - 0.3, u + s * 0.45 + 0.3, y0, y1, 0.07, y0 < 2 ? COPPER : GLASS);
        if (L === 3) {
          panel(out, 'copper', F, u - 0.03, u + 0.03, LANDING, 3.95, 0.09, COPPER);
          for (const y of [4.2, 4.45, 4.7]) panel(out, 'copper', F, u - 0.75, u + 0.75, y - 0.03, y + 0.03, 0.09, COPPER);
          for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) panel(out, 'copper', F, u + s - 0.03, u + s + 0.03, 3.95, 4.95, 0.1, COPPER);
        }
      }
      if (i % 2 === 0) {
        plainWindow(out, F, u, 8.35, 1.35, 3, L);
        balcony(out, F, u, 6.8, 2.6, 0.75, L);
      }
      plainWindow(out, F, u, 17.2, 1.35, 1, L);
    }
  const sides = L === 0 ? 5 : L === 1 ? 6 : 12;
  for (let i = 0; i < 10; i++) {
    const c = [LEFT + first + bay * i, COLUMN_Z],
      [x, z] = c,
      turn = { rotation: Math.PI / sides };
    if (L === 0) {
      lathe(out, 'granite', c, [[FLOOR, 0.7, 0.7], [ARCHITRAVE, 0.68, 0.68]], sides, GRANITE, { capTop: false });
      continue;
    }
    abox(out, 'granite', [x - 0.78, FLOOR + 2, z - 0.78], [x + 0.78, LANDING + 0.42, z + 0.78], GRANITE_DARK, { bottom: false });
    // Shaft with a little swelling, cut into drums of ninety-five centimetres.
    const radius = (t) => 0.69 - 0.1 * t * t,
      y = (t) => LANDING + 0.42 + t * (17.9 - LANDING - 0.42),
      cuts = L === 1 ? 1 : L === 2 ? 3 : 8;
    lathe(out, 'granite', c, Array.from({ length: cuts + 1 }, (_, k) => [y(k / cuts), radius(k / cuts), radius(k / cuts)]), sides, GRANITE, { ...turn, capTop: false });
    // Corinthian capital: two rows of leaves and corner volutes under a square slab.
    lathe(out, 'granite', c, L === 1 ? [[17.9, 0.62, 0.62], [19.5, 1.0, 1.0]] : [[17.88, 0.66, 0.66], [18.02, 0.66, 0.66], [18.05, 0.56, 0.56], [18.9, 0.62, 0.62], [19.4, 0.86, 0.86]], L === 3 ? 12 : 8, CAPITAL, { capTop: false, rotation: Math.PI / 8 });
    abox(out, 'granite', [x - 0.86, 19.48, z - 0.8], [x + 0.86, ARCHITRAVE, z + 0.8], CAPITAL);
    if (L < 3) continue;
    for (const [y0, y1, r0, r1, n, turnBy] of [[18.05, 18.75, 0.58, 0.8, 8, 0], [18.45, 19.2, 0.62, 0.92, 8, Math.PI / 8]])
      for (let k = 0; k < n; k++) {
        const a = turnBy + (k / n) * 2 * Math.PI,
          G = facade([x, z], [-Math.sin(a), Math.cos(a)]),
          s = G.normal[0] * Math.cos(a) + G.normal[1] * Math.sin(a) > 0 ? 1 : -1,
          H = s > 0 ? G : facade([x, z], [Math.sin(a), -Math.cos(a)]);
        quad4(out, 'granite', H.P(-0.2, y0, r0), H.P(0.2, y0, r0), H.P(0.16, y1, r1), H.P(-0.16, y1, r1), GRANITE_PALE);
        quad4(out, 'granite', H.P(0.16, y1, r1), H.P(0.16, y1, r0 + 0.02), H.P(-0.16, y1, r0 + 0.02), H.P(-0.16, y1, r1), GRANITE_PALE);
      }
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) abox(out, 'granite', [x + sx * 0.72 - 0.15, 19.05, z + sz * 0.68 - 0.15], [x + sx * 0.72 + 0.15, 19.48, z + sz * 0.68 + 0.15], GRANITE_PALE);
  }
  // Level steps across the whole front; the square rises to meet them towards the northern end.
  const count = L === 0 ? 3 : L === 1 ? 5 : 11,
    rise = 1.8 / count,
    tread = 3.6 / count,
    x0 = LEFT - 0.1,
    x1 = RIGHT + 0.1;
  quad4(out, 'granite', [LEFT, LANDING, 31.25], [RIGHT, LANDING, 31.25], [RIGHT, LANDING, RECESS], [LEFT, LANDING, RECESS], GRANITE_PALE);
  for (let i = 0; i < count; i++) {
    const y = LANDING - rise * i,
      z = 31.25 + tread * i,
      low = i === count - 1 ? FLOOR + 2.5 : y - rise;
    if (i) quad4(out, 'granite', [x0, y, z], [x1, y, z], [x1, y, z - tread], [x0, y, z - tread], GRANITE_PALE);
    quad4(out, 'granite', [x0, low, z], [x1, low, z], [x1, y, z], [x0, y, z], GRANITE);
    if (L === 3) quad4(out, 'granite', [x0, y - 0.03, z + 0.012], [x1, y - 0.03, z + 0.012], [x1, y, z + 0.012], [x0, y, z + 0.012], GRANITE_PALE);
    const back = i ? z - tread : 28.4;
    quad4(out, 'granite', [x1, FLOOR + 2.5, z], [x1, FLOOR + 2.5, back], [x1, y, back], [x1, y, z], GRANITE);
    quad4(out, 'granite', [x0, FLOOR + 2.5, back], [x0, FLOOR + 2.5, z], [x0, y, z], [x0, y, back], GRANITE);
  }
}

/** Entrance in the side streets: granite frame, copper canopy and steps. */
function sideEntrance(out, F, u, ground, L, long) {
  const w = 1.35;
  panel(out, 'glass', F, u - w + 0.35, u + w - 0.35, ground, 7.3, 0.07, COPPER_DARK);
  if (L >= 1) {
    post(out, 'granite', F, u - w, u - w + 0.38, ground - 0.6, 7.7, 0.25, GRANITE);
    post(out, 'granite', F, u + w - 0.38, u + w, ground - 0.6, 7.7, 0.25, GRANITE);
    course(out, 'granite', F, u - w - 0.1, u + w + 0.1, 7.35, 7.8, 0.32, GRANITE);
  }
  const a = u - 1.7,
    b = u + long;
  fbox(out, 'copper', F, a, b, 4.62, 4.9, 0, 2.6, COPPER, { bottom: true });
  if (L < 2) return;
  fbox(out, 'copper', F, a - 0.08, b + 0.08, 4.35, 4.62, 2.5, 2.62, COPPER_DARK, { bottom: true });
  for (const e of [a, b]) fbox(out, 'copper', F, e - 0.06, e + 0.06, 4.35, 4.62, 0, 2.6, COPPER_DARK, { bottom: true });
  for (let i = 0; i < 3; i++) fbox(out, 'granite', F, a - i * 0.36, b + i * 0.36, FLOOR + 2 - i * 0.1, ground + 0.32 - i * 0.16, 0, 1.4 + i * 0.36, GRANITE_PALE);
  fbox(out, 'copper', F, u - 0.85, u + 0.85, 8.5, 9.1, 0, 0.3, COPPER_DARK, { bottom: true });
}

const PITCH = 4.39;
function southSide(out, L) {
  const F = facade([SOUTH, 28.48], [0, -1]),
    at = (i) => 28.48 - 25.86 + PITCH * i,
    tall = [6, 7, 8];
  for (let i = 0; i < 13; i++) {
    const u = at(i);
    plainWindow(out, F, u, STOREY[0], 1.15, i < 3 ? 1.05 : 1.4, L);
    plainWindow(out, F, u, STOREY[1], 1.15, 1.4, L);
    if (tall.includes(i)) {
      plainWindow(out, F, u, 13.5, 1.15, 2.4, L);
      plainWindow(out, F, u, 8.6, 1.15, 5.2, L);
    } else {
      plainWindow(out, F, u, STOREY[2], 1.15, 1.3, L);
      if (i === 5 || i === 9) {
        if (L >= 2) oval(out, F, u, 10.9, L);
        plainWindow(out, F, u, 7.7, 1.1, 3.2, L);
      } else if (i === 3) {
        plainWindow(out, F, u, 9.5, 1.1, 3, L);
        if (L >= 2) oval(out, F, u, 6.4, L);
      } else {
        plainWindow(out, F, u, STOREY[3], 1.15, 1.3, L);
        if (i !== 1) plainWindow(out, F, u, STOREY[4], 1.15, 1.25, L);
      }
    }
    if (L === 0 || i === 1) continue;
    if ([0, 3, 4, 5, 6].includes(i)) shopArch(out, F, u, 0.35, 4.5, 2, L);
    else if (i > 10) shopArch(out, F, u, 0.9, 4.2, 1.7, L, true);
    else if (L >= 2) plainWindow(out, F, u, 3.7, 1.1, 1.2, L);
  }
  sideEntrance(out, F, at(1), -0.1, L, 3.6);
}
function northSide(out, L) {
  const F = facade([NORTH, -23.61], [0, 1]),
    at = (i) => 52.6 - 2.7 - PITCH * i;
  for (let i = 0; i < 12; i++) {
    const u = at(i);
    plainWindow(out, F, u, STOREY[0], 1.05, 1.35, L);
    if (i === 1) {
      plainWindow(out, F, u, 16.9, 1.2, 3.1, L);
      plainWindow(out, F, u, 11.4, 1.2, 6.2, L);
      balcony(out, F, u, 8.5, 3, 1.2, L);
      continue;
    }
    if (i === 0) {
      if (L >= 1) shopArch(out, F, u, 1.2, 5, 1.7, L);
      continue;
    }
    if (i > 2) {
      plainWindow(out, F, u, STOREY[1], 1.05, 1.4, L);
      if (i >= 6 && i <= 8) {
        plainWindow(out, F, u, 13.7, 1.05, 2.3, L);
        if (L >= 1) balcony(out, F, u, 12.4, 1.9, 0.6, L);
        plainWindow(out, F, u, 8.7, 1.05, 5, L);
      } else {
        plainWindow(out, F, u, STOREY[2], 1.05, 1.35, L);
        if (i === 5 || i === 9) plainWindow(out, F, u, 8.4, 1.05, 3.4, L);
        else if (i === 3) {
          plainWindow(out, F, u, 10, 1.05, 3, L);
          if (L >= 2) oval(out, F, u, 7, L);
        } else {
          plainWindow(out, F, u, STOREY[3], 1.05, 1.3, L);
          plainWindow(out, F, u, STOREY[4] + 0.3, 1.05, 1.25, L);
        }
      }
    }
    if (L >= 1) shopArch(out, F, u, 2.6, 5.4, 1.9, L);
  }
  sideEntrance(out, F, at(1), 1.3, L, 1.7);
}
function eastSide(out, L) {
  const F = facade([SOUTH, EAST], [-1, 0]),
    length = 42.6;
  for (let i = 0; i < 10; i++) {
    const u = (length * (i + 0.5)) / 10;
    for (const y of STOREY.slice(0, 4)) plainWindow(out, F, u, y, 1.15, 1.35, L);
  }
  for (let i = 0; i < 7; i++) {
    // Seven tall shop windows towards Sveavägen in granite frames.
    const u = (length * (i + 0.5)) / 7;
    panel(out, 'glass', F, u - 1.6, u + 1.6, 2.3, 7.4, 0.05, GLASS);
    if (L < 2) continue;
    post(out, 'granite', F, u - 1.95, u - 1.6, 1.2, 7.4, 0.14, GRANITE);
    post(out, 'granite', F, u + 1.6, u + 1.95, 1.2, 7.4, 0.14, GRANITE);
    course(out, 'granite', F, u - 1.95, u + 1.95, 7.4, 7.8, 0.18, GRANITE);
    for (const s of [-0.53, 0.53]) panel(out, 'copper', F, u + s - 0.05, u + s + 0.05, 2.3, 7.4, 0.09, COPPER_DARK);
    panel(out, 'copper', F, u - 1.6, u + 1.6, 5.4, 5.55, 0.09, COPPER_DARK);
  }
  if (L < 1) return;
  // The lower bay set back at the north-eastern corner.
  const G = facade([-18.83, -23.61], [-1, 0]);
  for (const u of [1.9, 5.5]) for (const y of STOREY.slice(0, 4)) plainWindow(out, G, u, y, 1.05, 1.35, L);
}

function build(out, L) {
  shell(out, L);
  colonnade(out, L);
  if (L === 0) {
    // From afar the window rows are read as dark bands of single openings.
    for (const [F, n, from, pitch] of [[facade([SOUTH, 28.48], [0, -1]), 13, 2.62, PITCH], [facade([NORTH, -23.61], [0, 1]), 10, 5, PITCH], [facade([SOUTH, EAST], [-1, 0]), 7, 3.05, 6.09]])
      for (let i = 0; i < n; i++) for (const y of STOREY.slice(0, 4)) panel(out, 'glass', F, from + pitch * i - 0.6, from + pitch * i + 0.6, y - 0.7, y + 0.7, 0.05, GLASS);
    return;
  }
  southSide(out, L);
  northSide(out, L);
  eastSide(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
