import {
  facade,
  fbox,
  lathe,
  quad4,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../temple-plan.json' with { type: 'json' };

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  weathered: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.99 },
  ground: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
};

const F = facade(site.center, site.axis);
const wh = site.width / 2,
  lh = site.length / 2;
const deck = 4.22,
  spring = 22.41,
  top = 25.28;
const core = [0.52, 0.38, 0.238],
  stone = [0.648, 0.5, 0.335],
  carve = [0.711, 0.569, 0.379],
  path = [0.501, 0.443, 0.33];
const shadow = [0.31, 0.217, 0.128],
  warm = [0.675, 0.505, 0.31];
const scale = (a, t) => a.map((n) => n * t);
const blend = (a, b, t) => a + (b - a) * t;
const range = (n, a, b) => Array.from({ length: n }, (_, i) => blend(a, b, i / (n - 1)));
function rng(seed) {
  let s = Math.imul(12841 + seed, 0x6eed0e9d);
  s = Math.imul(s ^ (s >>> 13), 0x3b9aca07);
  return ((s ^ (s >>> 15)) >>> 0) / 4294967295;
}
const css = (color, seed, low = 0.89, high = 1.08) => scale(color, blend(low, high, rng(seed)));
const frame = (u, d, vector) => facade([F.P(u, 0, d)[0], F.P(u, 0, d)[2]], vector);
const side = (u, d, k) =>
  frame(
    u,
    d,
    F.normal.map((v) => v * k),
  );
const end = (u, d, k) =>
  frame(
    u,
    d,
    F.along.map((v) => v * k),
  );
const box = (out, s, u, v, y, h, d, e, t, overhead = false) =>
  fbox(out, s, F, u, v, y, h, d, e, t, { bottom: overhead });

function tread(out, F, u0, u1, y0, y1, d0, d1, steps, slot, color) {
  for (let i = 0; i < steps; i++) {
    const high = blend(y0, y1, (i + 1) / steps),
      front = blend(d1, d0, i / steps),
      back = blend(d1, d0, (i + 1) / steps);
    fbox(
      out,
      slot,
      F,
      u0,
      u1,
      i === 0 ? y0 - 1.54 : y0,
      high,
      back,
      front,
      css(color, 51 + i * 76),
    );
  }
}

function podiumTread(out, south, north, low, high, back, front, color) {
  const near = south(front),
    far = south(back);
  const A = F.P(near, low, front),
    B = F.P(north, low, front),
    C = F.P(north, high, front),
    D = F.P(near, high, front);
  const a = F.P(far, low, back),
    b = F.P(north, low, back),
    c = F.P(north, high, back),
    d = F.P(far, high, back);
  quad4(out, 'carved', A, B, C, D, color);
  quad4(out, 'carved', b, a, d, c, color);
  quad4(out, 'carved', a, A, D, d, color);
  quad4(out, 'carved', B, b, c, C, color);
  quad4(out, 'carved', D, C, c, d, scale(color, 1.04));
}

// Slightly offset faces over continuous stone give actual mortar recesses without opening the shell.
function courses(
  out,
  W,
  start,
  end,
  bottom,
  top,
  rows,
  maxWidth,
  seed,
  slot = 'block',
  color = stone,
) {
  for (let j = 0; j < rows; j++) {
    const y0 = blend(bottom, top, j / rows),
      y1 = blend(bottom, top, (j + 1) / rows);
    for (let u = start, i = 0; u < end - 0.03; i++) {
      const key = seed + j * 581 + i * 91;
      const step = maxWidth * (i === 0 && j % 2 ? 0.5 + 0.23 * rng(key) : 0.73 + 0.47 * rng(key));
      const next = Math.min(end, u + step);
      if (next - u > 0.108) {
        const a = u + 0.022 + rng(key + 41) * 0.026,
          b = next - 0.021 - rng(key + 17) * 0.034;
        const y = y0 + 0.018 + rng(key + 36) * 0.025,
          h = y1 - 0.018 - rng(key + 72) * 0.025;
        const d = 0.017 + rng(key + 77) * 0.065,
          c = css(color, key);
        quad4(out, slot, W.P(a, y, d), W.P(b, y, d), W.P(b, h, d), W.P(a, h, d), c);
      }
      u = next;
    }
  }
}

function podium(out, stage) {
  const tiers =
    stage === 0
      ? [[-4.08, deck, wh, lh]]
      : [
          [-4.08, 0.46, wh, lh],
          [0.46, 0.78, wh - 0.14, lh - 0.14],
          [0.78, 3.55, wh - 0.59, lh - 0.59],
          [3.55, 3.77, wh - 0.31, lh - 0.31],
          [3.77, 4.02, wh - 0.17, lh - 0.17],
          [4.02, deck, wh - 0.27, lh - 0.27],
        ];
  for (const [lo, hi, w, d] of tiers) box(out, 'block', -w, w, lo, hi, -d, d, skin(lo));
  const count = [5, 9, 14, 16][stage],
    steps = site.eastSteps;
  const south = (d) =>
    blend(
      -steps.halfWidth,
      steps.southFoot,
      Math.max(0, Math.min(1, (d - lh - steps.taperBegin) / (steps.taperEnd - steps.taperBegin))),
    );
  const near = lh - 0.16,
    far = lh + steps.depth;
  for (let i = 0; i < count; i++) {
    const front = blend(far, near, i / count),
      back = blend(far, near, (i + 1) / count);
    podiumTread(
      out,
      south,
      steps.halfWidth,
      i === 0 ? -1.16 : 0.38,
      blend(0.38, deck, (i + 1) / count),
      back,
      front,
      css(stone, 51 + i * 76),
    );
  }
  if (stage === 0) return;
  for (let i = 0; i < stepsForCheek(stage); i++) {
    const n = stepsForCheek(stage),
      boundary = steps.halfWidth;
    const d0 = lh + (steps.depth * i) / n,
      d1 = lh + (steps.depth * (i + 1)) / n;
    box(
      out,
      'block',
      boundary - 0.37,
      boundary + 0.36,
      -0.59,
      blend(deck + 0.27, 0.73, (i + 0.4) / n),
      d0,
      d1,
      css(core, i * 111 + 43),
    );
  }
  if (stage > 1) {
    for (const s of [-1, 1])
      courses(
        out,
        side(s * (wh - 0.59), 0, -s),
        -lh + 0.61,
        lh - 0.61,
        0.8,
        3.52,
        3,
        2.96,
        19 + s * 73,
        'block',
        stone,
      );
    courses(
      out,
      end(0, -lh + 0.59, -1),
      -wh + 0.61,
      wh - 0.61,
      0.8,
      3.52,
      3,
      2.95,
      71,
      'block',
      stone,
    );
    const floorStep = stage === 2 ? 2.85 : 1.82;
    for (let u = -wh + 0.31, i = 0; u < wh - 0.32; u += floorStep, i++) {
      for (let d = -lh + 0.31, j = 0; d < lh - 0.32; d += floorStep, j++) {
        const g = 37 * i + 863 * j,
          w = Math.min(wh - 0.3, u + floorStep - 0.038),
          e = Math.min(lh - 0.3, d + floorStep - 0.038);
        if (w - u < 0.1 || e - d < 0.1) continue;
        const y = deck + 0.012 + rng(g) * 0.018;
        quad4(
          out,
          'ground',
          F.P(u, y, e),
          F.P(w, y, e),
          F.P(w, y, d + 0.024),
          F.P(u, y, d + 0.024),
          css(path, g, 0.71, 1.14),
        );
      }
    }
  }
}
const stepsForCheek = (stage) => (stage === 1 ? 4 : stage === 2 ? 9 : 14);
const skin = (height) => (height < 0.5 ? core : stone);

const lineU = wh - 2.05,
  west = -lh + 2.1,
  east = lh - 2.22;
const depthStations = range(15, west, east),
  widthStations = range(8, -lineU, lineU);
const stand = [
  ...depthStations.map((d, i) => [lineU, d, i === 14 ? 0.94 : 1]),
  ...widthStations.slice(0, -1).map((u) => [u, west, 1]),
  [-lineU, depthStations[1], 1],
  [-lineU, depthStations[2], 0.16],
  [-lineU, depthStations[3], 0.04],
  ...depthStations.slice(4, 12).map((d, i) => [-lineU, d, 0.045 + (i % 3) * 0.026]),
  [-lineU, depthStations[12], 1],
  [-lineU, depthStations[13], 1],
  [-lineU, depthStations[14], 0.91],
  [widthStations[1], east, 0.11],
  [widthStations[2], east, 0.045],
  [widthStations[5], east, 0.053],
  [widthStations[6], east, 0.072],
];

function stem(out, stage, u, d, portion, key) {
  const y0 = deck + 0.1,
    bottom = y0 + 0.67,
    full = spring - bottom - 1.35,
    h = y0 + (spring - y0) * portion;
  if (stage < 2 && portion < 0.2) return;
  const center = [F.P(u, 0, d)[0], F.P(u, 0, d)[2]],
    col = css(stone, key, 0.9, 1.1);
  const r0 = 1.0,
    r1 = 0.82;
  if (stage === 0) {
    lathe(
      out,
      'weathered',
      center,
      [
        [y0, 1.09, 1.09],
        [h, r1, r1],
      ],
      4,
      col,
      { capTop: portion < 0.98, rotation: 0.23 },
    );
    return;
  }
  const n = [4, 5, 8, 14][stage],
    partial = portion < 0.88;
  const shaftTop = partial ? h : spring - 1.34 - (1 - portion) * (spring - y0);
  box(out, 'carved', u - 1.15, u + 1.15, deck - 0.012, deck + 0.32, d - 1.15, d + 1.15, carve);
  const baseLayer =
    stage === 1
      ? [
          [y0 + 0.22, 1.15],
          [bottom, 1.0],
        ]
      : stage === 2
        ? [
            [y0 + 0.22, 1.15],
            [y0 + 0.42, 1.16],
            [bottom, 1.0],
          ]
        : [
            [y0 + 0.22, 1.13],
            [y0 + 0.28, 1.19],
            [y0 + 0.42, 1.16],
            [y0 + 0.52, 1.03],
            [bottom, 1.02],
          ];
  lathe(
    out,
    'carved',
    center,
    baseLayer.map(([y, r]) => [y, r, r]),
    n,
    css(carve, key + 3),
    { capTop: false },
  );
  const drums = stage === 3 ? 7 : stage === 2 ? 3 : 1;
  if (shaftTop > bottom + 0.044)
    for (let i = 0; i < drums; i++) {
      const a = blend(bottom, shaftTop, i / drums),
        b = blend(bottom, shaftTop, (i + 1) / drums);
      const rr = (y) => blend(r0, r1, Math.min(1, (y - bottom) / full));
      const q = stage === 3 ? 0.012 : 0;
      lathe(
        out,
        'weathered',
        center,
        [
          [a, rr(a), rr(a)],
          [b - q, rr(b), rr(b)],
        ],
        n,
        css(col, key + 84 * i, 0.91, 1.09),
        { capTop: partial && i === drums - 1 },
      );
      if (q && i < drums - 1)
        lathe(
          out,
          'weathered',
          center,
          [
            [b - q, rr(b) * 0.995, rr(b) * 0.995],
            [b, rr(b) * 0.995, rr(b) * 0.995],
          ],
          n,
          scale(col, 0.81),
          { capTop: false },
        );
    }
  if (partial) return;
  const capTop = shaftTop + 1.34;
  const cap = [
    [shaftTop - 0.023, 0.86],
    [shaftTop + 0.19, 0.92],
    [shaftTop + 0.88, 1.15],
    [capTop + 0.005, 1.31],
  ];
  lathe(
    out,
    'carved',
    center,
    cap.map(([y, r]) => [y, r, r]),
    stage === 1 ? 5 : n,
    css(carve, key + 1),
    { capTop: false },
  );
  box(
    out,
    'carved',
    u - 1.19,
    u + 1.19,
    capTop - 0.19,
    capTop + 0.073,
    d - 1.19,
    d + 1.19,
    css(carve, key + 73),
  );
  if (stage < 2) return;
  const leaves = stage === 2 ? 6 : 10,
    rows = stage === 2 ? 1 : 2;
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < leaves; i++) {
      const theta = ((i + row * 0.47) * Math.PI * 2) / leaves,
        width = (Math.PI * 0.75) / leaves;
      const py = (r, a, y) => [
        center[0] + r * Math.cos(a),
        shaftTop + y,
        center[1] + r * Math.sin(a),
      ];
      const y = row * 0.34 + 0.025,
        a = py(0.93 + row * 0.075, theta - width, y + 0.055);
      const b = py(0.93 + row * 0.075, theta + width, y + 0.055),
        c = py(1.26 + row * 0.071, theta, y + 0.82);
      const ridge = py(1.21 + row * 0.106, theta, y + 0.38);
      tri(out, 'carved', a, c, ridge, css(carve, key + 37 * i + row * 41, 0.91, 1.14));
      tri(out, 'carved', b, ridge, c, css(carve, key + 31 * i + row * 47, 0.86, 1.05));
    }
}

function entablature(out, W, a, b, stage, seed) {
  const d = 1.29;
  const layers =
    stage === 0
      ? [[spring, top, d]]
      : [
          [spring, spring + 0.41, d],
          [spring + 0.41, spring + 0.83, d + 0.14],
          [spring + 0.83, spring + 1.24, d + 0.26],
          [spring + 1.24, spring + 2.15, d + 0.11],
          [spring + 2.15, top - 0.14, d + 0.37],
          [top - 0.14, top, d + 0.44],
        ];
  for (const [y, z, w] of layers)
    fbox(out, 'carved', W, a, b, y, z, -w, w, css(carve, seed + Math.floor(y * 100), 0.88, 1.06), {
      bottom: true,
    });
  if (stage < 2) return;
  const stride = stage === 2 ? 1.28 : 0.64,
    n = Math.max(2, Math.round((b - a) / stride));
  for (let i = 0; i < n; i++) {
    const p = blend(a + 0.15, b - 0.15, (i + 0.5) / n),
      c = css(carve, seed + i * 81, 0.85, 1.1);
    fbox(out, 'carved', W, p - 0.1, p + 0.1, spring + 1.96, spring + 2.19, d + 0.28, d + 0.47, c);
    if (stage === 3) {
      const y = spring + 1.57;
      quad4(
        out,
        'weathered',
        W.P(p - 0.18, y, d + 0.124),
        W.P(p, y - 0.13, d + 0.124),
        W.P(p + 0.18, y, d + 0.124),
        W.P(p, y + 0.13, d + 0.124),
        css(core, seed + i * 293),
      );
    }
  }
  for (let p = a + 0.25, i = 0; p < b - 0.22; p += 0.8 + rng(seed + i * 92) * 1.54, i++) {
    const k = seed + i * 401,
      w = 0.34 + rng(k) * 0.63,
      h = 0.16 + rng(k + 61) * 0.47;
    if (rng(k + 33) > 0.3)
      fbox(
        out,
        'block',
        W,
        p,
        Math.min(p + w, b - 0.08),
        top - 0.12,
        top + h,
        -d + 0.41,
        d - 0.13,
        css(stone, k + 5),
      );
  }
}

const cellaW = 10.9,
  cellaDepth = [-22.4, 15.85],
  faceDepth = 16.9,
  pierW = 13.45;
const aperture = 3.1,
  lintel = 18.46,
  sideHeight = 22.95;
const interiorTop = [22.95, 22.64, 22.42, 22.88, 23.11, 22.64, 22.25, 22.98];
function walls(out, stage) {
  const [rear, front] = cellaDepth;
  for (const sign of [-1, 1]) {
    const q = cellaW * sign;
    box(
      out,
      'block',
      Math.min(q, q - sign * 1.19),
      Math.max(q, q - sign * 1.19),
      deck,
      21.57,
      rear,
      front,
      core,
    );
    const inW = side(q - sign * 1.18, 0, sign);
    const outW = side(q, 0, -sign);
    const roofCount = stage === 0 ? 3 : 8;
    for (let j = 0; j < roofCount; j++) {
      const a = blend(rear, front, j / roofCount),
        b = blend(rear, front, (j + 1) / roofCount);
      const y = interiorTop[j] + (sign === 1 ? 0.21 : 0);
      box(
        out,
        'block',
        Math.min(q, q - sign * 1.7),
        Math.max(q, q - sign * 1.7),
        21.56,
        y,
        a,
        b,
        css(stone, j * 217 + 49 * sign),
        true,
      );
      if (stage === 3)
        box(
          out,
          'weathered',
          Math.min(q, q - sign * 1.62),
          Math.max(q, q - sign * 1.62),
          y - 0.15,
          y + 0.3 * rng(j * 79 + sign),
          a + 0.03,
          b - 0.04,
          css(stone, j * 81),
        );
    }
    if (stage > 1)
      courses(
        out,
        outW,
        Math.min(-sign * rear, -sign * front) + 0.06,
        Math.max(-sign * rear, -sign * front) - 0.06,
        deck + 0.06,
        21.57,
        14,
        2.36,
        sign * 5 + 7,
      );
    const bay = range(8, rear + 0.46, front - 0.36);
    const axisOffset = sign < 0 ? -1 : 1;
    for (let j = 0; j < bay.length - 1; j++) {
      const a = Math.min(bay[j] * axisOffset, bay[j + 1] * axisOffset),
        b = Math.max(bay[j] * axisOffset, bay[j + 1] * axisOffset);
      const mid = (a + b) * 0.5;
      if (stage > 0) {
        fbox(out, 'block', inW, a, b, deck + 0.02, deck + 0.56, 0, 0.66, stone);
        fbox(out, 'carved', inW, a, b, 11.55, 12.12, 0, 0.44, carve);
        fbox(out, 'carved', inW, a, b, 20.03, 20.68, 0, 0.54, carve);
        recess(out, inW, mid, deck + 1.01, 9.44, 1.21, stage, j === 1 ? shadow : core);
        if (stage > 1) recess(out, inW, mid, 13.24, 17.31, 0.9, stage, shadow, true);
        if (stage > 1) {
          const material = css(stone, j * 913 + 49 * sign);
          nicheWall(out, inW, a, b, mid, 4.79, 9.44, 1.21, 11.57, stage, material);
          nicheWall(out, inW, a, b, mid, 12.04, 17.31, 0.9, 20.06, stage, material, true);
        }
      }
      const face = stage === 0 ? 0.19 : 0.56;
      fbox(out, 'carved', inW, a - 0.34, a + 0.35, deck + 0.09, 20.21, 0, face, css(carve, j * 18));
      if (stage < 2) continue;
      const cg = [inW.P(a, 0, face - 0.09)[0], inW.P(a, 0, face - 0.09)[2]],
        cap = css(carve, j * 813 + sign * 111);
      fbox(out, 'carved', inW, a - 0.57, a + 0.59, deck + 0.05, deck + 0.64, 0, 0.9, cap);
      lathe(
        out,
        'carved',
        cg,
        [
          [deck + 0.48, 0.55, 0.55],
          [deck + 1, 0.43, 0.43],
          [19.01, 0.34, 0.34],
          [19.93, 0.61, 0.61],
        ],
        stage === 2 ? 6 : 10,
        cap,
        { capTop: false },
      );
      if (stage === 3)
        for (let l = 0; l < 5; l++) {
          const u = a - 0.26 + l * 0.13,
            d = face + 0.24 + 0.06 * (1 - Math.abs(l - 2) / 2);
          quad4(
            out,
            'weathered',
            inW.P(u, deck + 1.12, d),
            inW.P(u + 0.037, deck + 1.12, d),
            inW.P(u + 0.024, 18.86, d),
            inW.P(u + 0.01, 18.86, d),
            css(shadow, j * 37 + l * 83, 0.78, 1.06),
          );
        }
    }
  }
  box(out, 'block', -cellaW, cellaW, deck, 22.73, -23.7, rear + 0.24, core);
  if (stage > 1) {
    courses(
      out,
      end(0, -23.7, -1),
      -cellaW + 0.07,
      cellaW - 0.07,
      deck + 0.06,
      22.62,
      15,
      2.25,
      73,
    );
    courses(
      out,
      end(0, rear + 0.24, 1),
      -cellaW + 0.1,
      cellaW - 0.1,
      deck + 0.09,
      22.65,
      15,
      2.11,
      39,
    );
  }
  tread(
    out,
    end(0, -19.55, 1),
    -7.6,
    7.6,
    deck + 0.015,
    6.88,
    -3.7,
    3.22,
    stage < 2 ? 5 : 9,
    'carved',
    stone,
  );
  box(out, 'carved', -7.6, 7.6, deck + 0.03, 6.88, -23.25, -22.7, stone);
}

function nicheWall(out, W, a, b, u, bottom, head, half, top, stage, color, pediment = false) {
  const spring = head - (pediment ? 0.72 : half);
  const t = pediment
    ? [
        [-half, 0],
        [0, 0.72],
        [half, 0],
      ]
    : roundArch(half, stage === 2 ? 6 : 9);
  const P = (x, y) => W.P(x, y, 0.329);
  fbox(out, 'block', W, a, u - half, bottom, top, 0, 0.32, color);
  fbox(out, 'block', W, u + half, b, bottom, top, 0, 0.32, color);
  fbox(out, 'block', W, u - half, u + half, bottom, bottom + 0.44, 0, 0.32, color);
  for (let i = 0; i < t.length - 1; i++) {
    const [l, y] = t[i],
      [r, z] = t[i + 1];
    quad4(
      out,
      'block',
      P(u + l, spring + y),
      P(u + r, spring + z),
      P(u + r, top),
      P(u + l, top),
      css(color, i * 431),
    );
  }
}

function recess(out, W, u, y0, y1, half, stage, color, pediment = false) {
  const rise = pediment ? 0.72 : half;
  const n = stage === 1 ? 3 : stage === 2 ? 6 : 9;
  const t = pediment
    ? [
        [-half, 0],
        [0, rise],
        [half, 0],
      ]
    : roundArch(half, n);
  const spring = y1 - rise;
  const p = (x, y, d) => W.P(u + x, y, d);
  quad4(
    out,
    'weathered',
    p(-half, y0, 0.007),
    p(half, y0, 0.007),
    p(half, spring, 0.007),
    p(-half, spring, 0.007),
    color,
  );
  for (let i = 0; i < t.length - 1; i++) {
    const [a, v] = t[i],
      [b, w] = t[i + 1],
      k = 0.24;
    const A = p(a, spring + v, 0.013),
      B = p(b, spring + w, 0.013);
    tri(out, 'weathered', p(0, spring - 0.002, 0.01), B, A, color);
    const m = 1 + k / half;
    quad4(
      out,
      'carved',
      A,
      B,
      p(b * m, spring + w * m + 0.023, 0.35),
      p(a * m, spring + v * m + 0.023, 0.35),
      carve,
    );
  }
  fbox(out, 'carved', W, u - half - 0.19, u - half, y0, spring, 0, 0.38, carve);
  fbox(out, 'carved', W, u + half, u + half + 0.19, y0, spring, 0, 0.38, carve);
  fbox(out, 'carved', W, u - half - 0.28, u + half + 0.28, y0 - 0.23, y0, 0.006, 0.61, stone);
}

function entrance(out, stage) {
  for (const s of [-1, 1]) {
    const edge = s * pierW,
      j = s * aperture,
      low = s === 1 ? 6.8 : 6.37;
    const W = end(0, faceDepth, 1),
      B = end(0, faceDepth - 2.05, -1);
    // Small, open side doors are part of the photographed portal facade.
    const q = s * 8.77,
      holeLo = q - 1.03,
      holeHi = q + 1.03,
      a = Math.min(j, edge),
      b = Math.max(j, edge);
    box(out, 'block', a, holeLo, deck + 0.02, sideHeight, faceDepth - 2.05, faceDepth, core);
    box(out, 'block', holeHi, b, deck + 0.02, sideHeight, faceDepth - 2.05, faceDepth, core);
    box(out, 'block', holeLo, holeHi, low, sideHeight, faceDepth - 2.05, faceDepth, core);
    const rnd = s === 1 ? 132 : 701;
    if (stage > 1) {
      courses(out, W, a + 0.03, holeLo - 0.03, deck + 0.07, sideHeight - 0.2, 12, 1.49, rnd);
      courses(out, W, holeHi + 0.03, b - 0.03, deck + 0.07, sideHeight - 0.2, 12, 1.49, rnd + 39);
      courses(
        out,
        W,
        holeLo + 0.03,
        holeHi - 0.03,
        low + 0.02,
        sideHeight - 0.2,
        10,
        1.49,
        rnd + 78,
      );
      courses(out, B, -b + 0.03, -holeHi - 0.03, deck + 0.07, sideHeight - 0.2, 12, 1.53, rnd + 22);
      courses(out, B, -holeLo + 0.03, -a - 0.03, deck + 0.07, sideHeight - 0.2, 12, 1.53, rnd + 14);
    }
    const bands = [0.17, 0.24, 0.12, 0.23, 0.15],
      levels = stage === 0 ? 1 : stage === 1 ? 3 : 5;
    let from = aperture;
    for (let i = 0; i < levels; i++) {
      const size = stage === 0 ? 0.92 : bands[i],
        to = from + size,
        a = s * from,
        b = s * to;
      const reach = 0.18 + (levels - i) * 0.072;
      box(
        out,
        'carved',
        Math.min(a, b),
        Math.max(a, b),
        deck + 0.065,
        lintel + 0.32,
        faceDepth - 2.17,
        faceDepth + reach,
        css(carve, 113 * i + 69 * s, 0.91, 1.1),
      );
      if (stage === 3 && i === 2)
        for (let k = 0; k < 25; k++) {
          const y = deck + 0.56 + ((lintel - deck - 1.03) * k) / 25,
            m = reach + 0.027;
          tri(
            out,
            'weathered',
            F.P(a, y, m + faceDepth),
            F.P(b, y + 0.17, m + faceDepth),
            F.P((a + b) * 0.5, y + 0.42, m + 0.041 + faceDepth),
            css(warm, k * 75),
          );
        }
      from = to;
    }
  }
  box(
    out,
    'carved',
    -aperture - 0.96,
    aperture + 0.96,
    lintel,
    lintel + 0.95,
    faceDepth - 2.23,
    faceDepth + 0.55,
    carve,
    true,
  );
  box(
    out,
    'block',
    -aperture - 0.78,
    aperture + 0.78,
    lintel + 0.92,
    21.88,
    faceDepth - 2.02,
    faceDepth,
    core,
  );
  // The displaced centre of the surviving lintel reads independently.
  box(
    out,
    'carved',
    -0.76,
    0.92,
    lintel - 0.24,
    lintel + 0.69,
    faceDepth - 2.15,
    faceDepth + 0.64,
    css(carve, 85, 1.02, 1.12),
    true,
  );
  for (let i = 0; i < (stage === 0 ? 2 : 7); i++) {
    const h = stage === 0 ? i * 0.17 : 0.59 * rng(i * 413 + 717),
      a = -4.18 + i * (stage === 0 ? 4.18 : 1.19);
    box(
      out,
      'block',
      a,
      a + (stage === 0 ? 4.17 : 1.18),
      21.78,
      22.81 + h,
      faceDepth - 2.04,
      faceDepth,
      css(core, i * 39),
    );
  }
  if (stage >= 2) entranceScars(out, stage);
}

function entranceScars(out, stage) {
  const count = stage === 2 ? 17 : 32;
  for (let i = 0; i < count; i++) {
    const seed = i * 419 + 77,
      y = 6.6 + 14.78 * rng(seed + 11),
      u = -4.11 - 3.37 * rng(seed + 53);
    const a = 0.22 + 0.42 * rng(seed + 31),
      b = 0.18 + 0.36 * rng(seed + 73);
    const depth = faceDepth + 0.095 + 0.08 * rng(seed + 79);
    const base = F.P(u - a, y - 0.12, depth),
      left = F.P(u - a * 0.72, y + b, depth);
    const right = F.P(u + a * 0.91, y + b * 0.87, depth),
      lip = F.P(u + a, y - 0.13, depth);
    const gain = 0.055 + 0.24 * rng(seed + 3);
    const low = F.P(u - a * 0.18, y + 0.028, depth + gain);
    const high = F.P(u + a * 0.39, y + 0.08, depth + gain * 0.88);
    const c = css(stone, seed, 0.81, 1.16);
    quad4(out, 'weathered', base, lip, high, low, scale(c, 0.89));
    tri(out, 'weathered', lip, right, high, scale(c, 0.95));
    quad4(out, 'weathered', right, left, low, high, scale(c, 1.08));
    tri(out, 'weathered', left, base, low, c);
  }
}

function porchRubble(out, stage) {
  if (stage < 2) return;
  const wreckage = [
    [-8.06, 25.4, 0.9, 1.6],
    [-7.63, 27.12, 1.21, 0.87],
    [-11.28, 24.65, 1.48, 1.02],
    [9.42, 25.95, 1.11, 1.02],
    [10.41, 27.31, 0.58, 1.13],
    [8.2, 26.85, 0.73, 1.06],
    [-13.27, 21.88, 0.56, 0.57],
    [13.09, 19.85, 0.45, 0.56],
  ];
  for (const [u, d, h, r] of wreckage) {
    const a = F.P(u, 0, d);
    lathe(
      out,
      'weathered',
      [a[0], a[2]],
      [
        [deck + 0.018, r, r * 0.82],
        [deck + h, r * 0.72, r * 0.62],
      ],
      stage === 3 ? 8 : 5,
      css(stone, Math.floor((u + d) * 100)),
      { rotation: 1.3 },
    );
  }
}

function build(out, stage) {
  podium(out, stage);
  walls(out, stage);
  entrance(out, stage);
  for (const [i, [u, d, p]] of stand.entries()) stem(out, stage, u, d, p, i * 313);
  entablature(out, side(lineU, 0, -1), -depthStations[13] - 0.7, -west + 1.36, stage, 175);
  entablature(out, end(0, west, -1), -lineU - 1.35, lineU + 1.37, stage, 1934);
  entablature(out, side(-lineU, 0, 1), west - 1.33, depthStations[1] + 1.16, stage, 23);
  entablature(
    out,
    side(-lineU, 0, 1),
    depthStations[12] - 0.92,
    depthStations[13] + 1.02,
    stage,
    271,
  );
  porchRubble(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
