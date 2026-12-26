/**
 * Krak des Chevaliers: the outer curtain with its round towers and box machicolations, the square
 * tower of Qalawun with the aqueduct before it, and the inner castle standing on its great stone
 * glacis with the three high towers of the south front, the west wall, the north-west tower and the
 * terraces, court and chapel inside.
 *
 * Frame (footprint.json): the origin is the middle of the inner castle, +X runs east and +Z south.
 * Y = 0 is 640 m above sea level, so `el(700)` is the top of the great south towers. The plan is a
 * published plan registered to the mapped outer wall and inner ring; the levels are measured from
 * two photographs whose cameras were solved from that plan. The ground inside the walls is the
 * model's own: the ward floors at 657-661 m, the moat, the terraces and the court.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const WHITE = rgb('dcd3c0'),
  PALE = rgb('d0c5ae'),
  STONE = rgb('c4b69b'),
  WARM = rgb('c9a77c'),
  GREY = rgb('aba08a'),
  RUBBLE = rgb('9c8d74'),
  ROCK = rgb('8d7f6a'),
  PAVE = rgb('c2b69f'),
  EARTH = rgb('a08f74'),
  WATER = rgb('66705a'),
  BUSH = rgb('5d6a3c'),
  VOID = rgb('2b261f');

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  glacis: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  paving: { slot: 'roof', graph: 'stone', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const el = (metres) => metres - 640;
const pick = (detail, ...values) => values[detail];
const hash = (a, b) => {
  const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return h - Math.floor(h);
};
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/** Weathered limestone: near white high up, ochre and grey in patches lower down. */
const stain = (base, seed, i, j, low) => {
  const h = hash(seed + i * 3.7, j * 1.9 + seed * 0.31);
  const c = mix(base, h > 0.5 ? WARM : GREY, low * (h > 0.5 ? (h - 0.5) * 1.5 : (0.5 - h) * 0.9));
  return c.map((v) => Math.min(1, v * (0.94 + 0.12 * hash(j + seed, i * 2.3))));
};

// ------------------------------------------------------------------------------ building blocks

/** A block of wall along F: the outer face in weathered patches, back, ends and top. */
function wall(
  out,
  F,
  u0,
  u1,
  y0,
  y1,
  thick,
  base,
  detail,
  { seed = 1, patch = 7, low = 0.55, top = PAVE, foot = y0 } = {},
) {
  const nu = detail < 2 ? 1 : Math.max(1, Math.round((u1 - u0) / patch)),
    ny = detail < 2 ? 1 : Math.max(1, Math.round((y1 - foot) / (detail === 3 ? 4 : 6)));
  const P = F.P;
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < ny; j++) {
      const a = u0 + ((u1 - u0) * i) / nu,
        b = u0 + ((u1 - u0) * (i + 1)) / nu;
      const lo = j === 0 ? y0 : foot + ((y1 - foot) * j) / ny,
        hi = foot + ((y1 - foot) * (j + 1)) / ny;
      quad4(
        out,
        'stone',
        P(a, lo, 0),
        P(b, lo, 0),
        P(b, hi, 0),
        P(a, hi, 0),
        stain(base, seed, i, j, low * (1 - j / (ny + 0.5))),
      );
    }
  quad4(
    out,
    'stone',
    P(u1, y0, -thick),
    P(u0, y0, -thick),
    P(u0, y1, -thick),
    P(u1, y1, -thick),
    base,
  );
  // The ends stand inside the towers, so the coarsest level leaves them out.
  if (detail > 0) {
    quad4(out, 'stone', P(u0, y0, -thick), P(u0, y0, 0), P(u0, y1, 0), P(u0, y1, -thick), base);
    quad4(out, 'stone', P(u1, y0, 0), P(u1, y0, -thick), P(u1, y1, -thick), P(u1, y1, 0), base);
  }
  quad4(out, 'paving', P(u0, y1, 0), P(u1, y1, 0), P(u1, y1, -thick), P(u0, y1, -thick), top);
}

/** Frame along the wall from a to b; walking with the outside on the right hand side seen from above. */
const along = (a, b) => ({
  ...facade(a, [b[0] - a[0], b[1] - a[1]]),
  length: Math.hypot(b[0] - a[0], b[1] - a[1]),
});

/** A drum (or part of one) by profile [[y, r]...], weathered, with a paved top. */
function drum(
  out,
  [cx, cz],
  profile,
  sides,
  base,
  detail,
  { from = 0, to = 360, seed = 2, low = 0.5, top = PAVE, slot = 'stone', close = true } = {},
) {
  const A = (i) => ((from + ((to - from) * i) / sides) * Math.PI) / 180;
  const P = (i, r, y) => [cx + Math.cos(A(i)) * r, y, cz + Math.sin(A(i)) * r];
  for (let j = 0; j + 1 < profile.length; j++) {
    const [y0, r0] = profile[j],
      [y1, r1] = profile[j + 1];
    for (let i = 0; i < sides; i++)
      quad4(
        out,
        slot,
        P(i + 1, r0, y0),
        P(i, r0, y0),
        P(i, r1, y1),
        P(i + 1, r1, y1),
        detail < 2 ? base : stain(base, seed, i, j, low * (1 - j / profile.length)),
      );
    if (to - from < 360 && close)
      quad4(out, slot, P(0, r0, y0), P(sides, r0, y0), P(sides, r1, y1), P(0, r1, y1), base);
  }
  const [y, r] = profile.at(-1);
  const ring = Array.from({ length: to - from < 360 ? sides + 1 : sides }, (_, i) => P(i, r, y));
  fan(out, 'paving', ring.reverse(), top);
}

/** Profile cut into rows so the drum shows courses of patches close up. */
const rows = (profile, detail) => {
  if (detail === 0) return [profile[0], profile.at(-1)];
  if (detail < 2) return profile;
  const out = [profile[0]];
  for (let k = 1; k < profile.length; k++) {
    const [y0, r0] = profile[k - 1],
      [y1, r1] = profile[k];
    const n = Math.max(1, Math.round((y1 - y0) / (detail === 3 ? 4.5 : 8)));
    for (let i = 1; i <= n; i++) out.push([y0 + ((y1 - y0) * i) / n, r0 + ((r1 - r0) * i) / n]);
  }
  return out;
};

const plate = (out, F, a, b, y, Y, d, color = VOID) =>
  quad4(out, 'dark', F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
function arch(out, F, u, half, y0, spring, rise, d, steps = 4, color = VOID) {
  const curve = pointedArch(half, rise, steps).map(([x, y]) => F.P(u + x, spring + y, d));
  fan(out, 'dark', [F.P(u - half, y0, d), F.P(u + half, y0, d), ...curve.reverse()], color);
}

/** Broad merlons with a gap between them along the outer edge of a wall top. */
function merlons(
  out,
  F,
  u0,
  u1,
  y,
  height,
  detail,
  { width = 2.6, gap = 1, thick = 0.9, d = 0 } = {},
) {
  const n = Math.max(1, Math.round((u1 - u0) / (width + gap))),
    pitch = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const h = height * (0.75 + 0.3 * hash(i * 1.7 + u1, y));
    fbox(
      out,
      'stone',
      F,
      u0 + i * pitch + gap / 2,
      u0 + (i + 1) * pitch - gap / 2,
      y - 0.3,
      y + h,
      d - thick,
      d,
      i % 3 ? PALE : STONE,
    );
    if (detail === 3)
      plate(
        out,
        F,
        u0 + (i + 0.5) * pitch - 0.12,
        u0 + (i + 0.5) * pitch + 0.12,
        y + 0.35,
        y + h - 0.35,
        d + 0.05,
      );
  }
}

/** Box machicolations: small stone boxes on corbels near the top of the wall. */
function boxes(out, F, u0, u1, y, pitch, detail) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, 'stone', F, u - 0.95, u + 0.95, y - 1.5, y + 0.9, -0.4, 1.1, PALE, { bottom: true });
    if (detail === 3)
      for (const s of [-0.62, 0.62])
        fbox(out, 'stone', F, u + s - 0.24, u + s + 0.24, y - 2.4, y - 1.45, -0.3, 0.8, GREY, {
          bottom: true,
        });
  }
}

const loops = (out, F, list, y, h = 1.8, d = 0.06) => {
  for (const u of list) plate(out, F, u - 0.17, u + 0.17, y, y + h, d);
};

// ------------------------------------------------------------------------------ outer curtain

/** Round towers of the west and north curtain: centre, radius, foot and top. */
const TOWERS = [
  { c: [-12, -109.6], r: 5.3, foot: 650, top: 669.4 },
  { c: [-44, -79.8], r: 5, foot: 654, top: 669.6 },
  { c: [-54, -35.6], r: 5, foot: 655, top: 669.8 },
  { c: [-63.4, 12.4], r: 5, foot: 655, top: 670.6 },
  { c: [-71, 57], r: 5.1, foot: 655, top: 671.4 },
];

/** The curtain, walked with the outside to the right: west from the north tower, south, east, north. */
const CURTAIN = [
  { a: [-15.5, -107.5], b: [-41, -84], top: 667.6, boxes: true, foot: 651 },
  { a: [-47, -76], b: [-52.6, -39.5], top: 668.2, boxes: true, foot: 654 },
  { a: [-54.6, -31], b: [-61.8, 8.5], top: 668.8, boxes: true, foot: 655 },
  { a: [-63.4, 16.5], b: [-70, 53], top: 669.6, boxes: true, foot: 655 },
  { a: [-71, 61], b: [-66.5, 74], top: 671.2, foot: 655 },
  { a: [-53, 86.4], b: [-27, 90], top: 673, foot: 656 },
  { a: [-14, 91.6], b: [13, 95], top: 672.4, foot: 656 },
  // These two meet at the bare south-east corner, so neither runs past it (`e0`, `e1`).
  { a: [21, 96], b: [55.6, 97.5], top: 672.4, foot: 650, e1: 0 },
  { a: [55.6, 97.5], b: [63.6, 72], top: 674.6, foot: 647, e0: 0 },
  { a: [70, 58.5], b: [77.6, 20], top: 669, foot: 648, arcade: true },
  { a: [77.6, 21], b: [77.4, 3], top: 669, foot: 648, arcade: true },
  { a: [76, -14], b: [73, -36], top: 672.5, foot: 650 },
  { a: [66.6, -45], b: [61.8, -82], top: 670.4, foot: 648, boxes: true },
  { a: [61.8, -81], b: [57.8, -96], top: 670.4, foot: 648 },
  { a: [42.5, -93.6], b: [30, -98.5], top: 668.6, foot: 649 },
  { a: [18.5, -103], b: [-8.5, -108.4], top: 667.6, boxes: true, foot: 650 },
];

function curtain(out, detail) {
  CURTAIN.forEach((w, k) => {
    const F = along(w.a, w.b),
      base = el(w.foot - 12),
      top = el(w.top);
    wall(
      out,
      F,
      -(w.e0 ?? 0.6),
      F.length + (w.e1 ?? 0.6),
      base,
      top,
      k === 8 || k === 7 ? 2.4 : 3,
      mix(k % 2 ? PALE : STONE, WARM, 0.18),
      detail,
      { seed: k + 3, foot: el(w.foot), low: 0.8 },
    );
    if (detail === 0) return;
    if (detail > 1) merlons(out, F, 0.6, F.length - 0.6, top, 1.5, detail);
    else if (F.length > 12) fbox(out, 'stone', F, 0, F.length, top - 0.2, top + 1.2, -0.9, 0, PALE);
    if (w.boxes && detail > 1) boxes(out, F, 1.5, F.length - 1.5, top - 0.4, 4.9, detail);
    if (w.boxes && detail > 1) {
      // The gallery of niches along the inner side of the ward wall.
      const G = along(w.b, w.a),
        n = Math.max(2, Math.round(F.length / 5.6)),
        B = { ...G, P: (u, y, d) => G.P(u, y, d + 3) };
      for (let i = 0; i < n; i++)
        arch(
          out,
          B,
          ((i + 0.5) * F.length) / n,
          1.2,
          el(661.4),
          el(663.3),
          1.3,
          0.08,
          detail === 3 ? 4 : 2,
        );
    }
    if (w.arcade)
      for (let i = 0, n = Math.round(F.length / 5.6); i < n; i++)
        if (detail > 1)
          arch(
            out,
            F,
            ((i + 0.5) * F.length) / n,
            1.9,
            el(662),
            el(664.2),
            2,
            0.1,
            detail === 3 ? 5 : 3,
            rgb('6d604c'),
          );
    if (detail === 3)
      loops(
        out,
        F,
        Array.from({ length: Math.floor(F.length / 5) }, (_, i) => 2.5 + i * 5),
        el(w.foot + 7.4),
      );
  });

  for (const [k, t] of TOWERS.entries()) {
    const n = pick(detail, 6, 10, 16, 24);
    drum(
      out,
      t.c,
      rows(
        [
          [el(t.foot - 12), t.r + 0.9],
          [el(t.foot + 1), t.r + 0.55],
          [el(t.foot + 5), t.r],
          [el(t.top), t.r],
        ]
          .slice(detail === 0 ? 2 : 0)
          .map((p, i) => (detail === 0 && i === 0 ? [el(t.foot - 12), t.r] : p)),
        detail,
      ),
      n,
      k % 2 ? WHITE : PALE,
      detail,
      { seed: 20 + k },
    );
    if (detail === 0) continue;
    crown(out, t.c, t.r, el(t.top), detail, {
      merlon: k === 4 ? 1.1 : 1.4,
      corbels: k === 4,
    });
    if (detail === 3)
      for (const a of [150, 205, 255])
        loops(
          out,
          facade(
            [
              t.c[0] + Math.cos(((a + k * 9) * Math.PI) / 180) * t.r,
              t.c[1] + Math.sin(((a + k * 9) * Math.PI) / 180) * t.r,
            ],
            [Math.sin(((a + k * 9) * Math.PI) / 180), -Math.cos(((a + k * 9) * Math.PI) / 180)],
          ),
          [0],
          el(t.foot + 6.5),
          2,
          0.16,
        );
  }

  // The big round tower of the south-west corner, with a flared foot and a corbelled crown.
  const big = [-60, 79];
  drum(
    out,
    big,
    rows(
      [
        [el(642), 10.6],
        [el(657), 10.4],
        [el(662.5), 8.9],
        [el(673), 8.6],
      ]
        .slice(detail === 0 ? 1 : 0)
        .map((p, i) => (detail === 0 && i === 0 ? [el(642), 10] : p)),
      detail,
    ),
    pick(detail, 9, 14, 22, 32),
    WHITE,
    detail,
    { seed: 31, low: 0.8 },
  );
  if (detail > 0) crown(out, big, 8.6, el(673), detail, { merlon: 0.8, corbels: true });

  squareTower(out, detail);
  eastWorks(out, detail);
}

/** Crown of a round tower: a corbel table and a low broken parapet round the paved top. */
function crown(out, c, r, y, detail, { merlon = 1.2, corbels = false, from = 0, to = 360 } = {}) {
  const n = detail === 1 ? 10 : detail === 2 ? 16 : 24;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI,
      degrees = (a * 180) / Math.PI;
    if (degrees < from || degrees > to) continue;
    const F = facade([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], [Math.sin(a), -Math.cos(a)]),
      half = r * Math.tan(Math.PI / n) * (detail === 1 ? 1.05 : 0.98);
    if (corbels)
      fbox(
        out,
        'stone',
        F,
        -half * 1.03,
        half * 1.03,
        y - 1.3,
        y + 0.2,
        -0.8,
        0.55,
        i % 2 ? PALE : WHITE,
        { bottom: true },
      );
    if (corbels && detail === 3)
      fbox(out, 'stone', F, -0.3, 0.3, y - 2.1, y - 1.25, -0.4, 0.4, GREY, {
        bottom: true,
      });
    if (detail === 1 || i % 4 !== 3)
      fbox(
        out,
        'stone',
        F,
        -half,
        half,
        y - 0.2,
        y + merlon * (0.8 + 0.4 * hash(i, r)),
        -0.8,
        corbels ? 0.45 : 0,
        i % 3 ? PALE : STONE,
      );
  }
}

/** The square Mamluk tower in the middle of the south front. */
function squareTower(out, detail) {
  const ring = [
      [-29, 86.5],
      [-29.8, 104.6],
      [-13.6, 106.4],
      [-11.4, 88.4],
    ],
    top = el(684);
  extrude(out, 'stone', ring, el(646), top, PALE, {
    topSlot: 'paving',
    topColor: PAVE,
  });
  for (let k = 0; k < 4; k++) {
    const F = along(ring[k], ring[(k + 1) % 4]);
    if (detail > 0)
      fbox(
        out,
        'stone',
        F,
        -0.6,
        F.length + 0.6,
        top - 1.2,
        top + 1,
        -1,
        0.7,
        k === 0 ? PALE : WHITE,
        { bottom: true },
      );
    if (detail > 1) {
      const n = Math.max(1, Math.round(F.length / 5)),
        m = 4;
      // Patches of the big smooth blocks.
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const a = (i * F.length) / n,
            b = ((i + 1) * F.length) / n,
            y = el(646) + ((top - 1.2 - el(646)) * j) / m,
            Y = el(646) + ((top - 1.2 - el(646)) * (j + 1)) / m;
          quad4(
            out,
            'stone',
            F.P(a, y, 0.12),
            F.P(b, y, 0.12),
            F.P(b, Y, 0.12),
            F.P(a, Y, 0.12),
            stain(k === 1 ? WHITE : PALE, 40 + k, i, j, 0.5 * (1 - j / m)),
          );
        }
      for (let u = 1; u < F.length - 0.5; u += detail === 3 ? 1.5 : 3)
        fbox(out, 'stone', F, u - 0.3, u + 0.3, top - 2.2, top - 1.15, -0.2, 0.55, GREY, {
          bottom: true,
        });
      loops(out, F, [F.length * 0.3, F.length * 0.7], el(675), 2, 0.2);
      if (detail === 3) merlons(out, F, 0, F.length, top + 1, 0.9, 2, { d: 0.6, thick: 0.7 });
    }
  }
  if (detail > 1) abox(out, 'paving', [-24, top - 0.2, 91], [-19, top + 2.2, 96], PALE);
}

function eastWorks(out, detail) {
  // Tower 4, the ruined great square tower in front of the east curtain, with a battered foot.
  const t4 = [
    [75.4, -15],
    [86.6, -17.4],
    [89, 1.6],
    [77.4, 4],
  ];
  loft(
    out,
    [
      [t4[0], t4[1], t4[2], t4[3]],
      [
        [75.8, -13.6],
        [84.6, -15.6],
        [87, 0.4],
        [77.6, 2.8],
      ],
    ],
    el(636),
    el(659),
    STONE,
    detail,
    5,
  );
  extrude(
    out,
    'stone',
    [
      [75.8, -13.6],
      [84.6, -15.6],
      [87, 0.4],
      [77.6, 2.8],
    ],
    el(658.5),
    el(670.5),
    RUBBLE,
    { topSlot: 'paving', topColor: EARTH },
  );
  // The entrance tower with its low pointed gate.
  extrude(
    out,
    'stone',
    [
      [60, -36],
      [74.6, -36],
      [73.6, -47],
      [60, -47.6],
    ],
    el(640),
    el(674.6),
    WHITE,
    { topSlot: 'paving', topColor: PAVE },
  );
  const gate = along([74.6, -36], [73.6, -47]);
  if (detail > 0) {
    arch(
      out,
      gate,
      5.6,
      detail === 1 ? 2.2 : 1.8,
      el(654),
      el(657.6),
      1.9,
      0.12,
      detail === 3 ? 6 : 3,
    );
    fbox(out, 'stone', gate, 0.6, gate.length - 0.6, el(671.2), el(672.8), -0.3, 0.8, PALE, {
      bottom: true,
    });
    fbox(out, 'stone', gate, 0, gate.length, el(674.4), el(675.8), -0.9, 0, PALE);
  }
  if (detail > 1) loops(out, gate, [2.5, 8.6], el(665), 2, 0.1);
  // North-east: the postern tower and the rounded corner tower.
  extrude(
    out,
    'stone',
    [
      [18.6, -97],
      [31.6, -96],
      [32.2, -108],
      [18.8, -106.5],
    ],
    el(637),
    el(670),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  drum(
    out,
    [25.6, -107.4],
    rows(
      [
        [el(637), 6.9],
        [el(655), 6.6],
        [el(670), 6.6],
      ],
      detail,
    ),
    pick(detail, 4, 8, 12, 18),
    PALE,
    detail,
    { from: 170, to: 370, seed: 51, close: false },
  );
  drum(
    out,
    [50, -96],
    rows(
      [
        [el(636), 9.4],
        [el(655), 8.6],
        [el(670.5), 8.4],
      ],
      detail,
    ),
    pick(detail, 4, 8, 12, 20),
    STONE,
    detail,
    { from: 170, to: 370, seed: 52, close: false },
  );
  extrude(
    out,
    'stone',
    [
      [41.8, -98],
      [58.2, -96],
      [57.4, -84],
      [44, -86],
    ],
    el(637),
    el(670),
    STONE,
    { topSlot: 'paving', topColor: PAVE },
  );
  if (detail > 0)
    // Buildings along the inside of the north-east curtain.
    extrude(
      out,
      'stone',
      [
        [47, -73],
        [60, -75],
        [63.4, -44],
        [52, -42.6],
        [50.6, -52],
        [45, -53],
        [45.6, -61],
        [48.4, -61],
      ],
      el(648),
      el(667),
      RUBBLE,
      { topSlot: 'paving', topColor: PAVE },
    );
  // The south-east tower block over the bend of the ramp, with its corbel table.
  const t22 = [
    [47, 66],
    [51, 56.6],
    [70.4, 58],
    [67.4, 74],
  ];
  extrude(out, 'stone', t22, el(640), el(671), PALE, {
    topSlot: 'paving',
    topColor: PAVE,
  });
  drum(
    out,
    [18, 95.4],
    rows(
      [
        [el(644), 6],
        [el(660), 5.5],
        [el(673.2), 5.4],
      ],
      detail,
    ),
    pick(detail, 4, 7, 12, 18),
    PALE,
    detail,
    { from: 2, to: 184, seed: 53, close: false },
  );
  // Its corbel table and broken parapet, on the half that stands out of the wall.
  if (detail > 0) crown(out, [18, 95.4], 5.4, el(673.2), detail, { merlon: 0.9, corbels: true, from: 8, to: 180 });
  if (detail > 0) {
    const G = along(t22[3], t22[2]);
    fbox(out, 'stone', G, 0, G.length, el(669.8), el(671.8), -0.8, 0.7, PALE, {
      bottom: true,
    });
    if (detail > 1) {
      for (let u = 1; u < G.length; u += 1.6)
        fbox(out, 'stone', G, u - 0.3, u + 0.3, el(668.8), el(669.9), -0.2, 0.5, GREY, {
          bottom: true,
        });
      plate(out, G, 4, 5, el(664), el(666), 0.1);
      plate(out, G, 10, 11, el(664), el(666), 0.1);
    }
  }
  // The square tower between the south-east tower and the bend of the ramp.
  const angle = [
    [43.6, 46],
    [59.6, 43.4],
    [60.8, 57.6],
    [46.4, 58.4],
  ];
  extrude(out, 'stone', [...angle].reverse(), el(650), el(682.4), WHITE, {
    topSlot: 'paving',
    topColor: PAVE,
  });
  if (detail > 0) {
    const E = along(angle[2], angle[1]),
      S = along(angle[3], angle[2]);
    for (const F of [E, S]) {
      fbox(out, 'stone', F, 0, F.length, el(682.2), el(683.2), -0.8, 0, PALE);
      if (detail > 1)
        for (const u of [2.6, 4.4, 8.6, 11])
          plate(out, F, u - 0.45, u + 0.45, el(679), el(680.8), 0.08);
    }
    if (detail > 1) arch(out, S, 4, 1, el(664.2), el(666), 1.1, 0.1, 3);
  }
  // The covered ramp: vaulted ranges behind the east curtain and the open slope between them.
  extrude(
    out,
    'stone',
    [
      [64, 57],
      [70, 58],
      [77.4, 20],
      [77, 3],
      [75.6, -13],
      [73, -35],
      [62, -36],
      [64, -14],
      [66, 8],
    ],
    el(642),
    el(668.4),
    RUBBLE,
    { topSlot: 'paving', topColor: PAVE },
  );
  extrude(
    out,
    'stone',
    [
      [45, 58],
      [62, 58],
      [64.4, 56],
      [66.4, 8],
      [64.4, -14],
      [62.4, -36],
      [44, -36],
      [40, -14],
      [40, 0],
      [48, 20],
    ],
    el(646),
    el(666),
    RUBBLE,
    { topSlot: 'paving', topColor: EARTH },
  );
  // The ruined building in the angle before the inner gate.
  if (detail > 0)
    extrude(
      out,
      'stone',
      [
        [45, -17],
        [58, -20],
        [60.6, -3],
        [48, -0.6],
      ],
      el(660),
      el(673.4),
      RUBBLE,
      { topSlot: 'paving', topColor: PAVE },
    );
  if (detail > 1) {
    const F = along([60.6, -3], [58, -20]);
    for (const u of [4, 9, 14])
      arch(out, F, u, 1.5, el(666.2), el(669), 1.6, 0.1, detail === 3 ? 5 : 3);
  }
}

/** Sloping sides between two rings of the same count: ring k at y0 to ring k at y1. */
function loft(
  out,
  [low, high],
  y0,
  y1,
  color,
  detail,
  patch = 6,
  { slot = 'glacis', open = false, seed = 60, rowHeight = 4 } = {},
) {
  const n = low.length;
  const Y = (y, i) => (Array.isArray(y) ? y[i % n] : y);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const j = (i + 1) % n,
      length = Math.hypot(low[j][0] - low[i][0], low[j][1] - low[i][1]);
    const nu = detail < 2 ? 1 : Math.max(1, Math.round(length / patch)),
      nv = detail < 2 ? 1 : Math.max(1, Math.round((Y(y1, i) - Y(y0, i)) / rowHeight));
    const at = (s, t) => {
      const L = [low[i][0] + (low[j][0] - low[i][0]) * s, low[i][1] + (low[j][1] - low[i][1]) * s],
        H = [
          high[i][0] + (high[j][0] - high[i][0]) * s,
          high[i][1] + (high[j][1] - high[i][1]) * s,
        ],
        a = Y(y0, i) + (Y(y0, j) - Y(y0, i)) * s,
        b = Y(y1, i) + (Y(y1, j) - Y(y1, i)) * s;
      return [L[0] + (H[0] - L[0]) * t, a + (b - a) * t, L[1] + (H[1] - L[1]) * t];
    };
    for (let u = 0; u < nu; u++)
      for (let v = 0; v < nv; v++) {
        const c = detail < 2 ? color : stain(color, seed + i, u, v, 0.35 * (1 - v / nv));
        quad4(
          out,
          slot,
          at((u + 1) / nu, v / nv),
          at(u / nu, v / nv),
          at(u / nu, (v + 1) / nv),
          at((u + 1) / nu, (v + 1) / nv),
          c,
        );
      }
  }
}

// ------------------------------------------------------------------------------ inner castle

/** Outline of the inner castle at the top of its glacis, clockwise seen from above with north up. */
const CORE = [
  [-21.5, -57],
  [-9, -69],
  [6, -71.4],
  [20, -67.8],
  [30.4, -61.6],
  [33.4, -55.6],
  [30.4, -47],
  [37.4, -17],
  [42, -15],
  [43.6, -5],
  [41.4, 0],
  [45.4, 17],
  [50.4, 18],
  [50.4, 34],
  [46, 44.6],
  [33, 50],
  [15, 55.6],
  [-35.8, 47.6],
  [-32.4, 38],
  [-27, -10],
  [-25.7, -20],
];
/** South and west glacis: the edge at the top and the foot in the ward, walked from north-west to south-east. */
const GLACIS = {
  high: [
    [-20.6, -58],
    [-25.9, -20],
    [-32.9, 38],
    [-36.2, 48],
    [15, 56],
    [33.2, 50.4],
    [46.4, 45],
  ],
  low: [
    [-29, -60],
    [-35, -22],
    [-41.6, 38],
    [-45, 55],
    [15.4, 69],
    [40, 61],
    [53, 53],
  ],
  top: [683, 683.6, 683.6, 681.6, 681.6, 681.6, 681.6],
  foot: [660.5, 660.5, 660.5, 659, 659, 660, 664],
};
const TERRACE = 682;
const COURT = [
  [8, -31],
  [23, -34],
  [27.4, -9],
  [29, -2],
  [7, 0.6],
];

function glacis(out, detail) {
  // The low ring runs beside the high ring; draw it with the outside facing out.
  const low = [...GLACIS.low].reverse(),
    high = [...GLACIS.high].reverse(),
    foot = [...GLACIS.foot].reverse().map(el),
    top = [...GLACIS.top].reverse().map(el);
  loft(
    out,
    [low, high],
    foot.map((y) => y - 6),
    top,
    WHITE,
    detail,
    detail === 3 ? 4 : 8,
    { open: true, rowHeight: detail === 3 ? 3 : 8 },
  );
  if (detail > 1) {
    // Caper and fig bushes that grow out of the joints.
    const n = GLACIS.low.length;
    const count = detail === 3 ? 200 : 60;
    for (let k = 0; k < count; k++) {
      const i = Math.floor(hash(k, 5) * (n - 1)),
        s = hash(k, 7),
        t = 0.1 + 0.8 * Math.pow(hash(k, 11), 1.2),
        size = (0.35 + 0.8 * hash(k, 13)) * (detail === 3 ? 1 : 1.5);
      const mixed = (list) => [
        list[i][0] + (list[i + 1][0] - list[i][0]) * s,
        list[i][1] + (list[i + 1][1] - list[i][1]) * s,
      ];
      const L = mixed(GLACIS.low),
        H = mixed(GLACIS.high),
        a = GLACIS.foot[i],
        b = GLACIS.top[i];
      const x = L[0] + (H[0] - L[0]) * t,
        z = L[1] + (H[1] - L[1]) * t,
        y = el(a + (b - a) * t);
      const d = [L[0] - H[0], L[1] - H[1]],
        q = Math.hypot(...d);
      const F = facade([x + (d[0] / q) * 0.1, z + (d[1] / q) * 0.1], [d[1] / q, -d[0] / q]);
      const tip = F.P(0.2 * size, y + size * 0.3, size * 0.9),
        ring = [
          F.P(-size, y - size * 0.4, 0.1),
          F.P(size * 0.8, y - size * 0.5, 0.15),
          F.P(size, y + size * 0.5, -0.45),
          F.P(-size * 0.7, y + size * 0.8, -0.6),
        ];
      for (let m = 0; m < 4; m++)
        tri(out, 'glacis', ring[m], ring[(m + 1) % 4], tip, m % 2 ? BUSH : mix(BUSH, STONE, 0.18));
    }
  }
}

function innerCastle(out, detail) {
  glacis(out, detail);
  extrude(out, 'stone', CORE, el(648), el(TERRACE), PALE, {
    topSlot: 'paving',
    topColor: PAVE,
    holes: detail > 0 ? [COURT] : [],
  });
  if (detail > 0)
    extrude(
      out,
      'paving',
      [
        [6, -33],
        [25, -36],
        [30, -2],
        [31, 0],
        [5, 2],
      ],
      el(672.6),
      el(674.6),
      PAVE,
    );
  // Rock under the north and east walls.
  const N = [
    [-8, -69.6],
    [6, -72],
    [20.4, -68.4],
    [31, -62.2],
    [34, -55.6],
    [31.4, -47],
    [38, -18],
  ];
  const O = [
    [-13, -79],
    [7, -77.6],
    [23, -73.4],
    [35, -64],
    [39.6, -55],
    [37.6, -44],
    [42, -18],
  ];
  loft(out, [[...O].reverse(), [...N].reverse()], el(652), el(667), ROCK, detail, 6, {
    open: true,
    seed: 80,
  });
  if (detail > 1) {
    const list = [];
    for (let i = 0; i + 1 < N.length; i++) list.push(along(N[i + 1], N[i]));
    for (const F of list)
      if (F.length > 8) loops(out, F, [F.length * 0.3, F.length * 0.72], el(676), 1.8, 0.7);
  }
  northWestTower(out, detail);
  westWall(out, detail);
  southTowers(out, detail);
  courtBuildings(out, detail);
}

function northWestTower(out, detail) {
  const ring = [
    [-25.4, -64.4],
    [-18.6, -56.4],
    [-6.8, -67.4],
    [-13.4, -75],
  ];
  extrude(out, 'stone', [...ring].reverse(), el(652), el(690.6), WHITE, {
    topSlot: 'paving',
    topColor: PAVE,
  });
  if (detail === 0) return;
  const west = along([-13.4, -75], [-25.4, -64.4]),
    south = along([-25.4, -64.4], [-18.6, -56.4]);
  for (const F of [
    west,
    south,
    along([-18.6, -56.4], [-6.8, -67.4]),
    along([-6.8, -67.4], [-13.4, -75]),
  ]) {
    fbox(out, 'stone', F, 0, F.length, el(690.4), el(691.4), -0.8, 0, PALE);
    if (detail > 1)
      arch(out, F, F.length / 2, 0.8, el(685), el(687.4), 0.9, 0.08, detail === 3 ? 4 : 2);
  }
  // Tall blind arches that carry the latrine tower over the rock.
  if (detail > 1)
    for (const u of [3.4, 8, 12.6])
      arch(out, west, u, 1.6, el(662), el(674), 1.8, 0.1, detail === 3 ? 5 : 3, rgb('5a5040'));
}

function westWall(out, detail) {
  const top = 691;
  const parts = [
    [[-19.4, -57.6], [-24.8, -21], 687.6],
    [[-26.6, -10.4], [-31.8, 37], top],
  ];
  parts.forEach(([a, b, h], k) => {
    const F = along(a, b);
    wall(out, F, 0, F.length, el(TERRACE - 2), el(h), 2.2, WHITE, detail, {
      seed: 90 + k,
      low: 0.25,
    });
    if (detail > 1)
      for (let u = 3, i = 0; u < F.length - 2; u += 4.4, i++)
        plate(out, F, u - 0.3, u + 0.3, el(h - 4), el(h - 2.6), 0.08);
    if (detail === 3) {
      const G = along(b, a),
        B = { ...G, P: (u, y, d) => G.P(u, y, d + 2.2) };
      for (let u = 3; u < F.length - 2; u += 4.4)
        plate(out, B, u - 0.5, u + 0.5, el(h - 5), el(h - 2.8), 0.08);
      fbox(out, 'stone', B, 0, F.length, el(TERRACE - 0.2), el(TERRACE + 3), -0.2, 1.6, RUBBLE);
    }
  });
  // Half-round tower in the middle of the west wall and the square block behind it.
  extrude(
    out,
    'stone',
    [
      [-28, -21.6],
      [-10, -18.6],
      [-9, -9.4],
      [-28, -10.4],
    ],
    el(660),
    el(690.6),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  drum(
    out,
    [-28, -16],
    rows(
      [
        [el(656), 6],
        [el(676), 5.6],
        [el(690.8), 5.5],
      ],
      detail,
    ),
    pick(detail, 4, 8, 12, 20),
    WHITE,
    detail,
    { from: 88, to: 272, seed: 95, low: 0.3, close: false },
  );
  if (detail > 1) {
    const F = along([-28, -10.4], [-10.6, -9.4]);
    arch(out, F, 10.6, 2.1, el(TERRACE + 0.1), el(685), 2.2, 0.1, detail === 3 ? 6 : 3);
    const E = along([-9, -9.4], [-10, -18.6]);
    arch(out, E, 4.4, 1.3, el(TERRACE + 0.1), el(684.6), 1.4, 0.1, detail === 3 ? 4 : 3);
  }
}

function southTowers(out, detail) {
  const n = pick(detail, 8, 14, 24, 36);
  // South-west tower.
  const sw = [-28.6, 42.2];
  drum(
    out,
    sw,
    rows(
      [
        [el(660), 7.4],
        [el(680), 7],
        [el(699.4), 6.7],
      ],
      detail,
    ),
    n,
    WHITE,
    detail,
    { seed: 101, low: 0.25 },
  );
  if (detail > 0)
    drum(
      out,
      [sw[0] + 1.5, sw[1] + 0.5],
      [
        [el(699), 2.8],
        [el(701.2), 2.6],
      ],
      detail === 1 ? 6 : 9,
      STONE,
      1,
    );
  if (detail === 3)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * Math.PI,
        b = ((i + 1) / 18) * 2 * Math.PI,
        P = (t, y) => [sw[0] + Math.cos(t) * 6.4, el(y), sw[1] + Math.sin(t) * 6.4];
      beam(out, 'dark', P(a, 700.4), P(b, 700.4), 0.12, 0.12, rgb('8b8a85'));
      beam(out, 'dark', P(a, 699.2), P(a, 700.4), 0.12, 0.12, rgb('8b8a85'));
    }
  if (detail > 1)
    for (const a of [140, 215, 95, 60]) {
      const t = (a * Math.PI) / 180,
        F = facade(
          [sw[0] + Math.cos(t) * 6.9, sw[1] + Math.sin(t) * 6.9],
          [Math.sin(t), -Math.cos(t)],
        );
      loops(out, F, [0], el(a > 90 ? 685 : 691), 2.2, 0.16);
    }
  // The middle tower: a D-shaped keep on a wider drum.
  const keep = [2.6, 40.6];
  drum(
    out,
    keep,
    rows(
      [
        [el(660), 13],
        [el(670), 12],
        [el(684), 11.4],
      ],
      detail,
    ),
    n,
    WHITE,
    detail,
    { from: -4, to: 184, seed: 103, low: 0.35, close: false },
  );
  extrude(
    out,
    'stone',
    [
      [-8, 25],
      [12.4, 24],
      [13.2, 41],
      [-7.6, 41],
    ],
    el(670),
    el(700),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  drum(
    out,
    [2.8, 40.8],
    rows(
      [
        [el(676), 10.4],
        [el(700), 10.2],
      ],
      detail,
    ),
    n,
    WHITE,
    detail,
    { from: 0, to: 180, seed: 104, low: 0.15, close: false },
  );
  if (detail > 0) {
    if (detail > 1)
      drum(
        out,
        [2.6, 40.6],
        [
          [el(683.6), 11.7],
          [el(684.5), 11.7],
        ],
        n,
        PALE,
        1,
        { from: -3, to: 183, close: false },
      );
    const F = along([12.4, 24], [-8, 25]);
    const B = { ...F, P: (u, y, d) => F.P(u, y, d) };
    for (const [u, y, h, w] of [
      [6.4, 694, 2.6, 1.3],
      [13.6, 694, 2.6, 1.3],
      [9.6, 688.4, 2.2, 1.2],
    ]) {
      if (detail === 1) {
        plate(out, B, u - w, u + w, el(y), el(y + h), 0.15);
        continue;
      }
      for (const s of [-1, 1]) arch(out, B, u + s * 0.75, 0.5, el(y), el(y + h - 0.5), 0.6, 0.1, 3);
    }
    arch(out, B, 9.4, 1.1, el(TERRACE + 0.2), el(684.2), 1.1, 0.12, detail === 3 ? 5 : 3);
    // Twin windows of the west side, seen from below.
    const W = along([-7.6, 25.2], [-7.6, 41]);
    plate(out, W, 9, 10, el(693), el(695), 0.12);
    plate(out, W, 10.6, 11.6, el(693), el(695), 0.12);
  }
  // Ruined hall between the south-west and the middle tower.
  const hall = along([-24, 46.4], [-7, 48.6]);
  extrude(
    out,
    'stone',
    [
      [-24, 36],
      [-7, 38],
      [-7, 47],
      [-24, 46],
    ],
    el(676),
    el(684),
    RUBBLE,
    { topSlot: 'paving', topColor: PAVE },
  );
  const ruin = along([-23, 37.4], [-7.4, 38.4]);
  const heights = [698.6, 696.8, 697.6, 695.4, 696.6, 694.4];
  for (let i = 0; i < (detail === 0 ? 1 : 6); i++) {
    const w = ruin.length / (detail === 0 ? 1 : 6);
    fbox(
      out,
      'stone',
      ruin,
      i * w - 0.4,
      (i + 1) * w,
      el(682),
      el(heights[i]),
      -1.6,
      0,
      i % 2 ? RUBBLE : GREY,
    );
  }
  if (detail > 1) {
    const R = along([-7.4, 36.8], [-23, 35.8]);
    for (const F of [ruin, R]) {
      for (const u of [3.6, 11.4]) plate(out, F, u - 0.55, u + 0.55, el(691), el(693.2), 0.1);
      for (const u of [3.2, 8, 12.8])
        arch(out, F, u, 1.5, el(684.1), el(685.6), 1.6, 0.1, detail === 3 ? 5 : 3);
    }
    fbox(out, 'stone', hall, 0, hall.length, el(683.6), el(685), -1, 0, PALE);
  }
  // Solid mass between the middle and the south-east tower and its pierced parapet.
  extrude(
    out,
    'stone',
    [
      [12, 24],
      [33, 19],
      [36, 48],
      [15, 54.4],
      [11, 48],
    ],
    el(664),
    el(687),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  const parapet = along([15, 54.4], [35, 48.4]);
  if (detail > 0) {
    fbox(out, 'stone', parapet, 0, parapet.length, el(686.8), el(690.4), -1.1, 0, WHITE);
    if (detail > 1)
      for (let u = 1.6; u < parapet.length - 1; u += 2.3) {
        plate(out, parapet, u - 0.4, u + 0.4, el(687.8), el(689.6), 0.08);
        const Q = along([35, 48.4], [15, 54.4]),
          B = { ...Q, P: (a, y, d) => Q.P(a, y, d + 1.1) };
        plate(out, B, u - 0.4, u + 0.4, el(687.8), el(689.6), 0.08);
      }
    const F = along([33, 19], [12, 24]);
    arch(out, F, 9, 2.7, el(TERRACE + 0.2), el(684), 2.6, 0.12, detail === 3 ? 6 : 3);
    if (detail > 1)
      arch(out, F, 16.4, 2, el(TERRACE + 0.2), el(683.6), 2, 0.12, detail === 3 ? 6 : 3);
  }
  // South-east tower: square to the court, rounded to the field.
  extrude(
    out,
    'stone',
    [
      [32, 18.4],
      [50.6, 18],
      [50.8, 35],
      [32, 35],
    ],
    el(656),
    el(694.6),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  drum(
    out,
    [41.4, 34.8],
    rows(
      [
        [el(656), 10.6],
        [el(676), 9.8],
        [el(694.8), 9.4],
      ],
      detail,
    ),
    pick(detail, 6, 9, 16, 24),
    WHITE,
    detail,
    { from: 0, to: 180, seed: 107, low: 0.3, close: false },
  );
  if (detail > 0) {
    const E = along([50.7, 35], [50.6, 18]);
    for (const [u, y] of [
      [4.6, 687.6],
      [12, 687.6],
    ])
      plate(out, E, u - 1, u + 1, el(y), el(y + 2.8), 0.12);
    if (detail > 1)
      for (const u of [4.8, 11.4]) arch(out, E, u, 0.6, el(679.4), el(681.2), 0.7, 0.1, 3);
    const N = along([50.6, 18], [32, 18.4]);
    if (detail > 1) for (const u of [5, 12]) plate(out, N, u - 0.6, u + 0.6, el(688), el(690), 0.1);
    fbox(out, 'stone', N, 0, N.length, el(694.4), el(695.6), -0.9, 0, STONE);
    fbox(out, 'stone', E, 0, E.length, el(694.4), el(695.6), -0.9, 0, STONE);
  }
}

function courtBuildings(out, detail) {
  // Chapel: a long barrel-vaulted hall whose apse stands out of the east wall.
  const chapel = [
    [4.4, -52],
    [20.4, -61.4],
    [32.6, -60],
    [33.6, -54.6],
    [24.6, -46.4],
    [9.6, -39.6],
  ];
  extrude(out, 'stone', chapel, el(664), el(687.6), PALE, {
    topSlot: 'paving',
    topColor: PAVE,
  });
  if (detail === 0) return;
  // Great hall and its gallery on the west side of the court.
  extrude(
    out,
    'stone',
    [
      [-6.6, -34.4],
      [2.8, -33],
      [1, -8],
      [-8.4, -9],
    ],
    el(664),
    el(686),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  extrude(
    out,
    'stone',
    [
      [2.6, -32],
      [8.6, -31],
      [7.2, -7.4],
      [0.8, -8],
    ],
    el(664),
    el(683.4),
    WHITE,
    { topSlot: 'paving', topColor: PAVE },
  );
  // East range over the gate passage and the vaulted buildings along the court.
  extrude(
    out,
    'stone',
    [
      [27.4, -46],
      [30.6, -46.4],
      [37.6, -17],
      [41.6, 0],
      [45.4, 18],
      [38, 18.4],
      [31, -10],
    ],
    el(664),
    el(686.4),
    RUBBLE,
    { topSlot: 'paving', topColor: PAVE },
  );
  if (detail === 1) return;
  const court = along([28.6, -2.6], [23.4, -33]);
  const inner = along([31, -10], [27.4, -46]);
  for (const u of [4, 10, 16, 22])
    arch(out, court, u, 1.6, el(674.7), el(677.6), 1.8, 0.1, detail === 3 ? 5 : 3);
  for (const u of [5, 12, 19, 27])
    arch(out, inner, u, 1.4, el(682.3), el(683.9), 1.4, 0.1, detail === 3 ? 5 : 3);
  // The vaulted gallery of the great hall opens on the court with tracery and two doors.
  const gallery = along([7.2, -7.4], [8.6, -31]);
  for (let i = 0; i < 7; i++) {
    const u = 2 + i * 3.25,
      door = i === 1 || i === 4;
    arch(
      out,
      gallery,
      u,
      1.15,
      el(door ? 674.7 : 676.6),
      el(679.6),
      1.6,
      0.1,
      detail === 3 ? 6 : 3,
    );
    if (detail === 3) {
      fbox(out, 'stone', gallery, u + 1.35, u + 1.9, el(674.6), el(682.6), -0.1, 0.5, WHITE);
      if (!door)
        fbox(out, 'stone', gallery, u - 0.1, u + 0.1, el(676.6), el(680.4), -0.1, 0.22, WHITE);
    }
  }
  const west = along([4.4, -52], [9.6, -39.6]);
  arch(
    out,
    west,
    west.length / 2,
    1.3,
    el(TERRACE + 0.1),
    el(683.8),
    1.4,
    0.1,
    detail === 3 ? 5 : 3,
  );
  // Stairs from the court up to the south platform.
  const steps = detail === 3 ? 10 : 5;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    abox(
      out,
      'paving',
      [20.5, el(674.4), -16 + 14 * t],
      [25.5, el(674.6 + 7.4 * ((i + 1) / steps)), -1.6],
      i % 2 ? PAVE : STONE,
    );
  }
  // Curb round the edge of the great west terrace.
  const F = along([-9.6, 1], [-14, 32]);
  fbox(out, 'stone', F, 0, F.length, el(TERRACE - 0.2), el(TERRACE + 1), -0.7, 0, GREY);
  if (detail === 3) {
    for (const [x, z] of [
      [-20, 6],
      [-19, 20],
      [14, 10],
      [22, 14],
      [5, 14],
      [-2, 20],
    ])
      abox(
        out,
        'dark',
        [x - 0.6, el(TERRACE - 0.3), z - 0.6],
        [x + 0.6, el(TERRACE + 0.14), z + 0.6],
        rgb('57503f'),
      );
    const V = along([33.6, -54.6], [32.6, -60]);
    loops(out, V, [2.6], el(677), 2.6, 0.1);
  }
}

// ------------------------------------------------------------------------------ wards, moat, aqueduct

function wards(out, detail) {
  if (detail === 0) {
    const floor = [
      [-15, -105],
      [-44, -78],
      [-61, 12],
      [-68, 58],
      [-54, 80],
      [18, 84],
      [54, 95],
      [62, 60],
      [66, 0],
      [63, -40],
      [59, -84],
      [28, -97],
    ];
    extrude(out, 'paving', floor, el(654), el(660), EARTH);
    const range = [
      [-54, 70.5],
      [21, 82.6],
      [18.6, 94],
      [-54, 84.8],
    ];
    extrude(out, 'stone', range, el(659), el(672), PALE, { topSlot: 'paving', topColor: PAVE });
    return;
  }
  // West and north wards, one step apart, the low north-east ward and the cobbled south terrace.
  extrude(
    out,
    'paving',
    [
      [-16, -104.6],
      [-40, -82],
      [-45, -76],
      [-51, -39],
      [-52.8, -31],
      [-60, 9],
      [-61.6, 17],
      [-68.2, 54],
      [-68, 61],
      [-63, 72],
      [-46, 74],
      [-40, 40],
      [-28, -30],
      [-10, -60],
    ],
    el(654.6),
    el(661.2),
    EARTH,
  );
  extrude(
    out,
    'paving',
    [
      [-16, -104],
      [-9, -106],
      [18, -100.8],
      [30, -96],
      [42, -91.6],
      [46, -90],
      [50, -62],
      [44, -40],
      [30, -40],
      [0, -60],
      [-20, -56],
    ],
    el(654.2),
    el(659.4),
    EARTH,
  );
  extrude(
    out,
    'paving',
    [
      [43, -91],
      [56.5, -91],
      [60, -80],
      [64, -46],
      [62, -34],
      [40, -30],
      [36, -50],
    ],
    el(653.8),
    el(657.6),
    EARTH,
  );
  // Moat between the glacis and the south stables.
  extrude(
    out,
    'paving',
    [
      [-52, 50],
      [-40, 52],
      [16, 64],
      [42, 56],
      [46, 70],
      [30, 80],
      [-50, 76],
    ],
    el(654.9),
    el(658.6),
    WATER,
  );
  extrude(
    out,
    'stone',
    [
      [-54, 70.5],
      [-45, 70],
      [21, 82.6],
      [18.6, 94],
      [-12, 90.2],
      [-28, 88.4],
      [-54, 84.8],
    ],
    el(646),
    el(672),
    PALE,
    { topSlot: 'paving', topColor: PAVE },
  );
  extrude(
    out,
    'paving',
    [
      [17.8, 81],
      [48, 66],
      [61.6, 72],
      [54.4, 95.4],
      [17.8, 94.6],
    ],
    el(653.4),
    el(664),
    EARTH,
  );
  if (detail > 1) {
    const F = along([21, 82.6], [-45, 70]);
    for (let u = 6; u < F.length - 4; u += 8.4)
      arch(out, F, u, 1.3, el(661), el(664), 1.5, 0.1, detail === 3 ? 5 : 3);
    fbox(out, 'stone', F, 0, F.length, el(671.8), el(672.7), -0.8, 0, STONE);
  }
}

function aqueduct(out, detail) {
  if (detail === 0) return;
  const F = along([-45.6, 87], [-44.4, 125]); // faces west
  const top = el(666.4),
    y0 = el(647),
    thick = 2.4,
    piers = [
      [0, 4.6],
      [9.2, 11],
      [15.6, 17.4],
      [22, 23.8],
      [28.4, 38],
    ];
  const B = { ...along([-44.4, 125], [-45.6, 87]) };
  for (const [a, b] of piers) fbox(out, 'stone', F, a, b, y0, top, -thick, 0, PALE);
  for (let i = 0; i + 1 < piers.length; i++) {
    const a = piers[i][1],
      b = piers[i + 1][0],
      half = (b - a) / 2,
      mid = (a + b) / 2,
      spring = el(661.6),
      n = pick(detail, 2, 2, 4, 6);
    const curve = pointedArch(half, 2.6, n).map(([x, y]) => [mid + x, spring + y]);
    for (let k = 0; k + 1 < curve.length; k++) {
      const [p, q] = [curve[k], curve[k + 1]];
      quad4(
        out,
        'stone',
        F.P(p[0], p[1], 0),
        F.P(q[0], q[1], 0),
        F.P(q[0], top, 0),
        F.P(p[0], top, 0),
        PALE,
      );
      quad4(
        out,
        'stone',
        F.P(q[0], q[1], -thick),
        F.P(p[0], p[1], -thick),
        F.P(p[0], top, -thick),
        F.P(q[0], top, -thick),
        PALE,
      );
      quad4(
        out,
        'stone',
        F.P(q[0], q[1], 0),
        F.P(p[0], p[1], 0),
        F.P(p[0], p[1], -thick),
        F.P(q[0], q[1], -thick),
        GREY,
      );
    }
    quad4(
      out,
      'stone',
      F.P(a, top, 0),
      F.P(b, top, 0),
      F.P(b, top, -thick),
      F.P(a, top, -thick),
      STONE,
    );
  }
  if (detail > 1)
    for (const G of [F, { ...B, P: (u, y, d) => B.P(u, y, d + thick) }])
      fbox(out, 'stone', G, 0.2, 37.8, top - 0.1, top + 0.5, -0.5, 0.15, WHITE, { bottom: true });
}

function build(out, detail) {
  wards(out, detail);
  curtain(out, detail);
  innerCastle(out, detail);
  aqueduct(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stone', 'glacis', 'paving', 'dark'],
  });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
