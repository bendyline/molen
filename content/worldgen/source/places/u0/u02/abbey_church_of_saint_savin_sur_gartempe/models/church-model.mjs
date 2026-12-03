import { cleanRing } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  gableOverQuad,
  loft,
  pane,
} from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#f1f3ea', roughness: 0.54 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
};

const stone = rgb('c5b9a4'),
  light = rgb('d1c3ac'),
  base = rgb('aaa18e'),
  cut = rgb('b8ab94');
const tile = rgb('947058'),
  slate = rgb('646b6b'),
  glass = rgb('4b5553'),
  wood = rgb('58463a');
const { floor, axis } = site;
const side = [-axis[1], axis[0]];
const y = (h) => h + floor;
const p = (u, v) => [u * axis[0] + v * side[0], u * axis[1] + v * side[1]];
const rectangle = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];

function window(out, f, x, bottom, w, h, level, isDoor = false) {
  const slot = isDoor ? 'door' : 'glass';
  const color = isDoor ? wood : glass;
  if (level < 3) {
    pane(out, f, x, y(bottom), w, h, {
      head: 'round',
      level: Math.max(1, level),
      panel: slot,
      frame: 'cut',
      field: color,
      surround: light,
      depth: 0.045,
    });
  } else {
    opening(out, f, x, y(bottom), w, h, {
      head: 'round',
      glassSlot: slot,
      frameSlot: 'cut',
      glass: color,
      frame: light,
      frameWidth: 0.17,
      frameDepth: 0.15,
      d: 0.06,
      sill: !isDoor,
      mullions: isDoor ? 0 : 1,
      mullionColor: cut,
    });
  }
}

function gable(out, mesh, ring, eave, ridge, slot = 'roof', tint = tile) {
  extrude(mesh, 'wall', ring, y(-2.5), y(eave), stone, { top: false });
  gableOverQuad(out, slot, ring, y(eave), y(ridge), tint, {
    overhang: 0.19,
    endSlot: 'wall',
    endColor: stone,
  });
}

function eaves(out, ring, h, width = 0.17) {
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]);
    if (f.length > 0.13)
      fbox(out, 'cut', f, 0, f.length, y(h - 0.18), y(h + 0.165), -0.18, width, light);
  }
}

function pier(out, f, u, low, high, half, depth) {
  fbox(out, 'wall', f, u - half, u + half, y(low), y(high), -0.22, depth, base);
  fbox(
    out,
    'cut',
    f,
    u - half - 0.11,
    u + half + 0.11,
    y(high - 0.29),
    y(high + 0.06),
    -0.2,
    depth + 0.12,
    light,
  );
}

function bellStage(out, f, lo, hi, level) {
  const w = f.length * 0.216,
    half = w / 2;
  const arch = roundArch(half, [2, 3, 7, 9][level]);
  const sections = [f.length * 0.275, f.length * 0.725];
  const box = (a, b) => fbox(out, 'wall', f, a, b, y(lo), y(hi), -0.63, 0, stone);
  box(0, sections[0] - half);
  box(sections[0] + half, sections[1] - half);
  box(sections[1] + half, f.length);
  for (const u of sections) {
    const spring = hi - half - 1.05;
    for (let i = 0; i < arch.length - 1; i++) {
      const [a, h] = arch[i],
        [b, k] = arch[i + 1];
      const A = f.P(u + a, y(spring + h)),
        B = f.P(u + b, y(spring + k));
      quad4(out, 'wall', A, B, f.P(u + b, y(hi)), f.P(u + a, y(hi)), stone);
      if (level > 0)
        quad4(
          out,
          'cut',
          B,
          A,
          f.P(u + a, y(spring + h), -0.7),
          f.P(u + b, y(spring + k), -0.7),
          cut,
        );
    }
    if (level > 0) {
      fbox(
        out,
        'cut',
        f,
        u - half - 0.15,
        u - half + 0.075,
        y(lo),
        y(spring + 0.045),
        -0.04,
        0.26,
        light,
      );
      fbox(
        out,
        'cut',
        f,
        u + half - 0.075,
        u + half + 0.15,
        y(lo),
        y(spring + 0.045),
        -0.04,
        0.26,
        light,
      );
    }
  }
}

function top(out, mesh, level) {
  const {
    center: [u, v],
    height,
  } = site.spire;
  const baseRing = rectangle(u - 4.46, u + 4.45, v - 4.54, v + 4.57);
  const ring = outwardRing(baseRing);
  extrude(mesh, 'wall', ring, y(-2.64), y(30.01), stone);
  for (const [i, a] of ring.entries()) {
    const f = wallFace(a, ring[(i + 1) % ring.length]);
    if (level === 0) fbox(out, 'cut', f, 0, f.length, y(29.7), y(43.71), -0.73, 0, stone);
    else {
      bellStage(out, f, 30.01, 35.58, level);
      bellStage(out, f, 36.26, 42.66, level);
      if (level > 1) {
        for (const x of [f.length * 0.27, f.length * 0.74]) {
          window(out, f, x, 19.44, 1.87, 7.18, level);
          fbox(out, 'cut', f, x - 0.33, x + 0.33, y(18.6), y(19.37), 0.02, 0.29, light);
        }
        for (const x of [0.43, f.length - 0.43]) pier(out, f, x, 1.37, 29.8, 0.3, 0.39);
      }
    }
    for (const [lo, hi] of [
      [29.4, 30.0],
      [35.58, 36.28],
      [42.66, 43.71],
    ])
      fbox(out, 'trim', f, -0.12, f.length + 0.12, y(lo), y(hi), -0.83, 0.38, light);
  }
  const radial = (center, r) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return p(center[0] + r * Math.cos(a), center[1] + r * Math.sin(a));
    });
  const base = radial([u, v], 4.36);
  loft(
    out,
    'cut',
    base,
    [
      [y(43.48), 1],
      [y(46.6), 0.91],
      [y(53.2), 0.71],
      [y(64.7), 0.39],
      [y(75.81), 0.027],
      [y(height), 0],
    ],
    cut,
  );
  if (level > 0)
    for (const [du, dv] of [
      [-3.49, -3.53],
      [-3.47, 3.55],
      [3.55, -3.49],
      [3.57, 3.56],
    ]) {
      loft(
        out,
        'cut',
        radial([u + du, v + dv], 0.88),
        [
          [y(42.58), 1],
          [y(46.83), 0.82],
          [y(50.93), 0],
        ],
        light,
      );
      if (level > 1)
        for (const h of [50.6, 54.09, 57.63, 60.79, 64.81, 68.32, 71.56]) {
          const t = (76.21 - h) / 32.48;
          const q = radial([u + du * t, v + dv * t], 0.18 + 0.12 * t);
          loft(
            out,
            'trim',
            q,
            [
              [y(h - 0.31), 1],
              [y(h + 0.43), 0.42],
              [y(h + 0.63), 0],
            ],
            light,
          );
        }
    }
  if (level > 0) {
    const west = facade(p(u - 4.47, 0), side);
    window(out, west, v, 0.18, 3.95, 7.02, level, true);
    fbox(out, 'trim', west, v - 2.62, v + 2.62, y(-0.58), y(0.12), 0.01, 1.18, base);
  }
}

function apse(u0, spring, mid, ru, rv, n) {
  return [
    p(u0, mid - rv),
    ...Array.from({ length: n + 1 }, (_, i) => {
      const t = -Math.PI / 2 + (Math.PI * i) / n;
      return p(spring + ru * Math.cos(t), mid + rv * Math.sin(t));
    }),
    p(u0, mid + rv),
  ];
}

function roundBody(out, mesh, ring, eave, high, level, hasWindows = true) {
  extrude(mesh, 'wall', ring, y(-2.18), y(eave), stone, { top: false });
  loft(
    out,
    'roof',
    ring,
    [
      [y(eave), 1.026],
      [y(eave + 0.34), 1],
      [y(high), 0.042],
    ],
    tile,
    true,
  );
  if (level < 1 || !hasWindows) return;
  const outer = outwardRing(ring);
  for (const [i, a] of outer.entries()) {
    const f = wallFace(a, outer[(i + 1) % outer.length]);
    if (
      f.length < 1.17 ||
      f.normal[0] * axis[0] + f.normal[1] * axis[1] < -0.235 ||
      (i % 2 && f.length < 3.15)
    )
      continue;
    const at = f.length * 0.5;
    window(out, f, at, eave - 5.41, Math.min(1.45, f.length * 0.64), 3.1, Math.min(level, 2));
    if (level >= 2)
      fbox(out, 'trim', f, at - 0.8, at + 0.8, y(eave - 5.5), y(eave - 5.32), -0.021, 0.21, light);
  }
  if (level >= 2) eaves(out, ring, eave - 0.21, 0.15);
}

function naveAndCrossing(out, mesh, level) {
  const nave = rectangle(-40.27, 1.66, -13.72, 6.39);
  const cross = rectangle(-1.11, 10.94, -20.52, 10.81);
  gable(out, mesh, nave, 16.95, 25.4);
  gable(out, mesh, cross, 19.36, 26.97);
  const {
    center: [u, v],
    height,
  } = site.crossing;
  const ring = rectangle(u - 5.23, u + 5.14, v - 5.15, v + 5.09);
  const r = outwardRing(ring);
  extrude(mesh, 'wall', ring, y(19.23), y(27.34), stone);
  if (level === 0) extrude(mesh, 'wall', ring, y(27.2), y(34.46), stone);
  else
    for (const [i, a] of r.entries())
      bellStage(out, wallFace(a, r[(i + 1) % r.length]), 27.33, 34.27, level);
  loft(
    out,
    'roof',
    ring,
    [
      [y(34.27), 1.075],
      [y(34.81), 1.045],
      [y(height - 0.44), 0],
    ],
    tile,
  );
  const hub = facade(p(u, v), axis);
  fbox(out, 'trim', hub, -0.068, 0.068, y(height - 0.6), y(height), -0.06, 0.06, cut);
  const count = [5, 7, 12, 16][level];
  roundBody(out, mesh, apse(8.77, 13.84, -3.43, 7.28, 7.74, count), 18.01, 23.85, level);
  roundBody(out, mesh, apse(9.16, 14.2, -3.41, 10.02, 13.78, count), 10.37, 15.58, level);
  for (const chapel of site.chapels) {
    const ring =
      level === 0 && chapel.ring.length >= 6
        ? chapel.ring.filter((_, i) => i % 2 === 0)
        : chapel.ring;
    roundBody(out, mesh, ring, chapel.eave, chapel.eave + 2.31, level);
  }
  if (level === 0) return;
  for (const [sign, v] of [
    [-1, -13.72],
    [1, 6.39],
  ]) {
    const f = facade(
      p(0, v),
      axis.map((a) => a * sign),
    );
    for (const u of [-33.17, -25.5, -20.1, -14.94, -10.21, -5.6]) {
      const x = u * sign;
      window(out, f, x + 0.72, 7.04, 1.68, 6.29, level);
      if (level > 1) pier(out, f, x - 1.32, -0.48, 15.2, 0.55, 1.26);
    }
  }
  const end = facade(
    p(0, -20.52),
    axis.map((n) => -n),
  );
  window(out, end, -4.92, 8.03, 2.4, 8.51, level);
  if (level > 1) {
    eaves(out, nave, 16.78);
    eaves(out, cross, 19.15);
    pier(out, end, -8.2, -0.47, 18.71, 0.59, 0.82);
    pier(out, end, -1.39, -0.47, 18.57, 0.6, 0.93);
  }
}

function abbeyRange(out, mesh, level) {
  const [range, end] = site.annex;
  const main = rectangle(1.58, 11.83, 10.78, 68.05);
  extrude(mesh, 'wall', range.ring, y(-2.97), y(14.4), stone, { top: false });
  gableOverQuad(out, 'slate', main, y(14.32), y(22.2), slate, {
    overhang: 0.27,
    endSlot: 'wall',
    endColor: stone,
  });
  const endOutline = level === 0 ? rectangle(-9.6, 22.75, 72.8, 94.6) : end.ring;
  extrude(mesh, 'wall', endOutline, y(-3.04), y(13.52), stone);
  for (const ring of [rectangle(-10, 6.04, 84.31, 94.3), rectangle(7.75, 20.38, 76.8, 94.42)])
    loft(
      out,
      'roof',
      ring,
      [
        [y(13.28), 1.02],
        [y(20.2), 0.32],
      ],
      tile,
      true,
    );
  const turret = Array.from({ length: 10 }, (_, i) =>
    p(2.57 + 2.01 * Math.cos(i * Math.PI * 0.2), 86.91 + 2.01 * Math.sin(i * Math.PI * 0.2)),
  );
  extrude(mesh, 'cut', turret, y(-1.96), y(24.31), cut);
  loft(
    out,
    'trim',
    turret,
    [
      [y(23.69), 1.02],
      [y(24.08), 1.11],
      [y(24.51), 1.11],
    ],
    light,
    true,
  );
  if (level === 0) return;
  for (const [u, along, sign] of [
    [11.83, side.map((a) => -a), -1],
    [1.57, side, 1],
  ]) {
    const f = facade(p(u, 0), along);
    for (let v = 14.8; v < 65.3; v += level === 1 ? 7.18 : 4.7) {
      for (const [base, w, h] of [
        [3.28, 1.16, 2.27],
        [8.41, 1.35, 2.98],
      ])
        window(out, f, sign * v, base, w, h, Math.min(level, 2));
    }
  }
  for (let v = 16.4; v <= 65.2; v += level === 1 ? 9.33 : 6.05) {
    const ring = rectangle(8.33, 11.32, v - 0.94, v + 0.94);
    extrude(mesh, 'cut', ring, y(15.05), y(18.37), light, { top: false });
    gableOverQuad(out, 'slate', ring, y(18.29), y(19.97), slate, {
      overhang: 0.12,
      endSlot: 'cut',
      endColor: cut,
    });
    window(
      out,
      facade(
        p(11.325, 0),
        side.map((a) => -a),
      ),
      -v,
      15.86,
      1.02,
      1.53,
      Math.min(level, 2),
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  if (level > 1)
    extrude(mesh, 'cut', cleanRing(site.outline), y(-2.86), y(0.16), base, { top: false });
  naveAndCrossing(out, mesh, level);
  abbeyRange(out, mesh, level);
  top(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
