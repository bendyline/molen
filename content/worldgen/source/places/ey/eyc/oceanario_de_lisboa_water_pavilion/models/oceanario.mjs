/**
 * Oceanário de Lisboa: the aquarium in the Olivais dock with its glazed corner roofs, masts and cables,
 * the two-storey bridge to the shore and the service pier. Water level is 0, +X east, +Z south.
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
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.92, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.08 },
  plate: {
    localRef: 'palette:#ffffff',
    name: 'glazed roof plates',
    slot: 'roof',
    roughness: 0.32,
    metallic: 0.05,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark curtain glazing',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.05,
  },
};
const gray = [0.36, 0.34, 0.3];
const palegray = [0.44, 0.42, 0.37];
const shade = [0.085, 0.09, 0.09];
const white = [0.72, 0.74, 0.74];
const pane = [0.2, 0.245, 0.255];
const dark = [0.022, 0.034, 0.038];
const mullion = [0.12, 0.135, 0.14];
const metal = [0.27, 0.29, 0.305];
const slat = [0.4, 0.42, 0.43];
const orange = [0.72, 0.13, 0.03];
const yellow = [0.56, 0.33, 0.012];

const DECK = 4.4;
const PIER_TOP = 25.4;
/** Quarter turns: a point of the southeast quarter, or of the east arm, into quarter i. */
const turn = ([x, y, z], i) =>
  [
    [x, y, z],
    [-z, y, x],
    [-x, y, -z],
    [z, y, -x],
  ][i];

/** The glazed roof plate of one quarter, a fan from the inner arc to the square rim. */
const RIM = 37.4;
const SIDE = 7.8;
function plateGrid(ribs, rings) {
  const inner = Math.acos(SIDE / 17.4);
  const outer = Math.atan(RIM / SIDE);
  const rows = [];
  for (let k = 0; k <= rings; k++) {
    const t = k / rings;
    rows.push(
      Array.from({ length: ribs + 1 }, (_, i) => {
        const s = (2 * i) / ribs - 1;
        const a = Math.PI / 4 + (inner - Math.PI / 4) * s;
        const b = Math.PI / 4 + (outer - Math.PI / 4) * s;
        const far = RIM / Math.max(Math.cos(b), Math.sin(b));
        const [x, z] = lerp(
          [17.4 * Math.cos(a), 17.4 * Math.sin(a)],
          [far * Math.cos(b), far * Math.sin(b)],
          t,
        );
        const corner = (0.65 * Math.min(x, z, RIM)) / RIM;
        return [x, 20.2 + (2.75 + corner) * t ** 1.35, z];
      }),
    );
  }
  return rows;
}
const plateRows = [
  [2, 1],
  [6, 2],
  [12, 7],
].map(([ribs, rings]) => plateGrid(ribs, rings));

/** Height inside the plate over a plan point of the first quarter, where the glass ends. */
function plateHeight(rows, x, z) {
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i + 1 < rows[k].length; i++) {
      const p = [rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]];
      for (const [a, b, c] of [
        [p[0], p[1], p[2]],
        [p[0], p[2], p[3]],
      ]) {
        const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
        const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d;
        const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
        if (Math.min(u, v, 1 - u - v) >= -1e-6)
          return u * a[1] + v * b[1] + (1 - u - v) * c[1] - 0.2;
      }
    }
  throw new Error(`No plate over ${x}, ${z}`);
}
function plates(out, detail) {
  const rows = plateRows[detail];
  const [ribs, rings] = [rows[0].length - 1, rows.length - 1];
  for (let q = 0; q < 4; q++) {
    const at = rows.map((row) => row.map((p) => turn(p, q)));
    for (let k = 0; k < rings; k++) {
      skin(
        out,
        'plate',
        at[k],
        at[k + 1],
        () => [0, 1, 0],
        detail ? pane : lerp(pane, white, 0.3),
        false,
      );
      const low = (row) => row.map(([x, y, z]) => [x, y - 0.35, z]);
      skin(out, 'plate', low(at[k]), low(at[k + 1]), () => [0, -1, 0], mullion, false);
    }
    // White edge round the plate.
    const edge = [
      ...at[rings],
      ...at
        .map((row) => row[ribs])
        .reverse()
        .slice(1),
      ...at[0].slice(0, -1).reverse(),
      ...at.map((row) => row[0]).slice(1, -1),
    ];
    const middle = turn([22, 0, 22], q);
    skin(
      out,
      'steel',
      edge.map(([x, y, z]) => [x, y - 0.4, z]),
      edge.map(([x, y, z]) => [x, y + 0.12, z]),
      (m) => [m[0] - middle[0], 0, m[2] - middle[2]],
      white,
    );
    // The far levels have no bars behind the lip of that edge, so it gets its inner side.
    if (detail < 2)
      skin(
        out,
        'steel',
        edge,
        edge.map(([x, y, z]) => [x, y + 0.12, z]),
        (m) => [middle[0] - m[0], 0, middle[2] - m[2]],
        white,
      );
    if (!detail) continue;
    const strip = (a, b, w) => {
      const d = [b[0] - a[0], b[2] - a[2]];
      const l = Math.hypot(...d);
      const [ox, oz] = [(-d[1] / l) * w, (d[0] / l) * w];
      const lift = 0.16;
      const p = [
        [a[0] - ox, a[1] + lift, a[2] - oz],
        [a[0] + ox, a[1] + lift, a[2] + oz],
        [b[0] + ox, b[1] + lift, b[2] + oz],
        [b[0] - ox, b[1] + lift, b[2] - oz],
      ];
      poly(out, 'steel', p, [0, 1, 0], white);
    };
    const line = (points, w) => {
      for (let i = 0; i + 1 < points.length; i++) {
        if (detail > 1)
          bar(
            out,
            'steel',
            points[i].map((v, k) => v + (k === 1 ? 0.12 : 0)),
            points[i + 1].map((v, k) => v + (k === 1 ? 0.12 : 0)),
            w * 0.95,
            white,
            3,
          );
        else strip(points[i], points[i + 1], w * 1.6);
      }
    };
    for (let i = 0; i <= ribs; i++)
      line(
        at.map((row) => row[i]),
        0.2,
      );
    for (let k = 0; k <= rings; k++) line(at[k], k % rings ? 0.13 : 0.2);
  }
}

/** The round roof over the main tank. */
function dome(out, detail) {
  const n = 12;
  const radii = detail ? [15.35, 11.5, 7.5, 3.6] : [15.35];
  const ring = (r) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return [r * Math.cos(t), 20.3 + 2.4 * (1 - (r / 15.35) ** 1.6), r * Math.sin(t)];
    });
  const rows = radii.map(ring);
  const top = [0, 22.7, 0];
  const up = () => [0, 1, 0];
  for (let k = 0; k + 1 < rows.length; k++) skin(out, 'plate', rows[k], rows[k + 1], up, pane);
  const last = rows[rows.length - 1];
  last.forEach((p, i) => poly(out, 'plate', [p, last[(i + 1) % n], top], [0, 1, 0], pane));
  skin(
    out,
    'concrete',
    rows[0].map(([x, , z]) => [x, 14, z]),
    rows[0],
    (m) => [m[0], 0, m[2]],
    palegray,
  );
  // The gutter between the round wall and the roof plates; under the arms it runs on inside them.
  const rim = [0, 1, 2, 3].flatMap((q) => plateRows[detail][0].map((p) => turn(p, q)));
  cap(out, 'deck', [rim, rows[0]].map((r) => r.map(([x, , z]) => [x, z])), 19.95, 1, gray);
  if (!detail) return;
  const rise = (p) => [p[0], p[1] + 0.12, p[2]];
  for (let i = 0; i < n; i++) {
    const rib = [...rows.map((row) => row[i]), top];
    for (let k = 0; k + 1 < rib.length; k++)
      bar(out, 'steel', rise(rib[k]), rise(rib[k + 1]), 0.17, white, 3);
    if (detail > 1) {
      const half = rows.map((row) => lerp(row[i], row[(i + 1) % n], 0.5));
      for (let k = 0; k + 1 < half.length; k++)
        bar(out, 'steel', rise(half[k]), rise(half[k + 1]), 0.12, white, 3);
    }
    for (const row of detail > 1 ? rows : rows.slice(0, 2))
      bar(out, 'steel', rise(row[i]), rise(row[(i + 1) % n]), 0.14, white, 3);
  }
}

/** Broken slabs of concrete in front of the glass: plan points with the top at both ends and the foot. */
const slabs = [
  [
    [34, 9.4, 34, 20.2, 14.1, 16, 7],
    [34.6, 20.8, 34.4, 27.5, 14.9, 14.2, 7.4],
    [34.4, 27.7, 32, 29.4, 14.2, 13.7, 7.5],
    [32, 29.6, 26.8, 33, 13.7, 13.4, 7.4],
    [26.4, 33.4, 19.5, 34.2, 13.6, 8.8, 7.5],
    [19.2, 34, 9.4, 34, 13.2, 14.4, 7.8],
  ],
  [
    [34, 9.4, 34.2, 16.4, 14.6, 14.2, 7.6],
    [34.5, 16.8, 34.4, 25.6, 15.6, 13.4, 7.2],
    [34.2, 26, 30, 31.4, 13.8, 14.6, 7.6],
    [29.7, 31.8, 23.6, 34.4, 12.6, 14.8, 7.4],
    [23.2, 34.1, 9.4, 34, 15.4, 13.6, 7.6],
  ],
];
function corners(out, detail) {
  for (let q = 0; q < 4; q++) {
    const at = (x, y, z) => turn([x, y, z], q);
    const glass = [
      [28.4, 8.2],
      [32.4, 8.2],
      [32.4, 27],
      [26.6, 32.4],
      [8.2, 32.4],
      [8.2, 28.4],
    ];
    const sheet = (slot, a, b, y0, y1, color, away) =>
      poly(
        out,
        slot,
        [at(a[0], y0, a[1]), at(b[0], y0, b[1]), at(b[0], y1, b[1]), at(a[0], y1, a[1])],
        turn(away, q),
        color,
      );
    // The dark hall under the slabs and the glass above them.
    for (let i = 0; i < 5; i++) {
      const [a, b] = [glass[i], glass[i + 1]];
      const away = [b[1] - a[1], 0, a[0] - b[0]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(l / [30, 10, 3][detail]));
      const roof = ([x, z]) => plateHeight(plateRows[detail], x, z);
      // The glass reaches up into the sloping roof plate.
      for (let k = 0; k < n; k++) {
        const [p, r] = [lerp(a, b, k / n), lerp(a, b, (k + 1) / n)];
        const pane = [
          at(p[0], 7.6, p[1]),
          at(r[0], 7.6, r[1]),
          at(r[0], roof(r), r[1]),
          at(p[0], roof(p), p[1]),
        ];
        poly(out, 'glass', pane, turn(away, q), dark);
      }
      if (detail < 2) continue;
      for (let k = 0; k <= n; k++) {
        const [x, z] = lerp(a, b, k / n);
        const [ox, oz] = [away[0] / l, away[2] / l];
        const p = at(x + ox * 0.08, 0, z + oz * 0.08);
        bar(out, 'steel', [p[0], 12, p[2]], [p[0], roof([x, z]), p[2]], 0.08, mullion, 3);
      }
    }
    sheet('deck', [28, 7.8], [28, 28], DECK, 7.6, shade, [1, 0, 0]);
    sheet('deck', [28, 28], [7.8, 28], DECK, 7.6, shade, [0, 0, 1]);
    const floor = [...glass, [8.2, 8.2]].map(([x, z]) => at(x, 7.6, z)).map((p) => [p[0], p[2]]);
    cap(out, 'deck', [floor], 7.6, -1, gray);
    // Broken slabs with a sloping sill to the glass.
    for (const [ax, az, bx, bz, ta, tb, foot] of slabs[detail ? q % 2 : 0]) {
      const l = Math.hypot(bx - ax, bz - az);
      const away = [(bz - az) / l, 0, (ax - bx) / l];
      const back = 1.5;
      const inset = (x, y, z) => at(x - away[0] * back, y, z - away[2] * back);
      const front = [at(ax, foot, az), at(bx, foot, bz), at(bx, tb, bz), at(ax, ta, az)];
      const rear = [
        inset(ax, foot, az),
        inset(bx, foot, bz),
        inset(bx, tb - 0.4, bz),
        inset(ax, ta - 0.4, az),
      ];
      const color = palegray.map((v) => v * (0.92 + 0.16 * (((ax * 7 + bz * 3 + q) % 2) / 2)));
      poly(out, 'concrete', front, turn(away, q), color);
      const [f, r] = [front, rear];
      const along = turn([(bx - ax) / l, 0, (bz - az) / l], q);
      const parts = [
        [
          [f[3], f[2], r[2], r[3]],
          [0, 1, 0],
        ],
        [
          [f[0], f[1], r[1], r[0]],
          [0, -1, 0],
        ],
        [[f[1], f[2], r[2], r[1]], along],
        [[f[0], f[3], r[3], r[0]], along.map((v) => -v)],
      ];
      for (const [p, way] of parts) {
        poly(out, 'concrete', p.slice(0, 3), way, color);
        poly(out, 'concrete', [p[0], p[2], p[3]], way, color);
      }
    }
    if (!detail) continue;
    // Round columns between the deck and the slabs, and piles under the deck.
    const feet = [
      [33.6, 10],
      [33.6, 15.8],
      [33.6, 21.7],
      [33.4, 27.4],
      [29.6, 30.6],
      [27.4, 33.4],
      [21.7, 33.6],
      [15.8, 33.6],
      [10, 33.6],
    ];
    feet.forEach(([x, z], i) => {
      if (detail < 2 && i % 2) return;
      const p = at(x, 0, z);
      bar(out, 'deck', [p[0], DECK, p[2]], [p[0], 7.6, p[2]], 0.5, palegray, detail > 1 ? 8 : 5);
      if (i % 2 === 0)
        bar(out, 'deck', [p[0], -3, p[2]], [p[0], 3.6, p[2]], 0.6, gray, detail > 1 ? 8 : 4);
    });
  }
}

/** The square deck just over the water, open where the stairs hang. */
function platform(out, detail) {
  const quarter = [
    [31.2, 7.6],
    [36.4, 7.6],
    [36.4, 36.4],
    [7.6, 36.4],
    [7.6, 31.2],
  ];
  const ring = [0, 1, 2, 3].flatMap((q) =>
    [...quarter].map(([x, z]) => {
      const p = turn([x, 0, z], q);
      return [p[0], p[2]];
    }),
  );
  solid(out, 'deck', ring, 3.55, DECK, palegray, { bottom: true });
  if (detail < 2) return;
  const rail = ring.map(([x, z]) => [x * 0.995, z * 0.995]);
  rail.forEach((a, i) => {
    const b = rail[(i + 1) % rail.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const y of [0.55, 1.1])
      bar(out, 'steel', [a[0], DECK + y, a[1]], [b[0], DECK + y, b[1]], 0.045, white, 3);
    const n = Math.max(1, Math.round(l / 2.9));
    for (let k = 0; k < n; k++) {
      const [x, z] = lerp(a, b, k / n);
      bar(out, 'steel', [x, DECK, z], [x, DECK + 1.1, z], 0.05, white, 3);
    }
  });
}

/** One steel stair tower: x from the arm to its end, z over one flight width. */
function stair(out, q, side, detail) {
  const [x0, x1, z0, z1] = [31.6, 38.1, 4 * side, 7.6 * side];
  const at = (x, y, z) => turn([x, y, z], q);
  const post = (x, z) => bar(out, 'steel', at(x, 0.4, z), at(x, 16.6, z), 0.13, white, 3);
  for (const x of [x0, x1]) for (const z of [z0, z1]) post(x, z);
  const levels = [0.7, 4.4, 8, 11.6, 15.4];
  levels.forEach((y, i) => {
    // Landings at both ends and a flight between them.
    const ends = [
      [x0 - 0.4, x0 + 1.4],
      [x1 - 1.4, x1],
    ];
    for (const [a, b] of detail > 1 ? ends : [[x0 - 0.4, x1]]) {
      const ring = [at(a, 0, z0), at(b, 0, z0), at(b, 0, z1), at(a, 0, z1)].map((p) => [
        p[0],
        p[2],
      ]);
      solid(out, 'steel', ring, y - 0.15, y, metal, { bottom: true });
    }
    if (detail > 1)
      for (const z of [z0, z1])
        for (const h of [0.1, 1.1])
          bar(out, 'steel', at(x0, y + h, z), at(x1, y + h, z), 0.055, white, 3);
    if (detail > 1 && i + 1 < levels.length) {
      const up = levels[i + 1];
      for (const [z, a, b] of [
        [lerp([z0], [z1], 0.25)[0], y, (y + up) / 2],
        [lerp([z0], [z1], 0.75)[0], up, (y + up) / 2],
      ]) {
        const w = 0.8;
        const flight = [
          at(x0 + 1.4, a, z - w),
          at(x1 - 1.4, b, z - w),
          at(x1 - 1.4, b, z + w),
          at(x0 + 1.4, a, z + w),
        ];
        poly(out, 'steel', flight, [0, 1, 0], metal);
        poly(
          out,
          'steel',
          flight.map(([x, h, v]) => [x, h - 0.14, v]),
          [0, -1, 0],
          metal,
        );
        for (const [p, r, way] of [
          [flight[0], flight[1], -1],
          [flight[2], flight[3], 1],
        ]) {
          const edge = [p, r, [r[0], r[1] - 0.14, r[2]], [p[0], p[1] - 0.14, p[2]]];
          poly(out, 'steel', edge, turn([0, 0, way], q), metal);
        }
        for (const s of [-w, w])
          bar(out, 'steel', at(x0 + 1.4, a + 1, z + s), at(x1 - 1.4, b + 1, z + s), 0.05, white, 3);
      }
    }
  });
}

const mastRow = [16.8, 22.7, 28.5];
function arms(out, detail) {
  for (let q = 0; q < 4; q++) {
    const at = (x, y, z) => turn([x, y, z], q);
    const plan = (list) => list.map(([x, z]) => at(x, 0, z)).map((p) => [p[0], p[2]]);
    const block = (x0, x1, z0, z1) =>
      plan([
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ]);
    for (const s of [-1, 1]) {
      solid(out, 'concrete', block(14.6, 29.1, 4.3 * s, 7.8 * s), DECK, PIER_TOP, palegray, {
        top: 'deck',
        topColor: gray,
      });
      if (detail) stair(out, q, s, detail);
    }
    // The lower middle between the piers with its end wall.
    solid(out, 'steel', block(14.6, 27.9, -4.3, 4.3), DECK, 22.6, metal, {
      top: 'deck',
      topColor: gray,
    });
    // The hall at the end of the arm: orange in the west, yellow by the bridge.
    const paint = [gray, yellow, orange, gray][q];
    const end = q === 1 ? 35.8 : 32.6;
    const [y0, y1] = q === 1 ? [7.4, 17.2] : [10.8, 15.6];
    solid(out, 'steel', block(27.9, end, -3.9, 3.9), y0, y1, paint, {
      top: 'deck',
      topColor: gray,
      bottom: true,
    });
    if (!detail) continue;
    // Landing behind the stairs.
    solid(out, 'deck', block(29.1, 31.9, -7.6, 7.6), 10.4, 10.8, palegray, { bottom: true });
    if (detail > 1) {
      solid(out, 'steel', block(17, 21, -3.2, 3.2), 22.6, 24.9, [0.34, 0.39, 0.42], {});
      for (const s of [-1, 1])
        bar(
          out,
          'steel',
          at(14.8, PIER_TOP + 0.9, 7.6 * s),
          at(29, PIER_TOP + 0.9, 7.6 * s),
          0.05,
          white,
          3,
        );
    }
  }
}

/** Six masts on each arm, tied to each other and to the roof plates. */
function masts(out, detail) {
  const collar = 35;
  const on = (x, z) => {
    // Height of the plate over a plan point of the southeast quarter.
    const t = Math.min(
      1,
      Math.max(
        0,
        (Math.hypot(x, z) - 17.4) / (Math.max(x, z) === x ? 19.5 + z * 0.3 : 19.5 + x * 0.3),
      ),
    );
    return 20.35 + 2.9 * t ** 1.35;
  };
  for (let q = 0; q < 4; q++) {
    const at = (x, y, z) => turn([x, y, z], q);
    for (const s of [-1, 1]) {
      mastRow.forEach((x, i) => {
        const z = 4.7 * s;
        bar(
          out,
          'steel',
          at(x, detail ? PIER_TOP : 25, z),
          at(x, 38.6, z),
          detail > 1 ? 0.2 : 0.24,
          white,
          detail > 1 ? 6 : 3,
        );
        if (detail < 1) return;
        if (detail > 1)
          bar(out, 'steel', at(x, collar - 0.12, z), at(x, collar + 0.12, z), 0.42, white, 6);
        const cable = (a, b, r = 0.045) => bar(out, 'steel', a, b, r, white, 3);
        const thick = detail > 1 ? 0.05 : 0.09;
        if (i + 1 < mastRow.length) cable(at(x, collar, z), at(mastRow[i + 1], collar, z), thick);
        // Stays from the mast to the neighboring plate, the outer ones to its rim.
        const feet = [
          [
            [18.5, 13.5],
            [16.6, 19],
          ],
          [
            [23.5, 14],
            [25, 22],
          ],
          [
            [36.9, 16],
            [36.9, 26],
          ],
        ][i];
        for (const [u, v] of detail > 1 ? feet : feet.slice(1))
          cable(at(x, collar, z), at(u, on(u, v), v * s), thick);
        if (detail < 2) return;
        if (s > 0) cable(at(x, collar, z), at(x, collar, -z));
        if (i + 1 < mastRow.length) {
          cable(at(x, collar, z), at(mastRow[i + 1], PIER_TOP, z));
          cable(at(mastRow[i + 1], collar, z), at(x, PIER_TOP, z));
          if (s > 0) {
            cable(at(x, collar, z), at(mastRow[i + 1], collar, -z));
            cable(at(x, collar, -z), at(mastRow[i + 1], collar, z));
          }
        }
      });
    }
  }
}

/** The covered bridge: two storeys behind long slats, over the dock and along the shore building. */
function bridge(out, detail) {
  const [xa, xb, z0, z1] = [-3.3, 3.4, 35.8, 173.5];
  const [low, mid, top] = [7.4, 11.3, 15.2];
  const x = (xa + xb) / 2;
  const plan = (hx) => rect(x, (z0 + z1) / 2, hx, (z1 - z0) / 2);
  const half = (xb - xa) / 2;
  solid(out, 'steel', plan(detail ? half - 0.25 : half), low, top, detail ? shade : metal, {
    bottom: true,
    topColor: metal,
  });
  if (!detail) return;
  solid(out, 'steel', plan(half + 0.12), top - 0.02, top + 0.3, white, {
    topColor: metal,
    bottom: true,
  });
  for (const s of [-1, 1]) {
    const face = x + s * half;
    // The slats stand clear of the dark tube: close the space between them at the end and below.
    const [core, rim] = [face - 0.25 * s, face + 0.13 * s];
    const end = [
      [core, low, z1],
      [rim, low, z1],
      [rim, top, z1],
      [core, top, z1],
    ];
    for (const way of [1, -1]) poly(out, 'steel', end, [0, 0, way], shade);
    const floor = [
      [core, low, z0],
      [rim, low, z0],
      [rim, low, z1],
      [core, low, z1],
    ];
    for (const way of [1, -1]) poly(out, 'steel', floor, [0, way, 0], shade);
    const run = (y, h, off, color) => {
      const p = [
        [face + off * s, y, z0],
        [face + off * s, y, z1],
        [face + off * s, y + h, z1],
        [face + off * s, y + h, z0],
      ];
      poly(out, 'steel', p, [s, 0, 0], color);
    };
    run(low - 0.1, 0.3, 0.08, white);
    run(mid - 0.12, 0.28, 0.08, white);
    const n = detail > 1 ? 7 : 3;
    for (const base of [low + 0.24, mid + 0.2])
      for (let k = 0; k < n; k++) run(base + ((k + 0.12) * 3.6) / n, (3.6 / n) * 0.68, 0, slat);
    const bays = 23;
    for (let k = 0; k <= bays; k += detail > 1 ? 1 : 4) {
      const z = z0 + 0.12 + ((z1 - z0 - 0.24) * k) / bays;
      const w = detail > 1 ? 0.07 : 0.14;
      const p = [
        [face + 0.13 * s, low, z - w],
        [face + 0.13 * s, low, z + w],
        [face + 0.13 * s, top, z + w],
        [face + 0.13 * s, top, z - w],
      ];
      poly(out, 'steel', p, [s, 0, 0], white);
    }
  }
  for (const z of [82, 100, 118, 136, 154, 171])
    for (const s of [-1, 1])
      bar(
        out,
        'deck',
        [x + 2.4 * s, 0, z],
        [x + 2.4 * s, low, z],
        0.38,
        palegray,
        detail > 1 ? 10 : 5,
      );
}

/** The service pier to the breakwater in the east. */
function pier(out, detail) {
  const ring = [
    [33.4, -3.7],
    [42, -3.7],
    [42.8, -4.6],
    [42.8, -19.1],
    [51.3, -19.1],
    [51.3, -4.8],
    [52.4, -3.7],
    [104.2, -3.5],
    [104.2, 3.5],
    [33.4, 3.9],
  ];
  solid(out, 'deck', ring, 3.1, 3.9, gray, { bottom: true, topColor: gray });
  if (!detail) return;
  for (let x = 41; x < 100; x += detail > 1 ? 9 : 18)
    for (const z of [-2.6, 2.6])
      bar(out, 'deck', [x, -3, z], [x, 3.1, z], 0.45, gray, detail > 1 ? 8 : 4);
  if (detail < 2) return;
  for (const [a, b] of [
    [ring[8], ring[9]],
    [ring[6], ring[7]],
  ]) {
    for (const h of [0.55, 1.1])
      bar(out, 'steel', [a[0], 3.9 + h, a[1] * 0.96], [b[0], 3.9 + h, b[1] * 0.96], 0.05, white, 3);
    for (let k = 0; k <= 20; k++) {
      const [x, z] = lerp(a, b, k / 20);
      bar(out, 'steel', [x, 3.9, z * 0.96], [x, 5, z * 0.96], 0.05, white, 3);
    }
  }
}

function all(out, detail) {
  platform(out, detail);
  corners(out, detail);
  arms(out, detail);
  plates(out, detail);
  dome(out, detail);
  masts(out, detail);
  bridge(out, detail);
  pier(out, detail);
}
export function buildMaster(out) {
  all(out, 2);
}
export function buildDistrict(out) {
  all(out, 1);
}
export function buildSkyline(out) {
  all(out, 0);
}
