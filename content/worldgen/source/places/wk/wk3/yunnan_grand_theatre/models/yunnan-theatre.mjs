/**
 * The Yunnan Grand Theatre in Kunming: a round house 143 m across whose white block skirt swings up
 * into a wide arch over a crescent court. Behind it stand a dark finned drum, a curved colonnade
 * under a louvred roof and three faceted crowns over the halls.
 * Sizes in metres; y = 0 is the plaza. The curves were fitted to three open photographs, see
 * reference-rights/open-review.md. The plan follows OpenStreetMap ways 631619837 to 631619840.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skirt: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glass of the drum and the foyer',
    roughness: 0.32,
    metallic: 0.08,
  },
};
const white = rgb('dfe1e1');
const gap = rgb('41464a');
/** Mean of blocks and gaps, for the levels without single blocks. */
const blend = rgb('c3c6c7');
const coping = rgb('bfbdb5');
const tan = rgb('cfc3a6');
const soffit = rgb('a9a69c');
const fin = rgb('2f383d');
const drum = rgb('56686f');
const drumLow = rgb('333d42');
const stone = rgb('c4bfb3');
const shade = rgb('4a4744');
const foyer = rgb('43525a');
const hall = rgb('5b3f38');
const mullion = rgb('23282b');
const louvre = rgb('c9ced0');
const louvreGap = rgb('7e878b');
const deck = rgb('8d9092');
const crown = rgb('b3937e');
const crownDark = rgb('9c7b68');
const paving = rgb('a5a49d');

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/** Emits a closed body whose faces run one way round, turned so that they look outward. */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  for (const p of faces) face(out, slot, volume > 0 ? p : p.toReversed(), color);
}

function triangles(ring) {
  const flat = earcut(ring.flat());
  return Array.from({ length: flat.length / 3 }, (_, i) => {
    const [a, b, c] = flat.slice(3 * i, 3 * i + 3);
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    return turn < 0 ? [a, c, b] : [a, b, c];
  });
}
const area = (ring) =>
  ring.reduce((sum, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return sum + a * d - b * c;
  }, 0);

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  for (const [a, b, c] of triangles(ring))
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
  body(out, slot, faces, color);
}
const upright = (x, z, y) => [x, y, z];

/** Oval rings [x, y, z, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, rings, sides, color, shift = 0) {
  const rows = rings.map(([x, y, z, a, b = a]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + shift)) / sides;
      return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
    }),
  );
  const faces = [];
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
    }
  for (let i = 2; i < sides; i++) {
    faces.push([rows[0][0], rows[0][i], rows[0][i - 1]]);
    faces.push([rows.at(-1)[0], rows.at(-1)[i - 1], rows.at(-1)[i]]);
  }
  body(out, slot, faces, color);
}

/** A square bar between two points. */
function bar(out, slot, a, b, size, color) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((v, k) => v + i * s[k] + j * t[k]));
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...[0, 1, 2, 3].map((i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]),
    ],
    color,
  );
}

/* ---------------------------------------------------------------- shape */

const deg = Math.PI / 180;
/** Centre of the round house on the axis, its skirt and the finned drum behind the skirt. */
const cz = 0.7;
const R = 71.5;
const Rf = 67.9;
const top = 21.9;
const footing = -3.8;
/** Plaza court: a circle that bites into the round house. */
const court = { z: 75.6, r: 38.4 };
/** Plane of the inner edge of the arch. */
const back = 61.3;
/** Half angle of the colonnade about the middle of the court. */
const limit = 60 * deg;
const bridge = Math.acos((back - cz) / R);

/** Upper edge of the white skirt by angle from the axis, in degrees and metres. */
const crest = [
  [0, 21.8], [4, 21.6], [7.3, 21.1], [11, 20.6], [13.4, 20.1], [17, 19.1], [20, 18], [23, 16.9],
  [26, 15.6], [30, 13.4], [34, 10.8], [37, 9.3], [40, 8.4], [44, 7.8], [50, 8.6], [54.5, 9.9],
  [60, 13], [64, 15.6], [68.7, 18.2], [73.4, 20], [79, 20.6], [180, 20.6],
];
/** Lower front edge of the arch. */
const sill = [
  [0, 18.1], [4, 17.8], [7.3, 17.3], [11, 16.4], [13.4, 15.6], [17, 14.2], [19.5, 12.7],
  [22, 10.7], [26.5, 7.2], [34.1, 0],
];
/** Top of the densely finned lower part of the drum. */
const dense = [
  [0, 21.9], [13.5, 21.7], [20, 21.1], [27, 20.2], [33, 19.3], [39, 17.9], [42.6, 17], [53.8, 13.2],
  [57, 11.8], [58, 0], [180, 0],
];
/** Inner edge of the arch in its plane: distance from the axis and height. */
const inner = [
  [0, 19.1], [5, 18.8], [10.6, 17.9], [14.5, 16.4], [18.6, 14.2], [22.7, 11.6], [26.7, 8.6],
  [29.9, 5.1], [32.8, 0],
];
const along = (list, value) => along2(list, Math.abs(value));
function along2(list, v) {
  for (let i = 1; i < list.length; i++)
    if (v <= list[i][0]) {
      const [[a, p], [b, q]] = [list[i - 1], list[i]];
      return p + ((q - p) * (v - a)) / (b - a);
    }
  return list.at(-1)[1];
}
/** The same through a smooth curve. */
function curve(list, value) {
  const v = Math.abs(value);
  if (v >= list.at(-1)[0]) return list.at(-1)[1];
  const i = list.findIndex(([a]) => v < a);
  const slope = (k) => {
    if (k === 0 || k === list.length - 1) return k ? (list[k][1] - list[k - 1][1]) / (list[k][0] - list[k - 1][0]) : 0;
    return (list[k + 1][1] - list[k - 1][1]) / (list[k + 1][0] - list[k - 1][0]);
  };
  const [[a, p], [b, q]] = [list[i - 1], list[i]];
  const w = b - a;
  const t = (v - a) / w;
  const [u, z] = [t * t * (3 - 2 * t), t * (1 - t)];
  return p + (q - p) * u + z * ((1 - t) * slope(i - 1) - t * slope(i)) * w;
}
const T = (t) => curve(crest, t / deg);
const B = (t) => curve(sill, t / deg);
/** The wide coping climbs from the skirt to the drum. */
const C = (t) => Math.min(top - 0.12, T(t) + 1.5);
const on = (r, t, y) => [r * Math.sin(t), y, cz + r * Math.cos(t)];
const inCourt = (r, a, y) => [r * Math.sin(a), y, court.z - r * Math.cos(a)];

/** Angles round the house, close where the edges bend. */
function angles(detail) {
  const [front, rear] = [
    [6, 24],
    [3.4, 9],
    [1.7, 5],
  ][detail];
  const right = [0];
  for (let a = front; a < 80; a += front) right.push(a);
  for (let a = 84; a < 179; a += rear) right.push(a);
  const extra = detail ? [34.1, bridge / deg] : [34.1];
  const all = [...right.filter((a) => extra.every((e) => Math.abs(a - e) > front * 0.3)), ...extra].toSorted(
    (a, b) => a - b,
  );
  return [...all.slice(1).map((a) => -a).toReversed(), ...all, 180].map((a) => a * deg);
}

/** A strip between two curves of points, seen from outside with the first curve below. */
function strip(out, slot, low, high, color) {
  for (let i = 1; i < low.length; i++) {
    const [a, b, c, d] = [low[i - 1], low[i], high[i], high[i - 1]];
    const flat = (p, q) => Math.hypot(...p.map((v, k) => v - q[k])) < 0.02;
    if (flat(a, d) && flat(b, c)) continue;
    if (flat(a, d)) face(out, slot, [a, b, c], color);
    else if (flat(b, c)) face(out, slot, [a, b, d], color);
    else {
      face(out, slot, [a, b, c], color);
      face(out, slot, [a, c, d], color);
    }
  }
}

/* ---------------------------------------------------------------- skirt */

function skirt(out, detail) {
  const list = angles(detail);
  const closed = [...list, list[0] + 2 * Math.PI];
  const foot = (t) => (Math.abs(t) < 34.1 * deg ? B(t) : footing);
  const wall = detail > 1 ? gap : blend;
  strip(
    out,
    'skirt',
    closed.map((t) => on(R, t, foot(t))),
    closed.map((t) => on(R, t, T(t))),
    wall,
  );
  // Seam of the arch foot, where the wall drops from the arch edge to the ground.
  strip(
    out,
    'stone',
    closed.map((t) => on(R, t, T(t))),
    closed.map((t) => on(Rf, t, C(t))),
    tan,
  );
  strip(
    out,
    'glass',
    closed.map((t) => on(Rf, t, C(t))),
    closed.map((t) => on(Rf, t, top)),
    detail ? drum : drumLow,
  );
  if (!detail) return;
  const near = list.filter((t) => Math.abs(t) < 80.1 * deg);
  const band = (from, to, rise, r, width, color) => {
    const part = near.filter((t) => t >= from && t <= to);
    strip(
      out,
      'stone',
      part.map((t) => on(r, t, rise(t) - width)),
      part.map((t) => on(r, t, rise(t))),
      color,
    );
  };
  band(-81 * deg, 81 * deg, T, R + 0.14, 0.95, coping);
  band(-34.2 * deg, 34.2 * deg, (t) => B(t) + 0.95, R + 0.14, 0.95, coping);
}

/** The staggered white blocks of the skirt, cut to its edges. */
function blocks(out) {
  const row = 1.02;
  const count = 200;
  const step = (2 * Math.PI) / count;
  for (let j = -2; j < 22; j++)
    for (let i = 0; i < count; i++) {
      const mid = (i + (j % 2 ? 0.5 : 0) - count / 2) * step;
      const [a, b] = [mid - step * 0.37, mid + step * 0.37];
      const low = (t) => Math.max(j * row, Math.abs(t) < 34.2 * deg ? B(t) + 0.93 : -9);
      const high = (t) => Math.min((j + 1) * row - 0.07, T(t) - (Math.abs(t) < 80 * deg ? 0.93 : 0));
      const [p, q, r, s] = [low(a), low(b), high(b), high(a)];
      if (r - q < 0.12 || s - p < 0.12) continue;
      face(out, 'skirt', [on(R + 0.1, a, p), on(R + 0.1, b, q), on(R + 0.1, b, r)], white);
      face(out, 'skirt', [on(R + 0.1, a, p), on(R + 0.1, b, r), on(R + 0.1, a, s)], white);
    }
}

/** Middle level: the gaps alone, twice as large, on the mean colour. */
function gaps(out) {
  const count = 96;
  const step = (2 * Math.PI) / count;
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < count; i++) {
      const t = (i + (j % 2 ? 0.5 : 0) - count / 2) * step;
      if (Math.abs(t) > 84 * deg) continue;
      const [y0, y1] = [j * 2.04 + 0.1, j * 2.04 + 1.7];
      if (y1 > T(t) - 1.1 || y0 < (Math.abs(t) < 36 * deg ? B(t) + 1.2 : 0)) continue;
      const [a, b] = [t - step * 0.1, t + step * 0.1];
      face(out, 'skirt', [on(R + 0.1, a, y0), on(R + 0.1, b, y0), on(R + 0.1, b, y1), on(R + 0.1, a, y1)], gap);
    }
}

function fins(out, detail) {
  const step = (detail > 1 ? 1.05 : 3) * deg;
  const depth = 0.55;
  for (let i = -Math.floor(180 / (step / deg)); i * step < Math.PI - step / 2; i++) {
    const t = (i + 0.5) * step;
    const low = C(t) - 0.4;
    const rare = i % 3 === 0 || detail < 2;
    const high = rare ? top + 0.15 : Math.min(top + 0.1, along(dense, t / deg));
    if (high - low < 0.5) continue;
    if (Math.abs(t) > 88 * deg && detail > 1 && i % 6) continue;
    const w = 0.0021 * (detail > 1 ? 1 : 2);
    const [a, b] = [t - w, t + w];
    const r = Rf + depth;
    const at = (q, p, y) => on(q, p, y);
    face(out, 'metal', [at(r, a, low), at(r, b, low), at(r, b, high), at(r, a, high)], fin);
    face(out, 'metal', [at(Rf, a, low), at(r, a, low), at(r, a, high), at(Rf, a, high)], fin);
    face(out, 'metal', [at(r, b, low), at(Rf, b, low), at(Rf, b, high), at(r, b, high)], fin);
    face(out, 'metal', [at(r, a, high), at(r, b, high), at(Rf, b, high), at(Rf, a, high)], fin);
  }
  // Dark lower part behind the dense fins.
  const part = angles(detail).filter((t) => Math.abs(t) < 57.5 * deg && Math.abs(t) > 12 * deg);
  for (const side of [-1, 1]) {
    const own = part.filter((t) => Math.sign(t) === side && along(dense, t / deg) > C(t) + 0.05);
    strip(
      out,
      'glass',
      own.map((t) => on(Rf + 0.06, t, C(t))),
      own.map((t) => on(Rf + 0.06, t, Math.min(top - 0.01, along(dense, t / deg)))),
      drumLow,
    );
  }
}

/* ----------------------------------------------------------------- arch */

function arch(out, detail) {
  const n = [4, 10, 22][detail];
  const us = Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) / n);
  const end = 34.1 * deg;
  const frontOf = (u) => on(R, u * end, B(u * end));
  // Points of equal share of the height lie across the soffit from each other.
  const innerX = inner.map(([x, y]) => [-y, x]);
  const innerOf = (u) => {
    const y = (inner[0][1] * Math.max(0, B(u * end))) / sill[0][1];
    return [Math.sign(u) * along2(innerX, -y), y, back];
  };
  // Several strips across, because the two edges run in different directions.
  const across = [1, 2, 5][detail];
  const between = (k) => us.map((u) => innerOf(u).map((v, i) => v + ((frontOf(u)[i] - v) * k) / across));
  for (let k = 0; k < across; k++) strip(out, 'stone', between(k), between(k + 1), soffit);
  // Rear face of the arch toward the court.
  const wide = Math.sqrt(Rf ** 2 - (back - cz) ** 2);
  const lower = us.map(innerOf);
  const k0 = lower.findIndex((p) => p[0] > -wide);
  const cutAt = (p, q, x) => p.map((v, i) => v + ((q[i] - v) * (x - p[0])) / (q[0] - p[0]));
  const [endLeft, endRight] = [
    cutAt(lower[k0 - 1], lower[k0], -wide),
    cutAt(lower.at(-k0 - 1), lower.at(-k0), wide),
  ];
  const middle = [endLeft, ...lower.slice(k0, lower.length - k0), endRight];
  strip(out, 'stone', middle.toReversed(), middle.map((p) => [p[0], top - 0.1, back]).toReversed(), stone);
  // Outside the drum the face ends under the sloping edge of the skirt.
  const under = (p) => {
    const t = Math.atan2(p[0], back - cz);
    const share = (R - Math.hypot(p[0], back - cz)) / (R - Rf);
    return [p[0], Math.max(p[1], T(t) + (C(t) - T(t)) * share - 0.04), back];
  };
  for (const part of [[...lower.slice(0, k0), endLeft], [endRight, ...lower.slice(lower.length - k0)]])
    strip(out, 'stone', part.toReversed(), part.map(under).toReversed(), stone);
  for (const s of [-1, 1]) {
    const flip = (p) => (s < 0 ? p : p.toReversed());
    const [p, q] = [innerOf(s), frontOf(s)];
    const drop = (v) => [v[0], footing, v[2]];
    face(out, 'base', flip([drop(p), drop(q), q, p]), stone);
    // Wall from the foot of the arch to the end of the colonnade and the corner above it.
    const [x, , z] = inCourt(court.r - 1.9, s * limit, 0);
    const wall = (x0, z0, x1, z1, y0, y1) =>
      face(out, 'stone', flip([[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]]).toReversed(), stone);
    wall(x, z, p[0], back, footing, 13.7);
    wall(x, z, s * wide, back, 13.7, top - 0.1);
    face(out, 'stone', flip([[x, 13.7, z], [p[0], 13.7, back], [s * wide, 13.7, back]]).toReversed(), soffit);
    const [x1, , z1] = inCourt(court.r + 8.6, s * limit, 0);
    wall(x1, z1, x, z, footing, top - 0.45);
  }
}

/* ---------------------------------------------------------------- court */

const eave = 16.5;
function colonnade(out, detail) {
  const n = [8, 16, 36][detail];
  const list = Array.from({ length: n + 1 }, (_, i) => -limit + (2 * limit * i) / n);
  const arc = (r, y) => list.map((a) => inCourt(r, a, y));
  const glassR = court.r + 4.6;
  strip(out, 'glass', arc(glassR, footing), arc(glassR, 13.7), foyer);
  strip(out, 'stone', arc(glassR, 13.7), arc(court.r - 0.7, 13.7), soffit);
  // Beam, openings above it and the stepped cornice.
  strip(out, 'stone', arc(court.r - 0.7, 13.06), arc(court.r - 0.7, 16), detail ? shade : stone);
  strip(out, 'stone', arc(court.r - 0.7, 16), arc(court.r - 1.9, 16.02), stone);
  strip(out, 'stone', arc(court.r - 1.9, 16.02), arc(court.r - 1.9, eave), stone);
  if (detail) {
    strip(out, 'stone', arc(court.r - 0.95, 13), arc(court.r - 0.95, 13.75), stone);
    strip(out, 'stone', arc(court.r - 0.95, 13.75), arc(court.r - 0.7, 13.78), stone);
    strip(out, 'stone', arc(court.r - 0.7, 12.98), arc(court.r - 0.95, 13), stone);
    strip(out, 'stone', arc(court.r - 0.95, 15.6), arc(court.r - 0.95, 16.01), stone);
    strip(out, 'stone', arc(court.r + 0.4, 13.7), arc(court.r - 0.7, 12.98), stone);
  }
  const pitch = 0.16;
  const last = 6;
  for (let i = -last - 1; i <= last; i++) {
    const a = (i + 0.5) * pitch;
    if (detail) {
      const [x, , z] = inCourt(court.r, a, 0);
      turned(
        out,
        'stone',
        [
          [x, footing, z, 0.98],
          [x, 1.9, z, 0.98],
          [x, 2.1, z, 0.76],
          [x, 13.1, z, 0.72],
        ],
        detail > 1 ? 14 : 6,
        stone,
      );
    } else {
      const w = 0.02;
      const post = [
        inCourt(court.r, a - w, footing),
        inCourt(court.r, a + w, footing),
        inCourt(court.r, a + w, 13.5),
        inCourt(court.r, a - w, 13.5),
      ];
      face(out, 'stone', post, stone);
    }
    if (detail > 1) {
      const [x, , z] = inCourt(glassR - 0.1, a, 0);
      turned(out, 'stone', [[x, footing, z, 0.62], [x, 13.72, z, 0.62]], 8, stone);
      for (let k = 0; k < 2; k++) {
        const b = a + (k * pitch) / 2;
        if (Math.abs(b) > limit - 0.02) continue;
        const [p, q] = [b - 0.011, b + 0.011];
        const r = court.r - 0.95;
        const post = [
          inCourt(r, p, 13.7),
          inCourt(r, q, 13.7),
          inCourt(r, q, 15.65),
          inCourt(r, p, 15.65),
        ];
        face(out, 'stone', post, stone);
      }
    }
  }
  if (detail) {
    // The red hall wall shows through the middle of the foyer.
    const own = list.filter((a) => Math.abs(a) < 0.17);
    strip(
      out,
      'glass',
      own.map((a) => inCourt(glassR - 0.05, a, 0.2)),
      own.map((a) => inCourt(glassR - 0.05, a, 13)),
      hall,
    );
  }
  if (detail > 1) {
    const r = glassR - 0.12;
    const m = Math.round((2 * limit) / 0.0355);
    for (let i = 1; i < m; i++) {
      const a = -limit + (2 * limit * i) / m;
      const w = 0.0016;
      face(
        out,
        'metal',
        [inCourt(r, a - w, 0), inCourt(r, a + w, 0), inCourt(r, a + w, 13.7), inCourt(r, a - w, 13.7)],
        mullion,
      );
    }
    for (const y of [3.4, 6, 8.6, 11.2])
      strip(out, 'metal', arc(r - 0.03, y - 0.06), arc(r - 0.03, y + 0.06), mullion);
  }
  louvres(out, list, detail);
  // Floor of the court, open to the plaza, and its slope to the ground before the arch.
  const m = [6, 12, 20][detail];
  const edge = Array.from({ length: m + 1 }, (_, i) => -34.4 * deg + (68.8 * deg * i) / m);
  const rim = edge.map((t) => on(R + 1, t, 0));
  const ring = [
    ...rim.map(([x, , z]) => [x, z]),
    ...list.toReversed().map((a) => {
      const [x, , z] = inCourt(glassR, a, 0);
      return [x, z];
    }),
  ];
  for (const [a, b, c] of triangles(ring))
    face(out, 'base', [c, b, a].map((i) => [ring[i][0], 0, ring[i][1]]), paving);
  strip(out, 'base', edge.map((t) => on(R + 8, t, -1.1)), rim, paving);
  strip(out, 'base', edge.map((t) => on(R + 8, t, footing)), edge.map((t) => on(R + 8, t, -1.1)), paving);
  for (const s of [-1, 1]) {
    const t = s * 34.4 * deg;
    const wedge = [on(R + 1, t, footing), on(R + 8, t, footing), on(R + 8, t, -1.1), on(R + 1, t, 0)];
    face(out, 'base', s < 0 ? wedge : wedge.toReversed(), paving);
  }
}

/** The louvred roof that rises from the eave to the deck. */
function louvres(out, list, detail) {
  const r0 = court.r - 1.9;
  const r1 = court.r + 8.6;
  const rise = (r) => eave + ((top - 0.5 - eave) * (r - r0)) / (r1 - r0);
  strip(out, 'metal', list.map((a) => inCourt(r0, a, eave)), list.map((a) => inCourt(r1, a, rise(r1))), louvre);
  if (detail < 2) return;
  const n = 150;
  for (let i = 1; i < n; i++) {
    const a = -limit + (2 * limit * i) / n;
    const w = 0.0024;
    const p = (r, b) => inCourt(r, b, rise(r) + 0.05);
    face(out, 'metal', [p(r0 + 0.3, a - w), p(r0 + 0.3, a + w), p(r1 - 0.3, a + w), p(r1 - 0.3, a - w)], louvreGap);
  }
}

/* ---------------------------------------------------------------- roofs */

function roofs(out, detail) {
  const list = angles(detail);
  const level = top - 0.45;
  const r1 = court.r + 8.6;
  const n = [8, 16, 36][detail];
  const cut = Array.from({ length: n + 1 }, (_, i) => inCourt(r1, -limit + (2 * limit * i) / n, 0));
  // Deck behind the court.
  const half = Math.sqrt(Rf ** 2 - (back - cz) ** 2);
  const turn = Math.atan2(half, back - cz);
  const outer = [turn, ...list.filter((t) => t > turn + 0.01), ...list.filter((t) => t < -turn - 0.01), -turn];
  const corner = (s) => inCourt(court.r - 1.9, s * limit, 0);
  const ring = [...outer.map((t) => on(Rf, t, 0)), corner(-1), ...cut, corner(1)].map(([x, , z]) => [x, z]);
  for (const [a, b, c] of triangles(ring))
    face(out, 'roof', [c, b, a].map((i) => [ring[i][0], level, ring[i][1]]), deck);
  // Deck over the arch.
  const edge = turn;
  const front = [-edge, ...list.filter((t) => Math.abs(t) < edge - 0.01), edge].map((t) => on(Rf, t, 0));
  const lid = front.map(([x, , z]) => [x, z]);
  for (const [a, b, c] of triangles(lid))
    face(out, 'roof', [c, b, a].map((i) => [lid[i][0], top - 0.1, lid[i][1]]), deck);
}

/** Mapped outlines of the three hall crowns. */
const halls = [
  { ring: [[17.5, 6], [9.7, 20.6], [-3.5, 24], [-18.1, 19.5], [-23.1, 9.9], [-29.6, -16.4], [-29.1, -42.6], [-13.9, -58.8], [8.5, -57.6], [22.1, -41.9], [22, -18.2]], mid: 29.6, peak: 35.4, scale: 0.7 },
  { ring: [[58, 4.1], [43.1, 22.6], [36.7, 21.8], [28.5, 18.1], [21.9, 12.5], [26.6, -11.1], [39.7, -29.1], [52.2, -28.8], [60.7, -19.2]], mid: 26.6, peak: 29.4, scale: 0.68 },
  { ring: [[-33.9, -10.9], [-29.3, 13.9], [-34.4, 19.2], [-43.3, 23], [-52.5, 21.3], [-65.5, -0.3], [-65.6, -20.4], [-59.5, -29.6], [-47.1, -29.1]], mid: 26.6, peak: 29.4, scale: 0.68 },
];
function crowns(out, detail) {
  for (const { ring, mid, peak, scale } of halls) {
    const c = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    const points = area(ring) < 0 ? ring : ring.toReversed();
    const level = (s, y) => points.map(([x, z]) => [c[0] + (x - c[0]) * s, y, c[1] + (z - c[1]) * s]);
    const [low, high] = [level(0.985, top - 1), level(scale, mid)];
    points.forEach((_, i) => {
      const k = (i + 1) % points.length;
      const tone = i % 2 ? crown : crownDark;
      face(out, 'metal', [low[i], low[k], high[k]], tone);
      face(out, 'metal', [low[i], high[k], high[i]], crown);
      face(out, 'metal', [high[i], high[k], [c[0], peak, c[1]]], i % 2 ? crown : crownDark);
      if (detail > 1) {
        const lift = (p) => [p[0], p[1] + 0.05, p[2]];
        bar(out, 'metal', lift(low[i]), lift(high[i]), 0.22, tan);
        bar(out, 'metal', lift(high[i]), lift(high[k]), 0.22, tan);
        bar(out, 'metal', lift(high[i]), [c[0], peak - 0.02, c[1]], 0.18, tan);
      }
    });
  }
}

function build(out, detail) {
  skirt(out, detail);
  if (detail > 1) blocks(out);
  else if (detail) gaps(out);
  if (detail) fins(out, detail);
  arch(out, detail);
  colonnade(out, detail);
  roofs(out, detail);
  crowns(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
