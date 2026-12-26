/** Artscape Theatre Centre, Cape Town: opera foyer with its fin screen, theatre, stage towers, stairs and terrace. */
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

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92, metallic: 0 },
  fins: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark foyer glazing',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.05,
  },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.94, metallic: 0 },
  steps: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
  awning: { graph: 'fabric_canvas', slot: 'trim', roughness: 0.85, metallic: 0 },
};
const pale = [0.56, 0.53, 0.465];
const rear = [0.5, 0.475, 0.42];
const shade = [0.27, 0.25, 0.215];
const cladding = [0.6, 0.575, 0.505];
const brown = [0.2, 0.148, 0.115];
const taupe = [0.285, 0.222, 0.172];
const panel = [0.46, 0.35, 0.225];
const door = [0.19, 0.125, 0.065];
const dark = [0.018, 0.022, 0.026];
const pane = [0.04, 0.052, 0.06];
const curtain = [0.42, 0.45, 0.46];
const gravel = [0.4, 0.39, 0.36];
const solar = [0.02, 0.026, 0.044];
const stone = [0.58, 0.56, 0.5];
const red = [0.62, 0.02, 0.025];
const steel = [0.3, 0.32, 0.32];

/** Level 0 is the paved square. The streets in the south lie up to six meters lower. */
const BASE = -7.5;
/** Foot of the parts that stand on the square itself. */
const SQUARE = -1.5;
const LANDING = 3.6;
/** Heights over the square, measured in open photographs of 2016 and 2017 against the mapped plan. */
const THEATRE = 17.3;
const OPERA = 20.2;
const STAGE = 27.9;
const SCREEN = 17.7;

/** Main walls of the opera wing from way 423976437; the foyer front lies back behind its screen. */
const opera = [
  [-1.9, -9.9],
  [-42.05, -9.9],
  [-42.05, -10.62],
  [-64.4, -10.6],
  [-64.4, -3.28],
  [-65.65, -3.28],
  [-65.62, 6.97],
  [-45.59, 6.95],
  [-45.45, 34.56],
  [-44.45, 34.56],
  [-44.44, 37.43],
  [-52.6, 37.44],
  [-52.5, 54.92],
  [-37.54, 54.92],
  [-37.54, 57.79],
  [-32.38, 57.78],
  [-32.31, 71.51],
  [8.84, 71.4],
  [8.65, 37.26],
  [6.36, 37.27],
  [6.15, -2.98],
  [6.11, -8],
  [-1.88, -7.99],
];
/** Theatre wing from way 423976436; the front glass lies back behind the fascia. */
const theatre = [
  [-3.1, -15.9],
  [-3.1, -54.78],
  [32.94, -54.8],
  [32.92, -60.16],
  [48.91, -60.17],
  [48.98, -42.93],
  [32.95, -42.91],
  [33.07, -15.94],
];
const wing = [
  [16.6, -15.92],
  [33.07, -15.94],
  [33.04, -23.89],
  [47.74, -23.92],
  [47.66, -42.93],
  [51.74, -42.97],
  [51.73, -44.63],
  [60.09, -44.65],
  [60.26, -10.72],
  [52.55, -10.71],
  [52.6, -2.97],
  [16.63, -2.95],
];
/** The cafe as open photographs of 2017 show it; the mapped part ends in another shape here. */
const cafe = [
  [-51.15, -10.6],
  [-51, -18.5],
  [-52.4, -23.7],
  [-61.3, -23.7],
  [-61.2, -10.6],
];
const CAFE = 8.3;
const terrace = [
  [-79.71, -29.25],
  [-53.53, -29.34],
  [-50.61, -26.47],
  [-46.19, -26.49],
  [-46.2, -27.86],
  [-31.67, -27.91],
  [-31.27, -12.09],
  [-31.27, -9.9],
  [-42.05, -9.9],
  [-42.05, -10.62],
  [-64.4, -10.6],
  [-64.52, -23.86],
  [-79.58, -23.8],
];
const platform = [
  [-31.27, -9.9],
  [-31.27, -12.09],
  [-31.65, -22.8],
  [-31.67, -27],
  [-17.85, -27],
  [-17.87, -27.8],
  [-4.72, -27.82],
  [-3.1, -27.82],
  [-3.1, -15.9],
  [-1.92, -15.9],
  [-1.9, -9.9],
];

/** An upright block with only the named faces: n and s along z, w and e along x, t and b. */
function block(out, slot, [x0, x1], [y0, y1], [z0, z1], color, faces = 'nswet') {
  const p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
  const all = {
    n: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)],
      [0, 0, -1],
    ],
    s: [
      [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
      [0, 0, 1],
    ],
    w: [
      [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
      [-1, 0, 0],
    ],
    e: [
      [p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)],
      [1, 0, 0],
    ],
    t: [
      [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)],
      [0, 1, 0],
    ],
    b: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)],
      [0, -1, 0],
    ],
  };
  for (const f of faces) poly(out, slot, all[f][0], all[f][1], color);
}

/** The ring moved inward by `d`, corners kept sharp. */
function inset(ring, d) {
  const side = area(ring) > 0 ? 1 : -1;
  return ring.map((b, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const c = ring[(i + 1) % ring.length];
    const way = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(-(q[1] - p[1]) / l) * side, ((q[0] - p[0]) / l) * side];
    };
    const [m, n] = [way(a, b), way(b, c)];
    const k = d / (1 + m[0] * n[0] + m[1] * n[1]);
    return [b[0] + (m[0] + n[0]) * k, b[1] + (m[1] + n[1]) * k];
  });
}

/** A flat roof, on the nearer levels behind a parapet. */
function roof(out, ring, y, color, detail) {
  if (detail < 2) return cap(out, 'roof', [ring], y, 1, gravel);
  const inner = inset(ring, 0.35);
  cap(out, 'concrete', [ring, inner], y, 1, color);
  wall(out, 'concrete', inner, y - 0.55, y, color, { inward: true });
  cap(out, 'roof', [inner], y - 0.55, 1, gravel);
}

/** A tower clad with narrow upright strips. */
function clad(out, ring, y0, y1, detail) {
  wall(out, 'concrete', ring, y0, y1, cladding);
  roof(out, ring, y1, cladding, detail);
  if (detail < 3) return;
  const side = area(ring) > 0 ? 1 : -1;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, n] = [
      [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      [((b[1] - a[1]) / l) * side, (-(b[0] - a[0]) / l) * side],
    ];
    const count = Math.round(l / 0.95);
    for (let k = 1; k < count; k++) {
      const [cx, cz] = lerp(a, b, k / count);
      const foot = (s, o) => [cx + u[0] * s + n[0] * o, cz + u[1] * s + n[1] * o];
      const [p, q, r] = [foot(-0.09, 0), foot(0, 0.12), foot(0.09, 0)];
      for (const [c, d, t] of [
        [p, q, -1],
        [q, r, 1],
      ])
        poly(
          out,
          'concrete',
          [
            [c[0], y0, c[1]],
            [d[0], y0, d[1]],
            [d[0], y1 - 0.02, d[1]],
            [c[0], y1 - 0.02, c[1]],
          ],
          [u[0] * t + n[0], 0, u[1] * t + n[1]],
          cladding,
        );
    }
  });
}

/** One upright fin with a slanted foot; `z` runs from its front edge to the glass. */
function fin(out, x, half, y0, y1, z0, z1, chamfer) {
  const at = (y, z) => (s) => [x + s * half, y, z];
  const [a, b, c, d, e] = [
    at(y1, z1),
    at(y0, z1),
    at(y0, z0 + chamfer),
    at(y0 + chamfer, z0),
    at(y1, z0),
  ];
  for (const s of [-1, 1])
    poly(
      out,
      'fins',
      [a, b, c, d, e].map((p) => p(s)),
      [s, 0, 0],
      taupe,
    );
  poly(out, 'fins', [d(-1), d(1), e(1), e(-1)], [0, 0, -1], taupe);
  poly(out, 'fins', [c(-1), c(1), d(1), d(-1)], [0, -1, -1], brown);
  poly(out, 'fins', [b(-1), b(1), c(1), c(-1)], [0, -1, 0], brown);
}

/** The great foyer front of the opera wing. */
function foyer(out, detail) {
  const [x0, x1] = [-42.05, -1.9];
  const glass = -9.9;
  block(out, 'concrete', [x0, x1], [SCREEN, OPERA], [-12.5, glass], pale, 'nwet');
  block(out, 'fins', [x0, x1], [SCREEN - 0.02, SCREEN], [-12.5, glass], brown, 'b');
  const face = (y0, y1, color, z = glass) =>
    block(out, 'glass', [x0, x1], [y0, y1], [z, glass], color, 'n');
  if (detail < 2) {
    // From far the screen is one brown plane with dark storey lines.
    const z = -12;
    face(LANDING, 7.6, dark);
    block(
      out,
      'fins',
      [x0, x1],
      [7.6, SCREEN],
      [z, glass],
      detail ? brown : lerp(brown, dark, 0.35),
      'nweb',
    );
    if (!detail) return;
    const count = 13;
    for (let k = 0; k <= count; k++) {
      const x = -41.8 + (k * (x1 - 0.3 + 41.8)) / count;
      block(out, 'fins', [x - 0.3, x + 0.3], [7.6, SCREEN], [z - 0.5, z], taupe, 'nwe');
    }
    for (const y of [14.6, 11.2])
      block(out, 'glass', [x0, x1], [y - 0.9, y], [z - 0.05, z], dark, 'n');
    return;
  }
  face(LANDING, SCREEN, dark);
  const pitch = 1.6;
  const count = 25;
  for (let k = 0; k <= count; k++) {
    const x = -41.85 + k * pitch;
    if (x > x1 - 0.2) continue;
    fin(out, x, 0.13, 14.75, SCREEN, -12.6, -10.7, 0.45);
    fin(out, x, 0.13, 7.6, 14.75, -11.95, -10.7, 0.35);
    if (detail > 2)
      block(out, 'fins', [x + 0.62, x + 0.74], [7.9, SCREEN], [-10.75, -10.6], panel, 'nwe');
    // Pale timber-colored panels sit on every second fin, changing from storey to storey.
    for (const [row, y] of [
      [0, 15],
      [1, 11.6],
    ])
      if (k % 2 === row)
        block(
          out,
          'fins',
          [Math.max(x - 0.92, x0 + 0.05), Math.min(x + 0.92, x1)],
          [y, y + 0.78],
          [-11.55, -11.4],
          panel,
          detail > 2 ? 'nstb' : 'n',
        );
  }
  const bars = detail > 2 ? [16.95, 14.3, 13.5, 10.9, 10.1, 8.3] : [16.95, 13.5, 10.1, 8.3];
  for (const y of bars)
    block(out, 'fins', [x0, x1], [y - 0.06, y + 0.06], [-11.5, -11.38], panel, 'ntb');
  block(out, 'fins', [x0, x1], [7.62, 8.05], [-11.2, -10.9], taupe, 'nsb');
  if (detail > 2)
    for (const [y0, y1] of [
      [8.6, 10.2],
      [12.6, 13.8],
      [15.9, 17.2],
    ])
      for (let k = 0; k < 24; k += 3)
        block(
          out,
          'glass',
          [-41 + k * pitch, -40.1 + k * pitch],
          [y0, y1],
          [glass - 0.03, glass],
          pane,
          'n',
        );
  // Entrance floor: posts, doors and the brown canopy.
  for (let k = 0; k <= 12; k++) {
    const x = -41.7 + k * 3.2;
    if (x < x1)
      block(out, 'fins', [x - 0.09, x + 0.09], [LANDING, 7.62], [-11.1, -10.9], panel, 'nswe');
  }
  block(out, 'fins', [-31.4, -18.8], [6.35, 6.75], [-16.4, glass], taupe, 'nwetb');
  for (const x of [-31, -19.2])
    block(out, 'fins', [x - 0.3, x + 0.3], [LANDING, 6.35], [-14.4, -13.9], taupe, 'nswe');
  block(out, 'glass', [-30.8, -19.4], [LANDING, 6.35], [-12.6, glass], pane, 'nwe');
  for (let k = 0; k <= 12; k++) {
    const x = -30.7 + k * 0.94;
    block(out, 'fins', [x - 0.06, x + 0.06], [LANDING, 6.35], [-12.72, -12.6], taupe, 'nwe');
  }
}

/** Signs in plain bars: the arch and the letters over the opera foyer. */
function letters(out) {
  const [z0, z1] = [-12.62, -12.5];
  const y = 18.3;
  const strokes = {
    A: [
      [0, 0, 0.5, 1],
      [1, 0, 0.5, 1],
      [0.2, 0.33, 0.8, 0.33],
    ],
    R: [
      [0, 0, 0, 1],
      [0, 1, 0.7, 0.95],
      [0.7, 0.95, 0.7, 0.55],
      [0.7, 0.55, 0, 0.48],
      [0.3, 0.5, 0.8, 0],
    ],
    T: [
      [0.45, 0, 0.45, 1],
      [0, 1, 0.9, 1],
    ],
    S: [
      [0.7, 0.92, 0.1, 0.9],
      [0.1, 0.9, 0.1, 0.55],
      [0.1, 0.55, 0.7, 0.45],
      [0.7, 0.45, 0.7, 0.08],
      [0.7, 0.08, 0, 0.06],
    ],
    C: [
      [0.9, 0.9, 0.35, 1],
      [0.35, 1, 0, 0.6],
      [0, 0.6, 0, 0.4],
      [0, 0.4, 0.35, 0],
      [0.35, 0, 0.9, 0.1],
    ],
    P: [
      [0, 0, 0, 1],
      [0, 1, 0.7, 0.95],
      [0.7, 0.95, 0.7, 0.5],
      [0.7, 0.5, 0, 0.45],
    ],
    E: [
      [0, 0, 0, 1],
      [0, 1, 0.7, 1],
      [0, 0.5, 0.6, 0.5],
      [0, 0, 0.7, 0],
    ],
  };
  const stroke = ([u0, v0, u1, v1], x, size, w) => {
    const [a, b] = [
      [x - u0 * size, y + v0 * size],
      [x - u1 * size, y + v1 * size],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ex, ey] = [((b[0] - a[0]) / l) * w, ((b[1] - a[1]) / l) * w];
    const p = [
      [a[0] - ex - ey, a[1] - ey + ex],
      [a[0] - ex + ey, a[1] - ey - ex],
      [b[0] + ex + ey, b[1] + ey - ex],
      [b[0] + ex - ey, b[1] + ey + ex],
    ];
    poly(
      out,
      'fins',
      p.map((q) => [q[0], q[1], z0]),
      [0, 0, -1],
      brown,
    );
    p.forEach((q, i) => {
      const r = p[(i + 1) % 4];
      const mid = [(q[0] + r[0]) / 2 - (a[0] + b[0]) / 2, (q[1] + r[1]) / 2 - (a[1] + b[1]) / 2, 0];
      poly(
        out,
        'fins',
        [
          [q[0], q[1], z0],
          [r[0], r[1], z0],
          [r[0], r[1], z1],
          [q[0], q[1], z1],
        ],
        mid,
        brown,
      );
    });
  };
  // The word reads from the square, so it runs toward -x.
  [...'ARTSCAPE'].forEach((c, i) => {
    for (const s of strokes[c]) stroke(s, -18.4 - i * 2.13, 1.1, 0.085);
  });
  for (const [r, lift] of [
    [1.15, 0],
    [0.55, 0],
  ])
    for (let k = 0; k < 6; k++) {
      const p = (t) => [Math.cos((t * Math.PI) / 6) * r, lift + Math.sin((t * Math.PI) / 6) * r];
      const [a, b] = [p(k), p(k + 1)];
      stroke([-a[0], a[1], -b[0], b[1]], -16.4, 1, 0.1);
    }
}

/** The west part of the opera front: a fan of fins, then tall windows between fins. */
function west(out, detail) {
  const z = -10.6;
  block(out, 'glass', [-64.35, -48.5], [11.5, 17], [z - 0.05, z], detail > 1 ? pane : dark, 'n');
  block(out, 'fins', [-64.35, -48.5], [10.4, 11.5], [z - 0.2, z], taupe, 'nwetb');
  if (!detail) return;
  const step = detail > 1 ? 1.63 : 3.26;
  for (let x = -48.8; x > -64.5; x -= step) {
    block(
      out,
      'fins',
      [x - 0.09, x + 0.09],
      [10.8, 20.95],
      [z - 0.95, z],
      steel,
      detail > 1 ? 'nwetb' : 'nwe',
    );
    if (detail > 1)
      block(out, 'fins', [x - 0.05, x + 0.05], [LANDING, 10.8], [z - 0.35, z - 0.2], brown, 'nwe');
  }
  if (detail < 2) return;
  for (const y of [12.3, 15.4])
    block(out, 'fins', [-64.35, -48.3], [y - 0.05, y + 0.05], [z - 0.14, z - 0.05], taupe, 'ntb');
  // At the end the row turns out of the wall and its fins get shorter one by one.
  const fan = detail > 2 ? 9 : 5;
  for (let k = 0; k < fan; k++) {
    const t = k / (fan - 1);
    const [x, zz] = [-47.9 - 0.4 * t, -14.8 + 2.9 * t];
    block(
      out,
      'fins',
      [x - 0.25, x + 0.25],
      [10.05 + 0.6 * t, 16.1 + 4.4 * t],
      [zz - 0.06, zz + 0.06],
      taupe,
      'nwetb',
    );
  }
  bar(out, 'fins', [-47.6, 13.2, -14.8], [-48, 17, -11.6], 0.05, brown);
}

/** Glass cafe with its red awning on the terrace. */
function pavilion(out, detail) {
  const ring = cafe;
  cap(out, 'roof', [ring], CAFE, 1, gravel);
  if (detail < 2) {
    wall(out, 'glass', ring, LANDING, CAFE, detail ? pane : dark, { open: true });
    return;
  }
  wall(out, 'fins', ring, 7.7, CAFE, steel, { open: true });
  wall(out, 'glass', inset(ring, 0.12), LANDING, 7.7, pane, { open: true });
  cap(out, 'fins', [ring], 7.7, -1, steel);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.round(l / 2.15));
    for (let k = i ? 0 : 1; k < count; k++) {
      const [x, zz] = lerp(a, b, k / count);
      wall(out, 'fins', rect(x, zz, 0.07, 0.07), LANDING, 8.7, steel);
    }
  }
  // Awning on the front and round the corner.
  const o = 0.14;
  for (const [a, b, n] of [
    [cafe[1], cafe[2], [0.96, -0.26]],
    [cafe[2], [-56.8, -23.7], [0, -1]],
  ]) {
    const at = (p, h) => [p[0] + n[0] * o, h, p[1] + n[1] * o];
    poly(out, 'awning', [at(a, 6.75), at(b, 6.75), at(b, 7.7), at(a, 7.7)], [n[0], 0, n[1]], red);
  }
  block(out, 'concrete', [-62.4, -61.3], [LANDING, 8.3], [-20.4, -10.6], pale, 'nwt');
}

/** The theatre front with its deep frame, fifteen fins and the stair window. */
function stagefront(out, detail) {
  const [x0, x1] = [-4.72, -3.1];
  block(out, 'concrete', [x0, x1], [14.7, THEATRE], [-54.78, -15.9], pale, 'nswtb');
  for (const [a, b] of [
    [-54.78, -52.5],
    [-27, -26.4],
    [-18.4, -15.9],
  ])
    block(out, 'concrete', [x0, x1], [SQUARE, 14.7], [a, b], pale, 'nsw');
  const face = (y0, y1, z0, z1, color, x = x1) =>
    block(out, 'glass', [x, x1], [y0, y1], [z0, z1], color, 'w');
  face(SQUARE, 14.7, -52.5, -27, dark);
  face(LANDING, 14.7, -26.4, -18.4, dark);
  if (!detail) return;
  const foot = (k) => (k < 9 ? 3.3 : [4.1, 4.8, 5.6, 6.4, 7.2, 7.3][k - 9]);
  for (let k = 0; k < 15; k += detail > 1 ? 1 : 2) {
    const z = -51.9 + k * 1.66;
    const half = detail > 1 ? 0.17 : 0.26;
    const [front, back, y] = [-4.45, -3.2, foot(k)];
    // The fins grow deeper toward their foot.
    const p = (x, h, s) => [x, h, z + s * half];
    for (const s of [-1, 1])
      poly(
        out,
        'fins',
        [p(back, y, s), p(front, y, s), p(front, 11.2, s), p(-3.75, 14.7, s), p(back, 14.7, s)],
        [0, 0, s],
        taupe,
      );
    poly(
      out,
      'fins',
      [p(front, y, -1), p(front, y, 1), p(front, 11.2, 1), p(front, 11.2, -1)],
      [-1, 0, 0],
      taupe,
    );
    poly(
      out,
      'fins',
      [p(front, 11.2, -1), p(front, 11.2, 1), p(-3.75, 14.7, 1), p(-3.75, 14.7, -1)],
      [-1, 0.2, 0],
      taupe,
    );
    if (detail > 1)
      poly(
        out,
        'fins',
        [p(back, y, -1), p(front, y, -1), p(front, y, 1), p(back, y, 1)],
        [0, -1, 0],
        brown,
      );
  }
  if (detail < 2) return;
  // Floor edge, ground floor wall and posts, curtains behind the lower panes.
  block(out, 'fins', [-3.45, x1], [3.2, 4.1], [-52.5, -36.5], brown, 'wtbs');
  block(out, 'concrete', [-3.6, x1], [0, 3.2], [-52.5, -48.6], panel, 'wst');
  for (const y of [7.6, 11.3])
    block(out, 'fins', [-3.3, x1], [y - 0.08, y + 0.08], [-52.5, -27], brown, 'wtb');
  for (let k = 0; k < 8; k++)
    block(out, 'fins', [-3.3, x1], [0, 3.2], [-48 + k * 1.66, -47.9 + k * 1.66], brown, 'wns');
  if (detail > 2)
    for (const k of [0, 1, 2, 4, 5, 7])
      face(4.2, 7.3, -51.6 + k * 1.66, -50.5 + k * 1.66 - (k % 3) * 0.3, curtain, -3.16);
  for (let k = 1; k < 4; k++)
    block(
      out,
      'fins',
      [-3.3, x1],
      [LANDING, 14.7],
      [-26.4 + k * 2 - 0.08, -26.4 + k * 2 + 0.08],
      brown,
      'wns',
    );
  for (const y of [7.6, 11.3])
    block(out, 'fins', [-3.3, x1], [y - 0.08, y + 0.08], [-26.4, -18.4], brown, 'wtb');
  // Pale blocks under the stair window, one step higher each.
  for (let k = 0; k < 6; k++)
    block(
      out,
      'concrete',
      [-4.95 + (k % 2) * 0.35, x1],
      [SQUARE, 1.75 + k * 0.33],
      [-41.8 + k * 2.4, -39.4 + k * 2.4],
      stone,
      'nswt',
    );
}

/** The broad outdoor stair, its parapets and the block with the plaque. */
function stairs(out, detail) {
  const [x0, x1] = [-32.3, -18.9];
  if (detail < 2) {
    const side = [
      [-41, 0],
      [-41, SQUARE],
      [-27, SQUARE],
      [-27, LANDING],
    ];
    for (const [x, s] of [
      [x0, -1],
      [x1, 1],
    ])
      poly(
        out,
        'steps',
        side.map(([z, y]) => [x, y, z]),
        [s, 0, 0],
        stone,
      );
    poly(
      out,
      'steps',
      [
        [x0, 0, -41],
        [x1, 0, -41],
        [x1, LANDING, -27],
        [x0, LANDING, -27],
      ],
      [0, 1, -1],
      stone,
    );
    poly(
      out,
      'steps',
      [
        [x0, SQUARE, -41],
        [x1, SQUARE, -41],
        [x1, 0, -41],
        [x0, 0, -41],
      ],
      [0, 0, -1],
      stone,
    );
  } else {
    // 24 steps; the lowest ones run out farther to both sides.
    const count = detail > 2 ? 24 : 12;
    const rise = LANDING / count;
    for (let k = 0; k < count; k++) {
      const t = k / count;
      const n = Math.round(t * 24);
      const z = -41 + n * 0.5 + (n > 7 ? 1 : 0) + (n > 15 ? 1 : 0);
      const left = n < 3 ? -11 : x1;
      const right = n < 3 ? -39.5 : n < 9 ? -37.2 + (n - 3) * 0.7 : x0;
      block(
        out,
        'steps',
        [right, left],
        [k ? k * rise : SQUARE, (k + 1) * rise],
        [z, -27],
        n % 2 ? stone : lerp(stone, pale, 0.4),
        'nwet',
      );
    }
    for (const x of detail > 2 ? [-28.4] : []) {
      const rail = [
        [-35.6, 1.5],
        [-34.4, 2.3],
        [-32, 3.2],
        [-31, 3.6],
      ];
      for (const [z, y] of rail) bar(out, 'fins', [x, y - 1.1, z], [x, y, z], 0.05, panel);
      rail.slice(1).forEach(([z, y], i) => {
        bar(out, 'fins', [x, rail[i][1], rail[i][0]], [x, y, z], 0.05, panel);
      });
    }
  }
  // Sloping parapet toward the theatre and the block with the plaque.
  const slope = [
    [-41, SQUARE],
    [-27, SQUARE],
    [-27, 5],
    [-28, 5],
    [-41, 0.95],
  ];
  const [p0, p1] = [-18.9, -18.35];
  for (const [x, s] of [
    [p0, -1],
    [p1, 1],
  ])
    poly(
      out,
      'concrete',
      slope.map(([z, y]) => [x, y, z]),
      [s, 0, 0],
      stone,
    );
  for (const [i, way] of [
    [2, [0, 1, 0]],
    [3, [0, 1, -0.3]],
    [4, [0, 0, -1]],
  ]) {
    const [a, b] = [slope[i], slope[(i + 1) % 5]];
    poly(
      out,
      'concrete',
      [
        [p0, a[1], a[0]],
        [p1, a[1], a[0]],
        [p1, b[1], b[0]],
        [p0, b[1], b[0]],
      ],
      way,
      stone,
    );
  }
  block(out, 'concrete', [-36.1, -32.3], [SQUARE, 5], [-31, -27.86], pale, 'nswet');
  if (detail > 1) block(out, 'fins', [-35.2, -33.1], [3.3, 4.5], [-31.06, -31], panel, 'nwetb');
}

/** Terrace edge: a heavy band, an open slot with small brackets and the rail beam above it. */
function balustrade(out, a, b, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const inward = [-Math.sin(turn), Math.cos(turn)];
  const run = (y0, y1, deep, color, half = l / 2, at = 0) => {
    const [x, z] = [
      cx + inward[0] * (deep / 2) + Math.cos(turn) * at,
      cz + inward[1] * (deep / 2) + Math.sin(turn) * at,
    ];
    solid(out, 'concrete', rect(x, z, half, deep / 2, turn), y0, y1, color, { bottom: true });
  };
  if (detail < 2) return run(2.9, 5.2, 0.5, pale);
  run(2.9, 4.25, 0.5, pale);
  run(4.62, 5.2, 0.42, pale);
  const count = Math.max(1, Math.round(l / (detail > 2 ? 2.1 : 4.2)));
  for (let k = 0; k < count; k++) run(4.25, 4.62, 0.32, shade, 0.14, ((k + 0.5) / count - 0.5) * l);
}

function decks(out, detail) {
  cap(out, 'steps', [terrace], LANDING, 1, stone);
  cap(out, 'steps', [platform], LANDING, 1, stone);
  if (detail < 1) {
    wall(out, 'concrete', terrace, 2.9, 5, pale);
    wall(out, 'concrete', platform.slice(4, 7), SQUARE, 5, pale, { open: true });
    return;
  }
  cap(out, 'concrete', [terrace], 2.98, -1, shade);
  for (let i = 0; i < 4; i++) balustrade(out, terrace[i], terrace[i + 1], detail);
  balustrade(out, [-46.2, -27.86], [-36.1, -27.88], detail);
  balustrade(out, [-17.85, -27.8], [-4.72, -27.82], detail);
  balustrade(out, terrace[11], terrace[12], detail);
  balustrade(out, terrace[12], terrace[0], detail);
  // Closed walls under the platform and dark undercroft behind the columns.
  block(out, 'concrete', [-17.85, -4.72], [SQUARE, 2.9], [-27.4, -27], shade, 'nw');
  block(out, 'concrete', [-46.2, -44.3], [SQUARE, 5.2], [-27.95, -25.4], pale, 'nswet');
  block(out, 'concrete', [-44.3, -36.1], [SQUARE, 2.9], [-24.6, -24], door, 'n');
  block(out, 'glass', [-64.4, -46.2], [-3, 2.9], [-15, -14.6], dark, 'n');
  wall(
    out,
    'concrete',
    [
      [-31.3, -12],
      [-31.6, -27.5],
    ],
    SQUARE,
    2.9,
    shade,
    { open: true },
  );
  for (const x of [-78.6, -74.2, -67.6, -61, -54.4]) {
    wall(out, 'concrete', rect(x, -28.8, 0.32, 0.32), x < -66 ? -4 : SQUARE, 2.9, rear);
    if (x < -66) wall(out, 'concrete', rect(x, -24.4, 0.32, 0.32), -4, 2.9, rear);
  }
  if (detail < 2) return;
  for (let k = 0; k < 9; k++)
    block(
      out,
      'fins',
      [-44 + k * 0.9, -43.86 + k * 0.9],
      [0, 2.9],
      [-24.76, -24.6],
      k % 4 === 2 ? dark : brown,
      'nwe',
    );
}

/** Plain rows of windows for the sides that no open photograph shows. */
function rows(out, a, b, n, floors, pitch, detail) {
  if (detail < 1) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.floor(l / pitch);
  const strip = (t0, t1, y0, y1, off, slot, color) => {
    const [p, q] = [lerp(a, b, t0), lerp(a, b, t1)];
    const [ox, oz] = [n[0] * off, n[1] * off];
    poly(
      out,
      slot,
      [
        [p[0] + ox, y0, p[1] + oz],
        [q[0] + ox, y0, q[1] + oz],
        [q[0] + ox, y1, q[1] + oz],
        [p[0] + ox, y1, p[1] + oz],
      ],
      [n[0], 0, n[1]],
      color,
    );
  };
  for (const y of floors) {
    if (detail < 2) {
      strip(0.02, 0.98, y, y + 1.7, 0.04, 'glass', dark);
      continue;
    }
    strip(0.02, 0.98, y, y + 1.7, 0.03, 'glass', pane);
    for (let k = 0; k <= count; k++) {
      const t = 0.02 + (0.96 * k) / count;
      const half = 0.12 / l;
      strip(Math.max(0.02, t - half), Math.min(0.98, t + half), y, y + 1.7, 0.07, 'fins', taupe);
    }
  }
}

function build(out, detail) {
  wall(out, 'concrete', [...opera.slice(1), opera[0]], BASE, OPERA, pale, { open: true });
  roof(out, opera, OPERA, pale, detail);
  wall(out, 'concrete', [...theatre.slice(1), theatre[0]], -3.5, THEATRE, pale, { open: true });
  roof(out, theatre, THEATRE, pale, detail);
  wall(out, 'concrete', wing, -3.5, 17, rear);
  roof(out, wing, 17, rear, detail);
  foyer(out, detail);
  west(out, detail);
  pavilion(out, detail);
  stagefront(out, detail);
  stairs(out, detail);
  decks(out, detail);
  // The link between both wings, and the higher block behind it.
  const link = [
    [-1.92, -15.9],
    [6.07, -15.91],
    [6.11, -8],
    [-1.88, -7.99],
  ];
  wall(out, 'concrete', link, BASE, 19.4, pale);
  roof(out, link, 19.4, pale, detail);
  block(out, 'glass', [-1.98, 6], [THEATRE + 0.1, 18.9], [-15.96, -15.9], dark, 'n');
  for (const [y0, y1] of [
    [LANDING, 7.6],
    [15.9, 18.9],
  ])
    block(out, 'glass', [-1.98, -1.92], [y0, y1], [-15.9, -12.6], dark, 'w');
  if (detail > 1)
    for (let k = 0; k < 4; k++)
      block(out, 'fins', [-2.1, -1.98], [15.9, 18.9], [-15.85 + k, -15.75 + k], steel, 'wns');
  const high = [
    [6.07, -15.91],
    [16.56, -15.92],
    [16.63, -2.95],
    [6.15, -2.98],
  ];
  wall(out, 'concrete', high, BASE, 22.4, pale);
  roof(out, high, 22.4, pale, detail);
  // Stage towers of the theatre and of the opera.
  const stage = [
    [32.95, -42.91],
    [45.71, -42.93],
    [47.66, -39.84],
    [47.74, -23.92],
    [33.04, -23.89],
  ];
  clad(out, stage, THEATRE - 0.6, STAGE, detail);
  clad(
    out,
    [
      [-37.63, 37.35],
      [-9.81, 37.3],
      [-9.72, 53.13],
      [-37.54, 53.21],
    ],
    OPERA - 0.6,
    27,
    detail,
  );
  for (const [x, z] of [
    [
      [47.8, 52.1],
      [-27.6, -24.98],
    ],
    [
      [47.72, 51.75],
      [-42.9, -39.85],
    ],
    [
      [-36.5, -32.4],
      [53.25, 57.7],
    ],
    [
      [-15.2, -11],
      [53.2, 57.8],
    ],
  ]) {
    block(out, 'concrete', x, [16.4, 28], z, cladding, 'nswe');
    cap(
      out,
      'roof',
      [rect((x[0] + x[1]) / 2, (z[0] + z[1]) / 2, (x[1] - x[0]) / 2, (z[1] - z[0]) / 2)],
      28,
      1,
      gravel,
    );
  }
  // Offices and low parts on the parking court.
  const office = [
    [16.63, -2.95],
    [16.89, 63.53],
    [8.79, 63.55],
    [8.65, 37.26],
    [6.36, 37.27],
    [6.15, -2.98],
  ];
  wall(out, 'concrete', office, BASE, 16, rear);
  roof(out, office, 16, rear, detail);
  solid(
    out,
    'concrete',
    [
      [16.8, 22.32],
      [23.19, 22.31],
      [23.3, 43.07],
      [16.87, 43.08],
    ],
    BASE,
    0.4,
    rear,
    { top: 'roof', topColor: gravel },
  );
  solid(
    out,
    'concrete',
    [
      [-53.86, 6.97],
      [-53.53, 27.17],
      [-49.35, 26.4],
      [-47.62, 23.64],
      [-45.55, 23.6],
      [-45.59, 6.97],
    ],
    BASE,
    6,
    rear,
    { top: 'roof', topColor: gravel },
  );
  const floors = [-3.2, 0.1, 3.4, 6.7, 10, 13.2];
  rows(out, [16.72, 0], [16.88, 62], [1, 0], floors, 3.1, detail);
  rows(out, [19, -2.96], [51.5, -2.97], [0, 1], floors.slice(0, 5), 3.2, detail);
  rows(out, [60.13, -43], [60.25, -12.5], [1, 0], floors.slice(0, 5), 3.1, detail);
  if (detail < 1) return;
  // Solar panels as mapped in 2022.
  const flat = (x, z, y) =>
    block(out, 'glass', x, [y - 0.6, y], z, solar, detail > 1 ? 'nswet' : 't');
  flat([-2, 24], [-34, -18.7], THEATRE + 0.05);
  flat([-2, 23.2], [-53, -35.3], THEATRE + 0.05);
  flat([23.2, 32.4], [-52.8, -46.7], THEATRE + 0.05);
  flat([36, 46.9], [-56.5, -46.4], THEATRE + 0.05);
  flat([-38, -11], [11.4, 34.7], OPERA + 0.05);
  flat([-7.6, 3.1], [39, 54.1], OPERA + 0.05);
  flat([-6.8, 3.3], [55.2, 68.4], OPERA + 0.05);
  flat([10.1, 16.1], [12.7, 61.8], 16.05);
  if (detail > 2) letters(out);
  if (detail > 1)
    for (const [x, z] of [
      [-31, 55.2],
      [-18, 55.2],
    ])
      block(out, 'fins', [x, x + 2.6], [BASE, -1.5], [z, z + 2.4], door, 'w');
}

export function buildCloseup(out) {
  build(out, 3);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildSkyline(out) {
  build(out, 0);
}
