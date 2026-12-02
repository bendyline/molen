import {
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../stupa-plan.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.34 },
  banner: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.96 },
};

const white = [0.972, 0.963, 0.928],
  trim = [0.933, 0.918, 0.874],
  chalk = [0.818, 0.81, 0.778],
  shade = [0.663, 0.655, 0.62];
const stone = [0.4, 0.337, 0.275],
  weather = [0.492, 0.428, 0.345],
  gold = [0.758, 0.502, 0.125],
  red = [0.594, 0.084, 0.036],
  saffron = [0.905, 0.511, 0.095];
const floor = plan.floor,
  radius = plan.radius,
  fullHeight = plan.height;
const direction = (plan.eastBearing * Math.PI) / 180,
  tau = Math.PI * 2;
const h = (y) => floor + y;
const lerp = (a, b, t) => a + (b - a) * t;
const shadeBy = (color, factor) => color.map((v) => v * factor);
const profile = (height, radial) => [h(height), radial, radial];
const point = (bearing, r, y) => [Math.sin(bearing) * r, h(y), -Math.cos(bearing) * r];
const frame = (bearing, d = 0) => {
  const [x, , z] = point(bearing, d, 0);
  return facade([x, z], [-Math.cos(bearing), -Math.sin(bearing)]);
};
const band = (out, material, rows, n, color, cap = true) =>
  lathe(
    out,
    material,
    [0, 0],
    rows.map(([y, r]) => profile(y, r)),
    n,
    color,
    { capTop: cap },
  );
const box = (out, material, F, u, v, y, z, d, e, c) =>
  fbox(out, material, F, u, v, h(y), h(z), d, e, c, { bottom: false });

function pedestal(out, detail) {
  const n = [12, 18, 36, 72][detail];
  const footing = plan.footingGrade;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n,
      a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const p = point(a, radius - 0.03, Math.min(-0.15, footing[(i * 72) / n] - floor - 0.26));
    const q = point(b, radius - 0.03, Math.min(-0.15, footing[(next * 72) / n] - floor - 0.26));
    quad4(out, 'ashlar', q, p, point(a, radius - 0.16, 0.27), point(b, radius - 0.16, 0.27), stone);
  }
  const v =
    detail === 0
      ? [
          [0.22, radius - 0.16],
          [0.6, radius - 0.04],
          [3.1, radius - 0.04],
          [7.52, radius - 0.92],
          [7.96, radius - 0.89],
        ]
      : detail === 1
        ? [
            [0.22, radius - 0.16],
            [0.36, radius],
            [0.72, radius],
            [2.43, radius - 0.16],
            [2.75, radius - 0.07],
            [3.55, radius - 0.69],
            [4.89, radius - 0.59],
            [5.38, radius - 0.95],
            [7.52, radius - 0.92],
            [7.96, radius - 0.89],
          ]
        : [
            [0.22, radius - 0.16],
            [0.36, radius],
            [0.72, radius],
            [0.76, radius - 0.2],
            [2.26, radius - 0.2],
            [2.43, radius - 0.06],
            [2.75, radius - 0.06],
            [2.79, radius - 0.39],
            [3.26, radius - 0.39],
            [3.55, radius - 0.72],
            [4.65, radius - 0.72],
            [4.68, radius - 0.59],
            [4.89, radius - 0.59],
            [5.38, radius - 0.95],
            [6.75, radius - 0.95],
            [7.52, radius - 0.92],
            [7.96, radius - 0.89],
          ];
  band(out, 'ashlar', v, n, weather, false);
  const clothRadius = radius - 0.85;
  band(
    out,
    'banner',
    [
      [7.83, clothRadius],
      [8.5, clothRadius - 0.055],
    ],
    n,
    red,
    false,
  );
  if (detail > 0) {
    const bands = [
      [7.95, 8.0, saffron],
      [8.08, 8.13, saffron],
      [8.29, 8.48, saffron],
      [8.51, 8.82, red],
    ];
    for (const [a, b, color] of bands)
      band(
        out,
        'banner',
        [
          [a, clothRadius + 0.028],
          [b, clothRadius - 0.016],
        ],
        n,
        color,
        false,
      );
  }
  if (detail === 3) {
    const count = 230;
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        r = clothRadius + 0.039;
      tri(
        out,
        'banner',
        point(a - 0.006, r, 8.6),
        point(a + 0.005, r, 8.6),
        point(a, r, 8.76),
        saffron,
      );
    }
  }
}

const domeFoot = 8.72,
  domeTop = 60.4;
function domeRadius(y) {
  const t = (y - domeFoot) / (domeTop - domeFoot);
  return (radius - 1.04) * Math.sqrt(1 - t * 0.929 * (t * 0.929));
}

function dome(out, detail) {
  const n = [18, 24, 52, 108][detail];
  const steps = [6, 12, 27, 46][detail];
  const points = [
    ...Array.from({ length: steps + 1 }, (_, i) => lerp(domeFoot, domeTop, i / steps)),
  ];
  band(out, 'plaster', [[8.36, radius - 1.03], ...points.map((y) => [y, domeRadius(y)])], n, white);
  if (detail < 2) return;
  // Surface anchors form the visible narrow maintenance tracks on the dome.
  for (const offset of [-1, 1]) {
    const a = direction + offset * 0.036,
      F = frame(a);
    const count = detail === 2 ? 7 : 20;
    for (let i = 0; i < count; i++) {
      const y = lerp(14, 59, (i + 0.4) / count),
        r = domeRadius(y) + 0.036;
      box(out, 'carving', F, -0.13, 0.13, y, y + 0.205, r - 0.05, r + 0.075, shadeBy(shade, 0.8));
    }
  }
}

function squareCourses(out, material, rows, tint) {
  for (let side = 0; side < 4; side++) {
    const F = frame(direction + (side * tau) / 4);
    for (let i = 0; i < rows.length - 1; i++) {
      const [y, r] = rows[i],
        [z, s] = rows[i + 1];
      quad4(
        out,
        material,
        F.P(-r, h(y), r),
        F.P(r, h(y), r),
        F.P(s, h(z), s),
        F.P(-s, h(z), s),
        tint,
      );
    }
  }
}

function medallion(out, F, y, d, detail) {
  const n = detail > 2 ? 24 : 12,
    r = 1.18;
  const ring = Array.from({ length: n }, (_, i) =>
    F.P(r * Math.cos((i * tau) / n), h(y + r * Math.sin((i * tau) / n)), d),
  );
  fan(out, 'carving', ring, chalk);
  const depth = detail > 2 ? 0.115 : 0.045;
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const pos = (c, s) => F.P(s * Math.cos(c), h(y + s * Math.sin(c)), d + depth);
    quad4(
      out,
      'gold',
      pos(a, r * 0.84),
      pos(a, r * 0.55),
      pos(b, r * 0.55),
      pos(b, r * 0.84),
      shadeBy(gold, 0.76),
    );
  }
  if (detail === 3) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * tau) / 8;
      tri(
        out,
        'plaster',
        F.P(0, h(y), d + 0.131),
        F.P(0.71 * Math.cos(angle - 0.12), h(y + 0.71 * Math.sin(angle - 0.12)), d + 0.133),
        F.P(0.72 * Math.cos(angle + 0.12), h(y + 0.72 * Math.sin(angle + 0.12)), d + 0.133),
        trim,
      );
    }
  }
}

function harmika(out, detail) {
  const n = detail < 2 ? 12 : 28;
  squareCourses(
    out,
    'plaster',
    [
      [59.65, 12.32],
      [60.14, 12.32],
      [60.47, 11.75],
      [61.18, 11.75],
      [61.55, 11.32],
      [72.86, 11.32],
      [73.29, 11.63],
      [73.91, 12.08],
      [74.55, 12.08],
    ],
    trim,
  );
  const corners = Array.from({ length: 4 }, (_, i) =>
    frame(direction + (i * tau) / 4).P(12.08, h(74.55), 12.08),
  );
  fan(out, 'plaster', corners.toReversed(), white);
  if (detail > 0) {
    const bays = 7;
    for (let side = 0; side < 4; side++) {
      const F = frame(direction + (side * tau) / 4, 11.322);
      for (let j = 0; j <= bays; j++) {
        const u = lerp(-10.89, 10.89, j / bays),
          w = j === 0 || j === bays ? 0.32 : 0.174;
        box(out, 'plaster', F, u - w, u + w, 61.6, 73.05, 0, 0.26, white);
        if (j === bays || detail === 1) continue;
        for (let i = 0; i < (detail === 2 ? 5 : 11); i++) {
          const y = 62.17 + i * (detail === 2 ? 2.11 : 0.91);
          box(out, 'plaster', F, u + 0.18, u + 2.93, y, y + 0.095, 0, 0.103, shadeBy(trim, 0.94));
        }
      }
      if (detail === 1)
        for (const y of [62.1, 65.85, 69.6])
          box(out, 'plaster', F, -10.8, 10.8, y, y + 0.095, 0, 0.083, trim);
      if (detail > 1) medallion(out, F, 67.4, 0.039, detail);
    }
  }
  band(
    out,
    'plaster',
    [
      [74.45, 7.73],
      [74.74, 7.73],
      [75.12, 7.38],
      [78.81, 7.38],
      [79.1, 7.67],
      [79.52, 7.67],
    ],
    n,
    trim,
    false,
  );
  if (detail > 1) {
    const count = detail === 2 ? 6 : 14;
    for (let i = 0; i < count; i++) {
      const F = frame(direction + (i * tau) / count, 7.39);
      opening(out, F, 0, h(75.63), 1.0, 2.58, {
        head: 'round',
        glassSlot: 'carving',
        frameSlot: 'plaster',
        glass: shade,
        frame: white,
        frameWidth: 0.14,
        frameDepth: 0.072,
        sill: false,
        d: 0.025,
      });
      box(out, 'gold', F, -0.137, 0.13, 75.91, 77.35, 0.028, 0.11, shadeBy(gold, 0.91));
      box(out, 'gold', F, -0.105, 0.11, 77.38, 77.65, 0.03, 0.12, gold);
    }
  }
}

const taper = (t) => lerp(7.34, 2.48, t) - 0.28 * Math.sin(t * Math.PI);
function spire(out, detail) {
  const n = [10, 12, 24, 64][detail];
  const rows = [3, 6, 16, 57][detail],
    y0 = 79.34,
    y1 = 98.11;
  const sections = [[79.18, 7.51]];
  for (let i = 0; i < rows; i++) {
    const t = i / rows,
      v = (i + 1) / rows,
      r = taper(t);
    const a = lerp(y0, y1, t),
      b = lerp(y0, y1, v);
    if (detail > 0) sections.push([a, r + 0.055], [a + 0.084, r + 0.053]);
    sections.push([b, taper(v)]);
  }
  band(out, 'plaster', sections, n, white, false);
  const collar = [
    [98.08, 2.44],
    [98.23, 2.77],
    [98.46, 2.77],
    [98.62, 1.71],
    [98.71, 1.67],
  ];
  band(out, 'plaster', collar, n, trim);
  const crown = [
    [98.67, 1.02],
    [98.82, 1.28],
    [99.02, 1.28],
    [99.19, 0.92],
    [99.44, 0.7],
    [99.64, 1.04],
    [99.94, 1.06],
    [100.34, 0.84],
    [100.59, 0.55],
    [100.8, 0.67],
    [101.05, 0.63],
    [101.26, 0.38],
    [101.55, 0.37],
    [101.83, 0.27],
    [102.11, 0.26],
    [102.45, 0.16],
    [102.68, 0.25],
    [fullHeight, 0],
  ];
  band(
    out,
    'gold',
    detail < 2
      ? [
          [98.67, 1.04],
          [99.51, 0.76],
          [100.2, 1.03],
          [101.3, 0.36],
          [fullHeight, 0],
        ]
      : crown,
    n,
    gold,
  );
}

function miniature(out, F, u, d, y, r, n, c) {
  const [x, , z] = F.P(u, 0, d);
  lathe(
    out,
    'plaster',
    [x, z],
    [
      [y, r],
      [y + 0.2, r],
      [y + 0.48, r * 0.71],
      [y + 0.73, r * 0.51],
      [y + 1.02, r * 0.25],
      [y + 1.32, 0],
    ].map(([a, b]) => profile(a, b)),
    n,
    c,
  );
}

function vahalkada(out, detail, bearing, index) {
  const east = index === 0;
  const d = east ? plan.eastDepth[1] - 0.15 : radius + 0.57;
  const F = frame(bearing, d);
  const middle = east ? (plan.eastWidth[0] + plan.eastWidth[1]) * 0.5 : 0;
  const half = east ? (plan.eastWidth[1] - plan.eastWidth[0]) * 0.5 : 6.35;
  const B = (slot, u, v, y, z, a, b, color) =>
    box(out, slot, F, middle + u, middle + v, y, z, a, b, color);
  B('ashlar', -half, half, plan.frontages[index].bottom, 4.94, -4.02, 0, weather);
  if (detail === 0) {
    B('plaster', -half + 0.22, half - 0.23, 4.94, 10.68, -3.31, -0.16, trim);
    B('plaster', -3.12, 3.12, 4.91, 14.62, -2.95, 0.025, white);
    B('plaster', -2.18, 2.18, 14.62, 15.84, -2.9, 0.06, trim);
    return;
  }
  if (detail === 1) {
    B('plaster', -half + 0.22, half - 0.23, 4.94, 10.34, -3.31, -0.16, trim);
    B('plaster', -3.12, 3.12, 4.91, 14.62, -2.95, 0.025, white);
    B('plaster', -3.41, 3.41, 12.5, 12.8, -2.95, 0.044, trim);
    B('plaster', -2.18, 2.18, 14.6, 15.84, -2.9, 0.06, trim);
    B('ashlar', -half, half, 2.44, 2.65, -3.96, 0.072, stone);
    B('ashlar', -half, half, 4.55, 4.76, -3.96, 0.072, stone);
    B('carving', -1.14, 1.14, 7.07, 10.53, 0.026, 0.06, shade);
    for (const u of [-4.7, 4.7]) {
      B('plaster', u - 1.65, u + 1.65, 10.29, 10.63, -2.49, 0.06, white);
      B('plaster', u - 1.02, u + 1.03, 10.63, 11.0, -2.36, 0.058, trim);
      B('carving', u - 0.54, u + 0.54, 6.19, 8.32, -0.159, -0.132, shade);
    }
    return;
  }
  const rustBands = [0.43, 1.33, 2.24, 3.16, 4.04, 4.94];
  for (const y of rustBands)
    B('ashlar', -half - 0.13, half + 0.13, y, y + 0.226, -4.18, 0.078, shadeBy(stone, 0.96));
  B('plaster', -half + 0.22, half - 0.23, 4.94, 10.1, -3.31, -0.16, trim);
  B('plaster', -3.12, 3.12, 4.91, 14.62, -2.95, 0.025, white);
  const peaks = [
    { u: -4.71, y: 9.67, span: 1.6 },
    { u: 0, y: 14.6, span: 3.46 },
    { u: 4.7, y: 9.67, span: 1.6 },
  ];
  for (const { u, y, span } of peaks) {
    B('plaster', u - span * 0.49, u + span * 0.49, y - 0.15, y + 1.31, -2.34, 0.08, white);
    const layers = [
      [-0.24, 0.05, span],
      [0.08, 0.32, span * 0.93],
      [0.35, 0.61, span * 0.83],
      [0.68, 0.95, span * 0.75],
      [0.98, 1.28, span * 0.62],
    ];
    for (const [a, b, w] of layers) B('plaster', u - w, u + w, y + a, y + b, -2.4, 0.13, trim);
    if (detail > 0)
      miniature(out, F, middle + u, -1.27, y + 1.28, span * 0.27, detail > 1 ? 10 : 5, white);
  }
  for (const u of [-4.73, 0, 4.72]) {
    const isCenter = u === 0,
      y = isCenter ? 7.07 : 6.2,
      depth = isCenter ? 0.058 : 0.069;
    const S = frame(bearing, d + depth);
    opening(out, S, middle + u, h(y), isCenter ? 2.41 : 1.1, isCenter ? 3.75 : 2.53, {
      head: 'round',
      glassSlot: 'carving',
      frameSlot: 'plaster',
      glass: shadeBy(shade, 0.75),
      frame: white,
      frameWidth: isCenter ? 0.24 : 0.16,
      frameDepth: 0.18,
      sill: true,
      d: 0.052,
    });
    const columns = isCenter ? [-2.06, 2.06] : [-0.82, 0.82];
    for (const offset of columns) {
      const x = u + offset;
      B(
        'plaster',
        x - 0.248,
        x + 0.248,
        y - 0.34,
        y + (isCenter ? 3.78 : 2.7),
        0.039,
        0.134,
        white,
      );
      B('plaster', x - 0.341, x + 0.341, y - 0.46, y - 0.22, 0.038, 0.223, trim);
      B(
        'plaster',
        x - 0.34,
        x + 0.34,
        y + (isCenter ? 3.68 : 2.54),
        y + (isCenter ? 3.91 : 2.72),
        0.04,
        0.21,
        trim,
      );
    }
    if (detail > 1) {
      B('plaster', u - 0.22, u + 0.22, y + 0.15, y + (isCenter ? 1.78 : 1.03), 0.12, 0.19, white);
      miniature(out, F, middle + u, 0.121, y + (isCenter ? 1.71 : 0.98), 0.151, 8, white);
    }
  }
  if (detail === 3) {
    for (const u of [-6, -3.32, 3.29, 6])
      miniature(out, F, middle + u, -0.85, 10.04, 0.36, 10, trim);
    for (let j = 0; j < 15; j++) {
      const u = lerp(-half + 0.36, half - 0.36, (j + 0.4) / 15);
      B('carving', u - 0.064, u + 0.064, 0.18, 4.59, 0.05, 0.077, shadeBy(stone, 0.88));
    }
  }
}

function build(out, detail) {
  pedestal(out, detail);
  dome(out, detail);
  harmika(out, detail);
  spire(out, detail);
  for (let i = 0; i < 4; i++) vahalkada(out, detail, direction + (i * tau) / 4, i);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
