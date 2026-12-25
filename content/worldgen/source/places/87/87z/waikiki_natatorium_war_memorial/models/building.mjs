/**
 * Waikiki Natatorium War Memorial, 1927 (Lewis Hobart): a salt-water pool built out into the sea, closed on
 * the land side by a triumphal arch with eagles between two long concrete bleachers. The land front of the
 * bleachers is an arcade between piers with urns.
 *
 * Frame (footprint.json): origin under the arch on the land wall, +Z inland to the road, +X north along the
 * shore; Y = 0 is the ground at the gate. Bleachers, pool and deck follow the mapped plan. Heights and the
 * parts of the arch are scaled from photographs of both fronts by the mapped length of the bleachers.
 * The water of the pool and of the sea belongs to the map; deck and pool walls go down below it.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  cast: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  seats: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  iron: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const CREAM = rgb('dccfbe'),
  PALE = rgb('e2d6c5'),
  SHADE = rgb('c3b5a5'),
  PINK = rgb('c3a396'),
  ROSE = rgb('b98d7e'),
  SEAT = rgb('e4cdbf'),
  RISER = rgb('cfb2a4'),
  DECK = rgb('b5a48b'),
  STONE = rgb('9b8c78'),
  WET = rgb('5d564b'),
  GREEN = rgb('4a6f64'),
  DARK = rgb('2b2f2e'),
  IRON = rgb('2e3a36'),
  LAMP = rgb('f0e6c0'),
  BRONZE = rgb('6d4b36'),
  LETTER = rgb('5c6257');

const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, options = { bottom: false }) =>
  abox(out, slot, [Math.min(x0, x1), y0, z0], [Math.max(x0, x1), y1, z1], color, options);

const LAND = facade([0, 0], [1, 0]); // u = x, out = +Z
const POOL = facade([0, 0], [-1, 0]); // u = -x, out = -Z
const LEVEL = 0.25; // deck above the ground at the gate
const FOOT = -3;

/** A thick wall pierced by round arches: front at d, back at d - thick. */
function arcade(out, F, { u0, u1, y0, y1, arches, thick, steps, d = 0, color = CREAM, reveal = SHADE }) {
  let at = u0;
  const back = d - thick;
  for (const [c, r, spring] of arches) {
    if (c - r - at > 0.01) fbox(out, 'stucco', F, at, c - r, y0, y1, back, d, color);
    const pts = roundArch(r, steps);
    for (let i = 0; i < steps; i++) {
      const [a, ha] = pts[i],
        [b, hb] = pts[i + 1],
        P = (u, y, e) => F.P(c + u, y, e);
      quad4(out, 'stucco', P(a, spring + ha, d), P(b, spring + hb, d), P(b, y1, d), P(a, y1, d), color);
      quad4(out, 'stucco', P(b, spring + hb, back), P(a, spring + ha, back), P(a, y1, back), P(b, y1, back), color);
      quad4(out, 'stucco', P(b, spring + hb, d), P(a, spring + ha, d), P(a, spring + ha, back), P(b, spring + hb, back), reveal);
    }
    quad4(out, 'stucco', F.P(c - r, y1, d), F.P(c + r, y1, d), F.P(c + r, y1, back), F.P(c - r, y1, back), color);
    at = c + r;
  }
  if (u1 - at > 0.01) fbox(out, 'stucco', F, at, u1, y0, y1, back, d, color);
}
/** A flat disc or ring on a face. */
function disc(out, slot, F, u, y, r, d, color, n) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(F.P(u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), d));
  fan(out, slot, pts, color);
}
/** A band along points on a face, w wide to the left of the path. */
function band(out, slot, F, points, w, d, color) {
  const n = points.length,
    off = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
    });
  for (let i = 0; i + 1 < n; i++) quad4(out, slot, F.P(...points[i], d), F.P(...points[i + 1], d), F.P(...off[i + 1], d), F.P(...off[i], d), color);
}
/** Spiral of a volute. */
function volute(out, F, u, y, r, d, turn, detail, color = SHADE) {
  if (detail < 2) return;
  disc(out, 'cast', F, u, y, r, d, PALE, pick(detail, 6, 6, 8, 14));
  if (detail < 3) return;
  const pts = [];
  for (let i = 0; i <= 13; i++) {
    const a = 0.5 * Math.PI + turn * i * 0.62,
      k = r * (0.92 - i * 0.055);
    pts.push([u + k * Math.cos(a), y + k * Math.sin(a)]);
  }
  band(out, 'cast', F, turn > 0 ? pts : pts.reverse(), r * 0.13, d + 0.012, color);
}
/** An urn on its foot, base at y. */
function urn(out, x, z, y, detail) {
  const n = pick(detail, 4, 6, 10, 20),
    rings = [[0, 0.3], [0.12, 0.3], [0.2, 0.13], [0.32, 0.12], [0.44, 0.22], [0.75, 0.36], [1.1, 0.4], [1.16, 0.44], [1.23, 0.42], [1.4, 0.2], [1.5, 0.04]],
    use = detail === 0 ? [rings[0], rings[3], rings[6], rings[10]] : detail === 1 ? [0, 3, 5, 7, 10].map((i) => rings[i]) : rings;
  lathe(out, 'cast', [x, z], use.map(([h, r]) => [y + h, r, r]), n, PALE);
  if (detail === 3) for (const s of [-1, 1]) {
    // Handles beside the rim.
    const F = facade([x, z], [1, 0]),
      ring = [];
    for (let i = 0; i <= 6; i++) ring.push([s * (0.42 + 0.14 * Math.sin((i * Math.PI) / 6)), y + 0.88 + 0.28 * (i / 6)]);
    for (let i = 0; i < 6; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      for (const k of [-0.05, 0.05]) band(out, 'cast', { P: (u, h, d) => F.P(u, h, d * Math.sign(k)) }, k > 0 ? [a, b] : [b, a], 0.05, 0.05, SHADE);
    }
  }
}
/** Square pier of the land front with its cap and urn; x0 < x1, seen from both sides. */
function urnPier(out, x0, x1, detail, { front = 0.18, back = -1, top = 6.98 } = {}) {
  const m = (x0 + x1) / 2;
  box(out, 'stucco', x0, x1, back, front, FOOT, top - 0.12, CREAM);
  if (detail === 0) return urn(out, m, (front + back) / 2, top - 0.12, 0);
  box(out, 'stucco', x0 - 0.04, x1 + 0.04, back - 0.04, front + 0.04, FOOT, 0.7, PINK);
  box(out, 'cast', x0 - 0.05, x1 + 0.05, back - 0.05, front + 0.05, top - 0.42, top - 0.12, PINK, { bottom: true });
  box(out, 'cast', x0 - 0.14, x1 + 0.14, back - 0.14, front + 0.14, top - 0.12, top, PALE, { bottom: true });
  const c = (front + back) / 2;
  if (detail > 1) box(out, 'cast', m - 0.42, m + 0.42, c - 0.42, c + 0.42, top, top + 0.12, PALE);
  urn(out, m, c, top + (detail > 1 ? 0.12 : 0), detail);
}
/** Globe lamp on an iron bracket. */
function lamp(out, F, u, y, d, detail) {
  if (detail < 1) return;
  const [x, , z] = F.P(u, 0, d + 0.34),
    n = pick(detail, 4, 4, 8, 14),
    r = 0.23,
    levels = pick(detail, 2, 2, 4, 7),
    rings = [];
  for (let i = 0; i <= levels; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / levels,
      k = Math.max(0.01, r * Math.cos(a));
    rings.push([y + r * Math.sin(a), k, k]);
  }
  lathe(out, 'cast', [x, z], rings, n, LAMP);
  if (detail < 2) return;
  fbox(out, 'iron', F, u - 0.1, u + 0.1, y - 0.42, y - 0.18, d + 0.22, d + 0.46, DARK, { bottom: true });
  fbox(out, 'iron', F, u - 0.08, u + 0.08, y - 0.62, y - 0.34, d, d + 0.3, DARK, { bottom: true });
  disc(out, 'iron', F, u, y - 0.55, 0.26, d + 0.05, DARK, pick(detail, 6, 6, 6, 12));
}
/** Green metal grille with crossed bars over a dark opening. */
function grille(out, F, u0, u1, y0, y1, d, detail) {
  pane(out, 'glass', F, u0, u1, y0, y1, d, detail < 2 ? rgb('3a514b') : DARK);
  if (detail < 2) return;
  const n = Math.round((y1 - y0) / 0.62);
  const bar = (a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      p = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
    quad4(out, 'iron', F.P(a[0] - p[0], a[1] - p[1], d + 0.03), F.P(b[0] - p[0], b[1] - p[1], d + 0.03), F.P(b[0] + p[0], b[1] + p[1], d + 0.03), F.P(a[0] + p[0], a[1] + p[1], d + 0.03), GREEN);
  };
  for (const u of [u0 + 0.03, u1 - 0.03]) bar([u, y0], [u, y1], 0.03);
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    bar([u0, y], [u1, y], 0.035);
    if (i === n) continue;
    const h = (y1 - y0) / n;
    if (detail === 3) for (let k = 0; k < 2; k++) {
      const a = y + (h * k) / 2,
        b = a + h / 2;
      bar([u0, a], [u1, b], 0.014);
      bar([u0, b], [u1, a], 0.014);
    } else {
      bar([u0, y], [u1, y + h], 0.02);
      bar([u0, y + h], [u1, y], 0.02);
    }
  }
}
/** A pair of wrought-iron gate leaves between two jambs, rising to the middle. */
function ironGate(out, x0, x1, z, y0, h, detail) {
  if (detail < 2) return;
  const n = Math.round((x1 - x0) / pick(detail, 1, 1, 0.3, 0.15)),
    m = (x0 + x1) / 2,
    top = (x) => y0 + h * (0.72 + 0.16 * Math.cos((Math.PI * (x - m)) / (x1 - x0))),
    t = 0.014;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      w = i === 0 || i === n || i * 2 === n ? 0.03 : t;
    box(out, 'iron', x - w, x + w, z - w, z + w, y0, i * 2 === n ? y0 + h * 0.95 : top(x), IRON);
  }
  for (const y of [0.12, h * 0.36, h * 0.42, h * 0.7]) box(out, 'iron', x0, x1, z - 0.02, z + 0.02, y0 + y, y0 + y + 0.04, IRON, { bottom: true });
  if (detail < 3) return;
  // Scrolls along the top rail, seen from both sides.
  for (const [F, s] of [[facade([0, z], [1, 0]), 1], [facade([0, z], [-1, 0]), -1]]) {
    const arc = [];
    for (let i = 0; i <= 12; i++) arc.push([s * (s > 0 ? x0 + ((x1 - x0) * i) / 12 : x1 - ((x1 - x0) * i) / 12), top(x0 + ((x1 - x0) * i) / 12)]);
    band(out, 'iron', F, arc, 0.04, 0.02, IRON);
    const k = Math.max(2, Math.round((x1 - x0) / 0.45));
    for (let i = 0; i < k; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / k,
        r = 0.11 + 0.05 * Math.cos((Math.PI * (x - m)) / (x1 - x0)),
        ring = [];
      for (let j = 0; j <= 9; j++) ring.push([s * x + (r - j * 0.007) * Math.cos((j * 2 * Math.PI) / 8), top(x) + r + 0.03 + (r - j * 0.007) * Math.sin((j * 2 * Math.PI) / 8)]);
      band(out, 'iron', F, ring, 0.02, 0.02, IRON);
    }
  }
}
/** Stroke letters of the inscription. */
function lettering(out, F, text, mid, y, size, width, d) {
  const G = {
      T: [[0, 1, 0.6, 1], [0.3, 1, 0.3, 0]],
      H: [[0.07, 0, 0.07, 1], [0.6, 0, 0.6, 1], [0.07, 0.6, 0.6, 0.6]],
      E: [[0.07, 0, 0.07, 1], [0.07, 0.97, 0.52, 0.97], [0.07, 0.6, 0.45, 0.6], [0.07, 0.03, 0.55, 0.03]],
      W: [[0, 1, 0.22, 0], [0.22, 0, 0.42, 0.95], [0.42, 0.95, 0.62, 0], [0.62, 0, 0.84, 1]],
      A: [[0, 0, 0.3, 1], [0.3, 1, 0.62, 0], [0.12, 0.34, 0.5, 0.34]],
      R: [[0.07, 0, 0.07, 1], [0.07, 0.97, 0.42, 0.94], [0.42, 0.94, 0.5, 0.72], [0.5, 0.72, 0.38, 0.52], [0.38, 0.52, 0.07, 0.5], [0.28, 0.5, 0.56, 0]],
      M: [[0.05, 0, 0.1, 1], [0.1, 1, 0.38, 0.1], [0.38, 0.1, 0.66, 1], [0.66, 1, 0.71, 0]],
      O: [[0.03, 0.5, 0.16, 0.92], [0.16, 0.92, 0.38, 1], [0.38, 1, 0.6, 0.92], [0.6, 0.92, 0.73, 0.5], [0.73, 0.5, 0.6, 0.08], [0.6, 0.08, 0.38, 0], [0.38, 0, 0.16, 0.08], [0.16, 0.08, 0.03, 0.5]],
      I: [[0.08, 0, 0.08, 1]],
      L: [[0.07, 0, 0.07, 1], [0.07, 0.03, 0.55, 0.03]],
    },
    W = { T: 0.72, H: 0.8, E: 0.68, W: 0.96, A: 0.74, R: 0.7, M: 0.88, O: 0.88, I: 0.28, L: 0.62, ' ': 0.5 },
    chars = [...text],
    total = chars.reduce((s, c) => s + W[c], 0),
    k = width / total;
  let at = mid - width / 2;
  for (const c of chars) {
    for (const [a, b, e, f] of G[c] ?? []) {
      const p = [at + a * k, y + b * size],
        q = [at + e * k, y + f * size],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(-(q[1] - p[1]) / l) * 0.022, ((q[0] - p[0]) / l) * 0.022];
      quad4(out, 'iron', F.P(p[0] - n[0], p[1] - n[1], d), F.P(q[0] - n[0], q[1] - n[1], d), F.P(q[0] + n[0], q[1] + n[1], d), F.P(p[0] + n[0], p[1] + n[1], d), LETTER);
    }
    at += W[c] * k;
  }
}
/** An eagle with half-open wings on a corner of the attic, looking along `yaw`. */
function eagle(out, x, z, y, yaw, detail) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    // r to the bird's left, f forward
    k = 1.1,
    P = (r, h, f) => [x + (f * s + r * c) * k, y + h * k, z + (f * c - r * s) * k],
    n = pick(detail, 4, 5, 7, 12),
    lump = (r, f, rings) => {
      const [cx, , cz] = P(r, 0, f);
      lathe(out, 'cast', [cx, cz], rings.map(([h, w]) => [y + h * k, w * k * 0.9, w * k * 0.9]), n, PALE);
    };
  if (detail === 0) return lump(0, 0, [[0, 0.34], [0.9, 0.42], [1.5, 0.08]]);
  lump(0, 0, detail < 3 ? [[0.1, 0.16], [0.55, 0.3], [1, 0.24], [1.25, 0.12]] : [[0.12, 0.08], [0.24, 0.2], [0.5, 0.29], [0.78, 0.3], [1.02, 0.22], [1.18, 0.13], [1.3, 0.1]]);
  lump(0, 0.06, [[1.2, 0.1], [1.36, 0.13], [1.5, 0.1], [1.56, 0.02]]);
  if (detail > 1) {
    // Beak and legs.
    tri(out, 'cast', P(-0.05, 1.42, 0.16), P(0.05, 1.42, 0.16), P(0, 1.36, 0.34), PALE);
    tri(out, 'cast', P(0.05, 1.42, 0.16), P(-0.05, 1.42, 0.16), P(0, 1.48, 0.2), PALE);
    for (const r of [-0.14, 0.14]) lump(r, 0.05, [[0, 0.1], [0.12, 0.07], [0.32, 0.11]]);
  }
  // Wings: raised shoulders, tips hanging down behind.
  const wing = detail < 3 ? [[0.1, 1.06, 0.08], [0.5, 1.36, -0.1], [0.72, 0.9, -0.36], [0.6, 0, -0.62], [0.2, 0.44, -0.2]] : [[0.1, 1.02, 0.1], [0.24, 1.2, 0.04], [0.42, 1.34, -0.06], [0.58, 1.3, -0.16], [0.7, 1.08, -0.28], [0.72, 0.7, -0.42], [0.68, 0.34, -0.54], [0.6, -0.02, -0.62], [0.42, 0.22, -0.44], [0.2, 0.46, -0.2]];
  for (const m of [-1, 1]) {
    const front = wing.map(([r, h, f]) => P(m * r, h, f + 0.05)),
      back = wing.map(([r, h, f]) => P(m * r, h, f - 0.05)),
      hub = [P(m * 0.46, 0.8, -0.1), P(m * 0.46, 0.8, -0.3)];
    for (let i = 0; i < wing.length; i++) {
      const j = (i + 1) % wing.length,
        [a, b] = m > 0 ? [j, i] : [i, j];
      tri(out, 'cast', hub[0], front[a], front[b], PALE);
      tri(out, 'cast', hub[1], back[b], back[a], SHADE);
      if (detail > 1) quad4(out, 'cast', front[b], front[a], back[a], back[b], PALE);
    }
  }
}

// ------------------------------------------------------------------ the gate
const Z1 = 0.4, // faces of the arch block
  Z0 = -2.4;
function gate(out, detail) {
  const r = 1.785,
    spring = 5.73,
    steps = pick(detail, 4, 8, 14, 24),
    depth = Z1 - Z0;
  arcade(out, facade([0, Z1], [1, 0]), { u0: -3.5, u1: 3.5, y0: FOOT, y1: 8.3, arches: [[0, r, spring]], thick: depth, steps });
  // Passage floor, rising a little to the deck.
  quad4(out, 'deck', [-r, 0.03, Z1 + 0.3], [r, 0.03, Z1 + 0.3], [r, LEVEL + 0.01, Z0], [-r, LEVEL + 0.01, Z0], DECK);
  quad4(out, 'deck', [-r, FOOT, Z1 + 0.3], [r, FOOT, Z1 + 0.3], [r, 0.03, Z1 + 0.3], [-r, 0.03, Z1 + 0.3], DECK);
  // Entablature and cornice.
  box(out, 'stucco', -3.52, 3.52, Z0 - 0.12, Z1 + 0.12, 8.3, 9.12, CREAM, { bottom: true });
  const ring = (o, y) => [[-3.52 - o, y, Z1 + 0.12 + o], [3.52 + o, y, Z1 + 0.12 + o], [3.52 + o, y, Z0 - 0.12 - o], [-3.52 - o, y, Z0 - 0.12 - o]],
    profile = detail < 2 ? [[0.02, 9.12], [0.4, 9.58], [0.4, 9.7]] : [[0.05, 9.08], [0.05, 9.18], [0.1, 9.3], [0.22, 9.44], [0.36, 9.52], [0.42, 9.56], [0.42, 9.7]];
  for (let i = 0; i + 1 < profile.length; i++) {
    const a = ring(...profile[i]),
      b = ring(...profile[i + 1]);
    for (let k = 0; k < 4; k++) quad4(out, 'cast', a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], PALE);
  }
  const lid = ring(...profile.at(-1));
  quad4(out, 'cast', lid[0], lid[1], lid[2], lid[3], SHADE);
  for (const [F, side] of [[facade([0, Z1], [1, 0]), 1], [facade([0, Z0], [-1, 0]), -1]]) face(out, F, side, detail);
  attic(out, detail);
  ironGate(out, -r + 0.02, r - 0.02, Z0 + 0.35, LEVEL, 2.95, detail);
  if (detail === 3) {
    // Coffers on the underside of the arch.
    for (let i = 1; i < 8; i++) {
      const a0 = (i * Math.PI) / 8 - 0.12,
        a1 = a0 + 0.24,
        k = r - 0.012,
        A = [k * Math.cos(a0), spring + k * Math.sin(a0)],
        B = [k * Math.cos(a1), spring + k * Math.sin(a1)];
      for (const [z0, z1] of [[-2.1, -1.35], [-1.15, -0.8], [-0.6, 0.12]]) quad4(out, 'cast', [A[0], A[1], z0], [A[0], A[1], z1], [B[0], B[1], z1], [B[0], B[1], z0], SHADE);
    }
  }
}
/** Pilasters, archivolt, inscription and lamps on one face of the arch. */
function face(out, F, side, detail) {
  const r = 1.785,
    spring = 5.73,
    steps = pick(detail, 4, 8, 14, 24);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -3.5 : 2.55,
      b = a + 0.95;
    fbox(out, 'stucco', F, a, b, FOOT, 8.3, 0, 0.12, CREAM);
    if (detail === 0) continue;
    fbox(out, 'stucco', F, s < 0 ? -3.95 : 1.8, s < 0 ? -1.8 : 3.95, FOOT, 0.7, -0.5, 0.2, PINK);
    lamp(out, F, s * 3.02, 3.78, 0.12, detail);
    if (detail < 2) continue;
    // Base mouldings and the Ionic capital.
    fbox(out, 'cast', F, a - 0.14, b + 0.14, 0.7, 1.02, 0, 0.2, PALE);
    fbox(out, 'cast', F, a - 0.07, b + 0.07, 1.02, 1.2, 0, 0.16, PALE);
    fbox(out, 'cast', F, a - 0.03, b + 0.03, 7.55, 7.63, 0, 0.16, PALE, { bottom: true });
    fbox(out, 'cast', F, a - 0.12, b + 0.12, 8.16, 8.3, 0, 0.24, PALE, { bottom: true });
    for (const e of [-1, 1]) {
      const m = (a + b) / 2 + e * 0.47;
      fbox(out, 'cast', F, m - 0.12, m + 0.12, 7.9, 8.16, 0, 0.17, PALE, { bottom: true });
      volute(out, F, m, 8.02, 0.17, 0.2, -e, detail);
    }
  }
  if (detail < 1) return;
  // Archivolt with its raised rim, jamb strips below.
  const line = (k) => {
    const pts = roundArch(k, steps).map(([u, h]) => [u, spring + h]);
    return [[-k, 0.7], ...pts, [k, 0.7]];
  };
  const inner = line(r + 0.02),
    mid = line(2.3),
    rim = line(2.44);
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(out, 'cast', F.P(...inner[i], 0.05), F.P(...inner[i + 1], 0.05), F.P(...mid[i + 1], 0.02), F.P(...mid[i], 0.02), PALE);
    if (detail > 1) quad4(out, 'cast', F.P(...mid[i], 0.09), F.P(...mid[i + 1], 0.09), F.P(...rim[i + 1], 0.09), F.P(...rim[i], 0.09), i % 2 ? CREAM : CREAM);
    if (detail > 2) quad4(out, 'cast', F.P(...rim[i], 0.09), F.P(...rim[i + 1], 0.09), F.P(...rim[i + 1], 0), F.P(...rim[i], 0), SHADE);
    if (detail > 2) quad4(out, 'cast', F.P(...mid[i], 0.02), F.P(...mid[i + 1], 0.02), F.P(...mid[i + 1], 0.09), F.P(...mid[i], 0.09), SHADE);
  }
  // Keystone.
  const K = [[-0.26, 7.46], [0.26, 7.46], [0.36, 8.3], [-0.36, 8.3]];
  quad4(out, 'cast', ...K.map(([u, y]) => F.P(u, y, 0.2)), PALE);
  quad4(out, 'cast', F.P(...K[1], 0.2), F.P(...K[1], 0), F.P(...K[2], 0), F.P(...K[2], 0.2), PALE);
  quad4(out, 'cast', F.P(...K[0], 0), F.P(...K[0], 0.2), F.P(...K[3], 0.2), F.P(...K[3], 0), PALE);
  if (detail < 2) return;
  quad4(out, 'cast', F.P(...K[0], 0), F.P(...K[1], 0), F.P(...K[1], 0.2), F.P(...K[0], 0.2), SHADE);
  for (const y of [8.3, 8.47]) fbox(out, 'cast', F, -3.58, 3.58, y, y + 0.06, 0, 0.18 + (y > 8.4 ? 0 : 0.04), PALE, { bottom: true });
  lettering(out, F, 'THE WAR MEMORIAL', 0, 8.6, 0.34, 4.45, 0.135);
  for (const s of [-1, 1]) {
    disc(out, 'cast', F, s * 2.98, 8.77, 0.17, 0.135, SHADE, pick(detail, 6, 6, 8, 16));
    disc(out, 'cast', F, s * 2.98, 8.77, 0.12, 0.15, PALE, pick(detail, 6, 6, 8, 16));
  }
  if (side > 0) {
    fbox(out, 'iron', F, 2.8, 3.28, 1.42, 2.15, 0.12, 0.15, BRONZE);
  }
}
/** Tablet under a curved pediment, side scrolls, garlands and four eagles. */
function attic(out, detail) {
  const y = 9.7,
    zf = Z1 - 0.12,
    zb = Z0 + 0.12;
  box(out, 'cast', -3.45, 3.45, zb, zf, y, 10.42, PALE);
  // Tablet, a barrel from face to face.
  box(out, 'cast', -1.1, 1.1, zb - 0.02, zf + 0.02, 10.42, 11.85, PALE);
  box(out, 'cast', -1.2, 1.2, zb - 0.12, zf + 0.12, 11.85, 11.98, PALE, { bottom: true });
  const n = pick(detail, 2, 4, 8, 14),
    top = [];
  for (let i = 0; i <= n; i++) {
    const u = -1.12 + (2.24 * i) / n;
    top.push([u, 12.01 + 0.39 * (1 - Math.pow(u / 1.12, 2))]);
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [top[i], top[i + 1]];
    quad4(out, 'cast', [a[0], a[1], zf + 0.1], [b[0], b[1], zf + 0.1], [b[0], b[1], zb - 0.1], [a[0], a[1], zb - 0.1], PALE);
    quad4(out, 'cast', [a[0], 11.98, zf + 0.02], [b[0], 11.98, zf + 0.02], [b[0], b[1], zf + 0.02], [a[0], a[1], zf + 0.02], SHADE);
    quad4(out, 'cast', [b[0], 11.98, zb - 0.02], [a[0], 11.98, zb - 0.02], [a[0], a[1], zb - 0.02], [b[0], b[1], zb - 0.02], SHADE);
    if (detail > 1) for (const [F, s, d] of [[LAND, 1, zf + 0.1], [POOL, -1, -zb + 0.1]]) {
      const p = s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]];
      band(out, 'cast', F, [[p[0][0], p[0][1] - 0.09], [p[1][0], p[1][1] - 0.09]], 0.09, d, PALE);
    }
  }
  if (detail > 0) for (const [F, d] of [[LAND, zf], [POOL, -zb]]) {
    const w = 0.45;
    // The plain block in the middle and the arms on the tablet.
    fbox(out, 'cast', F, -1.42, 1.42, y, 10.45, 0, d + 0.12, PALE);
    if (detail < 2) pane(out, 'cast', F, -0.72, 0.72, 10.5, 11.75, d + 0.03, SHADE);
    for (const s of [-1, 1]) {
      // Side scroll: from the head of the tablet down and out to a volute.
      const k = pick(detail, 2, 4, 7, 12),
        path = [];
      for (let i = 0; i <= k; i++) {
        const a = (i / k) * 1.9;
        path.push([s * (2.02 - 0.9 * Math.cos(a)), 11.45 - 0.83 * Math.sin(a)]);
      }
      for (let i = 0; i < k; i++) {
        const [p, q] = s > 0 ? [path[i], path[i + 1]] : [path[i + 1], path[i]];
        quad4(out, 'cast', F.P(p[0], 10.42, d), F.P(q[0], 10.42, d), F.P(q[0], q[1], d), F.P(p[0], p[1], d), PALE);
        quad4(out, 'cast', F.P(q[0], 10.42, d - w), F.P(p[0], 10.42, d - w), F.P(p[0], p[1], d - w), F.P(q[0], q[1], d - w), PALE);
        quad4(out, 'cast', F.P(p[0], p[1], d), F.P(q[0], q[1], d), F.P(q[0], q[1], d - w), F.P(p[0], p[1], d - w), PALE);
        if (detail > 2) band(out, 'cast', F, [[p[0], p[1] - 0.1], [q[0], q[1] - 0.1]], 0.1, d + 0.04, CREAM);
      }
      if (detail < 2) continue;
      for (const [u, v, rr, t] of [[2.36, 10.68, 0.25, s], [1.2, 11.68, 0.17, -s]]) {
        disc(out, 'cast', { P: (a, b, e) => F.P(-a, b, 2 * (d - w) - e) }, -s * u, v, rr, d - w, PALE, 8);
        const m = pick(detail, 4, 4, 8, 14);
        for (let i = 0; i < m; i++) {
          const a = (i * 2 * Math.PI) / m,
            b = ((i + 1) * 2 * Math.PI) / m,
            A = [s * u + rr * Math.cos(a), v + rr * Math.sin(a)],
            B = [s * u + rr * Math.cos(b), v + rr * Math.sin(b)];
          quad4(out, 'cast', F.P(...A, d + 0.05), F.P(...A, d - w), F.P(...B, d - w), F.P(...B, d + 0.05), PALE);
        }
        volute(out, F, s * u, v, rr, d + 0.05, t, detail);
      }
      // Garland between two rosettes: a hanging crescent, rounded towards its middle.
      const g = pick(detail, 3, 3, 6, 12),
        at = (i, k) => {
          const t = s > 0 ? i / g : 1 - i / g,
            sag = Math.sin(Math.PI * t);
          return [s * (1.68 + 1.6 * t), 10.32 - 0.3 * sag - k * (0.06 + 0.2 * sag)];
        };
      for (let i = 0; i < g; i++) {
        const lift = d + 0.12 + (detail > 2 ? (i % 2) * 0.025 : 0),
          [p0, p1, p2] = [at(i, 0), at(i, 0.5), at(i, 1)],
          [q0, q1, q2] = [at(i + 1, 0), at(i + 1, 0.5), at(i + 1, 1)];
        for (const [a, b, e, f, color] of [
          [F.P(...p1, lift), F.P(...q1, lift), F.P(...q0, d + 0.02), F.P(...p0, d + 0.02), PALE],
          [F.P(...p2, d + 0.02), F.P(...q2, d + 0.02), F.P(...q1, lift), F.P(...p1, lift), i % 2 ? SHADE : CREAM],
        ]) {
          tri(out, 'cast', a, b, e, color);
          tri(out, 'cast', a, e, f, color);
        }
      }
      for (const u of [1.62, 3.32]) {
        disc(out, 'cast', F, s * u, 10.26, 0.14, d + 0.13, PALE, 8);
        fbox(out, 'cast', F, s * u - 0.06, s * u + 0.06, 9.82, 10.2, 0, d + 0.06, CREAM);
      }
    }
    if (detail < 2) continue;
    // Fluted strips and the coat of arms.
    for (const s of [-1, 1]) {
      const a = s < 0 ? -1.06 : 0.76;
      fbox(out, 'cast', F, a, a + 0.3, 10.45, 11.8, 0, d + 0.07, PALE);
      if (detail > 2) for (let i = 0; i < 3; i++) pane(out, 'cast', F, a + 0.045 + i * 0.085, a + 0.085 + i * 0.085, 10.62, 11.7, d + 0.08, SHADE);
    }
    fan(out, 'cast', [[-0.7, 10.62], [-0.35, 10.5], [0.35, 10.5], [0.7, 10.62], [0.7, 11.74], [-0.7, 11.74]].map(([u, v]) => F.P(u, v, d + 0.03)), SHADE);
    const shield = [[0, 10.68], [0.2, 10.78], [0.24, 11.0], [0.24, 11.28], [-0.24, 11.28], [-0.24, 11.0], [-0.2, 10.78]];
    fan(out, 'cast', shield.map(([u, v]) => F.P(u, v, d + 0.08)), PALE);
    if (detail > 2) {
      fbox(out, 'cast', F, -0.13, 0.13, 11.34, 11.5, 0, d + 0.08, PALE, { bottom: true });
      for (const s of [-1, 1]) {
        fbox(out, 'cast', F, s * 0.42 - 0.07, s * 0.42 + 0.07, 10.8, 11.3, 0, d + 0.07, PALE, { bottom: true });
        disc(out, 'cast', F, s * 0.42, 11.38, 0.07, d + 0.07, PALE, 8);
      }
      band(out, 'cast', F, [[-0.55, 10.72], [-0.3, 10.62], [0.3, 10.62], [0.55, 10.72]], 0.08, d + 0.06, PALE);
      band(out, 'cast', F, [[-0.66, 11.6], [-0.4, 11.54], [0, 11.62], [0.4, 11.54], [0.66, 11.6]], 0.09, d + 0.06, PALE);
    }
  }
  for (const s of [-1, 1]) for (const [z, yaw] of [[zf - 0.45, 0.7], [zb + 0.45, Math.PI - 0.7]]) eagle(out, s * 2.98, z, 10.42, s * yaw, detail);
}
/** The low walls beside the arch, with a doorway and a medallion, under a falling scroll. */
function wings(out, detail) {
  const steps = pick(detail, 3, 6, 10, 16),
    thick = 1.1;
  for (const s of [-1, 1]) {
    for (const [F, d] of [[LAND, 0], [POOL, thick]]) {
      const e = F === LAND ? s : -s; // side in this frame's u
      if (F === LAND) arcade(out, F, { u0: s < 0 ? -6.65 : 3.5, u1: s < 0 ? -3.5 : 6.65, y0: FOOT, y1: 5, arches: [[s * 5.2, 0.885, 3.17]], thick, steps, d });
      // Curved head: level beside the pier, rising by a scroll to the arch.
      const n = pick(detail, 2, 4, 8, 14),
        path = [[3.5, 7.78], [3.95, 7.78]];
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        path.push([3.95 + 1.15 * t, 7.78 - 0.84 * t * t * (3 - 2 * t)]);
      }
      path.push([6.65, 6.94]);
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = e > 0 ? [path[i], path[i + 1]] : [path[i + 1], path[i]],
          ua = e * a[0],
          ub = e * b[0];
        quad4(out, 'stucco', F.P(ua, 5, d), F.P(ub, 5, d), F.P(ub, b[1], d), F.P(ua, a[1], d), CREAM);
        if (F === LAND) quad4(out, 'cast', F.P(ua, a[1], d + 0.04), F.P(ub, b[1], d + 0.04), F.P(ub, b[1], -thick - 0.04), F.P(ua, a[1], -thick - 0.04), PALE);
        if (detail > 1) band(out, 'cast', F, [[ua, a[1] - 0.09], [ub, b[1] - 0.09]], 0.09, d + 0.04, PALE);
      }
      if (detail === 0) continue;
      const m = pick(detail, 6, 6, 10, 20);
      disc(out, 'cast', F, e * 5.06, 5.54, 0.46, d + 0.03, ROSE, m);
      if (detail > 1) {
        disc(out, 'cast', F, e * 5.06, 5.54, 0.38, d + 0.05, rgb('94897c'), m);
        volute(out, F, e * 3.86, 7.5, 0.23, d + 0.05, e, detail);
        volute(out, F, e * 6.5, 6.78, 0.13, d + 0.05, -e, detail);
        if (detail > 2) {
          const wreath = [];
          for (let i = 0; i <= 14; i++) wreath.push([e * 5.06 + 0.27 * Math.cos((i * 2 * Math.PI) / 14), 5.54 + 0.27 * Math.sin((i * 2 * Math.PI) / 14)]);
          band(out, 'cast', F, wreath, 0.06, d + 0.07, SHADE);
          fan(out, 'cast', [[0, 5.38], [0.1, 5.46], [0.1, 5.62], [0, 5.7], [-0.1, 5.62], [-0.1, 5.46]].map(([u, v]) => F.P(e * 5.06 + u, v, d + 0.07)), SHADE);
        }
      }
      fbox(out, 'stucco', F, e > 0 ? 3.5 : -4.315, e > 0 ? 4.315 : -3.5, FOOT, 0.7, d - 0.1, d + 0.04, PINK);
      fbox(out, 'stucco', F, e > 0 ? 6.085 : -6.65, e > 0 ? 6.65 : -6.085, FOOT, 0.7, d - 0.1, d + 0.04, PINK);
    }
    box(out, 'deck', s * 4.3, s * 6.1, -thick - 0.1, 0.25, FOOT, 0.1, DECK);
    if (detail > 1) ironGate(out, s * 5.2 - 0.86, s * 5.2 + 0.86, -0.85, 0.1, 2.5, detail);
  }
}

// ------------------------------------------------------------------ the bleachers
const ROWS = 13,
  FRONT = -12.55,
  TREAD = 0.885,
  RISE = 0.41,
  INNER = 6.72,
  OUTER = 50.38;
const TOP = LEVEL + ROWS * RISE;
/** One row of seats between two x, notched for the aisle and the way in under the seats. */
function rows(out, s, detail) {
  const aisle = [27.9, 29.2],
    ways = s > 0 ? [[12.2, 14.3], [44.2, 46.3]] : [[10.9, 13], [43, 45.1]];
  if (detail === 0) {
    const a = s * (INNER + 0.25),
      b = s * (OUTER - 0.25),
      [x0, x1] = a < b ? [a, b] : [b, a];
    quad4(out, 'seats', [x1, LEVEL + 0.2, FRONT], [x0, LEVEL + 0.2, FRONT], [x0, TOP, -0.6], [x1, TOP, -0.6], SEAT);
    return;
  }
  const step = pick(detail, 1, 2, 1, 1);
  for (let i = 0; i < ROWS; i += step) {
    const z = FRONT + i * TREAD,
      y0 = LEVEL + i * RISE,
      y1 = LEVEL + Math.min(ROWS, i + step) * RISE,
      back = i + step >= ROWS ? -0.4 : z + TREAD * step;
    const cuts = [INNER + 0.25];
    if (i < 3 && detail > 1) cuts.push(...ways[0], ...ways[1]);
    cuts.push(OUTER - 0.25);
    for (let k = 0; k < cuts.length; k += 2) {
      const [x0, x1] = s > 0 ? [cuts[k], cuts[k + 1]] : [-cuts[k + 1], -cuts[k]];
      quad4(out, 'seats', [x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], RISER);
      quad4(out, 'seats', [x0, y1, back], [x1, y1, back], [x1, y1, z - 0.05], [x0, y1, z - 0.05], SEAT);
      // Nosing of the seat.
      if (detail > 1) {
        quad4(out, 'seats', [x1, y1 - 0.09, z - 0.05], [x0, y1 - 0.09, z - 0.05], [x0, y1, z - 0.05], [x1, y1, z - 0.05], SEAT);
        quad4(out, 'seats', [x0, y1 - 0.09, z - 0.05], [x1, y1 - 0.09, z - 0.05], [x1, y1 - 0.09, z], [x0, y1 - 0.09, z], RISER);
      }
    }
    // Half steps of the aisle.
    if (detail > 1) box(out, 'seats', s * aisle[0], s * aisle[1], z - 0.42, z, i ? y0 - 0.02 : LEVEL - 0.1, y0 + RISE / 2, SEAT);
  }
  if (detail < 2) return;
  for (const [a, b] of ways) {
    // Way in under the seats: cheeks, a back wall and a rail over it.
    const z1 = FRONT + 3 * TREAD,
      y1 = LEVEL + 4 * RISE;
    box(out, 'stucco', s * a, s * b, z1, z1 + 0.25, LEVEL, y1 + 0.12, SEAT);
    for (const x of [a, b]) {
      const x0 = s * x - 0.13,
        x1 = s * x + 0.13,
        side = [[FRONT - 0.1, LEVEL], [z1, LEVEL], [z1, y1 + 0.1], [z1 - 0.7, y1 + 0.1], [FRONT + 0.5, LEVEL + 0.95], [FRONT - 0.1, LEVEL + 0.95]];
      for (const part of [[side[0], side[1], [z1, side[4][1]], side[5]], [side[4], [z1, side[4][1]], side[2], side[3]]]) {
        fan(out, 'stucco', part.map(([z, y]) => [x0, y, z]), SEAT);
        fan(out, 'stucco', part.slice().reverse().map(([z, y]) => [x1, y, z]), SEAT);
      }
      for (let k = 2; k < side.length; k++) {
        const [p, q] = [side[k], side[(k + 1) % side.length]];
        quad4(out, 'stucco', [x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]], SEAT);
      }
    }
    for (const h of [0.3, 0.6]) box(out, 'iron', s * a, s * b, z1 + 0.08, z1 + 0.14, y1 + 0.12 + h, y1 + 0.18 + h, GREEN, { bottom: true });
    for (const x of [a + 0.05, (a + b) / 2, b - 0.05]) box(out, 'iron', s * x - 0.03, s * x + 0.03, z1 + 0.08, z1 + 0.14, y1 + 0.12, y1 + 0.78, GREEN);
  }
}
/** Sloping end wall with its rail; `n` is +1 where its open face looks north. */
function endWall(out, x, n, detail) {
  const t = 0.26,
    x0 = n > 0 ? x - t : x,
    x1 = x0 + t,
    head = LEVEL + 0.72,
    ring = [[0, FOOT], [0, 6.6], [-0.55, 6.6], [FRONT + 0.25, head], [FRONT - 0.12, head], [FRONT - 0.12, FOOT]];
  fan(out, 'stucco', ring.map(([z, y]) => [x0, y, z]), CREAM);
  fan(out, 'stucco', [ring[0], ...ring.slice(1).reverse()].map(([z, y]) => [x1, y, z]), CREAM);
  for (let i = 1; i < ring.length - 1; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'stucco', [x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]], PALE);
  }
  if (detail === 0) return;
  // Three rails on posts.
  const m = (x0 + x1) / 2,
    a = [FRONT + 0.25, head],
    b = [-0.75, 6.6],
    at = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
    w = 0.028;
  for (const h of detail < 2 ? [0.62] : [0.2, 0.42, 0.64]) {
    const p = [m, a[1] + h, a[0]],
      q = [m, b[1] + h * 0.6, b[0]];
    for (const e of [-1, 1]) {
      const f = [[m + e * w, p[1] - w, p[2]], [m + e * w, q[1] - w, q[2]], [m + e * w, q[1] + w, q[2]], [m + e * w, p[1] + w, p[2]]];
      quad4(out, 'iron', ...(e < 0 ? f : f.reverse()), GREEN);
    }
    quad4(out, 'iron', [m - w, q[1] + w, q[2]], [m + w, q[1] + w, q[2]], [m + w, p[1] + w, p[2]], [m - w, p[1] + w, p[2]], GREEN);
  }
  if (detail > 1) for (let i = 0; i <= 8; i++) {
    const [z, y] = at(i / 8);
    box(out, 'iron', m - 0.025, m + 0.025, z - 0.025, z + 0.025, y - 0.02, y + 0.64 - 0.25 * (i / 8), GREEN);
  }
  const F = n > 0 ? facade([x, 0], [0, -1]) : facade([x, 0], [0, 1]),
    u = (z) => (n > 0 ? -z : z);
  lamp(out, F, u(-2.3), 3.6, 0, detail);
  if (Math.abs(x) < 10) {
    // Door and grilled window towards the gate.
    const d = u(-3.4),
      g = u(-5.6);
    pane(out, 'iron', F, d - 0.55, d + 0.55, LEVEL, 2.35, 0.03, DARK);
    grille(out, F, g - 0.38, g + 0.38, 1.15, 2.6, 0.03, detail);
    if (detail > 1) for (const [c, h, y] of [[d, 0.72, 2.38], [g, 0.55, 2.62], [g, 0.52, 1.03]]) fbox(out, 'cast', F, c - h, c + h, y, y + 0.1, 0, 0.1, PINK, { bottom: true });
  }
}
function bleachers(out, detail) {
  const arches = [17.8, 21.5, 25.3, 29, 32.8, 36.5, 40.25],
    thick = 1.05,
    top = 6.62;
  for (const s of [-1, 1]) {
    const x = (v) => s * v;
    if (detail === 0) {
      box(out, 'stucco', x(INNER), x(OUTER), -0.45, 0, FOOT, top, CREAM);
      for (const c of arches) {
        const pts = [[-1.25, 0], [1.25, 0], [1.25, 2.9], [0, 4.15], [-1.25, 2.9]];
        fan(out, 'stucco', pts.map(([u, y]) => LAND.P(x(c) + u, y, 0.03)), rgb('8d8378'));
      }
    } else {
      // Solid lengths with slots, and the arcade between.
      box(out, 'stucco', x(7.95), x(14.6), -thick, 0, FOOT, top, CREAM);
      box(out, 'stucco', x(42.6), x(49), -thick, 0, FOOT, top, CREAM);
      const list = arches.map((c) => [x(c), 1.25, 2.9]).sort((p, q) => p[0] - q[0]);
      arcade(out, LAND, { u0: Math.min(x(15.8), x(41.2)), u1: Math.max(x(15.8), x(41.2)), y0: FOOT, y1: top, arches: list, thick, steps: pick(detail, 3, 4, 10, 18) });
      for (const c of [9.7, 11.4, 13, 44.5, 46.1, 47.8]) grille(out, LAND, x(c) - 0.35, x(c) + 0.35, 1.2, 4.24, 0.025, detail);
      // The wall behind the arcade with its windows.
      const B = facade([0, -thick], [1, 0]);
      pane(out, 'stucco', B, Math.min(x(15.8), x(41.2)), Math.max(x(15.8), x(41.2)), FOOT, 4.6, 0.03, SHADE);
      if (detail > 0) box(out, 'deck', x(15.8), x(41.2), -thick, 0.05, FOOT, 0.12, DECK);
      arches.forEach((c, i) => {
        const door = i === 0,
          half = door ? 1 : 0.78,
          y0 = door ? 0.12 : 1.1,
          spring = 2.85,
          head = roundArch(half, pick(detail, 3, 4, 8, 14)),
          ring = [[-half, y0], [half, y0], ...head.slice().reverse().map(([u, h]) => [u, spring + h])];
        fan(out, 'glass', ring.map(([u, y]) => B.P(x(c) + u, y, 0.06)), DARK);
        if (detail < 2 || door) return;
        const line = [[half, y0], ...head.slice().reverse().map(([u, h]) => [u, spring + h]), [-half, y0]];
        band(out, 'iron', B, line.map(([u, y]) => [x(c) + u, y]), 0.09, 0.09, GREEN);
        for (const y of [y0, 1.95, spring]) pane(out, 'iron', B, x(c) - half, x(c) + half, y - 0.03, y + 0.05, 0.09, GREEN);
        pane(out, 'iron', B, x(c) - 0.03, x(c) + 0.03, y0, spring + half, 0.085, GREEN);
        if (detail > 2) for (const e of [-0.4, 0.4]) pane(out, 'iron', B, x(c) + e - 0.02, x(c) + e + 0.02, y0, spring + Math.sqrt(half * half - e * e), 0.085, GREEN);
      });
      for (const [a, b] of [[7.95, 14.6], [42.6, 49]]) box(out, 'stucco', x(a), x(b), -0.2, 0.05, FOOT, 0.7, PINK);
      if (detail > 1) {
        let at = 15.8;
        for (const c of [...arches, 42.45]) {
          box(out, 'stucco', x(at), x(c - 1.25), -0.2, 0.05, FOOT, 0.7, PINK);
          at = c + 1.25;
        }
      }
      // Coping, and the rose back of the parapet above the top row.
      box(out, 'cast', x(INNER), x(OUTER), -0.45, 0.07, top - 0.22, top + 0.03, PINK, { bottom: true });
      pane(out, 'stucco', facade([0, -0.4], [-1, 0]), Math.min(-x(INNER), -x(OUTER)), Math.max(-x(INNER), -x(OUTER)), TOP, top - 0.2, 0.02, ROSE);
    }
    // Wall behind the arcade up to the seats, so the space under them is closed.
    rows(out, s, detail);
    endWall(out, x(INNER), -s, detail);
    endWall(out, x(OUTER), s, detail);
    const pier = (a, b, o) => urnPier(out, Math.min(x(a), x(b)), Math.max(x(a), x(b)), detail, o);
    pier(6.65, 7.95);
    pier(14.6, 15.8, { back: -0.75, top: 6.9 });
    pier(41.2, 42.6, { back: -0.75, top: 6.9 });
    pier(49, 50.42);
    if (detail > 0) for (const c of [21.5, 36.5]) {
      // Flagpoles on brackets.
      const n = pick(detail, 3, 3, 5, 8);
      lathe(out, 'iron', [x(c), 0.22], [[4.95, 0.06, 0.06], [6.4, 0.07, 0.07], [13, 0.035, 0.035]], n, DARK);
      if (detail > 1) lathe(out, 'iron', [x(c), 0.22], [[13, 0.03, 0.03], [13.08, 0.11, 0.11], [13.18, 0.11, 0.11], [13.26, 0.02, 0.02]], n, DARK);
      box(out, 'cast', x(c) - 0.14, x(c) + 0.14, 0, 0.36, 4.55, 4.95, SHADE, { bottom: true });
      if (detail > 1) box(out, 'iron', x(c) - 0.05, x(c) + 0.05, 0, 0.3, 6.2, 6.3, DARK, { bottom: true });
    }
  }
}

// ------------------------------------------------------------------ pool deck and walls
const SITE = [[-58.3, 0.3], [59.9, 0.3], [59.5, -18.8], [58.8, -53], [57.5, -53.8], [54.4, -55.9], [6.5, -55.7], [-55.4, -55.4], [-59.4, -50.4], [-58.6, -16.4]];
const BASIN = [[-49.9, -15.1], [50.7, -14.9], [50.9, -49.1], [-49.7, -49.4]];
function deck(out, detail) {
  extrude(out, 'deck', SITE, FOOT, LEVEL, STONE, { holes: [BASIN], topColor: DECK });
  const outer = [[59.9, 0.3], [59.5, -18.8], [58.8, -53], [57.5, -53.8], [54.4, -55.9], [-55.4, -55.4], [-59.4, -50.4], [-58.6, -16.4], [-58.3, 0.3]];
  for (let i = 0; i + 1 < outer.length; i++) {
    const F = wallFace(outer[i], outer[i + 1]);
    // Low sea wall round the deck, dark where the sea wets it.
    fbox(out, 'deck', F, 0, F.length, LEVEL, LEVEL + 0.55, -0.45, 0.02, DECK);
    if (detail > 0) pane(out, 'deck', F, 0, F.length, FOOT, -0.35, 0.03, WET);
  }
  if (detail === 0) return;
  // Pool edge: a ledge a little lower than the deck, and the dark wall under it.
  const ring = BASIN;
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    const G = { P: (u, y, d) => F.P(u, y, d) };
    if (detail > 1) fbox(out, 'deck', G, 0, F.length, LEVEL - 0.02, LEVEL + 0.1, 0, 0.5, STONE);
    pane(out, 'deck', wallFace(ring[(i + 1) % 4], ring[i]), 0, F.length, FOOT, 0, 0.03, WET);
  }
}
/** Parapet of the forecourt along the sea, pierced by lozenges, between posts. */
function parapet(out, a, b, panels, detail, end) {
  const F = wallFace(a, b),
    L = F.length / panels,
    G = { P: (u, y, d) => F.P(F.length - u, y, -0.4 - d) };
  fbox(out, 'stucco', F, 0, F.length, FOOT, 0.42, -0.4, 0, PINK);
  fbox(out, 'stucco', F, 0, F.length, 0.42, 1.15, -0.36, -0.04, CREAM);
  if (detail > 0) {
    pane(out, 'deck', F, 0, F.length, FOOT, -0.25, 0.03, WET);
    fbox(out, 'cast', F, 0, F.length, 1.15, 1.28, -0.46, 0.06, PALE, { bottom: true });
  }
  for (let i = 0; i <= panels; i++) {
    if (detail === 0 && i !== end) continue;
    const u = Math.min(F.length - 0.5, Math.max(0.5, i * L)),
      tall = end !== undefined && i === end;
    fbox(out, 'stucco', F, u - 0.5, u + 0.5, FOOT, tall ? 1.95 : 1.2, -0.5, 0.1, tall ? PALE : CREAM);
    if (detail > 0) fbox(out, 'cast', F, u - 0.56, u + 0.56, tall ? 1.95 : 1.2, tall ? 2.07 : 1.34, -0.56, 0.16, PALE, { bottom: true });
    if (detail < 2 || i === panels) continue;
    for (let k = 0; k < 6; k++) {
      const m = i * L + 0.5 + ((L - 1) * (k + 0.5)) / 6;
      for (const [H, d] of [[F, -0.03], [G, -0.03]]) fan(out, 'glass', [[-0.24, 0.79], [0, 0.65], [0.24, 0.79], [0, 0.93]].map(([u1, y]) => H.P((H === F ? m : F.length - m) + u1, y, d)), rgb('5b554c'));
    }
  }
}
function forecourt(out, detail) {
  parapet(out, [60.4, 26.3], [60, -4], 5, detail, 5);
  parapet(out, [-58.3, 0.3], [-57.8, 28.9], 5, detail);
  // Low walls round the parking islands.
  for (const line of [[[50.3, 9.9], [49.6, 23.7], [13.6, 24.4], [10.9, 10.4]], [[-9.9, 10.1], [-13.7, 23.4], [-50.1, 23.9], [-50.2, 5.1]]])
    for (let i = 0; i + 1 < line.length; i++) {
      const F = wallFace(line[i], line[i + 1]),
        n = Math.max(1, Math.round(F.length / 7.2));
      fbox(out, 'stucco', F, 0, F.length, -1, 0.72, -0.15, 0.15, CREAM);
      if (detail > 0) fbox(out, 'cast', F, 0, F.length, 0.72, 0.84, -0.22, 0.22, PALE, { bottom: true });
      if (detail > 1) for (let k = 0; k <= n; k++) {
        const u = (F.length * k) / n;
        fbox(out, 'stucco', F, u - 0.35, u + 0.35, -1, 0.88, -0.28, 0.28, CREAM);
        fbox(out, 'cast', F, u - 0.42, u + 0.42, 0.88, 1, -0.35, 0.35, PALE, { bottom: true });
      }
    }
}

function build(out, detail) {
  gate(out, detail);
  wings(out, detail);
  bleachers(out, detail);
  deck(out, detail);
  forecourt(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['deck', 'stucco', 'seats', 'cast', 'glass', 'iron'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
