/**
 * Pont Alexandre III, Paris (1897-1900): one low arch of steel over the Seine between two stone
 * abutments, by the engineers Jean Résal and Amédée Alby and the architects Joseph Cassien-Bernard and
 * Gaston Cousin. Fifteen ribs carry a flat deck 40 m wide; garlands, gilded shells and a crest with two
 * nymphs hang on each side, bronze candelabra stand on the balustrades, and four stone pylons carry
 * gilded Fames with Pegasus.
 *
 * Frame (footprint.json): the origin lies between the pylons, +X runs to the right bank (the Grand
 * Palais) and +Z upstream. The river crosses the axis 6 degrees off square, so the bridge is drawn
 * square in its own coordinates (a along, b across) and sheared into place; pylons, lamps and statues
 * keep their right angles. Y = 0 is the World's water, 0.5 m over the survey's 28.0 m. Each quarter is
 * the first one mirrored; only the deck's heights differ between the banks. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  trim: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.93 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.36, metallic: 0.55 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.55, metallic: 0.25 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WHITE = rgb('dee2e0'),
  PEARL = rgb('c3c9c9'),
  RIB = rgb('767b79'),
  SOFFIT = rgb('626666'),
  STONE = rgb('a69b87'),
  WARM = rgb('b8ac96'),
  PALE = rgb('ddd1b9'),
  CREAM = rgb('e4dac6'),
  SHADE = rgb('6d6557'),
  GOLD = rgb('e2b23a'),
  BRONZE = rgb('43392e'),
  COPING = rgb('54453a'),
  LAMP = rgb('dfe4e2'),
  ROAD = rgb('5d5e60'),
  WALK = rgb('a8a39a'),
  LINE = rgb('dcdcd6');

const SKEW = 0.107;
const SHIFT = 2;
const SPAN = 53.75; // half the arch, pin to pin
const FACE = 54.3; // the abutment's river front
const END = { 1: 86, '-1': 80 };
const FOOT = -3;
const EDGE = 20.5; // the steel fronts
const SIDE = 22.2; // the abutment's sides
const PYLON = [68.4, 24.2];
const TUNNEL = { a: 59.5, half: 2.6, spring: 2.2 };

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
function arch(u, half, low, spring, steps, rise = 1) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a < 1e-3) continue;
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
function band(out, slot, F, a, b, d, color, edge = false) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (edge) quad4(out, slot, F.P(...b[i], 0), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], 0), color);
  }
}
function facing(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
function ionic(out, detail, x, z, y, Y, r, along = [1, 0]) {
  const sides = pick(detail, 4, 4, 6, r > 0.9 ? 14 : 10);
  if (detail < 3) {
    lathe(out, 'trim', [x, z], [[y, r, r], [Y, r * 0.92, r * 0.92]], sides, PALE, { capTop: false, rotation: Math.PI / sides });
    if (detail === 2) box(out, 'trim', [x - r * 1.4, Y - r * 1.05, z - r * 1.4], [x + r * 1.4, Y, z + r * 1.4], PALE, true);
    return;
  }
  lathe(out, 'trim', [x, z], [[y, r * 1.36, r * 1.36], [y + r * 0.4, r * 1.32, r * 1.32], [y + r * 0.75, r * 1.02, r * 1.02], [Y - r * 1.2, r * 0.87, r * 0.87], [Y - r * 0.3, r * 1.05, r * 1.05]], sides, PALE, { capTop: false });
  box(out, 'trim', [x - r * 1.3, Y - r * 0.3, z - r * 1.3], [x + r * 1.3, Y, z + r * 1.3], PALE, true);
  // Volutes: a bolster on each side of the shaft.
  for (const s of [-1, 1]) {
    const c = [x + along[0] * s * r * 1.12, Y - r * 0.72, z + along[1] * s * r * 1.12],
      across = [-along[1], along[0]];
    beam(out, 'trim', [c[0] - across[0] * r * 1.18, c[1], c[2] - across[1] * r * 1.18], [c[0] + across[0] * r * 1.18, c[1], c[2] + across[1] * r * 1.18], r * 0.72, r * 0.72, PALE);
  }
}
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.35 } = {}) {
  const r = h * 0.15;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], 4, color, { rotation: turn });
    if (arm) beam(out, slot, [x, y + h * 0.7, z], [x + Math.cos(turn) * r * 2.2, y + h * (0.74 + lift), z + Math.sin(turn) * r * 2.2], r * 0.45, r * 0.45, color);
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.3, r * 0.92, r * 0.92], [y + h * 0.52, r * 0.72, r * 0.72], [y + h * 0.7, r * 1.02, r * 0.86], [y + h * 0.82, r * 0.7, r * 0.55], [y + h * 0.86, r * 0.32, r * 0.32]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.925, z], [r * 0.46, h * 0.075, r * 0.46], color, n > 7 ? 7 : 4, n > 7 ? 4 : 3);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2.2, y + h * (0.74 + lift), z + s * r * 2.2], r * 0.42, r * 0.42, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.6, y + h * 0.5, z - s * r * 1.6], r * 0.42, r * 0.42, color);
}

/** The same drawing set down by another frame; a mirrored frame turns every face round. */
const placed = (out, to, flip) => {
  const set = (points) => {
    const p = points.map(to);
    if (flip) p.reverse();
    const u = p[1].map((v, i) => v - p[0][i]),
      w = p[2].map((v, i) => v - p[0][i]);
    return [p, unit(cross(u, w))];
  };
  const send = (name) => (slot, ref, points, _normal, ...more) => {
    const [p, n] = set(points);
    out[name](slot, ref, p, n, ...more);
  };
  return { addTriangle: send('addTriangle'), addQuad: send('addQuad'), addConvexPolygon: send('addConvexPolygon') };
};
/** The bridge's own coordinates [a, y, b], sheared to the river; e = -1 is the left bank, s = -1 downstream. */
const frame = (out, e, s) => placed(out, ([a, y, b]) => [SHIFT + e * a + SKEW * s * b, y, s * b], e * s < 0);
/** A square-cut thing standing at (a, b): its own +x points away from the river, its +z off the deck. */
const stand = (out, e, s, a, b) =>
  placed(out, ([x, y, z]) => [SHIFT + e * a + SKEW * s * b + e * x, y, s * (b + z)], e * s < 0);

/** The roadway's height along the bridge, from the survey. */
const DECK = [[-80, 6.35], [-66, 6.8], [-54.3, 7.0], [-40, 7.28], [-28, 7.5], [-14, 7.75], [0, 7.88], [14, 7.78], [28, 7.57], [40, 7.36], [54.3, 7.1], [66, 6.86], [80, 6.7], [86, 6.65]];
const deckY = (a) => {
  for (let i = 0; i + 1 < DECK.length; i++) {
    const [p, y] = DECK[i],
      [q, Y] = DECK[i + 1];
    if (a <= q) return y + ((Math.max(a, p) - p) / (q - p)) * (Y - y);
  }
  return DECK.at(-1)[1];
};
/** The middle line of the arch. */
const archY = (a) => 0.6 + 5.75 * (1 - (a / SPAN) ** 2);
const RISE = 0.62; // half the depth of a rib
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const spans = (detail) => pick(detail, [-54.3, 0, 54.3], [-54.3, -28, 0, 28, 54.3], ...[0, 1].map(() => DECK.map(([a]) => a).filter((a) => Math.abs(a) < 55)));

/** A long member between two heights that change along it; `faces`: f(ront) k (back) t(op) b(ottom) e(nds). */
function strake(out, slot, stations, z0, z1, lo, hi, color, faces = 'fktb') {
  for (let i = 0; i + 1 < stations.length; i++) {
    const [p, q] = [stations[i], stations[i + 1]],
      [l, L, h, H] = [lo(p), lo(q), hi(p), hi(q)];
    if (faces.includes('f')) quad4(out, slot, [p, l, z1], [q, L, z1], [q, H, z1], [p, h, z1], color);
    if (faces.includes('k')) quad4(out, slot, [q, L, z0], [p, l, z0], [p, h, z0], [q, H, z0], color);
    if (faces.includes('t')) quad4(out, slot, [p, h, z1], [q, H, z1], [q, H, z0], [p, h, z0], color);
    if (faces.includes('b')) quad4(out, slot, [p, l, z0], [q, L, z0], [q, L, z1], [p, l, z1], color);
  }
  if (!faces.includes('e')) return;
  const [p, q] = [stations[0], stations.at(-1)];
  quad4(out, slot, [p, lo(p), z0], [p, lo(p), z1], [p, hi(p), z1], [p, hi(p), z0], color);
  quad4(out, slot, [q, lo(q), z1], [q, lo(q), z0], [q, hi(q), z0], [q, hi(q), z1], color);
}

/** A low pyramid on a wall: a gilt boss, a shell, a mask. */
function boss(out, slot, F, u, y, rx, ry, d, rise, sides, color, turn = 0.5) {
  const at = (i) => F.P(u + rx * Math.cos(((i + turn) / sides) * 2 * Math.PI), y + ry * Math.sin(((i + turn) / sides) * 2 * Math.PI), d);
  for (let i = 0; i < sides; i++) tri(out, slot, at(i), at(i + 1), F.P(u, y, d + rise), color);
}
/** A plate with an edge, standing off a wall. */
function plate(out, slot, F, u, y, rx, ry, d, D, sides, color) {
  const at = (i, k) => F.P(u + rx * Math.cos(((i + 0.5) / sides) * 2 * Math.PI), y + ry * Math.sin(((i + 0.5) / sides) * 2 * Math.PI), k);
  fan(out, slot, Array.from({ length: sides }, (_, i) => at(i, D)), color);
  fan(out, slot, Array.from({ length: sides }, (_, i) => at(sides - i, d)), color);
  for (let i = 0; i < sides; i++) quad4(out, slot, at(i, d), at(i + 1, d), at(i + 1, D), at(i, D), color);
}
/** A garland hanging between two points of a front. */
function swag(out, slot, F, u0, u1, y0, y1, sag, r, n, sides, color) {
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      m = 4 * t * (1 - t),
      k = r * (0.45 + 0.55 * m),
      y = y0 + (y1 - y0) * t - sag * m;
    return Array.from({ length: sides }, (_, j) => {
      const q = ((j + 0.25) / sides) * 2 * Math.PI;
      return F.P(u0 + (u1 - u0) * t, y + k * Math.cos(q), 0.42 + k * Math.sin(q));
    });
  });
  for (let i = 0; i < n; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      quad4(out, slot, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k], color);
    }
}
/** A square shaft of half-widths [y, h]. */
const shaft = (out, slot, x, z, rows, color, top = true) =>
  lathe(out, slot, [x, z], rows.map(([y, h]) => [y, h * Math.SQRT2, h * Math.SQRT2]), 4, color, { rotation: Math.PI / 4, capTop: top });
/** A flat blade between two layers, for wings. */
function blade(out, slot, points, thick, color) {
  const n = unit(cross(points[1].map((v, i) => v - points[0][i]), points[2].map((v, i) => v - points[0][i]))),
    m = points.length;
  const A = points.map((p) => p.map((v, i) => v + n[i] * thick)),
    B = points.map((p) => p.map((v, i) => v - n[i] * thick));
  fan(out, slot, A, color);
  fan(out, slot, B.slice().reverse(), color);
  for (let i = 0; i < m; i++) {
    const k = (i + 1) % m;
    quad4(out, slot, B[i], B[k], A[k], A[i], color);
  }
}

/** A rounded limb along a bent line: `points` with a radius each, both ends closed to a point. */
function limb(out, slot, points, radii, sides, color) {
  const n = points.length,
    rings = points.map((p, i) => {
      const t = unit(points[Math.min(n - 1, i + 1)].map((v, k) => v - points[Math.max(0, i - 1)][k])),
        u = unit(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])),
        w = cross(t, u);
      return Array.from({ length: sides }, (_, j) => {
        const q = ((j + 0.5) / sides) * 2 * Math.PI;
        return p.map((v, k) => v + radii[i] * (u[k] * Math.cos(q) + w[k] * Math.sin(q)));
      });
    });
  for (let i = 0; i + 1 < n; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides,
        [a, b, c, d] = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]];
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, color);
    }
  fan(out, slot, rings[0].slice().reverse(), color);
  fan(out, slot, rings.at(-1), color);
}

// ------------------------------------------------------------------------------ the steel

/** Roadway, footways and the plates under them. */
function deck(out, detail) {
  const S = frame(out, 1, 1),
    xs = pick(detail, [-80, -54.3, 0, 54.3, 86], [-80, -54.3, -28, 0, 28, 54.3, 86], ...[0, 1].map(() => DECK.map(([a]) => a))),
    at = (d) => (a) => deckY(a) + d;
  strake(S, 'road', xs, -10.05, 10.05, at(-0.5), at(0), ROAD, 't');
  for (const [z0, z1, face] of [[10, 20.1, 'kt'], [-20.1, -10, 'ft']]) strake(S, 'road', xs, z0, z1, at(-0.1), at(0.16), WALK, detail ? face : 't');
  strake(S, 'steel', spans(detail), -19.8, 19.8, at(-0.8), at(0), detail ? SOFFIT : RIB, 'b');
  if (detail < 2) return;
  // Lane lines and the kerb lamps.
  const line = (z, w, a, b) => strake(S, 'road', [a, b], z - w, z + w, at(0), at(0.06), LINE, 't');
  for (let i = 0; i + 1 < DECK.length; i++) {
    const [a, b] = [DECK[i][0], DECK[i + 1][0]];
    line(0, 0.1, a + 0.05, b - 0.05);
    const n = Math.max(1, Math.round((b - a) / (detail > 2 ? 6 : 13)));
    for (let k = 0; k < n; k++) for (const z of [-4.2, 4.2]) line(z, 0.09, a + ((b - a) * (k + 0.2)) / n, a + ((b - a) * (k + 0.7)) / n);
  }
}

/** The thirteen ribs inside, with their posts and cross beams. */
function ribs(out, detail) {
  if (detail < 2) return;
  const S = frame(out, 1, 1),
    xs = grid(-SPAN, SPAN, detail > 2 ? 14 : 8),
    lo = (a) => archY(a) - RISE + 0.05,
    hi = (a) => archY(a) + RISE - 0.05,
    list = detail > 2 ? 13 : 7,
    step = 34.2 / (list - 1);
  for (let i = 0; i < list; i++) {
    const z = -17.1 + i * step;
    strake(S, 'steel', xs, z - 0.22, z + 0.22, lo, hi, RIB, 'fkb');
    for (const a of detail > 2 ? [24, 28, 32, 36, 40, 44, 48, 52] : [32, 42, 52])
      for (const e of [-1, 1]) {
        const c = e * a;
        box(S, 'steel', [c - 0.16, archY(c) + 0.3, z - 0.16], [c + 0.16, deckY(c) - 0.8, z + 0.16], RIB);
      }
  }
  for (const a of detail > 2 ? [8, 16, 24, 32, 40, 48] : [16, 36])
    for (const e of [-1, 1]) {
      const y = archY(e * a);
      box(S, 'steel', [e * a - 0.14, y - 0.4, -19.7], [e * a + 0.14, y - 0.05, 19.7], SOFFIT, true);
    }
}

/** One side of the arch: the outer rib, its posts and garlands, the cornice and the balustrade. */
function front(out, detail, s) {
  const S = frame(out, 1, s),
    F = facade([0, EDGE], [1, 0]),
    at = (d) => (a) => deckY(a) + d,
    xs = spans(detail),
    ring = grid(-SPAN, SPAN, pick(detail, 6, 10, 20, 32)),
    lo = (a) => archY(a) - RISE,
    hi = (a) => archY(a) + RISE;
  strake(S, 'steel', ring, 19.75, EDGE + 0.05, lo, hi, WHITE, detail ? 'fkbt' : 'fbt');
  if (detail > 1) {
    strake(S, 'steel', ring, EDGE, EDGE + 0.2, (a) => hi(a) - 0.22, (a) => hi(a) + 0.03, WHITE);
    strake(S, 'steel', ring, EDGE, EDGE + 0.2, (a) => lo(a) - 0.03, (a) => lo(a) + 0.2, WHITE);
  }
  // The running scroll on the arch, a gilt boss in each turn.
  if (detail > 2)
    for (let i = -39; i <= 39; i++) {
      const u = i * 1.35,
        y = archY(u),
        up = i % 2 ? 0.2 : -0.2;
      boss(S, 'gold', F, u, y, 0.16, 0.16, 0.05, 0.12, 5, GOLD);
      if (i === 39) continue;
      const v = u + 1.35,
        Y = archY(v),
        m = [(u + v) / 2, (y + Y) / 2 + up];
      for (const [p, q] of [[[u + 0.12, y], m], [m, [v - 0.12, Y]]])
        facing(S, 'steel', [F.P(p[0], p[1] - 0.09, 0.11), F.P(q[0], q[1] - 0.09, 0.11), F.P(q[0], q[1] + 0.09, 0.11), F.P(p[0], p[1] + 0.09, 0.11)], F.normal.length === 2 ? [0, 0, 1] : F.normal, PEARL);
    }
  // Fascia and cornice.
  strake(S, 'steel', xs, 19.8, EDGE, at(-0.95), at(0.1), detail ? WHITE : PEARL, 'fbt');
  if (detail) strake(S, 'steel', xs, EDGE - 0.1, EDGE + 0.5, at(-0.12), at(0.2), WHITE);
  if (detail > 2) strake(S, 'steel', xs, EDGE - 0.1, EDGE + 0.22, at(-0.95), at(-0.78), WHITE);
  // Posts of the spandrels.
  const posts = pick(detail, [], [28, 36, 44, 52], [20, 24, 28, 32, 36, 40, 44, 48, 52], [20, 24, 28, 32, 36, 40, 44, 48, 52]);
  for (const a of posts)
    for (const e of [-1, 1]) {
      const c = e * a,
        w = detail > 1 ? 0.27 : 0.45,
        low = archY(c) + RISE - 0.25,
        high = deckY(c) - 0.8;
      box(S, 'steel', [c - w, low, EDGE - 0.65], [c + w, high, EDGE + 0.1], WHITE);
      if (detail < 3 || high - low < 1.3) continue;
      box(S, 'gold', [c - 0.34, low + 0.2, EDGE - 0.1], [c + 0.34, low + 0.5, EDGE + 0.2], GOLD, true);
      box(S, 'gold', [c - 0.33, high - 0.75, EDGE - 0.1], [c + 0.33, high - 0.55, EDGE + 0.2], GOLD, true);
    }
  // Garlands from shell to shell.
  if (detail > 1) {
    const n = detail > 2 ? 6 : 4;
    for (let i = 1; i < 14; i++)
      for (const e of [-1, 1]) {
        const c = e * (i === 13 ? 53 : i * 4),
          y = deckY(c) - 0.42;
        if (i < 13) {
          const v = e * (i === 12 ? 52.9 : i * 4 + 4),
            [u0, u1] = e > 0 ? [c, v] : [v, c];
          if (i < 12) swag(S, 'steel', F, u0 + 0.3, u1 - 0.3, deckY(u0) - 0.46, deckY(u1) - 0.46, 0.8, 0.29, n, detail > 2 ? 5 : 3, WHITE);
        }
        if (i === 13) continue;
        boss(S, 'gold', F, c, y + 0.1, 0.36, 0.3, 0.02, 0.42, detail > 2 ? 7 : 4, GOLD);
        if (detail > 2) boss(S, 'steel', F, c, y - 0.42, 0.3, 0.42, 0.02, 0.34, 6, WHITE);
      }
  }
  balustrade(S, detail, [-FACE, FACE], 20.27, deckY, true);
  crest(S, detail, F);
  if (detail > 1)
    for (const e of [-1, 1]) {
      const y = deckY(e * 53) + 0.15;
      plate(S, 'bronze', F, e * 53.1, y, 0.8, 1.25, 0.3, 0.75, detail > 2 ? 10 : 6, BRONZE);
      boss(S, 'gold', F, e * 53.1, y + 0.75, 0.4, 0.45, 0.75, 0.3, 6, GOLD);
      boss(S, 'gold', F, e * 53.1, y - 1.35, 0.55, 0.3, 0.45, 0.2, 6, GOLD);
    }
}

/** A balustrade along b = z over a run of the deck. `steel` ones carry the lamps' pedestals every 8 m. */
function balustrade(S, detail, [u0, u1], z, high, steel) {
  const at = (d) => (a) => high(a) + d,
    xs = steel ? spans(detail) : [u0, u1],
    slot = steel ? 'steel' : 'trim',
    color = steel ? WHITE : CREAM;
  if (detail < 2) {
    strake(S, slot, xs, z - 0.24, z + 0.24, at(0), at(1.22), color, detail ? 'fkte' : 'fkt');
    if (detail && steel) strake(S, 'bronze', xs, z - 0.36, z + 0.36, at(1.12), at(1.32), COPING, 'fktb');
    return;
  }
  strake(S, slot, xs, z - 0.24, z + 0.24, at(0.05), at(0.42), color, 'fkte');
  strake(S, steel ? 'bronze' : slot, xs, z - 0.3, z + 0.3, at(1.08), at(1.27), steel ? COPING : color, 'fktbe');
  const blocks = [];
  if (steel) for (let i = -13; i <= 13; i++) blocks.push([i * 4, i % 2 ? 0.46 : 0.3]);
  else {
    const n = Math.max(1, Math.round((u1 - u0) / 3.6));
    for (const u of grid(u0, u1, n)) blocks.push([Math.min(u1 - 0.3, Math.max(u0 + 0.3, u)), 0.3]);
  }
  for (const [u, w] of blocks) {
    const y = high(u),
      tall = steel && w > 0.4;
    box(S, slot, [u - w, y + 0.05, z - (tall ? 0.46 : 0.34)], [u + w, y + (tall ? 1.4 : 1.3), z + (tall ? 0.46 : 0.34)], color);
    if (detail > 2 && tall) {
      box(S, slot, [u - w - 0.09, y + 1.4, z - 0.55], [u + w + 0.09, y + 1.55, z + 0.55], color, true);
      boss(S, 'gold', facade([0, z + 0.46], [1, 0]), u, y + 0.95, 0.2, 0.24, 0, 0.12, 5, GOLD);
    }
  }
  const pitch = pick(detail, 0, 0, 1.4, 0.44);
  for (let i = 0; i + 1 < blocks.length; i++) {
    const a = blocks[i][0] + blocks[i][1],
      b = blocks[i + 1][0] - blocks[i + 1][1],
      n = Math.round((b - a) / pitch);
    for (let k = 0; k < n; k++) {
      const u = a + ((k + 0.5) / n) * (b - a),
        y = high(u);
      if (detail > 2) lathe(S, slot, [u, z], [[y + 0.42, 0.07, 0.07], [y + 0.66, 0.135, 0.135], [y + 1.08, 0.06, 0.06]], 3, color, { capTop: false, rotation: Math.PI / 2 });
      else lathe(S, slot, [u, z], [[y + 0.42, 0.13, 0.13], [y + 1.08, 0.13, 0.13]], 3, color, { capTop: false, rotation: Math.PI / 2 });
    }
  }
}

/** The crest at the middle of each side: a shield in reeds between two reclining nymphs. */
function crest(S, detail, F) {
  const y = deckY(0) + 0.1,
    P = F.P;
  if (detail < 2) {
    plate(S, 'bronze', F, 0, y, 2.3, 1.2, 0, 0.7, 5, BRONZE);
    return;
  }
  const n = detail > 2 ? 12 : 6;
  plate(S, 'gold', F, 0, y - 0.2, 0.85, 1.15, 0.3, 0.85, n, GOLD);
  plate(S, 'bronze', F, 0, y - 0.2, 0.6, 0.85, 0.85, 0.97, n, BRONZE);
  boss(S, 'gold', F, 0, y + 1.25, 0.6, 0.45, 0.35, 0.45, 6, GOLD);
  boss(S, 'gold', F, 0, y - 1.5, 0.5, 0.35, 0.3, 0.4, 6, GOLD);
  const fine = detail > 2,
    m = fine ? 6 : 4;
  for (const s of [-1, 1]) {
    const tube = (slot, list, radii, color = BRONZE) => limb(S, slot, list.map(([u, h, d]) => P(s * u, y + h, d)), radii, m, color);
    // Reeds and leaves behind.
    for (const [u, h, w] of fine ? [[0.55, 1.95, 0.2], [1.0, 2.15, 0.24], [1.55, 1.75, 0.26], [2.1, 1.25, 0.28], [2.6, 0.55, 0.28]] : [[0.9, 2.1, 0.32], [2.1, 1.2, 0.36]])
      limb(S, 'bronze', [P(s * 0.6, y - 0.4, 0.34), P(s * (0.6 + (u - 0.6) * 0.6), y + h * 0.55, 0.36), P(s * u, y + h, 0.3)], [0.08, w, 0.02], 4, BRONZE);
    // The nymph: hips to neck, head, legs trailing down the arch, one arm out with a torch.
    tube('bronze', [[2.05, -0.95, 0.62], [1.78, -0.4, 0.72], [1.5, 0.15, 0.78], [1.32, 0.5, 0.76]], [0.34, 0.24, 0.33, 0.12]);
    sphere(S, 'bronze', P(s * 1.25, y + 0.78, 0.78), [0.22, 0.27, 0.23], BRONZE, fine ? 7 : 4, fine ? 5 : 2);
    tube('bronze', [[1.95, -0.85, 0.66], [2.85, -0.7, 0.74], [3.5, -1.2, 0.6], [3.95, -1.45, 0.5]], [0.33, 0.24, 0.15, 0.06]);
    if (!fine) continue;
    tube('bronze', [[2.0, -0.95, 0.5], [2.75, -1.05, 0.5], [3.4, -1.5, 0.42]], [0.28, 0.2, 0.08]);
    tube('bronze', [[1.5, 0.22, 0.86], [2.1, 0.32, 0.95], [2.65, 0.62, 0.9]], [0.14, 0.11, 0.07]);
    tube('gold', [[2.55, 0.35, 0.92], [2.68, 0.85, 0.9], [2.74, 1.2, 0.88]], [0.05, 0.09, 0.02], GOLD);
    tube('bronze', [[1.42, 0.2, 0.9], [1.05, -0.1, 1.0], [0.8, 0.2, 0.95]], [0.14, 0.11, 0.07]);
    boss(S, 'gold', F, s * 1.25, y + 0.98, 0.27, 0.16, 0.72, 0.3, 6, GOLD);
  }
}

// ------------------------------------------------------------------------------ bronze lamps

function lantern(L, x, y, z, r, sides) {
  lathe(L, 'glass', [x, z], [[y, r * 0.62, r * 0.62], [y + r * 2.1, r, r]], sides, LAMP, { capTop: false, capBottom: true });
  lathe(L, 'bronze', [x, z], [[y + r * 2.1, r * 1.22, r * 1.22], [y + r * 2.9, r * 0.5, r * 0.5], [y + r * 4, 0, 0]], sides, BRONZE, { capTop: false, capBottom: true });
}
/** A candelabrum: a lantern on its shaft and four on arms. `k` scales the four great ones at the ends. */
function lamp(L, detail, y, k = 1) {
  if (detail < 2) {
    lathe(L, 'bronze', [0, 0], [[y, 0.3 * k, 0.3 * k], [y + 2.2 * k, 0.12 * k, 0.12 * k], [y + 2.7 * k, 0.62 * k, 0.62 * k], [y + 3.8 * k, 0, 0]], 3, BRONZE, { capTop: false });
    return;
  }
  const n = detail > 2 ? 6 : 3,
    at = (h) => y + h * k;
  const rows = detail > 2
    ? [[0, 0.36], [0.3, 0.4], [0.55, 0.16], [0.95, 0.26], [1.3, 0.1], [2.25, 0.08], [2.4, 0.17], [2.75, 0.06]]
    : [[0, 0.36], [1, 0.22], [2.75, 0.09]];
  lathe(L, 'bronze', [0, 0], rows.map(([h, r]) => [at(h), r * k, r * k]), n, BRONZE, { capTop: false });
  lantern(L, 0, at(2.7), 0, 0.27 * k, detail > 2 ? 5 : 3);
  for (let i = 0; i < (detail > 2 ? 4 : 2); i++) {
    const q = ((i + (detail > 2 ? 0.5 : 0)) / (detail > 2 ? 4 : 2)) * 2 * Math.PI,
      [c, d] = [Math.cos(q) * 0.66 * k, Math.sin(q) * 0.66 * k];
    beam(L, 'bronze', [0, at(1.9), 0], [c, at(2.12), d], 0.1 * k, 0.1 * k, BRONZE);
    if (detail > 2) lantern(L, c, at(2.12), d, 0.2 * k, 5);
    else {
      const [h, r] = [at(2.12), 0.24 * k];
      lathe(L, 'glass', [c, d], [[h, r * 0.6, r * 0.6], [h + r * 1.9, r, r]], 3, LAMP, { capTop: false });
      lathe(L, 'bronze', [c, d], [[h + r * 1.85, r * 1.15, r * 1.15], [h + r * 3.4, 0, 0]], 3, BRONZE, { capTop: false });
    }
  }
}
/** Children dancing round the foot of a great candelabrum. */
function putti(L, detail, y) {
  const n = detail > 2 ? 4 : 2;
  for (let i = 0; i < n; i++) {
    const q = (i / n) * 2 * Math.PI;
    figure(L, 'bronze', Math.cos(q) * 0.62, y, Math.sin(q) * 0.62, 1.75, BRONZE, { n: detail > 2 ? 7 : 5, arm: detail > 2 ? 1 : 0, turn: q, lift: 0.1 });
  }
}
function lamps(out, detail) {
  if (!detail) return;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = 4 + 8 * i;
        if (detail < 2 && i % 2) continue;
        lamp(stand(out, e, s, a, 20.27), detail, deckY(e * a) + (detail > 2 ? 1.55 : 1.3));
      }
      const L = stand(out, e, s, 55.55, 21.15),
        y = deckY(e * 55.5);
      box(L, 'trim', [-1.15, y - 0.2, -1.15], [1.15, y + 1.6, 1.15], CREAM);
      box(L, 'trim', [-1.3, y + 1.6, -1.3], [1.3, y + 1.85, 1.3], CREAM, true);
      lamp(L, detail, y + 1.85, 1.4);
      if (detail > 1) putti(L, detail, y + 1.85);
      // Tall street lamps along the kerb.
      if (detail > 1)
        for (const a of [12, 36, 60]) {
          const K = stand(out, e, s, a, 10.9),
            h = deckY(e * a) + 0.1;
          lathe(K, 'bronze', [0, 0], [[h, 0.24, 0.24], [h + 0.9, 0.13, 0.13], [h + 5.2, 0.07, 0.07]], detail > 2 ? 6 : 3, BRONZE, { capTop: false });
          lantern(K, 0, h + 5.15, 0, 0.3, detail > 2 ? 6 : 3);
        }
    }
}

// ------------------------------------------------------------------------------ the stone ends

/** One quarter of an abutment: river front, side with its road tunnel, terrace, stair and quay wall. */
function abutment(out, detail, e, s) {
  const Q = frame(out, e, s),
    D = (a) => deckY(e * a),
    end = END[e],
    F = facade([0, SIDE], [1, 0]),
    steps = pick(detail, 2, 3, 5, 9),
    hole = arch(TUNNEL.a, TUNNEL.half, FOOT, TUNNEL.spring, steps),
    TY = D(72) + 0.14,
    lip = D(FACE) + 0.16;
  // River front, with the ledge the arch springs from.
  for (const [b, B, y] of [[0, 10.05, D(FACE) - 0.02], [10.05, 20.05, lip - 0.02], [20.05, SIDE, TY + 0.02]])
    quad4(Q, 'stone', [FACE, FOOT, b], [FACE, FOOT, B], [FACE, Math.max(y, lip - 0.18), B], [FACE, Math.max(y, lip - 0.18), b], STONE);
  box(Q, 'stone', [52.6, FOOT, 0], [FACE, 0.35, SIDE - 0.4], WARM);
  // Side wall and the tunnel through.
  if (detail) {
    pierced(Q, 'stone', F, [FACE, 64.7], [FOOT, TY], hole, 0, STONE);
    reveal(Q, 'stone', F, hole, hole, 0, -SIDE, SHADE);
  } else flat(Q, 'stone', F, FACE, 64.7, FOOT, TY, 0, STONE);
  // Stone margin between the footway and the edge.
  const kerb = (a) => Math.max(D(a) + 0.18, TY + 0.02);
  strake(Q, 'trim', [FACE, 66, end], 20.05, SIDE, (a) => D(a), kerb, WARM, 'tk');
  strake(Q, 'trim', [64.6, 66, end], 20.05, SIDE, () => TY - 0.06, kerb, WARM, 'f');
  for (const [b, B, y] of [[0, 10.05, D(end) - 0.01], [10.05, 20.05, D(end) + 0.15], [20.05, SIDE, kerb(end)]])
    quad4(Q, 'stone', [end, FOOT, B], [end, FOOT, b], [end, y, b], [end, y, B], STONE);
  // Bastion under the pylon, terrace and the quay wall beyond.
  extrude(Q, 'stone', [[64.6, SIDE - 0.2], [end - 0.05, SIDE - 0.2], [end - 0.05, 46], [75.8, 46], [75.8, 28], [64.6, 28]], FOOT, TY, STONE, { top: false });
  for (const [a, b, B] of [[64.6, SIDE - 0.2, 28], [75.8, 28, 46]]) quad4(Q, 'road', [a, TY, B], [end - 0.05, TY, B], [end - 0.05, TY, b], [a, TY, b], WALK);
  if (detail) {
    // Cornice of the terrace.
    const G = facade([0, 28], [1, 0]),
      H = facade([64.6, 0], [0, 1]);
    fbox(Q, 'trim', F, 56.9, 64.6, TY - 0.45, TY + 0.04, -0.3, 0.25, WARM, { bottom: true });
    fbox(Q, 'trim', G, 64.4, 72.2, TY - 0.45, TY + 0.04, -0.3, 0.25, WARM, { bottom: true });
    fbox(Q, 'trim', H, SIDE + 0.25, 28.2, TY - 0.45, TY + 0.04, -0.3, 0.25, WARM, { bottom: true });
    // The great stair down to the lower quay.
    const n = pick(detail, 0, 1, 10, 26),
      z0 = 28,
      z1 = 42,
      low = -0.3;
    if (n > 1)
      for (let i = 0; i < n; i++) {
        const a = z0 + ((z1 - z0) * i) / n,
          b = z0 + ((z1 - z0) * (i + 1)) / n,
          y = TY - ((TY - low) * (i + 1)) / (n + 1),
          Y = TY - ((TY - low) * i) / (n + 1);
        quad4(Q, 'trim', [72.4, y, b], [75.8, y, b], [75.8, y, a], [72.4, y, a], WARM);
        quad4(Q, 'trim', [72.4, y, a], [75.8, y, a], [75.8, Y, a], [72.4, Y, a], WARM);
      }
    else facing(Q, 'trim', [[72.4, TY, z0], [75.8, TY, z0], [75.8, low, z1], [72.4, low, z1]], [0, 1, 0.3], WARM);
    // Its parapet towards the river.
    const [p, q] = [71.9, 72.4],
      y0 = TY + 1.15,
      y1 = low + 1.15;
    quad4(Q, 'stone', [p, FOOT, z0], [p, FOOT, z1], [p, y1, z1], [p, y0, z0], STONE);
    quad4(Q, 'trim', [q, FOOT, z1], [q, FOOT, z0], [q, y0, z0], [q, y1, z1], CREAM);
    quad4(Q, 'trim', [p, y0, z0], [p, y1, z1], [q, y1, z1], [q, y0, z0], CREAM);
    quad4(Q, 'trim', [p, FOOT, z1], [q, FOOT, z1], [q, y1, z1], [p, y1, z1], CREAM);
    quad4(Q, 'trim', [q, TY - 0.5, z0], [p, TY - 0.5, z0], [p, y0, z0], [q, y0, z0], CREAM);
    // Balustrades: beside the tunnel, along the quay wall and across its end.
    balustrade(Q, detail, [56.75, 65], SIDE - 0.28, () => TY - 0.02, false);
    const T = placed(Q, ([x, y, z]) => [76.15 + z, y, -x], false);
    balustrade(T, detail, [-45.9, -28.1], 0, () => TY - 0.02, false);
  }
  if (detail > 1) {
    rustic(Q, detail, F, hole, TY);
    const U = placed(Q, ([x, y, z]) => [x + 76.15, y, z + 27.8], false),
      y = TY;
    lathe(U, 'trim', [0, 0], detail > 2 ? [[y, 0.5, 0.5], [y + 1.5, 0.5, 0.5], [y + 1.6, 0.28, 0.28], [y + 1.9, 0.62, 0.62], [y + 2.5, 0.5, 0.5], [y + 3, 0, 0]] : [[y, 0.5, 0.5], [y + 1.9, 0.55, 0.55], [y + 3, 0, 0]], detail > 2 ? 8 : 4, CREAM, { capTop: false });
    lion(stand(out, e, s, 75.4, 21.3), detail, D(75.4) + 0.1);
  }
}

/** Rusticated courses and the tunnel's voussoirs. */
function rustic(Q, detail, F, hole, top) {
  const G = facade([0, 28], [1, 0]),
    H = facade([64.6, 0], [0, 1]),
    R = facade([FACE, 0], [0, 1]),
    pitch = detail > 2 ? 0.58 : 1.45,
    d = detail > 2 ? 0.13 : 0.15,
    count = Math.floor((top - 0.75 - 0) / pitch);
  const strip = (K, a, b, y) => {
    if (b - a < 0.3) return;
    if (detail > 2) fbox(Q, 'stone', K, a, b, y, y + pitch - 0.14, -0.05, d, WARM, { bottom: true });
    else fbox(Q, 'stone', K, a, b, y, y + pitch - 0.24, -0.05, d, WARM, { bottom: true });
  };
  for (let i = 0; i < count; i++) {
    const y = 0.1 + i * pitch,
      h = y + pitch / 2 - TUNNEL.spring,
      w = h < 0 ? TUNNEL.half : Math.sqrt(Math.max(0, (TUNNEL.half + 0.62) ** 2 - h * h)) - 0.4;
    if (w > 0) {
      strip(F, FACE + 0.02, TUNNEL.a - w - 0.45, y);
      strip(F, TUNNEL.a + w + 0.45, 64.45, y);
    } else strip(F, FACE + 0.02, 64.45, y);
    if (detail > 2 || i % 2 === 0) {
      strip(G, 64.65, 71.85, y);
      strip(H, SIDE + 0.2, 27.95, y);
    }
    if (y > 0.4) strip(R, 20.7, SIDE - 0.05, y);
  }
  // The arch stones.
  const n = detail > 2 ? 13 : 7,
    at = (q, r) => [TUNNEL.a - Math.cos(q) * r, TUNNEL.spring + Math.sin(q) * r];
  for (let i = 0; i < n; i++) {
    const [p, q] = [(i + 0.06) / n, (i + 0.94) / n].map((t) => t * Math.PI),
      R0 = TUNNEL.half - 0.02,
      R1 = TUNNEL.half + (i === (n - 1) / 2 ? 1.15 : 0.95),
      c = [at(p, R0), at(p, R1), at(q, R1), at(q, R0)];
    fan(Q, 'stone', [c[3], c[2], c[1], c[0]].reverse().map(([u, y]) => F.P(u, y, 0.24)).reverse(), WARM);
    for (let k = 0; k < 4; k++) {
      const [a, b] = [c[k], c[(k + 1) % 4]],
        m = [(a[0] + b[0]) / 2 - (c[0][0] + c[2][0]) / 2, (a[1] + b[1]) / 2 - (c[0][1] + c[2][1]) / 2];
      facing(Q, 'stone', [F.P(...a, -0.05), F.P(...b, -0.05), F.P(...b, 0.24), F.P(...a, 0.24)], [m[0], m[1], 0], WARM);
    }
  }
}

/** A lion led by a child, on its block. */
function lion(L, detail, y) {
  const n = detail > 2 ? 8 : 5;
  box(L, 'trim', [-1.7, y - 0.1, -0.75], [1.7, y + 1.45, 0.75], CREAM);
  box(L, 'trim', [-1.85, y + 1.45, -0.9], [1.85, y + 1.65, 0.9], CREAM, true);
  const Y = y + 1.65;
  beam(L, 'trim', [-1.2, Y + 0.75, 0], [0.75, Y + 1.15, 0], 0.72, 0.8, PALE);
  sphere(L, 'trim', [1, Y + 1.5, 0], [0.62, 0.7, 0.56], PALE, n, detail > 2 ? 5 : 3);
  if (detail < 3) return;
  sphere(L, 'trim', [1.5, Y + 1.5, 0], [0.34, 0.32, 0.3], PALE, 6, 4);
  for (const [a, b] of [[-1.05, 0.26], [-1.05, -0.26], [0.7, 0.26], [0.7, -0.26]]) beam(L, 'trim', [a, Y + 0.8, b], [a + 0.12, Y, b], 0.26, 0.26, PALE);
  beam(L, 'trim', [-1.2, Y + 0.95, 0], [-1.5, Y + 0.1, 0.1], 0.14, 0.14, PALE);
  figure(L, 'trim', 1.05, Y, 0.62, 1.5, PALE, { n: 7, turn: 2.6, lift: 0.05 });
}

/** A pylon: high base, square shaft with a column at each corner, entablature and the gilded Fame. */
function pylon(out, detail, e, s) {
  const L = stand(out, e, s, ...PYLON),
    y = deckY(e * PYLON[0]) + 0.12,
    up = (rows) => rows.map(([h, w]) => [y + h, w]);
  if (detail < 2) {
    shaft(L, 'trim', 0, 0, up([[-0.3, 3.1], [3.5, 2.95], [4.5, 2.3], [14.8, 2.25]]), PALE, false);
    shaft(L, 'trim', 0, 0, up([[14.8, 2.35], [16.4, 2.4], [16.9, 3.35]]), PALE);
    shaft(L, 'trim', 0, 0, up([[16.9, 2.3], [17.7, 2.25]]), CREAM);
    fame(L, detail, y + 17.7);
    return;
  }
  shaft(L, 'trim', 0, 0, up(detail > 2
    ? [[-0.4, 3.3], [0.5, 3.3], [0.62, 3.12], [1, 2.95], [3.1, 2.88], [3.2, 3.1], [3.55, 3.2], [3.75, 3.2], [3.85, 2.9], [4.45, 2.62], [4.5, 2.5]]
    : [[-0.4, 3.3], [0.6, 3.25], [1, 2.95], [3.2, 2.9], [3.3, 3.2], [3.75, 3.2], [4.5, 2.55]]), PALE);
  shaft(L, 'trim', 0, 0, up([[4.4, 1.92], [15, 1.88]]), CREAM, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) ionic(L, detail, a * 1.72, b * 1.72, y + 4.5, y + 14.8, 0.6, [1, 0]);
  shaft(L, 'trim', 0, 0, up(detail > 2
    ? [[14.8, 2.38], [15.35, 2.42], [15.4, 2.3], [16.1, 2.3], [16.2, 2.55], [16.45, 2.62], [16.5, 3.3], [16.85, 3.42], [16.95, 3.42]]
    : [[14.8, 2.38], [15.4, 2.38], [16.1, 2.32], [16.5, 3.3], [16.95, 3.42]]), PALE);
  lathe(L, 'trim', [0, 0], [[y + 14.8, 0.5, 0.5], [y + 14.79, 2.38 * Math.SQRT2, 2.38 * Math.SQRT2]], 4, PALE, { rotation: Math.PI / 4, capTop: false });
  shaft(L, 'trim', 0, 0, up([[16.9, 2.32], [17.6, 2.32], [17.75, 2.2]]), CREAM);
  // Trophies on the shaft, masks and shields on the base.
  for (const [origin, along] of [[[0, 1.9], [1, 0]], [[0, -1.9], [-1, 0]], [[1.9, 0], [0, -1]], [[-1.9, 0], [0, 1]]]) {
    const F = facade(origin, along);
    plate(L, 'trim', F, 0, y + 11.3, 0.62, 0.95, -0.05, 0.2, detail > 2 ? 10 : 5, PALE);
    const W = facade([origin[0] * 1.54, origin[1] * 1.54], along);
    plate(L, 'trim', W, 0, y + 2.05, 0.75, 0.9, -0.05, 0.3, detail > 2 ? 9 : 5, CREAM);
    if (detail < 3) continue;
    boss(L, 'trim', F, 0, y + 11.35, 0.42, 0.7, 0.2, 0.14, 8, CREAM);
    plate(L, 'trim', F, 0, y + 12.75, 0.33, 0.5, -0.05, 0.36, 8, PALE);
    for (const [h, r] of [[9.95, 0.42], [9.2, 0.3], [8.6, 0.2]]) plate(L, 'trim', F, 0, y + h, r, 0.42, -0.05, 0.14, 6, PALE);
    boss(L, 'trim', W, 0, y + 2.1, 0.5, 0.62, 0.3, 0.25, 7, PALE);
    for (const u of [-1, 1]) swag(L, 'trim', { P: (p, h, d) => W.P(p, h, d - 0.3) }, ...(u > 0 ? [0.6, 1.95] : [-1.95, -0.6]), y + (u > 0 ? 2.3 : 2.5), y + (u > 0 ? 2.5 : 2.3), 0.5, 0.3, 4, 5, CREAM);
  }
  // The seated France on the side away from the river.
  shaft(L, 'trim', 3.3, 0, up(detail > 2 ? [[-0.4, 1.95], [0.6, 1.9], [1, 1.7], [3.2, 1.65], [3.3, 1.85], [3.75, 1.9]] : [[-0.4, 1.95], [3.2, 1.7], [3.3, 1.9], [3.75, 1.9]]), PALE);
  seated(L, detail, 3.5, y + 3.75);
  fame(L, detail, y + 17.75);
}

/** A woman enthroned, about 4 m tall. */
function seated(L, detail, x, y) {
  const n = detail > 2 ? 9 : 5;
  lathe(L, 'trim', [x, 0], [[y, 1.35, 1.35], [y + 0.5, 1.25, 1.3], [y + 1.5, 0.95, 1], [y + 1.75, 0.55, 0.62]], n, CREAM);
  lathe(L, 'trim', [x - 0.3, 0], [[y + 1.6, 0.6, 0.66], [y + 2.5, 0.52, 0.72], [y + 2.95, 0.3, 0.4], [y + 3.1, 0.18, 0.18]], n, CREAM);
  sphere(L, 'trim', [x - 0.25, y + 3.42, 0], [0.31, 0.4, 0.3], CREAM, detail > 2 ? 8 : 4, detail > 2 ? 5 : 3);
  if (detail < 3) return;
  for (const b of [-1, 1]) {
    beam(L, 'trim', [x - 0.2, y + 1.7, b * 0.35], [x + 0.95, y + 1.65, b * 0.45], 0.5, 0.5, CREAM);
    beam(L, 'trim', [x + 0.9, y + 1.75, b * 0.45], [x + 1.05, y + 0.3, b * 0.5], 0.42, 0.42, CREAM);
    beam(L, 'trim', [x - 0.25, y + 2.7, b * 0.6], [x + 0.35, y + 2.0, b * 1.05], 0.28, 0.28, CREAM);
  }
  beam(L, 'gold', [x + 0.45, y + 1.4, 1.1], [x + 0.35, y + 3.7, 1.2], 0.1, 0.1, GOLD);
}

/** Pegasus rearing away from the river, held by a Fame. */
function fame(L, detail, y) {
  if (detail < 2) {
    lathe(L, 'gold', [0, 0], [[y, 1.7, 1.7], [y + 1.2, 1.1, 1.1], [y + 2.9, 2.2, 1.2], [y + 5.4, 0, 0]], detail ? 6 : 4, GOLD, { capTop: false });
    return;
  }
  const fine = detail > 2,
    G = GOLD,
    P = (a, h, b) => [a, y + 0.9 + h, b];
  shaft(L, 'gold', 0, 0, [[y - 0.05, 1.95], [y + 0.35, 1.75], [y + 0.5, 1.5], [y + 0.9, 1.45]], G);
  lathe(L, 'gold', [-0.1, 0], [[y + 0.9, 1.45, 1.1], [y + 1.4, 1.2, 0.9], [y + 2.1, 0.35, 0.3]], fine ? 8 : 5, G);
  const m = fine ? 7 : 4,
    B = -0.28;
  const tube = (list, radii, sides = m) => limb(L, 'gold', list.map((p) => P(...p)), radii, sides, G);
  tube([[-1.45, 1.95, B], [-0.95, 2.1, B], [0, 2.25, B], [0.75, 2.75, B], [1.05, 3.2, B]], [0.24, 0.52, 0.45, 0.5, 0.26]);
  tube([[0.8, 2.95, B], [1.12, 3.7, B], [1.4, 4.3, B]], [0.44, 0.31, 0.2]);
  tube([[1.3, 4.42, B], [1.7, 4.16, B], [2.08, 3.82, B]], [0.2, 0.19, 0.1]);
  for (const b of [B - 0.27, B + 0.27]) {
    tube([[-1, 2, b], [-0.62, 1.12, b], [-1.1, 0.55, b], [-0.98, 0, b]], [0.36, 0.2, 0.12, 0.13], fine ? 6 : 3);
    tube([[0.8, 2.65, b], [1.62, 2.8 + b, b], [1.95, 2.2 + b, b], [1.8, 1.85 + b, b]], [0.26, 0.16, 0.1, 0.1], fine ? 6 : 3);
  }
  tube([[-1.4, 2.15, B], [-1.95, 2.25, B], [-2.35, 1.5, B], [-2.2, 0.85, B]], [0.1, 0.2, 0.21, 0.04], fine ? 6 : 3);
  // Wings.
  for (const b of [-1, 1]) {
    const w = b > 0 ? 0.1 : -0.6;
    const feather = (a0, h0, a1, h1, wide, out2) =>
      blade(L, 'gold', [P(a0, h0, w), P(a0 - 0.5, h0 - 0.1, w), P(a1 - wide, h1 - 0.25, w + b * out2), P(a1, h1, w + b * out2)], 0.05, G);
    if (fine) {
      feather(0.8, 3.15, -0.05, 5.25, 0.6, 0.7);
      feather(0.65, 3.05, -0.7, 5.05, 0.62, 0.86);
      feather(0.45, 2.92, -1.25, 4.65, 0.55, 1.0);
      feather(0.25, 2.8, -1.7, 4.1, 0.45, 1.12);
    } else feather(0.7, 3.05, -0.8, 5, 1, 0.9);
  }
  // The Fame beside the horse, trumpet or sword raised.
  figure(L, 'gold', 0.75, y + 1.35, 0.72, 3.5, G, { n: fine ? 8 : 5, turn: 0.2, lift: 0.3 });
  if (fine) tube([[1.45, 4.35, 0.85], [1.05, 5.15, 0.95]], [0.05, 0.03], 4);
}

// ------------------------------------------------------------------------------ the levels

/** The far silhouette: deck, arch and four gilded pylons. */
function skyline(out) {
  deck(out, 0);
  for (const s of [-1, 1]) front(out, 0, s);
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      abutment(out, 0, e, s);
      pylon(out, 0, e, s);
    }
}
function model(out, detail) {
  if (!detail) return skyline(out);
  deck(out, detail);
  ribs(out, detail);
  for (const s of [-1, 1]) front(out, detail, s);
  lamps(out, detail);
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      abutment(out, detail, e, s);
      pylon(out, detail, e, s);
    }
}

export const raw = {
  skyline: (out) => model(out, 0),
  district: (out) => model(out, 1),
  street: (out) => model(out, 2),
  closeup: (out) => model(out, 3),
};
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['trim'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['trim'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['trim'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['trim'] });
