/**
 * Meiji Shrine (Meiji Jingu), Tokyo: the main sanctuary as rebuilt in 1958. The two-storeyed south gate and
 * the corridors round the outer court with their east and west gates, the outer worship hall on its broad
 * steps, the inner court, the inner worship hall with a dormer gable over its wave-shaped porch, the main
 * hall behind its own roofed walls, the halls on both sides, the kagura hall and the great plain torii.
 *
 * Frame (footprint.json): the front faces +Z, south; Y = 0 is the ground round the shrine. Plans follow the
 * mapped roofs and courts; heights are read from photographs. Roofs are the new copper of the 2010s,
 * dark brown with redder edges, over dark unpainted cypress.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { GOLD, WHITE, around, bays, box, brackets, flat, flight, frame, hipped, irimoya, lathe, myojin, nagareSection, patch, pick, post, quad, railing, rgb, ridge, sectionRoof, side, slab, slopeRows, skin, waveSection } from './wa.mjs';

export const surfaces = {
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};

const ROOF = rgb('695e5a'),
  EDGE = rgb('744a3e'),
  RIDGE = rgb('624239'),
  TIMBER = rgb('6b4a36'),
  DARK = rgb('3a2820'),
  BEAM = rgb('54382a'),
  STONE = rgb('bdb8ac'),
  PAVE = rgb('cfcabd'),
  GRAVEL = rgb('b5b2ab'),
  TAN = rgb('8d6544'),
  CYPRESS = rgb('c9ab85'),
  SHIP = rgb('d9a441'),
  UNDER = ['wood', BEAM, WHITE],
  C = 5.4, // the shrine's axis
  UP = 1.75; // the inner court

const look = (wall, more) => ({ color: ROOF, edge: EDGE, hipColor: EDGE, under: UNDER, wall, thick: 0.4, rafters: 0.6, face: ['wood', DARK], board: BEAM, beams: ['wood', TIMBER], ...more });
const top = (out, f, half, y, h, w, detail, more) => ridge(out, f, half, y, h, w, detail, { slot: 'copper', color: RIDGE, cap: RIDGE, pale: ROOF, ...more });
/** Walls of dark bays: white lattice over boards, or open. */
const screen = (open) => (open ? () => [null, WHITE, ''] : (i) => (i % 3 === 1 ? ['wood', TIMBER] : ['plaster', WHITE, 'lattice']));

/** A corridor under a hipped or gabled roof, from (x0, z0) to (x1, z1); its long sides may be open. */
function corridor(out, [x0, z0, x1, z1], y, { h = 3.1, rise = 2.5, ends = 'hip', open = false, floor = 0.35, base = 1.6, wall = 1.1 }, detail) {
  const along = x1 - x0 >= z1 - z0,
    f = frame((x0 + x1) / 2, (z0 + z1) / 2, y, along ? [0, 1] : [1, 0]),
    hx = Math.max(x1 - x0, z1 - z0) / 2,
    hz = Math.min(x1 - x0, z1 - z0) / 2,
    X = hx - wall,
    Z = hz - wall;
  box(out, 'stone', f, [-hx + 0.5, -base - y, -hz + 0.5], [hx - 0.5, floor, hz - 0.5], STONE, { topColor: PAVE });
  if (open) box(out, 'wood', f, [-X, floor - 0.05, -Z * 0.15], [X, h + 0.1, Z * 0.15], DARK, { top: false });
  else box(out, 'wood', f, [-X, floor - 0.05, -Z], [X, h + 0.1, Z], DARK, { top: false });
  around(f, X, Z).forEach((S, k) => {
    const n = Math.max(1, Math.round(S.length / (detail === 3 ? 3 : 7)));
    if (detail > 1) bays(out, S, 0, S.length, detail > 1 ? n : 1, floor, h, detail, { post: TIMBER, slot: 'wood', panel: screen(open), width: 0.26, bars: TIMBER });
  });
  const o = { hx, hz, yE: h, yR: h + rise };
  if (ends === 'hip') hipped(out, 'copper', f, { hx, hz, tx: hx - hz, tz: 0, yE: h, yT: h + rise, sag: 0.3, lift: 0.12 }, detail, { ...look([X, Z, 0.3]), cols: pick(detail, 1, 1, 1, 4), rows: pick(detail, 1, 1, 2, 3), rafters: detail === 3 ? 0.9 : 0 });
  else irimoya(out, 'copper', f, { ...o, gx: hx - 0.3, gable: 1, sag: 0.3, lift: 0.12, verge: 0.3 }, detail, look([X, Z, 0.3, h], { rafters: 0.9 }));
  if (detail > 1) top(out, f, (ends === 'hip' ? hx - hz : hx) - 0.1, h + rise - 0.06, 0.4, 0.4, detail);
}
/** A roofed wall, a ridge of copper on boards and white lattice. */
function wall(out, pts, y, detail, { h = 2.4, w = 1.1, rise = 0.8, base = 1.6 } = {}) {
  const f = frame(0, 0, y);
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]);
    if (detail > 1) slab(out, 'stone', S, -0.3, S.length + 0.3, -base - y, 0.4, -0.35, 0.35, STONE, { bottom: false });
    slab(out, 'wood', S, -0.15, S.length + 0.15, detail > 1 ? 0.35 : -base, h + 0.1, -0.15, 0.15, TIMBER, { bottom: false, top: false });
    if (detail > 1) {
      const n = Math.max(1, Math.round(S.length / 2.4));
      for (const s of [1, -1])
        for (let k = 0; k < n; k++) {
          const a = (S.length * (k + 0.1)) / n,
            b = (S.length * (k + 0.9)) / n,
            q = [S.q(a, h * 0.5, s * 0.21), S.q(b, h * 0.5, s * 0.21), S.q(b, h * 0.85, s * 0.21), S.q(a, h * 0.85, s * 0.21)];
          if (s < 0) q.reverse();
          quad(out, 'plaster', f, ...q, WHITE);
        }
    }
    const u0 = -w,
      u1 = S.length + w;
    for (const s of [1, -1]) {
      const q = [S.q(u0, h, s * w), S.q(u1, h, s * w), S.q(u1, h + rise, 0), S.q(u0, h + rise, 0)],
        e = [S.q(u0, h - 0.18, s * w), S.q(u1, h - 0.18, s * w), S.q(u1, h, s * w), S.q(u0, h, s * w)],
        b = [S.q(u0, h - 0.18, 0), S.q(u1, h - 0.18, 0), S.q(u1, h - 0.18, s * w), S.q(u0, h - 0.18, s * w)];
      if (s < 0) for (const l of [q, e, b]) l.reverse();
      quad(out, 'copper', f, ...q, ROOF);
      quad(out, 'copper', f, ...e, EDGE);
      quad(out, 'wood', f, ...b, BEAM);
    }
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const q = [S.q(u, h - 0.18, w), S.q(u, h - 0.18, -w), S.q(u, h, -w), S.q(u, h, w)];
      if (s < 0) q.reverse();
      quad(out, 'copper', f, ...q, EDGE);
      const t = [S.q(u, h, w), S.q(u, h, -w), S.q(u, h + rise, 0)];
      if (s < 0) t.reverse();
      patch(out, 'copper', f, t[0], t[1], t[2], t[2], EDGE);
    }
  }
}

/** The south gate: two storeys, three bays, open below, a railed gallery and one great hip-and-gable roof. */
function southGate(out, detail) {
  const f = frame(4.85, 96.3, 0.3),
    X = 5.1,
    Z = 3.1;
  box(out, 'stone', f, [-6.6, -2, -4.6], [6.6, 0.35, 4.6], PAVE);
  flight(out, 'stone', frame(4.85, 100.9, 0.3), 6.2, 0, 0.35, 1.6, -0.3, 4, detail, PAVE, { side: STONE, wall: 0 });
  const n = pick(detail, 4, 4, 8, 12);
  for (const x of [-X, -1.95, 1.95, X]) for (const z of [-Z, 0, Z]) if (detail > 1 || z) post(out, 'wood', f, x, z, 0.2, 5, 0.33, n, TIMBER);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -1.95] : [1.95, X];
    box(out, 'wood', f, [a, 0.3, -0.2], [b, 4.9, 0.2], TIMBER, { top: false });
    box(out, 'wood', f, [s * X - 0.15, 0.3, -Z], [s * X + 0.15, 4.9, Z], TIMBER, { top: false });
    if (detail > 1) for (const d of [1, -1]) box(out, 'paint', f, [(a + b) / 2 - 0.7, 1.4, d * 0.2 - 0.03], [(a + b) / 2 + 0.7, 3.4, d * 0.2 + 0.03], rgb('7b5a40'));
  }
  if (detail > 1) for (const s of [-1, 1]) box(out, 'wood', f, [s * 1.9 - 0.12, 0.35, -2.1], [s * 1.9 + 0.12, 4.2, -0.1], TAN);
  box(out, 'wood', f, [-X - 0.1, 4.2, -Z - 0.1], [X + 0.1, 5.3, Z + 0.1], TIMBER, { bottom: true });
  brackets(out, f, X, Z, 5, 6.1, 1.3, detail, { color: TIMBER, slot: 'wood', step: 1.7, under: ['wood', DARK] });
  box(out, 'wood', f, [-6.6, 6, -4.6], [6.6, 6.28, 4.6], TIMBER, { bottom: true });
  railing(out, f, [[-6.5, 4.5], [6.5, 4.5], [6.5, -4.5], [-6.5, -4.5], [-6.5, 4.5]], 6.28, detail, { color: TIMBER, slot: 'wood', h: 0.85, caps: false, gap: 1.4 });
  const x = 4.7,
    z = 2.75;
  box(out, 'wood', f, [-x, 6.2, -z], [x, 9.4, z], DARK, { top: false });
  around(f, x, z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 2 : 3, 6.3, 8.5, detail, { post: TIMBER, slot: 'wood', panel: (i, m) => (m === 3 && i === 1 ? ['wood', TAN] : ['plaster', WHITE, 'lattice']), width: 0.4, bars: TIMBER }));
  brackets(out, f, x, z, 8.4, 9.7, 2, detail, { color: TIMBER, slot: 'wood', step: 1.6, under: ['wood', DARK] });
  if (detail > 1) for (const [r, y] of [[1, 9], [1.55, 9.35]]) for (const S of around(f, x + r, z + r)) flat(out, 'plaster', S, 0, S.length, y - 0.06, y + 0.06, 0.06, WHITE);
  irimoya(out, 'copper', f, { hx: 8.05, hz: 6.15, yE: 9.7, yR: 14.3, gx: 5.2, gable: 0.5, sag: 0.4, lift: 0.75, verge: 0.6 }, detail, look([x + 1.9, z + 1.9, 0.3], { thick: 0.5, rafters: 0.45 }));
  top(out, f, 5.65, 14.25, 0.7, 0.55, detail);
}

/** A gate in the side corridors: four posts, high open passage, a gabled roof across the corridor. */
function sideGate(out, x, z, hx, hz, detail) {
  const f = frame(x, z, 0.3, [1, 0]); // local X runs along the corridor
  box(out, 'stone', f, [-hz + 0.8, -1.9, -hx + 0.3], [hz - 0.8, 0.3, hx - 0.3], PAVE);
  for (const s of [-1, 1]) {
    box(out, 'wood', f, [s * 2.4 - 0.2, 0.2, -2.6], [s * 2.4 + 0.2, 5.6, 2.6], TIMBER, { top: false });
    if (detail > 1) box(out, 'wood', f, [s * 1.7 - 0.75, 0.3, -0.1], [s * 1.7 + 0.5, 4, 0.1], TAN);
  }
  box(out, 'wood', f, [-2.5, 4.1, -2.6], [2.5, 5.4, 2.6], TIMBER, { bottom: true });
  irimoya(out, 'copper', f, { hx: hz, hz: hx, yE: 5, yR: 8.2, gx: hz - 0.4, gable: 1, sag: 0.35, lift: 0.3, verge: 0.4 }, detail, look([2.5, 2.7, 0.35, 5]));
  if (detail > 1) top(out, f, hz - 0.1, 8.15, 0.5, 0.45, detail);
}

/** The outer worship hall: five open bays under the largest roof, on nine broad steps. */
function gehaiden(out, detail) {
  const f = frame(5, 33.3, UP),
    X = 10,
    Z = 6.9;
  box(out, 'stone', f, [-12.4, -3.4, -9.4], [12.4, 0.1, 8.6], PAVE);
  flight(out, 'stone', frame(5, 41.9, 0.3), 15.5, 0, UP - 0.2, 4.4, 0, 9, detail, PAVE, { side: STONE, wall: 0.5, base: 1 });
  box(out, 'stone', f, [-15.4, -3.4, 5.5], [15.4, 0, 8.7], PAVE);
  const n = pick(detail, 4, 4, 8, 12);
  for (const z of [-Z, -2.2, 2.2, Z]) for (let i = 0; i < 6; i++) if (detail > 1 || Math.abs(z) > 3) post(out, 'wood', f, -X + 4 * i, z, 0, 6.6, 0.36, n, TIMBER);
  // The way between the inner posts is closed only by low rails and hangings.
  for (const s of [-1, 1]) box(out, 'wood', f, [s * (X - 0.1) - 0.15, 0, -Z], [s * (X - 0.1) + 0.15, 6.4, Z], TIMBER, { top: false });
  box(out, 'wood', f, [-X, 4.4, -Z], [X, 6.7, Z], BEAM, { bottom: true });
  for (const d of [1, -1]) {
    const S = side(f, [-d * X, d * Z], [d * X, d * Z]);
    if (detail > 1) for (let i = 0; i < 5; i++) {
      slab(out, 'plaster', S, 4 * i + 0.5, 4 * i + 3.5, 4.45, 5.2, 0, 0.1, WHITE);
      slab(out, 'paint', S, 4 * i + 0.5, 4 * i + 3.5, 3.5, 4.5, -0.5, -0.4, rgb('c9b04a'));
      if (detail === 3) for (let k = 1; k < 5; k++) slab(out, 'wood', S, 4 * i + 0.5 + k * 0.6 - 0.05, 4 * i + 0.5 + k * 0.6 + 0.05, 4.45, 5.2, 0.05, 0.16, TIMBER, { bottom: false, top: false });
    }
    slab(out, 'wood', S, 0, S.length, 5.2, 5.6, 0, 0.2, TIMBER);
    if (detail === 3) for (let i = 0; i < 6; i++) flat(out, 'paint', S, 4 * i - 0.18 + (i === 0 ? 0.2 : i === 5 ? -0.2 : 0), 4 * i + 0.18 + (i === 0 ? 0.2 : i === 5 ? -0.2 : 0), 5.25, 5.55, 0.28, GOLD);
  }
  if (detail > 1) {
    box(out, 'wood', f, [-8.5, 0, 0.6], [8.5, 0.75, 1.9], TAN);
    for (const s of [-1, 1]) railing(out, frame(5, 33.3, UP), s < 0 ? [[-15.2, 8.5], [-10.6, 8.5]] : [[10.6, 8.5], [15.2, 8.5]], 0, detail, { color: TIMBER, slot: 'wood', h: 0.8, caps: false, gap: 1.6 });
  }
  brackets(out, f, X, Z, 6.3, 7, 1.7, detail, { color: TIMBER, slot: 'wood', step: 2, under: ['wood', DARK] });
  irimoya(out, 'copper', f, { hx: 12.8, hz: 9.8, yE: 6.8, yR: 14, gx: 8.7, gable: 0.52, sag: 0.4, lift: 0.75, verge: 0.6 }, detail, look([X + 1.6, Z + 1.6, 0.35], { thick: 0.55, rafters: 0.5 }));
  top(out, f, 9.2, 13.95, 0.95, 0.7, detail);
  if (detail > 1) for (const d of [1, -1]) for (const x of [-6, 0, 6]) flat(out, 'paint', side(f, [-d * 9, d * 0.36], [d * 9, d * 0.36]), 9 + x - 0.22, 9 + x + 0.22, 14.2, 14.65, 0.06, GOLD);
}

/** The inner worship hall: a long hall, a dormer gable, a wave-shaped gable over the steps, lower wings. */
function naihaiden(out, detail) {
  const f = frame(5.4, 5.7, UP);
  const X = 9.4,
    Z = 3.9;
  box(out, 'stone', f, [-17.9, -3.4, -5], [17.9, 0.85, 5.1], STONE, { topColor: PAVE });
  flight(out, 'stone', frame(5.4, 10.8, UP), 4.6, 0, 0.85, 1.6, 0, 4, detail, PAVE, { side: STONE, wall: 0 });
  for (const s of [-1, 1]) {
    const g = frame(5.4 + s * 13.7, 5.8, UP);
    box(out, 'wood', g, [-4, 0.8, -3], [4, 4.4, 3], DARK, { top: false });
    around(g, 4, 3).forEach((S) => bays(out, S, 0, S.length, 2, 0.85, 4.1, detail, { post: TIMBER, slot: 'wood', panel: screen(false), width: 0.3, bars: TIMBER }));
    irimoya(out, 'copper', g, { hx: 5, hz: 5.1, yE: 4.2, yR: 7.6, gx: 4.2, gable: 0.6, sag: 0.35, lift: 0.4, verge: 0.5 }, detail, look([4.6, 3.6, 0.3]));
    if (detail > 1) top(out, g, 4.4, 7.55, 0.5, 0.45, detail);
  }
  box(out, 'wood', f, [-X, 0.8, -Z], [X, 5.4, Z - 0.05], DARK, { top: false });
  around(f, X, Z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 2 : 5, 0.85, 5, detail, { post: TIMBER, slot: 'wood', panel: screen(k === 0), width: 0.36, bars: TIMBER }));
  if (detail > 1) {
    const S = side(f, [-X, Z], [X, Z]);
    for (let i = 0; i < 5; i++) slab(out, 'paint', S, 3.76 * i + 0.3, 3.76 * i + 3.46, 3.2, 4.2, 0.06, 0.18, SHIP);
    for (const s of [-1, 1]) railing(out, f, s < 0 ? [[-9.4, 4.95], [-4.9, 4.95]] : [[4.9, 4.95], [9.4, 4.95]], 0.85, detail, { color: TIMBER, slot: 'wood', h: 0.75, caps: false, gap: 1.5 });
  }
  brackets(out, f, X, Z, 4.9, 5.6, 1, detail, { color: TIMBER, slot: 'wood', step: 1.9, under: ['wood', DARK] });
  irimoya(out, 'copper', f, { hx: 11.4, hz: 5.9, yE: 5.5, yR: 10.8, gx: 8.6, gable: 0.55, sag: 0.38, lift: 0.5, verge: 0.55 }, detail, look([X + 0.9, Z + 0.9, 0.35], { thick: 0.5 }));
  top(out, f, 9, 10.75, 0.8, 0.6, detail);
  // The dormer gable on the front slope: its ridge runs back into the main roof.
  const d = frame(5.4, 5.7 + 2.3, UP, [-1, 0]); // local X looks to world +Z
  const rise = [[-4.6, 6.6], [-3, 7.45], [-1.5, 8.7], [0, 10.4], [1.5, 8.7], [3, 7.45], [4.6, 6.6]];
  sectionRoof(out, 'copper', d, detail > 1 ? rise : rise.filter((_, i) => i % 3 === 0), 2.6, detail, { color: ROOF, edge: EDGE, thick: 0.4, under: ['wood', BEAM], board: ['wood', TIMBER] });
  patch(out, 'wood', f, [-3.4, 6.7, 4.4], [3.4, 6.7, 4.4], [0, 9.9, 4.4], [0, 9.9, 4.4], DARK);
  if (detail > 1) top(out, d, 2.5, 10.35, 0.45, 0.45, detail);
  if (detail > 1) flat(out, 'paint', side(f, [-4, 4.95], [4, 4.95]), 3.55, 4.45, 8.75, 9.5, 0, GOLD);
  // The wave-shaped gable over the steps.
  const p = frame(5.4, 5.7 + 5.6, UP, [-1, 0]);
  sectionRoof(out, 'copper', p, waveSection(5.9, 5.15, 1.65, detail, 0.15), 1.7, detail, { color: ROOF, edge: EDGE, thick: 0.45, under: ['wood', BEAM], board: ['wood', TIMBER] });
  const S = side(f, [-5, 6.4], [5, 6.4]);
  const inner = waveSection(4.6, 4.7, 1.25, detail, 0);
  for (let i = 0; i + 1 < inner.length; i++) quad(out, 'wood', f, [inner[i][0], 4.3, 6.3], [inner[i + 1][0], 4.3, 6.3], [inner[i + 1][0], inner[i + 1][1], 6.3], [inner[i][0], inner[i][1], 6.3], DARK);
  slab(out, 'wood', S, 0, 10, 3.95, 4.5, -0.25, 0.2, TIMBER);
  for (const s of [-1, 1]) post(out, 'wood', f, s * 4.6, 6.35, -0.2, 4.4, 0.3, pick(detail, 4, 5, 8, 10), TIMBER);
  if (detail > 1) {
    slab(out, 'paint', S, 0.7, 9.3, 2.8, 3.95, 0, 0.08, SHIP);
    flat(out, 'paint', side(f, [-5, 7.32], [5, 7.32]), 3.9, 6.1, 5.95, 6.5, 0, GOLD);
    for (const s of [-1, 1]) flat(out, 'paint', side(f, [-5, 7.32], [5, 7.32]), 5 + s * 4.2 - 0.5, 5 + s * 4.2 + 0.5, 4.75, 5.15, 0, GOLD);
    box(out, 'copper', f, [-0.6, 6.7, 6.9], [0.6, 7.7, 7.3], RIDGE);
  }
}

/** The main hall: three bays under a flowing roof whose front runs far out over the steps. */
function honden(out, detail) {
  const f = frame(5.35, -16.2, UP),
    hx = 8.05,
    X = 5.2,
    z0 = -5,
    z1 = 1.8,
    F = 2.2;
  box(out, 'stone', f, [-7, -3.4, -6.6], [7, 0.8, 7], STONE, { topColor: PAVE });
  const sec = nagareSection(-7.7, 7.4, -2.2, 13, 8.1, 5.2, detail);
  sectionRoof(out, 'copper', f, sec, hx, detail, { color: ROOF, edge: EDGE, thick: 0.6, under: ['wood', BEAM], board: ['wood', TIMBER], plate: GOLD, lift: 0.3 });
  const at = (z) => { for (let i = 0; i + 1 < sec.length; i++) if (z <= sec[i + 1][0]) return sec[i][1] + ((sec[i + 1][1] - sec[i][1]) * (z - sec[i][0])) / (sec[i + 1][0] - sec[i][0]) - 0.6; return 4.6; };
  box(out, 'wood', f, [-X, 0.7, z0], [X, Math.min(at(z0), at(z1)) - 0.1, z1], TIMBER, { top: false });
  for (const s of [1, -1]) {
    const zs = [z0, ...sec.map((p) => p[0]).filter((z) => z > z0 + 0.1 && z < z1 - 0.1), z1];
    for (let i = 0; i + 1 < zs.length; i++) {
      const q = [[s * (X + 0.02), 0.7, zs[i + 1]], [s * (X + 0.02), 0.7, zs[i]], [s * (X + 0.02), at(zs[i]) + 0.05, zs[i]], [s * (X + 0.02), at(zs[i + 1]) + 0.05, zs[i + 1]]];
      if (s < 0) q.reverse();
      quad(out, 'wood', f, ...q, TIMBER);
    }
  }
  if (detail) {
    around(frame(5.35, -16.2 + (z0 + z1) / 2, UP), X, (z1 - z0) / 2).forEach((S, k) => {
      const m = k % 2 ? 2 : 3;
      for (let i = 0; i <= m; i++) slab(out, 'wood', S, (S.length * i) / m - 0.22, (S.length * i) / m + 0.22, 0.75, 6.6, 0, 0.25, BEAM, { bottom: false });
      if (detail > 1) { slab(out, 'wood', S, 0, S.length, 5.9, 6.4, 0, 0.2, BEAM); slab(out, 'wood', S, 0, S.length, 3.9, 4.2, 0, 0.2, BEAM); }
    });
    box(out, 'wood', f, [-X - 1.4, F - 0.28, z0 - 1.2], [X + 1.4, F, z1 + 1.5], TAN, { bottom: true });
    railing(out, f, [[X + 1.3, z1 + 1.4], [X + 1.3, z0 - 1.1], [-X - 1.3, z0 - 1.1], [-X - 1.3, z1 + 1.4]], F, detail, { color: TIMBER, slot: 'wood', h: 0.75, caps: false, gap: 2 });
    flight(out, 'wood', frame(5.35, -16.2 + z1 + 1.5, UP), 2, 0, F, 2.7, 0.8, 7, detail, TAN, { wall: 0 });
    for (let i = 0; i < 4; i++) if (detail > 1 || i % 3 === 0) post(out, 'wood', f, -X + (2 * X * i) / 3, 6.4, 0.7, at(6.4), 0.28, pick(detail, 4, 4, 6, 8), BEAM);
    slab(out, 'wood', side(f, [-X, 6.4], [X, 6.4]), -0.4, 2 * X + 0.4, 3.85, 4.35, -0.2, 0.2, BEAM);
    top(out, f, hx - 0.06, 12.95, 1, 0.75, detail, { z: -2.2 });
  }
  // The hall of prayers that joins it to the inner worship hall.
  const g = frame(5.2, -5.2, UP, [1, 0]);
  box(out, 'wood', g, [-7.2, -0.2, -4.4], [2.2, 5, 4.4], TIMBER, { top: false });
  if (detail > 1) for (const S of [side(g, [-7.2, 4.4], [2.2, 4.4]), side(g, [2.2, -4.4], [-7.2, -4.4])]) bays(out, S, 0, S.length, 3, 0.8, 4.4, detail, { post: BEAM, slot: 'wood', panel: screen(false), width: 0.3, bars: TIMBER });
  irimoya(out, 'copper', g, { hx: 8, hz: 6.1, yE: 4.9, yR: 8.6, gx: 7.8, gable: 1, sag: 0.35, lift: 0.1, verge: 0.2 }, detail, look([2.2, 4.4, 0.35, 4.9]));
}

/** A closed hall: dark boards and white lattice under a hip-and-gable roof. */
function hall(out, f, { X, Z, h, hx, hz, yR, gx, n, m, floor = 0.6, gable = 0.5, lift = 0.35, base = 1.8, panel }, detail) {
  box(out, 'stone', f, [-X - 0.7, -base, -Z - 0.7], [X + 0.7, floor, Z + 0.7], STONE, { topColor: PAVE });
  box(out, 'wood', f, [-X, floor - 0.05, -Z], [X, h + 0.1, Z], DARK, { top: false });
  around(f, X, Z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? m : n, floor, h - 0.3, detail, { post: TIMBER, slot: 'wood', panel: panel ?? screen(false), width: 0.3, bars: TIMBER }));
  irimoya(out, 'copper', f, { hx, hz, yE: h, yR, gx, gable, sag: 0.34, lift, verge: 0.5 }, detail === 2 && hx < 5 ? 1 : detail, look([X + 0.3, Z + 0.3, 0.3]));
  if (detail > 1) top(out, f, gx + 0.3, yR - 0.05, 0.55, 0.5, detail);
}

const HALLS = [
  // west and east of the inner worship hall
  [frame(-26.15, -2.1, UP - 0.3), { X: 5.7, Z: 5.6, h: 4.3, hx: 7.25, hz: 7.1, yR: 9, gx: 4.4, n: 4, m: 4, base: 3 }],
  [frame(39.3, 6.15, UP - 0.3, [1, 0]), { X: 6.5, Z: 3.7, h: 4.2, hx: 7.85, hz: 5.1, yR: 7.8, gx: 5.6, n: 5, m: 3, base: 3 }],
  // the kagura hall: glass between dark posts under one long roof
  [frame(63.9, 19.2, 0.1, [-1, 0]), { X: 29.4, Z: 10.4, h: 6.2, hx: 32.2, hz: 13.1, yR: 14.2, gx: 25.5, n: 13, m: 5, base: 2, lift: 0.5, gable: 0.55, panel: (i) => ['paint', i % 2 ? rgb('5b6a6c') : rgb('4d5b5e')] }],
  // the long hall outside the east gate
  [frame(56.2, 82.8, 0.1), { X: 12.7, Z: 4.1, h: 3.7, hx: 13.8, hz: 5.2, yR: 7.4, gx: 11.6, n: 8, m: 3, base: 2 }],
  // small store houses in the innermost court
  [frame(-9.7, -29.8, UP), { X: 3.1, Z: 2.6, h: 3.6, hx: 4.1, hz: 3.65, yR: 6.4, gx: 3.6, n: 3, m: 2, base: 3.2, gable: 0.7 }],
  [frame(16.2, -18.9, UP, [1, 0]), { X: 2.6, Z: 1, h: 3, hx: 3.3, hz: 1.7, yR: 4.6, gx: 3, n: 2, m: 1, base: 3.2, gable: 1 }],
  [frame(27.6, -29.2, UP, [1, 0]), { X: 2.4, Z: 2, h: 3, hx: 3.1, hz: 2.8, yR: 5.2, gx: 2.8, n: 2, m: 2, base: 3.2, gable: 0.7 }],
];
const CORRIDORS = [
  // round the outer court
  [[-27.9, 98.4, -5.2, 105.2], 0.3, {}],
  [[15.6, 98.4, 38.5, 105.2], 0.3, {}],
  [[-27.9, 38.7, -21.5, 105.2], 0.3, {}],
  [[32.2, 38.7, 38.5, 105.2], 0.3, {}],
  [[-11.7, 92.8, -1.2, 100.1], 0.3, { h: 3.6, rise: 2.7, ends: 'gable' }],
  [[10.9, 92.8, 22.2, 100.1], 0.3, { h: 3.6, rise: 2.7, ends: 'gable' }],
  // the wings of the outer worship hall, and the ways round the inner court
  [[-32.2, 28.6, -5.5, 38.7], UP - 0.2, { h: 3.9, rise: 3.4, wall: 1.7, base: 1.4 }],
  [[15.5, 28.6, 44.2, 38.6], UP - 0.2, { h: 3.9, rise: 3.4, wall: 1.7, base: 1.4 }],
  [[-20.3, 9.5, -12.8, 32], UP, { h: 3.4, rise: 2.7, base: 1.4 }],
  [[24.8, 9.5, 32.6, 32], UP, { h: 3.4, rise: 2.7, base: 1.4 }],
  [[-11.4, 9.8, -4.9, 30.5], UP, { h: 3.4, rise: 2.4, open: true, base: 1.4 }],
  [[15.9, 9.8, 22.5, 30.5], UP, { h: 3.4, rise: 2.4, open: true, base: 1.4 }],
  [[-32.3, 3.5, -23.9, 32], UP - 0.2, { h: 3.5, rise: 2.9, base: 1.4 }],
  [[-21, 5, -11.4, 10.7], UP, { h: 3.4, rise: 2.2, base: 1.4 }],
  [[22, 4.9, 36, 10.4], UP, { h: 3.4, rise: 2.2, base: 1.4 }],
  // round the innermost court
  [[-27.7, -48.3, 38.5, -41.3], UP - 0.5, { h: 3.4, rise: 2.6 }],
  [[-27.7, -48.3, -20.7, -30.8], UP - 0.5, { h: 3.4, rise: 2.6 }],
  [[32.4, -48.3, 38.5, -30.7], UP - 0.5, { h: 3.4, rise: 2.4 }],
];
const WALLS = [
  [[-26.5, -31.5], [-26.5, -9]],
  [[37.4, -31.5], [37.4, -1.5]],
  [[-10.2, 0.8], [-10.2, -23.3], [-15.3, -23.3], [-15.3, -35.3], [-3.4, -35.3], [-3.4, -30.1], [2.2, -30.1]],
  [[8.4, -30.1], [14.1, -30.1], [14.1, -35.1], [26, -35.1], [26, -23.4], [20.9, -23.4], [20.9, 0.8]],
];

function ground(out, detail) {
  const f = frame(0, 0, 0);
  // Paving of the outer court, gravel and paving of the inner ones, the way from the torii.
  box(out, 'stone', f, [-22, -1.6, 38], [32.6, 0.3, 99], PAVE);
  if (detail > 1) for (const x of [0.6, 10]) box(out, 'stone', f, [x - 0.25, 0, 46], [x + 0.25, 0.36, 92], STONE);
  box(out, 'stone', f, [-27, -1.6, -42], [37.6, UP, 38.9], STONE, { topColor: GRAVEL });
  box(out, 'stone', f, [0.4, 0, 10.5], [10.4, UP + 0.1, 25], PAVE);
  box(out, 'stone', f, [0.3, -1.6, 101], [9.5, 0.3, 146], PAVE);
  // The beds of the camphor trees, which are left out.
  if (detail === 1) for (const x of [-10.5, 23.4]) box(out, 'stone', f, [x - 5, 0.2, 46], [x + 5, 0.7, 56], STONE, { topColor: rgb('6d7a48') });
  if (detail > 1) for (const x of [-10.5, 23.4]) {
    lathe(out, 'stone', [x, 51], [[0.2, 6.3, 6.3], [0.75, 6.3, 6.3], [0.75, 5.8, 5.8], [0.62, 5.7, 5.7]], pick(detail, 6, 8, 12, 20), STONE);
    lathe(out, 'plaster', [x, 51], [[0.5, 5.8, 5.8], [0.8, 0, 0]], pick(detail, 6, 8, 12, 20), rgb('6d7a48'));
  }
}
const TORII = [
  [frame(4.7, 141.2, 0.3), 0.35],
  [frame(76.6, 72.6, 0, [1, 0]), 0],
  [frame(-39.4, 72, 0, [1, 0]), 0],
];
const plain = (detail) => ({ half: 3.4, h: 8.9, r: 0.46, slot: 'wood', color: CYPRESS, cap: CYPRESS, shoe: null, lift: 0.4 });

function build(out, detail) {
  ground(out, detail);
  for (const [box4, y, o] of CORRIDORS) corridor(out, box4, y, o, detail);
  for (const w of WALLS) wall(out, w, UP, detail, { base: 1 });
  for (const [f, o] of HALLS) hall(out, f, o, detail);
  southGate(out, detail);
  sideGate(out, -24.75, 73.3, 4.65, 4.4, detail);
  sideGate(out, 35.2, 73.5, 4.7, 4.65, detail);
  gehaiden(out, detail);
  naihaiden(out, detail);
  honden(out, detail);
  // The gate behind the main hall, in its own wall.
  const g = frame(5.3, -30.1, UP);
  for (const s of [-1, 1]) box(out, 'wood', g, [s * 2.2 - 0.25, -0.2, -1], [s * 2.2 + 0.25, 3.8, 1], TIMBER, { top: false });
  box(out, 'wood', g, [-2, 0, -0.1], [2, 3.2, 0.1], TAN);
  irimoya(out, 'copper', g, { hx: 3.6, hz: 2.45, yE: 3.6, yR: 5.3, gx: 3.4, gable: 1, sag: 0.3, lift: 0.2, verge: 0.2 }, detail, look([2.4, 1, 0.3, 3.6]));
  for (const [f] of TORII) myojin(out, f, plain(detail), detail);
}

/** From kilometres away: the roofs, plain, and the pale courts between them. */
function skyline(out) {
  const roof = (f, hx, hz, r, y0, yE, yR, X, Z) => {
    box(out, 'wood', f, [-X, y0, -Z], [X, yE + 0.2, Z], TIMBER, { top: false });
    for (let k = 0; k < 4; k++) skin(out, 'copper', f, slopeRows(k, { hx, hz, tx: r, tz: 0, yE, yT: yR, sag: 0, lift: 0 }, 1, 1), ROOF);
  };
  const f = frame(0, 0, 0);
  box(out, 'stone', f, [-22, -1.6, 38], [32.6, 0.3, 99], PAVE);
  box(out, 'stone', f, [-27, -1.6, -42], [37.6, UP, 38.9], GRAVEL);
  for (const [[x0, z0, x1, z1], y, o] of CORRIDORS.filter((_, i) => i !== 13 && i !== 14)) {
    const along = x1 - x0 >= z1 - z0,
      hx = Math.max(x1 - x0, z1 - z0) / 2,
      hz = Math.min(x1 - x0, z1 - z0) / 2,
      h = o.h ?? 3.1;
    roof(frame((x0 + x1) / 2, (z0 + z1) / 2, y, along ? [0, 1] : [1, 0]), hx, hz, hx - hz, -1.6 - y, h, h + (o.rise ?? 2.5) + 0.3, hx - 0.9, hz - 0.9);
  }
  for (const [g, o] of HALLS.slice(0, 5)) roof(g, o.hx, o.hz, o.gx, -o.base, o.h, o.yR + 0.4, o.X, o.Z);
  const gate = frame(4.85, 96.3, 0.3);
  roof(gate, 8.05, 6.15, 5.4, 4.2, 9.6, 14.9, 5, 3);
  for (const s of [-1, 1]) box(out, 'wood', gate, [s * 3.5 - 1.6, -1.9, -3.1], [s * 3.5 + 1.6, 4.4, 3.1], TIMBER, { top: false });
  for (const [x, z] of [[-24.75, 73.3], [35.2, 73.5]]) roof(frame(x, z, 0.3, [1, 0]), 4.5, 4.7, 4.2, 0, 4.9, 8.5, 2.5, 2.6);
  roof(frame(5, 33.3, UP), 12.8, 9.8, 9, -1.6, 6.6, 14.8, 10, 6.9);
  roof(frame(5.4, 5.7, UP), 11.4, 5.9, 9, -1.6, 5.3, 11.4, 9.4, 3.9);
  for (const s of [-1, 1]) roof(frame(5.4 + s * 13.7, 5.8, UP), 5, 5.1, 4.2, -1.6, 4, 7.9, 4, 3);
  const h = frame(5.35, -16.2, UP);
  sectionRoof(out, 'copper', h, nagareSection(-7.7, 7.4, -2.2, 13.4, 8.1, 5.2, 1), 8.05, 0, { color: ROOF, edge: EDGE, thick: 0.5, under: ['wood', BEAM] });
  box(out, 'wood', h, [-5.2, -1.6, -5], [5.2, 8.6, 1.8], TIMBER, { top: false });
  roof(frame(5.2, -2.6, UP, [1, 0]), 5.4, 6.1, 5.3, -1.6, 4.7, 8.8, 4.6, 4.4);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'wood', 'plaster', 'paint'] });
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
