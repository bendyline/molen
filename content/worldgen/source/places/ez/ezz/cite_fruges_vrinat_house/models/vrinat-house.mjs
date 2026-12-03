import {
  abox,
  fbox,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  window: { slot: 'window', graph: 'window_sliding', roughness: 0.63 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const color = {
  mint: rgb('bfccb8'),
  lime: rgb('e2ded2'),
  edge: rgb('d4d6c7'),
  shadow: rgb('796f60'),
  roof: rgb('b7b1a4'),
  underside: rgb('d9bfa9'),
  red: rgb('a75542'),
  pot: rgb('b67b4d'),
  metal: rgb('525855'),
  greenMetal: rgb('8e9d8e'),
  glazing: rgb('6a7978'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [z * u[0] + x * v[0], y, z * u[1] + x * v[1]];
const rotated = (builder) => ({
  addQuad(slot, mode, points, normal, uv, tint) {
    builder.addQuad(
      slot,
      mode,
      [0, 3, 2, 1].map((i) => W(points[i])),
      W(normal),
      [0, 3, 2, 1].map((i) => uv[i]),
      tint,
    );
  },
  addTriangle(slot, mode, points, normal, uv, tint) {
    builder.addTriangle(
      slot,
      mode,
      [0, 2, 1].map((i) => W(points[i])),
      W(normal),
      [0, 2, 1].map((i) => uv[i]),
      tint,
    );
  },
});
const left = -6.52;
const right = 6.52;
const back = -2.86;
const face = 1.82;
const ground = -0.31;
const terrace = 5.22;
const stairWidths = [1.857, 2.795];
const landing = { left: -1.93, right: -0.83, height: 2.65 };

function facade(out, a, b, low, high, tint, rows, detail) {
  const F = wallFace(a, b),
    P = F.P;
  const patch = (start, end, lo, hi, c) =>
    quad4(out, 'wall', P(start, lo, 0), P(end, lo, 0), P(end, hi, 0), P(start, hi, 0), c);
  let y = low;
  for (const [sill, lintel, bays] of rows) {
    if (sill > y) patch(0, F.length, y, sill, tint);
    let along = 0;
    for (const [start, stop, panes, kind] of bays) {
      patch(along, start, sill, lintel, tint);
      if (detail === 0) {
        quad4(
          out,
          'window',
          P(start, sill, 0),
          P(stop, sill, 0),
          P(stop, lintel, 0),
          P(start, lintel, 0),
          color.glazing,
        );
        along = stop;
        continue;
      }
      const depth = kind === 'door' ? -0.205 : -0.165;
      const front = [P(start, sill, 0), P(stop, sill, 0), P(stop, lintel, 0), P(start, lintel, 0)];
      const glass = [
        P(start, sill, depth),
        P(stop, sill, depth),
        P(stop, lintel, depth),
        P(start, lintel, depth),
      ];
      for (let i = 0; i < 4; i++)
        quad4(out, 'wall', front[i], front[(i + 1) % 4], glass[(i + 1) % 4], glass[i], color.edge);
      out.addQuad(
        'window',
        'metric:uv',
        glass,
        [F.normal[0], 0, F.normal[1]],
        [
          [0.16, 0.18],
          [0.84, 0.18],
          [0.84, 0.88],
          [0.16, 0.88],
        ],
        color.glazing,
      );
      const frame = (x, X, y, Y) =>
        fbox(out, 'trim', F, x, X, y, Y, depth + 0.018, depth + 0.048, color.metal);
      frame(start, stop, lintel - 0.077, lintel - 0.018);
      if (detail > 0) {
        frame(start, stop, sill + 0.018, sill + 0.057);
        for (let panel = 1; panel < panes; panel++) {
          const center = start + ((stop - start) * panel) / panes;
          frame(center - 0.024, center + 0.024, sill + 0.056, lintel - 0.078);
        }
      }
      if (detail > 1) {
        frame(start + 0.014, start + 0.057, sill + 0.063, lintel - 0.079);
        frame(stop - 0.057, stop - 0.014, sill + 0.063, lintel - 0.079);
      }
      if (detail === 3)
        fbox(
          out,
          'wall',
          F,
          start - 0.037,
          stop + 0.038,
          sill - 0.037,
          sill - 0.005,
          depth + 0.003,
          0.024,
          color.edge,
        );
      along = stop;
    }
    patch(along, F.length, sill, lintel, tint);
    y = lintel;
  }
  if (y < high) patch(0, F.length, y, high, tint);
}

function envelope(out, detail) {
  facade(
    out,
    [left, face],
    [-1.94, face],
    ground,
    terrace - 0.07,
    color.mint,
    [[0.17, 2.16, [[0.61, 3.84, 3, 'window']]]],
    detail,
  );
  facade(
    out,
    [-1.94, face],
    [-0.24, face],
    ground,
    terrace - 0.07,
    color.mint,
    [[2.65, 4.43, [[0.15, 1.06, 1, 'door']]]],
    detail,
  );
  facade(
    out,
    [-0.24, face],
    [right, face],
    ground,
    terrace - 0.07,
    color.mint,
    [
      [0.17, 2.16, [[0.57, 5.87, 4, 'window']]],
      [
        3.11,
        4.08,
        [
          [0.67, 1.86, 1, 'window'],
          [2.72, 6.09, 3, 'window'],
        ],
      ],
    ],
    detail,
  );
  facade(
    out,
    [right, back],
    [left, back],
    ground,
    terrace - 0.085,
    color.mint,
    [
      [
        0.54,
        2.1,
        [
          [0.92, 4.61, 3, 'window'],
          [8.94, 11.8, 2, 'window'],
        ],
      ],
      [
        3.14,
        4.14,
        [
          [1.01, 5.05, 3, 'window'],
          [6.02, 7.22, 1, 'window'],
        ],
      ],
    ],
    detail,
  );
  facade(out, [left, back], [left, face], ground, terrace - 0.08, color.lime, [], detail);
  facade(
    out,
    [right, face],
    [right, back],
    ground,
    terrace - 0.082,
    color.lime,
    [[3.28, 4.1, [[1.38, 3.26, 2, 'window']]]],
    detail,
  );
  abox(
    out,
    'deck',
    [left - 0.009, terrace - 0.19, back - 0.008],
    [right + 0.009, terrace, face + 0.008],
    color.roof,
  );
  abox(
    out,
    'deck',
    [left + 0.008, ground, back + 0.019],
    [right - 0.008, -0.12, face - 0.023],
    color.shadow,
  );
}

function slopedBar(out, slot, x, X, y, Y, z, width, height, tint) {
  const A = [x, y, z],
    B = [X, Y, z],
    C = [X, Y, z + width],
    D = [x, y, z + width];
  const up = ([a, b, c]) => [a, b + height, c];
  quad4(out, slot, up(A), up(D), up(C), up(B), tint);
  quad4(out, slot, A, B, C, D, tint);
  quad4(out, slot, A, up(A), up(B), B, tint);
  quad4(out, slot, D, C, up(C), up(D), tint);
}

function stairRun(out, x, X, y, Y, N, detail) {
  const [front, outer] = stairWidths;
  const slab = 0.18;
  const dx = (X - x) / N,
    dy = (Y - y) / N;
  for (let i = 0; i < N; i++) {
    const a = x + i * dx,
      b = x + (i + 1) * dx,
      top = y + (i + 1) * dy;
    abox(out, 'deck', [a, top - dy - slab, front], [b, top, outer], color.edge, { bottom: false });
  }
  slopedBar(
    out,
    'deck',
    x,
    X,
    y - 0.172,
    Y - 0.172,
    front + 0.017,
    outer - front - 0.035,
    0.168,
    color.underside,
  );
  slopedBar(out, 'deck', x, X, y - 0.396, Y - 0.396, outer - 0.123, 0.123, 0.478, color.edge);
  const railY = 0.81;
  const [near, far] = [front + 0.044, outer - 0.038];
  for (const z of [near, far]) {
    slopedBar(out, 'trim', x + 0.02, X - 0.018, y + railY, Y + railY, z, 0.041, 0.041, color.metal);
    if (detail > 0)
      slopedBar(
        out,
        'trim',
        x + 0.02,
        X - 0.018,
        y + railY * 0.59,
        Y + railY * 0.59,
        z + 0.011,
        0.025,
        0.023,
        color.greenMetal,
      );
    const posts = detail > 1 ? [0.05, 0.34, 0.63, 0.92] : [0.05, 0.92];
    for (const t of posts) {
      const a = x + (X - x) * t,
        top = y + (Y - y) * t;
      abox(
        out,
        'trim',
        [a - 0.022, top + 0.103, z],
        [a + 0.022, top + railY, z + 0.039],
        color.metal,
      );
    }
  }
}

function exteriorStair(out, detail) {
  const [near, far] = stairWidths;
  stairRun(out, -6.36, landing.left, 0.054, landing.height, detail > 0 ? 14 : 8, detail);
  abox(
    out,
    'deck',
    [landing.left, landing.height - 0.195, 1.52],
    [landing.right, landing.height, far],
    color.edge,
  );
  abox(
    out,
    'wall',
    [landing.left + 0.05, ground, far - 0.165],
    [landing.left + 0.23, landing.height - 0.198, far - 0.011],
    color.lime,
  );
  stairRun(out, landing.right, 3.8, landing.height, terrace, detail > 0 ? 14 : 8, detail);
  abox(out, 'deck', [3.8, terrace - 0.18, 1.679], [4.92, terrace, far], color.edge);
  abox(out, 'wall', [3.85, terrace - 0.19, far - 0.128], [4.91, terrace + 0.8, far], color.red);
  for (const h of [landing.height + 0.44, landing.height + 0.81])
    abox(
      out,
      'trim',
      [landing.left + 0.011, h, far - 0.036],
      [landing.right - 0.011, h + 0.031, far],
      color.metal,
    );
  for (const x of [landing.left + 0.037, landing.right - 0.043])
    abox(
      out,
      'trim',
      [x - 0.019, landing.height, far - 0.043],
      [x + 0.019, landing.height + 0.842, far - 0.002],
      color.metal,
    );
}

function deckRails(out, detail) {
  for (const [a, b, f] of [
    [left, right, back + 0.105],
    [left, 3.78, face - 0.001],
    [4.96, right, face - 0.001],
  ]) {
    abox(out, 'wall', [a, terrace - 0.01, f - 0.042], [b, terrace + 0.102, f + 0.047], color.mint);
    abox(
      out,
      'trim',
      [a, terrace + 0.815, f - 0.026],
      [b, terrace + 0.848, f + 0.027],
      color.greenMetal,
    );
    for (const h of detail > 0 ? [0.317, 0.559] : [0.47])
      abox(
        out,
        'trim',
        [a, terrace + h, f - 0.014],
        [b, terrace + h + 0.018, f + 0.013],
        color.greenMetal,
      );
    const n = Math.ceil((b - a) / (detail > 0 ? 1.62 : 2.4));
    for (let i = 0; i <= n; i++) {
      const x = a + 0.031 + ((b - a - 0.063) * i) / n;
      abox(
        out,
        'trim',
        [x - 0.018, terrace + 0.092, f - 0.023],
        [x + 0.018, terrace + 0.815, f + 0.022],
        color.greenMetal,
      );
    }
  }
  for (const x of [left + 0.035, right - 0.158]) {
    abox(
      out,
      'wall',
      [x, terrace - 0.015, back + 0.077],
      [x + 0.123, terrace + 0.814, face + 0.025],
      color.red,
    );
    abox(
      out,
      'trim',
      [x - 0.004, terrace + 0.814, back + 0.078],
      [x + 0.128, terrace + 0.855, face + 0.025],
      color.greenMetal,
    );
  }
}

function canopy(out, detail) {
  const x0 = -2.75,
    x1 = 2.74,
    z0 = -2.35,
    z1 = 1.57,
    top = 7.57;
  abox(out, 'deck', [x0, top - 0.22, z0], [x1, top - 0.11, z1], color.underside);
  abox(
    out,
    'deck',
    [x0 - 0.021, top - 0.11, z0 - 0.008],
    [x1 + 0.021, top, z1 + 0.011],
    color.mint,
  );
  for (const [x, z] of [
    [-1.41, z1 - 0.32],
    [1.65, z1 - 0.32],
    [-1.41, z0 + 0.51],
    [1.65, z0 + 0.51],
  ]) {
    abox(
      out,
      'wall',
      [x - 0.079, terrace + 0.002, z - 0.083],
      [x + 0.079, top - 0.215, z + 0.083],
      color.mint,
    );
  }
  abox(
    out,
    'wall',
    [x0 + 0.48, terrace + 0.002, z0 + 0.28],
    [x1 - 0.61, terrace + 0.53, z0 + 0.415],
    color.red,
  );
  abox(out, 'wall', [4.52, terrace - 0.008, -0.82], [5.12, 7.06, -0.2], color.lime);
  for (const x of [4.678, 4.982]) {
    const n = detail > 1 ? 9 : 6;
    tower(out, 'deck', [x, -0.507], 0.092, n, 7.055, 7.473, color.pot, { top: false });
    if (detail > 0) {
      const rim = tower(out, 'deck', [x, -0.507], 0.122, n, 7.427, 7.497, color.pot, {
        top: false,
      });
      for (let i = 0; i < rim.length; i++) {
        const [a, b] = rim[i],
          [c, d] = rim[(i + 1) % rim.length];
        tri(out, 'deck', [x, 7.497, -0.507], [c, 7.497, d], [a, 7.497, b], color.shadow);
      }
    }
  }
}

function make(out, detail) {
  const deck = rotated(out);
  envelope(deck, detail);
  exteriorStair(deck, detail);
  deckRails(deck, detail);
  canopy(deck, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
