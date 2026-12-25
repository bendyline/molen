/**
 * Ar-Rahman Mosque, Aleppo, as the open photographs of 2008 to 2022 show it: a low white arcade with
 * pointed arches, a broad brown-tiled dome over its octagonal south-east end, a tall slab with dark
 * tiled balconies behind white arched frames, four small minarets on the slab and two tall square
 * minarets at its far end. +X runs south-east from the slab to the dome, +Z faces the main street
 * to the south-west.
 */
import {
  beam,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  white: { graph: 'stucco', slot: 'wall', roughness: 0.72, metallic: 0 },
  ochre: { graph: 'stucco', slot: 'trim', roughness: 0.8, metallic: 0 },
  darktile: { graph: 'tile_glazed', slot: 'wall', roughness: 0.55, metallic: 0 },
  dome: { graph: 'tile_glazed', slot: 'roof', roughness: 0.5, metallic: 0 },
  bronze: { graph: 'metal_painted', slot: 'roof', roughness: 0.55, metallic: 0.15 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark glazing and shaded openings',
    slot: 'window',
    roughness: 0.55,
    metallic: 0.04,
  },
};

const white = rgb('efeeea'),
  shade = rgb('d9d8d3'),
  ochre = rgb('cb8a4c'),
  pale = rgb('dfb583'),
  tile = rgb('4b434d'),
  tileB = rgb('3d383c'),
  brown = rgb('6e4a42'),
  gold = rgb('d3a463'),
  bronze = rgb('83704c'),
  stone = rgb('cfc4ac'),
  wood = rgb('83553a'),
  dark = rgb('24262a'),
  pane = rgb('343a3e'),
  grey = rgb('8c8780');

// Meters. Plan and heights are fitted to two photographs; the dome stands at C.
const C = [6.7, 3.1];
const R = 15.45;
const WEST = C[0] - 28.9;
const FRONT = C[1] + R;
const REAR = C[1] - 22.1;
const FLOOR = 1.4;
const LOW = 5;
const SPRING = 6;
const APEX = 8.35;
const BAND = 8.9;
const PARAPET = 9.73;
const BASE = -3.4;
const SLAB = { x0: C[0] - 28.7, x1: C[0] - 14.8, z1: C[1] + 15.2, z0: C[1] - 16.4, top: 33.1 };
const GAP = [C[0] - 22.55, C[0] - 20.95];
const TALL = [
  [C[0] - 16.9, C[1] - 18.8],
  [C[0] - 25.8, C[1] - 18.8],
];
const SMALL = [
  [C[0] - 18.3, C[1] + 5],
  [C[0] - 25.3, C[1] + 5],
  [C[0] - 18.3, C[1] - 5.95],
  [C[0] - 25.3, C[1] - 5.95],
];
const polar = (r, degrees) => {
  const a = (degrees * Math.PI) / 180;
  return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
};
const step = 11.4;
// Footprint of the arcade, clockwise from the street end of the slab.
const PLAN = [
  [WEST, FRONT],
  [C[0], FRONT],
  polar(R, 45),
  polar(R, 0),
  polar(R, -45),
  polar(R, -90),
  [C[0] - step, C[1] - R],
  [C[0] - step, REAR],
  [WEST, REAR],
];

/** Keel arch over a half width: steep shoulders that sweep up to a point. */
function keel(h, rise, steps) {
  const half =
    steps > 2
      ? [
          [1, 0],
          [0.95, 0.27],
          [0.74, 0.52],
          [0.36, 0.77],
        ]
      : [
          [1, 0],
          [0.8, 0.48],
        ];
  return [
    ...half.map(([a, b]) => [-a * h, b * rise]),
    [0, rise],
    ...half
      .slice()
      .reverse()
      .map(([a, b]) => [a * h, b * rise]),
  ];
}
/** Two triangles per side between rings with the same number of points. */
function skin(out, slot, low, high, color) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    tri(out, slot, low[i], high[i], low[j], color);
    tri(out, slot, low[j], high[i], high[j], color);
  }
}
const ring = (x, z, count, at) =>
  Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count,
      [r, y] = at(i);
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  });
const diamond = (out, slot, F, u, y, half, d, color) =>
  fan(
    out,
    slot,
    [
      [0, -half],
      [half, 0],
      [0, half],
      [-half, 0],
    ].map(([a, b]) => F.P(u + a, y + b, d)),
    color,
  );
/** Row of small pointed merlons on a wall line. */
function teeth(out, F, u0, u1, y, height, detail) {
  if (detail < 1.5) {
    fbox(out, 'white', F, u0, u1, y, y + height * 0.7, -0.3, 0, pale);
    return;
  }
  const n = Math.max(1, Math.round((u1 - u0) / 1.1)),
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const a = u0 + i * w + 0.03,
      b = a + w - 0.06,
      m = (a + b) / 2,
      s = y + height * 0.42,
      t = y + height;
    const p = (u, v, d) => F.P(u, v, d);
    const outline = [
      [a, y],
      [b, y],
      [b, s],
      [m, t],
      [a, s],
    ];
    fan(
      out,
      'ochre',
      outline.map(([u, v]) => p(u, v, 0)),
      pale,
    );
    if (detail > 1.5)
      fan(
        out,
        'ochre',
        outline
          .slice()
          .reverse()
          .map(([u, v]) => p(u, v, -0.25)),
        pale,
      );
    quad4(out, 'ochre', p(b, s, 0), p(b, s, -0.25), p(m, t, -0.25), p(m, t, 0), pale);
    quad4(out, 'ochre', p(m, t, 0), p(m, t, -0.25), p(a, s, -0.25), p(a, s, 0), pale);
    if (detail > 1.5)
      diamond(out, 'white', F, m, y + height * 0.42, height * 0.26, 0.03, white);
  }
}

/** White screen wall between u0 and u1 with pointed openings; soffits take the lining color. */
function screen(out, F, u0, u1, top, arches, thickness, lining, steps) {
  const face = (a, b, y0, y1) => {
    quad4(out, 'white', F.P(a, y0), F.P(b, y0), F.P(b, y1), F.P(a, y1), white);
    if (steps < 3) return;
    quad4(
      out,
      'white',
      F.P(b, y0, -thickness),
      F.P(a, y0, -thickness),
      F.P(a, y1, -thickness),
      F.P(b, y1, -thickness),
      shade,
    );
  };
  const base = arches[0].foot ?? arches[0].low;
  const P = F.P;
  quad4(
    out,
    'white',
    P(u0, base, -thickness),
    P(u0, base),
    P(u0, top),
    P(u0, top, -thickness),
    white,
  );
  quad4(
    out,
    'white',
    P(u1, base),
    P(u1, base, -thickness),
    P(u1, top, -thickness),
    P(u1, top),
    white,
  );
  let from = u0;
  const edges = [];
  for (const [i, arch] of arches.entries()) {
    const { c, h, low, spring, rise } = arch;
    face(from, c - h, i ? low : (arch.foot ?? low), top);
    quad4(
      out,
      'white',
      F.P(from, i ? low : (arch.foot ?? low), -thickness),
      F.P(c - h, i ? low : (arch.foot ?? low), -thickness),
      F.P(c - h, i ? low : (arch.foot ?? low), 0),
      F.P(from, i ? low : (arch.foot ?? low), 0),
      shade,
    );
    const head = keel(h, rise, steps).map(([a, b]) => [c + a, spring + b]);
    const last = i === arches.length - 1;
    const line = [
      [c - h, i ? low : (arch.foot ?? low)],
      ...head,
      [c + h, last ? (arch.foot ?? low) : low],
    ];
    for (let k = 0; k + 1 < head.length; k++) {
      const [a, ya] = head[k],
        [b, yb] = head[k + 1];
      quad4(out, 'white', F.P(a, ya), F.P(b, yb), F.P(b, top), F.P(a, top), white);
      if (steps < 3) continue;
      quad4(
        out,
        'white',
        F.P(b, yb, -thickness),
        F.P(a, ya, -thickness),
        F.P(a, top, -thickness),
        F.P(b, top, -thickness),
        shade,
      );
    }
    for (let k = 0; k + 1 < line.length; k++) edges.push([line[k], line[k + 1]]);
    from = c + h;
    if (last) {
      const y = arch.foot ?? low;
      face(from, u1, y, top);
      quad4(
        out,
        'white',
        F.P(from, y, -thickness),
        F.P(u1, y, -thickness),
        F.P(u1, y, 0),
        F.P(from, y, 0),
        shade,
      );
    }
  }
  for (const [[a, ya], [b, yb]] of edges)
    quad4(
      out,
      lining === white ? 'white' : 'ochre',
      F.P(a, ya, -thickness),
      F.P(b, yb, -thickness),
      F.P(b, yb, 0),
      F.P(a, ya, 0),
      lining,
    );
}

/** One side of the arcade: columns, pointed screen, set-back wall and its windows, doors or niches. */
function arcade(out, a, b, kinds, detail) {
  const F = wallFace(a, b);
  const n = kinds.length,
    w = F.length / n;
  const deep = 1.9;
  if (!detail) return;
  if (kinds[0] === 'plain') {
    for (let i = 0; i < n; i++)
      opening(out, F, (i + 0.5) * w, FLOOR + 0.4, w * 0.56, APEX - FLOOR - 0.6, {
        head: 'pointed',
        rise: 2,
        d: 0.1,
        frameWidth: 0,
        sill: false,
        glass: ochre,
        glassSlot: 'ochre',
      });
    return;
  }
  screen(
    out,
    F,
    0,
    F.length,
    BAND,
    kinds.map((_, i) => ({
      c: (i + 0.5) * w,
      h: w * 0.365,
      low: LOW,
      spring: SPRING,
      rise: APEX - SPRING,
    })),
    0.75,
    white,
    detail > 1 ? 4 : 2,
  );
  // Ceiling of the walk between the screen and the set-back wall.
  quad4(
    out,
    'white',
    F.P(0, BAND - 0.02, -deep),
    F.P(F.length, BAND - 0.02, -deep),
    F.P(F.length, BAND - 0.02, -0.7),
    F.P(0, BAND - 0.02, -0.7),
    shade,
  );
  for (let i = 0; i <= n; i++) {
    const u = Math.min(F.length - 0.34, Math.max(0.34, i * w));
    fbox(out, 'white', F, u - 0.3, u + 0.3, FLOOR, 4.35, -0.68, -0.08, rgb('c4c5c2'));
    if (detail > 1) {
      loft(
        out,
        'white',
        [
          [4.35, 0.3, 0],
          [LOW + 0.01, 0.52, 0],
        ].map(([y, s]) => [
          F.P(u - s, y, -0.38 + s * 0.72),
          F.P(u + s, y, -0.38 + s * 0.72),
          F.P(u + s, y, -0.38 - s * 0.72),
          F.P(u - s, y, -0.38 - s * 0.72),
        ]),
        rgb('b9bab7'),
      );
      if (i && i < n) {
        diamond(out, 'ochre', F, i * w, 7.55, 0.52, 0.03, ochre);
        diamond(out, 'ochre', F, i * w, 6.72, 0.17, 0.03, ochre);
      }
    }
  }
  const I = { ...F, P: (u, y, d = 0) => F.P(u, y, d - deep) };
  for (const [i, kind] of kinds.entries()) {
    const u = (i + 0.5) * w,
      h = w * 0.3;
    if (kind === 'glass') {
      opening(out, I, u, 2.7, 2 * h, 5.6, {
        head: 'pointed',
        rise: 1.9,
        d: 0.05,
        frameWidth: detail > 1 ? 0.14 : 0,
        frameDepth: 0.16,
        frameSlot: 'ochre',
        frame: wood,
        glass: dark,
        sill: false,
      });
      if (detail > 1) {
        for (const s of [-0.42, 0.42])
          fbox(out, 'ochre', I, u + s - 0.05, u + s + 0.05, 2.75, 7.1, 0.05, 0.13, wood);
        for (const y of [3.5, 5.2, 6.9]) {
          const p = (a, b) => I.P(u + a, y + b, 0.1);
          for (const [q, r] of [
            [p(-0.42, 0), p(0, 0.45)],
            [p(0, 0.45), p(0.42, 0)],
          ])
            beam(out, 'ochre', q, r, 0.09, 0.08, wood);
        }
        fbox(out, 'darktile', I, u - h, u + h, FLOOR, 2.62, 0, 0.1, tile);
      }
    } else if (kind === 'niche') {
      const q = h * 0.86;
      const outline = [
        [u - q, FLOOR],
        [u + q, FLOOR],
        [u + q, 6.3],
        [u, 7.35],
        [u - q, 6.3],
      ];
      const f = (d) => outline.map(([a, y]) => I.P(a, y, d));
      const near = f(1.25),
        back = f(0);
      fan(out, 'darktile', near, tileB);
      for (let k = 1; k < 5; k++)
        quad4(out, 'darktile', near[k], back[k], back[(k + 1) % 5], near[(k + 1) % 5], tile);
      if (detail > 1) {
        fbox(out, 'white', I, u - q * 0.55, u + q * 0.55, FLOOR + 0.1, 4.6, 1.25, 1.29, grey);
        diamond(out, 'white', I, u, 5.75, 0.62, 1.29, white);
        diamond(out, 'darktile', I, u, 5.75, 0.34, 1.33, tileB);
      }
    } else {
      fbox(out, 'glass', I, u - h, u + h, FLOOR, 4.2, 0, 0.06, dark);
      fbox(out, 'white', I, u - h, u + h, 4.3, 5.15, 0, 0.1, shade);
      opening(out, I, u, 5.35, 2 * h, 2.6, {
        head: 'pointed',
        rise: 1.7,
        d: 0.05,
        frameWidth: 0,
        glass: pane,
        sill: false,
      });
      if (detail > 1)
        for (const s of [-0.5, 0, 0.5])
          fbox(out, 'ochre', I, u + s * h - 0.05, u + s * h + 0.05, FLOOR, 4.2, 0.06, 0.12, tileB);
    }
    if (kind === 'hood') hood(out, F, u, w * 0.4, detail);
  }
}

/** Projecting pointed hood of brown tiles with cream stripes that follow the arch. */
function hood(out, F, u, half, detail) {
  const line = (h, rise) => [
    [-h, 4.9],
    ...keel(h, rise, detail > 1 ? 4 : 2).map(([a, b]) => [a, 6.2 + b]),
    [h, 4.9],
  ];
  const o = line(half + 0.1, 2.35),
    i = line(half - 0.35, 1.8);
  const strips =
    detail > 1
      ? [
          [0.02, 0.3, brown],
          [0.3, 0.52, gold],
          [0.52, 0.95, brown],
          [0.95, 1.17, gold],
          [1.17, 1.5, brown],
        ]
      : [[0.02, 1.5, brown]];
  for (let k = 0; k + 1 < o.length; k++) {
    const [a, ya] = o[k],
      [b, yb] = o[k + 1],
      [c, yc] = i[k],
      [e, ye] = i[k + 1];
    for (const [d0, d1, color] of strips)
      quad4(
        out,
        'dome',
        F.P(u + a, ya, d1),
        F.P(u + b, yb, d1),
        F.P(u + b, yb, d0),
        F.P(u + a, ya, d0),
        color,
      );
    quad4(
      out,
      'dome',
      F.P(u + c, yc, 1.5),
      F.P(u + e, ye, 1.5),
      F.P(u + b, yb, 1.5),
      F.P(u + a, ya, 1.5),
      brown,
    );
    quad4(
      out,
      'ochre',
      F.P(u + c, yc, 0),
      F.P(u + e, ye, 0),
      F.P(u + e, ye, 1.5),
      F.P(u + c, yc, 1.5),
      ochre,
    );
  }
  for (const s of [-1, 1]) {
    const a = s * (half + 0.1),
      b = s * (half - 0.35);
    const [p, q] = s < 0 ? [a, b] : [b, a];
    quad4(
      out,
      'dome',
      F.P(u + p, 4.9, 0),
      F.P(u + q, 4.9, 0),
      F.P(u + q, 4.9, 1.5),
      F.P(u + p, 4.9, 1.5),
      brown,
    );
  }
}

function crescent(out, x, y, z, r, detail) {
  if (detail < 1.5) return;
  const p = (a) => [x + r * 0.707 * Math.cos(a), y + r * Math.sin(a), z - r * 0.707 * Math.cos(a)];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 1.36 + (Math.PI * 1.72 * i) / n,
      b = -Math.PI * 1.36 + (Math.PI * 1.72 * (i + 1)) / n;
    const t = r * (0.12 + 0.2 * Math.sin((Math.PI * (i + 0.5)) / n));
    beam(out, 'bronze', p(a), p(b), t, t, bronze);
  }
}

/** Square minaret: shaft, corbelled balcony, lantern, eight-pointed star eave and a slim spire. */
function minaret(out, [x, z], size, detail) {
  const { shaft, balcony, y0, deck, lantern, eave, tip, star, lines } = size;
  const s = shaft / 2,
    b = balcony / 2;
  const sq = (h, y) => [
    [x - h, y, z + h],
    [x + h, y, z + h],
    [x + h, y, z - h],
    [x - h, y, z - h],
  ];
  const lip = deck - 0.75;
  const neck = lip - (b - s) * 1.9;
  loft(out, 'white', [sq(s, y0), sq(s, neck), sq(b, lip), sq(b, deck - 0.35)], white);
  const walls = [
    facade([x - b, z + b], [1, 0]),
    facade([x + b, z + b], [0, -1]),
    facade([x + b, z - b], [-1, 0]),
    facade([x - b, z - b], [0, 1]),
  ];
  if (detail) for (const F of walls) teeth(out, F, 0, balcony, deck - 0.36, 0.66, detail);
  const l = lantern / 2;
  abox(out, 'white', [x - l, deck - 0.4, z - l], [x + l, eave + 0.3, z + l], white, {
    bottom: false,
  });
  if (detail > 1) {
    for (const [i, [ox, oz, ax, az]] of [
      [x - l, z + l, 1, 0],
      [x + l, z + l, 0, -1],
      [x + l, z - l, -1, 0],
      [x - l, z - l, 0, 1],
    ].entries()) {
      const F = facade([ox, oz], [ax, az]);
      opening(out, F, l, deck + 0.3, lantern * 0.3, (eave - deck) * 0.72, {
        head: 'pointed',
        rise: lantern * 0.24,
        d: 0.03,
        frameWidth: 0,
        sill: false,
        glass: dark,
      });
      const G = facade(
        [
          [x - s, z + s],
          [x + s, z + s],
          [x + s, z - s],
          [x - s, z - s],
        ][i],
        [ax, az],
      );
      if (lines) {
        const g = shaft * 0.16,
          mid = y0 + (neck - y0) * 0.68;
        const t = 0.3;
        for (const e of [-1, 1]) {
          const a = s + e * g - t / 2;
          fbox(out, 'darktile', G, a, a + t, y0, mid - 2.2, 0, 0.05, tileB);
          fbox(out, 'darktile', G, a, a + t, mid + 2.2, neck - 1.1, 0, 0.05, tileB);
          for (const [ya, yb, e0, e1] of [
            [mid - 2.2, mid, 1, -1],
            [mid, mid + 2.2, 1, -1],
          ]) {
            const p = (k, y) => G.P(s + e * k * g, y, 0.05);
            quad4(
              out,
              'darktile',
              ...(e > 0
                ? [p(e0 * 0.75, ya), p(e0 * 1.25, ya), p(e1 * 0.75, yb), p(e1 * 1.25, yb)]
                : [p(e0 * 1.25, ya), p(e0 * 0.75, ya), p(e1 * 1.25, yb), p(e1 * 0.75, yb)]),
              tileB,
            );
          }
        }
        fbox(out, 'darktile', G, s - g * 2, s + g * 2, neck - 1.1, neck - 0.1, 0, 0.05, tileB);
      } else fbox(out, 'darktile', G, s - 0.62, s + 0.62, neck - 1.5, neck - 0.1, 0, 0.05, tileB);
    }
  }
  const n = 16;
  const span = tip - eave;
  const low = ring(x, z, n, (i) => (i % 2 ? [star * 0.3, eave + 0.05] : [star / 2, eave - 0.55]));
  const under = ring(x, z, n, () => [l * 1.05, eave + 0.22]);
  const mid = ring(x, z, n, (i) => [star * (i % 2 ? 0.15 : 0.2), eave + span * 0.18]);
  const high = ring(x, z, n, () => [star * 0.075, eave + span * 0.46]);
  if (detail < 2) {
    lathe(
      out,
      'bronze',
      [x, z],
      [
        [eave, star * 0.4, star * 0.4],
        [eave + span * 0.2, star * 0.16, star * 0.16],
        [tip, 0, 0],
      ],
      detail ? 8 : 6,
      bronze,
      { capBottom: true },
    );
    return;
  }
  skin(out, 'bronze', under, low, bronze);
  skin(out, 'bronze', low, mid, bronze);
  skin(out, 'bronze', mid, high, bronze);
  const top = [x, tip - 0.9 * (star / 7.4), z];
  for (let i = 0; i < n; i++) tri(out, 'bronze', high[i], top, high[(i + 1) % n], bronze);
  crescent(out, x, tip - 0.5 * (star / 7.4), z, 0.55 * (star / 7.4), detail);
}

const TALL_SIZE = {
  shaft: 4.9,
  balcony: 6.6,
  y0: BASE,
  deck: 55.8,
  lantern: 3,
  eave: 62.2,
  tip: 75,
  star: 7.4,
  lines: true,
};
const SMALL_SIZE = {
  shaft: 2.9,
  balcony: 4.4,
  y0: 32,
  deck: 41,
  lantern: 2,
  eave: 44.2,
  tip: 51.8,
  star: 5,
  lines: false,
};

function dome(out, detail) {
  const [x, z] = C;
  const sides = detail > 1 ? 40 : detail ? 18 : 12;
  lathe(
    out,
    'ochre',
    [x, z],
    [
      [BAND - 0.1, 11.9, 11.9],
      [13.6, 11.9, 11.9],
    ],
    detail > 1 ? 40 : sides,
    ochre,
    { capTop: false },
  );
  if (detail > 1)
    for (let i = 0; i < 40; i++) {
      const at = (r, k) => polar(r, ((i + k) * 360) / 40);
      const F = wallFace(at(11.9, 1), at(11.9, 0));
      opening(out, F, F.length / 2, 10, 0.95, 2.4, {
        head: 'pointed',
        rise: 0.6,
        d: 0.03,
        frameWidth: 0,
        sill: false,
        glass: pane,
      });
    }
  // Folded white band around the foot of the dome.
  if (detail) {
    const n = detail > 1 ? 80 : 36;
    const zig = (r, a, b) => ring(x, z, n, (i) => [i % 2 ? r + 0.1 : r - 0.06, i % 2 ? a : b]);
    const p = zig(13.05, 12.45, 13.25),
      q = zig(12.55, 13.55, 14.05),
      t = zig(11.75, 15.35, 14.6);
    skin(out, 'white', p, q, white);
    skin(out, 'white', q, t, white);
    skin(
      out,
      'ochre',
      ring(x, z, n, () => [11.86, 13.3]),
      p,
      pale,
    );
  } else
    lathe(
      out,
      'white',
      [x, z],
      [
        [12.7, 13, 13],
        [15.1, 11.7, 11.7],
      ],
      sides,
      white,
      { capBottom: true, capTop: false },
    );
  const H = 8.2,
    y0 = 14.1,
    r0 = 11.6;
  const at = (y) => r0 * (1 - Math.max(0, (y - y0) / H) ** 1.9) ** (1 / 1.75);
  const cuts =
    detail > 1
      ? [14.1, 15.3, 15.75, 17.7, 18.1, 19.7, 20.05, 21.2, 21.5, 22]
      : detail
        ? [14.1, 15.3, 15.75, 17.7, 18.1, 19.9, 20.4, 21.6]
        : [14.1, 17.5, 20.4];
  for (let i = 0; i + 1 < cuts.length; i++)
    lathe(
      out,
      'dome',
      [x, z],
      [
        [cuts[i], at(cuts[i]), at(cuts[i])],
        [cuts[i + 1], at(cuts[i + 1]), at(cuts[i + 1])],
      ],
      sides,
      detail && i % 2 ? gold : brown,
      { capTop: false },
    );
  const last = cuts.at(-1);
  lathe(
    out,
    'dome',
    [x, z],
    [
      [last, at(last), at(last)],
      [y0 + H, 0, 0],
    ],
    sides,
    brown,
  );
  if (!detail) return;
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [22.1, 0.5, 0.5],
      [22.7, 0.16, 0.16],
      [24.2, 0.12, 0.12],
    ],
    8,
    tileB,
  );
  if (detail > 1) sphere(out, 'bronze', [x, 23.2, z], [0.34, 0.34, 0.34], tileB, 8, 6);
  crescent(out, x, 25.1, z, 0.95, detail);
}

function slab(out, detail) {
  const { x0, x1, z0, z1, top } = SLAB;
  const body = top - 0.8;
  if (!detail) {
    abox(out, 'white', [x0, BAND, z0], [x1, top, z1], white, { bottom: false });
    for (const F of [facade([x1, z1], [0, -1]), facade([x0, z0], [0, 1])])
      for (const u of [1, 12, 23]) fbox(out, 'darktile', F, u, u + 7.8, 10, 29.8, 0, 0.05, tile);
    return;
  }
  const deep = 1.4;
  // Core behind the balconies, end walls and the ocher slot between them.
  abox(out, 'glass', [x0 + deep, BAND, z0 + 0.9], [x1 - deep, body - 0.1, z1 - 0.9], dark, {
    bottom: false,
  });
  quad4(out, 'stone', [x0, body, z1], [x1, body, z1], [x1, body, z0], [x0, body, z0], stone);
  for (const [a, b] of [
    [x0, GAP[0]],
    [GAP[1], x1],
  ]) {
    abox(out, 'white', [a, BAND, z1 - 0.95], [b, body + 0.1, z1], white);
    abox(out, 'white', [a, BAND, z0], [b, body + 0.1, z0 + 0.95], white);
    // Dark ornamental band with arrow ends on the street wall; its Kufic lettering is left out.
    const F = facade([a, z1], [1, 0]),
      m = (b - a) / 2;
    const d = 0.04,
      k = 1.08;
    const shape = (points) =>
      fan(
        out,
        'darktile',
        points.map(([u, y]) => F.P(m + u, y, d)),
        tileB,
      );
    shape([
      [-k, 15.3],
      [0, 14],
      [k, 15.3],
      [k, 26.6],
      [0, 27.9],
      [-k, 26.6],
    ]);
    for (const [y, s] of [
      [13.7, -1],
      [28.2, 1],
    ])
      for (const e of [-1, 1]) {
        const p = [
          [0, y],
          [e * k, y + s * 1.3],
          [e * k, y + s * 2.7],
          [0, y + s * 1.4],
        ];
        shape(e * s > 0 ? p : p.slice().reverse());
      }
  }
  for (const [F, w] of [
    [facade([GAP[0], z1 - 0.8], [1, 0]), GAP[1] - GAP[0]],
    [facade([GAP[1], z0 + 0.8], [-1, 0]), GAP[1] - GAP[0]],
  ]) {
    fbox(out, 'ochre', F, 0, w, BAND, body - 0.4, -0.6, 0, ochre);
    if (detail > 1)
      for (let y = 11.2; y < 30; y += 3.3)
        fbox(out, 'glass', F, 0.4, w - 0.4, y, y + 1.8, 0, 0.05, dark);
  }
  const L = z1 - z0;
  const cells = [
    [0, 9.7],
    [10.9, 20.7],
    [21.9, L],
  ];
  for (const F of [facade([x1, z1], [0, -1]), facade([x0, z0], [0, 1])]) {
    for (const [i, [a, b]] of cells.entries()) {
      const w = b - a,
        h = (w - 2.1) / 6 - 0.17,
        c = a + w / 2,
        pitch = (w - 2.1) / 3;
      screen(
        out,
        F,
        a,
        b,
        body,
        [-1, 0, 1].map((k) => ({
          c: c + k * pitch,
          h,
          low: 27.5,
          foot: BAND,
          spring: 28.4,
          rise: 2.3,
        })),
        0.75,
        ochre,
        detail > 1 ? 4 : 2,
      );
      for (let f = 0; f < 6; f++) {
        const y = 9.1 + f * 3.3;
        if (detail < 2) {
          const q = (u, v, d) => F.P(u, v, d);
          const c = f % 2 ? tile : tileB,
            v = y + 1.75;
          quad4(
            out,
            'darktile',
            q(a + 1, y, -0.55),
            q(b - 1, y, -0.55),
            q(b - 1, v, -0.55),
            q(a + 1, v, -0.55),
            c,
          );
          quad4(
            out,
            'darktile',
            q(a + 1, v, -0.55),
            q(b - 1, v, -0.55),
            q(b - 1, v, -deep),
            q(a + 1, v, -deep),
            c,
          );
          continue;
        }
        fbox(
          out,
          'darktile',
          F,
          a + 1,
          b - 1,
          y,
          y + 1.75,
          -deep,
          -0.55,
          f % 2 ? tile : tileB,
        );
      }
      for (const k of [-0.5, 0.5])
        fbox(
          out,
          'stone',
          F,
          c + k * pitch - 0.17,
          c + k * pitch + 0.17,
          BAND,
          28,
          -deep,
          -0.72,
          grey,
        );
      if (detail > 1)
        for (const k of [-0.5, 0.5]) {
          diamond(out, 'ochre', F, c + k * pitch, 31, 0.55, 0.03, ochre);
          diamond(out, 'ochre', F, c + k * pitch, 30.15, 0.17, 0.03, ochre);
        }
      if (i < 2) fbox(out, 'ochre', F, b, cells[i + 1][0], BAND, body, -deep, -0.7, ochre);
    }
    teeth(out, F, 0, L, body, 0.8, detail);
  }
  for (const F of [facade([x0, z1], [1, 0]), facade([x1, z0], [-1, 0])])
    teeth(out, F, 0.3, x1 - x0 - 0.3, body, 0.8, detail);
  // Folded crown between the four small minarets.
  const cx = (x0 + x1) / 2,
    cz = C[1] - 0.45;
  const n = detail > 1 ? 16 : 8;
  const foot = ring(cx, cz, n, () => [3.4, body]),
    wall = ring(cx, cz, n, () => [3.4, 34.6]),
    edge = ring(cx, cz, n, (i) => [i % 2 ? 4.3 : 3.9, i % 2 ? 36.6 : 34.9]);
  skin(out, 'darktile', foot, wall, tileB);
  skin(out, 'white', wall, edge, white);
  const roof = [cx, 37.2, cz];
  for (let i = 0; i < n; i++) tri(out, 'white', edge[i], roof, edge[(i + 1) % n], white);
}

/** Broad steps and the row of small gabled canopies along the street. */
function entrance(out, detail) {
  if (!detail) return;
  const a = WEST + 0.3,
    b = C[0] - 5;
  const steps = detail > 1 ? 6 : 2;
  for (let i = 0; i < steps; i++)
    abox(
      out,
      'stone',
      [a, BASE, FRONT - 0.2],
      [b, (FLOOR * (steps - i)) / (steps + 1), FRONT + 0.5 + ((i + 1) * 2.1) / steps],
      stone,
      { bottom: false },
    );
  const n = 8,
    w = (b - a) / n,
    z0 = FRONT + 2.5,
    z1 = FRONT + 4.3;
  const F = facade([a, z1], [1, 0]);
  const depth = z1 - z0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * w,
      h = w * 0.36;
    // White folded roof plate: a gable with a short level link on each side.
    const line = [
      [u - w / 2, 3.75],
      [u - h, 3.75],
      [u, 5],
      [u + h, 3.75],
      [u + w / 2, 3.75],
    ];
    for (let k = 0; k < 4; k++) {
      const [p, yp] = line[k],
        [q, yq] = line[k + 1];
      const t = 0.32;
      quad4(out, 'white', F.P(p, yp - t), F.P(q, yq - t), F.P(q, yq), F.P(p, yp), white);
      quad4(
        out,
        'white',
        F.P(q, yq - t, -depth),
        F.P(p, yp - t, -depth),
        F.P(p, yp, -depth),
        F.P(q, yq, -depth),
        white,
      );
      quad4(out, 'white', F.P(p, yp), F.P(q, yq), F.P(q, yq, -depth), F.P(p, yp, -depth), white);
      quad4(
        out,
        'ochre',
        F.P(p, yp - t, -depth),
        F.P(q, yq - t, -depth),
        F.P(q, yq - t),
        F.P(p, yp - t),
        ochre,
      );
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(b - 0.45, Math.max(a + 0.45, a + i * w)),
      z = (z0 + z1) / 2;
    abox(out, 'stone', [x - 0.42, BASE, z - 0.6], [x + 0.42, 0.95, z + 0.6], stone, {
      bottom: false,
    });
    if (detail < 2) {
      abox(out, 'white', [x - 0.25, 0.95, z - 0.4], [x + 0.25, 3.44, z + 0.4], shade, {
        bottom: false,
      });
      continue;
    }
    const sq = (h, k, y) => [
      [x - h, y, z + k],
      [x + h, y, z + k],
      [x + h, y, z - k],
      [x - h, y, z - k],
    ];
    loft(out, 'ochre', [sq(0.22, 0.4, 2.75), sq(0.44, 0.8, 3.25), sq(0.44, 0.8, 3.44)], ochre);
    for (const [dx, dz] of [
      [-0.16, -0.34],
      [0.16, -0.34],
      [-0.16, 0.34],
      [0.16, 0.34],
    ])
      abox(
        out,
        'white',
        [x + dx - 0.09, 0.95, z + dz - 0.09],
        [x + dx + 0.09, 2.76, z + dz + 0.09],
        shade,
        { bottom: false },
      );
  }
}

const KINDS = [
  ['hood', 'door', 'door', 'door', 'hood', 'door'],
  ['glass', 'glass', 'glass'],
  ['niche', 'niche', 'niche'],
  ['glass', 'glass', 'glass'],
  ['glass', 'glass', 'glass'],
  ['plain', 'plain'],
  ['plain'],
  ['plain', 'plain', 'plain'],
  ['plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain'],
];
function mosque(out, detail) {
  extrude(out, 'stone', PLAN, BASE, detail ? FLOOR : BAND - 1, detail ? stone : white, {
    top: Boolean(detail),
  });
  if (detail) {
    // Set-back walls behind the arcade on the street, corner and dome sides.
    const inner = [
      [WEST, FRONT - 1.9],
      [C[0] - 0.4, FRONT - 1.9],
      polar(R - 2.05, 45),
      polar(R - 2.05, 0),
      polar(R - 2.05, -45),
      [C[0] - 0.4, C[1] - R + 1.9],
      [C[0] - step, C[1] - R + 1.9],
    ];
    const core = [...inner, PLAN[6], PLAN[7], PLAN[8]];
    extrude(out, 'ochre', core, FLOOR - 0.1, BAND - 0.05, ochre, { top: false });
    // White outer walls of the rear, where the photographs do not reach.
    const [, , , , , p, q, t] = PLAN;
    const lap = 0.04;
    const rear = [
      [WEST - lap, FRONT - 1.7],
      [WEST + 0.5, FRONT - 1.7],
      [WEST + 0.5, REAR + 0.3],
      [t[0] - 0.3, REAR + 0.3],
      [t[0] - 0.3, q[1] + 0.5],
      [t[0] + lap, q[1] + 0.5],
      [t[0] + lap, REAR - lap],
      [WEST - lap, REAR - lap],
    ];
    const side = [p, q, [q[0], q[1] + 2.2], [p[0] - 0.2, p[1] + 2.2]];
    for (const outline of [side, rear])
      extrude(out, 'white', outline, FLOOR - 0.05, BAND, white, { top: false });
  }
  extrude(out, 'white', PLAN, BAND - (detail ? 0 : 1), detail ? BAND + 0.3 : PARAPET - 0.3, white, {
    topSlot: 'stone',
    topColor: stone,
    bottom: Boolean(detail),
  });
  for (let i = 0; i < PLAN.length; i++) {
    const a = PLAN[i],
      b = PLAN[(i + 1) % PLAN.length];
    arcade(out, a, b, KINDS[i], detail);
    if (detail) {
      const F = wallFace(a, b);
      teeth(out, F, 0.05, F.length - 0.05, BAND + 0.3, PARAPET - BAND - 0.3 + 0.12, detail);
    }
  }
  entrance(out, detail);
  slab(out, detail);
  dome(out, detail);
  for (const at of TALL) minaret(out, at, TALL_SIZE, detail);
  for (const at of SMALL) minaret(out, at, SMALL_SIZE, detail);
}
const OVER = ['stone', 'ochre', 'white', 'darktile', 'dome', 'bronze', 'glass'];
export const buildMaster = layered(outward((out) => mosque(out, 2), { grade: 0 }), { over: OVER });
/** Medium distance: simpler minarets, canopies and window bands. */
export const buildStreet = layered(outward((out) => mosque(out, 1.5), { maxTriangles: 16000 }), {
  over: OVER,
});
export const buildDistrict = layered(outward((out) => mosque(out, 1), { maxTriangles: 4000 }), {
  over: OVER,
});
export const buildSkyline = layered(outward((out) => mosque(out, 0), { maxTriangles: 1000 }), {
  over: OVER,
});
