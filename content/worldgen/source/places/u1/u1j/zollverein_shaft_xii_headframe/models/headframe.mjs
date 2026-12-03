import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const redSteel = [0.44, 0.195, 0.15];
const flanges = [0.37, 0.155, 0.119];
const paintedEdges = [0.47, 0.218, 0.169];
const iron = [0.3, 0.204, 0.183];
const concrete = [0.53, 0.48, 0.41];
const plate = (out, lo, hi, color = redSteel) => box(out, 'steel', lo, hi, color);
const bar = (out, a, b, width, depth = width, color = redSteel) =>
  beam(out, 'steel', a, b, width, depth, color);

function polygon(out, points, color) {
  quad(out, 'steel', points, normalFor(...points), color);
}

/** Rounded transition from each raked leg into the tall crown. */
function leg(out, footing, side, level) {
  const [baseU, baseV] = footing.center;
  const direction = Math.sign(baseV);
  const plateCenter = side * 4.86;
  const controls = [
    [footing.grade + 0.42, Math.abs(baseV), 2.33, baseU, 1.84],
    [15.0, 18.38, 2.48, side * 7.71, 2.06],
    [28.8, 11.76, 2.56, side * 5.98, 2.12],
    [34.5, 9.36, 2.67, side * 5.28, 2.14],
    [38.6, 7.31, 3.05, plateCenter, 2.14],
    [40.5, 6.36, 3.26, plateCenter, 2.12],
    [43.0, 5.95, 2.6, plateCenter, 2.1],
    [49.85, 5.9, 2.5, plateCenter, 2.09],
    [51.01, 5.91, 2.69, plateCenter, 2.09],
    [51.91, 6.11, 3.31, plateCenter, 2.1],
    [52.56, 6.53, 4.34, plateCenter, 2.13],
    [53.9, 6.91, 5.01, plateCenter, 2.13],
  ];
  const indices = level < 2 ? [0, 2, 4, 6, 7, 9, 11] : controls.map((_, i) => i);
  const rings = indices.map((i) => {
    const [y, center, width, u, depth] = controls[i];
    const v = direction * center;
    return [
      [u - depth / 2, y, v - width / 2],
      [u - depth / 2, y, v + width / 2],
      [u + depth / 2, y, v + width / 2],
      [u + depth / 2, y, v - width / 2],
    ];
  });
  loft(out, 'steel', rings, redSteel);
  if (level < 2) return;
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i],
      b = rings[i + 1];
    for (const corner of [0, 1, 2, 3]) {
      bar(out, a[corner], b[corner], 0.065, 0.092, paintedEdges);
    }
  }
  // Bolted cover plates cross the built-up legs at the photographed panel joints.
  for (const i of [2, 4, 6, 7]) {
    const [y, c, w, u, d] = controls[i],
      z = c * direction;
    for (const s of [-1, 1]) {
      const x = u + s * (d / 2 + 0.035);
      plate(
        out,
        [x - 0.04, y - 0.13, z - w / 2 + 0.01],
        [x + 0.04, y + 0.13, z + w / 2 - 0.01],
        flanges,
      );
      if (level === 3)
        for (const v of [-0.87, -0.52, -0.17, 0.17, 0.52, 0.87]) {
          tube(
            out,
            'steel',
            [x, y + 0.092, z + v],
            [x + s * 0.082, y + 0.092, z + v],
            0.042,
            paintedEdges,
            5,
          );
          tube(
            out,
            'steel',
            [x, y - 0.092, z + v],
            [x + s * 0.082, y - 0.092, z + v],
            0.042,
            paintedEdges,
            5,
          );
        }
    }
  }
}

/** Thick plate cross-piece, with rounded haunches and a real aperture below. */
function crossWeb(out, u, level) {
  const outer =
    level < 2
      ? [
          [-7.9, 38.24],
          [-5.7, 40.39],
          [5.7, 40.39],
          [7.9, 38.24],
        ]
      : [
          [-8.06, 37.8],
          [-7.18, 38.97],
          [-6.2, 40.05],
          [-4.97, 40.39],
          [4.97, 40.39],
          [6.2, 40.05],
          [7.18, 38.97],
          [8.06, 37.8],
        ];
  const x0 = u - 1.04,
    x1 = u + 1.04,
    top = 43.67;
  for (let i = 0; i < outer.length - 1; i++) {
    const [a, ya] = outer[i],
      [b, yb] = outer[i + 1];
    polygon(
      out,
      [
        [x0, ya, a],
        [x0, yb, b],
        [x0, top, b],
        [x0, top, a],
      ],
      redSteel,
    );
    polygon(
      out,
      [
        [x1, ya, a],
        [x1, top, a],
        [x1, top, b],
        [x1, yb, b],
      ],
      redSteel,
    );
    polygon(
      out,
      [
        [x0, ya, a],
        [x1, ya, a],
        [x1, yb, b],
        [x0, yb, b],
      ],
      flanges,
    );
  }
  const [a, ya] = outer[0],
    [b, yb] = outer.at(-1);
  polygon(
    out,
    [
      [x0, ya, a],
      [x0, top, a],
      [x1, top, a],
      [x1, ya, a],
    ],
    flanges,
  );
  polygon(
    out,
    [
      [x0, yb, b],
      [x1, yb, b],
      [x1, top, b],
      [x0, top, b],
    ],
    flanges,
  );
  polygon(
    out,
    [
      [x0, top, a],
      [x0, top, b],
      [x1, top, b],
      [x1, top, a],
    ],
    flanges,
  );
}

function crown(out, center, level) {
  // The projecting crown beam is taller at the two haunches and thins at its tips.
  const profile = [
    [-14.6, 53.52],
    [-10.4, 53.05],
    [-8.0, 52.3],
    [-6.1, 51.84],
    [-3.4, 52.84],
    [3.4, 52.84],
    [6.1, 51.84],
    [8.0, 52.3],
    [10.4, 53.05],
    [14.6, 53.52],
  ];
  const x0 = center - 1.08,
    x1 = center + 1.08;
  for (let i = 0; i < profile.length - 1; i++) {
    const [a, ya] = profile[i],
      [b, yb] = profile[i + 1];
    polygon(
      out,
      [
        [x0, ya, a],
        [x0, yb, b],
        [x0, 54.38, b],
        [x0, 54.38, a],
      ],
      redSteel,
    );
    polygon(
      out,
      [
        [x1, ya, a],
        [x1, 54.38, a],
        [x1, 54.38, b],
        [x1, yb, b],
      ],
      redSteel,
    );
    polygon(
      out,
      [
        [x0, ya, a],
        [x1, ya, a],
        [x1, yb, b],
        [x0, yb, b],
      ],
      flanges,
    );
  }
  polygon(
    out,
    [
      [x0, 53.52, -14.6],
      [x0, 54.38, -14.6],
      [x1, 54.38, -14.6],
      [x1, 53.52, -14.6],
    ],
    flanges,
  );
  polygon(
    out,
    [
      [x0, 53.52, 14.6],
      [x1, 53.52, 14.6],
      [x1, 54.38, 14.6],
      [x0, 54.38, 14.6],
    ],
    flanges,
  );
  if (level >= 2) {
    for (const s of [-1, 1]) {
      bar(out, [center, 54, s * 14.43], [center, 50.47, s * 14.2], 0.25, 0.41);
      bar(out, [center, 50.47, s * 14.2], [center, 49.93, s * 7.03], 0.4, 0.52);
    }
  }
}

function rail(out, a, b, level, height = 1.04) {
  const offset = (p, h) => [p[0], p[1] + h, p[2]];
  const span = Math.hypot(a[0] - b[0], a[2] - b[2]);
  for (const h of level < 2 ? [height] : [height * 0.5, height])
    bar(out, offset(a, h), offset(b, h), 0.066, 0.078, paintedEdges);
  const count = Math.ceil(span / (level < 2 ? 9.3 : 2.25));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const foot = a.map((n, axis) => n + (b[axis] - n) * t);
    bar(out, foot, offset(foot, height), 0.077, 0.077, paintedEdges);
  }
}

function deck(out, y, u, v, level) {
  plate(out, [-u, y - 0.28, -v], [u, y, v], flanges);
  if (level === 0) return;
  for (const side of [-1, 1]) {
    rail(out, [side * u, y, -v], [side * u, y, v], level, y > 54 ? 0.62 : 1.08);
    rail(out, [-u, y, side * v], [u, y, side * v], level, y > 54 ? 0.62 : 1.08);
  }
  if (level >= 2)
    for (const z of [-0.72, 0, 0.72]) {
      plate(out, [-u, y - 0.71, z * v - 0.12], [u, y - 0.21, z * v + 0.12]);
    }
}

function sheave(out, u, y, v, radius, level) {
  const [sides, spokes] = [
    [9, 4],
    [12, 6],
    [24, 12],
    [36, 16],
  ][level];
  const depth = 0.22;
  const point = (r, i, x = 0) => [
    u + x,
    y + r * Math.sin((i * 2 * Math.PI) / sides),
    v + r * Math.cos((i * 2 * Math.PI) / sides),
  ];
  if (level === 0) {
    for (let i = 0; i < sides; i++) {
      const next = i + 1;
      const face = [
        point(radius, i),
        point(radius, next),
        point(radius - 0.42, next),
        point(radius - 0.42, i),
      ];
      for (const axis of [-1, 1]) quad(out, 'steel', face, [axis, 0, 0], redSteel);
    }
    for (const t of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      const a = (r, e) => [
        u,
        y + r * Math.sin(t) + e * Math.cos(t),
        v + r * Math.cos(t) - e * Math.sin(t),
      ];
      const face = [a(-radius, -0.19), a(radius, -0.19), a(radius, 0.19), a(-radius, 0.19)];
      for (const axis of [-1, 1]) quad(out, 'steel', face, [axis, 0, 0], redSteel);
    }
    return;
  }
  for (let i = 0; i < sides; i++) {
    const next = i + 1,
      inner = radius - 0.22;
    polygon(
      out,
      [
        point(radius, i, -depth),
        point(radius, i, depth),
        point(radius, next, depth),
        point(radius, next, -depth),
      ],
      paintedEdges,
    );
    for (const s of [-1, 1]) {
      const face = [
        point(radius, i, s * depth),
        point(radius, next, s * depth),
        point(inner, next, s * depth),
        point(inner, i, s * depth),
      ];
      polygon(out, s === -1 ? face : [...face].reverse(), redSteel);
    }
    polygon(
      out,
      [
        point(inner, next, -depth),
        point(inner, next, depth),
        point(inner, i, depth),
        point(inner, i, -depth),
      ],
      flanges,
    );
  }
  for (let i = 0; i < spokes; i++) {
    const t = (i * 2 * Math.PI) / spokes;
    const end = [u, y + (radius - 0.19) * Math.sin(t), v + (radius - 0.19) * Math.cos(t)];
    bar(out, [u, y, v], end, 0.22, 0.22, redSteel);
  }
  tube(out, 'steel', [u - 0.61, y, v], [u + 0.61, y, v], 0.65, redSteel, sides);
  if (level >= 2) {
    tube(out, 'steel', [u - 1.25, y, v], [u + 1.25, y, v], 0.26, iron, 10);
    for (const s of [-1, 1]) {
      plate(
        out,
        [u + s * 0.9 - 0.35, y - 0.43, v - 0.58],
        [u + s * 0.9 + 0.35, y + 0.39, v + 0.58],
        flanges,
      );
    }
  }
}

/** The winding deck's lower sheet-metal guards leave each upper half of the rim visible. */
function sheaveGuard(out, u, y, v, level) {
  const steps = level < 2 ? 4 : 13;
  const curve = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (Math.PI * i) / steps;
    return [y - 0.86 - 3.52 * Math.sin(t), v + 4.83 * Math.cos(t)];
  });
  const lo = u - 0.56,
    hi = u + 0.56;
  for (const x of [lo, hi]) {
    const face = curve.map(([y, v]) => [x, y, v]);
    out.addConvexPolygon(
      'steel',
      'palette:#ffffff',
      face,
      [x === lo ? -1 : 1, 0, 0],
      (p) => [p[2], p[1]],
      flanges,
    );
  }
  for (let i = 0; i < curve.length - 1; i++) {
    const [h0, v0] = curve[i],
      [h1, v1] = curve[i + 1];
    polygon(
      out,
      [
        [lo, h0, v0],
        [lo, h1, v1],
        [hi, h1, v1],
        [hi, h0, v0],
      ],
      redSteel,
    );
  }
  plate(out, [lo, y - 0.91, v - 4.83], [hi, y - 0.82, v + 4.83], paintedEdges);
}

function stairs(out, x, y0, z0, y1, z1, level) {
  const width = 1.4;
  if (level === 1) {
    bar(out, [x, y0 - 0.13, z0], [x, y1 - 0.13, z1], width, 0.23, iron);
    for (const side of [-1, 1]) {
      const u = x + (side * width) / 2;
      rail(out, [u, y0, z0], [u, y1, z1], level, 0.93);
    }
    return;
  }
  for (const s of [-1, 1]) {
    const u = x + (s * width) / 2;
    bar(out, [u, y0 - 0.16, z0], [u, y1 - 0.16, z1], 0.19, 0.3);
    rail(out, [u, y0, z0], [u, y1, z1], level, 0.93);
  }
  const steps = Math.ceil((y1 - y0) / 0.22);
  const ledge = Math.abs(z1 - z0) / steps;
  for (let i = 0; i < steps; i++) {
    const y = y0 + ((y1 - y0) * i) / steps;
    const z = z0 + ((z1 - z0) * i) / steps;
    plate(
      out,
      [x - width / 2, y - 0.09, z - ledge * 0.64],
      [x + width / 2, y, z + ledge * 0.64],
      iron,
    );
  }
}

export function buildHeadframe(out, site, level) {
  for (const footing of site.footings) {
    const [u] = footing.center;
    prism(out, 'foundation', footing.outline, footing.grade - 0.66, footing.grade + 0.57, concrete);
    leg(out, footing, Math.sign(u), level);
  }
  for (const s of [-1, 1]) {
    crown(out, s * 4.86, level);
    crossWeb(out, s * 4.86, level);
  }
  deck(out, 54.38, 6.0, 14.6, level);
  deck(out, 43.63, 5.91, 10.03, level);
  deck(out, 30.6, 6.45, 11.43, level);
  deck(out, 28.75, 6.45, 10.12, level);
  for (const s of [-1, 1]) {
    sheave(out, -1.24, 43.92, s * 5.18, 4.98, level);
    sheave(out, 1.26, 30.84, s * 5.21, 4.98, level);
    sheaveGuard(out, 1.9, 30.84, s * 5.21, level);
  }
  for (const s of [-1, 1]) {
    bar(out, [-6.61, 30.19, s * 11.8], [6.67, 30.19, s * 11.8], 0.48, 0.64, flanges);
    bar(out, [-5.95, 43.24, s * 9.4], [5.95, 43.24, s * 9.4], 0.43, 0.39, flanges);
    if (level === 0) continue;
    bar(out, [-12.04, 1.35, s * 24.85], [-5.74, 28.77, s * 11.96], 0.35, 0.4, flanges);
    bar(out, [11.96, 1.35, s * 24.85], [5.63, 28.77, s * 11.96], 0.35, 0.4, flanges);
  }
  if (level === 0) return;
  for (const s of [-1, 1]) {
    bar(out, [-9.64, 4.55, s * 23.0], [6.43, 26.83, s * 12.72], 0.63, 0.54, flanges);
    bar(out, [9.64, 4.55, s * 23.0], [-6.43, 26.83, s * 12.72], 0.63, 0.54, flanges);
    const outerFoot = site.footings.find(
      (foot) => foot.center[0] < 0 && Math.sign(foot.center[1]) === s,
    );
    bar(
      out,
      [-1.24, 43.9, s * 10.06],
      [outerFoot.center[0], outerFoot.grade + 0.53, outerFoot.center[1]],
      0.055,
      0.055,
      iron,
    );
  }
  plate(out, [5.86, 25.06, -5.62], [8.48, 25.36, 5.25], flanges);
  rail(out, [8.48, 25.36, -5.62], [8.48, 25.36, 5.25], level);
  stairs(out, 6.91, 23.4, -7.6, 25.36, -4.88, level);
  stairs(out, 6.91, 25.36, -4.88, 30.6, 5.04, level);
  stairs(out, -5.01, 30.6, 7.24, 36.46, -4.62, level);
  stairs(out, 4.79, 36.46, -4.52, 43.63, 6.83, level);
  plate(out, [-5.84, 36.21, -5.46], [6.03, 36.46, -3.32], flanges);
  if (level < 2) return;
  for (const v of [-3.78, 3.78]) {
    bar(out, [-6.1, 28.67, v], [6.1, 28.67, v], 0.32, 0.42, flanges);
    bar(out, [-5.72, 42.9, v], [5.72, 42.9, v], 0.32, 0.42, flanges);
    bar(out, [-5.75, 54.02, v], [5.75, 54.02, v], 0.3, 0.42, flanges);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const y = 44.2 + i * 0.73;
      bar(out, [-3.76, y, s * 5.89], [-2.97, y, s * 5.89], 0.048, 0.045, paintedEdges);
    }
    for (const u of [-3.76, -2.96])
      bar(out, [u, 43.6, s * 5.89], [u, 54.12, s * 5.89], 0.075, 0.076);
  }
}
