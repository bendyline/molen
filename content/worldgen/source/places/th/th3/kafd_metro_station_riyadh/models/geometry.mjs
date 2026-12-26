/**
 * KAFD metro station, Riyadh. +Z runs along the hall to the south-southeast, +X to the highway side.
 * Each long side is a net of four waves. Neighbouring waves run in opposite step, so lens-shaped
 * eyes open between them in three staggered rows. Every eye swells outwards to a broad brow, and
 * the shell below them sweeps down to wide feet between glazed arches. The ends are closed,
 * rounded shells with wide low mouths for the elevated tracks.
 */
import {
  extrude,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.72, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.74, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing behind the net',
    roughness: 0.28,
    metallic: 0,
  },
};

const SHELL = rgb('efece5'),
  NET = rgb('e9e5dc'),
  REVEAL = rgb('dedad0'),
  JOINT = rgb('5f5c55'),
  LENS = rgb('3b484d'),
  EYE_FAR = rgb('a9aba6'),
  GLASS = rgb('46585d'),
  FRAME = rgb('23272a'),
  SILVER = rgb('b9bbb8'),
  PAVING = rgb('bdb5a3'),
  DARK = rgb('2c3336');

/** Length of one wave, and the station grid that every tip, foot and centre falls on. */
const WAVE = 46.1,
  G = WAVE / 26;
/** Last station of the long sides; the closed end shells reach CAP further. */
const SIDE = 49 * G,
  CAP = 17,
  FOOT = -7.5;
const RIB = 2.009,
  BASE = [9.25, 15.75, 22.25, 28.15],
  SWING = [3, 3, 3, 2.2],
  CROWN = 31.9;
/** Centres of the eyes below wave k, in grid steps. Every eye is 20 steps long. */
const EYES = [[], [-26, 0, 26], [-39, -13, 13, 39], [-26, 0, 26]];
const BULGE = [0, 3, 2.8, 2];
/** Glazed arches at the ground: [centre, half length in grid steps, height]. */
const ARCHES = [
  [-39, 10, 11],
  [-13, 5, 5.2],
  [13, 5, 5.2],
  [39, 6, 6.6],
];
/** Half-height rows of the net in an eye. */
const ROWS = 10;
const NET_BACK = 0.45,
  LENS_BACK = 0.95,
  DOOR_BACK = 2.6;

const wave = (k, z) => BASE[k] + SWING[k] * (k % 2 ? 1 : -1) * Math.cos((2 * Math.PI * z) / WAVE);
/** Lower and upper edge of wave k; where the eye beside it is shut, waves share one line. */
const low = (k, z) =>
  k === 0 ? arch(z) : Math.max(wave(k, z) - RIB / 2, (wave(k, z) + wave(k - 1, z)) / 2);
const high = (k, z) =>
  k === 3
    ? wave(3, z) + RIB / 2
    : Math.min(wave(k, z) + RIB / 2, (wave(k, z) + wave(k + 1, z)) / 2);
function arch(z) {
  for (const [c, reach, top] of ARCHES) {
    const u = Math.abs(z / G - c) / reach;
    if (u < 1 - 1e-6) return top * (1 - u ** 2.2) ** 0.6;
  }
  return 0;
}
const archAt = (z) => ARCHES.find(([c, reach]) => Math.abs(z / G - c) < reach - 1e-6);
const eyeAt = (k, z) => EYES[k].find((c) => Math.abs(z / G - c) < 10 - 1e-6);

/** Half width of the plain hall at a height, and how far the eyes swell out from it. */
const half = (y) => 20.2 - 0.0135 * Math.max(0, y - 5) ** 2;
function swell(y, z) {
  let sum = 0;
  for (let k = 1; k < 4; k++) {
    const c = eyeAt(k, z);
    if (c === undefined) continue;
    const along = Math.cos(((z / G - c) / 10) * (Math.PI / 2)) ** 2;
    const from = high(k - 1, z),
      rim = low(k, z),
      over = y - rim;
    let up = 1;
    if (over < 0)
      up = Math.sin((Math.PI / 2) * Math.max(0, (y - from) / Math.max(0.01, rim - from)));
    else if (over > 0.7) up = Math.cos((Math.PI / 2) * Math.min(1, (over - 0.7) / 2.5)) ** 2;
    sum += BULGE[k] * along * up;
  }
  return sum;
}
const skin = (y, z, back = 0) => [half(y) + swell(y, z) - back, y, z];

const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const mirrored = (list) => [...list.map((v) => -v).reverse(), ...list.slice(1)];
/** Stations along the long sides at each level of detail, in grid steps. */
const STATIONS = [
  mirrored([0, 5, 13, 21, 26, 34, 39, 49]),
  mirrored([0, 3, 5, 8, 10, 13, 16, 18, 21, 23, 26, 29, 31, 33, 36, 39, 42, 45, 47, 49]),
  span(-49, 49),
  span(-49, 49),
].map((list) => list.map((n) => n * G));

const same = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) < 1e-4;
/** Polygon on side s (+1 highway, -1 town), given for the +X side and mirrored for the other. */
function face(out, slot, s, points, color) {
  const ring = points
    .filter((q, i) => !same(q, points[(i + 1) % points.length]))
    .map((q) => [q[0] * s, q[1], q[2]]);
  if (s < 0) ring.reverse();
  for (let i = 1; i + 1 < ring.length; i++) tri(out, slot, ring[0], ring[i], ring[i + 1], color);
}
/** Strip between two stations a < b from height function lo to hi, set back from the skin. */
function strip(out, slot, s, a, b, lo, hi, color, backLow = 0, backHigh = backLow) {
  face(
    out,
    slot,
    s,
    [
      skin(lo(b), b, backLow),
      skin(lo(a), a, backLow),
      skin(hi(a), a, backHigh),
      skin(hi(b), b, backHigh),
    ],
    color,
  );
}
const mix = (lo, hi, t) => (z) => lo(z) + (hi(z) - lo(z)) * t;

const RIMS = [
  [0, 1],
  [0, 0.5, 1],
  [0, 0.55, 1],
  [0, 0.4, 0.7, 1],
];
/**
 * Rows of a part without an eye, from wave k - 1 to the top of wave k. The first rows keep their
 * distance from the brow below; one row more divides what is left.
 */
function shut(k, detail) {
  const rows = RIMS[detail].slice(0, -1),
    from = (z) => high(k - 1, z),
    all = (z) => high(k, z) - from(z);
  const list = rows.map((t) => (z) => from(z) + t * Math.min(all(z), RIB));
  const last = list.at(-1);
  return [...list, (z) => last(z) + 0.5 * Math.max(0, all(z) - RIB), (z) => high(k, z)];
}

function side(out, s, detail) {
  const zs = STATIONS[detail];
  for (let i = 0; i + 1 < zs.length; i++) {
    const a = zs[i],
      b = zs[i + 1],
      mid = (a + b) / 2;
    const bands = detail > 2 ? 3 : detail > 1 ? 2 : 1;
    for (let j = 0; j < bands; j++) {
      const lo = (z) => low(0, z),
        hi = (z) => high(0, z);
      strip(out, 'shell', s, a, b, mix(lo, hi, j / bands), mix(lo, hi, (j + 1) / bands), SHELL);
    }
    for (let k = 1; k < 4; k++) {
      const lo = (z) => low(k, z),
        hi = (z) => high(k, z),
        under = (z) => high(k - 1, z);
      const closed = eyeAt(k, mid) === undefined && Math.abs(mid) > 36 * G;
      const rows = closed ? shut(k, detail) : RIMS[detail].map((t) => mix(lo, hi, t));
      for (let j = 0; j + 1 < rows.length; j++)
        strip(out, 'shell', s, a, b, rows[j], rows[j + 1], SHELL);
      if (eyeAt(k, mid) === undefined) continue;
      // Edges of the eye, then what fills it at this level.
      strip(out, 'shell', s, a, b, under, under, REVEAL, 0, NET_BACK);
      strip(out, 'shell', s, a, b, lo, lo, REVEAL, NET_BACK, 0);
      const parts = detail > 1 ? 4 : 2;
      for (let j = 0; j < parts; j++)
        strip(
          out,
          detail > 2 ? 'glass' : 'shell',
          s,
          a,
          b,
          mix(under, lo, j / parts),
          mix(under, lo, (j + 1) / parts),
          detail > 2 ? LENS : detail > 1 ? NET : EYE_FAR,
          detail > 2 ? LENS_BACK : NET_BACK,
        );
    }
    if (archAt(mid)) shopfront(out, s, a, b, detail);
  }
  if (detail > 1) for (let k = 1; k < 4; k++) for (const c of EYES[k]) net(out, s, k, c, detail);
  if (detail > 0) inner(out, s, zs);
  if (detail > 2) joints(out, s, zs);
}

/** The net of one eye: diamond cells that run out into fine lines at both tips. */
const HOLE = [
  [0.84, 0],
  [0.32, -0.55],
  [-0.32, -0.55],
  [-0.84, 0],
  [-0.32, 0.55],
  [0.32, 0.55],
];
function net(out, s, k, c, detail) {
  const at = (n, v, back) => {
    const z = Math.max(-10, Math.min(10, n)) * G + c * G,
      from = high(k - 1, z);
    return skin(from + (low(k, z) - from) * v, z, back);
  };
  for (let j = 0; j <= ROWS; j++)
    for (let n = -10 + (j % 2); n <= 10; n += 2) {
      const v = j / ROWS,
        d = 1 / ROWS;
      const size = (low(k, (c + n) * G) - high(k - 1, (c + n) * G)) * d;
      const whole = j > 0 && j < ROWS && Math.abs(n) < 10;
      if (detail < 3) {
        if (whole && size > 0.2)
          face(
            out,
            'glass',
            s,
            [
              at(n + 0.76, v, 0.41),
              at(n, v - d * 0.62, 0.41),
              at(n - 0.76, v, 0.41),
              at(n, v + d * 0.62, 0.41),
            ],
            LENS,
          );
        continue;
      }
      const put = (points, color = NET) => face(out, 'shell', s, points, color);
      const right = at(n + 1, v, NET_BACK),
        left = at(n - 1, v, NET_BACK),
        mid = at(n, v, NET_BACK);
      if (!whole || size < 0.16) {
        // Half cells along the edges, and shut cells where the lines run together.
        if (j > 0) {
          const foot = at(n, v - d, NET_BACK);
          put([right, mid, foot].reverse());
          put([mid, left, foot].reverse());
        }
        if (j < ROWS) {
          const head = at(n, v + d, NET_BACK);
          put([right, head, mid].reverse());
          put([mid, head, left].reverse());
        }
        continue;
      }
      const foot = at(n, v - d, NET_BACK),
        head = at(n, v + d, NET_BACK);
      const hole = HOLE.map(([p, q]) => at(n + p, v + q * d, NET_BACK)),
        deep = HOLE.map(([p, q]) => at(n + p * 0.94, v + q * d * 0.94, LENS_BACK + 0.02));
      put([right, hole[0], hole[1], foot].reverse());
      put([foot, hole[1], hole[2]].reverse());
      put([foot, hole[2], hole[3], left].reverse());
      put([left, hole[3], hole[4], head].reverse());
      put([head, hole[4], hole[5]].reverse());
      put([head, hole[5], hole[0], right].reverse());
      for (let i = 0; i < 6; i++) {
        const m = (i + 1) % 6;
        put([hole[i], deep[i], deep[m], hole[m]].reverse(), REVEAL);
      }
    }
}

/** Glazing of an arch, set back under the shell: posts, a dark band over the doors, door frames. */
function shopfront(out, s, a, b, detail) {
  const x = half(0) - DOOR_BACK;
  const flat = (y, z, d = 0) => [x + d, y, z];
  face(out, 'glass', s, [flat(0, b), flat(0, a), flat(arch(a), a), flat(arch(b), b)], GLASS);
  face(
    out,
    'shell',
    s,
    [flat(arch(b), b), flat(arch(a), a), skin(arch(a), a), skin(arch(b), b)],
    REVEAL,
  );
  if (detail < 2) return;
  const pane = (z0, z1, y0, y1, d, color) =>
    face(
      out,
      'trim',
      s,
      [flat(y0, z1, d), flat(y0, z0, d), flat(y1, z0, d), flat(y1, z1, d)],
      color,
    );
  const n = Math.round(a / G),
    top = Math.min(arch(a), arch(b));
  if (n % 2 === 0 && arch(a) > 1) pane(a - 0.08, a + 0.08, 0, arch(a) - 0.1, 0.1, FRAME);
  for (const y of [2.9, 6]) if (top > y + 0.35) pane(a, b, y, y + 0.24, 0.05, FRAME);
  if (detail > 2 && top > 3.4 && n % 4 === 0)
    for (const [u, v, y0, y1] of [
      [0.12, 0.24, 0, 2.6],
      [G - 0.24, G - 0.12, 0, 2.6],
      [0.24, G - 0.24, 2.48, 2.6],
    ])
      pane(a + u, a + v, y0, y1, 0.14, SILVER);
}

/** The lower shell that rises inside the great arch at the north end, with its own small opening. */
function inner(out, s, zs) {
  const edge = (z) => 6.4 * Math.max(0, (-37 - z / G) / 11) ** 0.8,
    door = (z) => 2.7 * Math.max(0, 1 - Math.abs(z / G + 44) / 3) ** 0.55,
    x = half(0) - 1,
    deep = half(0) - DOOR_BACK;
  const put = (points, color) => face(out, 'shell', s, points, color);
  for (let i = 0; i + 1 < zs.length; i++) {
    const [a, b] = [zs[i], zs[i + 1]];
    if (b > -37 * G + 1e-6 && a > -37 * G - 1e-6) break;
    const top = (z) => Math.min(edge(z), arch(z)),
      from = (z) => Math.min(door(z), top(z));
    if (top(a) + top(b) < 0.02) continue;
    const p = (y, z, d) => [d, y, z];
    put([p(from(b), b, x), p(from(a), a, x), p(top(a), a, x), p(top(b), b, x)], SHELL);
    if (from(a) + from(b) > 0.02) {
      put([p(from(b), b, deep), p(from(a), a, deep), p(from(a), a, x), p(from(b), b, x)], REVEAL);
      const c = deep + 0.3;
      face(out, 'glass', s, [p(0, b, c), p(0, a, c), p(from(a), a, c), p(from(b), b, c)], DARK);
    }
    put([p(top(b), b, x), p(top(a), a, x), p(top(a), a, deep), p(top(b), b, deep)], SHELL);
  }
}

/** Dark panel joints that flow along the shell between the arches and the lowest eyes. */
function joints(out, s, zs) {
  const line = (points) => face(out, 'trim', s, points, JOINT);
  const off = (y, z) => skin(y, z, -0.035);
  for (let i = 0; i + 1 < zs.length; i++) {
    const a = zs[i],
      b = zs[i + 1];
    const at = (t) =>
      mix(
        (z) => low(0, z),
        (z) => high(0, z),
        t,
      );
    for (let j = 1; j < 7; j++) {
      const y = at(j / 7);
      if (y(a) < 0.1 || y(b) < 0.1) continue;
      const w = Math.min(0.03, (high(0, a) - low(0, a)) / 60);
      line([off(y(b) - w, b), off(y(a) - w, a), off(y(a) + w, a), off(y(b) + w, b)]);
    }
    if (i % 2) continue;
    for (let j = 0; j < 3; j++) {
      const [u, v] = [at(j / 3)(a) + (j ? 0 : 0.02), at((j + 1) / 3)(a) - (j < 2 ? 0 : 0.02)];
      line([off(u, a + 0.025), off(u, a - 0.025), off(v, a - 0.025), off(v, a + 0.025)]);
    }
    for (let k = 1; k < 4; k++) {
      // Short joints across the brows.
      const [u, v] = [low(k, a) + 0.04, low(k, a) + (high(k, a) - low(k, a)) * 0.4];
      if (eyeAt(k, a) !== undefined && v - u > 0.2)
        line([off(u, a + 0.025), off(u, a - 0.025), off(v, a - 0.025), off(v, a + 0.025)]);
    }
  }
}

const ACROSS = [
  [1, 0, -1],
  [1, 0.6, 0, -0.6, -1],
  [1, 0.8, 0.4, 0, -0.4, -0.8, -1],
  [1, 0.86, 0.6, 0.3, 0, -0.3, -0.6, -0.86, -1],
];
/** Roof point at t (+1 highway edge, -1 town edge), from edge to edge with a low crown. */
function roofPoint(t, z) {
  const y = high(3, z);
  return [skin(y, z)[0] * t, y + (CROWN - y) * (1 - t * t) ** 0.8, z];
}
function roof(out, detail) {
  const zs = STATIONS[detail],
    rows = ACROSS[detail];
  for (let i = 0; i + 1 < zs.length; i++)
    for (let j = 0; j + 1 < rows.length; j++) {
      const a = roofPoint(rows[j], zs[i]),
        b = roofPoint(rows[j + 1], zs[i]),
        c = roofPoint(rows[j + 1], zs[i + 1]),
        d = roofPoint(rows[j], zs[i + 1]);
      tri(out, 'roof', a, b, c, SHELL);
      tri(out, 'roof', a, c, d, SHELL);
    }
}

/** Heights where the edges of the side meet the end shell. */
function edgeHeights(detail) {
  if (!detail) return [0, FAR_ROWS[1], high(3, SIDE)];
  const bands = detail > 2 ? 3 : detail > 1 ? 2 : 1,
    z = SIDE,
    list = [];
  for (let j = 0; j <= bands; j++)
    list.push(
      mix(
        (q) => low(0, q),
        (q) => high(0, q),
        j / bands,
      )(z),
    );
  for (let k = 1; k < 4; k++) {
    if (k !== 2) for (const row of shut(k, detail)) list.push(row(z));
    else for (const t of RIMS[detail]) list.push(low(k, z) + (high(k, z) - low(k, z)) * t);
  }
  return list.sort((a, b) => a - b).filter((y, i, all) => i === 0 || y - all[i - 1] > 1e-4);
}
/** Rows of the plain hull at the far level. */
const FAR_ROWS = [0, 15];
/** Track mouths of each end: [centre x, centre y, half width, half height]. */
const MOUTHS = {
  [-1]: [
    [1, 23.1, 6.6, 3.5],
    [4.3, 10.6, 12.4, 3.2],
  ],
  1: [[3.6, 23.1, 6.6, 3.5]],
};
/** Outline of a mouth, counterclockwise in the front view. */
const mouthLine = ([cx, cy, w, h], n) =>
  Array.from({ length: n }, (_, i) => {
    const c = Math.cos(((i + 0.5) * 2 * Math.PI) / n),
      d = Math.sin(((i + 0.5) * 2 * Math.PI) / n),
      r = (c ** 4 + d ** 4) ** -0.25;
    return [cx + w * c * r, cy + h * d * r];
  });
/** Cuts a flat polygon along the line p-q: [part outside the mouth, part on its inner side]. */
function cut(polygon, p, q) {
  const side = ([x, y]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const outer = [],
    kept = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length],
      u = side(a),
      v = side(b);
    (u >= 0 ? kept : outer).push(a);
    if (u >= 0 !== v >= 0) {
      const m = a.map((c, n) => c + ((b[n] - c) * u) / (u - v));
      outer.push(m);
      kept.push(m);
    }
  });
  return [outer, kept];
}

/** Closed rounded end shell: a superellipse over the outline of the hall, cut by the track mouths. */
const RINGS = [
  [1, 0.9, 0.55],
  [1, 0.978, 0.87, 0.55],
  [1, 0.994, 0.96, 0.87, 0.7, 0.4],
  [1, 0.997, 0.978, 0.941, 0.869, 0.766, 0.606, 0.3],
];
function end(out, way, detail) {
  const right = edgeHeights(detail).map((y) => [half(y), y]),
    top = ACROSS[detail].slice(1, -1).map((t) => roofPoint(t, SIDE).slice(0, 2));
  const outline = [...right, ...top, ...right.map(([x, y]) => [-x, y]).reverse()];
  const rings = RINGS[detail];
  const at = (i, r) => {
    const [x, y] = outline[i];
    return [x * r, y * r, way * (SIDE + CAP * (1 - r ** 3) ** (1 / 3))];
  };
  const put = (slot, points, color) => {
    const ring = points.filter((q, i) => !same(q, points[(i + 1) % points.length]));
    if (way < 0) ring.reverse();
    for (let i = 1; i + 1 < ring.length; i++) tri(out, slot, ring[0], ring[i], ring[i + 1], color);
  };
  const lines = MOUTHS[way].map((m) => mouthLine(m, detail > 1 ? 16 : 8));
  const deep = way * (SIDE + 2);
  /** Puts a flat piece of the shell (or of a joint on it), leaving the mouths open. */
  const open = (slot, polygon, color, tube) => {
    let parts = [polygon];
    for (const line of lines) {
      const next = [];
      for (const part of parts) {
        const xs = part.map((p) => p[0]),
          ys = part.map((p) => p[1]);
        if (
          Math.max(...xs) < Math.min(...line.map((p) => p[0])) ||
          Math.min(...xs) > Math.max(...line.map((p) => p[0])) ||
          Math.max(...ys) < Math.min(...line.map((p) => p[1])) ||
          Math.min(...ys) > Math.max(...line.map((p) => p[1]))
        ) {
          next.push(part);
          continue;
        }
        let kept = part;
        const pieces = [];
        for (let i = 0; i < line.length && kept.length > 2; i++) {
          const [outer, rest] = cut(kept, line[i], line[(i + 1) % line.length]);
          if (outer.length > 2) pieces.push(outer);
          kept = rest;
        }
        if (kept.length < 3) {
          next.push(part);
          continue;
        }
        next.push(...pieces);
        if (!tube) continue;
        // The edges of the mouth within this piece carry the lining of the opening.
        kept.forEach((a, i) => {
          const b = kept[(i + 1) % kept.length];
          for (let n = 0; n < line.length; n++) {
            const [p, q] = [line[n], line[(n + 1) % line.length]],
              l = Math.hypot(q[0] - p[0], q[1] - p[1]);
            const off = (c) =>
              Math.abs((q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0])) / l;
            if (off(a) > 1e-6 || off(b) > 1e-6 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-4)
              continue;
            put('shell', [a, b, [b[0], b[1], deep], [a[0], a[1], deep]], REVEAL);
          }
        });
      }
      parts = next;
    }
    for (const part of parts) put(slot, part, color);
  };
  for (let i = 0; i + 1 < outline.length; i++) {
    for (let j = 0; j + 1 < rings.length; j++) {
      const p = [
        at(i, rings[j]),
        at(i + 1, rings[j]),
        at(i + 1, rings[j + 1]),
        at(i, rings[j + 1]),
      ];
      open('shell', [p[0], p[1], p[2]], SHELL, true);
      open('shell', [p[0], p[2], p[3]], SHELL, true);
      if (detail < 3) continue;
      // Panel joints: thin lines around the end and in towards its foot.
      const q = p.map(([x, y, z]) => [x * 1.0015, y * 1.0015, z + way * 0.04]);
      const go = (u, v) => {
        const l = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]) || 1;
        return u.map((c, m) => c + ((v[m] - c) / l) * Math.min(0.06, l));
      };
      if (j > 0) open('trim', [q[0], q[1], go(q[1], q[2]), go(q[0], q[3])], JOINT);
      if (i % 2 && j < 6) open('trim', [q[0], go(q[0], q[1]), go(q[3], q[2]), q[3]], JOINT);
    }
    const tip = [0, 0, way * (SIDE + CAP)];
    open('shell', [at(i, rings.at(-1)), at(i + 1, rings.at(-1)), tip], SHELL, true);
  }
  // The dark hall behind each mouth.
  lines.forEach((line, n) => {
    const [cx, cy] = MOUTHS[way][n];
    line.forEach((a, i) =>
      put(
        'glass',
        [
          [...a, deep],
          [...line[(i + 1) % line.length], deep],
          [cx, cy, deep],
        ],
        DARK,
      ),
    );
  });
  const foot = rings.slice(1);
  return [
    ...foot.map((r) => at(0, r)),
    [0, 0, way * (SIDE + CAP)],
    ...foot.map((r) => at(outline.length - 1, r)).reverse(),
  ];
}

function base(out, south, north) {
  // Paved slab under the whole hall, from below the ground to the concourse level.
  const x = half(0),
    flat = (list) => list.map(([a, , c]) => [a, c]);
  const ring = [
    [x, -SIDE],
    [x, SIDE],
    ...flat(south),
    [-x, SIDE],
    [-x, -SIDE],
    ...flat(north).reverse(),
  ];
  const area = ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  if (area < 0) ring.reverse();
  extrude(out, 'ground', ring, FOOT, 0, PAVING, { top: false });
  ring.forEach(([u, v], i) => {
    const [q, r] = ring[(i + 1) % ring.length];
    tri(out, 'ground', [0, 0, 0], [q, 0, r], [u, 0, v], PAVING);
  });
}

function station(out, detail) {
  for (const s of [-1, 1]) side(out, s, detail);
  roof(out, detail);
  base(out, end(out, 1, detail), end(out, -1, detail));
}

/** Far level: the plain hull with the eyes as flat grey shapes on its sides. */
function hull(out) {
  const zs = STATIONS[0];
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < zs.length; i++)
      for (const [lo, hi] of [
        [() => FAR_ROWS[0], () => FAR_ROWS[1]],
        [() => FAR_ROWS[1], (z) => high(3, z)],
      ])
        strip(out, 'shell', s, zs[i], zs[i + 1], lo, hi, SHELL);
    for (let k = 1; k < 4; k++)
      for (const c of EYES[k])
        for (const [n, m] of [
          [-9, -4],
          [-4, 4],
          [4, 9],
        ]) {
          const spot = (q, up) => {
            const z = (c + q) * G,
              y = up ? low(k, z) : high(k - 1, z);
            return [half(y) + BULGE[k] * (up ? 1 : 0.5) + 0.3, y, z];
          };
          face(out, 'shell', s, [spot(m, 0), spot(n, 0), spot(n, 1), spot(m, 1)], EYE_FAR);
        }
    for (const [c, reach] of ARCHES)
      for (const [n, m] of [
        [-1, -0.6],
        [-0.6, 0.6],
        [0.6, 1],
      ]) {
        const [a, b] = [(c + n * reach) * G, (c + m * reach) * G],
          spot = (y, z) => [half(0) + 0.3, y, z];
        face(out, 'glass', s, [spot(0, b), spot(0, a), spot(arch(a), a), spot(arch(b), b)], GLASS);
      }
  }
  roof(out, 0);
  base(out, end(out, 1, 0), end(out, -1, 0));
}

export function buildSkyline(out) {
  hull(out);
}
export function buildDistrict(out) {
  station(out, 1);
}
export function buildStreet(out) {
  station(out, 2);
}
export function buildCloseup(out) {
  station(out, 3);
}
