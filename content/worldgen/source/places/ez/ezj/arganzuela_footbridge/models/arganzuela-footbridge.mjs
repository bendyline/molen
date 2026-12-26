/**
 * Arganzuela footbridge, Madrid: two conical lattice tubes, each wound with one broad spiral of metal mesh,
 * that end out of line on an artificial hill. +X runs north-northeast, away from the river; level 0 is the park at 577 m.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Twice the signed area of a plan ring in x and z. */
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A level or sloping surface over any plan outline, holes after the outer ring. */
function cap(out, slot, rings, height, up, color) {
  const points = rings.flat();
  const holes = [];
  let count = 0;
  for (const ring of rings) {
    if (count) holes.push(count);
    count += ring.length;
  }
  const y = typeof height === 'function' ? height : () => height;
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((k) => [points[k][0], y(...points[k]), points[k][1]]);
    poly(out, slot, p, [0, up, 0], color);
  }
}

/** Upright faces along a plan ring, looking away from its inside (or into it). */
function wall(out, slot, ring, y0, y1, color, { inward = false, open = false } = {}) {
  const side = area(ring) > 0 !== inward ? 1 : -1;
  for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const points = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    poly(out, slot, points, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], color);
  }
}

/** An upright block over a plan ring: walls, top and, on request, its underside. */
function solid(out, slot, ring, y0, y1, color, { bottom = false, top = slot, topColor } = {}) {
  wall(out, slot, ring, y0, y1, color);
  cap(out, top, [ring], y1, 1, topColor ?? color);
  if (bottom) cap(out, slot, [ring], y0, -1, color);
}

/** The plan ring of a rectangle by its middle, half sizes and turn (radians, x toward z). */
function rect(cx, cz, hx, hz, turn = 0) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

/** Faces between two rows of points of one length, facing away from `inside(point)`. */
function skin(out, slot, lower, upper, away, color, closed = true) {
  const n = lower.length;
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const k = (i + 1) % n;
    const p = [lower[i], lower[k], upper[k], upper[i]];
    const mid = p.reduce((s, q) => s.map((v, j) => v + q[j] / 4), [0, 0, 0]);
    const way = away(mid, i);
    const shade = typeof color === 'function' ? color(i, mid) : color;
    // Two triangles where the four corners do not lie in one plane.
    const flat =
      Math.abs(
        dot(
          newell(p.slice(0, 3)),
          p[3].map((v, j) => v - p[0][j]),
        ),
      ) < 0.004;
    const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-4;
    if (same(p[2], p[3])) poly(out, slot, p.slice(0, 3), way, shade);
    else if (same(p[0], p[1])) poly(out, slot, p.slice(1), way, shade);
    else if (flat) poly(out, slot, p, way, shade);
    else {
      poly(out, slot, [p[0], p[1], p[2]], way, shade);
      poly(out, slot, [p[0], p[2], p[3]], way, shade);
    }
  }
}

export const surfaces = {
  mesh: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.15 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.12 },
  wood: { graph: 'wood_vertical', slot: 'foundation', roughness: 0.86, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'grass hill',
    slot: 'foundation',
    roughness: 1,
    metallic: 0,
  },
};
const frame = [0.47, 0.465, 0.445];
const rib = [0.4, 0.4, 0.39];
const screen = [
  [0.37, 0.38, 0.385],
  [0.335, 0.345, 0.35],
];
const inner = [0.3, 0.305, 0.305];
const dark = [0.05, 0.05, 0.052];
const planks = [
  [0.36, 0.3, 0.235],
  [0.32, 0.265, 0.205],
];
const pale = [0.43, 0.41, 0.375];
const grass = [0.13, 0.165, 0.055];

/** Ends of the two tubes: plan from relation 18372183, lengths 150 and 128 m, one turn of the spirals on 16 to 16.7 m. */
const south = {
  a: [-88.1, 2.1, 1.34],
  b: [61.9, 6.1, 1.4],
  radius: [3, 6],
  deck: [4.5, 7.35],
  piers: [13.7, 128.7],
  foot: [-0.3, -0.3],
  narrow: 0,
  turns: 18 * Math.PI,
  hand: -1,
};
const north = {
  a: [67.7, 6.1, 14.2],
  b: [195.7, 1.6, 19.35],
  radius: [6, 3],
  deck: [7.35, 4.5],
  piers: [18.3, 114.3],
  foot: [1, -0.7],
  narrow: 1,
  turns: 16 * Math.PI,
  hand: 1,
};
function cone(body) {
  const { a, b, radius } = body;
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
  const r = (t) => radius[0] + (radius[1] - radius[0]) * t;
  const lift = 0.45;
  /** Point at share t along the tube, angle from the top, distance from the skin. */
  const on = (t, angle, off = 0) => {
    const [x, y, z] = lerp(a, b, t);
    const w = r(t) + off;
    const side = w * Math.sin(angle);
    return [x - uz * side, y + r(t) * lift + w * Math.cos(angle), z + ux * side];
  };
  const floor = (t, side, y) => {
    const p = lerp(a, b, t);
    const w = ((body.deck[0] + (body.deck[1] - body.deck[0]) * t) / 2) * side;
    return [p[0] - uz * w, p[1] + y, p[2] + ux * w];
  };
  // The helices keep their pitch while the tube widens; the turn counts from the narrow portal.
  const flip = (t) => (body.narrow ? 1 - t : t);
  const angle = (t) => body.turns * flip(t);
  /** Share of the length where the helix has turned by `turn`, kept inside the tube. */
  const share = (turn) => flip(Math.min(1, Math.max(0, turn / body.turns)));
  return { on, floor, angle, share, length, along: [ux, 0, uz] };
}

const levels = [
  { steps: 36, sectors: 6, strands: 1, floor: 2, blades: 0, posts: 0, sides: 3 },
  { steps: 72, sectors: 10, strands: 2, floor: 6, blades: 0, posts: 0, sides: 3 },
  { steps: 126, sectors: 16, strands: 4, floor: 30, blades: 1.62, posts: 38, sides: 3 },
  { steps: 324, sectors: 32, strands: 4, floor: 60, blades: 0.81, posts: 75, sides: 4 },
];
/** Both pairs of diagonals start on an upper chord at each portal. */
const START = Math.PI / 4;
const TURN = Math.PI * 2;

/** A strip that lies on the round, seen from outside, from inside or from both. */
function strip(out, slot, [a, b, c, d], away, color, sides) {
  if (sides !== 1) poly(out, slot, [a, b, c, d], away, color);
  if (sides) poly(out, slot, [a, b, c, d], [-away[0], -away[1], -away[2]], color);
}

/**
 * One band of mesh, half of the round wide, follows the diagonals of one hand and leaves the other half open.
 * Both portals cut it off along the diagonals of the other hand. The faces lie between straight lines of the cone.
 */
function bands(out, body, t, look) {
  const step = TURN / look.sectors;
  const from = (a) => Math.max(a - START - Math.PI, START + TURN - a);
  const to = (a) => Math.min(a - START, 2 * body.turns + START - a);
  const count = Math.ceil((body.turns + Math.PI / 2) / step);
  const at = (a, turn, off) => t.on(t.share(turn), a * body.hand, off);
  for (let j = 0; j < count; j++) {
    const [u, v] = [START + j * step, START + (j + 1) * step];
    const [a, b, c, d] = [from(u), from(v), to(v), to(u)];
    if (Math.max(c - b, d - a) < 0.01) continue;
    const mid = ((u + v) / 2) * body.hand;
    const way = t.on(0.5, mid, 5).map((n, k) => n - t.on(0.5, mid, 0)[k]);
    const face = (off) => [
      at(u, Math.min(a, d), off),
      at(v, Math.min(b, c), off),
      at(v, c, off),
      at(u, d, off),
    ];
    const sheet = (points, toward, color) => {
      const p = points.filter((q, i) => {
        const o = points[(i + 1) % points.length];
        return Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) > 0.02;
      });
      if (p.length > 2) poly(out, 'mesh', p, toward, color);
    };
    sheet(face(0.12), way, screen[j % 2]);
    sheet(
      face(0.06),
      way.map((n) => -n),
      inner,
    );
  }
}

/**
 * Flat blades across the tube. They carry the mesh, close the vault between the two upper chords,
 * and hang in the open half from the upper chords down to the next diagonals.
 */
function blades(out, body, t, look) {
  const n = Math.round(t.length / look.blades);
  const half = look.blades * 0.27;
  const part = look.blades > 1 ? Math.PI / 6 : Math.PI / 12;
  const rest = (v) => ((v % TURN) + TURN) % TURN;
  const hang = (u) => Math.max(0, Math.min(u, Math.PI - u));
  for (let i = 1; i < n; i++) {
    const s = i / n;
    const turn = t.angle(s);
    const reach = Math.min(Math.PI, turn, body.turns - turn);
    const low = rest(turn);
    const list = [
      [low, low + Math.PI, 1],
      [low - TURN, low - Math.PI, 1],
      [-Math.PI / 2 - hang(rest(turn - Math.PI * 1.5)), hang(low), 2],
    ];
    for (const [from, to, sides] of list) {
      const [a, b] = [Math.max(from, -reach), Math.min(to, reach)];
      if (b - a < 0.05) continue;
      const k = Math.ceil((b - a) / part);
      for (let j = 0; j < k; j++) {
        const [u, v] = [a + ((b - a) * j) / k, a + ((b - a) * (j + 1)) / k].map(
          (q) => (START + q) * body.hand,
        );
        const off = sides === 1 ? -0.03 : -0.05;
        const d = half / t.length;
        const face = [
          t.on(s - d, u, off),
          t.on(s + d, u, off),
          t.on(s + d, v, off),
          t.on(s - d, v, off),
        ];
        const m = (u + v) / 2;
        strip(
          out,
          'steel',
          face,
          t.on(s, m, 1).map((q, w) => q - t.on(s, m, 0)[w]),
          rib,
          sides,
        );
      }
    }
  }
}

function lattice(out, body, t, look) {
  // Four straight chords, a quarter turn apart, from portal curve to portal curve.
  for (let q = 0; q < 4; q++) {
    const at = START * body.hand + (q * Math.PI) / 2;
    const cut = [0, 0.5, 1, 0.5][q] * (Math.PI / body.turns);
    bar(out, 'steel', t.on(cut, at, -0.28), t.on(1 - cut, at, -0.28), 0.36, frame, look.sides);
  }
  // Two diagonals of each hand. They cross on the chords and close both portals.
  const flat = look.strands < 4;
  for (let k = 0; k < 4; k++) {
    if (look.strands === 1 && k < 2) continue;
    const way = k > 1 ? -1 : 1;
    const from = START + (k % 2) * Math.PI;
    const n = look.steps;
    const first = k % 2 ? Math.PI / 2 : 0;
    const turnAt = (i) => first + ((body.turns - 2 * first) * i) / n;
    const path = (i, wide = 0, off = -0.27) =>
      t.on(t.share(turnAt(i) + wide), (from + way * (turnAt(i) - wide * 1.2)) * body.hand, off);
    for (let i = 0; i < n; i++) {
      if (!flat) {
        bar(out, 'steel', path(i), path(i + 1.05), 0.48, frame, look.sides);
        continue;
      }
      const w = 0.08;
      const mid = path(i + 0.5);
      const away = path(i + 0.5, 0, 1).map((q, m) => q - mid[m]);
      strip(
        out,
        'steel',
        [path(i, -w), path(i, w), path(i + 1, w), path(i + 1, -w)],
        away,
        frame,
        look.strands > 1 ? 2 : 0,
      );
    }
  }
}

function walk(out, body, t, look) {
  const n = look.floor;
  // The deck runs on to the street and to the landing on the hill.
  const list = Array.from({ length: n + 1 }, (_, i) => i / n);
  const [first, last] = [
    -(body.narrow ? 2 : 10.2) / t.length,
    1 + (body.narrow ? 6 : 3) / t.length,
  ];
  const over = [first, ...list, last];
  const at = (u, s, y) => {
    const p = t.floor(Math.min(1, Math.max(0, u)), s, y);
    const [end, more] = u < 0 ? [body.a, u] : u > 1 ? [body.b, u - 1] : [body.a, 0];
    const street = end[1] < 4 && more ? (body.narrow ? -0.5 : -1.1) : 0;
    return [
      p[0] + t.along[0] * more * t.length,
      p[1] + street,
      p[2] + t.along[2] * more * t.length,
    ];
  };
  for (let i = 0; i + 1 < over.length; i++) {
    const [u, v] = [over[i], over[i + 1]];
    poly(
      out,
      'wood',
      [at(u, 1, 0), at(v, 1, 0), at(v, -1, 0), at(u, -1, 0)],
      [0, 1, 0],
      planks[i % 2],
    );
  }
  const runs = [
    [first, 0],
    [0, 1],
    [1, last],
  ];
  for (const [u, v] of runs) {
    poly(
      out,
      'steel',
      [at(u, 1, -0.45), at(v, 1, -0.45), at(v, -1, -0.45), at(u, -1, -0.45)],
      [0, -1, 0],
      frame,
    );
    for (const s of [-1, 1]) {
      const across = [-t.along[2] * s, 0, t.along[0] * s];
      poly(
        out,
        'steel',
        [at(u, s, -0.45), at(v, s, -0.45), at(v, s, 0), at(u, s, 0)],
        across,
        frame,
      );
      if (!look.posts) continue;
      for (const y of look.sides > 3 ? [0.35, 0.75, 1.1] : [1.1])
        bar(out, 'steel', at(u, s * 0.95, y), at(v, s * 0.95, y), 0.05, rib, 3);
      const m = Math.max(1, Math.round(look.posts * (v - u)));
      for (let i = 0; i <= m; i++) {
        const p = u + ((v - u) * i) / m;
        bar(out, 'steel', at(p, s * 0.95, 0), at(p, s * 0.95, 1.1), 0.05, rib, 3);
      }
    }
  }
  if (!look.posts) return;
  // Lamp masts and long wooden benches stand on the middle line.
  const lamps = Math.round(t.length / 16.4);
  for (let i = 0; i < lamps; i++) {
    const s = (i + 0.5) / lamps;
    const [x, y, z] = t.floor(s, 0, 0);
    const high = 1.45 * (body.radius[0] + (body.radius[1] - body.radius[0]) * s) - 1.7;
    bar(out, 'steel', [x, y, z], [x, y + high, z], 0.11, rib, 3);
    if (look.sides < 4) continue;
    for (const [u, w] of [
      [0.5, 0.45],
      [0.5, -0.45],
      [-0.5, 0.45],
      [-0.5, -0.45],
    ]) {
      bar(out, 'steel', [x, y + high - 0.25, z], [x + u, y + high + 0.3, z + w], 0.07, rib, 3);
      solid(
        out,
        'steel',
        rect(x + u, z + w, 0.36, 0.28, 0.6),
        y + high + 0.2,
        y + high + 0.55,
        dark,
      );
    }
    const seat = t.floor(s + (s < 0.5 ? 5 : -5) / t.length, 0, 0);
    solid(
      out,
      'wood',
      rect(seat[0], seat[2], 5.2, 0.75, Math.atan2(t.along[2], t.along[0])),
      seat[1] - 0.3,
      seat[1] + 0.45,
      planks[1],
    );
  }
}

/** Leaning plates in pairs. Their feet stand closer together and nearer to the middle of the span. */
function piers(out, body, t, look) {
  body.piers.forEach((x, i) => {
    const s = x / t.length;
    const lean = i ? -1.3 : 1.3;
    const feet = [];
    for (const side of [-1, 1]) {
      const top = t.on(s, Math.PI - side * 0.8, -0.05);
      const foot = [
        top[0] + t.along[0] * lean + t.along[2] * side * 0.5,
        body.foot[i],
        top[2] + t.along[2] * lean - t.along[0] * side * 0.5,
      ];
      feet.push(foot);
      const face = (p, w) => {
        const [c, d] = [t.along[0] * w, t.along[2] * w];
        return [-1, 1].map((m) => [p[0] + c * m, p[1], p[2] + d * m]);
      };
      const [a, b] = face(foot, 0.42);
      const [d, c] = face(top, 0.72);
      const wide = [-t.along[2] * 0.17 * side, 0, t.along[0] * 0.17 * side];
      const shift = (list, k) => list.map((p) => [p[0] + wide[0] * k, p[1], p[2] + wide[2] * k]);
      poly(out, 'steel', shift([a, b, c, d], 1), wide, frame);
      poly(
        out,
        'steel',
        shift([a, b, c, d], -1),
        wide.map((q) => -q),
        frame,
      );
      if (!look.posts) continue;
      for (const [p, q, m] of [
        [a, d, -1],
        [b, c, 1],
      ]) {
        const edge = [...shift([p, q], 1), ...shift([q, p], -1)];
        poly(out, 'steel', edge, [t.along[0] * m, 0, t.along[2] * m], frame);
      }
    }
    const mid = lerp(feet[0], feet[1], 0.5);
    const gap = Math.hypot(feet[0][0] - feet[1][0], feet[0][2] - feet[1][2]);
    const block = rect(mid[0], mid[2], 3, gap + 1.8, Math.atan2(t.along[2], t.along[0]));
    solid(out, 'concrete', block, body.foot[i] - 2.4, body.foot[i], pale);
  });
}

/** The artificial hill with the landing between the two tubes, after the levels of the national terrain model. */
function hill(out, detail) {
  const landing = [
    [57.6, -4.4],
    [64.5, -7.4],
    [73.6, -2.5],
    [75, 7.4],
    [73.4, 21.4],
    [63.6, 23.4],
    [56.4, 17.2],
    [55.4, 7.2],
  ];
  // Distance to the ground 1, 3 and 5.5 m under the landing in each direction.
  const slopes = [
    [4, 9, 18],
    [10, 25, 42],
    [9, 19, 34],
    [6, 13, 26],
    [7, 16, 34],
    [9, 21, 38],
    [4, 9, 18],
    [3, 8, 16],
  ];
  const [cx, cz] = [65, 8];
  const ring = (n, y) =>
    landing.map(([x, z], i) => {
      const l = Math.hypot(x - cx, z - cz);
      const far = l + (n < 0 ? 0 : slopes[i][n]);
      return [cx + ((x - cx) * far) / l, y, cz + ((z - cz) * far) / l];
    });
  const rows = detail
    ? [ring(2, 0.2), ring(1, 2.9), ring(0, 4.9), ring(-1, 5.95)]
    : [ring(2, 0.2), ring(-1, 5.95)];
  const deep = rows[0].map(([x, , z]) => [x, -4, z]);
  for (const [a, b] of [[deep, rows[0]], ...rows.slice(1).map((r, i) => [rows[i], r])])
    skin(out, 'turf', a, b, (p) => [p[0] - cx, a === deep ? 0 : 12, p[2] - cz], grass);
  cap(out, 'concrete', [landing], 5.95, 1, pale);
}

function build(out, detail) {
  const look = levels[detail];
  for (const body of [south, north]) {
    const t = cone(body);
    bands(out, body, t, look);
    if (look.blades) blades(out, body, t, look);
    lattice(out, body, t, look);
    walk(out, body, t, look);
    piers(out, body, t, look);
  }
  hill(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
