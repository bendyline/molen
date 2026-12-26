/**
 * Pura Besakih, Bali: the Pura Penataran Agung, the central precinct of the Mother Temple, on the slope of
 * Mount Agung. Eight terraces climb some twenty-five metres behind retaining walls of black lava stone: the planted
 * bank with the long stair, the split gate and its pavilions, the great three-towered gate, the court of
 * the three thrones with the long meeting hall, and above it the smaller courts, with merus of three to
 * eleven roofs of black palm fibre among pavilions and shrines.
 *
 * Frame (footprint.json): the front faces +Z, downhill to the south-west; Y = 0 is the foot of the stair, 931 m.
 * Plan from the mapped courts and roofs, terraces fitted to the slope the World draws, gates, merus and
 * pavilions from photographs.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { around, box, flat, flight, frame, hipped, lathe, patch, pick, post, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.95 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const LAVA = rgb('6e6b66'),
  LAVADARK = rgb('55534f'),
  LAVAPALE = rgb('8a867f'),
  PAVE = rgb('9b968c'),
  IJUK = rgb('544d47'),
  IJUKEDGE = rgb('3a3531'),
  STRAW = rgb('a39a87'),
  STRAWEDGE = rgb('7d745f'),
  WOOD = rgb('6b4a33'),
  RED = rgb('8c3b2a'),
  DEEP = rgb('3b2a20'),
  GOLD = rgb('d6a63c'),
  WHITE = rgb('ece7da'),
  LAWN = rgb('6f8a45'),
  GREEN = rgb('4d6b2f'),
  LIME = rgb('93a047'),
  CRIMSON = rgb('a83a4a');

// The terraces from the front to the back: level, front and back edge, half-plan at either edge.
const COURTS = [
  { y: 5.6, z0: 62, z1: 44.5, a: [-14.5, 14.5], b: [-15, 17] },
  { y: 8.8, z0: 44.5, z1: 18, a: [-34.5, 18.5], b: [-34, 22.5] },
  { y: 12.2, z0: 18, z1: -27, a: [-34, 22.5], b: [-33, 25] },
  { y: 16.4, z0: -27, z1: -47, a: [-29.4, 26], b: [-29, 27] },
  { y: 19, z0: -47, z1: -64, a: [-29, 27], b: [-28.4, 28.2] },
  { y: 21, z0: -64, z1: -93, a: [-27.4, 29.2], b: [-23.8, 30.6] },
  { y: 22.8, z0: -93, z1: -107.5, a: [-29.7, 31.6], b: [-31, 33.4] },
  { y: 24.6, z0: -107.5, z1: -121.4, a: [-35.4, 34], b: [-30.6, 34.6] },
];
const [A, B, C, D, E, F, G, H] = COURTS;
const base = (i) => (i ? COURTS[i - 1].y : 0) - 2;
/** Where the stairs climb each retaining wall: centre and half-width. */
const STAIR = [[0, 2.6], [0, 5.4], [-3, 2.6], [0.4, 2.2], [-3.4, 1.8], [8.6, 1.9], [8, 1.7], [2, 1.6]];

/** A slab with a back of its own, for walls that are seen from both sides. */
function block(out, slot, S, u0, u1, y0, y1, d0, d1, color, o) {
  slab(out, slot, S, u0, u1, y0, y1, d0, d1, color, o);
  quad(out, slot, S.f, S.q(u1, y0, d0), S.q(u0, y0, d0), S.q(u0, y1, d0), S.q(u1, y1, d0), color);
}

/** The terraces: walls of dressed lava in panels, a coping, and a low wall with capped posts on top. */
function terraces(out, detail) {
  const g = frame(0, 0, 0);
  COURTS.forEach(({ y, z0, z1, a, b }, i) => {
    const low = base(i),
      P = [[a[0], z0], [a[1], z0], [b[1], z1], [b[0], z1]];
    patch(out, 'stone', g, [P[0][0], y, z0], [P[1][0], y, z0], [P[2][0], y, z1], [P[3][0], y, z1], PAVE);
    // Front, east, back and west: the front ones in two parts beside the stair.
    const [sx, sw] = STAIR[i],
      runs = [[P[0], [sx - sw, z0], 0], [[sx + sw, z0], P[1], 0], [P[1], P[2], 1], [P[2], P[3], 2], [P[3], P[0], 1]];
    if (!detail) return P.forEach((p, k) => flat(out, 'stone', side(g, p, P[(k + 1) % 4]), 0, side(g, p, P[(k + 1) % 4]).length, low, y, 0, LAVA));
    flat(out, 'stone', side(g, [sx - sw, z0], [sx + sw, z0]), 0, 2 * sw, low, y, 0, LAVADARK);
    for (const [p, q, kind] of runs) {
      const S = side(g, p, q),
        L = S.length;
      if (L < 0.3) continue;
      const from = kind === 2 ? y - 1 : low,
        top = y + (i === 0 && kind === 0 ? 1 : kind ? 1.3 : 1.1);
      flat(out, 'stone', S, 0, L, from, y, 0, kind ? LAVA : LAVADARK);
      block(out, 'stone', S, 0, L, y - 0.35, top, -0.45, 0.12, LAVA, { bottom: detail > 1, ends: detail > 1 || !kind });
      if (detail < 2) continue;
      block(out, 'stone', S, 0, L, top - 0.02, top + 0.22, -0.6, 0.27, LAVAPALE);
      if (kind === 0) {
        slab(out, 'stone', S, 0, L, y - 0.75, y - 0.4, 0, 0.3, LAVAPALE, { ends: false });
        slab(out, 'stone', S, 0, L, low, (i ? COURTS[i - 1].y : 0) + 0.6, 0, 0.35, LAVA, { bottom: false, ends: false });
      }
      const n = Math.max(1, Math.round(L / (detail === 3 ? 4.6 : 11)));
      for (let k = 0; k <= n; k++) {
        const u = Math.min(L - 0.5, Math.max(0.5, (L * k) / n));
        block(out, 'stone', S, u - 0.5, u + 0.5, kind === 0 ? low : y - 1.2, top + 0.55, -0.7, 0.42, LAVADARK, { bottom: false });
        if (detail < 3) continue;
        block(out, 'stone', S, u - 0.68, u + 0.68, top + 0.5, top + 0.75, -0.9, 0.6, LAVAPALE);
        block(out, 'stone', S, u - 0.38, u + 0.38, top + 0.74, top + 1.2, -0.55, 0.25, LAVA, { bottom: false });
        block(out, 'stone', S, u - 0.18, u + 0.18, top + 1.18, top + 1.6, -0.35, 0.05, LAVAPALE, { bottom: false });
      }
      // Panels sunk between the posts of the front walls.
      if (detail === 3 && kind === 0 && y - low > 3.4) for (let k = 0; k < n; k++) {
        const u0 = (L * k) / n + 1.1, u1 = (L * (k + 1)) / n - 1.1;
        if (u1 - u0 > 0.8) slab(out, 'stone', S, u0, u1, (i ? COURTS[i - 1].y : 0) + 1, y - 1.05, 0, 0.16, LAVAPALE, { ends: true });
      }
    }
  });
  // Lawns between the paved ways of the upper courts.
  if (detail) for (const [x0, z0, x1, z1, y] of [[-32, 42, -23, 36, B.y], [-32, 25.5, -7, 20, B.y], [-20, 14, -9, -9, C.y], [-23, -29, -21, -44.5, D.y], [3.5, -31, 17, -43, D.y], [-25.5, -67, -24, -80, F.y], [4.5, -76, 14, -90, F.y], [-20, -95.4, -4, -105, G.y], [12, -110, 31, -119, H.y]])
    box(out, 'leaf', g, [Math.min(x0, x1), y - 0.1, Math.min(z0, z1)], [Math.max(x0, x1), y + (detail === 1 ? 0.14 : 0.08), Math.max(z0, z1)], LAWN, { bottom: false });
}

/** A stair of lava stone between stepped cheeks, up to a terrace's front edge. */
function stair(out, i, run, detail, half = STAIR[i][1] - 0.6) {
  const f = frame(STAIR[i][0], COURTS[i].z0, 0),
    y0 = i ? COURTS[i - 1].y : 0;
  flight(out, 'stone', f, half, 0.02, COURTS[i].y, run, y0 - 0.02, Math.round((COURTS[i].y - y0) / 0.24), detail, PAVE, { side: LAVADARK, wall: 0.6, base: 1.2 });
}

/** The planted bank under the split gate, in low steps on both sides of the long stair. */
function bank(out, detail) {
  const g = frame(0, 0, 0),
    steps = detail === 1 ? 2 : 4,
    rise = (A.y - 0.6) / steps,
    d = 17 / steps;
  for (const s of [-1, 1]) for (let i = 0; i < steps; i++) {
    const z1 = 79 - d * i,
      y = rise * (i + 1),
      w = 11.4 + (3 * i) / steps,
      x0 = Math.min(s * 2.9, s * w), x1 = Math.max(s * 2.9, s * w);
    box(out, 'stone', g, [x0, -2, 61.9], [x1, y, z1], LAVADARK, { topSlot: 'leaf', topColor: GREEN });
    if (detail < 2) continue;
    slab(out, 'stone', side(g, [x0, z1], [x1, z1]), 0, x1 - x0, y - 0.2, y + 0.18, -0.4, 0.14, LAVA);
    // Statues on the corners of every step beside the stair, as plain stones.
    box(out, 'stone', g, [s * 3.5 - 0.35, y, z1 - 1.05], [s * 3.5 + 0.35, y + 0.55, z1 - 0.35], LAVA);
    if (detail === 3) lathe(out, 'stone', [s * 3.5, z1 - 0.7], [[y + 0.5, 0.26, 0.26], [y + 0.95, 0.33, 0.3], [y + 1.3, 0.2, 0.2], [y + 1.7, 0, 0]], 6, LAVAPALE);
    if (detail === 3) for (let k = 0; k < 9; k++) {
      const x = s * (4.8 + (w - 5.6) * (k / 8)), r = 0.5 + 0.12 * ((k * 5 + i * 3) % 4), z = z1 - 1.6 - 0.45 * ((k * 3 + i) % 3);
      lathe(out, 'leaf', [x, z], [[y - 0.1, 0.12, 0.12], [y + 0.7 + r * 0.5, r, r], [y + 1 + r, 0.1, 0.1]], 5, [CRIMSON, GREEN, LIME, CRIMSON, GREEN][(k * 2 + i) % 5], { rotation: k });
    } else box(out, 'leaf', g, [Math.min(s * 4.6, s * (w - 0.6)), y - 0.1, z1 - 2.6], [Math.max(s * 4.6, s * (w - 0.6)), y + 0.75, z1 - 1.3], i % 2 ? LIME : CRIMSON);
  }
  const f = frame(0, A.z0, 0);
  flight(out, 'stone', f, 2.3, 0.02, A.y, 18.6, -0.02, 30, detail, PAVE, { side: LAVADARK, wall: 0.55, base: 1.2 });
}

const straw = (wall, black, more) => ({ color: black ? IJUK : STRAW, edge: black ? IJUKEDGE : STRAWEDGE, under: ['paint', DEEP, WOOD], wall, thick: 0.45, hips: false, ...more });

/**
 * A pavilion or hall: a stone floor, posts, a deep roof of palm fibre or straw. `closed` walls it in.
 * The roof swells a little, as thatch does.
 */
function bale(out, x, z, Y, X, Z, detail, { floor = 0.9, eave = 3.2, rise = null, over = 1.1, black = true, closed = false, gold = false, along = false } = {}) {
  const f = frame(x, z, Y, along ? [1, 0] : [0, 1]);
  if (along) [X, Z] = [Z, X];
  const hx = X, hz = Z, px = X - over, pz = Z - over,
    up = rise ?? Math.min(hx, hz) * 1.02,
    n = pick(detail, 0, 4, 4, 6);
  box(out, 'stone', f, [-px - 0.35, -0.8, -pz - 0.35], [px + 0.35, floor, pz + 0.35], LAVA, { topColor: PAVE });
  if (detail === 3) {
    box(out, 'stone', f, [-px - 0.65, -0.8, -pz - 0.65], [px + 0.65, floor * 0.35, pz + 0.65], LAVADARK);
    slab(out, 'stone', side(f, [-px - 0.35, pz + 0.35], [px + 0.35, pz + 0.35]), 0, 2 * px + 0.7, floor - 0.22, floor + 0.02, -0.2, 0.16, LAVAPALE);
    slab(out, 'stone', side(f, [px + 0.35, -pz - 0.35], [-px - 0.35, -pz - 0.35]), 0, 2 * px + 0.7, floor - 0.22, floor + 0.02, -0.2, 0.16, LAVAPALE);
  }
  if (closed || detail === 1) box(out, closed ? 'stone' : 'paint', f, [-px + 0.5, floor - 0.1, -pz + 0.5], [px - 0.5, eave + 0.2, pz - 0.5], closed ? LAVAPALE : DEEP, { top: false });
  if (closed && detail > 1) flat(out, 'paint', side(f, [-px + 0.5, pz - 0.5], [px - 0.5, pz - 0.5]), px - 1.2, px + 0.2, floor, eave - 0.6, 0.1, gold ? GOLD : RED);
  if (detail > 1) {
    const cx = Math.max(1, Math.round((2 * px) / (detail === 3 ? 2.6 : 5.2))),
      cz = Math.max(1, Math.round((2 * pz) / (detail === 3 ? 2.6 : 5.2)));
    for (let i = 0; i <= cx; i++) for (let j = 0; j <= cz; j++) {
      if (i && i < cx && j && j < cz) continue;
      const a = -px + (2 * px * i) / cx, b = -pz + (2 * pz * j) / cz;
      post(out, 'paint', f, a, b, floor - 0.1, eave + 0.1, 0.14, n, RED);
      if (detail === 3) box(out, 'stone', f, [a - 0.26, floor - 0.1, b - 0.26], [a + 0.26, floor + 0.36, b + 0.26], LAVADARK);
    }
    for (const s of around(f, px, pz)) slab(out, 'paint', s, -0.14, s.length + 0.14, eave - 0.32, eave + 0.02, -0.12, 0.12, gold ? GOLD : WOOD, { top: false });
    // The raised back of the floor where offerings stand.
    if (!closed && detail === 3) box(out, 'paint', f, [-px + 0.6, floor - 0.05, -pz + 0.3], [px - 0.6, floor + 0.8, -pz * 0.25], WOOD);
  }
  const tx = Math.max(0.3, hx - hz * 0.92), tz = Math.max(0.3, hz - hx * 0.92),
    o = { hx, hz, tx: Math.min(tx, hx), tz: Math.min(tz, hz), yE: eave, yT: eave + up, sag: -0.16, lift: 0 };
  hipped(out, 'thatch', f, o, detail, straw([px - 0.1, pz - 0.1, 0.35], black, { cols: 1, rows: pick(detail, 1, 1, 2, 4) }));
  const t = eave + up;
  if (detail < 2) return patch(out, 'thatch', f, [-o.tx, t, o.tz], [o.tx, t, o.tz], [o.tx, t, -o.tz], [-o.tx, t, -o.tz], black ? IJUK : STRAW);
  box(out, 'thatch', f, [-o.tx - 0.12, t - 0.3, -o.tz - 0.12], [o.tx + 0.12, t + 0.24, o.tz + 0.12], black ? IJUKEDGE : STRAWEDGE);
  if (detail === 3) {
    const c = f.xz(0, 0);
    lathe(out, 'paint', c, [[Y + t + 0.2, 0.3, 0.3], [Y + t + 0.45, 0.34, 0.34], [Y + t + 0.7, 0.2, 0.2], [Y + t + 1.35, 0, 0]], 6, gold ? GOLD : LAVAPALE);
  }
}

/** A meru: a small house under a wide skirt of black fibre and a tapering stack of roofs above it. */
function meru(out, x, z, Y, tiers, W, detail, { rows = 1 } = {}) {
  const f = frame(x, z, Y),
    h0 = W / 2,
    house = h0 * 0.62,
    eave = 2.9 + W * 0.05,
    floor = 0.9;
  box(out, 'stone', f, [-h0 * 0.86, -0.8, -h0 * 0.86], [h0 * 0.86, floor, h0 * 0.86], LAVA, { topColor: PAVE });
  if (detail === 3) box(out, 'stone', f, [-h0 * 0.94, -0.8, -h0 * 0.94], [h0 * 0.94, floor * 0.4, h0 * 0.94], LAVADARK);
  box(out, 'paint', f, [-house, floor - 0.1, -house], [house, eave + 0.3, house], detail > 1 ? WOOD : DEEP, { top: false });
  if (detail > 1) {
    const s = side(f, [-house, house], [house, house]);
    flat(out, 'paint', s, house - 0.65, house + 0.65, floor + 0.1, eave - 0.5, 0.1, GOLD);
    if (detail === 3) {
      slab(out, 'stone', s, house - 1, house - 0.65, floor, eave - 0.3, 0, 0.24, LAVAPALE);
      slab(out, 'stone', s, house + 0.65, house + 1, floor, eave - 0.3, 0, 0.24, LAVAPALE);
      box(out, 'stone', f, [-0.9, -0.1, h0 * 0.86], [0.9, floor * 0.6, h0 * 0.86 + 0.9], LAVAPALE);
    }
    const p = h0 * 0.8;
    for (const a of detail === 3 ? [-1, -0.33, 0.33, 1] : [-1, 1]) for (const b of detail === 3 ? [-1, -0.33, 0.33, 1] : [-1, 1]) if (Math.abs(a) === 1 || Math.abs(b) === 1) post(out, 'paint', f, a * p, b * p, floor - 0.1, eave + 0.2, 0.12, 4, RED);
    for (const s2 of around(f, p, p)) slab(out, 'paint', s2, -0.12, s2.length + 0.12, eave - 0.2, eave + 0.06, -0.1, 0.1, GOLD, { top: false });
  }
  let y = eave;
  const pitch = 0.84 + W * 0.022,
    rings = [];
  for (let i = 0; i < tiers; i++) {
    const last = i === tiers - 1,
      h = i ? h0 * (0.66 - (0.42 * (i - 1)) / Math.max(4, tiers - 2)) : h0,
      next = last ? 0.16 : h0 * (0.66 - (0.42 * i) / Math.max(4, tiers - 2)) - 0.62,
      up = i ? (last ? h * 1.35 : pitch * 0.72) : Math.max(1.1, h0 * 0.34),
      top = Math.max(0.16, next);
    if (detail === 1) {
      // From afar the stack of roofs is one turned form.
      if (i) rings.push([Y + y, h * Math.SQRT2, h * Math.SQRT2]);
      else rings.push([Y + y - 0.4, h * Math.SQRT2, h * Math.SQRT2]);
      rings.push([Y + y + up, top * Math.SQRT2, top * Math.SQRT2]);
      y += up + (last ? 0 : 0.26);
      continue;
    }
    hipped(out, 'thatch', f, { hx: h, hz: h, tx: top, tz: top, yE: y, yT: y + up, sag: last ? 0 : -0.1, lift: 0 }, Math.min(detail, 2), straw([i ? Math.max(0.12, Math.min(h - 0.35, top)) : house, i ? Math.max(0.12, Math.min(h - 0.35, top)) : house, 0.28], true, { thick: i ? 0.3 : 0.45, cols: 1, rows: detail === 3 ? rows : 1 }));
    if (!last) box(out, 'paint', f, [-top + 0.04, y + up - 0.4, -top + 0.04], [top - 0.04, y + up + 0.52, top - 0.04], detail > 1 && i % 2 === 0 ? GOLD : WOOD, { top: false });
    y += up + (last ? 0 : 0.26);
  }
  if (detail === 1) lathe(out, 'thatch', [x, z], rings, 4, IJUK, { rotation: Math.PI / 4, capBottom: true });
  if (detail > 1) lathe(out, 'paint', f.xz(0, 0), [[Y + y - 0.2, 0.2, 0.2], [Y + y + 0.25, 0.3, 0.3], [Y + y + 0.95, 0, 0]], 5, LAVAPALE);
}

/** Half of a split gate: a stepped tower cut sheer on the side of the way through. */
function candi(out, x, z, Y, s, gap, H, detail, { width = 0.42, courses = 9 } = {}) {
  const f = frame(x, z, Y),
    n = pick(detail, 3, 3, 5, courses),
    W = H * width;
  let y = -0.6;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      w = W * (1 - 0.8 * Math.pow(t, 0.85)),
      d = H * 0.17 * (1 - 0.62 * t),
      y1 = H * Math.pow((i + 1) / n, 0.92);
    const X = (u) => s * (gap + u), lo = Math.min(X(0), X(w)), hi = Math.max(X(0), X(w));
    box(out, 'stone', f, [lo, y, -d], [hi, y1, d], i % 2 ? LAVADARK : LAVA);
    if (detail > 1) {
      // The cornice of each course, turned up at its outer corners.
      const c = Math.max(X(w) + s * 0.28, X(0.08)), e = Math.min(X(w) + s * 0.28, X(0.08));
      box(out, 'stone', f, [e, y1 - 0.3, -d - 0.22], [c, y1 + 0.02, d + 0.22], LAVAPALE, { bottom: true });
      if (detail === 3) {
        const u = X(w - 0.05);
        for (const q of [-1, 1]) box(out, 'stone', f, [Math.min(u, u + s * 0.34), y1 - 0.05, Math.min(q * (d + 0.24), q * (d - 0.2))], [Math.max(u, u + s * 0.34), y1 + 0.5 - 0.02 * i, Math.max(q * (d + 0.24), q * (d - 0.2))], LAVA);
      }
    }
    y = y1 - 0.05;
  }
  lathe(out, 'stone', f.xz(s * (gap + 0.34), 0), [[Y + H - 0.1, 0.32, 0.32], [Y + H + 0.5, 0.24, 0.24], [Y + H + 1.2, 0, 0]], pick(detail, 3, 4, 4, 6), LAVAPALE);
}
const split = (out, x, z, Y, gap, H, detail, o) => [-1, 1].forEach((s) => candi(out, x, z, Y, s, gap, H, detail, o));

/** One tower of the great gate: a body with its door, then a pyramid of cornices and a crown. */
function tower(out, x, z, Y, X, H, detail, door) {
  const f = frame(x, z, Y),
    Z = X * 0.62,
    h = H * 0.42,
    n = pick(detail, 2, 2, 4, 5);
  box(out, 'stone', f, [-X, -4, -Z], [X, h, Z], LAVA);
  if (detail) for (const s of [side(f, [-X, Z], [X, Z]), side(f, [X, -Z], [-X, -Z])]) {
    const c = X;
    flat(out, 'paint', s, c - door, c + door, 0, h * 0.72, 0.14, detail > 1 ? GOLD : DEEP);
    if (detail < 2) continue;
    slab(out, 'stone', s, c - door - 0.5, c - door, 0, h * 0.78, 0, 0.42, LAVAPALE, { bottom: false });
    slab(out, 'stone', s, c + door, c + door + 0.5, 0, h * 0.78, 0, 0.42, LAVAPALE, { bottom: false });
    slab(out, 'stone', s, c - door - 0.7, c + door + 0.7, h * 0.72, h * 0.92, 0, 0.6, LAVADARK);
    if (detail === 3) {
      slab(out, 'stone', s, 0, 0.55, 0, h, 0, 0.3, LAVAPALE, { bottom: false });
      slab(out, 'stone', s, s.length - 0.55, s.length, 0, h, 0, 0.3, LAVAPALE, { bottom: false });
      // The face over the door.
      slab(out, 'stone', s, c - 0.8, c + 0.8, h * 0.8, h * 1.05, 0.3, 0.95, LAVAPALE);
      flat(out, 'paint', s, c - 0.12, c + 0.12, 0.1, h * 0.7, 0.22, RED);
    }
  }
  let y = h;
  for (let i = 0; i < n; i++) {
    const k = 1 - (0.8 * (i + 0.35)) / n,
      dy = (H - h) / (n + 0.6),
      a = X * k, b = Z * k;
    box(out, 'stone', f, [-a - 0.45, y - 0.12, -b - 0.45], [a + 0.45, y + 0.34, b + 0.45], LAVAPALE, { bottom: true });
    box(out, 'stone', f, [-a, y + 0.3, -b], [a, y + dy, b], i % 2 ? LAVA : LAVADARK);
    if (detail === 3) for (const p of [-1, 1]) for (const q of [-1, 1]) box(out, 'stone', f, [p * (a + 0.3) - 0.24, y + 0.3, q * (b + 0.3) - 0.24], [p * (a + 0.3) + 0.24, y + 0.95, q * (b + 0.3) + 0.24], LAVA);
    y += dy;
  }
  lathe(out, 'stone', f.xz(0, 0), [[Y + y - 0.1, X * 0.3, X * 0.3], [Y + y + 0.5, X * 0.34, X * 0.34], [Y + H + 1.4, 0, 0]], pick(detail, 4, 4, 5, 7), LAVAPALE);
}
/** The great gate: a high tower between two lower ones on the wall of the second court, with three stairs. */
function kori(out, detail) {
  const z = B.z0 - 0.4;
  tower(out, 0, z, B.y, 2.9, 12.6, detail, 0.95);
  for (const s of [-1, 1]) {
    tower(out, s * 6.2, z, B.y, 1.9, 8.2, detail, 0.7);
    box(out, 'stone', frame(0, z, B.y), [Math.min(s * 2.8, s * 4.4), -4, -0.8], [Math.max(s * 2.8, s * 4.4), 4.4, 0.8], LAVADARK);
    if (detail > 1) box(out, 'stone', frame(0, z, B.y), [Math.min(s * 8, s * 11), -4, -0.6], [Math.max(s * 8, s * 11), 2.6, 0.6], LAVA);
    // The winged wheels beside the crown.
    if (detail > 1) {
      const f = frame(s * 2.7, z, B.y), n = detail === 3 ? 12 : 8, r = 1.35, c = 8;
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n,
          p = (t, k, d) => [Math.cos(t) * k, c + Math.sin(t) * k, d];
        for (const d of [0.2, -0.2]) {
          const q = [p(a, r * 0.6, d), p(b, r * 0.6, d), p(b, r, d), p(a, r, d)];
          quad(out, 'stone', f, ...(d > 0 ? [q[3], q[2], q[1], q[0]] : q), LAVA);
        }
        quad(out, 'stone', f, p(a, r, -0.2), p(b, r, -0.2), p(b, r, 0.2), p(a, r, 0.2), LAVAPALE);
        quad(out, 'stone', f, p(a, r * 0.6, 0.2), p(b, r * 0.6, 0.2), p(b, r * 0.6, -0.2), p(a, r * 0.6, -0.2), LAVADARK);
      }
    }
  }
  const front = z + 1.6;
  for (const [x, h] of [[0, 1.7], [-6.2, 1.15], [6.2, 1.15]]) flight(out, 'stone', frame(x, front, 0), h, 0, B.y, 5.6, A.y - 0.02, 14, detail, PAVE, { side: LAVADARK, wall: 0.5, base: 1.2 });
}

/** The three thrones side by side on their plinth. */
function thrones(out, x, z, Y, detail) {
  const f = frame(x, z, Y);
  box(out, 'stone', f, [-4.3, -0.8, -4], [4.3, 1.1, 4], LAVA, { topColor: PAVE });
  if (detail > 1) box(out, 'stone', f, [-3.8, 1, -2.6], [3.8, 2, 1.6], LAVADARK);
  flight(out, 'stone', f, 1.1, 4, 1.1, 5.6, -0.02, 5, detail, PAVE, { side: LAVADARK, wall: 0.4, base: 0.7 });
  for (const [a, H] of [[-2.7, 6.6], [0, 7.6], [2.7, 6.6]]) {
    const t = frame(x + a, z - 0.6, Y);
    const rows = [[1, 2.2, 1.15], [2.2, 3, 0.85], [3, 3.5, 1.15], [3.5, H - 2, 0.72], [H - 2, H - 1.5, 1.1]];
    rows.slice(detail === 1 ? 2 : 0).forEach(([y0, y1, r], i) => box(out, 'stone', t, [-r, detail === 1 && !i ? 1 : y0 - 0.05, -r * 0.8], [r, y1, r * 0.8], i % 2 ? LAVA : LAVAPALE, { bottom: i > 0 }));
    // The back of the empty seat, its arms, and a drape.
    box(out, 'stone', t, [-0.8, H - 1.6, -0.9], [0.8, H, -0.45], LAVA);
    if (detail > 1) for (const s of [-1, 1]) box(out, 'stone', t, [Math.min(s * 0.72, s * 1.06), H - 1.6, -0.8], [Math.max(s * 0.72, s * 1.06), H - 0.9, 0.7], LAVADARK);
    if (detail > 1) box(out, 'paint', t, [-0.95, 3.65, -0.78], [0.95, 4.35, 0.78], GOLD, { bottom: true });
    if (detail === 3) lathe(out, 'paint', t.xz(1.7, 0.9), [[Y + 1, 0.07, 0.07], [Y + 4.6, 0.07, 0.07]], 4, WOOD, { capTop: false });
    if (detail === 3) lathe(out, 'paint', t.xz(1.7, 0.9), [[Y + 4.1, 0.85, 0.85], [Y + 4.45, 0.82, 0.82], [Y + 4.95, 0, 0]], 8, a ? WHITE : GOLD, { capBottom: true });
  }
}

/** A masonry shrine house with a gilt door under black thatch. */
const gedong = (out, x, z, Y, w, detail, h = 3) => bale(out, x, z, Y, w, w, detail, { closed: true, gold: true, eave: h, over: 0.8, floor: 0.8, rise: w * 0.95 });

/** A small stone post shrine. */
function shrine(out, x, z, Y, h, detail) {
  const f = frame(x, z, Y);
  box(out, 'stone', f, [-0.65, -0.5, -0.65], [0.65, h * 0.32, 0.65], LAVA);
  box(out, 'stone', f, [-0.36, h * 0.3, -0.36], [0.36, h * 0.66, 0.36], LAVADARK);
  box(out, 'stone', f, [-0.6, h * 0.6, -0.6], [0.6, h * 0.7, 0.6], LAVAPALE, { bottom: true });
  hipped(out, 'thatch', f, { hx: 0.95, hz: 0.95, tx: 0.1, tz: 0.1, yE: h * 0.76, yT: h * 1.1, sag: 0, lift: 0 }, Math.min(detail, 2), straw([0.4, 0.4, 0.14], true, { thick: 0.2, cols: 1, rows: 1 }));
  if (detail === 3) box(out, 'paint', f, [-0.42, h * 0.42, -0.42], [0.42, h * 0.54, 0.42], GOLD, { bottom: true });
}

/** Everything that stands on the terraces, where the roofs are mapped. */
function precinct(out, detail) {
  const small = detail > 1;
  // First court: split gate, the two pavilions beside it and the passage hall behind.
  split(out, 0, 60.6, A.y, 1.6, 10.4, detail);
  for (const s of [-1, 1]) bale(out, s * 10.2, 57.8, A.y + 0.4, 2.7, 2.7, detail, { black: false, eave: 3.9, floor: 1.3, over: 0.9, rise: 2.3 });
  bale(out, 0, 54, A.y, 5.6, 2.2, detail, { black: false, eave: 3.8, floor: 0.2, over: 0.7, rise: 2 });
  kori(out, detail);
  // Second court.
  bale(out, -7.4, 37.4, B.y, 2.7, 4.1, detail, { eave: 2.9 });
  bale(out, 9.3, 37.2, B.y, 2.3, 4.1, detail, { eave: 2.9 });
  bale(out, -18.4, 35.2, B.y, 3.2, 4.6, detail);
  bale(out, -28.7, 30.6, B.y, 4.3, 3.2, detail);
  bale(out, 15, 24.6, B.y, 3, 3.5, detail);
  // The great court.
  thrones(out, 6.7, 11.2, C.y, detail);
  bale(out, 18.4, -4.6, C.y, 3.7, 17.3, detail, { eave: 3.5, rise: 4.1, gold: true });
  bale(out, -28.2, 11.4, C.y, 4, 5.4, detail, { eave: 3.3 });
  bale(out, -28, 0.8, C.y, 3.7, 4, detail);
  bale(out, -25.4, -17.8, C.y, 3, 4.7, detail);
  bale(out, 6.8, -20.4, C.y, 7.3, 3.5, detail, { eave: 3.5, gold: true });
  meru(out, -12.4, -18.2, C.y, 11, 10.4, detail);
  // The court of the merus and the narrower one above it.
  meru(out, -16.2, -38.6, D.y, 9, 7.8, detail);
  meru(out, 22, -36.6, D.y, 7, 7.2, detail);
  gedong(out, -8.4, -39.6, D.y, 2.4, detail, 2.8);
  meru(out, 3.4, -55.8, E.y, 11, 9, detail);
  bale(out, -15, -55.6, E.y, 2.9, 7.1, detail);
  meru(out, 17.6, -55, E.y, 7, 7.8, detail);
  meru(out, -24.6, -58.4, E.y, 5, 6, detail);
  // The three highest courts.
  meru(out, -3.6, -84.6, F.y, 11, 10.2, detail);
  bale(out, 21.4, -71.6, F.y, 4.8, 5.2, detail, { eave: 3.4 });
  meru(out, -17.8, -72.4, F.y, 3, 6.2, detail);
  gedong(out, -8.8, -70, F.y, 2.6, detail);
  meru(out, 24.6, -100.4, G.y, 9, 9, detail);
  meru(out, -26.4, -100, G.y, 5, 6.2, detail);
  bale(out, -28.2, -112.4, H.y, 4.8, 2.9, detail);
  gedong(out, -9, -114.8, H.y, 2.8, detail);
  gedong(out, 9, -114.8, H.y, 2.8, detail);
  if (!small) return;
  split(out, STAIR[3][0], D.z0 - 1, D.y, 1.3, 6.4, detail, { courses: 7 });
  split(out, STAIR[5][0], F.z0 - 1, F.y, 1.2, 6, detail, { courses: 7 });
  split(out, STAIR[6][0], G.z0 - 1, G.y, 1.1, 7, detail, { courses: 7 });
  for (const [x, z, c, h] of [[0.6, -31.4, D, 2.4], [-24.6, -32, D, 2.6], [10, -33, D, 2.3], [13.6, -40, D, 2.5], [2.6, -40.6, D, 2.4], [-7, -50.4, E, 2.3], [11, -60.6, E, 2.5], [24.6, -50.2, E, 2.6], [-2.6, -61.6, E, 2.3], [6.8, -73, F, 2.4], [1.4, -71.6, F, 2.6], [25.6, -87, F, 2.5], [17, -88.6, F, 2.6], [-15.4, -88, F, 2.4], [1.4, -103.8, G, 2.6], [15, -104, G, 2.5], [-12, -104.4, G, 2.3], [-18, -115.6, H, 2.6], [0, -117.4, H, 2.8], [19.6, -116.4, H, 2.6], [-14, 8, C, 2.3], [-20.6, 5.6, C, 2.4], [-4, -6, C, 2.6], [-30, -7.6, C, 2.6], [-12.6, 26, B, 2.4], [17, 41, B, 2.3]]) shrine(out, x, z, c.y, h, detail);
}

function build(out, detail) {
  terraces(out, detail);
  bank(out, detail);
  if (detail > 1) for (const [i, run] of [[2, 6], [3, 7], [4, 4.6], [5, 3.6], [6, 3.4], [7, 3.4]]) stair(out, i, run, detail);
  precinct(out, detail);
}

function skyline(out) {
  terraces(out, 0);
  const cone = (x, z, Y, w, h) => {
    const f = frame(x, z, Y), a = w / 2;
    lathe(out, 'thatch', [x, z], [[Y + 2.6, a * 1.3, a * 1.3], [Y + 4.6, a * 0.72, a * 0.72], [Y + h, 0, 0]], 4, IJUK, { rotation: Math.PI / 4, capBottom: true });
    box(out, 'stone', f, [-a * 0.8, -0.5, -a * 0.8], [a * 0.8, 2.7, a * 0.8], LAVADARK, { top: false });
  };
  for (const [x, z, c, w, h] of [[-12.4, -18.2, C, 10.4, 16.5], [-16.2, -38.6, D, 7.8, 13.2], [22, -36.6, D, 7.2, 11], [3.4, -55.8, E, 9, 15.5], [17.6, -55, E, 7.8, 11], [-3.6, -84.6, F, 10.2, 16.5], [24.6, -100.4, G, 9, 13.5], [-26.4, -100, G, 6.2, 9]]) cone(x, z, c.y, w, h);
  const hall = (x, z, Y, X, Z, e, up, color) => {
    const f = frame(x, z, Y), m = Math.min(X, Z) * 0.92;
    box(out, 'paint', f, [-X + 1.4, -0.5, -Z + 1.4], [X - 1.4, e, Z - 1.4], DEEP, { top: false });
    hipped(out, 'thatch', f, { hx: X, hz: Z, tx: Math.max(0.3, X - m), tz: Math.max(0.3, Z - m), yE: e, yT: e + up, sag: 0, lift: 0 }, 0, straw([X - 1.4, Z - 1.4, 0.3], color !== STRAW));
  };
  hall(18.4, -4.6, C.y, 3.7, 17.3, 3.5, 4, IJUK);
  hall(6.8, -20.4, C.y, 7.3, 3.5, 3.5, 3.4, IJUK);
  hall(-28.2, 7, C.y, 4, 9.6, 3.3, 3.6, IJUK);
  hall(21.4, -71.6, F.y, 4.8, 5.2, 3.4, 4.6, IJUK);
  hall(-28.7, 30.6, B.y, 4.3, 3.2, 3.2, 3, IJUK);
  for (const s of [-1, 1]) hall(s * 10.2, 57.8, A.y, 2.7, 2.7, 3.9, 2.3, STRAW);
  split(out, 0, 60.6, A.y, 1.6, 10.4, 0);
  const k = frame(0, B.z0 - 0.4, B.y);
  box(out, 'stone', k, [-8, -3, -1.6], [8, 4.4, 1.6], LAVADARK);
  lathe(out, 'stone', [0, B.z0 - 0.4], [[B.y + 4, 4, 2.6], [B.y + 14, 0, 0]], 4, LAVA, { rotation: Math.PI / 4 });
  const g = frame(0, 0, 0);
  box(out, 'stone', g, [-12.6, -2, 62], [12.6, 2.6, 78], LAVADARK, { topSlot: 'leaf', topColor: GREEN });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'leaf', 'thatch', 'paint'] });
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
