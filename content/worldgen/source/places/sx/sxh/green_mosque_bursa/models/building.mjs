/**
 * Yeşil Cami, the Green Mosque of Bursa, 1412–1420: a marble block without a porch, its front carved round a portal
 * under a hood of stalactites; two lead domes of one size in a row on pink octagonal drums, the first with a lantern;
 * a lower hall towards Mecca behind, small domes over the side rooms, and two brick minarets on the front corners.
 *
 * Frame (footprint.json): origin in the middle of the mapped block, +X along the front, +Z the entrance (north-north-west);
 * Y = 0 is the path at the portal. Plan from the map. Heights come from cameras fitted to the mapped corners in a view
 * from behind and a long view from the west, and the front's own height from a photograph of its corner.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, alem, course, cut, domeRows, facade, fan, fbox, flat, lattice, ngon, outline, pick, quad4, rect, rgb, seams, shape, sidesOf, slope, surround, tri, turned, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.8 },
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.78 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  metal: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_marble', roughness: 0.9 },
};

const MARBLE = rgb('cdcac2'),
  PALE = rgb('dad6cb'),
  CARVED = rgb('c9bfa9'),
  SHADE = rgb('a9a498'),
  STONE = rgb('bdb9ad'),
  PINK = rgb('d2a49d'),
  SAW = rgb('6e5047'),
  LEAD = rgb('878e90'),
  LEADED = rgb('71797d'),
  BRICK = rgb('d09484'),
  RING = rgb('b98374'),
  TOWER = rgb('b4a88f'),
  DARK = rgb('1c2123'),
  VOID = rgb('3a3a38'),
  PLASTER = rgb('d6cfb8'),
  NAVY = rgb('2a3040'),
  GOLD = rgb('c39a3f'),
  GRILLE = rgb('6d2f22'),
  CURTAIN = rgb('24352f'),
  WOOD = rgb('5b2a22'),
  COPPER = rgb('b0744a');

const X = 18.7, // half the front
  FRONT = 15.76,
  BACK = -16.14,
  EAVE = 12.8,
  W = 9.75, // half the prayer hall
  END = -25.47,
  HALL = 15.97, // its eave
  BASE = -2.4;

/** Everything that stands twice, on both sides of the middle. */
const both = (f) => { f(1); f(-1); };
/** A flat frame round a rectangular hole. */
function plaque(out, slot, F, u, w, y0, y1, hole, d, color) {
  const [a, b] = [u - w / 2, u + w / 2], [c, e] = [hole.u - hole.w / 2, hole.u + hole.w / 2];
  flat(out, slot, F, a, c, y0, y1, d, color);
  flat(out, slot, F, e, b, y0, y1, d, color);
  flat(out, slot, F, c, e, y0, hole.y, d, color);
  flat(out, slot, F, c, e, hole.y + hole.h, y1, d, color);
}
const disc = (out, slot, F, u, y, r, n, d, color) => fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d)), color);

/** The carved window of the ground floor: a moulded frame, a field of relief with a pointed arch, an iron grille. */
const sashes = (u) => ({ u, y: 1.78, w: 1.18, h: 2.15, back: DARK, bars: [3, 6], barColor: GRILLE, bar: 0.07, depth: 0.45 });
function carved(out, detail, F, u, { top = 6.55, w = 3.3, colour = CARVED } = {}) {
  const o = sashes(u);
  if (detail < 2) { flat(out, 'trim', F, u - 1.15, u + 1.15, 1.35, top - 0.35, 0.03, colour); return flat(out, 'glass', F, u - 0.6, u + 0.6, 1.8, 3.9, 0.06, VOID); }
  const box = { u, y: 1.3, w: w - 0.7, h: top - 1.65 };
  plaque(out, 'trim', F, u, w - 0.7, 1.3, top - 0.35, { ...o, w: o.w + 0.36, y: o.y - 0.16, h: o.h + 0.34 }, 0.05, colour);
  surround(out, F, box, 0, { w: 0.34, d: 0.17, color: PALE, foot: true });
  surround(out, F, o, 0, { w: 0.18, d: 0.12, color: PALE, foot: true });
  if (detail < 3) return;
  // The pointed arch with its band, medallions and the panels beside the window.
  const arch = { u, y: 4.3, w: w - 1.55, h: (w - 1.55) * 0.66, head: 'point' };
  shape(out, 'trim', F, outline(arch, 7), 0.075, rgb('b9ae95'));
  surround(out, F, arch, 7, { w: 0.3, d: 0.13, color: PALE });
  for (const [a, y] of [[0, arch.y + arch.h + 0.17], [-w / 2 + 0.6, 4.35], [w / 2 - 0.6, 4.35], [-w / 2 + 0.57, 1.55], [w / 2 - 0.57, 1.55]]) disc(out, 'trim', F, u + a, y, 0.17, 8, 0.16, MARBLE);
  for (const s of [-1, 1]) for (const [y0, y1] of [[1.85, 2.85], [3, 4.1]]) fbox(out, 'trim', F, u + s * (w / 2 - 0.58) - 0.15, u + s * (w / 2 - 0.58) + 0.15, y0, y1, 0.05, 0.1, PALE);
}

/** Half of the front, from the portal's pier to the corner; s = +1 on +X. */
function wing(out, detail, s) {
  const F = facade([0, FRONT], [1, 0]), a = 4.45, b = 17.55, U = (u) => s * u, span = (p, q) => [Math.min(U(p), U(q)), Math.max(U(p), U(q))];
  const inner = 6.95, outer = 14.75, mid = 10.85;
  const loggia = (u, back) => ({ u: U(u), y: 7.85, w: 2.1, h: 2.6, head: 'seg', rise: 0.55, depth: 1.5, back, backSlot: 'plaster', cheek: back === DARK ? VOID : PLASTER });
  const slits = [12.95, 14.4, 15.75].map((u) => ({ u: U(u), y: 11.95, w: 0.2, h: 0.62, back: DARK, depth: 0.5 }));
  const niche = { u: U(mid), y: 0.9, w: 1.1, h: 3.35, head: 'keel', rise: 1.35, depth: 0.55, back: CARVED, backSlot: 'trim', cheek: CARVED };
  wall(out, detail, 'marble', F, span(a, b), BASE, EAVE, [sashes(U(inner)), sashes(U(outer)), niche, loggia(inner, DARK), loggia(outer, PLASTER), ...(detail > 1 ? slits : [])], MARBLE);
  carved(out, detail, F, U(inner));
  carved(out, detail, F, U(outer));
  if (detail < 2) return;
  // Niche: frame and carved spandrel.
  surround(out, F, { ...niche, h: 3.6, head: 'flat', w: 1.5 }, 0, { w: 0.24, d: 0.15, color: PALE });
  for (const e of [-1, 1]) flat(out, 'trim', F, U(mid) + (e < 0 ? -0.75 : 0.55), U(mid) + (e < 0 ? -0.55 : 0.75), 0.9, 4.5, 0.04, CARVED);
  // Loggias: frame, parapet of pierced stars.
  for (const u of [inner, outer]) {
    surround(out, F, { u: U(u), y: 7.75, w: 2.35, h: 3.05 }, 0, { w: 0.2, d: 0.12, color: PALE, foot: true });
    fbox(out, 'trim', F, U(u) - 1.05, U(u) + 1.05, 7.85, 8.85, -0.22, -0.1, PALE);
    if (detail > 2) lattice(out, 'paint', F, U(u) - 0.98, U(u) + 0.98, 7.92, 8.75, -0.09, 9, 4, VOID);
    fbox(out, 'trim', F, U(u) - 1.35, U(u) + 1.35, 7.35, 7.5, 0, 0.1, PALE);
  }
  // The strip over the niche with its bracket, the mouldings between.
  fbox(out, 'marble', F, ...span(mid - 0.52, mid + 0.52), 8.15, 11.7, 0, 0.1, MARBLE);
  fbox(out, 'trim', F, ...span(mid - 0.5, mid + 0.5), 7.65, 8.2, 0, 0.42, PALE, { bottom: true });
  fbox(out, 'trim', F, ...span(mid - 0.38, mid + 0.38), 7.35, 7.65, 0, 0.26, PALE, { bottom: true });
  fbox(out, 'trim', F, ...span(a, mid - 2.05), 11.62, 11.76, 0, 0.09, PALE);
  fbox(out, 'trim', F, ...span(mid + 0.52, b), 11.62, 11.76, 0, 0.09, PALE);
  fbox(out, 'trim', F, ...span(inner + 1.65, outer - 1.65), 6.35, 6.6, 0, 0.13, PALE);
  fbox(out, 'trim', F, ...span(a, b), 6.95, 7.08, 0, 0.08, PALE);
  // Water spouts under the eave.
  if (detail > 2) for (const u of [mid - 0.42, mid + 0.42]) fbox(out, 'paint', F, U(u) - 0.1, U(u) + 0.1, 11.95, 12.4, 0, 0.4, DARK, { bottom: true });
}

/** The portal: two piers, bands of script and leaves, the stepped hood and the door under a gilded inscription. */
function portal(out, detail) {
  const F = facade([0, FRONT], [1, 0]), bay = 3.2;
  both((s) => {
    const [a, b] = [Math.min(s * bay, s * 4.45), Math.max(s * bay, s * 4.45)];
    fbox(out, 'marble', F, a, b, BASE, EAVE - 0.1, -1.9, 0.32, MARBLE);
    if (detail > 1) { fbox(out, 'trim', F, a + 0.1, b - 0.1, 7.9, 8.5, 0.32, 0.68, PALE, { bottom: true }); fbox(out, 'trim', F, a + 0.2, b - 0.2, 7.55, 7.9, 0.32, 0.52, PALE, { bottom: true }); }
  });
  // Half widths of the hood's opening, tier by tier.
  const tiers = [[5.35, 1.87], [6.05, 1.7], [6.75, 1.62], [7.45, 1.42], [8.1, 1.15], [8.7, 0.88], [9.2, 0.62], [9.65, 0.42], [10.1, 0.2], [10.45, 0]];
  if (detail < 2) {
    flat(out, 'trim', F, -bay, bay, BASE, EAVE, 0, CARVED);
    shape(out, 'trim', F, [[-1.87, 5.35], ...tiers.slice(2, 9).filter((_, i) => i % 2 === 0).map(([y, w]) => [-w, y]), [0, 10.45], ...tiers.slice(2, 9).filter((_, i) => i % 2 === 0).reverse().map(([y, w]) => [w, y]), [1.87, 5.35]], 0.05, SHADE);
    flat(out, 'paint', F, -1.87, 1.87, 4.3, 5, 0.06, rgb('6b5a38'));
    return flat(out, 'paint', F, -1.45, 1.45, 0.1, 4.1, 0.06, DARK);
  }
  // The carved face, stepped round the hood; bands of script as raised frames.
  both((s) => {
    const strip = (w0, w1, y0, y1) => flat(out, 'trim', F, Math.min(s * w0, s * w1), Math.max(s * w0, s * w1), y0, y1, 0, CARVED);
    strip(1.87, bay, BASE, 5.35);
    for (let i = 0; i + 1 < tiers.length; i++) strip(tiers[i][1], bay, tiers[i][0], tiers[i + 1][0]);
    strip(0, bay, 10.45, EAVE - 0.1);
    for (const [w, y, t, d] of [[3.2, 12.3, 0.3, 0.26], [2.62, 11.75, 0.2, 0.14], [2.12, 11.2, 0.12, 0.08]]) {
      const c = t > 0.25 ? PALE : MARBLE;
      fbox(out, 'trim', F, Math.min(s * (w - t), s * w), Math.max(s * (w - t), s * w), 0.75, y, 0, d, c);
      fbox(out, 'trim', F, s < 0 ? -w : 0, s < 0 ? 0 : w, y - t, y, 0, d, c, { bottom: true });
    }
    // Slim columns at the corners of the recess and the benches in it.
    const n = pick(detail, 0, 0, 6, 10);
    turned(out, 'trim', [s * 1.8, FRONT - 0.12], [[0.8, 0.17], [1, 0.12], [4.9, 0.12], [5.1, 0.19], [5.35, 0.19]], n, PALE);
    fbox(out, 'trim', F, s < 0 ? -1.87 : 1.42, s < 0 ? -1.42 : 1.87, -0.4, 0.8, -1.5, 0.15, PALE);
  });
  const D = 1.6;
  // Recess under the hood: cheeks with little niches, the wall with the door, the inscription running round.
  both((s) => {
    const G = s > 0 ? facade([1.87, FRONT], [0, -1]) : facade([-1.87, FRONT - D], [0, 1]);
    wall(out, detail, 'marble', G, [0, D], -0.4, 5.35, [{ u: D / 2 + (s > 0 ? 0.05 : -0.05), y: 1, w: 0.75, h: 2.6, head: 'keel', depth: 0.3, back: SHADE, backSlot: 'marble' }], MARBLE);
    flat(out, 'paint', G, 0, D, 4.3, 5, 0.05, NAVY);
    for (const y of [4.36, 4.6, 4.84]) flat(out, 'metal', G, 0.05, D - 0.05, y, y + 0.1, 0.07, GOLD);
  });
  const B = facade([0, FRONT - D], [1, 0]);
  wall(out, detail, 'marble', B, [-1.87, 1.87], -0.4, 5.35, [{ u: 0, y: 0.12, w: 2.8, h: 3.95, depth: 0.35, back: DARK, backSlot: 'paint' }], MARBLE);
  fbox(out, 'paint', B, -1.38, 1.38, 2.05, 4.03, -0.33, -0.2, CURTAIN, { bottom: true });
  both((s) => fbox(out, 'paint', B, s < 0 ? -1.38 : 0.85, s < 0 ? -0.85 : 1.38, 0.14, 2.05, -0.33, -0.2, CURTAIN));
  surround(out, B, { u: 0, y: 0.12, w: 2.8, h: 3.95 }, 0, { w: 0.16, d: 0.08, color: PALE });
  flat(out, 'paint', B, -1.85, 1.85, 4.3, 5, 0.05, NAVY);
  for (const y of [4.36, 4.6, 4.84]) flat(out, 'metal', B, -1.75, 1.75, y, y + 0.1, 0.07, GOLD);
  fbox(out, 'trim', B, -1.87, 1.87, 5.02, 5.35, 0, 0.12, PALE, { bottom: true });
  // The hood: rings of cells, each tier smaller and further forward than the one below.
  const cells = pick(detail, 0, 0, 5, 9), ring = (w, dep, k) => Array.from({ length: cells * 2 + 1 }, (_, i) => { const t = (i / (cells * 2)) * Math.PI, r = i % 2 ? 0.84 : 1; return F.P(-Math.cos(t) * w * (i === 0 || i === cells * 2 ? 1 : r), k, -Math.sin(t) * dep * r - 0.02); });
  for (let i = 0; i + 1 < tiers.length; i++) {
    const [y0, w0] = tiers[i], [y1, w1] = tiers[i + 1], dep = D * Math.pow(w0 / 1.87, 1.1), next = D * Math.pow(Math.max(w1, 0.02) / 1.87, 1.1), c = i % 2 ? PALE : MARBLE;
    const lo = ring(w0, dep, y0), hi = ring(w0, dep, y1 - 0.12), over = ring(Math.max(w1, 0.02), next, y1);
    for (let k = 0; k + 1 < lo.length; k++) { quad4(out, 'trim', lo[k], lo[k + 1], hi[k + 1], hi[k], c); quad4(out, 'trim', hi[k], hi[k + 1], over[k + 1], over[k], SHADE); }
    // The face closes against the slanting edge of the tier; under the first tier a ceiling fills the corners of the recess.
    both((s) => tri(out, 'trim', F.P(s * w0, y1 - 0.12), F.P(s * w0, y1), F.P(s * w1, y1), CARVED));
    if (i === 0) for (let k = 0; k + 1 < lo.length; k++) quad4(out, 'trim', lo[k], lo[k + 1], [lo[k + 1][0], y0, FRONT - D], [lo[k][0], y0, FRONT - D], SHADE);
  }
  if (detail > 2) { const G = facade([0, FRONT - D * 0.86], [1, 0]); fbox(out, 'trim', G, -0.42, 0.42, 5.4, 6.25, 0, 0.1, PALE); lattice(out, 'paint', G, -0.34, 0.34, 5.47, 6.18, 0.11, 5, 5, DARK); }
}

/** The west and east walls, the corners and the hall towards Mecca. */
function body(out, detail) {
  wing(out, detail, 1);
  wing(out, detail, -1);
  portal(out, detail);
  both((s) => {
    // Corner pier of the front.
    const F = facade([0, FRONT], [1, 0]);
    fbox(out, 'marble', F, Math.min(s * 17.55, s * X), Math.max(s * 17.55, s * X), BASE, EAVE, -1.2, 0.3, MARBLE);
    if (detail > 1) { fbox(out, 'trim', F, Math.min(s * 17.65, s * (X + 0.28)), Math.max(s * 17.65, s * (X + 0.28)), 7.9, 8.5, -0.9, 0.62, PALE, { bottom: true }); }
    // Side wall: three carved windows and three pierced ones over them.
    const G = s > 0 ? wallFace([X, FRONT], [X, BACK]) : wallFace([-X, BACK], [-X, FRONT]), U = (z) => (s > 0 ? FRONT - z : z - BACK);
    const lows = [9, -1, -10];
    wall(out, detail, 'ashlar', G, [0, G.length], BASE, EAVE, [...lows.map((z) => sashes(U(z))), ...lows.map((z) => ({ u: U(z), y: 8, w: 0.95, h: 2.05, head: 'point', back: PALE, backSlot: 'trim', depth: 0.25 }))], STONE);
    for (const z of lows) {
      carved(out, detail, G, U(z), { w: 3, colour: rgb('c3bba8') });
      if (detail > 2) lattice(out, 'paint', G, U(z) - 0.4, U(z) + 0.4, 8.06, 9.5, -0.2, 4, 8, VOID);
    }
    if (detail > 1) fbox(out, 'trim', G, 1.1, G.length, 6.95, 7.08, 0, 0.08, PALE);
    // Back wall of the side rooms, its eave climbing towards the hall.
    const [p, q] = s > 0 ? [[X, BACK], [W, BACK]] : [[-W, BACK], [-X, BACK]], H = wallFace(p, q), L = H.length, rake = s > 0 ? [[0, EAVE], [L, HALL]] : [[0, HALL], [L, EAVE]];
    wall(out, detail, 'ashlar', H, [0, L], BASE, rake, [{ u: L / 2, y: 8.7, w: 0.95, h: 1.5, head: 'point', back: PALE, backSlot: 'trim', depth: 0.25 }, { ...sashes(L / 2), h: 2 }], STONE);
    if (detail > 1) { const e = 0.42; for (const [d, y, t] of [[0.32, 0.22, 0.24]]) quad4(out, 'trim', H.P(0, rake[0][1] - y - t, d), H.P(L, rake[1][1] - y - t, d), H.P(L, rake[1][1], d + 0.1), H.P(0, rake[0][1], d + 0.1), PALE); quad4(out, 'trim', H.P(L, rake[1][1] - e, 0), H.P(L, rake[1][1] - e, 0.32), H.P(0, rake[0][1] - e, 0.32), H.P(0, rake[0][1] - e, 0), SHADE); }
    // Hall: the side towards the corner.
    const I = s > 0 ? wallFace([W, BACK], [W, END]) : wallFace([-W, END], [-W, BACK]), V = (z) => (s > 0 ? BACK - z : z - END);
    wall(out, detail, 'ashlar', I, [0, I.length], BASE, HALL, [{ u: V(-19.4), y: 12.15, w: 1.2, h: 2.45, head: 'point', back: PALE, backSlot: 'trim', depth: 0.25 }, { ...sashes(V(-20.8)), y: 1.4 }], STONE);
    if (detail > 2) lattice(out, 'paint', I, V(-19.4) - 0.52, V(-19.4) + 0.52, 12.2, 13.9, -0.2, 5, 9, VOID);
  });
  const K = wallFace([W, END], [-W, END]);
  wall(out, detail, 'ashlar', K, [0, 2 * W], BASE, HALL, [W - 4.75, W + 4.75].flatMap((u) => [{ u, y: 12.15, w: 1.2, h: 2.45, head: 'point', back: PALE, backSlot: 'trim', depth: 0.25 }, { ...sashes(u), y: 1.4 }]), STONE);
  if (detail > 2) for (const u of [W - 4.75, W + 4.75]) lattice(out, 'paint', K, u - 0.52, u + 0.52, 12.2, 13.9, -0.2, 5, 9, VOID);
  // Eave mouldings: front and sides, then round the hall.
  const front = [[-X, BACK], [-X, FRONT + 0.32], [X, FRONT + 0.32], [X, BACK]], hall = [[W, BACK], [W, END], [-W, END], [-W, BACK]];
  const mould = (y, k) => pick(detail, [[0, y - 0.6 * k], [0.4, y]], [[0, y - 0.7 * k], [0.45, y - 0.1]], [[0, y - 0.75 * k], [0.16, y - 0.7 * k], [0.2, y - 0.4 * k], [0.42, y - 0.3 * k], [0.45, y - 0.08]], [[0, y - 0.8 * k], [0.12, y - 0.76 * k], [0.16, y - 0.55 * k], [0.28, y - 0.45 * k], [0.3, y - 0.3 * k], [0.44, y - 0.2 * k], [0.46, y - 0.08]]);
  course(out, 'trim', front, mould(EAVE, 1), PALE, { closed: false });
  course(out, 'trim', hall, mould(HALL, 0.8), PALE, { closed: false });
  course(out, 'lead', front, [[0.46, EAVE - 0.08], [0.6, EAVE - 0.08], [0.6, EAVE + 0.06]], LEADED, { closed: false });
  course(out, 'lead', hall, [[0.46, HALL - 0.08], [0.6, HALL - 0.08], [0.6, HALL + 0.06]], LEADED, { closed: false });
}

/** A lead skirt from a many-sided eave at y to a circle r at Y. */
function skirt(out, detail, c, path, y, r, Y, color) {
  const per = pick(detail, 1, 1, 3, 6), pts = [];
  path.forEach((p, i) => { const q = path[(i + 1) % path.length]; for (let k = 0; k < per; k++) pts.push([p[0] + ((q[0] - p[0]) * k) / per, p[1] + ((q[1] - p[1]) * k) / per]); });
  const on = ([x, z]) => { const a = Math.atan2(z - c[1], x - c[0]); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  slope(out, 'lead', pts, y, pts.map(on), Y, color);
}
/** An octagonal drum with pierced windows under a dome of lead. */
function domed(out, detail, c, { a, corner, y0, eave, r, h, rise = 0.55, open = 0, windows = [], tone = LEAD, saw = 0.42 }) {
  const path = cut(c, a, corner);
  if (detail < 2) course(out, 'plaster', path, [[0, y0], [0, eave]], PINK);
  else sidesOf(path).forEach((F, i) => {
    const w = windows.includes(i) ? [{ u: F.length / 2, y: eave - 3.55, w: 1.25, h: 2.25, head: 'point', back: PALE, backSlot: 'trim', depth: 0.3 }] : [];
    const o = w.length && eave - y0 < 4 ? [{ ...w[0], w: 0.7, h: 1.25, y: eave - 1.95 }] : w;
    wall(out, detail, 'plaster', F, [0, F.length], y0, eave, o, PINK);
    if (detail > 2 && o.length) lattice(out, 'paint', F, F.length / 2 - o[0].w * 0.42, F.length / 2 + o[0].w * 0.42, o[0].y + 0.05, o[0].y + o[0].h * 0.72, -0.25, o[0].w > 1 ? 5 : 3, o[0].w > 1 ? 8 : 5, VOID);
  });
  if (detail > 1) course(out, 'plaster', path, [[0, eave - saw], [saw * 0.35, eave - saw * 0.55], [saw * 0.7, eave - saw * 0.45], [saw, eave]], SAW);
  const edge = cut(c, a + 0.5, corner + 0.2), spring = eave + rise, n = r > 4 ? pick(detail, 8, 16, 32, 48) : pick(detail, 8, 12, 20, 32), rows = domeRows('round', spring, r, h, r > 4 ? pick(detail, 3, 4, 7, 11) : pick(detail, 2, 3, 5, 7)).filter(([, q]) => q >= open);
  if (detail > 0) course(out, 'lead', edge, [[-0.25, eave - 0.02], [0, eave - 0.02], [0, eave + 0.1]], LEADED);
  skirt(out, detail, c, edge, eave + 0.1, r * 1.02, spring, tone);
  if (open) { const t = Math.sqrt(1 - Math.pow(open / r, 2)); rows.push([spring + h * t, open]); }
  turned(out, 'lead', c, rows, n, tone);
  if (detail > 2) seams(out, 'lead', c, rows, r > 4 ? 40 : 24, 0.05, 0.07, LEADED);
  return rows.at(-1)[0];
}

function roofs(out, detail) {
  // Lean-to roofs round the hall, then the shoulder under the drums.
  const o = 0.6, z0 = BACK - 0.45;
  slope(out, 'lead', rect(-X - o, z0, X + o, FRONT + 0.32 + o), EAVE + 0.06, rect(-W - 0.4, z0, W + 0.4, 6.4), HALL, LEAD, { skip: [2] });
  slope(out, 'lead', rect(-W - o, END - o, W + o, 6.4), HALL + 0.06, rect(-8.1, END + 0.4, 8.1, 5.2), HALL + 0.75, LEAD, { top: true });
  if (detail > 2) {
    // Standing seams of the long roofs.
    both((s) => { for (let i = 0; i < 26; i++) { const z = z0 + 0.6 + i * 1.18; const inside = Math.min(1, Math.max(0, (FRONT + 0.92 - z) / 10.3)), e = X + o - (X + o - W - 0.4) * inside, F = facade([0, z], [s, 0]); const y1 = EAVE + 0.06 + (HALL - EAVE - 0.06) * inside; if (inside < 0.06) continue; quad4(out, 'lead', F.P(e, y1 + 0.07, -0.04), F.P(X + o, EAVE + 0.13, -0.04), F.P(X + o, EAVE + 0.13, 0.04), F.P(e, y1 + 0.07, 0.04), LEADED); } });
    for (let i = -14; i <= 14; i++) { const x = i * 1.25, k = Math.min(1, (X + o - Math.abs(x)) / (X + o - W - 0.4)), z = FRONT + 0.92 - (FRONT + 0.92 - 6.4) * k; if (k < 0.08) continue; quad4(out, 'lead', [x - 0.04, EAVE + 0.13, FRONT + 0.92], [x + 0.04, EAVE + 0.13, FRONT + 0.92], [x + 0.04, EAVE + 0.13 + (HALL - EAVE - 0.06) * k, z], [x - 0.04, EAVE + 0.13 + (HALL - EAVE - 0.06) * k, z], LEADED); }
  }
  // Two great domes; the nearer one to the portal carries the lantern.
  const C1 = [0, -17.1], C2 = [0, -3.1];
  // The square corners the drums stand on, cut off by little roofs.
  if (detail > 0) for (const [c, a, corners] of [[C1, 8, [[1, -1], [-1, -1]]], [C2, 8.05, [[1, 1], [-1, 1], [1, -1], [-1, -1]]]]) for (const [sx, sz] of corners) {
    const k = 3.1, p = [c[0] + sx * (a + 0.02), c[1] + sz * (a - k)], q = [c[0] + sx * (a - k), c[1] + sz * (a + 0.02)], m = [c[0] + sx * (a + 0.02), c[1] + sz * (a + 0.02)], up = (v, y) => [v[0], y, v[1]], grow = (v) => [v[0] + sx * 0.3, v[1] + sz * 0.3];
    for (const [u, v] of [[p, m], [m, q]]) quad4(out, 'plaster', up(u, HALL + 0.1), up(v, HALL + 0.1), up(v, 18.45), up(u, 18.45), PINK);
    const g = grow(m), gp = [p[0] + sx * 0.3, p[1]], gq = [q[0], q[1] + sz * 0.3];
    tri(out, 'lead', up(gp, 18.45), up(g, 18.45), [(p[0] + q[0]) / 2, 19.35, (p[1] + q[1]) / 2], LEAD);
    tri(out, 'lead', up(g, 18.45), up(gq, 18.45), [(p[0] + q[0]) / 2, 19.35, (p[1] + q[1]) / 2], LEAD);
  }
  const point = (...a) => detail > 0 && alem(...a);
  const top1 = domed(out, detail, C1, { a: 8, corner: 3.1, y0: HALL + 0.1, eave: 20.95, r: 6.65, h: 6, windows: [2, 4, 6] });
  point(out, detail, [C1[0], C1[1]], top1 - 0.05, 2.65, GOLD);
  const open = 1.95, top2 = domed(out, detail, C2, { a: 8.05, corner: 3.1, y0: HALL + 0.1, eave: 21.9, r: 6.75, h: 6.35, open, windows: [2, 6, 0] });
  // Lantern.
  const lit = ngon(C2, 1.62, 8);
  if (detail < 2) course(out, 'plaster', lit, [[0, top2 - 0.3], [0, 31.3]], PINK);
  else {
    sidesOf(lit).forEach((F) => { wall(out, detail, 'plaster', F, [0, F.length], top2 - 0.4, 31.3, [{ u: F.length / 2, y: 29, w: 0.72, h: 1.75, head: 'point', back: PALE, backSlot: 'trim', depth: 0.2 }], PINK); if (detail > 2) lattice(out, 'paint', F, F.length / 2 - 0.3, F.length / 2 + 0.3, 29.05, 30.4, -0.16, 3, 6, VOID); });
    course(out, 'plaster', lit, [[0, 28.55], [0.12, 28.6], [0.12, 28.75], [0, 28.8]], PINK);
  }
  course(out, 'plaster', lit, [[0, 31.1], [0.3, 31.35]], SAW);
  course(out, 'lead', ngon(C2, 1.98, 8), [[-0.2, 31.33], [0, 31.33], [0, 31.42]], LEADED);
  const cap = [[31.42, 2.1], [31.75, 1.6], [32.15, 1.42], [32.6, 1.08], [32.95, 0.6], [33.2, 0.22], [33.4, 0.05]];
  turned(out, 'lead', C2, detail < 2 ? cap.filter((_, i) => i % 2 === 0) : cap, 8, LEAD, { rotation: Math.PI / 8 });
  alem(out, detail, C2, 33.3, 1.55, SAW);
  // Side rooms and the sultan's loge over the entrance.
  both((s) => { const y = domed(out, detail, [s * 13.95, -3.1], { a: 4.25, corner: 1.75, y0: 12.9, eave: 17.25, r: 3.55, h: 2.05, rise: 0.3, windows: [0, 2, 4, 6], saw: 0.3 }); point(out, detail, [s * 13.95, -3.1], y - 0.03, 1.65, GOLD); });
  const y = domed(out, detail, [0, 10.7], { a: 3.1, corner: 1.3, y0: 13.4, eave: 15.55, r: 2.75, h: 2.1, rise: 0.25, saw: 0.25 });
  if (detail > 0) alem(out, detail, [0, 10.7], y - 0.03, 1, GOLD);
}

/** One minaret: brick to the first balcony, stone above it, no spire but a flared cap with fluted neck and bulb. */
function minaret(out, detail, x, z) {
  if (detail < 1) {
    turned(out, 'brick', [x, z], [[12.2, 1.6], [16, 1.36], [24.2, 1.28], [25.75, 2.05]], 6, BRICK);
    return turned(out, 'ashlar', [x, z], [[25.75, 2.15], [27.05, 2.15], [27.06, 1.04], [30.8, 1.15], [33.4, 0.56], [35.4, 0.65], [38.5, 0]], 5, TOWER);
  }
  const c = [x, z], n = pick(detail, 6, 8, 12, 20), put = (slot, rows, color, m = n) => turned(out, slot, c, rows, m, color);
  put('brick', [[12.2, 1.6], [13.6, 1.6], [15.2, 1.36], [16.2, 1.36]], BRICK);
  if (detail > 1) { put('brick', [[16.2, 1.36], [16.25, 1.5], [16.5, 1.5], [16.55, 1.36]], RING); put('brick', [[16.55, 1.36], [23.9, 1.28]], BRICK); put('brick', [[23.9, 1.28], [24, 1.42], [24.25, 1.42], [24.35, 1.32], [24.9, 1.5], [25.1, 1.72], [25.4, 1.78], [25.75, 2.02]], RING); }
  else put('brick', [[16.2, 1.36], [24.2, 1.28], [25.75, 2.02]], BRICK);
  // Balcony of stone panels.
  put('ashlar', [[25.75, 2.02], [25.78, 2.14], [26.9, 2.14], [26.95, 2.2], [27.05, 2.2]], TOWER);
  if (detail > 1) { put('ashlar', [[27.05, 2.2], [27.05, 2.02], [25.95, 2.02], [25.95, 1]], TOWER); for (let i = 0; i < 14 && detail > 2; i++) { const a = (i / 14) * TAU, F = facade([x + 2.14 * Math.cos(a), z + 2.14 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]); fbox(out, 'ashlar', F, -0.07, 0.07, 25.8, 27.05, -0.02, 0.07, SHADE); } }
  else put('ashlar', [[27.05, 2.2], [27.05, 1]], TOWER);
  put('ashlar', detail > 1 ? [[25.95, 1.04], [30.2, 1.02], [30.25, 1.22], [30.8, 1.24], [30.9, 1.12], [31.6, 0.86], [32.4, 0.66], [33.3, 0.55], [33.4, 0.62], [33.6, 0.62], [33.65, 0.54], [34.15, 0.56]] : [[26, 1.04], [30.2, 1.02], [30.8, 1.2], [32.2, 0.7], [33.5, 0.55], [34.2, 0.56]], TOWER);
  if (detail > 1) for (let i = 0; i < 8 && detail > 2; i++) { const a = (i / 8) * TAU + 0.2, F = facade([x + 0.62 * Math.cos(a), z + 0.62 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]); fbox(out, 'ashlar', F, -0.14, 0.14, 34.3, 35.3, -0.1, 0.1, TOWER, { bottom: true }); }
  put('ashlar', [[34.15, 0.56], [34.3, 0.7], [35.3, 0.7], [35.35, 0.5]], TOWER);
  put('lead', detail > 1 ? [[35.35, 0.45], [35.55, 0.56], [35.85, 0.54], [36.2, 0.3], [36.6, 0.12], [36.75, 0.06]] : [[35.35, 0.5], [35.9, 0.5], [36.7, 0.06]], LEADED, pick(detail, 5, 6, 8, 12));
  alem(out, detail, c, 36.7, 1.8, SAW);
  if (detail > 1) { const s = Math.sign(x), F = facade([x - s * 1.03, z], [0, s]); fbox(out, 'paint', F, -0.35, 0.35, 26, 27.9, -0.1, 0.03, DARK); }
}

/** The terrace before the front, the steps along the sides. */
function ground(out, detail) {
  both((s) => {
    const a = (p, q) => [Math.min(s * p, s * q), Math.max(s * p, s * q)], [x0, x1] = a(4.7, X + 0.5), [u0, u1] = a(X - 0.1, X + 1.05), [v0, v1] = a(X + 1, X + 1.75);
    abox(out, 'paving', [x0, BASE, FRONT - 0.3], [x1, 0.8, FRONT + 1.9], PALE, { bottom: false });
    abox(out, 'paving', [u0, BASE, BACK], [u1, 0.45, FRONT - 0.3], STONE, { bottom: false });
    abox(out, 'paving', [v0, BASE, BACK], [v1, 0.18, FRONT - 0.3], STONE, { bottom: false });
    if (detail > 1) { abox(out, 'trim', [x0 - 0.06, 0.68, FRONT + 1.7], [x1 + 0.06, 0.84, FRONT + 1.98], PALE); abox(out, 'paving', [s < 0 ? -4.7 : 4.2, BASE, FRONT - 0.2], [s < 0 ? -4.2 : 4.7, 0.4, FRONT + 1.4], PALE, { bottom: false }); }
  });
  abox(out, 'paving', [-4.7, BASE, FRONT - 2], [4.7, 0.1, FRONT + 1.9], PALE, { bottom: false });
}

/** The fountain for ablutions in the court: eight painted posts and a tent of lead. */
function fountain(out, detail) {
  const c = [0.78, 33], posts = ngon(c, 3.42, 8), roof = ngon(c, 4.25, 8), n = pick(detail, 0, 8, 8, 8);
  if (detail < 1) course(out, "paint", ngon(c, 3.4, 8), [[0, 2.9], [0, 3.9]], WOOD);
  if (detail < 1) { fan(out, 'paint', ngon(c, 3.4, 8).reverse().map(([x, z]) => [x, 2.9, z]), WOOD); for (const [x, z] of posts.filter((_, i) => i % 2)) turned(out, 'paint', [x, z], [[-0.6, 0.2], [2.95, 0.2]], 3, WOOD); }
  const rows = [[4.05, 4.3], [4.5, 3.2], [5.1, 1.95], [5.9, 1.1], [6.8, 0.55], [7.3, 0.35]].map(([y, a]) => [y, a / Math.cos(Math.PI / 8)]);
  turned(out, 'lead', c, detail < 2 ? rows.filter((_, i) => i % 2 === 0 || i === 5) : rows, 8, LEAD, { rotation: Math.PI / 8, capTop: true });
  course(out, 'lead', roof, [[-0.8, 3.72], [0.04, 3.72], [0.04, 4.06]], LEADED);
  if (detail < 1) return;
  turned(out, 'metal', c, [[7.25, 0.34], [7.6, 0.14], [7.8, 0.3], [8.05, 0.3], [8.3, 0.1], [8.75, 0.05]], n, COPPER);
  for (const [x, z] of posts) { turned(out, 'paving', [x, z], [[-0.6, 0.34], [0.55, 0.3], [0.6, 0.24]], 8, PALE, { rotation: Math.PI / 8 }); turned(out, 'paint', [x, z], detail > 1 ? [[0.58, 0.2], [2.6, 0.17], [2.65, 0.25], [2.8, 0.25], [2.85, 0.18], [3.75, 0.18]] : [[0.58, 0.19], [3.75, 0.18]], detail > 1 ? 8 : 4, WOOD); }
  sidesOf(posts).forEach((F) => {
    const L = F.length, m = pick(detail, 0, 2, 4, 8), low = (t) => { const e = Math.abs(t * 2 - 1); return 2.85 + 0.72 * Math.pow(1 - e, 0.55) - (e < 0.55 ? 0 : 0) - (e > 0.12 && e < 0.62 ? 0.12 * Math.sin(((e - 0.12) / 0.5) * Math.PI) : 0); };
    for (let i = 0; i < m; i++) { const [a, b] = [i / m, (i + 1) / m]; for (const [G, r] of [[F, 0], [wallFace(F.P(L, 0, -0.1).filter((_, k) => k !== 1), F.P(0, 0, -0.1).filter((_, k) => k !== 1)), 1]]) quad4(out, 'paint', G.P(a * L, low(a), 0), G.P(b * L, low(b), 0), G.P(b * L, 3.8, 0), G.P(a * L, 3.8, 0), r ? rgb('48211b') : WOOD); quad4(out, 'paint', F.P(a * L, low(a), -0.1), F.P(b * L, low(b), -0.1), F.P(b * L, low(b), 0), F.P(a * L, low(a), 0), WOOD); }
  });
  const basin = ngon(c, 1.45, 8);
  course(out, 'paving', basin, [[0, -0.6], [0, 1.1], [0.1, 1.12], [0.1, 1.24], [-0.22, 1.24], [-0.22, 0.95]], PALE);
  fan(out, 'glass', ngon(c, 1.24, 8).map(([x, z]) => [x, 0.98, z]), rgb('5d7376'));
  turned(out, 'trim', c, [[0.9, 0.22], [1.35, 0.18], [1.4, 0.55], [1.5, 0.58], [1.5, 0.2], [1.95, 0.32], [2.15, 0]], pick(detail, 0, 5, 8, 12), PALE);
  course(out, 'paving', ngon(c, 4.4, 8), [[0, -1], [0, 0.08], [-4.4, 0.1]], rgb('b9b5aa'));
}

function build(out, detail) {
  body(out, detail);
  roofs(out, detail);
  both((s) => minaret(out, detail, s * 17.1, 13.9));
  ground(out, detail);
  fountain(out, detail);
}

function skyline(out) {
  course(out, 'marble', rect(-X, BACK, X, FRONT + 0.15), [[0, BASE], [0, EAVE]], MARBLE);
  course(out, 'ashlar', [[W, BACK], [W, END], [-W, END], [-W, BACK]], [[0, BASE], [0, HALL]], STONE, { closed: false });
  both((s) => { const H = facade([0, BACK], [-s, 0]); tri(out, 'ashlar', [s * X, EAVE, BACK], [s * W, EAVE, BACK], [s * W, HALL, BACK], STONE); if (!H) return; });
  const F = facade([0, FRONT + 0.15], [1, 0]);
  flat(out, 'trim', F, -3, 3, 0, 12.3, 0.05, CARVED);
  shape(out, 'paint', F, [[-1.8, 0], [-1.8, 6.6], [0, 10.4], [1.8, 6.6], [1.8, 0]], 0.1, rgb('6f695e'));
  both((s) => { for (const u of [6.95, 14.75]) { flat(out, 'glass', F, s * u - 0.6, s * u + 0.6, 1.8, 3.9, 0.06, VOID); flat(out, 'glass', F, s * u - 1, s * u + 1, 7.9, 10.4, 0.06, u < 10 ? DARK : PLASTER); } });
  roofs(out, 0);
  both((s) => minaret(out, 0, s * 17.1, 13.9));
  both((s) => abox(out, 'paving', [s < 0 ? -X - 0.5 : 4.7, BASE, FRONT], [s < 0 ? -4.7 : X + 0.5, 0.8, FRONT + 1.9], PALE, { bottom: false }));
  fountain(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'ashlar', 'marble', 'plaster', 'brick', 'trim', 'glass', 'lead', 'paint', 'metal'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
