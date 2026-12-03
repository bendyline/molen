import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
};
const color = {
  white: [0.762, 0.761, 0.727],
  grey: [0.472, 0.478, 0.459],
  humus: [0.438, 0.397, 0.332],
  buff: [0.576, 0.482, 0.366],
  trim: [0.73, 0.678, 0.588],
  stone: [0.521, 0.479, 0.4],
  dark: [0.283, 0.262, 0.219],
  recess: [0.036, 0.034, 0.03],
  wood: [0.171, 0.152, 0.12],
  iron: [0.226, 0.221, 0.187],
};
const rnd = (i) => ((53 * i + 43 * (i % 13) + 17) % 137) / 136;
const shade = (v, t) => v.map((x) => x * t);
const delta = (a, b) => a.map((n, i) => n - b[i]);
const pointAfter = (ring, i) => ring[(i + 1) % ring.length];
const {
  frame: { offset, across, into },
  frame,
  width,
  baseY,
  eave,
  gable,
  footprintUV,
} = site;
const xz = (u, v) => [
  offset[0] + u * across[0] + v * into[0],
  offset[1] + u * across[1] + v * into[1],
];
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, baseY + y, z];
};
const front = facade(frame.offset, frame.across);
const F = (a, b) => {
  const q = xz(...a),
    r = xz(...b);
  return { ...facade(q, delta(r, q)), length: Math.hypot(...delta(r, q)) };
};
const panel = (out, mat, pts, tint) => quad4(out, mat, ...pts, tint);

function footprintBody(out) {
  for (let i = 0; i < footprintUV.length; i++) {
    const a = footprintUV[i],
      b = pointAfter(footprintUV, i);
    panel(
      out,
      'stone',
      [P(a[0], -1.25, a[1]), P(b[0], -1.25, b[1]), P(b[0], 0.21, b[1]), P(a[0], 0.21, a[1])],
      shade(color.stone, 0.95 + rnd(i + 16) * 0.08),
    );
    if (i === 0) continue;
    panel(
      out,
      'lime',
      [P(a[0], 0.21, a[1]), P(b[0], 0.21, b[1]), P(b[0], eave, b[1]), P(a[0], eave, a[1])],
      shade(color.white, 0.93 + 0.09 * rnd(i)),
    );
  }
  const indices = earcut(footprintUV.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => footprintUV[j]);
    const y = eave + 0.02;
    tri(
      out,
      'roof',
      P(a[0], y, a[1]),
      P(b[0], y, b[1]),
      P(c[0], y, c[1]),
      shade(color.trim, 0.96 + 0.075 * rnd(i)),
    );
  }
  const lend = 29.0;
  panel(
    out,
    'roof',
    [
      P(gable.left, eave, 0),
      P(gable.mid, gable.peak, 0),
      P(gable.mid, gable.peak - 0.06, lend),
      P(gable.left, eave, lend),
    ],
    color.trim,
  );
  panel(
    out,
    'roof',
    [
      P(gable.mid, gable.peak, 0),
      P(gable.right, eave, 0),
      P(gable.right, eave, lend),
      P(gable.mid, gable.peak - 0.06, lend),
    ],
    shade(color.trim, 0.92),
  );
  tri(
    out,
    'lime',
    P(gable.right, eave, lend),
    P(gable.left, eave, lend),
    P(gable.mid, gable.peak - 0.06, lend),
    color.white,
  );
}

const rectangular = (u, low, high, span) => [
  [u - span * 0.5, low],
  [u + span * 0.5, low],
  [u + span * 0.5, high],
  [u - span * 0.5, high],
];
function round(u, lo, spring, rise, span, n) {
  const steps = Array.from({ length: n + 1 }, (_, j) => {
    const t = (Math.PI * j) / n;
    return [u + span * 0.5 * Math.cos(t), spring + rise * Math.sin(t)];
  });
  return [[u - 0.5 * span, lo], [u + 0.5 * span, lo], ...steps];
}

function portalWall(out, f, rim, holes, thickness) {
  const borders = [rim, ...holes];
  const points = borders.flat();
  const starts = holes.map((_, i) => borders.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const indices = earcut(points.flat(), starts);
  const at = ([x, y], d) => f.P(x, baseY + y, d);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
    tri(out, 'lime', at(a, 0), at(b, 0), at(c, 0), color.white);
    tri(
      out,
      'lime',
      at(c, -thickness),
      at(b, -thickness),
      at(a, -thickness),
      shade(color.white, 0.92),
    );
  }
  for (const [j, ring] of borders.entries()) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = pointAfter(ring, i);
      const shape = [at(a, 0), at(a, -thickness), at(b, -thickness), at(b, 0)];
      if (j) shape.reverse();
      panel(out, 'trim', shape, shade(color.trim, 0.88 + 0.14 * rnd(i + 5)));
    }
  }
}

function weather(out, detail) {
  if (!detail) return;
  function stain(points, material, tone, depth) {
    const indices = earcut(points.flat());
    const xyz = ([u, v]) => front.P(u, baseY + v, depth);
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
      tri(out, material, xyz(a), xyz(b), xyz(c), tone);
    }
  }
  for (const [i, points] of site.patina.entries()) {
    const tone = i % 4 === 0 ? color.dark : i % 4 === 1 ? color.buff : color.humus;
    const broken = points.flatMap(([x, y], j) => {
      const [u, v] = pointAfter(points, j);
      const wobble = (rnd(i * 14 + j) - 0.5) * 0.19;
      return [
        [x, y],
        [(x + u) * 0.5 + (v - y) * wobble, (y + v) * 0.5 - (u - x) * wobble],
      ];
    });
    stain(
      broken,
      i % 3 === 0 ? 'stone' : 'lime',
      shade(tone, 0.91 + 0.12 * rnd(i)),
      0.012 + i * 0.0005,
    );
  }
  for (const [i, x] of [gable.left, gable.right].entries()) {
    stain(
      [
        [x - 0.33, 0.06],
        [x + 0.18, 0.06],
        [x + 0.04, 1.51],
        [x + 0.17, 2.4],
        [x + 0.08, 4.18],
        [x + 0.11, eave - 0.09],
        [x - 0.16, eave - 0.17],
        [x - 0.1, 4.74],
        [x - 0.29, 4.15],
        [x - 0.23, 3.38],
        [x - 0.1, 2.84],
        [x - 0.24, 1.58],
      ],
      'stone',
      shade(color.dark, 0.86 + i * 0.13),
      0.029,
    );
  }
  const apertures = [
    ...site.openings,
    { ...site.highWindow, high: site.highWindow.spring + site.highWindow.rise },
  ];
  for (let i = 0; i < (detail === 1 ? 57 : detail === 2 ? 166 : 238); i++) {
    const x = 0.26 + 20.37 * rnd(i * 17 + 2),
      y = 0.24 + (eave - 0.54) * rnd(i * 41 + 29);
    const w = 0.025 + 0.28 * rnd(i + 19),
      h = 0.028 + 0.19 * rnd(i * 3 + 44);
    if (
      apertures.some(
        (a) =>
          Math.abs(x - a.x) < a.width * 0.5 + w + 0.14 &&
          y + h > a.low - 0.1 &&
          y - h < a.high + 0.14,
      )
    )
      continue;
    const outline = [
      [x - w, y],
      [x - w * 0.42, y - h * 0.74],
      [x + w * 0.21, y - h],
      [x + w, y - h * 0.3],
      [x + w * 0.81, y + h * 0.49],
      [x + w * 0.1, y + h * 0.45],
      [x - w * 0.17, y + h],
    ];
    const tone = i % 5 > 1 ? color.white : i % 5 === 1 ? color.humus : color.grey;
    stain(outline, 'stone', shade(tone, 0.85 + 0.15 * rnd(i + 7)), 0.019 + i * 0.000018);
  }
  if (detail >= 2) {
    const fascia = [
      [0, eave],
      [gable.left, eave],
      [gable.mid, gable.peak],
      [gable.right, eave],
      [width, eave],
    ];
    for (let part = 0; part < fascia.length - 1; part++) {
      const [x1, h1] = fascia[part],
        [x2, h2] = fascia[part + 1];
      const edge = Array.from({ length: 16 }, (_, j) => {
        const u = (j + rnd(j * 5 + part * 19) * 0.67) / 16;
        const wear = 0.21 + 0.16 * rnd(j * 7 + part * 17) + 0.22 * rnd(j * 19 + part * 13) ** 2;
        return [x1 + u * (x2 - x1), h1 + u * (h2 - h1) - wear];
      });
      stain(
        [[x1, h1 - 0.13], [x1, h1 - 0.28], ...edge, [x2, h2 - 0.28], [x2, h2 - 0.13]],
        'stone',
        color.dark,
        0.033,
      );
    }
  }
}

function dresser(out, f, aperture, ornate, far = false) {
  const { x, width, low, high, grid, bars, spring } = aperture;
  const side = width * 0.5;
  const box = (slot, a, b, y, z, d1, d2, c) =>
    fbox(out, slot, f, a, b, baseY + y, baseY + z, d1, d2, c);
  const body = far ? 0.025 : -0.66;
  box('wood', x - side, x + side, low, high, body - 0.03, body, grid ? color.wood : color.recess);
  if (!ornate) return;
  const surround = 0.125,
    pad = 0.092;
  for (const v of [x - side - surround, x + side]) {
    box('trim', v, v + surround, low, high, 0, pad, color.trim);
  }
  box(
    'trim',
    x - side - surround,
    x + side + surround,
    high,
    high + 0.14,
    0,
    0.104,
    low < 0.3 ? color.stone : color.trim,
  );
  if (low > 0.3)
    box('trim', x - side - 0.16, x + side + 0.16, low - 0.085, low, 0, 0.17, color.trim);
  if (grid) {
    for (let j = 1; j <= grid; j++) {
      const u = x - side + (j * width) / (grid + 1);
      box('iron', u - 0.025, u + 0.025, low, high, body, body + 0.065, color.iron);
    }
  }
  for (let j = 1; j <= (bars ?? 0); j++) {
    const y = low + (j * (spring - low)) / bars;
    box('iron', x - side, x + side, y - 0.017, y + 0.017, body, body + 0.069, color.iron);
  }
}

function facadeFront(out, detail) {
  const base = [
    [0, 0],
    [width, 0],
    [width, eave],
    [gable.right, eave],
    [gable.mid, gable.peak],
    [gable.left, eave],
    [0, eave],
  ];
  const apertures = site.openings;
  const window = site.highWindow;
  const openings = apertures.map(({ x, width, low, high }) => rectangular(x, low, high, width));
  openings.push(
    round(window.x, window.low, window.spring, window.rise, window.width, detail ? 10 : 5),
  );
  portalWall(out, front, base, openings, 0.62);
  weather(out, detail);
  for (const a of apertures) dresser(out, front, a, detail);
  if (detail >= 2) {
    for (const opening of [apertures[1], apertures[3]]) {
      const { x, high, width: span } = opening;
      fbox(
        out,
        'trim',
        front,
        x - span / 2 - 0.22,
        x + span / 2 + 0.22,
        baseY + high + 0.15,
        baseY + high + 0.25,
        0,
        0.23,
        color.stone,
      );
    }
  }
  const b = { ...window, high: window.spring + window.rise, grid: 3, bars: 2 };
  dresser(out, front, b, detail);
  const y = baseY + eave;
  fbox(out, 'trim', front, 0, gable.left, y - 0.18, y + 0.07, -0.01, 0.16, color.dark);
  fbox(out, 'trim', front, gable.right, width, y - 0.18, y + 0.07, -0.01, 0.16, color.dark);
  for (const [a, b] of [
    [gable.left, gable.mid],
    [gable.mid, gable.right],
  ]) {
    const h = a === gable.mid ? gable.peak : eave;
    const j = b === gable.mid ? gable.peak : eave;
    panel(
      out,
      'trim',
      [
        front.P(a, baseY + h - 0.18, 0.035),
        front.P(b, baseY + j - 0.18, 0.035),
        front.P(b, baseY + j + 0.06, 0.035),
        front.P(a, baseY + h + 0.06, 0.035),
      ],
      color.dark,
    );
  }
  for (const x of [gable.left, gable.right]) {
    fbox(out, 'stone', front, x - 0.1, x + 0.1, baseY + 0.11, y + 0.02, -0.012, 0.06, color.grey);
  }
}

function urn(out, x, y, z, factor, detail) {
  const levels = [
    [0, 0.21],
    [0.12, 0.19],
    [0.23, 0.11],
    [0.35, 0.139],
    [0.49, 0.15],
    [0.57, 0.07],
  ];
  const n = detail < 2 ? 6 : 8;
  const at = (row, i) => {
    const t = (2 * Math.PI * i) / n;
    return P(
      x + row[1] * factor * Math.cos(t),
      y + row[0] * factor,
      z + row[1] * factor * Math.sin(t),
    );
  };
  for (let j = 0; j < levels.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      panel(
        out,
        'stone',
        [at(levels[j], i), at(levels[j], i + 1), at(levels[j + 1], i + 1), at(levels[j + 1], i)],
        shade(color.dark, 0.91 + 0.17 * rnd(i + j)),
      );
    }
  }
  for (let i = 0; i < n; i++) {
    tri(
      out,
      'stone',
      at(levels.at(-1), i),
      at(levels.at(-1), i + 1),
      P(x, y + 0.61 * factor, z),
      color.dark,
    );
  }
}

function campanile(out, x, lift, detail) {
  const y = eave + lift,
    bottom = [x - 1.36, y - 0.05],
    far = [x + 1.36, y - 0.05];
  const rim = [bottom, far, [x + 1.36, y + 2.18], [x - 1.36, y + 2.18]];
  const arch = round(x, y + 0.015, y + 1.29, 0.59, 1.28, detail === 0 ? 4 : detail === 1 ? 8 : 12);
  portalWall(out, front, rim, [arch], 0.64);
  fbox(
    out,
    'trim',
    front,
    x - 1.45,
    x + 1.45,
    baseY + y + 2.11,
    baseY + y + 2.32,
    -0.75,
    0.06,
    color.stone,
  );
  for (const [j, t] of [-0.92, 0, 0.92].entries()) {
    urn(out, x + t, y + 2.29, 0.34, j === 1 ? 1.46 : 1.05, detail);
  }
}

function sideWindows(out, detail) {
  if (!detail) return;
  for (const i of [1, 4, 5]) {
    const a = footprintUV[i],
      b = pointAfter(footprintUV, i);
    const frame = F(a, b);
    const n = Math.max(1, Math.round(frame.length / 4.6));
    for (let j = 1; j <= n; j++) {
      dresser(
        out,
        frame,
        {
          x: (j * frame.length) / (n + 1),
          low: 2.08,
          high: 3.46,
          width: 0.87,
          grid: detail >= 2 ? 2 : 0,
        },
        detail >= 2,
        true,
      );
      if (detail >= 2) {
        const x = (j * frame.length) / (n + 1),
          h = baseY + 0.11 + 0.28 * rnd(i * j);
        fbox(
          out,
          'stone',
          frame,
          x - 1.37,
          x + 1.19,
          h,
          h + 0.29 + 0.26 * rnd(j + 18),
          0,
          0.031,
          shade(color.humus, 0.92 + 0.14 * rnd(j)),
        );
      }
    }
  }
}

function build(out, detail) {
  footprintBody(out);
  facadeFront(out, detail);
  campanile(out, 3.92, 0.06, detail);
  campanile(out, 15.54, 0.0, detail);
  fbox(
    out,
    'trim',
    front,
    gable.mid - 0.66,
    gable.mid + 0.66,
    baseY + gable.peak - 0.1,
    baseY + gable.peak + 0.52,
    -0.61,
    0.036,
    color.stone,
  );
  if (detail) urn(out, gable.mid, gable.peak + 0.5, 0.38, 1.56, detail);
  if (detail >= 2) {
    urn(out, gable.left + 0.62, eave + 0.17, 0.21, 1.17, detail);
    urn(out, gable.right - 0.71, eave + 0.22, 0.21, 1.15, detail);
  }
  sideWindows(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
