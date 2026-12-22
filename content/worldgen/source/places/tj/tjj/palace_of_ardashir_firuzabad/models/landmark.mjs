import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['cut'];

export const surfaces = {
  rubble: surface('wall', 'stone_sandstone_raw', 0.93),
  cut: surface('trim', 'stone_ashlar', 0.89),
  vault: surface('roof', 'stone_sandstone_raw', 0.93),
  plaster: surface('wall', 'plaster_lime', 0.96),
  floor: surface('foundation', 'earth_rammed', 0.97),
};

const colors = palette({
  rubble: 'b4a07b',
  crest: 'b5a380',
  warm: 'ae9670',
  shade: '8d7759',
  support: 'a78f69',
  face: 'b6a07b',
  vault: 'ae9674',
  repaired: 'c2a47d',
  cut: 'bfaa85',
  plaster: 'c0aa85',
  floor: 'ad9c7e',
  patch: '9e8c6d',
});
const {
  axis: [U, V],
  levelHeights,
} = JSON.parse(readFileSync(new URL('../palace-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const tones = [colors.warm, colors.crest, colors.support, colors.rubble];
const up = [0, 1, 0];
const down = [0, -1, 0];
const north = [0, 0, -1];
const south = [0, 0, 1];
const west = [-1, 0, 0];
const east = [1, 0, 0];
const TAU = 2 * Math.PI;

function poly(out, slot, pts, normal, color) {
  face(out, slot, pts.map(turn), turn(normal), color);
}

function grade(x, z) {
  const a = Math.max(-55, Math.min(55, Math.floor(z / 5) * 5));
  const side = x < 0 ? 0 : 2;
  const t = Math.min(1, Math.abs(x) / 25);
  const h = (q) => mix(levelHeights[q][1], levelHeights[q][side], t);
  return mix(h(a), h(a + 5), Math.max(0, Math.min(1, (z - a) / 5)));
}

function masonry(out, x0, x1, z0, z1, top, slot = 'rubble', color = colors.rubble, bottom) {
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const lower = corners.map(([x, z], i) => [
    x,
    bottom ?? Math.min(grade(x, z) - 0.54, (Array.isArray(top) ? top[i] : top) - 0.27),
    z,
  ]);
  const upper = corners.map(([x, z], i) => [x, Array.isArray(top) ? top[i] : top, z]);
  for (const [i, n] of [north, east, south, west].entries()) {
    const j = (i + 1) % 4;
    poly(out, slot, [lower[i], lower[j], upper[j], upper[i]], n, color);
  }
  poly(out, slot, [upper[0], upper[1], upper[2]], up, color);
  poly(out, slot, [upper[0], upper[2], upper[3]], up, color);
}

function noise(a, b, c) {
  return ((((a * 11939 + b * 17383 + c * 857 + a * b * 677 + 1357) % 997) + 997) % 997) / 997;
}

function erodedFace(out, point, normal, a, b, baseAt, crownAt, lod, seed) {
  const across = Math.max(2, Math.ceil((b - a) / (lod === 2 ? 1.64 : 0.86)));
  const tall = Math.max(
    2,
    Math.ceil((crownAt((a + b) / 2) - baseAt((a + b) / 2)) / (lod === 2 ? 1.81 : 1.03)),
  );
  const pts = Array.from({ length: tall + 1 }, (_, j) =>
    Array.from({ length: across + 1 }, (_, i) => {
      const u =
        mix(a, b, i / across) + (i === 0 || i === across ? 0 : (noise(i, j, seed) - 0.5) * 0.38);
      const frac = j / tall;
      const v =
        mix(baseAt(u), crownAt(u), frac) +
        (j === 0 || j === tall ? 0 : (noise(j, i, seed + 5) - 0.5) * 0.43);
      const knot = noise(i, j, seed + 12);
      return point(u, v, 0.035 + knot * knot * 0.074 + (j === tall ? 0.024 : 0));
    }),
  );
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < across; i++) {
      const A = pts[j][i],
        B = pts[j][i + 1],
        C = pts[j + 1][i + 1],
        D = pts[j + 1][i];
      const tint = noise(i, j, seed + 17);
      const color = colors.rubble.map((n, k) =>
        mix(n, tones[Math.floor(tint * tones.length)][k], 0.46),
      );
      poly(out, 'rubble', [A, B, C], normal, color);
      poly(out, 'rubble', [A, C, D], normal, tint > 0.45 ? color : colors.rubble);
    }
}

function ruin(out, x0, x1, z0, z1, top, lod, seed) {
  const across = x1 - x0 > z1 - z0;
  const a = across ? x0 : z0,
    b = across ? x1 : z1;
  const span = b - a;
  const count = Math.max(1, Math.ceil(span / [17, 10, 4, 2.8][lod]));
  const irregularity = [0.16, 0.31, 0.45, 0.69][lod];
  const levels = Array.from(
    { length: count + 1 },
    (_, i) => top + (noise(i, 3, seed) * 2 - 1) * irregularity,
  );
  const roofAt = (u) => {
    const v = ((u - a) * count) / span;
    const i = Math.min(count - 1, Math.floor(v));
    return mix(levels[i], levels[i + 1], v - i);
  };
  for (let i = 0; i < count; i++) {
    const start = mix(a, b, i / count),
      end = mix(a, b, (i + 1) / count);
    const h = levels[i],
      next = levels[i + 1],
      tone = tones[(i + seed) % tones.length];
    if (across) masonry(out, start, end, z0, z1, [h, next, next, h], 'rubble', tone);
    else masonry(out, x0, x1, start, end, [h, h, next, next], 'rubble', tone);
  }
  if (lod < 2 || span < 9) return;
  if (across) {
    erodedFace(
      out,
      (u, y, n) => [u, y, z0 - n],
      north,
      a,
      b,
      (u) => grade(u, z0) - 0.5,
      roofAt,
      lod,
      seed,
    );
    erodedFace(
      out,
      (u, y, n) => [u, y, z1 + n],
      south,
      a,
      b,
      (u) => grade(u, z1) - 0.5,
      roofAt,
      lod,
      seed + 7,
    );
  } else {
    erodedFace(
      out,
      (u, y, n) => [x0 - n, y, u],
      west,
      a,
      b,
      (u) => grade(x0, u) - 0.5,
      roofAt,
      lod,
      seed,
    );
    erodedFace(
      out,
      (u, y, n) => [x1 + n, y, u],
      east,
      a,
      b,
      (u) => grade(x1, u) - 0.5,
      roofAt,
      lod,
      seed + 7,
    );
  }
}

function roundProfile(cx, y, rx, ry, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = (Math.PI * i) / count;
    return [cx - rx * Math.cos(angle), y + ry * Math.sin(angle)];
  });
}

function barrel(out, cx, z0, z1, spring, rx, ry, lod, opts = {}) {
  const sideCount = [6, 8, 16, 24][lod];
  const inside = roundProfile(cx, spring, rx, ry, sideCount);
  const outside = roundProfile(
    cx,
    spring,
    rx + (opts.thickness ?? 0.83),
    ry + (opts.thickness ?? 0.83),
    sideCount,
  );
  const start = opts.start ?? 0,
    finish = opts.finish ?? sideCount;
  for (let i = start; i < finish; i++) {
    const [x, y] = inside[i],
      [nextX, nextY] = inside[i + 1];
    const [xx, yy] = outside[i],
      [nextXX, nextYY] = outside[i + 1];
    const vs = (z) => [
      [x, y, z],
      [nextX, nextY, z],
      [nextXX, nextYY, z],
      [xx, yy, z],
    ];
    const soft = opts.entrance ? colors.repaired : colors.vault;
    poly(
      out,
      'vault',
      [
        [x, y, z0],
        [nextX, nextY, z0],
        [nextX, nextY, z1],
        [x, y, z1],
      ],
      down,
      soft,
    );
    poly(
      out,
      'vault',
      [
        [xx, yy, z0],
        [nextXX, nextYY, z0],
        [nextXX, nextYY, z1],
        [xx, yy, z1],
      ],
      up,
      colors.crest,
    );
    poly(
      out,
      opts.entrance ? 'cut' : 'rubble',
      vs(z0),
      north,
      opts.entrance ? colors.cut : colors.rubble,
    );
    poly(out, 'rubble', vs(z1), south, colors.rubble);
  }
}

function openingWall(
  out,
  x0,
  x1,
  z0,
  z1,
  cx,
  low,
  spring,
  rx,
  ry,
  top,
  lod,
  { slot = 'rubble', color = colors.rubble, bottom, transposed = false } = {},
) {
  const convert = ([x, y, z]) => (transposed ? [z, y, x] : [x, y, z]);
  const emit = (mat, pts, n, tint) => poly(out, mat, pts.map(convert), convert(n), tint);
  const block = (a, b, y0, y1, h0, h1) =>
    transposed
      ? masonry(out, z0, z1, a, b, [h0, h0, h1, h1], slot, color, Math.min(y0, y1))
      : masonry(out, a, b, z0, z1, [h0, h1, h1, h0], slot, color, Math.min(y0, y1));
  const base = bottom ?? -1.5;
  if (x0 < cx - rx) block(x0, cx - rx, base, base, top, top);
  if (cx + rx < x1) block(cx + rx, x1, base, base, top, top);
  if (low > base + 0.02) block(cx - rx, cx + rx, base, base, low, low);
  const outline = roundProfile(cx, spring, rx, ry, [4, 6, 10, 14][lod]);
  for (const [[x, y], [xx, yy]] of pairs(outline)) {
    for (const [z, n] of [
      [z0, north],
      [z1, south],
    ])
      emit(
        slot,
        [
          [x, y, z],
          [xx, yy, z],
          [xx, top, z],
          [x, top, z],
        ],
        n,
        color,
      );
    emit(
      'cut',
      [
        [x, y, z0],
        [xx, yy, z0],
        [xx, yy, z1],
        [x, y, z1],
      ],
      down,
      colors.warm,
    );
  }
  emit(
    slot,
    [
      [cx - rx, top, z0],
      [cx + rx, top, z0],
      [cx + rx, top, z1],
      [cx - rx, top, z1],
    ],
    up,
    colors.crest,
  );
  for (const side of [-1, 1]) {
    const x = cx + side * rx;
    emit(
      'cut',
      [
        [x, low, z0],
        [x, spring, z0],
        [x, spring, z1],
        [x, low, z1],
      ],
      side < 0 ? east : west,
      colors.cut,
    );
  }
}

function dome(
  out,
  cx,
  cz,
  lod,
  { radius = 7.3, hole = 2.8, rise = 6.3, base = 13.4, seed = 0, openWing = false } = {},
) {
  const count = [8, 20, 32, 48][lod],
    steps = [2, 4, 9, 13][lod];
  const startRadius = radius + 0.56;
  const lip = (0.5 + seed * 0.24) * rise;
  const end = Math.acos(hole / radius);
  const angle = (i) => (i * TAU) / count + Math.PI / 4;
  const point = (a, k, outer, j) => {
    const frac = k / steps,
      phase = frac * end;
    const scar =
      0.062 * Math.sin(a * 3 + 0.36 * seed) +
      0.047 * Math.sin(a * 7 + seed) +
      (noise(j, 4, seed) - 0.5) * 0.027;
    const breakAngle = openWing ? Math.max(0, Math.sin(a + 0.44)) : 0;
    const rad = (outer ? startRadius : radius) * Math.cos(phase) + scar * frac;
    const y =
      base +
      (outer ? 0.5 : 0) +
      (rise - lip * breakAngle) * Math.sin(phase) +
      frac * frac * (lod ? scar * 2.7 : scar);
    return [cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad];
  };
  for (let j = 0; j < count; j++) {
    const a = angle(j),
      b = angle(j + 1),
      mid = (a + b) / 2;
    const ray = [Math.cos(mid), 0, Math.sin(mid)];
    const inner = ray.map((p) => -p);
    for (let k = 0; k < steps; k++) {
      const P = (a0, step, outer, i) => point(a0, step, outer, i % count);
      poly(
        out,
        'vault',
        [P(a, k, true, j), P(b, k, true, j + 1), P(b, k + 1, true, j + 1), P(a, k + 1, true, j)],
        [ray[0], 0.3, ray[2]],
        colors.vault,
      );
      poly(
        out,
        'vault',
        [
          P(a, k, false, j),
          P(b, k, false, j + 1),
          P(b, k + 1, false, j + 1),
          P(a, k + 1, false, j),
        ],
        [inner[0], -0.3, inner[2]],
        colors.shade,
      );
    }
    poly(
      out,
      'vault',
      [
        point(a, steps, true, j),
        point(b, steps, true, (j + 1) % count),
        point(b, steps, false, (j + 1) % count),
        point(a, steps, false, j),
      ],
      up,
      colors.crest,
    );
  }
  // Four squinch corners transition from a rectangular room to the circular shell.
  const q = radius + 0.59,
    outer = q + 0.56;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const p0 = [cx + s * q, base - 3.6, cz + t * q];
      const p1 = [cx + s * q, base + 0.2, cz];
      const p2 = [cx, base + 0.2, cz + t * q];
      poly(out, 'plaster', [p0, p1, p2], [-s, -0.5, -t], colors.plaster);
      poly(
        out,
        'rubble',
        [[cx + s * outer, base + 0.65, cz + t * outer], p1, p2],
        up,
        colors.crest,
      );
    }
}

function iwan(out, lod) {
  const l = -6.4,
    r = 6.3;
  const front = -50.9,
    rear = -20.6;
  const spring = 4.1;
  masonry(out, -10, l, front, rear, spring, 'rubble', colors.warm);
  masonry(out, r, 10, front, rear, spring, 'rubble', colors.rubble);
  masonry(out, -11.2, -6.6, front + 1.2, -44.5, [7.4, 8.4, 8, 7.3], 'rubble', colors.rubble);
  masonry(out, 6.5, 11, front + 0.6, -45.6, [8.2, 6.8, 7.2, 8.4], 'rubble', colors.crest);
  if (lod > 0) {
    for (const side of [-1, 1]) {
      const [xa, xb] = side < 0 ? [-10, -6.74] : [6.7, 10.1];
      ruin(out, xa, xb, front, front + 3.35, 8.48, lod, side + 3);
      const mid = (xa + xb) / 2;
      masonry(out, xa, mid, front + 0.15, front + 1.58, 9.65 + side * 0.25, 'rubble', colors.crest);
      masonry(out, mid, xb, front + 0.3, front + 1.18, 8.32 - side * 0.25, 'rubble', colors.rubble);
    }
  }
  if (lod > 1) {
    const crown = (x) => 4.1 + 7.96 * Math.sqrt(Math.max(0, 1 - (x / 7.37) * (x / 7.37)));
    const edges = [-7.22, -5.89, -4.65, -3.34, -1.75, -0.04, 1.51, 3.47, 5.12, 6.63, 7.2];
    for (const [[x, next], i] of pairs(edges).map((range, i) => [range, i])) {
      const a = crown(x) - 0.05,
        b = crown(next) - 0.05;
      const y = a + 0.22 + noise(i, 9, 4) * 0.82,
        h = b + 0.22 + noise(i + 1, 9, 4) * 0.82;
      poly(
        out,
        'rubble',
        [
          [x, a, front + 0.06],
          [next, b, front + 0.06],
          [next, h, front + 0.19],
          [x, y, front + 0.19],
        ],
        north,
        tones[i % 4],
      );
      poly(
        out,
        'rubble',
        [
          [x, y, front + 0.19],
          [next, h, front + 0.19],
          [next, b, front + 1.18],
          [x, a, front + 1.18],
        ],
        up,
        colors.crest,
      );
    }
  }
  barrel(out, 0, front + 0.1, -40.2, spring, 6.32, 6.91, lod, { entrance: true, thickness: 1.05 });
  barrel(out, 0, -40.2, rear, spring, 6.32, 6.91, lod, { thickness: 1.07 });
  openingWall(out, -6.37, 6.27, rear, -18.75, 0.25, -0.81, 3.83, 1.33, 1.23, 5.22, lod, {
    slot: 'plaster',
    color: colors.plaster,
    bottom: -1.07,
  });
  openingWall(out, -6.37, 6.27, rear, -18.75, 0.22, 5.22, 7.03, 1.01, 0.78, 11.31, lod, {
    slot: 'plaster',
    color: colors.plaster,
    bottom: 5.22,
  });
  poly(
    out,
    'floor',
    [
      [l + 0.12, -5.65, front - 1.9],
      [r - 0.12, -5.65, front - 1.9],
      [r - 0.12, -0.84, rear],
      [l + 0.12, -0.84, rear],
    ],
    up,
    colors.floor,
  );
  if (lod > 0) {
    for (let i = 0; i < 5; i++) {
      const z = front - 3.4 + i * 0.56,
        y = -6.5 + i * 0.17;
      masonry(out, -5.65, 5.4, z, z + 0.6, y, 'cut', colors.cut, y - 0.36);
    }
  }
}

function domeHalls(out, lod) {
  const front = -19.2,
    rear = -1.65;
  for (const [index, cx] of [-18.2, 0, 17.65].entries()) {
    const left = cx - 8.45,
      right = cx + 8.45,
      z = -10.25;
    const high = index === 0 ? 11.4 : 13.05;
    if (index !== 1)
      openingWall(out, left, right, front, front + 1.38, cx, -1, 4, 2.65, 1.7, high, lod, {
        bottom: -2.75,
      });
    const ceiling = index === 0 ? 12 : 13.2;
    for (const side of [-1, 1]) {
      const x = cx + side * 8.21;
      if (index === 0 && side < 0) {
        masonry(out, x - 0.7, x + 0.7, front, rear, ceiling, 'rubble', colors.rubble);
      } else {
        openingWall(
          out,
          front + 0.46,
          rear - 0.45,
          x - 0.69,
          x + 0.69,
          -10.1,
          -0.77,
          4.28,
          2.2,
          1.9,
          ceiling,
          lod,
          { bottom: -2.65, transposed: true },
        );
      }
    }
    openingWall(
      out,
      left,
      right,
      rear - 0.15,
      rear + 1.32,
      cx,
      -0.49,
      4.15,
      index === 1 ? 2.8 : 1.76,
      1.7,
      ceiling,
      lod,
      { bottom: -1.83 },
    );
    dome(out, cx, z, lod, {
      radius: index === 0 ? 7.58 : 7.36,
      base: ceiling - 0.45,
      rise: index === 1 ? 6.32 : 5.88,
      hole: index === 0 ? 4.92 : 2.76,
      seed: index,
      openWing: index === 0,
    });
  }
  if (lod > 0) {
    for (const x of [-26.26, -10.24, 8.55, 25.04]) {
      masonry(out, x - 0.34, x + 0.34, -1.48, -0.61, 10.5, 'plaster', colors.plaster, 1.34);
      masonry(out, x - 0.54, x + 0.54, -1.6, -0.46, 10.52, 'cut', colors.cut, 10.23);
    }
  }
}

function approachWings(out, lod) {
  for (const side of [-1, 1]) {
    const X = (x) => side * x;
    const bounds = (a, b) => (side < 0 ? [X(b), X(a)] : [X(a), X(b)]);
    const [wall0, wall1] = bounds(25, 26.6),
      [wing0, wing1] = bounds(9.12, 24.8);
    ruin(out, wall0, wall1, -49.1, -19.5, side < 0 ? 8.6 : 6.7, lod, side + 3);
    ruin(out, wing0, wing1, -51.3, -48.5, side < 0 ? 4.95 : 2.6, lod, side + 2);
    for (const [z, h] of [
      [-42.7, side < 0 ? 9.3 : 6.4],
      [-31.5, side < 0 ? 10.3 : 7.6],
      [-21.4, 9.9],
    ]) {
      ruin(out, wing0, wing1, z, z + 1.61, h, lod, Math.abs(Math.round(z)) + side + 2);
    }
    for (const [a, b, h] of [
      [-48.5, -42.6, 6.1],
      [-41.4, -33.2, 7.2],
      [-30.1, -21.6, 8.25],
    ]) {
      const [x0, x1] = bounds(22.65, 25.2);
      ruin(out, x0, x1, a, b, h, lod, Math.floor(-a) + side + 2);
    }
    if (lod > 0) {
      const [a, b] = bounds(19.6, 24.67);
      const n = [6, 8, 16, 24][lod];
      barrel(out, (a + b) / 2, -41.2, -34.7, 3.68, (b - a) / 2, 2.2, lod, {
        start: side < 0 ? 0 : n / 2,
        finish: side < 0 ? n / 2 : n,
      });
      barrel(out, (a + b) / 2, -30.1, -22.17, 5.22, (b - a) / 2, 2.4, lod, {
        start: side < 0 ? 0 : n / 2,
        finish: side < 0 ? n / 2 : n,
      });
    }
  }
}

function court(out, lod) {
  const left = -26.5,
    right = 26.6,
    back = 55.18;
  ruin(out, left, left + 2.9, -0.02, back, 10.15, lod, 1);
  ruin(out, right - 2.62, right, -0.03, back, 8.5, lod, 3);
  ruin(out, left + 2.9, -3.9, back - 2.72, back, 7.22, lod, 4);
  ruin(out, 3.6, right - 2.62, back - 2.72, back, 6.45, lod, 4);
  openingWall(out, -3.9, 3.6, back - 2.72, back, -0.18, 0.16, 3.39, 1.57, 1.64, 6.38, lod, {
    bottom: -0.55,
  });
  poly(
    out,
    'floor',
    [
      [-14.3, 0.3, 8],
      [14.33, 0.3, 8],
      [14.33, 0.3, 44.13],
      [-14.3, 0.3, 44.13],
    ],
    up,
    colors.floor,
  );
  const partitions = [4.3, 15.5, 29.25, 43.7, 51.04];
  for (let i = 0; i < partitions.length; i++) {
    const z = partitions[i];
    const end = i === 0 ? -13.32 : i === 4 ? -11.22 : -14.08;
    ruin(out, left + 2.85, end, z, z + 1.85, [7.58, 7.9, 5.9, 6.7, 5.85][i], lod, 12 + i);
    ruin(out, -end + 0.12, right - 2.55, z, z + 1.9, [7.03, 8.2, 7.17, 6.66, 4.49][i], lod, 31 + i);
  }
  for (const s of [-1, 1]) {
    const a = s < 0 ? -15.53 : 13.53,
      b = a + 2.0;
    openingWall(out, 8, 45.15, a, b, 15.0, 0.28, 3.13, 2.34, 1.95, 6.35, lod, {
      bottom: -0.75,
      transposed: true,
    });
    openingWall(out, 19.8, 46.2, a + 0.05, b - 1.65, 35.5, 0.32, 3.18, 2.3, 1.8, 7.2, lod, {
      bottom: -0.75,
      transposed: true,
    });
    if (lod > 0) {
      const x = s * 19.39;
      const n = [6, 8, 16, 24][lod];
      barrel(out, x, 17.35, 26.8, 4.25, 3.98, 3.36, lod, {
        start: s < 0 ? 0 : n / 2,
        finish: s < 0 ? n / 2 : n,
      });
      barrel(out, x, 31.14, 42.62, 4.63, 4.02, 3.3, lod, {
        start: s < 0 ? 0 : n / 2,
        finish: s < 0 ? n / 2 : n,
      });
    }
  }
}

function facingDetails(out, lod) {
  for (const side of [-1, 1]) {
    for (const z of [-44.3, -36.6, -27.8, -15.2, -6.9, 7.9, 17.3, 26.65, 36.7, 47.15]) {
      const x = side * (z < 0 ? 26.57 : 26.59),
        x0 = x - (side > 0 ? 0.26 : 0.37),
        x1 = x + (side > 0 ? 0.38 : 0.24);
      masonry(out, x0, x1, z - 0.61, z + 0.61, z < 0 ? 6.2 : 7.1, 'cut', colors.cut);
    }
  }
  if (lod < 2) return;
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const z = -48 + i * 13.42 + (i % 2 ? 0.32 : 0);
      const wall = side * (26.6 - 0.012 * (i % 2));
      const tint = tones[(i + (side + 1)) % 4];
      for (let n = 0; n < (lod === 2 ? 6 : 16); n++) {
        const dz = ((n * 43 + i * 31) % 100) * 0.035;
        const y = 1.02 + ((n * 73 + i * 19) % 113) * 0.041 + Math.max(-3.2, grade(wall, z));
        const length = 0.19 + (n % 5) * 0.13;
        const dy = 0.11 + (n % 4) * 0.095;
        poly(
          out,
          'rubble',
          [
            [wall + side * 0.045, y, z + dz],
            [wall + side * 0.045, y, z + dz + length],
            [wall + side * 0.045, y + dy, z + dz + length - 0.08],
            [wall + side * 0.045, y + dy * 0.92, z + dz + 0.04],
          ],
          side > 0 ? east : west,
          tint,
        );
      }
    }
  const segments = lod === 2 ? 16 : 24;
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * i) / segments,
      b = (Math.PI * (i + 1)) / segments;
    const rim = (theta, dr, y, z) => [
      -(6.32 + dr) * Math.cos(theta),
      4.1 + (6.91 + dr) * Math.sin(theta) + y,
      z,
    ];
    poly(
      out,
      'cut',
      [
        rim(a + 0.009, 0.04, 0, -50.86),
        rim(b - 0.009, 0.04, 0, -50.86),
        rim(b - 0.026, 0.83, 0, -50.83),
        rim(a + 0.019, 0.83, 0, -50.83),
      ],
      north,
      i % 3 ? colors.cut : colors.repaired,
    );
  }
}

function assemble(out, lod) {
  iwan(out, lod);
  domeHalls(out, lod);
  approachWings(out, lod);
  court(out, lod);
  if (lod > 0) facingDetails(out, lod);
}

export const buildSkyline = layered(outward(function buildSkyline(out) {
  iwan(out, 0);
  for (const [index, x] of [-18.2, 0, 17.65].entries()) {
    const base = index ? 12.65 : 11.59;
    masonry(out, x - 8.3, x - 7.2, -19.1, -1.1, base, 'rubble', colors.rubble);
    masonry(out, x + 7.2, x + 8.3, -19.1, -1.1, base, 'rubble', colors.rubble);
    if (index) {
      masonry(out, x - 6.8, x - 2.4, -2.6, -1.15, base, 'rubble', colors.rubble);
      masonry(out, x + 2.4, x + 6.8, -2.6, -1.15, base, 'rubble', colors.crest);
    }
    dome(out, x, -10.25, 0, {
      base,
      radius: 7.36,
      openWing: index === 0,
      hole: index === 0 ? 5 : 2.8,
      seed: index,
    });
  }
  for (const sign of [-1, 1]) {
    const a = sign < 0 ? -26.5 : 23.8,
      b = a + 2.7;
    masonry(out, a, b, -49.2, -19.1, sign < 0 ? 8.1 : 6.5);
    masonry(out, a, b, -1.05, 55.18, sign < 0 ? 10.1 : 8.5);
    const low = sign < 0 ? -23.7 : 10.8,
      high = low + 12.9;
    masonry(out, low, high, -50.5, -46.5, sign < 0 ? 5.25 : 3.6);
    masonry(out, low, high, -36.1, -32.5, 8.15);
    masonry(out, low, high, 44.05, 48.2, 6.35);
  }
  masonry(out, -23.8, -2.7, 52.45, 55.18, 7.2);
  masonry(out, 2.7, 23.8, 52.45, 55.18, 6.45);
  poly(
    out,
    'floor',
    [
      [-14.3, 0.3, 8],
      [14.33, 0.3, 8],
      [14.33, 0.3, 44.13],
      [-14.3, 0.3, 44.13],
    ],
    up,
    colors.floor,
  );
}, { ground: ['floor'], grade: -7, maxTriangles: 1000 }), { over: LAYERS });
export const buildDistrict = layered(outward(function buildDistrict(out) {
  assemble(out, 1);
}, { ground: ['floor'], grade: -7, maxTriangles: 4000 }), { over: LAYERS });
export const buildStreet = layered(outward(function buildStreet(out) {
  assemble(out, 2);
}, { ground: ['floor'], grade: -7, maxTriangles: 16000 }), { over: LAYERS });
export const buildCloseup = layered(outward(function buildCloseup(out) {
  assemble(out, 3);
}, { ground: ['floor'], grade: -7 }), { over: LAYERS });
export const buildMaster = outward(function buildMaster(out) {
  buildCloseup(out);
}, { ground: ['floor'], grade: -7 });
