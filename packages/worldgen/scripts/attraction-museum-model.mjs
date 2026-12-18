/**
 * 'attraction_museum': an original town museum of navigation and the decorative arts.
 * Eight limestone columns frame a procession from the plaza to an octant rose set into
 * the rotunda floor. The same compass motif is woven into the portico standards and
 * struck in bronze above the gallery's marble figure of a navigator.
 */
import './install-deterministic-math.mjs';
import {
  box,
  circle2,
  lathe,
  linear,
  plate,
  prism,
  ring,
  sweep,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam, beamPath, loft, normalFor, sphere } from './authored-structure-mesh.mjs';
import { quad, tubePath } from './structure-mesh.mjs';

const palette = {
  limestone: '#e3dccb',
  shade: '#cfc6b2',
  ivory: '#f2e9d5',
  course: '#b6aa95',
  copper: '#6f9e8c',
  seam: '#527b70',
  patina: '#819a88',
  window: '#2a3540',
  bronze: '#6d5a3a',
  gold: '#c9a227',
  red: '#8c2f2a',
  marble: '#f2ede4',
  terracotta: '#b66b47',
  slip: '#793f32',
  walnut: '#78533d',
  enamel: '#405f64',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const FLOOR = 1.4;
const ROTUNDA = -4.25;
const TAU = 2 * Math.PI;
const stone = (out, lo, hi, tint = c.limestone) => box(out, 'stone', lo, hi, tint);
const object = (out, lo, hi, tint) => box(out, 'collection', lo, hi, tint);
const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const face = (x, z, nx = 0, nz = 1) => verticalFrame([x, 0, z], [nx, 0, nz]);

// Keep mouldings, carved ornament and glazing in the same coordinates as the wall.
function panel(out, part, frame, outline, depth, thickness, tint, holes = []) {
  const inset = {
    ...frame,
    point: (u, y, offset = 0) => frame.point(u, y, offset + depth),
  };
  plate(out, part, inset, outline, holes, thickness, tint);
}

function star(cx, cy, radius) {
  return Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 ? 0.24 * radius : (i % 4 ? 0.68 : 1) * radius;
    return [cx + r * Math.cos((i * TAU) / 16), cy + r * Math.sin((i * TAU) / 16)];
  });
}

function podium(out) {
  const outline = [
    [-28.1, -17],
    [28.1, -17],
    [28.1, 7.25],
    [12.55, 7.25],
    [12.55, 12.85],
    [-12.55, 12.85],
    [-12.55, 7.25],
    [-28.1, 7.25],
  ];
  prism(out, 'stone', outline, -0.6, FLOOR, c.shade);
  // A single run of coloured facets, including the nosing stripes, has a constant pitch.
  const top = [[17, 0]];
  for (let i = 1; i <= 10; i++) {
    for (const [t, tint] of [
      [(i - 0.17) / 10, c.limestone],
      [i / 10, c.course],
    ]) {
      top.push([17 - 4.16 * t, FLOOR * t, 'stone', tint]);
    }
  }
  sweep(out, 'stone', [[12.84, -0.36], [17, -0.36], ...top], -10, 10, c.shade);
  for (const sign of [-1, 1]) {
    const x = sign * 10.82,
      z = 15.72;
    stone(out, [x - 0.84, -0.46, 12.8], [x + 0.84, 1.5, 16.64], c.shade);
    stone(out, [x - 0.91, 1.47, z - 1.05], [x + 0.91, 1.72, z + 1.05]);
    lathe(
      out,
      'collection',
      [
        [0, 1.69],
        [0.35, 1.69],
        [0.35, 1.91],
        [0.2, 2.01],
        [0.13, 2.38],
        [0.085, 3.69],
        [0.24, 3.79],
        [0.32, 3.9],
        [0, 3.9],
      ],
      8,
      c.bronze,
      { center: [x, z] },
    );
    lathe(
      out,
      'collection',
      [
        [0, 3.87],
        [0.22, 3.87],
        [0.36, 4.43],
        [0.28, 4.53],
        [0.4, 4.55, 'collection', c.bronze],
        [0.12, 4.77, 'collection', c.bronze],
        [0, 4.88, 'collection', c.gold],
      ],
      8,
      c.ivory,
      { center: [x, z] },
    );
    for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      tube(
        out,
        'collection',
        [x + 0.22 * Math.cos(angle), 3.89, z + 0.22 * Math.sin(angle)],
        [x + 0.34 * Math.cos(angle), 4.5, z + 0.34 * Math.sin(angle)],
        0.025,
        c.bronze,
      );
    }
  }
}

function arc(u, y, r, steps = 8) {
  return Array.from({ length: steps + 1 }, (_, i) => [
    u + r * Math.cos((i * Math.PI) / steps),
    y + r * Math.sin((i * Math.PI) / steps),
  ]);
}

function wingElevation(out, frame, width, count) {
  const sill = 3.05,
    spring = 8.03,
    r = 1.14,
    ro = r + 0.22;
  const half = width / 2,
    base = 1.38,
    crown = 11.43,
    back = -0.47;
  const centers = Array.from({ length: count }, (_, i) => width * ((i + 0.5) / count - 0.5));
  const point = ([u, y], d) => frame.point(u, y, d);
  const flat = (points, d, tint, normal = frame.normal) =>
    quad(
      out,
      'stone',
      points.map((p) => point(p, d)),
      normal,
      tint,
    );
  const edge = (a, b, near, far) => {
    const p = [point(a, near), point(b, near), point(b, far), point(a, far)];
    quad(out, 'stone', p, normalFor(...p), c.shade);
  };
  // One solid elevation. The front face folds around each carved arch to the deep-set
  // pane. The continuous glazing strip's edges are buried inside the masonry.
  const boundary = rect(-half, base, half, crown).reverse();
  flat(
    boundary,
    back,
    c.shade,
    frame.normal.map((v) => -v),
  );
  for (let i = 0; i < 4; i++) edge(boundary[i], boundary[(i + 1) % 4], back, 0);
  panel(
    out,
    'glass',
    frame,
    rect(-half + 0.02, sill - 0.02, half - 0.02, spring + r + 0.02),
    -0.241,
    0.018,
    c.enamel,
  );
  for (const u of centers) {
    const bay = width / count / 2;
    flat(rect(u - bay, base, u - ro, crown), 0, c.limestone);
    flat(rect(u + ro, base, u + bay, crown), 0, c.limestone);
    flat(rect(u - ro, base, u + ro, sill), 0, c.limestone);
    const outer = [[u + ro, sill], ...arc(u, spring, ro, 6), [u - ro, sill]];
    const inner = [[u + r, sill], ...arc(u, spring, r, 6), [u - r, sill]];
    for (let i = 1; i < outer.length; i++) {
      const a = outer[i - 1],
        b = outer[i];
      if (i > 1 && i < outer.length - 1) flat([a, b, [b[0], crown], [a[0], crown]], 0, c.limestone);
      const bevel = [point(b, 0), point(a, 0), point(inner[i - 1], 0.1), point(inner[i], 0.1)];
      quad(out, 'stone', bevel, normalFor(...bevel), i === 4 || i === 5 ? c.ivory : c.shade);
      edge(inner[i - 1], inner[i], -0.32, 0.1);
    }
    edge(inner.at(-1), inner[0], -0.32, 0);
    for (const end of [0, outer.length - 1]) {
      out.addTriangle(
        'stone',
        'palette:#ffffff',
        [point(outer[end], 0), point(inner[end], 0), point(inner[end], 0.1)],
        [0, -1, 0],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        c.shade,
      );
    }
    out.addConvexPolygon(
      'collection',
      'palette:#ffffff',
      inner.map((p) => point(p, -0.32)),
      frame.normal,
      () => [0, 0],
      c.window,
    );
    panel(
      out,
      'stone',
      frame,
      rect(u - 1.48, sill - 0.21, u + 1.48, sill + 0.04),
      0.06,
      0.36,
      c.ivory,
    );
    const bar = (p, q, breadth) =>
      beam(
        out,
        'collection',
        frame.point(...p, -0.22),
        frame.point(...q, -0.22),
        breadth,
        breadth,
        c.patina,
      );
    bar([u, sill], [u, spring + r], 0.095);
    for (const y of [5.23, spring]) bar([u - r, y], [u + r, y], 0.12);
    if (frame.normal[2] > 0) {
      for (const sign of [-1, 1]) bar([u, spring], [u + sign * 0.8, spring + 0.8], 0.065);
    }
  }
}

function wings(out) {
  for (const sign of [-1, 1]) {
    const x = 19.9 * sign,
      z = -4.6;
    wingElevation(out, face(x, 6.45), 15.8, 4);
    wingElevation(out, face(x, -15.65, 0, -1), 15.8, 3);
    wingElevation(out, face(27.8 * sign, z, sign, 0), 21.27, 4);
    stone(out, [x - 7.96, 2.42, -15.73], [x + 7.96, 2.59, 6.53], c.shade);
    // The crown steps out over the windows and the hipped sheet roof falls back behind it.
    stone(out, [x - 7.97, 10.57, -15.74], [x + 7.97, 10.81, 6.54], c.shade);
    stone(out, [x - 8.03, 11.21, -15.8], [x + 8.03, 11.6, 6.6]);
    stone(out, [x - 8.14, 11.56, -15.92], [x + 8.14, 11.83, 6.72], c.ivory);
    const roofRect = (y, w, d) => [
      [x - w, y, z - d],
      [x - w, y, z + d],
      [x + w, y, z + d],
      [x + w, y, z - d],
    ];
    loft(out, 'metal', [roofRect(11.8, 7.99, 11.15), roofRect(12.56, 5.8, 8.9)], c.seam);
  }
}

function doors(out) {
  // A single wall outline folds up into the three door openings from the bottom edge.
  const frame = face(0, 7.25);
  const outline = [[-12, 1.37]];
  for (const u of [-6.4, 0, 6.4]) {
    outline.push([u - 1.5, 1.37], [u - 1.5, 7.4], [u + 1.5, 7.4], [u + 1.5, 1.37]);
    for (const s of [-1, 1]) {
      const jamb = u + 1.69 * s;
      panel(out, 'stone', frame, rect(jamb - 0.19, 1.38, jamb + 0.19, 7.65), 0.54, 0.27, c.shade);
    }
    panel(out, 'stone', frame, rect(u - 2, 7.37, u + 2, 7.79), 0.59, 0.37, c.ivory);
    panel(out, 'stone', frame, rect(u - 2.16, 7.76, u + 2.16, 7.91), 0.64, 0.41, c.shade);
    if (u === 0) continue;
    panel(out, 'collection', frame, rect(u - 1.52, 1.38, u + 1.52, 7.43), -0.25, 0.15, c.bronze);
    for (const s of [-1, 1]) {
      const leaf = u + s * 0.74;
      for (const y of [2.69, 5.42]) {
        panel(
          out,
          'collection',
          frame,
          rect(leaf - 0.57, y - 1, leaf + 0.57, y + 1),
          -0.15,
          0.08,
          c.walnut,
        );
      }
      panel(
        out,
        'collection',
        frame,
        rect(u + s * 0.24 - 0.045, 2.72, u + s * 0.24 + 0.045, 3.12),
        -0.08,
        0.08,
        c.gold,
      );
    }
  }
  outline.push([12, 1.37], [12, 13.8], [-12, 13.8]);
  panel(out, 'stone', frame, outline, 0, 1, c.limestone);
}

function portico(out) {
  const z = 11.61;
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 3.16;
    stone(out, [x - 0.78, 1.38, z - 0.78], [x + 0.78, 1.63, z + 0.78], c.shade);
    lathe(
      out,
      'stone',
      [
        [0, 1.61],
        [0.74, 1.61],
        [0.74, 1.73],
        [0.62, 1.98],
        [0, 1.98],
      ],
      12,
      c.limestone,
      { center: [x, z] },
    );
    // Twelve shallow flutes. Each arris faces the sun differently as the walker moves past.
    const shaft = (y, r) =>
      ring(y, r, 24, 0, [x, z]).map(([px, py, pz], k) =>
        k % 2 ? [x + (px - x) * 0.904, py, z + (pz - z) * 0.904] : [px, py, pz],
      );
    const shaftRings = [shaft(1.96, 0.62), shaft(4.1, 0.609), shaft(9.69, 0.494)];
    loft(out, 'stone', shaftRings, c.ivory, { cap: false });
    // Fluted ends are concave, so close them with triangle fans.
    for (const [points, ny] of [
      [shaftRings[0], -1],
      [shaftRings[2], 1],
    ]) {
      for (let j = 0; j < points.length; j++) {
        out.addTriangle(
          'stone',
          'palette:#ffffff',
          [[x, points[j][1], z], points[j], points[(j + 1) % points.length]],
          [0, ny, 0],
          [
            [0, 0],
            [0, 1],
            [1, 0],
          ],
          c.ivory,
        );
      }
    }
    lathe(
      out,
      'stone',
      [
        [0, 9.67],
        [0.54, 9.67],
        [0.54, 9.81],
        [0.69, 10.01],
        [0.72, 10.17],
        [0, 10.17],
      ],
      12,
      c.limestone,
      { center: [x, z] },
    );
    stone(out, [x - 0.79, 10.14, z - 0.79], [x + 0.79, 10.42, z + 0.79], c.ivory);
  }
  stone(out, [-12.03, 10.4, 7.52], [12.03, 10.88, 12.4]);
  stone(out, [-12.1, 10.84, 7.57], [12.1, 11.02, 12.47], c.ivory);
  stone(out, [-11.98, 10.98, 7.62], [11.98, 11.64, 12.33], c.shade);
  for (let i = -7; i <= 7; i++) {
    const x = i * 1.58;
    stone(out, [x - 0.21, 11.01, 12.31], [x + 0.21, 11.64, 12.41]);
  }
  stone(out, [-12.29, 11.61, 7.56], [12.29, 11.97, 12.61], c.ivory);
  const frame = face(0, 10.11);
  panel(
    out,
    'stone',
    frame,
    [
      [-12.12, 11.94],
      [12.12, 11.94],
      [0, 14.69],
    ],
    0,
    4.78,
    c.limestone,
  );
  // A raised raking cornice on a plain, recessed tympanum.
  const rake = [
    [-12.36, 11.99],
    [0, 14.89],
    [12.36, 11.99],
    [11.38, 11.99],
    [0, 14.55],
    [-11.38, 11.99],
  ];
  panel(out, 'stone', frame, rake, 0.02, 5.03, c.ivory);
  for (const u of [-9.48, -3.16, 3.16, 9.48]) {
    const standard = face(u, 11.35);
    tube(out, 'collection', [u - 0.8, 10.29, 11.35], [u + 0.8, 10.29, 11.35], 0.06, c.gold);
    for (const dx of [-0.45, 0.45])
      tube(out, 'collection', [u + dx, 10.27, 11.35], [u + dx, 10.43, 11.35], 0.034, c.bronze);
    panel(
      out,
      'cloth',
      standard,
      [
        [-0.6, 10.3],
        [0.6, 10.3],
        [0.6, 4.6],
        [0, 4.3],
        [-0.6, 4.6],
      ],
      0,
      0.055,
      c.red,
    );
    panel(out, 'cloth', standard, rect(-0.6, 4.9, 0.6, 5.12), 0, 0.064, c.gold);
    panel(out, 'cloth', standard, star(0, 8.47, 0.48), 0.032, 0.016, c.gold);
  }
}

function rotundaRoof(out) {
  // The four corners of the roof terrace join a round opening over the hall.
  const sides = 24,
    center = [0, ROTUNDA];
  const circle = (r, y) => ring(y, r, sides, 0, center);
  const square = (half, y) =>
    circle(1, y).map(([x, , z]) => {
      const k = half / Math.max(Math.abs(x), Math.abs(z - ROTUNDA));
      return [x * k, y, ROTUNDA + (z - ROTUNDA) * k];
    });
  const lower = square(12.13, 13.58);
  loft(
    out,
    'stone',
    [
      lower,
      square(12.13, 13.82),
      square(12.35, 13.88),
      square(12.35, 14.1),
      circle(8.03, 14.1),
      circle(8.03, 13.58),
      lower,
    ],
    c.limestone,
    { cap: false },
  );
  const revolve = (part, profile, tint, segments = sides) =>
    lathe(out, part, profile, segments, tint, { center, offset: 0 });
  revolve(
    'stone',
    [
      [7.96, 14.05],
      [8.61, 14.05],
      [8.61, 14.43],
      [8.4, 14.6],
      [8.4, 14.81],
      [7.96, 14.81],
      [7.96, 14.05],
    ],
    c.shade,
  );

  // Twelve stone piers alternate with twelve clear clerestory lights.
  const inner = circle(8.04, 0),
    outer = circle(8.4, 0);
  for (let i = 0; i < sides; i += 2) {
    const j = (i + 1) % sides;
    const plan = [inner[i], outer[i], outer[j], inner[j]].map(([x, , z]) => [x, z]);
    prism(out, 'stone', plan, 14.78, 16.57, c.limestone);
    const a = outer[j],
      b = outer[(i + 2) % sides];
    const x = (a[0] + b[0]) / 2,
      z = (a[2] + b[2]) / 2;
    beam(out, 'collection', [x, 14.79, z], [x, 16.57, z], 0.085, 0.085, c.bronze);
  }
  revolve(
    'glass',
    [
      [8.15, 14.8],
      [8.18, 14.8],
      [8.18, 16.56],
      [8.15, 16.56],
      [8.15, 14.8],
    ],
    c.patina,
  );
  revolve(
    'stone',
    [
      [7.93, 16.54],
      [8.49, 16.54],
      [8.65, 16.65],
      [8.65, 16.88],
      [7.93, 16.88],
      [7.93, 16.54],
    ],
    c.ivory,
  );
  const dome = [
    [8.62, 16.84],
    [8.32, 17.71],
    [7.6, 18.88],
    [6.47, 20.02],
    [4.95, 20.94],
    [3.29, 21.63],
    [1.49, 22.03],
  ];
  const soffit = dome.toReversed().map(([r, y]) => [r - 0.16, y - 0.23, 'stone', c.ivory]);
  revolve('metal', [...dome, ...soffit, dome[0]], c.copper);
  for (let i = 0; i < sides; i += 2) {
    const a = (i * TAU) / sides;
    const rib = dome.map(([r, y]) => [
      (r + 0.035) * Math.cos(a),
      y + 0.04,
      ROTUNDA + (r + 0.035) * Math.sin(a),
    ]);
    beamPath(out, 'metal', rib, 0.18, 0.13, c.seam);
  }
  revolve(
    'metal',
    [
      [1.3, 21.94],
      [1.62, 21.94],
      [1.62, 22.19],
      [1.44, 22.3],
      [1.3, 22.3],
      [1.3, 21.94],
    ],
    c.seam,
    12,
  );
  for (const [x, , z] of ring(0, 1.39, 8, 0, center)) {
    lathe(
      out,
      'stone',
      [
        [0, 22.26],
        [0.14, 22.26],
        [0.095, 23.14],
        [0.16, 23.25],
        [0, 23.25],
      ],
      6,
      c.ivory,
      { center: [x, z] },
    );
  }
  // The little lantern roof is annular too, admitting daylight along the full axis.
  revolve(
    'metal',
    [
      [1.24, 23.19],
      [1.68, 23.19],
      [1.68, 23.36],
      [1.46, 23.44],
      [0.65, 23.89],
      [0.5, 24],
      [0.4, 24],
      [0.4, 23.85],
      [1.24, 23.19],
    ],
    c.copper,
    12,
  );
}

function hallWalls(out) {
  for (const sign of [-1, 1]) {
    const x = sign * 11.3;
    stone(out, [x - 0.7, 1.36, -16.23], [x + 0.7, 13.72, 6.79]);
    const frame = face(sign * 10.6, ROTUNDA, -sign, 0);
    for (const y of [3.14, 10.28]) {
      panel(out, 'stone', frame, rect(-10.9, y, 11.78, y + 0.22), 0.045, 0.16, c.shade);
    }
    for (const u of [-8.7, -3.05, 3.05, 8.7]) {
      panel(out, 'stone', frame, rect(u - 0.52, 1.38, u + 0.52, 10.24), 0.12, 0.3, c.shade);
      panel(out, 'stone', frame, rect(u - 0.69, 1.38, u + 0.69, 1.98), 0.14, 0.46, c.ivory);
      panel(out, 'stone', frame, rect(u - 0.75, 9.92, u + 0.75, 10.3), 0.17, 0.48, c.ivory);
    }
  }
  const rear = face(0, -15.34);
  const lunettes = [-6.9, 6.9].map((u) => arc(u, 6.45, 2.2, 10));
  panel(out, 'stone', rear, rect(-12, 1.38, 12, 13.75), -0.455, 0.91, c.shade, lunettes);
  for (const u of [-6.9, 6.9]) {
    panel(out, 'glass', rear, rect(u - 2.24, 6.4, u + 2.24, 8.69), -0.48, 0.028, c.enamel);
    for (const a of [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) {
      beam(
        out,
        'collection',
        rear.point(u, 6.44, -0.41),
        rear.point(u + 2.22 * Math.cos(a), 6.45 + 2.22 * Math.sin(a), -0.41),
        0.1,
        0.1,
        c.bronze,
      );
    }
  }
  // A bronze compass above the navigator forms a focal point from the doorway.
  const tablet = [[-3.09, 1.39], [3.09, 1.39], ...arc(0, 7.54, 3.09, 14)];
  panel(out, 'stone', rear, tablet, 0.09, 0.26, c.ivory);
  panel(out, 'collection', rear, circle2(0, 7.52, 2.28, 24), 0.24, 0.13, c.bronze);
  panel(out, 'collection', rear, circle2(0, 7.52, 2.1, 24), 0.31, 0.07, c.enamel);
  panel(out, 'collection', rear, star(0, 7.52, 1.88), 0.36, 0.06, c.gold);
  for (const u of [-9.25, -4.37, 4.37, 9.25]) {
    panel(out, 'stone', rear, rect(u - 0.48, 1.38, u + 0.48, 10.65), 0.13, 0.38, c.limestone);
    panel(out, 'stone', rear, rect(u - 0.68, 10.26, u + 0.68, 10.68), 0.16, 0.5, c.ivory);
  }
  // The two half-round gallery windows share one impost course across the rear elevation.
  const outside = face(0, -16.25, 0, -1);
  panel(out, 'stone', outside, rect(-12, 6.22, 12, 6.46), 0.07, 0.23, c.ivory);
  for (const u of [-10.8, -3.15, 3.15, 10.8]) {
    panel(out, 'stone', outside, rect(u - 0.51, 1.39, u + 0.51, 13.67), 0.07, 0.21, c.limestone);
  }
}

function floorRose(out) {
  lathe(
    out,
    'collection',
    [
      [0, 1.392],
      [3.38, 1.392],
      [3.38, 1.41],
      [3.23, 1.41, 'collection', c.bronze],
      [3.08, 1.41, 'collection', c.ivory],
      [0, 1.41, 'collection', c.enamel],
    ],
    24,
    c.bronze,
    { center: [0, ROTUNDA] },
  );
  const outline = star(0, ROTUNDA, 2.94);
  for (let i = 0; i < outline.length; i++) {
    prism(
      out,
      'collection',
      [[0, ROTUNDA], outline[i], outline[(i + 1) % outline.length]],
      1.405,
      1.416,
      i % 2 ? c.gold : c.ivory,
    );
  }
}

function plinth(out, x, z, w, d) {
  stone(out, [x - w, 1.38, z - d], [x + w, 1.57, z + d], c.shade);
  stone(out, [x - w + 0.12, 1.55, z - d + 0.12], [x + w - 0.12, 2.33, z + d - 0.12], c.ivory);
  object(out, [x - w + 0.085, 2.29, z - d + 0.085], [x + w - 0.085, 2.38, z + d - 0.085], c.bronze);
  stone(out, [x - w + 0.03, 2.36, z - d + 0.03], [x + w - 0.03, 2.5, z + d - 0.03]);
  object(out, [x - 0.24, 2.04, z + d - 0.13], [x + 0.24, 2.2, z + d - 0.095], c.gold);
}

function amphora(out, x, z, s, tint) {
  const profile = [
    [0, 0],
    [0.24, 0],
    [0.25, 0.07],
    [0.15, 0.14],
    [0.17, 0.23],
    [0.38, 0.53],
    [0.46, 0.74],
    [0.45, 0.82],
    [0.4, 0.94],
    [0.18, 1.07],
    [0.16, 1.27],
    [0.22, 1.31],
    [0.23, 1.37],
    [0.135, 1.37],
    [0.12, 1.18],
    [0, 1.16],
  ];
  lathe(
    out,
    'collection',
    profile.map(([r, y], i) => [
      s * r,
      2.49 + s * y,
      'collection',
      [3, 7, 12, 14, 15].includes(i) ? c.bronze : tint,
    ]),
    10,
    tint,
    { center: [x, z] },
  );
  for (const sign of [-1, 1]) {
    const handle = [
      [0.155, 1.25],
      [0.36, 1.27],
      [0.5, 1.18],
      [0.52, 1.04],
      [0.415, 0.88],
    ];
    tubePath(
      out,
      'collection',
      handle.map(([r, y]) => [x + sign * r * s, 2.49 + y * s, z]),
      0.045 * s,
      tint,
    );
  }
}

function navigator(out, z) {
  const shape = (x, y, dz, rx, ry, rz) =>
    sphere(out, 'collection', [x, y, z + dz], [rx, ry, rz], c.marble, 8, 4);
  const drape = (y, x, rx, rz) => ring(y, 1, 10).map(([px, , pz]) => [x + px * rx, y, z + pz * rz]);
  loft(
    out,
    'collection',
    [
      drape(2.48, 0.02, 0.55, 0.37),
      drape(2.78, 0, 0.51, 0.35),
      drape(3.65, -0.07, 0.31, 0.26),
      drape(4.03, 0, 0.36, 0.24),
      drape(4.5, 0.03, 0.47, 0.28),
      drape(4.63, 0, 0.25, 0.21),
    ],
    c.marble,
  );
  shape(0.01, 4.7, 0.015, 0.146, 0.24, 0.15);
  shape(-0.02, 4.99, 0.06, 0.236, 0.313, 0.223);
  shape(-0.025, 5.11, -0.006, 0.25, 0.223, 0.22);
  shape(-0.04, 4.985, 0.25, 0.07, 0.087, 0.068);
  tubePath(
    out,
    'collection',
    [
      [-0.34, 4.46, z],
      [-0.58, 4.05, z + 0.01],
      [-0.76, 4.26, z + 0.19],
    ],
    0.133,
    c.marble,
    8,
  );
  tubePath(
    out,
    'collection',
    [
      [0.34, 4.48, z],
      [0.5, 4.06, z + 0.11],
      [0.16, 3.94, z + 0.32],
    ],
    0.13,
    c.marble,
    8,
  );
  shape(-0.76, 4.29, 0.19, 0.12, 0.13, 0.12);
  sphere(out, 'collection', [-0.76, 4.55, z + 0.19], [0.23, 0.23, 0.23], c.bronze, 12, 6);
}

function shipCase(out, x, z) {
  plinth(out, x, z, 1.62, 0.76);
  // Narrow keel, raked bow and transom, two masts and three cream sails.
  const hull = (y, l, w) =>
    [
      [-0.93, -0.6],
      [-1, 0.59],
      [-0.35, 1],
      [0.5, 0.8],
      [1, 0],
      [0.5, -0.8],
      [-0.35, -1],
    ].map(([u, v]) => [x + u * l, y, z + v * w]);
  for (const dx of [-0.61, 0.55])
    object(out, [x + dx - 0.06, 2.49, z - 0.16], [x + dx + 0.06, 2.73, z + 0.16], c.bronze);
  loft(
    out,
    'collection',
    [hull(2.7, 1, 0.11), hull(2.94, 1.31, 0.32), hull(3.03, 1.34, 0.33)],
    c.walnut,
  );
  const frame = face(x, z + 0.018);
  for (const [u, h, w] of [
    [-0.48, 4.12, 0.68],
    [0.34, 4.3, 0.8],
  ]) {
    tube(out, 'collection', [x + u, 3.01, z], [x + u, h, z], 0.033, c.bronze);
    panel(
      out,
      'cloth',
      frame,
      [
        [-u - w * 0.48, h - 0.12],
        [-u + w * 0.48, h - 0.12],
        [-u + w * 0.58, 3.28],
        [-u - w * 0.24, 3.35],
      ],
      0.025,
      0.022,
      c.ivory,
    );
  }
  panel(
    out,
    'cloth',
    frame,
    [
      [-0.49, 4.05],
      [-1.18, 3.12],
      [-0.52, 3.26],
    ],
    0,
    0.022,
    c.shade,
  );
  box(out, 'glass', [x - 1.53, 2.495, z - 0.68], [x + 1.53, 4.47, z + 0.68], c.marble);
  for (const dx of [-1.53, 1.53])
    for (const dz of [-0.68, 0.68]) {
      object(
        out,
        [x + dx - 0.024, 2.48, z + dz - 0.024],
        [x + dx + 0.024, 4.49, z + dz + 0.024],
        c.bronze,
      );
    }
  for (const dz of [-0.68, 0.68])
    object(out, [x - 1.56, 4.45, z + dz - 0.03], [x + 1.56, 4.51, z + dz + 0.03], c.bronze);
}

function collection(out) {
  floorRose(out);
  plinth(out, 0, -12.72, 1.16, 0.94);
  navigator(out, -12.72);
  for (const [x, z, s, tint] of [
    [-6, 0.35, 1.23, c.terracotta],
    [6.35, -8.65, 0.97, c.slip],
  ]) {
    plinth(out, x, z, 0.86, 0.77);
    amphora(out, x, z, s, tint);
  }
  shipCase(out, -5.8, -8.6);
  // A brass armillary and a geological specimen complete the six displays.
  const x = 6.18,
    z = 0.55;
  plinth(out, x, z, 0.8, 0.76);
  lathe(
    out,
    'collection',
    [
      [0, 2.49],
      [0.4, 2.49],
      [0.4, 2.59],
      [0.17, 2.69],
      [0.12, 2.85],
      [0, 2.86],
    ],
    12,
    c.bronze,
    { center: [x, z] },
  );
  for (const tilt of [0.26, 1.24, 2.73]) {
    const p = circle2(0, 0, 0.67, 14).map(([u, v]) => [
      x + u,
      3.48 + v * Math.sin(tilt),
      z + v * Math.cos(tilt),
    ]);
    tubePath(out, 'collection', p, 0.043, c.gold, 4, true);
  }
  const a = [x - 0.19, 2.82, z],
    b = [x + 0.19, 4.14, z];
  tube(out, 'collection', a, b, 0.042, c.bronze);
  sphere(out, 'collection', [x, 3.48, z], [0.24, 0.24, 0.24], c.enamel, 10, 5);
  plinth(out, -7.8, -4.06, 0.72, 0.64);
  for (const [dx, dz, r, h] of [
    [-0.2, 0.08, 0.22, 0.62],
    [0.12, -0.08, 0.28, 1.06],
    [0.32, 0.15, 0.16, 0.49],
  ]) {
    lathe(
      out,
      'collection',
      [
        [0, 2.48],
        [r, 2.48],
        [r, 2.5 + h * 0.73],
        [0, 2.5 + h],
      ],
      6,
      c.patina,
      { center: [-7.8 + dx, -4.06 + dz] },
    );
  }
  for (const sign of [-1, 1]) {
    const bx = 3.48 * sign;
    for (const dz of [-1, 1])
      stone(
        out,
        [bx - 0.2, 1.39, ROTUNDA + dz - 0.14],
        [bx + 0.2, 1.86, ROTUNDA + dz + 0.14],
        c.shade,
      );
    object(out, [bx - 0.29, 1.83, ROTUNDA - 1.36], [bx + 0.29, 1.97, ROTUNDA + 1.36], c.walnut);
  }
}

function build(out) {
  podium(out);
  wings(out);
  doors(out);
  portico(out);
  hallWalls(out);
  rotundaRoof(out);
  collection(out);
}

// Retain the outdoor massing, distinct column silhouettes and copper crown at initial load.
export function buildMuseumSkyline(out) {
  // The skyline uses a flat-color material, so match the darker shared copper at block range.
  const roofTint = linear('#365e50');
  const domeTint = linear('#58836e');
  const drumTint = linear('#848c77');
  stone(out, [-28.1, -0.6, -17], [28.1, FLOOR, 7.25], c.shade);
  stone(out, [-12.55, -0.6, 7.25], [12.55, FLOOR, 12.85], c.shade);
  sweep(
    out,
    'stone',
    [
      [12.84, -0.36],
      [17, -0.36],
      [17, 0],
      [12.84, FLOOR],
    ],
    -10,
    10,
    c.shade,
  );
  stone(out, [-12.14, FLOOR, -16.23], [12.14, 14.1, 7.25]);
  for (const sign of [-1, 1]) {
    const x = sign * 19.9;
    stone(out, [x - 8, FLOOR, -15.8], [x + 8, 11.8, 6.6]);
    stone(out, [x - 7.95, 11.8, -15.7], [x + 7.95, 12.5, 6.55], roofTint);
    for (const [frame, count, spacing] of [
      [face(x, 6.61), 4, 3.95],
      [face(sign * 27.91, -4.6, sign, 0), 4, 5.32],
      [face(x, -15.81, 0, -1), 3, 5.27],
    ]) {
      for (let i = 0; i < count; i++) {
        const u = (i - (count - 1) / 2) * spacing;
        const arch = [[u + 1.06, 3.05], ...arc(u, 8.03, 1.06, 4), [u - 1.06, 3.05]];
        out.addConvexPolygon(
          'collection',
          'palette:#ffffff',
          arch.map(([a, b]) => frame.point(a, b, 0)),
          frame.normal,
          () => [0, 0],
          c.window,
        );
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 3.16;
    lathe(
      out,
      'stone',
      [
        [0.78, FLOOR],
        [0.62, 2],
        [0.5, 9.69],
        [0.78, 10.42],
      ],
      6,
      c.ivory,
      { center: [x, 11.61] },
    );
  }
  stone(out, [-12.29, 10.4, 7.56], [12.29, 11.97, 12.61], c.ivory);
  panel(
    out,
    'stone',
    face(0, 10.11),
    [
      [-12.36, 11.94],
      [12.36, 11.94],
      [0, 14.89],
    ],
    0,
    5.03,
    c.limestone,
  );
  for (const x of [-9.48, -3.16, 3.16, 9.48]) {
    box(out, 'cloth', [x - 0.6, 4.45, 11.34], [x + 0.6, 10.3, 11.38], c.red);
  }
  for (const [part, profile, tint] of [
    [
      'stone',
      [
        [8.03, 14.05],
        [8.6, 14.6],
        [8.6, 14.81],
        [8.03, 14.81],
      ],
      c.shade,
    ],
    [
      'collection',
      [
        [8.18, 14.81],
        [8.18, 16.55],
      ],
      drumTint,
    ],
    [
      'stone',
      [
        [8.57, 16.54],
        [8.65, 16.88],
      ],
      c.ivory,
    ],
    [
      'metal',
      [
        [8.62, 16.84],
        [7.6, 18.88],
        [4.95, 20.94],
        [1.49, 22.03],
        [0, 22.04],
      ],
      domeTint,
    ],
    [
      'collection',
      [
        [1.34, 22],
        [1.34, 23.28],
      ],
      c.window,
    ],
    [
      'metal',
      [
        [1.68, 23.19],
        [1.46, 23.44],
        [0.5, 24],
        [0, 24],
      ],
      domeTint,
    ],
  ])
    lathe(out, part, profile, 12, tint, { center: [0, ROTUNDA], offset: 0 });
}

const skylineSurface = { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0 };

export const museum = {
  id: 'attraction_museum',
  recipe: 'attraction-museum-model.mjs',
  title: 'Town Museum of Navigation and the Arts',
  category: 'museum',
  brief:
    'Four oxblood compass standards mark an eight-column limestone porch between arcaded wings. The level doorway frames a brass compass and a marble navigator beneath a ribbed copper dome.',
  origin:
    'The center of the overall footprint is at plaza grade. The podium reaches Y=-0.6 m and the approach faces +Z.',
  scaleBasis:
    'A 56 by 34 m civic museum on a 1.4 m podium, with a 20 m wide approach rising over 4.16 m, a 24 m square central block and an open lantern reaching 24 m above the plaza.',
  palette,
  surfaces: {
    stone: {
      graph: 'stone_limestone_raw',
      slot: 'wall',
      roughness: 0.87,
      metallic: 0,
      projection: 'courses',
    },
    metal: { graph: 'metal_copper', slot: 'roof', roughness: 0.68, metallic: 0.28 },
    glass: {
      name: 'museum-glass',
      slot: 'window',
      roughness: 0.38,
      metallic: 0.08,
      alphaMode: 'BLEND',
      baseColorFactor: [0.86, 0.95, 1, 0.35],
      doubleSided: true,
    },
    cloth: { graph: 'fabric_canvas', slot: 'trim', roughness: 0.94, metallic: 0 },
    collection: { name: 'museum-collection', slot: 'trim', roughness: 0.59, metallic: 0.12 },
  },
  maxRelief: 0.8,
  hostPlacement: {
    overrideSize: [64, 44],
    surface: 'plaza',
    notes:
      'Point the portico down the approach axis. Keep the foot of the ramp at plaza grade and the central route clear from the gate.',
  },
  limits:
    'Visitors enter the central collection hall. The side wings and bronze side doors are closed, and the exhibits are static.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 47], lookAt: [0, 9, 0] },
    { name: 'in-the-hall', position: [0, 3.1, 3.25], lookAt: [0, 5.6, -13.7] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 9, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.65, neighborStyle: 'molen.worldgen.generic.house' },
  runtimeLodOverlay: {
    level: 'skyline',
    module: 'packages/worldgen/scripts/attraction-museum-model.mjs',
    export: 'buildMuseumSkyline',
    errorMeters: 2.5,
    surfaces: {
      stone: skylineSurface,
      metal: skylineSurface,
      collection: skylineSurface,
      cloth: skylineSurface,
    },
    caps: { district: { triangles: 3950, errorMeters: 0.45, prune: true } },
  },
  build,
};
