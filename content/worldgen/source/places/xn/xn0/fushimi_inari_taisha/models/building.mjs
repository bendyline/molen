/**
 * Fushimi Inari-taisha, Kyoto: the great torii and the two-storeyed Romon over its stairs, the
 * outer worship hall, the inner hall under its wave-shaped gable, the main hall with its long
 * front roof of cypress bark, the shrine office, the kagura stage and the Gon-den, and up the hill behind
 * them the two rows of close-set vermilion torii, the Senbon torii.
 *
 * Frame (footprint.json): the front faces +Z, west by north; Y = 0 is the court of the outer worship hall,
 * 45.9 m above the sea in the World. The halls behind stand on a terrace 2.1 m higher; the torii rows follow
 * the World's own ground (ROWS). Plans are the mapped ones, heights are read from photographs against them.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { BRICKRED, GOLD, GREEN, RED, WHITE, around, bays, box, brackets, flat, flight, frame, irimoya, lathe, myojin, nagareSection, pick, post, quad, railing, rgb, ridge, sectionRoof, side, slab, slopeRows, skin, tri, waveSection } from './wa.mjs';

export const surfaces = {
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.7 },
  paint: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.62 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};

const BARK = rgb('6f5a49'),
  EDGE = rgb('3b3029'),
  RIDGE = rgb('54463b'),
  PATINA = rgb('86ab98'),
  PATINA_EDGE = rgb('4f6f63'),
  STONE = rgb('b9b4a8'),
  PAVE = rgb('c9c4b7'),
  GRAVEL = rgb('a9a59b'),
  DARK = rgb('2a211d'),
  TIMBER = rgb('4f3e32'),
  BLIND = rgb('b8925a'),
  SOFFIT = [
    'paint', BRICKRED, RED,
  ],
  UP = 2.1; // the terrace of the inner halls

const barkLook = (wall, more) => ({ color: BARK, edge: EDGE, under: SOFFIT, wall, thick: 0.45, rafters: 0.55, face: ['plaster', WHITE], board: RED, boardSlot: 'paint', beams: ['paint', RED], ...more });
const copperLook = (wall, more) => ({ color: PATINA, edge: PATINA_EDGE, hipColor: PATINA_EDGE, under: SOFFIT, wall, thick: 0.35, rafters: 0.6, face: ['plaster', WHITE], board: RED, boardSlot: 'paint', beams: ['paint', RED], ...more });
const top = (out, f, half, y, h, w, detail, more) => ridge(out, f, half, y, h, w, detail, { slot: 'bark', color: RIDGE, cap: EDGE, pale: GOLD, ...more });
const green = (out, f, half, y, h, w, detail, more) => ridge(out, f, half, y, h, w, detail, { slot: 'copper', color: PATINA_EDGE, cap: PATINA_EDGE, pale: PATINA, ...more });

/** The Romon: two storeys, three bays, one great roof of bark, corridors on both sides. */
function romon(out, detail) {
  const f = frame(6.35, 23, -0.3);
  box(out, 'stone', f, [-6.6, -4.6, -5], [6.6, 0, 5.4], STONE, { topColor: PAVE });
  const X = 4.9,
    Z = 2.7;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -1.9] : [1.9, X];
    box(out, 'plaster', f, [a, -0.1, -Z], [b, 4.9, Z], WHITE, { top: false });
    for (const q of [side(f, [a, Z], [b, Z]), side(f, [b, -Z], [a, -Z])]) {
      bays(out, q, 0, b - a, 1, 0, 4.7, detail, { panel: () => ['paint', DARK, ''], width: 0.55 });
      if (detail > 1) {
        slab(out, 'paint', q, 0.3, b - a - 0.3, 0.2, 1.5, 0.03, 0.14, GREEN);
        flat(out, 'paint', q, 0.3, b - a - 0.3, 3.1, 3.7, 0.1, BLIND);
      }
    }
    const O = s < 0 ? side(f, [-X, -Z], [-X, Z]) : side(f, [X, Z], [X, -Z]);
    bays(out, O, 0, 2 * Z, 2, 0, 4.7, detail, { panel: () => ['plaster', WHITE, 'white'], width: 0.5 });
    if (detail > 1) {
      const I = s < 0 ? side(f, [-1.9, Z], [-1.9, -Z]) : side(f, [1.9, -Z], [1.9, Z]);
      bays(out, I, 0, 2 * Z, 2, 0, 4.7, detail, { panel: () => ['paint', BRICKRED], width: 0.5, head: false });
      // The hangings over the way through.
      if (s > 0) box(out, 'plaster', f, [-1.8, 2.5, 0.4], [1.8, 4.3, 0.5], rgb('e3d5b4'), { bottom: true });
    }
  }
  box(out, 'paint', f, [-X - 0.05, 4.2, -Z - 0.05], [X + 0.05, 5.5, Z + 0.05], RED, { bottom: true });
  if (detail > 1) for (const S of around(f, X, Z)) flat(out, 'plaster', S, 0.4, S.length - 0.4, 4.62, 5.05, 0.12, WHITE);
  brackets(out, f, X, Z, 5.2, 6.2, 1.3, detail, { step: 1.6 });
  box(out, 'paint', f, [-6.5, 6.15, -4.3], [6.5, 6.4, 4.3], RED, { bottom: true });
  railing(out, f, [[-6.4, 4.2], [6.4, 4.2], [6.4, -4.2], [-6.4, -4.2], [-6.4, 4.2]], 6.4, detail, { color: RED, slot: 'paint', h: 0.8, caps: false, gap: 1.4 });
  if (detail === 3) for (const S of around(f, 6.42, 4.22)) slab(out, 'paint', S, 0, S.length, 7.16, 7.26, -0.1, 0.1, GOLD);
  const x = 4.6,
    z = 2.4;
  box(out, 'plaster', f, [-x, 6.3, -z], [x, 9.4, z], WHITE, { top: false });
  around(f, x, z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 2 : 3, 6.4, 8.6, detail, { panel: (i, n) => (n === 3 ? (i === 1 ? ['paint', BRICKRED] : ['paint', GREEN]) : ['plaster', WHITE]), width: 0.42 }));
  brackets(out, f, x, z, 8.5, 9.9, 2.1, detail, { step: 1.5 });
  irimoya(out, 'bark', f, { hx: 8.1, hz: 5.8, yE: 9.9, yR: 14.6, gx: 5.2, gable: 0.5, sag: 0.4, lift: 0.85, verge: 0.6 }, detail, barkLook([x + 2, z + 2, 0.3], { thick: 0.5, rafters: 0.45, line: detail > 1 ? PATINA_EDGE : null }));
  top(out, f, 5.65, 14.55, 0.6, 0.5, detail);
  if (detail > 1) {
    const S = side(f, [-x, z], [x, z]);
    slab(out, 'paint', S, x - 0.75, x + 0.75, 7.9, 10, 1.9, 2.08, GOLD);
    flat(out, 'paint', S, x - 0.5, x + 0.5, 8.15, 9.75, 2.14, rgb('2d3a4d'));
  }
  // The corridors that run out from both sides.
  for (const [a, b] of [[-8.5, 0.4], [12.2, 20.8]]) {
    const g = frame((a + b) / 2, 23, -0.3),
      w = (b - a) / 2;
    box(out, 'stone', g, [-w, -4.4, -2.6], [w, 0.35, 2.6], STONE, { topColor: PAVE });
    box(out, 'plaster', g, [-w + 0.4, 0.2, -1.7], [w - 0.4, 3.5, 1.7], WHITE, { top: false });
    for (const S of around(g, w - 0.4, 1.7)) bays(out, S, 0, S.length, Math.max(1, Math.round(S.length / 2.6)), 0.35, 3.2, detail, { panel: () => ['paint', GREEN, 'lattice'], width: 0.3, bars: rgb('2f5f4c') });
    brackets(out, g, w - 0.4, 1.7, 3.1, 3.5, 0.3, Math.min(detail, 2));
    irimoya(out, 'bark', g, { hx: w + 0.1, hz: 3, yE: 3.6, yR: 6, gx: w - 0.2, gable: 1, sag: 0.35, lift: 0.1, verge: 0.3 }, detail, barkLook([w - 0.4, 1.9, 0.35, 3.4], { thick: 0.35 }));
    top(out, g, w - 0.02, 5.95, 0.4, 0.4, detail);
  }
  // The stairs. The bronze foxes on either side are left out.
  flight(out, 'stone', frame(6.35, 28.4, -0.3), 4.6, 0, 0, 5.8, -2.6, 13, detail, PAVE, { side: STONE, wall: 0.55, base: 1.6 });
  // The planted wall the gate stands on.
  box(out, 'stone', frame(6.35, 23, 0), [-15.5, -4.6, 4.9], [-4.95, -0.65, 6.3], STONE);
  box(out, 'stone', frame(6.35, 23, 0), [4.95, -4.6, 4.9], [15.5, -0.65, 6.3], STONE);
}
/** The outer worship hall: an open, railed platform of five bays by three under a hip-and-gable roof. */
function gaihaiden(out, detail) {
  const f = frame(6, 3.7, 0),
    X = 6.1,
    Z = 3.95,
    F = 1.15;
  box(out, 'stone', f, [-7.9, -1.6, -5.7], [7.9, 0.35, 5.7], PAVE);
  box(out, 'paint', f, [-X + 0.2, 0.3, -Z + 0.2], [X - 0.2, F - 0.2, Z - 0.2], DARK, { top: false });
  box(out, 'paint', f, [-7.3, F - 0.25, -5.15], [7.3, F, 5.15], RED, { bottom: true, topColor: rgb('9a6a48') });
  if (detail) railing(out, f, [[-7.2, 5.05], [7.2, 5.05], [7.2, -5.05], [-7.2, -5.05], [-7.2, 5.05]], F, detail, { color: RED, slot: 'paint', h: 0.8, caps: false, gap: 2.4 });
  if (detail > 1) for (const S of around(f, 7.2, 5.05)) {
    // Slats under the floor.
    const n = Math.round(S.length / (detail === 3 ? 0.55 : 1.4));
    for (let i = 0; i < n; i++) slab(out, 'paint', S, ((i + 0.28) * S.length) / n, ((i + 0.72) * S.length) / n, 0.3, F - 0.22, -0.02, 0.08, RED, { bottom: false, top: false });
  }
  const n = pick(detail, 4, 4, 6, 8);
  around(f, X, Z).forEach((S, k) => {
    const m = k % 2 ? 3 : 5;
    for (let i = 0; i < m; i++) if (detail > 1 || i === 0 || k % 2 === 0) { const q = S.q((S.length * i) / m, 0, 0); post(out, 'paint', f, q[0], q[2], F - 0.1, 5.2, 0.23, n, RED); }
    slab(out, 'paint', S, 0, S.length, 3.75, 4.1, -0.2, 0.2, RED);
    slab(out, 'plaster', S, 0, S.length, 4, 5.3, -0.08, 0.08, WHITE);
    if (detail > 1) {
      slab(out, 'paint', S, 0, S.length, 4.95, 5.35, -0.18, 0.18, RED);
      slab(out, 'paint', S, 0.25, S.length - 0.25, 3, 3.8, -0.05, 0.05, BLIND);
      flat(out, 'paint', S, 0.25, S.length - 0.25, 3, 3.18, 0.1, rgb('2f3a4c'));
    }
  });
  box(out, 'paint', f, [-X, 5.1, -Z], [X, 5.35, Z], BRICKRED, { bottom: true, top: false });
  brackets(out, f, X, Z, 5.1, 5.75, 1.2, detail, { step: 2.4 });
  irimoya(out, 'bark', f, { hx: 8.6, hz: 6.35, yE: 5.5, yR: 10.2, gx: 5.5, gable: 0.5, sag: 0.42, lift: 0.6, verge: 0.55 }, detail, barkLook([X + 1.1, Z + 1.1, 0.35]));
  top(out, f, 5.9, 10.15, 0.75, 0.6, detail);
}

/** The inner worship hall in copper green, its porch under a wave-shaped gable of bark. */
function naihaiden(out, detail) {
  const f = frame(6, -28.3, UP),
    X = 8.7,
    Z = 4.2;
  box(out, 'stone', f, [-X - 1.4, -2.4, -Z - 1.4], [X + 1.4, 0.45, Z + 1.4], STONE, { topColor: PAVE });
  box(out, "paint", f, [-X, 0.4, -Z], [X, 4.6, Z - 0.02], DARK, { top: false });
  around(f, X, Z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 3 : 7, 0.45, 4.4, detail, { panel: () => (k === 0 ? [null, WHITE, ''] : ['plaster', WHITE, 'white']), width: 0.4 }));
  box(out, 'plaster', f, [-X + 0.1, 4, -Z + 0.1], [X - 0.1, 4.9, Z - 0.1], WHITE, { bottom: true, top: false });
  if (detail > 1) {
    const S = side(f, [-X, Z], [X, Z]);
    flat(out, 'paint', S, 0, S.length, 3.2, 3.95, 0.06, GREEN);
    slab(out, 'paint', S, 0.4, S.length - 0.4, 0.45, 1.5, 0.5, 0.9, DARK, { bottom: false });
    if (detail === 3) for (let i = 0; i < 7; i++) flat(out, 'paint', S, 0.9 + i * 2.4, 2.1 + i * 2.4, 2.1, 2.9, 0.1, GOLD);
  }
  brackets(out, f, X, Z, 4.3, 5, 1.2, detail, { step: 2.45 });
  irimoya(out, 'copper', f, { hx: 10.9, hz: 6.4, yE: 4.9, yR: 9.7, gx: 7.6, gable: 0.52, sag: 0.38, lift: 0.5, verge: 0.55 }, detail, copperLook([X + 1.1, Z + 1.1, 0.35]));
  green(out, f, 8, 9.65, 0.7, 0.6, detail);
  // The porch: local X of its roof runs from the back to the front.
  const p = frame(5.7, -21, UP, [-1, 0]); // local +X looks to world +Z
  const sec = waveSection(6.2, 4.5, 2.75, detail);
  sectionRoof(out, 'bark', p, sec, 3.3, detail, { color: BARK, edge: EDGE, thick: 0.5, under: ['paint', BRICKRED], board: ['paint', RED], plate: null });
  const q = frame(5.7, -21, UP);
  // Its face: a white panel in red framing, green carving, gilt plates.
  const face = side(q, [-6.2, 2.6], [6.2, 2.6]);
  const inner = waveSection(4.6, 4.5, 2.05, detail, 0);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b] = [inner[i], inner[i + 1]];
    if (a[1] < 4.5 && b[1] < 4.5) continue;
    quad(out, 'plaster', q, [a[0], 4.3, 2.55], [b[0], 4.3, 2.55], [b[0], b[1], 2.55], [a[0], a[1], 2.55], WHITE);
  }
  slab(out, 'paint', face, 1.2, 11.2, 3.75, 4.4, -0.2, 0.2, RED);
  if (detail > 1) {
    slab(out, 'paint', face, 3.4, 9, 4.4, 4.75, -0.05, 0.12, GREEN);
    slab(out, 'paint', face, 5.95, 6.45, 4.7, 6.1, -0.05, 0.14, RED);
    flat(out, 'paint', face, 4.9, 5.8, 4.9, 5.5, 0.05, GREEN);
    flat(out, 'paint', face, 6.6, 7.5, 4.9, 5.5, 0.05, GREEN);
    flat(out, 'paint', side(q, [-6.2, 3.36], [6.2, 3.36]), 5.2, 7.2, 6.05, 6.65, 0, GOLD);
    for (const s of [-1, 1]) flat(out, 'paint', side(q, [-6.2, 3.36], [6.2, 3.36]), 6.2 + s * 3.3 - 0.6, 6.2 + s * 3.3 + 0.6, 4.6, 5.05, 0, GOLD);
    // The rope with its paper streamers.
    slab(out, 'paint', face, 3.1, 9.3, 3.35, 3.55, 0.22, 0.36, BLIND);
    if (detail === 3) for (let i = 0; i < 9; i++) slab(out, 'plaster', face, 3.3 + i * 0.68, 3.55 + i * 0.68, 2.7, 3.36, 0.26, 0.32, WHITE);
  }
  // The crest over the gable's middle.
  bowCrest(out, q, detail);
  for (const s of [-1, 1]) for (const z of [2.4, -1.4]) if (z > 0 || detail > 1) box(out, 'paint', q, [s * 3.6 - 0.27, 0, z - 0.27], [s * 3.6 + 0.27, 4, z + 0.27], RED);
  if (detail > 1) for (const s of [-1, 1]) slab(out, 'paint', side(q, [s * 3.6 - 1, 2.6], [s * 3.6 + 1, 2.6]), 0, 2, 3.4, 3.8, -0.18, 0.18, RED);
}
function bowCrest(out, q, detail) {
  if (!detail) return;
  box(out, 'copper', q, [-0.35, 6.9, -2], [0.35, 7.75, 3.3], PATINA_EDGE);
  if (detail > 1) box(out, 'copper', q, [-1.1, 7.1, 3.05], [1.1, 7.85, 3.45], PATINA_EDGE, { bottom: true });
}

/** A nagare hall: white walls in red framing, a railed floor, posts under the long front roof. */
function nagare(out, f, o, detail) {
  const { hx, zb, zr, zf, yb, yr, yf, X, z0, z1, F, zp, n, m = 2, ridgeH = 0.9 } = o;
  box(out, 'stone', f, [-X - 1.3, -2.4, z0 - 1.3], [X + 1.3, 0.35, zp + 0.9], STONE, { topColor: PAVE });
  const sec = nagareSection(zb, yb, zr, yr, zf, yf, detail);
  sectionRoof(out, 'bark', f, sec, hx, detail, { color: BARK, edge: EDGE, thick: 0.55, under: ['paint', BRICKRED], board: ['paint', RED], plate: GOLD, lift: 0.3 });
  const roofAt = (z) => { for (let i = 0; i + 1 < sec.length; i++) if (z <= sec[i + 1][0]) return sec[i][1] + ((sec[i + 1][1] - sec[i][1]) * (z - sec[i][0])) / (sec[i + 1][0] - sec[i][0]) - 0.55; return sec.at(-1)[1] - 0.55; };
  // The body: floor on short posts, walls up to the roof with their gables.
  box(out, 'paint', f, [-X, 0.3, z0], [X, F, z1], DARK, { top: false });
  const eave = Math.min(roofAt(z0), roofAt(z1)) - 0.1;
  const S = [side(f, [-X, z1], [X, z1]), side(f, [X, z1], [X, z0]), side(f, [X, z0], [-X, z0]), side(f, [-X, z0], [-X, z1])];
  S.forEach((s, k) => {
    const end = k % 2;
    if (end) {
      const y = (u) => roofAt(k === 1 ? z1 - u : z0 + u);
      const cuts = [0, ...sec.map(([z]) => (k === 1 ? z1 - z : z - z0)).filter((u) => u > 0.05 && u < s.length - 0.05).sort((a, b) => a - b), s.length];
      for (let i = 0; i + 1 < cuts.length; i++) quad(out, 'plaster', f, s.q(cuts[i], F - 0.1, 0), s.q(cuts[i + 1], F - 0.1, 0), s.q(cuts[i + 1], y(cuts[i + 1]) + 0.05, 0), s.q(cuts[i], y(cuts[i]) + 0.05, 0), WHITE);
      if (detail) {
        flat(out, 'paint', s, 0, s.length, eave - 0.5, eave, 0.12, RED);
        flat(out, 'paint', s, 0, s.length, F, F + 0.4, 0.12, RED);
      }
      if (detail > 1) {
        for (let i = 0; i <= m; i++) slab(out, 'paint', s, (s.length * i) / m - 0.2, (s.length * i) / m + 0.2, F, i === 0 || i === m ? eave : y((s.length * i) / m) - 0.1, 0, 0.22, RED, { bottom: false, top: false });
        flat(out, 'paint', s, 0, s.length, F + (eave - F) * 0.42, F + (eave - F) * 0.42 + 0.3, 0.12, RED);
        for (let i = 0; i < m; i++) flat(out, 'paint', s, (s.length * (i + 0.18)) / m, (s.length * (i + 0.82)) / m, F + (eave - F) * 0.52, F + (eave - F) * 0.78, 0.08, i === m - 1 && k === 3 ? GOLD : GREEN);
      }
    } else {
      const h = k ? roofAt(z0) : roofAt(z1);
      flat(out, 'plaster', s, 0, s.length, F - 0.1, h + 0.05, 0, WHITE);
      bays(out, s, 0, s.length, n, F, h - 0.35, detail, { panel: () => (k === 0 ? ['paint', BRICKRED, ''] : ['plaster', WHITE, 'white']), width: 0.36 });
      if (k === 0 && detail === 3) for (let i = 0; i < n; i++) flat(out, 'paint', s, (s.length * (i + 0.25)) / n, (s.length * (i + 0.75)) / n, F + 0.5, F + 1.1, 0.06, GOLD);
    }
  });
  if (detail) {
    box(out, 'paint', f, [-X - 1.1, F - 0.25, z0 - 1.1], [X + 1.1, F, z1 + 1.2], RED, { bottom: detail > 1 });
    railing(out, f, [[X + 1, z1 + 1.1], [X + 1, z0 - 1], [-X - 1, z0 - 1], [-X - 1, z1 + 1.1]], F, detail, { color: RED, slot: 'paint', h: 0.7, caps: false, gap: 2 });
    const c = pick(detail, 4, 4, 5, 8);
    for (let i = 0; i <= n; i++) if (detail > 1 || i % n === 0) {
      const x = -X + (2 * X * i) / n;
      post(out, 'paint', f, x, zp, 0.2, roofAt(zp) + 0.05, 0.24, c, RED);
      if (detail > 1) for (const z of [z1 + 1]) post(out, 'paint', f, x, z, 0.2, F - 0.2, 0.14, 4, RED);
    }
    slab(out, 'paint', side(f, [-X, zp], [X, zp]), -0.4, 2 * X + 0.4, roofAt(zp) - 0.65, roofAt(zp) - 0.25, -0.18, 0.18, RED);
    if (detail > 1) for (const s of [-1, 1]) slab(out, 'paint', side(f, [s * X, zp], [s * X, z1]), 0, zp - z1, roofAt(zp) - 0.55, roofAt(zp) - 0.2, -0.16, 0.16, RED);
  }
  if (detail) top(out, f, hx - 0.06, yr + 0.15, ridgeH, 0.62, detail, { z: zr });
}

/** A red picket fence along a line of points. */
function pickets(out, f, pts, y, h, detail) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]);
    if (detail < 2) { slab(out, 'paint', S, 0, S.length, y, y + h, -0.05, 0.05, BRICKRED, { bottom: false }); continue; }
    slab(out, 'paint', S, 0, S.length, y + 0.2, y + 0.42, -0.07, 0.07, BRICKRED);
    slab(out, 'paint', S, 0, S.length, y + h - 0.35, y + h - 0.15, -0.07, 0.07, BRICKRED);
    const n = Math.round(S.length / (detail === 3 ? 0.42 : 1.2)),
      w = detail === 3 ? 0.09 : 0.2;
    for (let j = 0; j <= n; j++) slab(out, 'paint', S, (S.length * j) / n - w, (S.length * j) / n + w, y - 0.1, y + h, 0.07, 0.15, RED, { bottom: false });
  }
}

/** A plain hall with white walls, red posts and a green roof (or a dark timber one under bark). */
function office(out, f, { X, Z, nx, nz, wall = 3.4, hx, hz, yE, yR, gx, dark = false, gable = 0.5, base = 1.6, lift = 0.3, roof = 'copper' }, detail) {
  box(out, 'stone', f, [-X - 0.6, -base, -Z - 0.6], [X + 0.6, 0.45, Z + 0.6], STONE, { topColor: PAVE });
  box(out, dark ? 'paint' : 'plaster', f, [-X, 0.4, -Z], [X, yE + 0.1, Z], dark ? TIMBER : WHITE, { top: false });
  around(f, X, Z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? nz : nx, 0.45, wall, detail, { post: dark ? DARK : RED, panel: (i) => (dark ? ['paint', i % 2 ? TIMBER : rgb('6a5342')] : i % 2 ? ['paint', GREEN, 'lattice'] : ['plaster', WHITE, 'white']), width: 0.3, bars: rgb('2f5f4c') }));
  const bark = roof === 'bark',
    under = dark ? ['paint', DARK, TIMBER] : SOFFIT;
  brackets(out, f, X, Z, wall - 0.1, yE, 0.5, Math.min(detail, 2), { color: dark ? DARK : BRICKRED });
  const more = { under, face: dark ? ['paint', TIMBER] : ['plaster', WHITE], board: dark ? DARK : RED, beams: ['paint', dark ? DARK : RED] };
  irimoya(out, roof, f, { hx, hz, yE, yR, gx, gable, sag: 0.32, lift, verge: 0.4 }, detail, bark ? barkLook([X + 0.4, Z + 0.4, 0.3], more) : copperLook([X + 0.4, Z + 0.4, 0.3], more));
  (bark ? top : green)(out, f, gx + 0.25, yR - 0.05, 0.45, 0.42, detail);
}

/** The kagura stage: dark timber, open to the court on three sides, a gabled bark roof with a skirt. */
function kagura(out, detail) {
  const f = frame(31.6, -21.2, 0.1),
    X = 4.9,
    Z = 3.9;
  box(out, 'stone', f, [-6.6, -2.6, -5.4], [6.6, 0.3, 5.4], GRAVEL, { topColor: PAVE });
  box(out, 'paint', f, [-6, 0.2, -4.9], [6, 1.1, 4.9], DARK, { topColor: rgb('a08a70') });
  box(out, 'paint', f, [0, 1, -Z], [X, 4.6, Z], TIMBER, { top: false });
  const n = pick(detail, 4, 4, 6, 8);
  for (const x of [-X, 0, X]) for (const z of [-Z, Z]) post(out, 'paint', f, x, z, 1, 4.8, 0.2, n, TIMBER);
  for (const S of around(f, X, Z)) slab(out, 'paint', S, 0, S.length, 3.9, 4.7, -0.15, 0.15, TIMBER);
  if (detail > 1) flat(out, 'paint', side(f, [-X, -Z], [-X, Z]), 0.4, 2 * Z - 0.4, 3.1, 4, 0.05, rgb('4a2f63'));
  brackets(out, f, X, Z, 4.5, 5, 0.7, Math.min(detail, 2), { color: DARK });
  irimoya(out, 'bark', f, { hx: 7.3, hz: 5.9, yE: 4.9, yR: 9.2, gx: 4.9, gable: 0.55, sag: 0.38, lift: 0.4, verge: 0.5 }, detail, barkLook([X + 0.6, Z + 0.6, 0.3], { under: ['paint', DARK, TIMBER], face: ['paint', TIMBER], board: DARK, beams: ['paint', DARK] }));
  top(out, f, 5.2, 9.15, 0.6, 0.5, detail, { color: rgb('8a8c8c') });
  office(out, frame(35, -31.8, 0.4, [-1, 0]), { X: 4.9, Z: 3.4, nx: 4, nz: 3, hx: 6.4, hz: 4.8, yE: 3.7, yR: 6.4, gx: 4.6, dark: true, roof: 'bark', base: 3 }, detail);
}

// ---------------------------------------------------------------------------------- the torii on the hill

/** Path points [x, z, height of the World's ground over Y = 0]. */
const ROWS = [
  [[34.9, -166.9, 22.26], [40.6, -170.4, 22.44], [46.3, -174, 22.6], [52.4, -177.6, 21.85], [58.5, -181.2, 21.22], [64.6, -184.7, 20.54], [70.7, -188.3, 19.89], [78, -193.9, 19.21], [83.5, -199.2, 18.65], [86.3, -205.2, 18.88], [89.2, -211.3, 18.76], [89.8, -217.7, 19.25], [90.3, -224.1, 20.13]],
  [[35.7, -170.6, 22.4], [40, -174.5, 22.85], [47.3, -181.1, 23], [54, -188, 22.55], [58.9, -193, 22.45], [63.7, -197.6, 22.42], [70, -200.6, 21.75], [76.2, -203.6, 20.95], [80.6, -206.6, 20.4], [84.4, -210.6, 19.5], [86.1, -216, 19.65], [87.2, -221.8, 20]],
];
const VERMILION = rgb('e0501f'),
  FADED = rgb('cf5f33'),
  BLACK = rgb('2b2523');
function rows(out, detail) {
  for (const [r, all] of ROWS.entries()) {
    const pts = detail ? all : all.filter((_, i) => i % 3 === 0);
    const run = [0];
    for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = run.at(-1);
    const spot = (s) => {
      let i = 0;
      while (i + 2 < pts.length && run[i + 1] < s) i++;
      const t = (s - run[i]) / (run[i + 1] - run[i]),
        [a, b] = [pts[i], pts[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { p: [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, a[1] + (b[1] - a[1]) * t], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
    };
    const normal = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const g = frame(0, 0, 0);
    // The paved way.
    const W = 1.35;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        [n, m] = [normal(i), normal(i + 1)];
      const q = (v, k, w, y) => [v[0] + k[0] * w, v[2] + y, v[1] + k[1] * w];
      quad(out, 'stone', g, q(a, n, W, 0.35), q(b, m, W, 0.35), q(b, m, -W, 0.35), q(a, n, -W, 0.35), PAVE);
      quad(out, 'stone', g, q(a, n, W, -2.2), q(b, m, W, -2.2), q(b, m, W, 0.35), q(a, n, W, 0.35), STONE);
      quad(out, 'stone', g, q(b, m, -W, -2.2), q(a, n, -W, -2.2), q(a, n, -W, 0.35), q(b, m, -W, 0.35), STONE);
      if (detail > 1) continue;
      // From afar the gates close up into one long vermilion passage.
      const cap = 2.75;
      for (const s of [1, -1]) {
        const w0 = s * 0.95;
        for (const [k, face] of [[w0 + 0.1, 1], [w0 - 0.1, -1]]) {
          const e = [q(a, n, k, 0.3), q(b, m, k, 0.3), q(b, m, k, cap - 0.2), q(a, n, k, cap - 0.2)];
          if (face < 0) e.reverse();
          if (detail || face === s) quad(out, 'paint', g, ...e, FADED);
        }
      }
      quad(out, 'paint', g, q(a, n, 1.4, cap), q(b, m, 1.4, cap), q(b, m, -1.4, cap), q(a, n, -1.4, cap), detail ? rgb('9c3a20') : FADED);
      quad(out, 'paint', g, q(a, n, -1.4, cap - 0.3), q(b, m, -1.4, cap - 0.3), q(b, m, 1.4, cap - 0.3), q(a, n, 1.4, cap - 0.3), VERMILION);
      quad(out, 'paint', g, q(a, n, 1.4, cap - 0.3), q(b, m, 1.4, cap - 0.3), q(b, m, 1.4, cap), q(a, n, 1.4, cap), VERMILION);
      quad(out, 'paint', g, q(b, m, -1.4, cap - 0.3), q(a, n, -1.4, cap - 0.3), q(a, n, -1.4, cap), q(b, m, -1.4, cap), VERMILION);
    }
    const [a, b] = [pts[0], pts.at(-1)],
      ends = [normal(0), normal(pts.length - 1)];
    for (const [v, n, s] of [[a, ends[0], -1], [b, ends[1], 1]]) {
      const q = [[v[0] - n[0] * W, v[2] - 2.2, v[1] - n[1] * W], [v[0] + n[0] * W, v[2] - 2.2, v[1] + n[1] * W], [v[0] + n[0] * W, v[2] + 0.35, v[1] + n[1] * W], [v[0] - n[0] * W, v[2] + 0.35, v[1] - n[1] * W]];
      if (s > 0) q.reverse();
      quad(out, 'stone', g, ...q, STONE);
    }
    if (detail < 2) continue;
    const step = detail === 3 ? 0.52 : 1.5,
      n = Math.round(L / step);
    for (let i = 0; i <= n; i++) {
      const { p, d } = spot((L * i) / n);
      const f = frame(p[0], p[2], p[1] + 0.3, d); // the gate looks along the way
      const k = 1 + 0.07 * (((i * 7 + r * 3) % 5) - 2) * 0.6,
        H = 2.55 * k,
        w = 0.92,
        t = detail === 3 ? 0.13 : 0.2,
        c = i % 4 === 1 ? FADED : VERMILION;
      for (const s of [-1, 1]) {
        box(out, 'paint', f, [s * w - t, -1.8, -t], [s * w + t, H - 0.2, t], c, { top: false });
        if (detail === 3) box(out, 'paint', f, [s * w - t - 0.03, -1.8, -t - 0.03], [s * w + t + 0.03, 0.72, t + 0.03], BLACK);
      }
      if (detail === 3) box(out, 'paint', f, [-w - 0.3, H * 0.74, -0.08], [w + 0.3, H * 0.74 + 0.2, 0.08], c, { bottom: true });
      box(out, 'paint', f, [-w - 0.5, H - 0.24, -t * 1.1], [w + 0.5, H, t * 1.1], c, { bottom: true, topColor: BLACK });
    }
  }
}

// ---------------------------------------------------------------------------------- the courts

function ground(out, detail) {
  // The terrace of the inner halls and the broad stairs up to it.
  const f = frame(0, 0, 0);
  box(out, 'stone', f, [-24, -1.8, -50.5], [21, UP, -12.9], STONE, { topColor: GRAVEL });
  box(out, 'stone', f, [-24, -1.8, -60.2], [13, UP, -50.4], STONE, { topColor: GRAVEL });
  flight(out, 'stone', frame(6, -12.9, 0), 9.2, 0, UP, 4, 0, 11, detail, PAVE, { side: STONE, wall: 0.5, base: 1 });
  box(out, 'stone', f, [-5.4, -1.8, -16], [17.4, UP + 0.12, -13.4], PAVE);
  // Paving from the gate to the outer hall.
  box(out, 'stone', f, [3.4, -1.8, 9.2], [9.4, 0.16, 18.4], PAVE);
}

function build(out, detail) {
  myojin(out, frame(5.55, 52.9, -3.6), { half: 3.15, h: 8.1, r: 0.42, color: RED, cap: BLACK, lift: 0.55 }, detail);
  romon(out, detail);
  gaihaiden(out, detail);
  naihaiden(out, detail);
  nagare(out, frame(5.6, -43.4, UP), { hx: 8.2, zb: -4.6, zr: -0.9, zf: 8.8, yb: 6.6, yr: 11.6, yf: 5, X: 5.7, z0: -2.7, z1: 3.2, F: 2, zp: 7.2, n: 5 }, detail);
  pickets(out, frame(0, 0, UP), [[-4, -35.2], [-4, -49.8], [15.4, -49.8], [15.4, -35.2]].reverse(), 0, 1.6, detail);
  nagare(out, frame(-12.1, -54, UP), { hx: 5.3, zb: -4.4, zr: -1.4, zf: 5, yb: 4.6, yr: 7.9, yf: 3.5, X: 3.6, z0: -2.8, z1: 1.2, F: 1.3, zp: 3.9, n: 3, ridgeH: 0.6 }, detail);
  office(out, frame(-15, -9.6, 0.1), { X: 4.7, Z: 4.4, nx: 5, nz: 4, hx: 5.9, hz: 5.6, yE: 3.8, yR: 7, gx: 3.4, base: 2.6 }, detail);
  office(out, frame(-16.7, -24.2, 1.9, [1, 0]), { X: 8, Z: 2.7, nx: 8, nz: 3, hx: 9.2, hz: 3.95, yE: 3.6, yR: 6, gx: 8.1, base: 4 }, detail);
  kagura(out, detail);
  // The water pavilion before the gate.
  const w = frame(-4.4, 35.5, -2.7);
  box(out, 'stone', w, [-3.4, -1.6, -2.6], [3.4, 0.35, 2.6], PAVE);
  if (detail) box(out, 'stone', w, [-1.6, 0.3, -0.7], [1.6, 1.1, 0.7], STONE);
  for (const x of detail > 1 ? [-2.7, 0, 2.7] : [-2.7, 2.7]) for (const z of [-2, 2]) post(out, 'paint', w, x, z, 0.2, 3.2, 0.17, pick(detail, 4, 4, 5, 8), RED);
  box(out, 'plaster', w, [-2.8, 2.8, -2.1], [2.8, 3.4, 2.1], WHITE, { bottom: true });
  irimoya(out, 'copper', w, { hx: 4, hz: 3.3, yE: 3.3, yR: 5.5, gx: 3.6, gable: 1, sag: 0.35, lift: 0.3, verge: 0.4 }, detail, copperLook([2.8, 2.1, 0.35, 3.3]));
  green(out, w, 3.9, 5.45, 0.4, 0.4, detail);
  rows(out, detail);
  ground(out, detail);
}

/** From kilometres away: brown and green roofs over vermilion, the gate and its torii, the rows on the hill. */
function skyline(out) {
  const block = (g, slot, color, hx, hz, y0, yE, yR, r, X, Z, wall = RED) => {
    box(out, 'paint', g, [-X, y0, -Z], [X, yE + 0.2, Z], wall, { top: false });
    for (let k = 0; k < 4; k++) skin(out, slot, g, slopeRows(k, { hx, hz, tx: r, tz: 0, yE, yT: yR, sag: 0, lift: 0 }, 1, 1), color);
  };
  myojin(out, frame(5.55, 52.9, -3.6), { half: 3.15, h: 8.1, r: 0.5, color: RED, cap: BLACK, lift: 0.55, shoe: null }, 0);
  const g = frame(6.35, 23, -0.3);
  block(g, 'bark', BARK, 8.1, 5.8, -4, 9.8, 14.9, 5.4, 5, 2.9);
  box(out, 'paint', g, [-6.5, 6.1, -4.3], [6.5, 7.2, 4.3], RED, { bottom: true });
  for (const x of [-4.1, 16.5]) block(frame(x, 23, -0.3), 'bark', BARK, 4.4, 3, -4, 3.4, 6.2, 4.4, 4.2, 1.8, WHITE);
  block(frame(6, 3.7, 0), 'bark', BARK, 8.6, 6.35, -1, 5.3, 10.6, 5.7, 6.3, 4);
  block(frame(6, -28.3, UP), 'copper', PATINA, 10.9, 6.4, -2, 4.7, 10.1, 7.8, 8.7, 4.4);
  const n = nagareSection(-4.6, 6.6, -0.9, 11.9, 8.8, 5, 1);
  const f = frame(5.6, -43.4, UP);
  sectionRoof(out, 'bark', f, n, 8.2, 0, { color: BARK, edge: EDGE, thick: 0.5 });
  box(out, 'plaster', f, [-5.7, -2, -2.7], [5.7, 7, 3.2], WHITE, { top: false });
  const e = frame(-12.1, -54, UP);
  sectionRoof(out, 'bark', e, nagareSection(-4.4, 4.6, -1.4, 8, 5, 3.5, 1), 5.3, 0, { color: BARK, edge: EDGE, thick: 0.5 });
  box(out, 'plaster', e, [-3.6, -2, -2.8], [3.6, 5, 1.2], WHITE, { top: false });
  sectionRoof(out, 'bark', frame(5.7, -21, UP, [-1, 0]), waveSection(6.2, 4.5, 2.75, 1), 3.3, 0, { color: BARK, edge: EDGE });
  block(frame(-15, -9.6, 0.1), 'copper', PATINA, 5.9, 5.6, -2.6, 3.7, 7.2, 3.4, 4.7, 4.4);
  block(frame(-16.7, -24.2, 1.9, [1, 0]), 'copper', PATINA, 9.2, 3.95, -4, 3.5, 6.2, 8.1, 8, 2.7);
  block(frame(31.6, -21.2, 0.1), 'bark', BARK, 7.3, 5.9, -2.6, 4.8, 9.6, 5, 4.9, 4, TIMBER);
  block(frame(35, -31.8, 0.4, [-1, 0]), 'bark', BARK, 6.4, 4.8, -3, 3.6, 6.6, 4.6, 4.9, 3.4, TIMBER);
  block(frame(-4.4, 35.5, -2.7), 'copper', PATINA, 4, 3.3, -1.6, 3.2, 5.7, 3.8, 2.8, 2.1);
  rows(out, 0);
  ground(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'bark', 'copper', 'plaster', 'paint'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
