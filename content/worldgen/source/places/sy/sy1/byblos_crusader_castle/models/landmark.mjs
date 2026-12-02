import { createRequire } from 'node:module';
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../castle-plan.json' with { type: 'json' };

const earcut = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
)('earcut').default;
export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  weathered: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.99 },
  restored: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  court: { slot: 'foundation', graph: 'gravel', roughness: 1 },
};

const mortar = [0.374, 0.323, 0.254],
  ashlar = [0.583, 0.513, 0.409],
  old = [0.48, 0.41, 0.303],
  restored = [0.674, 0.611, 0.512];
const deck = [0.524, 0.478, 0.37],
  warm = [0.533, 0.47, 0.369];
const base = -5.53,
  curtain = 5.28,
  ground = 0.41;
const shade = (color, a) => color.map((v) => v * a);
const lerp = (a, b, t) => a + (b - a) * t;
function noise(seed) {
  let x = Math.imul(seed + 146551, 0x6eed0e9d);
  x = Math.imul(x ^ (x >>> 13), 0x3b9aca07);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967295;
}
const tint = (color, key, low = 0.84, high = 1.12) => shade(color, lerp(low, high, noise(key)));
const frames = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
const point = ([x, z], y) => [x, y, z];

function cap(out, slot, rings, y, color, reverse = false) {
  const vertices = rings.flat(),
    holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((s, r) => s + r.length, 0));
  const ids = earcut(vertices.flat(), holes, 2);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((i) => point(vertices[i], y));
    const yFacing = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(yFacing) < 1e-7) continue;
    if (yFacing > 0 !== reverse) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

function wall(out, slot, W, a, b, lo, hi, d, color) {
  quad4(out, slot, W.P(a, lo, d), W.P(b, lo, d), W.P(b, hi, d), W.P(a, hi, d), color);
}

function masonry(out, W, a, b, bottom, top, stage, seed, color = old, slot = 'ashlar', scale = 1) {
  if (stage < 2) return;
  const n = Math.max(1, Math.round((top - bottom) / (stage === 2 ? 0.91 : 0.57) / scale));
  const step = stage === 2 ? 1.59 : 1.09;
  for (let j = 0; j < n; j++) {
    const lo = lerp(bottom, top, j / n),
      hi = lerp(bottom, top, (j + 1) / n);
    for (let u = a, i = 0; u < b - 0.055; i++) {
      const key = seed + j * 659 + i * 137;
      const v = Math.min(
        b,
        u + step * scale * (i === 0 && j % 2 ? 0.23 + noise(key) * 0.38 : 0.68 + noise(key) * 0.66),
      );
      if (v - u > 0.14) {
        const inset = 0.012 + 0.017 * noise(key + 21),
          y = lo + inset,
          h = hi - inset;
        const d = 0.023 + (stage === 3 ? 0.083 : 0.05) * noise(key + 13),
          l = u + 0.022,
          r = v - 0.022;
        const c = tint(color, key, 0.77, 1.19);
        if (stage === 3 && noise(key + 86) > (slot === 'restored' ? 0.94 : 0.81)) {
          const A = W.P(l, y, d),
            B = W.P(r, y, d),
            C = W.P(r, h, d),
            D = W.P(l, h, d);
          const p = W.P(
            lerp(l, r, 0.4 + noise(key + 11) * 0.2),
            lerp(y, h, 0.4 + noise(key + 76) * 0.15),
            d + 0.04 + noise(key + 33) * 0.11,
          );
          tri(out, slot, A, B, p, shade(c, 0.93));
          tri(out, slot, B, C, p, c);
          tri(out, slot, C, D, p, shade(c, 1.08));
          tri(out, slot, D, A, p, shade(c, 1.025));
        } else wall(out, slot, W, l, r, y, h, d, c);
      }
      u = v;
    }
  }
}

function mass(out, ring, lo, hi, slot, color, stage, seed, options = {}) {
  const outer = outwardRing(ring),
    holes = options.holes ?? [];
  const rings = [outer, ...holes.map((h) => outwardRing(h).reverse())];
  for (const [j, r] of rings.entries())
    for (const [i, W] of frames(r).entries()) {
      const key = seed + i * 487 + j * 531;
      wall(out, slot, W, 0, W.length, lo, hi, 0, tint(color, key));
      if (options.masonry !== false)
        masonry(
          out,
          W,
          0.03,
          W.length - 0.03,
          lo + 0.012,
          hi - 0.062,
          stage,
          key,
          color,
          slot,
          options.blockSize ?? 1,
        );
    }
  if (options.cap !== false)
    cap(
      out,
      options.topSlot ?? slot,
      [outer, ...holes],
      hi,
      options.topColor ?? shade(color, 1.09),
    );
}

function curtainWalls(out, stage) {
  mass(out, plan.outer, base, curtain, 'rubble', old, stage, 777, {
    holes: [plan.courtyard],
    topSlot: 'weathered',
    topColor: ashlar,
    blockSize: 1.3,
  });
  cap(out, 'court', [plan.courtyard, plan.keep], ground, deck);
  if (stage === 0) return;
  for (const [i, W] of frames(outwardRing(plan.outer)).entries()) {
    if (W.normal[0] > -0.9 || W.length < 18) continue;
    for (let u = 0.12, j = 0; u < W.length - 0.09; j++) {
      const v = Math.min(W.length - 0.07, u + 1.38 + 1.25 * noise(i * 797 + j * 683));
      const h = 0.19 + 0.33 * noise(i * 93 + j * 197);
      fbox(
        out,
        'rubble',
        W,
        u,
        v - 0.026,
        curtain - 0.11,
        curtain + h,
        -0.43,
        0.034,
        tint(old, i * 797 + j * 683),
      );
      u = v;
    }
  }
  const boundary = outwardRing(plan.courtyard).reverse();
  // Low parapets on the three surviving plain curtains. The roofed north range joins separately.
  for (const [i, W] of frames(boundary).entries()) {
    if (i === 0 || W.length < 8) continue;
    fbox(
      out,
      'weathered',
      W,
      0,
      W.length,
      curtain - 0.1,
      curtain + 0.42 + noise(i * 61) * 0.37,
      -0.42,
      0.015,
      tint(ashlar, i * 61),
    );
  }
}

function bastions(out, stage) {
  const ringIds = ['northwest', 'southwest', 'southeast', 'northeast'],
    heights = [11.92, 12.48, 8.68, 10.62];
  for (const [i, name] of ringIds.entries()) {
    const ring = plan.bastions[name],
      top = heights[i],
      outer = outwardRing(ring);
    const slot = i === 1 ? 'restored' : 'ashlar',
      c = i === 1 ? restored : old;
    mass(out, ring, curtain - 0.025, top, slot, c, stage, 335 + i * 787, {
      topSlot: 'weathered',
      topColor: ashlar,
      blockSize: 1.04,
    });
    if (stage > 1) {
      for (const [j, W] of frames(outer).entries()) {
        masonry(
          out,
          W,
          0.04,
          W.length - 0.04,
          base + 0.57,
          curtain - 0.01,
          stage,
          845 + i * 931 + j * 1049,
          c,
          slot,
          1.1,
        );
      }
    }
    for (const [j, W] of frames(outer).entries()) {
      if (W.length < 2.4 || (i > 1 && j % 2 === 1)) continue;
      const n = Math.max(2, Math.round(W.length / (stage === 0 ? 3.15 : 1.56)));
      for (let k = 0; k < n; k++) {
        const step = W.length / n,
          a = 0.09 + k * step,
          w = step * (0.47 + 0.13 * noise(i * 81 + j * 69 + k * 27));
        const h = 0.43 + (stage === 0 ? 0.31 : noise(i * 67 + j * 157 + k * 27) * 0.58);
        fbox(
          out,
          slot,
          W,
          a,
          Math.min(W.length - 0.04, a + w),
          top - 0.045,
          top + h,
          -0.47,
          0.046,
          tint(c, i * 791 + j * 91 + k * 37),
        );
      }
    }
  }
}

function openingWall(
  out,
  W,
  lo,
  hi,
  door,
  stage,
  seed,
  color = ashlar,
  slot = 'ashlar',
  thickness = 1.25,
) {
  const { at, half, floor, head, trim = true } = door;
  const a = at - half,
    b = at + half,
    w = W.length;
  const steps = stage === 0 ? 3 : stage === 1 ? 5 : stage === 2 ? 7 : 12;
  if (floor > lo + 0.07) fbox(out, slot, W, a, b, lo, floor, -thickness, 0, tint(color, seed + 6));
  fbox(out, slot, W, 0, a, lo, hi, -thickness, 0, tint(color, seed));
  fbox(out, slot, W, b, w, lo, hi, -thickness, 0, tint(color, seed + 14));
  masonry(out, W, 0.024, a - 0.02, lo, hi, stage, seed + 921, color, slot, 1.12);
  masonry(out, W, b + 0.02, w - 0.024, lo, hi, stage, seed + 322, color, slot, 1.12);
  const spring = head - half;
  const arc = roundArch(half, steps);
  for (let i = 0; i + 1 < arc.length; i++) {
    const [l, y] = arc[i],
      [r, z] = arc[i + 1],
      L = at + l,
      R = at + r;
    const A = W.P(L, spring + y, 0),
      B = W.P(R, spring + z, 0);
    const C = W.P(R, spring + z, -thickness),
      D = W.P(L, spring + y, -thickness);
    const c = tint(color, seed + i * 271);
    quad4(out, slot, A, B, W.P(R, hi, 0), W.P(L, hi, 0), c);
    quad4(out, slot, C, D, W.P(L, hi, -thickness), W.P(R, hi, -thickness), shade(c, 0.91));
    quad4(out, 'weathered', B, A, D, C, shade(c, 0.86));
    quad4(
      out,
      slot,
      W.P(L, hi, 0),
      W.P(R, hi, 0),
      W.P(R, hi, -thickness),
      W.P(L, hi, -thickness),
      shade(c, 1.09),
    );
    if (stage > 0 && trim) {
      const k = 1 + 0.4 / half;
      quad4(
        out,
        'restored',
        W.P(L, spring + y, 0.09),
        W.P(R, spring + z, 0.09),
        W.P(at + r * k, spring + z * k, 0.09),
        W.P(at + l * k, spring + y * k, 0.09),
        tint(restored, seed + i * 125),
      );
    }
  }
  if (stage === 0 || !trim) return;
  for (const [side, n] of [
    [a, -1],
    [b, 1],
  ]) {
    const u = side + 0.28 * n;
    fbox(
      out,
      'restored',
      W,
      Math.min(side, u),
      Math.max(side, u),
      floor,
      spring,
      -0.04,
      0.098,
      tint(restored, seed + n * 7),
    );
  }
}

function northRange(out, stage) {
  const footprint = plan.northRange,
    outside = outwardRing(footprint);
  const e = frames(outside),
    marks = [-13.7, -25.82];
  const z = e.findIndex((W) => Math.hypot(W.origin[0] - marks[0], W.origin[1] - marks[1]) < 2.4);
  const roof = 12.67;
  for (const [i, W] of e.entries()) {
    if (W.normal[0] > 0.95 && W.length > 9) {
      openingWall(
        out,
        W,
        curtain,
        roof,
        { at: W.length * 0.55, half: 2.31, floor: curtain + 1.35, head: roof - 0.62 },
        stage,
        3112,
        old,
        'ashlar',
        2.41,
      );
    } else if (i === z && W.length > 4.15) {
      openingWall(
        out,
        W,
        curtain,
        roof,
        { at: W.length * 0.56, half: 1.3, floor: curtain + 0.03, head: curtain + 3.95 },
        stage,
        7142,
      );
    } else {
      wall(out, 'ashlar', W, 0, W.length, curtain, roof, 0, tint(ashlar, i * 411));
      masonry(
        out,
        W,
        0.033,
        W.length - 0.033,
        curtain + 0.01,
        roof - 0.025,
        stage,
        173 + i * 691,
        warm,
        'ashlar',
        1.1,
      );
    }
  }
  cap(out, 'weathered', [footprint], roof, shade(deck, 1.11));
  for (const [i, W] of e.entries()) {
    if (W.length < 3.2 || i % 3 === 0) continue;
    fbox(
      out,
      'weathered',
      W,
      0.038,
      W.length - 0.038,
      roof - 0.035,
      roof + 0.22 + noise(i * 71) * 0.42,
      -0.42,
      0.034,
      tint(ashlar, i * 71),
    );
  }
}

function keep(out, stage) {
  const r = outwardRing(plan.keep),
    v = frames(r);
  const lower = 8.65,
    terrace = 14.05,
    top = 21.92;
  mass(out, r, ground - 0.055, lower, 'ashlar', ashlar, stage, 474, { cap: false, masonry: false });
  mass(out, r, lower - 0.008, terrace, 'ashlar', ashlar, 0, 767, { topSlot: 'weathered' });
  for (const [i, W] of v.entries()) {
    const outward = W.normal;
    const u = W.length * 0.5;
    if (outward[0] < -0.77) {
      openingWall(
        out,
        W,
        terrace,
        top,
        { at: u + 0.24, half: 1.55, floor: terrace + 0.09, head: terrace + 5.1 },
        stage,
        4889,
        old,
        'ashlar',
        1.64,
      );
      // The west wall has a second ragged opening above the principal arch.
      const y = 22.02;
      fbox(out, 'ashlar', W, 0.015, u - 1.53, top - 0.08, y + 0.57, -1.62, 0, tint(ashlar, 11));
      fbox(
        out,
        'ashlar',
        W,
        u + 1.19,
        W.length - 0.014,
        top - 0.08,
        y + 0.88,
        -1.62,
        0,
        tint(ashlar, 29),
      );
    } else if (outward[0] > 0.77) {
      openingWall(
        out,
        W,
        terrace,
        top + 0.34,
        { at: u - 0.68, half: 4.3, floor: terrace + 0.62, head: top - 0.59 },
        stage,
        5714,
        ashlar,
        'ashlar',
        3.87,
      );
    } else {
      const h = top + 0.31 * noise(i * 77);
      fbox(out, 'ashlar', W, 0, W.length, terrace, h, -1.55, 0, tint(ashlar, 234 + i * 917));
      masonry(
        out,
        W,
        0.06,
        W.length - 0.045,
        terrace + 0.04,
        h - 0.012,
        stage,
        5368 + i * 451,
        ashlar,
        'ashlar',
        1.08,
      );
    }
    masonry(
      out,
      W,
      0.055,
      W.length - 0.05,
      ground + 0.022,
      lower - 0.016,
      stage,
      845 + i * 471,
      warm,
      'ashlar',
      0.95,
    );
    masonry(
      out,
      W,
      0.055,
      W.length - 0.05,
      lower - 0.012,
      terrace - 0.02,
      stage,
      278 + i * 674,
      ashlar,
      'ashlar',
      1.08,
    );
    if (stage > 0)
      wall(
        out,
        'weathered',
        W,
        0.024,
        W.length - 0.024,
        lower - 0.14,
        lower + 0.035,
        0.016,
        tint(old, i * 874),
      );
    if (stage > 1) {
      for (let j = 1; j < 4; j++) {
        const q = (j * W.length) / 4,
          y = 6.4 + (i % 2) * 2.0 + noise(i * 581 + j * 89) * 1.2;
        if (noise(i * 129 + j * 76) > 0.28)
          fbox(
            out,
            'weathered',
            W,
            q - 0.17,
            q + 0.17,
            y,
            y + 0.67,
            0.01,
            0.04,
            shade(mortar, 0.46),
          );
      }
    }
  }
  // The exposed upper room sits below the original flat roof level. The fallen east-facing chamber stays open.
  const roofRemnant = [
    r[0],
    r[1],
    r[1].map((x, i) => lerp(x, r[2][i], 0.19)),
    r[0].map((x, i) => lerp(x, r[3][i], 0.19)),
  ];
  const deckY = top + 0.11;
  cap(out, 'weathered', [roofRemnant], deckY, shade(deck, 1.09));
  cap(out, 'weathered', [roofRemnant], deckY - 0.34, shade(old, 0.87), true);
  if (stage >= 2) {
    for (const [i, W] of frames(roofRemnant).entries()) {
      if (W.length < 3 || i === 2) continue;
      fbox(
        out,
        'weathered',
        W,
        0,
        W.length,
        deckY - 0.39,
        deckY + 0.23,
        -0.19,
        0.019,
        tint(ashlar, i * 817),
      );
      const n = Math.round(W.length / 2.1);
      for (let j = 0; j <= n; j++) {
        const u = lerp(0.034, W.length - 0.045, j / n);
        fbox(
          out,
          'weathered',
          W,
          u - 0.019,
          u + 0.019,
          deckY + 0.18,
          deckY + 0.86,
          -0.18,
          -0.14,
          shade(ashlar, 0.51),
        );
      }
      fbox(
        out,
        'weathered',
        W,
        0.013,
        W.length - 0.013,
        deckY + 0.81,
        deckY + 0.86,
        -0.18,
        -0.14,
        shade(ashlar, 0.58),
      );
    }
  }
}

function courtyardDetails(out, stage) {
  if (stage === 0) return;
  const steps = stage === 1 ? 4 : 8,
    w = wallFace([9.42, 10.32], [-8.26, 10.64]);
  const d = 3.16;
  for (let i = 0; i < steps; i++) {
    const y = ground + (i + 1) * 0.18,
      a = d - (i * d) / steps,
      b = d - ((i + 1) * d) / steps;
    fbox(out, 'weathered', w, 0.61, w.length - 0.7, ground - 0.04, y, b, a, tint(warm, i * 79));
  }
  if (stage < 2) return;
  for (let i = 0; i < 32; i++) {
    const key = i * 761,
      x = -17.6 + noise(key + 67) * 4.72,
      z = -7.7 + noise(key + 19) * 20.2;
    const d = 0.29 + 0.52 * noise(key + 54),
      h = 0.1 + 0.21 * noise(key + 53);
    abox(
      out,
      'weathered',
      [x, ground - 0.02, z],
      [x + d, ground + h, z + d * (0.73 + 0.22 * noise(key))],
      tint(warm, key),
    );
  }
}

function build(out, stage) {
  curtainWalls(out, stage);
  bastions(out, stage);
  northRange(out, stage);
  keep(out, stage);
  courtyardDetails(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
