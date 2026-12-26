/**
 * Liberty Stadium of 1960: an oval terrace bowl on a hillside with one covered grandstand.
 * +X runs along the pitch toward the south-southwest and +Z points west to the grandstand; Y = 0 is the pitch.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Grass, running track and markings',
    roughness: 0.95,
    metallic: 0,
  },
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Openings and brick infill',
    roughness: 0.8,
    metallic: 0,
  },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const terrace = tint('a8a397');
const riser = tint('8d887d');
const gangway = tint('bdb8ab');
const buff = tint('cfc1b0');
const pale = tint('dccfbf');
const plinth = tint('8b8478');
const brick = tint('a0664e');
const hollow = tint('5d5046');
const door = tint('56646f');
const green = tint('5b8c7c');
const fascia = tint('2f6457');
const soffit = tint('b9b5a8');
const steel = tint('8b9396');
const lamp = tint('d5d8d2');
const grass = tint('6f8650');
const track = tint('93705d');
const apron = tint('a59f92');
const line = tint('dcdccf');

const LOW = -9.5;
const RIM = 7;
const FRONT = 1.2;
const HALF = 42.2; // half of a straight of the 400 m track
const INNER = 48; // the stands begin here
const STAND = { x0: -54.5, x1: 47.5, back: 76, floor: 5.7, top: 9.08 };
/** Mapped back of the grandstand and the number of its bays. */
const BACK = [
  [-54.5, 83],
  [-27.3, 86.7],
  [-6.3, 89.3],
  [15.7, 87.3],
  [47.5, 82.3],
];
const BAYS = [9, 7, 7, 10];
const FLOORS = [-4.5, -1.1, 2.3, 5.7];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points[3] && Math.abs(dot(n, sub(points[3], points[0]))) > 1e-4) {
    for (const t of [
      [0, 1, 2],
      [0, 2, 3],
    ])
      face(
        out,
        slot,
        t.map((i) => points[i]),
        color,
        hint,
      );
    return;
  }
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  const facing = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, facing, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, facing, (w) => [w[0], w[2]], color);
}
/** Block over a plan quad; `skip` names faces that other parts hide: 0-3 sides, t, b. */
function block(out, slot, plan, y0, y1, color, skip = '', topColor = color) {
  const mid = [0, 1].map((k) => plan.reduce((s, p) => s + p[k], 0) / 4);
  for (let i = 0; i < 4; i++) {
    if (skip.includes(String(i))) continue;
    const [a, b] = [plan[i], plan[(i + 1) % 4]];
    const e = [b[1] - a[1], 0, a[0] - b[0]];
    const s = e[0] * (a[0] - mid[0]) + e[2] * (a[1] - mid[1]) < 0 ? -1 : 1;
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      color,
      e.map((v) => v * s),
    );
  }
  const level = (y) => plan.map((p) => [p[0], y, p[1]]);
  if (!skip.includes('t')) face(out, slot, level(y1), topColor, [0, 1, 0]);
  if (!skip.includes('b')) face(out, slot, level(y0), color, [0, -1, 0]);
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Evenly spaced points on a curve f(0..1). */
function even(f, count) {
  const fine = 400;
  const p = Array.from({ length: fine + 1 }, (_, i) => f(i / fine));
  const s = [0];
  for (let i = 1; i <= fine; i++)
    s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return Array.from({ length: count + 1 }, (_, k) => {
    const want = (s[fine] * k) / count;
    const i = Math.max(
      1,
      s.findIndex((v) => v >= want - 1e-9),
    );
    return mix(p[i - 1], p[i], (want - s[i - 1]) / (s[i] - s[i - 1]));
  });
}
const oval = (a) => [113 * Math.cos(a), 81.8 * Math.sin(a)];
/** Edge of a track-shaped figure with end radius r, met by the direction angle at each end. */
function capsule(r) {
  // quarter from the end axis (HALF + r, 0) to the middle of a long side (0, r)
  const arc = (r * Math.PI) / 2;
  return (t) => {
    const s = t * (arc + HALF);
    if (s <= arc) return [HALF + r * Math.cos(s / r), r * Math.sin(s / r)];
    return [HALF - (s - arc), r];
  };
}
const flip = (p, sx, sz) => p.map(([x, z]) => [x * sx, z * sz]);
/** Matching inner and outer edges, once around from one end of the grandstand to the other. */
function bowl(detail) {
  const n = [7, 11, 14, 18][detail];
  const edge = capsule(INNER);
  const quarter = [even(edge, n), even((t) => oval((t * Math.PI) / 2), n)];
  // the two quarters beside the grandstand end at its side walls
  const cut = (x) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2;
      if (edge(m)[0] > x) lo = m;
      else hi = m;
    }
    const a = Math.acos(x / 113);
    const m = Math.round(n * 0.7);
    return [even((t) => edge(t * lo), m), even((t) => oval(t * a), m)];
  };
  const south = cut(STAND.x1);
  const north = cut(-STAND.x0);
  const join = (k) => [
    ...south[k].toReversed(),
    ...flip(quarter[k], 1, -1).slice(1),
    ...flip(quarter[k], -1, -1).toReversed().slice(1),
    ...flip(north[k], -1, 1).slice(1),
  ];
  const count = [6, 10, 14, 20][detail];
  const xs = Array.from(
    { length: count + 1 },
    (_, i) => STAND.x0 + ((STAND.x1 - STAND.x0) * i) / count,
  );
  const depth = (x) =>
    Math.abs(x) <= HALF ? INNER : Math.sqrt(INNER ** 2 - (Math.abs(x) - HALF) ** 2);
  return {
    inner: join(0),
    outer: join(1),
    west: { inner: xs.map((x) => [x, depth(x)]), outer: xs.map((x) => [x, STAND.back]) },
  };
}

function steps(out, inner, outer, top, detail) {
  const rows = [1, 6, 9, 14][detail];
  const at = (i, t, y) => {
    const [x, z] = mix(inner[i], outer[i], t);
    return [x, y, z];
  };
  for (let i = 0; i + 1 < inner.length; i++) {
    const j = i + 1;
    const back = [-inner[i][0] - inner[j][0], 0, -inner[i][1] - inner[j][1]];
    face(out, 'concrete', [at(i, 0, 0), at(j, 0, 0), at(j, 0, FRONT), at(i, 0, FRONT)], buff, back);
    if (rows === 1) {
      face(
        out,
        'concrete',
        [at(i, 0, FRONT), at(j, 0, FRONT), at(j, 1, top), at(i, 1, top)],
        gangway,
        [0, 1, 0],
      );
      continue;
    }
    for (let r = 0; r < rows; r++) {
      const y = FRONT + ((top - FRONT) * r) / (rows - 1);
      const next = FRONT + ((top - FRONT) * (r + 1)) / (rows - 1);
      const [t0, t1] = [r / rows, (r + 1) / rows];
      face(
        out,
        'concrete',
        [at(i, t0, y), at(j, t0, y), at(j, t1, y), at(i, t1, y)],
        terrace,
        [0, 1, 0],
      );
      if (r + 1 < rows)
        face(
          out,
          'concrete',
          [at(i, t1, y), at(j, t1, y), at(j, t1, next), at(i, t1, next)],
          riser,
          back,
        );
    }
    // gangways: half steps up through the rows
    if (detail === 3 && i % 3 === 1) {
      for (let r = 0; r + 1 < rows; r++) {
        const y = FRONT + ((top - FRONT) * r) / (rows - 1);
        const rise = (top - FRONT) / (rows - 1) / 2;
        const t = (r + 0.5) / rows;
        const t1 = (r + 1) / rows;
        const p = (s, w) => {
          const a = mix(inner[i], outer[i], s);
          const b = mix(inner[j], outer[j], s);
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          return mix(a, b, 0.5 + w / l);
        };
        block(
          out,
          'concrete',
          [p(t, -0.6), p(t, 0.6), p(t1, 0.6), p(t1, -0.6)],
          y,
          y + rise,
          gangway,
          '2b',
        );
      }
    }
  }
}

function rim(out, outer, detail) {
  const wall = (i) => {
    const [x, z] = outer[i];
    const l = Math.hypot(x / 113 ** 2, z / 81.8 ** 2);
    return [x / 113 ** 2 / l, z / 81.8 ** 2 / l];
  };
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b] = [outer[i], outer[i + 1]];
    const [na, nb] = [wall(i), wall(i + 1)];
    const o = [a[0] + na[0] * 0.35, a[1] + na[1] * 0.35];
    const q = [b[0] + nb[0] * 0.35, b[1] + nb[1] * 0.35];
    // plan order: inside a, inside b, outside b, outside a
    block(out, 'wall', [a, b, q, o], LOW, RIM + 1, buff, '013tb');
    block(out, 'wall', [a, b, q, o], RIM, RIM + 1, buff, '123b', pale);
    if (detail >= 2 && i > 0) {
      const t = [-na[1], na[0]];
      const p = (u, v) => [a[0] + t[0] * u + na[0] * v, a[1] + t[1] * u + na[1] * v];
      block(
        out,
        'wall',
        [p(-0.2, 0.3), p(0.2, 0.3), p(0.2, 0.65), p(-0.2, 0.65)],
        LOW,
        RIM + 0.7,
        pale,
        '0b',
      );
    }
  }
}

function field(out, detail) {
  const n = [6, 10, 14, 18][detail];
  const ring = (r) => {
    const q = even(capsule(r), n);
    return [
      ...q,
      ...flip(q, -1, 1).toReversed().slice(1),
      ...flip(q, -1, -1).slice(1),
      ...flip(q, 1, -1).toReversed().slice(1, -1),
    ];
  };
  const up = [0, 1, 0];
  const lift = (p, y) => p.map(([x, z]) => [x, y, z]);
  const kerb = ring(36.5);
  // the grass in slices across the pitch, so that no long thin triangles arise
  const half = kerb.length / 2;
  for (let i = 0; i < half; i++) {
    const [a, b] = [kerb[i], kerb[i + 1]];
    const [c, d] = [
      kerb[(kerb.length - i - 1) % kerb.length],
      kerb[(kerb.length - i) % kerb.length],
    ];
    const points = i === 0 ? [a, b, c] : i === half - 1 ? [a, b, d] : [a, b, c, d];
    face(out, 'field', lift(points, 0), grass, up);
  }
  const band = (r0, r1, y, color) => {
    const [p, q] = [ring(r0), ring(r1)];
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      face(out, 'field', lift([p[i], p[j], q[j], q[i]], y), color, up);
    }
  };
  band(36.5, 46.3, 0, track);
  band(46.3, INNER, 0, apron);
  if (detail < 2) return;
  if (detail === 3) for (let k = 0; k < 8; k++) band(36.6 + k * 1.22, 36.68 + k * 1.22, 0.04, line);
  const mark = (x0, x1, z0, z1) => face(out, 'field', lift(rect(x0, x1, z0, z1), 0.05), line, up);
  for (const s of [-1, 1]) {
    const x = (a, b, z0, z1) => mark(Math.min(s * a, s * b), Math.max(s * a, s * b), z0, z1);
    mark(-49.9, 49.9, s * 32 - 0.06, s * 32 + 0.06);
    x(49.9, 50.02, -32.06, 32.06);
    x(33.5, 33.62, -20.16, 20.16);
    x(33.62, 49.9, 20.04, 20.16);
    x(33.62, 49.9, -20.16, -20.04);
    x(44.5, 44.62, -9.16, 9.16);
    x(44.62, 49.9, 9.04, 9.16);
    x(44.62, 49.9, -9.16, -9.04);
    const bar = (z0, z1, y0, y1) =>
      block(
        out,
        'metal',
        rect(Math.min(s * 50.1, s * 50.22), Math.max(s * 50.1, s * 50.22), z0, z1),
        y0,
        y1,
        line,
        y0 ? '' : 'b',
      );
    bar(-3.78, -3.66, 0, 2.44);
    bar(3.66, 3.78, 0, 2.44);
    bar(-3.78, 3.78, 2.44, 2.56);
  }
  mark(-0.06, 0.06, -31.94, 31.94);
  const m = 24;
  for (let i = 0; i < m; i++) {
    const p = (r, k) => [r * Math.cos((k * 2 * Math.PI) / m), r * Math.sin((k * 2 * Math.PI) / m)];
    face(
      out,
      'field',
      lift([p(9.09, i), p(9.09, i + 1), p(9.21, i + 1), p(9.21, i)], 0.08),
      line,
      up,
    );
  }
}

/** One stretch of the back wall: u along it, d outward. */
function stretch(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const n = e[0] > 0 ? [-e[1], e[0]] : [e[1], -e[0]];
  return { l, n, at: (u, d) => [a[0] + e[0] * u + n[0] * d, a[1] + e[1] * u + n[1] * d] };
}
function back(out, detail) {
  let index = 0;
  BACK.slice(0, -1).forEach((a, s) => {
    const w = stretch(a, BACK[s + 1]);
    const out3 = [w.n[0], 0, w.n[1]];
    const wall = (slot, u0, u1, y0, y1, d, color, hint = out3) => {
      const [p, q] = [w.at(u0, d), w.at(u1, d)];
      face(
        out,
        slot,
        [
          [p[0], y0, p[1]],
          [q[0], y0, q[1]],
          [q[0], y1, q[1]],
          [p[0], y1, p[1]],
        ],
        color,
        hint,
      );
    };
    const post = (slot, u0, u1, y0, y1, d0, d1, color, skip = '0b') =>
      block(
        out,
        slot,
        [w.at(u0, d0), w.at(u1, d0), w.at(u1, d1), w.at(u0, d1)],
        y0,
        y1,
        color,
        skip,
      );
    wall('wall', 0, w.l, LOW, FLOORS[0], 0, plinth);
    // inside of the gallery behind the last row
    wall('wall', 0, w.l, STAND.floor, STAND.top, -0.3, pale, [-w.n[0], 0, -w.n[1]]);
    const count = BAYS[s];
    const pitch = w.l / count;
    if (detail === 0) {
      wall('wall', 0, w.l, FLOORS[0], STAND.floor, 0, buff);
      wall('shade', 0, w.l, STAND.floor, STAND.top, 0, brick);
      return;
    }
    wall('shade', 0, w.l, STAND.floor, STAND.top, 0, brick);
    for (let i = 0; i < count; i++, index++) {
      const u = i * pitch;
      const stair = index === 6 || index === 26;
      if (!stair) wall('wall', u, u + pitch, FLOORS[0], STAND.floor, 0, buff);
      else {
        // stair bay: set back behind an arched slab, with one grille high up
        const deep = -1.3;
        wall('wall', u, u + pitch, 4.9, STAND.floor, 0, buff);
        wall('wall', u, u + pitch, FLOORS[0], 4.9, deep, pale);
        for (const [v, k] of [
          [u, 1],
          [u + pitch, -1],
        ]) {
          const [p, q] = [w.at(v, 0), w.at(v, deep)];
          const t = sub([...w.at(1, 0), 0], [...w.at(0, 0), 0]);
          face(
            out,
            'wall',
            [
              [p[0], FLOORS[0], p[1]],
              [q[0], FLOORS[0], q[1]],
              [q[0], 4.9, q[1]],
              [p[0], 4.9, p[1]],
            ],
            pale,
            [t[0] * k, 0, t[1] * k],
          );
        }
        const slab = [w.at(u, 0), w.at(u + pitch, 0), w.at(u + pitch, deep), w.at(u, deep)];
        const level = (y) => slab.map((p) => [p[0], y, p[1]]);
        face(out, 'wall', level(4.9), pale, [0, -1, 0]);
        face(out, 'wall', level(FLOORS[0]), pale, [0, 1, 0]);
        wall('shade', u + 0.5, u + pitch - 0.7, 3.2, 4.3, deep + 0.05, hollow);
        if (detail === 3)
          for (let v = u + 0.62; v < u + pitch - 0.75; v += 0.3)
            post('wall', v, v + 0.12, 3.2, 4.3, deep + 0.05, deep + 0.14, pale, '0');
      }
      if (detail >= 2) {
        // ribs up to the gallery floor, posts between the brick panels above it
        post('wall', u - 0.14, u + 0.14, FLOORS[0], STAND.floor - 0.05, -0.02, 0.22, pale, '0');
        post('wall', u - 0.17, u + 0.17, STAND.floor + 0.25, STAND.top, -0.02, 0.26, pale, '0bt');
        if (index % 2) wall('shade', u + 0.6, u + pitch - 0.6, 7.75, 8.3, 0.05, hollow);
        if (!stair && index % 3 !== 1)
          wall('shade', u + 0.45, u + pitch - 0.45, FLOORS[0] + 0.1, -2.1, 0.05, door);
      }
      if (stair) continue;
      for (const y of [FLOORS[2] - 1.05, FLOORS[3] - 1.15]) {
        const [u0, u1] = detail === 1 ? [u, u + pitch] : [u + 0.18, u + pitch - 0.18];
        wall('shade', u0, u1, y, y + 0.9, 0.05, detail === 3 ? hollow : tint('8f7f70'));
        if (detail < 3) continue;
        const m = 7;
        for (let k = 0; k <= m; k++) {
          const v = u0 + ((u1 - u0 - 0.1) * k) / m;
          post('wall', v, v + 0.1, y, y + 0.9, 0.05, 0.12, buff, '0tb');
        }
        for (const h of [0, 0.4, 0.8])
          post('wall', u0, u1, y + h, y + h + 0.1, 0.05, 0.16, buff, '013');
      }
    }
    post('wall', 0, w.l, STAND.floor - 0.05, STAND.floor + 0.25, -0.02, 0.32, pale, '0');
  });
}
function stand(out, detail) {
  back(out, detail);
  const up = [0, 1, 0];
  const down = [0, -1, 0];
  // side walls: along the rows inside the bowl, full height outside it
  for (const [x, z0, z1, side] of [
    [STAND.x0, 46.4, 83, -1],
    [STAND.x1, 47.7, 82.3, 1],
  ]) {
    const xs = [x - 0.15, x + 0.15];
    const edge = 81.8 * Math.sqrt(1 - (x / 113) ** 2);
    const slope = (z) => FRONT + 1 + ((RIM - FRONT) * (z - z0)) / (edge - z0);
    for (const k of [0, 1])
      face(
        out,
        'wall',
        [
          [xs[k], 0, z0],
          [xs[k], 0, edge],
          [xs[k], slope(edge), edge],
          [xs[k], slope(z0), z0],
        ],
        buff,
        [k ? 1 : -1, 0, 0],
      );
    face(
      out,
      'wall',
      [
        [xs[0], slope(z0), z0],
        [xs[1], slope(z0), z0],
        [xs[1], slope(edge), edge],
        [xs[0], slope(edge), edge],
      ],
      pale,
      up,
    );
    face(
      out,
      'wall',
      [
        [xs[0], 0, z0],
        [xs[1], 0, z0],
        [xs[1], slope(z0), z0],
        [xs[0], slope(z0), z0],
      ],
      buff,
      [0, 0, -1],
    );
    const plan = side < 0 ? rect(x - 0.15, x + 0.15, edge, z1) : rect(x - 0.15, x + 0.15, edge, z1);
    block(out, 'wall', plan, LOW, STAND.top, buff, 'tb');
  }
  // gallery floor and roof follow the mapped back
  const front = 60;
  const ROOF = { low: 9.3, high: 14.2, deep: 0.45 };
  const stretches =
    detail === 0
      ? [
          [0, 2],
          [2, 4],
        ]
      : [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
        ];
  for (const [i, j] of stretches) {
    const [a, b] = [BACK[i], BACK[j]];
    face(
      out,
      'concrete',
      [
        [a[0], STAND.floor, STAND.back],
        [b[0], STAND.floor, STAND.back],
        [b[0], STAND.floor, b[1] - 0.2],
        [a[0], STAND.floor, a[1] - 0.2],
      ],
      apron,
      up,
    );
    const xa = i === 0 ? a[0] - 1 : a[0];
    const xb = j === 4 ? b[0] + 1 : b[0];
    const top = [
      [xa, ROOF.low, a[1] + 1],
      [xb, ROOF.low, b[1] + 1],
      [xb, ROOF.high, front],
      [xa, ROOF.high, front],
    ];
    const under = top.map(([x, y, z]) => [x, y - ROOF.deep, z]);
    face(out, 'roof', top, green, up);
    face(out, 'metal', under, soffit, down);
    face(out, 'metal', [top[0], top[1], under[1], under[0]], fascia, [0, 0, 1]);
    face(out, 'metal', [top[2], top[3], under[3], under[2]], fascia, [0, 0, -1]);
    if (i === 0) face(out, 'metal', [top[0], top[3], under[3], under[0]], fascia, [-1, 0, 0]);
    if (j === 4) face(out, 'metal', [top[1], top[2], under[2], under[1]], fascia, [1, 0, 0]);
  }
  if (detail === 0) return;
  // roof posts stand in the rows
  const n = detail === 1 ? 6 : 12;
  for (let i = 0; i <= n; i++) {
    const x = STAND.x0 + 1.2 + ((STAND.x1 - STAND.x0 - 2.4) * i) / n;
    const z = 72.5;
    let k = 0;
    while (k < 3 && BACK[k + 1][0] < x) k++;
    const t = (x - BACK[k][0]) / (BACK[k + 1][0] - BACK[k][0]);
    const rear = BACK[k][1] + (BACK[k + 1][1] - BACK[k][1]) * t + 1;
    const y = ROOF.low + ((ROOF.high - ROOF.low) * (rear - z)) / (rear - front) - ROOF.deep + 0.1;
    block(out, 'metal', rect(x - 0.17, x + 0.17, z - 0.17, z + 0.17), 4.5, y, steel, 'tb');
  }
}

/** Small mapped block on the east rim. */
function annex(out, detail) {
  const plan = rect(-17.9, 6.6, -84.5, -77.4);
  block(out, 'wall', plan, LOW, 10.2, buff, 'tb');
  block(out, 'wall', rect(-18.2, 6.9, -84.8, -77.1), 10.2, 10.6, pale);
  if (detail < 1) return;
  for (let i = 0; i < 5; i++) {
    const x = -16.6 + i * 4.75;
    face(
      out,
      'shade',
      [
        [x, 8.3, -77.35],
        [x + 3, 8.3, -77.35],
        [x + 3, 9.6, -77.35],
        [x, 9.6, -77.35],
      ],
      hollow,
      [0, 0, 1],
    );
  }
}

function masts(out, detail) {
  for (const [x, z] of [
    [-70, 72],
    [95, 53],
    [95, -53],
    [-95, -53],
  ]) {
    const l = Math.hypot(x, z);
    const n = [-x / l, -z / l];
    const t = [-n[1], n[0]];
    const p = (u, d) => [x + t[0] * u + n[0] * d, z + t[1] * u + n[1] * d];
    const square = (u0, u1, d0, d1) => [p(u0, d0), p(u1, d0), p(u1, d1), p(u0, d1)];
    block(out, 'metal', square(-0.4, 0.4, -0.4, 0.4), LOW, 14, steel, 'b');
    block(out, 'metal', square(-0.28, 0.28, -0.28, 0.28), 14, 37.6, steel, 'b');
    if (detail < 2) {
      block(out, 'metal', square(-2.2, 2.2, 0.35, 0.6), 30.6, 38, lamp);
      continue;
    }
    for (const u of [-2.1, -0.06, 1.98])
      block(out, 'metal', square(u, u + 0.12, 0.3, 0.42), 30.6, 38, steel);
    for (let r = 0; r < 10; r++) {
      const y = 30.7 + r * 0.76;
      block(out, 'metal', square(-2.25, 2.25, 0.42, 0.52), y, y + 0.1, steel);
      if (detail === 2) block(out, 'metal', square(-2.2, 2.2, 0.52, 0.74), y - 0.12, y + 0.3, lamp);
      else
        for (let c = 0; c < 6; c++) {
          const u = -2.1 + c * 0.76;
          block(out, 'metal', square(u, u + 0.42, 0.52, 0.8), y - 0.12, y + 0.3, lamp);
        }
    }
  }
}

function build(out, detail) {
  const plan = bowl(detail);
  field(out, detail);
  steps(out, plan.inner, plan.outer, RIM, detail);
  steps(out, plan.west.inner, plan.west.outer, STAND.floor, detail);
  rim(out, plan.outer, detail);
  stand(out, detail);
  annex(out, detail);
  masts(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
