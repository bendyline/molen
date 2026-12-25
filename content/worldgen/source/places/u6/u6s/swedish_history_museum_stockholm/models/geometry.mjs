/**
 * Swedish History Museum, Stockholm, drawn from open sources: the mapped outline and building parts
 * (OpenStreetMap, ODbL), the owner's published description and open photographs, two of which had their
 * cameras solved against the outline for the heights and window axes. See reference-rights/open-review.md.
 * +Z faces Narvavägen, +X Linnégatan; units are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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
import fit from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'dark windows', roughness: 0.3 },
  lawn: { slot: 'trim', localRef: 'palette:#ffffff', name: 'courtyard lawn', roughness: 1 },
};
const YELLOW = rgb('deb970'),
  YELLOW_SHADE = rgb('d2ab62'),
  COURT = rgb('d9a04b'),
  COURT_DARK = rgb('bd8437'),
  GRANITE = rgb('9b958c'),
  GRANITE_PALE = rgb('b3ada3'),
  GRANITE_DARK = rgb('7d7871'),
  ROOF = rgb('5c5e5e'),
  EDGE = rgb('44564f'),
  PATINA = rgb('5c8f7c'),
  IRON = rgb('302f2d'),
  BRONZE = rgb('403a30'),
  FRAME = rgb('55473b'),
  COURT_FRAME = rgb('6d4433'),
  PANEL = rgb('7c6a58'),
  GLASS = rgb('3a4650'),
  STUCCO = rgb('e2cf9f'),
  GOLD = rgb('dba83c'),
  LAWN = rgb('72894a'),
  PATH = rgb('a59d90'),
  WATER = rgb('42564f');

// Heights above the ground at the anchor.
const FLOOR = -4,
  PLINTH = 2.2,
  EAVE = 17.2,
  FASCIA = 17.65,
  RIDGE = 19.6,
  DECK = fit.court.deck,
  SILL = 2.1;
const outer = outwardRing(fit.outer),
  // Court walls of the four wings after the mapped building parts.
  court = [[15.85, 35.95], [15.75, -35.85], [-13.1, -35.8], [-13, 36.05]];
const LEFT = -27.35,
  RIGHT = 27.38,
  FRONT = 47.18,
  BACK = -47.2;
const DOOR = 10.1;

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

/** Metal-framed window with its panes drawn as slim bars. */
function pane(out, F, u, y0, y1, width, L, { lights = 2, rows = 6, transom, color = FRAME } = {}) {
  const w = width / 2;
  if (L >= 2) panel(out, 'metal', F, u - w - 0.07, u + w + 0.07, y0 - 0.07, y1 + 0.07, 0.03, color);
  panel(out, 'glass', F, u - w, u + w, y0, y1, 0.06, GLASS);
  if (L < 2) return;
  if (L === 3) course(out, 'metal', F, u - w - 0.1, u + w + 0.1, y0 - 0.14, y0 - 0.06, 0.12, color);
  for (let i = 1; i < lights; i++) {
    const t = u - w + (width * i) / lights;
    panel(out, 'metal', F, t - 0.05, t + 0.05, y0, y1, 0.09, color);
  }
  if (transom) panel(out, 'metal', F, u - w, u + w, transom - 0.06, transom + 0.06, 0.1, color);
  if (L < 3) return;
  for (let i = 0; i < lights; i++) {
    const t = u - w + (width * (i + 0.5)) / lights;
    panel(out, 'metal', F, t - 0.018, t + 0.018, y0, y1, 0.075, color);
  }
  for (let i = 1; i < rows; i++) {
    const t = y0 + ((y1 - y0) * i) / rows;
    panel(out, 'metal', F, u - w, u + w, t - 0.018, t + 0.018, 0.08, color);
  }
}
/** Basement window behind a grille of forged bars. */
function grille(out, F, u, y0, y1, width, L) {
  const w = width / 2;
  panel(out, 'glass', F, u - w, u + w, y0, y1, 0.05, GLASS);
  if (L < 2) return;
  for (const y of [y0 + 0.18, y1 - 0.18]) panel(out, 'metal', F, u - w - 0.06, u + w + 0.06, y - 0.03, y + 0.03, 0.17, IRON);
  const n = L === 3 ? 9 : 4;
  for (let i = 0; i <= n; i++) {
    const t = u - w + (width * i) / n;
    if (L === 3) post(out, 'metal', F, t - 0.025, t + 0.025, y0 - 0.05, y1 + 0.1, 0.18, IRON);
    else panel(out, 'metal', F, t - 0.03, t + 0.03, y0, y1, 0.16, IRON);
  }
}
/** Railing of slim bars from a to b; both sides are drawn. */
function railing(out, a, b, L, step = 0.3, height = 1) {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(1, Math.round(len / (L === 3 ? step : 1.2))),
    F = facade([a[0], a[2]], [(b[0] - a[0]) / len, (b[2] - a[2]) / len]),
    y = (u) => a[1] + ((b[1] - a[1]) * u) / len,
    strip = (u0, u1, h0, h1) => {
      quad4(out, 'metal', F.P(u0, y(u0) + h0, 0.02), F.P(u1, y(u1) + h0, 0.02), F.P(u1, y(u1) + h1, 0.02), F.P(u0, y(u0) + h1, 0.02), IRON);
      quad4(out, 'metal', F.P(u1, y(u1) + h0, -0.02), F.P(u0, y(u0) + h0, -0.02), F.P(u0, y(u0) + h1, -0.02), F.P(u1, y(u1) + h1, -0.02), IRON);
    };
  strip(0, len, height - 0.07, height);
  strip(0, len, 0.12, 0.17);
  for (let i = 0; i <= n; i++) strip(Math.max(0, (len * i) / n - 0.02), Math.min(len, (len * i) / n + 0.02), 0, height);
}

/** Four wings round the court with one low roof that rises to a ridge in the middle of each wing. */
function wings(out, L) {
  const base = offset(outer, 0.05);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(outer[i], outer[(i + 1) % 4]),
      G = wallFace(base[i], base[(i + 1) % 4]),
      shade = Math.abs(F.normal[1]) > 0.5 && F.normal[1] > 0 ? YELLOW : YELLOW_SHADE;
    panel(out, 'granite', G, 0, G.length, FLOOR, PLINTH, 0, GRANITE);
    if (L >= 2) quad4(out, 'granite', G.P(0, PLINTH, 0), G.P(G.length, PLINTH, 0), F.P(F.length, PLINTH, 0), F.P(0, PLINTH, 0), GRANITE_PALE);
    panel(out, 'brick', F, 0, F.length, PLINTH, EAVE, 0, shade);
    if (L === 3) for (let u = 0.6; u < F.length; u += 1.1) panel(out, 'metal', F, u - 0.07, u + 0.07, EAVE - 0.42, EAVE - 0.28, 0.02, FRAME);
  }
  // The court corners in the order of the outer ones, so that every roof slope is one plane.
  const nearest = (p, list) => list.reduce((a, b) => (Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? b : a)),
    inside = outer.map((p) => nearest(p, court));
  for (let i = 0; i < 4; i++) {
    const F = wallFace(inside[(i + 1) % 4], inside[i]);
    panel(out, 'brick', F, 0, F.length, DECK - 0.3, EAVE, 0, COURT);
  }
  const ring = (r, y) => r.map(([x, z]) => [x, y, z]),
    loft = (lower, upper, slot, color) => {
      for (let i = 0; i < lower.length; i++) {
        const j = (i + 1) % lower.length;
        quad4(out, slot, lower[i], lower[j], upper[j], upper[i], color);
      }
    },
    out0 = L === 0 ? outer : offset(outer, 0.55),
    in0 = L === 0 ? inside : outer.map((p) => nearest(p, offset(inside, -0.45))),
    mid = outer.map((p, i) => [(p[0] + inside[i][0]) / 2, (p[1] + inside[i][1]) / 2]),
    y0 = L === 0 ? EAVE : FASCIA;
  if (L > 0) {
    loft(ring(outer, EAVE), ring(out0, EAVE), 'metal', EDGE);
    loft(ring(out0, EAVE), ring(out0, FASCIA - 0.12), 'metal', EDGE);
    loft(ring(out0, FASCIA - 0.12), ring(out0, FASCIA), 'metal', PATINA);
    loft(ring(in0, EAVE), ring(inside, EAVE), 'metal', EDGE);
    loft(ring(in0, FASCIA), ring(in0, EAVE), 'metal', EDGE);
  }
  loft(ring(out0, y0), ring(mid, RIDGE), 'roof', ROOF);
  loft(ring(mid, RIDGE), ring(in0, y0), 'roof', ROOF);
  if (L === 3) for (let x = -20; x < 24; x += 6.4) lathe(out, 'metal', [x, 43], [[18.6, 0.11, 0.11], [19.6, 0.11, 0.11], [19.62, 0.2, 0.2], [19.75, 0.2, 0.2]], 6, IRON);
}

/** Square tower over the corner towards Linnégatan, crowned by a gilt orb and cross. */
function tower(out, L) {
  const [x0, x1, z0, z1] = [17.4, 26.4, -46.6, -37.6],
    c = [(x0 + x1) / 2, (z0 + z1) / 2],
    ring = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]],
    ledge = offset(ring, 0.22);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]),
      G = wallFace(ledge[i], ledge[(i + 1) % 4]);
    if (L < 2) panel(out, 'brick', F, 0, F.length, 17.7, 25.5, 0, YELLOW);
    else {
      panel(out, 'brick', G, 0, G.length, 17.7, 19.5, 0, YELLOW);
      quad4(out, 'granite', G.P(0, 19.5, 0), G.P(G.length, 19.5, 0), F.P(F.length, 19.62, 0), F.P(0, 19.62, 0), GRANITE_PALE);
      panel(out, 'brick', F, 0, F.length, 19.5, 25.5, 0, YELLOW);
      if (L === 3) for (let u = 0.45; u < G.length; u += 0.75) panel(out, 'glass', G, u - 0.12, u + 0.12, 18.7, 19.3, 0.02, FRAME);
    }
    if (L >= 1) for (const u of [-3.1, 0, 3.1]) panel(out, 'glass', F, F.length / 2 + u - 0.28, F.length / 2 + u + 0.28, 23.8, 24.85, 0.04, IRON);
    const eave = offset(ring, L === 0 ? 0 : 0.45),
      a = eave[i],
      b = eave[(i + 1) % 4];
    if (L > 0) {
      const o = ring[i],
        p = ring[(i + 1) % 4];
      quad4(out, 'metal', [o[0], 25.5, o[1]], [p[0], 25.5, p[1]], [b[0], 25.5, b[1]], [a[0], 25.5, a[1]], EDGE);
      quad4(out, 'metal', [a[0], 25.5, a[1]], [b[0], 25.5, b[1]], [b[0], 25.75, b[1]], [a[0], 25.75, a[1]], EDGE);
    }
    const y = L === 0 ? 25.5 : 25.75;
    tri(out, 'roof', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], 30.4, c[1]], ROOF);
  }
  const sides = [5, 6, 10, 16][L],
    r = 0.95,
    cy = 31.95,
    ball = L === 0 ? [[31, 0.35, 0.35], [31.95, r, r], [32.9, 0.1, 0.1]] : Array.from({ length: L + 5 }, (_, i) => {
      const t = (i / (L + 4) - 0.5) * Math.PI * 0.96;
      return [cy + r * Math.sin(t), r * Math.cos(t), r * Math.cos(t)];
    });
  if (L > 0) lathe(out, 'metal', c, [[30.1, 0.45, 0.45], [30.35, 0.4, 0.4], [31.1, 0.24, 0.24]], 6, PATINA, { capTop: false });
  lathe(out, 'metal', c, ball, sides, GOLD);
  if (L >= 2) lathe(out, 'metal', c, [[cy - 0.12, r + 0.02, r + 0.02], [cy - 0.11, r + 0.08, r + 0.08], [cy + 0.11, r + 0.08, r + 0.08], [cy + 0.12, r + 0.02, r + 0.02]], sides, GOLD, { capTop: false });
  // Cross of slim rods whose arms lie along the ridge of the longer wing.
  const e = L === 0 ? 0.12 : 0.07;
  abox(out, 'metal', [c[0] - e, 32.85, c[1] - e], [c[0] + e, 35.1, c[1] + e], GOLD);
  if (L >= 1) abox(out, 'metal', [c[0] - e, 34.15 - e, c[1] - 1], [c[0] + e, 34.15 + e, c[1] + 1], GOLD);
}

/** Entrance front to Narvavägen: eight tall windows, the basement row, the portal and its sculptures. */
function front(out, L) {
  const F = facade([0, FRONT + 0.02], [1, 0]);
  for (let i = 0; i < 8; i++) pane(out, F, -23.63 + 6.75 * i, 11.3, 15.55, 1.75, L, { rows: 8, transom: 13.45 });
  if (L < 1) {
    panel(out, 'glass', F, DOOR - 1.15, DOOR + 1.15, SILL, 6.2, 0.06, GLASS);
    return;
  }
  const B = facade([0, FRONT + 0.08], [1, 0]);
  for (let i = 0; i < 14; i++) grille(out, B, -26.05 + 2.52 * i, 1.05, 2.12, 1.5, L);
  for (const x of [14.85, 17.35, 19.86, 24.95]) grille(out, B, x, 1.05, 2.12, 1.35, L);
  // Grilled door at street level, the step-free entrance.
  grille(out, B, 22.42, 0.1, 2.14, 1.45, L);
  // Portal in a rough granite frame with glazed doors.
  const w = 1.62;
  if (L >= 2) {
    fbox(out, 'granite', F, DOOR - w, DOOR - w + 0.45, SILL - 0.4, 6.75, 0, 0.42, GRANITE);
    fbox(out, 'granite', F, DOOR + w - 0.45, DOOR + w, SILL - 0.4, 6.75, 0, 0.42, GRANITE);
    fbox(out, 'granite', F, DOOR - w, DOOR + w, 6.24, 6.76, 0, 0.44, GRANITE_PALE, { bottom: true });
    course(out, 'metal', F, DOOR - w, DOOR + w, 6.76, 6.82, 0.55, IRON);
  } else fbox(out, 'granite', F, DOOR - w, DOOR + w, SILL, 6.8, 0, 0.1, GRANITE);
  panel(out, 'glass', F, DOOR - 1.17, DOOR + 1.17, SILL, 6.24, L >= 2 ? 0.08 : 0.14, GLASS);
  if (L >= 2) {
    panel(out, 'metal', F, DOOR - 1.17, DOOR + 1.17, 4.55, 4.68, 0.12, IRON);
    for (const u of [-1.13, -0.28, 0.14, 1.13]) panel(out, 'metal', F, DOOR + u - 0.05, DOOR + u + 0.05, SILL, 4.6, 0.12, IRON);
  }
  // Bronze ship over the door and four iron figures beside it, as simplified plates.
  const plate = (points, x, y, d, color) => {
    fan(out, 'metal', points.map(([u, v]) => F.P(x + u, y + v, d)), color);
    if (L === 3)
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length];
        quad4(out, 'metal', F.P(x + a[0], y + a[1], 0), F.P(x + b[0], y + b[1], 0), F.P(x + b[0], y + b[1], d), F.P(x + a[0], y + a[1], d), color);
      }
  };
  plate([[-0.75, 0.3], [-0.2, 0], [0.55, 0.05], [1, 0.45], [0.6, 0.5], [-0.65, 0.5]], DOOR + 0.05, 7.45, 0.55, BRONZE);
  plate([[-0.42, 0.45], [0.42, 0.5], [0.6, 2], [-0.62, 1.95]], DOOR + 0.1, 7.45, 0.45, BRONZE);
  if (L >= 2) plate([[-1, 0.35], [-0.72, 0.28], [-0.62, 0.5], [-0.95, 0.85]], DOOR + 0.05, 7.45, 0.5, BRONZE);
  for (const x of [-17.3, -6, 5.5, 18.6]) {
    plate([[-0.12, 0], [0.16, 0], [0.3, 0.75], [0.2, 1.15], [-0.22, 1.15], [-0.26, 0.6]], x, 3.2, 0.3, BRONZE);
    plate([[-0.12, 1.15], [0.12, 1.15], [0.16, 1.4], [0, 1.6], [-0.16, 1.4]], x, 3.2, 0.34, BRONZE);
    if (L >= 2) plate([[-0.42, 0.72], [-0.2, 0.62], [-0.2, 0.95], [-0.36, 1.06]], x, 3.2, 0.36, BRONZE);
  }
  grille(out, F, -22.1, 4.1, 5.6, 1.15, L);
}

/** Pyramid of steps to the door, a landing and a broad lower flight. */
function stairs(out, L) {
  const z0 = FRONT + 0.05,
    count = [2, 4, 10, 10][L],
    lower = [1, 2, 5, 5][L],
    rise = 1.75 / count,
    low = -2.2;
  const block = (hw0, hw1, z, y, c) => {
    quad4(out, 'granite', [c - hw0, y, z], [c + hw1, y, z], [c + hw1, y, z0], [c - hw0, y, z0], GRANITE_PALE);
    quad4(out, 'granite', [c - hw0, y - 0.6, z], [c + hw1, y - 0.6, z], [c + hw1, y, z], [c - hw0, y, z], GRANITE);
    quad4(out, 'granite', [c + hw1, y - 0.6, z], [c + hw1, y - 0.6, z0], [c + hw1, y, z0], [c + hw1, y, z], GRANITE);
    quad4(out, 'granite', [c - hw0, y - 0.6, z0], [c - hw0, y - 0.6, z], [c - hw0, y, z], [c - hw0, y, z0], GRANITE);
  };
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    block(1.75 + 2.3 * t, 1.75 + 2.3 * t, z0 + 1.1 + 3.4 * t, SILL - rise * i, DOOR);
  }
  // Landing and lower flight; the ground falls towards the south, so its last steps show only there.
  const top = SILL - 1.75,
    fall = 1 / lower;
  for (let i = 0; i < lower; i++) {
    const z = z0 + 6.4 + 0.42 * i * (5 / lower),
      y = top - fall * i,
      x0 = DOOR - 7 - (i === lower - 1 ? 0.2 : 0),
      x1 = DOOR + 5.4;
    quad4(out, 'granite', [x0, y, z], [x1, y, z], [x1, y, z0 + 0.1], [x0, y, z0 + 0.1], GRANITE_PALE);
    const b = i === lower - 1 ? low : y - fall - 0.1;
    quad4(out, 'granite', [x0, b, z], [x1, b, z], [x1, y, z], [x0, y, z], GRANITE);
    quad4(out, 'granite', [x1, low, z], [x1, low, z0], [x1, y, z0], [x1, y, z], GRANITE);
    quad4(out, 'granite', [x0, low, z0], [x0, low, z], [x0, y, z], [x0, y, z0], GRANITE);
  }
  if (L < 2) return;
  for (const s of [-1, 1]) {
    railing(out, [DOOR + s * 1.72, SILL, z0 + 0.45], [DOOR + s * 1.72, SILL, z0 + 1.1], L, 0.65, 0.95);
    railing(out, [DOOR + s * 2.35, SILL - 0.2, z0 + 1.3], [DOOR + s * 2.35, top, z0 + 4.7], L, 1.1, 0.95);
    railing(out, [DOOR + s * 2.6, top, z0 + 6.2], [DOOR + s * 2.6, top - 1, z0 + 8.3], L, 1, 0.95);
  }
}

/** Side to Linnégatan: five tall windows, then three storeys of smaller ones up to the tower. */
function north(out, L) {
  const F = facade([RIGHT + 0.02, FRONT], [0, -1]),
    B = facade([RIGHT + 0.09, FRONT], [0, -1]),
    at = (z) => FRONT - z,
    axes = Array.from({ length: 17 }, (_, k) => 33.1 - 4.22 * k);
  for (let i = 0; i < 5; i++) pane(out, F, at(31.2 - 6.75 * i), 11.3, 15.6, 1.65, L, { rows: 8, transom: 13.45 });
  for (const [k, z] of axes.entries()) {
    if (k >= 8) {
      pane(out, F, at(z), 13.85, 15.55, 1.2, L, { rows: 3 });
      pane(out, F, at(z), 8.65, 11.35, 1.2, L, { rows: 5, transom: 10.5 });
    }
    // The first six ground-floor openings are closed with plain panels.
    if (k < 6) {
      if (L >= 1) panel(out, 'metal', F, at(z) - 0.55, at(z) + 0.55, 3.95, 6.05, 0.04, PANEL);
    } else pane(out, F, at(z), 3.95, 6.05, 1.2, L, { rows: 4 });
    if (L >= 1 && k < 15) grille(out, B, at(z), k < 9 ? 1.05 : 1.45, 2.12, 1.25, L);
  }
  if (L >= 2) for (const z of [43.2, 41.4, 39.6, 37.8]) panel(out, 'glass', F, at(z) - 0.22, at(z) + 0.22, 3.15, 3.85, 0.04, GLASS);
}

/** West front: a high row of windows in the middle and one pointed window under the tower. */
function west(out, L) {
  const F = facade([RIGHT, BACK - 0.16], [-1, 0]),
    at = (x) => RIGHT - x;
  for (let i = 0; i < 6; i++) pane(out, F, at(9 - 3.6 * i), 11.6, 14.6, 1.5, L, { rows: 6, transom: 13.4 });
  const u = at(21.9),
    n = L >= 2 ? 5 : 2,
    arch = (w, y0, spring, rise) => {
      const side = Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        return [w * (1 - t * t * 0.55 - t * 0.45), spring + rise * Math.sin((t * Math.PI) / 2)];
      });
      return [[-w, y0], [w, y0], ...side, ...side.slice(0, -1).toReversed().map(([a, b]) => [-a, b])];
    };
  if (L >= 1) fan(out, 'granite', arch(1.6, 5.7, 10.6, 3).map(([a, b]) => F.P(u + a, b, 0.04)), GRANITE_PALE);
  fan(out, 'glass', arch(1.25, 6, 10.6, 2.45).map(([a, b]) => F.P(u + a, b, 0.08)), GLASS);
  if (L >= 2) {
    for (const s of [-0.42, 0.42]) panel(out, 'metal', F, u + s - 0.06, u + s + 0.06, 6, 11.9, 0.12, FRAME);
    for (const y of [7.5, 9, 10.5]) panel(out, 'metal', F, u - 1.24, u + 1.24, y - 0.05, y + 0.05, 0.12, FRAME);
  }
}

/** Side towards the barracks, where only the row under the eaves shows over the connecting wings. */
function south(out, L) {
  const F = facade([LEFT - 0.12, BACK], [0, 1]);
  for (let i = 0; i < 9; i++) pane(out, F, 42.4 - 10.1 * i - BACK, 13.45, 15.4, 1.5, L, { rows: 3 });
}

/** The great court with its lawn and pool, French windows, frieze and low glazed galleries. */
function courtyard(out, L) {
  const [cx0, cx1, cz0, cz1] = [-13.1, 15.8, -35.85, 36],
    S = facade([-13.02, 36], [0, -1]),
    N = facade([15.74, -35.85], [0, 1]),
    E = facade([15.8, 35.95], [-1, 0]),
    W = facade([-13.1, -35.78], [1, 0]);
  quad4(out, 'lawn', [cx0, DECK, cz1], [cx1, DECK, cz1], [cx1, DECK, cz0], [cx0, DECK, cz0], LAWN);
  // French windows on the long southern wall, small windows above and openings below.
  const storeys = (F, axes, ground) => {
    for (const [k, u] of axes.entries()) {
      pane(out, F, u, 13.65, 15.9, 1.6, L, { rows: 3, color: COURT_FRAME });
      pane(out, F, u, 7.5, 11.4, 1.6, L, { rows: 6, transom: 10.4, color: COURT_FRAME });
      if (ground && L >= 1) for (const s of [-1.25, 1.25]) pane(out, F, u + s, 2.6, 5.4, 1.5, L, { lights: 1, rows: 2, color: COURT_FRAME });
      if (ground && L >= 2) {
        const relief = [2, 5, 8, 11].includes(k);
        fbox(out, 'granite', F, u - 1.05, u + 1.05, 7.28, 7.4, 0, relief ? 0.7 : 0.32, GRANITE_PALE, { bottom: true });
        const d = relief ? 0.68 : 0.3,
          p = (a, b) => F.P(u + a, 7.4, b);
        railing(out, p(-1.03, d), p(1.03, d), L, 0.19, 1);
        if (relief) {
          railing(out, p(-1.03, 0), p(-1.03, d), L, 0.19, 1);
          railing(out, p(1.03, d), p(1.03, 0), L, 0.19, 1);
          // One of the four stucco reliefs, reduced to a raised field.
          fan(out, 'granite', [[-1.2, 11.9], [0.9, 11.7], [1.25, 12.5], [1.1, 13.15], [-0.1, 13.3], [-1.05, 12.95]].map(([a, b]) => F.P(u + a, b, 0.14)), STUCCO);
        }
      }
    }
  };
  storeys(S, Array.from({ length: 14 }, (_, k) => 1.95 + 5.2 * k), true);
  storeys(W, [4.3, 9.4, 14.5, 19.6], false);
  // North wing over its gallery: the three-storey part only.
  for (let i = 0; i < 8; i++) {
    const u = 3 + 4.6 * i;
    pane(out, N, u, 13.65, 15.7, 1.4, L, { rows: 3, color: COURT_FRAME });
    pane(out, N, u, 8.6, 11.35, 1.4, L, { rows: 5, transom: 10.4, color: COURT_FRAME });
  }
  // Blank wall of the great hall with a corbelled frieze and an arched door to the terrace.
  if (L >= 1) {
    const run = 28.8;
    course(out, 'brick', E, 0, run, 16.55, EAVE, 0.14, COURT);
    const step = L === 3 ? 1.12 : 2.24;
    if (L >= 2) for (let u = 0.5; u < run; u += step) fbox(out, 'brick', E, u - 0.17, u + 0.17, 16, 16.55, 0, 0.13, COURT_DARK, { bottom: true });
    const u = 15.8 + 5.9,
      n = 8,
      arch = (r, y) => [[u - r, y], [u + r, y], ...Array.from({ length: n + 1 }, (_, i) => [u + r * Math.cos((i / n) * Math.PI), 9.7 + r * Math.sin((i / n) * Math.PI)])];
    if (L >= 2) fan(out, 'brick', arch(0.95, 7.3).map(([a, b]) => E.P(a, b, 0.05)), COURT_DARK);
    fan(out, 'glass', arch(0.65, 7.3).map(([a, b]) => E.P(a, b, 0.09)), GLASS);
  }
  // Glazed galleries along the hall and the north wing, both with a terrace on top.
  const gallery = (F, length, depth, y, bays) => {
    panel(out, 'granite', F, 0, length, DECK - 0.2, y, 0, GRANITE);
    quad4(out, 'roof', F.P(0, y + 0.35, 0.3), F.P(length, y + 0.35, 0.3), F.P(length, y + 0.35, -depth), F.P(0, y + 0.35, -depth), PATH);
    fbox(out, 'metal', F, 0, length, y - 0.05, y + 0.34, 0, 0.3, EDGE, { bottom: true });
    for (let i = 0; i < bays; i++) {
      const u = (length * (i + 0.5)) / bays,
        w = length / bays - 0.75;
      panel(out, 'glass', F, u - w / 2, u + w / 2, DECK + 0.35, y - 0.75, 0.05, GLASS);
      if (L < 2) continue;
      panel(out, 'metal', F, u - w / 2, u + w / 2, y - 1.6, y - 1.5, 0.09, COURT_FRAME);
      for (const s of [-1 / 6, 1 / 6]) panel(out, 'metal', F, u + s * w - 0.04, u + s * w + 0.04, DECK + 0.35, y - 0.75, 0.09, COURT_FRAME);
    }
    if (L >= 2) railing(out, F.P(0, y + 0.35, 0.2), F.P(length, y + 0.35, 0.2), L, 0.35, 1);
  };
  gallery(facade([11.6, 32], [-1, 0]), 24.6, 4, 6.75, 8);
  gallery(facade([11.6, -29.5], [0, 1]), 61.5, 4.2, 6.75, 20);
  // Lower rooms at the north-western corner of the court.
  fbox(out, 'brick', facade([7.3, -29.5], [1, 0]), 0, 4.3, DECK - 0.2, 7.1, -6.3, 0, COURT);
  panel(out, 'brick', facade([7.3, -35.8], [0, 1]), 0, 6.3, DECK - 0.2, 7.1, 0.01, COURT);
  if (L >= 1) {
    const [a, b, c, d] = [[7.4, 3.9, -21], [11.55, 6.4, -21], [11.55, 6.4, -29.4], [7.4, 3.9, -29.4]];
    quad4(out, 'glass', a, b, c, d, GLASS);
    quad4(out, 'granite', [7.4, DECK, -29.4], [7.4, DECK, -21], a, d, GRANITE);
    fan(out, 'granite', [[7.4, DECK, -21], [11.55, DECK, -21], b, a], GRANITE);
  }
  if (L < 1) return;
  // Paths round the lawn and the long pool at the western end.
  const path = (x0, x1, z0, z1, y, slot, color) => quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  path(-13, -10.6, -35.7, 31.9, DECK + 0.04, 'granite', PATH);
  path(-10.6, 11.5, 29.6, 31.9, DECK + 0.04, 'granite', PATH);
  path(9.2, 11.5, -20.8, 29.6, DECK + 0.04, 'granite', PATH);
  const [bx, bz] = fit.court.basin;
  abox(out, 'granite', [bx - 3.25, DECK, bz - 5], [bx + 3.25, DECK + 0.25, bz + 5], GRANITE_PALE, { bottom: false });
  path(bx - 2.95, bx + 2.95, bz - 4.7, bz + 4.7, DECK + 0.29, 'glass', WATER);
  if (L >= 2) {
    // Round bed with rings of stones on the lawn before the gallery.
    const c = [1.5, 20.5];
    lathe(out, 'lawn', c, [[DECK, 5, 5], [DECK + 0.05, 4.9, 4.9]], 20, rgb('5a4436'));
    for (const r of L === 3 ? [4.6, 3.6, 2.6, 1.6] : [4.6])
      for (let i = 0; i < 24; i++) {
        const t = (i / 24) * 2 * Math.PI;
        abox(out, 'granite', [c[0] + r * Math.cos(t) - 0.12, DECK, c[1] + r * Math.sin(t) - 0.12], [c[0] + r * Math.cos(t) + 0.12, DECK + 0.18, c[1] + r * Math.sin(t) + 0.12], GRANITE_PALE, { bottom: false });
      }
  }
}

function build(out, L) {
  wings(out, L);
  tower(out, L);
  front(out, L);
  stairs(out, L);
  north(out, L);
  west(out, L);
  south(out, L);
  courtyard(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
