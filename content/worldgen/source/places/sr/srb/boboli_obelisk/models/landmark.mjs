import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const [cx, cz] = site.center;
const granite = 'granite',
  marble = 'marble',
  bronze = 'bronze';
const c = palette({
  granite: 'c59881',
  graniteCloud: 'd0a691',
  socle: 'b08c77',
  graniteEngraved: '90674f',
  etchLight: 'dbb39b',
  marble: 'd0cec4',
  marbleHighlight: 'dfdcd1',
  marbleWeather: 'bfbcb1',
  panel: 'c0a29b',
  inscription: '9c887d',
  bronze: '53615a',
  patina: '718074',
  fold: '454e49',
  finial: 'a59767',
});
export const surfaces = {
  granite: surface('trim', 'stone_granite', 0.91),
  marble: surface('wall', 'stone_marble', 0.83),
  bronze: surface('trim', 'metal_bronze_cast', 0.77, 0.19),
};

const shaftY = 2.74,
  shaftHeight = 6.34,
  tipY = shaftY + shaftHeight;
const [hx, hz] = [site.shaftHalfWidth, site.shaftHalfDepth];
const sides = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
];
const shift = (p, x, z) => [p[0] + x, p[1], p[2] + z];
function corners(x, y, z, lean = [0, 0]) {
  return [
    [cx - x, y, cz + z],
    [cx + x, y, cz + z],
    [cx + x, y, cz - z],
    [cx - x, y, cz - z],
  ].map((p) => shift(p, ...lean));
}
function ring(out, slot, previous, next, col) {
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, slot, [previous[i], previous[j], next[j], next[i]], sides[i], col);
  }
}
function stepped(out, slot, sections, colors) {
  const rings = sections.map(([x, y, z = x]) => corners(x, y, z));
  for (let i = 0; i < rings.length - 1; i++) {
    const a = sections[i],
      b = sections[i + 1],
      col = colors[i % colors.length];
    if (a[1] !== b[1]) ring(out, slot, rings[i], rings[i + 1], col);
    else
      for (let j = 0; j < 4; j++) {
        const n = (j + 1) % 4;
        face(
          out,
          slot,
          [rings[i][j], rings[i][n], rings[i + 1][n], rings[i + 1][j]],
          b[0] > a[0] ? [0, -1, 0] : up,
          col,
        );
      }
  }
  face(out, slot, rings[0], [0, -1, 0], colors[0]);
  face(out, slot, rings.at(-1), up, colors.at(-1));
}

function facePoint(side, halfU, halfV, u, y, d, lean = [0, 0]) {
  const n = sides[side],
    right = [n[2], 0, -n[0]];
  return [
    cx + right[0] * u + n[0] * (halfU + d) + lean[0],
    y,
    cz + right[2] * u + n[2] * (halfV + d) + lean[1],
  ];
}
function plate(out, slot, side, halfU, halfV, a, b, low, high, depth, col) {
  const points = [
    [a, low],
    [b, low],
    [b, high],
    [a, high],
  ].map(([x, y]) => facePoint(side, halfU, halfV, x, y, depth));
  face(out, slot, points, sides[side], col);
}

function terrace(out, lod) {
  const broad = [
    [1.05, -0.16, 0.96],
    [1.05, 0.13, 0.96],
    [0.955, 0.13, 0.885],
    [0.955, 0.24, 0.885],
    [0.86, 0.24, 0.8],
    [0.83, 0.43, 0.775],
    [0.74, 0.43, 0.7],
    [0.74, 1.94, 0.7],
    [0.81, 1.94, 0.77],
    [0.81, 2.08, 0.77],
    [0.88, 2.08, 0.84],
    [0.88, 2.225, 0.84],
  ];
  const fascia =
    lod === 0
      ? [
          [1.05, -0.16, 0.96],
          [1.05, 0.16, 0.96],
          [0.83, 0.29, 0.775],
          [0.74, 0.43, 0.7],
          [0.74, 1.96, 0.7],
          [0.88, 2.09, 0.84],
          [0.88, 2.225, 0.84],
        ]
      : broad;
  stepped(out, marble, fascia, [c.marbleWeather, c.marble, c.marbleHighlight]);
  for (let side = 0; side < 4; side++) {
    plate(out, marble, side, 0.74, 0.7, -0.491, 0.491, 0.61, 1.75, 0.006, c.marbleHighlight);
    plate(out, marble, side, 0.74, 0.7, -0.437, 0.437, 0.667, 1.7, 0.013, c.panel);
    if (lod > 0) {
      for (const edge of [-1, 1]) {
        const u = edge * 0.513;
        plate(
          out,
          marble,
          side,
          0.74,
          0.7,
          u - 0.018,
          u + 0.018,
          0.59,
          1.77,
          0.028,
          c.marbleHighlight,
        );
      }
      for (const y of [0.58, 1.76])
        plate(out, marble, side, 0.74, 0.7, -0.526, 0.526, y, y + 0.033, 0.028, c.marbleHighlight);
    }
    if (lod > 1 && side % 2 === 0) {
      for (let line = 0; line < 5; line++) {
        const y = 0.87 + 0.109 * line,
          width = [0.58, 0.49, 0.61, 0.43, 0.28][line];
        if (lod === 2) {
          plate(
            out,
            marble,
            side,
            0.74,
            0.7,
            -width / 2,
            width / 2,
            y,
            y + 0.017,
            0.017,
            c.inscription,
          );
          continue;
        }
        for (let letter = 0; letter < Math.ceil(width / 0.061); letter++) {
          const x = -width / 2 + letter * 0.056;
          plate(
            out,
            marble,
            side,
            0.74,
            0.7,
            x,
            x + 0.029 + (letter % 3) * 0.003,
            y,
            y + 0.011,
            0.017,
            c.inscription,
          );
          if (letter % 4 !== 1)
            plate(
              out,
              marble,
              side,
              0.74,
              0.7,
              x + 0.009,
              x + 0.026,
              y + 0.012,
              y + 0.029,
              0.017,
              c.inscription,
            );
        }
      }
    }
  }
  stepped(
    out,
    granite,
    [
      [0.587, 2.438, 0.568],
      [0.578, 2.494, 0.555],
      [0.515, 2.494, 0.495],
      [0.512, 2.686, 0.488],
      [0.47, 2.686, 0.459],
      [0.47, shaftY, 0.459],
    ],
    [c.socle, c.granite, c.graniteCloud],
  );
}

function ball(out, slot, a, b, radii, facets, rings, col) {
  const [x, y, z] = a,
    [rx, ry, rz] = radii;
  const point = (v, h) =>
    b([
      x + rx * Math.cos(v) * Math.sin(h),
      y + ry * Math.cos(h),
      z + rz * Math.sin(v) * Math.sin(h),
    ]);
  const center = b(a);
  for (let band = 0; band < rings; band++)
    for (let i = 0; i < facets; i++) {
      const u = (2 * Math.PI * i) / facets,
        v = (2 * Math.PI * (i + 1)) / facets,
        h = (Math.PI * band) / rings,
        j = (Math.PI * (band + 1)) / rings;
      const p = [point(u, h), point(v, h), point(v, j), point(u, j)];
      const c = p[0].map((q, k) => (q + p[1][k] + p[2][k] + p[3][k]) * 0.25 - center[k]);
      face(out, slot, band === 0 ? p.slice(1) : band === rings - 1 ? p.slice(0, 3) : p, c, col);
    }
}

function turtle(out, lod, angle) {
  const C = Math.cos(angle),
    S = Math.sin(angle);
  const base = [cx + 0.5 * S, 2.225, cz + 0.5 * C];
  const at = ([x, y, z]) => [base[0] + x * C + z * S, base[1] + y, base[2] - x * S + z * C];
  const f = [6, 8, 10, 14][lod],
    bands = [3, 4, 6, 9][lod];
  ball(out, bronze, [0, 0.102, 0], at, [0.183, 0.114, 0.209], f, bands, c.bronze);
  ball(out, bronze, [0, 0.062, 0.208], at, [0.06, 0.048, 0.089], f, bands, c.patina);
  if (lod === 0) return;
  for (const side of [-1, 1]) {
    ball(out, bronze, [side * 0.155, 0.033, 0.09], at, [0.093, 0.032, 0.066], f, bands, c.fold);
    ball(out, bronze, [side * 0.135, 0.036, -0.12], at, [0.085, 0.031, 0.061], f, bands, c.fold);
  }
  if (lod < 2) return;
  const shell = (i) => {
    const u = (Math.PI * 2 * i) / 9;
    return [Math.cos(u) * 0.143, 0.102 + 0.113 * 0.604, Math.sin(u) * 0.172];
  };
  for (let i = 0; i < 9; i++) {
    const a = shell(i),
      b = shell((i + 1) % 9),
      curve = [a[0] * 0.39, 0.215, a[2] * 0.39];
    const depth = lod === 3 ? 0.013 : 0.019;
    face(
      out,
      bronze,
      [at(a), at(b), at([b[0], b[1] + depth, b[2]]), at([a[0], a[1] + depth, a[2]])],
      up,
      c.patina,
    );
    if (lod === 3) {
      face(
        out,
        bronze,
        [
          at(a),
          at(curve),
          at([curve[0] + 0.012, curve[1], curve[2]]),
          at([a[0] + 0.013, a[1], a[2]]),
        ],
        up,
        c.patina,
      );
    }
  }
}

const horizontal = [
  [-0.95, 0],
  [0.95, 0],
];
const texts = [
  [
    [
      [-0.92, -0.14],
      [-0.61, 0.12],
      [0.1, 0.33],
      [0.72, 0.19],
      [0.93, -0.12],
    ],
    horizontal,
    [
      [0.1, -0.01],
      [0.18, -0.54],
      [-0.04, -0.67],
    ],
  ],
  [
    [
      [-1, 0.13],
      [-0.66, 0.31],
      [-0.31, 0.08],
      [0.04, 0.31],
      [0.39, 0.08],
      [0.74, 0.31],
      [1, 0.08],
    ],
    horizontal,
  ],
  [
    [
      [-0.9, -0.42],
      [-0.72, 0.24],
      [0.3, 0.32],
      [0.88, 0.4],
      [0.65, 0.09],
      [0.28, -0.02],
      [0.41, -0.51],
    ],
    [
      [-0.72, 0.22],
      [-0.57, 0.57],
      [-0.28, 0.53],
    ],
  ],
  [
    [
      [-0.15, -0.6],
      [-0.13, 0.57],
      [0.05, 0.56],
      [0.12, -0.6],
    ],
    [
      [-0.73, 0.16],
      [0.68, 0.16],
    ],
    [
      [0.33, -0.59],
      [0.66, -0.22],
      [0.86, -0.21],
    ],
  ],
  [
    [
      [-0.68, -0.47],
      [-0.86, -0.19],
      [-0.85, 0.39],
      [-0.57, 0.6],
      [0.58, 0.59],
      [0.82, 0.35],
      [0.83, -0.32],
      [0.52, -0.49],
      [-0.68, -0.47],
    ],
    [
      [-0.46, 0.13],
      [0.34, 0.13],
      [0.38, -0.17],
      [-0.36, -0.17],
      [-0.46, 0.13],
    ],
    [
      [0.04, -0.1],
      [0.07, 0.47],
    ],
  ],
];

function shaftPoint(side, x, y, depth) {
  const f = (y - shaftY) / (shaftHeight - 0.43),
    t = 1 - (1 - 0.546) * Math.max(0, Math.min(1, f));
  const half = (side % 2 ? hx : hz) * t;
  return facePoint(side, side % 2 ? half : hx * t, side % 2 ? hz * t : half, x, y, depth, [
    -0.021 * f,
    0.035 * f,
  ]);
}
function stroke(out, side, a, b, width, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, y] = [((a[1] - b[1]) * width) / length, ((b[0] - a[0]) * width) / length];
  const points = [
    [a[0] - x, a[1] - y],
    [b[0] - x, b[1] - y],
    [b[0] + x, b[1] + y],
    [a[0] + x, a[1] + y],
  ];
  face(
    out,
    granite,
    points.map(([u, v]) => shaftPoint(side, u, v, 0.003)),
    sides[side],
    color,
  );
}

function shaft(out, lod) {
  const a = corners(hx, shaftY, hz),
    b = corners(hx * 0.546, tipY - 0.43, hz * 0.546, [-0.021, 0.035]);
  ring(out, granite, a, b, c.granite);
  const tip = [cx - 0.024, tipY, cz + 0.038];
  for (let i = 0; i < 4; i++)
    face(out, granite, [b[i], b[(i + 1) % 4], tip], sides[i], c.graniteCloud);
  if (lod > 0) {
    for (let side = 0; side < 4; side++)
      for (let row = 0; row < 16; row++) {
        const y = 3.08 + row * 0.338;
        const label = texts[(row * 3 + side) % texts.length];
        const height = 0.14 + (row % 3) * 0.021;
        const width = 0.149 - (y - shaftY) * 0.0084;
        for (const line of lod === 1 ? label.slice(0, 1) : label) {
          for (let i = 0; i < line.length - 1; i++) {
            const p = [line[i][0] * width, y + line[i][1] * height],
              q = [line[i + 1][0] * width, y + line[i + 1][1] * height];
            stroke(out, side, p, q, lod === 1 ? 0.013 : 0.0058, c.graniteEngraved);
            if (lod === 3)
              stroke(
                out,
                side,
                [p[0] + 0.009, p[1] - 0.012],
                [q[0] + 0.009, q[1] - 0.012],
                0.0031,
                c.etchLight,
              );
          }
        }
      }
  }
  ball(
    out,
    bronze,
    [tip[0], tip[1] + 0.048, tip[2]],
    (p) => p,
    [0.065, 0.055, 0.065],
    lod === 0 ? 6 : 10,
    lod === 0 ? 3 : 5,
    c.finial,
  );
}

function build(out, lod) {
  terrace(out, lod);
  shaft(out, lod);
  for (let i = 0; i < 4; i++) turtle(out, lod, (Math.PI * (i + 0.5)) / 2);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
