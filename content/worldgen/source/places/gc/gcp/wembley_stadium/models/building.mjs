/**
 * Wembley Stadium as it stands since 2007: the white lattice arch, 315 m from foot to foot and 133 m high, leaning
 * 22 degrees back to the north, away from the pitch; the northern roof, a grey crescent with a pale inner strip that hangs from it by
 * cables at seven masts; the southern roof in two levels with the movable sections parked at its ends; the long
 * trusses that cross the open pitch; the ring of white tube lattice that carries the roofs on V-shaped struts; the
 * bowl with its three red tiers; the wall below in bays of metal panels, louvres and dark glass; and on the
 * north side the glazed front with its screens, the raised concourse, its bridge and the Olympic Steps.
 *
 * Frame (footprint.json): the centre spot is the origin, +X runs east along the pitch and +Z south, so the arch and Olympic
 * Way lie at -Z. Y = 0 is the ground beside the walls. The outer wall follows the mapped outline as a smooth curve
 * (`rim`, angles from east round by the south); roof edges, trusses, masts and bays are taken from the aerial
 * photograph named in the sources, whose camera was solved from the arch and the outline.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  white: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.05 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  seats: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.1 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inSteel = (hex) => shows(hex, [0.91, 0.91, 0.91]);
const inRoof = (hex) => shows(hex, [0.72, 0.75, 0.76]);
const inConcrete = (hex) => shows(hex, [0.71, 0.71, 0.68]);

/** The arch: the whitest thing for miles, clean of the texture's stains, a touch blue against the World's warm light. */
const ARCH = rgb('eef4fc'),
  ARCH2 = rgb('dbe4ee');
const WHITE = inSteel('f3f4f2'),
  SHADED = inSteel('d5dadd'),
  PANEL = inSteel('8f969a'),
  PANEL2 = inSteel('838a8f'),
  FRAME = inSteel('59646a'),
  FIN = inSteel('dfe3e1'),
  EDGE = inSteel('c6cbcc'),
  TEAL = inSteel('1c9a9c'),
  BRONZE = inSteel('5e4a38'),
  CANOPY = inSteel('2bb3a4');
const GREY = inRoof('7f878c'),
  GREY2 = inRoof('757d82'),
  DECK = inRoof('80868a'),
  SILVER = inRoof('c9ced0'),
  CREAM = inRoof('d3c8a4'),
  SOFFIT = inRoof('8d9294');
const CONCRETE = inConcrete('bdb9b0'),
  PAVING = inConcrete('b5b1a8'),
  STEP = inConcrete('a9a69e'),
  WALLING = inConcrete('a7a39a');
const RED = rgb('c21f2b'),
  RED2 = rgb('ad1b26'),
  ROSE = rgb('bd6c69'),
  AISLE = rgb('c9b993'),
  FRONT = rgb('d2d4d0'),
  TURF = rgb('3f7a34'),
  TURF2 = rgb('4a8a3b'),
  APRON = rgb('4d5350'),
  LINE = rgb('eef0ea');
const GLASS = rgb('46565c'),
  DARK = rgb('2b3438'),
  GREEN = rgb('9dbdb0'),
  SCREEN = rgb('1d3450'),
  SCREEN2 = rgb('27607f'),
  BOX = rgb('6f8d92');

const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
const mix = (a, b, t) => a + (b - a) * t;

/** The outer wall's distance from the centre spot by angle (0 east, 90 south, 180 west, 270 north). */
const WAVES = [
  [145.55, 0],
  [-2.37, -8.6],
  [2.55, -0.86],
  [-0.49, 2.14],
  [-1.51, -0.43],
  [-0.11, -0.77],
];
const radius = (a) => WAVES.reduce((sum, [c, s], n) => sum + c * Math.cos(n * a) + s * Math.sin(n * a), 0);
const rim = (a, k = 1) => {
  const r = radius(a) * k;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const at = ([x, z], y) => [x, y, z];

// ------------------------------------------------------------------------------------- vocabulary

/** A straight tube from a to b; closed at the ends only where it stands free (`ends`), as most meet another. */
function tube(out, slot, a, b, w, sides, color, ends = false) {
  const d = b.map((v, i) => v - a[i]),
    len = Math.hypot(...d);
  if (len < 0.05) return;
  const t = d.map((v) => v / len);
  const h = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]];
  const ul = Math.hypot(...u);
  u = u.map((v) => v / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const p = (o, i) => {
    const q = ((i + 0.5) / sides) * TAU,
      c = (Math.cos(q) * w) / 2,
      s = (Math.sin(q) * w) / 2;
    return o.map((n, k) => n + u[k] * c + v[k] * s);
  };
  for (let i = 0; i < sides; i++) quad4(out, slot, p(a, i), p(a, i + 1), p(b, i + 1), p(b, i), color);
  if (!ends) return;
  const ring = Array.from({ length: sides }, (_, i) => i);
  fan(out, slot, ring.map((i) => p(b, i)), color);
  fan(out, slot, ring.map((i) => p(a, i)).reverse(), color);
}

/** A strip between two curves over the same angles, each a function giving [x, y, z]. */
function band(out, slot, a0, a1, n, low, high, color, flip = false) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => mix(a0, a1, k / n));
    const q = [low(a), high(a), high(b), low(b)];
    quad4(out, slot, ...(flip ? q.reverse() : q), typeof color === 'function' ? color(i, (a + b) / 2) : color);
  }
}

// ------------------------------------------------------------------------------------------ the arch

const LEAN = rad(22),
  HALF = 155.2,
  RISE = 139.9; // of the tube's centre line, in its own leaning plane
const BOW = (HALF * HALF + RISE * RISE) / (2 * RISE),
  SWEEP = Math.asin(HALF / BOW);
/** The centre line at t (-1 west foot, 1 east foot), with the two directions across the tube. */
function spine(t) {
  const a = t * SWEEP,
    s = BOW * Math.cos(a) - (BOW - RISE);
  const up = [0, Math.cos(LEAN), -Math.sin(LEAN)];
  return {
    o: [BOW * Math.sin(a), s * up[1], -50.5 + s * up[2]],
    n: [Math.sin(a), Math.cos(a) * up[1], Math.cos(a) * up[2]],
    m: [0, Math.sin(LEAN), Math.cos(LEAN)],
  };
}
/** Point on the lattice: t along, angle round the tube, which thins to a point at either foot. */
function onArch(t, a, k = 1) {
  const { o, n, m } = spine(t);
  const thin = Math.min(1, (1 - Math.abs(t)) / 0.13);
  const r = mix(0.55, 3.6, Math.sqrt(thin)) * k;
  return o.map((v, i) => v + r * (Math.cos(a) * n[i] + Math.sin(a) * m[i]));
}

function arch(out, detail) {
  if (detail < 2) {
    // From afar the lattice reads as one white tube, its facets a little lighter and darker.
    const n = pick(detail, 20, 26),
      m = pick(detail, 5, 8);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const [t, u] = [i, i + 1].map((k) => mix(-1, 1, k / n)),
          [a, b] = [j, j + 1].map((k) => (k / m) * TAU);
        quad4(out, 'white', onArch(t, a, 0.93), onArch(t, b, 0.93), onArch(u, b, 0.93), onArch(u, a, 0.93), (i + j) % 2 ? ARCH : ARCH2);
      }
  } else {
    const chords = pick(detail, 0, 0, 8, 12),
      bays = pick(detail, 0, 0, 26, 46),
      fat = pick(detail, 0, 0, 0.95, 0.66),
      slim = pick(detail, 0, 0, 0.62, 0.42);
    const T = (i) => mix(-1, 1, i / bays);
    const A = (j) => ((j + 0.5) / chords) * TAU;
    for (let i = 0; i < bays; i++)
      for (let j = 0; j < chords; j++) {
        tube(out, 'white', onArch(T(i), A(j)), onArch(T(i + 1), A(j)), fat, detail === 3 ? 4 : 3, ARCH);
        // One brace to a field, turning over at every ring, so that they wind round the arch in lozenges.
        if (i === 0 || i === bays - 1) continue;
        const [p, q] = (i + j) % 2 ? [j, j + 1] : [j + 1, j];
        tube(out, 'white', onArch(T(i), A(p)), onArch(T(i + 1), A(q)), slim, 3, ARCH);
      }
    for (let i = 1; i < bays; i += detail === 3 ? 1 : 2)
      for (let j = 0; j < chords; j++) tube(out, 'white', onArch(T(i), A(j), 0.97), onArch(T(i), A(j + 1), 0.97), slim, 3, ARCH);
  }
  for (const s of [-1, 1]) {
    const { o } = spine(s);
    lathe(out, 'concrete', [o[0], o[2]], detail === 0 ? [[-1.6, 3, 3], [2, 1.4, 1.4]] : [[-1.6, 3.4, 3.4], [0.4, 3.4, 3.4], [0.45, 1.9, 1.9], [2.6, 0.9, 0.9]], pick(detail, 4, 8, 10, 16), detail < 2 ? CONCRETE : TEAL);
  }
}

// ----------------------------------------------------------------------------- roofs, ring and trusses

const WALL_TOP = 33;
/** Height of the ring's upper edge: lowest on the south side, highest on the north. */
const ringTop = (a) => 46.2 - 3.4 * Math.sin(a) + 0.5 * Math.cos(2 * a);
const RING = 0.962;

/** Edges of the northern roof by x: outer on the ring, between grey and pale, and over the seats. */
const NORTH_IN = (x) => -(8 + 71 * (1 - (x / 133) ** 2)),
  NORTH_MID = (x) => -(13 + 90 * (1 - (x / 136) ** 2)),
  SOUTH_IN = (x) => 57 - 42 * (x / 132) ** 2;
/** Where the line at x meets the ring, north (-1) or south (1). */
function ringAt(x, sign) {
  let lo = 0,
    hi = Math.PI;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (rim(sign * m, RING)[0] > x) lo = m;
    else hi = m;
  }
  const a = (sign * (lo + hi)) / 2;
  return { a, z: rim(a, RING)[1], y: ringTop(a) };
}

/** Heights over the northern roof, across from the ring (0) to the inner edge (1). */
const northY = (x, t) => mix(ringAt(x, -1).y, 51.6 - 5.5 * (x / 133) ** 2, Math.sin((t * Math.PI) / 2));

function northRoof(out, detail) {
  const n = pick(detail, 8, 16, 26, 48),
    rows = pick(detail, 1, 1, 2, 4);
  const X = (i) => 131 * Math.sin(mix(-1, 1, i / n) * Math.PI * 0.5);
  const cols = Array.from({ length: n + 1 }, (_, i) => {
    const x = X(i),
      edge = ringAt(x, -1);
    const mid = Math.min(NORTH_MID(x), -9),
      inner = Math.max(NORTH_IN(x), mid + 0.6);
    return { x, z: [edge.z, mid, inner], y: [edge.y, northY(x, 0.72), northY(x, 1)] };
  });
  const p = (c, t) => {
    // t 0..1 over the grey part, 1..2 over the pale strip.
    const [i, f] = t < 1 ? [0, t] : [1, t - 1];
    return [c.x, t < 1 ? northY(c.x, t * 0.72) : mix(c.y[1], c.y[2], f), mix(c.z[i], c.z[i + 1], f)];
  };
  for (let i = 0; i < n; i++) {
    const [c, d] = [cols[i], cols[i + 1]];
    const sheet = (t0, t1, color) => quad4(out, 'roof', p(c, t1), p(d, t1), p(d, t0), p(c, t0), color);
    for (let j = 0; j < rows; j++) sheet(j / rows, (j + 1) / rows, i % 2 ? GREY : GREY2);
    sheet(1, 2, CREAM);
    // Edge over the seats and the underside, a metre and a half lower.
    const drop = ([x, y, z]) => [x, y - 1.6, z];
    quad4(out, 'steel', drop(p(c, 2)), drop(p(d, 2)), p(d, 2), p(c, 2), EDGE);
    quad4(out, 'roof', drop(p(c, 0)), drop(p(d, 0)), drop(p(d, 2)), drop(p(c, 2)), SOFFIT);
    if (detail === 3 && i % 2 === 0) {
      // Standing ribs down the grey sheets.
      const q = (t) => p(c, t).map((v, k) => (k === 1 ? v + 0.14 : v));
      tube(out, 'roof', q(0.02), q(1), 0.4, 3, GREY);
    }
  }
}

function southRoof(out, detail) {
  const n = pick(detail, 4, 12, 18, 30);
  const X = (i) => mix(-122, 122, i / n);
  // Inner band, higher, then a step down to the outer band that runs to the ring.
  const cols = Array.from({ length: n + 1 }, (_, i) => {
    const x = X(i),
      edge = ringAt(x, 1),
      z0 = SOUTH_IN(x),
      z1 = Math.min(z0 + 24, mix(z0, edge.z, 0.6));
    return { x, z: [z0, z1, edge.z], y: [49.6, 48.3, 46.2, edge.y + 0.2] };
  });
  for (let i = 0; i < n; i++) {
    const [c, d] = [cols[i], cols[i + 1]];
    const tone = i % 2 ? GREY : GREY2;
    const P = (k, z, y) => [k.x, k.y[y], k.z[z]];
    quad4(out, 'roof', P(c, 1, 1), P(d, 1, 1), P(d, 0, 0), P(c, 0, 0), tone);
    quad4(out, 'roof', P(c, 2, 3), P(d, 2, 3), P(d, 1, 2), P(c, 1, 2), i % 2 ? GREY2 : GREY);
    quad4(out, 'steel', P(c, 1, 2), P(d, 1, 2), P(d, 1, 1), P(c, 1, 1), EDGE);
    // Edge toward the pitch and the underside.
    const low = 1.8,
      L = (k) => [k.x, k.y[0] - low, k.z[0]],
      M = (k) => [k.x, k.y[3] - low, k.z[2]];
    quad4(out, 'steel', L(d), L(c), P(c, 0, 0), P(d, 0, 0), EDGE);
    quad4(out, 'roof', L(c), L(d), M(d), M(c), SOFFIT);
  }
  // The sections parked at the ends, silver, lying over the southern roof and out past the ring.
  for (const [ring, y] of [
    [[[56, 53], [134, 34], [136, 86], [112, 99], [57, 108]], 51],
    [[[-94, 41], [-97, 99], [-126, 88], [-151, 62], [-146, 18]], 51],
  ]) {
    const top = ring.map(([x, z]) => [x, y - (z - 40) * 0.035, z]),
      low = top.map(([x, h, z]) => [x, h - 3.1, z]);
    const m = ring.length,
      area = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % m][1] - ring[(i + 1) % m][0] * z, 0);
    const order = area > 0 ? [...Array(m).keys()].reverse() : [...Array(m).keys()];
    for (let i = 1; i + 1 < m; i++) {
      tri(out, 'roof', top[order[0]], top[order[i]], top[order[i + 1]], SILVER);
      tri(out, 'roof', low[order[0]], low[order[i + 1]], low[order[i]], SOFFIT);
    }
    order.forEach((i, k) => {
      const j = order[(k + 1) % m];
      quad4(out, 'steel', low[i], low[j], top[j], top[i], PANEL2);
    });
    if (detail === 3) {
      const [x0, x1] = [Math.min(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[0]))];
      for (let i = 1; i < 9; i++) {
        // Joints of the sheeting, a hand high.
        const x = mix(x0, x1, i / 9),
          zs = [];
        ring.forEach(([ax, az], k) => {
          const [bx, bz] = ring[(k + 1) % m];
          if (ax > x !== bx > x) zs.push(az + ((bz - az) * (x - ax)) / (bx - ax));
        });
        if (zs.length < 2) continue;
        const [za, zb] = [Math.min(...zs) + 0.4, Math.max(...zs) - 0.4];
        tube(out, 'roof', [x, y - (za - 40) * 0.035 + 0.05, za], [x, y - (zb - 40) * 0.035 + 0.05, zb], 0.36, 3, SILVER);
      }
    }
  }
}

function ring(out, detail) {
  const inner = (a, y) => at(rim(a, RING - 0.03), y),
    outer = (a, y) => at(rim(a, RING + 0.004), y);
  if (detail < 2) {
    // A white band with the light showing through under it.
    const n = pick(detail, 14, 44);
    band(out, 'steel', 0, TAU, n, (a) => outer(a, ringTop(a) - 3.6), (a) => outer(a, ringTop(a)), WHITE);
    band(out, 'steel', 0, TAU, n, (a) => outer(a, ringTop(a)), (a) => at(rim(a, RING - 0.05), ringTop(a) - 1.2), WHITE);
    band(out, 'glass', 0, TAU, n, (a) => at(rim(a, RING - 0.012), WALL_TOP - 0.2), (a) => outer(a, ringTop(a) - 3.6), detail ? (i) => (i % 2 ? DARK : BOX) : BOX);
    return;
  }
  const n = pick(detail, 0, 0, 56, 116),
    w = pick(detail, 0, 0, 0.95, 0.7),
    d = pick(detail, 0, 0, 0.6, 0.42),
    sides = 3;
  const A = (i) => (i / n) * TAU;
  const lower = (a) => at(rim(a, RING - 0.008), ringTop(a) - 4.1);
  for (let i = 0; i < n; i++) {
    const [a, b] = [A(i), A(i + 1)],
      m = (a + b) / 2;
    tube(out, 'steel', outer(a, ringTop(a)), outer(b, ringTop(b)), w, detail === 3 ? 4 : sides, WHITE);
    tube(out, 'steel', inner(a, ringTop(a) + 0.1), inner(b, ringTop(b) + 0.1), w * 0.8, sides, WHITE);
    tube(out, 'steel', lower(a), lower(b), w, detail === 3 ? 4 : sides, WHITE);
    tube(out, 'steel', outer(a, ringTop(a)), lower(m), d, sides, WHITE);
    tube(out, 'steel', lower(m), outer(b, ringTop(b)), d, sides, WHITE);
    if (detail < 3) continue;
    tube(out, 'steel', inner(a, ringTop(a) + 0.1), lower(m), d, sides, WHITE);
    tube(out, 'steel', lower(m), inner(b, ringTop(b) + 0.1), d, sides, WHITE);
    tube(out, 'steel', outer(a, ringTop(a)), inner(b, ringTop(b) + 0.1), d, sides, WHITE);
  }
  // The V-struts under it, standing on the edge of the bowl.
  const v = pick(detail, 0, 0, 34, 58);
  for (let i = 0; i < v; i++) {
    const a = ((i + 0.5) / v) * TAU,
      s = (TAU / v) * 0.32,
      foot = at(rim(a, RING - 0.016), WALL_TOP - 0.2);
    for (const q of [-s, s]) tube(out, 'steel', foot, lower(a + q), pick(detail, 0, 0, 0.9, 0.72), detail === 3 ? 4 : 3, WHITE);
  }
}

/** Heads of the masts on the northern roof and the lines of the trusses that run south from them. */
const MASTS = [-117, -81, -46, -10, 26, 62, 98];
/** x at the north and south end; those with only one x lie over the southern roof and stop at its edge. */
const TRUSSES = [
  [-117, -110],
  [-81, -84],
  [-60],
  [-27],
  [-9],
  [28],
  [62, 67],
  [98, 102],
];

function truss(out, x0, x1, detail) {
  // A shallow bow of three tubes down to the ring: from the northern roof's edge over the opening, or on the southern roof only.
  const short = x1 === undefined,
    to = x1 ?? x0,
    z0 = short ? SOUTH_IN(x0) + 5 : NORTH_IN(x0) - 3,
    end = ringAt(to, 1),
    z1 = end.z - 1;
  const top = (t) => [mix(x0, to, t), mix(short ? 53.4 : 51.8, end.y + 1.4, t) + (short ? 1.6 : 5.2) * Math.sin(Math.PI * t), mix(z0, z1, t)];
  const low = (t, s) => [mix(x0, to, t) + s, mix(short ? 50.6 : 50.2, end.y + 0.5, t) + (short ? 0.3 : 1.4) * Math.sin(Math.PI * t), mix(z0, z1, t)];
  const n = short ? pick(detail, 1, 2, 5, 9) : pick(detail, 1, 4, 10, 18);
  const w = pick(detail, 0.9, 1, 0.85, 0.62);
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n],
      m = (a + b) / 2;
    tube(out, 'steel', top(a), top(b), w, 3, WHITE, detail < 2 || i === 0 || i === n - 1);
    if (detail < 2) continue;
    for (const s of detail === 3 ? [-1.5, 1.5] : [0]) {
      tube(out, 'steel', low(a, s), low(b, s), w * 0.8, 3, WHITE, i === 0 || i === n - 1);
      tube(out, 'steel', top(a), low(m, s), w * 0.6, 3, WHITE);
      tube(out, 'steel', low(m, s), top(b), w * 0.6, 3, WHITE);
    }
  }
}

function hanging(out, detail) {
  for (const [x0, x1] of TRUSSES) truss(out, x0, x1, detail);
  // Masts: a post and two legs on the pale strip; cables from their heads to the arch and back to the ring.
  const cable = pick(detail, 0, 0.5, 0.36, 0.2);
  MASTS.forEach((x, k) => {
    const zi = NORTH_IN(x),
      zm = Math.min(NORTH_MID(x), zi - 4);
    const head = [x, 59 - 3 * (x / 133) ** 2, mix(zi, zm, 0.75)];
    const base = (dx, t) => [x + dx, northY(x, mix(1, 0.72, t)) + 0.1, mix(zi, zm, t)];
    if (detail >= 2) {
      const w = detail === 3 ? 0.6 : 0.85;
      tube(out, 'steel', base(0, 0), head, w, detail === 3 ? 4 : 3, WHITE, true);
      tube(out, 'steel', base(-9, 0.55), head, w, detail === 3 ? 4 : 3, WHITE, true);
      tube(out, 'steel', base(9, 0.9), head, w * 0.7, 3, WHITE, true);
      const back = ringAt(x * 1.04, -1);
      tube(out, 'steel', head, [x * 1.04, back.y + 0.3, back.z + 1], cable, 3, WHITE, true);
    }
    // Two or three stays fan up to the arch from every head.
    const reach = detail === 3 ? [-0.13, 0, 0.13] : detail === 2 ? [-0.1, 0.1] : [0];
    if (detail >= 1)
      for (const s of reach) {
        const t = Math.max(-0.86, Math.min(0.86, x / 138 + s));
        tube(out, 'steel', head, onArch(t, Math.PI, 0.96), cable, 3, SHADED, true);
      }
    // Backstays from the arch to the ring's northern edge.
    if (detail === 3 && k % 2 === 0)
      for (const s of [-0.06, 0.06]) {
        const t = x / 142 + s,
          b = ringAt(x * 0.94, -1);
        tube(out, 'steel', [x * 0.94, b.y + 0.4, b.z + 0.8], onArch(t, Math.PI, 0.96), cable, 3, SHADED, true);
      }
  });
}

// ------------------------------------------------------------------------------------------- the wall

/** Bays of the wall by angle: kind, from, to. Kinds: sign, pane, panel, fins, glass. */
const BAYS = [
  ['glass', -34, 8],
  ['pane', 8, 16],
  ['panel', 16, 27],
  ['fins', 27, 54],
  ['panel', 54, 68],
  ['pane', 68, 78],
  ['panel', 78, 90],
  ['fins', 90, 106],
  ['panel', 106, 113],
  ['pane', 113, 119],
  ['sign', 119, 138],
  ['panel', 138, 149],
  ['pane', 149, 158],
  ['panel', 158, 168],
  ['glass', 168, 214],
  ['front', 214, 326],
];
const BASE = 6.4;

function wall(out, detail) {
  const n = pick(detail, 16, 48, 84, 144);
  const lean = (y) => 1 - 0.0011 * Math.max(0, y - BASE);
  const face = (a, y, d = 0) => {
    const r = radius(a) * lean(y) + d;
    return [r * Math.cos(a), y, r * Math.sin(a)];
  };
  // The flat roof behind the wall's head, up to the foot of the bowl under the ring.
  band(out, 'roof', 0, TAU, n, (a) => at(rim(a, RING - 0.05), WALL_TOP + 0.9), (a) => face(a, WALL_TOP), DECK, true);
  if (detail >= 2) {
    band(out, 'steel', 0, TAU, n, (a) => face(a, WALL_TOP - 1.7, 0.5), (a) => face(a, WALL_TOP + 0.15, 0.5), FIN);
    band(out, 'steel', 0, TAU, n, (a) => face(a, WALL_TOP + 0.15, 0.5), (a) => face(a, WALL_TOP + 0.15, -0.2), FIN);
    band(out, 'steel', 0, TAU, n, (a) => face(a, WALL_TOP - 1.7, -0.1), (a) => face(a, WALL_TOP - 1.7, 0.5), FIN);
  }
  for (const [kind, from, to] of BAYS) {
    const [a0, a1] = [rad(from), rad(to)],
      m = Math.max(1, Math.round((n * (to - from)) / 360));
    const strip = (slot, y0, y1, color, d = 0) => band(out, slot, a0, a1, m, (a) => face(a, y0, d), (a) => face(a, y1, d), color);
    const top = detail >= 2 ? WALL_TOP - 1.7 : WALL_TOP;
    if (kind === 'panel' || kind === 'sign') {
      strip('concrete', -1.6, BASE, CONCRETE);
      if (detail < 2) strip('steel', BASE, top, kind === 'sign' ? TEAL : PANEL);
      else {
        strip('steel', BASE, top, kind === 'sign' ? (i) => (i < 1 ? PANEL : TEAL) : (i) => (i % 2 ? PANEL : PANEL2));
        if (detail === 3 && kind === 'panel') for (let y = BASE + 4.2; y < top - 1; y += 4.2) strip('steel', y, y + 0.35, PANEL2, 0.1);
        if (detail === 3 && kind === 'panel') strip('glass', 1, 3.6, (i) => (i % 3 === 1 ? DARK : WALLINGS), 0.12);
      }
      continue;
    }
    // Elsewhere the ground floor is open, the wall above standing on white columns.
    const set = detail >= 2 ? -4.5 : 0;
    strip('glass', -1.6, BASE, DARK, set);
    if (detail >= 2) {
      band(out, 'concrete', a0, a1, m, (a) => face(a, BASE, set), (a) => face(a, BASE, 0), WALLING, true);
      for (const a of [a0, a1]) {
        const [p, q] = [face(a, 0, set), face(a, 0, 0)];
        const s = [
          [p[0], -1.6, p[2]],
          [q[0], -1.6, q[2]],
          [q[0], BASE, q[2]],
          [p[0], BASE, p[2]],
        ];
        quad4(out, 'concrete', ...(a === a0 ? s.reverse() : s), CONCRETE);
      }
      if (kind !== 'front') {
        const c = Math.max(2, Math.round((to - from) / (detail === 3 ? 2.6 : 5)));
        for (let i = 0; i < c; i++) {
          const p = face(mix(a0, a1, (i + 0.5) / c), 0, -1);
          lathe(out, 'steel', [p[0], p[2]], [[-1.6, 0.5, 0.5], [BASE + 0.1, 0.5, 0.5]], detail === 3 ? 8 : 4, FIN, { capTop: false });
        }
      }
    }
    if (kind === 'fins') {
      strip('glass', BASE, top, detail < 2 ? BOX : (i) => (i % 5 === 1 ? GREEN : GLASS));
      const k = pick(detail, 0, 2, 4, 7);
      for (let j = 0; j < k; j++) {
        const y = mix(BASE + 1, top - 2, (j + 0.5) / k),
          h = pick(detail, 0, 1.8, 0.9, 0.62);
        strip('steel', y, y + h, FIN, detail < 2 ? 0.2 : 0.75);
        if (detail === 3) {
          band(out, 'steel', a0, a1, m, (a) => face(a, y + h, 0.75), (a) => face(a, y + h, 0), FIN);
          band(out, 'steel', a0, a1, m, (a) => face(a, y, 0), (a) => face(a, y, 0.75), SHADED);
        }
      }
      continue;
    }
    strip('glass', BASE, top, kind === 'pane' ? DARK : (i) => (detail >= 2 && i % 7 === 3 ? BOX : GLASS));
    if (detail < 2) {
      strip('steel', 14.5, 15.6, FIN, 0.15);
      strip('steel', 23.5, 24.6, FIN, 0.15);
      continue;
    }
    // Floors as white bands, slim uprights between them.
    for (const y of detail === 3 ? [BASE, 12.2, 18.2, 24.4] : [BASE, 15, 24]) strip('steel', y, y + (y === BASE ? 0.9 : 0.5), y === BASE ? FIN : EDGE, 0.18);
    const u = Math.round((to - from) / pick(detail, 0, 0, 3.2, 1.35));
    for (let i = 0; i <= u; i++) {
      const a = mix(a0, a1, i / u),
        w = (i % 3 === 0 ? 0.3 : 0.16) / radius(a);
      quad4(out, 'steel', face(a + w, BASE, 0.14), face(a - w, BASE, 0.14), face(a - w, top, 0.14), face(a + w, top, 0.14), i % 3 === 0 ? PANEL2 : FRAME);
    }
  }
  // The back of the upper tier, seen between the V-struts: a cream wall leaning out.
  band(out, 'concrete', 0, TAU, n, (a) => at(rim(a, RING - 0.05), WALL_TOP + 0.6), (a) => at(rim(a, RING - 0.045), ringTop(a) - 1.6), (i) => (i % 2 ? CONCRETE : PAVING));
}
const WALLINGS = rgb('b3aea4');

/** The northern front: concourse, bridge and steps, screens and the entrance hall. */
function north(out, detail) {
  const Y = 6.6;
  // Raised concourse from the wall out to the mapped edge, a rounded triangle with the bridge at its tip.
  const edge = [[150, -84], [128, -118], [104, -146], [80, -163], [48, -180], [17, -190], [-21, -189], [-46, -179], [-78, -157], [-112, -127], [-138, -98], [-147, -78]];
  const back = [];
  const m = pick(detail, 5, 12, 22, 40);
  for (let i = 0; i <= m; i++) back.push(rim(mix(rad(214), rad(326), i / m), 0.985));
  extrude(out, 'concrete', [...edge, ...back], -3, Y, WALLING, { topColor: PAVING });
  // The bridge over the crescent road, then its solid head at the top of the steps.
  abox(out, 'concrete', [-21, 5.3, -209], [17, Y, -188.5], WALLING, { bottom: true });
  abox(out, 'concrete', [-21, -5.5, -237], [17, Y, -209], WALLING, { bottom: false });
  // The Olympic Steps: flights with landings between, down to Olympic Way.
  const flights = detail === 0 ? [[-237, Y, -268, -2.9]] : [
    [-237, Y, -245.5, 3.6],
    [-248, 3.6, -256.5, 0.4],
    [-259, 0.4, -268, -2.9],
  ];
  const [x0, x1] = [-20, 16];
  flights.forEach(([z0, y0, z1, y1], k) => {
    const s = pick(detail, 1, 1, 5, 16);
    for (let i = 0; i < s; i++) {
      const [za, zb] = [mix(z0, z1, i / s), mix(z0, z1, (i + 1) / s)],
        y = mix(y0, y1, (i + 1) / s);
      if (s === 1) quad4(out, 'concrete', [x0, y0, za], [x1, y0, za], [x1, y1, zb], [x0, y1, zb], STEP);
      else abox(out, 'concrete', [x0, -5.5, zb], [x1, y, za + 0.02], STEP, { bottom: false });
    }
    const next = flights[k + 1];
    abox(out, 'concrete', [x0, -5.5, next ? next[0] : z1 - 1], [x1, y1 + 0.01, z1 + 0.02], PAVING, { bottom: false });
    if (s === 1)
      for (const x of [x0, x1]) {
        const q = [[x, -5.5, z1], [x, y1, z1], [x, y0, z0], [x, -5.5, z0]];
        quad4(out, 'concrete', ...(x === x0 ? q.reverse() : q), WALLING);
      }
    if (detail >= 2)
      for (let i = 0; i <= 4; i++) {
        // Handrails and the walls at the sides.
        const x = mix(x0, x1, i / 4);
        tube(out, 'steel', [x, y0 + 1.1, z0], [x, y1 + 1.1, z1], detail === 3 ? 0.22 : 0.35, 3, FIN, true);
      }
  });
  if (detail < 2) {
    // Screens as one dark band over the entrance.
    const band3 = (a, b, y0, y1, d, slot, color) => {
      const k = pick(detail, 2, 4);
      band(out, slot, rad(a), rad(b), k, (q) => at(rim(q, 1 + d / 150), y0), (q) => at(rim(q, 1 + d / 150), y1), color);
    };
    band3(258, 281, 9, 28, 0.6, 'glass', SCREEN);
    band3(236, 255, 12, 27, 0.6, 'glass', SCREEN2);
    band3(284, 303, 12, 27, 0.6, 'glass', SCREEN2);
    return;
  }
  // Parapet along the concourse and the bridge.
  const line = [...edge.slice(0, 6), [17, -237], [-21, -237], ...edge.slice(6)];
  for (let i = 0; i + 1 < line.length; i++) {
    if (i === 6) continue;
    const [a, b] = [line[i + 1], line[i]],
      F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'concrete', F, 0, L, Y - 0.2, Y + 1.15, -0.35, 0.05, CONCRETE);
  }
  // The hall stands forward of the glass: tall panes behind white posts, a canopy, the wide screen above.
  const F = facade([24, -151.5], [-1, 0]);
  const W = 48,
    H = 34.5;
  fbox(out, 'glass', F, 0, W, Y - 0.1, H, -10, 0, GLASS);
  fbox(out, 'steel', F, -0.6, W + 0.6, H, H + 1.2, -10, 1.4, FIN, { bottom: true });
  fbox(out, 'steel', F, -0.3, W + 0.3, Y + 6.2, Y + 7.4, -0.5, 0.35, FIN, { bottom: true });
  fbox(out, 'steel', F, 7, W - 7, Y + 3.6, Y + 5.4, 0, 3.4, CANOPY, { bottom: true });
  const posts = detail === 3 ? 13 : 7;
  for (let i = 0; i < posts; i++) {
    const u = mix(0.3, W - 0.3, i / (posts - 1));
    fbox(out, 'steel', F, u - 0.18, u + 0.18, Y, H, 0, 0.3, FIN);
  }
  fbox(out, 'glass', F, 2, W - 2, 16.5, 28.5, 0.3, 0.9, SCREEN, { bottom: true });
  if (detail === 3) {
    fbox(out, 'glass', F, 3, W - 3, 21.4, 23.6, 0.9, 1, rgb('c9d5e6'));
    fbox(out, 'steel', F, 1.6, W - 1.6, 28.5, 29.2, 0.1, 1.1, FIN, { bottom: true });
  }
  for (const [a, b] of [[234, 255], [285, 306]]) {
    const k = detail === 3 ? 10 : 5;
    const p = (q, y, d) => {
      const r = radius(q) * (1 - 0.0011 * Math.max(0, y - BASE)) + d;
      return [r * Math.cos(q), y, r * Math.sin(q)];
    };
    band(out, 'glass', rad(a), rad(b), k, (q) => p(q, 11, 0.55), (q) => p(q, 28.5, 0.55), (i) => (i % 3 === 1 ? SCREEN : SCREEN2));
    band(out, 'glass', rad(a), rad(b), k, (q) => p(q, 28.5, 0.55), (q) => p(q, 28.5, -0.1), SCREEN);
  }
  // Bobby Moore on his plinth before the doors.
  abox(out, 'concrete', [-3, Y - 0.2, -167.4], [-0.8, Y + 2.3, -165.2], CONCRETE, { bottom: false });
  lathe(out, 'steel', [-1.9, -166.3], [[Y + 2.3, 0.7, 0.6], [Y + 4, 0.5, 0.42], [Y + 5.1, 0.72, 0.45], [Y + 5.35, 0.24, 0.24], [Y + 5.75, 0.3, 0.3], [Y + 6.1, 0.08, 0.08]], detail === 3 ? 10 : 5, BRONZE);
  // Lamp masts along the steps and the bridge.
  for (const x of [-23.5, 19.5])
    for (const z of [-200, -218, -236, -254]) {
      const y = z > -238 ? Y : Y - ((-238 - z) * 9.5) / 30;
      tube(out, 'steel', [x, y - 8, z], [x, Y + 13, z], detail === 3 ? 0.4 : 0.6, 4, FIN, true);
    }
}

// ------------------------------------------------------------------------------------- bowl and pitch

/** A ring in the bowl: half length, half width and height; squarish near the pitch, round at the top. */
const bowlRing = (hx, hz, power) => (a) => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const r = 1 / Math.pow(Math.pow(Math.abs(c) / hx, power) + Math.pow(Math.abs(s) / hz, power), 1 / power);
  return [r * c, r * s];
};

function bowl(out, detail) {
  const n = pick(detail, 9, 26, 44, 80);
  // Three tiers: from, to (half length, half width, squareness, height), rows, and what stands before each.
  const tiers = [
    { a: [61.5, 41.5, 4.4, 1.6], b: [87, 68, 3.1, 12.6], rows: pick(detail, 1, 1, 4, 13), color: RED },
    { a: [87.5, 68.5, 3, 15.6], b: [100.5, 81.5, 2.7, 22.4], rows: pick(detail, 1, 1, 2, 7), color: ROSE },
    { a: [101, 82, 2.6, 26.4], b: [128.4, 115.4, 2.15, 43.6], rows: pick(detail, 1, 1, 4, 14), color: RED2 },
  ];
  const curve = ([hx, hz, p, y], [ux, uz, q, v], t) => {
    const ringOf = bowlRing(mix(hx, ux, t), mix(hz, uz, t), mix(p, q, t));
    return (a) => {
      const [x, z] = ringOf(a);
      return [x, v > 40 ? mix(y, Math.min(v, ringTop(a) - 3.4), t) : mix(y, v, t), z];
    };
  };
  /** The same curve at another height, or lifted by a number of rows. */
  const up = (f, y) => (a) => {
    const [x, , z] = f(a);
    return [x, typeof y === 'function' ? y(a) : y, z];
  };
  tiers.forEach(({ a, b, rows, color }, k) => {
    for (let i = 0; i < rows; i++) {
      const f = curve(a, b, i / rows),
        g = curve(a, b, (i + 1) / rows);
      const y0 = (q) => f(q)[1],
        y1 = (q) => g(q)[1];
      if (detail < 2) {
        band(out, 'seats', 0, TAU, n, g, f, color);
        continue;
      }
      // Tread, then the riser to the next row; blocks of seats differ a little, aisles are pale.
      const tone = (_, q) => {
        const s = Math.floor((q / TAU) * 40 + k * 0.5);
        return k === 1 ? ((s * 7) % 11 === 3 ? RED : ROSE) : (s * 5) % 9 === 2 ? RED2 : color;
      };
      band(out, 'seats', 0, TAU, n, up(g, y1), up(f, y1), tone);
      band(out, 'seats', 0, TAU, n, up(f, y0), up(f, y1), tone, true);
    }
    // The front of the tier; between tiers the glazed boxes behind their balconies.
    const f = curve(a, b, 0),
      below = k === 0 ? 0.2 : tiers[k - 1].b[3];
    const e = k === 0 ? undefined : curve(tiers[k - 1].a, tiers[k - 1].b, 1);
    if (k === 0) band(out, 'seats', 0, TAU, n, up(f, below), up(f, a[3]), detail >= 2 ? APRON : RED2, true);
    else {
      band(out, 'glass', 0, TAU, n, up(e, below), up(f, a[3] - 1.2), k === 1 ? DARK : BOX, true);
      band(out, 'seats', 0, TAU, n, up(f, a[3] - 1.2), up(f, a[3]), FRONT, true);
    }
    if (detail === 3) {
      const m = 40;
      for (let j = 0; j < m; j++) {
        // Aisles between the blocks, laid on the noses of the rows.
        const q = ((j + (k === 1 ? 0.5 : 0)) / m) * TAU,
          w = 0.65 / curveLength(curve(a, b, 0.5)(q));
        const [f0, g0] = [curve(a, b, 0.01), curve(a, b, 0.99)];
        const lift = (p) => [p[0], p[1] + (b[3] - a[3]) / rows + 0.12, p[2]];
        quad4(out, 'seats', lift(f0(q - w)), lift(f0(q + w)), lift(g0(q + w)), lift(g0(q - w)), AISLE);
      }
    }
  });
  // From the last row up to the ring.
  const last = curve(tiers[2].a, tiers[2].b, 1);
  band(out, 'concrete', 0, TAU, n, last, (a) => at(rim(a, RING - 0.05), ringTop(a) - (detail < 2 ? 1.2 : 2.4)), WALLING, true);

  // The apron and the pitch with its mown stripes and lines.
  const y = 0.2;
  const surround = bowlRing(61.8, 41.8, 4.4);
  const pts = Array.from({ length: n }, (_, i) => surround((i / n) * TAU));
  extrude(out, 'seats', pts, -0.5, y, APRON);
  const box = (x0, z0, x1, z1, h, color) => quad4(out, 'seats', [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], color);
  const stripes = pick(detail, 1, 5, 10, 14);
  for (let i = 0; i < stripes; i++) box(mix(-57, 57, i / stripes), -36.5, mix(-57, 57, (i + 1) / stripes), 36.5, y + 0.05, i % 2 ? TURF : TURF2);
  if (detail < 2) return;
  const l = detail === 3 ? 0.16 : 0.28,
    h = y + 0.11;
  const line = (x0, z0, x1, z1) => box(Math.min(x0, x1) - (z0 === z1 ? 0 : l), Math.min(z0, z1) - (x0 === x1 ? 0 : l), Math.max(x0, x1) + (z0 === z1 ? 0 : l), Math.max(z0, z1) + (x0 === x1 ? 0 : l), h, LINE);
  for (const z of [-34, 34]) line(-52.5, z, 52.5, z);
  for (const x of [-52.5, 0, 52.5]) line(x, -34, x, 34);
  for (const s of [-1, 1])
    for (const [d, w] of [
      [16.5, 20.15],
      [5.5, 9.15],
    ]) {
      line(s * (52.5 - d), -w, s * (52.5 - d), w);
      for (const z of [-w, w]) line(s * 52.5, z, s * (52.5 - d), z);
    }
  const c = detail === 3 ? 32 : 16;
  for (let i = 0; i < c; i++) {
    const [a, b] = [(i / c) * TAU, ((i + 1) / c) * TAU];
    const p = (q, r) => [r * Math.cos(q), h, r * Math.sin(q)];
    quad4(out, 'seats', p(a, 9.15 - l), p(b, 9.15 - l), p(b, 9.15 + l), p(a, 9.15 + l), LINE);
  }
  if (detail === 3)
    for (const s of [-1, 1]) {
      const g = [[-3.66, 0], [-3.66, 2.6], [3.66, 2.6], [3.66, 0]];
      for (let i = 0; i < 3; i++) tube(out, 'steel', [s * 52.6, g[i][1] + y, g[i][0]], [s * 52.6, g[i + 1][1] + y, g[i + 1][0]], 0.24, 4, WHITE);
    }
}
const curveLength = ([x, , z]) => Math.hypot(x, z);

/**
 * The stadium from afar: wall, deck, ring, seats and pitch as one closed surface on the same `FAR` angles,
 * so that no light shows through it; the arch, the roofs and the northern steps come on top.
 */
const FAR = 16;
function far(out) {
  const kindAt = (i) => {
    const d = ((((i + 0.5) / FAR) * 360 + 34) % 360) - 34;
    return BAYS.find(([, a, b]) => d >= a && d < b)?.[0] ?? 'glass';
  };
  const wallAt = (y) => (a) => at(rim(a, 1 - 0.0011 * Math.max(0, y - BASE)), y);
  const go = (slot, low, high, color, flip) => band(out, slot, 0, TAU, FAR, low, high, color, flip);
  go('concrete', wallAt(-1.6), wallAt(BASE), CONCRETE);
  const plain = (i) => ['panel', 'sign'].includes(kindAt(i));
  for (let i = 0; i < FAR; i++) {
    const [a, b] = [(i / FAR) * TAU, ((i + 1) / FAR) * TAU];
    band(out, plain(i) ? 'steel' : 'glass', a, b, 1, wallAt(BASE), wallAt(WALL_TOP), plain(i) ? PANEL : GLASS);
  }
  const foot = (a) => at(rim(a, RING - 0.012), WALL_TOP + 0.6),
    eave = (a) => at(rim(a, RING + 0.004), ringTop(a) - 3.8),
    crest = (a) => at(rim(a, RING + 0.004), ringTop(a));
  go('roof', wallAt(WALL_TOP), foot, DECK);
  go('concrete', foot, eave, CONCRETE);
  go('steel', eave, crest, WHITE);
  // Seats: three tiers in one slope each, from the pitch's edge up to the ring.
  const tier = (hx, hz, p, y) => {
    const f = bowlRing(hx, hz, p);
    return (a) => at(f(a), y);
  };
  const steps = [tier(61.5, 41.5, 4.4, 0.2), tier(87, 68, 3.1, 14), tier(100.5, 81.5, 2.7, 24.4), tier(126, 113, 2.15, 41)];
  steps.slice(1).forEach((high, k) => go('seats', high, steps[k], [RED, ROSE, RED2][k]));
  go('concrete', crest, steps[3], WALLING);
  fan(out, 'seats', Array.from({ length: FAR }, (_, i) => steps[0](-(i / FAR) * TAU)), APRON);
  quad4(out, 'seats', [-57, 0.7, 36.5], [57, 0.7, 36.5], [57, 0.7, -36.5], [-57, 0.7, -36.5], TURF);
}

function build(out, detail) {
  if (detail === 0) {
    far(out);
    arch(out, 0);
    northRoof(out, 0);
    southRoof(out, 0);
    north(out, 0);
    return;
  }
  arch(out, detail);
  ring(out, detail);
  northRoof(out, detail);
  southRoof(out, detail);
  if (detail > 0) hanging(out, detail);
  wall(out, detail);
  north(out, detail);
  bowl(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['concrete', 'roof', 'seats', 'glass', 'steel', 'white'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
