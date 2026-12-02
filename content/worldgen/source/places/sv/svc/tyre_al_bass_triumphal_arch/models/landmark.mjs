import {
  facade,
  fbox,
  lathe,
  quad4,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../arch-plan.json' with { type: 'json' };

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  core: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  worn: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  cut: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
};
const W = facade(site.center, site.axis);
const half = site.width / 2 - 0.085,
  depth = site.depth / 2 - 0.08;
const ground = site.base,
  buried = site.minPerimeter - 0.53;
const spanCenter = -0.84,
  opening = 3.96,
  spring = ground + 7.44,
  architrave = ground + 14.69,
  eaves = ground + 16.72,
  peak = ground + 18.14;
const mortar = [0.399, 0.286, 0.174],
  ochre = [0.572, 0.426, 0.266],
  stone = [0.645, 0.494, 0.32],
  pale = [0.71, 0.569, 0.388],
  brick = [0.604, 0.462, 0.282];
const lerp = (a, b, t) => a + (b - a) * t;
const scale = (c, x) => c.map((v) => v * x);
function random(key) {
  let x = Math.imul(key + 9619, 0x6eed0e9d);
  x = Math.imul(x ^ (x >>> 13), 0x3b9aca07);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967295;
}
const tint = (c, key, min = 0.84, max = 1.14) => scale(c, lerp(min, max, random(key)));
const base = (out, slot, u0, u1, y0, y1, d0, d1, c, bottom = false) =>
  fbox(out, slot, W, u0, u1, y0, y1, d0, d1, c, { bottom });
const p3 = (u, v, d) => W.P(u, v, d);
const xz = ([x, , z]) => [x, z];
const west = facade(
  xz(p3(0, 0, -depth)),
  W.along.map((n) => -n),
);
const east = facade(xz(p3(0, 0, depth)), W.along);
const north = facade(
  xz(p3(half, 0, 0)),
  W.normal.map((n) => -n),
);
const south = facade(xz(p3(-half, 0, 0)), W.normal);

function blocks(out, F, lo, hi, y0, y1, stage, seed, slot = 'block', c = stone) {
  if (stage < 2) return;
  const rows = Math.max(1, Math.round((y1 - y0) / (stage === 2 ? 0.98 : 0.56)));
  const width = stage === 2 ? 1.6 : 1.02;
  for (let j = 0; j < rows; j++) {
    const y = lerp(y0, y1, j / rows),
      h = lerp(y0, y1, (j + 1) / rows);
    for (let u = lo, i = 0; u < hi - 0.054; i++) {
      const k = seed + j * 413 + i * 329;
      const next = Math.min(hi, u + width * (i === 0 && j % 2 ? 0.34 : 0.6 + 0.73 * random(k)));
      if (next - u > 0.102) {
        const a = u + 0.023,
          b = next - 0.019,
          lower = y + 0.023 + 0.036 * random(k + 53),
          upper = h - 0.019 - 0.018 * random(k + 73);
        const d = 0.014 + 0.088 * random(k + 17),
          color = tint(c, k, 0.74, 1.18);
        const A = F.P(a, lower, d),
          B = F.P(b, lower, d),
          C = F.P(b, upper, d),
          D = F.P(a, upper, d);
        if (stage === 3 && random(k + 19) > 0.79) {
          const m = F.P(
            lerp(a, b, 0.37 + 0.24 * random(k + 97)),
            lerp(lower, upper, 0.37 + 0.23 * random(k + 15)),
            d + 0.035 + 0.08 * random(k + 89),
          );
          tri(out, slot, A, B, m, scale(color, 0.9));
          tri(out, slot, B, C, m, color);
          tri(out, slot, C, D, m, scale(color, 1.075));
          tri(out, slot, D, A, m, scale(color, 0.96));
        } else quad4(out, slot, A, B, C, D, color);
      }
      u = next + 0.015;
    }
  }
}
function pylons(out, stage) {
  const left = spanCenter - opening,
    right = spanCenter + opening;
  const piers = [
    [-half, left],
    [right, half],
  ];
  for (const [i, [a, b]] of piers.entries()) {
    base(out, 'core', a, b, buried, architrave, -depth, depth, tint(mortar, 79 + i * 39));
    for (const [k, F] of [east, west].entries()) {
      const [lo, hi] = k === 0 ? [a, b] : [-b, -a];
      blocks(
        out,
        F,
        lo + 0.038,
        hi - 0.038,
        ground + 0.1,
        architrave - 0.035,
        stage,
        681 + i * 975 + k * 41,
        'block',
        stone,
      );
      if (stage > 0) {
        const fillet = [
          [ground - 0.11, ground + 0.36, 0.24],
          [ground + 0.36, ground + 0.62, 0.17],
          [spring - 0.21, spring + 0.14, 0.19],
        ];
        for (const [y, h, d] of fillet)
          fbox(
            out,
            'worn',
            F,
            lo - 0.1,
            hi + 0.1,
            y,
            h,
            -0.13,
            d,
            tint(stone, i * 163 + k * 461 + Math.floor(y * 100)),
          );
      }
    }
  }
  blocks(
    out,
    north,
    -depth + 0.056,
    depth - 0.049,
    ground + 0.11,
    architrave - 0.04,
    stage,
    193,
    'core',
    ochre,
  );
  blocks(
    out,
    south,
    -depth + 0.055,
    depth - 0.045,
    ground + 0.11,
    architrave - 0.04,
    stage,
    641,
    'core',
    ochre,
  );
  const jambLeft = facade(
    xz(p3(left, 0, 0)),
    W.normal.map((x) => -x),
  );
  const jambRight = facade(xz(p3(right, 0, 0)), W.normal);
  blocks(
    out,
    jambLeft,
    -depth + 0.045,
    depth - 0.05,
    ground + 0.052,
    spring - 0.033,
    stage,
    791,
    'block',
    ochre,
  );
  blocks(
    out,
    jambRight,
    -depth + 0.046,
    depth - 0.049,
    ground + 0.052,
    spring - 0.033,
    stage,
    214,
    'block',
    ochre,
  );
}
function vault(out, stage) {
  const steps = [6, 10, 16, 27][stage];
  const curve = roundArch(opening, steps);
  const outside = architrave;
  for (let i = 0; i < curve.length - 1; i++) {
    const [u, y] = curve[i],
      [v, h] = curve[i + 1];
    const a = spanCenter + u,
      b = spanCenter + v,
      l = spring + y,
      m = spring + h;
    const frontA = p3(a, l, depth),
      frontB = p3(b, m, depth),
      backA = p3(a, l, -depth),
      backB = p3(b, m, -depth);
    const c = tint(stone, i * 719 + 616, 0.87, 1.14);
    quad4(out, 'block', frontA, frontB, p3(b, outside, depth), p3(a, outside, depth), c);
    quad4(
      out,
      'block',
      backB,
      backA,
      p3(a, outside, -depth),
      p3(b, outside, -depth),
      scale(c, 0.95),
    );
    const joints = [1, 3, 6, 10][stage];
    for (let j = 0; j < joints; j++) {
      const t = lerp(-depth, depth, j / joints),
        d = lerp(-depth, depth, (j + 1) / joints);
      quad4(
        out,
        'worn',
        p3(b, m, d),
        p3(a, l, d),
        p3(a, l, t),
        p3(b, m, t),
        tint(brick, i * 197 + j * 347, 0.83, 1.11),
      );
    }
    if (stage === 0) continue;
    const rim = stage === 1 ? [0.37] : [0.31, 0.59, 0.83];
    for (const [j, w] of rim.entries()) {
      const inner = 1 + (rim[j - 1] ?? 0) / opening,
        outer = 1 + w / opening;
      const d = 0.18 + j * 0.03;
      const T = (u, y, k, sign) => p3(spanCenter + u * k, spring + y * k, sign * (depth + d));
      const color = tint(j === 1 ? pale : stone, i * 193 + j * 741, 0.85, 1.1);
      quad4(
        out,
        'cut',
        T(u, y, inner, 1),
        T(v, h, inner, 1),
        T(v, h, outer, 1),
        T(u, y, outer, 1),
        color,
      );
      quad4(
        out,
        'worn',
        T(v, h, inner, -1),
        T(u, y, inner, -1),
        T(u, y, outer, -1),
        T(v, h, outer, -1),
        scale(color, 0.97),
      );
    }
    if (stage >= 2) {
      for (const [F, sign] of [
        [east, 1],
        [west, -1],
      ]) {
        const q = Math.min(a * sign, b * sign),
          r = Math.max(a * sign, b * sign),
          damage = 0.071 * random(i * 39 + sign);
        const edge = spring + Math.max(y, h) * (1 + 0.84 / opening) + 0.069 + damage;
        blocks(
          out,
          F,
          q + 0.012,
          r - 0.018,
          edge,
          architrave - 0.038,
          stage,
          i * 633 + sign * 451,
          'block',
          stone,
        );
      }
    }
  }
}
function engagedColumns(out, stage) {
  if (stage === 0) return;
  const y = ground,
    crown = architrave - 0.185;
  for (const [i, d] of [-depth + 0.14, depth - 0.14].entries())
    for (const [j, u] of [-half + 0.72, half - 0.7].entries()) {
      const style = i === 0 ? stone : pale,
        key = 93 + i * 57 + j * 781;
      const x = xz(p3(u, 0, d)),
        n = stage === 1 ? 6 : stage === 2 ? 9 : 13;
      const stack = [
        [y + 0.21, 0.66],
        [y + 0.47, 0.63],
        [y + 0.68, 0.53],
        [crown - 0.87, 0.49],
        [crown - 0.66, 0.63],
        [crown - 0.28, 0.73],
        [crown, 0.71],
      ];
      base(
        out,
        'cut',
        u - 0.724,
        u + 0.724,
        y - 0.06,
        y + 0.22,
        d - 0.71,
        d + 0.71,
        tint(style, key + 82),
      );
      if (stage === 1)
        lathe(
          out,
          'cut',
          x,
          stack.map(([a, r]) => [a, r, r]),
          n,
          tint(style, key),
          { capTop: false },
        );
      else
        for (let k = 0; k < stack.length - 1; k++) {
          const [a, r] = stack[k],
            [b, s] = stack[k + 1],
            count = k === 2 ? (stage === 2 ? 4 : 9) : 1;
          for (let l = 0; l < count; l++) {
            const lo = lerp(a, b, l / count),
              hi = lerp(a, b, (l + 1) / count) - 0.006;
            const r0 = lerp(r, s, l / count),
              r1 = lerp(r, s, (l + 1) / count);
            lathe(
              out,
              'cut',
              x,
              [
                [lo, r0, r0],
                [hi, r1, r1],
              ],
              n,
              tint(style, key + 113 * k + 31 * l, 0.91, 1.1),
              { capTop: false },
            );
          }
        }
      base(
        out,
        'worn',
        u - 0.81,
        u + 0.81,
        crown - 0.26,
        crown + 0.28,
        d - 0.83,
        d + 0.83,
        tint(style, key + 741),
        true,
      );
    }
}
function crown(out, stage) {
  const ledges =
    stage === 0
      ? [[architrave, eaves, 0.055]]
      : [
          [architrave, architrave + 0.24, 0.15],
          [architrave + 0.24, architrave + 0.61, 0.28],
          [architrave + 0.61, architrave + 0.83, 0.39],
          [architrave + 0.83, eaves - 0.61, 0.19],
          [eaves - 0.61, eaves - 0.27, 0.34],
          [eaves - 0.27, eaves, 0.49],
        ];
  for (const [i, [lo, hi, d]] of ledges.entries())
    base(
      out,
      'worn',
      -half - d * 0.4,
      half + d * 0.4,
      lo,
      hi,
      -depth - d,
      depth + d,
      tint(stone, i * 86),
      true,
    );
  const b = half - 0.033,
    triangularDepth = depth + 0.24;
  const A = p3(-b, eaves, triangularDepth),
    B = p3(b, eaves, triangularDepth),
    C = p3(0.1, peak, triangularDepth);
  const E = p3(-b, eaves, -triangularDepth),
    F = p3(b, eaves, -triangularDepth),
    G = p3(0.1, peak, -triangularDepth);
  tri(out, 'block', A, B, C, tint(ochre, 415));
  tri(out, 'block', F, E, G, tint(stone, 441));
  quad4(out, 'worn', A, C, G, E, tint(pale, 771));
  quad4(out, 'worn', C, B, F, G, tint(pale, 577));
  if (stage === 0) return;
  for (let u = -half + 0.11, i = 0; u < half - 0.18; i++) {
    const len = (stage === 1 ? 1.56 : 0.4) + 0.73 * random(i * 97 + 63),
      v = Math.min(half - 0.09, u + len);
    const h = eaves + (peak - eaves) * (1 - Math.abs((u + v) * 0.5) / half);
    if (v - u > 0.07 && random(i * 169 + 791) > 0.12)
      base(
        out,
        'worn',
        u,
        v - 0.045,
        h - 0.094,
        h + 0.049 + 0.13 * random(i * 163),
        -depth + 0.14,
        depth - 0.14,
        tint(stone, i * 887),
      );
    u = v;
  }
  if (stage < 2) return;
  for (const [i, fac] of [east, west].entries()) {
    const frieze = architrave + 0.9;
    const n = stage === 2 ? 13 : 25;
    for (let j = 0; j < n; j++) {
      const x = lerp(-half + 0.39, half - 0.4, (j + 0.5) / n),
        c = tint(ochre, i * 991 + j * 73);
      fbox(out, 'worn', fac, x - 0.091, x + 0.088, eaves - 0.59, eaves - 0.37, 0.31, 0.38, c, {
        bottom: true,
      });
      quad4(
        out,
        'block',
        fac.P(x - 0.29, frieze, 0.203),
        fac.P(x + 0.29, frieze, 0.203),
        fac.P(x + 0.29, frieze + 0.42, 0.203),
        fac.P(x - 0.29, frieze + 0.42, 0.203),
        c,
      );
    }
  }
}
function build(out, stage) {
  pylons(out, stage);
  vault(out, stage);
  engagedColumns(out, stage);
  crown(out, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
