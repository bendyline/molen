/** Standing fabric of Agrigento Temple D as it appears today. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.93),
  rubble: surface('wall', 'stone_limestone_weathered', 0.98),
};
const tone = palette({
  honey: 'c4a272',
  pale: 'ccb18a',
  warm: 'bc986d',
  coarse: 'a78e6e',
  joint: '8f7b60',
  weathered: 'a89173',
  repair: 'bbb4a5',
});
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const first = 0.42,
  base = 1.72;
const abacus = base + 6.44;
const xAxis = 17.68,
  zAxis = 7.16;

function box(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  const ring = (y) => [p(x0, y, z0), p(x0, y, z1), p(x1, y, z1), p(x1, y, z0)];
  loft(out, slot, [ring(y0), ring(y1)], tint);
}

function eroded(out, tier, x, z, width, depth, lo, hi, seed, tint = tone.coarse) {
  if (tier < 2) {
    box(
      out,
      'rubble',
      x - width * 0.5,
      lo,
      z - depth * 0.5,
      x + width * 0.5,
      hi,
      z + depth * 0.5,
      tint,
    );
    return;
  }
  const w = width * 0.5,
    d = depth * 0.5,
    c = Math.min(w, d) * (0.12 + (seed % 5) * 0.022);
  const outline = [
    [-w + c, -d],
    [-w, -d + c],
    [-w, d - c],
    [-w + c, d],
    [w - c, d],
    [w, d - c],
    [w, -d + c],
    [w - c, -d],
  ];
  const ring = (y, s, broken) =>
    outline.map(([a, b], i) =>
      p(x + a * s, y + (broken ? (((seed + i * 11) % 9) - 4) * 0.012 : 0), z + b * s),
    );
  loft(out, 'rubble', [ring(lo, 1, false), ring(hi, 0.94, true)], tint);
}

function platform(out, tier) {
  const x = site.length * 0.5 - 0.19,
    z = site.width * 0.5 - 0.15;
  box(out, 'rubble', -x, -3.76, -z, x, first - 0.013, z, tone.joint);
  const steps = [
    [x, z, first - 0.018, 0.73],
    [mix(x, site.stylobateLength * 0.5, 0.33), mix(z, site.stylobateWidth * 0.5, 0.28), 0.71, 1.01],
    [mix(x, site.stylobateLength * 0.5, 0.67), mix(z, site.stylobateWidth * 0.5, 0.66), 0.99, 1.33],
    [site.stylobateLength * 0.5, site.stylobateWidth * 0.5, 1.31, base],
  ];
  for (const [i, [a, b, lo, hi]] of steps.entries())
    box(out, i === 3 ? 'dressed' : 'rubble', -a, lo, -b, a, hi, b, i === 3 ? tone.pale : tone.warm);
  if (tier < 2) return;
  // Block joints follow the four surviving courses, with lifted corners and missing chips.
  for (const sign of [-1, 1]) {
    for (const [i, [a, b, lo, hi]] of steps.entries()) {
      for (let k = -8; k <= 8; k++) {
        if (tier === 2 && k % 2 !== 0) continue;
        const x0 = (k + 0.31 * (i % 2)) * 2.08;
        if (Math.abs(x0) + 1.01 > a) continue;
        eroded(
          out,
          tier,
          x0,
          sign * (b - 0.079),
          2.03,
          0.2,
          lo + 0.028,
          hi - 0.04,
          k + 11 * i + 47,
          tone.coarse,
        );
      }
      for (let k = -3; k <= 3; k++) {
        const z0 = (k + 0.22 * (i % 2)) * 2.31;
        if (Math.abs(z0) + 1.1 > b) continue;
        eroded(
          out,
          tier,
          sign * (a - 0.079),
          z0,
          0.2,
          2.24,
          lo + 0.028,
          hi - 0.04,
          k + 23 * i + 60,
          tone.warm,
        );
      }
    }
    for (let k = -8; k <= 8; k++) {
      if (tier === 2 && k % 2 !== 0) continue;
      const x0 = k * 2.14;
      const rows = tier === 3 ? 3 : 2;
      for (let j = 0; j < rows; j++) {
        const low = first - 0.71 * (j + 1);
        const shift = (j % 2) * 0.52;
        eroded(
          out,
          tier,
          x0 + shift,
          sign * (z - 0.085),
          1.96,
          0.22,
          low + 0.031,
          low + 0.68,
          k + j * 19 + 40,
          (k + 8 + j) % 5 === 0 ? tone.warm : tone.coarse,
        );
      }
    }
  }
}

function shaft(out, tier, x, z, height, seed, capped = false) {
  if (tier === 0 && height < 0.86) return;
  const count = [6, 12, 40, 40][tier],
    radius = 0.925;
  const top = base + height - (capped ? 0.43 : 0);
  const capRadius = (r) => radius * r;
  const tint = tone.honey.map((v, i) => mix(v, tone.warm[i], (seed % 8) / 13));
  const ring = (y, r, segments, flute = false, damaged = false) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (i * 2 * Math.PI) / segments;
      const cut = flute && i % 2 !== 0 ? 0.914 : 1;
      const perturb = damaged ? (((seed + i * 7) % 11) - 5) * 0.012 : 0;
      return p(
        x + Math.sin(a) * capRadius(r) * cut,
        y + perturb,
        z + Math.cos(a) * capRadius(r) * cut,
      );
    });
  const segments = [
    [base, 1],
    [top, 0.8],
  ];
  if (tier > 0 && height > 1.6) segments.splice(1, 0, [mix(base, top, 0.57), 0.906]);
  if (tier === 3 && height > 3.8) {
    const seam = mix(base, top, 0.41),
      upper = mix(base, top, 0.73);
    segments.splice(
      1,
      segments.length - 2,
      [seam - 0.018, 0.93],
      [seam, 0.91],
      [seam + 0.022, 0.932],
      [upper - 0.018, 0.86],
      [upper, 0.844],
      [upper + 0.02, 0.863],
    );
  }
  let repair = null;
  if (tier >= 2 && [3, 5, 7, 8, 10].includes(seed)) {
    const low = base + 2.3 + (seed % 3) * 0.11,
      high = low + 0.14;
    repair = [low, high];
    for (const level of repair) {
      const i = segments.findIndex(([y]) => y > level);
      const [y0, r0] = segments[i - 1],
        [y1, r1] = segments[i];
      segments.splice(i, 0, [level, mix(r0, r1, (level - y0) / (y1 - y0))]);
    }
  }
  const rings = segments.map(([y, r], i) =>
    ring(y, r, count, tier >= 2, i === segments.length - 1 && !capped && tier >= 2),
  );
  if (tier === 0 && !capped) {
    loft(out, 'dressed', rings, tint);
    return;
  }
  for (let i = 0; i < rings.length - 1; i++) {
    const mid = (segments[i][0] + segments[i + 1][0]) * 0.5;
    loft(
      out,
      'dressed',
      rings.slice(i, i + 2),
      repair && mid > repair[0] && mid < repair[1] ? tone.repair : tint,
      { cap: false },
    );
  }
  if (!capped) {
    const rim = ring(top - 0.065, 0.795, [6, 12, 20, 20][tier]);
    // Let the broken fluted rim remain visible above the flatter exposed crown.
    loft(out, 'rubble', [rim.map(([x, y, z]) => [x, y - 0.08, z]), rim], tone.coarse);
    return;
  }
  const end = base + height;
  if (tier > 0) {
    const bands = [
      [top - 0.012, 0.79],
      [top + 0.07, 0.83],
      [end - 0.16, 1.1],
    ];
    loft(
      out,
      'dressed',
      bands.map(([y, r]) => ring(y, r, tier >= 2 ? 18 : 8)),
      tone.pale,
      { cap: false },
    );
  }
  const a = radius * 1.12;
  box(
    out,
    'dressed',
    x - a,
    tier === 0 ? top - 0.014 : end - 0.18,
    z - a,
    x + a,
    end,
    z + a,
    tone.pale,
  );
}

function colonnade(out, tier) {
  const axes = (half, gaps, inset) =>
    Array.from({ length: gaps + 1 }, (_, i) => {
      if (i === 0) return -half;
      if (i === gaps) return half;
      return mix(-half + inset, half - inset, (i - 1) / (gaps - 2));
    });
  const along = axes(xAxis, 12, 2.68),
    ends = axes(zAxis, 5, 2.69);
  const southProfile = [
    3.14, 0.61, 0.54, 0.48, 2.58, 4.61, 0.48, 1.43, 2.59, 4.34, 0.83, 5.73, 6.44,
  ];
  const eastProfile = [5.81, 0.66, 5.49, 6.44],
    westProfile = [5.46, 5.59, 6.04, 5.96];
  for (const [i, x] of along.entries()) {
    shaft(out, tier, x, -zAxis, 6.44, i, true);
    shaft(out, tier, x, zAxis, southProfile[i], i + 13, i === 12);
  }
  for (const [i, z] of ends.slice(1, -1).entries()) {
    shaft(out, tier, xAxis, z, eastProfile[i], i + 26, i === 3);
    shaft(out, tier, -xAxis, z, westProfile[i], i + 30, false);
  }
  if (tier === 0) {
    box(out, 'dressed', -18.74, abacus, -8.19, 18.75, abacus + 0.83, -6.17, tone.warm);
  } else {
    for (let i = 0; i < along.length; i++) {
      const a = i === 0 ? -18.74 : (along[i - 1] + along[i]) * 0.5;
      const b = i === along.length - 1 ? 18.75 : (along[i] + along[i + 1]) * 0.5;
      eroded(
        out,
        tier,
        (a + b) * 0.5,
        -7.17,
        b - a - 0.013,
        2.03,
        abacus - 0.012,
        abacus + 0.77 + ((i * 7) % 5) * 0.047,
        49 + i,
        i % 4 === 0 ? tone.warm : tone.honey,
      );
    }
  }
  // One fragment survives over the two eastern columns nearest the south corner.
  eroded(out, tier, xAxis, 5.79, 1.92, 4.59, abacus - 0.012, abacus + 0.81, 51, tone.honey);
  for (const [u, w, h] of [
    [-15.65, 1.9, 0.42],
    [-13.86, 1.21, 0.32],
    [5.9, 1.49, 0.53],
    [7.13, 1.05, 0.44],
    [15.88, 0.98, 0.27],
  ])
    eroded(
      out,
      tier,
      u,
      -7.18,
      w,
      1.12,
      abacus + 0.76,
      abacus + 0.76 + h,
      Math.floor(u + 22),
      tone.warm,
    );
  if (tier >= 2) {
    for (const [u, count] of [
      [-15.85, 3],
      [5.89, 4],
      [7.18, 3],
    ]) {
      for (let j = 0; j < count; j++) {
        const a = u + 0.19 * j;
        box(out, 'dressed', a, abacus + 0.805, -7.81, a + 0.085, abacus + 1.12, -7.7, tone.pale);
      }
    }
  }
}

function cella(out, tier) {
  box(out, 'rubble', -12.8, base - 0.015, -4.5, 12.6, base + 0.019, 4.5, tone.weathered);
  const fragments = [
    [-11.8, -4.19, 4.14, 1.21, 1.14],
    [-7.77, -4.19, 3.63, 1.25, 0.64],
    [-2.97, -4.14, 4.71, 1.14, 0.87],
    [2.27, -4.08, 4.48, 1.12, 0.73],
    [8.05, -4.11, 5.86, 1.34, 1.12],
    [-10.8, 4.11, 4.24, 1.39, 1.33],
    [-5.4, 4.12, 3.7, 1.26, 0.83],
    [0.03, 4.16, 4.9, 1.28, 0.48],
    [6.11, 4.19, 4.29, 1.26, 0.94],
    [10.72, 4.15, 3.45, 1.29, 0.64],
    [-11.9, -1.96, 1.28, 2.65, 0.77],
    [-11.9, 1.96, 1.24, 2.67, 0.68],
    [8.75, -2.17, 1.54, 2.67, 1.02],
    [8.75, 2.23, 1.53, 2.73, 1.17],
  ];
  for (const [i, [x, z, w, d, h]] of fragments.entries()) {
    if (tier === 0 && i % 3 === 1) continue;
    eroded(
      out,
      tier,
      x,
      z,
      w,
      d,
      base - 0.023,
      base + h,
      79 + i,
      i % 3 === 0 ? tone.pale : tone.coarse,
    );
  }
  for (let i = 0; i < 3; i++) {
    const w = 5.45 - i * 0.52,
      d = 4.16 - i * 0.49,
      y = base + i * 0.25;
    box(out, 'rubble', -4.82 - w / 2, y, -d / 2, -4.82 + w / 2, y + 0.256, d / 2, tone.weathered);
  }
  // Ruined inclined access on the east; the detached altar remains outside this model.
  const near = 18.92,
    far = 20.48,
    lo = first + 0.08,
    hi = base - 0.055,
    w = 3.22;
  loft(
    out,
    'rubble',
    [
      [
        p(near, first - 0.008, -w / 2),
        p(near, first - 0.008, w / 2),
        p(far, first - 0.008, w / 2),
        p(far, first - 0.008, -w / 2),
      ],
      [p(near, hi, -w / 2), p(near, hi, w / 2), p(far, lo, w / 2), p(far, lo, -w / 2)],
    ],
    tone.coarse,
  );
  if (tier < 2) return;
  for (let i = 0; i < 14; i++) {
    const x = -12.1 + ((i * 19) % 23) * 1.08,
      z = ((i * 7) % 13) * 0.56 - 3.35;
    if ((Math.abs(x + 4.82) < 3 && Math.abs(z) < 2.15) || Math.abs(z) > 3.6) continue;
    eroded(
      out,
      tier,
      x,
      z,
      0.52 + (i % 4) * 0.16,
      0.61 + (i % 3) * 0.17,
      base - 0.007,
      base + 0.16 + (i % 5) * 0.12,
      109 + i,
      tone.weathered,
    );
  }
}

function build(out, tier) {
  platform(out, tier);
  colonnade(out, tier);
  cella(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
