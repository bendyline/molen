import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  lathe,
  pointedArch,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../mosque-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['ashlar', 'roof', 'trim'];

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.92 },
  dark: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.95 },
};

const ochre = [0.581, 0.435, 0.328],
  rust = [0.516, 0.357, 0.267],
  grey = [0.452, 0.396, 0.341];
const pale = [0.703, 0.604, 0.45],
  deep = [0.28, 0.229, 0.187],
  cupola = [0.496, 0.374, 0.287];
const shade = (i) => ((i * 29 + 17 * (i % 11) + 17) % 137) / 137;
const tint = (c, a) => c.map((value) => value * a);
const {
  frame: { origin, along, across },
  footprints,
  grades,
  platformGrade: top,
  courtGrade,
} = site;
const plan = footprints[272040328],
  garden = footprints[718499908];
const w = 1.56,
  e = 29.065,
  n = 1.405,
  s = 54.923,
  mid = 28.02;
const cornice = top + 5.43,
  tau = Math.PI * 2;
const xz = (u, z) => origin.map((v, i) => v + u * along[i] + z * across[i]);
const P = (u, z, y) => {
  const [x, j] = xz(u, z);
  return [x, y, j];
};
const plane = (u, z, du, dz) =>
  facade(
    xz(u, z),
    along.map((v, i) => v * du + across[i] * dz),
  );
const general = plane(0, 0, 1, 0);
const box = (o, m, u, v, a, b, y, h, color, bottom = false) =>
  fbox(o, m, general, u, v, y, h, a, b, color, { bottom });
const cut = (o, m, a, b, c, d, color, reverse = false) => {
  tri(o, m, a, reverse ? c : b, reverse ? b : c, color);
  tri(o, m, a, reverse ? d : c, reverse ? c : d, color);
};

function topFace(out, slot, ring, holes, y, c, underside = false) {
  const points = [...ring, ...holes.flat()],
    ind = [];
  let h = ring.length;
  holes.forEach((r) => {
    ind.push(h);
    h += r.length;
  });
  const ids = earcut(points.flat(), ind);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((k) => points[k]);
    if (Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) > 1e-6)
      tri(out, slot, P(...a, y), P(...(underside ? b : d), y), P(...(underside ? d : b), y), c);
  }
}

function panel(out, slot, F, ring, holes, d, c, reverse = false) {
  const points = [...ring, ...holes.flat()],
    ind = [];
  let h = ring.length;
  holes.forEach((r) => {
    ind.push(h);
    h += r.length;
  });
  const ids = earcut(points.flat(), ind);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, e] = ids.slice(i, i + 3).map((k) => points[k]);
    if (Math.abs((b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0])) > 1e-6)
      tri(out, slot, F.P(...a, d), F.P(...(reverse ? e : b), d), F.P(...(reverse ? b : e), d), c);
  }
}

function outline(u, bottom, width, height, detail) {
  const r = width * 0.5,
    rise = Math.min(r * 1.37, height * 0.59),
    spring = bottom + height - rise;
  return [
    [u - r, bottom],
    [u + r, bottom],
    ...pointedArch(r, rise, detail === 3 ? 5 : detail === 2 ? 4 : 2)
      .reverse()
      .map(([x, y]) => [u + x, spring + y]),
  ];
}

function reveal(out, F, ring, d0, d1, c) {
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    quad4(out, 'stone', F.P(...q, d0), F.P(...p, d0), F.P(...p, d1), F.P(...q, d1), c);
  }
}

function faceBand(out, F, path, u, bottom, width, height, detail, c, d0 = 0.043) {
  const high = bottom + height;
  const outer = ([x, y]) => [
    u + (x - u) * (1 + (detail === 3 ? 0.33 : 0.24) / width),
    high + 0.12 + (y - high) * 1.058,
  ];
  for (let i = 1; i < path.length; i++) {
    const a = path[i],
      b = path[(i + 1) % path.length],
      a1 = outer(a),
      b1 = outer(b);
    cut(
      out,
      'trim',
      F.P(...b, d0),
      F.P(...a, d0),
      F.P(...a1, d0 + 0.065),
      F.P(...b1, d0 + 0.065),
      tint(c, 0.91 + 0.15 * shade(i)),
    );
  }
}

function arcade(
  out,
  F,
  u,
  v,
  bottom,
  height,
  openings,
  detail,
  { depth = 0.37, bright = ochre, trim = true } = {},
) {
  const ring = [
    [u, bottom],
    [v, bottom],
    [v, bottom + height],
    [u, bottom + height],
  ];
  const arches = openings.map(([x, y, b, h]) => outline(x, y, b, h, detail));
  panel(out, 'stone', F, ring, arches, 0, bright);
  if (detail > 1) panel(out, 'stone', F, ring, arches, -depth, tint(bright, 0.93), true);
  if (detail > 0) {
    fbox(
      out,
      'trim',
      F,
      u + 0.014,
      v - 0.014,
      bottom + height - 0.2,
      bottom + height - 0.062,
      -depth - 0.025,
      0.14,
      pale,
      true,
    );
  }
  for (const [i, [x, y, w, h]] of openings.entries()) {
    const a = arches[i];
    if (detail > 1) reveal(out, F, a, -depth, 0, tint(bright, 0.89));
    if (trim && detail > 1) faceBand(out, F, a, x, y, w, h, detail, pale);
  }
}

function platform(out, detail) {
  const ring = [...plan.slice(0, 4), [68.045, 32.707], ...plan.slice(7)];
  // The visitor walks from the east gate into the garden. The main plinth leaves its lawn open.
  topFace(out, 'ashlar', ring, [garden], top - 0.056, tint(ochre, 1.02));
  for (let i = 0; i < plan.length; i++) {
    const [u, z] = plan[i],
      [v, a] = plan[(i + 1) % plan.length];
    const bottom = Math.min(grades[i], top) - 0.42,
      next = Math.min(grades[(i + 1) % plan.length], top) - 0.42;
    // The east gate steps are authored below the upper precinct stone.
    const end = i >= 3 && i <= 6;
    if (end) continue;
    cut(
      out,
      'ashlar',
      P(u, z, bottom),
      P(v, a, next),
      P(v, a, top - 0.057),
      P(u, z, top - 0.057),
      tint(rust, 0.91 + 0.13 * shade(i)),
    );
    if (detail > 1)
      cut(
        out,
        'trim',
        P(u, z, top - 0.406),
        P(v, a, top - 0.406),
        P(v, a, top - 0.316),
        P(u, z, top - 0.316),
        tint(grey, 0.95),
      );
  }
  if (detail > 0) {
    site.courtyardPaths.forEach((points, k) => {
      const wide = k === 0 ? 1.045 : 0.59,
        z = k === 0 ? wide : 0,
        x = k === 0 ? 0 : wide;
      for (let i = 0; i + 1 < points.length; i++) {
        const [a, b, y] = points[i],
          [c, d, h] = points[i + 1],
          color = tint(grey, 0.94 + 0.15 * shade(i));
        const rib = k === 0 ? 0 : 0.012;
        cut(
          out,
          'roof',
          P(a - x, b - z, y + rib),
          P(c - x, d - z, h + rib),
          P(c + x, d + z, h + rib),
          P(a + x, b + z, y + rib),
          color,
          k === 0,
        );
        if (detail === 3)
          for (const s of [-1, 1]) {
            cut(
              out,
              'ashlar',
              P(a + s * x, b + s * z, y - 0.1),
              P(c + s * x, d + s * z, h - 0.1),
              P(c + s * x, d + s * z, h + rib),
              P(a + s * x, b + s * z, y + rib),
              color,
              s * (k === 0 ? -1 : 1) > 0,
            );
          }
      }
    });
    for (const [a, b, c, d] of [
      [37.48, 42.5, 14.52, 15.07],
      [37.48, 42.5, 18.33, 18.88],
      [37.48, 38.04, 15.07, 18.33],
      [41.93, 42.5, 15.07, 18.33],
    ])
      box(out, 'ashlar', a, b, c, d, courtGrade - 0.12, courtGrade + 0.36, tint(grey, 1.03));
  }
}

function cornices(out, F, a, b, y, detail) {
  for (const [i, [offset, h, extrude]] of [
    [-0.41, 0.11, 0.12],
    [-0.25, 0.14, 0.24],
    [-0.071, 0.074, 0.32],
  ].entries()) {
    if (detail === 0 && i !== 2) continue;
    fbox(
      out,
      i === 1 ? 'dark' : 'trim',
      F,
      a,
      b,
      y + offset,
      y + offset + h,
      -0.017,
      extrude,
      tint(i === 1 ? grey : pale, 1.02),
      true,
    );
  }
  if (detail === 3)
    for (let j = a + 0.26; j < b - 0.17; j += 0.56) {
      fbox(
        out,
        'trim',
        F,
        j - 0.058,
        j + 0.058,
        y - 0.526,
        y - 0.227,
        0.053,
        0.281,
        tint(pale, 0.87 + 0.14 * shade(Math.round(j * 20) + 61)),
      );
    }
}

function canopy(out, u, z, y, r, h, detail, big = false) {
  const profile =
    detail === 0
      ? [
          [0, 1],
          [0.62, 0.815],
          [1, 0],
        ]
      : detail === 1
        ? [
            [0, 1],
            [0.27, 1.008],
            [0.73, 0.66],
            [1, 0],
          ]
        : [
            [0, 1],
            [0.115, 1.011],
            [0.239, 0.974],
            [0.43, 0.886],
            [0.63, 0.742],
            [0.801, 0.542],
            [0.922, 0.33],
            [0.976, 0.145],
            [1, 0],
          ];
  const rings =
    detail === 2 ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1) : profile;
  lathe(
    out,
    'roof',
    xz(u, z),
    rings.map(([a, b]) => [y + h * a, r * b, r * b]),
    detail === 3 ? (big ? 40 : 26) : detail === 2 ? 18 : detail === 1 ? 9 : 8,
    cupola,
  );
  if (detail > 1 || (detail === 1 && big)) {
    const step = r * 0.06,
      fin = y + h;
    lathe(
      out,
      'trim',
      xz(u, z),
      [
        [fin - 0.025, step * 1.25, step * 1.25],
        [fin + step * 0.47, step, step],
        [fin + step * 1.36, step * 0.51, step * 0.51],
        [fin + step * 1.85, 0, 0],
      ],
      detail === 3 ? 12 : 7,
      tint(pale, 0.83),
    );
  }
}

function stonePillar(o, u, z, y, h, detail, r = 0.245) {
  const c = tint(ochre, 0.9 + 0.19 * shade(Math.round(u * 6 + z * 11)));
  if (detail < 2) {
    box(o, 'stone', u - r, u + r, z - r, z + r, y, y + h, c);
    return;
  }
  box(
    o,
    'ashlar',
    u - r * 1.36,
    u + r * 1.36,
    z - r * 1.36,
    z + r * 1.36,
    y,
    y + h * 0.082,
    tint(grey, 0.95),
  );
  box(o, 'stone', u - r, u + r, z - r, z + r, y + h * 0.082, y + h * 0.86, c);
  box(o, 'trim', u - r * 1.36, u + r * 1.36, z - r * 1.36, z + r * 1.36, y + h * 0.86, y + h, pale);
  if (detail === 3) {
    for (const q of [0.12, 0.78])
      box(
        o,
        'trim',
        u - r * 1.13,
        u + r * 1.13,
        z - r * 1.13,
        z + r * 1.13,
        y + h * q,
        y + h * q + 0.089,
        pale,
      );
  }
}

function hall(out, detail) {
  if (detail === 0) {
    box(out, 'stone', w, e, n, s, top - 0.18, cornice, ochre);
    box(out, 'stone', e - 0.37, e + 0.55, mid - 5.41, mid + 5.41, top, cornice + 5.62, rust);
  } else {
    for (const [z, len] of [
      [s, s - mid - 5.37],
      [mid - 5.37, mid - n - 5.37],
    ]) {
      const F = plane(e, z, 0, -1),
        bays = [0.265, 0.72].map((f) => [f * len, top + 0.025, 2.27, 3.9]);
      arcade(out, F, 0, len, top, 5.43, bays, detail, { depth: 0.82 });
      cornices(out, F, 0, len, cornice, detail);
    }
    const central = plane(e + 0.35, mid, 0, -1);
    arcade(
      out,
      central,
      -5.44,
      5.44,
      top,
      10.85,
      [
        [0, top + 0.018, 3.55, 7.02],
        [-4.33, top + 0.85, 0.82, 1.31],
        [4.33, top + 0.85, 0.82, 1.31],
        [0, top + 8.41, 1.21, 1.37],
      ],
      detail,
      { depth: 1.08, bright: rust },
    );
    cornices(out, central, -5.52, 5.53, top + 10.83, detail);
    const threshold = site.courtyardPaths[0][0][2];
    for (let i = 0; i < 2; i++) {
      const h = threshold + ((top - threshold) * (i + 1)) / 2;
      fbox(out, 'ashlar', central, -1.82, 1.82, threshold - 0.16, h, 0.049, 0.6 - i * 0.25, grey);
    }
    if (detail > 1) {
      fbox(out, 'trim', central, -1.37, 1.37, top + 8.23, top + 8.45, -0.01, 0.345, pale);
      for (const u of [-0.88, -0.55, -0.22, 0.23, 0.56, 0.89])
        fbox(
          out,
          'dark',
          central,
          u - 0.041,
          u + 0.041,
          top + 8.06,
          top + 8.31,
          0.11,
          0.283,
          deep,
          true,
        );
      if (detail === 3) {
        for (const h of [1.08, 2.78, 6.21, 8.07, 9.54]) {
          for (const s of [-1, 1]) {
            const a = s === -1 ? -5.41 : 2.1,
              b = s === -1 ? -2.1 : 5.41;
            fbox(
              out,
              'trim',
              central,
              a,
              b,
              top + h - 0.09,
              top + h + 0.014,
              0.019,
              0.136,
              tint(pale, 0.84),
            );
          }
        }
        for (const s of [-1, 1]) {
          const x = s * 4.32;
          for (const h of [2.62, 5.18, 7.71, 9.45]) {
            const y = top + h;
            panel(
              out,
              'trim',
              central,
              [
                [x - 0.39, y],
                [x, y - 0.23],
                [x + 0.39, y],
                [x, y + 0.25],
              ],
              [],
              0.084,
              tint(pale, 0.89),
            );
            panel(
              out,
              'dark',
              central,
              [
                [x - 0.095, y],
                [x, y - 0.094],
                [x + 0.095, y],
                [x, y + 0.094],
              ],
              [],
              0.091,
              tint(deep, 1.25),
            );
          }
        }
      }
    }
    box(out, 'roof', w, e, n, s, cornice - 0.43, cornice, grey, true);
    const rear = plane(w, n, 0, 1);
    const sideN = plane(e, n, -1, 0),
      sideS = plane(w, s, 1, 0);
    const niches = [0.12, 0.245, 0.372, 0.5, 0.628, 0.755, 0.88].map((r, j) => [
      (s - n) * r,
      top + 0.57,
      j === 3 ? 1.57 : 1.14,
      j === 3 ? 2.64 : 2.12,
    ]);
    arcade(out, rear, 0, s - n, top, 5.43, niches, detail, { depth: 0.72, bright: ochre });
    for (const [j, [u, y, b, h]] of niches.entries()) {
      panel(
        out,
        'dark',
        rear,
        outline(u, y, b, h, detail),
        [],
        -0.39,
        tint(deep, j === 3 ? 0.84 : 1.02),
      );
      panel(
        out,
        'dark',
        rear,
        outline(u, y, b, h, detail),
        [],
        -0.43,
        tint(deep, j === 3 ? 0.94 : 1.02),
        true,
      );
    }
    for (const [i, side] of [sideN, sideS].entries()) {
      arcade(
        out,
        side,
        0,
        e - w,
        top,
        5.43,
        [
          [5.82, top + 0.76, 1.16, 2.17],
          [
            i === 0 ? 12.225 : 13.48,
            top + (i === 0 ? 0.028 : 0.76),
            i === 0 ? 2.19 : 1.16,
            i === 0 ? 2.94 : 2.17,
          ],
          [21.03, top + 0.76, 1.17, 2.17],
        ],
        detail,
        { depth: 0.81, bright: ochre },
      );
      cornices(out, side, 0, e - w, cornice, detail);
    }
    if (detail > 1)
      for (const u of detail === 2 ? [7.18, 23.27] : [7.18, 12.46, 17.72, 23.27])
        for (const z of [6.31, 12.98, 19.69, 25.72, 31.67, 37.39, 44.05, 50.16]) {
          stonePillar(out, u, z, top, 5.02, detail);
        }
  }
  const rows = [
    [8.63, 14.07, 3.38, 2.14],
    [8.63, 42.08, 3.3, 2.12],
    [20.34, 7.98, 3.81, 2.59],
    [20.34, 18.76, 3.61, 2.34],
    [20.34, 37.37, 3.61, 2.34],
    [20.34, 48.14, 3.81, 2.59],
  ];
  for (const [x, z, r, h] of rows) canopy(out, x, z, cornice - 0.025, r, h, detail);
  if (detail > 1)
    for (const z of [12.88, 23.8, 32.18, 43.08])
      canopy(out, 24.17, z, cornice - 0.016, 0.93, 0.62, detail);
  const domeX = 16.39,
    drumR = 5.43;
  const drumBase = cornice - 0.05,
    drumTop = cornice + 4.05;
  if (detail === 0) {
    box(out, 'stone', domeX - 4.95, domeX + 4.95, mid - 4.67, mid + 4.67, drumBase, drumTop, ochre);
  } else {
    for (const row of [0, 1]) {
      const y = drumBase + row * 1.83,
        h = 1.71;
      for (const x of detail === 1 ? [-5.12, 0, 5.12] : [-5.12, -2.63, 0, 2.63, 5.12])
        for (const z of [-4.52, 4.52]) {
          stonePillar(out, domeX + x, mid + z, y, h, detail, 0.19);
        }
      for (const x of [-5.1, 5.1])
        for (const z of detail === 1 ? [0] : [-2.28, 0, 2.28]) {
          stonePillar(out, domeX + x, mid + z, y, h, detail, 0.188);
        }
      box(
        out,
        'trim',
        domeX - 5.47,
        domeX + 5.47,
        mid - 4.95,
        mid + 4.95,
        y + h,
        y + h + 0.27,
        pale,
        true,
      );
    }
  }
  canopy(out, domeX, mid, drumTop - 0.211, drumR, 3.89, detail, true);
}

function minaret(out, x, z, small, detail) {
  const h = small ? 10.64 : 29.27,
    r = small ? 0.62 : 1.236,
    v = (y) => top + y * h;
  const bands = small ? [0.0, 0.154, 0.222, 0.46, 0.824] : [0, 0.155, 0.382, 0.564, 0.722, 0.846];
  const n = detail === 0 ? 7 : detail === 1 ? 6 : detail === 2 ? 11 : 21;
  const pos = xz(x, z);
  const radius = (t) => r * (1 - 0.46 * t);
  const segments =
    detail < 2
      ? [
          [0, 1],
          [0.21, 0.94],
          [0.62, 0.74],
          [0.877, 0.59],
        ]
      : bands.flatMap((t) => {
          const q = radius(t) / r;
          return [
            [t, q * 1.09],
            [t + 0.013, q * 1.13],
            [t + 0.022, q],
          ];
        });
  segments.push([0.89, radius(0.89) / r]);
  lathe(
    out,
    'stone',
    pos,
    segments.map(([y, b]) => [v(y), r * b, r * b]),
    n,
    ochre,
  );
  for (const [k, t] of bands.entries()) {
    if (
      k === 0 ||
      detail === 0 ||
      (small && k === 1) ||
      (detail === 1 && (small || (k !== 2 && k !== 4)))
    )
      continue;
    const b = radius(t),
      y = v(t),
      h = small ? 0.096 : 0.19;
    lathe(
      out,
      'trim',
      pos,
      [
        [y - h * 1.41, b, b],
        [y - 0.027, b * 1.25, b * 1.25],
        [y + h * 0.53, b * 1.24, b * 1.24],
        [y + h, b, b],
      ],
      n,
      tint(pale, 0.89),
    );
    if (detail > 1) {
      const count = detail === 3 ? 14 : 8;
      for (let i = 0; i < count; i++) {
        const a = (i * tau) / count,
          beta = ((i + 0.34) * tau) / count,
          g = ((i + 0.69) * tau) / count;
        const point = (ra, ang, h) => [pos[0] + ra * Math.cos(ang), h, pos[1] + ra * Math.sin(ang)];
        tri(
          out,
          'dark',
          point(b * 1.007, a, y - h * 2.28),
          point(b * 1.24, beta, y - 0.034),
          point(b * 1.24, g, y - 0.033),
          tint(grey, 0.92),
        );
      }
    }
  }
  const crown =
    detail === 0
      ? [
          [0.887, 0.61],
          [1, 0],
        ]
      : detail === 1
        ? [
            [0.885, 0.638],
            [0.925, 0.568],
            [1, 0],
          ]
        : [
            [0.884, 0.636],
            [0.905, 0.642],
            [0.924, 0.57],
            [0.942, 0.501],
            [0.961, 0.348],
            [0.977, 0.21],
            [1, 0],
          ];
  lathe(
    out,
    'roof',
    pos,
    crown.map(([y, b]) => [v(y), r * b, r * b]),
    n,
    tint(deep, 1.39),
  );
  if (detail === 3 && !small) {
    for (const y of [0.02, 0.032, 0.047, 0.081, 0.097, 0.116, 0.124, 0.182, 0.208]) {
      const b = radius(y) * 1.038,
        m = v(y);
      lathe(
        out,
        shade(Math.round(y * 1000)) > 0.5 ? 'ashlar' : 'trim',
        pos,
        [
          [m - 0.05, b, b],
          [m + 0.057, b + 0.068, b + 0.068],
          [m + 0.11, b, b],
        ],
        16,
        tint(pale, 0.91 + 0.08 * shade(Math.round(y * 130))),
      );
    }
    const f = plane(x + 0.96, z, 0, -1);
    for (const y of [1.05, 1.46, 1.88, 2.36, 2.91, 3.29]) {
      for (const u of [-0.24, 0.24])
        fbox(
          out,
          'trim',
          f,
          u - 0.071,
          u + 0.071,
          top + y - 0.097,
          top + y + 0.145,
          0.031,
          0.12,
          tint(pale, 0.99),
        );
    }
  }
  if (!small && detail > 0) {
    const F = plane(x + 0.57, z, 0, -1);
    const y = v(0.804),
      width = 0.44;
    panel(out, 'dark', F, outline(0, y, width, 1.41, detail), [], 0.14, deep);
  }
}

function roofsAndTowers(out, detail) {
  for (const z of [mid - 3.18, mid + 3.18]) minaret(out, e + 0.39, z, false, detail);
  if (detail > 0)
    for (const x of [w + 0.46, e - 0.48])
      for (const z of [n + 0.62, s - 0.62]) minaret(out, x, z, true, detail);
}

function cloisters(out, detail) {
  const entries = [
    {
      outer: plane(29.19, 1.17, -1, 0),
      inside: plane(29.18, 3.391, 1, 0),
      u: 0,
      v: 39.21,
      roof: [
        [0, 15.8],
        [28.9, 39.21],
      ],
    },
    {
      outer: plane(67.74, 54.79, 1, 0),
      inside: plane(67.71, 52.31, -1, 0),
      u: 0,
      v: 38.37,
      roof: [
        [0, 10.19],
        [20.32, 25.93],
      ],
    },
    {
      outer: plane(68.31, 22.79, 0, -1),
      inside: plane(65.35, 22.78, 0, 1),
      u: 0,
      v: 21.82,
      east: true,
    },
    {
      outer: plane(69.25, 54.76, 0, -1),
      inside: plane(65.42, 54.77, 0, 1),
      u: 0,
      v: 21.87,
      east: true,
    },
  ];
  for (const [side, { outer, inside, u, v, roof, east }] of entries.entries()) {
    // The outer north and south walls face away from the courtyard.
    const actualOuter =
      side === 0 ? plane(29.19, 1.17, -1, 0) : side === 1 ? plane(67.74, 54.79, 1, 0) : outer;
    const h = east ? 3.51 : 3.84;
    const location =
      side === 0 ? plane(68.39, 1.17, -1, 0) : side === 1 ? plane(29.37, 54.79, 1, 0) : actualOuter;
    const insideFace =
      side === 0
        ? inside
        : side === 1
          ? inside
          : side === 2
            ? plane(65.35, 0.97, 0, 1)
            : plane(65.42, 32.9, 0, 1);
    const bays = Math.round(v / (detail === 1 ? 4.2 : east ? 2.67 : 3.03)),
      crown = top + h;
    const outerBays = detail === 2 ? Math.ceil(bays * 0.54) : bays;
    const outside =
      detail > 1
        ? Array.from({ length: outerBays }, (_, i) => [
            ((i + 0.5) * v) / outerBays,
            top + 0.84,
            0.76,
            1.33,
          ])
        : [];
    arcade(out, location, u, v, top, h, outside, detail, {
      depth: 0.61,
      bright: tint(rust, 0.95),
      trim: detail === 3,
    });
    if (detail === 0) continue;
    const gallery = Array.from({ length: bays }, (_, i) => [
      ((i + 0.5) * v) / bays,
      top + 0.025,
      1.94,
      2.88,
    ]);
    arcade(out, insideFace, u, v, top, h - 0.035, gallery, detail, {
      depth: 0.32,
      bright: ochre,
      trim: detail > 1,
    });
    if (detail > 1) cornices(out, insideFace, 0, v, crown, detail === 3 ? 2 : detail);
    for (const [p, q] of roof ?? [
      [0, 1.2],
      [v - 1.43, v],
    ]) {
      fbox(
        out,
        'roof',
        location,
        p,
        q,
        crown - 0.19,
        crown + 0.013,
        -2.28,
        0.123,
        tint(grey, 0.97),
        true,
      );
    }
  }
}

function roundRim(o, u, z, base, detail) {
  const p = xz(u, z),
    n = detail === 3 ? 32 : detail === 2 ? 20 : detail === 1 ? 12 : 8;
  const point = (a, r, y) => [p[0] + r * Math.cos(a), y, p[1] + r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      low = base - 0.26,
      high = base + 0.83 + 0.075 * shade(i);
    for (const [ra, rb, y, h, reverse, c] of [
      [2.97, 2.97, low, high, true, rust],
      [2.64, 2.64, low, high, false, ochre],
      [2.97, 2.64, high, high, true, pale],
      [2.97, 2.64, low, low, false, grey],
    ]) {
      cut(
        o,
        'trim',
        point(a, ra, y),
        point(b, ra, y),
        point(b, rb, h),
        point(a, rb, h),
        tint(c, 0.91 + 0.15 * shade(i)),
        reverse,
      );
    }
    if (detail > 1)
      for (const [ra, rb, y, h, c] of [
        [3.01, 2.88, low - 0.095, low - 0.095, grey],
        [2.88, 2.75, low - 0.095, low - 0.036, pale],
        [2.75, 2.59, low - 0.036, low + 0.013, rust],
      ]) {
        cut(
          o,
          'stone',
          point(a, ra, y),
          point(b, ra, y),
          point(b, rb, h),
          point(a, rb, h),
          tint(c, 0.91 + 0.15 * shade(i + 7)),
        );
      }
  }
}

function gate(out, detail) {
  const a = 68.06,
    b = 78.76,
    z = 27.82,
    half = 4.81,
    landing = top - 0.16;
  const inner = plane(a, z, 0, 1),
    outer = plane(b, z, 0, -1),
    height = 7.28;
  const count = detail === 0 ? 2 : detail === 1 ? 5 : 9;
  for (let i = 0; i < count; i++) {
    const x = b - ((b - a) * i) / count,
      u = b - ((b - a) * (i + 1)) / count,
      y = 0.072 + (landing * (i + 1)) / count;
    box(out, 'ashlar', u, x, z - 2.39, z + 2.39, -0.25, y, tint(i % 2 ? grey : ochre, 0.94));
  }
  for (const s of [-1, 1]) {
    box(
      out,
      'stone',
      a,
      b,
      z + s * 3.64 - 0.92,
      z + s * 3.64 + 0.92,
      -0.27,
      height,
      tint(ochre, 1.01),
    );
  }
  for (const [i, F] of [outer, inner].entries()) {
    arcade(
      out,
      F,
      -half,
      half,
      0.32,
      height - 0.32,
      [
        [0, i === 0 ? 0.372 : landing - 0.014, 3.68, i === 0 ? 4.79 : 3.73],
        [-3.42, 1.34, 0.76, 2.66],
        [3.42, 1.34, 0.76, 2.66],
      ],
      detail,
      { depth: 0.83, bright: rust },
    );
    cornices(out, F, -half, half, height, detail);
    if (detail > 1)
      for (const u of [-3.37, 3.37]) {
        for (let j = 0; j < 7; j++) {
          const y = 1.38 + j * 0.27;
          fbox(out, 'dark', F, u - 0.39, u + 0.39, y, y + 0.045, -0.43, -0.33, deep, true);
        }
        for (const v of [-0.21, 0.0, 0.21])
          fbox(out, 'dark', F, u + v - 0.024, u + v + 0.024, 1.36, 3.38, -0.43, -0.335, deep, true);
      }
  }
  const centerX = (a + b) * 0.5,
    ring = [];
  for (let i = 0; i < [8, 12, 20, 32][detail]; i++) {
    const theta = (i * tau) / [8, 12, 20, 32][detail];
    ring.push([centerX + 2.87 * Math.cos(theta), z + 2.87 * Math.sin(theta)]);
  }
  const roof = [
    [a - 0.19, z - half - 0.21],
    [b + 0.12, z - half - 0.21],
    [b + 0.12, z + half + 0.21],
    [a - 0.19, z + half + 0.21],
  ];
  topFace(out, 'roof', roof, [ring], height + 0.08, tint(grey, 1.12));
  if (detail > 0) topFace(out, 'roof', roof, [ring], height - 0.041, tint(grey, 0.96), true);
  roundRim(out, centerX, z, height + 0.19, detail);
  for (const [u, c, width] of [
    [16.84, -2.21, 4.24],
    [49.82, -2.11, 5.89],
  ]) {
    const F = plane(u, c - 1.92, -1, 0),
      h = top + 4.06;
    arcade(out, F, -width, width, top, 4.06, [[0, top + 0.031, 2.19, 2.94]], detail, {
      depth: 0.58,
    });
    box(out, 'roof', u - width, u + width, c - 1.92, 1.05, h - 0.25, h, grey, true);
    for (const x of [u - width, u + width - 0.6])
      box(out, 'stone', x, x + 0.6, c - 1.84, 1.23, top, h - 0.09, ochre);
  }
}

function build(out, detail) {
  platform(out, detail);
  hall(out, detail);
  roofsAndTowers(out, detail);
  cloisters(out, detail);
  gate(out, detail);
}

export const buildSkyline = layered(outward((out) => build(out, 0)), { over: LAYERS });
export const buildDistrict = layered(outward((out) => build(out, 1)), { over: LAYERS });
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }), { over: LAYERS });
export const buildCloseup = layered(outward((out) => build(out, 3)), { over: LAYERS });
export const buildMaster = buildCloseup;
