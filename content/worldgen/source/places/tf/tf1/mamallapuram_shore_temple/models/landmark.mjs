import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shore-plan.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.96 },
  carving: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  dark: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.9 },
};
const gray = rgb('8c7c68');
const buff = rgb('ae9577');
const sun = rgb('c2a98a');
const rubble = rgb('86755e');
const dark = rgb('332d29');
const {
  frame: { origin, along, across },
  rim,
  rimGrade,
  mainAxisZ: axis,
  courtGrade: slope,
} = plan;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, k) => c.map((v) => v * k);
const weather = (i) => ((i * 61 + 21 * (i % 17) + 19) % 131) / 131;
const ground = (u, z) => origin.map((v, i) => v + along[i] * u + across[i] * z);
const P = (u, z, y) => {
  const [x, w] = ground(u, z);
  return [x, y, w];
};
const line = (u, z, dx, dz) =>
  facade(
    ground(u, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const F = line(0, 0, 1, 0);
const box = (out, slot, x0, x1, z0, z1, low, high, color) =>
  fbox(out, slot, F, x0, x1, low, high, z0, z1, color);
const gradePlane = (u, z) => slope.origin + slope.along * u + slope.across * (z - axis);
const courtY = (u, z) => Math.max(slope.minimum, gradePlane(u, z));

function lid(out, slot, outline, y, color) {
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => outline[j]);
    tri(out, slot, P(...a, y), P(...c, y), P(...b, y), color);
  }
}

function rimAt(x, z, w, d, corner) {
  return corner === 0
    ? [
        [x - w, z - d],
        [x + w, z - d],
        [x + w, z + d],
        [x - w, z + d],
      ]
    : [
        [x - w + corner, z - d],
        [x + w - corner, z - d],
        [x + w, z - d + corner],
        [x + w, z + d - corner],
        [x + w - corner, z + d],
        [x - w + corner, z + d],
        [x - w, z + d - corner],
        [x - w, z - d + corner],
      ];
}

// Successive stone courses, walked clockwise in plan. Groups share the small common stone palette.
function course(out, slot, x, z, layers, color, corner = 0, cap = false) {
  const rings = layers.map(([y, w, d]) => rimAt(x, z, w, d, corner).map((p) => P(...p, y)));
  for (let j = 0; j + 1 < rings.length; j++) {
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length;
      quad4(
        out,
        slot,
        rings[j][i],
        rings[j + 1][i],
        rings[j + 1][k],
        rings[j][k],
        tint(color, 0.88 + 0.22 * weather(123 + i + j * 4)),
      );
    }
  }
  if (cap) {
    const [y, w, d] = layers.at(-1);
    lid(out, slot, rimAt(x, z, w, d, corner), y, color);
  }
}

// A small hand-shaped loft for rounded stone caps, worn figures and the tapering pots.
function rounded(out, slot, x, z, layers, sides, color, cap = true, soffit = false) {
  const rings = layers.map(([y, w, d, shift = 0, sidestep = 0]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) * Math.PI * 2) / sides;
      return P(x + shift + w * Math.cos(a), z + sidestep + d * Math.sin(a), y);
    }),
  );
  for (let j = 0; j + 1 < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const shade = tint(color, 0.91 + weather(74 + j * 3 + i) * 0.18);
      if (layers[j + 1][1] === 0) tri(out, slot, rings[j][i], rings[j + 1][i], rings[j][k], shade);
      else quad4(out, slot, rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k], shade);
    }
  }
  if (cap && layers.at(-1)[1] > 0) {
    const ring = rings.at(-1);
    for (let i = 1; i < sides - 1; i++) tri(out, slot, ring[0], ring[i + 1], ring[i], color);
  }
  if (soffit) {
    const ring = rings[0];
    for (let i = 1; i < sides - 1; i++)
      tri(out, slot, ring[0], ring[i], ring[i + 1], tint(color, 0.77));
  }
}

function court(out, detail) {
  // The west court is shallow, then the paving follows the measured shoreward grade.
  for (const sign of [-1, 1]) {
    const outline = rim.flatMap((a, i) => {
      const b = rim[(i + 1) % rim.length];
      const low = gradePlane(...a) - slope.minimum,
        high = gradePlane(...b) - slope.minimum;
      const p = low * sign >= 0,
        q = high * sign >= 0;
      if (p === q) return p ? [a] : [];
      const t = low / (low - high),
        cut = a.map((v, j) => mix(v, b[j], t));
      return p ? [a, cut] : [cut];
    });
    const indices = earcut(outline.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const [a, c, b] = indices.slice(i, i + 3).map((j) => outline[j]);
      tri(
        out,
        'foundation',
        P(...a, courtY(...a)),
        P(...b, courtY(...b)),
        P(...c, courtY(...c)),
        tint(buff, 0.95),
      );
    }
  }
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length];
    quad4(
      out,
      'foundation',
      P(...a, rimGrade[i] - 0.15),
      P(...b, rimGrade[(i + 1) % rim.length] - 0.15),
      P(...b, courtY(...b)),
      P(...a, courtY(...a)),
      tint(rubble, 0.9 + 0.18 * weather(i + 15)),
    );
  }
  if (detail === 0) return;
  // Seaward shallow arrivals form a small terrace around the narrow axial opening.
  const count = detail === 1 ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const u = 45.92 - (i * 3.66) / count;
    const w = 2.55 + (i * 0.33) / count;
    const low = courtY(u - 3.66 / count, axis + w) - 0.1;
    const high = courtY(u, axis - w) + 0.082;
    box(
      out,
      'foundation',
      u - 3.66 / count,
      u,
      axis - w,
      axis + w,
      low,
      high,
      tint(buff, 0.87 + 0.23 * weather(i)),
    );
  }
  if (detail < 2) return;
  for (let i = 0; i < 16; i++) {
    const u = 2 + i * 2.55;
    const length = i > 13 ? 4.6 : 8.6;
    for (const sign of [-1, 1]) {
      const b = sign > 0 ? -0.61 : -20.43;
      const z = b - sign * (i > 13 ? 2.75 : 0);
      const point = (u, z) => P(u, z, courtY(u, z) + 0.006);
      const pts = [
        point(u - 0.015, z),
        point(u - 0.015, z - sign * length),
        point(u + 0.015, z - sign * length),
        point(u + 0.015, z),
      ];
      if (sign > 0) pts.reverse();
      quad4(out, 'stone', ...pts, tint(rubble, 0.86));
    }
  }
}

function plinth(out, x, z, y, w, d, detail) {
  const floor = courtY(x - w, z + d) - 0.11;
  course(
    out,
    'foundation',
    x,
    z,
    detail === 0
      ? [
          [floor, w, d],
          [y, w - 0.16, d - 0.16],
        ]
      : [
          [floor, w, d],
          [y - 0.3, w, d],
          [y - 0.23, w - 0.19, d - 0.19],
          [y - 0.09, w - 0.19, d - 0.19],
          [y, w - 0.24, d - 0.24],
        ],
    rubble,
    0,
    true,
  );
}

function stoneDoor(out, F, half, y, top, detail) {
  fbox(out, 'dark', F, -half, half, y + 0.045, top - 0.015, -0.68, -0.64, tint(dark, 0.82));
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const u = s * (half + 0.12);
    fbox(out, 'carving', F, u - 0.11, u + 0.11, y + 0.13, top + 0.19, -0.065, 0.14, buff);
    if (detail > 1) {
      fbox(out, 'roof', F, u - 0.21, u + 0.21, y + 0.09, y + 0.34, -0.04, 0.21, tint(gray, 0.98));
      fbox(
        out,
        'roof',
        F,
        u - 0.18,
        u + 0.18,
        top - 0.25,
        top + 0.09,
        -0.04,
        0.23,
        tint(buff, 0.92),
      );
    }
  }
  fbox(
    out,
    'carving',
    F,
    -half - 0.26,
    half + 0.26,
    top + 0.04,
    top + 0.28,
    -0.03,
    0.23,
    tint(sun, 0.91),
  );
}

function panel(out, F, u, low, high, width, detail, index) {
  const side = width * 0.5;
  const wall = tint(gray, 0.87 + weather(index) * 0.24);
  fbox(out, 'granite', F, u - side, u + side, low, high, -0.018, 0.051, wall);
  for (const sign of [-1, 1]) {
    const c = u + sign * side * 0.77;
    fbox(
      out,
      'carving',
      F,
      c - 0.12,
      c + 0.12,
      low + 0.03,
      high + 0.07,
      0.033,
      0.152,
      tint(buff, 0.89 + weather(index + sign) * 0.2),
    );
    if (detail > 1) {
      fbox(out, 'stone', F, c - 0.175, c + 0.175, low, low + 0.2, 0.048, 0.21, tint(gray, 1.08));
      fbox(out, 'stone', F, c - 0.159, c + 0.159, high - 0.18, high + 0.035, 0.048, 0.2, buff);
    }
  }
  fbox(
    out,
    'roof',
    F,
    u - side * 0.99,
    u + side * 0.99,
    high - 0.11,
    high + 0.1,
    0.058,
    0.26,
    tint(buff, 0.89),
  );
  if (detail > 1) {
    // The shallow temple-wall relief reads as weathered forms at street scale.
    const v = 0.045 * (weather(index + 6) - 0.5);
    fbox(
      out,
      'carving',
      F,
      u - 0.135,
      u + 0.14,
      low + 0.34,
      high - 0.3,
      0.045,
      0.14,
      tint(buff, 0.84 + weather(index) * 0.17),
    );
    if (detail === 3) {
      fbox(
        out,
        'carving',
        F,
        u + v - 0.103,
        u + v + 0.103,
        high - 0.315,
        high - 0.11,
        0.08,
        0.206,
        tint(buff, 0.95),
      );
      for (const sign of [-1, 1]) {
        const c = u + v + sign * 0.076;
        fbox(
          out,
          'carving',
          F,
          c - 0.036,
          c + 0.036,
          low + 0.11,
          low + 0.44,
          0.071,
          0.145,
          tint(buff, 0.85 + 0.21 * weather(index + sign)),
        );
      }
    }
  }
}

function shaft(out, x, z, y, w, d, h, doorSign, detail) {
  const x0 = x - w,
    x1 = x + w,
    z0 = z - d,
    z1 = z + d;
  const half = d * 0.25,
    top = y + h * 0.66;
  const threshold = doorSign > 0 ? x1 : x0;
  const back = doorSign > 0 ? x0 : x1 - 0.74;
  const end = doorSign > 0 ? x0 + 0.74 : x1;
  box(out, 'granite', back, end, z0, z1, y, y + h, gray);
  box(out, 'granite', x0, x1, z0, z - half, y, y + h, gray);
  box(out, 'granite', x0, x1, z + half, z1, y, y + h, gray);
  box(out, 'granite', x0, x1, z - half, z + half, top, y + h, gray);
  stoneDoor(out, line(threshold, z, 0, -doorSign), half, y, top, detail);
  if (detail === 0) return;
  const faces = [
    [line(x, z0, -1, 0), 0, w],
    [line(x, z1, 1, 0), 0, w],
    [line(x0, z, 0, 1), doorSign === -1, d],
    [line(x1, z, 0, -1), doorSign === 1, d],
  ];
  for (const [i, [wall, opening, radius]] of faces.entries()) {
    const n = detail === 1 ? 3 : 5;
    const stride = (radius * 2 - 0.4) / n;
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * stride;
      if (opening && Math.abs(u) < half + 0.46) continue;
      panel(out, wall, u, y + 0.4, y + h - 0.43, stride * 0.76, detail, i * 31 + j);
    }
  }
}

function corniceRelief(out, x, z, y, w, d, height, detail, seed) {
  const facades = [
    [line(x, z - d, -1, 0), w],
    [line(x, z + d, 1, 0), w],
    [line(x - w, z, 0, 1), d],
    [line(x + w, z, 0, -1), d],
  ];
  for (const [i, [F, span]] of facades.entries()) {
    const n = span < 1.53 ? 3 : span < 3.35 ? 5 : 7;
    const stride = (span * 1.8) / n;
    for (let j = 0; j < n; j++) {
      if (detail === 1 && (j % 2 || i > 1)) continue;
      const u = (j - (n - 1) / 2) * stride;
      const b = y + height * (0.09 + 0.06 * weather(seed + j * 4));
      const h = height * (0.6 + 0.13 * weather(seed + j * 7));
      const w = stride * (j % 2 === 0 ? 0.44 : 0.26);
      const c = tint(buff, 0.82 + 0.28 * weather(seed + j + i));
      const face = (a, b) => F.P(a, b, 0.12);
      if (detail > 1 && j % 2 === 0) {
        quad4(
          out,
          'carving',
          face(u - w * 0.81, b),
          face(u + w * 0.81, b),
          face(u + w * 0.66, b + h * 0.66),
          face(u - w * 0.66, b + h * 0.66),
          c,
        );
        tri(
          out,
          'carving',
          face(u - w * 0.66, b + h * 0.66),
          face(u + w * 0.66, b + h * 0.66),
          face(u, b + h),
          c,
        );
        fbox(
          out,
          'stone',
          F,
          u - w * 0.33,
          u + w * 0.33,
          b + 0.035,
          b + h * 0.56,
          0.114,
          0.218,
          tint(c, 0.85),
        );
      } else {
        fbox(out, 'carving', F, u - w * 0.64, u + w * 0.64, b, b + h, 0.011, 0.11, c);
      }
      if (detail === 3) {
        fbox(
          out,
          'stone',
          F,
          u - w * 0.46,
          u + w * 0.46,
          y - 0.07,
          y + 0.08,
          0.02,
          0.14,
          tint(c, 0.88),
        );
      }
    }
  }
}

function vimana(out, { x, z, scale, side, tiers }, detail) {
  const s = scale,
    y = courtY(x, z) + 0.7;
  const width = 4.7 * s,
    depth = 4.23 * s;
  plinth(out, x, z, y, width + 0.77, depth + 0.77, detail);
  shaft(out, x, z, y, width - 0.41, depth - 0.11, 3.83 * s, side, detail);
  const p = y + 3.65 * s;
  const e = p + 1.01 * s;
  course(
    out,
    'roof',
    x,
    z,
    detail === 0
      ? [
          [p, width - 0.17, depth],
          [p + 0.26 * s, width + 0.13, depth + 0.3],
          [e, width - 0.45, depth - 0.2],
        ]
      : [
          [p, width - 0.25, depth],
          [p + 0.24 * s, width + 0.22, depth + 0.36],
          [p + 0.4 * s, width + 0.22, depth + 0.36],
          [p + 0.56 * s, width + 0.1, depth + 0.23],
          [p + 0.72 * s, width - 0.12, depth + 0.11],
          [e, width - 0.5, depth - 0.22],
        ],
    tint(buff, 0.96),
  );
  let h = e;
  let w = width - 0.54 * s,
    d = depth - 0.21 * s;
  for (let i = 0; i < tiers.length; i++) {
    const rise = tiers[i] * s;
    const nextW = w - Math.max(0.43 * s, w * 0.2),
      nextD = d - Math.max(0.4 * s, d * 0.2);
    const shelf = (0.14 + 0.036 * (tiers.length - i)) * s;
    if (detail === 0) {
      course(
        out,
        'roof',
        x,
        z,
        [
          [h, w, d],
          [h + rise * 0.71, w + shelf, d + shelf],
          [h + rise, nextW, nextD],
        ],
        tint(buff, 0.81 + weather(i + 38) * 0.27),
      );
    } else {
      course(
        out,
        'granite',
        x,
        z,
        [
          [h, w, d],
          [h + rise * 0.62, w, d],
        ],
        tint(gray, 0.98 + 0.12 * weather(i + 46)),
      );
      course(
        out,
        'roof',
        x,
        z,
        [
          [h + rise * 0.58, w, d],
          [h + rise * 0.69, w + shelf * 0.73, d + shelf * 0.73],
          [h + rise * 0.76, w + shelf, d + shelf],
          [h + rise * 0.86, w + shelf, d + shelf],
          [h + rise, nextW, nextD],
        ],
        tint(buff, 0.92 + 0.16 * weather(i + 55)),
      );
      corniceRelief(out, x, z, h + 0.046, w, d, rise * 0.52, detail, i + 22);
      if (detail > 1) {
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            const a = x + sx * w * 0.92,
              b = z + sz * d * 0.87,
              base = h + rise * 0.83;
            const r = s * (0.22 + 0.055 * (tiers.length - i));
            rounded(
              out,
              'carving',
              a,
              b,
              [
                [base, r, r],
                [base + r * 0.58, r, r],
                [base + r * 1.54, r * 0.54, r * 0.55],
                [base + r * 2.12, r * 0.15, r * 0.14],
              ],
              detail === 3 ? 8 : 4,
              tint(buff, 0.85 + 0.22 * weather(i)),
            );
          }
      }
    }
    h += rise;
    w = nextW;
    d = nextD;
  }
  const collar = h + 0.84 * s,
    dome = collar + 2.19 * s;
  const r = 1.63 * s;
  rounded(
    out,
    'granite',
    x,
    z,
    [
      [h, r * 0.58, r * 0.58],
      [collar, r * 0.56, r * 0.56],
    ],
    detail > 1 ? 12 : 8,
    gray,
  );
  rounded(
    out,
    'roof',
    x,
    z,
    detail === 0
      ? [
          [collar, r, r],
          [dome - 0.67 * s, r * 0.92, r * 0.92],
          [dome, r * 0.38, r * 0.38],
        ]
      : [
          [collar, r * 0.91, r * 0.91],
          [collar + 0.2 * s, r, r],
          [collar + 0.55 * s, r, r],
          [dome - 0.87 * s, r * 0.93, r * 0.93],
          [dome - 0.39 * s, r * 0.72, r * 0.72],
          [dome, r * 0.42, r * 0.42],
        ],
    detail === 3 ? 16 : 8,
    tint(buff, 1.03),
    true,
    true,
  );
  rounded(
    out,
    'dark',
    x,
    z,
    detail === 0
      ? [
          [dome, 0.21 * s, 0.21 * s],
          [dome + 0.6 * s, 0.46 * s, 0.46 * s],
          [dome + 1.89 * s, 0, 0],
        ]
      : [
          [dome, 0.26 * s, 0.26 * s],
          [dome + 0.23 * s, 0.31 * s, 0.31 * s],
          [dome + 0.55 * s, 0.48 * s, 0.48 * s],
          [dome + 0.91 * s, 0.45 * s, 0.45 * s],
          [dome + 1.1 * s, 0.26 * s, 0.26 * s],
          [dome + 1.27 * s, 0.22 * s, 0.22 * s],
          [dome + 1.48 * s, 0.11 * s, 0.11 * s],
          [dome + 1.94 * s, 0, 0],
        ],
    detail === 3 ? 12 : detail === 0 ? 5 : 8,
    tint(dark, 1.14),
    false,
  );
}

function porches(out, detail) {
  const floor = courtY(31.42, axis) - 0.035,
    connector = courtY(15.52, axis);
  plinth(out, 15.52, axis, connector + 0.64, 5.52, 4.84, detail);
  box(
    out,
    'granite',
    9.7,
    19.95,
    axis - 4.47,
    axis + 4.39,
    connector + 0.63,
    connector + 4.28,
    tint(gray, 0.99),
  );
  plinth(out, 31.42, axis, floor + 0.62, 3.37, 3.45, detail);
  // Stone porch reveals the east-facing entry under the solid lintel.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [axis - 2.83, axis - 1.25] : [axis + 1.25, axis + 2.83];
    box(out, 'granite', 28.45, 34.06, a, b, floor + 0.62, floor + 4.19, gray);
  }
  box(out, 'granite', 28.45, 34.06, axis - 1.25, axis + 1.25, floor + 3.13, floor + 4.19, gray);
  stoneDoor(out, line(34.06, axis, 0, -1), 1.25, floor + 0.62, floor + 3.13, detail);
  for (const [x, w, d, base] of [
    [15.0, 5.23, 4.55, connector],
    [31.66, 2.63, 3.06, floor],
  ]) {
    const y = base + 4.15;
    course(
      out,
      'roof',
      x,
      axis,
      detail === 0
        ? [
            [y, w, d],
            [y + 0.83, w - 0.2, d - 0.2],
          ]
        : [
            [y, w, d],
            [y + 0.19, w + 0.19, d + 0.2],
            [y + 0.41, w + 0.16, d + 0.19],
            [y + 0.68, w, d],
            [y + 0.96, w - 0.32, d - 0.33],
          ],
      tint(buff, 0.91),
      0,
      true,
    );
    if (detail < 2) continue;
    for (const sign of [-1, 1]) {
      const F = line(x, axis + sign * (d - 0.09), sign, 0);
      for (let u = -w + 0.45; u < w - 0.31; u += detail === 3 ? 0.96 : 1.4) {
        const v = sign * (u + x);
        panel(out, F, u, base + 1.0, base + 3.86, 0.76, detail, Math.abs(Math.round(v * 7)));
        rounded(
          out,
          'carving',
          x + sign * u,
          axis + sign * (d - 0.15),
          [
            [y + 0.47, 0.36, 0.31],
            [y + 0.82, 0.36, 0.3],
            [y + 1.1, 0.17, 0.16],
          ],
          detail === 3 ? 7 : 5,
          tint(buff, 0.91 + 0.16 * weather(Math.abs(Math.round(v * 4)))),
        );
      }
    }
  }
  if (detail < 1) return;
  for (let j = 0; j < 4; j++) {
    const a = axis + (0.96 * j) / 4,
      b = floor + 0.09 + 0.125 * j;
    box(
      out,
      'foundation',
      34.52 + 0.41 * (3 - j),
      35.1 + 0.41 * (3 - j),
      axis - 1.5 - 0.034 * j,
      a + 1.48 - 0.24 * j,
      floor - 0.05,
      b + 0.145,
      tint(rubble, 0.96 + 0.16 * weather(j)),
    );
  }
  const west = courtY(7.05, axis);
  for (let j = 0; j < 4; j++) {
    const u = 1.35 + j * 0.43,
      y = west + j * 0.165;
    box(
      out,
      'foundation',
      u,
      u + 0.45,
      axis - 1.06,
      axis + 1.06,
      courtY(u, axis) - 0.07,
      y + 0.166,
      tint(rubble, 0.94 + 0.16 * weather(j + 9)),
    );
  }
}

function bull(out, x, z, y, facing, size, detail, i) {
  const s = size,
    c = tint(buff, 0.86 + 0.28 * weather(i * 11));
  const u = x + 0.14 * (weather(i + 12) - 0.5);
  const v = z + 0.12 * (weather(i + 33) - 0.5);
  if (detail === 0) return;
  const sides = detail === 3 ? 10 : detail === 2 ? 6 : 4;
  rounded(
    out,
    'carving',
    u,
    v,
    detail === 1
      ? [
          [y, 0.59 * s, 0.76 * s],
          [y + 0.46 * s, 0.54 * s, 0.69 * s],
          [y + 0.91 * s, 0.31 * s, 0.38 * s, 0, 0.21 * s * facing],
        ]
      : [
          [y, 0.56 * s, 0.75 * s],
          [y + 0.35 * s, 0.57 * s, 0.77 * s],
          [y + 0.63 * s, 0.48 * s, 0.69 * s],
          [y + 0.87 * s, 0.31 * s, 0.46 * s, -0.065 * s, 0.17 * s * facing],
          [y + 1.01 * s, 0.14 * s, 0.24 * s, -0.1 * s, 0.27 * s * facing],
        ],
    sides,
    c,
  );
  rounded(
    out,
    'stone',
    u,
    v + 0.48 * s * facing,
    [
      [y + 0.54 * s, 0.29 * s, 0.43 * s],
      [y + 0.82 * s, 0.37 * s, 0.41 * s],
      [y + 1.13 * s, 0.29 * s, 0.27 * s, -0.02 * s, -0.05 * s * facing],
      [y + 1.26 * s, 0.2 * s, 0.19 * s, -0.04 * s, -0.1 * s * facing],
    ],
    sides,
    tint(c, 1.04),
  );
  if (detail < 2) return;
  for (const sign of [-1, 1]) {
    const a = u + sign * 0.27 * s,
      b = v + 0.56 * s * facing;
    rounded(
      out,
      'stone',
      a,
      b,
      [
        [y + 0.14 * s, 0.23 * s, 0.37 * s],
        [y + 0.29 * s, 0.23 * s, 0.36 * s],
        [y + 0.42 * s, 0.12 * s, 0.23 * s],
      ],
      sides,
      tint(c, 0.9),
    );
    if (detail < 3) continue;
    rounded(
      out,
      'carving',
      u + sign * 0.155 * s,
      v + 0.35 * s * facing,
      [
        [y + 1.1 * s, 0.107 * s, 0.13 * s],
        [y + 1.35 * s, 0.069 * s, 0.069 * s, sign * 0.073 * s, -0.1 * s * facing],
        [y + 1.43 * s, 0, 0, sign * 0.137 * s, -0.12 * s * facing],
      ],
      6,
      tint(c, 0.86),
      false,
    );
  }
}

function enclosure(out, detail) {
  const runs = [
    [
      [13.37, -19.15],
      [37.38, -18.93],
    ],
    [
      [37.38, -18.93],
      [37.85, -16.97],
    ],
    [
      [37.85, -16.97],
      [43.31, -16.73],
    ],
    [
      [43.31, -16.73],
      [43.5, axis - 2.05],
    ],
    [
      [13.16, -2.16],
      [37.35, -2.16],
    ],
    [
      [37.35, -2.16],
      [37.89, -4.08],
    ],
    [
      [37.89, -4.08],
      [41.81, -4.18],
    ],
    [
      [41.81, -4.18],
      [43.09, axis + 2.02],
    ],
  ];
  for (const [i, [a, b]] of runs.entries()) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const direction = b.map((v, j) => (v - a[j]) / length);
    const plane = line(...a, ...direction);
    const F = {
      P: (u, y, d) => plane.P(u, y + courtY(a[0] + u * direction[0], a[1] + u * direction[1]), d),
    };
    const y = 0.74 + 0.16 * weather(i + 1);
    fbox(out, 'foundation', F, 0, length, -0.09, y, -0.88, 0.88, rubble);
    if (detail === 0) continue;
    fbox(out, 'stone', F, 0, length, y - 0.19, y + 0.04, -0.93, 0.93, tint(buff, 0.87));
    if (detail > 1) {
      for (let j = 0.62; j < length - 0.4; j += 1.07) {
        const k = Math.round((i + j) * 12);
        const shift = 0.2 * weather(k);
        fbox(
          out,
          'carving',
          F,
          j - 0.71 + shift,
          j + 0.28 + shift,
          0.11,
          0.39 + shift,
          i > 3 ? 0.82 : -0.928,
          i > 3 ? 0.942 : -0.82,
          tint(rubble, 0.83 + 0.32 * weather(k + 4)),
        );
      }
    }
    if (length < 3.2) continue;
    const count = Math.floor(length / (detail === 1 ? 3.05 : 2.07));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.49) / count;
      const u = mix(a[0], b[0], t),
        z = mix(a[1], b[1], t);
      bull(
        out,
        u,
        z,
        courtY(u, z) + y + 0.025,
        i > 3 ? -1 : 1,
        0.67 + 0.19 * weather(i * 23 + j),
        detail,
        i * 19 + j,
      );
    }
  }
}

function build(out, detail) {
  court(out, detail);
  porches(out, detail);
  vimana(
    out,
    { x: 7.05, z: axis - 0.02, scale: 0.692, side: -1, tiers: [1.92, 1.69, 1.37, 1.14] },
    detail,
  );
  vimana(
    out,
    { x: 24.53, z: axis, scale: 1.02, side: 1, tiers: [2.02, 1.91, 1.62, 1.35, 1.1] },
    detail,
  );
  enclosure(out, detail);
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
