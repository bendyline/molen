/**
 * Kunstmuseum Den Haag by H. P. Berlage. Yellow-brick museum on the mapped outline: four gallery
 * ranges with glazed ridge roofs round a covered court, the stepped cubic entrance group with the
 * MUSEUM lettering, the narrowing lecture-hall wing, and the long glazed gallery that crosses the
 * ponds to the street. +Z is the pond front toward Stadhouderslaan.
 */
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  facade,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.88, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.72, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'trim', roughness: 0.74, metallic: 0.06 },
  slate: { graph: 'slate', slot: 'roof', roughness: 0.82, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.1 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'steel-framed windows',
    slot: 'window',
    roughness: 0.32,
    metallic: 0.05,
  },
  skylight: {
    localRef: 'palette:#ffffff',
    name: 'glazed gallery roofs',
    slot: 'roof',
    roughness: 0.3,
    metallic: 0.05,
  },
};
const brick = rgb('cda768'),
  brickLow = rgb('c39c5f'),
  black = rgb('35353a'),
  copper = rgb('78a792'),
  slate = rgb('7e868b'),
  deck = rgb('9d9b92'),
  iron = rgb('2f2c2c'),
  bar = rgb('8b9391'),
  white = rgb('d9dad3'),
  red = rgb('a9604a');
const glasses = ['56666d', '4a5960', '66767b', '3f4c53', '7b898b'].map(rgb);
const roofGlass = ['b4c5c1', 'aabdba', 'becdc8'].map(rgb);
const REF = 'palette:#ffffff';
const DOWN = -2;

/** Upright brick mass on a footprint ring with black plinth and copper roof edge. */
function mass(
  out,
  ring,
  y0,
  y1,
  detail,
  { color = brick, top = deck, topSlot = 'deck', edge = 0.32, reach = 0.22, skip = [] } = {},
) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]),
      L = F.length;
    if (L < 0.02) continue;
    quad4(out, 'brick', F.P(0, y0), F.P(L, y0), F.P(L, y1), F.P(0, y1), color);
    // Far level: short returns go without plinth and roof edge.
    if (skip.includes(i) || (!detail && L < 4)) continue;
    if (y0 < 0.5)
      quad4(
        out,
        'plinth',
        F.P(-0.05, DOWN, 0.06),
        F.P(L + 0.05, DOWN, 0.06),
        F.P(L + 0.05, 0.6, 0.06),
        F.P(-0.05, 0.6, 0.06),
        black,
      );
    if (!edge) continue;
    if (detail > 1)
      fbox(
        out,
        'copper',
        F,
        -reach,
        L + reach,
        y1 - edge * 0.55,
        y1 + edge * 0.45,
        -0.25,
        reach,
        copper,
        { bottom: true },
      );
    else
      quad4(
        out,
        'copper',
        F.P(0, y1 - edge, 0.1),
        F.P(L, y1 - edge, 0.1),
        F.P(L, y1 + 0.05, 0.1),
        F.P(0, y1 + 0.05, 0.1),
        copper,
      );
  }
  const index = earcut(r.flat(), []);
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map((k) => r[index[i + k]]);
    const area =
      (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
    if (Math.abs(area) < 1e-6) continue;
    const p = (area < 0 ? t : [t[0], t[2], t[1]]).map(([x, z]) => [x, y1, z]);
    out.addTriangle(
      topSlot,
      REF,
      p,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      top,
    );
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];

/** Steel window: dark frame, glass, and thin glazing bars. */
let pick = 0;
function pane(out, F, u, y, w, h, detail, cols = Math.max(2, Math.round(w / 0.75)), rows = 2) {
  const x0 = u - w / 2,
    x1 = u + w / 2,
    glass = glasses[pick++ % glasses.length];
  if (detail < 2) {
    if (detail)
      quad4(
        out,
        'frame',
        F.P(x0 - 0.12, y - 0.12, 0.05),
        F.P(x1 + 0.12, y - 0.12, 0.05),
        F.P(x1 + 0.12, y + h + 0.12, 0.05),
        F.P(x0 - 0.12, y + h + 0.12, 0.05),
        iron,
      );
    quad4(
      out,
      'window',
      F.P(x0, y, 0.12),
      F.P(x1, y, 0.12),
      F.P(x1, y + h, 0.12),
      F.P(x0, y + h, 0.12),
      glass,
    );
    return;
  }
  // The frame stands a little proud and shades the glass set back inside it.
  for (const [a, b, c, d] of [
    [x0 - 0.13, x1 + 0.13, y - 0.16, y],
    [x0 - 0.13, x1 + 0.13, y + h, y + h + 0.13],
    [x0 - 0.13, x0, y, y + h],
    [x1, x1 + 0.13, y, y + h],
  ])
    fbox(out, 'frame', F, a, b, c, d, 0, 0.14, iron, { bottom: true });
  quad4(
    out,
    'window',
    F.P(x0, y, 0.035),
    F.P(x1, y, 0.035),
    F.P(x1, y + h, 0.035),
    F.P(x0, y + h, 0.035),
    glass,
  );
  const line = (a, b, c, d) =>
    quad4(out, 'frame', F.P(a, c, 0.07), F.P(b, c, 0.07), F.P(b, d, 0.07), F.P(a, d, 0.07), iron);
  for (let i = 1; i < cols; i++)
    line(x0 + (w * i) / cols - 0.03, x0 + (w * i) / cols + 0.03, y, y + h);
  for (let i = 1; i < rows; i++) line(x0, x1, y + (h * i) / rows - 0.03, y + (h * i) / rows + 0.03);
}

/** Gallery roof: slate skirt, then a glazed ridge roof with upright glazed ends. */
function skylight(out, x0, x1, z0, z1, axis, y0, yRidge, detail, ends = [true, true]) {
  const long = axis === 'z';
  const a0 = long ? z0 : x0,
    a1 = long ? z1 : x1,
    c = long ? (x0 + x1) / 2 : (z0 + z1) / 2,
    half = (long ? x1 - x0 : z1 - z0) / 2;
  const F = long ? facade([c, a0], [0, 1]) : facade([a0, c], [1, 0]);
  const L = a1 - a0,
    skirt = Math.min(1.5, half * 0.4),
    inner = half - skirt,
    y1 = y0 + skirt * 0.62;
  const e0 = ends[0] ? skirt : 0,
    e1 = ends[1] ? L - skirt : L;
  for (const s of [1, -1]) {
    const q = (p) => (s > 0 ? p : [p[1], p[0], p[3], p[2]]);
    quad4(
      out,
      'slate',
      ...q([
        F.P(0, y0, s * half),
        F.P(L, y0, s * half),
        F.P(e1, y1, s * inner),
        F.P(e0, y1, s * inner),
      ]),
      slate,
    );
    const n = detail > 1 ? Math.max(1, Math.round(L / 9)) : 1;
    for (let i = 0; i < n; i++) {
      const a = e0 + ((e1 - e0) * i) / n,
        b = e0 + ((e1 - e0) * (i + 1)) / n;
      quad4(
        out,
        'skylight',
        ...q([F.P(a, y1, s * inner), F.P(b, y1, s * inner), F.P(b, yRidge, 0), F.P(a, yRidge, 0)]),
        roofGlass[(i + (s > 0 ? 0 : 1)) % 3],
      );
    }
    if (detail > 1) {
      const slope = Math.hypot(inner, yRidge - y1),
        nd = ((yRidge - y1) / slope) * 0.05,
        ny = (inner / slope) * 0.05;
      const at = (u, t) => F.P(u, y1 + (yRidge - y1) * t + ny, s * (inner * (1 - t) + nd));
      const k = Math.round((e1 - e0) / 1.55);
      for (let i = 0; i <= k; i++) {
        const u = e0 + 0.05 + ((e1 - e0 - 0.1) * i) / k;
        quad4(
          out,
          'frame',
          ...q([at(u - 0.045, 0), at(u + 0.045, 0), at(u + 0.045, 1), at(u - 0.045, 1)]),
          bar,
        );
      }
      quad4(out, 'frame', ...q([at(e0, 0.47), at(e1, 0.47), at(e1, 0.51), at(e0, 0.51)]), bar);
    }
  }
  for (const [k, u, s] of [
    [0, e0, -1],
    [1, e1, 1],
  ]) {
    if (!ends[k]) continue;
    const u0 = k ? L : 0;
    const o = (p) => (s > 0 ? p : [...p].reverse());
    quad4(
      out,
      'slate',
      ...o([F.P(u0, y0, half), F.P(u0, y0, -half), F.P(u, y1, -inner), F.P(u, y1, inner)]),
      slate,
    );
    const g = o([F.P(u, y1, inner), F.P(u, y1, -inner), F.P(u, yRidge, 0)]);
    tri(out, 'skylight', g[0], g[1], g[2], white);
    if (detail > 1)
      for (let i = -3; i <= 3; i++) {
        const d = (inner * i) / 3.5,
          top = yRidge - ((yRidge - y1) * Math.abs(d)) / inner,
          t = u + s * 0.04;
        quad4(
          out,
          'frame',
          ...o([
            F.P(t, y1, d + 0.06),
            F.P(t, y1, d - 0.06),
            F.P(t, top, d - 0.06),
            F.P(t, top, d + 0.06),
          ]),
          iron,
        );
      }
  }
}

/** Square-cut letters built from strokes on a 4 by 6 field. */
const LETTERS = {
  M: [
    [0, 0, 0.8, 6],
    [3.2, 0, 4, 6],
    [0.8, 4.4, 1.6, 6],
    [2.4, 4.4, 3.2, 6],
    [1.6, 3, 2.4, 5.2],
  ],
  U: [
    [0, 0, 0.8, 6],
    [3.2, 0, 4, 6],
    [0.8, 0, 3.2, 0.8],
  ],
  S: [
    [0, 0, 4, 0.8],
    [3.2, 0.8, 4, 3.4],
    [0, 2.6, 3.2, 3.4],
    [0, 3.4, 0.8, 6],
    [0.8, 5.2, 4, 6],
  ],
  E: [
    [0, 0, 0.8, 6],
    [0.8, 0, 4, 0.8],
    [0.8, 2.6, 3.2, 3.4],
    [0.8, 5.2, 4, 6],
  ],
};
function lettering(out, F, u, y, size) {
  for (const [i, c] of [...'MUSEUM'].entries())
    for (const [a, b, w, h] of LETTERS[c]) {
      const x = u + i * size * 5.3;
      fbox(
        out,
        'frame',
        F,
        x + a * size,
        x + w * size,
        y + b * size,
        y + h * size,
        0.05,
        0.16,
        iron,
        { bottom: true },
      );
    }
}

function galleryRanges(out, detail) {
  // Outer walls with the shallow side pavilions, on the mapped outline.
  mass(
    out,
    [
      [-36.3, -35.4],
      [-36.3, 36.6],
      [34.7, 36.6],
      [34.7, -35.4],
    ],
    DOWN,
    10,
    detail,
  );
  mass(
    out,
    [
      [-36.2, -13.4],
      [-37.6, -13.3],
      [-39.4, -11.3],
      [-39.4, -3.8],
      [-37.5, -1.9],
      [-36.2, -1.7],
    ],
    DOWN,
    9.6,
    detail,
  );
  mass(out, rect(34.6, 36.9, -13.3, -1.8), DOWN, 9.6, detail);
  // Corner blocks of the pond front and the loggia bay between them.
  mass(
    out,
    [
      [-38.4, 27.2],
      [-38.4, 37.1],
      [-36.7, 38.8],
      [-26.8, 38.8],
      [-26.8, 36.5],
      [-36.2, 36.5],
      [-36.2, 27.2],
    ],
    DOWN,
    8.8,
    detail,
  );
  mass(out, rect(25.4, 34.7, 36.5, 38.8), DOWN, 8.8, detail);
  mass(out, rect(-5.4, 4, 36.5, 37.7), DOWN, 8.1, detail);
  if (detail) {
    abox(out, 'copper', [-6.8, 8.1, 36.4], [5.4, 8.45, 39.1], copper);
    const L = facade([-0.7, 37.7], [1, 0]);
    fbox(out, 'brick', L, -4.7, 4.7, 4.3, 5.5, 0, 0.7, brick, { bottom: true });
    for (const [u, w] of [
      [-3.45, 1.5],
      [0, 3.6],
      [3.45, 1.5],
    ])
      quad4(
        out,
        'window',
        L.P(u - w / 2, 5.5, 0.04),
        L.P(u + w / 2, 5.5, 0.04),
        L.P(u + w / 2, 7.95, 0.04),
        L.P(u - w / 2, 7.95, 0.04),
        rgb('2c2f30'),
      );
    for (const u of [-2.25, 2.25])
      fbox(out, 'brick', L, u - 0.35, u + 0.35, 5.5, 8.05, 0, 0.55, brick);
    if (detail > 1) pane(out, L, 0, 5.55, 2.8, 2.2, detail, 4, 2);
    pane(out, L, 0, 1.2, 7.2, 3, detail, 10, 4);
  }
  // Four glazed roofs each way, joined at the corners, and the covered court.
  const r = 13.6;
  skylight(out, -35.9, -27, -35, -14, 'z', 10, r, detail, [true, false]);
  skylight(out, -35.9, -27, -14, 31.8, 'z', 9.93, r - 0.07, detail, [false, false]);
  skylight(out, -26.6, -19, -35, 28, 'z', 10, r, detail, [true, false]);
  skylight(out, 25.6, 34.4, -35, 15.6, 'z', 10, r, detail);
  skylight(out, 17, 25.2, -35, 18, 'z', 10, r - 0.3, detail);
  skylight(out, -39, -27.5, -12.2, -2.9, 'x', 9.6, 12.4, detail, [true, false]);
  skylight(out, 27.6, 36.6, -12.6, -2.4, 'x', 9.6, 12.4, detail, [false, true]);
  skylight(out, -35.9, -6.2, 27.6, 36.2, 'x', 10, r, detail);
  skylight(out, 4.8, 25, 27.6, 36.2, 'x', 10, r, detail);
  abox(out, 'brick', [-7.4, 9.9, 17.6], [6, 11.4, 28.4], brickLow, { bottom: false });
  skylight(out, -7.6, 6.2, 17.4, 28.6, 'x', 11.4, 14.8, detail);
  skylight(out, -12, 9.4, -34.6, -28, 'x', 10, 12.9, detail);
  abox(out, 'frame', [-15, 9.9, -27.4], [13, 11.5, 15.2], white, { bottom: false });
  quad4(
    out,
    'skylight',
    [-14.7, 11.56, 14.9],
    [12.7, 11.56, 14.9],
    [12.7, 11.56, -27.1],
    [-14.7, 11.56, -27.1],
    roofGlass[1],
  );
  if (detail > 1) {
    for (let x = -11.3; x < 12.6; x += 3.4)
      quad4(
        out,
        'frame',
        [x - 0.09, 11.62, 14.9],
        [x + 0.09, 11.62, 14.9],
        [x + 0.09, 11.62, -27.1],
        [x - 0.09, 11.62, -27.1],
        white,
      );
    for (let z = -23.6; z < 14; z += 3.5)
      quad4(
        out,
        'frame',
        [-14.7, 11.66, z + 0.07],
        [12.7, 11.66, z + 0.07],
        [12.7, 11.66, z - 0.07],
        [-14.7, 11.66, z - 0.07],
        white,
      );
  }
}

function galleryWindows(out, detail) {
  // Pond front, read from the photographs: wide studio strips below, small high lights above.
  const N = facade([0, 36.6], [1, 0]),
    W = facade([0, 38.8], [1, 0]);
  const strips = [
    [N, -17.4, 2.5, 6.6, 1.6],
    [N, -23.4, 2.5, 1.5, 1.6],
    [N, -10.6, 2.5, 5.4, 1.6],
    [N, 9, 2.5, 6.6, 1.6],
    [N, 14.6, 2.5, 2.4, 1.6],
    [N, 20.8, 2.5, 7.2, 1.6],
    [N, -16.6, 6.9, 3.2, 1.9],
    [N, 13.6, 6.9, 4.2, 1.9],
  ];
  for (const s of strips) pane(out, ...s, detail);
  if (detail > 1)
    for (const u of [-19.1, -15.7, -12, -9.2, 7.3, 10.7, 19, 22.6])
      fbox(out, 'brick', N, u - 1.1, u + 1.1, 1.35, 2.2, 0, 0.16, brickLow, { bottom: true });
  for (const [u, y] of [
    [-34.6, 6.7],
    [-32.6, 6.35],
    [-30.6, 6.7],
  ])
    pane(out, W, u, y, 1.4, 1.1, detail, 2, 1);
  for (const u of [-34.4, -32.3, -30.2]) pane(out, W, u, 1.4, 1.6, 1.8, detail, 2, 2);
  for (const u of [27.6, 30, 32.4]) pane(out, W, u, 6, 1.6, 1.8, detail, 2, 2);
  pane(out, W, 30, 1.6, 4.4, 1.9, detail, 6, 2);
  // Garden sides: the same rhythm, estimated.
  for (const [F, us] of [
    [facade([-36.3, 0], [0, 1]), [-31, -24, -17.5, 4, 11, 18.5, 24]],
    [facade([34.7, 0], [0, -1]), [31, 24, 17.5, -4.6]],
  ]) {
    for (const [i, u] of us.entries()) {
      pane(out, F, u, 2.5, i % 2 ? 2.4 : 5, 1.6, detail);
      if (i % 2 === 0) pane(out, F, u, 6.9, 3.2, 1.7, detail);
    }
  }
  const e = facade([-39.4, -7.5], [0, 1]),
    w = facade([36.9, -7.5], [0, -1]);
  for (const F of [e, w]) {
    pane(out, F, 0, 2, 5.6, 2.4, detail, 8, 3);
    pane(out, F, 0, 6.4, 5.6, 1.8, detail, 8, 2);
  }
  const back = facade([0, -35.4], [-1, 0]);
  for (const u of [-28.5, -20, 20, 28.5]) {
    pane(out, back, u, 2.5, 5, 1.6, detail);
    pane(out, back, u, 6.9, 3, 1.7, detail);
  }
}

function rearWing(out, detail) {
  mass(out, rect(-14.1, 12.3, -40.5, -35.3), DOWN, 10.7, detail);
  for (const x of [-7, 5])
    mass(
      out,
      [
        [x - 3, -35],
        [x - 3, -41],
        [x, -43.8],
        [x + 3, -41],
        [x + 3, -35],
      ],
      DOWN,
      15.7,
      detail,
    );
  mass(
    out,
    [
      [-15, -40.4],
      [-15, -58],
      [13.2, -58],
      [13.2, -40.4],
    ],
    DOWN,
    4.9,
    detail,
  );
  mass(out, rect(-18.7, -14.9, -58.7, -51.8), DOWN, 4.9, detail);
  mass(out, rect(13.1, 16.9, -58.7, -51.7), DOWN, 4.9, detail);
  mass(out, rect(-10.6, 8.8, -62.4, -50.5), DOWN, 5.7, detail);
  for (const x of [-9.3, 7.3])
    mass(out, rect(x - 1.35, x + 1.35, -62.8, -60.4), DOWN, 13.7, detail);
  const F = facade([0, -62.4], [-1, 0]);
  for (const u of [-4, 0.9, 5.8]) pane(out, F, u, 1.4, 3.4, 2.4, detail);
  for (const [x, a] of [
    [-15, [0, 1]],
    [13.2, [0, -1]],
  ]) {
    const G = facade([x, -46.2], a);
    for (const u of [-3.2, 3.2]) pane(out, G, u, 1.4, 3.4, 2.2, detail);
  }
  for (const x of [-7, 5]) {
    const T = facade([x, -35], [1, 0]);
    pane(out, T, 0, 13.4, 3.2, 1.4, detail, 5, 1);
  }
}

function entranceGroup(out, detail) {
  // Lower storeys round the entrance, then the stepped blocks.
  mass(
    out,
    [
      [34.6, 10.8],
      [34.6, 30.5],
      [45.2, 30.5],
      [45.2, 39.9],
      [64.5, 39.9],
      [64.5, 34.7],
      [66.8, 32.6],
      [66.8, 10.9],
      [47.3, 10.9],
    ],
    DOWN,
    8.8,
    detail,
  );
  mass(out, rect(34.6, 45.3, 30.4, 36.6), DOWN, 6.2, detail);
  mass(
    out,
    [
      [49.9, 39.8],
      [49.9, 40.9],
      [50.8, 41.8],
      [58.9, 41.8],
      [59.8, 40.9],
      [59.8, 39.8],
    ],
    DOWN,
    4.9,
    detail,
  );
  mass(
    out,
    [
      [64.4, 34.7],
      [66.8, 34.7],
      [68.8, 32.5],
      [68.8, 15.5],
      [64.4, 15.5],
    ],
    DOWN,
    7.2,
    detail,
  );
  mass(out, rect(60, 68.4, 18.6, 30.6), 7, 9.8, detail);
  mass(out, rect(25, 36, 17.4, 34.2), 9.6, 11.6, detail);
  mass(out, rect(25.2, 34.8, 19.6, 27.2), 11, 16.7, detail);
  mass(out, rect(34.7, 49.4, 18.8, 27), 8.6, 11.7, detail);
  mass(out, rect(59.6, 63, 18.8, 29), 8.6, 12.3, detail);
  mass(out, rect(49.2, 60, 16.8, 30.2), 8.6, 13.7, detail);
  // Lecture-hall wing narrowing in steps, and the low annex.
  mass(
    out,
    [
      [47.3, 11],
      [48.1, 5.8],
      [48.8, 3.2],
      [49.6, 1],
      [50.4, -0.2],
      [59.2, -0.2],
      [59.9, 1.3],
      [60.7, 3.2],
      [61.5, 5.8],
      [62.3, 11],
    ],
    DOWN,
    8,
    detail,
  );
  mass(
    out,
    [
      [50.4, 0],
      [50.4, -3],
      [50.7, -7.8],
      [58.8, -7.8],
      [59.1, -3],
      [59.1, 0],
    ],
    DOWN,
    6.6,
    detail,
  );
  mass(
    out,
    [
      [51.7, -7.7],
      [51.7, -8.5],
      [52.5, -9.2],
      [57, -9.2],
      [57.8, -8.5],
      [57.8, -7.7],
    ],
    DOWN,
    3.9,
    detail,
  );
  mass(out, rect(66, 74.3, 7.6, 15.6), DOWN, 5.7, detail);

  const front = facade([0, 39.9], [1, 0]),
    side = facade([64.5, 0], [0, -1]),
    east = facade([68.8, 0], [0, -1]),
    title = facade([0, 30.2], [1, 0]);
  if (!detail) {
    pane(out, front, 54.5, 6, 16, 1.9, 0);
    return;
  }
  for (const u of [46.4, 47.7, 49]) pane(out, front, u, 6, 0.95, 1.9, detail, 1, 2);
  for (const u of [60.5, 62, 63.5]) pane(out, front, u, 6, 1.1, 1.9, detail, 1, 2);
  pane(out, front, 62.2, 2.9, 2.6, 0.9, detail, 4, 1);
  // Corner loggia under a flat copper canopy.
  quad4(
    out,
    'window',
    front.P(51, 5.7, 0.05),
    front.P(58.6, 5.7, 0.05),
    front.P(58.6, 7.8, 0.05),
    front.P(51, 7.8, 0.05),
    rgb('2c2f30'),
  );
  fbox(out, 'copper', front, 50.4, 59.2, 7.85, 8.2, 0, 1.7, copper, { bottom: true });
  fbox(out, 'brick', front, 50.9, 58.7, 4.8, 5.8, 0, 0.9, brick, { bottom: true });
  if (detail > 1)
    for (const u of [53.2, 56.4])
      fbox(out, 'brick', front, u - 0.25, u + 0.25, 5.8, 7.85, 0, 0.5, brick);
  pane(out, facade([0, 41.8], [1, 0]), 58.1, 1.8, 0.9, 1.5, detail, 1, 2);
  for (const u of [-37.9, -36.2]) pane(out, side, u, 6, 1.3, 1.9, detail, 2, 1);
  pane(out, facade([66.8, 0], [0, -1]), -33.7, 1.9, 0.6, 1.1, detail, 1, 1);
  pane(out, east, -31.2, 2.4, 0.55, 5, detail, 1, 6);
  for (const u of [-29.6, -28.7]) pane(out, east, u, 5.2, 0.5, 1.1, detail, 1, 1);
  for (const u of [-22.6, -21.9, -17.6]) pane(out, east, u, 4.2, 0.45, 1.1, detail, 1, 1);
  for (const u of [-27, -25.6, -24.2]) {
    pane(out, east, u, 4.4, 0.9, 2.3, detail, 1, 3);
    pane(out, facade([68.4, 0], [0, -1]), u, 7.6, 0.9, 1.5, detail, 1, 2);
  }
  pane(out, title, 57.2, 9.3, 4.6, 0.9, detail, 7, 1);
  if (detail > 1) lettering(out, title, 50.4, 11.2, 0.29);
  else
    quad4(
      out,
      'frame',
      title.P(50.4, 11.6, 0.1),
      title.P(59.4, 11.6, 0.1),
      title.P(59.4, 12.4, 0.1),
      title.P(50.4, 12.4, 0.1),
      rgb('8f7950'),
    );
  // Window bands round the two roof lanterns.
  for (const [F, u, w] of [
    [facade([0, 27.2], [1, 0]), 30, 7.4],
    [facade([34.8, 0], [0, -1]), -23.4, 5],
    [facade([0, 19.6], [-1, 0]), -30, 7.4],
    [facade([25.2, 0], [0, 1]), 23.4, 5],
  ])
    pane(out, F, u, 13.6, w, 1.3, detail, Math.round(w / 0.6), 1);
  for (const [F, us] of [
    [facade([61.9, 8.4], [0.9 / 5.4, -1]), [-1, 1.4]],
    [facade([47.7, 8.4], [0.8 / 5, 1]), [-1.4, 1]],
  ])
    for (const u of us) pane(out, F, u, 4.4, 0.7, 2.4, detail, 1, 3);
  pane(out, facade([54.7, -7.8], [-1, 0]), 0, 4.4, 4.6, 1.5, detail, 6, 1);
  pane(out, facade([70, 15.6], [1, 0]), 0, 1.6, 3.4, 2.4, detail, 4, 2);
  pane(out, facade([0, 36.6], [1, 0]), 39.9, 1.2, 8.8, 3.6, detail, 12, 3);
}

function pondGallery(out, detail) {
  // Glazed walk over the ponds: five wide bays on each side, copper roof with a low ridge.
  const x0 = 52.1,
    x1 = 57.6,
    z0 = 41.6,
    z1 = 77.8,
    y = 4.35;
  mass(out, rect(x0, x1, z0, z1), DOWN, y, detail, { edge: 0 });
  const xm = (x0 + x1) / 2,
    o = 0.5;
  quad4(
    out,
    'copper',
    [x0 - o, y, z1 + o],
    [x1 + o, y, z1 + o],
    [x1 + o, y + 0.3, z1 + o],
    [x0 - o, y + 0.3, z1 + o],
    copper,
  );
  for (const [x, s] of [
    [x0 - o, -1],
    [x1 + o, 1],
  ]) {
    const p = [
      [x, y, z1 + o],
      [x, y, z0],
      [x, y + 0.3, z0],
      [x, y + 0.3, z1 + o],
    ];
    quad4(out, 'copper', ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), copper);
    const t = [
      [x, y + 0.3, z1 + o],
      [x, y + 0.3, z0],
      [xm, y + 0.85, z0],
      [xm, y + 0.85, z1 - 1.4],
    ];
    quad4(out, 'copper', ...(s > 0 ? t : [t[1], t[0], t[3], t[2]]), copper);
    const u = [
      [x, y, z1 + o],
      [xm, y, z1 + o],
      [xm, y, z0],
      [x, y, z0],
    ];
    if (detail) quad4(out, 'copper', ...(s < 0 ? [u[0], u[3], u[2], u[1]] : u), copper);
  }
  tri(
    out,
    'copper',
    [x0 - o, y + 0.3, z1 + o],
    [x1 + o, y + 0.3, z1 + o],
    [xm, y + 0.85, z1 - 1.4],
    copper,
  );
  for (const F of [facade([x1, 60.2], [0, -1]), facade([x0, 60.2], [0, 1])]) {
    if (!detail) {
      pane(out, F, 0, 1.25, 30, 2.1, 0);
      continue;
    }
    for (let i = -2; i <= 2; i++) {
      pane(out, F, i * 6.9, 1.25, 5.7, 2.15, detail, 6, 1);
      if (i === 0) pane(out, F, 0, 0.62, 1.7, 2.75, detail, 2, 1);
    }
    if (detail > 1) {
      for (const u of [-10.35, -3.45, 3.45, 10.35])
        fbox(out, 'copper', F, u - 0.09, u + 0.09, 0, 4.2, 0.02, 0.2, rgb('4d5f58'));
      // Black steps to the pond terrace in the middle bay.
      for (let i = 0; i < 3; i++)
        fbox(out, 'plinth', F, -1.7, 1.7, DOWN, 0.6 - i * 0.2, 0.06, 0.8 + i * 0.4, black);
    }
  }
  // Street end: glazed doors under a flat canopy between two piers.
  const E = facade([xm, z1], [1, 0]);
  pane(out, E, 0, 0.3, 3.2, 3, detail, 4, 2);
  if (!detail) return;
  fbox(out, 'copper', E, -2.6, 2.6, 3.5, 3.8, 0, 2, copper, { bottom: true });
  for (const u of [-1.9, 1.9]) fbox(out, 'brick', E, u - 0.3, u + 0.3, DOWN, 3.5, 0, 1.2, brick);
  for (let i = 0; i < 2; i++)
    fbox(out, 'plinth', E, -1.6, 1.6, DOWN, 0.3 - i * 0.15, 0, 1 + i * 0.4, i ? black : red);
}

function museum(out, detail) {
  pick = 0;
  galleryRanges(out, detail);
  galleryWindows(out, detail);
  if (detail) rearWing(out, detail);
  else {
    mass(out, rect(-14.1, 12.3, -40.5, -35.3), DOWN, 10.7, 0);
    for (const x of [-7, 5]) mass(out, rect(x - 3, x + 3, -42.4, -35), DOWN, 15.7, 0);
    mass(out, rect(-17, 15, -60, -40.4), DOWN, 5.2, 0);
  }
  entranceGroup(out, detail);
  pondGallery(out, detail);
}
export function buildMaster(out) {
  museum(out, 2);
}
export function buildDistrict(out) {
  museum(out, 1);
}
export function buildSkyline(out) {
  museum(out, 0);
}
