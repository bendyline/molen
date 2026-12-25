/** MEO Arena, Lisbon: the zinc shell, its glazed foot, the stepped podium and the Sala Tejo hall. */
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
  zinc: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.12 },
  seam: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.1 },
  steps: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'metal_painted', slot: 'wall', roughness: 0.75, metallic: 0.05 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'foyer glazing',
    slot: 'window',
    roughness: 0.32,
    metallic: 0.08,
  },
};
const zinc = [0.36, 0.365, 0.365];
const belly = [0.3, 0.308, 0.315];
const seam = [0.13, 0.135, 0.14];
const fin = [0.5, 0.505, 0.5];
const glass = [0.13, 0.175, 0.17];
const dark = [0.035, 0.045, 0.05];
const stone = [0.47, 0.435, 0.385];
const pale = [0.6, 0.6, 0.58];

/** The south half of the roof outline, way 821784760, evened out with its north half. */
const half = [
  [84.1, 0],
  [83.5, 9.6],
  [81.7, 19.1],
  [78.6, 28.3],
  [74.4, 36.9],
  [68.7, 44.7],
  [61.5, 51.1],
  [53.2, 56.1],
  [44.1, 59.3],
  [34.6, 60.7],
  [24.9, 61.3],
  [15.3, 61.3],
  [5.6, 60.8],
  [-4, 59.7],
  [-13.4, 57.9],
  [-22.7, 55.3],
  [-31.8, 52.1],
  [-40.6, 48],
  [-49.1, 43.4],
  [-57.1, 38],
  [-64.8, 32.2],
  [-71.6, 25.3],
  [-77.7, 17.8],
  [-82.5, 9.5],
  [-84.1, 0],
];
const mirror = (points) => points.map(([x, z]) => [x, -z]).reverse();
const outline = [...half, ...mirror(half.slice(1, -1))];
const RIDGE = [-26, 34];
const CREST = 37.25;
const PODIUM = 3.9;
/** Shell section: share of the way from the ridge to the outline, and height. */
const PROFILE = [
  [0, CREST],
  [0.2, 36.6],
  [0.42, 32.8],
  [0.7, 26.4],
  [0.925, 19],
  [0.97, 17.2],
  [0.997, 14.9],
  [1, 13.2],
  [0.99, 11.6],
  [0.965, 10.4],
];
const ridgeOf = (x) => Math.min(RIDGE[1], Math.max(RIDGE[0], x));
const sag = (x) => 1.4 * ((ridgeOf(x) - 4) / 30) ** 2;
function ring(share, y, points = outline) {
  return points.map(([x, z]) => {
    const middle = ridgeOf(x);
    return [middle + (x - middle) * share, y - sag(x) * Math.max(0, 1 - share), z * share];
  });
}
const flat = (share, points) => ring(share, 0, points).map(([x, , z]) => [x, z]);
const outwards = ([x, , z]) => [(x - ridgeOf(x)) / 60 + x / 400, 0, z / 60];

function shell(out, points, sections) {
  const rings = sections.map(([share, y]) => ring(share, y, points));
  for (let i = 1; i < rings.length; i++) {
    const [[a, y0], [b, y1]] = [sections[i - 1], sections[i]];
    const up = ((b - a) * 58) / Math.max(0.2, y0 - y1);
    skin(
      out,
      'zinc',
      rings[i],
      rings[i - 1],
      (p) => [outwards(p)[0], up, outwards(p)[2]],
      i > 4 ? belly : zinc,
    );
  }
}

/** Dark joints along the three creases of the shell and up its slopes. */
function joints(out) {
  for (const [share, y] of [PROFILE[2], PROFILE[3], PROFILE[4]]) {
    const line = ring(share, y + 0.02);
    line.forEach((p, i) => {
      bar(out, 'seam', p, line[(i + 1) % line.length], 0.17, seam);
    });
  }
  const levels = [PROFILE[4], PROFILE[3], PROFILE[2], PROFILE[1]].map(([s, y]) => ring(s, y));
  for (let i = 1; i < outline.length; i += 2)
    for (let j = 1; j < levels.length; j++)
      bar(out, 'seam', levels[j - 1][i], levels[j][i], 0.12, seam);
}

/** Height of the shell near its crest. */
function crest(x, z) {
  const share = Math.abs(z) / 61;
  const i = PROFILE.findIndex(([s]) => s >= share);
  if (i < 1) return CREST - sag(x);
  const [[a, y0], [b, y1]] = [PROFILE[i - 1], PROFILE[i]];
  return y0 + ((y1 - y0) * (share - a)) / (b - a) - sag(x) * (1 - share);
}

/** The overlapping plates along the crest; each lifts its east edge over a dark strip of glass. */
function plates(out, count, stations) {
  const pitch = (RIDGE[1] - RIDGE[0] + 8) / count;
  for (let k = 0; k < count; k++) {
    const x0 = RIDGE[0] - 4 + pitch * k + 0.5;
    const x1 = x0 + pitch - 1.6;
    const rows = stations.map((s) => {
      const z = s * 21;
      const lift = 0.35 + 0.85 * Math.sqrt(1 - s * s);
      return {
        west: [x0, crest(x0, z) - 0.15, z],
        westTop: [x0, crest(x0, z) + 0.22, z],
        eastTop: [x1, crest(x1, z) + lift, z],
        east: [x1, crest(x1, z) - 0.15, z],
      };
    });
    const row = (name) => rows.map((r) => r[name]);
    skin(out, 'zinc', row('westTop'), row('eastTop'), () => [0, 1, 0], zinc, false);
    skin(out, 'glass', row('east'), row('eastTop'), () => [1, 0, 0], dark, false);
    skin(out, 'zinc', row('west'), row('westTop'), () => [-1, 0, 0], belly, false);
    for (const [r, s] of [
      [rows[0], -1],
      [rows.at(-1), 1],
    ])
      poly(out, 'zinc', [r.west, r.east, r.eastTop, r.westTop], [0, 0, s], belly);
  }
}

/** A level ring between two shares of the outline. */
function shelf(out, slot, inner, outer, y0, y1, color, points = outline) {
  const [a, b] = [flat(inner, points), flat(outer, points)];
  const at = (line, y) => line.map(([x, z]) => [x, y, z]);
  skin(out, slot, at(a, y1), at(b, y1), () => [0, 1, 0], color);
  skin(out, slot, at(b, y0), at(b, y1), outwards, color);
  skin(out, slot, at(a, y0), at(b, y0), () => [0, -1, 0], color);
}

const eastern = ([x]) => x > 70;

function foot(out, detail) {
  const points = detail ? outline : outline.filter((_, i) => i % 2 === 0);
  const at = (share, y) => flat(share, points).map(([x, z]) => [x, y, z]);
  // The zinc comes down to the podium behind the Sala Tejo; elsewhere bands of glass follow the shell.
  const shade = (_, p) => (eastern(p) ? belly : glass);
  skin(out, 'glass', at(0.955, 6.3), at(0.955, 10.4), outwards, shade);
  skin(out, 'zinc', at(0.955, 10.4), at(0.965, 10.4), () => [0, -1, 0], belly);
  skin(out, 'glass', at(0.9, PODIUM), at(0.9, 6.3), outwards, dark);
  skin(out, 'seam', at(0.9, 6.3), at(0.955, 6.3), () => [0, -1, 0], belly);
  if (!detail) return;
  const fins = detail > 1 ? [6.3, 7.6, 8.9, 10.15] : [6.3, 8.4];
  fins.forEach((y, i) => {
    shelf(out, 'seam', 0.955, i ? 0.978 : 1, y, y + (i ? 0.2 : 0.3), fin);
  });
  if (detail < 2) return;
  const line = flat(0.9565);
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length];
    if (eastern(a) && eastern(b)) return;
    const n = 4;
    for (let k = 0; k < n; k++) {
      const [x, z] = lerp(a, b, k / n);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ux, uz] = [((b[0] - a[0]) / l) * 0.05, ((b[1] - a[1]) / l) * 0.05];
      const strip = [
        [x - ux, 6.6, z - uz],
        [x + ux, 6.6, z + uz],
        [x + ux, 10.15, z + uz],
        [x - ux, 10.15, z - uz],
      ];
      poly(out, 'seam', strip, outwards([x, 0, z]), fin);
    }
    const [cx, cz] = lerp(a, b, 0.5);
    const inner = [ridgeOf(cx) + (cx - ridgeOf(cx)) * 0.985, cz * 0.985];
    wall(out, 'seam', rect(...inner, 0.28, 0.28), PODIUM, 6.31, fin);
  });
}

/** The four stretches of steps round the podium, from the arena's outline, way 821784762. */
const west = [
  [-37.2, 64.8],
  [-47.7, 60.1],
  [-55.4, 55.7],
  [-61.1, 52.1],
  [-68.7, 46.8],
  [-75, 41.6],
  [-80.5, 36.3],
  [-84, 32.2],
  [-88.6, 26],
  [-92.6, 19.4],
  [-95.4, 10.3],
  [-96.6, 0],
];
const westSteps = [...west, ...mirror(west.slice(0, -1))];
const southSteps = [
  [13.6, 74.9],
  [8.6, 74.8],
  [-1.5, 73.9],
  [-13.5, 71.9],
  [-26, 68.8],
];
const eastSteps = [
  [76.9, 62.7],
  [66.2, 67.5],
  [55.7, 71.1],
  [44.3, 73.4],
  [32.2, 74.7],
  [25.3, 75],
];
const BASE = -2;
const RUN = 6.6;
function inset(line, by) {
  return line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] - ((b[1] - a[1]) / l) * by, p[1] + ((b[0] - a[0]) / l) * by];
  });
}
function steps(out, line, count) {
  const rows = Array.from({ length: count + 1 }, (_, k) => inset(line, (RUN * k) / count));
  const h = PODIUM / count;
  const at = (row, y) => row.map(([x, z]) => [x, y, z]);
  for (let k = 0; k < count; k++) {
    const y = h * (k + 1);
    const [outer, inner] = [rows[k], rows[k + 1]];
    const shade = stone.map((v) => v * (k % 2 ? 0.94 : 1));
    skin(
      out,
      'steps',
      at(outer, k ? y - h : BASE),
      at(outer, y),
      ([x, , z]) => [x, 0, z],
      shade,
      false,
    );
    if (k < count - 1)
      skin(out, 'steps', at(outer, y), at(inner, y), () => [0, 1, 0], shade, false);
    for (const [i, j] of [
      [0, 1],
      [line.length - 1, line.length - 2],
    ]) {
      const [p, q] = [outer[i], inner[i]];
      const end = [
        [p[0], BASE, p[1]],
        [q[0], BASE, q[1]],
        [q[0], y, q[1]],
        [p[0], y, p[1]],
      ];
      poly(out, 'steps', end, [outer[i][0] - outer[j][0], 0, outer[i][1] - outer[j][1]], stone);
    }
  }
}
/** The edge of the raised terrace: the head of the steps, and the yard round the Sala Tejo. */
const yard = [
  [132.7, 51.6],
  [93.6, 51.7],
  [90.3, 52.5],
  [89.2, 50.6],
  [87.5, 48],
  [85.5, 46.2],
  [83.7, 45.7],
  [81.6, 46.2],
  [79.5, 47.7],
  [77.8, 50],
  [77, 53],
];
function podium(out, count) {
  for (const line of [southSteps, eastSteps]) {
    steps(out, line, count);
    steps(out, mirror(line), count);
  }
  steps(out, westSteps, count);
  const top = (line) => inset(line, (RUN * (count - 1)) / count);
  const south = [...yard, ...top(eastSteps), ...top(southSteps)];
  const edge = [...south, ...top(westSteps), ...mirror(south)];
  solid(out, 'steps', edge, BASE, PODIUM, stone);
}
/** Dark gateways at the back of the half-round recesses. */
function gates(out) {
  for (const s of [-1, 1])
    for (const [x, z] of [
      [-31.6, 60.85],
      [19.5, 68.35],
      [83.7, 45.85],
    ])
      poly(
        out,
        'glass',
        [
          [x - 2.4, 0, z * s],
          [x + 2.4, 0, z * s],
          [x + 2.4, 2.9, z * s],
          [x - 2.4, 2.9, z * s],
        ],
        [0, 0, s],
        dark,
      );
}

/** Sala Tejo, way 821784761: a plain hall under a low curved metal roof. */
function hall(out, detail) {
  const [x0, x1, z0, z1] = [86.95, 129.6, -34.4, 35.2];
  const eaves = 11.4;
  wall(
    out,
    'wall',
    rect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2),
    PODIUM,
    eaves,
    pale,
  );
  const n = detail > 1 ? 10 : detail ? 6 : 2;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * 2 - 1;
    return [(x0 + x1) / 2 + ((x1 - x0) / 2 + 0.6) * t, eaves + 2.6 * (1 - t * t)];
  });
  for (const [z, s] of [
    [z0 - 0.6, -1],
    [z1 + 0.6, 1],
  ])
    out.addConvexPolygon(
      'wall',
      'metal',
      (s > 0 ? arc : [...arc].reverse()).map(([x, y]) => [x, y, z]).reverse(),
      [0, 0, s],
      (p) => [p[0], p[1]],
      pale,
    );
  for (let i = 0; i < n; i++) {
    const [[a, ya], [b, yb]] = [arc[i], arc[i + 1]];
    const p = [
      [a, ya, z0 - 0.6],
      [b, yb, z0 - 0.6],
      [b, yb, z1 + 0.6],
      [a, ya, z1 + 0.6],
    ];
    poly(out, 'zinc', p, [0, 1, 0], [0.5, 0.505, 0.5]);
  }
  if (!detail) return;
  const strip = (x, za, zb, ya, yb, s) =>
    poly(
      out,
      'glass',
      [
        [x, ya, za],
        [x, ya, zb],
        [x, yb, zb],
        [x, yb, za],
      ],
      [s, 0, 0],
      dark,
    );
  strip(x1 + 0.04, z0 + 2, z1 - 2, 8.6, 10, 1);
  if (detail > 1)
    for (let i = 0; i < 5; i++) strip(x1 + 0.04, -26 + i * 12, -21 + i * 12, PODIUM + 0.05, 7.4, 1);
  for (const [z, s] of [
    [z0 - 0.04, -1],
    [z1 + 0.04, 1],
  ])
    poly(
      out,
      'glass',
      [
        [x0 + 3, 8.6, z],
        [x1 - 3, 8.6, z],
        [x1 - 3, 10, z],
        [x0 + 3, 10, z],
      ],
      [0, 0, s],
      dark,
    );
}

export function buildMaster(out) {
  shell(out, outline, PROFILE);
  joints(out);
  plates(out, 8, [-1, -0.72, -0.4, 0, 0.4, 0.72, 1]);
  foot(out, 2);
  podium(out, 8);
  gates(out);
  hall(out, 2);
}
export function buildDistrict(out) {
  shell(
    out,
    outline,
    [0, 2, 3, 4, 6, 7, 9].map((i) => PROFILE[i]),
  );
  const line = ring(...PROFILE[4]);
  line.forEach((p, i) => {
    bar(out, 'seam', p, line[(i + 1) % line.length], 0.24, seam, 3);
  });
  plates(out, 4, [-1, -0.5, 0, 0.5, 1]);
  foot(out, 1);
  podium(out, 4);
  hall(out, 1);
}
export function buildSkyline(out) {
  const points = outline.filter((_, i) => i % 2 === 0);
  shell(
    out,
    points,
    [0, 2, 4, 7, 9].map((i) => PROFILE[i]),
  );
  foot(out, 0);
  podium(out, 1);
  hall(out, 0);
}
