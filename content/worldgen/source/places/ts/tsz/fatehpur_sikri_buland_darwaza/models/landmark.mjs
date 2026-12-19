import {
  facade,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../gate-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.83 },
  lining: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  step: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 1 },
};
const F = facade(plan.center, plan.axis);
const red = [0.549, 0.261, 0.155],
  pink = [0.66, 0.36, 0.221],
  ochre = [0.643, 0.384, 0.215],
  cream = [0.783, 0.661, 0.478],
  shell = [0.354, 0.182, 0.115];
const path = [0.467, 0.332, 0.236],
  rose = [0.686, 0.415, 0.283],
  light = [0.726, 0.604, 0.398];
const baseY = 1.59,
  lobbyY = 2.26,
  roof = baseY + 33.06,
  frontY = baseY + 35.52;
const xz = ([x, , z]) => [x, z];
const lerp = (a, b, t) => a + (b - a) * t;
const shade = (c, t) => c.map((x) => x * t);
function noise(key) {
  let x = Math.imul(89317 + key, 0x6eed0e9d);
  x = Math.imul(x ^ (x >>> 13), 0x3b9aca07);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967295;
}
const tint = (c, i, lo = 0.86, hi = 1.11) => shade(c, lerp(lo, hi, noise(i)));
const box = (o, s, a, b, y, h, d, e, c, bottom = false) =>
  fbox(o, s, F, a, b, y, h, d, e, c, { bottom });
const front = (d, s = 1) =>
  facade(
    xz(F.P(0, 0, d)),
    F.along.map((q) => q * s),
  );
const uFrame = (a, b) => wallFace(xz(F.P(a[0], 0, a[1])), xz(F.P(b[0], 0, b[1])));
const interval = (n, a, b) => Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1)));

function rectangle(out, slot, W, a, b, y, h, d, c) {
  quad4(out, slot, W.P(a, y, d), W.P(b, y, d), W.P(b, h, d), W.P(a, h, d), c);
}
function trimRect(out, W, a, b, y, h, d, w, c) {
  rectangle(out, 'marble', W, a, a + w, y, h, d, c);
  rectangle(out, 'marble', W, b - w, b, y, h, d, c);
  rectangle(out, 'marble', W, a + w, b - w, y, y + w, d, c);
  rectangle(out, 'marble', W, a + w, b - w, h - w, h, d, c);
}
function ashlar(out, W, a, b, low, high, stage, key) {
  if (stage < 2) return;
  const count = Math.max(1, Math.round((high - low) / (stage === 2 ? 1.47 : 0.82)));
  for (let j = 0; j < count; j++) {
    const y = lerp(low, high, j / count),
      h = lerp(low, high, (j + 1) / count);
    for (let u = a, i = 0; u < b - 0.08; i++) {
      const seed = key + j * 573 + i * 193;
      const step =
        (stage === 2 ? 2.06 : 1.35) *
        (i === 0 && j % 2 ? 0.45 + 0.23 * noise(seed) : 0.71 + 0.56 * noise(seed));
      const v = Math.min(b, u + step);
      if (v - u > 0.13)
        rectangle(
          out,
          'sandstone',
          W,
          u + 0.015,
          v - 0.021,
          y + 0.016,
          h - 0.017,
          0.019 + 0.013 * noise(seed + 62),
          tint(red, seed, 0.84, 1.09),
        );
      u = v + 0.008;
    }
  }
}

function bands(out, W, a, b, y, span, stage) {
  const n = stage === 0 ? 1 : stage === 1 ? 2 : 4;
  for (let j = 0; j < n; j++) {
    const l = y + (span * j) / n,
      h = y + (span * (j + 1)) / n;
    fbox(
      out,
      j % 2 === 0 ? 'relief' : 'sandstone',
      W,
      a,
      b,
      l,
      h,
      -0.071,
      0.09 + 0.14 * (j % 2),
      j % 2 === 0 ? rose : pink,
      { bottom: true },
    );
  }
}
function rosette(out, W, u, y, r, d, stage, key) {
  if (stage < 2) return;
  const n = stage === 2 ? 8 : 15;
  const p = (a, s) => W.P(u + Math.cos(a) * s, y + Math.sin(a) * s, d);
  const c = tint(cream, key),
    p0 = W.P(u, y, d + 0.015);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n,
      m = (a + b) * 0.5;
    tri(out, 'marble', p0, p(a, r * 0.62), p(m, r), c);
    tri(out, 'marble', p0, p(m, r), p(b, r * 0.62), c);
  }
}

function portal(
  out,
  W,
  u,
  a,
  b,
  bottom,
  shoulder,
  top,
  rise,
  half,
  depth,
  stage,
  key,
  { bandsOn = true, clad = true } = {},
) {
  const l = u - half,
    r = u + half;
  if (a < l - 0.05) {
    fbox(out, 'sandstone', W, a, l, bottom, top, -depth, 0, tint(red, key));
    if (clad) ashlar(out, W, a + 0.03, l - 0.023, bottom + 0.07, top - 0.04, stage, key + 717);
  }
  if (b > r + 0.05) {
    fbox(out, 'sandstone', W, r, b, bottom, top, -depth, 0, tint(red, key + 607));
    if (clad) ashlar(out, W, r + 0.023, b - 0.027, bottom + 0.07, top - 0.04, stage, key + 471);
  }
  const points = pointedArch(half, rise, [2, 4, 6, 10][stage]),
    P = (x, y, d) => W.P(u + x, y, d);
  for (let i = 0; i < points.length - 1; i++) {
    const [x, q] = points[i],
      [z, h] = points[i + 1],
      y = shoulder + q,
      g = shoulder + h;
    const A = P(x, y, 0),
      B = P(z, g, 0),
      C = P(z, g, -depth),
      D = P(x, y, -depth);
    const c = tint(red, key + i * 713);
    quad4(out, 'sandstone', A, B, P(z, top, 0), P(x, top, 0), c);
    quad4(out, 'sandstone', C, D, P(x, top, -depth), P(z, top, -depth), shade(c, 0.91));
    const rings = stage < 2 ? 1 : stage === 2 ? 4 : 7;
    for (let j = 0; j < rings; j++) {
      const p = lerp(0, -depth, j / rings),
        d = lerp(0, -depth, (j + 1) / rings);
      quad4(
        out,
        'lining',
        P(z, g, p),
        P(x, y, p),
        P(x, y, d),
        P(z, g, d),
        tint(pink, key + i * 173 + j * 319, 0.82, 1.13),
      );
    }
    quad4(out, 'relief', P(x, top, 0), P(z, top, 0), P(z, top, -depth), P(x, top, -depth), rose);
    if (!bandsOn) continue;
    const mould = stage === 0 ? [0.25] : stage === 1 ? [0.29, 0.76] : [0.24, 0.51, 0.83];
    for (const [j, w] of mould.entries()) {
      const v = 1 + w / half,
        m = 1 + (mould[j - 1] ?? 0) / half,
        d = 0.09 + j * 0.054;
      quad4(
        out,
        j === 1 ? 'relief' : 'marble',
        P(x * m, shoulder + q * m, d),
        P(z * m, shoulder + h * m, d),
        P(z * v, shoulder + h * v, d),
        P(x * v, shoulder + q * v, d),
        j === 1 ? rose : cream,
      );
    }
  }
  if (bandsOn)
    for (const s of [-1, 1]) {
      const j = u + s * half,
        x = j + s * 0.43;
      fbox(
        out,
        'marble',
        W,
        Math.min(x, j),
        Math.max(x, j),
        bottom + 0.03,
        shoulder,
        -0.035,
        0.104,
        light,
      );
    }
}

function blindArch(out, W, u, a, b, y, head, top, half, stage, key) {
  fbox(out, 'lining', W, u - half, u + half, y, top, -0.99, -0.69, tint(shell, key));
  portal(out, W, u, a, b, y, head, top, (top - head) * 0.81, half, 0.69, stage, key, {
    clad: false,
  });
  if (stage !== 0) {
    const x = a + 0.25;
    trimRect(out, W, x, b - 0.25, y + 0.09, top - 0.047, 0.122, 0.12, tint(cream, key + 2));
    rosette(out, W, u, top - 0.42, 0.24, 0.13, stage, key + 67);
  }
}

function chamber(out, stage) {
  const rear = front(-11.78, -1);
  const width = 18.6,
    door = 3.47,
    spring = baseY + 6.9,
    rise = 4.52;
  portal(out, rear, 0, -width, width, baseY - 0.015, spring, roof, rise, door, 11.84, stage, 505);
  const rearPanel = front(-12.015, -1);
  const motif = stage === 0 ? false : true;
  if (motif) {
    for (const [i, u] of [-10.72, 10.72].entries()) {
      const y = baseY + 0.21,
        cap = baseY + 13.73,
        half = 3.39;
      // A shallow arcade at the courtyard side of the gate.
      const A = pointedArch(half, 4.35, stage === 3 ? 12 : 5);
      rectangle(out, 'lining', rearPanel, u - half, u + half, y, baseY + 7.51, 0.067, shell);
      for (let j = 0; j < A.length - 1; j++) {
        const [a, v] = A[j],
          [b, w] = A[j + 1],
          p = (x, h) => rearPanel.P(u + x, h, 0.073);
        tri(
          out,
          'lining',
          p(0, baseY + 7.5),
          p(b, baseY + 7.51 + w),
          p(a, baseY + 7.51 + v),
          shade(shell, 0.86),
        );
      }
      trimRect(out, rearPanel, u - half - 1.08, u + half + 1.08, y, cap, 0.088, 0.18, cream);
      for (const y of [baseY + 15.93, baseY + 21.1, baseY + 25.68]) {
        trimRect(out, rearPanel, u - 4.21, u + 4.21, y, y + 2.9, 0.089, 0.17, cream);
        rosette(
          out,
          rearPanel,
          u,
          y + 1.45,
          0.65,
          0.121,
          stage,
          719 + i * 131 + Math.floor(y * 50),
        );
      }
    }
    trimRect(out, rearPanel, -4.94, 4.94, baseY + 0.12, baseY + 13.67, 0.1, 0.29, cream);
    bands(out, rearPanel, -18.54, 18.54, baseY + 27.78, 1.24, stage);
    bands(out, rearPanel, -18.54, 18.54, baseY + 31.71, 0.52, stage);
    for (const [i, u] of [-17.74, -5.86, 5.86, 17.74].entries()) {
      fbox(
        out,
        'relief',
        rearPanel,
        u - 0.37,
        u + 0.37,
        baseY + 0.13,
        baseY + 27.81,
        -0.12,
        0.28,
        tint(rose, i * 113),
      );
      for (const l of [-1, 1]) {
        rectangle(
          out,
          'marble',
          rearPanel,
          u + l * 0.25 - 0.064,
          u + l * 0.25 + 0.064,
          baseY + 1.28,
          baseY + 26.87,
          0.295,
          tint(light, i * 151 + l * 29),
        );
      }
    }
  }
  // The central daylight passage climbs gently from the actual court threshold to the landing.
  const p = (u, y, d) => F.P(u, y, d);
  quad4(
    out,
    'step',
    p(-3.38, lobbyY, 10.48),
    p(3.38, lobbyY, 10.48),
    p(3.38, baseY, -12.13),
    p(-3.38, baseY, -12.13),
    path,
  );

  const facade = front(10.08);
  const side = 13.56,
    y = baseY + 0.13,
    target = baseY + 17.97;
  portal(out, facade, 0, -side, side, y, target, frontY, 11.7, 8.37, 10.02, stage, 884);
  if (stage > 0) {
    for (const t of [1, 2]) {
      trimRect(
        out,
        facade,
        -side + 0.81 * t,
        side - 0.81 * t,
        baseY + 0.44 + 0.29 * t,
        frontY - 0.92 - 0.71 * t,
        0.15 + 0.033 * t,
        0.28,
        cream,
      );
    }
    for (const u of [-10.57, 10.57]) {
      for (const v of [baseY + 5.01, baseY + 11.72, baseY + 28.91])
        rosette(out, facade, u, v, 0.88, 0.21, stage, Math.floor(v * 131 + u * 191));
      trimRect(out, facade, u - 1.45, u + 1.45, baseY + 1.77, baseY + 4.16, 0.099, 0.24, light);
    }
    bands(out, facade, -side, side, frontY - 2.33, 0.93, stage);
    for (const [i, u] of interval(stage === 1 ? 12 : 21, -12.7, 12.7).entries()) {
      const c = tint(ochre, i * 72);
      fbox(out, 'relief', facade, u - 0.23, u + 0.23, frontY - 1.34, frontY - 0.34, -0.03, 0.3, c);
    }
  }
}

function shoulders(out, stage) {
  const east = [
    [13.54, 10.04],
    [19.88, 4.92],
    [19.95, 2.13],
    [18.62, -11.42],
    [13.5, -11.56],
  ];
  const west = east.map(([u, d]) => [-u, d]).reverse();
  for (const [i, profile] of [east, west].entries()) {
    const loop = outwardRing(profile.map(([u, d]) => xz(F.P(u, 0, d))));
    const top = baseY + 29.37;
    for (let k = 0; k < loop.length; k++) {
      const a = loop[k],
        b = loop[(k + 1) % loop.length],
        W = wallFace(a, b);
      const wide = W.length;
      if (wide > 6.94 && wide < 10.2 && W.normal[1] > 0.39) {
        const u = wide * 0.51,
          b0 = baseY + 0.14,
          turn = baseY + 8.6,
          peak = baseY + 13.67;
        blindArch(out, W, u, 0, wide, b0, baseY + 5.24, peak, 2.51, stage, 871 + i * 311);
        blindArch(out, W, u, 0, wide, peak, baseY + 20.6, top, 2.19, stage, 917 + i * 517);
        if (stage > 0) {
          for (const q of [-1, 0, 1]) {
            const off = u + q * 1.16,
              y = peak + 0.65;
            rectangle(out, 'lining', W, off - 0.4, off + 0.4, y, y + 1.63, 0.159, shell);
            trimRect(out, W, off - 0.51, off + 0.51, y - 0.11, y + 1.76, 0.176, 0.1, cream);
          }
          bands(out, W, 0, wide, turn + 0.4, 0.34, stage);
        }
      } else {
        rectangle(out, 'sandstone', W, 0, wide, baseY - 0.52, top, 0, tint(red, i * 311 + k * 811));
        if (wide > 1)
          ashlar(out, W, 0.03, wide - 0.035, baseY + 0.06, top - 0.05, stage, i * 611 + k * 457);
        if (stage > 0) bands(out, W, 0.03, wide - 0.03, top - 2.04, 0.66, stage);
      }
    }
    // The chamfered front wall is capped by an open chapel silhouette, not by reconstructed decks.
    const t = loop.map(([x, z]) => [x, top, z]);
    for (let q = 1; q + 1 < t.length; q++) tri(out, 'relief', t[0], t[q], t[q + 1], pink);
  }
}

function stairs(out, stage) {
  const { landing, foot, bottom } = plan.southGradeFit;
  const start = 9.43,
    w = 12.99,
    outer = 20.13;
  box(out, 'step', -w, w, bottom - 1.02, lobbyY, start, landing, path);
  const n = [3, 9, 22, 42][stage];
  for (let i = 0; i < n; i++) {
    const f0 = i / n,
      f1 = (i + 1) / n,
      a = lerp(landing, foot, f0),
      b = lerp(landing, foot, f1);
    const W0 = lerp(w, outer, f0),
      W1 = lerp(w, outer, f1);
    const y = lerp(lobbyY, bottom, f0);
    const p = (u, h, d) => F.P(u, h, d),
      c = tint(path, i * 317, 0.92, 1.12),
      low = bottom - 1.16;
    quad4(out, 'step', p(-W1, low, b), p(W1, low, b), p(W1, y, b), p(-W1, y, b), c);
    quad4(out, 'step', p(-W1, y, b), p(W1, y, b), p(W0, y, a), p(-W0, y, a), shade(c, 1.08));
    quad4(
      out,
      'sandstone',
      p(-W0, low, a),
      p(-W1, low, b),
      p(-W1, y, b),
      p(-W0, y, a),
      tint(red, i * 89),
    );
    quad4(
      out,
      'sandstone',
      p(W1, low, b),
      p(W0, low, a),
      p(W0, y, a),
      p(W1, y, b),
      tint(red, i * 191),
    );
  }
  for (const [i, s] of [-1, 1].entries()) {
    const a = s < 0 ? -outer : w,
      b = s < 0 ? -w : outer;
    const start = 9.43;
    box(
      out,
      'sandstone',
      a,
      b,
      bottom - 0.81,
      lobbyY + 0.34,
      start,
      landing - 0.04,
      tint(red, i * 39),
    );
    if (stage > 0) {
      bands(out, front(landing - 0.03), a, b, lobbyY + 0.27, 0.22, stage);
      for (let k = 0; k < 5; k++) {
        const u = lerp(a + 0.39, b - 0.42, (k + 0.5) / 5);
        fbox(
          out,
          'relief',
          front(landing - 0.03),
          u - 0.13,
          u + 0.13,
          lobbyY + 0.37,
          lobbyY + 0.94,
          -0.53,
          0.04,
          tint(red, i * 61 + k * 93),
        );
      }
    }
  }
}

function southApron(out) {
  const { rows } = plan.southGradeFit;
  const apron = [0.407, 0.334, 0.232],
    bank = [0.418, 0.365, 0.266];
  const p = (r, column) => F.P(r.offsets[column], r.heights[column], r.d);
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    for (let j = 0; j < 3; j++) {
      const color = j === 1 ? apron : bank;
      tri(out, 'step', p(a, j), p(b, j), p(b, j + 1), color);
      tri(out, 'step', p(a, j), p(b, j + 1), p(a, j + 1), color);
    }
  }
}

function kiosk(out, u, d, base, s, stage, key) {
  const center = xz(F.P(u, 0, d)),
    sides = [4, 7, 10, 15][stage];
  const cap = base + s * 1.37;
  lathe(
    out,
    'relief',
    center,
    [
      [base, s * 0.98, s * 0.98],
      [base + 0.29, s * 0.98, s * 0.98],
    ],
    sides,
    tint(pink, key),
    { capTop: true },
  );
  const posts = stage === 0 ? 2 : stage === 1 ? 4 : 8;
  for (let i = 0; i < posts; i++) {
    const a = (Math.PI * 2 * i) / posts,
      h = u + Math.cos(a) * s * 0.76,
      z = d + Math.sin(a) * s * 0.76,
      w = s * 0.094;
    box(
      out,
      'relief',
      h - w,
      h + w,
      base + 0.13,
      cap + 0.021,
      z - w,
      z + w,
      tint(rose, key + i * 78),
    );
  }
  const r = s * 0.96;
  const dome =
    stage === 0
      ? [
          [cap, r],
          [cap + s * 0.77, r * 0.6],
          [cap + s * 1.05, 0],
        ]
      : stage === 1
        ? [
            [cap, r],
            [cap + s * 0.24, r],
            [cap + s * 0.65, r * 0.73],
            [cap + s * 0.93, r * 0.28],
            [cap + s * 1.02, 0.018],
          ]
        : [
            [cap, r],
            [cap + s * 0.18, r * 1.03],
            [cap + s * 0.36, r * 0.92],
            [cap + s * 0.63, r * 0.7],
            [cap + s * 0.81, r * 0.45],
            [cap + s * 0.98, r * 0.17],
            [cap + s * 1.02, 0.018],
          ];
  lathe(
    out,
    'marble',
    center,
    dome.map(([y, r]) => [y, r, r]),
    sides,
    tint(light, key + 17),
    { capTop: true },
  );
  if (stage > 0) {
    const y = cap + s * 0.96;
    lathe(
      out,
      'relief',
      center,
      [
        [y, 0.136, 0.136],
        [y + s * 0.25, 0.112, 0.112],
        [y + s * 0.44, 0, 0],
      ],
      sides,
      tint(rose, key + 72),
    );
  }
}

function crown(out, stage) {
  const frontWall = front(10.19);
  bands(out, frontWall, -13.41, 13.41, frontY - 0.54, 0.99, stage);
  const offsets =
    stage === 0 ? [-15.83, -8.36, 0, 8.36, 15.83] : [-15.84, -10.75, -5.54, 0, 5.54, 10.75, 15.84];
  for (const [i, u] of offsets.entries()) {
    const top = Math.abs(u) > 13 ? baseY + 29.33 : frontY - 0.04;
    kiosk(
      out,
      u,
      Math.abs(u) > 13 ? 4.61 : 6.95,
      top,
      Math.abs(u) > 13 ? 1.42 : 1.33 + 0.47 * (1 - Math.abs(u) / 12),
      stage,
      715 + i * 421,
    );
  }
  const rear =
    stage === 1 ? [-15, -7.53, 0, 7.53, 15] : [-15, -11.3, -7.53, -3.75, 0, 3.75, 7.53, 11.3, 15];
  if (stage > 0)
    for (const [i, u] of rear.entries()) {
      const scale = Math.abs(u) > 12 ? 0.82 : 1.05 + 0.53 * (1 - Math.abs(u) / 13);
      kiosk(out, u, -10.18, roof - 0.055, scale, stage, 891 + i * 157);
    }
  for (const [i, u] of [-13.48, 13.48, -19.48, 19.48].entries()) {
    const d = i < 2 ? 10.01 : 4.74,
      center = xz(F.P(u, 0, d)),
      r = i < 2 ? 0.51 : 0.49;
    const top = (i < 2 ? frontY : baseY + 29.37) + 1.3;
    lathe(
      out,
      'relief',
      center,
      [
        [baseY + 0.003, r * 1.1, r * 1.1],
        [top - 1.2, r, r],
        [top - 0.84, r * 1.18, r * 1.18],
        [top, 0, 0],
      ],
      stage === 0 ? 5 : stage === 1 ? 7 : 11,
      tint(rose, i * 831),
    );
    if (stage > 1) {
      for (let y = baseY + 7.11; y < top - 2.2; y += 7.28)
        lathe(
          out,
          'marble',
          center,
          [
            [y, r * 1.081, r * 1.081],
            [y + 0.24, r * 1.085, r * 1.085],
          ],
          10,
          cream,
          { capTop: false },
        );
    }
  }
}

function build(out, stage) {
  southApron(out);
  stairs(out, stage);
  chamber(out, stage);
  shoulders(out, stage);
  crown(out, stage);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
