/** Tower-specific profiles tied to mapped footprints and public exterior references. */
import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { bays, frustum, surfaces } from './pacific-landmark-geometry.mjs';

export { surfaces };

const red = rgb('b44d39'),
  ivory = rgb('dddcd8'),
  white = rgb('e6e3d7'),
  steel = rgb('b6bbba'),
  gray = rgb('999b96'),
  blu = rgb('698797'),
  blueBright = rgb('8ca5ab'),
  dark = rgb('4f6873'),
  jade = rgb('688b83'),
  sign = rgb('a39d81');
const TAU = 2 * Math.PI,
  blend = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const yP = ([x, z], y) => [x, y, z];
const center = (poly) => poly.reduce((acc, p) => acc.map((x, k) => x + p[k] / poly.length), [0, 0]);
const scale = (poly, t, c = center(poly)) => poly.map((p) => blend(c, p, t));
const rect = (a, b, w) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz);
  return [
    [a[0] - (dz / l) * w, a[1] + (dx / l) * w],
    [b[0] - (dz / l) * w, b[1] + (dx / l) * w],
    [b[0] + (dz / l) * w, b[1] - (dx / l) * w],
    [a[0] + (dz / l) * w, a[1] - (dx / l) * w],
  ];
};
const interpolate = (rows, y) => {
  const k = Math.max(
    1,
    rows.findIndex(([h]) => h >= y),
  );
  const [a, b] = rows[k - 1],
    [c, d] = rows[k];
  return b + ((d - b) * (y - a)) / (c - a);
};

function curtain(out, ring, [y0, y1], radii, level, color = blu, trim = steel) {
  const c = center(ring),
    p = outwardRing(ring),
    a = scale(p, radii[0], c),
    b = scale(p, radii[1], c);
  const rows = level ? Math.max(1, Math.round((y1 - y0) / [1, 21, 7.1, 4.5][level])) : 1;
  for (let k = 0; k < a.length; k++) {
    const j = (k + 1) % a.length;
    const grid = (u, t) =>
      yP(blend(blend(a[k], a[j], u), blend(b[k], b[j], u), t), y0 + (y1 - y0) * t);
    for (let i = 0; i < rows; i++) {
      const t0 = i / rows,
        t1 = (i + 1) / rows,
        split = t1 - (level ? 0.18 / rows : 0);
      quad4(
        out,
        'glass',
        grid(0, t0),
        grid(1, t0),
        grid(1, split),
        grid(0, split),
        (i + k) % 7 === 0 ? blueBright : color,
      );
      if (level) quad4(out, 'trim', grid(0, split), grid(1, split), grid(1, t1), grid(0, t1), trim);
    }
  }
}

function towerLattice(out, p, levels, radii, detail, paint, core) {
  const c = center(p);
  const rings = levels.map((y, i) => scale(p, radii[i], c).map((q) => yP(q, y)));
  if (core) {
    lathe(
      out,
      'concrete',
      c,
      levels.map((y, i) => [y, radii[i] * core, radii[i] * core]),
      detail >= 2 ? 12 : 8,
      gray,
    );
  }
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j],
      h = levels[j],
      shade = paint(h);
    const m = core ? [1.38, 1.24, 0.77, 0.65][detail] : [1.7, 1.55, 1.2, 1.05][detail];
    for (let k = 0; k < p.length; k++) {
      const l = (k + 1) % p.length;
      beam(out, 'trim', a[k], b[k], m, m, shade);
      if (detail) {
        beam(out, 'trim', a[k], a[l], m * 0.66, m * 0.66, shade);
        beam(out, 'trim', a[k], b[l], m * 0.49, m * 0.49, shade);
        if (detail >= 2) beam(out, 'trim', a[l], b[k], m * 0.47, m * 0.47, shade);
        if (detail >= 3) {
          const left = blend(a[k], b[k], 0.5),
            right = blend(a[l], b[l], 0.5);
          beam(out, 'trim', left, right, m * 0.29, m * 0.29, shade);
        }
      }
    }
  }
}

export function tokyoTower(sink, s, detail) {
  const out = withFootprintCaps(sink),
    p = s.feet,
    c = center(p);
  bays(out, s.outline, -2.6, 19.45, detail, { wall: 'concrete', ink: ivory, width: 5, height: 6 });
  const profile = [
    [18.5, 0.738],
    [35, 0.607],
    [51, 0.521],
    [73, 0.405],
    [97, 0.302],
    [124, 0.232],
    [150, 0.185],
    [178, 0.145],
    [208, 0.103],
    [240, 0.077],
    [252, 0.053],
    [275, 0.033],
  ];
  const n = [8, 13, 19, 30][detail];
  const ys = Array.from({ length: n + 1 }, (_, i) => 18.5 + ((275 - 18.5) * i) / n);
  const color = (y) =>
    y < 143 ? red : y < 174 ? ivory : y < 205 ? red : y < 235 ? ivory : y < 266 ? red : ivory;
  towerLattice(
    out,
    p,
    ys,
    ys.map((y) => interpolate(profile, y)),
    detail,
    color,
  );
  for (const [q, h] of [
    [s.mainDeck, 148],
    [s.topDeck, 249],
  ]) {
    extrude(out, 'trim', scale(q, 1.032), h - 4.8, h - 2.8, white);
    curtain(out, q, [h - 2.8, h + 3.13], [1, 1], detail, dark, ivory);
    extrude(out, 'trim', scale(q, 1.038), h + 3.13, h + 4.28, ivory);
  }
  for (const foot of p) {
    const start = blend(c, foot, 1.02),
      end = blend(c, foot, 0.75);
    beam(out, 'trim', yP(start, 4), yP(end, 20), 2.3, 2.3, red);
  }
  lathe(
    out,
    'trim',
    c,
    [
      [273, 2.85, 2.85],
      [292, 2.04, 2.04],
      [300, 1.33, 1.33],
      [311, 1.02, 1.02],
    ],
    detail >= 2 ? 10 : 6,
    ivory,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [311, 1.09, 1.09],
      [332.98, 0.24, 0.24],
    ],
    detail >= 2 ? 10 : 6,
    red,
  );
}

export function skytree(sink, s, detail) {
  const out = withFootprintCaps(sink),
    c = s.frame.c;
  const points = outwardRing(
    Array.from({ length: detail >= 2 ? 9 : 6 }, (_, i) => {
      const a = (i / (detail >= 2 ? 9 : 6)) * TAU + 0.42;
      const r = 30.4 + 5.2 * Math.cos(3 * a);
      return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    }),
  );
  const n = [4, 6, 13, 23][detail],
    ys = Array.from({ length: n + 1 }, (_, i) => 5 + (445 * i) / n);
  const profile = [
    [5, 1],
    [125, 0.79],
    [248, 0.61],
    [346, 0.37],
    [400, 0.32],
    [450, 0.205],
  ];
  const rs = ys.map((y) => interpolate(profile, y));
  extrude(out, 'foundation', s.outline, -2, 3.6, gray);
  towerLattice(out, points, ys, rs, detail, () => white, 7.9);
  const nSides = [8, 14, 24, 32][detail];
  for (const [y, l, hi, r] of [
    [325, 12, 12, 32.5],
    [438, 8, 6.3, 17.1],
  ]) {
    lathe(
      out,
      'trim',
      c,
      [
        [y - l, r * 0.64, r * 0.64],
        [y - 3, r, r],
      ],
      nSides,
      steel,
    );
    lathe(
      out,
      'glass',
      c,
      [
        [y - 3, r, r],
        [y + hi, r * 0.874, r * 0.874],
      ],
      nSides,
      dark,
    );
    lathe(
      out,
      'trim',
      c,
      [
        [y + hi, r * 0.881, r * 0.881],
        [y + hi + 2.16, r * 0.79, r * 0.79],
      ],
      nSides,
      white,
    );
  }
  lathe(
    out,
    'trim',
    c,
    [
      [450, 7.3, 7.3],
      [489, 7.1, 7.1],
      [501, 5.2, 5.2],
      [550, 3.2, 3.2],
      [608, 2.21, 2.21],
      [634, 0.38, 0.38],
    ],
    nSides,
    ivory,
  );
  if (detail >= 2)
    for (const y of [490, 508, 524, 541, 560, 575, 590, 608]) {
      const r = 5.85 - (y - 490) * 0.032;
      lathe(
        out,
        'trim',
        c,
        [
          [y, r, r],
          [y + 0.65, r * 0.97, r * 0.97],
        ],
        nSides,
        white,
      );
    }
}

export function taipei(sink, s, detail) {
  const out = withFootprintCaps(sink),
    p = s.towerBase,
    c = center(p);
  for (const block of s.podiums)
    bays(out, block, -1.5, 29.4, detail, {
      wall: 'concrete',
      ink: gray,
      glazed: dark,
      height: 7,
      width: 7,
    });
  curtain(out, p, [0, 77], [1, 0.91], detail, jade);
  curtain(out, p, [77, 112], [0.91, 0.64], detail, jade);
  const module = 34.84;
  for (let i = 0; i < 8; i++) {
    const lo = 112 + i * module,
      hi = lo + module;
    curtain(out, p, [lo, hi], [0.6, 0.874], detail, jade, steel);
    extrude(out, 'trim', scale(p, 0.875, c), hi - 1.5, hi + 0.17, sign);
  }
  const top = s.crown;
  curtain(out, top, [390.72, 438.8], [1, 0.78], detail, jade);
  extrude(out, 'trim', scale(top, 1.035), 390.55, 392.6, steel);
  frustum(
    out,
    'concrete',
    top,
    [
      [438.7, 0.8],
      [447.9, 0.32],
    ],
    gray,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [447.9, 2.72, 2.72],
      [470, 1.44, 1.44],
      [490, 1.32, 1.32],
      [506, 0.65, 0.65],
      [508, 0.16, 0.16],
    ],
    detail >= 2 ? 12 : 8,
    ivory,
  );
}

function star(c, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * TAU) / n,
      k = r * (0.88 + 0.12 * Math.cos(a * 8));
    return [c[0] + k * Math.cos(a), c[1] + k * Math.sin(a)];
  });
}

export function petronas(sink, s, detail) {
  const out = withFootprintCaps(sink),
    ns = [10, 16, 24, 32][detail];
  const base =
    detail === 0
      ? s.outline.filter((_, j) => j % 8 === 0)
      : s.outline.filter((_, j) => j % 3 === 0);
  extrude(out, 'foundation', base, -2.6, 18.95, gray);
  for (const [c, r] of s.towers) {
    const p = star(c, r, ns),
      heights = [18.8, 240, 295, 325, 355, 370, 391, 413];
    const radii = [1, 1, 0.9, 0.805, 0.677, 0.51, 0.31, 0.18];
    for (let j = 1; j < heights.length; j++) {
      curtain(
        out,
        p,
        [heights[j - 1], heights[j]],
        [radii[j - 1], radii[j - 1] * 0.985],
        detail,
        blu,
        ivory,
      );
      extrude(out, 'trim', scale(p, radii[j - 1]), heights[j] - 0.72, heights[j] + 0.26, ivory);
    }
    lathe(
      out,
      'trim',
      c,
      [
        [411, 4.5, 4.5],
        [418, 3.29, 3.29],
        [429, 1.76, 1.76],
        [451.9, 0.31, 0.31],
      ],
      detail >= 2 ? 12 : 8,
      ivory,
    );
    if (detail >= 1)
      for (const y of [420, 427, 435, 441])
        lathe(
          out,
          'trim',
          c,
          [
            [y, 1.88, 1.88],
            [y + 0.49, 1.65, 1.65],
          ],
          8,
          white,
        );
  }
  const [[a], [b]] = s.towers;
  const p = rect(blend(a, b, 0.149), blend(a, b, 0.851), 3.18);
  curtain(out, p, [170.2, 178.1], [1, 1], detail, dark, ivory);
  extrude(out, 'trim', p, 169.6, 170.4, steel);
  extrude(out, 'trim', p, 178.05, 178.71, steel);
  for (const x of [0.22, 0.78])
    for (const sign of [-1, 1]) {
      const start = blend(a, b, x),
        end = blend(a, b, 0.5);
      const [v, w] = [end[0] - start[0], end[1] - start[1]],
        d = Math.hypot(v, w);
      beam(
        out,
        'trim',
        [start[0] - ((sign * w) / d) * 2.14, 117.5, start[1] + ((sign * v) / d) * 2.14],
        [end[0] - ((sign * w) / d) * 2.14, 170, end[1] + ((sign * v) / d) * 2.14],
        1.34,
        1.34,
        ivory,
      );
    }
}

export function shanghai(sink, s, detail) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s,
    c = frame.c;
  bays(out, outline, -2.5, 12.3, detail, { wall: 'concrete', ink: gray, width: 7, height: 6 });
  const shape = (v) => {
    const n = [12, 18, 26, 36][detail],
      scale = 1 - v * 0.577;
    const twist = v * 2.094 + Math.atan2(frame.u[1], frame.u[0]);
    return outwardRing(
      Array.from({ length: n }, (_, k) => {
        const a = (k * TAU) / n,
          r = (1 + 0.104 * Math.cos(a * 3)) * scale * (frame.half[0] * 0.64 + frame.half[1] * 0.36);
        return [c[0] + r * Math.cos(a + twist), c[1] + r * Math.sin(a + twist)];
      }),
    );
  };
  const floors = [12, 24, 52, 83][detail];
  let previous = shape(0);
  for (let j = 1; j <= floors; j++) {
    const ring = shape(j / floors),
      y0 = 12.2 + (619.8 * (j - 1)) / floors,
      y1 = 12.2 + (619.8 * j) / floors;
    const g = detail ? Math.min(0.62, (y1 - y0) * 0.12) : 0;
    for (let k = 0; k < ring.length; k++) {
      const m = (k + 1) % ring.length,
        t = (y1 - y0 - g) / (y1 - y0);
      const a = yP(previous[k], y0),
        b = yP(previous[m], y0);
      const q = yP(blend(previous[m], ring[m], t), y1 - g),
        r = yP(blend(previous[k], ring[k], t), y1 - g);
      quad4(out, 'glass', a, b, q, r, (j + k) % 7 === 0 ? blueBright : blu);
      if (detail) quad4(out, 'trim', r, q, yP(ring[m], y1), yP(ring[k], y1), steel);
    }
    previous = ring;
  }
  extrude(out, 'trim', previous, 631.98, 632.12, gray);
}

export function burj(sink, s, detail) {
  const out = withFootprintCaps(sink),
    c = s.tip;
  const rings = new Map(s.steps);
  const shape = (r, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU - 0.34;
      return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    });
  const core = shape(21.5, [6, 8, 10, 12][detail]);
  const centerStages = [
    [0, 1],
    [190, 0.98],
    [370, 0.88],
    [520, 0.72],
    [645, 0.55],
    [700, 0.33],
    [744, 0.17],
  ];
  for (let i = 1; i < centerStages.length; i++) {
    const [a, lo] = centerStages[i - 1];
    const [b, hi] = centerStages[i];
    curtain(out, core, [a, b], [lo, hi], detail, blu, ivory);
  }
  const wings = [
    [70, 160, 270, 405, 580, 645, 700],
    [105, 200, 315, 460, 560, 605, 680],
    [130, 235, 360, 520, 545, 625, 660],
  ];
  for (const wing of wings) {
    let y = -0.04;
    for (const roof of wing) {
      const stride = [5, 5, 3, 1][detail];
      const p = rings.get(roof).filter((_, i) => i % stride === 0);
      curtain(out, p, [y, roof], [1, 0.995], detail, blu, ivory);
      extrude(out, 'trim', scale(p, 1.002), roof - 0.18, roof + 0.37, gray);
      y = roof - 0.12;
    }
  }
  lathe(
    out,
    'trim',
    c,
    [
      [744, 3.37, 3.37],
      [760, 2.79, 2.79],
      [795, 1.17, 1.17],
      [828, 0.24, 0.24],
    ],
    detail >= 2 ? 12 : 8,
    ivory,
  );
}
