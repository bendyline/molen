/**
 * Fort Santo Domingo, Tamsui: the square Dutch fort of 1644 in the shape the British consulate gave it after 1867. Thick
 * red walls under a stepped parapet with stone copings, brick lookouts on stone brackets at the south-west and
 * north-east corners, a brick terrace with a roofed porch along the south side, and a walled yard with service rooms
 * to the west.
 *
 * Frame (footprint.json): +Z to the river in the south, +X east along the slope, Y = 0 the ground before the terrace.
 * The fort is drawn from its south-west corner, `a` east and `b` south of it, and once more turned half round for the
 * north and east walls. The mapped outline gives the place, the porch and the yard; the side of the fort lies between the
 * published 15.25 m and the mapped 16.8 m, and everything else was measured in five photographs whose cameras were
 * fitted together. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, lathe, outwardRing, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  brick: { slot: 'door', graph: 'brick', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const RED = rgb('b04a3a'),
  RED2 = rgb('9a3d31'),
  COPING = rgb('85847a'),
  COPING2 = rgb('99978c'),
  BRICK = rgb('bb6f45'),
  ARCH = rgb('a65a3b'),
  ARCH2 = rgb('b86c48'),
  TURRET = rgb('c07f4f'),
  TEAL = rgb('4a7f87'),
  TEAL2 = rgb('38626b'),
  TIMBER = rgb('31474e'),
  WHITE = rgb('dcd8cc'),
  PANE = rgb('5f6f74'),
  DARK = rgb('2a2321'),
  TILE = rgb('a4573d'),
  RIB = rgb('b66a4b'),
  PAVE = rgb('a0624a'),
  STEP = rgb('96938a'),
  OLD = rgb('8b8573'),
  SAND = rgb('c4b38a'),
  RUBBLE = rgb('6f6b61'),
  GRASS = rgb('6f7a4c'),
  IRON = rgb('3b3a3a'),
  PIPE = rgb('54504d');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const pick = (detail, ...v) => v[detail];

const SIDE = 15.6,
  SW = { x: -5.8, z: 2.7, r: 0 };
/** `a`, `b` metres east and south of a corner; turned by half a circle for the opposite one. */
function frameOf({ x, z, r }) {
  const s = r ? -1 : 1;
  return { xz: (a, b) => [x + s * a, z + s * b], p: (a, y, b) => [x + s * a, y, z + s * b] };
}
const HOME = frameOf(SW),
  FAR = frameOf({ x: SW.x + SIDE, z: SW.z - SIDE, r: 1 });

const quad = (out, slot, f, a, b, c, d, color) => quad4(out, slot, f.p(...a), f.p(...b), f.p(...c), f.p(...d), color);
/** The south face of a block (d out of it, at b = o) and the west one (at a = -o), u from left to right. */
const south = (f, o = 0) => ({ P: (u, y, d) => f.p(u, y, o + d) });
const west = (f, o = 0) => ({ P: (u, y, d) => f.p(-o - d, y, u) });
function box(out, slot, f, [a0, y0, b0], [a1, y1, b1], color, { bottom = false, top = true, topColor = color } = {}) {
  quad(out, slot, f, [a0, y0, b1], [a1, y0, b1], [a1, y1, b1], [a0, y1, b1], color);
  quad(out, slot, f, [a1, y0, b0], [a0, y0, b0], [a0, y1, b0], [a1, y1, b0], color);
  quad(out, slot, f, [a1, y0, b1], [a1, y0, b0], [a1, y1, b0], [a1, y1, b1], color);
  quad(out, slot, f, [a0, y0, b0], [a0, y0, b1], [a0, y1, b1], [a0, y1, b0], color);
  if (top) quad(out, slot, f, [a0, y1, b1], [a1, y1, b1], [a1, y1, b0], [a0, y1, b0], topColor);
  if (bottom) quad(out, slot, f, [a0, y0, b0], [a1, y0, b0], [a1, y0, b1], [a0, y0, b1], color);
}
/** A box on a face: u0 to u1 along it, d0 to d1 out of it. */
function slab(out, slot, F, u0, u1, y0, y1, d0, d1, color, { sides = true, bottom = false } = {}) {
  const q = (...v) => quad4(out, slot, ...v.map((p) => F.P(...p)), color);
  q([u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]);
  if (!sides) return;
  q([u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]);
  q([u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]);
  q([u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]);
  if (bottom) q([u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]);
}
/** An upright leaf from p to q in plan, w thick. */
function leaf(out, slot, f, p, q, y0, y1, w, color) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n = [((p[1] - q[1]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)];
  const c = (v, s, y) => [v[0] + n[0] * s, y, v[1] + n[1] * s];
  quad(out, slot, f, c(p, 1, y0), c(q, 1, y0), c(q, 1, y1), c(p, 1, y1), color);
  quad(out, slot, f, c(q, -1, y0), c(p, -1, y0), c(p, -1, y1), c(q, -1, y1), color);
  quad(out, slot, f, c(q, 1, y0), c(q, -1, y0), c(q, -1, y1), c(q, 1, y1), color);
  quad(out, slot, f, c(p, -1, y0), c(p, 1, y0), c(p, 1, y1), c(p, -1, y1), color);
  quad(out, slot, f, c(p, 1, y1), c(q, 1, y1), c(q, -1, y1), c(p, -1, y1), color);
  quad(out, slot, f, c(p, -1, y0), c(q, -1, y0), c(q, 1, y0), c(p, 1, y0), color);
}
/**
 * A wall face with openings: { a, b, sill, spring, crown, depth, back, slot }, left to right; a flat head where crown is
 * spring. What stands in them is drawn at `depth` behind the face.
 */
function pierced(out, slot, F, u0, u1, y0, y1, holes, color, detail) {
  const q = (s, a, b, c, d, dd, col) => b - a > 0.005 && d - c > 0.005 && quad4(out, s, F.P(a, c, dd), F.P(b, c, dd), F.P(b, d, dd), F.P(a, d, dd), col);
  // The wall beside an opening, with corners where the parts over and under it have theirs: without them light pricks through.
  const solid = (a, left, b, right) => {
    if (left.length + right.length === 4) return q(slot, a, b, y0, y1, 0, color);
    const p = (u, y) => F.P(u, y, 0);
    for (let i = 0, j = 0; i + 1 < left.length || j + 1 < right.length; )
      if (j + 1 === right.length || (i + 1 < left.length && left[i + 1] <= right[j + 1])) tri(out, slot, p(a, left[i]), p(b, right[j]), p(a, left[++i]), color);
      else tri(out, slot, p(a, left[i]), p(b, right[j]), p(b, right[++j]), color);
  };
  const beside = (h) => [y0, ...(h ? [h.sill, h.spring].filter((y) => y > y0 + 0.005) : []), y1];
  let at = u0,
    last;
  for (const h of holes) {
    const { a, b, sill, spring, crown = spring, depth = 0.4, back = DARK, reveal = color } = h,
      n = crown > spring ? pick(detail, 2, 2, 6, 18) : 1;
    const arc = (i) => {
      const t = (i / n) * 2 - 1;
      return [a + ((b - a) * i) / n, spring + (crown - spring) * (1 - t * t)];
    };
    solid(at, beside(last), a, beside(h));
    q(slot, a, b, y0, sill, 0, color);
    for (const i of range(n)) {
      const [p, r] = [arc(i), arc(i + 1)];
      quad4(out, slot, F.P(p[0], p[1], 0), F.P(r[0], r[1], 0), F.P(r[0], y1, 0), F.P(p[0], y1, 0), color);
      quad4(out, slot, F.P(p[0], p[1], -depth), F.P(r[0], r[1], -depth), F.P(r[0], r[1], 0), F.P(p[0], p[1], 0), reveal);
      quad4(out, h.slot ?? 'glass', F.P(p[0], sill, -depth), F.P(r[0], sill, -depth), F.P(r[0], r[1], -depth), F.P(p[0], p[1], -depth), back);
      if (h.ring && detail > 1) {
        // The brick arch over it, a little proud of the wall.
        const e = (v, k) => F.P(v[0] + (v[0] - (a + b) / 2) * 0.08 * k, v[1] + 0.42 * k, 0.03);
        quad4(out, slot, e(p, 0), e(r, 0), e(r, 1), e(p, 1), detail === 3 && i % 2 ? ARCH2 : ARCH);
        if (detail === 3) quad4(out, slot, e(p, 1), e(r, 1), F.P(r[0] + (r[0] - (a + b) / 2) * 0.08, r[1] + 0.42, 0), F.P(p[0] + (p[0] - (a + b) / 2) * 0.08, p[1] + 0.42, 0), ARCH);
      }
    }
    quad4(out, slot, F.P(a, sill, 0), F.P(b, sill, 0), F.P(b, sill, -depth), F.P(a, sill, -depth), reveal);
    quad4(out, slot, F.P(a, sill, 0), F.P(a, sill, -depth), F.P(a, spring, -depth), F.P(a, spring, 0), reveal);
    quad4(out, slot, F.P(b, sill, -depth), F.P(b, sill, 0), F.P(b, spring, 0), F.P(b, spring, -depth), reveal);
    at = b;
    last = h;
  }
  solid(at, beside(last), u1, [y0, y1]);
}

// ---------------------------------------------------------------------------------- the fort

/** How far down every outer wall goes; one that ends higher opens the inside to the air below it. */
const FOOT = -6;
const LOW = 10,
  HIGH = 10.4,
  DECK = 9.2;
/** Where the parapet steps up, metres from the corner with the lookout. */
const MERLONS = [[3.7, 6.7], [8.4, 11.3], [13, SIDE]];
/** The parapet over one wall: low stretches and high ones, each with a stone coping that juts out. */
function parapet(out, P, detail) {
  // P(s, y, d): s from the corner, d out of the wall.
  const T = 0.5;
  const part = (slot, s0, s1, y0, y1, d0, d1, color, bottom) => {
    const q = (...v) => quad4(out, slot, ...v.map((p) => P(...p)), color);
    q([s0, y0, d1], [s1, y0, d1], [s1, y1, d1], [s0, y1, d1]);
    q([s1, y0, d0], [s0, y0, d0], [s0, y1, d0], [s1, y1, d0]);
    q([s1, y0, d1], [s1, y0, d0], [s1, y1, d0], [s1, y1, d1]);
    q([s0, y0, d0], [s0, y0, d1], [s0, y1, d1], [s0, y1, d0]);
    q([s0, y1, d1], [s1, y1, d1], [s1, y1, d0], [s0, y1, d0]);
    if (bottom) q([s0, y0, d0], [s1, y0, d0], [s1, y0, d1], [s0, y0, d1]);
  };
  part('plaster', 0, SIDE, DECK, LOW, -T, 0, RED);
  if (detail === 0) {
    for (const [a, b] of MERLONS) part('plaster', a, b, LOW - 0.05, HIGH + 0.15, -T, 0.05, RED2);
    return;
  }
  let at = 2.2;
  for (const [a, b] of MERLONS) {
    part('plaster', a, b, LOW - 0.02, HIGH, -T, 0, RED);
    part('stone', a - 0.14, b + (b < SIDE ? 0.14 : 0.13), HIGH, HIGH + 0.15, -T - 0.1, 0.14, COPING, detail > 1);
    part('stone', at, a, LOW, LOW + 0.14, -T - 0.1, 0.13, COPING, detail > 1);
    at = b;
  }
}
/** One lookout: a brick box over the corner on five stepped brackets. */
function lookout(out, f, detail) {
  const [o, e] = [0.35, 2.2],
    [S, W] = [south(f, o), west(f, o)];
  if (detail < 2) box(out, 'brick', f, [-o, 9.25, -e], [e, 11.72, o], TURRET, { top: false });
  else {
    const slit = (a, b) => [{ a, b, sill: 10.55, spring: 11.3, depth: 0.3 }];
    pierced(out, 'brick', S, -o, e, 9.25, 11.72, slit(0.85, 1.03), TURRET, detail);
    pierced(out, 'brick', W, -e, o, 9.25, 11.72, slit(-1.03, -0.85), TURRET, detail);
    quad(out, 'brick', f, [e, 9.25, o], [e, 9.25, -e], [e, 11.72, -e], [e, 11.72, o], TURRET);
    quad(out, 'brick', f, [e, 9.25, -e], [-o, 9.25, -e], [-o, 11.72, -e], [e, 11.72, -e], TURRET);
    for (const [F, u] of [[S, 0.94], [W, -0.94]]) for (const y of [10.4, 11.3]) slab(out, 'stone', F, u - 0.24, u + 0.24, y, y + 0.15, 0, 0.03, COPING2, { bottom: true });
  }
  box(out, 'stone', f, [-o - 0.05, 8.92, -e - 0.02], [e + 0.02, 9.25, o + 0.05], COPING2, { bottom: true });
  if (detail > 1) box(out, 'stone', f, [-o - 0.12, 11.7, -e - 0.12], [e + 0.12, 11.82, o + 0.12], COPING, { bottom: true });
  box(out, 'stone', f, [-o - 0.3, 11.8, -e - 0.3], [e + 0.3, 12.05, o + 0.3], COPING, { bottom: true });
  if (detail === 0) return;
  for (const F of [south(f), west(f)]) {
    for (const u of [0.75, 1.85]) {
      const c = F.P(u, 0, 0)[0] === F.P(u, 0, 1)[0] ? u : -u; // the west face runs the other way
      slab(out, 'stone', F, c - 0.17, c + 0.17, 8.5, 8.92, 0, 0.36, COPING, { bottom: true });
      slab(out, 'stone', F, c - 0.17, c + 0.17, 8.05, 8.5, 0, 0.2, COPING, { bottom: true });
    }
  }
  leaf(out, 'stone', f, [0.25, -0.25], [-0.36, 0.36], 8.5, 8.92, 0.36, COPING);
  leaf(out, 'stone', f, [0.25, -0.25], [-0.2, 0.2], 8.05, 8.5, 0.36, COPING);
}
/** Two of the fort's walls, meeting under a lookout: the south and west ones, or the north and east ones. */
function half(out, f, home, detail) {
  const [S, W] = [south(f), west(f)],
    holes = detail > 0;
  const door = { a: 5.35, b: 7, sill: 2.75, spring: 5.1, crown: 5.98, depth: 0.6, reveal: RED2 };
  const inner = { a: 0, b: 0, sill: 0, spring: 0, depth: 0.55, back: PANE, reveal: RED2 };
  const onSouth = home ? [door] : [{ ...inner, a: 7.4, b: 8.2, sill: 3.5, spring: 4.92 }];
  const onWest = home
    ? [{ ...inner, a: -11.5, b: -10.7, sill: 2.3, spring: 4.6 }, { ...inner, a: -5.1, b: -4.37, sill: 3.5, spring: 4.92, depth: 0.3 }]
    : [{ ...inner, a: -9.2, b: -8.3, sill: 1.2, spring: 1.9, back: DARK }, { ...inner, a: -5.1, b: -4.37, sill: 3.5, spring: 4.92, depth: 0.3 }];
  pierced(out, 'plaster', S, 0, SIDE, FOOT, DECK + 0.02, holes ? onSouth : [], RED, detail);
  pierced(out, 'plaster', W, -SIDE, 0, FOOT, DECK + 0.02, holes ? onWest : [], RED, detail);
  parapet(out, (s, y, d) => f.p(s, y, d), detail);
  parapet(out, (s, y, d) => f.p(-d, y, -s), detail);
  lookout(out, f, detail);
  if (detail < 2) return;
  // Windows: white frames, blue shutters standing open, stone sills.
  const casement = (F, h, shutters) => {
    const d = -h.depth,
      m = (h.a + h.b) / 2;
    const bar = (a, b, y0, y1) => slab(out, 'paint', F, a, b, y0, y1, d, d + 0.06, WHITE, { bottom: true });
    bar(h.a, h.a + 0.07, h.sill, h.spring);
    bar(h.b - 0.07, h.b, h.sill, h.spring);
    bar(m - 0.05, m + 0.05, h.sill, h.spring);
    bar(h.a, h.b, h.sill, h.sill + 0.08);
    bar(h.a, h.b, h.spring - 0.08, h.spring);
    if (detail === 3) for (const t of [0.34, 0.67]) bar(h.a, h.b, h.sill + (h.spring - h.sill) * t - 0.02, h.sill + (h.spring - h.sill) * t + 0.02);
    if (!shutters) return;
    slab(out, 'stone', F, h.a - 0.12, h.b + 0.12, h.sill - 0.12, h.sill, 0, 0.1, COPING2, { bottom: true });
    for (const [u, k] of [[h.a, -1], [h.b, 1]]) {
      const w = (h.b - h.a) / 2;
      shutter(out, (t, y, n) => F.P(u + k * (0.45 * w * t + n * 0.8), y, 0.02 + 0.8 * w * t - n * 0.45), h.sill, h.spring, detail);
    }
  };
  if (home) {
    casement(W, onWest[0], false);
    casement(W, onWest[1], true);
    slab(out, 'stone', W, -11.6, -10.6, 2.18, 2.3, -0.1, 0.06, COPING2, { bottom: true });
  } else {
    casement(S, onSouth[0], true);
    casement(W, onWest[1], true);
    const g = onWest[0];
    slab(out, 'stone', W, g.a - 0.15, g.b + 0.15, g.sill - 0.16, g.sill, 0, 0.08, COPING2, { bottom: true });
    slab(out, 'stone', W, g.a - 0.1, g.b + 0.1, g.spring, g.spring + 0.14, 0, 0.05, COPING2, { bottom: true });
    if (detail === 3) for (const i of range(6)) slab(out, 'paint', W, g.a + 0.1 + i * 0.14 - 0.015, g.a + 0.1 + i * 0.14 + 0.015, g.sill, g.spring, -0.2, -0.17, TEAL2);
  }
  // The rain pipe beside the corner.
  const c = f.xz(-0.1, -1.3);
  lathe(out, 'paint', c, [[-1.5, 0.07, 0.07], [8.9, 0.07, 0.07]], detail === 3 ? 6 : 4, PIPE, { capTop: false });
  if (detail === 3) for (const y of [1.2, 3.8, 6.4]) lathe(out, 'paint', c, [[y, 0.1, 0.1], [y + 0.14, 0.1, 0.1]], 6, PIPE, { capBottom: true });
}
/** A louvred leaf; P(t, y, n): t from the hinge 0 to its edge 1, n through it. */
function shutter(out, P, y0, y1, detail, color = TEAL2) {
  const w = 0.03;
  const face = (t0, t1, a, b, n, c, flip) => {
    const v = [P(t0, a, n), P(t1, a, n), P(t1, b, n), P(t0, b, n)];
    quad4(out, 'paint', ...(flip ? [v[1], v[0], v[3], v[2]] : v), c);
  };
  face(0, 1, y0, y1, w, color, false);
  face(0, 1, y0, y1, -w, color, true);
  quad4(out, 'paint', P(1, y0, w), P(1, y0, -w), P(1, y1, -w), P(1, y1, w), color);
  quad4(out, 'paint', P(0, y1, w), P(1, y1, w), P(1, y1, -w), P(0, y1, -w), color);
  if (detail < 3) return;
  const n = Math.max(4, Math.round((y1 - y0) / 0.16));
  for (const i of range(n)) {
    const y = y0 + 0.08 + ((i + 0.3) * (y1 - y0 - 0.16)) / n;
    for (const s of [1, -1]) face(0.12, 0.88, y, y + 0.045, s * (w + 0.012), TEAL, s < 0);
  }
}
function roofDeck(out, detail) {
  quad(out, 'brick', HOME, [0.4, DECK, -0.4], [SIDE - 0.4, DECK, -0.4], [SIDE - 0.4, DECK, 0.4 - SIDE], [0.4, DECK, 0.4 - SIDE], PAVE);
  // The flagpole behind the lookout, and the hatch over the stairs.
  const c = HOME.xz(0.95, -0.95);
  lathe(out, 'paint', c, [[12, 0.17, 0.17], [21.3, 0.09, 0.09]], pick(detail, 3, 3, 5, 8), WHITE, { capTop: true });
  if (detail === 0) return;
  box(out, 'paint', HOME, [2.9, DECK, -4.3], [5, 10.75, -2.5], TIMBER);
  if (detail > 1) {
    box(out, 'paint', HOME, [2.75, 10.72, -4.45], [5.15, 10.86, -2.35], TEAL2, { bottom: true });
    slab(out, 'glass', south(HOME, -2.5), 3.15, 4.75, 10.3, 10.62, 0, 0.03, PANE, { sides: false });
    slab(out, 'glass', west(HOME, -2.9), -4.1, -2.7, 10.3, 10.62, 0, 0.03, PANE, { sides: false });
  }
  if (detail < 2) return;
  lathe(out, 'paint', c, [[21.3, 0, 0], [21.44, 0.17, 0.17], [21.58, 0, 0]], detail === 3 ? 8 : 5, rgb('c9a44a'));
  lathe(out, 'paint', HOME.xz(0.3, -1.6), [[12, 0.03, 0.03], [13.7, 0.03, 0.03]], 3, IRON, { capTop: true });
}

// ---------------------------------------------------------------------------------- the terrace and its porch

const FRONT = 2.8,
  END = 16.6,
  FLOOR = 2.75,
  TOP = 3.15;
const ARCHES = [
  { a: 1.71, b: 3.56, sill: 0.25, spring: 2.05, crown: 2.33, depth: 0.12, kind: 'blind' },
  { a: 5.04, b: 6.85, sill: 1, spring: 2.07, crown: 2.37, depth: 0.22, kind: 'louvre' },
  { a: 8.28, b: 9.9, sill: 0.1, spring: 2.1, crown: 2.4, depth: 0.55, kind: 'door' },
  { a: 11.37, b: 12.95, sill: 1.15, spring: 2.12, crown: 2.42, depth: 0.22, kind: 'window' },
  { a: 14.47, b: 16.03, sill: 0.25, spring: 2.15, crown: 2.42, depth: 0.12, kind: 'blind' },
];
/** A stepped merlon: a core under a coping, a lower shoulder on the sides asked for. */
function merlon(out, core0, core1, left, right, detail, f = HOME, b0 = FRONT - 0.45, b1 = FRONT) {
  box(out, 'brick', f, [core0, TOP - 0.05, b0], [core1, 4.05, b1], BRICK);
  box(out, 'stone', f, [core0 - 0.14, 4.05, b0 - 0.1], [core1 + 0.14, 4.2, b1 + 0.14], COPING, { bottom: detail > 1 });
  for (const [on, u0, u1, s] of [[left, core0 - 0.34, core0, -1], [right, core1, core1 + 0.34, 1]]) {
    if (!on) continue;
    box(out, 'brick', f, [u0, TOP - 0.05, b0], [u1, 3.68, b1], BRICK);
    if (detail > 0) box(out, 'stone', f, [u0 - (s < 0 ? 0.13 : 0), 3.68, b0 - 0.1], [u1 + (s > 0 ? 0.13 : 0), 3.82, b1 + 0.13], COPING, { bottom: detail > 1 });
  }
}
function terrace(out, detail) {
  const F = south(HOME, FRONT);
  const fill = { blind: ['brick', BRICK], louvre: ['paint', TEAL], door: ['paint', TEAL2], window: ['paint', TEAL] };
  const holes = detail === 0 ? [] : ARCHES.map((h) => ({ ...h, ring: true, slot: fill[h.kind][0], back: fill[h.kind][1] }));
  pierced(out, 'brick', F, 0.2, END, detail > 1 ? 0.25 : FOOT, TOP, holes, BRICK, detail);
  if (detail > 1) box(out, 'stone', HOME, [0.1, FOOT, FRONT - 0.5], [END + 0.1, 0.25, FRONT + 0.08], COPING2);
  // The ends: the pier beside the stairs with its lintel, and the return in the east.
  quad(out, 'brick', HOME, [0.2, FOOT, 1.95], [0.2, FOOT, FRONT], [0.2, TOP, FRONT], [0.2, TOP, 1.95], BRICK);
  quad(out, 'brick', HOME, [END, FOOT, FRONT], [END, FOOT, -0.4], [END, TOP, -0.4], [END, TOP, FRONT], BRICK);
  quad(out, 'brick', HOME, [END, FOOT, -0.4], [SIDE, FOOT, -0.4], [SIDE, TOP, -0.4], [END, TOP, -0.4], BRICK);
  // The wall towards the stairs and the floor.
  const x3 = 3.95;
  quad(out, 'brick', HOME, [x3, -0.5, 1.95], [0.2, -0.5, 1.95], [0.2, TOP, 1.95], [x3, TOP, 1.95], BRICK);
  quad(out, 'brick', HOME, [0.2, TOP, FRONT], [END, TOP, FRONT], [END, TOP, FRONT - 0.45], [0.2, TOP, FRONT - 0.45], BRICK);
  quad(out, 'brick', HOME, [END, FLOOR, FRONT - 0.45], [x3, FLOOR, FRONT - 0.45], [x3, TOP, FRONT - 0.45], [END, TOP, FRONT - 0.45], BRICK);
  quad(out, 'brick', HOME, [x3, FLOOR, 1.95], [END, FLOOR, 1.95], [END, FLOOR, 0], [x3, FLOOR, 0], PAVE);
  quad(out, 'brick', HOME, [0.2, FLOOR, FRONT - 0.45], [END, FLOOR, FRONT - 0.45], [END, FLOOR, 1.95], [0.2, FLOOR, 1.95], PAVE);
  // The stairs, up between the fort and the pier.
  const n = pick(detail, 1, 1, 9, 17),
    x0 = 0.2;
  if (detail < 2) quad(out, 'stone', HOME, [x0, 0, 1.95], [x3, FLOOR, 1.95], [x3, FLOOR, 0], [x0, 0, 0], STEP);
  else
    for (const i of range(n)) {
      const [a, b] = [x0 + ((x3 - x0) * i) / n, x0 + ((x3 - x0) * (i + 1)) / n],
        [y, yy] = [(FLOOR * i) / n, (FLOOR * (i + 1)) / n];
      quad(out, 'stone', HOME, [a, i ? y : -0.2, 0], [a, i ? y : -0.2, 1.95], [a, yy, 1.95], [a, yy, 0], STEP);
      quad(out, 'stone', HOME, [a, yy, 1.95], [b, yy, 1.95], [b, yy, 0], [a, yy, 0], STEP);
    }
  // The parapet.
  for (const [c0, c1, l, r] of [[3.42, 4.68, 1, 1], [6.6, 7.95, 1, 1], [10.15, 11.4, 1, 1], [13.05, 14.05, 1, 1], [15.4, END, 1, 0]]) merlon(out, c0, c1, l, r, detail);
  box(out, 'brick', HOME, [0.2, TOP - 0.05, 1.3], [1.3, 4.05, FRONT], BRICK, { bottom: detail > 1 });
  box(out, 'stone', HOME, [0.06, 4.05, 1.18], [1.44, 4.2, FRONT + 0.14], COPING, { bottom: detail > 1 });
  box(out, 'brick', HOME, [1.3, TOP - 0.05, FRONT - 0.45], [1.64, 3.68, FRONT], BRICK);
  if (detail > 0) {
    box(out, 'stone', HOME, [1.3, 3.68, FRONT - 0.55], [1.77, 3.82, FRONT + 0.13], COPING, { bottom: detail > 1 });
    for (const [a, b] of [[1.6, 3.05], [5.05, 6.25], [8.3, 9.8], [11.75, 12.7], [14.4, 15.05]]) box(out, 'stone', HOME, [a - 0.1, TOP, FRONT - 0.55], [b + 0.1, TOP + 0.15, FRONT + 0.14], COPING, { bottom: detail > 1 });
    // Over the opening of the stairs: a lintel on corbels and three steps of brick.
    box(out, 'stone', HOME, [0.2, 2.55, 0], [0.7, 2.85, 2.3], COPING, { bottom: true });
    box(out, 'stone', HOME, [0.18, 2.25, 0], [0.7, 2.56, 0.35], COPING, { bottom: true });
    box(out, 'brick', HOME, [0.22, 2.85, 0], [0.65, 3, 1.95], BRICK);
    box(out, 'stone', HOME, [0.1, 3, 0.4], [0.75, 3.13, 1.42], COPING, { bottom: true });
    box(out, 'brick', HOME, [0.22, 2.95, 0], [0.65, 3.45, 0.8], BRICK);
    box(out, 'stone', HOME, [0.1, 3.45, 0.05], [0.75, 3.58, 0.95], COPING, { bottom: true });
    box(out, 'brick', HOME, [0.22, 3.5, 0], [0.65, 3.8, 0.5], BRICK);
    box(out, 'stone', HOME, [0.1, 3.8, 0], [0.75, 3.94, 0.65], COPING, { bottom: true });
    box(out, 'brick', HOME, [0.22, 2.95, 1.15], [0.65, 3.58, 1.35], BRICK);
    box(out, 'stone', HOME, [0.1, 3.58, 1], [0.75, 3.71, 1.5], COPING, { bottom: true });
  }
  if (detail > 1) for (const h of ARCHES) fillArch(out, F, h, detail);
  porch(out, detail);
}
/** What stands in the arches: loopholes, louvres, doors and windows. */
function fillArch(out, F, h, detail) {
  const m = (h.a + h.b) / 2,
    d = -h.depth;
  if (h.kind === 'blind') {
    slab(out, 'glass', F, m - 0.13, m + 0.13, 1.72, 2.12, d, d + 0.015, DARK, { sides: false });
    slab(out, 'stone', F, m - 0.27, m + 0.27, 1.6, 1.72, d, d + 0.14, COPING, { bottom: true });
    return;
  }
  const bar = (a, b, y0, y1, k = 0.06, c = TEAL2) => slab(out, 'paint', F, a, b, y0, y1, d, d + k, c, { bottom: true });
  bar(h.a, h.a + 0.08, h.sill, h.spring);
  bar(h.b - 0.08, h.b, h.sill, h.spring);
  bar(h.a, h.b, h.sill, h.sill + 0.08);
  if (h.kind === 'louvre') {
    const n = detail === 3 ? 14 : 6;
    bar(h.a, h.b, h.spring - 0.04, h.spring + 0.04);
    for (const i of range(n)) bar(h.a + 0.08, h.b - 0.08, h.sill + 0.12 + ((h.spring - h.sill - 0.2) * i) / n, h.sill + 0.12 + ((h.spring - h.sill - 0.2) * (i + 0.45)) / n, 0.04, TEAL2);
  } else {
    bar(m - 0.05, m + 0.05, h.sill, h.crown);
    const q = (h.b - h.a) / 4;
    for (const u of [h.a + q, h.b - q]) bar(u - 0.03, u + 0.03, h.sill, h.spring);
    if (detail === 3) for (const t of h.kind === 'door' ? [0.33, 0.66, 0.98] : [0.5, 0.98]) bar(h.a, h.b, h.sill + (h.spring - h.sill) * t - 0.03, h.sill + (h.spring - h.sill) * t + 0.03);
  }
  if (h.kind !== 'door') slab(out, 'stone', F, h.a - 0.05, h.b + 0.05, h.sill - 0.1, h.sill, -0.05, 0.06, COPING2, { bottom: true });
}
/** The porch on the terrace: brick walls, wide openings with shutters, a tiled lean-to roof. */
function porch(out, detail) {
  const [x0, x1] = [6.9, 13.75],
    z = FRONT - 0.12,
    head = 5.6;
  const roof = (b) => 6.72 - (0.82 * b) / 3.35;
  const F = south(HOME, z);
  const wins = [[8.15, 10.65], [11.15, 13.35]].map(([a, b]) => ({ a, b, sill: 4.2, spring: head - 0.02, depth: 0.3, back: DARK }));
  pierced(out, 'brick', F, x0, x1, FLOOR, head, detail > 0 ? wins : [], BRICK, detail);
  // Its ends, up to the roof.
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const v = [[x, FLOOR, 0], [x, FLOOR, z], [x, roof(z) - 0.12, z], [x, roof(0) - 0.12, 0]];
    quad(out, 'brick', HOME, ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), BRICK);
  }
  if (detail > 1) {
    // The door in the west end, the corner pier with its stone head, the beam over the openings.
    box(out, 'paint', HOME, [x0 - 0.04, FLOOR, 1.15], [x0, 4.85, 1.95], TEAL2);
    box(out, 'glass', HOME, [x0 - 0.06, FLOOR + 0.9, 1.27], [x0 - 0.03, 4.7, 1.83], PANE);
    box(out, 'brick', HOME, [x0 - 0.1, FLOOR, z - 0.55], [x0 + 0.75, 5.32, z + 0.1], BRICK);
    box(out, 'stone', HOME, [x0 - 0.13, 5.32, z - 0.58], [x0 + 0.78, 5.62, z + 0.13], SAND, { bottom: true });
    box(out, 'paint', HOME, [x0 - 0.75, 5.62, z - 0.12], [x1 + 0.1, 5.8, z + 0.12], TIMBER, { bottom: true });
    leaf(out, 'paint', HOME, [6.1, 0.05], [6.1, 0.2], 4.4, 6.5, 0.15, TIMBER);
  }
  // The roof: tiles between white verges, dark boards along the eave.
  const e = 3.35,
    [r0, r1] = [6, 14];
  const T = (a, b, dy = 0) => [a, roof(b) + dy, b];
  quad(out, 'tile', HOME, T(r0, e), T(r1, e), T(r1, 0), T(r0, 0), TILE);
  quad(out, 'paint', HOME, T(r0, 0, -0.2), T(r1, 0, -0.2), T(r1, e, -0.2), T(r0, e, -0.2), TIMBER);
  quad(out, 'paint', HOME, T(r0, e, -0.24), T(r1, e, -0.24), T(r1, e), T(r0, e), TIMBER);
  for (const [a, s] of [[r0, -1], [r1, 1]]) {
    const v = [T(a, 0, -0.24), T(a, e, -0.24), T(a, e), T(a, 0)];
    quad(out, 'paint', HOME, ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), TIMBER);
  }
  if (detail < 2) return;
  for (const a of [r0, r1 - 0.4]) {
    quad(out, 'plaster', HOME, T(a, e, 0.07), T(a + 0.4, e, 0.07), T(a + 0.4, 0, 0.07), T(a, 0, 0.07), WHITE);
    for (const [x, s] of [[a, -1], [a + 0.4, 1]]) {
      const v = [T(x, 0, -0.02), T(x, e, -0.02), T(x, e, 0.07), T(x, 0, 0.07)];
      quad(out, 'plaster', HOME, ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), WHITE);
    }
    quad(out, 'plaster', HOME, T(a, e, -0.02), T(a + 0.4, e, -0.02), T(a + 0.4, e, 0.07), T(a, e, 0.07), WHITE);
  }
  if (detail === 3) {
    const n = 24;
    for (const i of range(n)) {
      const a = r0 + 0.55 + (i * (r1 - r0 - 1.1)) / (n - 1);
      quad(out, 'tile', HOME, T(a - 0.09, e), T(a, e, 0.1), T(a, 0, 0.1), T(a - 0.09, 0), RIB);
      quad(out, 'tile', HOME, T(a, e, 0.1), T(a + 0.09, e), T(a + 0.09, 0), T(a, 0, 0.1), RIB);
      quad(out, 'tile', HOME, T(a - 0.09, e), T(a + 0.09, e), T(a + 0.045, e, 0.07), T(a - 0.045, e, 0.07), WHITE);
    }
  }
  if (detail === 3)
    for (const i of range(12)) {
      const a = r0 + 0.5 + (i * (r1 - r0 - 1)) / 11;
      const R = (da, dy, b) => [a + da, roof(b) + dy, b];
      quad(out, 'paint', HOME, R(-0.05, -0.32, e - 0.1), R(0.05, -0.32, e - 0.1), R(0.05, -0.2, e - 0.1), R(-0.05, -0.2, e - 0.1), TEAL2);
      for (const [da, k] of [[-0.05, -1], [0.05, 1]]) {
        const v = [R(da, -0.32, 0), R(da, -0.32, e - 0.1), R(da, -0.2, e - 0.1), R(da, -0.2, 0)];
        quad(out, 'paint', HOME, ...(k < 0 ? v : [v[1], v[0], v[3], v[2]]), TEAL2);
      }
      quad(out, 'paint', HOME, R(-0.05, -0.32, 0), R(0.05, -0.32, 0), R(0.05, -0.32, e - 0.1), R(-0.05, -0.32, e - 0.1), TEAL2);
    }
  // Shutters standing open, a pair to an opening.
  for (const { a, b, sill, spring } of wins) {
    const w = 0.85;
    shutter(out, (t, y, n) => HOME.p(a + 0.05 + 0.3 * t * w - n, y, z + 0.03 + 0.95 * t * w), sill + 0.03, spring - 0.03, detail);
    shutter(out, (t, y, n) => HOME.p(b - 0.05 - 0.62 * t * w + n, y, z + 0.03 + 0.78 * t * w), sill + 0.03, spring - 0.03, detail);
    const m = (a + b) / 2;
    if (detail === 3) slab(out, 'paint', F, m - 0.05, m + 0.05, sill, spring, -0.2, -0.1, TEAL2);
  }
}
/** The line of a former gable over the terrace, the stone brackets under it, and the cannons on the lawn. */
function trimmings(out, detail) {
  if (detail < 1) return;
  const S = south(HOME);
  const line = [[0, 6.09], [2.94, 6.93], [6.05, 6.72]];
  for (const i of [0, 1]) {
    const [p, q] = [line[i], line[i + 1]];
    const P = (v, y, d) => S.P(v[0], v[1] + y, d);
    quad4(out, 'plaster', P(p, -0.2, 0.12), P(q, -0.2, 0.12), P(q, 0, 0.12), P(p, 0, 0.12), RED);
    quad4(out, 'plaster', P(p, 0, 0.12), P(q, 0, 0.12), P(q, 0.05, 0), P(p, 0.05, 0), RED);
    quad4(out, 'plaster', P(p, -0.2, 0), P(q, -0.2, 0), P(q, -0.2, 0.12), P(p, -0.2, 0.12), RED2);
  }
  if (detail < 2) return;
  for (const u of [0.35, 2.85, 3.57]) {
    slab(out, 'stone', S, u - 0.15, u + 0.15, 5.1, 5.32, 0, 0.42, SAND, { bottom: true });
    slab(out, 'stone', S, u - 0.13, u + 0.13, 4.94, 5.1, 0, 0.27, SAND, { bottom: true });
  }
  for (const x of [2.6, 6, 11.6, 15.2]) {
    box(out, 'stone', HOME, [x - 0.22, -0.4, 3.05], [x + 0.22, 0.3, 3.35], COPING2);
    box(out, 'stone', HOME, [x - 0.22, -0.4, 3.75], [x + 0.22, 0.34, 4], COPING2);
    const n = detail === 3 ? 10 : 6;
    const rings = [[2.88, 0.08], [2.95, 0.2], [3.6, 0.17], [4.55, 0.12], [4.62, 0.15], [4.7, 0.13]];
    const P = ([b, r], i) => HOME.p(x + r * Math.cos((i * 2 * Math.PI) / n), 0.5 + (b - 2.9) * 0.03 + r * Math.sin((i * 2 * Math.PI) / n), b);
    for (const j of range(rings.length - 1)) for (const i of range(n)) quad4(out, 'paint', P(rings[j + 1], i), P(rings[j + 1], i + 1), P(rings[j], i + 1), P(rings[j], i), IRON);
    const end = rings[rings.length - 1];
    for (const i of range(n)) if (i % 2 === 0) quad4(out, 'paint', HOME.p(x, 0.55, 4.7), P(end, i), P(end, i + 1), P(end, i + 2), DARK);
  }
}

// ---------------------------------------------------------------------------------- the yard and the way up

const YARD = -2.2;
function yard(out, detail) {
  const [xw, zn] = [-10.7, -16.1],
    T = 0.5,
    top = 0.85;
  // The walls round it, the one to the south in three kinds of stone with a gate.
  const S = south(HOME);
  const gate = { a: -9.7, b: -8.55, sill: YARD, spring: -0.45, depth: 0.3, back: DARK, reveal: OLD };
  pierced(out, 'stone', S, xw, -7.3, -6, top, detail > 0 ? [gate] : [], OLD, detail);
  pierced(out, 'stone', S, -7.3, -1.7, -6, top, [], detail > 0 ? SAND : OLD, detail);
  pierced(out, 'stone', S, -1.7, 0, -6, top - 0.08, [], OLD, detail);
  quad(out, 'stone', HOME, [0, YARD, -T], [xw, YARD, -T], [xw, top, -T], [0, top, -T], OLD);
  quad(out, 'stone', HOME, [xw, top, 0], [0, top, 0], [0, top, -T], [xw, top, -T], COPING2);
  box(out, 'stone', HOME, [xw, -6, zn], [xw + T, top, -T], OLD);
  box(out, 'stone', HOME, [xw + T, -6, zn], [0, top, zn + T], OLD);
  quad(out, 'brick', HOME, [xw + T, YARD, -T], [0, YARD, -T], [0, YARD, zn + T], [xw + T, YARD, zn + T], PAVE);
  if (detail > 1) {
    box(out, 'stone', HOME, [-7.35, top, -T - 0.05], [-1.7, top + 0.12, 0.1], COPING2, { bottom: true });
    slab(out, 'stone', S, -9.95, -8.3, -0.45, -0.2, 0, 0.08, COPING, { bottom: true });
    slab(out, 'paint', S, -9.6, -9.05, YARD, -0.5, -0.3, -0.24, TEAL2);
  }
  // The rooms across the middle and the small one behind the gate, under lean-to roofs.
  for (const [a0, a1, b0, b1, doors] of [[xw + T, 0, -9.1, -5.2, 1], [-7.2, -2.4, -2.7, -T, 0]]) {
    box(out, 'stone', HOME, [a0, YARD - 0.1, b0], [a1, doors ? 0.35 : 0.1, b1], SAND, { top: false });
    const [front, back] = doors ? [b1 + 0.35, b0 - 0.1] : [b0 - 0.3, b1];
    const [yf, yb] = doors ? [0.25, 0.95] : [0.05, 0.6],
      lo = Math.min(front, back),
      hi = Math.max(front, back),
      y = (b) => yf + ((yb - yf) * (b - front)) / (back - front);
    const q = (d, slot, c) => quad(out, slot, HOME, [a0, y(hi) + d, hi], [a1, y(hi) + d, hi], [a1, y(lo) + d, lo], [a0, y(lo) + d, lo], c);
    q(0.12, 'tile', TILE);
    for (const [b, s] of [[lo, -1], [hi, 1]]) {
      const v = [[a0, b === back ? 0 : y(b), b], [a1, b === back ? 0 : y(b), b], [a1, y(b) + 0.12, b], [a0, y(b) + 0.12, b]];
      quad(out, 'paint', HOME, ...(s > 0 ? v : [v[1], v[0], v[3], v[2]]), TIMBER);
    }
    for (const [a, s] of [[a0, -1], [a1, 1]]) {
      const v = [[a, -0.1, lo], [a, -0.1, hi], [a, y(hi) + 0.12, hi], [a, y(lo) + 0.12, lo]];
      quad(out, 'stone', HOME, ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), SAND);
    }
    if (detail === 3)
      for (const i of range(Math.round((a1 - a0) / 0.36))) {
        const a = a0 + 0.18 + i * 0.36;
        const R = (dx, dy, b) => [a + dx, y(b) + 0.12 + dy, b];
        quad(out, 'tile', HOME, R(-0.09, 0, hi), R(0, 0.09, hi), R(0, 0.09, lo), R(-0.09, 0, lo), RIB);
        quad(out, 'tile', HOME, R(0, 0.09, hi), R(0.09, 0, hi), R(0.09, 0, lo), R(0, 0.09, lo), RIB);
      }
    if (!doors || detail < 2) continue;
    const F = south(HOME, b1);
    for (const u of [-9, -5.9, -3.9]) {
      slab(out, 'paint', F, u - 0.5, u + 0.5, YARD, -0.15, 0, 0.05, TEAL2);
      if (detail === 3) for (const [y0, y1] of [[YARD + 0.15, -1.25], [-1.1, -0.3]]) for (const s of [-1, 1]) slab(out, 'paint', F, u + s * 0.23 - 0.17, u + s * 0.23 + 0.17, y0, y1, 0.05, 0.075, TEAL);
    }
    slab(out, 'glass', F, -2.5, -1.7, -1.2, -0.2, 0, 0.03, PANE);
    if (detail === 3) for (const [a, b, c, d] of [[-2.5, -1.7, -0.74, -0.68], [-2.13, -2.07, -1.2, -0.2]]) slab(out, 'paint', F, a, b, c, d, 0.03, 0.05, TIMBER);
  }
}
/** The lower flight beside the yard wall, its landing, and the rubble wall that holds the lawn. */
function approach(out, detail) {
  const [x0, x1, y0] = [-6.6, -3, YARD + 0.1],
    y1 = -0.12,
    w = 2;
  box(out, 'stone', HOME, [x1, FOOT, 0], [0.25, y1, w + 0.4], RUBBLE, { topColor: STEP });
  const n = pick(detail, 1, 1, 6, 11);
  if (detail < 2) quad(out, 'stone', HOME, [x0, y0, w], [x1, y1, w], [x1, y1, 0], [x0, y0, 0], STEP);
  else
    for (const i of range(n)) {
      const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n],
        [y, yy] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
      quad(out, 'stone', HOME, [a, y, 0], [a, y, w], [a, yy, w], [a, yy, 0], STEP);
      quad(out, 'stone', HOME, [a, yy, w], [b, yy, w], [b, yy, 0], [a, yy, 0], STEP);
    }
  // The sloping flank, and the path at the foot.
  const c = [[x0 - 0.35, y0 + 0.35], [x1, y1 + 0.32]];
  for (const [b, s] of [[w, -1], [w + 0.4, 1]]) {
    const v = [[c[0][0], -6, b], [c[1][0], -6, b], [c[1][0], c[1][1], b], [c[0][0], c[0][1], b]];
    quad(out, 'stone', HOME, ...(s > 0 ? v : [v[1], v[0], v[3], v[2]]), RUBBLE);
  }
  quad(out, 'stone', HOME, [c[0][0], c[0][1], w + 0.4], [c[1][0], c[1][1], w + 0.4], [c[1][0], c[1][1], w], [c[0][0], c[0][1], w], COPING2);
  quad(out, 'stone', HOME, [c[0][0], -6, w], [c[0][0], -6, w + 0.4], [c[0][0], c[0][1], w + 0.4], [c[0][0], c[0][1], w], RUBBLE);
  quad(out, 'stone', HOME, [c[1][0], y1, w + 0.4], [c[1][0], y1, w], [c[1][0], c[1][1], w], [c[1][0], c[1][1], w + 0.4], COPING2);
  box(out, 'stone', HOME, [-10.7, -6, 0], [x0, y0, w + 0.4], COPING);
  const line = [[x1, w + 0.2], [0.6, w + 0.75], [2.2, 4.3], [8, 4.95], [END + 0.4, 5.05]];
  const lawn = [[0.25, FRONT], [0.25, w + 0.7], ...line.slice(1), [END + 0.4, FRONT]].map(([a, b]) => HOME.xz(a, b));
  extrude(out, 'stone', outwardRing(lawn), FOOT, 0.05, RUBBLE, { topColor: GRASS });
  // From the landing to the lawn: the wall under the parapet, and the paving up to it.
  for (const [ring, y] of [[[[x1, 2.3], [x1, 2.4], [0.9, 3.02], [0.9, 2.3]], -0.24], [[[x1, 2.3], [x1, 2.36], [0.3, 2.7], [0.3, 2.3]], y1 - 0.01]])
    extrude(out, 'stone', outwardRing(ring.map(([a, b]) => HOME.xz(a, b))), y < -0.2 ? FOOT : -0.3, y, RUBBLE, { topColor: STEP });
  if (detail === 0) return;
  for (let i = 0; i + 1 < line.length; i++) leaf(out, 'stone', HOME, line[i], line[i + 1], -0.25, 0.12, 0.42, COPING);
}

function build(out, detail) {
  half(out, HOME, true, detail);
  half(out, FAR, false, detail);
  roofDeck(out, detail);
  terrace(out, detail);
  trimmings(out, detail);
  yard(out, detail);
  approach(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['stone', 'plaster', 'brick', 'glass', 'tile', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
