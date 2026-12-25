/**
 * Izumo-taisha (Izumo Oyashiro), Shimane: the main sanctuary of 1744 in the taisha style, 24 m to the tips
 * of its crossed finials, with its covered stair, the three sister shrines, the inner fence with the
 * two-storeyed gate and the offering halls, the outer fence on its rubble base, the eight-legged gate between
 * the corridors, the oracle hall of 1959, the two long halls of nineteen doors and the kagura hall of 1981
 * with its great straw rope.
 *
 * Frame (footprint.json): the front faces +Z, south; Y = 0 is the gravel court round the oracle hall. Plans
 * follow the mapped roofs and fences; the sanctuary's heights are those of the published measured drawing,
 * the others are read from photographs. The kagura hall stands turned by about six degrees.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { GOLD, WHITE, around, bays, box, brackets, flat, flight, frame, irimoya, hipped, lathe, patch, pick, post, quad, railing, rgb, sectionRoof, side, slab } from './wa.mjs';

export const surfaces = {
  bark: { slot: 'roof', graph: 'thatch', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.88 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
};

const BARK = rgb('7b6354'),
  BARKEDGE = rgb('594338'),
  GREEN = rgb('6b7a75'),
  GREENEDGE = rgb('4f5450'),
  VERDE = rgb('5f6d66'),
  CAPS = rgb('41463f'),
  TIMBER = rgb('6a5140'),
  DARK = rgb('3c2d24'),
  BEAM = rgb('58432f'),
  BOARD = rgb('7a6250'),
  TEAL = rgb('2f5c62'),
  STRAW = rgb('d3b26e'),
  STRAWDARK = rgb('8f713f'),
  RUBBLE = rgb('a89f8d'),
  PAVE = rgb('c9c4b8'),
  GRAVEL = rgb('a69c91'),
  PALE = rgb('d5cfc4'),
  LINING = rgb('8a6b4c'),
  T1 = 1.4, // the court inside the eight-legged gate
  T2 = 2.4; // the sanctuary's own court

/** Height of a concave roof slope at a distance from its ridge. */
const slope = (hz, yE, yR, k = 0.35) => (z) => {
  const t = Math.min(1, Math.abs(z) / hz);
  return yR - (yR - yE) * (t + k * t * (1 - t));
};
const section = (hz, at, n) => Array.from({ length: 2 * n + 1 }, (_, i) => { const z = (hz * (i - n)) / n; return [z, at(z)]; });

/** A gabled hall, its ridge along local X: a thick roof, and walls that run up into it. */
function gabled(out, slot, f, { hx, hz, yE, yR, k = 0.35, thick = 0.45, wx, wz, base = 0, lift = 0, body = true }, detail, { color = BARK, edge = BARKEDGE, wall = ['wood', DARK], under = ['wood', LINING], board = ['wood', BEAM], plate = null, n = null } = {}) {
  const at = slope(hz, yE, yR, k),
    m = n ?? pick(detail, 1, 1, 3, 6);
  sectionRoof(out, slot, f, section(hz, at, m), hx, detail, { color, edge, thick, under, board, plate, lift, cols: lift ? pick(detail, 1, 1, 2, 6) : 1 });
  if (!body) return at;
  const low = at(wz) - thick + 0.06;
  box(out, wall[0], f, [-wx, base, -wz], [wx, low, wz], wall[1], { top: false });
  const c = Math.max(1, Math.min(m, 4));
  for (const e of [-1, 1])
    for (let i = 0; i < 2 * c; i++) {
      const z0 = (wz * (i - c)) / c,
        z1 = (wz * (i + 1 - c)) / c,
        h = (z) => Math.max(low, at(z) - thick + 0.06);
      const q = [[e * wx, low, z0], [e * wx, low, z1], [e * wx, h(z1), z1], [e * wx, h(z0), z0]];
      if (e > 0) q.reverse();
      const l = [...q];
      patch(out, wall[0], f, l[0], l[1], l[2], l[3], wall[1]);
    }
  return at;
}
/** The ridge: a box cased in dark copper with end boards. */
function crest(out, f, half, y, h, w, detail, { color = CAPS, slot = 'copper', ends = [-1, 1] } = {}) {
  box(out, slot, f, [-half, y - 0.35, -w / 2], [half, y + h, w / 2], color, { bottom: true });
  if (detail > 1) box(out, slot, f, [-half - 0.08, y + h - 0.02, -w * 0.72], [half + 0.08, y + h + 0.14, w * 0.72], color, { bottom: true });
  if (detail > 1) for (const s of ends) box(out, slot, f, [s * half - 0.14, y - 0.75, -w * 0.95], [s * half + 0.14, y + h + 0.3, w * 0.95], color, { bottom: true });
}
/** A square timber between two points of a plane x = const. */
function strut(out, slot, f, x, [z0, y0], [z1, y1], t, h, color) {
  const l = Math.hypot(z1 - z0, y1 - y0);
  // Both ends are cut upright, as the finials of a male god's shrine are.
  const p = (e, k, s) => { const [z, y] = e ? [z1, y1] : [z0, y0]; return [x + s * t, y + k * Math.abs(h / 2 / Math.max(0.3, Math.abs(z1 - z0) / l)), z]; };
  const up = Math.sign(z1 - z0) || 1;
  for (const s of [1, -1]) {
    const q = [p(0, -1, s), p(1, -1, s), p(1, 1, s), p(0, 1, s)];
    if (s * up > 0) q.reverse();
    quad(out, slot, f, ...q, color);
  }
  const top = [p(0, 1, -1), p(0, 1, 1), p(1, 1, 1), p(1, 1, -1)],
    bot = [p(0, -1, 1), p(0, -1, -1), p(1, -1, -1), p(1, -1, 1)];
  if (up < 0) { top.reverse(); bot.reverse(); }
  quad(out, slot, f, ...top.reverse(), color);
  quad(out, slot, f, ...bot.reverse(), color);
  for (const e of [0, 1]) {
    const q = [p(e, -1, -1), p(e, -1, 1), p(e, 1, 1), p(e, 1, -1)];
    if ((e ? 1 : -1) * up < 0) q.reverse();
    quad(out, slot, f, ...q, color);
  }
}
/** A round billet lying across the ridge. */
function billet(out, f, x, y, half, r, detail) {
  const n = pick(detail, 4, 5, 8, 14),
    ring = (z) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; });
  const A = ring(-half), B = ring(half);
  for (let i = 0; i < n; i++) { const k = (i + 1) % n; quad(out, 'copper', f, A[k], A[i], B[i], B[k], CAPS); }
  for (let i = 1; i + 1 < n; i++) { patch(out, 'paint', f, B[0], B[i], B[i + 1], B[i + 1], GOLD); patch(out, 'paint', f, A[0], A[i + 1], A[i], A[i], GOLD); }
}

/** A shrine in the taisha style: ridge towards the viewer, raised floor, stair under its own roof on the right. */
function taisha(out, x, z, y, o, detail) {
  const { hx, hz, yE, yR, thick, wx, wz, floor, deck, stair, ridge: rg, chigi, billets, base = 0.5 } = o;
  const f = frame(x, z, y, [1, 0]), // local X runs north, local Z east
    g = frame(x, z, y);
  box(out, 'stone', g, [-deck - 0.5, -2.2, -deck - 0.5], [deck + 0.5, base * 0.6, deck + 0.5], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  // Below the floor: posts and dark boards; the deck all round with its rail.
  box(out, 'wood', g, [-wx + 0.3, 0, -wx + 0.3], [wx - 0.3, floor, wx - 0.3], DARK, { top: false });
  box(out, 'wood', g, [-deck, floor - 0.45, -deck], [deck, floor, deck], BOARD, { bottom: true });
  const plain = detail === 1 && !o.gilt; // a sister shrine from afar
  if (detail && !plain) {
    const m = pick(detail, 0, 2, o.posts, o.posts);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) {
      if (i && j && i < m && j < m) continue;
      const u = -deck + 0.45 + ((2 * deck - 0.9) * i) / m,
        v = -deck + 0.45 + ((2 * deck - 0.9) * j) / m,
        r = o.post * 0.7;
      box(out, 'wood', g, [u - r, base * 0.5, v - r], [u + r, floor - 0.4, v + r], TIMBER, { top: false });
    }
    if (detail > 1) for (const S of around(g, deck - 0.45, deck - 0.45)) flat(out, 'wood', S, 0, S.length, floor * 0.5, floor * 0.5 + 0.3, 0.12, TIMBER);
  }
  const [sx, sw, sz] = stair;
  if (detail > 1) railing(out, g, [[sx - sw, deck - 0.2], [-deck + 0.2, deck - 0.2], [-deck + 0.2, -deck + 0.2], [deck - 0.2, -deck + 0.2], [deck - 0.2, deck - 0.2], [sx + sw, deck - 0.2]], floor, detail, { color: BOARD, slot: 'wood', h: 0.95, caps: false, gap: 1.9 });
  const at = gabled(out, 'bark', f, { hx, hz, yE, yR, thick, wx, wz: wx, base: floor - 0.1 }, detail, { plate: detail > 1 && o.gilt ? GOLD : null, wall: ['wood', TIMBER] });
  // Nine pillars: three to a side, a tie beam above the doors, boards between.
  const top = at(wx) - thick;
  if (detail) {
    const n = pick(detail, 4, 6, 8, 14);
    if (!plain) for (const u of [-wx, 0, wx]) for (const v of [-wx, 0, wx]) if (u || v) post(out, 'wood', g, u, v, floor - 0.1, u ? top : at(0) - thick - 0.2, o.post, n, TIMBER);
    for (const S of around(g, wx, wx)) {
      if (detail > 1) for (const h of [floor + 0.25, top - 0.55]) flat(out, 'wood', S, 0, S.length, h - 0.2, h + 0.25, 0.28, BEAM);
    }
    // Front: lattice shutters at the left, doors behind the stair at the right; a tie beam in the gable.
    const F = around(g, wx, wx)[0];
    flat(out, 'paint', F, wx * 0.16, wx * 0.86, floor + (top - floor) * 0.24, floor + (top - floor) * 0.82, 0.14, rgb('2d3b36'));
    flat(out, 'paint', F, wx * 1.16, wx * 1.84, floor + 0.2, floor + (top - floor) * 0.82, 0.14, rgb('4a3527'));
    if (detail > 1) for (const e of [-1, 1]) {
      box(out, 'wood', g, [-wx + 0.2, top - 0.1, e * (wx + 0.1) - 0.3], [wx - 0.2, top + o.post * 1.3, e * (wx + 0.1) + 0.3], BEAM, { bottom: true });
      const h = top + (at(0) - thick - top) * 0.52;
      box(out, 'wood', g, [-wx * 0.52, h, e * (wx + 0.1) - 0.24], [wx * 0.52, h + o.post * 1.2, e * (wx + 0.1) + 0.24], BEAM, { bottom: true });
    }
    // Purlins carry the roof out beyond the gables.
    if (detail > 1) for (const u of [-wx, -wx * 0.5, 0, wx * 0.5, wx]) {
      const h = at(u) - thick - 0.02;
      box(out, 'wood', g, [u - o.post * 0.55, h - o.post * 1.1, -hx + 0.55], [u + o.post * 0.55, h + 0.05, hx - 0.55], BEAM, { bottom: true, top: false });
    }
  }
  // Ridge, billets and crossed finials.
  crest(out, f, hx - 0.35, yR - 0.05, rg, o.ridgeWidth, detail);
  if (!plain) for (const u of billets) billet(out, f, u, yR + rg + chigi.r * 0.7, chigi.r * 5.6, chigi.r, detail);
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const v = s * chigi.x + e * chigi.t * 0.6;
    strut(out, 'copper', f, v, [-e * chigi.w, chigi.y0], [e * chigi.w, chigi.y1], chigi.t * 0.5, chigi.t * 1.5, CAPS);
  }
  // The stair and its own roof, whose ridge slopes with it.
  const z0 = deck - 0.1;
  flight(out, 'wood', frame(x + sx, z, y), sw * 0.62, z0, floor, z0 + sz * 0.78, 0.25, o.steps, detail, BOARD, { side: TIMBER, wall: 0.18, base: 0.3 });
  const w = sw * 1.55,
    a = [floor + o.sr[0], hx - 0.6],
    b = [floor + o.sr[1], z0 + sz + 0.4];
  const drop = o.sr[2],
    th = thick * 0.6,
    m = pick(detail, 1, 1, 2, 4);
  const P = slope(w, -drop, 0, 0.3),
    q = (u, e, d = 0) => [sx + u, (e ? b[0] : a[0]) + P(u) - d, e ? b[1] : a[1]];
  for (let i = -m; i < m; i++) {
    const u0 = (w * i) / m,
      u1 = (w * (i + 1)) / m;
    quad(out, 'bark', g, q(u0, 1), q(u1, 1), q(u1, 0), q(u0, 0), BARK);
    quad(out, 'wood', g, q(u0, 0, th), q(u1, 0, th), q(u1, 1, th), q(u0, 1, th), LINING);
    quad(out, 'bark', g, q(u0, 1, th + (detail > 1 ? 0.35 : 0)), q(u1, 1, th + (detail > 1 ? 0.35 : 0)), q(u1, 1), q(u0, 1), BARKEDGE);
    quad(out, 'bark', g, q(u1, 0, th), q(u0, 0, th), q(u0, 0), q(u1, 0), BARKEDGE);
  }
  quad(out, 'bark', g, q(w, 1, th), q(w, 0, th), q(w, 0), q(w, 1), BARKEDGE);
  quad(out, 'bark', g, q(-w, 0, th), q(-w, 1, th), q(-w, 1), q(-w, 0), BARKEDGE);
  if (detail) for (const s of [-1, 1]) for (const e of detail > 1 ? [0.42, 1] : plain ? [] : [1]) {
    const zz = a[1] + (b[1] - a[1]) * e - 0.9,
      yy = a[0] + (b[0] - a[0]) * e - drop * 0.75;
    box(out, 'wood', g, [sx + s * sw * 0.95 - o.post * 0.6, 0.1, zz - o.post * 0.6], [sx + s * sw * 0.95 + o.post * 0.6, yy, zz + o.post * 0.6], TIMBER, { top: false });
  }
  if (detail > 1) {
    // Its ridge, sloping, and the beam across the front.
    const h = rg * 0.55,
      r = o.ridgeWidth * 0.34,
      k = (u, d, e) => [sx + u, (e ? b[0] : a[0]) + d, e ? b[1] + 0.1 : a[1]];
    quad(out, 'copper', g, k(-r, h, 1), k(r, h, 1), k(r, h, 0), k(-r, h, 0), CAPS);
    quad(out, 'copper', g, k(r, -0.2, 1), k(r, -0.2, 0), k(r, h, 0), k(r, h, 1), CAPS);
    quad(out, 'copper', g, k(-r, -0.2, 0), k(-r, -0.2, 1), k(-r, h, 1), k(-r, h, 0), CAPS);
    quad(out, 'copper', g, k(-r, -0.2, 1), k(r, -0.2, 1), k(r, h, 1), k(-r, h, 1), CAPS);
    box(out, 'wood', g, [sx - sw * 1.1, b[0] - drop * 0.95, b[1] - 1.1], [sx + sw * 1.1, b[0] - drop * 0.95 + o.post * 1.3, b[1] - 0.7], BEAM, { bottom: true });
  }
}
const HONDEN = {
  hx: 10.35, hz: 11.2, yE: 10.7, yR: 20.2, thick: 0.95, wx: 5.6, floor: 5, deck: 9, post: 0.42, posts: 6, steps: 15, gilt: true, base: 0.8,
  stair: [2, 3.1, 5.4], sr: [6.4, 4.2, 3.1], ridge: 1, ridgeWidth: 1.3, billets: [-5.4, 0, 5.4], chigi: { x: 6.1, w: 2.75, y0: 18.7, y1: 23.6, t: 0.42, r: 0.48 },
};
const SISTER = {
  hx: 4.1, hz: 3.85, yE: 5.1, yR: 9, thick: 0.5, wx: 2.05, floor: 2.1, deck: 3.05, post: 0.2, posts: 3, steps: 7, gilt: false, base: 0.5,
  stair: [0.7, 1.35, 2], sr: [3.1, 2.2, 1.5], ridge: 0.5, ridgeWidth: 0.65, billets: [-1.9, 0, 1.9], chigi: { x: 2.5, w: 1.25, y0: 8.4, y1: 10.8, t: 0.2, r: 0.22 },
};

/** A long fence: posts, boards below, slits above, a bark coping; it stands on a rubble wall. */
function fence(out, pts, y, detail, { h = 2.5, base = 0, w = 0.75, foot = 2 } = {}) {
  const f = frame(0, 0, y);
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]);
    slab(out, 'stone', S, -0.35, S.length + 0.35, -foot, base + 0.15, -0.4, 0.4, RUBBLE, { bottom: false });
    slab(out, 'wood', S, -0.1, S.length + 0.1, base + 0.1, h + 0.05, -0.12, 0.12, DARK, { bottom: false, top: false });
    if (detail > 1) {
      const n = Math.max(1, Math.round(S.length / 2.1)),
        step = S.length / n;
      for (const s of [1, -1]) {
        const strip = (a, b, y0, y1, d, c, slot = 'wood') => {
          const q = [S.q(a, y0, s * d), S.q(b, y0, s * d), S.q(b, y1, s * d), S.q(a, y1, s * d)];
          if (s < 0) q.reverse();
          quad(out, slot, f, ...q, c);
        };
        strip(0, S.length, base + 0.15, base + 0.35 + (h - base) * 0.42, 0.18, TIMBER);
        strip(0, S.length, h - 0.3, h, 0.18, TIMBER);
        const bars = detail === 3 ? 4 : 1;
        for (let k = 0; k < n; k++)
          for (let j = 0; j < bars; j++) {
            const a = step * (k + (j + 0.3) / bars);
            strip(a, a + (step / bars) * (detail === 3 ? 0.55 : 0.5), base + 0.3 + (h - base) * 0.42, h - 0.25, 0.17, BOARD);
          }
      }
      if (detail === 3) for (let k = 0; k <= n; k++) slab(out, 'wood', S, step * k - 0.12, step * k + 0.12, base + 0.1, h, -0.25, 0.25, TIMBER, { bottom: false, top: false });
    }
    // The coping.
    const u0 = -w * 0.6, u1 = S.length + w * 0.6, r = 0.55;
    for (const s of [1, -1]) {
      const q = [S.q(u0, h, s * w), S.q(u1, h, s * w), S.q(u1, h + r, 0), S.q(u0, h + r, 0)],
        e = [S.q(u0, h - 0.18, s * w), S.q(u1, h - 0.18, s * w), S.q(u1, h, s * w), S.q(u0, h, s * w)],
        b = [S.q(u0, h - 0.18, 0), S.q(u1, h - 0.18, 0), S.q(u1, h - 0.18, s * w), S.q(u0, h - 0.18, s * w)];
      if (s < 0) for (const l of [q, e, b]) l.reverse();
      quad(out, 'bark', f, ...q, BARK);
      quad(out, 'bark', f, ...e, BARKEDGE);
      quad(out, 'wood', f, ...b, BEAM);
    }
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const q = [S.q(u, h - 0.18, w), S.q(u, h - 0.18, -w), S.q(u, h, -w), S.q(u, h, w)],
        t = [S.q(u, h, w), S.q(u, h, -w), S.q(u, h + r, 0)];
      if (s < 0) { q.reverse(); t.reverse(); }
      quad(out, 'bark', f, ...q, BARKEDGE);
      patch(out, 'bark', f, t[0], t[1], t[2], t[2], BARKEDGE);
    }
  }
}

/** Timber walls in bays round a gabled or hipped body. */
function timber(out, f, X, Z, y0, y1, detail, { step = 2.6, panel = (i) => (i % 3 === 1 ? ['wood', BOARD] : ['paint', rgb('4b4238'), 'lattice']), width = 0.24 } = {}) {
  if (detail < 2) return;
  for (const S of around(f, X, Z)) bays(out, S, 0, S.length, Math.max(1, Math.round(S.length / (detail === 3 ? step : step * 2))), y0, y1, detail, { post: TIMBER, slot: 'wood', panel, width, bars: TIMBER });
}

/** The eight-legged gate: heavy carved timbers under a bark gable, on eight broad steps. */
function yatsuashi(out, detail) {
  const f = frame(2.05, 13.85, T1);
  box(out, 'stone', f, [-6.2, -2.6, -4.6], [6.2, 0.3, 5], PAVE);
  gabled(out, 'bark', f, { hx: 6.35, hz: 5.15, yE: 4.9, yR: 8.7, thick: 0.6, wx: 4.4, wz: 0.18, base: 0.25, lift: 0.18, body: false }, detail, {});
  crest(out, f, 6, 8.62, 0.5, 0.6, detail);
  const at = slope(5.15, 4.9, 8.7);
  for (const e of [-1, 1]) {
    // Carved side walls, up into the roof.
    box(out, 'wood', f, [e * 4.4 - 0.18, 0.25, -2.7], [e * 4.4 + 0.18, 4.95, 2.7], DARK, { top: false });
    for (const s of [-1, 1]) {
      const q = [[e * 4.45, 4.9, 0], [e * 4.45, 4.9, s * 2.7], [e * 4.45, at(2.7) - 0.55, s * 2.7], [e * 4.45, at(0) - 0.55, 0]];
      if (e * s > 0) q.reverse();
      quad(out, 'wood', f, ...q, TIMBER);
    }
    box(out, 'wood', f, [e > 0 ? 1.75 : -4.3, 0.25, -0.16], [e > 0 ? 4.3 : -1.75, 4.9, 0.16], TIMBER, { top: false });
  }
  if (detail) for (const x of [-4.4, -1.65, 1.65, 4.4]) for (const z of detail > 1 ? [-2.7, 0, 2.7] : [2.7]) post(out, 'wood', f, x, z, 0.2, 5, z ? 0.26 : 0.32, pick(detail, 4, 5, 8, 12), TIMBER);
  for (const z of [-2.7, 2.7]) {
    box(out, 'wood', f, [-4.7, 3.55, z - 0.2], [4.7, 4.15, z + 0.2], BOARD, { bottom: true });
    if (detail > 1) box(out, 'wood', f, [-5.1, 4.55, z - 0.24], [5.1, 5.05, z + 0.24], BEAM, { bottom: true });
    if (detail === 3) for (let i = 0; i < 6; i++) box(out, 'wood', f, [-4.05 + i * 1.62 - 0.32, 4.1, z - 0.34], [-4.05 + i * 1.62 + 0.32, 4.6, z + 0.34], BOARD, { bottom: true });
  }
  box(out, 'wood', f, [-1.7, 3.4, -0.2], [1.7, 4.9, 0.2], BEAM, { bottom: true, top: false });
  if (detail > 1) {
    // White curtain, two white lanterns and the offering chests.
    box(out, 'paint', f, [-1.5, 2.55, 0.25], [1.5, 3.4, 0.33], WHITE, { bottom: true });
    for (const s of [-1, 1]) lathe(out, 'paint', f.xz(s * 2.6, 3.15), [[T1 + 2.1, 0.12, 0.12], [T1 + 2.25, 0.3, 0.3], [T1 + 2.95, 0.3, 0.3], [T1 + 3.1, 0.12, 0.12]], detail === 3 ? 12 : 6, WHITE);
    box(out, 'wood', f, [-1.8, 0.3, 3.1], [1.8, 1.1, 3.9], DARK);
  }
  flight(out, 'stone', frame(2.05, 13.85, 0), 6.4, 5, T1 + 0.3, 8.2, 0.02, 8, detail, PAVE, { side: rgb('aca699'), wall: 0.6, base: 2 });
}

/** A corridor under a bark gable, ridge east to west. */
function corridor(out, x0, x1, z0, z1, y, { h = 3.2, rise = 2.3, step = 2.6 }, detail) {
  const f = frame((x0 + x1) / 2, (z0 + z1) / 2, y),
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2;
  gabled(out, 'bark', f, { hx, hz, yE: h, yR: h + rise, thick: 0.4, wx: hx - 0.9, wz: hz - 1.5, base: -0.5 }, detail, {});
  crest(out, f, hx - 0.2, h + rise - 0.05, 0.35, 0.45, detail);
  box(out, 'stone', f, [-hx + 0.5, -0.6, -hz + 1.1], [hx - 0.5, 0.3, hz - 1.1], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  timber(out, f, hx - 0.9, hz - 1.5, 0.3, h + 0.2, detail, { step });
}
/** The watch hall on the eastern corridor: a small upper storey with a rail under a hip-and-gable roof. */
function kansatsuro(out, detail) {
  const f = frame(28.2, 16.2, T1);
  corridor(out, 19.4, 37.2, 11, 21.4, T1, { h: 3.1, rise: 2.9 }, detail);
  const X = 5, Z = 2.4;
  box(out, 'wood', f, [-X, 4, -Z], [X, 7.6, Z], DARK, { top: false });
  box(out, 'wood', f, [-X - 1, 5.1, -Z - 1], [X + 1, 5.35, Z + 1], TIMBER, { bottom: true });
  railing(out, f, [[-X - 0.9, Z + 0.9], [X + 0.9, Z + 0.9], [X + 0.9, -Z - 0.9], [-X - 0.9, -Z - 0.9], [-X - 0.9, Z + 0.9]], 5.35, detail, { color: BOARD, slot: 'wood', h: 0.7, caps: false, gap: 1.5 });
  timber(out, f, X, Z, 5.3, 7.4, detail, { step: 2.1 });
  irimoya(out, 'bark', f, { hx: 7.4, hz: 4.6, yE: 7.3, yR: 10.4, gx: 5, gable: 0.55, sag: 0.35, lift: 0.3, verge: 0.4 }, detail, { color: BARK, edge: BARKEDGE, under: ['wood', LINING, WHITE], wall: [X, Z, 0.3], thick: 0.4, rafters: 0.6, face: ['wood', DARK], board: BEAM, boardSlot: 'wood', ornament: BOARD });
  crest(out, f, 5.3, 10.32, 0.4, 0.45, detail);
}
/** The two-storeyed gate of the inner fence. */
function romon(out, detail) {
  const f = frame(0.65, -6.7, T1);
  const X = 4.1, Z = 2.4;
  box(out, 'stone', f, [-6, -1, -4.4], [6, 1, 4.4], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  flight(out, 'stone', frame(0.65, -6.7, T1), 2.6, 4.4, 1, 5.8, 0.05, 4, detail, PAVE, { side: rgb('aca699'), wall: 0.4, base: 0.5 });
  box(out, 'wood', f, [-X, 0.9, -Z], [X, 5.2, Z], DARK, { top: false });
  timber(out, f, X, Z, 1, 4.1, detail, { step: 2.7, panel: (i, n) => (n === 3 && i === 1 ? ['wood', BOARD] : ['paint', rgb('4b4238'), 'lattice']) });
  brackets(out, f, X, Z, 4.1, 5.2, 1.2, detail, { color: TIMBER, slot: 'wood', step: 1.7, under: ['wood', DARK] });
  box(out, 'wood', f, [-X - 1.4, 5.1, -Z - 1.4], [X + 1.4, 5.35, Z + 1.4], TIMBER, { bottom: true });
  railing(out, f, [[-X - 1.3, Z + 1.3], [X + 1.3, Z + 1.3], [X + 1.3, -Z - 1.3], [-X - 1.3, -Z - 1.3], [-X - 1.3, Z + 1.3]], 5.35, detail, { color: BOARD, slot: 'wood', h: 0.75, caps: false, gap: 1.5 });
  box(out, 'wood', f, [-X + 0.3, 5.2, -Z + 0.2], [X - 0.3, 8.2, Z - 0.2], DARK, { top: false });
  timber(out, f, X - 0.3, Z - 0.2, 5.3, 7.1, detail, { step: 2.5 });
  brackets(out, f, X - 0.3, Z - 0.2, 7, 8, 1.7, detail, { color: TIMBER, slot: 'wood', step: 1.6, under: ['wood', DARK] });
  irimoya(out, 'bark', f, { hx: 7.5, hz: 5, yE: 8, yR: 12, gx: 4.9, gable: 0.55, sag: 0.4, lift: 0.5, verge: 0.5 }, detail, { color: BARK, edge: BARKEDGE, under: ['wood', LINING, WHITE], wall: [X + 1.1, Z + 1.2, 0.3], thick: 0.5, rafters: 0.55, face: ['wood', DARK], board: BEAM, boardSlot: 'wood', ornament: GOLD });
  crest(out, f, 5.3, 11.92, 0.55, 0.55, detail);
}
/** An offering hall beside the gate, its gable to the south. */
function offering(out, x, z, hx, hz, detail) {
  const f = frame(x, z, T1, [1, 0]);
  gabled(out, 'bark', f, { hx: hz, hz: hx, yE: 3.8, yR: 7.4, thick: 0.45, wx: hz - 1.4, wz: hx - 1.5, base: -0.4 }, detail, {});
  crest(out, f, hz - 0.2, 7.32, 0.4, 0.5, detail);
  box(out, 'stone', f, [-hz + 0.8, -1, -hx + 0.9], [hz - 0.8, 0.7, hx - 0.9], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  timber(out, f, hz - 1.4, hx - 1.5, 0.7, 3.7, detail, { step: 2.2 });
}
/** The oracle hall: a great copper gable to the south, a second one off its axis with a straw rope. */
function haiden(out, detail) {
  const COP = { color: GREEN, edge: GREENEDGE, under: ['wood', LINING], board: ['wood', DARK], plate: GOLD, wall: ['wood', TIMBER] };
  const f = frame(0.4, 53.4, 0, [-1, 0]); // local X runs south, local Z west
  box(out, 'stone', frame(0, 0, 0), [-10.6, -1.6, 39.6], [10.6, 0.55, 65.9], PALE, { topSlot: 'gravel', topColor: PAVE });
  // The lower rear hall and the low roof round the front.
  const r = frame(-0.3, 44.1, 0);
  box(out, 'wood', r, [-10, 0.5, -3.6], [10, 4, 4.5], TIMBER, { top: false });
  timber(out, r, 10, 3.6, 0.55, 3.5, detail);
  hipped(out, 'copper', r, { hx: 11.6, hz: 5.3, tx: 7, tz: 0.6, yE: 3.7, yT: 6.4, sag: 0.3, lift: 0.1 }, detail, { color: GREEN, edge: GREENEDGE, hipColor: GREENEDGE, under: ['wood', LINING, WHITE], wall: [10, 3.6, 0.3], thick: 0.35, rafters: 0.7, cols: pick(detail, 1, 1, 1, 4), rows: pick(detail, 1, 1, 2, 3) });
  gabled(out, 'copper', f, { hx: 12, hz: 10.9, yE: 4.9, yR: 12.2, thick: 0.6, wx: 8.6, wz: 7.6, base: 0.5, k: 0.4 }, detail, COP);
  crest(out, f, 11.8, 12.12, 0.55, 0.7, detail, { color: GREENEDGE });
  timber(out, f, 8.6, 7.6, 0.6, 4.6, detail, { step: 3, panel: (i) => (i % 2 ? ['paint', rgb('e6dfd0')] : ['wood', BOARD]), width: 0.3 });
  const g = frame(0.4, 65.4, 0),
    n = pick(detail, 4, 5, 8, 12);
  // Front gable: tie beams and king posts on the wall under the roof.
  if (detail > 1) {
    const z = -3.35;
    for (const [y, w] of [[5.5, 7], [8.1, 3.4]]) box(out, 'wood', g, [-w, y, z - 0.1], [w, y + 0.5, z + 0.35], BEAM, { bottom: true });
    for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) box(out, 'wood', g, [x - 0.2, 5.9, z - 0.1], [x + 0.2, slope(10.9, 4.9, 12.2, 0.4)(x) - 0.7, z + 0.24], TIMBER, { top: false });
  }
  // The porch at the right of the middle, with its own gable.
  const px = 4.35,
    p = frame(px, 62.9, 0, [-1, 0]);
  gabled(out, 'copper', p, { hx: 5.7, hz: 5.95, yE: 4.1, yR: 8.1, thick: 0.5, body: false, wx: 1, wz: 1 }, detail, COP);
  crest(out, frame(px, 66.3, 0, [-1, 0]), 2.2, 8.02, 0.45, 0.6, detail, { color: GREENEDGE, ends: [1] });
  for (const x of [-3.6, 3.6]) for (const z of detail > 1 ? [64.3, 67.3] : [67.3]) if (detail) { post(out, 'wood', frame(px, 0, 0), x, z, 0.4, 4.6, 0.33, n, TIMBER); box(out, 'stone', frame(px, 0, 0), [x - 0.5, -0.6, z - 0.5], [x + 0.5, 0.75, z + 0.5], PAVE); }
  box(out, 'wood', frame(px, 67.3, 0), [-4.4, 4.2, -0.25], [4.4, 4.85, 0.25], BEAM, { bottom: true });
  box(out, 'wood', frame(px, 67.2, 0), [-2.3, 4.8, -0.12], [2.3, 6.2, 0.12], TIMBER, { bottom: true });
  // The low canopy at the left.
  const c = frame(-5.6, 63.9, 0);
  gabledCanopy(out, c, 4.6, 2.1, 3.8, 5, detail);
  if (detail) for (const x of [-9.4, -5.6, -1.8]) post(out, 'wood', frame(0, 0, 0), x, 65.5, 0.4, 3.9, 0.28, n, TIMBER);
  rope(out, frame(px, 67.75, 0), 3.4, 3.95, 0.52, 1.15, detail);
}
/** A lean-to roof along local X, high at the back. */
function gabledCanopy(out, f, hx, hz, y0, y1, detail) {
  quad(out, 'copper', f, [-hx, y0, hz], [hx, y0, hz], [hx, y1, -hz], [-hx, y1, -hz], GREEN);
  quad(out, 'copper', f, [-hx, y0 - 0.3, hz], [hx, y0 - 0.3, hz], [hx, y0, hz], [-hx, y0, hz], GREENEDGE);
  quad(out, 'wood', f, [-hx, y1 - 0.4, -hz], [hx, y1 - 0.4, -hz], [hx, y0 - 0.3, hz], [-hx, y0 - 0.3, hz], LINING);
  for (const s of [-1, 1]) {
    const q = [[s * hx, y0 - 0.3, hz], [s * hx, y1 - 0.4, -hz], [s * hx, y1, -hz], [s * hx, y0, hz]];
    if (s < 0) q.reverse();
    quad(out, 'copper', f, ...q, GREENEDGE);
  }
  if (detail > 1) box(out, 'wood', f, [-hx + 0.2, y0 - 0.75, hz - 0.8], [hx - 0.2, y0 - 0.35, hz - 0.45], BEAM, { bottom: true });
}
/** A shimenawa: a twisted straw rope, thick in the middle, with three hanging bundles. */
function rope(out, f, half, y, r, hang, detail) {
  if (!detail) return;
  const n = pick(detail, 0, 4, 14, 40),
    m = pick(detail, 0, 4, 8, 18),
    lobe = detail === 3 ? 0.2 : 0;
  const c = (t) => [t * half, y + half * 0.1 * t * t - (half * 0.05), 0],
    rad = (t) => r * (0.28 + 0.72 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.4)), 0.7)),
    ring = (i) => {
      const t = (i / n) * 2 - 1,
        [x, yy] = c(t),
        q = rad(t);
      return Array.from({ length: m }, (_, j) => {
        const a = (j / m) * 2 * Math.PI,
          k = q * (1 + lobe * Math.cos(3 * (a - t * 5.5)) - lobe * 0.4);
        return [x, yy + Math.sin(a) * k, Math.cos(a) * k];
      });
    };
  let A = ring(0);
  for (let i = 0; i < n; i++) {
    const B = ring(i + 1);
    for (let j = 0; j < m; j++) { const k = (j + 1) % m; quad(out, 'paint', f, A[k], A[j], B[j], B[k], detail === 3 && Math.cos(3 * ((j / m) * 2 * Math.PI - ((i / n) * 2 - 1) * 5.5)) < -0.45 ? STRAWDARK : STRAW); }
    A = B;
  }
  for (const [ring0, s] of [[ring(0), -1], [ring(n), 1]]) for (let j = 1; j + 1 < m; j++) { const t = s > 0 ? [ring0[0], ring0[j + 1], ring0[j]] : [ring0[0], ring0[j], ring0[j + 1]]; patch(out, 'paint', f, t[0], t[1], t[2], t[2], STRAWDARK); }
  const seg = pick(detail, 0, 5, 8, 16);
  for (const t of [-0.5, 0, 0.5]) {
    const [x, yy] = c(t),
      top = f.y + yy - rad(t) * 0.55;
    lathe(out, 'paint', f.xz(x, r * 0.12), [[top - hang - 0.02, 0.02, 0.02], [top - hang, r * 0.86, r * 0.86], [top - hang * 0.55, r * 0.72, r * 0.72], [top, r * 0.42, r * 0.42]], seg, STRAW);
  }
}
/** One of the two long halls of nineteen doors. */
function nineteen(out, x, z, half, detail, s, y) {
  const f = frame(x, z, y, [s, 0]); // the front faces the court
  box(out, 'stone', f, [-18.1, -2, -half + 0.6], [18.1, 0.7, half - 0.4], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  gabled(out, 'bark', f, { hx: 18.6, hz: half, yE: 3.7, yR: 6.3, thick: 0.4, wx: 17.2, wz: half - 1.35, base: 0.6 }, detail, { wall: ['wood', TIMBER] });
  crest(out, f, 18.4, 6.22, 0.35, 0.5, detail);
  if (detail > 1) {
    const F = around(f, 17.2, half - 1.35)[0];
    bays(out, F, 0, F.length, detail === 3 ? 19 : 10, 1.1, 3.4, detail, { post: TIMBER, slot: 'wood', panel: () => ['paint', rgb('5a493b')], width: 0.24 });
    box(out, 'wood', f, [-17.3, 0.9, half - 1.4], [17.3, 1.1, half - 0.5], BOARD, { bottom: true });
    const n = detail === 3 ? 19 : 8;
    for (let i = 0; i <= n; i++) { const u = -17 + (34 * i) / n; box(out, 'wood', f, [u - 0.1, 0.6, half - 0.75], [u + 0.1, 3.5, half - 0.55], TIMBER, { top: false }); }
  }
}
/** A small hall under a bark gable, ridge east to west. */
function small(out, x, z, hx, hz, y, h, rise, detail, { slot = 'bark', step = 2.2 } = {}) {
  const f = frame(x, z, y);
  gabled(out, slot, f, { hx, hz, yE: h, yR: h + rise, thick: 0.35, wx: hx - 0.9, wz: hz - 1.1, base: -0.4 }, detail, slot === 'copper' ? { color: GREEN, edge: GREENEDGE } : {});
  crest(out, f, hx - 0.15, h + rise - 0.05, 0.3, 0.4, detail);
  box(out, 'stone', f, [-hx + 0.6, -1.6, -hz + 0.7], [hx - 0.6, 0.45, hz - 0.7], RUBBLE, { topSlot: 'gravel', topColor: PAVE });
  timber(out, f, hx - 0.9, hz - 1.1, 0.5, h - 0.2, detail, { step });
}
/** The kagura hall: two copper gables one behind the other, teal posts, the great rope of thirteen metres. */
function kagura(out, detail) {
  const f = frame(-95.6, 16.3, 0.4, [-0.1085, 0.994]),
    r = frame(-95.6, 16.3, 0.4, [0.994, 0.1085]); // local X runs north
  const COP = { color: VERDE, edge: GREENEDGE, under: ['wood', LINING], board: ['copper', GREENEDGE], wall: ['wood', TIMBER] };
  box(out, 'stone', f, [-15.4, -2, -24], [15.4, 0.7, 25], PALE, { topSlot: 'gravel', topColor: PAVE });
  gabled(out, 'copper', r, { hx: 25.3, hz: 16.9, yE: 6, yR: 17.4, thick: 0.7, wx: 21.5, wz: 13.6, base: 0.6, k: 0.2 }, detail, COP);
  crest(out, r, 25, 17.3, 0.7, 0.9, detail, { color: GREENEDGE });
  timber(out, f, 13.6, 21.5, 0.8, 5.6, detail, { step: 3.6, panel: (i) => (i % 2 ? ['paint', rgb('dcd5c6')] : ['wood', BOARD]), width: 0.36 });
  // The porch.
  const p = frame(-95.6 - 0.1085 * 28.2 - 0.6, 16.3 + 0.994 * 28.2, 0.4, [0.994, 0.1085]),
    q = frame(-95.6 - 0.1085 * 28.2 - 0.6, 16.3 + 0.994 * 28.2, 0.4, [-0.1085, 0.994]);
  box(out, 'stone', q, [-11, -2, -4], [11, 0.35, 9.6], PALE, { topSlot: 'gravel', topColor: PAVE });
  gabled(out, 'copper', p, { hx: 10.6, hz: 12.4, yE: 5.1, yR: 14.2, thick: 0.65, body: false, wx: 1, wz: 1, k: 0.22 }, detail, COP);
  crest(out, p, 10.4, 14.1, 0.6, 0.8, detail, { color: GREENEDGE });
  const at = slope(12.4, 5.1, 14.2, 0.22);
  for (const s of [-1, 1]) {
    for (const [x, z, w] of [[8.2, 7.2, 0.6], [8.2, -1.5, 0.45]]) {
      box(out, 'paint', q, [s * x - w, 0.2, z - w], [s * x + w, at(x) - 0.5, z + w], TEAL, { top: false });
      if (detail > 1) box(out, 'stone', q, [s * x - w - 0.25, 0, z - w - 0.25], [s * x + w + 0.25, 0.95, z + w + 0.25], PALE);
    }
    if (detail > 1) strutBeam(out, q, s, 7.2, at);
  }
  box(out, 'paint', q, [-8.6, 6.2, 6.85], [8.6, 7.1, 7.55], TEAL, { bottom: true });
  if (detail > 1) {
    box(out, 'paint', q, [-0.45, 7, 6.9], [0.45, at(0) - 0.55, 7.5], TEAL, { top: false });
    box(out, 'paint', q, [-4.7, 9.3, 6.95], [4.7, 9.9, 7.45], TEAL, { bottom: true });
    // Inside: the red-brown doors, the white steps and the framed board above.
    box(out, 'paint', q, [-6.5, 0.3, -5.6], [6.5, 1.1, -3.6], WHITE);
    box(out, 'wood', q, [-7.4, 0.6, -6.9], [7.4, 6.2, -6.55], rgb('7a3f30'), { top: false });
    box(out, 'paint', q, [-2.3, 7.4, 7.6], [2.3, 8.7, 7.72], WHITE, { bottom: true });
  }
  rope(out, frame(-95.6 - 0.1085 * 36 - 0.6, 16.3 + 0.994 * 36, 0.4, [-0.1085, 0.994]), 6.8, 5.4, 1.15, 2.2, detail);
  // The low link behind.
  const b = frame(-80.6, -11.8, 0.4, [-0.1085, 0.994]);
  gabled(out, 'copper', b, { hx: 3.6, hz: 4.6, yE: 3.4, yR: 5.2, thick: 0.35, wx: 2.9, wz: 3.8, base: -1.5 }, detail, COP);
}
/** A slanting teal brace from the post to the ridge beam. */
function strutBeam(out, f, s, z, at) {
  const a = [s * 7.7, 7], b = [s * 0.4, at(0) - 1.6], w = 0.3, h = 0.32;
  const P = (e, k, d) => { const [x, y] = e ? b : a; return [x, y + k * h, z + d * w]; };
  for (const d of [1, -1]) { const q = [P(0, -1, d), P(1, -1, d), P(1, 1, d), P(0, 1, d)]; if (d * s > 0) q.reverse(); quad(out, 'paint', f, ...q, TEAL); }
  for (const k of [1, -1]) { const q = [P(0, k, 1), P(1, k, 1), P(1, k, -1), P(0, k, -1)]; if (k * s > 0) q.reverse(); quad(out, 'paint', f, ...q, TEAL); }
}

// The path beside the fences climbs towards the hill.
const RISE = (z) => (z > 20 ? 0 : (1.4 * (20 - z)) / 80);
/** The gravel courts, a slab with its paths, and the two terraces inside the outer fence. */
function ground(out, detail) {
  const f = frame(0, 0, 0),
    W = -58.6, E = 60.8, N = -40, SO = 72;
  // Court: south of the terrace, then a strip on either side.
  const top = (a, b, c, d, color = GRAVEL, slot = 'gravel', up = 0) => quad(out, slot, f, [a, RISE(d) + up, d], [b, RISE(d) + up, d], [b, RISE(c) + up, c], [a, RISE(c) + up, c], color);
  top(W, E, 20, SO);
  top(W, -34.3, N, 20);
  top(44.9, E, N, 20);
  const skirt = (a, b) => { const S = side(f, a, b); quad(out, 'stone', f, S.q(0, -2.2, 0), S.q(S.length, -2.2, 0), [b[0], RISE(b[1]), b[1]], [a[0], RISE(a[1]), a[1]], RUBBLE); };
  skirt([W, SO], [E, SO]);
  skirt([E, SO], [E, 20]);
  skirt([E, 20], [E, N]);
  skirt([E, N], [44.9, N]);
  skirt([-34.3, N], [W, N]);
  skirt([W, N], [W, 20]);
  skirt([W, 20], [W, SO]);
  if (detail) {
    // Stone paths: from the south to the oracle hall, round it to the gate, and beside the long halls.
    const path = (x0, x1, z0, z1) => { const h = pick(detail, 0, 0.12, 0.08, 0.08); const g = frame(0, 0, 0); if (z0 >= 20) box(out, 'gravel', g, [x0, -0.05, z0], [x1, h, z1], PAVE); else top(x0, x1, z0, z1, PAVE, 'gravel', h); };
    path(-2.2, 2.2, 66, SO - 0.3);
    path(12.4, 16.4, 24, 70);
    path(-14.6, -12.2, 33, 70);
    path(-12.2, 12.4, 68.8, 70.6);
    path(-3, 12.4, 23, 27.5);
    path(-49.8, -46.8, 22, 60);
    path(46.8, 49.6, 22, 60);
  }
  // Terraces.
  const block = (x0, x1, z0, z1, y, base) => box(out, 'stone', f, [x0, base, z0], [x1, y, z1], RUBBLE, { topSlot: 'gravel', topColor: GRAVEL });
  block(-36.5, 45.5, -12.6, 20.7, T1, -1.6);
  block(-34.4, 45, -60, -12.6, T2, -1.6);
}

function build(out, detail) {
  ground(out, detail);
  taisha(out, 0.65, -32.3, T2, HONDEN, detail);
  taisha(out, 25.5, -30.4, T2, SISTER, detail);
  taisha(out, 35.6, -30.6, T2, SISTER, detail);
  taisha(out, -27.75, -27.9, T2, SISTER, detail);
  fence(out, [[-4.4, -12.6], [-18.3, -12.6], [-18.3, -46.1], [18.2, -46.1], [18.2, -12.6], [5.7, -12.6]], T2, detail, { h: 2.5, foot: 1.6 });
  fence(out, [[-33.6, 13.6], [-33.6, -59.2], [44.2, -59.2], [44.2, 13.6]], T1, detail, { h: 3.1, base: 0.9, foot: 3 });
  romon(out, detail);
  offering(out, 13.8, -7.5, 4.25, 4.55, detail);
  offering(out, -13, -7, 4.85, 4.65, detail);
  yatsuashi(out, detail);
  corridor(out, -36.4, -5.6, 13.6, 20.5, T1, {}, detail);
  corridor(out, 10, 20.4, 13.9, 20.4, T1, {}, detail);
  corridor(out, 36.4, 45.2, 13.2, 19.8, T1, {}, detail);
  kansatsuro(out, detail);
  small(out, -28, 6.4, 4.75, 3.5, T1, 3.4, 2.5, detail);
  small(out, 35.8, 4.1, 4.2, 3.5, T1, 3.4, 2.5, detail);
  haiden(out, detail);
  small(out, -15, 27.3, 7.9, 4, 0, 3.1, 2.2, detail, { slot: 'copper' });
  nineteen(out, 55.2, 28.4, 4.3, detail, -1, 0);
  nineteen(out, -54.5, 22.7, 2.9, detail, 1, 0);
  small(out, 53.8, 5.4, 3.2, 2.3, 0.35, 2.7, 1.6, detail);
  small(out, -55.1, -1.5, 3.3, 2.5, 0.4, 2.8, 1.8, detail);
  small(out, -55.1, -10.2, 3.3, 2.5, 0.5, 2.8, 1.8, detail);
  small(out, -48.2, -26.3, 3.7, 3.4, 0.8, 4, 2, detail, { step: 5 });
  kagura(out, detail);
}

/** The skyline: roofs on blocks. */
function skyline(out) {
  ground(out, 0);
  const roof = (f, hx, hz, y0, yE, yR, slot, color, wall = DARK) => {
    box(out, 'wood', f, [-hx * 0.86, y0, -hz * 0.74], [hx * 0.86, yE + 0.4, hz * 0.74], wall, { top: false });
    sectionRoof(out, slot, f, [[-hz, yE], [0, yR], [hz, yE]], hx, 0, { color, edge: slot === 'bark' ? BARKEDGE : GREENEDGE, thick: 0.6, under: ['wood', BEAM] });
  };
  const N = [1, 0];
  const g = frame(0.65, -32.3, T2);
  box(out, 'wood', g, [-9, -0.5, -9], [9, 5, 9], TIMBER);
  roof(frame(0.65, -32.3, T2, N), 10.35, 11.2, 4.9, 10.2, 21, 'bark', BARK, TIMBER);
  for (const s of [-1, 1]) strut(out, 'copper', frame(0.65, -32.3, T2, N), s * 6.1, [-2.75, 18.7], [2.75, 23.6], 0.4, 0.8, CAPS), strut(out, 'copper', frame(0.65, -32.3, T2, N), s * 6.1, [2.75, 18.7], [-2.75, 23.6], 0.4, 0.8, CAPS);
  for (const [x, z] of [[25.5, -30.4], [35.6, -30.6], [-27.75, -27.9]]) roof(frame(x, z, T2, N), 4.1, 3.85, -0.5, 4.8, 9.4, 'bark', BARK);
  roof(frame(0.65, -6.7, T1), 7.5, 5, -0.5, 7.5, 12.2, 'bark', BARK);
  for (const x of [13.8, -13]) roof(frame(x, -7.2, T1, N), 4.6, 4.5, -0.5, 3.6, 7.6, 'bark', BARK);
  roof(frame(2.05, 13.85, T1), 6.35, 5.15, 0, 4.7, 9, 'bark', BARK);
  roof(frame(-21, 17, T1), 15.4, 3.45, 0, 3, 5.6, 'bark', BARK);
  roof(frame(27.6, 16.4, T1), 17.6, 4, 0, 3, 5.8, 'bark', BARK);
  roof(frame(28.2, 16.2, T1), 7.2, 4.6, 4, 7.1, 10.5, 'bark', BARK);
  roof(frame(0.4, 53.4, 0, N), 13.6, 10.9, 0, 4.6, 12.6, 'copper', GREEN);
  roof(frame(4.35, 62.9, 0, N), 5.7, 5.95, 3.2, 3.9, 8.7, 'copper', GREEN);
  roof(frame(55.2, 28.4, 0, N), 18.6, 4.3, 0, 3.5, 6.5, 'bark', BARK);
  roof(frame(-54.5, 22.7, 0, N), 18.6, 2.9, 0, 3.5, 6.5, 'bark', BARK);
  roof(frame(-15, 27.3, 0), 7.9, 4, 0, 2.9, 5.4, 'copper', GREEN);
  roof(frame(-95.6, 16.3, 0.4, [0.994, 0.1085]), 25.3, 16.9, -1, 5.7, 17.8, 'copper', VERDE, TIMBER);
  roof(frame(-95.6 - 0.1085 * 28.2 - 0.6, 16.3 + 0.994 * 28.2, 0.4, [0.994, 0.1085]), 10.6, 12.4, -1, 4.8, 14.6, 'copper', VERDE);
  for (const [a, b] of [[[-33.6, 13.6], [-33.6, -59.2]], [[-33.6, -59.2], [44.2, -59.2]], [[44.2, -59.2], [44.2, 13.6]]]) slab(out, 'wood', side(frame(0, 0, T1), a, b), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), -2.5, 3.5, -0.5, 0.5, TIMBER, { bottom: false });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['gravel', 'stone', 'wood', 'copper', 'bark', 'paint'] });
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
