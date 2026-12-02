import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shrine-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  carving: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
  statue: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
};

const gray = [0.45, 0.406, 0.339],
  pale = [0.59, 0.521, 0.408],
  dark = [0.255, 0.231, 0.189],
  stone = [0.48, 0.447, 0.383];
const clay = [0.448, 0.263, 0.178],
  ruin = [0.327, 0.238, 0.178],
  spall = [0.651, 0.611, 0.521],
  soil = [0.442, 0.373, 0.263];
const {
  radius,
  upperRadius,
  lowerRise,
  upperRise,
  stupaRadius,
  floor,
  footingRadius,
  footingGrade,
  approachGrade,
} = plan;
const lower = floor + lowerRise,
  upper = lower + upperRise;
const tau = 2 * Math.PI,
  north = (plan.approachBearing * Math.PI) / 180;
const distance = (a, b, t) => a + (b - a) * t;
const tint = (color, value) => color.map((channel) => channel * value);
const factor = (i) => ((i * 29 + 73 * (i % 17) + 137) % 131) / 130;
const pt = (a, r, y) => [r * Math.sin(a), y, -r * Math.cos(a)];
const radial = (a) => facade([0, 0], [-Math.cos(a), -Math.sin(a)]);
const center = (a, r) => {
  const [x, , z] = pt(a, r, 0);
  return [x, z];
};
const polar = (out, slot, layers, n, color, capTop = true) =>
  lathe(
    out,
    slot,
    [0, 0],
    layers.map(([y, r]) => [y, r, r]),
    n,
    color,
    { capTop },
  );
const box = (out, slot, F, u, v, y, h, d, e, color) =>
  fbox(out, slot, F, u, v, y, h, d, e, color, { bottom: false });

function terrace(out, detail) {
  const n = [12, 24, 36, 72][detail];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      k = (i * footingGrade.length) / n,
      l = (j * footingGrade.length) / n;
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const p = pt(a, footingRadius, Math.min(floor - 0.12, footingGrade[k] - 0.2));
    const q = pt(b, footingRadius, Math.min(floor - 0.12, footingGrade[l] - 0.2));
    quad4(
      out,
      'earth',
      q,
      p,
      pt(a, radius - 0.06, floor + 0.014),
      pt(b, radius - 0.06, floor + 0.014),
      tint(soil, 0.87 + 0.2 * factor(i)),
    );
  }
  const lowerRings =
    detail === 0
      ? [
          [floor, radius],
          [lower - 0.13, radius],
          [lower, radius - 0.16],
        ]
      : detail === 1
        ? [
            [floor, radius - 0.1],
            [floor + 0.2, radius - 0.21],
            [lower - 0.29, radius - 0.21],
            [lower - 0.13, radius],
            [lower, radius - 0.1],
          ]
        : [
            [floor, radius - 0.08],
            [floor + 0.18, radius - 0.03],
            [floor + 0.2, radius - 0.19],
            [floor + 0.34, radius - 0.19],
            [floor + 0.37, radius - 0.31],
            [lower - 0.32, radius - 0.31],
            [lower - 0.29, radius - 0.13],
            [lower - 0.15, radius - 0.13],
            [lower - 0.14, radius],
            [lower, radius - 0.095],
          ];
  polar(out, 'stone', lowerRings, n, gray);
  const stairRings =
    detail === 0
      ? [
          [lower, upperRadius],
          [upper, upperRadius],
        ]
      : detail === 1
        ? [
            [lower, upperRadius + 0.17],
            [lower + 0.21, upperRadius + 0.02],
            [lower + 0.66, upperRadius + 0.09],
            [upper - 0.28, upperRadius - 0.08],
            [upper, upperRadius - 0.03],
          ]
        : [
            [lower, upperRadius + 0.17],
            [lower + 0.18, upperRadius + 0.17],
            [lower + 0.21, upperRadius - 0.09],
            [lower + 0.5, upperRadius - 0.09],
            [lower + 0.52, upperRadius + 0.11],
            [lower + 0.65, upperRadius + 0.11],
            [lower + 0.7, upperRadius - 0.04],
            [upper - 0.28, upperRadius - 0.04],
            [upper - 0.24, upperRadius + 0.075],
            [upper - 0.1, upperRadius + 0.075],
            [upper, upperRadius - 0.03],
          ];
  polar(out, 'carving', stairRings, n, pale);
  if (detail < 2) return;

  // Paving bands carry real separate flagstone faces on both accessible rings.
  for (const [y, inside, outside, rows] of [
    [lower, upperRadius + 0.2, radius - 0.16, 4],
    [upper, stupaRadius + 0.17, upperRadius - 0.14, 6],
  ]) {
    for (let row = 0; row < rows; row++) {
      const r0 = distance(inside, outside, row / rows) + 0.019,
        r1 = distance(inside, outside, (row + 1) / rows) - 0.019;
      const pieces = Math.ceil((tau * r0) / (detail === 3 ? 1.18 : 2.55));
      for (let i = 0; i < pieces; i++) {
        const a = (tau * (i + row * 0.416)) / pieces + 0.0012,
          b = (tau * (i + 1 + row * 0.416)) / pieces - 0.0012;
        quad4(
          out,
          'stone',
          pt(a, r0, y + 0.019),
          pt(b, r0, y + 0.019),
          pt(b, r1, y + 0.019),
          pt(a, r1, y + 0.019),
          tint(gray, 0.89 + 0.22 * factor(i + row * 19)),
        );
      }
    }
  }
}

const scarHeights = [
  [1.11, 4.16, 4.49, 4.51, 4.54, 4.49, 4.45, 4.27, 3.94, 1.48],
  [1.13, 4.47, 4.68, 4.69, 4.71, 4.69, 4.64, 4.65, 4.38, 1.27],
  [1.01, 2.88, 3.61, 4.43, 4.63, 4.57, 4.56, 4.26, 2.41, 1.02],
  [1.21, 2.66, 3.25, 2.21, 1.57, 2.64, 3.25, 3.25, 2.6, 1.34],
];

const limeTraces = [
  { start: 0.21, end: 0.53, level: 0.72, depth: 0.48 },
  { start: 0.56, end: 0.79, level: 1.92, depth: 0.77 },
  { start: 0.14, end: 0.29, level: 2.74, depth: 0.31 },
  { start: 0.37, end: 0.63, level: 0.49, depth: 0.29 },
];

function brokenWall(out, detail) {
  const r = upperRadius - 0.62,
    inner = r - 1.01;
  const n = [5, 9, 16, 29][detail];
  for (let quadrant = 0; quadrant < 4; quadrant++) {
    const a0 = north + (quadrant * tau) / 4 + 0.139,
      a1 = a0 + tau / 4 - 0.286;
    const h = scarHeights[quadrant];
    const slices = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i * (h.length - 1)) / n,
        p = Math.min(Math.floor(t), h.length - 2);
      return [
        distance(a0, a1, i / n),
        upper +
          distance(h[p], h[p + 1], t - p) +
          (detail > 1 ? (factor(i + quadrant * 11) - 0.5) * 0.143 : 0),
      ];
    });
    for (let i = 0; i < n; i++) {
      const [a, h1] = slices[i],
        [b, h2] = slices[i + 1];
      const patina = tint(clay, 0.94 + 0.061 * factor(i + quadrant * 31));
      quad4(out, 'brick', pt(b, r, upper), pt(a, r, upper), pt(a, r, h1), pt(b, r, h2), patina);
      quad4(
        out,
        'brick',
        pt(a, inner, upper),
        pt(b, inner, upper),
        pt(b, inner, h2),
        pt(a, inner, h1),
        tint(patina, 0.89),
      );
      tri(out, 'brick', pt(a, r, h1), pt(a, inner, h1), pt(b, inner, h2), ruin);
      tri(out, 'brick', pt(a, r, h1), pt(b, inner, h2), pt(b, r, h2), ruin);
      if (detail > 0) {
        const top = Math.min(h1, h2),
          bandBase = top - 0.28;
        if (top > upper + 3) {
          quad4(
            out,
            'brick',
            pt(b, r + 0.075, bandBase),
            pt(a, r + 0.075, bandBase),
            pt(a, r + 0.075, top - 0.09),
            pt(b, r + 0.075, top - 0.09),
            tint(ruin, 0.91),
          );
          quad4(
            out,
            'brick',
            pt(a, r + 0.075, top - 0.09),
            pt(a, r, top - 0.09),
            pt(b, r, top - 0.09),
            pt(b, r + 0.075, top - 0.09),
            ruin,
          );
        }
        if (detail < 2) continue;
        for (const [k, trace] of limeTraces.entries()) {
          const shift = (factor(k + quadrant * 11) - 0.5) * 0.21;
          const t0 = (i + 0.01) / n + shift,
            t1 = (i + 1 - 0.01) / n + shift;
          if (t0 < trace.start || t1 > trace.end) continue;
          const data = (t, id) => {
            const edge = (t - trace.start) / (trace.end - trace.start);
            const crest = trace.depth * Math.sin(edge * Math.PI);
            const start = upper + trace.level + (factor(id + k * 19) - 0.5) * 0.17;
            return [start, Math.min(top - 0.09, start + crest)];
          };
          const [y0, z0] = data(t0, i),
            [y1, z1] = data(t1, i + 1);
          if (z0 < y0 + 0.055 || z1 < y1 + 0.055) continue;
          const tone = tint(spall, 0.69 + 0.083 * factor(i + quadrant));
          quad4(
            out,
            'plaster',
            pt(a + 0.0004, inner - 0.012, y0),
            pt(b - 0.0004, inner - 0.012, y1),
            pt(b - 0.0004, inner - 0.012, z1),
            pt(a + 0.0004, inner - 0.012, z0),
            tone,
          );
          if (k === 0 && quadrant % 2 === 1)
            quad4(
              out,
              'plaster',
              pt(b - 0.0004, r + 0.011, y1),
              pt(a + 0.0004, r + 0.011, y0),
              pt(a + 0.0004, r + 0.011, z0),
              pt(b - 0.0004, r + 0.011, z1),
              tone,
            );
        }
      }
    }
    for (const [end, reverse] of [
      [slices[0], false],
      [slices.at(-1), true],
    ]) {
      const [a, y] = end;
      const ring = [pt(a, inner, upper), pt(a, r, upper), pt(a, r, y), pt(a, inner, y)];
      quad4(out, 'brick', ...(reverse ? ring.toReversed() : ring), tint(ruin, 0.82));
    }
  }
}

function rail(out, detail) {
  if (detail === 0) return;
  const n = [0, 4, 8, 13][detail],
    r = upperRadius - 0.3;
  for (let i = 0; i < 4; i++) {
    const begin = north + (i * tau) / 4 + 0.142,
      end = begin + tau / 4 - 0.285;
    for (let j = 0; j < n; j++) {
      const a = distance(begin, end, j / n),
        b = distance(begin, end, (j + 1) / n),
        m = (a + b) / 2;
      const F = radial(m),
        half = r * Math.sin((b - a) / 2) * 0.96,
        d = r * Math.cos((b - a) / 2);
      box(
        out,
        'carving',
        F,
        -half,
        half,
        upper + 0.01,
        upper + (detail > 1 ? 0.72 : 0.83),
        d - 0.12,
        d,
        tint(pale, 0.84 + 0.18 * factor(i * n + j)),
      );
      if (detail > 1)
        box(
          out,
          'carving',
          F,
          -half - 0.04,
          half + 0.04,
          upper + 0.72,
          upper + 0.83,
          d - 0.15,
          d + 0.11,
          pale,
        );
      if (detail > 1) {
        const start = -half + 0.17,
          end = half - 0.17,
          count = Math.round((end - start) / 0.25);
        for (let k = 0; k < count; k++) {
          for (let row = 0; row < 3; row++) {
            const u = distance(start, end, (k + 0.4 + (row % 2) * 0.16) / count),
              y = upper + 0.17 + row * 0.165;
            const v = 0.055 + (k % 4) * 0.006;
            quad4(
              out,
              'carving',
              F.P(u - v, y, d + 0.01),
              F.P(u, y - 0.062, d + 0.023),
              F.P(u + v, y, d + 0.011),
              F.P(u, y + 0.062, d + 0.022),
              tint(pale, 0.81 + 0.12 * factor(k + j)),
            );
          }
        }
      }
      if (detail === 3) {
        for (let k = 0; k < 3; k++) {
          const u = half * (-0.63 + 0.63 * k),
            R = upperRadius + 0.035;
          box(
            out,
            'statue',
            F,
            u - 0.073,
            u + 0.073,
            lower + 0.33,
            lower + 0.47,
            R,
            R + 0.04,
            tint(dark, 1.22),
          );
          box(
            out,
            'carving',
            F,
            u - 0.119,
            u + 0.119,
            lower + 0.44,
            lower + 0.69,
            R - 0.008,
            R + 0.11,
            tint(pale, 0.9),
          );
          box(
            out,
            'carving',
            F,
            u - 0.062,
            u + 0.062,
            lower + 0.57,
            lower + 0.75,
            R - 0.01,
            R + 0.13,
            pale,
          );
        }
      }
    }
  }
}

function post(out, a, r, base, h, detail) {
  const F = radial(a),
    n = detail > 1 ? 8 : 4,
    loc = center(a, r);
  box(out, 'statue', F, -0.3, 0.3, base, base + 0.16, r - 0.28, r + 0.3, gray);
  const profile =
    detail === 1
      ? [
          [base + 0.14, 0.21, 0.21],
          [base + h - 0.25, 0.155, 0.155],
          [base + h, 0.23, 0.23],
        ]
      : [
          [base + 0.14, 0.227, 0.227],
          [base + 0.37, 0.182, 0.182],
          [base + h - 0.38, 0.143, 0.143],
          [base + h - 0.25, 0.229, 0.229],
          [base + h - 0.08, 0.261, 0.261],
          [base + h, 0.23, 0.23],
        ];
  lathe(out, 'statue', loc, profile, n, dark);
  if (detail === 3) {
    lathe(
      out,
      'carving',
      loc,
      [
        [base + h - 0.35, 0.154, 0.154],
        [base + h - 0.3, 0.179, 0.179],
      ],
      n,
      pale,
      { capTop: false },
    );
    lathe(
      out,
      'carving',
      loc,
      [
        [base + 0.52, 0.185, 0.185],
        [base + 0.575, 0.187, 0.187],
      ],
      n,
      gray,
      { capTop: false },
    );
  }
}

function columns(out, detail) {
  if (detail === 0) return;
  for (let i = 0; i < 4; i++) {
    const a = north + (i * tau) / 4;
    post(out, a - 0.18, upperRadius - 0.94, upper, 2.92, detail);
    post(out, a + 0.18, upperRadius - 0.94, upper, 2.77, detail);
    const amount = detail > 1 ? 5 : 2;
    for (let j = 0; j < amount; j++) {
      const b = a + 0.265 + (j * 1.19) / amount;
      const h = (j + i) % 4 === 0 ? 2.26 : 1.32 + factor(j + i * 6) * 0.46;
      post(out, b, upperRadius - 0.56, upper, h, detail);
      if (detail >= 2) {
        const F = radial(b),
          r = 7.75 - (j % 3) * 0.51;
        box(
          out,
          'statue',
          F,
          -0.24,
          0.24,
          upper - 0.009,
          upper + 0.16 + 0.32 * factor(i * 4 + j),
          r - 0.18,
          r + 0.17,
          tint(gray, 0.83 + factor(j) * 0.31),
        );
      }
    }
  }
  for (let j = 0; j < (detail === 3 ? 45 : 11); j++) {
    const a = north + 0.24 + (j * tau) / (detail === 3 ? 45 : 11);
    const F = radial(a),
      r = radius - 0.65 - factor(j) * 0.24,
      y = lower + 0.021;
    box(
      out,
      'carving',
      F,
      -0.32,
      0.32,
      y,
      y + 0.15 + 0.2 * factor(j * 7),
      r - 0.18,
      r + 0.24,
      tint(stone, 0.85 + 0.24 * factor(j)),
    );
  }
}

function stair(out, detail, a, front, back, base, top, half, entrance) {
  const F = radial(a),
    steps = detail === 0 ? 3 : entrance ? 6 : 8;
  for (let i = 0; i < steps; i++) {
    const [d0, d1] = [distance(back, front, i / steps), distance(back, front, (i + 1) / steps)];
    const y = distance(top, base, i / steps);
    box(out, 'stone', F, -half, half, base - 0.18, y, d0, d1, tint(gray, 0.96 + factor(i) * 0.1));
    if (detail > 1)
      box(
        out,
        'carving',
        F,
        -half,
        half,
        y - 0.059,
        y - 0.01,
        d1 - 0.025,
        d1 + 0.047,
        tint(pale, 0.81 + factor(i) * 0.1),
      );
  }
  if (entrance) {
    for (const side of [-1, 1]) {
      const [u0, u1] = side > 0 ? [half, half + 1.16] : [-half - 1.16, -half];
      box(out, 'stone', F, u0, u1, approachGrade - 0.12, top, back, front - 0.92, gray);
      if (detail > 0) {
        const [x, , z] = F.P((u0 + u1) * 0.5, top, front - 1.23),
          r = Math.hypot(x, z),
          b = Math.atan2(x, -z);
        post(out, b, r, top, 1.71, detail);
        if (detail >= 2) {
          const [e, , n] = F.P((u0 + u1) * 0.5, top, back + 0.32);
          post(out, Math.atan2(e, -n), Math.hypot(e, n), top, 1.93, detail);
        }
      }
    }
  }
  if (detail < 1) return;
  for (const side of [-1, 1]) {
    const x = side * (half + 0.25),
      width = 0.38,
      a = x - width / 2,
      b = x + width / 2;
    for (let i = 0; i < 4; i++) {
      const start = distance(back, front, i / 4),
        end = distance(back, front, (i + 1) / 4);
      const crest = distance(top + 0.48, base + 0.65, (i + 0.28) / 4);
      box(out, 'carving', F, a, b, base - 0.032, crest, start, end, pale);
    }
    const faceY = base + 1.18;
    box(
      out,
      'carving',
      F,
      x - 0.3,
      x + 0.3,
      base - 0.04,
      faceY - 0.31,
      front - 0.22,
      front + 0.03,
      gray,
    );
    const perimeter = Array.from({ length: 10 }, (_, i) => {
      const theta = (i * Math.PI) / 9;
      return F.P(x + 0.3 * Math.cos(theta), faceY - 0.31 + 0.28 * Math.sin(theta), front + 0.035);
    });
    fan(out, 'statue', perimeter, stone);
    if (detail > 1) {
      box(
        out,
        'carving',
        F,
        x - 0.105,
        x + 0.12,
        base + 0.18,
        faceY - 0.4,
        front + 0.021,
        front + 0.081,
        pale,
      );
      box(
        out,
        'carving',
        F,
        x - 0.081,
        x + 0.087,
        faceY - 0.41,
        faceY - 0.23,
        front + 0.021,
        front + 0.099,
        pale,
      );
      if (detail === 3) {
        box(
          out,
          'carving',
          F,
          x - 0.151,
          x + 0.15,
          faceY - 0.64,
          faceY - 0.52,
          front + 0.033,
          front + 0.074,
          pale,
        );
        box(
          out,
          'carving',
          F,
          x - 0.12,
          x + 0.12,
          base + 0.12,
          base + 0.18,
          front + 0.037,
          front + 0.08,
          pale,
        );
      }
    }
  }
  const d = front + 0.128,
    r = half * 0.79;
  for (let i = 0; i < (detail === 3 ? 4 : 2); i++) {
    const n = detail === 3 ? 15 : 8,
      r0 = r * (i / (detail === 3 ? 4 : 2)),
      r1 = r * ((i + 1) / (detail === 3 ? 4 : 2));
    const points = (radius, k) =>
      F.P(
        -radius * Math.cos((Math.PI * k) / n),
        base + 0.024,
        d + radius * 0.55 * Math.sin((Math.PI * k) / n),
      );
    for (let j = 0; j < n; j++) {
      const tintStone = tint(pale, 0.87 + factor(i * 13 + j) * 0.25);
      if (r0 === 0) tri(out, 'statue', points(0, j), points(r1, j), points(r1, j + 1), tintStone);
      else
        quad4(
          out,
          'statue',
          points(r0, j),
          points(r1, j),
          points(r1, j + 1),
          points(r0, j + 1),
          tintStone,
        );
    }
  }
}

function stupa(out, detail) {
  const n = [12, 18, 34, 64][detail],
    steps = [3, 5, 12, 26][detail];
  polar(
    out,
    'brick',
    [
      [upper, stupaRadius + 0.18],
      [upper + 0.17, stupaRadius + 0.18],
      [upper + 0.18, stupaRadius],
      [upper + 0.37, stupaRadius],
      [upper + 0.39, stupaRadius - 0.17],
      [upper + 0.65, stupaRadius - 0.17],
      [upper + 0.68, stupaRadius - 0.31],
      [upper + 0.88, stupaRadius - 0.31],
    ],
    n,
    ruin,
  );
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      v = (i + 1) / steps;
    const r = 3.815 * Math.sqrt(1 - t * t),
      s = 3.815 * Math.sqrt(1 - v * v);
    const y = upper + 0.88 + 2.02 * t,
      rise = 2.02 / steps;
    polar(
      out,
      'brick',
      [
        [y, r],
        [y + rise * 0.81, r - 0.004],
        [y + rise, s],
      ],
      n,
      tint(ruin, 0.94 + 0.13 * factor(i)),
      i === steps - 1,
    );
  }
}

function ellipsoid(out, F, slot, u, r, y, rx, rz, ry, n, c) {
  const [x, , z] = F.P(u, y, r);
  const layers = [
    [-1, 0],
    [-0.72, 0.692],
    [-0.29, 0.957],
    [0.29, 0.957],
    [0.71, 0.704],
    [1, 0],
  ];
  lathe(
    out,
    slot,
    [x, z],
    layers.map(([y0, width]) => [y + y0 * ry, width * rx, width * rz]),
    n,
    c,
    { rotation: Math.atan2(F.along[1], F.along[0]) },
  );
}

function buddhas(out, detail) {
  if (detail === 0) return;
  const n = detail === 3 ? 16 : detail === 2 ? 10 : 6;
  for (let i = 0; i < 4; i++) {
    const a = north + (i * tau) / 4,
      F = radial(a),
      r = 5.19,
      y = upper + 0.38;
    box(out, 'stone', F, -1.07, 1.07, upper, upper + 0.18, r - 0.64, r + 0.69, gray);
    box(out, 'carving', F, -0.92, 0.92, upper + 0.18, y, r - 0.53, r + 0.56, tint(pale, 0.92));
    ellipsoid(out, F, 'statue', 0, r + 0.013, y + 0.115, 0.828, 0.434, 0.163, n, gray);
    ellipsoid(out, F, 'statue', 0, r - 0.123, y + 0.583, 0.391, 0.235, 0.471, n, stone);
    ellipsoid(out, F, 'statue', 0, r - 0.074, y + 1.099, 0.266, 0.228, 0.311, n, tint(stone, 1.04));
    if (detail > 1) {
      const robe = tint(stone, 0.84 + 0.06 * factor(i));
      ellipsoid(out, F, 'statue', 0, r - 0.1, y + 1.32, 0.205, 0.181, 0.115, n, robe);
      ellipsoid(out, F, 'statue', 0, r - 0.105, y + 1.46, 0.072, 0.078, 0.064, n, robe);
      for (const k of [-1, 1]) {
        ellipsoid(out, F, 'statue', k * 0.344, r - 0.113, y + 0.551, 0.124, 0.147, 0.278, n, stone);
        ellipsoid(out, F, 'statue', k * 0.216, r + 0.168, y + 0.292, 0.209, 0.168, 0.079, n, stone);
        ellipsoid(out, F, 'statue', k * 0.227, r - 0.021, y + 1.048, 0.05, 0.093, 0.096, n, stone);
      }
      if (detail === 3) {
        ellipsoid(out, F, 'statue', 0, r + 0.137, y + 1.076, 0.044, 0.047, 0.071, 10, stone);
        ellipsoid(
          out,
          F,
          'statue',
          -0.06,
          r + 0.218,
          y + 0.321,
          0.154,
          0.064,
          0.045,
          10,
          tint(stone, 0.92),
        );
        ellipsoid(out, F, 'statue', 0.18, r + 0.234, y + 0.209, 0.389, 0.188, 0.058, 12, robe);
        ellipsoid(
          out,
          F,
          'statue',
          -0.14,
          r + 0.242,
          y + 0.169,
          0.419,
          0.158,
          0.044,
          12,
          tint(robe, 1.07),
        );
      }
    }
  }
}

function make(out, detail) {
  terrace(out, detail);
  brokenWall(out, detail);
  rail(out, detail);
  columns(out, detail);
  const northThreshold = plan.approachExtent - 0.15;
  stair(
    out,
    detail,
    north,
    northThreshold,
    radius - 0.14,
    approachGrade + 0.015,
    lower,
    1.47,
    true,
  );
  for (let i = 0; i < 4; i++)
    stair(
      out,
      detail,
      north + (i * tau) / 4,
      upperRadius + 2.11,
      upperRadius - 0.19,
      lower + 0.028,
      upper,
      1.49,
      false,
    );
  stupa(out, detail);
  buddhas(out, detail);
}

export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
